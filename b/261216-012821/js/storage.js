// Where progress lives. One small async interface, so the game never knows the backend:
// localStorage always (fast, works offline and in a plain browser), and inside Telegram also the
// bot's CloudStorage, so progress follows the player to another phone. Whichever copy was saved
// later wins on load. A Telegram Serverless endpoint could implement the same methods later.

const KEY = 'zentea.state.v1';

export function localStore(key = KEY) {
  return {
    async load() {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        // Unreadable save: keep it aside instead of overwriting it.
        try { localStorage.setItem(key + '.broken.' + Date.now(), localStorage.getItem(key) || ''); } catch (_) {}
        return null;
      }
    },
    async save(state) {
      try {
        if (state == null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(state));
      } catch (_) { /* private mode or full */ }
    },
  };
}

/*
 * Telegram CloudStorage (Bot API 6.9+): up to 1024 keys per user and bot, 4096 characters per value.
 * The save is cut into chunks under 'zt_a0', 'zt_a1'… or 'zt_b0'… and 'zt_meta' says which bank
 * holds the latest and how many chunks it has. Each save writes the other bank first and the meta
 * last, so a save cut short (the app closed mid-write) leaves the previous one whole.
 * Telegram limits how often a bot may write, so the cloud copy is written at most every 20 s, and
 * at once when the app goes to the background (flush).
 */
const CHUNK = 4000;
const META = 'zt_meta';
const CLOUD_EVERY = 20e3;

function tgCloud() {
  const tg = typeof window !== 'undefined' && window.Telegram && window.Telegram.WebApp;
  if (!tg || !tg.initData || !tg.CloudStorage || !(tg.isVersionAtLeast && tg.isVersionAtLeast('6.9'))) return null;
  const cs = tg.CloudStorage;
  const call = (fn, ...args) => new Promise((ok, fail) => {
    try { cs[fn](...args, (err, out) => (err ? fail(err) : ok(out))); } catch (e) { fail(e); }
  });
  return {
    get: (keys) => call('getItems', keys),
    set: (key, value) => call('setItem', key, value),
    remove: (keys) => call('removeItems', keys),
  };
}

export function cloudStore(cloud) {
  let meta = null;   // the cloud's meta as this phone last saw or wrote it: { bank, n, at }
  let known = false;
  const readMeta = async () => { const m = await cloud.get([META]); return m && m[META] ? JSON.parse(m[META]) : null; };
  const same = (a, b) => (a && a.at) === (b && b.at) && (a && a.bank) === (b && b.bank);
  return {
    async load() {
      meta = await readMeta();
      known = true;
      if (!meta || !meta.n) return null;
      const keys = Array.from({ length: meta.n }, (_, i) => `zt_${meta.bank}${i}`);
      const parts = await cloud.get(keys);
      return JSON.parse(keys.map((k) => parts[k] || '').join(''));
    },
    /** Whether another phone has written since this one last read or wrote the cloud. */
    async changed() { return known && !same(await readMeta(), meta); },
    /**
     * Writes the state. Refuses with { conflict: true } if another phone wrote since this one last
     * looked (`force` writes anyway, for starting over), so a phone left open in the background
     * can't overwrite what was played on another.
     */
    async save(state, force = false) {
      const now = await readMeta();
      if (!force && known && !same(now, meta)) { const e = new Error('conflict'); e.conflict = true; throw e; }
      meta = now; known = true;
      const at = Date.now();
      const raw = JSON.stringify(state);
      const bank = meta && meta.bank === 'a' ? 'b' : 'a';
      const n = Math.ceil(raw.length / CHUNK);
      for (let i = 0; i < n; i++) await cloud.set(`zt_${bank}${i}`, raw.slice(i * CHUNK, (i + 1) * CHUNK));
      const next = { bank, n, at };
      await cloud.set(META, JSON.stringify(next));
      const old = meta;
      meta = next;
      // Chunks the old bank had beyond the new length are left over: tidy them, quietly.
      if (old && old.bank === bank && old.n > n) cloud.remove(Array.from({ length: old.n - n }, (_, i) => `zt_${bank}${n + i}`)).catch(() => {});
    },
  };
}

/**
 * localStorage first, the cloud behind it. Each saved state carries `savedAt`; load takes the newer.
 * Starting over saves a small marker ({ reset: true }) rather than nothing, so an older copy in the
 * cloud can't bring the old progress back.
 *
 * Progress lost between phones (Dec 8, 2026, the user's report) had two causes, both closed here:
 * - A phone that hadn't heard from the cloud yet (no answer in 3 s, or a fresh install) played on a
 *   new game and pushed it up, over the real progress. Now nothing goes up until the cloud copy has
 *   been read; if it arrives late and is newer than what this phone started from, the game switches
 *   to it (`onRemote`).
 * - A phone left open in the background woke up with its old state and saved it over what was played
 *   on another phone. Now each write first checks that no other phone wrote since this one last
 *   looked, and `check()` (on coming back to the foreground) picks up a newer copy.
 */
/** How far a save has come, to choose between two that went apart: days of tea, then zen ever earned. */
const progress = (x) => ((x && x.days && x.days.length) || 0) * 1e12 + ((x && x.earned) || 0);

export function syncedStore(local, cloud) {
  let pending, running = null, lastCloud = 0, timer = null;
  let ready = !cloud;          // the cloud copy has been read, so pushing can't overwrite unseen progress
  let lastSaved = 0;           // savedAt of this phone's latest copy
  let remote = null;           // the app's handler for a newer copy found in the cloud
  let adopted = false;

  async function adopt(theirs) {
    if (adopted || !theirs || theirs.reset) return false;
    adopted = true;
    pending = undefined; clearTimeout(timer); timer = null;
    await local.save(theirs);
    if (remote) remote(theirs);
    return true;
  }

  function pushCloud() {
    clearTimeout(timer); timer = null;
    if (!cloud || adopted) return Promise.resolve();
    if (!running) {
      running = (async () => {
        while (pending !== undefined && (ready || (pending && pending.reset))) {
          const s = pending;
          pending = undefined;
          try { await cloud.save(s, !!s.reset); lastCloud = Date.now(); } catch (e) {
            if (e && e.conflict) {
              // Another phone wrote meanwhile: the two went apart, and the one further along wins.
              let theirs = null;
              try { theirs = await cloud.load(); } catch (_) {}
              if (theirs && !theirs.reset && progress(theirs) > progress(s)) { await adopt(theirs); break; }
              if (pending === undefined) pending = s;   // ours is further (or the cloud didn't answer): write it again
              if (!theirs) break;
              continue;
            }
            if (pending === undefined) pending = s;
            break;
          }
        }
        running = null;
        if (pending !== undefined && !adopted) schedule();
      })();
    }
    return running;
  }
  function schedule() {
    if (timer || !cloud) return;
    timer = setTimeout(pushCloud, Math.max(0, lastCloud + CLOUD_EVERY - Date.now()));
  }

  return {
    async load() {
      const mine = await local.load();
      let pick = mine;
      if (cloud) {
        const asking = cloud.load().then((theirs) => { ready = true; return theirs; });
        let theirs;
        try {
          theirs = await Promise.race([asking, new Promise((ok) => setTimeout(() => ok(undefined), 4000))]);
        } catch (_) { theirs = undefined; }
        if (theirs !== undefined) {
          if (theirs && (!mine || (theirs.savedAt || 0) > (mine.savedAt || 0))) pick = theirs;
        } else {
          // No answer in time: play on with this phone's copy, and look again when the cloud answers.
          asking.then((late) => { if (late && (late.savedAt || 0) > (mine && mine.savedAt || 0)) adopt(late); else if (pending !== undefined) schedule(); }, () => { ready = true; });
        }
      }
      lastSaved = (pick && pick.savedAt) || 0;
      return pick && !pick.reset ? pick : null;
    },
    async save(state) {
      if (adopted) return;
      const s = { ...(state == null ? { reset: true } : state), savedAt: Date.now() };
      lastSaved = s.savedAt;
      await local.save(s);
      pending = s;
      if (state == null) { await pushCloud(); if (running) await running; return; }
      schedule();
    },
    /** Write the cloud copy now (the app is going to the background). */
    flush() { return pending !== undefined ? pushCloud() : Promise.resolve(); },
    /** Back in the foreground: if another phone has saved since, switch to its copy. */
    async check() {
      if (!cloud || !ready || adopted) return false;
      const mine = lastSaved;   // this phone's last save before it went to the background
      try {
        if (!(await cloud.changed())) return false;
        const theirs = await cloud.load();
        if (theirs && (theirs.savedAt || 0) > mine) return adopt(theirs);
      } catch (_) {}
      return false;
    },
    /** `fn(state)` is called when a newer copy from another phone replaces this one (the app reloads). */
    onRemote(fn) { remote = fn; },
  };
}

const cloud = tgCloud();
export const store = syncedStore(localStore(), cloud && cloudStore(cloud));
export const cloudOn = !!cloud;

// Invite a friend (Dec 8, 2026, from the game designer's review: "the main hole is no way to invite a
// friend"), with no server: the profile shares the Mini App's link with `startapp=friend`; a newcomer who
// opens the game through it gets a parcel from the cat after the welcome card, "A gift from a friend":
// the Dehua white cup, the first one bought otherwise. The link carries no name or id, so nothing about
// the one who shared it travels with it; without a server the sharer can't be thanked yet.
export const INVITE_PARAM = 'friend';
export const FRIEND_CUP = 'dehua';

/** On load: a brand-new player who came through a friend's link has a gift waiting. */
export function markInvite(s, param) {
  if (param !== INVITE_PARAM || s.flags.introSeen || s.taps || s.flags.friendGift) return false;
  s.flags.friendGift = 'due';
  return true;
}

/** Gives the friend's cup (into an empty place on the table) once; returns its id, or null. */
export function grantFriendGift(s) {
  if (s.flags.friendGift !== 'due') return null;
  s.flags.friendGift = 'given';
  if (s.cups.includes(FRIEND_CUP)) return null;
  s.cups.push(FRIEND_CUP);
  const at = s.table.indexOf(null);
  if (at >= 0) s.table[at] = FRIEND_CUP;
  return FRIEND_CUP;
}

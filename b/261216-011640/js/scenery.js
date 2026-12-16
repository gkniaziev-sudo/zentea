// SVG details shared by the live places, the wardrobe and place cards.
// Keep generated art intact. All coordinates here are in the 390 x 844 stage.
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const path = (d, c, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
function random(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

function glow(id, x, y, w, h, color, opacity) {
  return `<defs><radialGradient id="view-${id}"><stop stop-color="${color}" stop-opacity="${opacity}"/>
    <stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#view-${id})"/>`;
}

function cloud(x, y, scale, color, opacity, speed = 0) {
  const shape = path('M-110 3Q-81 1 -72 -2Q-53 -3 -46 -9Q-38 -14 -21 -13Q-7 -26 9 -20Q19 -20 26 -11Q42 -12 54 -4L103 2L22 4L60 7L-46 6L-12 3Z', color)
    + path('M-90 2L-64 -2Q-49 -1 -43 -8Q-35 -13 -20 -10Q0 -30 24 -11Q4 -34 -22 -14Q-41 -15 -48 -8Z', color === '#696999' ? '#aaaad2' : '#fff2c9', .85);
  return `<g ${speed ? `data-drift="${x} ${scale} ${speed}"` : ''} transform="translate(${x} 0)">
    <g transform="translate(0 ${y}) scale(${scale})" opacity="${opacity}">${shape}</g></g>`;
}

// Wrap only when the furthest tip has cleared the stage. Still SVGs keep the authored positions.
export function cloudMotion(back) {
  const clouds = Array.from(back.querySelectorAll('[data-drift]'), el => {
    const [x, scale, speed] = el.dataset.drift.split(' ').map(Number);
    const pad = 111 * scale;
    return { el, x, pad, speed };
  });
  return (time, still) => {
    for (const { el, x, pad, speed } of clouds) {
      const px = still ? x : (x + pad + speed * time) % (390 + 2 * pad) - pad;
      el.setAttribute('transform', `translate(${px.toFixed(2)} 0)`);
    }
  };
}

function trees(x, y, n, slope, color) {
  const r = random(39);
  return path(many(n, i => {
    const top = Math.floor(y + i * slope - 3 - r() * 10);
    return `M${x+i*3} ${top}l-2 6h1l-2 4h1l-2 4h8l-2 -4h1l-2 -4h1Z`;
  }), color, .82);
}

export function terraceSky(svg, night) {
  const sky = night
    ? cloud(122,292,.48,'#696999',.55,1.8) + cloud(300,262,.38,'#696999',.5,1.2) + cloud(180,246,.3,'#696999',.4,.8)
    : glow('gold',239,299,151,121,'#ffe693',.5) + cloud(133,283,.65,'#ffecce',.48,1.8)
      + cloud(302,326,.82,'#fff0cf',.58,1.2) + cloud(170,331,.42,'#ffe3bd',.65,.8);
  return svg.replace('</svg>', sky + '</svg>');
}

export function ridge(svg, night) {
  const relief = path('M218 344L211 360L213 369L199 398L207 390L198 423L146 431L174 400L178 377L183 392L192 372Z M257 371L253 398L228 421Z',night?'#292555':'#826da3',.49)
    + path('M219 344L226 367L223 377L236 400L225 390L216 369Z M262 369L275 396L265 385Z',night?'#817fb2':'#ffe0ac',.52)
    + trees(179,378,9,-2.9,night?'#322e58':'#967da9') + trees(228,356,9,2.4,night?'#393463':'#a588aa')
    + glow('fog'+night,194,411,157,24,night?'#9899d1':'#ffdfc5',night?.4:.8)
    + cloud(140,413,.76,night?'#696999':'#fff0d9',.44) + cloud(273,397,.52,night?'#696999':'#ffe4cd',.55);
  return svg.replace(/<path d="M0 400 [^>]+L390 560 L0 560Z"[^>]+>/, '$&' + relief);
}

function stars(h) {
  const r = random(39+h);
  return many(92, i => {
    const x = Math.floor(r()*390), y = Math.floor(115+r()*h);
    const s = i%13 ? .15+r()*.24 : .9;
    return `<path transform="translate(${x} ${y}) scale(${s.toFixed(2)})" d="M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z" fill="#fff4d6" opacity="${(.4+r()*.6).toFixed(2)}"/>`;
  });
}

function reflections() {
  const r = random(61);
  return [62,114,158,210,254,286,328].map((x,i) => {
    const c = ['#ff92ab','#ffd68a','#86eeff'][i%3];
    return `<g class="hk-water" style="animation-delay:-${i*1.67}s">` + glow('rip'+i,x,500,18,53,c,.32)
      + path(many(20,j => `M${x+Math.floor(r()*13)-8} ${475+j*3}h${Math.floor(r()*11)+1}v1h-4Z`),c,.7) + '</g>';
  }).join('');
}

// City clouds belong behind the buildings, the harbour glints behind the moving boats.
export function cityArt(art, id, night) {
  if (id === 'teaHouse') return art;
  let back = art.BACK;
  const front = [...art.FRONT];
  const tint = c => night ? '#696999' : c;
  if (id === 'hongKong') {
    const sky = glow('sunset',230,395,247,143,night?'#5659ae':'#ff8667',.85) + stars(227)
      + cloud(132,252,.93,tint('#ed92ac'),.34,1.1) + cloud(296,226,.53,tint('#bf85b5'),.45,.8)
      + (night ? '' : glow('hkSun',169,356,65,56,'#ffb552',.6)+'<circle cx="169" cy="356" r="13" fill="#ffdfa1"/>')
      + cloud(247,345,.9,tint('#ffc397'),.52,1.6)
      + path('M0 395Q42 365 86 377T149 365Q176 354 201 365T251 371Q310 346 390 381V440H0Z',night?'#333160':'#835188')
      + glow('mist',224,386,158,26,night?'#7774bb':'#ffae84',.76);
    back = back.replace('</svg>', sky+'</svg>');
    front[0] = front[0].replace(/<ellipse cx="120" cy="300"[^>]*><\/ellipse><ellipse cx="300" cy="320"[^>]*><\/ellipse>/,'')
      .replace('</svg>', reflections()+'</svg>');
  } else if (id === 'bangkok') {
    const sky = glow('blue',115,160,197,135,'#366dd4',night?.18:.48)
      + glow('rose',217,310,264,114,night?'#745da3':'#ff7793',night?.32:.75) + stars(149)
      + cloud(84,181,.82,tint('#d796be'),.35,1.2) + cloud(253,154,.65,tint('#ad97ed'),.33,.75)
      + cloud(206,240,1.3,tint('#ffb8a5'),.38,1.7) + cloud(92,260,.61,tint('#ffcb94'),.49,1.4);
    back = back.replace(/<rect [^>]+fill="url\(#bk[DN]Sky\)"\/>/, '$&'+sky);
    const lights = [[132,237],[284,164],[64,394],[334,438],[137,479]].map(([x,y],j) =>
      glow('city'+j,x,y,43,47,j===1?'#8feeff':'#ffb658',night?.28:.46)).join('');
    front.push(`<svg viewBox="0 0 390 844" aria-hidden="true">${lights}</svg>`);
  }
  return { ...art, BACK: back, FRONT: front };
}

// Group the maple leaves by colour so changing the room mounts only four canopy paths.
export function garden(svg, season, night) {
  const r = random(218);
  const canopy = ['', '', '', ''];
  const colors = season === 'snow' ? ['#657579','#849698','#b5cccf','#e0eeee']
    : season === 'sakura' ? ['#ac586b','#d68191','#efa4af','#ffd2cc']
    : ['#963941','#bf4336','#e96035','#f79248'];
  const clusters = [[123,305],[142,319],[163,333],[183,325],[126,338],[150,350],[115,364],[140,369],[165,367]];
  for (const [x,y] of clusters) {
    for (let j=0; j<44; j++) {
      const angle = r()*Math.PI*2, d = Math.sqrt(r());
      const u = Math.round(x+20*d*Math.cos(angle)), v = Math.round(y+12*d*Math.sin(angle));
      canopy[Math.floor(j/11)] += `M${u} ${v}l4 -2 -1 -3 3 2 3 -4v5h4l-3 3 1 2 -5 -1 -2 2v-3Z`;
    }
  }
  const hills = glow('sky',176,260,100,122,night?'#899acb':'#fffbd6',night?.4:.85)
    + path('M105 300Q122 270 142 288T192 281Q211 250 242 284L278 285V341H105Z',night?'#273452':'#74958b',.42)
    + trees(131,306,25,-.6,night?'#344158':'#789b8d')
    + glow('drift',188,317,115,22,night?'#7786ab':'#eef4db',.92);
  const maple = path('M125 420Q151 370 131 315Q151 348 149 363Q158 348 189 333L155 361Q138 395 139 420Z','#674748')
    + canopy.map((d,i) => path(d,colors[i])).join('');
  const bamboo = many(6,i => many(10,j =>
    `<path transform="translate(${i%2?256:225} ${210+i*26}) rotate(${Math.floor(r()*170)}) scale(${(.5+r()*.65).toFixed(2)})" d="M0 0Q15 -4 33 8Q18 4 0 0Z" fill="${j%2?'#305e50':'#568361'}"/>`));
  const plants = `<g opacity="${night?.52:1}">${maple+bamboo}</g>`;
  return svg.replace(/<rect [^>]+fill="url\(#th[DN]\d+Out\)"\/>/, '$&'+hills)
    .replace(/<\/g>$/, plants+glow('stone',192,388,31,34,'#ffd77c',night?.38:.68)+'</g>');
}

export const lampLight = (i, night) => glow('paper'+i,i?286:103,151,90,104,'#ffd076',night?.32:.45);

import { walnut } from './wood.js';

const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const bar = (x,y,w,h,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const ink = '#36191a', brass = '#bd7735', gold = '#ffcb73';

// A spray of split leaves and five-petalled bauhinia blooms.
function flowers(x,y,k,flip) {
  return `<g transform="translate(${x} ${y}) scale(${flip?-k:k} ${k})">
    ${repeat(10,i=>`<g transform="rotate(${i*137}) translate(0 -${5+i%5*2})">
    <path d="M0 2C-16 -4 -6 -19 0 -12C8 -20 14 -5 0 2" fill="${['#174439','#236355','#458357'][i%3]}" stroke="#133b31" stroke-width=".6"/>
    <path d="M0 1V-11M0 -3L5 -9M0 -5L-4 -9" fill="none" stroke="#abd47e" opacity=".44" stroke-width=".8"/></g>`)}
    ${[[-10,1,.76],[5,4,1],[-1,-10,.6],[13,-6,.43]].map(([a,b,s],j)=>`<g transform="translate(${a} ${b}) scale(${s}) rotate(${a*3})">
    ${repeat(5,i=>`<path transform="rotate(${72*i})" d="M0 1C-2 -2 -7 -10 -2 -10Q0 -9 2 -10C7 -9 3 -2 0 1" fill="${i===0?'#ab2458':j%2?i%2?'#fb85a4':'#ffc1bf':'#ec5283'}" stroke="#a5375b" stroke-width=".5"/>`)}
    <path d="M0 0L-1 -7M0 0L4 -4M0 0L-5 -3" stroke="#fff0bd" stroke-width=".8"/><circle r="1.7" fill="#ffce6b"/></g>`).join('')}</g>`;
}

function pavilion(svg, night) {
  const writing = svg.match(/<text[^>]+>[^<]+<\/text>/g).join('');
  const side = `
    ${bar(9,99,26,507,ink)}${bar(10,99,24,500,'url(#hkColumn)')}
    ${[195,451,564].map(y=>bar(9,y,26,8,ink)+bar(9,y,26,6,brass)+bar(9,y,26,1.4,gold)).join('')}
    <rect x="10" y="291" width="24" height="106" rx="3" fill="#291b1c" stroke="#cd8547" stroke-width="1.6"/>
    <path d="M13 301Q18 301 18 296H26Q26 301 31 301V387Q26 387 26 392H18Q18 387 13 387Z" fill="none" stroke="#d69452" stroke-width=".6"/>
    <path d="M31 175 Q36 132 112 106H30Z" fill="#51221c" stroke="#281514" stroke-width="3"/>
    <path d="M35 157 Q49 124 98 110H35Z" fill="#20544a" stroke="#d79248" stroke-width="2"/>
    <path d="M42 135Q48 116 68 116Q51 133 50 124" stroke="#ffd889" fill="none" stroke-width="1.5"/>
    <path d="M70 110V214" stroke="#52211b" stroke-width="2.6"/><path d="M69.5 121V214" stroke="#df994d" stroke-width=".7"/>
    ${[138,204].map(y=>`<circle cx="70" cy="${y}" r="3" fill="#428773" stroke="#f8b459"/>`).join('')}`;
  const mirror = s=>s+`<g transform="translate(390 0) scale(-1 1)">${s}</g>`;
  const shrub = `
    ${bar(-4,588,42,18,ink)}${bar(-4,589,40,13,'#6e4540')}${bar(-4,590,40,2,brass)}
    <path d="M-5 588L-10 550H34L29 588Z" fill="#14544f" stroke="#162b30" stroke-width="2"/>
    ${bar(-8,554,43,3,brass)}${bar(0,581,30,1,gold)}
    <path d="M11 554Q16 484 16 450" stroke="#412523" stroke-width="7"/>`;
  return `<svg viewBox="0 0 390 844" aria-hidden="true">
    <defs><linearGradient id="hkColumn">${['#71231d','#db6742','#a93923','#5e1919'].map((c,i)=>`<stop offset="${[0,.21,.56,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient>
    <pattern id="hkTiles" width="18" height="20" patternUnits="userSpaceOnUse">
    ${bar(0,0,18,20,'#153f39')}${bar(2,0,11,19,'#23604f')}
    <path d="M2 0V15Q7 21 13 15V0M15 0V16" stroke="#48886a" stroke-width="1.6" fill="none"/></pattern>
    <radialGradient id="hkAmber"><stop stop-color="#ffab49" stop-opacity=".32"/><stop offset="1" stop-color="#ff9844" stop-opacity="0"/></radialGradient></defs>
    ${bar(0,592,390,13,ink)}${bar(0,593,390,2,brass)}${walnut(night)}
    <ellipse cx="195" cy="680" rx="235" ry="104" fill="url(#hkAmber)"/>
    <g opacity="${night?.86:1}">
    ${mirror(side)}${writing}
    ${bar(0,0,390,109,ink)}${bar(0,0,390,78,'url(#hkTiles)')}
    ${repeat(23,i=>`<circle cx="${i*18-2}" cy="78" r="6" fill="#153b35" stroke="#45866a" stroke-width="2"/>`)}
    ${bar(0,88,390,19,'url(#hkColumn)')}${bar(0,88,390,2,gold)}${bar(0,105,390,2,brass)}
    ${mirror(bar(42,89,6,17,brass)+bar(50,89,2,17,gold)+bar(118,89,4,17,brass))}
    <path d="M165 97H184L195 88L206 97H225M180 100L195 108L210 100" fill="none" stroke="#efae55" stroke-width="1.5"/>
    <circle cx="195" cy="98" r="5" fill="#377563" stroke="#ffce78"/>
    ${repeat(16,i=>bar(40+20*i,554,7,31,ink)+bar(41+20*i,554,4,29,'#9b4531')+bar(41+20*i,558,4,2,brass))}
    ${[548,583].map(y=>bar(31,y,328,9,ink)+bar(31,y,328,6,'#8e3928')+bar(31,y,328,1.5,'#e99856')).join('')}
    ${[103,287].map(x=>bar(x-6,541,12,52,ink)+bar(x-5,541,8,49,'#ab4930')+bar(x-7,540,14,4,brass)+`<circle cx="${x}" cy="536" r="5" fill="#cf893f"/><circle cx="${x-1}" cy="534" r="2" fill="#ffe18b"/>`).join('')}
    ${mirror(shrub)}
    ${[0,1].map(r=>[[15,533,1.18],[4,509,.95],[19,490,.9],[6,469,.78],[16,448,.78],[10,428,.54]].slice(0,r?6:5).map(([x,y,k],i)=>flowers(r?390-x:x,y+(r?Math.sin(i)*3:0),k,r)).join('')).join('')}
    </g></svg>`;
}

export function harbour(art, night) {
  const front = [...art.FRONT];
  // Follow the curved crown and vertical ribs of Central Plaza.
  front[2] = front[2].replace('</svg>', `<g fill="none" stroke="#ffcd84" stroke-width=".85">
    <path d="M253 380Q255 370 259 367L266 353L273 367Q277 370 279 380ZM266 353V380M258 371H274M123 304L117 318H129Z"/>
    <path d="M256 380V546M276 380V546" opacity=".54"/>
    <path stroke="#90d5ff" opacity=".55" d="M197 420L227 420M200 472H229M215 421V543"/>
    </g><path fill="#ffda92" opacity=".8" d="${repeat(34,i=>`M${258+(i*7%5)*3} ${386+i*4.5}h2v1.6h-2Z`)}"/>
    <g class="hk-water" fill="#ff7a66"><circle cx="266" cy="340" r="1.5"/><circle cx="266" cy="340" r="5" opacity=".22"/></g></svg>`);
  front[4] = pavilion(front[4],night);
  const wake = '<path d="M-19 6h38M-14 8h19M9 8h5M-6 10h14" stroke="#ffda98" opacity=".64"/>';
  return {...art, FRONT:front, DATA:{...art.DATA, junk:wake+art.DATA.junk,ferry:wake+art.DATA.ferry}};
}

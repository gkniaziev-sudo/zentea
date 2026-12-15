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
    ${bar(2,99,41,507,ink)}${bar(3,99,39,500,'url(#hkColumn)')}
    ${[195,451,564].map(y=>bar(2,y,41,8,ink)+bar(2,y,41,6,brass)+bar(2,y,41,1.4,gold)).join('')}
    <rect x="6" y="291" width="32" height="106" rx="3" fill="#291b1c" stroke="#cd8547" stroke-width="1.6"/>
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

// Looking north from the Peak. Lights share paths by colour and pulse phase.
function skyline(night) {
  let seed = 891;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const svg = body => '<svg viewBox="0 0 390 844" aria-hidden="true">'+body+'</svg>';
  const stroke = (d,c,w=1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const bands = ['#ffc680','#fff0bd','#8dceff','#f78fa6','#8affef','#ffbc78'];
  const windows = (x,y,w,h,step=3, paths=null) => {
    const grouped = paths !== null;
    paths ??= bands.map(()=>'');
    for(let j=0;j<h-1;j+=step) for(let i=0;i<w-1;i+=step) {
      if(rand() > (night?.57:.42)) continue;
      const tone = Math.floor(rand()*6);
      paths[tone]+=`M${x+i} ${y+j}h${step*.59}v${step*.42}h-${step*.59}Z`;
    }
    return grouped ? '' : lights(paths);
  };
  const lights = paths => paths.map((d,i)=>`<path fill="${bands[i]}" d="${d}" ${i%2?'class="hk-win" style="animation-duration:'+ (6+i)+'s;animation-delay:-'+i+'s"':''}/>`).join('');
  const skylineRow = (x,limit,base,lo,hi,palette,step) => {
    const bins = bands.map(()=>'');
    let row='';
    while(x<limit){
      const w=6+Math.floor(rand()*11), h=Math.floor(lo+rand()*(hi-lo)), y=base-h;
      const c=palette[Math.floor(rand()*palette.length)];
      row+=bar(x,y,w,h,c)+bar(x+w-4,y,4,h,'#10173544')+bar(x+2,y-3,w-5,3,c);
      if(rand()>.59) row+=bar(x,y,w,1,bands[Math.floor(rand()*6)]);
      row+=windows(x+1,y+3,w-2,h-4,step,bins);
      x+=w+1;
    }
    return row+lights(bins);
  };
  const haze=night?['#292748','#343466','#24254b']:['#624169','#794b73','#503765'];
  const dark=['#171b3b','#22234a','#292549'];
  let far=`<defs>
    <linearGradient id="victoriaBay" x2="0" y2="1">
    <stop stop-color="${night?'#204773':'#985580'}"/><stop offset=".46" stop-color="${night?'#103055':'#495886'}"/>
    <stop offset="1" stop-color="#161b3d"/></linearGradient>
    <radialGradient id="quayGlow"><stop stop-color="#ffae62" stop-opacity=".48"/><stop offset="1" stop-color="#ff7c54" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M0 399Q60 369 110 390T210 387T295 379L307 372L321 388L390 378V451H0Z" fill="${haze[0]}"/>`;
  far+=skylineRow(28,357,438,27,56,haze,3);
  // West Kowloon, with the notched crown of ICC.
  far+=`<path d="M113 433L115 349L119 349V345H131V352H134L136 433Z" fill="#263052"/>
    ${stroke('M114 423L116 350H121V346H130V353H133L135 423','#7bd4ed')}
    ${stroke('M119 352V430M130 355V430','#647599')}
    ${windows(120,356,10,70,3)}
    ${bar(117,354,15,2,'#bdfbff')}`;
  far+=skylineRow(25,357,439,12,35,dark,2);
  far+=bar(0,439,390,127,'url(#victoriaBay)')+bar(0,439,390,1.3,'#ffb579');
  far+='<ellipse cx="187" cy="440" rx="162" ry="15" fill="url(#quayGlow)"/>';
  far+=repeat(21,i=>{
    const x=38+16*i, c=bands[i%6];
    const d=repeat(24,j=>`M${x+Math.floor(rand()*14)-7} ${441+j*(2+i%3)}h${1+Math.floor(rand()*8)}`);
    return `<g class="hk-water" style="animation-delay:-${(i*.79).toFixed(2)}s"><g opacity=".33">${stroke(d,c,.8)}</g>${bar(x,436,3,2,c)}</g>`;
  });
  far+=stroke(repeat(86,i=>`M${30+Math.floor(rand()*330)} ${444+Math.floor(rand()*78)}h${2+i%14}`),'#a2dcff59',.6);
  let near=`<path d="M0 481Q115 537 201 524T390 492V605H0Z" fill="#161c38" stroke="#ffaf66" stroke-width="2"/>
    <path d="M0 489Q115 545 201 532T390 500" fill="none" stroke="#617393" stroke-width="4"/>
    <path class="hk-cars" d="M0 489Q115 545 201 532T390 500" fill="none" stroke="#ffcb83" stroke-width="1.7" stroke-dasharray="3 4 2 14 3 24"/>
    <path d="M130 517V499H139V521M184 526V507H193V528" fill="#32334b" stroke="#e9b46b"/>`;
  near+=skylineRow(24,92,555,85,144,dark,4);
  // Two IFC and its fluted silver crown.
  near+=`<path d="M74 551V374L77 359L81 352L83 348H94L97 353L101 361L104 374V551Z" fill="#192242"/>
    ${bar(78,373,11,166,'#28355c')}
    ${windows(77,380,25,142,4)}
    ${stroke('M74 529V373L77 359L81 352M104 529V373L101 359L97 352M79 378V361L84 347M99 378V361L94 347M84 372V349M94 372V349M89 371V347','#9ce6fa',1.25)}
    ${stroke('M75 372H103M75 375H103M75 411H103M75 447H103M75 483H103','#9be6f8')}
    ${stroke('M79 377V527M89 377V527M99 377V527','#8ecbde88',.8)}`;
  // Bank of China Tower, a folded glass facade with unequal heights.
  near+=`<path d="M222 553V416L240 395L260 416V553Z" fill="#20294e"/>
    <path d="M222 416L241 437L222 457ZM260 416L241 437L260 457ZM222 457L260 498H222Z" fill="#42517b"/>
    ${windows(224,419,34,104,4)}
    ${stroke('M236 400V375M243 399V375M222 553V416L240 395L260 416V551M222 416L260 457L222 498L260 539M260 416L222 457L260 498L222 539M222 416H260M222 457H260M222 498H260','#d5edff',1.35)}
    ${bar(235,374,2,2,'#ff7177')}${bar(242,374,2,2,'#ff7177')}
    <path d="M262 550V396L276 371L289 396V550Z" fill="#24203f"/>
    ${windows(264,401,24,122,4)}
    ${stroke('M262 550V396L276 371L289 396V550M276 371V352M262 396H289M268 385H283M276 371V396M267 398V537M284 398V537','#ffca74')}
    <circle class="hk-water" cx="276" cy="352" r="2" fill="#ff7660"/>
    <path d="M290 516H348V550H290Z" fill="#17223c"/>
    ${bar(290,516,61,2,'#ffb763')}
    ${windows(292,521,55,18,4)}`;
  near+=skylineRow(90,130,552,22,47,dark,3)+skylineRow(184,286,555,23,48,dark,3);
  return [svg(far), svg(near)];
}

export function harbour(art, night) {
  const front = [...art.FRONT];
  [front[0],front[2]]=skyline(night);
  front[4] = pavilion(front[4],night);
  const wake = '<path d="M-19 6h38M-14 8h19M9 8h5M-6 10h14" stroke="#ffda98" opacity=".64"/>';
  const lantern = '<circle cx="11" cy="-2" r="4" fill="#ffae4d" opacity=".29"/><circle cx="11" cy="-2" r="1.5" fill="#ffdc84"/>';
  const junk = wake+art.DATA.junk.replaceAll('#70271F','#ad3425')+lantern;
  const ferry = wake+art.DATA.ferry.replace('#8F816D','#ffe699');
  return {...art, FRONT:front, DATA:{...art.DATA, junk, ferry}};
}

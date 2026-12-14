// Temple pavilion. All coordinates match the 390 x 844 stage, except the 60 x 200 vines.
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const lotus=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#d99646" stroke="#ffdb83" stroke-width=".58"><path d="M0 5Q-10 5 -12 -3Q-4 -3 0 5M0 5Q10 5 12 -3Q4 -3 0 5"/><path d="M0 5Q-6 0 0 -7Q6 0 0 5" fill="#f3bc61"/><path d="M-8 6Q0 8 8 6" fill="none"/></g>`
function light(n,i){
 const id='lan'+Number(n)+i
 const gold=n?'#ffcd68':'#e9ae4b'
 return `<g transform="translate(${i?286:104} 266)"><defs>
 <radialGradient id="${id}" cx="45%" cy="49%" r="57%"><stop stop-color="${n?'#ffec9f':'#fc8653'}"/><stop offset=".54" stop-color="${n?'#ff9840':'#e84b2a'}"/><stop offset=".87" stop-color="${n?'#e04823':'#ac2619'}"/><stop offset="1" stop-color="#691b18"/></radialGradient>
 <radialGradient id="${id}halo"><stop stop-color="#ffab49" stop-opacity="${n ? .76:.36}"/><stop offset="1" stop-color="#ffab49" stop-opacity="0"/></radialGradient>
 </defs><circle r="${n?68:46}" fill="url(#${id}halo)"/>
 <path d="M0 -46V-30" stroke="#4b2318" stroke-width="2.6"/><path d="M-.7 -45V-30" stroke="#db9149" stroke-width=".65"/>
 <circle cy="-36" r="2.9" fill="#985121"/><circle cx="-.3" cy="-36.5" r="2" fill="#ebbb60"/>
 <path d="M-8 -27Q0 -38 8 -27" fill="none" stroke="#6c3817" stroke-width="2"/>
 <rect x="-19" y="-25" width="38" height="50" rx="18" stroke="#782114" fill="url(#${id})"/>
 ${many(13,j=>{let y=j*3.35-20,w=18.8-Math.max(0,Math.abs(y)-9)**2*.041;return `<path d="M${-w} ${y}q${w} ${-y*.12} ${2*w} 0" fill="none" stroke="#702320" stroke-width=".65" opacity=".29"/>`})}
 ${[-1,1].map(side=>`<g transform="scale(${side},1)"><path d="M4 -24Q10 0 4 24M8 -23Q23 0 8 23" stroke="#892717" stroke-width="1" opacity=".56" fill="none"/><path d="M8.8 -23Q24 0 8.8 23" stroke="#ffc46a" opacity=".36" stroke-width=".8" fill="none"/></g>`).join('')}
 <path d="M-16 -16Q0 -12 16 -16M-17 15Q0 12 17 15" stroke="${gold}" stroke-width="1.15" fill="none"/>
 <path d="M-16 -12Q-10 -10 -7 -14Q0 -8 7 -14Q11 -10 16 -12 M-16 11Q-10 9 -7 13Q0 7 7 13Q11 9 16 11" stroke="${gold}" stroke-width=".8" fill="none"/>
 ${[-1,1].map(s=>`<g transform="scale(1 ${s})"><rect x="-10" y="23" width="20" height="5" rx="1.7" fill="#47231b"/><path d="M-10 24H10M-8 27H8" stroke="${gold}" stroke-width=".85"/><path d="M-6 28H6L4 30H-4Z" fill="#965125"/></g>`).join('')}
 <g class="tassel" style="animation-delay:-${i*1.7}s">
 <path d="M0 29V38" stroke="#d48934" stroke-width="1.65"/><circle cy="33" r="2.6" stroke="#ecc375" stroke-width=".8" fill="#397968"/><path d="M-2 37Q-2.5 46 -4 52Q0 54 4 52L2 37Z" fill="#a22519"/>
 <path d="M-1 38L-2 52M1 38L1.7 51" stroke="#ed5630" stroke-width="1.3"/><rect x="-2.7" y="36" width="5.4" height="3" rx="1" fill="${gold}"/></g></g>`
}
function beam(n){
 const cloud=`<path d="M0 6H14Q24 6 25 0Q26 -7 18 -6Q12 -5 14 0Q16 3 19 0M23 4H36Q43 4 44 0T40 -4Q37 -4 38 -1M6 3H10Q7 -4 13 -7M27 -1Q33 -1 34 -5" fill="none" stroke="#dc9851" stroke-width="1.35" stroke-linecap="round"/>`
 return `<g opacity="${n ? .74:1}"><rect y="166" width="390" height="20" fill="#712b22"/><path d="M0 167H390M0 185H390" stroke="#d19443" stroke-width="1.7"/>
 ${[1,-1].map(side=>`<g transform="translate(${side===1?0:390} 0) scale(${side} 1)">
 <path d="M52 170H174L182 176L174 182H52Z" fill="#9c3926" stroke="#ad6534"/>
 ${[61,121].map(x=>`<g transform="translate(${x} 176) scale(1.13 .72)">${cloud}</g>`).join('')}
 <path d="M41 187H141Q126 192 113 210L85 221L65 238H41Z" fill="#63261d"/>
 <g transform="translate(116 202) scale(-1 .93)">${cloud}</g>
 <path d="M0 143H71L66 154H57L52 167H0Z" fill="#542c1e" stroke="#361c15" stroke-width="2"/>
 <path d="M0 145H69M0 154H65M0 163H52" stroke="#9e6132" stroke-width="2"/>
 <path d="M0 165H58V183H0Z" fill="#284c44" stroke="#c28c42" stroke-width="1.5"/>
 <path d="M5 171H49V177H5" stroke="#71927b" stroke-width=".8" fill="none" opacity=".8"/>
 <path d="M0 186H68L63 193H55L50 206H41V217H21V206H12L7 193H0Z" fill="#55251c" stroke="#371b15" stroke-width="1.3"/>
 <path d="M0 189H64M10 196H51M18 204H43" stroke="#c08040" stroke-width="2.1"/>
 <rect x="22" y="191" width="18" height="19" rx="3" fill="#a14427" stroke="#7b3923"/><circle cx="31" cy="200" r="4" fill="#cd9141"/>
 </g>`).join('')}
 <path d="M175 168H215L220 176L215 184H175L170 176Z" fill="#25423c" stroke="#d69148"/>${lotus(195,176,.85)}</g>`
}
function shell(n){
 const id=n?'dark':'sun',ink=n?'#331a0c':'#481d19',lit=n?'#bc7942':'#e6a14e',inlay=n?'#976036':'#ce8440',red=n?'#7e3418':'#a13620'
 const bar=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
 const line=(d,c,w=1,o=1)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
 const star='M-3 -18Q0 -24 3 -18C7 -9 9 -7 18 -3Q24 0 18 3C9 7 7 9 3 18Q0 24 -3 18C-7 9 -9 7 -18 3Q-24 0 -18 -3C-9 -7 -7 -9 -3 -18Z'
 const side=`<path d="M0 217H49V581H59V604H0Z" fill="url(#${id}red)"/>
 <rect x="3" y="215" width="54" height="371" fill="url(#${id}red)" rx="6"/>
 ${line('M4 216V570M56 222V581',ink,3)}${line('M6 219V570M54 227V574',inlay,1,.65)}
 ${many(9,i=>line('M'+(8+5*i)+' '+(264+i%4*11)+'q3 52 0 111t.5 104',i%2?ink:lit,.7,.13))}
 <g transform="translate(29 264) scale(.78)">
 <path d="${star}" fill="${ink}" stroke="#3b1715" stroke-width="2.8"/>
 <path d="${star}" transform="scale(.97)" fill="none" stroke="${inlay}" stroke-width="1.25"/>
 <path d="${star}" transform="scale(.79)" fill="url(#${id}paper)" stroke="#220f10" stroke-width="1.8"/>
 ${line('M-3 -11V11M3 -11V11M-11 3H11M-11 -3H11',ink,1.35)}
 </g>
 ${bar(4,289,52,5,ink)}${bar(5,289,50,1,lit)}
 <rect x="10" y="302" width="40" height="224" rx="4" fill="${ink}" stroke="${inlay}" stroke-width=".8"/>
 <rect x="13" y="306" width="34" height="217" rx="3" fill="url(#${id}wood)"/>
 ${line('M16 509V320Q23 320 23 311H37Q37 320 44 320V509Q37 509 37 518H23Q23 509 16 509Z',inlay,.8,.7)}
 ${bar(0,535,58,66,ink)}${bar(3,539,52,51,'#482521')}${bar(7,544,44,41,'#643024')}${bar(10,546,38,36,ink)}
 ${bar(0,531,59,7,'#54221c')}${bar(0,531,59,1.3,lit)}${bar(0,541,58,1,inlay)}
 ${bar(0,590,59,3,inlay)}${bar(0,594,63,8,'#301913')}
 <path d="M0 600H62L67 606H0Z" fill="#291511" opacity=".65"/>`
 const posts=many(10,i=>{const x=78+26*i;return `<g transform="translate(${x} 555)">
 ${bar(-3,0,6,30,red)}${bar(1,0,2,30,ink)}${bar(-2.8,0,1.2,30,inlay)}
 ${bar(-4,0,8,4,ink)}${bar(-4,3,8,1,lit)}${bar(-4,25,8,4,ink)}${bar(-4,25,8,1,inlay)}</g>`})
 const rail=`${posts}${bar(61,546,268,10,ink)}${bar(62,547,266,6,red)}${bar(62,546,266,1.7,lit)}
 ${bar(62,551,266,1,'#812f20')}${bar(62,583,266,10,ink)}${bar(62,584,266,5,red)}${bar(62,584,266,1,inlay)}
 ${[67,143,247,323].map(x=>`<g transform="translate(${x} 547)">${bar(-5,-6,10,51,ink)}${bar(-4,-5,7,48,red)}${bar(-3,-2,1.6,44,inlay)}
 ${bar(-7,38,14,9,ink)}${bar(-6,39,12,1.5,inlay)}
 <path d="M-7 0H7V7L4 10H-4L-7 7Z" fill="#304941" stroke="${lit}" stroke-width=".9"/>
 <circle cy="4" r="1.5" fill="${lit}"/><path d="M-7 -3L-4 -7L0 -10L4 -7L7 -3Z" fill="${inlay}" stroke="${ink}" stroke-width=".9"/>
 ${bar(-7,-3,14,2,lit)}</g>`).join('')}`
 return `<g><defs><linearGradient id="${id}red"><stop stop-color="${ink}"/><stop offset=".32" stop-color="${red}"/><stop offset=".88" stop-color="${n?'#99431e':'#bd4a2d'}"/><stop offset="1" stop-color="${ink}"/></linearGradient>
 <linearGradient id="${id}wood" x2="0" y2="1"><stop stop-color="${ink}"/><stop offset=".6" stop-color="${n?'#673116':'#883323'}"/><stop offset="1" stop-color="${ink}"/></linearGradient>
 <radialGradient id="${id}paper"><stop stop-color="${n?'#ffcd79':'#be7b4e'}"/><stop offset="1" stop-color="${n?'#ae572f':'#593131'}"/></radialGradient>
 </defs>
 ${side}<g transform="translate(390 0) scale(-1 1)">${side}</g>${rail}</g>`
}
function trail(n,r){
 const tones=n?['#214039','#335742','#4a7056','#71915b']:['#235344','#427954','#699458','#96ac60']
 const leaf=(x,y,dir,k,rot)=>`<g transform="translate(${x} ${y}) scale(${dir*k} ${k}) rotate(${rot})"><path d="M0 0C3 -6 15 -5 19 8C12 8 3 12 0 0Z" fill="${tones[0]}" stroke="#1b4337" stroke-width=".6"/><path d="M0 0C3 -6 15 -5 19 8Q11 2 0 0" fill="${tones[2]}"/><path d="M1 0Q10 1 17 7M7 1L10 -1M11 4L9 6" fill="none" stroke="${tones[3]}" stroke-width=".8"/></g>`
 const flower=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${many(5,i=>`<path transform="rotate(${i*72})" d="M0 1Q-6 -6 -2 -8L0 -7L2 -8Q6 -6 0 1" fill="${n?i%2?'#b57b97':'#d4a0aa':i%2?'#f6b4aa':'#ffe3be'}" stroke="#b65c64" stroke-width=".55"/>`)}<circle r="2" fill="#ffb448"/><circle cx="-.7" cy="-.7" r=".75" fill="#fff3a7"/></g>`
 let v=''
 for(let j=0;j<3;j++){
 let l=[r?196:238,r?149:124,r?94:79][j]
 let x=y=>[33,20,43][j]+5*Math.sin(.056*y+j*1.6)+Math.sin(.113*y)*1.6
 let branch='M'+x(0)+' 0'
 for(let y=4;y<l;y+=4)branch+='L'+x(y).toFixed(1)+' '+y
 v+=`<path d="${branch}" stroke="${tones[0]}" stroke-width="2" fill="none"/>`
 for(let y=10+j*5,i=0;y<l;y+=10+Math.sin(i*3)*2,i++){
 let dir=i%2===0?1:-1
 if(j===1&&y>43&&y<103&&dir<0)continue
 v+=leaf(x(y),y,dir,(.66+.23*Math.cos(i*2+j))*(1-.38*y/l),15+36*Math.sin(i+3*j))
 }
 }
 for(const [x,y,k] of [[17,32,.8],[42,49,.92],[49,59,.55],[27,111,.95],[19,118,.57],[40,149,.74],[30,181,.57]])v+=flower(x,y+(r?7:0),k)
 return v
}

export function lanterns(night) {
  return `<svg viewBox="0 0 390 844" aria-hidden="true">${[104,286].map((x,i) =>
    `<g class="sway-lantern" style="transform-origin:${x}px 220px;animation-duration:${i?6.9:5.6}s;animation-delay:${i?-2.1:0}s">${light(night,i)}</g>`
  ).join('')}</svg>`;
}

export function vine(night, right) {
  return `<svg viewBox="0 0 60 200" overflow="visible" aria-hidden="true">${trail(night,right)}</svg>`;
}

export function pavilion(night) {
  const warmth = `<defs><linearGradient id="warmDeck" x2="0" y2="1"><stop stop-color="#542a10" stop-opacity=".05"/><stop offset="1" stop-color="#221107" stop-opacity=".26"/></linearGradient><radialGradient id="poolwarm"><stop stop-color="#ffac46" stop-opacity=".25"/><stop offset="1" stop-color="#ffa14d" stop-opacity="0"/></radialGradient></defs>
 <rect y="604" width="390" height="240" fill="url(#warmDeck)"/>
 <ellipse cx="194" cy="704" rx="213" ry="99" fill="url(#poolwarm)"/>`;
  return shell(night) + beam(night) + (night ? warmth : '');
}

// Dress only the terrace railing cat. Preserve the animation hooks for the paw, face and ear.
export function dressCat(catLayer, night){
 const cat=catLayer.querySelector('.cat-pose')
 if(!cat)return
 const x=night?62:68
 cat.insertAdjacentHTML('afterbegin',`<g  transform="translate(${x} 546)"><ellipse rx="32" ry="3.1" cy="3" fill="#260d19" opacity=".57"/>
 <path d="M-29 -2Q-34 2 -29 6Q-2 10 29 6Q34 2 29 -2Z" fill="#183734" stroke="#351b13"/>
 <rect x="-31" y="-3" width="62" height="9" rx="4" fill="${night?'#31504d':'#3e7561'}" stroke="#d69851" stroke-width=".9"/>
 <path d="M-29 1Q0 5 29 1" stroke="#8ab792" stroke-width="1" fill="none"/>
 <path d="M-28 3H28" stroke="#f8d08b" stroke-dasharray="2 2" stroke-width=".6"/><ellipse rx="28" ry="3.5" cy="-1" fill="#284441"/></g>`)
 const face=cat.querySelector('.cat-head')
 face.insertAdjacentHTML('beforeend',`<g ><path d="M62 495Q63 499 65 500M66 496L69 500M70 498L72 500" fill="none" stroke="#ae632a" stroke-width="1.15" stroke-linecap="round"/>
 <path d="M51 513l-.5 1M53 513l-.5 1M71 513l-.5 1M73 513l-.5 1" stroke="#e88478" stroke-width=".8" stroke-linecap="round"/></g>`)
 cat.querySelector('.cat-bell').insertAdjacentHTML('beforebegin',`<g >
 <path d="M48 521L60 526L74 520L69 531L63 534L54 531Z" fill="#a82d24" stroke="#962e23" stroke-width=".6"/>
 <path d="M50 523L62 531L72 524" fill="none" stroke="#ffb24c" stroke-width="1"/>
 <circle cx="69" cy="527" r="1" fill="#f3edbf"/></g>`)
 cat.querySelectorAll('.cat-eyes .eye-l,.cat-eyes .eye-r').forEach((el,i)=>{
 const x=i?67.8:56.2
 el.innerHTML=`<g ><ellipse cx="${x}" cy="508" rx="2.66" ry="3.22" fill="#45261c"/><ellipse cx="${x}" cy="507.5" rx="2.34" ry="2.6" fill="#281819"/><circle cx="${x+.8}" cy="506.7" r=".94" fill="white"/><circle cx="${x-.83}" cy="509.6" r=".48" fill="#ffc177"/></g>`
 })
 if (night) rest(catLayer)
}
function rest(catLayer){
 const sleep=catLayer.querySelector('.cat-asleep'), face=catLayer.querySelector('.cat-head').cloneNode(true)
 face.removeAttribute('transform')
 face.setAttribute('class','nap')
 face.querySelector('.cat-eyes').innerHTML='<path d="M53.2 508.6q2.9 2.6 5.8 -.25M65 508.4q2.7 2.4 5.7 -.35" fill="none" stroke="#38241d" stroke-width="1.45" stroke-linecap="round"/>'
 face.querySelector('.cat-ear').setAttribute('class','cat-near-ear')
 face.querySelector('.cat-near-ear').removeAttribute('transform')
 const side=sleep.querySelector('.cat-side')
 sleep.innerHTML=''
 sleep.append(side)
 side.insertAdjacentHTML('beforeend','<path d="M71 521q-1 4 2 6M76 522q-2 2 0 5" stroke="#a56a31" stroke-width="1.4" fill="none" stroke-linecap="round"/>')
 sleep.insertAdjacentHTML('beforeend',`<path d="M55 522 Q67 528 66 541L53 543Z" fill="#ad3020" stroke="#77271b"/><path d="M61 527Q65 531 64 540" stroke="#faae48" fill="none"/>
 <path d="M86 537Q93 548 63 544" fill="none" stroke-linecap="round" stroke="#734830" stroke-width="8"/><path d="M86 537Q93 548 63 544" fill="none" stroke-linecap="round" stroke="#efd6ae" stroke-width="5.6"/><path d="M72 544.6L63 544" fill="none" stroke="#b87738" stroke-width="5.6" stroke-linecap="round"/>
 <path d="M77 542l-.3 5M82 541l.9 5" stroke="#cd8e43" stroke-width="1.7"/>
 <g transform="translate(48.5 529) rotate(-12) scale(.93) translate(-62 -508)">${face.outerHTML}</g>
 <circle cx="64" cy="537" r="3" fill="#e7a443" stroke="#8c5125"/><path d="M61.6 537h4.8M64 537v2.5" stroke="#7b471e" stroke-width=".7"/><circle cx="63.3" cy="535.6" r=".83" fill="#ffe89c"/>
 <g fill="#f3e1c4" stroke="#835638" stroke-width="1.15"><ellipse cx="46" cy="543.2" rx="6" ry="3.3"/><ellipse cx="56.4" cy="542.6" rx="6.3" ry="3.8"/></g><path d="M44 543v2m2-2v2m8-2v2m2-2v2" stroke="#ac7d56" stroke-width=".7"/>`)
}

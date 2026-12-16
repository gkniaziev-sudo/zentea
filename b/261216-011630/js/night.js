// Fixed seed keeps the night sky and the lights in the pines stable on re-entry.
// Only group opacity and transforms animate. The meteor uses the existing ambient clock.
const halo=(id,c)=>`<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity=".85"/><stop offset=".25" stop-color="${c}" stop-opacity=".38"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
const dot=(x,y,r,c,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`
const wrap=(x,y,s,html)=>`<g transform="translate(${x} ${y}) scale(${s})">${html}</g>`
let seed=5427
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const jewels=[[133,280,1.05],[185,232,.74],[211,256,.9],[274,260,1],[190,317,.58],[147,336,.71],[286,350,.64],[156,249,.42],[119,314,.57],[198,285,.58],[258,325,.42]]
let starfield=''
for(let j=0;j<5;j++){
 let group=''
 for(let i=0;i<42;i++){
 const x=Math.floor(80+rand()*238),y=Math.floor(204+rand()*169)
 if(Math.hypot(x-238,y-296)<30||Math.hypot(x-216,y-340)<13)continue
 group+=dot(x,y,(.25+rand()**3*.62).toFixed(2),['#ffebc5','#bed7ff','#f2f1ff'][j%3],(.32+rand()*.63).toFixed(2))
 }
 starfield+=`<g style="animation:valley-shimmer ${5+j*.7}s ease-in-out -${j*2.7}s infinite">${group}</g>`
}
jewels.forEach(([x,y,s],i)=>{
 const color=i%3?'#dceaff':'#fff1c6'
 starfield+=wrap(x,y,s,dot(0,0,1,color)+`<g style="animation:valley-shine ${4.8+i%4*1.1}s ease-in-out -${(i*2.17+2.6).toFixed(2)}s infinite">${dot(0,0,12,'url(#starshine)')}<path fill="${color}" d="M0 -6Q.5 -.55 5 0Q.5 .55 0 6Q-.5 .55 -5 0Q-.5 -.55 0 -6"/></g>`)
})
export const nightSky = `<g class="night-stars"><defs>${halo('starshine','#a9ceff')}${halo('blueHaze','#7f88cc')}<linearGradient id="depth" x2="0" y2="1"><stop stop-color="#0b1135" stop-opacity=".77"/><stop offset="1" stop-color="#272066" stop-opacity="0"/></linearGradient></defs>
<rect x="55" y="185" width="280" height="185" fill="url(#depth)"/>
<ellipse cx="149" cy="279" rx="120" ry="31" transform="rotate(-38 149 279)" fill="url(#blueHaze)" opacity=".26"/>${starfield}</g>`;
let flies=''
;[[87,389],[93,439],[119,468],[140,508],[269,475],[297,422],[279,448],[247,515],[109,493],[301,380],[85,416],[267,501]].forEach(([x,y],i)=>{
 const d=9+rand()*9
 flies+=wrap(x,y,.6+rand()*.63,`<g class="pine-light" style="--dx:${i%2?-8:10}px;--dy:${-8-rand()*12}px;animation-duration:${d}s;animation-delay:-${rand()*d}s"><g style="animation:glowbug ${4.5+rand()*4}s ease-in-out -${rand()*8}s infinite">${dot(0,0,9,'url(#fly)')}${dot(0,0,1.14,'#fff8af')}</g></g>`)
})
export const fireflies = `<g><defs>${halo('fly','#ffe582')}</defs>${flies}</g>`;

export const meteor = `<defs>${halo('meteorHead','#c1dcff')}<linearGradient id="tail"><stop stop-color="#93baff" stop-opacity="0"/><stop offset="1" stop-color="#fffdea"/></linearGradient></defs>
<g class="valley-meteor" opacity="0"><path fill="url(#tail)" opacity=".26" d="M-86 0L0 -2.4V2.4Z"/><path fill="url(#tail)" d="M-72 0L0 -.84V.84Z"/>${dot(0,0,10,'url(#meteorHead)')}${dot(0,0,1.55,'#fffefa')}</g>`;

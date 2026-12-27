(()=>{
const collections=[[3,2,4,1,0,5],Array.from({length:12},(_,i)=>i+6)];
const names=['Interior','Street corner','Mountain pass','Rocky coast','Temple courtyard','Badminton hall','Market stall','Bakery','Crosswalk','Boardwalk','Marine show','Wedding','Desert road','Floral kimono','River tubing','Woodland ride','Kayaking','Cycling'];
const excerpts=[
 'A bustling indoor market stall is filled with colorful merchandise…',
 'This image captures the inviting interior of a cozy café or bakery,…',
 'Two people stand on a bustling city street corner, surrounded by…',
 'A long wooden boardwalk stretches along a rocky coastline, leading…',
 'A lively marine animal show unfolds in front of a festive, theater-…',
 'A bride and groom walk hand in hand down a grand hallway toward a…',
 'A winding road cuts through a vast desert landscape, flanked by red…',
 'A woman in a vibrant pink and white floral kimono stands centered on…',
 'People are tubing down a turbulent river, riding inflatable tubes…',
 'A rider in full gear navigates a forest trail on a snowmobile under a…',
 'People are paddling canoes and kayaks down a serene, tree-lined river…',
 'A cyclist wearing a helmet and a white shirt rides down a narrow…'
];
const bins=['Base training','Native · 1.0×','Native · 1.5×','Native · 2.0×','Native · 2.5×'];
let collection=0, pos=0;
function showSample(next){
 const items=collections[collection];
 pos=(next+items.length)%items.length;
 const id=items[pos];
 $('#sceneTitle').textContent=names[id];
 $('#excerpt').hidden=id<6;
 if(id>=6)$('#excerpt').innerHTML='<b>Caption excerpt</b>“'+excerpts[id-6]+'”';
 $('#counter').textContent=String(pos+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
 $('#erp').src='benchmark/'+id+'-0.webp';
 $('#crop').src='benchmark/'+id+'-1.webp';
 $('#erp').alt=names[id]+' panorama';
 $('#crop').alt=names[id]+' selected view';
 $('#trace').setAttribute('d',footprints[id]||'');
 $('#tier').textContent=id<6?'':bins[id<10?0:1+Math.floor((id-10)/2)];
 all('#thumbs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===pos));
}
function selectSet(index){
 collection=index;
 $('#images').classList.toggle('training',index===1);
 all('#sets button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 $('#images').hidden=index===2;
 $('#dataset-video').hidden=index!==2;
 if(index===2)return;
 if(!$('#benchmark').hidden)$('#movie').pause();
 $('#boundary').hidden=!!index;
 $('#thumbs').replaceChildren(...collections[index].map((id,i)=>{
  const btn=document.createElement('button');
  btn.innerHTML='<img src="benchmark/'+id+'-0.webp" alt=""><span>'+names[id]+'</span>';
  btn.onclick=()=>showSample(i);
  return btn;
 }));
 showSample(0);
}
all('#sets button').forEach((b,i)=>b.onclick=()=>selectSet(i));
$('#prev').onclick=()=>showSample(pos-1);
$('#next').onclick=()=>showSample(pos+1);
$('#boundary').onclick=e=>{
 const on=e.currentTarget.getAttribute('aria-pressed')==='true';
 e.currentTarget.setAttribute('aria-pressed',!on);
 $('#overlay').style.display=on?'none':'';
};
const box=$('#lightbox');
for(const b of all('.views button'))b.onclick=()=>{
 $('#zoomName').textContent=b.querySelector('img').alt;
 const clone=b.cloneNode(true);
 clone.removeAttribute('id');
 clone.onclick=()=>box.close();
 clone.setAttribute('aria-label','Close enlarged image');
 const trace=clone.querySelector('path');
 if(trace){trace.id='largeTrace';clone.querySelector('use').setAttribute('href','#largeTrace');clone.querySelector('svg').removeAttribute('id')}
 clone.querySelector('img').removeAttribute('id');
 $('#zoomContent').replaceChildren(clone);
 box.showModal();
};
$('#lightbox .dismiss').onclick=()=>box.close();
box.onclick=e=>{if(e.target===box)box.close()};
selectSet(location.hash==='#dataset-video'?2:0);

const sceneData=[['Indoor / enclosed',28.9],['Urban / streets',24.4],['Mountains / rocky',13.3],['Sports / recreation',8.7],['Stages / events',6],['Coasts / marine',5.3],['Rivers / lakes / wetlands',5],['Cultural / historic',4.8],['Snow / ice',4.3],['Parks / gardens',4.2],['Rural / grassland',4.1],['Forests / woodland',4],['Transport',1.7],['Deserts / dunes',.7]];
$('#cues').innerHTML=sceneData.map(([name,p])=>`<div><span>${name}</span><i><em style="width:${p/30*100}%"></em></i><b>${p.toFixed(1)}%</b></div>`).join('');
const sizes=[['1600 × 800',10.1],['2160 × 1080',49.8],['2880 × 1440',18.1],['3840 × 1920',11.3],['4320 × 2160',3.9],['Other',6.9]];
$('#resolution').innerHTML=sizes.map(([name,v])=>`<div><b>${v.toFixed(1)}%</b><i style="height:${v*2}px"></i><span>${name.replace(' × ','<br>× ')}</span></div>`).join('');
function histogram(target,data,maximum,first,step,ticks,unit){
 const labels=[0,maximum/2,maximum].map(y=>`<span style="bottom:${y/maximum*100}%">${y}%</span>`).join('');
 const bars=data.map((v,i)=>`<i style="height:${100*v}%"><span>${first+i*step}${unit}–${first+(i+1)*step}${unit}</span></i>`).join('');
 const axis=ticks.map(t=>`<b style="left:${100*(t-first)/(step*data.length)}%">${t}${unit}</b>`).join('');
 $(target).innerHTML='<div class="plot">'+labels+bars+axis+'</div><div class="fine">'+step+(unit?'° bins':' words per bin')+'</div>';
}
histogram('#fov',histograms[0],30,60,5,[60,100,140],'°');
histogram('#words',histograms[1],15,20,2,[20,40,60],'');
const tiers=[['1024 × 576',2870],['1536 × 864',6390],['2048 × 1152',1976],['2560 × 1440',508]];
$('.stack').innerHTML=tiers.map(([,n])=>`<i style="flex:${n}"></i>`).join('');
$('#tiers').innerHTML=tiers.map(([size,n])=>`<div><i></i>${size}<b>${n.toLocaleString('en-US')} pairs</b></div>`).join('');

// Appendix D, pinhole special case (L = 0, pitch = roll = 0).
const rad=Math.PI/180, half=Math.tan(50*rad), vertical=half*9/16;
// Known correspondences in the 640 × 360 illustration, all visible at 1.60×.
const points=[[149,241],[207,142],[270,250],[327,106],[416,84],[391,127],[416,201],[471,166]];
const dot=(x,y,cls='')=>`<circle cx="${x}" cy="${y}" r="6" class="${cls}"/>`;
$('#landmarks').innerHTML=points.map(([x,y])=>dot(x,y)).join('');
// Oblique projection of a 16:9 plane. Zoom shrinks the footprint about its center.
const tanH=Math.tan(40*rad),tanV=tanH*9/16;
const fov=(t,zoom)=>2*Math.atan(t/zoom);
function setField(rect,z){
 const w=640/z,h=360/z;
 for(const [key,value] of Object.entries({x:320-w/2,y:180-h/2,width:w,height:h}))rect.setAttribute(key,value);
}
function cameraDiagram(svg,label){
 svg.innerHTML=`
  <defs>
   <clipPath id="${svg.id}Field"><rect/></clipPath>
   <clipPath id="${svg.id}LCD"><rect x="2" y="7" width="31" height="18"/></clipPath>
  </defs>
  <g transform="matrix(.2875 .065625 0 .494444 270 9)">
   <image href="benchmark/harbor.svg" width="640" height="360" opacity=".22"/>
   <image href="benchmark/harbor.svg" width="640" height="360" clip-path="url(#${svg.id}Field)"/>
  </g>
  <path d="M124 144L270 9 454 51 454 229 270 187 270 9M124 144L454 51M124 144L454 229M124 144L270 187"
        stroke="#8096b8" stroke-dasharray="5 5" stroke-width="1.6"/>
  <g stroke="currentColor" stroke-width="2.5">
   <path class="frustum" fill="currentColor" fill-opacity=".13"/>
   <path d="M124 144L362 119" stroke-dasharray="6 6" stroke-width="1.5"/>
  </g>
  <g transform="translate(124 144) rotate(-6)">
   <path d="M-54 -20H-4Q9 0 -4 20H-54Z" fill="#273752"/>
   <path d="M-48 -13H-6" stroke="#576c87" stroke-width="5"/>
   <path d="M-14 -19Q-3 0 -14 19" stroke="currentColor" stroke-width="5"/>
   <ellipse cx="-3" rx="7" ry="20" fill="#111f36"/>
   <ellipse rx="4" ry="15" fill="currentColor"/>
   <g class="body">
    <path fill="#142038" d="M-48 -24H-23Q-9 0 -23 24H-48Z"/>
    <path stroke="#526181" stroke-width="2" d="M-32 -22Q-21 0 -32 22M-37 -22Q-26 0 -37 22"/>
    <path fill="#405473" d="M-92 -32L-71 -40L-17 -31L-38 -23Z"/>
    <path fill="#24344e" d="M-38 -23L-17 -31V31L-38 40Z"/>
    <path fill="#16253e" d="M-92 -32L-38 -23V40L-92 31Z"/>
    <path fill="currentColor" d="M-92 -32L-38 -23L-17 -31V-24L-38 -16L-92 -25Z"/>
    <path fill="#24344e" d="M-82 -33L-76 -46L-52 -42L-48 -28Z"/>
    <path fill="#6883a1" d="M-74 -41L-58 -38" stroke="#8195af" stroke-width="4"/>
    <ellipse cx="-34" cy="-34" rx="7" ry="3.5" fill="currentColor"/>
    <g transform="matrix(1 .16 0 1 -87 -14)">
     <rect width="35" height="34" rx="3" fill="#334660"/>
     <g clip-path="url(#${svg.id}LCD)"><image class="display" href="benchmark/harbor.svg" x="2" y="7" width="31" height="18"/></g>
    </g>
    <circle cx="-45" cy="-7" r="3" fill="currentColor"/>
    <circle cx="-45" cy="5" r="3" fill="#a9c1d9"/>
   </g>
  </g>`;
 const field=svg.querySelector('clipPath rect'),rays=svg.querySelector('.frustum'),body=svg.querySelector('.body'),display=svg.querySelector('.display');
 return z=>{
  setField(field,z);
  display.setAttribute('transform',`translate(17.5 16) scale(${z}) translate(-17.5 -16)`);
  const [a,b,c,d]=[[-92,-110],[92,-68],[92,110],[-92,68]].map(([x,y])=>[362+x/z,119+y/z]);
  rays.setAttribute('d',`M124 144L${a} ${b}Z M124 144L${b} ${c}Z M124 144L${c} ${d}Z M124 144L${d} ${a}Z`);
  body.setAttribute('transform',`translate(${-32*(z-1)} 0)`);
  label.textContent=`H ${(fov(tanH,z)/rad).toFixed(1)}° · V ${(fov(tanV,z)/rad).toFixed(1)}°`;
 };
}
cameraDiagram($('#refCamera'),$('#refFov'))(1);
const zoomCamera=cameraDiagram($('#outCamera'),$('#newFov'));
function zoomHarbor(){
 const z=$('#lens').valueAsNumber/100;
 $('#magnification').value=z.toFixed(2)+'×';
 $('#lens').setAttribute('aria-valuetext',z.toFixed(2)+' times');
 $('#zoomed').setAttribute('transform',`translate(320 180) scale(${z}) translate(-320 -180)`);
 const w=640/z,h=360/z,x0=320-w/2,y0=180-h/2;
 $('#shade').setAttribute('d',`M0 0H640V360H0Z M${x0} ${y0}h${w}v${h}h-${w}Z`);
 setField($('#lensFrame'),z);
 zoomCamera(z);
 // Center and rotation stay fixed, so both contribute 1.
 const similarity=t=>Math.cos(fov(t,1)-fov(t,z));
 $('#viewScore').value=((2+similarity(tanH)+similarity(tanV))/4).toFixed(4);
 let total=0;
 $('#offsets').innerHTML=points.map(([x,y])=>{
  const dx=(x-320)*(z-1),dy=(y-180)*(z-1);
  total+=Math.hypot(dx/639,dy/359);
  return `<line x1="${x}" y1="${y}" x2="${x+dx}" y2="${y+dy}"/>`+dot(x,y)+dot(x+dx,y+dy,'to');
 }).join('');
 $('#pointScore').value=(total/points.length/Math.SQRT2).toFixed(4);
}
$('#lens').oninput=zoomHarbor;
$('#resetLens').onclick=()=>{$('#lens').value=100;zoomHarbor()};
zoomHarbor();
const rays=Array.from({length:16384},(_,j)=>{
 const z=1-2*(j+.5)/16384, r=Math.sqrt(1-z*z),t=j*Math.PI*(3-Math.sqrt(5));
 return [r*Math.cos(t),r*Math.sin(t),Math.abs(z)];
});
function inside([x,y,z],c,s){
 const depth=c*x+s*y;
 return depth>0 && Math.abs(c*y-s*x)<=half*depth+1e-7 && z<=vertical*depth+1e-7;
}
const reference=rays.map(r=>inside(r,1,0));
function footprint(yaw){
 const points=[];
 for(let i=-50;i<=50;i++){
  const y=Math.atan(vertical*Math.cos(i*rad))/Math.PI*500;
  points.push([500+(yaw+i)*1000/360,250-y]);
 }
 return 'M'+points.concat(points.slice().reverse().map(([x,y])=>[x,500-y])).map(p=>p.join(',')).join(' ')+'Z';
}
function score(){
 const angle=Number($('#yaw').value),c=Math.cos(angle*rad),s=Math.sin(angle*rad);
 let union=0,overlap=0;
 rays.forEach((r,j)=>{
  const hit=inside(r,c,s);
  if(reference[j]||hit)union++;
  if(reference[j]&&hit)overlap++;
 });
 $('#shifted').setAttribute('d',footprint(angle));
 $('#iou').value=(overlap/union).toFixed(3);
 $('#angle').value=(angle>0?'+':'')+angle+'°';
}
$('#fixed').setAttribute('d',footprint(0));
$('#yaw').oninput=score;
const surface=$('.simulation');
function aim(e){
 const r=surface.getBoundingClientRect();
 $('#yaw').value=Math.round(((e.clientX-r.left)/r.width-.5)*360);
 score();
}
surface.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return;
 surface.setPointerCapture(e.pointerId);
 aim(e);
};
surface.onpointermove=e=>{if(surface.hasPointerCapture(e.pointerId))aim(e)};
$('#align').onclick=()=>{$('#yaw').value=0;score()};
score();
})();

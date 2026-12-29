(()=>{
const items=[3,2,4,1,0,5];
const names=['Interior','Street corner','Mountain pass','Rocky coast','Temple courtyard','Badminton hall'];
let pos=0;
function showSample(next){
 pos=(next+items.length)%items.length;
 const id=items[pos];
 $('#sceneTitle').textContent=names[id];
 $('#counter').textContent=String(pos+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
 $('#erp').src='benchmark/'+id+'-0.webp';
 $('#crop').src='benchmark/'+id+'-1.webp';
 $('#erp').alt=names[id]+' panorama';
 $('#crop').alt=names[id]+' selected view';
 $('#trace').setAttribute('d',footprints[id]||'');
 all('#thumbs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===pos));
}
items.forEach((id,i)=>{
 const btn=document.createElement('button');
 btn.innerHTML='<img src="benchmark/'+id+'-0.webp" alt=""><span>'+names[id]+'</span>';
 btn.onclick=()=>showSample(i);
 $('#thumbs').append(btn);
});
showSample(0);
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
// Both 16:9 cameras face the same target, with centers in relative scene units.
const tanH=Math.tan(40*rad),tanV=tanH*9/16;
const fov=(t,zoom)=>2*Math.atan(t/zoom);
function setField(rect,z){
 const w=640/z,h=360/z;
 for(const [key,value] of Object.entries({x:320-w/2,y:180-h/2,width:w,height:h}))rect.setAttribute(key,value);
}
const depth=.44;
const camera=(x,z)=>({x,depth,yaw:Math.atan2(x,depth),h:fov(tanH,z),v:fov(tanV,z)});
const ref=camera(-.24,1);
const angles=c=>(c.h/rad).toFixed(1)+'° × '+(c.v/rad).toFixed(1)+'°';
$('#refFov').textContent=angles(ref);
let renderHarbor;
function updateCameras(){
 const offset=$('#offset').valueAsNumber/100;
 const out=camera(ref.x+offset,$('#lens').valueAsNumber/100);
 $('#distance').value=offset.toFixed(2);
 $('#offset').setAttribute('aria-valuetext',offset.toFixed(2)+' scene units');
 $('#newFov').textContent=angles(out);
 const terms=[out.yaw-ref.yaw,out.h-ref.h,out.v-ref.v,Math.PI/2*Math.min(1,offset)];
 $('#viewScore').value=(terms.reduce((sum,t)=>sum+Math.max(0,Math.cos(t)),0)/4).toFixed(4);
 if(renderHarbor)renderHarbor(out);
}
const observeHarbor=new IntersectionObserver(async entries=>{
 if(!entries.some(entry=>entry.isIntersecting))return;
 observeHarbor.disconnect();
 try{
  const {createHarbor}=await import('./benchmark/harbor3d.js');
  renderHarbor=createHarbor(ref);
  updateCameras();
  $('.cameras').removeAttribute('aria-busy');
 }catch(error){
  console.warn(error);
  renderHarbor=null;
  $('.cameras').hidden=true;
  $('#noModel').hidden=false;
 }
},{rootMargin:'300px'});
observeHarbor.observe($('.model'));
function zoomHarbor(){
 const z=$('#lens').valueAsNumber/100;
 $('#magnification').value=z.toFixed(2)+'×';
 $('#lens').setAttribute('aria-valuetext',z.toFixed(2)+' times');
 $('#zoomed').setAttribute('transform',`translate(320 180) scale(${z}) translate(-320 -180)`);
 const w=640/z,h=360/z,x0=320-w/2,y0=180-h/2;
 $('#shade').setAttribute('d',`M0 0H640V360H0Z M${x0} ${y0}h${w}v${h}h-${w}Z`);
 setField($('#lensFrame'),z);
 updateCameras();
 let total=0;
 $('#offsets').innerHTML=points.map(([x,y])=>{
  const dx=(x-320)*(z-1),dy=(y-180)*(z-1);
  total+=Math.hypot(dx/639,dy/359);
  return `<line x1="${x}" y1="${y}" x2="${x+dx}" y2="${y+dy}"/>`+dot(x,y)+dot(x+dx,y+dy,'to');
 }).join('');
 $('#pointScore').value=(total/points.length/Math.SQRT2).toFixed(4);
}
$('#lens').oninput=zoomHarbor;
$('#offset').oninput=updateCameras;
$('#resetLens').onclick=()=>{$('#offset').value=0;$('#lens').value=100;zoomHarbor()};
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

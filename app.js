const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const predictions=[[25.372594833374023, -15.46875, 106.38671875, 74.1015625, 0.4888916015625, -0.2783203125], [76.67259216308594, -6.15234375, 100.05859375, 67.65625, 0.3876953125, -0.21240234375], [9.535754203796387, -18.544921875, 114.23828125, 82.890625, 0.5771484375, -0.21240234375], [-97.0165023803711, -0.087890625, 95.6640625, 63.671875, 0.33984375, -0.17578125], [-17.086227416992188, -2.98828125, 103.57421875, 71.2890625, 0.43408203125, -0.17578125]];
const pano=$('#pano'), modal=$('#modal'), original=$('#original');
const scenes=['Paragliding','Alpine trail','Cyclist','Beach','Seaside café'];
const grid=$('#grid').getContext('2d'), live=$('#live').getContext('2d');
const rad=Math.PI/180, ratio=16/9;
const horizontal=v=>2*Math.atan(ratio*Math.tan(v*rad/2))/rad;
// Focal length in pixels at the optical axis of the 1024 x 576 output.
const scaleY=()=>288/Math.tan(cam[3]*rad/2);
const fields=[
  ['Longitude','θ',-180,180],['Latitude','φ',-90,90],
  ['Horiz. FoV','αₕ',horizontal(10),horizontal(150)],['Vert. FoV','αᵥ',10,150],
  ['Focal Length','f',0,1],['Roll','ω',-180,180]
];
let scene=0, cam, pixels, drag, frame, timer;
const sliders=fields.map(([name,sym,min,max],i)=>{
  const label=document.createElement('label');
  label.innerHTML='<span>'+name+' <em>'+sym+'</em></span><output></output><input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="0.01">';
  $('#controls').append(label);
  const input=label.querySelector('input');
  input.oninput=()=>{
    cam[i]=i===4 ? Math.max(0,Math.min(1,scaleY()/input.valueAsNumber-1)) : input.valueAsNumber;
    if(i===2)cam[3]=2*Math.atan(Math.tan(cam[2]*rad/2)/ratio)/rad;
    if(i===3)cam[2]=horizontal(cam[3]);
    draw(true);
  };
  return input;
});
function reset(){
  cam=predictions[scene].slice();
  draw();
}
function select(i){
  scene=i;
  pixels=null;
  live.clearRect(0,0,1024,576);
  original.src='media/'+i+'-0.png';
  original.alt=scenes[i]+' panorama';
  all('#scenes button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  reset();
}
original.onload=()=>{
  const c=document.createElement('canvas');
  c.width=2048;c.height=1024;
  const ctx=c.getContext('2d');
  ctx.drawImage(original,0,0);
  pixels=ctx.getImageData(0,0,c.width,c.height).data;
  draw();
};
scenes.forEach((name,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<img src="media/'+i+'-2.png" alt="'+name+'">';
  b.onclick=()=>select(i);
  $('#scenes').append(b);
});
select(0);
$('#reset').onclick=reset;

// UCM inverse projection and Rz(π−θ) Ry(−φ) Rx(ω). The final yaw is added in ERP space.
function projection(camera=cam){
  const [theta,phi,,v,d,roll]=camera;
  const cp=Math.cos(phi*rad),sp=Math.sin(phi*rad),cr=Math.cos(roll*rad),sr=Math.sin(roll*rad);
  const h=Math.tan(v*rad/2),w=h*ratio;
  return (u,vv,out)=>{
    const a=w*(2*u-1),b=h*(1-2*vv),r=a*a+b*b;
    const k=(d+Math.sqrt(1+(1-d*d)*r))/(1+r);
    const X=k-d,Y=k*(a*cr-b*sr),Z=k*(a*sr+b*cr);
    out[0]=((.5-theta/360+Math.atan2(Y,cp*X-sp*Z)/(2*Math.PI)+1)%1)*2048;
    out[1]=(0.5-Math.asin(Math.max(-1,Math.min(1,sp*X+cp*Z)))/Math.PI)*1024;
  };
}
function outline(ray,target=grid,first=false){
  target.save();
  if(first)target.setLineDash([24,16]);
  const p=[0,0];
  function line(axis,at){
    let x,y;
    for(let i=0;i<=384;i++){
      ray(axis?i/384:at,axis?at:i/384,p);
      if(i===0||Math.abs(x-p[0])>1024||Math.abs(y-p[1])>80)target.moveTo(...p);
      else target.lineTo(...p);
      [x,y]=p;
    }
  }
  for(const edge of first?[true]:[false,true]){
    target.beginPath();
    for(const f of edge?[0,1]:[1/3,2/3]){line(true,f);line(false,f)}
    target.strokeStyle='rgba(0,0,0,.4)';target.lineWidth=edge?(target===grid?10:15):4;target.stroke();
    target.strokeStyle=first?'#71f2ff':edge?'#ffb13e':'#ffffffa8';target.lineWidth=edge?(target===grid?6:9):2;target.stroke();
  }
  target.restore();
  if(first)return;
  ray(.5,.5,p);
  target.beginPath();target.arc(p[0],p[1],9,0,2*Math.PI);target.fillStyle='#ff9d23';target.fill();
  target.strokeStyle='white';target.lineWidth=4;target.stroke();
}
function render(fast){
  const ray=projection();
  grid.clearRect(0,0,2048,1024);
  outline(ray);
  if(!pixels)return;
  const w=fast?384:1024,h=w/ratio, pos=[0,0];
  if(live.canvas.width!==w){live.canvas.width=w;live.canvas.height=h}
  const image=live.createImageData(w,h),dst=image.data;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
    ray(x/w,y/h,pos);
    const u=pos[0],v=Math.min(1023,pos[1]),a=u|0,b=v|0,fx=u-a,fy=v-b;
    const left=4*(b*2048+a),right=4*(b*2048+(a+1)%2048),row=b===1023?0:8192;
    for(let c=0;c<3;c++){
      const l=left+c,r=right+c;
      dst[i+c]=(1-fy)*((1-fx)*pixels[l]+fx*pixels[r])+fy*((1-fx)*pixels[l+row]+fx*pixels[r+row]);
    }
    dst[i+3]=255;
  }
  live.putImageData(image,0,0);
}
function draw(fast=false){
  sliders.forEach((s,i)=>{
    if(i===4){s.min=scaleY()/2;s.max=scaleY()}
    s.value=i===4 ? scaleY()/(1+cam[4]) : cam[i];s.style.setProperty('--pct',100*(s.valueAsNumber-s.min)/(s.max-s.min)+'%');
    const value=i===4?(scaleY()/(1+cam[4])).toFixed(1)+' px':cam[i].toFixed(2)+'°';
    s.previousElementSibling.textContent=value;
    s.setAttribute('aria-valuetext',value);
  });
  $('#effective').textContent='Effective horizontal FoV: '+horizontal(cam[3]).toFixed(2)+'°.';
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>render(fast));
  if(fast)timer=setTimeout(()=>render(false),145);
}
function aim(theta,phi){
  cam[0]=((theta+540)%360+360)%360-180;
  cam[1]=Math.max(-90,Math.min(90,phi));
  draw(true);
}
pano.onpointerdown=e=>{
  if(!e.isPrimary||!cam)return;
  pano.setPointerCapture(e.pointerId);
  drag=[e.clientX,e.clientY,cam[0],cam[1]];
};
pano.onpointermove=e=>{
  if(!drag||!pano.hasPointerCapture(e.pointerId))return;
  aim(drag[2]-(e.clientX-drag[0])*360/pano.clientWidth,drag[3]-(e.clientY-drag[1])*180/pano.clientHeight);
};
pano.onpointerup=e=>{
  if(!drag||!e.isPrimary)return;
  const r=pano.getBoundingClientRect();
  if(Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<3)aim(180-(e.clientX-r.left)*360/r.width,90-(e.clientY-r.top)*180/r.height);
};
pano.onlostpointercapture=()=>drag=null;
pano.onkeydown=e=>{
  const move={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(move){e.preventDefault();aim(cam[0]+move[0],cam[1]+move[1])}
};

function show(id,title){
  for(const el of all('#abstract,#outputs,#detail,#comparison,#inspectPair'))el.hidden=el.id!==id;
  $('#dialogTitle').textContent=title;
  modal.showModal();
  modal.scrollTop=0;
}
$('#modal .dismiss').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal && !modal.matches(':hover'))modal.close()};
$('#read').onclick=()=>show('abstract','Abstract');
$('#compare').onclick=()=>{
  all('#outputs img').forEach((img,i)=>img.src='media/'+scene+'-'+(i+1)+'.png');
  show('outputs',scenes[scene]);
};
{
  const home=$('#architecture'), flow=$('#flow'), detail=$('#detail');
  const video=$('#pipeline'), toggle=$('#toggleFlow'), stages=all('#stages button');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=!motion.matches, visible=false;
  function syncPlayback(){
    if(enabled && (visible || detail.contains(flow)) && !document.hidden){
      video.play().catch(()=>{ /* Play remains available if autoplay is blocked. */ });
    }else video.pause();
  }
  toggle.onclick=()=>{
    enabled=video.paused;
    syncPlayback();
  };
  video.onplay=()=>toggle.textContent='Ⅱ Pause';
  video.onpause=()=>toggle.textContent='▶ Play';
  function markStage(){
    const time=video.currentTime;
    const stage=time<3.2?0:time<7?1:time<11?2:3;
    stages.forEach((b,i)=>b.setAttribute('aria-pressed',i===stage));
  }
  video.ontimeupdate=markStage;
  markStage();
  stages.forEach((b,i)=>b.onclick=()=>{
    video.currentTime=Number(b.dataset.start);
    const windowEl=flow.querySelector('.flow-window');
    windowEl.scrollLeft=[0,.32,.85,1][i]*(windowEl.scrollWidth-windowEl.clientWidth);
    markStage();
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    syncPlayback();
  }).observe(home);
  document.addEventListener('visibilitychange',syncPlayback);
  motion.onchange=()=>{enabled=!motion.matches;syncPlayback()};
  $('.diagram').onclick=()=>{
    if(detail.contains(flow)){modal.close();return}
    home.style.height=home.offsetHeight+'px';
    detail.append(flow);
    show('detail','PanoWeaver architecture');
    syncPlayback();
  };
  modal.addEventListener('close',()=>{
    if(!detail.contains(flow))return;
    home.append(flow);
    home.style.height='';
    detail.hidden=true;
    syncPlayback();
    $('.diagram').focus({preventScroll:true});
  });
}
function bindChoices(group,selectItem){
  const buttons=all(group+' button');
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn));
    selectItem(i);
  });
}
bindChoices('#prompts',i=>{
  $('#gen').src='media/focus'+(2*i)+'.png';
  $('#vc').src='media/focus'+(2*i+1)+'.png';
});
function setDivider(value){
  const wipe=$('#wipe');
  wipe.style.setProperty('--cut',value+'%');
  const [before,after]=all('#wipe span');
  const split=wipe.clientWidth*value/100;
  before.style.visibility=split<before.offsetWidth+14?'hidden':'visible';
  after.style.visibility=wipe.clientWidth-split<after.offsetWidth+14?'hidden':'visible';
}
$('#wipe input').oninput=e=>setDivider(e.target.valueAsNumber);
function mark(){
  const links=all('nav:not([hidden]) a');
  const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<145).pop()||links[0];
  links.forEach(a=>a.classList.toggle('active',a===current));
}
const viewButtons=all('.viewSwitch button');
const paperTitle=document.title;
for(const button of viewButtons)button.onclick=()=>{
  const hash=button.getAttribute('aria-controls')==='paper'?'#overview':'#benchmark';
  if(location.hash===hash)window.scrollTo(0,0);
  else location.hash=hash;
};
function syncView(){
  const target=document.getElementById(location.hash.slice(1));
  const benchmark=$('#benchmark').contains(target);
  if(benchmark!==$('#paper').hidden){
    for(const dialog of all('dialog[open]'))dialog.close();
    $('#paper').hidden=$('#paperNav').hidden=benchmark;
    $('#benchmark').hidden=$('#benchmarkNav').hidden=!benchmark;
    for(const button of viewButtons)button.setAttribute('aria-pressed',!document.getElementById(button.getAttribute('aria-controls')).hidden);
    document.title=benchmark?'PanoComp Benchmark · PanoWeaver':paperTitle;
    $('#movie').pause();
    $(benchmark?'#benchmarkPlayer':'#video').append($('#clipsPlayer'));
    if(!benchmark)setDivider($('#wipe input').valueAsNumber);
    (target||document.body).scrollIntoView({behavior:'instant'});
  }
  mark();
}
window.addEventListener('hashchange',syncView);
window.addEventListener('resize',()=>{mark();setDivider($('#wipe input').valueAsNumber)});
window.addEventListener('scroll',mark,{passive:true});
syncView();




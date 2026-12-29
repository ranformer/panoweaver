import * as T from './three.module.min.js';

function mesh(parent,geometry,color,x,y,z){
 const material=new T.MeshStandardMaterial({color,roughness:.76,flatShading:true});
 const obj=new T.Mesh(geometry,material);
 obj.position.set(x,y,z);
 obj.castShadow=obj.receiveShadow=true;
 parent.add(obj);
 return obj;
}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
const cylinder=(p,c,x,y,z,r,h,top=r,n=24)=>mesh(p,new T.CylinderGeometry(top,r,h,n),c,x,y,z);
const rock=(p,c,x,y,z,w,h,d)=>{
 const stone=mesh(p,new T.DodecahedronGeometry(1),c,x,y,z);
 stone.scale.set(w,h,d);
 stone.rotation.y=x*12+z*6;
 return stone;
};

function island(scene){
 const red=0xe74834,white=0xfff8e8,slate=0x203654;
 // A shallow water tile with a rocky headland.
 for(const [y,r,h,c] of [[-.22,4.46,.28,0x2a84b6],[-.06,4.46,.12,0x4dcad8]]){
  cylinder(scene,c,0,y,0,r,h,r,80).scale.z=.61;
 }
 for(let i=0;i<74;i++){
  const a=i*2.4,r=1.1+(i*31%78)/26;
  box(scene,i%2?0x9be4e6:0xd7faf5,r*Math.cos(a),.004,r*.59*Math.sin(a),.09+i%6*.065,.007,.023).castShadow=false;
 }
 for(let i=0;i<21;i++){
  const a=i*Math.PI*2/21;
  rock(scene,[0x546981,0x7b8998,0x98adb4][i%3],1.04+1.92*Math.cos(a),.08,1.08*Math.sin(a)-.42,.38+i%4*.09,.28+i%3*.09,.42);
 }
 cylinder(scene,0x759655,1,.27,-.42,2.14,.23,2.04,20).scale.z=.57;
 cylinder(scene,0x9aca62,1,.405,-.42,2.07,.09,2.02,20).scale.z=.57;
 for(const [x,z,h] of [[-.57,-.49,.84],[-.31,-.98,1.1],[.07,-1.16,.75],[1.03,-1.12,1.03],[1.38,-.92,1.24],[2.18,-.76,1.36],[2.54,-.57,.93],[2.68,-.12,.69]]){
  cylinder(scene,0x644639,x,.55,z,.044,.38);
  for(let i=0;i<3;i++)cylinder(scene,[0x126f62,0x178869,0x37ac77][i],x,.48+h*(.38+i*.19),z,h*(.235-i*.034),h*.53,0,8);
 }
 // Lighthouse, lantern gallery and keeper's cottage.
 const tower=new T.Group();
 scene.add(tower);
 tower.position.set(.38,.45,-.03);
 tower.scale.y=.95;
 cylinder(tower,slate,0,.065,0,.41,.13);
 for(let i=0;i<5;i++)cylinder(tower,i%2?red:white,0,.275+i*.31,0,.36-i*.025,.31,.335-i*.025);
 cylinder(tower,slate,0,1.72,0,.3,.11,.396);
 cylinder(tower,0xffce4d,0,1.99,0,.228,.42).material.emissive.setHex(0x995300);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  cylinder(tower,slate,.36*Math.sin(a),1.88,.36*Math.cos(a),.012,.23,.012,6);
  if(i%2===0)cylinder(tower,slate,.23*Math.sin(a),1.99,.23*Math.cos(a),.019,.44,.019,6);
 }
 const rail=mesh(tower,new T.TorusGeometry(.36,.015,6,36),slate,0,1.99,0);
 rail.rotation.x=Math.PI/2;
 cylinder(tower,red,0,2.33,0,.345,.27,.04);
 cylinder(tower,slate,0,2.53,0,.021,.21);
 box(tower,slate,0,.278,.35,.14,.33,.04);
 for(const a of [-.9,0,.9])box(tower,slate,.30*Math.sin(a),.91,.30*Math.cos(a),.083,.14,.029).rotation.y=a;
 const hut=new T.Group();
 scene.add(hut);
 hut.position.set(1.68,.45,-.07);
 hut.rotation.y=-.32;
 box(hut,white,0,.275,0,.78,.55,.74);
 cylinder(hut,white,0,.55,0,.39,.738,.39,4).rotation.x=Math.PI/2;
 for(const side of [-1,1]){
  box(hut,red,side*.22,.74,0,.68,.09,.91).rotation.z=-side*Math.PI/4;
  box(hut,slate,side*.22,.31,.375,.14,.18,.02);
 }
 box(hut,slate,0,.19,.38,.158,.38,.025);
 box(hut,0xad5440,.24,.827,-.18,.125,.38,.133);
 // Sailboat with two triangular sails.
 const boat=new T.Group();
 boat.position.set(-1.86,.045,.51);
 boat.rotation.y=.16;
 scene.add(boat);
 cylinder(boat,red,0,.125,0,.65,.25,.94,12).scale.z=.32;
 cylinder(boat,white,0,.27,0,.96,.065,.96,12).scale.z=.32;
 cylinder(boat,slate,0,1.14,0,.025,1.77);
 function sail(color,...coords){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geo.computeVertexNormals();
  mesh(boat,geo,color,0,0,0).material.side=T.DoubleSide;
 }
 sail(white,-.76,.42,0,-.065,.42,0,-.065,1.75,0);
 sail(0xffb32d,.06,.42,0,.69,.42,0,.06,1.46,0);
 sail(red,0,1.99,0,.43,1.88,0,0,1.77,0);
 for(const x of [-3.43,2.68]){
  cylinder(scene,red,x,.1,1.37,.097,.2,.076);
  cylinder(scene,white,x,.19,1.37,.082,.05);
 }
}

function cameraBody(color){
 const body=new T.Group(),ink=0x192338,trim=0x394861;
 box(body,ink,0,0,.67,1.23,.79,.47);
 box(body,color,0,.32,.67,1.25,.135,.49);
 box(body,trim,0,.412,.655,.5,.19,.38);
 box(body,ink,0,.43,.86,.31,.11,.045);
 cylinder(body,color,.432,.44,.66,.106,.1);
 cylinder(body,trim,-.449,.44,.66,.11,.1);
 box(body,trim,-.078,-.035,.925,.92,.568,.057);
 box(body,ink,-.078,-.035,.963,.84,.5,.028);
 const screen=new T.Mesh(new T.PlaneGeometry(.8,.45),new T.MeshBasicMaterial());
 screen.position.set(-.078,-.035,.98);
 body.add(screen);
 for(const [y,c,r] of [[.085,color,.068],[-.096,0xb2c4d7,.042],[-.222,0xb2c4d7,.042]]){
  cylinder(body,c,.493,y,.92,r,.048).rotation.x=Math.PI/2;
 }
 for(const [z,c,r,h] of [[.3,trim,.35,.35],[.21,ink,.367,.15],[.1,color,.35,.085],[.03,ink,.322,.075]]){
  cylinder(body,c,0,0,z,r,h).rotation.x=Math.PI/2;
 }
 return {body,screen};
}


function rig(parent,color,canvas){
 const pivot=new T.Group(),camera=new T.PerspectiveCamera(50,16/9,.05,60);
 const {body,screen}=cameraBody(color);
 parent.add(pivot);
 pivot.add(body,camera);
 const texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;
 screen.material.map=texture;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-1,1,-1,1,1,-1,1,-1,-1,-1,-1,-1],3));
 geo.setIndex([0,1,2,0,2,3,0,3,4,0,4,1]);
 const cone=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:.085,side:T.DoubleSide,depthWrite:false}));
 const lines=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color}));
 cone.add(lines);
 pivot.add(cone);
 return {pivot,body,cone,camera,texture,canvas};
}

export function createHarbor(reference){
 const main=document.getElementById('harbor3d');
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),models=new T.Group(),horizon=new T.Group();
 const sun=new T.DirectionalLight(0xffefd4,2.1);
 sun.position.set(-5,9,5);
 sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});
 sun.shadow.mapSize.set(1024,1024);
 sun.shadow.normalBias=.008;
 scene.add(models,horizon,sun,new T.HemisphereLight(0xe8f5ff,0xb9cce7,1.94));
 island(scene);
 // Continue the sea to the horizon only in the two camera views.
 box(horizon,0x4dcad8,0,-.09,0,55,.12,55).castShadow=false;
 for(let i=-9;i<=9;i++){
  const a=i*.19;
  rock(horizon,0x83adca,16*Math.sin(a),-1,-16*Math.cos(a),3.2,2.1+i*i%7*.29,2);
 }
 const grid=new T.GridHelper(34,68,0xb8cbe0,0xc2d3e9);
 grid.position.y=-.4;
 grid.material.transparent=true;
 grid.material.opacity=.26;
 models.add(grid);
 const ground=new T.Mesh(new T.PlaneGeometry(38,38),new T.ShadowMaterial({opacity:.14}));
 ground.rotation.x=-Math.PI/2;
 ground.position.y=-.39;
 ground.receiveShadow=true;
 models.add(ground);
 const ref=rig(models,0x2359ff,document.getElementById('refCamera'));
 const output=rig(models,0xff680c,document.getElementById('outCamera'));
 const observer=new T.OrthographicCamera(-6,6,4,-4,.1,70);
 let azimuth=0,elevation=.54,refRendered=false;
 function paint(canvas,view){
  if(!canvas.width||!canvas.height)return;
  if(renderer.domElement.width!==canvas.width||renderer.domElement.height!==canvas.height)renderer.setSize(canvas.width,canvas.height,false);
  renderer.render(scene,view);
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(renderer.domElement,0,0);
 }
 function preview(rig,c){
  rig.pivot.position.set(c.x*10,1.42,c.depth*10);
  rig.pivot.rotation.y=c.yaw;
  rig.camera.fov=T.MathUtils.radToDeg(c.v);
  rig.camera.updateProjectionMatrix();
  rig.cone.scale.set(Math.tan(c.h/2),Math.tan(c.v/2),1).multiplyScalar(2.62);
  paint(rig.canvas,rig.camera);
  rig.texture.needsUpdate=true;
 }
 function draw(){
  if(!main.clientWidth)return;
  const scale=Math.min(devicePixelRatio,2),aspect=main.clientWidth/main.clientHeight;
  const width=Math.round(main.clientWidth*scale),height=Math.round(main.clientHeight*scale);
  if(width!==main.width||height!==main.height){main.width=width;main.height=height}
  // Reserve room for the nearest camera and its label, even at the largest offset.
  const front=4.05*Math.cos(azimuth)+(azimuth>0?5.98:3.6)*Math.abs(Math.sin(azimuth));
  const bottom=front*Math.sin(elevation)+.86;
  const top=Math.max(3.45,1.95+3.2*Math.sin(elevation));
  const halfHeight=Math.max(3.45,(bottom+top)/2);
  const w=Math.max(halfHeight*aspect,6+1.6*Math.abs(Math.sin(2*azimuth)));
  Object.assign(observer,{left:-w,right:w,top:w/aspect,bottom:-w/aspect});
  const target=new T.Vector3(0,.96,1.58);
  observer.position.setFromSphericalCoords(22,Math.PI/2-elevation,azimuth).add(target);
  observer.lookAt(target);
  const shift=T.MathUtils.clamp(0,bottom-w/aspect,w/aspect-top);
  observer.top-=shift;
  observer.bottom-=shift;
  observer.updateProjectionMatrix();
  paint(main,observer);
  document.getElementById('outTag').hidden=!output.body.visible;
  document.getElementById('refTag').textContent=output.body.visible?'Ref':'Ref + Output';
  function label(id,rig){
   const point=rig.body.localToWorld(new T.Vector3(0,-.41,.67)).project(observer);
   const gap=5+.68*rig.body.scale.x*Math.sin(elevation)*main.clientWidth/(2*w);
   const tag=document.getElementById(id);
   const pad=tag.offsetWidth/2+4;
   tag.style.left=T.MathUtils.clamp((point.x+1)*main.clientWidth/2,pad,main.clientWidth-pad)+'px';
   tag.style.top=Math.min((1-point.y)*main.clientHeight/2+gap,main.clientHeight-tag.offsetHeight-5)+'px';
   return tag;
  }
  const a=label('refTag',ref),b=label('outTag',output);
  if(!b.hidden&&b.offsetLeft-a.offsetLeft<(a.offsetWidth+b.offsetWidth)/2+6){
   const split=T.MathUtils.clamp((a.offsetLeft+b.offsetLeft)/2,a.offsetWidth+7,main.clientWidth-b.offsetWidth-7);
   a.style.left=(split-a.offsetWidth/2-3)+'px';
   b.style.left=(split+b.offsetWidth/2+3)+'px';
  }
 }
 function orbit(dx,dy){
  azimuth=T.MathUtils.clamp(azimuth+dx,-.97,.97);
  elevation=T.MathUtils.clamp(elevation+dy,.2,1.01);
  draw();
 }
 function reset(){azimuth=0;elevation=.54;draw()}
 document.getElementById('homeView').onclick=reset;
 main.onpointerdown=e=>{if(e.isPrimary&&e.button===0)main.setPointerCapture(e.pointerId)};
 main.onpointermove=e=>{
  if(main.hasPointerCapture(e.pointerId))orbit(-e.movementX*.008,e.movementY*.008);
 };
 main.onkeydown=e=>{
  const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
  if(!d&&e.key!=='Home')return;
  e.preventDefault();
  if(d)orbit(...d);else reset();
 };
 new ResizeObserver(draw).observe(main);
 return out=>{
  models.visible=false;
  horizon.visible=true;
  scene.background=new T.Color(0x9dd8ff);
  if(!refRendered){preview(ref,reference);refRendered=true}
  preview(output,out);
  scene.background=null;
  horizon.visible=false;
  models.visible=true;
  output.body.visible=out.x!==reference.x;
  const size=output.body.visible?Math.min(1.12,(out.x-reference.x)*7.5):1.12;
  ref.body.scale.setScalar(size);
  output.body.scale.setScalar(size);
  output.cone.visible=output.body.visible||out.h!==reference.h;
  draw();
 };
}

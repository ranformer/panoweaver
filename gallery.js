{
  function drawFrame(canvas,camera){
    canvas.clearRect(0,0,2048,1024);
    outline(projection(camera),canvas);
  }
  const items=Object.entries(examples);
  const photo=(id,kind)=>'gallery/'+id+'-'+kind+'.webp';
  let selected;
  function compare(i){
    selected=(i+items.length)%items.length;
    const [name,[id,camera]]=items[selected];
    all('#comparison img').forEach((img,k)=>img.src=photo(id,['erp','vc','gen'][k]));
    drawFrame($('#comparison canvas').getContext('2d'),camera);
    show('comparison',name);
  }
  $('#prevScene').onclick=()=>compare(selected-1);
  $('#nextScene').onclick=()=>compare(selected+1);
  modal.addEventListener('keydown',e=>{
    if($('#comparison').hidden)return;
    if(e.key==='ArrowLeft')compare(selected-1);
    if(e.key==='ArrowRight')compare(selected+1);
  });
  items.forEach(([name,[id,camera]],i)=>{
    const row=document.createElement('button');
    row.setAttribute('aria-label','Enlarge '+name+' panorama, camera render and generated view');
    row.innerHTML=`
      <span class="framed"><img loading="lazy" alt="Input panorama" src="${photo(id,'erp')}">
        <canvas width="1024" height="512" aria-hidden="true"></canvas><span class="scene-name"></span></span>
      <span><img loading="lazy" alt="Camera render" src="${photo(id,'vc')}"><span class="mobile-label">Camera render</span></span>
      <span><img loading="lazy" alt="Generated view" src="${photo(id,'gen')}"><span class="mobile-label">Generated view</span></span>
      <svg aria-hidden="true"><use href="#expand"/></svg>`;
    row.querySelector('.scene-name').textContent=name;
    const ctx=row.querySelector('canvas').getContext('2d');
    ctx.scale(.5,.5);
    drawFrame(ctx,camera);
    row.onclick=()=>compare(i);
    $('#gallery').append(row);
  });

  const more=$('#moreScenes');
  const extraRows=all('#gallery button').slice(4);
  function setExpanded(expanded){
    extraRows.forEach(row=>row.hidden=!expanded);
    more.setAttribute('aria-expanded',expanded);
    more.querySelector('span').textContent=expanded?'Show less':'Show more';
  }
  setExpanded(false);
  more.onclick=()=>{
    const expand=more.getAttribute('aria-expanded')==='false';
    const top=more.getBoundingClientRect().top;
    setExpanded(expand);
    // Keep the first extra row in place on expansion and the button in place on collapse.
    const anchor=expand?extraRows[0]:more;
    window.scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});
  };

  const matched=[
    ...[6,4,2,0].map(i=>['media/finish'+i+'.jpeg','media/finish'+(i+1)+'.jpeg']),
    ...[383,604,595,204,908,236,404,109].map(id=>[photo('r'+id,'vc'),photo('r'+id,'gen')])
  ];
  const pairStrip=$('#pairStrip');
  let pairIndex=0;
  function pickPair(i){
    pairIndex=(i+matched.length)%matched.length;
    $('#pairCount').textContent=(pairIndex+1)+' / '+matched.length;
    all('#matched img').forEach((img,k)=>{
      img.src=matched[pairIndex][k];
      img.alt='Example '+(pairIndex+1);
    });
    all('#pairStrip button').forEach((b,k)=>b.setAttribute('aria-pressed',k===pairIndex));
  }
  matched.forEach(([,src],i)=>{
    const b=document.createElement('button');
    b.innerHTML='<img loading="lazy" alt="" src="'+src+'">';
    b.setAttribute('aria-label','Example '+(i+1));
    b.onclick=()=>pickPair(i);
    pairStrip.append(b);
  });
  $('#prevPair').onclick=()=>pickPair(pairIndex-1);
  $('#nextPair').onclick=()=>pickPair(pairIndex+1);
  pickPair(0);
  pairStrip.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
    const buttons=[...pairStrip.children];
    const i=buttons.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1);
    const next=buttons[(i+buttons.length)%buttons.length];
    next.focus({preventScroll:true});
    next.click();
  });
  const switches=all('#pairSwitch button');
  bindChoices('#pairSwitch',i=>{
    const src=all('#matched img')[i],target=$('#inspectPair img');
    target.src=src.src;
    target.alt=src.alt;
  });
  all('#matched button').forEach((b,i)=>b.onclick=()=>{
    switches[i].click();
    show('inspectPair',$('#pairCount').textContent);
  });
  modal.addEventListener('keydown',e=>{
    if($('#inspectPair').hidden)return;
    if(e.key==='ArrowLeft')switches[0].click();
    if(e.key==='ArrowRight')switches[1].click();
  });
}

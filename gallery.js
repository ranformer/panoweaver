{
  const play=$('#playSteps'), timeline=$('#timeline');
  const footprint=$('#footprint').getContext('2d');
  const runs=Object.entries(traces);
  let sequence,step=9,tick;
  function drawFrame(canvas,camera,initial){
    canvas.clearRect(0,0,2048,1024);
    if(initial)outline(projection(initial),canvas,true);
    outline(projection(camera),canvas);
  }
  function pause(){
    clearInterval(tick);
    tick=null;
    play.textContent=step===9?'▶ Play steps':'▶ Play';
  }
  function go(i){
    step=i;
    const [name,[id,cameras]]=sequence;
    drawFrame(footprint,cameras[i],i?cameras[0]:null);
    $('#estimate').src='gallery/t'+id+'-'+(i+1)+'.webp';
    $('#estimate').alt=name+' at denoising step '+(i+1);
    $('#stepLabel').textContent='Step '+(i+1)+' / 10';
    all('#timeline button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
    if(i===9)pause();
  }
  function start(){
    if(step===9)go(0);
    play.textContent='Ⅱ Pause';
    tick=setInterval(()=>{
      if($('#estimate').complete && timeline.children[step+1].firstChild.complete)go(step+1);
    },500);
  }
  play.onclick=()=>tick?pause():start();
  for(const [name] of runs){
    const b=document.createElement('button');
    b.textContent=name;
    $('#runs').append(b);
  }
  function run(index){
    sequence=runs[index];
    const [name,[id,cameras]]=sequence;
    $('#iterationPano').src='gallery/t'+id+'.webp';
    $('#iterationPano').alt=name+' panorama with predicted camera outline';
    timeline.replaceChildren();
    cameras.forEach((_,i)=>{
      const b=document.createElement('button');
      b.innerHTML='<img src="gallery/t'+id+'-'+(i+1)+'.webp" alt=""><span>'+(i+1)+'</span>';
      b.setAttribute('aria-label','Step '+(i+1));
      b.onclick=()=>{go(i);pause()};
      timeline.append(b);
    });
    go(9);
  }
  bindChoices('#runs',run);
  $('#runs button').setAttribute('aria-pressed','true');
  run(0);
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting && tick)go(9);
  }).observe($('.process'));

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

  // The two runs use the same panorama, prompt, seed and ten-step schedule.
  const matched=[
    [236,'Motorcycle on the track'],[569,'At the café'],[970,'River rafting'],
    [31,'City football pitch'],[504,'Above the hillside'],[751,'Guitar practice'],
    [284,'Powered paragliding'],[472,'At the playground'],[813,'Street interview']
  ];
  const pairStrip=$('#pairStrip');
  let pairIndex=0;
  function pickPair(i){
    pairIndex=(i+matched.length)%matched.length;
    const [id,name]=matched[pairIndex];
    $('#pairName').textContent=name;
    $('#pairCount').textContent=(pairIndex+1)+' / '+matched.length;
    all('#matched img').forEach((img,k)=>{
      img.src=photo('r'+id,k?'gen':'base');
      img.alt=name+(k?' after fine-tuning':' before fine-tuning');
    });
    all('#pairStrip button').forEach((b,k)=>b.setAttribute('aria-pressed',k===pairIndex));
  }
  matched.forEach(([id,name],i)=>{
    const b=document.createElement('button');
    b.innerHTML='<img loading="lazy" alt="" src="'+photo('r'+id,'gen')+'">';
    b.setAttribute('aria-label',name);
    b.title=name;
    b.onclick=()=>pickPair(i);
    pairStrip.append(b);
  });
  $('#prevPair').onclick=()=>pickPair(pairIndex-1);
  $('#nextPair').onclick=()=>pickPair(pairIndex+1);
  pickPair(0);
  for(const strip of [pairStrip,$('#finishes')]){
    strip.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
      const buttons=[...strip.children];
      const i=buttons.indexOf(e.target)+(e.key==='ArrowLeft'?-1:1);
      const next=buttons[(i+buttons.length)%buttons.length];
      next.focus({preventScroll:true});
      next.click();
    });
  }
  const switches=all('#pairSwitch button');
  bindChoices('#pairSwitch',i=>{
    const src=all('#matched img')[i],target=$('#inspectPair img');
    target.src=src.src;
    target.alt=src.alt;
  });
  all('#matched button').forEach((b,i)=>b.onclick=()=>{
    switches[i].click();
    show('inspectPair',$('#pairName').textContent);
  });
  modal.addEventListener('keydown',e=>{
    if($('#inspectPair').hidden)return;
    if(e.key==='ArrowLeft')switches[0].click();
    if(e.key==='ArrowRight')switches[1].click();
  });

  const finishes=['Mountain lake','Snow','Alpine trail','Paragliding'].map((name,i)=>
    [name,'media/finish'+(6-2*i)+'.jpeg','media/finish'+(7-2*i)+'.jpeg']);
  for(const [name,id] of Object.entries(retouched)){
    finishes.push([name,photo('r'+id,'vc'),photo('r'+id,'gen')]);
  }
  finishes.forEach(([name,,src],i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-pressed',i===0);
    b.innerHTML='<img loading="lazy" alt="" src="'+src+'"><span></span>';
    b.lastChild.textContent=name;
    $('#finishes').append(b);
  });
  bindChoices('#finishes',i=>{
    const [name,vc,gen]=finishes[i];
    all('#wipe img').forEach((img,k)=>{
      img.src=k?gen:vc;
      img.alt=name+(k?' after retouching':' camera render');
    });
    $('#wipe input').value=50;
    setDivider(50);
  });
}

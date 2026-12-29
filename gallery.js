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

  for(let i=0;i<3;i++){
    const row=document.createElement('div');
    row.className='guided-row';
    row.innerHTML=`<img loading="lazy" alt="Input panorama" src="media/4-0.png"><img loading="lazy" alt="Camera render" src="media/focus${2*i+1}.png"><img loading="lazy" alt="Generated view" src="media/focus${2*i}.png">`;
    $('#guidedRows').append(row);
  }
  const matched=[
    ...[383,604,595,204,908,236,404,109].map(id=>[photo('r'+id,'erp'),photo('r'+id,'vc'),photo('r'+id,'gen')])
  ];
  matched.forEach(([erp,before,after],i)=>{
    const row=document.createElement('div');
    row.className='retouch-row';
    row.innerHTML=`<img loading="lazy" alt="Input panorama" src="${erp}"><img loading="lazy" alt="Camera render" src="${before}"><img loading="lazy" alt="Retouched image" src="${after}">`;
    row.hidden=i>=4;
    $('#retouchRows').append(row);
  });
  $('#moreRetouch').onclick=()=>{
    const btn=$('#moreRetouch'), expanded=btn.getAttribute('aria-expanded')!=='true';
    all('#retouchRows .retouch-row').slice(4).forEach(row=>row.hidden=!expanded);
    btn.setAttribute('aria-expanded',expanded);
    btn.querySelector('span').textContent=expanded?'Show less':'Show more';
  };
}

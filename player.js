const movie=$('#movie');
const clipButtons=all('#clips button');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pausedByUser=false, inView=false;
function playClip(){
  movie.muted=true;
  movie.play().catch(()=>{ /* Native controls remain available when autoplay is blocked. */ });
}
movie.onpause=()=>{if(inView && movie.readyState>=2)pausedByUser=true};
movie.onplay=()=>pausedByUser=false;
new IntersectionObserver(([entry])=>{
  inView=entry.intersectionRatio>=.35;
  if(!inView)movie.pause();
  else if(!reduced.matches && !pausedByUser)playClip();
},{threshold:[0,.35]}).observe(movie);
for(const button of clipButtons)button.onclick=()=>{
  if(button.getAttribute('aria-pressed')!=='true'){
    for(const b of clipButtons)b.setAttribute('aria-pressed',b===button);
    for(const src of movie.querySelectorAll('source')){
      src.src='media/clip'+button.dataset.clip+'.'+src.type.split('/')[1];
    }
    movie.setAttribute('aria-label',button.textContent+'. Synchronized panorama, annotated view, virtual camera render and generated video.');
    movie.load();
  }
  playClip();
};


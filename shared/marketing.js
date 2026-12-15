'use strict';
const $=selector=>document.querySelector(selector);
const slides=[...document.querySelectorAll('.slide')];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,en=false;

const setText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
const tr=(fr,english)=>en?english:fr;

// The new stories use seconds. Give each a 24 fps timeline for the frame display.
const reels=slides.map((slide,i)=>{
  const duration=durations[i],frames=Math.round(duration*24);
  return new SlideReel(slide.querySelector('canvas'),i,{
    duration,frames,loop:false,
    frameAt:seconds=>seconds/duration*frames,
    draw(frame,seconds,context){
      ctx=context;
      time=seconds;
      english=en;
      ctx.save();
      try{scenes[i]()}finally{ctx.restore()}
    }
  });
});
function startScene(){
  const reel=reels[current];
  if(motion.matches){
    reel.stop();
    reel.seconds=reel.sc.duration;
    reel.render();
  }else reel.play(true);
}
function show(index){
  reels[current].stop();
  current=Math.max(0,Math.min(slides.length-1,index));
  slides.forEach((slide,i)=>slide.classList.toggle('active',i===current));
  setText($('#count'),(current+1)+' / '+slides.length);
  $('.bar i').style.width=(current+1)/slides.length*100+'%';
  if(location.hash!=='#'+(current+1))history.replaceState(null,'','#'+(current+1));
  startScene();
}
function language(){
  en=!en;
  document.documentElement.lang=en?'en':'fr';
  document.querySelectorAll('[data-en]').forEach(el=>{
    el.dataset.fr??=el.textContent;
    setText(el,en?el.dataset.en:el.dataset.fr);
  });
  setText($('#lang'),en?'FR':'EN');
  $('#prev').ariaLabel=tr('Précédente','Previous');
  $('#next').ariaLabel=tr('Suivante','Next');
  for(const reel of reels){
    reel.cap.querySelector('.rw').title=tr('Revoir','Replay');
    reel.cap.querySelector('.pp').title=tr('Lecture / pause','Play / pause');
    reel.seek.ariaLabel=tr('Position dans le film','Playback position');
  }
  $('#lang').title=tr('Langue (L)','Language (L)');
  soundtrack.labels(en);
  try{localStorage.setItem('slides-lang',en?'en':'fr')}catch{}
  reels[current].render();
}
$('#prev').onclick=()=>show(current-1);
$('#next').onclick=()=>show(current+1);
$('#lang').onclick=language;

addEventListener('keydown',e=>{
  if(e.target.matches("input[type=range]")||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key===' '&&e.target.closest('button'))return;
  switch(e.key.toLowerCase()){
    case 'arrowright':case 'pagedown':case ' ':show(current+1);break;
    case 'arrowleft':case 'pageup':show(current-1);break;
    case 'home':show(0);break;
    case 'end':show(slides.length-1);break;
    case 'f':document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();break;
    case 'm':soundtrack.toggle();break;
    case 'l':language();break;
    default:return;
  }
  e.preventDefault();
});
let touch;
addEventListener('touchstart',e=>touch=e.target.matches("input[type=range]")?null:e.touches[0].clientX);
addEventListener('touchend',e=>{
  if(touch==null)return;
  const dx=e.changedTouches[0].clientX-touch;
  if(Math.abs(dx)>50)show(current+(dx<0?1:-1));
});
let preferred=new URLSearchParams(location.search).get('lang');
if(!preferred)try{preferred=localStorage.getItem('slides-lang')}catch{}
if(preferred==='en')language();
show(parseInt(location.hash.slice(1),10)-1||0);
addEventListener('DOMContentLoaded',()=>{
  if(!window.S3)return;
  try{
    actor3d=cast(window.S3);
    reels[current].render();
  }catch(error){
    actor3d=null;
    reels[current].render();
    console.warn('3D unavailable',error);
  }
});

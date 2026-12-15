// Shared filmstrip controls. The counter tracks the story timeline, independent of display refresh.
class SlideReel{
  drawFrame(t){
    this.ctx.setTransform(2,0,0,2,0,0);
    this.sc.draw(t,this.seconds,this.ctx);
  }
  constructor(cv,id,scene){
    this.cv=cv;this.id=id;this.sc=scene;this.seconds=0;this.slide=cv.closest('.slide');this.f=0;
    cv.width=1280;cv.height=720;this.ctx=cv.getContext('2d');
    const cap=document.createElement('figcaption');
    cap.innerHTML='<button class="pp" title="Lecture / pause">❚❚</button><button class="rw" title="Revoir">↺</button><input class="seek" type="range" min="0" step="0.01" aria-label="Position dans le film"><span class="fc"></span>';
    cv.after(cap);this.cap=cap;this.fig=cv.parentElement;
    cap.querySelector('.pp').onclick=()=>this.toggle();cap.querySelector('.rw').onclick=()=>this.play(true);cv.onclick=()=>this.toggle();
    // barre de lecture : on met en pause pendant qu'on glisse, puis on reprend si le film tournait
    const seek=this.seek=cap.querySelector('.seek');seek.max=scene.loop===false?scene.duration:(scene.duration-.01).toFixed(2);
    seek.addEventListener('pointerdown',()=>{this.wasPlaying=this.playing;this.stop()});
    seek.addEventListener('input',()=>{this.seconds=+seek.value;this.render()});
    seek.addEventListener('change',()=>{if(this.wasPlaying)this.play();this.wasPlaying=false});
    seek.addEventListener('keydown',e=>e.stopPropagation());
  }
  render(){
    const t=this.sc.frameAt(this.seconds);
    this.f=Math.min(this.sc.frames-1,Math.floor(t));
    this.drawFrame(t);
    this.cap.querySelector('.fc').textContent=`${String(this.f+1).padStart(3,'0')} / ${this.sc.frames}`;
    this.seek.value=this.seconds;this.seek.style.setProperty('--p',`${this.seconds/this.sc.duration*100}%`);
    this.sc.onFrame?.(this.f,this.slide);
  }
  play(reset){
    if(reset||this.seconds>=this.sc.duration)this.seconds=0;
    cancelAnimationFrame(this.raf);
    this.playing=true;
    this.fig.classList.remove('paused');
    this.cap.querySelector('.pp').textContent='❚❚';
    this.render();
    let last=performance.now();
    const tick=now=>{
      const delta=Math.max(0,Math.min(.1,(now-last)/1000));
      last=now;
      if(this.sc.loop===false && this.seconds+delta>=this.sc.duration){
        this.seconds=this.sc.duration;
        this.render();
        this.stop();
        return;
      }
      this.seconds=(this.seconds+delta)%this.sc.duration;
      this.render();
      this.raf=requestAnimationFrame(tick);
    };
    this.raf=requestAnimationFrame(tick);
  }
  stop(){cancelAnimationFrame(this.raf);this.playing=false;this.fig.classList.add('paused');this.cap.querySelector('.pp').textContent='▶'}
  toggle(){this.playing?this.stop():this.play()}
}

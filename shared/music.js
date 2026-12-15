'use strict';
// Same Web Audio instruments as the MCP deck. Each story has its own score.
const soundtrack=(()=>{
  const button=document.getElementById('music'),slider=document.getElementById('volume');
  const [bpm,CH,MEL]={
    github:[88,[[29,[53,57,60,64]],[28,[52,55,59,62]],[26,[50,53,57,60]],[31,[53,55,59,62]]],
      [76,0,0,72,0,69,0,0,74,0,71,0,67,0,0,0,72,0,0,69,0,65,0,69,71,0,74,0,77,0,0,0]],
    linear:[100,[[36,[60,64,67]],[33,[57,60,64]],[29,[57,60,65]],[31,[59,62,67]]],
      [72,0,76,74,72,0,67,0,69,0,72,71,69,0,64,0,65,0,69,67,65,0,72,0,71,0,67,0,74,72,71,0]],
    vercel:[112,[[38,[62,65,69]],[34,[58,62,65]],[41,[60,65,69]],[36,[60,64,67]]],
      [74,0,0,72,69,0,72,0,70,0,0,69,65,0,67,0,72,0,0,74,77,0,76,0,76,0,74,0,72,0,71,0]]
  }[document.body.dataset.app];
  const EIGHTH=30/bpm;
  let ctx,master,timer,next=0,step=0,wanted=true,en=false;
  try{slider.value=localStorage.getItem('slides-volume')??slider.value}catch{}
  const hz=m=>440*2**((m-69)/12);
  function note(t,m,dur,type,vol){
    const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(m);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05);
  }
  function shaker(t,vol){
    const b=ctx.createBuffer(1,ctx.sampleRate*.05,ctx.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    f.type='highpass';f.frequency.value=6000;g.gain.value=vol;s.buffer=b;s.connect(f).connect(g).connect(master);s.start(t);
  }
  function schedule(){
    if(next<ctx.currentTime)next=ctx.currentTime+.02;
    while(next<ctx.currentTime+.2){
      const i=step%8,[bass,chord]=CH[Math.floor(step/8)%4],m=MEL[step%32];
      if(i===0||i===4)note(next,bass+(i===4?7:0),.4,'triangle',.45);
      if(i===2||i===6)chord.forEach(n=>note(next,n,.25,'triangle',.07));
      if(m&&Math.floor(step/32)%4!==3){note(next,m,.5,'sine',.4);note(next,m+24,.12,'sine',.06)} // une boucle sur 4 sans mélodie
      shaker(next,i%2?.04:.08);
      next+=EIGHTH;step++;
    }
  }
  function labels(english=en){
    en=english;
    const v=Number(slider.value),muted=!wanted||v===0;
    button.textContent=muted?'🔇':v<34?'🔈':v<67?'🔉':'🔊';
    button.title=en?'Music (M)':'Musique (M)';
    button.setAttribute('aria-label',muted?(en?'Unmute music':'Remettre la musique'):(en?'Mute music':'Couper la musique'));
    slider.style.setProperty('--p',v+'%');
  }
  function sync(){
    labels();
    if(!wanted||!Number(slider.value)){
      clearInterval(timer);timer=null;
      ctx?.suspend();
      return;
    }
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){button.disabled=true;return}
    if(!ctx){
      ctx=new Audio();
      master=ctx.createGain();
      master.connect(ctx.destination);
    }
    master.gain.setTargetAtTime(.27*Number(slider.value)/100,ctx.currentTime,.03);
    ctx.resume().catch(()=>{});
    if(!timer){next=ctx.currentTime+.05;timer=setInterval(schedule,50)}
  }
  function toggle(){
    if(+slider.value===0){slider.value=60;wanted=true}
    else wanted=!wanted;
    sync();
  }
  button.onclick=toggle;
  slider.addEventListener('input',()=>{
    wanted=+slider.value>0;
    try{localStorage.setItem('slides-volume',slider.value)}catch{}
    sync();
  });
  // Browsers can suspend Web Audio until a trusted gesture.
  function unlock(e){
    if(e.target===button||e.target===slider||e.key?.toLowerCase()==='m')return;
    if(wanted&&ctx?.state==='suspended')sync();
  }
  for(const event of ['pointerdown','keydown','touchend'])addEventListener(event,unlock,true);
  sync();
  return {toggle,labels};
})();

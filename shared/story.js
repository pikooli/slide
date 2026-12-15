'use strict';
// Local coordinates for the film frame. Text stays sharp at double resolution.
let ctx;
const ink='#242039',paper='#fff9eb',mint='#bdeccb',green='#126246',red='#af303e',gold='#ffd46b',violet='#6650b2';
let time=0,english=false,actor3d;
const say=(fr,en)=>english?en:fr;
const u=(start,duration=.65)=>Math.min(1,Math.max(0,(time-start)/duration));
function move(a,b,start,duration){const v=u(start,duration);return a+(b-a)*v*v*(3-2*v)}
function box(x,y,w,h,fill,r=0,edge=null){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.stroke()}
}
function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function line(x,y,a,b,color,width=3){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();
}
function text(str,x,y,size=22,color=ink,max=610,weight=700){
  ctx.font=weight+' '+size+'px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=color;ctx.fillText(str,x,y,max);
}
function local(x,y,angle,fn){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);fn();ctx.restore();
}
function label(str,x,y,w,fill=ink,color=paper,size=21){
  box(x-w/2,y-20,w,40,fill,9);text(str,x,y+1,size,color,w-16);
}
function sheet(x,y,w,h,color=paper){
  box(x+4,y+6,w,h,'#23183436',12);box(x,y,w,h,color,12,ink);
}
function browser(x,y,w,h,name,bg=paper){
  sheet(x,y,w,h,bg);line(x,y+36,x+w,y+36,ink,2);
  [red,gold,green].forEach((col,i)=>dot(x+15+i*13,y+18,4,col));
  text(name,x+w/2+20,y+19,16,ink,w-68);
}
function cursor(x,y){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+6,y+31);ctx.lineTo(x+13,y+20);ctx.lineTo(x+27,y+17);ctx.closePath();
  ctx.fillStyle=ink;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();
}
function burst(start){
  const k=u(start,1.8);
  if(!k||k===1)return;
  ctx.save();ctx.globalAlpha=1-k*k;
  for(let i=0;i<42;i++){
    const a=2.4*i,r=(130+i%6*55)*k;
    local(320+Math.cos(a)*r,155+Math.sin(a)*r+85*k*k,i+k*9,()=>box(-3,-6,6,12,[red,gold,green,violet][i%4]));
  }
  ctx.restore();
}
function background(top,bottom=top){
  const grad=ctx.createLinearGradient(0,0,0,360);
  grad.addColorStop(0,top);grad.addColorStop(1,bottom);box(0,0,640,360,grad);
}
function actor(id,x,y,h,pose,turn=.35){
  ctx.save();ctx.translate(x,y);ctx.scale(1,.17);dot(0,0,h*.22,'#25183730');ctx.restore();
  if(actor3d){actor3d(id,x,y,h,pose,turn);return}
  // Offline silhouette with an articulated arm, in the same footprint as the 3D cast.
  local(x,y,0,()=>{
    ctx.scale(h/180,h/180);
    const skin=id?'#c98662':'#edb08b',shirt=id===2?'#253c74':id?green:violet;
    for(const side of [-1,1])line(side*8,-76,side*13,-6,ink,15);
    box(-23,-120,46,55,shirt,14);
    if(id===2){
      line(-10,-114,0,-94,paper,6);line(10,-114,0,-94,paper,6);
      line(0,-110,0,-82,'#a52740',6);
    }
    for(const side of [-1,1]){
      const up=pose==='panic'||(side===1&&pose!=='idle');
      const end=up?-130+8*Math.sin(time*8):-70;
      line(side*17,-107,side*36,end,shirt,13);dot(side*36,end,7,skin);
    }
    const bob=Math.sin(time*4)*2;
    dot(0,-144+bob,31,id===2?'#756661':ink);dot(2,-139+bob,26,skin);
    if(id===2){
      ctx.beginPath();ctx.arc(2,-139+bob,23,0,Math.PI);ctx.strokeStyle='#463e40';ctx.lineWidth=10;ctx.stroke();
      line(-5,-136+bob,11,-136+bob,'#463e40',4);
    }
    for(const sx of [-8,8])dot(sx+turn*10,-141+bob,3,ink);
    if(pose==='panic')dot(5,-130+bob,4,ink);
    else{ctx.beginPath();ctx.arc(4,-134+bob,7,.3,Math.PI-.3);ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke()}
  });
}
// Render a transparent portrait for each speaking role. The scenery is drawn separately.
function cast(S){
  const X=S.X,renderer=new X.WebGLRenderer({alpha:true,antialias:true});
  renderer.setSize(400,560,false);renderer.outputEncoding=X.sRGBEncoding;
  const scene=new X.Scene(),camera=new X.OrthographicCamera(-.75,.75,1.98,-.12,.1,20);
  camera.position.z=5;
  scene.add(new X.HemisphereLight(0xfff7ef,0xe3d1c0,1.12));
  const light=new X.DirectionalLight(0xfff1de,1.05);light.position.set(2,4,4);scene.add(light);
  const people=[S.person(scene,{style:'bob',top:violet}),S.person(scene,{style:'short',skin:'#bd7855',top:green})];
  if(document.body.dataset.app==='github')people.push(S.person(scene,{president:true,style:'short',hair:'#756661',skin:'#c98662',top:'#253c74'}));
  return (id,x,y,h,pose,turn)=>{
    people.forEach((p,i)=>p.g.visible=i===id);
    people[id].pose(time*8,{pose,turn,talk:time<1.6,mood:pose==='wave'?'happy':'neutral'});
    renderer.render(scene,camera);
    ctx.drawImage(renderer.domElement,x-h*.75/1.76,y-h*1.98/1.76,h*1.5/1.76,h*2.1/1.76);
  };
}

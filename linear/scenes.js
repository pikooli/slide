'use strict';
const durations=[4.3,4.6,4.7,5.3,5.6,6,4.5];
const owners=['Zoé','Malik','Hugo'];
const colors=[violet,green,red];
function board(title){
  background('#f2ecff','#bdb2ea');
  text(title,320,31,26);
  [say('À faire','To do'),say('En cours','In progress'),say('Terminé','Done')].forEach((v,i)=>{
    const x=14+209*i;
    box(x,59,193,288,'#ffffff95',13);
    dot(x+22,83,7,[ink,violet,green][i]);
    text(v,x+104,84,20);
  });
}
function card(id,col,row,urgent=false,blocked=false){
  const task=[say('Post LinkedIn','LinkedIn post'),say('Monter la vidéo','Edit video'),say('Réparer le lien','Fix link')][id];
  const lift=Math.abs(Math.sin(col*Math.PI));
  local(110+209*col,142+79*row-12*lift,-.048*lift,()=>{
    sheet(-86,-34,172,67,col===2?mint:paper);
    text(task,0,-13,19,ink,158);
    dot(-62,13,9,colors[id]);
    text(owners[id][0],-62,14,12,paper);
    text(owners[id],-24,14,16);
    if(urgent||blocked){
      box(6,1,73,25,urgent?red:ink,5);
      text(urgent?say('Urgent','Urgent'):say('Bloqué','Blocked'),42,14,15,paper);
    }else text('MKT-'+(12+id),42,14,13,'#655e76');
  });
}
function message(x,y,w,title,body,color){
  sheet(x,y,w,70);
  dot(x+22,y+21,7,color);
  text(title,x+w/2,y+21,17,color,w-60);
  text(body,x+w/2,y+47,20,ink,w-16);
}
const scenes=[
  ()=>{
    board(say('Linear et le tableau Kanban','Linear and the Kanban board'));
    const col=move(0,1,.25,.8)+move(0,1,1.9,.8);
    card(0,col,1);
    label(time<1?say('Une carte par tâche','One card per task'):time<2.6?say('Zoé prépare le post','Zoé drafts the post'):say('Post publié','Post published'),320,308,265,time<2.6?ink:green);
    burst(2.7);
  },
  ()=>{
    background('#eee9ff','#c6b7ed');
    text(say('Discussion marketing','Marketing chat'),320,31,26);
    message(move(-510,26,0,.4),58,460,'09:00',say('Qui prépare le post LinkedIn ?','Who can write the LinkedIn post?'),violet);
    if(time>.45)message(move(650,154,.45,.4),140,460,'09:01',say('Il faut aussi monter la vidéo.','We also need to edit the video.'),green);
    if(time>.95)message(move(-510,26,.95,.4),222,460,'09:02',say('Le lien du webinaire ne marche plus !','The webinar link is broken!'),red);
    if(time>1.5)label(say('Zoé · Je fais le post','Zoé · I’ll write it'),158,329,275,violet);
    if(time>2.2)label(say('Malik · Moi aussi…','Malik · Me too…'),466,329,275,green);
    if(time>2.7)text('?',549,256,50+4*Math.sin(time*6),red);
  },
  ()=>{
    board(say('Marketing  ·  Lundi matin','Marketing  ·  Monday morning'));
    const tasks=[say('Préparer le post','Write the post'),say('Monter la vidéo','Edit the video'),say('Réparer le lien','Fix the link')];
    tasks.forEach((task,i)=>{
      const start=i*.85;
      if(time<start)label(task,414,142+i*79,265);
      else local(move(304,0,start,.58),0,0,()=>card(i,0,i));
    });
    if(time>2.45)label(say('Hugo s’occupe du lien','Hugo owns the link fix'),425,300,305,green);
  },
  ()=>{
    board(say('9 h  ·  Webinaire à midi','9 am  ·  Webinar at noon'));
    const shift=move(0,1,1,.7);
    card(0,0,shift);card(1,0,1+shift);card(2,0,2-2*shift,time>.55);
    sheet(245,126,356,187);
    text(say('Inscriptions','Registration'),423,161,22);
    label(say('Lien cassé','Broken link'),423,212,214,red);
    if(time>.55)text(say('Priorité urgente','Urgent priority'),423,270,24,red);
    if(time<1.1)cursor(move(333,163,0,.52),move(245,312,0,.52));
  },
  ()=>{
    board(say('9 h 10  ·  Le post attend le lien','9:10 am  ·  The post needs the link'));
    card(2,move(0,1,0,.7),0,true);
    card(1,move(0,1,.85,.7),2);
    card(0,0,1,false,time>1.65);
    if(time>1.65){
      line(199,220,move(199,218,1.65,.25),220,red,4);
      if(time>1.9)line(218,220,218,move(220,142,1.9,.35),red,4);
      if(time>2.25){line(218,142,232,142,red,4);dot(232,142,5,red)}
      if(time>2.45)label(say('Lien requis','Needs link'),320,220,167,red);
    }
  },
  ()=>{
    board(say('9 h 30  ·  Le lien fonctionne','9:30 am  ·  The link works'));
    card(1,1,2);
    card(2,move(1,2,1.48,.65),0,time<2.1);
    card(0,move(0,1,2.2,.65)+move(0,1,3.8,.65),1,false,time<2.1);
    if(time<1.48)message(move(645,225,0,.32),185,383,'Hugo',say('@Zoé, inscription testée !','@Zoé, registration tested!'),green);
    if(time>2.95)label(time<3.8?say('Zoé publie…','Zoé is posting…'):say('Post publié','Post published'),113,142,172,green);
    burst(4.5);
  },
  ()=>{
    board(say('Marketing  ·  Point de 10 h','Marketing  ·  10 am update'));
    card(2,move(1,2,0,.54),0);
    card(0,move(0,2,.61,.92),1);
    card(1,1,2);
    if(time>1.6){
      label(say('Il reste la vidéo','Video still in progress'),213,150,320);
      line(213,173,move(213,296,1.6,.6),move(173,258,1.6,.6),ink,4);
      if(time>2.2)dot(296,258,6,ink);
    }
  }
];

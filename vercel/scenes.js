'use strict';
function flowers(x,y){
  local(x,y,0,()=>{
    for(const [a,b,c] of [[-25,-64,'#e56a53'],[24,-68,'#cf4f62'],[0,-93,'#ef8a42'],[0,-56,'#ac5da2']]){
      line(0,-12,a,b,green,4);
      for(let i=0;i<6;i++)dot(a+11*Math.cos(i*Math.PI/3),b+11*Math.sin(i*Math.PI/3),10,c);
      dot(a,b,8,gold);
    }
    box(-19,-36,38,39,green,8);box(-22,-45,44,12,'#50a389',5);
  });
}
function bag(x,y){
  ctx.beginPath();ctx.arc(x,y-58,28,Math.PI,2*Math.PI);ctx.lineWidth=8;ctx.strokeStyle='#8c312f';ctx.stroke();
  box(x-53,y-63,106,65,'#c24c39',9,ink);
  box(x-51,y-60,102,31,'#eb7452',7);box(x-8,y-38,16,16,gold,3);
}
function scarf(x,y){
  local(x,y,-.09,()=>{
    for(const a of [-21,16]){
      box(a-17,-114,39,104,violet,5);
      for(let i=0;i<4;i++)box(a-17,-87+i*21,39,8,'#bbb1e7');
      for(let i=0;i<6;i++)line(a-15+7*i,-11,a-14+7*i,-1,violet,3);
    }
    box(-55,-125,110,45,'#524194',17);line(-39,-104,39,-104,'#b4a8f4',5);
  });
}
function display(x,y,scale,spring,flowerX=-112,delivery=1){
  local(x,y,0,()=>{
    ctx.scale(scale,scale);
    sheet(-184,-112,368,223,spring?'#fff0c8':'#d5e7ee');
    if(spring){
      bag(-300*(1-delivery),70);
      label(say('45 €','€45'),112,35,89,paper,ink,25);
      flowers(flowerX,70);
    }else{
      for(let i=0;i<36;i++)dot(-169+(i*87)%338,-102+(time*29+i*43)%162,2.8,'white');
      scarf(0,70);
    }
    box(-182,73,364,34,ink,5);
    text(spring?say('Printemps','Spring'):say('Hiver','Winter'),0,90,21,paper);
    for(let i=0;i<10;i++)box(-185+37*i,-114,37,33,i%2?paper:green,7);
  });
}
function street(){
  background('#ffdfbf','#e3ad8b');
  box(0,290,640,70,'#a89799');line(0,290,640,290,ink,4);
  label('IRIS',320,34,181,green,paper,25);
}
const durations=[5, 4, 4.3, 3.6, 3.5, 4.4, 4.2];
const scenes=[
  ()=>{
    background('#252342','#483674');
    text('Vercel',320,44,36,paper);
    const k=move(0,1,.4,1),approved=time>2.65;
    const site=(x,name,ready)=>{
      browser(x,95,253,165,name);
      box(x+15,146,223,56,ready?mint:'#dedbe6',6);
      text(ready?say('Nouvelle page','New page'):say('Page actuelle','Current page'),x+126,175,20);
      for(let j=0;j<2;j++)box(x+17,215+15*j,j?145:207,7,ready?green:'#aaa6b5',4);
    };
    site(356,say('Site public','Live site'),approved);
    site(-260+290*k,say('Aperçu','Preview'),true);
    if(time>1.5&&!approved){
      const x=move(157,481,1.5,1.15);
      dot(x,173-100*Math.sin(Math.PI*u(1.5,1.15)),10,gold);
    }
    label(approved?say('La page est en ligne','The page is live'):say('Test avant publication','Testing before launch'),320,310,336,approved?mint:gold,ink);
    burst(2.65);
  },
  ()=>{
    street();display(320,178,.95,false);
    actor(0,move(32,84,0,.85),310,184,time<.85?'walk':'think');
    if(time>.8){box(488,53,143,128,paper,29,ink);bag(558,160);dot(506,194,9,paper);dot(490,211,5,paper)}
    label(say('Changer la vitrine vendredi','Change the display on Friday'),320,328,381);
  },
  ()=>{
    background('#d1eadb','#81b699');text(say('Dans l’atelier','In the workshop'),320,37,30);
    ctx.save();ctx.beginPath();ctx.rect(0,63,640,245);ctx.clip();
    display(320,182,1.03,true,move(-370,111,.95,1.05),u(0,.8));
    ctx.restore();
    if(time>2)label(say('Aperçu prêt pour la relecture','Preview ready for review'),320,329,380,green);
  },
  ()=>{
    background('#f8dcad');box(320,0,320,360,'#b6d8e6');
    label(say('Atelier','Workshop'),160,44,194,green);label(say('Rue','Street'),480,44,194);
    display(160,move(-111,177,0,.68),.81,true,111);
    display(480,move(-111,177,.48,.68),.81,false);
    if(time>.85)text(say('Aperçu','Preview'),160,307,26,green);
    if(time>1.43)text(say('Production','Production'),480,307,26);
  },
  ()=>{
    background('#fee8c9');
    display(239,177,1.15,true,move(111,-112,1.3,.95));
    actor(0,546,307,188,time>2.24?'wave':'think',-.48);
    label(time<2.25?say('Où est le prix ?','Where’s the price?'):say('45 €, on le voit !','€45, now it’s visible!'),331,329,330,time<2.25?ink:green);
  },
  ()=>{
    street();
    display(320,178,.96,time>1.35);
    const h=224*(u(.1,.98)-u(1.52,1.08));
    if(h>0){
      box(139,66,362,h,'#67617d');
      for(let i=10;i<h;i+=15)line(140,64+i,499,64+i,ink,2);
    }
    actor(1,move(-70,84,2,1.1),315,176,time<3.1?'walk':'wave');
    label(say('8, rue des Lilas','8 Lilac Street'),320,328,271);
    if(time>2.6)burst(2.6);
  },
  ()=>{
    street();
    display(320,178,.96,true);
    actor(0,82,306,174,time>1.5?'wave':'idle');
    actor(1,move(705,557,0,1.5),306,174,time<1.5?'walk':'wave',-.45);
    label(time<1.5?say('8, rue des Lilas','8 Lilac Street'):say('La collection est en ligne !','The collection is live!'),320,329,353,green);
    burst(1.6);
  }
];

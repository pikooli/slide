'use strict';
function speech(x,y,date,thanks,scale=1,angle=0){
  local(x,y,angle,()=>{
    ctx.scale(scale,scale);
    sheet(-97,-106,194,212);
    text(say('Discours','Speech'),0,-78,23);
    line(-80,-58,80,-58,ink,2);
    text(say('Le pont ouvrira','The bridge opens'),0,-35,19);
    label(date?say('mardi.','Tuesday.'):say('lundi.','Monday.'),0,-1,154,date?'#ded6ff':'#efe7dc',date?violet:ink,22);
    if(thanks){
      box(-86,32,172,60,mint,8);
      text(say('Merci à tous','Thank you to'),0,49,19,green);
      text(say('les ouvriers !','all the workers!'),0,73,19,green);
    }else text(say('Merci.','Thank you.'),0,59,21);
  });
}
function hall(){
  background('#f8dfbf','#dfab88');
  for(const x of [0,555]){
    box(x,0,85,310,'#862743');
    for(let i=0;i<3;i++)box(x+i*29,0,14,310,'#a63851',7);
  }
  box(0,304,640,56,'#76412d');
}
const durations=[5, 3.8, 4, 3.8, 4, 5.6, 5.9];
const scenes=[
  ()=>{
    background('#f8dfbf','#ffd1a2');
    text('GitHub',320,42,36);
    // Two changes leave the same version and join it again after review.
    line(70,174,move(70,556,0,1.3),174,ink,8);
    const branch=(start,y,color,name)=>{
      const t=u(start,.5),end=u(start+1.9,.55);
      line(133,174,133+78*t,174+(y-174)*t,color,6);
      if(t<1)return;
      line(211,y,move(211,425,start+.5,.8),y,color,6);
      dot(move(211,425,start+.5,.8),y,11,color);
      label(name,320,y+(y<174?-32:32),192,color,paper,19);
      line(425,y,425+72*end,y+(174-y)*end,color,6);
    };
    branch(.3,125,violet,say('Branche A','Branch A'));
    branch(.7,220,green,say('Branche B','Branch B'));
    dot(133,174,13,ink);
    if(time>3.1){dot(497,174,16,green);burst(3.1)}
    label(time<1.6?say('Un projet commun','One shared project'):time<3.1?say('Deux propositions à relire','Two changes to review'):say('Version principale','Main version'),320,316,348);
  },
  ()=>{
    hall();
    actor(0,61,305,155,time>2?'think':'point');
    actor(1,579,305,155,time>2?'panic':'idle',-.5);
    speech(217,move(-112,171,0,.62),true,false,.95,-.045);
    speech(423,move(-112,171,.42,.62),false,true,.95,.045);
    label('Alma',217,36,128,violet);label('Félix',423,36,128,green);
    if(time>1.3)label(say('Quel texte lire ce soir ?','Which speech for tonight?'),320,321,353);
    if(time>1.85)text('?',320,169,41+3*Math.sin(time*5),red);
  },
  ()=>{
    background('#ecdfcb','#f4be8b');
    text(say('Le dossier de la présidence','The president’s folder'),320,34,27);
    box(137,113,367,185,'#d88734',15,ink);box(137,87,135,53,'#d88734',12);
    speech(move(745,320,0,.7),move(208,137,.7,.5),false,false,.92);
    box(123,move(361,210,0,.72),394,91,gold,13,ink);
    label(say('Version de midi','Noon draft'),320,move(420,256,0,.72),265);
    if(time>1.3)text(say('Sur GitHub, c’est le dépôt','On GitHub, this is the repository'),320,333,22);
  },
  ()=>{
    background('#f7e3c9');
    const k=move(0,207,.05,.85);
    label(say('Référence','Original'),320,44,170);
    speech(320,179,false,false,.92);
    for(const side of [-1,1]){
      const x=320+side*k;
      speech(x,179,side<0&&time>1.1,side>0&&time>1.8,.92,side*.035);
      if(time>.85)label(side<0?'Alma':'Félix',x,44,140,side<0?violet:green);
    }
    if(time>1.1)label(say('Nouvelle date','New date'),113,314,183,violet);
    if(time>1.8)label(say('Remerciements','Thank-you'),527,314,198,green);
  },
  ()=>{
    background('#383054','#584478');
    text(say('Historique du discours','Speech history'),320,34,27,paper);
    line(70,108,70,move(108,224,.18,.78),gold,5);
    dot(70,108,12,gold);
    label(say('12 h   ·   lundi','Noon   ·   Monday'),216,108,230,paper,ink);
    const edited=time>.96;
    speech(487,170,edited,false);
    if(edited){
      dot(70,224,12,mint);
      label(say('14 h   ·   Alma','2 pm   ·   Alma'),216,224,230,mint,ink);
      text(say('lundi → mardi','Monday → Tuesday'),216,264,19,paper);
    }
    if(time>1.45)label(say('« Dernière inspection lundi. »','“Final inspection on Monday.”'),320,318,430,gold,ink);
  },
  ()=>{
    background('#f1d0b1');
    const k=move(0,1,1.45,1);
    text(time<2.45?say('Relecture des propositions','Reviewing the changes'):say('Discours validé','Approved speech'),320,35,27);
    if(time<2.45){
      speech(168+152*k,171,true,false,.96,-.05*(1-k));
      speech(472-152*k,171,false,true,.96,.05*(1-k));
      if(time>.4)label(say('Date validée','Date approved'),168,316,230,violet);
      if(time>.95)label(say('Fin validée','Thanks approved'),472,316,230,green);
    }else{
      speech(320,173,true,true);
      actor(0,122,291,174,'wave');actor(1,518,291,174,'wave',-.4);
      label(say('Les deux passages sont réunis','Both edits are in'),320,320,373,green);
      burst(2.5);
    }
  },
  ()=>{
    hall();
    actor(2,move(104,320,0,.8),336,236,time<.8?'idle':'wave',.04);
    for(const side of [-1,1]){
      line(320+side*67,223,320+side*39,175,ink,5);
      dot(320+side*39,175,8,ink);
    }
    box(209,217,222,140,'#904827',6,ink);
    box(192,210,256,22,'#bb6941',5,ink);
    dot(320,282,32,gold);
    dot(320,282,26,'#904827');
    for(let i=-1;i<=1;i++)line(320+i*11,272,320+i*11,292,gold,5);
    label(say('Le pont ouvrira mardi.','The bridge will open on Tuesday.'),320,move(-30,30,.4,.4),426,violet);
    if(time>1.45)label(say('Merci à tous les ouvriers !','Thank you to all the workers!'),320,move(-26,76,1.45,.42),426,green);
    burst(2.05);
  }
];

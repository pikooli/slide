/* ============ Moteur 3D partagé des présentations (Three.js r147, chargé avant ce fichier) ============
   Chaque film est une petite maquette : une scène, une caméra, des personnages et des accessoires faits en code.
   Un seul renderer WebGL sert à tous les films ; son image est recopiée dans le canvas 2D du film,
   puis les bulles et les textes sont dessinés par-dessus en 2D (fonctions bubble / T de la présentation). */
(function(){
if(!window.THREE){window.S3=null;return}
const X=THREE;
X.ColorManagement.legacyMode=false; // couleurs hexadécimales lues en sRGB : rendu fidèle
const V=(x=0,y=0,z=0)=>new X.Vector3(x,y,z);

let R=null;
function renderer(){
  if(R)return R;
  R=new X.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  R.setPixelRatio(1);R.setSize(1280,720,false);
  R.shadowMap.enabled=true;R.shadowMap.type=X.PCFSoftShadowMap;
  R.outputEncoding=X.sRGBEncoding;R.toneMapping=X.ACESFilmicToneMapping;R.toneMappingExposure=.92;
  return R;
}

/* ---- matériaux, formes, textures ---- */
const MC={};
function mat(color,o={}){
  const k=color+'|'+JSON.stringify(o);if(MC[k])return MC[k];
  return MC[k]=o.physical
    ?new X.MeshPhysicalMaterial({color,roughness:o.r??.5,metalness:o.m??0,clearcoat:o.cc??0,clearcoatRoughness:.3,sheen:o.sheen??0,sheenColor:new X.Color(o.sheenColor||'#ffffff')})
    :new X.MeshStandardMaterial({color,roughness:o.r??.75,metalness:o.m??0,flatShading:!!o.flat,transparent:o.op!==undefined,opacity:o.op??1,emissive:o.e??0x000000,emissiveIntensity:o.ei??0,side:o.double?X.DoubleSide:X.FrontSide});
}
const G={
  box:(w,h,d)=>new X.BoxGeometry(w,h,d),
  sph:(r,a=24,b=16)=>new X.SphereGeometry(r,a,b),
  cyl:(a,b,h,n=24)=>new X.CylinderGeometry(a,b,h,n),
  cap:(r,l,n=12)=>new X.CapsuleGeometry(r,l,4,n),
  tor:(r,t,a=10,b=28,arc=Math.PI*2)=>new X.TorusGeometry(r,t,a,b,arc),
};
function add(parent,geo,m,x=0,y=0,z=0,o={}){const me=new X.Mesh(geo,m);me.position.set(x,y,z);me.castShadow=o.cast??true;me.receiveShadow=o.recv??true;parent.add(me);return me}
function group(parent,x=0,y=0,z=0){const g=new X.Group();g.position.set(x,y,z);parent.add(g);return g}
// texture peinte en 2D ; redraw(fn, clé) ne repeint que si la clé change
function canvasTex(w,h,draw){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');
  const t=new X.CanvasTexture(cv);t.encoding=X.sRGBEncoding;t.anisotropy=8;let key={};
  t.redraw=(fn,k)=>{if(k!==undefined&&k===key)return;key=k;g.clearRect(0,0,w,h);fn(g,w,h);t.needsUpdate=true};
  if(draw)t.redraw(draw);
  return t;
}
// panneau fin dont la face avant est dessinée : cartes, écrans, pages, enseignes
function board(parent,w,h,draw,o={}){
  const res=o.res||420,t=canvasTex(Math.round(w*res),Math.round(h*res),draw),edge=mat(o.edge||'#e6e0d4');
  const front=new X.MeshStandardMaterial({map:t,roughness:o.r??.7,emissive:o.glow?0xffffff:0x000000,emissiveMap:o.glow?t:null,emissiveIntensity:o.glow||0});
  const me=new X.Mesh(new X.BoxGeometry(w,h,o.d||.03),[edge,edge,edge,edge,front,edge]);
  me.castShadow=o.cast??true;me.receiveShadow=true;me.position.set(o.x||0,o.y||0,o.z||0);parent.add(me);me.tex=t;
  return me;
}
// aides de dessin pour les textures
const FONT='Inter,system-ui,sans-serif',HANDF='"Patrick Hand","Comic Sans MS",cursive',MONOF='"JetBrains Mono",ui-monospace,Menlo,monospace';
function rr(g,x,y,w,h,r,fill,stroke,lw=4){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function txt(g,s,x,y,o={}){g.save();g.font=`${o.w||500} ${o.size||40}px ${o.font||FONT}`;g.fillStyle=o.color||'#2a1e24';g.textAlign=o.align||'center';g.textBaseline='middle';String(s).split('\n').forEach((l,i,a)=>g.fillText(l,x,y+(i-(a.length-1)/2)*(o.size||40)*1.2));g.restore()}

/* ---- la pièce : parquet, mur, lambris, fenêtre, lumière chaude et contre-jour ---- */
function room(scene,o={}){
  scene.background=new X.Color(o.bg||'#e9d8b8');
  scene.add(new X.HemisphereLight(0xfff6e6,0x9c6d40,.55));
  const sun=new X.DirectionalLight(0xfff0d0,1.45);sun.position.set(2.5,5.5,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:5,bottom:-2,near:1,far:20});sun.shadow.bias=-.001;sun.shadow.radius=4;scene.add(sun);
  const rim=new X.DirectionalLight(0xdfe8ff,.7);rim.position.set(-2.5,3.2,-3.5);scene.add(rim);
  add(scene,G.box(14,.1,6),mat(o.floor||'#b07a4f'),0,-.05,0,{cast:false});
  for(let z=-2.6;z<3;z+=.42)add(scene,G.box(14,.004,.018),mat('#8a5c39'),0,.002,z,{cast:false,recv:false});
  add(scene,G.box(14,4.4,.1),mat(o.wall||'#efe0c2'),0,2.2,-2.05,{cast:false});
  add(scene,G.box(.1,4.4,6),mat('#e6d2ae'),-7,2.2,0,{cast:false});
  add(scene,G.box(14,.9,.06),mat(o.wainscot||'#b9835a'),0,.45,-1.98,{cast:false});
  add(scene,G.box(14,.07,.11),mat('#8d5d3b'),0,.92,-1.96);
  for(let x=-6.6;x<7;x+=.6)add(scene,G.box(.025,.8,.02),mat('#9a6a46'),x,.45,-1.94,{cast:false});
  if(o.window!==false){
    const wx=o.window??.6;
    add(scene,G.box(1.7,1.2,.02),mat('#bfe6ff',{e:0xbfe6ff,ei:.55,r:.2}),wx,2.25,-1.99,{cast:false});
    for(const[w,h,x,y]of[[1.86,.09,0,.64],[1.86,.09,0,-.64],[.09,1.36,-.89,0],[.09,1.36,.89,0],[.06,1.2,0,0],[1.7,.06,0,0]])add(scene,G.box(w,h,.08),mat('#8d5d3b'),wx+x,2.25+y,-1.95);
    add(scene,G.box(2.1,.07,.22),mat('#a06c45'),wx,1.54,-1.9);
    for(const x of[-1.15,1.15])add(scene,G.box(.42,1.75,.08),mat('#d98a8a'),wx+x,2.2,-1.9);
    add(scene,G.cyl(.02,.02,2.6),mat('#6b4a30'),wx,3.05,-1.9).rotation.z=Math.PI/2;
    const glow=new X.PointLight(0xcfe8ff,.45,9);glow.position.set(wx,2.3,-1.3);scene.add(glow);
  }
}
function table(parent,x,z,w=2,d=.8,h=.78){
  const g=group(parent,x,0,z);
  add(g,G.box(w,.06,d),mat('#a87447',{r:.6}),0,h,0);
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(g,G.box(.06,h,.06),mat('#7c5233'),a*(w/2-.08),h/2,b*(d/2-.08));
  g.top=h+.03;return g;
}
function clock(parent,x,y,z=-1.97){
  const g=group(parent,x,y,z);
  add(g,G.cyl(.3,.3,.06,32),mat('#8d5d3b'),0,0,0).rotation.x=Math.PI/2;
  add(g,G.cyl(.26,.26,.07,32),mat('#fffaf0'),0,0,.005).rotation.x=Math.PI/2;
  const hand=(len,w)=>{const h=group(g,0,0,.05);add(h,G.box(w,len,.01),mat('#2a1e24'),0,len/2,0,{cast:false});return h};
  const m=hand(.2,.025),h=hand(.13,.035);
  g.tick=f=>{m.rotation.z=-f*.25;h.rotation.z=-f*.02};return g;
}
function plant(parent,x,z){
  const g=group(parent,x,0,z);add(g,G.cyl(.2,.15,.4),mat('#c0623f'),0,.2,0);
  for(const[a,y,b,r]of[[0,.62,0,.26],[-.15,.75,.1,.17],[.15,.78,-.05,.18]])add(g,new X.IcosahedronGeometry(r,1),mat('#5a9a4e',{flat:true}),a,y,b);
  return g;
}

/* ---- les personnages : tête sculptée, vrais yeux, cheveux, vêtements, bras et jambes articulés ---- */
const HAIR={};
function hairMat(color){
  if(HAIR[color])return HAIR[color];
  let sd=3;const rnd=()=>{sd=sd*16807%2147483647;return(sd-1)/2147483646};
  const t=canvasTex(64,256,g=>{g.fillStyle=color;g.fillRect(0,0,64,256);for(let i=0;i<80;i++){g.strokeStyle=rnd()<.45?`rgba(160,160,210,${.1+rnd()*.2})`:`rgba(10,6,8,${.15+rnd()*.3})`;g.lineWidth=1+rnd()*2;const x=rnd()*64;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+7,80,x-7,170,x+3,256);g.stroke()}});
  t.wrapS=t.wrapT=X.RepeatWrapping;t.repeat.set(3,1);
  return HAIR[color]=new X.MeshStandardMaterial({map:t,roughness:.4,metalness:.06,side:X.DoubleSide});
}
let IRIS=null;
function irisMat(){
  if(IRIS)return IRIS;
  return IRIS=new X.MeshStandardMaterial({roughness:.12,map:canvasTex(64,64,g=>{const gr=g.createRadialGradient(32,32,4,32,32,31);gr.addColorStop(0,'#3a2418');gr.addColorStop(.55,'#7a4a2c');gr.addColorStop(.85,'#4a2c1c');gr.addColorStop(1,'#1e120c');g.fillStyle=gr;g.beginPath();g.arc(32,32,31,0,7);g.fill();g.fillStyle='#0b0a10';g.beginPath();g.arc(32,32,11,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(42,21,6,0,7);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(23,43,3,0,7);g.fill()})});
}
// Sections du bas vers le haut : hauteur, demi-largeur, profondeur, décalage avant.
// Les deux côtés du corps partagent la même géométrie.
const profiles=new Map();
function sculpt(rows){
  const key=JSON.stringify(rows);
  if(profiles.has(key))return profiles.get(key);
  const curve=new X.CatmullRomCurve3(rows.map(([y,x,z=x])=>V(x,y,z)));
  const points=curve.getPoints((rows.length-1)*3);
  const offsets=new X.SplineCurve(rows.map(([y,,,z=0])=>new X.Vector2(y,z)));
  const segments=24;
  const geo=new X.LatheGeometry(points.map(v=>new X.Vector2(Math.max(0,v.x),v.y)),segments);
  const pos=geo.attributes.position;
  points.forEach((v,i)=>{
    const offset=offsets.getPoint(i/(points.length-1)).y;
    for(let k=0;k<=segments;k++){
      // LatheGeometry stocke le profil complet pour chaque angle, puis passe au suivant.
      const vertex=k*points.length+i;
      const angle=k===segments?0:2*Math.PI*k/segments;
      pos.setZ(vertex,offset+Math.max(0,v.z)*Math.cos(angle));
    }
  });
  geo.computeVertexNormals();
  profiles.set(key,geo);
  return geo;
}
function headGeo(){
  const hg=new X.SphereGeometry(.2,48,36),hp=hg.attributes.position;
  for(let i=0;i<hp.count;i++){
    let x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i);
    const jaw=Math.max(0,-y/.2);
    const cheek=Math.exp(-(((Math.abs(x)-.105)/.053)**2+((y+.05)/.045)**2));
    x*=1-.36*jaw**1.7;
    z*=1-.12*jaw**1.4;
    if(z>0)z+=.035*jaw**2+.009*cheek;
    hp.setXYZ(i,x,y*1.1,z);
  }
  hg.computeVertexNormals();
  return hg;
}
// options : x, z, skin, hair, style ('bob' | 'pony' | 'short'), top, legs, shoes, overalls, cap
function person(parent,o={}){
  const p={},g=p.g=group(parent,o.x||0,0,o.z||0);
  const skin=new X.MeshPhysicalMaterial({color:o.skin||'#f2c4a6',roughness:.52,clearcoat:.06,sheen:.4,sheenColor:new X.Color('#ffd6c4')});
  const top=mat(o.top||'#d4d4dc',{r:.92}),legM=mat(o.overalls||o.legs||'#2f3a55',{r:.8}),shoeM=mat(o.shoes||'#3b2f2a',{r:.45});
  const hairM=hairMat(o.hair||'#35272a'),style=o.style||'bob';
  const broad=style==='short',shoulder=o.president?.25:broad?.215:.19;
  const trim=mat(new X.Color(o.top||'#d4d4dc').multiplyScalar(.62).getHex());
  const sole=mat('#e6d9c6');
  // Le bassin reste au niveau des hanches, le buste pivote à la taille.
  const body=group(g);
  const legs=[-1,1].map(side=>{
    const hip=group(body,side*.084,.8,0);
    add(hip,sculpt([[-.412,0],[-.387,.061,.068],[-.33,.066,.073,.008],
      [-.14,.083,.094,.006],[0,.087,.104],[.065,0]]),legM);
    const knee=group(hip,0,-.37,0);
    add(knee,sculpt([[-.344,0],[-.33,.052,.059],[-.275,.05,.058],
      [-.13,.066,.077,-.012],[-.045,.06,.065],[0,.062,.069],[.052,0]]),legM);
    const ankle=group(knee,0,-.365,0);
    add(ankle,sculpt([[-.05,0,0,.045],[-.036,.068,.13,.046],
      [.005,.066,.12,.038],[.053,.055,.063],[.06,0]]),shoeM);
    add(ankle,G.cyl(.07,.069,.023,24),sole,0,-.053,.045).scale.z=1.9;
    return {hip,knee,ankle};
  });
  p.legs=legs.map(l=>l.hip);
  add(body,sculpt([[.718,0],[.755,.134,.093],[.812,.17,.126],[.9,.145,.105],[.91,0]]),legM);
  const waist=group(body,0,.84,0);
  const torso=p.torso=group(waist,0,-.84,0);
  add(torso,sculpt([[.818,0],[.83,.18,.132],[.88,.176,.128],[.98,broad?.17:.148,.107],
    [1.12,shoulder-.018,.135,.009],[1.195,shoulder,.125],[1.24,shoulder-.015,.102],
    [1.27,.12,.082],[1.295,.067,.067],[1.296,0]]),top);
  add(torso,G.tor(.068,.013,8,24),trim,0,1.284,0).rotation.x=Math.PI/2;
  add(torso,G.cyl(.179,.18,.029),trim,0,.844,0).scale.z=.745;
  if(o.president){
    // Chemise et cravate suivent le torse, y compris pendant le salut.
    const shirt=mat('#fffaf1'),tie=mat('#ac1831');
    add(torso,sculpt([[1.02,0],[1.16,.065,.016,.138],[1.27,.101,.017,.106],[1.295,0,0,.085]]),shirt);
    add(torso,sculpt([[1.025,0,0,.153],[1.065,.033,.01,.155],[1.20,.019,.012,.157],[1.245,.03,.016,.145],[1.26,0,0,.14]]),tie);
    for(const side of [-1,1]){
      const lapel=add(torso,G.box(.048,.265,.025),mat('#304879'),side*.079,1.15,.137);
      lapel.rotation.z=-side*.33;
      lapel.rotation.x=-.14;
    }
  }
  if(o.overalls){
    add(torso,G.box(.24,.26,.03),legM,0,.98,.125);
    for(const x of[-.08,.08]){const s=add(torso,G.box(.035,.3,.02),legM,x,1.12,.119);s.rotation.x=-.15;add(torso,G.sph(.014,10,8),mat('#e2c27a',{m:.6,r:.3}),x,1.06,.145)}
  }
  // Manches retroussées, avant-bras, paume et doigts groupés.
  const mkArm=side=>{
    const sh=group(torso,side*(shoulder-.005),1.196,0);
    add(sh,sculpt([[-.32,0],[-.30,.059],[-.22,.061],[-.115,.073],
      [-.025,.079],[.032,.061],[.057,0]]),top);
    const el=group(sh,0,-.285,0);
    add(el,sculpt([[-.265,0],[-.235,.035,.038],[-.15,.043,.049],
      [-.076,.054,.06],[0,.051],[.045,0]]),o.president?top:skin);
    add(el,sculpt([[-.089,0],[-.08,.063],[-.036,.066],[.005,.06],[.05,0]]),top);
    add(el,G.cyl(.066,.065,.037,20),trim,0,-.072,0);
    const hand=group(el,0,-.239,0);
    add(hand,G.sph(.048,16,12),skin,0,-.031,0).scale.set(.7,1.14,1);
    add(hand,G.cap(.016,.038,6),skin,-side*.024,-.033,.036).rotation.x=-.58;
    for(let i=0;i<3;i++){
      const finger=add(hand,G.cap(.016,i===1?.037:.027,5),skin,-side*.006,-.08,(i-1)*.025);
      finger.rotation.z=-side*.22;
    }
    return {sh,el,hand};
  };
  const aL=mkArm(-1),aR=mkArm(1);
  add(torso,G.cyl(.063,.071,.15,18),skin,0,1.33,0);
  const neck=group(torso,0,1.33,0);
  const head=p.head=group(neck,0,.17,0);
  add(head,headGeo(),skin);
  for(const x of[-.197,.197])add(head,G.sph(.045,16,12),skin,x,-.005,-.01).scale.set(.35,1,.7);
  // yeux, cils, sourcils, nez, joues, bouche
  const eyesG=group(head),irises=[],brows=[],lashM=mat('#1c1416',{r:.5});
  for(const x of[-.068,.068]){
    const eg=group(eyesG,x,.008,.183);eg.rotation.y=Math.sign(x)*.29;
    add(eg,G.sph(.036,28,20),mat('#fbf7f2',{r:.22}),0,0,0,{cast:false}).scale.set(1.15,.85,.6);
    irises.push(add(eg,new X.CircleGeometry(.021,32),irisMat(),0,-.002,.0225,{cast:false}));
    add(eg,G.tor(.04,.0065,8,24,Math.PI*.95),lashM,0,0,.014,{cast:false}).scale.set(1.08,.78,1);
    if(!o.president)add(eg,G.cap(.004,.016,6),lashM,(x<0?-1:1)*.046,.012,.014,{cast:false}).rotation.z=(x<0?1:-1)*1.1;
  }
  for(const x of[-.07,.07]){const b=add(head,G.cap(.0075,.052,8),mat(o.brow||'#2a1d1e'),x,.068,.184,{cast:false});brows.push(b)}
  add(head,G.sph(.017,16,12),skin,0,-.033,.201).scale.set(1,1.32,1.28);
  if(!o.president)for(const x of[-.105,.105]){const bl=add(head,new X.CircleGeometry(.026,24),mat('#f08c8c',{op:.32}),x,-.048,.178,{cast:false});bl.rotation.y=x<0?-.55:.55}
  const mouthG=group(head,0,-.088,.184);
  const mouthIn=add(mouthG,G.sph(.02,16,12),mat('#5a1f22',{r:.6}),0,0,0,{cast:false});
  const lipU=add(mouthG,G.cap(.0062,.026,8),mat('#d27a73',{r:.45}),0,.006,.006,{cast:false});lipU.rotation.z=Math.PI/2;
  const lipL=add(mouthG,G.cap(.0072,.022,8),mat('#d98580',{r:.45}),0,-.008,.006,{cast:false});lipL.rotation.z=Math.PI/2;
  const smile=add(mouthG,G.tor(.024,.006,8,20,Math.PI),mat('#b04a45',{r:.5}),0,.012,.008,{cast:false});smile.rotation.z=Math.PI;smile.visible=false;
  // cheveux
  let tail;
  add(head,new X.SphereGeometry(.222,56,36,0,Math.PI*2,0,Math.PI*.6),hairM,0,.014,-.012).rotation.x=style==='short'?-.85:-.62;
  const lock=(pts,rad)=>add(head,new X.TubeGeometry(new X.CatmullRomCurve3(pts.map(q=>V(...q))),28,rad,12,false),hairM);
  if(o.president){
    // Barbe courte, dégagée autour de la bouche.
    const beard=mat('#463e40');
    add(head,sculpt([[-.235,0,0,.066],[-.215,.094,.084,.062],
      [-.17,.142,.131,.045],[-.124,.164,.155,.029],[-.114,0,0,.025]]),beard);
    for(const side of [-1,1]){
      const tuft=(points,r)=>add(head,new X.TubeGeometry(new X.CatmullRomCurve3(
        points.map(([x,y,z])=>V(x*side,y,z))),20,r,10,false),beard);
      tuft([[.188,.02,.046],[.168,-.067,.083],[.105,-.121,.136],[.04,-.144,.156]],.029);
      tuft([[.006,-.059,.199],[.048,-.064,.193],[.083,-.093,.167],[.088,-.13,.148]],.016);
      add(head,G.sph(.065,16,12),hairM,side*.17,.067,-.043).scale.set(.56,1,1);
    }
  }else if(style==='short'){
    lock([[.08,.2,.07],[.0,.19,.14],[-.1,.16,.15],[-.17,.1,.1]],.04);
    for(const x of[-1,1])add(head,G.sph(.07,16,12),hairM,x*.17,.06,-.05).scale.set(.6,1,1);
  }else{
    if(style==='bob'){
      for(const side of [-1,1]){
        const bob=add(head,G.sph(.134,24,16),hairM,side*.109,-.047,-.087);
        bob.scale.set(.95,1.46,1.02);
        bob.rotation.z=side*.16;
      }
    }else{
      add(head,G.sph(.18),hairM,0,.035,-.086).scale.set(1,.98,.85);
    }
    lock([[-.12,.18,.12],[-.19,.07,.13],[-.205,-.06,.1],[-.19,-.16,.07]],.035);
    lock([[.12,.18,.12],[.19,.07,.13],[.205,-.06,.1],[.19,-.16,.07]],.035);
    lock([[.075,.205,.06],[.0,.175,.155],[-.09,.125,.168],[-.17,.05,.125]],.046);
    lock([[.085,.2,.07],[.125,.15,.15],[.17,.075,.125]],.034);
    lock([[-.02,.215,.02],[-.1,.2,.09],[-.18,.13,.1]],.04);
    if(style==='pony'){add(head,G.sph(.07),hairM,.02,.12,-.22);tail=group(head,.02,.12,-.22);
      add(tail,sculpt([[-.37,0],[-.32,.052,.05,-.055],[-.18,.082,.08,-.09],
        [-.07,.077,.075,-.065],[0,.044],[.025,0]]),hairM);
      add(tail,G.tor(.059,.013),trim,0,-.024,-.027).rotation.x=1.15}
  }
  if(o.cap){
    const capM=mat(o.cap,{r:.7});
    add(head,new X.SphereGeometry(.232,40,24,0,Math.PI*2,0,Math.PI*.42),capM,0,.03,-.01).rotation.x=-.28;
    const brim=add(head,G.cyl(.15,.15,.02,32,1,false,0,Math.PI),capM,0,.07,.16);brim.rotation.set(.12,-Math.PI/2,0);brim.scale.set(1,1,.9);
  }
  p.headTop=1.82;
  // pose de l'image f ; s = {pose, mood, talk, turn, headTurn, hop}
  const arm=(a,shx,shz,elz,elx=0)=>{a.sh.rotation.set(shx,0,shz);a.el.rotation.set(elx,0,elz)};
  p.pose=(f,s={})=>{
    const pose=s.pose||'idle',mood=s.mood||'neutral',panic=pose==='panic'||mood==='panic';
    const w=Math.sin(f*Math.PI/2),breath=Math.sin(f*.47);
    const walking=pose==='walk'||s.walk,phase=f*Math.PI/3;
    const stride=walking?Math.sin(phase):0;
    const lean=pose==='fix'?.24:pose==='type'?.12:pose==='think'?.07:0;
    const turn=s.turn??0;
    g.rotation.y=turn;
    body.position.y=(pose==='panic'||s.hop)?Math.abs(w)*.035:0;
    waist.rotation.set(lean+.009*breath,-stride*.095,walking?.028*stride:.014*breath);
    waist.scale.y=1+.009*breath;
    neck.rotation.set((panic?-.07:.025)+lean*.28+(s.talk?.038*w:0),
      s.headTurn??(turn*.14+.026*breath),panic?.065*Math.sin(f):pose==='think'?-.14:.025*breath);
    if(tail)tail.rotation.set(.16+.075*w,.14*stride,.04*breath);
    legs.forEach(({hip,knee,ankle},i)=>{
      const side=i===0?1:-1;
      const swing=walking?Math.max(0,side*Math.cos(phase)):0;
      knee.rotation.x=.08+.72*swing;
      hip.rotation.x=-.04-side*.41*stride-.36*swing;
      ankle.rotation.x=-hip.rotation.x-knee.rotation.x+.16*swing;
    });
    // Le pied en appui reste au sol pendant la marche.
    if(walking)body.position.y=-.735*(1-Math.cos(.41*stride)*Math.cos(.04));
    aL.hand.rotation.x=aR.hand.rotation.x=-.09;
    arm(aL,.07,-.14,.07,-.16);arm(aR,.07,.14,-.07,-.16);
    if(pose==='panic'){arm(aL,-.2,-(2.05+w*.05),-1.55);arm(aR,-.2,2.05-w*.05,1.55)}
    else if(pose==='wave'){arm(aR,-.24,2.18,.86+w*.32,-.32);aR.hand.rotation.x=.28*w}
    else if(pose==='think'){arm(aR,-.9,.2,0,-2.1)}
    else if(pose==='type'){arm(aL,-.58,-.06,.22,-.95+w*.07);arm(aR,-.58,.06,-.22,-.95-w*.07)}
    else if(pose==='point'){arm(aR,-1.45,.15,0)}
    else if(pose==='carry'){arm(aL,-.7,-.15,0,-1.0);arm(aR,-.7,.15,0,-1.0)}
    else if(pose==='fix'){arm(aR,-1.2,.5,.1+w*.3,-.6)}
    if(pose==='walk'){aL.sh.rotation.x=.34*stride;aR.sh.rotation.x=-.34*stride}
    brows.forEach((b,i)=>{
      const side=i===0?-1:1;
      b.position.y=.068+(panic?.013:pose==='think'?.008*side:s.talk?.004*w:0);
      b.rotation.z=Math.PI/2+side*(panic?-.34:mood==='happy'?.04:.13);
    });
    const bl=f%23<1?1-Math.sin((f%23)*Math.PI)*.91:1; // clignement
    eyesG.scale.y=bl*(panic?1.08:1);
    irises.forEach(iris=>{
      iris.scale.setScalar(panic?.78:1);
      iris.position.x=.006*Math.sin(turn);
      iris.position.y=pose==='think'?.004:-.002;
    });
    const open=pose==='panic'||mood==='panic'?(s.talk?.8+w*.1:.7):s.talk?.375+Math.abs(w)*.225*2-.225:0;
    smile.visible=mood==='happy'&&!open;mouthIn.visible=open>0;lipU.visible=lipL.visible=!smile.visible;
    mouthIn.scale.set(1.1,open||.05,.5);lipL.position.y=-.008-open*.012;
  };
  p.pose(0);
  return p;
}

/* ---- l'IA : un robot-boule verni qui flotte, avec des rabats sur les côtés ---- */
function ballBot(parent,o={}){
  const b={},g=b.g=group(parent,o.x||0,o.y??1.3,o.z||0),base=o.y??1.3;g.scale.setScalar(o.scale||.82);
  add(g,G.sph(.38,40,30),new X.MeshPhysicalMaterial({color:o.color||'#e07b4f',roughness:.32,clearcoat:.7,clearcoatRoughness:.25}));
  add(g,G.tor(.381,.012,8,48),mat('#6e3018'),0,-.05,0,{cast:false}).rotation.x=Math.PI/2+.12;
  const flap=side=>{const f=group(g,side*.37,.02,0);add(f,G.cyl(.14,.14,.05,24),mat(o.flap||'#b85a34',{r:.5}),side*.03,0,0).rotation.z=Math.PI/2;return f};
  const fl=flap(-1),fr=flap(1),dark=mat('#2a1e24',{r:.4});
  const eyes=[-.11,.11].map(x=>add(g,G.sph(.045,14,10),dark,x,.11,.34,{cast:false}));
  const lights=[-.11,.11].map(x=>add(g,G.sph(.014,8,6),mat('#ffffff'),x+.015,.125,.38,{cast:false}));
  if(o.label){const t=board(g,.16,.16,(c,w,h)=>{c.fillStyle='rgba(0,0,0,0)';c.clearRect(0,0,w,h);txt(c,o.label,w/2,h/2,{size:w*.7,w:800,color:'#fff8ee'})},{d:.001,edge:'#000000'});t.position.set(0,-.17,.36);t.material.forEach(m=>{m.transparent=true});t.castShadow=false}
  b.top=.45*(o.scale||.82);
  b.update=(f,s={})=>{
    const mood=s.mood||'neutral',sad=mood==='sad',happy=mood==='happy';
    g.position.y=base+Math.sin(f*.8)*.025+(happy?Math.abs(Math.sin(f*Math.PI/4))*.06:0);
    g.rotation.set(sad?.18:0,(s.turn??0)+Math.sin(f*.3)*.06,0);
    const wing=happy||mood==='think'?(.35+Math.sin(f*Math.PI/2)*.2):sad?.5:Math.sin(f*.9)*.15;
    fl.rotation.z=sad?-.5:-wing;fr.rotation.z=sad?.5:wing;
    eyes.forEach(e=>{e.position.y=sad?.06:mood==='think'?.14:.11;e.scale.y=(f%19<1?1-Math.sin((f%19)*Math.PI)*.8:1)*(sad?.6:happy?.55:1)});
    lights.forEach(l=>{l.visible=!sad;l.position.y=mood==='think'?.155:.125});
  };
  b.update(0);
  return b;
}

/* ---- accessoires ---- */
// l'annuaire, debout et ouvert vers la caméra ; la couverture tourne autour du dos
function book(parent,o={}){
  const b={},w=o.w||1.2,h=o.h||.8,g=b.g=group(parent,o.x||0,o.y||0,o.z||0);g.rotation.x=o.tilt??-.22;
  const entries=o.entries||[];
  const right=board(g,w/2,h,null,{x:w/4,d:.04,res:520});
  const left=board(g,w/2,h,null,{x:-w/4,d:.04,res:520});
  left.tex.redraw((c,W,H)=>{c.fillStyle='#fffdf5';c.fillRect(0,0,W,H);txt(c,o.leftTitle||'BUSINESSES',W/2,H*.12,{size:W*.075,w:800});txt(c,'P',W/2,H*.56,{size:H*.5,w:800,color:'#e2b21a'});txt(c,o.leftFoot||'Lyon · 69',W/2,H*.9,{size:W*.06,color:'#6b5a48'})});
  const hinge=group(g,0,0,.03);
  const cover=board(hinge,w/2,h+.02,(c,W,H)=>{c.fillStyle='#f1c232';c.fillRect(0,0,W,H);c.fillStyle='#c99a1c';c.fillRect(0,0,W*.06,H);txt(c,o.title||'DIRECTORY',W*.53,H*.3,{size:W*.11,w:800});txt(c,'☎',W*.53,H*.58,{size:W*.32});txt(c,o.sub||'Lyon businesses',W*.53,H*.85,{size:W*.065,color:'#5b4510'})},{x:w/4,d:.05,edge:'#c99a1c'});
  b.set=(open,s={})=>{
    hinge.rotation.y=-clamp01(open)*Math.PI*.98;hinge.position.z=open>.5?-.06:.03; // une fois ouverte, la couverture passe derrière la page de gauche
    left.visible=open>.5;
    const n=s.n??entries.length,hl=s.hl??-1,bars=!!s.bars;
    right.tex.redraw((c,W,H)=>{c.fillStyle='#fffdf5';c.fillRect(0,0,W,H);const step=H*.82/6;
      for(let i=0;i<Math.min(n,6);i++){const y=H*.1+step*(i+.5);
        if(i===hl){c.fillStyle='#ffe27a';c.fillRect(W*.04,y-step*.42,W*.92,step*.84)}
        if(bars||!entries[i]){c.fillStyle='#b5ab9b';c.fillRect(W*.08,y-3,W*(.42+(i*7%5)/20),6);c.fillRect(W*.74,y-3,W*.18,6)}
        else{txt(c,entries[i][0],W*.07,y,{size:W*.062,align:'left'});txt(c,entries[i][1],W*.95,y,{size:W*.054,align:'right',color:'#6b5a48'})}}},`${n}|${hl}|${bars}`);
  };
  b.lineY=i=>{const step=h*.82/6;return h/2-h*.1-step*(i+.5)}; // hauteur locale d'une ligne de la page droite
  b.right=right;b.set(o.open??0);
  return b;
}
function clamp01(v){return Math.max(0,Math.min(1,v))}
function envelope(parent,o={}){
  const g=group(parent,o.x||0,o.y||0,o.z||0);
  add(g,G.box(.34,.22,.02),mat(o.color||'#fff3c4',{r:.8}));
  const flapG=new X.BufferGeometry().setFromPoints([V(-.17,.11,.012),V(.17,.11,.012),V(0,-.02,.012)]);flapG.computeVertexNormals();
  add(g,flapG,mat(o.flap||'#efd98a',{r:.8,double:true}),0,0,0,{cast:false});
  return g;
}
function magnifier(parent){
  const g=group(parent);
  add(g,G.tor(.11,.018,10,32),mat('#3a3330',{m:.4,r:.4}));
  add(g,new X.CircleGeometry(.11,32),mat('#cfe8f5',{op:.35,r:.05}),0,0,0,{cast:false});
  const h=add(g,G.cyl(.022,.026,.22),mat('#7a4b2a'),.13,-.13,0);h.rotation.z=Math.PI/4;
  return g;
}
// tuile d'icône (emoji + libellé), posée sur un petit socle
function tile(parent,o={}){
  return board(parent,o.w||.62,o.h||.5,(c,W,H)=>{rr(c,4,4,W-8,H-8,26,o.color||'#fffdf6','#2a1e24',6);txt(c,o.icon||'',W/2,H*.4,{size:H*.38});txt(c,o.label||'',W/2,H*.8,{size:H*.16,w:800})},{x:o.x,y:o.y,z:o.z,d:.06,edge:'#2a1e24',res:380});
}
// câble : un tube le long d'une courbe ; progress de 0 à 1
function cable(parent,pts,color='#3d3530',r=.025){
  const curve=new X.CatmullRomCurve3(pts.map(q=>V(...q)));const m=mat(color,{r:.5});let mesh=null,last=-1;
  const c={set(t){t=clamp01(t);if(Math.abs(t-last)<1e-4)return;last=t;if(mesh){parent.remove(mesh);mesh.geometry.dispose()}if(t<=.001){mesh=null;return}
    const sub=new X.CatmullRomCurve3(Array.from({length:12},(_,i)=>curve.getPoint(t*i/11)));mesh=add(parent,new X.TubeGeometry(sub,40,r,8,false),m);},
    end(t){return curve.getPoint(clamp01(t))},tangent(t){return curve.getTangent(clamp01(t))}};
  return c;
}
function plug(parent){const g=group(parent);add(g,G.box(.12,.1,.1),mat('#4a4440',{r:.5}));for(const y of[-.025,.025])add(g,G.cyl(.008,.008,.08,8),mat('#c9c2b8',{m:.7,r:.3}),.09,y,0).rotation.z=Math.PI/2;return g}
function laptop(parent,o={}){
  const g=group(parent,o.x||0,o.y||0,o.z||0);
  add(g,G.box(.62,.03,.42),mat('#5a5048',{m:.3,r:.4}),0,.015,0);
  const hinge=group(g,0,.03,-.2);hinge.rotation.x=-.25;
  add(hinge,G.box(.62,.42,.025),mat('#3a3632',{m:.3,r:.4}),0,.21,0);
  const scr=board(hinge,.56,.36,null,{y:.21,z:.014,d:.004,glow:.35,res:500});
  g.screen=scr;return g;
}
function phone(parent,o={}){
  const g=group(parent,o.x||0,o.y||0,o.z||0);
  add(g,G.box(.34,.66,.04),mat('#2b2118',{r:.35}),0,0,0);
  g.screen=board(g,.3,.58,null,{z:.022,d:.004,glow:.3,res:520});return g;
}
function database(parent,o={}){
  const g=group(parent,o.x||0,o.y||0,o.z||0),m=mat(o.color||'#8ec5f0',{r:.35,m:.1});
  for(let i=0;i<3;i++){add(g,G.cyl(.32,.32,.26,40),m,0,.15+i*.29,0);add(g,G.tor(.322,.012,6,40),mat('#4f7fb0'),0,.28+i*.29,0).rotation.x=Math.PI/2}
  add(g,G.cyl(.32,.32,.02,40),mat('#cfe5f8'),0,.9,0);
  g.pulse=on=>{m.emissive.setHex(on?0x4f9ee0:0x000000);m.emissiveIntensity=on?.35:0};return g;
}
// la petite maison de l'annuaire, avec son enseigne et son guichet
function house(parent,o={}){
  const g=group(parent,o.x||0,0,o.z||0),w=o.w||1.6,h=o.h||1.5,d=.9;
  add(g,G.box(w,h,d),mat('#e9c46a',{r:.8}),0,h/2,0);
  const roof=add(g,new X.CylinderGeometry(.01,w*.78,.7,4,1),mat('#c8553d',{r:.7}),0,h+.33,0);roof.rotation.y=Math.PI/4;roof.scale.set(1,1,.75);
  board(g,w*.8,.36,(c,W,H)=>{c.fillStyle='#2b2118';c.fillRect(0,0,W,H);txt(c,o.title||'DIRECTORY',W/2,H*.38,{size:H*.38,w:800,color:'#f5c518'});txt(c,o.sub||'= MCP server',W/2,H*.78,{size:H*.2,color:'#fff8ee'})},{y:h-.32,z:d/2+.02,d:.04,edge:'#2b2118'});
  add(g,G.box(w*.5,.5,.04),mat('#bfe3f5',{r:.15,e:0xbfe3f5,ei:.15}),0,.82,d/2+.005,{cast:false});
  add(g,G.box(w*.62,.06,.2),mat('#8a5a3b'),0,.55,d/2+.08);
  g.window={y:.82,z:d/2};return g;
}
// un écran d'appli (le « Host ») : cadre, barre de titre, contenu dessiné
function appWindow(parent,o={}){
  const g=group(parent,o.x||0,o.y||0,o.z||0),w=o.w||1.6,h=o.h||1.2;
  const b=board(g,w,h,null,{d:.05,res:400,edge:'#cfc8bb'});
  b.tex.redraw((c,W,H)=>{c.fillStyle='#ffffff';c.fillRect(0,0,W,H);c.fillStyle='#ebe8de';c.fillRect(0,0,W,H*.1);['#ff6b5b','#f5c518','#5a9e6f'].forEach((col,i)=>{c.fillStyle=col;c.beginPath();c.arc(W*.04+i*W*.035,H*.05,H*.018,0,7);c.fill()});txt(c,o.title||'',W/2,H*.05,{size:H*.045,w:800});if(o.draw)o.draw(c,W,H)});
  g.board=b;return g;
}
function wrench(parent){const g=group(parent);const m=mat('#9aa5ad',{m:.7,r:.3});add(g,G.box(.04,.32,.025),m,0,-.16,0);add(g,G.tor(.05,.018,8,16,Math.PI*1.5),m,0,.02,0).rotation.z=Math.PI*.75;return g}
function toolbox(parent,o={}){const g=group(parent,o.x||0,0,o.z||0);add(g,G.box(.5,.26,.26),mat('#c0392b',{r:.5}),0,.13,0);add(g,G.box(.22,.04,.04),mat('#2a1e24'),0,.3,0);return g}

/* ---- la cuisine qui fuit (présentation MCP) ---- */
function kitchen(scene){
  room(scene);
  const k={};k.clock=clock(scene,-1.25,2.5);
  add(scene,G.box(1.9,.9,.75),mat('#c48b5c'),-3.6,.45,-1.6);
  for(const x of[-4.05,-3.15])add(scene,G.box(.82,.7,.02),mat('#b67d50'),x,.45,-1.22);
  add(scene,G.box(2,.08,.84),mat('#d8d8d0',{r:.35}),-3.6,.94,-1.6);
  const pm=mat('#9aa5ad',{m:.65,r:.32});
  add(scene,G.cyl(.07,.07,4.55),pm,-3.725,1.75,-1.85).rotation.z=Math.PI/2;
  add(scene,G.sph(.085),pm,-1.45,1.75,-1.85);
  add(scene,G.cyl(.07,.07,1.7),pm,-1.45,.9,-1.85);
  add(scene,G.tor(.085,.035,10,20),mat('#7d8a93',{m:.6,r:.35}),-1.45,1.18,-1.85).rotation.x=Math.PI/2;
  k.drops=[0,1,2].map(()=>add(scene,G.sph(.045,12,10),mat('#5aa9e6',{r:.1,op:.9}),-1.45,1,-1.76));
  k.puddle=add(scene,new X.CircleGeometry(1,40),mat('#6fb8e6',{r:.05,m:.15,op:.82}),-1.45,.012,-1.3,{cast:false});k.puddle.rotation.x=-Math.PI/2;
  add(scene,G.box(1.5,.06,.32),mat('#8d5d3b'),1.95,1.95,-1.86);
  add(scene,G.box(.42,.58,.2),mat('#f1c232'),1.7,2.27,-1.86);add(scene,G.box(.06,.58,.21),mat('#c99a1c'),1.52,2.27,-1.86);
  k.lock=add(scene,G.box(.17,.14,.06),mat('#9aa5ad',{m:.6,r:.3}),1.7,2.18,-1.73);
  add(scene,G.tor(.055,.015,8,16,Math.PI),mat('#7d8a93',{m:.6,r:.3}),1.7,2.25,-1.73);
  add(scene,G.box(.3,.36,.16),mat('#7fb35a'),2.2,2.16,-1.86);
  plant(scene,4.9,-1.4);
  // fuite : leak = intensité (1 = ça coule), size = taille de la flaque (0 à 1)
  k.leak=(f,on,size)=>{k.drops.forEach((d,i)=>{const y=1.12-((f*.11+i*.37)%1.12);d.visible=on&&y>.03;d.position.y=y});k.puddle.scale.set(size*.85,size*.5,1);k.puddle.visible=size>.01;k.clock.tick(f)};
  return k;
}

/* ---- un film : construit sa maquette au premier affichage, puis la met à jour à chaque image ---- */
// build(s) reçoit {scene, cam, V, ...} et renvoie {update(f), overlay(f)}
// Repères [secondes, image du scénario]. Le dernier fixe la durée de la boucle.
function film(cues,build,extra={}){
  const [duration,frames]=cues.at(-1);
  function frameAt(seconds){
    let start=0,from=0;
    for(const [end,to] of cues){
      if(seconds<=end)return from+(to-from)*((seconds-start)/(end-start));
      start=end;
      from=to;
    }
    return frames;
  }
  let s=null;
  return{frames,duration,frameAt,...extra,draw(f,seconds){
    if(!s){s={scene:new X.Scene(),cam:new X.PerspectiveCamera(30,16/9,.1,100)};s.api=build(s)}
    // Les gestes gardent leur cadence initiale, même pendant les ellipses.
    s.api.update(f,seconds*8);
    renderer().render(s.scene,s.cam);
    c.drawImage(R.domElement,0,0,W,H);
    if(s.api.overlay)s.api.overlay(f);
  }};
}
// position à l'écran (coordonnées du film 640 × 360) d'un point 3D
function screen(v,cam){const q=v.clone().project(cam);return[(q.x+1)/2*W,(1-q.y)/2*H]}
// caméra : position, cible, petit tremblement façon stop-motion
function aim(cam,pos,look){cam.position.set(pos[0],pos[1],pos[2]);cam.lookAt(look[0],look[1],look[2])}
const lerp=(a,b,t)=>a+(b-a)*clamp01(t);

// Les films 3D ajoutent leur papier et leur vignette au lecteur commun.
class Reel extends SlideReel{
  drawFrame(t){
    c=this.ctx;c.setTransform(2,0,0,2,0,0);seed(this.f*131+this.id*977);
    c.drawImage(paper,-3+J(1.2),-3+J(1.2),W+6,H+6);
    this.sc.draw(t,this.seconds);
    c.fillStyle='rgba(255,235,190,.04)';c.fillRect(0,0,W,H);c.drawImage(vign,0,0);
  }
}

window.S3={Reel,X,V,mat,G,add,group,canvasTex,board,rr,txt,FONT,HANDF,MONOF,room,table,clock,plant,person,ballBot,book,envelope,magnifier,tile,cable,plug,laptop,phone,database,house,appWindow,wrench,toolbox,kitchen,film,screen,aim,lerp,clamp01};
})();

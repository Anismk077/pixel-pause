/* Pixel Pause — Tennis 3D (v91) : un parc de tennis en monde ouvert.
   Mode « Parc » : on se balade en 3e personne (caméra libre à la souris, sprint, saut) entre 4 courts
   (central avec tribunes, terre battue, gazon, salle couverte), on défie les joueurs qui s'y entraînent
   et on achète raquettes et balles à la boutique avec ses zgegcoins (achats sauvegardés).
   Matchs : on MAINTIENT la frappe pour régler la puissance (jauge, zone rouge = risque de faute), on lâche pour frapper.
   La direction tenue en lâchant choisit le coup : côté = vers la ligne, avant = plus long, arrière = amorti.
   Modes rapides (Facile / Moyen / Difficile) et duel en ligne : un set directement sur le court central. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx;
  function lam(c,o){return new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}))}
  function cl(v,a,b){return v<a?a:v>b?b:v}
  function rnd(){return Math.random()-.5}
  function angLerp(a,b,t){var d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*t}
  /* K : échelle du terrain (dimensions réelles × K). Les durées de vol sont allongées de TK. */
  var K=1.35,TK=1.1,HW0=4.115,HL0=11.885,SL0=6.4;
  var HW=HW0*K,HL=HL0*K,SL=SL0*K,NET=.914,G=9.8,BR=.11,RUN=7*K,SW=.34,CHT=.85,RED=.9;
  var DIF={facile:{sp:4.6*K,miss:.14,out:.12,reach:2.3,aim:2.2,auto:1,name:'Facile'},moyen:{sp:6*K,miss:.06,out:.07,reach:1.95,aim:2.9,auto:0,name:'Moyen'},difficile:{sp:7.4*K,miss:.02,out:.035,reach:1.7,aim:3.4,auto:0,name:'Difficile'}};
  var FOES=[['facile','Léo',25],['moyen','Inès',50],['difficile','Max',90]];
  /* le parc : 4 courts, une place avec la boutique */
  var COURTS=[{n:'Court central',x:0,z:0,s:'central'},{n:'Court de terre battue',x:-54,z:0,s:'terre'},{n:'Court en gazon',x:54,z:0,s:'gazon'},{n:'Salle couverte',x:0,z:-84,s:'salle',indoor:1}];
  var HALL={x0:-16,x1:16,z0:-116,z1:-52},SHOP={x:18,z:50},PLAZA={x:0,z:52};
  var S=null,CC=null,WORLD=null,MD=false,UI=null;
  var W={parc:false,mode:'match',court:0,p:{x:0,y:0,z:44,h:0,vy:0,run:0,mv:0,jl:0},cy:0,cp:.3,mcam:0,look:0,ui:null,near:null};
  var PTS=['0','15','30','40'];

  /* ---------- boutique : raquettes et balles (cosmétiques, sauvegardés) ---------- */
  var PRICE={c:100,e:300,l:1000},RAR={c:'Classique',e:'Épique',l:'Légendaire'};
  var RACKETS=[{id:'base',n:'Raquette rouge',f:0xe2361b,s:0xffffff,t:0xffffff},{id:'carbone',n:'Carbone noir',r:'c',f:0x1b1a1e,s:0xd8d8d8,t:0xcfd6e0},{id:'bleu',n:'Bleu électrique',r:'c',f:0x2f7fd6,s:0xbfe2ff,t:0x7fc4ff},{id:'menthe',n:'Menthe',r:'c',f:0x3fe09a,s:0xffffff,t:0x9ff5cf},
    {id:'or',n:'Or massif',r:'e',f:0xf3c623,s:0xfff3b0,t:0xffd84a,em:0x4a3500},{id:'corail',n:'Corail',r:'c',f:0xff6a5a,s:0xffe2dc,t:0xffb0a4},{id:'blanc',n:'Tout en blanc',r:'c',f:0xf4f1ea,s:0xd8d8d8,t:0xffffff},{id:'neon',n:'Néon violet',r:'e',f:0xb565ff,s:0xf0d8ff,t:0xd29bff,em:0x3a0a66},{id:'emeraude',n:'Émeraude',r:'e',f:0x12a86a,s:0xb8ffe0,t:0x5affb0,em:0x03402a},{id:'bonbon',n:'Barbe à papa',r:'e',f:0xff7ac0,s:0xa8e8ff,t:0xffb8e0,em:0x5a1238},
    {id:'feu',n:'Raquette de feu',r:'l',f:0xff5a1f,s:0xffd04a,t:0xff7a1a,em:0x7a1800},{id:'glace',n:'Raquette de glace',r:'l',f:0x9fe6ff,s:0xffffff,t:0xc9f3ff,em:0x1a4a66},{id:'cosmos',n:'Raquette cosmique',r:'l',f:0x4a2ad0,s:0xff9af0,t:0x9a7aff,em:0x2a0a90},{id:'eclair',n:'Raquette foudre',r:'l',f:0xfff04a,s:0x3fe0ff,t:0xfff79a,em:0x6a6000}];
  var BALLS=[{id:'base',n:'Balle jaune',c:0xd9f24a},{id:'orange',n:'Balle orange',r:'c',c:0xff8a3a},{id:'rose',n:'Balle rose',r:'c',c:0xff6fb5},{id:'blanche',n:'Balle blanche',r:'c',c:0xf6f6f6},{id:'bleue',n:'Balle bleue',r:'c',c:0x4aa8ff},{id:'neige',n:'Boule de neige',r:'e',c:0xeaf8ff,em:0x3a6a88,tr:1},{id:'poison',n:'Bulle toxique',r:'e',c:0x9aff3a,em:0x2a6a00,tr:1},
    {id:'comete',n:'Comète',r:'e',c:0x7fe6ff,em:0x1a6a88,tr:1},{id:'braise',n:'Braise',r:'e',c:0xff6a2a,em:0x6a1800,tr:1},{id:'arc',n:'Arc-en-ciel',r:'l',c:0xff3a3a,tr:1,rb:1},{id:'or',n:'Balle en or',r:'l',c:0xf3c623,em:0x7a5000,tr:1}];
  function byId(L,id){for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return L[0]}
  function shop(){var o=null;try{o=JSON.parse(PP.text('tennis-shop'))}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];if(!o.r||(o.r!=='base'&&o.o.indexOf('r-'+o.r)<0))o.r='base';if(!o.b||(o.b!=='base'&&o.o.indexOf('b-'+o.b)<0))o.b='base';return o}
  function saveShop(o){PP.text('tennis-shop',JSON.stringify({o:o.o,r:o.r,b:o.b}))}
  function coins(){return Math.max(0,Math.round(PP.zg?PP.zg.coins():PP.store('zg')))}
  function earn(n,why){try{if(PP.zg&&PP.zg.earn)PP.zg.earn(n,why,true)}catch(e){}}

  function cvTex(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
  /* joueur articulé : bassin > jambes (cuisse + genou), buste (pivote) > tête, bras, raquette */
  function person(shirt,shorts,skin,hair){
    var g=new THREE.Group(),sk=lam(skin),m=function(geo,mat,x,y,z,p){var o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;(p||g).add(o);return o};
    var hip=new THREE.Group();hip.position.y=.9;g.add(hip);
    var legs=[],knees=[];[-1,1].forEach(function(s){var th=new THREE.Group();th.position.set(s*.13,-.02,0);hip.add(th);m(new THREE.CylinderGeometry(.08,.07,.43,8),sk,0,-.21,0,th);
      var kn=new THREE.Group();kn.position.y=-.42;th.add(kn);m(new THREE.CylinderGeometry(.068,.058,.42,8),sk,0,-.21,0,kn);m(new THREE.BoxGeometry(.13,.08,.27),lam(0xf4f4f4),0,-.43,-.05,kn);legs.push(th);knees.push(kn)});
    m(new THREE.CylinderGeometry(.22,.2,.28,10),lam(shorts),0,.02,0,hip);
    var up=new THREE.Group();up.position.y=.08;hip.add(up);
    m(new THREE.CylinderGeometry(.2,.23,.58,10),lam(shirt),0,.34,0,up);
    m(new THREE.SphereGeometry(.15,14,10),sk,0,.8,0,up);m(new THREE.SphereGeometry(.155,14,8,0,Math.PI*2,0,Math.PI/2),lam(hair),0,.82,0,up);m(new THREE.BoxGeometry(.2,.02,.14),lam(hair),0,.84,-.15,up);
    var armL=new THREE.Group();armL.position.set(-.27,.57,0);armL.rotation.order='YXZ';up.add(armL);m(new THREE.CylinderGeometry(.055,.05,.6,8),sk,0,-.3,0,armL);
    var arm=new THREE.Group();arm.position.set(.27,.57,0);arm.rotation.order='YXZ';up.add(arm);m(new THREE.CylinderGeometry(.055,.05,.6,8),sk,0,-.3,0,arm);
    var rk=new THREE.Group();rk.position.set(0,-.62,0);arm.add(rk);m(new THREE.CylinderGeometry(.018,.022,.3,6),lam(0x222222),0,-.15,0,rk);
    var head=m(new THREE.TorusGeometry(.14,.018,6,20),lam(0xe2361b),0,-.44,0,rk);head.scale.y=1.3;var str=new THREE.Mesh(new THREE.CircleGeometry(.13,16),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,side:THREE.DoubleSide}));str.scale.y=1.3;str.position.y=-.44;rk.add(str);
    /* traînée de la frappe : un arc autour de l'épaule */
    var tg=new THREE.Group();tg.position.set(.27,.5,0);up.add(tg);var trail=new THREE.Mesh(new THREE.RingGeometry(.7,1.12,24,1,0,1.7),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));trail.rotation.x=-Math.PI/2;tg.add(trail);
    arm.rotation.z=.35;armL.rotation.z=-.25;
    g.userData={hip:hip,up:up,legs:legs,knees:knees,arm:arm,armL:armL,rk:rk,tg:tg,trail:trail,head:head,str:str};return g}
  function skinRacket(m,id){var r=byId(RACKETS,id),u=m.userData;u.head.material.color.setHex(r.f);u.head.material.emissive.setHex(r.em||0);u.str.material.color.setHex(r.s);u.str.material.opacity=r.em?.55:.35;u.trail.material.color.setHex(r.t);u.trailK=r.r==='l'?1.35:r.r==='e'?1.15:1}
  /* animation d'un joueur. o : lx/lz (déplacement dans son repère), mv, run, wind (charge 0-1), sw (-1 ou 0→1), pw, srv (service), serving, d (coup droit 1 / revers -1), t, idle, air */
  function animPerson(m,o){var ud=m.userData,up=ud.up,arm=ud.arm,armL=ud.armL,lx=o.lx||0,lz=o.lz||0,mv=o.mv||0,r=o.run||0,sr=Math.sin(r),wind=o.wind||0,sw=o.sw==null?-1:o.sw,pw=o.pw||.5,isServe=o.srv&&sw>=0,air=o.air||0;
    var crouch=.12+wind*.22+(sw>=0&&!isServe?.12*Math.sin(sw*Math.PI):0)+(o.idle?.06:0);
    var side=Math.abs(lx)>Math.abs(lz)*1.4&&mv>.1;
    for(var i=0;i<2;i++){var ph=i?-sr:sr,th=ud.legs[i],kn=ud.knees[i];
      if(air>0){th.rotation.set(.5+(i?.3:-.2),0,(i?1:-1)*.05);kn.rotation.x=-1.1-(i?.2:0)}
      else if(side){th.rotation.x=crouch;th.rotation.z=(i?1:-1)*(.12+.18*Math.abs(Math.sin(r)));kn.rotation.x=-crouch*1.8-.15*Math.max(0,Math.sin(r+(i?Math.PI:0)))}
      else{th.rotation.z=(i?1:-1)*.04;th.rotation.x=crouch+ph*.75*mv*Math.sign(lz||1);kn.rotation.x=-crouch*1.8-Math.max(0,Math.sin(r+(i?Math.PI:0)+1.2))*.9*mv}}
    ud.hip.position.y=.9-crouch*.28+Math.abs(sr)*.06*mv+(o.idle?Math.abs(Math.sin((o.t||0)*7))*.02:0);
    var lean=-.08-.22*lz*mv-crouch*.4,roll=-.16*lx*mv,twist=0,d=o.d||1;
    armL.rotation.set(air?-2.4:-sr*.7*mv+.1,0,air?-.5:-.25-.1*mv);
    if(isServe||(o.serving&&wind>0)){/* service : armé au-dessus de la tête, lancer de balle du bras gauche */
      var e=isServe?1-Math.pow(1-sw,3):0;arm.rotation.set(isServe?-2.3-2.8*e:-.6-1.7*wind,0,.25);armL.rotation.set(isServe?2.7-2.4*e:.4+2.3*wind,0,-.15);
      lean=isServe?-.1-.45*e:.18*wind;twist=isServe?-.5+1.1*e:-.5*wind;ud.hip.position.y+=isServe?Math.sin(sw*Math.PI)*.16:0}
    else if(sw>=0){/* frappe : du fond vers l'avant, de bas en haut, puis accompagnement */var e2=1-Math.pow(1-sw,2.4),a0=-1.25-.35*pw;
      arm.rotation.set(0,d*(a0+(2.2+.3*pw-a0)*e2),d*(1.05+.7*e2));twist=d*(-.9*pw+1.7*e2);ud.hip.position.y+=Math.sin(sw*Math.PI)*.1*pw}
    else if(wind>0){arm.rotation.set(0,d*(-.4-1.2*wind),d*(.6+.5*wind));twist=d*-.95*wind;if(d<0)armL.rotation.set(.3,.6*wind,.9*wind)}
    else arm.rotation.set(air?-1.2:-.25+sr*.5*mv,-.5,.35);
    up.rotation.set(lean,twist,roll);
    var to=sw>=0&&!isServe?(1-sw)*.55*(.35+.65*pw)*(ud.trailK||1):0;ud.trail.material.opacity=Math.min(.9,to);if(to>0){var ay=arm.rotation.y;ud.tg.rotation.y=d>0?ay-1.7:ay+Math.PI;ud.tg.position.y=.42+.25*sw}}
  /* jauge de puissance au-dessus de la tête (toujours tournée vers la caméra) */
  function gauge(par){var g=new THREE.Group(),W2=1.1,H=.14,mb=function(c,o){return new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o==null?1:o,depthTest:false,depthWrite:false,toneMapped:false})};
    var bg=new THREE.Mesh(new THREE.PlaneGeometry(W2+.08,H+.08),mb(0x141210,.75));g.add(bg);
    var red=new THREE.Mesh(new THREE.PlaneGeometry(W2*(1-RED),H),mb(0xe2361b,.35));red.position.x=W2/2-W2*(1-RED)/2;g.add(red);
    var fg=new THREE.PlaneGeometry(W2,H);fg.translate(W2/2,0,0);var fill=new THREE.Mesh(fg,mb(0x3fe09a));fill.position.x=-W2/2;g.add(fill);
    var tick=new THREE.Mesh(new THREE.PlaneGeometry(.025,H+.1),mb(0xffffff));tick.position.x=-W2/2+W2*RED;g.add(tick);
    g.children.forEach(function(o,i){o.renderOrder=20+i;o.position.z=i*.001});g.visible=false;par.add(g);return {g:g,fill:fill}}

  /* ---------- le monde ---------- */
  function courtTex(s){var P={central:['#3c8f5c','#1f5aa3'],terre:['#b9592f','#c96a3e'],gazon:['#4c9444','#5aa84d'],salle:['#4a5a82','#2f9a7c']}[s];
    return cvTex(512,1024,function(g,w,h){var sx=w/16,sz=h/36;g.fillStyle=P[0];g.fillRect(0,0,w,h);g.fillStyle=P[1];g.fillRect((8-5.485)*sx,(18-HL0)*sz,10.97*sx,2*HL0*sz);
      if(s==='gazon'){g.fillStyle='rgba(255,255,255,.07)';for(var i=0;i<18;i+=2)g.fillRect(0,i*2*sz,w,2*sz)}
      if(s==='terre'){for(var j=0;j<2600;j++){g.fillStyle='rgba('+(Math.random()<.5?'90,30,10':'255,190,150')+',.07)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}}
      g.strokeStyle=s==='terre'?'#f4efe6':'#ffffff';g.lineWidth=5;function L(x1,z1,x2,z2){g.beginPath();g.moveTo((x1+8)*sx,(z1+18)*sz);g.lineTo((x2+8)*sx,(z2+18)*sz);g.stroke()}
      [-5.485,-HW0,HW0,5.485].forEach(function(x){L(x,-HL0,x,HL0)});[-HL0,HL0].forEach(function(z){L(-5.485,z,5.485,z)});[-SL0,SL0].forEach(function(z){L(-HW0,z,HW0,z)});L(0,-SL0,0,SL0);L(0,-HL0,0,-HL0+.3);L(0,HL0,0,HL0-.3)})}
  function board(sc,txt,sub,x,y,z,ry,col){var t=cvTex(512,140,function(g,w,h){g.fillStyle='#141210';g.fillRect(0,0,w,h);g.fillStyle=col||'#f3c623';g.fillRect(0,0,w,10);g.font='400 52px Anton, Impact, sans-serif';g.textAlign='center';g.fillStyle='#f1ece2';g.fillText(txt,w/2,72);if(sub){g.font='600 26px monospace';g.fillStyle=col||'#f3c623';g.fillText(sub,w/2,118)}});
    var gr=new THREE.Group();var b=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.55),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));b.position.y=y;gr.add(b);
    [-2.5,2.5].forEach(function(px){var p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,y,6),lam(0x2b2b2b));p.position.set(px,y/2-.4,-.03);gr.add(p)});gr.position.set(x,0,z);gr.rotation.y=ry||0;sc.add(gr);return gr}
  function tree(sc,x,z,s){var g=new THREE.Group(),tr=new THREE.Mesh(new THREE.CylinderGeometry(.22*s,.3*s,1.8*s,6),lam(0x6a4a2a));tr.position.y=.9*s;tr.castShadow=true;g.add(tr);
    var col=[0x2f6e3a,0x3a7d3a,0x2a5f36][(Math.random()*3)|0];for(var i=0;i<3;i++){var c=new THREE.Mesh(new THREE.ConeGeometry((1.9-i*.45)*s,(2.2-i*.3)*s,7),lam(col));c.position.y=(2.2+i*1.05)*s;c.castShadow=true;g.add(c)}g.position.set(x,0,z);g.rotation.y=Math.random()*6;sc.add(g)}
  function buildWorld(C){var sc=C.scene;while(sc.children.length)sc.remove(sc.children[0]);var box=[];
    sc.background=new THREE.Color(0x8fc8ee);sc.fog=new THREE.Fog(0x8fc8ee,70,170);
    sc.add(new THREE.HemisphereLight(0xffffff,0x4a6a4a,.85));var sun=new THREE.DirectionalLight(0xfff3dc,1.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);var c=sun.shadow.camera;c.left=-34;c.right=34;c.top=34;c.bottom=-34;c.near=1;c.far=120;sc.add(sun);sc.add(sun.target);
    var M=function(geo,col,x,y,z,o){var me=new THREE.Mesh(geo,col&&col.isMaterial?col:lam(col));me.position.set(x,y,z);if(!o||!o.ns)me.castShadow=true;me.receiveShadow=true;sc.add(me);return me};
    /* sol, allées */
    var gt=cvTex(256,256,function(g,w,h){g.fillStyle='#4a9a5e';g.fillRect(0,0,w,h);for(var i=0;i<1600;i++){g.fillStyle=Math.random()<.5?'rgba(30,90,40,.25)':'rgba(140,200,120,.18)';g.fillRect(Math.random()*w,Math.random()*h,2,3)}});gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(40,40);
    var gr=new THREE.Mesh(new THREE.PlaneGeometry(340,340),new THREE.MeshLambertMaterial({map:gt}));gr.rotation.x=-Math.PI/2;gr.position.z=-20;gr.receiveShadow=true;sc.add(gr);
    var path=function(x0,z0,x1,z1){var p=new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1-x0),Math.abs(z1-z0)),lam(0xd8c8a4));p.rotation.x=-Math.PI/2;p.position.set((x0+x1)/2,.015,(z0+z1)/2);p.receiveShadow=true;sc.add(p)};
    path(-70,30,70,36);path(-3,36,3,70);path(-33,-48,-27,30);path(27,-48,33,30);path(-33,-48,33,-42);path(-4,-52,4,-42);path(-57,26,-51,30);path(51,26,57,30);
    /* place : fontaine, bancs, massifs, lampadaires */
    var pl=new THREE.Mesh(new THREE.CircleGeometry(20,40),lam(0xe2d4b0));pl.rotation.x=-Math.PI/2;pl.position.set(PLAZA.x,.025,PLAZA.z);pl.receiveShadow=true;sc.add(pl);
    M(new THREE.CylinderGeometry(4,4.3,.8,28),0xbdb4a2,PLAZA.x,.4,PLAZA.z);var wa=M(new THREE.CylinderGeometry(3.6,3.6,.1,28),new THREE.MeshPhongMaterial({color:0x4aa8e0,shininess:80,transparent:true,opacity:.85}),PLAZA.x,.78,PLAZA.z,{ns:1});
    M(new THREE.CylinderGeometry(.35,.5,2.4,10),0xbdb4a2,PLAZA.x,1.2,PLAZA.z);M(new THREE.SphereGeometry(.55,14,10),0xd9f24a,PLAZA.x,2.7,PLAZA.z);box.push([PLAZA.x-4.2,PLAZA.z-4.2,PLAZA.x+4.2,PLAZA.z+4.2]);
    var bench=function(x,z,ry){var g=new THREE.Group();[[0,.45,0,2,.1,.6],[0,.8,.27,2,.45,.08]].forEach(function(b){var me=new THREE.Mesh(new THREE.BoxGeometry(b[3],b[4],b[5]),lam(0x8a5a3a));me.position.set(b[0],b[1],b[2]);me.castShadow=true;g.add(me)});[-.85,.85].forEach(function(px){var l=new THREE.Mesh(new THREE.BoxGeometry(.08,.45,.5),lam(0x2b2b2b));l.position.set(px,.22,0);g.add(l)});g.position.set(x,0,z);g.rotation.y=ry;sc.add(g)};
    for(var bi=0;bi<6;bi++){var ba=bi/6*Math.PI*2+.5;bench(PLAZA.x+Math.cos(ba)*9,PLAZA.z+Math.sin(ba)*9,-ba-Math.PI/2)}
    var FL=[0xe2361b,0xf3c623,0xff6fb5,0xb565ff,0xffffff];for(var fi=0;fi<8;fi++){var fa=fi/8*Math.PI*2,fx=PLAZA.x+Math.cos(fa)*15,fz=PLAZA.z+Math.sin(fa)*15;if(Math.hypot(fx-SHOP.x,fz-SHOP.z)<6||Math.abs(fx)<4)continue;M(new THREE.CylinderGeometry(1.2,1.3,.35,14),0x7a5a3a,fx,.17,fz);for(var fj=0;fj<9;fj++)M(new THREE.SphereGeometry(.18,6,5),FL[(Math.random()*FL.length)|0],fx+rnd()*1.8,.45,fz+rnd()*1.8,{ns:1});box.push([fx-1.3,fz-1.3,fx+1.3,fz+1.3])}
    var lamp=function(x,z){M(new THREE.CylinderGeometry(.07,.1,4,8),0x2b2b2b,x,2,z);M(new THREE.SphereGeometry(.28,10,8),new THREE.MeshBasicMaterial({color:0xfff2c0}),x,4.1,z,{ns:1});box.push([x-.2,z-.2,x+.2,z+.2])};
    [-60,-40,-20,20,40,60].forEach(function(x){lamp(x,37.5)});[-20,10,-10,-30].forEach(function(z){lamp(-34.5,z);lamp(34.5,z)});
    /* boutique */
    var sh=new THREE.Group();sh.position.set(SHOP.x,0,SHOP.z);sh.rotation.y=-Math.PI/2+.35;sc.add(sh);var shm=function(geo,col,x,y,z){var me=new THREE.Mesh(geo,lam(col));me.position.set(x,y,z);me.castShadow=true;me.receiveShadow=true;sh.add(me);return me};
    shm(new THREE.BoxGeometry(5,2.8,3),0xf1ece2,0,1.4,-.6);shm(new THREE.BoxGeometry(5.2,1.1,.6),0x8a5a3a,0,.55,1.1);
    var aw=cvTex(256,64,function(g,w,h){for(var i=0;i<8;i++){g.fillStyle=i%2?'#f1ece2':'#e2361b';g.fillRect(i*w/8,0,w/8,h)}});var awn=new THREE.Mesh(new THREE.BoxGeometry(5.6,.12,2.4),[lam(0xe2361b),lam(0xe2361b),new THREE.MeshLambertMaterial({map:aw}),lam(0xe2361b),lam(0xe2361b),lam(0xe2361b)]);awn.position.set(0,3,.7);awn.rotation.x=.18;awn.castShadow=true;sh.add(awn);
    [-2.4,2.4].forEach(function(px){shm(new THREE.CylinderGeometry(.06,.06,3,6),0x2b2b2b,px,1.5,1.7)});
    for(var ri=0;ri<5;ri++){var rr=RACKETS[ri+1],rkm=new THREE.Mesh(new THREE.TorusGeometry(.22,.03,6,18),lam(rr.f));rkm.scale.y=1.3;rkm.position.set(-1.8+ri*.9,1.9,.92);sh.add(rkm);var hd=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.4,6),lam(0x222222));hd.position.set(-1.8+ri*.9,1.42,.92);sh.add(hd)}
    for(var bj=0;bj<6;bj++){var bm=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),lam(BALLS[bj].c));bm.position.set(-1.5+bj*.6,1.2,1.15);sh.add(bm)}
    var sign=cvTex(512,96,function(g,w,h){g.fillStyle='#141210';g.fillRect(0,0,w,h);g.font='400 58px Anton, Impact, sans-serif';g.textAlign='center';g.fillStyle='#f3c623';g.fillText('BOUTIQUE',w/2,64)});var sgm=new THREE.Mesh(new THREE.PlaneGeometry(4,.75),new THREE.MeshBasicMaterial({map:sign}));sgm.position.set(0,3.6,.95);sgm.rotation.x=.1;sh.add(sgm);
    var vend=person(0xf3c623,0x141210,0xd8a070,0x3a2a1a);sh.add(vend);vend.rotation.y=Math.PI;
    box.push([SHOP.x-3,SHOP.z-3,SHOP.x+3,SHOP.z+3]);
    /* les courts */
    var NW=12.8*K,NP=6.4*K;
    var nt=cvTex(256,32,function(g,w,h){g.clearRect(0,0,w,h);g.strokeStyle='rgba(20,20,20,.85)';g.lineWidth=1;for(var x=0;x<w;x+=6){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(var y=0;y<h;y+=6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});nt.wrapS=THREE.RepeatWrapping;nt.repeat.x=8;
    var fence=cvTex(64,64,function(g,w,h){g.clearRect(0,0,w,h);g.strokeStyle='rgba(30,60,40,.9)';g.lineWidth=2;for(var i=-w;i<w*2;i+=12){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i+h,0);g.lineTo(i,h);g.stroke()}});fence.wrapS=fence.wrapT=THREE.RepeatWrapping;fence.repeat.set(12,1.6);
    var crowd=cvTex(512,128,function(g,w,h){g.fillStyle='#3a3f4a';g.fillRect(0,0,w,h);var C2=['#e2361b','#f3c623','#3fa9ff','#f1ece2','#3fe09a','#b565ff','#ff8a3a'];for(var y=8;y<h;y+=16)for(var x=6;x<w;x+=12){g.fillStyle=C2[(Math.random()*C2.length)|0];g.beginPath();g.arc(x+(Math.random()*3),y,4.5,0,7);g.fill();g.fillStyle='#e8b98c';g.beginPath();g.arc(x,y-6,3,0,7);g.fill()}});crowd.wrapS=THREE.RepeatWrapping;crowd.repeat.x=1.35;
    var ad=cvTex(1024,64,function(g,w,h){g.fillStyle='#141210';g.fillRect(0,0,w,h);g.font='400 40px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';for(var i=0;i<4;i++){g.fillStyle=i%2?'#f3c623':'#e2361b';g.fillText('PIXEL PAUSE OPEN',128+i*256,h/2+2)}});
    COURTS.forEach(function(ct){var x=ct.x,z=ct.z;
      if(ct.s!=='central'){var apr=new THREE.Mesh(new THREE.PlaneGeometry(25,53),lam(ct.s==='terre'?0xb9592f:ct.s==='gazon'?0x4c9444:0x4a5a82));apr.rotation.x=-Math.PI/2;apr.position.set(x,.03,z);apr.receiveShadow=true;sc.add(apr)}
      var court=new THREE.Mesh(new THREE.PlaneGeometry(16,36),new THREE.MeshLambertMaterial({map:courtTex(ct.s)}));court.rotation.x=-Math.PI/2;court.scale.set(K,K,1);court.position.set(x,.05,z);court.receiveShadow=true;sc.add(court);
      var net=new THREE.Mesh(new THREE.PlaneGeometry(NW,NET),new THREE.MeshBasicMaterial({map:nt,transparent:true,side:THREE.DoubleSide}));net.position.set(x,NET/2,z);sc.add(net);
      M(new THREE.BoxGeometry(NW,.06,.04),0xffffff,x,NET,z);[-NP,NP].forEach(function(px){M(new THREE.CylinderGeometry(.05,.05,1.07,8),0x2b2b2b,x+px,.535,z)});
      if(ct.s==='central'){var SX=10*K,SLn=40*K;
        [-1,1].forEach(function(s){for(var k=0;k<4;k++){var b=new THREE.Mesh(new THREE.BoxGeometry(1.2,1,SLn),[lam(0x50586a),lam(0x50586a),lam(0x5a6276),lam(0x5a6276),lam(0x50586a),lam(0x50586a)]);b.position.set(x+s*(SX+k*1.2),.5+k,z);b.castShadow=true;b.receiveShadow=true;sc.add(b);
          var cr=new THREE.Mesh(new THREE.PlaneGeometry(SLn,.9),new THREE.MeshLambertMaterial({map:crowd,transparent:true}));cr.rotation.y=-s*Math.PI/2;cr.position.set(x+s*(SX-.1+k*1.2),1.45+k,z);sc.add(cr)}
          var lo=SX-.6,hi=SX+4*1.2;box.push(s<0?[x-hi,z-SLn/2,x-lo,z+SLn/2]:[x+lo,z-SLn/2,x+hi,z+SLn/2]);
          /* pylônes d'éclairage */[-1,1].forEach(function(e){var px=x+s*(SX+6.5),pz=z+e*(SLn/2-2);M(new THREE.CylinderGeometry(.18,.25,16,8),0x8a8f9a,px,8,pz);M(new THREE.BoxGeometry(2.4,1.2,.4),0xeeeeee,px-s*.3,16.2,pz);box.push([px-.4,pz-.4,px+.4,pz+.4])})});
        [-1,1].forEach(function(s){var b=new THREE.Mesh(new THREE.PlaneGeometry(16*K,1),new THREE.MeshBasicMaterial({map:ad,side:THREE.DoubleSide}));b.position.set(x,.5,z+s*17.5*K);sc.add(b)});
        var ch=new THREE.Group(),ml=lam(0x2b2b2b);[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(function(p){var l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.8,6),ml);l.position.set(p[0],.9,p[1]);ch.add(l)});var seat=new THREE.Mesh(new THREE.BoxGeometry(.8,.1,.8),lam(0x2e6fb3));seat.position.y=1.8;ch.add(seat);var ump=person(0x223355,0x223355,0xe8b98c,0x222222);ump.position.y=1.0;ump.scale.setScalar(.9);ump.rotation.y=-Math.PI/2;ch.add(ump);ch.position.set(x+NP+1,0,z);sc.add(ch);box.push([x+NP+.5,z-.6,x+NP+1.5,z+.6]);
        board(sc,'COURT CENTRAL','E : défier un joueur',x,2.4,z+27.4,0,'#3fa9ff')}
      else if(!ct.indoor){/* grillage aux deux bouts, bancs sur les côtés */
        [-1,1].forEach(function(s){var f=new THREE.Mesh(new THREE.PlaneGeometry(25,3.2),new THREE.MeshBasicMaterial({map:fence,transparent:true,side:THREE.DoubleSide}));f.position.set(x,1.6,z+s*26.5);sc.add(f);
          M(new THREE.BoxGeometry(25,.08,.08),0x2b4a34,x,3.2,z+s*26.5);for(var pi=-2;pi<=2;pi++)M(new THREE.CylinderGeometry(.05,.05,3.2,6),0x2b4a34,x+pi*6.2,1.6,z+s*26.5);box.push([x-12.5,z+s*26.5-.25,x+12.5,z+s*26.5+.25]);bench(x+s*13.3,z+s*6,s>0?Math.PI/2:-Math.PI/2)});
        board(sc,ct.n.toUpperCase(),'E : défier un joueur',x+(x<0?9:-9),2.4,z+28.5,0,ct.s==='terre'?'#ff8a3a':'#3fe09a')}
      else{/* salle couverte */var hx=(HALL.x0+HALL.x1)/2,hz=(HALL.z0+HALL.z1)/2,hw=HALL.x1-HALL.x0,hd=HALL.z1-HALL.z0,HH=11,wm=lam(0xd8d2c4),T=.5;
        var wall=function(x0,z0,x1,z1){var me=new THREE.Mesh(new THREE.BoxGeometry(Math.max(T,x1-x0),HH,Math.max(T,z1-z0)),wm);me.position.set((x0+x1)/2,HH/2,(z0+z1)/2);me.receiveShadow=true;sc.add(me);box.push([x0,z0,x1,z1])};
        wall(HALL.x0-T,HALL.z0,HALL.x0,HALL.z1);wall(HALL.x1,HALL.z0,HALL.x1+T,HALL.z1);wall(HALL.x0-T,HALL.z0-T,HALL.x1+T,HALL.z0);wall(HALL.x0-T,HALL.z1,-4.5,HALL.z1+T);wall(4.5,HALL.z1,HALL.x1+T,HALL.z1+T);
        var top=new THREE.Mesh(new THREE.BoxGeometry(9,HH-5,T),wm);top.position.set(0,5+(HH-5)/2,HALL.z1+T/2);sc.add(top);
        var roof=new THREE.Mesh(new THREE.BoxGeometry(hw+2,.5,hd+2),lam(0x5a6276));roof.position.set(hx,HH+.25,hz);sc.add(roof);var il=new THREE.PointLight(0xfff4e0,1.1,70,0);il.position.set(hx,HH-2,hz);sc.add(il);
        for(var li=0;li<4;li++){var lp=new THREE.Mesh(new THREE.BoxGeometry(6,.15,1.2),new THREE.MeshBasicMaterial({color:0xfdf6e0}));lp.position.set(hx,HH-.6,hz-21+li*14);sc.add(lp)}
        var hb=cvTex(1024,128,function(g,w,h){g.fillStyle='#141210';g.fillRect(0,0,w,h);g.font='400 80px Anton, Impact, sans-serif';g.textAlign='center';g.fillStyle='#f3c623';g.fillText('SALLE PIXEL PAUSE',w/2,98)});
        [-1,1].forEach(function(s){var p=new THREE.Mesh(new THREE.PlaneGeometry(22,2.75),new THREE.MeshBasicMaterial({map:hb}));p.position.set(s>0?HALL.x1-.02:HALL.x0+.02,7,hz);p.rotation.y=-s*Math.PI/2;sc.add(p);
          for(var k=0;k<3;k++){var b=new THREE.Mesh(new THREE.BoxGeometry(1,.5+k*.5,40),lam(k%2?0x3a4a6a:0x2e3c58));b.position.set(s*(HALL.x1-.8-k),.25+k*.25,hz);b.receiveShadow=true;sc.add(b)}box.push(s<0?[HALL.x0,hz-20,HALL.x0+3.2,hz+20]:[HALL.x1-3.2,hz-20,HALL.x1,hz+20])});
        var outT=cvTex(1024,128,function(g,w,h){g.fillStyle='#e2361b';g.fillRect(0,0,w,h);g.font='400 84px Anton, Impact, sans-serif';g.textAlign='center';g.fillStyle='#f1ece2';g.fillText('SALLE COUVERTE',w/2,100)});var op=new THREE.Mesh(new THREE.PlaneGeometry(14,1.75),new THREE.MeshBasicMaterial({map:outT}));op.position.set(0,8.6,HALL.z1+T+.03);sc.add(op);
        }});
    /* arbres (en dehors des courts, de la salle et des allées) */
    var avoid=function(x,z){if(Math.abs(x)<23&&Math.abs(z)<31)return true;if(Math.abs(Math.abs(x)-54)<15&&Math.abs(z)<31)return true;if(x>HALL.x0-5&&x<HALL.x1+5&&z>HALL.z0-5&&z<HALL.z1+5)return true;if(Math.hypot(x-PLAZA.x,z-PLAZA.z)<23)return true;if(z>26&&z<40)return true;if(Math.abs(Math.abs(x)-30)<5&&z>-50&&z<40)return true;if(z>-51&&z<-39&&Math.abs(x)<36)return true;if(Math.abs(x)<6&&z>-54&&z<75)return true;return false};
    var n=0,tries=0;while(n<110&&tries<3000){tries++;var tx=rnd()*220,tz=-20+rnd()*200;if(avoid(tx,tz))continue;var s=.8+Math.random()*.7;tree(sc,tx,tz,s);box.push([tx-.4*s,tz-.4*s,tx+.4*s,tz+.4*s]);n++}
    for(var ti=0;ti<14;ti++){var ta=ti/14*Math.PI*2,tx2=PLAZA.x+Math.cos(ta)*24,tz2=PLAZA.z+Math.sin(ta)*24;if(tz2<40||Math.abs(tx2)<6)continue;tree(sc,tx2,tz2,1+Math.random()*.4);box.push([tx2-.4,tz2-.4,tx2+.4,tz2+.4])}
    /* la partie : un groupe qu'on place sur le court du match */
    var root=new THREE.Group();sc.add(root);
    var ball=new THREE.Mesh(new THREE.SphereGeometry(BR*1.4,14,10),new THREE.MeshPhongMaterial({color:0xd9f24a,emissive:0x2a3300,shininess:30}));ball.castShadow=true;root.add(ball);
    var ghosts=[];for(var gi=0;gi<7;gi++){var gm=new THREE.Mesh(new THREE.SphereGeometry(BR*1.3*(1-gi*.1),8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));root.add(gm);ghosts.push(gm)}
    var bsh=new THREE.Mesh(new THREE.CircleGeometry(.16,16),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35,depthWrite:false}));bsh.rotation.x=-Math.PI/2;bsh.position.y=.065;root.add(bsh);
    var mark=new THREE.Mesh(new THREE.RingGeometry(.22,.3,20),new THREE.MeshBasicMaterial({color:0xf3c623,transparent:true,opacity:0,depthWrite:false}));mark.rotation.x=-Math.PI/2;mark.position.y=.07;root.add(mark);
    var me=person(0xe2361b,0xf1ece2,0xe8b98c,0x141210),ai=person(0x2f7fd6,0x141210,0xc68a5a,0xf3c623);root.add(me);root.add(ai);ai.rotation.y=Math.PI;
    /* les joueurs qui s'entraînent sur chaque court, et les promeneurs */
    var SH=[0x2f7fd6,0x3fe09a,0xb565ff,0xff8a3a,0xf1ece2,0x141210,0xf3c623],SK=[0xe8b98c,0xc68a5a,0x8a5a3a,0xf0c8a0],HA=[0x141210,0x3a2a1a,0xf3c623,0x8a5a3a];
    var pk=function(a){return a[(Math.random()*a.length)|0]},npc=function(){return person(pk(SH),pk([0x141210,0xf1ece2,0x2e6fb3]),pk(SK),pk(HA))};
    var rally=COURTS.map(function(){var a=npc(),b=npc();b.rotation.y=Math.PI;sc.add(a);sc.add(b);
      var bl=new THREE.Mesh(new THREE.SphereGeometry(BR*1.4,10,8),lam(0xd9f24a));bl.castShadow=true;sc.add(bl);return {a:a,b:b,ball:bl,u:Math.random(),dir:Math.random()<.5?1:-1,x0:0,x1:0,ax:0,bx:0,sa:-1,sb:-1,ra:0,rb:0}});
    var walk=[];for(var wi=0;wi<12;wi++){var wp=npc();sc.add(wp);var sp=spot();walk.push({m:wp,x:sp[0],z:sp[1],tx:sp[0],tz:sp[1],wait:Math.random()*3,run:0,h:0})}
    return {sun:sun,root:root,ball:ball,ghosts:ghosts,sh:bsh,mark:mark,me:me,ai:ai,gMe:gauge(root),gAi:gauge(root),box:box,rally:rally,walk:walk,water:wa}}
  /* endroits où les promeneurs vont : la place, l'allée, les côtés */
  function spot(){var r=Math.random();if(r<.5){var a=Math.random()*Math.PI*2,d=10+Math.random()*7;return [PLAZA.x+Math.cos(a)*d,PLAZA.z+Math.sin(a)*d]}if(r<.8)return [rnd()*120,33];return [(Math.random()<.5?-30:30)+rnd()*3,-40+Math.random()*68]}
  function push(x,z,rad){WORLD.box.forEach(function(b){var cx=cl(x,b[0],b[2]),cz=cl(z,b[1],b[3]),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d<rad){if(d<1e-4){dx=0;dz=1;d=1e-4}x=cx+dx/d*rad;z=cz+dz/d*rad}});return [cl(x,-105,105),cl(z,-125,82)]}
  function inHall(x,z){return x>HALL.x0&&x<HALL.x1&&z>HALL.z0&&z<HALL.z1}

  /* ---------- match ---------- */
  function pl(x,z){return {x:x,z:z,sw:0,swDir:1,run:0,mx:0,mz:0,ch:0,pw:.5,serve:0}}
  function newMatch(lvl,duo){var D=DIF[lvl]||DIF.moyen;var ai=pl(-1,-HL);ai.tx=0;ai.tz=-HL;ai.react=0;
    S={duo:!!duo,D:D,lvl:lvl,pts:[0,0],games:[0,0],server:0,state:'serve',t:0,ball:{x:0,y:1,z:0,vx:0,vy:0,vz:0},last:-1,bounces:0,side:1,netHit:false,me:pl(1,HL+.7),ai:ai,msg:'',serveBall:false,landX:null,ended:false,rally:0,GW:W.parc?3:4,fault:0,again:false,svx:1,court:W.court};MD=false;placeServe()}
  function fresh(C){newMatch(C.mode,C.mode==='duel')}
  function placeServe(){var tot=S.pts[0]+S.pts[1],right=tot%2===0,sv=S.server;S.state='serve';S.t=0;S.last=-1;S.bounces=0;S.netHit=false;S.serveBall=false;S.rally=0;
    if(S.again){S.again=false;S.fault=1}else S.fault=0;
    var sx=right?1.4*K:-1.4*K;/* côté droit vu par chaque serveur */
    if(sv===0){S.me.x=sx;S.me.z=HL+.5;S.ai.x=-sx*1.6;S.ai.z=-HL-.3}else{S.ai.x=-sx;S.ai.z=-HL-.5;S.me.x=sx*1.6;S.me.z=HL+.3}
    S.me.sw=S.ai.sw=0;S.me.serve=S.ai.serve=0;
    var p=sv===0?S.me:S.ai;S.ball.x=p.x+(sv===0?.35:-.35);S.ball.y=1.1;S.ball.z=p.z+(sv===0?-.3:.3);S.ball.vx=S.ball.vy=S.ball.vz=0}
  /* en ligne à deux : J1 = l'hôte (côté proche), J2 = l'invité (côté du fond) */
  function foeName(){return W.parc&&S.foe?S.foe:'ordi'}
  function nm(i){if(S.duo){var p=PP.net.players[i];return p?p.name:'J'+(i+1)}return i===0?'toi':W.parc&&S.foe?S.foe:'l\'ordi'}
  function scoreText(){var a=S.pts[0],b=S.pts[1];if(a>=3&&b>=3){if(a===b)return 'Égalité';return 'Avantage '+(S.duo?nm(a>b?0:1):(a>b?'toi':foeName()))}return PTS[Math.min(a,3)]+' – '+PTS[Math.min(b,3)]}
  function point(C,w,why){if(S.state==='point')return;S.state='point';S.t=0;if(S.duo)why=why.replace(/L'ordi n'a pas pu la reprendre/,nm(1)+' n\'a pas pu la reprendre').replace(/Deux rebonds : trop tard/,nm(0)+' : deux rebonds').replace(/L'ordi/g,nm(1));else if(W.parc&&S.foe)why=why.replace(/L'ordi/g,S.foe);S.msg=why;S.pts[w]++;sfx.play(w===0?'pickup':'hurt');var a=S.pts[0],b=S.pts[1];
    if((a>=4||b>=4)&&Math.abs(a-b)>=2){S.games[w]++;S.pts=[0,0];S.server=1-S.server;var g=S.games;C.pop(S.duo?'JEU '+nm(w).toUpperCase():w===0?'JEU POUR TOI':'JEU '+foeName().toUpperCase(),w===0?'#3fe09a':'#e2361b','46px');
      if((g[w]>=S.GW&&g[w]-g[1-w]>=2)||g[w]>=S.GW+2){S.ended=true;setTimeout(function(){endMatch(C,w)},1300)}}
    else C.pop(S.duo?'Point '+nm(w):w===0?'Point !':'Point '+foeName(),w===0?'#3fe09a':'#e2361b','40px')}
  /* faute de service : 1re faute = deuxième balle, 2e faute = point */
  function serveFault(C){if(S.fault){point(C,1-S.last,'Double faute');return}S.state='point';S.t=0;S.again=true;S.msg='Faute de service : deuxième balle';sfx.play('tick');C.pop('Faute','#f3c623','40px')}
  function reward(lvl){for(var i=0;i<FOES.length;i++)if(FOES[i][0]===lvl)return FOES[i][2];return 0}
  function endMatch(C,w){if(!S)return;var g=S.games;
    if(W.parc&&!S.duo){if(W.mode!=='match')return;if(w===0){sfx.play('win');C.win();var k='w-'+S.lvl;PP.store('tennis-'+k,(PP.store('tennis-'+k)|0)+1);C.pop('VICTOIRE '+g[0]+'–'+g[1],'#3fe09a','56px');earn(reward(S.lvl),'victoire au tennis contre '+S.foe)}else{sfx.play('lose');C.pop('DÉFAITE '+g[0]+'–'+g[1],'#e2361b','56px')}
      setTimeout(function(){if(W.mode==='match'&&S&&S.ended)backToWorld()},2600);return}
    C.stop();if(S.duo||C.mode==='online'){sfx.play('win');C.over(w===0?'J1 gagne !':'J2 gagne !','Set : <b>'+g[0]+' – '+g[1]+'</b>','Revanche');return}if(w===0){C.win();sfx.play('win');var k2='w-'+C.mode;PP.store('tennis-'+k2,(PP.store('tennis-'+k2)|0)+1);earn(reward(C.mode),'victoire au tennis')}else sfx.play('lose');
    C.over(w===0?'Victoire !':'Défaite…','Set : <b>'+g[0]+' – '+g[1]+'</b> ('+S.D.name+')<br>Victoires en '+S.D.name.toLowerCase()+' : <b>'+(PP.store('tennis-w-'+C.mode)|0)+'</b>','Rejouer')}

  /* tir : vitesse pour que la balle tombe en (tx,tz) après T secondes, en passant le filet */
  function shot(b,tx,tz,T){for(var k=0;k<14;k++){var vx=(tx-b.x)/T,vz=(tz-b.z)/T,vy=(0-b.y+.5*G*T*T)/T,t0=(0-b.z)/vz;if(t0>0&&t0<T){var yn=b.y+vy*t0-.5*G*t0*t0;if(yn<NET+.25){T+=.08;continue}}b.vx=vx;b.vy=vy;b.vz=vz;return}b.vx=(tx-b.x)/T;b.vz=(tz-b.z)/T;b.vy=(0-b.y+.5*G*T*T)/T}
  function predict(sideSign){/* où la balle sera frappable (après le rebond) du côté sideSign */var b={x:S.ball.x,y:S.ball.y,z:S.ball.z,vx:S.ball.vx,vy:S.ball.vy,vz:S.ball.vz},bo=S.bounces,dt=1/60;
    for(var i=0;i<300;i++){b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<BR){b.y=BR;b.vy=-b.vy*.72;b.vx*=.9;b.vz*=.9;bo++}if(bo>=1&&b.z*sideSign>0&&b.vy<0&&b.y<1.2)return b;if(Math.abs(b.z)>HL+4)return b}return b}
  /* coup d'un joueur humain : p = son perso, s = +1 (côté proche, tape vers -z) ou -1 (côté du fond), dir = touches tenues.
     pw (0,15 → 1) : plus c'est fort, plus c'est long et rapide ; au-delà de RED (zone rouge) la balle part souvent dehors. */
  function humanShot(b,p,s,dir){var pw=cl(p.pw||.5,.1,1),over=Math.max(0,pw-RED)/(1-RED),late=cl((b.z-p.z)*s/1.2,0,1),tx,tz,T;
    if(S.serveBall){tx=-S.svx*2.3*K+rnd()*(.7+over*2.6);tz=-s*(SL*(.5+.38*pw)+rnd()*(.5+over*3));T=(1.02-.3*pw)*TK;return shot(b,tx,tz,T)}
    var lat=dir.L?-1:dir.R?1:0;tx=lat?lat*s*3.1*K:cl(-p.x*.4,-2*K,2*K)+rnd()*1.6*K;
    var f=dir.D?.36:.42+.48*pw+(dir.U?.05:0);tz=-s*f*HL;T=(dir.D?1.5:1.5-.62*pw)*TK;
    tx+=rnd()*(.5+late*2.2+pw*.5+over*3.2);tz+=rnd()*(.8+late*1.5+over*4.5);shot(b,tx,tz,T)}
  function hit(C,who){var b=S.ball,D=S.D;S.last=who;S.bounces=0;S.netHit=false;S.rally++;sfx.play('hit');
    if(who===0){var k=C.keys;humanShot(b,S.me,1,{L:k.ArrowLeft||k.KeyA,R:k.ArrowRight||k.KeyD,U:k.ArrowUp||k.KeyW,D:k.ArrowDown||k.KeyS})}
    else if(S.duo){var gi=CC.inp&&CC.inp[1]||{};humanShot(b,S.ai,-1,{L:gi.L,R:gi.R,U:gi.U,D:gi.D})}
    else{var A=D.aim*K,ax=(Math.random()*2-1)*A;if(D.name==='Difficile'&&Math.random()<.6)ax=S.me.x>0?-A:A;var az=(6+Math.random()*4)*K,aT=(1.05+Math.random()*.3-(D.name==='Difficile'?.12:0))*TK;
      if(Math.random()<D.out){if(Math.random()<.5)ax=Math.sign(ax||1)*(HW+.6+Math.random());else az=HL+.8+Math.random()*1.5}
      if(S.serveBall){ax=-S.svx*2.1*K;az=SL*.72;aT=.9*TK}shot(b,ax,az,aT)}
    if(S.state==='serve'){S.state='play'}S.serveBall=false}
  function serve(C,who,pw){var p=who===0?S.me:S.ai;p.pw=pw;p.sw=SW;p.serve=1;p.ch=0;S.svx=p.x>=0?1:-1;S.serveBall=true;S.ball.x=p.x+(who===0?.3:-.3);S.ball.z=p.z+(who===0?-.2:.2);S.ball.y=2.6;hit(C,who);S.serveBall=true;S.state='play'}
  /* frappe tenue : on charge tant que la touche est tenue, on frappe en la lâchant */
  function held(C,who){var k=C.keys;return who===0?!!(k.Space||k.Enter||k.KeyJ||MD):!!k.KeyP}
  function towards(p,b,sgn){/* coup droit (1) ou revers (-1), vu par le joueur */return ((b.x-p.x)*sgn>=0)?1:-1}
  function charge(C,who,dt){var p=who===0?S.me:S.ai;
    if(held(C,who)){if(p.ch>0)p.ch=Math.min(1,p.ch+dt/CHT);else if(p.sw<=0&&S.state!=='point')p.ch=.15;return}
    if(p.ch>0){var pw=p.ch;p.ch=0;if(S.state==='serve'&&S.server===who&&S.t>.4){serve(C,who,pw);return}if(p.sw<=0){p.sw=SW;p.pw=pw;p.serve=0;p.swDir=towards(p,S.ball,who===0?1:-1)}}}
  function matchStep(C,dt){var k=C.keys,b=S.ball,me=S.me,ai=S.ai,D=S.D;S.t+=dt;
      /* moi */
      var mx=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),mz=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0);
      if(S.state!=='serve'||S.server!==0){var L=Math.hypot(mx,mz)||1;me.x=cl(me.x+mx/L*RUN*dt,-7*K,7*K);me.z=cl(me.z+mz/L*RUN*dt,1.2,15.5*K);me.mx=mx/L;me.mz=mz/L;me.run=mx||mz?me.run+dt*13:me.run}
      else{me.x=cl(me.x+mx*3*dt,me.x>0?.3:-4*K,me.x>0?4*K:-.3);me.mx=mx*.4;me.mz=0;if(mx)me.run+=dt*8}
      if(me.sw>0)me.sw-=dt;
      charge(C,0,dt);
      var near=function(p){var dx=b.x-p.x,dz=b.z-p.z;return Math.hypot(dx,dz)<D.reach&&b.y<2.6&&b.y>.05};
      if(S.state==='play'&&S.last!==0&&b.z>0&&!(S.serveBall&&S.bounces<1)&&near(me)){if(me.sw>.06||D.auto){if(D.auto&&me.sw<=0){me.pw=me.ch>0?me.ch:.55;me.ch=0;me.sw=SW;me.serve=0}me.swDir=towards(me,b,1);hit(C,0)}}
      if(S.state==='serve'&&S.server===0){S.ball.x=me.x+.3;S.ball.z=me.z-.3;S.ball.y=me.ch>0?1.2+me.ch*1.7:1.1+Math.abs(Math.sin(S.t*3))*.5}
      if(S.duo){/* J2 en ligne */var gi=C.inp&&C.inp[1]||{},gx=(gi.R?1:0)-(gi.L?1:0),gz=(gi.D?1:0)-(gi.U?1:0);
        if(S.state!=='serve'||S.server!==1){var L2=Math.hypot(gx,gz)||1;ai.x=cl(ai.x-gx/L2*RUN*dt,-7*K,7*K);ai.z=cl(ai.z-gz/L2*RUN*dt,-15.5*K,-1.2);ai.mx=-gx/L2;ai.mz=-gz/L2;ai.run=gx||gz?ai.run+dt*13:ai.run}
        else{ai.x=cl(ai.x-gx*3*dt,ai.x>0?.3:-4*K,ai.x>0?4*K:-.3);ai.mx=-gx*.4;ai.mz=0;if(gx)ai.run+=dt*8}
        if(ai.sw>0)ai.sw-=dt;
        charge(C,1,dt);
        if(S.state==='serve'&&S.server===1){S.ball.x=ai.x-.3;S.ball.z=ai.z+.3;S.ball.y=ai.ch>0?1.2+ai.ch*1.7:1.1+Math.abs(Math.sin(S.t*3))*.5}
        if(S.state==='play'&&S.last!==1&&b.z<0&&!(S.serveBall&&S.bounces<1)&&near(ai)&&ai.sw>.06){ai.swDir=towards(ai,b,-1);hit(C,1)}}
      else{
      /* service de l'ordi : il arme puis frappe */
      if(S.state==='serve'&&S.server===1){S.ball.x=ai.x-.3;S.ball.z=ai.z+.3;if(S.t>.5){ai.ch=Math.min(1,(S.t-.5)/.7);S.ball.y=1.2+ai.ch*1.7}else S.ball.y=1.1+Math.abs(Math.sin(S.t*3))*.5;if(S.t>1.25)serve(C,1,.7)}
      /* l'ordi */
      if(S.state==='play'){if(S.last===0){ai.react-=dt;if(ai.react<=0){var p=predict(-1);ai.tx=cl(p.x+(b.x<ai.x?.3:-.3),-7*K,7*K);ai.tz=cl(p.z-.4,-15*K,-1.5);ai.react=.25}}else{ai.tx=0;ai.tz=-HL}}
      else if(S.state==='point'){ai.tx=0;ai.tz=-HL}
      if(S.state!=='serve'){var ddx=ai.tx-ai.x,ddz=ai.tz-ai.z,dl=Math.hypot(ddx,ddz),st=Math.min(dl,D.sp*dt);if(dl>.05){ai.x+=ddx/dl*st;ai.z+=ddz/dl*st;var f=st/(D.sp*dt||1);ai.mx=ddx/dl*f;ai.mz=ddz/dl*f;ai.run+=dt*13*f}else{ai.mx=ai.mz=0}}
      if(ai.sw>0)ai.sw-=dt;
      /* il arme son coup quand la balle approche */
      if(S.state==='play'&&S.last===0&&ai.sw<=0){var dB=Math.hypot(b.x-ai.x,b.z-ai.z);ai.ch=dB<D.reach*3.2?Math.min(1,ai.ch+dt*2.4):0}else if(S.state!=='serve')ai.ch=0;
      if(S.state==='play'&&S.last===0&&b.z<0&&!(S.serveBall&&S.bounces<1)&&near(ai)&&S.bounces<2){if(ai.decided==null)ai.decided=Math.random()>=D.miss;if(ai.decided){ai.sw=SW;ai.serve=0;ai.pw=.45+Math.random()*.4+(D.name==='Difficile'?.1:0);ai.ch=0;ai.swDir=towards(ai,b,-1);hit(C,1)}}
      if(S.last===1)ai.decided=null;}
      /* balle */
      if(S.state==='play'||S.state==='point'){var pz=b.z;b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
        /* filet */
        if(S.state==='play'&&!S.netHit&&((pz>0)!==(b.z>0))&&b.y<NET+BR&&Math.abs(b.x)<6.4*K){S.netHit=true;b.z=pz>0?.12:-.12;b.vz=-b.vz*.15;b.vx*=.3;b.vy=Math.min(b.vy,.5);sfx.play('tick');S.netBy=S.last}
        if(b.y<BR){b.y=BR;if(Math.abs(b.vy)>.6)sfx.play('tick');b.vy=-b.vy*.72;b.vx*=.88;b.vz*=.88;
          if(S.state==='play'){var side=b.z>0?0:1;S.bounces++;
            if(S.netHit){if(S.serveBall)serveFault(C);else point(C,1-S.netBy,S.netBy===0?'Dans le filet':'L\'ordi a mis la balle dans le filet')}
            else if(S.bounces===1){var inX=Math.abs(b.x)<=HW+.03,inZ=Math.abs(b.z)<=HL+.03;S.landX={x:b.x,z:b.z};
              if(side===S.last){point(C,1-S.last,'Faute')}
              else if(S.serveBall&&(Math.abs(b.z)>SL+.05||b.x*S.svx>.05||!inX))serveFault(C);
              else if(!inX||!inZ){point(C,1-S.last,S.last===0?'Out !':'Out ! L\'ordi a tapé dehors')}
              else S.serveBall=false}
            else if(S.bounces>=2){point(C,side===0?1:0,side===0?'Deux rebonds : trop tard':'L\'ordi n\'a pas pu la reprendre')}}}
        if(S.state==='play'&&(Math.abs(b.z)>22*K||Math.abs(b.x)>14*K)){if(S.bounces>=1&&!S.netHit)point(C,S.last,S.last===0?'Imparable !':'Trop tard');else point(C,1-S.last,'Dehors')}}
      if(S.state==='point'&&S.t>1.5&&!S.ended)placeServe();
      var them=S.duo?'J2':W.parc&&S.foe?S.foe:'Ordi';
      C.hud('<span>'+(S.duo?'J1':'Toi')+' <b>'+S.games[0]+'</b> jeux</span><span><b>'+scoreText()+'</b></span><span>'+them+' <b>'+S.games[1]+'</b> jeux</span><span>'+(S.state==='serve'?(S.fault?'2e balle · ':'')+(S.duo?'Service de '+(S.server===0?'J1':'J2')+' (maintiens puis lâche)':S.server===0?'À toi de servir : maintiens Espace puis lâche':'Service '+them):S.state==='point'?S.msg:'Échange '+S.rally)+(W.parc?' · Échap : quitter':'')+'</span>')}

  /* ---------- parc : balade, défis, boutique ---------- */
  function resetWorld(){W.mode='world';W.p={x:0,y:0,z:34,h:0,vy:0,run:0,mv:0,jl:0};W.cy=0;W.cp=.3;S=null;closeUI()}
  function backToWorld(){var c=COURTS[W.court];W.mode='world';W.p.x=c.x;W.p.z=c.z+(c.indoor?24:28.5);W.p.y=0;W.p.vy=0;W.p.h=0;W.cy=0;S=null;MD=false}
  function startParcMatch(C,ci,fi){var f=FOES[fi];W.court=ci;W.mode='match';W.mcam=0;newMatch(f[0],false);S.foe=f[1];closeUI();hint(null);C.pop(f[1]+' · '+DIF[f[0]].name,'#f3c623','44px')}
  function nearWhat(){var P=W.p;if(Math.hypot(P.x-SHOP.x,P.z-SHOP.z)<5.5)return {t:'shop'};for(var i=0;i<COURTS.length;i++){var c=COURTS[i];if(Math.abs(P.x-c.x)<12.8&&Math.abs(P.z-c.z)<(c.indoor?29:29.5))return {t:'court',c:i}}return null}
  function css(){if(document.getElementById('tns-css'))return;var s=document.createElement('style');s.id='tns-css';s.textContent=
    '.tns-hint{position:absolute;left:50%;bottom:5%;transform:translateX(-50%);background:rgba(20,18,16,.86);color:#f1ece2;font:600 14px/1.35 monospace;padding:8px 14px;border:2px solid #f3c623;pointer-events:none;z-index:5;white-space:nowrap}'+
    '.tns-ui{position:absolute;inset:0;background:rgba(20,18,16,.92);color:#f1ece2;z-index:7;overflow:auto;padding:16px 20px;font:500 14px/1.4 monospace}'+
    '.tns-ui h3{font:400 30px/1 Anton,Impact,sans-serif;margin:0 0 6px;color:#f3c623;letter-spacing:.02em}.tns-ui h4{margin:14px 0 6px;font:400 20px Anton,Impact,sans-serif;color:#f1ece2}'+
    '.tns-x{position:absolute;right:14px;top:12px;background:#e2361b;color:#fff;border:0;font:700 13px monospace;padding:6px 10px;cursor:pointer}'+
    '.tns-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.tns-it{background:#24211e;border:2px solid #3a3630;padding:8px;display:flex;flex-direction:column;gap:5px}.tns-it.on{border-color:#3fe09a}'+
    '.tns-sw{height:34px;border:2px solid #141210}.tns-it b{font-size:13px}.tns-it i{font-style:normal;font-size:11px;opacity:.75}.tns-it button,.tns-foe button{background:#f3c623;border:0;color:#141210;font:700 13px monospace;padding:6px;cursor:pointer}.tns-it button:disabled{opacity:.45;cursor:default}'+
    '.tns-foe{display:flex;flex-direction:column;gap:10px;max-width:440px;margin:24px auto}.tns-foe button{font-size:16px;padding:12px;text-align:left}.tns-foe small{display:block;font-weight:500;font-size:12px;margin-top:3px}';document.head.appendChild(s)}
  function hint(t){if(!CC)return;var st=CC.cv.parentNode,h=st.querySelector('.tns-hint');if(!t){if(h)h.hidden=true;return}if(!h){css();h=document.createElement('div');h.className='tns-hint';st.appendChild(h)}if(h.textContent!==t)h.textContent=t;h.hidden=false}
  function closeUI(){if(UI){UI.remove();UI=null}W.ui=null}
  function openUI(html){closeUI();css();try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}var d=document.createElement('div');d.className='tns-ui';d.innerHTML='<button type="button" class="tns-x" data-x="1">Fermer (Échap)</button>'+html;CC.cv.parentNode.appendChild(d);UI=d;CC.keys={};MD=false;
    d.addEventListener('pointerdown',function(e){e.stopPropagation()});
    d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x){closeUI();return}if(b.dataset.foe!=null){startParcMatch(CC,W.ui.c,+b.dataset.foe);return}if(b.dataset.buy){buy(b.dataset.buy);return}if(b.dataset.eq)equip(b.dataset.eq)});return d}
  function openFoes(ci){var c=COURTS[ci];openUI('<div class="tns-foe"><h3>'+c.n+'</h3><div>Choisis ton adversaire (touches 1, 2, 3). Un set en 3 jeux gagnants.</div>'+FOES.map(function(f,i){return '<button type="button" data-foe="'+i+'">'+(i+1)+' · '+f[1]+' — '+DIF[f[0]].name+'<small>Victoire : +'+f[2]+' zgegcoins · battu '+(PP.store('tennis-w-'+f[0])|0)+' fois</small></button>'}).join('')+'</div>');W.ui={t:'foe',c:ci}}
  function hex(c){return '#'+('00000'+c.toString(16)).slice(-6)}
  function openShop(){var o=shop(),c=coins();var item=function(kind,it){var id=kind+'-'+it.id,own=it.id==='base'||o.o.indexOf(id)>=0,eq=(kind==='r'?o.r:o.b)===it.id,p=PRICE[it.r]||0;
      var sw=kind==='r'?'background:linear-gradient(90deg,'+hex(it.f)+' 60%,'+hex(it.s)+' 60%)':it.rb?'background:linear-gradient(90deg,#e2361b,#f3c623,#3fe09a,#3fa9ff,#b565ff)':'background:'+hex(it.c);
      return '<div class="tns-it'+(eq?' on':'')+'"><div class="tns-sw" style="'+sw+'"></div><b>'+it.n+'</b><i>'+(it.r?RAR[it.r]+' · '+p+' zgeg':'De base')+(it.tr?' · traînée':'')+(it.em?' · brille':'')+'</i>'+(eq?'<button type="button" disabled>Équipée</button>':own?'<button type="button" data-eq="'+id+'">Équiper</button>':'<button type="button" data-buy="'+id+'"'+(c<p?' disabled':'')+'>'+(c<p?'Il faut '+p+' zgeg':'Acheter · '+p+' zgeg')+'</button>')+'</div>'};
    openUI('<h3>Boutique du parc</h3><div>Tu as <b>'+c.toLocaleString('fr-FR')+'</b> zgegcoins. Gagne des matchs dans le parc pour en avoir plus. Tes achats sont gardés pour les prochaines parties.</div><h4>Raquettes</h4><div class="tns-g">'+RACKETS.map(function(r){return item('r',r)}).join('')+'</div><h4>Balles</h4><div class="tns-g">'+BALLS.map(function(b){return item('b',b)}).join('')+'</div>');W.ui={t:'shop'}}
  function buy(id){var kind=id[0],it=byId(kind==='r'?RACKETS:BALLS,id.slice(2)),p=PRICE[it.r]||0,c=coins(),o=shop();if(o.o.indexOf(id)>=0)return;if(c<p){PP.toast('Pas assez de zgegcoins ('+c+' / '+p+')','warn');return}
    PP.store('zg',c-p);if(PP.zg)PP.zg.refresh();o.o.push(id);if(kind==='r')o.r=it.id;else o.b=it.id;saveShop(o);applySkins();PP.toast(it.n+' : achetée et équipée (−'+p+' zgegcoins)','ok');sfx.play('win');openShop()}
  function equip(id){var o=shop(),kind=id[0];if(kind==='r')o.r=id.slice(2);else o.b=id.slice(2);saveShop(o);applySkins();sfx.play('pickup');openShop()}
  function applySkins(){if(!WORLD)return;var o=shop(),mine=CC&&CC.mode==='online'&&!PP.net.isHost?WORLD.ai:WORLD.me,other=mine===WORLD.me?WORLD.ai:WORLD.me;skinRacket(mine,o.r);skinRacket(other,'base');W.bs=byId(BALLS,o.b);WORLD.ball.material.color.setHex(W.bs.c);WORLD.ball.material.emissive.setHex(W.bs.em||0x2a3300);WORLD.ghosts.forEach(function(g){g.material.color.setHex(W.bs.c)})}
  function interact(C){if(W.mode!=='world'||W.ui)return;var n=W.near;if(!n)return;if(n.t==='shop')openShop();else openFoes(n.c)}
  function worldStep(C,dt){var k=C.keys,P=W.p;
    if(!W.ui){var f=(k.ArrowUp||k.KeyW?1:0)-(k.ArrowDown||k.KeyS?1:0),s=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),L=Math.hypot(f,s),run=k.ShiftLeft||k.ShiftRight,sp=run?10.5:5.6;
      var cy=W.cy,fx=-Math.sin(cy),fz=-Math.cos(cy),rx=Math.cos(cy),rz=-Math.sin(cy),vx=0,vz=0;
      if(L){vx=(fx*f+rx*s)/L*sp;vz=(fz*f+rz*s)/L*sp;P.h=angLerp(P.h,Math.atan2(-vx,-vz),1-Math.exp(-dt*12));if(performance.now()-W.look>1800&&f>=0)W.cy=angLerp(W.cy,P.h,dt*1.2)}
      var q=push(P.x+vx*dt,P.z+vz*dt,.42);P.x=q[0];P.z=q[1];P.mv=L?(run?1:.62):0;P.run+=dt*(L?sp*1.55:0);
      if(k.Space&&P.y<=0&&!P.jl){P.vy=6.2;P.jl=1;sfx.play('tick')}if(!k.Space)P.jl=0;}
    else P.mv=0;
    P.vy-=18*dt;P.y=Math.max(0,P.y+P.vy*dt);if(P.y<=0)P.vy=0;
    W.near=nearWhat();var c=coins();
    hint(W.ui?null:W.near?(W.near.t==='shop'?'E (ou clic) : ouvrir la boutique':'E (ou clic) : défier un joueur · '+COURTS[W.near.c].n):null);
    C.hud('<span>Parc de tennis</span><span><b>'+c.toLocaleString('fr-FR')+'</b> zgegcoins</span><span>'+(W.near?(W.near.t==='shop'?'Boutique':COURTS[W.near.c].n):inHall(P.x,P.z)?'Salle couverte':'Balade')+'</span><span>Victoires : <b>'+((PP.store('tennis-w-facile')|0)+(PP.store('tennis-w-moyen')|0)+(PP.store('tennis-w-difficile')|0))+'</b></span>')}
  /* les joueurs qui s'entraînent et les promeneurs */
  function lifeStep(dt,t){var w=WORLD;
    w.rally.forEach(function(r,i){var c=COURTS[i],busy=W.mode==='match'&&(S?S.court:W.court)===i;r.a.visible=r.b.visible=r.ball.visible=!busy;if(busy)return;
      r.u+=dt/1.55;if(r.u>=1){r.u=0;r.dir=-r.dir;r.x0=r.x1;r.x1=rnd()*2*2.8*K}
      var zh=r.dir<0?HL-1:-(HL-1),zr=-zh,u=r.u,bx=r.x0+(r.x1-r.x0)*u,bz=zh+(zr-zh)*u,by=u<.7?(1-u/.7)*1.0+2.2*Math.sin(Math.PI*u/.7):.1+Math.sin((u-.7)/.3*Math.PI/2);
      r.ball.position.set(c.x+bx,Math.max(BR,by),c.z+bz);
      /* le receveur va vers la balle, l'autre se recentre */
      var ra=r.dir>0?r.x1:0,rb=r.dir<0?r.x1:0,ma=cl(ra-r.ax,-1,1),mb=cl(rb-r.bx,-1,1);r.ax+=ma*dt*6;r.bx+=mb*dt*6;r.ra+=Math.abs(ma)>.1?dt*12:0;r.rb+=Math.abs(mb)>.1?dt*12:0;
      if(r.dir>0&&u>.82&&r.sa<0)r.sa=0;if(r.dir<0&&u>.82&&r.sb<0)r.sb=0;
      [[r.a,HL-.5,1,r.ax,ma,'sa','ra'],[r.b,-(HL-.5),-1,r.bx,mb,'sb','rb']].forEach(function(o){var m=o[0];m.position.set(c.x+o[3]-.4*o[2],0,c.z+o[1]);if(r[o[5]]>=0){r[o[5]]+=dt/SW;if(r[o[5]]>1)r[o[5]]=-1}
        animPerson(m,{lx:o[4]*o[2],lz:0,mv:Math.min(1,Math.abs(o[4])),run:r[o[6]],sw:r[o[5]]>=0?r[o[5]]:-1,pw:.6,d:((bx-o[3])*o[2]>=0)?1:-1,t:t,idle:Math.abs(o[4])<.1})})});
    w.walk.forEach(function(p){var dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);if(d<.3){p.wait-=dt;if(p.wait<=0){var s=spot();p.tx=s[0];p.tz=s[1];p.wait=2+Math.random()*5}animPerson(p.m,{t:t})}
      else{var sp=1.5,ox=p.x,oz=p.z;p.x+=dx/d*sp*dt;p.z+=dz/d*sp*dt;var q=push(p.x,p.z,.35);p.x=q[0];p.z=q[1];if(Math.hypot(p.x-ox,p.z-oz)<sp*dt*.3){p.stuck=(p.stuck||0)+dt;if(p.stuck>1.5){var s2=spot();p.tx=s2[0];p.tz=s2[1];p.stuck=0}}p.h=angLerp(p.h,Math.atan2(-dx,-dz),Math.min(1,dt*6));p.run+=dt*4.2;animPerson(p.m,{lz:1,mv:.35,run:p.run,t:t})}
      p.m.position.set(p.x,0,p.z);p.m.rotation.y=p.h});
    w.water.material.opacity=.78+Math.sin(t*2)*.06}
  function onLook(e){if(PP.cur()!=='tennis'||!CC||document.pointerLockElement!==CC.cv)return;look(e.movementX||0,e.movementY||0)}
  function look(dx,dy){W.look=performance.now();if(W.mode==='world'){W.cy-=dx*.0028;W.cp=cl(W.cp+dy*.0022,-.15,1.15)}else W.mcam=cl(W.mcam-dx*.002,-.8,.8)}
  var DESK=matchMedia('(hover:hover) and (pointer:fine)').matches,LAST=null;

  PP.arcade({id:'tennis',three:true,
    setup:function(C){CC=C;PP.ag.three(C);if(!WORLD){WORLD=buildWorld(C);C.cam.fov=58;C.cam.near=.3;C.cam.far=420;C.cam.updateProjectionMatrix();document.addEventListener('mousemove',onLook)}
      W.parc=C.mode==='parc';closeUI();hint(null);
      if(W.parc)resetWorld();else{W.mode='match';W.court=0;W.mcam=0;fresh(C)}applySkins();this.draw(C,0);
      if(W.parc){C.keysText('<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches se déplacer · <kbd>Maj</kbd> sprint · <kbd>Espace</kbd> sauter · souris : tourner la caméra (clic pour la capturer) · <kbd>E</kbd> défier un joueur / boutique · en match : <b>maintiens</b> <kbd>Espace</kbd> pour charger, <b>lâche</b> pour frapper, <kbd>Échap</kbd> abandonner');
        C.over('Parc de tennis','Balade-toi dans le parc : <b>4 courts</b> (central, terre battue, gazon, salle couverte), des joueurs qui s\'entraînent et une <b>boutique</b> de raquettes et de balles.<br>Approche-toi d\'un court et appuie sur <b>E</b> pour défier Léo, Inès ou Max. Chaque victoire rapporte des zgegcoins.<br>En match, <b>maintiens</b> Espace pour charger ta frappe et <b>lâche</b> quand la balle arrive.','Entrer dans le parc')}
      else{C.keysText('<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> se déplacer · <b>maintiens</b> <kbd>Espace</kbd> (ou le clic) pour charger la frappe, <b>lâche</b> pour frapper / servir · zone rouge de la jauge = très fort mais risqué · la direction tenue en lâchant : côté = vers la ligne, avant = plus long, arrière = amorti');
        C.over('Tennis · '+S.D.name,'Un set contre l\'ordi sur le court central : le premier à <b>4 jeux</b> (avec 2 d\'écart) gagne.<br><b>Maintiens</b> Espace pour charger ta frappe (jauge au-dessus de ta tête) et <b>lâche</b> quand la balle arrive. Plus c\'est chargé, plus c\'est long et rapide ; dans la zone rouge, ça part souvent dehors.'+(S.D.auto?'<br>En Facile, ton perso frappe tout seul : tu peux quand même charger pour taper plus fort.':'')+'<br>Pour te balader, choisir ton court et passer à la boutique : mode <b>Parc</b>.<br>Victoires : <b>'+(PP.store('tennis-w-'+C.mode)|0)+'</b>','Jouer')}},
    start:function(C){if(W.parc)resetWorld();else{W.mode='match';fresh(C)}applySkins()},
    close:function(){closeUI();hint(null)},
    duo:{j1:{U:['KeyW','KeyZ','ArrowUp'],D:['KeyS','ArrowDown'],L:['KeyA','KeyQ','ArrowLeft'],R:['KeyD','ArrowRight'],F:['Space']},j2:{F:['KeyP']},sides:['côté proche','côté du fond'],get:function(){return S},set:function(s){S=s}},duoSolo:'moyen',
    key:function(C,code,down){if(!down||!W.parc)return;
      if(W.ui){if(code==='Escape'){closeUI();return}if(W.ui.t==='foe'&&/^(Digit|Numpad)[123]$/.test(code))startParcMatch(C,W.ui.c,+code.slice(-1)-1);return}
      if(W.mode==='world'&&code==='KeyE')interact(C);
      else if(W.mode==='match'&&code==='Escape'&&S&&!S.ended){C.pop('Match abandonné','#e2361b','40px');backToWorld()}},
    mouse:function(C,t,x,y){if(C.duo&&!PP.net.isHost)return;
      if(W.mode==='world'){if(!C.running||W.ui){MD=false;return}
        if(t==='down'){if(W.near){interact(C);return}if(DESK&&document.pointerLockElement!==C.cv){try{var r=C.cv.requestPointerLock();if(r&&r.catch)r.catch(function(){})}catch(er){}}MD=true;LAST=[x,y]}
        else if(t==='up'){MD=false;LAST=null}
        else if(t==='move'&&MD&&LAST&&document.pointerLockElement!==C.cv){look((x-LAST[0])*1.6,(y-LAST[1])*1.6);LAST=[x,y]}return}
      if(t==='down'&&C.running)MD=true;else if(t==='up')MD=false},
    step:function(C,dt){if(W.mode==='world')worldStep(C,dt);else if(S){hint(null);matchStep(C,dt)}},
    draw:function(C){if(!WORLD)return;var w=WORLD,t=performance.now()/1000,ci=W.mode==='match'?(S&&S.court!=null?S.court:W.court):0,c=COURTS[ci],ox=W.mode==='match'?c.x:0,oz=W.mode==='match'?c.z:0,focus;
      lifeStep(Math.min(.05,t-(W.lt||t)),t);W.lt=t;w.root.position.set(ox,0,oz);
      if(W.mode==='world'){var P=W.p;w.me.position.set(P.x,P.y,P.z);w.me.rotation.y=P.h;w.ai.visible=false;w.ball.visible=w.sh.visible=false;w.mark.material.opacity=0;w.gMe.g.visible=w.gAi.g.visible=false;w.ghosts.forEach(function(g){g.material.opacity=0});
        animPerson(w.me,{lz:1,mv:P.mv,run:P.run,t:t,air:P.y>.05?1:0});
        var d=5.4,cp=W.cp,tx=P.x,ty=P.y+1.55,tz=P.z,cx=tx+Math.sin(W.cy)*Math.cos(cp)*d,cz=tz+Math.cos(W.cy)*Math.cos(cp)*d,cy2=ty+Math.sin(cp)*d+.2,ih=inHall(P.x,P.z);
        if(ih){cx=cl(cx,HALL.x0+.6,HALL.x1-.6);cz=cl(cz,HALL.z0+.6,HALL.z1-.6);cy2=Math.min(cy2,9.5)}
        C.cam.position.set(cx,Math.max(.4,cy2),cz);C.cam.lookAt(tx,ty,tz);focus=[P.x,P.z]}
      else{if(!S){C.R.render(C.scene,C.cam);return}var b=S.ball;w.ai.visible=true;w.ball.visible=w.sh.visible=true;w.me.rotation.y=0;
        w.ball.position.set(b.x,b.y,b.z);w.sh.position.set(b.x,.065,b.z);var hs=cl(1-b.y/6,.3,1);w.sh.scale.setScalar(hs);w.sh.material.opacity=.38*hs;
        if(W.bs&&W.bs.rb)w.ball.material.color.setHSL((t*.6)%1,.85,.55);
        /* traînée de la balle (balles épiques / légendaires) */var hist=W.hist||(W.hist=[]);hist.unshift([b.x,b.y,b.z]);if(hist.length>16)hist.length=16;w.ghosts.forEach(function(g,i){var h=hist[i*2+2];if(!h||!(W.bs&&W.bs.tr)||S.state==='serve'){g.material.opacity=0;return}g.position.set(h[0],h[1],h[2]);g.material.opacity=.42*(1-i/7);if(W.bs.rb)g.material.color.setHSL((t*.6+i*.08)%1,.85,.6)});
        if(S.landX){w.mark.position.set(S.landX.x,.07,S.landX.z);w.mark.material.opacity=Math.max(0,w.mark.material.opacity-.01)}if(S.landX&&S.landX.fresh!==1){S.landX.fresh=1;w.mark.material.opacity=.9}
        [[w.me,S.me,1,w.gMe,true],[w.ai,S.ai,-1,w.gAi,S.duo]].forEach(function(o){var m=o[0],p=o[1],sg=o[2];m.position.set(p.x,0,p.z);
          var lx=(p.mx||0)*sg,lz=-(p.mz||0)*sg,mv=Math.min(1,Math.hypot(lx,lz)),wind=p.ch>0?Math.min(1,p.ch):0,sw=p.sw>0?cl(1-p.sw/SW,0,1):-1,serving=S.state==='serve'&&S.server===(sg>0?0:1),d=sw>=0?(p.swDir||1):towards(p,b,sg);
          animPerson(m,{lx:lx,lz:lz,mv:mv,run:p.run||0,wind:wind,sw:sw,pw:p.pw||.5,srv:p.serve,serving:serving,d:d,t:t,idle:mv<.1&&S.state==='play'});
          var gg=o[3],gv=o[4]&&(p.ch>0||(sw>=0&&sw<.6));gg.g.visible=!!gv;if(gv){var val=p.ch>0?p.ch:(p.pw||.5);gg.g.position.set(p.x,2.45,p.z);gg.g.quaternion.copy(C.cam.quaternion);gg.fill.scale.x=Math.max(.01,val);
            var col=gg.fill.material.color;if(val>RED)col.setHex(Math.sin(t*30)>0?0xe2361b:0xff6a4a);else col.setRGB(.95-.7*val/RED,.78+.1*val/RED,.14+.46*val/RED)}});
        if(performance.now()-W.look>1500)W.mcam*=.96;var guest=C.duo&&!PP.net.isHost,pp=guest?S.ai:S.me,sgn=guest?-1:1,a=W.mcam,cxm=pp.x*.45,dd=7.6;
        var ex=cxm+Math.sin(a)*dd*sgn,ez=pp.z+Math.cos(a)*dd*sgn;if(c.indoor){ex=cl(ex,HALL.x0-c.x+.6,HALL.x1-c.x-.6);ez=cl(ez,HALL.z0-c.z+.6,HALL.z1-c.z-.6)}
        C.cam.position.set(ox+ex,6.3,oz+ez);C.cam.lookAt(ox+cxm*.4,0,oz-1.5*sgn);focus=[ox+pp.x*.5,oz]}
      w.sun.position.set(focus[0]-14,34,focus[1]+10);w.sun.target.position.set(focus[0],0,focus[1]-8);
      C.R.render(C.scene,C.cam)}});
  /* boutique centrale (shop.js) : même sauvegarde PP.text('tennis-shop') */
  PP.tennisShop={rackets:RACKETS,balls:BALLS,price:PRICE,rar:RAR};
})();

/* Pixel Pause — Foot 2v2 : 3D (three.js), 1 à 4 joueurs sur un clavier, bleus contre rouges, 2 minutes
   v10 : - joueurs avec jambes et bras animés (course, frappe, tir armé, chute après un tacle)
         - ballon plus lisible : ballon noir et blanc, rond jaune au sol, flèche de direction, traînée quand il va vite
         - tir : maintenir la touche = jauge de puissance, appui court = passe vers le coéquipier, flèche de visée au sol
         - conduite de balle : le ballon reste devant toi quand tu cours ; il se prend au choc avec le porteur (tacle)
         - 5 caméras (Paramètres ou touche C) ; « Derrière mon joueur » oriente les touches vers le but adverse
         - crampons de la boutique (foot-skins.js), visibles par tout le salon
   v10.1 : le ballon reste collé aux pieds du porteur (holder) ; touche de tir et touche de passe séparées (E, M, U, + ; bouton PASSE sur mobile) */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var $=PP.$,sfx=PP.sfx,net=PP.net,mp=PP.mp,cv=$('foot-cv'),remote={},guestRaf=0,state=null,sendT=0,SET=PP.settings||window.PP_settings||{};
  var FW=30,FH=18,GW=8,DUR=120,CHARGE=.9;
  var renderer,scene,camera,ball,players=[],keys={},humans=1,running=false,raf=0,last=0,ready=false,time,score,pause=0,msgT=0,msgTxt='',msgEl=null;
  var KEYMAP={z:'1U',w:'1U',s:'1D',q:'1L',a:'1L',d:'1R',' ':'1X',e:'1P',ArrowUp:'2U',ArrowDown:'2D',ArrowLeft:'2L',ArrowRight:'2R',Enter:'2X',m:'2P',i:'3U',k:'3D',j:'3L',l:'3R',o:'3X',u:'3P','8':'4U','5':'4D','4':'4L','6':'4R','0':'4X','+':'4P'};
  var TEAM=[0,1,0,1],NAMES=['J1','J2','J3','J4'],TCOL=[0x3fa9ff,0xff4d6d];
  var CAMS=[['tv','Télé'],['proche','Télé rapprochée'],['derriere','Derrière mon joueur'],['haut','Vue du dessus'],['cote','Bord du terrain']];
  PP.footCams=CAMS;
  var lastTouch=null,holder=null,shake=0,SH=[],fx3={};

  /* ---------- terrain, ballon ---------- */
  function fieldTexture(){
    var c=document.createElement('canvas');c.width=600;c.height=360;var g=c.getContext('2d');
    g.fillStyle='#1f7a3a';g.fillRect(0,0,600,360);g.fillStyle='#237f3f';for(var i=0;i<10;i++)if(i%2)g.fillRect(i*60,0,60,360);
    g.strokeStyle='#e8f5e9';g.lineWidth=4;g.strokeRect(10,10,580,340);g.beginPath();g.moveTo(300,10);g.lineTo(300,350);g.stroke();g.beginPath();g.arc(300,180,50,0,7);g.stroke();
    g.strokeRect(10,100,90,160);g.strokeRect(500,100,90,160);
    var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
  }
  /* ballon blanc à taches noires : on voit bien qu'il tourne et dans quel sens */
  function ballTexture(){var c=document.createElement('canvas');c.width=256;c.height=128;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,128);g.fillStyle='#141210';
    [[0,64],[64,64],[128,64],[192,64],[256,64],[32,22],[96,22],[160,22],[224,22],[32,106],[96,106],[160,106],[224,106]].forEach(function(p){g.beginPath();for(var k=0;k<5;k++){var a=k*Math.PI*2/5-Math.PI/2;g.lineTo(p[0]+Math.cos(a)*13,p[1]+Math.sin(a)*(p[1]===64?13:9))}g.fill()});
    g.fillRect(0,0,256,7);g.fillRect(0,121,256,7);return new THREE.CanvasTexture(c)}
  /* flèche plate posée au sol, pointe vers +z, longueur réglée par setArrow */
  function mkArrow(col,op){var g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false});
    var sh=new THREE.Mesh(new THREE.PlaneGeometry(.2,1),m);sh.rotation.x=-Math.PI/2;sh.position.z=.5;var shaft=new THREE.Group();shaft.add(sh);g.add(shaft);
    var tri=new THREE.Shape();tri.moveTo(-.38,0);tri.lineTo(.38,0);tri.lineTo(0,.55);tri.closePath();var hd=new THREE.Mesh(new THREE.ShapeGeometry(tri),m);hd.rotation.x=Math.PI/2;var head=new THREE.Group();head.add(hd);g.add(head);
    g.position.y=.04;g.userData={shaft:shaft,head:head,mat:m,op:op};g.renderOrder=3;scene.add(g);return g}
  function setArrow(a,x,z,dx,dz,start,len,op,w){if(len<=.05||op<=0){a.visible=false;return}a.visible=true;var d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;a.position.set(x+dx*start,.04,z+dz*start);a.rotation.y=Math.atan2(dx,dz);
    a.userData.shaft.scale.set(w||1,1,len);a.userData.head.position.z=len;a.userData.head.scale.setScalar(w||1);a.userData.mat.opacity=op}
  function init(){
    if(ready)return true;
    if(!window.THREE){PP.toast('La 3D (three.js) n\'a pas pu se charger','warn');return false}
    renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});renderer.setSize(cv.width,cv.height,false);renderer.shadowMap.enabled=true;
    scene=new THREE.Scene();scene.background=new THREE.Color(0x0b0d12);scene.fog=new THREE.Fog(0x0b0d12,45,90);
    camera=new THREE.PerspectiveCamera(46,cv.width/cv.height,.1,140);camera.position.set(0,17,18);camera.lookAt(0,-1,0);
    scene.add(new THREE.HemisphereLight(0xbfd4ff,0x203020,.9));
    var sun=new THREE.DirectionalLight(0xffffff,1.1);sun.position.set(10,24,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-20;sun.shadow.camera.right=20;sun.shadow.camera.top=16;sun.shadow.camera.bottom=-16;scene.add(sun);
    var field=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new THREE.MeshStandardMaterial({map:fieldTexture(),roughness:.9}));field.rotation.x=-Math.PI/2;field.receiveShadow=true;scene.add(field);
    var out=new THREE.Mesh(new THREE.PlaneGeometry(90,70),new THREE.MeshStandardMaterial({color:0x173d24}));out.rotation.x=-Math.PI/2;out.position.y=-.02;scene.add(out);
    [-1,1].forEach(function(s){
      var gm=new THREE.MeshStandardMaterial({color:0xffffff});
      var post=new THREE.CylinderGeometry(.1,.1,2.2,8),bar=new THREE.CylinderGeometry(.1,.1,GW,8);
      [-GW/2,GW/2].forEach(function(z){var p=new THREE.Mesh(post,gm);p.position.set(s*FW/2,1.1,z);scene.add(p)});
      var b=new THREE.Mesh(bar,gm);b.rotation.x=Math.PI/2;b.position.set(s*FW/2,2.2,0);scene.add(b);
      var nt=new THREE.Mesh(new THREE.BoxGeometry(1.6,2.2,GW),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.18,wireframe:true}));nt.position.set(s*(FW/2+.8),1.1,0);scene.add(nt);
    });
    ball=new THREE.Mesh(new THREE.SphereGeometry(.5,24,16),new THREE.MeshStandardMaterial({map:ballTexture(),roughness:.4}));ball.castShadow=true;scene.add(ball);
    /* repères du ballon : rond au sol (même quand il vole), flèche de direction, traînée */
    fx3.ring=new THREE.Mesh(new THREE.RingGeometry(.66,.86,32),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.95,side:THREE.DoubleSide,depthWrite:false}));fx3.ring.rotation.x=-Math.PI/2;fx3.ring.position.y=.035;scene.add(fx3.ring);
    fx3.dot=new THREE.Mesh(new THREE.CircleGeometry(.5,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35,depthWrite:false}));fx3.dot.rotation.x=-Math.PI/2;fx3.dot.position.y=.03;scene.add(fx3.dot);
    fx3.dir=mkArrow(0xffd23f,.95);
    fx3.trail=[];var tg=new THREE.SphereGeometry(.32,10,8);for(var i=0;i<14;i++){var tm=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));tm.visible=false;scene.add(tm);fx3.trail.push(tm)}
    fx3.hist=[];fx3.burst=[];fx3.spark=[];
    ready=true;return true;
  }

  /* ---------- joueurs : corps, bras et jambes animés, crampons de la boutique ---------- */
  function std(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r||.6})}
  function part(par,geo,mat,x,y,z){var m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.castShadow=true;par.add(m);return m}
  var PG=null;function pgeo(){return PG||(PG={torso:new THREE.CapsuleGeometry(.36,.36,4,12),hips:new THREE.BoxGeometry(.66,.3,.4),head:new THREE.SphereGeometry(.3,16,12),hair:new THREE.SphereGeometry(.31,16,10,0,Math.PI*2,0,Math.PI/2),
    arm:new THREE.CylinderGeometry(.095,.085,.62,8),hand:new THREE.SphereGeometry(.105,8,6),sleeve:new THREE.SphereGeometry(.15,10,8),leg:new THREE.CylinderGeometry(.12,.11,.52,8),sock:new THREE.CylinderGeometry(.125,.12,.34,8),num:new THREE.CircleGeometry(.17,14)})}
  function mkPlayer(i,bot){
    var G=pgeo(),g=new THREE.Group(),col=TCOL[TEAM[i]],body=new THREE.Group();g.add(body);
    var shirt=std(col,.55),skin=std(0xf2d2b6,.7),shorts=std(TEAM[i]?0xf4f1ea:0x141210,.7);
    var torso=part(body,G.torso,shirt,0,1.36,0);torso.scale.set(1.08,1,.62);
    part(body,G.hips,shorts,0,1.0,0);
    var nb=part(body,G.num,new THREE.MeshBasicMaterial({color:0xffffff}),0,1.42,-.25);nb.rotation.y=Math.PI;
    part(body,G.head,skin,0,2.0,0);part(body,G.hair,std(bot?0x333344:0x0b0d12,.8),0,2.04,-.02);
    function limb(x,y){var p=new THREE.Group();p.position.set(x,y,0);body.add(p);return p}
    var aL=limb(.47,1.6),aR=limb(-.47,1.6);[aL,aR].forEach(function(a){part(a,G.sleeve,shirt,0,-.04,0);part(a,G.arm,skin,0,-.33,0);part(a,G.hand,skin,0,-.66,0)});
    var lL=limb(.19,.98),lR=limb(-.19,.98),sL=new THREE.Group(),sR=new THREE.Group();
    [[lL,sL],[lR,sR]].forEach(function(l){part(l[0],G.leg,skin,0,-.3,0);part(l[0],G.sock,shirt,0,-.66,0);l[1].position.set(0,-.84,.06);l[0].add(l[1])});
    var nm=bot?'Bot':(mp.on()&&net.players[i]?net.players[i].name:NAMES[i]),me=i===meIdx();
    g.add(tagSprite(me?'TOI':nm,col,me));
    var u=g.userData;u.body=body;u.aL=aL;u.aR=aR;u.lL=lL;u.lR=lR;u.sL=sL;u.sR=sR;
    if(me){var ar=new THREE.Mesh(new THREE.ConeGeometry(.42,.75,4),new THREE.MeshBasicMaterial({color:0xffd23f}));ar.rotation.x=Math.PI;ar.position.y=4.05;g.add(ar);u.arrow=ar;
      var ring=new THREE.Mesh(new THREE.RingGeometry(.75,.95,32),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.9,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring)}
    var aura=new THREE.Mesh(new THREE.RingGeometry(.6,1.1,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));aura.rotation.x=-Math.PI/2;aura.position.y=.05;g.add(aura);u.aura=aura;
    /* jauge de tir au-dessus de la tête */
    var gb=new THREE.Sprite(new THREE.SpriteMaterial({color:0x141210,depthTest:false,transparent:true,opacity:.85}));gb.scale.set(1.7,.24,1);gb.position.y=2.55;gb.renderOrder=6;gb.visible=false;g.add(gb);
    var gf=new THREE.Sprite(new THREE.SpriteMaterial({color:0xffd23f,depthTest:false}));gf.center.set(0,.5);gf.scale.set(.01,.16,1);gf.position.set(-.8,2.55,0);gf.renderOrder=7;gf.visible=false;g.add(gf);u.gb=gb;u.gf=gf;
    scene.add(g);
    var p={i:i,team:TEAM[i],bot:bot,mesh:g,x:0,z:0,vx:0,vz:0,face:0,kick:0,ph:0,ch:0,xh:false,armT:0,rel:0,ka:0,st:0,stealCd:0,own:0,sk:null,sp:0,
      name:bot?'Bot '+NAMES[i]:(mp.on()&&net.players[i]?net.players[i].name:NAMES[i])};
    if(!bot&&(mp.on()?true:i<humans)&&isLocal(i)){p.aim=mkArrow(0xffffff,.75)}
    setShoes(p,bot?'':(SH[i]||''));
    return p;
  }
  function myInput(){var o=mp.localInput(keys);o.P=!!(keys['1P']||keys['2P']);return o}
  function isLocal(i){return mp.on()?i===meIdx():i<humans}
  function setShoes(p,id){id=id||'';if(p.sk===id)return;p.sk=id;var u=p.mesh.userData,S=PP.ftShoes;[u.sL,u.sR].forEach(function(h){while(h.children.length)h.remove(h.children[0]);if(S)h.add(S.shoe(id));else{var m=new THREE.Mesh(new THREE.BoxGeometry(.3,.2,.55),std(0x1a1a1e));h.add(m)}})}
  /* animation : course (jambes et bras opposés), tir armé, frappe, chute après un tacle */
  function animPlayer(p,dt,sp,ch,ka,st){
    var u=p.mesh.userData,amp=Math.min(1,sp/6.5);if(sp>.4)p.ph+=dt*(5+sp*1.5);else p.ph*=.9;
    var s=Math.sin(p.ph)*amp*1.05;
    u.lL.rotation.x=s;u.lR.rotation.x=-s;u.aL.rotation.x=-s*.85;u.aR.rotation.x=s*.85;u.aL.rotation.z=.12;u.aR.rotation.z=-.12;
    u.body.position.y=Math.abs(Math.cos(p.ph))*.1*amp;u.body.rotation.x=.2*amp;u.body.rotation.z=0;
    if(ch>0){u.lR.rotation.x=.95*ch;u.aL.rotation.x=-.7*ch;u.aR.rotation.x=.5*ch;u.aL.rotation.z=.12+.5*ch;u.body.rotation.x=-.08*ch}
    if(ka>0){var t=1-ka/.3;u.lR.rotation.x=-1.6*Math.sin(Math.min(1,t*1.4)*Math.PI*.75)+.2;u.aL.rotation.x=-.9;u.aL.rotation.z=.7;u.aR.rotation.x=.6;u.body.rotation.x=-.12}
    if(st>0){var f=Math.min(1,(.75-st)*8)*Math.min(1,st*5);u.body.rotation.x=-1.15*f;u.body.position.y=0;u.lL.rotation.x=-.5*f;u.lR.rotation.x=-.9*f;u.aL.rotation.z=.12+1.2*f;u.aR.rotation.z=-.12-1.2*f}
    var g=Math.min(1,ch);u.gb.visible=u.gf.visible=ch>0;if(ch>0){u.gf.scale.x=1.6*g;u.gf.material.color.setHex(g<.5?0xffd23f:g<.85?0xff8a1e:0xff2a2a)}
    if(PP.ftShoes&&PP.ftShoes.trail(p.sk)&&sp>2.5){p.sparkT=(p.sparkT||0)-dt;if(p.sparkT<=0){p.sparkT=.035;spark(p.x-Math.sin(p.face)*.3,p.z-Math.cos(p.face)*.3)}}
  }
  /* étincelles des crampons mythiques */
  var SPC=[0xff4fb4,0x8c40f2,0xff8c1f];
  function spark(x,z){var o=fx3.spark.filter(function(q){return q.t<=0})[0];if(!o){if(fx3.spark.length>60)return;o={m:new THREE.Mesh(new THREE.OctahedronGeometry(.11),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}))};scene.add(o.m);fx3.spark.push(o)}
    o.t=.55;o.m.visible=true;o.m.material.color.setHex(SPC[Math.floor(Math.random()*3)]);o.m.position.set(x+(Math.random()-.5)*.4,.15+Math.random()*.3,z+(Math.random()-.5)*.4);o.vy=1+Math.random()*1.2}
  function burst(x,z,col){var o=fx3.burst.filter(function(q){return q.t<=0})[0];if(!o){o={m:new THREE.Mesh(new THREE.RingGeometry(.5,.75,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide,depthWrite:false}))};o.m.rotation.x=-Math.PI/2;scene.add(o.m);fx3.burst.push(o)}
    o.t=.45;o.m.visible=true;o.m.material.color.setHex(col||0xffffff);o.m.position.set(x,.08,z)}
  function fxTick(dt){fx3.spark.forEach(function(o){if(o.t<=0)return;o.t-=dt;o.m.position.y+=o.vy*dt;o.m.rotation.y+=dt*6;o.m.material.opacity=Math.max(0,o.t/.55);o.m.scale.setScalar(.6+o.t);if(o.t<=0)o.m.visible=false});
    fx3.burst.forEach(function(o){if(o.t<=0)return;o.t-=dt;var k=1-o.t/.45;o.m.scale.setScalar(1+k*3);o.m.material.opacity=Math.max(0,1-k);if(o.t<=0)o.m.visible=false});
    if(PP.ftShoes)PP.ftShoes.tick(performance.now()/1000)}

  /* qui suis-je : flèche jaune + anneau sous les pieds + « TOI » au-dessus de la tête */
  function meIdx(){return mp.on()?net.slot(net.me.id):(humans===1?0:-1)}
  function tagSprite(txt,col,me){var c=document.createElement('canvas');c.width=256;c.height=64;var x=c.getContext('2d');x.fillStyle=me?'#ffd23f':'rgba(20,18,16,.85)';x.fillRect(0,8,256,48);x.fillStyle='#'+new THREE.Color(col).getHexString();x.fillRect(0,8,12,48);x.font='700 30px "IBM Plex Mono", monospace';x.fillStyle=me?'#141210':'#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(String(txt).slice(0,12),134,33);
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));sp.scale.set(me?3.4:2.8,me?.85:.7,1);sp.position.y=3.2;sp.renderOrder=5;return sp}

  /* ---------- caméras ---------- */
  function camMode(){var m=SET.footCam;if(!CAMS.some(function(c){return c[0]===m}))m='tv';if(m==='derriere'&&!players[meIdx()])m='tv';return m}
  /* « haut » de l'écran au sol : sert à tourner les touches quand la caméra est derrière le joueur */
  function camFwd(team){return camMode()==='derriere'?[team?-1:1,0]:[0,-1]}
  function dirFromKeys(inp,team){var f=(inp.U?1:0)-(inp.D?1:0),r=(inp.R?1:0)-(inp.L?1:0),F=camFwd(team);return [f*F[0]-r*F[1],f*F[1]+r*F[0]]}
  var camLook=null,camFov=46;
  function camUpdate(dt,bx,bz){
    var m=camMode(),me=players[meIdx()],px,py,pz,lx,ly,lz,fov=46;
    if(m==='proche'){px=bx*.8;py=9.5;pz=bz*.5+11.5;lx=bx*.8;ly=0;lz=bz*.6}
    else if(m==='haut'){px=0;py=27;pz=4.5;lx=0;ly=0;lz=.6}
    else if(m==='cote'){px=bx*.7;py=4.4;pz=FH/2+7;lx=bx*.75;ly=1;lz=bz*.3;fov=52}
    else if(m==='derriere'&&me){var s=me.team?-1:1;px=me.x-s*8.5;py=6.2;pz=me.z*.85;lx=me.x+s*6;ly=0;lz=me.z*.85+(bz-me.z)*.25;fov=58}
    else{px=bx*.35;py=16;pz=17.5;lx=bx*.35;ly=-1;lz=bz*.3}
    var k=dt>0?1-Math.exp(-dt*(m==='derriere'?5:3)):1;
    camera.position.x+=(px-camera.position.x)*k;camera.position.y+=(py-camera.position.y)*k;camera.position.z+=(pz-camera.position.z)*k;
    if(!camLook)camLook=new THREE.Vector3(lx,ly,lz);camLook.x+=(lx-camLook.x)*k;camLook.y+=(ly-camLook.y)*k;camLook.z+=(lz-camLook.z)*k;
    if(Math.abs(camFov-fov)>.05){camFov+=(fov-camFov)*k;camera.fov=camFov;camera.updateProjectionMatrix()}
    if(shake>0){shake-=dt;camera.position.x+=(Math.random()-.5)*shake*1.2;camera.position.y+=(Math.random()-.5)*shake*1.2}
    camera.lookAt(camLook);
  }
  function camName(m){var c=CAMS.filter(function(x){return x[0]===m})[0];return c?c[1]:'Télé'}
  function cycleCam(){var i=CAMS.map(function(c){return c[0]}).indexOf(SET.footCam||'tv'),n=CAMS[(i+1)%CAMS.length][0];if(n==='derriere'&&meIdx()<0)n=CAMS[(i+2)%CAMS.length][0];PP.setSetting('footCam',n);say('Caméra : '+camName(n),1.2);camBtn();sfx.play('ui')}
  function camBtn(){var b=$('foot-cam');if(b)b.textContent='Caméra : '+camName(camMode())+' · C pour changer'}

  /* ---------- repères du ballon ---------- */
  function ballFx(dt,x,y,z,vx,vz){
    var spd=Math.hypot(vx,vz),h=Math.max(0,y-.5);
    fx3.ring.position.set(x,.035,z);fx3.ring.scale.setScalar(1+h*.12);fx3.dot.position.set(x,.03,z);fx3.dot.scale.setScalar(Math.max(.4,1-h*.12));
    setArrow(fx3.dir,x,z,vx,vz,.95,Math.min(4.5,spd*.2),spd>1.5?Math.min(.95,(spd-1.5)*.25):0,1.3);
    fx3.hist.unshift([x,y,z]);if(fx3.hist.length>28)fx3.hist.length=28;
    fx3.trail.forEach(function(m,i){var p=fx3.hist[i*2+1];if(!p||spd<7){m.visible=false;return}m.visible=true;m.position.set(p[0],p[1],p[2]);var k=1-i/fx3.trail.length;m.scale.setScalar(k);m.material.opacity=Math.min(.55,(spd-7)*.06)*k});
    ball.position.set(x,y,z);ball.rotation.x+=vz*dt*2;ball.rotation.z-=vx*dt*2;
  }
  /* flèche de visée : là où partira le ballon si tu frappes (plus longue quand tu charges) */
  function aimDir(p,b){var fx=Math.sin(p.face),fz=Math.cos(p.face),gx=(p.team===0?FW/2+1:-FW/2-1)-b.x,gz=Math.max(-GW/2+1,Math.min(GW/2-1,b.z*.3))-b.z,gl=Math.hypot(gx,gz)||1;gx/=gl;gz/=gl;
    if(fx*gx+fz*gz>.2){var as=p.bot?.45:.35;fx=fx*(1-as)+gx*as;fz=fz*(1-as)+gz*as;var fl=Math.hypot(fx,fz);fx/=fl;fz/=fl}return [fx,fz]}
  function aimFx(p,bx,bz){if(!p.aim)return;var d=holder===p?0:Math.hypot(bx-p.x,bz-p.z);if(d>3.2||p.st>0||pause>0){p.aim.visible=false;return}var a=aimDir(p,{x:bx,z:bz});
    setArrow(p.aim,bx,bz,a[0],a[1],.8,1.4+p.ch*4.5,Math.min(.85,(3.2-d)*.6),.9);p.aim.userData.mat.color.setHex(p.ch>0?0xffd23f:0xffffff)}

  /* ---------- bonus du terrain ---------- */
  var BT=[null,{n:'Turbo',c:0xffd23f},{n:'Super frappe',c:0xff5a2a},{n:'Géant',c:0x9b5cff}],boosts=[],boostT=6;
  function boostMesh(t){var g=new THREE.Group(),c=BT[t].c;var base=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.08,24),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.45}));base.position.y=.05;g.add(base);
    var gem=new THREE.Mesh(t===1?new THREE.OctahedronGeometry(.38):t===2?new THREE.IcosahedronGeometry(.36):new THREE.BoxGeometry(.5,.5,.5),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.7,roughness:.3}));gem.position.y=.9;g.add(gem);g.userData.gem=gem;scene.add(g);return g}
  function clearBoosts(){boosts.forEach(function(o){scene.remove(o.m)});boosts=[]}
  function syncBoosts(list){while(boosts.length>list.length)scene.remove(boosts.pop().m);list.forEach(function(a,i){var o=boosts[i];if(!o||o.t!==a[2]){if(o)scene.remove(o.m);o=boosts[i]={t:a[2],m:boostMesh(a[2])}}o.x=a[0];o.z=a[1];o.m.position.set(a[0],0,a[1])})}
  function animBoosts(){var t=Date.now()/1000;boosts.forEach(function(o,i){var g=o.m.userData.gem;g.rotation.y=t*2+i;g.position.y=.9+Math.sin(t*3+i)*.15});
    players.forEach(function(p){var a=p.mesh.userData.aura,ar=p.mesh.userData.arrow,bt=p.bst||0;if(ar)ar.position.y=4.05+Math.sin(t*5)*.15;if(a){a.material.opacity=bt?.55+Math.sin(t*10)*.2:0;if(bt)a.material.color.setHex(BT[bt].c)}p.mesh.scale.setScalar(bt===3?1.45:1)})}

  function setup(){
    players.forEach(function(p){scene.remove(p.mesh);if(p.aim)scene.remove(p.aim)});players=[];lastTouch=null;holder=null;
    if(!mp.on()){SH=[];SH[0]=PP.ftShoes?PP.ftShoes.equipped():''}else if(net.isHost)SH[meIdx()]=PP.ftShoes?PP.ftShoes.equipped():'';
    for(var i=0;i<(mp.on()?Math.max(2,humans):4);i++)players.push(mkPlayer(i,i>=humans));
    time=DUR;score=[0,0];clearBoosts();boostT=6;kickoff();hud();camBtn();var mi=meIdx();if(players[mi]&&(running||mp.on())){var tx='Tu es '+(players[mi].team?'ROUGE':'BLEU')+' : suis la flèche jaune';if(mp.on())PP.toast(tx,'ok');else say(tx,3)}
  }
  function kickoff(){
    var pos=[[-6,-3],[6,-3],[-6,3],[6,3]];
    players.forEach(function(p,i){p.x=pos[i][0];p.z=pos[i][1];p.vx=p.vz=0;p.face=p.team===0?Math.PI/2:-Math.PI/2;p.st=0;p.ch=0;p.armT=0;p.own=0});
    ball.userData={x:0,z:0,y:.5,vx:0,vz:0,vy:0};pause=1;lastTouch=null;holder=null;fx3.hist=[];
  }
  function say(t,d){msgTxt=t;msgT=d}
  function hud(){$('foot-hud').innerHTML='<span class="p2">Bleus <b>'+score[0]+'</b></span><span>Temps <b>'+PP.fmtTime(time)+'</b></span><span style="color:var(--bad)">Rouges <b>'+score[1]+'</b></span>'}

  /* ---------- frappe : appui court = passe, maintenir = tir puissant ---------- */
  /* coéquipier visé par une passe : celui qui est devant toi, sinon le plus proche */
  function mateFor(p,b){var best=null,bs=-9;players.forEach(function(m){if(m===p||m.team!==p.team)return;var dx=m.x-b.x,dz=m.z-b.z,dl=Math.hypot(dx,dz)||1;var sc=(dx*Math.sin(p.face)+dz*Math.cos(p.face))/dl-dl*.02;if(sc>bs){bs=sc;best=m}});return best}
  function kick(p,b,rel,isPass){
    var a=aimDir(p,b),fx=a[0],fz=a[1],pw,vy,pass=false;
    if(isPass){
      var best=mateFor(p,b);
      if(best){var tx=best.x+best.vx*.35-b.x,tz=best.z+best.vz*.35-b.z,tl=Math.hypot(tx,tz)||1;fx=tx/tl;fz=tz/tl;pw=Math.min(26,9+tl*1.05);vy=tl>12?3:.6;pass=true}
      else{fx=Math.sin(p.face);fz=Math.cos(p.face);pw=14;vy=.6}
    }else{pw=(p.bot?17:16)+rel*(p.bot?10:20);vy=1.2+rel*5.2}
    if(p.bst===2){pw=42;vy=6;p.bst=0;sfx.play('kill');say('SUPER FRAPPE !',1)}else sfx.play(pass?'tick':'shoot');
    b.vx=fx*pw+p.vx*.25;b.vz=fz*pw+p.vz*.25;b.vy=vy;
    if(holder===p)holder=null;b.x=p.x+fx*1.05;b.z=p.z+fz*1.05;p.kick=.35;p.ka=.3;p.armT=0;p.passT=0;p.own=0;lastTouch=p;if(!pass&&rel>.75){shake=Math.max(shake,.12);burst(b.x,b.z,0xffd23f)}
  }
  /* le porteur : dernier à avoir touché le ballon, encore collé à lui */
  function carrier(b){return holder&&!holder.st&&holder.prot<=0?holder:null}
  function tackle(tk,car,nx,nz,b){
    car.st=.75;car.vx=nx*7;car.vz=nz*7;car.own=0;car.ch=0;car.armT=0;car.stealCd=.6;
    tk.stealCd=.9;tk.own=.5;tk.prot=.5;lastTouch=tk;holder=tk;var fx=Math.sin(tk.face),fz=Math.cos(tk.face);b.x=tk.x+fx*1.1;b.z=tk.z+fz*1.1;b.vx=tk.vx*.9+fx*2;b.vz=tk.vz*.9+fz*2;b.vy=0;b.y=.5;
    sfx.play('hit');shake=Math.max(shake,.3);burst((tk.x+car.x)/2,(tk.z+car.z)/2,TCOL[tk.team]);say(tk.name+' : tacle !',1.1);
  }

  function step(dt){
    var b=ball.userData;
    if(pause>0){pause-=dt;if(pause<=0&&time<=0)return end()}
    else{time-=dt;if(time<=0){time=0;say('Fin du match',2);pause=2;return}}
    if(pause<=0){boostT-=dt;if(boostT<=0&&boosts.length<3){boostT=5+Math.random()*4;var bt=1+Math.floor(Math.random()*3),o={t:bt,x:(Math.random()-.5)*(FW-6),z:(Math.random()-.5)*(FH-4)};o.m=boostMesh(bt);o.m.position.set(o.x,0,o.z);boosts.push(o);sfx.play('tick')}}
    players.forEach(function(p){
      p.kick=Math.max(0,p.kick-dt);p.ka=Math.max(0,p.ka-dt);p.st=Math.max(0,p.st-dt);p.stealCd=Math.max(0,p.stealCd-dt);p.own=Math.max(0,p.own-dt);p.armT=Math.max(0,p.armT-dt);p.passT=Math.max(0,(p.passT||0)-dt);p.prot=Math.max(0,(p.prot||0)-dt);
      if(p.bst){p.bstT-=dt;if(p.bstT<=0)p.bst=0}
      for(var bi=boosts.length-1;bi>=0;bi--){var bo=boosts[bi];if(Math.hypot(bo.x-p.x,bo.z-p.z)<(p.bst===3?1.6:1.2)){p.bst=bo.t;p.bstT=bo.t===2?10:6;scene.remove(bo.m);boosts.splice(bi,1);sfx.play('pickup');say(p.name+' : '+BT[bo.t].n+' !',1.5)}}
      var ix=0,iz=0;
      if(p.bot){
        var goalX=p.team===0?FW/2:-FW/2,ownX=-goalX;
        var mates=players.filter(function(o){return o.team===p.team}),db=Math.hypot(b.x-p.x,b.z-p.z);
        var closest=mates.slice().sort(function(a,c){return Math.hypot(b.x-a.x,b.z-a.z)-Math.hypot(b.x-c.x,b.z-c.z)})[0]===p;
        var tx,tz;
        if(holder===p){tx=goalX;tz=Math.max(-3,Math.min(3,p.z*.5));var foe=players.some(function(o){return o.team!==p.team&&Math.hypot(o.x-p.x,o.z-p.z)<2.2});
          if(p.kick<=0&&Math.abs(goalX-p.x)<11){p.rel=.45+Math.random()*.5;p.armT=.1}
          else if(p.kick<=0&&foe&&Math.random()<dt*1.5)p.passT=.1}
        else if(closest){var dirx=goalX-b.x,dirz=0-b.z,dl=Math.hypot(dirx,dirz);dirx/=dl;dirz/=dl;tx=holder&&holder.team!==p.team?holder.x:b.x-dirx*.9;tz=holder&&holder.team!==p.team?holder.z:b.z-dirz*.9}
        else if(holder&&holder.team===p.team){tx=p.x+(goalX-p.x)*.5;tz=p.i<2?-4:4}
        else{tx=ownX*.3+b.x*.7;tz=b.z*.35}
        ix=tx-p.x;iz=tz-p.z;
      }else{
        var inp,mv;
        if(mp.on())inp=p.i===meIdx()?myInput():(remote[p.i]||{});
        else{var k=String(p.i+1);inp={U:keys[k+'U'],D:keys[k+'D'],L:keys[k+'L'],R:keys[k+'R'],X:keys[k+'X'],P:keys[k+'P']}}
        var P=!!inp.P&&!p.st;if(P&&!p.ph0)p.passT=.28;p.ph0=P;
        mv=inp.mx!=null?[+inp.mx||0,+inp.mz||0]:dirFromKeys(inp,p.team);ix=mv[0];iz=mv[1];
        var X=!!inp.X&&!p.st;
        if(X){p.ch=Math.min(1,p.ch+dt/CHARGE)}
        if(!X&&p.xh){p.rel=p.ch;p.armT=.28;p.ch=0}
        if(!X)p.ch=0;
        p.xh=X;
      }
      if(p.st>0){ix=iz=0}
      var len=Math.hypot(ix,iz);if(len>0){ix/=len;iz/=len;p.face=Math.atan2(ix,iz)}
      if(pause<=0){var acc=(p.bst===1?58:40)*(p.ch>0?.7:1);p.vx+=ix*acc*dt;p.vz+=iz*acc*dt}
      var fr=Math.pow(p.st>0?.12:.02,dt);p.vx*=fr;p.vz*=fr;var sp=Math.hypot(p.vx,p.vz),mx=(p.bot?7.2:8)*(p.bst===1?1.5:1)*(p.ch>0?.75:1);if(sp>mx&&!p.st){p.vx*=mx/sp;p.vz*=mx/sp;sp=mx}
      p.x=Math.max(-FW/2-1,Math.min(FW/2+1,p.x+p.vx*dt));p.z=Math.max(-FH/2-1,Math.min(FH/2+1,p.z+p.vz*dt));p.sp=sp;
      // contact balle
      var dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz)||.001,cr=p.bst===3?1.45:1.05,near=(holder===p||d<1.9)&&b.y<1.6&&pause<=0&&p.kick<=0&&!p.st;
      if(near&&p.armT>0)kick(p,b,p.rel,false);
      else if(near&&p.passT>0)kick(p,b,0,true);
      else if(holder!==p&&d<cr+.15&&pause<=0&&!p.st&&b.y<1.3&&p.kick<=0){
        /* le ballon libre (ou lancé par un coéquipier) se colle aux pieds ; celui d'un adversaire se prend au choc avec le porteur */
        if(!holder){holder=p;p.prot=.25;lastTouch=p;p.own=.45;sfx.play('tick')}
        else if(holder.team!==p.team&&holder.prot<=0&&p.stealCd<=0){holder.stealCd=.6;holder=p;p.prot=.5;p.stealCd=.6;lastTouch=p;sfx.play('hit');say(p.name+' : ballon récupéré !',1)}
        else if(holder.team!==p.team){var nx=dx/d,nz=dz/d;p.x-=nx*(cr+.15-d);p.z-=nz*(cr+.15-d)}
      }
      if(holder===p){var fx=Math.sin(p.face),fz=Math.cos(p.face),reach=(p.bst===3?1.25:.88)+Math.abs(Math.sin(p.ph*.5))*.18*Math.min(1,sp/4),kk=1-Math.exp(-dt*20);
        b.x+=(p.x+fx*reach-b.x)*kk;b.z+=(p.z+fz*reach-b.z)*kk;b.vx=p.vx;b.vz=p.vz;b.vy=0;b.y=.5;p.own=.45;
        if(p.st)holder=null}
      p.mesh.position.set(p.x,0,p.z);p.mesh.rotation.y=p.face;
      animPlayer(p,dt,sp,p.ch,p.ka,p.st);
    });
    // collisions joueurs : au choc avec le porteur, l'adversaire prend le ballon
    var car=carrier(b);
    for(var i=0;i<players.length;i++)for(var j=i+1;j<players.length;j++){var a=players[i],c=players[j],dx2=c.x-a.x,dz2=c.z-a.z,d2=Math.hypot(dx2,dz2);var rr=(a.bst===3||c.bst===3)?1.4:1.05;
      if(d2<rr&&d2>0){var nx2=dx2/d2,nz2=dz2/d2,ov=(rr-d2)/2;a.x-=nx2*ov;a.z-=nz2*ov;c.x+=nx2*ov;c.z+=nz2*ov;
        if(car&&a.team!==c.team&&pause<=0&&(car===a||car===c)){var tk=car===a?c:a,sg=car===c?1:-1,cx=nx2*sg,cz=nz2*sg,closing=(tk.vx-car.vx)*cx+(tk.vz-car.vz)*cz;
          if(!tk.st&&tk.stealCd<=0&&closing>1.2){tackle(tk,car,cx,cz,b);car=tk}}}}
    // balle
    if(!holder){var bf=Math.pow(b.y>.6?.6:.45,dt);b.vx*=bf;b.vz*=bf;b.vy-=22*dt;b.y+=b.vy*dt;if(b.y<.5){b.y=.5;b.vy=Math.abs(b.vy)*.4;if(b.vy<.6)b.vy=0}
    b.x+=b.vx*dt;b.z+=b.vz*dt}
    if(Math.abs(b.z)>FH/2-.5){b.z=Math.sign(b.z)*(FH/2-.5);b.vz*=-.7}
    var inGoal=Math.abs(b.z)<GW/2-.3&&b.y<2.1;
    if(Math.abs(b.x)>FW/2-.5){
      if(inGoal&&pause<=0&&Math.abs(b.x)>FW/2+.6){var scorer=b.x>0?0:1;score[scorer]++;say((scorer?'Rouges':'Bleus')+' marquent !',2);holder=null;sfx.play('win');shake=.35;hud();pause=2.2;setTimeout(function(){if(running)kickoff()},1800)}
      else if(!inGoal){b.x=Math.sign(b.x)*(FW/2-.5);b.vx*=-.7}
      if(Math.abs(b.x)>FW/2+1.9){b.x=Math.sign(b.x)*(FW/2+1.9);b.vx*=-.5}
    }
    ballFx(dt,b.x,b.y,b.z,b.vx,b.vz);if(holder)fx3.dir.visible=false;players.forEach(function(p){aimFx(p,b.x,b.z)});fxTick(dt);
    camUpdate(dt,b.x,b.z);
    msgT=Math.max(0,msgT-dt);hud();animBoosts();
    if(mp.on()&&net.isHost){sendT-=dt;if(sendT<=0){sendT=.05;net.broadcast({t:'foot-s',p:players.map(function(q){return [+q.x.toFixed(2),+q.z.toFixed(2),+q.face.toFixed(2),+q.sp.toFixed(1),q.bst||0,+q.ka.toFixed(2),+q.ch.toFixed(2),+q.st.toFixed(2)]}),bo:boosts.map(function(o){return [+o.x.toFixed(1),+o.z.toFixed(1),o.t]}),b:[+b.x.toFixed(2),+b.y.toFixed(2),+b.z.toFixed(2),+b.vx.toFixed(1),+b.vz.toFixed(1)],sc:score,tm:time,m:msgT>0?msgTxt:'',sh:SH,sk:shake>.2?1:0})}}
  }
  function end(){
    running=false;cancelAnimationFrame(raf);
    var t=score[0]===score[1]?'Match nul '+score[0]+' - '+score[1]:(score[0]>score[1]?'Les Bleus gagnent ':'Les Rouges gagnent ')+score[0]+' - '+score[1];
    $('foot-title').textContent=t;$('foot-msg').textContent=humans===1?'Bleus : toi + un bot. Rouges : deux bots.':'Bleus : J1'+(humans>=3?' + J3':' + bot')+' · Rouges : J2'+(humans>=4?' + J4':' + bot');
    $('foot-start').textContent='Rejouer';$('foot-ov').hidden=false;sfx.play(score[0]>score[1]?'win':'lose');if(score[0]>score[1])PP.stat('foot','win');
    if(mp.on()){$('foot-msg').textContent='Bleus : '+players.filter(function(q){return q.team===0}).map(function(q){return q.name}).join(' + ')+' · Rouges : '+players.filter(function(q){return q.team===1}).map(function(q){return q.name}).join(' + ');if(net.isHost)net.broadcast({t:'foot-end',title:$('foot-title').textContent,msg:$('foot-msg').textContent})}
  }
  function overlayText(){
    if(!msgEl){msgEl=document.createElement('div');msgEl.className='stage-msg';cv.parentNode.appendChild(msgEl)}
    msgEl.textContent=msgT>0?msgTxt:'';msgEl.hidden=!(msgT>0);
  }
  function loop(t){var dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(running){step(dt);if(running){renderer.render(scene,camera);overlayText()}raf=requestAnimationFrame(loop)}}
  function start(){if(!init())return;if(mp.on()){humans=Math.min(4,net.players.length);if(net.isHost)net.broadcast({t:'foot-go',n:humans,sh:SH})}running=true;setup();$('foot-ov').hidden=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);sfx.play('go')}
  function guestStart(n,sh){
    if(!init())return;humans=n;SH=sh||[];setup();$('foot-ov').hidden=true;cancelAnimationFrame(guestRaf);var gl0=0;
    (function gl(t){
      if(PP.cur()!=='foot')return;
      var dt=gl0&&t?Math.min(.05,(t-gl0)/1000):.016;gl0=t||0;
      if(state){
        if(state.sh)state.sh.forEach(function(id,i){if(players[i]&&!players[i].bot)setShoes(players[i],id||'')});
        state.p.forEach(function(a,i){var q=players[i];if(!q)return;q.x=a[0];q.z=a[1];q.face=a[2];q.sp=a[3]||0;q.bst=a[4]||0;q.ka=a[5]||0;q.ch=a[6]||0;q.st=a[7]||0;
          q.mesh.position.set(q.x,0,q.z);q.mesh.rotation.y=q.face;animPlayer(q,dt,q.sp,q.ch,q.ka,q.st)});syncBoosts(state.bo||[]);animBoosts();
        var bb=state.b;score=state.sc;time=state.tm;msgTxt=state.m;msgT=state.m?1:0;hud();if(state.sk)shake=Math.max(shake,.25);
        ballFx(dt,bb[0],bb[1],bb[2],bb[3]||0,bb[4]||0);pause=0;var me=players[meIdx()];if(me)aimFx(me,bb[0],bb[2]);
        camUpdate(dt,bb[0],bb[2]);
      }
      fxTick(dt);renderer.render(scene,camera);overlayText();guestRaf=requestAnimationFrame(gl);
    })();
  }
  net.on(function(m,from){
    if(PP.cur()!=='foot')return;
    if(net.isHost){if(m.t==='foot-sh'){var s=net.slot(from);if(s>=0){SH[s]=PP.ftShoes&&PP.ftShoes.get(m.s)?m.s:'';if(players[s]&&!players[s].bot)setShoes(players[s],SH[s])}}return}
    if(m.t==='foot-go'){state=null;guestStart(m.n,m.sh);sendShoes();sfx.play('go')}
    if(m.t==='foot-s')state=m;
    if(m.t==='foot-end'){$('foot-title').textContent=m.title;$('foot-msg').textContent=m.msg;$('foot-start').hidden=true;$('foot-ov').hidden=false}
  });
  function sendShoes(){if(mp.on()&&!net.isHost)net.send({t:'foot-sh',s:PP.ftShoes?PP.ftShoes.equipped():''})}
  if(PP.ftShoes)PP.ftShoes.onChange(function(){var id=PP.ftShoes.equipped(),mi=meIdx();if(!mp.on()||net.isHost){SH[Math.max(0,mi)]=id;if(players[Math.max(0,mi)]&&ready){setShoes(players[Math.max(0,mi)],id);if(!running)renderer.render(scene,camera)}}else sendShoes()});
  mp.hostInputs('foot',remote);
  $('foot-modes').addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(!b)return;humans=+b.dataset.n;$('foot-modes').querySelectorAll('.mode').forEach(function(x){x.classList.toggle('on',x===b)});sfx.play('ui');if(running){running=false;cancelAnimationFrame(raf);$('foot-ov').hidden=false;$('foot-start').textContent='Coup d\'envoi'}});
  keys=PP.held('foot-pad',KEYMAP,function(k,e){if(PP.cur()==='foot'&&(running||mp.on())&&e.preventDefault)e.preventDefault()});
  /* invité : envoie sa direction déjà tournée selon sa caméra, et la touche de tir (maintenue = charge) */
  (function(){var lastS='';setInterval(function(){if(!mp.on()||net.isHost||PP.cur()!=='foot')return;var mi=meIdx(),inp=myInput(),d=dirFromKeys(inp,TEAM[mi]||0),k={mx:d[0],mz:d[1],X:!!inp.X,P:!!inp.P},s=JSON.stringify(k);
    if(s!==lastS){lastS=s;net.send({t:'in',g:'foot',k:k})}},33)})();
  document.addEventListener('keydown',function(e){if(PP.cur()!=='foot'||e.code!=='KeyC'||e.repeat||e.ctrlKey||e.metaKey)return;var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;cycleCam()});
  document.addEventListener('pp-settings',function(){camBtn()});
  var cb=$('foot-cam');if(cb)cb.addEventListener('click',cycleCam);
  $('foot-start').addEventListener('click',start);
  PP._foot=function(){return {holder:holder,players:players,ball:ball,score:score,cam:camMode,step:step,render:function(){renderer.render(scene,camera)}}};
  PP.games.foot={open:function(){if(init()){if(!players.length)setup();camUpdate(0,0,0);renderer.render(scene,camera)}camBtn();$('foot-start').hidden=false;$('foot-title').textContent='Foot 2v2';$('foot-start').textContent='Coup d\'envoi';$('foot-ov').hidden=false;mp.lobby('foot','Foot 2v2');if(PP.ftShoes)PP.ftShoes.addButton()},close:function(){if(running){running=false;cancelAnimationFrame(raf)}cancelAnimationFrame(guestRaf)}};
})();

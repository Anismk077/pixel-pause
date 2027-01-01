/* Pixel Pause — Sumo Arena : 3D (three.js), 1 à 4 joueurs sur un clavier, pousse les autres hors de la plateforme */
(function(){
  'use strict';
  var $=PP.$,sfx=PP.sfx,net=PP.net,mp=PP.mp,cv=$('sumo-cv'),remote={},guestRaf=0,state=null,sendT=0;
  var COLS=[0x3cff6e,0x3fa9ff,0xff5fd2,0xffb02e],CSS=['#3cff6e','#3fa9ff','#ff5fd2','#ffb02e'],NAMES=['J1','J2','J3','J4'];
  var ARENAS=[{n:'Classique',col:0x5b8cff,fr:.08,acc:30,sol:0x78b650,eau:[0x2f9fb0,0xb4f0e4],haut:0x3f95e6,bas:0xffe6cc,tap:['#e3b57c','#fff4dc'],bord:['#e6c070','#d3a650'],roc:0x94806a},{n:'Glace',col:0x7ff3ff,fr:.42,acc:17,sol:0xcfe0ee,eau:[0x1f6f9e,0xbfeaff],haut:0x5aa8e0,bas:0xe2f3ff,tap:['#a9d8ee','#eefaff'],bord:['#ffffff','#c4e6f6'],roc:0xa8d6ee},{n:'Anneau',col:0xffb02e,fr:.08,acc:30,hole:true,sol:0x5c433a,eau:[0xd8400a,0xffd84a],haut:0x3a1c34,bas:0xd8683a,tap:['#6a4a3e','#ffb060'],bord:['#4a342c','#5e4438'],roc:0x4a332c}],arena=ARENAS[0],hole,holeRing,holeR=0,sparks=[],sun,ciel,dessus,colonne,paille,NB=40,foule,LIEUX=[],graine=Math.floor(Math.random()*900);
  var renderer,scene,camera,platform,players=[],keys={},humans=1,running=false,raf=0,last=0,R,roundT,between=0,round=0,ready=false,msgT=0,msgTxt='';
  var KEYMAP={z:'1U',w:'1U',s:'1D',q:'1L',a:'1L',d:'1R',' ':'1X',ArrowUp:'2U',ArrowDown:'2D',ArrowLeft:'2L',ArrowRight:'2R',Enter:'2X',i:'3U',k:'3D',j:'3L',l:'3R',o:'3X','8':'4U','5':'4D','4':'4L','6':'4R','0':'4X'};

  function init(){
    if(ready)return true;
    if(!window.THREE){PP.toast('La 3D (three.js) n\'a pas pu se charger','warn');return false}
    var D3=PP.D3,T=D3.T3;
    renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});renderer.setSize(cv.width,cv.height,false);renderer.shadowMap.enabled=true;
    scene=new THREE.Scene();scene.background=new THREE.Color(0xbfe0f4);scene.fog=new THREE.Fog(0xbfe0f4,45,130);
    camera=new THREE.PerspectiveCamera(48,cv.width/cv.height,.1,300);camera.position.set(0,12.5,17);camera.lookAt(0,-.8,-.5);
    sun=D3.eclaire(renderer,scene,{p:[-9,20,10],s:21,far:60,env:.5,i:2.3});ciel=D3.ciel(scene,{haut:0x4aa0e8,bas:0xffe2c0,soleil:[-8,9,-10]});
    /* le ring : un tapis peint sur une colonne de pierre, bordé de bottes de paille tressées */
    platform=new THREE.Group();scene.add(platform);
    dessus=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,80),[new THREE.MeshStandardMaterial({color:0xb98a58,roughness:.95}),new THREE.MeshStandardMaterial({roughness:.85}),new THREE.MeshBasicMaterial({visible:false})]);dessus.receiveShadow=true;dessus.position.y=-.5;platform.add(dessus);
    var cg=new THREE.CylinderGeometry(.97,.72,7,44,10,true),q=cg.attributes.position,i,ang;for(i=0;i<q.count;i++){ang=Math.atan2(q.getZ(i),q.getX(i));var k=1+.05*Math.sin(ang*7+q.getY(i)*1.3)+.035*Math.sin(ang*13-q.getY(i)*2.1);if(q.getY(i)>3.2)k=1;q.setXYZ(i,q.getX(i)*k,q.getY(i),q.getZ(i)*k)}cg.computeVertexNormals();
    colonne=new THREE.Mesh(cg,new THREE.MeshStandardMaterial({color:0x8a7560,roughness:1,flatShading:true}));colonne.position.y=-4.5;platform.add(colonne);
    paille=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.17,.86,5,12),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),NB);paille.castShadow=paille.receiveShadow=true;paille.frustumCulled=false;scene.add(paille);
    platform.ring=new THREE.Mesh(new THREE.TorusGeometry(1,.05,8,96),new THREE.MeshStandardMaterial({color:0x5b8cff,emissive:0x5b8cff,emissiveIntensity:.5}));platform.ring.rotation.x=Math.PI/2;platform.ring.position.y=.02;scene.add(platform.ring);
    hole=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshBasicMaterial({color:0xff7a1e}));hole.rotation.x=-Math.PI/2;hole.position.y=.012;hole.visible=false;scene.add(hole);
    var hc=document.createElement('canvas');hc.width=hc.height=256;var hg=hc.getContext('2d'),gr=hg.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,'#fff0a0');gr.addColorStop(.35,'#ff9a2a');gr.addColorStop(.75,'#b02a0a');gr.addColorStop(1,'#1c0a08');hg.fillStyle=gr;hg.fillRect(0,0,256,256);hole.material.map=new THREE.CanvasTexture(hc);hole.material.map.colorSpace=THREE.SRGBColorSpace;hole.material.color.setHex(0xffffff);
    holeRing=new THREE.Mesh(new THREE.TorusGeometry(1,.06,8,64),new THREE.MeshStandardMaterial({color:0x3a2018,emissive:0xff4a10,emissiveIntensity:.8}));holeRing.rotation.x=Math.PI/2;holeRing.position.y=.04;holeRing.visible=false;scene.add(holeRing);
    sparks=[];
    /* gradins en bois, le public, les lanternes et le grand portique rouge */
    var l=[],gens=[],r,n,a,bois=['#a8713f','#8f5c30'];
    for(r=0;r<5;r++){n=34+r*4;for(i=0;i<=n;i++){a=Math.PI-.5+(Math.PI+1)*i/n;if(Math.abs(a-Math.PI*1.5)<.2)continue;var R0=14.6+r*1.5,x=Math.cos(a)*R0,z=Math.sin(a)*R0,h=.55+r*.85;
      l.push([new THREE.BoxGeometry(1.5,h,R0*(Math.PI+1)/n*1.02),bois[(i+r)%2],x,-3.4+h/2,z,0,-a,0]);if(i%2||r%2)gens.push([x,-3.4+h,z,Math.atan2(Math.cos(a),Math.sin(a))])}}
    var gra=new THREE.Mesh(D3.colle(l),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,map:null}));gra.receiveShadow=true;scene.add(gra);
    foule=D3.foule(scene,gens,{e:.82,joie:.05});
    var rg='#d8341c',no='#2a1c18',t=new THREE.Mesh(D3.colle([[new THREE.CylinderGeometry(.42,.5,8.4,20),rg,-3.1,0,0],[new THREE.CylinderGeometry(.42,.5,8.4,20),rg,3.1,0,0],[new THREE.CylinderGeometry(.6,.62,.7,20),no,-3.1,-3.3,0],[new THREE.CylinderGeometry(.6,.62,.7,20),no,3.1,-3.3,0],[D3.bloc(8,.55,.5,.06),rg,0,2.4,0],[D3.bloc(9.4,.6,.8,.08),rg,0,4.1,0],[D3.bloc(10.2,.35,1.1,.08),no,0,4.6,0],[D3.bloc(.9,1.3,.3,.06),'#e9c46a',0,3.25,0]]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5}));t.position.set(0,.6,-17.5);t.castShadow=true;scene.add(t);
    var lp=[];for(i=0;i<11;i++){a=Math.PI-.38+(Math.PI+.76)*i/10;if(Math.abs(a-Math.PI*1.5)<.1)continue;lp.push([Math.cos(a)*13.6,Math.sin(a)*13.6])}
    var po=new THREE.InstancedMesh(new THREE.CylinderGeometry(.08,.1,4.4,10),new THREE.MeshStandardMaterial({color:0x3a2a20}),lp.length),la=new THREE.InstancedMesh(new THREE.SphereGeometry(.42,18,14),new THREE.MeshStandardMaterial({color:0xff6a3a,emissive:0xff5a20,emissiveIntensity:.75,roughness:.6}),lp.length),M=new THREE.Matrix4();lp.forEach(function(p,i){po.setMatrixAt(i,M.makeTranslation(p[0],-1.4,p[1]));la.setMatrixAt(i,M.makeScale(1,1.2,1).setPosition(p[0],1.1,p[1]))});scene.add(po,la);
    LIEUX=[lieu(0),null,null];
    ready=true;return true;
  }
  /* un décor par arène : lac et cerisiers, banquise, volcan. Construit au premier passage. */
  function lieu(k){var D3=PP.D3,g=new THREE.Group(),L=ARENAS[k],i;scene.add(g);
    var so=new THREE.Mesh(new THREE.RingGeometry(13.1,120,72,1),D3.matSol(L.sol,k===1?'neige':k===2?'sable':'herbe'));so.rotation.x=-Math.PI/2;so.position.y=-3.4;so.receiveShadow=true;g.add(so);
    var ro=[];for(i=0;i<44;i++){var a=i/44*6.283;ro.push([Math.cos(a)*13.2,Math.sin(a)*13.2,1.5+(i*7%5)*.16,-4.3])}
    D3.plante(g,'rocher',ro).forEach(function(m){if(k){m.material=m.material.clone();m.material.color.setHex(k===1?0xd8f0ff:0x5a4038)}});
    PP.K3.water({scene:g},{y:-5.6,w:60,h:60,c:L.eau[0],l:L.eau[1],far:L.eau[0],fade:90});g.eau=g.children[g.children.length-1].material;
    function cercle(n,r0,r1,g0,e){return D3.seme(n,r0,r1,g0,function(x,z){return z<8||Math.abs(x)>24}).map(function(q){return [q[0],q[1],q[2]*e,-3.45]})}
    if(k===0){D3.plante(g,'arbre',cercle(26,24,50,5,2.1),{teinte:4,loin:1});D3.plante(g,'sapin',cercle(22,34,60,9,2.4),{loin:1});D3.plante(g,'buisson',cercle(26,22.5,40,2,1.5),{loin:1});
      for(i=0;i<9;i++){var nf=new THREE.Mesh(new THREE.CircleGeometry(.55+(i%3)*.16,22,.5,5.7),new THREE.MeshStandardMaterial({color:0x5fa63e,roughness:.7}));var b=i*.72+.2;nf.rotation.x=-Math.PI/2;nf.rotation.z=i;nf.position.set(Math.cos(b)*11.2,-5.52,Math.sin(b)*11.2);g.add(nf)}}
    if(k===1){D3.plante(g,'sapinneige',cercle(40,24,56,5,2.3),{loin:1});for(i=0;i<10;i++){var gl=new THREE.Mesh(new THREE.CylinderGeometry(.8+(i%3)*.3,.7+(i%3)*.3,.4,7),new THREE.MeshStandardMaterial({color:0xf2fbff,roughness:.5,flatShading:true}));var c=i*.64;gl.position.set(Math.cos(c)*11.3,-5.5,Math.sin(c)*11.3);gl.rotation.y=i;g.add(gl)}}
    if(k===2){var rr=cercle(40,23,50,6,2.4);D3.plante(g,'rocher',rr).forEach(function(m){m.material=m.material.clone();m.material.color.setHex(0x54382f)});
      var vg=D3.relief(4);var v=new THREE.Mesh(vg,new THREE.MeshStandardMaterial({color:0x4a302a,roughness:1}));v.scale.set(40,26,40);v.position.set(0,-4,-75);g.add(v)}
    if(k<2)[[-46,-70,38,16],[30,-78,44,20],[70,-50,34,13],[-82,-36,36,14]].forEach(function(m,j){var h=new THREE.Mesh(D3.relief(k?3+j%3:j%3),new THREE.MeshStandardMaterial(k?{vertexColors:true,roughness:1}:{color:j%2?0x7fae62:0x6e9f55,roughness:1}));h.scale.set(m[2],m[3]*(k?1:.6),m[2]);h.position.set(m[0]*1.25,-4,m[1]*1.25);g.add(h)});
    return g}
  /* tapis du ring, dessiné une fois par arène */
  function tapis(k){if(ARENAS[k].map)return ARENAS[k].map;var c=document.createElement('canvas');c.width=c.height=1024;var g=c.getContext('2d'),C=512,r=PP.D3.des(k+4),i,L=ARENAS[k];
    g.fillStyle=L.tap[0];g.fillRect(0,0,1024,1024);for(i=0;i<2600;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.06)':'rgba(60,30,10,.06)';var x=r()*1024,y=r()*1024,q=2+r()*(k===1?60:14);g.fillRect(x,y,q,1.5+r()*2.5)}
    g.strokeStyle=L.tap[1];g.lineWidth=16;g.beginPath();g.arc(C,C,478,0,7);g.stroke();g.lineWidth=6;g.beginPath();g.arc(C,C,448,0,7);g.stroke();
    if(k===0){g.fillStyle='#fff8ea';[-1,1].forEach(function(s){g.fillRect(C+s*62-11,C-80,22,160)});g.strokeStyle='rgba(216,52,28,.75)';g.lineWidth=14;g.beginPath();g.arc(C,C,215,0,7);g.stroke()}
    if(k===1){g.strokeStyle='rgba(120,190,225,.6)';for(i=0;i<16;i++){g.lineWidth=2+r()*3;var a=r()*6.28,d=60+r()*160;g.beginPath();x=C+Math.cos(a)*d;y=C+Math.sin(a)*d;g.moveTo(x,y);for(var j=0;j<6;j++){a+=(r()-.5)*1.1;x+=Math.cos(a)*55;y+=Math.sin(a)*55;g.lineTo(x,y)}g.stroke()}g.strokeStyle='rgba(47,134,224,.55)';g.lineWidth=14;g.beginPath();g.arc(C,C,215,0,7);g.stroke()}
    if(k===2){g.strokeStyle='#ff8a2a';g.shadowColor='#ff5a10';g.shadowBlur=18;for(i=0;i<20;i++){var b=i/20*6.28+r()*.2;g.lineWidth=3+r()*5;g.beginPath();g.moveTo(C+Math.cos(b)*(150+r()*60),C+Math.sin(b)*(150+r()*60));for(j=3;j<8;j++){b+=(r()-.5)*.3;g.lineTo(C+Math.cos(b)*j*58,C+Math.sin(b)*j*58)}g.stroke()}g.shadowBlur=0}
    var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.rotation=Math.PI/2;t.center.set(.5,.5);return L.map=t}
  /* un lutteur : ton perso dans un gros costume gonflable à la couleur du joueur */
  function mkPlayer(i,bot){
    var D3=PP.D3,g=new THREE.Group(),inn=new THREE.Group(),col=COLS[i],hex='#'+new THREE.Color(col).getHexString(),en=mp.on()&&net.players[i],moi=mp.on()?en&&en.id===net.me.id:(!bot&&i===0),
      av=moi?PP.perso.get():Object.assign({},en&&en.av||PP.perso.random(D3.des(i*17+graine)));
    if(!moi){av.back='aucun'}var md=PP.perso.build(av),P=md.userData.parts;inn.add(md);inn.rotation.y=Math.PI;g.add(inn);
    var s=new THREE.Group(),sm=new THREE.MeshStandardMaterial({color:col,roughness:.38}),bm=new THREE.MeshStandardMaterial({color:0xfaf6ec,roughness:.7});s.position.y=.98-P.torso.position.y;P.torso.add(s);
    function m(geo,mat,x,y,z){var o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;s.add(o);return o}
    var pr=[],k;for(k=0;k<=20;k++){var f=k/20,w=Math.pow(Math.max(0,1-Math.pow(Math.abs(2*f-1),2.5)),.5);pr.push(new THREE.Vector2(.001+.62*w*(1-.1*f),-.54+f*1.04))}
    var ve=m(new THREE.LatheGeometry(pr,36),sm,0,0,0);ve.scale.z=.94;
    m(new THREE.TorusGeometry(.6,.08,12,40),bm,0,-.16,0).rotation.x=Math.PI/2;s.children[1].scale.y=.95;
    m(D3.bloc(.34,.3,.12,.05),bm,0,-.26,-.55);m(D3.bloc(.3,.22,.2,.07),bm,0,-.1,.62);[-.1,0,.1].forEach(function(x){m(new THREE.CapsuleGeometry(.018,.2,4,8),bm,x,-.44,-.53)});
    var bo=m(new THREE.CylinderGeometry(.05,.05,.03,14),bm,0,.16,-.575);bo.rotation.x=Math.PI/2;
    var rg=new THREE.Mesh(new THREE.RingGeometry(.66,.8,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85,depthWrite:false}));rg.rotation.x=-Math.PI/2;rg.position.y=.02;g.add(rg);
    if(moi){var ar=new THREE.Mesh(new THREE.ConeGeometry(.2,.36,4),new THREE.MeshBasicMaterial({color:0xffd23f}));ar.rotation.x=Math.PI;ar.position.y=2.75;g.add(ar)}
    scene.add(g);
    return {i:i,bot:bot,mesh:g,P:P,md:md,sac:s,rg:rg,ar:ar,ph:i,x:0,z:0,vx:0,vz:0,y:0,vy:0,alive:true,dash:0,dashCd:0,face:0,score:0,aiT:0,name:bot?'Bot '+(i+1):(en?en.name:NAMES[i])};
  }
  /* animation : pas lourds de sumo, mains en avant, charge, chute en moulinets, joie du gagnant */
  function pose(p,dt){var P=p.P,t=(p.at=(p.at||p.i)+dt),sx=(p.x-(p.ox==null?p.x:p.ox))/(dt||1),sz=(p.z-(p.oz==null?p.z:p.oz))/(dt||1);p.ox=p.x;p.oz=p.z;
    var sp=Math.min(9,Math.hypot(sx,sz)),am=Math.min(1,sp/5),ds=p.dash>0?1:0,tb=p.y<-.05,joie=between>0&&p.alive&&!tb;p.ds=(p.ds||0)+(ds-(p.ds||0))*Math.min(1,dt*16);p.choc=Math.max(0,(p.choc||0)-dt*3);p.ph+=dt*(3+sp*1.35);
    var s=Math.sin(p.ph),acc=.34;
    P.legs.forEach(function(l,i){var q=i?s:-s;l.rotation.set(acc+q*.75*am,0,(i?1:-1)*.2);P.knees[i].rotation.x=-acc*1.7-Math.max(0,-q)*.7*am;if(tb){l.rotation.set(.4+Math.sin(t*14+i*3)*.8,0,(i?1:-1)*.3);P.knees[i].rotation.x=-.8}});
    P.root.position.y=-.09+Math.abs(s)*.07*am;P.root.rotation.z=Math.cos(p.ph)*.1*am;
    P.torso.rotation.set(-.12-.1*am-.42*p.ds+p.choc*.4,0,0);P.head.rotation.x=.1+.3*p.ds;
    P.arms.forEach(function(a,i){var c=i?1:-1;if(tb)a.rotation.set(t*15+i*2,0,c*1.2);else if(joie)a.rotation.set(2.7+Math.sin(t*9+i)*.25,0,c*.35);else a.rotation.set(.85+.7*p.ds-(i?1:-1)*s*.22*am,0,c*(.62-.3*p.ds));P.elbows[i].rotation.x=tb||joie?.15:.9-.8*p.ds});
    if(joie)P.root.position.y+=Math.abs(Math.sin(t*6))*.28;
    var k=1+.13*p.choc*Math.sin(p.choc*18);p.sac.scale.set(k+.05*p.ds,1/k-.04*p.ds,k);p.rg.visible=!tb;if(p.ar){p.ar.position.y=2.75+Math.sin(t*5)*.1;p.ar.visible=!tb}
    p.mesh.position.set(p.x,p.y,p.z);p.rf=p.rf==null?p.face:p.rf;var d=p.face-p.rf;d=Math.atan2(Math.sin(d),Math.cos(d));p.rf+=d*Math.min(1,dt*14);p.mesh.rotation.set(tb?Math.min(1.2,-p.y*.22):0,p.rf,0);
    if(p.y<-5.2&&!p.plouf){p.plouf=1;spark(p.x,p.z,ARENAS.indexOf(arena)===2?0xffa030:0xe8f8ff,-5.4,16)}}
  function setup(){
    players.forEach(function(p){scene.remove(p.mesh)});players=[];
    for(var i=0;i<(mp.on()?Math.max(2,humans):4);i++)players.push(mkPlayer(i,i>=humans));
    players.forEach(function(p){p.score=0});round=0;newRound();
  }
  function newRound(){sparks.forEach(function(p){scene.remove(p.m)});sparks=[];
  
    round++;R=9;roundT=0;between=0;holeR=0;setArena((round-1)%ARENAS.length);
    players.forEach(function(p,i){var a=i*Math.PI/2+Math.PI/4;p.x=Math.cos(a)*5;p.z=Math.sin(a)*5;p.vx=p.vz=0;p.y=0;p.vy=0;p.alive=true;p.dash=0;p.dashCd=0;p.face=p.rf=Math.atan2(-p.x,-p.z);p.ox=null;p.oz=null;p.plouf=0;p.mesh.visible=true});
    say('Manche '+round+' · '+arena.n,1.6);sfx.play('go');hud();
  }
  function setArena(i){arena=ARENAS[i];if(!LIEUX[i])LIEUX[i]=lieu(i);LIEUX.forEach(function(g,k){if(g)g.visible=k===i});
    ciel.teint(arena.haut,arena.bas);scene.fog.color.setHex(arena.bas);scene.background.setHex(arena.bas);sun.color.setHex(i===2?0xffb890:i===1?0xf4faff:0xffefd2);sun.hemi.groundColor.setHex(i===2?0xc8501a:0x8a7a64);
    platform.ring.material.color.setHex(arena.col);platform.ring.material.emissive.setHex(arena.col);var m=dessus.material[1];m.map=tapis(i);m.roughness=i===1?.22:.85;m.needsUpdate=true;dessus.material[0].color.setHex(arena.roc);colonne.material.color.setHex(arena.roc);
    var c=new THREE.Color();for(var k=0;k<NB;k++)paille.setColorAt(k,c.set(arena.bord[k%2]));paille.instanceColor.needsUpdate=true;pailleR=0;hole.visible=holeRing.visible=false}
  var pailleR=0,OB=null;function bordure(){if(Math.abs(pailleR-R)<.01)return;pailleR=R;OB=OB||new THREE.Object3D();for(var k=0;k<NB;k++){var a=k/NB*6.2832;OB.position.set(Math.cos(a)*(R+.02),.03,Math.sin(a)*(R+.02));OB.rotation.set(Math.PI/2,0,a,'YXZ');OB.rotation.set(0,-a,0);OB.rotateX(Math.PI/2);OB.scale.set(1,R*6.2832/NB/1.17,1);OB.updateMatrix();paille.setMatrixAt(k,OB.matrix)}paille.instanceMatrix.needsUpdate=true}
  function decorTick(dt){var g=LIEUX[ARENAS.indexOf(arena)];if(g)g.eau.uniforms.t.value+=dt;joieF=Math.max(.05,joieF-dt*.16);foule.joie(joieF)}var joieF=.05,zoomC=1,camX=0,camZ=0;
  function torus(m,r,tube){if(m.userData.r!=null&&Math.abs(m.userData.r-r)<.03)return;m.geometry.dispose();m.geometry=new THREE.TorusGeometry(Math.max(.05,r),tube,8,96);m.userData.r=r}
  function applyArena(){platform.scale.set(R,1,R);torus(platform.ring,Math.max(.1,R-.28),.045);bordure();var hv=holeR>.05;hole.visible=holeRing.visible=hv;if(hv){hole.scale.set(holeR,holeR,1);torus(holeRing,holeR,.07)}
    /* le bord clignote en rouge quand la plateforme rétrécit vite */
    var warn=roundT>40&&between<=0;platform.ring.material.emissiveIntensity=warn?1+Math.sin(roundT*10)*.8:.5;platform.ring.material.emissive.setHex(warn?0xff2a10:arena.col)}
  function spark(x,z,c,y,n){for(var i=0;i<(n||8);i++){var m=new THREE.Mesh(new THREE.SphereGeometry(.09,6,4),new THREE.MeshBasicMaterial({color:c||0xffffff,transparent:true}));m.position.set(x,y||.9,z);scene.add(m);var a=Math.random()*6.28;sparks.push({m:m,vx:Math.cos(a)*6,vy:2+Math.random()*4,vz:Math.sin(a)*6,t:.45})}}
  function stepSparks(dt){for(var i=sparks.length-1;i>=0;i--){var p=sparks[i];p.t-=dt;p.vy-=14*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;p.m.material.opacity=Math.max(0,p.t/.45);if(p.t<=0){scene.remove(p.m);p.m.geometry.dispose();p.m.material.dispose();sparks.splice(i,1)}}}
  function say(t,d){msgTxt=t;msgT=d}
  function hud(){$('sumo-hud').innerHTML=players.map(function(p){return '<span class="p'+(p.i+1)+'">'+PP.esc(p.name)+' <b>'+p.score+'</b>'+(p.alive?'':' ✕')+'</span>'}).join('')}

  function step(dt){
    decorTick(dt);if(between>0){between-=dt;stepSparks(dt);players.forEach(function(p){if(p.alive&&dt)pose(p,dt)});if(between<=0){if(players.some(function(p){return p.score>=3}))return end();newRound()}return}
    roundT+=dt;R=roundT<45?Math.max(3.2,9-roundT*.14):Math.max(2.2,3.2-(roundT-45)*.05);/* mort subite après 45 s */
    if(arena.hole)holeR=Math.min(R-2.2,Math.max(0,(roundT-3)*.12),2.6);else holeR=0;
    applyArena();stepSparks(dt);
    players.forEach(function(p){
      if(!p.alive)return;
      if(p.y<0){p.x+=p.vx*dt;p.z+=p.vz*dt;return}/* v120 : un joueur qui tombe ne se pilote plus et ne remonte plus */
      p.dashCd=Math.max(0,p.dashCd-dt);p.dash=Math.max(0,p.dash-dt);
      var ix=0,iz=0,dash=false;
      if(p.bot){
        p.aiT-=dt;
        var tgt=null,bd=99;players.forEach(function(o){if(o!==p&&o.alive){var d=Math.hypot(o.x-p.x,o.z-p.z);if(d<bd){bd=d;tgt=o}}});
        var dc=Math.hypot(p.x,p.z)||.001;
        if(dc>R-2.2){ix=-p.x/dc;iz=-p.z/dc}
        else if(holeR>0&&dc<holeR+1.6){ix=p.x/dc;iz=p.z/dc}
        else if(tgt&&tgt.dash>0&&bd<3.2&&Math.random()<.5){var sa=Math.atan2(tgt.z-p.z,tgt.x-p.x)+Math.PI/2*(p.i%2?1:-1);ix=Math.cos(sa);iz=Math.sin(sa)}
        else if(tgt){var ang=Math.atan2(tgt.z-p.z,tgt.x-p.x)+Math.sin(roundT*1.3+p.i)*.5;ix=Math.cos(ang);iz=Math.sin(ang);
          var od=Math.hypot(tgt.x,tgt.z);if(bd<2.6&&od>R-3.5&&dc<R-3&&p.dashCd<=0&&Math.random()<.6)dash=true}
      }else{
        var k=String(p.i+1),inp=mp.on()?(p.i===0?mp.localInput(keys):(remote[p.i]||{})):{U:keys[k+'U'],D:keys[k+'D'],L:keys[k+'L'],R:keys[k+'R'],X:keys[k+'X']};
        if(inp.U)iz-=1;if(inp.D)iz+=1;if(inp.L)ix-=1;if(inp.R)ix+=1;
        if(inp.X&&p.dashCd<=0)dash=true;
      }
      var len=Math.hypot(ix,iz);if(len>0){ix/=len;iz/=len;p.face=Math.atan2(ix,iz)}
      var acc=p.dash>0?10:arena.acc;
      p.vx+=ix*acc*dt;p.vz+=iz*acc*dt;
      if(dash){p.dashCd=1.3;p.dash=.35;p.vx+=Math.sin(p.face)*14;p.vz+=Math.cos(p.face)*14;sfx.play('ui')}
      var fr=Math.pow(p.dash>0?.6:arena.fr,dt);p.vx*=fr;p.vz*=fr;
      var sp=Math.hypot(p.vx,p.vz),max=p.dash>0?22:9;if(sp>max){p.vx*=max/sp;p.vz*=max/sp}
      p.x+=p.vx*dt;p.z+=p.vz*dt;
    });
    // collisions
    for(var i=0;i<players.length;i++)for(var j=i+1;j<players.length;j++){
      var a=players[i],b=players[j];if(!a.alive||!b.alive||a.y<-.3||b.y<-.3)continue;
      var dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
      if(d<1.4&&d>0){var nx=dx/d,nz=dz/d,over=1.4-d;a.x-=nx*over/2;a.z-=nz*over/2;b.x+=nx*over/2;b.z+=nz*over/2;
        var an=a.vx*nx+a.vz*nz,bn=b.vx*nx+b.vz*nz;if(an-bn>0){var ka=a.dash>0?1.6:1,kb=b.dash>0?1.6:1;a.vx+=(bn*kb-an)*nx;a.vz+=(bn*kb-an)*nz;b.vx+=(an*ka-bn)*nx;b.vz+=(an*ka-bn)*nz;b.vx+=nx*1.5;b.vz+=nz*1.5;a.vx-=nx*1.5;a.vz-=nz*1.5;[a,b].forEach(function(q){var sq=Math.hypot(q.vx,q.vz);if(sq>15){q.vx*=15/sq;q.vz*=15/sq}});sfx.play('hit');a.choc=b.choc=Math.min(1,(an-bn)/8);joieF=Math.min(.3,joieF+(an-bn)*.012);if(an-bn>4)spark((a.x+b.x)/2,(a.z+b.z)/2,a.dash>0?COLS[a.i]:b.dash>0?COLS[b.i]:0xffffff)}}
    }
    players.forEach(function(p){
      if(!p.alive)return;
      var dc=Math.hypot(p.x,p.z);
      if(dc>R+.15||(holeR>.3&&dc<holeR-.25)||p.y<0){p.vy-=30*dt;p.y+=p.vy*dt;if(p.y<-9){p.alive=false;p.mesh.visible=false;sfx.play('die');joieF=.32;hud();checkRound()}}
      pose(p,dt);
    });
    msgT=Math.max(0,msgT-dt);
    if(mp.on()&&net.isHost){sendT-=dt;if(sendT<=0){sendT=.05;net.broadcast({t:'sumo-s',p:players.map(function(q){return [+q.x.toFixed(2),+q.y.toFixed(2),+q.z.toFixed(2),+q.face.toFixed(2),q.alive?1:0,q.dash>0?1:0,q.score]}),R:+R.toFixed(2),h:+holeR.toFixed(2),a:ARENAS.indexOf(arena),m:msgT>0?msgTxt:''})}}
    var cxm=0,czm=0,n=0;players.forEach(function(p){if(p.alive){cxm+=p.x;czm+=p.z;n++}});if(n){cxm/=n;czm/=n}
    /* la caméra suit la mêlée et se rapproche quand le ring rétrécit */
    var ec=0;players.forEach(function(p){if(p.alive)ec=Math.max(ec,Math.hypot(p.x-cxm,p.z-czm))});var kz=.42+.5*Math.min(1,Math.max(R/9*.8,ec/6.5)),kc=Math.min(1,dt*2);zoomC+=(kz-zoomC)*kc;camX+=(cxm*.4-camX)*kc;camZ+=(czm*.4-camZ)*kc;
    camera.position.set(camX,-.4+12.4*zoomC,camZ+16.4*zoomC);camera.lookAt(camX,-.4,camZ-.4);
  }
  function checkRound(){
    var al=players.filter(function(p){return p.alive});
    if(al.length<=1){if(al.length===1){al[0].score++;say(al[0].name+' gagne la manche',2);sfx.play('win')}else say('Égalité',2);between=2.2;hud()}
  }
  function end(){
    running=false;cancelAnimationFrame(raf);
    var w=players.slice().sort(function(a,b){return b.score-a.score})[0];if(w&&!w.bot&&(w===players[0]||w.name===PP.net.me.name))PP.stat('sumo','win');
    $('sumo-title').textContent=w.bot?'Les bots gagnent…':w.name+' remporte le match !';
    $('sumo-msg').textContent=players.map(function(p){return p.name+' '+p.score}).join(' · ');
    $('sumo-start').textContent='Rejouer';$('sumo-ov').hidden=false;
    if(mp.on()&&net.isHost)net.broadcast({t:'sumo-end',title:$('sumo-title').textContent,msg:$('sumo-msg').textContent});
  }
  function render(){
    renderer.render(scene,camera);
    var c2=cv.getContext?null:null;
  }
  function loop(t){var dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(running){step(dt);if(running){render();overlayText()}raf=requestAnimationFrame(loop)}}
  // texte par-dessus le canvas WebGL : on utilise le HUD DOM, et un élément message
  var msgEl=null;
  function overlayText(){
    if(!msgEl){msgEl=document.createElement('div');msgEl.className='stage-msg';cv.parentNode.appendChild(msgEl)}
    msgEl.textContent=msgT>0?msgTxt:'';msgEl.hidden=!(msgT>0);
  }
  function start(){if(!init())return;if(mp.on()){humans=Math.min(4,net.players.length);if(net.isHost)net.broadcast({t:'sumo-go',n:humans})}setup();$('sumo-ov').hidden=true;running=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
  function guestStart(n){
    if(!init())return;humans=n;setup();$('sumo-ov').hidden=true;cancelAnimationFrame(guestRaf);
    (function gl(){
      if(PP.cur()!=='sumo')return;
      if(state){
        if(state.a!=null&&ARENAS[state.a]!==arena)setArena(state.a);R=state.R;holeR=state.h||0;applyArena();
        state.p.forEach(function(a,i){var q=players[i];if(!q)return;q.x=a[0];q.y=a[1];q.z=a[2];q.face=a[3];q.alive=!!a[4];q.score=a[6];q.mesh.visible=q.alive;q.dash=a[5]?1:0;pose(q,.0167)});
        msgTxt=state.m;msgT=state.m?1:0;hud();
      }
      decorTick(.0167);stepSparks(.0167);
      renderer.render(scene,camera);overlayText();guestRaf=requestAnimationFrame(gl);
    })();
  }
  net.on(function(m){
    if(net.isHost||PP.cur()!=='sumo')return;
    if(m.t==='sumo-go'){state=null;guestStart(m.n);sfx.play('go')}
    if(m.t==='sumo-s')state=m;
    if(m.t==='sumo-end'){$('sumo-title').textContent=m.title;$('sumo-msg').textContent=m.msg;$('sumo-start').hidden=true;$('sumo-ov').hidden=false}
  });
  mp.hostInputs('sumo',remote);
  $('sumo-modes').addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(!b)return;humans=+b.dataset.n;$('sumo-modes').querySelectorAll('.mode').forEach(function(x){x.classList.toggle('on',x===b)});sfx.play('ui');if(running){running=false;cancelAnimationFrame(raf);$('sumo-ov').hidden=false;$('sumo-start').textContent='Jouer'}});
  keys=PP.held('sumo-pad',KEYMAP,function(k,e){if(PP.cur()==='sumo'&&(running||mp.on())&&e.preventDefault)e.preventDefault()});
  mp.guestSender('sumo',keys);
  $('sumo-start').addEventListener('click',start);
  PP._sumo=function(){return {players:players,R:R,roundT:roundT}};
  PP.games.sumo={open:function(){if(init()){if(!players.length){setup();between=0;applyArena();players.forEach(function(p){pose(p,.016)})}render()}$('sumo-start').hidden=false;$('sumo-title').textContent='Sumo Arena';$('sumo-start').textContent='Jouer';$('sumo-ov').hidden=false;mp.lobby('sumo','Sumo Arena')},close:function(){if(running){running=false;cancelAnimationFrame(raf)}cancelAnimationFrame(guestRaf)}};
})();

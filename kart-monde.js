/* Pixel Pause — Pixel Kart : tout ce qu'on voit en 3D (circuits, karts, pilotes, objets, étincelles, caméras). Règles : kart-moteur.js. Décors : kart-decor.js.
   PP_KART_M(rendu) → D : pose(S) construit la course S ; image(S, vues, dt) la dessine, vues = [{k: kart suivi, r: [x,y,l,h] ou rien}] ;
   ev(e, k, a, b) : ce qui vient d'arriver (étincelles, fumée, explosions). PP.ktThumb et PP.ktTurn servent aussi à la boutique. */
(function(){
  'use strict';
  var THREE=PP.D3.T3,T=window.THREE,D3=PP.D3,X=PP_KART,W=X.W,NS=X.NS,PI=Math.PI,LEG=!!window.PP_LEGER,hyp=Math.hypot,ab=Math.abs;
  function V(x,y,z){return new T.Vector3(x,y,z)}
  function std(c,r,m,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:r==null?.6:r,metalness:m||0},o||{}))}
  function col(l,mat,ombre){var m=new T.Mesh(D3.colle(l),mat||VC);m.castShadow=ombre!==false;m.receiveShadow=true;return m}
  var VC=std(0xffffff,.42,0,{vertexColors:true}),VL=new T.MeshBasicMaterial({vertexColors:true});
  function toile(w,h,f,rx,ry){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(rx)t.repeat.set(rx,ry);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
  function hex(c){return '#'+('00000'+c.toString(16)).slice(-6)}
  function caps(r,l,a,b){return new T.CapsuleGeometry(r,l,a||6,b||14)}

  /* ---------- ambiances : ciel haut, ciel bas, sol, couleur du sol, brouillard [début, fin], soleil [force, couleur, x, y, z], nuit ---------- */
  var AMB={'ville-jour':[0x3f95e6,0xffe9cc,'dalle',0xb9b2a4],'desert-jour':[0x3a8ee0,0xffe0ae,'sable',0xecc184],'neige-jour':[0x5a9fe0,0xe4f1fc,'neige',0xdbe7f2,0,[1.7,0xffefd2]],'plage-jour':[0x2f93e8,0xc8ecf8,'sable',0xf3dcaa],'foret-jour':[0x3f8fd8,0xd4ecd2,'herbe',0x62a13e],'volcan-jour':[0x3c2c40,0xe08a58,'sable',0x6a5148,0,[1.9,0xffc49a]],'canyon-jour':[0x3f8ad8,0xffd6a8,'sable',0xd98a56],'bonbon-jour':[0x8f9cf4,0xffdcf0,'herbe',0xa4e8b0],
    'nuit-nuit':[0x070a24,0x2c2c5e,'dalle',0x3c4054,[90,460],0,1],'plage-soir':[0x4a4aa8,0xffa468,'sable',0xe6b488,0,[2.3,0xff9a58,-60,26,-40]],'foret-automne':[0x5a9ad8,0xffe4bc,'herbe',0xb0943c,0,[2.3,0xffdca0]],'desert-etoiles':[0x0a0d34,0x6a4478,'sable',0xa88a80,[110,520],[.95,0xb8c0ff],1],'neige-aurore':[0x04102a,0x1d4a5c,'neige',0xa8c4dc,[110,560],[.9,0x9fe8e0],1],
    'ville-orage':[0x39424f,0x939eab,'dalle',0x85888c,[70,420],[1,0xc8d4e4]],'canyon-soir':[0x54408e,0xff8c60,'sable',0xcc7650,0,[2.2,0xff9462,-60,24,30]],'bonbon-lune':[0x1e1650,0x8a5cb8,'herbe',0x6f9ab8,[110,540],[1,0xd0b8ff],1],'foret-hantee':[0x0b1518,0x35544c,'herbe',0x3f5a3c,[24,210],[.8,0x9fd0c0],1],'plage-orage':[0x2c3a48,0x8a9cab,'sable',0xbcae92,[70,430],[1,0xc4d2e2]],'volcan-eruption':[0x16080c,0xd0421c,'sable',0x43302c,[80,480],[1.5,0xff8a5a]],'espace-espace':[0x04020e,0x2c1058,'',0,[240,900],[1.5,0xd8c8ff,40,60,30],1]};
  var RT={ville:'#5a5a62',desert:'#8a7462',neige:'#8796a6',plage:'#7c7a78',foret:'#635c52',volcan:'#453e40',nuit:'#3c3d4c',canyon:'#7a5c4a',bonbon:'#a884b8',espace:'#3a2f6a'},CU={bonbon:['#ff5fae','#ffffff'],nuit:['#7c46c8','#f1ecff'],neige:['#2f6bd8','#f7fbff'],plage:['#1f9fb8','#fffaf0'],espace:['#36e0ff','#b03cff']};

  /* ================= les karts ================= */
  var KG=null;
  function pneu(r,l){var h=l/2,p=[[r*.56,-h*.86],[r*.72,-h],[r*.9,-h*.94],[r*.985,-h*.72],[r,-h*.35],[r,h*.35],[r*.985,h*.72],[r*.9,h*.94],[r*.72,h],[r*.56,h*.86]].map(function(q){return new T.Vector2(q[0],q[1])}),g=new T.LatheGeometry(p,LEG?16:26);g.rotateZ(PI/2);return g}
  function roue(r,l,c){var k=[[pneu(r,l),'#232026'],[new T.CylinderGeometry(r*.56,r*.56,l*.5,20),'#3a3b44',0,0,0,0,0,PI/2],[new T.CylinderGeometry(r*.18,r*.18,l*1.04,14),c,0,0,0,0,0,PI/2]],i;[-1,1].forEach(function(s){k.push([new T.TorusGeometry(r*.55,r*.06,8,22),c,s*l*.42,0,0,0,PI/2,0]);for(i=0;i<5;i++){var a=i/5*PI*2;k.push([D3.bloc(l*.14,r*.46,r*.17,.012),c,s*l*.38,Math.cos(a)*r*.3,Math.sin(a)*r*.3,a,0,0])}});return D3.colle(k)}
  function profil(pts,ep,b){var sh=new T.Shape();pts.forEach(function(p,i){i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1])});sh.closePath();var g=new T.ExtrudeGeometry(sh,{depth:ep,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:LEG?2:5,curveSegments:8});g.rotateY(-PI/2);g.translate(ep/2,0,0);return g}
  function geos(){if(KG)return KG;var fl=new T.ConeGeometry(.17,.95,10);fl.rotateX(PI/2);fl.translate(0,0,.46);return KG={av:roue(.43,.44,'#f4f1ea'),ar:roue(.5,.58,'#f4f1ea'),or:roue(.5,.58,'#e8b02a'),orA:roue(.43,.44,'#e8b02a'),noir:roue(.5,.58,'#77757f'),noirA:roue(.43,.44,'#77757f'),fl:fl,plaque:new T.PlaneGeometry(.6,.42)}}
  function numero(n,c){return toile(96,68,function(g,w,h){g.fillStyle='#f7f3ea';g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9);g.font='400 46px Anton, Impact, sans-serif';g.fillStyle='#141210';g.textAlign='center';g.textBaseline='middle';g.fillText(String(n),w/2,h/2+3)})}
  /* le kart de base : nez rond, pare-chocs, pontons, moteur et deux pots. Tout tient en un seul dessin. */
  var BG={};
  function base(c){var k=c;if(BG[k])return BG[k];var h=hex(c),cr='#f7f3ea',nr='#232026',gr='#4a4852',me='#c8ccd4',l=[];
    l.push([D3.bloc(1.62,.16,3.3,.06),nr,0,.32,0]);
    l.push([profil([[-1.78,.36],[-1.86,.54],[-1.62,.74],[-.98,.84],[-.62,.8],[-.55,.36]],.86,.13),h]);
    l.push([profil([[-1.9,.56],[-1.64,.755],[-.98,.855],[-.62,.815],[-.62,.78],[-1.62,.7]],.16,.13),cr]);
    l.push([caps(.15,1.55),cr,0,.4,-2.08,0,0,PI/2]);l.push([caps(.09,1.2),h,0,.66,-2.02,0,0,PI/2]);[-1,1].forEach(function(s){l.push([new T.CylinderGeometry(.045,.045,.5,8),me,s*.45,.48,-1.95,PI/2-.3,0,0]);
      l.push([D3.bloc(.44,.42,1.5,.17),h,s*.84,.55,.08]);l.push([D3.bloc(.46,.1,1.3,.04),cr,s*.845,.6,.08]);l.push([D3.bloc(.3,.24,.1,.05),nr,s*.84,.55,-.68]);
      l.push([new T.CylinderGeometry(.11,.14,.95,14),me,s*.42,.92,1.72,PI/2-.42,0,0]);l.push([new T.TorusGeometry(.125,.035,8,16),'#8a8f9a',s*.42,1.1,2.14,-.42,0,0]);
      l.push([new T.SphereGeometry(.13,14,10),'#fff4c8',s*.3,.72,-1.72]);l.push([D3.bloc(.3,.13,.08,.03),'#ff3a24',s*.56,.62,1.86])});
    l.push([D3.bloc(1.34,.44,.62,.12),gr,0,.62,1.42]);l.push([D3.bloc(.84,.24,.5,.08),h,0,.93,1.42]);l.push([new T.CylinderGeometry(.2,.2,.14,18),me,0,1.1,1.42]);
    l.push([caps(.11,1.5),h,0,.46,1.98,0,0,PI/2]);
    l.push([D3.bloc(1,.34,.9,.1),nr,0,.58,.45]);l.push([D3.bloc(1.04,.7,.2,.09),nr,0,1,.98,-.18,0,0]);l.push([D3.bloc(.74,.1,.22,.04),h,0,1.33,1.05,-.18,0,0]);
    l.push([new T.CylinderGeometry(.04,.04,.7,8),gr,0,.92,-.52,-.95,0,0]);
    var g=D3.colle(l);g.dispose=function(){};return BG[k]=g}
  function avatar(a){return a||PP.perso.random(Math.random)}
  function aleat(r){return PP.perso.random(r||Math.random)}
  function maillage(c,av,num,skin){var G=geos(),g=new T.Group(),body=new T.Group(),SK=PP.ktSkins,sk=skin&&SK?SK.get(skin):null,L=null;g.add(body);body.rotation.order='YXZ';if(sk&&sk.r==='c')c=sk.c;
    if(sk&&sk.r!=='c')L=SK.build(skin,body,{c:SK.bodyMat(skin),dk:std(0x232026,.6),me:std(0xd4d6dc,.25,.6),cr:std(0xf7f3ea,.4),G:G,lam:function(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.55},o||{}))}});
    var bas=!L;if(bas){var b=new T.Mesh(base(c),VC);body.add(b);L={wh:[[-1.04,.43,-1.28,0,1],[1.04,.43,-1.28,0,1],[-1.08,.5,1.16,1,1],[1.08,.5,1.16,1,1]],exh:[[-.42,1.12,2.2],[.42,1.12,2.2]],plate:[0,.97,-1.28,-1.38]}}
    if(L.plate){var p=new T.Mesh(G.plaque,std(0xffffff,.5,0,{map:numero(num||1,hex(c))}));p.position.set(L.plate[0],L.plate[1]+(bas?.055:0),L.plate[2]);p.rotation.x=L.plate[3];body.add(p)}
    var rm=L.rim==='grad'?std(0xffffff,.3,.2,{vertexColors:true}):VC,wh=[];L.wh.forEach(function(p){var w=new T.Group(),s=new T.Group(),m=new T.Mesh(p[3]?L.rim==='gold'?G.or:L.rim==='dark'?G.noir:G.ar:L.rim==='gold'?G.orA:L.rim==='dark'?G.noirA:G.av,rm);s.add(m);w.add(s);w.position.set(p[0],p[1],p[2]);if(p[4]&&p[4]!==1)w.scale.setScalar(p[4]);body.add(w);wh.push(w)});
    /* le pilote : assis pour de vrai, bien visible, les mains sur le volant */
    var drv=new T.Group(),P=null,pers=null;try{pers=PP.perso.build(avatar(av))}catch(e){}
    if(pers){P=pers.userData.parts;var ech=bas?1.16:.98;pers.scale.setScalar(ech);P.legs.forEach(function(l,i){l.rotation.x=1.5;l.rotation.y=(i?-1:1)*-.1});P.knees.forEach(function(k){k.rotation.x=-.62});P.arms.forEach(function(a){a.rotation.x=1.12});P.elbows.forEach(function(e){e.rotation.x=.42});pers.position.y=-hanche(pers,P)*ech;drv.add(pers)}
    drv.position.set(0,bas?.95:(L.drv[1]+.46),bas?.5:L.drv[2]+.12);body.add(drv);
    var vo=new T.Mesh(new T.TorusGeometry(.25,.045,8,20),std(0x2c2a30,.5));vo.position.set(0,drv.position.y+.42,drv.position.z-.84);vo.rotation.x=-.95;body.add(vo);
    var fl=new T.Group();L.exh.forEach(function(e){[[0xff5a10,1,1],[0xffd84a,.62,.72]].forEach(function(q){var f=new T.Mesh(G.fl,new T.MeshBasicMaterial({color:q[0],transparent:true,opacity:q[1]===1?.75:1,depthWrite:false,blending:T.AdditiveBlending}));f.position.set(e[0],e[1],e[2]);f.scale.set(q[1],q[1],q[2]);f.userData.b=q;fl.add(f)})});fl.visible=false;body.add(fl);
    if(L.glow){var ug=new T.Mesh(new T.PlaneGeometry(2.8,5.2),new T.MeshBasicMaterial({color:L.glow,transparent:true,opacity:.26,depthWrite:false}));ug.rotation.x=-PI/2;ug.position.y=.06;g.add(ug)}
    body.traverse(function(o){if(o.isMesh&&o.parent!==fl){o.castShadow=true}});
    return {g:g,body:body,wh:wh,drv:drv,P:P,vo:vo,fl:fl,L:L,c:c,trail:!!L.trail,e:1,bas:bas}}
  function hanche(p,P){p.updateMatrixWorld(true);var v=V(0,0,0);P.legs[0].getWorldPosition(v);return p.worldToLocal(v).y-.1}

  /* ---------- boutique : vignettes et aperçu qui tourne ---------- */
  var OM=null,TR=null,TS=null,TC=null,PV={id:null,m:null};
  function moi(){try{return PP.perso.get()}catch(e){return null}}
  function atelier(){if(TR)return;TR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TR.setPixelRatio(1);TR.setSize(390,240,false);TR.outputColorSpace=T.SRGBColorSpace;
    TS=new T.Scene();TS.add(new T.HemisphereLight(0xffffff,0x807a70,1.5));var d=new T.DirectionalLight(0xfff0d6,2);d.position.set(-4,8,-6);TS.add(d);d=new T.DirectionalLight(0xc8d8ff,.8);d.position.set(5,3,6);TS.add(d);
    var s=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22,depthWrite:false}));s.rotation.x=-PI/2;s.scale.set(1.7,3,1);s.position.y=.01;TS.add(s);TC=new T.PerspectiveCamera(32,390/240,.1,100)}
  function bonSkin(id){return id&&PP.ktSkins&&PP.ktSkins.get(id)?id:''}
  function deSkin(id){var m=maillage(0xe2361b,moi(),1,bonSkin(id));if(id&&PP.ktSkins.get(id)&&PP.ktSkins.get(id).r==='m')m.g.scale.setScalar(.72);return m}
  PP.ktThumb=function(id){atelier();TC.position.set(-5.4,3.1,-5.6);TC.lookAt(0,.85,0);if(PV.m)PV.m.g.visible=false;var m=deSkin(id),my=id&&PP.ktSkins.get(id)&&PP.ktSkins.get(id).r==='m';m.g.rotation.y=my?-.6:-.25;if(my)PP.ktSkins.tick(1.3);TS.add(m.g);TR.render(TS,TC);var u=TR.domElement.toDataURL('image/png');TS.remove(m.g);if(PV.m)PV.m.g.visible=true;return u};
  PP.ktTurn=function(id,t){atelier();id=bonSkin(id);if(PV.id!==id||!PV.m){if(PV.m)TS.remove(PV.m.g);PV.m=deSkin(id);PV.id=id;TS.add(PV.m.g)}
    PV.m.g.rotation.y=t*.7;PV.m.wh.forEach(function(w){w.children[0].rotation.x-=.05});PP.ktSkins.tick(t);TC.position.set(-4.9,2.5,-4.9);TC.lookAt(0,.8,0);TR.render(TS,TC);return TR.domElement};

  /* ================= les étincelles, la fumée, les flammes : un seul nuage de points ================= */
  function Poudre(n){var p=this;p.n=n;p.i=0;p.l=[];p.P=new Float32Array(n*3);p.C=new Float32Array(n*4);p.S=new Float32Array(n);for(var i=0;i<n;i++)p.l.push({t:0});var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p.P,3));g.setAttribute('co',new T.BufferAttribute(p.C,4));g.setAttribute('ta',new T.BufferAttribute(p.S,1));
    p.m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:540}},vertexShader:'attribute vec4 co;attribute float ta;uniform float h;varying vec4 c;void main(){c=co;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(h*.085,ta*h*projectionMatrix[1][1]*.5/max(.5,-p.z))*step(1.2,-p.z);}',
      fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,c.a>1.?.5:.1,d);if(a<.01)discard;gl_FragColor=vec4(c.rgb,a*min(1.,c.a));\n#include <colorspace_fragment>\n}'}));p.m.frustumCulled=false;p.m.renderOrder=6}
  var CO=new T.Color();
  /* o : x,y,z, vx,vy,vz, t (durée), s (taille), c (couleur), g (chute), k (grossit), a (opacité ; >1 = net) */
  Poudre.prototype.plus=function(o){var q=this.l[this.i];this.i=(this.i+1)%this.n;CO.set(o.c);q.r=CO.r;q.v=CO.g;q.b=CO.b;q.x=o.x;q.y=o.y;q.z=o.z;q.vx=o.vx||0;q.vy=o.vy||0;q.vz=o.vz||0;q.t=q.T=o.t||.5;q.s=o.s||.3;q.g=o.g||0;q.k=o.k||0;q.a=o.a==null?1:o.a};
  Poudre.prototype.pas=function(dt){var P=this.P,C=this.C,S=this.S;for(var i=0;i<this.n;i++){var q=this.l[i];if(q.t<=0){S[i]=0;continue}q.t-=dt;var f=Math.max(0,q.t/q.T);q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<.05&&q.g){q.y=.05;q.vy*=-.4}P[i*3]=q.x;P[i*3+1]=q.y;P[i*3+2]=q.z;C[i*4]=q.r;C[i*4+1]=q.v;C[i*4+2]=q.b;C[i*4+3]=q.a>1?1+Math.min(1,f*3)*.999-(f<.25?1:0)*(1-f*4):q.a*Math.min(1,f*1.6);S[i]=q.s*(1+q.k*(1-f))*(q.a>1?Math.min(1,f*2.5):1)}var a=this.m.geometry.attributes;a.position.needsUpdate=a.co.needsUpdate=a.ta.needsUpdate=true};

  /* ================= les petites choses posées sur la piste ================= */
  function gCaisse(){var l=[],s=.84,i;[-1,1].forEach(function(a){[-1,1].forEach(function(b){l.push([D3.bloc(.14,1.82,.14,.05),'#fff',a*s,0,b*s]);l.push([D3.bloc(1.82,.14,.14,.05),'#fff',0,a*s,b*s]);l.push([D3.bloc(.14,.14,1.82,.05),'#fff',a*s,b*s,0])})});return D3.colle(l)}
  function gPoint(){return D3.colle([[new T.TorusGeometry(.27,.1,10,22,PI*1.45),'#fff',0,.26,0,0,0,-PI*.48],[caps(.1,.16),'#fff',.02,-.1,0],[new T.SphereGeometry(.13,14,10),'#fff',.02,-.48,0]])}
  function gPiece(){var s=new T.Shape(),i;for(i=0;i<10;i++){var a=-PI/2+i*PI/5,r=i%2?.17:.38;i?s.lineTo(Math.cos(a)*r,-Math.sin(a)*r):s.moveTo(Math.cos(a)*r,-Math.sin(a)*r)}var e=new T.ExtrudeGeometry(s,{depth:.24,bevelEnabled:false});e.translate(0,0,-.12);return D3.colle([[new T.CylinderGeometry(.6,.6,.14,28),'#ffc42a',0,0,0,PI/2,0,0],[new T.TorusGeometry(.58,.075,8,30),'#f09a10',0,0,0],[e,'#fff2b0']])}
  function gCone(){return D3.colle([[new T.CylinderGeometry(.09,.4,1.05,18),'#ff7a1f',0,.6,0],[new T.CylinderGeometry(.21,.295,.24,18),'#fff8ec',0,.62,0],[D3.bloc(.95,.1,.95,.04),'#e8600f',0,.06,0]])}
  function gCrabe(){var r='#f0452a',l=[],i;var c=new T.SphereGeometry(.8,20,14);c.scale(1.2,.62,.92);l.push([c,r,0,.66,0]);[-1,1].forEach(function(s){l.push([caps(.11,.4),r,s*.95,.7,-.5,.4,0,s*-.9]);var p=new T.SphereGeometry(.36,16,12);p.scale(1,.75,1.15);l.push([p,'#ff6a44',s*1.28,.92,-.72]);l.push([D3.bloc(.1,.2,.36,.02),'#8a1f12',s*1.28,1.06,-.98]);l.push([new T.CylinderGeometry(.05,.05,.34,8),r,s*.26,1.18,-.48]);l.push([new T.SphereGeometry(.17,14,10),'#fff',s*.26,1.4,-.5]);l.push([new T.SphereGeometry(.085,10,8),'#141210',s*.26,1.42,-.64]);for(i=0;i<3;i++)l.push([caps(.07,.5,3,8),'#d8341c',s*1.0,.34,-.1+i*.34,0,0,s*.95])});return D3.colle(l)}
  function gBoule(){var l=[],r=D3.des(6),i;for(i=0;i<15;i++)l.push([new T.TorusGeometry(.72+r()*.3,.045,5,20,PI*(1+r())),['#b08a4a','#8f6c34','#c8a262'][i%3],0,0,0,r()*6,r()*6,r()*6]);return D3.colle(l)}
  function gFusee(){return D3.colle([[caps(.3,.85),'#f7f3ea',0,0,0,PI/2,0,0],[new T.ConeGeometry(.31,.7,18),'#e2361b',0,0,-.86,-PI/2,0,0],[new T.TorusGeometry(.31,.05,8,20),'#e2361b',0,0,.3],[new T.SphereGeometry(.13,12,10),'#5ac8ff',0,.25,-.16],[D3.bloc(.07,.5,.44,.02),'#e2361b',0,.34,.5],[D3.bloc(.5,.07,.44,.02),'#e2361b',.34,-.06,.5],[D3.bloc(.5,.07,.44,.02),'#e2361b',-.34,-.06,.5],[new T.CylinderGeometry(.22,.28,.2,14),'#4a4852',0,0,.78,PI/2,0,0]])}
  function gTache(n,g){var s=new T.Shape(),r=D3.des(g),i,pt=[];for(i=0;i<n;i++){var a=i/n*PI*2,d=.78+r()*.3;pt.push(new T.Vector2(Math.cos(a)*d,Math.sin(a)*d))}s.setFromPoints(new T.SplineCurve(pt.concat([pt[0]])).getPoints(56));var e=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelThickness:.05,bevelSize:.09,bevelSegments:3});e.rotateX(-PI/2);return e}
  function gRampe(w){/* un tremplin rayé, avec des flèches */var l=[],L=4.6,H=1.05,sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(L,0);sh.lineTo(L,H);sh.closePath();var c=new T.ExtrudeGeometry(sh,{depth:w*2,bevelEnabled:false});c.rotateY(-PI/2);c.translate(w,0,-L+.3);return c}

  window.PP_KART_M=function(R){
    var D={},sc=null,cle='',S=null,DY=null,sol=null,po=null,cams=[],soleil=null,deco=null,M=null,t=0,ecl=0,ecT=6,tr=null,hemi0=1,att={};
    D.cams=cams;D.cam=camera(0);
    function camera(i){if(!cams[i]){cams[i]=new T.PerspectiveCamera(62,16/9,.3,1400);cams[i].userData={h:0,k:null,f:62,sec:0,p:V(0,0,0)}}return cams[i]}
    function ruban(w0,w1,y,mat,rep){var P=S.P,pos=[],uv=[],ix=[],i,l=Math.round(P.len/(rep||8))/NS;for(i=0;i<=NS;i++){var k=i%NS,p=P.P[k],n=P.N[k];pos.push(p.x+n.x*w0,y,p.z+n.z*w0,p.x+n.x*w1,y,p.z+n.z*w1);uv.push(0,i*l,1,i*l);if(i<NS){var q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}
      var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();var m=new T.Mesh(g,mat);m.receiveShadow=true;sc.add(m);return m}
    function jette(o){if(!o)return;o.traverse(function(q){if(q.isInstancedMesh)q.dispose();if(q.isSkinnedMesh||!q.geometry||q.userData.perso)return;q.geometry.dispose();(Array.isArray(q.material)?q.material:[q.material]).forEach(function(m){if(m===VC||m===VL)return;if(m.map)m.map.dispose();m.dispose()})});if(o.parent)o.parent.remove(o)}

    /* ---------- le terrain ---------- */
    function terrain(){var Rg=S.R,TE=X.TER[Rg.t||0],d=TE.d,a=TE.a,A=AMB[d+'-'+a]||AMB['ville-jour'],s=A[5]||[2.3,0xffefd2],nuit=!!A[6],P=S.P;M={deco:d,a:a,n:TE.n,night:nuit||a==='orage'||a==='eruption',pts:{length:11+Rg.c%3}};
      sc=new T.Scene();sc.background=new T.Color(A[1]);var f=A[4]||[130,620];sc.fog=new T.Fog(d==='espace'?0x1c0c40:A[1],f[0],f[1]);
      var sp=[s[2]==null?40:s[2],s[3]||70,s[4]==null?30:s[4]];att.sp=sp;soleil=D3.eclaire(R,sc,{p:sp,s:58,far:240,env:nuit?.34:.5,i:s[0],c:s[1],amb:nuit?1.3:.9,ciel:d==='espace'?0xb0a0ff:nuit?0x8a98e0:0xe4f1ff,terre:d==='bonbon'?0xd8a8c8:nuit?0x3a3a58:0x8a7a64});hemi0=soleil.hemi.intensity;att.i0=s[0];
      D3.ciel(sc,{haut:A[0],bas:A[1],soleil:nuit?[40,-20,30]:sp,nuages:nuit?-1:a==='orage'?.95:a==='eruption'?.7:.5,lueur:nuit?0x000000:a==='soir'?0xffd0a0:0xfff0c8});
      /* le sol est découpé en carrés : un seul carré géant passait parfois devant la route (calcul de profondeur trop grossier) */
      if(A[2]){var gr=new T.Mesh(new T.PlaneGeometry(1600,1600,48,48),D3.matSol(A[3],A[2]));gr.rotation.x=-PI/2;gr.position.set(0,-.05,60);gr.receiveShadow=true;sc.add(gr)}
      /* bitume : grain, traces de gomme, lignes peintes un peu usées */
      var mo=a==='orage',rt=RT[d],road=toile(LEG?512:1024,LEG?512:1024,function(g,w,h){g.scale(w/1024,h/1024);w=h=1024;var q=D3.des(9),i,x;g.fillStyle=rt;g.fillRect(0,0,w,h);for(i=0;i<22000;i++){g.fillStyle=q()<.5?'rgba(255,255,255,'+q()*.1+')':'rgba(0,0,0,'+q()*.13+')';var z=1+q()*2.6;g.fillRect(q()*w,q()*h,z,z)}
        [[.2,.06],[.34,.05],[.63,.05],[.77,.06]].forEach(function(t){var l=g.createLinearGradient((t[0]-t[1])*w,0,(t[0]+t[1])*w,0);l.addColorStop(0,'rgba(20,16,20,0)');l.addColorStop(.5,'rgba(20,16,20,.2)');l.addColorStop(1,'rgba(20,16,20,0)');g.fillStyle=l;g.fillRect((t[0]-t[1])*w,0,t[1]*2*w,h)});
        g.fillStyle=d==='espace'?'rgba(120,230,255,.95)':'rgba(255,252,240,.92)';g.fillRect(w/2-13,h*.06,26,h*.4);g.fillRect(24,0,24,h);g.fillRect(w-48,0,24,h);
        for(i=0;i<700;i++){g.fillStyle=rt;x=q()<.34?w/2-13+q()*26:q()<.5?24+q()*24:w-48+q()*24;g.globalAlpha=.35+q()*.4;g.fillRect(x,q()*h,1+q()*4,1+q()*5)}g.globalAlpha=1});road.anisotropy=16;
      ruban(-W/2,W/2,0,std(0xffffff,mo?.22:nuit?.5:.86,0,{map:road}),16);
      var cu=CU[d]||['#e2361b','#f7f3ea'],ct=toile(64,128,function(g,w,h){g.fillStyle=cu[0];g.fillRect(0,0,w,h/2);g.fillStyle=cu[1];g.fillRect(0,h/2,w,h/2);var l=g.createLinearGradient(0,0,w,0);l.addColorStop(0,'rgba(0,0,0,.28)');l.addColorStop(.16,'rgba(255,255,255,.18)');l.addColorStop(.84,'rgba(255,255,255,.12)');l.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=l;g.fillRect(0,0,w,h)}),cm=std(0xffffff,.5,0,{map:ct});ruban(W/2,W/2+1.4,.03,cm,4);ruban(-W/2-1.4,-W/2,.03,cm,4);
      var da=toile(256,64,function(g){for(var x=0;x<16;x++)for(var y=0;y<4;y++){g.fillStyle=(x+y)%2?'#141210':'#ffffff';g.fillRect(x*16,y*16,16,16)}}),l0=new T.Mesh(new T.PlaneGeometry(W,3.6),std(0xffffff,.6,0,{map:da})),z0=P.T[0];l0.rotation.x=-PI/2;l0.rotation.z=-Math.atan2(z0.x,z0.z);l0.position.set(P.P[0].x,.025,P.P[0].z);l0.receiveShadow=true;sc.add(l0);
      function v3(q){return V(q.x,0,q.z)}var TRK={P:P.P.map(v3),T:P.T.map(v3),N:P.N.map(v3),step:P.pas,len:P.len,M:M};
      function pres(x,z){var b=1e9;for(var i=0;i<NS;i+=8){var p=P.P[i],d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(d<b)b=d}return Math.sqrt(b)}
      deco=PP.ktDecor(sc,TRK,M,{W:W,NS:NS,pres:pres,ruban:ruban});
      po=new Poudre(LEG?260:620);sc.add(po.m);
      /* traces de pneus : 500 morceaux qu'on réutilise */
      var n=LEG?160:500,g=new T.BufferGeometry();tr={n:n,i:0,p:new Float32Array(n*12),a:new Float32Array(n*4)};g.setAttribute('position',new T.BufferAttribute(tr.p,3));g.setAttribute('al',new T.BufferAttribute(tr.a,1));var ix=[];for(var i=0;i<n;i++){var b=i*4;ix.push(b,b+1,b+2,b+1,b+3,b+2)}g.setIndex(ix);tr.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,vertexShader:'attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.04,.03,.05,a*.34);}',side:T.DoubleSide}));tr.m.frustumCulled=false;tr.m.renderOrder=1;sc.add(tr.m)}

    /* ---------- une nouvelle course ---------- */
    D.pose=function(s){S=s;var R0=s.R,k=(R0.t||0)+'/'+R0.c+(R0.inv?'i':'');if(k!==cle){if(sc){jette(sc);if(soleil.shadow.map)soleil.shadow.map.dispose()}terrain();cle=k}else jette(DY);
      if(DY)DY=null;DY=new T.Group();sc.add(DY);sol={};var d=M.deco,i,m;tr.a.fill(0);tr.m.geometry.attributes.al.needsUpdate=true;
      /* caisses à objets : un cube de verre arc-en-ciel avec un point d'interrogation */
      if(s.boites.length){var gv=D3.bloc(1.7,1.7,1.7,.2),pp=gv.attributes.position,cc=new Float32Array(pp.count*3);for(i=0;i<pp.count;i++){CO.setHSL(((pp.getX(i)+pp.getY(i)*1.3+pp.getZ(i))*.16+1)%1,1,.52);cc[i*3]=CO.r;cc[i*3+1]=CO.g;cc[i*3+2]=CO.b}gv.setAttribute('color',new T.BufferAttribute(cc,3));
        sol.cv=new T.InstancedMesh(gv,std(0xffffff,.12,0,{vertexColors:true,transparent:true,opacity:.72,depthWrite:false}),s.boites.length);sol.cc=new T.InstancedMesh(gCaisse(),std(0xffffff,.35,0,{emissive:0xffffff,emissiveIntensity:.25}),s.boites.length);sol.cp=new T.InstancedMesh(gPoint(),new T.MeshBasicMaterial({color:0xffffff}),s.boites.length);[sol.cv,sol.cc,sol.cp].forEach(function(q){q.frustumCulled=false;DY.add(q)});sol.cc.castShadow=true}
      if(s.pieces.length){sol.pi=new T.InstancedMesh(gPiece(),std(0xffffff,.28,.35,{vertexColors:true,emissive:0xa86a00,emissiveIntensity:.5}),s.pieces.length);sol.pi.castShadow=true;sol.pi.frustumCulled=false;DY.add(sol.pi)}
      /* plaques d'accélération : des flèches qui défilent */
      var esp=d==='espace'||d==='nuit',tp=toile(128,128,function(g){g.fillStyle=esp?'#2a1a5a':'#16324a';g.fillRect(0,0,128,128);for(var q=0;q<2;q++){g.fillStyle=q%2?'#5ae6ff':'#ffd23a';g.beginPath();var y=q*64;g.moveTo(10,y+50);g.lineTo(64,y+8);g.lineTo(118,y+50);g.lineTo(118,y+66);g.lineTo(64,y+26);g.lineTo(10,y+66);g.fill()}},1,2);sol.tp=tp;
      var mp=new T.MeshBasicMaterial({map:tp}),cad=std(0xf7f3ea,.4);s.plaques.forEach(function(q){var g=new T.Group(),p=new T.Mesh(new T.PlaneGeometry(3.3,5.4),mp);p.rotation.x=-PI/2;p.rotation.z=PI;p.position.y=.07;g.add(p);[-1,1].forEach(function(z){var b=new T.Mesh(D3.bloc(.24,.14,5.7,.05),cad);b.position.set(z*1.75,.06,0);b.castShadow=true;g.add(b)});g.position.set(q.x,0,q.z);g.rotation.y=q.h;DY.add(g)});
      var tm=toile(128,128,function(g){g.fillStyle='#ff7a1f';g.fillRect(0,0,128,128);g.fillStyle='#fff4dc';for(var i=-2;i<3;i++){g.beginPath();g.moveTo(0,i*64+64);g.lineTo(64,i*64);g.lineTo(128,i*64+64);g.lineTo(128,i*64+96);g.lineTo(64,i*64+32);g.lineTo(0,i*64+96);g.fill()}});
      s.rampes.forEach(function(q){var g=new T.Group(),b=new T.Mesh(gRampe(q.w),std(0xc8ccd4,.5)),p=new T.Mesh(new T.PlaneGeometry(q.w*2,4.72),std(0xffffff,.5,0,{map:tm,emissive:0xff7a1f,emissiveIntensity:.18}));p.rotation.order='YXZ';p.rotation.y=PI;p.rotation.x=-PI/2+Math.atan2(1.05,4.6);p.position.set(0,.55,-2);b.castShadow=p.receiveShadow=true;g.add(b,p);[-1,1].forEach(function(z){var r=new T.Mesh(D3.bloc(.3,.3,4.9,.1),std(0x2f6bd8,.4));r.position.set(z*q.w,.6,-2);r.rotation.x=-Math.atan2(1.05,4.6);r.castShadow=true;g.add(r)});g.position.set(q.x,0,q.z);g.rotation.y=q.h;DY.add(g)});
      pieges(s,d);
      sol.hu=[];sol.fu=[];
      if(s.portes)s.portes.forEach(function(q,j){var l=[],i;[-1,1].forEach(function(z){l.push([new T.CylinderGeometry(.34,.42,7.6,18),'#ffd23a',z*(W/2+1.9),3.8,0]);l.push([new T.SphereGeometry(.62,18,14),'#fff',z*(W/2+1.9),7.9,0])});for(i=0;i<16;i++)l.push([D3.bloc((W+3.8)/16,.95,.3,.04),i%2?'#141210':'#fff8ec',-(W+3.8)/2+(i+.5)*(W+3.8)/16,7.1,0]);var m=col(l,std(0xffffff,.45,0,{vertexColors:true,emissive:0xffb020,emissiveIntensity:0}));m.position.set(q.x,0,q.z);m.rotation.y=q.h;DY.add(m);(sol.po=sol.po||[]).push(m)});
      /* les karts */
      sol.k=s.K.map(function(k){return kart(k)});for(i=0;i<cams.length;i++)cams[i].userData.k=null;po.l.forEach(function(q){q.t=0})};
    /* l'ombre de contact : sans elle, le kart a l'air de flotter */
    function tache(){if(!OM){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),d=x.createRadialGradient(32,32,10,32,32,32);d.addColorStop(0,'rgba(0,0,0,.62)');d.addColorStop(.55,'rgba(0,0,0,.42)');d.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=d;x.fillRect(0,0,64,64);OM=new T.CanvasTexture(c)}
      var o=new T.Mesh(new T.PlaneGeometry(3.5,5.1),new T.MeshBasicMaterial({map:OM,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));o.rotation.x=-PI/2;o.renderOrder=1;return o}
    function kart(k){var m=maillage(k.coul==null?0xe2361b:k.coul,k.av,k.num||k.i+1,bonSkin(k.skin));m.k=k;DY.add(m.g);m.om=tache();m.g.add(m.om);
      m.bou=new T.Mesh(new T.SphereGeometry(2.35,28,18),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(0x5ad0ff)},t:{value:0},o:{value:1}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;uniform float t,o;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(n,v)),2.2);gl_FragColor=vec4(mix(c,vec3(1.),f*.6),(.1+f*.85)*o);}'}));m.bou.position.y=.95;m.bou.visible=false;m.g.add(m.bou);
      if(S.R.mode==='ballons'){m.bal=[];[0,1,2].forEach(function(i){var c=[0xff3a2a,0xffd23a,0x3aa0ff][i],b=new T.Mesh(new T.SphereGeometry(.44,18,14),std(c,.25));b.scale.y=1.18;b.position.set((i-1)*.62,3.15+(i===1?.35:0),1.5);b.castShadow=true;var f=new T.Mesh(new T.CylinderGeometry(.015,.015,1.9,5),std(0xffffff,.8));f.position.set((i-1)*.3,2.05,1.5);f.rotation.z=-(i-1)*.3;m.body.add(b,f);m.bal.push([b,f])})}
      return m}
    D.skin=function(k){var i=S?S.K.indexOf(k):-1;if(i<0||!sol)return;jette(sol.k[i].g);sol.k[i]=kart(k)};

    function pieges(s,d){var g,m;sol.p=s.pieges.map(function(h){var o;
        if(h.g==='cone'){g=g||gCone();o=new T.Mesh(g,VC)}
        else if(h.g==='herbe'){g=g||gBoule();o=new T.Mesh(g,VC)}
        else if(h.g==='crabe'){g=g||gCrabe();o=new T.Mesh(g,VC)}
        else if(h.g==='rocher'){if(!g){g=D3.formePlante('rocher',0,0).clone();g.computeBoundingBox();g.center();var b=g.boundingBox,e=4.2/Math.max(b.max.x-b.min.x,b.max.z-b.min.z);g.scale(e,e*1.3,e)}o=new T.Mesh(g,std(0xe0946c,1,0,{vertexColors:true}))}
        else if(h.g==='feu'){o=new T.Group();var br=[],i;for(i=0;i<11;i++){var a=i/11*6.28;br.push([D3.formePlante('rocher',i%4,0),'#fff',0,0,0])}var l=[];for(i=0;i<12;i++){a=i/12*6.28;l.push([new T.DodecahedronGeometry(.5+.14*(i%3),0),d==='espace'?'#5a4a9a':i%2?'#4a3a36':'#5e4a42',Math.cos(a)*h.r,.08,Math.sin(a)*h.r,i,i*2,0])}o.add(col(l,std(0xffffff,.9,0,{vertexColors:true,flatShading:true})));var c1=d==='espace'?0x5ae6ff:0xff6a10,c2=d==='espace'?0xe0fbff:0xffe06a,di=new T.Mesh(new T.CircleGeometry(h.r*.92,26),new T.MeshBasicMaterial({color:c1}));di.rotation.x=-PI/2;di.position.y=.05;o.add(di);o.f=[[c1,1,.55],[c2,.62,.9]].map(function(q){var f=new T.Mesh(new T.ConeGeometry(h.r*.82*q[1],7,18,1,true),new T.MeshBasicMaterial({color:q[0],transparent:true,opacity:q[2],depthWrite:false,side:T.DoubleSide}));f.position.y=3.5;o.add(f);return f});o.di=di;o.c1=c1}
        else{var ty=h.g,ma=ty==='glace'?std(d==='bonbon'?0xff9ad0:0xbfe8ff,.04,.1,{transparent:true,opacity:.88}):ty==='boue'?std(0x5a3a20,.3):std(0x5a7288,.03,.2,{transparent:true,opacity:.6});o=new T.Mesh(gTache(11,h.i+3),ma);o.scale.set(h.r,ty==='boue'?1.6:.7,h.r);o.receiveShadow=true}
        if(o.isMesh&&!/glace|boue|flaque/.test(h.g))o.castShadow=true;o.position.set(h.x,0,h.z);o.h=h;if(h.g!=='rocher')o.rotation.y=h.h||0;DY.add(o);return o})}

    /* ---------- ce qui vient d'arriver ---------- */
    function gerbe(x,y,z,n,c,v,o){for(var i=0;i<n*(LEG?.5:1);i++){var a=Math.random()*6.28,b=Math.random();po.plus(Object.assign({x:x,y:y,z:z,vx:Math.cos(a)*v*b,vy:v*(.4+Math.random()*.8),vz:Math.sin(a)*v*b,t:.45+Math.random()*.4,s:.3+Math.random()*.25,c:Array.isArray(c)?c[i%c.length]:c,g:16,a:2},o||{}))}}D.gerbe=gerbe;
    var ET=[0,0x4ac8ff,0xff9a1e,0xd05aff];
    D.ev=function(e,k,a,b){if(!S||!po)return;
      if(e==='piece'){var p=S.pieces[a];if(p)gerbe(p.x,1,p.z,6,0xffe06a,4,{g:5,s:.34})}
      else if(e==='boite'){p=S.boites[a];if(p){gerbe(p.x,1.3,p.z,16,[0xff5a5a,0xffd23a,0x5affa0,0x5ac8ff,0xc88aff],8,{s:.42})}}
      else if(e==='etincelle')gerbe(k.x,.4,k.z,10,ET[a],7);
      else if(e==='touche')gerbe(k.x,1,k.z,16,[0xfff2b0,0xffffff,0xff9a3a],9);
      else if(e==='boum'){gerbe(k.x,1,k.z,26,[0xff6a1a,0xffd23a,0xfff4dc],13,{s:.6});for(var i=0;i<12;i++)po.plus({x:k.x,y:1,z:k.z,vx:(Math.random()-.5)*9,vy:1+Math.random()*4,vz:(Math.random()-.5)*9,t:.9,s:1.5,k:1.3,c:0x6a6468,a:.6})}
      else if(e==='pschit'&&a)gerbe(a.x,1,a.z,8,[0xff9a3a,0x8a8488],6);
      else if(e==='mur')for(i=0;i<7;i++)po.plus({x:k.x,y:.5,z:k.z,vx:(Math.random()-.5)*10,vy:3+Math.random()*4,vz:(Math.random()-.5)*10,t:.35,s:.2,c:0xffd070,g:20,a:2});
      else if(e==='pose'||e==='remet')for(i=0;i<10;i++){var q=i/10*6.28;po.plus({x:k.x+Math.cos(q)*.9,y:.25,z:k.z+Math.sin(q)*.9,vx:Math.cos(q)*5,vy:.8,vz:Math.sin(q)*5,t:.5,s:.8,k:.8,c:poussiere(),a:.5})}
      else if(e==='figure')gerbe(k.x,1.6,k.z,20,[0xffd23a,0x5ac8ff,0xff6ad8,0x7affa0],9);
      else if(e==='pare')gerbe(k.x,1.2,k.z,18,0x8ae4ff,9);
      else if(e==='out')gerbe(k.x,1.4,k.z,30,[0xff3a2a,0xffd23a,0x3aa0ff],12,{s:.5});
      else if(e==='foudre')att.ecl=1;
      else if(e==='porte'||e==='arrive')confettis(k)};
    function confettis(k){for(var i=0;i<(LEG?24:60);i++)po.plus({x:k.x+(Math.random()-.5)*14,y:5+Math.random()*5,z:k.z+(Math.random()-.5)*14,vx:(Math.random()-.5)*5,vy:2,vz:(Math.random()-.5)*5,t:1.8,s:.34,c:[0xe2361b,0xf3c623,0x3a6ad8,0x3fbf6a,0xff5fae][i%5],g:7,a:2})}
    function poussiere(){return {ville:0xb8b4ae,nuit:0x6a6c84,desert:0xe8c890,plage:0xf0dcb0,neige:0xffffff,foret:M.a==='automne'?0xc8a060:0x9a8a60,volcan:0x6a5a54,canyon:0xd89a6a,bonbon:0xffc8e4,espace:0x9a80e0}[M.deco]}

    /* ---------- le mouvement de chaque kart ---------- */
    var mt=new T.Matrix4(),qt=new T.Quaternion(),vt=V(0,0,0),vs=V(1,1,1),YY=V(0,1,0);
    function bouge(m,dt){var k=m.k,g=m.g,b=m.body,P=m.P,v=k.v||0,r=S.P;g.visible=!(k.out&&S.t-k.out>.35&&(k.outV=1));if(!g.visible)return;
      var y=k.y||0;S.rampes.forEach(function(q){var d=(k.si-q.i);if(d<-NS/2)d+=NS;if(d>NS/2)d-=NS;d*=r.pas;if(d>-4.4&&d<.4&&ab(k.lat)<q.w+.4&&k.sol!==0)y=Math.max(y,(d+4.4)/4.8*1.05)});
      m.y=m.y==null?y:k.sol?m.y+(y-m.y)*Math.min(1,dt*22):y;g.position.set(k.x,m.y,k.z);
      var tr=0;if(k.tourne>0)tr=(k.tour0-k.tourne)/k.tour0*PI*4;else if(k.figure)m.fg=Math.min(1,(m.fg||0)+dt*2.1);if(!k.figure)m.fg=0;if(m.fg>0&&m.fg<1)tr=m.fg*PI*2;
      var dh=X.ang(k.h-(k.m==null?k.h:k.m)),ec=k.lent>0?.62:k.etoile>0?1.12:1;m.e+=(ec-m.e)*Math.min(1,dt*9);g.scale.setScalar(m.e);
      g.rotation.y=k.h+tr+(k.drift?k.drift*.16:0);m.om.position.y=(.045-Math.max(0,k.y||0))/m.e;m.om.material.opacity=k.sol===0||k.y>.05?Math.max(.15,1-(k.y||0)*.28):1;
      m.ro=(m.ro||0)+(((k.st||0)*.07*Math.min(1,ab(v)/20)+(k.drift||0)*.08)-(m.ro||0))*Math.min(1,dt*8);var ac=dt>0?((v-(m.v0||0))/dt):0;m.v0=v;m.ta=(m.ta||0)+(X.borne(ac*.0028,-.07,.07)-(m.ta||0))*Math.min(1,dt*6);if(!k.sol)m.ta=X.borne((k.vy||0)*.022,-.25,.25);
      if(k.sol&&!m.s0&&k.sol!=null)m.ec=.22;m.s0=k.sol;m.ec=Math.max(0,(m.ec||0)-dt*1.3);b.scale.set(1+m.ec*.5,1-m.ec,1+m.ec*.5);
      b.rotation.z=m.ro;b.rotation.x=m.ta;var vib=ab(v)>1?Math.sin(t*38+k.i)*.008*Math.min(1,ab(v)/20):Math.sin(t*26+k.i)*.01,hors=ab(k.lat||0)>W/2+1.2&&k.sol;b.position.y=vib*(hors?7:1);
      for(var i=0;i<4;i++){m.wh[i].children[0].rotation.x-=v*dt/.46;if(i<2)m.wh[i].rotation.y=(k.st||0)*.42*(k.drift?-.6:1)}
      m.vo.rotation.z=(k.st||0)*.9;
      if(P){var s=k.st||0,fi=k.fini||k.fete;P.torso.rotation.z=-s*.14-(k.drift||0)*.1;P.head.rotation.y=s*.34+(k.drift||0)*.25;P.head.rotation.x=k.tourne>0?Math.sin(t*30)*.2:-.04;
        if(k.tourne>0){P.arms[0].rotation.x=P.arms[1].rotation.x=2.7+Math.sin(t*26)*.3}else if(fi&&S.R.mode!=='elim'){var w=Math.sin(t*9+k.i);P.arms[0].rotation.x=2.9+w*.2;P.arms[1].rotation.x=2.9-w*.2;P.elbows[0].rotation.x=P.elbows[1].rotation.x=.15}else{P.arms[0].rotation.x=1.12+s*.16;P.arms[1].rotation.x=1.12-s*.16;P.elbows[0].rotation.x=P.elbows[1].rotation.x=.42;if(k.tirT>0)P.arms[1].rotation.x=2.4}}
      if(m.bal)m.bal.forEach(function(q,i){q[0].visible=q[1].visible=i<k.bal;q[0].rotation.z=Math.sin(t*2+i+k.i)*.12;q[0].position.y=3.15+(i===1?.35:0)+Math.sin(t*2.4+i*2)*.06});
      /* flammes, étincelles, fumée */
      var fx=k.turbo>0;m.fl.visible=fx;if(fx)m.fl.children.forEach(function(f,i){var q=f.userData.b,z=.8+Math.random()*.6;f.scale.set(q[1]*(.9+Math.random()*.3),q[1]*(.9+Math.random()*.3),q[2]*z*(k.tf>1?1.4:1.15))});
      m.f=(m.f||0)+dt;if(m.f>.028&&dt>0&&ab(v)>6){m.f=0;var c=Math.cos(g.rotation.y),n=Math.sin(g.rotation.y);
        function ar(z,dx){return {x:k.x+c*z*1.05+n*1.35,z:k.z-n*z*1.05+c*1.35}}
        if(k.drift&&k.sol){[-1,1].forEach(function(z){var p=ar(z);if(k.dn)for(var j=0;j<(k.dn>1?2:1);j++)po.plus({x:p.x,y:.18,z:p.z,vx:c*z*(2+Math.random()*3)+n*4,vy:2.4+Math.random()*3.4,vz:-n*z*(2+Math.random()*3)+c*4,t:.26+Math.random()*.16,s:.2+k.dn*.05,c:ET[k.dn],g:13,a:2});po.plus({x:p.x,y:.25,z:p.z,vx:(Math.random()-.5)*2,vy:.9,vz:(Math.random()-.5)*2,t:.5,s:.55,k:1.6,c:0xf2f0ee,a:.3});trace(m,z,p,c,n)})}else m.tr=null;
        if(hors)po.plus({x:k.x+n*1.6+(Math.random()-.5)*2,y:.3,z:k.z+c*1.6+(Math.random()-.5)*2,vx:(Math.random()-.5)*3,vy:1.6,vz:(Math.random()-.5)*3,t:.6,s:.7,k:1.5,c:poussiere(),a:.55});
        if(M.a==='orage'&&k.sol&&v>14)[-1,1].forEach(function(z){var p=ar(z);po.plus({x:p.x,y:.2,z:p.z,vx:c*z*1.5+n*3,vy:2.2,vz:-n*z*1.5+c*3,t:.3,s:.42,k:1,c:0xdbe8f4,a:.35})});
        if(k.etoile>0){CO.setHSL((t*.9+Math.random()*.2)%1,1,.65);po.plus({x:k.x+(Math.random()-.5)*2.4,y:.4+Math.random()*2,z:k.z+(Math.random()-.5)*2.4,vy:1,t:.6,s:.45,c:CO.getHex(),a:2})}
        if(fx)po.plus({x:k.x+n*2.3,y:.9+m.y,z:k.z+c*2.3,vx:n*3,vy:.5,vz:c*3,t:.2,s:.45,k:.4,c:0xff8a2a,a:.4});
        if(m.trail){PP.ktSkins.tick(t);CO.setHSL((.86+Math.sin(t*2)*.1+1)%1,1,.6);po.plus({x:k.x+n*2.2,y:.6+m.y,z:k.z+c*2.2,t:.8,s:.6,c:CO.getHex(),a:.5})}}
      var bo=k.boucl>0||k.etoile>0;m.bou.visible=bo;if(bo){var q=m.bou.material.uniforms;if(k.etoile>0){q.c.value.setHSL((t*.8)%1,1,.6);q.o.value=k.etoile<1.5?.35+.35*Math.sin(t*24):.75}else{q.c.value.set(0x5ad0ff);q.o.value=k.boucl<2?.5+.4*Math.sin(t*18):.9}m.bou.scale.setScalar(1+Math.sin(t*5)*.02)}
      if(k.inv>0&&!(k.tourne>0)&&!bo)b.visible=Math.sin(t*34)>-.5;else b.visible=true;m.om.visible=b.visible}
    /* la gomme laissée sur la route */
    function trace(m,z,p,c,n){m.tr=m.tr||{};var o=m.tr[z],a={x0:p.x-c*.19,z0:p.z+n*.19,x1:p.x+c*.19,z1:p.z-n*.19};if(o&&hyp(o.x0-a.x0,o.z0-a.z0)<4){var i=tr.i;tr.i=(i+1)%tr.n;tr.p.set([o.x0,.04,o.z0,o.x1,.04,o.z1,a.x0,.04,a.z0,a.x1,.04,a.z1],i*12);tr.a[i*4]=tr.a[i*4+1]=o.a||0;tr.a[i*4+2]=tr.a[i*4+3]=1;a.a=1;tr.m.geometry.attributes.position.needsUpdate=tr.m.geometry.attributes.al.needsUpdate=true}m.tr[z]=a}

    function objets(s,dt){var i;
      if(sol.cv){s.boites.forEach(function(b,i){var z=b.t>0?b.t<.35?1-b.t/.35:0:1,y=1.35+Math.sin(t*2.2+i)*.14;qt.setFromEuler(new T.Euler(t*.5+i,t*.9+i*.4,0));vs.setScalar(z||.0001);mt.compose(vt.set(b.x,y,b.z),qt,vs);sol.cv.setMatrixAt(i,mt);sol.cc.setMatrixAt(i,mt);var c=cams[0].position;qt.setFromAxisAngle(YY,Math.atan2(c.x-b.x,c.z-b.z));mt.compose(vt,qt,vs);sol.cp.setMatrixAt(i,mt)});sol.cv.instanceMatrix.needsUpdate=sol.cc.instanceMatrix.needsUpdate=sol.cp.instanceMatrix.needsUpdate=true}
      if(sol.pi){s.pieces.forEach(function(b,i){var z=b.t>0?b.t<.3?1-b.t/.3:0:1;qt.setFromAxisAngle(YY,t*2.6+i*.35);vs.setScalar(z||.0001);mt.compose(vt.set(b.x,1.02+Math.sin(t*3+i*.5)*.08,b.z),qt,vs);sol.pi.setMatrixAt(i,mt)});sol.pi.instanceMatrix.needsUpdate=true}
      sol.tp.offset.y=(sol.tp.offset.y-dt*2.4)%1;
      sol.p.forEach(function(o){var h=o.h;if(h.g==='cone'){o.position.set(h.px==null?h.x:h.px,h.py||0,h.pz==null?h.z:h.pz);if(h.vol>0){if(h.py>0){o.rotation.x+=dt*9;o.rotation.z+=dt*6}else o.rotation.x=PI/2;if(h.vol<.1)o.rotation.set(0,0,0)}}
        else if(h.g==='herbe'){var dx=(h.px||h.x)-o.position.x,dz=(h.pz||h.z)-o.position.z;o.position.set(h.px||h.x,1+ab(Math.sin(s.t*3.4+h.ph))*.8,h.pz||h.z);qt.setFromAxisAngle(vt.set(dz,0,-dx).normalize(),hyp(dx,dz)*1.1);if(hyp(dx,dz)>.001)o.quaternion.premultiply(qt)}
        else if(h.g==='rocher'){dx=(h.px||h.x)-o.position.x;dz=(h.pz||h.z)-o.position.z;if(hyp(dx,dz)<5&&hyp(dx,dz)>.001){qt.setFromAxisAngle(vt.set(dz,0,-dx).normalize(),hyp(dx,dz)/2);o.quaternion.premultiply(qt)}o.position.set(h.px||h.x,1.9,h.pz||h.z)}
        else if(h.g==='crabe'){o.position.set(h.px||h.x,ab(Math.sin(s.t*9+h.ph))*.12,h.pz||h.z);o.rotation.z=Math.sin(s.t*9+h.ph)*.06}
        else if(h.g==='feu'){var on=X.feu(s,h,0),av=X.feu(s,h,.7);o.k=(o.k||0)+((on?1:0)-(o.k||0))*Math.min(1,dt*(on?16:9));o.f.forEach(function(f,i){f.visible=o.k>.03;f.scale.set(.85+Math.random()*.3,o.k*(.9+Math.random()*.2),.85+Math.random()*.3);f.position.y=3.5*o.k});o.di.material.color.set(o.c1).multiplyScalar(on?1.2:av?.75+.45*Math.sin(t*26):.5);if(on&&Math.random()<.5)po.plus({x:h.x+(Math.random()-.5)*2,y:1+Math.random()*3,z:h.z+(Math.random()-.5)*2,vy:7,t:.5,s:.5,c:o.c1,a:2})}});
      /* flaques d'huile et fusées */
      while(sol.hu.length<s.huiles.length){var m=new T.Mesh(gTache(9,sol.hu.length+20),std(0x1a1420,.06,.5));m.receiveShadow=true;DY.add(m);sol.hu.push(m)}sol.hu.forEach(function(m,i){var h=s.huiles[i];m.visible=!!h;if(h){var z=Math.min(1,h.age*5)*Math.min(1,h.t*2)*1.7;m.position.set(h.x,.02,h.z);m.scale.set(z,1,z)}});
      while(sol.fu.length<s.fusees.length){m=new T.Mesh(sol.gf||(sol.gf=gFusee()),VC);m.castShadow=true;m.scale.setScalar(1.25);DY.add(m);sol.fu.push(m)}sol.fu.forEach(function(m,i){var h=s.fusees[i];m.visible=!!h;if(h){m.position.set(h.x,1+Math.sin(t*12)*.08,h.z);m.rotation.set(0,h.h,t*7);if(Math.random()<.8){po.plus({x:h.x+Math.sin(h.h)*1.3,y:1,z:h.z+Math.cos(h.h)*1.3,t:.4,s:.6,c:0xff8a2a,a:2});po.plus({x:h.x+Math.sin(h.h)*1.8,y:1,z:h.z+Math.cos(h.h)*1.8,vy:.6,t:.8,s:.8,k:1.4,c:0xe8e4e0,a:.4})}}});
      if(sol.po)sol.po.forEach(function(m,j){var pr=j===(s.pp)%4;m.material.emissiveIntensity=pr?.35+.25*Math.sin(t*6):0})}

    /* ---------- la caméra : derrière le kart, souple, toujours la même à 30 ou 120 images par seconde ---------- */
    function suit(c,k,dt,s,asp){var u=c.userData,por=asp<.8,h=k.m==null?k.h:X.ang(k.m+X.ang(k.h-k.m)*.35),neuf=u.k!==k;if(neuf){u.k=k;u.h=h;u.y=0;u.f=60;u.in=0}
      if(k.tourne>0)h=u.h;u.h=X.ang(u.h+X.ang(h-u.h)*(1-Math.exp(-dt*(k.drift?4.4:6.2))));u.y+=((k.y||0)*.55-u.y)*(1-Math.exp(-dt*7));
      var vf=X.borne(ab(k.v)/43,0,1),di=(por?8.6:6.7)+vf*.9,ht=(por?4.5:3.25),a=u.h,intro=s.t<-.9?X.borne((-s.t-.9)/2.4,0,1):0;intro=intro*intro*(3-2*intro);
      if(k.fini&&!s.net||k.fete){u.tr=(u.tr||0)+dt*.5;a+=Math.min(1,u.tr)*2.3+Math.max(0,u.tr-1)*.3;di=7.6;ht=2.7}else u.tr=0;
      if(s.ciné){a+=Math.sin(t*.22)*.5;di+=1.5+Math.sin(t*.3)*1.2;ht+=.9+Math.sin(t*.17)*.9}
      a+=intro*2.6;di+=intro*3;ht+=intro*1.2;var x=k.x+Math.sin(a)*di,z=k.z+Math.cos(a)*di;
      u.sec=Math.max(0,u.sec-dt*2.4);var se=u.sec*u.sec*.45;c.position.set(x+(Math.random()-.5)*se,ht+u.y+(Math.random()-.5)*se,z+(Math.random()-.5)*se);
      var av=3.6*(1-intro);c.lookAt(k.x-Math.sin(a)*av,1.5+u.y*.8+(por?.4:0),k.z-Math.cos(a)*av);c.rotateZ(-(k.st||0)*.018*vf);
      var fv=(por?72:58)+vf*7+(k.turbo>0?9:0);u.f+=(fv-u.f)*(1-Math.exp(-dt*5));if(ab(c.aspect-asp)>.001||ab(c.fov-u.f)>.02){c.aspect=asp;c.fov=u.f;c.updateProjectionMatrix()}}
    D.tremble=function(k,f){cams.forEach(function(c){if(c.userData.k===k)c.userData.sec=Math.max(c.userData.sec,f)})};
    D.ecran=function(i,x,y,z){vt.set(x,y,z).project(cams[i||0]);return vt.z<1&&ab(vt.x)<1.1?[(vt.x+1)/2,(1-vt.y)/2]:null};

    /* ---------- une image ---------- */
    D.image=function(s,vues,dt){if(s!==S)D.pose(s);t+=dt;var sz=R.getSize(new T.Vector2()),i;deco.tick(dt);if(PP.ktSkins)PP.ktSkins.tick(t);
      sol.k.forEach(function(m){bouge(m,dt)});objets(s,dt);po.pas(dt);
      /* orage : des éclairs au loin */
      if(M.a==='orage'&&dt>0&&(ecT-=dt)<=0){ecT=5+Math.random()*8;att.ecl=1;if(D.tonnerre)D.tonnerre()}att.ecl=Math.max(0,(att.ecl||0)-dt*2.6);var e=att.ecl>0?att.ecl*(.5+.5*Math.sin(att.ecl*30)):0;soleil.hemi.intensity=hemi0+e*4;
      for(i=0;i<vues.length;i++){var v=vues[i],c=camera(i),r=v.r||[0,0,1,1],w=r[2]*sz.x,h=r[3]*sz.y;suit(c,v.k,dt,s,w/h);if(i===0||vues.length>1){soleil.target.position.set(v.k.x-Math.sin(v.k.h)*18,0,v.k.z-Math.cos(v.k.h)*18);soleil.position.copy(soleil.target.position).add(vt.set(att.sp[0],att.sp[1],att.sp[2]));soleil.target.updateMatrixWorld()}
        po.m.material.uniforms.h.value=h*R.getPixelRatio();/* un kart collé à la caméra ne cache pas l'image */sol.k.forEach(function(m){m.vu=m.g.visible;if(m.k!==v.k&&hyp(m.k.x-c.position.x,m.k.z-c.position.z)<3.6)m.g.visible=false});if(vues.length>1){R.setScissorTest(true);R.setViewport(r[0]*sz.x,r[1]*sz.y,w,h);R.setScissor(r[0]*sz.x,r[1]*sz.y,w,h)}R.render(sc,c);sol.k.forEach(function(m){m.g.visible=m.vu})}
      if(vues.length>1){R.setScissorTest(false);R.setViewport(0,0,sz.x,sz.y)}};
    D.scene=function(){return sc};return D};
  window.PP_KART_M.aleat=aleat;window.PP_KART_M.maillage=maillage;
})();

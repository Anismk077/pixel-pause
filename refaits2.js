/* Pixel Pause — mini-jeux refaits de zéro en 3D, lot 2 : Nénuphars, Surf, Saut de nuage, Ricochets */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,K3=PP.K3,T=window.THREE;if(!K3)return;
  var RED=K3.RED,YEL=K3.YEL,BLU=K3.BLU,GRN=K3.GRN,CR=K3.CR,INK=K3.INK,WOOD=K3.WOOD,PUR=K3.PUR,ORA=K3.ORA;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)-(C.keys.ArrowDown||C.keys.KeyS?1:0)}
  var KD={ArrowUp:'u',KeyW:'u',KeyZ:'u',Space:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',KeyQ:'l',ArrowRight:'r',KeyD:'r'};

  /* =====================================================================
     NÉNUPHARS : la grenouille avance rangée par rangée sur une mare sans fin
     ===================================================================== */
  var RW=1.7,LIMX=8.6;
  function frogM(S){var g=M3.group(S),b=M3.group(S,g),gr=S.skin&&S.skin.v||0x4fb54a,bo=M3.sph(S,b,.42,gr,0,.36,0,{r:.5});bo.scale.set(1,.72,1.15);var be=M3.sph(S,b,.33,0xd8efb0,0,.28,-.14,{r:.6});be.scale.set(1,.7,1);
    [-1,1].forEach(function(s){M3.sph(S,b,.16,gr,s*.22,.68,-.24,{r:.5});M3.sph(S,b,.115,0xffffff,s*.23,.71,-.33,{r:.2});M3.sph(S,b,.06,INK,s*.23,.72,-.42,{r:.2});var l=M3.sph(S,b,.2,0x3f9a3e,s*.42,.2,.2,{r:.5});l.scale.set(.7,.7,1.4);var f=M3.sph(S,b,.12,0x3f9a3e,s*.34,.07,-.32,{r:.5});f.scale.set(1.2,.4,1.5);M3.sph(S,b,.06,0xff9a9a,s*.32,.45,-.36,{seg:8})});
    return {g:g,b:b}}
  function pad(S,par,x,r){var g=M3.group(S,par,x,0,0);var c=new T.Mesh(new T.CylinderGeometry(r,r*.95,.12,26,1,false,.28,Math.PI*2-.56),M3.mat(S,0x3f9a4a,.6));c.receiveShadow=true;c.position.y=.04;g.add(c);var i=new T.Mesh(new T.CylinderGeometry(r*.72,r*.72,.02,24,1,false,.34,Math.PI*2-.68),M3.mat(S,0x63bd5c,.6));i.position.y=.11;g.add(i);g.rotation.y=Math.random()*6;return g}
  function flower(S,par,x,z,s){var g=M3.group(S,par,x,.12,z);for(var k=0;k<7;k++){var p=M3.sph(S,g,.14,k%2?0xffb0cf:0xff8ab8,Math.cos(k*.9)*.15,.1,Math.sin(k*.9)*.15,{seg:8});p.scale.set(.6,1.1,.6);p.rotation.set(Math.sin(k*.9)*.7,0,-Math.cos(k*.9)*.7)}M3.sph(S,g,.08,YEL,0,.16,0,{seg:8});g.scale.setScalar(s||1);return g}
  /* une rangée : berge (sûre), nénuphars, nénuphars qui coulent, troncs ou tortues rapides */
  function addRow(S,r){var g=M3.group(S,null,0,0,-r*RW),o={r:r,g:g,t:'bank',it:[],v:0},i,n;
    if(r%8===0){M3.box(S,g,26,.5,RW,0xd9c48a,0,-.13,0);M3.box(S,g,26,.12,RW*.8,0x7fbf5c,0,.12,0);for(i=0;i<9;i++){var x=K.rnd(-12,12);if(Math.abs(x)<LIMX&&i<6)continue;M3.cyl(S,g,.03,.04,1.5,0x4f8a3a,x,.8,K.rnd(-.5,.5),{seg:5});M3.cyl(S,g,.08,.08,.4,0x7a4a2c,x,1.5,g.children[g.children.length-1].position.z,{seg:7})}
      if(r){flower(S,g,-7.6,.3,1.3);flower(S,g,7.4,-.2,1.3)}}
    else{var lv=r/8,d=(r%2?1:-1),ty=K.pick(r<6?['pad','pad','log']:['pad','pad','log','sink','turt']);o.t=ty;var len=ty==='log'?K.rnd(1.7,2.4):ty==='turt'?.85:Math.max(.78,1.12-lv*.03);o.h=len;o.v=d*(ty==='turt'?1.7:ty==='log'?1.2:.9)*(1+Math.min(1.1,lv*.13))*K.rnd(.85,1.15);
      n=ty==='log'?3:r<8?5:4;o.sp=22/n;var sh=K.rnd(0,5);for(i=0;i<n;i++){var e={x:-11+((i*o.sp+sh)%22),k:0,ph:K.rnd(0,6)};
        if(ty==='log'){e.g=M3.group(S,g);var c=M3.cyl(S,e.g,.42,.42,len*2,0x8a5a3a,0,0,0,{seg:12});c.rotation.z=Math.PI/2;[-1,1].forEach(function(s){var q=M3.cyl(S,e.g,.36,.36,.03,0xd9a868,s*len,0,0,{seg:12});q.rotation.z=Math.PI/2});M3.sph(S,e.g,.14,0x5f9a3a,len*.4,.4,.1,{seg:6})}
        else if(ty==='turt'){e.g=M3.group(S,g);var sL=M3.sph(S,e.g,.72,0x2f7a5a,0,.02,0,{seg:14});sL.scale.set(1.05,.5,.95);M3.sph(S,e.g,.24,0x8ac06a,d*.88,.12,0,{seg:10});[[.5,.6],[-.5,.6],[.5,-.6],[-.5,-.6]].forEach(function(p){var f=M3.sph(S,e.g,.2,0x8ac06a,p[0],-.02,p[1],{seg:8});f.scale.y=.4});M3.sph(S,e.g,.05,INK,d*1.02,.2,.12,{seg:6});M3.sph(S,e.g,.05,INK,d*1.02,.2,-.12,{seg:6})}
        else{e.g=pad(S,g,0,len);if(ty==='sink')e.g.children.forEach(function(m,j){m.material=M3.mat(S,j?0xf0c05a:0xc98a3a,.6)});else if(Math.random()<.22)flower(S,e.g,.35,.3,.9)}
        if(Math.random()<.16&&ty!=='sink'){e.fl=M3.group(S,g);M3.sph(S,e.fl,.11,INK,0,0,0,{seg:8});var w=K3.glow(S,0xe8f6ff);[-1,1].forEach(function(s){var q=new T.Mesh(new T.SphereGeometry(.12,6,4),w);q.scale.set(1,.2,.6);q.position.set(s*.13,.08,0);e.fl.add(q)});var hl=K3.ring(S,.3,.05,YEL,.9);hl.rotation.x=0;e.fl.add(hl)}
        o.it.push(e)}}
    S.rows[r]=o}
  function onRow(S,r,x){var o=S.rows[r];if(!o||o.t==='bank')return null;var b=null,bd=9;o.it.forEach(function(e){var q=Math.abs(e.x-x);if(q<o.h+.18&&q<bd&&e.k<.75){bd=q;b=e}});return b}
  function hop(S,w){var f=S.f;if(f.j>0||f.dead>0){S.nx=w;return}var r=f.r,x=f.x;if(w==='u')r++;if(w==='d')r=Math.max(S.bank,r-1);if(w==='l')x-=1.7;if(w==='r')x+=1.7;x=K.clamp(x,-LIMX,LIMX);
    /* petit coup de pouce : si on vise juste à côté d'un nénuphar, on atterrit dessus */
    var o=S.rows[r];f.r0=f.r;f.x0=f.x;f.r1=r;f.x1=x;f.on=null;f.j=.24;S.fr.g.rotation.y={u:0,d:Math.PI,l:Math.PI/2,r:-Math.PI/2}[w];K.sfx('tick')}
  function frogDie(S,C,why){var f=S.f;if(f.dead>0)return;f.dead=1.1;f.j=0;S.life--;S.cb=0;K.sfx('lose');C.shake(6);var z=-f.r*RW;K3.burst(S,f.x,.2,z,[0xffffff,0x9fe0f0,BLU],{n:34,sp:3.5,up:7,s:.17});K3.label(S,f.x,1.8,z,why,'#ffffff',1.2);S.fr.g.visible=false}
  K3.game({id:'mjgrenouille',fov:42,camK:5,
    intro:'Fais avancer la grenouille le plus loin possible sur la mare. Tout dérive : saute au bon moment ! Les nénuphars <b>orange coulent</b> si tu restes dessus. Gobe les mouches pour des points. Chaque berge est un point de passage, mais ne traîne pas : le <b>héron</b> te suit. 3 vies.',
    keys:'Flèches / ZQSD : sauter dans les 4 directions · <kbd>Espace</kbd> ou clic devant toi : avancer',
    init:function(S){K3.world(S,{sky:0xbfe8e0,top:0x6fbfd8,ground:false,near:26,far:48,shadow:16});K3.water(S,{c:0x2f8a96,l:0x9fe6da,far:0xbfe8e0,fade:52,y:-.06});S.wm=S.scene.children[S.scene.children.length-1];
      S.rows=[];for(var r=0;r<15;r++)addRow(S,r);S.fr=frogM(S);S.f={r:0,x:0,j:0,on:null,dead:0};S.bank=0;S.best=0;S.life=3;S.flies=0;S.cz=0;S.he=-5;S.cb=0;S.nx=null;
      var h=S.hm=M3.group(S,null,0,0,8);[-.35,.35].forEach(function(x){M3.cyl(S,h,.06,.06,2.4,0xe8a030,x,1.2,0,{seg:6})});var b=M3.sph(S,h,.9,0x8fa3b0,0,2.9,.3);b.scale.set(.9,.8,1.3);[-1,1].forEach(function(s){var w=M3.sph(S,h,.7,0x5f7484,s*.75,3,.5,{seg:12});w.scale.set(.25,.6,1.3)});var n=M3.cyl(S,h,.14,.24,1.6,0xe8eef0,0,3.9,-.65,{seg:10});n.rotation.x=-.35;M3.sph(S,h,.32,0xe8eef0,0,4.7,-.95);var k=M3.cone(S,h,.13,1.3,YEL,0,4.55,-1.75,{seg:8});k.rotation.x=-Math.PI/2-.15;[-.2,.2].forEach(function(x){M3.sph(S,h,.07,INK,x,4.8,-1.15,{seg:8})});h.traverse(function(o){if(o.isMesh)o.castShadow=true})},
    view:function(S,C,k){S.cz+=((-S.f.r*RW)-S.cz)*k;var x=S.f.x*.25;M3.cam(C,x,10.6,S.cz+7.6,x,0,S.cz-3.4,1);M3.follow(S,0,S.cz);S.dome.position.z=S.cz;S.wm.position.z=S.cz-20},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Rangée <b>'+S.best+'</b></span><span>Mouches <b>'+S.flies+'</b></span><span>Vies <b>'+K3.hearts(S.life,3)+'</b></span>'},
    step:function(S,C,dt){var f=S.f,g=S.fr;
      while(S.rows.length<S.best+15)addRow(S,S.rows.length);
      S.rows.forEach(function(o,i){if(!o)return;if(o.r<S.best-9&&o.r<S.bank-1){S.scene.remove(o.g);S.rows[i]=null;return}o.it.forEach(function(e){e.x+=o.v*dt;if(e.x>11)e.x-=22;if(e.x<-11)e.x+=22;if(o.t==='sink'){if(f.on===e&&f.j<=0)e.k=Math.min(1,e.k+dt/1.5);else e.k=Math.max(0,e.k-dt*.5)}
          var dip=o.t==='sink'?e.k:0;e.g.position.set(e.x,(o.t==='log'?.02:0)+Math.sin(S.t*2+e.ph)*.03-dip*.5,0);if(e.fl)e.fl.position.set(e.x+Math.sin(S.t*3+e.ph)*.15,.85+Math.sin(S.t*5+e.ph)*.12,0)})});
      if(f.dead>0){f.dead-=dt;if(f.dead<=0){if(S.life<=0){S.end('La grenouille a atteint la rangée <b>'+S.best+'</b> et gobé <b>'+S.flies+'</b> mouches.<br>Score <b>'+S.score+'</b>');return}f.r=S.bank;f.x=0;f.on=null;S.he=S.bank-6;g.g.visible=true;S.nx=null}else return}
      if(f.j>0){f.j-=dt;var u=K.clamp(1-f.j/.24,0,1);
        if(f.r1!==f.r0||f.r1%8===0||1){var x=f.x0+(f.x1-f.x0)*u,z=-(f.r0+(f.r1-f.r0)*u)*RW;g.g.position.set(x,.12+Math.sin(u*Math.PI)*.95,z);g.b.scale.set(1-.15*Math.sin(u*Math.PI),1+.3*Math.sin(u*Math.PI),1.12)}
        if(f.j<=0){f.r=f.r1;f.x=f.x1;var o=S.rows[f.r];g.b.scale.set(1.2,.7,1.1);if(o.t!=='bank'){f.on=onRow(S,f.r,f.x);if(!f.on){frogDie(S,C,'PLOUF !');return}f.off=K.clamp(f.x-f.on.x,-o.h*.8,o.h*.8);K3.burst(S,f.x,.1,-f.r*RW,0xcdf4ee,{n:6,sp:2,up:2,s:.09})}
          if(f.r>S.best){S.best=f.r;S.add(5);if(o.t==='bank'){S.bank=f.r;S.add(50);K.sfx('win');C.pop('Berge ! +50','#3fe09a','54px');K3.burst(S,f.x,.6,-f.r*RW,K3.CONF,{n:36,sp:4,up:7});S.he=Math.min(S.he,f.r-5)}}
          if(f.on&&f.on.fl){S.rows[f.r].g.remove(f.on.fl);f.on.fl=null;S.flies++;S.add(20);K.sfx('eat');K3.label(S,f.x,1.9,-f.r*RW,'MIAM +20','#f3c623',1.1)}
          if(S.nx){var w=S.nx;S.nx=null;hop(S,w)}}}
      else{if(f.on){f.x=f.on.x+f.off;if(f.on.k>=.95){frogDie(S,C,'IL A COULÉ !');return}if(Math.abs(f.x)>LIMX+1){frogDie(S,C,'EMPORTÉE !');return}}g.b.scale.lerp(new T.Vector3(1,1+Math.sin(S.t*6)*.03,1),Math.min(1,dt*12));g.g.position.set(f.x,(S.rows[f.r].t==='bank'?.18:S.rows[f.r].t==='log'?.42:S.rows[f.r].t==='turt'?.34:.1)-(f.on?f.on.k*.5:0),-f.r*RW)}
      /* héron : avance toujours, de plus en plus vite */
      S.he+=dt*Math.min(.95,.3+S.best*.008);S.he=Math.max(S.he,f.r-7.5);S.hm.position.set(S.hm.position.x+(f.x-S.hm.position.x)*Math.min(1,dt*2),-.4,-S.he*RW);S.hm.rotation.z=Math.sin(S.t*4)*.05;
      var gap=f.r-S.he;if(gap<1.2){K3.burst(S,f.x,.8,-f.r*RW,GRN,{n:14});frogDie(S,C,'CROQUÉE !');S.he-=5;return}
      K3.say(S,'t',gap<3.2?'<span class="tag" style="background:#e2361b">Le héron arrive, avance !</span>':'')},
    key:function(S,k,down){if(down&&KD[k])hop(S,KD[k])},
    mouse:function(S,t,x,y,C){if(t!=='down')return;var p=M3.ground(C,x,y,0);if(!p){hop(S,'u');return}var dx=p.x-S.f.x,dz=-S.f.r*RW-p.z;hop(S,Math.abs(dx)>Math.abs(dz)*1.1&&Math.abs(dx)>.9?(dx>0?'r':'l'):dz<-.9?'d':'u')}});

  /* =====================================================================
     SURF : on monte et descend la vague, on décolle à la crête, on fait des figures
     ===================================================================== */
  /* profil de la vague : u=0 en bas, u=1 à la crête ; renvoie [z, y] */
  function wz(u){return 4.2-u*6.4}function wy(u){return Math.pow(u,1.9)*4.6}
  var SN=46,SV=[.0,.12,.24,.36,.48,.6,.72,.84,.93,1];
  function wob(S,x){return Math.sin((x+S.d)*.21)*.28+Math.sin((x+S.d)*.09+2)*.35}
  function hp(S,x,u){var k=1+wob(S,x)*.22;return [wz(u),wy(u)*k]}
  function star3(S,par,c){var sh=new T.Shape();for(var i=0;i<10;i++){var a=i*Math.PI/5+Math.PI/2,r=i%2?.17:.38;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}var m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false}),M3.mat(S,c,.3,.2));m.castShadow=true;(par||S.scene).add(m);return m}
  function surfHit(S,C,t){S.life--;S.inv=1.8;S.cb=0;K.sfx('crash');C.shake(9);K3.label(S,S.x,4.5,2,t,'#ff6a4a',1.7);K3.burst(S,S.x,S.py+.5,S.pz,[0xffffff,0x9fe0f0],{n:40,sp:5,up:7,s:.2});if(S.life<=0){S.end('Tu as surfé <b>'+Math.round(S.d/2)+' m</b>.<br>Meilleure figure : <b>'+(S.bt||'aucune')+'</b> · Score <b>'+S.score+'</b>');return true}return false}
  K3.game({id:'mjsurf',fov:48,camK:4,
    intro:'Monte et descends sur la vague. Descends pour prendre de la vitesse, remonte et <b>décolle à la crête</b> ! En l\'air, tourne avec ← → et retombe dans le bon sens (la planche devient verte). Attrape les étoiles, évite les rochers et les ailerons. 3 vies.',
    keys:'<kbd>↑</kbd> <kbd>↓</kbd> monter, descendre (ou la souris, le doigt) · en l\'air : <kbd>←</kbd> <kbd>→</kbd> tourner, <kbd>Espace</kbd> attraper la planche',
    init:function(S){K3.world(S,{sky:0xffe0b0,top:0x3f9be0,ground:false,near:60,far:150,shadow:12});K3.water(S,{c:0x1f86b0,l:0x9fe6f0,far:0xffe0b0,fade:120,y:-.05});S.d=0;
      var sun=new T.Mesh(new T.CircleGeometry(9,40),new T.MeshBasicMaterial({color:0xfff3c8,fog:false,toneMapped:false}));sun.position.set(26,13,-120);S.scene.add(sun);
      var is=M3.group(S,null,-34,0,-95);M3.cone(S,is,16,13,0x5f9a6a,0,5,0,{seg:9});M3.cone(S,is,11,8,0x4f8a5a,14,3,4,{seg:8});S.isl=is;K3.clouds(S,7,16,-90,150);
      var ge=new T.BufferGeometry(),p=new Float32Array((SN+1)*(SV.length+2)*3),c=new Float32Array(p.length),ix=[],V=SV.length+2;for(var i=0;i<SN;i++)for(var j=0;j<V-1;j++){var a=i*V+j;ix.push(a,a+V,a+1,a+1,a+V,a+V+1)}ge.setAttribute('position',new T.BufferAttribute(p,3));ge.setAttribute('color',new T.BufferAttribute(c,3));ge.setIndex(ix);S.wg=ge;S.wv=new T.Mesh(ge,new T.MeshStandardMaterial({vertexColors:true,roughness:.32,side:T.DoubleSide}));S.wv.receiveShadow=true;S.wv.frustumCulled=false;S.scene.add(S.wv);
      S.fo=K3.inst(S,new T.IcosahedronGeometry(.42,1),0xffffff,Array.from({length:SN*2},function(){return {s:1}}),{noShadow:true,mat:new T.MeshBasicMaterial({color:0xffffff})});
      S.bo=M3.group(S);var sk=S.skin||{},sc=S.sc=sk.v||YEL,b=M3.sph(S,S.bo,1,sc,0,0,0,{r:.35,seg:24});b.scale.set(1.25,.07,.32);S.bm=b;b.material=new T.MeshStandardMaterial({color:sc,roughness:.35});M3.box(S,S.bo,2.2,.03,.07,sk.v2||RED,0,.07,0);M3.cone(S,S.bo,.12,.3,INK,-.95,-.15,0,{seg:5}).rotation.x=Math.PI;
      S.p=M3.perso(S,{par:S.bo,scale:.9});S.p.g.position.y=.06;S.p.yaw=S.p.g.rotation.y=-Math.PI/2+.5;S.p.sh.visible=false;
      S.x=-4.5;S.u=.35;S.vu=0;S.air=false;S.rot=0;S.ob=[];S.sp=1.2;S.life=3;S.inv=0;S.cb=0;S.my=null;S.v=11;wave(S)},
    view:function(S,C,k){var y=S.air?S.py:1.5+S.u*1.8;M3.cam(C,S.x+3.2,5.6+(y-2)*.45,15.5,S.x+4.2,1.9+(y-2)*.45,-1,k)},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Distance <b>'+Math.round(S.d/2)+' m</b></span><span>Figures d\'affilée <b>×'+Math.max(1,S.cb)+'</b></span><span>Vies <b>'+K3.hearts(S.life,3)+'</b></span>'},
    step:function(S,C,dt){var V0=11+Math.min(10,S.t*.09);S.v+=(V0+(1-S.u)*3-S.v)*Math.min(1,dt*1.5);var mvx=S.v*dt;S.d+=mvx;S.water.uniforms.off.value.x=S.d;S.isl.position.x-=mvx*.03;if(S.isl.position.x<-110)S.isl.position.x=110;S.inv-=dt;
      S.dm=(S.dm||0)+mvx;if(S.dm>=20){S.dm-=20;S.add(5)}
      wave(S);
      if(!S.air){var i=ud(C);if(i)S.my=null;if(S.my!=null)i=K.clamp((S.my-S.u)*5,-1,1);S.vu+=i*3.6*dt;S.vu-=.35*dt;S.vu*=Math.pow(.22,dt);S.u+=S.vu*dt;if(S.u<0){S.u=0;S.vu=0}
        if(S.u>=1){S.air=true;S.vy=5.6+Math.min(1,S.vu)*4.6;var q=hp(S,S.x,1);S.py=q[1]+.1;S.pz=q[0];S.rot=0;S.gr=0;S.at=0;K.sfx('boost');K3.burst(S,S.x,S.py,S.pz,0xffffff,{n:18,sp:3,up:4,s:.18})}
        else{var h=hp(S,S.x,S.u);S.pz=h[0];S.py=h[1]+.14;var sl=Math.atan2(wy(Math.min(1,S.u+.05))-wy(Math.max(0,S.u-.05)),.64);S.bo.rotation.set(sl*.9,S.vu*.75,-wob(S,S.x)*.1);
          if(Math.random()<dt*50)K3.burst(S,S.x-1.1,S.py,S.pz,0xffffff,{n:1,sp:1.2,up:2+S.vu,s:.16,l:.5})}}
      if(S.air){S.at+=dt;S.vy-=11.5*dt;S.py+=S.vy*dt;var r=lr(C);S.rv=(S.rv||0)+(r*7.6-(S.rv||0))*Math.min(1,dt*9);S.rot+=S.rv*dt;var gb=C.keys.Space||C.keys.ArrowUp;if(gb)S.gr+=dt;S.bo.rotation.set(.35,-S.rot,gb?.45:.12);var top=hp(S,S.x,.92),a=Math.abs(((S.rot%6.2832)+9.4248)%6.2832-Math.PI),ok=a<.75;S.bm.material.color.setHex(ok?GRN:RED);
        if(S.vy<0&&S.py<=top[1]+.1){S.air=false;S.u=.9;S.vu=-.95;S.rv=0;S.bm.material.color.setHex(S.sc);
          if(!ok){if(surfHit(S,C,'CHUTE !'))return}
          else{var n=Math.round(Math.abs(S.rot)/6.2832),pt=n*n*40+Math.round(Math.min(1.5,S.gr)*30)+(S.at>.7?10:0),nm=[];if(n)nm.push(n*360+'°');if(S.gr>.25)nm.push('GRAB');
            if(nm.length){S.cb++;pt*=Math.min(5,S.cb);S.add(pt);var tx=nm.join(' + ');if(pt>(S.bp||0)){S.bp=pt;S.bt=tx+' (+'+pt+')'}C.pop(tx+'  +'+pt,'#f3c623','60px');K.sfx('win');K3.burst(S,S.x,S.py+1,S.pz,K3.CONF,{n:26,sp:4,up:6})}else{S.cb=0;S.add(5);K.sfx('hit')}}
          K3.burst(S,S.x,S.py,S.pz,0xffffff,{n:22,sp:4,up:4,s:.2})}}
      S.bo.position.set(S.x,S.py,S.pz);S.bo.visible=!(S.inv>0&&Math.floor(S.t*14)%2);M3.anim(S.p,dt,{});if(S.p.P){var w=S.air&&S.gr>0;S.p.P.legs[0].rotation.x=.75;S.p.P.legs[1].rotation.x=w?1.2:.25;S.p.P.knees[0].rotation.x=-1;S.p.P.knees[1].rotation.x=w?-1.6:-.7;S.p.m.position.y=w?-.3:-.13;M3.arms(S.p,0,-1.25+Math.sin(S.t*3)*.15,w?.6:0,w?.4:1.25+Math.sin(S.t*3+1)*.15)}
      /* étoiles en courbe, rochers, ailerons */
      S.sp-=mvx;if(S.sp<=0){var k=Math.random();if(k<.5){var u0=K.rnd(.1,.75),am=K.rnd(-.25,.25);for(var j=0;j<5;j++)S.ob.push({t:'s',x:34+j*1.7,u:K.clamp(u0+Math.sin(j*.6)*am,.05,.9),m:star3(S,null,YEL)})}
          else if(k<.62)for(j=0;j<3;j++)S.ob.push({t:'s',x:34+j*1.5,u:1,y:2.3+(j===1?.5:0),m:star3(S,null,PUR),v:25});
          else{var fin=S.t>20&&Math.random()<.4,g=M3.group(S);if(fin){var f=M3.cone(S,g,.55,1.5,0x4a5560,0,.5,0,{seg:4});f.scale.z=.3;f.rotation.z=.35}else{var ro=new T.Mesh(new T.DodecahedronGeometry(.8,0),M3.mat(S,0x5a5856));ro.castShadow=true;ro.position.y=.2;ro.scale.y=1.2;ro.rotation.y=Math.random()*6;g.add(ro);M3.sph(S,g,.95,0xffffff,0,-.1,0,{seg:12}).scale.y=.25}S.ob.push({t:'r',x:34,u:K.rnd(.05,.85),m:g,f:fin?K.rnd(.5,.9):0,ph:K.rnd(0,6)})}
        S.sp=K.rnd(7,13)}
      S.ob=S.ob.filter(function(o){o.x-=mvx;if(o.f)o.u=K.clamp(o.u+Math.sin(S.t*1.6+o.ph)*o.f*dt,.03,.9);var h=hp(S,o.x,o.u);o.m.position.set(o.x,h[1]+(o.y||0)+(o.t==='s'?.65:.05),h[0]);if(o.t==='s')o.m.rotation.y+=dt*3;
        var dx=Math.abs(o.x-S.x),dy=Math.abs(o.m.position.y-S.py-.5),dz=Math.abs(h[0]-S.pz),kill=o.x<-24;
        if(o.t==='s'&&dx<1.1&&(S.air?dy<1.5&&dz<2:dz<.95&&dy<1.4)){S.add(o.v||10);K.sfx('pickup');K3.burst(S,o.x,o.m.position.y,h[0],o.v?PUR:YEL,{n:8,sp:3,up:3,s:.12});kill=true}
        if(o.t==='r'&&!S.air&&S.inv<=0&&dx<1.05&&dz<.72){kill=true;if(surfHit(S,C,o.f?'AILERON !':'ROCHER !'))return false}
        if(kill)S.scene.remove(o.m);return !kill});if(S.over)return;
      K3.say(S,'b',S.air?'<span class="tag">← → tourner · Espace : grab</span>':S.t<9?'<span class="tag">Descends, puis remonte à fond pour décoller</span>':'')},
    mouse:function(S,t,x,y,C){if(S.air){if(t!=='up'){var d=(x-480)/200;C.keys.ArrowLeft=d<-.5;C.keys.ArrowRight=d>.5}else C.keys.ArrowLeft=C.keys.ArrowRight=false;return}C.keys.ArrowLeft=C.keys.ArrowRight=false;if(t==='down'||t==='move')S.my=K.clamp((430-y)/300,-.1,1.15)}});
  var c1=new T.Color(0x0f6f9f),c2=new T.Color(0x2fb0c0),c3=new T.Color(0xa8f0e4),ct=new T.Color();
  function wave(S){var P=S.wg.attributes.position.array,Co=S.wg.attributes.color.array,V=SV.length+2,n=0;for(var i=0;i<=SN;i++){var x=-26+i*1.5;for(var j=0;j<V;j++){var y,z,h;if(j<SV.length){h=hp(S,x,SV[j]);z=h[0];y=h[1]}else if(j===SV.length){h=hp(S,x,1);z=h[0]-1.4;y=h[1]*.9}else{z=-9;y=-.3}
          var st=Math.sin((x+S.d)*.8+j*1.3)*.5+Math.sin((x+S.d)*.33-j*.7)*.5,u=Math.min(1,j/(SV.length-1));if(u<.45)ct.copy(c1).lerp(c2,u/.45);else ct.copy(c2).lerp(c3,(u-.45)/.55);if(st>.55)ct.lerp(c3,.45);P[n]=x;P[n+1]=y;P[n+2]=z;Co[n]=ct.r;Co[n+1]=ct.g;Co[n+2]=ct.b;n+=3}}
    S.wg.attributes.position.needsUpdate=true;S.wg.attributes.color.needsUpdate=true;S.wg.computeVertexNormals();
    for(i=0;i<SN*2;i++){var fx=-26+((i*.75-S.d*1)%69+69)%69,q=hp(S,fx,i%2?1:.96);K3.put(S.fo,i,{x:fx,y:q[1]+.05+Math.sin(S.t*5+i)*.1,z:q[0]-.15+(i%3)*.12,s:.55+((i*7)%5)*.13})}}

  /* =====================================================================
     SAUT DE NUAGE : on voit où on va atterrir, les nuages ont des caractères différents
     ===================================================================== */
  var CT={n:0xffffff,m:0xcfe6ff,p:0xffd0e4,o:0x7a8496,g:0xffe28a};
  function cloud(S,x,z,r,t){var g=M3.group(S,null,x,0,z),l=[],n=9;for(var i=0;i<n;i++){var a=i/n*6.283;l.push({x:Math.cos(a)*r*.62,y:-.42,z:Math.sin(a)*r*.62,sx:r*.5,sy:.42,sz:r*.5})}l.push({x:0,y:-.36,z:0,sx:r*.85,sy:.36,sz:r*.85});K3.inst(S,new T.IcosahedronGeometry(1,2),CT[t],l,{par:g,r:1});
    var ri=new T.Mesh(new T.RingGeometry(r*.24,r*.32,26),new T.MeshBasicMaterial({color:RED,toneMapped:false,transparent:true,opacity:.85}));ri.rotation.x=-Math.PI/2;ri.position.y=.03;g.add(ri);
    if(t==='g'){var s=star3(S,g,YEL);s.position.y=1.2;g.userData.s=s}g.userData={r:r,t:t,x:x,z:z,s:g.userData.s,ph:K.rnd(0,6),k:1,on:0};return g}
  function nextC(S){var l=S.cl[S.cl.length-1],n=S.nn++,lv=n/10,d=n<2?0:K.pick([0,0,1,-1]),q=K.rnd(3.4,Math.min(7.6,4.6+lv*.7)),r=Math.max(.95,1.75-lv*.09),t='n';if(n>4){var k=Math.random();t=k<.2?'m':k<.36?'p':k<.52&&n>9?'o':k<.64?'g':'n'}
    var a=d*.75,u=l.userData;S.cl.push(cloud(S,u.x+Math.sin(a)*q,u.z-Math.cos(a)*q,r,t))}
  K3.game({id:'m3nuages',fov:46,camK:3,
    intro:'Ton perso saute de nuage en nuage. Maintiens pour prendre de l\'élan : le <b>rond jaune</b> montre où tu vas tomber, relâche quand il est sur le nuage. Au centre, c\'est « Pile ! » et ça s\'enchaîne. Bleu : il bouge. Rose : il te renvoie plus haut. Gris : il s\'évapore. Doré : bonus. 3 vies.',
    keys:'Maintiens <kbd>Espace</kbd>, le clic ou le doigt, puis relâche',
    init:function(S){K3.world(S,{sky:0xcfeaff,top:0x3f8fe0,ground:false,near:30,far:80,shadow:14});S.scene.add(new T.AmbientLight(0xffffff,.35));S.bg=K3.clouds(S,12,-9,-20,90);S.bg.position.y=-4;S.nn=0;S.cl=[cloud(S,0,0,2,'n')];S.nn=1;for(var i=0;i<4;i++)nextC(S);S.old=[];
      S.p=M3.perso(S,{});S.x=S.z=0;S.st='idle';S.ch=0;S.hold=false;S.life=3;S.cb=0;S.nb=0;S.mk=K3.ring(S,.5,.13,YEL,1);S.mk.renderOrder=3;S.mk.visible=false;S.dots=K3.inst(S,new T.SphereGeometry(.07,8,6),0xffffff,Array.from({length:12},function(){return {s:0}}),{noShadow:true,mat:new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})});
      S.ba=[];for(i=0;i<4;i++){var g=M3.group(S,null,K.rnd(-22,22),K.rnd(-3,7),-20-i*16);var b=M3.sph(S,g,2.1,[RED,YEL,PUR,GRN][i],0,3,0);b.scale.y=1.12;M3.box(S,g,.9,.7,.9,WOOD,0,0,0);[-.4,.4].forEach(function(x){M3.cyl(S,g,.02,.02,1.4,INK,x,.95,0,{seg:4})});S.ba.push(g)}S.cx=0;S.cz=0},
    view:function(S,C,k){var n=S.cl[1].userData,tx=(S.x+n.x)/2,tz=(S.z+n.z)/2;S.cx+=(tx-S.cx)*k;S.cz+=(tz-S.cz)*k;M3.cam(C,S.cx+5.6,7.4,S.cz+8.6,S.cx,.2,S.cz-.6,1);M3.follow(S,S.cx,S.cz);S.dome.position.set(S.cx,0,S.cz);S.bg.position.x=S.cx;S.bg.position.z=S.cz},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Nuages <b>'+S.nb+'</b></span><span>Pile d\'affilée <b>×'+Math.max(1,S.cb)+'</b></span><span>Vies <b>'+K3.hearts(S.life,3)+'</b></span>'},
    step:function(S,C,dt){var h=!!(C.keys.Space||C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ||S.hold),p=S.p,c0=S.cl[0],c1=S.cl[1],u=c1.userData,MAX=9;
      S.cl.forEach(function(c,i){var q=c.userData;if(q.t==='m'&&i){var o=Math.sin(S.t*1.5+q.ph)*1.3;c.position.x=q.x+o}c.position.y=Math.sin(S.t*1.4+q.ph)*.05-(i?0:q.dip||0);if(q.dip)q.dip=Math.max(0,q.dip-dt*1.4);if(q.s)q.s.rotation.y+=dt*3});
      S.old=S.old.filter(function(c){c.position.y-=dt*2.4;c.scale.multiplyScalar(Math.pow(.35,dt));if(c.position.y>-7)return true;S.scene.remove(c);return false});
      var tx=c1.position.x,tz=c1.position.z,dx=tx-S.x,dz=tz-S.z,l=Math.hypot(dx,dz)||1;
      if(S.st==='idle'||S.st==='ch'){M3.face(p,dx,dz);var q0=c0.userData;if(q0.t==='o'){q0.on+=dt;c0.scale.setScalar(Math.max(.2,1-q0.on/4.2));if(q0.on>4){S.st='fall';S.vy=0;S.mk.visible=false}}}
      if(S.st==='idle'&&h&&!S.lk){S.st='ch';S.ch=0;S.cd=1}if(!h)S.lk=false;
      if(S.st==='ch'){S.ch+=dt*.72*S.cd;if(S.ch>=1){S.ch=1;S.cd=-1}if(S.ch<=0){S.ch=0;S.cd=1}var q=1.2+S.ch*(MAX-1.2),ex=S.x+dx/l*q,ez=S.z+dz/l*q;p.m.scale.y=.95*(1-S.ch*.18);S.mk.visible=true;S.mk.position.set(ex,.09,ez);S.mk.scale.setScalar(1+Math.sin(S.t*12)*.08);for(var i=0;i<12;i++){var v=(i+1)/13;K3.put(S.dots,i,{x:S.x+(ex-S.x)*v,y:Math.sin(v*Math.PI)*(1.2+q*.22)+.1,z:S.z+(ez-S.z)*v,s:1})}
        if(!h){S.st='jump';S.jt=0;S.ju=.52+q*.035;S.x0=S.x;S.z0=S.z;S.ex=ex;S.ez=ez;S.hh=1.2+q*.22;p.st.jump=1;p.m.scale.y=.95;K.sfx('ui');S.mk.visible=false;for(i=0;i<12;i++)K3.put(S.dots,i,{s:0});c0.userData.dip=.3;K3.burst(S,S.x,.1,S.z,0xffffff,{n:10,sp:2,up:1.5,s:.2})}}
      if(S.st==='jump'){S.jt+=dt/S.ju;var k=Math.min(1,S.jt);S.x=S.x0+(S.ex-S.x0)*k;S.z=S.z0+(S.ez-S.z0)*k;p.g.position.y=Math.sin(k*Math.PI)*S.hh;if(k>=1)land(S,C,c1)}
      else if(S.st==='bounce'){S.bv-=16*dt;S.by+=S.bv*dt;p.g.position.y=S.by;if(S.by<=0){S.by=0;p.g.position.y=0;S.st='idle'}}
      else if(S.st==='fall'){S.vy-=22*dt;p.g.position.y+=S.vy*dt;p.m.rotation.x+=dt*4;if(p.g.position.y<-9){S.life--;S.cb=0;K.sfx('lose');if(S.life<=0){S.end('Tu as traversé <b>'+S.nb+'</b> nuages.<br>Score <b>'+S.score+'</b>');return}var c=S.cl[0];c.scale.setScalar(1);c.userData.on=0;c.userData.x=c.position.x;S.x=c.position.x;S.z=c.position.z;p.m.rotation.x=0;p.g.position.y=2.4;S.st='bounce';S.by=2.4;S.bv=0;S.lk=true;C.pop('Encore '+S.life+(S.life>1?' vies':' vie'),'#f1ece2','50px')}}
      if(S.st==='idle')p.g.position.y=c0.position.y;p.g.position.x=S.x;p.g.position.z=S.z;M3.anim(p,dt,{jumpSpeed:1.7});if(S.st==='ch')M3.arms(p,-.9*S.ch,null,-.9*S.ch,null);
      K3.say(S,'b',S.st==='ch'?K3.bar('Relâche quand le rond est sur le nuage',S.ch):S.nb<2?'<span class="tag">Maintiens pour prendre de l\'élan</span>':'')},
    mouse:function(S,t){if(t==='down')S.hold=true;if(t==='up')S.hold=false}});
  function land(S,C,c1){var q=c1.userData,d=K.dist(S.x,S.z,c1.position.x,c1.position.z);if(d>q.r+.12){S.st='fall';S.vy=0;K.sfx('die');K3.label(S,S.x,1.4,S.z,'RATÉ !','#e2361b',1.1);return}
    S.nb++;var pf=d<.5,pt=10;if(pf){S.cb++;pt+=5*Math.min(6,S.cb);K.sfx('pickup');K3.label(S,S.x,2.6,S.z,'PILE ! +'+pt,'#f3c623',1.3);K3.burst(S,S.x,.4,S.z,K3.CONF,{n:18,sp:3.5,up:5})}else{S.cb=0;K.sfx('hit');K3.label(S,S.x,2.6,S.z,'+'+pt,'#ffffff',1)}
    if(q.t==='g'){pt+=30;c1.remove(q.s);K.sfx('win');K3.label(S,S.x,3.4,S.z,'BONUS +30','#f3c623',1.1)}S.add(pt);q.dip=.45;q.x=c1.position.x;q.t0=q.t;if(q.t==='m')q.t='n';K3.burst(S,S.x,.1,S.z,0xffffff,{n:12,sp:2.5,up:2,s:.22});
    S.old.push(S.cl.shift());nextC(S);if(q.t==='p'){S.st='bounce';S.by=.01;S.bv=8;S.p.st.jump=1;S.add(5);K.sfx('boost')}else S.st='idle';if(S.nb%10===0){C.pop(S.nb+' nuages !','#3fe09a');if(S.life<3){S.life++;K3.label(S,S.x,3.8,S.z,'+1 VIE','#e2361b',1.1)}}}

  /* =====================================================================
     RICOCHETS : on vise, on dose, puis on RELANCE le galet à chaque rebond
     ===================================================================== */
  function duck(S,x,z){var g=M3.group(S,null,x,0,z);var b=M3.sph(S,g,.5,YEL,0,.3,0,{r:.35});b.scale.set(1,.75,1.25);M3.sph(S,g,.33,YEL,0,.85,-.38,{r:.35});M3.cone(S,g,.12,.28,ORA,0,.82,-.78,{seg:6}).rotation.x=-Math.PI/2;[-.14,.14].forEach(function(a){M3.sph(S,g,.055,INK,a,.95,-.64,{seg:6})});g.rotation.y=K.rnd(0,6);return g}
  function lake(S){(S.tg||[]).forEach(function(o){S.scene.remove(o.g)});S.tg=[];for(var i=0;i<9;i++){var z=-12-i*9.5-K.rnd(0,3),x=K.rnd(-2.6,2.6)*(1+i*.12),t=i%3===2?'duck':'ring',g;if(t==='ring'){g=M3.group(S,null,x,0,z);var r=new T.Mesh(new T.TorusGeometry(1.15,.16,10,30),M3.mat(S,i%2?RED:PUR,.4));r.castShadow=true;r.position.y=.95;g.add(r)}else g=duck(S,x,z);S.tg.push({g:g,x:x,z:z,t:t})}}
  K3.game({id:'m3ricochets',fov:50,camK:4,
    intro:'5 galets. Vise avec ← → (ou la souris), maintiens pour doser la force et relâche dans le vert. Ensuite, <b>tape à chaque rebond</b>, pile quand le galet touche l\'eau : il repart plus loin ! Passe dans les anneaux et touche les canards.',
    keys:'<kbd>←</kbd> <kbd>→</kbd> viser · maintiens puis relâche <kbd>Espace</kbd> (ou le clic) · tape <kbd>Espace</kbd> à chaque rebond',
    init:function(S){K3.world(S,{sky:0xffc99a,top:0x5a6fc0,ground:false,near:50,far:190,shadow:9});K3.water(S,{w:420,h:420,c:0x3f6fa6,l:0xffd9b0,far:0xffc99a,fade:170});
      var sh=[];M3.box(S,null,44,1,9,0xc9a878,0,-.35,4.4);for(var i=0;i<46;i++)sh.push({x:K.rnd(-12,12),y:.17,z:K.rnd(.2,4),sx:K.rnd(.1,.3),sy:.09,sz:K.rnd(.1,.25),c:[0x8a8378,0xa8a094,0x6f6a62][i%3]});K3.inst(S,new T.IcosahedronGeometry(1,1),null,sh);
      var mt=[];for(i=0;i<15;i++)mt.push({x:-150+i*21,y:4,z:-150-(i%3)*12,sx:26,sy:30+(i*7%5)*8,sz:20,c:[0x6a6fa8,0x7f7fb4,0x565c98][i%3]});[0,1,2].forEach(function(v){K3.inst(S,PP.D3.relief(3+v),null,mt.filter(function(e,i){return i%3===v}),{noShadow:true,mat:new T.MeshLambertMaterial({vertexColors:true,fog:false})})});
      var tr=[];for(i=0;i<16;i++){var s=i%2?1:-1;tr.push([s*(9+i*.9),3-i*1.1,1.3+(i%3)*.4])}K3.trees(S,tr.slice(0,6));var sun=new T.Mesh(new T.CircleGeometry(12,40),new T.MeshBasicMaterial({color:0xfff0c0,fog:false,toneMapped:false}));sun.position.set(-34,22,-172);S.scene.add(sun);
      for(i=0;i<7;i++){var x=(i%2?1:-1)*(2.7+i*.5);for(var j=0;j<3;j++)M3.cyl(S,null,.03,.04,1.6+j*.3,0x6f8a3a,x+j*.16,.8,-.5-i*.2+j*.1,{seg:5})}
      S.p=M3.perso(S,{z:.7,y:.15});S.p.yaw=0;S.st1=M3.group(S);var ro=M3.sph(S,S.st1,.24,S.skin&&S.skin.v||0x4a4640,0,0,0,{r:.4,m:S.skin&&S.skin.m||0});ro.scale.y=.4;S.tr=[];S.ar=K3.inst(S,new T.ConeGeometry(.16,.5,4),YEL,[{},{},{},{},{}],{noShadow:true,mat:new T.MeshBasicMaterial({color:YEL,toneMapped:false})});S.n=0;S.best=0;S.tot=0;S.am=0;S.rs=[];lake(S);reset(S)},
    view:function(S,C,k){if(S.st==='fly'||S.st==='end'){var s=S.st1.position;M3.cam(C,s.x*.85+1.4,3,s.z+7.2,s.x*.9,.5,s.z-7,k)}else M3.cam(C,1.5+S.am*.6,2.8,5.4,S.am*5,.7,-9,k);S.dome.position.z=C.cam.position.z},
    hud:function(S){return '<span>Galet <b>'+Math.min(5,S.n+1)+' / 5</b></span><span>Score <b>'+S.score+'</b></span><span>Ricochets <b>'+(S.sk||0)+'</b></span><span>Record du jour <b>'+S.best+'</b></span>'},
    step:function(S,C,dt){var s=S.st1,h=!!(C.keys.Space||C.keys.Enter||S.hold);M3.anim(S.p,dt,{});S.tg.forEach(function(o){if(o.t==='duck')o.g.position.y=Math.sin(S.t*2+o.x)*.07;else o.g.rotation.z+=dt});
      S.rs=S.rs.filter(function(r){r.l-=dt;var q=1+(1.1-r.l)*3.2;r.m.scale.setScalar(q);r.m.material.opacity=Math.max(0,r.l*.8);if(r.l>0)return true;S.scene.remove(r.m);r.m.geometry.dispose();r.m.material.dispose();return false});
      if(S.st==='aim'||S.st==='pw'){var d=lr(C);if(d){S.am=K.clamp(S.am+d*dt*.55,-.45,.45);S.mx=null}else if(S.mx!=null)S.am+=(S.mx-S.am)*Math.min(1,dt*10);S.p.yaw=-S.am;for(var i=0;i<5;i++){var q=2.2+i*1.7+(S.t*1.5%1)*1.7;K3.put(S.ar,i,{x:Math.sin(S.am)*q,y:.25,z:.5-Math.cos(S.am)*q,rx:-Math.PI/2,ry:0,rz:-S.am})}
        if(S.st==='aim'){M3.arms(S.p,0,null,-.5,.5);if(h&&!S.lk){S.st='pw';S.pw=0;S.pd=1}if(!h)S.lk=false}
        else{S.pw+=S.pd*dt*.95;if(S.pw>=1){S.pw=1;S.pd=-1}if(S.pw<=0){S.pw=0;S.pd=1}M3.arms(S.p,0,null,-.5-S.pw,.5+S.pw*.6);if(!h){var g=S.pw>=.72&&S.pw<=.9;var v=g?25:12+S.pw*9;S.v=v;S.st='fly';S.sk=0;S.miss=0;S.pc=0;s.visible=true;s.position.set(.35,1,.1);S.vy=.6;S.sx=Math.sin(S.am);S.sz=-Math.cos(S.am);S.tap=9;K.sfx('shoot');if(g)C.pop('Lancer parfait !','#3fe09a','50px');for(i=0;i<5;i++)K3.put(S.ar,i,{s:0});S.lk=true}}
        if(S.st!=='fly')s.position.set(.45,1.05,.55)}
      else if(S.st==='fly'){S.tap+=dt;var cu=lr(C);var a=Math.atan2(S.sx,-S.sz)+cu*dt*.28;S.sx=Math.sin(a);S.sz=-Math.cos(a);S.vy-=9.8*dt;s.position.x+=S.sx*S.v*dt;s.position.z+=S.sz*S.v*dt;s.position.y+=S.vy*dt;s.rotation.y+=dt*22;
        /* temps restant avant de toucher l'eau, pour le rond qui se referme */
        var y=s.position.y-.05,tt=(S.vy+Math.sqrt(Math.max(0,S.vy*S.vy+19.6*Math.max(0,y))))/9.8;S.tm.visible=true;S.tm.position.set(s.position.x+S.sx*S.v*tt,.06,s.position.z+S.sz*S.v*tt);S.tm.scale.setScalar(1+tt*3.4);S.tm.material.color.setHex(tt<.16?GRN:0xffffff);
        S.tg.forEach(function(o){if(!o.hit&&Math.abs(o.z-s.position.z)<S.v*dt+.5&&Math.abs(o.x-s.position.x)<(o.t==='ring'?1.25:.95)&&s.position.y<2.2){o.hit=true;var pt=o.t==='ring'?25:40;S.add(pt);K.sfx('pickup');K3.label(S,o.x,2.4,o.z,(o.t==='ring'?'ANNEAU +':'COIN COIN +')+pt,'#f3c623',1.5);K3.burst(S,o.x,1,o.z,K3.CONF,{n:22,sp:4,up:5});if(o.t==='ring')o.g.visible=false;else o.g.rotation.x=Math.PI}});
        if(s.position.y<=.05&&S.vy<0){s.position.y=.05;var r=K3.ring(S,.5,.09,0xffffff,.8);r.position.set(s.position.x,.05,s.position.z);S.rs.push({m:r,l:1.1});var good=S.tap<.17;S.tq=null;if(!good){/* on laisse encore un court instant au joueur pour taper juste après le contact */S.wait=.13}skip(S,C,good)}
        if(S.wait>0){S.wait-=dt}
        }
      else if(S.st==='end'){S.et-=dt;if(S.et<=0){S.n++;if(S.n>=5){S.end('<b>'+S.tot+'</b> ricochets en 5 galets, le meilleur en a fait <b>'+S.best+'</b>.<br>Score <b>'+S.score+'</b>');return}lake(S);reset(S)}}
      K3.say(S,'b',S.st==='pw'?K3.bar('Relâche dans le vert',null,[.72,.9],S.pw):S.st==='aim'?'<span class="tag">Vise, puis maintiens pour lancer</span>':S.st==='fly'?'<span class="tag">Tape quand le rond se referme</span>':'');
      K3.say(S,'t',S.st==='fly'||S.st==='end'?'<span class="big">'+S.sk+' ricochet'+(S.sk>1?'s':'')+' · '+Math.round(-s.position.z)+' m</span>':'')},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))tap(S)},
    mouse:function(S,t,x){if(t==='down'){S.hold=true;tap(S)}if(t==='up')S.hold=false;if(t==='move'||t==='down')S.mx=K.clamp((x-480)/700,-.45,.45)}});
  function reset(S){S.st='aim';S.lk=true;S.pw=0;S.sk=0;S.st1.visible=true;S.wait=0;if(!S.tm)S.tm=K3.ring(S,.5,.1,0xffffff,.95);S.tm.visible=false}
  function skip(S,C,good){S.sk++;S.tot++;var p=S.st1.position;S.add(2+Math.min(10,S.sk));if(good)boost(S);else{S.v*=.74;K.sfx('tick')}K3.burst(S,p.x,.1,p.z,[0xffffff,0xcfe6ff],{n:good?18:9,sp:2.4,up:good?5:3,s:.13});S.vy=Math.min(4.4,1.3+S.v*.125);
    if(S.v<6.4){S.st='end';S.et=1.5;S.tm.visible=false;S.st1.visible=false;K3.burst(S,p.x,.1,p.z,0xffffff,{n:24,sp:2,up:6,s:.18});K.sfx('hit');var m=Math.round(-p.z);S.add(m);S.best=Math.max(S.best,S.sk);C.pop(S.sk+' ricochets, '+m+' m','#f3c623','56px')}}
  function boost(S){S.pc++;S.v=Math.min(27,S.v*Math.max(.86,1.0-S.pc*.012));S.wait=0;S.add(5);K.sfx('hit');K3.label(S,S.st1.position.x,1.9,S.st1.position.z-1,'PILE !','#3fe09a',1.1)}
  function tap(S){if(S.st!=='fly')return;if(S.wait>0){S.v/=.74;boost(S);return}if(S.tap>.45)S.tap=0;else S.tap=.2}
})();

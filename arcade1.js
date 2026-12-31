/* Pixel Pause — jeux arcade, lot 1 : Air Hockey, Tour Infinie, Casse-Briques Néon */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff';

  /* Quatre en ligne : refait dans c4.js et c4-jeux.js */
  /* Air Hockey : refait dans hockey.js */

  /* ================= TOUR INFINIE (3D) ================= */
  (function(){
    var THREE=PP.D3.T3,D3=PP.D3,S,BH=1;
    function col(i){var c=new THREE.Color();c.setHSL((.02+i*.035)%1,.72,.56);return c}
    function box(w,d,y,i){var m=new THREE.Mesh(D3.bloc(w,BH,d,Math.min(.13,w*.2,d*.2)),new THREE.MeshStandardMaterial({color:col(i),roughness:.4}));m.position.y=y;m.castShadow=true;m.receiveShadow=true;return m}
    function newMover(C){var t=S.stack[S.stack.length-1],i=S.stack.length,ax=i%2?'x':'z',m=box(t.w,t.d,i*BH,i);m.position.x=t.x;m.position.z=t.z;m.position[ax]=-12;C.scene.add(m);S.mov={m:m,ax:ax,dir:1,w:t.w,d:t.d,x:t.x,z:t.z,sp:9+Math.min(9,i*.25)};S.mov[ax]=-12}
    /* le ciel change quand on monte : jour, coucher de soleil, nuit étoilée, espace */
    var CIEL=[[0,0x2f7fe0,0xcdeafb,2.1,0xffefd2],[14,0x4a78d8,0xffd9b0,2,0xffe0b0],[28,0x5a4a9a,0xff9a6a,1.8,0xffb27a],[44,0x141a44,0x5a3f86,1.5,0xb8c4ff],[70,0x04050f,0x141838,1.4,0xc8d4ff]];
    function ciel(h){var i=0;while(i<CIEL.length-2&&h>CIEL[i+1][0])i++;var a=CIEL[i],b=CIEL[i+1],k=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0]))),L=function(j){return new THREE.Color(a[j]).lerp(new THREE.Color(b[j]),k)};S.ciel.teint(L(1),L(2));S.sun.intensity=a[3]+(b[3]-a[3])*k;S.sun.color.copy(L(4));S.sun.hemi.intensity=.6-.25*Math.min(1,h/60)}
    /* une île volante */
    var ILE=null;function ile(){if(ILE)return ILE;var P=PPS,vert=D3.rvb('#6fb544'),vert2=D3.rvb('#9bd45c'),roc=D3.rvb('#7a6552'),roc2=D3.rvb('#b89a7c');
      ILE=D3.geo([D3.taille([P.u(function(x,y,z){var r=Math.sqrt(x*x+z*z),a=Math.atan2(z,x),R=11.5*(1+.07*Math.sin(a*3+1)+.05*Math.sin(a*7))*Math.pow(Math.max(.02,Math.min(1,(y+13)/11.5)),.72)+.5*Math.sin(a*9+y*.9)*Math.min(1,Math.max(0,-y-1.6));return Math.max((r-R)*.6,y+.5+.12*Math.sin(x*.9)*Math.sin(z*.8)*Math.min(1,Math.max(0,r-6)))})],[-13.5,-13.5,-13.5,13.5,.4,13.5],.55,function(x,y,z,nx,ny){if(ny>.45||y>-1.1-.35*Math.sin(Math.atan2(z,x)*13))return D3.mel(vert,vert2,.5+.35*Math.sin(x*1.3)*Math.cos(z*1.1));return D3.mel(roc,roc2,.5+.5*Math.sin(y*1.6+Math.atan2(z,x)*4)*.6)})]);ILE.dispose=function(){};return ILE}
    /* notre perso suit la partie depuis sa montgolfière */
    function ballon(sc){var g=new THREE.Group(),i,c=['#e2361b','#f1ece2'];for(i=0;i<12;i++){var m=new THREE.Mesh(new THREE.SphereGeometry(2.5,6,22,i*Math.PI/6,Math.PI/6),new THREE.MeshStandardMaterial({color:c[i%2],roughness:.7,side:THREE.DoubleSide}));m.scale.y=1.12;m.position.y=6.2;g.add(m)}
      var j=new THREE.Mesh(new THREE.CylinderGeometry(1.15,.62,1.1,26,1,true),new THREE.MeshStandardMaterial({color:0xf3c623,roughness:.7,side:THREE.DoubleSide}));j.position.y=3.55;g.add(j);
      var os=new THREE.MeshStandardMaterial({map:D3.tuile('bois'),color:0xb98046,roughness:.8});var k=new THREE.Mesh(new THREE.CylinderGeometry(.82,.68,.95,24,1,true),os);k.material.side=THREE.DoubleSide;k.position.y=.42;g.add(k);var f=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.08,24),os);f.position.y=0;g.add(f);var t=new THREE.Mesh(new THREE.TorusGeometry(.83,.07,10,30),new THREE.MeshStandardMaterial({color:0x7a4a26,roughness:.8}));t.rotation.x=Math.PI/2;t.position.y=.9;g.add(t);
      for(i=0;i<4;i++){var a=i*Math.PI/2+.78,r=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,2.2,6),new THREE.MeshStandardMaterial({color:0x5a3a22}));r.position.set(Math.cos(a)*.76,1.98,Math.sin(a)*.76);g.add(r)}
      if(PP.perso&&PP.perso.build){var p=PP.perso.build(PP.perso.get());p.position.y=.02;p.rotation.y=2.75;g.add(p);S.P=p.userData.parts}g.traverse(function(o){o.castShadow=true});g.scale.setScalar(1.3);sc.add(g);return g}
    PP.arcade({id:'stack',three:true,
      setup:function(C){ag.three(C,0x1a1816);var sc=C.scene;while(sc.children.length)sc.remove(sc.children[0]);sc.background=null;
        S={stack:[],fall:[],fx:[],score:0,combo:0,camY:0,over:false,t:0,joie:0};S.sun=D3.eclaire(C.R,sc,{p:[10,20,8],s:17,env:.38});S.ciel=D3.ciel(sc,{haut:CIEL[0][1],bas:CIEL[0][2],soleil:[-9,5,-12],fond:.75});
        var il=new THREE.Mesh(ile(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));il.receiveShadow=true;sc.add(il);
        D3.plante(sc,'arbre',[[-8,-3,1.5,-.6],[-4,-8,1.7,-.6],[-8.6,2.4,1.2,-.6],[2.6,-8.8,1.25,-.6],[-6.6,-6.4,1.9,-.6]]);D3.plante(sc,'buisson',[[6.8,-6,1.2,-.6],[-6,6.8,1.2,-.6],[8.6,2,.9,-.6]]);D3.plante(sc,'rocher',[[7.6,-3.4,1.1,-.6],[-3,8.4,.9,-.6]]);D3.plante(sc,'fleurs',[[5,5.5,1.6,-.5],[7,1,1.5,-.5],[1,7.4,1.6,-.5],[5.6,-4.6,1.5,-.5]]);D3.plante(sc,'touffe',D3.seme(60,5,10,4).map(function(q){return [q[0],q[1],1.3,-.6]}));
        var nu=[],i;for(i=0;i<54;i++){var an=i*2.4,ra=17+(i*7%5)*6;nu.push([Math.cos(an)*ra,Math.sin(an)*ra,2+(i*5%4)*.9,-10+i*1.9])}D3.plante(sc,'nuage',nu);
        S.bal=ballon(sc);var first=box(6,6,0,0);sc.add(first);S.stack.push({w:6,d:6,x:0,z:0,m:first});S.mov=null;ciel(0);
        C.cam.position.set(14,14,14);C.cam.lookAt(0,0,0);C.keysText('<kbd>Espace</kbd>, clic ou toucher : poser le bloc · un bloc posé pile au bon endroit ne rétrécit pas');
        C.over('Tour Infinie','Pose chaque bloc au-dessus du précédent. Ce qui dépasse tombe. Plus tu es précis, plus tu montes haut.<br>Record : <b>'+C.best('h')+'</b>','Jouer')},
      start:function(C){if(S.stack.length>1){this.setup(C);C.hide()}newMover(C)},
      key:function(C,k,down){if(down&&k==='Space'&&C.running)place(C)},
      mouse:function(C,t){if(t==='down'&&C.running)place(C)},
      step:function(C,dt){var M=S.mov;if(M&&!S.over){M[M.ax]+=M.dir*M.sp*dt;if(Math.abs(M[M.ax])>12)M.dir*=-1;M.m.position[M.ax]=M[M.ax]}
        S.fall=S.fall.filter(function(f){f.vy-=30*dt;f.m.position.y+=f.vy*dt;f.m.rotation.x+=f.rx*dt;f.m.rotation.z+=f.rz*dt;if(f.m.position.y<-40){C.scene.remove(f.m);return false}return true});
        S.t+=dt;S.joie=Math.max(0,S.joie-dt);var ty=Math.max(0,S.stack.length-4)*BH;S.camY+=(ty-S.camY)*Math.min(1,dt*3);var zm=S.over?Math.max(14,S.stack.length*.9):14;C.cam.position.set(zm,S.camY+zm,zm);C.cam.lookAt(0,S.camY,0);S.sun.position.set(10,S.camY+20,8);S.sun.target.position.set(0,S.camY,0);S.sun.target.updateMatrixWorld();if(Math.abs((S.ch||0)-S.camY)>.05){S.ch=S.camY;ciel(S.camY)}
        S.bal.position.set(-6.6+Math.sin(S.t*.5)*.4,S.camY-2.4+Math.sin(S.t*.9)*.35,6.6+Math.cos(S.t*.4)*.4);S.bal.rotation.y=Math.sin(S.t*.3)*.15;if(S.P){var J=S.joie>0?1:0,w=Math.sin(S.t*11);S.P.arms[0].rotation.set(J?2.7+w*.25:.25+Math.sin(S.t*1.6)*.05,0,J?-.25:-.1);S.P.arms[1].rotation.set(S.over?.2:J?2.7-w*.25:.25,0,J?.25:.1);S.P.torso.rotation.x=S.over?.25:0;S.P.head.rotation.x=S.over?-.35:.12}
        S.fx=S.fx.filter(function(f){f.t+=dt;var u=f.t/.6;f.m.scale.set(1+u*.55,1+u*.55,1);f.m.material.opacity=.9*(1-u);if(u>=1){C.scene.remove(f.m);return false}return true});
        C.hud('<span>Hauteur <b>'+S.score+'</b></span>'+(S.combo>1?'<span>Parfait x'+S.combo+'</span>':''))},
      draw:function(C){C.R.render(C.scene,C.cam)}});
    /* cadre de lumière quand le bloc est posé pile */
    function eclat(C,M,t){var m=new THREE.Mesh(new THREE.RingGeometry(.94,1,4,1,Math.PI/4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false})),g=new THREE.Group();m.rotation.z=0;g.add(m);g.rotation.x=-Math.PI/2;g.position.set(t.x,S.stack.length*BH-.46,t.z);var q=Math.SQRT1_2*1.06;m.geometry.scale(M.w*q,M.d*q,1);m.geometry.scale(1,1,1);C.scene.add(g);g.material=m.material;S.fx.push({m:g,t:0})}
    function place(C){var M=S.mov;if(!M||S.over)return;var t=S.stack[S.stack.length-1],ax=M.ax,size=ax==='x'?M.w:M.d,delta=M[ax]-t[ax],ov=size-Math.abs(delta);
      if(ov<=0){S.over=true;S.fall.push({m:M.m,vy:0,rx:1,rz:.6});S.mov=null;sfx.play('lose');C.shake(10);var nb=C.best('h',S.score);C.stop();setTimeout(function(){C.over('Écroulé !','Hauteur : <b>'+S.score+'</b>'+(nb?' · nouveau record !':' · record '+C.best('h')),'Rejouer')},900);return}
      if(Math.abs(delta)<.18){delta=0;ov=size;S.combo++;sfx.play('win');S.joie=1.1;eclat(C,M,t);C.pop(S.combo>2?'PARFAIT x'+S.combo:'PARFAIT !','#f1ece2','46px')}else{S.combo=0;sfx.play('hit')}
      var nw=ax==='x'?ov:M.w,nd=ax==='z'?ov:M.d,nc=t[ax]+delta/2;C.scene.remove(M.m);var i=S.stack.length,m=box(nw,nd,i*BH,i);m.position.x=ax==='x'?nc:t.x;m.position.z=ax==='z'?nc:t.z;C.scene.add(m);
      var rec={w:nw,d:nd,x:m.position.x,z:m.position.z,m:m};
      if(S.combo>=3){rec.w=Math.min(6,rec.w+.3);rec.d=Math.min(6,rec.d+.3);m.scale.set(rec.w/nw,1,rec.d/nd)}
      S.stack.push(rec);
      if(delta){var cw=ax==='x'?Math.abs(delta):M.w,cd=ax==='z'?Math.abs(delta):M.d,cut=box(cw,cd,i*BH,i);cut.position.x=ax==='x'?nc+Math.sign(delta)*(ov/2+Math.abs(delta)/2):t.x;cut.position.z=ax==='z'?nc+Math.sign(delta)*(ov/2+Math.abs(delta)/2):t.z;C.scene.add(cut);S.fall.push({m:cut,vy:0,rx:(Math.random()-.5)*3,rz:(Math.random()-.5)*3})}
      S.score++;newMover(C)}
  })();

  /* Réflexes : voir reflex.js et reflex-jeux.js */

  /* Casse-Briques Néon : voir casse.js */
})();

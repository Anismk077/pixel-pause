/* Pixel Pause — jeux arcade, lot 1 : Air Hockey, Tour Infinie, Casse-Briques Néon */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff';

  /* Quatre en ligne : refait dans c4.js et c4-jeux.js */
  /* Air Hockey : refait dans hockey.js */

  /* ================= TOUR INFINIE (3D) ================= */
  (function(){
    var S,BH=1;
    function col(i){var c=new THREE.Color();c.setHSL((.02+i*.035)%1,.62,.56);return c}
    function box(w,d,y,i){var m=new THREE.Mesh(new THREE.BoxGeometry(w,BH,d),new THREE.MeshLambertMaterial({color:col(i)}));m.position.y=y;m.castShadow=true;m.receiveShadow=true;return m}
    function newMover(C){var t=S.stack[S.stack.length-1],i=S.stack.length,ax=i%2?'x':'z',m=box(t.w,t.d,i*BH,i);m.position.x=t.x;m.position.z=t.z;m.position[ax]=-12;C.scene.add(m);S.mov={m:m,ax:ax,dir:1,w:t.w,d:t.d,x:t.x,z:t.z,sp:9+Math.min(9,i*.25)};S.mov[ax]=-12}
    PP.arcade({id:'stack',three:true,
      setup:function(C){ag.three(C,0x1a1816);var sc=C.scene;while(sc.children.length)sc.remove(sc.children[0]);
        sc.add(new THREE.HemisphereLight(0xfff4e0,0x303040,.9));var sun=new THREE.DirectionalLight(0xffffff,1.2);sun.position.set(10,20,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);var s2=sun.shadow.camera;s2.left=s2.bottom=-15;s2.right=s2.top=15;sc.add(sun);S={sun:sun};
        S.stack=[];S.fall=[];S.score=0;S.combo=0;S.camY=0;S.over=false;var base=new THREE.Mesh(new THREE.BoxGeometry(6,8,6),new THREE.MeshLambertMaterial({color:0x2a2622}));base.position.y=-4.5;base.receiveShadow=true;sc.add(base);var cvb=document.createElement('canvas');cvb.width=4;cvb.height=256;var gb=cvb.getContext('2d'),gr=gb.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#2b1d3a');gr.addColorStop(.6,'#e2836b');gr.addColorStop(1,'#f3c99a');gb.fillStyle=gr;gb.fillRect(0,0,4,256);sc.background=new THREE.CanvasTexture(cvb);var first=box(6,6,0,0);sc.add(first);S.stack.push({w:6,d:6,x:0,z:0,m:first});S.mov=null;
        C.cam.position.set(14,14,14);C.cam.lookAt(0,0,0);C.keysText('<kbd>Espace</kbd>, clic ou toucher : poser le bloc · un bloc posé pile au bon endroit ne rétrécit pas');
        C.over('Tour Infinie','Pose chaque bloc au-dessus du précédent. Ce qui dépasse tombe. Plus tu es précis, plus tu montes haut.<br>Record : <b>'+C.best('h')+'</b>','Jouer')},
      start:function(C){if(S.stack.length>1){this.setup(C);C.hide()}newMover(C)},
      key:function(C,k,down){if(down&&k==='Space'&&C.running)place(C)},
      mouse:function(C,t){if(t==='down'&&C.running)place(C)},
      step:function(C,dt){var M=S.mov;if(M&&!S.over){M[M.ax]+=M.dir*M.sp*dt;if(Math.abs(M[M.ax])>12)M.dir*=-1;M.m.position[M.ax]=M[M.ax]}
        S.fall=S.fall.filter(function(f){f.vy-=30*dt;f.m.position.y+=f.vy*dt;f.m.rotation.x+=f.rx*dt;f.m.rotation.z+=f.rz*dt;if(f.m.position.y<-40){C.scene.remove(f.m);return false}return true});
        var ty=Math.max(0,S.stack.length-4)*BH;S.camY+=(ty-S.camY)*Math.min(1,dt*3);var zm=S.over?Math.max(14,S.stack.length*.9):14;C.cam.position.set(zm,S.camY+zm,zm);C.cam.lookAt(0,S.camY,0);S.sun.position.set(10,S.camY+20,8);S.sun.target.position.set(0,S.camY,0);S.sun.target.updateMatrixWorld();
        C.hud('<span>Hauteur <b>'+S.score+'</b></span>'+(S.combo>1?'<span>Parfait x'+S.combo+'</span>':''))},
      draw:function(C){C.R.render(C.scene,C.cam)}});
    function place(C){var M=S.mov;if(!M||S.over)return;var t=S.stack[S.stack.length-1],ax=M.ax,size=ax==='x'?M.w:M.d,delta=M[ax]-t[ax],ov=size-Math.abs(delta);
      if(ov<=0){S.over=true;S.fall.push({m:M.m,vy:0,rx:1,rz:.6});S.mov=null;sfx.play('lose');C.shake(10);var nb=C.best('h',S.score);C.stop();setTimeout(function(){C.over('Écroulé !','Hauteur : <b>'+S.score+'</b>'+(nb?' · nouveau record !':' · record '+C.best('h')),'Rejouer')},900);return}
      if(Math.abs(delta)<.18){delta=0;ov=size;S.combo++;sfx.play('win');C.pop(S.combo>2?'PARFAIT x'+S.combo:'PARFAIT !','#f1ece2','46px')}else{S.combo=0;sfx.play('hit')}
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

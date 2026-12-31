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

  /* ================= CASSE-BRIQUES NÉON ================= */
  (function(){
    var S,W=960,H=540,BW=72,BHt=24;
    var LV=[
      ['..111111..','.11222211.','1122332211','1122332211','.11222211.'],
      ['3.3.3.3.3.','.2.2.2.2.2','1111111111','2222222222','3.3.3.3.3.'],
      ['1........1','12......21','123....321','1234..4321','1234444321'],
      ['4444444444','1.1.1.1.1.','.2.2.2.2.2','3333333333','..4....4..','1111111111'],
      ['2222222222','2333333332','2344444432','2344444432','2333333332','2222222222']];
    var COL=['','#3fa9ff','#3fe09a','#f3c623','#e2361b'];
    function load(){var L=LV[(S.lv-1)%LV.length];S.br=[];L.forEach(function(row,j){row.split('').forEach(function(ch,i){if(ch!=='.')S.br.push({x:40+i*(BW+16),y:60+j*(BHt+12),hp:+ch,max:+ch})})});resetBall()}
    function resetBall(){S.balls=[{x:S.pad.x,y:H-70,vx:0,vy:0,stuck:true}]}
    function launch(){S.balls.forEach(function(b){if(b.stuck){b.stuck=false;var a=-Math.PI/2+(Math.random()-.5)*.6,sp=420+S.lv*25;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp}})}
    PP.arcade({id:'bricks',
      setup:function(C){S={lv:1,lives:3,score:0,pad:{x:W/2,w:130},fx:[],pw:[],wide:0,slow:0,mouse:null};load();C.keysText('Souris ou <kbd>←</kbd><kbd>→</kbd> · <kbd>Espace</kbd> ou clic : lancer la balle');
        C.over('Casse-Briques Néon','Casse toutes les briques. Attrape les bonus qui tombent : raquette large (L), multi-balles (M), balle lente (S). '+LV.length+' niveaux, 3 vies.<br>Record : <b>'+C.best('pts')+'</b>','Jouer')},
      start:function(C){S.lv=1;S.lives=3;S.score=0;S.pad.w=130;S.wide=S.slow=0;S.pw=[];load()},
      mouse:function(C,t,x){S.mouse=x;if(t==='down'&&C.running)launch()},
      key:function(C,k,d){if(d&&k==='Space'&&C.running)launch()},
      step:function(C,dt){var k=C.keys,p=S.pad;if(k.ArrowLeft)p.x-=760*dt;if(k.ArrowRight)p.x+=760*dt;if(S.mouse!=null&&!k.ArrowLeft&&!k.ArrowRight)p.x+=(S.mouse-p.x)*Math.min(1,dt*20);
        S.wide=Math.max(0,S.wide-dt);S.slow=Math.max(0,S.slow-dt);var tw=S.wide>0?200:130;p.w+=(tw-p.w)*Math.min(1,dt*8);p.x=Math.max(p.w/2,Math.min(W-p.w/2,p.x));
        var sf=S.slow>0?.6:1;
        S.balls.forEach(function(b){if(b.stuck){b.x=p.x;b.y=H-58;return}var n=3;for(var s=0;s<n;s++){var h=dt/n*sf;b.x+=b.vx*h;b.y+=b.vy*h;
          if(b.x<10){b.x=10;b.vx=Math.abs(b.vx)}if(b.x>W-10){b.x=W-10;b.vx=-Math.abs(b.vx)}if(b.y<10){b.y=10;b.vy=Math.abs(b.vy)}
          if(b.vy>0&&b.y>H-58&&b.y<H-38&&Math.abs(b.x-p.x)<p.w/2+8){S.combo=0;var off=(b.x-p.x)/(p.w/2),sp=Math.hypot(b.vx,b.vy)*1.01,a=-Math.PI/2+off*1.05;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;sfx.play('tick')}
          for(var i=0;i<S.br.length;i++){var r=S.br[i];if(b.x>r.x-8&&b.x<r.x+BW+8&&b.y>r.y-8&&b.y<r.y+BHt+8){var ox=Math.min(b.x-(r.x-8),(r.x+BW+8)-b.x),oy=Math.min(b.y-(r.y-8),(r.y+BHt+8)-b.y);if(ox<oy)b.vx=-b.vx;else b.vy=-b.vy;r.hp--;S.score+=10;sfx.play('hit');
            for(var f=0;f<8;f++)S.fx.push({x:b.x,y:b.y,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,t:1,c:COL[r.max]});
            if(r.hp<=0){S.br.splice(i,1);S.score+=20;S.combo=(S.combo||0)+1;if(S.combo%5===0)C.pop('COMBO x'+S.combo,'#3fe09a','44px');if(r.max>=3)C.shake(4);if(Math.random()<.16)S.pw.push({x:r.x+BW/2,y:r.y,k:['L','M','S'][Math.random()*3|0]})}break}}}});
        S.balls=S.balls.filter(function(b){return b.y<H+20});
        if(!S.balls.length){if(!(PP.pouv&&PP.pouv.on('bricks','vies')))S.lives--;sfx.play('lose');C.shake(9);if(S.lives<=0){C.stop();var nb=C.best('pts',S.score);C.over('Partie terminée','Score : <b>'+S.score+'</b> · niveau '+S.lv+(nb?' · nouveau record !':''),'Rejouer');return}resetBall()}
        S.pw=S.pw.filter(function(w){w.y+=170*dt;if(w.y>H-60&&w.y<H-30&&Math.abs(w.x-p.x)<p.w/2+14){sfx.play('win');if(w.k==='L')S.wide=12;if(w.k==='S')S.slow=8;if(w.k==='M'){var b0=S.balls[0];if(b0){S.balls.push({x:b0.x,y:b0.y,vx:-b0.vx||200,vy:b0.vy||-400},{x:b0.x,y:b0.y,vx:b0.vx*.6+150,vy:b0.vy||-400})}}return false}return w.y<H+20});
        S.fx=S.fx.filter(function(f){f.t-=dt*2;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=400*dt;return f.t>0});
        if(!S.br.length){S.lv++;S.score+=200;sfx.play('win');C.pop('NIVEAU '+S.lv,'#3fa9ff');if(S.lv>LV.length){C.stop();C.win();var nb2=C.best('pts',S.score);C.over('Tu as tout cassé !','Score : <b>'+S.score+'</b>'+(nb2?' · nouveau record !':''),'Rejouer');return}load()}
        C.hud('<span>Niveau <b>'+S.lv+'</b></span><span>Score <b>'+S.score+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.lives))+'</b></span>')},
      draw:function(C){var g=C.g;g.fillStyle='#0e0d16';g.fillRect(0,0,W,H);if(!S.stars){S.stars=[];for(var si=0;si<90;si++)S.stars.push([Math.random()*W,Math.random()*H,Math.random()*1.6+.3])}var tn=performance.now()/1000;S.stars.forEach(function(st){g.fillStyle='rgba(241,236,226,'+(.25+.25*Math.sin(tn*2+st[0]))+')';g.fillRect(st[0],(st[1]+tn*st[2]*12)%H,st[2],st[2])});g.strokeStyle='rgba(120,110,200,.08)';g.lineWidth=1;for(var x=0;x<W;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(var y=0;y<H;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
        g.shadowBlur=18;S.br.forEach(function(r){var c=COL[r.hp];g.shadowColor=c;g.fillStyle=c;g.globalAlpha=.25+.75*(r.hp/r.max);ag.rr(g,r.x,r.y,BW,BHt,5);g.fill();g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.25)';g.fillRect(r.x+4,r.y+3,BW-8,4)});
        var p=S.pad;g.shadowColor='#f1ece2';g.fillStyle=CR;ag.rr(g,p.x-p.w/2,H-52,p.w,14,7);g.fill();
        S.balls.forEach(function(b){b.tr=b.tr||[];b.tr.push([b.x,b.y]);if(b.tr.length>12)b.tr.shift();b.tr.forEach(function(p,i){g.globalAlpha=i/b.tr.length*.45;g.fillStyle='#9fd4ff';g.beginPath();g.arc(p[0],p[1],9*i/b.tr.length,0,7);g.fill()});g.globalAlpha=1;g.shadowColor='#fff';g.fillStyle='#fff';g.beginPath();g.arc(b.x,b.y,9,0,7);g.fill()});
        S.pw.forEach(function(w){var c={L:'#3fe09a',M:'#3fa9ff',S:'#f3c623'}[w.k];g.shadowColor=c;g.fillStyle=c;ag.rr(g,w.x-16,w.y-11,32,22,6);g.fill();g.shadowBlur=0;ag.mono(g,w.k,w.x,w.y+1,14,'#0e0d16');g.shadowBlur=18});
        g.shadowBlur=0;S.fx.forEach(function(f){g.globalAlpha=f.t;g.fillStyle=f.c;g.fillRect(f.x,f.y,4,4)});g.globalAlpha=1;
        if(C.running&&S.balls.some(function(b){return b.stuck}))ag.mono(g,'Espace ou clic pour lancer',W/2,H/2+80,18,'rgba(241,236,226,.6)')}});
  })();
})();

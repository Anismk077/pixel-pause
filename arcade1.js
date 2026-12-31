/* Pixel Pause — jeux arcade, lot 1 : Air Hockey, Tour Infinie, Casse-Briques Néon */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff';

  /* Quatre en ligne : refait dans c4.js et c4-jeux.js */
  /* ================= AIR HOCKEY ================= */
  (function(){
    var S,W=960,H=540,GOAL=170,R_M=34,R_P=20,WIN=7;
    function reset(srv){S.tr=[];S.still=0;S.p={x:W/2+(srv?-60:60)*0,y:H/2,vx:0,vy:0};S.p.x=W/2+(srv===1?-120:srv===2?120:0);S.m=[{x:150,y:H/2,vx:0,vy:0,px:150,py:H/2},{x:W-150,y:H/2,vx:0,vy:0,px:W-150,py:H/2}];S.wait=.8}
    /* v53 : le palet ne se coince plus. Coins arrondis comme sur le dessin, palet coincé contre une bande qui ressort tout seul,
       et petit coup de pouce vers le centre s'il reste immobile. */
    var RC=56;PP._hk=function(){return S};
    function corner(o,r,b){if(!((o.x<12+RC||o.x>W-12-RC)&&(o.y<12+RC||o.y>H-12-RC)))return false;var cx=o.x<W/2?12+RC:W-12-RC,cy=o.y<H/2?12+RC:H-12-RC,dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy),mx=RC-r;
      if(d>mx&&d>0){var nx=dx/d,ny=dy/d;o.x=cx+nx*mx;o.y=cy+ny*mx;if(b){var vn=o.vx*nx+o.vy*ny;if(vn>0){o.vx-=1.92*vn*nx;o.vy-=1.92*vn*ny}}return true}return false}
    function clampP(P){var ox=P.x,oy=P.y;if(P.y<R_P+12)P.y=R_P+12;if(P.y>H-R_P-12)P.y=H-R_P-12;if(Math.abs(P.y-H/2)>=GOAL/2){if(P.x<R_P+12)P.x=R_P+12;if(P.x>W-R_P-12)P.x=W-R_P-12}corner(P,R_P,false);return Math.hypot(P.x-ox,P.y-oy)>.3}
    /* contre l'ordi, quel que soit son niveau */
    function bot(C){return C.mode==='solo'||C.mode==='facile'||C.mode==='dur'}
    PP.arcade({id:'hockey',
      duo:{j1:{U:['KeyW','KeyZ'],D:['KeyS'],L:['KeyA','KeyQ'],R:['KeyD']},j2:{U:['ArrowUp'],D:['ArrowDown'],L:['ArrowLeft'],R:['ArrowRight']},get:function(){return S},set:function(s){S=s}},
      setup:function(C){S={sc:[0,0],mouse:null,fx:[]};reset(0);C.keysText(bot(C)?'Ton palet suit la souris (ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd>) · premier à '+WIN:'J1 <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · J2 <kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> · premier à '+WIN);
        C.over('Air Hockey','Marque dans le but d\'en face. Frappe fort en arrivant vite sur le palet. Premier à '+WIN+' buts.','Engagement')},
      start:function(C){S.sc=[0,0];reset(0);S.wait=0},
      mouse:function(C,t,x,y){if(bot(C))S.mouse=[x,y]},
      step:function(C,dt){
        var k=C.keys;function ctl(m,i,up,lf,dn,rt){var sp=640,ax=(k[rt]?1:0)-(k[lf]?1:0),ay=(k[dn]?1:0)-(k[up]?1:0);if(ax||ay){var l=Math.hypot(ax,ay);m.x+=ax/l*sp*dt;m.y+=ay/l*sp*dt}}
        var m0=S.m[0],m1=S.m[1];m0.px=m0.x;m0.py=m0.y;m1.px=m1.x;m1.py=m1.y;
        if(bot(C)&&S.mouse&&!(k.KeyW||k.KeyA||k.KeyS||k.KeyD||k.KeyZ||k.KeyQ)){m0.x+=(S.mouse[0]-m0.x)*Math.min(1,dt*18);m0.y+=(S.mouse[1]-m0.y)*Math.min(1,dt*18)}
        ctl(m0,0,'KeyW','KeyA','KeyS','KeyD');ctl(m0,0,'KeyZ','KeyQ','KeyS','KeyD');
        if(C.mode==='duel')ctl(m1,1,'ArrowUp','ArrowLeft','ArrowDown','ArrowRight');
        else{var p=S.p,tx=W-110,ty=H/2;if(p.x>W/2-40){tx=p.x+28;ty=p.y;if(p.vx>200&&p.x<W-200){tx=W-120;ty=p.y}}else{ty=H/2+(p.y-H/2)*.5}var sp=(C.mode==='facile'?270:C.mode==='dur'?620:430)*dt,dx=tx-m1.x,dy=ty-m1.y,dl=Math.hypot(dx,dy);if(dl>1){m1.x+=dx/dl*Math.min(dl,sp);m1.y+=dy/dl*Math.min(dl,sp)}}
        [m0,m1].forEach(function(m,i){m.x=Math.max(i?W/2+R_M:R_M+12,Math.min(i?W-R_M-12:W/2-R_M,m.x));m.y=Math.max(R_M+12,Math.min(H-R_M-12,m.y));corner(m,R_M,false);m.vx=(m.x-m.px)/Math.max(dt,1e-3);m.vy=(m.y-m.py)/Math.max(dt,1e-3)});
        if(S.wait>0){S.wait-=dt;return}
        S.hitCd=Math.max(0,(S.hitCd||0)-dt);
        var P=S.p,steps=6;for(var s=0;s<steps;s++){var h=dt/steps;P.x+=P.vx*h;P.y+=P.vy*h;
          if(P.y<R_P+12){P.y=R_P+12;P.vy=Math.abs(P.vy)*.92;sfx.play('tick')}if(P.y>H-R_P-12){P.y=H-R_P-12;P.vy=-Math.abs(P.vy)*.92;sfx.play('tick')}
          var inGoal=Math.abs(P.y-H/2)<GOAL/2;
          if(P.x<R_P+12&&!inGoal){P.x=R_P+12;P.vx=Math.abs(P.vx)*.92;sfx.play('tick')}if(P.x>W-R_P-12&&!inGoal){P.x=W-R_P-12;P.vx=-Math.abs(P.vx)*.92;sfx.play('tick')}
          if(corner(P,R_P,true)&&S.hitCd<=0&&Math.hypot(P.vx,P.vy)>80){sfx.play('tick');S.hitCd=.08}
          if(P.x<-R_P||P.x>W+R_P){var sc=P.x<0?1:0;S.sc[sc]++;C.pop('BUT !',sc?'#3fa9ff':'#e2361b');C.shake(10);sfx.play(sc===0||C.mode==='duel'?'win':'lose');for(var f=0;f<30;f++)S.fx.push({x:P.x<0?20:W-20,y:P.y,vx:(Math.random()-.5)*500,vy:(Math.random()-.5)*500,t:1});
            if(S.sc[sc]>=WIN){C.stop();if(bot(C)&&sc===0)C.win();C.over(bot(C)?(sc===0?'Victoire !':'Perdu'):(sc===0?'J1 gagne !':'J2 gagne !'),S.sc[0]+' – '+S.sc[1],'Revanche');return}reset(sc===0?2:1);return}
          S.m.forEach(function(m){var dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy),md=R_M+R_P;if(d<md){if(d<=0){dx=m.x<W/2?1:-1;dy=0;d=1}var nx=dx/d,ny=dy/d;P.x=m.x+nx*md;P.y=m.y+ny*md;var rv=(P.vx-m.vx)*nx+(P.vy-m.vy)*ny;
              if(rv<0){P.vx-=1.9*rv*nx;P.vy-=1.9*rv*ny;if(S.hitCd<=0){sfx.play('hit');S.hitCd=.12;for(var q=0;q<6;q++)S.fx.push({x:P.x-nx*R_P,y:P.y-ny*R_P,vx:(Math.random()-.5)*260,vy:(Math.random()-.5)*260,t:.5})}}
              /* palet écrasé entre un maillet et la bande : le maillet recule et le palet file le long de la bande vers le centre */
              if(clampP(P)){m.x=P.x-nx*md;m.y=P.y-ny*md;var tx=-ny,ty=nx;if(tx*(W/2-P.x)+ty*(H/2-P.y)<0){tx=-tx;ty=-ty}var ps=Math.max(320,Math.hypot(m.vx,m.vy)*.6);P.vx=tx*ps+(W/2-P.x>0?40:-40);P.vy=ty*ps+(H/2-P.y>0?40:-40)}}})}
        P.vx*=Math.pow(.6,dt);P.vy*=Math.pow(.6,dt);var spd=Math.hypot(P.vx,P.vy);if(spd>1500){P.vx*=1500/spd;P.vy*=1500/spd}
        /* palet immobile trop longtemps : la table le renvoie doucement vers le centre */
        S.still=spd<35?(S.still||0)+dt:0;if(S.still>2.2){var cd=Math.hypot(W/2-P.x,H/2-P.y)||1;P.vx+=(W/2-P.x)/cd*190+(Math.random()-.5)*60;P.vy+=(H/2-P.y)/cd*190+(Math.random()-.5)*60;S.still=0}
        S.tr=S.tr||[];S.tr.push([P.x,P.y,spd]);if(S.tr.length>9)S.tr.shift();
        S.fx=S.fx.filter(function(f){f.t-=dt*1.5;f.x+=f.vx*dt;f.y+=f.vy*dt;return f.t>0});
        C.hud('<span>J1 <b>'+S.sc[0]+'</b></span><span>'+(bot(C)?'Ordi':'J2')+' <b>'+S.sc[1]+'</b></span>')},
      draw:function(C){var g=C.g;var bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#dfe9ef');bg.addColorStop(1,'#c9d8e2');g.fillStyle=INK;g.fillRect(0,0,W,H);ag.rr(g,8,8,W-16,H-16,60);g.fillStyle=bg;g.fill();
        g.strokeStyle=RED;g.lineWidth=4;g.beginPath();g.moveTo(W/2,10);g.lineTo(W/2,H-10);g.stroke();g.beginPath();g.arc(W/2,H/2,70,0,7);g.stroke();g.strokeStyle=BLU;[0,W].forEach(function(x){g.beginPath();g.arc(x,H/2,GOAL/2+30,0,7);g.stroke()});
        for(var i=0;i<40;i++){g.fillStyle='rgba(20,18,16,.08)';g.beginPath();g.arc(40+(i%10)*98,60+Math.floor(i/10)*140,2,0,7);g.fill()}
        g.fillStyle=INK;g.fillRect(0,H/2-GOAL/2,14,GOAL);g.fillRect(W-14,H/2-GOAL/2,14,GOAL);
        ag.txt(g,S.sc[0]+'',W/2-80,60,54,'rgba(226,54,27,.35)');ag.txt(g,S.sc[1]+'',W/2+80,60,54,'rgba(63,169,255,.45)');
        var P=S.p;(S.tr||[]).forEach(function(t,i){if(t[2]<350)return;g.fillStyle='rgba(20,18,16,'+(.03+i*.012)+')';g.beginPath();g.arc(t[0],t[1],R_P*(.45+i*.055),0,7);g.fill()});
        g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(P.x+5,P.y+6,R_P,R_P*.8,0,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(P.x,P.y,R_P,0,7);g.fill();g.strokeStyle='#444';g.lineWidth=3;g.beginPath();g.arc(P.x,P.y,R_P-6,0,7);g.stroke();
        S.m.forEach(function(m,i){var c=i?BLU:RED;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.arc(m.x+6,m.y+8,R_M,0,7);g.fill();var gr=g.createRadialGradient(m.x-10,m.y-12,4,m.x,m.y,R_M);gr.addColorStop(0,i?'#9fd4ff':'#ff8a6a');gr.addColorStop(1,c);g.fillStyle=gr;g.beginPath();g.arc(m.x,m.y,R_M,0,7);g.fill();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(m.x,m.y,13,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(m.x,m.y,8,0,7);g.fill()});
        S.fx.forEach(function(f){g.globalAlpha=f.t;g.fillStyle=YEL;g.fillRect(f.x,f.y,5,5)});g.globalAlpha=1;
        if(S.wait>0&&C.running&&S.sc[0]+S.sc[1])ag.txt(g,'PRÊTS',W/2,H/2,64,'rgba(20,18,16,.25)')}
    });
  })();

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

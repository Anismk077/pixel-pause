/* Pixel Pause — mini-jeux 3D avec ton perso, lot 1 */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!M3||!T)return;
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,GRN=0x3fe09a,CR=0xf1ece2,INK=0x141210,WOOD=0x8a5a3a;
  function act(C){return C.keys.Space||C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ}
  function bar(v,n){n=n||20;var k=Math.round(K.clamp(v,0,1)*n);return '<b style="font-family:monospace;letter-spacing:-1px">'+'█'.repeat(k)+'<span style="opacity:.25">'+'█'.repeat(n-k)+'</span></b>'}

  /* ===== 3D 1. SAUT DE NUAGE ===== */
  function cloud(S,z,r){var g=M3.group(S,null,0,0,z);for(var i=0;i<5;i++){var s=M3.sph(S,g,r*K.rnd(.45,.6),0xffffff,K.rnd(-r*.5,r*.5),-.35+K.rnd(-.1,.1),K.rnd(-r*.4,r*.4),{r:1,seg:12});s.scale.y=.5}M3.cyl(S,g,r,r*.9,.3,0xf4f8ff,0,-.15,0,{r:1});g.userData.r=r;return g}
  PP.mini({id:'m3nuages',three:true,intro:'Ton perso saute de nuage en nuage. Maintiens pour prendre de l\'élan, relâche pour sauter. Trop court ou trop long : tu tombes !',keys:'Maintiens <kbd>Espace</kbd> ou le clic, puis relâche',
    init:function(S,C){M3.world(S,{sky:0x8fc6ef,ground:false,near:20,far:70});S.cl=[cloud(S,0,1.6)];for(var i=0;i<3;i++)nc(S);S.p=M3.perso(S,{y:0});S.st='idle';S.ch=0;S.hold=false;S.z=0;S.camz=0},
    hud:function(S){return '<span>Nuages <b>'+S.score+'</b></span><span>Élan '+bar(S.ch)+'</span>'},
    step:function(S,C,dt){var h=act(C)||S.hold,p=S.p;
      if(S.st==='idle'&&h){S.st='charge';S.ch=0}if(S.st==='charge'){S.ch=Math.min(1,S.ch+dt*.8);p.m.position.y=-S.ch*.12;if(!h){S.st='jump';S.jt=0;S.z0=S.z;S.dz=S.ch*9;p.st.jump=1;p.m.position.y=0;K.sfx('ui')}}
      if(S.st==='jump'){S.jt+=dt/.75;var u=Math.min(1,S.jt);S.z=S.z0-S.dz*u;p.g.position.y=Math.sin(u*Math.PI)*(1+S.dz*.25);if(u>=1){var nx=S.cl[1],d=Math.abs(S.z-nx.position.z);if(d<=nx.userData.r){S.add(1);S.st='idle';K.sfx(d<.35?'pickup':'hit');if(d<.35){S.add(1);C.pop('Pile ! +2')}S.cl.shift();nc(S)}else{S.st='fall';S.vy=0;K.sfx('die')}}}
      if(S.st==='fall'){S.vy-=20*dt;p.g.position.y+=S.vy*dt;if(p.g.position.y<-12)S.end('<b>'+S.score+'</b> nuages')}
      p.g.position.z=S.z;S.cl.forEach(function(c,i){c.position.y=Math.sin(S.t*1.5+i)*.08});M3.anim(p,dt,{});S.camz+=(S.z-S.camz)*Math.min(1,dt*3);M3.cam(C,9,4,S.camz-3,0,0,S.camz-4);M3.follow(S,0,S.camz)},
    mouse:function(S,t){if(t==='down')S.hold=true;if(t==='up')S.hold=false}});
  function nc(S){var last=S.cl[S.cl.length-1],r=Math.max(.6,1.5-S.score*.04);S.cl.push(cloud(S,last.position.z-K.rnd(3,8),r))}

  /* ===== 3D 2. CHASSE AUX PIÈCES ===== */
  PP.mini({id:'m3pieces',three:true,intro:'60 secondes dans l\'arène. Ramasse un maximum de pièces et évite les boules à pics qui rebondissent. 3 vies.',keys:'Flèches / ZQSD, ou clic sur le sol pour y aller',
    init:function(S,C){M3.world(S,{sky:0xbfe3f5,ground:0x9bc46a,shadow:14});var A=9;[[0,-A,2*A,.6],[0,A,2*A,.6]].forEach(function(w){M3.box(S,null,w[2]+.6,.8,.6,WOOD,w[0],.4,w[1])});[[-A,0],[A,0]].forEach(function(w){M3.box(S,null,.6,.8,2*A,WOOD,w[0],.4,w[1])});
      S.p=M3.perso(S,{});S.c=[];S.b=[];S.life=3;S.inv=0;S.tgt=null;for(var i=0;i<6;i++)pcoin(S);pball(S);pball(S)},
    hud:function(S){return '<span>Pièces <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,60-S.t).toFixed(0)+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){if(S.t>=60){S.end('<b>'+S.score+'</b> pièces ramassées.');return}var p=S.p,d=M3.dir(C);if(d[0]||d[1])S.tgt=null;else if(S.tgt){var dx=S.tgt.x-p.g.position.x,dz=S.tgt.z-p.g.position.z,l=Math.hypot(dx,dz);if(l>.2)d=[dx/l,dz/l];else S.tgt=null}
      p.g.position.x=K.clamp(p.g.position.x+d[0]*6*dt,-8.3,8.3);p.g.position.z=K.clamp(p.g.position.z+d[1]*6*dt,-8.3,8.3);M3.face(p,d[0],d[1]);M3.anim(p,dt,{walk:!!(d[0]||d[1]),speed:1.4});if(S.inv>0){S.inv-=dt;p.g.visible=Math.floor(S.inv*10)%2===0}else p.g.visible=true;
      var px=p.g.position.x,pz=p.g.position.z;S.c=S.c.filter(function(c){c.rotation.z+=dt*3;if(Math.hypot(c.position.x-px,c.position.z-pz)<.8){S.add(1);K.sfx('pickup');S.scene.remove(c);pcoin(S);if(S.score%8===0)pball(S);return false}return true});
      S.b.forEach(function(b){b.position.x+=b.userData.vx*dt;b.position.z+=b.userData.vz*dt;if(Math.abs(b.position.x)>8)b.userData.vx*=-1;if(Math.abs(b.position.z)>8)b.userData.vz*=-1;b.rotation.x+=dt*3;b.rotation.z+=dt*2;
        if(S.inv<=0&&Math.hypot(b.position.x-px,b.position.z-pz)<1.1){S.life--;S.inv=2;K.sfx('hurt');C.shake(8);if(S.life<=0)S.end('<b>'+S.score+'</b> pièces ramassées.')}});
      M3.cam(C,px*.5,13,pz*.5+11,px*.6,0,pz*.6,Math.min(1,dt*4))},
    mouse:function(S,t,x,y,C){if(t==='down'){var g=M3.ground(C,x,y,0);if(g)S.tgt={x:K.clamp(g.x,-8.3,8.3),z:K.clamp(g.z,-8.3,8.3)}}}});
  function pcoin(S){var c=M3.coin(S,K.rnd(-7.5,7.5),.6,K.rnd(-7.5,7.5));S.c.push(c)}
  function pball(S){var g=M3.group(S,null,K.pick([-7,7]),.7,K.rnd(-7,7));M3.sph(S,g,.6,0x4a4540,0,0,0,{r:.4,m:.5});for(var i=0;i<8;i++){var a=i/8*6.283,c=M3.cone(S,g,.12,.4,RED,Math.cos(a)*.65,0,Math.sin(a)*.65,{seg:6});c.rotation.z=-Math.PI/2;c.rotation.y=-a}var c2=M3.cone(S,g,.12,.4,RED,0,.65,0,{seg:6});var sp=K.rnd(3,5)+S.b.length*.3,a2=K.rnd(6.283);g.userData={vx:Math.cos(a2)*sp,vz:Math.sin(a2)*sp};S.b.push(g)}

  /* ===== 3D 3. 1, 2, 3, SOLEIL ! ===== */
  var LEN=36;
  PP.mini({id:'m3soleil',three:true,low:true,intro:'Avance vers le gardien quand il a le dos tourné. Quand il se retourne, ne bouge plus ! Si tu bouges, tu es éliminé. Le record est ton meilleur temps.',keys:'Maintiens <kbd>↑</kbd> / <kbd>Espace</kbd> ou le clic pour avancer',
    init:function(S,C){M3.world(S,{sky:0xf3d9a8,ground:0xd8c08a,near:30,far:80});M3.box(S,null,14,.05,.4,RED,0,.03,-LEN,{noShadow:true});M3.box(S,null,14,.05,.4,CR,0,.03,0,{noShadow:true});for(var i=0;i<6;i++){M3.tree(S,-9,-i*7,1.2);M3.tree(S,9,-i*7-3,1.1)}
      S.gd=M3.perso(S,{random:true,z:-LEN-2,scale:.95});S.gd.yaw=0;S.p=M3.perso(S,{x:0});S.p.yaw=0;S.bots=[];for(var b=0;b<5;b++){var bt=M3.perso(S,{random:true,x:[-5,-3,3,5,-1.5][b]*1+(b===4?3:0),z:0});bt.react=K.rnd(.12,.45);bt.sp=K.rnd(3,4.2);bt.brave=K.rnd(0,.35);bt.out=false;S.bots.push(bt)}
      S.ph='green';S.pt=K.rnd(2,4);S.watch=0;S.hold=false;S.place=1},
    hud:function(S){return '<span>Temps <b>'+S.t.toFixed(1)+' s</b></span><span>'+(S.ph==='green'?'Avance !':S.ph==='turn'?'Il se retourne…':'NE BOUGE PLUS')+'</span><span>Distance <b>'+Math.max(0,Math.round(LEN+S.p.g.position.z))+' m</b></span>'},
    step:function(S,C,dt){S.pt-=dt;if(S.pt<=0){if(S.ph==='green'){S.ph='turn';S.pt=.35;K.sfx('count')}else if(S.ph==='turn'){S.ph='red';S.pt=K.rnd(1.4,3);S.watch=0;K.sfx('go')}else{S.ph='green';S.pt=K.rnd(1.2,3.5)}}
      if(S.ph==='red')S.watch+=dt;S.gd.yaw=S.ph==='green'?0:Math.PI;M3.anim(S.gd,dt,{});
      var p=S.p,mv=act(C)||S.hold;if(mv)p.g.position.z-=4*dt;M3.anim(p,dt,{walk:mv,speed:1.3});
      if(mv&&S.ph==='red'&&S.watch>.25){K.sfx('die');p.st.jump=0;S.end('Il t\'a vu bouger ! Éliminé à <b>'+Math.round(-p.g.position.z)+' m</b>.',true);return}
      S.bots.forEach(function(b){if(b.out||b.done){M3.anim(b,dt,{});return}var go=S.ph==='green'||(S.ph==='turn'&&Math.random()<b.brave)||(S.ph==='red'&&S.watch<b.react*.5);if(go)b.g.position.z-=b.sp*dt;if(S.ph==='red'&&go&&S.watch>.25){b.out=true;b.g.rotation.z=1.4;b.g.position.y=.3;K.sfx('hurt')}if(b.g.position.z<=-LEN){b.done=true;S.place++}M3.anim(b,dt,{walk:go,speed:1.3})});
      if(p.g.position.z<=-LEN){S.score=Math.round(S.t*10)/10;S.win('Arrivé '+(S.place===1?'<b>premier</b>':'<b>'+S.place+'e</b>')+' en <b>'+S.t.toFixed(1)+' s</b> !')}
      var z=p.g.position.z;M3.cam(C,0,4.5,z+7,0,1,z-6,Math.min(1,dt*4));M3.follow(S,0,z)},
    mouse:function(S,t){if(t==='down')S.hold=true;if(t==='up')S.hold=false}});

  /* ===== 3D 4. 100 MÈTRES ===== */
  PP.mini({id:'m3sprint',three:true,low:true,intro:'Appuie sur gauche et droite <b>en alternant</b> le plus vite possible pour courir. Bats les 3 coureurs. Le record est ton meilleur temps.',keys:'Alterne <kbd>←</kbd> <kbd>→</kbd> (ou <kbd>Q</kbd> <kbd>D</kbd>), ou clique à gauche puis à droite',
    init:function(S,C){M3.world(S,{sky:0xa9d6ef,ground:0x6c9a4a,near:40,far:120,shadow:12});var tr=M3.box(S,null,10,.05,130,0xc0503a,0,.02,-50,{noShadow:true});for(var i=0;i<=4;i++)M3.box(S,null,.06,.06,130,CR,-5+i*2.5,.05,-50,{noShadow:true});M3.box(S,null,10,.07,.3,CR,0,.05,0,{noShadow:true});M3.box(S,null,10,.07,.5,CR,0,.05,-100,{noShadow:true});
      for(var k=0;k<14;k++){M3.box(S,null,2,1.2+K.rnd(.6),4,K.pick([BLU,RED,YEL,0x4a4540]),-8.5,.6,-k*8)}
      S.p=M3.perso(S,{x:-1.25});S.bots=[3.75,1.25,-3.75].map(function(x,i){var b=M3.perso(S,{random:true,x:x});b.v=0;b.top=K.rnd(8.4,9.6);b.acc=K.rnd(3,4.5);return b});S.v=0;S.last='';S.go=1.2;S.fin=0;S.place=1;S.tt=0},
    hud:function(S){return '<span>Temps <b>'+Math.max(0,S.tt).toFixed(2)+' s</b></span><span>Vitesse '+bar(S.v/11,14)+'</span><span>Reste <b>'+Math.max(0,Math.round(100+S.p.g.position.z))+' m</b></span>'},
    step:function(S,C,dt){if(S.go>0){S.go-=dt;if(S.go<=0){C.pop('PAN !','#e2361b');K.sfx('go')}}else S.tt+=dt;
      var p=S.p;S.v=Math.max(0,S.v-dt*4.5);if(S.go<=0&&!S.fin)p.g.position.z-=S.v*dt;M3.anim(p,dt,{walk:S.v>.5,speed:.5+S.v/6});
      S.bots.forEach(function(b){if(S.go<=0){b.v=Math.min(b.top,b.v+b.acc*dt);if(b.g.position.z>-100){b.g.position.z-=b.v*dt;if(b.g.position.z<=-100&&!S.fin)S.place++}}M3.anim(b,dt,{walk:b.v>.5&&b.g.position.z>-100,speed:.5+b.v/6})});
      if(!S.fin&&p.g.position.z<=-100){S.fin=1;S.score=Math.round(S.tt*100)/100;if(S.place===1)S.win('<b>Premier !</b> '+S.tt.toFixed(2)+' s');else S.end('Arrivé <b>'+S.place+'e</b> en <b>'+S.tt.toFixed(2)+' s</b>.')}
      var z=p.g.position.z;M3.cam(C,6,3,z+5,0,1,z-4,Math.min(1,dt*5));M3.follow(S,0,z)},
    key:function(S,k,down){if(!down)return;var s=k==='ArrowLeft'||k==='KeyA'||k==='KeyQ'?'L':k==='ArrowRight'||k==='KeyD'?'R':'';if(s)tap(S,s)},
    mouse:function(S,t,x){if(t==='down')tap(S,x<480?'L':'R')}});
  function tap(S,s){if(S.go>0)return;if(s!==S.last){S.v=Math.min(11,S.v+.9);S.last=s}}

  /* ===== 3D 5. PONT DE VERRE ===== */
  var ROWS=10;
  PP.mini({id:'m3pont',three:true,intro:'Un pont de 10 rangées de vitres. Dans chaque rangée, une vitre casse sous ton poids. Choisis gauche ou droite… 3 vies, et une vitre cassée reste cassée !',keys:'<kbd>←</kbd> / <kbd>→</kbd> ou clic sur une vitre',
    init:function(S,C){M3.world(S,{sky:0x1d2a3a,ground:false,near:15,far:60});S.scene.add(new T.AmbientLight(0x8899bb,.6));M3.box(S,null,6,1,4,0x4a4540,0,-.5,1.5);M3.box(S,null,6,1,4,0x4a4540,0,-.5,-ROWS*2.4-1.5);
      S.g=[];for(var r=0;r<ROWS;r++){var bad=K.ri(0,1),row=[];for(var s=0;s<2;s++){var gl=M3.box(S,null,1.6,.12,1.6,new T.MeshStandardMaterial({color:0xbfe8ff,transparent:true,opacity:.55,roughness:.1,metalness:.2}),s?1.1:-1.1,0,-(r+1)*2.4);gl.userData={bad:s===bad,broken:false};row.push(gl)}[-1.95,-.25,.25,1.95].forEach(function(x){M3.box(S,null,.08,.08,2.4,0x9a9aa0,x,0,-(r+1)*2.4)});S.g.push(row)}
      S.p=M3.perso(S,{z:0});S.safe={x:0,z:0};S.row=-1;S.side=0;S.life=3;S.st='idle'},
    hud:function(S){return '<span>Rangée <b>'+(S.row+1)+' / '+ROWS+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){var p=S.p;if(S.st==='jump'){S.jt+=dt/.5;var u=Math.min(1,S.jt);p.g.position.x=S.fx+(S.tx-S.fx)*u;p.g.position.z=S.fz+(S.tz-S.fz)*u;p.g.position.y=Math.sin(u*Math.PI)*1;if(u>=1){var gl=S.g[S.row][S.side];if(gl.userData.bad){gl.userData.broken=true;gl.visible=false;K.sfx('crash');C.shake(10);for(var i=0;i<14;i++){var sh=M3.box(S,null,.3,.05,.3,0xbfe8ff,gl.position.x+K.rnd(-.6,.6),0,gl.position.z+K.rnd(-.6,.6));sh.userData.v=K.rnd(-2,0);(S.shards=S.shards||[]).push(sh)}S.st='fall';S.vy=0}else{S.st='idle';S.safe={x:gl.position.x,z:gl.position.z};K.sfx('hit');S.score=S.row+1;if(S.row===ROWS-1){S.st='done';S.score=ROWS+S.life*2;S.win('Traversé avec <b>'+S.life+'</b> vie(s) restantes !')}}}}
      if(S.st==='fall'){S.vy-=18*dt;p.g.position.y+=S.vy*dt;if(p.g.position.y<-8){S.life--;if(S.life<=0){S.end('Tombé à la rangée <b>'+(S.row+1)+'</b>.');return}S.row--;S.st='idle';p.g.position.set(S.safe.x,0,S.safe.z)}}
      (S.shards||[]).forEach(function(s){s.userData.v-=14*dt;s.position.y+=s.userData.v*dt;s.rotation.x+=dt*4});
      M3.anim(p,dt,{});var z=p.g.position.z;M3.cam(C,0,3.6,z+4.6,0,.4,z-5,Math.min(1,dt*4));M3.follow(S,0,z)},
    key:function(S,k,down){if(!down)return;if(k==='ArrowLeft'||k==='KeyA'||k==='KeyQ')pjump(S,0);if(k==='ArrowRight'||k==='KeyD')pjump(S,1)},
    mouse:function(S,t,x){if(t==='down')pjump(S,x<480?0:1)}});
  function pjump(S,s){if(S.st!=='idle'||S.row>=ROWS-1)return;var nr=S.row+1,gl=S.g[nr][s];if(gl.userData.broken)return;S.fx=S.p.g.position.x;S.fz=S.p.g.position.z;S.tx=gl.position.x;S.tz=gl.position.z;S.row=nr;S.side=s;S.st='jump';S.jt=0;S.p.st.jump=1;M3.face(S.p,S.tx-S.fx,S.tz-S.fz);K.sfx('ui')}

  /* ===== 3D 6. BALLE AUX PRISONNIERS ===== */
  PP.mini({id:'m3prisonniers',three:true,intro:'Quatre lanceurs t\'entourent et te visent. Bouge sans arrêt pour esquiver les ballons ! Ils lancent de plus en plus vite. 3 vies.',keys:'Flèches / ZQSD, ou clic sur le sol',
    init:function(S,C){M3.world(S,{sky:0xbfe3f5,ground:0x3a8cc4,shadow:12});M3.box(S,null,14,.03,14,0x5aa0d0,0,.01,0,{noShadow:true});[[-7,0,.1,14],[7,0,.1,14],[0,-7,14,.1],[0,7,14,.1]].forEach(function(l){M3.box(S,null,l[2],.04,l[3],CR,l[0],.03,l[1],{noShadow:true})});
      S.p=M3.perso(S,{});S.th=[[-9,0],[9,0],[0,-9],[0,9]].map(function(q){var b=M3.perso(S,{random:true,x:q[0],z:q[1]});M3.face(b,-q[0],-q[1]);b.g.rotation.y=b.yaw;b.cd=K.rnd(1,3);return b});S.balls=[];S.life=3;S.inv=0;S.tgt=null},
    hud:function(S){return '<span>Tenu <b>'+S.t.toFixed(1)+' s</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){var p=S.p,d=M3.dir(C);if(d[0]||d[1])S.tgt=null;else if(S.tgt){var dx=S.tgt.x-p.g.position.x,dz=S.tgt.z-p.g.position.z,l=Math.hypot(dx,dz);if(l>.2)d=[dx/l,dz/l];else S.tgt=null}
      p.g.position.x=K.clamp(p.g.position.x+d[0]*6.5*dt,-6.5,6.5);p.g.position.z=K.clamp(p.g.position.z+d[1]*6.5*dt,-6.5,6.5);M3.face(p,d[0],d[1]);M3.anim(p,dt,{walk:!!(d[0]||d[1]),speed:1.4});if(S.inv>0){S.inv-=dt;p.g.visible=Math.floor(S.inv*10)%2===0}else p.g.visible=true;
      var px=p.g.position.x,pz=p.g.position.z;S.th.forEach(function(b){b.cd-=dt;M3.anim(b,dt,{});if(b.cd<=0){b.cd=Math.max(.7,2.6-S.t/25)+K.rnd(0,1);var bx=b.g.position.x,bz=b.g.position.z,lead=Math.random()<.5?.4:0,tx=px+d[0]*6.5*lead,tz=pz+d[1]*6.5*lead,dx=tx-bx,dz=tz-bz,l=Math.hypot(dx,dz),sp=9+S.t*.12;
        var m=M3.sph(S,null,.3,K.pick([RED,YEL,0xa46bff]),bx,1.3,bz);m.userData={vx:dx/l*sp,vz:dz/l*sp};S.balls.push(m);b.st.jump=.5;K.sfx('shoot')}});
      S.balls=S.balls.filter(function(m){m.position.x+=m.userData.vx*dt;m.position.z+=m.userData.vz*dt;m.rotation.x+=dt*8;if(S.inv<=0&&Math.hypot(m.position.x-px,m.position.z-pz)<.6){S.life--;S.inv=1.6;K.sfx('hurt');C.shake(8);S.scene.remove(m);if(S.life<=0){S.score=Math.floor(S.t*10);S.end('Tenu <b>'+S.t.toFixed(1)+' s</b>.')}return false}
        if(Math.abs(m.position.x)>11||Math.abs(m.position.z)>11){S.scene.remove(m);return false}return true});S.score=Math.floor(S.t*10);
      var px2=S.p.g.position.x,pz2=S.p.g.position.z;M3.cam(C,px2*.4,10,pz2*.4+8.5,px2*.5,0,pz2*.5,Math.min(1,dt*4))},
    mouse:function(S,t,x,y,C){if(t==='down'){var g=M3.ground(C,x,y,0);if(g)S.tgt={x:K.clamp(g.x,-6.5,6.5),z:K.clamp(g.z,-6.5,6.5)}}}});

  /* ===== 3D 7. CHAMBOULE-TOUT ===== */
  function cstand(S){(S.cans||[]).forEach(function(c){S.scene.remove(c)});S.cans=[];var lay=[[-.6,0],[0,0],[.6,0],[-.3,1],[.3,1],[0,2]];lay.forEach(function(l){var c=M3.cyl(S,null,.25,.25,.6,K.pick([RED,BLU,GRN,YEL]),l[0],1.3+l[1]*.6,-8,{r:.3,m:.6});c.userData={vx:0,vy:0,vz:0,down:false,moving:false};S.cans.push(c)});S.balls=3;S.ball=null}
  PP.mini({id:'m3chamboule',three:true,intro:'Fête foraine ! Vise la pyramide de boîtes et lance la balle. 5 stands, 3 balles par stand. Tout faire tomber rapporte un bonus.',keys:'Vise à la souris, clic pour lancer',
    init:function(S,C){M3.world(S,{sky:0x2a1e3a,ground:0x5b3b22,near:20,far:50});S.scene.add(new T.AmbientLight(0xffd9a0,.5));M3.box(S,null,4,1,1.2,0xa8723a,0,.5,-8);M3.box(S,null,6,4,.3,RED,0,2,-9.5);M3.box(S,null,6,.3,1,YEL,0,4.1,-9.2);for(var i=0;i<8;i++){var l=new T.PointLight([0xff5050,0xffd050,0x50a0ff][i%3],2,8);l.position.set(-4+i*1.2,4,-7);S.scene.add(l)}
      S.p=M3.perso(S,{z:0});S.p.yaw=0;S.stand=1;cstand(S);S.aim=new T.Vector3(0,1.8,-8);S.wait=0},
    hud:function(S){return '<span>Stand <b>'+S.stand+' / 5</b></span><span>Balles <b>'+'●'.repeat(S.balls)+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var p=S.p;M3.anim(p,dt,{});
      if(S.ball){var b=S.ball,u=b.userData;u.vy-=9.8*dt;b.position.x+=u.vx*dt;b.position.y+=u.vy*dt;b.position.z+=u.vz*dt;S.cans.forEach(function(c){if(!c.userData.hit&&b.position.distanceTo(c.position)<.45){c.userData.hit=true;c.userData.moving=true;c.userData.vx=u.vx*.3+K.rnd(-1,1);c.userData.vz=u.vz*.3;c.userData.vy=2+K.rnd(1);K.sfx('hit');u.vx*=.6;u.vz*=.6}});if(b.position.y<0||b.position.z<-10){S.scene.remove(b);S.ball=null;if(S.balls<=0)S.wait=1.4}}
      S.cans.forEach(function(c){var u=c.userData;if(!u.moving){var under=S.cans.some(function(o){return o!==c&&!o.userData.moving&&Math.abs(o.position.x-c.position.x)<.55&&Math.abs(o.position.y-(c.position.y-.6))<.1});if(c.position.y>1.4&&!under){u.moving=true;u.vy=0}return}
        u.vy-=9.8*dt;c.position.x+=u.vx*dt;c.position.y+=u.vy*dt;c.position.z+=u.vz*dt;c.rotation.x+=dt*5;S.cans.forEach(function(o){if(o!==c&&!o.userData.moving&&o.position.distanceTo(c.position)<.5){o.userData.moving=true;o.userData.vx=u.vx*.6+K.rnd(-.5,.5);o.userData.vz=u.vz*.5-.5;o.userData.vy=1}});
        if(!u.down&&(c.position.y<.9||Math.abs(c.position.x)>2.1||c.position.z<-8.65)){u.down=true;S.add(10);K.sfx('ui')}if(c.position.y<.3){c.position.y=.3;u.vy=0;u.vx*=.5;u.vz*=.5}});
      if(S.wait>0){S.wait-=dt;if(S.wait<=0||S.cans.every(function(c){return c.userData.down})){if(S.cans.every(function(c){return c.userData.down})){S.add(50);C.pop('Tout est tombé ! +50','#e2361b');K.sfx('win')}S.wait=0;S.stand++;if(S.stand>5){S.end();return}cstand(S)}}
      else if(!S.ball&&S.cans.every(function(c){return c.userData.down})&&S.balls<3)S.wait=1;
      M3.cam(C,0,2.6,3.2,0,1.6,-8,1)},
    mouse:function(S,t,x,y,C){if(t==='move'||t==='down'){var v2=new T.Vector3(x/480-1,1-y/270,.5).unproject(C.cam).sub(C.cam.position).normalize(),k=(-8-C.cam.position.z)/v2.z;S.aim=C.cam.position.clone().add(v2.multiplyScalar(k))}
      if(t==='down'&&!S.ball&&S.balls>0&&S.wait<=0){S.balls--;var b=M3.sph(S,null,.18,0xf1ece2,.4,1.6,-.5),tt=.75,a=S.aim;b.userData={vx:(a.x-.4)/tt,vz:(a.z+.5)/tt,vy:(a.y-1.6)/tt+.5*9.8*tt};S.ball=b;S.p.st.jump=.4;K.sfx('shoot')}}});

  /* ===== 3D 8. SOL QUI TOMBE ===== */
  var N8=9,TS=1.8;
  PP.mini({id:'m3sol',three:true,intro:'Chaque dalle sur laquelle on marche tombe peu après. Reste en vie plus longtemps que les 3 bots ! Ne t\'arrête jamais trop longtemps…',keys:'Flèches / ZQSD, ou clic sur une dalle',
    init:function(S,C){M3.world(S,{sky:0x2b2622,ground:false,near:25,far:60,shadow:14});S.scene.add(new T.AmbientLight(0xffffff,.3));S.tl=[];for(var r=0;r<N8;r++)for(var c=0;c<N8;c++){var tl=M3.box(S,null,TS-.08,.4,TS-.08,(r+c)%2?0xf3c623:0xe2361b,(c-(N8-1)/2)*TS,-.2,(r-(N8-1)/2)*TS,{r:.5});tl.userData={t:-1,fall:false,vy:0};S.tl.push(tl)}
      S.p=M3.perso(S,{});S.bots=[[-5,-5],[5,-5],[-5,5]].map(function(q){var b=M3.perso(S,{random:true,x:q[0],z:q[1]});b.vy=0;b.out=false;b.goal=null;return b});S.p.vy=0;S.tgt=null;S.alive=3},
    hud:function(S){return '<span>Tenu <b>'+S.t.toFixed(1)+' s</b></span><span>Bots restants <b>'+S.alive+'</b></span>'},
    step:function(S,C,dt){var p=S.p,d=M3.dir(C);if(d[0]||d[1])S.tgt=null;else if(S.tgt){var dx=S.tgt.x-p.g.position.x,dz=S.tgt.z-p.g.position.z,l=Math.hypot(dx,dz);if(l>.2)d=[dx/l,dz/l];else S.tgt=null}
      if(p.vy===0){p.g.position.x+=d[0]*5*dt;p.g.position.z+=d[1]*5*dt}M3.face(p,d[0],d[1]);M3.anim(p,dt,{walk:!!(d[0]||d[1]),speed:1.3});
      S.tl.forEach(function(tl){var u=tl.userData;if(u.t>0){u.t-=dt;tl.position.y=-.2+Math.sin(S.t*40)*.03;if(u.t<=0)u.fall=true}if(u.fall){u.vy-=15*dt;tl.position.y+=u.vy*dt}});
      solFall(S,p,true,dt);S.bots.forEach(function(b){if(b.out)return;var bx=b.g.position.x,bz=b.g.position.z;if(!b.goal||Math.hypot(b.goal.x-bx,b.goal.z-bz)<.3||Math.random()<dt*.5){var ok=S.tl.filter(function(tl){return tl.userData.t<0&&!tl.userData.fall&&Math.hypot(tl.position.x-bx,tl.position.z-bz)<5});var g=ok.length?K.pick(ok):null;b.goal=g?{x:g.position.x,z:g.position.z}:{x:bx,z:bz}}
        var dx=b.goal.x-bx,dz=b.goal.z-bz,l=Math.hypot(dx,dz)||1;if(b.vy===0&&l>.2){b.g.position.x+=dx/l*4.2*dt;b.g.position.z+=dz/l*4.2*dt;M3.face(b,dx,dz)}M3.anim(b,dt,{walk:l>.2,speed:1.3});if(solFall(S,b,false,dt)){b.out=true;S.alive--;K.sfx('die')}});
      S.score=Math.floor(S.t*10)+(3-S.alive)*50;var px3=p.g.position.x,pz3=p.g.position.z;M3.cam(C,px3*.5,11,pz3*.5+9,px3*.6,0,pz3*.6,Math.min(1,dt*4))},
    mouse:function(S,t,x,y,C){if(t==='down'){var g=M3.ground(C,x,y,0);if(g)S.tgt={x:g.x,z:g.z}}}});
  function solFall(S,b,me,dt){var x=b.g.position.x,z=b.g.position.z,c=Math.round(x/TS+(N8-1)/2),r=Math.round(z/TS+(N8-1)/2),tl=(r>=0&&r<N8&&c>=0&&c<N8)?S.tl[r*N8+c]:null;
    if(b.vy===0&&tl&&!tl.userData.fall){if(tl.userData.t<0)tl.userData.t=.55;return false}b.vy-=25*dt;b.g.position.y+=b.vy*dt;if(b.g.position.y<-10){if(me){K.sfx('die');S.end('Tombé après <b>'+S.t.toFixed(1)+' s</b>. '+(S.alive===0?'Tu étais le dernier !':'Bots encore debout : '+S.alive))}return true}return false}

  /* ===== 3D 9. VERGER ===== */
  PP.mini({id:'m3verger',three:true,intro:'Les pommes tombent des arbres ! Attrape-les dans ton panier. Évite les pommes pourries (marron). 3 pommes ratées et c\'est fini.',keys:'<kbd>←</kbd><kbd>→</kbd> ou la souris',
    init:function(S,C){M3.world(S,{sky:0xa9d6ef,ground:0x7fb069,shadow:12});for(var i=0;i<5;i++)M3.tree(S,-6+i*3,-3,1.9);for(var j=0;j<6;j++)M3.tree(S,-8+j*3.3,-9,1.6);
      S.p=M3.perso(S,{z:0});S.p.yaw=Math.PI;S.bk=M3.group(S,S.p.g,0,1,-.55);M3.cyl(S,S.bk,.5,.35,.4,0xc98b4a,0,0,0);S.ap=[];S.sp=0;S.miss=0;S.mx=null},
    hud:function(S){return '<span>Pommes <b>'+S.score+'</b></span><span>Ratées <b>'+S.miss+' / 3</b></span>'},
    step:function(S,C,dt){var p=S.p,v=(C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0);if(v)S.mx=null;var x=p.g.position.x;if(S.mx!=null)v=K.clamp((S.mx-x)*2,-1,1);p.g.position.x=K.clamp(x+v*7*dt,-6.5,6.5);M3.anim(p,dt,{walk:Math.abs(v)>.2,speed:1.3});M3.arms(p,-1.2,null,-1.2,null);
      S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.45,1.3-S.t/60);var bad=Math.random()<.18,a=M3.sph(S,null,.22,bad?0x6a4a2a:K.pick([RED,0x9bd34a,YEL]),K.rnd(-6.5,6.5),4.2,-.4);a.userData={vy:0,bad:bad,wait:.5};S.ap.push(a)}
      S.ap=S.ap.filter(function(a){var u=a.userData;if(u.wait>0){u.wait-=dt;a.position.x+=Math.sin(S.t*30)*.003;return true}u.vy-=9*dt;a.position.y+=u.vy*dt*(.7+S.t/120);
        if(a.position.y<1.35&&a.position.y>.9&&Math.abs(a.position.x-p.g.position.x)<.6){S.scene.remove(a);if(u.bad){K.sfx('crash');C.shake(8);S.end('Pomme pourrie ! <b>'+S.score+'</b> pommes')}else{S.add(1);K.sfx('eat')}return false}
        if(a.position.y<.2){S.scene.remove(a);if(!u.bad){S.miss++;K.sfx('hurt');if(S.miss>=3)S.end('<b>'+S.score+'</b> pommes')}return false}return true});
      M3.cam(C,0,4,8,0,2,-1,1)},
    mouse:function(S,t,x,y,C){if(t==='move'||t==='down'){var g=M3.ground(C,x,y,1);if(g)S.mx=g.x}}});

  /* ===== 3D 10. MARTEAU DE FOIRE : on charge en tapant comme un fou, puis méga coup au bon moment ===== */
  PP.mini({id:'m3marteau',three:true,intro:'3 coups. D\'abord <b>tape Espace le plus vite possible</b> pendant 3 secondes pour charger la force. Ensuite, le méga coup : clique quand le curseur passe dans la zone rouge pour multiplier ta force. Fais sonner la cloche !',keys:'Charge : tape <kbd>Espace</kbd> (ou clique) à toute vitesse · Méga coup : <kbd>Espace</kbd> / clic dans la zone rouge',
    init:function(S,C){M3.world(S,{sky:0x2a1e3a,ground:0x5b3b22,near:20,far:50});S.scene.add(new T.AmbientLight(0xffd9a0,.6));M3.box(S,null,.5,7,.4,RED,1.5,3.5,-1);for(var i=0;i<10;i++)M3.box(S,null,.55,.05,.45,i===9?YEL:CR,1.5,.7+i*.65,-.98,{noShadow:true});S.bell=M3.sph(S,null,.35,YEL,1.5,7.2,-.9,{r:.2,m:.8});
      M3.box(S,null,1,.25,1,0x4a4540,1.5,.12,-.3);S.puck=M3.box(S,null,.35,.2,.15,0xc9c6c0,1.5,.6,-.7,{r:.3,m:.7});S.p=M3.perso(S,{x:0,z:0});M3.face(S.p,1,0);S.hm=M3.group(S,null,.2,1.6,-.3);M3.cyl(S,S.hm,.04,.04,1.3,WOOD,0,.65,0);M3.box(S,S.hm,.5,.3,.3,0x4a4540,0,1.3,0);
      for(var k=0;k<6;k++){var l=new T.PointLight([0xff5050,0xffd050,0x50a0ff][k%3],2.5,8);l.position.set(-3+k*1.4,4,-2);S.scene.add(l)}S.tries=0;mready(S)},
    hud:function(S){var h='<span>Coup <b>'+Math.min(3,S.tries+1)+' / 3</b></span><span>Score <b>'+S.score+'</b></span>';if(S.st==='ready')h+='<span>Tape <kbd>Espace</kbd> pour commencer à charger !</span>';if(S.st==='charge')h+='<span>CHARGE ! '+bar(S.ch)+' <b>'+Math.max(0,S.ct).toFixed(1)+' s</b></span>';
      if(S.st==='mega'){var n=24,c=Math.round(S.cur*(n-1)),z0=Math.round(S.z0*n),z1=Math.round(S.z1*n),s='';for(var i=0;i<n;i++)s+='<span style="color:'+(i===c?'#f1ece2':(i>=z0&&i<z1)?'#e2361b':'#5b5048')+'">'+(i===c?'▼':'█')+'</span>';h+='<span>MÉGA COUP <b style="font-family:monospace;letter-spacing:-1px">'+s+'</b></span>'}return h},
    step:function(S,C,dt){var p=S.p;M3.anim(p,dt,{});
      if(S.st==='charge'){S.ct-=dt;S.ch=Math.max(0,S.ch-dt*.18);S.hm.rotation.z=.3+Math.sin(S.t*30)*S.ch*.15;M3.arms(p,-2.6,null,-2.6,null);if(S.ct<=0){S.st='mega';S.cur=0;S.dir=1;S.z0=K.rnd(.45,.75);S.z1=S.z0+Math.max(.08,.2-S.tries*.04);K.sfx('go')}}
      if(S.st==='mega'){S.cur+=S.dir*dt*(1.3+S.tries*.3);if(S.cur>1){S.cur=1;S.dir=-1}if(S.cur<0){S.cur=0;S.dir=1}S.hm.rotation.z=.3+S.cur*.4;M3.arms(p,-2.6-S.cur*.3,null,-2.6-S.cur*.3,null)}
      if(S.st==='swing'){S.pt+=dt;var k=Math.min(1,S.pt/.16);S.hm.rotation.z=.3-k*1.9;M3.arms(p,-2.6+k*1.9,null,-2.6+k*1.9,null);if(S.pt>=.16){S.st='rise';S.h=0;S.top=.6+Math.min(1,S.power)*6.2;K.sfx('crash');C.shake(4+S.power*8)}}
      if(S.st==='rise'){S.h=Math.min(S.top,S.h+dt*14);S.puck.position.y=.6+S.h;if(S.h>=S.top){var pts=Math.round(Math.min(1,S.power)*100);if(S.power>=1){pts=150+Math.round((S.power-1)*100);C.pop('DING ! +'+pts,'#e2361b');K.sfx('win');S.bell.scale.setScalar(1.3)}else C.pop('+'+pts);S.add(pts);S.st='down';S.pt=0}}
      if(S.st==='down'){S.pt+=dt;S.bell.scale.setScalar(1+Math.max(0,.3-S.pt));if(S.pt>.8){S.puck.position.y=Math.max(.6,S.puck.position.y-dt*14);if(S.puck.position.y<=.6){S.tries++;if(S.tries>=3){S.end();return}mready(S)}}}
      M3.cam(C,-1.5,3.2,6,1,2.8,-1,1)},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))mtap(S)},
    mouse:function(S,t){if(t==='down')mtap(S)}});
  function mready(S){S.st='ready';S.ch=0;S.ct=3;S.hm.rotation.z=.3}
  function mtap(S){if(S.st==='ready'){S.st='charge'}if(S.st==='charge'){S.ch=Math.min(1,S.ch+.055);K.sfx('tick');return}if(S.st==='mega'){var inZ=S.cur>=S.z0&&S.cur<=S.z1,mid=(S.z0+S.z1)/2,mult=inZ?1.6+(1-Math.abs(S.cur-mid)/((S.z1-S.z0)/2))*.5:Math.max(.5,1-Math.abs(S.cur-mid)*1.2);S.power=S.ch*mult;S.C.pop(inZ?'MÉGA COUP x'+mult.toFixed(1):'x'+mult.toFixed(1),inZ?'#e2361b':null);S.st='swing';S.pt=0}}
})();

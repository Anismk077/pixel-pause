/* Pixel Pause — Tir à l'arc 3D, refait : un village en fête avec des stands de tir et des cibles cachées en ville.
   On se balade en 3e personne, on bande l'arc par-dessus l'épaule, et la caméra suit la flèche jusqu'à l'impact. */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!M3||!T)return;
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,INK=0x141210,CR=0xf1ece2,WOOD=0x8a5a3a,WHITE=0xffffff;
  var TIME=240,G=9.8,VMIN=25,VMAX=68,DESK=matchMedia('(hover:hover) and (pointer:fine)').matches,A={cur:null};
  var HOUSES=[[-22,24,8,7,6,0xe9dcc0,0x8a3a2a],[-25,41,7,9,5,0xf1e3c8,0x6a4a3a],[-20,58,9,7,7,0xe0d0b0,0x8a3a2a],[0,67,10,8,9,0xf4ead6,0x5a3a2a],[20,58,8,8,6,0xe9dcc0,0x8a3a2a],[25,41,7,9,5,0xf1e3c8,0x6a4a3a],[22,24,8,7,6,0xe0d0b0,0x8a3a2a],[-42,32,8,8,5,0xe9dcc0,0x6a4a3a],[42,32,8,8,5,0xe9dcc0,0x6a4a3a]];
  var STANDS=[
    {n:'Débutant',x:0,z:-8,tg:[{x:0,z:-24,r:.8}]},
    {n:'Trois cibles',x:-25,z:-8,tg:[{x:-28,z:-24,r:.8},{x:-24,z:-34,r:.8},{x:-27,z:-46,r:.8}]},
    {n:'Cible mobile',x:25,z:-8,tg:[{x:25,z:-34,r:.8,mv:7}]},
    {n:'Ballons',x:50,z:-8,ball:{x:50,z:-30,w:12}},
    {n:'Longue distance',x:-60,z:-8,tg:[{x:-60,z:-70,r:1.1}]}];
  var QUOTA=5;

  function aabbPush(S,x,z,rad){S.box.forEach(function(b){var cx=K.clamp(x,b[0],b[2]),cz=K.clamp(z,b[1],b[3]),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d<rad){if(d<1e-4){dx=0;dz=1;d=1e-4}x=cx+dx/d*rad;z=cz+dz/d*rad}});return [K.clamp(x,-95,95),K.clamp(z,-95,95)]}
  function target(S,x,y,z,n,r,o){var g=M3.group(S,null,x,y,z),cols=[0xf6f2ea,0x1b1a1e,BLU,RED,YEL];for(var i=0;i<5;i++){var c=new T.Mesh(new T.CylinderGeometry(r*(1-i*.2),r*(1-i*.2),.06,40),M3.mat(S,cols[i],.7));c.rotation.x=Math.PI/2;c.position.z=i*.012;c.receiveShadow=true;g.add(c)}
    var back=new T.Mesh(new T.CylinderGeometry(r*1.08,r*1.08,.18,40),M3.mat(S,0xc9a46a,.9));back.rotation.x=Math.PI/2;back.position.z=-.1;back.castShadow=true;g.add(back);
    g.lookAt(x+n[0],y+n[1],z+n[2]);var t={g:g,c:new T.Vector3(x,y,z),n:new T.Vector3(n[0],n[1],n[2]).normalize(),r:r,o:o||{}};S.tgs.push(t);S.solid.push(g);
    if(o&&o.easel){[-.5,.5].forEach(function(s){var l=M3.cyl(S,null,.05,.06,y+.3,WOOD,x+s*r*.7,(y+.3)/2-.15,z-.25*n[2]);l.rotation.x=-.12*n[2]})}return t}
  function house(S,h){var x=h[0],z=h[1],w=h[2],d=h[3],ht=h[4];var m=M3.box(S,null,w,ht,d,h[5],x,ht/2,z);S.solid.push(m);var rf=new T.Mesh(new T.ConeGeometry(Math.max(w,d)*.75,3.2,4),M3.mat(S,h[6],.85));rf.rotation.y=Math.PI/4;rf.scale.set(w/Math.max(w,d),1,d/Math.max(w,d));rf.position.set(x,ht+1.6,z);rf.castShadow=true;S.scene.add(rf);S.solid.push(rf);
    S.box.push([x-w/2,z-d/2,x+w/2,z+d/2,ht+3]);[-1,1].forEach(function(s){M3.box(S,null,.06,1,1.1,0x2a3a4a,x+s*(w/2+.01),ht*.6,z,{noShadow:true});M3.box(S,null,1.1,1,.06,0x2a3a4a,x,ht*.6,z+s*(d/2+.01),{noShadow:true})});
    var dx=-x,dz=40-z,n=Math.abs(dx)>Math.abs(dz)?[Math.sign(dx),0,0]:[0,0,Math.sign(dz)];M3.box(S,null,n[0]?.08:1.3,2.1,n[0]?1.3:.08,0x6a3a22,x+n[0]*(w/2+.02),1.05,z+n[2]*(d/2+.02),{noShadow:true});return {n:n,x:x+n[0]*(w/2+.06),z:z+n[2]*(d/2+.06),h:ht}}
  function town(S){var plaza=new T.Mesh(new T.CylinderGeometry(19,19,.08,40),M3.mat(S,0xcfc2a6,.95));plaza.position.set(0,.04,40);plaza.receiveShadow=true;S.scene.add(plaza);
    M3.cyl(S,null,2.4,2.6,.8,0xb9b2a6,0,.4,40);var wtr=M3.cyl(S,null,2.1,2.1,.1,0x3a8cc4,0,.78,40,{noShadow:true});M3.cyl(S,null,.3,.4,2.2,0xb9b2a6,0,1.5,40);M3.sph(S,null,.5,0xb9b2a6,0,2.7,40);S.box.push([-2.6,37.4,2.6,42.6,1]);
    var faces=HOUSES.map(function(h){return house(S,h)});
    var tw=M3.box(S,null,4,18,4,0xd8ccb0,0,9,84);S.solid.push(tw);S.box.push([-2,82,2,86,18]);var tr=new T.Mesh(new T.ConeGeometry(3.4,5,4),M3.mat(S,0x5a3a2a));tr.rotation.y=Math.PI/4;tr.position.set(0,20.5,84);S.scene.add(tr);
    faces.forEach(function(f,i){target(S,f.x,Math.min(f.h-1.2,3.2),f.z,f.n,.55,{town:true})});target(S,0,15,81.94,[0,0,-1],.7,{town:true});
    [[-8,28,RED],[8,28,BLU],[-12,50,YEL],[12,50,0x3fe09a]].forEach(function(s){var g=M3.group(S,null,s[0],0,s[1]);[[-1.2,-.8],[1.2,-.8],[-1.2,.8],[1.2,.8]].forEach(function(q){M3.cyl(S,g,.06,.06,2.2,WOOD,q[0],1.1,q[1])});M3.box(S,g,2.8,.12,2,s[2],0,2.25,0);M3.box(S,g,2.4,.8,1.6,0xc89a5a,0,.4,0);S.box.push([s[0]-1.4,s[1]-1,s[0]+1.4,s[1]+1,2.3])});
    for(var i=0;i<10;i++){var a=i/10*Math.PI*2,lx=Math.cos(a)*17,lz=40+Math.sin(a)*17;if(Math.abs(lx)<4&&lz<30)continue;M3.cyl(S,null,.07,.09,3.2,0x2a2a2a,lx,1.6,lz);var lp=M3.sph(S,null,.25,0xfff0b0,lx,3.3,lz,{noShadow:true});lp.material=new T.MeshBasicMaterial({color:0xfff0b0})}
    for(i=0;i<16;i++){var bx=(i%8-3.5)*9,bz=i<8?-1:6;if(Math.abs(bx)<5)continue}var fl=[RED,YEL,BLU,0x3fe09a,0xff8a3d];for(i=0;i<24;i++){var fx=-18+i*1.5;var f=new T.Mesh(new T.ConeGeometry(.3,.6,3),new T.MeshBasicMaterial({color:fl[i%5],side:T.DoubleSide}));f.rotation.x=Math.PI;f.position.set(fx,5.6-Math.sin(i/23*Math.PI)*1.2,21);S.scene.add(f)}
    M3.cyl(S,null,.08,.08,6,WOOD,-19,3,21);M3.cyl(S,null,.08,.08,6,WOOD,19,3,21);var rope=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:25},function(_,i){return new T.Vector3(-19+i*38/24,5.95-Math.sin(i/24*Math.PI)*1.2,21)})),new T.LineBasicMaterial({color:0x3a3630}));S.scene.add(rope)}
  function ranges(S){var dirt=M3.mat(S,0xc8b07a,.95);[[0,-4,4,10],[-12,-4,64,4],[25,-4,4,10],[50,-4,4,10],[-60,-4,4,10],[0,8,4,16]].forEach(function(p){var m=new T.Mesh(new T.BoxGeometry(p[2],.06,p[3]),dirt);m.position.set(p[0],.03,p[1]);m.receiveShadow=true;S.scene.add(m)});
    var riv=new T.Mesh(new T.BoxGeometry(70,.1,7),M3.mat(S,0x3a8cc4,.3));riv.position.set(-65,.02,-50);S.scene.add(riv);
    for(var x=-80;x<=70;x+=2.5){M3.box(S,null,.12,1,.12,WOOD,x,.5,-78,{noShadow:true});M3.box(S,null,2.5,.08,.08,WOOD,x+1.25,.8,-78,{noShadow:true})}
    [-12.5,12.5,37.5,-42].forEach(function(x){for(var z=-12;z>-76;z-=3)M3.box(S,null,.1,.7,.1,0xf1ece2,x,.35,z,{noShadow:true})});
    STANDS.forEach(function(st,k){var deck=M3.box(S,null,3.6,.25,3,0x9a7048,st.x,.12,st.z);M3.box(S,null,3.6,.1,.1,RED,st.x,.27,st.z-1.45,{noShadow:true});M3.cyl(S,null,.08,.08,3.4,WOOD,st.x-1.7,1.7,st.z+1.4);var flag=M3.box(S,null,1,.6,.04,[RED,BLU,YEL,0x3fe09a,0xff8a3d][k],st.x-1.2,3.1,st.z+1.4);
      var lb=M3.label((k+1)+' · '+st.n,'#141210');lb.scale.set(5,1.25,1);lb.position.set(st.x,4.6,st.z);S.scene.add(lb);st.lb=lb;
      (st.tg||[]).forEach(function(t){target(S,t.x,1.4,t.z,[0,0,1],t.r,{stand:k,mv:t.mv,x0:t.x,easel:true})});
      if(st.ball){for(var i=0;i<7;i++)S.balls.push(newBalloon(S,st.ball,k,true))}})}
  function newBalloon(S,b,k,first){var col=[RED,YEL,BLU,0x3fe09a,0xff8a3d,0xa46bff][K.ri(0,5)];var m=M3.sph(S,null,.45,col,0,0,0,{seg:14});m.scale.y=1.15;var str=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0,-.5,0),new T.Vector3(0,-1.4,0)]),new T.LineBasicMaterial({color:0x3a3630}));m.add(str);
    var o={m:m,b:b,k:k,x:b.x+K.rnd(-b.w/2,b.w/2),z:b.z+K.rnd(-3,3),y:first?K.rnd(.5,9):-.5,v:K.rnd(1,1.8)};m.position.set(o.x,o.y,o.z);return o}
  function deco(S){var r=K.rnd;for(var i=0;i<90;i++){var x=r(-95,95),z=r(-95,95);if(Math.abs(x)<55&&z>14&&z<78)continue;if(z<-4&&z>-80&&x>-85&&x<70)continue;if(Math.abs(x)<6&&z>-6&&z<20)continue;M3.tree(S,x,z,r(1,1.8));S.box.push([x-.5,z-.5,x+.5,z+.5,3])}
    for(i=0;i<8;i++){var h=M3.sph(S,null,r(25,40),0x6c9a4a,(i%2?-1:1)*r(120,170),-14,-130+i*40,{seg:14,noShadow:true});h.scale.y=.45}}
  function bowMesh(S){var g=new T.Group(),inner=new T.Group();g.add(inner);var arc=new T.Mesh(new T.TorusGeometry(.62,.028,6,20,Math.PI),M3.mat(S,0x6a3a22,.6));arc.rotation.z=-Math.PI/2;arc.scale.x=.45;inner.add(arc);inner.rotation.y=Math.PI/2;
    var str=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0,-.62,0),new T.Vector3(0,0,0),new T.Vector3(0,.62,0)]),new T.LineBasicMaterial({color:0xf4efe6}));inner.add(str);g.userData.str=str;S.scene.add(g);return g}
  function arrowMesh(S){var g=new T.Group(),sh=new T.Mesh(new T.CylinderGeometry(.012,.012,.85,5),M3.mat(S,0xc89a5a,.6));sh.rotation.x=Math.PI/2;g.add(sh);var tip=new T.Mesh(new T.ConeGeometry(.03,.09,5),M3.mat(S,0x8a8a90,.3,.6));tip.rotation.x=Math.PI/2;tip.position.z=.46;g.add(tip);
    [0,2.094,4.188].forEach(function(a){var f=new T.Mesh(new T.BoxGeometry(.004,.06,.12),M3.mat(S,RED,.8));f.position.set(Math.cos(a)*.03,Math.sin(a)*.03,-.36);f.rotation.z=a;g.add(f)});S.scene.add(g);return g}
  function fwd(y,p){return new T.Vector3(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p))}
  function standAt(S){var g=S.p.g.position,k=-1;STANDS.forEach(function(st,i){if(Math.abs(g.x-st.x)<1.9&&Math.abs(g.z-st.z)<1.6)k=i});return k}
  function shoot(S,C){var cam=C.cam,f=fwd(S.yaw,S.pitch);S.rc=S.rc||new T.Raycaster();S.rc.set(cam.position,f);S.rc.far=300;var hit=S.rc.intersectObjects(S.solid.concat(S.ground?[S.ground]:[]),true)[0],aim=hit?hit.point:cam.position.clone().addScaledVector(f,150);
    var g=S.p.g.position,st=new T.Vector3(g.x,g.y+1.45,g.z).add(new T.Vector3(Math.cos(S.yaw),0,-Math.sin(S.yaw)).multiplyScalar(.15)),sp=VMIN+S.draw*(VMAX-VMIN),dir=aim.clone().sub(st).normalize();
    var k=standAt(S);if(k>=0){if(S.used[k]>=QUOTA){C.pop('Stand terminé : va à un autre !','#e2361b');S.draw=0;return}S.used[k]++}
    var a={m:arrowMesh(S),p:st,v:dir.multiplyScalar(sp),stand:k,t:0,live:true};S.arrows.push(a);S.fl=a;S.flT=0;S.draw=0;K.sfx('ui');S.shots++}
  function arrowStep(S,C,a,dt){var n=4;for(var s=0;s<n&&a.live;s++){var h=dt/n,p0=a.p.clone();a.v.y-=G*h;a.p.addScaledVector(a.v,h);a.t+=h;var seg=a.p.clone().sub(p0);
      for(var i=0;i<S.tgs.length;i++){var t=S.tgs[i],dn=seg.dot(t.n);if(dn>=0)continue;var u=t.c.clone().sub(p0).dot(t.n)/dn;if(u<0||u>1)continue;var q=p0.clone().addScaledVector(seg,u),d=q.distanceTo(t.c);if(d<t.r*1.08){a.p.copy(q);arrowHit(S,C,a,t,d);return}}
      for(i=0;i<S.balls.length;i++){var b=S.balls[i];if(!b.dead&&a.p.distanceTo(b.m.position)<.55){b.dead=true;S.scene.remove(b.m);K.sfx('pickup');var ok=a.stand===b.k&&S.used[b.k]<=QUOTA;if(ok){S.add(6);C.pop('Ballon ! +6')}else C.pop('Tire depuis le stand 4 pour marquer');S.pops.push({p:b.m.position.clone(),t:.5})}}
      if(a.p.y<=0){a.p.y=.02;stickA(S,a);K.sfx('tick');return}for(i=0;i<S.box.length;i++){var bx=S.box[i];if(a.p.x>bx[0]&&a.p.x<bx[2]&&a.p.z>bx[1]&&a.p.z<bx[3]&&a.p.y<bx[4]){stickA(S,a);K.sfx('hit');return}}}
    if(a.t>6){a.live=false;S.scene.remove(a.m)}}
  function stickA(S,a){a.live=false;a.stuckT=0;a.m.position.copy(a.p);a.m.lookAt(a.p.clone().add(a.v));S.stuck.push(a.m);if(S.stuck.length>40)S.scene.remove(S.stuck.shift())}
  function arrowHit(S,C,a,t,d){var pts=Math.max(1,10-Math.floor(Math.min(d,t.r-.001)/(t.r/10)));if(d>=t.r)pts=0;stickA(S,a);a.m.position.addScaledVector(t.n,.05);
    if(t.o.town){if(t.done){C.pop('Déjà touchée');K.sfx('hit');return}t.done=true;var p=20+pts*2;S.add(p);S.town++;C.pop('Cible de la ville ! +'+p+' ('+S.town+' / 10)','#e2361b');K.sfx('win');t.g.children[4].material=M3.mat(S,0x3fe09a,.7);return}
    var ok=a.stand===t.o.stand;if(!ok){C.pop('Tire depuis le stand '+(t.o.stand+1)+' pour marquer');K.sfx('hit');return}S.add(pts);S.stPts[t.o.stand]+=pts;C.pop(pts===10?'MOUCHE ! 10':pts?'+'+pts:'Raté',pts>=9?'#e2361b':null);K.sfx(pts>=8?'win':pts?'hit':'lose');if(pts===10)C.shake(5)}
  function allDone(S){return S.used.every(function(u){return u>=QUOTA})&&S.town>=10}

  PP.mini({id:'arch',three:true,fov:60,
    intro:'Bienvenue à la fête du tir ! Balade-toi dans le village : il y a 5 stands de tir (5 flèches chacun) et 10 cibles cachées sur les maisons de la ville. Maintiens le clic pour bander l\'arc, relâche pour tirer : la caméra suit ta flèche jusqu\'à l\'impact. 4 minutes.<br><i>Clique dans le jeu pour capturer la souris, Échap pour la libérer.</i>',
    keys:'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> / flèches : marcher · <kbd>Maj</kbd> : courir · souris : regarder · clic maintenu : bander l\'arc, relâcher : tirer',
    init:function(S,C){M3.world(S,{sky:0xa9d6ef,ground:0x7fb069,near:70,far:260,size:400,shadow:28});S.box=[];S.solid=[];S.tgs=[];S.balls=[];S.arrows=[];S.stuck=[];S.pops=[];S.used=STANDS.map(function(){return 0});S.stPts=STANDS.map(function(){return 0});S.town=0;S.shots=0;
      town(S);ranges(S);deco(S);S.p=M3.perso(S,{x:0,z:2});S.p.yaw=Math.PI*0;S.bow=bowMesh(S);S.nock=arrowMesh(S);S.yaw=0;S.pitch=.02;S.draw=0;S.drawing=false;S.fl=null;
      S.cross=new T.Mesh(new T.RingGeometry(.008,.012,24),new T.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true}));S.cross.renderOrder=10;S.scene.add(S.cross);S.dot=new T.Mesh(new T.CircleGeometry(.0025,10),new T.MeshBasicMaterial({color:0xe2361b,depthTest:false}));S.dot.renderOrder=11;S.scene.add(S.dot);A.cur=S},
    hud:function(S){var k=standAt(S),left=Math.max(0,Math.ceil(TIME-S.t));return '<span>Temps <b>'+Math.floor(left/60)+':'+('0'+left%60).slice(-2)+'</b></span><span>Score <b>'+S.score+'</b></span>'+(k>=0?'<span>Stand '+(k+1)+' · '+STANDS[k].n+' · flèches <b>'+(QUOTA-S.used[k])+' / '+QUOTA+'</b></span>':'<span>Stands finis <b>'+S.used.filter(function(u){return u>=QUOTA}).length+' / 5</b></span>')+'<span>Cibles en ville <b>'+S.town+' / 10</b></span>'},
    step:function(S,C,dt){if(S.t>=TIME||allDone(S)){var bonus=allDone(S)?Math.round(TIME-S.t)*2:0;S.add(bonus);try{C.unlock&&C.unlock()}catch(e){}var det=STANDS.map(function(st,i){return (i+1)+'. '+st.n+' : <b>'+S.stPts[i]+'</b>'+(S.used[i]<QUOTA?' <i>('+S.used[i]+'/'+QUOTA+' flèches)</i>':'')}).join('<br>');
        S.end((bonus?'Tout est fini avant la fin ! Bonus temps +'+bonus+'<br>':'')+'Score : <b>'+S.score+'</b><br><br>'+det+'<br>Cibles de la ville : <b>'+S.town+' / 10</b>');return}
      var p=S.p,g=p.g.position,flying=S.fl&&(S.fl.live||S.flT<1);
      if(!flying){var f=(C.keys.KeyW||C.keys.KeyZ||C.keys.ArrowUp?1:0)-(C.keys.KeyS||C.keys.ArrowDown?1:0),st=(C.keys.KeyD||C.keys.ArrowRight?1:0)-(C.keys.KeyA||C.keys.KeyQ||C.keys.ArrowLeft?1:0),sy=Math.sin(S.yaw),cy=Math.cos(S.yaw),mx=-sy*f+cy*st,mz=-cy*f-sy*st,l=Math.hypot(mx,mz);
        var sp=(S.drawing?2:C.keys.ShiftLeft||C.keys.ShiftRight?9:5.5);if(l>0){mx/=l;mz/=l;var q=aabbPush(S,g.x+mx*sp*dt,g.z+mz*sp*dt,.45);g.x=q[0];g.z=q[1]}p.yaw=S.drawing||l===0?S.yaw:Math.atan2(-mx,-mz);if(S.drawing)p.yaw=S.yaw;M3.anim(p,dt,{walk:l>0,speed:sp/5})}else M3.anim(p,dt,{});
      if(S.drawing)S.draw=Math.min(1,S.draw+dt*1.25);var dr=S.drawing?S.draw:0;
      if(p.P){if(S.drawing)M3.arms(p,1.5+S.pitch,-.15,1.25+S.pitch,.9-dr*.5);else M3.arms(p,.15,-.08,.1,.08)}
      var ry=p.g.rotation.y,r3=new T.Vector3(Math.cos(ry),0,-Math.sin(ry)),f3=new T.Vector3(-Math.sin(ry),0,-Math.cos(ry));S.bow.position.set(g.x,g.y+1.3,g.z).addScaledVector(f3,S.drawing?.55:.05).addScaledVector(r3,S.drawing?-.05:-.32);S.bow.rotation.set(0,ry,0,'YXZ');if(!S.drawing)S.bow.rotation.z=.25;else S.bow.rotation.x=S.pitch;
      S.bow.userData.str.geometry.setFromPoints([new T.Vector3(0,-.62,0),new T.Vector3(-.0-dr*.42,0,0),new T.Vector3(0,.62,0)]);S.nock.visible=S.drawing;if(S.drawing){S.nock.position.copy(S.bow.position).addScaledVector(fwd(ry,S.pitch),.1-dr*.38);S.nock.lookAt(S.nock.position.clone().add(fwd(ry,S.pitch)))}
      S.tgs.forEach(function(t){if(t.o.mv){var x=t.o.x0+Math.sin(S.t*.9)*t.o.mv;t.g.position.x=x;t.c.x=x}});
      S.balls.forEach(function(b){if(b.dead)return;b.y+=b.v*dt;b.m.position.set(b.x+Math.sin(S.t*1.3+b.z)*.3,b.y,b.z);if(b.y>11){b.dead=true;S.scene.remove(b.m)}});var alive=S.balls.filter(function(b){return !b.dead});S.balls=alive;STANDS.forEach(function(st,k){if(st.ball)while(S.balls.filter(function(b){return b.k===k}).length<7)S.balls.push(newBalloon(S,st.ball,k,false))});
      S.pops=S.pops.filter(function(q){q.t-=dt;return q.t>0});
      S.arrows.forEach(function(a){if(a.live)arrowStep(S,C,a,dt)});S.arrows=S.arrows.filter(function(a){return a.live});if(S.fl&&!S.fl.live)S.flT+=dt;
      var cam=C.cam,head=new T.Vector3(g.x,g.y+1.6,g.z),fw=fwd(S.yaw,S.pitch),rt=new T.Vector3(Math.cos(S.yaw),0,-Math.sin(S.yaw));
      if(flying){var a=S.fl,v=a.v.clone().normalize();if(a.live){var cp=a.p.clone().addScaledVector(v,-2.6).add(new T.Vector3(0,.7,0)).addScaledVector(new T.Vector3(-v.z,0,v.x).normalize(),.5);M3.cam(C,cp.x,cp.y,cp.z,a.p.x+v.x*6,a.p.y+v.y*6,a.p.z+v.z*6,Math.min(1,dt*14))}else{var sd=new T.Vector3(-v.z,0,v.x).normalize(),cp2=a.p.clone().addScaledVector(v,-2.2).addScaledVector(sd,1.4).add(new T.Vector3(0,.5,0));M3.cam(C,cp2.x,cp2.y,cp2.z,a.p.x,a.p.y,a.p.z,Math.min(1,dt*5))}if(cam.fov!==60){cam.fov=60;cam.updateProjectionMatrix()}}
      else{var dist=S.drawing?2.1:4.2,side=S.drawing?.65:.55,cp3=head.clone().addScaledVector(fw,-dist).addScaledVector(rt,side).add(new T.Vector3(0,S.drawing?.15:.45,0));if(cp3.y<.4)cp3.y=.4;var look=cp3.clone().addScaledVector(fw,20);M3.cam(C,cp3.x,cp3.y,cp3.z,look.x,look.y,look.z,Math.min(1,dt*(S.fl?4:12)));var fov=S.drawing?60-dr*20:60;if(Math.abs(cam.fov-fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}}
      var cf=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion);S.cross.position.copy(cam.position).addScaledVector(cf,.5);S.cross.quaternion.copy(cam.quaternion);S.cross.visible=!flying;S.cross.scale.setScalar(S.drawing?1-dr*.5:1);S.cross.material.color.setHex(S.drawing&&dr>=1?0xf3c623:0xffffff);S.dot.position.copy(S.cross.position);S.dot.quaternion.copy(cam.quaternion);S.dot.visible=!flying;
      STANDS.forEach(function(st,k){st.lb.material.opacity=S.used[k]>=QUOTA?.35:1});M3.follow(S,g.x,g.z)},
    mouse:function(S,t,x,y,C){var lk=document.pointerLockElement===C.cv,flying=S.fl&&(S.fl.live||S.flT<1);
      if(!lk&&!DESK){if(t==='down'){S.tch=[x,y]}else if(t==='move'&&S.tch){S.yaw-=(x-S.tch[0])*.005;S.pitch=K.clamp(S.pitch-(y-S.tch[1])*.004,-.45,.6);S.tch=[x,y]}}
      if(!lk&&DESK)return;if(flying)return;if(t==='down'){S.drawing=true;S.draw=0;K.sfx('tick')}if(t==='up'&&S.drawing){S.drawing=false;S.tch=null;if(S.draw>.12)shoot(S,C);else S.draw=0}},
    close:function(){A.cur=null}});
  document.addEventListener('mousemove',function(e){var S=A.cur;if(!S||!S.C||!S.C.running||S.over||PP.cur()!=='arch'||document.pointerLockElement!==S.C.cv)return;var k=S.drawing?.0012:.0024;S.yaw-=e.movementX*k;S.pitch=K.clamp(S.pitch-e.movementY*k,-.45,.6)});
})();

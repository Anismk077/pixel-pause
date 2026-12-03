/* Pixel Pause — mini-jeux 3D refaits à la demande d'Anis : Parachute (3e personne, grande carte) */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!M3||!T)return;
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,GRN=0x3fe09a,CR=0xf1ece2,INK=0x141210,WOOD=0x8a5a3a,WHITE=0xffffff;
  function lrk(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}

  /* ===== PARACHUTE 3D : chute libre au-dessus d'une grande carte ===== */
  var MAP=700;
  function bigMap(S){var sc=S.scene;M3.world(S,{sky:0x9fd0ee,ground:0x7fb069,size:MAP*2,near:200,far:900,shadow:30});
    var fields=[0x9bc46a,0xc8b85a,0x6c9a4a,0xb8c87a,0x8fbf5a,0xd8c08a];for(var i=0;i<60;i++){var f=M3.box(S,null,K.rnd(30,90),.2,K.rnd(30,90),K.pick(fields),K.rnd(-MAP/2,MAP/2),.1,K.rnd(-MAP/2,MAP/2),{noShadow:true});f.rotation.y=K.rnd(0,.4)}
    var river=M3.box(S,null,24,.3,MAP*1.4,0x3a8cc4,K.rnd(-150,150),.16,0,{noShadow:true});river.rotation.y=K.rnd(-.4,.4);S.river=river;
    for(var r=0;r<4;r++){var road=M3.box(S,null,8,.25,MAP*1.2,0x6a6a6a,K.rnd(-300,300),.14,0,{noShadow:true});road.rotation.y=r%2?Math.PI/2:K.rnd(-.2,.2)}
    /* arbres et maisons en InstancedMesh : beaucoup d'objets pour pas cher */
    var tN=500,tr=new T.InstancedMesh(new T.ConeGeometry(2.4,7,7),M3.mat(S,0x2f6a3a),tN),tk=new T.InstancedMesh(new T.CylinderGeometry(.4,.5,2,6),M3.mat(S,WOOD),tN),m=new T.Matrix4();
    for(i=0;i<tN;i++){var x=K.rnd(-MAP/2,MAP/2),z=K.rnd(-MAP/2,MAP/2),s=K.rnd(.7,1.4);m.makeScale(s,s,s);m.setPosition(x,4.5*s,z);tr.setMatrixAt(i,m);m.makeScale(s,s,s);m.setPosition(x,1*s,z);tk.setMatrixAt(i,m)}tr.castShadow=true;sc.add(tr);sc.add(tk);
    var hN=120,hs=new T.InstancedMesh(new T.BoxGeometry(8,6,8),M3.mat(S,0xe9dcc0),hN),rf=new T.InstancedMesh(new T.ConeGeometry(6.5,4,4),M3.mat(S,0x8a3a2a),hN);for(i=0;i<hN;i++){var cx=K.rnd(-1,1)>0?K.rnd(80,220):K.rnd(-220,-80),cz=K.rnd(-200,200);if(i%3===0){cx=K.rnd(-MAP/2,MAP/2);cz=K.rnd(-MAP/2,MAP/2)}m.makeRotationY(K.rnd(6.283));m.setPosition(cx,3,cz);hs.setMatrixAt(i,m);var q=new T.Matrix4().makeRotationY(Math.PI/4);q.setPosition(cx,8,cz);rf.setMatrixAt(i,q)}hs.castShadow=true;sc.add(hs);sc.add(rf);
    for(i=0;i<6;i++){var hill=M3.sph(S,null,K.rnd(40,80),0x6c9a4a,K.pick([-1,1])*K.rnd(200,330),-20,K.pick([-1,1])*K.rnd(200,330),{seg:16,noShadow:true});hill.scale.y=.6}}
  function target(S){if(S.tg)S.scene.remove(S.tg);var g=M3.group(S,null,K.rnd(-130,130),0,K.rnd(-130,130));[[22,RED],[15,WHITE],[8,RED],[3,YEL]].forEach(function(r,i){var c=new T.Mesh(new T.CylinderGeometry(r[0],r[0],.3,40),M3.mat(S,r[1],.8));c.position.y=.35+i*.02;c.receiveShadow=true;g.add(c)});M3.cyl(S,g,.2,.2,8,WHITE,0,4,0);var fl=M3.box(S,g,3,1.8,.1,RED,1.5,7.2,0);S.tg=g;S.beam=M3.cyl(S,g,1.2,1.2,300,0xffffff,0,150,0,{noShadow:true});S.beam.material=new T.MeshBasicMaterial({color:0xfff080,transparent:true,opacity:.18,depthWrite:false})}
  PP.mini({id:'m3parachute',three:true,fov:60,intro:'Tu sautes de l\'avion très haut au-dessus d\'une grande carte. Dirige-toi en chute libre vers la cible (le faisceau jaune), ouvre ton parachute à temps, puis pose-toi pile au centre. 3 sauts.',keys:'<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> (ou ZQSD / souris) : se diriger · <kbd>Espace</kbd> ou clic : ouvrir le parachute',
    init:function(S,C){bigMap(S);S.p=M3.perso(S,{y:400});S.cano=M3.group(S,S.p.g,0,3.2,0);var cn=new T.Mesh(new T.SphereGeometry(2.6,20,10,0,Math.PI*2,0,Math.PI/2.6),new T.MeshStandardMaterial({color:RED,side:T.DoubleSide,roughness:.7}));cn.scale.y=.55;S.cano.add(cn);var st=new T.Mesh(new T.SphereGeometry(2.62,20,10,0,Math.PI*2,0,Math.PI/2.6),new T.MeshBasicMaterial({color:WHITE,wireframe:true,transparent:true,opacity:.35}));st.scale.y=.55;S.cano.add(st);
      [[-1.8,-1.2],[1.8,-1.2],[-1.8,1.2],[1.8,1.2]].forEach(function(q){var l=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(q[0],.2,q[1]),new T.Vector3(0,-2,0)]),new T.LineBasicMaterial({color:0x222222}));S.cano.add(l)});S.cano.visible=false;
      S.arrow=M3.cone(S,S.p.g,.35,1,YEL,0,2.6,0,{noShadow:true});S.plane=M3.group(S,null,0,320,0);var fu=M3.cyl(S,S.plane,1.6,1.6,14,0xc9c6c0,0,0,0);fu.rotation.x=Math.PI/2;M3.box(S,S.plane,20,.3,3,0xc9c6c0,0,0,0);M3.box(S,S.plane,.3,3,2,RED,0,2,6);
      S.j=0;pjump(S);S.mx=null},
    hud:function(S){var dx=S.tg.position.x-S.p.g.position.x,dz=S.tg.position.z-S.p.g.position.z;return '<span>Saut <b>'+Math.min(3,S.j+1)+' / 3</b></span><span>Score <b>'+S.score+'</b></span><span>Altitude <b>'+Math.max(0,Math.round(S.p.g.position.y))+' m</b></span><span>Cible à <b>'+Math.round(Math.hypot(dx,dz))+' m</b></span>'+(S.open?'':(S.p.g.position.y<90?'<span><b style="color:#e2361b">OUVRE TON PARACHUTE !</b></span>':''))},
    step:function(S,C,dt){var p=S.p,g=p.g.position;if(S.wait>0){S.wait-=dt;if(S.wait<=0){S.j++;if(S.j>=3){S.end();return}pjump(S)}M3.anim(p,dt,{});camP(S,C,dt);return}
      var d=M3.dir(C);if((d[0]||d[1]))S.mx=null;else if(S.mx)d=S.mx;var sp=S.open?11:30;S.vx+=(d[0]*sp+(S.open?S.wind[0]:0)-S.vx)*Math.min(1,dt*(S.open?1.2:2));S.vz+=(d[1]*sp+(S.open?S.wind[1]:0)-S.vz)*Math.min(1,dt*(S.open?1.2:2));g.x+=S.vx*dt;g.z+=S.vz*dt;
      var vy=S.open?6:55;S.fall+=(vy-S.fall)*Math.min(1,dt*(S.open?1.5:1));g.y-=S.fall*dt;S.plane.position.x+=60*dt;
      if(!S.open){p.m.rotation.x=-1.35;p.m.position.y=.9;if(p.P){M3.arms(p,0,-1.6,0,1.6);p.P.legs.forEach(function(l,i){l.rotation.z=(i?1:-1)*.3})}p.g.rotation.z=-S.vx*.012;M3.face(p,S.vx,S.vz)}else{p.m.rotation.x*=.9;p.m.position.y*=.9;if(p.P){M3.arms(p,0,-2.7,0,2.7);p.P.legs.forEach(function(l){l.rotation.z=0})}S.cano.scale.setScalar(Math.min(1,S.cano.scale.x+dt*3));S.cano.rotation.z=-S.vx*.02;S.cano.rotation.x=S.vz*.02;M3.face(p,S.vx,S.vz)}
      M3.anim(p,dt,{});var tx=S.tg.position.x-g.x,tz=S.tg.position.z-g.z;S.arrow.rotation.set(0,0,0);S.arrow.lookAt(S.tg.position.x,g.y+2.6,S.tg.position.z);S.arrow.rotateX(Math.PI/2);S.arrow.visible=Math.hypot(tx,tz)>15;
      if(g.y<=0){g.y=0;var dist=Math.hypot(tx,tz),pts;if(!S.open||S.fall>15){pts=0;K.sfx('crash');C.shake(12);C.pop('Aïe ! Parachute pas ouvert…','#e2361b')}else{pts=Math.max(0,Math.round(100-dist*4));if(dist<3){pts+=50;C.pop('En plein centre ! +'+pts,'#e2361b');K.sfx('win')}else{C.pop(pts?'+'+pts+' ('+Math.round(dist)+' m)':'Trop loin ('+Math.round(dist)+' m)');K.sfx(pts?'pickup':'hurt')}}S.add(pts);S.wait=2.5;S.cano.visible=false;p.m.rotation.x=0;p.m.position.y=0}
      camP(S,C,dt);M3.follow(S,g.x,g.z)},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))popen(S)},
    mouse:function(S,t,x,y){if(t==='move'){var dx=(x-480)/300,dy=(y-270)/220,l=Math.hypot(dx,dy);S.mx=l>.15?[K.clamp(dx,-1,1),K.clamp(dy,-1,1)]:null}if(t==='down')popen(S)}});
  function pjump(S){S.p.g.position.set(K.rnd(-60,60),400,K.rnd(-60,60));S.vx=0;S.vz=0;S.fall=10;S.open=false;S.cano.visible=false;S.cano.scale.setScalar(.2);S.wait=0;var a=K.rnd(6.283),w=K.rnd(2,5);S.wind=[Math.cos(a)*w,Math.sin(a)*w];target(S);S.plane.position.set(S.p.g.position.x-20,420,S.p.g.position.z)}
  function popen(S){if(S.open||S.wait>0||S.p.g.position.y<=0)return;S.open=true;S.cano.visible=true;K.sfx('boost')}
  function camP(S,C,dt){var g=S.p.g.position;if(S.open)M3.cam(C,g.x,g.y+6,g.z+11,g.x,g.y+1,g.z-4,Math.min(1,dt*3));else M3.cam(C,g.x,g.y+9,g.z+8,g.x,g.y-6,g.z-6,Math.min(1,dt*4))}
})();

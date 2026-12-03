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

  /* ===== PONT DE VERRE : 6 ponts, vitres partagées, avec les potes ou des robots ===== */
  var net=PP.net,PONTS=[[8,2],[10,3],[10,2],[12,3],[12,2],[14,3]],GAP=2.6,PL=6;
  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function colX(n,c){return n===2?(c?1.2:-1.2):(c-1)*2.35}
  function pvWorld(S){M3.world(S,{sky:0x161d33,ground:false,near:18,far:95,shadow:14});S.scene.add(new T.AmbientLight(0x8090c0,.55));
    var ab=new T.Mesh(new T.PlaneGeometry(900,900),new T.MeshBasicMaterial({color:0x0c0f1c}));ab.rotation.x=-Math.PI/2;ab.position.y=-80;S.scene.add(ab);
    var n=420,li=new T.InstancedMesh(new T.SphereGeometry(.5,6,4),new T.MeshBasicMaterial({color:0xffd27a,fog:false}),n),m=new T.Matrix4();for(var i=0;i<n;i++){var s=K.rnd(.5,1.6);m.makeScale(s,s,s);m.setPosition(K.rnd(-160,160),-79,K.rnd(-260,60));li.setMatrixAt(i,m)}S.scene.add(li);
    for(i=0;i<80;i++){var st=M3.sph(S,null,K.rnd(.15,.35),0xffffff,K.rnd(-200,200),K.rnd(30,90),K.rnd(-300,0),{seg:4,noShadow:true});st.material=new T.MeshBasicMaterial({color:0xffffff,fog:false})}}
  function pvPlat(S,z,k,fin){var w=9;M3.box(S,null,w,1.2,PL,0x4a4540,0,-.6,z);for(var i=0;i<9;i++){M3.box(S,null,1,.06,.4,i%2?INK:YEL,-4+i,.01,z-PL/2+.2,{noShadow:true});M3.box(S,null,1,.06,.4,i%2?INK:YEL,-4+i,.01,z+PL/2-.2,{noShadow:true})}
    M3.cyl(S,null,.5,.9,60,0x2a2a30,-3.5,-31,z);M3.cyl(S,null,.5,.9,60,0x2a2a30,3.5,-31,z);
    if(k>0){var lb=M3.label(fin?'ARRIVÉE':'PONT '+(k+1)+' / '+PONTS.length,fin?'#f3c623':'#f1ece2');lb.scale.set(5,1.25,1);lb.position.set(0,4.6,z-PL/2+.5);S.scene.add(lb)}
    if(fin){M3.box(S,null,.35,4,.35,RED,-3.8,2,z);M3.box(S,null,.35,4,.35,RED,3.8,2,z);M3.box(S,null,8,.5,.4,RED,0,4.1,z)}}
  function pvBuild(S,seed){var r=rng(seed),z=0;S.R=[];S.B=[];S.plat=[0];pvPlat(S,0,0);z=-PL/2;
    PONTS.forEach(function(P,k){var n=P[0],c=P[1],i0=S.R.length,wid=c===2?4.8:7.1;z-=1.5;var zs=z;
      for(var i=0;i<n;i++){var rz=z-i*GAP,bad=Math.floor(r()*c),row={k:k,z:rz,c:c,panes:[],last:i===n-1};
        for(var j=0;j<c;j++){var mt=new T.MeshStandardMaterial({color:0xcff2ff,transparent:true,opacity:.42,roughness:.05,metalness:.3,emissive:0x000000}),gl=M3.box(S,null,1.9,.12,1.9,mt,colX(c,j),-.06,rz);
          var ed=new T.LineSegments(new T.EdgesGeometry(gl.geometry),new T.LineBasicMaterial({color:0xe8fbff,transparent:true,opacity:.8}));gl.add(ed);gl.userData={i:S.R.length,c:j};row.panes.push({m:gl,bad:j===bad,broken:false,ok:false,x:colX(c,j),fl:0})}
        S.R.push(row)}
      var ze=z-(n-1)*GAP-1.5,len=zs-ze+3,mid=(zs+ze)/2;
      for(var q=0;q<=c;q++){var x=c===2?[-2.25,0,2.25][q]:[-3.5,-1.17,1.17,3.5][q];M3.box(S,null,.16,.16,len,0x9a9aa8,x,-.08,mid,{noShadow:true})}
      [-1,1].forEach(function(sd){var x=sd*(wid/2+.5);M3.box(S,null,.12,.12,len,0xc9c6c0,x,1.2,mid,{noShadow:true});for(var i=0;i<n;i+=2){M3.box(S,null,.1,1.2,.1,0x9a9aa8,x,.6,zs-i*GAP,{noShadow:true})}
        var cb=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(sd*4,6,zs+1.5),new T.Vector3(x,1.2,mid),new T.Vector3(sd*4,6,ze-1.5)]),new T.LineBasicMaterial({color:0x7a7a88}));S.scene.add(cb)});
      z=ze-1.5-PL/2;S.B.push({i0:i0,n:n,time:Math.round(n*3.2+8)});S.plat.push(z);pvPlat(S,z,k+1,k===PONTS.length-1);z-=PL/2});
    S.built=true}
  function pvActor(S,o){var a={p:M3.perso(S,{z:0,random:o.random,av:o.av}),r:-1,k:0,st:'idle',off:o.off||[0,0],me:!!o.me,bot:!!o.bot,name:o.name,wait:K.rnd(1,3),done:false};var g=a.p.g.position;g.set(a.off[0],0,a.off[1]);a.safe={r:-1,k:0,x:g.x,y:0,z:g.z};
    if(o.name&&!o.me){var lb=M3.label(o.name,'#f1ece2');lb.position.set(0,2.6,0);lb.scale.set(1.6,.4,1);a.p.g.add(lb)}return a}
  function pvJump(S,a,c){if(a.st!=='idle'||a.done||!S.built)return false;var i=a.r+1,row=S.R[i];if(!row||c<0||c>=row.c||row.panes[c].broken)return false;var g=a.p.g.position;
    a.from=[g.x,g.y,g.z];a.to=[row.panes[c].x+a.off[0]*.5,0,row.z+a.off[1]*.35];a.ti=i;a.tc=c;a.st='jump';a.jt=0;a.p.st.jump=1;M3.face(a.p,a.to[0]-g.x,a.to[2]-g.z);if(a.me)K.sfx('ui');return true}
  function pvBreak(S,i,c,send){var row=S.R[i];if(!row)return;var pn=row.panes[c];if(pn.broken)return;pn.broken=true;pn.m.visible=false;
    for(var q=0;q<16;q++){var sh=M3.box(S,null,K.rnd(.2,.5),.05,K.rnd(.2,.5),0xcff2ff,pn.x+K.rnd(-.8,.8),0,row.z+K.rnd(-.8,.8),{noShadow:true});sh.userData.v=[K.rnd(-2,2),K.rnd(0,3),K.rnd(-2,2),K.rnd(-6,6)];S.sh.push(sh)}
    if(send&&S.room)try{net.relay({t:'pv-b',i:i,c:c})}catch(e){}}
  function pvOk(S,i,c,send){var pn=S.R[i]&&S.R[i].panes[c];if(!pn)return;pn.fl=1;if(!pn.ok){pn.ok=true;pn.m.material.color.setHex(0x9ff0c8);pn.m.material.opacity=.55}if(send&&S.room)try{net.relay({t:'pv-ok',i:i,c:c})}catch(e){}}
  function pvAct(S,C,a,dt){var g=a.p.g.position,walk=false;
    if(a.st==='jump'){a.jt+=dt/.45;var u=Math.min(1,a.jt);g.x=a.from[0]+(a.to[0]-a.from[0])*u;g.z=a.from[2]+(a.to[2]-a.from[2])*u;g.y=Math.sin(u*Math.PI)*1.1;
      if(u>=1){g.y=0;var row=S.R[a.ti],pn=row.panes[a.tc];if(pn.bad||pn.broken){pvBreak(S,a.ti,a.tc,a.me);a.st='fall';a.vy=0;if(a.me){K.sfx('crash');C.shake(12)}else if(near(S,g))K.sfx('crash')}
        else{a.r=a.ti;pvOk(S,a.ti,a.tc,a.me);a.safe={r:a.r,k:a.k,x:g.x,y:0,z:g.z};if(a.me){K.sfx('hit');pvScore(S)}
          if(row.last){a.st='walk';a.wf=[g.x,g.z];a.wt=0;a.k=row.k+1;if(a.me)pvBridge(S,C)}else a.st='idle';a.wait=K.rnd(.8,2.6)}}}
    else if(a.st==='walk'){a.wt+=dt/1.1;var w=Math.min(1,a.wt),tz=S.plat[a.k]+a.off[1];g.x=a.wf[0]+(a.off[0]-a.wf[0])*w;g.z=a.wf[1]+(tz-a.wf[1])*w;walk=true;M3.face(a.p,0,-1);if(w>=1){a.st='idle';a.safe={r:a.r,k:a.k,x:g.x,y:0,z:g.z};if(a.k>=PONTS.length){a.done=true;a.p.st.wave=3;if(a.me)pvFinish(S,C)}}}
    else if(a.st==='fall'){a.vy-=22*dt;g.y+=a.vy*dt;a.p.g.rotation.x+=dt*3;if(g.y<-30){a.p.g.rotation.x=0;g.set(a.safe.x,0,a.safe.z);a.r=a.safe.r;a.st='idle';a.wait=K.rnd(1,2.5);if(a.me)pvFell(S,C)}}
    M3.anim(a.p,dt,{walk:walk})}
  function near(S,g){return S.me&&Math.abs(S.me.p.g.position.z-g.z)<14}
  function pvScore(S){var a=S.me;S.score=(a.r+1)*10+a.k*50+(a.done?Math.round(Math.max(0,S.tl))*2+S.life*10:0)}
  function pvBridge(S,C){var k=S.me.k;pvScore(S);if(k<PONTS.length){S.life=Math.min(9,S.life+2);S.tl=S.B[k].time;C.pop('Pont '+k+' traversé ! +2 vies');K.sfx('pickup')}}
  function pvFell(S,C){S.life--;C.pop('Vitre piégée ! −1 vie','#e2361b');if(S.life<=0)pvOver(S,C,'Plus de vies, tombé au pont <b>'+(S.me.k+1)+'</b>.')}
  function pvFinish(S,C){pvScore(S);pvOver(S,C,'Les '+PONTS.length+' ponts traversés ! Score <b>'+S.score+'</b>',true)}
  function pvOver(S,C,msg,won){if(S.over)return;pvScore(S);var rk='';if(S.bots.length){var all=[S.me].concat(S.bots).map(function(a){return {n:a.me?'Toi':a.name,v:a.done?999:a.r+1}}).sort(function(x,y){return y.v-x.v});rk='<br><br>'+all.map(function(x,i){return (i+1)+'. '+x.n+' : '+(x.v===999?'arrivé':x.v+' rangées')}).join('<br>')}
    if(S.room){S.over=true;S.C.stop();S.endMsg=msg+' Score <b>'+S.score+'</b>';PP.mini.room.send(S,{id:'m3pont'},true);PP.mini.room.over(S,{id:'m3pont'},C);try{net.relay({t:'pv-p',x:0,y:-99,z:0,ry:0})}catch(e){}return}
    if(won)S.win(msg+rk);else S.end(msg+' Score <b>'+S.score+'</b>'+rk)}
  function pvBot(S,a,dt){if(a.st!=='idle'||a.done)return;a.wait-=dt;if(a.wait>0)return;var row=S.R[a.r+1];if(!row)return;var ok=[],free=[];row.panes.forEach(function(p,j){if(p.ok)ok.push(j);else if(!p.broken)free.push(j)});
    if(!ok.length&&Math.random()<.35){a.wait=K.rnd(.6,1.6);return}pvJump(S,a,ok.length?K.pick(ok):K.pick(free))}
  function pvHov(S,C,x,y){var row=S.R&&S.R[S.me.r+1];if(!row||S.me.st!=='idle')return -1;var h=M3.pick(C,x,y,row.panes.filter(function(p){return !p.broken}).map(function(p){return p.m}));return h?h.object.userData.c:-1}
  function pvGhost(S,id,m){var o=S.gh[id];if(!o){var pl=(net.players||[]).filter(function(q){return q.id===id})[0];if(m.y<-90)return;o=S.gh[id]={a:pvActor(S,{av:pl&&pl.av,random:!(pl&&pl.av),name:pl?pl.name:'?',off:[0,0]}),x:m.x,y:m.y,z:m.z,ry:m.ry,r:m.r}}o.x=m.x;o.y=m.y;o.z=m.z;o.ry=m.ry;o.r=m.r;o.a.p.g.visible=m.y>-90}
  PP.mini({id:'m3pont',three:true,ownOnline:true,rec:true,
    intro:function(m){return 'Six ponts de verre au-dessus du vide, de plus en plus longs. Dans chaque rangée, une vitre est piégée et casse sous ton poids. Une vitre cassée le reste pour tout le monde, et une vitre où quelqu\'un a marché devient verte : elle est sûre.<br><br>'+(m==='online'?'<b>En salon</b> : toi et tes potes sur les mêmes ponts. Laisse les autres passer devant… mais le chrono tourne !':'Trois robots jouent avec toi sur le même pont. Laisse-les ouvrir la voie… mais le chrono tourne !')+'<br>6 vies, +2 à chaque pont traversé.'},
    keys:'<kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> (ou Q Z D) ou clic sur une vitre',
    init:function(S,C){pvWorld(S);S.sh=[];S.bots=[];S.gh={};S.life=6;S.tl=0;S.built=false;S.hov=-1;S.room=S.mode==='online'&&S.live&&net&&net.inRoom();
      var ids=S.room?(net.players||[]).map(function(p){return p.id}):[],ix=Math.max(0,ids.indexOf(net&&net.me&&net.me.id)),offs=[[0,0],[-.45,.55],[.45,-.5],[-.3,-.55],[.35,.6],[0,.7]];
      S.me=pvActor(S,{me:true,off:offs[ix%offs.length]});
      if(!S.room){pvBuild(S,K.ri(1,1e9));S.tl=S.B[0].time;if(S.live)['Robot Rouge','Robot Bleu','Robot Vert'].forEach(function(n,i){S.bots.push(pvActor(S,{bot:true,random:true,name:n,off:offs[i+1]}))});return}
      S.st0='wait';C.listen(function(m,from){if(m.t==='pv-seed'&&!S.built){pvBuild(S,m.seed);S.tl=S.B[0].time;S.st0='';C.pop('C\'est parti !')}
        if(m.t==='rel'&&m.d&&S.built){var d=m.d;if(d.t==='pv-b')pvBreak(S,d.i,d.c,false);if(d.t==='pv-ok')pvOk(S,d.i,d.c,false);if(d.t==='pv-p')pvGhost(S,m.from,d)}PP.mini.room.msg(m,from,S,{id:'m3pont'},C)});
      if(net.isHost){var sd=K.ri(1,1e9);[700,2000,4000].forEach(function(t){setTimeout(function(){if(S.room&&!S.over)net.all({t:'pv-seed',seed:sd})},t)})}},
    hud:function(S){if(S.st0==='wait')return '<span><b>En attente du chef du salon…</b></span>';var a=S.me,row=S.R[a.r+1],k=Math.min(PONTS.length,a.k+1);
      var oth=S.bots.length?S.bots:Object.keys(S.gh).map(function(id){return S.gh[id]}).map(function(o){return {name:o.a.name,r:o.r|0,done:false}});
      return '<span>Pont <b>'+k+' / '+PONTS.length+'</b></span><span>Rangée <b>'+(row?(a.r+1-S.B[row.k].i0+1)+' / '+S.B[row.k].n:'—')+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span><span>Chrono <b'+(S.tl<10?' style="color:#e2361b"':'')+'>'+Math.max(0,Math.ceil(S.tl))+' s</b></span><span>Score <b>'+S.score+'</b></span>'+(oth.length?'<span>'+oth.slice(0,4).map(function(o){return PP.esc(o.name)+' <b>'+(o.done?'✓':(o.r+1))+'</b>'}).join(' · ')+'</span>':'')},
    step:function(S,C,dt){var a=S.me,g=a.p.g.position;
      (S.sh||[]).forEach(function(s){var v=s.userData.v;v[1]-=16*dt;s.position.x+=v[0]*dt;s.position.y+=v[1]*dt;s.position.z+=v[2]*dt;s.rotation.x+=v[3]*dt;s.rotation.z+=v[3]*dt*.7});S.sh=S.sh.filter(function(s){if(s.position.y<-40){S.scene.remove(s);return false}return true});
      if(!S.built){M3.anim(a.p,dt,{});M3.cam(C,0,4,6,0,0,-6,Math.min(1,dt*3));return}
      if(a.st!=='walk'&&!a.done)S.tl-=dt;if(S.tl<=0&&!a.done){pvOver(S,C,'Temps écoulé au pont <b>'+(a.k+1)+'</b> !');return}
      pvAct(S,C,a,dt);S.bots.forEach(function(b){pvBot(S,b,dt);pvAct(S,C,b,dt)});
      Object.keys(S.gh).forEach(function(id){var o=S.gh[id],p=o.a.p.g;p.position.x+=(o.x-p.position.x)*Math.min(1,dt*12);p.position.y+=(o.y-p.position.y)*Math.min(1,dt*12);p.position.z+=(o.z-p.position.z)*Math.min(1,dt*12);p.rotation.y=o.ry||0;M3.anim(o.a.p,dt,{})});
      S.R.forEach(function(r){r.panes.forEach(function(p,j){var e=p.fl>0?p.fl:0;p.fl=Math.max(0,p.fl-dt*2);var hl=r===S.R[a.r+1]&&a.st==='idle'&&!p.broken?(j===S.hov?.55:.12):0;p.m.material.emissive.setRGB(e*.2+hl,e*.6+hl*.8,e*.4)})});
      if(S.room&&!S.over){S.pt=(S.pt||0)-dt;if(S.pt<=0){S.pt=.1;try{net.relay({t:'pv-p',x:+g.x.toFixed(2),y:+g.y.toFixed(2),z:+g.z.toFixed(2),ry:+a.p.g.rotation.y.toFixed(2),r:a.r})}catch(e){}}S.st2=(S.st2||0)-dt;if(S.st2<=0){S.st2=.5;PP.mini.room.send(S,{id:'m3pont'},false)}}
      var cy=a.st==='fall'?0:g.y;M3.cam(C,g.x*.4,cy+4.4,g.z+6,g.x*.2,cy+.2,g.z-6,Math.min(1,dt*4));M3.follow(S,0,g.z)},
    key:function(S,k,down){if(!down||!S.built)return;var row=S.R[S.me.r+1];if(!row)return;var n=row.c,c=-1;
      if(k==='ArrowLeft'||k==='KeyA'||k==='KeyQ'||k==='Digit1')c=0;else if(k==='ArrowRight'||k==='KeyD')c=n-1;else if(n===3&&(k==='ArrowUp'||k==='KeyW'||k==='KeyZ'||k==='ArrowDown'||k==='KeyS'||k==='Digit2'))c=1;else if(k==='Digit2'&&n===2)c=1;else if(k==='Digit3'&&n===3)c=2;if(c>=0)pvJump(S,S.me,c)},
    mouse:function(S,t,x,y,C){if(!S.built)return;S.hov=pvHov(S,C,x,y);if(t==='down'&&S.hov>=0)pvJump(S,S.me,S.hov)}});

  /* ===== ESCALADE : duel de vitesse, clique sur la prise allumée ===== */
  var TOP=30,LW=5.2;
  function esHolds(seed){var r=rng(seed),h=[],y=1.2;for(var i=0;i<TOP;i++){y+=.62+r()*.38;h.push([(r()*2-1)*1.7,y])}return h}
  function esSize(n){return .5-.33*Math.min(1,n/(TOP-4))}
  function esWall(S,x,col){M3.box(S,null,LW-.4,TOP*.85+6,.8,0xb9b2a6,x,(TOP*.85+6)/2,-1.4);M3.box(S,null,LW-.2,.3,1.2,col,x,TOP*.85+6,-1.2);
    var n=70,im=new T.InstancedMesh(new T.IcosahedronGeometry(.18,0),new T.MeshStandardMaterial({roughness:.7}),n),m=new T.Matrix4(),c=new T.Color(),cols=[0x6d6860,0x8a8378,0x5a5650];for(var i=0;i<n;i++){var s=K.rnd(.6,1.3);m.makeScale(s,s*.7,s*.6);m.setPosition(x+K.rnd(-2.2,2.2),K.rnd(.5,TOP*.85+5),-.95);im.setMatrixAt(i,m);im.setColorAt(i,c.setHex(K.pick(cols)))}S.scene.add(im);
    var fl=M3.group(S,null,x,TOP*.85+6.2,-1.2);M3.cyl(S,fl,.05,.05,2,0x444444,0,1,0);M3.box(S,fl,1,.6,.05,col,.5,1.6,0);M3.box(S,null,LW-.2,.25,2.5,0x3a5a8a,x,.12,.2)}
  function esLane(S,i,n){return (i-(n-1)/2)*LW}
  function esClimber(S,o){var a={n:0,stun:0,y:0,x:o.x,p:M3.perso(S,{x:o.x,z:-.65,random:o.random,av:o.av}),name:o.name,bot:o.bot,me:o.me,t:K.rnd(.6,1)};a.p.g.rotation.y=0;if(o.name&&!o.me){var lb=M3.label(o.name,'#141210');lb.position.set(0,2.5,.3);lb.scale.set(1.6,.4,1);a.p.g.add(lb)}
    var rp=new T.Mesh(new T.CylinderGeometry(.03,.03,1,5),M3.mat(S,RED));S.scene.add(rp);a.rope=rp;return a}
  function esPose(S,a,dt){var h=S.H[Math.min(TOP-1,a.n)],prev=a.n>0?S.H[a.n-1]:[0,1.2],ty=(a.n>0?prev[1]:1.2)-1.9;if(a.stun>0)ty-=.4;a.y+=(Math.max(0,ty)-a.y)*Math.min(1,dt*8);var g=a.p.g.position;g.y=a.y;var tx=a.x+(a.n>0?prev[0]*.6:0);g.x+=(tx-g.x)*Math.min(1,dt*6);
    var up=a.n%2;M3.arms(a.p,0,up?-2.9:-2.2,0,up?2.2:2.9);if(a.p.P)a.p.P.legs.forEach(function(l,i){l.rotation.x=(i===up?-.6:.2)});M3.anim(a.p,dt,{});
    var top=TOP*.85+6,len=top-(g.y+1.2);a.rope.scale.y=Math.max(.1,len);a.rope.position.set(g.x,g.y+1.2+len/2,-.7)}
  function esStep(S,a){if(a.n>=TOP)return;a.n++;if(a.me){K.sfx('tick');S.score=a.n*10;if(S.room)try{net.relay({t:'es-s',n:a.n})}catch(e){}}if(a.n>=TOP)esFin(S,a)}
  function esSlip(S,a){a.n=Math.max(0,a.n-2);a.stun=.7;if(a.me){K.sfx('hurt');S.C.shake(6);S.C.pop('Raté ! Tu glisses','#e2361b');S.score=a.n*10;if(S.room)try{net.relay({t:'es-s',n:a.n})}catch(e){}}}
  function esFin(S,a){if(S.done)return;S.done=true;var C=S.C;
    if(a.me){S.score=TOP*10+Math.max(0,600-Math.round(S.t*10));if(S.room){try{net.relay({t:'es-fin'})}catch(e){}esRoomEnd(S,C,'Tu as atteint le sommet en premier en <b>'+S.t.toFixed(1)+' s</b> !');return}S.win('Sommet atteint en <b>'+S.t.toFixed(1)+' s</b> ! Le robot était à '+S.opp[0].n+' / '+TOP+'.');return}
    if(S.room){esRoomEnd(S,C,PP.esc(a.name)+' a atteint le sommet en premier. Tu étais à <b>'+S.me.n+' / '+TOP+'</b>.');return}S.end('Le robot est arrivé en haut avant toi ! Tu étais à <b>'+S.me.n+' / '+TOP+'</b>.')}
  function esRoomEnd(S,C,msg){S.over=true;C.stop();S.endMsg=msg;PP.mini.room.send(S,{id:'m3escalade'},true);PP.mini.room.over(S,{id:'m3escalade'},C)}
  function esBuild(S,seed,ids){S.H=esHolds(seed);var n=Math.max(2,ids.length),cols=[RED,BLU,GRN,YEL,0xff8a3d,0xa06bff];S.opp=[];
    ids.forEach(function(id,i){var x=esLane(S,i,n);esWall(S,x,cols[i%cols.length]);if(id==='me'||(net&&net.me&&id===net.me.id)){S.me=esClimber(S,{x:x,me:true})}else if(id==='bot'){S.opp.push(esClimber(S,{x:x,bot:true,random:true,name:'Robot'}))}else{var pl=(net.players||[]).filter(function(q){return q.id===id})[0];var c=esClimber(S,{x:x,av:pl&&pl.av,random:!(pl&&pl.av),name:pl?pl.name:'?'});c.id=id;S.opp.push(c)}});
    var mt=new T.MeshStandardMaterial({color:YEL,emissive:0x6a4a00,roughness:.5});S.hold=new T.Mesh(new T.IcosahedronGeometry(1,1),mt);S.hold.castShadow=true;S.scene.add(S.hold);
    S.ring=new T.Mesh(new T.TorusGeometry(1,.08,8,32),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8}));S.scene.add(S.ring);S.built=true}
  PP.mini({id:'m3escalade',three:true,ownOnline:true,
    intro:function(m){return 'Course d\'escalade en duel ! Une prise jaune s\'allume au-dessus de toi : clique pile dessus pour monter. Si tu rates, tu glisses de deux prises. Plus tu montes, plus les prises rétrécissent. Le premier en haut gagne.<br><br>'+(m==='online'?'<b>En salon</b> : chaque joueur a son mur, mêmes prises pour tous.':'Tu affrontes un robot sur le mur d\'à côté.')},
    keys:'Clic (ou toucher) sur la prise jaune',
    init:function(S,C){M3.world(S,{sky:0xbfe3f5,ground:0x7fb069,near:30,far:90,shadow:22});S.room=S.mode==='online'&&S.live&&net&&net.inRoom();S.done=false;
      if(!S.room){esBuild(S,K.ri(1,1e9),['me','bot']);return}
      S.st0='wait';var ids=(net.players||[]).map(function(p){return p.id});C.listen(function(m,from){if(m.t==='es-seed'&&!S.built){esBuild(S,m.seed,m.ids||ids);C.pop('3, 2, 1… grimpe !')}
        if(m.t==='rel'&&m.d&&S.built){var o=S.opp.filter(function(a){return a.id===m.from})[0];if(o){if(m.d.t==='es-s'){if(m.d.n<o.n)o.stun=.7;o.n=m.d.n}if(m.d.t==='es-fin'&&!S.over){o.n=TOP;esFin(S,o)}}}PP.mini.room.msg(m,from,S,{id:'m3escalade'},C)});
      if(net.isHost){var sd=K.ri(1,1e9);[700,2000,4000].forEach(function(t){setTimeout(function(){if(S.room&&!S.over)net.all({t:'es-seed',seed:sd,ids:ids})},t)})}},
    hud:function(S){if(!S.built)return '<span><b>En attente du chef du salon…</b></span>';return '<span>Toi <b>'+S.me.n+' / '+TOP+'</b></span>'+S.opp.slice(0,3).map(function(o){return '<span>'+PP.esc(o.name)+' <b>'+o.n+' / '+TOP+'</b></span>'}).join('')+'<span>Temps <b>'+S.t.toFixed(1)+' s</b></span>'},
    step:function(S,C,dt){if(!S.built){M3.cam(C,0,4,9,0,3,-1,Math.min(1,dt*3));return}var a=S.me;a.stun=Math.max(0,a.stun-dt);
      S.opp.forEach(function(o){o.stun=Math.max(0,o.stun-dt);if(o.bot&&!S.done&&o.stun<=0){o.t-=dt;if(o.t<=0){var pr=o.n/TOP;if(Math.random()<.08+pr*.12)esSlip(S,o);else esStep(S,o);o.t=(K.rnd(.45,.8)+pr*.3)*(o.n<S.me.n-3?.7:o.n>S.me.n+4?1.25:1)}}esPose(S,o,dt)});esPose(S,a,dt);
      if(S.over)return;var h=S.H[Math.min(TOP-1,a.n)],sz=esSize(a.n),pu=1+Math.sin(S.t*8)*.08;S.hold.position.set(a.x+h[0],h[1],-.85);S.hold.scale.set(sz,sz*.8,sz*.6);S.hold.visible=a.stun<=0&&a.n<TOP;S.ring.position.copy(S.hold.position);S.ring.position.z=-.8;S.ring.scale.setScalar(sz*1.35*pu);S.ring.visible=S.hold.visible;S.ring.material.opacity=a.stun>0?.2:.8;
      var cy=Math.max(2.5,a.y+2.6);M3.cam(C,a.x+1.2,cy+.6,8.5,a.x+.6,cy,-1,Math.min(1,dt*4));M3.follow(S,a.x,0);if(S.sun)S.sun.position.y=cy+14},
    mouse:function(S,t,x,y,C){if(t!=='down'||!S.built||S.done)return;var a=S.me;if(a.stun>0||a.n>=TOP)return;var hit=M3.pick(C,x,y,[S.hold]);if(hit)esStep(S,a);else esSlip(S,a)}});

  /* ===== BOULES DE NEIGE : première personne, chacun pour soi, robots et potes ===== */
  var SNW=24,SN={cur:null};
  function snMap(S){M3.world(S,{sky:0xcfe2f2,ground:0xf3f7fb,near:25,far:85,groundLight:0xd0e0ee,shadow:30,size:160});var r=rng(11);S.box=[];S.circ=[];
    function wall(x,z,w,d,h){var m=M3.box(S,null,w,h,d,0xffffff,x,h/2,z);m.material=new T.MeshStandardMaterial({color:0xf8fbff,roughness:.9});S.box.push([x-w/2,z-d/2,x+w/2,z+d/2,h])}
    for(var i=0;i<16;i++){var x=(r()*2-1)*19,z=(r()*2-1)*19,v=r()<.5;if(Math.hypot(x,z)<4)continue;wall(x,z,v?.8:3.6,v?3.6:.8,1.25)}
    [[-14,-14],[14,14],[-14,14],[14,-14]].forEach(function(q){wall(q[0],q[1]-1.6,4,.9,2);wall(q[0]-1.6,q[1]+.4,.9,3,2)});wall(0,0,2.4,2.4,2.2);
    for(i=0;i<22;i++){x=(r()*2-1)*23;z=(r()*2-1)*23;if(S.box.some(function(b){return x>b[0]-1.5&&x<b[2]+1.5&&z>b[1]-1.5&&z<b[3]+1.5}))continue;var t=M3.group(S,null,x,0,z);M3.cyl(S,t,.18,.22,1.2,WOOD,0,.6,0);M3.cone(S,t,1.3,2.2,0x2f5a3a,0,1.9,0);M3.cone(S,t,.9,1.7,0x2f5a3a,0,2.9,0);M3.cone(S,t,.8,.6,0xffffff,0,3.5,0);S.circ.push([x,z,.5])}
    for(i=0;i<4;i++){x=(r()*2-1)*20;z=(r()*2-1)*20;var sm=M3.group(S,null,x,0,z);M3.sph(S,sm,.7,0xffffff,0,.6,0);M3.sph(S,sm,.5,0xffffff,0,1.5,0);M3.sph(S,sm,.35,0xffffff,0,2.2,0);M3.cone(S,sm,.07,.4,0xff8a3d,0,2.2,.45).rotation.x=Math.PI/2;S.circ.push([x,z,.7])}
    [[0,-SNW-.5,SNW*2+2,1],[0,SNW+.5,SNW*2+2,1],[-SNW-.5,0,1,SNW*2+2],[SNW+.5,0,1,SNW*2+2]].forEach(function(f){M3.box(S,null,f[2],.9,f[3],WOOD,f[0],.45,f[1])})}
  function snBlock(S,x,z,rad){for(var i=0;i<S.box.length;i++){var b=S.box[i];var cx=K.clamp(x,b[0],b[2]),cz=K.clamp(z,b[1],b[3]),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d<rad){if(d<1e-4){dx=0;dz=1;d=1e-4}x=cx+dx/d*rad;z=cz+dz/d*rad}}
    S.circ.forEach(function(c){var dx=x-c[0],dz=z-c[1],d=Math.hypot(dx,dz),m=c[2]+rad;if(d<m&&d>1e-4){x=c[0]+dx/d*m;z=c[1]+dz/d*m}});return [K.clamp(x,-SNW+.5,SNW-.5),K.clamp(z,-SNW+.5,SNW-.5)]}
  function snSpawn(S,far){var best=null,bd=-1;for(var i=0;i<12;i++){var x=K.rnd(-21,21),z=K.rnd(-21,21),p=snBlock(S,x,z,.6),d=99;S.acts.forEach(function(a){if(a!==far&&!a.ko)d=Math.min(d,Math.hypot(a.x-p[0],a.z-p[1]))});if(d>bd){bd=d;best=p}}return best}
  function snAct(S,o){var a={id:o.id,name:o.name,me:!!o.me,bot:!!o.bot,remote:!!o.remote,x:0,z:0,y:0,vy:0,yaw:0,pitch:0,hp:3,ko:0,cd:K.rnd(1,2),sc:0,kos:0,mv:0,tx:0,tz:0,str:1};
    if(!a.me){a.p=M3.perso(S,{random:!o.av,av:o.av});if(o.name){var lb=M3.label(o.name,'#141210');lb.position.set(0,2.5,0);lb.scale.set(1.6,.4,1);a.p.g.add(lb)}}var sp=snSpawn(S,a);a.x=sp[0];a.z=sp[1];a.yaw=Math.atan2(a.x,a.z);S.acts.push(a);return a}
  function snThrow(S,a,x,y,z,vx,vy,vz,send){var m=M3.sph(S,null,.16,0xffffff,x,y,z,{seg:8});S.balls.push({m:m,x:x,y:y,z:z,vx:vx,vy:vy,vz:vz,by:a.id,t:0});if(a.me)K.sfx('ui');if(send&&S.room)try{net.relay({t:'sn-t',by:a.id,p:[+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),+vx.toFixed(2),+vy.toFixed(2),+vz.toFixed(2)]})}catch(e){}}
  function snPuff(S,x,y,z,n){for(var i=0;i<(n||8);i++){var m=M3.sph(S,null,K.rnd(.05,.12),0xffffff,x,y,z,{seg:4,noShadow:true});S.puff.push({m:m,v:[K.rnd(-2,2),K.rnd(0,3),K.rnd(-2,2)],t:.6})}}
  function snHit(S,v,by,send){var a=S.acts.filter(function(q){return q.id===v})[0],t=S.acts.filter(function(q){return q.id===by})[0];if(!a||a.ko)return;a.hp--;var ko=a.hp<=0;if(ko){a.ko=3;a.hp=0;a.kos++}
    if(t){t.sc+=ko?30:10}if(t&&t.me){S.score=t.sc;S.C.pop(ko?'K.O. ! +30':'Touché ! +10',ko?'#e2361b':null);K.sfx(ko?'win':'hit')}
    if(a.me){S.C.shake(8);K.sfx('hurt');S.flash=.35;if(ko)S.C.pop('K.O. par '+(t?t.name||'?':'?')+' !','#e2361b')}
    if(send&&S.room)try{net.relay({t:'sn-h',v:v,by:by,ko:ko})}catch(e){}}
  function snBot(S,a,dt){if(a.ko)return;var tg=null,td=24;S.acts.forEach(function(o){if(o===a||o.ko)return;var d=Math.hypot(o.x-a.x,o.z-a.z);if(d<td){td=d;tg=o}});a.mv-=dt;
    if(a.mv<=0){a.mv=K.rnd(.8,2);a.str=K.pick([-1,1]);if(!tg||Math.random()<.3){a.tx=K.rnd(-20,20);a.tz=K.rnd(-20,20)}}var mx=0,mz=0;
    if(tg){var dx=tg.x-a.x,dz=tg.z-a.z,l=Math.hypot(dx,dz)||1;var want=td>14?1:td<7?-1:0;mx=dx/l*want+(-dz/l)*a.str*.9;mz=dz/l*want+(dx/l)*a.str*.9;a.yaw=Math.atan2(-dx,-dz);
      a.cd-=dt;if(a.cd<=0&&td<20){a.cd=K.rnd(1.1,2.1);var ft=td/17,err=K.rnd(-1,1)*(.6+td*.06),px=tg.x+(tg.vx||0)*ft*.8+err,pz=tg.z+(tg.vz||0)*ft*.8+K.rnd(-1,1)*(.6+td*.06),ex=a.x-Math.sin(a.yaw)*.5,ez=a.z-Math.cos(a.yaw)*.5,ey=1.5,ddx=px-ex,ddz=pz-ez,hd=Math.hypot(ddx,ddz);ft=hd/17;snThrow(S,a,ex,ey,ez,ddx/ft,(1.1-ey+.5*9.8*ft*ft)/ft,ddz/ft,true);if(a.p)a.p.st.jump=.3}}
    else{var ddx=a.tx-a.x,ddz=a.tz-a.z,ll=Math.hypot(ddx,ddz);if(ll>.5){mx=ddx/ll;mz=ddz/ll;a.yaw=Math.atan2(-mx,-mz)}}
    var sp=4.2,ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}var ox=a.x,oz=a.z,p=snBlock(S,a.x+mx*sp*dt,a.z+mz*sp*dt,.5);a.x=p[0];a.z=p[1];if(Math.abs(a.x-ox)+Math.abs(a.z-oz)<mx*mx*sp*dt*.2&&ml>.1)a.mv=0;a.vx=(a.x-ox)/dt;a.vz=(a.z-oz)/dt;a.walk=ml>.1;
    if(a.y<=0&&Math.random()<dt*.25){a.vy=5}}
  function snBody(a,b){return Math.hypot(b.x-a.x,b.z-a.z)<.5&&b.y>a.y&&b.y<a.y+1.85}
  function snEnd(S,C){if(S.over)return;try{C.unlock&&C.unlock()}catch(e){}var me=S.me,rk=S.acts.filter(function(a){return !a.remote}).slice().sort(function(x,y){return y.sc-x.sc}),msg='Touches et K.O. : <b>'+S.score+'</b> points ('+me.kos+' fois K.O.)';
    if(S.room){S.over=true;C.stop();S.endMsg=msg;PP.mini.room.send(S,{id:'m3neige'},true);PP.mini.room.over(S,{id:'m3neige'},C);return}
    var html=msg+'<br><br>'+rk.map(function(a,i){return (i+1)+'. '+(a.me?'<b>Toi</b>':PP.esc(a.name))+' : '+a.sc}).join('<br>');if(rk[0]===me)S.win(html);else S.end(html)}
  var SN_TIME=120;
  PP.mini({id:'m3neige',three:true,ownOnline:true,fov:70,
    intro:function(m){return 'Bataille de boules de neige en première personne, chacun pour soi ! Vise et lance, esquive en bougeant et en sautant, cache-toi derrière les murs. 3 touches = K.O. (tu reviens 3 s plus tard). Touche = 10 pts, K.O. = 30 pts. 2 minutes.<br><br>'+(m==='online'?'<b>En salon</b> : toi, tes potes et des robots dans la même arène.':'5 robots contre toi.')+'<br><i>Clique dans le jeu pour capturer la souris, Échap pour la libérer.</i>'},
    keys:'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> / flèches : bouger · souris : viser · clic : lancer · <kbd>Espace</kbd> : sauter',
    init:function(S,C){snMap(S);SN.cur=S;S.acts=[];S.balls=[];S.puff=[];S.flash=0;S.ammo=5;S.rl=0;S.room=S.mode==='online'&&S.live&&net&&net.inRoom();
      S.me=snAct(S,{me:true,id:S.room?net.me.id:'me',name:S.room?net.me.name:'Toi'});
      S.hand=M3.sph(S,null,.055,0xffffff,0,0,0,{seg:10,noShadow:true});S.cross=new T.Mesh(new T.RingGeometry(.006,.009,20),new T.MeshBasicMaterial({color:0x141210,depthTest:false,transparent:true}));S.cross.renderOrder=9;S.scene.add(S.cross);
      var nb=S.room?Math.max(2,6-(net.players||[]).length):5,bn=['Flocon','Glaçon','Yéti','Pingouin','Grêlon','Frimas'];
      if(!S.room||net.isHost){for(var i=0;i<nb;i++)snAct(S,{bot:true,id:'b'+i,name:'Robot '+bn[i]})}
      if(S.room){(net.players||[]).forEach(function(p){if(p.id!==net.me.id)snAct(S,{remote:true,id:p.id,name:p.name,av:p.av})});
        C.listen(function(m,from){if(m.t!=='rel'||!m.d){PP.mini.room.msg(m,from,S,{id:'m3neige'},C);return}var d=m.d,a=S.acts.filter(function(q){return q.id===m.from})[0];
          if(d.t==='sn-p'&&a){a.tx2=d.x;a.ty2=d.y;a.tz2=d.z;a.yaw=d.r;a.ko=d.k?1:0;a.walk=d.w}
          if(d.t==='sn-b'&&!net.isHost){d.b.forEach(function(q){var b=S.acts.filter(function(x){return x.id===q[0]})[0];if(!b){b=snAct(S,{bot:true,id:q[0],name:q[5]});b.ghost=true}b.tx2=q[1];b.tz2=q[2];b.ty2=q[6]||0;b.yaw=q[3];b.ko=q[4]?1:0;b.walk=true})}
          if(d.t==='sn-t'){var th=S.acts.filter(function(q){return q.id===d.by})[0]||{id:d.by};snThrow(S,th,d.p[0],d.p[1],d.p[2],d.p[3],d.p[4],d.p[5],false)}
          if(d.t==='sn-h'){var v=S.acts.filter(function(q){return q.id===d.v})[0];if(v&&(v.remote||v.ghost)){if(d.ko){v.kos++}var t=S.acts.filter(function(q){return q.id===d.by})[0];if(t&&t.me){S.score+=d.ko?30:10;t.sc=S.score;C.pop(d.ko?'K.O. ! +30':'Touché ! +10',d.ko?'#e2361b':null);K.sfx(d.ko?'win':'hit')}else if(t)t.sc+=d.ko?30:10}}
          PP.mini.room.msg(m,from,S,{id:'m3neige'},C)})}},
    hud:function(S){var a=S.me;return '<span>Temps <b>'+Math.max(0,Math.ceil(SN_TIME-S.t))+' s</b></span><span>Points <b>'+S.score+'</b></span><span>Vie <b>'+(a.ko?'K.O.':'♥'.repeat(a.hp))+'</b></span><span>Boules <b>'+'●'.repeat(S.ammo)+'○'.repeat(5-S.ammo)+'</b></span>'},
    step:function(S,C,dt){var a=S.me;if(S.t>=SN_TIME){snEnd(S,C);return}
      if(a.ko>0){a.ko-=dt;if(a.ko<=0){a.ko=0;a.hp=3;var sp=snSpawn(S,a);a.x=sp[0];a.z=sp[1]}}
      else{var f=(C.keys.KeyW||C.keys.KeyZ||C.keys.ArrowUp?1:0)-(C.keys.KeyS||C.keys.ArrowDown?1:0),st=(C.keys.KeyD||C.keys.ArrowRight?1:0)-(C.keys.KeyA||C.keys.KeyQ||C.keys.ArrowLeft?1:0),sy=Math.sin(a.yaw),cy=Math.cos(a.yaw),mx=-sy*f+cy*st,mz=-cy*f-sy*st,l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
        var ox=a.x,oz=a.z,p=snBlock(S,a.x+mx*6*dt,a.z+mz*6*dt,.45);a.x=p[0];a.z=p[1];a.vx=(a.x-ox)/dt;a.vz=(a.z-oz)/dt;a.walk=l>0;if(C.keys.Space&&a.y<=0)a.vy=6.5}
      S.acts.forEach(function(o){if(o.ko&&!o.me&&!o.remote&&!o.ghost){o.ko-=dt;if(o.ko<=0){o.ko=0;o.hp=3;var sp=snSpawn(S,o);o.x=sp[0];o.z=sp[1]}}
        if(o.bot&&!o.ghost)snBot(S,o,dt);if(o.remote||o.ghost){if(o.tx2!=null){var k=Math.min(1,dt*12),px=o.x,pz=o.z;o.x+=(o.tx2-o.x)*k;o.z+=(o.tz2-o.z)*k;o.y+=((o.ty2||0)-o.y)*k;o.vx=(o.x-px)/dt;o.vz=(o.z-pz)/dt}}else{o.vy-=18*dt;o.y=Math.max(0,o.y+o.vy*dt);if(o.y<=0)o.vy=0}
        if(o.p){var g=o.p.g;g.position.set(o.x,o.y,o.z);g.rotation.y=o.yaw;g.rotation.x+=((o.ko?-1.45:0)-g.rotation.x)*Math.min(1,dt*8);M3.anim(o.p,dt,{walk:!o.ko&&(o.walk||Math.hypot(o.vx||0,o.vz||0)>.5),speed:1.4})}});
      S.cd=(S.cd||0)-dt;if(S.ammo<5){S.rl+=dt;if(S.rl>=.9){S.rl=0;S.ammo++}}
      S.balls=S.balls.filter(function(b){b.t+=dt;b.vy-=9.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.m.position.set(b.x,b.y,b.z);var dead=b.y<.1||b.t>4;
        if(!dead&&S.box.some(function(w){return b.x>w[0]&&b.x<w[2]&&b.z>w[1]&&b.z<w[3]&&b.y<w[4]})||S.circ.some(function(c){return Math.hypot(b.x-c[0],b.z-c[1])<c[2]&&b.y<3}))dead=true;
        if(!dead)for(var i=0;i<S.acts.length;i++){var o=S.acts[i];if(o.id===b.by||o.ko||!snBody(o,b))continue;dead=true;if(o.me)snHit(S,o.id,b.by,true);else if(o.bot&&!o.ghost)snHit(S,o.id,b.by,true);break}
        if(dead){snPuff(S,b.x,Math.max(.1,b.y),b.z);S.scene.remove(b.m);return false}return true});
      S.puff=S.puff.filter(function(q){q.t-=dt;q.v[1]-=9*dt;q.m.position.x+=q.v[0]*dt;q.m.position.y+=q.v[1]*dt;q.m.position.z+=q.v[2]*dt;if(q.t<=0){S.scene.remove(q.m);return false}return true});
      var cam=C.cam;cam.rotation.order='YXZ';cam.position.set(a.x,a.y+(a.ko?.5:1.6),a.z);cam.rotation.set(a.ko?-.6:a.pitch,a.yaw,0);
      var fw=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion);S.cross.position.copy(cam.position).addScaledVector(fw,.5);S.cross.quaternion.copy(cam.quaternion);S.cross.visible=!a.ko;
      var hv=new T.Vector3(.3,-.26-(S.cd>0?S.cd*.6:0),-.55).applyQuaternion(cam.quaternion);S.hand.position.copy(cam.position).add(hv);S.hand.visible=S.ammo>0&&!a.ko;
      if(S.flash>0){S.flash-=dt;S.scene.background.setRGB(.81+S.flash,.89-S.flash,.95-S.flash)}else S.scene.background.setHex(0xcfe2f2);
      M3.follow(S,a.x,a.z);
      if(S.room){S.pt=(S.pt||0)-dt;if(S.pt<=0){S.pt=.1;try{net.relay({t:'sn-p',x:+a.x.toFixed(2),y:+a.y.toFixed(2),z:+a.z.toFixed(2),r:+a.yaw.toFixed(2),k:a.ko>0?1:0,w:a.walk});if(net.isHost)net.relay({t:'sn-b',b:S.acts.filter(function(o){return o.bot}).map(function(o){return [o.id,+o.x.toFixed(2),+o.z.toFixed(2),+o.yaw.toFixed(2),o.ko>0?1:0,o.name,+o.y.toFixed(2)]})})}catch(e){}}
        S.st2=(S.st2||0)-dt;if(S.st2<=0){S.st2=.5;PP.mini.room.send(S,{id:'m3neige'},false)}}},
    mouse:function(S,t,x,y,C){var a=S.me,lk=document.pointerLockElement===C.cv;
      if(!lk){if(t==='down'){S.drag=[x,y,0]}else if(t==='move'&&S.drag){a.yaw-=(x-S.drag[0])*.006;a.pitch=K.clamp(a.pitch-(y-S.drag[1])*.006,-1.2,1.2);S.drag[2]+=Math.abs(x-S.drag[0])+Math.abs(y-S.drag[1]);S.drag[0]=x;S.drag[1]=y}if(t!=='up')return;var d=S.drag;S.drag=null;if(d&&d[2]>12)return}
      else if(t!=='down')return;
      if(a.ko||S.ammo<=0||S.cd>0)return;S.ammo--;S.cd=.35;S.rl=0;var cam=C.cam,fw=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),rt=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),p=cam.position.clone().addScaledVector(fw,.6).addScaledVector(rt,.2);p.y-=.15;
      snThrow(S,a,p.x,p.y,p.z,fw.x*25+(a.vx||0)*.3,fw.y*25+2.2,fw.z*25+(a.vz||0)*.3,true)},
    close:function(){SN.cur=null}});
  document.addEventListener('mousemove',function(e){var S=SN.cur;if(!S||!S.C||!S.C.running||S.over||PP.cur()!=='m3neige'||document.pointerLockElement!==S.C.cv)return;var a=S.me,k=.0024;a.yaw-=e.movementX*k;a.pitch=K.clamp(a.pitch-e.movementY*k,-1.3,1.3)});
})();

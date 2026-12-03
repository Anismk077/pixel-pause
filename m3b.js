/* Pixel Pause — mini-jeux 3D avec ton perso, lot 2 */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!M3||!T)return;
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,GRN=0x3fe09a,CR=0xf1ece2,INK=0x141210,WOOD=0x8a5a3a,WHITE=0xffffff;
  function bar(v,n){n=n||20;var k=Math.round(K.clamp(v,0,1)*n);return '<b style="font-family:monospace;letter-spacing:-1px">'+'█'.repeat(k)+'<span style="opacity:.25">'+'█'.repeat(n-k)+'</span></b>'}
  function lrk(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function goal(S,z){var g=M3.group(S,null,0,0,z);M3.cyl(S,g,.08,.08,2.4,WHITE,-3.6,1.2,0);M3.cyl(S,g,.08,.08,2.4,WHITE,3.6,1.2,0);var cb=M3.cyl(S,g,.08,.08,7.3,WHITE,0,2.4,0);cb.rotation.z=Math.PI/2;var net=new T.Mesh(new T.PlaneGeometry(7.2,2.4,14,5),new T.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.35}));net.position.set(0,1.2,-1.2);g.add(net);return g}
  function pitch(S){M3.world(S,{sky:0x9fd0ee,ground:0x4f9a3a,near:30,far:90});for(var i=0;i<8;i++)M3.box(S,null,40,.01,2.5,i%2?0x58a542:0x4f9a3a,0,.005,-20+i*5,{noShadow:true});M3.box(S,null,16,.02,.12,WHITE,0,.02,-8,{noShadow:true})}

  /* ===== 3D 11. TIRS AU BUT ===== */
  PP.mini({id:'m3penalty',three:true,intro:'10 tirs au but contre un gardien de plus en plus fort. Vise dans le but avec la souris et clique pour frapper. Les coins sont plus durs à arrêter !',keys:'Vise à la souris, clic pour tirer · ou flèches pour viser et <kbd>Espace</kbd>',
    init:function(S,C){pitch(S);goal(S,-11);S.p=M3.perso(S,{z:0,x:-.6});S.p.yaw=0;S.gk=M3.perso(S,{random:true,z:-10.6,scale:.85});S.gk.yaw=Math.PI;S.ball=M3.sph(S,null,.22,WHITE,0,.22,-1.2);S.aim={x:0,y:1};S.n=0;S.st='aim';S.tg=M3.box(S,null,.4,.4,.02,RED,0,1,-10.9,{noShadow:true});S.tg.material=new T.MeshBasicMaterial({color:RED,transparent:true,opacity:.6})},
    hud:function(S){return '<span>Tir <b>'+Math.min(10,S.n+1)+' / 10</b></span><span>Buts <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var p=S.p,gk=S.gk;M3.anim(gk,dt,{});M3.anim(p,dt,{walk:S.st==='run',speed:1.2});
      if(S.st==='aim'){S.aim.x=K.clamp(S.aim.x+lrk(C)*4*dt,-3.4,3.4);S.aim.y=K.clamp(S.aim.y+((C.keys.ArrowUp?1:0)-(C.keys.ArrowDown?1:0))*3*dt,.2,2.2);S.tg.position.set(S.aim.x,S.aim.y,-10.9);S.tg.visible=true;gk.g.position.x=Math.sin(S.t*2)*.4}
      if(S.st==='run'){S.rt+=dt;p.g.position.z=-S.rt*1.6;if(S.rt>.55){S.st='fly';S.ft=0;var lv=S.n;S.dive=Math.random()<.35+lv*.05?S.aim.x:K.rnd(-3,3);S.reach=1.3+lv*.08;K.sfx('shoot');S.tg.visible=false}}
      if(S.st==='fly'){S.ft+=dt/.6;var u=Math.min(1,S.ft);S.ball.position.set(S.aim.x*u,.22+(S.aim.y-.22)*u+Math.sin(u*Math.PI)*.4,-1.2-9.6*u);var gu=Math.min(1,S.ft*1.6);gk.g.position.x=S.dive*gu*.85;gk.g.rotation.z=-Math.sign(S.dive)*gu*1.2*Math.min(1,Math.abs(S.dive)/1.2);gk.g.position.y=gu*.3;
        if(u>=1){var save=Math.abs(S.aim.x-gk.g.position.x)<S.reach&&S.aim.y<2.1;if(save){C.pop('Arrêté !');K.sfx('hurt')}else{S.add(1);C.pop('BUT !','#e2361b');K.sfx('win');K.burst&&0}S.st='wait';S.wt=1.3}}
      if(S.st==='wait'){S.wt-=dt;if(S.wt<=0){S.n++;if(S.n>=10){S.end('<b>'+S.score+'</b> buts sur 10.');return}S.st='aim';S.ball.position.set(0,.22,-1.2);p.g.position.set(-.6,0,0);gk.g.position.set(0,0,-10.6);gk.g.rotation.z=0}}
      M3.cam(C,0,2.2,4,0,1.2,-10,1)},
    mouse:function(S,t,x,y,C){if(S.st!=='aim')return;if(t==='move'||t==='down'){var v=new T.Vector3(x/480-1,1-y/270,.5).unproject(C.cam).sub(C.cam.position).normalize(),k=(-10.9-C.cam.position.z)/v.z,pt=C.cam.position.clone().add(v.multiplyScalar(k));S.aim.x=K.clamp(pt.x,-3.4,3.4);S.aim.y=K.clamp(pt.y,.2,2.2)}if(t==='down')pshoot(S)},
    key:function(S,k,down){if(down&&k==='Space'&&S.st==='aim')pshoot(S)}});
  function pshoot(S){S.st='run';S.rt=0}

  /* ===== 3D 12. GARDIEN DE BUT ===== */
  PP.mini({id:'m3gardien',three:true,intro:'Cette fois tu es dans les cages ! Déplace-toi et plonge pour arrêter les 12 tirs. Regarde bien le tireur.',keys:'<kbd>←</kbd><kbd>→</kbd> se déplacer · <kbd>Espace</kbd> + direction : plonger · ou clic à l\'endroit où plonger',
    init:function(S,C){pitch(S);goal(S,0);S.p=M3.perso(S,{z:-.4});S.p.yaw=Math.PI;S.sh=M3.perso(S,{random:true,z:-11});S.sh.yaw=0;S.ball=M3.sph(S,null,.22,WHITE,0,.22,-10);S.n=0;S.st='prep';S.pt=1.2;S.dv=0;S.dt=0},
    hud:function(S){return '<span>Tir <b>'+Math.min(12,S.n+1)+' / 12</b></span><span>Arrêts <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var p=S.p;M3.anim(S.sh,dt,{walk:S.st==='run'});M3.anim(p,dt,{walk:false});
      if(S.dt>0){S.dt-=dt;var u=1-S.dt/.5;p.g.position.x+=S.dv*6*dt*(1-u);p.g.rotation.z=-S.dv*Math.sin(Math.min(1,u*2)*Math.PI/2)*1.3;p.g.position.y=Math.sin(u*Math.PI)*.5}else{p.g.rotation.z*=.85;p.g.position.y=0;p.g.position.x+=lrk(C)*5*dt}p.g.position.x=K.clamp(p.g.position.x,-3.4,3.4);
      if(S.st==='prep'){S.pt-=dt;if(S.pt<=0){S.st='run';S.rt=0;S.tx=K.rnd(-3.3,3.3);S.ty=K.rnd(.3,2.1);S.sh.g.position.x=K.rnd(-1,1)}}
      if(S.st==='run'){S.rt+=dt;S.sh.g.position.z=-11+S.rt*1.6;if(S.rt>.6){S.st='fly';S.ft=0;S.dur=Math.max(.42,.8-S.n*.03);S.sx=S.sh.g.position.x;K.sfx('shoot')}}
      if(S.st==='fly'){S.ft+=dt/S.dur;var f=Math.min(1,S.ft);S.ball.position.set(S.sx+(S.tx-S.sx)*f,.22+(S.ty-.22)*f+Math.sin(f*Math.PI)*.5,-10+10*f);
        var bp=S.ball.position,hx=p.g.position.x,reachY=S.dt>0?1.3:2.1,body=Math.abs(bp.x-hx)<(S.dt>0?1.4:.6)&&bp.y<reachY+.3;if(f>.85&&body&&!S.saved){S.saved=true;S.add(1);C.pop('Arrêt !','#e2361b');K.sfx('pickup');S.st='wait';S.wt=1.2;S.ball.position.z=-.8}
        if(f>=1&&!S.saved){C.pop('But…');K.sfx('hurt');S.st='wait';S.wt=1.2}}
      if(S.st==='wait'){S.wt-=dt;if(S.wt<=0){S.n++;S.saved=false;if(S.n>=12){S.end('<b>'+S.score+'</b> arrêts sur 12.');return}S.st='prep';S.pt=K.rnd(.6,1.4);S.ball.position.set(0,.22,-10);S.sh.g.position.z=-11}}
      M3.cam(C,0,2.6,4.2,0,1,-8,1)},
    key:function(S,k,down){if(!down)return;if(k==='Space'&&S.dt<=0){var d=lrk(S.C);if(d){S.dv=d;S.dt=.5;K.sfx('ui')}}},
    mouse:function(S,t,x,y,C){if(t!=='down'||S.dt>0)return;var g=M3.ground(C,x,y,1);if(!g)return;var dx=g.x-S.p.g.position.x;if(Math.abs(dx)<.5){S.p.st.jump=1;return}S.dv=Math.sign(dx)*Math.min(1,Math.abs(dx)/2.5);S.dt=.5;K.sfx('ui')}});

  /* ===== 3D 13. PÉTANQUE ===== */
  PP.mini({id:'m3petanque',three:true,rec:false,intro:'3 mènes contre l\'ordi, 3 boules chacun. Vise le cochonnet (petite boule jaune) : vise à la souris, maintiens pour doser la force, relâche pour lancer. La boule la plus proche marque.',keys:'Vise à la souris · maintiens le clic (ou <kbd>Espace</kbd>) pour la force, relâche pour lancer',
    init:function(S,C){M3.world(S,{sky:0xbfe3f5,ground:0xd8c08a,near:25,far:70,groundLight:0xb8a070});for(var i=0;i<6;i++){M3.tree(S,-7,-i*4-2,1.4);M3.tree(S,7,-i*4,1.3)}M3.box(S,null,6,.15,.2,WOOD,0,.07,1.2);
      S.p=M3.perso(S,{z:.6});S.p.yaw=0;S.ai=M3.perso(S,{random:true,x:2.5,z:1.5});S.ai.yaw=0;S.mene=0;S.tot=[0,0];pmene(S)},
    hud:function(S){return '<span>Mène <b>'+Math.min(3,S.mene+1)+' / 3</b></span><span>Toi <b>'+S.tot[0]+'</b> – <b>'+S.tot[1]+'</b> Ordi</span><span>'+(S.turn===0?'À toi · force '+bar(S.pw,12):'L\'ordi joue…')+'</span>'},
    step:function(S,C,dt){M3.anim(S.p,dt,{});M3.anim(S.ai,dt,{});var hold=C.keys.Space||S.hold;
      if(S.st==='aim'&&S.turn===0){if(hold){S.ch=true;S.pw=Math.min(1,S.pw+dt*.7)}else if(S.ch){pthrow(S,0,S.dir,S.pw)}}
      if(S.st==='aim'&&S.turn===1){S.at-=dt;if(S.at<=0){var j=S.jack.position,d=Math.hypot(j.x,j.z-.4)*K.rnd(.92,1.08),v=(-.55+Math.sqrt(.3025+4*d/9))/(2/9);pthrow(S,1,Math.atan2(j.x,-(j.z-.4))+K.rnd(-.05,.05),K.clamp(v/(16*.55),.05,1))}}
      if(S.st==='roll'){var b=S.mv,u=b.userData;if(u.air>0){u.air-=dt;b.position.x+=u.vx*dt;b.position.z+=u.vz*dt;b.position.y=.2+Math.sin((1-u.air/u.air0)*Math.PI)*1.2}else{b.position.y=.2;var sp=Math.hypot(u.vx,u.vz);if(sp>.05){var k=Math.max(0,sp-4.5*dt)/sp;u.vx*=k;u.vz*=k;b.position.x+=u.vx*dt;b.position.z+=u.vz*dt;
          S.balls.concat([S.jack]).forEach(function(o){if(o===b)return;var dx=o.position.x-b.position.x,dz=o.position.z-b.position.z,d=Math.hypot(dx,dz),r=(o===S.jack?.08:.2)+.2;if(d<r&&d>0){var n=[dx/d,dz/d],pv=u.vx*n[0]+u.vz*n[1];if(pv>0){o.userData.vx=(o.userData.vx||0)+n[0]*pv*(o===S.jack?1.4:.9);o.userData.vz=(o.userData.vz||0)+n[1]*pv*(o===S.jack?1.4:.9);u.vx-=n[0]*pv*.9;u.vz-=n[1]*pv*.9;K.sfx('hit')}}})}
          else{u.vx=u.vz=0}}
        S.balls.concat([S.jack]).forEach(function(o){if(o===b)return;var v=o.userData;if(v.vx||v.vz){var s2=Math.hypot(v.vx,v.vz);if(s2<.05){v.vx=v.vz=0;return}var k2=Math.max(0,s2-4.5*dt)/s2;v.vx*=k2;v.vz*=k2;o.position.x+=v.vx*dt;o.position.z+=v.vz*dt}});
        var still=S.balls.concat([S.jack]).every(function(o){var v=o.userData;return !(v.air>0)&&Math.hypot(v.vx||0,v.vz||0)<.05});if(still){S.st='aim';pnext(S)}}
      if(S.st==='end'){S.et-=dt;if(S.et<=0){S.mene++;if(S.mene>=3){var a=S.tot[0],o=S.tot[1];if(a>o)S.win('Tu gagnes <b>'+a+' – '+o+'</b> !',true);else S.end(a===o?'Égalité '+a+' – '+o:'L\'ordi gagne '+o+' – '+a+'.',true)}else pmene(S)}}
      M3.cam(C,0,4,5,0,0,-7,1)},
    mouse:function(S,t,x,y,C){if(t==='move'||t==='down'){var g=M3.ground(C,x,y,0);if(g)S.dir=Math.atan2(g.x,-(g.z-.4))}if(t==='down')S.hold=true;if(t==='up')S.hold=false}});
  function pmene(S){(S.balls||[]).forEach(function(b){S.scene.remove(b)});if(S.jack)S.scene.remove(S.jack);S.balls=[];S.jack=M3.sph(S,null,.08,YEL,K.rnd(-1.5,1.5),.08,-K.rnd(7,11));S.jack.userData={};S.left=[3,3];S.turn=S.mene%2;S.st='aim';S.pw=0;S.ch=false;S.at=1.2;S.dir=0}
  function pthrow(S,who,dir,pw){var b=M3.sph(S,null,.2,who?0x8a8378:0xc9c6c0,0,1,.4,{r:.25,m:.9});var sp=pw*16,air=.55;b.userData={vx:Math.sin(dir)*sp*.55,vz:-Math.cos(dir)*sp*.55,air:air,air0:air,who:who};S.balls.push(b);S.mv=b;S.left[who]--;S.st='roll';S.pw=0;S.ch=false;S.hold=false;(who?S.ai:S.p).st.jump=.5;K.sfx('ui')}
  function pdist(S,b){return Math.hypot(b.position.x-S.jack.position.x,b.position.z-S.jack.position.z)}
  function pnext(S){if(!S.left[0]&&!S.left[1]){var s=S.balls.slice().sort(function(a,b){return pdist(S,a)-pdist(S,b)}),w=s[0].userData.who,n=0;for(var i=0;i<s.length&&s[i].userData.who===w;i++)n++;S.tot[w]+=n;S.C.pop((w?'Ordi':'Toi')+' +'+n);K.sfx(w?'hurt':'pickup');S.st='end';S.et=1.8;return}
    var best=S.balls.length?S.balls.slice().sort(function(a,b){return pdist(S,a)-pdist(S,b)})[0].userData.who:-1;S.turn=best===0?(S.left[1]?1:0):best===1?(S.left[0]?0:1):(S.left[0]?0:1);S.at=1.2}

  /* ===== 3D 14. FLÉCHETTES ===== */
  var DS=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  PP.mini({id:'m3flechettes',three:true,intro:'10 fléchettes. Ton viseur tremble : clique au bon moment. Le centre vaut 50, l\'anneau du milieu triple les points, l\'anneau extérieur les double.',keys:'Souris pour viser, clic pour lancer',
    init:function(S,C){M3.world(S,{sky:0x2b2622,ground:0x4a3a2a,near:15,far:40});S.scene.add(new T.AmbientLight(0xffe0b0,.6));M3.box(S,null,8,5,.2,0x3a2a1e,0,2.2,-6.2);
      var cv=document.createElement('canvas');cv.width=cv.height=512;var g=cv.getContext('2d');dboard(g);var bd=new T.Mesh(new T.CircleGeometry(.9,48),new T.MeshStandardMaterial({map:new T.CanvasTexture(cv),roughness:.8}));bd.position.set(0,1.73,-6.08);S.scene.add(bd);
      S.p=M3.perso(S,{z:.1,x:1.1});S.p.yaw=0;S.n=0;S.aim={x:0,y:1.73};S.rt=M3.sph(S,null,.03,RED,0,1.73,-6.0,{noShadow:true});S.rt.material=new T.MeshBasicMaterial({color:RED});S.darts=[];S.fly=null},
    hud:function(S){return '<span>Fléchette <b>'+Math.min(10,S.n+1)+' / 10</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){M3.anim(S.p,dt,{});var w=.08+.04*Math.sin(S.t*.7),jx=Math.sin(S.t*2.3)*w+Math.sin(S.t*5.1)*w*.4,jy=Math.cos(S.t*1.9)*w+Math.sin(S.t*4.3)*w*.4;S.rt.position.set(S.aim.x+jx,S.aim.y+jy,-6);
      if(S.fly){S.fly.t+=dt/.35;var u=Math.min(1,S.fly.t),d=S.fly.m;d.position.set(.4+(S.fly.x-.4)*u,1.6+(S.fly.y-1.6)*u+Math.sin(u*Math.PI)*.25,-.3+(-6.05+.3)*u);if(u>=1){var pts=dscore(S.fly.x,S.fly.y-1.73);S.add(pts);S.C.pop(pts?'+'+pts:'Raté',pts>=50?'#e2361b':null);K.sfx(pts?'hit':'ui');S.fly=null;S.n++;if(S.n>=10)setTimeout(function(){S.end()},500)}}
      M3.cam(C,0,1.75,1.4,0,1.73,-6,1)},
    mouse:function(S,t,x,y,C){if(t==='move'||t==='down'){var v=new T.Vector3(x/480-1,1-y/270,.5).unproject(C.cam).sub(C.cam.position).normalize(),k=(-6-C.cam.position.z)/v.z,pt=C.cam.position.clone().add(v.multiplyScalar(k));S.aim.x=K.clamp(pt.x,-1.2,1.2);S.aim.y=K.clamp(pt.y,.6,2.8)}
      if(t==='down'&&!S.fly&&S.n<10){var d=M3.group(S,null,.4,1.6,-.3);var sh=M3.cyl(S,d,.012,.012,.25,0xc9c6c0,0,0,0);sh.rotation.x=Math.PI/2;var fl=M3.box(S,d,.08,.002,.08,RED,0,0,.12);S.darts.push(d);S.fly={m:d,t:0,x:S.rt.position.x,y:S.rt.position.y};S.p.st.jump=.3;K.sfx('shoot')}}});
  function dboard(g){var c=256,R=250;g.fillStyle='#141210';g.fillRect(0,0,512,512);for(var i=0;i<20;i++){var a0=(i-.5)*Math.PI/10-Math.PI/2,a1=a0+Math.PI/10;[[R*.75,i%2?'#f1ece2':'#141210'],[R*.72,i%2?'#3fa040':'#e2361b'],[R*.69,i%2?'#f1ece2':'#141210'],[R*.46,i%2?'#3fa040':'#e2361b'],[R*.43,i%2?'#f1ece2':'#141210']].forEach(function(r){g.beginPath();g.moveTo(c,c);g.arc(c,c,r[0],a0,a1);g.closePath();g.fillStyle=r[1];g.fill()})}
    g.beginPath();g.arc(c,c,R*.09,0,6.283);g.fillStyle='#3fa040';g.fill();g.beginPath();g.arc(c,c,R*.04,0,6.283);g.fillStyle='#e2361b';g.fill();g.fillStyle='#f1ece2';g.font='700 26px monospace';g.textAlign='center';g.textBaseline='middle';for(i=0;i<20;i++){var a=(i)*Math.PI/10-Math.PI/2;g.fillText(String(DS[i]),c+Math.cos(a)*R*.87,c+Math.sin(a)*R*.87)}}
  function dscore(x,y){var r=Math.hypot(x,y)/(.9*250/256),R=250/256*.9;var rr=Math.hypot(x,y)/.9*256/250;if(rr<.04)return 50;if(rr<.09)return 25;if(rr>.75)return 0;var a=Math.atan2(-y,x),k=Math.round((a+Math.PI/2)/(Math.PI/10));k=((k%20)+20)%20;var v=DS[k];if(rr>.69&&rr<=.75)return v*2;if(rr>.43&&rr<=.46)return v*3;return v}

  /* ===== 3D 15. STAND DE TIR ===== */
  PP.mini({id:'m3stand',three:true,intro:'45 secondes au stand de tir de la fête foraine. Touche les canards qui défilent. Les dorés rapportent plus, attention aux cibles rouges (−20).',keys:'Souris pour viser, clic pour tirer',
    init:function(S,C){M3.world(S,{sky:0x2a1e3a,ground:0x5b3b22,near:20,far:50});S.scene.add(new T.AmbientLight(0xffd9a0,.6));M3.box(S,null,10,5,.3,0x6a3a8a,0,2.5,-8.5);M3.box(S,null,10,.6,.8,0xa8723a,0,.3,-1.5);for(var r=0;r<3;r++)M3.box(S,null,10,.15,.4,0x4a3a2a,0,.8+r*1.2,-7.8+r*.3);
      for(var i=0;i<6;i++){var l=new T.PointLight([0xff5050,0xffd050,0x50a0ff][i%3],2.5,9);l.position.set(-4+i*1.6,4.5,-5);S.scene.add(l)}S.p=M3.perso(S,{z:.3,x:-.8});S.p.yaw=0;S.d=[];S.sp=0;S.flash=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,45-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=45){S.end();return}M3.anim(S.p,dt,{});S.sp-=dt;if(S.sp<=0){S.sp=K.rnd(.35,.8);var r=K.ri(0,2),dir=r%2?-1:1,k=Math.random(),kind=k<.12?'or':k<.25?'rouge':'n';var g=M3.group(S,null,-dir*6,1.15+r*1.2,-7.8+r*.3);
        if(kind==='rouge'){var t=M3.cyl(S,g,.35,.35,.06,RED,0,.3,0);t.rotation.x=Math.PI/2;M3.cyl(S,g,.2,.2,.07,WHITE,0,.3,0).rotation.x=Math.PI/2}else{var col=kind==='or'?YEL:K.pick([0xf1ece2,0x3fa9ff,0x3fe09a]);M3.sph(S,g,.28,col,0,.25,0,{seg:12}).scale.set(1.3,.8,1);M3.sph(S,g,.17,col,dir*.3,.5,0,{seg:10});M3.cone(S,g,.07,.18,0xff8a3d,dir*.48,.5,0).rotation.z=-dir*Math.PI/2}
        g.userData={v:dir*(1.6+r*.6+S.t*.03),kind:kind};S.d.push(g)}
      S.d=S.d.filter(function(g){g.position.x+=g.userData.v*dt;if(g.userData.hit){g.rotation.x-=dt*8;if(g.rotation.x<-1.5){S.scene.remove(g);return false}}if(Math.abs(g.position.x)>6.5){S.scene.remove(g);return false}return true});
      M3.cam(C,0,2.2,2.6,0,2,-8,1)},
    mouse:function(S,t,x,y,C){if(t!=='down')return;K.sfx('shoot');S.p.st.jump=.25;var h=M3.pick(C,x,y,S.d.filter(function(g){return !g.userData.hit}));if(!h)return;var g=h.object;while(g.parent&&!g.userData.kind)g=g.parent;if(!g.userData.kind)return;g.userData.hit=true;var k=g.userData.kind;if(k==='rouge'){S.score=Math.max(0,S.score-20);K.sfx('hurt');C.shake(6)}else{S.add(k==='or'?30:10);K.sfx('hit');if(k==='or')C.pop('+30','#e2361b')}}});

  /* ===== 3D 16. CURLING ===== */
  PP.mini({id:'m3curling',three:true,intro:'6 pierres. Vise, règle la force, puis frotte la glace (tape Espace ou clique vite) pour que la pierre aille plus loin. Le centre de la maison vaut 10 points.',keys:'Souris : viser · maintiens clic / <kbd>Espace</kbd> : force, relâche : lancer · puis tape <kbd>Espace</kbd> pour frotter',
    init:function(S,C){M3.world(S,{sky:0xd8eef8,ground:0xe8f4fa,near:30,far:80,groundLight:0xc0d8e8});M3.box(S,null,5,.03,46,0xf4fbff,0,.015,-18,{noShadow:true});[[1.8,BLU],[1.2,WHITE],[.6,RED],[.2,WHITE]].forEach(function(r,i){var m=M3.cyl(S,null,r[0],r[0],.02,r[1],0,.03+i*.002,-36,{noShadow:true,seg:40})});[-2.5,2.5].forEach(function(x){M3.box(S,null,.2,.4,46,0x9a9aa0,x,.2,-18)});
      S.p=M3.perso(S,{z:1.2});S.p.yaw=0;S.n=0;S.stones=[];S.st='aim';S.dir=0;S.pw=0;S.ch=false;S.hold=false;cnew(S)},
    hud:function(S){return '<span>Pierre <b>'+Math.min(6,S.n+1)+' / 6</b></span><span>Score <b>'+S.score+'</b></span><span>'+(S.st==='aim'?'Force '+bar(S.pw,12):S.st==='slide'?'Frotte ! <kbd>Espace</kbd>':'')+'</span>'},
    step:function(S,C,dt){M3.anim(S.p,dt,{});var hold=C.keys.Space||S.hold;
      if(S.st==='aim'){if(hold){S.ch=true;S.pw=Math.min(1,S.pw+dt*.6)}else if(S.ch){var sp=5+S.pw*5;S.cur.userData={vx:Math.sin(S.dir)*sp,vz:-Math.cos(S.dir)*sp,spin:K.rnd(-.4,.4)};S.st='slide';S.sw=0;S.ch=false;K.sfx('ui')}}
      if(S.st==='slide'){var b=S.cur,u=b.userData,s=Math.hypot(u.vx,u.vz);S.sw=Math.max(0,S.sw-dt*2);var fr=.9-S.sw*.55;if(s>.03){var k=Math.max(0,s-fr*dt)/s;u.vx=u.vx*k+u.spin*dt*.3;u.vz*=k;b.position.x+=u.vx*dt;b.position.z+=u.vz*dt;b.rotation.y+=u.spin*dt*3}else{u.vx=u.vz=0}
        
        S.stones.forEach(function(o){if(o===b)return;var dx=o.position.x-b.position.x,dz=o.position.z-b.position.z,d=Math.hypot(dx,dz);if(d<.6&&d>0){var n=[dx/d,dz/d],pv=u.vx*n[0]+u.vz*n[1];if(pv>0){o.userData.vx=(o.userData.vx||0)+n[0]*pv;o.userData.vz=(o.userData.vz||0)+n[1]*pv;u.vx-=n[0]*pv;u.vz-=n[1]*pv;K.sfx('hit')}}});
        S.stones.forEach(function(o){if(o===b)return;var v=o.userData,s2=Math.hypot(v.vx||0,v.vz||0);if(s2>.03){var k2=Math.max(0,s2-.9*dt)/s2;v.vx*=k2;v.vz*=k2;o.position.x+=v.vx*dt;o.position.z+=v.vz*dt}else{v.vx=v.vz=0}});
        if(Math.abs(b.position.x)>2.3||b.position.z<-40){u.vx=u.vz=0;b.visible=false;b.userData.out=true}
        if(S.stones.every(function(o){return Math.hypot(o.userData.vx||0,o.userData.vz||0)<.03})){S.n++;var sc=0;S.stones.forEach(function(o){if(o.userData.out)return;var d=Math.hypot(o.position.x,o.position.z+36);sc+=d<.4?10:d<.9?6:d<1.4?3:d<2?1:0});S.score=sc;if(S.n>=6){S.end('Score de la maison : <b>'+sc+'</b>');return}S.st='aim';S.p.g.position.set(0,0,1.2);cnew(S)}}
      var fz=S.st==='slide'?S.cur.position.z:0;M3.cam(C,0,3.5,fz+5,0,0,fz-6,Math.min(1,dt*3))},
    key:function(S,k,down){if(down&&k==='Space'&&S.st==='slide'){S.sw=Math.min(1,S.sw+.25);K.sfx('tick')}},
    mouse:function(S,t,x,y,C){if(S.st==='slide'){if(t==='down'){S.sw=Math.min(1,S.sw+.25);K.sfx('tick')}return}if(t==='move'||t==='down'){var g=M3.ground(C,x,y,0);if(g)S.dir=K.clamp(Math.atan2(g.x,-(g.z-0)),-.12,.12)}if(t==='down')S.hold=true;if(t==='up')S.hold=false}});
  function cnew(S){var b=M3.group(S,null,0,.12,0);M3.cyl(S,b,.28,.28,.2,0x8a8378,0,0,0,{r:.4,m:.3});M3.box(S,b,.1,.12,.3,S.n%2?RED:YEL,0,.15,0);b.userData={vx:0,vz:0};S.stones.push(b);S.cur=b;S.pw=0}

  /* ===== 3D 17. PLONGEON ===== */
  PP.mini({id:'m3plongeon',three:true,intro:'5 plongeons. Saute, maintiens pour faire des saltos, relâche pour te tendre avant l\'eau. Il faut entrer bien droit, tête la première ! Plus de saltos = plus de points.',keys:'<kbd>Espace</kbd> ou clic pour sauter, puis maintiens pour tourner',
    init:function(S,C){M3.world(S,{sky:0x9fd0ee,ground:0xd8d0c0,near:30,far:80});var w=new T.Mesh(new T.BoxGeometry(14,.1,14),new T.MeshStandardMaterial({color:0x3aa0d8,transparent:true,opacity:.85,roughness:.1}));w.position.set(0,.05,-6);S.scene.add(w);M3.box(S,null,1.2,10,1.2,0xc9c6c0,0,5,1.5);M3.box(S,null,1,.15,3,0x3fa9ff,0,10.05,0);
      S.p=M3.perso(S,{y:10.1,z:.6});S.p.yaw=0;S.n=0;S.st='ready';S.hold=false;S.rot=0},
    hud:function(S){return '<span>Plongeon <b>'+Math.min(5,S.n+1)+' / 5</b></span><span>Score <b>'+S.score+'</b></span><span>Saltos <b>'+(S.rot/6.283).toFixed(1)+'</b></span>'},
    step:function(S,C,dt){var p=S.p,hold=C.keys.Space||S.hold;M3.anim(p,dt,{});
      if(S.st==='air'){S.vy-=9.8*dt;p.g.position.y+=S.vy*dt;p.g.position.z-=1.5*dt;var tuck=hold;S.w+=((tuck?9:1.2)-S.w)*Math.min(1,dt*8);S.rot+=S.w*dt;p.m.rotation.x=-S.rot;p.m.position.y=.9;p.m.children[0]&&0;if(p.P){var kk=tuck?-1.6:0;p.P.legs.forEach(function(l){l.rotation.x=tuck?-1.4:0});p.P.knees.forEach(function(k){k.rotation.x=tuck?1.8:0});M3.arms(p,tuck?-1.2:-3,null,tuck?-1.2:-3,null)}
        if(p.g.position.y<=.1){var a=((S.rot%6.283)+6.283)%6.283,off=Math.abs(a-Math.PI),turns=Math.floor((S.rot+Math.PI*.5)/6.283),q=Math.max(0,1-off/1.2),pts=Math.round(q*(10+turns*15));K.burst&&0;S.add(pts);S.C.pop(q>.85?'Parfait ! +'+pts:q>.4?'+'+pts:'Plat ! +'+pts,q>.85?'#e2361b':null);K.sfx(q>.4?'pickup':'crash');if(q<.4)S.C.shake(8);S.st='splash';S.wt=1.6;p.g.visible=false}}
      if(S.st==='splash'){S.wt-=dt;if(S.wt<=0){S.n++;if(S.n>=5){S.end();return}p.g.visible=true;p.g.position.set(0,10.1,.6);p.m.rotation.x=0;p.m.position.y=0;S.rot=0;S.st='ready'}}
      var y=Math.max(2,p.g.position.y);M3.cam(C,9,y+1,-1,0,y-.5,-1.5,Math.min(1,dt*5))},
    key:function(S,k,down){if(down&&k==='Space')djump(S)},
    mouse:function(S,t){if(t==='down'){S.hold=true;djump(S)}if(t==='up')S.hold=false}});
  function djump(S){if(S.st!=='ready')return;S.st='air';S.vy=5;S.w=1.2;S.rot=0;K.sfx('ui')}

  /* ===== 3D 18. ESCALADE ===== */
  PP.mini({id:'m3escalade',three:true,intro:'60 secondes pour grimper le plus haut possible. Une prise s\'allume à gauche ou à droite : appuie sur le bon côté. Une erreur et tu glisses !',keys:'<kbd>←</kbd> / <kbd>→</kbd> ou clic à gauche / à droite',
    init:function(S,C){M3.world(S,{sky:0x9fd0ee,ground:0x7fb069,near:30,far:90});M3.box(S,null,6,80,1,0x8a8378,0,40,-1.1);S.holds=[];for(var i=0;i<200;i++){var side=K.ri(0,1);var h=M3.sph(S,null,.16,K.pick([RED,YEL,BLU,GRN]),side?.5:-.5,1.2+i*.55,-.55,{seg:8});h.userData={side:side};S.holds.push(h)}
      S.p=M3.perso(S,{z:-.3});S.p.yaw=Math.PI;S.i=0;S.y=0;S.slip=0;S.hl=M3.sph(S,null,.24,WHITE,0,0,-.5,{noShadow:true});S.hl.material=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5})},
    hud:function(S){return '<span>Hauteur <b>'+S.score+' m</b></span><span>Temps <b>'+Math.max(0,60-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=60){S.end('Tu es monté à <b>'+S.score+' m</b>.');return}var p=S.p,h=S.holds[S.i];S.hl.position.copy(h.position);S.hl.position.z=-.48;S.hl.scale.setScalar(1+Math.sin(S.t*10)*.15);
      var ty=Math.max(0,(S.i-1)*.55);S.y+=(ty-S.y)*Math.min(1,dt*10);if(S.slip>0){S.slip-=dt}p.g.position.y=S.y;M3.anim(p,dt,{});var s=Math.sin(S.i*Math.PI/2);M3.arms(p,0,h.userData.side?-2.8:-.4,0,h.userData.side?.4:2.8);
      S.score=Math.round(S.i*.55);M3.cam(C,0,S.y+1.6,5.5,0,S.y+1.4,-1,Math.min(1,dt*5))},
    key:function(S,k,down){if(!down)return;if(k==='ArrowLeft'||k==='KeyA'||k==='KeyQ')eclimb(S,0);if(k==='ArrowRight'||k==='KeyD')eclimb(S,1)},
    mouse:function(S,t,x){if(t==='down')eclimb(S,x<480?0:1)}});
  function eclimb(S,side){if(S.slip>0)return;var h=S.holds[S.i];if(h.userData.side===side){S.i++;K.sfx('tick')}else{S.i=Math.max(0,S.i-3);S.slip=.5;K.sfx('hurt');S.C.shake(5)}}

  /* ===== 3D 19. SLALOM ===== */
  PP.mini({id:'m3slalom',three:true,intro:'Descends la piste à ski et passe entre les portes (rouge et bleue). Une porte ratée = −5 s de bonus. Un sapin = chute ! Le record est le score de la descente.',keys:'<kbd>←</kbd><kbd>→</kbd> ou la souris',
    init:function(S,C){M3.world(S,{sky:0xcfe6f5,ground:0xf4f8fb,near:25,far:70,groundLight:0xd0e0ee});S.p=M3.perso(S,{});S.p.yaw=0;var sk=M3.group(S,S.p.g,0,.05,0);M3.box(S,sk,.12,.04,1.6,RED,-.15,0,0);M3.box(S,sk,.12,.04,1.6,RED,.15,0,0);
      S.g=[];S.tr=[];for(var i=0;i<40;i++){var z=-14-i*12,cx=Math.sin(i*1.3)*5+K.rnd(-2,2),col=i%2?RED:BLU;var a=M3.cyl(S,null,.06,.06,1.4,col,cx-1.6,.7,z),b=M3.cyl(S,null,.06,.06,1.4,col,cx+1.6,.7,z);M3.box(S,null,.6,.4,.02,col,cx-1.3,1.2,z);M3.box(S,null,.6,.4,.02,col,cx+1.3,1.2,z);S.g.push({z:z,x:cx,done:false})}
      for(var j=0;j<120;j++){var tz=-10-j*4,tx=K.pick([-1,1])*K.rnd(4,14);if(S.g.some(function(g){return Math.abs(g.z-tz)<3&&Math.abs(g.x-tx)<2.5}))continue;var t=M3.group(S,null,tx,0,tz);M3.cyl(S,t,.12,.15,.6,0x6a4a2a,0,.3,0);M3.cone(S,t,.9,2,0x2f6a3a,0,1.5,0,{seg:8});M3.cone(S,t,.65,1.4,0x3a7a4a,0,2.3,0,{seg:8});S.tr.push(t)}
      S.x=0;S.vx=0;S.z=0;S.v=8;S.pass=0;S.missed=0;S.mx=null},
    hud:function(S){return '<span>Portes <b>'+S.pass+'</b> · ratées <b>'+S.missed+'</b></span><span>Temps <b>'+S.t.toFixed(1)+' s</b></span><span>Vitesse <b>'+Math.round(S.v*4)+' km/h</b></span>'},
    step:function(S,C,dt){var v=lrk(C);if(v)S.mx=null;if(S.mx!=null)v=K.clamp((S.mx-S.x)/2,-1,1);S.vx+=(v*9-S.vx)*Math.min(1,dt*4);S.x+=S.vx*dt;S.x=K.clamp(S.x,-15,15);S.v=Math.min(22,S.v+dt*1.2-Math.abs(v)*dt*1.5);S.z-=S.v*dt;var p=S.p;p.g.position.set(S.x,0,S.z);p.g.rotation.z=-S.vx*.04;p.yaw=-S.vx*.06;M3.anim(p,dt,{});if(p.P){p.P.knees.forEach(function(k){k.rotation.x=.5});p.P.legs.forEach(function(l){l.rotation.x=-.3})}
      S.g.forEach(function(g){if(!g.done&&S.z<g.z){g.done=true;if(Math.abs(S.x-g.x)<1.6){S.pass++;K.sfx('tick')}else{S.missed++;K.sfx('hurt');S.C.pop('Porte ratée','#e2361b')}}});
      if(S.tr.some(function(t){return Math.abs(t.position.z-S.z)<.6&&Math.abs(t.position.x-S.x)<.8})){K.sfx('crash');C.shake(10);S.end('Chute dans un sapin ! Portes passées : <b>'+S.pass+'</b>',true);return}
      if(S.z<S.g[S.g.length-1].z-5){S.score=Math.max(0,Math.round(S.pass*20-S.missed*25+Math.max(0,120-S.t)*5));S.win('Descente finie en <b>'+S.t.toFixed(1)+' s</b> · portes '+S.pass+'/40 · score <b>'+S.score+'</b>')}
      M3.cam(C,S.x*.7,4,S.z+7,S.x,0,S.z-8,Math.min(1,dt*5));M3.follow(S,S.x,S.z)},
    mouse:function(S,t,x,y,C){if(t==='move'||t==='down'){var g=M3.ground(C,x,y,0);if(g)S.mx=g.x}}});

  /* ===== 3D 20. BOULES DE NEIGE ===== */
  PP.mini({id:'m3neige',three:true,intro:'Bataille de boules de neige contre 3 bots ! Vise et clique pour lancer, déplace-toi pour esquiver. Abrite-toi derrière les murs de neige. 3 vies.',keys:'Flèches / ZQSD pour bouger · souris pour viser, clic pour lancer',
    init:function(S,C){M3.world(S,{sky:0xcfe6f5,ground:0xf4f8fb,near:30,far:70,groundLight:0xd0e0ee});S.walls=[[-3,-2],[3,-2],[0,1],[-4,3],[4,3]].map(function(w){var m=M3.box(S,null,2,1,.6,0xffffff,w[0],.5,w[1],{r:1});return m});
      S.p=M3.perso(S,{z:5});S.bots=[[-5,-8],[0,-9],[5,-8]].map(function(q){var b=M3.perso(S,{random:true,x:q[0],z:q[1]});b.cd=K.rnd(1,2.5);b.hp=2;b.tx=q[0];b.tz=q[1];b.mv=0;return b});S.sb=[];S.life=3;S.cd=0;S.aim=null;S.inv=0},
    hud:function(S){return '<span>Touches <b>'+S.score+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span><span>Bots <b>'+S.bots.filter(function(b){return b.hp>0}).length+'</b></span>'},
    step:function(S,C,dt){var p=S.p,d=M3.dir(C);var nx=K.clamp(p.g.position.x+d[0]*5*dt,-8,8),nz=K.clamp(p.g.position.z+d[1]*5*dt,0,8);if(!S.walls.some(function(w){return Math.abs(w.position.x-nx)<1.3&&Math.abs(w.position.z-nz)<.6})){p.g.position.x=nx;p.g.position.z=nz}if(d[0]||d[1])M3.face(p,d[0],d[1]);M3.anim(p,dt,{walk:!!(d[0]||d[1]),speed:1.3});S.cd-=dt;if(S.inv>0){S.inv-=dt;p.g.visible=Math.floor(S.inv*10)%2===0}else p.g.visible=true;
      var alive=0;S.bots.forEach(function(b){if(b.hp<=0){b.g.rotation.x=Math.min(1.5,b.g.rotation.x+dt*3);M3.anim(b,dt,{});return}alive++;b.mv-=dt;if(b.mv<=0){b.mv=K.rnd(1,2.5);b.tx=K.rnd(-7,7);b.tz=K.rnd(-9,-3)}var dx=b.tx-b.g.position.x,dz=b.tz-b.g.position.z,l=Math.hypot(dx,dz);if(l>.2){b.g.position.x+=dx/l*3*dt;b.g.position.z+=dz/l*3*dt;M3.face(b,dx,dz)}M3.anim(b,dt,{walk:l>.2,speed:1.2});
        b.cd-=dt;if(b.cd<=0){b.cd=Math.max(.9,2.4-S.score*.08)+K.rnd(0,1);var px=p.g.position.x+K.rnd(-1,1),pz=p.g.position.z;throwSB(S,b.g.position.x,b.g.position.z,px,pz,1);M3.face(b,px-b.g.position.x,pz-b.g.position.z);b.st.jump=.4}});
      if(!alive){S.add(10);S.win('Tous les bots sont dans la neige ! Touches : <b>'+S.score+'</b>');return}
      S.sb=S.sb.filter(function(s){var u=s.userData;u.vy-=9.8*dt;s.position.x+=u.vx*dt;s.position.y+=u.vy*dt;s.position.z+=u.vz*dt;if(s.position.y<0)return rm(S,s);
        if(S.walls.some(function(w){return Math.abs(w.position.x-s.position.x)<1.05&&Math.abs(w.position.z-s.position.z)<.35&&s.position.y<1.05})){K.burst&&0;return rm(S,s)}
        if(u.foe&&S.inv<=0&&Math.hypot(s.position.x-p.g.position.x,s.position.z-p.g.position.z)<.5&&s.position.y<1.8){S.life--;S.inv=1.5;K.sfx('hurt');C.shake(6);if(S.life<=0)S.end('Touches : <b>'+S.score+'</b>');return rm(S,s)}
        if(!u.foe)for(var i=0;i<S.bots.length;i++){var b=S.bots[i];if(b.hp>0&&Math.hypot(s.position.x-b.g.position.x,s.position.z-b.g.position.z)<.55&&s.position.y<1.8){b.hp--;S.add(1);K.sfx('hit');b.st.jump=.6;return rm(S,s)}}return true});
      M3.cam(C,p.g.position.x*.4,7,p.g.position.z+8,p.g.position.x*.5,0,p.g.position.z-5,Math.min(1,dt*4))},
    mouse:function(S,t,x,y,C){if(t!=='down'||S.cd>0)return;var g=M3.ground(C,x,y,0);if(!g)return;S.cd=.5;var p=S.p;M3.face(p,g.x-p.g.position.x,g.z-p.g.position.z);p.st.jump=.3;throwSB(S,p.g.position.x,p.g.position.z,g.x,g.z,0)}});
  function throwSB(S,x,z,tx,tz,foe){var s=M3.sph(S,null,.14,0xffffff,x,1.5,z,{seg:8}),d=Math.hypot(tx-x,tz-z),tt=Math.max(.4,d/14);s.userData={vx:(tx-x)/tt,vz:(tz-z)/tt,vy:(.9-1.5)/tt+4.9*tt,foe:foe};S.sb.push(s);K.sfx('ui')}
  function rm(S,s){S.scene.remove(s);return false}
})();

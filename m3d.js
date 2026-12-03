/* Pixel Pause — mini-jeux 3D avec ton perso, lot 4 */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!M3||!T)return;
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,GRN=0x3fe09a,CR=0xf1ece2,INK=0x141210,WOOD=0x8a5a3a,WHITE=0xffffff,PUR=0xa46bff,ORA=0xff8a3d;
  function bar(v,n,lo,hi){n=n||20;var k=Math.round(K.clamp(v,0,1)*n),s='';for(var i=0;i<n;i++){var on=i<k,z=lo!=null&&i>=lo*n&&i<hi*n;s+='<span style="opacity:'+(on?1:.25)+';color:'+(z?'#3fe09a':'inherit')+'">█</span>'}return '<b style="font-family:monospace;letter-spacing:-1px">'+s+'</b>'}
  function lrk(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}

  /* ===== 3D 31. TOUR QUI MONTE ===== */
  function tplat(S,i){var a=i*.9,r=3.2,y=i*1.15,w=Math.max(1.2,2-i*.012),m=M3.box(S,null,w,.3,w,[RED,YEL,BLU,GRN][i%4],Math.cos(a)*r,y,Math.sin(a)*r);m.userData={w:w,i:i,mv:i>8&&Math.random()<.3?K.rnd(.5,1.2):0,a:a,base:a};S.pl.push(m)}
  PP.mini({id:'m3tour',three:true,intro:'Grimpe la tour en sautant de plateforme en plateforme. Certaines bougent ! Ne tombe pas trop bas, la lave monte…',keys:'Flèches / ZQSD : se déplacer · <kbd>Espace</kbd> : sauter',
    init:function(S,C){M3.world(S,{sky:0x2a1e3a,ground:false,near:20,far:60,shadow:10});S.scene.add(new T.AmbientLight(0xffc0a0,.5));M3.cyl(S,null,1.5,1.5,400,0x4a4540,0,200,0,{seg:16});S.pl=[];for(var i=0;i<12;i++)tplat(S,i);S.lava=M3.box(S,null,30,1,30,new T.MeshBasicMaterial({color:0xff5a1a}),0,-3,0);
      var p0=S.pl[0];S.p=M3.perso(S,{x:p0.position.x,y:p0.position.y+.15,z:p0.position.z});S.vy=0;S.on=true;S.ly=-3},
    hud:function(S){return '<span>Étage <b>'+S.score+'</b></span><span>Lave <b>'+Math.max(0,(S.p.g.position.y-S.ly)).toFixed(1)+' m</b> sous toi</span>'},
    step:function(S,C,dt){var p=S.p,g=p.g.position,d=M3.dir(C),ca=Math.atan2(C.cam.position.x-g.x,C.cam.position.z-g.z),fx=Math.sin(ca),fz=Math.cos(ca),mx=d[0]*fz+d[1]*fx,mz=-d[0]*fx+d[1]*fz;
      g.x+=mx*4.5*dt;g.z+=mz*4.5*dt;if(mx||mz)M3.face(p,mx,mz);S.vy-=20*dt;g.y+=S.vy*dt;S.on=false;
      S.pl.forEach(function(m){var u=m.userData;if(u.mv){var na=u.base+Math.sin(S.t*u.mv)*.5,ox=m.position.x,oz=m.position.z;m.position.x=Math.cos(na)*3.2;m.position.z=Math.sin(na)*3.2;m.userData.dx=m.position.x-ox;m.userData.dz=m.position.z-oz}var top=m.position.y+.15;if(S.vy<=0&&g.y<=top+.05&&g.y>=top-.45&&Math.abs(g.x-m.position.x)<u.w/2+.15&&Math.abs(g.z-m.position.z)<u.w/2+.15){g.y=top;S.vy=0;S.on=true;if(u.dx){g.x+=u.dx;g.z+=u.dz}if(u.i>S.score){S.score=u.i;K.sfx('tick')}}});
      if(Math.hypot(g.x,g.z)<1.8){var k=1.8/Math.hypot(g.x,g.z);g.x*=k;g.z*=k}
      while(S.pl.length<S.score+12)tplat(S,S.pl.length);S.ly+=dt*(.25+S.t*.006);S.lava.position.y=S.ly;if(g.y<S.ly+.4){K.sfx('die');S.end('La lave t\'a rattrapé à l\'étage <b>'+S.score+'</b>.');return}
      M3.anim(p,dt,{walk:!!(mx||mz)&&S.on,speed:1.3});var a=Math.atan2(g.z,g.x);M3.cam(C,Math.cos(a)*9,g.y+3.5,Math.sin(a)*9,g.x*.5,g.y+.5,g.z*.5,Math.min(1,dt*3));S.sun&&S.sun.position.set(g.x+5,g.y+12,g.z+5);S.sun&&S.sun.target.position.set(g.x,g.y,g.z)},
    key:function(S,k,down){if(down&&k==='Space'&&S.on){S.vy=8.5;S.on=false;S.p.st.jump=1;K.sfx('ui')}}});

  /* ===== 3D 32. PATINOIRE ===== */
  PP.mini({id:'m3patinoire',three:true,intro:'Sur la glace, ça glisse ! Ramasse les étoiles en 60 secondes. Attention aux bords : un choc fait perdre des étoiles.',keys:'Flèches / ZQSD, ou maintiens le clic dans une direction',
    init:function(S,C){M3.world(S,{sky:0x1d2a3a,ground:0x2a3a4a,near:20,far:60,shadow:12});S.scene.add(new T.AmbientLight(0xbfe0ff,.5));var ice=new T.Mesh(new T.BoxGeometry(18,.1,12),new T.MeshStandardMaterial({color:0xe8f6ff,roughness:.05,metalness:.1}));ice.position.y=.05;ice.receiveShadow=true;S.scene.add(ice);[[0,-6.1,18.4,.2],[0,6.1,18.4,.2],[-9.1,0,.2,12],[9.1,0,.2,12]].forEach(function(w){M3.box(S,null,w[2],.6,w[3],WHITE,w[0],.3,w[1])});
      S.p=M3.perso(S,{y:.1});S.vx=0;S.vz=0;S.stars=[];for(var i=0;i<3;i++)pstar(S);S.drag=null},
    hud:function(S){return '<span>Étoiles <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,60-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=60){S.end('<b>'+S.score+'</b> étoiles.');return}var p=S.p,d=M3.dir(C);if(!(d[0]||d[1])&&S.drag)d=S.drag;S.vx+=d[0]*7*dt;S.vz+=d[1]*7*dt;S.vx*=1-dt*.25;S.vz*=1-dt*.25;var g=p.g.position;g.x+=S.vx*dt;g.z+=S.vz*dt;
      var hitW=false;if(Math.abs(g.x)>8.6){g.x=Math.sign(g.x)*8.6;S.vx=-S.vx*.6;hitW=true}if(Math.abs(g.z)>5.6){g.z=Math.sign(g.z)*5.6;S.vz=-S.vz*.6;hitW=true}if(hitW&&Math.hypot(S.vx,S.vz)>4){S.score=Math.max(0,S.score-1);K.sfx('hurt');C.shake(6)}
      M3.face(p,S.vx,S.vz);M3.anim(p,dt,{walk:!!(d[0]||d[1]),speed:.8});if(p.P)p.P.arms.forEach(function(a,i){a.rotation.z=(i?1:-1)*.9});p.g.rotation.z=-S.vx*.03;
      S.stars=S.stars.filter(function(s){s.rotation.y+=dt*3;if(Math.hypot(s.position.x-g.x,s.position.z-g.z)<.8){S.add(1);K.sfx('pickup');S.scene.remove(s);pstar(S);return false}return true});M3.cam(C,g.x*.4,11,g.z*.4+9,g.x*.5,0,g.z*.5,Math.min(1,dt*4))},
    mouse:function(S,t,x,y,C){if(t==='down'||(t==='move'&&S.drag)){var g=M3.ground(C,x,y,0);if(g){var dx=g.x-S.p.g.position.x,dz=g.z-S.p.g.position.z,l=Math.hypot(dx,dz)||1;S.drag=[dx/l,dz/l]}}if(t==='up')S.drag=null}});
  function pstar(S){var g=M3.group(S,null,K.rnd(-8,8),.7,K.rnd(-5,5));var sh=new T.Shape();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,r=i%2?.15:.35;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}var m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false}),M3.mat(S,YEL,.3,.5));m.position.z=-.05;g.add(m);S.stars.push(g)}

  /* ===== 3D 33. PIÑATA ===== */
  PP.mini({id:'m3pinata',three:true,intro:'La piñata se balance au-dessus de toi. Frappe-la avec ton bâton quand elle passe devant toi ! Chaque bon coup fait tomber des bonbons. 30 secondes.',keys:'<kbd>Espace</kbd> ou clic pour frapper',
    init:function(S,C){M3.world(S,{sky:0xa9d6ef,ground:0x8fbf5a,shadow:10});M3.tree(S,-5,-2,2.4);M3.tree(S,5,-2,2.4);var br=M3.cyl(S,null,.1,.1,10,WOOD,0,4.6,-2);br.rotation.z=Math.PI/2;
      S.pv=M3.group(S,null,0,4.6,-2);S.rope=M3.cyl(S,S.pv,.02,.02,1.6,0xd8c080,0,-.8,0);S.pin=M3.group(S,S.pv,0,-2,0);var b=M3.sph(S,S.pin,.45,PUR,0,0,0,{seg:12});b.scale.set(1.2,1,1);M3.cone(S,S.pin,.12,.5,YEL,.6,.05,0).rotation.z=-Math.PI/2;M3.cone(S,S.pin,.12,.5,ORA,0,.45,0);M3.cone(S,S.pin,.12,.5,GRN,0,-.45,0).rotation.z=Math.PI;M3.sph(S,S.pin,.2,RED,-.55,.15,0,{seg:8});
      S.p=M3.perso(S,{z:.6});S.p.yaw=0;S.stick=M3.group(S,S.p.g,.35,1.1,-.1);M3.cyl(S,S.stick,.04,.04,1.2,WOOD,0,.6,0);S.ang=0;S.sw=0;S.cd=0;S.candy=[];S.hp=12},
    hud:function(S){return '<span>Bonbons <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,30-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=30){S.end('<b>'+S.score+'</b> bonbons.');return}var sp=1.6+S.t*.04;S.ang=Math.sin(S.t*sp)*1.1+Math.sin(S.t*sp*2.7)*.15;S.pv.rotation.z=S.ang;S.pin.rotation.y+=dt;M3.anim(S.p,dt,{});
      if(S.sw>0){S.sw-=dt;S.stick.rotation.x=-1.6*Math.sin((1-S.sw/.25)*Math.PI)}else S.stick.rotation.x=-.2;S.cd-=dt;
      S.candy=S.candy.filter(function(c){var u=c.userData;u.vy-=12*dt;c.position.x+=u.vx*dt;c.position.y+=u.vy*dt;c.position.z+=u.vz*dt;c.rotation.x+=dt*6;if(c.position.y<.1){c.position.y=.1;u.vx*=.8;u.vz*=.8;u.vy=0}return true});
      M3.cam(C,0,2.6,5.5,0,2.2,-2,1)},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))phit(S)},
    mouse:function(S,t){if(t==='down')phit(S)}});
  function phit(S){if(S.cd>0)return;S.cd=.35;S.sw=.25;K.sfx('ui');var x=-Math.sin(S.ang)*2;if(Math.abs(x)<.55){var n=Math.abs(x)<.2?5:3;S.add(n);S.C.pop('+'+n,n>3?'#e2361b':null);K.sfx('hit');S.C.shake(4);for(var i=0;i<n;i++){var c=M3.box(S,null,.12,.12,.12,K.pick([RED,YEL,BLU,GRN,PUR]),x,2.6,-2);c.userData={vx:K.rnd(-2,2),vy:K.rnd(1,4),vz:K.rnd(0,3)};S.candy.push(c)}}}

  /* ===== 3D 34. JONGLES ===== */
  PP.mini({id:'m3jongles',three:true,intro:'Garde le ballon en l\'air avec ton pied ! Place-toi sous le ballon et tape au moment où il arrive au pied. Il part un peu de travers à chaque fois…',keys:'<kbd>←</kbd><kbd>→</kbd> se placer · <kbd>Espace</kbd> ou clic : taper',
    init:function(S,C){M3.world(S,{sky:0x9fd0ee,ground:0x4f9a3a,shadow:10});S.p=M3.perso(S,{});S.p.yaw=-Math.PI/2;S.b={x:0,y:3,vx:0,vy:0};S.ball=M3.sph(S,null,.2,WHITE,0,3,0,{seg:14});S.kick=0},
    hud:function(S){return '<span>Jongles <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var p=S.p,b=S.b,v=lrk(C);p.g.position.x=K.clamp(p.g.position.x+v*4*dt,-5,5);M3.anim(p,dt,{walk:!!v,speed:1.2});if(S.kick>0){S.kick-=dt;if(p.P)p.P.legs[1].rotation.x=-1.2*Math.sin((1-S.kick/.2)*Math.PI)}
      b.vy-=9.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.abs(b.x)>5.5)b.vx=-b.vx;S.ball.position.set(b.x,b.y,0);S.ball.rotation.z-=b.vx*dt*3;if(b.y<.2){K.sfx('lose');S.end('<b>'+S.score+'</b> jongles d\'affilée.')}
      M3.cam(C,0,2.5,8,0,1.6,0,1)},
    key:function(S,k,down){if(down&&(k==='Space'||k==='ArrowUp'))jkick(S)},
    mouse:function(S,t){if(t==='down')jkick(S)}});
  function jkick(S){if(S.kick>0)return;S.kick=.2;var b=S.b,dx=b.x-S.p.g.position.x;if(b.y<1&&b.y>.15&&Math.abs(dx)<.6&&b.vy<0){S.add(1);K.sfx('hit');b.vy=K.rnd(5.5,7);b.vx=dx*2+K.rnd(-1.2,1.2)*(1+S.score*.05)}}

  /* ===== 3D 35. PUNCHING-BALL ===== */
  var PB=[['ArrowUp',0,2.2],['ArrowLeft',-1.1,1.5],['ArrowRight',1.1,1.5],['ArrowDown',0,.8]];
  PP.mini({id:'m3boxe',three:true,intro:'45 secondes. Un coussin s\'allume : frappe-le avec la bonne flèche le plus vite possible. Une erreur te fait perdre ton combo.',keys:'<kbd>↑</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>↓</kbd> (ou ZQSD), ou clic sur le coussin',
    init:function(S,C){M3.world(S,{sky:0x2b2622,ground:0x3a2a1e,near:15,far:40});S.scene.add(new T.AmbientLight(0xffe0c0,.5));M3.box(S,null,4,3.6,.3,0x4a4540,0,1.8,-1.6);S.pads=PB.map(function(b){var m=M3.cyl(S,null,.4,.4,.25,0x8a8378,b[1],b[2],-1.35,{seg:20});m.rotation.x=Math.PI/2;return m});
      S.p=M3.perso(S,{z:.4});S.p.yaw=0;S.cur=-1;S.wt=.6;S.combo=0;S.pt=0;S.punch=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Combo <b>x'+S.combo+'</b></span><span>Temps <b>'+Math.max(0,45-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=45){S.end();return}M3.anim(S.p,dt,{});S.pads.forEach(function(m,i){m.material=M3.mat(S,i===S.cur?RED:0x8a8378,.5);m.scale.setScalar(i===S.cur?1+Math.sin(S.t*20)*.05:1)});
      if(S.cur<0){S.wt-=dt;if(S.wt<=0){S.cur=K.ri(0,3);S.pt=0}}else{S.pt+=dt;if(S.pt>Math.max(.6,1.6-S.t*.02)){S.cur=-1;S.wt=.3;S.combo=0;K.sfx('hurt')}}
      if(S.punch>0){S.punch-=dt;var k=Math.sin((1-S.punch/.18)*Math.PI);M3.arms(S.p,S.ph?-1.6*k-.3:-.3,null,S.ph?-.3:-1.6*k-.3,null)}else M3.arms(S.p,-.9,null,-.9,null);
      M3.cam(C,0,2,3.6,0,1.5,-1.4,1)},
    key:function(S,k,down){if(!down)return;var m={ArrowUp:0,KeyW:0,KeyZ:0,ArrowLeft:1,KeyA:1,KeyQ:1,ArrowRight:2,KeyD:2,ArrowDown:3,KeyS:3}[k];if(m!=null)bpunch(S,m)},
    mouse:function(S,t,x,y,C){if(t!=='down')return;var h=M3.pick(C,x,y,S.pads);if(h)bpunch(S,S.pads.indexOf(h.object))}});
  function bpunch(S,i){S.punch=.18;S.ph=i===1?1:i===2?0:S.ph?0:1;if(S.cur<0)return;if(i===S.cur){S.combo++;var pts=Math.round(10*Math.min(4,1+S.combo/8)+Math.max(0,10-S.pt*10));S.add(pts);K.sfx('hit');S.C.shake(3);S.cur=-1;S.wt=K.rnd(.1,.4)}else{S.combo=0;K.sfx('hurt')}}

  /* ===== 3D 36. DANSE ===== */
  var DA=['←','↑','↓','→'],DK={ArrowLeft:0,KeyA:0,KeyQ:0,ArrowUp:1,KeyW:1,KeyZ:1,ArrowDown:2,KeyS:2,ArrowRight:3,KeyD:3},DP=[[-2.6,.3,-.3,-.3],[-2.9,-.2,-2.9,.2],[.5,0,.5,0],[.3,.3,-2.6,-.3]];
  PP.mini({id:'m3danse',three:true,intro:'Ton perso danse ! Tape les flèches qui arrivent quand elles passent dans le cadre. Plus tu enchaînes, plus le combo monte. 12 erreurs et c\'est fini.',keys:'<kbd>←</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>→</kbd>, ou clic sur la colonne',
    init:function(S,C){M3.world(S,{sky:0x1b0f2a,ground:0x2a1a3a,near:15,far:40,shadow:8});S.scene.add(new T.AmbientLight(0xffffff,.25));S.tiles=[];for(var i=0;i<25;i++){var m=M3.box(S,null,1.2,.1,1.2,new T.MeshStandardMaterial({color:0x444466,emissive:0x000000}),(i%5-2)*1.25,.05,(Math.floor(i/5)-2)*1.25);S.tiles.push(m)}
      S.sp=[0xff4060,0x40a0ff,0xffd040].map(function(c,i){var l=new T.SpotLight(c,30,20,.5,.5);l.position.set(-4+i*4,7,3);l.target.position.set(0,0,0);S.scene.add(l);S.scene.add(l.target);return l});
      S.p=M3.perso(S,{});S.p.yaw=Math.PI;S.n=[];S.next=1;S.miss=0;S.combo=0;S.pose=-1;S.pt=0;S.msg='';S.mt=0;S.bpm=110},
    hud:function(S){var y0=0,cols=DA.map(function(a,i){var row='';return a});var line='';for(var c=0;c<4;c++){var near=S.n.filter(function(n){return n.c===c&&!n.done}).map(function(n){return n.y}).sort(function(a,b){return a-b})[0];var on=near!=null&&near<.25;line+='<span style="display:inline-block;width:34px;text-align:center;font-size:24px;font-weight:700;'+(on?'color:#e2361b':'opacity:'+(near!=null?Math.max(.15,1-near/3):.15))+'">'+DA[c]+'</span>'}
      return '<span>Score <b>'+S.score+'</b></span><span>Combo <b>x'+S.combo+'</b></span><span>'+line+'</span><span>'+(S.mt>0?'<b>'+S.msg+'</b>':'Ratées '+S.miss+' / 12')+'</span>'},
    step:function(S,C,dt){var beat=60/S.bpm;S.bpm=Math.min(170,110+S.t*.8);S.next-=dt;if(S.next<=0){S.next=beat*K.pick([1,1,.5,2]);S.n.push({c:K.ri(0,3),y:3})}
      S.n=S.n.filter(function(n){n.y-=dt*1.6;if(n.y<-.3&&!n.done){S.miss++;S.combo=0;S.msg='Raté';S.mt=.4;if(S.miss>=12)S.end();return false}return !n.done});if(S.mt>0)S.mt-=dt;
      var ph=Math.floor(S.t/beat);S.tiles.forEach(function(t,i){t.material.emissive.setHex(((i+ph)%3===0)?[0x601030,0x103060,0x605010][ph%3]:0x000000)});S.sp.forEach(function(l,i){l.target.position.set(Math.sin(S.t*1.5+i*2)*3,0,Math.cos(S.t*1.2+i)*3)});
      var p=S.p;M3.anim(p,dt,{});p.g.position.y=Math.abs(Math.sin(S.t*Math.PI/beat))*.08;if(S.pt>0){S.pt-=dt;var P=DP[S.pose];M3.arms(p,P[0]*0+0,P[1]*3,0,P[3]*3);if(p.P){p.P.arms[0].rotation.x=0;p.P.arms[1].rotation.x=0;p.P.arms[0].rotation.z=S.pose===0||S.pose===1?-2.6:S.pose===2?-.3:-.6;p.P.arms[1].rotation.z=S.pose===3||S.pose===1?2.6:S.pose===2?.3:.6}p.g.rotation.y=Math.PI+(S.pose===0?.4:S.pose===3?-.4:0)}else p.g.rotation.y=Math.PI+Math.sin(S.t*2)*.15;
      M3.cam(C,0,2.6,6,0,1.3,0,1)},
    key:function(S,k,down){if(!down)return;var c=DK[k];if(c!=null)dhit(S,c)},
    mouse:function(S,t,x){if(t==='down')dhit(S,K.clamp(Math.floor(x/240),0,3))}});
  function dhit(S,c){S.pose=c;S.pt=.35;var best=null;S.n.forEach(function(n){if(n.c===c&&!n.done&&Math.abs(n.y)<.35&&(!best||Math.abs(n.y)<Math.abs(best.y)))best=n});if(!best){S.combo=0;return}best.done=true;S.combo++;var p=Math.abs(best.y)<.12?3:2;S.add(p*10*Math.min(4,1+Math.floor(S.combo/8)));S.msg=p===3?'Parfait !':'Bien';S.mt=.4;K.sfx('hit')}

  /* ===== 3D 37. TAPIS ROULANT ===== */
  PP.mini({id:'m3tapis',three:true,intro:'Tu cours sur un tapis roulant géant. Des caisses arrivent : change de couloir ou saute ! Ça accélère sans arrêt.',keys:'<kbd>←</kbd><kbd>→</kbd> changer de couloir · <kbd>Espace</kbd> / <kbd>↑</kbd> sauter · ou clic gauche / droite / milieu',
    init:function(S,C){M3.world(S,{sky:0x2b2622,ground:0x3a3630,near:20,far:50,shadow:12});S.scene.add(new T.AmbientLight(0xffffff,.3));S.belt=[];for(var i=0;i<16;i++){var m=M3.box(S,null,4.6,.1,1.9,i%2?0x2a2622:0x3a3630,0,.05,-i*2+6,{noShadow:true});S.belt.push(m)}[-2.4,2.4].forEach(function(x){M3.box(S,null,.2,.5,34,YEL,x,.25,-10)});
      S.p=M3.perso(S,{});S.p.yaw=0;S.lane=0;S.x=0;S.y=0;S.vy=0;S.ob=[];S.sp=0;S.v=6},
    hud:function(S){return '<span>Distance <b>'+S.score+' m</b></span><span>Vitesse <b>'+Math.round(S.v*3.6)+' km/h</b></span>'},
    step:function(S,C,dt){S.v=6+S.t*.18;var p=S.p;S.x+=(S.lane*1.5-S.x)*Math.min(1,dt*12);S.vy-=22*dt;S.y=Math.max(0,S.y+S.vy*dt);if(!S.y)S.vy=0;p.g.position.set(S.x,S.y,0);M3.anim(p,dt,{walk:!S.y,speed:.8+S.v/8});
      S.belt.forEach(function(m){m.position.z+=S.v*dt;if(m.position.z>8)m.position.z-=32});S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.45,1.4-S.t*.012);var ln=K.ri(-1,1),low=Math.random()<.35,o=M3.box(S,null,1.3,low?.5:1.4,1,low?RED:WOOD,ln*1.5,low?.25:.7,-24);o.userData={ln:ln,low:low};S.ob.push(o);if(Math.random()<Math.min(.4,S.t/60)){var l2=K.pick([-1,0,1].filter(function(v){return v!==ln})),o2=M3.box(S,null,1.3,1.4,1,WOOD,l2*1.5,.7,-24);o2.userData={ln:l2,low:false};S.ob.push(o2)}}
      S.ob=S.ob.filter(function(o){o.position.z+=S.v*dt;if(Math.abs(o.position.z)<.6&&o.userData.ln===S.lane&&(!o.userData.low||S.y<.55)){K.sfx('crash');C.shake(10);S.end('Distance <b>'+S.score+' m</b>');}if(o.position.z>6){S.scene.remove(o);return false}return true});S.score=Math.floor(S.t*S.v/2);
      M3.cam(C,0,3.2,5,0,.8,-6,1)},
    key:function(S,k,down){if(!down)return;if(k==='ArrowLeft'||k==='KeyA'||k==='KeyQ')S.lane=Math.max(-1,S.lane-1);if(k==='ArrowRight'||k==='KeyD')S.lane=Math.min(1,S.lane+1);if((k==='Space'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ')&&!S.y){S.vy=8;S.p.st.jump=1;K.sfx('ui')}},
    mouse:function(S,t,x){if(t!=='down')return;if(x<320)S.lane=Math.max(-1,S.lane-1);else if(x>640)S.lane=Math.min(1,S.lane+1);else if(!S.y){S.vy=8;S.p.st.jump=1}}});

  /* ===== 3D 38. CAMBRIOLAGE (discrétion) ===== */
  function glevel(S){(S.lvObjs||[]).forEach(function(o){S.scene.remove(o)});S.lvObjs=[];S.gd=[];var n=1+S.lv;for(var i=0;i<n;i++){var z=-2-i*(10/n)-K.rnd(0,1),g=M3.perso(S,{random:true,x:K.rnd(-5,5),z:z});var cone=new T.Mesh(new T.CircleGeometry(4,20,-.45,.9),new T.MeshBasicMaterial({color:0xfff080,transparent:true,opacity:.28,depthWrite:false}));cone.rotation.x=-Math.PI/2;cone.position.y=.03;S.scene.add(cone);g.cone=cone;g.dir=K.pick([-1,1]);g.sp=1.5+S.lv*.3;g.wait=0;S.gd.push(g);S.lvObjs.push(g.g,cone)}
    S.dia=M3.group(S,null,K.rnd(-4,4),1.2,-13);M3.cone(S,S.dia,.3,.5,0x9be8ff,0,0,0,{seg:6,r:.1,m:.6});var ped=M3.box(S,null,.8,1,.8,CR,S.dia.position.x,.5,-13);S.lvObjs.push(S.dia,ped);S.p.g.position.set(0,0,5);S.got=false}
  PP.mini({id:'m3cambriole',three:true,intro:'Vole le diamant au fond du musée et reviens à la sortie sans entrer dans le champ de vision (cônes jaunes) des gardiens. Chaque niveau ajoute un gardien.',keys:'Flèches / ZQSD, ou clic sur le sol',
    init:function(S,C){M3.world(S,{sky:0x141428,ground:0x5a4a6a,near:20,far:50,shadow:12});S.scene.add(new T.AmbientLight(0x8080c0,.4));[[-7,-4,.3,22],[7,-4,.3,22],[0,-15,14.3,.3]].forEach(function(w){M3.box(S,null,w[2],3,w[3],0x3a3050,w[0],1.5,w[1])});M3.box(S,null,3,.05,2,GRN,0,.03,5.5,{noShadow:true});
      S.p=M3.perso(S,{z:5});S.lv=1;glevel(S);S.tgt=null},
    hud:function(S){return '<span>Niveau <b>'+S.lv+'</b></span><span>'+(S.got?'Retourne à la sortie verte !':'Va prendre le diamant')+'</span>'},
    step:function(S,C,dt){var p=S.p,d=M3.dir(C);if(d[0]||d[1])S.tgt=null;else if(S.tgt){var dx=S.tgt.x-p.g.position.x,dz=S.tgt.z-p.g.position.z,l=Math.hypot(dx,dz);if(l>.2)d=[dx/l,dz/l];else S.tgt=null}var g=p.g.position;g.x=K.clamp(g.x+d[0]*3.6*dt,-6.4,6.4);g.z=K.clamp(g.z+d[1]*3.6*dt,-14.4,6);M3.face(p,d[0],d[1]);M3.anim(p,dt,{walk:!!(d[0]||d[1]),speed:.9});
      S.dia.rotation.y+=dt*2;if(!S.got){S.dia.position.y=1.2+Math.sin(S.t*3)*.1;if(Math.hypot(g.x-S.dia.position.x,g.z+13)<1){S.got=true;S.dia.visible=false;K.sfx('pickup');C.pop('Diamant !')}}else if(g.z>4.6&&Math.abs(g.x)<1.5){S.score=S.lv;S.lv++;K.sfx('win');C.pop('Niveau '+S.lv);glevel(S);return}
      S.gd.forEach(function(gd){var q=gd.g.position;if(gd.wait>0){gd.wait-=dt;gd.look=(gd.look||0)+dt*1.5}else{q.x+=gd.dir*gd.sp*dt;if(Math.abs(q.x)>5.5){q.x=Math.sign(q.x)*5.5;gd.dir=-gd.dir;gd.wait=K.rnd(.6,1.4)}}var fa=gd.wait>0?(gd.dir>0?-Math.PI/2:Math.PI/2)+Math.sin(gd.look*2)*.8:(gd.dir>0?-Math.PI/2:Math.PI/2);gd.yaw=fa;M3.anim(gd,dt,{walk:gd.wait<=0,speed:.8});
        var ang=Math.atan2(-Math.sin(fa)*-1,-Math.cos(fa)),fx=-Math.sin(fa),fz=-Math.cos(fa);gd.cone.position.set(q.x,.03,q.z);gd.cone.rotation.z=Math.atan2(fz,fx)*-1;
        var vx=g.x-q.x,vz=g.z-q.z,dist=Math.hypot(vx,vz);if(dist<4&&dist>0&&(vx*fx+vz*fz)/dist>Math.cos(.45)){K.sfx('die');C.shake(8);S.end('Repéré par un gardien ! Niveaux réussis : <b>'+S.score+'</b>.')}});
      M3.cam(C,g.x*.4,12,g.z+8,g.x*.5,0,g.z-2,Math.min(1,dt*4));M3.follow(S,g.x,g.z)},
    mouse:function(S,t,x,y,C){if(t==='down'){var g=M3.ground(C,x,y,0);if(g)S.tgt={x:g.x,z:g.z}}}});

  /* ===== 3D 39. ROCHERS ===== */
  PP.mini({id:'m3rochers',three:true,intro:'Des rochers dévalent la pente vers toi ! Esquive-les à gauche et à droite le plus longtemps possible. Les pièces donnent des points en plus.',keys:'<kbd>←</kbd><kbd>→</kbd> ou la souris',
    init:function(S,C){M3.world(S,{sky:0xd8c0a0,ground:0xb89a70,near:25,far:70,shadow:12});var sl=M3.box(S,null,12,.2,60,0xa88a60,0,-.1,-25,{noShadow:true});for(var i=0;i<10;i++){M3.box(S,null,1.5,K.rnd(2,6),3,0x8a7050,-7,1,-i*6);M3.box(S,null,1.5,K.rnd(2,6),3,0x8a7050,7,1,-i*6-3)}
      S.p=M3.perso(S,{z:3});S.p.yaw=0;S.r=[];S.c=[];S.sp=0;S.mx=null;S.pts=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Tenu <b>'+S.t.toFixed(1)+' s</b></span>'},
    step:function(S,C,dt){var p=S.p,v=lrk(C);if(v)S.mx=null;if(S.mx!=null)v=K.clamp((S.mx-p.g.position.x)*1.5,-1,1);p.g.position.x=K.clamp(p.g.position.x+v*7*dt,-5.3,5.3);M3.face(p,v*.6,-1);M3.anim(p,dt,{walk:Math.abs(v)>.1,speed:1.4});
      S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.28,1-S.t/60);var r=K.rnd(.5,1.2),m=M3.sph(S,null,r,0x6a5a4a,K.rnd(-5,5),r,-40,{seg:8,r:1});m.userData={v:K.rnd(8,13)+S.t*.15,r:r,vx:K.rnd(-1,1)};S.r.push(m);if(Math.random()<.3){var c=M3.coin(S,K.rnd(-5,5),.6,-40);c.userData={v:9};S.c.push(c)}}
      var px=p.g.position.x;S.r=S.r.filter(function(m){var u=m.userData;m.position.z+=u.v*dt;m.position.x=K.clamp(m.position.x+u.vx*dt,-5.5,5.5);m.rotation.x+=u.v*dt/u.r;if(Math.abs(m.position.z-3)<u.r+.2&&Math.abs(m.position.x-px)<u.r+.25){K.sfx('crash');C.shake(10);S.end('Écrasé après <b>'+S.t.toFixed(1)+' s</b> · score <b>'+S.score+'</b>')}if(m.position.z>10){S.scene.remove(m);return false}return true});
      S.c=S.c.filter(function(c){c.position.z+=9*dt;c.rotation.z+=dt*4;if(Math.abs(c.position.z-3)<.6&&Math.abs(c.position.x-px)<.7){S.pts+=20;K.sfx('pickup');S.scene.remove(c);return false}if(c.position.z>10){S.scene.remove(c);return false}return true});
      S.score=Math.floor(S.t*10)+S.pts;M3.cam(C,0,4,9,0,.5,-6,1)},
    mouse:function(S,t,x,y,C){if(t==='move'||t==='down'){var g=M3.ground(C,x,y,0);if(g)S.mx=g.x}}});

  /* ===== 3D 40. PÊCHE AU LAC ===== */
  PP.mini({id:'m3peche',three:true,intro:'Assis sur le ponton, lance ta ligne et attends que le bouchon plonge. Ferre vite ! Puis remonte le poisson en gardant la tension dans la zone verte. 90 secondes.',keys:'<kbd>Espace</kbd> ou clic : lancer / ferrer · maintiens pour mouliner',
    init:function(S,C){M3.world(S,{sky:0xf3c99a,ground:0x7fb069,near:30,far:90,shadow:10});var w=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0x3a8cc4,roughness:.2,metalness:.1}));w.rotation.x=-Math.PI/2;w.position.set(0,.02,-32);S.scene.add(w);M3.box(S,null,2,.2,6,WOOD,0,.4,-1);for(var i=0;i<8;i++)M3.tree(S,-20+i*6,-55,2.5);
      S.p=M3.perso(S,{y:.5,z:-3});S.p.yaw=0;S.rod=M3.group(S,S.p.g,.3,1.2,-.2);var rd=M3.cyl(S,S.rod,.02,.03,2.4,INK,0,1.2,0);S.rod.rotation.x=-.6;S.bob=M3.sph(S,null,.12,RED,0,.1,-10,{seg:8});S.bob.visible=false;S.st='idle';S.ten=.5;S.fish=0;S.hold=false;S.line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0x222222}));S.scene.add(S.line);S.line.visible=false},
    hud:function(S){return '<span>Poissons <b>'+S.fish+'</b> · score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,90-S.t).toFixed(0)+'</b></span><span>'+(S.st==='wait'?'Attends que ça morde…':S.st==='bite'?'<b>FERRE !</b>':S.st==='reel'?'Tension '+bar(S.ten,20,.35,.75)+' · '+Math.round(S.prog*100)+' %':S.st==='idle'?'Lance ta ligne':'')+'</span>'},
    step:function(S,C,dt){if(S.t>=90){S.end('<b>'+S.fish+'</b> poissons pêchés · score <b>'+S.score+'</b>');return}M3.anim(S.p,dt,{});var hold=C.keys.Space||S.hold;
      if(S.st==='cast'){S.ct+=dt/.6;var u=Math.min(1,S.ct);S.bob.position.set(0,.1+Math.sin(u*Math.PI)*3,-3.5-u*S.dist);if(u>=1){S.st='wait';S.wt=K.rnd(1.5,5)}}
      if(S.st==='wait'){S.wt-=dt;S.bob.position.y=.1+Math.sin(S.t*2)*.03;if(S.wt<=0){S.st='bite';S.bt=.7;K.sfx('tick')}}
      if(S.st==='bite'){S.bt-=dt;S.bob.position.y=-.1+Math.sin(S.t*30)*.06;if(S.bt<=0){S.st='idle';S.bob.visible=false;S.line.visible=false;S.C.pop('Il s\'est échappé…')}}
      if(S.st==='reel'){S.pull=Math.sin(S.t*S.fs)*.5+.5;S.ten+=((hold?.9:-.6)+S.pull*S.size*.5-.25)*dt;S.ten=K.clamp(S.ten,0,1);if(S.ten>=.35&&S.ten<=.75)S.prog+=dt*.22/S.size;if(hold){S.bob.position.z=-3.5-S.dist*(1-S.prog)}S.bob.position.x=Math.sin(S.t*2.3)*S.size;
        if(S.ten>=1||S.ten<=0){S.st='idle';S.bob.visible=false;S.line.visible=false;K.sfx('hurt');S.C.pop(S.ten>=1?'Ligne cassée !':'Le poisson s\'est décroché','#e2361b')}if(S.prog>=1){S.st='idle';S.fish++;var pts=Math.round(10*S.size*S.size);S.add(pts);K.sfx('win');S.C.pop('Poisson de '+(S.size*1.2).toFixed(1)+' kg ! +'+pts);S.bob.visible=false;S.line.visible=false}}
      S.rod.rotation.x=S.st==='reel'?-.6-Math.sin(S.t*8)*.15:-.6;if(S.line.visible){var tip=new T.Vector3(0,2.4,0);S.rod.children[0].localToWorld(tip.set(0,1.2,0));S.line.geometry.setFromPoints([tip,S.bob.position.clone()])}
      M3.cam(C,3,3.5,2,0,.5,-9,1)},
    key:function(S,k,down){if(down&&k==='Space')fpress(S)},
    mouse:function(S,t){if(t==='down'){S.hold=true;fpress(S)}if(t==='up')S.hold=false}});
  function fpress(S){if(S.st==='idle'){S.st='cast';S.ct=0;S.dist=K.rnd(5,12);S.bob.visible=true;S.line.visible=true;S.p.st.jump=.3;K.sfx('ui')}else if(S.st==='bite'){S.st='reel';S.ten=.5;S.prog=0;S.size=K.rnd(.8,2.6);S.fs=K.rnd(1.5,3.5);K.sfx('hit')}else if(S.st==='wait'){S.st='idle';S.bob.visible=false;S.line.visible=false}}
})();

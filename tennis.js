/* Pixel Pause — Tennis 3D (v90) : un set contre l'ordi (3 difficultés) ou contre un pote en ligne.
   v90 : on MAINTIENT la frappe pour régler la puissance (jauge au-dessus du joueur, zone rouge = risque de faute),
   animations de frappe (armé, coup droit / revers, service au-dessus de la tête, accompagnement, traînée)
   et de course (genoux, buste penché, bras, position d'attente), terrain et décor 35 % plus grands.
   La direction tenue au moment de lâcher choisit le coup : côté = vers la ligne, avant = plus long, arrière = amorti. */
(function(){
  'use strict';
  var sfx=PP.sfx;
  function lam(c,o){return new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}))}
  function cl(v,a,b){return v<a?a:v>b?b:v}
  function rnd(){return Math.random()-.5}
  /* K : échelle du terrain (dimensions réelles × K). Les durées de vol sont allongées de TK. */
  var K=1.35,TK=1.1,HW0=4.115,HL0=11.885,SL0=6.4;
  var HW=HW0*K,HL=HL0*K,SL=SL0*K,NET=.914,G=9.8,BR=.11,RUN=7*K,SW=.34,CHT=.85,RED=.9;
  var DIF={facile:{sp:4.6*K,miss:.14,out:.12,reach:2.3,aim:2.2,auto:1,name:'Facile'},moyen:{sp:6*K,miss:.06,out:.07,reach:1.95,aim:2.9,auto:0,name:'Moyen'},difficile:{sp:7.4*K,miss:.02,out:.035,reach:1.7,aim:3.4,auto:0,name:'Difficile'}};
  var S=null,CC=null,WORLD=null,MD=false;
  var PTS=['0','15','30','40'];

  function cvTex(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
  /* joueur articulé : bassin > jambes (cuisse + genou), buste (pivote) > tête, bras, raquette */
  function person(shirt,shorts,skin,hair){
    var g=new THREE.Group(),sk=lam(skin),m=function(geo,mat,x,y,z,p){var o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;(p||g).add(o);return o};
    var hip=new THREE.Group();hip.position.y=.9;g.add(hip);
    var legs=[],knees=[];[-1,1].forEach(function(s){var th=new THREE.Group();th.position.set(s*.13,-.02,0);hip.add(th);m(new THREE.CylinderGeometry(.08,.07,.43,8),sk,0,-.21,0,th);
      var kn=new THREE.Group();kn.position.y=-.42;th.add(kn);m(new THREE.CylinderGeometry(.068,.058,.42,8),sk,0,-.21,0,kn);m(new THREE.BoxGeometry(.13,.08,.27),lam(0xf4f4f4),0,-.43,-.05,kn);legs.push(th);knees.push(kn)});
    m(new THREE.CylinderGeometry(.22,.2,.28,10),lam(shorts),0,.02,0,hip);
    var up=new THREE.Group();up.position.y=.08;hip.add(up);
    m(new THREE.CylinderGeometry(.2,.23,.58,10),lam(shirt),0,.34,0,up);
    m(new THREE.SphereGeometry(.15,14,10),sk,0,.8,0,up);m(new THREE.SphereGeometry(.155,14,8,0,Math.PI*2,0,Math.PI/2),lam(hair),0,.82,0,up);m(new THREE.BoxGeometry(.2,.02,.14),lam(hair),0,.84,-.15,up);
    var armL=new THREE.Group();armL.position.set(-.27,.57,0);armL.rotation.order='YXZ';up.add(armL);m(new THREE.CylinderGeometry(.055,.05,.6,8),sk,0,-.3,0,armL);
    var arm=new THREE.Group();arm.position.set(.27,.57,0);arm.rotation.order='YXZ';up.add(arm);m(new THREE.CylinderGeometry(.055,.05,.6,8),sk,0,-.3,0,arm);
    var rk=new THREE.Group();rk.position.set(0,-.62,0);arm.add(rk);m(new THREE.CylinderGeometry(.018,.022,.3,6),lam(0x222222),0,-.15,0,rk);
    var head=m(new THREE.TorusGeometry(.14,.018,6,20),lam(0xe2361b),0,-.44,0,rk);head.scale.y=1.3;var str=new THREE.Mesh(new THREE.CircleGeometry(.13,16),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,side:THREE.DoubleSide}));str.scale.y=1.3;str.position.y=-.44;rk.add(str);
    /* traînée de la frappe : un arc autour de l'épaule */
    var tg=new THREE.Group();tg.position.set(.27,.5,0);up.add(tg);var trail=new THREE.Mesh(new THREE.RingGeometry(.7,1.12,24,1,0,1.7),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));trail.rotation.x=-Math.PI/2;tg.add(trail);
    arm.rotation.z=.35;armL.rotation.z=-.25;
    g.userData={hip:hip,up:up,legs:legs,knees:knees,arm:arm,armL:armL,rk:rk,tg:tg,trail:trail};return g}
  /* jauge de puissance au-dessus de la tête (toujours tournée vers la caméra) */
  function gauge(sc){var g=new THREE.Group(),W=1.1,H=.14,mb=function(c,o){return new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o==null?1:o,depthTest:false,depthWrite:false,toneMapped:false})};
    var bg=new THREE.Mesh(new THREE.PlaneGeometry(W+.08,H+.08),mb(0x141210,.75));g.add(bg);
    var red=new THREE.Mesh(new THREE.PlaneGeometry(W*(1-RED),H),mb(0xe2361b,.35));red.position.x=W/2-W*(1-RED)/2;g.add(red);
    var fg=new THREE.PlaneGeometry(W,H);fg.translate(W/2,0,0);var fill=new THREE.Mesh(fg,mb(0x3fe09a));fill.position.x=-W/2;g.add(fill);
    var tick=new THREE.Mesh(new THREE.PlaneGeometry(.025,H+.1),mb(0xffffff));tick.position.x=-W/2+W*RED;g.add(tick);
    g.children.forEach(function(o,i){o.renderOrder=20+i;o.position.z=i*.001});g.visible=false;sc.add(g);return {g:g,fill:fill}}

  function buildWorld(C){var sc=C.scene;while(sc.children.length)sc.remove(sc.children[0]);
    sc.background=new THREE.Color(0x8fc8ee);sc.fog=new THREE.Fog(0x8fc8ee,80,190);
    sc.add(new THREE.HemisphereLight(0xffffff,0x4a6a4a,.85));var sun=new THREE.DirectionalLight(0xfff3dc,1.2);sun.position.set(-10,28,8);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);var c=sun.shadow.camera;c.left=-19;c.right=19;c.top=24;c.bottom=-24;c.far=80;sc.add(sun);
    /* sol et terrain (dessiné en mesures réelles, puis agrandi de K) */
    var out=new THREE.Mesh(new THREE.PlaneGeometry(80,120),lam(0x3c8f5c));out.rotation.x=-Math.PI/2;out.receiveShadow=true;sc.add(out);
    var tex=cvTex(512,1024,function(g,w,h){var sx=w/16,sz=h/36;g.fillStyle='#3c8f5c';g.fillRect(0,0,w,h);g.fillStyle='#1f5aa3';g.fillRect((8-5.485)*sx,(18-HL0)*sz,10.97*sx,2*HL0*sz);
      g.strokeStyle='#ffffff';g.lineWidth=5;function L(x1,z1,x2,z2){g.beginPath();g.moveTo((x1+8)*sx,(z1+18)*sz);g.lineTo((x2+8)*sx,(z2+18)*sz);g.stroke()}
      [-5.485,-HW0,HW0,5.485].forEach(function(x){L(x,-HL0,x,HL0)});[-HL0,HL0].forEach(function(z){L(-5.485,z,5.485,z)});[-SL0,SL0].forEach(function(z){L(-HW0,z,HW0,z)});L(0,-SL0,0,SL0);L(0,-HL0,0,-HL0+.3);L(0,HL0,0,HL0-.3)});
    var court=new THREE.Mesh(new THREE.PlaneGeometry(16,36),new THREE.MeshLambertMaterial({map:tex}));court.rotation.x=-Math.PI/2;court.scale.set(K,K,1);court.position.y=.005;court.receiveShadow=true;sc.add(court);
    /* filet */
    var NW=12.8*K,NP=6.4*K;
    var nt=cvTex(256,32,function(g,w,h){g.clearRect(0,0,w,h);g.strokeStyle='rgba(20,20,20,.85)';g.lineWidth=1;for(var x=0;x<w;x+=6){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(var y=0;y<h;y+=6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});nt.wrapS=THREE.RepeatWrapping;nt.repeat.x=8;
    var net=new THREE.Mesh(new THREE.PlaneGeometry(NW,NET),new THREE.MeshBasicMaterial({map:nt,transparent:true,side:THREE.DoubleSide}));net.position.y=NET/2;sc.add(net);
    var tape=new THREE.Mesh(new THREE.BoxGeometry(NW,.06,.04),lam(0xffffff));tape.position.y=NET;sc.add(tape);
    [-NP,NP].forEach(function(x){var p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.07,8),lam(0x2b2b2b));p.position.set(x,.535,0);p.castShadow=true;sc.add(p)});
    /* tribunes */
    var crowd=cvTex(512,128,function(g,w,h){g.fillStyle='#3a3f4a';g.fillRect(0,0,w,h);var C2=['#e2361b','#f3c623','#3fa9ff','#f1ece2','#3fe09a','#b565ff','#ff8a3a'];for(var y=8;y<h;y+=16)for(var x=6;x<w;x+=12){g.fillStyle=C2[(Math.random()*C2.length)|0];g.beginPath();g.arc(x+(Math.random()*3),y,4.5,0,7);g.fill();g.fillStyle='#e8b98c';g.beginPath();g.arc(x,y-6,3,0,7);g.fill()}});crowd.wrapS=THREE.RepeatWrapping;crowd.repeat.x=1.35;
    var SX=10*K,SLn=40*K;
    [-1,1].forEach(function(s){for(var k=0;k<4;k++){var b=new THREE.Mesh(new THREE.BoxGeometry(1.2,1,SLn),[lam(0x50586a),lam(0x50586a),lam(0x5a6276),lam(0x5a6276),lam(0x50586a),lam(0x50586a)]);b.position.set(s*(SX+k*1.2),.5+k,0);sc.add(b);
        var cr=new THREE.Mesh(new THREE.PlaneGeometry(SLn,.9),new THREE.MeshLambertMaterial({map:crowd,transparent:true}));cr.rotation.y=-s*Math.PI/2;cr.position.set(s*(SX-.1+k*1.2),1.45+k,0);sc.add(cr)}});
    /* panneaux et chaise d'arbitre */
    var ad=cvTex(1024,64,function(g,w,h){g.fillStyle='#141210';g.fillRect(0,0,w,h);g.font='400 44px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';for(var i=0;i<4;i++){g.fillStyle=i%2?'#f3c623':'#e2361b';g.fillText('PIXEL PAUSE OPEN',128+i*256,h/2+2)}});
    [-1,1].forEach(function(s){var b=new THREE.Mesh(new THREE.PlaneGeometry(16*K,1),new THREE.MeshBasicMaterial({map:ad}));b.position.set(0,.5,s*17.5*K);b.rotation.y=s<0?0:Math.PI;sc.add(b)});
    var ch=new THREE.Group(),ml=lam(0x2b2b2b);[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(function(p){var l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.8,6),ml);l.position.set(p[0],.9,p[1]);ch.add(l)});var seat=new THREE.Mesh(new THREE.BoxGeometry(.8,.1,.8),lam(0x2e6fb3));seat.position.y=1.8;ch.add(seat);var ump=person(0x223355,0x223355,0xe8b98c,0x222222);ump.position.y=1.0;ump.scale.setScalar(.9);ump.rotation.y=-Math.PI/2;ch.add(ump);ch.position.set(NP+1,0,0);sc.add(ch);
    /* arbres au loin */
    for(var k=0;k<44;k++){var a=k/44*Math.PI*2,r=(40+Math.random()*10)*K,t=new THREE.Mesh(new THREE.ConeGeometry(2.4+Math.random(),8+Math.random()*5,7),lam(0x2f6e3a));t.position.set(Math.cos(a)*r,4.5,Math.sin(a)*r*1.3);sc.add(t)}
    /* balle et ombre */
    var ball=new THREE.Mesh(new THREE.SphereGeometry(BR*1.4,14,10),new THREE.MeshPhongMaterial({color:0xd9f24a,emissive:0x2a3300,shininess:30}));ball.castShadow=true;sc.add(ball);
    var sh=new THREE.Mesh(new THREE.CircleGeometry(.16,16),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.012;sc.add(sh);
    var mark=new THREE.Mesh(new THREE.RingGeometry(.22,.3,20),new THREE.MeshBasicMaterial({color:0xf3c623,transparent:true,opacity:.0,depthWrite:false}));mark.rotation.x=-Math.PI/2;mark.position.y=.015;sc.add(mark);
    var me=person(0xe2361b,0xf1ece2,0xe8b98c,0x141210),ai=person(0x2f7fd6,0x141210,0xc68a5a,0xf3c623);sc.add(me);sc.add(ai);ai.rotation.y=Math.PI;
    return {ball:ball,sh:sh,mark:mark,me:me,ai:ai,gMe:gauge(sc),gAi:gauge(sc)}}

  function pl(x,z){return {x:x,z:z,sw:0,swDir:1,run:0,mx:0,mz:0,ch:0,pw:.5,serve:0}}
  function fresh(C){var D=DIF[C.mode]||DIF.moyen;var ai=pl(-1,-HL);ai.tx=0;ai.tz=-HL;ai.react=0;
    S={duo:C.mode==='duel',D:D,pts:[0,0],games:[0,0],server:0,state:'serve',t:0,ball:{x:0,y:1,z:0,vx:0,vy:0,vz:0},last:-1,bounces:0,side:1,netHit:false,me:pl(1,HL+.7),ai:ai,msg:'',serveBall:false,landX:null,ended:false,rally:0,GW:4,fault:0,again:false,svx:1};MD=false;placeServe()}
  function placeServe(){var tot=S.pts[0]+S.pts[1],right=tot%2===0,sv=S.server;S.state='serve';S.t=0;S.last=-1;S.bounces=0;S.netHit=false;S.serveBall=false;S.rally=0;
    if(S.again){S.again=false;S.fault=1}else S.fault=0;
    var sx=right?1.4*K:-1.4*K;/* côté droit vu par chaque serveur */
    if(sv===0){S.me.x=sx;S.me.z=HL+.5;S.ai.x=-sx*1.6;S.ai.z=-HL-.3}else{S.ai.x=-sx;S.ai.z=-HL-.5;S.me.x=sx*1.6;S.me.z=HL+.3}
    S.me.sw=S.ai.sw=0;S.me.serve=S.ai.serve=0;
    var p=sv===0?S.me:S.ai;S.ball.x=p.x+(sv===0?.35:-.35);S.ball.y=1.1;S.ball.z=p.z+(sv===0?-.3:.3);S.ball.vx=S.ball.vy=S.ball.vz=0}
  /* en ligne à deux : J1 = l'hôte (côté proche), J2 = l'invité (côté du fond) */
  function nm(i){if(S.duo){var p=PP.net.players[i];return p?p.name:'J'+(i+1)}return i===0?'toi':'l\'ordi'}
  function scoreText(){var a=S.pts[0],b=S.pts[1];if(a>=3&&b>=3){if(a===b)return 'Égalité';return 'Avantage '+(S.duo?nm(a>b?0:1):(a>b?'toi':'ordi'))}return PTS[Math.min(a,3)]+' – '+PTS[Math.min(b,3)]}
  function point(C,w,why){if(S.state==='point')return;S.state='point';S.t=0;if(S.duo)why=why.replace(/L'ordi n'a pas pu la reprendre/,nm(1)+' n\'a pas pu la reprendre').replace(/Deux rebonds : trop tard/,nm(0)+' : deux rebonds').replace(/L'ordi/g,nm(1));S.msg=why;S.pts[w]++;sfx.play(w===0?'pickup':'hurt');var a=S.pts[0],b=S.pts[1];
    if((a>=4||b>=4)&&Math.abs(a-b)>=2){S.games[w]++;S.pts=[0,0];S.server=1-S.server;var g=S.games;C.pop(S.duo?'JEU '+nm(w).toUpperCase():w===0?'JEU POUR TOI':'JEU ORDI',w===0?'#3fe09a':'#e2361b','46px');
      if((g[w]>=S.GW&&g[w]-g[1-w]>=2)||g[w]>=S.GW+2){S.ended=true;setTimeout(function(){endMatch(C,w)},1300)}}
    else C.pop(S.duo?'Point '+nm(w):w===0?'Point !':'Point ordi',w===0?'#3fe09a':'#e2361b','40px')}
  /* faute de service : 1re faute = deuxième balle, 2e faute = point */
  function serveFault(C){if(S.fault){point(C,1-S.last,'Double faute');return}S.state='point';S.t=0;S.again=true;S.msg='Faute de service : deuxième balle';sfx.play('tick');C.pop('Faute','#f3c623','40px')}
  function endMatch(C,w){C.stop();var g=S.games;if(S.duo||C.mode==='online'){sfx.play('win');C.over(w===0?'J1 gagne !':'J2 gagne !','Set : <b>'+g[0]+' – '+g[1]+'</b>','Revanche');return}if(w===0){C.win();sfx.play('win');var k='w-'+C.mode;PP.store('tennis-'+k,(PP.store('tennis-'+k)|0)+1)}else sfx.play('lose');
    C.over(w===0?'Victoire !':'Défaite…','Set : <b>'+g[0]+' – '+g[1]+'</b> ('+S.D.name+')<br>Victoires en '+S.D.name.toLowerCase()+' : <b>'+(PP.store('tennis-w-'+C.mode)|0)+'</b>','Rejouer')}

  /* tir : vitesse pour que la balle tombe en (tx,tz) après T secondes, en passant le filet */
  function shot(b,tx,tz,T){for(var k=0;k<14;k++){var vx=(tx-b.x)/T,vz=(tz-b.z)/T,vy=(0-b.y+.5*G*T*T)/T,t0=(0-b.z)/vz;if(t0>0&&t0<T){var yn=b.y+vy*t0-.5*G*t0*t0;if(yn<NET+.25){T+=.08;continue}}b.vx=vx;b.vy=vy;b.vz=vz;return}b.vx=(tx-b.x)/T;b.vz=(tz-b.z)/T;b.vy=(0-b.y+.5*G*T*T)/T}
  function predict(sideSign){/* où la balle sera frappable (après le rebond) du côté sideSign */var b={x:S.ball.x,y:S.ball.y,z:S.ball.z,vx:S.ball.vx,vy:S.ball.vy,vz:S.ball.vz},bo=S.bounces,dt=1/60;
    for(var i=0;i<300;i++){b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<BR){b.y=BR;b.vy=-b.vy*.72;b.vx*=.9;b.vz*=.9;bo++}if(bo>=1&&b.z*sideSign>0&&b.vy<0&&b.y<1.2)return b;if(Math.abs(b.z)>HL+4)return b}return b}
  /* coup d'un joueur humain : p = son perso, s = +1 (côté proche, tape vers -z) ou -1 (côté du fond), dir = touches tenues.
     pw (0,15 → 1) : plus c'est fort, plus c'est long et rapide ; au-delà de RED (zone rouge) la balle part souvent dehors. */
  function humanShot(b,p,s,dir){var pw=cl(p.pw||.5,.1,1),over=Math.max(0,pw-RED)/(1-RED),late=cl((b.z-p.z)*s/1.2,0,1),tx,tz,T;
    if(S.serveBall){tx=-S.svx*2.3*K+rnd()*(.7+over*2.6);tz=-s*(SL*(.5+.38*pw)+rnd()*(.5+over*3));T=(1.02-.3*pw)*TK;return shot(b,tx,tz,T)}
    var lat=dir.L?-1:dir.R?1:0;tx=lat?lat*s*3.1*K:cl(-p.x*.4,-2*K,2*K)+rnd()*1.6*K;
    var f=dir.D?.36:.42+.48*pw+(dir.U?.05:0);tz=-s*f*HL;T=(dir.D?1.5:1.5-.62*pw)*TK;
    tx+=rnd()*(.5+late*2.2+pw*.5+over*3.2);tz+=rnd()*(.8+late*1.5+over*4.5);shot(b,tx,tz,T)}
  function hit(C,who){var b=S.ball,D=S.D;S.last=who;S.bounces=0;S.netHit=false;S.rally++;sfx.play('hit');
    if(who===0){var k=C.keys;humanShot(b,S.me,1,{L:k.ArrowLeft||k.KeyA,R:k.ArrowRight||k.KeyD,U:k.ArrowUp||k.KeyW,D:k.ArrowDown||k.KeyS})}
    else if(S.duo){var gi=CC.inp&&CC.inp[1]||{};humanShot(b,S.ai,-1,{L:gi.L,R:gi.R,U:gi.U,D:gi.D})}
    else{var A=D.aim*K,ax=(Math.random()*2-1)*A;if(D.name==='Difficile'&&Math.random()<.6)ax=S.me.x>0?-A:A;var az=(6+Math.random()*4)*K,aT=(1.05+Math.random()*.3-(D.name==='Difficile'?.12:0))*TK;
      if(Math.random()<D.out){if(Math.random()<.5)ax=Math.sign(ax||1)*(HW+.6+Math.random());else az=HL+.8+Math.random()*1.5}
      if(S.serveBall){ax=-S.svx*2.1*K;az=SL*.72;aT=.9*TK}shot(b,ax,az,aT)}
    if(S.state==='serve'){S.state='play'}S.serveBall=false}
  function serve(C,who,pw){var p=who===0?S.me:S.ai;p.pw=pw;p.sw=SW;p.serve=1;p.ch=0;S.svx=p.x>=0?1:-1;S.serveBall=true;S.ball.x=p.x+(who===0?.3:-.3);S.ball.z=p.z+(who===0?-.2:.2);S.ball.y=2.6;hit(C,who);S.serveBall=true;S.state='play'}
  /* frappe tenue : on charge tant que la touche est tenue, on frappe en la lâchant */
  function held(C,who){var k=C.keys;return who===0?!!(k.Space||k.Enter||k.KeyJ||MD):!!k.KeyP}
  function charge(C,who,dt){var p=who===0?S.me:S.ai;
    if(held(C,who)){if(p.ch>0)p.ch=Math.min(1,p.ch+dt/CHT);else if(p.sw<=0&&S.state!=='point')p.ch=.15;return}
    if(p.ch>0){var pw=p.ch;p.ch=0;if(S.state==='serve'&&S.server===who&&S.t>.4){serve(C,who,pw);return}if(p.sw<=0){p.sw=SW;p.pw=pw;p.serve=0;p.swDir=towards(p,S.ball,who===0?1:-1)}}}
  function towards(p,b,sgn){/* coup droit (1) ou revers (-1), vu par le joueur */return ((b.x-p.x)*sgn>=0)?1:-1}

  PP.arcade({id:'tennis',three:true,
    setup:function(C){CC=C;PP.ag.three(C);if(!WORLD){WORLD=buildWorld(C);C.cam.fov=55;C.cam.near=.1;C.cam.far=400;C.cam.updateProjectionMatrix()}fresh(C);this.draw(C,0);
      C.keysText('<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> se déplacer · <b>maintiens</b> <kbd>Espace</kbd> (ou le clic) pour charger la frappe, <b>lâche</b> pour frapper / servir · zone rouge de la jauge = très fort mais risqué · la direction tenue en lâchant : côté = vers la ligne, avant = plus long, arrière = amorti');
      C.over('Tennis · '+S.D.name,'Un set contre l\'ordi : le premier à <b>4 jeux</b> (avec 2 d\'écart) gagne.<br><b>Maintiens</b> Espace pour charger ta frappe (jauge au-dessus de ta tête) et <b>lâche</b> quand la balle arrive. Plus c\'est chargé, plus c\'est long et rapide ; dans la zone rouge, ça part souvent dehors.'+(S.D.auto?'<br>En Facile, ton perso frappe tout seul : tu peux quand même charger pour taper plus fort.':'')+'<br>Victoires : <b>'+(PP.store('tennis-w-'+C.mode)|0)+'</b>','Jouer')},
    start:function(C){fresh(C)},
    duo:{j1:{U:['KeyW','KeyZ','ArrowUp'],D:['KeyS','ArrowDown'],L:['KeyA','KeyQ','ArrowLeft'],R:['KeyD','ArrowRight'],F:['Space']},j2:{F:['KeyP']},sides:['côté proche','côté du fond'],get:function(){return S},set:function(s){S=s}},duoSolo:'moyen',
    mouse:function(C,t){if(C.duo&&!PP.net.isHost)return;if(t==='down'&&C.running)MD=true;else if(t==='up')MD=false},
    step:function(C,dt){var k=C.keys,b=S.ball,me=S.me,ai=S.ai,D=S.D;S.t+=dt;
      /* moi */
      var mx=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),mz=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0);
      if(S.state!=='serve'||S.server!==0){var L=Math.hypot(mx,mz)||1;me.x=cl(me.x+mx/L*RUN*dt,-7*K,7*K);me.z=cl(me.z+mz/L*RUN*dt,1.2,15.5*K);me.mx=mx/L;me.mz=mz/L;me.run=mx||mz?me.run+dt*13:me.run}
      else{me.x=cl(me.x+mx*3*dt,me.x>0?.3:-4*K,me.x>0?4*K:-.3);me.mx=mx*.4;me.mz=0;if(mx)me.run+=dt*8}
      if(me.sw>0)me.sw-=dt;
      charge(C,0,dt);
      var near=function(p){var dx=b.x-p.x,dz=b.z-p.z;return Math.hypot(dx,dz)<D.reach&&b.y<2.6&&b.y>.05};
      if(S.state==='play'&&S.last!==0&&b.z>0&&!(S.serveBall&&S.bounces<1)&&near(me)){if(me.sw>.06||D.auto){if(D.auto&&me.sw<=0){me.pw=me.ch>0?me.ch:.55;me.ch=0;me.sw=SW;me.serve=0}me.swDir=towards(me,b,1);hit(C,0)}}
      if(S.state==='serve'&&S.server===0){S.ball.x=me.x+.3;S.ball.z=me.z-.3;S.ball.y=me.ch>0?1.2+me.ch*1.7:1.1+Math.abs(Math.sin(S.t*3))*.5}
      if(S.duo){/* J2 en ligne */var gi=C.inp&&C.inp[1]||{},gx=(gi.R?1:0)-(gi.L?1:0),gz=(gi.D?1:0)-(gi.U?1:0);
        if(S.state!=='serve'||S.server!==1){var L2=Math.hypot(gx,gz)||1;ai.x=cl(ai.x-gx/L2*RUN*dt,-7*K,7*K);ai.z=cl(ai.z-gz/L2*RUN*dt,-15.5*K,-1.2);ai.mx=-gx/L2;ai.mz=-gz/L2;ai.run=gx||gz?ai.run+dt*13:ai.run}
        else{ai.x=cl(ai.x-gx*3*dt,ai.x>0?.3:-4*K,ai.x>0?4*K:-.3);ai.mx=-gx*.4;ai.mz=0;if(gx)ai.run+=dt*8}
        if(ai.sw>0)ai.sw-=dt;
        charge(C,1,dt);
        if(S.state==='serve'&&S.server===1){S.ball.x=ai.x-.3;S.ball.z=ai.z+.3;S.ball.y=ai.ch>0?1.2+ai.ch*1.7:1.1+Math.abs(Math.sin(S.t*3))*.5}
        if(S.state==='play'&&S.last!==1&&b.z<0&&!(S.serveBall&&S.bounces<1)&&near(ai)&&ai.sw>.06){ai.swDir=towards(ai,b,-1);hit(C,1)}}
      else{
      /* service de l'ordi : il arme puis frappe */
      if(S.state==='serve'&&S.server===1){S.ball.x=ai.x-.3;S.ball.z=ai.z+.3;if(S.t>.5){ai.ch=Math.min(1,(S.t-.5)/.7);S.ball.y=1.2+ai.ch*1.7}else S.ball.y=1.1+Math.abs(Math.sin(S.t*3))*.5;if(S.t>1.25)serve(C,1,.7)}
      /* l'ordi */
      if(S.state==='play'){if(S.last===0){ai.react-=dt;if(ai.react<=0){var p=predict(-1);ai.tx=cl(p.x+(b.x<ai.x?.3:-.3),-7*K,7*K);ai.tz=cl(p.z-.4,-15*K,-1.5);ai.react=.25}}else{ai.tx=0;ai.tz=-HL}}
      else if(S.state==='point'){ai.tx=0;ai.tz=-HL}
      if(S.state!=='serve'){var ddx=ai.tx-ai.x,ddz=ai.tz-ai.z,dl=Math.hypot(ddx,ddz),st=Math.min(dl,D.sp*dt);if(dl>.05){ai.x+=ddx/dl*st;ai.z+=ddz/dl*st;var f=st/(D.sp*dt||1);ai.mx=ddx/dl*f;ai.mz=ddz/dl*f;ai.run+=dt*13*f}else{ai.mx=ai.mz=0}}
      if(ai.sw>0)ai.sw-=dt;
      /* il arme son coup quand la balle approche */
      if(S.state==='play'&&S.last===0&&ai.sw<=0){var dB=Math.hypot(b.x-ai.x,b.z-ai.z);ai.ch=dB<D.reach*3.2?Math.min(1,ai.ch+dt*2.4):0}else if(S.state!=='serve')ai.ch=0;
      if(S.state==='play'&&S.last===0&&b.z<0&&!(S.serveBall&&S.bounces<1)&&near(ai)&&S.bounces<2){if(ai.decided==null)ai.decided=Math.random()>=D.miss;if(ai.decided){ai.sw=SW;ai.serve=0;ai.pw=.45+Math.random()*.4+(D.name==='Difficile'?.1:0);ai.ch=0;ai.swDir=towards(ai,b,-1);hit(C,1)}}
      if(S.last===1)ai.decided=null;}
      /* balle */
      if(S.state==='play'||S.state==='point'){var pz=b.z;b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
        /* filet */
        if(S.state==='play'&&!S.netHit&&((pz>0)!==(b.z>0))&&b.y<NET+BR&&Math.abs(b.x)<6.4*K){S.netHit=true;b.z=pz>0?.12:-.12;b.vz=-b.vz*.15;b.vx*=.3;b.vy=Math.min(b.vy,.5);sfx.play('tick');S.netBy=S.last}
        if(b.y<BR){b.y=BR;if(Math.abs(b.vy)>.6)sfx.play('tick');b.vy=-b.vy*.72;b.vx*=.88;b.vz*=.88;
          if(S.state==='play'){var side=b.z>0?0:1;S.bounces++;
            if(S.netHit){if(S.serveBall)serveFault(C);else point(C,1-S.netBy,S.netBy===0?'Dans le filet':'L\'ordi a mis la balle dans le filet')}
            else if(S.bounces===1){var inX=Math.abs(b.x)<=HW+.03,inZ=Math.abs(b.z)<=HL+.03;S.landX={x:b.x,z:b.z};
              if(side===S.last){point(C,1-S.last,'Faute')}
              else if(S.serveBall&&(Math.abs(b.z)>SL+.05||b.x*S.svx>.05||!inX))serveFault(C);
              else if(!inX||!inZ){point(C,1-S.last,S.last===0?'Out !':'Out ! L\'ordi a tapé dehors')}
              else S.serveBall=false}
            else if(S.bounces>=2){point(C,side===0?1:0,side===0?'Deux rebonds : trop tard':'L\'ordi n\'a pas pu la reprendre')}}}
        if(S.state==='play'&&(Math.abs(b.z)>22*K||Math.abs(b.x)>14*K)){if(S.bounces>=1&&!S.netHit)point(C,S.last,S.last===0?'Imparable !':'Trop tard');else point(C,1-S.last,'Dehors')}}
      if(S.state==='point'&&S.t>1.5&&!S.ended)placeServe();
      C.hud('<span>'+(S.duo?'J1':'Toi')+' <b>'+S.games[0]+'</b> jeux</span><span><b>'+scoreText()+'</b></span><span>'+(S.duo?'J2':'Ordi')+' <b>'+S.games[1]+'</b> jeux</span><span>'+(S.state==='serve'?(S.fault?'2e balle · ':'')+(S.duo?'Service de '+(S.server===0?'J1':'J2')+' (maintiens puis lâche)':S.server===0?'À toi de servir : maintiens Espace puis lâche':'Service ordi'):S.state==='point'?S.msg:'Échange '+S.rally)+'</span>')},
    draw:function(C){if(!S||!WORLD)return;var w=WORLD,b=S.ball,t=performance.now()/1000;
      w.ball.position.set(b.x,b.y,b.z);w.sh.position.set(b.x,.012,b.z);var hs=cl(1-b.y/6,.3,1);w.sh.scale.setScalar(hs);w.sh.material.opacity=.38*hs;
      if(S.landX){w.mark.position.set(S.landX.x,.015,S.landX.z);w.mark.material.opacity=Math.max(0,w.mark.material.opacity-.01)}if(S.landX&&S.landX.fresh!==1){S.landX.fresh=1;w.mark.material.opacity=.9}
      [[w.me,S.me,1,w.gMe,true],[w.ai,S.ai,-1,w.gAi,S.duo]].forEach(function(o){var m=o[0],p=o[1],sg=o[2],ud=m.userData,up=ud.up,arm=ud.arm,armL=ud.armL;
        m.position.set(p.x,0,p.z);
        /* déplacement dans le repère du joueur : lx = vers sa droite, lz = vers l'avant */
        var lx=(p.mx||0)*sg,lz=-(p.mz||0)*sg,mv=Math.min(1,Math.hypot(lx,lz)),r=p.run||0,sr=Math.sin(r);
        var wind=p.ch>0?Math.min(1,p.ch):0,sw=p.sw>0?cl(1-p.sw/SW,0,1):-1,pw=p.pw||.5,isServe=p.serve&&sw>=0,serving=S.state==='serve'&&S.server===(sg>0?0:1);
        var crouch=.12+wind*.22+(sw>=0&&!isServe?.12*Math.sin(sw*Math.PI):0)+(mv<.1&&S.state==='play'?.06:0);
        /* jambes : foulée avec genoux, sinon position d'attente fléchie (petits sautillements) */
        var side=Math.abs(lx)>Math.abs(lz)*1.4&&mv>.1;
        for(var i=0;i<2;i++){var ph=i?-sr:sr,th=ud.legs[i],kn=ud.knees[i];
          if(side){th.rotation.x=crouch;th.rotation.z=(i?1:-1)*(.12+.18*Math.abs(Math.sin(r)));kn.rotation.x=-crouch*1.8-.15*Math.max(0,Math.sin(r+(i?Math.PI:0)))}
          else{th.rotation.z=(i?1:-1)*.04;th.rotation.x=crouch+ph*.75*mv*Math.sign(lz||1);kn.rotation.x=-crouch*1.8-Math.max(0,Math.sin(r+(i?Math.PI:0)+1.2))*.9*mv}}
        ud.hip.position.y=.9-crouch*.28+Math.abs(sr)*.06*mv+(mv<.1&&S.state!=='point'?Math.abs(Math.sin(t*7))*.02:0);
        /* buste : penché dans le sens de la course, se tourne pour armer */
        var lean=-.08-.22*lz*mv-crouch*.4,roll=-.16*lx*mv,twist=0;
        /* bras gauche : balance en courant */
        armL.rotation.set(-sr*.7*mv+.1,0,-.25-.1*mv);
        if(isServe||(serving&&wind>0)){/* service : armé au-dessus de la tête, lancer de balle du bras gauche */
          var e=isServe?1-Math.pow(1-sw,3):0;arm.rotation.set(isServe?-2.3-2.8*e:-.6-1.7*wind,0,.25);armL.rotation.set(isServe?2.7-2.4*e:.4+2.3*wind,0,-.15);
          lean=isServe?-.1-.45*e:.18*wind;twist=isServe?-.5+1.1*e:-.5*wind;ud.hip.position.y+=isServe?Math.sin(sw*Math.PI)*.16:0}
        else{var d=p.swDir||towards(p,b,sg);if(sw<0&&wind>0)d=towards(p,b,sg);
          if(sw>=0){/* frappe : du fond vers l'avant, de bas en haut, puis accompagnement */var e2=1-Math.pow(1-sw,2.4),a0=-1.25-.35*pw;
            arm.rotation.set(0,d*(a0+(2.2+.3*pw-a0)*e2),d*(1.05+.7*e2));twist=d*(-.9*pw+1.7*e2);ud.hip.position.y+=Math.sin(sw*Math.PI)*.1*pw}
          else if(wind>0){/* armé pendant la charge */arm.rotation.set(0,d*(-.4-1.2*wind),d*(.6+.5*wind));twist=d*-.95*wind;if(d<0)armL.rotation.set(.3,.6*wind,.9*wind)}
          else arm.rotation.set(-.25+sr*.5*mv,-.5,.35)}
        up.rotation.set(lean,twist,roll);
        /* traînée */
        var to=sw>=0&&!isServe?(1-sw)*.55*(.35+.65*pw):0;ud.trail.material.opacity=to;if(to>0){var ay=arm.rotation.y;ud.tg.rotation.y=d>0?ay-1.7:ay+Math.PI;ud.tg.position.y=.42+.25*sw}
        /* jauge */
        var gg=o[3],gv=o[4]&&(p.ch>0||(sw>=0&&sw<.6&&!(sg<0&&!S.duo)));gg.g.visible=!!gv;if(gv){var val=p.ch>0?p.ch:pw;gg.g.position.set(p.x,2.45,p.z);gg.g.quaternion.copy(C.cam.quaternion);gg.fill.scale.x=Math.max(.01,val);
          var col=gg.fill.material.color;if(val>RED)col.setHex(Math.sin(t*30)>0?0xe2361b:0xff6a4a);else col.setRGB(.95-.7*val/RED,.78+.1*val/RED,.14+.46*val/RED)}});
      if(C.duo&&!PP.net.isHost){var gx2=S.ai.x*.45;C.cam.position.set(gx2,6.3,S.ai.z-7.6);C.cam.lookAt(gx2*.4,0,1.5)}else{var cx=S.me.x*.45;C.cam.position.set(cx,6.3,S.me.z+7.6);C.cam.lookAt(cx*.4,0,-1.5)}C.R.render(C.scene,C.cam)}});
})();

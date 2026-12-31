/* Pixel Pause — jeux arcade, lot 2 : Bowling 3D, Tir à l'arc 3D, Tanks, Bataille navale (v97 : placement à la main, grille 10 à 16, 2 à 4 joueurs) */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff',GRN='#3fe09a';
  var THREE=PP.D3.T3,D3=PP.D3;
  function lam(c,o){return new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}))}
  function cvTex(w,h,fn,rx,ry){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rx)t.repeat.set(rx,ry);return t}
  /* le perso du joueur dans les jeux 3D (bowling, golf, arc) */
  function persoModel(sc,scale){if(!PP.perso||!PP.perso.build)return null;var md=PP.perso.build(PP.perso.get());md.scale.setScalar(scale||1);sc.add(md);return {m:md,P:md.userData.parts}}
  function pose(P,o){P.legs[0].rotation.x=o.l0||0;P.legs[1].rotation.x=o.l1||0;P.knees[0].rotation.x=o.k0||0;P.knees[1].rotation.x=o.k1||0;P.arms[0].rotation.x=o.a0||0;P.arms[1].rotation.x=o.a1||0;P.arms[0].rotation.z=o.z0||0;P.arms[1].rotation.z=o.z1||0;P.elbows[0].rotation.x=o.e0||0;P.elbows[1].rotation.x=o.e1||0;P.torso.rotation.x=o.tx||0;P.torso.rotation.y=o.ty||0;P.root.position.y=o.ry||0}
  /* jauge de puissance qui monte et descend : on relâche au bon moment */
  function gauge(C){var st=C.cv.parentNode,g=st.querySelector('.ag-gauge');if(!g){g=document.createElement('div');g.className='ag-gauge';g.innerHTML='<i></i><b></b><span>PUISSANCE</span>';st.appendChild(g)}return g}
  function setGauge(C,v,show){var g=gauge(C);g.hidden=!show;if(show){g.querySelector('i').style.height=(v*100)+'%';g.querySelector('i').style.background=v>.85?'#e2361b':v>.55?'#f3c623':'#3fbf6a'}}
  function clearScene(C){while(C.scene.children.length)C.scene.remove(C.scene.children[0])}
  function lights(C,sh){C.scene.add(new THREE.HemisphereLight(0xfff4e6,0x40404a,.85));var s=new THREE.DirectionalLight(0xffffff,1.1);s.position.set(6,14,8);if(sh){s.castShadow=true;s.shadow.mapSize.set(1024,1024);var c=s.shadow.camera;c.left=c.bottom=-sh;c.right=c.top=sh;c.far=80}C.scene.add(s);return s}

  /* ================= BOWLING 3D ================= */
  (function(){
    var S,LANE=1.05,LEN=18,BR=.11,PR=.06,PINS=[];
    (function(){var r=0,sp=.3;for(var row=0;row<4;row++)for(var i=0;i<=row;i++)PINS.push([(i-row/2)*sp,-(LEN-1.2)-row*sp*.87])})();
    var QG=null,QM=null;
    function quille(){if(QG)return;var P=[[0,0],[.026,0],[.03,.006],[.041,.05],[.0545,.09],[.0605,.125],[.058,.165],[.048,.205],[.036,.238],[.0275,.262],[.0245,.283],[.0255,.303],[.0305,.325],[.0335,.345],[.0315,.366],[.022,.382],[.01,.388],[0,.389]],c=new THREE.CatmullRomCurve3(P.map(function(p){return new THREE.Vector3(p[0],p[1],0)})),pts=c.getPoints(46).map(function(v){return new THREE.Vector2(Math.max(0,v.x),v.y)});
      QG=new THREE.LatheGeometry(pts,26);var uv=QG.attributes.uv,po=QG.attributes.position;for(var i=0;i<uv.count;i++)uv.setY(i,po.getY(i)/.389);QG.dispose=function(){};
      QM=new THREE.MeshStandardMaterial({roughness:.18,map:cvTex(64,512,function(g,w,h){g.fillStyle='#fbf8f0';g.fillRect(0,0,w,h);g.fillStyle='#d81f12';g.fillRect(0,h*(1-.735),w,h*.032);g.fillRect(0,h*(1-.665),w,h*.032);g.fillStyle='rgba(120,100,70,.18)';g.fillRect(0,h*.975,w,h*.025)})});QM.map.colorSpace=THREE.SRGBColorSpace;QM.dispose=function(){}}
    function pinMesh(){quille();var m=new THREE.Mesh(QG,QM);m.castShadow=true;return m}
    /* la salle : cinq pistes cirées, murs éclairés, écrans, joueurs aux pistes voisines */
    function salle(C,sc){var std=function(c,r,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o||{}))},lum=function(c){return new THREE.MeshBasicMaterial({color:c,toneMapped:false})},add=function(g,m,x,y,z,o){var e=new THREE.Mesh(g,m);e.position.set(x,y,z);if(!o)e.receiveShadow=true;sc.add(e);return e},B=function(w,h,d){return new THREE.BoxGeometry(w,h,d)},PL=[-4.6,-2.3,0,2.3,4.6],i;
      D3.reflets(C.R,sc,.42);sc.background=new THREE.Color(0x1b1430);C.R.shadowMap.type=THREE.PCFSoftShadowMap;
      sc.add(new THREE.HemisphereLight(0xdfe4ff,0x6a4a5a,1.05));var sun=new THREE.DirectionalLight(0xfff0dc,1.5);sun.position.set(-2.5,7,4);sun.target.position.set(0,0,-3);sun.castShadow=true;var c=sun.shadow.camera;c.left=-4;c.right=4;c.top=7;c.bottom=-7;c.far=24;sun.shadow.mapSize.set(2048,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sc.add(sun);sc.add(sun.target);
      var bois=cvTex(512,1024,function(g,w,h){var n=20;for(var i=0;i<n;i++){for(var y=-((i*137)%256);y<h;y+=256){var v=(i*7+Math.floor(y/256)*5)%5;g.fillStyle=['#dcae72','#d4a366','#e3b981','#cf9c5e','#deb27a'][v];g.fillRect(i*w/n,y,w/n,256);g.strokeStyle='rgba(120,70,30,.16)';for(var k=0;k<5;k++){var x=(i+.12+k*.19)*w/n;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+4,y+80,x-4,y+170,x+1,y+256);g.stroke()}g.fillStyle='rgba(70,36,14,.4)';g.fillRect(i*w/n,y,w/n,1.5)}g.fillStyle='rgba(70,36,14,.32)';g.fillRect(i*w/n,0,1.2,h)}},1,4);bois.colorSpace=THREE.SRGBColorSpace;bois.anisotropy=8;
      var piste=std(0xffffff,.13,{map:bois,envMapIntensity:1.5}),bois2=bois.clone();bois2.repeat.set(9,3);bois2.needsUpdate=true;
      add(B(14,.1,7),std(0xe9d2b4,.3,{map:bois2}),0,-.052,3.45);
      var gou=new THREE.CylinderGeometry(.115,.115,LEN+1,18,1,true,Math.PI/2,Math.PI),gm=std(0x2b2c38,.3,{side:THREE.DoubleSide,metalness:.3}),sep=B(.62,.16,LEN+1),sm=std(0x3a2a5c,.45),led=[0xff3b6b,0x36c5ff,0xffc22e,0x7a5cff];
      PL.forEach(function(x,k){add(B(LANE,.1,LEN+1),piste,x,-.05,-LEN/2-.35);[-1,1].forEach(function(s){var g=add(gou,gm,x+s*(LANE/2+.117),.002,-LEN/2-.35);g.rotation.x=Math.PI/2;g.rotation.y=Math.PI/2*0});
        for(var a=0;a<7;a++){var f=add(new THREE.ConeGeometry(.032,.17,3),lum(0xc8261a),x+(a-3)*.14,.003,-4.4-(3-Math.abs(a-3))*.22,1);f.rotation.x=-Math.PI/2;f.scale.z=.05}for(a=0;a<10;a++){if(a===4||a===5)continue;var d=add(new THREE.CircleGeometry(.017,12),lum(0x4a2a14),x+(a-4.5)*.1,.003,-2.1,1);d.rotation.x=-Math.PI/2}
        add(B(LANE+.24,.012,.05),std(0x18141f,.6),x,.004,-.02)});
      [-3.45,-1.15,1.15,3.45].forEach(function(x,k){add(sep,sm,x,.02,-LEN/2-.35);add(B(.055,.03,LEN+.6),lum(led[k]),x,.112,-LEN/2-.35,1)});
      /* fond : fresque, quilles éclairées */
      var fr=cvTex(2048,300,function(g,w,h){var q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#3b1470');q.addColorStop(.35,'#c01f58');q.addColorStop(.65,'#ff7a2e');q.addColorStop(1,'#3b1470');g.fillStyle=q;g.fillRect(0,0,w,h);for(var i=0;i<26;i++){g.save();g.translate((i*317)%w,(i*131)%h);g.rotate(i*.9);g.fillStyle=i%2?'rgba(255,255,255,.1)':'rgba(255,214,60,.2)';g.beginPath();for(var k=0;k<10;k++){var a=k*Math.PI/5,r=k%2?18+i%4*6:42+i%4*16;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();g.restore()}
        g.textAlign='center';g.textBaseline='middle';g.font='400 210px Anton, Impact';g.lineWidth=22;g.strokeStyle='#1a0d30';g.strokeText('PIXEL BOWL',w/2,h/2+12);g.fillStyle='#fff6df';g.fillText('PIXEL BOWL',w/2,h/2+12)});fr.colorSpace=THREE.SRGBColorSpace;
      add(new THREE.PlaneGeometry(13.6,1.95),new THREE.MeshBasicMaterial({map:fr}),0,1.72,-LEN+.42,1);add(B(13.8,.09,.12),lum(0xffd23a),0,.73,-LEN+.44,1);add(B(13.8,.09,.12),lum(0xffd23a),0,2.72,-LEN+.44,1);
      add(B(14,3.6,.2),std(0x241a3c,.9),0,1.6,-LEN-1.5);add(new THREE.PlaneGeometry(14,.72),lum(0x6a4a9a),0,.37,-LEN-1.39,1);add(B(14,.05,1.6),std(0x14101e,.9),0,-.2,-LEN-1.2);
      PL.forEach(function(x){add(B(1.18,.05,.07),lum(0xfff4d8),x,.66,-LEN+.52,1)});[-3.45,-1.15,1.15,3.45].forEach(function(x){add(B(.6,.74,1.9),std(0x2a1e46,.6),x,.33,-LEN-.5)});
      var sp=new THREE.SpotLight(0xfff2dc,16,7,.62,.6,1);sp.position.set(0,2.5,-LEN+2.6);sp.target.position.set(0,0,-LEN+.7);sc.add(sp);sc.add(sp.target);
      /* murs, plafond */
      [-1,1].forEach(function(s){add(B(.2,3.6,LEN+9),std(0x33265a,.85),s*7,1.6,-LEN/2+2.4);for(i=0;i<7;i++){var z=2.6-i*3.1;add(B(.12,1.9,2.2),std(i%2?0x5a2f86:0x40307a,.75),s*6.86,1.5,z);add(B(.05,.06,2.3),lum(led[(i+(s>0?2:0))%4]),s*6.78,2.55,z,1);add(B(.05,.06,2.3),lum(led[(i+(s>0?2:0))%4]),s*6.78,.45,z,1)}});
      add(B(14,.2,LEN+9),std(0x1f1838,.95),0,3.5,-LEN/2+2.4);for(i=0;i<8;i++){[-3.45,3.45].forEach(function(x){add(B(2.6,.06,.34),lum(0xfff1d6),x,3.36,1.6-i*2.6,1)});add(B(14,.16,.16),std(0x3a2d66,.8),0,3.32,.3-i*2.6)}
      /* écrans de score au-dessus de la ligne */
      S.ecran=document.createElement('canvas');S.ecran.width=512;S.ecran.height=200;S.ecT=new THREE.CanvasTexture(S.ecran);S.ecT.colorSpace=THREE.SRGBColorSpace;
      [-4.6,-2.3,2.3,4.6].forEach(function(x,k){add(B(1.5,.66,.08),std(0x17131f,.4),x,2.72,-4.2);add(new THREE.PlaneGeometry(1.4,.56),lum([0x35205e,0x5e2045,0x1f4a5e,0x5e4a1f][k]),x,2.72,-4.155,1);for(var j=0;j<4;j++)add(new THREE.PlaneGeometry(1.1-j*.16,.05),lum([0xffd23a,0xff6b8a,0x6ad8ff,0xf1ece2][j]),x-j*.08,2.9-j*.12,-4.15,1)});
      add(B(1.7,.78,.08),std(0x17131f,.4),0,2.72,-4.2);add(new THREE.PlaneGeometry(1.6,.625),new THREE.MeshBasicMaterial({map:S.ecT,toneMapped:false}),0,2.72,-4.155,1);
      /* boules de rechange */
      var bg=new THREE.SphereGeometry(BR,22,16),bc=[0xe2361b,0xffc22e,0x36c5ff,0x3fc46a,0xa35cff,0xff7ab0];[-1.15,1.15].forEach(function(x,k){add(B(.46,.42,1.7),std(0x2a1e46,.5),x,.21,1.05);add(B(.5,.05,1.76),std(0xc9ccd6,.25,{metalness:.7}),x,.43,1.05);for(i=0;i<6;i++){var b=add(bg,std(bc[(i+k*3)%6],.08),x+(i%2?.11:-.11),.55,.5+Math.floor(i/2)*.4);b.castShadow=true}});
      /* quilles et joueurs des pistes voisines */
      quille();var im=new THREE.InstancedMesh(QG,QM,40),m4=new THREE.Matrix4(),n=0;PL.forEach(function(x){if(!x)return;PINS.forEach(function(q){m4.makeTranslation(x+q[0],0,q[1]);im.setMatrixAt(n++,m4)})});im.frustumCulled=false;sc.add(im);
      var R=D3.des(7);[[-2.55,.5,.12],[-4.5,1.1,-.1],[4.7,.7,.1],[2.62,.3,-.15]].forEach(function(q,i){if(!PP.perso||!PP.perso.random)return;var md=PP.perso.build(PP.perso.random(R));md.scale.setScalar(.62);md.position.set(q[0],0,q[1]);md.rotation.y=q[2];sc.add(md);S.gens.push({m:md,P:md.userData.parts,t:i*1.7,x:q[0],z:q[1]})})}
    function ecran(){var g=S.ecran.getContext('2d'),w=512,h=200;g.fillStyle='#17102c';g.fillRect(0,0,w,h);S.players.forEach(function(p,i){var sc=score(p.rolls),y=S.players.length>1?i*100:40;g.textBaseline='middle';g.textAlign='left';g.font='400 40px Anton, Impact';g.fillStyle=i===S.cur?'#ffd23a':'#b9aee0';g.fillText(p.n.toUpperCase(),16,y+28);g.textAlign='right';g.fillStyle='#fff';g.fillText(sc.tot,496,y+28);for(var f=0;f<10;f++){g.fillStyle=sc.fr[f]!=null?'#ff5a6e':'#3a2a66';g.fillRect(16+f*48.2,y+54,44,34);if(sc.fr[f]!=null){g.fillStyle='#fff';g.textAlign='center';g.font='600 22px "IBM Plex Mono",monospace';g.fillText(sc.fr[f],38+f*48.2,y+72);g.font='400 40px Anton, Impact'}}});S.ecT.needsUpdate=true}
    function rackPins(){S.pins.forEach(function(p){if(p.m)C0.scene.remove(p.m)});S.pins=PINS.map(function(q){var m=pinMesh();m.position.set(q[0],0,q[1]);C0.scene.add(m);return {x:q[0],z:q[1],vx:0,vz:0,m:m,down:false,tilt:0,ax:0,az:0,up:true}})}
    var C0;
    function score(rolls){var s=0,i=0,fr=[];for(var f=0;f<10;f++){if(rolls[i]==null)break;if(rolls[i]===10){if(rolls[i+2]==null){fr.push(null);break}s+=10+rolls[i+1]+rolls[i+2];i++}else{if(rolls[i+1]==null){fr.push(null);break}if(rolls[i]+rolls[i+1]===10){if(rolls[i+2]==null){fr.push(null);break}s+=10+rolls[i+2]}else s+=rolls[i]+rolls[i+1];i+=2}fr.push(s)}return {fr:fr,tot:s}}
    function frameOf(rolls){var i=0,f=0;while(f<9&&i<rolls.length){if(rolls[i]===10){i++}else{if(i+1>=rolls.length)return {f:f,b:1};i+=2}f++}if(f<9)return {f:f,b:0};var t=rolls.slice(i);return {f:9,b:t.length,t:t}}
    function gameDone(rolls){var fo=frameOf(rolls);if(fo.f<9)return false;var t=fo.t;if(t.length<2)return false;if(t.length===2)return t[0]+t[1]<10;return true}
    function newRoll(C){S.ball={x:0,z:-.3,vx:0,vz:0,rolling:false,spin:0};S.phase='aim';S.power=0;S.pdir=1;S.aim=0;S.t=0;S.mx=null;S.thr=0;S.mesh.position.set(0,BR,-.3);if(S.pz){S.pz.m.position.set(.16,0,.35);S.pz.m.rotation.y=0}}
    function pl(){return S.players[S.cur]}
    function knocked(){return S.pins.filter(function(p){return p.up&&p.down}).length}
    function finishRoll(C){var n=S.pins.filter(function(p){return p.up&&p.down}).length;var P=pl(),fo=frameOf(P.rolls),first=fo.b===0||(fo.f===9&&(fo.t.length===0||(fo.t.length===1&&fo.t[0]===10)||(fo.t.length===2&&fo.t[0]+fo.t[1]===10)));
      P.rolls.push(n);ecran();S.msg=n===10&&first?'STRIKE !':(!first&&S.standing-n===0?'SPARE !':n+' quille'+(n>1?'s':''));C.pop(S.msg,n===10&&first?'#e2361b':(S.msg==='SPARE !'?'#3fa9ff':'#f1ece2'),S.msg.length>8?'52px':null);if(n===10&&first)C.shake(10);sfx.play(n>=S.standing&&n?'win':'hit');
      S.pins.forEach(function(p){if(p.down){p.up=false;C.scene.remove(p.m)}});S.standing=S.pins.filter(function(p){return p.up}).length;
      var fo2=frameOf(P.rolls),newFrame=fo2.b===0&&!(fo2.f===9&&fo2.t.length);var tenthReset=fo2.f===9&&fo2.t.length&&(fo2.t[fo2.t.length-1]===10||(fo2.t.length===2&&fo2.t[0]+fo2.t[1]===10&&fo2.t[0]!==10));
      setTimeout(function(){
        if(gameDone(P.rolls)||newFrame){if(S.players.every(function(p){return gameDone(p.rolls)}))return end(C);if(gameDone(P.rolls)||newFrame){S.cur=(S.cur+1)%S.players.length;while(gameDone(pl().rolls))S.cur=(S.cur+1)%S.players.length}rackPins();S.standing=10}
        else if(tenthReset||S.standing===0){rackPins();S.standing=10}
        S.msg='';newRoll(C)},1500)}
    function end(C){C.stop();var sc=S.players.map(function(p){return score(p.rolls).tot});var best=Math.max.apply(null,sc),nb=C.best('pts',S.mode==='solo'?sc[0]:best);if(S.mode==='solo'&&sc[0]>=150)C.win();
      C.over('Partie terminée',S.players.map(function(p,i){return p.n+' : <b>'+sc[i]+'</b>'}).join(' · ')+(nb?'<br>Nouveau record !':''),'Rejouer')}
    PP.arcade({id:'bowl',three:true,
      setup:function(C){C0=C;ag.three(C,0x1a1412);clearScene(C);var sc=C.scene;S={mode:C.mode,pins:[],gens:[],players:C.mode==='duel'?[{n:'J1',rolls:[]},{n:'J2',rolls:[]}]:[{n:'Toi',rolls:[]}],cur:0,standing:10,msg:''};salle(C,sc);ecran();
        var bt=cvTex(256,128,function(g,w,h){var q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#1c39d8');q.addColorStop(.5,'#5a22c8');q.addColorStop(1,'#1c39d8');g.fillStyle=q;g.fillRect(0,0,w,h);for(var i=0;i<26;i++){g.strokeStyle=i%2?'rgba(120,200,255,.5)':'rgba(255,120,220,.35)';g.lineWidth=1+i%4*2;var y=(i*37)%h,x=(i*61)%w;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+40,y-34,x+60,y+40,x+110,y+6);g.stroke()}g.fillStyle='#08060f';[[60,40],[76,40],[68,58]].forEach(function(p){g.beginPath();g.ellipse(p[0],p[1],5,6,0,0,7);g.fill()})});bt.colorSpace=THREE.SRGBColorSpace;
        S.mesh=new THREE.Mesh(new THREE.SphereGeometry(BR,30,22),new THREE.MeshStandardMaterial({map:bt,roughness:.06,envMapIntensity:1.6}));S.mesh.castShadow=true;sc.add(S.mesh);
        S.arrow=new THREE.Mesh(new THREE.ConeGeometry(.05,.3,8),new THREE.MeshBasicMaterial({color:0xf3c623}));S.arrow.rotation.x=-Math.PI/2;sc.add(S.arrow);
        S.pz=persoModel(sc,.62);rackPins();newRoll(C);C.cam.position.set(0,1.1,1.6);C.cam.lookAt(0,0,-8);
        C.keysText('Souris ou <kbd>←</kbd><kbd>→</kbd> : place-toi · maintiens clic ou <kbd>Espace</kbd> : la jauge monte et descend, relâche au bon moment · la flèche jaune donne la direction');
        C.over('Bowling 3D','10 frames, 2 boules par frame. Strike et spare comptent comme au vrai bowling.'+(C.mode==='duel'?' Chacun son tour, J1 puis J2.':'')+'<br>Record : <b>'+C.best('pts')+'</b>','Jouer')},
      start:function(C){if(S.players.some(function(p){return p.rolls.length})){this.setup(C);C.hide()}},
      mouse:function(C,t,x){if(!C.running)return;S.mx=(x/960-.5);if(t==='down'&&S.phase==='aim'){S.phase='charge';S.power=0}if(t==='up'&&S.phase==='charge')throwB(C)},
      key:function(C,k,d){if(!C.running)return;if(k==='Space'){if(d&&S.phase==='aim'){S.phase='charge';S.power=0}else if(!d&&S.phase==='charge')throwB(C)}},
      step:function(C,dt){var B=S.ball;S.t+=dt;S.tg=(S.tg||0)+dt;S.gens.forEach(function(g){var t=S.tg+g.t,u=(t%9)/9,j=u>.7&&u<.85;pose(g.P,{a0:j?2.6+Math.sin(t*12)*.25:.12+Math.sin(t*1.3)*.06,a1:j?2.6-Math.sin(t*12)*.25:.5+Math.sin(t*1.1)*.1,e1:j?0:.9,z0:j?-.3:-.08,z1:j?.3:.05,ty:Math.sin(t*.7)*.12,ry:j?Math.abs(Math.sin(t*8))*.05:0});g.P.head.rotation.y=Math.sin(t*.5)*.5});
        if(S.phase==='aim'||S.phase==='charge'){if(S.mx!=null)B.x+=((S.mx*1.3)-B.x)*Math.min(1,dt*10);if(C.keys.ArrowLeft)B.x-=dt*.6;if(C.keys.ArrowRight)B.x+=dt*.6;B.x=Math.max(-LANE/2+BR,Math.min(LANE/2-BR,B.x));S.aim=Math.sin(S.t*1.6)*.09;
          if(S.phase==='charge'){S.power+=dt*1.25*S.pdir;if(S.power>=1){S.power=1;S.pdir=-1}if(S.power<=0){S.power=0;S.pdir=1}}S.arrow.visible=true;S.arrow.position.set(B.x+Math.sin(S.aim)*.6,.02,B.z-.6);S.arrow.rotation.z=-S.aim;
          if(S.pz){S.pz.m.position.set(B.x+.16,0,.35);pose(S.pz.P,{a1:S.phase==='charge'?.5:.15,e1:-.2,k0:.15,k1:.15,ry:-.01});S.pz.m.updateMatrixWorld(true);var hp=new THREE.Vector3();S.pz.P.hands[1].getWorldPosition(hp);S.mesh.position.set(hp.x,Math.max(BR,hp.y-.05),hp.z)}else S.mesh.position.set(B.x,BR,B.z)}
        else S.arrow.visible=false;
        setGauge(C,S.power,S.phase==='charge');
        /* élan du perso : 3 pas, bras en arrière puis en avant, la boule part au bon moment */
        if(S.phase==='throw'){S.thr+=dt;var u=S.thr/.75,pz=S.pz,P2=pz.P,st=Math.min(1,u);pz.m.position.z=.35-st*.55;var sw=u<.45?u/.45*1.5:1.5-(u-.45)/.3*2.4;
          pose(P2,{a1:-sw,e1:.1,a0:sw*.4,l0:-Math.sin(u*Math.PI*2)*.5,l1:Math.sin(u*Math.PI*2)*.5,k0:.3+(u>.6?.5:0),k1:.2,tx:u>.5?.35:0,ry:u>.6?-.06:0});
          pz.m.updateMatrixWorld(true);var hp2=new THREE.Vector3();P2.hands[1].getWorldPosition(hp2);S.mesh.position.set(hp2.x,Math.max(BR,hp2.y-.05),hp2.z);
          if(u>=1){B.x=Math.max(-LANE/2+BR,Math.min(LANE/2-BR,hp2.x));B.z=hp2.z;var sp=4+S.power*7;B.vx=Math.sin(S.aim)*sp;B.vz=-Math.cos(S.aim)*sp;B.spin=(Math.random()-.5)*.25;S.phase='roll';S.t=0;sfx.play('hit')}}
        if(S.phase==='roll'){var n=4;for(var s=0;s<n;s++){var h=dt/n;B.x+=B.vx*h;B.z+=B.vz*h;B.vx+=B.spin*h;
            if(Math.abs(B.x)>LANE/2&&!B.gutter){B.gutter=true;B.vx=0;B.x=Math.sign(B.x)*(LANE/2+.1)}
            S.pins.forEach(function(p){if(!p.up)return;var dx=p.x-B.x,dz=p.z-B.z,d=Math.hypot(dx,dz);if(d<BR+PR&&!B.gutter){var nx=dx/d,nz=dz/d,rv=(B.vx-p.vx)*nx+(B.vz-p.vz)*nz;if(rv>0){var j=2*rv/(1/7+1/1.5);p.vx+=j/1.5*nx;p.vz+=j/1.5*nz;B.vx-=j/7*nx;B.vz-=j/7*nz;p.down=true;sfx.play('hit')}p.x=B.x+nx*(BR+PR)}});
            for(var i=0;i<S.pins.length;i++){var a=S.pins[i];if(!a.up)continue;a.x+=a.vx*h;a.z+=a.vz*h;for(var k=i+1;k<S.pins.length;k++){var b=S.pins[k];if(!b.up)continue;var ex=b.x-a.x,ez=b.z-a.z,e=Math.hypot(ex,ez);if(e<PR*2&&e>0){var nx2=ex/e,nz2=ez/e,rv2=(a.vx-b.vx)*nx2+(a.vz-b.vz)*nz2;if(rv2>0){a.vx-=rv2*nx2*.9;a.vz-=rv2*nz2*.9;b.vx+=rv2*nx2*.9;b.vz+=rv2*nz2*.9;if(Math.abs(rv2)>.3){a.down=b.down=true}}var push=(PR*2-e)/2;a.x-=nx2*push;a.z-=nz2*push;b.x+=nx2*push;b.z+=nz2*push}}
              if(Math.abs(a.x)>LANE/2+.05)a.down=true}}
          S.pins.forEach(function(p){if(!p.up)return;p.vx*=Math.pow(.25,dt);p.vz*=Math.pow(.25,dt);if(p.down){p.tilt=Math.min(Math.PI/2,p.tilt+dt*6);if(!p.ax&&!p.az){var l=Math.hypot(p.vx,p.vz)||1;p.ax=p.vz/l;p.az=-p.vx/l;if(!p.vx&&!p.vz){p.ax=1}}}p.m.position.set(p.x,p.tilt?.03:0,p.z);p.m.rotation.set(p.ax*p.tilt,0,p.az*p.tilt)});
          S.mesh.position.set(B.x,B.gutter?BR-.08:BR,B.z);S.mesh.rotation.x-=B.vz*dt/BR;
          if(B.z<-LEN-1.2||(S.t>9)){S.phase='settle';S.t=0}}
        if(S.phase==='settle'){S.pins.forEach(function(p){if(!p.up)return;p.vx*=Math.pow(.1,dt);p.vz*=Math.pow(.1,dt);p.x+=p.vx*dt;p.z+=p.vz*dt;if(p.down)p.tilt=Math.min(Math.PI/2,p.tilt+dt*6);p.m.position.set(p.x,p.tilt?.03:0,p.z);p.m.rotation.set((p.ax||1)*p.tilt,0,(p.az||0)*p.tilt)});if(S.t>1.2){S.phase='wait';finishRoll(C)}}
        if(S.phase==='throw')S.aim=S.aimLock;var cz=S.phase==='roll'?Math.max(-LEN+3,B.z+1.6):S.phase==='settle'||S.phase==='wait'?-LEN+3:3.0;var pre=S.phase==='aim'||S.phase==='charge'||S.phase==='throw';C.cam.position.x+=((pre?-.42:0)-C.cam.position.x)*Math.min(1,dt*3);C.cam.position.z+=(cz-C.cam.position.z)*Math.min(1,dt*3);C.cam.position.y+=((S.phase==='aim'||S.phase==='charge'||S.phase==='throw'?1.9:.8)-C.cam.position.y)*Math.min(1,dt*3);C.cam.lookAt(0,pre?.15:0,C.cam.position.z-9);
        var P=pl(),sc=score(P.rolls),fo=frameOf(P.rolls);
        C.hud('<span>'+P.n+'</span><span>Frame <b>'+Math.min(10,fo.f+1)+'</b></span><span>Score <b>'+sc.tot+'</b></span>'+(S.players.length>1?'<span>'+S.players.map(function(p){return p.n+' '+score(p.rolls).tot}).join(' · ')+'</span>':'')+(S.phase==='charge'?'<span>Puissance <b>'+Math.round(S.power*100)+' %</b></span>':'')+(S.msg?'<span style="background:#e2361b;color:#fff">'+S.msg+'</span>':''))},
      draw:function(C){C.R.render(C.scene,C.cam)}});
    function throwB(C){if(!S.pz){var B=S.ball,sp=4+S.power*7;B.vx=Math.sin(S.aim)*sp;B.vz=-Math.cos(S.aim)*sp;B.spin=(Math.random()-.5)*.25;S.phase='roll';S.t=0;sfx.play('ui');return}S.phase='throw';S.thr=0;S.aimLock=S.aim;sfx.play('ui')}
  })();

  /* Mini-golf 3D : refait en monde ouvert dans golf3d.js (grand parc, 9 parcours, boutique de clubs) */
  /* Tir à l'arc 3D : refait dans arch3d.js (village, stands, caméra qui suit la flèche) */
  /* Tanks : refait dans tanks.js */
  /* La Bataille navale a son propre fichier : navale.js */
})();

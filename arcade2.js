/* Pixel Pause — jeux arcade, lot 2 : Bowling 3D, Tir à l'arc 3D, Tanks, Bataille navale (v97 : placement à la main, grille 10 à 16, 2 à 4 joueurs) */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff',GRN='#3fe09a';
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
    function pinMesh(){var pts=[[0,0],[.028,0],[.045,.06],[.06,.13],[.055,.2],[.03,.27],[.025,.29],[.032,.32],[.034,.35],[.02,.38],[0,.385]].map(function(p){return new THREE.Vector2(p[0],p[1])});
      var tex=cvTex(64,128,function(g,w,h){g.fillStyle='#fbf8f2';g.fillRect(0,0,w,h);g.fillStyle=RED;g.fillRect(0,h*.22,w,h*.05);g.fillRect(0,h*.3,w,h*.05)});var m=new THREE.Mesh(new THREE.LatheGeometry(pts,16),new THREE.MeshLambertMaterial({map:tex}));m.castShadow=true;return m}
    function rackPins(){S.pins.forEach(function(p){if(p.m)C0.scene.remove(p.m)});S.pins=PINS.map(function(q){var m=pinMesh();m.position.set(q[0],0,q[1]);C0.scene.add(m);return {x:q[0],z:q[1],vx:0,vz:0,m:m,down:false,tilt:0,ax:0,az:0,up:true}})}
    var C0;
    function score(rolls){var s=0,i=0,fr=[];for(var f=0;f<10;f++){if(rolls[i]==null)break;if(rolls[i]===10){if(rolls[i+2]==null){fr.push(null);break}s+=10+rolls[i+1]+rolls[i+2];i++}else{if(rolls[i+1]==null){fr.push(null);break}if(rolls[i]+rolls[i+1]===10){if(rolls[i+2]==null){fr.push(null);break}s+=10+rolls[i+2]}else s+=rolls[i]+rolls[i+1];i+=2}fr.push(s)}return {fr:fr,tot:s}}
    function frameOf(rolls){var i=0,f=0;while(f<9&&i<rolls.length){if(rolls[i]===10){i++}else{if(i+1>=rolls.length)return {f:f,b:1};i+=2}f++}if(f<9)return {f:f,b:0};var t=rolls.slice(i);return {f:9,b:t.length,t:t}}
    function gameDone(rolls){var fo=frameOf(rolls);if(fo.f<9)return false;var t=fo.t;if(t.length<2)return false;if(t.length===2)return t[0]+t[1]<10;return true}
    function newRoll(C){S.ball={x:0,z:-.3,vx:0,vz:0,rolling:false,spin:0};S.phase='aim';S.power=0;S.pdir=1;S.aim=0;S.t=0;S.mx=null;S.thr=0;S.mesh.position.set(0,BR,-.3);if(S.pz){S.pz.m.position.set(.16,0,.35);S.pz.m.rotation.y=0}}
    function pl(){return S.players[S.cur]}
    function knocked(){return S.pins.filter(function(p){return p.up&&p.down}).length}
    function finishRoll(C){var n=S.pins.filter(function(p){return p.up&&p.down}).length;var P=pl(),fo=frameOf(P.rolls),first=fo.b===0||(fo.f===9&&(fo.t.length===0||(fo.t.length===1&&fo.t[0]===10)||(fo.t.length===2&&fo.t[0]+fo.t[1]===10)));
      P.rolls.push(n);S.msg=n===10&&first?'STRIKE !':(!first&&S.standing-n===0?'SPARE !':n+' quille'+(n>1?'s':''));C.pop(S.msg,n===10&&first?'#e2361b':(S.msg==='SPARE !'?'#3fa9ff':'#f1ece2'),S.msg.length>8?'52px':null);if(n===10&&first)C.shake(10);sfx.play(n>=S.standing&&n?'win':'hit');
      S.pins.forEach(function(p){if(p.down){p.up=false;C.scene.remove(p.m)}});S.standing=S.pins.filter(function(p){return p.up}).length;
      var fo2=frameOf(P.rolls),newFrame=fo2.b===0&&!(fo2.f===9&&fo2.t.length);var tenthReset=fo2.f===9&&fo2.t.length&&(fo2.t[fo2.t.length-1]===10||(fo2.t.length===2&&fo2.t[0]+fo2.t[1]===10&&fo2.t[0]!==10));
      setTimeout(function(){
        if(gameDone(P.rolls)||newFrame){if(S.players.every(function(p){return gameDone(p.rolls)}))return end(C);if(gameDone(P.rolls)||newFrame){S.cur=(S.cur+1)%S.players.length;while(gameDone(pl().rolls))S.cur=(S.cur+1)%S.players.length}rackPins();S.standing=10}
        else if(tenthReset||S.standing===0){rackPins();S.standing=10}
        S.msg='';newRoll(C)},1500)}
    function end(C){C.stop();var sc=S.players.map(function(p){return score(p.rolls).tot});var best=Math.max.apply(null,sc),nb=C.best('pts',S.mode==='solo'?sc[0]:best);if(S.mode==='solo'&&sc[0]>=150)C.win();
      C.over('Partie terminée',S.players.map(function(p,i){return p.n+' : <b>'+sc[i]+'</b>'}).join(' · ')+(nb?'<br>Nouveau record !':''),'Rejouer')}
    PP.arcade({id:'bowl',three:true,
      setup:function(C){C0=C;ag.three(C,0x1a1412);clearScene(C);lights(C,4);var sc=C.scene;S={mode:C.mode,pins:[],players:C.mode==='duel'?[{n:'J1',rolls:[]},{n:'J2',rolls:[]}]:[{n:'Toi',rolls:[]}],cur:0,standing:10,msg:''};
        var wood=cvTex(128,512,function(g,w,h){for(var i=0;i<16;i++){g.fillStyle=['#d9b27a','#cfa56c','#e0bb86'][i%3];g.fillRect(i*8,0,8,h)}g.fillStyle='rgba(0,0,0,.08)';for(var y=0;y<h;y+=64)g.fillRect(0,y,w,1)},1,6);
        var lane=new THREE.Mesh(new THREE.BoxGeometry(LANE,.1,LEN+2),new THREE.MeshLambertMaterial({map:wood}));lane.position.set(0,-.05,-LEN/2);lane.receiveShadow=true;sc.add(lane);
        [-1,1].forEach(function(s){var gu=new THREE.Mesh(new THREE.BoxGeometry(.24,.06,LEN+2),lam(0x2a2a30));gu.position.set(s*(LANE/2+.12),-.08,-LEN/2);sc.add(gu);var wall=new THREE.Mesh(new THREE.BoxGeometry(.1,.4,LEN+3),lam(0x3a3240));wall.position.set(s*(LANE/2+.3),.1,-LEN/2);sc.add(wall)});
        for(var a=0;a<7;a++){var ar=new THREE.Mesh(new THREE.ConeGeometry(.04,.12,3),lam(RED));ar.rotation.x=-Math.PI/2;ar.position.set((a-3)*.13,.005,-4.5);ar.rotation.z=0;sc.add(ar)}
        var back=new THREE.Mesh(new THREE.BoxGeometry(4,2,.2),lam(0x141210));back.position.set(0,.6,-LEN-1.4);sc.add(back);var pit=new THREE.Mesh(new THREE.BoxGeometry(2.4,.05,1.6),lam(0x0a0a0a));pit.position.set(0,-.2,-LEN-.6);sc.add(pit);
        var sign=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.6),new THREE.MeshBasicMaterial({map:cvTex(512,96,function(g,w,h){g.fillStyle=INK;g.fillRect(0,0,w,h);g.font='400 64px Anton, Impact';g.fillStyle=RED;g.textAlign='center';g.textBaseline='middle';g.fillText('PIXEL BOWL',w/2,h/2+4)})}));sign.position.set(0,1.4,-LEN-1.28);sc.add(sign);
        /* salle : pistes voisines, néons, rampe de retour des boules, spot sur les quilles */
        [-1,1].forEach(function(s2){var l2=lane.clone();l2.position.x=s2*2.3;sc.add(l2);for(var q=0;q<10;q++){var pm=pinMesh();pm.position.set(s2*2.3+PINS[q][0],0,PINS[q][1]);sc.add(pm)}var rr=new THREE.Mesh(new THREE.BoxGeometry(.35,.3,LEN),lam(0x2a2430));rr.position.set(s2*1.15,.05,-LEN/2);sc.add(rr)});
        var neonC=[0xe2361b,0x3fa9ff];[-1,1].forEach(function(s3,i){var ne=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,LEN+2),new THREE.MeshBasicMaterial({color:neonC[i]}));ne.position.set(s3*(LANE/2+.36),.32,-LEN/2);sc.add(ne)});
        var spot=new THREE.SpotLight(0xfff2d8,2.2,12,.55,.5);spot.position.set(0,3,-LEN+1.5);spot.target.position.set(0,0,-LEN-.4);spot.castShadow=true;sc.add(spot);sc.add(spot.target);
        for(var cl=0;cl<6;cl++){var lmp=new THREE.Mesh(new THREE.BoxGeometry(3,.05,.25),new THREE.MeshBasicMaterial({color:0xfff6e0}));lmp.position.set(0,2.6,-cl*3.3);sc.add(lmp)}
        var floor=new THREE.Mesh(new THREE.PlaneGeometry(12,LEN+8),lam(0x2a1e2e));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.12,-LEN/2);sc.add(floor);
        S.mesh=new THREE.Mesh(new THREE.SphereGeometry(BR,24,18),new THREE.MeshStandardMaterial({color:0x2a4fd0,roughness:.25,metalness:.1}));S.mesh.castShadow=true;sc.add(S.mesh);
        S.arrow=new THREE.Mesh(new THREE.ConeGeometry(.05,.3,8),new THREE.MeshBasicMaterial({color:0xf3c623}));S.arrow.rotation.x=-Math.PI/2;sc.add(S.arrow);
        S.pz=persoModel(sc,.62);rackPins();newRoll(C);C.cam.position.set(0,1.1,1.6);C.cam.lookAt(0,0,-8);
        C.keysText('Souris ou <kbd>←</kbd><kbd>→</kbd> : place-toi · maintiens clic ou <kbd>Espace</kbd> : la jauge monte et descend, relâche au bon moment · la flèche jaune donne la direction');
        C.over('Bowling 3D','10 frames, 2 boules par frame. Strike et spare comptent comme au vrai bowling.'+(C.mode==='duel'?' Chacun son tour, J1 puis J2.':'')+'<br>Record : <b>'+C.best('pts')+'</b>','Jouer')},
      start:function(C){if(S.players.some(function(p){return p.rolls.length})){this.setup(C);C.hide()}},
      mouse:function(C,t,x){if(!C.running)return;S.mx=(x/960-.5);if(t==='down'&&S.phase==='aim'){S.phase='charge';S.power=0}if(t==='up'&&S.phase==='charge')throwB(C)},
      key:function(C,k,d){if(!C.running)return;if(k==='Space'){if(d&&S.phase==='aim'){S.phase='charge';S.power=0}else if(!d&&S.phase==='charge')throwB(C)}},
      step:function(C,dt){var B=S.ball;S.t+=dt;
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

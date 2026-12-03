/* Pixel Pause — jeux arcade, lot 2 : Bowling 3D, Mini-golf 3D, Tir à l'arc 3D, Tanks, Bataille navale (v97 : placement à la main, grille 10 à 16, 2 à 4 joueurs) */
(function(){
  'use strict';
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

  /* ================= MINI-GOLF 3D ================= */
  (function(){
    var S,BR=.12,HR=.2;
    /* trous : murs (x0,z0,x1,z1 en boîtes), départ, trou, par, obstacles */
    var HOLES=[
      {w:[[-2,-8,2,-7.8],[-2,1.8,2,2],[-2.2,-8,-2,2],[2,-8,2.2,2]],s:[0,1],h:[0,-6.5],par:2},
      {w:[[-2,-9,2,-8.8],[-2,1.8,2,2],[-2.2,-9,-2,2],[2,-9,2.2,2],[-2,-4.1,1,-3.9]],s:[-1,1],h:[-1,-7.5],par:3},
      {w:[[-4,-8,4,-7.8],[-4,1.8,4,2],[-4.2,-8,-4,2],[4,-8,4.2,2],[-1,-3,1,-2.8],[-.1,-6,.1,-3]],s:[0,1],h:[0,-6.5],par:3,b:[[-2,-5,.6],[2,-5,.6]]},
      {w:[[-3,-9,3,-8.8],[-3,1.8,3,2],[-3.2,-9,-3,2],[3,-9,3.2,2]],s:[0,1],h:[0,-7.5],par:3,mill:[0,-4]},
      {w:[[-3,-8,3,-7.8],[-3,1.8,3,2],[-3.2,-8,-3,2],[3,-8,3.2,2],[-3,-2.1,1.5,-1.9],[-1.5,-5.1,3,-4.9]],s:[-2,1],h:[2,-6.8],par:4},
      {w:[[-3,-9,3,-8.8],[-3,1.8,3,2],[-3.2,-9,-3,2],[3,-9,3.2,2]],s:[0,1],h:[0,-7.6],par:3,b:[[-1.2,-3,.5],[1.2,-3,.5],[0,-5.2,.6],[-1.8,-6.5,.4],[1.8,-6.5,.4]]},
      /* v42 : 3 nouveaux trous. sd = bac à sable (la balle freine fort), wt = eau (plouf : +1 coup, on rejoue d'où on a tapé) */
      {w:[[-3,-9,3,-8.8],[-3,1.8,3,2],[-3.2,-9,-3,2],[3,-9,3.2,2],[-3,-3.1,-.6,-2.9],[.6,-3.1,3,-2.9]],s:[0,1],h:[0,-7.6],par:3,sd:[[-2.2,-6.6,2.2,-4.4]]},
      {w:[[-3.5,-9,3.5,-8.8],[-3.5,1.8,3.5,2],[-3.7,-9,-3.5,2],[3.5,-9,3.7,2]],s:[-2.4,1],h:[2.4,-7.6],par:3,wt:[[-1.4,-5.6,3.5,-2.6]],b:[[-2.3,-6.9,.45]]},
      {w:[[-3.5,-10,3.5,-9.8],[-3.5,1.8,3.5,2],[-3.7,-10,-3.5,2],[3.5,-10,3.7,2]],s:[0,1],h:[0,-8.8],par:4,mill:[0,-2.5],b:[[-2,-5.2,.5],[0,-5.2,.5],[2,-6.6,.5],[0,-7.4,.4]],sd:[[-3.5,-7.9,-1.2,-6.3]],wt:[[1.4,-4.6,3.5,-3.4]]}];
    function inRect(l,x,z){for(var i=0;i<l.length;i++){var r=l[i];if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])return true}return false}
    function scoreName(st,par){var d=st-par;return st===1?'TROU EN UN !':d<=-2?'EAGLE !':d===-1?'BIRDIE !':d===0?'PAR':d===1?'BOGEY':st+' coups'}
    function build(C){clearScene(C);lights(C,8);var sc=C.scene,H=HOLES[S.hole];sc.background=new THREE.Color(0x9ed0ee);
      var grass=cvTex(128,128,function(g,w,h){g.fillStyle='#4fa043';g.fillRect(0,0,w,h);for(var i=0;i<26;i++){g.fillStyle=i%2?'#54a748':'#4a9a3f';g.fillRect(0,i*5,w,5)}},6,6);
      var ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),lam(0x6aa84f));ground.rotation.x=-Math.PI/2;ground.position.y=-.05;sc.add(ground);
      var mn=[1e9,1e9],mx=[-1e9,-1e9];H.w.forEach(function(w){mn[0]=Math.min(mn[0],w[0]);mn[1]=Math.min(mn[1],w[1]);mx[0]=Math.max(mx[0],w[2]);mx[1]=Math.max(mx[1],w[3])});
      var felt=new THREE.Mesh(new THREE.PlaneGeometry(mx[0]-mn[0],mx[1]-mn[1]),new THREE.MeshLambertMaterial({map:grass}));felt.rotation.x=-Math.PI/2;felt.position.set((mn[0]+mx[0])/2,0,(mn[1]+mx[1])/2);felt.receiveShadow=true;sc.add(felt);
      var wm=lam(0xc9763a),wt=lam(0xe8c08a);S.walls=H.w.map(function(w){var bx=new THREE.Mesh(new THREE.BoxGeometry(w[2]-w[0],.25,w[3]-w[1]),wm);bx.position.set((w[0]+w[2])/2,.12,(w[1]+w[3])/2);bx.castShadow=true;bx.receiveShadow=true;sc.add(bx);var tp=new THREE.Mesh(new THREE.BoxGeometry(w[2]-w[0]+.02,.04,w[3]-w[1]+.02),wt);tp.position.set(bx.position.x,.26,bx.position.z);sc.add(tp);return w});
      S.bumps=(H.b||[]).map(function(b,i){var m=new THREE.Mesh(new THREE.CylinderGeometry(b[2],b[2],.3,24),lam(i%2?0xe2361b:0x3fa9ff));m.position.set(b[0],.15,b[1]);m.castShadow=true;sc.add(m);return [b[0],b[1],b[2],m,b[0],i%2]});
      var hole=new THREE.Mesh(new THREE.CircleGeometry(HR,24),new THREE.MeshBasicMaterial({color:0x111111}));hole.rotation.x=-Math.PI/2;hole.position.set(H.h[0],.005,H.h[1]);sc.add(hole);
      var pole=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1.2,6),lam(0xffffff));pole.position.set(H.h[0],.6,H.h[1]);sc.add(pole);var flag=new THREE.Mesh(new THREE.PlaneGeometry(.4,.26),new THREE.MeshLambertMaterial({color:0xe2361b,side:THREE.DoubleSide}));flag.position.set(H.h[0]+.2,1.05,H.h[1]);sc.add(flag);S.flag=flag;
      S.mill=null;if(H.mill){var g=new THREE.Group();g.position.set(H.mill[0],0,H.mill[1]);var tw=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,1.6,8),lam(0xf1ece2));tw.position.y=.8;g.add(tw);var roof=new THREE.Mesh(new THREE.ConeGeometry(.6,.6,8),lam(0xe2361b));roof.position.y=1.9;g.add(roof);var bl=new THREE.Group();bl.position.set(0,1.2,.5);g.add(bl);for(var i=0;i<4;i++){var b=new THREE.Mesh(new THREE.BoxGeometry(.2,1.4,.04),lam(0x8a5a30));b.position.y=.7;var pv=new THREE.Group();pv.rotation.z=i*Math.PI/2;pv.add(b);bl.add(pv)}sc.add(g);S.mill={g:g,bl:bl,x:H.mill[0],z:H.mill[1],a:0}}
      /* décor autour du parcours : arbres, rochers, fleurs, barrière */
      var rnd=function(a,b){return a+Math.random()*(b-a)};for(var t=0;t<40;t++){var ang=Math.random()*6.283,rad=rnd(8,22),tx=Math.cos(ang)*rad+(mn[0]+mx[0])/2,tz=Math.sin(ang)*rad+(mn[1]+mx[1])/2;if(tx>mn[0]-1&&tx<mx[0]+1&&tz>mn[1]-1&&tz<mx[1]+1)continue;var tr=new THREE.Group(),tk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,1,6),lam(0x6b4a2a));tk.position.y=.5;tr.add(tk);var fo=new THREE.Mesh(Math.random()<.5?new THREE.ConeGeometry(.8,2,7):new THREE.IcosahedronGeometry(.9,0),lam([0x2f7a3a,0x3f8f3a,0x4f9a44][t%3],{flatShading:true}));fo.position.y=1.7;tr.add(fo);tr.position.set(tx,0,tz);tr.scale.setScalar(rnd(.8,1.5));tr.traverse(function(o){if(o.isMesh)o.castShadow=true});sc.add(tr)}
      for(var f2=0;f2<60;f2++){var fl2=new THREE.Mesh(new THREE.SphereGeometry(.06,5,4),lam([0xe2361b,0xf3c623,0xffffff,0xb072e0][f2%4]));var fa=Math.random()*6.283,fr=rnd(5,9);fl2.position.set(Math.cos(fa)*fr+(mn[0]+mx[0])/2,.06,Math.sin(fa)*fr+(mn[1]+mx[1])/2);sc.add(fl2)}
      S.sand=H.sd||[];S.water=H.wt||[];
      S.sand.forEach(function(r){var m=new THREE.Mesh(new THREE.PlaneGeometry(r[2]-r[0],r[3]-r[1]),lam(0xe6d29a));m.rotation.x=-Math.PI/2;m.position.set((r[0]+r[2])/2,.006,(r[1]+r[3])/2);m.receiveShadow=true;sc.add(m);var ed=new THREE.Mesh(new THREE.PlaneGeometry(r[2]-r[0]+.16,r[3]-r[1]+.16),lam(0xc9b074));ed.rotation.x=-Math.PI/2;ed.position.set(m.position.x,.004,m.position.z);sc.add(ed)});
      S.waterM=S.water.map(function(r){var m=new THREE.Mesh(new THREE.PlaneGeometry(r[2]-r[0],r[3]-r[1]),new THREE.MeshLambertMaterial({color:0x3a8cff,transparent:true,opacity:.85,emissive:0x0a2a55}));m.rotation.x=-Math.PI/2;m.position.set((r[0]+r[2])/2,.008,(r[1]+r[3])/2);sc.add(m);var ed=new THREE.Mesh(new THREE.PlaneGeometry(r[2]-r[0]+.18,r[3]-r[1]+.18),lam(0x8a8e96));ed.rotation.x=-Math.PI/2;ed.position.set(m.position.x,.005,m.position.z);sc.add(ed);return m});
      /* trajectoire prévue : des points qui montrent où la balle va partir et rebondir */
      S.dots=[];for(var dq=0;dq<16;dq++){var dm=new THREE.Mesh(new THREE.SphereGeometry(.05*(1-dq*.03),8,6),new THREE.MeshBasicMaterial({color:0xffffff}));dm.visible=false;sc.add(dm);S.dots.push(dm)}
      S.mesh=new THREE.Mesh(new THREE.SphereGeometry(BR,20,14),lam(0xffffff));S.mesh.castShadow=true;sc.add(S.mesh);
      S.aimL=new THREE.Mesh(new THREE.BoxGeometry(.04,.02,1),new THREE.MeshBasicMaterial({color:0xf3c623}));sc.add(S.aimL);
      S.players.forEach(function(p){p.x=H.s[0]+(S.players.length>1?(p.i-(S.players.length-1)/2)*.35:0);p.z=H.s[1];p.vx=p.vz=0;p.in=false;p.st=0});S.cur=0;S.drag=null;S.swing=null;
      /* ton perso avec son putter, à côté de la balle */
      S.pz=persoModel(sc,.5);if(S.pz){var club=new THREE.Group(),sh2=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.0,6),lam(0x9a9aa0));sh2.position.y=-.5;club.add(sh2);var gr2=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.22,8),lam(0x141210));gr2.position.y=-.05;club.add(gr2);var hd2=new THREE.Mesh(new THREE.BoxGeometry(.22,.07,.08),lam(0x2a2a30));hd2.position.set(.06,-1.0,0);club.add(hd2);club.rotation.x=-.25;S.pz.P.hands[1].add(club);S.pz.ang=0}}
    function P(){return S.players[S.cur]}
    PP._golf=function(){return {S:S,holes:HOLES}};
    function hitWalls(b){S.walls.forEach(function(w){var cx=Math.max(w[0],Math.min(w[2],b.x)),cz=Math.max(w[1],Math.min(w[3],b.z)),dx=b.x-cx,dz=b.z-cz,d=Math.hypot(dx,dz);if(d<BR&&d>0){var nx=dx/d,nz=dz/d;b.x=cx+nx*BR;b.z=cz+nz*BR;var v=b.vx*nx+b.vz*nz;if(v<0){b.vx-=1.8*v*nx;b.vz-=1.8*v*nz;sfx.play('tick')}}});
      S.bumps.forEach(function(c){var dx=b.x-c[0],dz=b.z-c[1],d=Math.hypot(dx,dz);if(d<c[2]+BR){var nx=dx/d,nz=dz/d;b.x=c[0]+nx*(c[2]+BR);b.z=c[1]+nz*(c[2]+BR);var v=b.vx*nx+b.vz*nz;if(v<0){b.vx-=2.1*v*nx;b.vz-=2.1*v*nz;sfx.play('hit')}}});
      if(S.mill){var a=S.mill.a%(Math.PI/2);var blocked=a<.5;if(blocked&&Math.abs(b.x-S.mill.x)<.4&&Math.abs(b.z-(S.mill.z+.5))<.15){b.vz=Math.abs(b.vz)*.8;b.z=S.mill.z+.66;sfx.play('hit')}if(Math.abs(b.x-S.mill.x)<.5&&Math.abs(b.z-S.mill.z)<.5&&!(Math.abs(b.x-S.mill.x)<.25)){b.vx=-b.vx;b.x+=b.vx*.02}}}
    function nextTurn(C){var n=S.players.length,i;for(i=1;i<=n;i++){var c=(S.cur+i)%n;if(!S.players[c].in&&S.players[c].st<8){S.cur=c;return}}
      setTimeout(function(){S.hole++;if(S.hole>=HOLES.length)return end(C);build(C)},1200)}
    function end(C){C.stop();var tot=S.players.map(function(p){return p.tot}),par=HOLES.reduce(function(a,h){return a+h.par},0);if(S.players.length===1){var nb=C.best('coups9',tot[0],true);if(tot[0]<=par)C.win();C.over('Parcours terminé','<b>'+tot[0]+'</b> coups (par '+par+')'+(nb?' · nouveau record !':'')+card(),'Rejouer');return}
      var best=Math.min.apply(null,tot);C.over('Parcours terminé',S.players.map(function(p){return p.n+' : <b>'+p.tot+'</b>'+(p.tot===best?' (gagnant)':'')}).join(' · ')+' (par '+par+')'+card(),'Rejouer')}
    /* carte de score : coups par trou */
    function card(){var th='border:1px solid rgba(241,236,226,.35);padding:3px 7px;font:600 12px \'IBM Plex Mono\',monospace;text-align:center';
      var h='<table style="margin:12px auto 0;border-collapse:collapse"><tr><td style="'+th+'">Trou</td>'+HOLES.map(function(q,i){return '<td style="'+th+'">'+(i+1)+'</td>'}).join('')+'</tr><tr><td style="'+th+'">Par</td>'+HOLES.map(function(q){return '<td style="'+th+';opacity:.7">'+q.par+'</td>'}).join('')+'</tr>';
      S.players.forEach(function(p){h+='<tr><td style="'+th+'">'+p.n+'</td>'+HOLES.map(function(q,i){var v=(p.card||[])[i],c=v==null?'':v<q.par?'#3fe09a':v>q.par?'#ff8a6b':'#f1ece2';return '<td style="'+th+';color:'+c+'">'+(v==null?'-':v)+'</td>'}).join('')+'</tr>'});return h+'</table>'}
    PP.arcade({id:'golf',three:true,
      setup:function(C){ag.three(C);var n=C.mode==='duel'?2:C.mode==='trio'?3:C.mode==='quad'?4:1;S={hole:0,players:[],cur:0};for(var i=0;i<n;i++)S.players.push({i:i,n:'J'+(i+1),tot:0,c:[0xffffff,0xf3c623,0xe2361b,0x3fa9ff][i]});
        build(C);C.keysText('Clique sur ta balle et tire vers l\'arrière comme un lance-pierre, relâche pour jouer · plus tu tires loin, plus c\'est fort');
        C.over('Mini-golf 3D',HOLES.length+' trous avec murs, bumpers et moulin. Le moins de coups gagne.'+(n>1?' Chacun son tour.':'')+'<br>Record : <b>'+(C.best('coups9')||'—')+'</b> coups','Jouer')},
      start:function(C){if(S.hole||S.players[0].tot){this.setup(C);C.hide()}},
      mouse:function(C,t,x,y){if(!C.running)return;var p=P();if(t==='down'&&!S.moving&&!S.swing){S.drag={x:x,y:y}}if(t==='move'&&S.drag){S.drag.cx=x;S.drag.cy=y}
        if(t==='up'&&S.drag&&S.drag.cx!=null){var dx=S.drag.x-S.drag.cx,dy=S.drag.y-S.drag.cy,l=Math.min(220,Math.hypot(dx,dy));if(l>8){var ang=Math.atan2(dx,dy);var sp=l/220*7.5,dir=S.camYaw||0;p.vx=Math.sin(ang)*sp;p.vz=Math.cos(ang)*sp;var cs=Math.cos(dir),sn=Math.sin(dir),vx=p.vx*cs+p.vz*sn,vz=-p.vx*sn+p.vz*cs;p.vx=0;p.vz=0;p.st++;p.tot++;p.lx=p.x;p.lz=p.z;S.swing={t:0,vx:vx,vz:vz,done:false,pw:l/220}}S.drag=null}else if(t==='up')S.drag=null},
      step:function(C,dt){var H=HOLES[S.hole];S.tt=(S.tt||0)+dt;S.bumps.forEach(function(b,i){if(b[5]){b[0]=b[4]+Math.sin(S.tt*1.4+i)*1.1;b[3].position.x=b[0]}});if(S.mill){S.mill.a+=dt*1.4;S.mill.bl.rotation.z=S.mill.a}S.flag.rotation.y=Math.sin(performance.now()/400)*.3;
        if(S.moving){var p=P(),n=6;for(var s=0;s<n;s++){var h=dt/n;p.x+=p.vx*h;p.z+=p.vz*h;hitWalls(p);var dh=Math.hypot(p.x-H.h[0],p.z-H.h[1]),sp=Math.hypot(p.vx,p.vz);if(inRect(S.water,p.x,p.z)){p.x=p.lx;p.z=p.lz;p.vx=p.vz=0;p.st++;p.tot++;S.moving=false;sfx.play('lose');C.pop('PLOUF ! +1','#3a8cff');C.shake(4);if(p.st>=8){p.in=true;p.card=p.card||[];p.card[S.hole]=p.st}nextTurn(C);break}
          if(dh<HR&&sp<4.5){p.in=true;p.card=p.card||[];p.card[S.hole]=p.st;S.moving=false;sfx.play('win');S.msg=scoreName(p.st,H.par);C.pop(S.msg,p.st<=H.par-1||p.st===1?'#f3c623':'#f1ece2');setTimeout(function(){S.msg=''},1400);nextTurn(C);break}else if(dh<HR*1.8&&sp<6){p.vx+=(H.h[0]-p.x)*h*6;p.vz+=(H.h[1]-p.z)*h*6}}
          var f=Math.pow(inRect(S.sand,p.x,p.z)?.05:.45,dt);p.vx*=f;p.vz*=f;if(S.moving&&Math.hypot(p.vx,p.vz)<.06&&!p.in){p.vx=p.vz=0;S.moving=false;if(p.st>=8){p.in=true;p.tot+=1;p.card=p.card||[];p.card[S.hole]=p.st+1;S.msg='Maximum atteint'}nextTurn(C)}}
        if(S.waterM)S.waterM.forEach(function(m,i){m.material.opacity=.8+Math.sin(S.tt*2+i)*.08});
        if(S.swing){var sw=S.swing,pc=P();sw.t+=dt;if(!sw.done&&sw.t>=.28){sw.done=true;pc.vx=sw.vx;pc.vz=sw.vz;S.moving=true;sfx.play('hit')}if(sw.t>.8)S.swing=null}
        var cur=P();S.mesh.position.set(cur.x,BR,cur.z);S.mesh.material.color.setHex(cur.c);
        /* le perso se place à côté de la balle, face à elle, et fait son swing */
        if(S.pz){var Hh=HOLES[S.hole],dirX,dirZ;if(S.drag&&S.drag.cx!=null){var ddx=S.drag.x-S.drag.cx,ddy=S.drag.y-S.drag.cy;var aa=Math.atan2(ddx,ddy);dirX=Math.sin(aa);dirZ=Math.cos(aa)}else if(S.swing){var vl=Math.hypot(S.swing.vx,S.swing.vz)||1;dirX=S.swing.vx/vl;dirZ=S.swing.vz/vl}else{var hx=Hh.h[0]-cur.x,hz=Hh.h[1]-cur.z,hl=Math.hypot(hx,hz)||1;dirX=hx/hl;dirZ=hz/hl}
          var nx=-dirZ,nz=dirX,want=Math.atan2(-nx,-nz);var da=want-S.pz.ang;da=Math.atan2(Math.sin(da),Math.cos(da));if(!S.moving)S.pz.ang+=da*Math.min(1,dt*10);
          var fx=Math.cos(S.pz.ang),fz=-Math.sin(S.pz.ang);var px=-Math.sin(S.pz.ang),pzz=-Math.cos(S.pz.ang);
          if(!S.moving||S.swing){S.pz.m.position.set(cur.x-px*.42,0,cur.z-pzz*.42);S.pz.m.rotation.y=S.pz.ang}
          var back=S.drag&&S.drag.cx!=null?Math.min(1,Math.hypot(S.drag.x-S.drag.cx,S.drag.y-S.drag.cy)/220):0,swz=S.swing?(S.swing.t<.28?(S.swing.pw)*(1-S.swing.t/.28)*.9-(S.swing.t/.28)*.1:-.1-Math.min(1,(S.swing.t-.28)/.25)*.6):back*.9;
          pose(S.pz.P,{a0:.42,a1:.42,z0:swz+.1,z1:swz-.1,e0:-.15,e1:-.15,tx:.25,k0:.18,k1:.18,ry:-.02})}
        S.players.forEach(function(q,i){if(!q.m&&S.players.length>1){q.m=new THREE.Mesh(new THREE.SphereGeometry(BR,16,12),lam(q.c));C.scene.add(q.m)}if(q.m){q.m.visible=i!==S.cur&&!q.in;q.m.position.set(q.x,BR,q.z);if(q.m.parent!==C.scene)C.scene.add(q.m)}});
        S.aimL.visible=false;
        if(S.drag&&S.drag.cx!=null&&S.dots){var dx=S.drag.x-S.drag.cx,dy=S.drag.y-S.drag.cy,l=Math.min(220,Math.hypot(dx,dy)),a=Math.atan2(dx,dy),pw=l/220,spd=pw*7.5;
          /* on simule le coup (sans bruit) : la balle fantôme rebondit sur les murs comme la vraie */
          var gb={x:cur.x,z:cur.z,vx:Math.sin(a)*spd,vz:Math.cos(a)*spd},op=sfx.play,col=new THREE.Color().setHSL(.33*(1-pw),.9,.55),stop=false;sfx.play=function(){};
          try{S.dots.forEach(function(d,k){if(l<=8||stop){d.visible=false;return}for(var s2=0;s2<6;s2++){var hh=.075/6;gb.x+=gb.vx*hh;gb.z+=gb.vz*hh;hitWalls(gb)}var ff=Math.pow(inRect(S.sand,gb.x,gb.z)?.05:.45,.075);gb.vx*=ff;gb.vz*=ff;d.visible=true;d.position.set(gb.x,.06,gb.z);d.material.color.copy(col);if(inRect(S.water,gb.x,gb.z)||Math.hypot(gb.vx,gb.vz)<.25)stop=true})}finally{sfx.play=op}}
        else if(S.dots)S.dots.forEach(function(d){d.visible=false});
        var tx=cur.x,tz=cur.z;C.cam.position.x+=(tx-C.cam.position.x)*Math.min(1,dt*2.5);C.cam.position.z+=((tz+6.5)-C.cam.position.z)*Math.min(1,dt*2.5);C.cam.position.y=5.6;C.cam.lookAt(C.cam.position.x,0,C.cam.position.z-8);S.camYaw=0;
        C.hud('<span>Trou <b>'+(S.hole+1)+' / '+HOLES.length+'</b></span><span>Par <b>'+H.par+'</b></span>'+S.players.map(function(q,i){return '<span'+(i===S.cur?' style="background:#e2361b;color:#fff"':'')+'>'+q.n+' <b>'+q.tot+'</b></span>'}).join('')+(S.msg?'<span style="background:#f3c623">'+S.msg+'</span>':'')+(S.drag&&S.drag.cx!=null?'<span>Puissance <b>'+Math.round(Math.min(220,Math.hypot(S.drag.x-S.drag.cx,S.drag.y-S.drag.cy))/2.2)+' %</b></span>':''))},
      draw:function(C){C.R.render(C.scene,C.cam)}});
  })();

  /* Tir à l'arc 3D : refait dans arch3d.js (village, stands, caméra qui suit la flèche) */
  /* ================= TANKS ================= */
  (function(){
    var S,W=960,H=540,WIN=5;
    function walls(){var w=[[0,0,W,14],[0,H-14,W,14],[0,0,14,H],[W-14,0,14,H]];var lay=[[200,120,24,140],[736,280,24,140],[420,60,120,24],[420,456,120,24],[300,330,140,24],[520,186,140,24],[120,380,90,24],[750,136,90,24]];return w.concat(lay)}
    function tank(x,y,a,c){return {x:x,y:y,a:a,ta:a,c:c,alive:true,cd:0,tr:0}}
    function round(){S.t=[tank(80,H/2,0,RED),tank(W-80,H/2,Math.PI,BLU)];S.b=[];S.fx=[];S.wait=1;S.marks=[];S.pu=[];S.cr=[];for(var i=0;i<10;i++){var x=150+Math.random()*660,y=60+Math.random()*420;if(hitW(x,y,30))continue;S.cr.push([x-16,y-16,32,32])}}
    function hitW(x,y,r){for(var i=0;i<S.w.length;i++){var w=S.w[i];if(x+r>w[0]&&x-r<w[0]+w[2]&&y+r>w[1]&&y-r<w[1]+w[3])return w}if(S.cr)for(var j=0;j<S.cr.length;j++){var c=S.cr[j];if(x+r>c[0]&&x-r<c[0]+c[2]&&y+r>c[1]&&y-r<c[1]+c[3])return c}return null}
    function crateAt(x,y){for(var j=0;j<S.cr.length;j++){var c=S.cr[j];if(x>c[0]-4&&x<c[0]+c[2]+4&&y>c[1]-4&&y<c[1]+c[3]+4)return j}return -1}
    function fire(t,i){if(t.cd>0||!t.alive)return;if(S.b.filter(function(b){return b.o===i}).length>=(t.tri>0?9:4))return;t.cd=t.rap>0?.14:.35;(t.tri>0?[-.18,0,.18]:[0]).forEach(function(da){var a=t.a+da;S.b.push({x:t.x+Math.cos(a)*28,y:t.y+Math.sin(a)*28,vx:Math.cos(a)*430,vy:Math.sin(a)*430,bn:2,o:i,life:5})});t.flash=.08;sfx.play('shoot')}
    PP.arcade({id:'tanks',
      duo:{j1:{U:['KeyW','KeyZ'],D:['KeyS'],L:['KeyA','KeyQ'],R:['KeyD'],F:['Space']},j2:{U:['ArrowUp'],D:['ArrowDown'],L:['ArrowLeft'],R:['ArrowRight'],F:['Enter']},skip:['marks'],get:function(){return S},set:function(s){s.marks=S&&S.marks||[];S=s}},
      setup:function(C){S={sc:[0,0],w:walls()};round();C.keysText(C.mode==='solo'?'<kbd>Z</kbd>/<kbd>S</kbd> avancer/reculer · <kbd>Q</kbd>/<kbd>D</kbd> tourner · <kbd>Espace</kbd> tirer (les obus rebondissent 2 fois)':'J1 <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> + <kbd>Espace</kbd> · J2 <kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> + <kbd>Entrée</kbd>');
        C.over('Tanks','Détruis le tank d\'en face. Les obus rebondissent sur les murs, attention à ne pas te toucher toi-même ! Premier à '+WIN+'.','Jouer')},
      start:function(C){S.sc=[0,0];round()},
      key:function(C,k,d){if(!d||!C.running)return;if(k==='Space')fire(S.t[0],0);if(k==='Enter'&&C.mode==='duel')fire(S.t[1],1)},
      step:function(C,dt){var k=C.keys;if(S.wait>0){S.wait-=dt}
        function drive(t,i,f,b,l,r){if(!t.alive||S.wait>0)return;var tr=(k[r]?1:0)-(k[l]?1:0),mv=(k[f]?1:0)-(k[b]?1:0);t.a+=tr*2.8*dt;var nx=t.x+Math.cos(t.a)*mv*170*dt,ny=t.y+Math.sin(t.a)*mv*170*dt;if(!hitW(nx,t.y,18))t.x=nx;if(!hitW(t.x,ny,18))t.y=ny;if(mv)t.tr+=dt*10}
        drive(S.t[0],0,'KeyW','KeyS','KeyA','KeyD');drive(S.t[0],0,'KeyZ','KeyS','KeyQ','KeyD');
        if(C.mode==='duel')drive(S.t[1],1,'ArrowUp','ArrowDown','ArrowLeft','ArrowRight');
        else if(S.t[1].alive&&S.wait<=0){var ai=S.t[1],p=S.t[0],dx=p.x-ai.x,dy=p.y-ai.y,ta=Math.atan2(dy,dx),da=Math.atan2(Math.sin(ta-ai.a),Math.cos(ta-ai.a));ai.a+=Math.max(-1,Math.min(1,da*3))*2.4*dt;var d=Math.hypot(dx,dy),mv=d>260?1:d<150?-.6:0;ai.wob=(ai.wob||0)+dt;var nx=ai.x+Math.cos(ai.a+Math.sin(ai.wob)*.6)*mv*140*dt,ny=ai.y+Math.sin(ai.a+Math.sin(ai.wob)*.6)*mv*140*dt;if(!hitW(nx,ai.y,18))ai.x=nx;else ai.a+=1.2*dt*4;if(!hitW(ai.x,ny,18))ai.y=ny;
          var clear=true;for(var s=1;s<12;s++){if(hitW(ai.x+dx*s/12,ai.y+dy*s/12,4)){clear=false;break}}if((clear&&Math.abs(da)<.12)||Math.random()<.004)fire(ai,1)}
        S.t.forEach(function(t){t.cd-=dt});
        S.t.forEach(function(t){t.tri=Math.max(0,(t.tri||0)-dt);t.rap=Math.max(0,(t.rap||0)-dt);t.shield=Math.max(0,(t.shield||0)-dt);t.flash=Math.max(0,(t.flash||0)-dt);if(t.alive&&t.tr%1<.2&&Math.random()<.5)S.marks.push({x:t.x,y:t.y,a:t.a,t:6});S.pu=S.pu.filter(function(p){if(t.alive&&Math.hypot(p.x-t.x,p.y-t.y)<26){if(p.k==='T')t.tri=8;if(p.k==='R')t.rap=8;if(p.k==='S')t.shield=8;sfx.play('win');C.pop({T:'TRIPLE TIR',R:'TIR RAPIDE',S:'BOUCLIER'}[p.k],'#f3c623','40px');return false}return true})});S.marks=S.marks.filter(function(m){m.t-=dt;return m.t>0}).slice(-300);
        S.b=S.b.filter(function(b){b.life-=dt;var ci=crateAt(b.x+b.vx*dt,b.y+b.vy*dt);if(ci>=0){var c=S.cr[ci];S.cr.splice(ci,1);sfx.play('hit');C.shake(4);for(var f=0;f<14;f++)S.fx.push({x:c[0]+16,y:c[1]+16,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,t:1,c:'#a07a46'});if(Math.random()<.45)S.pu.push({x:c[0]+16,y:c[1]+16,k:['T','R','S'][Math.random()*3|0]});return false}var nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;if(hitW(nx,b.y,4)){b.vx=-b.vx;b.bn--;sfx.play('tick')}else b.x=nx;if(hitW(b.x,ny,4)){b.vy=-b.vy;b.bn--;sfx.play('tick')}else b.y=ny;if(b.bn<0||b.life<0)return false;
          for(var i=0;i<2;i++){var t=S.t[i];if(t.alive&&Math.hypot(t.x-b.x,t.y-b.y)<20&&!(b.o===i&&b.life>4.85)){if(t.shield>0){t.shield=0;sfx.play('hit');C.pop('BOUCLIER CASSÉ','#3fa9ff','36px');return false}t.alive=false;sfx.play('kill');C.shake(12);C.pop('BOUM !','#f3c623');for(var f=0;f<40;f++)S.fx.push({x:t.x,y:t.y,vx:(Math.random()-.5)*400,vy:(Math.random()-.5)*400,t:1,c:Math.random()<.5?YEL:t.c});var w=1-i;S.sc[w]++;
            setTimeout(function(){if(S.sc[0]>=WIN||S.sc[1]>=WIN){C.stop();var j1=S.sc[0]>=WIN;if(C.mode==='solo'&&j1)C.win();C.over(C.mode==='solo'?(j1?'Victoire !':'Détruit…'):(j1?'J1 gagne !':'J2 gagne !'),S.sc[0]+' – '+S.sc[1],'Revanche')}else round()},1300);return false}}return true});
        S.fx=S.fx.filter(function(f){f.t-=dt*1.4;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.96;f.vy*=.96;return f.t>0});
        C.hud('<span style="color:#e2361b">J1 <b>'+S.sc[0]+'</b></span><span style="color:#1c5fa8">'+(C.mode==='solo'?'Ordi':'J2')+' <b>'+S.sc[1]+'</b></span>')},
      draw:function(C){var g=C.g;g.fillStyle='#c9b98f';g.fillRect(0,0,W,H);for(var i=0;i<140;i++){g.fillStyle='rgba(90,70,40,.08)';g.beginPath();g.arc((i*137)%W,(i*71)%H,6+(i%5)*3,0,7);g.fill()}
        S.marks.forEach(function(m){g.save();g.globalAlpha=Math.min(.25,m.t/12);g.translate(m.x,m.y);g.rotate(m.a);g.fillStyle='#5a4a30';g.fillRect(-4,-18,8,5);g.fillRect(-4,13,8,5);g.restore()});g.globalAlpha=1;
        S.cr.forEach(function(c){g.fillStyle='#6b4a22';g.fillRect(c[0]+3,c[1]+3,c[2],c[3]);g.fillStyle='#b8863e';g.fillRect(c[0],c[1],c[2],c[3]);g.strokeStyle='#7a5226';g.lineWidth=3;g.strokeRect(c[0]+2,c[1]+2,c[2]-4,c[3]-4);g.beginPath();g.moveTo(c[0]+3,c[1]+3);g.lineTo(c[0]+c[2]-3,c[1]+c[3]-3);g.stroke()});
        S.pu.forEach(function(p){var bob=Math.sin(performance.now()/200)*3;g.fillStyle='#141210';g.beginPath();g.arc(p.x,p.y+bob,15,0,7);g.fill();g.fillStyle={T:'#f3c623',R:'#3fe09a',S:'#3fa9ff'}[p.k];g.beginPath();g.arc(p.x,p.y+bob,12,0,7);g.fill();PP.ag.mono(g,p.k,p.x,p.y+bob+1,13,'#141210')});
        S.w.forEach(function(w){g.fillStyle='#5a4a3a';g.fillRect(w[0]+4,w[1]+4,w[2],w[3]);g.fillStyle='#8a7a62';g.fillRect(w[0],w[1],w[2],w[3]);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(w[0],w[1],w[2],3)});
        S.t.forEach(function(t){if(!t.alive)return;g.save();g.translate(t.x,t.y);g.rotate(t.a);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-20,-15,44,34);g.fillStyle='#2b2b2b';g.fillRect(-22,-20,44,9);g.fillRect(-22,11,44,9);g.fillStyle='#555';for(var k=0;k<6;k++){g.fillRect(-22+((k*8+t.tr*8)%44),-20,3,9);g.fillRect(-22+((k*8+t.tr*8)%44),11,3,9)}
          g.fillStyle=t.c;PP.ag.rr(g,-18,-12,36,24,5);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(0,0,10,0,7);g.fill();g.fillStyle=t.c;g.beginPath();g.arc(-1,-1,9,0,7);g.fill();g.fillStyle='#222';g.fillRect(4,-3,26,6);if(t.flash>0){g.fillStyle='#f3c623';g.beginPath();g.arc(34,0,8,0,7);g.fill()}g.restore();if(t.shield>0){g.strokeStyle='rgba(63,169,255,'+(.5+Math.sin(performance.now()/90)*.3)+')';g.lineWidth=3;g.beginPath();g.arc(t.x,t.y,30,0,7);g.stroke()}});
        S.b.forEach(function(b){g.fillStyle='#141210';g.beginPath();g.arc(b.x,b.y,5,0,7);g.fill();g.fillStyle=YEL;g.beginPath();g.arc(b.x,b.y,2.5,0,7);g.fill()});
        S.fx.forEach(function(f){g.globalAlpha=f.t;g.fillStyle=f.c;g.fillRect(f.x,f.y,5,5)});g.globalAlpha=1;
        if(S.wait>0&&C.running)ag.txt(g,'PRÊTS ?',W/2,H/2,64,'rgba(20,18,16,.35)')}});
  })();

  /* ================= BATAILLE NAVALE ================= */
  /* v97 : on place sa flotte soi-même (glisser-déposer, toucher un navire pour le tourner, ou Hasard),
     grille de 10×10 à 16×16 (plus de navires quand elle grandit), et de 2 à 4 joueurs : contre 1 à 3 ordis, ou entre potes du salon.
     Téléphone tenu en hauteur : le jeu passe en format vertical (grille visée en haut, ta flotte en bas).
     Ta dernière flotte est gardée pour chaque taille de grille. */
  (function(){
    var S=null,CN=null,tok=0,SIZES=[10,12,14,16],LET='ABCDEFGHIJKLMNOP',PCOL=[CR,YEL,BLU,GRN],
      FLEET={10:[5,4,3,3,2],12:[5,4,4,3,3,2],14:[5,4,4,3,3,3,2,2],16:[5,5,4,4,3,3,3,2,2]};
    function touch(){return document.body.classList.contains('pp-touch')}
    function optN(){var n=PP.store('nv-n');return SIZES.indexOf(n)>=0?n:10}
    function optP(){var p=PP.store('nv-p');return p>=2&&p<=4?p:2}
    function grid0(N){var b=[];for(var i=0;i<N;i++){b.push([]);for(var j=0;j<N;j++)b[i].push(0)}return b}
    function cellsOf(s){var c=[];for(var k=0;k<s.len;k++)c.push([s.x+(s.h?k:0),s.y+(s.h?0:k)]);return c}
    /* un navire ne déborde pas et ne touche aucun autre, même en diagonale */
    function fits(N,occ,s){var c=cellsOf(s);for(var i=0;i<c.length;i++){var x=c[i][0],y=c[i][1];if(x<0||y<0||x>=N||y>=N)return false;for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){var a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<N&&b<N&&occ[a][b])return false}}return true}
    function occOf(N,list,skip){var o=grid0(N);list.forEach(function(s,i){if(i!==skip&&s.on)cellsOf(s).forEach(function(c){o[c[0]][c[1]]=i+1})});return o}
    function randomLay(N){var lens=FLEET[N];for(var t=0;t<300;t++){var list=[],ok=true;for(var i=0;i<lens.length&&ok;i++){var s={len:lens[i],on:true,x:0,y:0,h:true},o=occOf(N,list),done=false;
        for(var k=0;k<400&&!done;k++){s.h=Math.random()<.5;s.x=Math.random()*(s.h?N-s.len+1:N)|0;s.y=Math.random()*(s.h?N:N-s.len+1)|0;if(fits(N,o,s))done=true}if(done)list.push(s);else ok=false}if(ok)return list}return null}
    function board(N,list){var F={N:N,b:grid0(N),ships:[],shots:grid0(N),sunk:0,total:FLEET[N].length,real:true,last:null};list.forEach(function(s,i){var c=cellsOf(s);c.forEach(function(q){F.b[q[0]][q[1]]=i+1});F.ships.push({len:s.len,cells:c,hits:0})});return F}
    function view(N){return {N:N,b:grid0(N),ships:[],shots:grid0(N),sunk:0,total:FLEET[N].length,real:false,last:null}}
    function shootAt(F,x,y){var id=F.b[x][y];F.shots[x][y]=id?2:1;if(!id)return {hit:false,sunk:null};var sh=F.ships[id-1];sh.hits++;return {hit:true,sunk:sh.hits===sh.len?sh.cells:null}}
    function allSunk(F){return F.ships.every(function(s){return s.hits===s.len})}
    function markSunk(F,cells){var N=F.N;cells.forEach(function(q){for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){var a=q[0]+dx,b=q[1]+dy;if(a>=0&&b>=0&&a<N&&b<N&&!F.shots[a][b])F.shots[a][b]=3}});cells.forEach(function(q){F.shots[q[0]][q[1]]=4})}
    function nm(i){return i===S.me?'Toi':S.P[i].name}
    function aliveN(){return S.P.filter(function(p){return p.alive}).length}
    function nextAlive(i){var n=S.P.length;for(var k=1;k<=n;k++){var j=(i+k)%n;if(S.P[j].alive)return j}return i}
    function opps(i){var r=[];S.P.forEach(function(p,j){if(j!==i&&p.alive)r.push(j)});return r}
    function fixTgt(){var o=opps(S.me);if(o.indexOf(S.tgt)<0)S.tgt=o.length?o[0]:S.tgt}

    function fresh(C,N,names,me,ids){tok++;S={N:N,P:names.map(function(n,i){return {name:n,bot:C.mode==='solo'&&i!==me,alive:true,F:view(N),id:ids?ids[i]:null,out:0}}),me:me,turn:0,tgt:me===0?1:0,ph:'pre',count:0,msg:'',hover:null,pl:[],drag:null,sel:-1,bad:null,ready:{},deaths:0,busy:false,g:null,solo:C.mode==='solo'}}
    function saveLay(){try{PP.text('nv-lay-'+S.N,JSON.stringify(S.pl.map(function(s){return [s.x,s.y,s.h?1:0]})))}catch(e){}}
    function loadLay(N){try{var a=JSON.parse(PP.text('nv-lay-'+N)||'null');if(!a||a.length!==FLEET[N].length)return null;var list=FLEET[N].map(function(l,i){return {len:l,on:true,x:a[i][0]|0,y:a[i][1]|0,h:!!a[i][2]}});for(var i=0;i<list.length;i++)if(!fits(N,occOf(N,list,i),list[i]))return null;return list}catch(e){return null}}
    function initPlace(C){var saved=loadLay(S.N);S.pl=saved||FLEET[S.N].map(function(l){return {len:l,on:false,x:0,y:0,h:true}});S.ph='place';S.sel=-1;S.drag=null;
      S.msg=saved?'Ta dernière flotte est remise en place':'Glisse tes navires sur la grille';
      C.keysText('Glisse un navire sur la grille · touche-le pour le tourner (ou <kbd>R</kbd>) · <b>Hasard</b> place tout · <b>Prêt</b> pour commencer')}

    /* ---------- écrans de départ et de fin ---------- */
    var BTN='font:700 12px \'IBM Plex Mono\',monospace;padding:7px 10px;margin:2px;border:2px solid #f1ece2;cursor:pointer;';
    function chip(k,v,on,t){return '<button type="button" data-nv-'+k+'="'+v+'" style="'+BTN+'background:'+(on?'#f1ece2':'transparent')+';color:'+(on?'#141210':'#f1ece2')+'">'+t+'</button>'}
    function opts(withP){var n=optN(),p=optP(),h='<div style="margin-top:10px">';
      if(withP)h+='<small style="opacity:.75;display:block;margin-bottom:4px">Joueurs</small>'+[2,3,4].map(function(v){return chip('p',v,v===p,v+' joueurs')}).join('');
      return h+'<small style="opacity:.75;display:block;margin:8px 0 4px">Grille</small>'+SIZES.map(function(v){return chip('n',v,v===n,v+'×'+v+' · '+FLEET[v].length+' navires')}).join('')+'</div>'}
    function intro(C){S.reov=function(){intro(C)};
      if(C.mode==='solo'){var p=optP();C.over('Bataille navale','Toi contre '+(p-1)+' ordi'+(p>2?'s':'')+'. Place ta flotte toi-même (ou au hasard), puis tirez chacun votre tour. Touché = tu rejoues. Le dernier navire à flot gagne.'+opts(true),'Jouer',function(){startSolo(C)});return}
      var pl=C.net.players||[];
      if(!C.net.isHost){C.over('Bataille navale','De 2 à 4 joueurs du salon. Le chef choisit la grille et lance la partie, puis chacun place sa flotte.',false);C.net.relay({t:'nv-hi'});return}
      C.over('Bataille navale',Math.min(4,pl.length)+' joueur'+(pl.length>1?'s':'')+' du salon'+(pl.length>4?' (les 4 premiers jouent)':'')+'. Chacun place sa flotte, puis on tire chacun son tour sur la flotte de son choix. Le dernier navire à flot gagne.'+opts(false),'Lancer la partie',function(){hostLaunch(C)})}
    document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-nv-n],[data-nv-p]');if(!b||!CN||!S||PP.cur()!=='navale')return;e.preventDefault();
      if(b.dataset.nvN)PP.store('nv-n',+b.dataset.nvN);if(b.dataset.nvP)PP.store('nv-p',+b.dataset.nvP);sfx.play('ui');if(S.reov)S.reov()});
    function startSolo(C){var p=optP(),names=['Toi'];for(var i=1;i<p;i++)names.push('Ordi '+i);fresh(C,optN(),names,0,null);initPlace(C);C.go()}
    function hostLaunch(C){var pl=C.net.players||[];if(pl.length<2){PP.toast('Il faut au moins 2 joueurs dans le salon','warn');return}
      var cfg={t:'nv-cfg',g:Math.random().toString(36).slice(2,9),n:optN(),ids:pl.slice(0,4).map(function(p){return p.id})};
      fromCfg(C,cfg);C.net.relay(cfg);initPlace(C);C.go()}
    function fromCfg(C,cfg){var pl=C.net.players||[],names=cfg.ids.map(function(id,i){var p=pl.filter(function(q){return q.id===id})[0];return p&&p.name?String(p.name).slice(0,14):'Joueur '+(i+1)});
      fresh(C,cfg.n,names,cfg.ids.indexOf(C.net.me.id),cfg.ids);S.g=cfg.g;S.cfg=cfg;S.ids=cfg.ids}
    function onCfg(C,d){C.stop();fromCfg(C,d);
      if(S.me<0){S.ph='spect';C.over('Bataille navale','Une partie est lancée entre les 4 premiers du salon. Attends la prochaine !',false);return}
      S.reov=null;C.over('Bataille navale',S.P.length+' joueurs · grille '+S.N+'×'+S.N+' · '+FLEET[S.N].length+' navires.<br>Place ta flotte, puis appuie sur Prêt.','Placer ma flotte',function(){initPlace(C);C.go()})}
    function finish(C,w){S.ph='over';tok++;C.stop();var n=S.P.length,mp=S.P[S.me],rank=mp.alive?1:n-mp.out+1,won=w===S.me,rec='';
      sfx.play(won?'win':'lose');
      if(won){C.win();if(S.solo){var nb=C.best('tirs-'+S.N+'-'+n,S.count,true);rec=nb?'<br><b>Nouveau record</b> pour cette partie !':'<br>Record : <b>'+C.best('tirs-'+S.N+'-'+n)+'</b> tirs'}}
      var order=S.P.map(function(p,i){return i}).sort(function(a,b){var A=S.P[a],B=S.P[b];return (A.alive?1e3:A.out)<(B.alive?1e3:B.out)?1:-1});
      var tab=n>2?'<br>'+order.map(function(i,k){return (k+1)+'. '+(i===S.me?'<b>Toi</b>':PP.esc(S.P[i].name))}).join(' · '):'';
      var title=won?'Flotte ennemie coulée !':n>2?'Tu finis '+(rank===1?'1er':rank+'e')+' sur '+n:'Ta flotte est coulée';
      var msg='Tirs : <b>'+S.count+'</b>'+rec+tab;
      setTimeout(function(){if(PP.cur()!=='navale'||S.ph!=='over')return;
        if(S.solo){S.reov=function(){C.over(title,msg+opts(true),'Rejouer',function(){startSolo(C)})};S.reov()}
        else if(C.net.isHost){S.reov=function(){C.over(title,msg+opts(false),'Revanche',function(){hostLaunch(C)})};S.reov()}
        else C.over(title,msg+'<br>Le chef relance la revanche.',false)},800)}

    /* ---------- tirs ---------- */
    function resolveLocal(f,to,x,y){var F=S.P[to].F,r;if(F.shots[x][y]&&F.shots[x][y]!==3)r={hit:false,sunk:null,dup:true};else r=shootAt(F,x,y);
      return {f:f,to:to,x:x,y:y,hit:r.hit,sunk:r.sunk,dup:!!r.dup,dead:!!(r.sunk&&allSunk(F))}}
    function apply(C,r,local){if(!S||S.ph!=='play'&&S.ph!=='wait')return;var p=S.P[r.to],sh=S.P[r.f],F=p&&p.F;if(!F||!sh)return;
      if(!local&&!r.dup&&!(F.shots[r.x][r.y]&&F.shots[r.x][r.y]!==3))F.shots[r.x][r.y]=r.hit?2:1;
      if(!r.dup)F.last=[r.x,r.y];
      if(r.sunk&&!r.dup){markSunk(F,r.sunk);F.sunk++}
      if(r.f===S.me){S.busy=false;if(r.hit){sfx.play('hit');if(r.sunk){S.msg='Coulé ! Rejoue';C.pop('COULÉ !',RED);C.shake(8)}else S.msg='Touché ! Rejoue'}else{sfx.play('tick');S.msg='Dans l\'eau…'}}
      else if(r.to===S.me){if(r.hit){sfx.play('hit');C.shake(5);S.msg=sh.name+(r.sunk?' a coulé un de tes navires':' t\'a touché')}else{sfx.play('tick');S.msg=sh.name+' a tiré dans l\'eau'}}
      else{if(r.hit)sfx.play('tick');S.msg=sh.name+' → '+p.name+(r.sunk?' : coulé !':r.hit?' : touché':' : dans l\'eau')}
      if(r.dead&&p.alive){p.alive=false;p.out=++S.deaths;if(r.to===S.me){if(aliveN()>1)S.msg='Ta flotte est coulée : tu regardes la fin'}else C.pop((p.name+' coulé').toUpperCase(),YEL)}
      if(aliveN()<=1){var w=-1;S.P.forEach(function(q,i){if(q.alive)w=i});return finish(C,w)}
      if(S.solo&&!S.P[S.me].alive)return finish(C,-1);
      if(!(r.hit&&!r.dup&&sh.alive))S.turn=nextAlive(r.f);
      fixTgt();
      if(S.solo&&S.P[S.turn].bot)botLater(C)}
    function fire(C,x,y){var to=S.tgt;S.count++;S.busy=true;
      if(S.solo){apply(C,resolveLocal(S.me,to,x,y),true);return}
      S.msg='…';C.net.relay({t:'nv-shot',g:S.g,f:S.me,to:to,x:x,y:y})}
    /* ordis : ils finissent d'abord un navire touché (sur n'importe quelle flotte), sinon ils tirent un peu au hasard en damier */
    function hunt(F){var N=F.N,out=[];for(var x=0;x<N;x++)for(var y=0;y<N;y++)if(F.shots[x][y]===2)[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var a=x+d[0],b=y+d[1];if(a<0||b<0||a>=N||b>=N||F.shots[a][b])return;
      var bx=x-d[0],by=y-d[1],line=bx>=0&&by>=0&&bx<N&&by<N&&F.shots[bx][by]===2;out.push({x:a,y:b,s:line?2:1})});return out}
    function randomCell(F){var N=F.N,c=[],all=[];for(var x=0;x<N;x++)for(var y=0;y<N;y++)if(!F.shots[x][y]){all.push({x:x,y:y});if((x+y)%2===0)c.push({x:x,y:y})}var L=c.length?c:all;return L[Math.random()*L.length|0]}
    function botLater(C){var t=tok;setTimeout(function(){if(t!==tok||!S||S.ph!=='play'||PP.cur()!=='navale')return;var i=S.turn;if(!S.P[i].bot)return;
      var tg=opps(i),best=null;if(!tg.length)return;
      tg.forEach(function(j){var h=hunt(S.P[j].F);if(!h.length)return;var m=Math.max.apply(null,h.map(function(q){return q.s}));if(!best||m>best.m)best={j:j,m:m,c:h.filter(function(q){return q.s===m})}});
      var j,c;if(best){j=best.j;c=best.c[Math.random()*best.c.length|0]}else{j=tg[Math.random()*tg.length|0];c=randomCell(S.P[j].F)}
      if(!c)return;apply(C,resolveLocal(i,j,c.x,c.y),true)},S.P.length>2?520:650)}
    function checkAll(C){if(S.ph!=='wait')return;for(var i=0;i<S.P.length;i++)if(S.P[i].alive&&!S.ready[i])return;
      S.ph='play';if(aliveN()<=1){var w=-1;S.P.forEach(function(q,i){if(q.alive)w=i});finish(C,w);return}S.turn=S.P[0].alive?0:nextAlive(0);fixTgt();sfx.play('go');S.msg=S.turn===S.me?'À toi de tirer':'C\'est '+S.P[S.turn].name+' qui commence';C.pop('FEU !',RED,'90px')}
    function dropGone(C){if(!S||S.solo||!S.ids||(S.ph!=='play'&&S.ph!=='wait'&&S.ph!=='place'))return;var ids=(C.net.players||[]).map(function(p){return p.id}),ch=false;
      S.P.forEach(function(p,i){if(p.alive&&p.id&&ids.indexOf(p.id)<0&&i!==S.me){p.alive=false;p.out=++S.deaths;ch=true;S.msg=p.name+' a quitté la partie'}});if(!ch)return;
      if(S.ph==='place')return;
      if(aliveN()<=1){var w=-1;S.P.forEach(function(q,i){if(q.alive)w=i});finish(C,w);return}
      if(!S.P[S.turn].alive)S.turn=nextAlive(S.turn);if(S.busy&&!S.P[S.tgt].alive)S.busy=false;fixTgt();checkAll(C)}
    function ready(C){if(S.pl.some(function(s){return !s.on})){S.msg='Place d\'abord tous tes navires (ou Hasard)';sfx.play('tick');return}
      saveLay();S.P[S.me].F=board(S.N,S.pl);S.drag=null;S.sel=-1;
      C.keysText('Touche une case de la grille ennemie pour tirer · en haut, choisis la flotte visée · touché = tu rejoues');
      if(S.solo){S.P.forEach(function(p,i){if(i!==S.me)p.F=board(S.N,randomLay(S.N))});S.ph='play';S.turn=S.me;fixTgt();sfx.play('go');S.msg='À toi de tirer : touche la grille ennemie';return}
      S.ph='wait';S.ready[S.me]=1;sfx.play('ui');C.net.relay({t:'nv-ready',g:S.g,f:S.me});S.msg='En attente des autres…';checkAll(C)}

    /* ---------- disposition (paysage 960×540, ou vertical sur téléphone en hauteur) ---------- */
    function fit(C){var P=touch()&&innerHeight>innerWidth*1.1,W=P?540:960,H=P?Math.max(860,Math.min(1100,Math.round(540*(innerHeight-72)/Math.max(1,innerWidth)))):540;
      if(C.W!==W||C.H!==H){C.W=W;C.H=H;C.cv.width=W;C.cv.height=H}}
    function layout(C){var W=C.W,H=C.H,P=H>W,N=S.N,L={P:P};
      if(S.ph==='place'){var cs,bx,bw;
        if(P){cs=Math.floor(470/N);L.g={x:50,y:80,cs:cs};var dy=80+cs*N+22;L.btnY=H-82;L.dock={x:30,y:dy,w:480,h:L.btnY-dy-12};bx=30;bw=480;L.title=[270,26];L.msgY=54}
        else{cs=Math.floor(420/N);L.g={x:60,y:96,cs:cs};L.dock={x:530,y:112,w:400,h:330};L.btnY=462;bx=530;bw=400;L.title=[730,44];L.msgY=78}
        var bwi=(bw-30)/4;L.btns=[['rot','TOURNER'],['rnd','HASARD'],['clr','VIDER'],['ok','PRÊT !']].map(function(b,i){return {id:b[0],t:b[1],x:bx+i*(bwi+10),y:L.btnY,w:bwi,h:58}});return L}
      var opp=S.P.map(function(p,i){return i}).filter(function(i){return i!==S.me});
      if(P){var ct=Math.floor(470/N);L.t={x:50,y:96,cs:ct};L.tabs={x:20,y:12,w:500,h:52};var bY=96+ct*N+26;L.ban=[270,bY];L.msgP=[270,bY+30];
        var my=bY+76,av=Math.min(300,H-my-14),cm=Math.max(8,Math.floor(av/N));L.m={x:34,y:my,cs:cm};L.list={x:34+cm*N+22,y:my-6,w:520-(34+cm*N+22),rh:30}}
      else{L.m={x:40,y:130,cs:Math.floor(320/N)};L.t={x:520,y:112,cs:Math.floor(400/N)};L.tabs={x:500,y:22,w:440,h:52};L.ban=[432,250];L.msgP=[520+L.t.cs*N/2,528];L.list={x:372,y:390,w:108,rh:24}}
      var k=opp.length,gw=8,tw=(L.tabs.w-gw*(k-1))/k;L.tabL=opp.map(function(i,j){return {i:i,x:L.tabs.x+j*(tw+gw),y:L.tabs.y,w:tw,h:L.tabs.h}});return L}
    function dockItems(L){var D=L.dock,dc=Math.min(L.g.cs,34),x=D.x,y=D.y+16,rowH=dc,out=[];
      S.pl.forEach(function(s,i){if(s.on||(S.drag&&S.drag.i===i))return;var w=s.len*dc;if(x+w>D.x+D.w){x=D.x;y+=rowH+14}out.push({i:i,x:x,y:y,w:w,h:dc,dc:dc});x+=w+16});return out}
    function inR(r,x,y){return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h}

    /* ---------- placement à la main ---------- */
    function rotate(i){var s=S.pl[i],nh=!s.h,o=occOf(S.N,S.pl,i);
      for(var k=0;k<s.len;k++){var c={len:s.len,h:nh,x:nh?s.x-k:s.x,y:nh?s.y:s.y-k};if(fits(S.N,o,c)){s.x=c.x;s.y=c.y;s.h=nh;sfx.play('ui');S.msg='Navire tourné';return}}
      S.bad={i:i,t:performance.now()};sfx.play('tick');S.msg='Pas la place pour le tourner ici'}
    function snap(L){var D=S.drag,G=L.g,N=S.N,s=S.pl[D.i],cx=Math.floor((D.px-G.x)/G.cs),cy=Math.floor((D.py-G.y)/G.cs);
      D.inGrid=cx>=0&&cy>=0&&cx<N&&cy<N;D.cand={len:s.len,h:D.h,x:D.h?cx-D.k:cx,y:D.h?cy:cy-D.k};D.ok=D.inGrid&&fits(N,occOf(N,S.pl,D.i),D.cand)}
    function button(C,id){
      if(id==='rot'){if(S.sel>=0&&S.pl[S.sel].on)rotate(S.sel);else{S.msg='Touche d\'abord un navire posé sur la grille';sfx.play('tick')}}
      if(id==='rnd'){var l=randomLay(S.N);if(l){S.pl=l;S.sel=-1;sfx.play('pickup');S.msg='Flotte placée au hasard'}}
      if(id==='clr'){S.pl.forEach(function(s){s.on=false;s.h=true});S.sel=-1;sfx.play('ui');S.msg='Glisse tes navires sur la grille'}
      if(id==='ok')ready(C)}
    function placeMouse(C,L,t,x,y){var G=L.g,N=S.N,D=S.drag;
      if(t==='down'){
        var b=L.btns.filter(function(q){return inR(q,x,y)})[0];if(b){button(C,b.id);return}
        var gx=Math.floor((x-G.x)/G.cs),gy=Math.floor((y-G.y)/G.cs);
        if(gx>=0&&gy>=0&&gx<N&&gy<N){var id=occOf(N,S.pl)[gx][gy];if(id){var s=S.pl[id-1];S.sel=id-1;S.drag={i:id-1,k:s.h?gx-s.x:gy-s.y,h:s.h,from:'grid',sx:x,sy:y,px:x,py:y,moved:false};snap(L);return}}
        var it=dockItems(L).filter(function(d){return x>=d.x-4&&x<=d.x+d.w+4&&y>=d.y-8&&y<=d.y+d.h+8})[0];
        if(it){S.sel=it.i;S.drag={i:it.i,k:Math.max(0,Math.min(S.pl[it.i].len-1,Math.floor((x-it.x)/it.dc))),h:true,from:'dock',sx:x,sy:y,px:x,py:y,moved:false};snap(L);sfx.play('ui')}
        return}
      if(!D)return;
      if(t==='move'){D.px=x;D.py=y;if(Math.hypot(x-D.sx,y-D.sy)>8)D.moved=true;snap(L);return}
      if(t==='up'){S.drag=null;var sp=S.pl[D.i];
        if(!D.moved){if(D.from==='grid')rotate(D.i);else S.msg='Glisse-le jusqu\'à la grille';return}
        if(D.ok){sp.x=D.cand.x;sp.y=D.cand.y;sp.h=D.h;sp.on=true;sfx.play('pickup');var left=S.pl.filter(function(q){return !q.on}).length;S.msg=left?'Encore '+left+' navire'+(left>1?'s':'')+' à placer':'Flotte prête : appuie sur Prêt !'}
        else if(D.from==='grid'&&!D.inGrid){sp.on=false;sp.h=true;S.sel=-1;sfx.play('tick');S.msg='Navire remis au port'}
        else{S.bad={i:D.i,t:performance.now()};sfx.play('tick');S.msg=D.inGrid?'Les navires ne doivent pas se toucher':'Pose-le sur la grille'}}}

    /* ---------- dessin ---------- */
    function shipRR(g,x,y,len,h,cs,col,a){var m=Math.max(1,Math.min(3,cs*.12)),k=2*m+2;g.globalAlpha=a==null?1:a;g.fillStyle=col;PP.ag.rr(g,x+m,y+m,(h?len:1)*cs-k,(h?1:len)*cs-k,Math.min(10,cs*.3));g.fill();g.globalAlpha=1}
    function drawBoard(g,F,ox,oy,cs,o){var N=S.N,fs=Math.max(8,Math.min(12,cs*.42)),gap=cs>16?2:1;
      if(o.labels&&cs>=18)for(var i=0;i<N;i++){ag.mono(g,LET[i],ox+i*cs+cs/2,oy-10,fs,'rgba(241,236,226,.5)');ag.mono(g,(i+1)+'',ox-13,oy+i*cs+cs/2,fs,'rgba(241,236,226,.5)')}
      for(var x=0;x<N;x++)for(var y=0;y<N;y++){g.fillStyle=(x+y)%2?'#14466e':'#164d78';g.fillRect(ox+x*cs,oy+y*cs,cs-gap,cs-gap)}
      if(o.ships)o.ships.forEach(function(s,i){if(!s.on||i===o.skip)return;shipRR(g,ox+s.x*cs,oy+s.y*cs,s.len,s.h,cs,'#8a929c');
        if(o.sel===i){g.strokeStyle=YEL;g.lineWidth=3;PP.ag.rr(g,ox+s.x*cs+1,oy+s.y*cs+1,(s.h?s.len:1)*cs-4,(s.h?1:s.len)*cs-4,Math.min(10,cs*.3));g.stroke()}
        if(S.bad&&S.bad.i===i&&performance.now()-S.bad.t<450){g.strokeStyle=RED;g.lineWidth=4;g.strokeRect(ox+s.x*cs,oy+s.y*cs,(s.h?s.len:1)*cs-2,(s.h?1:s.len)*cs-2)}});
      if(F)for(x=0;x<N;x++)for(y=0;y<N;y++){var px=ox+x*cs,py=oy+y*cs,v=F.shots[x][y],c=cs/2-1;if(!v)continue;
        if(v===4){g.fillStyle='rgba(90,26,16,.85)';g.fillRect(px,py,cs-gap,cs-gap)}
        if(v===2||v===4){g.fillStyle=RED;g.beginPath();g.arc(px+c,py+c,cs*.27,0,7);g.fill();var q=cs*.27;g.strokeStyle=YEL;g.lineWidth=cs>20?2:1.5;g.beginPath();g.moveTo(px+q,py+q);g.lineTo(px+cs-q-2,py+cs-q-2);g.moveTo(px+cs-q-2,py+q);g.lineTo(px+q,py+cs-q-2);g.stroke()}
        else{g.fillStyle=v===1?'rgba(241,236,226,.85)':'rgba(241,236,226,.3)';g.beginPath();g.arc(px+c,py+c,Math.max(2,cs*.12),0,7);g.fill()}}
      if(F&&F.last){g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(ox+F.last[0]*cs,oy+F.last[1]*cs,cs-gap,cs-gap)}
      if(o.hover){g.strokeStyle=YEL;g.lineWidth=3;g.strokeRect(ox+o.hover[0]*cs,oy+o.hover[1]*cs,cs-gap,cs-gap)}
      if(o.dim){g.fillStyle='rgba(8,20,34,.6)';g.fillRect(ox-1,oy-1,N*cs+2,N*cs+2);ag.txt(g,o.dim,ox+N*cs/2,oy+N*cs/2,Math.min(48,N*cs/6),'rgba(241,236,226,.8)')}}
    function drawPlace(C,g,L){var G=L.g,N=S.N,D=S.drag;
      ag.txt(g,'PLACE TA FLOTTE',L.title[0],L.title[1],L.P?30:36,CR);ag.mono(g,S.msg||'',L.title[0],L.msgY,13,YEL);
      drawBoard(g,null,G.x,G.y,G.cs,{labels:true,ships:S.pl,skip:D?D.i:-1,sel:S.sel});
      if(D&&D.moved&&D.inGrid){var c=cellsOf(D.cand);g.fillStyle=D.ok?'rgba(63,224,154,.35)':'rgba(226,54,27,.4)';c.forEach(function(q){if(q[0]>=0&&q[1]>=0&&q[0]<N&&q[1]<N)g.fillRect(G.x+q[0]*G.cs,G.y+q[1]*G.cs,G.cs-2,G.cs-2)})}
      var items=dockItems(L);ag.mono(g,items.length||D&&D.from==='dock'?'AU PORT · glisse-les sur la grille':'TOUS TES NAVIRES SONT PLACÉS',L.dock.x+L.dock.w/2,L.dock.y,11,'rgba(241,236,226,.6)');
      items.forEach(function(it){shipRR(g,it.x-3,it.y-3,S.pl[it.i].len,true,it.dc,'#8a929c');if(S.bad&&S.bad.i===it.i&&performance.now()-S.bad.t<450){g.strokeStyle=RED;g.lineWidth=3;g.strokeRect(it.x-2,it.y-2,it.w,it.h)}});
      if(D&&D.moved){var s=S.pl[D.i],cs=G.cs;shipRR(g,D.px-(D.h?D.k*cs+cs/2:cs/2),D.py-(D.h?cs/2:D.k*cs+cs/2),s.len,D.h,cs,D.ok?'#c9d1da':'#8a929c',.85)}
      var all=S.pl.every(function(s){return s.on});
      L.btns.forEach(function(b){var ok=b.id!=='ok'||all;g.fillStyle=b.id==='ok'?(all?YEL:'rgba(241,236,226,.15)'):'rgba(241,236,226,.12)';PP.ag.rr(g,b.x,b.y,b.w,b.h,8);g.fill();
        if(b.id!=='ok'){g.strokeStyle='rgba(241,236,226,.35)';g.lineWidth=2;g.stroke()}ag.mono(g,b.t,b.x+b.w/2,b.y+b.h/2,L.P?13:14,b.id==='ok'&&all?INK:ok?CR:'rgba(241,236,226,.45)')})}
    function drawPlay(C,g,L){var N=S.N,me=S.P[S.me],T=S.P[S.tgt],myTurn=S.ph==='play'&&S.turn===S.me&&me.alive;
      L.tabL.forEach(function(tb){var p=S.P[tb.i],on=tb.i===S.tgt;g.fillStyle=on?YEL:p.alive?'rgba(241,236,226,.12)':'rgba(0,0,0,.3)';PP.ag.rr(g,tb.x,tb.y,tb.w,tb.h,8);g.fill();
        var col=on?INK:p.alive?CR:'rgba(241,236,226,.35)',nmx=p.name.length>11?p.name.slice(0,10)+'…':p.name;
        ag.mono(g,nmx,tb.x+tb.w/2,tb.y+tb.h*.36,Math.min(14,tb.w/8),col);ag.mono(g,p.alive?(p.F.total-p.F.sunk)+'/'+p.F.total+' navires':'COULÉ',tb.x+tb.w/2,tb.y+tb.h*.72,10,col);
        if(S.ph==='play'&&S.turn===tb.i){g.fillStyle=RED;g.beginPath();g.arc(tb.x+10,tb.y+10,5,0,7);g.fill()}});
      if(T)drawBoard(g,T.F,L.t.x,L.t.y,L.t.cs,{labels:true,hover:myTurn&&T.alive&&!S.busy&&!touch()?S.hover:null,dim:!T.alive?'COULÉ':S.ph==='wait'?'EN ATTENTE…':null});
      var mc=L.m.cs;ag.mono(g,'TA FLOTTE',L.m.x+N*mc/2,L.m.y-(mc>=18?28:12),13,me.alive?CR:'rgba(241,236,226,.4)');
      drawBoard(g,me.F,L.m.x,L.m.y,mc,{labels:true,ships:S.pl,dim:me.alive?null:'COULÉE'});
      var bt,bc;if(S.ph==='wait'){bt='EN ATTENTE';bc='rgba(241,236,226,.6)'}else if(myTurn){bt='À TOI';bc=YEL}else if(!me.alive){bt='TU REGARDES';bc='rgba(241,236,226,.5)'}else{bt='TOUR : '+S.P[S.turn].name.toUpperCase();bc='rgba(241,236,226,.6)'}
      if(L.P)ag.txt(g,bt,L.ban[0],L.ban[1],30,bc);else if(myTurn||S.ph==='wait')ag.txt(g,bt,L.ban[0],L.ban[1],S.ph==='wait'?24:44,bc);else{ag.mono(g,me.alive?'TOUR DE':'',L.ban[0],L.ban[1]-26,12,bc);ag.txt(g,me.alive?S.P[S.turn].name.toUpperCase().slice(0,10):'TU REGARDES',L.ban[0],L.ban[1]+6,26,bc)}
      ag.mono(g,S.msg||'',L.msgP[0],L.msgP[1],12,'rgba(241,236,226,.85)');
      var Li=L.list;S.P.forEach(function(p,i){var y=Li.y+i*Li.rh+Li.rh/2,col=p.alive?CR:'rgba(241,236,226,.35)';g.fillStyle=PCOL[i%4];g.globalAlpha=p.alive?1:.35;g.beginPath();g.arc(Li.x+6,y,5,0,7);g.fill();g.globalAlpha=1;
        ag.mono(g,(i===S.me?'Toi':p.name).slice(0,L.P?12:8)+(S.ph==='play'&&S.turn===i?' ◀':''),Li.x+18,y,12,col,'left');
        ag.mono(g,S.ph==='wait'?(S.ready[i]?'prêt':'place…'):p.alive?(p.F.total-p.F.sunk)+'/'+p.F.total:'coulé',Li.x+Li.w,y,12,col,'right')})}

    PP.arcade({id:'navale',
      setup:function(C){CN=C;tok++;S={ph:'pre',P:[],N:optN(),me:0,solo:C.mode==='solo'};C.stop();
        if(C.mode==='online')C.listen(function(m){if(!S)return;if(m.t==='players'){dropGone(C);return}if(m.t!=='rel'||!m.d||!/^nv-/.test(m.d.t||''))return;var d=m.d;
          if(d.t==='nv-hi'){if(C.net.isHost&&S.cfg&&(S.ph==='place'||S.ph==='wait'))C.net.relay(S.cfg);return}
          if(d.t==='nv-cfg'){if(S.g!==d.g&&d.ids)onCfg(C,d);return}
          if(d.g!==S.g)return;
          if(d.t==='nv-ready'){S.ready[d.f]=1;checkAll(C);return}
          if(d.t==='nv-shot'){if(d.to!==S.me||!S.P[S.me].F.real)return;var res=resolveLocal(d.f,S.me,d.x,d.y);res.t='nv-res';res.g=S.g;C.net.relay(res);apply(C,res,true);return}
          if(d.t==='nv-res')apply(C,d,false)});
        C.keysText('Place ta flotte à la main ou au hasard · grille de 10 à 16 cases · de 2 à 4 joueurs');
        intro(C)},
      start:function(C){if(C.mode==='solo')startSolo(C)},
      close:function(){tok++},
      key:function(C,code,down){if(!down||!S||S.ph!=='place'||code!=='KeyR')return;if(S.drag){S.drag.h=!S.drag.h;if(S.drag.h)S.drag.k=Math.min(S.drag.k,S.pl[S.drag.i].len-1);snap(layout(C))}else if(S.sel>=0&&S.pl[S.sel].on)rotate(S.sel)},
      mouse:function(C,t,x,y){if(!S||!C.running||!S.P.length)return;var L=layout(C);
        if(S.ph==='place')return placeMouse(C,L,t,x,y);
        if(S.ph!=='play'&&S.ph!=='wait')return;
        var T=L.t,N=S.N,gx=Math.floor((x-T.x)/T.cs),gy=Math.floor((y-T.y)/T.cs);S.hover=gx>=0&&gy>=0&&gx<N&&gy<N?[gx,gy]:null;
        if(t!=='down')return;
        var tb=L.tabL.filter(function(q){return inR(q,x,y)})[0];if(tb){if(S.P[tb.i].alive&&S.tgt!==tb.i){S.tgt=tb.i;sfx.play('ui')}return}
        if(S.ph!=='play'||!S.hover||S.turn!==S.me||S.busy||!S.P[S.me].alive)return;
        var P=S.P[S.tgt];if(!P||!P.alive||S.tgt===S.me||P.F.shots[gx][gy])return;fire(C,gx,gy)},
      step:function(C){if(!S||!S.P.length)return;if(S.ph==='place'){var n=S.pl.filter(function(s){return s.on}).length;C.hud('<span>Navires placés <b>'+n+'/'+S.pl.length+'</b></span><span>'+PP.esc(S.msg||'')+'</span>')}
        else C.hud('<span>Tirs <b>'+S.count+'</b></span><span>'+PP.esc(S.msg||'')+'</span>')},
      draw:function(C){fit(C);var g=C.g,W=C.W,H=C.H,bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0f2840');bg.addColorStop(1,'#081a2c');g.fillStyle=bg;g.fillRect(0,0,W,H);
        if(!S)return;
        if(!S.P.length||S.ph==='pre'||S.ph==='spect'){var N=S.N||10,cs=Math.floor(Math.min(W,H)*.8/N);g.globalAlpha=.35;for(var x=0;x<N;x++)for(var y=0;y<N;y++){g.fillStyle=(x+y)%2?'#14466e':'#164d78';g.fillRect((W-N*cs)/2+x*cs,(H-N*cs)/2+y*cs,cs-2,cs-2)}g.globalAlpha=1;return}
        var L=layout(C);if(S.ph==='place')drawPlace(C,g,L);else drawPlay(C,g,L)}});
  })();
})();

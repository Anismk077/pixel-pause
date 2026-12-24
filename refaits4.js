/* Pixel Pause — mini-jeux refaits de zéro en 3D, lot 4 : Équilibre (le funambule) */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,K3=PP.K3,T=window.THREE;if(!K3)return;
  var RED=K3.RED,YEL=K3.YEL,BLU=K3.BLU,CR=K3.CR,INK=K3.INK,GRN=K3.GRN;

  /* =====================================================================
     ÉQUILIBRE : ton perso marche sur un fil entre les toits, une perche dans les mains.
     Le monde défile vers la caméra (S.w), le perso reste en z = 0 : lumière et ombres ne bougent pas.
     S.d = distance parcourue, S.a = inclinaison (positif : vers la droite), S.u = poussée du joueur (-1 à 1).
     ===================================================================== */
  var SEG=36,TOP=7,LP=2.25,HP=1.02,FALL=.95,DEEP=-34;
  /* ambiance de chaque traversée : ciel haut, ciel bas, soleil, force du soleil, lumière générale, fenêtres allumées */
  var MOOD=[['LE MATIN',0x4f9be0,0xbfe3f5,0xfff0d8,1.9,1.1,0],['LE MIDI',0x2f86dc,0xa9dcf5,0xffffff,2.1,1.2,0],['LE COUCHER DE SOLEIL',0x6a5aa8,0xffb27a,0xffb070,1.8,.95,.35],['LE SOIR',0x2a2f63,0xb06a8a,0xff9a8a,1.1,.8,.8],['LA NUIT',0x0b1030,0x24305c,0x9ab4ff,.9,.7,1],['L\'AUBE',0x5a78b8,0xffd0b0,0xffd8b0,1.5,1,.4]];
  /* le parcours est tiré au sort une fois : tout un salon a le même fil */
  function rng(s){return function(){s=(s*16807)%2147483647;return s/2147483647}}

  function winTex(){var c=document.createElement('canvas');c.width=64;c.height=128;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,128);var e=document.createElement('canvas');e.width=64;e.height=128;var h=e.getContext('2d');h.fillStyle='#000';h.fillRect(0,0,64,128);
    for(var y=0;y<8;y++)for(var x=0;x<4;x++){g.fillStyle=(x*7+y*5)%3?'#6d7f92':'#8fa3b5';g.fillRect(x*16+4,y*16+4,8,9);if((x*5+y*3)%4){h.fillStyle=(x+y)%3?'#ffd98a':'#ffb95a';h.fillRect(x*16+4,y*16+4,8,9)}}
    var a=new T.CanvasTexture(c),b=new T.CanvasTexture(e);a.colorSpace=b.colorSpace=T.SRGBColorSpace;a.magFilter=b.magFilter=T.NearestFilter;return [a,b]}

  /* une traversée : la tour de départ, le fil, la ville autour, les étoiles et les pigeons */
  function addSeg(S,n){var g=M3.group(S,S.w,0,0,-n*SEG),r=S.r,o={n:n,g:g,st:[],bi:[],gu:[]},i,f=SEG-TOP;
    /* tour : toit plat, muret, plots où le fil est accroché */
    var col=[0xc9785a,0xd8b088,0x8a9ab0,0xb8604a,0x7f9a86][n%5];
    M3.box(S,g,7.5,2.2,TOP-.1,col,0,-1.25,0);K3.inst(S,S.bg,null,[{x:0,y:-22.3,z:0,sx:7.5,sy:40,sz:TOP-.1,c:col}],{par:g,mat:S.bm,noShadow:true});M3.box(S,g,7.7,.16,TOP+.1,0xe6dccb,0,-.1,0);
    /* le portique disparaît une fois passé, sinon il bouche la vue */
    var ga=o.ga=M3.group(S,g);
    [-1,1].forEach(function(s){M3.box(S,g,.25,.55,TOP,0xd6c9b4,s*3.7,.24,0);M3.box(S,g,.7,.9,.35,0x5a5048,0,-.45,s*(TOP/2+.1));M3.cyl(S,ga,.05,.05,2.6,INK,s*2.9,1.3,-TOP/2+.3,{seg:6})});
    M3.box(S,ga,5.9,.62,.08,n%2?RED:BLU,0,2.45,-TOP/2+.3);var lb=K3.sprite(n?'TOUR '+n:'DÉPART','#f1ece2',.62);lb.material.depthTest=true;lb.renderOrder=0;lb.position.set(0,2.45,-TOP/2+.45);ga.add(lb);
    /* cheminée, réservoir, antenne */
    M3.box(S,g,.8,1.3,.8,0x8a4a38,-2.8,.65,1.6);M3.cyl(S,g,.62,.62,1.1,0x9a7048,2.7,1.1,1.6,{seg:12});M3.cone(S,g,.75,.5,0x6a4a34,2.7,1.9,1.6,{seg:12});
    var fl=M3.box(S,ga,1,.55,.04,YEL,3.45,2.25,-TOP/2+.3);o.fl=fl;
    /* le fil */
    var c=M3.cyl(S,g,.045,.045,f,0x2a2622,0,-.05,-SEG/2,{seg:6,r:.5});c.rotation.x=Math.PI/2;
    /* immeubles autour, en contrebas */
    var bl=[],BC=[0xd8a07a,0xc8b8a0,0x9aaac0,0xb87a68,0xa8b89a,0xe0cda8,0x8892a8];
    for(i=0;i<26;i++){var s=i%2?1:-1,row=(i>>1)%3,h=14+r()*(row?22:13),x=s*(9+row*8.5+r()*3),z=-SEG*((i>>1)/13)+r()*2;bl.push({x:x,y:DEEP+h/2,z:z,sx:5.5+r()*2,sy:h,sz:4.6+r()*1.6,c:BC[(r()*7)|0]})}
    var m=K3.inst(S,S.bg,null,bl,{par:g,mat:S.bm,noShadow:true});m.receiveShadow=false;
    /* voitures en bas : deux files par rue */
    o.car=[];for(i=0;i<8;i++)o.car.push({x:(i%2?1.6:-1.6),z:-r()*SEG,v:(i%2?-1:1)*(4+r()*4),c:K3.CONF[i%5]});
    o.cm=K3.inst(S,new T.BoxGeometry(1.3,.9,2.6),null,o.car.map(function(k){return {x:k.x,y:DEEP+.5,z:k.z,c:k.c}}),{par:g,noShadow:true});
    /* étoiles à toucher avec le bout de la perche (on se penche), ou en sautant */
    var a0=TOP/2+4,z=a0,k=0,side=r()<.5?-1:1;
    while(z<SEG-TOP/2-2.5){var t=r(),q;
      if(n>0&&t<.17+Math.min(.16,n*.03)){q=M3.group(S,g,0,0,-z);pigeon(S,q);o.bi.push({g:q,z:z});z+=5.2}
      else if(t<.36){star(S,o,g,0,2.55,z,0);z+=4.6}
      else{side=r()<.75?-side:side;for(k=0;k<3&&z<SEG-TOP/2-2;k++){star(S,o,g,side*2.42,.36,z,side);z+=.95}z+=3.1-Math.min(1,n*.12)}}
    if(n>0){o.gu.push({z:8+r()*7,s:r()<.5?-1:1});if(n>1)o.gu.push({z:20+r()*7,s:r()<.5?-1:1})}
    if(n>1)o.pg={z:11+r()*12,s:r()<.5?-1:1};
    S.seg.push(o)}
  function star(S,o,g,x,y,z,side){var m=new T.Mesh(S.sg,S.sm);m.position.set(x,y,-z);m.castShadow=false;g.add(m);o.st.push({m:m,x:x,y:y,z:z,s:side})}
  function pigeon(S,par){var b=M3.sph(S,par,.2,0x8a94a6,0,.26,0,{seg:10});b.scale.set(.8,.85,1.25);M3.sph(S,par,.12,0x5f7a8a,0,.5,.2,{seg:8});M3.cone(S,par,.04,.12,YEL,0,.49,.34,{seg:6}).rotation.x=Math.PI/2;[-1,1].forEach(function(s){M3.sph(S,par,.028,INK,s*.07,.54,.29,{seg:6});M3.cyl(S,par,.015,.015,.14,RED,s*.06,.06,0,{seg:4})});
    var w=[-1,1].map(function(s){var q=M3.group(S,par,s*.14,.32,0),e=M3.sph(S,q,.17,0x6f7a8e,s*.08,0,-.02,{seg:8});e.scale.set(.5,.75,1.35);return q});par.w=w;return par}

  function mood(S,n,k){var a=MOOD[(n+MOOD.length-1)%MOOD.length],b=MOOD[n%MOOD.length];if(n===0)a=b;var L=function(i){return new T.Color(a[i]).lerp(new T.Color(b[i]),k)},N=function(i){return a[i]+(b[i]-a[i])*k},hi=L(1),lo=L(2),g=S.dome.geometry,p=g.attributes.position,c=g.attributes.color,q=new T.Color();
    for(var i=0;i<p.count;i++){q.copy(lo).lerp(hi,Math.pow(K.clamp((p.getY(i)+12)/110,0,1),.7));c.setXYZ(i,q.r,q.g,q.b)}c.needsUpdate=true;S.scene.background.copy(lo);S.scene.fog.color.copy(lo);S.sun.color.copy(L(3));S.sun.intensity=N(4);S.hemi.intensity=N(5);S.bm.emissiveIntensity=N(6)*1.1}

  function drop(S,C){if(S.fall>0)return;S.fall=1.25;S.vy=0;S.life--;K.sfx('lose');C.shake(8);K3.label(S,0,2.6,0,S.life?'OUPS !':'AÏE !','#ffffff',1.1);S.pp=null}
  function jump(S){if(S.fall>0||S.y>0||S.saf>0)return;S.vy=5.4;S.y=.001;K.sfx('tick')}

  K3.game({id:'mjequilibre',fov:58,camK:7,
    intro:'Marche sur le fil d\'un toit à l\'autre sans tomber. <b>Penche-toi à gauche ou à droite</b> pour garder l\'équilibre, et touche les étoiles avec le bout de ta perche. <b>Saute</b> par-dessus les pigeons. Attention aux coups de vent : penche-toi contre lui ! Chaque toit te laisse souffler. 3 vies.',
    keys:'<kbd>←</kbd> <kbd>→</kbd> ou la souris : se pencher · <kbd>Espace</kbd> ou clic : sauter (au doigt : glisse pour te pencher, tape pour sauter)',
    init:function(S,C){K3.world(S,{sky:MOOD[0][2],top:MOOD[0][1],ground:false,near:38,far:118,shadow:9,lx:6,lz:7});S.hemi=S.scene.children.filter(function(o){return o.isHemisphereLight})[0];
      S.r=rng(1+Math.floor(Math.random()*2e9));var tx=winTex();S.bg=new T.BoxGeometry(1,1,1);var uv=S.bg.attributes.uv,nm=S.bg.attributes.normal;for(var i=0;i<uv.count;i++)if(Math.abs(nm.getY(i))>.5)uv.setXY(i,.02,.01);else uv.setXY(i,uv.getX(i),uv.getY(i)*2);tx.forEach(function(t){t.wrapT=T.RepeatWrapping});
      S.bm=new T.MeshStandardMaterial({color:0xffffff,map:tx[0],emissive:0xffffff,emissiveMap:tx[1],emissiveIntensity:0,roughness:.9});
      S.sm=new T.MeshStandardMaterial({color:YEL,emissive:0xa87400,roughness:.4});
      var sh=new T.Shape();for(i=0;i<10;i++){var a=i*Math.PI/5+Math.PI/2,q=i%2?.15:.34;sh[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}S.sg=new T.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false});S.sg.translate(0,0,-.05);
      /* la rue, tout en bas */
      var gr=new T.Mesh(new T.PlaneGeometry(260,300),M3.mat(S,0x6f7a68,1));gr.rotation.x=-Math.PI/2;gr.position.y=DEEP-.05;S.scene.add(gr);var rd=new T.Mesh(new T.PlaneGeometry(7,300),M3.mat(S,0x3a3d44,1));rd.rotation.x=-Math.PI/2;rd.position.y=DEEP;S.scene.add(rd);
      S.ln=[];for(i=0;i<22;i++)S.ln.push({z:-i*7});S.lm=K3.inst(S,new T.BoxGeometry(.25,.02,3),0xe6dccb,S.ln.map(function(l){return {y:DEEP+.03,z:l.z}}),{noShadow:true});
      S.cl=K3.clouds(S,8,14,-70,150);
      S.w=M3.group(S);S.seg=[];for(i=0;i<4;i++)addSeg(S,i);
      /* le perso et sa perche */
      S.pv=M3.group(S);S.p=M3.perso(S,{par:S.pv,scale:.8});S.p.sh.visible=false;S.pole=M3.group(S,S.pv,0,HP,-.42);var b=M3.cyl(S,S.pole,.035,.035,LP*2,0xf1ece2,0,0,0,{seg:8});b.rotation.z=Math.PI/2;[-1,1].forEach(function(s){for(var j=0;j<3;j++){var e=M3.cyl(S,S.pole,.045,.045,.22,j%2?CR:RED,s*(LP-.12-j*.22),0,0,{seg:8});e.rotation.z=Math.PI/2}M3.sph(S,S.pole,.075,RED,s*LP,0,0,{seg:10})});
      S.pb=M3.group(S,S.pole);pigeon(S,S.pb);S.pb.visible=false;
      /* traits de vent */
      S.wl=[];for(i=0;i<26;i++)S.wl.push({x:K.rnd(-9,9),y:K.rnd(-2,5),z:K.rnd(-14,3),v:K.rnd(.7,1.3)});S.wm=K3.inst(S,new T.BoxGeometry(1,.025,.025),null,S.wl.map(function(){return {s:0}}),{noShadow:true,mat:new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,toneMapped:false})});
      S.d=-1.5;S.max=0;S.a=0;S.va=0;S.u=0;S.y=0;S.vy=0;S.life=3;S.nst=0;S.tw=0;S.fall=0;S.saf=0;S.wd=0;S.wt=0;S.ws=0;S.pp=null;S.cb=0;S.ct=0;S.pt=null;S.ux=null;S.pts=0;S.md=0;S.mk=1;S.n0=0;mood(S,0,1)},
    view:function(S,C,k){var f=S.fall>0?Math.min(0,S.y):0;M3.cam(C,S.a*.9,3.15+f*.35+S.y*.25,5.7,S.a*.5,.75+f*.8,-3.2,k);C.cam.rotation.z-=S.a*.13},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Distance <b>'+Math.floor(S.max)+' m</b></span><span>Étoiles <b>'+S.nst+'</b></span>'},
    step:function(S,C,dt){var p=S.p,P=p.P,i,seg=Math.max(0,Math.floor((S.d+SEG/2)/SEG)),loc=S.d-seg*SEG,roof=Math.abs(loc)<TOP/2,lv=S.d/SEG;
      /* ce que veut le joueur */
      var kx=(C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0);if(kx)S.ux=null;var want=kx||(S.ux!=null?S.ux:0);S.u+=(want-S.u)*Math.min(1,dt*(kx?9:12));
      if(S.fall>0){S.fall-=dt;S.vy-=13*dt;S.y+=S.vy*dt;S.a+=(S.a>0?1:-1)*2.6*dt;
        if(S.fall<=0){if(S.life<=0){S.end('Tu as marché <b>'+Math.floor(S.max)+' m</b> et passé <b>'+S.tw+'</b> tour'+(S.tw>1?'s':'')+'.<br>Étoiles : <b>'+S.nst+'</b> · Score <b>'+S.score+'</b>');return}
          S.d=Math.max(0,S.d-3);S.a=0;S.va=0;S.y=0;S.vy=0;S.saf=1.6;S.wd=0;S.wt=0;S.u=0;S.pb.visible=false;S.seg.forEach(function(o){o.bi=o.bi.filter(function(b){if(Math.abs(o.n*SEG+b.z-S.d)<9){o.g.remove(b.g);return false}return true})})}}
      else{
        var v=(2.35+Math.min(1.25,lv*.13))*(S.saf>1?0:1);S.d+=v*dt;
        /* le vent : prévenu une seconde avant, puis il souffle */
        S.seg.forEach(function(o){o.gu.forEach(function(q){if(!q.k&&S.d>o.n*SEG+q.z){q.k=1;S.ws=q.s;S.wt=2.9;K.sfx('tick')}});if(o.pg&&!o.pg.k&&S.d>o.n*SEG+o.pg.z&&!S.pp){o.pg.k=1;S.pp={s:o.pg.s,t:-1.1}}});
        var wf=0;if(S.wt>0){S.wt-=dt;if(S.wt<1.8)wf=S.ws*Math.sin(Math.max(0,S.wt)/1.8*Math.PI)*(1.5+Math.min(1.7,lv*.14))}S.wd+=(wf-S.wd)*Math.min(1,dt*8);
        /* un pigeon se pose au bout de la perche : il pèse d'un côté, un saut le fait partir */
        var pw=0;if(S.pp){S.pp.t+=dt;var pt=S.pp.t;S.pb.visible=true;if(pt<0){S.pb.position.set(S.pp.s*(LP-.1-pt*4),.02-pt*3,-pt*2)}else if(pt<6&&!S.pp.go){S.pb.position.set(S.pp.s*(LP-.12),.02,0);pw=S.pp.s*.85}else{if(!S.pp.go)S.pp.go=pt;var e=pt-S.pp.go;S.pb.position.set(S.pp.s*(LP+e*3.5),e*4,-e*3);if(e>1.3){S.pp=null;S.pb.visible=false}}S.pb.w.forEach(function(w,j){w.rotation.z=(j?1:-1)*(pt>0&&S.pp&&!S.pp.go?0:Math.sin(S.t*28)*1.1)})}
        /* l'équilibre : on tombe du côté où on penche, le joueur pousse dans l'autre sens */
        if(roof||S.saf>0){S.saf=Math.max(0,S.saf-dt);S.a+=(S.u*.14-S.a)*Math.min(1,dt*6);S.va=0}
        else{var gk=(1.2+Math.min(3.6,lv*.23))*(S.y>0?.35:1);S.va+=(gk*Math.sin(S.a)+S.u*4.3+S.wd+pw+Math.sin(S.t*1.3+S.sw)*.28)*dt;S.va*=Math.exp(-1.25*dt);S.a+=S.va*dt}
        if(S.sw==null)S.sw=S.r()*6;
        /* saut */
        if(S.y>0){S.vy-=13.5*dt;S.y+=S.vy*dt;if(S.y<=0){S.y=0;S.vy=0;if(!roof)S.va+=S.a*1.1;K3.burst(S,0,.05,0,CR,{n:5,sp:1,up:1,s:.06})}}
        if(Math.abs(S.a)>FALL){drop(S,C);return}
        /* passage d'une tour */
        if(roof&&seg>S.tw){S.tw=seg;S.pts+=25;S.mk=0;S.md=seg;K.sfx('win');K3.burst(S,0,2.2,-1.6,K3.CONF,{n:46,sp:4.5,up:5,s:.15,sx:4});K3.label(S,0,3.1,-2,'TOUR '+seg+'  +25','#f3c623',1);addSeg(S,S.seg[S.seg.length-1].n+1);if(S.seg[0].n<seg-1){var od=S.seg.shift();od.g.traverse(function(m){if(m.geometry&&m.geometry!==S.bg&&m.geometry!==S.sg)m.geometry.dispose();if(m.isSprite){m.material.map.dispose();m.material.dispose()}});S.w.remove(od.g)}}
        if(S.d>S.max)S.max=S.d}
      if(S.mk<1){S.mk=Math.min(1,S.mk+dt/2.5);mood(S,S.md,S.mk)}
      /* pose */
      S.w.position.z=S.d;S.pv.position.y=Math.max(-40,S.y);S.pv.rotation.z=-S.a;S.pole.rotation.z=-S.u*.2-Math.sin(S.t*2.1)*.015;p.yaw=0;p.g.rotation.y=0;M3.anim(p,dt,{walk:S.fall<=0&&S.y<=0&&!(S.saf>1),speed:.8});
      if(P){if(S.fall>0){M3.arms(p,2.6+Math.sin(S.t*22)*.5,-.5,2.6-Math.sin(S.t*22)*.5,.5)}else M3.arms(p,.95+S.u*.12,-.28,.95-S.u*.12,.28);if(S.y>0){P.legs[0].rotation.x=.9;P.legs[1].rotation.x=.5;P.knees[0].rotation.x=-1.2;P.knees[1].rotation.x=-1}}
      S.pole.visible=!(S.fall>0&&S.fall<.9);if(S.saf>0&&S.life<3)S.pv.visible=S.saf<.15||Math.floor(S.t*11)%2===0;else S.pv.visible=true;
      /* étoiles et pigeons */
      var ca=Math.cos(S.a),sa=Math.sin(S.a),pa=S.a+S.u*.2;
      S.seg.forEach(function(o){var at=S.d-o.n*SEG;o.ga.visible=at<TOP/2+.4;o.fl.rotation.y=Math.sin(S.t*5+o.n)*.35;o.fl.scale.x=1+Math.abs(S.wd)*.12;
        o.st=o.st.filter(function(s){s.m.rotation.y+=dt*3;if(S.fall>0||s.z>at+1.2||s.z<at-.9)return true;var hx=HP*sa,hy=S.y+HP*ca,ok;if(s.s){var tx=hx+s.s*LP*Math.cos(pa),ty=hy-s.s*LP*Math.sin(pa);ok=Math.abs(s.z-at-.42)<.6&&Math.hypot(tx-s.x,ty-s.y)<.62}else ok=Math.abs(s.z-at)<.55&&S.y>.42;
          if(!ok)return true;S.cb=S.ct>0?Math.min(5,S.cb+1):1;S.ct=2.2;S.nst++;var g=(s.s?8:12)+(S.cb-1)*2;S.pts+=g;K.sfx('pickup');K3.label(S,s.x,s.y+.7,-.4,'+'+g,'#f3c623',.55);K3.burst(S,s.x,s.y,-.4,[YEL,CR],{n:10,sp:2.5,up:2.5,s:.1});o.g.remove(s.m);return false});
        o.bi=o.bi.filter(function(b){if(b.fly!=null){b.fly+=dt;b.g.position.x+=b.dx*4*dt;b.g.position.y+=4*dt;b.g.w.forEach(function(w,j){w.rotation.z=(j?1:-1)*Math.sin(S.t*28)*1.1});if(b.fly>2){o.g.remove(b.g);return false}return true}
          b.g.rotation.y=Math.sin(S.t*1.4+b.z)*.5;var q=b.z-at;if(S.fall<=0&&Math.abs(q)<.42){if(S.y<.3){b.fly=0;b.dx=S.r()<.5?-1:1;S.va+=(S.a>0?1:-1)*1.25;K.sfx('hurt');C.shake(5);K3.label(S,0,2.4,0,'ROUCOU !','#ffffff',.8);K3.burst(S,0,.4,-.2,[0x8a94a6,CR],{n:14,sp:2,up:3,g:4,s:.1})}else if(!b.ok){b.ok=1;S.pts+=10;K3.label(S,0,2.6,-.4,'+10','#3fe09a',.6);K.sfx('eat')}}return true});
        o.car.forEach(function(c,j){c.z+=c.v*dt;if(c.z>4)c.z-=SEG;if(c.z<-SEG+4)c.z+=SEG;K3.put(o.cm,j,{x:c.x,y:DEEP+.5,z:c.z})})});
      S.ct=Math.max(0,S.ct-dt);S.ln.forEach(function(l,j){K3.put(S.lm,j,{y:DEEP+.03,z:((l.z+S.d)%154+154)%154-140})});S.cl.position.x=Math.sin(S.t*.03)*20;
      var wk=Math.abs(S.wd);S.wl.forEach(function(l,j){if(wk>.15){l.x+=S.ws*l.v*16*dt;if(l.x>10)l.x=-10;if(l.x<-10)l.x=10}K3.put(S.wm,j,wk>.15?{x:l.x,y:l.y,z:l.z,sx:.9*l.v*wk,sy:1,sz:1}:{s:0})});
      S.score=Math.floor(S.max*4)+S.pts;
      /* infos dans l'image */
      K3.say(S,'l','<span class="tag">'+K3.hearts(S.life,3)+'</span>');
      var tip=S.wt>0&&S.fall<=0?'<span class="tag big" style="background:#e2361b">'+(S.ws>0?'VENT →':'← VENT')+'</span>':S.pp&&S.pp.t>0&&!S.pp.go?'<span class="tag">Un pigeon sur ta perche : saute !</span>':roof&&seg===0?'<span class="tag">Penche-toi du côté opposé quand tu tombes</span>':roof&&S.tw?'<span class="tag">'+MOOD[seg%MOOD.length][0]+'</span>':'';
      var h=K.clamp(.5+S.a/FALL/2,0,1);K3.say(S,'b',tip+'<div class="bar">'+'<u style="left:30%;width:40%"></u><s style="left:'+(Math.round(h*200)/2)+'%;background:'+(Math.abs(S.a)>FALL*.6?'#e2361b':'#f1ece2')+'"></s></div>')},
    key:function(S,k,down,C,e){if((k==='Space'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ')&&down&&!(e&&e.repeat)){jump(S);if(S.pp&&S.pp.t>0&&!S.pp.go){S.pp.go=S.pp.t;S.pts+=10;K3.label(S,S.pp.s*2,2,0,'OUSTE ! +10','#3fe09a',.6)}}},
    /* souris : la position à l'écran penche. Doigt : on glisse à partir de l'endroit touché, une tape courte fait sauter. */
    mouse:function(S,t,x,y,C){var touch=document.body.classList.contains('pp-touch');
      if(!touch){if(t==='down'){this.key(S,'Space',true,C);return}if(t==='move'){var q=(x-480)/300;S.ux=K.clamp(Math.abs(q)<.05?0:q,-1,1)}return}
      if(t==='down'){S.pt={x:x,t:S.t,m:0};S.ux=0}else if(t==='move'&&S.pt){S.pt.m=Math.max(S.pt.m,Math.abs(x-S.pt.x));S.ux=K.clamp((x-S.pt.x)/170,-1,1)}else if(t==='up'&&S.pt){if(S.t-S.pt.t<.22&&S.pt.m<28)this.key(S,'Space',true,C);S.pt=null;S.ux=null}}});
})();

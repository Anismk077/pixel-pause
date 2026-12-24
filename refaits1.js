/* Pixel Pause — mini-jeux refaits de zéro en 3D, lot 1 : Pompiers, Serveur, Bille, Barbouille */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,K3=PP.K3,T=window.THREE;if(!K3)return;
  var RED=K3.RED,YEL=K3.YEL,BLU=K3.BLU,GRN=K3.GRN,CR=K3.CR,INK=K3.INK,WOOD=K3.WOOD,PUR=K3.PUR,ORA=K3.ORA;
  function mmss(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}

  /* =====================================================================
     POMPIERS : on conduit le camion dans le quartier, la lance arrose toute seule la maison en feu la plus proche
     ===================================================================== */
  var PC=5,PR=3,PS=8,PT=120,PMAX=5,FL=1.6;/* colonnes, rangées, pas, durée, maisons perdues max, niveau où un chat est coincé */
  function hx(i){return (i%PC-2)*PS}function hz(i){return (Math.floor(i/PC)-1)*PS}
  function house(S,i){
    var x=hx(i),z=hz(i),g=M3.group(S,null,x,0,z),wall=[0xf3e2c0,0xe8c9a0,0xdfe6ea,0xf0d0c0,0xd8e2c0][(i*7)%5],roof=[0xb5432e,0x7a4a3a,0x3f6a8a,0x8a3a4a][(i*5)%4],h=2+(i*3%3)*.35;
    M3.box(S,g,3.4,h,3.2,wall,0,h/2,0);var r=M3.cone(S,g,2.85,1.5,roof,0,h+.75,0,{seg:4});r.rotation.y=Math.PI/4;
    M3.box(S,g,.5,1.1,.5,0x8a5a4a,.9,h+1,-.4);M3.box(S,g,.75,1.25,.1,0x6a3a22,0,.62,1.62);
    [-1.1,1.1].forEach(function(a){M3.box(S,g,.7,.7,.08,0x7ec0e0,a,1.25,1.62);M3.box(S,g,.86,.1,.16,CR,a,.86,1.66)});
    var fl=M3.group(S,g,0,h+.2,0),fs=[];for(var k=0;k<5;k++){var f=new T.Mesh(new T.ConeGeometry(.55,1.7,7),K3.glow(S,[ORA,YEL,0xff5a1f][k%3]));f.position.set([-1,.9,0,-.5,.7][k],.5,[.4,.7,-.4,1.2,-.9][k]);fl.add(f);fs.push(f)}
    g.scale.y=.86;fl.visible=false;
    var cat=M3.group(S,g,-.9,h+1,.8);M3.sph(S,cat,.22,0x3a3632,0,.2,0,{seg:8});M3.sph(S,cat,.17,0x3a3632,0,.48,.08,{seg:8});[-.09,.09].forEach(function(a){M3.cone(S,cat,.06,.13,0x3a3632,a,.66,.08,{seg:4});M3.sph(S,cat,.03,YEL,a,.5,.24,{seg:6})});cat.visible=false;
    return {x:x,z:z,h:h,g:g,fl:fl,fs:fs,cat:cat,f:0,lost:false,saved:false,sm:0}}
  function truck(S){
    var g=M3.group(S,null,0,0,4),b=M3.group(S,g);var cc=S.skin&&S.skin.v||RED,cm={r:.4,m:S.skin&&S.skin.m||0};M3.box(S,b,1.25,.8,1.7,cc,0,.8,.45,cm);M3.box(S,b,1.25,1.05,.85,cc,0,.92,-.85,cm);M3.box(S,b,1.1,.45,.1,0x9fd8f0,0,1.12,-1.27,{r:.2});M3.box(S,b,1.29,.12,2.6,CR,0,.62,0);
    [-.62,.62].forEach(function(x){M3.box(S,b,.06,.35,.5,0x9fd8f0,x,1.15,-.85,{r:.2})});[-.22,.22].forEach(function(x){M3.box(S,b,.06,.06,1.9,0xc9c6c0,x,1.42,.5)});for(var i=0;i<5;i++)M3.box(S,b,.44,.05,.06,0xc9c6c0,0,1.42,-.3+i*.4);
    var wh=[];[[-.62,-.85],[.62,-.85],[-.62,.8],[.62,.8]].forEach(function(p){var w=M3.cyl(S,b,.32,.32,.24,INK,p[0],.32,p[1],{seg:14});w.rotation.z=Math.PI/2;M3.cyl(S,w,.14,.14,.26,0xc9c6c0,0,0,0,{seg:8});wh.push(w)});
    var li=[-.3,.3].map(function(x,k){return M3.box(S,b,.3,.16,.22,K3.glow(S,k?0x3f8aff:0xff4030),x,1.54,-.85)});
    var tu=M3.group(S,g,0,1.55,.5);M3.cyl(S,tu,.2,.26,.25,0x5a5856,0,0,0);var no=M3.cyl(S,tu,.09,.12,.9,YEL,0,.18,-.4,{r:.3,m:.4});no.rotation.x=-Math.PI/2+.3;
    g.scale.setScalar(1.22);return {g:g,b:b,wh:wh,li:li,tu:tu,vx:0,vz:0}}
  function pbl(x,z){for(var i=0;i<PC*PR;i++)if(Math.abs(x-hx(i))<2.75&&Math.abs(z-hz(i))<2.75)return true;return Math.abs(x)>21.4||Math.abs(z)>13.4}
  function ignite(S,h,v){if(!h||h.f>0||h.lost)return false;h.f=v||.35;h.saved=false;K.sfx('count');return true}
  K3.game({id:'mjpompiers',fov:40,camK:3,
    intro:'Conduis le camion dans le quartier : la lance arrose toute seule la maison en feu la plus proche. Le feu grandit, puis saute chez les voisins ! Ta citerne se vide : passe près d\'une <b>borne bleue</b> pour la remplir. Sauve les chats coincés sur les toits. '+PMAX+' maisons perdues et c\'est fini.',
    keys:'Flèches / ZQSD, ou maintiens le clic (ou le doigt) là où tu veux aller',
    init:function(S){K3.world(S,{sky:0xbfe3f2,top:0x5aa9e0,ground:0x86b862,near:60,far:130,shadow:26});
      M3.box(S,null,44,.06,28,0x5f6168,0,0,0,{noShadow:true});
      var side=[],dash=[],i,x,z;for(i=0;i<PC*PR;i++){side.push({x:hx(i),y:.09,z:hz(i)})}K3.inst(S,new T.BoxGeometry(4.9,.14,4.9),0xc4beb0,side);K3.inst(S,new T.BoxGeometry(4.3,.16,4.3),0x8fbf68,side.map(function(e){return {x:e.x,y:.1,z:e.z}}));
      for(z=-12;z<=12;z+=8)for(x=-20;x<=20;x+=2)dash.push({x:x,y:.05,z:z});for(x=-20;x<=20;x+=8)for(z=-11;z<=11;z+=2)if(Math.abs(Math.abs(z)-12)>1&&Math.abs(Math.abs(z)-4)>1)dash.push({x:x,y:.05,z:z,ry:Math.PI/2});K3.inst(S,new T.BoxGeometry(.9,.02,.12),CR,dash,{noShadow:true});
      var tr=[];for(i=0;i<34;i++){var s=i%2?1:-1;tr.push(i<22?[-26+i*2.5,s>0?17+i%3*2:-17-i%4*2,1.2+i%3*.3]:[s*(25+i%3*2),(i-28)*4,1.3])}K3.trees(S,tr);
      S.hyd=[[-12,-4],[12,-4],[-12,4],[12,4]].map(function(p){var g=M3.group(S,null,p[0]+1.35,0,p[1]+1.35);M3.cyl(S,g,.2,.24,.8,0x2f7fe0,0,.45,0);M3.sph(S,g,.21,0x2f7fe0,0,.88,0,{seg:10});M3.cyl(S,g,.09,.09,.62,CR,0,.6,0).rotation.z=Math.PI/2;var r=K3.ring(S,2.1,.16,BLU,.8);r.position.set(p[0],.08,p[1]);return {x:p[0],z:p[1],r:r}});
      S.h=[];for(i=0;i<PC*PR;i++)S.h.push(house(S,i));S.tk=truck(S);S.x=0;S.z=4;S.w=1;S.lost=0;S.sp=.2;S.cats=0;S.out=0;S.dn=false;S.ptr=null;S.spn=0;S.combo=0;S.jet=0},
    view:function(S,C,k){M3.cam(C,S.x*.35,27,19+S.z*.35,S.x*.35,0,S.z*.35+.6,k)},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Maisons perdues <b>'+S.lost+' / '+PMAX+'</b></span><span>Chats sauvés <b>'+S.cats+'</b></span><span>Temps <b>'+mmss(PT-S.t)+'</b></span>'},
    step:function(S,C,dt){
      if(S.t>=PT){var up=S.h.filter(function(h){return !h.lost}).length;S.add(up*10);K.sfx('win');S.win('Quartier sauvé : <b>'+up+' maisons debout</b> (+'+up*10+'), '+S.out+' feux éteints, '+S.cats+' chats.<br>Score <b>'+S.score+'</b>');return}
      /* conduite */
      var tk=S.tk,d=K3.dir(S,C,S.x,S.z),sp=9.5,k=Math.min(1,dt*7);tk.vx+=(d[0]*sp-tk.vx)*k;tk.vz+=(d[1]*sp-tk.vz)*k;
      var nx=S.x+tk.vx*dt,nz=S.z+tk.vz*dt;if(!pbl(nx,S.z))S.x=nx;else{tk.vx=0;if(d[0]&&!d[1]||Math.abs(d[0])>.6){var cz=Math.round((S.z-4)/8)*8+4,mz=K.clamp(cz-S.z,-5*dt,5*dt);if(!pbl(S.x,S.z+mz))S.z+=mz}}
      if(!pbl(S.x,nz))S.z=nz;else{tk.vz=0;if(d[1]&&!d[0]||Math.abs(d[1])>.6){var cx=Math.round((S.x-4)/8)*8+4,mx=K.clamp(cx-S.x,-5*dt,5*dt);if(!pbl(S.x+mx,S.z))S.x+=mx}}
      var v=Math.hypot(tk.vx,tk.vz);if(v>.8){var a=Math.atan2(-tk.vx,-tk.vz),c=tk.b.rotation.y;while(a-c>Math.PI)a-=6.2832;while(a-c<-Math.PI)a+=6.2832;tk.b.rotation.y+=(a-c)*Math.min(1,dt*9)}
      tk.g.position.set(S.x,0,S.z);tk.wh.forEach(function(w){w.rotation.x-=v*dt*3});var bl=Math.floor(S.t*6)%2;tk.li[0].scale.y=bl?1.5:.6;tk.li[1].scale.y=bl?.6:1.5;
      /* bornes */
      S.hyd.forEach(function(h){var on=K.dist(h.x,h.z,S.x,S.z)<2.3;h.r.scale.setScalar(1+Math.sin(S.t*5)*.05);if(on&&S.w<1){S.w=Math.min(1,S.w+dt*.75);if(Math.random()<dt*20)K3.burst(S,S.x,1.6,S.z,[BLU,0xc0ecff],{n:2,sp:1.5,up:3,s:.12});if(S.w>=1){K.sfx('pickup');K3.label(S,S.x,3,S.z,'PLEIN !','#8fdcff',.9)}}});
      /* nouveaux feux : un seul au début, puis de plus en plus */
      S.sp-=dt;if(S.sp<=0){S.sp=Math.max(3.6,7-S.t*.03);var ok=S.h.filter(function(h){return !h.lost&&!h.f});if(ok.length)ignite(S,K.pick(ok))}
      /* lance */
      var tg=null,bd=7.4;S.h.forEach(function(h){if(h.f>0){var q=K.dist(h.x,h.z,S.x,S.z);if(q<bd){bd=q;tg=h}}});
      if(tg&&S.w>0){S.w=Math.max(0,S.w-dt*.13);tg.f-=dt*1.6;var ta=Math.atan2(-(tg.x-S.x),-(tg.z-S.z));tk.tu.rotation.y=ta;S.jet-=dt;
        while(S.jet<=0){S.jet+=.018;var u=Math.random();K3.burst(S,S.x+(tg.x-S.x)*u,1.8+(tg.h-.6)*u+Math.sin(u*Math.PI)*1.6,S.z+(tg.z-S.z)*u,[0x6fd0ff,0xffffff,BLU],{n:1,sp:.5,up:.4,g:6,s:.26,l:.3})}
        S.snd=(S.snd||0)-dt;if(S.snd<=0){S.snd=.16;K.sfx('tick')}
        if(tg.f<=0){tg.f=0;S.out++;var pts=10+(tg.cat.visible?15:0);S.add(pts);if(tg.cat.visible){S.cats++;K3.label(S,tg.x,tg.h+3,tg.z,'CHAT SAUVÉ +'+pts,'#3fe09a',1.5)}else K3.label(S,tg.x,tg.h+3,tg.z,'+'+pts,'#f3c623',1.2);K3.burst(S,tg.x,tg.h+1,tg.z,K3.CONF,{n:18,sp:4,up:6});K.sfx('pickup')}}
      else if(tg&&S.w<=0){S.dry=(S.dry||0)-dt;if(S.dry<=0){S.dry=1.6;K.sfx('hurt');K3.label(S,S.x,3,S.z,'CITERNE VIDE','#ff8a6a',1.2)}}
      /* le feu grandit et saute */
      for(var i=0;i<S.h.length;i++){var h=S.h[i];h.fl.visible=h.f>0;h.cat.visible=h.f>FL&&!h.lost;if(!h.f)continue;h.f+=dt*(.12+S.t*.0004);
        h.fs.forEach(function(m,j){var s=K.clamp(h.f-j*.42,0,1.25);m.visible=s>.02;m.scale.set(s,s*(1+Math.sin(S.t*13+j*2+i)*.22),s);m.position.y=.4+s*.4});h.fl.scale.setScalar(.8+h.f*.16);
        h.sm-=dt;if(h.sm<=0){h.sm=.32-h.f*.05;K3.burst(S,h.x,h.h+2,h.z,[0x4a4846,0x6a6866],{n:1,sp:.5,up:3,g:-1,s:.55,l:1.3,sx:2,sz:2})}
        if(h.cat.visible)h.cat.position.y=h.h+1+Math.abs(Math.sin(S.t*8))*.25;
        if(h.f>1.5&&Math.random()<dt*(.05+S.t*.0004)){var cc=i%PC,rr=Math.floor(i/PC),nb=[[cc+1,rr],[cc-1,rr],[cc,rr+1],[cc,rr-1]].filter(function(q){return q[0]>=0&&q[1]>=0&&q[0]<PC&&q[1]<PR}),q=K.pick(nb);ignite(S,S.h[q[1]*PC+q[0]])}
        if(h.f>=3){h.f=0;h.lost=true;h.fl.visible=false;h.cat.visible=false;S.lost++;h.g.traverse(function(o){if(o.isMesh&&o.material.isMeshStandardMaterial)o.material=M3.mat(S,0x2c2927)});h.g.scale.y=.55;K.sfx('crash');C.shake(7);K3.burst(S,h.x,2,h.z,[INK,0x5a5856,ORA],{n:40,sp:6,up:7,s:.3});C.pop('Maison perdue !','#e2361b','46px');
          if(S.lost>=PMAX){S.end('Trop de maisons perdues après <b>'+mmss(S.t)+'</b>. '+S.out+' feux éteints, '+S.cats+' chats sauvés.<br>Score <b>'+S.score+'</b>');return}}}
      var n=S.h.filter(function(h){return h.f>0}).length;K3.say(S,'t',n?'<span class="tag" style="background:#e2361b">'+n+(n>1?' maisons en feu':' maison en feu')+'</span>':'<span class="tag">Tout est calme</span>');K3.say(S,'b',K3.bar(S.w<.2?'Citerne : va à une borne bleue !':'Citerne',S.w));M3.follow(S,0,0)},
    mouse:K3.hold});

  /* =====================================================================
     SERVEUR : ton perso court entre le bar et les tables
     ===================================================================== */
  var DR=[{n:'Fraise',c:RED},{n:'Citron',c:YEL},{n:'Myrtille',c:0x4a6af0},{n:'Menthe',c:0x35c07a}],DH=['#e2361b','#f3c623','#4a6af0','#35c07a'],ST=120,SMAX=5;
  var TB=[[-6.2,-.4],[0,-.4],[6.2,-.4],[-6.2,4.4],[0,4.4],[6.2,4.4]];
  function glass(S,par,i,x,y,z,s){var g=M3.group(S,par,x,y,z);M3.cyl(S,g,.17,.12,.42,DR[i].c,0,.21,0,{r:.2,seg:12});M3.cyl(S,g,.185,.18,.06,0xffffff,0,.44,0,{r:.2,seg:12});var st=M3.cyl(S,g,.02,.02,.36,CR,.06,.58,0,{seg:5});st.rotation.z=-.3;g.scale.setScalar(s||1);return g}
  function bubble(){var c=document.createElement('canvas');c.width=256;c.height=192;var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;var s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));s.scale.set(2.3,1.72,1);s.renderOrder=5;s.userData={c:c,t:t,k:''};return s}
  function drawB(b,want,p,mood){var k=want.join()+'|'+Math.round(p*20);if(b.userData.k===k)return;b.userData.k=k;var c=b.userData.c,g=c.getContext('2d');g.clearRect(0,0,256,192);var w=want.length>1?210:140,x0=128-w/2;
    g.fillStyle='#fffdf6';g.strokeStyle='#141210';g.lineWidth=8;PP.ag.rr(g,x0,8,w,140,22);g.fill();g.stroke();g.beginPath();g.moveTo(108,146);g.lineTo(128,184);g.lineTo(148,146);g.closePath();g.fill();g.stroke();g.fillRect(110,138,36,10);
    want.forEach(function(d,i){var x=128+(i-(want.length-1)/2)*82;g.fillStyle=DH[d];g.lineWidth=6;g.beginPath();g.moveTo(x-26,28);g.lineTo(x+26,28);g.lineTo(x+18,100);g.lineTo(x-18,100);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x-14,38,8,46);g.beginPath();g.moveTo(x+6,28);g.lineTo(x+18,12);g.stroke()});
    g.fillStyle='#d8d0c0';g.fillRect(x0+16,114,w-32,18);g.fillStyle=p>.55?'#35c07a':p>.28?'#f3a623':'#e2361b';g.fillRect(x0+16,114,(w-32)*p,18);b.userData.t.needsUpdate=true}
  function carry(S){S.tr.children.slice(1).forEach(function(o){S.tr.remove(o)});S.hand.forEach(function(d,i){glass(S,S.tr,d,[-.2,.2,0][i],.04,[.08,.08,-.2][i],.85)})}
  K3.game({id:'mjserveur',fov:40,
    intro:'C\'est le coup de feu ! Passe devant une machine du bar pour prendre une boisson (3 maximum sur ton plateau), puis va à la table qui l\'a commandée : tu sers tout seul. Plus tu es rapide, plus le pourboire est gros. '+SMAX+' clients partis fâchés et c\'est fini.',
    keys:'Flèches / ZQSD, ou clique (touche) la machine ou la table où aller',
    init:function(S){K3.world(S,{sky:0xf3d6ae,top:0xe8a878,ground:0xb98d62,near:40,far:90,shadow:15});
      var fl=[],i,j;for(i=0;i<16;i++)for(j=0;j<13;j++)fl.push({x:-11.25+i*1.5,y:.02,z:-8+j*1.5,c:(i+j)%2?0xe9d9bd:0xb5533c});K3.inst(S,new T.BoxGeometry(1.48,.06,1.48),null,fl,{noShadow:true});
      M3.box(S,null,24,5,.4,0x3f5a52,0,2.5,-8.6);M3.box(S,null,24,.9,.5,0x8a5a3a,0,.45,-8.45);
      M3.box(S,null,15.6,1.1,1.5,0x7a4a30,0,.55,-5.9);M3.box(S,null,16,.16,1.8,0xe8d2a8,0,1.17,-5.9,{r:.4});
      for(i=0;i<10;i++)M3.box(S,null,1.6,.12,1.7,i%2?CR:RED,-7.2+i*1.6,4.35,-7.3).rotation.x=.38;
      var bo=[];for(i=0;i<26;i++)bo.push({x:-7.4+i*.6,y:2.65,z:-8.2,sy:.8+(i%3)*.15,c:[0x3fa06a,0xb5432e,0xd8a030,0x4a6a9a][i%4]});K3.inst(S,new T.CylinderGeometry(.13,.15,.7,8),null,bo);M3.box(S,null,16,.1,.6,0x8a5a3a,0,2.25,-8.2);
      S.mc=DR.map(function(d,k){var x=-5.4+k*3.6,g=M3.group(S,null,x,1.25,-6);M3.box(S,g,1.3,1.25,.8,0xece6da,0,.62,0,{r:.35});M3.box(S,g,1.32,.4,.82,d.c,0,1.05,0,{r:.35});M3.cyl(S,g,.06,.06,.3,0x8a8a90,0,.62,.45);var gl=glass(S,g,k,0,-.02,.62,1.05);var r=K3.ring(S,.95,.12,d.c,.95);r.position.set(x,.08,-4.3);return {x:x,z:-4.3,g:gl,r:r}});
      S.tb=TB.map(function(p,k){var g=M3.group(S,null,p[0],0,p[1]);M3.cyl(S,g,.95,.95,.1,CR,0,1,0,{r:.5,seg:26});M3.cyl(S,g,1,1,.05,RED,0,.95,0,{seg:26});M3.cyl(S,g,.08,.08,.95,0x3a3632,0,.48,0);M3.cyl(S,g,.45,.5,.06,0x3a3632,0,.05,0);M3.box(S,g,.75,.1,.7,WOOD,0,.62,-1.25);M3.box(S,g,.75,.9,.1,WOOD,0,1.1,-1.6);[-.3,.3].forEach(function(a){[-1.02,-1.5].forEach(function(b){M3.box(S,g,.08,.62,.08,WOOD,a,.31,b)})});
        var pe=M3.perso(S,{random:true,par:g,z:-1.25,scale:.82});pe.yaw=Math.PI;pe.g.rotation.y=Math.PI;pe.sh.visible=false;pe.m.traverse(function(o){o.castShadow=false});pe.m.position.y=-.02;pe.g.visible=false;
        var b=bubble();b.position.set(p[0],3.55,p[1]-1.1);b.visible=false;S.scene.add(b);return {x:p[0],z:p[1],p:pe,b:b,c:null,gl:M3.group(S,g,0,1.05,0),cool:k<3?0:2}});
      [[-10.5,-7],[10.5,-7],[-10.8,7.5],[10.8,7.5]].forEach(function(p){M3.cyl(S,null,.5,.38,.8,0xb5533c,p[0],.4,p[1]);for(var k=0;k<5;k++){var l=M3.sph(S,null,.42,0x4f8a3a,p[0]+Math.cos(k*1.26)*.35,1.2+k%2*.35,p[1]+Math.sin(k*1.26)*.35,{seg:8});l.scale.y=1.4}});
      S.p=M3.perso(S,{z:-2.4,scale:.95});S.x=0;S.z=-2.4;S.tr=M3.group(S,S.p.g,0,1.28,-.55);M3.cyl(S,S.tr,.46,.42,.05,0xc9c6c0,0,0,0,{r:.25,m:.6,seg:22});
      S.hand=[];S.sp=.3;S.ang=0;S.combo=0;S.served=0;S.to=null;S.dw=0;S.vx=0;S.vz=0},
    view:function(S,C,k){M3.cam(C,S.x*.12,13.2,16.4,S.x*.12,.6,-1,k)},
    hud:function(S){return '<span>Pourboires <b>'+S.score+' €</b></span><span>Servis <b>'+S.served+'</b></span><span>Fâchés <b>'+S.ang+' / '+SMAX+'</b></span><span>Temps <b>'+mmss(ST-S.t)+'</b></span>'},
    step:function(S,C,dt){
      if(S.t>=ST){S.win('Fin du service ! <b>'+S.served+'</b> commandes servies, <b>'+S.score+' €</b> de pourboires.');return}
      var d=M3.dir(C);if(d[0]||d[1])S.to=null;else if(S.to){var tx=S.to.x-S.x,tz=S.to.z-S.z,l=Math.hypot(tx,tz);/* bloqué par une table : on n'insiste pas */if(l>(S.tl||99)-.02)S.stk=(S.stk||0)+dt;else{S.stk=0;S.tl=l}if(l<.15||S.stk>.45){S.to=null;S.stk=0;S.tl=99}else d=[tx/l,tz/l]}else S.tl=99
      var kk=Math.min(1,dt*12);S.vx+=(d[0]*7.2-S.vx)*kk;S.vz+=(d[1]*7.2-S.vz)*kk;S.x=K.clamp(S.x+S.vx*dt,-10,10);S.z=K.clamp(S.z+S.vz*dt,-4.45,7.4);
      TB.forEach(function(t){[[0,0,1.35],[0,-1.3,.85]].forEach(function(o){var ox=S.x-t[0],oz=S.z-t[1]-o[1],q=Math.hypot(ox,oz);if(q<o[2]){if(q<.01){ox=.01;q=.01}
          /* on glisse autour de la table au lieu de rester collé dessus */
          var px=ox/q,pz=oz/q;S.x=t[0]+px*o[2];S.z=t[1]+o[1]+pz*o[2];if(d[0]||d[1]){var s=(d[0]*-pz+d[1]*px)>=0?1:-1;S.x+=-pz*s*4*dt;S.z+=px*s*4*dt}}})});
      var mv=Math.hypot(S.vx,S.vz)>1;S.p.g.position.set(S.x,0,S.z);if(d[0]||d[1])M3.face(S.p,d[0],d[1]);M3.anim(S.p,dt,{walk:mv,speed:1.7});M3.arms(S.p,1.15,-.05,1.15,.05);
      /* prendre une boisson */
      var near=-1;S.mc.forEach(function(m,k){if(Math.abs(m.x-S.x)<1.05&&S.z<-3.3)near=k;m.g.position.y=-.02+Math.abs(Math.sin(S.t*3+k))*.06;m.r.scale.setScalar(near===k?1.12:1)});
      if(near>=0&&near===S.lastM)S.dw+=dt;else{S.dw=0;S.lastM=near}
      if(near>=0&&S.dw>.16&&S.dw<9){if(S.hand.length<3){S.hand.push(near);carry(S);S.dw=-.55;K.sfx('ui');K3.burst(S,S.mc[near].x,1.6,-5.2,DR[near].c,{n:8,sp:2,up:3,s:.1})}}
      /* poubelle : plateau vidé au bout à droite du bar */
      /* clients */
      S.sp-=dt;var free=S.tb.filter(function(t){return !t.c&&t.cool<=0}),busy=S.tb.filter(function(t){return t.c}).length;
      if(S.sp<=0&&free.length){S.sp=Math.max(1.7,4.6-S.t*.028);var t=K.pick(free),nw=S.t>25&&Math.random()<.2+S.t*.004?2:1,w=[];for(var i=0;i<nw;i++)w.push(K.ri(0,S.t<15?2:3));t.c={w:w,p:1,pt:Math.max(12,20-S.t*.06)+(nw-1)*5};t.p.g.visible=true;t.b.visible=true;t.p.st.wave=1.6;K.sfx('join')}
      for(var q=0;q<S.tb.length;q++){var tb=S.tb[q];tb.cool-=dt;if(tb.leave>0){tb.leave-=dt;M3.anim(tb.p,dt,{});K3.sit(tb.p);tb.p.st.wave=1;if(tb.leave<=0){tb.p.g.visible=false;tb.gl.clear()}continue}
        if(!tb.c)continue;var c=tb.c;c.p-=dt/c.pt;M3.anim(tb.p,dt,{});K3.sit(tb.p);if(c.p<.3&&tb.p.P)M3.arms(tb.p,1.2+Math.sin(S.t*22)*.25,0,1.2-Math.sin(S.t*22)*.25,0);
        drawB(tb.b,c.w,Math.max(0,c.p));tb.b.position.y=3.55+(c.p<.3?Math.sin(S.t*18)*.07:0);
        if(c.p<=0){tb.c=null;tb.b.visible=false;tb.p.g.visible=false;tb.cool=2;tb.gl.clear();S.ang++;S.combo=0;K.sfx('hurt');C.shake(5);K3.label(S,tb.x,3,tb.z,'FÂCHÉ !','#ff6a4a',1.3);if(S.ang>=SMAX){S.end('Trop de clients fâchés ! <b>'+S.served+'</b> commandes servies, <b>'+S.score+' €</b> de pourboires.');return}continue}
        if(K.dist(tb.x,tb.z,S.x,S.z)<2.05){for(var g=S.hand.length-1;g>=0;g--){var o=c.w.indexOf(S.hand[g]);if(o>=0){glass(S,tb.gl,S.hand[g],K.rnd(-.35,.35),0,K.rnd(-.3,.2),1);S.hand.splice(g,1);c.w.splice(o,1);carry(S);K.sfx('hit')}}
          if(!c.w.length){S.served++;S.combo++;var m=Math.min(3,1+Math.floor(S.combo/4)),tip=Math.round((3+c.p*7)*m);S.add(tip);K3.label(S,tb.x,3.2,tb.z,'+'+tip+' €'+(m>1?' ×'+m:''),'#3fe09a',1.3);K3.burst(S,tb.x,2,tb.z,YEL,{n:12,sp:2.5,up:5,s:.13});K.sfx('pickup');tb.c=null;tb.b.visible=false;tb.leave=1.3;tb.cool=2.6}}}
      K3.say(S,'b','<span class="tag">Plateau '+S.hand.length+' / 3'+(S.hand.length?' : '+S.hand.map(function(h){return '<span style="color:'+DH[h]+'">■</span>'}).join(' '):'')+'</span>'+(S.combo>=4?'<span class="tag" style="background:#e2361b">Pourboires ×'+Math.min(3,1+Math.floor(S.combo/4))+'</span>':'')+(S.hand.length?'<span class="tag">V : vider</span>':''))},
    key:function(S,k,down){if(down&&k==='KeyV'&&S.hand.length){S.hand=[];carry(S);K.sfx('tick')}},
    mouse:function(S,t,x,y,C){if(t!=='down')return;if(S.hand.length&&y>H0-70&&Math.abs(x-480)<150){S.hand=[];carry(S);K.sfx('tick');return}var g=M3.ground(C,x,y,0);if(!g)return;var u=M3.ground(C,x,y,1.4);if(u&&u.z<-3.6){var b=null,bd=2;S.mc.forEach(function(m){var q=Math.abs(m.x-u.x);if(q<bd){bd=q;b=m}});if(b){S.to={x:b.x,z:b.z};return}}
      var tb=null,td=2.4;S.tb.forEach(function(q){var dd=K.dist(q.x,q.z-.6,g.x,g.z);if(dd<td){td=dd;tb=q}});if(tb){var l=K.dist(tb.x,tb.z,S.x,S.z)||1;S.to={x:tb.x+(S.x-tb.x)/l*1.5,z:tb.z+(S.z-tb.z)/l*1.5}}else S.to={x:K.clamp(g.x,-10,10),z:K.clamp(g.z,-4.4,7.4)}}});
  var H0=540;

  /* =====================================================================
     BILLE : un vrai plateau en bois qui penche
     # mur · o trou · * étoile · S départ · G arrivée
     ===================================================================== */
  var BL=[
    ['S....#.......','.....#.......','.....#..*....','..o..#.......','.....#....#..','..*.......#..','..........#..','.....o....#..','..........#.G'],
    ['S..#.....#...','...#..*..#...','...#.....#...','...#..#..#..*','......#......','..o...#...o..','......#......','.*....#.....G','......#......'],
    ['S.....o......','.........*...','########..###','......*......','...o.......o.','..###########','.............','.*...o...o...','............G'],
    ['...#.....*.o.','.S.#..o......','...#.........','...####..####','..........o..','.o...........','####..####...','..*....o.#...','.........#..G'],
    ['*...o....#..G','.........#...','.####.o..#...','.#.......#.o.','.#..###......','.#..#*#......','.#..#.#..##..','.S..#....#...','....#..o.#..*'],
    ['S..o....*..o.','.............','..o...o...o..','......#......','.*..#####..*.','......#......','..o...o...o..','.............','.o....*...o.G'],
    ['S.#...#...#..','..#.*.#.o.#..','..#...#...#..','..#.o.#...#.*','..#...#...#..','..#...#.*.#..','....#...#....','.o..#..o#..o.','....#...#...G'],
    ['o..*..o..*..o','.............','..##..o..##..','..#...S...#..','o.#.#####.#.o','..#...G...#..','..##..o..##..','.............','o..*..o..*..o']
  ];
  var BC=1.2,BWD=13,BHT=9,BR=.36;
  function bx(c){return (c-(BWD-1)/2)*BC}function bz(r){return (r-(BHT-1)/2)*BC}
  PP.MJ_BILLE=BL;
  function bbuild(S){var L=BL[S.lv],w=[];if(S.bd)S.piv.remove(S.bd);var g=S.bd=M3.group(S,S.piv);S.st=[];S.ho=[];S.wl={};
    L.forEach(function(row,r){row.split('').forEach(function(ch,c){var x=bx(c),z=bz(r);if(ch==='#'){w.push({x:x,y:.32,z:z});S.wl[c+','+r]=1}if(ch==='o'){var h=M3.cyl(S,g,.44,.44,.02,K3.glow(S,0x0b0908),x,.012,z,{noShadow:true,seg:28});var q=new T.Mesh(new T.TorusGeometry(.45,.045,8,30),M3.mat(S,0x6a4226));q.rotation.x=Math.PI/2;q.position.set(x,.02,z);g.add(q);S.ho.push([x,z])}
      if(ch==='*'){var s=M3.group(S,g,x,.45,z),m=M3.sph(S,s,.24,YEL,0,0,0,{r:.25,m:.4,seg:8});m.geometry.dispose();m.geometry=new T.OctahedronGeometry(.28);S.st.push({g:s,x:x,z:z})}
      if(ch==='S'){S.s0=[x,z]}if(ch==='G'){S.go=[x,z];M3.cyl(S,g,.55,.55,.02,GRN,x,.015,z,{noShadow:true,seg:28});M3.cyl(S,g,.36,.36,.022,CR,x,.018,z,{noShadow:true,seg:24});M3.cyl(S,g,.18,.18,.024,GRN,x,.021,z,{noShadow:true,seg:20});M3.cyl(S,g,.035,.035,1.3,0x3a3632,x+.42,.65,z-.42,{seg:6});M3.box(S,g,.5,.32,.03,RED,x+.67,1.12,z-.42)}})});
    if(w.length)K3.inst(S,new T.BoxGeometry(BC,.64,BC),0xb5432e,w,{par:g,r:.6});if(w.length)K3.inst(S,new T.BoxGeometry(BC*.98,.06,BC*.98),0xd86a4a,w.map(function(e){return {x:e.x,y:.65,z:e.z}}),{par:g});bput(S)}
  function bput(S){S.b={x:S.s0[0],z:S.s0[1],vx:0,vz:0,y:BR};S.fall=0;S.ax=S.az=0}
  K3.game({id:'mjbille',fov:42,
    intro:'Penche le plateau pour faire rouler la bille jusqu\'au drapeau. 8 plateaux de plus en plus durs, 5 billes. Ramasse les étoiles et va vite pour marquer plus de points. Ne tombe pas dans les trous !',
    keys:'Flèches / ZQSD, ou la souris (le doigt) : le plateau penche vers elle',
    init:function(S){K3.world(S,{sky:0xe9d6b8,top:0xc99a6a,ground:0x6f8f86,near:40,far:90,shadow:13});S.piv=M3.group(S,null,0,1.4,0);var g=S.piv;M3.box(S,g,16.4,.4,11.6,0xd9a868,0,-.2,0,{r:.55});var gr=[];for(var i=0;i<14;i++)gr.push({x:0,y:.003,z:-5.2+i*.8,sx:15.6});K3.inst(S,new T.BoxGeometry(1,.004,.03),0xb98548,gr,{par:g,noShadow:true});
      [[0,-5.65,16.4,.35],[0,5.65,16.4,.35]].forEach(function(q){M3.box(S,g,q[2],.95,q[3],0x7a4a2c,q[0],.1,q[1],{r:.5})});[-8.03,8.03].forEach(function(x){M3.box(S,g,.35,.95,11.6,0x7a4a2c,x,.1,0,{r:.5})});
      M3.cyl(S,null,.6,1.2,1,0x3a3632,0,.5,0);[-8.4,8.4].forEach(function(x){var k=M3.cyl(S,g,.5,.5,.35,YEL,x,-.1,0,{seg:22});k.rotation.z=Math.PI/2});
      S.lv=0;S.life=5;S.lt=0;S.stars=0;S.bm=M3.sph(S,g,BR,S.skin&&S.skin.v||0xdfe6ee,0,BR,0,{r:.12,m:.75,seg:28});S.mk=M3.sph(S,S.bm,.1,RED,0,BR*.8,0,{seg:8});S.tilt=null;S.done=0;bbuild(S)},
    view:function(S,C,k){M3.cam(C,0,17.5,11.2,0,.8,.5,k)},
    hud:function(S){return '<span>Plateau <b>'+Math.min(8,S.lv+1)+' / 8</b></span><span>Score <b>'+S.score+'</b></span><span>Étoiles <b>'+S.stars+'</b></span><span>Billes <b>'+K3.hearts(S.life,5).replace(/♥/g,'●')+'</b></span>'},
    step:function(S,C,dt){var d=M3.dir(C),b=S.b;if(d[0]||d[1])S.tilt=null;var tx=S.tilt?S.tilt[0]:d[0],tz=S.tilt?S.tilt[1]:d[1];if(S.done>0||S.fall>0)tx=tz=0;var k=Math.min(1,dt*7);S.ax+=(tx-S.ax)*k;S.az+=(tz-S.az)*k;S.piv.rotation.z=-S.ax*.2;S.piv.rotation.x=S.az*.2;
      S.st.forEach(function(s){s.g.rotation.y+=dt*3;s.g.position.y=.45+Math.sin(S.t*4+s.x)*.07});
      if(S.done>0){S.done-=dt;if(S.done<=0){S.lv++;S.lt=0;if(S.lv>=BL.length){S.win('Les 8 plateaux sont finis avec <b>'+S.life+'</b> bille(s) en réserve et <b>'+S.stars+'</b> étoiles !<br>Score <b>'+S.score+'</b>');return}bbuild(S)}return}
      if(S.fall>0){S.fall-=dt;b.y-=dt*5;S.bm.position.y=b.y;S.bm.visible=S.fall>.35;if(S.fall<=0){S.bm.visible=true;if(S.life<=0){S.end('Plus de billes au plateau <b>'+(S.lv+1)+'</b>.<br>Score <b>'+S.score+'</b>');return}bput(S)}return}
      S.lt+=dt;var n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;
      for(var i=0;i<n;i++){b.vx+=S.ax*11*h;b.vz+=S.az*11*h;var fr=Math.pow(.62,h);b.vx*=fr;b.vz*=fr;b.x+=b.vx*h;b.z+=b.vz*h;
        var lx=BWD*BC/2-BR,lz=BHT*BC/2-BR;if(Math.abs(b.x)>lx){b.x=Math.sign(b.x)*lx;knock(b,'vx')}if(Math.abs(b.z)>lz){b.z=Math.sign(b.z)*lz;knock(b,'vz')}
        var cc=Math.round(b.x/BC+6),cr=Math.round(b.z/BC+4);for(var r=cr-1;r<=cr+1;r++)for(var c=cc-1;c<=cc+1;c++)if(S.wl[c+','+r]){var wx=bx(c),wz=bz(r),px=K.clamp(b.x,wx-BC/2,wx+BC/2),pz=K.clamp(b.z,wz-BC/2,wz+BC/2),ex=b.x-px,ez=b.z-pz,q=Math.hypot(ex,ez);if(q<BR&&q>1e-5){ex/=q;ez/=q;b.x=px+ex*BR;b.z=pz+ez*BR;var vn=b.vx*ex+b.vz*ez;if(vn<0){if(vn<-1.6)K.sfx('tick');b.vx-=1.35*vn*ex;b.vz-=1.35*vn*ez}}}}
      S.bm.position.set(b.x,BR,b.z);var v=Math.hypot(b.vx,b.vz);if(v>.02)S.bm.rotateOnWorldAxis(new T.Vector3(b.vz/v,0,-b.vx/v),v*dt/BR);
      S.st=S.st.filter(function(s){if(K.dist(s.x,s.z,b.x,b.z)>.62)return true;S.bd.remove(s.g);S.stars++;S.add(25);K.sfx('pickup');K3.burst(S,s.x,2.2,s.z,YEL,{n:12,sp:3,up:4,s:.12});K3.label(S,s.x,2.8,s.z,'+25','#f3c623',.9);return false});
      for(var j=0;j<S.ho.length;j++)if(K.dist(S.ho[j][0],S.ho[j][1],b.x,b.z)<.36){S.life--;S.fall=.9;b.x=S.ho[j][0];b.z=S.ho[j][1];S.bm.position.x=b.x;S.bm.position.z=b.z;b.y=BR;K.sfx('lose');C.shake(4);K3.label(S,b.x,2.8,b.z,'TOMBÉE !','#ff6a4a',1);break}
      if(!S.fall&&K.dist(S.go[0],S.go[1],b.x,b.z)<.5){var bo=Math.max(0,Math.round(60-S.lt*2)),pt=100+bo;S.add(pt);S.done=1.1;K.sfx('win');K3.burst(S,b.x,2,b.z,K3.CONF,{n:50,sp:5,up:8,s:.17});C.pop('+'+pt,'#3fe09a')}
      K3.say(S,'l','<span class="tag">'+S.lt.toFixed(1)+' s</span>')},
    mouse:function(S,t,x,y,C,e){if(t==='up'&&e&&e.pointerType==='touch'){S.tilt=[0,0];return}if(t==='up')return;S.tilt=[K.clamp((x-480)/260,-1,1),K.clamp((y-270)/180,-1,1)]}});
  function knock(b,k){if(Math.abs(b[k])>1.6)K.sfx('tick');b[k]*=-.35}

  /* =====================================================================
     BARBOUILLE : 4 persos, chacun son rouleau, le plus de terrain gagne
     ===================================================================== */
  var AW=24,AH=14,GW=72,GH=42,CV=48,BT=75,BCOL=[BLU,RED,YEL,0x35c07a],BHEX=['#3fa9ff','#e2361b','#f3c623','#35c07a'],BN=['Toi','Rouge','Jaune','Vert'],CRT=[[0,0],[-6,-3.2],[6,3.2],[-6,3.2],[6,-3.2]];
  function tint(S){var v=S.skin&&S.skin.v;BCOL[0]=v||BLU;BHEX[0]=v?'#'+('00000'+v.toString(16)).slice(-6):'#3fa9ff'}
  function splat(S,p,x,z,r){var g=S.pg,px=(x+AW/2)*CV,py=(z+AH/2)*CV,i;g.fillStyle=BHEX[p.i];g.beginPath();g.arc(px,py,r*CV,0,6.3);g.fill();if(r>1||Math.random()<.25)for(i=0;i<(r>1?14:2);i++){var a=Math.random()*6.283,q=r*CV*(.95+Math.random()*.4);g.beginPath();g.arc(px+Math.cos(a)*q,py+Math.sin(a)*q,CV*(.06+Math.random()*.13)*(r>1?1.7:1),0,6.3);g.fill()}
    S.pd=true;var gx=(x+AW/2)/AW*GW,gy=(z+AH/2)/AH*GH,R=r/AW*GW;for(var yy=Math.max(0,Math.floor(gy-R));yy<=Math.min(GH-1,gy+R);yy++)for(var xx=Math.max(0,Math.floor(gx-R));xx<=Math.min(GW-1,gx+R);xx++){var ex=xx+.5-gx,ey=yy+.5-gy;if(ex*ex+ey*ey<=R*R){var o=S.gr[yy*GW+xx];if(o!==p.i+1){if(o)S.nb[o-1]--;S.gr[yy*GW+xx]=p.i+1;S.nb[p.i]++}}}}
  function own(S,x,z){return S.gr[K.clamp(Math.floor((z+AH/2)/AH*GH),0,GH-1)*GW+K.clamp(Math.floor((x+AW/2)/AW*GW),0,GW-1)]}
  function pct(S,i){return Math.round(S.nb[i]/(GW*GH)*100)}
  function throwB(S,p){if(p.cd>0||p.stun>0)return false;p.cd=3;var a=p.p.g.rotation.y,m=M3.sph(S,null,.32,BCOL[p.i],p.x,1.1,p.z,{r:.3,seg:12});S.bl.push({m:m,o:p,x:p.x,z:p.z,vx:-Math.sin(a)*15,vz:-Math.cos(a)*15,l:.75});if(!p.i)K.sfx('shoot');return true}
  K3.game({id:'mjbarbouille',fov:40,
    intro:'Toi contre 3 robots, chacun avec son rouleau. Recouvre le plus de terrain en 75 secondes ! Tu vas plus vite sur ta couleur. Lance une <b>boule de peinture</b> pour peindre devant toi et assommer un robot. Bonus : gros rouleau, vitesse, explosion.',
    keys:'Flèches / ZQSD (ou maintiens le clic, le doigt) · <kbd>Espace</kbd> : boule de peinture',
    init:function(S){tint(S);K3.world(S,{sky:0xa9d6ef,top:0x5aa9e0,ground:0x4f8f86,near:45,far:100,shadow:17});
      var c=document.createElement('canvas');c.width=AW*CV;c.height=AH*CV;S.pg=c.getContext('2d');S.pg.fillStyle='#f4efe4';S.pg.fillRect(0,0,c.width,c.height);S.pg.strokeStyle='rgba(20,18,16,.07)';S.pg.lineWidth=2;for(var i=0;i<=12;i++){S.pg.beginPath();S.pg.moveTo(i*96,0);S.pg.lineTo(i*96,c.height);S.pg.stroke();S.pg.beginPath();S.pg.moveTo(0,i*96);S.pg.lineTo(c.width,i*96);S.pg.stroke()}
      S.tx=new T.CanvasTexture(c);S.tx.colorSpace=T.SRGBColorSpace;S.tx.anisotropy=4;var fl=new T.Mesh(new T.PlaneGeometry(AW,AH),new T.MeshStandardMaterial({map:S.tx,roughness:.45}));fl.rotation.x=-Math.PI/2;fl.position.y=.12;fl.receiveShadow=true;S.scene.add(fl);M3.box(S,null,AW+.1,.2,AH+.1,0xd8cfbd,0,0,0);
      [-1,1].forEach(function(s){M3.box(S,null,AW+1.2,.9,.55,INK,0,.45,s*(AH/2+.3));M3.box(S,null,.55,.9,AH+1.2,INK,s*(AW/2+.3),.45,0);M3.box(S,null,AW+1.2,.12,.6,YEL,0,.95,s*(AH/2+.3));M3.box(S,null,.6,.12,AH+1.2,YEL,s*(AW/2+.3),.95,0)});
      CRT.forEach(function(q){M3.box(S,null,1.7,1.3,1.7,0xc79a63,q[0],.75,q[1]);M3.box(S,null,1.78,.14,1.78,0x9a6a42,q[0],1.4,q[1]);M3.box(S,null,1.78,.14,1.78,0x9a6a42,q[0],.2,q[1])});
      var cr=[];for(i=0;i<26;i++)cr.push([-13+i*1.04,.6+(i%2)*.5,-AH/2-1.6-(i%2)*.9]);K3.crowd(S,cr);
      S.gr=new Uint8Array(GW*GH);S.nb=[0,0,0,0];S.bl=[];S.it=[];S.itT=3;
      S.pl=[[-10,-5],[10,-5],[-10,5],[10,5]].map(function(q,k){var p=M3.perso(S,{x:q[0],z:q[1],y:.12,random:k>0,scale:.95}),ro=M3.group(S,p.g,0,0,-.95),r=M3.cyl(S,ro,.24,.24,1.15,BCOL[k],0,.24,0,{r:.4,seg:16});r.rotation.z=Math.PI/2;var st=M3.cyl(S,ro,.035,.035,1.2,0x3a3632,0,.72,.42,{seg:6});st.rotation.x=.75;var rg=K3.ring(S,.75,.12,k?BCOL[k]:0xffffff,.95);p.yaw=q[1]<0?Math.PI:0;return {i:k,p:p,ro:r,rg:rg,x:q[0],z:q[1],tx:q[0],tz:q[1],th:0,big:0,fast:0,stun:0,cd:k?3+k:0}});S.dn=false;S.ptr=null;S.last=99},
    view:function(S,C,k){var m=S.pl[0];M3.cam(C,m.x*.22,17.5,14.2+m.z*.16,m.x*.22,0,m.z*.16+.4,k)},
    hud:function(S){return S.pl.map(function(p,i){return '<span style="border-color:'+BHEX[i]+'">'+BN[i]+' <b>'+pct(S,i)+' %</b></span>'}).join('')+'<span>Temps <b>'+mmss(BT-S.t)+'</b></span>'},
    step:function(S,C,dt){S.score=pct(S,0);
      if(S.t>=BT){var best=Math.max(S.nb[1],S.nb[2],S.nb[3]);if(S.nb[0]>best)S.win('Tu gagnes avec <b>'+S.score+' %</b> du terrain !');else S.end('Tu as <b>'+S.score+' %</b> du terrain, mais '+BN[S.nb.indexOf(best)]+' fait mieux avec '+Math.round(best/(GW*GH)*100)+' %.');return}
      S.itT-=dt;if(S.itT<=0&&S.it.length<3){S.itT=K.rnd(5,8);var ty=K.pick(['big','fast','bomb']),x,z,n=0;do{x=K.rnd(-11,11);z=K.rnd(-6,6)}while(n++<20&&CRT.some(function(q){return Math.abs(q[0]-x)<1.7&&Math.abs(q[1]-z)<1.7}));var g=M3.group(S,null,x,.7,z);M3.cyl(S,g,.34,.3,.6,0xffffff,0,0,0,{r:.3,seg:16});M3.cyl(S,g,.36,.36,.14,{big:PUR,fast:ORA,bomb:INK}[ty],0,.3,0,{seg:16});var la=K3.sprite({big:'GROS',fast:'VITE',bomb:'BOUM'}[ty],'#ffffff',.42);la.position.y=.9;g.add(la);S.it.push({g:g,x:x,z:z,t:ty})}
      S.it.forEach(function(o){o.g.rotation.y+=dt*2;o.g.position.y=.72+Math.sin(S.t*4+o.x)*.1});
      S.pl.forEach(function(p,i){var dx=0,dz=0;p.cd-=dt;p.big-=dt;p.fast-=dt;
        if(p.stun>0){p.stun-=dt;p.p.m.rotation.z=Math.sin(S.t*14)*.25;M3.anim(p.p,dt,{});p.p.g.position.set(p.x,.12,p.z);if(p.stun<=0)p.p.m.rotation.z=0;return}
        if(!i){var d=K3.dir(S,C,p.x,p.z);dx=d[0];dz=d[1]}
        else{p.th-=dt;var l=K.dist(p.tx,p.tz,p.x,p.z);if(l<.5||p.th<=0){p.th=K.rnd(1.2,2.4);var bs=-99,le=S.nb.indexOf(Math.max.apply(null,S.nb));for(var k=0;k<14;k++){var ex=K.rnd(-11.4,11.4),ez=K.rnd(-6.4,6.4),q=0;for(var j=1;j<=4;j++){var o=own(S,p.x+(ex-p.x)*j/4,p.z+(ez-p.z)*j/4);q+=o===i+1?0:o?(o-1===le?1.25:1.05):1}q-=K.dist(ex,ez,p.x,p.z)*.09;if(q>bs){bs=q;p.tx=ex;p.tz=ez}}S.it.forEach(function(o){if(K.dist(o.x,o.z,p.x,p.z)<5){p.tx=o.x;p.tz=o.z}})}
          l=K.dist(p.tx,p.tz,p.x,p.z)||1;dx=(p.tx-p.x)/l;dz=(p.tz-p.z)/l;if(p.cd<=0&&Math.random()<dt*.7){throwB(S,p);p.cd=K.rnd(4,7)}}
        var sp=(i?5.1:5.9)*(own(S,p.x,p.z)===i+1?1.18:1)*(p.fast>0?1.5:1);p.x=K.clamp(p.x+dx*sp*dt,-AW/2+.5,AW/2-.5);p.z=K.clamp(p.z+dz*sp*dt,-AH/2+.5,AH/2-.5);
        CRT.forEach(function(q){var ox=p.x-q[0],oz=p.z-q[1];if(Math.abs(ox)<1.25&&Math.abs(oz)<1.25){if(Math.abs(ox)>Math.abs(oz))p.x=q[0]+Math.sign(ox)*1.25;else p.z=q[1]+Math.sign(oz)*1.25;if(i)p.th=Math.min(p.th,.25)}});
        var mv=dx||dz;if(mv)M3.face(p.p,dx,dz);p.p.g.position.set(p.x,.12,p.z);M3.anim(p.p,dt,{walk:!!mv,speed:1.5});M3.arms(p.p,.75,null,.75,null);p.ro.scale.set(1,p.big>0?2.2:1,1);if(mv)p.ro.rotation.x+=dt*9;p.rg.position.set(p.x,.15,p.z);
        if(mv)splat(S,p,p.x+dx*.35,p.z+dz*.35,p.big>0?1.35:.62);
        S.it=S.it.filter(function(o){if(K.dist(o.x,o.z,p.x,p.z)>.9)return true;S.scene.remove(o.g);if(o.t==='big')p.big=6;if(o.t==='fast')p.fast=6;if(o.t==='bomb'){splat(S,p,o.x,o.z,2.9);K3.burst(S,o.x,.6,o.z,BCOL[p.i],{n:46,sp:7,up:7,s:.24});if(!i)C.shake(6)}if(!i){K.sfx('boost');K3.label(S,p.x,2.8,p.z,{big:'GROS ROULEAU',fast:'VITESSE',bomb:'EXPLOSION'}[o.t],'#ffffff',1.2)}return false})});
      S.bl=S.bl.filter(function(b){b.l-=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.m.position.set(b.x,.6+b.l,b.z);splat(S,b.o,K.clamp(b.x,-11.8,11.8),K.clamp(b.z,-6.8,6.8),.5);var hit=S.pl.filter(function(p){return p!==b.o&&p.stun<=0&&K.dist(p.x,p.z,b.x,b.z)<.85})[0];
        if(hit){hit.stun=1.5;if(!b.o.i||!hit.i){K.sfx(hit.i?'kill':'hurt');K3.label(S,hit.x,2.8,hit.z,hit.i?'TOUCHÉ !':'ASSOMMÉ','#ffffff',1.1);if(!hit.i)C.shake(6)}}
        if(hit||b.l<=0||Math.abs(b.x)>AW/2||Math.abs(b.z)>AH/2){splat(S,b.o,K.clamp(b.x,-11,11),K.clamp(b.z,-6,6),1.5);K3.burst(S,b.x,.5,b.z,BCOL[b.o.i],{n:20,sp:4,up:5,s:.18});S.scene.remove(b.m);return false}return true});
      if(S.pd){S.pd=false;S.txT=(S.txT||0)-dt;if(S.txT<=0){S.txT=.03;S.tx.needsUpdate=true}else S.pd=true}K3.cheer(S,dt);var me=S.pl[0],left=Math.ceil(BT-S.t);if(left<=5&&left<S.last){S.last=left;C.pop(String(left),'#e2361b');K.sfx('count')}
      K3.say(S,'b',K3.bar(me.cd<=0?'Boule prête : Espace':'Boule de peinture…',1-Math.max(0,me.cd)/3))},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))throwB(S,S.pl[0])},
    mouse:K3.hold});
})();

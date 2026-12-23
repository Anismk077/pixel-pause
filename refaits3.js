/* Pixel Pause — mini-jeux refaits de zéro en 3D, lot 3 : Chamboule-tout, Punching-ball, Trampoline, Dalles mémoire */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,K3=PP.K3,T=window.THREE;if(!K3)return;
  var RED=K3.RED,YEL=K3.YEL,BLU=K3.BLU,GRN=K3.GRN,CR=K3.CR,INK=K3.INK,WOOD=K3.WOOD,PUR=K3.PUR,ORA=K3.ORA;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)-(C.keys.ArrowDown||C.keys.KeyS?1:0)}
  var KD={ArrowUp:'u',KeyW:'u',KeyZ:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',KeyQ:'l',ArrowRight:'r',KeyD:'r'};
  function v3(x,y,z){return new T.Vector3(x,y,z)}
  function basic(c,o){return new T.MeshBasicMaterial(Object.assign({color:c,toneMapped:false},o||{}))}

  /* =====================================================================
     CHAMBOULE-TOUT : 8 stands de fête foraine, boîtes avec de la vraie physique
     ===================================================================== */
  var CH=.62,CR0=.24,TZ=-3.6;
  /* un stand : étagères [x, y, largeur, amplitude, vitesse], boîtes [étagère, x, étage, type] (n normale, g dorée, h lourde, b nounours) */
  function pyr(sh,x,n,t){var a=[];for(var k=0;k<n;k++)for(var i=0;i<n-k;i++)a.push([sh,x+(i-(n-k-1)/2)*.52,k,t&&k===n-1?t:'n']);return a}
  function wall(sh,x,w,h){var a=[];for(var k=0;k<h;k++)for(var i=0;i<w;i++)a.push([sh,x+(i-(w-1)/2)*.52,k,'n']);return a}
  var STD=[
    {n:'La pyramide',b:3,s:[[0,1,4,0,0]],c:pyr(0,0,3)},
    {n:'Les deux tours',b:3,s:[[0,1,5,0,0]],c:wall(0,-1.2,2,3).concat(wall(0,1.2,2,3),[[0,0,0,'g']])},
    {n:'La grande pyramide',b:3,s:[[0,1,4.6,0,0]],c:pyr(0,0,4,'g')},
    {n:'Le stand qui bouge',b:3,s:[[0,1.1,2.6,1.5,1.1]],c:pyr(0,0,3,'g')},
    {n:'Pas touche au nounours !',b:4,s:[[0,1,5.4,0,0]],c:pyr(0,-1.5,2).concat(pyr(0,1.5,2),[[0,0,0,'b']])},
    {n:'Trois étagères',b:4,s:[[-1.7,.9,1.7,0,0],[1.7,.9,1.7,0,0],[0,2.1,2,.9,1.4]],c:pyr(0,0,2).concat(pyr(1,0,2),pyr(2,0,2,'g'))},
    {n:'Les boîtes lourdes',b:4,s:[[0,1,4.6,0,0]],c:[[0,-.78,0,'h'],[0,-.26,0,'n'],[0,.26,0,'n'],[0,.78,0,'h'],[0,-.52,1,'n'],[0,0,1,'h'],[0,.52,1,'n'],[0,-.26,2,'n'],[0,.26,2,'n'],[0,0,3,'g']]},
    {n:'Le grand final',b:5,s:[[-1.3,.9,1.9,.9,1.3],[1.3,2,1.9,.9,-1.6]],c:pyr(0,0,3,'g').concat(pyr(1,0,3,'g'))}];
  function canTex(S,t){S.ct=S.ct||{};if(S.ct[t])return S.ct[t];var c=document.createElement('canvas');c.width=256;c.height=128;var g=c.getContext('2d'),q={n:['#e2361b','#f1ece2'],g:['#f3c623','#fff6c8'],h:['#2b2f38','#8a93a0']}[t];g.fillStyle=q[0];g.fillRect(0,0,256,128);g.fillStyle=q[1];g.fillRect(0,34,256,60);g.fillStyle=q[0];g.font='400 46px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';for(var i=0;i<4;i++)g.fillText({n:'★',g:'×4',h:'KG'}[t],32+i*64,66);
    var x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;var m=new T.MeshStandardMaterial({map:x,roughness:.35,metalness:t==='n'?.15:.45}),e=M3.mat(S,t==='h'?0x4a505c:0xc9ccd2,.3,.6);return S.ct[t]=[m,e,e]}
  function teddy(S,par,x,y,z,s,c){var g=M3.group(S,par,x,y,z);c=c||0xb5794a;M3.sph(S,g,.2,c,0,.2,0,{seg:14}).scale.set(1,1.05,.85);M3.sph(S,g,.12,0xe8cfa8,0,.2,.1,{seg:10});M3.sph(S,g,.17,c,0,.5,0,{seg:14});M3.sph(S,g,.075,0xe8cfa8,0,.46,.13,{seg:8});M3.sph(S,g,.028,INK,0,.49,.2,{seg:6});[-1,1].forEach(function(k){M3.sph(S,g,.07,c,k*.13,.63,0,{seg:8});M3.sph(S,g,.02,INK,k*.06,.54,.155,{seg:6});M3.sph(S,g,.08,c,k*.2,.27,.06,{seg:8});M3.sph(S,g,.09,c,k*.12,.05,.12,{seg:8})});g.scale.setScalar(s||1);return g}
  function mkStand(S){if(S.sg)S.scene.remove(S.sg);var d=STD[S.n],g=S.sg=M3.group(S);S.sh=d.s.map(function(a){var q=M3.group(S,g,a[0],a[1],TZ);M3.box(S,q,a[2],.12,1.1,0xb07a48,0,-.06,0);M3.box(S,q,a[2]+.06,.2,.05,YEL,0,-.08,.56);if(a[1]<1.5&&!a[3]){[-1,1].forEach(function(k){M3.box(S,q,.12,a[1],.12,WOOD,k*(a[2]/2-.2),-a[1]/2-.1,.3)})}else M3.box(S,q,.14,3.2,.14,0x6a6a72,0,a[1]>1.5?1.2:-1.7,-.35);return {g:q,x:a[0],y:a[1],w:a[2],a:a[3],v:a[4],x0:a[0]}});
    S.cans=d.c.map(function(a){var s=S.sh[a[0]],t=a[3],o={s:s,x:s.x+a[1],y:s.y+a[2]*CH+CH/2,z:TZ,vx:0,vy:0,vz:0,rx:0,rz:0,wx:0,wz:0,t:t,st:'rest',ry:K.rnd(0,6)};
      if(t==='b'){o.m=M3.group(S,g);teddy(S,o.m,0,-CH/2,0,1.15)}else{o.m=new T.Mesh(new T.CylinderGeometry(CR0,CR0,CH*.97,18),canTex(S,t));o.m.castShadow=o.m.receiveShadow=true;g.add(o.m)}return o});
    S.balls=d.b;S.tot=S.cans.filter(function(c){return c.t!=='b'}).length;S.dn=0;S.st='aim';S.wt=0;S.ch=0;S.bad=false;S.ban=2.2}
  function wake(S,C,c,vx,vy,vz){if(c.st!=='rest')return;c.st='fly';c.vx=vx;c.vy=vy;c.vz=vz;c.wx=vz*2+K.rnd(-2,2);c.wz=-vx*2+K.rnd(-2,2);c.l=0;
    if(c.t==='b'){S.bad=true;S.add(-Math.min(S.score,40));K.sfx('lose');K3.label(S,c.x,c.y+.9,c.z+.5,'AÏE ! -40','#ff6a4a',.6);return}
    S.dn++;S.cb++;var p=(c.t==='g'?40:c.t==='h'?20:10);S.add(p);K.sfx('hit');K3.burst(S,c.x,c.y,c.z+.3,c.t==='g'?[YEL,0xffffff]:[RED,CR],{n:c.t==='g'?16:6,sp:2.5,up:3,s:.08});if(c.t==='g')K3.label(S,c.x,c.y+.7,c.z+.6,'+40','#f3c623',.55)}
  function held(S,c){if(Math.abs(c.y-CH/2-c.s.y)<.05)return Math.abs(c.x-c.s.x)<c.s.w/2+.1;var a=9,b=-9;S.cans.forEach(function(o){if(o===c||o.st!=='rest'||o.s!==c.s||Math.abs(o.y+CH-c.y)>.08||Math.abs(o.x-c.x)>CR0*2)return;a=Math.min(a,o.x-CR0);b=Math.max(b,o.x+CR0)});return c.x>a+.02&&c.x<b-.02}
  function bump(S,C,a,b,r){var dx=b.x-a.x,dy=(b.y-a.y)*.75,dz=b.z-a.z,l=Math.hypot(dx,dy,dz);if(l>r||l<1e-3)return false;dx/=l;dy/=l;dz/=l;var rv=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy+(a.vz-b.vz)*dz;return {x:dx,y:dy,z:dz,v:rv,l:l}}
  function physCans(S,C,dt){S.cans.forEach(function(c){if(c.st==='rest'){if(!held(S,c))wake(S,C,c,K.rnd(-.5,.5),0,K.rnd(-.2,.5));return}if(c.st==='gone')return;
      c.l+=dt;if(c.st==='lie'){if(c.l>1.6){c.st='gone';c.m.visible=false;K3.burst(S,c.x,c.y,c.z,0xffffff,{n:4,sp:1,up:1,s:.09,l:.4})}return}
      c.vy-=11*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.rx+=c.wx*dt;c.rz+=c.wz*dt;if(c.z<-5.5&&c.vz<0){c.z=-5.5;c.vz*=-.35}
      var fl=0;S.sh.forEach(function(s){if(c.vy<0&&c.y>s.y-.05&&c.y-CR0<s.y&&Math.abs(c.x-s.x)<s.w/2&&Math.abs(c.z-TZ)<.55)fl=s.y});
      if(c.y<fl+CR0){c.y=fl+CR0;if(c.vy<-1.5){c.vy*=-.35;K.sfx('tick')}else c.vy=0;c.vx*=.7;c.vz*=.7;c.wx*=.6;c.wz*=.6;if(Math.abs(c.vy)<.2&&Math.hypot(c.vx,c.vz)<.35&&(fl===0||c.l>1)){c.st='lie';c.rz=Math.PI/2;c.rx=0;c.l=fl?.6:0}}
      S.cans.forEach(function(o){if(o===c||o.st==='gone'||o.st==='lie')return;var h=bump(S,C,c,o,CR0*2);if(!h||h.v<.5)return;var i=h.v*.55;if(o.st==='rest'){if(h.v>(o.t==='h'?2.2:.9))wake(S,C,o,h.x*i,h.y*i*.5+.4,h.z*i)}else{o.vx+=h.x*i;o.vy+=h.y*i;o.vz+=h.z*i}c.vx-=h.x*i;c.vy-=h.y*i;c.vz-=h.z*i})})}
  function throwB(S,C){if(S.st!=='aim'||S.balls<=0||S.ball)return;var pw=S.ch,tf=.62-.3*pw,x0=.5,y0=1.45,z0=4.6,a=S.aim;S.balls--;S.cb=0;K.sfx('boost');var m=M3.sph(S,null,.17,S.skin&&S.skin.v||CR,x0,y0,z0,{r:.5});M3.box(S,m,.36,.05,.05,S.skin&&S.skin.v2||RED,0,0,0);S.ball={x:x0,y:y0,z:z0,vx:(a.x-x0)/tf,vy:(a.y-y0)/tf+4.9*tf,vz:(TZ+.2-z0)/tf,m:m,p:1+pw,l:0,tr:0};S.ch=0;S.arm=.35}
  K3.game({id:'m3chamboule',fov:44,camK:5,
    intro:'La fête foraine a 8 stands. Vise, puis lance : un petit clic pour un lancer souple, <b>maintiens</b> pour lancer fort. Vise le bas de la pile pour tout faire tomber ! Les boîtes dorées valent 4 fois plus, les noires sont lourdes. Ne touche pas au nounours. Tu as droit à <b>3 stands ratés</b>.',
    keys:'Souris ou doigt : viser · clic (maintenir = plus fort) : lancer · ou flèches + <kbd>Espace</kbd>',
    init:function(S){K3.world(S,{sky:0x5a3a78,top:0x141433,ground:0x6a4a34,near:26,far:90,shadow:9});S.scene.add(new T.AmbientLight(0xffd9b0,.55));
      /* baraque */
      M3.box(S,null,8.4,5,.2,0x2f6f72,0,2.5,-6);var pl=[];for(var i=0;i<14;i++)pl.push({x:-3.9+i*.6,y:2.5,z:-5.88,sx:.03,sy:5,sz:.03});K3.inst(S,new T.BoxGeometry(1,1,1),0x255a5d,pl,{noShadow:true});[-1,1].forEach(function(k){M3.box(S,null,.22,5,.22,CR,k*4.1,2.5,.2);M3.box(S,null,.1,2.2,6,0x255a5d,k*4.2,1.1,-3)});
      var aw=[],sc=[];for(i=0;i<15;i++){var c=i%2?CR:RED;aw.push({x:-4.2+i*.6,y:4.5,z:-.35,sx:.6,sy:.08,sz:1.9,rx:.35,c:c});sc.push({x:-4.2+i*.6,y:4.1,z:.55,sx:.3,sy:.36,sz:.06,c:c})}K3.inst(S,new T.BoxGeometry(1,1,1),null,aw);var cy=new T.CylinderGeometry(1,1,1,18);cy.rotateX(Math.PI/2);K3.inst(S,cy,null,sc);
      var bl=[];for(i=0;i<22;i++)bl.push({x:-4.3+i*.41,y:4.28+Math.sin(i*.9)*.03,z:.72,s:.075});for(i=0;i<9;i++)bl.push({x:-4.1,y:.6+i*.42,z:.36,s:.07},{x:4.1,y:.6+i*.42,z:.36,s:.07});S.bul=bl;S.bu=K3.inst(S,new T.SphereGeometry(1,10,8),null,bl.map(function(b){return Object.assign({c:0xffe9a0},b)}),{noShadow:true,mat:basic(0xffffff)});
      M3.box(S,null,8.2,.9,.5,0x9a3a2a,0,.45,.6);M3.box(S,null,8.4,.1,.8,WOOD,0,.95,.6);
      /* lots accrochés */
      var cs=[0xb5794a,0xff8ab8,0x8ac0ff,0xf1ece2,0xa46bff];for(i=0;i<8;i++){var k=i<4?-1:1,j=i%4;teddy(S,null,k*(3.35+(j%2)*.1),1.35+j*.72,-5.4+(j%2)*.3,1,cs[i%5])}
      /* fête derrière : grande roue et chapiteaux */
      var w=S.wh=M3.group(S,null,-15,9,-26);var ri=new T.Mesh(new T.TorusGeometry(7,.14,6,40),basic(YEL,{fog:false}));w.add(ri);var ri2=new T.Mesh(new T.TorusGeometry(6.2,.08,6,40),basic(RED,{fog:false}));w.add(ri2);S.cab=[];for(i=0;i<10;i++){var a=i/10*6.283,sp=M3.box(S,w,.1,7,.1,basic(0xf1ece2,{fog:false}),Math.cos(a)*3.5,Math.sin(a)*3.5,0);sp.rotation.z=a-Math.PI/2;var cb=M3.box(S,w,1,.8,.8,basic(K3.CONF[i%5],{fog:false}),Math.cos(a)*7,Math.sin(a)*7,.3);S.cab.push(cb)}
      [[13,-20,BLU],[19,-26,PUR],[-7,-32,RED]].forEach(function(t){M3.cyl(S,null,2.6,2.6,2.4,CR,t[0],1.2,t[1]);M3.cone(S,null,3.1,2.6,t[2],t[0],3.7,t[1]);M3.sph(S,null,.2,K3.glow(S,YEL),t[0],5.1,t[1],{seg:8})});
      S.v=M3.perso(S,{random:true,x:-3.2,z:-1.2,yaw:Math.PI-.3});M3.box(S,S.v.m,.7,.06,.7,RED,0,2.05,0);
      /* viseur et balles en réserve */
      S.aim=v3(0,1.4,TZ);S.cr=M3.group(S);var r=new T.Mesh(new T.RingGeometry(.17,.215,30),basic(0xffffff,{depthTest:false,transparent:true}));S.cr.add(r);var r2=new T.Mesh(new T.CircleGeometry(.04,12),basic(RED,{depthTest:false,transparent:true}));S.cr.add(r2);S.crm=r;r.renderOrder=r2.renderOrder=8;
      S.dots=K3.inst(S,new T.SphereGeometry(.035,8,6),null,Array.from({length:10},function(){return {s:0}}),{noShadow:true,mat:basic(0xffffff,{transparent:true,opacity:.7})});
      S.res=[];for(i=0;i<5;i++)S.res.push(M3.sph(S,null,.15,S.skin&&S.skin.v||CR,1.9+i*.36,1.15,.65,{r:.5}));S.hb=M3.sph(S,null,.15,S.skin&&S.skin.v||CR,.5,1.3,4.4,{r:.5});
      S.n=0;S.rat=0;S.cb=0;S.arm=0;S.hold=false;mkStand(S)},
    view:function(S,C,k){M3.cam(C,S.aim.x*.12,2.05,7.4,S.aim.x*.2,1.85,-3,k)},
    hud:function(S){return '<span>Stand <b>'+(S.n+1)+' / 8</b></span><span>Score <b>'+S.score+'</b></span><span>Boîtes <b>'+S.dn+' / '+S.tot+'</b></span><span>Stands ratés <b>'+S.rat+' / 3</b></span>'},
    step:function(S,C,dt){var i;S.wh.rotation.z+=dt*.12;S.cab.forEach(function(c){c.rotation.z=-S.wh.rotation.z});M3.anim(S.v,dt,{});S.ban-=dt;S.arm=Math.max(0,S.arm-dt);
      var bk=Math.floor(S.t*4);if(bk!==S.bk){S.bk=bk;S.bul.forEach(function(b,q){K3.put(S.bu,q,{x:b.x,y:b.y,z:b.z,s:b.s*((q+bk)%3?1:.62)})})}
      S.sh.forEach(function(s){if(!s.a)return;var nx=s.x0+Math.sin(S.t*s.v)*s.a,d=nx-s.x;s.x=nx;s.g.position.x=nx;S.cans.forEach(function(c){if(c.s===s&&c.st==='rest')c.x+=d})});
      var dx=lr(C),dy=ud(C);if(dx||dy){S.aim.x=K.clamp(S.aim.x+dx*2.6*dt,-3.4,3.4);S.aim.y=K.clamp(S.aim.y+dy*2.2*dt,.7,4.2)}
      var h=!!(C.keys.Space||C.keys.Enter||S.hold);if(S.st==='aim'){if(h&&!S.ball&&S.balls>0){S.dnn=true;S.ch=Math.min(1,S.ch+dt*1.5)}else if(S.dnn&&!h){S.dnn=false;throwB(S,C)}}
      /* balle : petits pas pour ne jamais traverser une boîte */
      for(i=0;i<4;i++){var q=dt/4,b=S.ball;if(b){b.l+=q;b.vy-=9.8*q;b.x+=b.vx*q;b.y+=b.vy*q;b.z+=b.vz*q;
          S.cans.forEach(function(c){if(c.st==='gone'||c.st==='lie')return;var e=bump(S,C,b,c,CR0+.2);if(!e||e.v<.3)return;var hv=c.t==='h';if(c.st==='rest'){if(hv&&b.p<1.45){b.vx-=e.x*e.v*1.4;b.vy-=e.y*e.v*1.4;b.vz-=e.z*e.v*1.4;K.sfx('hit');K3.label(S,c.x,c.y+.6,c.z+.6,'TROP LOURD','#c8ccd4',.5);return}wake(S,C,c,e.x*e.v*.5*b.p*.7,Math.abs(e.y)*e.v*.25+1,e.z*e.v*.45*b.p*.7)}else{c.vx+=e.x*e.v*.3;c.vy+=e.y*e.v*.3;c.vz+=e.z*e.v*.3}var k=(hv?.6:.38)/b.p;b.vx-=e.x*e.v*k;b.vy-=e.y*e.v*k;b.vz-=e.z*e.v*k});
          S.sh.forEach(function(s){if(b.vy<0&&b.y-.17<s.y&&b.y>s.y-.1&&Math.abs(b.x-s.x)<s.w/2&&Math.abs(b.z-TZ)<.55){b.y=s.y+.17;b.vy*=-.4}});if(b.z<-5.7&&b.vz<0){b.z=-5.7;b.vz*=-.3;K.sfx('hit')}if(b.y<.17){b.y=.17;b.vy*=-.45;b.vx*=.8;b.vz*=.8}
          if(b.l>1.9){S.scene.remove(b.m);S.ball=null}else{b.m.position.set(b.x,b.y,b.z);b.m.rotation.x-=q*12}}
        physCans(S,C,q)}
      S.cans.forEach(function(c){if(c.st!=='gone'){c.m.position.set(c.x,c.y,c.z);c.m.rotation.set(c.rx,c.st==='rest'?c.ry:0,c.rz)}});
      /* bilan du stand */
      var mv=S.cans.some(function(c){return c.st==='fly'});
      if(S.st==='aim'){if(S.dn>=S.tot){S.st='ok';S.wt=2;var bo=50+S.balls*25;S.add(bo);K.sfx('win');C.pop('Tout est tombé ! +'+bo,'#3fe09a','58px');for(i=0;i<3;i++)K3.burst(S,-2+i*2,3.6,-2,K3.CONF,{n:24,sp:3,up:3,s:.13,l:1.4});S.v.st.wave=1.6}
        else if(!S.balls&&!S.ball&&!mv){S.wt+=dt;if(S.wt>.5){S.st='ko';S.wt=1.8;S.rat++;K.sfx('lose');C.pop('Il en reste '+(S.tot-S.dn),'#ff6a4a','58px')}}}
      else{S.wt-=dt;if(S.wt<=0){if(S.rat>=3){S.end('Trois stands ratés.<br>Tu es arrivé au stand <b>'+(S.n+1)+' / 8</b> · Score <b>'+S.score+'</b>');return}S.n++;if(S.n>=8){S.n=7;S.win('Tu as fait toute la fête foraine !<br>Score <b>'+S.score+'</b>');return}mkStand(S);K.sfx('ui')}}
      /* viseur, réserve, pointillés */
      var on=S.st==='aim'&&S.balls>0&&!S.ball;S.cr.visible=S.st==='aim'&&S.balls>0;S.cr.position.set(S.aim.x,S.aim.y,TZ+.45);S.cr.scale.setScalar(1+S.ch*.35);S.crm.material.color.setHex(S.ch>.68?0x3fe09a:0xffffff);var tf=.62-.3*S.ch;
      for(i=0;i<10;i++){var u=tf*(i+1.5)/11.5;K3.put(S.dots,i,{x:.5+(S.aim.x-.5)*u/tf,y:1.45+((S.aim.y-1.45)/tf+4.9*tf)*u-4.9*u*u,z:4.6+(TZ-4.4)*u/tf,s:on?1:0})}
      S.hb.visible=on;S.hb.position.set(.5+S.ch*.12,1.3-S.ch*.1,4.5+S.ch*.5);S.res.forEach(function(r,j){r.visible=j<S.balls-(on?1:0)});
      K3.say(S,'t',S.ban>0?'<span class="big">'+STD[S.n].n+'</span>':'');K3.say(S,'b',S.ch>.05?K3.bar(S.ch>.68?'Lancer puissant !':'Force',S.ch,[.68,1]):S.n===0&&S.balls===3&&!S.ball?'<span class="tag">Vise le bas de la pile</span>':'')},
    mouse:function(S,t,x,y,C){if(S.st==='aim'||t==='move'){v2a(S,C,x,y)}if(t==='down')S.hold=true;if(t==='up')S.hold=false}});
  function v2a(S,C,x,y){var c=C.cam,p=v3(x/480-1,1-y/270,.5).unproject(c).sub(c.position),k=(TZ+.2-c.position.z)/p.z;S.aim.x=K.clamp(c.position.x+p.x*k,-3.4,3.4);S.aim.y=K.clamp(c.position.y+p.y*k,.7,4.2)}

  /* =====================================================================
     PUNCHING-BALL : les coups arrivent en rythme, on frappe quand le cercle se referme
     ===================================================================== */
  var PT={l:{x:-1.25,y:1.95,c:BLU,a:'←',n:'GAUCHE'},r:{x:1.25,y:1.95,c:RED,a:'→',n:'DROITE'},u:{x:0,y:3.05,c:YEL,a:'↑',n:'UPPERCUT'},d:{x:0,y:.75,c:PUR,a:'↓',n:'ESQUIVE'}};
  var RND=[{d:32,g:.92,le:1.05,dk:.1},{d:32,g:.74,le:.92,dk:.16},{d:34,g:.6,le:.8,dk:.2}];
  function arrow(ch,col){var c=document.createElement('canvas');c.width=c.height=160;var g=c.getContext('2d');g.beginPath();g.arc(80,80,66,0,7);g.fillStyle=col;g.fill();g.lineWidth=9;g.strokeStyle='#141210';g.stroke();g.translate(80,80);g.rotate({'↑':0,'→':Math.PI/2,'↓':Math.PI,'←':-Math.PI/2}[ch]);g.beginPath();g.moveTo(0,-40);g.lineTo(34,0);g.lineTo(13,0);g.lineTo(13,36);g.lineTo(-13,36);g.lineTo(-13,0);g.lineTo(-34,0);g.closePath();g.fillStyle='#f1ece2';g.fill();g.lineWidth=6;g.stroke();var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
  function hex(c){return '#'+('000000'+c.toString(16)).slice(-6)}
  function circTex(){var c=document.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d');g.beginPath();g.arc(128,128,112,0,7);g.lineWidth=14;g.strokeStyle='#fff';g.stroke();var t=new T.CanvasTexture(c);return t}
  function note(S,k,t){var p=PT[k],g=M3.group(S,null,p.x,p.y,.55),m=function(tx,s,o){var q=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true,toneMapped:false,opacity:o}));q.scale.setScalar(s);q.renderOrder=7;g.add(q);return q};
    var a=m(S.ar[k],.95,.95),r=m(S.rt,2.6,1);r.material.color.setHex(p.c);S.q.push({k:k,at:t,g:g,a:a,r:r,s:S.t})}
  function killN(S,n){S.scene.remove(n.g);n.a.material.dispose();n.r.material.dispose();n.dead=true}
  function punch(S,k){S.pu={k:k,t:0};if(k==='d')return;var f=k==='l'?1:k==='r'?-1:0;S.bvx+=f*2.4;S.bvz-=k==='u'?1.4:3.2;S.sq=1}
  function hitN(S,C,k){if(S.st!=='go')return;var i,n=null;punch(S,k);
    if(S.fr){if(k==='d')return;S.fc++;S.add(3);S.kp=Math.min(1,S.kp+.006);K.sfx('hit');K3.burst(S,PT[k].x*.5,PT[k].y,.45,[YEL,RED,CR],{n:5,sp:4,up:3,s:.1,l:.4});C.shake(2);return}
    for(i=0;i<S.q.length;i++)if(!S.q[i].dead&&S.q[i].k===k&&Math.abs(S.q[i].at-S.t)<.24){n=S.q[i];break}
    var p=PT[k];if(!n){if(S.q.some(function(o){return !o.dead&&Math.abs(o.at-S.t)<.3})){S.cb=0;K.sfx('die');K3.label(S,p.x,p.y+.5,.8,'RATÉ','#ff6a4a',.6)}else if(k!=='d')K.sfx('tick');return}
    var d=Math.abs(n.at-S.t),pf=d<.1;killN(S,n);S.cb++;S.mb=Math.max(S.mb,S.cb);var mu=Math.min(5,1+Math.floor(S.cb/8)),pt=(pf?20:10)*mu;S.add(pt);S.kp=Math.min(1,S.kp+(pf?.013:.008));if(pf)S.pf++;
    K.sfx(k==='d'?'boost':pf?'pickup':'hit');if(k!=='d')K.sfx('hit');K3.label(S,p.x,p.y+.55,.8,pf?'PARFAIT +'+pt:'+'+pt,pf?'#3fe09a':'#f1ece2',pf?.72:.5);K3.burst(S,p.x*.5,p.y,.45,pf?[p.c,YEL,0xffffff]:[p.c],{n:pf?20:9,sp:pf?5:3,up:3,s:.12,l:.5});if(pf)C.shake(3);if(S.cb%16===0){C.pop('Série de '+S.cb+' !','#f3c623','54px');K.sfx('win');if(S.cr)S.cr.k=.6}}
  K3.game({id:'m3boxe',fov:42,camK:5,
    intro:'Trois rounds contre le sac. Les coups arrivent en rythme : frappe dans la bonne direction <b>pile quand le cercle se referme</b>. ↓ pour esquiver quand le sac revient. Enchaîne pour multiplier tes points, puis tape comme un fou pendant la <b>frénésie</b> à la fin du round. Remplis la jauge K.-O. pour exploser le sac !',
    keys:'<kbd>←</kbd> gauche · <kbd>→</kbd> droite · <kbd>↑</kbd> uppercut · <kbd>↓</kbd> esquive (ou clique sur la cible)',
    init:function(S){K3.world(S,{sky:0x2b2430,top:0x141018,ground:0x3a332e,near:18,far:46,shadow:9});S.scene.add(new T.AmbientLight(0xffe4c8,.5));
      /* ring */
      M3.box(S,null,9,.5,8,0x2f5f8f,0,-.27,0);M3.box(S,null,9.3,.4,8.3,INK,0,-.36,0);var c=new T.Mesh(new T.CircleGeometry(1.7,40),M3.mat(S,CR,.9));c.rotation.x=-Math.PI/2;c.position.y=-.012;c.receiveShadow=true;S.scene.add(c);var c2=new T.Mesh(new T.RingGeometry(1.35,1.5,40),M3.mat(S,RED,.9));c2.rotation.x=-Math.PI/2;c2.position.y=-.006;S.scene.add(c2);S.ground.position.y=-1;
      [[-4.2,-3.7,RED],[4.2,-3.7,BLU],[-4.2,3.7,BLU],[4.2,3.7,RED]].forEach(function(p){M3.box(S,null,.28,1.9,.28,p[2],p[0],.9,p[1])});[.6,1.1,1.6].forEach(function(y,i){var co=[RED,CR,BLU][i];M3.box(S,null,8.4,.06,.06,co,0,y,-3.7);[-1,1].forEach(function(k){M3.box(S,null,.06,.06,7.4,co,k*4.2,y,0)})});
      var pt=[],bn=[];for(var r=0;r<4;r++){bn.push({x:0,y:-.6+r*.55,z:-6.4-r*1.1,sx:22,sy:.6,sz:1.1});for(var i=0;i<20;i++)pt.push([-9.8+i*1.03+(r%2)*.4,-.3+r*.55,-6.4-r*1.1])}K3.inst(S,new T.BoxGeometry(1,1,1),0x4a4048,bn);K3.crowd(S,pt);
      M3.box(S,null,26,9,.3,0x4a3a44,0,3.4,-11);for(i=0;i<4;i++){M3.box(S,null,2.2,.18,.5,INK,-4.8+i*3.2,6.1,-3);M3.box(S,null,2,.06,.4,K3.glow(S,0xfff2c0),-4.8+i*3.2,5.98,-3)}
      [-1,1].forEach(function(k){var sg=K3.sprite(k<0?'PIXEL':'BOXING','#f3c623',1.35);sg.material.depthTest=true;sg.position.set(k<0?-7.4:5.2,4.3,-10.4);S.scene.add(sg)});
      /* sac suspendu */
      M3.box(S,null,.18,.18,9,0x55505a,0,5.6,0);S.bg=M3.group(S,null,0,5.5,-.1);for(i=0;i<9;i++)M3.sph(S,S.bg,.06,0xb8bcc4,0,-.1-i*.19,0,{seg:8,m:.6,r:.3});S.bb=M3.group(S,S.bg,0,-3.45,0);var bc=S.skin&&S.skin.v||RED;M3.cyl(S,S.bb,.5,.54,2,bc,0,.2,0,{r:.42,seg:26});M3.sph(S,S.bb,.5,bc,0,1.2,0,{r:.42}).scale.y=.45;M3.sph(S,S.bb,.54,S.skin&&S.skin.v||0xa8230f,0,-.8,0,{r:.42}).scale.y=.45;[.85,-.45].forEach(function(y){M3.cyl(S,S.bb,.535,.545,.14,CR,0,y,0,{seg:26})});var lo=new T.Mesh(new T.CircleGeometry(.24,5),M3.mat(S,YEL,.4));lo.position.set(0,.25,.535);S.bb.add(lo);
      S.p=M3.perso(S,{z:1.55,scale:.86});S.p.yaw=0;if(S.p.P)S.p.P.hands&&S.p.P.hands.forEach(function(h){M3.sph(S,h,.15,RED,0,-.03,0,{r:.35,seg:14})});
      S.co=M3.perso(S,{random:true,x:-2.5,z:-1.3,yaw:Math.PI-1.1});
      S.ar={};Object.keys(PT).forEach(function(k){S.ar[k]=arrow(PT[k].a,hex(PT[k].c))});S.rt=circTex();
      S.q=[];S.bx=S.bz=S.bvx=S.bvz=0;S.sq=0;S.r=0;S.st='wait';S.wt=1.6;S.cb=S.mb=S.pf=0;S.kp=0;S.hp=5;S.pu=null;S.nt=0;S.fc=0;S.ko=false;S.lk='l'},
    view:function(S,C,k){M3.cam(C,1.5+Math.sin(S.t*.4)*.25,2.75,6.3,.12,1.75,0,k)},
    hud:function(S){return '<span>Round <b>'+Math.min(3,S.r+1)+' / 3</b></span><span>Score <b>'+S.score+'</b></span><span>Série <b>'+S.cb+'</b> (×'+Math.min(5,1+Math.floor(S.cb/8))+')</span><span>Énergie <b>'+K3.hearts(S.hp,5)+'</b></span>'},
    step:function(S,C,dt){var R=RND[Math.min(2,S.r)],i;K3.cheer(S,dt);
      if(S.st==='wait'){S.wt-=dt;if(!S.ann){S.ann=true;C.pop('Round '+(S.r+1),'#f3c623','84px');K.sfx('go')}if(S.wt<=0){S.st='go';S.rt0=S.t;S.nt=S.t+R.le+.2;S.fr=false}}
      if(S.st==='go'){var e=S.t-S.rt0,left=R.d-e;
        if(!S.fr&&left<5){S.fr=true;S.q.forEach(function(n){if(!n.dead)killN(S,n)});C.pop('FRÉNÉSIE ! Tape vite','#e2361b','60px');K.sfx('boost');S.cr.k=.7}
        if(!S.fr)while(S.nt<S.t+R.le&&S.nt<S.rt0+R.d-5.2){var ks=S.lk==='d'?['l','r','u']:Math.random()<R.dk?['d']:['l','r','l','r','u'],k=K.pick(ks);note(S,k,S.nt);S.lk=k;S.nt+=R.g*(Math.random()<.18&&S.r?.72:1)}
        if(left<=0){S.fr=false;S.r++;S.kp=Math.min(1,S.kp+.02);
          if(S.kp>=1||S.r>=3){S.st='ko';S.wt=2.4;S.ko=S.kp>=1;if(S.ko){S.add(300);C.pop('K.-O. ! +300','#f3c623','110px');K.sfx('win');S.bb.visible=false;for(i=0;i<4;i++)K3.burst(S,0,1.4+i*.5,0,i%2?K3.CONF:[RED,CR],{n:45,sp:7,up:7,s:.2,l:1.6});C.shake(14);S.cr.k=1}else{C.pop('Fin du combat','#f1ece2','70px');K.sfx('go')}}
          else{S.st='wait';S.wt=2.6;S.ann=false;S.hp=Math.min(5,S.hp+1);K.sfx('win')}}}
      if(S.st==='ko'){S.wt-=dt;S.p.st.wave=1;if(S.wt<=0){var m='Coups parfaits : <b>'+S.pf+'</b> · Meilleure série : <b>'+S.mb+'</b><br>Score <b>'+S.score+'</b>';if(S.ko)S.win('Le sac a explosé !<br>'+m);else S.end(m);return}}
      /* cibles */
      S.q=S.q.filter(function(n){if(n.dead)return false;var u=n.at-S.t;n.r.scale.setScalar(1.12+Math.max(0,u)*2.1);n.r.material.color.setHex(Math.abs(u)<.1?0x3fe09a:PT[n.k].c);n.g.scale.setScalar(Math.min(1,(S.t-n.s)*7));if(u>-.22)return true;
        killN(S,n);S.cb=0;if(n.k==='d'){S.hp--;K.sfx('crash');C.shake(9);S.bvz+=5;S.oof=.5;K3.label(S,0,2.4,1.2,'OUILLE !','#ff6a4a',.8);if(S.hp<=0){S.end('Le sac t\'a mis K.-O. au round <b>'+(S.r+1)+'</b>.<br>Meilleure série : <b>'+S.mb+'</b> · Score <b>'+S.score+'</b>');return false}}else K3.label(S,PT[n.k].x,PT[n.k].y,.8,'TROP TARD','#b8b2a8',.5);return false});if(S.over)return;
      /* le sac revient vers toi juste avant une esquive */
      S.q.forEach(function(n){if(n.k==='d'){var u=n.at-S.t;if(u<.22&&u>-.1)S.bvz+=dt*26}});
      S.bvx+=(-S.bx*30-S.bvx*2.4)*dt;S.bvz+=(-S.bz*30-S.bvz*2.4)*dt;S.bx+=S.bvx*dt;S.bz+=S.bvz*dt;S.bx=K.clamp(S.bx,-.5,.5);S.bz=K.clamp(S.bz,-.6,.42);S.bg.rotation.set(-S.bz,0,S.bx);S.sq=Math.max(0,S.sq-dt*6);S.bb.scale.set(1+S.sq*.1,1-S.sq*.05,1-S.sq*.1);
      /* gestes du perso : garde haute, puis coup */
      M3.anim(S.co,dt,{});var p=S.p,P=p.P;M3.anim(p,dt,{});S.oof=Math.max(0,(S.oof||0)-dt);var bob=Math.sin(S.t*7)*.03,lean=0,dk=0;
      if(P&&S.st!=='ko'){var a=[[1.05,.12,1.9],[1.05,-.12,1.9]];
        if(S.pu){S.pu.t+=dt;var u=S.pu.t/.24,w=u<.4?u/.4:Math.max(0,1-(u-.4)/.6),kk=S.pu.k;if(kk==='l'){a[0]=[1.05+.45*w,.12-.22*w,1.9*(1-w)];lean=-.35*w}if(kk==='r'){a[1]=[1.05+.45*w,-.12+.22*w,1.9*(1-w)];lean=.35*w}if(kk==='u'){a[1]=[.5+2*w,-.1,1.5-.5*w];lean=.25*w;dk=-.12*w}if(kk==='d'){dk=S.pu.t<.36?.42*Math.sin(Math.min(1,S.pu.t/.36)*Math.PI):0;if(S.pu.t>.36)S.pu=null}else if(u>=1)S.pu=null}
        M3.arms(p,a[0][0],a[0][1],a[1][0],a[1][1]);if(P.elbows){P.elbows[0].rotation.x=a[0][2];P.elbows[1].rotation.x=a[1][2]}if(P.torso)P.torso.rotation.y=lean;P.legs[0].rotation.x=.25+dk*1.6;P.legs[1].rotation.x=-.2+dk*1.6;P.knees[0].rotation.x=-.25-dk*3;P.knees[1].rotation.x=-.3-dk*2}
      p.m.position.y=bob-dk;p.m.position.z=S.oof?S.oof*.8:0;p.m.rotation.x=S.oof?-S.oof*.5:0;
      K3.say(S,'b',K3.bar(S.fr?'FRÉNÉSIE : tape n\'importe où !':'Jauge K.-O.',S.kp))},
    key:function(S,k,down,C,e){if(!down||(e&&e.repeat))return;if(k==='Space')hitN(S,C,S.fr?(S.fc%2?'l':'r'):'u');else if(KD[k])hitN(S,C,KD[k])},
    mouse:function(S,t,x,y,C){if(t!=='down')return;if(S.fr){hitN(S,C,S.fc%2?'l':'r');return}var b='u',bd=1e9;Object.keys(PT).forEach(function(k){var q=v3(PT[k].x,PT[k].y,.55).project(C.cam),d=K.dist(x,y,480+q.x*480,270-q.y*270);if(d<bd){bd=d;b=k}});hitN(S,C,b)}});

  /* =====================================================================
     TRAMPOLINE : rebond au bon moment, figures en l'air, jury
     ===================================================================== */
  var TY=1,G=13;
  var DEM=[{t:'1 salto avant',f:function(q){return q.s>=1}},{t:'1 salto arrière',f:function(q){return q.s<=-1}},{t:'1 vrille',f:function(q){return q.v>=1}},{t:'2 saltos avant',f:function(q){return q.s>=2}},{t:'1 salto arrière + 1 vrille',f:function(q){return q.s<=-1&&q.v>=1}},{t:'2 vrilles',f:function(q){return q.v>=2}},{t:'2 saltos arrière',f:function(q){return q.s<=-2}},{t:'2 saltos + 1 vrille',f:function(q){return Math.abs(q.s)>=2&&q.v>=1}},{t:'3 saltos',f:function(q){return Math.abs(q.s)>=3}}];
  function card(S,j,n){var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d');g.fillStyle='#f1ece2';g.fillRect(0,0,128,128);g.lineWidth=10;g.strokeStyle='#141210';g.strokeRect(5,5,118,118);g.fillStyle=n>=9?'#1f9a5a':n>=6?'#141210':'#e2361b';g.font='400 76px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,64,70);var m=S.jc[j].material;if(m.map)m.map.dispose();m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;S.jc[j].visible=true}
  function launch(S,h){S.h=h;S.vy=Math.sqrt(2*G*h);S.y=0;S.sR=0;S.vR=0;S.pr=null;S.np=0;S.tk=0;S.air=2*S.vy/G;S.up=true}
  K3.game({id:'m3trampoline',fov:46,camK:5,
    intro:'75 secondes devant le jury. Appuie sur <b>Espace quand le cercle jaune se referme</b> sur la toile : tu rebondis plus haut. En l\'air, maintiens ← ou → pour les saltos, ↑ pour les vrilles, et <b>relâche pour te remettre droit</b>. Fais la figure demandée pour un gros bonus, et attrape les ballons !',
    keys:'<kbd>Espace</kbd> rebondir pile au bon moment · <kbd>←</kbd> <kbd>→</kbd> saltos · <kbd>↑</kbd> vrille (clic : bas = rebond, côtés = saltos, haut = vrille)',
    init:function(S){K3.world(S,{sky:0xbfe4f7,top:0x3f8fe0,ground:0x6fb35c,near:40,far:120,shadow:13});K3.clouds(S,9,15,-45,120);
      var tk=new T.Mesh(new T.RingGeometry(9,13,48),M3.mat(S,0xc8573a,.95));tk.rotation.x=-Math.PI/2;tk.position.y=.01;tk.receiveShadow=true;S.scene.add(tk);
      M3.cyl(S,null,2.75,2.75,.14,BLU,0,TY-.06,0,{seg:44});M3.cyl(S,null,2.2,2.2,.16,0xf1ece2,0,TY-.055,0,{seg:44});S.to=M3.cyl(S,null,2.12,2.12,.05,INK,0,TY+.02,0,{seg:44,r:.6});var cr=M3.group(S,S.to);M3.box(S,cr,1.2,.012,.12,RED,0,.03,0);M3.box(S,cr,.12,.012,1.2,RED,0,.03,0);for(var i=0;i<10;i++){var a=i/10*6.283;M3.cyl(S,null,.07,.07,TY,0x9aa0a8,Math.cos(a)*2.6,TY/2,Math.sin(a)*2.6,{seg:8,m:.5,r:.4})}
      var bn=[],pt=[];for(var r=0;r<5;r++){bn.push({x:0,y:.4+r*.7,z:-13-r*1.3,sx:34,sy:.8+r*.02,sz:1.3});for(i=0;i<26;i++)pt.push([-16+i*1.27+(r%2)*.5,.8+r*.7,-13-r*1.3])}K3.inst(S,new T.BoxGeometry(1,1,1),0xb8bcc4,bn);K3.crowd(S,pt);
      var fl=[];for(i=0;i<9;i++){M3.cyl(S,null,.06,.06,8,0xe8e8ec,-17+i*4.25,4,-20,{seg:6});fl.push({x:-16.2+i*4.25,y:7.3,z:-20,sx:1.5,sy:.95,sz:.05,c:K3.CONF[i%5]})}K3.inst(S,new T.BoxGeometry(1,1,1),null,fl);K3.trees(S,[[-22,-14,2],[23,-15,2.2],[-26,-6,1.8],[26,-5,1.7]]);
      /* jury */
      M3.box(S,null,4.6,.9,.8,0x1f4f7f,6.2,.45,-3.2);M3.box(S,null,4.7,.08,.95,CR,6.2,.93,-3.2);S.ju=[];S.jc=[];for(i=0;i<3;i++){S.ju.push(M3.perso(S,{random:true,x:4.8+i*1.4,z:-4,yaw:Math.PI+.5}));var c=new T.Mesh(new T.PlaneGeometry(.95,.95),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}));c.position.set(4.8+i*1.4,2.45,-3.4);c.visible=false;S.scene.add(c);S.jc.push(c)}
      S.pv=M3.group(S);S.p=M3.perso(S,{par:S.pv,scale:.85});S.p.sh.visible=false;S.p.g.position.y=-.95;S.sh=new T.Mesh(new T.CircleGeometry(.6,24),basic(0x000000,{transparent:true,opacity:.4,depthWrite:false}));S.sh.rotation.x=-Math.PI/2;S.sh.position.y=TY+.06;S.scene.add(S.sh);
      S.ri=K3.ring(S,1,.07,YEL,1);S.ri.position.y=TY+.09;S.r0=K3.ring(S,.62,.08,GRN,1);S.r0.position.y=TY+.085;
      /* règle de hauteur */
      for(i=1;i<=10;i++){M3.box(S,null,i%5?.35:.7,.06,.06,i%5?CR:YEL,-3.4,TY+i,-.6);}M3.box(S,null,.08,10.4,.08,0x9aa0a8,-3.6,TY+5.1,-.6);S.mk=M3.cone(S,null,.16,.4,RED,-3.05,TY,-.6,{seg:8});S.mk.rotation.z=Math.PI/2;
      S.ba=[];S.bt=2;S.cb=0;S.mh=0;S.di=0;S.dem=DEM[0];S.sit=0;S.nf=0;S.tb=0;S.sag=0;S.hold=null;launch(S,2.4)},
    view:function(S,C,k){var y=S.y;M3.cam(C,1.2,TY+1.9+y*.62,10.2+Math.min(3.5,y*.3),.7,TY+1+y*.72,0,k)},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Hauteur <b>'+S.y.toFixed(1)+' m</b></span><span>Rebonds parfaits <b>×'+Math.max(1,S.cb)+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(75-S.t))+' s</b></span>'},
    step:function(S,C,dt){var p=S.p,P=p.P,i;K3.cheer(S,dt);S.ju.forEach(function(j){M3.anim(j,dt,{})});S.jt=(S.jt||0)-dt;if(S.jt<=0)S.jc.forEach(function(c){c.visible=false});
      if(S.t>=75&&S.y<.3){S.end('Hauteur maximale : <b>'+S.mh.toFixed(1)+' m</b> · Figures réussies : <b>'+S.nf+'</b><br>Ballons : <b>'+S.tb+'</b> · Score <b>'+S.score+'</b>');return}
      S.sgv=(S.sgv||0)+(-S.sag*260-(S.sgv||0)*9)*dt;S.sag+=S.sgv*dt;S.to.position.y=TY+.02+K.clamp(S.sag,-.35,.12);
      if(S.sit>0){S.sit-=dt;S.y=0;if(S.sit<=0)launch(S,2.4)}
      else{S.vy-=G*dt;S.y+=S.vy*dt;S.mh=Math.max(S.mh,S.y);
        /* figures */
        var d=S.hold==='l'||S.hold==='r'?(S.hold==='r'?1:-1):lr(C),w=S.hold==='u'||ud(C)>0,TA=6.2832;
        S.w1=(S.w1||0)+((d*9.2)-(S.w1||0))*Math.min(1,dt*12);S.w2=(S.w2||0)+((w?10:0)-(S.w2||0))*Math.min(1,dt*12);S.sR+=S.w1*dt;S.vR+=S.w2*dt;
        /* aide : quand on relâche, le perso finit son tour ou revient droit */
        if(!d){var g1=Math.round(S.sR/TA)*TA;S.sR+=(g1-S.sR)*Math.min(1,dt*5.5)}if(!w){var g2=Math.round(S.vR/TA)*TA;S.vR+=(g2-S.vR)*Math.min(1,dt*6)}
        S.tk+=((d?1:0)-S.tk)*Math.min(1,dt*9);
        if(S.y<=0&&S.vy<0)landT(S,C)}
      /* temps restant avant la toile */
      var tl=S.sit>0?9:(S.vy+Math.sqrt(Math.max(0,S.vy*S.vy+2*G*Math.max(0,S.y))))/G;S.tl=tl;var sh=tl<1.05&&S.vy<0;S.ri.visible=sh;S.ri.scale.setScalar(.62+tl*2.1);S.ri.material.color.setHex(tl<.16?GRN:YEL);S.r0.material.opacity=sh?1:.35;
      S.pv.position.y=TY+.98+Math.max(-.2,S.y+(S.y<=.01?S.sag:0));p.g.rotation.y=0;p.yaw=0;M3.anim(p,dt,{});S.pv.rotation.set(0,0,0);S.pv.rotation.order='ZYX';S.pv.rotation.z=-S.sR;S.pv.rotation.y=-Math.PI/2+S.vR+(S.tk<.5?.5*(1-S.tk*2):0);S.p.g.position.y=-.95;
      if(P){var t=S.tk,st=S.sit>0;if(st){K3.sit(p);p.m.position.y=-.55;M3.arms(p,.4,.3,.4,-.3)}else{p.m.position.y=0;var o=Math.sin(S.t*9)*.12*(S.y<1.2?1:.4);P.legs[0].rotation.x=t*1.9;P.legs[1].rotation.x=t*1.9;P.knees[0].rotation.x=-t*2.2;P.knees[1].rotation.x=-t*2.2;var ar=w?.3:S.vy>0?2.6:1.2;M3.arms(p,t*1.2+(1-t)*(w?1.2:.2),(1-t)*(w?-.3:-ar*.6+o),t*1.2+(1-t)*(w?1.2:.2),(1-t)*(w?.3:ar*.6-o))}}
      S.sh.material.opacity=.42*(1-Math.min(.8,S.y/11));S.sh.scale.setScalar(1+S.y*.06);S.mk.position.y=TY+Math.max(0,S.y);
      /* ballons */
      S.bt-=dt;if(S.bt<=0&&S.ba.length<3){S.bt=K.rnd(2,4);var gd=Math.random()<.2,m=M3.sph(S,null,.38,gd?YEL:K.pick([RED,BLU,PUR,GRN]),K.pick([-1,1])*K.rnd(5,6),TY+K.rnd(2,Math.max(3,Math.min(8.5,S.h+.8))),0,{r:.3});m.scale.y=1.18;M3.cyl(S,m,.012,.012,.8,CR,0,-.75,0,{seg:4});S.ba.push({m:m,v:m.position.x>0?-1:1,g:gd,ph:K.rnd(0,6)})}
      S.ba=S.ba.filter(function(b){b.m.position.x+=b.v*1.15*dt;b.m.position.y+=Math.sin(S.t*2+b.ph)*dt*.3;var x=b.m.position.x,h=Math.hypot(x,b.m.position.y-S.pv.position.y);if(h<1.15){var v=b.g?50:15;S.add(v);S.tb++;K.sfx('eat');K3.label(S,x,b.m.position.y+.5,.6,'+'+v,'#f3c623',.7);K3.burst(S,x,b.m.position.y,.2,[b.m.material.color.getHex(),CR],{n:18,sp:4,up:3,s:.13});S.scene.remove(b.m);return false}if(Math.abs(x)>7.5){S.scene.remove(b.m);return false}return true});
      K3.say(S,'l','<span class="tag" style="background:#1f4f7f">Le jury veut : <b style="color:#f3c623">'+S.dem.t+'</b></span>');K3.say(S,'b',S.t<7&&sh?'<span class="tag">Espace quand le cercle se referme</span>':S.sit>0?'<span class="tag">Relève-toi…</span>':'')},
    key:function(S,k,down,C,e){if(k==='Space'&&down&&!(e&&e.repeat))tapT(S,C)},
    mouse:function(S,t,x,y,C){if(t==='up'){S.hold=null;return}if(t==='down'||S.hold){if(S.vy<0&&S.tl<.4){if(t==='down')tapT(S,C);S.hold=null;return}S.hold=x<330?'l':x>630?'r':y<300?'u':null}}});
  function tapT(S,C){if(S.sit>0||S.vy>0||S.tl>.9)return;S.np++;S.pr=S.t}
  function landT(S,C){var TA=6.2832,ns=Math.round(S.sR/TA),nv=Math.round(S.vR/TA),e1=Math.abs(S.sR-ns*TA),e2=Math.abs(S.vR-nv*TA);S.y=0;S.sgv=-Math.min(6,Math.abs(S.vy)*.5);
    if(e1>.85||e2>1.5){S.sit=1.3;S.cb=0;S.sR=ns*TA;S.vR=nv*TA;S.w1=S.w2=0;K.sfx('crash');C.shake(8);K3.label(S,0,TY+2.6,.8,'PATATRAS !','#ff6a4a',1);K3.burst(S,0,TY+.4,0,CR,{n:16,sp:4,up:3});[2,3,1].forEach(function(n,j){card(S,j,n)});S.jt=1.6;return}
    var d=S.pr==null?9:S.t-S.pr,h=S.h,gd=d<.13&&S.np===1,ok=d<.3,tx=[],pt=0,q={s:ns,v:nv};
    if(gd){S.cb++;h=Math.min(10,h+1.15);pt+=10*Math.min(6,S.cb);K.sfx('boost');K3.burst(S,0,TY+.2,0,[GRN,YEL,CR],{n:22,sp:5,up:4,s:.13})}else if(ok){S.cb=0;h=Math.min(10,h+.45);pt+=5;K.sfx('hit')}else{S.cb=0;h=Math.max(2.2,h-.5);K.sfx('tick')}
    K3.label(S,0,TY+1.6,1.4,gd?'PARFAIT ×'+S.cb:ok?'BIEN':S.pr==null?'':'TROP TÔT',gd?'#3fe09a':ok?'#f1ece2':'#b8b2a8',.8);
    var a=Math.abs(ns);if(a||nv){S.nf++;pt+=a*a*20+nv*nv*15+(a&&nv?25:0);if(a)tx.push((a>1?a+' saltos ':'Salto ')+(ns>0?'avant':'arrière'));if(nv)tx.push(nv>1?nv+' vrilles':'Vrille');var n0=Math.min(10,5+a*1.5+nv*1.2+(gd?1:0)-(e1+e2)*2);for(var j=0;j<3;j++)card(S,j,Math.round(K.clamp(n0+[-.4,.3,.1][j],1,10)));S.jt=2;S.ju.forEach(function(u){u.st.wave=1})}
    if(S.dem.f(q)){pt+=60+S.di*20;S.di++;S.dem=DEM[S.di%DEM.length];K.sfx('win');S.cr.k=.8;for(j=0;j<2;j++)K3.burst(S,j?2.5:-2.5,TY+1,0,K3.CONF,{n:28,sp:3,up:8,s:.16,l:1.3});C.pop('Demande réussie ! +'+pt,'#f3c623','52px')}else if(tx.length)C.pop(tx.join(' + ')+'  +'+pt,'#f1ece2','44px');
    S.add(pt);launch(S,h)}

  /* =====================================================================
     DALLES MÉMOIRE : le chemin s'allume, puis on traverse le temple de mémoire
     ===================================================================== */
  var DS=1.5;
  /* dalles : [colonnes, rangées, détours max d'une rangée à l'autre, secondes par dalle montrée] */
  var LV=[[3,3,1,.55],[4,4,1,.5],[4,5,2,.46],[5,5,2,.42],[5,6,2,.4],[5,7,3,.37],[6,7,3,.34],[6,8,3,.31],[7,8,4,.29],[7,9,4,.27]];
  var NOTE=[262,294,330,392,440,523,587,659,784,880,1047,1175,1319,1568];
  function beep(i,type){try{if(PP.store('muted'))return;var A=beep.a||(beep.a=new (window.AudioContext||window.webkitAudioContext)());if(A.state==='suspended')A.resume();var o=A.createOscillator(),g=A.createGain(),v=.12*((PP.settings?PP.settings.vol:80)/80);o.type=type||'triangle';o.frequency.value=NOTE[Math.min(NOTE.length-1,i)];g.gain.setValueAtTime(v,A.currentTime);g.gain.exponentialRampToValueAtTime(.0008,A.currentTime+.42);o.connect(g);g.connect(A.destination);o.start();o.stop(A.currentTime+.45)}catch(e){}}
  function tx3(S,c){return (c-(S.nc-1)/2)*DS}
  function tz3(S,r){return -(r+1)*DS}
  function room(S){if(S.rg3)S.scene.remove(S.rg3);var L=LV[Math.min(LV.length-1,S.n)],g=S.rg3=M3.group(S),c,r,i;S.nc=L[0];S.nr=L[1];S.tl=[];S.path=[];S.dly=L[3];
    /* chemin : on monte rangée par rangée avec des détours */
    c=K.ri(0,S.nc-1);for(r=0;r<S.nr;r++){S.path.push([c,r]);var t=r===S.nr-1?0:K.ri(-L[2],L[2]),e=K.clamp(c+t,0,S.nc-1);if(r&&e===c&&t&&S.nc>3)e=c+(c?-1:1);while(c!==e){c+=e>c?1:-1;S.path.push([c,r])}}
    S.tm=S.tm||{};var geo=new T.BoxGeometry(DS*.93,.34,DS*.93),gi=new T.BoxGeometry(DS*.62,.03,DS*.62);
    for(r=0;r<S.nr;r++)for(c=0;c<S.nc;c++){var q=M3.group(S,g,tx3(S,c),0,tz3(S,r)),m=new T.Mesh(geo,new T.MeshStandardMaterial({color:(c+r)%2?0x8a7a62:0x7a6b56,roughness:.85}));m.position.y=-.17;m.receiveShadow=true;m.castShadow=true;q.add(m);var k=new T.Mesh(gi,new T.MeshStandardMaterial({color:0x5f5343,roughness:.8,emissive:0x000000}));k.position.y=.012;q.add(k);S.tl.push({g:q,m:m,k:k,c:c,r:r,l:0,on:false,f:0,vy:0,y0:-1.2-Math.random()*2,b0:m.material.color.getHex()})}
    var w=Math.max(9,S.nc*DS+4),zf=tz3(S,S.nr);M3.box(S,g,w,.8,3.4,0x6f624e,0,-.4,1.02);M3.box(S,g,w,.8,3,0x6f624e,0,-.4,zf-.7);
    /* fond : mur, porte et gemme */
    M3.box(S,g,w+14,7,.6,0x4f463a,0,3,zf-2.6);S.dr=M3.group(S,g,0,0,zf-2.2);M3.box(S,S.dr,.5,3,.6,0x9a8a6a,-1.15,1.5,0);M3.box(S,S.dr,.5,3,.6,0x9a8a6a,1.15,1.5,0);M3.box(S,S.dr,3.2,.55,.7,0xb09a6a,0,3.1,0);S.pn=M3.box(S,S.dr,1.8,2.85,.2,0x3a2f28,0,1.42,0);S.gm=new T.Mesh(new T.OctahedronGeometry(.32,0),basic(YEL));S.gm.position.set(0,3.9,.2);S.dr.add(S.gm);S.li=new T.Mesh(new T.PlaneGeometry(1.8,2.8),basic(0xfff2b0));S.li.position.set(0,1.42,-.14);S.dr.add(S.li);
    var co=[],ca=[];S.fl=[];for(i=0;i<4;i++)[-1,1].forEach(function(s){var x=s*(S.nc*DS/2+1.5),z=1.2-i*(S.nr*DS+2.6)/3;co.push({x:x,y:-.8,z:z,sx:1,sy:4.6,sz:1});ca.push({x:x,y:1.6,z:z,sx:1.15,sy:.28,sz:1.15});var f=M3.group(S,g,x,2.1,z);M3.cone(S,f,.14,.4,0x6a4a2c,0,-.25,0,{seg:7}).rotation.x=Math.PI;var h=new T.Mesh(new T.SphereGeometry(.17,8,6),basic(ORA));h.scale.y=1.6;f.add(h);var h2=new T.Mesh(new T.SphereGeometry(.09,8,6),basic(0xffe98a));h2.position.set(0,-.02,.08);h2.scale.y=1.7;f.add(h2);S.fl.push(h)});
    K3.inst(S,new T.CylinderGeometry(.42,.5,1,10),0x8a7b62,co,{par:g});K3.inst(S,new T.BoxGeometry(1,1,1),0xa8966f,ca,{par:g});
    S.at=[S.path[0][0],-1];S.i=0;S.st='in';S.wt=0;S.mv=null;S.px=tx3(S,S.at[0]);S.pz=.55;S.lt=null;S.er=0;S.t0=0;S.p.g.position.y=0}
  function tileAt(S,c,r){return c<0||r<0||c>=S.nc||r>=S.nr?null:S.tl[r*S.nc+c]}
  function show(S){S.st='show';S.i=0;S.wt=.5;S.tl.forEach(function(t){t.l=0})}
  function goD(S,C,w){if(S.st!=='play')return;if(S.mv){S.nx=w;return}var c=S.at[0],r=S.at[1];if(w==='u')r++;if(w==='d')r--;if(w==='l')c--;if(w==='r')c++;
    if(c<0||c>=S.nc||r<-1)return;if(r===S.nr){if(S.at[1]!==S.nr-1||!isEnd(S))return}
    S.mv={x0:S.px,z0:S.pz,x1:tx3(S,c),z1:r<0?.55:tz3(S,r),t:0};S.at=[c,r];K.sfx('tick')}
  function isEnd(S){var e=S.path[S.path.length-1];return S.at[0]===e[0]&&S.at[1]===e[1]}
  function again(S,C){if(S.st!=='play'||S.mv)return;if(S.hint<=0){K3.label(S,S.px,2.6,S.pz,'PLUS D\'INDICE','#b8b2a8',.8);return}S.hint--;K.sfx('ui');S.keep=true;show(S)}
  K3.game({id:'m3dalles',fov:42,camK:3.5,
    intro:'Un temple au-dessus de la lave. Le bon chemin <b>s\'allume dalle par dalle</b> : retiens-le, puis traverse jusqu\'à la porte. Une mauvaise dalle s\'effondre et te coûte une vie. À chaque salle, le chemin est plus long. Tu as 3 vies et 3 indices pour revoir le chemin.',
    keys:'Flèches / ZQSD ou clic sur la dalle voisine · <kbd>Espace</kbd> revoir le chemin (3 fois)',
    init:function(S){K3.world(S,{sky:0x3a1f1c,top:0x120c14,ground:false,near:22,far:52,shadow:13});S.scene.add(new T.AmbientLight(0xffc890,.55));K3.water(S,{c:0xc8380f,l:0xffc23a,far:0x3a1f1c,fade:46,y:-2.6});S.p=M3.perso(S,{});S.p.yaw=0;S.n=0;S.life=3;S.hint=3;S.fp=0;S.vz=-3;S.vk=0;room(S)},
    view:function(S,C,k){var L=S.nr*DS,h=5.2+L*.62+Math.max(0,S.nc-5)*.6,z=-L/2-.6;S.vz+=(z-S.vz)*k;S.vk=S.vk?S.vk+(h-S.vk)*k:h;M3.cam(C,0,S.vk+.9,S.vz+S.vk*1.02+1.4,0,0,S.vz-.35,1);M3.follow(S,0,S.vz)},
    hud:function(S){return '<span>Salle <b>'+(S.n+1)+'</b></span><span>Score <b>'+S.score+'</b></span><span>Indices <b>'+S.hint+'</b></span><span>Vies <b>'+K3.hearts(S.life,3)+'</b></span>'},
    step:function(S,C,dt){var p=S.p,wk=false;S.fl.forEach(function(f,i){f.scale.set(1+Math.sin(S.t*11+i*2)*.12,1.6+Math.sin(S.t*13+i)*.3,1)});S.gm.rotation.y+=dt*2;if(Math.random()<dt*5)K3.burst(S,K.rnd(-9,9),-2.4,K.rnd(-14,3),[ORA,YEL],{n:1,sp:.6,up:5,g:3,s:.12,l:1.6});
      /* dalles : elles montent au début, s'allument, tombent */
      S.tl.forEach(function(t){t.l=Math.max(0,t.l-dt/(S.st==='show'?S.dly*1.7:.6));if(t.f){t.vy-=14*dt;t.g.position.y+=t.vy*dt;t.g.rotation.x+=dt*1.6;t.g.rotation.z+=dt;if(t.g.position.y<-3)t.g.visible=false;return}t.y0+=(0-t.y0)*Math.min(1,dt*5);t.g.position.y=t.y0+(t.l>.01?t.l*.1:0);var e=t.k.material;if(t.l>0){e.emissive.setHex(YEL).multiplyScalar(t.l);e.color.setHex(0xf3c623)}else if(t.on){e.emissive.setHex(0x1f9a5a);e.color.setHex(GRN)}else{e.emissive.setHex(0);e.color.setHex(0x5f5343)}});
      if(S.st==='in'){S.wt+=dt;if(S.wt>1){show(S)}}
      else if(S.st==='show'){S.wt-=dt;if(S.wt<=0){if(S.i<S.path.length){var q=S.path[S.i],t=tileAt(S,q[0],q[1]);t.l=1;beep(S.i);S.i++;S.wt=S.i<S.path.length?S.dly:S.dly+.35}else{S.st='play';if(!S.keep)S.t0=S.t;S.keep=false;S.fp=1;C.pop('À toi !','#3fe09a','60px');K.sfx('go')}}}
      else if(S.st==='play'||S.st==='out'){if(S.mv){var m=S.mv;m.t+=dt/.22;var u=Math.min(1,m.t);S.px=m.x0+(m.x1-m.x0)*u;S.pz=m.z0+(m.z1-m.z0)*u;p.g.position.y=Math.sin(u*Math.PI)*.32;M3.face(p,m.x1-m.x0,m.z1-m.z0);wk=true;if(u>=1){S.mv=null;p.g.position.y=0;if(S.st==='play'&&step3(S,C))return;if(S.st==='play'&&S.nx){var w=S.nx;S.nx=null;goD(S,C,w)}}}
        if(S.st==='out'){S.pn.position.y+=(4-S.pn.position.y)*Math.min(1,dt*2.6);if(!S.mv){var tx=0,tz=tz3(S,S.nr)-2;if(Math.abs(S.px)>.05||S.pz>tz+.05){var dx=tx-S.px,dz=(Math.abs(dx)>.3?tz3(S,S.nr)-.4:tz)-S.pz,l=Math.hypot(dx,dz)||1,v=Math.min(l,4.4*dt);S.px+=dx/l*v;S.pz+=dz/l*v;M3.face(p,dx,dz);wk=true}S.wt-=dt;if(S.wt<=0){S.n++;room(S);p.yaw=0;K.sfx('ui')}}}}
      else if(S.st==='fall'){S.vy-=16*dt;p.g.position.y+=S.vy*dt;p.m.rotation.x+=dt*3;if(p.g.position.y<-2.6&&!S.spl){S.spl=true;K3.burst(S,S.px,-2.3,S.pz,[ORA,YEL,RED],{n:36,sp:3,up:9,s:.22,l:1.2});C.shake(8);K.sfx('crash')}if(p.g.position.y<-7){if(S.life<=0){S.end('Tu as traversé <b>'+S.n+'</b> '+(S.n>1?'salles':'salle')+' du temple.<br>Score <b>'+S.score+'</b>');return}p.m.rotation.x=0;p.g.position.y=0;p.yaw=0;S.at=[S.path[0][0],-1];S.px=tx3(S,S.at[0]);S.pz=.55;S.spl=false;S.nx=null;S.tl.forEach(function(t){t.on=false});show(S)}}
      p.g.position.x=S.px;p.g.position.z=S.pz;M3.anim(p,dt,{walk:wk,speed:1.4});if(S.st==='fall'&&p.P)M3.arms(p,2.6+Math.sin(S.t*20)*.4,null,2.6-Math.sin(S.t*20)*.4,null);
      K3.say(S,'t',S.st==='show'||S.st==='in'?'<span class="tag" style="background:#f3c623;color:#141210">Regarde bien le chemin…</span>':S.st==='play'?'<span class="tag">À toi ! Rejoins la porte'+(S.hint?' · Espace : indice':'')+'</span>':'')},
    key:function(S,k,down,C,e){if(!down||(e&&e.repeat))return;if(k==='Space')again(S,C);else if(KD[k])goD(S,C,KD[k])},
    mouse:function(S,t,x,y,C){if(t!=='down')return;var q=M3.ground(C,x,y,0);if(!q)return;var dx=q.x-S.px,dz=S.pz-q.z;if(Math.abs(dx)<.6&&Math.abs(dz)<.6)return;goD(S,C,Math.abs(dx)>Math.abs(dz)?(dx>0?'r':'l'):dz>0?'u':'d')}});
  /* arrivée sur une dalle : renvoie true si la partie s'arrête ici */
  function step3(S,C){var c=S.at[0],r=S.at[1];if(r<0)return false;
    if(r>=S.nr){S.st='out';S.wt=1.7;S.nx=null;var tt=S.t-S.t0,b=30+S.n*10+Math.max(0,Math.round(S.path.length*1.2-tt))*3;S.add(b);K.sfx('win');C.pop('Salle traversée ! +'+b,'#f3c623','54px');K3.burst(S,S.px,1,S.pz,K3.CONF,{n:40,sp:4,up:7});if((S.n+1)%4===0&&S.life<3){S.life++;K3.label(S,S.px,3,S.pz,'+1 VIE','#e2361b',1)}return false}
    var i=-1;S.path.forEach(function(q,j){if(q[0]===c&&q[1]===r)i=j});var t=tileAt(S,c,r);
    if(i<0||t.f){if(!t.f){t.f=1;K3.burst(S,S.px,-.1,S.pz,[0x8a7a62,0x5f5343],{n:16,sp:2,up:2,s:.16})}S.life--;S.st='fall';S.vy=1.5;S.nx=null;K.sfx('die');K3.label(S,S.px,2.4,S.pz,'MAUVAISE DALLE !','#ff6a4a',1.2);return false}
    if(!t.on){t.on=true;S.add(5);beep(i,'sine');K3.burst(S,S.px,.15,S.pz,GRN,{n:8,sp:2,up:2.5,s:.09})}return false}
})();

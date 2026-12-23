/* Pixel Pause — mini-jeux 3D avec ton perso, lot 3 */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!M3||!T)return;
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,GRN=0x3fe09a,CR=0xf1ece2,INK=0x141210,WOOD=0x8a5a3a,WHITE=0xffffff,PUR=0xa46bff;
  function bar(v,n,lo,hi){n=n||20;var k=Math.round(K.clamp(v,0,1)*n),s='';for(var i=0;i<n;i++){var on=i<k,z=lo!=null&&i>=lo*n&&i<hi*n;s+='<span style="opacity:'+(on?1:.25)+';color:'+(z?'#3fe09a':'inherit')+'">█</span>'}return '<b style="font-family:monospace;letter-spacing:-1px">'+s+'</b>'}
  /* déplacement libre commun : flèches ou clic au sol */
  function walk(S,C,p,sp,lim,dt){var d=M3.dir(C);if(d[0]||d[1])S.tgt=null;else if(S.tgt){var dx=S.tgt.x-p.g.position.x,dz=S.tgt.z-p.g.position.z,l=Math.hypot(dx,dz);if(l>.2)d=[dx/l,dz/l];else S.tgt=null}
    p.g.position.x=K.clamp(p.g.position.x+d[0]*sp*dt,-lim,lim);p.g.position.z=K.clamp(p.g.position.z+d[1]*sp*dt,-lim,lim);M3.face(p,d[0],d[1]);M3.anim(p,dt,{walk:!!(d[0]||d[1]),speed:sp/4.5});return d}
  function clickGo(S,t,x,y,C,lim){if(t==='down'){var g=M3.ground(C,x,y,0);if(g)S.tgt={x:K.clamp(g.x,-lim,lim),z:K.clamp(g.z,-lim,lim)}}}

  /* ===== 3D 21. ATTRAPE LES POULES ===== */
  function hen(S){var g=M3.group(S,null,K.rnd(-8,8),0,K.rnd(-8,4));var b=M3.sph(S,g,.3,WHITE,0,.4,0,{seg:10});b.scale.set(1,.9,1.3);M3.sph(S,g,.17,WHITE,0,.72,-.28,{seg:8});M3.cone(S,g,.06,.14,0xff8a3d,0,.7,-.45,{seg:6}).rotation.x=-Math.PI/2;M3.box(S,g,.05,.12,.12,RED,0,.9,-.28);g.userData={vx:0,vz:0,t:0};return g}
  PP.mini({id:'m3poules',three:true,intro:'Les poules se sont échappées ! Attrape-les (touche-les) pour les ramener à l\'enclos. 60 secondes. Elles fuient quand tu approches…',keys:'Flèches / ZQSD, ou clic sur le sol',
    init:function(S,C){M3.world(S,{sky:0xa9d6ef,ground:0x8fbf5a,shadow:14});for(var i=-10;i<=10;i+=2){M3.box(S,null,.15,.9,.15,WOOD,i,.45,-10);M3.box(S,null,.15,.9,.15,WOOD,i,.45,10);M3.box(S,null,.15,.9,.15,WOOD,-10,.45,i);M3.box(S,null,.15,.9,.15,WOOD,10,.45,i)}
      M3.box(S,null,4,2.5,3,RED,7,1.25,-7.5);M3.box(S,null,3,.1,3,0xc8a060,-7,.05,-7.5,{noShadow:true});S.p=M3.perso(S,{z:6});S.h=[];for(var k=0;k<8;k++)S.h.push(hen(S))},
    hud:function(S){return '<span>Poules <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,60-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=60){S.end('<b>'+S.score+'</b> poules ramenées.');return}var p=S.p;walk(S,C,p,6,9.4,dt);var px=p.g.position.x,pz=p.g.position.z;
      S.h.forEach(function(h){var u=h.userData,dx=h.position.x-px,dz=h.position.z-pz,d=Math.hypot(dx,dz);u.t-=dt;if(d<3.5){var sp=4.2+S.score*.08;u.vx=dx/d*sp+K.rnd(-1,1);u.vz=dz/d*sp+K.rnd(-1,1)}else if(u.t<=0){u.t=K.rnd(.5,2);var a=K.rnd(6.283),s2=K.rnd(0,1.5);u.vx=Math.cos(a)*s2;u.vz=Math.sin(a)*s2}
        h.position.x+=u.vx*dt;h.position.z+=u.vz*dt;if(Math.abs(h.position.x)>9.3){h.position.x=Math.sign(h.position.x)*9.3;u.vx=-u.vx*.5+K.rnd(-2,2);u.vz+=K.rnd(-3,3)}if(Math.abs(h.position.z)>9.3){h.position.z=Math.sign(h.position.z)*9.3;u.vz=-u.vz*.5;u.vx+=K.rnd(-3,3)}
        if(Math.hypot(u.vx,u.vz)>.2)h.rotation.y=Math.atan2(-u.vx,-u.vz);h.position.y=Math.abs(Math.sin(S.t*12+h.id))*.08;
        if(d<.8){S.add(1);K.sfx('pickup');h.position.set(K.rnd(-8,8),0,K.rnd(-2,8));if(Math.hypot(h.position.x-px,h.position.z-pz)<5)h.position.x=-h.position.x}});
      M3.cam(C,px*.5,12,pz*.5+10,px*.6,0,pz*.6,Math.min(1,dt*4))},
    mouse:function(S,t,x,y,C){clickGo(S,t,x,y,C,9.4)}});

  /* ===== 3D 22. TONDEUSE ===== */
  var NG=16;
  PP.mini({id:'m3tondeuse',three:true,intro:'Tonds la pelouse ! Passe sur toute l\'herbe haute en 75 secondes. Rouler sur les fleurs coûte 10 secondes. Le score est le pourcentage tondu.',keys:'Flèches / ZQSD, ou clic sur le sol',
    init:function(S,C){M3.world(S,{sky:0xa9d6ef,ground:0x6c9a4a,shadow:12});S.gr=[];var geo=new T.BoxGeometry(.98,.4,.98),mt=new T.MeshStandardMaterial({color:0x4f9a3a,roughness:.95});S.fl=[];for(var k=0;k<6;k++)S.fl.push([K.ri(1,NG-2),K.ri(1,NG-2)]);
      for(var r=0;r<NG;r++)for(var c=0;c<NG;c++){var isF=S.fl.some(function(f){return f[0]===r&&f[1]===c}),x=c-NG/2+.5,z=r-NG/2+.5;if(isF){M3.box(S,null,.9,.05,.9,0x6a4a2a,x,.03,z);for(var i=0;i<3;i++){M3.cyl(S,null,.02,.02,.4,0x3a7a2a,x+K.rnd(-.3,.3),.2,z+K.rnd(-.3,.3));M3.sph(S,null,.1,K.pick([RED,YEL,PUR]),x+K.rnd(-.3,.3),.42,z+K.rnd(-.3,.3),{seg:6})}S.gr.push(null);continue}var m=new T.Mesh(geo,mt);m.position.set(x,.2,z);m.receiveShadow=true;S.scene.add(m);S.gr.push(m)}
      S.tot=S.gr.filter(Boolean).length;S.cut=0;S.p=M3.perso(S,{x:-NG/2-1,z:0});var mw=M3.group(S,S.p.g,0,0,-.8);M3.box(S,mw,.8,.35,.6,RED,0,.3,0);M3.cyl(S,mw,.12,.12,.08,INK,-.42,.12,-.2).rotation.z=Math.PI/2;M3.cyl(S,mw,.12,.12,.08,INK,.42,.12,-.2).rotation.z=Math.PI/2;S.mw=mw},
    hud:function(S){return '<span>Tondu <b>'+S.score+' %</b></span><span>Temps <b>'+Math.max(0,75-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=75){S.end('Pelouse tondue à <b>'+S.score+' %</b>.');return}var p=S.p;walk(S,C,p,4.5,NG/2+1,dt);var fx=p.g.position.x-Math.sin(p.g.rotation.y)*.8,fz=p.g.position.z-Math.cos(p.g.rotation.y)*.8,c=Math.floor(fx+NG/2),r=Math.floor(fz+NG/2);
      if(r>=0&&r<NG&&c>=0&&c<NG){var i=r*NG+c,g=S.gr[i];if(g&&g.visible){g.visible=false;S.cut++;K.burst&&0;if(S.cut%4===0)K.sfx('tick')}var fi=S.fl.findIndex(function(f){return f[0]===r&&f[1]===c});if(fi>=0){S.fl.splice(fi,1);S.t+=10;K.sfx('crash');C.shake(8);C.pop('Les fleurs ! −10 s','#e2361b')}}
      S.score=Math.round(S.cut/S.tot*100);if(S.cut>=S.tot){S.score=100+Math.round(75-S.t);S.win('Tout est tondu avec <b>'+Math.round(75-S.t)+' s</b> d\'avance !')}
      M3.cam(C,p.g.position.x*.4,13,p.g.position.z*.4+10,p.g.position.x*.5,0,p.g.position.z*.5,Math.min(1,dt*4))},
    mouse:function(S,t,x,y,C){clickGo(S,t,x,y,C,NG/2+1)}});

  /* ===== 3D 23. PEINTURE AU SOL ===== */
  var NP=14,PC=[RED,BLU,YEL,GRN];
  PP.mini({id:'m3peinture',three:true,intro:'60 secondes : chaque dalle prend la couleur du dernier joueur qui marche dessus. Peins plus de dalles que les 3 bots ! Les bonus étoile élargissent ton pinceau.',keys:'Flèches / ZQSD, ou clic sur le sol',
    init:function(S,C){M3.world(S,{sky:0xbfe3f5,ground:0xd8d0c0,shadow:12});S.tl=[];S.own=[];var geo=new T.BoxGeometry(.96,.1,.96);for(var i=0;i<NP*NP;i++){var m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xe9e2d3,roughness:.9}));m.position.set(i%NP-NP/2+.5,.05,Math.floor(i/NP)-NP/2+.5);m.receiveShadow=true;S.scene.add(m);S.tl.push(m);S.own.push(-1)}
      S.pl=[M3.perso(S,{x:-5,z:5})];[[5,5],[-5,-5],[5,-5]].forEach(function(q){var b=M3.perso(S,{random:true,x:q[0],z:q[1]});b.goal=null;S.pl.push(b)});S.big=[0,0,0,0];S.star=null;S.st=3},
    hud:function(S){var c=[0,0,0,0];S.own.forEach(function(o){if(o>=0)c[o]++});return '<span style="color:#e2361b">Toi <b>'+c[0]+'</b></span><span>Bots <b>'+c[1]+' · '+c[2]+' · '+c[3]+'</b></span><span>Temps <b>'+Math.max(0,60-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=60){var c=[0,0,0,0];S.own.forEach(function(o){if(o>=0)c[o]++});S.score=c[0];var best=c.indexOf(Math.max.apply(null,c));if(best===0)S.win('Tu as peint <b>'+c[0]+'</b> dalles, plus que tout le monde !');else S.end('Tu as peint <b>'+c[0]+'</b> dalles. Le bot '+best+' en a '+c[best]+'.');return}
      walk(S,C,S.pl[0],5,NP/2-.3,dt);S.pl.forEach(function(p,i){if(i){var bx=p.g.position.x,bz=p.g.position.z;if(!p.goal||Math.hypot(p.goal.x-bx,p.goal.z-bz)<.3){var cand=[];for(var k=0;k<14;k++){var j=K.ri(0,NP*NP-1);cand.push(j)}cand.sort(function(a,b){return (S.own[a]===i?9:0)+Math.hypot(S.tl[a].position.x-bx,S.tl[a].position.z-bz)*.3-((S.own[b]===i?9:0)+Math.hypot(S.tl[b].position.x-bx,S.tl[b].position.z-bz)*.3)});var t=S.tl[cand[0]];p.goal={x:t.position.x,z:t.position.z};if(S.star&&Math.random()<.3)p.goal={x:S.star.position.x,z:S.star.position.z}}
          var dx=p.goal.x-bx,dz=p.goal.z-bz,l=Math.hypot(dx,dz)||1;p.g.position.x+=dx/l*4.3*dt;p.g.position.z+=dz/l*4.3*dt;M3.face(p,dx,dz);M3.anim(p,dt,{walk:true,speed:1})}
        if(S.big[i]>0)S.big[i]-=dt;var cx=Math.floor(p.g.position.x+NP/2),cz=Math.floor(p.g.position.z+NP/2),r=S.big[i]>0?1:0;for(var a=-r;a<=r;a++)for(var b=-r;b<=r;b++){var x=cx+a,z=cz+b;if(x<0||z<0||x>=NP||z>=NP)continue;var n=z*NP+x;if(S.own[n]!==i){S.own[n]=i;S.tl[n].material.color.setHex(PC[i])}}
        if(S.star&&Math.hypot(S.star.position.x-p.g.position.x,S.star.position.z-p.g.position.z)<.7){S.big[i]=5;S.scene.remove(S.star);S.star=null;S.st=K.rnd(3,6);if(!i)K.sfx('pickup')}});
      if(!S.star){S.st-=dt;if(S.st<=0){S.star=M3.sph(S,null,.3,YEL,K.rnd(-6,6),.6,K.rnd(-6,6),{r:.2,m:.6})}}else S.star.position.y=.6+Math.sin(S.t*4)*.15;
      var p0=S.pl[0].g.position;M3.cam(C,p0.x*.4,12,p0.z*.4+9.5,p0.x*.5,0,p0.z*.5,Math.min(1,dt*4))},
    mouse:function(S,t,x,y,C){clickGo(S,t,x,y,C,NP/2-.3)}});

  /* ===== 3D 24. CHAISES MUSICALES ===== */
  function chround(S){S.ch.forEach(function(c){S.scene.remove(c.m)});S.ch=[];var n=S.alive.length-1,R=2.2;for(var i=0;i<n;i++){var a=i/n*6.283,g=M3.group(S,null,Math.cos(a)*R,0,Math.sin(a)*R);M3.box(S,g,.7,.08,.7,K.pick([RED,BLU,YEL,GRN]),0,.55,0);[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach(function(l){M3.box(S,g,.06,.55,.06,WOOD,l[0],.27,l[1])});M3.box(S,g,.7,.7,.08,WOOD,0,.95,.31);g.rotation.y=-a-Math.PI/2;S.ch.push({m:g,a:a,taken:-1})}
    S.ph='music';S.pt=K.rnd(4,9);S.alive.forEach(function(p,k){p.ang=k/S.alive.length*6.283;p.seat=-1;p.react=K.rnd(.15,.6)})}
  PP.mini({id:'m3chaises',three:true,intro:'Tout le monde tourne autour des chaises pendant la musique. Quand elle s\'arrête, fonce t\'asseoir sur une chaise libre ! Il y a toujours une chaise de moins que de joueurs.',keys:'Quand la musique s\'arrête : <kbd>Espace</kbd> ou clic pour foncer sur la chaise la plus proche',
    init:function(S,C){M3.world(S,{sky:0xffe0c0,ground:0xc8a070,shadow:10});S.scene.add(new T.AmbientLight(0xffffff,.2));S.alive=[M3.perso(S,{})];S.alive[0].me=true;for(var i=0;i<5;i++){var b=M3.perso(S,{random:true});S.alive.push(b)}S.ch=[];chround(S);S.beat=0},
    hud:function(S){return '<span>Joueurs <b>'+S.alive.length+'</b></span><span>'+(S.ph==='music'?'♪ La musique joue…':S.ph==='rush'?'<b>VITE, ASSIS !</b>':'')+'</span>'},
    step:function(S,C,dt){S.pt-=dt;if(S.ph==='music'){S.beat-=dt;if(S.beat<=0){S.beat=.32;K.sfx('tick')}if(S.pt<=0){S.ph='rush';S.rt=0;K.sfx('go')}}
      S.alive.forEach(function(p){if(S.ph==='music'){p.ang+=dt*.7;var R=3.6;p.g.position.set(Math.cos(p.ang)*R,0,Math.sin(p.ang)*R);M3.face(p,-Math.sin(p.ang),Math.cos(p.ang));M3.anim(p,dt,{walk:true});return}
        if(S.ph==='rush'){if(!p.me&&p.seat<0&&S.rt>p.react&&!p.going)p.going=true;if(p.going&&p.seat<0){var best=null,bd=99;S.ch.forEach(function(c,i){if(c.taken>=0)return;var d=Math.hypot(c.m.position.x-p.g.position.x,c.m.position.z-p.g.position.z);if(d<bd){bd=d;best=i}});if(best==null){p.going=false;M3.anim(p,dt,{});return}var c=S.ch[best],dx=c.m.position.x-p.g.position.x,dz=c.m.position.z-p.g.position.z;if(bd<.35){c.taken=S.alive.indexOf(p);p.seat=best;p.g.position.set(c.m.position.x,.15,c.m.position.z);M3.face(p,-dx,-dz);if(p.P){p.P.legs.forEach(function(l){l.rotation.x=-1.4});p.P.knees.forEach(function(k){k.rotation.x=1.4})}}else{p.g.position.x+=dx/bd*5.5*dt;p.g.position.z+=dz/bd*5.5*dt;M3.face(p,dx,dz);M3.anim(p,dt,{walk:true,speed:1.4})}}else if(p.seat<0)M3.anim(p,dt,{})}});
      if(S.ph==='rush'){S.rt+=dt;var free=S.ch.filter(function(c){return c.taken<0}).length;if(!free||S.rt>4){var out=S.alive.filter(function(p){return p.seat<0});S.ph='res';S.pt=1.8;var meOut=out.some(function(p){return p.me});if(meOut){K.sfx('lose');S.end('Pas de chaise pour toi ! Tu finis <b>'+S.alive.length+'e</b>.');return}out.forEach(function(p){p.g.visible=false});S.alive=S.alive.filter(function(p){return p.seat>=0});S.add(1);K.sfx('pickup');S.C.pop('Assis !')}}
      if(S.ph==='res'&&S.pt<=0){if(S.alive.length===1){S.score=10;S.win('Tu as eu la dernière chaise : <b>victoire</b> !');return}S.alive.forEach(function(p){p.g.position.y=0;p.going=false;if(p.P){p.P.legs.forEach(function(l){l.rotation.x=0});p.P.knees.forEach(function(k){k.rotation.x=0})}});chround(S)}
      M3.cam(C,0,9,9,0,0,0,1)},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))chgo(S)},
    mouse:function(S,t){if(t==='down')chgo(S)}});
  function chgo(S){var me=S.alive.find(function(p){return p.me});if(!me)return;if(S.ph==='music'){K.sfx('hurt');S.C.pop('Pas encore !');me.g.position.multiplyScalar(1.15);S.pt+=.3;return}if(S.ph==='rush')me.going=true}

  /* ===== 3D 25. DALLES MÉMOIRE ===== */
  PP.mini({id:'m3dalles',three:true,intro:'Des dalles s\'allument dans un ordre. Retiens-le, puis marche dessus dans le même ordre (clique sur les dalles). Une dalle de plus à chaque manche.',keys:'Clic sur les dalles (ou flèches pour bouger)',
    init:function(S,C){M3.world(S,{sky:0x1b1a2a,ground:0x2e2c44,near:20,far:50});S.scene.add(new T.AmbientLight(0xaab0ff,.4));S.tl=[];for(var i=0;i<16;i++){var m=M3.box(S,null,1.8,.2,1.8,new T.MeshStandardMaterial({color:0x4a4560,roughness:.6}),(i%4-1.5)*2,.1,(Math.floor(i/4)-1.5)*2);m.userData={i:i};S.tl.push(m)}
      S.p=M3.perso(S,{z:5});S.seq=[K.ri(0,15)];S.ph='show';S.i=0;S.tm=.8;S.walkTo=null},
    hud:function(S){return '<span>Manche <b>'+S.seq.length+'</b></span><span>'+(S.ph==='show'?'Regarde…':S.ph==='play'?'À toi : '+S.i+' / '+S.seq.length:'')+'</span>'},
    step:function(S,C,dt){S.tm-=dt;var p=S.p;S.tl.forEach(function(t){t.material.color.lerp(new T.Color(0x4a4560),Math.min(1,dt*4))});
      if(S.ph==='show'&&S.tm<=0){if(S.i<S.seq.length){var t=S.tl[S.seq[S.i]];t.material.color.setHex(YEL);K.sfx('count');S.i++;S.tm=Math.max(.35,.75-S.seq.length*.03)}else{S.ph='play';S.i=0}}
      if(S.walkTo){var dx=S.walkTo.x-p.g.position.x,dz=S.walkTo.z-p.g.position.z,l=Math.hypot(dx,dz);if(l>.15){p.g.position.x+=dx/l*7*dt;p.g.position.z+=dz/l*7*dt;M3.face(p,dx,dz);M3.anim(p,dt,{walk:true,speed:1.5})}else{S.walkTo=null;M3.anim(p,dt,{})}}else M3.anim(p,dt,{});
      if(S.ph==='next'&&S.tm<=0){S.seq.push(K.ri(0,15));S.ph='show';S.i=0;S.tm=.6}
      M3.cam(C,0,10,9,0,0,.5,1)},
    mouse:function(S,t,x,y,C){if(t!=='down'||S.ph!=='play')return;var h=M3.pick(C,x,y,S.tl);if(!h)return;var tl=h.object;S.walkTo={x:tl.position.x,z:tl.position.z};var i=tl.userData.i;if(S.seq[S.i]===i){tl.material.color.setHex(GRN);K.sfx('hit');S.i++;if(S.i>=S.seq.length){S.score=S.seq.length;K.sfx('win');S.ph='next';S.tm=1}}else{tl.material.color.setHex(RED);S.C.shake(8);K.sfx('crash');S.p.st.jump=1;S.end('Tu as retenu <b>'+S.score+'</b> dalles d\'affilée.')}}});

  /* ===== 3D 26. COURSE EN SAC ===== */
  PP.mini({id:'m3sac',three:true,intro:'Course en sac contre 3 bots ! Appuie quand le curseur est dans la zone verte pour faire un grand bond. Trop tôt ou trop tard : petit bond, voire chute.',keys:'<kbd>Espace</kbd> ou clic au bon moment',
    init:function(S,C){M3.world(S,{sky:0xa9d6ef,ground:0x7fb069,near:30,far:90,shadow:12});for(var i=0;i<=4;i++)M3.box(S,null,.06,.03,42,WHITE,-4+i*2,.02,-20,{noShadow:true});M3.box(S,null,8,.04,.3,RED,0,.02,-40,{noShadow:true});for(var t=0;t<8;t++){M3.tree(S,-6,-t*6,1.2);M3.tree(S,6,-t*6-3,1.2)}
      function sack(p){var s=M3.cyl(S,p.g,.35,.42,1,0xc8a060,0,.5,0,{seg:12});return s}S.p=M3.perso(S,{x:-1});sack(S.p);S.p.yaw=0;S.bots=[-3,1,3].map(function(x){var b=M3.perso(S,{random:true,x:x});sack(b);b.cd=K.rnd(.3,.6);b.hop=0;return b});S.cur=0;S.hop=0;S.fall=0;S.place=1},
    hud:function(S){return '<span>Reste <b>'+Math.max(0,Math.round(40+S.p.g.position.z))+' m</b></span><span>'+bar(S.cur,20,.7,.9)+'</span>'},
    step:function(S,C,dt){var p=S.p;S.cur=(S.cur+dt*1.3)%1;if(S.hop>0){S.hop-=dt;var u=1-S.hop/.45;p.g.position.y=Math.sin(u*Math.PI)*.5*S.big;p.g.position.z-=S.dist/.45*dt}else p.g.position.y=0;if(S.fall>0){S.fall-=dt;p.g.rotation.z=Math.sin(S.fall*Math.PI)*1.2}else p.g.rotation.z=0;M3.anim(p,dt,{});
      S.bots.forEach(function(b){b.cd-=dt;if(b.hop>0){b.hop-=dt;var u=1-b.hop/.45;b.g.position.y=Math.sin(u*Math.PI)*.45;b.g.position.z-=1.35/.45*dt*b.k}else{b.g.position.y=0;if(b.cd<=0&&b.g.position.z>-40){b.cd=K.rnd(.15,.45);b.hop=.45;b.k=K.rnd(.6,1.15)}}if(!b.done&&b.g.position.z<=-40){b.done=true;S.place++}M3.anim(b,dt,{})});
      if(p.g.position.z<=-40){S.score=Math.max(0,Math.round((60-S.t)*10));if(S.place===1)S.win('<b>Premier</b> en '+S.t.toFixed(1)+' s !');else S.end('Arrivé <b>'+S.place+'e</b> en '+S.t.toFixed(1)+' s.');return}
      var z=p.g.position.z;M3.cam(C,5,3,z+5,0,.8,z-4,Math.min(1,dt*5));M3.follow(S,0,z)},
    key:function(S,k,down){if(down&&(k==='Space'||k==='ArrowUp'))shop(S)},
    mouse:function(S,t){if(t==='down')shop(S)}});
  function shop(S){if(S.hop>0||S.fall>0)return;var c=S.cur;if(c>=.7&&c<=.9){S.dist=1.9;S.big=1.2;K.sfx('pickup')}else if(c>.55&&c<.97){S.dist=1;S.big=.8;K.sfx('ui')}else{S.fall=.8;K.sfx('hurt');return}S.hop=.45;S.p.st.jump=0}

  /* ===== 3D 27. TRAMPOLINE ===== */
  PP.mini({id:'m3trampoline',three:true,intro:'Rebondis de plus en plus haut : appuie juste quand tu touches la toile. En l\'air, maintiens ← ou → pour faire des saltos, et atterris debout ! 60 secondes.',keys:'<kbd>Espace</kbd> / clic à l\'atterrissage · <kbd>←</kbd><kbd>→</kbd> saltos en l\'air',
    init:function(S,C){M3.world(S,{sky:0x9fd0ee,ground:0x7fb069,near:30,far:90});var tr=M3.cyl(S,null,2.2,2.2,.1,INK,0,1,0,{seg:32});M3.cyl(S,null,2.4,2.4,.15,BLU,0,.98,0,{seg:32}).scale.y=.6;for(var i=0;i<6;i++){var a=i/6*6.283;M3.cyl(S,null,.06,.06,1,0x9a9aa0,Math.cos(a)*2.2,.5,Math.sin(a)*2.2)}S.tr=tr;
      S.p=M3.perso(S,{y:1.05});S.p.yaw=-Math.PI/2;S.y=1.05;S.vy=6;S.rot=0;S.w=0;S.pressed=false;S.combo=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Hauteur <b>'+(S.y-1).toFixed(1)+' m</b></span><span>Temps <b>'+Math.max(0,60-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=60){S.end();return}var p=S.p,dir=(C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0);S.vy-=12*dt;S.y+=S.vy*dt;if(S.y>1.6){S.w+=(dir*7-S.w)*Math.min(1,dt*5);S.rot+=S.w*dt}
      if(S.y<=1.05&&S.vy<0){var a=((S.rot%6.283)+6.283)%6.283,ok=a<.6||a>5.68,flips=Math.round(Math.abs(S.rot)/6.283);if(!ok){K.sfx('crash');S.C.shake(8);S.C.pop('Chute !','#e2361b');S.vy=4;S.combo=0}else{var boost=S.pressed?1.25:.88;S.vy=Math.min(20,Math.max(5,-S.vy*boost));if(flips){var pts=flips*flips*10*(1+S.combo);S.add(pts);S.C.pop(flips+' salto'+(flips>1?'s':'')+' ! +'+pts);S.combo++;K.sfx('pickup')}else K.sfx('ui')}S.y=1.05;S.rot=0;S.w=0;S.pressed=false;S.tr.scale.y=.5}
      S.tr.scale.y+=(1-S.tr.scale.y)*Math.min(1,dt*10);p.g.position.y=S.y;p.m.rotation.x=S.rot;p.m.position.y=Math.abs(Math.sin(S.rot/2))*.8;M3.anim(p,dt,{});if(p.P&&S.y>1.6&&dir){p.P.knees.forEach(function(k){k.rotation.x=1.5});p.P.legs.forEach(function(l){l.rotation.x=-1.2})}
      M3.cam(C,0,Math.max(3,S.y*.7+2),10,0,Math.max(1.5,S.y*.8),0,Math.min(1,dt*4))},
    key:function(S,k,down){if(down&&k==='Space'&&S.y<1.9&&S.vy<0)S.pressed=true},
    mouse:function(S,t){if(t==='down'&&S.y<1.9&&S.vy<0)S.pressed=true}});

  /* ===== 3D 28. RICOCHETS ===== */
  PP.mini({id:'m3ricochets',three:true,intro:'5 galets. Lance-les bien à plat sur le lac pour faire un maximum de ricochets. Arrête la jauge d\'angle bas (zone verte), puis celle de la force haute.',keys:'<kbd>Espace</kbd> ou clic : arrêter la jauge',
    init:function(S,C){M3.world(S,{sky:0xf3c99a,ground:0xb8a070,near:40,far:120,shadow:10});var w=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:0x3a8cc4,roughness:.15,metalness:.2}));w.rotation.x=-Math.PI/2;w.position.set(0,.02,-42);S.scene.add(w);for(var i=0;i<10;i++)M3.tree(S,K.rnd(-30,30),-80,K.rnd(2,3));
      S.p=M3.perso(S,{z:-.5});S.p.yaw=0;S.n=0;S.st='ang';S.g=0;S.ang=0;S.pw=0;S.rings=[]},
    hud:function(S){return '<span>Galet <b>'+Math.min(5,S.n+1)+' / 5</b></span><span>'+(S.st==='ang'?'Angle '+bar(S.g,20,0,.2):S.st==='pw'?'Force '+bar(S.g,20,.8,1):'Ricochets : <b>'+(S.sk||0)+'</b>')+'</span><span>Total <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){M3.anim(S.p,dt,{});if(S.st==='ang'||S.st==='pw'){S.g=(Math.sin(S.t*3.2)+1)/2}
      if(S.st==='fly'){var s=S.stone,u=s.userData;u.vy-=9.8*dt;s.position.y+=u.vy*dt;s.position.z+=u.vz*dt;s.rotation.y+=dt*20;if(s.position.y<=.05){if(u.vy<0&&S.ang<.3&&Math.abs(u.vz)>3){S.sk++;u.vy=-u.vy*.62;u.vz*=.85;s.position.y=.05;K.sfx('tick');var r=M3.cyl(S,null,.3,.3,.01,WHITE,s.position.x,.03,s.position.z,{noShadow:true,seg:20});r.material=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7});S.rings.push(r)}else{S.st='done';S.wt=1.5;S.add(S.sk);S.C.pop(S.sk+' ricochet'+(S.sk>1?'s':''));s.visible=false}}}
      S.rings=S.rings.filter(function(r){r.scale.x+=dt*4;r.scale.z+=dt*4;r.material.opacity-=dt*.5;if(r.material.opacity<=0){S.scene.remove(r);return false}return true});
      if(S.st==='done'){S.wt-=dt;if(S.wt<=0){S.n++;if(S.n>=5){S.end('<b>'+S.score+'</b> ricochets au total.');return}S.st='ang'}}
      if(S.st==='fly'){var z=S.stone.position.z;M3.cam(C,3,2.4,z+4.5,0,.5,z-6,Math.min(1,dt*3))}else M3.cam(C,2.2,2,2.6,0,.9,-6,Math.min(1,dt*4))},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))rpress(S)},
    mouse:function(S,t){if(t==='down')rpress(S)}});
  function rpress(S){if(S.st==='ang'){S.ang=S.g*.9;S.st='pw';K.sfx('ui')}else if(S.st==='pw'){S.pw=S.g;S.st='fly';S.sk=0;var sp=8+S.pw*14;S.stone=M3.cyl(S,null,.12,.12,.04,0x8a8378,.3,1.2,-.8,{seg:10});S.stone.userData={vz:-Math.cos(S.ang)*sp,vy:Math.sin(S.ang)*sp-1};S.p.st.jump=.4;K.sfx('shoot')}}

  /* ===== 3D 29. VOLLEY DE PLAGE ===== */
  /* ballon, persos et caméra du match en salon */
  function vvall(S,C,dt){var b=S.b;if(!(S.wait>0)){b.vy-=7*dt;b.x+=b.vx*dt;b.y=Math.max(.27,b.y+b.vy*dt);b.z+=b.vz*dt}S.ball.position.set(b.x,b.y,b.z);
    [S.p,S.ai].forEach(function(p,i){var g=p.g.position,w=S.mvd;if(i!==S.duel.me){var q=S.q[i],dx=q[0]-g.x,dz=q[1]-g.z,l=Math.hypot(dx,dz);w=l>.12;if(w)M3.face(p,dx,dz);else p.yaw=i?Math.PI:0;g.x+=dx*Math.min(1,dt*14);g.z+=dz*Math.min(1,dt*14)}M3.anim(p,dt,{walk:w,speed:1.3})});
    var k=S.duel.me===1?-1:1;M3.cam(C,0,7,14*k,0,1,0,1)}
  function vserve(S,who){S.b={x:who?0:0,y:3,z:who?-4:4,vx:0,vy:2,vz:0};S.last=-1;S.touch=0}
  PP.mini({id:'m3volley',
    /* chacun déplace son perso chez lui (aucun retard), le chef calcule le ballon et les points ; le 2e joueur voit le terrain depuis son côté */
    vs:{n:2,regle:'Place-toi sous le ballon pour le renvoyer, saute pour smasher. Premier à 7 points.',hz:20,get:function(S){var b=S.b,r2=function(v){return Math.round(v*100)/100};return {b:[b.x,b.y,b.z,b.vx,b.vy,b.vz].map(r2),pts:S.pts,w:S.wait>0?1:0,q:[S.p,S.ai].map(function(p){return [r2(p.g.position.x),r2(p.g.position.z)]}),l:S.last}},
      set:function(S,o){var b=o.b;S.b={x:b[0],y:b[1],z:b[2],vx:b[3],vy:b[4],vz:b[5]};if(o.pts.join()!==S.pts.join())K.sfx(o.pts[S.duel.me]>S.pts[S.duel.me]?'pickup':'hurt');else if(o.l!==S.last&&o.l>=0){K.sfx('hit');[S.p,S.ai][o.l].st.jump=.6}S.pts=o.pts;S.wait=o.w;S.last=o.l;S.q=o.q},
      act:function(S,i,a){if(!a)return;if(a.s)S.smv[i]=.35;if(a.x!=null)S.q[i]=[K.clamp(+a.x||0,-4.5,4.5),i?K.clamp(+a.z||0,-8.5,-.6):K.clamp(+a.z||0,.6,8.5)]},
      input:function(S,e){return e.down&&e.k==='Space'?{s:1}:null},
      local:function(S,C,dt){var i=S.duel.me,p=[S.p,S.ai][i],d=M3.dir(C),k=i?-1:1,g=p.g.position;g.x=K.clamp(g.x+d[0]*k*6*dt,-4.5,4.5);g.z=K.clamp(g.z+d[1]*k*6*dt,i?-8.5:.6,i?-.6:8.5);S.mvd=!!(d[0]||d[1]);if(S.mvd)M3.face(p,d[0]*k,d[1]*k);else p.yaw=i?Math.PI:0;
        S.st0=(S.st0||0)-dt;if(S.st0<=0){S.st0=.05;S.vsSend({x:Math.round(g.x*100)/100,z:Math.round(g.z*100)/100})}},
      anim:function(S,C,dt){vvall(S,C,dt)},
      step:function(S,C,dt){S.smv=S.smv.map(function(v){return Math.max(0,v-dt)});var b=S.b;
        if(S.wait>0){S.wait-=dt;if(S.wait<=0){if(Math.max(S.pts[0],S.pts[1])>=7){S.vsEnd(S.pts[0]>=7?0:1,'<b>'+Math.max.apply(null,S.pts)+' – '+Math.min.apply(null,S.pts)+'</b>');return}vserve(S,S.srv)}vvall(S,C,dt);return}
        vvall(S,C,dt);[S.p,S.ai].forEach(function(pl,who){if(S.last!==who&&b.y<2.6&&b.y>.6&&Math.hypot(b.x-pl.g.position.x,b.z-pl.g.position.z)<1.2){S.last=who;var tz2=(who?1:-1)*K.rnd(2.5,7),tx2=K.rnd(-3.5,3.5),sm=S.smv[who]>0&&b.y>1.4,tt=sm?.75:1.4;b.vx=(tx2-b.x)/tt;b.vz=(tz2-b.z)/tt;b.vy=sm?-.5:((.3-b.y)/tt+3.5*tt);pl.st.jump=.6;K.sfx(sm?'shoot':'hit')}});
        if(Math.abs(b.z)<.15&&b.y<2.1&&b.y>0){b.vz=-b.vz*.3;b.z+=b.vz>0?.2:-.2}
        if(b.y<=.28){var inside=Math.abs(b.x)<=4&&Math.abs(b.z)<=8,win=inside||S.last===-1?(b.z>0?1:0):1-S.last;S.pts[win]++;S.srv=win;S.vsPop('Point pour '+K.vsName(S,win));K.sfx(win===S.duel.me?'pickup':'hurt');S.wait=1.4;b.y=.28}},
      hud:function(S){return '<span>'+PP.esc(K.vsName(S,0))+' <b>'+S.pts[0]+'</b> – <b>'+S.pts[1]+'</b> '+PP.esc(K.vsName(S,1))+'</span><span>Premier à <b>7</b></span>'}},three:true,rec:false,intro:'Volley de plage en 1 contre 1. Place-toi sous le ballon : tu le renvoies automatiquement s\'il passe près de toi (et <kbd>Espace</kbd> pour smasher). Premier à 7 points.',keys:'Flèches / ZQSD · <kbd>Espace</kbd> : smash quand le ballon est près',
    init:function(S,C){M3.world(S,{sky:0x8fd0f5,ground:0xf0dca0,shadow:12,groundLight:0xd8c080});M3.box(S,null,8.2,.02,.1,BLU,0,.02,8,{noShadow:true});M3.box(S,null,8.2,.02,.1,BLU,0,.02,-8,{noShadow:true});M3.box(S,null,.1,.02,16,BLU,-4,.02,0,{noShadow:true});M3.box(S,null,.1,.02,16,BLU,4,.02,0,{noShadow:true});
      M3.cyl(S,null,.06,.06,2.6,WHITE,-4.3,1.3,0);M3.cyl(S,null,.06,.06,2.6,WHITE,4.3,1.3,0);var net=new T.Mesh(new T.PlaneGeometry(8.6,1,20,4),new T.MeshBasicMaterial({color:0xffffff,wireframe:true}));net.position.set(0,2.1,0);S.scene.add(net);
      S.p=M3.perso(S,{z:5,av:S.duel&&K.vsAv(S,0)});S.ai=M3.perso(S,{random:true,av:S.duel&&K.vsAv(S,1),z:-5});S.ai.yaw=Math.PI;S.smv=[0,0];S.q=[[0,5],[0,-5]];S.ball=M3.sph(S,null,.28,0xfff0a0,0,3,4,{seg:14});S.pts=[0,0];vserve(S,0);S.sm=0;S.wait=0},
    hud:function(S){return '<span>Toi <b>'+S.pts[0]+'</b> – <b>'+S.pts[1]+'</b> Ordi</span>'},
    step:function(S,C,dt){var p=S.p,a=S.ai,b=S.b,d=M3.dir(C);p.g.position.x=K.clamp(p.g.position.x+d[0]*6*dt,-4.5,4.5);p.g.position.z=K.clamp(p.g.position.z+d[1]*6*dt,.6,8.5);if(d[0]||d[1])M3.face(p,d[0],d[1]);else p.yaw=0;M3.anim(p,dt,{walk:!!(d[0]||d[1]),speed:1.3});if(S.sm>0)S.sm-=dt;
      if(S.wait>0){S.wait-=dt;if(S.wait<=0){if(Math.max.apply(null,S.pts)>=7){if(S.pts[0]>S.pts[1])S.win('Tu gagnes <b>'+S.pts[0]+' – '+S.pts[1]+'</b> !',true);else S.end('L\'ordi gagne '+S.pts[1]+' – '+S.pts[0]+'.',true);return}vserve(S,S.srv)}S.ball.position.set(b.x,b.y,b.z);M3.cam(C,0,7,14,0,1,0,1);return}
      var tl=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+14*(b.y-1.4))))/7,lz=b.z+b.vz*tl,lx=b.x+b.vx*tl,tz=lz<0?K.clamp(lz,-8.5,-.6):-4,tx=lz<0?K.clamp(lx,-4.5,4.5):0;var ax=tx-a.g.position.x,az=tz-a.g.position.z,al=Math.hypot(ax,az),asp=5.4+S.pts[0]*.2;if(al>.15){a.g.position.x+=ax/al*Math.min(asp*dt,al);a.g.position.z+=az/al*Math.min(asp*dt,al);M3.face(a,ax,az)}else a.yaw=Math.PI;M3.anim(a,dt,{walk:al>.15,speed:1.3});
      b.vy-=7*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
      [[p,0],[a,1]].forEach(function(q){var pl=q[0],who=q[1],dx=b.x-pl.g.position.x,dz=b.z-pl.g.position.z;if(S.last!==who&&b.y<2.6&&b.y>.6&&Math.hypot(dx,dz)<1.1){S.last=who;var side=who?1:-1,tz2=side*K.rnd(2.5,7),tx2=K.rnd(-3.5,3.5),smash=!who&&(S.sm>0||S.C.keys.Space)&&b.y>1.6,tt=smash?.7:1.3;b.vx=(tx2-b.x)/tt;b.vz=(tz2-b.z)/tt;b.vy=smash?-.5:((.3-b.y)/tt+3.5*tt);pl.st.jump=.6;K.sfx(smash?'shoot':'hit')}});
      if(Math.abs(b.z)<.15&&b.y<2.1&&b.y>0){b.vz=-b.vz*.3;b.z+=b.vz>0?.2:-.2}
      if(b.y<=.28){var inside=Math.abs(b.x)<=4&&Math.abs(b.z)<=8,side2=b.z>0?0:1,win;if(inside)win=1-side2;else win=S.last===0?1:0;if(S.last===-1)win=1-side2;S.pts[win]++;S.srv=win;S.C.pop(win?'Point ordi':'Point pour toi !',win?null:'#e2361b');K.sfx(win?'hurt':'pickup');S.wait=1.4;b.y=.28}
      S.ball.position.set(b.x,b.y,b.z);M3.cam(C,0,7,14,0,1,0,1)},
    key:function(S,k,down){if(down&&k==='Space')S.sm=.3}});

  /* ===== 3D 30. LIVREUR ===== */
  function lnext(S){var h;do{h=K.pick(S.houses)}while(h===S.cur);S.cur=h;S.mark.position.set(h.door.x,2.5,h.door.z);S.lt=Math.max(8,16-S.score*.4)}
  PP.mini({id:'m3livreur',three:true,intro:'Tu es livreur de pizzas ! Cours jusqu\'à la maison indiquée par la flèche avant la fin du chrono de livraison. 3 retards et c\'est fini.',keys:'Flèches / ZQSD, ou clic sur le sol',
    init:function(S,C){M3.world(S,{sky:0xa9d6ef,ground:0x8a8a8a,shadow:16});S.houses=[];for(var gx=-1;gx<=1;gx++)for(var gz=-1;gz<=1;gz++){if(!gx&&!gz)continue;var x=gx*8,z=gz*8;M3.box(S,null,6,.02,6,0x7fb069,x,.02,z,{noShadow:true});var col=K.pick([0xe9dcc0,0xf3c623,0x3fa9ff,0xe2361b,0xa46bff]);M3.box(S,null,3,2.4,3,col,x,1.2,z);var rf=M3.cone(S,null,2.4,1.4,0x8a3a2a,x,3.1,z,{seg:4});rf.rotation.y=Math.PI/4;var dz=z+(gz>=0?-1.55:1.55);M3.box(S,null,.7,1.2,.05,WOOD,x,.6,dz);S.houses.push({door:{x:x,z:dz+(gz>=0?-.7:.7)}})}
      S.mark=M3.cone(S,null,.4,.8,RED,0,2.5,0);S.mark.rotation.x=Math.PI;S.p=M3.perso(S,{});var bx=M3.box(S,S.p.g,.5,.1,.5,0xf1ece2,0,1.1,-.35);S.late=0;lnext(S)},
    hud:function(S){return '<span>Livrées <b>'+S.score+'</b></span><span>Chrono <b>'+Math.max(0,S.lt).toFixed(1)+' s</b></span><span>Retards <b>'+S.late+' / 3</b></span>'},
    step:function(S,C,dt){var p=S.p;var ox=p.g.position.x,oz=p.g.position.z;walk(S,C,p,6.5,13,dt);var nx=p.g.position.x,nz=p.g.position.z;var hx=Math.round(nx/8)*8,hz=Math.round(nz/8)*8;if((hx||hz)&&Math.abs(hx)<=8&&Math.abs(hz)<=8&&Math.abs(nx-hx)<1.8&&Math.abs(nz-hz)<1.8){p.g.position.x=ox;p.g.position.z=oz;S.tgt=null}
      S.mark.position.y=2.6+Math.sin(S.t*5)*.2;S.mark.rotation.y+=dt*2;S.lt-=dt;var d=S.cur.door;if(Math.hypot(d.x-p.g.position.x,d.z-p.g.position.z)<1){S.add(1);K.sfx('pickup');S.C.pop('Livré !');p.st.wave=1;lnext(S)}
      if(S.lt<=0){S.late++;K.sfx('hurt');S.C.pop('En retard !','#e2361b');if(S.late>=3){S.end('<b>'+S.score+'</b> pizzas livrées.');return}lnext(S)}
      var px=p.g.position.x,pz=p.g.position.z;M3.cam(C,px,11,pz+9,px,0,pz,Math.min(1,dt*4));M3.follow(S,px,pz)},
    mouse:function(S,t,x,y,C){clickGo(S,t,x,y,C,13)}});
})();

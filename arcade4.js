/* Pixel Pause — jeux arcade, lot 4 : Labyrinthe 3D, Basket 3D, Dessine et devine */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,esc=PP.esc,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff',GRN='#3fe09a';
  function lam(c,o){return new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}))}
  function clearScene(C){while(C.scene.children.length)C.scene.remove(C.scene.children[0]);C.scene.fog=null}
  function sun(C,sz){C.scene.add(new THREE.HemisphereLight(0xfff4e6,0x50505a,.9));var s=new THREE.DirectionalLight(0xffffff,1.1);s.position.set(30,60,20);if(sz){s.castShadow=true;s.shadow.mapSize.set(1024,1024);var c=s.shadow.camera;c.left=c.bottom=-sz;c.right=c.top=sz;c.far=200}C.scene.add(s);return s}

  /* Avion 3D : déplacé dans avion.js (v89) */

  /* ================= LABYRINTHE 3D (v110) =================
     Modes rapides (Facile, Moyen, Difficile) avec un labyrinthe neuf à chaque partie,
     et l'Aventure : 6 mondes de 6 niveaux, chacun avec sa forme, son ambiance et ses mécanismes
     (pics, glace, lave à sauter, jets de feu, leviers et grilles, tapis roulants, téléporteurs, fantômes),
     3 étoiles par niveau (sortir, battre le temps, ramasser toutes les pièces), progression sauvegardée. */
  (function(){
    var S,LEVELS=6,
      DIFF={easy:{n:'Facile',N:8,loop:.14,key:false,gh:0,coins:5,fog:30,light:.95,th:0,shape:'carre',tr:{},map:'seen'},
        mid:{n:'Moyen',N:12,loop:.07,key:true,gh:0,map:'seen',coins:8,fog:24,light:.75,th:0,shape:'carre',tr:{spikes:3}},
        hard:{n:'Difficile',N:16,loop:.04,key:true,gh:2,map:'seen',coins:10,fog:15,light:.5,th:0,shape:'carre',tr:{spikes:5,fire:3}}},
      WORLDS=[
        {n:'Les Catacombes',d:'Pierre, torches et fantômes. Le monde pour apprendre.',shape:'carre',col:'#7a6a58'},
        {n:'La Forêt',d:'Un labyrinthe de haies en cercle, à ciel ouvert. Attention aux ronces qui sortent du sol.',shape:'cercle',col:'#4f8f3a'},
        {n:'Les Glaces',d:'En croix, et le sol glisse ! Freine à temps et évite les stalagmites.',shape:'croix',col:'#8fc8e8'},
        {n:'Le Temple du feu',d:'En losange. Saute par-dessus la lave (Espace) et passe entre les jets de feu.',shape:'losange',col:'#e2361b'},
        {n:'L\'Usine',d:'En anneau. Actionne les leviers pour lever les grilles, et gare aux tapis roulants.',shape:'anneau',col:'#8a8f99'},
        {n:'Le Néant',d:'Formes étranges, téléporteurs et fantômes dans le noir. Le dernier monde.',shape:'nuage',col:'#a46cf0'}];
    function advCfg(w,l){var W=WORLDS[w],base={0:6,1:8,2:8,3:7,4:8,5:9}[w],K={n:W.n+' · '+(l),N:base+l*2,loop:Math.max(.03,.13-l*.015),key:l>=2,gh:0,map:'seen',coins:4+l,fog:Math.max(14,30-l*2.5),light:Math.max(.5,1-l*.07),th:w,shape:W.shape,tr:{}};
      if(w===0){K.gh=l>=4?l-3:0;if(l>=3)K.tr.spikes=l-1}
      if(w===1){K.tr.spikes=2+l*2;K.light=Math.min(1.15,K.light+.25)}
      if(w===2){K.ice=1;K.tr.spikes=l}
      if(w===3){K.tr.pits=1+l;K.tr.fire=l}
      if(w===4){K.tr.gates=1+Math.floor(l/2);K.tr.belts=2+l}
      if(w===5){K.tr.tele=1+Math.floor(l/2);K.gh=1+Math.floor(l/2);K.map='seen';K.light=Math.max(.35,K.light-.15);K.fog=Math.max(11,K.fog-5)}
      return K}
    /* ---------- sauvegarde de l'Aventure ---------- */
    function prog(){var p=null;try{p=JSON.parse(localStorage.getItem(PP.key('mz-adv'))||'null')}catch(e){}if(!p||typeof p!=='object')p={u:Math.max(0,(PP.store('ag-maze-lvl')|0)-1),s:{}};if(!p.s)p.s={};return p}
    function saveProg(p){try{localStorage.setItem(PP.key('mz-adv'),JSON.stringify(p))}catch(e){}}
    function idx(w,l){return w*LEVELS+(l-1)}
    function totStars(p){return Object.keys(p.s).reduce(function(a,k){return a+(p.s[k]|0)},0)}
    /* ---------- formes ---------- */
    function inShape(sh,i,j,N,seed){var u=(i+.5)/N*2-1,v=(j+.5)/N*2-1,r=Math.hypot(u,v);
      if(sh==='cercle')return r<=1.02;if(sh==='croix')return Math.abs(u)<.42||Math.abs(v)<.42;if(sh==='losange')return Math.abs(u)+Math.abs(v)<=1.08;if(sh==='anneau')return r<=1.02&&r>=.4;
      if(sh==='nuage'){var R=seed;for(var k=0;k<5;k++){var cx=Math.sin(R*1.7+k*2.1)*.5,cy=Math.cos(R*1.3+k*1.7)*.5;if(Math.hypot(u-cx,v-cy)<.48)return true}return Math.hypot(u,v)<.35}return true}
    function gen(N,loop,sh){var M=N*2+1,g=[],i,j,seed=Math.random()*100;for(i=0;i<M;i++){g.push([]);for(j=0;j<M;j++)g[i].push(1)}
      var act=function(x,y){return x>=0&&y>=0&&x<N&&y<N&&inShape(sh,x,y,N,seed)},cand=[];for(i=0;i<N;i++)for(j=0;j<N;j++)if(act(i,j))cand.push([i,j]);
      var c0=cand[Math.random()*cand.length|0]||[0,0],st=[c0],seen={};seen[c0[0]+','+c0[1]]=1;g[c0[0]*2+1][c0[1]*2+1]=0;
      while(st.length){var c=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(function(d){return [c[0]+d[0],c[1]+d[1],d]}).filter(function(q){return act(q[0],q[1])&&!seen[q[0]+','+q[1]]});
        if(!nb.length){st.pop();continue}var n=nb[Math.random()*nb.length|0];seen[n[0]+','+n[1]]=1;g[c[0]*2+1+n[2][0]][c[1]*2+1+n[2][1]]=0;g[n[0]*2+1][n[1]*2+1]=0;st.push([n[0],n[1]])}
      for(i=1;i<M-1;i++)for(j=1;j<M-1;j++)if(g[i][j]&&(i+j)%2===1&&Math.random()<loop){if((i%2===1&&g[i][j-1]===0&&g[i][j+1]===0)||(j%2===1&&g[i-1][j]===0&&g[i+1][j]===0))g[i][j]=0}
      return {g:g,s:c0}}
    function bfs(g,N,a,b,block){var D={},q=[[a,b]],h=0;D[a+','+b]=0;while(h<q.length){var c=q[h++],d0=D[c[0]+','+c[1]];[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var x=c[0]+d[0],y=c[1]+d[1];if(x<0||y<0||x>=N||y>=N||D[x+','+y]!=null)return;var wx=c[0]*2+1+d[0],wy=c[1]*2+1+d[1];if(g[wx][wy]||(block&&block[wx+','+wy]))return;D[x+','+y]=d0+1;q.push([x,y])})}return D}
    function path(g,N,a,b){var D=bfs(g,N,b[0],b[1]),p=[a.slice()],c=a.slice(),n=0;while((c[0]!==b[0]||c[1]!==b[1])&&n++<5000){var best=null;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var x=c[0]+d[0],y=c[1]+d[1];if(g[c[0]*2+1+d[0]][c[1]*2+1+d[1]])return;var v=D[x+','+y];if(v!=null&&v<D[c[0]+','+c[1]]&&!best)best=[x,y]});if(!best)break;c=best;p.push(c.slice())}return p}
    function pickFar(D,min,max,avoid){var l=Object.keys(D).filter(function(k){return D[k]>=min&&D[k]<=max&&!avoid[k]});if(!l.length)l=Object.keys(D).filter(function(k){return !avoid[k]});if(!l.length)l=Object.keys(D);var k=l[Math.random()*l.length|0].split(',');return [+k[0],+k[1]]}
    /* ---------- ambiances ---------- */
    function cvTex(w,h,fn,rep){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep)}return t}
    function R255(a,b){return a+(Math.random()*(b-a)|0)}
    var THEMES=[
      {bg:0x0c0a10,dark:0x07060c,lamp:0xffd8a0,hemi:[0xfff0dc,0x303040],torch:0xffa040,sky:false,
        wall:function(g,w,h){g.fillStyle='#7a6a58';g.fillRect(0,0,w,h);for(var y=0;y<8;y++)for(var x=0;x<5;x++){var v=R255(0,30);g.fillStyle='rgb('+(140+v)+','+(118+v)+','+(96+v)+')';g.fillRect((x*32+(y%2)*16)%160-16,y*16+1,30,14)}g.fillStyle='rgba(60,120,40,.35)';for(var m=0;m<6;m++){g.beginPath();g.arc(Math.random()*w,110+Math.random()*18,4+Math.random()*8,0,7);g.fill()}},
        floor:function(g){g.fillStyle='#4a4038';g.fillRect(0,0,128,128);for(var y=0;y<4;y++)for(var x=0;x<4;x++){var v=R255(0,24);g.fillStyle='rgb('+(78+v)+','+(68+v)+','+(58+v)+')';g.fillRect(x*32+2,y*32+2,28,28)}},
        ceil:function(g){g.fillStyle='#2a1e14';g.fillRect(0,0,128,128);for(var i=0;i<8;i++){g.fillStyle=i%2?'#3a2a1c':'#33251a';g.fillRect(0,i*16,128,14)}}},
      {bg:0x9fc8e8,dark:0x6a8aa8,lamp:0xfff4d0,hemi:[0xfff8e8,0x3a5a2a],torch:0xffe066,sky:true,
        wall:function(g,w,h){g.fillStyle='#3f7a34';g.fillRect(0,0,w,h);for(var i=0;i<700;i++){var v=R255(0,60);g.fillStyle='rgb('+(40+v/2)+','+(100+v)+','+(40+v/3)+')';g.beginPath();g.arc(Math.random()*w,Math.random()*h,2+Math.random()*4,0,7);g.fill()}for(var f=0;f<5;f++){g.fillStyle=['#ffffff','#f3c623','#ff6b9a'][f%3];g.beginPath();g.arc(Math.random()*w,Math.random()*h,2.5,0,7);g.fill()}},
        floor:function(g){g.fillStyle='#5f8f3e';g.fillRect(0,0,128,128);for(var i=0;i<500;i++){g.fillStyle=Math.random()<.5?'#6a9a48':'#557f36';g.fillRect(Math.random()*128,Math.random()*128,2,4)}g.fillStyle='rgba(160,130,90,.5)';g.fillRect(0,56,128,16)},ceil:null},
      {bg:0xcfe6f4,dark:0x8ab0c8,lamp:0xd8f0ff,hemi:[0xe8f6ff,0x5a7a9a],torch:0x8fd8ff,sky:false,
        wall:function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#d8f0fc');gr.addColorStop(1,'#7fb8dc');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.5;for(var i=0;i<14;i++){g.beginPath();var x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(var k=0;k<4;k++){x+=(Math.random()-.5)*30;y+=Math.random()*20;g.lineTo(x,y)}g.stroke()}},
        floor:function(g){g.fillStyle='#e8f4fa';g.fillRect(0,0,128,128);g.fillStyle='rgba(140,190,220,.35)';for(var i=0;i<30;i++){g.beginPath();g.ellipse(Math.random()*128,Math.random()*128,10+Math.random()*16,3,Math.random()*3,0,7);g.fill()}},
        ceil:function(g){g.fillStyle='#a8d0e8';g.fillRect(0,0,128,128);g.fillStyle='#d8eef8';for(var i=0;i<20;i++)g.fillRect(Math.random()*128,Math.random()*128,6,6)}},
      {bg:0x1a0806,dark:0x100403,lamp:0xffb070,hemi:[0xffc8a0,0x401008],torch:0xff6a1a,sky:false,
        wall:function(g,w,h){g.fillStyle='#4a2620';g.fillRect(0,0,w,h);for(var i=0;i<60;i++){var v=R255(0,30);g.fillStyle='rgb('+(70+v)+','+(36+v/2)+','+(28+v/2)+')';g.fillRect(Math.random()*w,Math.random()*h,8+Math.random()*16,6+Math.random()*10)}g.strokeStyle='#ff7a1a';g.lineWidth=2;for(var k=0;k<5;k++){g.beginPath();var x=Math.random()*w,y=h;g.moveTo(x,y);for(var s=0;s<5;s++){x+=(Math.random()-.5)*24;y-=12+Math.random()*12;g.lineTo(x,y)}g.stroke()}},
        floor:function(g){g.fillStyle='#2a1a16';g.fillRect(0,0,128,128);for(var y=0;y<4;y++)for(var x=0;x<4;x++){var v=R255(0,16);g.fillStyle='rgb('+(48+v)+','+(32+v)+','+(28+v)+')';g.fillRect(x*32+1,y*32+1,30,30)}},
        ceil:function(g){g.fillStyle='#1a0e0a';g.fillRect(0,0,128,128)}},
      {bg:0x14161a,dark:0x0c0d10,lamp:0xf0f4ff,hemi:[0xe8eef8,0x2a2e36],torch:0xf3c623,sky:false,
        wall:function(g,w,h){g.fillStyle='#6a7078';g.fillRect(0,0,w,h);g.fillStyle='#5a6068';for(var y=0;y<h;y+=32)g.fillRect(0,y,w,2);for(var x=0;x<w;x+=64)g.fillRect(x,0,2,h);g.fillStyle='#9aa0a8';for(var y2=6;y2<h;y2+=32)for(var x2=6;x2<w;x2+=16){g.beginPath();g.arc(x2,y2,1.8,0,7);g.fill()}for(var s=0;s<w;s+=16){g.fillStyle=(s/16)%2?'#141210':'#f3c623';g.beginPath();g.moveTo(s,h-14);g.lineTo(s+16,h-14);g.lineTo(s+8,h);g.lineTo(s-8,h);g.fill()}},
        floor:function(g){g.fillStyle='#3a3e44';g.fillRect(0,0,128,128);g.strokeStyle='#2a2e34';g.lineWidth=2;for(var i=0;i<128;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,128);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(128,i);g.stroke()}},
        ceil:function(g){g.fillStyle='#22252a';g.fillRect(0,0,128,128);g.fillStyle='#4a4f57';g.fillRect(0,40,128,10);g.fillRect(0,90,128,6)}},
      {bg:0x0a0612,dark:0x050309,lamp:0xd0b8ff,hemi:[0xc8b0ff,0x10081a],torch:0xa46cf0,sky:false,
        wall:function(g,w,h){g.fillStyle='#1e1430';g.fillRect(0,0,w,h);for(var i=0;i<60;i++){g.fillStyle='rgba(255,255,255,'+Math.random()*.8+')';g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}g.strokeStyle='#a46cf0';g.lineWidth=2;g.strokeRect(6,6,w-12,h-12);g.beginPath();g.moveTo(w/2,6);g.lineTo(w/2,h-6);g.stroke()},
        floor:function(g){g.fillStyle='#0e0a18';g.fillRect(0,0,128,128);g.strokeStyle='rgba(164,108,240,.45)';g.lineWidth=1.5;for(var i=0;i<=128;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,128);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(128,i);g.stroke()}},
        ceil:function(g){g.fillStyle='#08050e';g.fillRect(0,0,128,128);for(var i=0;i<40;i++){g.fillStyle='rgba(255,255,255,'+Math.random()+')';g.fillRect(Math.random()*128,Math.random()*128,1,1)}}}];
    function cfg(C){if(C.mode==='run')return advCfg(S.W||0,S.L||1);var B=DIFF[C.mode]||DIFF.easy,q=S.ql||1;if(C.mode==='online'||q<=1)return B;
      /* v9.4 : niveaux qui s'enchaînent dans Facile / Moyen / Difficile : plus grand, plus de pièces et de pièges à chaque niveau */
      var K=Object.assign({},B,{tr:Object.assign({},B.tr)}),u=q-1;K.n=B.n+' · niv. '+q;K.N=Math.min(B.N+u*2,B.N+14);K.coins=B.coins+u*2;K.loop=Math.max(.03,B.loop-u*.01);K.fog=Math.max(11,B.fog-u);
      K.tr.spikes=(B.tr.spikes||0)+Math.floor(u/2)+(u>=1?1:0);if(u>=3)K.tr.fire=(B.tr.fire||0)+Math.floor((u-1)/2);if(u>=2&&!K.key)K.key=true;if(u>=4)K.gh=(B.gh||0)+Math.floor((u-2)/2);return K}
    function dispose(sc){sc.traverse(function(o){if(o.isSprite||(COIN&&o.geometry===COIN.geo))return;if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){if(m.map)m.map.dispose();m.dispose()})}})}
    function cw(c){return c*4+2}
    /* ---------- v9.4 : pièces d'or (face frappée d'une étoile, tranche striée, halo, éclat au ramassage) ---------- */
    var COIN=null;function coinKit(){if(COIN)return COIN;
      var face=cvTex(128,128,function(g,w){var r=w/2,gr=g.createRadialGradient(r*.7,r*.6,4,r,r,r);gr.addColorStop(0,'#fff3b0');gr.addColorStop(.45,'#f6c63a');gr.addColorStop(1,'#b87a0e');g.fillStyle=gr;g.fillRect(0,0,w,w);
        g.lineWidth=7;g.strokeStyle='#8a5a06';g.beginPath();g.arc(r,r,r-6,0,7);g.stroke();g.lineWidth=3;g.strokeStyle='#ffe58a';g.beginPath();g.arc(r,r,r-13,0,7);g.stroke();
        for(var d=0;d<28;d++){var a=d/28*Math.PI*2;g.fillStyle='#c48a12';g.beginPath();g.arc(r+Math.cos(a)*(r-20),r+Math.sin(a)*(r-20),2,0,7);g.fill()}
        function star(ox,oy,col){g.fillStyle=col;g.beginPath();for(var k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,rr=k%2?15:36;g.lineTo(r+ox+Math.cos(a)*rr,r+oy+Math.sin(a)*rr)}g.closePath();g.fill()}
        star(2,3,'#9a6408');star(0,0,'#ffe066');star(-1,-1,'rgba(255,255,255,.35)')}),
        side=cvTex(64,16,function(g,w,h){g.fillStyle='#d9a21b';g.fillRect(0,0,w,h);g.fillStyle='#9a6a08';for(var x=0;x<w;x+=4)g.fillRect(x,0,2,h)}),
        halo=cvTex(64,64,function(g,w){var gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(255,220,90,.75)');gr.addColorStop(.4,'rgba(255,190,40,.25)');gr.addColorStop(1,'rgba(255,190,40,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)});
      side.wrapS=THREE.RepeatWrapping;side.repeat.set(6,1);
      var fm=new THREE.MeshPhongMaterial({map:face,color:0xffffff,emissive:0x6a4200,specular:0xfff2c0,shininess:90});
      COIN={geo:new THREE.CylinderGeometry(.32,.32,.07,28),mats:[new THREE.MeshPhongMaterial({map:side,emissive:0x4a3000,specular:0xffffff,shininess:90}),fm,fm],halo:new THREE.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})};return COIN}
    function makeCoin(){var k=coinKit(),gp=new THREE.Group(),m=new THREE.Mesh(k.geo,k.mats);m.rotation.x=Math.PI/2;gp.add(m);var h=new THREE.Sprite(k.halo);h.scale.set(1.3,1.3,1);gp.add(h);gp.userData.halo=h;return gp}
    /* ---------- construction d'un niveau ---------- */
    function build(C){var K=cfg(C),N=K.N,sc=C.scene,TH=THEMES[K.th||0];dispose(sc);clearScene(C);
      var dark=K.gh>0&&!TH.sky,bg=dark?TH.dark:TH.bg;sc.background=new THREE.Color(bg);sc.fog=new THREE.Fog(bg,3,K.fog);
      var GG=gen(N,K.loop,K.shape),g=GG.g,M=g.length;S.g=g;S.N=N;S.K=K;S.coins=[];S.got=0;S.hasKey=!K.key;S.ghosts=[];S.seen={};S.t=0;S.pen=0;S.hint=0;S.hits=0;S.y=0;S.vy=0;S.vx=0;S.vz=0;S.traps=[];S.belts=[];S.levers=[];S.gates=[];S.tele=[];S.pits=[];S.fx=[];S.fall=0;S.tpLock=-1;
      sc.add(new THREE.HemisphereLight(TH.hemi[0],TH.hemi[1],K.light));S.lamp=new THREE.PointLight(TH.lamp,2.2,dark?11:16,1.3);sc.add(S.lamp);
      if(TH.sky){var sun=new THREE.DirectionalLight(0xfff4e0,.9);sun.position.set(M,40,M*.3);sc.add(sun)}
      /* murs : seulement ceux qui touchent un couloir (les formes laissent de grands blocs pleins) */
      var list=[];for(var i=0;i<M;i++)for(var j=0;j<M;j++)if(g[i][j]){var nb=false;for(var a=-1;a<=1&&!nb;a++)for(var b=-1;b<=1&&!nb;b++){var x=i+a,y=j+b;if(x>=0&&y>=0&&x<M&&y<M&&!g[x][y])nb=true}if(nb)list.push([i,j])}
      var wh=TH.sky?2.6:3,im=new THREE.InstancedMesh(new THREE.BoxGeometry(2,wh,2),new THREE.MeshLambertMaterial({map:cvTex(128,128,TH.wall)}),list.length),m4=new THREE.Matrix4();
      list.forEach(function(q,k){m4.makeTranslation(q[0]*2,wh/2,q[1]*2);im.setMatrixAt(k,m4)});sc.add(im);
      var fl=new THREE.Mesh(new THREE.PlaneGeometry(M*2,M*2),new THREE.MeshLambertMaterial({map:cvTex(128,128,TH.floor,M)}));fl.rotation.x=-Math.PI/2;fl.position.set(M-1,0,M-1);sc.add(fl);
      if(TH.ceil){var ce=new THREE.Mesh(new THREE.PlaneGeometry(M*2,M*2),new THREE.MeshLambertMaterial({map:cvTex(128,128,TH.ceil,M/2)}));ce.rotation.x=Math.PI/2;ce.position.set(M-1,3,M-1);sc.add(ce)}
      S.torches=[];var fm=new THREE.MeshBasicMaterial({color:TH.torch});for(var ti=1;ti<M-1;ti+=2)for(var tj=1;tj<M-1;tj+=2){if(g[ti][tj]||Math.random()>(dark?.1:.16))continue;var side=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(d){return g[ti+d[0]]&&g[ti+d[0]][tj+d[1]]})[0];if(!side)continue;var gx=ti*2+side[0]*.92,gz=tj*2+side[1]*.92;
        if(TH.sky){var fw=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:[0xffffff,0xf3c623,0xff6b9a][ti%3]}));fw.position.set(gx,.25,gz);sc.add(fw);continue}
        var stk=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.35,6),lam(0x3a2414));stk.position.set(gx,1.9,gz);sc.add(stk);var f3=new THREE.Mesh(new THREE.ConeGeometry(.09,.25,7),fm);f3.position.set(gx,2.18,gz);sc.add(f3);S.torches.push(f3)}
      /* départ, sortie loin, clé à mi-chemin */
      var s0=GG.s,D=bfs(g,N,s0[0],s0[1]),mx=0;Object.keys(D).forEach(function(q){if(D[q]>mx)mx=D[q]});
      var used={};used[s0.join(',')]=1;var ex=pickFar(D,Math.round(mx*.72),mx,used);used[ex.join(',')]=1;S.s0=s0;S.exC=ex;
      S.ex=[cw(ex[0]),cw(ex[1])];S.door=new THREE.Mesh(new THREE.BoxGeometry(1.4,2.4,1.4),new THREE.MeshBasicMaterial({color:S.hasKey?0x3fe09a:0xe2361b,transparent:true,opacity:.72}));S.door.position.set(S.ex[0],1.2,S.ex[1]);sc.add(S.door);
      S.dl=new THREE.PointLight(S.hasKey?0x3fe09a:0xe2361b,2,8);S.dl.position.set(S.ex[0],2,S.ex[1]);sc.add(S.dl);
      var keyD=0;if(K.key){var DE=bfs(g,N,ex[0],ex[1]),cand=Object.keys(D).filter(function(q){return D[q]>=mx*.35&&DE[q]>=mx*.35&&!used[q]}),kc=(cand.length?cand[Math.random()*cand.length|0]:Object.keys(D).filter(function(q){return !used[q]})[0]).split(',');used[kc.join(',')]=1;
        S.keyC=[+kc[0],+kc[1]];keyD=D[kc.join(',')]+DE[kc.join(',')];var kg=new THREE.Group();var km=new THREE.MeshLambertMaterial({color:0xf3c623,emissive:0x8a6a00});var ring=new THREE.Mesh(new THREE.TorusGeometry(.18,.06,8,16),km);ring.position.y=.25;kg.add(ring);var shaft=new THREE.Mesh(new THREE.BoxGeometry(.07,.45,.07),km);shaft.position.y=-.08;kg.add(shaft);var t1=new THREE.Mesh(new THREE.BoxGeometry(.16,.06,.07),km);t1.position.set(.08,-.22,0);kg.add(t1);var t2=t1.clone();t2.position.y=-.12;kg.add(t2);
        kg.position.set(cw(S.keyC[0]),1.2,cw(S.keyC[1]));sc.add(kg);S.key=kg;var kl=new THREE.PointLight(0xf3c623,1.4,6);kl.position.set(cw(S.keyC[0]),1.6,cw(S.keyC[1]));sc.add(kl);S.kl=kl}else S.key=null;
      /* temps à battre pour l'étoile : longueur du chemin + marge */
      var route=K.key?keyD:D[ex.join(',')]||mx;S.par=Math.round(route*4/4.2*1.55+8+(K.tr.gates||0)*10+(K.ice?route*.5:0));
      /* mécanismes */
      var main=path(g,N,s0,ex),onMain={};main.forEach(function(c){onMain[c.join(',')]=1});
      function freeCell(minD){var l=Object.keys(D).filter(function(k){return !used[k]&&D[k]>=(minD||2)});if(!l.length)return null;var k=l[Math.random()*l.length|0];used[k]=1;var a2=k.split(',');return [+a2[0],+a2[1]]}
      var T=K.tr||{},n;
      for(n=0;n<(T.spikes||0);n++){var c1=freeCell(2);if(!c1)break;var grp=new THREE.Group(),pl=new THREE.Mesh(new THREE.BoxGeometry(2.6,.06,2.6),lam(K.th===1?0x4a3a20:K.th===2?0xb8dcf0:0x3a3634));pl.position.y=.03;grp.add(pl);var sp=new THREE.Group(),smat=lam(K.th===1?0x6a4a2a:K.th===2?0xe8f6ff:0xc8c4bc);for(var a3=-1;a3<=1;a3++)for(var b3=-1;b3<=1;b3++){var cn=new THREE.Mesh(new THREE.ConeGeometry(.16,.7,6),smat);cn.position.set(a3*.8,.35,b3*.8);sp.add(cn)}grp.add(sp);grp.position.set(cw(c1[0]),0,cw(c1[1]));sc.add(grp);S.traps.push({k:'spike',c:c1,sp:sp,ph:Math.random()*2.6})}
      for(n=0;n<(T.fire||0);n++){var c2=freeCell(2);if(!c2)break;var dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(d){return g[c2[0]*2+1+d[0]][c2[1]*2+1+d[1]]});if(!dirs.length){n--;continue}var dd=dirs[0],fg=new THREE.Group(),nz=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,.3,10),lam(0x2a2420));nz.rotation.z=Math.PI/2;fg.add(nz);
        var flame=new THREE.Mesh(new THREE.ConeGeometry(.5,3.4,10,1,true),new THREE.MeshBasicMaterial({color:0xff8a1a,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));flame.rotation.z=Math.PI/2;flame.position.x=-1.8;fg.add(flame);var core=new THREE.Mesh(new THREE.ConeGeometry(.25,2.6,8,1,true),new THREE.MeshBasicMaterial({color:0xffe066,transparent:true,opacity:.9,depthWrite:false}));core.rotation.z=Math.PI/2;core.position.x=-1.4;fg.add(core);
        fg.position.set(cw(c2[0])+dd[0]*1.85,1.0,cw(c2[1])+dd[1]*1.85);fg.rotation.y=Math.atan2(-dd[1],dd[0]);sc.add(fg);var fl2=new THREE.PointLight(0xff7a1a,0,6);fl2.position.set(cw(c2[0]),1.2,cw(c2[1]));sc.add(fl2);S.traps.push({k:'fire',c:c2,fl:[flame,core],L:fl2,ph:Math.random()*3})}
      for(n=0;n<(T.pits||0);n++){var cand2=main.filter(function(c){var k=c.join(',');return !used[k]&&D[k]>=2}),c3=cand2.length?cand2[Math.random()*cand2.length|0]:freeCell(2);if(!c3)break;used[c3.join(',')]=1;var lava=new THREE.Mesh(new THREE.CircleGeometry(1.1,24),new THREE.MeshBasicMaterial({color:0xff5a10}));lava.rotation.x=-Math.PI/2;lava.position.set(cw(c3[0]),.02,cw(c3[1]));sc.add(lava);var rim=new THREE.Mesh(new THREE.RingGeometry(1.1,1.3,24),lam(0x1a0e0a));rim.rotation.x=-Math.PI/2;rim.position.set(cw(c3[0]),.025,cw(c3[1]));sc.add(rim);var ll=new THREE.PointLight(0xff5a10,1.2,4);ll.position.set(cw(c3[0]),.6,cw(c3[1]));sc.add(ll);S.pits.push({c:c3,m:lava})}
      for(n=0;n<(T.belts||0);n++){var bi=1+Math.floor(Math.random()*(main.length-2));if(main.length<3)break;var bc=main[bi],nx=main[bi+1]||main[bi-1],k5=bc.join(',');if(used[k5]){continue}used[k5]=1;var dir=[nx[0]-bc[0],nx[1]-bc[1]];if(Math.random()<.5){dir=[-dir[0],-dir[1]]}
        if(!S.beltTex)S.beltTex=cvTex(64,64,function(q,w,h){q.fillStyle='#2a2a2e';q.fillRect(0,0,w,h);q.fillStyle='#f3c623';for(var y=0;y<h;y+=32){q.beginPath();q.moveTo(16,y+24);q.lineTo(32,y+8);q.lineTo(48,y+24);q.lineTo(40,y+24);q.lineTo(32,y+16);q.lineTo(24,y+24);q.fill()}});
        var bt=S.beltTex.clone();bt.needsUpdate=true;bt.wrapS=bt.wrapT=THREE.RepeatWrapping;bt.repeat.set(1,2);var bm=new THREE.Mesh(new THREE.PlaneGeometry(2.6,4),new THREE.MeshBasicMaterial({map:bt}));bm.rotation.x=-Math.PI/2;bm.rotation.z=Math.atan2(dir[0],-dir[1])+Math.PI;bm.position.set(cw(bc[0]),.03,cw(bc[1]));sc.add(bm);S.belts.push({c:bc,d:dir,t:bt})}
      for(n=0;n<(T.gates||0);n++){if(main.length<6)break;var gi=Math.floor(main.length*(.35+n*.25/Math.max(1,T.gates)));gi=Math.min(main.length-2,Math.max(2,gi));var ga=main[gi],gb=main[gi+1],wx=ga[0]+gb[0]+1,wz=ga[1]+gb[1]+1;if(S.gates.some(function(o){return o.w[0]===wx&&o.w[1]===wz}))continue;
        var blk={};S.gates.forEach(function(o){if(!o.open)blk[o.w.join(',')]=1});blk[wx+','+wz]=1;var R2=bfs(g,N,s0[0],s0[1],blk),lc=pickFar(R2,2,99,used);used[lc.join(',')]=1;
        g[wx][wz]=2;var gg=new THREE.Group(),bars=lam(0x5a5f66);for(var q2=-2;q2<=2;q2++){var br=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3,6),bars);br.position.set(q2*.38,1.5,0);gg.add(br)}var tb=new THREE.Mesh(new THREE.BoxGeometry(2,.15,.15),lam(0xf3c623));tb.position.y=2.9;gg.add(tb);gg.position.set(wx*2,0,wz*2);if(ga[0]===gb[0])gg.rotation.y=0;else gg.rotation.y=Math.PI/2;sc.add(gg);
        var lv=new THREE.Group(),post=new THREE.Mesh(new THREE.BoxGeometry(.3,.9,.3),lam(0x3a3e44));post.position.y=.45;lv.add(post);var hd=new THREE.Group();hd.position.y=.9;var stick=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.7,6),lam(0x8a8f99));stick.position.y=.35;hd.add(stick);var knob=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),lam(0xe2361b,{emissive:0x400000}));knob.position.y=.72;hd.add(knob);hd.rotation.z=.6;lv.add(hd);lv.position.set(cw(lc[0]),0,cw(lc[1]));sc.add(lv);
        var gate={w:[wx,wz],m:gg,open:false,y:0};S.gates.push(gate);S.levers.push({c:lc,h:hd,knob:knob,gate:gate,on:false})}
      for(n=0;n<(T.tele||0);n++){var ta=freeCell(2),tb2=freeCell(2);if(!ta||!tb2)break;var col=[0xa46cf0,0x3fa9ff,0x3fe09a,0xf3c623][n%4];[ta,tb2].forEach(function(c){var pg=new THREE.Group(),rg=new THREE.Mesh(new THREE.TorusGeometry(.9,.08,8,28),new THREE.MeshBasicMaterial({color:col}));rg.position.y=1.1;pg.add(rg);var dk=new THREE.Mesh(new THREE.CircleGeometry(.85,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,side:THREE.DoubleSide}));dk.position.y=1.1;pg.add(dk);pg.position.set(cw(c[0]),0,cw(c[1]));sc.add(pg);S.tele.push({c:c,m:pg,col:col})});S.tele[S.tele.length-2].to=S.tele.length-1;S.tele[S.tele.length-1].to=S.tele.length-2}
      for(var q=0;q<K.coins;q++){var cc=pickFar(D,2,mx,used);used[cc.join(',')]=1;var co=makeCoin();co.position.set(cw(cc[0]),1.1,cw(cc[1]));sc.add(co);S.coins.push({m:co,x:cw(cc[0]),z:cw(cc[1]),got:false,ph:Math.random()*6,pk:0})}
      for(var gi2=0;gi2<K.gh;gi2++){var gc=pickFar(D,Math.max(4,Math.round(mx*.5)),mx,used);var gm=new THREE.Group(),body=new THREE.Mesh(new THREE.SphereGeometry(.42,16,12),new THREE.MeshBasicMaterial({color:K.th===5?0xd0b8ff:0xb8c8ff,transparent:true,opacity:.75}));gm.add(body);var eye=new THREE.MeshBasicMaterial({color:0x141210});[-.14,.14].forEach(function(ex2){var e=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),eye);e.position.set(ex2,.08,.36);gm.add(e)});var gl=new THREE.PointLight(0x8aa0ff,1.2,5);gm.add(gl);gm.position.set(cw(gc[0]),1.3,cw(gc[1]));sc.add(gm);
        S.ghosts.push({m:gm,c:gc.slice(),to:gc.slice(),k:1,home:gc.slice()})}
      S.x=cw(s0[0]);S.z=cw(s0[1]);S.safe=[S.x,S.z];var open=[[0,-1,0],[1,0,-Math.PI/2],[0,1,Math.PI],[-1,0,Math.PI/2]].filter(function(d){return g[s0[0]*2+1+d[0]][s0[1]*2+1+d[1]]===0})[0]||[0,0,0];S.yaw=open[2];S.pitch=0;C.cam.position.set(S.x,1.5,S.z);C.cam.rotation.set(0,S.yaw,0,'YXZ')}
    function cellOf(x,z){return [Math.round((x-2)/4),Math.round((z-2)/4)]}
    function ghostStep(C,G,dt){var spd=(C.mode==='hard'?1.9:1.6)+(S.L||0)*.08,dx=cw(G.to[0])-G.m.position.x,dz=cw(G.to[1])-G.m.position.z,d=Math.hypot(dx,dz),mv=spd*dt;
      if(d>mv){G.m.position.x+=dx/d*mv;G.m.position.z+=dz/d*mv}else{G.m.position.x=cw(G.to[0]);G.m.position.z=cw(G.to[1]);G.c=G.to.slice();
        var pc=cellOf(S.x,S.z),D=bfs(S.g,S.N,pc[0],pc[1]),here=D[G.c[0]+','+G.c[1]],opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(q){return !S.g[G.c[0]*2+1+q[0]][G.c[1]*2+1+q[1]]}).map(function(q){return [G.c[0]+q[0],G.c[1]+q[1]]});
        if(!opts.length){G.to=G.c.slice()}else if(here!=null&&here<=7){opts.sort(function(a,b){return (D[a[0]+','+a[1]]==null?99:D[a[0]+','+a[1]])-(D[b[0]+','+b[1]]==null?99:D[b[0]+','+b[1]])});G.to=opts[0]}
        else{var back=G.prev,fw=opts.filter(function(o){return !back||o[0]!==back[0]||o[1]!==back[1]});G.to=(fw.length?fw:opts)[Math.random()*(fw.length||opts.length)|0]}G.prev=G.c.slice()}
      G.m.position.y=1.3+Math.sin(S.t*3+G.home[0])*.12;G.m.lookAt(S.x,1.3,S.z);
      if(Math.hypot(G.m.position.x-S.x,G.m.position.z-S.z)<.8&&S.inv<=0){S.x=cw(S.s0[0]);S.z=cw(S.s0[1]);S.safe=[S.x,S.z];S.pen+=10;S.hits++;S.inv=2;sfx.play('hurt');C.shake(10);C.pop('Attrapé ! +10 s','#b8c8ff','46px');
        S.ghosts.forEach(function(o){var h=o.home;o.m.position.set(cw(h[0]),1.3,cw(h[1]));o.c=h.slice();o.to=h.slice();o.prev=null})}}
    function hurt(C,msg,col){if(S.inv>0)return;S.inv=1.4;S.pen+=5;S.hits++;sfx.play('hurt');C.shake(8);C.pop(msg+' +5 s',col||RED,'40px');S.x=S.safe[0];S.z=S.safe[1];S.vx=S.vz=0;S.y=0;S.vy=0}
    function mini(C){if(!S.mini)return;var mg=S.mini.getContext('2d'),M2=S.g.length,cs=170/M2,all=S.K.map==='all';mg.clearRect(0,0,170,170);mg.fillStyle='rgba(20,18,16,.78)';mg.fillRect(0,0,170,170);
      for(var i2=0;i2<M2;i2++)for(var j2=0;j2<M2;j2++){if(!all&&!S.seen[i2+','+j2])continue;var v=S.g[i2][j2];mg.fillStyle=v===2?'#f3a020':v?'#8a7a64':'#2a2420';mg.fillRect(i2*cs,j2*cs,cs+.5,cs+.5)}
      function dot(x,z,col,r){var gi=x/2,gj=z/2;if(!all&&!S.seen[Math.round(gi)+','+Math.round(gj)])return;mg.fillStyle=col;mg.beginPath();mg.arc(gi*cs+cs/2,gj*cs+cs/2,r,0,7);mg.fill()}
      dot(S.ex[0],S.ex[1],S.hasKey?'#3fe09a':'#e2361b',Math.max(3,cs*.9));if(S.key&&!S.hasKey)dot(cw(S.keyC[0]),cw(S.keyC[1]),'#f3c623',Math.max(3,cs*.8));
      S.levers.forEach(function(l){if(!l.on)dot(cw(l.c[0]),cw(l.c[1]),'#e2361b',Math.max(2.5,cs*.6))});S.tele.forEach(function(t){dot(cw(t.c[0]),cw(t.c[1]),'#'+('00000'+t.col.toString(16)).slice(-6),Math.max(2.5,cs*.6))});
      S.ghosts.forEach(function(G){dot(G.m.position.x,G.m.position.z,'#b8c8ff',Math.max(2.5,cs*.7))});
      mg.save();mg.translate(S.x/2*cs+cs/2,S.z/2*cs+cs/2);mg.rotate(-S.yaw);mg.fillStyle='#e2361b';mg.beginPath();mg.moveTo(0,-6);mg.lineTo(4,4);mg.lineTo(-4,4);mg.fill();mg.restore()}
    /* ---------- écran de choix des niveaux ---------- */
    function css(){if(document.getElementById('mz-css'))return;var st=document.createElement('style');st.id='mz-css';st.textContent='#maze-msg{max-width:620px!important}#v-maze .overlay h3{font-size:clamp(26px,4.5vw,44px)}.mz-sel{display:grid;gap:4px;margin:8px auto 2px;max-width:560px;text-align:left}.mz-w{display:grid;grid-template-columns:150px repeat(6,1fr);gap:4px;align-items:center}.mz-w>span{font:400 15px Anton,Impact,sans-serif;text-transform:uppercase;color:#f1ece2;border-left:6px solid var(--c);padding-left:7px;line-height:1.05}.mz-w>span small{display:block;font:600 10px "IBM Plex Mono",monospace;text-transform:none;color:#cfc7b8}.mz-lv{all:unset;cursor:pointer;background:#f1ece2;color:#141210;text-align:center;font:400 16px Anton,Impact,sans-serif;padding:4px 0 2px;border:2px solid #141210;line-height:1.1}.mz-lv i{display:block;font:700 11px "IBM Plex Mono",monospace;font-style:normal;color:#e2361b;letter-spacing:1px}.mz-lv:hover{background:#f3c623}.mz-lv[disabled]{opacity:.28;cursor:default;background:#5a554e}.mz-lv.cur{outline:3px solid #e2361b}#v-maze .ag-modes{display:none!important}.mz-modes{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:12px auto 0;max-width:620px}.mz-md{all:unset;cursor:pointer;background:#f1ece2;color:#141210;border:2px solid #141210;padding:6px 12px 5px;text-align:center;min-width:92px}.mz-md b{display:block;font:400 18px Anton,Impact,sans-serif;text-transform:uppercase;line-height:1}.mz-md small{display:block;font:600 10px "IBM Plex Mono",monospace;color:#5a554e;margin-top:2px}.mz-md:hover{background:#f3c623}.mz-md.on{background:#e2361b;color:#fff;border-color:#e2361b}.mz-md.on small{color:#ffe2d8}';document.head.appendChild(st)}
    function selector(){var p=prog(),h='<div class="mz-sel">';WORLDS.forEach(function(W,w){h+='<div class="mz-w" style="--c:'+W.col+'"><span>'+W.n+'<small>'+['carré','cercle','croix','losange','anneau','nuage'][w]+'</small></span>';for(var l=1;l<=LEVELS;l++){var id=idx(w,l),st=p.s[id]|0,ok=id<=p.u;h+='<button type="button" class="mz-lv'+(w===S.W&&l===S.L?' cur':'')+'" data-mz="'+w+','+l+'"'+(ok?'':' disabled')+'>'+(l)+'<i>'+(ok?'<b style=color:#e2361b>'+'★★★'.slice(0,st)+'</b><b style=color:#b8b0a2>'+'★★★'.slice(0,3-st)+'</b>':'—')+'</i></button>'}h+='</div>'});return h+'</div>'}
    var CUR=null;document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-mz]');if(!b||!CUR||b.disabled)return;e.preventDefault();var a=b.dataset.mz.split(',');S.W=+a[0];S.L=+a[1];var mn=S.mini;build(CUR);S.mini=mn;S.done=false;CUR.d.start(CUR);CUR.go()},true);
    function intro(C){css();CUR=C;var K=cfg(C),run=C.mode==='run';
      if(run){var p=prog(),W=WORLDS[S.W];C.over(W.n+' · '+S.L,W.d+(K.key?' Clé à trouver.':'')+(K.gh?' Fantômes.':'')+'<br>Étoiles : <b>'+totStars(p)+' / '+(WORLDS.length*LEVELS*3)+'</b> · ★ sortir · ★ moins de '+S.par+' s · ★ toutes les pièces'+modeBar(C)+selector(),'Jouer le niveau '+S.L);return}
      var best=C.best('t-'+C.mode),top=C.best('niv-'+C.mode)|0;C.over('Labyrinthe '+K.n.toLowerCase(),rules(K)+'<br>Record niveau 1 : <b>'+(best?best+' s':'—')+'</b>'+(C.mode!=='online'?' · meilleur niveau atteint : <b>'+(top||'—')+'</b>':'')+modeBar(C),'Entrer')}
    /* v9.4 : le choix Facile / Moyen / Difficile / Aventure / En ligne est dans l'écran du jeu, plus en haut de la page */
    function modeBar(C){var h='<div class="mz-modes">';(C.L.modes||[]).forEach(function(m){h+='<button type="button" class="mz-md'+(m[0]===C.mode?' on':'')+'" data-mzm="'+m[0]+'"><b>'+m[1]+'</b><small>'+m[2]+'</small></button>'});return h+'</div>'}
    document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-mzm]');if(!b)return;e.preventDefault();e.stopPropagation();var t=document.querySelector('#v-maze .ag-modes .mode[data-m="'+b.dataset.mzm+'"]');if(t)t.click()},true);
    function rules(K){var T=K.tr||{};return (K.key?'Trouve d\'abord la <b>clé dorée</b> : la porte reste rouge sans elle. ':'Trouve la <b>porte verte</b>. ')+(K.gh?'<b>Fantômes</b> : retour au départ et +10 s. ':'')+(T.spikes?'<b>Pics</b> qui sortent du sol : +5 s. ':'')+(K.ice?'Le sol <b>glisse</b>. ':'')+(T.pits?'<b>Lave</b> : saute avec Espace. ':'')+(T.fire?'<b>Jets de feu</b> : passe quand ils s\'éteignent. ':'')+(T.gates?'<b>Grilles</b> : trouve le levier rouge. ':'')+(T.belts?'<b>Tapis roulants</b>. ':'')+(T.tele?'<b>Téléporteurs</b> : même couleur, même sortie. ':'')+'Chaque pièce enlève 3 s.'}
    function finishLevel(C,sec){var p=prog(),id=idx(S.W,S.L),st=1+(sec<=S.par?1:0)+(S.got>=S.coins.length?1:0);p.s[id]=Math.max(p.s[id]|0,st);if(id+1>p.u&&id+1<WORLDS.length*LEVELS)p.u=id+1;saveProg(p);C.best('lvl',id+1);
      var last=S.W===WORLDS.length-1&&S.L===LEVELS,nW=S.L===LEVELS?S.W+1:S.W,nL=S.L===LEVELS?1:S.L+1;S.next=last?null:[nW,nL];if(st===3)C.win();
      var stars='<b style="color:#f3c623;font-size:26px;letter-spacing:4px">'+'★★★'.slice(0,st)+'</b><b style="color:#5a554e;font-size:26px;letter-spacing:4px">'+'★★★'.slice(0,3-st)+'</b>';
      C.over(last?'Aventure terminée !':'Niveau réussi !',stars+'<br>En <b>'+sec+' s</b> (à battre : '+S.par+' s) · pièces '+S.got+' / '+S.coins.length+(S.hits?' · '+S.hits+' piège'+(S.hits>1?'s':''):'')+(S.L===LEVELS&&!last?'<br><b>Nouveau monde débloqué : '+WORLDS[nW].n+' !</b>':'')+selector(),last?'Rejouer':(S.L===LEVELS?'Monde suivant':'Niveau suivant'))}
    PP.arcade({id:'maze',three:true,
      setup:function(C){ag.three(C,0x0c0a10);C.hud('');var p=prog(),u=Math.min(p.u,WORLDS.length*LEVELS-1);S={W:Math.floor(u/LEVELS),L:u%LEVELS+1,ql:1,inv:0,done:false,st:1,rest:0};C.cam.fov=62;C.cam.updateProjectionMatrix();build(C);
        var mn=document.createElement('canvas');mn.width=mn.height=170;mn.className='maze-mini';C.cv.parentNode.appendChild(mn);document.querySelectorAll('#v-maze .maze-mini').forEach(function(x){if(x!==mn)x.remove()});S.mini=mn;
        C.keysText('<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou flèches · <kbd>Maj</kbd> sprinter · <kbd>Espace</kbd> sauter · clique dans l\'image pour tourner avec la souris · <kbd>M</kbd> carte complète (+5 s) · trouve la sortie');
        intro(C)},
      start:function(C){if(S.done){var mn=S.mini;if(C.mode==='run'&&S.next){S.W=S.next[0];S.L=S.next[1]}if(S.qnext){S.ql++;S.qnext=false}S.inv=0;S.st=1;S.done=false;build(C);S.mini=mn}S.done=false},
      mouse:function(C,t){if(t==='down'&&C.running&&C.cv.requestPointerLock&&document.pointerLockElement!==C.cv&&matchMedia('(hover:hover)').matches)try{var r=C.cv.requestPointerLock();if(r&&r.catch)r.catch(function(){})}catch(e){}},
      key:function(C,k,d){if(!d||!C.running)return;if(k==='KeyM'&&S.hint<=0){S.hint=4;S.pen+=5;C.pop('Carte : +5 s',YEL,'40px')}if(k==='Space'&&S.y<=.001&&S.fall<=0){S.vy=5.2;sfx.play('ui')}},
      step:function(C,dt){S.t+=dt;if(S.inv>0)S.inv-=dt;if(S.hint>0)S.hint-=dt;var K=S.K,k=C.keys,f=(k.KeyW||k.KeyZ||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),s=(k.KeyD?1:0)-(k.KeyA||k.KeyQ?1:0),tr=(k.ArrowLeft?1:0)-(k.ArrowRight?1:0);S.yaw+=tr*2.2*dt;
        function free(x,z){var r=.45;for(var a=-1;a<=1;a+=2)for(var b=-1;b<=1;b+=2){var i=Math.round((x+a*r)/2),j=Math.round((z+b*r)/2);if(S.g[i]&&S.g[i][j])return false}return true}
        if(S.fall>0){S.fall-=dt;S.y-=dt*3;C.cam.position.set(S.x,1.5+S.y,S.z);if(S.fall<=0){S.y=0;hurt(C,'Dans la lave !','#ff8a1a')}return}
        var run=(k.ShiftLeft||k.ShiftRight)&&f>0&&S.st>.02&&!K.ice?1:(k.ShiftLeft||k.ShiftRight)&&f>0&&S.st>.02?.6:0;if(run){S.st=Math.max(0,S.st-dt*.28);S.rest=.8}else{if(S.rest>0)S.rest-=dt;else S.st=Math.min(1,S.st+dt*.22)}
        var fov=62+(run?8:0);if(Math.abs(C.cam.fov-fov)>.1){C.cam.fov+=(fov-C.cam.fov)*Math.min(1,dt*8);C.cam.updateProjectionMatrix()}
        var spd=4.2+run*3,tx=(-Math.sin(S.yaw)*f+Math.cos(S.yaw)*s),tz=(-Math.cos(S.yaw)*f-Math.sin(S.yaw)*s),tl=Math.hypot(tx,tz);if(tl>1){tx/=tl;tz/=tl}
        var acc=K.ice?2.2:30;S.vx+=(tx*spd-S.vx)*Math.min(1,acc*dt);S.vz+=(tz*spd-S.vz)*Math.min(1,acc*dt);
        /* tapis roulants */var cc=cellOf(S.x,S.z),onBelt=null;S.belts.forEach(function(b){b.t.offset.y-=dt*1.2;if(b.c[0]===cc[0]&&b.c[1]===cc[1]&&Math.abs(S.x-cw(b.c[0]))<1.5&&Math.abs(S.z-cw(b.c[1]))<1.5)onBelt=b});
        var px=S.vx*dt+(onBelt&&S.y<.05?onBelt.d[0]*2.6*dt:0),pz=S.vz*dt+(onBelt&&S.y<.05?onBelt.d[1]*2.6*dt:0);
        if(free(S.x+px,S.z))S.x+=px;else S.vx=0;if(free(S.x,S.z+pz))S.z+=pz;else S.vz=0;
        S.vy-=14*dt;S.y=Math.max(0,S.y+S.vy*dt);if(S.y<=0)S.vy=0;
        var mv=Math.hypot(S.vx,S.vz)>.5;C.cam.position.set(S.x,1.5+S.y+(mv&&S.y<=0?Math.sin(S.t*(run?13:9))*(run?.06:.04):0),S.z);C.cam.rotation.set(S.pitch,S.yaw,0,'YXZ');S.lamp.position.set(S.x,2.2,S.z);
        S.torches.forEach(function(q,i){q.scale.y=1+Math.sin(S.t*14+i)*.2});
        var ci=Math.round(S.x/2),cj=Math.round(S.z/2);for(var a2=-1;a2<=1;a2++)for(var b2=-1;b2<=1;b2++)S.seen[(ci+a2)+','+(cj+b2)]=1;
        /* pièges */
        var inCell=function(c,r){return Math.abs(S.x-cw(c[0]))<r&&Math.abs(S.z-cw(c[1]))<r},danger=false;
        S.traps.forEach(function(t){if(t.k==='spike'){var ph=(S.t+t.ph)%2.6,up=ph<1?Math.min(1,ph*6)*Math.min(1,(1-ph)*6):0;t.sp.position.y=-.7+up*.7;if(inCell(t.c,1.5))danger=true;if(up>.6&&inCell(t.c,1.4)&&S.y<.35)hurt(C,K.th===1?'Ronces !':K.th===2?'Stalagmites !':'Pics !')}
          else if(t.k==='fire'){var p2=(S.t+t.ph)%3.2,on=p2<1.3,warm=p2>2.8;t.fl.forEach(function(m,i){m.visible=on||warm;m.scale.set(1,on?1:.25,1);m.material.opacity=on?.85:.4});t.L.intensity=on?3:0;if(inCell(t.c,1.6))danger=true;if(on&&inCell(t.c,1.3))hurt(C,'Brûlé !','#ff8a1a')}});
        S.pits.forEach(function(pt){pt.m.material.color.setHSL(.04+Math.sin(S.t*3)*.015,1,.5);if(inCell(pt.c,1.6))danger=true;if(S.y<=0&&Math.hypot(S.x-cw(pt.c[0]),S.z-cw(pt.c[1]))<1.0&&S.inv<=0){S.fall=.45;sfx.play('lose')}});
        if(!danger&&S.y<=0&&!onBelt){var sc0=cellOf(S.x,S.z);if(Math.hypot(S.x-cw(sc0[0]),S.z-cw(sc0[1]))<1.2)S.safe=[cw(sc0[0]),cw(sc0[1])]}
        S.levers.forEach(function(l){if(l.on)return;if(Math.hypot(S.x-cw(l.c[0]),S.z-cw(l.c[1]))<1){l.on=true;l.knob.material.color.setHex(0x3fe09a);l.knob.material.emissive.setHex(0x0a4020);S.g[l.gate.w[0]][l.gate.w[1]]=0;l.gate.open=true;sfx.play('win');C.pop('Grille ouverte !',GRN,'38px')}if(l.on)l.h.rotation.z=-.6});
        S.gates.forEach(function(gt){if(gt.open&&gt.y<3.2){gt.y=Math.min(3.2,gt.y+dt*2.4);gt.m.position.y=gt.y}});
        S.tele.forEach(function(t,i){t.m.rotation.y+=dt*1.6;if(S.tpLock===i){if(Math.hypot(S.x-cw(t.c[0]),S.z-cw(t.c[1]))>1.3)S.tpLock=-1;return}if(S.tpLock<0&&Math.hypot(S.x-cw(t.c[0]),S.z-cw(t.c[1]))<.8){var o=S.tele[t.to];S.x=cw(o.c[0]);S.z=cw(o.c[1]);S.tpLock=t.to;S.vx=S.vz=0;sfx.play('pickup');C.pop('Téléporté !','#d0b8ff','34px')}});
        if(S.hint>0){var sv=S.K.map;S.K.map='all';mini(C);S.K.map=sv}else mini(C);
        S.coins.forEach(function(c){if(c.pk>0){c.pk-=dt;var e=1-Math.max(0,c.pk)/.45;c.m.rotation.y+=dt*22;c.m.position.y=1.1+e*1.2;var sz=Math.max(.01,1-e*e);c.m.scale.set(sz,sz,sz);if(c.pk<=0)c.m.visible=false;return}if(c.got)return;
          c.m.rotation.y+=dt*2.4;c.m.position.y=1.1+Math.sin(S.t*2.2+c.ph)*.12;c.m.userData.halo.material.opacity=.7+Math.sin(S.t*4+c.ph)*.3;
          if(Math.hypot(c.x-S.x,c.z-S.z)<.75&&S.y<1.2){c.got=true;c.pk=.45;S.got++;sfx.play('pickup');C.pop('−3 s',YEL,'44px')}});
        if(S.key&&!S.hasKey){S.key.rotation.y+=dt*2.5;S.key.position.y=1.2+Math.sin(S.t*3)*.1;if(Math.hypot(cw(S.keyC[0])-S.x,cw(S.keyC[1])-S.z)<.8){S.hasKey=true;S.key.visible=false;S.kl.intensity=0;S.door.material.color.setHex(0x3fe09a);S.dl.color.setHex(0x3fe09a);sfx.play('win');C.pop('CLÉ ! La porte est ouverte',YEL,'40px')}}
        S.ghosts.forEach(function(G){ghostStep(C,G,dt)});
        S.door.rotation.y+=dt;var tt=Math.max(0,S.t+S.pen-S.got*3),near=Math.hypot(S.ex[0]-S.x,S.ex[1]-S.z)<1;
        if(near&&!S.hasKey){if(!S.lockT||S.t-S.lockT>2){S.lockT=S.t;sfx.play('lose');C.pop('Fermé : trouve la clé !',RED,'40px')}}
        if(near&&S.hasKey){C.stop();S.done=true;if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock();var sec=Math.round(tt);sfx.play('win');
          if(C.mode==='run')finishLevel(C,sec);
          else if(C.mode==='online'){var nb=C.best('t-'+C.mode,sec,true);C.win();C.over('Sorti !','En <b>'+sec+' s</b> ('+S.got+' pièce'+(S.got>1?'s':'')+')'+(nb?' · nouveau record !':''),'Nouveau labyrinthe')}
          else{var nb2=S.ql===1?C.best('t-'+C.mode,sec,true):false,top=C.best('niv-'+C.mode)|0;if(S.ql>top)C.best('niv-'+C.mode,S.ql);C.win();S.qnext=true;css();CUR=C;
            C.over('Niveau '+S.ql+' réussi !','En <b>'+sec+' s</b> · pièces '+S.got+' / '+S.coins.length+(nb2?' · nouveau record !':'')+'<br>Le niveau '+(S.ql+1)+' est un nouveau labyrinthe, plus grand, avec plus de pièges.'+modeBar(C),'Niveau '+(S.ql+1))}return}
        C.hud('<span>'+S.K.n+'</span><span>Temps <b>'+Math.round(tt)+' s</b>'+(C.mode==='run'?' / '+S.par:'')+'</span>'+(S.K.key?'<span>Clé <b>'+(S.hasKey?'✓':'à trouver')+'</b></span>':'')+'<span>Pièces <b>'+S.got+' / '+S.coins.length+'</b></span><span>Sprint <i style="display:inline-block;vertical-align:middle;width:60px;height:8px;border:1px solid currentColor;margin-left:4px"><i style="display:block;height:100%;width:'+Math.round(S.st*100)+'%;background:'+(S.st<.25?'#e2361b':'#3fe09a')+'"></i></i></span>'+(S.levers.length?'<span>Leviers <b>'+S.levers.filter(function(l){return l.on}).length+' / '+S.levers.length+'</b></span>':''))},
      draw:function(C){C.R.render(C.scene,C.cam)},close:function(){if(S&&S.mini){S.mini.remove();S.mini=null}}});
    PP._maze=function(){return S};
    document.addEventListener('mousemove',function(e){if(PP.cur()==='maze'&&S&&document.pointerLockElement===document.getElementById('maze-cv')){var s=.0025*(PP.settings?PP.settings.sens/100:1);S.yaw-=e.movementX*s;S.pitch=Math.max(-.8,Math.min(.8,S.pitch-e.movementY*s))}});
  })();

  /* Basket 3D : refait en monde ouvert dans basket3d.js */

  /* Dessine et devine : refait dans dessine.js */

  /* Billard : refait dans billard.js */
})();

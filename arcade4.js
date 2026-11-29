/* Pixel Pause — jeux arcade, lot 4 : Labyrinthe 3D, Basket 3D, Dessine et devine, Billard */
(function(){
  'use strict';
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
      DIFF={easy:{n:'Facile',N:8,loop:.14,key:false,gh:0,map:'all',coins:5,fog:30,light:.95,th:0,shape:'carre',tr:{}},
        mid:{n:'Moyen',N:12,loop:.07,key:true,gh:0,map:'seen',coins:8,fog:24,light:.75,th:0,shape:'carre',tr:{spikes:3}},
        hard:{n:'Difficile',N:16,loop:.04,key:true,gh:2,map:'seen',coins:10,fog:15,light:.5,th:0,shape:'carre',tr:{spikes:5,fire:3}}},
      WORLDS=[
        {n:'Les Catacombes',d:'Pierre, torches et fantômes. Le monde pour apprendre.',shape:'carre',col:'#7a6a58'},
        {n:'La Forêt',d:'Un labyrinthe de haies en cercle, à ciel ouvert. Attention aux ronces qui sortent du sol.',shape:'cercle',col:'#4f8f3a'},
        {n:'Les Glaces',d:'En croix, et le sol glisse ! Freine à temps et évite les stalagmites.',shape:'croix',col:'#8fc8e8'},
        {n:'Le Temple du feu',d:'En losange. Saute par-dessus la lave (Espace) et passe entre les jets de feu.',shape:'losange',col:'#e2361b'},
        {n:'L\'Usine',d:'En anneau. Actionne les leviers pour lever les grilles, et gare aux tapis roulants.',shape:'anneau',col:'#8a8f99'},
        {n:'Le Néant',d:'Formes étranges, téléporteurs et fantômes dans le noir. Le dernier monde.',shape:'nuage',col:'#a46cf0'}];
    function advCfg(w,l){var W=WORLDS[w],base={0:6,1:8,2:8,3:7,4:8,5:9}[w],K={n:W.n+' · '+(l),N:base+l*2,loop:Math.max(.03,.13-l*.015),key:l>=2,gh:0,map:l>=3?'seen':'all',coins:4+l,fog:Math.max(14,30-l*2.5),light:Math.max(.5,1-l*.07),th:w,shape:W.shape,tr:{}};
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
    function cfg(C){return C.mode==='run'?advCfg(S.W||0,S.L||1):DIFF[C.mode]||DIFF.easy}
    function dispose(sc){sc.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){if(m.map)m.map.dispose();m.dispose()})}})}
    function cw(c){return c*4+2}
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
      for(var q=0;q<K.coins;q++){var cc=pickFar(D,2,mx,used);used[cc.join(',')]=1;var co=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.06,16),new THREE.MeshLambertMaterial({color:0xf3c623,emissive:0x6a4a00}));co.rotation.x=Math.PI/2;co.position.set(cw(cc[0]),1.1,cw(cc[1]));sc.add(co);S.coins.push({m:co,x:cw(cc[0]),z:cw(cc[1]),got:false})}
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
    function css(){if(document.getElementById('mz-css'))return;var st=document.createElement('style');st.id='mz-css';st.textContent='#maze-msg{max-width:620px!important}#v-maze .overlay h3{font-size:clamp(26px,4.5vw,44px)}.mz-sel{display:grid;gap:4px;margin:8px auto 2px;max-width:560px;text-align:left}.mz-w{display:grid;grid-template-columns:150px repeat(6,1fr);gap:4px;align-items:center}.mz-w>span{font:400 15px Anton,Impact,sans-serif;text-transform:uppercase;color:#f1ece2;border-left:6px solid var(--c);padding-left:7px;line-height:1.05}.mz-w>span small{display:block;font:600 10px "IBM Plex Mono",monospace;text-transform:none;color:#cfc7b8}.mz-lv{all:unset;cursor:pointer;background:#f1ece2;color:#141210;text-align:center;font:400 16px Anton,Impact,sans-serif;padding:4px 0 2px;border:2px solid #141210;line-height:1.1}.mz-lv i{display:block;font:700 11px "IBM Plex Mono",monospace;font-style:normal;color:#e2361b;letter-spacing:1px}.mz-lv:hover{background:#f3c623}.mz-lv[disabled]{opacity:.28;cursor:default;background:#5a554e}.mz-lv.cur{outline:3px solid #e2361b}';document.head.appendChild(st)}
    function selector(){var p=prog(),h='<div class="mz-sel">';WORLDS.forEach(function(W,w){h+='<div class="mz-w" style="--c:'+W.col+'"><span>'+W.n+'<small>'+['carré','cercle','croix','losange','anneau','nuage'][w]+'</small></span>';for(var l=1;l<=LEVELS;l++){var id=idx(w,l),st=p.s[id]|0,ok=id<=p.u;h+='<button type="button" class="mz-lv'+(w===S.W&&l===S.L?' cur':'')+'" data-mz="'+w+','+l+'"'+(ok?'':' disabled')+'>'+(l)+'<i>'+(ok?'<b style=color:#e2361b>'+'★★★'.slice(0,st)+'</b><b style=color:#b8b0a2>'+'★★★'.slice(0,3-st)+'</b>':'—')+'</i></button>'}h+='</div>'});return h+'</div>'}
    var CUR=null;document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-mz]');if(!b||!CUR||b.disabled)return;e.preventDefault();var a=b.dataset.mz.split(',');S.W=+a[0];S.L=+a[1];var mn=S.mini;build(CUR);S.mini=mn;S.done=false;CUR.d.start(CUR);CUR.go()},true);
    function intro(C){css();CUR=C;var K=cfg(C),run=C.mode==='run';
      if(run){var p=prog(),W=WORLDS[S.W];C.over(W.n+' · '+S.L,W.d+(K.key?' Clé à trouver.':'')+(K.gh?' Fantômes.':'')+'<br>Étoiles : <b>'+totStars(p)+' / '+(WORLDS.length*LEVELS*3)+'</b> · ★ sortir · ★ moins de '+S.par+' s · ★ toutes les pièces'+selector(),'Jouer le niveau '+S.L);return}
      var best=C.best('t-'+C.mode);C.over('Labyrinthe '+K.n.toLowerCase(),rules(K)+'<br>Record : <b>'+(best?best+' s':'—')+'</b>','Entrer')}
    function rules(K){var T=K.tr||{};return (K.key?'Trouve d\'abord la <b>clé dorée</b> : la porte reste rouge sans elle. ':'Trouve la <b>porte verte</b>. ')+(K.gh?'<b>Fantômes</b> : retour au départ et +10 s. ':'')+(T.spikes?'<b>Pics</b> qui sortent du sol : +5 s. ':'')+(K.ice?'Le sol <b>glisse</b>. ':'')+(T.pits?'<b>Lave</b> : saute avec Espace. ':'')+(T.fire?'<b>Jets de feu</b> : passe quand ils s\'éteignent. ':'')+(T.gates?'<b>Grilles</b> : trouve le levier rouge. ':'')+(T.belts?'<b>Tapis roulants</b>. ':'')+(T.tele?'<b>Téléporteurs</b> : même couleur, même sortie. ':'')+'Chaque pièce enlève 3 s.'}
    function finishLevel(C,sec){var p=prog(),id=idx(S.W,S.L),st=1+(sec<=S.par?1:0)+(S.got>=S.coins.length?1:0);p.s[id]=Math.max(p.s[id]|0,st);if(id+1>p.u&&id+1<WORLDS.length*LEVELS)p.u=id+1;saveProg(p);C.best('lvl',id+1);
      var last=S.W===WORLDS.length-1&&S.L===LEVELS,nW=S.L===LEVELS?S.W+1:S.W,nL=S.L===LEVELS?1:S.L+1;S.next=last?null:[nW,nL];if(st===3)C.win();
      var stars='<b style="color:#f3c623;font-size:26px;letter-spacing:4px">'+'★★★'.slice(0,st)+'</b><b style="color:#5a554e;font-size:26px;letter-spacing:4px">'+'★★★'.slice(0,3-st)+'</b>';
      C.over(last?'Aventure terminée !':'Niveau réussi !',stars+'<br>En <b>'+sec+' s</b> (à battre : '+S.par+' s) · pièces '+S.got+' / '+S.coins.length+(S.hits?' · '+S.hits+' piège'+(S.hits>1?'s':''):'')+(S.L===LEVELS&&!last?'<br><b>Nouveau monde débloqué : '+WORLDS[nW].n+' !</b>':'')+selector(),last?'Rejouer':(S.L===LEVELS?'Monde suivant':'Niveau suivant'))}
    PP.arcade({id:'maze',three:true,
      setup:function(C){ag.three(C,0x0c0a10);C.hud('');var p=prog(),u=Math.min(p.u,WORLDS.length*LEVELS-1);S={W:Math.floor(u/LEVELS),L:u%LEVELS+1,inv:0,done:false};build(C);
        var mn=document.createElement('canvas');mn.width=mn.height=170;mn.className='maze-mini';C.cv.parentNode.appendChild(mn);document.querySelectorAll('#v-maze .maze-mini').forEach(function(x){if(x!==mn)x.remove()});S.mini=mn;
        C.keysText('<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou flèches · <kbd>Espace</kbd> sauter · clique dans l\'image pour tourner avec la souris · <kbd>M</kbd> grande carte (+5 s) · trouve la sortie');
        intro(C)},
      start:function(C){if(S.done){var mn=S.mini;if(C.mode==='run'&&S.next){S.W=S.next[0];S.L=S.next[1]}S.inv=0;S.done=false;build(C);S.mini=mn}S.done=false},
      mouse:function(C,t){if(t==='down'&&C.running&&C.cv.requestPointerLock&&document.pointerLockElement!==C.cv&&matchMedia('(hover:hover)').matches)try{var r=C.cv.requestPointerLock();if(r&&r.catch)r.catch(function(){})}catch(e){}},
      key:function(C,k,d){if(!d||!C.running)return;if(k==='KeyM'&&S.K.map!=='all'){S.hint=4;S.pen+=5;C.pop('Carte : +5 s',YEL,'40px')}if(k==='Space'&&S.y<=.001&&S.fall<=0){S.vy=5.2;sfx.play('ui')}},
      step:function(C,dt){S.t+=dt;if(S.inv>0)S.inv-=dt;if(S.hint>0)S.hint-=dt;var K=S.K,k=C.keys,f=(k.KeyW||k.KeyZ||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),s=(k.KeyD?1:0)-(k.KeyA||k.KeyQ?1:0),tr=(k.ArrowLeft?1:0)-(k.ArrowRight?1:0);S.yaw+=tr*2.2*dt;
        function free(x,z){var r=.45;for(var a=-1;a<=1;a+=2)for(var b=-1;b<=1;b+=2){var i=Math.round((x+a*r)/2),j=Math.round((z+b*r)/2);if(S.g[i]&&S.g[i][j])return false}return true}
        if(S.fall>0){S.fall-=dt;S.y-=dt*3;C.cam.position.set(S.x,1.5+S.y,S.z);if(S.fall<=0){S.y=0;hurt(C,'Dans la lave !','#ff8a1a')}return}
        var spd=4.2,tx=(-Math.sin(S.yaw)*f+Math.cos(S.yaw)*s),tz=(-Math.cos(S.yaw)*f-Math.sin(S.yaw)*s),tl=Math.hypot(tx,tz);if(tl>1){tx/=tl;tz/=tl}
        var acc=K.ice?2.2:30;S.vx+=(tx*spd-S.vx)*Math.min(1,acc*dt);S.vz+=(tz*spd-S.vz)*Math.min(1,acc*dt);
        /* tapis roulants */var cc=cellOf(S.x,S.z),onBelt=null;S.belts.forEach(function(b){b.t.offset.y-=dt*1.2;if(b.c[0]===cc[0]&&b.c[1]===cc[1]&&Math.abs(S.x-cw(b.c[0]))<1.5&&Math.abs(S.z-cw(b.c[1]))<1.5)onBelt=b});
        var px=S.vx*dt+(onBelt&&S.y<.05?onBelt.d[0]*2.6*dt:0),pz=S.vz*dt+(onBelt&&S.y<.05?onBelt.d[1]*2.6*dt:0);
        if(free(S.x+px,S.z))S.x+=px;else S.vx=0;if(free(S.x,S.z+pz))S.z+=pz;else S.vz=0;
        S.vy-=14*dt;S.y=Math.max(0,S.y+S.vy*dt);if(S.y<=0)S.vy=0;
        var mv=Math.hypot(S.vx,S.vz)>.5;C.cam.position.set(S.x,1.5+S.y+(mv&&S.y<=0?Math.sin(S.t*9)*.04:0),S.z);C.cam.rotation.set(S.pitch,S.yaw,0,'YXZ');S.lamp.position.set(S.x,2.2,S.z);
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
        S.coins.forEach(function(c){c.m.rotation.z+=dt*3;if(!c.got&&Math.hypot(c.x-S.x,c.z-S.z)<.7){c.got=true;c.m.visible=false;S.got++;sfx.play('pickup');C.pop('−3 s',YEL,'44px')}});
        if(S.key&&!S.hasKey){S.key.rotation.y+=dt*2.5;S.key.position.y=1.2+Math.sin(S.t*3)*.1;if(Math.hypot(cw(S.keyC[0])-S.x,cw(S.keyC[1])-S.z)<.8){S.hasKey=true;S.key.visible=false;S.kl.intensity=0;S.door.material.color.setHex(0x3fe09a);S.dl.color.setHex(0x3fe09a);sfx.play('win');C.pop('CLÉ ! La porte est ouverte',YEL,'40px')}}
        S.ghosts.forEach(function(G){ghostStep(C,G,dt)});
        S.door.rotation.y+=dt;var tt=Math.max(0,S.t+S.pen-S.got*3),near=Math.hypot(S.ex[0]-S.x,S.ex[1]-S.z)<1;
        if(near&&!S.hasKey){if(!S.lockT||S.t-S.lockT>2){S.lockT=S.t;sfx.play('lose');C.pop('Fermé : trouve la clé !',RED,'40px')}}
        if(near&&S.hasKey){C.stop();S.done=true;if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock();var sec=Math.round(tt);sfx.play('win');
          if(C.mode==='run')finishLevel(C,sec);
          else{var nb=C.best('t-'+C.mode,sec,true);C.win();C.over('Sorti !','En <b>'+sec+' s</b> ('+S.got+' pièce'+(S.got>1?'s':'')+')'+(nb?' · nouveau record !':''),'Nouveau labyrinthe')}return}
        C.hud('<span>'+S.K.n+'</span><span>Temps <b>'+Math.round(tt)+' s</b>'+(C.mode==='run'?' / '+S.par:'')+'</span>'+(S.K.key?'<span>Clé <b>'+(S.hasKey?'✓':'à trouver')+'</b></span>':'')+'<span>Pièces <b>'+S.got+' / '+S.coins.length+'</b></span>'+(S.levers.length?'<span>Leviers <b>'+S.levers.filter(function(l){return l.on}).length+' / '+S.levers.length+'</b></span>':''))},
      draw:function(C){C.R.render(C.scene,C.cam)},close:function(){if(S&&S.mini){S.mini.remove();S.mini=null}}});
    PP._maze=function(){return S};
    document.addEventListener('mousemove',function(e){if(PP.cur()==='maze'&&S&&document.pointerLockElement===document.getElementById('maze-cv')){var s=.0025*(PP.settings?PP.settings.sens/100:1);S.yaw-=e.movementX*s;S.pitch=Math.max(-.8,Math.min(.8,S.pitch-e.movementY*s))}});
  })();

  /* ================= BASKET 3D : on se déplace, on dribble, on saute pour tirer ================= */
  (function(){
    var S,HZ=-7,RIM=.23,BR=.12,TURN=60;
    function cvT(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);return t}
    function hoopPos(){return new THREE.Vector3(S.hx,3.05,HZ)}
    PP.arcade({id:'hoops',three:true,
      setup:function(C){ag.three(C);clearScene(C);var sc=C.scene;sc.background=new THREE.Color(0x1a1f28);sc.add(new THREE.HemisphereLight(0xfff4e6,0x50505a,1.05));C.cam.fov=64;C.cam.updateProjectionMatrix();
        var sl=new THREE.DirectionalLight(0xffffff,.8);sl.position.set(4,12,6);sl.castShadow=true;sl.shadow.mapSize.set(1024,1024);var sc2=sl.shadow.camera;sc2.left=sc2.bottom=-12;sc2.right=sc2.top=12;sc.add(sl);
        for(var li=-1;li<=1;li++){var pl=new THREE.PointLight(0xfff0d8,1.1,20,1.3);pl.position.set(li*5,7,-2);sc.add(pl)}
        /* parquet avec les lignes du terrain */
        var floorT=cvT(1024,1024,function(g,w,h){for(var i=0;i<32;i++){g.fillStyle=['#c98d4f','#bf8446','#d29757','#c48a4c'][i%4];g.fillRect(i*32,0,32,h)}g.fillStyle='rgba(0,0,0,.05)';for(var y=0;y<h;y+=96)g.fillRect(0,y,w,2);
          var cx=w/2,cy=h*.15,s=w/16;g.strokeStyle='#fff';g.lineWidth=6;g.fillStyle='rgba(226,54,27,.55)';g.fillRect(cx-2.45*s,cy,4.9*s,5.8*s);g.strokeRect(cx-2.45*s,cy,4.9*s,5.8*s);g.beginPath();g.arc(cx,cy+5.8*s,1.8*s,0,Math.PI*2);g.stroke();
          g.beginPath();g.arc(cx,cy+1.2*s,6.75*s,.15,Math.PI-.15);g.stroke();g.beginPath();g.moveTo(cx-6.6*s,cy);g.lineTo(cx-6.6*s,cy+2.2*s);g.moveTo(cx+6.6*s,cy);g.lineTo(cx+6.6*s,cy+2.2*s);g.stroke();g.strokeRect(10,cy,w-20,h-cy-10);
          g.font='700 90px Anton, Impact';g.fillStyle='rgba(20,18,16,.25)';g.textAlign='center';g.fillText('PIXEL PAUSE',cx,h*.82)});
        var fl=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.MeshLambertMaterial({map:floorT}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,HZ+.4+8-1.6*0-0.2);fl.position.z=HZ-2.4+8;fl.receiveShadow=true;sc.add(fl);
        var wall=new THREE.Mesh(new THREE.PlaneGeometry(24,10),lam(0x5d6f92));wall.position.set(0,5,HZ-2);sc.add(wall);var ban=new THREE.Mesh(new THREE.PlaneGeometry(8,1),new THREE.MeshBasicMaterial({map:cvT(512,64,function(g,w,h){g.fillStyle='#e2361b';g.fillRect(0,0,w,h);g.font='400 44px Anton, Impact';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText('PIXEL PAUSE · BASKET',w/2,h/2+2)})}));ban.position.set(0,7.6,HZ-1.95);sc.add(ban);
        /* tableau d'affichage */
        S={sb:document.createElement('canvas')};S.sb.width=256;S.sb.height=96;S.sbT=new THREE.CanvasTexture(S.sb);var sbm=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1),new THREE.MeshBasicMaterial({map:S.sbT}));sbm.position.set(4.6,5.4,HZ-1.9);sc.add(sbm);
        /* public dans les tribunes (il saute quand tu marques) */
        S.crowd=[];var shirt=[0xe2361b,0x3fa9ff,0xf3c623,0x3fe09a,0xf1ece2,0xb072e0];for(var side=-1;side<=1;side+=2)for(var r=0;r<3;r++)for(var k=0;k<14;k++){var grp=new THREE.Group(),bd=new THREE.Mesh(new THREE.BoxGeometry(.35,.5,.25),lam(shirt[(k+r)%6]));bd.position.y=.25;grp.add(bd);var hd=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),lam([0xf1c7a0,0x9a6438,0x5a3a22][(k*7+r)%3]));hd.position.y=.62;grp.add(hd);grp.position.set(side*(7.2+r*.7),.4+r*.55,HZ+1+k*.75);grp.rotation.y=-side*Math.PI/2;sc.add(grp);S.crowd.push({g:grp,ph:Math.random()*6,y:grp.position.y});var st=new THREE.Mesh(new THREE.BoxGeometry(.6,.4+r*.55,.75),lam(0x2a2a34));st.position.set(side*(7.2+r*.7),(.4+r*.55)/2,HZ+1+k*.75);sc.add(st)}
        /* panier (peut bouger) */
        S.hx=0;S.hoop=new THREE.Group();sc.add(S.hoop);var bb=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.05,.05),lam(0xffffff,{transparent:true,opacity:.92}));bb.position.set(0,3.4,-.35);S.hoop.add(bb);var sq=new THREE.Mesh(new THREE.PlaneGeometry(.6,.45),new THREE.MeshBasicMaterial({color:0xe2361b,wireframe:true}));sq.position.set(0,3.25,-.32);S.hoop.add(sq);
        var arm=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.9),lam(0x333333));arm.position.set(0,3.4,-.8);S.hoop.add(arm);var pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,3.5,10),lam(0x333333));pole.position.set(0,1.75,-1.25);S.hoop.add(pole);var base=new THREE.Mesh(new THREE.BoxGeometry(.8,.3,.8),lam(0x2a2a2a));base.position.set(0,.15,-1.25);S.hoop.add(base);
        var rim=new THREE.Mesh(new THREE.TorusGeometry(RIM,.018,8,24),lam(0xe2361b));rim.rotation.x=Math.PI/2;rim.position.set(0,3.05,0);S.hoop.add(rim);S.net=new THREE.Mesh(new THREE.CylinderGeometry(RIM,RIM*.6,.42,12,3,true),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true}));S.net.position.set(0,2.84,0);S.hoop.add(S.net);S.hoop.position.z=HZ;
        var bt=cvT(128,128,function(g){g.fillStyle='#e06a1a';g.fillRect(0,0,128,128);g.strokeStyle='#2a1408';g.lineWidth=4;g.beginPath();g.moveTo(0,64);g.lineTo(128,64);g.moveTo(64,0);g.lineTo(64,128);g.stroke();g.beginPath();g.arc(0,64,50,-1.2,1.2);g.stroke();g.beginPath();g.arc(128,64,50,1.9,4.4);g.stroke()});
        S.ball=new THREE.Mesh(new THREE.SphereGeometry(BR,20,14),new THREE.MeshLambertMaterial({map:bt}));S.ball.castShadow=true;sc.add(S.ball);
        /* mains du joueur */
        S.hands=new THREE.Group();[-1,1].forEach(function(s){var h=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),lam(0xd9a77c));h.scale.set(1,.8,1.3);h.position.set(s*.16,0,0);S.hands.add(h);var arm2=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.5,8),lam(0x3fa9ff));arm2.rotation.x=Math.PI/2.4;arm2.position.set(s*.18,-.12,.24);S.hands.add(arm2)});sc.add(S.hands);
        S.hands.visible=false;S.side=1;S.sideX=1;
        /* ton perso, vu de dos : il dribble, change de main, saute pour tirer */
        if(PP.perso&&PP.perso.build){S.me=PP.perso.build(PP.perso.get());S.me.scale.setScalar(.82);S.me.traverse(function(o){if(o.isMesh)o.castShadow=true});sc.add(S.me);S.P=S.me.userData.parts}
        S.px=0;S.pz=HZ+6;S.cur=0;S.pts=[0,0];S.score=0;S.time=TURN;S.phase='hold';S.pw=0;S.jump=0;S.dr=0;S.streak=0;S.made=0;S.camY=1.7;S.mx=0;S.my=0;S.hold=null;
        C.keysText('<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou flèches : te déplacer librement en dribblant · <kbd>Maj</kbd> sprint · <kbd>E</kbd> changement de main · <kbd>R</kbd> entre les jambes · <kbd>F</kbd> dans le dos · maintiens clic ou <kbd>Espace</kbd> et relâche dans la zone verte pour tirer · après un tir, cours chercher le rebond');
        C.over('Basket 3D',(C.mode==='duel'?'Chacun '+TURN+' secondes, le meilleur score gagne.':TURN+' secondes pour marquer un max.')+' Déplace-toi sur le terrain : derrière la ligne courbe, c\'est 3 points. Après 30 s, le panier se met à bouger !<br>Record : <b>'+C.best('pts')+'</b>','Coup d\'envoi')},
      start:function(C){if(S.made||S.time<TURN){this.setup(C);C.hide()}},
      mouse:function(C,t,x,y){S.mx=x/960-.5;S.my=y/540-.5;if(!C.running)return;if(t==='down'&&S.phase==='hold'){S.phase='charge';S.pw=0;S.dir=1}if(t==='up'&&S.phase==='charge')shoot(C)},
      key:function(C,k,d){if(!C.running)return;if(d&&S.phase==='hold'&&!S.mv&&S.jump<=0){var MV={KeyE:['x',.34],KeyR:['j',.4],KeyF:['d',.48]}[k];if(MV){S.mv={k:MV[0],t:0,dur:MV[1]};sfx.play('tick');return}}if(k!=='Space')return;if(d&&S.phase==='hold'){S.phase='charge';S.pw=0;S.dir=1}else if(!d&&S.phase==='charge')shoot(C)},
      step:function(C,dt){var k=C.keys,H=hoopPos();S.time-=dt;
        /* panier mobile après 30 s */
        var el=TURN-S.time;S.hx=el>30?Math.sin((el-30)*.9)*1.6:0;S.hoop.position.x=S.hx;H=hoopPos();
        /* v120 : déplacement libre avec inertie. Les touches suivent l'écran (la caméra tourne doucement vers le panier) :
           on court dans tous les sens en gardant le panier en face, au lieu de tourner en rond autour et de rester coincé. */
        var toHx=H.x-S.px,toHz=H.z-S.pz,dist=Math.hypot(toHx,toHz)||.001,fx=toHx/dist,fz=toHz/dist;
        var wantY=Math.atan2(toHx,toHz);if(S.cy==null)S.cy=wantY;var dY=wantY-S.cy;dY=Math.atan2(Math.sin(dY),Math.cos(dY));S.cy+=dY*Math.min(1,dt*2.4);
        var cfx=Math.sin(S.cy),cfz=Math.cos(S.cy),mvF=((k.KeyW||k.KeyZ||k.ArrowUp)?1:0)-((k.KeyS||k.ArrowDown)?1:0),mvS=((k.KeyD||k.ArrowRight)?1:0)-((k.KeyA||k.KeyQ||k.ArrowLeft)?1:0);
        var ix=cfx*mvF-cfz*mvS,iz=cfz*mvF+cfx*mvS,il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il}
        var sprint=(k.ShiftLeft||k.ShiftRight)&&S.phase==='hold',vmax=S.phase==='charge'?1.3:sprint?6.2:4.6;
        if(S.vx==null){S.vx=0;S.vz=0;S.wp=0}
        if(S.jump<=0){var kk=Math.min(1,dt*(il?9:7));S.vx+=(ix*vmax-S.vx)*kk;S.vz+=(iz*vmax-S.vz)*kk}
        S.px+=S.vx*dt;S.pz+=S.vz*dt;
        if(S.px<-6.8||S.px>6.8){S.px=Math.max(-6.8,Math.min(6.8,S.px));S.vx=0}if(S.pz<HZ+.9||S.pz>HZ+11){S.pz=Math.max(HZ+.9,Math.min(HZ+11,S.pz));S.vz=0}
        var spd=Math.hypot(S.vx,S.vz),moving=spd>.35;S.wp+=spd*dt*2.4;
        var dribbling=S.phase==='hold';if(dribbling)S.dr+=dt*(6.5+spd*1.4+(sprint?2:0));
        if(S.mv){S.mv.t+=dt;if(S.mv.t>=S.mv.dur){if(S.mv.k==='x'||S.mv.k==='j'||S.mv.k==='d')S.side=-S.side;S.mv=null}}
        dist=Math.hypot(H.x-S.px,H.z-S.pz);
        if(S.phase==='charge'){S.pw+=S.dir*dt*1.15;if(S.pw>1){S.pw=1;S.dir=-1}if(S.pw<0){S.pw=0;S.dir=1}}
        S.sweet=Math.min(.92,.32+dist*.075);
        /* saut au moment du tir */
        if(S.jump>0){S.jump-=dt}var jy=S.jump>0?Math.sin((1-S.jump/.7)*Math.PI)*.55:0;
        var eye=S.me?new THREE.Vector3(S.px-cfx*3.3-cfz*.55,2.55+jy*.5,S.pz-cfz*3.3+cfx*.55):new THREE.Vector3(S.px,1.7+jy+(moving?Math.abs(Math.sin(S.dr))*.05:0),S.pz);if(S.me){eye.x=Math.max(-6.4,Math.min(6.4,eye.x));eye.z=Math.min(HZ+13,eye.z)}C.cam.position.lerp(eye,Math.min(1,dt*(S.me?6:12)));
        var look=new THREE.Vector3(H.x+S.mx*2.2,H.y-.9-S.my*1.6+(S.phase==='fly'?.4:0)-(S.me?.6:0),H.z);C.cam.lookAt(look);
        if(S.me){var P=S.P,ang=Math.atan2(-fx,-fz),wk=Math.sin(S.wp)*Math.min(1,spd/3);S.me.position.set(S.px,jy,S.pz);S.me.rotation.y=ang;
          S.sideX+=(S.side*(S.mv?-1:1)-S.sideX)*Math.min(1,dt*(S.mv?1/S.mv.dur*2.2:9));
          var up=S.phase==='charge'||S.jump>.35,ch=S.phase==='charge'?S.pw:0,crouch=dribbling?.12+Math.min(.12,spd*.025):0;
          P.legs[0].rotation.x=wk*.7-ch*.3-crouch;P.legs[1].rotation.x=-wk*.7-ch*.3-crouch;P.knees[0].rotation.x=Math.max(0,-wk)*.9+ch*.7+crouch*1.6;P.knees[1].rotation.x=Math.max(0,wk)*.9+ch*.7+crouch*1.6;P.root.position.y=-ch*.08-crouch*.25;
          if(up){P.arms[0].rotation.x=P.arms[1].rotation.x=2.7+(S.jump>0?.3:0);P.arms[0].rotation.z=-.15;P.arms[1].rotation.z=.15;P.elbows[0].rotation.x=P.elbows[1].rotation.x=S.jump>0?.1:.9}
          else if(dribbling){var di=S.sideX>0?1:0,ot=1-di,bn=Math.abs(Math.sin(S.dr));
            if(S.mv){var u=S.mv.t/S.mv.dur,sw=Math.sin(u*Math.PI);P.arms[0].rotation.x=P.arms[1].rotation.x=.5+sw*.2+(S.mv.k==='d'?-.6*sw:0);P.elbows[0].rotation.x=P.elbows[1].rotation.x=.6;P.arms[0].rotation.z=(S.mv.k==='x'?.45*sw:.2);P.arms[1].rotation.z=-(S.mv.k==='x'?.45*sw:.2)}
            else{P.arms[di].rotation.x=.5+bn*.35;P.elbows[di].rotation.x=.35+(1-bn)*.6;P.arms[di].rotation.z=di?.28:-.28;P.arms[ot].rotation.x=.35-wk*.3;P.elbows[ot].rotation.x=.7;P.arms[ot].rotation.z=ot?.5:-.5}}
          else{P.arms[0].rotation.x=P.arms[1].rotation.x=.9;P.elbows[0].rotation.x=P.elbows[1].rotation.x=.9;P.arms[0].rotation.z=.25;P.arms[1].rotation.z=-.25}
          P.torso.rotation.x=ch*.15+(dribbling?.14+Math.min(.12,spd*.02):0);S.me.updateMatrixWorld(true)}
        /* mains et ballon : vrai dribble (main droite / gauche, changement de main, entre les jambes, dans le dos) */
        var q=C.cam.quaternion,hpos=new THREE.Vector3(0,-.24,-.72).applyQuaternion(q).add(C.cam.position);S.hands.position.copy(hpos);S.hands.quaternion.copy(q);
        if(S.me&&(S.phase==='hold'||S.phase==='charge')){var hl=new THREE.Vector3(),hr2=new THREE.Vector3(),bp2;S.P.hands[0].getWorldPosition(hl);S.P.hands[1].getWorldPosition(hr2);
          if(dribbling){var bfx=-Math.sin(ang),bfz=-Math.cos(ang),hand=S.sideX>0?hr2:hl,top=Math.max(BR+.3,hand.y-.11),fxz,hgt;
            if(S.mv){var u2=S.mv.t/S.mv.dur,from=S.side>0?hr2:hl,to=S.side>0?hl:hr2,mid=new THREE.Vector3(S.px,0,S.pz);
              if(S.mv.k==='x'){mid.x+=bfx*.42;mid.z+=bfz*.42}else if(S.mv.k==='d'){mid.x-=bfx*.32;mid.z-=bfz*.32}
              var a1=u2<.5?from:mid,a2=u2<.5?mid:to,uu=u2<.5?u2*2:(u2-.5)*2;fxz=new THREE.Vector3(a1.x+(a2.x-a1.x)*uu,0,a1.z+(a2.z-a1.z)*uu);hgt=BR+(top-BR)*Math.abs(Math.cos(u2*Math.PI))}
            else{var bn2=Math.abs(Math.sin(S.dr)),lead=Math.min(.35,spd*.07);fxz=new THREE.Vector3(hand.x+bfx*(.16+lead)+S.vx*.03,0,hand.z+bfz*(.16+lead)+S.vz*.03);hgt=BR+(top-BR)*(sprint?Math.min(1,bn2*1.1):bn2);
              if(bn2<.08&&!S.thud){S.thud=1;sfx.play('tick')}if(bn2>.3)S.thud=0}
            S.ball.position.set(fxz.x,hgt,fxz.z);S.ball.rotation.x-=dt*(4+spd*3)}
          else{bp2=hl.clone().add(hr2).multiplyScalar(.5);bp2.x+=fx*.12;bp2.z+=fz*.12;bp2.y+=.12;S.ball.position.lerp(bp2,Math.min(1,dt*20))}}
        else if(S.phase==='hold'||S.phase==='charge'){var bp;if(moving&&S.phase==='hold'){var bounce=Math.abs(Math.sin(S.dr*1.1));bp=new THREE.Vector3(.16,-.18-(1-bounce)*1.25,-.78).applyQuaternion(q).add(C.cam.position);bp.y=Math.max(BR,bp.y);if(bounce<.08&&!S.thud){S.thud=1;sfx.play('tick')}if(bounce>.3)S.thud=0}else{bp=new THREE.Vector3(.02,-.17+(S.phase==='charge'?S.pw*.1:0),-.74).applyQuaternion(q).add(C.cam.position)}S.ball.position.lerp(bp,Math.min(1,dt*18));S.ball.rotation.x-=dt*(moving?10:0)}
        if(S.phase==='fly'||S.phase==='loose'){var B=S.b,n=6;for(var s=0;s<n;s++){var h=dt/n;B.v.y-=9.8*h;B.p.addScaledVector(B.v,h);var dr=Math.hypot(B.p.x-H.x,B.p.z-H.z);
            var ringD=Math.hypot(dr-RIM,B.p.y-H.y);if(ringD<BR+.02){var nx=(dr-RIM),ny=(B.p.y-H.y),l=Math.hypot(nx,ny)||1,rx=(B.p.x-H.x)/(dr||1),rz=(B.p.z-H.z)/(dr||1),N3=new THREE.Vector3(rx*nx/l,ny/l,rz*nx/l),vn=B.v.dot(N3);if(vn<0){B.v.addScaledVector(N3,-1.6*vn);B.v.multiplyScalar(.8);sfx.play('tick')}B.p.addScaledVector(N3,(BR+.02-ringD))}
            if(B.p.z<H.z-.32+BR&&B.p.z>H.z-.6&&Math.abs(B.p.x-H.x)<.9&&B.p.y>2.87&&B.p.y<3.92&&B.v.z<0){B.v.z=-B.v.z*.6;B.p.z=H.z-.32+BR;sfx.play('hit')}
            if(!B.scored&&B.prevY>H.y&&B.p.y<=H.y&&dr<RIM-.03&&S.phase==='fly'){B.scored=true;var three=B.from>6.5,pts=three?3:2;S.made++;S.streak++;if(C.mode==='duel')S.pts[S.cur]+=pts;else S.score+=pts;sfx.play('win');S.swish=.5;S.cheer=1.2;C.pop(S.streak>=3?'EN FEU x'+S.streak:(three?'3 POINTS !':'PANIER !'),three?'#f3c623':'#f1ece2');if(S.streak>=3)C.shake(5)}
            if(B.p.y<BR){B.p.y=BR;B.v.y=-B.v.y*.6;B.v.x*=.85;B.v.z*=.85;if(Math.abs(B.v.y)>1)sfx.play('tick')}
            if(Math.abs(B.p.x)>7.5){B.v.x=-B.v.x*.5;B.p.x=Math.sign(B.p.x)*7.5}if(B.p.z<HZ-1.9){B.v.z=-B.v.z*.5;B.p.z=HZ-1.9}
            B.prevY=B.p.y}
          S.ball.position.copy(B.p);S.ball.rotation.x-=dt*8;S.t+=dt;if(S.phase==='fly'&&S.t>1.8){if(!B.scored){S.streak=0;C.pop('RATÉ','#f1ece2','40px')}S.phase='loose';S.t=0}
          if(S.phase==='loose'&&S.me&&Math.hypot(B.p.x-S.px,B.p.z-S.pz)<.75&&B.p.y<1.6){S.phase='hold';S.mv=null;sfx.play('ui')}
          if(S.phase==='loose'&&S.t>1.1){/* la balle revient vers toi (passe) si tu ne vas pas la chercher */var tgt=S.me?new THREE.Vector3(S.px,1.25,S.pz):new THREE.Vector3(.02,-.17,-.74).applyQuaternion(C.cam.quaternion).add(C.cam.position);S.ball.position.lerp(tgt,Math.min(1,dt*5));B.p.copy(S.ball.position);B.v.set(0,0,0);if(S.ball.position.distanceTo(tgt)<.15){S.phase='hold'}}}
        if(S.swish>0){S.swish-=dt;S.net.scale.y=1+Math.sin(S.swish*30)*.18}
        S.cheer=Math.max(0,(S.cheer||0)-dt);var tn=performance.now()/1000;S.crowd.forEach(function(c){c.g.position.y=c.y+(S.cheer>0?Math.abs(Math.sin(tn*9+c.ph))*.35:Math.abs(Math.sin(tn*1.5+c.ph))*.04)});
        /* tableau */
        if(!S.sbT0||tn-S.sbT0>.25){S.sbT0=tn;var g2=S.sb.getContext('2d');g2.fillStyle='#0b0b10';g2.fillRect(0,0,256,96);g2.font='700 44px "IBM Plex Mono",monospace';g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle='#e2361b';g2.fillText(String(C.mode==='duel'?S.pts[S.cur]:S.score).padStart(2,'0'),70,50);g2.fillStyle='#f3c623';g2.fillText(Math.max(0,Math.ceil(S.time)),190,50);S.sbT.needsUpdate=true}
        if(S.time<=0&&S.phase!=='fly'){if(C.mode==='duel'&&S.cur===0){S.cur=1;S.time=TURN;S.px=0;S.pz=HZ+6;S.vx=S.vz=0;S.mv=null;S.phase='hold';S.streak=0;C.pop('À J2 !','#3fa9ff');return}return end(C)}
        var three2=dist>6.5,bar=S.phase==='charge'?'<span>Puissance <b style="color:'+(Math.abs(S.pw-S.sweet)<.06?'#3fe09a':'#e2361b')+'">'+'█'.repeat(Math.round(S.pw*12))+'</b> · zone <b>'+'·'.repeat(Math.round(S.sweet*12))+'</b></span>':'';
        C.hud((C.mode==='duel'?'<span>Joueur <b>J'+(S.cur+1)+'</b></span><span>J1 <b>'+S.pts[0]+'</b> · J2 <b>'+S.pts[1]+'</b></span>':'<span>Score <b>'+S.score+'</b></span>')+'<span>Temps <b>'+Math.max(0,Math.ceil(S.time))+' s</b></span><span>'+(three2?'Zone <b>3 pts</b>':'Zone 2 pts')+'</span>'+(S.hx?'<span style="background:#e2361b;color:#fff">Panier mobile</span>':'')+bar)},
      draw:function(C){C.R.render(C.scene,C.cam)}});
    /* v120 : trajectoire calculée par le sommet de la courbe (plus haut quand on est loin) : la balle redescend toujours dans le cercle,
       même sous le panier. Avant, à moins de 2 m le tir partait trop à plat et tapait l'avant du cercle. */
    function shoot(C){var H=hoopPos(),from=S.ball.position.clone(),dx=H.x-from.x,dz=H.z-from.z,dh=Math.max(.2,Math.hypot(dx,dz)),g=9.8;from.y+=.3;
      var apex=Math.max(from.y+.3,H.y+.55+dh*.17),vy=Math.sqrt(2*g*(apex-from.y)),tt=vy/g+Math.sqrt(2*(apex-H.y)/g),vh=dh/tt;
      var err=(S.pw-S.sweet)*1.6,f=1+err*.42;var hx=dx/dh,hz=dz/dh,off=S.mx*.18,cx=Math.cos(off),sx=Math.sin(off),hx2=hx*cx-hz*sx,hz2=hx*sx+hz*cx;
      S.b={p:from,v:new THREE.Vector3(hx2*vh*f,vy*f-S.my*Math.min(1.1,dh*.25),hz2*vh*f),prevY:from.y,scored:false,from:Math.hypot(H.x-S.px,H.z-S.pz)};S.phase='fly';S.t=0;S.jump=.7;S.mv=null;sfx.play('ui')}
    function end(C){C.stop();if(C.mode==='duel'){C.over(S.pts[0]===S.pts[1]?'Égalité':(S.pts[0]>S.pts[1]?'J1':'J2')+' gagne !','J1 <b>'+S.pts[0]+'</b> – <b>'+S.pts[1]+'</b> J2','Rejouer');return}var nb=C.best('pts',S.score);if(S.score>=20)C.win();C.over('Fin du match','<b>'+S.score+'</b> points ('+S.made+' paniers)'+(nb?' · nouveau record !':''),'Rejouer')}
  })();

  /* ================= DESSINE ET DEVINE (salon) =================
     Deux modes :
     - Classique : chacun son tour, un joueur choisit un mot (facile, moyen ou difficile = plus de points) et le dessine,
       les autres tapent leurs réponses. Des lettres se dévoilent avec le temps, « Tu chauffes ! » quand on est proche.
     - Mot secret : chacun écrit un mot, l'hôte les mélange et chacun dessine le mot d'un autre (sans savoir qui l'a écrit).
       Ensuite chaque dessin est présenté : on devine le mot ET qui l'a proposé. Pour finir, on vote pour le meilleur dessin.
     Les mots sont dans draw-words.js (window.DRAW_WORDS). */
  (function(){
    var DW=window.DRAW_WORDS||{facile:['chat'],moyen:['pompier'],difficile:['un chat qui fait du ski']};
    var LV=[['facile','Facile',1,'#3f8f3a'],['moyen','Moyen',1.3,BLU],['difficile','Difficile',1.6,RED]];
    var S,HT=0,RT=80,MS={write:45,draw:100,guess:35,rev:7,vote:25};
    function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/^(le|la|les|un|une|des|l)\s+|^l'/,'').replace(/[^a-z0-9]/g,'')}
    function lev(a,b){if(a===b)return 0;var m=a.length,n=b.length;if(!m)return n;if(!n)return m;var p=[],i,j;for(j=0;j<=n;j++)p[j]=j;
      for(i=1;i<=m;i++){var prev=p[0];p[0]=i;for(j=1;j<=n;j++){var t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}return p[n]}
    /* bonne réponse : identique, ou une faute de frappe sur un mot assez long, ou un pluriel */
    function match(g,w){var a=norm(g),b=norm(w);if(!a||!b)return false;if(a===b||a===b+'s'||a+'s'===b)return true;return b.length>=6&&lev(a,b)<=1}
    function close(g,w){var a=norm(g),b=norm(w);return b.length>=4&&lev(a,b)<=2}
    function pick(l){var a=DW[l]||[];return a[Math.floor(Math.random()*a.length)]}
    function me(C){return C.net.me.id}
    function name(C,id){var p=C.net.players.filter(function(q){return q.id===id})[0];return p?p.name:'?'}
    function $i(id){return document.getElementById(id)}

    /* ---------- interface sous le dessin : outils, discussion, champ de réponse ---------- */
    function ui(C){var v=$i('v-draw');if(v.querySelector('.dw-box'))return;var box=document.createElement('div');box.className='dw-box';
      box.innerHTML='<div class="dw-tools"><span class="dw-cols"></span><span class="dw-sizes"></span><button type="button" class="ghost" id="dw-undo">↶ Annuler</button><button type="button" class="ghost" id="dw-clr">Tout effacer</button><button type="button" class="primary" id="dw-done" hidden>J\'ai fini !</button><button type="button" class="ghost" id="dw-rnd" hidden>🎲 Idée au hasard</button></div>'+
        '<div class="dw-chat" id="dw-chat"></div><form id="dw-form"><input id="dw-in" placeholder="Ta réponse… (Entrée)" autocomplete="off" maxlength="40"><button type="submit" class="primary">Envoyer</button></form>';
      v.insertBefore(box,v.querySelector('.keys'));
      var cols=box.querySelector('.dw-cols');['#141210','#e2361b','#ff8a3d','#f3c623','#3fe09a','#2f8a3a','#3fa9ff','#1c3fa8','#b072e0','#ff7eb6','#7a4e28','#9a9a9a','#ffffff'].forEach(function(c){var b=document.createElement('button');b.type='button';b.className='dw-c'+(c==='#141210'?' on':'');b.style.background=c;b.title=c==='#ffffff'?'Gomme':'';if(c==='#ffffff')b.textContent='⌫';
        b.onclick=function(){S.col=c;cols.querySelectorAll('.dw-c').forEach(function(x){x.classList.toggle('on',x===b)})};cols.appendChild(b)});
      var sz=box.querySelector('.dw-sizes');[[3,'Fin'],[7,'Moyen'],[14,'Gros'],[28,'Énorme']].forEach(function(s){var b=document.createElement('button');b.type='button';b.className='dw-sz'+(s[0]===7?' on':'');b.title=s[1];b.innerHTML='<i style="width:'+Math.min(22,s[0]+2)+'px;height:'+Math.min(22,s[0]+2)+'px"></i>';
        b.onclick=function(){S.w=s[0];sz.querySelectorAll('.dw-sz').forEach(function(x){x.classList.toggle('on',x===b)})};sz.appendChild(b)});
      $i('dw-clr').onclick=function(){if(!canDraw(C))return;S.strokes=[];if(!S.ms)C.net.relay({t:'dw-clr'})};
      $i('dw-undo').onclick=function(){if(!canDraw(C))return;var l=S.strokes[S.strokes.length-1];if(!l)return;var id=l.id;S.strokes=S.strokes.filter(function(s){return s.id!==id});if(!S.ms)C.net.relay({t:'dw-undo',id:id})};
      $i('dw-done').onclick=function(){if(S.ms&&S.ms.phase==='draw'&&!S.ms.done)msSendImg(C)};
      $i('dw-rnd').onclick=function(){var i=$i('dw-in');i.value=pick(['facile','moyen','difficile'][Math.floor(Math.random()*3)]);i.focus()};
      $i('dw-form').onsubmit=function(e){e.preventDefault();var i=$i('dw-in'),t=i.value.trim().slice(0,40);if(!t)return;i.value='';submit(C,t)}}
    function chat(t){var c=$i('dw-chat');if(!c)return;var d=document.createElement('div');d.innerHTML=t;c.appendChild(d);c.scrollTop=c.scrollHeight}
    function tools(){var ms=S&&S.ms,ph=ms&&ms.phase,inp=$i('dw-in');if(!inp)return;
      $i('dw-done').hidden=!(ph==='draw'&&!ms.done);$i('dw-rnd').hidden=!(ph==='write'&&!ms.sent);
      var ph2=!ms?'Ta réponse… (Entrée)':ph==='write'?(ms.sent?'Mot envoyé ! Tu peux le changer…':'Écris ton mot secret…'):ph==='guess'?(ms.isDrawer?'C\'est ton dessin, les autres devinent…':'Quel est le mot ?'):'…';
      if(inp.placeholder!==ph2)inp.placeholder=ph2;inp.disabled=!!(ms&&(ph==='draw'||ph==='rev'||ph==='vote'||(ph==='guess'&&ms.isDrawer)))}
    function canDraw(C){if(S.ms)return S.ms.phase==='draw'&&!S.ms.done;return S.drawer===me(C)&&!!S.word&&!!S.end}
    function submit(C,t){var ms=S.ms;
      if(ms&&ms.phase==='write'){ms.sent=t;C.net.send({t:'ms-w',w:t});chat('<i>Ton mot secret : <b>'+esc(t)+'</b> (tu peux encore le changer)</i>');sfx.play('ui');return}
      if(ms&&ms.phase==='guess'){if(ms.isDrawer)return;ms.myTxt=t;C.net.send({t:'ms-g',k:ms.k,txt:t,who:ms.myWho||null});sfx.play('ui');return}
      if(!ms)C.net.send({t:'dw-g',txt:t})}

    /* ---------- dessin ---------- */
    function paint(g,strokes,sx,sy,ox,oy){g.lineCap='round';g.lineJoin='round';strokes.forEach(function(s){g.strokeStyle=s.c;g.lineWidth=s.w*sx;g.beginPath();s.p.forEach(function(p,i){var x=ox+p[0]*sx,y=oy+p[1]*sy;i?g.lineTo(x,y):g.moveTo(x,y)});if(s.p.length===1)g.lineTo(ox+s.p[0][0]*sx+.1,oy+s.p[0][1]*sy);g.stroke()})}
    function snapshot(){var c=document.createElement('canvas');c.width=640;c.height=360;var g=c.getContext('2d');g.fillStyle='#fffdf6';g.fillRect(0,0,640,360);paint(g,S.strokes,2/3,2/3,0,0);return c.toDataURL('image/jpeg',.7)}
    function img(src){if(!src)return null;var cache=S.imgC||(S.imgC={});if(!cache[src.length+':'+src.slice(-40)]){var im=new Image();im.src=src;cache[src.length+':'+src.slice(-40)]=im}return cache[src.length+':'+src.slice(-40)]}

    /* ---------- CLASSIQUE (hôte) ---------- */
    function drawerId(C){var pl=C.net.players;return pl.length?pl[S.ri%pl.length].id:null}
    function hostNext(C){S.ri++;var pl=C.net.players;if(S.ri>=pl.length*S.laps){C.net.all({t:'dw-end',sc:S.sc});return}var d=pl[S.ri%pl.length];S.word=null;S.picked=0;S.found={};clearTimeout(S.tm);clearTimeout(S.hintT);
      C.net.all({t:'dw-round',drawer:d.id,dn:d.name,ri:S.ri,tot:pl.length*S.laps});S.end=Date.now()+(RT+15)*1000;S.tm=setTimeout(function(){hostReveal(C)},(RT+15)*1000)}
    function hostReveal(C){clearTimeout(S.tm);clearTimeout(S.hintT);C.net.all({t:'dw-reveal',w:S.word||'?',sc:S.sc});S.tm=setTimeout(function(){hostNext(C)},4000)}
    function hostHints(C){var w=S.word,shown={},n=0,letters=[];for(var i=0;i<w.length;i++)if(/[a-zà-ÿ0-9]/i.test(w[i]))letters.push(i);var max=Math.floor(letters.length/3);
      function mask(){return w.split('').map(function(ch,i){return shown[i]?ch:/[ '\-%]/.test(ch)?ch:'_'}).join('')}
      function tick(){if(!S.word||n>=max)return;var c=letters.filter(function(i){return !shown[i]});if(!c.length)return;shown[c[Math.floor(Math.random()*c.length)]]=1;n++;C.net.all({t:'dw-hint',hint:mask()});S.hintT=setTimeout(tick,RT*1000*.6/Math.max(1,max))}
      S.hintT=setTimeout(tick,RT*1000*.4);return mask()}

    /* ---------- MOT SECRET (hôte) ---------- */
    function msHostStart(C){var H=S.H={tok:++HT,pl:C.net.players.map(function(p){return {id:p.id,name:p.name}}),words:{},imgs:{},sc:{},votes:{}};
      H.pl.forEach(function(p){H.sc[p.name]=0});
      C.net.all({t:'ms-start',pl:H.pl,dur:MS.write});later(C,function(){msHostDraw(C)},MS.write)}
    function later(C,fn,s){var tok=S.H.tok;clearTimeout(S.H.tm);S.H.tm=setTimeout(function(){if(S.H&&S.H.tok===tok&&PP.cur()==='draw')fn()},s*1000)}
    function msHostDraw(C){var H=S.H;if(H.phase==='draw')return;H.phase='draw';
      H.pl.forEach(function(p){if(!H.words[p.id])H.words[p.id]=pick(['facile','moyen','difficile'][Math.floor(Math.random()*3)])});
      /* chacun reçoit le mot d'un autre : permutation sans point fixe */
      var ids=H.pl.map(function(p){return p.id}),perm;for(var tries=0;tries<200;tries++){perm=PP.shuffle(ids);if(perm.every(function(x,i){return x!==ids[i]}))break}
      H.assign={};ids.forEach(function(id,i){H.assign[id]=perm[i]});var end=MS.draw;
      ids.forEach(function(id){C.net.to(id,{t:'ms-draw',w:H.words[H.assign[id]],dur:end})});C.net.all({t:'ms-dn',k:0,of:ids.length});later(C,function(){msHostShowStart(C)},MS.draw+4)}
    function msHostShowStart(C){var H=S.H;if(H.phase==='show')return;H.phase='show';H.order=PP.shuffle(H.pl.map(function(p){return p.id}));H.gi=-1;msHostShow(C)}
    function msHostShow(C){var H=S.H;H.gi++;if(H.gi>=H.order.length){msHostVote(C);return}var did=H.order[H.gi];H.guess={};
      var opts=H.pl.filter(function(p){return p.id!==did}).map(function(p){return {id:p.id,name:p.name}});
      C.net.all({t:'ms-show',k:H.gi,n:H.order.length,img:H.imgs[did]||'',did:did,dn:name(C,did)||'?',opts:opts,of:H.pl.length-1,dur:MS.guess});later(C,function(){msHostRev(C)},MS.guess)}
    function msHostRev(C){var H=S.H,did=H.order[H.gi],aid=H.assign[did],w=H.words[aid],ok=[],who=[],gs=[],dn=pn(H,did),an=pn(H,aid);
      Object.keys(H.guess).forEach(function(id){var g=H.guess[id],nm=pn(H,id);if(id===did)return;
        if(id!==aid){if(g.txt&&match(g.txt,w)){ok.push(nm);H.sc[nm]=(H.sc[nm]||0)+300;H.sc[dn]=(H.sc[dn]||0)+100}
          if(g.who===aid){who.push(nm);H.sc[nm]=(H.sc[nm]||0)+200}}
        gs.push([nm,g.txt||'',g.who?pn(H,g.who):''])});
      /* bluff : l'auteur marque pour chaque joueur qui ne l'a pas démasqué */
      var fooled=H.pl.filter(function(p){return p.id!==did&&p.id!==aid&&who.indexOf(p.name)<0}).length;H.sc[an]=(H.sc[an]||0)+50*fooled;
      C.net.all({t:'ms-rev',k:H.gi,w:w,an:an,dn:dn,ok:ok,who:who,gs:gs,fooled:fooled,sc:H.sc});later(C,function(){msHostShow(C)},MS.rev)}
    function pn(H,id){var p=H.pl.filter(function(q){return q.id===id})[0];return p?p.name:'?'}
    function msHostVote(C){var H=S.H;H.phase='vote';H.votes={};C.net.all({t:'ms-vote',dns:H.order.map(function(id){return pn(H,id)}),dids:H.order,dur:MS.vote});later(C,function(){msHostEnd(C)},MS.vote)}
    function msHostEnd(C){var H=S.H,cnt={};Object.keys(H.votes).forEach(function(id){var k=H.votes[id];cnt[k]=(cnt[k]||0)+1});var best=-1,bv=0;
      Object.keys(cnt).forEach(function(k){var dn=pn(H,H.order[k]);H.sc[dn]=(H.sc[dn]||0)+150*cnt[k];if(cnt[k]>bv){bv=cnt[k];best=+k}});
      H.phase='end';C.net.all({t:'ms-end',sc:H.sc,best:best,bv:bv,bn:best>=0?pn(H,H.order[best]):''})}
    function msSendImg(C){var ms=S.ms;if(ms.done)return;ms.done=true;C.net.send({t:'ms-img',img:snapshot()});sfx.play('ui');tools()}

    function rank(sc){return Object.keys(sc).map(function(k){return [k,sc[k]]}).sort(function(a,b){return b[1]-a[1]})}
    function lobby(C){var sec=C.mode==='secret';S.ms=null;if(S.H){S.H.tok=-1;clearTimeout(S.H.tm);S.H=null}clearTimeout(S.tm);clearTimeout(S.hintT);tools();
      C.over(sec?'Mot secret':'Dessine et devine',sec?'1. Chacun écrit un mot secret. 2. Tu dessines le mot d\'un autre. 3. On devine chaque dessin et qui a écrit le mot. 4. On vote pour le plus beau dessin.':'À tour de rôle, un joueur choisit un mot (facile, moyen ou difficile) et le dessine. Les autres devinent : plus tu trouves vite, plus tu marques.',
        C.net.isHost?'Lancer':false,C.net.isHost?function(){if(C.net.players.length<(sec?3:2)){PP.toast(sec?'Il faut au moins 3 joueurs pour Mot secret':'Il faut au moins 2 joueurs','warn');return}if(sec)msHostStart(C);else{S.ri=-1;S.sc={};hostNext(C)}}:null)}

    PP.arcade({id:'draw',
      setup:function(C){if(S&&S.H){S.H.tok=-1;clearTimeout(S.H.tm)}if(S){clearTimeout(S.tm);clearTimeout(S.hintT)}
        S={strokes:[],col:'#141210',w:7,drawer:null,word:null,sc:{},ri:-1,laps:1,t:0,hint:'',ms:null,sid:0};ui(C);PP.agEmotes&&PP.agEmotes.attach(C);
        if(!C.net.inRoom()){PP.agEmotes&&PP.agEmotes.toggle(C,false);C.over('Dessine et devine','Ce jeu se joue à plusieurs : crée ou rejoins un salon, puis reviens ici.','Aller au salon',function(){PP.go('room')});return}
        PP.agEmotes&&PP.agEmotes.toggle(C,true);
        C.keysText('Dessine à la souris ou au doigt · couleurs, tailles, gomme et <b>Annuler</b> sous le dessin · les autres tapent leurs réponses en dessous · bouton 😀 pour les emotes');
        C.listen(function(m,from){
          if(PP.agEmotes&&PP.agEmotes.onMsg(C,m))return;
          if(m.t==='rel'){var d=m.d;if(d.t==='dw-s')S.strokes.push(d.s);if(d.t==='dw-clr')S.strokes=[];if(d.t==='dw-undo')S.strokes=S.strokes.filter(function(s){return s.id!==d.id});return}
          /* --- hôte : classique --- */
          if(C.net.isHost&&!S.H){
            if(m.t==='dw-word'&&from===drawerId(C)&&!S.picked){S.picked=1;S.word=m.w;S.mult=m.m||1;S.end=Date.now()+RT*1000;clearTimeout(S.tm);S.tm=setTimeout(function(){hostReveal(C)},RT*1000);C.net.all({t:'dw-go',len:m.w.length,hint:hostHints(C),lv:m.lv})}
            if(m.t==='dw-g'){var pl=C.net.players.filter(function(p){return p.id===from})[0];if(!pl)return;var dId=drawerId(C);
              if(S.word&&from!==dId&&!S.found[from]&&match(m.txt,S.word)){var nf=Object.keys(S.found).length;S.found[from]=1;var left=Math.max(0,(S.end-Date.now())/1000),pts=Math.round((100+300*left/RT+(nf===0?50:0))*(S.mult||1));S.sc[pl.name]=(S.sc[pl.name]||0)+pts;var dn=C.net.players.filter(function(p){return p.id===dId})[0];if(dn)S.sc[dn.name]=(S.sc[dn.name]||0)+Math.round(60*(S.mult||1));
                C.net.all({t:'dw-chat',html:'<b style="color:#2f8a3a">'+esc(pl.name)+' a trouvé ! +'+pts+'</b>',sc:S.sc,ok:1});
                if(Object.keys(S.found).length>=C.net.players.length-1)hostReveal(C)}
              else if(from!==dId&&!S.found[from]){if(S.word&&close(m.txt,S.word))C.net.to(from,{t:'dw-close',txt:m.txt});else C.net.all({t:'dw-chat',html:'<b>'+esc(pl.name)+'</b> : '+esc(m.txt)})}
              else if(S.found[from]||from===dId){C.net.all({t:'dw-chat',html:'<b>'+esc(pl.name)+'</b> : <i>(message caché, il connaît le mot)</i>'})}}}
          /* --- hôte : mot secret --- */
          if(C.net.isHost&&S.H){var H=S.H;
            if(m.t==='ms-w'&&H.phase!=='draw'&&H.phase!=='show'){H.words[from]=String(m.w||'').slice(0,40);var k=Object.keys(H.words).length;C.net.all({t:'ms-wn',k:k,of:H.pl.length});if(k>=H.pl.length)later(C,function(){msHostDraw(C)},1.5)}
            if(m.t==='ms-img'&&H.phase==='draw'&&!H.imgs[from]){H.imgs[from]=m.img;var k2=Object.keys(H.imgs).length;C.net.all({t:'ms-dn',k:k2,of:H.pl.length});if(k2>=H.pl.length)later(C,function(){msHostShowStart(C)},1.5)}
            if(m.t==='ms-g'&&H.phase==='show'&&m.k===H.gi&&from!==H.order[H.gi]){H.guess[from]={txt:m.txt||'',who:m.who||null};var el=H.pl.length-1,k3=Object.keys(H.guess).filter(function(id){var g=H.guess[id];return g.txt&&g.who}).length;C.net.all({t:'ms-gn',k:k3,of:el});if(k3>=el)later(C,function(){msHostRev(C)},1.2)}
            if(m.t==='ms-v'&&H.phase==='vote'&&H.order[m.k]&&H.order[m.k]!==from){H.votes[from]=m.k;var k4=Object.keys(H.votes).length;C.net.all({t:'ms-vn',k:k4,of:H.pl.length});if(k4>=H.pl.length)later(C,function(){msHostEnd(C)},1.2)}}
          /* --- tout le monde : classique --- */
          if(m.t==='dw-round'){C.hide();C.running=true;S.ms=null;tools();S.drawer=m.drawer;S.strokes=[];S.word=null;S.hint='';S.end=0;S.dn=m.dn;S.ri=m.ri;S.tot=m.tot;S.choices=null;chat('<i>Manche '+(m.ri+1)+' / '+m.tot+' : '+esc(m.dn)+' dessine</i>');
            if(m.drawer===me(C)){S.choices=LV.map(function(l){return {w:pick(l[0]),l:l}})}}
          if(m.t==='dw-go'){S.hint=m.hint;S.end=Date.now()+RT*1000;S.lv=m.lv}
          if(m.t==='dw-hint'){S.hint=m.hint}
          if(m.t==='dw-close'){chat('<b style="color:#d47a00">« '+esc(m.txt)+' » : tu chauffes !</b>');sfx.play('tick')}
          if(m.t==='dw-chat'){chat(m.html);if(m.sc)S.sc=m.sc;sfx.play(m.ok?'win':'tick');if(m.ok)C.pop('TROUVÉ !','#3fe09a','60px')}
          if(m.t==='dw-reveal'){S.revealW=m.w;S.sc=m.sc;chat('<i>Le mot était : <b>'+esc(m.w)+'</b></i>');S.end=0;setTimeout(function(){S.revealW=null},3600)}
          if(m.t==='dw-end'){C.stop();var arr=rank(m.sc);if(arr[0]&&arr[0][0]===C.net.me.name)C.win();C.over('Classement',arr.map(function(a,i){return (i===0?'🏆 ':(i+1)+'. ')+esc(a[0])+' — '+a[1]}).join('<br>')||'—',C.net.isHost?'Rejouer':false,C.net.isHost?function(){lobby(C)}:null)}
          /* --- tout le monde : mot secret --- */
          if(m.t==='ms-start'){C.hide();C.running=true;S.strokes=[];S.drawer=null;S.word=null;S.end=0;S.ms={phase:'write',end:Date.now()+m.dur*1000,pl:m.pl,k:0,of:m.pl.length,imgs:{},n:0};S.sc={};tools();chat('<i>Mot secret : écris un mot que quelqu\'un d\'autre devra dessiner !</i>');sfx.play('go');setTimeout(function(){var i=$i('dw-in');if(i)i.focus()},100)}
          if(m.t==='ms-wn'&&S.ms){S.ms.k=m.k;S.ms.of=m.of}
          if(m.t==='ms-draw'&&S.ms){S.ms.phase='draw';S.ms.word=m.w;S.ms.end=Date.now()+m.dur*1000;S.ms.done=false;S.ms.k=0;S.strokes=[];tools();chat('<i>À toi de dessiner : <b>'+esc(m.w)+'</b></i>');sfx.play('go');C.pop('DESSINE !','#e2361b','70px')}
          if(m.t==='ms-dn'&&S.ms){S.ms.k=m.k;S.ms.of=m.of}
          if(m.t==='ms-show'&&S.ms){if(S.ms.phase==='draw'&&!S.ms.done)msSendImg(C);var ms=S.ms;ms.phase='guess';ms.k=m.k;ms.n=m.n;ms.img=m.img;ms.imgs[m.k]=m.img;ms.did=m.did;ms.dn=m.dn;ms.opts=m.opts.filter(function(o){return o.id!==me(C)});ms.end=Date.now()+m.dur*1000;ms.myWho=null;ms.myTxt=null;ms.isDrawer=m.did===me(C);ms.gk=0;ms.gof=m.of;ms.rev=null;tools();
            chat('<i>Dessin '+(m.k+1)+' / '+m.n+' : celui de <b>'+esc(m.dn)+'</b></i>');sfx.play('tick')}
          if(m.t==='ms-gn'&&S.ms){S.ms.gk=m.k;S.ms.gof=m.of}
          if(m.t==='ms-rev'&&S.ms){S.ms.phase='rev';S.ms.rev=m;S.sc=m.sc;S.ms.end=0;tools();chat('<i>C\'était <b>'+esc(m.w)+'</b>, proposé par <b>'+esc(m.an)+'</b>'+(m.ok.length?' · trouvé par '+m.ok.map(esc).join(', '):' · personne n\'a trouvé le mot')+'</i>');
            var mine=m.ok.indexOf(C.net.me.name)>=0||m.who.indexOf(C.net.me.name)>=0;sfx.play(mine?'win':'tick')}
          if(m.t==='ms-vote'&&S.ms){S.ms.phase='vote';S.ms.dns=m.dns;S.ms.dids=m.dids;S.ms.end=Date.now()+m.dur*1000;S.ms.voted=null;S.ms.vk=0;tools();chat('<i>Vote pour le plus beau dessin (pas le tien) !</i>')}
          if(m.t==='ms-vn'&&S.ms){S.ms.vk=m.k;S.ms.vof=m.of}
          if(m.t==='ms-end'){C.stop();S.ms&&(S.ms.phase='end');tools();var ar=rank(m.sc);if(ar[0]&&ar[0][0]===C.net.me.name)C.win();
            C.over('Classement',(m.best>=0?'🎨 Plus beau dessin : <b>'+esc(m.bn)+'</b> ('+m.bv+' vote'+(m.bv>1?'s':'')+')<br><br>':'')+ar.map(function(a,i){return (i===0?'🏆 ':(i+1)+'. ')+esc(a[0])+' — '+a[1]}).join('<br>'),C.net.isHost?'Rejouer':false,C.net.isHost?function(){lobby(C)}:null)}});
        lobby(C)},
      start:function(){},
      mouse:function(C,t,x,y){if(!C.running)return;var ms=S.ms;
        if(ms){if(t!=='down'&&!(ms.phase==='draw'))return;
          if(ms.phase==='guess'&&!ms.isDrawer&&t==='down'){var bs=whoBoxes();for(var i=0;i<bs.length;i++){var b=bs[i];if(x>b[0]&&x<b[0]+b[2]&&y>b[1]&&y<b[1]+b[3]){ms.myWho=ms.opts[i].id;C.net.send({t:'ms-g',k:ms.k,txt:ms.myTxt||'',who:ms.myWho});sfx.play('ui')}}return}
          if(ms.phase==='vote'&&t==='down'){var vb=voteBoxes(ms.dns.length);for(var j=0;j<vb.length;j++){var c=vb[j];if(x>c[0]&&x<c[0]+c[2]&&y>c[1]&&y<c[1]+c[3]&&ms.dids[j]!==me(C)){ms.voted=j;C.net.send({t:'ms-v',k:j});sfx.play('ui')}}return}
          if(ms.phase!=='draw'||ms.done)return}
        else{var mine=S.drawer===me(C);
          if(mine&&S.choices&&t==='down'){for(var q=0;q<3;q++){if(x>150+q*230&&x<360+q*230&&y>220&&y<330){var ch=S.choices[q];S.word=ch.w;S.choices=null;C.net.send({t:'dw-word',w:S.word,m:ch.l[2],lv:ch.l[1]});sfx.play('ui')}}return}
          if(!mine||!S.word||!S.end)return}
        if(t==='down'){S.sid++;S.cur={id:me(C)+':'+S.sid,c:S.col,w:S.col==='#ffffff'?Math.max(18,S.w*2):S.w,p:[[x|0,y|0]]};S.strokes.push(S.cur)}
        if(t==='move'&&S.cur){var lp=S.cur.p[S.cur.p.length-1];if(Math.abs(lp[0]-x)+Math.abs(lp[1]-y)<2)return;S.cur.p.push([x|0,y|0]);if(!ms&&S.cur.p.length%6===0){C.net.relay({t:'dw-s',s:{id:S.cur.id,c:S.cur.c,w:S.cur.w,p:S.cur.p.slice(-7)}})}}
        if(t==='up'&&S.cur){if(!ms)C.net.relay({t:'dw-s',s:{id:S.cur.id,c:S.cur.c,w:S.cur.w,p:S.cur.p.slice(-((S.cur.p.length%6)+1))}});S.cur=null}},
      step:function(C){var ms=S.ms,now=Date.now();
        if(ms){var left=ms.end?Math.max(0,Math.ceil((ms.end-now)/1000)):0;
          if(ms.phase==='draw'&&ms.end&&now>ms.end&&!ms.done)msSendImg(C);
          var lab={write:'Écris ton mot secret',draw:'Dessine : <b>'+esc(ms.word||'')+'</b>',guess:'Devine le dessin <b>'+((ms.k||0)+1)+' / '+(ms.n||1)+'</b>',rev:'Réponse',vote:'Vote pour le plus beau dessin',end:'Fin'}[ms.phase]||'';
          C.hud('<span>Mot secret · '+lab+'</span>'+(left?'<span>Temps <b>'+left+' s</b></span>':'')+(Object.keys(S.sc).length?'<span>'+rank(S.sc).slice(0,5).map(function(a){return esc(a[0])+' '+a[1]}).join(' · ')+'</span>':''));return}
        var lf=S.end?Math.max(0,Math.ceil((S.end-now)/1000)):0;var mine=S.drawer===me(C);
        C.hud('<span>'+(mine?'Tu dessines : <b>'+esc(S.word||'choisis un mot')+'</b>':'Mot : <b style="letter-spacing:.2em">'+esc(S.revealW||S.hint||'…')+'</b>')+'</span>'+(S.lv?'<span>'+S.lv+'</span>':'')+'<span>Temps <b>'+lf+' s</b></span>'+(Object.keys(S.sc).length?'<span>'+rank(S.sc).map(function(a){return esc(a[0])+' '+a[1]}).join(' · ')+'</span>':''))},
      draw:function(C){var g=C.g,ms=S.ms;g.fillStyle='#fffdf6';g.fillRect(0,0,960,540);
        if(ms){drawMS(C,g,ms);return}
        paint(g,S.strokes,1,1,0,0);
        if(S.choices){g.fillStyle='rgba(20,18,16,.88)';g.fillRect(0,0,960,540);ag.txt(g,'CHOISIS TON MOT',480,150,48,CR);ag.mono(g,'Plus c\'est dur, plus ça rapporte',480,190,14,'rgba(241,236,226,.7)');
          S.choices.forEach(function(c,i){var x=150+i*230;g.fillStyle=c.l[3];PP.ag.rr(g,x,220,210,110,10);g.fill();ag.mono(g,c.l[1].toUpperCase()+' ×'+c.l[2],x+105,240,12,'rgba(255,255,255,.8)');fitTxt(g,c.w,x+105,282,190,22,'#fff')})}
        else if(S.drawer&&S.drawer!==me(C)&&!S.end&&!S.revealW&&C.running){ag.mono(g,(S.dn||'')+' choisit un mot…',480,270,22,'rgba(20,18,16,.5)')}
        if(S.revealW)ag.txt(g,S.revealW.toUpperCase(),480,60,52,RED)}});
    function fitTxt(g,t,x,y,mw,size,col){var s=size;g.font='700 '+s+'px "IBM Plex Mono", monospace';while(s>11&&g.measureText(t).width>mw){s--;g.font='700 '+s+'px "IBM Plex Mono", monospace'}
      if(g.measureText(t).width<=mw){ag.mono(g,t,x,y,s,col);return}var w=t.split(' '),h=Math.ceil(w.length/2);ag.mono(g,w.slice(0,h).join(' '),x,y-9,s,col);ag.mono(g,w.slice(h).join(' '),x,y+11,s,col)}
    function whoBoxes(){var o=S.ms.opts||[],n=o.length,w=Math.min(180,(900-(n-1)*8)/Math.max(1,n)),x0=480-(n*w+(n-1)*8)/2,r=[];for(var i=0;i<n;i++)r.push([x0+i*(w+8),478,w,48]);return r}
    function voteBoxes(n){var cols=n<=4?n:n<=9?3:4,rows=Math.ceil(n/cols),w=Math.min(280,(900-(cols-1)*12)/cols),h=w*9/16+22;if(rows*(h+12)>440){h=(440-(rows-1)*12)/rows;w=(h-22)*16/9}
      var x0=480-(cols*w+(cols-1)*12)/2,y0=80+(440-(rows*h+(rows-1)*12))/2,r=[];for(var i=0;i<n;i++)r.push([x0+(i%cols)*(w+12),y0+Math.floor(i/cols)*(h+12),w,h]);return r}
    function drawMS(C,g,ms){var now=Date.now();
      if(ms.phase==='write'){ag.txt(g,'MOT SECRET',480,120,72,INK);ag.mono(g,'Écris un mot ou une petite phrase dans le champ sous le dessin.',480,190,16,INK);ag.mono(g,'Quelqu\'un d\'autre devra le dessiner… sans savoir que c\'est toi !',480,216,16,INK);
        ag.mono(g,ms.sent?'Ton mot : « '+ms.sent+' » ✓':'(bouton 🎲 pour une idée au hasard)',480,290,18,ms.sent?'#2f8a3a':'rgba(20,18,16,.5)');
        dots(g,ms.k||0,ms.of||1,480,370);ag.mono(g,(ms.k||0)+' / '+(ms.of||1)+' ont écrit leur mot',480,410,14,INK);return}
      if(ms.phase==='draw'){paint(g,S.strokes,1,1,0,0);g.fillStyle=INK;g.fillRect(0,0,960,40);fitTxt(g,'DESSINE : '+(ms.word||'').toUpperCase(),480,20,900,18,YEL);
        if(ms.done){g.fillStyle='rgba(20,18,16,.75)';g.fillRect(0,0,960,540);ag.txt(g,'ENVOYÉ !',480,230,64,CR);ag.mono(g,'On attend les autres · '+(ms.k||0)+' / '+(ms.of||1),480,300,16,CR)}return}
      if(ms.phase==='guess'||ms.phase==='rev'){var im=img(ms.img),aw=704,ah=396,ax=480-aw/2,ay=44;g.fillStyle=INK;g.fillRect(ax-4,ay-4,aw+8,ah+8);
        if(im&&im.complete&&im.naturalWidth)g.drawImage(im,ax,ay,aw,ah);else{g.fillStyle='#fffdf6';g.fillRect(ax,ay,aw,ah);ag.mono(g,ms.img?'Chargement…':'(pas de dessin envoyé)',480,ay+ah/2,16,'rgba(20,18,16,.5)')}
        ag.mono(g,'Dessin de '+(ms.dn||'?')+' · '+((ms.k||0)+1)+' / '+(ms.n||1),ax,22,14,INK,'left');
        if(ms.phase==='guess'){if(ms.isDrawer){g.fillStyle='rgba(20,18,16,.85)';g.fillRect(0,474,960,66);ag.mono(g,'C\'est ton dessin ! Les autres devinent… '+(ms.gk||0)+' / '+(ms.gof||'?'),480,507,16,CR);return}
          ag.mono(g,(ms.gk||0)+' / '+(ms.gof||'?')+' ont répondu',ax+aw,22,13,INK,'right');
          g.fillStyle='rgba(20,18,16,.92)';g.fillRect(0,468,960,72);ag.mono(g,ms.myTxt?'Ton mot : « '+ms.myTxt+' »':'Tape le mot sous le dessin, puis :',480,456,13,ms.myTxt?'#2f8a3a':INK);
          ag.mono(g,'QUI A ÉCRIT CE MOT ?',ax,456,12,RED,'left');
          whoBoxes().forEach(function(b,i){var o=ms.opts[i],on=ms.myWho===o.id;g.fillStyle=on?YEL:CR;g.fillRect(b[0],b[1],b[2],b[3]);fitTxt(g,o.name,b[0]+b[2]/2,b[1]+b[3]/2,b[2]-12,15,INK)});return}
        var r=ms.rev;g.fillStyle='rgba(20,18,16,.86)';g.fillRect(ax,ay+ah-150,aw,150);fitTxt(g,r.w.toUpperCase(),480,ay+ah-122,aw-40,30,YEL);
        ag.mono(g,'Mot proposé par '+r.an+(r.fooled?' · '+r.fooled+' joueur'+(r.fooled>1?'s':'')+' bluffé'+(r.fooled>1?'s':''):''),480,ay+ah-88,15,CR);
        var lines=r.gs.slice(0,4).map(function(x){return x[0]+' : « '+(x[1]||'…')+' » → '+(x[2]||'?')});lines.forEach(function(l,i){var ok=match((r.gs[i][1]||''),r.w);ag.mono(g,l,480,ay+ah-58+i*16,12,ok?GRN:'rgba(241,236,226,.75)')});return}
      if(ms.phase==='vote'){ag.txt(g,'VOTE POUR LE PLUS BEAU DESSIN',480,40,34,INK);ag.mono(g,(ms.vk||0)+' / '+(ms.vof||ms.dns.length)+' ont voté',480,66,13,'rgba(20,18,16,.6)');
        voteBoxes(ms.dns.length).forEach(function(b,i){var im=img(ms.imgs[i]),own=ms.dids[i]===me(C),on=ms.voted===i,ih=b[3]-22;g.fillStyle=on?RED:INK;g.fillRect(b[0]-3,b[1]-3,b[2]+6,b[3]+6);
          if(im&&im.complete&&im.naturalWidth)g.drawImage(im,b[0],b[1],b[2],ih);else{g.fillStyle='#fffdf6';g.fillRect(b[0],b[1],b[2],ih)}
          g.fillStyle=on?RED:INK;g.fillRect(b[0],b[1]+ih,b[2],22);fitTxt(g,(on?'★ ':'')+ms.dns[i]+(own?' (toi)':''),b[0]+b[2]/2,b[1]+ih+11,b[2]-8,12,CR);if(own){g.fillStyle='rgba(241,236,226,.45)';g.fillRect(b[0],b[1],b[2],ih)}});return}}
    function dots(g,k,n,x,y){var w=Math.min(40,600/Math.max(1,n));for(var i=0;i<n;i++){g.fillStyle=i<k?'#3fe09a':'rgba(20,18,16,.15)';g.beginPath();g.arc(x+(i-(n-1)/2)*w,y,12,0,7);g.fill()}}
  })();

  /* ================= BILLARD ================= */
  (function(){var CPOOL=null;function popPool(n){var e=document.querySelector('#v-pool .stage');if(!e)return;var d=document.createElement('div');d.className='ag-pop';d.style.fontSize='48px';d.textContent=n===8?'LA NOIRE !':'RENTRÉE !';e.appendChild(d);setTimeout(function(){d.remove()},1300)}
    var S,W=960,H=540,R=11,TX=60,TY=60,TW=840,TH=420,POCK=[[TX,TY],[TX+TW/2,TY-4],[TX+TW,TY],[TX,TY+TH],[TX+TW/2,TY+TH+4],[TX+TW,TY+TH]],PR=22;
    var COLS=['#f3c623','#1c5fa8','#e2361b','#6a2a8a','#ff8a3d','#2f8a3a','#7a1a1a','#141210','#f3c623','#1c5fa8','#e2361b','#6a2a8a','#ff8a3d','#2f8a3a','#7a1a1a'];
    function rack(){S.b=[{n:0,x:TX+TW*.25,y:TY+TH/2,vx:0,vy:0,in:false}];var order=[1,9,2,10,8,3,11,4,12,5,13,6,14,7,15],k=0,sx=TX+TW*.68;for(var c=0;c<5;c++)for(var r=0;r<=c;r++){S.b.push({n:order[k++],x:sx+c*R*1.75,y:TY+TH/2+(r-c/2)*R*2.02,vx:0,vy:0,in:false})}}
    function moving(){return S.b.some(function(b){return !b.in&&(Math.abs(b.vx)>2||Math.abs(b.vy)>2)})}
    function kind(n){return n===8?'8':n<8?'pleines':'rayées'}
    PP.arcade({id:'pool',
      setup:function(C){S={turn:0,grp:[null,null],shots:0,potted:[],drag:null,msg:'',ballInHand:false};rack();C.keysText('Clique sur la bille blanche et tire vers l\'arrière, relâche pour taper · plus tu tires loin, plus c\'est fort');
        C.over('Billard',C.mode==='duel'?'Chacun son tour. La première bille rentrée donne ton groupe (pleines ou rayées). Rentre toutes les tiennes puis la noire. Bille blanche rentrée = l\'autre la replace.':'Rentre les 15 billes en un minimum de coups. La noire en dernier !','Casser')},
      start:function(C){S.turn=0;S.grp=[null,null];S.shots=0;S.msg='';rack()},
      mouse:function(C,t,x,y){if(!C.running||moving())return;var cb=S.b[0];if(S.ballInHand&&t==='down'){if(x>TX+R&&x<TX+TW-R&&y>TY+R&&y<TY+TH-R&&!S.b.some(function(b){return b.n&&!b.in&&Math.hypot(b.x-x,b.y-y)<R*2.2})){cb.x=x;cb.y=y;cb.in=false;cb.vx=cb.vy=0;S.ballInHand=false}return}
        if(t==='down')S.drag={x:x,y:y,cx:x,cy:y};if(t==='move'&&S.drag){S.drag.cx=x;S.drag.cy=y}if(t==='move')S.mouse=[x,y];
        if(t==='up'&&S.drag){var dx=S.drag.x-S.drag.cx,dy=S.drag.y-S.drag.cy,l=Math.min(200,Math.hypot(dx,dy));if(l>6){var aim=S.mouse?Math.atan2(cb.y-S.drag.cy,cb.x-S.drag.cx):0;var a=Math.atan2(dy,dx),sp=l/200*1500;cb.vx=Math.cos(a)*sp;cb.vy=Math.sin(a)*sp;S.shots++;S.potted=[];S.firstHit=null;S.shot=true;sfx.play('hit')}S.drag=null}},
      step:function(C,dt){var n=8;for(var s=0;s<n;s++){var h=dt/n;S.b.forEach(function(b){if(b.in)return;b.x+=b.vx*h;b.y+=b.vy*h;
            if(b.x<TX+R){b.x=TX+R;b.vx=Math.abs(b.vx)*.8}if(b.x>TX+TW-R){b.x=TX+TW-R;b.vx=-Math.abs(b.vx)*.8}if(b.y<TY+R){b.y=TY+R;b.vy=Math.abs(b.vy)*.8}if(b.y>TY+TH-R){b.y=TY+TH-R;b.vy=-Math.abs(b.vy)*.8}
            POCK.forEach(function(p){if(!b.in&&Math.hypot(b.x-p[0],b.y-p[1])<PR){b.in=true;b.vx=b.vy=0;S.potted.push(b.n);sfx.play('win');if(PP.cur()==='pool'&&b.n)popPool(b.n)}})});
          for(var i=0;i<S.b.length;i++)for(var j=i+1;j<S.b.length;j++){var a=S.b[i],b2=S.b[j];if(a.in||b2.in)continue;var dx=b2.x-a.x,dy=b2.y-a.y,d=Math.hypot(dx,dy);if(d<R*2&&d>0){var nx=dx/d,ny=dy/d,ov=(R*2-d)/2;a.x-=nx*ov;a.y-=ny*ov;b2.x+=nx*ov;b2.y+=ny*ov;var rv=(a.vx-b2.vx)*nx+(a.vy-b2.vy)*ny;if(rv>0){a.vx-=rv*nx*.96;a.vy-=rv*ny*.96;b2.vx+=rv*nx*.96;b2.vy+=rv*ny*.96;if(rv>40)sfx.play('tick');if(a.n===0&&S.firstHit==null)S.firstHit=b2.n}}}}
        S.b.forEach(function(b){var f=Math.pow(.42,dt);b.vx*=f;b.vy*=f;if(Math.hypot(b.vx,b.vy)<4){b.vx=b.vy=0}});
        if(S.shot&&!moving()){S.shot=false;resolve(C)}
        var gt=S.grp[S.turn];C.hud(C.mode==='duel'?'<span'+(S.turn===0?' style="background:#e2361b;color:#fff"':'')+'>J1'+(S.grp[0]?' · '+S.grp[0]:'')+'</span><span'+(S.turn===1?' style="background:#3fa9ff;color:#fff"':'')+'>J2'+(S.grp[1]?' · '+S.grp[1]:'')+'</span>'+(S.msg?'<span>'+S.msg+'</span>':''):'<span>Coups <b>'+S.shots+'</b></span><span>Restantes <b>'+S.b.filter(function(b){return b.n&&!b.in}).length+'</b></span>'+(S.msg?'<span>'+S.msg+'</span>':''))},
      draw:function(C){var g=C.g;g.fillStyle='#2a1a10';g.fillRect(0,0,W,H);g.fillStyle='#5a3418';PP.ag.rr(g,TX-40,TY-40,TW+80,TH+80,26);g.fill();g.fillStyle='#1f6b45';g.fillRect(TX,TY,TW,TH);
        var gr=g.createRadialGradient(W/2,H/2,50,W/2,H/2,500);gr.addColorStop(0,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=gr;g.fillRect(TX,TY,TW,TH);
        g.strokeStyle='rgba(255,255,255,.15)';g.beginPath();g.moveTo(TX+TW*.25,TY);g.lineTo(TX+TW*.25,TY+TH);g.stroke();
        POCK.forEach(function(p){g.fillStyle='#0a0a0a';g.beginPath();g.arc(p[0],p[1],PR,0,7);g.fill()});
        S.b.forEach(function(b){if(b.in)return;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(b.x+3,b.y+4,R,0,7);g.fill();
          if(b.n===0){g.fillStyle='#fbf8f2';g.beginPath();g.arc(b.x,b.y,R,0,7);g.fill()}else{var c=COLS[b.n-1];if(b.n>8){g.fillStyle='#fbf8f2';g.beginPath();g.arc(b.x,b.y,R,0,7);g.fill();g.save();g.beginPath();g.arc(b.x,b.y,R,0,7);g.clip();g.fillStyle=c;g.fillRect(b.x-R,b.y-R*.55,R*2,R*1.1);g.restore()}else{g.fillStyle=c;g.beginPath();g.arc(b.x,b.y,R,0,7);g.fill()}
            g.fillStyle='#fff';g.beginPath();g.arc(b.x,b.y,R*.48,0,7);g.fill();g.font='700 9px "IBM Plex Mono"';g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';g.fillText(b.n,b.x,b.y+.5)}
          g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.arc(b.x-3,b.y-4,3,0,7);g.fill()});
        var cb=S.b[0];if(C.running&&!moving()&&!cb.in&&!S.ballInHand){var ang=S.drag?Math.atan2(S.drag.y-S.drag.cy,S.drag.x-S.drag.cx):S.mouse?Math.atan2(S.mouse[1]-cb.y,S.mouse[0]-cb.x):0,pull=S.drag?Math.min(200,Math.hypot(S.drag.x-S.drag.cx,S.drag.y-S.drag.cy)):0;
          g.strokeStyle='rgba(255,255,255,.35)';g.setLineDash([6,8]);g.beginPath();g.moveTo(cb.x,cb.y);g.lineTo(cb.x+Math.cos(ang)*600,cb.y+Math.sin(ang)*600);g.stroke();g.setLineDash([]);
          g.save();g.translate(cb.x,cb.y);g.rotate(ang+Math.PI);g.fillStyle='#c9a26a';g.fillRect(R+6+pull*.4,-3,300,6);g.fillStyle='#f1ece2';g.fillRect(R+6+pull*.4,-3,10,6);g.fillStyle='#3a2414';g.fillRect(R+220+pull*.4,-4,90,8);g.restore()}
        if(S.ballInHand)ag.mono(g,'Bille blanche en main : clique sur la table pour la poser',W/2,H-22,15,YEL)}});
    function resolve(C){var p=S.potted,cue=p.indexOf(0)>=0,eight=p.indexOf(8)>=0,left=function(grp){return S.b.filter(function(b){return b.n&&b.n!==8&&!b.in&&kind(b.n)===grp}).length};
      if(C.mode!=='duel'){if(eight&&S.b.some(function(b){return b.n&&b.n!==8&&!b.in})){C.stop();sfx.play('lose');C.over('Noire rentrée trop tôt','Perdu ! La noire doit être la dernière.','Rejouer');return}
        if(cue){S.ballInHand=true;S.b[0].in=true;S.msg='Blanche rentrée (+1 coup)';S.shots++}
        if(S.b.every(function(b){return !b.n||b.in})){C.stop();var nb=C.best('coups',S.shots,true);if(S.shots<=25)C.win();C.over('Table nettoyée !','En <b>'+S.shots+'</b> coups'+(nb?' · nouveau record !':''),'Rejouer')}return}
      var me=S.turn,mine=S.grp[me],keep=false;
      if(eight){var won=mine&&left(mine)===0&&!cue;C.stop();sfx.play(won?'win':'lose');var w=won?me:1-me;C.over('J'+(w+1)+' gagne !',won?'Noire rentrée proprement.':'Noire rentrée trop tôt ou avec une faute.','Rejouer');return}
      var balls=p.filter(function(n){return n&&n!==8});if(!mine&&balls.length){mine=S.grp[me]=kind(balls[0]);S.grp[1-me]=mine==='pleines'?'rayées':'pleines';S.msg='J'+(me+1)+' joue les '+mine}
      if(mine&&balls.some(function(n){return kind(n)===mine}))keep=true;
      if(cue){keep=false;S.ballInHand=true;S.b[0].in=true;S.msg='Faute : blanche rentrée'}
      if(!keep)S.turn=1-me}
  })();
})();

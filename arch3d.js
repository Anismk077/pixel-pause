/* Pixel Pause — Tir à l'arc 3D (v2) : un village en fête, en 3e personne, avec 5 stands de tir, une boutique d'arcs,
   des villageois, des ballons qui éclatent pour de vrai et 10 cibles cachées sur les maisons.
   - Solo : balade libre, sans chrono. Chaque stand = une série de 5 flèches, les records et les zgegcoins sont gardés.
   - En salon : concours de 3 minutes, tout le monde dans le même village, on voit les potes et leurs flèches.
   - Boutique d'arcs payée en zgegcoins : PP.text('ar-bows') = {o:[ids achetés], e:id équipé} (sauvegardé sur le compte).
   Le décor fixe est fusionné en quelques gros maillages (une poignée d'appels de dessin) pour rester léger. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!M3||!T)return;
  var net=PP.net,DESK=matchMedia('(hover:hover) and (pointer:fine)').matches,A={cur:null};PP._arch=A;
  var G=9.8,QUOTA=5,CONC=180,LIM=128,EDGE=133,PC={x:0,z:42},LK={x:98,z:18,r:19},MILL={x:-8,z:108},PVP=false; /* PC = centre de la place */
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,GRN=0x3fbf6a,PUR=0xa46bff,ORA=0xff8a3d,INK=0x141210,CR=0xf1ece2,WOOD=0x8a5a3a,DWOOD=0x5a3a24;
  var STANDS=[
    {n:'Débutant',d:'Une grande cible à 15 m',x:0,c:GRN,mult:1,tg:[{dx:0,z:-23,r:.95,y:1.5}]},
    {n:'Trois cibles',d:'À 15, 25 et 35 m',x:-28,c:BLU,mult:1,tg:[{dx:-2.4,z:-23,r:.8,y:1.5},{dx:2.2,z:-33,r:.8,y:1.6},{dx:-.6,z:-43,r:.8,y:1.7}]},
    {n:'Cible mobile',d:'Elle bouge, anticipe !',x:28,c:YEL,mult:1.5,tg:[{dx:0,z:-32,r:.9,y:1.5,mv:3.2}]},
    {n:'Ballons',d:'Éclate un max de ballons',x:56,c:RED,mult:1,ball:true},
    {n:'Longue distance',d:'Une cible à 60 m, points ×2',x:-56,c:PUR,mult:2,tg:[{dx:0,z:-66,r:1.25,y:1.9}]}];
  var SHOP={x:-9.5,z:13,a:Math.PI/2}; /* la boutique regarde la grande rue */

  /* ================= arcs de la boutique ================= */
  var BOWS=[
    {id:'',n:'Arc d\'apprenti',d:'Bois brut, le classique',p:0,kind:'long',wood:0x9a6438,grip:0x3a2a1e,str:0xf4efe6,fl:RED,tr:0xffffff,draw:.85,v:62},
    {id:'chene',n:'Arc en chêne verni',d:'Se bande plus vite',p:150,kind:'long',wood:0xc0843f,grip:0x7a2418,str:0xfff6dc,fl:BLU,tr:0xbfe3ff,draw:.7,v:66,tip:0xe8d8b0},
    {id:'bambou',n:'Arc de bambou',d:'Léger, avec ses nœuds clairs',p:280,kind:'long',wood:0xb8b04a,grip:0x4a3a1a,str:0xfafafa,fl:0x3f9a4a,tr:0xd8f0a0,draw:.66,v:69,tip:0x6a5a20,bagues:0xe8e0a0},
    {id:'compet',n:'Recurve de compétition',d:'Viseur et stabilisateur, tir plus tendu',p:400,kind:'recurve',wood:0x222226,grip:RED,str:0xfafafa,fl:YEL,tr:0xfff0a0,draw:.62,v:74,stab:true},
    {id:'neon',n:'Arc néon',d:'Branches lumineuses, traits cyan',p:700,kind:'recurve',wood:0x3fe0ff,grip:0x17120e,str:0xff5ac8,fl:0xff5ac8,tr:0x3fe0ff,draw:.58,v:76,stab:true,em:0x1a90b0},
    {id:'elfe',n:'Arc elfique',d:'Bois blanc et feuilles d\'or',p:1000,kind:'elf',wood:0xf2eee2,grip:0x2e7d4f,str:0xffe9a8,fl:0x3fe09a,tr:0x9effc8,draw:.55,v:78,gold:true},
    {id:'givre',n:'Arc de givre',d:'Taillé dans la glace, flèches gelées',p:1700,kind:'dragon',wood:0x9fe0ff,grip:0x1c2a5a,str:0xffffff,fl:0xeaf8ff,tr:0xb8f0ff,draw:.52,v:80,em:0x1a5a80,pic:0xeafaff,gem:0x3fe0ff},
    {id:'dragon',n:'Arc du dragon',d:'Écailles rouges et flèches de feu',p:2500,kind:'dragon',wood:0x8a1410,grip:0x1a1a1a,str:0xffb347,fl:ORA,tr:0xff7a1a,draw:.5,v:82,glow:true}];
  var BOW_BY={};BOWS.forEach(function(b){BOW_BY[b.id]=b});
  function bowData(){var o=null;try{o=JSON.parse(PP.text('ar-bows'))}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];o.o=o.o.filter(function(id){return BOW_BY[id]&&id});if(o.e&&o.o.indexOf(o.e)<0)o.e='';return o}
  function bowSave(o){PP.text('ar-bows',JSON.stringify({o:o.o,e:o.e||''}))}
  function bowOwns(id){return !id||bowData().o.indexOf(id)>=0}
  function bowEq(){return bowData().e||''}
  function coins(){return Math.max(0,Math.round(PP.zg?PP.zg.coins():(+PP.store('zg')||0)))}
  function addCoins(n){if(!(n>0))return;PP.store('zg',coins()+n);try{PP.zg&&PP.zg.refresh()}catch(e){}}

  /* ================= petits sons (arc, ballon) ================= */
  var AC=null,MG=null;
  function ac(){if(PP.sfx&&PP.sfx.muted)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.connect(AC.destination)}catch(e){AC=null}}if(AC){MG.gain.value=.25*((PP.settings&&PP.settings.vol!=null?PP.settings.vol:80)/80);if(AC.state==='suspended')AC.resume()}return AC}
  function nz(dur,vol,f,type,delay){var c=ac();if(!c)return;var t=c.currentTime+(delay||0),n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
    var s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=b;fl.type=type||'bandpass';fl.frequency.value=f||1200;g.gain.value=vol;s.connect(fl);fl.connect(g);g.connect(MG);s.start(t)}
  function tn(type,f0,f1,dur,vol,delay){var c=ac();if(!c)return;var t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(MG);o.start(t);o.stop(t+dur+.02)}
  var SND={
    creak:function(){tn('triangle',90,140,.25,.12)},
    twang:function(){tn('triangle',180,70,.22,.55);nz(.08,.5,2500,'highpass')},
    whoosh:function(){nz(.35,.25,900,'bandpass')},
    thud:function(){nz(.1,.9,400,'lowpass');tn('sine',140,60,.12,.5)},
    pop:function(){nz(.06,1.2,3000,'highpass');tn('square',900,200,.05,.25)},
    ding:function(){tn('sine',1320,1320,.35,.35);tn('sine',1980,1980,.3,.2,.05)},
    coin:function(){tn('square',988,988,.07,.18);tn('square',1319,1319,.16,.18,.07)}};
  function snd(n){try{SND[n]()}catch(e){}}

  /* ================= textures dessinées ================= */
  function tex(w,h,fn,rep){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping}return t}
  function speck(g,w,h,n,cols,s){for(var i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(Math.random()*w,Math.random()*h,s||2,s||2)}}
  var TX={
    grass:function(){return tex(256,256,function(g,w,h){g.fillStyle='#7db35f';g.fillRect(0,0,w,h);for(var i=0;i<2600;i++){var x=Math.random()*w,y=Math.random()*h,l=3+Math.random()*5;g.strokeStyle=['#6aa04f','#8cc06a','#76ad58','#93c873','#5f9646'][i%5];g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*2-1,y-l);g.stroke()}},true)},
    cobble:function(){return tex(256,256,function(g,w,h){g.fillStyle='#8f877a';g.fillRect(0,0,w,h);var s=32;for(var r=0;r<8;r++)for(var c=-1;c<9;c++){var x=c*s+(r%2?s/2:0),y=r*s,v=Math.floor(170+Math.random()*45);g.fillStyle='rgb('+v+','+(v-8)+','+(v-22)+')';g.beginPath();g.roundRect?g.roundRect(x+2,y+2,s-4,s-4,7):g.rect(x+2,y+2,s-4,s-4);g.fill()}speck(g,w,h,500,['rgba(0,0,0,.08)','rgba(255,255,255,.08)'])},true)},
    dirt:function(){return tex(256,256,function(g,w,h){g.fillStyle='#cdb47f';g.fillRect(0,0,w,h);speck(g,w,h,3000,['#bfa36c','#d8c294','#b8995f','#e0cda0'],3)},true)},
    lane:function(){return tex(64,256,function(g,w,h){for(var i=0;i<4;i++){g.fillStyle=i%2?'#86bd64':'#97cb75';g.fillRect(0,i*64,w,64)}speck(g,w,h,500,['#7bb35a','#a2d282'],2)},true)},
    straw:function(){return tex(128,128,function(g,w,h){g.fillStyle='#e2c25a';g.fillRect(0,0,w,h);for(var i=0;i<900;i++){g.strokeStyle=['#c9a53f','#f0d77c','#b8932e','#f6e49a'][i%4];g.lineWidth=1;var x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*14-7,y+Math.random()*4-2);g.stroke()}},true)},
    plaster:function(){return tex(128,128,function(g,w,h){g.fillStyle='#ffffff';g.fillRect(0,0,w,h);speck(g,w,h,900,['#ece8e0','#f4f1ea','#e2ddd2'],3)},true)},
    roof:function(){return tex(128,128,function(g,w,h){g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(var r=0;r<8;r++){for(var c=-1;c<9;c++){var x=c*16+(r%2?8:0),y=r*16;g.fillStyle=Math.random()<.5?'#f2f2f2':'#e4e4e4';g.beginPath();g.arc(x+8,y+4,8,0,Math.PI);g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.5;g.stroke()}g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,r*16+15,w,1.5)}},true)},
    wood:function(){return tex(128,128,function(g,w,h){g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(var i=0;i<6;i++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,i*21.3,w,1.5);for(var j=0;j<10;j++){g.strokeStyle='rgba(90,50,20,.12)';g.beginPath();var y=i*21.3+3+Math.random()*16;g.moveTo(0,y);g.bezierCurveTo(40,y+2,80,y-2,w,y+1);g.stroke()}}},true)},
    target:function(){return tex(256,256,function(g){var cols=['#f6f2ea','#f6f2ea','#1b1a1e','#1b1a1e','#2f8fe0','#2f8fe0','#e2361b','#e2361b','#f3c623','#f3c623'];for(var i=0;i<10;i++){g.beginPath();g.arc(128,128,127-i*12.7,0,Math.PI*2);g.fillStyle=cols[i];g.fill();g.lineWidth=1.2;g.strokeStyle=i===2||i===3?'#6a6a6a':'#1b1a1e';g.stroke()}g.beginPath();g.moveTo(124,128);g.lineTo(132,128);g.moveTo(128,124);g.lineTo(128,132);g.strokeStyle='#1b1a1e';g.stroke()})},
    awning:function(col){var hx='#'+('00000'+col.toString(16)).slice(-6);return tex(128,64,function(g,w,h){for(var i=0;i<8;i++){g.fillStyle=i%2?'#f7f3ea':hx;g.fillRect(i*16,0,16,h)}g.fillStyle='rgba(0,0,0,.07)';g.fillRect(0,h-6,w,6)},true)},
    sign:function(txt,sub,col){var hx='#'+('00000'+col.toString(16)).slice(-6);return tex(512,128,function(g,w,h){g.fillStyle='#f1ece2';g.fillRect(0,0,w,h);g.fillStyle=hx;g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);g.fillStyle='#141210';g.font='700 52px Anton, Impact, "Arial Black", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,sub?54:66);if(sub){g.font='600 24px "IBM Plex Mono", monospace';g.fillStyle='#5a544a';g.fillText(sub,w/2,98)}g.strokeStyle='#141210';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6)})},
    marker:function(txt,col){var hx='#'+('00000'+col.toString(16)).slice(-6);return tex(128,160,function(g){g.fillStyle=hx;g.beginPath();g.arc(64,64,56,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(34,104);g.lineTo(94,104);g.lineTo(64,154);g.closePath();g.fill();g.lineWidth=7;g.strokeStyle='#141210';g.beginPath();g.arc(64,64,56,0,Math.PI*2);g.stroke();g.fillStyle='#ffffff';g.font='700 64px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,64,68)})},
    name:function(txt){return tex(256,64,function(g,w,h){g.font='700 30px "IBM Plex Mono", monospace';var tw=Math.min(w-8,g.measureText(txt).width+24);g.fillStyle='rgba(20,18,16,.78)';g.fillRect((w-tw)/2,10,tw,44);g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,33)})}};

  /* ================= décor fusionné =================
     On empile des pièces (géométrie + matrice + couleur) par matière, puis on fusionne tout en un seul maillage par matière. */
  var UG={};function ug(k,f){return UG[k]||(UG[k]=f())}
  var GBOX=function(){return ug('box',function(){return new T.BoxGeometry(1,1,1)})};
  function GCYL(seg,top){return ug('cyl'+seg+'_'+top,function(){return new T.CylinderGeometry(top==null?1:top,1,1,seg)})}
  function GSPH(d){return ug('sph'+d,function(){return new T.IcosahedronGeometry(1,d)})}
  function GCONE(seg){return ug('cone'+seg,function(){return new T.ConeGeometry(1,1,seg)})}
  var _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_s=new T.Vector3();
  function Bld(){this.L={};this.F=new T.Matrix4()}
  Bld.prototype.frame=function(x,z,a,y){this.F.makeRotationY(a||0);this.F.setPosition(x,y||0,z);return this};
  Bld.prototype.world=function(){this.F.identity();return this};
  Bld.prototype.put=function(k,geo,col,x,y,z,sx,sy,sz,rx,ry,rz){_e.set(rx||0,ry||0,rz||0,'YXZ');_q.setFromEuler(_e);_m.compose(_v.set(x,y,z),_q,_s.set(sx,sy,sz));var m=this.F.clone().multiply(_m);(this.L[k]=this.L[k]||[]).push({g:geo,m:m,c:col==null?0xffffff:col})};
  Bld.prototype.box=function(k,col,w,h,d,x,y,z,rx,ry,rz){this.put(k,GBOX(),col,x,y,z,w,h,d,rx,ry,rz)};
  Bld.prototype.cyl=function(k,col,r,h,x,y,z,seg,top,rx,ry,rz){this.put(k,GCYL(seg||10,top),col,x,y,z,r,h,r,rx,ry,rz)};
  Bld.prototype.sph=function(k,col,r,x,y,z,d,sx,sy,sz){this.put(k,GSPH(d==null?1:d),col,x,y,z,r*(sx||1),r*(sy||1),r*(sz||1))};
  Bld.prototype.cone=function(k,col,r,h,x,y,z,seg,rx,ry,rz){this.put(k,GCONE(seg||8),col,x,y,z,r,h,r,rx,ry,rz)};
  Bld.prototype.geo=function(k,geo,col,x,y,z,rx,ry,rz,s){this.put(k,geo,col,x,y,z,s||1,s||1,s||1,rx,ry,rz)};
  function merge(list,planar){var n=0,tmp=[];list.forEach(function(o){var g=o.g.index?o.g.toNonIndexed():o.g.clone();g.applyMatrix4(o.m);tmp.push(g);n+=g.attributes.position.count});
    var pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),col=new Float32Array(n*3),off=0,c=new T.Color();
    tmp.forEach(function(g,i){var P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,cnt=P.count;pos.set(P.array,off*3);if(N)nor.set(N.array,off*3);c.setHex(list[i].c);
      for(var j=0;j<cnt;j++){var q=off+j;col[q*3]=c.r;col[q*3+1]=c.g;col[q*3+2]=c.b;if(planar){uv[q*2]=P.array[j*3]*planar;uv[q*2+1]=P.array[j*3+2]*planar}else if(U){uv[q*2]=U.array[j*2];uv[q*2+1]=U.array[j*2+1]}}
      off+=cnt;g.dispose()});
    var G2=new T.BufferGeometry();G2.setAttribute('position',new T.BufferAttribute(pos,3));G2.setAttribute('normal',new T.BufferAttribute(nor,3));G2.setAttribute('uv',new T.BufferAttribute(uv,2));G2.setAttribute('color',new T.BufferAttribute(col,3));G2.computeBoundingSphere();return G2}
  function flush(S,B,M){Object.keys(B.L).forEach(function(k){var d=M[k];if(!d){console.warn('arch: matière inconnue',k);return}var me=new T.Mesh(merge(B.L[k],d.planar),d.mat);me.castShadow=!!d.cast;me.receiveShadow=d.recv!==false;me.matrixAutoUpdate=false;S.scene.add(me)});B.L={}}
  function mats(S){var t=S.tx,M={};function st(o){return new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.85},o))}
    var c=st();M.c={mat:c,cast:true};M.cn={mat:c,cast:false};
    M.glass={mat:st({roughness:.15,metalness:.4})};M.emit={mat:new T.MeshBasicMaterial({vertexColors:true})};
    M.metal={mat:st({roughness:.35,metalness:.6}),cast:true};
    M.wall={mat:st({map:t.plaster}),cast:true};M.roof={mat:st({map:t.roof}),cast:true};M.wood={mat:st({map:t.wood}),cast:true};
    M.straw={mat:st({map:t.straw}),cast:true};M.tgt={mat:new T.MeshStandardMaterial({map:t.target,roughness:.7}),cast:false};
    M.cob={mat:st({map:t.cobble,roughness:.95}),planar:.5,cast:false};M.dirt={mat:st({map:t.dirt,roughness:1}),planar:.25,cast:false};M.lane={mat:st({map:t.lane,roughness:1}),planar:.125,cast:false};
    M.leaf={mat:st({flatShading:true,roughness:.9}),cast:true};
    STANDS.forEach(function(s,i){M['aw'+i]={mat:st({map:TX.awning(s.c)}),cast:true}});M.awS={mat:st({map:TX.awning(0x2f6bff)}),cast:true};M.awM={mat:st({map:TX.awning(0xff8a3d)}),cast:true};M.awM2={mat:st({map:TX.awning(0x3fbf6a)}),cast:true};
    return M}

  /* ================= collisions : boîtes orientées (x, z, angle, demi-largeur, demi-profondeur, hauteur) ================= */
  function col(S,x,z,a,hw,hd,h,y0){var c={x:x,z:z,c:Math.cos(a||0),s:Math.sin(a||0),hw:hw,hd:hd,h:h,y0:y0||0};S.col.push(c);return c}
  function inCol(c,x,y,z,pad){if(y>c.h||y<c.y0)return false;var dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;return Math.abs(lx)<c.hw+(pad||0)&&Math.abs(lz)<c.hd+(pad||0)}
  function pushOut(S,x,z,y,rad){for(var i=0;i<S.col.length;i++){var c=S.col[i];if(y>=c.h-.05||y+1.7<c.y0)continue;var dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c,cx=K.clamp(lx,-c.hw,c.hw),cz=K.clamp(lz,-c.hd,c.hd),ex=lx-cx,ez=lz-cz,d=Math.hypot(ex,ez);
      if(d<rad){if(d<1e-4){var px=c.hw-Math.abs(lx),pz=c.hd-Math.abs(lz);if(px<pz){ex=Math.sign(lx)||1;ez=0;cx=Math.sign(lx)*c.hw}else{ez=Math.sign(lz)||1;ex=0;cz=Math.sign(lz)*c.hd}d=1}lx=cx+ex/d*rad;lz=cz+ez/d*rad;x=c.x+lx*c.c+lz*c.s;z=c.z-lx*c.s+lz*c.c}}
    var dl=Math.hypot(x-LK.x,z-LK.z),lr=LK.r-1.2;if(dl<lr&&!(x<LK.x-lr+7&&Math.abs(z-LK.z)<1.4)){x=LK.x+(x-LK.x)/dl*lr;z=LK.z+(z-LK.z)/dl*lr}
    return [K.clamp(x,-LIM,LIM),K.clamp(z,-LIM,LIM)]}
  function rayCol(c,o,d){var ox=o.x-c.x,oz=o.z-c.z,lx=ox*c.c-oz*c.s,lz=ox*c.s+oz*c.c,dx=d.x*c.c-d.z*c.s,dz=d.x*c.s+d.z*c.c,t0=-1e9,t1=1e9;
    function slab(o,d,a,b){if(Math.abs(d)<1e-9)return o>=a&&o<=b;var u=(a-o)/d,v=(b-o)/d;if(u>v){var w=u;u=v;v=w}t0=Math.max(t0,u);t1=Math.min(t1,v);return t0<=t1}
    if(!slab(lx,dx,-c.hw,c.hw)||!slab(lz,dz,-c.hd,c.hd)||!slab(o.y,d.y,c.y0,c.h))return -1;return t0>0?t0:-1}

  /* ================= modèles : arc, flèche, carquois ================= */
  function std(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o||{}))}
  function bowMesh(def){def=def||BOWS[0];var g=new T.Group(),wood=std(def.wood,{roughness:.45,metalness:def.kind==='recurve'?.3:0}),pts=[],H=.74,br=-.17;
    if(def.glow||def.em)wood.emissive=new T.Color(def.em||0x3a0400);
    for(var i=0;i<=16;i++){var y=-H+i/16*2*H,u=Math.abs(y)/H,z;
      if(def.kind==='long')z=.17-u*u*.17;else{z=.2-u*u*.24;if(u>.82)z+=(u-.82)*1.1}
      pts.push(new T.Vector3(0,y,z+br))}
    var cur=new T.CatmullRomCurve3(pts),lim=new T.Mesh(new T.TubeGeometry(cur,32,def.kind==='long'?.019:.016,6,false),wood);g.add(lim);
    var tipT=pts[16],tipB=pts[0];
    var riser=new T.Mesh(new T.BoxGeometry(.045,.36,.07),std(def.kind==='recurve'?0x2a2a30:def.wood,{roughness:.4,metalness:def.kind==='recurve'?.5:0}));riser.position.set(0,0,.03+br+.17);g.add(riser);
    var grip=new T.Mesh(new T.CylinderGeometry(.032,.032,.15,10),std(def.grip,{roughness:.9}));grip.position.set(0,-.02,.03+br+.17);g.add(grip);
    var tipM=std(def.tip||(def.gold?0xe8c25a:def.wood),{metalness:def.gold?.7:0,roughness:.35});[tipT,tipB].forEach(function(p){var t=new T.Mesh(new T.SphereGeometry(.026,8,6),tipM);t.position.copy(p);g.add(t)});
    if(def.stab){var st=new T.Mesh(new T.CylinderGeometry(.012,.012,.55,8),std(0x111111,{metalness:.6,roughness:.3}));st.rotation.x=Math.PI/2;st.position.set(0,-.08,.27+.03+br+.17);g.add(st);var w=new T.Mesh(new T.CylinderGeometry(.03,.03,.06,10),std(RED,{metalness:.4}));w.rotation.x=Math.PI/2;w.position.set(0,-.08,.56+.03+br+.17);g.add(w);
      var sight=new T.Mesh(new T.BoxGeometry(.012,.012,.14),std(0x111111));sight.position.set(-.03,.14,.1+.03+br+.17);g.add(sight);var pin=new T.Mesh(new T.SphereGeometry(.012,8,6),new T.MeshBasicMaterial({color:0x3fe09a}));pin.position.set(-.03,.14,.17+.03+br+.17);g.add(pin)}
    if(def.bagues){var bm=std(def.bagues);[-.6,-.42,-.25,.25,.42,.6].forEach(function(y){var u=Math.abs(y)/H,r=new T.Mesh(new T.TorusGeometry(.021,.006,6,12),bm);r.rotation.x=Math.PI/2;r.position.set(0,y,.17-u*u*.17+br);g.add(r)})}
    if(def.kind==='elf'){var lf=std(0xe8c25a,{metalness:.75,roughness:.3});[1,-1].forEach(function(s){for(var j=0;j<3;j++){var l=new T.Mesh(new T.SphereGeometry(.05,8,6),lf);l.scale.set(.25,1,.5);l.position.set(0,s*(.42+j*.1),.09-j*.04+br+.17-.17*(.42+j*.1)/H);l.rotation.x=s*(.6+j*.2);g.add(l)}})}
    if(def.kind==='dragon'){var sc=std(def.pic||0x2a0505,{roughness:.4});for(var k=0;k<9;k++){var y2=-.6+k*.15,u2=Math.abs(y2)/H,sp=new T.Mesh(new T.ConeGeometry(.022,.08,5),sc);sp.position.set(0,y2,.2-u2*u2*.24+br+.03);sp.rotation.x=Math.PI/2;g.add(sp)}
      var gem=new T.Mesh(new T.OctahedronGeometry(.035),new T.MeshBasicMaterial({color:def.gem||0xffa31a}));gem.position.set(0,.12,.07+br+.17);g.add(gem)}
    var sg=new T.BufferGeometry().setFromPoints([tipT.clone(),new T.Vector3(0,0,tipT.z),tipB.clone()]),str=new T.Line(sg,new T.LineBasicMaterial({color:def.str}));g.add(str);
    g.userData={str:str,tipT:tipT,tipB:tipB,def:def};g.traverse(function(m){if(m.isMesh)m.castShadow=true});return g}
  function setString(bow,nockLocal){var u=bow.userData,a=u.str.geometry.attributes.position;a.setXYZ(0,u.tipT.x,u.tipT.y,u.tipT.z);a.setXYZ(1,nockLocal?nockLocal.x:0,nockLocal?nockLocal.y:0,nockLocal?nockLocal.z:u.tipT.z);a.setXYZ(2,u.tipB.x,u.tipB.y,u.tipB.z);a.needsUpdate=true;u.str.geometry.computeBoundingSphere()}
  var ARW=null;function arrowParts(){if(ARW)return ARW;ARW={shaft:new T.CylinderGeometry(.013,.013,.86,6),tip:new T.ConeGeometry(.028,.1,6),vane:new T.BoxGeometry(.005,.055,.15),nock:new T.CylinderGeometry(.016,.016,.04,6),shM:std(0xd8b27a,{roughness:.5}),tipM:std(0x9a9aa2,{metalness:.8,roughness:.25})};return ARW}
  function arrowMesh(def){var P=arrowParts(),g=new T.Group(),sh=new T.Mesh(P.shaft,P.shM);sh.rotation.x=Math.PI/2;g.add(sh);var tp=new T.Mesh(P.tip,def&&def.glow?new T.MeshBasicMaterial({color:0xffa31a}):P.tipM);tp.rotation.x=Math.PI/2;tp.position.z=.48;g.add(tp);
    var vm=std(def?def.fl:RED,{roughness:.7});[0,2.094,4.188].forEach(function(a){var v=new T.Mesh(P.vane,vm);v.position.set(Math.cos(a)*.022,Math.sin(a)*.022,-.34);v.rotation.z=a+Math.PI/2;g.add(v)});var nk=new T.Mesh(P.nock,vm);nk.rotation.x=Math.PI/2;nk.position.z=-.44;g.add(nk);
    g.traverse(function(m){if(m.isMesh)m.castShadow=true});return g}
  function quiver(p,def){var t=p.P&&p.P.torso;if(!t)return;var q=new T.Group(),leather=std(0x6a3a1e,{roughness:.8});var b=new T.Mesh(new T.CylinderGeometry(.075,.06,.5,10),leather);q.add(b);var rim=new T.Mesh(new T.TorusGeometry(.075,.012,6,14),std(0x3a2010));rim.rotation.x=Math.PI/2;rim.position.y=.25;q.add(rim);
    var vm=std(def?def.fl:RED,{roughness:.7});for(var i=0;i<5;i++){var f=new T.Mesh(new T.BoxGeometry(.012,.1,.04),vm);f.position.set(Math.cos(i*1.3)*.035,.31,Math.sin(i*1.3)*.035);f.rotation.y=i;q.add(f)}
    q.position.set(.12,.45,.2);q.rotation.z=-.45;t.add(q);q.traverse(function(m){if(m.isMesh)m.castShadow=true});return q}

  /* ================= le monde ================= */
  function houseAt(S,B,x,z,a,w,d,h,wall,roof,o){o=o||{};B.frame(x,z,a);var rh=Math.min(w,d)*.42+.8;
    B.box('cn',0x8a8378,w+.2,.6,d+.2,0,.3,0);B.box('wall',wall,w,h,d,0,h/2+.3,0);
    var tb=0x4a3020;[-1,1].forEach(function(s){B.box('cn',tb,.18,h,.18,s*(w/2),h/2+.3,d/2+.01);B.box('cn',tb,.18,h,.18,s*(w/2),h/2+.3,-d/2-.01)});
    [d/2+.02,-d/2-.02].forEach(function(zz){B.box('cn',tb,w,.16,.12,0,h*.48+.3,zz);B.box('cn',tb,w,.16,.12,0,h+.22,zz);if(h>4.5){B.box('cn',tb,.14,h*.52,.12,-w/4,h*.74+.3,zz,0,0,.55);B.box('cn',tb,.14,h*.52,.12,w/4,h*.74+.3,zz,0,0,-.55)}});
    /* toit à deux pans : on extrude un triangle */
    var sh=new T.Shape();sh.moveTo(-d/2-.5,0);sh.lineTo(d/2+.5,0);sh.lineTo(0,rh);sh.closePath();var rg=ug('roof'+w+'_'+d+'_'+rh,function(){var g2=new T.ExtrudeGeometry(sh,{depth:w+.7,bevelEnabled:false});g2.rotateY(Math.PI/2);g2.translate(-(w+.7)/2,0,0);return g2});
    B.geo('roof',rg,roof,0,h+.3,0);B.box('cn',0x3a2a22,w+.8,.22,.22,0,h+.3+rh-.04,0);
    if(o.chim!==false)B.box('c',0x9a6a52,.7,1.8,.7,w*.25,h+.3+rh*.6,-d*.15);
    /* fenêtres, volets, jardinières */
    var sc=[0x2f6b4a,0x2a4a7a,0x8a2a22,0x6a4a8a][o.v||0];
    [d/2+.06,-d/2-.06].forEach(function(zz,f){var nW=w>7.5?3:2;for(var i=0;i<nW;i++){var wx=(i-(nW-1)/2)*(w/nW);
      [h*.74+.3,f===1||Math.abs(wx)>.9||o.noDoor?h*.26+.3:null].forEach(function(wy){if(wy==null)return;B.box('cn',0xf4efe6,1.05,1.25,.08,wx,wy,zz);B.box('glass',0x2b3e55,.85,1.05,.1,wx,wy,zz);B.box('cn',0xf4efe6,.06,1.05,.12,wx,wy,zz);B.box('cn',sc,.42,1.15,.06,wx-.75,wy,zz);B.box('cn',sc,.42,1.15,.06,wx+.75,wy,zz);
        if(wy>h*.5&&(i+f)%2===0){B.box('wood',0x7a4a2a,1.1,.22,.3,wx,wy-.72,zz+(zz>0?.12:-.12));for(var k=0;k<5;k++)B.sph('cn',[RED,YEL,0xff7ab8,0xffffff,PUR][(k+i)%5],.1,wx-.4+k*.2,wy-.52,zz+(zz>0?.14:-.14),0)}})}});
    if(!o.noDoor){B.box('wood',0x6a3a22,1.3,2.2,.12,0,1.4,d/2+.06);B.box('cn',0x4a3020,1.6,.18,.16,0,2.55,d/2+.08);B.sph('metal',0xe8c25a,.06,.42,1.35,d/2+.14,0);B.box('cn',0x9a948a,1.8,.3,.8,0,.15,d/2+.4)}
    col(S,x,z,a,w/2+.1,d/2+.1,h+.3+rh*.7)}
  function tree(B,x,z,s,kind){B.world();if(kind===1){B.cyl('c',0x6a4a2a,.18*s,1.2*s,x,.6*s,z,6);for(var i=0;i<3;i++)B.cone('leaf',[0x2f6b3a,0x3a7a42,0x2a5f34][i],(1.5-i*.35)*s,(1.6)*s,x,(1.6+i*1.05)*s,z,7);return}
    B.cyl('c',0x7a5232,.17*s,1.8*s,x,.9*s,z,6,.7);var cs=[0x4f8a3a,0x5f9a44,0x4a7f34,0x6aa64c];B.sph('leaf',cs[Math.floor(Math.random()*4)],1.25*s,x,2.5*s,z,1,1,.85,1);B.sph('leaf',cs[Math.floor(Math.random()*4)],.85*s,x+.6*s,3.1*s,z+.2*s,1);B.sph('leaf',cs[Math.floor(Math.random()*4)],.8*s,x-.5*s,2.9*s,z-.4*s,1)}
  function lamp(B,x,z){B.world();B.cyl('c',0x2a2a2e,.07,3.4,x,1.7,z,8);B.cyl('c',0x2a2a2e,.18,.25,x,.12,z,8);B.box('c',0x2a2a2e,.36,.08,.36,x,3.45,z);B.box('emit',0xffe7a0,.26,.34,.26,x,3.25,z);B.cone('c',0x2a2a2e,.28,.25,x,3.62,z,4,0,Math.PI/4)}
  function bench(B,x,z,a){B.frame(x,z,a);B.box('wood',0x9a6a3a,1.8,.08,.5,0,.48,0);B.box('wood',0x9a6a3a,1.8,.4,.06,0,.75,.22,-.15);[-.75,.75].forEach(function(s){B.box('c',0x2a2a2e,.06,.48,.45,s,.24,0)})}
  function stall(S,B,x,z,a,aw,goods){B.frame(x,z,a);[[-1.4,-.9],[1.4,-.9],[-1.4,.9],[1.4,.9]].forEach(function(q){B.box('wood',0x8a5a3a,.12,2.6,.12,q[0],1.3,q[1])});
    B.box('wood',0xa87a4a,3,.9,.9,0,.45,.6);B.box('cn',0xf1ece2,3.1,.06,1,0,.93,.6);B.box(aw,null,3.3,.1,2.3,0,2.7,.15,-.18);for(var i=0;i<8;i++)B.cone(aw,null,.2,.3,-1.45+i*.41,2.38,1.36,3,Math.PI);
    for(var j=0;j<9;j++)B.sph('cn',goods[j%goods.length],.13,-1.1+(j%5)*.5,1.08,.45+Math.floor(j/5)*.3,1);B.box('wood',0x9a6a3a,.6,.4,.5,1.9,.2,.9);col(S,x,z,a,1.55,1,2.5)}
  function hay(S,B,x,z,a,stack){B.frame(x,z,a);B.box('straw',0xffffff,1.4,.7,.8,0,.35,0);if(stack)B.box('straw',0xf6efe0,1.4,.7,.8,.3,1.05,0);col(S,x,z,a,.7,.4,stack?1.4:.7)}

  function buildWorld(S){var B=new Bld(),M=S.M=mats(S),r=K.rnd;
    /* sol, routes, place */
    S.tx.grass.repeat.set(250,250);var gr=new T.Mesh(new T.PlaneGeometry(1000,1000),new T.MeshStandardMaterial({map:S.tx.grass,roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;S.scene.add(gr);S.ground=gr;
    B.world();B.cyl('cob',0xffffff,21,.06,PC.x,.03,PC.z,40);B.box('cob',0xffffff,7,.06,30,0,.03,10);
    var ring=new T.RingGeometry(31,35.5,64,1);ring.rotateX(-Math.PI/2);B.geo('cob',ring,0xe8e2d8,PC.x,.035,PC.z);
    B.box('dirt',0xffffff,130,.05,6,0,.025,-1);B.box('dirt',0xffffff,6,.05,14,-44,.025,8);B.box('dirt',0xffffff,6,.05,14,44,.025,8);
    /* fontaine */
    B.cyl('c',0xb9b2a6,3.3,.8,PC.x,.4,PC.z,24);B.cyl('c',0xcfc8bb,3.45,.12,PC.x,.82,PC.z,24);B.cyl('c',0xb9b2a6,.45,2.4,PC.x,1.4,PC.z,12);B.cyl('c',0xb9b2a6,1.3,.25,PC.x,2.55,PC.z,16,.8);B.sph('c',0xb9b2a6,.35,PC.x,3,PC.z,1);col(S,PC.x,PC.z,0,3.2,3.2,1.1);
    var wtr=new T.Mesh(new T.CylinderGeometry(3.05,3.05,.08,28),new T.MeshStandardMaterial({color:0x4aa3d8,roughness:.1,metalness:.2,transparent:true,opacity:.85}));wtr.position.set(PC.x,.72,PC.z);S.scene.add(wtr);S.water=wtr;
    var jet=new T.Mesh(new T.ConeGeometry(.9,1.6,16,1,true),new T.MeshBasicMaterial({color:0xcfeaff,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}));jet.position.set(PC.x,1.95,PC.z);jet.rotation.x=Math.PI;S.scene.add(jet);S.jet=jet;
    for(var i=0;i<12;i++){var fa=i/12*Math.PI*2;B.sph('cn',[RED,YEL,0xff7ab8,0xffffff,PUR,ORA][i%6],.14,PC.x+Math.cos(fa)*4,.2,PC.z+Math.sin(fa)*4,0);B.sph('cn',0x4f8a3a,.22,PC.x+Math.cos(fa+.26)*4,.15,PC.z+Math.sin(fa+.26)*4,0)}
    [0,1,2,3].forEach(function(k){var ba=Math.PI/4+k*Math.PI/2;bench(B,PC.x+Math.cos(ba)*6.5,PC.z+Math.sin(ba)*6.5,-ba+Math.PI/2+Math.PI)});
    /* maisons : deux anneaux autour de la place, ouverts au sud vers les stands */
    var walls=[0xf4ead6,0xf1e3c8,0xe9dcc0,0xf6e7d8,0xe8eef2,0xf3e0d0,0xf9f0dd],roofs=[0xb24a32,0x8a3a2a,0x6a4a3a,0x5a5a66,0xa8583a,0x7a2e24];S.houses=[];
    function ringH(R,n,from,to,big){for(var k=0;k<n;k++){var th=from+(to-from)*k/(n-1),x=PC.x+Math.sin(th)*R,z=PC.z+Math.cos(th)*R,a=Math.atan2(PC.x-x,PC.z-z),w=big?8+r(0,1.5):7+r(0,1.5),d=6+r(0,1.2),h=big?5.2+r(0,1.4):4.4+r(0,1.6);
      var o={v:k%4};S.houses.push({x:x,z:z,a:a,w:w,d:d,h:h});houseAt(S,B,x,z,a,w,d,h,walls[(k+(big?3:0))%walls.length],roofs[(k*3+(big?1:0))%roofs.length],o)}}
    ringH(26,11,-Math.PI+.62,Math.PI-.62,false);ringH(42,15,-2.25,2.25,true);
    houseAt(S,B,11,8,-Math.PI/2,7,6,4.6,walls[2],roofs[0],{v:1});S.houses.push({x:11,z:8,a:-Math.PI/2,w:7,d:6,h:4.6});
    houseAt(S,B,12,20,-Math.PI/2,7.5,6,5,walls[5],roofs[3],{v:2});S.houses.push({x:12,z:20,a:-Math.PI/2,w:7.5,d:6,h:5});
    houseAt(S,B,-12,25,Math.PI/2,7,6,4.4,walls[1],roofs[4],{v:3});S.houses.push({x:-12,z:25,a:Math.PI/2,w:7,d:6,h:4.4});
    /* boutique d'arcs */
    B.frame(SHOP.x,SHOP.z,SHOP.a);B.box('cn',0x8a8378,6.2,.3,4.2,0,.15,0);B.box('wall',0xe8d2b0,6,3.4,4,0,2,-.1);B.box('wood',0x6a3a22,6.6,.25,4.8,0,3.8,.2);B.box('awS',null,6.6,.1,2.2,0,3.2,2.9,-.3);for(i=0;i<12;i++)B.cone('awS',null,.22,.3,-3.05+i*.55,2.88,4,3,Math.PI);
    B.box('wood',0x9a6a3a,4.5,1,.8,0,.65,2.4);B.box('cn',0x5a3a24,.15,2.4,.15,-3,1.4,3.9);B.box('cn',0x5a3a24,.15,2.4,.15,3,1.4,3.9);B.box('wood',0x7a4a2a,5,2.2,.1,0,2.1,1.92);
    B.box('straw',0xffffff,1,.8,.8,-3.8,.4,1.5);B.box('straw',0xffffff,1,.8,.8,-3.8,1.2,1.4);col(S,SHOP.x,SHOP.z,SHOP.a,3.1,2.9,4);
    B.frame(SHOP.x,SHOP.z,SHOP.a);for(i=0;i<3;i++){B.cyl('c',0x6a3a1e,.12,.6,-1.6+i*1.6,1.45,2.4,8)}
    /* stands du marché */
    var goods=[[RED,0xff7a3a,YEL],[0x7a3aa8,0x3fbf6a,0xa82a4a],[0xf3c623,0xffe08a,0xc8923a],[0xff7ab8,0xffffff,0xe2361b]];
    [[.7,'awM'],[2.4,'awM2'],[-2.4,'awS'],[-.7,'awM']].forEach(function(q,k){var x=PC.x+Math.sin(q[0])*12.5,z=PC.z+Math.cos(q[0])*12.5;stall(S,B,x,z,Math.atan2(PC.x-x,PC.z-z)+Math.PI,q[1],goods[k])});
    /* lampadaires + guirlandes de fanions */
    var lamps=[];for(i=0;i<14;i++){var la=-Math.PI+.4+i/13*(Math.PI*2-.8),lx=PC.x+Math.sin(la)*19.5,lz=PC.z+Math.cos(la)*19.5;lamp(B,lx,lz);lamps.push([lx,lz])}
    [4,12,20].forEach(function(z){lamp(B,-4.2,z);lamp(B,4.2,z);bunting(B,-4.2,z,4.2,z,3.3)});
    for(i=0;i<lamps.length-1;i++)bunting(B,lamps[i][0],lamps[i][1],lamps[i+1][0],lamps[i+1][1],3.2);
    /* stands de tir */
    standsBuild(S,B);
    /* tonneaux, caisses */
    for(i=0;i<16;i++){var h=S.houses[(i*5)%S.houses.length],ox=Math.cos(h.a)*(h.w/2+.9)*(i%2?1:-1),oz=-Math.sin(h.a)*(h.w/2+.9)*(i%2?1:-1),bx=h.x+ox+Math.sin(h.a)*(h.d/2-.8),bz=h.z+oz+Math.cos(h.a)*(h.d/2-.8);B.world();
      if(i%3)B.cyl('wood',0x8a5a32,.38,1,bx,.5,bz,12);else B.box('wood',0xb08a5a,.8,.8,.8,bx,.4,bz,0,i);col(S,bx,bz,0,.4,.4,1)}
    /* bordure : haie + palissade */
    B.world();for(var s2=-1;s2<=1;s2+=2){B.box('leaf',0x3f7a34,2*EDGE+2,2.4,1.8,0,1.2,s2*EDGE);B.box('leaf',0x3f7a34,1.8,2.4,2*EDGE+2,s2*EDGE,1.2,0)}
    outskirts(S,B);
    /* arbres, buissons, fleurs */
    var placed=0,tries=0;while(placed<330&&tries<6000){tries++;var tx=r(-128,128),tz=r(-128,128);if(okTree(S,tx,tz)){tree(B,tx,tz,r(.85,1.45),Math.random()<(tx<-70?.6:.3)?1:0);col(S,tx,tz,0,.3,.3,4);placed++}}
    for(i=0;i<160;i++){var bx2=r(-128,128),bz2=r(-128,128);if(!okTree(S,bx2,bz2,1.2))continue;B.world();B.sph('leaf',[0x4f8a3a,0x5a9a44,0x3f7a34][i%3],r(.5,.9),bx2,.35,bz2,1,1.3,.8,1.1);if(i%2)for(var f=0;f<4;f++)B.sph('cn',[RED,YEL,0xff7ab8,0xffffff,PUR][(i+f)%5],.09,bx2+r(-.6,.6),.75,bz2+r(-.6,.6),0)}
    for(i=0;i<420;i++){var fx=r(-128,128),fz=r(-128,128);if(!okTree(S,fx,fz,.5))continue;B.world();B.sph('cn',[RED,YEL,0xff7ab8,0xffffff,PUR,ORA][i%6],.07,fx,.12,fz,0);B.cyl('cn',0x4f8a3a,.012,.12,fx,.06,fz,3)}
    /* collines et montagnes au loin, nuages */
    S.scene.add(mountains());
    for(i=0;i<14;i++){var ca=r(0,6.28),cd=r(80,260),cx=Math.cos(ca)*cd,cz=Math.sin(ca)*cd,cy=r(50,75);for(var p=0;p<4;p++)B.sph('emit',0xffffff,r(4,7),cx+p*5-7,cy+r(-1,1),cz+r(-2,2),1,1.3,.55,1)}
    flush(S,B,M);
    /* textes : panneaux des stands et de la boutique */
    STANDS.forEach(function(st,k){var sg=new T.Mesh(new T.PlaneGeometry(4.6,1.15),new T.MeshBasicMaterial({map:TX.sign((k+1)+' · '+st.n.toUpperCase(),st.d,st.c)}));sg.position.set(st.x,4.95,-3.08);S.scene.add(sg);
      var mk=new T.Sprite(new T.SpriteMaterial({map:TX.marker(String(k+1),st.c)}));mk.scale.set(1.6,2,1);mk.position.set(st.x,7.2,-6);mk.renderOrder=3;S.scene.add(mk);st.mk=mk});
    var ss=new T.Mesh(new T.PlaneGeometry(5,1.25),new T.MeshBasicMaterial({map:TX.sign('BOUTIQUE D\'ARCS','Appuie sur E',0xf3c623)}));ss.position.set(SHOP.x+4.05,4.4,SHOP.z);ss.rotation.y=Math.PI/2;S.scene.add(ss);
    var sm=new T.Sprite(new T.SpriteMaterial({map:TX.marker('$',0xf3c623)}));sm.scale.set(1.6,2,1);sm.position.set(SHOP.x,6.8,SHOP.z);S.scene.add(sm);S.shopMk=sm;
    /* arcs exposés dans la boutique */
    S.display=[];['compet','elfe','dragon'].forEach(function(bi,i){var b=bowMesh(BOW_BY[bi]);b.scale.setScalar(1.1);var lp=new T.Vector3(-1.6+i*1.6,2.2,1.85);lp.applyAxisAngle(new T.Vector3(0,1,0),SHOP.a);b.position.set(SHOP.x+lp.x,lp.y,SHOP.z+lp.z);b.rotation.set(0,SHOP.a+Math.PI/2,0);S.scene.add(b);S.display.push(b)})}
  function bunting(B,x0,z0,x1,z1,y){B.world();var n=9,cols=[RED,YEL,BLU,0x3fe09a,ORA,0xff7ab8];for(var i=0;i<=n;i++){var u=i/n,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,sag=Math.sin(u*Math.PI)*.6;if(i<n){var u2=(i+.5)/n;B.cone('cn',cols[i%6],.18,.38,x0+(x1-x0)*u2,y-Math.sin(u2*Math.PI)*.6-.22,z0+(z1-z0)*u2,3,0,Math.atan2(x1-x0,z1-z0)+Math.PI/2,Math.PI)}}
    var L=Math.hypot(x1-x0,z1-z0);B.box('cn',0x3a3630,.03,.03,L,(x0+x1)/2,y-.35,(z0+z1)/2,0,Math.atan2(x1-x0,z1-z0))}

  /* ===== au-delà du village : lac et ponton, moulin et champ de blé, forêt, pré ===== */
  function outskirts(S,B){var r=K.rnd;B.world();
    var sh=new T.RingGeometry(LK.r-1,LK.r+3.5,48,1);sh.rotateX(-Math.PI/2);B.geo('dirt',sh,0xf0e2c0,LK.x,.03,LK.z);
    var wt=new T.Mesh(new T.CircleGeometry(LK.r-.6,48),new T.MeshStandardMaterial({color:0x3f8fc8,roughness:.08,metalness:.35,transparent:true,opacity:.92}));wt.rotation.x=-Math.PI/2;wt.position.set(LK.x,.06,LK.z);S.scene.add(wt);S.lake=wt;
    for(var i=0;i<7;i++){B.box('wood',0x9a6a3a,1.6,.12,2.2,LK.x-LK.r+1+i*1.6,.45,LK.z);[-1,1].forEach(function(s){B.cyl('c',0x6a4a2a,.08,1,LK.x-LK.r+1.6+i*1.6,0,LK.z+s*1)})}
    B.frame(LK.x+3,LK.z-6,.4);B.box('c',0xd84a3a,1.2,.4,2.6,0,.12,0);B.box('c',0xa8382a,1,.1,2.2,0,.32,0);
    for(i=0;i<26;i++){var ra=i/26*6.283,rr=LK.r+r(.5,2.5);B.world();B.cyl('c',0x5a8a3a,.04,r(.8,1.4),LK.x+Math.cos(ra)*rr,.5,LK.z+Math.sin(ra)*rr,4)}
    /* moulin */
    B.frame(MILL.x,MILL.z,0);B.cyl('wall',0xf1e6d0,3.2,9,0,4.5,0,16,.72);B.cone('roof',0x7a2e24,3,3.2,0,10.6,0,16);B.box('wood',0x6a3a22,1.2,2.2,.2,0,1.1,3.05);B.box('glass',0x2b3e55,.8,1,.2,0,5.5,2.5);col(S,MILL.x,MILL.z,0,2.6,2.6,11);
    var bl=new T.Group(),wm=std(0xe8dcc0,{roughness:.8}),fm=std(0x5a3a24);bl.position.set(MILL.x,8.8,MILL.z+2.7);for(var k=0;k<4;k++){var arm=new T.Group();arm.rotation.z=k*Math.PI/2;var sp=new T.Mesh(new T.BoxGeometry(.25,6.5,.15),fm);sp.position.y=3.3;arm.add(sp);var sl=new T.Mesh(new T.BoxGeometry(1.3,5,.06),wm);sl.position.set(.7,3.8,0);arm.add(sl);bl.add(arm)}
    var hub=new T.Mesh(new T.CylinderGeometry(.45,.45,.6,12),fm);hub.rotation.x=Math.PI/2;bl.add(hub);bl.traverse(function(m){if(m.isMesh)m.castShadow=true});S.scene.add(bl);S.blades=bl;
    /* champ de blé + clôture */
    for(var row=0;row<14;row++){var zz=96+row*2.1;[-1,1].forEach(function(sd){B.world();B.box('cn',row%2?0xe8c45a:0xf0d070,24,1.05,1.3,MILL.x+sd*17,.52,zz)})}
    for(var fx=MILL.x-30;fx<=MILL.x+30;fx+=3){B.world();B.box('wood',0x8a5a3a,.12,1.1,.12,fx,.55,93);B.box('wood',0x8a5a3a,3,.08,.08,fx+1.5,.8,93)}
    /* ferme */
    houseAt(S,B,26,112,Math.PI,10,7,4.6,0xb8452e,0x5a5a66,{v:1,chim:false});S.houses.push({x:26,z:112,a:Math.PI,w:10,d:7,h:4.6,farm:true});
    for(i=0;i<5;i++)hay(S,B,40+i*1.6,104,0,i%2===0);
    /* rochers dans le pré du sud et la forêt */
    for(i=0;i<40;i++){var rx=r(-128,128),rz=r(-128,-86);if(i>=25){rx=r(-128,-70);rz=r(-80,128)}B.world();var rs=r(.6,1.8);B.sph('leaf',[0x8a8a86,0x9a958c,0x7a7a78][i%3],rs,rx,rs*.3,rz,0,1.3,.7,1);col(S,rx,rz,0,rs*.9,rs*.9,rs*.8)}
    /* chemins de terre vers les nouvelles zones */
    B.box('dirt',0xffffff,4,.05,48,-3.5*0,.025,-110);B.box('dirt',0xffffff,40,.05,4,LK.x-40,.026,LK.z);B.box('dirt',0xffffff,4,.05,20,0,.025,96);
    WILD.forEach(function(w){animal(S,B,w[0],w[1],w[2],w[3])})}
  /* montagnes : un anneau de relief avec du bruit, coloré selon l'altitude (herbe, forêt, roche, neige) */
  function hash(x,y){var h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)}
  function vnoise(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);var a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
  function fbm(x,y){var f=0,a=.5;for(var i=0;i<5;i++){f+=a*vnoise(x,y);x*=2.03;y*=2.03;a*=.5}return f}
  function mountains(){var R0=EDGE+2,R1=520,nr=46,nt=220,pos=[],col=[],idx=[],c=new T.Color();
    for(var i=0;i<=nr;i++){var u=i/nr,rad=R0+(R1-R0)*Math.pow(u,1.35);for(var j=0;j<=nt;j++){var th=j/nt*Math.PI*2,x=Math.cos(th)*rad,z=Math.sin(th)*rad,
      ramp=K.clamp((rad-R0)/70,0,1),big=K.clamp((rad-260)/160,0,1),n=fbm(x*.012+7,z*.012+3),ridge=1-Math.abs(fbm(x*.006+11,z*.006)*2-1),
      h=ramp*(4+n*16)+big*(ridge*ridge*95+n*30);if(j===nt){h=pos[(i*(nt+1))*3+1];}
      pos.push(x,h,z);var sn=fbm(x*.05,z*.05)*14;
      if(h<14+sn*.5)c.setHex(0x6c9a4a);else if(h<38+sn)c.setHex(0x3f6b34);else if(h<95+sn*2)c.setHex(h<60?0x6b6a5e:0x80807a);else c.setHex(0xf4f6f8);
      col.push(c.r,c.g,c.b)}}
    for(i=0;i<nr;i++)for(j=0;j<nt;j++){var a=i*(nt+1)+j,b=a+1,d=a+nt+1,e=d+1;idx.push(a,b,d,b,e,d)}
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    var m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:false}));m.receiveShadow=false;return m}
  /* cibles 3D en mousse (cerf, sanglier) avec une cible sur chaque flanc */
  var WILD=[[-95,-40,.6,'cerf'],[-110,10,2.1,'sanglier'],[-88,60,-.8,'cerf'],[-120,95,1.2,'cerf'],[-76,-100,.3,'sanglier'],[-30,-112,-.4,'cerf'],[30,-105,2.6,'sanglier'],[80,-112,.9,'cerf'],[112,-60,-1.2,'sanglier'],[LK.x-8,LK.z+28,1.9,'cerf'],[118,60,.4,'sanglier'],[70,110,-2.2,'cerf'],[MILL.x+32,118,1.1,'sanglier'],[-60,118,.2,'cerf']];
  function animal(S,B,x,z,a,kind){B.frame(x,z,a);var big=kind==='cerf',bc=big?0xa8743e:0x5a4436,dk=big?0x7a5028:0x3a2a20,L=big?1.6:1.3,H=big?1.15:.62,bh=big?.75:.7,bw=big?.55:.6;
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){B.box('c',dk,.14,H,.14,q[0]*(L/2-.2),H/2,q[1]*(bw/2-.08))});
    B.box('c',bc,L,bh,bw,0,H+bh/2,0);
    if(big){B.box('c',bc,.32,.9,.3,L/2-.05,H+bh+.3,0,0,0,-.5);B.box('c',bc,.55,.3,.3,L/2+.38,H+bh+.72,0);B.box('c',0xf1ece2,.12,.12,.1,-L/2-.04,H+bh*.7,0);[-1,1].forEach(function(s){B.box('c',0x5a3a1e,.05,.55,.05,L/2+.3,H+bh+1.1,s*.12,s*.3,0,.2);B.box('c',0x5a3a1e,.05,.3,.05,L/2+.42,H+bh+1.2,s*.2,s*.6,0,-.4)})}
    else{B.box('c',bc,.5,.5,.5,L/2+.2,H+bh*.5,0);B.box('c',0x8a6a5a,.12,.22,.26,L/2+.5,H+bh*.35,0);[-1,1].forEach(function(s){B.box('c',0xf1ece2,.04,.14,.04,L/2+.48,H+bh*.25,s*.12)})}
    col(S,x,z,a,(L+.6)/2,bw/2+.05,H+bh+(big?1.3:.2));
    var ca=Math.cos(a),sa=Math.sin(a);[-1,1].forEach(function(sd){var n=new T.Vector3(sa*sd,0,ca*sd),c=new T.Vector3(x,H+bh/2,z).addScaledVector(n,bw/2+.03);addTownTarget(S,c,n,bh*.42,true)})}
  function addTownTarget(S,c,n,r,wild){var M=S.tgMat||(S.tgMat={f:new T.MeshStandardMaterial({map:S.tx.target,roughness:.7}),b:std(0x7a4a2a),ok:new T.MeshBasicMaterial({color:0x3fbf6a})});
    var g=new T.Group();g.position.copy(c);g.lookAt(c.clone().add(n));if(!wild){var bm=new T.Mesh(ug('tbk',function(){return new T.CylinderGeometry(1.13,1.13,.1,24)}),M.b);bm.scale.setScalar(r);bm.rotation.x=Math.PI/2;bm.position.z=-.06;g.add(bm)}
    var fm=new T.Mesh(ug('tfc',function(){return new T.CircleGeometry(1,32)}),M.f);fm.scale.setScalar(r);fm.position.z=.005;g.add(fm);
    var flag=new T.Mesh(ug('tfl',function(){return new T.CircleGeometry(.42,20)}),M.ok);flag.scale.setScalar(r);flag.position.z=.02;flag.visible=false;g.add(flag);S.scene.add(g);
    var t={c:c.clone().addScaledVector(n,.01),n:n.clone(),r:r,town:S.townN,flag:flag,wild:wild};if(wild){var tw=S.tgs.filter(function(q){return q.wild&&!q.pair&&q.c.distanceTo(c)<2})[0];if(tw){t.pair=tw;tw.pair=t;t.town=tw.town}}
    S.tgs.push(t);if(!t.pair)S.townN++;return t}
  function okTree(S,x,z,pad){pad=pad||2.2;if(Math.abs(x)>LIM||Math.abs(z)>LIM)return false;
    if(Math.hypot(x-LK.x,z-LK.z)<LK.r+4)return false;if(x>MILL.x-30&&x<MILL.x+30&&z>92&&z<126)return false;if(Math.abs(x)<3.5&&z>84)return false;if(z>-2&&z<4&&Math.abs(x)<LIM)return false;
    if(x>-64&&x<64&&z>-80&&z<-1)return false;/* le champ de tir */
    if(z>-4&&z<3&&Math.abs(x)<68)return false;/* l'allée des stands */
    if(Math.abs(x)<5&&z>-4&&z<28)return false;
    var dp=Math.hypot(x-PC.x,z-PC.z);if(dp<23||(dp>30&&dp<37))return false;
    if(Math.hypot(x-SHOP.x,z-SHOP.z)<7)return false;
    for(var i=0;i<S.col.length;i++)if(inCol(S.col[i],x,.5,z,pad))return false;return true}

  function standsBuild(S,B){S.balls=[];
    STANDS.forEach(function(st,k){var sx=st.x;B.world();
      /* cabane du stand : plancher, rambarde, poteaux, toit rayé, côtés */
      B.box('wood',0xb48a5a,6.2,.22,4.6,sx,.11,-5.6);B.box('cn',0xffffff,6,.02,.14,sx,.23,-7.6);
      [[-3,-3.4],[3,-3.4],[-3,-7.8],[3,-7.8]].forEach(function(q){B.box('wood',0x7a4a2a,.16,4.2,.16,sx+q[0],2.2,q[1])});
      B.box('aw'+k,null,6.6,.12,4.9,sx,4.3,-5.6,.06);for(var i=0;i<12;i++)B.cone('aw'+k,null,.24,.34,sx-3.03+i*.55,4.04,-8.1,3,Math.PI);
      [-1,1].forEach(function(s){B.box('wood',0x9a6a3a,.1,1.05,4.2,sx+s*3,.75,-5.6);B.box('cn',st.c,.12,.16,4.3,sx+s*3,1.32,-5.6)});
      B.box('wood',0x9a6a3a,.6,.9,.6,sx+2.4,.65,-4,0,.3);B.cyl('c',0x6a3a1e,.13,.6,sx+2.4,1.4,-4,8);B.box('cn',0x5a3a24,.14,2.6,.14,sx-2.6,1.4,-3.5);
      /* couloir : gazon tondu, cordes, piquets tous les 10 m */
      B.box('lane',0xffffff,9.6,.04,64,sx,.02,-40);
      [-1,1].forEach(function(s){for(var z=-8;z>=-72;z-=4){B.cyl('c',0xf1ece2,.05,.8,sx+s*4.9,.4,z,6)}B.box('cn',st.c,.03,.03,64,sx+s*4.9,.72,-40)});
      for(var d=10;d<=60;d+=10){[-1,1].forEach(function(s){B.box('c',d%20?0xffffff:st.c,.3,.5,.06,sx+s*4.6,.35,-8-d)})}
      /* butte de fin : bottes de paille + mur de planches */
      for(var j=0;j<6;j++){hay(S,B,sx-3.6+j*1.45,-73,0,true)}B.world();B.box('wood',0x7a5a3a,10,4.5,.3,sx,2.25,-74.2);col(S,sx,-74.2,0,5,.2,4.5);
      /* cibles */
      (st.tg||[]).forEach(function(t,i){var tx=sx+t.dx;if(t.mv){S.tgs.push(movingTarget(S,tx,t,k));B.world();B.box('metal',0x7a7a80,8,.06,.12,sx,.06,t.z-.3);B.box('metal',0x7a7a80,8,.06,.12,sx,.06,t.z+.3);return}
        easel(S,B,tx,t.y,t.z,t.r);S.tgs.push({c:new T.Vector3(tx,t.y,t.z+.26),n:new T.Vector3(0,0,1),r:t.r,k:k})});
      if(st.ball)balloonRig(S,B,sx,k)})}
  function easel(S,B,x,y,z,r){B.world();var s=r*2.3;B.box('straw',0xffffff,s,s,.45,x,y,z,0);B.geo('tgt',ug('tgtface',function(){var g2=new T.CircleGeometry(1,40);return g2}),0xffffff,x,y,z+.235,0,0,0,r);
    B.box('wood',0x7a4a2a,.12,y+s/2+.3,.12,x-s*.42,(y+s/2+.3)/2,z+.32,-.12);B.box('wood',0x7a4a2a,.12,y+s/2+.3,.12,x+s*.42,(y+s/2+.3)/2,z+.32,-.12);B.box('wood',0x7a4a2a,.12,y+s/2,.12,x,(y+s/2)/2,z-.6,.25);B.box('wood',0x7a4a2a,s+.3,.1,.14,x,y-s/2-.05,z+.28);
    col(S,x,z,0,s/2,.25,y+s/2,y-s/2)}
  function movingTarget(S,x,t,k){var g=new T.Group(),s=t.r*2.3,bm=new T.Mesh(new T.BoxGeometry(s,s,.45),std(0xffffff,{map:S.tx.straw}));bm.castShadow=true;g.add(bm);var fm=new T.Mesh(new T.CircleGeometry(t.r,40),new T.MeshStandardMaterial({map:S.tx.target,roughness:.7}));fm.position.z=.235;g.add(fm);
    var cart=new T.Mesh(new T.BoxGeometry(s+.2,.3,.9),std(0x5a5a62,{metalness:.5}));cart.position.y=-t.y+.25;g.add(cart);var pole=new T.Mesh(new T.BoxGeometry(.14,t.y-s/2,.14),std(0x7a4a2a));pole.position.y=-t.y/2-s/4+.2;g.add(pole);
    g.position.set(x,t.y,t.z);S.scene.add(g);var c=col(S,x,t.z,0,s/2,.25,t.y+s/2,t.y-s/2);return {c:new T.Vector3(x,t.y,t.z+.26),n:new T.Vector3(0,0,1),r:t.r,k:k,mv:t.mv,x0:x,g:g,cl:c}}
  /* ===== ballons : un portique avec 15 ballons attachés + 4 ballons qui flottent haut au bout d'une longue ficelle ===== */
  var BCOL=[RED,YEL,BLU,0x3fe09a,ORA,PUR,0xff7ab8];
  function balloonRig(S,B,sx,k){B.world();var z=-27;[-1,1].forEach(function(s){B.box('wood',0x7a4a2a,.2,5.2,.2,sx+s*4.6,2.6,z)});B.box('wood',0x7a4a2a,9.4,.2,.2,sx,5.2,z);
    [1.3,2.6,3.9].forEach(function(y){B.box('cn',0xe8e0d0,9.2,.03,.03,sx,y,z)});col(S,sx-4.6,z,0,.12,.12,5.3);col(S,sx+4.6,z,0,.12,.12,5.3);
    for(var s2=0;s2<4;s2++)B.cyl('c',0x5a5a62,.06,.5,sx-3+s2*2,.25,-38-s2%2*4,6);
    S.ballSpots=[];[1.3,2.6,3.9].forEach(function(y,row){for(var i=0;i<5;i++)S.ballSpots.push({x:sx-3.6+i*1.8+(row%2?.5:0),y:y,z:z+.05,len:.55,k:k})});
    for(s2=0;s2<4;s2++)S.ballSpots.push({x:sx-3+s2*2,y:.5,z:-38-s2%2*4,len:3.5+s2*.8,k:k,high:true});
    S.ballSpots.forEach(function(sp){S.balls.push(newBalloon(S,sp,false))})}
  var BGEO=null;function bgeo(){if(BGEO)return BGEO;var pts=[];for(var i=0;i<=16;i++){var a=i/16*Math.PI,r=Math.sin(a)*.42*(1-.18*Math.max(0,Math.cos(a))),y=-Math.cos(a)*.5;pts.push(new T.Vector2(Math.max(.001,r),y))}BGEO={b:new T.LatheGeometry(pts,18),k:new T.ConeGeometry(.05,.08,6)};return BGEO}
  function newBalloon(S,sp,grow){var g=bgeo(),c=BCOL[Math.floor(Math.random()*BCOL.length)],m=new T.Mesh(g.b,new T.MeshStandardMaterial({color:c,roughness:.25,metalness:.05,transparent:true,opacity:.93}));m.castShadow=true;
    var kn=new T.Mesh(g.k,m.material);kn.position.y=-.52;m.add(kn);var str=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,1,0)]),new T.LineBasicMaterial({color:0xf4efe6}));S.scene.add(str);S.scene.add(m);
    var b={sp:sp,m:m,str:str,col:c,ph:Math.random()*6.28,alive:true,r:.43,p:new T.Vector3(sp.x,sp.y+sp.len+.5,sp.z),k:sp.k,sc:grow?.01:1};m.position.copy(b.p);m.scale.setScalar(b.sc);return b}
  function balloonsStep(S,dt){var t=S.t;S.balls.forEach(function(b){if(!b.alive){b.respawn-=dt;if(b.respawn<=0&&!(S.ser&&S.ser.k===b.k&&S.ser.n>0)){var nb=newBalloon(S,b.sp,true);Object.assign(b,nb)}return}
      if(b.sc<1)b.sc=Math.min(1,b.sc+dt*2.2);var sp=b.sp,L=sp.len,sw=sp.high?.9:.18,ax=Math.sin(t*.9+b.ph)*sw,az=Math.cos(t*.7+b.ph*1.3)*sw*.6;
      b.p.set(sp.x+ax,sp.y+Math.sqrt(Math.max(.01,L*L-ax*ax-az*az))+.5*b.sc,sp.z+az);b.m.position.copy(b.p);b.m.scale.setScalar(b.sc);b.m.rotation.set(az*.4,b.ph,-ax*.4);
      var a=b.str.geometry.attributes.position;a.setXYZ(0,sp.x,sp.y,sp.z);a.setXYZ(1,b.p.x,b.p.y-.55*b.sc,b.p.z);a.needsUpdate=true;b.str.geometry.computeBoundingSphere()})}
  function popBalloon(S,b){if(!b.alive)return;b.alive=false;b.respawn=4;S.scene.remove(b.m);S.scene.remove(b.str);b.m.material.dispose();b.str.geometry.dispose();snd('pop');
    /* morceaux de caoutchouc qui retombent + petit éclat */
    var mt=new T.MeshStandardMaterial({color:b.col,roughness:.4,side:T.DoubleSide});for(var i=0;i<9;i++){var f=new T.Mesh(ug('shard',function(){return new T.PlaneGeometry(.14,.1)}),mt);f.position.copy(b.p);S.scene.add(f);
      var a=Math.random()*6.28,e=Math.random()*1.2-.2;S.parts.push({m:f,v:new T.Vector3(Math.cos(a)*Math.cos(e)*3,Math.sin(e)*3+1,Math.sin(a)*Math.cos(e)*3),r:new T.Vector3(Math.random()*9,Math.random()*9,0),t:1.6,fall:true,mat:mt})}
    var fl=new T.Sprite(new T.SpriteMaterial({map:S.tx.flash,color:b.col,transparent:true,depthWrite:false}));fl.position.copy(b.p);fl.scale.setScalar(.6);S.scene.add(fl);S.parts.push({m:fl,t:.25,grow:7,spr:true})}

  /* ================= tir ================= */
  function fwd(y,p){return new T.Vector3(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p))}
  function standAt(x,z){for(var i=0;i<STANDS.length;i++){var st=STANDS[i];if(Math.abs(x-st.x)<3&&z<-3.2&&z>-7.9)return i}return -1}
  function nearShop(x,z){var fx=SHOP.x+Math.sin(SHOP.a)*4.5,fz=SHOP.z+Math.cos(SHOP.a)*4.5;return Math.hypot(x-fx,z-fz)<3.4}
  /* premier obstacle sur un segment (cibles, ballons, sol, murs) */
  var _seg=new T.Vector3(),_q2=new T.Vector3(),_w=new T.Vector3();
  function bodyHit(px,pz,base,p0,p1){var dx=p1.x-p0.x,dz=p1.z-p0.z,L2=dx*dx+dz*dz,u=L2>1e-9?K.clamp(((px-p0.x)*dx+(pz-p0.z)*dz)/L2,0,1):0,qx=p0.x+dx*u,qz=p0.z+dz*u,y=p0.y+(p1.y-p0.y)*u;return Math.hypot(qx-px,qz-pz)<.4&&y>base&&y<base+1.75?u:-1}
  function collide(S,p0,p1,skipBalls,bodies){_seg.copy(p1).sub(p0);var best=null;
    for(var i=0;i<S.tgs.length;i++){var t=S.tgs[i],dn=_seg.dot(t.n);if(dn>=0)continue;var u=_w.copy(t.c).sub(p0).dot(t.n)/dn;if(u<0||u>1)continue;_q2.copy(p0).addScaledVector(_seg,u);var d=_q2.distanceTo(t.c);if(d<t.r*1.02&&(!best||u<best.u))best={k:'tg',t:t,u:u,q:_q2.clone(),d:d}}
    if(!skipBalls){var L2=_seg.lengthSq();for(i=0;i<S.balls.length;i++){var b=S.balls[i];if(!b.alive||b.sc<.6)continue;var u2=L2>0?K.clamp(_w.copy(b.p).sub(p0).dot(_seg)/L2,0,1):0;_q2.copy(p0).addScaledVector(_seg,u2);if(_q2.distanceTo(b.p)<b.r+.03&&(!best||u2<best.u))best={k:'bl',b:b,u:u2,q:_q2.clone()}}}
    if(bodies){S.npcs.forEach(function(n){if(n.ko>0||!n.p.g.visible)return;var g=n.p.g.position,u=bodyHit(g.x,g.z,g.y,p0,p1);if(u>=0&&(!best||u<best.u))best={k:'npc',n:n,u:u,q:p0.clone().addScaledVector(_seg,u)}});
      if(S.pvp)(S.rem||[]).forEach(function(r){if(r.ko)return;var g=r.pl.p.g.position,u=bodyHit(g.x,g.z,g.y,p0,p1);if(u>=0&&(!best||u<best.u))best={k:'pl',r:r,u:u,q:p0.clone().addScaledVector(_seg,u)}})}
    if(best&&best.k!=='bl')return best;
    if(p1.y<=0){var ug2=p0.y/(p0.y-p1.y);if(!best||ug2<best.u)return {k:'gr',u:ug2,q:p0.clone().addScaledVector(_seg,ug2)}}
    for(i=0;i<S.col.length;i++){if(inCol(S.col[i],p1.x,p1.y,p1.z)){if(!best||best.u>.99)return {k:'wall',u:1,q:p1.clone(),c:S.col[i]};break}}
    return best}
  /* point visé : rayon depuis la caméra (sol, murs, cibles, ballons) */
  function aimPoint(S,o,d){var best=220;if(d.y<-1e-4){var tg=-o.y/d.y;if(tg>0&&tg<best)best=tg}
    S.col.forEach(function(c){var t=rayCol(c,o,d);if(t>.8&&t<best)best=t});
    S.tgs.forEach(function(tg){var dn=d.dot(tg.n);if(dn>=0)return;var t=_w.copy(tg.c).sub(o).dot(tg.n)/dn;if(t>0&&t<best){_q2.copy(o).addScaledVector(d,t);if(_q2.distanceTo(tg.c)<tg.r)best=t}});
    S.balls.forEach(function(b){if(!b.alive)return;_w.copy(b.p).sub(o);var tc=_w.dot(d);if(tc<0)return;var d2=_w.lengthSq()-tc*tc;if(d2<b.r*b.r){var t=tc-Math.sqrt(b.r*b.r-d2);if(t<best)best=t}});
    return o.clone().addScaledVector(d,best)}
  function curBow(S){return BOW_BY[S.bowId]||BOWS[0]}
  function launch(S,C){var me=S.me,def=curBow(S),cam=C.cam,cd=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),aim=aimPoint(S,cam.position,cd),nock=me.nockW.clone(),dir=aim.clone().sub(nock).normalize();if(dir.dot(cd)<.2)dir.copy(cd);
    var spd=def.v*(.3+.7*S.draw),k=standAt(me.p.g.position.x,me.p.g.position.z);return {p:nock.addScaledVector(dir,.5),v:dir.multiplyScalar(spd),k:k}}
  function shoot(S,C){var L=launch(S,C),k=L.k;
    if(k>=0&&!S.room){var se=S.ser;if(!se||se.k!==k||se.n>=QUOTA&&se.done>=QUOTA){se=S.ser={k:k,n:0,done:0,pts:0,hits:[]};if(STANDS[k].ball)resetBalloons(S,k)}if(se.n>=QUOTA){C.pop('Attends la fin de la série…');S.draw=0;return}se.n++}
    else if(k>=0&&S.room){se=S.ser;if(!se||se.k!==k||se.done>=QUOTA){se=S.ser={k:k,n:0,done:0,pts:0,hits:[]};if(STANDS[k].ball)resetBalloons(S,k)}if(se.n>=QUOTA){C.pop('Attends la fin de la série…');S.draw=0;return}se.n++}
    var a=spawnArrow(S,L.p,L.v,curBow(S),false);a.ser=k>=0?S.ser:null;a.k=k;S.shots++;S.fl=a;S.me.p.yaw=unwrap(S.yaw,S.me.p.g.rotation.y);snd('twang');snd('whoosh');S.draw=0;S.recoil=1;
    if(S.room){try{net.relay({t:'ar-s',p:[+L.p.x.toFixed(2),+L.p.y.toFixed(2),+L.p.z.toFixed(2)],v:[+L.v.x.toFixed(2),+L.v.y.toFixed(2),+L.v.z.toFixed(2)],b:S.bowId})}catch(e){}}}
  function resetBalloons(S,k){S.balls.forEach(function(b){if(b.k!==k)return;if(!b.alive){var nb=newBalloon(S,b.sp,true);Object.assign(b,nb)}})}
  function spawnArrow(S,p,v,def,remote){var m=arrowMesh(def);m.scale.setScalar(1.25);S.scene.add(m);
    var n=14,tg=new T.BufferGeometry(),pa=new Float32Array(n*3),ca=new Float32Array(n*3),c=new T.Color(def.tr);for(var i=0;i<n;i++){pa[i*3]=p.x;pa[i*3+1]=p.y;pa[i*3+2]=p.z;var f=1-i/n;ca[i*3]=c.r*f+(1-f)*.75;ca[i*3+1]=c.g*f+(1-f)*.85;ca[i*3+2]=c.b*f+(1-f)*.95}
    tg.setAttribute('position',new T.BufferAttribute(pa,3));tg.setAttribute('color',new T.BufferAttribute(ca,3));var tr=new T.Line(tg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,depthWrite:false}));tr.frustumCulled=false;S.scene.add(tr);
    var a={m:m,p:p.clone(),v:v.clone(),t:0,live:true,remote:remote,tr:tr,trT:0,pts:0,popped:0,def:def};m.position.copy(a.p);m.lookAt(a.p.clone().add(a.v));S.arrows.push(a);return a}
  function arrowStep(S,C,a,dt){if(!a.live)return;var sp=a.v.length(),n=Math.max(1,Math.ceil(sp*dt/.3)),h=dt/n,p0=new T.Vector3();
    for(var s=0;s<n&&a.live;s++){p0.copy(a.p);a.v.y-=G*h;a.p.addScaledVector(a.v,h);a.t+=h;var hit=collide(S,p0,a.p,false,!a.remote);
      if(hit&&hit.k==='bl'){a.p.copy(p0);var b=hit.b;popBalloon(S,b);if(!a.remote){a.popped++;if(a.ser&&a.ser.k===b.k){a.pts+=10;C.pop('Ballon ! +10',BCOL.indexOf(b.col)>=0?'#'+('00000'+b.col.toString(16)).slice(-6):null)}else C.pop('Pop ! Tire depuis le stand 4 pour marquer')}a.p.addScaledVector(a.v,h);continue}
      if(hit){a.p.copy(hit.q);stick(S,C,a,hit);return}}
    if(a.t>6||Math.abs(a.p.x)>200||Math.abs(a.p.z)>200){a.live=false;S.scene.remove(a.m);resolve(S,C,a)}
    if(a.live){a.m.position.copy(a.p);_w.copy(a.p).add(a.v);a.m.lookAt(_w)}}
  function stick(S,C,a,hit){a.live=false;var dir=a.v.clone().normalize();a.m.position.copy(hit.q).addScaledVector(dir,-.25);a.m.lookAt(hit.q.clone().add(dir));S.stuck.push(a.m);if(S.stuck.length>36){var o=S.stuck.shift();if(o.parent)o.parent.remove(o)}
    if(hit.k==='tg'){var t=hit.t,ring=Math.max(1,10-Math.floor(Math.min(hit.d,t.r-.001)/(t.r/10)));snd('thud');if(t.g){t.g.attach(a.m)}
      if(a.remote)return;
      if(t.town!=null){if(t.done){C.pop('Déjà touchée');return}t.done=true;if(t.pair){t.pair.done=true;t.pair.flag.visible=true}S.town++;var cz=15;addCoins(cz);S.coins+=cz;snd('ding');snd('coin');t.flag.visible=true;if(S.room){S.add(20);C.pop('Cible cachée ! +20 pts · +'+cz+' zgeg','#e2361b')}else C.pop((t.wild?'Cible sauvage ':'Cible cachée ')+S.town+' / '+S.townN+' ! +'+cz+' zgegcoins','#e2361b');cheer(S,a.p);return}
      if(a.ser&&a.ser.k===t.k){var mult=STANDS[t.k].mult,pts=Math.round(ring*mult);a.pts+=pts;a.ser.hits.push(ring);C.pop(ring===10?'MOUCHE ! '+pts:'+'+pts,ring>=9?'#e2361b':null);if(ring===10){snd('ding');C.shake(4);cheer(S,a.p)}}
      else C.pop('Va sur le stand '+(t.k+1)+' pour marquer')}
    else if(hit.k==='npc'){var n=hit.n;n.p.g.attach(a.m);n.ko=2.8;n.flee=4;snd('thud');snd('pop');bubble(S,n.p.g,K.pick(['Aïe !','Hé ho !','Mes fesses !','Pas sur moi !','Ouille !','Tu vises mal !']));S.npcs.forEach(function(o){if(o!==n&&o.p.g.position.distanceTo(n.p.g.position)<14){o.hop=.4;o.flee=3}});if(!a.remote)C.pop('Un villageois touché !')}
    else if(hit.k==='pl'){var r=hit.r;r.pl.p.g.attach(a.m);r.ko=1;snd('thud');S.add(25);S.kos=(S.kos||0)+1;C.pop('Touché : '+r.name+' ! +25','#e2361b');bubble(S,r.pl.p.g,'Touché !');try{net.relay({t:'ar-hit',v:r.id})}catch(e){}}
    else if(hit.k==='gr'){snd('thud');a.m.position.y=Math.max(.15,a.m.position.y)}else snd('thud');
    if(hit.k==='wall'&&hit.c&&hit.c.mv){}
    resolve(S,C,a)}
  function resolve(S,C,a){if(a.remote||a.done)return;a.done=true;var se=a.ser;if(!se||se!==S.ser)return;se.done++;se.pts+=a.pts;if(S.room&&a.pts)S.add(a.pts);if(a.pts===0&&a.popped===0&&!a.hitShown)C.pop('Raté');if(se.done>=QUOTA&&se.n>=QUOTA)finishSeries(S,C,se)}
  function finishSeries(S,C,se){var k=se.k,st=STANDS[k],pts=se.pts;if(!S.room)S.add(pts);S.stDone[k]=true;var z=Math.max(2,Math.round(pts/2.5));if(!S.room&&pts>=st.mult*45&&!st.ball)z+=10;addCoins(z);S.coins+=z;snd('coin');
    var rec=S.C.best('st'+k,pts);if(pts>S.best[k])S.best[k]=pts;var sum=S.best.reduce(function(x,y){return x+y},0);S.C.best('pts',sum);
    var all=S.stDone.every(Boolean)&&!S.allBonus;if(all){S.allBonus=true;addCoins(30);S.coins+=30}
    S.msg={t:3.4,h:'<b>'+st.n+'</b> · série terminée : <b>'+pts+' pts</b>'+(rec?' · <b>nouveau record !</b>':'')+'<br>+'+z+' zgegcoins'+(all?' · bonus 5 stands : +30':'')};
    if(rec&&pts>0)snd('ding');S.ser=null;if(st.ball)setTimeout(function(){if(A.cur===S)resetBalloons(S,k)},1500)}
  function bubble(S,g,txt){var sp=new T.Sprite(new T.SpriteMaterial({map:TX.name(txt),depthTest:false,transparent:true}));sp.scale.set(2.4,.6,1);sp.renderOrder=6;sp.position.set(0,2.6,0);g.add(sp);S.parts.push({m:sp,t:1.6,bub:true})}
  function cheer(S,p){S.npcs.forEach(function(n){if(n.p.g.position.distanceTo(p)<45&&Math.random()<.8){n.p.st.wave=n.p.st.waveT;n.hop=.4}})}
  /* trajectoire prévue : on simule la flèche sans rien toucher */
  function preview(S,C){var L=launch(S,C),p=L.p.clone(),v=L.v.clone(),pts=S.pv.geometry.attributes.position,n=0,h=1/60,hit=null,p0=new T.Vector3(),start=0;
    for(var i=0;i<200&&n<120;i++){p0.copy(p);v.y-=G*h;p.addScaledVector(v,h);if(i%2===0){if(p.distanceTo(L.p)>1.4){pts.setXYZ(n,p.x,p.y,p.z);n++}}hit=collide(S,p0,p,false,true);if(hit)break}
    if(hit){pts.setXYZ(n,hit.q.x,hit.q.y,hit.q.z);n++}
    pts.needsUpdate=true;S.pv.geometry.setDrawRange(0,n);S.pv.computeLineDistances();S.pv.visible=n>1;
    var mk=S.pvMk;if(hit&&hit.q){mk.visible=true;mk.position.copy(hit.q);mk.scale.setScalar(Math.max(1,hit.q.distanceTo(C.cam.position)*.045));if(hit.k==='tg'){mk.position.addScaledVector(hit.t.n,.03);mk.lookAt(mk.position.clone().add(hit.t.n))}else if(hit.k==='gr'){mk.position.y=.04;mk.rotation.set(-Math.PI/2,0,0)}else{mk.lookAt(C.cam.position)}}else mk.visible=false}

  /* ================= persos ================= */
  function mkPlayer(S,o){var p=M3.perso(S,{x:o.x||0,z:o.z||0,av:o.av,random:o.random});var def=BOW_BY[o.bow||'']||BOWS[0],bw=bowMesh(def);S.scene.add(bw);var nk=arrowMesh(def);nk.visible=false;S.scene.add(nk);quiver(p,def);
    var pl={p:p,bow:bw,nock:nk,bowId:def.id,y:0,vy:0,vx:0,vz:0,draw:0,drawing:false,pitch:0,nockW:new T.Vector3(),grip:new T.Vector3()};return pl}
  function setBow(S,pl,id){if(pl.bowId===id&&pl.bow)return;var def=BOW_BY[id]||BOWS[0];if(pl.bow){S.scene.remove(pl.bow)}pl.bow=bowMesh(def);S.scene.add(pl.bow);if(pl.nock)S.scene.remove(pl.nock);pl.nock=arrowMesh(def);pl.nock.visible=false;S.scene.add(pl.nock);pl.bowId=def.id}
  var _a=new T.Vector3(),_b=new T.Vector3(),_ql=new T.Vector3();
  function pose(pl,dt){var p=pl.p,P=p.P,dr=pl.drawing?pl.draw:0,pit=pl.pitch;
    if(P){var A=P.arms,E=P.elbows;
      if(pl.drawing){var k=Math.min(1,(pl.drawT||0)*6),th=lerp(.9,Math.PI/2,dr)-pit,ph=lerp(2.2,2.75,dr);/* de profil : bras gauche vers la cible, coude droit tiré en arrière */
        A[0].rotation.set(lerp(A[0].rotation.x,0,k),0,lerp(A[0].rotation.z,-Math.PI/2-pit,k));E[0].rotation.set(0,0,0);
        A[1].rotation.set(lerp(A[1].rotation.x,0,k),0,lerp(A[1].rotation.z,th,k));E[1].rotation.set(0,0,ph*k);
        P.head.rotation.set(0,1.3*k,-pit*.6*k)}
    }
    p.g.updateMatrixWorld(true);
    var ry=p.g.rotation.y,f=fwd(ry,pit);
    if(P){P.hands[0].getWorldPosition(pl.grip);P.hands[1].getWorldPosition(_b)}else{pl.grip.copy(p.g.position).add(new T.Vector3(0,1.3,0)).addScaledVector(f,.5);_b.copy(pl.grip).addScaledVector(f,-.5)}
    var bw=pl.bow;
    if(pl.drawing){bw.position.copy(pl.grip);_a.copy(pl.grip).add(f);bw.lookAt(_a);bw.rotateZ(-.12);
      /* corde tirée jusqu'à la main droite (dans le repère de l'arc) */
      pl.nockW.copy(pl.grip).addScaledVector(f,bw.userData.tipT.z-.02);
      if(P){_a.copy(pl.grip).addScaledVector(f,-.72);_a.y=Math.max(_a.y,_b.y-.05);_b.lerp(_a,.5);pl.nockW.lerp(_b,dr)}else pl.nockW.addScaledVector(f,-.6*dr)
      _ql.copy(pl.nockW);bw.worldToLocal(_ql);setString(bw,_ql);
      pl.nock.visible=true;pl.nock.position.copy(pl.nockW).addScaledVector(f,.55*1.0);_a.copy(pl.nockW).addScaledVector(f,5);pl.nock.lookAt(_a);pl.nock.scale.setScalar(1)}
    else{bw.position.copy(pl.grip);bw.rotation.set(0,ry+Math.PI/2,0,'YXZ');bw.rotateZ(.55);bw.rotateY(-.25);setString(bw,null);pl.nock.visible=false;pl.nockW.copy(pl.grip)}}
  function lerp(a,b,k){return a+(b-a)*k}
  /* marche / course : notre propre cycle de pas (amplitude et cadence selon la vitesse, bras pliés et buste penché au sprint) */
  function loco(pl,dt,v,gr){var P=pl.p.P;if(!P)return;var tw=gr&&v>.35?1:0;pl.lw=(pl.lw||0)+(tw-(pl.lw||0))*Math.min(1,dt*9);var w=pl.lw,run=K.clamp((v-4.6)/4,0,1),wk=K.clamp(v/4.6,0,1);
    pl.ph=(pl.ph||0)+dt*Math.PI*2*(.9+v*.2);var s=Math.sin(pl.ph),c=Math.cos(pl.ph);pl.lean=(pl.lean||0)+(((.06+.26*run)*w*wk)-(pl.lean||0))*Math.min(1,dt*6);
    P.torso.rotation.x=-pl.lean;P.head.rotation.x=pl.lean*.7+(P.head.rotation.x||0)*.3;if(w<.01){return}
    var A=(.3+.25*wk+.35*run)*w,L=P.legs,Kn=P.knees,Ar=P.arms,E=P.elbows;
    L[0].rotation.x=s*A+pl.lean*.6;L[1].rotation.x=-s*A+pl.lean*.6;Kn[0].rotation.x=(Math.max(0,c)*(.5+.9*run)+.08)*w;Kn[1].rotation.x=(Math.max(0,-c)*(.5+.9*run)+.08)*w;
    P.root.position.y=Math.abs(c)*(.025+.05*run)*w-(.02*run*w);
    if(!pl.drawing){var aA=A*(.8+.3*run);Ar[0].rotation.x=-s*aA*.55+.12;Ar[1].rotation.x=s*aA;E[0].rotation.x=.45+.5*run;E[1].rotation.x=(.2+1.1*run)*w;Ar[1].rotation.z=.1+.08*run}
    P.torso.rotation.y=s*.08*w*wk}
  function unwrap(a,cur){while(a-cur>Math.PI)a-=Math.PI*2;while(a-cur<-Math.PI)a+=Math.PI*2;return a}

  /* ================= villageois ================= */
  function npcs(S){S.npcs=[];var n=S.room?4:6;for(var i=0;i<n;i++){var R=[17,17.5,28.5,33,33.5,16.5][i],ang=i*1.1;var o={p:M3.perso(S,{random:true}),mode:'ring',R:R,ang:ang,dir:i%2?1:-1,sp:K.rnd(1.1,1.6),wait:0,hop:0};o.p.g.traverse(function(m){if(m.isMesh)m.castShadow=false});S.npcs.push(o)}
    STANDS.forEach(function(st,k){if(S.room&&k%2)return;var o={p:M3.perso(S,{random:true,x:st.x+4.2,z:-2.2}),mode:'watch',x:st.x+4.2,z:-2.2,wait:0,hop:0};o.p.yaw=Math.PI*.8;o.p.g.rotation.y=o.p.yaw;o.p.g.traverse(function(m){if(m.isMesh)m.castShadow=false});S.npcs.push(o)})}
  function npcStep(S,dt,cam){S.npcs.forEach(function(o){var g=o.p.g.position,far=g.distanceTo(cam.position)>70;o.p.g.visible=!far;if(o.flee>0)o.flee-=dt;
      if(o.ko>0){o.ko-=dt;var fall=o.ko>.7?1:o.ko/.7;o.p.g.rotation.x+=(1.45*fall-o.p.g.rotation.x)*Math.min(1,dt*9);g.y=0;M3.anim(o.p,dt,{});return}else if(o.p.g.rotation.x)o.p.g.rotation.x*=Math.max(0,1-dt*10);if(o.hop>0){o.hop-=dt;g.y=Math.max(0,Math.sin((.4-o.hop)/.4*Math.PI)*.35)}else g.y=0;
      if(o.mode==='ring'){if(o.wait>0){o.wait-=dt;if(!far){M3.anim(o.p,dt,{});loco(o,dt,0,true)}return}if(Math.random()<dt*.06){o.wait=K.rnd(2,5);if(Math.random()<.3)o.dir*=-1}
        o.ang+=o.dir*o.sp/o.R*dt;var nx=PC.x+Math.sin(o.ang)*o.R,nz=PC.z+Math.cos(o.ang)*o.R;if(nz<PC.z-o.R*.8&&o.R<20){o.dir*=-1;o.ang+=o.dir*o.sp/o.R*dt*2}
        var dx=nx-g.x,dz=nz-g.z;g.x=nx;g.z=nz;o.p.yaw=unwrap(Math.atan2(-dx,-dz),o.p.g.rotation.y);if(!far){M3.anim(o.p,dt,{});loco(o,dt,o.flee>0?o.sp*3:o.sp,true)}}
      else if(!far){var cp=S.me.p.g.position;if(cp.distanceTo(g)<10)o.p.yaw=unwrap(Math.atan2(-(cp.x-g.x),-(cp.z-g.z)),o.p.g.rotation.y);M3.anim(o.p,dt,{})}})}

  /* ================= interface : viseur, aide, mini-carte ================= */
  var UI=null;
  function ui(C){var st=C.cv.parentNode;if(UI&&UI.st===st){return UI}UI={st:st};
    var cr=document.createElement('div');cr.style.cssText='position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid rgba(255,255,255,.9);border-radius:50%;box-shadow:0 0 0 1px rgba(20,18,16,.45);pointer-events:none;transition:transform .08s,border-color .1s;z-index:3';
    var dot=document.createElement('i');dot.style.cssText='position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;background:#e2361b;border-radius:50%';cr.appendChild(dot);st.appendChild(cr);UI.cr=cr;
    var pr=document.createElement('div');pr.style.cssText='position:absolute;left:50%;bottom:7%;transform:translateX(-50%);background:rgba(20,18,16,.82);color:#f1ece2;font:600 13px/1.35 "IBM Plex Mono",monospace;padding:7px 12px;border-radius:4px;pointer-events:none;text-align:center;z-index:3;max-width:80%';st.appendChild(pr);UI.pr=pr;
    var ms=document.createElement('div');ms.style.cssText='position:absolute;left:50%;top:16%;transform:translateX(-50%);background:#f1ece2;color:#141210;border:2px solid #141210;font:600 14px/1.45 "IBM Plex Mono",monospace;padding:9px 16px;pointer-events:none;text-align:center;z-index:3;box-shadow:4px 4px 0 #141210';st.appendChild(ms);UI.ms=ms;
    var mp=document.createElement('canvas');mp.width=150;mp.height=150;mp.className='mini-carte';mp.style.cssText='position:absolute;right:10px;bottom:10px;width:16%;max-width:150px;aspect-ratio:1;border:2px solid #141210;border-radius:50%;background:#7db35f;pointer-events:none;z-index:3';st.appendChild(mp);UI.mp=mp;
    var fr=document.createElement('div');fr.style.cssText='position:absolute;left:1.25%;bottom:2.2%;width:31.25%;aspect-ratio:16/9;border:2px solid #141210;box-shadow:3px 3px 0 rgba(20,18,16,.5);pointer-events:none;z-index:3;display:none';var fl=document.createElement('span');fl.textContent='Caméra flèche · C pour couper';fl.style.cssText='position:absolute;left:0;top:-2px;transform:translateY(-100%);background:#141210;color:#f1ece2;font:600 11px "IBM Plex Mono",monospace;padding:2px 6px';fr.appendChild(fl);st.appendChild(fr);UI.fr=fr;
    UI.all=[cr,pr,ms,mp,fr];return UI}
  function uiHide(){if(UI)UI.all.forEach(function(e){e.style.display='none'})}
  function mapBase(S){var c=document.createElement('canvas'),s=2;c.width=c.height=272*s;var g=c.getContext('2d');function X(x){return (x+136)*s}function Z(z){return (z+136)*s}
    g.fillStyle='#7db35f';g.fillRect(0,0,c.width,c.height);g.fillStyle='#3f7a34';g.fillRect(0,0,c.width,5*s);g.fillRect(0,c.height-5*s,c.width,5*s);g.fillRect(0,0,5*s,c.height);g.fillRect(c.width-5*s,0,5*s,c.height);
    g.fillStyle='#b9b0a0';g.beginPath();g.arc(X(PC.x),Z(PC.z),21*s,0,7);g.fill();g.lineWidth=4.5*s;g.strokeStyle='#cfc6b6';g.beginPath();g.arc(X(PC.x),Z(PC.z),33.2*s,0,7);g.stroke();g.fillRect(X(-3.5),Z(-5),7*s,30*s);g.fillStyle='#cdb47f';g.fillRect(X(-65),Z(-4),130*s,6*s);
    g.fillStyle='#4aa3d8';g.beginPath();g.arc(X(PC.x),Z(PC.z),3.2*s,0,7);g.fill();g.beginPath();g.arc(X(LK.x),Z(LK.z),LK.r*s,0,7);g.fill();g.fillStyle='#e8c45a';g.fillRect(X(MILL.x-29),Z(95),58*s,29*s);g.fillStyle='#f1e6d0';g.beginPath();g.arc(X(MILL.x),Z(MILL.z),3*s,0,7);g.fill();g.fillStyle='#3f6b34';g.globalAlpha=.35;g.fillRect(X(-134),Z(-80),64*s,210*s);g.globalAlpha=1;
    S.houses.forEach(function(h){g.save();g.translate(X(h.x),Z(h.z));g.rotate(-h.a);g.fillStyle='#a8583a';g.fillRect(-h.w/2*s,-h.d/2*s,h.w*s,h.d*s);g.restore()});
    STANDS.forEach(function(st,k){g.fillStyle='#97cb75';g.fillRect(X(st.x-4.8),Z(-72),9.6*s,64*s);var hx='#'+('00000'+st.c.toString(16)).slice(-6);g.fillStyle=hx;g.fillRect(X(st.x-3),Z(-7.8),6*s,4.4*s)});
    return c}
  function drawMap(S){var u=UI,g=u.mp.getContext('2d'),W=150,me=S.me.p.g.position,s=2,base=S.mapBase,yaw=S.yaw;g.save();g.clearRect(0,0,W,W);g.beginPath();g.arc(W/2,W/2,W/2,0,7);g.clip();g.fillStyle='#5f9646';g.fillRect(0,0,W,W);
    g.translate(W/2,W/2);g.rotate(yaw);g.translate(-(me.x+136)*s,-(me.z+136)*s);g.drawImage(base,0,0);
    function pin(x,z,col,txt,r){g.save();g.translate((x+136)*s,(z+136)*s);g.rotate(-yaw);g.fillStyle=col;g.beginPath();g.arc(0,0,r||7,0,7);g.fill();g.lineWidth=2;g.strokeStyle='#141210';g.stroke();if(txt){g.fillStyle='#fff';g.font='700 10px "IBM Plex Mono",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,.5)}g.restore()}
    STANDS.forEach(function(st,k){pin(st.x,-5.6,'#'+('00000'+st.c.toString(16)).slice(-6),String(k+1))});pin(SHOP.x,SHOP.z,'#f3c623','$');
    S.tgs.forEach(function(t){if(t.town!=null&&t.done)pin(t.c.x,t.c.z,'#3fbf6a','✓',5)});
    (S.rem||[]).forEach(function(r){var q=r.pl.p.g.position;pin(q.x,q.z,'#3fa9ff','',4.5)});
    g.restore();g.save();g.translate(W/2,W/2);g.fillStyle='#e2361b';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-8);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.closePath();g.fill();g.stroke();g.restore()}

  /* ================= boutique d'arcs ================= */
  var bg=null,sure='',shopCb=null,THUMB={};
  function thumb(def){if(THUMB[def.id])return THUMB[def.id];var c=document.createElement('canvas');c.width=c.height=120;var g=c.getContext('2d'),hx=function(n){return '#'+('00000'+n.toString(16)).slice(-6)};g.fillStyle='#e9e2d3';g.fillRect(0,0,120,120);
    g.lineCap='round';g.strokeStyle=hx(def.str);g.lineWidth=1.5;g.beginPath();g.moveTo(40,12);g.lineTo(40,108);g.stroke();
    g.strokeStyle=hx(def.wood);g.lineWidth=def.kind==='long'?7:6;g.beginPath();if(def.kind==='long'){g.moveTo(40,12);g.quadraticCurveTo(92,60,40,108)}else{g.moveTo(46,10);g.quadraticCurveTo(36,20,52,30);g.quadraticCurveTo(96,60,52,90);g.quadraticCurveTo(36,100,46,110)}g.stroke();
    g.fillStyle=hx(def.grip);g.fillRect(66,50,10,20);if(def.stab){g.strokeStyle='#111';g.lineWidth=3;g.beginPath();g.moveTo(74,64);g.lineTo(112,64);g.stroke();g.fillStyle=hx(RED);g.fillRect(108,60,8,8)}
    if(def.gold){g.fillStyle='#e8c25a';[[50,24],[56,30],[50,96],[56,90]].forEach(function(q){g.beginPath();g.ellipse(q[0],q[1],3,7,.6,0,7);g.fill()})}
    if(def.glow){g.fillStyle='#ffa31a';g.beginPath();g.arc(71,44,5,0,7);g.fill();g.strokeStyle='rgba(255,122,26,.6)';g.lineWidth=3;g.beginPath();g.moveTo(84,60);g.lineTo(116,58);g.stroke()}
    g.strokeStyle='#c89a5a';g.lineWidth=2;g.beginPath();g.moveTo(14,60);g.lineTo(96,60);g.stroke();g.fillStyle=hx(def.fl);g.beginPath();g.moveTo(14,60);g.lineTo(24,54);g.lineTo(24,66);g.closePath();g.fill();
    var c2=document.createElement('canvas');c2.width=160;c2.height=100;var g2=c2.getContext('2d');g2.fillStyle='#e9e2d3';g2.fillRect(0,0,160,100);g2.drawImage(c,0,0,120,120,28,2,96,96);return THUMB[def.id]=c2.toDataURL()}
  function stat(def){var dr=Math.round((1-(def.draw-.45)/.45)*5),pw=Math.round((def.v-58)/5);return 'Bandage '+'●'.repeat(Math.max(1,dr))+'○'.repeat(Math.max(0,5-dr))+' · Puissance '+'●'.repeat(Math.max(1,pw))+'○'.repeat(Math.max(0,5-pw))}
  function shopRender(){if(!bg)return;var eq=bowEq(),c=coins(),h='<div class="kts" role="dialog" aria-modal="true" aria-label="Boutique d\'arcs"><div class="kts-h"><h3>Boutique d\'arcs<small>Tir à l\'arc 3D</small></h3><span class="kts-bal">'+c.toLocaleString('fr-FR')+' zgegcoins</span><button type="button" class="kts-x" data-x aria-label="Fermer">×</button></div><div class="kts-sec"><h4>Arcs <i>achetés une fois, gardés pour toujours</i></h4><div class="kts-g">';
    BOWS.forEach(function(b){var own=bowOwns(b.id),on=b.id===eq,btn;if(on)btn='<button type="button" class="eq" disabled>Équipé ✓</button>';else if(own)btn='<button type="button" data-eq="'+b.id+'">Équiper</button>';else if(sure===b.id)btn='<button type="button" class="sure" data-buy="'+b.id+'">Confirmer : −'+b.p.toLocaleString('fr-FR')+' ?</button>';else btn='<button type="button" class="buy" data-ask="'+b.id+'"'+(c<b.p?' disabled':'')+'>'+(c<b.p?'Il faut ':'Acheter · ')+b.p.toLocaleString('fr-FR')+' zgeg</button>';
      h+='<div class="kts-c'+(on?' on':'')+'"><div class="im"><img alt="" src="'+thumb(b)+'"></div><div class="tx"><b>'+PP.esc(b.n)+'</b><small>'+PP.esc(b.d)+'<br>'+stat(b)+'</small></div>'+btn+'</div>'});
    var CL=PP.cloud;h+='</div></div><p class="kts-f">'+(CL&&CL.user?'Tes arcs sont enregistrés sur ton compte.':'Connecte-toi à ton compte pour garder tes arcs sur tous tes appareils.')+' Les zgegcoins se gagnent en finissant les séries des stands (plus tu marques, plus tu gagnes) et en trouvant les cibles cachées. En salon, les autres voient ton arc.</p></div>';
    var sc=bg.firstChild?bg.firstChild.scrollTop:0;bg.innerHTML=h;bg.firstChild.scrollTop=sc}
  function shopOpen(cb){try{PP.ktSkins&&PP.ktSkins.css()}catch(e){}if(bg)return;sure='';shopCb=cb||null;bg=document.createElement('div');bg.className='kts-bg';document.body.appendChild(bg);shopRender();var x=bg.querySelector('[data-x]');if(x)x.focus();try{PP.sfx&&PP.sfx.play('ui')}catch(e){}
    bg.addEventListener('click',function(e){if(e.target===bg||e.target.closest('[data-x]'))return shopClose();var t=e.target.closest('button');if(!t||t.disabled)return;
      if(t.dataset.eq!=null){var o=bowData();o.e=t.dataset.eq;bowSave(o);sure='';shopRender();snd('coin');changed()}
      else if(t.dataset.ask!=null){sure=t.dataset.ask;shopRender()}
      else if(t.dataset.buy!=null){var b=BOW_BY[t.dataset.buy];sure='';if(b&&!bowOwns(b.id)){var cc=coins();if(cc<b.p){PP.toast('Pas assez de zgegcoins ('+cc+' / '+b.p+')','warn')}else{PP.store('zg',cc-b.p);try{PP.zg&&PP.zg.refresh()}catch(_){}var o2=bowData();o2.o.push(b.id);o2.e=b.id;bowSave(o2);PP.toast(b.n+' acheté (−'+b.p+' zgegcoins) et équipé !','ok');snd('ding');changed()}}shopRender()}});
    bg.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Escape')shopClose()})}
  function shopClose(){if(bg){bg.remove();bg=null;var f=shopCb;shopCb=null;if(f)f()}}
  function changed(){var S=A.cur;if(S&&S.me){S.bowId=bowEq();setBow(S,S.me,S.bowId)}}
  document.addEventListener('pp-go',function(){shopClose()});
  document.addEventListener('change',function(e){if(!e.target||e.target.id!=='ar-pvp')return;if(net&&net.inRoom()&&!net.isHost){e.target.checked=PVP;PP.toast('C\'est le chef du salon qui choisit le mode','warn');return}PVP=e.target.checked});
  PP.archBows={open:shopOpen,list:BOWS,equipped:bowEq,mesh:bowMesh,fleche:arrowMesh};

  /* ================= en salon : les autres joueurs ================= */
  function remoteGet(S,id){var r=(S.rem||[]).filter(function(q){return q.id===id})[0];if(r)return r;var pi=(net.players||[]).filter(function(q){return q.id===id})[0];if(!pi)return null;
    var pl=mkPlayer(S,{av:pi.av,random:!pi.av,x:0,z:-2});var lab=new T.Sprite(new T.SpriteMaterial({map:TX.name(pi.name||'?'),depthTest:false,transparent:true}));lab.scale.set(2.4,.6,1);lab.renderOrder=5;S.scene.add(lab);
    r={id:id,name:pi.name,pl:pl,lab:lab,tx:0,ty:0,tz:-2,yaw:0};S.rem.push(r);return r}
  function remoteStep(S,dt){S.rem=(S.rem||[]).filter(function(r){var ok=(net.players||[]).some(function(q){return q.id===r.id});if(!ok){S.scene.remove(r.pl.p.g);S.scene.remove(r.pl.bow);S.scene.remove(r.pl.nock);S.scene.remove(r.lab)}return ok});
    S.rem.forEach(function(r){var pl=r.pl,g=pl.p.g.position,k=Math.min(1,dt*12),ox=g.x,oz=g.z;g.x+=(r.tx-g.x)*k;g.z+=(r.tz-g.z)*k;g.y+=(r.ty-g.y)*k;pl.p.yaw=unwrap(r.yaw,pl.p.g.rotation.y);var mv=Math.hypot(g.x-ox,g.z-oz)/Math.max(dt,1e-3);
      if(r.j&&!r.jl)pl.p.st.jump=1;r.jl=r.j;pl.p.g.rotation.x+=((r.ko?1.45:0)-pl.p.g.rotation.x)*Math.min(1,dt*9);pl.mvS=(pl.mvS||0)+(mv-(pl.mvS||0))*Math.min(1,dt*8);M3.anim(pl.p,dt,{jumpSpeed:1.45});loco(pl,dt,pl.mvS,g.y<.05);pl.drawT=pl.drawing?(pl.drawT||0)+dt:0;pose(pl,dt);r.lab.position.set(g.x,g.y+2.05,g.z)})}

  /* ================= le jeu ================= */
  PP.mini({id:'arch',three:true,ownOnline:true,fov:62,rec:false,
    intro:function(m){return m==='online'?'<b>Concours en salon</b> : 3 minutes dans le même village. Chaque stand = une série de 5 flèches, tous les points comptent, et les cibles à trouver rapportent 20 points. Le meilleur score du salon gagne. Tu vois tes potes et leurs flèches en direct.<br><label style="display:inline-flex;gap:8px;align-items:center;margin-top:10px;font-weight:700;cursor:pointer"><input type="checkbox" id="ar-pvp"'+(PVP?' checked':'')+'> Mode duel : les flèches touchent aussi les joueurs (+25 pts par touche)</label><br><small>Le chef du salon choisit.</small><br><i>Clique dans le jeu pour capturer la souris, Échap pour la libérer.</i>'
      :'Bienvenue à la fête du tir ! Balade-toi librement dans le village, sans chrono. 5 stands de tir t\'attendent (une série de 5 flèches chacun, avec ton record), des cibles cachées partout (maisons, moulin, et des animaux en mousse dans la forêt, au lac et dans les prés) et une <b>boutique d\'arcs</b> près de la grande rue. Chaque série terminée te rapporte des zgegcoins.<br>Maintiens le clic pour bander l\'arc : une légère courbe montre où la flèche va tomber.<br><i>Clique dans le jeu pour capturer la souris, Échap pour la libérer.</i>'},
    keys:function(m){return '<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> : marcher · <kbd>Maj</kbd> : sprint · <kbd>Espace</kbd> : sauter · souris : regarder · clic maintenu : bander, relâcher : tirer · <kbd>E</kbd> / <kbd>B</kbd> : boutique d\'arcs'+(m==='online'?'':' · <kbd>X</kbd> : finir la balade')},
    init:function(S,C){
      M3.world(S,{sky:0xa9d6ef,ground:false,near:130,far:560,shadow:30});C.cam.far=800;C.cam.updateProjectionMatrix();S.sun.shadow.mapSize.set(2048,2048);S.sun.shadow.camera.far=80;S.sun.intensity=2.1;S.scene.fog.color.setHex(0xbfdff2);S.scene.background=new T.Color(0xa9d6ef);
      S.tx={grass:TX.grass(),cobble:TX.cobble(),dirt:TX.dirt(),lane:TX.lane(),straw:TX.straw(),plaster:TX.plaster(),roof:TX.roof(),wood:TX.wood(),target:TX.target(),flash:tex(64,64,function(g){var gr=g.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)})};
      S.tx.roof.repeat.set(.5,.5);
      S.col=[];S.arrows=[];S.stuck=[];S.parts=[];S.town=0;S.shots=0;S.coins=0;S.ser=null;S.stDone=STANDS.map(function(){return false});S.best=STANDS.map(function(st,k){return +C.best('st'+k)||0});
      S.room=S.mode==='online'&&S.live&&net&&net.inRoom();S.rem=[];S.pvp=!!(S.room&&net.isHost&&PVP);S.kos=0;
      S.townN=0;S.tgs=[];buildWorld(S);
      /* cibles cachées sur les maisons (une sur trois, parfois à l'arrière) */
      var hn=0;S.houses.forEach(function(h,i){if(h.farm||i%3!==1&&i!==S.houses.length-1)return;if(hn>=11)return;hn++;var back=i%2===0,s=back?-1:1,n=new T.Vector3(Math.sin(h.a)*s,0,Math.cos(h.a)*s),side=new T.Vector3(Math.cos(h.a),0,-Math.sin(h.a)),
        c=new T.Vector3(h.x,0,h.z).addScaledVector(n,h.d/2+.18).addScaledVector(side,(i%2?1:-1)*(h.w/2-1.1));c.y=Math.min(h.h-.6,3.4);addTownTarget(S,c,n,.6,false)});
      addTownTarget(S,new T.Vector3(MILL.x,6.6,MILL.z+3.05),new T.Vector3(0,0,1),.7,false);
      npcs(S);
      S.bowId=bowEq();var sp=S.room?[(net.slot?net.slot(net.me.id):0)*2.2-4,-1]:[0,-1];S.me=mkPlayer(S,{x:sp[0],z:sp[1],bow:S.bowId});S.me.p.yaw=0;
      S.yaw=0;S.pitch=-.12;S.draw=0;S.drawing=false;S.recoil=0;S.piv=new T.Vector3(sp[0],1.5,sp[1]);S.msg=null;S.paused=false;
      var pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(130*3),3));S.pv=new T.Line(pg,new T.LineDashedMaterial({color:0xffffff,dashSize:.35,gapSize:.3,transparent:true,opacity:.42,depthWrite:false}));S.pv.frustumCulled=false;S.pv.visible=false;S.scene.add(S.pv);
      S.pvMk=new T.Mesh(new T.RingGeometry(.1,.17,24),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false,depthTest:false}));S.pvMk.renderOrder=6;S.pvMk.visible=false;S.scene.add(S.pvMk);
      S.acam=new T.PerspectiveCamera(55,16/9,.05,300);S.camOn=PP.text('ar-cam')!=='0';
      S.scene.onAfterRender=function(R){var a=S.fl;if(S.inInset||!a||!S.camOn||S.over||(a.endT||0)>1.4)return;S.inInset=true;var w=300,h=169,x=12,y=S.room?64:12,sa=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setScissorTest(true);R.setScissor(x,y,w,h);R.setViewport(x,y,w,h);R.clear(true,true,false);
        try{R.render(S.scene,S.acam)}catch(e){}R.setScissorTest(false);R.setViewport(0,0,960,540);R.shadowMap.autoUpdate=sa;S.inInset=false};
      var u=ui(C);u.all.forEach(function(e){e.style.display=''});u.ms.style.display='none';u.fr.style.display='none';u.fr.style.bottom=S.room?'11.9%':'2.2%';u.prH=null;u.msH=null;S.mapBase=mapBase(S);A.cur=S;
      if(S.room){C.listen(function(m,from){if(m.t==='rel'&&m.d&&m.from!==net.me.id){var d=m.d;
          if(d.t==='ar-p'){if(m.from==='host'&&d.pv!=null&&!net.isHost)S.pvp=!!d.pv;var r=remoteGet(S,m.from);if(r){r.ko=d.k?1:0;r.tx=d.x;r.ty=d.y;r.tz=d.z;r.yaw=d.r;r.j=d.j;r.pl.pitch=d.pi||0;r.pl.drawing=!!d.dr;r.pl.draw=d.dr||0;if(d.b!=null&&d.b!==r.pl.bowId)setBow(S,r.pl,d.b)}}
          if(d.t==='ar-hit'&&d.v===net.me.id&&!(S.me.ko>0)&&!(S.me.inv>0)){S.me.ko=3;S.drawing=false;var who=(net.players||[]).filter(function(q){return q.id===m.from})[0];C.pop('Touché par '+(who?who.name:'un pote')+' !','#e2361b');snd('thud');C.shake(6)}
          if(d.t==='ar-s'){var bd=BOW_BY[d.b]||BOWS[0];spawnArrow(S,new T.Vector3(d.p[0],d.p[1],d.p[2]),new T.Vector3(d.v[0],d.v[1],d.v[2]),bd,true);snd('twang')}}
        PP.mini.room.msg(m,from,S,{id:'arch'},C)})}},
    hud:function(S){var me=S.me.p.g.position,k=standAt(me.x,me.z),h='';
      if(S.room){var left=Math.max(0,Math.ceil(CONC-S.t));h+='<span>'+(S.pvp?'Duel':'Concours')+' <b>'+Math.floor(left/60)+':'+('0'+left%60).slice(-2)+'</b></span>'}
      h+='<span>Score <b>'+S.score+'</b></span>';
      var se=S.ser;if(se)h+='<span>'+STANDS[se.k].n+' · flèche <b>'+Math.min(QUOTA,se.n)+' / '+QUOTA+'</b> · <b>'+(se.pts)+'</b> pts</span>';else if(k>=0)h+='<span>Stand '+(k+1)+' · '+STANDS[k].n+(S.best[k]?' · record <b>'+S.best[k]+'</b>':'')+'</span>';
      h+='<span>Cibles à trouver <b>'+S.town+' / '+S.townN+'</b></span><span>Zgeg <b>+'+S.coins+'</b></span>';
      return h+(S.room?PP.mini.room.hud(S,{id:'arch'}):'')},
    step:function(S,C,dt){var me=S.me,p=me.p,g=p.g.position,keys=C.keys,u=UI;
      if(S.room&&S.t>=CONC){endRoom(S,C);return}
      if(S.me.ko>0){S.me.ko-=dt;S.drawing=false;S.draw=0;p.g.rotation.x+=(1.45-p.g.rotation.x)*Math.min(1,dt*9);if(S.me.ko<=0){var ra=K.rnd(0,6.28);g.set(PC.x+Math.sin(ra)*18,0,PC.z+Math.cos(ra)*18);p.g.rotation.x=0;S.camD=null;S.piv.set(g.x,1.5,g.z);S.me.inv=2}}else if(p.g.rotation.x)p.g.rotation.x=0;
      if(S.me.inv>0)S.me.inv-=dt;
      var lock=!S.paused&&!(S.me.ko>0);
      /* déplacements : relatifs à la caméra ; sprint, saut */
      var f=lock?(keys.KeyW||keys.KeyZ||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0):0,st=lock?(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.KeyQ||keys.ArrowLeft?1:0):0,sy=Math.sin(S.yaw),cy=Math.cos(S.yaw),mx=-sy*f+cy*st,mz=-cy*f-sy*st,l=Math.hypot(mx,mz);if(l>0){mx/=l;mz/=l}
      var sprint=(keys.ShiftLeft||keys.ShiftRight)&&!S.drawing&&f>=0,spd=S.drawing?2.2:sprint?9:4.8,kk=1-Math.exp(-dt*(me.y>0?3:14));me.vx+=(mx*spd-me.vx)*kk;me.vz+=(mz*spd-me.vz)*kk;
      var q=pushOut(S,g.x+me.vx*dt,g.z+me.vz*dt,me.y,.42);g.x=q[0];g.z=q[1];
      if(me.y>0||me.vy>0){me.vy-=18*dt;me.y=Math.max(0,me.y+me.vy*dt);if(me.y===0)me.vy=0}g.y=me.y;
      var mv=Math.hypot(me.vx,me.vz);
      if(S.drawing)p.yaw=unwrap(S.yaw-Math.PI/2,p.g.rotation.y);else if(l>0)p.yaw=unwrap(Math.atan2(-mx,-mz),p.g.rotation.y);
      M3.anim(p,dt,{jumpSpeed:1.45});loco(me,dt,mv,me.y===0&&!(p.st.jump>0));
      /* arc */
      if(S.drawing&&S.me.ko>0)S.drawing=false;
      if(S.drawing){S.draw=Math.min(1,S.draw+dt/curBow(S).draw);S.drawT=(S.drawT||0)+dt;if(S.draw>=1&&!S.fullS){S.fullS=1;snd('creak')}}else{S.drawT=0;S.fullS=0}
      me.drawing=S.drawing;me.draw=S.draw;me.drawT=S.drawT;me.pitch=K.clamp(S.pitch+.05,-.7,.75);pose(me,dt);
      /* caméra libre en orbite (épaule droite), un peu plus près quand on bande */
      var fw=fwd(S.yaw,S.pitch),rt=new T.Vector3(Math.cos(S.yaw),0,-Math.sin(S.yaw)),dr=S.drawing?S.draw:0,dist=S.drawing?2.9:4.6,side=S.drawing?.85:.5;
      S.piv.lerp(new T.Vector3(g.x,g.y+1.55+(S.drawing?.22:0),g.z),1-Math.exp(-dt*14));var piv=S.piv.clone().addScaledVector(rt,side),want=piv.clone().addScaledVector(fw,-dist);
      for(var i=1;i<=8;i++){var tt=i/8,px=piv.x+(want.x-piv.x)*tt,py=piv.y+(want.y-piv.y)*tt,pz=piv.z+(want.z-piv.z)*tt,hit=false;for(var j=0;j<S.col.length;j++){if(inCol(S.col[j],px,py,pz,.2)){hit=true;break}}if(hit){want=piv.clone().addScaledVector(fw,-Math.max(.6,dist*(i-1)/8));break}}
      if(want.y<.35)want.y=.35;S.camD=S.camD?S.camD.lerp(want,1-Math.exp(-dt*25)):want.clone();var cam=C.cam;cam.position.copy(S.camD);cam.rotation.set(S.pitch-S.recoil*.02,S.yaw,0,'YXZ');S.recoil=Math.max(0,S.recoil-dt*6);
      var fov=62-dr*14;if(Math.abs(cam.fov-fov)>.05){cam.fov+=(fov-cam.fov)*Math.min(1,dt*10);cam.updateProjectionMatrix()}
      /* courbe de visée */
      if(S.drawing&&S.draw>.08)preview(S,C);else{S.pv.visible=false;S.pvMk.visible=false}
      /* monde vivant */
      S.tgs.forEach(function(t){if(t.mv){var x=t.x0+Math.sin(S.t*.85)*t.mv;t.g.position.x=x;t.c.x=x;t.cl.x=x}});
      balloonsStep(S,dt);
      S.arrows.forEach(function(a){arrowStep(S,C,a,dt);if(!a.live&&!a.trDone){a.trT+=dt}var tp=a.tr.geometry.attributes.position,n=tp.count;if(a.live){for(var k2=n-1;k2>0;k2--)tp.setXYZ(k2,tp.getX(k2-1),tp.getY(k2-1),tp.getZ(k2-1));tp.setXYZ(0,a.p.x,a.p.y,a.p.z);tp.needsUpdate=true}else{a.tr.material.opacity=Math.max(0,.75-a.trT*2)}});
      S.arrows=S.arrows.filter(function(a){if(!a.live&&a.trT>.4){S.scene.remove(a.tr);a.tr.geometry.dispose();a.tr.material.dispose();return false}return true});
      S.parts=S.parts.filter(function(o){o.t-=dt;if(o.bub){o.m.position.y+=dt*.4;o.m.material.opacity=Math.min(1,o.t*2);if(o.t<=0){if(o.m.parent)o.m.parent.remove(o.m);o.m.material.map.dispose();o.m.material.dispose();return false}return true}if(o.spr){o.m.scale.multiplyScalar(1+dt*o.grow);o.m.material.opacity=Math.max(0,o.t*4)}else{o.v.y-=9.8*dt*.5;o.v.multiplyScalar(1-dt*1.5);o.m.position.addScaledVector(o.v,dt);o.m.rotation.x+=o.r.x*dt;o.m.rotation.y+=o.r.y*dt;if(o.m.position.y<.02){o.m.position.y=.02;o.v.set(0,0,0);o.r.set(0,0,0)}}
        if(o.t<=0){S.scene.remove(o.m);if(o.spr)o.m.material.dispose();else if(o.mat&&!S.parts.some(function(x){return x!==o&&x.mat===o.mat&&x.t>0}))o.mat.dispose();return false}return true});
      npcStep(S,dt,cam);if(S.room)remoteStep(S,dt);
      if(S.water){S.water.position.y=.72+Math.sin(S.t*2)*.015;S.jet.scale.y=1+Math.sin(S.t*9)*.06}if(S.blades)S.blades.rotation.z-=dt*.55;
      S.display.forEach(function(b,i){b.rotation.y=SHOP.a+Math.PI/2+Math.sin(S.t*.8+i)*.35});
      STANDS.forEach(function(st){if(st.mk)st.mk.position.y=7.2+Math.sin(S.t*2+st.x)*.15});
      M3.follow(S,g.x,g.z);
      /* caméra flèche (petite fenêtre en bas à gauche) : suit la dernière flèche, puis montre l'impact */
      var fa=S.fl,insetOn=false;if(fa){if(!fa.live)fa.endT=(fa.endT||0)+dt;insetOn=S.camOn&&(fa.endT||0)<=1.4;if(insetOn){var vv=fa.live?fa.v.clone().normalize():fa.dir0||fa.v.clone().normalize();if(fa.live)fa.dir0=vv.clone();var sd=new T.Vector3(-vv.z,0,vv.x).normalize(),ac=S.acam,tgt=fa.live?fa.p:fa.m.position;
        var want2=fa.live?tgt.clone().addScaledVector(vv,-2.2).addScaledVector(sd,.45).add(new T.Vector3(0,.35,0)):tgt.clone().addScaledVector(vv,-1.6).addScaledVector(sd,1.3).add(new T.Vector3(0,.4,0));if(want2.y<.2)want2.y=.2;
        if(!S.acInit||fa!==S.acFor){ac.position.copy(want2);S.acInit=true;S.acFor=fa}else ac.position.lerp(want2,1-Math.exp(-dt*(fa.live?30:6)));ac.lookAt(fa.live?tgt.clone().addScaledVector(vv,4):tgt)}}
      /* interface */
      var k=standAt(g.x,g.z),ns=nearShop(g.x,g.z);S.nearShop=ns;
      var pr=S.paused?'':ns?'<b>E</b> : ouvrir la boutique d\'arcs · '+coins().toLocaleString('fr-FR')+' zgegcoins':k>=0?(S.ser&&S.ser.k===k?'Série en cours : <b>'+(QUOTA-S.ser.n)+'</b> flèche'+(QUOTA-S.ser.n>1?'s':'')+' restante'+(QUOTA-S.ser.n>1?'s':''):'Stand '+(k+1)+' · '+STANDS[k].n+' — '+STANDS[k].d+' · maintiens le clic pour tirer'):'';
      if(u){if(insetOn)pr='';if(u.prH!==pr){u.prH=pr;u.pr.innerHTML=pr;u.pr.style.display=pr?'':'none'}var fd=insetOn?'':'none';if(u.fr.style.display!==fd)u.fr.style.display=fd;
        u.cr.style.display=S.paused||!S.drawing?'none':'';u.cr.style.transform='scale('+(S.drawing?1-S.draw*.45:1)+')';u.cr.style.borderColor=S.drawing&&S.draw>=1?'#f3c623':'rgba(255,255,255,.9)';
        if(S.msg){S.msg.t-=dt;if(S.msg.t<=0)S.msg=null}var mh=S.msg?S.msg.h:'';if(u.msH!==mh){u.msH=mh;u.ms.innerHTML=mh;u.ms.style.display=mh?'':'none'}
        S.mapT=(S.mapT||0)-dt;if(S.mapT<=0){S.mapT=.06;drawMap(S)}}
      /* en salon : position et score */
      if(S.room){S.pt=(S.pt||0)-dt;if(S.pt<=0){S.pt=.1;try{net.relay({t:'ar-p',x:+g.x.toFixed(2),y:+g.y.toFixed(2),z:+g.z.toFixed(2),r:+p.g.rotation.y.toFixed(2),pi:+me.pitch.toFixed(2),dr:S.drawing?+S.draw.toFixed(2):0,j:me.y>0?1:0,b:S.bowId,k:me.ko>0||me.inv>0?1:0,pv:net.isHost?(S.pvp?1:0):undefined})}catch(e){}}
        S.st2=(S.st2||0)-dt;if(S.st2<=0){S.st2=.5;PP.mini.room.send(S,{id:'arch'},false)}}},
    key:function(S,k,down,C,e){if(!down)return;
      if(k==='Space'&&S.me.y===0&&!S.paused){S.me.vy=6.3;S.me.y=.001;S.me.p.st.jump=1}
      if((k==='KeyE'&&S.nearShop)||k==='KeyB'){openShop(S,C)}
      if(k==='KeyX'&&!S.room){endSolo(S,C)}
      if(k==='KeyC'){S.camOn=!S.camOn;PP.text('ar-cam',S.camOn?'1':'0');C.pop(S.camOn?'Caméra flèche : oui':'Caméra flèche : non')}},
    mouse:function(S,t,x,y,C,e){if(S.paused||S.me.ko>0)return;var lk=document.pointerLockElement===C.cv;
      if(!lk&&!DESK){if(t==='down'){S.tch=[x,y];S.drawing=true;S.draw=0;snd('creak')}else if(t==='move'&&S.tch){S.yaw-=(x-S.tch[0])*.005;S.pitch=K.clamp(S.pitch-(y-S.tch[1])*.004,-.75,.6);S.tch=[x,y]}else if(t==='up'&&S.drawing){S.drawing=false;S.tch=null;if(S.draw>.15)shoot(S,C);else S.draw=0}return}
      if(!lk)return;if(e&&e.button!=null&&e.button!==0&&t==='down')return;
      if(t==='down'){S.drawing=true;S.draw=0;snd('creak')}if(t==='up'&&S.drawing){S.drawing=false;if(S.draw>.15)shoot(S,C);else S.draw=0}},
    close:function(S,C){A.cur=null;uiHide();shopClose();try{C.cam.far=400;C.cam.updateProjectionMatrix()}catch(e){}}});
  function openShop(S,C){S.paused=true;S.drawing=false;S.draw=0;try{C.unlock&&C.unlock()}catch(e){}C.keys={};shopOpen(function(){S.paused=false;S.bowId=bowEq();setBow(S,S.me,S.bowId)})}
  function endSolo(S,C){if(S.over)return;try{C.unlock&&C.unlock()}catch(e){}var det=STANDS.map(function(st,i){return (i+1)+'. '+st.n+' : record <b>'+S.best[i]+'</b>'}).join('<br>');uiHide();
    S.end('Balade terminée !<br>Points marqués : <b>'+S.score+'</b> · zgegcoins gagnés : <b>+'+S.coins+'</b><br>Cibles cachées : <b>'+S.town+' / '+S.townN+'</b><br><br>'+det,true)}
  function endRoom(S,C){if(S.over)return;try{C.unlock&&C.unlock()}catch(e){}uiHide();S.over=true;C.stop();S.endMsg='Ton score : <b>'+S.score+'</b>'+(S.pvp?' · joueurs touchés : <b>'+S.kos+'</b>':'')+' · zgegcoins gagnés : <b>+'+S.coins+'</b>';PP.mini.room.send(S,{id:'arch'},true);PP.mini.room.over(S,{id:'arch'},C)}
  A.shoot=function(){var S=A.cur;S.drawing=false;shoot(S,S.C)};A.fn={spawn:spawnArrow,bows:BOWS};A.shop=function(){var S=A.cur;openShop(S,S.C)};
  document.addEventListener('mousemove',function(e){var S=A.cur;if(!S||!S.C||!S.C.running||S.over||S.paused||PP.cur()!=='arch'||document.pointerLockElement!==S.C.cv)return;var k=S.drawing?.0013:.0024;S.yaw-=e.movementX*k;S.pitch=K.clamp(S.pitch-e.movementY*k,-.75,.6)});
})();

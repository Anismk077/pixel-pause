/* Pixel Pause — Mini-golf 3D, refait en monde ouvert (v2, remplace l'ancien Mini-golf d'arcade2.js).
   - Un grand parc à parcourir en 3e personne : 9 parcours de mini-golf à thème (prairie, moulin, zigzag, plage, lac,
     flipper, tremplin, collines, château) autour d'une place avec fontaine et la boutique de clubs.
   - Sur un départ, E pour jouer le trou. On vise avec la souris (la caméra tourne autour de la balle dans tous les sens,
     molette pour zoomer, V pour la vue du dessus), clic maintenu = jauge de puissance, Z/S = coup levé.
   - Quand on tire, une caméra de côté suit la balle jusqu'à ce qu'elle s'arrête, puis on se replace à côté pour retirer.
   - La balle est en 3D : elle roule, monte les bosses, s'envole sur les tremplins, rebondit sur les murs et les bumpers,
     tombe dans l'eau (+1 coup) ou sort du parcours (+1 coup).
   - Boutique de clubs payée en zgegcoins : PP.text('gf-clubs') = {o:[ids achetés], e:id équipé} (sauvegardé sur le compte).
   - Chacun son tour à 2, 3 ou 4 sur le même écran ; en salon, tout le monde dans le même parc, le moins de coups sur
     les 9 trous gagne, on voit les potes et leurs balles. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!K||!M3||!T)return;
  var net=PP.net,DESK=matchMedia('(hover:hover) and (pointer:fine)').matches,A={cur:null};PP._golf=A;
  var GY=.22,WH=.28,BR=.085,HR=.15,G=9.8,VMAX=12,LIM=100,EDGE=112,RING=24.5,MAXST=8;
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,GRN=0x3fbf6a,PUR=0xa46bff,ORA=0xff8a3d,INK=0x141210,CR=0xf1ece2,WOOD=0x8a5a3a;
  var PCOL=[0xffffff,0xf3c623,0xff6a5a,0x5ab8ff],PHEX=['#ffffff','#f3c623','#ff6a5a','#5ab8ff'];

  /* ================= les 9 parcours (repère local : x = largeur, z = longueur, départ côté +z, trou côté -z) ================= */
  function border(x0,z0,x1,z1){var t=.18;return [[x0-t,z0-t,x1+t,z0],[x0-t,z1,x1+t,z1+t],[x0-t,z0,x0,z1],[x1,z0,x1+t,z1]]}
  var HOLES=[
    {n:'La Prairie',par:2,th:'prairie',col:0x3fbf6a,g:[[-2,-9,2,9]],w:border(-2,-9,2,9),tee:[0,7.6],cup:[0,-7],hills:[[0,0,1.4,.16]]},
    {n:'Le Moulin',par:3,th:'moulin',col:0xe2361b,g:[[-2.5,-10,2.5,10]],w:border(-2.5,-10,2.5,10).concat([[-2.5,-2.8,-.5,-1.2,2.2],[.5,-2.8,2.5,-1.2,2.2]]),tee:[0,8.6],cup:[.8,-8],mill:{x:0,z:-1.2},bump:[[-1.3,4,.3],[1.3,4,.3]]},
    {n:'Le Zigzag',par:3,th:'zigzag',col:0xa46bff,g:[[-4,-10,4,10]],w:border(-4,-10,4,10).concat([[-4,3.9,1.5,4.1],[-1.5,-3.1,4,-2.9]]),tee:[-2.6,8.6],cup:[2.6,-8]},
    {n:'La Plage',par:3,th:'plage',col:0xf3c623,g:[[-3,-10,3,10]],w:border(-3,-10,3,10),tee:[1.2,8.6],cup:[.4,-8.2],sand:[[-3,-.5,.4,3],[-.6,-6.6,3,-4.2],[-3,-10,-1.2,-8.2]],bump:[[1.6,4.5,.26]]},
    {n:'Le Lac',par:3,th:'lac',col:0x3fa9ff,g:[[-3.5,1,3.5,11],[-3.5,-11,3.5,-4],[-3.5,-4,-2.3,1]],w:border(-3.5,-11,3.5,11),tee:[1.6,9.4],cup:[1.6,-8.8],water:[[-2.3,-4,3.5,1]]},
    {n:'Le Flipper',par:3,th:'flipper',col:0xff7ab8,g:[[-3.5,-10,3.5,10]],w:border(-3.5,-10,3.5,10),tee:[0,8.6],cup:[0,-8.4],bump:[[-1.8,2.4,.45],[1.8,2.4,.45],[0,-.8,.5],[0,5,.38,2.2,1.3],[-1.6,-4.8,.36],[1.6,-4.8,.36],[0,-6.4,.28,1.6,1.8]]},
    {n:'Le Tremplin',par:3,th:'tremplin',col:0xff8a3d,g:[[-2.5,-1,2.5,11],[-2.5,-14,2.5,-4.2]],w:border(-2.5,-14,2.5,11).concat([[-1.36,-1,-1.2,2,.72],[1.2,-1,1.36,2,.72]]),tee:[0,9.6],cup:[0,-11.4],water:[[-2.5,-4.2,2.5,-1]],ramp:[[-1.2,-1,1.2,2,.62]]},
    {n:'Les Collines',par:4,th:'collines',col:0x6a9a3a,g:[[-3,-2,3,12],[-14,-8,3,-2]],w:[[-3.18,12,3.18,12.18],[3,-8.18,3.18,12.18],[-14.18,-8.18,3,-8],[-14.18,-8,-14,-1.82],[-14.18,-2,-3,-1.82],[-3.18,-2,-3,12]],tee:[0,10.4],cup:[-12,-5],hills:[[0,6,1.8,.3],[0,1.2,1.4,-.2],[-6,-5,2,.32],[-9.6,-3.4,1.3,.24]]},
    {n:'Le Château',par:4,th:'chateau',col:0x8a8378,g:[[-4,-12,4,-9.6],[-4,-9.6,1.6,-6.4],[-4,-6.4,4,12]],w:border(-4,-12,4,12).concat([[-4,-3.5,-.65,-2.5,2.4],[.65,-3.5,4,-2.5,2.4]]),tee:[0,10.6],cup:[-.6,-10.2],gate:{z:-3,x0:-.65,x1:.65},bump:[[0,3.6,.45,2.6,1.1],[-2.6,6.5,.35],[2.6,6.5,.35]],sand:[[-4,-8.6,-1.4,-5.6]],water:[[1.6,-9.6,4,-6.4]]}];
  /* placement dans le parc : en cercle autour de la place, départ à r0 du centre, le trou vers l'extérieur */
  (function(){var R0=[30,31,30,31,30,30,31,30,31];HOLES.forEach(function(H,i){var th=(90+i*40)*Math.PI/180,ux=Math.cos(th),uz=Math.sin(th),r=R0[i]+H.tee[1];H.a=Math.atan2(-ux,-uz);H.ca=Math.cos(H.a);H.sa=Math.sin(H.a);H.x=ux*r;H.z=uz*r;H.th0=th;
    var mn=[1e9,1e9],mx=[-1e9,-1e9];H.g.concat(H.water||[]).forEach(function(q){mn[0]=Math.min(mn[0],q[0]);mn[1]=Math.min(mn[1],q[1]);mx[0]=Math.max(mx[0],q[2]);mx[1]=Math.max(mx[1],q[3])});H.bb=[mn[0],mn[1],mx[0],mx[1]];
    var tw=toW(H,H.tee[0],H.tee[1]+1.6);H.tw={x:tw[0],z:tw[1]}})})();
  function toW(H,x,z){return [H.x+x*H.ca+z*H.sa,H.z-x*H.sa+z*H.ca]}
  function toL(H,x,z){var dx=x-H.x,dz=z-H.z;return [dx*H.ca-dz*H.sa,dx*H.sa+dz*H.ca]}
  function inR(l,x,z){if(!l)return null;for(var i=0;i<l.length;i++){var r=l[i];if(x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3])return r}return null}
  function inBB(H,x,z,pad){var b=H.bb;return x>b[0]-pad&&x<b[2]+pad&&z>b[1]-pad&&z<b[3]+pad}
  function SHOP(){return {x:0,z:-19,a:0}}
  var SH=SHOP();

  /* ================= clubs de la boutique ================= */
  var CLUBS=[
    {id:'',n:'Putter en bois',d:'Le classique du parc',p:0,kind:'putter',sh:0xb0b0b6,hd:0x6a4a2a,grip:0x2a2a2e,pw:1,gs:1,lf:.3,pv:.4,tr:0xffffff},
    {id:'chrome',n:'Putter chromé',d:'Jauge plus lente, visée plus longue',p:150,kind:'putter',sh:0xd8dce4,hd:0xc8ccd4,grip:0x141210,pw:1.05,gs:.8,lf:.3,pv:.6,tr:0xbfe3ff,metal:1},
    {id:'wedge',n:'Wedge de pro',d:'Coups levés très hauts : passe au-dessus de tout',p:350,kind:'wedge',sh:0xc0c4cc,hd:0x9aa0aa,grip:0x2f6bff,pw:1.1,gs:.9,lf:.85,pv:.5,tr:0x9effc8,metal:1},
    {id:'laser',n:'Putter laser',d:'Montre tout le trajet, rebonds compris',p:700,kind:'mallet',sh:0x26262c,hd:0x3fe0ff,grip:0x141210,pw:1.1,gs:.85,lf:.4,pv:1,tr:0x3fe0ff,glow:0x3fe0ff},
    {id:'or',n:'Club en or',d:'Plus de puissance, jauge lente',p:1200,kind:'mallet',sh:0xe8b923,hd:0xf3c623,grip:0x7a2418,pw:1.25,gs:.7,lf:.7,pv:.75,tr:0xf3c623,metal:1},
    {id:'dragon',n:'Club du dragon',d:'Écailles rouges et balle de feu',p:2500,kind:'wedge',sh:0x2a1010,hd:0xc81e10,grip:0x141210,pw:1.35,gs:.65,lf:.9,pv:1,tr:0xff7a1a,glow:0xff5a1a,fire:1}];
  var CLUB_BY={};CLUBS.forEach(function(c){CLUB_BY[c.id]=c});
  function clubData(){var o=null;try{o=JSON.parse(PP.text('gf-clubs'))}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];o.o=o.o.filter(function(id){return CLUB_BY[id]&&id});if(o.e&&o.o.indexOf(o.e)<0)o.e='';return o}
  function clubSave(o){PP.text('gf-clubs',JSON.stringify({o:o.o,e:o.e||''}))}
  function clubOwns(id){return !id||clubData().o.indexOf(id)>=0}
  function clubEq(){return clubData().e||''}
  function coins(){return Math.max(0,Math.round(PP.zg?PP.zg.coins():(+PP.store('zg')||0)))}
  function addCoins(n){if(!(n>0))return;PP.store('zg',coins()+n);try{PP.zg&&PP.zg.refresh()}catch(e){}}

  /* ================= petits sons ================= */
  var AC=null,MG=null;
  function ac(){if(PP.sfx&&PP.sfx.muted)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.connect(AC.destination)}catch(e){AC=null}}if(AC){MG.gain.value=.25*((PP.settings&&PP.settings.vol!=null?PP.settings.vol:80)/80);if(AC.state==='suspended')AC.resume()}return AC}
  function nz(dur,vol,f,type,delay){var c=ac();if(!c)return;var t=c.currentTime+(delay||0),n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
    var s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=b;fl.type=type||'bandpass';fl.frequency.value=f||1200;g.gain.value=vol;s.connect(fl);fl.connect(g);g.connect(MG);s.start(t)}
  function tn(type,f0,f1,dur,vol,delay){var c=ac();if(!c)return;var t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(MG);o.start(t);o.stop(t+dur+.02)}
  var SND={
    putt:function(){tn('sine',900,500,.06,.5);nz(.04,.6,3500,'highpass')},
    wall:function(){tn('triangle',420,260,.07,.3);nz(.03,.3,1800)},
    bump:function(){tn('square',660,990,.09,.2);tn('sine',330,330,.1,.3)},
    land:function(){nz(.06,.4,700,'lowpass')},
    cup:function(){tn('sine',220,120,.12,.5);nz(.05,.5,900,'lowpass');tn('sine',1320,1320,.3,.3,.18);tn('sine',1760,1760,.35,.25,.28)},
    splash:function(){nz(.5,.7,900,'bandpass');nz(.25,.4,2600,'highpass',.05)},
    swish:function(){nz(.18,.3,1400,'bandpass')},
    coin:function(){tn('square',988,988,.07,.18);tn('square',1319,1319,.16,.18,.07)},
    ding:function(){tn('sine',1320,1320,.35,.35);tn('sine',1980,1980,.3,.2,.05)}};
  function snd(n){try{SND[n]()}catch(e){}}

  /* ================= textures dessinées ================= */
  function tex(w,h,fn,rep){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping}return t}
  function speck(g,w,h,n,cols,s){for(var i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(Math.random()*w,Math.random()*h,s||2,s||2)}}
  function hx(n){return '#'+('00000'+n.toString(16)).slice(-6)}
  var TX={
    grass:function(){return tex(256,256,function(g,w,h){g.fillStyle='#7db35f';g.fillRect(0,0,w,h);for(var i=0;i<2600;i++){var x=Math.random()*w,y=Math.random()*h,l=3+Math.random()*5;g.strokeStyle=['#6aa04f','#8cc06a','#76ad58','#93c873','#5f9646'][i%5];g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*2-1,y-l);g.stroke()}},true)},
    felt:function(){return tex(128,128,function(g,w,h){for(var i=0;i<4;i++){g.fillStyle=i%2?'#3f9a4a':'#46a552';g.fillRect(0,i*32,w,32)}speck(g,w,h,700,['#3a9044','#4fb05b','#43a04e'],1)},true)},
    cobble:function(){return tex(256,256,function(g,w,h){g.fillStyle='#8f877a';g.fillRect(0,0,w,h);var s=32;for(var r=0;r<8;r++)for(var c=-1;c<9;c++){var x=c*s+(r%2?s/2:0),y=r*s,v=Math.floor(170+Math.random()*45);g.fillStyle='rgb('+v+','+(v-8)+','+(v-22)+')';g.beginPath();if(g.roundRect)g.roundRect(x+2,y+2,s-4,s-4,7);else g.rect(x+2,y+2,s-4,s-4);g.fill()}speck(g,w,h,500,['rgba(0,0,0,.08)','rgba(255,255,255,.08)'])},true)},
    dirt:function(){return tex(256,256,function(g,w,h){g.fillStyle='#cdb47f';g.fillRect(0,0,w,h);speck(g,w,h,3000,['#bfa36c','#d8c294','#b8995f','#e0cda0'],3)},true)},
    sand:function(){return tex(128,128,function(g,w,h){g.fillStyle='#ead9a4';g.fillRect(0,0,w,h);speck(g,w,h,1600,['#dcc78c','#f3e6bc','#d4bd7e'],2)},true)},
    wood:function(){return tex(128,128,function(g,w,h){g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(var i=0;i<6;i++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,i*21.3,w,1.5);for(var j=0;j<10;j++){g.strokeStyle='rgba(90,50,20,.12)';g.beginPath();var y=i*21.3+3+Math.random()*16;g.moveTo(0,y);g.bezierCurveTo(40,y+2,80,y-2,w,y+1);g.stroke()}}},true)},
    stone:function(){return tex(128,128,function(g,w,h){g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(var r=0;r<8;r++)for(var c=-1;c<5;c++){var x=c*32+(r%2?16:0),y=r*16;g.fillStyle='rgba(0,0,0,'+(.04+Math.random()*.1)+')';g.fillRect(x+1,y+1,30,14);g.strokeStyle='rgba(0,0,0,.28)';g.strokeRect(x+.5,y+.5,31,15)}},true)},
    plaster:function(){return tex(128,128,function(g,w,h){g.fillStyle='#ffffff';g.fillRect(0,0,w,h);speck(g,w,h,900,['#ece8e0','#f4f1ea','#e2ddd2'],3)},true)},
    roof:function(){return tex(128,128,function(g,w,h){g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(var r=0;r<8;r++){for(var c=-1;c<9;c++){var x=c*16+(r%2?8:0),y=r*16;g.fillStyle=Math.random()<.5?'#f2f2f2':'#e4e4e4';g.beginPath();g.arc(x+8,y+4,8,0,Math.PI);g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.5;g.stroke()}g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,r*16+15,w,1.5)}},true)},
    stripe:function(a,b){return tex(64,64,function(g,w,h){g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=b;for(var i=-2;i<4;i++){g.beginPath();g.moveTo(i*24,0);g.lineTo(i*24+12,0);g.lineTo(i*24+12+h,h);g.lineTo(i*24+h,h);g.closePath();g.fill()}},true)},
    awning:function(col){return tex(128,64,function(g,w,h){for(var i=0;i<8;i++){g.fillStyle=i%2?'#f7f3ea':hx(col);g.fillRect(i*16,0,16,h)}g.fillStyle='rgba(0,0,0,.07)';g.fillRect(0,h-6,w,6)},true)},
    sign:function(txt,sub,col){return tex(512,128,function(g,w,h){g.fillStyle='#f1ece2';g.fillRect(0,0,w,h);g.fillStyle=hx(col);g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);g.fillStyle='#141210';g.font='700 50px Anton, Impact, "Arial Black", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,sub?52:66);if(sub){g.font='600 24px "IBM Plex Mono", monospace';g.fillStyle='#5a544a';g.fillText(sub,w/2,97)}g.strokeStyle='#141210';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6)})},
    marker:function(txt,col,done){return tex(128,160,function(g){g.fillStyle=done?'#3fbf6a':hx(col);g.beginPath();g.arc(64,64,56,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(34,104);g.lineTo(94,104);g.lineTo(64,154);g.closePath();g.fill();g.lineWidth=7;g.strokeStyle='#141210';g.beginPath();g.arc(64,64,56,0,Math.PI*2);g.stroke();g.fillStyle='#ffffff';g.font='700 '+(done?58:64)+'px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(done?'✓':txt,64,68)})},
    flag:function(n,col){return tex(128,80,function(g,w,h){g.fillStyle=hx(col);g.fillRect(0,0,w,h);g.fillStyle='#ffffff';g.font='700 56px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(n),w/2,h/2+3)})},
    name:function(txt){return tex(256,64,function(g,w,h){g.font='700 30px "IBM Plex Mono", monospace';var tw=Math.min(w-8,g.measureText(txt).width+24);g.fillStyle='rgba(20,18,16,.78)';g.fillRect((w-tw)/2,10,tw,44);g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,33)})}};

  /* ================= décor fusionné (une poignée d'appels de dessin) ================= */
  var UG={};function ug(k,f){return UG[k]||(UG[k]=f())}
  function GBOX(){return ug('box',function(){return new T.BoxGeometry(1,1,1)})}
  function GCYL(seg,top){return ug('cyl'+seg+'_'+top,function(){return new T.CylinderGeometry(top==null?1:top,1,1,seg)})}
  function GSPH(d){return ug('sph'+d,function(){return new T.IcosahedronGeometry(1,d)})}
  function GCONE(seg){return ug('cone'+seg,function(){return new T.ConeGeometry(1,1,seg)})}
  var _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_s=new T.Vector3();
  function Bld(){this.L={};this.F=new T.Matrix4()}
  Bld.prototype.frame=function(x,z,a,y){this.F.makeRotationY(a||0);this.F.setPosition(x,y||0,z);return this};
  Bld.prototype.course=function(H){return this.frame(H.x,H.z,H.a)};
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
  function flush(S,B){var M=S.M;Object.keys(B.L).forEach(function(k){var d=M[k];if(!d){console.warn('golf: matière inconnue',k);return}var me=new T.Mesh(merge(B.L[k],d.planar),d.mat);me.castShadow=!!d.cast;me.receiveShadow=d.recv!==false;me.matrixAutoUpdate=false;S.scene.add(me)});B.L={}}
  function mats(S){var t=S.tx,M={};function st(o){return new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.85},o))}
    var c=st();M.c={mat:c,cast:true};M.cn={mat:c,cast:false};
    M.glass={mat:st({roughness:.15,metalness:.4})};M.emit={mat:new T.MeshBasicMaterial({vertexColors:true})};
    M.metal={mat:st({roughness:.35,metalness:.6}),cast:true};
    M.wall={mat:st({map:t.plaster}),cast:true};M.roof={mat:st({map:t.roof}),cast:true};M.wood={mat:st({map:t.wood}),cast:true};M.stone={mat:st({map:t.stone}),cast:true};
    M.cob={mat:st({map:t.cobble,roughness:.95}),planar:.5,cast:false};M.dirt={mat:st({map:t.dirt,roughness:1}),planar:.25,cast:false};M.sand={mat:st({map:t.sand,roughness:1}),planar:.5,cast:false};
    M.leaf={mat:st({flatShading:true,roughness:.9}),cast:true};M.stripe={mat:st({map:t.stripe}),cast:true};
    M.aw={mat:st({map:TX.awning(0x2f6bff)}),cast:true};M.aw2={mat:st({map:TX.awning(0xe2361b)}),cast:true};
    return M}

  /* ================= collisions du perso : boîtes orientées ================= */
  function col(S,x,z,a,hw,hd,h){var c={x:x,z:z,c:Math.cos(a||0),s:Math.sin(a||0),hw:hw,hd:hd,h:h};S.col.push(c);return c}
  function colC(S,H,x0,z0,x1,z1,h){var w=toW(H,(x0+x1)/2,(z0+z1)/2);return col(S,w[0],w[1],H.a,(x1-x0)/2,(z1-z0)/2,h)}
  function inCol(c,x,y,z,pad){if(y>c.h)return false;var dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c;return Math.abs(lx)<c.hw+(pad||0)&&Math.abs(lz)<c.hd+(pad||0)}
  function pushOut(S,x,z,y,rad){for(var i=0;i<S.col.length;i++){var c=S.col[i];if(y>=c.h-.05)continue;var dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c,cx=K.clamp(lx,-c.hw,c.hw),cz=K.clamp(lz,-c.hd,c.hd),ex=lx-cx,ez=lz-cz,d=Math.hypot(ex,ez);
      if(d<rad){if(d<1e-4){var px=c.hw-Math.abs(lx),pz=c.hd-Math.abs(lz);if(px<pz){ex=Math.sign(lx)||1;ez=0;cx=Math.sign(lx)*c.hw}else{ez=Math.sign(lz)||1;ex=0;cz=Math.sign(lz)*c.hd}d=1}lx=cx+ex/d*rad;lz=cz+ez/d*rad;x=c.x+lx*c.c+lz*c.s;z=c.z-lx*c.s+lz*c.c}}
    var r=Math.hypot(x,z);if(r>LIM){x*=LIM/r;z*=LIM/r}return [x,z]}
  /* hauteur du sol sous le perso : sur un green, on marche dessus */
  function walkY(x,z){for(var i=0;i<HOLES.length;i++){var H=HOLES[i];if(!inBB(H,toL(H,x,z)[0],toL(H,x,z)[1],.2))continue;var l=toL(H,x,z);if(inR(H.g,l[0],l[1]))return groundL(H,l[0],l[1]).y}return 0}

  /* ================= la balle : sol, murs, bumpers, moulin, herse, trou ================= */
  function groundL(H,x,z){var R={y:GY,dx:0,dz:0,sand:false,water:false,out:false};
    if(H.water&&inR(H.water,x,z)){R.y=GY-.32;R.water=true;return R}
    if(!inR(H.g,x,z)){R.y=0;R.out=true;return R}
    if(H.sand&&inR(H.sand,x,z))R.sand=true;
    if(H.hills)for(var i=0;i<H.hills.length;i++){var q=H.hills[i],ddx=x-q[0],ddz=z-q[1],r2=q[2]*q[2],hh=q[3]*Math.exp(-(ddx*ddx+ddz*ddz)/r2);R.y+=hh;R.dx+=-2*hh/r2*ddx;R.dz+=-2*hh/r2*ddz}
    var rp=H.ramp&&inR(H.ramp,x,z);if(rp){var L=rp[3]-rp[1];R.y+=rp[4]*(rp[3]-z)/L;R.dz+=-rp[4]/L}
    return R}
  function bumpX(q,i,t){return q[3]?q[0]+Math.sin(t*(q[4]||1)+i)*q[3]:q[0]}
  function millA(t){return t*1.3}
  function millBlocked(t){var a=millA(t)%(Math.PI/2);return a<.3||a>Math.PI/2-.3}
  function gateLift(t){return K.clamp(Math.sin(t*1.366)*1.7+.3,0,1)}
  function wallHit(b,w,top,ev,k){if(b.y-BR>top)return;var cx=K.clamp(b.x,w[0],w[2]),cz=K.clamp(b.z,w[1],w[3]),dx=b.x-cx,dz=b.z-cz,d=Math.hypot(dx,dz);
    if(d>=BR)return;var nx,nz;if(d<1e-6){var p=[b.x-w[0],w[2]-b.x,b.z-w[1],w[3]-b.z],m=Math.min.apply(null,p),i=p.indexOf(m);nx=[-1,1,0,0][i];nz=[0,0,-1,1][i];cx=i===0?w[0]:i===1?w[2]:b.x;cz=i===2?w[1]:i===3?w[3]:b.z}else{nx=dx/d;nz=dz/d}
    b.x=cx+nx*BR;b.z=cz+nz*BR;var v=b.vx*nx+b.vz*nz;if(v<0){b.vx-=(1+(k||.75))*v*nx;b.vz-=(1+(k||.75))*v*nz;if(ev&&-v>.5)ev.wall=Math.max(ev.wall||0,-v)}}
  function stepBall(H,b,h,t,ev){
    b.x+=b.vx*h;b.z+=b.vz*h;b.y+=b.vy*h;
    for(var i=0;i<H.w.length;i++){var w=H.w[i];wallHit(b,w,GY+(w[4]||WH),ev)}
    if(H.bump)for(i=0;i<H.bump.length;i++){var q=H.bump[i],bx=bumpX(q,i,t),dx=b.x-bx,dz=b.z-q[1],d=Math.hypot(dx,dz),rr=q[2]+BR;if(d<rr&&d>1e-6&&b.y-BR<GY+.35){var nx=dx/d,nz=dz/d;b.x=bx+nx*rr;b.z=q[1]+nz*rr;var v=b.vx*nx+b.vz*nz;if(v<0){b.vx-=1.9*v*nx;b.vz-=1.9*v*nz;var out=b.vx*nx+b.vz*nz;if(out<2.2){b.vx+=nx*(2.2-out);b.vz+=nz*(2.2-out)}if(ev)ev.bump=1}}}
    if(H.mill&&millBlocked(t)&&Math.abs(b.x-H.mill.x)<.5&&b.z>H.mill.z-.05&&b.z<H.mill.z+.22&&b.y<GY+1.2&&b.vz<0){b.vz=-b.vz*.55;b.vx*=.8;b.z=H.mill.z+.22;if(ev)ev.wall=2}
    if(H.gate&&gateLift(t)<.3)wallHit(b,[H.gate.x0,H.gate.z-.12,H.gate.x1,H.gate.z+.12],GY+1.1,ev,.5);
    var g=groundL(H,b.x,b.z),gy=g.y+BR;
    if(b.air){b.vy-=G*h;
      if(b.y<=gy){if(g.water)return 'water';if(g.out)return 'out';
        b.y=gy;var vn=-b.vy+(b.vx*g.dx+b.vz*g.dz);if(vn>1.3){b.vy=vn*.34;b.vx*=.8;b.vz*=.8;if(ev)ev.land=vn}else{b.vy=0;b.air=false;if(ev&&!ev.land)ev.land=.5}
        if(g.sand){b.vx*=.35;b.vz*=.35;b.vy*=.2}}}
    else{if(gy<b.y-.04){b.air=true;b.vy=Math.max(b.vy,0)}
      else{b.y=gy;b.vy=b.vx*g.dx+b.vz*g.dz;if(g.water)return 'water';if(g.out)return 'out';
        b.vx-=G*.62*g.dx*h;b.vz-=G*.62*g.dz*h;
        var sp=Math.hypot(b.vx,b.vz),dec=(g.sand?6.5:1.1)*h+sp*(g.sand?2.2:.35)*h;if(sp>1e-6){var k=Math.max(0,sp-dec)/sp;b.vx*=k;b.vz*=k}}}
    if(b.y<-1||Math.abs(b.x)>45||Math.abs(b.z)>45)return 'out';
    var cx=b.x-H.cup[0],cz=b.z-H.cup[1],cd=Math.hypot(cx,cz),s2=Math.hypot(b.vx,b.vz);
    if(cd<HR&&b.y<GY+BR+.08){if(s2<2.7&&(!b.air||b.vy<0))return 'cup';if(!b.lip){b.lip=1;var ang=(Math.random()-.5)*.5,c=Math.cos(ang),s=Math.sin(ang),vx=b.vx;b.vx=(vx*c-b.vz*s)*.85;b.vz=(vx*s+b.vz*c)*.85;if(ev)ev.lip=1}}
    else{b.lip=0;if(cd<HR*2.1&&!b.air&&s2<2.2){b.vx-=cx/cd*h*3.2;b.vz-=cz/cd*h*3.2}}
    return null}
  function stopped(H,b){if(b.air)return false;var g=groundL(H,b.x,b.z);return Math.hypot(b.vx,b.vz)<.07&&Math.hypot(g.dx,g.dz)<.14}
  /* lancer : direction locale, puissance 0..1, angle levé */
  function launchV(dx,dz,pw,loft,club){var v=.8+pw*(VMAX*club.pw-.8),c=Math.cos(loft);return {vx:dx*v*c,vz:dz*v*c,vy:v*Math.sin(loft)}}

  /* ================= construction du parc ================= */
  function std(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o||{}))}
  function tree(B,x,z,s,kind){B.world();if(kind===1){B.cyl('c',0x6a4a2a,.18*s,1.2*s,x,.6*s,z,6);for(var i=0;i<3;i++)B.cone('leaf',[0x2f6b3a,0x3a7a42,0x2a5f34][i],(1.5-i*.35)*s,1.6*s,x,(1.6+i*1.05)*s,z,7);return}
    if(kind===2){B.cyl('c',0x8a6a42,.13*s,3.6*s,x,1.8*s,z,6,.75,0,0,.12);for(var j=0;j<6;j++){var a=j/6*6.283;B.box('leaf',[0x3f8a3a,0x4f9a3f][j%2],.45*s,.06*s,1.9*s,x+Math.sin(a)*.8*s+.2*s,3.45*s,z+Math.cos(a)*.8*s,-.35,a,0)}B.sph('c',0x6a4a2a,.2*s,x+.2*s,3.5*s,z,0);return}
    B.cyl('c',0x7a5232,.17*s,1.8*s,x,.9*s,z,6,.7);var cs=[0x4f8a3a,0x5f9a44,0x4a7f34,0x6aa64c];B.sph('leaf',cs[Math.floor(Math.random()*4)],1.25*s,x,2.5*s,z,1,1,.85,1);B.sph('leaf',cs[Math.floor(Math.random()*4)],.85*s,x+.6*s,3.1*s,z+.2*s,1);B.sph('leaf',cs[Math.floor(Math.random()*4)],.8*s,x-.5*s,2.9*s,z-.4*s,1)}
  function lamp(B,x,z){B.world();B.cyl('c',0x2a2a2e,.07,3.4,x,1.7,z,8);B.cyl('c',0x2a2a2e,.18,.25,x,.12,z,8);B.box('c',0x2a2a2e,.36,.08,.36,x,3.45,z);B.box('emit',0xffe7a0,.26,.34,.26,x,3.25,z);B.cone('c',0x2a2a2e,.28,.25,x,3.62,z,4,0,Math.PI/4)}
  function bench(B,x,z,a){B.frame(x,z,a);B.box('wood',0x9a6a3a,1.8,.08,.5,0,.48,0);B.box('wood',0x9a6a3a,1.8,.4,.06,0,.75,.22,-.15);[-.75,.75].forEach(function(s){B.box('c',0x2a2a2e,.06,.48,.45,s,.24,0)})}
  function flowers(B,x,z,n,r){B.world();for(var i=0;i<n;i++){var a=Math.random()*6.283,d=Math.random()*r;B.cyl('cn',0x4f8a3a,.015,.3,x+Math.cos(a)*d,.15,z+Math.sin(a)*d,4);B.sph('cn',[RED,YEL,0xffffff,PUR,0xff7ab8][i%5],.08,x+Math.cos(a)*d,.32,z+Math.sin(a)*d,0)}}
  function rock(S,B,x,z,s){B.world();B.sph('leaf',[0x8a8a86,0x9a958c,0x7a7a78][Math.floor(Math.random()*3)],s,x,s*.3,z,0,1.3,.7,1);if(s>.7)col(S,x,z,0,s*.9,s*.9,s*.8)}
  var _hash=function(x,y){var h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)};
  function vnoise(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);var a=_hash(xi,yi),b=_hash(xi+1,yi),c=_hash(xi,yi+1),d=_hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
  function fbm(x,y){var f=0,a=.5;for(var i=0;i<5;i++){f+=a*vnoise(x,y);x*=2.03;y*=2.03;a*=.5}return f}
  function mountains(){var R0=EDGE+2,R1=520,nr=46,nt=220,pos=[],cl=[],idx=[],c=new T.Color();
    for(var i=0;i<=nr;i++){var u=i/nr,rad=R0+(R1-R0)*Math.pow(u,1.35);for(var j=0;j<=nt;j++){var th=j/nt*Math.PI*2,x=Math.cos(th)*rad,z=Math.sin(th)*rad,
      ramp=K.clamp((rad-R0)/70,0,1),big=K.clamp((rad-260)/160,0,1),n=fbm(x*.012+7,z*.012+3),ridge=1-Math.abs(fbm(x*.006+11,z*.006)*2-1),h=ramp*(4+n*16)+big*(ridge*ridge*95+n*30);if(j===nt)h=pos[(i*(nt+1))*3+1];
      pos.push(x,h,z);var sn=fbm(x*.05,z*.05)*14;if(h<14+sn*.5)c.setHex(0x6c9a4a);else if(h<38+sn)c.setHex(0x3f6b34);else if(h<95+sn*2)c.setHex(h<60?0x6b6a5e:0x80807a);else c.setHex(0xf4f6f8);cl.push(c.r,c.g,c.b)}}
    for(i=0;i<nr;i++)for(j=0;j<nt;j++){var a=i*(nt+1)+j,b=a+1,d=a+nt+1,e=d+1;idx.push(a,b,d,b,e,d)}
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();
    return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}))}
  /* un endroit libre pour un arbre : pas sur un parcours, un chemin, la place ou la boutique */
  function okSpot(x,z,pad){var r=Math.hypot(x,z);if(r<15+pad||r>LIM+8)return false;if(Math.abs(r-RING)<2.6+pad)return false;
    if(Math.abs(x-SH.x)<7+pad&&Math.abs(z-SH.z)<6+pad)return false;if(Math.hypot(x-POND.x,z-POND.z)<POND.r+2+pad)return false;
    for(var i=0;i<HOLES.length;i++){var H=HOLES[i],l=toL(H,x,z);if(inBB(H,l[0],l[1],3+pad))return false;
      /* chemin vers le départ */var th=H.th0,ux=Math.cos(th),uz=Math.sin(th),along=x*ux+z*uz,side=Math.abs(-x*uz+z*ux);if(along>RING-1&&along<RING+12&&side<2.4+pad)return false;
      var th2=th,sp=Math.abs(-x*Math.sin(th2)+z*Math.cos(th2)),al=x*Math.cos(th2)+z*Math.sin(th2);if(al>12&&al<RING&&sp<2.2+pad)return false}
    return true}
  var POND={x:0,z:-72,r:9};

  function buildCourse(S,B,H,i){var M=S.M,gp=new T.Group();gp.position.set(H.x,0,H.z);gp.rotation.y=H.a;S.scene.add(gp);H.gp=gp;
    var th=H.th,wc={prairie:0xd8c8a8,moulin:0x8a5a3a,zigzag:0x6a4a8a,plage:0xc89a5a,lac:0x6a7a8a,flipper:0x2a2a3a,tremplin:0x3a3a40,collines:0x7a5a3a,chateau:0x8a8378}[th];
    /* green : un plan découpé et relevé selon les bosses / tremplins */
    H.g.forEach(function(r){var w=r[2]-r[0],d=r[3]-r[1],sx=Math.max(2,Math.round(w*3)),sz=Math.max(2,Math.round(d*3)),pg=new T.PlaneGeometry(w,d,sx,sz);pg.rotateX(-Math.PI/2);pg.translate((r[0]+r[2])/2,0,(r[1]+r[3])/2);
      var P=pg.attributes.position;for(var k=0;k<P.count;k++){var x=K.clamp(P.getX(k),r[0]+1e-3,r[2]-1e-3),z=K.clamp(P.getZ(k),r[1]+1e-3,r[3]-1e-3);P.setY(k,groundL(H,x,z).y)}pg.computeVertexNormals();
      var t=S.tx.felt.clone();t.needsUpdate=true;t.repeat.set(w/2,d/2);var m=new T.Mesh(pg,new T.MeshStandardMaterial({map:t,roughness:.95}));m.receiveShadow=true;gp.add(m);
      B.course(H);B.box('cn',wc,w,GY-.01,d,(r[0]+r[2])/2,(GY-.01)/2,(r[1]+r[3])/2)});
    (H.sand||[]).forEach(function(r){var w=r[2]-r[0],d=r[3]-r[1],m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:S.tx.sand,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.set((r[0]+r[2])/2,GY+.004,(r[1]+r[3])/2);m.receiveShadow=true;gp.add(m)});
    (H.water||[]).forEach(function(r){var w=r[2]-r[0],d=r[3]-r[1];B.course(H);B.box('cn',0x2a4a6a,w,GY-.34,d,(r[0]+r[2])/2,(GY-.34)/2,(r[1]+r[3])/2);
      var m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({color:0x3f8fc8,roughness:.08,metalness:.35,transparent:true,opacity:.86}));m.rotation.x=-Math.PI/2;m.position.set((r[0]+r[2])/2,GY-.12,(r[1]+r[3])/2);gp.add(m);S.waters.push(m)});
    /* murs */
    B.course(H);H.w.forEach(function(w){var hh=w[4]||WH,tall=hh>1,top=GY+hh,mat=tall?(th==='chateau'?'stone':'wall'):'wood',c=tall?(th==='chateau'?0xb8b0a0:0xf1e6d0):wc;
      B.box(mat,c,w[2]-w[0],top,w[3]-w[1],(w[0]+w[2])/2,top/2,(w[1]+w[3])/2);if(!tall)B.box('cn',0xf1ece2,w[2]-w[0]+.02,.035,w[3]-w[1]+.02,(w[0]+w[2])/2,top+.017,(w[1]+w[3])/2);
      if(tall&&th==='chateau'){var n=Math.floor((w[2]-w[0])/.7);for(var k=0;k<n;k+=2)B.box('stone',0xb8b0a0,.35,.35,w[3]-w[1],w[0]+.2+k*.7,top+.17,(w[1]+w[3])/2)}});
    /* tremplin : face avant rayée */
    (H.ramp||[]).forEach(function(r){var m=new T.Mesh(new T.BoxGeometry(r[2]-r[0],GY+r[4],.08),new T.MeshStandardMaterial({map:S.tx.stripeY,roughness:.7}));m.position.set((r[0]+r[2])/2,(GY+r[4])/2,r[1]+.04);gp.add(m);
      for(var k=0;k<4;k++){var y=GY+r[4]*(k+.5)/4;B.box('cn',k%2?YEL:INK,r[2]-r[0]-.05,.01,.18,(r[0]+r[2])/2,y+.01,r[1]+(r[3]-r[1])*(1-(k+.5)/4))}});
    /* bumpers */
    H.bm=(H.bump||[]).map(function(q,k){var g=new T.Group(),c=[RED,BLU,YEL,0x3fe09a,PUR][(k+i)%5];var cy=new T.Mesh(new T.CylinderGeometry(q[2],q[2],.34,24),std(c,{roughness:.35}));cy.position.y=GY+.17;cy.castShadow=true;g.add(cy);
      var rg=new T.Mesh(new T.TorusGeometry(q[2],.04,8,24),std(0xffffff,{roughness:.3}));rg.rotation.x=Math.PI/2;rg.position.y=GY+.34;g.add(rg);var tp=new T.Mesh(new T.CircleGeometry(q[2]*.55,20),new T.MeshBasicMaterial({color:0xffffff}));tp.rotation.x=-Math.PI/2;tp.position.y=GY+.345;g.add(tp);
      if(th==='plage'){var tr=new T.Mesh(new T.CylinderGeometry(q[2]*.7,q[2],2.8,8),std(0x8a6a42));tr.position.y=GY+1.4;g.add(tr);for(var j=0;j<6;j++){var a=j/6*6.283,lf=new T.Mesh(new T.BoxGeometry(.4,.05,1.7),std(0x3f8a3a,{flatShading:true}));lf.position.set(Math.sin(a)*.75,GY+2.75,Math.cos(a)*.75);lf.rotation.set(-.35,a,0,'YXZ');lf.castShadow=true;g.add(lf)}}
      g.position.set(q[0],0,q[1]);gp.add(g);return g});
    /* trou + drapeau */
    var cg=groundL(H,H.cup[0],H.cup[1]).y,cup=new T.Mesh(new T.CircleGeometry(HR,28),new T.MeshBasicMaterial({color:0x0c0c0c,polygonOffset:true,polygonOffsetFactor:-4}));cup.rotation.x=-Math.PI/2;cup.position.set(H.cup[0],cg+.006,H.cup[1]);gp.add(cup);
    var rim=new T.Mesh(new T.RingGeometry(HR,HR+.025,28),new T.MeshBasicMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:-4}));rim.rotation.x=-Math.PI/2;rim.position.copy(cup.position);rim.position.y+=.001;gp.add(rim);
    var pole=new T.Mesh(new T.CylinderGeometry(.018,.018,1.7,6),std(0xf4f1ea));pole.position.set(H.cup[0],cg+.85,H.cup[1]);pole.castShadow=true;gp.add(pole);
    var fl=new T.Mesh(new T.PlaneGeometry(.55,.34),new T.MeshStandardMaterial({map:TX.flag(i+1,H.col===0x8a8378?RED:H.col),side:T.DoubleSide,roughness:.8}));fl.geometry.translate(.275,0,0);fl.position.set(H.cup[0]+.01,cg+1.5,H.cup[1]);fl.castShadow=true;gp.add(fl);H.flag=fl;
    /* tapis de départ */
    B.course(H);var tg=groundL(H,H.tee[0],H.tee[1]).y;B.box('cn',0x2a6a34,.9,.02,.9,H.tee[0],tg+.01,H.tee[1]);[-1,1].forEach(function(s){B.sph('c',H.col,.07,H.tee[0]+s*.55,tg+.05,H.tee[1]-.3,1)});
    /* panneau du trou, au bout du parcours */
    var bb=H.bb,sx2=bb[2]+1.1,sz2=bb[3]-.6;B.course(H);B.box('wood',0x6a4a2a,.12,1.6,.12,sx2-1,.8,sz2);B.box('wood',0x6a4a2a,.12,1.6,.12,sx2+1,.8,sz2);
    var sg=new T.Mesh(new T.PlaneGeometry(2.5,.62),new T.MeshBasicMaterial({map:TX.sign('TROU '+(i+1),H.n+' · par '+H.par,H.col)}));sg.position.set(sx2,1.6,sz2+.08);gp.add(sg);var sgb=sg.clone();sgb.rotation.y=Math.PI;sgb.position.z=sz2-.08;gp.add(sgb);
    /* repère flottant au-dessus du départ (visible de loin) */
    var mk=new T.Sprite(new T.SpriteMaterial({map:TX.marker(String(i+1),H.col===0x8a8378?RED:H.col,false),depthWrite:false}));mk.scale.set(1.1,1.375,1);mk.position.set(H.tw.x,3.4,H.tw.z);S.scene.add(mk);H.mk=mk;
    themeDecor(S,B,H,i,gp)}

  function themeDecor(S,B,H,i,gp){var th=H.th,bb=H.bb,r=K.rnd;B.course(H);
    if(th==='prairie'){for(var z=bb[1];z<=bb[3];z+=1.5){[bb[0]-.9,bb[2]+.9].forEach(function(x){B.box('wood',0xf4f1ea,.08,.7,.08,x,.35,z);if(z+1.5<=bb[3])B.box('wood',0xf4f1ea,.05,.08,1.5,x,.55,z+.75)})}
      for(var k=0;k<6;k++){var fx=(k%2?1:-1)*(bb[2]+2.2),fz=bb[1]+2+k*3;var w=toW(H,fx,fz);flowers(B,w[0],w[1],14,1.1)}}
    if(th==='moulin'){var mz=H.mill.z;B.course(H);B.box('wall',0xf1e6d0,1,1.1,1.6,0,GY+1.65,mz-.8);B.box('wall',0xf1e6d0,5.4,.4,1.8,0,GY+2.4,mz-.8);B.cone('roof',0x7a2e24,3.4,2.6,0,GY+3.9,mz-.8,4,0,Math.PI/4);
      B.box('wood',0x6a3a22,1,1.4,.06,0,GY+.7,mz-2.82);B.box('glass',0x2b3e55,.6,.6,.06,-1.5,GY+1.5,mz+.02);B.box('glass',0x2b3e55,.6,.6,.06,1.5,GY+1.5,mz+.02);
      var bl=new T.Group(),wm=std(0xe8dcc0,{roughness:.8}),fm=std(0x5a3a24);bl.position.set(H.mill.x,GY+2.45,mz+.12);for(var k2=0;k2<4;k2++){var arm=new T.Group();arm.rotation.z=k2*Math.PI/2;var sp=new T.Mesh(new T.BoxGeometry(.1,2.35,.08),fm);sp.position.y=-1.17;arm.add(sp);var sl=new T.Mesh(new T.BoxGeometry(.5,1.75,.03),wm);sl.position.set(.3,-1.35,0);arm.add(sl);bl.add(arm)}
      var hub=new T.Mesh(new T.CylinderGeometry(.18,.18,.25,12),fm);hub.rotation.x=Math.PI/2;bl.add(hub);bl.traverse(function(m){if(m.isMesh)m.castShadow=true});gp.add(bl);H.blades=bl;
      colC(S,H,-2.6,mz-1.7,2.6,mz,4);for(var k3=0;k3<8;k3++){var w2=toW(H,(k3%2?1:-1)*(bb[2]+r(2,4)),bb[1]+k3*2.6);B.world();B.box('c',k3%3?0xe8c45a:0xf0d070,1.4,.9,1.4,w2[0],.45,w2[1])}}
    if(th==='zigzag'){for(var k=0;k<10;k++){var sd=k%2?1:-1,w=toW(H,sd*(bb[2]+1.4),bb[1]+1+k*2.1);B.world();B.cyl('c',0x6a4a2a,.08,.6,w[0],.3,w[1],6);B.sph('leaf',k%3?0x3f8a3a:0x4f9a44,.55,w[0],1.05,w[1],1);B.sph('leaf',0x4f9a44,.38,w[0],1.65,w[1],1)}
      B.course(H);[[-4,4],[4,-3]].forEach(function(q){B.cyl('c',PUR,.12,1.2,q[0],.6,q[1]);B.sph('emit',0xffe7a0,.14,q[0],1.25,q[1],1)})}
    if(th==='plage'){var w=toW(H,(bb[0]+bb[2])/2,(bb[1]+bb[3])/2);B.world();var ring=new T.PlaneGeometry(bb[2]-bb[0]+8,bb[3]-bb[1]+6);ring.rotateX(-Math.PI/2);B.frame(w[0],w[1],H.a);B.geo('sand',ring,0xffffff,0,.012,0);
      for(var k=0;k<5;k++){var sd2=k%2?1:-1,px=sd2*(bb[2]+2.3),pz=bb[1]+1.5+k*4.2,ww=toW(H,px,pz);tree(B,ww[0],ww[1],r(.8,1.05),2);col(S,ww[0],ww[1],0,.25,.25,4)}
      B.course(H);[[bb[0]-2.4,2,RED],[bb[2]+2.6,-3,BLU]].forEach(function(q){B.cyl('c',0xf4f1ea,.04,2.2,q[0],1.1,q[1],6);B.cone('aw2',null,1.3,.5,q[0],2.3,q[1],8);B.box('cn',q[2],.7,.03,1.6,q[0]+.9,.03,q[1]+.4)})}
    if(th==='lac'){for(var k=0;k<14;k++){var ww=toW(H,(k%2?1:-1)*(bb[2]+r(.6,1.4)),r(-4.5,1.5));B.world();B.cyl('c',0x5a8a3a,.03,r(.7,1.2),ww[0],.4,ww[1],4)}
      B.course(H);for(var zz=-3.8;zz<=.8;zz+=.9){B.box('wood',0x8a5a3a,.06,.5,.06,-2.35,GY+.25,zz)}B.box('wood',0x8a5a3a,.04,.04,4.8,-2.35,GY+.48,-1.5);
      var dk=new T.Group();[0,.18,-.18].forEach(function(o,j){if(j)return;var bd=new T.Mesh(new T.SphereGeometry(.13,10,8),std(0xffffff));bd.scale.set(1.3,.8,1);dk.add(bd);var hd=new T.Mesh(new T.SphereGeometry(.07,8,6),std(0x2f7a3a));hd.position.set(.13,.1,0);dk.add(hd);var bk=new T.Mesh(new T.ConeGeometry(.03,.08,6),std(ORA));bk.rotation.z=-Math.PI/2;bk.position.set(.22,.09,0);dk.add(bk)});dk.position.set(1,GY-.08,-1.5);gp.add(dk);H.duck=dk}
    if(th==='flipper'){B.course(H);for(var k=0;k<8;k++){var sd3=k%2?1:-1,z3=bb[1]+1+k*2.6;B.cyl('metal',0x2a2a2e,.07,2,sd3*(bb[2]+.8),1,z3,8);B.sph('emit',[RED,YEL,BLU,0x3fe09a][k%4],.18,sd3*(bb[2]+.8),2.1,z3,1)}
      B.box('c',INK,4.4,1.1,.2,0,2.5,bb[1]-.6);B.box('c',INK,.12,2.5,.12,-2,1.25,bb[1]-.6);B.box('c',INK,.12,2.5,.12,2,1.25,bb[1]-.6);var fs=new T.Mesh(new T.PlaneGeometry(4.2,.95),new T.MeshBasicMaterial({map:TX.sign('FLIPPER','bumpers en folie',0xff7ab8)}));fs.position.set(0,2.5,bb[1]-.49);gp.add(fs)}
    if(th==='tremplin'){B.course(H);[[-3.6,-3],[3.6,-3]].forEach(function(q){B.cyl('c',0xf4f1ea,.04,3,q[0],1.5,q[1],6);B.box('cn',ORA,.7,.45,.02,q[0]+.36,2.75,q[1])});
      for(var k=0;k<3;k++){B.box('wood',0x9a6a3a,1.2,.3+k*.35,5,bb[2]+2+k*.9,(.3+k*.35)/2,-2)}colC(S,H,bb[2]+1.4,-4.5,bb[2]+4.3,.5,1.4)}
    if(th==='collines'){for(var k=0;k<9;k++){var ww=toW(H,r(-16,-4)+(k%3)*-1,r(-13,-10));if(k>4)ww=toW(H,r(5,8),r(-6,10));B.world();tree(B,ww[0],ww[1],r(.8,1.1),1);col(S,ww[0],ww[1],0,.3,.3,4)}
      var ww2=toW(H,-8,4);B.frame(ww2[0],ww2[1],H.a);B.box('wood',0x7a4a2a,3,2,2.6,0,1,0);B.cone('roof',0x5a3a24,2.4,1.3,0,2.6,0,4,0,Math.PI/4);B.box('wood',0x4a3020,.8,1.3,.06,0,.65,1.32);colC(S,H,-9.6,2.6,-6.4,5.4,3);
      for(k=0;k<6;k++){var w4=toW(H,r(-13,-5),r(1,9));rock(S,B,w4[0],w4[1],r(.4,.9))}}
    if(th==='chateau'){B.course(H);[-1,1].forEach(function(s){B.cyl('stone',0xb8b0a0,1.1,4.4,s*5,2.2,-3,10);B.cone('roof',0x2f4a8a,1.4,2,s*5,5.4,-3,10);colC(S,H,s*5-1.1,-4.1,s*5+1.1,-1.9,5);
        B.box('c',RED,.5,1.2,.02,s*2.2,2,-2.48);B.box('c',YEL,.18,1.2,.025,s*2.2,2,-2.47)});
      B.box('stone',0xb8b0a0,1.3,1.1,1,0,GY+1.85,-3);var pc=new T.Group(),bm=std(0x2a2a2e,{metalness:.5,roughness:.4});for(var k=0;k<6;k++){var bar=new T.Mesh(new T.BoxGeometry(.05,1.1,.05),bm);bar.position.set(-.55+k*.22,.55,0);pc.add(bar)}for(k=0;k<3;k++){var hb=new T.Mesh(new T.BoxGeometry(1.3,.05,.05),bm);hb.position.set(0,.2+k*.38,0);pc.add(hb)}
      pc.position.set(0,GY,-3);pc.traverse(function(m){if(m.isMesh)m.castShadow=true});gp.add(pc);H.port=pc}}

  function buildWorld(S){var B=new Bld(),r=K.rnd;S.M=mats(S);S.waters=[];
    /* sol et montagnes */
    var gt=S.tx.grass;gt.repeat.set(160,160);var gr=new T.Mesh(new T.PlaneGeometry(2*(EDGE+40),2*(EDGE+40)),new T.MeshStandardMaterial({map:gt,roughness:.95}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;S.scene.add(gr);
    S.scene.add(mountains());
    /* place centrale, fontaine, anneau de chemin et allées vers chaque départ */
    var pl=new T.CircleGeometry(12.5,48);pl.rotateX(-Math.PI/2);B.world().geo('cob',pl,0xffffff,0,.03,0);
    var rg=new T.RingGeometry(RING-1.6,RING+1.6,96,1);rg.rotateX(-Math.PI/2);B.geo('dirt',rg,0xffffff,0,.025,0);
    HOLES.forEach(function(H){var th=H.th0,ux=Math.cos(th),uz=Math.sin(th),a=Math.atan2(ux,uz);B.frame(ux*(12+RING)/2,uz*(12+RING)/2,a);B.box('dirt',0xffffff,2.6,.05,RING-12,0,.026,0);
      var d0=RING+1,d1=Math.hypot(H.tw.x,H.tw.z)+.8;B.frame(ux*(d0+d1)/2,uz*(d0+d1)/2,a);B.box('dirt',0xffffff,2.4,.05,d1-d0,0,.026,0)});
    B.world();B.cyl('stone',0xc8c0b0,2.7,.55,0,.27,0,24);var fw=new T.Mesh(new T.CircleGeometry(2.4,32),new T.MeshStandardMaterial({color:0x4aa3d8,roughness:.1,metalness:.3,transparent:true,opacity:.9}));fw.rotation.x=-Math.PI/2;fw.position.y=.5;S.scene.add(fw);
    B.cyl('stone',0xc8c0b0,.35,1.8,0,.9,0,12);B.cyl('stone',0xc8c0b0,1,.18,0,1.6,0,16);var jet=new T.Mesh(new T.CylinderGeometry(.04,.16,1.4,8,1,true),new T.MeshStandardMaterial({color:0xcfefff,transparent:true,opacity:.55}));jet.position.y=2.4;S.scene.add(jet);S.jet=jet;col(S,0,0,0,2.7,2.7,.6);
    for(var k=0;k<8;k++){var a=k/8*6.283+.2;if(k%2)lamp(B,Math.cos(a)*11.4,Math.sin(a)*11.4);else{bench(B,Math.cos(a)*10.6,Math.sin(a)*10.6,Math.atan2(-Math.cos(a),-Math.sin(a))+Math.PI)}flowers(B,Math.cos(a+.39)*6,Math.sin(a+.39)*6,10,.9)}
    for(k=0;k<18;k++){var a2=k/18*6.283;lamp(B,Math.cos(a2)*(RING+2.3),Math.sin(a2)*(RING+2.3))}
    /* panneau d'accueil */
    B.frame(0,10.5,0);B.box('wood',0x6a4a2a,.14,2.6,.14,-1.6,1.3,0);B.box('wood',0x6a4a2a,.14,2.6,.14,1.6,1.3,0);var ws=new T.Mesh(new T.PlaneGeometry(3.6,.9),new T.MeshBasicMaterial({map:TX.sign('PIXEL GOLF PARK','9 trous · boutique de clubs',GRN)}));ws.position.set(0,2.3,10.42);ws.rotation.y=Math.PI;S.scene.add(ws);var ws2=ws.clone();ws2.rotation.y=0;ws2.position.z=10.58;S.scene.add(ws2);
    /* boutique de clubs (club-house) */
    B.frame(SH.x,SH.z,SH.a);B.box('cn',0x8a8378,9.4,.5,6.4,0,.25,0);B.box('wall',0xf4ead6,9,3.6,6,0,2.3,0);
    var sh=new T.Shape();sh.moveTo(-3.6,0);sh.lineTo(3.6,0);sh.lineTo(0,2.2);sh.closePath();var rgeo=new T.ExtrudeGeometry(sh,{depth:9.8,bevelEnabled:false});rgeo.rotateY(Math.PI/2);rgeo.translate(-4.9,0,0);B.geo('roof',rgeo,0x2f6b4a,0,4.1,0);
    B.box('glass',0x2b3e55,2.4,1.5,.1,-2.8,2.3,3.02);B.box('glass',0x2b3e55,2.4,1.5,.1,2.8,2.3,3.02);B.box('wood',0x6a3a22,1.4,2.4,.1,0,1.7,3.02);B.box('aw',null,9.4,.12,1.8,0,3.85,3.8,-.25);
    B.box('wood',0xa87a4a,3.2,.95,.8,3,.95,4.2);B.box('cn',0xf1ece2,3.3,.06,.9,3,1.45,4.2);for(k=0;k<5;k++){B.cyl('metal',[0xb0b0b6,0xd8dce4,0x3fe0ff,0xe8b923,0xc81e10][k],.02,.9,2.1+k*.45,1.9,4.2,6,1,0,0,.25);B.box('metal',[0x6a4a2a,0xc8ccd4,0x3fe0ff,0xf3c623,0xc81e10][k],.14,.05,.06,2.0+k*.45,1.47,4.2)}
    B.cyl('c',0xe2361b,.3,1.1,-3.2,1.05,4.3,10);B.cyl('c',0x141210,.32,.08,-3.2,1.62,4.3,10);for(k=0;k<3;k++)B.cyl('metal',0xd8dce4,.03,.6,-3.3+k*.1,1.9,4.3,6);
    col(S,SH.x,SH.z,SH.a,4.7,3.2,6);var ss=new T.Mesh(new T.PlaneGeometry(4.6,1.15),new T.MeshBasicMaterial({map:TX.sign('BOUTIQUE','clubs de golf · E pour entrer',YEL)}));ss.position.set(SH.x,4.6,SH.z+3.35);S.scene.add(ss);
    /* étang au nord, derrière la boutique */
    var pw=new T.Mesh(new T.CircleGeometry(POND.r,40),new T.MeshStandardMaterial({color:0x3f8fc8,roughness:.08,metalness:.35,transparent:true,opacity:.92}));pw.rotation.x=-Math.PI/2;pw.position.set(POND.x,.06,POND.z);S.scene.add(pw);S.waters.push(pw);
    var sh2=new T.RingGeometry(POND.r-.5,POND.r+2,40,1);sh2.rotateX(-Math.PI/2);B.world().geo('sand',sh2,0xffffff,POND.x,.03,POND.z);for(k=0;k<22;k++){var pa=k/22*6.283;B.cyl('c',0x5a8a3a,.04,r(.8,1.4),POND.x+Math.cos(pa)*(POND.r+r(.3,1.6)),.5,POND.z+Math.sin(pa)*(POND.r+r(.3,1.6)),4)}
    col(S,POND.x,POND.z,0,POND.r*.8,POND.r*.8,.5);
    /* les parcours */
    HOLES.forEach(function(H,i){buildCourse(S,B,H,i)});
    /* arbres, buissons, rochers, fleurs ; forêt tout autour */
    var n=0;for(k=0;k<1400&&n<170;k++){var x=r(-LIM,LIM),z=r(-LIM,LIM);if(!okSpot(x,z,1))continue;n++;var s=r(.75,1.25);if(Math.random()<.18){rock(S,B,x,z,r(.4,1.1));continue}if(Math.random()<.2){flowers(B,x,z,8,.8);continue}tree(B,x,z,s,Math.random()<.35?1:0);col(S,x,z,0,.3*s,.3*s,4)}
    for(k=0;k<260;k++){var ra=r(0,6.283),rr=r(LIM+2,EDGE+6);tree(B,Math.cos(ra)*rr,Math.sin(ra)*rr,r(.9,1.5),Math.random()<.5?1:0)}
    flush(S,B)}

  /* ================= persos et clubs ================= */
  function clubMesh(def){def=def||CLUBS[0];var g=new T.Group(),o={roughness:def.metal?.3:.6,metalness:def.metal?.7:0};if(def.glow){o.emissive=new T.Color(def.glow);o.emissiveIntensity=.6}
    var sh=new T.Mesh(new T.CylinderGeometry(.017,.017,1.05,6),std(def.sh,{roughness:.3,metalness:.6}));sh.position.y=-.5;g.add(sh);var gr=new T.Mesh(new T.CylinderGeometry(.03,.026,.24,8),std(def.grip,{roughness:.9}));gr.position.y=-.06;g.add(gr);
    var hd;if(def.kind==='putter'){hd=new T.Mesh(new T.BoxGeometry(.22,.06,.07),std(def.hd,o));hd.position.set(.06,-1.03,0)}
    else if(def.kind==='mallet'){hd=new T.Group();var a=new T.Mesh(new T.BoxGeometry(.18,.07,.08),std(def.hd,o));hd.add(a);var b=new T.Mesh(new T.CylinderGeometry(.07,.07,.18,14,1,false,0,Math.PI),std(def.hd,o));b.rotation.z=Math.PI/2;b.position.z=-.04;hd.add(b);hd.position.set(.05,-1.03,0)}
    else{hd=new T.Mesh(new T.BoxGeometry(.1,.15,.03),std(def.hd,o));hd.position.set(.04,-1.0,0);hd.rotation.set(.5,0,.3)}
    g.add(hd);if(def.fire){var fl=new T.Mesh(new T.ConeGeometry(.05,.16,6),new T.MeshBasicMaterial({color:0xffa31a}));fl.position.set(.06,-.92,0);g.add(fl)}
    g.traverse(function(m){if(m.isMesh)m.castShadow=true});g.rotation.x=-.25;return g}
  function mkPlayer(S,o){var p=M3.perso(S,{x:o.x||0,z:o.z||0,av:o.av,random:o.random});var pl={p:p,y:0,vy:0,vx:0,vz:0,clubId:null};setClub(pl,o.club||'');return pl}
  function setClub(pl,id){if(pl.clubId===id&&pl.club)return;var P=pl.p.P,def=CLUB_BY[id]||CLUBS[0];if(pl.club&&pl.club.parent)pl.club.parent.remove(pl.club);pl.club=clubMesh(def);pl.clubId=def.id;if(P&&P.hands)P.hands[1].add(pl.club);else pl.p.g.add(pl.club)}
  function setPose(P,o){if(!P)return;P.legs[0].rotation.x=o.l0||0;P.legs[1].rotation.x=o.l1||0;P.knees[0].rotation.x=o.k0||0;P.knees[1].rotation.x=o.k1||0;P.arms[0].rotation.x=o.a0||0;P.arms[1].rotation.x=o.a1||0;P.arms[0].rotation.z=o.z0||0;P.arms[1].rotation.z=o.z1||0;P.elbows[0].rotation.x=o.e0||0;P.elbows[1].rotation.x=o.e1||0;P.torso.rotation.x=o.tx||0;P.torso.rotation.y=o.ty||0;P.root.position.y=o.ry||0}
  /* posture de putt : sw > 0 club en arrière, sw < 0 après la frappe */
  function golfPose(pl,sw){setPose(pl.p.P,{a0:.42,a1:.42,z0:sw+.1,z1:sw-.1,e0:-.15,e1:-.15,tx:.25,k0:.18,k1:.18,ry:-.02})}
  function loco(pl,dt,v,gr){var P=pl.p.P;if(!P)return;var tw=gr&&v>.35?1:0;pl.lw=(pl.lw||0)+(tw-(pl.lw||0))*Math.min(1,dt*9);var w=pl.lw,run=K.clamp((v-4.6)/4,0,1),wk=K.clamp(v/4.6,0,1);
    pl.ph=(pl.ph||0)+dt*Math.PI*2*(.9+v*.2);var s=Math.sin(pl.ph),c=Math.cos(pl.ph);pl.lean=(pl.lean||0)+(((.06+.26*run)*w*wk)-(pl.lean||0))*Math.min(1,dt*6);
    P.torso.rotation.x=-pl.lean;if(w<.01)return;var Am=(.3+.25*wk+.35*run)*w,L=P.legs,Kn=P.knees,Ar=P.arms,E=P.elbows;
    L[0].rotation.x=s*Am+pl.lean*.6;L[1].rotation.x=-s*Am+pl.lean*.6;Kn[0].rotation.x=(Math.max(0,c)*(.5+.9*run)+.08)*w;Kn[1].rotation.x=(Math.max(0,-c)*(.5+.9*run)+.08)*w;P.root.position.y=Math.abs(c)*(.025+.05*run)*w-(.02*run*w);
    var aA=Am*(.8+.3*run);Ar[0].rotation.x=-s*aA*.55+.12;Ar[1].rotation.x=s*aA*.5+.2;E[0].rotation.x=.45+.5*run;E[1].rotation.x=(.3+1.1*run)*w;P.torso.rotation.y=s*.08*w*wk}
  function unwrap(a,cur){while(a-cur>Math.PI)a-=Math.PI*2;while(a-cur<-Math.PI)a+=Math.PI*2;return a}
  function fwd(y,p){return new T.Vector3(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p))}
  function ballMesh(S,c,club){var m=new T.Mesh(new T.SphereGeometry(BR,20,14),std(c==null?0xffffff:c,{roughness:.35}));m.castShadow=true;S.scene.add(m);
    var tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(new Float32Array(24*3),3));var tr=new T.Line(tg,new T.LineBasicMaterial({color:(CLUB_BY[club||'']||CLUBS[0]).tr,transparent:true,opacity:.7}));tr.frustumCulled=false;tr.visible=false;S.scene.add(tr);m.userData.tr=tr;return m}
  function trail(m,on,p){var tr=m.userData.tr,a=tr.geometry.attributes.position,n=a.count;if(!on){tr.visible=false;tr.inited=false;return}if(!tr.inited){for(var i=0;i<n;i++)a.setXYZ(i,p.x,p.y,p.z);tr.inited=true}for(var k=n-1;k>0;k--)a.setXYZ(k,a.getX(k-1),a.getY(k-1),a.getZ(k-1));a.setXYZ(0,p.x,p.y,p.z);a.needsUpdate=true;tr.visible=true}

  /* ================= promeneurs ================= */
  function npcs(S){S.npcs=[];var n=S.room?3:6;for(var i=0;i<n;i++){var o={pl:{p:M3.perso(S,{random:true})},ang:i*1.05,R:RING+K.rnd(-.8,.8),dir:i%2?1:-1,sp:K.rnd(1.1,1.5),wait:0};o.pl.p.g.traverse(function(m){if(m.isMesh)m.castShadow=false});if(i%2)setClub(o.pl,CLUBS[i%CLUBS.length].id);S.npcs.push(o)}}
  function npcStep(S,dt,cam){S.npcs.forEach(function(o){var p=o.pl.p,g=p.g.position,far=g.distanceTo(cam.position)>60;p.g.visible=!far;
    if(o.wait>0){o.wait-=dt;if(!far){M3.anim(p,dt,{});loco(o.pl,dt,0,true)}return}if(Math.random()<dt*.05){o.wait=K.rnd(2,6);if(Math.random()<.3)o.dir*=-1}
    o.ang+=o.dir*o.sp/o.R*dt;var nx=Math.cos(o.ang)*o.R,nz=Math.sin(o.ang)*o.R,dx=nx-g.x,dz=nz-g.z;g.x=nx;g.z=nz;p.yaw=unwrap(Math.atan2(-dx,-dz),p.g.rotation.y);if(!far){M3.anim(p,dt,{});loco(o.pl,dt,o.sp,true)}})}

  /* ================= interface : aide, message, jauge, mini-carte ================= */
  var UI=null;
  function ui(C){var st=C.cv.parentNode;if(UI&&UI.st===st)return UI;UI={st:st};
    var pr=document.createElement('div');pr.style.cssText='position:absolute;left:50%;bottom:7%;transform:translateX(-50%);background:rgba(20,18,16,.82);color:#f1ece2;font:600 13px/1.35 "IBM Plex Mono",monospace;padding:7px 12px;border-radius:4px;pointer-events:none;text-align:center;z-index:3;max-width:80%';st.appendChild(pr);UI.pr=pr;
    var ms=document.createElement('div');ms.style.cssText='position:absolute;left:50%;top:16%;transform:translateX(-50%);background:#f1ece2;color:#141210;border:2px solid #141210;font:600 14px/1.45 "IBM Plex Mono",monospace;padding:9px 16px;pointer-events:none;text-align:center;z-index:3;box-shadow:4px 4px 0 #141210';st.appendChild(ms);UI.ms=ms;
    var mp=document.createElement('canvas');mp.width=150;mp.height=150;mp.className='mini-carte';mp.style.cssText='position:absolute;right:10px;bottom:10px;width:16%;max-width:150px;aspect-ratio:1;border:2px solid #141210;border-radius:50%;background:#7db35f;pointer-events:none;z-index:3';st.appendChild(mp);UI.mp=mp;
    var gg=document.createElement('div');gg.style.cssText='position:absolute;left:16px;top:50%;transform:translateY(-50%);width:22px;height:42%;background:#141210;border:3px solid #f1ece2;z-index:3;pointer-events:none';gg.innerHTML='<i style="position:absolute;left:0;right:0;bottom:0;display:block"></i><span style="position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:6px;font:700 10px \'IBM Plex Mono\',monospace;color:#f1ece2;background:#141210;padding:2px 5px;white-space:nowrap">PUISSANCE</span>';st.appendChild(gg);UI.gg=gg;UI.gi=gg.firstChild;
    var lb=document.createElement('div');lb.style.cssText='position:absolute;left:48px;top:50%;transform:translateY(-50%);background:rgba(20,18,16,.78);color:#f1ece2;font:600 11px/1.4 "IBM Plex Mono",monospace;padding:5px 8px;pointer-events:none;z-index:3';st.appendChild(lb);UI.lb=lb;
    UI.all=[pr,ms,mp,gg,lb];return UI}
  function uiHide(){if(UI)UI.all.forEach(function(e){e.style.display='none'})}
  var MS=2,MW=2*(LIM+12);
  function mapBase(S){var c=document.createElement('canvas');c.width=c.height=MW*MS;var g=c.getContext('2d');function X(x){return (x+MW/2)*MS}
    g.fillStyle='#7db35f';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#cdb47f';g.lineWidth=3.2*MS;g.beginPath();g.arc(X(0),X(0),RING*MS,0,7);g.stroke();g.fillStyle='#b9b0a0';g.beginPath();g.arc(X(0),X(0),12.5*MS,0,7);g.fill();
    g.lineWidth=2.5*MS;HOLES.forEach(function(H){var ux=Math.cos(H.th0),uz=Math.sin(H.th0);g.beginPath();g.moveTo(X(ux*12),X(uz*12));g.lineTo(X(H.tw.x),X(H.tw.z));g.stroke()});
    g.fillStyle='#4aa3d8';g.beginPath();g.arc(X(0),X(0),2.6*MS,0,7);g.fill();g.beginPath();g.arc(X(POND.x),X(POND.z),POND.r*MS,0,7);g.fill();
    HOLES.forEach(function(H){g.save();g.translate(X(H.x),X(H.z));g.rotate(-H.a);H.g.forEach(function(r){g.fillStyle='#3f9a4a';g.fillRect(r[0]*MS,r[1]*MS,(r[2]-r[0])*MS,(r[3]-r[1])*MS)});(H.water||[]).forEach(function(r){g.fillStyle='#4aa3d8';g.fillRect(r[0]*MS,r[1]*MS,(r[2]-r[0])*MS,(r[3]-r[1])*MS)});g.fillStyle='#111';g.beginPath();g.arc(H.cup[0]*MS,H.cup[1]*MS,1.2*MS,0,7);g.fill();g.restore()});
    g.save();g.translate(X(SH.x),X(SH.z));g.fillStyle='#2f6b4a';g.fillRect(-4.5*MS,-3*MS,9*MS,6*MS);g.restore();return c}
  function drawMap(S){var u=UI,g=u.mp.getContext('2d'),W=150,me=S.camPos||S.me.p.g.position,s=MS*.75,yaw=S.ph==='walk'?S.yaw:S.ayaw;g.save();g.clearRect(0,0,W,W);g.beginPath();g.arc(W/2,W/2,W/2,0,7);g.clip();g.fillStyle='#5f9646';g.fillRect(0,0,W,W);
    g.translate(W/2,W/2);g.rotate(yaw);g.scale(.75,.75);g.translate(-(me.x+MW/2)*MS,-(me.z+MW/2)*MS);g.drawImage(S.mapBase,0,0);
    function pin(x,z,col,txt,r){g.save();g.translate((x+MW/2)*MS,(z+MW/2)*MS);g.rotate(-yaw);g.scale(1/.75,1/.75);g.fillStyle=col;g.beginPath();g.arc(0,0,r||7,0,7);g.fill();g.lineWidth=2;g.strokeStyle='#141210';g.stroke();if(txt){g.fillStyle='#fff';g.font='700 10px "IBM Plex Mono",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,.5)}g.restore()}
    HOLES.forEach(function(H,i){pin(H.tw.x,H.tw.z,S.card[i]!=null?'#3fbf6a':hx(H.col===0x8a8378?RED:H.col),String(i+1))});pin(SH.x,SH.z+4,'#f3c623','$');
    (S.rem||[]).forEach(function(r){var q=r.pl.p.g.position;pin(q.x,q.z,'#3fa9ff','',4.5)});
    g.restore();g.save();g.translate(W/2,W/2);var mp=S.me.p.g.position;if(S.ph!=='walk'){g.restore();g.save();g.translate(W/2,W/2)}g.fillStyle='#e2361b';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-8);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.closePath();g.fill();g.stroke();g.restore()}

  /* ================= boutique de clubs ================= */
  var bg=null,sure='',shopCb=null,THUMB={};
  function thumb(def){if(THUMB[def.id])return THUMB[def.id];var c=document.createElement('canvas');c.width=160;c.height=100;var g=c.getContext('2d');g.fillStyle='#e9e2d3';g.fillRect(0,0,160,100);
    g.save();g.translate(110,10);g.rotate(.5);g.fillStyle=hx(def.grip);g.fillRect(-4,0,8,22);g.fillStyle=hx(def.sh);g.fillRect(-2.5,22,5,70);g.fillStyle=hx(def.hd);if(def.kind==='putter')g.fillRect(-2,88,30,9);else if(def.kind==='mallet'){g.beginPath();g.ellipse(10,92,16,9,0,0,7);g.fill()}else{g.beginPath();g.moveTo(-3,86);g.lineTo(18,90);g.lineTo(16,104);g.lineTo(-4,100);g.closePath();g.fill()}
    if(def.glow){g.fillStyle='rgba('+[(def.glow>>16)&255,(def.glow>>8)&255,def.glow&255].join(',')+',.35)';g.beginPath();g.arc(8,92,20,0,7);g.fill()}g.restore();
    g.fillStyle='#fff';g.strokeStyle='#141210';g.lineWidth=1.5;g.beginPath();g.arc(52,78,9,0,7);g.fill();g.stroke();g.strokeStyle=hx(def.tr===0xffffff?0x9a948a:def.tr);g.lineWidth=3;g.setLineDash([5,4]);g.beginPath();g.moveTo(42,78);g.lineTo(8,78);g.stroke();return THUMB[def.id]=c.toDataURL()}
  function dots(v){v=Math.max(1,Math.min(5,Math.round(v)));return '●'.repeat(v)+'○'.repeat(5-v)}
  function stat(def){return 'Puissance '+dots((def.pw-.9)/.45*5)+' · Précision '+dots((1.15-def.gs)/.5*5)+' · Coup levé '+dots(def.lf/.9*5)}
  function shopRender(){if(!bg)return;var eq=clubEq(),c=coins(),h='<div class="kts" role="dialog" aria-modal="true" aria-label="Boutique de clubs"><div class="kts-h"><h3>Boutique de clubs<small>Mini-golf 3D</small></h3><span class="kts-bal">'+c.toLocaleString('fr-FR')+' zgegcoins</span><button type="button" class="kts-x" data-x aria-label="Fermer">×</button></div><div class="kts-sec"><h4>Clubs <i>achetés une fois, gardés pour toujours</i></h4><div class="kts-g">';
    CLUBS.forEach(function(b){var own=clubOwns(b.id),on=b.id===eq,btn;if(on)btn='<button type="button" class="eq" disabled>Équipé ✓</button>';else if(own)btn='<button type="button" data-eq="'+b.id+'">Équiper</button>';else if(sure===b.id)btn='<button type="button" class="sure" data-buy="'+b.id+'">Confirmer : −'+b.p.toLocaleString('fr-FR')+' ?</button>';else btn='<button type="button" class="buy" data-ask="'+b.id+'"'+(c<b.p?' disabled':'')+'>'+(c<b.p?'Il faut ':'Acheter · ')+b.p.toLocaleString('fr-FR')+' zgeg</button>';
      h+='<div class="kts-c'+(on?' on':'')+'"><div class="im"><img alt="" src="'+thumb(b)+'"></div><div class="tx"><b>'+PP.esc(b.n)+'</b><small>'+PP.esc(b.d)+'<br>'+stat(b)+'</small></div>'+btn+'</div>'});
    var CL=PP.cloud;h+='</div></div><p class="kts-f">'+(CL&&CL.user?'Tes clubs sont enregistrés sur ton compte.':'Connecte-toi à ton compte pour garder tes clubs sur tous tes appareils.')+' Les zgegcoins se gagnent en finissant les trous (moins tu fais de coups, plus tu gagnes ; un trou en un rapporte gros). En salon, les autres voient ton club.</p></div>';
    var sc=bg.firstChild?bg.firstChild.scrollTop:0;bg.innerHTML=h;bg.firstChild.scrollTop=sc}
  function shopOpen(cb){try{PP.ktSkins&&PP.ktSkins.css()}catch(e){}if(bg)return;sure='';shopCb=cb||null;bg=document.createElement('div');bg.className='kts-bg';document.body.appendChild(bg);shopRender();var x=bg.querySelector('[data-x]');if(x)x.focus();try{PP.sfx&&PP.sfx.play('ui')}catch(e){}
    bg.addEventListener('click',function(e){if(e.target===bg||e.target.closest('[data-x]'))return shopClose();var t=e.target.closest('button');if(!t||t.disabled)return;
      if(t.dataset.eq!=null){var o=clubData();o.e=t.dataset.eq;clubSave(o);sure='';shopRender();snd('coin');changed()}
      else if(t.dataset.ask!=null){sure=t.dataset.ask;shopRender()}
      else if(t.dataset.buy!=null){var b=CLUB_BY[t.dataset.buy];sure='';if(b&&!clubOwns(b.id)){var cc=coins();if(cc<b.p){PP.toast('Pas assez de zgegcoins ('+cc+' / '+b.p+')','warn')}else{PP.store('zg',cc-b.p);try{PP.zg&&PP.zg.refresh()}catch(_){}var o2=clubData();o2.o.push(b.id);o2.e=b.id;clubSave(o2);PP.toast(b.n+' acheté (−'+b.p+' zgegcoins) et équipé !','ok');snd('ding');changed()}}shopRender()}});
    bg.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Escape')shopClose()})}
  function shopClose(){if(bg){bg.remove();bg=null;var f=shopCb;shopCb=null;if(f)f()}}
  function changed(){var S=A.cur;if(S&&S.me){S.clubId=clubEq();setClub(S.me,S.clubId)}}
  document.addEventListener('pp-go',function(){shopClose()});
  PP.golfClubs={open:shopOpen,list:CLUBS,equipped:clubEq};

  /* ================= en salon : les autres joueurs ================= */
  function remoteGet(S,id){var r=(S.rem||[]).filter(function(q){return q.id===id})[0];if(r)return r;var pi=(net.players||[]).filter(function(q){return q.id===id})[0];if(!pi)return null;
    var pl=mkPlayer(S,{av:pi.av,random:!pi.av,x:0,z:8});var lab=new T.Sprite(new T.SpriteMaterial({map:TX.name(pi.name||'?'),depthTest:false,transparent:true}));lab.scale.set(2.4,.6,1);lab.renderOrder=5;S.scene.add(lab);
    var bm=ballMesh(S,0x9fd4ff);bm.visible=false;r={id:id,name:pi.name,pl:pl,lab:lab,ball:bm,tx:0,ty:0,tz:8,yaw:0,sw:null};S.rem.push(r);return r}
  function remoteStep(S,dt){S.rem=(S.rem||[]).filter(function(r){var ok=(net.players||[]).some(function(q){return q.id===r.id});if(!ok){S.scene.remove(r.pl.p.g);S.scene.remove(r.lab);S.scene.remove(r.ball);S.scene.remove(r.ball.userData.tr)}return ok});
    S.rem.forEach(function(r){var p=r.pl.p,g=p.g.position,k=Math.min(1,dt*12),ox=g.x,oz=g.z;g.x+=(r.tx-g.x)*k;g.z+=(r.tz-g.z)*k;g.y+=(r.ty-g.y)*k;p.yaw=unwrap(r.yaw,p.g.rotation.y);var mv=Math.hypot(g.x-ox,g.z-oz)/Math.max(dt,1e-3);r.mvS=(r.mvS||0)+(mv-(r.mvS||0))*Math.min(1,dt*8);
      M3.anim(p,dt,{});if(r.sw!=null)golfPose(r.pl,r.sw);else loco(r.pl,dt,r.mvS,true);r.lab.position.set(g.x,g.y+2.05,g.z);
      if(r.b){if(!r.ball.visible){r.ball.position.set(r.b[0],r.b[1],r.b[2]);r.ball.visible=true}r.ball.position.lerp(_v.set(r.b[0],r.b[1],r.b[2]),Math.min(1,dt*10));var mvb=r.ball.position.distanceTo(_v)>.05;trail(r.ball,mvb,r.ball.position)}else{r.ball.visible=false;trail(r.ball,false)}})}

  /* ================= déroulé d'un trou ================= */
  var RD={id:'golf',low:1};
  function curClub(S){return CLUB_BY[S.clubId]||CLUBS[0]}
  function msg(S,h,t){S.msg={h:h,t:t||2.2}}
  function golfer(S){return S.play.gs[S.play.cur]}
  function ballW(H,b){var w=toW(H,b.x,b.z);return _v.set(w[0],b.y,w[1])}
  function nGolfers(S){return {duel:2,trio:3,quad:4}[S.mode]||1}
  function startHole(S,C,i){var H=HOLES[i],n=nGolfers(S),gs=[];S.play={h:i,H:H,gs:gs,cur:0,wait:0};
    for(var k=0;k<n;k++){var pl=k===0?S.me:S.extra[k-1];pl.p.g.visible=true;var b={x:H.tee[0]+(n>1?(k-(n-1)/2)*.22:0),z:H.tee[1],y:groundL(H,H.tee[0],H.tee[1]).y+BR,vx:0,vy:0,vz:0,air:false};
      var m=S.balls[k];m.visible=true;gs.push({k:k,n:n>1?'J'+(k+1):(net&&S.room?(net.me.name||'Moi'):'Toi'),pl:pl,b:b,last:{x:b.x,z:b.z},st:0,done:false,m:m,played:false})}
    S.loft=0;S.top=false;S.charge=false;S.g=0;msg(S,'<b>Trou '+(i+1)+' · '+H.n+'</b><br>Par '+H.par+(S.best[i]?' · ton record : '+S.best[i]:''),2.4);snd('ding');aimAt(S,C)}
  /* se replacer derrière la balle du joueur courant, viser le drapeau */
  function aimAt(S,C){var P=S.play,H=P.H,q=golfer(S),b=q.b;S.ph='aim';S.charge=false;S.g=0;S.swing=null;S.loft=Math.min(S.loft,curClubOf(S,q).lf);q.m.visible=true;
    var w=toW(H,b.x,b.z),cw=toW(H,H.cup[0],H.cup[1]);S.ayaw=Math.atan2(-(cw[0]-w[0]),-(cw[1]-w[1]));S.apitch=-.32;S.adist=S.adist||4.2;S.camSnap=.45;place(S)}
  function curClubOf(S,q){return q.k===0?curClub(S):CLUBS[0]}
  /* les persos se mettent à côté de leur balle (et ceux qui ont fini, au bord, près du trou) */
  function place(S){var P=S.play;if(!P)return;var H=P.H;P.gs.forEach(function(q,k){var pl=q.pl,p=pl.p,dx,dz;
      if(q.done){var w=toW(H,H.bb[2]+1+k*.8,H.cup[1]+1);p.g.position.set(w[0],0,w[1]);p.yaw=H.a+Math.PI/2;p.g.rotation.y=p.yaw;return}
      var w2=toW(H,q.b.x,q.b.z);if(k===P.cur&&S.ph!=='walk'){dx=-Math.sin(S.ayaw);dz=-Math.cos(S.ayaw)}else{var cw=toW(H,H.cup[0],H.cup[1]);dx=cw[0]-w2[0];dz=cw[1]-w2[1];var l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}
      var nx=-dz,nz=dx;p.yaw=Math.atan2(-nx,-nz);p.g.rotation.y=p.yaw;p.g.position.set(w2[0]-nx*.7,groundL(H,q.b.x,q.b.z).y,w2[1]-nz*.7);pl.y=0;pl.vy=0;pl.vx=pl.vz=0})}
  function shoot(S,C){var P=S.play,q=golfer(S),cl=curClubOf(S,q);S.charge=false;S.swing={t:0,pw:S.g,back:S.g,done:false,loft:S.loft};snd('swish')}
  function impact(S,C){var P=S.play,H=P.H,q=golfer(S),cl=curClubOf(S,q),sw=S.swing,dx=-Math.sin(S.ayaw),dz=-Math.cos(S.ayaw),ldx=dx*H.ca-dz*H.sa,ldz=dx*H.sa+dz*H.ca,v=launchV(ldx,ldz,sw.pw,sw.loft,cl),b=q.b;
    q.last={x:b.x,z:b.z};b.vx=v.vx;b.vz=v.vz;b.vy=v.vy;if(sw.loft>0){b.air=true;b.y+=.01}q.st++;q.played=true;S.ph='roll';S.rollT=0;S.stopT=0;S.ev={};
    S.sdir=new T.Vector3(dx,0,dz);S.sside=new T.Vector3(-dz,0,dx);S.camSnap=0;snd('putt');if(sw.pw>.85)C.shake(2)}
  function penalty(S,C,txt,col){var q=golfer(S),b=q.b;q.st++;b.x=q.last.x;b.z=q.last.z;b.vx=b.vy=b.vz=0;b.air=false;b.y=groundL(S.play.H,b.x,b.z).y+BR;C.pop(txt,col||'#3a8cff');S.ph='wait';S.waitT=1.1;S.after='turn'}
  function nextTurn(S,C){var P=S.play,q=golfer(S);if(!q.done&&q.st>=MAXST){q.done=true;q.st=MAXST+1;q.m.visible=false;msg(S,(P.gs.length>1?q.n+' : ':'')+'Maximum atteint : <b>'+q.st+'</b> coups',2)}
    var left=P.gs.filter(function(x){return !x.done});if(!left.length){finishHole(S,C);return}
    /* au golf, c'est le plus loin du trou qui joue */
    var H=P.H,best=null,bd=-1;left.forEach(function(x){var d=Math.hypot(x.b.x-H.cup[0],x.b.z-H.cup[1])+(x.played?0:100-x.k);if(d>bd){bd=d;best=x}});P.cur=best.k;aimAt(S,C);if(P.gs.length>1)C.pop('À '+best.n,PHEX[best.k],'40px')}
  function scoreName(st,par){var d=st-par;return st===1?'TROU EN UN !':d<=-2?'EAGLE !':d===-1?'BIRDIE !':d===0?'PAR':d===1?'BOGEY':d===2?'DOUBLE BOGEY':st+' coups'}
  function sunk(S,C){var P=S.play,H=P.H,q=golfer(S);q.done=true;q.m.visible=false;var nm=scoreName(q.st,H.par);snd('cup');C.pop(nm,q.st<=H.par-1?'#f3c623':'#f1ece2',nm.length>9?'44px':null);if(q.st===1)C.shake(8);
    S.ph='wait';S.waitT=1.6;S.after='turn'}
  function finishHole(S,C){var P=S.play,H=P.H,i=P.h,me=P.gs[0],st=me.st,first=S.card[i]==null;
    P.gs.forEach(function(q){(S.cards[q.k]=S.cards[q.k]||[])[i]=q.st});S.card[i]=st;
    var z=4+4*Math.max(0,H.par+2-st)+(st===1?30:0)+(first&&!S.everDone[i]?10:0);if(st>MAXST)z=2;S.everDone[i]=1;addCoins(z);S.coins+=z;snd('coin');
    var rec=C.best('h'+i,st,true);if(rec||!S.best[i]||st<S.best[i])S.best[i]=st;
    if(S.room)S.score=S.card.reduce(function(a,v){return a+(v||0)},0);
    H.mk.material.map.dispose();H.mk.material.map=TX.marker(String(i+1),H.col,true);H.mk.material.needsUpdate=true;
    var res=P.gs.length>1?P.gs.map(function(q){return '<span style="color:'+(q.k?PHEX[q.k]:'#141210')+'">'+q.n+'</span> <b>'+q.st+'</b>'}).join(' · '):'<b>'+st+'</b> coup'+(st>1?'s':'')+' (par '+H.par+')'+(rec?' · <b>nouveau record !</b>':'');
    msg(S,'Trou '+(i+1)+' terminé · '+res+'<br>+'+z+' zgegcoins',3.2);
    /* retour à la balade, à côté du drapeau */
    var w=toW(H,H.bb[2]+1.6,H.cup[1]+.5);S.me.p.g.position.set(w[0],0,w[1]);S.extra.forEach(function(pl,k){pl.p.g.visible=false});S.balls.forEach(function(m){m.visible=false;trail(m,false)});
    S.yaw=S.ayaw;S.pitch=-.18;S.camD=null;S.piv=null;S.ph='walk';S.play=null;
    var done=S.card.filter(function(v){return v!=null}).length;if(done>=HOLES.length){setTimeout(function(){if(A.cur===S&&!S.over)(S.room?endRoom:endRound)(S,C)},1800)}
    else if(done===1)setTimeout(function(){if(A.cur===S&&S.ph==='walk')msg(S,'Le prochain trou est indiqué sur la mini-carte.<br><b>N</b> pour y aller directement',3)},3400)}
  function quitHole(S,C){if(!S.play)return;var H=S.play.H;S.balls.forEach(function(m){m.visible=false;trail(m,false)});S.extra.forEach(function(pl){pl.p.g.visible=false});var w=toW(H,H.tee[0]+1.2,H.tee[1]+2.2);S.me.p.g.position.set(w[0],0,w[1]);S.ph='walk';S.play=null;S.camD=null;S.piv=null;msg(S,'Trou abandonné',1.4)}
  function nextHoleIdx(S,from){for(var k=1;k<=HOLES.length;k++){var i=((from==null?-1:from)+k)%HOLES.length;if(S.card[i]==null)return i}return -1}
  function goTo(S,i){var H=HOLES[i],ux=Math.cos(H.th0),uz=Math.sin(H.th0),d=Math.hypot(H.tw.x,H.tw.z)-2;S.me.p.g.position.set(ux*d,0,uz*d);S.yaw=Math.atan2(ux,uz)+Math.PI;S.camD=null;S.piv=null;S.lastGo=i;snd('swish')}
  function card(S){var th='border:1px solid rgba(241,236,226,.35);padding:3px 6px;font:600 12px \'IBM Plex Mono\',monospace;text-align:center';var h='<table style="margin:12px auto 0;border-collapse:collapse"><tr><td style="'+th+'">Trou</td>'+HOLES.map(function(q,i){return '<td style="'+th+'">'+(i+1)+'</td>'}).join('')+'<td style="'+th+'">Total</td></tr><tr><td style="'+th+'">Par</td>'+HOLES.map(function(q){return '<td style="'+th+';opacity:.7">'+q.par+'</td>'}).join('')+'<td style="'+th+';opacity:.7">'+HOLES.reduce(function(a,q){return a+q.par},0)+'</td></tr>';
    var n=nGolfers(S);for(var k=0;k<n;k++){var c=S.cards[k]||[],tot=0;h+='<tr><td style="'+th+'">'+(n>1?'J'+(k+1):'Toi')+'</td>'+HOLES.map(function(q,i){var v=c[i];if(v!=null)tot+=v;var cc=v==null?'':v<q.par?'#3fe09a':v>q.par?'#ff8a6b':'#f1ece2';return '<td style="'+th+';color:'+cc+'">'+(v==null?'-':v)+'</td>'}).join('')+'<td style="'+th+'"><b>'+tot+'</b></td></tr>'}return h+'</table>'}
  function endRound(S,C){if(S.over)return;try{C.unlock&&C.unlock()}catch(e){}uiHide();var done=S.card.filter(function(v){return v!=null}).length,tot=S.card.reduce(function(a,v){return a+(v||0)},0),par=HOLES.reduce(function(a,q){return a+q.par},0),nb=false;
    if(done===HOLES.length&&nGolfers(S)===1){nb=C.best('coups9',tot,true);if(tot<=par)C.win()}
    var n=nGolfers(S),line='';if(n>1&&done===HOLES.length){var tots=[];for(var k=0;k<n;k++)tots.push((S.cards[k]||[]).reduce(function(a,v){return a+(v||0)},0));var b=Math.min.apply(null,tots);line='<br>'+tots.map(function(t,k){return 'J'+(k+1)+' : <b>'+t+'</b>'+(t===b?' (gagnant)':'')}).join(' · ')}
    S.end((done===HOLES.length?'Parcours complet ! <b>'+tot+'</b> coups (par '+par+')'+(nb?' · nouveau record !':''):'Balade terminée · <b>'+done+' / '+HOLES.length+'</b> trous joués')+line+'<br>zgegcoins gagnés : <b>+'+S.coins+'</b>'+card(S),true)}
  function endRoom(S,C){if(S.over)return;try{C.unlock&&C.unlock()}catch(e){}uiHide();S.over=true;C.stop();S.score=S.card.reduce(function(a,v){return a+(v||0)},0);S.endMsg='Tes 9 trous : <b>'+S.score+'</b> coups · zgegcoins gagnés : <b>+'+S.coins+'</b>'+card(S);PP.mini.room.send(S,RD,true);PP.mini.room.over(S,RD,C)}

  /* ================= visée : trajet prévu ================= */
  function preview(S){var P=S.play,H=P.H,q=golfer(S),cl=curClubOf(S,q),pw=S.charge?S.g:.45,dx=-Math.sin(S.ayaw),dz=-Math.cos(S.ayaw),ldx=dx*H.ca-dz*H.sa,ldz=dx*H.sa+dz*H.ca,v=launchV(ldx,ldz,pw,S.loft,cl),b=q.b;
    var gb={x:b.x,y:b.y+(S.loft>0?.01:0),z:b.z,vx:v.vx,vy:v.vy,vz:v.vz,air:S.loft>0},pos=S.pv.geometry.attributes.position,n=0,land=null,h=1/60,ev={};
    for(var k=0;k<300&&n<150;k++){var wasAir=gb.air,r=stepBall(H,gb,h,S.t+k*h,null);if(k%2===0||r){var w=toW(H,gb.x,gb.z);pos.setXYZ(n++,w[0],gb.y,w[1])}if(wasAir&&!gb.air&&!land||(r&&wasAir&&!land)){var w2=toW(H,gb.x,gb.z);land=[w2[0],gb.y,w2[1]]}if(r||stopped(H,gb))break}
    var show=Math.max(6,Math.ceil(n*(S.charge?cl.pv:Math.min(cl.pv,.5))));S.pv.geometry.setDrawRange(0,Math.min(n,show));pos.needsUpdate=true;S.pv.computeLineDistances();S.pv.visible=true;S.pv.material.color.setHSL(.33*(1-pw),.9,.6);
    if(land&&S.loft>0){S.pvMk.visible=true;S.pvMk.position.set(land[0],land[1]-BR+.02,land[2])}else S.pvMk.visible=false}

  /* ================= le jeu ================= */
  PP.mini({id:'golf',three:true,ownOnline:true,fov:60,rec:false,endTitle:function(S){return S.card.filter(function(v){return v!=null}).length===HOLES.length?'Parcours terminé':'Balade terminée'},
    intro:function(m){return m==='online'?'<b>Tournoi en salon</b> : tout le salon dans le même parc. Joue les 9 trous dans l\'ordre que tu veux, le moins de coups au total gagne. Tu vois tes potes marcher et leurs balles rouler en direct.<br><i>Clique dans le jeu pour capturer la souris, Échap pour la libérer.</i>'
      :(m==='duel'||m==='trio'||m==='quad'?'<b>Chacun son tour</b> sur le même écran : sur chaque trou, c\'est le plus loin du drapeau qui joue. Le moins de coups sur les trous joués gagne.<br>':'')+'Bienvenue au <b>Pixel Golf Park</b> ! Balade-toi librement : <b>9 parcours</b> à thème t\'attendent autour de la place (moulin, lac, flipper, tremplin, château…) et une <b>boutique de clubs</b>. Va sur un départ (les numéros flottants) et appuie sur <b>E</b>.<br>Vise avec la souris, la caméra tourne autour de la balle ; maintiens le clic pour la puissance. Une caméra de côté suit la balle jusqu\'au bout.<br><i>Clique dans le jeu pour capturer la souris, Échap pour la libérer.</i>'},
    keys:function(m){return '<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> : marcher · <kbd>Maj</kbd> : courir · <kbd>E</kbd> : jouer le trou / boutique · <kbd>N</kbd> : aller au prochain trou · sur la balle : souris = viser, clic maintenu ou <kbd>Espace</kbd> = puissance, <kbd>Z</kbd>/<kbd>S</kbd> = coup levé, molette = zoom, <kbd>V</kbd> = vue du dessus, <kbd>C</kbd> = caméra de côté, <kbd>X</kbd> = quitter le trou'},
    init:function(S,C){
      M3.world(S,{sky:0xa9d6ef,ground:false,near:140,far:560,shadow:30});C.cam.far=800;C.cam.updateProjectionMatrix();S.sun.shadow.mapSize.set(2048,2048);S.sun.shadow.camera.far=80;S.sun.intensity=2.1;S.scene.fog.color.setHex(0xbfdff2);S.scene.background=new T.Color(0xa9d6ef);
      S.tx={grass:TX.grass(),felt:TX.felt(),cobble:TX.cobble(),dirt:TX.dirt(),sand:TX.sand(),wood:TX.wood(),stone:TX.stone(),plaster:TX.plaster(),roof:TX.roof(),stripe:TX.stripe('#f1ece2','#e2361b'),stripeY:TX.stripe('#f3c623','#141210')};
      S.col=[];S.parts=[];S.card=[];S.cards=[];S.coins=0;S.best=HOLES.map(function(h,i){return +C.best('h'+i)||0});S.everDone=S.best.map(function(v){return v?1:0});
      S.room=S.mode==='online'&&S.live&&net&&net.inRoom();S.rem=[];
      buildWorld(S);npcs(S);
      S.clubId=clubEq();var sl=S.room&&net.slot?net.slot(net.me.id):0,sp=[sl*1.6-(S.room?3:0),6.5];S.me=mkPlayer(S,{x:sp[0],z:sp[1],club:S.clubId});S.me.p.yaw=Math.PI;S.me.p.g.rotation.y=Math.PI;
      S.extra=[];for(var k=1;k<nGolfers(S);k++){var pl=mkPlayer(S,{random:true});pl.p.g.visible=false;S.extra.push(pl)}
      S.balls=[];for(k=0;k<Math.max(1,nGolfers(S));k++){var bm=ballMesh(S,nGolfers(S)>1?PCOL[k]:0xffffff,k===0?S.clubId:'');bm.visible=false;S.balls.push(bm)}
      S.ph='walk';S.yaw=Math.PI;S.pitch=-.14;S.wdist=4.6;S.adist=4.2;S.ayaw=0;S.apitch=-.32;S.msg=null;S.paused=false;S.sideCam=PP.text('gf-cam')!=='0';
      var pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(160*3),3));S.pv=new T.Line(pg,new T.LineDashedMaterial({color:0xffffff,dashSize:.22,gapSize:.16,transparent:true,opacity:.85,depthWrite:false}));S.pv.frustumCulled=false;S.pv.visible=false;S.pv.renderOrder=4;S.scene.add(S.pv);
      S.pvMk=new T.Mesh(new T.RingGeometry(.16,.26,28),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));S.pvMk.rotation.x=-Math.PI/2;S.pvMk.visible=false;S.scene.add(S.pvMk);
      S.pGeo=new T.SphereGeometry(.05,6,4);S.pMat=new T.MeshBasicMaterial({color:0xdff3ff});
      var u=ui(C);u.all.forEach(function(e){e.style.display=''});u.ms.style.display='none';u.gg.style.display='none';u.lb.style.display='none';u.prH=null;u.msH=null;u.lbH=null;S.mapBase=mapBase(S);A.cur=S;
      if(S.room){C.listen(function(m,from){if(m.t==='rel'&&m.d&&m.from!==net.me.id){var d=m.d;
          if(d.t==='gf-p'){var r=remoteGet(S,m.from);if(r){r.tx=d.x;r.ty=d.y;r.tz=d.z;r.yaw=d.r;r.sw=d.sw==null?null:d.sw;r.b=d.b||null;r.h=d.h;if(d.c!=null&&d.c!==r.pl.clubId)setClub(r.pl,d.c)}}}
        PP.mini.room.msg(m,from,S,RD,C)})}},
    hud:function(S){var h='';
      if(S.play){var P=S.play,H=P.H;h+='<span>Trou <b>'+(P.h+1)+'</b> · '+H.n+'</span><span>Par <b>'+H.par+'</b></span>';P.gs.forEach(function(q){h+='<span'+(q.k===P.cur&&!q.done?' style="background:#e2361b;color:#fff"':'')+'>'+q.n+' · coup <b>'+(q.done?q.st:q.st+(q.k===P.cur?1:0))+'</b>'+(q.done?' ✓':'')+'</span>'})}
      else{var done=S.card.filter(function(v){return v!=null}).length,tot=S.card.reduce(function(a,v){return a+(v||0)},0);h+='<span>Trous <b>'+done+' / '+HOLES.length+'</b></span><span>Coups <b>'+tot+'</b></span>'}
      h+='<span>Zgeg <b>+'+S.coins+'</b></span>';return h+(S.room?PP.mini.room.hud(S,RD):'')},
    step:function(S,C,dt){var me=S.me,p=me.p,g=p.g.position,keys=C.keys,u=UI,cam=C.cam,t=S.t;
      /* le décor qui bouge */
      HOLES.forEach(function(H,i){if(H.bm)H.bm.forEach(function(m,k){var q=H.bump[k];if(q[3])m.position.x=bumpX(q,k,t)});if(H.blades)H.blades.rotation.z=millA(t);if(H.port)H.port.position.y=GY+gateLift(t)*1.05;if(H.flag)H.flag.rotation.y=Math.sin(t*2.2+i)*.35;if(H.duck){H.duck.position.x=1+Math.sin(t*.4)*1.6;H.duck.rotation.y=Math.cos(t*.4)>0?0:Math.PI}if(H.mk)H.mk.position.y=3.4+Math.sin(t*2+i)*.15});
      S.waters.forEach(function(m,i){m.material.opacity=.84+Math.sin(t*2+i)*.05});if(S.jet)S.jet.scale.y=1+Math.sin(t*9)*.06;
      var lock=!S.paused;
      if(S.ph==='walk'){
        var f=lock?(keys.KeyW||keys.KeyZ||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0):0,st=lock?(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.KeyQ||keys.ArrowLeft?1:0):0,sy=Math.sin(S.yaw),cy=Math.cos(S.yaw),mx=-sy*f+cy*st,mz=-cy*f-sy*st,l=Math.hypot(mx,mz);if(l>0){mx/=l;mz/=l}
        var sprint=(keys.ShiftLeft||keys.ShiftRight)&&f>=0,spd=sprint?9:4.8,kk=1-Math.exp(-dt*(me.y>0?3:14));me.vx+=(mx*spd-me.vx)*kk;me.vz+=(mz*spd-me.vz)*kk;
        var q=pushOut(S,g.x+me.vx*dt,g.z+me.vz*dt,me.y,.42);g.x=q[0];g.z=q[1];var gy=walkY(g.x,g.z);
        if(me.y>0||me.vy>0){me.vy-=18*dt;me.y=Math.max(0,me.y+me.vy*dt);if(me.y===0)me.vy=0}me.gy=(me.gy==null?gy:me.gy+(gy-me.gy)*Math.min(1,dt*14));g.y=me.y+me.gy;
        if(l>0)p.yaw=unwrap(Math.atan2(-mx,-mz),p.g.rotation.y);M3.anim(p,dt,{jumpSpeed:1.45});loco(me,dt,Math.hypot(me.vx,me.vz),me.y===0&&!(p.st.jump>0));
        var fw=fwd(S.yaw,S.pitch),rt=new T.Vector3(Math.cos(S.yaw),0,-Math.sin(S.yaw));S.piv=S.piv||new T.Vector3(g.x,g.y+1.5,g.z);S.piv.lerp(_s.set(g.x,g.y+1.5,g.z),1-Math.exp(-dt*14));
        var piv=S.piv.clone().addScaledVector(rt,.45),want=piv.clone().addScaledVector(fw,-S.wdist);for(var i=1;i<=8;i++){var tt=i/8,px=piv.x+(want.x-piv.x)*tt,py=piv.y+(want.y-piv.y)*tt,pz=piv.z+(want.z-piv.z)*tt,hit=false;for(var j=0;j<S.col.length;j++){if(inCol(S.col[j],px,py,pz,.2)){hit=true;break}}if(hit){want=piv.clone().addScaledVector(fw,-Math.max(.6,S.wdist*(i-1)/8));break}}
        if(want.y<.35)want.y=.35;camTo(S,want,piv.clone().addScaledVector(fw,10),dt,25)}
      else{var P=S.play,H=P.H,qg=golfer(S),cl=curClubOf(S,qg);
        if(S.ph==='aim'&&lock){var rot=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.KeyQ||keys.ArrowLeft?1:0),fine=keys.ShiftLeft||keys.ShiftRight;S.ayaw-=rot*dt*(fine?.3:1.1);
          var lf=(keys.KeyW||keys.KeyZ||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);if(lf&&cl.lf>0)S.loft=K.clamp(S.loft+lf*dt*.7,0,cl.lf);
          if(S.charge){S.g+=dt*1.15*cl.gs*S.gd;if(S.g>=1){S.g=1;S.gd=-1}if(S.g<=0){S.g=0;S.gd=1}}}
        if(S.swing){var sw=S.swing;sw.t+=dt;if(!sw.done&&sw.t>=.16){sw.done=true;impact(S,C)}if(sw.t>1.2)S.swing=null}
        if(S.ph==='roll'){var b=qg.b,sp=Math.hypot(b.vx,b.vy,b.vz),n=Math.min(40,Math.max(1,Math.ceil(sp*dt/.04))),h=dt/n,res=null,ev=S.ev={};S.rollT+=dt;
          for(var s=0;s<n&&!res;s++)res=stepBall(H,b,h,t-dt+s*h,ev);
          if(ev.wall&&ev.wall>.6)snd('wall');if(ev.bump){snd('bump');C.shake(2)}if(ev.land&&ev.land>1.2)snd('land');if(ev.lip)C.pop('Ça a tourné autour !','#f1ece2','34px');
          if(res==='cup'){var cw=toW(H,H.cup[0],H.cup[1]);b.x=H.cup[0];b.z=H.cup[1];b.y=groundL(H,b.x,b.z).y-.05;sunk(S,C)}
          else if(res==='water'){splash(S,ballW(H,b));snd('splash');penalty(S,C,'PLOUF ! +1 coup')}
          else if(res==='out'){snd('land');penalty(S,C,'HORS LIMITES ! +1 coup','#ff8a6b')}
          else if(stopped(H,b)||S.rollT>20){S.stopT+=dt;if(S.stopT>.35||S.rollT>20){b.vx=b.vy=b.vz=0;S.ph='wait';S.waitT=.55;S.after='turn'}}else S.stopT=0}
        if(S.ph==='wait'){S.waitT-=dt;if(S.waitT<=0){S.ph='aim';nextTurn(S,C)}}
        /* persos */
        P.gs.forEach(function(q2,k){var pl=q2.pl;M3.anim(pl.p,dt,{});if(q2.done)return;if(k===P.cur){var swz=S.swing?(S.swing.t<.16?S.swing.back*.9*(1-S.swing.t/.16)-(S.swing.t/.16)*.05:-.05-Math.min(1,(S.swing.t-.16)/.25)*.6):S.charge?S.g*.9:0;golfPose(pl,swz);pl.sw=swz}else golfPose(pl,0)});
        if(S.ph==='aim'&&!S.swing)place(S);
        /* balles */
        P.gs.forEach(function(q2){var w=ballW(H,q2.b);q2.m.position.copy(w);if(q2.k===P.cur&&S.ph==='roll'){var dv=Math.hypot(q2.b.vx,q2.b.vz);q2.m.rotation.x-=q2.b.vz*dt/BR;q2.m.rotation.z+=q2.b.vx*dt/BR;trail(q2.m,true,w)}else trail(q2.m,false)});
        /* caméra */
        var bw=ballW(H,qg.b).clone();
        if(S.ph==='aim'||(S.ph==='wait'&&S.after!=='turn')){var fa=fwd(S.ayaw,S.apitch),piv2=bw.clone().add(_s.set(0,.3,0));
          if(S.top){var cwp=toW(H,H.cup[0],H.cup[1]),mid=new T.Vector3((bw.x+cwp[0])/2,0,(bw.z+cwp[1])/2),dd=Math.hypot(bw.x-cwp[0],bw.z-cwp[1]),ht=Math.max(9,dd*1.05+4);camTo(S,mid.clone().add(_s.set(Math.sin(S.ayaw)*ht*.18,ht,Math.cos(S.ayaw)*ht*.18)),mid,dt,8)}
          else{var wa=piv2.clone().addScaledVector(fa,-S.adist),gyc=groundL(H,toL(H,wa.x,wa.z)[0],toL(H,wa.x,wa.z)[1]).y;if(wa.y<gyc+.25)wa.y=gyc+.25;camTo(S,wa,piv2.clone().addScaledVector(fa,6),dt,S.camSnap>0?5:14);S.camSnap=Math.max(0,(S.camSnap||0)-dt)}
          if(S.ph==='aim'&&!S.swing)preview(S);else{S.pv.visible=false;S.pvMk.visible=false}}
        else{S.pv.visible=false;S.pvMk.visible=false;var air=qg.b.air?1:0;
          if(S.sideCam){var wantS=bw.clone().addScaledVector(S.sside,5.2).addScaledVector(S.sdir,-1.4).add(_s.set(0,1.7+air*.9,0));camTo(S,wantS,bw,dt,3.2)}
          else{var vd=new T.Vector3(qg.b.vx*H.ca+qg.b.vz*H.sa,0,-qg.b.vx*H.sa+qg.b.vz*H.ca);if(vd.lengthSq()>.04)S.lastVd=vd.normalize();var bk=(S.lastVd||S.sdir).clone();camTo(S,bw.clone().addScaledVector(bk,-4).add(_s.set(0,2,0)),bw,dt,4)}}}
      /* promeneurs, salon, particules */
      npcStep(S,dt,cam);if(S.room)remoteStep(S,dt);
      S.parts=S.parts.filter(function(o){o.t-=dt;o.v.y-=9.8*dt;o.m.position.addScaledVector(o.v,dt);if(o.t<=0){S.scene.remove(o.m);return false}return true});
      M3.follow(S,cam.position.x,cam.position.z);S.camPos=S.play?ballW(S.play.H,golfer(S).b).clone():null;
      /* interface */
      var pr='',lbH='';S.near=-1;S.nearShop=false;
      if(S.ph==='walk'&&!S.paused){for(var hi=0;hi<HOLES.length;hi++){var Hh=HOLES[hi];if(Math.hypot(g.x-Hh.tw.x,g.z-Hh.tw.z)<2.6){S.near=hi;break}}S.nearShop=Math.hypot(g.x-SH.x,g.z-(SH.z+4.6))<3.4;
        if(S.near>=0){var Hn=HOLES[S.near];pr='<b>E</b> : jouer le trou '+(S.near+1)+' · '+Hn.n+' (par '+Hn.par+')'+(S.best[S.near]?' · record <b>'+S.best[S.near]+'</b>':'')+(S.card[S.near]!=null?' · déjà joué : '+S.card[S.near]:'')}
        else if(S.nearShop)pr='<b>E</b> : ouvrir la boutique de clubs · '+coins().toLocaleString('fr-FR')+' zgegcoins'}
      else if(S.ph==='aim'&&!S.swing&&!S.paused){var cq=curClubOf(S,golfer(S));pr=DESK?'Souris : viser · <b>clic maintenu</b> (ou Espace) : puissance, relâche pour tirer'+(cq.lf>0?' · <b>Z</b>/<b>S</b> : lever la balle':'')+' · molette : zoom · <b>V</b> : vue du dessus · <b>X</b> : quitter':'Glisse : viser · <b>appui long</b> : puissance, relâche pour tirer · ▲▼ : lever la balle';
        var Hc=S.play.H,bq=golfer(S).b;lbH=cq.n+'<br>Coup levé : <b>'+Math.round(S.loft/(cq.lf||1)*100)+' %</b><br>Drapeau : <b>'+Math.hypot(bq.x-Hc.cup[0],bq.z-Hc.cup[1]).toFixed(1)+' m</b>'}
      if(u){if(S.ph==='roll'||S.paused)pr='';if(u.prH!==pr){u.prH=pr;u.pr.innerHTML=pr;u.pr.style.display=pr?'':'none'}if(u.lbH!==lbH){u.lbH=lbH;u.lb.innerHTML=lbH;u.lb.style.display=lbH?'':'none'}
        var gon=S.ph==='aim'&&(S.charge||!!S.swing);u.gg.style.display=gon?'':'none';if(gon){var gv=S.swing?S.swing.pw:S.g;u.gi.style.height=(gv*100)+'%';u.gi.style.background=gv>.85?'#e2361b':gv>.55?'#f3c623':'#3fbf6a'}
        if(S.msg){S.msg.t-=dt;if(S.msg.t<=0)S.msg=null}var mh=S.msg?S.msg.h:'';if(u.msH!==mh){u.msH=mh;u.ms.innerHTML=mh;u.ms.style.display=mh?'':'none'}
        S.mapT=(S.mapT||0)-dt;if(S.mapT<=0){S.mapT=.06;drawMap(S)}}
      /* en salon : position, balle, score */
      if(S.room){S.pt=(S.pt||0)-dt;if(S.pt<=0){S.pt=.1;var mine=S.play?S.play.gs[0]:null,bwp=mine&&!mine.done?ballW(S.play.H,mine.b):null;
          try{net.relay({t:'gf-p',x:+g.x.toFixed(2),y:+g.y.toFixed(2),z:+g.z.toFixed(2),r:+p.g.rotation.y.toFixed(2),sw:S.play?+(me.sw||0).toFixed(2):null,c:S.clubId,b:bwp?[+bwp.x.toFixed(2),+bwp.y.toFixed(3),+bwp.z.toFixed(2)]:0,h:S.play?S.play.h:-1})}catch(e){}}
        S.st2=(S.st2||0)-dt;if(S.st2<=0){S.st2=.5;S.score=S.card.reduce(function(a,v){return a+(v||0)},0);PP.mini.room.send(S,RD,false)}}},
    key:function(S,k,down,C,e){
      if(k==='Space'&&S.ph==='aim'&&!S.paused){if(down&&!S.charge&&!S.swing){S.charge=true;S.g=0;S.gd=1}else if(!down&&S.charge){if(S.g>.02)shoot(S,C);else S.charge=false}return}
      if(!down)return;
      if(S.ph==='walk'&&!S.paused){
        if(k==='Space'&&S.me.y===0){S.me.vy=6.3;S.me.y=.001;S.me.p.st.jump=1}
        if(k==='KeyE'){if(S.near>=0)startHole(S,C,S.near);else if(S.nearShop)openShop(S,C)}
        if(k==='KeyB')openShop(S,C);
        if(k==='KeyN'){var ni=nextHoleIdx(S,S.lastGo);if(ni>=0)goTo(S,ni)}
        if(k==='KeyX'&&!S.room)endRound(S,C)}
      else if(S.ph==='aim'&&!S.paused){if(k==='KeyX')quitHole(S,C);if(k==='KeyV'){S.top=!S.top}}
      if(k==='KeyC'){S.sideCam=!S.sideCam;PP.text('gf-cam',S.sideCam?'1':'0');C.pop(S.sideCam?'Caméra de côté : oui':'Caméra de côté : non','#f1ece2','34px')}},
    mouse:function(S,t,x,y,C,e){if(S.paused)return;var lk=document.pointerLockElement===C.cv;
      if(!lk&&!DESK){if(t==='down'){S.tch={x:x,y:y,t0:performance.now(),mv:0}}
        else if(t==='move'&&S.tch){var dx=x-S.tch.x,dy=y-S.tch.y;S.tch.mv+=Math.abs(dx)+Math.abs(dy);S.tch.x=x;S.tch.y=y;if(S.ph==='walk'){S.yaw-=dx*.006;S.pitch=K.clamp(S.pitch-dy*.004,-.9,.5)}else if(!S.charge){S.ayaw-=dx*.005;S.apitch=K.clamp(S.apitch-dy*.004,-1.35,.15)}}
        else if(t==='up'&&S.tch){if(S.charge){if(S.g>.02)shoot(S,C);else S.charge=false}S.tch=null}return}
      if(!lk)return;if(e&&e.button===2&&t==='down'&&S.charge){S.charge=false;S.g=0;return}if(e&&e.button!=null&&e.button!==0&&t==='down')return;
      if(S.ph!=='aim'||S.swing)return;
      if(t==='down'&&!S.charge){S.charge=true;S.g=0;S.gd=1}if(t==='up'&&S.charge){if(S.g>.02)shoot(S,C);else S.charge=false}},
    close:function(S,C){A.cur=null;uiHide();shopClose();try{C.cam.far=400;C.cam.updateProjectionMatrix()}catch(e){}}});
  /* caméra qui glisse vers sa place et regarde un point */
  function camTo(S,pos,look,dt,rate){var C=S.C,cam=C.cam,k=1-Math.exp(-dt*rate);if(!S.camD){S.camD=pos.clone();S.lookD=look.clone()}else{S.camD.lerp(pos,k);S.lookD.lerp(look,Math.min(1,k*1.4))}cam.position.copy(S.camD);cam.lookAt(S.lookD)}
  function splash(S,p){for(var i=0;i<14;i++){var m=new T.Mesh(S.pGeo,S.pMat);m.position.copy(p);S.scene.add(m);S.parts.push({m:m,t:.8,v:new T.Vector3(K.rnd(-1.2,1.2),K.rnd(2,4),K.rnd(-1.2,1.2))})}}
  function openShop(S,C){S.paused=true;S.charge=false;try{C.unlock&&C.unlock()}catch(e){}C.keys={};shopOpen(function(){S.paused=false;S.clubId=clubEq();setClub(S.me,S.clubId);var tr=S.balls[0]&&S.balls[0].userData.tr;if(tr)tr.material.color.setHex(curClub(S).tr)})}
  /* touches courantes : le jeu en cours, pour les outils de test */
  A.fn={holes:HOLES,stepBall:stepBall,groundL:groundL,launchV:launchV,clubs:CLUBS,startHole:startHole,goTo:goTo,toW:toW};
  document.addEventListener('mousemove',function(e){var S=A.cur;if(!S||!S.C||!S.C.running||S.over||S.paused||PP.cur()!=='golf'||document.pointerLockElement!==S.C.cv)return;
    if(S.ph==='walk'){S.yaw-=e.movementX*.0024;S.pitch=K.clamp(S.pitch-e.movementY*.0024,-.9,.5)}else{var k=S.charge?.0009:.0022;S.ayaw-=e.movementX*k;S.apitch=K.clamp(S.apitch-e.movementY*.002,-1.35,.15)}});
  document.addEventListener('wheel',function(e){var S=A.cur;if(!S||!S.C||PP.cur()!=='golf'||!S.C.running||(e.target!==S.C.cv&&document.pointerLockElement!==S.C.cv))return;e.preventDefault();var f=e.deltaY>0?1.12:1/1.12;if(S.ph==='walk')S.wdist=K.clamp(S.wdist*f,2.2,12);else S.adist=K.clamp(S.adist*f,1.6,16)},{passive:false});
})();

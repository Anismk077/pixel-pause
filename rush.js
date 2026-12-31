/* Pixel Pause — Néon Rush 3D : course sans fin en 3e personne (three.js), solo ou en salon.
   v8 (24/12/2026) : tout refait en style anime. Décor en aplats avec trait noir et trois quartiers (crépuscule, nuit, cerisiers),
   vraie foulée, double saut en salto, vrille, plongeon et roulade, course sur les murs et sur les toits des trains, Éclair (Maj).
   Le parcours est tiré d'une graine : dans un salon tout le monde court la même course, on voit les autres courir à côté de soi,
   et une fois tombé on suit en direct ceux qui courent encore (leur course est redessinée ici, aucune image n'est envoyée). */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var $=PP.$,sfx=PP.sfx,net=PP.net,mp=PP.mp,T=window.THREE,cv=$('rn-cv'),stage=cv.parentNode;
  var LX=[-2.2,0,2.2],PI=Math.PI,ROOF=2.6,VIEW=112;
  var running=false,raf=0,last=0,ready=false,others={},me=null,watch=null,seed=1,ending=0,clock=0;
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  $('rn-best').textContent=PP.store('rn-best');
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,k){return a+(b-a)*k}
  function damp(dt,k){return 1-Math.exp(-dt*k)}
  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function hash(n){n=Math.imul(n+0x51ab,0x9E3779B1);n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return ((n^n>>>15)>>>0)/4294967296}

  /* ================= Le parcours (même graine = même course) ================= */
  function speedAt(s){return Math.min(33,Math.sqrt(196+.7*s))+clamp((s-1300)/400,0,9)}
  function Course(sd){this.r=rng(sd);this.items=[];this.s=48;this.open=[0,1,2];this.must=-1}
  Course.prototype.upTo=function(m){while(this.s<m)this.row()};
  Course.prototype.add=function(t,l,s,len,o){var it={t:t,l:l,s:s,e:s+len,x:LX[l]};if(o)for(var k in o)it[k]=o[k];this.items.push(it);return it};
  Course.prototype.coins=function(l,s,n,o){o=o||{};for(var i=0;i<n;i++){var k=n>1?i/(n-1):.5;this.add('coin',l,s+i*1.7,0,{x:o.x!=null?o.x:LX[l],cy:o.arc?1+Math.sin(k*PI)*1.35:(o.y||.95)})}};
  Course.prototype.row=function(){
    var R=this.r,s=this.s,v=speedAt(s),gap=Math.max(14,v*.68),q=R(),i,l,self=this;
    function pick(a){return a[Math.floor(R()*a.length)]}
    if(s>110&&q<.14&&this.must<0){ /* rame de train avec une rampe : on peut courir sur le toit */
      var L=pick([0,1,2]),rest=[0,1,2].filter(function(k){return k!==L}),n=R()<.5?2:3,O=pick(rest);
      this.add('ramp',L,s,4);for(i=0;i<n;i++)this.add('train',L,s+4+i*8,8,{cont:i>0});
      this.coins(L,s+6,Math.floor(n*8/1.7)-2,{y:ROOF+.95});
      if(R()<.6)this.add('train',O,s+8,8);else this.add(R()<.5?'low':'high',O,s+12,.4);
      this.open=[0,1,2].filter(function(k){return k!==O});this.s=s+4+n*8+gap+6;return}
    if(s>170&&q<.25&&this.must<0){ /* grand panneau : on peut courir dessus en appuyant vers l'extérieur */
      var e=R()<.5?0:2,sd=e?1:-1;this.add('wall',e,s,26,{x:sd*3.8});this.coins(e,s+5,11,{x:sd*2.5,y:2.15});
      this.add('low',e,s+12,.4);this.add('low',e,s+21,.4);R();this.add(R()<.5?'high':'low',pick([1,2-e]),s+15,.4);
      this.open=[e,1];this.must=e;this.s=s+26+gap;return}
    if(s>260&&q<.4&&this.must<0){ /* trois couloirs occupés : il faut sauter ou glisser */
      var low=-1;for(l=0;l<3;l++){var lo=R()<.55;this.add(lo?'low':'high',l,s,.4);if(lo)low=l}
      if(low>=0)this.coins(low,s-3.2,5,{arc:1});this.open=[0,1,2];this.s=s+gap;return}
    var used,ok,tries=0;
    do{var sh=[0,1,2];for(i=2;i>0;i--){var j=Math.floor(R()*(i+1)),t=sh[i];sh[i]=sh[j];sh[j]=t}used=sh.slice(0,R()<.42?2:1);
      ok=used.indexOf(this.must)<0&&[0,1,2].some(function(k){return used.indexOf(k)<0&&self.open.some(function(p){return Math.abs(p-k)<=1})})}while(!ok&&++tries<20);
    if(!ok)used=[0,1,2].filter(function(k){return k!==self.must&&k!==self.open[0]}).slice(0,1);
    var arc=-1;used.forEach(function(k){var r=R(),ty=r<.4?'low':r<.74?'high':'truck';self.add(ty,k,s,ty==='truck'?5:.4,{v:R()<.5?0:1});if(ty==='low')arc=k});
    this.open=[0,1,2].filter(function(k){return used.indexOf(k)<0});this.must=-1;
    var c=R();if(c<.25&&arc>=0)this.coins(arc,s-3.2,5,{arc:1});else if(c<.8)this.coins(pick(this.open),s-1,4+Math.floor(R()*3));
    this.s=s+gap;
  };

  /* ================= Matériaux : aplats façon anime, sol qui s'incurve, trait noir ================= */
  function v3(h){return new T.Vector3((h>>16&255)/255,(h>>8&255)/255,(h&255)/255)}
  var U=null,ATL=null,MAT={},GEO={};
  var BEND='vec4 mv=viewMatrix*wp;float bd=max(0.,-mv.z-7.);mv.x+=uBend.x*bd*bd;mv.y+=uBend.y*bd*bd;gl_Position=projectionMatrix*mv;';
  var INST='vec4 lp=vec4(P,1.);\n#ifdef USE_INSTANCING\nlp=instanceMatrix*lp;\n#endif\nvec4 wp=modelMatrix*lp;';
  function worldMat(o){o=o||{};
    return new T.ShaderMaterial({side:o.side||T.FrontSide,transparent:!!o.op,depthWrite:!o.op,uniforms:Object.assign({map:{value:o.map||ATL},uOff:{value:0},uOp:{value:o.op||1},uFlat:{value:o.flat||0}},U),
      vertexShader:'attribute vec3 col;attribute vec3 glw;uniform vec2 uBend;uniform float uOff;varying vec3 vN,vC,vG;varying vec2 vU;varying float vD;void main(){vec3 P=position;'+INST+
        '\nvec3 n=normal;\n#ifdef USE_INSTANCING\nn=mat3(instanceMatrix)*n;\n#endif\nvN=normalize(mat3(modelMatrix)*n);vC=col;\n#ifdef USE_INSTANCING_COLOR\nvC*=instanceColor;\n#endif\nvG=glw;vU=uv+vec2(0.,uOff);'+BEND+'vD=-mv.z;}',
      fragmentShader:'uniform sampler2D map;uniform vec3 uLight,uShade,uFog,uSun;uniform float uGlow,uOp,uFlat,uNear,uFar;varying vec3 vN,vC,vG;varying vec2 vU;varying float vD;void main(){vec3 t=texture2D(map,vU).rgb;float l=dot(normalize(vN),uSun);float k=smoothstep(.10,.14,l)*.72+smoothstep(.62,.66,l)*.28;'+
        'vec3 c=t*vC*mix(mix(uShade,uLight,k),vec3(1.),uFlat)+t*vG*uGlow;c=mix(c,uFog,smoothstep(uNear,uFar,vD));gl_FragColor=vec4(c,uOp);}'})}
  function lineMat(){return new T.ShaderMaterial({side:T.BackSide,uniforms:U,
    vertexShader:'attribute vec3 out3;uniform vec2 uBend;varying float vD;void main(){vec3 P=position;'+INST+'float w=clamp(-(viewMatrix*wp).z,2.,40.)*.0042+.012;P+=out3*w;lp=vec4(P,1.);\n#ifdef USE_INSTANCING\nlp=instanceMatrix*lp;\n#endif\nwp=modelMatrix*lp;'+BEND+'vD=-mv.z;}',
    fragmentShader:'uniform vec3 uFog;uniform float uNear,uFar;varying float vD;void main(){gl_FragColor=vec4(mix(vec3(.07,.05,.11),uFog,smoothstep(uNear*.6,uFar*.9,vD)),1.);}'})}

  /* assemble des formes en une seule géométrie (couleur par sommet) : très peu d'appels de dessin */
  var M4,QU,EU,V1,V2;
  function part(g,c,p,o){o=o||{};return {g:g,c:c,p:p||[0,0,0],r:o.r,s:o.s,glow:o.glow,k:o.k==null?1:o.k,tile:o.tile,no:o.no}}
  function box(w,h,d,c,x,y,z,o){return part(new T.BoxGeometry(w,h,d),c,[x,y,z],o)}
  function pan(w,h,c,x,y,z,ry,o){o=o||{};o.no=1;o.r=o.r||[0,ry||0,0];return part(new T.PlaneGeometry(w,h),c,[x,y,z],o)}
  function bake(list){
    var A={position:[],normal:[],col:[],glw:[],uv:[]},O={position:[],out3:[]};
    list.forEach(function(p){
      var g=p.g.index?p.g.toNonIndexed():p.g.clone();
      M4.compose(V1.set(p.p[0],p.p[1],p.p[2]),QU.setFromEuler(EU.set.apply(EU,p.r||[0,0,0])),V2.set.apply(V2,p.s||[1,1,1]));g.applyMatrix4(M4);
      var P=g.attributes.position,N=g.attributes.normal,UV=g.attributes.uv,c=v3(p.c),gl=p.glow==null?null:v3(p.glow),i,sum={},keys=[];
      for(i=0;i<P.count;i++){A.position.push(P.getX(i),P.getY(i),P.getZ(i));A.normal.push(N.getX(i),N.getY(i),N.getZ(i));A.col.push(c.x,c.y,c.z);
        if(gl)A.glw.push(gl.x*p.k,gl.y*p.k,gl.z*p.k);else A.glw.push(0,0,0);
        if(p.tile!=null&&UV){var tx=p.tile%4,ty=p.tile>>2;A.uv.push((tx+.01+UV.getX(i)*.98)/4,1-(ty+1-(.01+UV.getY(i)*.98))/4)}else A.uv.push(.01,.99);
        if(!p.no){var k=Math.round(P.getX(i)*200)+','+Math.round(P.getY(i)*200)+','+Math.round(P.getZ(i)*200),nk=Math.round(N.getX(i)*9)+','+Math.round(N.getY(i)*9)+','+Math.round(N.getZ(i)*9),e=sum[k]||(sum[k]={v:new T.Vector3(),n:{}});if(!e.n[nk]){e.n[nk]=1;e.v.x+=N.getX(i);e.v.y+=N.getY(i);e.v.z+=N.getZ(i)}keys.push(e)}}
      if(!p.no)for(i=0;i<P.count;i++){var q=keys[i].v,L=q.length()||1;O.position.push(P.getX(i),P.getY(i),P.getZ(i));O.out3.push(q.x/L,q.y/L,q.z/L)}});
    function mk(o){var g=new T.BufferGeometry();Object.keys(o).forEach(function(k){g.setAttribute(k,new T.Float32BufferAttribute(o[k],k==='uv'?2:3))});return g}
    var g=mk(A);g.userData.line=mk(O);return g}
  function solid(g){var m=new T.Mesh(g,MAT.world),l=new T.Mesh(g.userData.line,MAT.line);m.frustumCulled=l.frustumCulled=false;m.add(l);m.userData.l=l;return m}
  function setGeo(m,g){if(m.geometry===g)return;m.geometry=g;m.userData.l.geometry=g.userData.line}

  function canvas(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.anisotropy=4;return t}
  /* planche d'enseignes : 4 × 4 cases, la première est blanche (couleur unie) */
  function atlas(){return canvas(1024,1024,function(g){
    g.fillStyle='#fff';g.fillRect(0,0,1024,1024);
    function cell(i,f){g.save();g.beginPath();g.rect(i%4*256,(i>>2)*256,256,256);g.clip();g.translate(i%4*256,(i>>2)*256);f();g.restore()}
    var JP='"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Noto Sans CJK JP",Meiryo,sans-serif';
    function vert(i,bg,fg,txt){cell(i,function(){g.fillStyle=bg;g.fillRect(0,0,256,256);g.strokeStyle=fg;g.lineWidth=12;g.strokeRect(14,10,228,236);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';var n=txt.length,h=220/n;g.save();g.translate(128,18);g.scale(256/h*.62,1);g.font='900 '+(h*.92)+'px '+JP;for(var k=0;k<n;k++)g.fillText(txt[k],0,h*(k+.5));g.restore()})}
    function hor(i,bg,fg,txt,font){cell(i,function(){g.fillStyle=bg;g.fillRect(0,0,256,256);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.save();g.translate(128,134);g.scale(1,2.1);g.font=font||'400 84px Anton, Impact, sans-serif';var w=g.measureText(txt).width;if(w>220)g.scale(220/w,1);g.fillText(txt,0,0);g.restore();g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(10,14,236,228)})}
    cell(1,function(){ /* fenêtre */g.fillStyle='#5a5a78';g.fillRect(0,0,256,256);g.fillStyle='#fff';g.fillRect(18,18,220,220);g.fillStyle='#c9d2ea';g.beginPath();g.moveTo(18,238);g.lineTo(18,150);g.lineTo(150,18);g.lineTo(214,18);g.lineTo(18,214);g.fill();g.fillStyle='#5a5a78';g.fillRect(122,18,12,220);g.fillRect(18,150,220,10)});
    vert(2,'#e2361b','#fff4d8','ラーメン');vert(3,'#1c1440','#57e6ff','ネオン');vert(4,'#fff4d8','#d1283f','カラオケ');vert(5,'#ff4fa3','#ffffff','走れ！');
    hor(6,'#171233','#ff5fc0','PIXEL PAUSE');hor(7,'#f3c623','#171233','NÉON RUSH');hor(8,'#0f7f8c','#eafff4','24H');
    cell(9,function(){ /* store rayé */for(var x=0;x<8;x++){g.fillStyle=x%2?'#fff6e6':'#e2361b';g.fillRect(x*32,0,32,256)}g.fillStyle='rgba(20,10,40,.16)';g.fillRect(0,200,256,56)});
    cell(10,function(){ /* rayures de chantier */g.fillStyle='#ffd21f';g.fillRect(0,0,256,256);g.fillStyle='#1b1428';for(var x=-256;x<512;x+=96){g.beginPath();g.moveTo(x,256);g.lineTo(x+48,256);g.lineTo(x+178,0);g.lineTo(x+130,0);g.fill()}});
    cell(11,function(){ /* rideau noren */g.fillStyle='#2b3fb0';g.fillRect(0,0,256,256);g.fillStyle='#1b2668';[84,170].forEach(function(x){g.fillRect(x,70,4,186)});g.fillStyle='#fff';g.font='900 74px '+JP;g.textAlign='center';g.textBaseline='middle';['滑','れ','！'].forEach(function(t,i){g.fillText(t,42+i*86,140)})});
    cell(12,function(){ /* flèches du mur à courir */g.fillStyle='#231a55';g.fillRect(0,0,256,256);for(var i=0;i<2;i++){g.fillStyle=i?'#ff5fc0':'#57e6ff';g.beginPath();var x=18+i*122;g.moveTo(x,30);g.lineTo(x+52,30);g.lineTo(x+108,128);g.lineTo(x+52,226);g.lineTo(x,226);g.lineTo(x+56,128);g.fill()}});
    cell(13,function(){ /* flèches de la rampe */g.fillStyle='#ffd21f';g.fillRect(0,0,256,256);g.fillStyle='#e2361b';for(var i=0;i<3;i++){var y=20+i*80;g.beginPath();g.moveTo(40,y+62);g.lineTo(128,y);g.lineTo(216,y+62);g.lineTo(216,y+30+62-28);g.lineTo(128,y+32);g.lineTo(40,y+62+2);g.fill();g.fillRect(0,0,0,0)}});
    cell(14,function(){ /* flanc de train */g.fillStyle='#eef1fb';g.fillRect(0,0,256,256);g.fillStyle='#2fb8c9';g.fillRect(0,150,256,34);g.fillStyle='#ff5fa8';g.fillRect(0,190,256,12);g.fillStyle='#26234a';for(var i=0;i<3;i++)g.fillRect(12+i*84,40,64,76);g.fillStyle='#8fa6e0';for(i=0;i<3;i++){g.beginPath();g.moveTo(16+i*84,112);g.lineTo(52+i*84,44);g.lineTo(68+i*84,44);g.lineTo(32+i*84,112);g.fill()}});
    cell(15,function(){ /* arrière de train */g.fillStyle='#eef1fb';g.fillRect(0,0,256,256);g.fillStyle='#26234a';g.fillRect(26,34,204,92);g.fillStyle='#8fa6e0';g.beginPath();g.moveTo(50,126);g.lineTo(120,34);g.lineTo(168,34);g.lineTo(98,126);g.fill();g.fillStyle='#e2361b';g.fillRect(0,142,256,26);g.fillStyle='#ff2a4a';[38,186].forEach(function(x){g.fillRect(x,186,34,26)});g.fillStyle='#ffd21f';g.fillRect(0,232,256,24)});
  })}
  function roadTex(){var t=canvas(1024,512,function(g,w,h){var u=w/14;
    g.fillStyle='#cfc6d6';g.fillRect(0,0,w,h);g.strokeStyle='#a99fb8';g.lineWidth=4;for(var y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(var x=0;x<w;x+=u*1.1){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
    g.fillStyle='#6b6486';g.fillRect(3.3*u,0,7.4*u,h);g.fillStyle='#625b7c';for(var i=0;i<3;i++)g.fillRect((3.3+.35+i*2.4)*u,0,1.6*u,h);
    g.fillStyle='rgba(40,28,70,.22)';[[4.2,60,60,8],[6.6,300,90,6],[9.1,410,50,10],[8,120,70,7]].forEach(function(c){g.fillRect(c[0]*u,c[1],c[2],c[3])});
    g.fillStyle='#fff';[5.9,8.1].forEach(function(p){g.fillRect(p*u-6,40,12,190);g.fillRect(p*u-6,296,12,190)});
    g.fillStyle='#ffd21f';g.fillRect(3.42*u,0,9,h);g.fillRect(10.5*u,0,9,h);g.fillStyle='#f4eef8';g.fillRect(3.12*u,0,.18*u,h);g.fillRect(10.7*u,0,.18*u,h);g.fillStyle='#38304f';g.fillRect(3.29*u,0,5,h);g.fillRect(10.69*u,0,5,h)});
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}

  /* ================= Décor : immeubles, objets de rue, obstacles ================= */
  var ROW=[],NB=8,NP=5;
  function windows(L,w,h,len,col,rows,r,y0){var fh=(h-y0-.6)/rows,gw=[0xffd76a,0xffb347,0x7fe9ff,0xff7ac8];
    for(var f=0;f<rows;f++){var y=y0+fh*(f+.5);for(var i=0;i<4;i++){var on=r()<.62;L.push(pan(1.5,Math.min(1.7,fh*.62),col,.03,y,(i-1.5)*(len/4),PI/2,{tile:1,glow:on?gw[Math.floor(r()*4)]:0,k:.85}))}
      [1,-1].forEach(function(s){for(var j=0;j<2;j++){var on2=r()<.6;L.push(pan(1.4,Math.min(1.7,fh*.62),col,-w*(.28+.44*j),y,s*(len/2+.03),s>0?0:PI,{tile:1,glow:on2?gw[Math.floor(r()*4)]:0,k:.85}))}})}}
  function sign(L,tile,w,h,x,y,z){L.push(box(.22,h+.2,w+.2,0x241b45,x,y,z));L.push(pan(w,h,0xffffff,x+.13,y,z,PI/2,{tile:tile,glow:0xffffff,k:.6}))}
  function blade(L,tile,w,h,x,y,z){L.push(box(w+.16,h+.16,.24,0x241b45,x,y,z));[1,-1].forEach(function(s){L.push(pan(w,h,0xffffff,x,y,z+s*.14,s>0?0:PI,{tile:tile,glow:0xffffff,k:.7}))})}
  function roof(L,w,d,h,x,y,z,c){L.push(part(new T.ConeGeometry(.72,1,4),c,[x,y+h/2,z],{r:[0,PI/4,0],s:[w,h,d]}));L.push(box(w*1.04,.16,d*1.04,c,x,y+.02,z))}
  function buildings(){
    var r=rng(77),L,i,G=[];
    /* 0 et 1 : immeubles à balcons avec enseigne */
    [[0xf2a98a,0xd9775f,2,13],[0x9fb4ee,0x6f86cf,3,17]].forEach(function(c){L=[];var w=7,h=c[3],n=10.6;L.push(box(w,h,n,c[0],-w/2,h/2,0),box(w+.3,.4,n+.3,c[1],-w/2,h,0),box(1.6,1.5,2,c[1],-w*.6,h+.9,-2));
      L.push(part(new T.CylinderGeometry(.9,.9,1.5,10),0xdfe4f5,[-w*.35,h+1.5,2.5]),part(new T.ConeGeometry(1,.5,10),c[1],[-w*.35,h+2.5,2.5]));
      var rows=Math.round((h-3.4)/2.5);windows(L,w,h,n,0xe4f0ff,rows,r,3.4);var fh=(h-4)/rows;for(i=0;i<rows;i++)L.push(box(.8,.14,n*.92,c[1],.4,3.5+fh*i,0),box(.08,.55,n*.92,0xfaf6ff,.78,3.8+fh*i,0));
      L.push(box(.1,2.5,n*.86,0x2c2350,.02,1.3,0),box(1.1,.5,n*.86,0xffffff,.5,2.9,0,{r:[0,0,-.35],tile:9}));blade(L,c[2],1.2,4.6,1.1,6.6,n/2-.7);G.push(bake(L))});
    /* 2 : tour de verre */
    L=[];L.push(box(8,27,10.4,0x6fd0dc,-4,13.5,0),box(8.3,.6,10.7,0x2b6f92,-4,27,0),box(.24,27,.5,0xe9fbff,.05,13.5,-3),box(.24,27,.5,0xe9fbff,.05,13.5,3),box(.2,4,.2,0xe2361b,-4,29,0));windows(L,8,27,10.4,0xd6f7ff,9,r,3);L.push(box(.3,2.7,8,0x2c2350,.05,1.4,0));sign(L,6,7,1.7,.35,4,0);G.push(bake(L));
    /* 3 : supérette avec panneau sur le toit */
    L=[];L.push(box(7,4.6,10.4,0xfbf4ea,-3.5,2.3,0),box(7.3,.9,10.7,0x17a398,-3.5,4.4,0),box(.12,2.6,9.4,0xbff3ff,.03,1.7,0,{glow:0xfff2c0,k:.8}));for(i=0;i<5;i++)L.push(box(.16,2.6,.14,0x3a315f,.08,1.7,-4.4+i*2.2));sign(L,8,3,1.1,.4,4.4,0);
    [-3,3].forEach(function(z){L.push(box(.2,3,.2,0x3a315f,-1.4,6.2,z))});sign(L,7,8.4,3.1,-1.3,8.4,0);[1,-1].forEach(function(s){L.push(pan(5,2.4,0xffffff,-3.6,3,s*5.23,s>0?0:PI,{tile:5,glow:0xffffff,k:.4}))});G.push(bake(L));
    /* 4 : immeuble étroit couvert d'enseignes */
    L=[];L.push(box(6,20,9.8,0x5a4a94,-3,10,0),box(6.3,.5,10.1,0xff5fa8,-3,20,0,{glow:0xff5fa8,k:.6}));windows(L,6,20,9.8,0xcfd6ff,7,r,3.2);L.push(box(1.1,.5,8.6,0xffffff,.5,2.9,0,{r:[0,0,-.35],tile:9}),box(.1,2.4,8.6,0xffe9b0,.03,1.2,0,{glow:0xffc860,k:.7}));
    blade(L,3,1.5,5.4,1.2,12,3.6);blade(L,4,1.3,4.2,1,7,-3.6);blade(L,2,1.3,4.4,1.1,7,3.4);sign(L,6,5,1.3,.3,16.6,0);G.push(bake(L));
    /* 5 : maison traditionnelle, 6 : pagode, 7 : échoppe basse */
    function wood(L,w,h,d,y){L.push(box(w,h,d,0xfff3df,-3.6,y+h/2,0));[-1,1].forEach(function(s){[-1,0,1].forEach(function(t){L.push(box(.26,h,.26,0xc9382b,-3.6+s*w/2,y+h/2,t*d/2*.96))})});L.push(box(w+.2,.24,d+.2,0xc9382b,-3.6,y+h-.1,0))}
    L=[];wood(L,6.4,3.2,8.6,.3);L.push(box(7.4,.4,9.8,0xb7adc4,-3.6,.15,0));roof(L,9,11.4,2.6,-3.6,3.4,0,0x35508f);for(i=0;i<3;i++)L.push(pan(1.9,2.1,0xfff6d6,-.34,1.7,(i-1)*2.6,PI/2,{tile:1,glow:0xffc860,k:.8}));G.push(bake(L));
    L=[];L.push(box(7,.6,9,0xb7adc4,-3.6,.3,0));for(i=0;i<4;i++){var q=1-i*.17;wood(L,4.6*q,2.5,5.4*q,.6+i*3.5);roof(L,7.6*q,8.6*q,1.5,-3.6,3.1+i*3.5,0,0x2f7d74)}L.push(box(.16,3.4,.16,0xf3c623,-3.6,16.4,0));G.push(bake(L));
    L=[];L.push(box(5,3,9.6,0xb98458,-2.6,1.5,0),box(.1,1.7,8.8,0xffe0a0,0,1.9,0,{glow:0xffb84d,k:.8}),box(1.7,.24,10,0xffffff,.5,3.1,0,{r:[0,0,-.3],tile:9}),box(5.4,.3,10,0x6a3f3a,-2.6,3.1,0),box(.7,1,9,0x8a5a3c,.35,.5,0));for(i=0;i<5;i++)L.push(part(new T.SphereGeometry(.3,10,8),0xff4a3a,[1.15,2.5,-4+i*2],{s:[1,1.25,1],glow:0xff6a30,k:.6}));sign(L,2,2.4,2.4,-.2,4.6,0);G.push(bake(L));
    GEO.b=G;
    /* objets de rue : 0 lampadaire à lanternes, 1 cerisier, 2 distributeurs, 3 poteau électrique, 4 lanterne de pierre et buisson */
    var P=[];L=[box(.16,4.8,.16,0x2f2752,0,2.4,0),box(1.5,.12,.12,0x2f2752,.6,4.7,0)];[.5,1.2].forEach(function(x){L.push(part(new T.SphereGeometry(.3,10,8),0xff5a45,[x,4.2,0],{s:[1,1.3,1],glow:0xff7a30,k:.8}))});P.push(bake(L));
    L=[part(new T.CylinderGeometry(.16,.3,2.6,7),0x6d4256,[0,1.3,0],{r:[0,0,-.08]}),part(new T.CylinderGeometry(.08,.14,1.6,6),0x6d4256,[.5,2.8,.2],{r:[.2,0,-.8]})];[[0,3.9,0,1.5,0xffa9cc],[1.1,3.5,.4,1.05,0xff93bd],[-1,3.4,-.3,1.1,0xff93bd],[.3,4.7,.5,1,0xffc6de],[.2,3.4,-1.2,.95,0xffb5d3],[.3,3.3,1.2,1,0xffb5d3]].forEach(function(b){L.push(part(new T.IcosahedronGeometry(b[3],2),b[4],[b[0],b[1],b[2]],{s:[1,.82,1]}))});P.push(bake(L));
    L=[];[[-.75,0xe2361b],[.35,0x2f7fe0]].forEach(function(c){L.push(box(.8,2,1,c[1],0,1,c[0]),box(.06,.9,.8,0xeafcff,.42,1.35,c[0],{glow:0xcff6ff,k:.9}),box(.06,.25,.6,0x1b1428,.42,.45,c[0]))});P.push(bake(L));
    L=[part(new T.CylinderGeometry(.14,.18,9,8),0x8f86a6,[0,4.5,0]),box(1.9,.14,.14,0x5f5678,.1,8.2,0),box(1.5,.14,.14,0x5f5678,.1,7.4,0),part(new T.CylinderGeometry(.3,.3,.9,10),0xb9b2cc,[.4,6.5,0])];
    for(i=0;i<8;i++){var a=(i+.5)/8,sag=Math.sin(a*PI)*1.1,sl=(Math.sin((i+1)/8*PI)-Math.sin(i/8*PI))*1.1;[-.7,.8].forEach(function(x){L.push(box(.035,.035,4.15,0x1b1428,x,8.25-sag,-a*33,{r:[sl/4.12,0,0],no:1}))})}P.push(bake(L));
    L=[box(.8,.3,.8,0xb7adc4,0,.15,0),box(.3,.9,.3,0xb7adc4,0,.7,0),box(.7,.5,.7,0xfff0c0,0,1.4,0,{glow:0xffb84d,k:.9}),part(new T.ConeGeometry(.75,.5,4),0x8f86a6,[0,1.9,0],{r:[0,PI/4,0]}),part(new T.IcosahedronGeometry(.6,1),0x58b368,[-.1,.4,1.3]),part(new T.IcosahedronGeometry(.45,1),0x7bcf7a,[.1,.3,2]),part(new T.IcosahedronGeometry(.5,1),0x58b368,[0,.3,-1.2])];P.push(bake(L));
    GEO.p=P;
    /* grand torii au-dessus de la route, à chaque changement de quartier */
    L=[];[-1,1].forEach(function(s){L.push(part(new T.CylinderGeometry(.42,.5,9,12),0xd93a2b,[s*4.9,4.5,0]),part(new T.CylinderGeometry(.58,.62,1,12),0x241b45,[s*4.9,.5,0]))});L.push(box(13.4,.7,.9,0xd93a2b,0,9.1,0),box(14.4,.35,1.2,0x241b45,0,9.6,0),box(11,.5,.6,0xd93a2b,0,7.4,0),box(3.4,1.5,.3,0x241b45,0,8.2,.4),pan(3.1,1.2,0xffffff,0,8.2,.56,0,{tile:7,glow:0xffffff,k:.4}));GEO.gate=bake(L);
    /* obstacles (posés de z = 0 vers le fond) */
    var O=GEO.o={};
    O.low=[bake([box(1.9,.42,.24,0xffffff,0,.44,-.2,{tile:10}),box(.14,.66,.4,0x3a315f,-.8,.33,-.2),box(.14,.66,.4,0x3a315f,.8,.33,-.2),part(new T.SphereGeometry(.13,8,6),0xff3b3b,[-.8,.76,-.2],{glow:0xff3b3b}),part(new T.SphereGeometry(.13,8,6),0xff3b3b,[.8,.76,-.2],{glow:0xff3b3b})])];
    O.high=[bake([box(.22,2.75,.24,0xd93a2b,-.92,1.37,-.2),box(.22,2.75,.24,0xd93a2b,.92,1.37,-.2),box(2.5,.24,.36,0x241b45,0,2.8,-.2),box(2.2,.2,.24,0xd93a2b,0,2.45,-.2),box(1.62,.95,.1,0xffffff,0,1.88,-.2,{tile:11})])];
    function truck(c,d,t){return bake([box(1.86,1.75,3.5,c,0,1.38,-1.8),box(1.95,.18,3.6,d,0,2.25,-1.8),pan(1.6,1.3,0xffffff,0,1.4,-.03,0,{tile:t,glow:0xffffff,k:.3}),box(1.7,1.35,1.2,d,0,1.1,-4.3),box(1.9,.3,4.9,0x2c2350,0,.5,-2.5),box(.3,.16,.08,0xff2a4a,-.7,.55,0,{glow:0xff2a4a}),box(.3,.16,.08,0xff2a4a,.7,.55,0,{glow:0xff2a4a})].concat([[-.8,-1],[.8,-1],[-.8,-4],[.8,-4]].map(function(p){return part(new T.CylinderGeometry(.42,.42,.3,12),0x1b1428,[p[0],.42,p[1]],{r:[0,0,PI/2]})})))}
    O.truck=[truck(0xfff3df,0xe2361b,2),truck(0x8fe3d4,0x2b6f92,5)];
    O.train=[bake([box(1.92,2.1,7.9,0xeef1fb,0,1.45,-4),box(1.8,.4,7.8,0x2c2350,0,.3,-4),box(1.98,.14,8,0x2fb8c9,0,2.53,-4),pan(1.86,2,0xffffff,0,1.45,.0,0,{tile:15,glow:0xffffff,k:.15}),pan(7.8,2,0xffffff,.97,1.45,-4,PI/2,{tile:14,glow:0xffffff,k:.15}),pan(7.8,2,0xffffff,-.97,1.45,-4,-PI/2,{tile:14,glow:0xffffff,k:.15}),box(1,.06,1.6,0xc9d2ea,0,2.62,-2,{no:1}),box(1,.06,1.6,0xc9d2ea,0,2.62,-6,{no:1})])];
    var sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(4,0);sh.lineTo(4,ROOF);sh.closePath();var eg=new T.ExtrudeGeometry(sh,{depth:1.86,bevelEnabled:false});eg.rotateY(PI/2);eg.translate(-.93,0,0);var sa=Math.atan2(ROOF,4),sl2=Math.hypot(4,ROOF);
    O.ramp=[bake([part(eg,0x5b4b9a,[0,0,0]),pan(1.7,sl2*.96,0xffffff,0,ROOF/2+.03,-2+.02,0,{r:[-PI/2+sa,0,0],tile:13,glow:0xffffff,k:.4})])];
    /* découpé dans la longueur, pour suivre la courbure de la route comme les flèches */
    function rail(w,h,y,c,o){return part(new T.BoxGeometry(w,h,26,1,1,8),c,[0,y,-13],o)}L=[rail(.36,3.7,2.1,0x3b2f7a),rail(.5,.3,4.1,0xff5fc0,{glow:0xff5fc0,k:.7}),rail(.5,.3,.2,0x57e6ff,{glow:0x57e6ff,k:.7})];O.wall=[1,-1].map(function(sd){var a=L.slice();for(var i=0;i<8;i++){/* flèches toujours vers l'avant */var pz=-1.7-i*3.24;a.push(pan(3.1,2.7,0xffffff,-sd*.23,2.1,pz,0,{r:[0,-sd*PI/2,sd>0?PI:0],tile:12,glow:0xffffff,k:.5}))}return bake(a)});
    GEO.coin=bake([part(new T.CylinderGeometry(.36,.36,.12,18),0xffc21a,[0,0,0],{r:[PI/2,0,0],glow:0xffa500,k:.35}),part(new T.CylinderGeometry(.24,.24,.15,5),0xfff2a0,[0,0,0],{r:[PI/2,0,0],glow:0xffd860,k:.4,no:1})]);
    GEO.puff=bake([part(new T.IcosahedronGeometry(1,1),0xffffff,[0,0,0])]);GEO.spark=bake([part(new T.OctahedronGeometry(1,0),0xffffff,[0,0,0],{s:[.16,.16,1]})]);
    GEO.petal=bake([part(new T.CircleGeometry(.09,5),0xffffff,[0,0,0],{s:[1,.62,1],no:1})]);
  }

  /* ================= Quartiers ================= */
  var BIO=[
    {n:'Crépuscule',j:'夕暮れ',top:0x3a2a86,mid:0xef5f8e,bot:0xffc88a,sc:0xfff1c4,sx:.42,sy:.3,sr:.24,light:0xffeedb,shade:0xa070b8,fog:0xffb48c,glow:.55,star:.25,c1:0xffd9b8,c2:0xc75c9c,mt:0x8a4a9c,ci:0x5a3a8c,pet:0xffb37a,b:[0,1,4,3,7,2],p:[0,3,2,0]},
    {n:'Nuit néon',j:'ネオン街',top:0x080a30,mid:0x31208a,bot:0xb03fb4,sc:0xeef4ff,sx:-.5,sy:.62,sr:.12,light:0xc9c4ff,shade:0x4c4498,fog:0x6a34a4,glow:1.15,star:1,c1:0x5a48b4,c2:0x2c2470,mt:0x2a1f6c,ci:0x1a1450,pet:0x7ff0ff,b:[4,2,1,3,4,0],p:[0,2,3,0]},
    {n:'Cerisiers',j:'桜並木',top:0x2b7de6,mid:0x7fcbfb,bot:0xe9faff,sc:0xffffff,sx:.5,sy:.86,sr:.1,light:0xffffff,shade:0xa3ace6,fog:0xd2f0ff,glow:0,star:0,c1:0xffffff,c2:0xa9c4f2,mt:0x7fa2dc,ci:0x9fc0ea,pet:0xffa3c8,b:[5,7,6,5,3,5],p:[1,1,4,1]}];
  var BL=520,KEYS=['top','mid','bot','sc','light','shade','fog','c1','c2','mt','ci','pet'],NUM=['sx','sy','sr','glow','star'],mix={};
  function biomeAt(s){return Math.floor(Math.max(0,s)/BL)%BIO.length}
  function mood(s){var i=biomeAt(s),a=BIO[i],b=BIO[(i+1)%BIO.length],k=clamp((s%BL-(BL-70))/70,0,1);k=k*k*(3-2*k);
    KEYS.forEach(function(q){if(!a['_'+q]){a['_'+q]=v3(a[q])}if(!b['_'+q])b['_'+q]=v3(b[q]);(mix[q]||(mix[q]=new T.Vector3())).copy(a['_'+q]).lerp(b['_'+q],k)});NUM.forEach(function(q){mix[q]=lerp(a[q],b[q],k)});
    U.uLight.value.copy(mix.light);U.uShade.value.copy(mix.shade);U.uFog.value.copy(mix.fog);U.uGlow.value=mix.glow;
    KEYS.slice(0,4).concat('c1','c2','mt','ci').forEach(function(q){sky.uniforms[q].value.copy(mix[q])});sky.uniforms.sun.value.set(mix.sx,mix.sy,mix.sr);sky.uniforms.star.value=mix.star;sky.uniforms.glow.value=mix.glow;
    lit.a.color.setRGB(mix.light.x,mix.light.y,mix.light.z,T.SRGBColorSpace);lit.h.color.setRGB(mix.shade.x,mix.shade.y,mix.shade.z,T.SRGBColorSpace);lit.h.groundColor.copy(lit.h.color)}

  function skyMat(){
    /* nuages peints à la main (gris clair = éclairé, gris foncé = ombre), montagne et ville au loin */
    var r=rng(5),cl=canvas(1024,512,function(g,w,h){function cum(x,y,s){var b=[],i;for(i=0;i<16;i++){var k=i/15*2-1;b.push([x+k*s*1.55,y-(1-k*k)*s*(.5+r()*.5),s*(.26+.3*(1-Math.abs(k)))*(.8+r()*.4)])}
        [['#404040',0,0,1],['#a0a0a0',-.05,-.12,.93],['#ffffff',-.12,-.24,.78]].forEach(function(l){g.fillStyle=l[0];g.save();g.beginPath();g.rect(x-s*3,y-s*3,s*6,s*3.12);g.clip();b.forEach(function(q){[-w,0,w].forEach(function(o){g.beginPath();g.arc(q[0]+l[1]*q[2]*2+o,q[1]+l[2]*q[2]*2,q[2]*l[3],0,7);g.fill()})});g.restore()})}
        [[130,330,74],[420,250,52],[690,350,96],[930,230,46],[300,440,60],[860,450,70],[560,470,46]].forEach(function(c){cum(c[0],c[1],c[2])})});
    var far=canvas(2048,256,function(g,w,h){g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';
      g.fillStyle='#f00';g.beginPath();g.moveTo(420,h);g.quadraticCurveTo(760,150,900,26);g.lineTo(940,34);g.lineTo(975,22);g.lineTo(1010,30);g.quadraticCurveTo(1160,150,1500,h);g.fill();
      g.fillStyle='#00f';g.beginPath();g.moveTo(838,84);g.lineTo(900,26);g.lineTo(940,34);g.lineTo(975,22);g.lineTo(1010,30);g.lineTo(1068,86);g.lineTo(1030,70);g.lineTo(1004,98);g.lineTo(966,72);g.lineTo(932,104);g.lineTo(900,76);g.lineTo(868,96);g.fill();
      g.fillStyle='#0f0';var x=0;while(x<w){var bw=18+r()*46,bh=24+r()*r()*120;g.fillRect(x,h-bh,bw,bh);if(r()<.25)g.fillRect(x+bw/2-1,h-bh-18,3,18);x+=bw+(r()<.2?10:0)}});
    cl.wrapS=far.wrapS=T.RepeatWrapping;
    var u={clouds:{value:cl},far:{value:far},sun:{value:new T.Vector3()},star:{value:0},glow:{value:0},hz:{value:0},asp:{value:1.78},zoom:{value:1},roll:{value:0},pan:{value:0},t:{value:0}};['top','mid','bot','sc','c1','c2','mt','ci'].forEach(function(k){u[k]={value:new T.Vector3()}});
    return new T.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader:'uniform sampler2D clouds,far;uniform vec3 sun,top,mid,bot,sc,c1,c2,mt,ci;uniform float star,glow,hz,asp,zoom,roll,pan,t;varying vec2 p;float H(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}void main(){'+
        'vec2 q=vec2(p.x*asp,p.y);float cr=cos(roll),sr=sin(roll);q=vec2(q.x*cr-q.y*sr,q.x*sr+q.y*cr);q.y-=hz;q*=zoom;float y=q.y;vec3 c=mix(bot,mid,smoothstep(-.02,.42,y));c=mix(c,top,smoothstep(.3,1.05,y));'+
        'vec2 g=q*46.;vec2 gi=floor(g);float h=H(gi);float tw=.6+.4*sin(t*3.+h*40.);c+=star*step(.965,h)*smoothstep(.34,.05,length(fract(g)-.5))*tw*smoothstep(.1,.5,y);'+
        'vec2 d=q-vec2(sun.x+pan*.15,sun.y);float r=length(d);c=mix(c,sc,smoothstep(sun.z*2.7,sun.z,r)*.22);c=mix(c,sc,smoothstep(sun.z*1.35,sun.z*1.33,r)*.28);c=mix(c,sc,smoothstep(sun.z,sun.z-.006,r));'+
        'vec4 k=texture2D(clouds,vec2(q.x*.3-pan*.1+t*.004,clamp((y+.06)*.86,0.,1.)));if(y<1.05){vec3 cc=mix(c2,c1,smoothstep(.3,.7,k.r));cc=mix(cc,mix(c1,sc,.6),smoothstep(.75,.95,k.r));c=mix(c,cc,step(.5,k.a)*smoothstep(-.02,.12,y));}'+
        'vec3 f=texture2D(far,vec2(q.x*.24-pan*.12+.5,clamp(y*1.7,0.,.99))).rgb;c=mix(c,mix(mt,bot,.35-y*.5),step(.5,f.r)*step(y,.58));c=mix(c,mix(c1,sc,.5),step(.5,f.b)*step(y,.58));'+
        'vec3 f2=texture2D(far,vec2(q.x*.34-pan*.2,clamp(y*2.5,0.,.99))).rgb;float ct=step(.5,f2.g)*step(y,.4);c=mix(c,mix(ci,bot,.25),ct);vec2 wi=vec2(q.x-pan*.2/.34,y)*vec2(70.,60.);c+=ct*glow*.45*step(.72,H(floor(wi)))*step(.35,fract(wi.x))*step(.4,fract(wi.y))*vec3(1.,.8,.5);'+
        'c=mix(bot,c,smoothstep(-.03,.05,y));gl_FragColor=vec4(c,1.);}'})}
  /* par-dessus l'image : traits de vitesse, flash d'impact, bords sombres */
  function postMat(){return new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{li:{value:0},fl:{value:0},t:{value:0},asp:{value:1.78},tint:{value:new T.Vector3(1,1,1)},c:{value:new T.Vector2(0,.1)}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform float li,fl,t,asp;uniform vec3 tint;uniform vec2 c;varying vec2 p;float H(float n){return fract(sin(n*91.7)*4375.5);}void main(){vec2 q=(p-c)*vec2(asp,1.);float r=length(q),a=atan(q.y,q.x)*26.;float f=floor(t*18.);float i=floor(a),w=fract(a)-.5;float h=H(i+f*7.);float st=1.7-li*.95+H(i*3.1+f)*.6;'+
      'float l=step(1.-.45*li,h)*step(st,r)*step(abs(w),clamp((r-st)*.5,0.,.42));float e=smoothstep(1.25,2.3,r)*.28;vec4 o=vec4(mix(vec3(.08,.03,.18),tint,l),max(l*.8*min(1.,li*2.),e));'+
      'float k=step(.45,H(i+floor(t*30.)))*step(.55,r)*step(abs(w),clamp((r-.5)*.5,0.,.45));o=mix(o,vec4(mix(vec3(1.),vec3(.08,.05,.11),k),1.),step(.5,fl));o.a=max(o.a,fl*.9*step(fl,.5));if(fl>0.&&fl<=.5)o.rgb=mix(o.rgb,vec3(1.),fl*1.6);gl_FragColor=o;}'})}

  /* ================= Coureur : le perso du joueur, éclairé en aplats ================= */
  var grad=null;
  function Runner(av,ghost){var o=this;o.key=JSON.stringify(av||0);o.g=new T.Group();o.piv=new T.Group();o.piv.position.y=1.05;o.g.add(o.piv);o.m=PP.perso.build(av);o.m.position.y=-1.05;o.piv.add(o.m);o.P=o.m.userData.parts;
    o.pose=null;o.ph=0;o.fn=null;o.fk=0;o.ft=9;o.land=0;o.wasAir=false;o.dead=0;o.tilt=0;var seen={};
    o.m.traverse(function(n){if(!n.isMesh)return;n.castShadow=n.receiveShadow=false;if(ghost){if(n.material.side===T.BackSide){n.visible=false;return}n.material=ghost;return}
      var a=n.material;if(!a.isMeshStandardMaterial||a.transparent)return;var nm=seen[a.uuid];if(!nm){nm=seen[a.uuid]=new T.MeshToonMaterial({color:a.color,map:a.map||null,side:a.side,gradientMap:grad,vertexColors:a.vertexColors});if(n.isSkinnedMesh&&PP.perso.habille){nm.onBeforeCompile=PP.perso.habille;nm.customProgramCacheKey=function(){return 'pp-toon'}}}n.material=nm})}
  /* [penché, haut, avant, cuisse G, genou G, cuisse D, genou D, bras G, bras D, écart G, écart D, coude G, coude D, buste, tête] */
  var P_JUMP=[-.28,0,0,1.25,-1.7,-.75,-.7,2.3,-.9,-.25,.35,.5,.6,.15,.1],P_FALL=[-.1,0,0,.75,-1.2,-.1,-.8,1.4,1.4,-1.15,1.15,.35,.35,0,-.1],P_TUCK=[-.1,.12,0,2,-2.2,1.85,-2.1,1.3,1.3,-.1,.1,1.5,1.5,0,-.5],P_SPIN=[0,0,0,.35,-1,-.2,-1.2,.4,.4,-.15,.15,2.1,2.1,0,0],
    P_SLIDE=[1.12,-.13,-.95,.38,-.08,1.05,-1.65,-.75,.9,-.55,.9,.25,.5,.25,-.75],P_DIVE=[-1.1,.1,.3,.1,-.3,-.25,-.5,2.9,2.9,-.2,.2,.1,.1,0,.6],P_DEAD=[.25,0,0,.9,-.6,.3,-1.1,1.8,2.4,-1.1,1.2,.4,.3,0,.4],P_READY=[-.55,-.16,.2,1.15,-1.25,-.35,-.95,-.9,1.1,-.15,.15,1.1,1.2,.2,.35];
  Runner.prototype.anim=function(V,dt){
    var o=this,P=o.P,s=Math.sin,c=Math.cos,fast=clamp((V.v-24)/7,0,1),nin=V.dash?1:fast*.75,air=V.m===1,wall=V.m===3,tg;
    o.ph+=dt*(5.4+V.v*.36);var a=s(o.ph),b=c(o.ph);
    if(V.fn!==o.fn){if(o.fn!==null){o.fk=V.fk;o.ft=0}o.fn=V.fn}o.ft+=dt;
    if(o.wasAir&&!air&&V.m!==5)o.land=1;o.wasAir=air;o.land=Math.max(0,o.land-dt*6);
    /* foulée : la cuisse monte, le talon remonte derrière, le bras opposé accompagne ; à grande vitesse, bras en arrière comme un ninja */
    function run(){var kn0=-(.22+1.55*Math.max(0,b)),kn1=-(.22+1.55*Math.max(0,-b));
      return [lerp(-.2,-.5,nin),Math.abs(b)*.1-.04-nin*.06,0,.22+1.02*a,kn0,.22-1.02*a,kn1,lerp(-1.05*a,-1.15+a*.08,nin),lerp(1.05*a,-1.15-a*.08,nin),lerp(-.12,-.3,nin),lerp(.12,.3,nin),lerp(1.55,.15,nin),lerp(1.55,.15,nin),-.24*a*(1-nin*.6),lerp(.1,.42,nin)]}
    var tuck=o.ft<.5&&o.fk===1||o.ft<.42&&o.fk===3;
    tg=V.idle?P_READY:V.m===5?P_DEAD:V.m===2?P_SLIDE:tuck?P_TUCK:air?(o.ft<.4&&(o.fk===2||o.fk===4)?P_SPIN:V.dive?P_DIVE:V.vy>1?P_JUMP:P_FALL):run();
    var k=damp(dt,V.m===2?26:air||tuck?20:tg.length&&V.m===0?34:20),i;if(!o.pose)o.pose=tg.slice();for(i=0;i<15;i++)o.pose[i]+=(tg[i]-o.pose[i])*k;var q=o.pose,m=o.m;
    m.rotation.x=q[0];m.position.y=-1.05+q[1]-o.land*.13;m.position.z=q[2];
    P.legs[0].rotation.x=q[3]+o.land*.35;P.knees[0].rotation.x=q[4]-o.land*.7;P.legs[1].rotation.x=q[5]+o.land*.35;P.knees[1].rotation.x=q[6]-o.land*.7;
    P.arms[0].rotation.x=q[7];P.arms[1].rotation.x=q[8];P.arms[0].rotation.z=q[9];P.arms[1].rotation.z=q[10];P.elbows[0].rotation.x=q[11];P.elbows[1].rotation.x=q[12];P.torso.rotation.y=q[13];P.head.rotation.x=q[14];P.head.rotation.y=-q[13]*.8;
    /* figures : rotation autour du centre du corps */
    var rx=0,ry=0,rz=0,py=1.05,e;
    if(o.fk===1&&o.ft<.5){e=o.ft/.5;e=e*e*(3-2*e);rx=-2*PI*e}
    if(o.fk===2&&o.ft<.4){e=o.ft/.4;e=1-(1-e)*(1-e);ry=2*PI*e*(V.vx>=0?-1:1)}
    if(o.fk===3&&o.ft<.42){e=o.ft/.42;rx=-2*PI*e;py=1.05-.45*s(e*PI)}
    if(o.fk===4&&o.ft<.45){e=o.ft/.45;e=1-(1-e)*(1-e);rz=(V.x>0?-1:1)*(1-e)*-1.1;ry=(V.x>0?1:-1)*2*PI*e}
    if(o.fk===5&&o.ft<.4)rz=s(o.ft/.4*PI*3)*.22*(1-o.ft/.4);
    if(V.m===5){o.dead+=dt;e=clamp(o.dead/.58,0,1);rx=-e*(2*PI-1.45);py=1.05+s(e*PI)*.9-.78*e}else o.dead=0;
    o.tilt+=((wall?(V.x>0?1:-1)*1.02:clamp(-(V.vx||0)*.045,-.42,.42))-o.tilt)*damp(dt,wall?16:14);
    o.piv.position.y=py;o.piv.rotation.set(rx,ry,rz+o.tilt)};

  /* ================= Scène ================= */
  var R3,scene,cam,sky,post,lit={},road,blds=[],props=[],gate,coinI,coinL,puffI,sparkI,petI,scarf,aura,shadow,pools={},act=[],course=null,ci=0,V=null,runner=null,ghosts={},ghostM=null,camS=null,fx=[],fxi=0,sps=[],spi=0,pets=[],NC=90,NF=70,NS=120,NT=110;
  function inst(g,mat,n){var m=new T.InstancedMesh(g,mat,n);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);M4.makeScale(0,0,0);for(var i=0;i<n;i++)m.setMatrixAt(i,M4);scene.add(m);return m}
  function white(m,n){var c=new T.Color(1,1,1);for(var i=0;i<n;i++)m.setColorAt(i,c);return m}
  function init(){
    if(ready)return true;
    if(!T||!PP.perso||!PP.perso.build){PP.toast('La 3D (three.js) n\'a pas pu se charger','warn');return false}
    M4=new T.Matrix4();QU=new T.Quaternion();EU=new T.Euler();V1=new T.Vector3();V2=new T.Vector3();
    R3=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R3.setSize(cv.width,cv.height,false);R3.autoClear=true;
    scene=new T.Scene();cam=new T.PerspectiveCamera(62,cv.width/cv.height,.1,260);
    U={uBend:{value:new T.Vector2(0,-.0012)},uLight:{value:new T.Vector3()},uShade:{value:new T.Vector3()},uFog:{value:new T.Vector3()},uSun:{value:new T.Vector3(-.42,.72,.55).normalize()},uGlow:{value:0},uNear:{value:42},uFar:{value:VIEW+4}};
    ATL=atlas();MAT.world=worldMat();MAT.line=lineMat();MAT.road=worldMat({map:roadTex()});MAT.fx=worldMat({flat:1});MAT.pet=worldMat({flat:1,side:T.DoubleSide});buildings();
    var gd=new Uint8Array([150,150,150,255,222,222,222,255,255,255,255,255]);grad=new T.DataTexture(gd,3,1,T.RGBAFormat);grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true;
    lit.h=new T.HemisphereLight(0xffffff,0xffffff,1.25);lit.a=new T.DirectionalLight(0xffffff,1.9);lit.a.position.set(-4,7,6);scene.add(lit.h,lit.a);
    var fq=new T.PlaneGeometry(2,2);sky=skyMat();var sm=new T.Mesh(fq,sky);sm.frustumCulled=false;sm.renderOrder=-10;scene.add(sm);post=postMat();var pm=new T.Mesh(fq,post);pm.frustumCulled=false;pm.renderOrder=50;scene.add(pm);
    var rg=new T.PlaneGeometry(14,175,1,70);rg.rotateX(-PI/2);rg.translate(0,0,-50);var ps=rg.attributes.position,uv=rg.attributes.uv,n=ps.count,w1=new Float32Array(n*3).fill(1);for(var i=0;i<n;i++)uv.setY(i,-ps.getZ(i)/7);rg.setAttribute('col',new T.BufferAttribute(w1,3));rg.setAttribute('glw',new T.BufferAttribute(new Float32Array(n*3),3));road=new T.Mesh(rg,MAT.road);road.frustumCulled=false;scene.add(road);
    var gg=new T.PlaneGeometry(160,175,8,44);gg.rotateX(-PI/2);gg.translate(0,-.06,-50);n=gg.attributes.position.count;gg.setAttribute('col',new T.BufferAttribute(new Float32Array(n*3).fill(.72),3));gg.setAttribute('glw',new T.BufferAttribute(new Float32Array(n*3),3));var u0=gg.attributes.uv;for(i=0;i<n;i++)u0.setXY(i,.01,.99);var gr=new T.Mesh(gg,MAT.world);gr.frustumCulled=false;scene.add(gr);
    [-1,1].forEach(function(sd){for(var i=0;i<14;i++){var b=solid(GEO.b[0]);b.userData.s=sd;b.userData.i=i;scene.add(b);blds.push(b);var p=solid(GEO.p[0]);p.userData.s=sd;p.userData.i=i;scene.add(p);props.push(p)}});
    gate=solid(GEO.gate);scene.add(gate);
    coinI=inst(GEO.coin,MAT.world,NC);coinL=inst(GEO.coin.userData.line,MAT.line,NC);puffI=white(inst(GEO.puff,MAT.world,NF),NF);sparkI=white(inst(GEO.spark,MAT.fx,NS),NS);petI=white(inst(GEO.petal,MAT.pet,NT),NT);
    for(i=0;i<NT;i++)pets.push({x:(Math.random()-.5)*22,y:Math.random()*9,z:6-Math.random()*50,a:Math.random()*6,b:Math.random()*6,w:.5+Math.random()});
    shadow=new T.Mesh(new T.CircleGeometry(.62,24),new T.MeshBasicMaterial({color:0x1a0f38,transparent:true,opacity:.42,depthWrite:false}));shadow.rotation.x=-PI/2;scene.add(shadow);
    scarf=mkScarf();aura=mkAura();ghostM=new T.MeshBasicMaterial({color:0x7ff0ff,transparent:true,opacity:.42,depthWrite:false});
    fxDom();ready=true;return true}

  /* écharpe rouge qui flotte derrière */
  function mkScarf(){var n=13,g=new T.BufferGeometry(),p=new Float32Array(n*4*3),c=new Float32Array(n*4*3),ix=[];for(var i=0;i<n;i++)for(var j=0;j<4;j++){var e=j===0||j===3,q=(i*4+j)*3,k=i>n-3&&i<n-1?1:0;c[q]=e?.012:k?1:.78;c[q+1]=e?.006:k?.8:.035;c[q+2]=e?.02:k?.55:.03;if(i<n-1&&j<3){var a=i*4+j;ix.push(a,a+1,a+4,a+1,a+5,a+4)}}
    g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(ix);var m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));m.frustumCulled=false;scene.add(m);var pt=[];for(i=0;i<n;i++)pt.push(new T.Vector3(0,1.7,i*.15));return {m:m,p:pt,n:n}}
  function moveScarf(v,dt){if(!runner)return;var S=scarf,p=S.p,a=S.m.geometry.attributes.position,W=[-.13,-.1,.1,.13];runner.P.torso.updateWorldMatrix(true,false);V1.set(0,.74,.13).applyMatrix4(runner.P.torso.matrixWorld);p[0].copy(V1);var L=.15,t=clock*9;
    for(var i=1;i<S.n;i++){var k=i/S.n,q=p[i];q.z+=v*dt*.6;q.y+=(p[0].y+k*.45+Math.sin(t-i*.75)*.2*k-q.y)*damp(dt,9);q.x+=(p[0].x+Math.sin(t*.7-i*.6)*.3*k-q.x)*damp(dt,10-k*5);V2.subVectors(q,p[i-1]);if(V2.z<.02)V2.z=.06;V2.setLength(L);q.addVectors(p[i-1],V2)}
    for(i=0;i<S.n;i++){var tw=Math.sin(t*.6-i*.5)*.5,cx=Math.cos(tw),sy=Math.sin(tw),wd=.7+i/S.n*.6;for(var j=0;j<4;j++)a.setXYZ(i*4+j,p[i].x+W[j]*cx*wd,p[i].y+W[j]*sy*wd,p[i].z)}a.needsUpdate=true}
  /* traînées bleues de l'Éclair */
  function mkAura(){var m=new T.Mesh(new T.CylinderGeometry(.75,1.7,5,28,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t,k;varying vec2 u;float H(float n){return fract(sin(n*37.1)*917.3);}void main(){float a=floor(u.x*34.);float f=fract(u.y*1.3+t*(2.5+H(a)*3.)+H(a+3.));float l=step(.5,H(a+floor(t*9.)))*smoothstep(1.,.1,f)*step(abs(fract(u.x*34.)-.5),.32);gl_FragColor=vec4(mix(vec3(.2,.75,1.),vec3(1.),l*.5),l*k*smoothstep(0.,.3,u.y));}'}));m.rotation.x=-PI/2;m.visible=false;m.frustumCulled=false;scene.add(m);return m}

  /* ---------- particules : nuages de poussière et éclats ---------- */
  function puff(x,y,z,n,sp,sz,col){for(var i=0;i<n;i++){fx[fxi++%NF]={x:x+(Math.random()-.5)*.4,y:y+.1,z:z,vx:(Math.random()-.5)*sp,vy:Math.random()*sp*.35,vz:(Math.random()-.2)*sp*.5,t:0,l:.32+Math.random()*.25,s:sz*(.6+Math.random()*.7),c:col||0xffffff}}}
  function spark(x,y,z,n,cols,sp){for(var i=0;i<n;i++){var a=Math.random()*6.28,b=Math.random()*PI-.6,v=sp*(.4+Math.random()*.7);sps[spi++%NS]={x:x,y:y,z:z,vx:Math.cos(a)*Math.cos(b)*v,vy:Math.sin(b)*v+1.5,vz:Math.sin(a)*Math.cos(b)*v*.7,t:0,l:.3+Math.random()*.3,c:cols[i%cols.length]}}}
  var CC=null,ZERO=null;
  function particles(dt,mv){var i,p,k;CC=CC||new T.Color();ZERO=ZERO||new T.Matrix4().makeScale(0,0,0);
    for(i=0;i<NF;i++){p=fx[i];if(!p)continue;p.t+=dt;if(p.t>p.l){fx[i]=null;puffI.setMatrixAt(i,ZERO);continue}k=p.t/p.l;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt+mv;k=p.s*Math.sin(Math.min(1,k*1.15+.12)*PI);M4.makeScale(k,k,k).setPosition(p.x,p.y,p.z);puffI.setMatrixAt(i,M4);puffI.setColorAt(i,CC.setRGB((p.c>>16)/255,(p.c>>8&255)/255,(p.c&255)/255))}
    for(i=0;i<NS;i++){p=sps[i];if(!p)continue;p.t+=dt;if(p.t>p.l){sps[i]=null;sparkI.setMatrixAt(i,ZERO);continue}p.vy-=14*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt+mv*.5;k=1-p.t/p.l;V1.set(p.vx,p.vy,p.vz).normalize();QU.setFromUnitVectors(V2.set(0,0,1),V1);M4.compose(V1.set(p.x,p.y,p.z),QU,V2.set(.34*k,.34*k,.3*k+.04));sparkI.setMatrixAt(i,M4);sparkI.setColorAt(i,CC.setRGB((p.c>>16)/255,(p.c>>8&255)/255,(p.c&255)/255))}
    CC.setRGB(mix.pet.x,mix.pet.y,mix.pet.z);
    for(i=0;i<NT;i++){p=pets[i];p.a+=dt*(2+p.w*2);p.b+=dt*1.7;p.x+=(Math.sin(p.b)*.8+.7)*dt;p.y-=dt*(.7+p.w*.5);p.z+=mv*.8+dt*2;if(p.y<0||p.z>7||p.x>12){p.x=(Math.random()-.55)*22;p.y=p.y<0?6+Math.random()*4:Math.random()*8;p.z=p.z>7?-20-Math.random()*32:p.z}
      QU.setFromEuler(EU.set(p.a,p.b,p.a*.6));M4.compose(V1.set(p.x,p.y,p.z),QU,V2.setScalar(p.w+.5));petI.setMatrixAt(i,M4);petI.setColorAt(i,CC)}
    [puffI,sparkI,petI].forEach(function(m){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true})}

  /* ---------- parcours affiché ---------- */
  function take(it){var g=GEO.o[it.t],v=it.t==='wall'?(it.x>0?0:1):(it.v||0)%g.length,k=it.t+v,p=pools[k]||(pools[k]=[]),m=p.pop()||solid(g[v]);m.userData.k=k;m.rotation.set(0,0,0);m.visible=true;scene.add(m);return m}
  function give(a){if(a.m){scene.remove(a.m);pools[a.m.userData.k].push(a.m);a.m=null}}
  function setCourse(sd,from){act.forEach(give);act=[];course=new Course(sd||1);course.id=sd;ci=0;stream(from||0,true)}
  function stream(d,jump){course.upTo(d+VIEW+20);var L=course.items;while(ci<L.length&&L[ci].s<d+VIEW){var it=L[ci++];if(it.e<d-8)continue;act.push({it:it,m:it.t==='coin'?null:take(it),got:jump&&it.s<d,done:it.e<d,fl:null})}
    for(var i=act.length-1;i>=0;i--){var a=act[i];if(a.it.e<d-9||a.got&&a.it.t==='coin'||a.fl&&a.fl.t>1.2){give(a);act.splice(i,1)}}
    if(ci>400){L.splice(0,ci-50);ci=50}}
  /* hauteur du sol sous le coureur (rampe, toit) */
  function floorAt(d,x,y){var h=0;for(var i=0;i<act.length;i++){var it=act[i].it;if(act[i].fl||it.e<d||it.s>d||Math.abs(it.x-x)>1.15)continue;if(it.t==='ramp')h=Math.max(h,ROOF*clamp((d-it.s)/3.8,0,1));else if((it.t==='train'||it.t==='truck')&&y>=(it.t==='train'?ROOF:2.34)-.5)h=Math.max(h,it.t==='train'?ROOF:2.34)}return h}

  function drawWorld(v,dt){
    var d=v.s,i,a,m;stream(d);mood(d+18);
    MAT.road.uniforms.uOff.value=d/7%1;
    for(i=0;i<blds.length;i++){m=blds[i];var sd=m.userData.s,n=Math.floor((d-(v.intro!=null&&v.intro<1?40:14))/11),k=n+((m.userData.i-n)%14+14)%14,s=k*11+5.5,h=hash(k*2+(sd>0?1:0)+91),B=BIO[biomeAt(s+4)];setGeo(m,GEO.b[B.b[Math.floor(h*B.b.length)]]);m.position.set(sd*(7.15+h*.5),0,d-s);m.rotation.y=sd>0?PI:0;
      var p=props[i],s2=k*11,ty=B.p[((k%4)+4)%4],wl=act.some(function(q){return q.it.t==='wall'&&(q.it.x>0)===(sd>0)&&s2>q.it.s-3&&s2<q.it.e+3});setGeo(p,GEO.p[ty]);p.visible=!wl;p.position.set(sd*(ty===3?6.2:ty===1?5.6:4.9),0,d-s2);p.rotation.y=sd>0&&ty!==3?PI:0}
    var gs=(Math.floor((d+20)/BL)+(((d+20)%BL)<30?0:1))*BL-20;gate.position.z=d-gs;gate.visible=gs>0&&gs-d<VIEW+4;
    var nc=0,ang=clock*4;QU.setFromAxisAngle(V2.set(0,1,0),ang);
    for(i=0;i<act.length;i++){a=act[i];var it=a.it;if(it.t==='coin'){if(nc>=NC||d-it.s>(v.m===5?-1:2.5))continue;/* pas de pièce ratée collée à la caméra */if(a.mx!=null){a.mz+=dt*4;a.mx+=(v.x-a.mx)*damp(dt,12);a.my+=(v.y+1-a.my)*damp(dt,12)}V1.set(a.mx!=null?a.mx:it.x,(a.my!=null?a.my:it.cy)+Math.sin(clock*3+it.s)*.05,d-it.s);M4.compose(V1,QU,V2.set(1,1,1));coinI.setMatrixAt(nc,M4);coinL.setMatrixAt(nc,M4);nc++;continue}
      m=a.m;if(a.fl){var f=a.fl;f.t+=dt;f.x+=f.vx*dt;f.vy-=22*dt;f.y+=f.vy*dt;f.s+=f.vs*dt;m.position.set(f.x,f.y,d-f.s);m.rotation.x-=dt*7;m.rotation.z+=dt*f.r}else m.position.set(it.x,0,d-it.s)}
    coinI.count=coinL.count=nc;coinI.instanceMatrix.needsUpdate=coinL.instanceMatrix.needsUpdate=true;
    /* la route tourne doucement, le ciel suit */
    var bx=Math.sin(d*.0045)*.0011+Math.sin(d*.0017+1)*.0007;U.uBend.value.x+=(bx-U.uBend.value.x)*damp(dt||1,3);sky.uniforms.pan.value+=U.uBend.value.x*(v.v||0)*dt*-9}

  function setRunner(av){var k=JSON.stringify(av||0);if(runner&&runner.key===k){runner.pose=null;runner.fn=null;runner.ft=9;return}if(runner)scene.remove(runner.g);runner=new Runner(av);scene.add(runner.g)}
  function shadowAt(v){var h=v.m===3?0:floorAt(v.s,v.x,v.y+.3);shadow.position.set(v.x,h+.03,0);var k=clamp(1-(v.y-h)*.22,.35,1);shadow.scale.set(k,k*(v.m===2?1.6:1),1)}
  function drawRunner(v,dt){runner.g.position.set(v.x,v.y,0);runner.anim(v,dt);shadowAt(v);aura.visible=!!v.dash;if(v.dash){aura.position.set(v.x,v.y+1,1.2);aura.material.uniforms.t.value=clock;aura.material.uniforms.k.value=1}moveScarf(v.v||0,dt);
    if(v.m===0&&!v.idle&&(v.dash||v.v>25)&&Math.random()<dt*(v.dash?40:12))puff(v.x+(Math.random()-.5)*.4,v.y,.5,1,1.5,.16);if(v.m===2&&Math.random()<dt*45){puff(v.x,v.y,.2,1,2.5,.22);spark(v.x+.2,v.y+.1,-.4,1,[0xffd860,0xffffff],4)}if(v.m===3&&Math.random()<dt*40)spark(v.x+(v.x>0?.8:-.8),v.y+.5,0,1,[0x57e6ff,0xff5fc0],4)}
  /* les autres coureurs du salon, en silhouettes transparentes à leur vraie place sur le parcours */
  function drawGhosts(v,dt,skip){var used={},n=0;if(mp.on())Object.keys(others).forEach(function(id){var o=others[id];if(id===skip||!o.v||o.dead||o.v.seed!==seed)return;var z=o.v.s-v.s;if(z<-7||z>70||n>=3)return;n++;used[id]=1;var g=ghosts[id];if(!g){g=ghosts[id]={r:new Runner(avOf(id),ghostM),t:tag(o.n)};g.r.g.add(g.t);scene.add(g.r.g)}g.r.g.position.set(o.v.x,o.v.y,-z);g.r.anim(o.v,dt)});
    Object.keys(ghosts).forEach(function(id){if(!used[id]){scene.remove(ghosts[id].r.g);if(!others[id])delete ghosts[id]}else if(!ghosts[id].r.g.parent)scene.add(ghosts[id].r.g)})}
  function tag(n){var t=canvas(256,64,function(g){g.font='400 38px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#1b1428';g.strokeText(n,128,34);g.fillStyle='#7ff0ff';g.fillText(n,128,34)});t.colorSpace=T.SRGBColorSpace;var s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(2,.5,1);s.position.y=2.7;s.renderOrder=20;return s}
  function avOf(id){var p=net.players.filter(function(q){return q.id===id})[0];return PP.perso.fix?PP.perso.fix(p&&p.av||{}):(p&&p.av)||PP.perso.DEF}

  var shake=0,flash=0,lines=0;
  function camera(v,dt,cut){
    var C=camS||(camS={x:0,y:3.4,z:6.4,b:0,f:62,r:0});if(cut){C.x=v.x*.6;C.b=0;C.r=0}
    var fl=v.m===3?.5:Math.max(0,v.y-.2)*(v.y>2?.95:.32),sp=clamp((v.v-14)/26,0,1),k=damp(dt,8);
    C.x+=(v.x*.68-C.x)*damp(dt,9);C.b+=(fl-C.b)*k;C.r+=(clamp(-(v.vx||0)*.006,-.06,.06)+(v.m===3?(v.x>0?.14:-.14):0)-C.r)*damp(dt,7);C.f+=((v.dash?88:62+sp*15)-C.f)*damp(dt,v.dash?9:3);
    var z=6-sp*.6+(v.dash?.8:0),y=3.25+C.b,x=C.x,lx=C.x*.72,ly=1.35+C.b*.8,lz=-8;
    /* départ : la caméra passe devant le coureur puis se range derrière lui */
    if(v.intro!=null&&v.intro<1&&!calm){var q=v.intro;q=q*q*(3-2*q);var an=(1-q)*2.5,ra=lerp(3.4,z,q);x=Math.sin(an)*ra;z=Math.cos(an)*ra;y=lerp(1.25,y,q);ly=lerp(1.25,ly,q);lz=lerp(0,lz,q*q);lx=0}
    shake=Math.max(0,shake-dt*2.2);if(!calm&&shake>0){var s2=shake*shake*.55;x+=(Math.random()-.5)*s2;y+=(Math.random()-.5)*s2}
    cam.position.set(x,y,z);cam.up.set(Math.sin(C.r),Math.cos(C.r),0);cam.lookAt(lx,ly,lz);cam.fov=C.f;cam.updateProjectionMatrix();
    cam.getWorldDirection(V1);var th=Math.tan(C.f*PI/360),pit=Math.asin(clamp(V1.y,-1,1));sky.uniforms.hz.value=-Math.tan(pit)/th+.02;sky.uniforms.zoom.value=th/.6;sky.uniforms.roll.value=-C.r;sky.uniforms.t.value=clock;
    lines+=((v.dash?1:clamp((v.v-24)/16,0,.42))-lines)*damp(dt,8);flash=Math.max(0,flash-dt*8);post.uniforms.li.value=calm?Math.min(.2,lines):lines;post.uniforms.fl.value=calm?0:flash;post.uniforms.t.value=clock;post.uniforms.tint.value.set(v.dash?.75:1,1,1)}
  function render(){R3.render(scene,cam)}

  /* ================= Textes et jauge dans l'image ================= */
  var D={},cutPic='';
  function fxDom(){
    var st=document.createElement('style');st.textContent='#v-run .stage canvas{touch-action:none}.rnx{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2;font-family:Anton,Impact,sans-serif;color:#fff;container-type:inline-size}'+
      '.rnx-g{position:absolute;left:2.2%;bottom:4%;transform:skewX(-14deg);width:26%;min-width:120px}.rnx-g b{font-weight:400;font-size:clamp(12px,2cqw,22px);letter-spacing:.03em;text-shadow:2px 2px 0 #1b1428}.rnx-g i{display:block;height:clamp(8px,1.3cqw,16px);background:#1b1428;border:2px solid #fff;margin-top:4px;overflow:hidden}.rnx-g u{display:block;height:100%;width:100%;transform-origin:0 0;transform:scaleX(0);background:#57e6ff}'+
      '.rnx-g.ok u{background:#ffd21f}.rnx-g.ok b{color:#ffd21f}.rnx-g.ok{animation:rnxp .5s ease-in-out infinite alternate}@keyframes rnxp{to{transform:skewX(-14deg) scale(1.05)}}'+
      '.rnx-s{position:absolute;left:50%;top:24%;font-size:clamp(20px,5cqw,56px);line-height:1;white-space:nowrap;-webkit-text-stroke:.16em #1b1428;paint-order:stroke fill;animation:rnxs .8s cubic-bezier(.2,1.4,.4,1) both}@keyframes rnxs{0%{transform:translate(-50%,40%) skewX(-12deg) scale(.4);opacity:0}22%{transform:translate(-50%,0) skewX(-12deg) scale(1.12);opacity:1}70%{transform:translate(-50%,-10%) skewX(-12deg);opacity:1}100%{transform:translate(-50%,-70%) skewX(-12deg);opacity:0}}'+
      '.rnx-t{position:absolute;left:0;top:12%;background:#e2361b;padding:.25em 1.6em .25em 5cqw;font-size:clamp(18px,4.4cqw,50px);line-height:1.1;clip-path:polygon(0 0,100% 0,calc(100% - 1em) 100%,0 100%);animation:rnxt 2.3s cubic-bezier(.2,.8,.2,1) both}.rnx-t small{display:block;font-size:.42em;letter-spacing:.2em;color:#ffd9b8}@keyframes rnxt{0%{transform:translateX(-100%)}18%,78%{transform:none}100%{transform:translateX(-105%)}}'+
      '.rnx-c{position:absolute;left:-5%;right:-5%;top:34%;height:27%;overflow:hidden;transform:rotate(-5deg);border:solid #fff;border-width:.6cqw 0;background:repeating-linear-gradient(90deg,#2fb8ff 0 3%,#1684dc 3% 5%,#5fd4ff 5% 6%,#1684dc 6% 11%);animation:rnxc .62s cubic-bezier(.2,.9,.3,1) both}.rnx-c img{position:absolute;width:46%;left:27%;top:50%;transform:translateY(-52%);mix-blend-mode:normal;animation:rnxi .62s linear both;mask:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent);-webkit-mask:linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent)}@keyframes rnxc{0%{clip-path:inset(50% 0)}16%,72%{clip-path:inset(0)}100%{clip-path:inset(50% 0)}}@keyframes rnxi{from{margin-left:9%}to{margin-left:-3%}}'+
      '#v-run .stage.rg-on .rnx-g{left:auto;right:3%}'+
      '@media (prefers-reduced-motion:reduce){.rnx-c{display:none}.rnx-g.ok{animation:none}}';document.head.appendChild(st);
    D.x=document.createElement('div');D.x.className='rnx';D.x.innerHTML='<div class="rnx-g" hidden><b></b><i><u></u></i></div>';stage.insertBefore(D.x,$('rn-ov'));D.g=D.x.firstChild;D.gb=D.g.querySelector('b');D.gu=D.g.querySelector('u')}
  function pop(cls,html,ms){var e=document.createElement('div');e.className=cls;e.innerHTML=html;D.x.appendChild(e);setTimeout(function(){e.remove()},ms);return e}
  function tr(s){return PP.t?PP.t(s):s}
  function say(t,col){var o=D.x.querySelector('.rnx-s');if(o)o.remove();pop('rnx-s',PP.esc(t),800).style.color=col||'#fff'}
  function title(i){var B=BIO[i];pop('rnx-t','<small lang="ja">'+B.j+'</small>'+PP.esc(tr(B.n)),2300)}
  function gauge(e,on){D.g.hidden=!on;if(!on)return;var ok=e>=1;if(D.ok!==ok||D.gl!==tr('Éclair')){D.ok=ok;D.gl=tr('Éclair');D.g.classList.toggle('ok',ok);D.gb.textContent=ok?tr('Éclair prêt')+(matchMedia('(hover:hover)').matches?' · '+tr('Maj'):''):D.gl}D.gu.style.transform='scaleX('+e.toFixed(3)+')'}
  function clearFx(){if(D.x)D.x.querySelectorAll('.rnx-s,.rnx-t,.rnx-c').forEach(function(e){e.remove()})}

  /* ================= Ma course ================= */
  function fresh(){return {s:0,x:0,y:0,vx:0,vy:0,v:14,m:0,fn:0,fk:0,dash:0,c:0,e:0,t:0,seed:seed,lane:1,from:1,laneT:9,actT:9,air:0,slide:0,slideAt:0,held:false,buf:0,style:0,combo:0,comboT:0,stun:0,safe:0,wall:null,dive:false,intro:0,bio:0}}
  function score(o){return Math.floor(o.s)+o.c*10+o.style}
  function flip(k){me.fk=k;me.fnT=0;me.fn=(me.fn+1)%1000}
  function near(){me.combo=me.comboT>0?me.combo+1:1;me.comboT=4;var b=Math.min(25,5*me.combo);me.style+=b;me.e=Math.min(1,me.e+.13);say(tr('Frôlé !')+' +'+b+(me.combo>1?'  ×'+me.combo:''),me.combo>2?'#ffd21f':'#57e6ff');sfx.play('hit')}
  function jump(){
    if(me.m===3){leave(me.lane,9.6);return}
    if(me.m===1){if(me.air<2){me.air=2;me.vy=9.8;me.dive=false;flip(1);sfx.play('pickup');puff(me.x,me.y,0,6,3,.2)}else me.buf=.14;return}
    me.m=1;me.vy=11;me.air=1;me.slide=0;me.actT=0;sfx.play('ui');puff(me.x,me.y,.2,6,3,.22)}
  function leave(lane,vy){me.m=1;me.air=1;me.vy=vy;me.wall=null;me.from=me.lane;me.lane=lane;me.laneT=0;me.safe=Math.max(me.safe,.2);flip(4);sfx.play('ui')}
  function side(d){
    if(me.m===3){if((d>0)!==(me.x>0))leave(1,8.6);return}
    var n=me.lane+d;
    if(n<0||n>2){var w=act.filter(function(a){return a.it.t==='wall'&&(a.it.x>0)===(d>0)&&me.s>a.it.s-2&&me.s<a.it.e-5})[0];if(w){me.m=3;me.wall=w.it;me.vy=0;me.slide=0;me.dive=false;sfx.play('boost');say(tr('Course sur le mur !'),'#ff5fc0')}return}
    me.from=me.lane;me.lane=n;me.laneT=0;if(me.m===1&&(me.fk!==1||me.fnT>.3)){flip(2);me.fnT=0}}
  function down(){me.held=true;if(me.m===1){me.dive=true;me.vy=Math.min(me.vy,-21);me.actT=0;return}if(me.m===3){leave(me.lane,0);me.dive=true;me.vy=-14;return}if(me.m===0||me.m===2){if(me.m===0){sfx.play('tick');puff(me.x,me.y,.2,5,3,.2)}me.m=2;me.slide=.5;me.slideAt=me.t;me.actT=0}}
  function dash(){if(pv('ecl'))me.e=1;if(me.e<1||me.dash>0)return;me.dash=1.7;me.e=0;shake=.5;flash=.4;sfx.play('boost');sfx.play('kill');if(cutPic&&!calm)pop('rnx-c','<img alt="" src="'+cutPic+'">',620);setTimeout(function(){if(running&&me.dash>0)say(tr('Éclair !'),'#ffd21f')},calm?0:480)}
  function key(k){if(!running||!me||me.m===5)return;if(k==='L')side(-1);if(k==='R')side(1);if(k==='U')jump();if(k==='D')down();if(k==='X')dash()}
  function release(){if(!me)return;me.held=false;if(me.m===2)me.slide=Math.min(me.slide,Math.max(0,.36-(me.t-me.slideAt)))}

  function step(dt){
    var o=me,i,a,it,p0=o.s;o.t+=dt;o.fnT=(o.fnT||0)+dt;o.intro=Math.min(1,o.t/1.15);o.laneT+=dt;o.actT+=dt;o.comboT-=dt;o.stun=Math.max(0,o.stun-dt);o.safe=Math.max(0,o.safe-dt);o.buf=Math.max(0,o.buf-dt);
    if(o.dash<=0&&pv('ecl'))o.e=1;
    if(o.dash>0){o.dash=Math.max(0,o.dash-dt);if(!o.dash)o.safe=.5}
    var tv=speedAt(o.s)*(o.stun>1.7?.72:1)+(o.dash>0?17:0);o.v+=(tv-o.v)*damp(dt,o.dash>0?9:4);o.s+=o.v*dt;
    /* couloir, mur, saut, glissade */
    var tx=o.m===3?(o.wall.x>0?2.62:-2.62):LX[o.lane],x0=o.x;o.x+=(tx-o.x)*damp(dt,o.m===3?13:15.5);o.vx=dt?(o.x-x0)/dt:0;
    var fl=floorAt(o.s,o.x,o.y);
    if(o.m===3){o.y+=(1.12-o.y)*damp(dt,10);if(o.s>o.wall.e)leave(o.lane,6.5)}
    else if(o.m===1){o.vy-=(o.vy<0?38:33)*dt;o.y+=o.vy*dt;if(o.y<=fl&&o.vy<=0){o.y=fl;o.m=0;o.air=0;puff(o.x,o.y,.1,o.dive?12:6,o.dive?5:3,.24);if(o.dive){flip(3);shake=Math.max(shake,.35);if(o.held){o.m=2;o.slide=.3;o.slideAt=o.t}}o.dive=false;if(o.buf>0){o.buf=0;jump()}}}
    else{if(fl>o.y+.02||o.y-fl<.35)o.y=fl;else{o.m=1;o.vy=0;o.air=1}
      if(o.m===2){o.slide-=dt;if(o.held&&o.t-o.slideAt<1.3)o.slide=Math.max(o.slide,.05);if(o.slide<=0)o.m=0}}
    /* rencontres */
    for(i=0;i<act.length;i++){a=act[i];it=a.it;if(a.done||it.t==='wall')continue;
      if(it.t==='coin'){if(a.got)continue;var dz=it.s-o.s,mag=o.dash>0&&dz<9;if(mag&&a.mx==null){a.mx=it.x;a.my=it.cy;a.mz=0}
        if(it.s<=o.s+.7&&it.s>=p0-.7&&(mag||Math.abs(it.x-o.x)<1&&Math.abs(it.cy-o.y-.95)<1.25)){a.got=a.done=true;o.c++;o.e=Math.min(1,o.e+.028);sfx.play('eat');spark(a.mx!=null?a.mx:it.x,it.cy+.3,-.3,3,[0xffd21f,0xffffff,0xffa51f],5)}else if(it.s<o.s-2)a.done=true;continue}
      if(it.s>o.s+.32)continue;
      if(it.e<o.s-.32){a.done=true;if(!a.fl&&!a.hit&&(it.t!=='ramp')&&!it.cont){var L=it.l;if(o.m!==3&&(L===o.lane&&o.laneT>.3&&o.actT<.34&&(it.t==='low'||it.t==='high')||L===o.from&&L!==o.lane&&o.laneT<.3+(it.e-it.s)/o.v))near()}continue}
      if(a.fl||a.hit||Math.abs(it.x-o.x)>1.05||o.m===3)continue;
      var top=it.t==='train'?ROOF:it.t==='truck'?2.34:it.t==='low'?.6:2.75;
      if(it.t==='ramp'){if(ROOF*clamp((o.s-it.s)/3.8,0,1)-o.y>.95&&o.laneT<.4&&o.from!==o.lane)bump(a);continue}
      if(o.y>=top-.5&&it.t!=='high'||o.y>=top-.2)continue;
      if(it.t==='low'&&o.y>.42)continue;
      if(it.t==='high'&&(o.m===2||o.fk===3&&o.fnT<.42&&o.y<.2))continue;
      if(o.dash>0||o.safe>0&&o.dash===0&&o.e<1&&o.safe>.01||pv('god')){smash(a);continue}
      if((it.cont||o.s-it.s>.9)&&o.laneT<.4&&o.from!==o.lane){if(bump(a))return;continue}
      return crash()}
    var b=biomeAt(o.s+18);if(b!==o.bio){o.bio=b;title(b);sfx.play('win')}
    if(o.t-dt<.9&&o.t>=.9)title(0);
  }
  function smash(a){var it=a.it;a.fl={t:0,x:it.x,y:0,s:it.s,vx:(it.x-me.x||Math.random()-.5)*4+(Math.random()-.5)*7,vy:9+Math.random()*4,vs:me.v*1.25,r:(Math.random()-.5)*12};a.done=true;me.style+=10;shake=Math.max(shake,.5);spark(it.x,1.2,-.5,18,[0xffffff,0x57e6ff,0xffd21f],11);puff(it.x,.6,-.5,8,6,.4);sfx.play('crash')}
  function bump(a){if(me.stun>0){crash();return true}me.stun=2.4;var l=me.lane;me.lane=me.from;me.from=l;me.laneT=9;flip(5);shake=.6;a.hit=0;me.safe=.0;spark(me.x,1.2,0,12,[0xffffff,0xffd21f],7);sfx.play('hurt');say(tr('Ouf ! Attention…'),'#ff6a4a');return false}
  /* pouvoirs d'admin (pouvoirs.js) */
  function pv(k){return !!PP.pouv&&PP.pouv.on('run',k)}
  function crash(){
    sfx.play('crash');var o=me;o.m=5;o.dash=0;o.dead=true;flash=1;shake=1;clearFx();gauge(0,false);spark(o.x,o.y+1.2,-.4,34,[0xe2361b,0xffd21f,0xffffff],12);puff(o.x,o.y+.5,-.2,12,6,.4);
    var sc=score(o),best=PP.store('rn-best');if(PP.score)PP.score('rn-best',sc);if(sc>best){best=sc;PP.store('rn-best',sc);$('rn-best').textContent=sc;PP.refreshHi()}
    o.end=sc;o.best=best;ending=1.25;if(mp.on())send()}
  /* après la chute : résultat en solo, ou on suit ceux qui courent encore dans le salon */
  function finish(){
    var o=me,n=o.c;$('rn-title').textContent='Crash !';$('rn-msg').textContent=Math.floor(o.s)+' m et '+n+' pièce'+(n>1?'s':'')+(o.style?', '+o.style+' de style':'')+' : '+o.end+' points. Record : '+o.best+'.';
    $('rn-start').textContent='Recourir';$('rn-start').hidden=false;$('rn-ov').hidden=false;
    if(mp.on()){$('rn-start').hidden=!net.isHost;$('rn-start').textContent='Relancer pour tout le salon';onlineEnd();if(alive().length)return look()}
    running=false;try{$('rn-start').focus({preventScroll:true})}catch(e){}}

  /* ================= Salon ================= */
  var sendT=0,won=false,barEl=null,hud={};
  function r2(v){return Math.round(v*100)/100}
  function send(){var o=me;if(!o)return;net.relay({g:'run',d:o.end||score(o),dead:!!o.dead,p:[r2(o.s),r2(o.x),r2(o.y),r2(o.vx),r2(o.vy),r2(o.v),o.m,o.fn,o.fk,o.dash>0?1:0,o.c,r2(o.e),r2(o.t),seed,o.dive?1:0]})}
  function alive(){return Object.keys(others).filter(function(k){var o=others[k];return !o.dead&&o.v&&o.v.seed===seed})}
  /* position des autres : rejouée avec un léger retard pour rester fluide même si le réseau saccade */
  function playOthers(dt){Object.keys(others).forEach(function(id){var o=others[id],b=o.buf;if(!b||!b.length)return;var l=b[b.length-1],tg=l[12]-.14;if(o.pt==null||Math.abs(tg-o.pt)>.7)o.pt=tg;else o.pt+=dt+(tg-o.pt)*Math.min(1,dt*2.5)-dt*.0;
      while(b.length>2&&b[1][12]<=o.pt)b.shift();var p=b[0],q=b[1]||p,sp=q[12]-p[12],k=sp>0?(o.pt-p[12])/sp:0,ex=0;if(k>1){ex=Math.min(.25,o.pt-q[12]);k=1}k=clamp(k,0,1);var z=k>.5?q:p,v=o.v||(o.v={});
      v.s=lerp(p[0],q[0],k)+ex*q[5];v.x=lerp(p[1],q[1],k);v.y=lerp(p[2],q[2],k);v.vx=lerp(p[3],q[3],k);v.vy=z[4];v.v=lerp(p[5],q[5],k);v.m=o.dead?5:z[6];v.fn=z[7];v.fk=z[8];v.dash=z[9];v.c=z[10];v.e=z[11];v.seed=z[13];v.dive=!!z[14]})}
  function rows(){var L=[{n:net.me.name,s:me?me.end||score(me):0,dead:!me||!!me.dead,me:1}];Object.keys(others).forEach(function(k){L.push(others[k])});return L.sort(function(a,b){return b.s-a.s})}
  function board(){var L=rows(),el=$('rn-board');if(!el){el=document.createElement('div');el.id='rn-board';el.className='live-board';stage.appendChild(el)}
    el.innerHTML=L.map(function(r,i){return '<div class="'+(r.me?'me ':'')+(r.dead?'out':'')+'"><b>'+(i+1)+'</b>'+PP.esc(r.n)+'<span>'+r.s+'</span></div>'}).join('');return L}
  function onlineEnd(){if(!me||!me.dead)return;var L=board(),all=L.every(function(r){return r.dead});
    $('rn-title').textContent=all?(L[0].me?'Tu gagnes la course !':L[0].n+' gagne la course'):'Crash ! On attend les autres';if(all&&L[0].me&&L.length>1&&!won){won=true;PP.stat('run','win')}
    $('rn-msg').innerHTML=L.map(function(r,i){return (i+1)+'. '+PP.esc(r.n)+' — '+r.s+(r.dead?'':' (en course)')}).join('<br>')}
  function look(id){
    var A=alive();if(!A.length)return stopLook();if(!id||A.indexOf(id)<0)id=A.sort(function(a,b){return others[b].s-others[a].s})[0];
    var ch=!watch||watch.id!==id;stage.classList.add('rg-on');if(!ch)return;watch={id:id,out:0};var v=others[id].v;clearFx();setCourse(seed,v.s);setRunner(avOf(id));camera(v,1,true);bar()}
  /* même barre que les autres jeux (regarde.css) */
  function bar(){if(!barEl){barEl=document.createElement('div');barEl.className='rg';barEl.innerHTML='<div class="rg-bar" role="status"><button type="button" data-d="-1" aria-label="Joueur précédent">‹</button><span class="rg-nom"></span><button type="button" data-d="1" aria-label="Joueur suivant">›</button></div>';stage.appendChild(barEl);
      barEl.addEventListener('click',function(e){var b=e.target.closest('[data-d]'),A=alive().sort();if(!b||!A.length)return;look(A[(A.indexOf(watch&&watch.id)+ +b.dataset.d+A.length)%A.length])})}
    barEl.hidden=!watch;if(watch){barEl.querySelector('.rg-nom').innerHTML='<i></i>En direct <b>'+PP.esc(others[watch.id].n)+'</b>';barEl.classList.toggle('rg-plus',alive().length>1)}}
  function stopLook(){watch=null;stage.classList.remove('rg-on');if(barEl)barEl.hidden=true;gauge(0,false);running=false}
  function watchStep(dt){var o=others[watch.id];if(!o){onlineEnd();return alive().length?look():stopLook()}var v=o.v;
    act.forEach(function(a){var it=a.it;if(a.done)return;if(it.t==='coin'){if(it.s<v.s+.4){a.done=true;if(it.s>v.s-2&&(v.dash||Math.abs(it.x-v.x)<1.05&&Math.abs(it.cy-v.y-.95)<1.3)){a.got=true;spark(it.x,it.cy+.3,-.3,3,[0xffd21f,0xffffff],5)}}return}
      if(v.dash&&it.t!=='wall'&&it.t!=='ramp'&&it.s<v.s+.4&&it.e>v.s&&Math.abs(it.x-v.x)<1.05&&v.y<1.8){a.done=true;a.fl={t:0,x:it.x,y:0,s:it.s,vx:5,vy:10,vs:v.v*1.25,r:6};spark(it.x,1.2,-.5,18,[0xffffff,0x57e6ff,0xffd21f],11);shake=.4}});
    if(o.dead){v.m=5;v.v=0;if(!watch.out){watch.out=1e-3;flash=1;shake=.8;spark(v.x,v.y+1.2,-.4,30,[0xe2361b,0xffd21f,0xffffff],12);sfx.play('crash')}watch.out+=dt;if(watch.out>1.4){onlineEnd();return alive().length?look():stopLook()}}
    gauge(v.e||0,!o.dead);return true}

  /* ================= Boucle ================= */
  function show(v,dt){var mv=(v.m===5?0:v.v)*dt;drawWorld(v,dt);drawRunner(v,dt);drawGhosts(v,dt,watch&&watch.id);particles(dt,mv);camera(v,dt)}
  function texts(){var o=me,fd=Math.floor(o.s);if(fd!==hud.d){hud.d=fd;$('rn-score').textContent=fd}if(o.c!==hud.c){hud.c=o.c;$('rn-coins').textContent=o.c}}
  var boardT=0;
  function loop(t){
    if(!running)return;var dt=last?clamp((t-last)/1000,0,.05):0;last=t;clock+=dt;
    if(mp.on()){playOthers(dt);sendT-=dt;if(!me.dead&&sendT<=0){sendT=.066;send()}boardT-=dt;if(boardT<=0){boardT=.25;stale();board()}}
    if(watch){if(watchStep(dt)&&watch)show(others[watch.id].v,dt)}
    else{var g=dt;if(ending>0){ending-=dt;g=dt*(ending>.75?.3:.85);me.v*=Math.exp(-g*5);if(ending>.45)me.s-=g*4.5;if(ending<=0){ending=0;finish();if(watch||!running){if(running)raf=requestAnimationFrame(loop);return}}}
      else{/* petits pas fixes : mêmes sauts à 30 ou 144 images par seconde */var n=Math.max(1,Math.ceil(dt/.012));for(var i=0;i<n&&me.m!==5;i++)step(dt/n)}
      texts();if(!me.dead)gauge(me.e,true);show(me,g)}
    if(!running){render();return}
    render();raf=requestAnimationFrame(loop)}
  /* un joueur parti, ou muet depuis longtemps (onglet fermé), ne bloque pas la fin de la course */
  function stale(){var ch=false;Object.keys(others).forEach(function(id){var o=others[id];if(!net.players.some(function(p){return p.id===id})){delete others[id];ch=true}else if(!o.dead&&performance.now()-o.at>12000){o.dead=true;ch=true}});if(ch){if(me&&me.dead&&!ending)onlineEnd();if(watch)bar()}}
  setInterval(function(){if(PP.cur()==='run'&&mp.on()&&me&&me.dead&&!running)stale()},2000);

  function idle(){ /* écran d'accueil du jeu : le perso prêt à partir, devant le soleil */
    if(!init())return;others={};watch=null;ending=0;stage.classList.remove('rg-on');if(barEl)barEl.hidden=true;clearFx();gauge(0,false);seed=7;me=fresh();me.idle=true;me.v=0;me.intro=0;setCourse(seed,0);setRunner(PP.perso.get());fx=[];sps=[];M4.makeScale(0,0,0);for(var i=0;i<NF;i++)puffI.setMatrixAt(i,M4);for(i=0;i<NS;i++)sparkI.setMatrixAt(i,M4);camS=null;lines=flash=shake=0;hud={};$('rn-score').textContent=$('rn-coins').textContent=0;
    for(i=0;i<20;i++)show(me,.05);render()}
  function cut(){try{var c=PP.perso.portrait(PP.perso.get(),256),d=document.createElement('canvas');d.width=512;d.height=300;d.getContext('2d').drawImage(c,60,52,392,230,0,0,512,300);cutPic=d.toDataURL('image/jpeg',.85)}catch(e){cutPic=''}}
  function start(sd){
    if(!init())return;won=false;cancelAnimationFrame(raf);seed=typeof sd==='number'?sd:1+Math.floor(Math.random()*2e9);
    if(mp.on()){others={};net.players.forEach(function(q){if(q.id!==net.me.id)others[q.id]={n:q.name,s:0,dead:false,at:performance.now()}});if(net.isHost)net.broadcast({t:'run-go',seed:seed})}
    var bd=$('rn-board');if(bd&&!mp.on())bd.remove();
    watch=null;ending=0;stage.classList.remove('rg-on');if(barEl)barEl.hidden=true;clearFx();me=fresh();setRunner(PP.perso.get());setCourse(seed,0);camS=null;fx.forEach(function(p){if(p)p.t=9});sps.forEach(function(p){if(p)p.t=9});flash=shake=lines=0;hud={};sendT=boardT=0;D.ok=null;
    $('rn-ov').hidden=true;running=true;last=0;raf=requestAnimationFrame(loop);sfx.play('go')}
  net.on(function(m){
    if(PP.cur()!=='run'||!mp.on())return;
    if(m.t==='run-go'&&!net.isHost){start(typeof m.seed==='number'?m.seed:1);return}
    if(m.t==='rel'&&m.d&&m.d.g==='run'&&typeof m.from==='string'){var pl=net.players.filter(function(q){return q.id===m.from})[0],o=others[m.from]||pl&&(others[m.from]={n:pl.name}),was;if(!o)return;was=o.dead;o.s=+m.d.d||0;o.dead=!!m.d.dead;o.at=performance.now();
      var p=m.d.p;if(Array.isArray(p)&&p.length>=15&&p.every(function(x){return typeof x==='number'&&isFinite(x)})){if(o.buf&&o.buf.length&&(o.buf[0][13]!==p[13]||p[12]<o.buf[o.buf.length-1][12]-1)){o.buf=[];o.pt=null}(o.buf=o.buf||[]).push(p);if(o.buf.length>40)o.buf.shift()}
      if(me&&me.dead&&!ending&&(o.dead!==was||!running)){if(watch&&watch.id===m.from&&o.dead)return;onlineEnd()}else if(me&&me.dead&&!ending)onlineEnd()}
  });

  /* ================= Commandes ================= */
  $('rn-start').addEventListener('click',function(){start()});
  var pad=$('rn-pad');
  pad.addEventListener('pointerdown',function(e){var b=e.target.closest('[data-k]');if(b){e.preventDefault();key(b.dataset.k)}});['pointerup','pointercancel','pointerleave'].forEach(function(n){pad.addEventListener(n,release)});
  document.addEventListener('keydown',function(e){if(PP.cur()!=='run'||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||''))return;var k={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',q:'L',a:'L',d:'R',z:'U',w:'U',s:'D',' ':'U',Shift:'X',e:'X'}[e.key.length===1?e.key.toLowerCase():e.key];if(!k||!running||!me||me.dead)return;e.preventDefault();if(!e.repeat&&!PP.isPaused())key(k)});
  document.addEventListener('keyup',function(e){if(e.key==='ArrowDown'||e.key.toLowerCase()==='s')release()});
  /* au doigt : le mouvement part dès que le doigt glisse, sans attendre qu'il se lève ; deux petits coups = Éclair */
  var t0=null,tap=0;
  cv.addEventListener('touchstart',function(e){var t=e.touches[0];t0={x:t.clientX,y:t.clientY,used:false}},{passive:true});
  cv.addEventListener('touchmove',function(e){if(!t0||t0.used)return;var t=e.touches[0],dx=t.clientX-t0.x,dy=t.clientY-t0.y;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;t0.used=true;key(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'))},{passive:true});
  cv.addEventListener('touchend',function(){if(t0&&!t0.used){var n=performance.now();if(n-tap<320){key('X');tap=0}else tap=n}t0=null;release()});
  PP.games.run={regarde:true,open:function(){cut();idle();$('rn-start').hidden=false;$('rn-title').textContent='Néon Rush';$('rn-start').textContent='Courir';$('rn-ov').hidden=false;mp.lobby('rn','Néon Rush')},
    close:function(){running=false;cancelAnimationFrame(raf);watch=null;ending=0;stage.classList.remove('rg-on');if(barEl)barEl.hidden=true;if(D.x){clearFx();gauge(0,false)}me=null;others={}}};
})();

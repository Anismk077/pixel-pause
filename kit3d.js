/* Pixel Pause — boîte à outils des mini-jeux 3D refaits (23/12/2026), au-dessus de PP.mini et PP.M3.
   K3.game({...}) = PP.mini({three:true,...}) avec en plus : particules, textes flottants, ciel en dégradé,
   eau animée, jauges affichées DANS le jeu (donc visibles en plein écran) et caméra d({view}).
   d.view(S,C,k) place la caméra ; k = 1 au départ (placée d'un coup), sinon une valeur de lissage. */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!M3||!T)return;
  var K3={};PP.K3=K3;
  K3.RED=0xe2361b;K3.YEL=0xf3c623;K3.BLU=0x3fa9ff;K3.GRN=0x3fe09a;K3.CR=0xf1ece2;K3.INK=0x141210;K3.WOOD=0x9a6a42;K3.PUR=0xa46bff;K3.ORA=0xff8a3d;K3.WHITE=0xffffff;

  /* ---------- déclaration d'un jeu ---------- */
  K3.game=function(d){
    var init=d.init,step=d.step,close=d.close;d.three=true;
    d.init=function(S,C){S.C=C;S.fx3=null;S.lab=[];S.water=null;K3.ui(S,C);init(S,C);parts(S);d.view(S,C,1)};
    d.step=function(S,C,dt){step(S,C,dt);if(!S.scene)return;tick(S,dt);d.view(S,C,Math.min(1,dt*(d.camK||4)))};
    d.close=function(S,C){dropUi(C);if(close)close(S,C)};
    PP.mini(d)};

  /* ---------- informations dans l'image ---------- */
  var css=document.createElement('style');
  css.textContent='.k3{position:absolute;inset:0;pointer-events:none;z-index:1;font:700 14px "IBM Plex Mono",monospace;color:#f1ece2;overflow:hidden}'+
    '.k3>div{position:absolute;left:50%;transform:translateX(-50%);text-align:center}.k3 .k3-b{bottom:5%;width:min(46%,380px)}.k3 .k3-t{top:3%;max-width:92%}'+
    '.k3 .k3-l{left:2.5%;top:3%;transform:none;text-align:left}.k3 .tag{display:inline-block;background:#141210;padding:5px 11px;margin:0 3px 4px;border:2px solid #f1ece2}'+
    '.k3 .big{font:400 clamp(20px,3.6vw,38px)/1 Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.01em;text-shadow:2px 2px 0 #141210}'+
    '.k3 .bar{position:relative;height:20px;background:#141210;border:2px solid #f1ece2;margin-top:5px}.k3 .bar i{position:absolute;left:0;top:0;bottom:0;background:#f3c623}'+
    '.k3 .bar u{position:absolute;top:0;bottom:0;background:#3fe09a;opacity:.85}.k3 .bar s{position:absolute;top:-6px;bottom:-6px;width:4px;margin-left:-2px;background:#e2361b}'+
    '@media (max-width:700px){.k3{font-size:11px}.k3 .tag{padding:3px 7px;border-width:1px}.k3 .bar{height:13px}}';
  document.head.appendChild(css);
  function dropUi(C){if(C._k3){C._k3.remove();C._k3=null}}
  K3.ui=function(S,C){dropUi(C);var e=document.createElement('div');e.className='k3';e.innerHTML='<div class="k3-l"></div><div class="k3-t"></div><div class="k3-b"></div>';
    var ov=C.cv.parentNode.querySelector('.overlay');C.cv.parentNode.insertBefore(e,ov||null);C._k3=e;S.ui={l:e.children[0],t:e.children[1],b:e.children[2],c:{}}};
  /* où : 'l' en haut à gauche, 't' en haut, 'b' en bas ; on n'écrit que si le texte change */
  K3.say=function(S,w,h){var u=S.ui;if(u&&u.c[w]!==h){u.c[w]=h;u[w].innerHTML=h}};
  /* jauge : v rempli, [a,b] zone verte, n = curseur rouge */
  K3.bar=function(txt,v,zone,cur){function p(x){return (K.clamp(x,0,1)*100).toFixed(1)+'%'}
    return '<span class="tag">'+txt+'</span><div class="bar">'+(v!=null?'<i style="width:'+p(v)+'"></i>':'')+(zone?'<u style="left:'+p(zone[0])+';width:'+p(zone[1]-zone[0])+'"></u>':'')+(cur!=null?'<s style="left:'+p(cur)+'"></s>':'')+'</div>'};
  K3.hearts=function(n,max){var s='';for(var i=0;i<max;i++)s+='<i style="font-style:normal;opacity:'+(i<n?1:.25)+';color:#e2361b">♥</i>';return s};

  /* ---------- particules (un seul objet pour tout le jeu) ---------- */
  var NP=220,M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),SC=new T.Vector3(),CO=new T.Color(),EU=new T.Euler();
  function parts(S){var m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),NP);m.frustumCulled=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);for(var i=0;i<NP;i++){m.setMatrixAt(i,M.makeScale(0,0,0));m.setColorAt(i,CO.setHex(0xffffff))}S.scene.add(m);S.fx3={m:m,p:[],n:0}}
  /* o : n, sp (vitesse), up, g (gravité), s (taille), l (durée), sx/sz (dispersion) */
  K3.burst=function(S,x,y,z,col,o){var F=S.fx3;if(!F)return;o=o||{};var n=o.n||14,sp=o.sp||4;for(var i=0;i<n;i++){var a=Math.random()*6.283,v=sp*(.3+Math.random()*.7),k=F.n++%NP;
      F.p[k]={x:x+(Math.random()-.5)*(o.sx||0),y:y,z:z+(Math.random()-.5)*(o.sz||0),vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:(o.up==null?4:o.up)*(.5+Math.random()*.7),g:o.g==null?12:o.g,s:(o.s||.16)*(.6+Math.random()*.7),l:o.l||.8,m:o.l||.8,r:Math.random()*6};
      F.m.setColorAt(k,CO.setHex(Array.isArray(col)?col[i%col.length]:col))}F.m.instanceColor.needsUpdate=true};
  K3.CONF=[0xe2361b,0xf3c623,0x3fa9ff,0x3fe09a,0xa46bff];
  function tick(S,dt){var F=S.fx3,on=false,i;
    if(F){for(i=0;i<F.p.length;i++){var p=F.p[i];if(!p)continue;on=true;p.l-=dt;if(p.l<=0){F.p[i]=null;F.m.setMatrixAt(i,M.makeScale(0,0,0));continue}
        p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;var s=p.s*Math.min(1,p.l/p.m*2);M.compose(V.set(p.x,p.y,p.z),Q.setFromEuler(EU.set(p.r+p.l*4,p.r,p.l*3)),SC.set(s,s,s));F.m.setMatrixAt(i,M)}
      if(on)F.m.instanceMatrix.needsUpdate=true}
    S.lab=S.lab.filter(function(L){L.l-=dt;L.s.position.y+=dt*1.3;L.s.material.opacity=Math.min(1,L.l*2);if(L.l>0)return true;S.scene.remove(L.s);L.s.material.map.dispose();L.s.material.dispose();return false});
    if(S.water)S.water.uniforms.t.value+=dt}
  /* texte qui s'envole au-dessus de l'action */
  K3.sprite=function(txt,col,size){var c=document.createElement('canvas');c.width=512;c.height=128;var g=c.getContext('2d');g.font='400 84px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=16;g.strokeStyle='#141210';g.strokeText(txt,256,66);g.fillStyle=col||'#f3c623';g.fillText(txt,256,66);
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;var s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,toneMapped:false}));s.scale.set(4*(size||1),1*(size||1),1);s.renderOrder=9;return s};
  K3.label=function(S,x,y,z,txt,col,size){var s=K3.sprite(txt,col,size);s.position.set(x,y,z);S.scene.add(s);S.lab.push({s:s,l:1.1})};

  /* ---------- décor ---------- */
  K3.world=function(S,o){M3.world(S,o);K3.sky(S,o.top||0x4f9be0,o.sky||0xa9d6ef)};
  K3.sky=function(S,top,bot){var g=new T.SphereGeometry(190,20,14),p=g.attributes.position,c=[],a=new T.Color(),b=new T.Color();for(var i=0;i<p.count;i++){var k=K.clamp(p.getY(i)/110,0,1);a.setHex(bot).lerp(b.setHex(top),Math.pow(k,.7));c.push(a.r,a.g,a.b)}
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));var m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,toneMapped:false,depthWrite:false}));m.renderOrder=-9;S.scene.add(m);S.dome=m;return m};
  /* beaucoup d'objets pareils en un seul dessin : liste [{x,y,z,sx,sy,sz,rx,ry,rz,c}] */
  K3.inst=function(S,geo,col,list,o){o=o||{};var m=new T.InstancedMesh(geo,o.mat||new T.MeshStandardMaterial({color:col==null?0xffffff:col,roughness:o.r==null?.85:o.r}),list.length);
    list.forEach(function(e,i){K3.put(m,i,e);if(e.c!=null)m.setColorAt(i,CO.setHex(e.c))});m.castShadow=!o.noShadow;m.receiveShadow=true;m.frustumCulled=false;(o.par||S.scene).add(m);return m};
  K3.put=function(m,i,e){var s=e.s==null?1:e.s;M.compose(V.set(e.x||0,e.y||0,e.z||0),Q.setFromEuler(EU.set(e.rx||0,e.ry||0,e.rz||0)),SC.set(e.sx==null?s:e.sx,e.sy==null?s:e.sy,e.sz==null?s:e.sz));m.setMatrixAt(i,M);m.instanceMatrix.needsUpdate=true};
  K3.trees=function(S,list){var tr=[],a=[];list.forEach(function(t){var s=t[2]||1;tr.push({x:t[0],y:.7*s,z:t[1],s:s});a.push({x:t[0],y:1.9*s,z:t[1],s:s,c:0x4f8a3a},{x:t[0]+.45*s,y:2.5*s,z:t[1]+.2*s,s:s*.68,c:0x68a84c},{x:t[0]-.5*s,y:2.2*s,z:t[1]-.1*s,s:s*.6,c:0x5b9a45})});
    K3.inst(S,new T.CylinderGeometry(.14,.22,1.4,7),0x8a5a3a,tr);K3.inst(S,new T.IcosahedronGeometry(.95,1),null,a)};
  K3.clouds=function(S,n,y,z,w){var l=[];for(var i=0;i<n;i++){var x=(Math.random()-.5)*w,yy=y+Math.random()*y*.5,zz=z-Math.random()*20;for(var j=0;j<4;j++)l.push({x:x+(j-1.5)*2.2,y:yy+(j%2)*.7,z:zz+Math.random(),sx:2+Math.random(),sy:1+Math.random()*.6,sz:1.4})}
    return K3.inst(S,new T.IcosahedronGeometry(1,1),0xffffff,l,{noShadow:true,mat:new T.MeshBasicMaterial({color:0xffffff,fog:false,transparent:true,opacity:.9})})};
  /* public : petits bonshommes simples qui sautillent (K3.cheer à chaque image) */
  K3.crowd=function(S,pts){var cols=[0xe2361b,0xf3c623,0x3fa9ff,0x3fe09a,0xa46bff,0xff8a3d,0xf1ece2],sk=[0xf0c8a0,0xc98e62,0x8a5a3a,0xe0b088];S.cr={p:pts.map(function(p){return {x:p[0],y:p[1],z:p[2],o:Math.random()*6}})};
    S.cr.b=K3.inst(S,new T.CapsuleGeometry(.26,.5,3,8),null,S.cr.p.map(function(p,i){return {x:p.x,y:p.y+.5,z:p.z,c:cols[(i*5+(i>>2))%7]}}),{noShadow:true});S.cr.h=K3.inst(S,new T.SphereGeometry(.21,10,8),null,S.cr.p.map(function(p,i){return {x:p.x,y:p.y+1.2,z:p.z,c:sk[(i*3)%4]}}),{noShadow:true});S.cr.k=.15};
  K3.cheer=function(S,dt){var c=S.cr;if(!c)return;c.k+=(.12-c.k)*Math.min(1,dt*.8);c.p.forEach(function(p,i){var h=Math.abs(Math.sin(S.t*(5+i%3)+p.o))*c.k;K3.put(c.b,i,{x:p.x,y:p.y+.5+h,z:p.z});K3.put(c.h,i,{x:p.x,y:p.y+1.2+h*1.1,z:p.z})})};
  /* eau : grande surface avec reflets dessinés, qui se fond dans la couleur de l'horizon */
  K3.water=function(S,o){var u={t:{value:0},a:{value:new T.Color(o.c||0x2f8fc0)},b:{value:new T.Color(o.l||0x9fe0f0)},f:{value:new T.Color(o.far||0xa9d6ef)},d:{value:o.fade||70},off:{value:new T.Vector2()}};
    var m=new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:'uniform float t,d;uniform vec3 a,b,f;uniform vec2 off;varying vec3 w;void main(){vec2 p=(w.xz+off)*.55;float n=sin(p.x*1.9+t*.9+sin(p.y*2.3+t*.6)*1.6)+sin(p.y*5.2-t*1.1+sin(p.x*1.3-t*.4)*2.1);float k=smoothstep(1.62,1.78,n)*(1.-smoothstep(.1,.75,distance(w,cameraPosition)/d));vec3 c=mix(a*(1.+n*.04),b,k*.5);c=mix(c,f,smoothstep(.25,1.,distance(w,cameraPosition)/d));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
    var e=new T.Mesh(new T.PlaneGeometry(o.w||200,o.h||200),m);e.rotation.x=-Math.PI/2;e.position.set(o.x||0,o.y||0,o.z||0);S.scene.add(e);S.water=m;return e};
  /* anneau au sol (cible, ombre portée…) */
  K3.ring=function(S,r,w,col,op){var m=new T.Mesh(new T.RingGeometry(r-w,r,36),new T.MeshBasicMaterial({color:col,transparent:true,opacity:op||.9,depthWrite:false,side:T.DoubleSide,toneMapped:false}));m.rotation.x=-Math.PI/2;S.scene.add(m);return m};
  K3.glow=function(S,col){var k='g'+col;if(!S.mats[k])S.mats[k]=new T.MeshBasicMaterial({color:col,toneMapped:false});return S.mats[k]};
  /* assis sur une chaise */
  K3.sit=function(p){if(!p.P)return;p.P.legs.forEach(function(l){l.rotation.x=1.5});p.P.knees.forEach(function(k){k.rotation.x=-1.5})};
  /* direction : flèches, ZQSD, ou doigt / souris maintenu (S.ptr = point visé au sol) */
  K3.dir=function(S,C,x,z){var d=M3.dir(C);if(d[0]||d[1]){S.ptr=null;return d}if(S.ptr){var dx=S.ptr.x-x,dz=S.ptr.z-z,l=Math.hypot(dx,dz);if(l>.35)return [dx/l,dz/l]}return [0,0]};
  K3.hold=function(S,t,x,y,C){if(t==='down')S.dn=true;if(t==='up'){S.dn=false;S.ptr=null}if(S.dn&&t!=='up')S.ptr=M3.ground(C,x,y,0)};
})();

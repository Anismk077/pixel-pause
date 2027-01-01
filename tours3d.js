/* Pixel Pause — Guerre des Tours : rendu 3D (arène, acteurs, effets, cartes et émotes).
   Ce fichier ne décide de rien dans la partie : il lit l'état S de tours.js (chez l'hôte comme chez l'invité) et l'affiche. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  if(!window.THREE||!window.TWP)return;
  var T=THREE,P=TWP,TP=P.TP,PI=Math.PI,K=40;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function lerp(a,b,k){return a+(b-a)*k}
  function wx(x){return (x-480)/K}
  function wz(y){return (y-240)/K}

  /* ---------- matière unique : couleur, brillance, métal et lumière par sommet, liseré clair, éclairs de dégâts ---------- */
  function hook(m,U,out){m.onBeforeCompile=function(s){s.uniforms.uF=U.f;s.uniforms.uT=U.t;s.uniforms.uK=U.k;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aM;varying vec4 vM;varying float vY;varying vec3 vO;');
      if(out)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 twN=normal;\n#ifdef USE_SKINNING\ntwN=objectNormal;\n#endif\nvM=aM;vY=position.y;vO=position;transformed+=twN*aM.w*'+(out).toFixed(4)+';');
      else s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vY=position.y;vO=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vM;varying float vY;varying vec3 vO;uniform vec4 uF;uniform vec4 uT;uniform float uK;float twH(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float twN3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(twH(i),twH(i+vec3(1,0,0)),f.x),mix(twH(i+vec3(0,1,0)),twH(i+vec3(1,1,0)),f.x),f.y),mix(mix(twH(i+vec3(0,0,1)),twH(i+vec3(1,0,1)),f.x),mix(twH(i+vec3(0,1,1)),twH(i+vec3(1,1,1)),f.x),f.y),f.z);}');
      if(out)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','if(vM.w<.5)discard;diffuseColor.rgb=mix(diffuseColor.rgb,uT.rgb*.35,uT.a);');
      else{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(P.LITE?'float tn=.5;':'float tn=twN3(vO*7.)*.6+twN3(vO*vec3(26.,9.,26.))*.4;')+'if(vM.x<.05)diffuseColor.rgb*=.9+.2*tn;if(uK>0.){float gl=dot(diffuseColor.rgb,vec3(.35,.5,.15));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.7,.27,.01),vec3(1.,.66,.06),clamp(gl*1.6+.15,0.,1.)),uK*.78);}').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(vM.y+(tn-.5)*.22,.05,1.),.3,uK*.7);').replace('#include <metalnessmap_fragment>','float metalnessFactor=max(vM.z,uK*.25);')
        .replace('#include <opaque_fragment>','vec3 vd=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,vd),0.,1.),2.6);outgoingLight+=(vec3(.75,.86,1.)*.34*(.35+.65*clamp(normal.y*.5+.5,0.,1.))+diffuseColor.rgb*.35)*fr;float wl=dot(normal,normalize((viewMatrix*vec4(-.38,.82,.43,0.)).xyz));outgoingLight+=diffuseColor.rgb*vec3(.34,.12,.05)*smoothstep(-.45,.05,wl)*(1.-smoothstep(.1,.6,wl));outgoingLight*=mix(.94,1.07,smoothstep(.12,.34,wl));outgoingLight+=diffuseColor.rgb*vM.x;outgoingLight=mix(outgoingLight,uT.rgb*(.45+.75*dot(outgoingLight,vec3(.4)))+uT.rgb*fr*.8,uT.a);outgoingLight+=uF.rgb*uF.a;\n#include <opaque_fragment>')}};
    m.customProgramCacheKey=function(){return 'tw'+(out||0)}}
  /* U : f éclat ajouté, t teinte (glace, or…) */
  function mats(thick){var U={f:{value:new T.Vector4(1,1,1,0)},t:{value:new T.Vector4(.6,.85,1,0)},k:{value:0}},m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:.42});hook(m,U,0);
    var o=new T.MeshBasicMaterial({color:0x17100e,side:T.BackSide});hook(o,U,thick||.022);return {m:m,o:o,U:U}}

  /* ---------- lumières et reflets ---------- */
  var ENV=null;
  function env(R,sc){return PP_REFLETS(R,'tours',faitEnv,sc)}
  function faitEnv(R){var s=new T.Scene(),g=new T.SphereGeometry(10,24,16),c=[],p=g.attributes.position,a=new T.Color(0xffffff),b=new T.Color(0x9fc4ea),d=new T.Color(0x6d6650),q=new T.Color();
    for(var i=0;i<p.count;i++){var y=p.getY(i)/10;q.copy(b);if(y>0)q.lerp(a,Math.pow(y,.7));else q.lerp(d,Math.min(1,-y*3));c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
    var l=new T.Mesh(new T.PlaneGeometry(6,4),new T.MeshBasicMaterial({color:new T.Color(5,4.6,4)}));l.position.set(-5,7,4);l.lookAt(0,0,0);s.add(l);
    var G=new T.PMREMGenerator(R),rt=G.fromScene(s,.03);G.dispose();return rt.texture}
  function lights(R,sc,o){o=o||{};R.toneMapping=T.NoToneMapping;env(R,sc);
    var h=new T.HemisphereLight(o.sky||0xdcebff,o.gnd||0x8a7a58,.85);sc.add(h);var s=new T.DirectionalLight(o.sun||0xfff0d2,2.2);s.position.set(-7,15,8);s.castShadow=true;s.shadow.mapSize.set(P.LITE?1024:2048,P.LITE?1024:2048);var c=s.shadow.camera;c.left=-15;c.right=15;c.top=10;c.bottom=-10;c.near=1;c.far=40;s.shadow.bias=-.0006;s.shadow.normalBias=.03;s.shadow.radius=3;sc.add(s);sc.add(s.target);return {h:h,s:s}}

  /* ==================== DÉCORS : 5 arènes ==================== */
  var TH=[
    {n:'Prairie',g:'#79b84a',g2:'#5e9c3a',g3:'#94cf5e',p:'#dcbf86',p2:'#b8935c',ps:'#efd9a6',w:[0x2f9be0,0x7fd6ff,0xf2fcff],sky:[0x5db4f0,0xd6f1ff],hemi:0xdcebff,gnd:0x8a8a58,sun:0xfff0d2,rk:0x9d978c,tree:'feuillu',fl:['#ffffff','#ffd23f','#ff8fb0','#b98cff'],hill:0x7cc05a},
    {n:'Forge',g:'#a98a58',g2:'#8a6c42',g3:'#c2a36c',p:'#d9b48a',p2:'#94694a',ps:'#ecd0aa',w:[0xf2571a,0xffb02e,0xfff2a8],lava:1,sky:[0xd97a45,0xffe0b0],hemi:0xffe6cc,gnd:0x9a6a48,sun:0xffdcae,rk:0x8a7468,tree:'forge',fl:['#e0c07a','#c98a4a'],hill:0xa87848},
    {n:'Glacier',g:'#dcebf5',g2:'#b9d3e6',g3:'#ffffff',p:'#a9bfd2',p2:'#7f9ab4',ps:'#cfe0ee',w:[0x2673b8,0x74c4ef,0xffffff],sky:[0x6fb0e6,0xeef8ff],hemi:0xe6f2ff,gnd:0x9fb8d0,sun:0xfff6e6,rk:0x9fb2c6,tree:'sapin',fl:['#9fd8ff','#ffffff'],hill:0xe8f3fb},
    {n:'Volcan',g:'#6a5452',g2:'#4e3c3e',g3:'#836a62',p:'#a98468',p2:'#6e4f42',ps:'#c7a184',w:[0xe23c12,0xff9a1e,0xffe98a],lava:1,sky:[0x7a2f3a,0xffa060],hemi:0xffd8c4,gnd:0x7a4a3a,sun:0xffd0a0,rk:0x5e5054,tree:'volcan',fl:['#ff8a3a','#ffc24a'],hill:0x5a4144},
    {n:'Ciel',g:'#b7d2f7',g2:'#94b5ea',g3:'#e9f3ff',p:'#fff0c4',p2:'#dcb866',ps:'#fffbe8',w:[0x8fb8ff,0xd9ebff,0xffffff],sky:[0x4a7ce0,0xffe6f4],hemi:0xeef4ff,gnd:0xb4bfe8,sun:0xfff2dc,rk:0xe6dcc4,tree:'ciel',fl:['#ffd23f','#ffb0d8','#ffffff'],hill:0xf2f7ff}];
  function rnd(seed){var s=seed;return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}}
  var GX=17,Z0=-11.5,Z1=8.5,LN=[-2.5,2.5],BK=.66;
  function groundTex(A,md,low){var W=low?1536:2720,H=Math.round(W*(Z1-Z0)/(GX*2)),k=W/(GX*2),cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d'),R=rnd(77),i,j;
    function X(x){return (x+GX)*k}function Y(z){return (z-Z0)*k}
    g.fillStyle=A.g;g.fillRect(0,0,W,H);
    for(i=0;i<260;i++){var x=R()*W,y=R()*H,r=(.5+R()*1.8)*k,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%2?A.g2:A.g3);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.2;g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}g.globalAlpha=1;
    /* pelouse tondue en damier doux sur le terrain */
    for(i=-11;i<11;i++)for(j=-5;j<5;j++){g.fillStyle=(i+j)&1?'rgba(255,255,255,.075)':'rgba(20,30,10,.045)';g.fillRect(X(i),Y(j),k+1,k+1)}
    function blob(pts,f){g.beginPath();pts.forEach(function(p,n){var q=pts[(n+1)%pts.length],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];n?g.quadraticCurveTo(p[0],p[1],m[0],m[1]):g.moveTo(m[0],m[1])});var p=pts[0],q=pts[1];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);g.fillStyle=f;g.fill()}
    /* chemins de terre aux bords irréguliers, avec des dalles */
    function path(x0,z0,x1,z1,w){var L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/.35),dx=(x1-x0)/L,dz=(z1-z0)/L;[[.13,A.p2],[0,A.p]].forEach(function(l,q){var a=[],b=[];var S=rnd(5+q+Math.round(x0*9+z0*31));for(var i=0;i<=n;i++){var t=i/n*L,o=w+l[0]+(S()-.5)*.13;a.push([X(x0+dx*t-dz*o),Y(z0+dz*t+dx*o)]);o=w+l[0]+(S()-.5)*.13;b.unshift([X(x0+dx*t+dz*o),Y(z0+dz*t-dx*o)])}blob(a.concat(b),l[1])});
      for(i=0;i<n*3.2;i++){var t=R()*L,o=(R()-.5)*w*1.75,sx=X(x0+dx*t-dz*o),sy=Y(z0+dz*t+dx*o),r=(.07+R()*.1)*k;g.save();g.translate(sx,sy);g.rotate(R()*3);g.fillStyle=A.p2;g.globalAlpha=.55;g.beginPath();g.ellipse(0,r*.18,r*1.08,r*.8,0,0,7);g.fill();g.globalAlpha=1;g.fillStyle=R()<.5?A.ps:A.p;g.beginPath();g.ellipse(0,0,r,r*.72,0,0,7);g.fill();g.restore()}}
    var td=md==='td',e=td?10.4:9.2;LN.forEach(function(z){path(-e,z,-.5,z,.46);path(.5,z,e,z,.46)});if(!td){[-1,1].forEach(function(s){path(s*9.2,LN[0],s*9.2,LN[1],.46);path(s*4.2,LN[0],s*4.2,LN[1],.3)})}
    /* bords de l'eau */
    [-1,1].forEach(function(s){for(i=0;i<3;i++){g.fillStyle=[A.p2,A.p,A.ps][i];g.globalAlpha=[.8,.8,.55][i];var a=[],q=rnd(9+i),n=60;for(j=0;j<=n;j++)a.push([X(s*(BK+.34-.12*i+(q()-.5)*.16)),Y(Z0+(Z1-Z0)*j/n)]);a.push([X(s*.2),Y(Z1)]);a.push([X(s*.2),Y(Z0)]);g.beginPath();a.forEach(function(p,m){m?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.fill()}g.globalAlpha=1});
    /* places dallées sous les tours, anneau aux couleurs du camp */
    function plaza(x,z,r,t){var c=t?'#e8442c':'#3a86ff',cx=X(x),cy=Y(z),R0=r*k;g.fillStyle='rgba(30,20,10,.25)';g.beginPath();g.ellipse(cx,cy+R0*.06,R0*1.1,R0*1.08,0,0,7);g.fill();g.fillStyle='#8f897d';g.beginPath();g.arc(cx,cy,R0*1.04,0,7);g.fill();for(var q=0;q<3;q++){var n=[18,13,8][q],ra=R0*[.88,.62,.36][q],w=R0*.25;for(i=0;i<n;i++){var a0=(i+.05+q*.4)/n*PI*2,a1=(i+.95+q*.4)/n*PI*2;g.beginPath();g.arc(cx,cy,ra+w/2-2,a0,a1);g.arc(cx,cy,ra-w/2+1,a1,a0,true);g.closePath();g.fillStyle=['#cfc8ba','#bdb6a8','#d9d3c6'][(i*7+q)%3];g.fill()}}g.strokeStyle=c;g.lineWidth=R0*.075;g.beginPath();g.arc(cx,cy,R0*1.02,0,7);g.stroke()}
    if(!td)[-1,1].forEach(function(s){var t=s>0?1:0;plaza(s*7.25,LN[0],.98,t);plaza(s*7.25,LN[1],.98,t);plaza(s*9.375,0,1.35,t)});
    else [-1,1].forEach(function(s){var x0=X(s>0?10.35:-11.2),w=.85*k;g.fillStyle=s>0?'#e8442c':'#3a86ff';g.fillRect(x0,Y(-5.1),w,10.2*k);g.fillStyle='rgba(255,255,255,.85)';for(i=0;i<12;i++){g.save();g.beginPath();g.rect(x0,Y(-5.1),w,10.2*k);g.clip();g.beginPath();var yy=Y(-5.4+i*.95);g.moveTo(x0,yy);g.lineTo(x0+w,yy+w*.6);g.lineTo(x0+w,yy+w*1.05);g.lineTo(x0,yy+w*.45);g.fill();g.restore()}g.fillStyle='#fff';g.fillRect(X(s*10.32)-3,Y(-5.1),6,10.2*k)});
    /* halo de camp */
    [-1,1].forEach(function(s){var gg=g.createLinearGradient(X(s*11),0,X(s*3),0);gg.addColorStop(0,s>0?'rgba(240,64,42,.2)':'rgba(47,125,255,.2)');gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;g.fillRect(s<0?X(-11):X(3),Y(-5.1),8*k,10.2*k)});
    /* brins d'herbe et fleurs */
    for(i=0;i<2600;i++){x=R()*W;y=R()*H;var ux=x/k-GX,uz=y/k+Z0;if(Math.abs(ux)<1.1||LN.some(function(z){return Math.abs(uz-z)<.62&&Math.abs(ux)<e+.4})||Math.abs(Math.abs(ux)-9.3)<1.5&&Math.abs(uz)<2.6)continue;var h=(.06+R()*.09)*k;g.strokeStyle=i%2?A.g3:A.g2;g.globalAlpha=.75;g.lineWidth=k*.022;g.lineCap='round';for(j=-1;j<2;j++){g.beginPath();g.moveTo(x+j*h*.2,y);g.quadraticCurveTo(x+j*h*.3,y-h*.6,x+j*h*.62,y-h);g.stroke()}
      if(i%17===0){g.globalAlpha=1;var c2=A.fl[i%A.fl.length],fr=k*.035;for(j=0;j<5;j++){g.fillStyle=c2;g.beginPath();g.arc(x+Math.cos(j*1.257)*fr*1.2,y-h+Math.sin(j*1.257)*fr*1.2,fr*.8,0,7);g.fill()}g.fillStyle='#ffc62e';g.beginPath();g.arc(x,y-h,fr*.7,0,7);g.fill()}}g.globalAlpha=1;
    var t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;return t}

  /* petites pièces de décor, toutes fusionnées dans un seul maillage */
  function tree(M,k,x,z,s,R){var o=function(y){return [x,y*s,z]};
    if(k==='feuillu'){var c=[0x5fae3e,0x4f9a36,0x7cc64c][Math.floor(R()*3)],c2=[0x8bd65a,0x6fbe48][Math.floor(R()*2)];M.tub([[x,0,z,.16*s],[x+.03*s,.5*s,z,.11*s],[x,1*s,z,.1*s]],0x7a4c2c,'root',{seg:7});[[0,1.35,0,.62],[-.42,1.12,.12,.42],[.42,1.18,.1,.44],[.1,1.05,.42,.4],[-.05,1.78,-.05,.44],[0,1.2,-.4,.42]].forEach(function(b,i){M.sph(x+b[0]*s,b[1]*s,z+b[2]*s,b[3]*s,b[3]*.88*s,b[3]*s,i===4||i===0?c2:c,'root',{seg:10,ro:.9})})}
    else if(k==='sapin'){M.tub([[x,0,z,.13*s],[x,.6*s,z,.1*s]],0x6a4630,'root',{seg:6});[[.35,.72,.75],[.8,.58,.7],[1.25,.42,.65],[1.65,.26,.55]].forEach(function(b){M.lof([[b[0]*s,b[1]*.55*s],[(b[0]+.04)*s,b[1]*s],[(b[0]+b[2])*s,.02]].map(function(r){return [r[0],r[1],r[1],x,z]}),0x2f7a5c,'root',{seg:9,ro:.9});M.lof([[(b[0]+.2)*s,b[1]*.3*s],[(b[0]+.22)*s,b[1]*.74*s],[(b[0]+b[2]+.03)*s,.02]].map(function(r){return [r[0],r[1],r[1],x,z]}),0xf6fbff,'root',{seg:9,ro:.7})})}
    else if(k==='forge'){if(R()<.5){M.lof([[0,.5],[.05,.52],[1.2,.34],[1.9,.28],[1.95,.36],[2.1,.36],[2.12,.24]].map(function(r){return [r[0]*s,r[1]*s,r[1]*s,x,z]}),0xb0563a,'root',{seg:12,ro:.9});M.sph(x,2.1*s,z,.2*s,.06*s,.2*s,0xff9a2a,'root',{gl:1.4,no:1});M.box(x,.4*s,z+.46*s,.4*s,.4*s,.1*s,.05*s,0xffa63a,'root',{gl:1})}else{P.rock(M,x,.4*s,z,1.0*s,.8*s,.9*s,0xa07a5e,'root',R()*9);P.rock(M,x+.5*s,.25*s,z+.3*s,.6*s,.5*s,.6*s,0x8a6650,'root',R()*9);M.tub([[x-.1*s,.8*s,z,.03],[x-.15*s,1.3*s,z,.02]],0x6a4630,'root',{seg:5})}}
    else if(k==='volcan'){if(R()<.55){M.tub([[x,0,z,.17*s],[x+.1*s,.6*s,z,.12*s],[x-.05*s,1.2*s,z,.07*s],[x+.2*s,1.7*s,z,.02*s]],0x2e2426,'root',{seg:6});M.tub([[x+.08*s,.7*s,z,.07*s],[x+.5*s,1.1*s,z+.1*s,.04*s],[x+.6*s,1.5*s,z,.01]],0x2e2426,'root',{seg:5});M.tub([[x,.95*s,z,.06*s],[x-.4*s,1.3*s,z,.03*s],[x-.5*s,1.6*s,z,.01]],0x2e2426,'root',{seg:5})}else{P.rock(M,x,.5*s,z,.9*s,1.1*s,.8*s,0x3e3236,'root',R()*9);M.tub([[x-.1*s,.9*s,z+.4*s,.02],[x+.05*s,.6*s,z+.44*s,.05],[x-.05*s,.2*s,z+.44*s,.02]],0xff7a1e,'root',{gl:1.3,no:1})}}
    else{if(R()<.5){M.lof([[0,.36],[.02,.38],[.12,.38],[.14,.26],[1.4,.22],[1.42,.34],[1.56,.36],[1.58,.1]].map(function(r){return [r[0]*s,r[1]*s,r[1]*s,x,z]}),0xfff6e2,'root',{seg:14,ro:.6});M.sph(x,1.72*s,z,.2*s,.2*s,.2*s,0xffc62e,'root',{me:.4,ro:.3})}else[[0,.3,0,.5],[-.45,.24,.05,.36],[.45,.26,.05,.38],[0,.62,-.05,.34]].forEach(function(b){M.sph(x+b[0]*s,b[1]*s,z+b[2]*s,b[3]*s,b[3]*.8*s,b[3]*s,0xffffff,'root',{seg:11,ro:1,gl:.1})})}}
  function staticMesh(fn,m){var M=new P.Mdl([['root',null,0,0,0]]);fn(M);if(!M.P.length)return new T.Group();var g=M.build(2.4),o=new T.Mesh(g,m.m),l=new T.Mesh(g,m.o);o.castShadow=o.receiveShadow=true;o.add(l);return o}
  /* rivière animée : vagues, écume aux berges ; lave selon l'arène */
  function riverMat(A){return new T.ShaderMaterial({uniforms:{t:{value:0},a:{value:new T.Color(A.w[0])},b:{value:new T.Color(A.w[1])},c:{value:new T.Color(A.w[2])},l:{value:A.lava?1:0}},vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;uniform float t,l;uniform vec3 a,b,c;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float s=mix(1.,.45,l);vec2 p=vec2(q.x*2.6,q.y*1.5-t*.9*s);float w=n(p+vec2(n(p*1.7+t*.3)*1.2,0.))*.65+n(p*2.3-vec2(t*.2,0.))*.35;vec3 o=mix(a,b,smoothstep(.35,.7,w));o=mix(o,c,smoothstep(.735,.765,w)*.85);float e=abs(q.x)+n(vec2(q.y*3.+t*.6*s,t*.4))*.09;o=mix(o,c,smoothstep(.6,.655,e)*.9);o=mix(o,b,smoothstep(.5,.6,e)*.5);o*=1.+l*.25*sin(t*2.+q.y);gl_FragColor=vec4(o,1.);\n#include <colorspace_fragment>\n}'})}

  /* tours : corps de pierre + drapeau articulé ; le garde est posé dessus */
  function banner(M,x,y,z,ry,k,t,b){var c=TP[t],q=new T.Matrix4().makeRotationY(ry);function at(a){var v=new T.Vector3(a[0]*k,a[1]*k,a[2]*k).applyMatrix4(q);return [x+v.x,y+v.y,z+v.z]}
    M.add(P.extr([[-.24,.34],[.24,.34],[.24,-.3],[0,-.44],[-.24,-.3]],.03,.02),c.m,b,{p:at([0,0,0]),r:[0,ry,0],s:k});M.add(P.rbox(.62,.07,.08,.03,1),P.GOLD,b,{p:at([0,.36,.01]),r:[0,ry,0],s:k,me:.4,ro:.35});[-1,1].forEach(function(s){M.add(P.rbox(.085,.28,.03,.012,1),0xfff3d8,b,{p:at([s*.08,.03,.045]),r:[0,ry,0],s:k,no:1})})}
  function stones(M,y0,y1,r0,r1,n,rows,b,seed,cols){for(var j=0;j<rows;j++)for(var i=0;i<n;i++){var a=(i+(j%2)*.5)/n*PI*2,t=(j+.5)/rows,r=r0+(r1-r0)*t,h=(y1-y0)/rows*.9,w=PI*2*r/n*.93,c=cols[(i*7+j*5+seed)%cols.length];M.add(P.rbox(w,h,.2,.045,1),c,b,{p:[Math.sin(a)*r,y0+(y1-y0)*t,Math.cos(a)*r],r:[0,a,0],ro:.9})}}
  var SC=[0xd8d1c2,0xc7bfae,0xb8b0a0,0xe3dccd];
  function flagB(M,x,y,z,t){M.tub([[x,y,z,.03],[x,y+.95,z,.025]],0x5e381b,'pole',{seg:6});M.sph(x,y+.98,z,.05,.05,.05,P.GOLD,'pole',{me:.5,ro:.3});M.add(P.rbox(.62,.36,.03,.014,3),TP[t].m,'flag',{p:[x+.33,y+.74,z],b2:'flag2',w:function(v){return P.sm(x+.15,x+.5,v.x)}})}
  P.reg('t0',function(t){var M=new P.Mdl([['root',null,0,0,0],['pole','root',-.42,1.5,-.42],['flag','pole',-.42,2.2,-.42],['flag2','flag',-.1,2.2,-.42]]),i,a;
    M.lof([[0,.74],[.03,.8],[.2,.78],[.24,.66]],0x8f897d,'root',{seg:20,ro:.95});M.lof([[.2,.55],[1.1,.5],[1.12,.3]],0x9a9385,'root',{seg:16,ro:.95});stones(M,.22,1.1,.56,.5,10,4,'root',1,SC);
    for(i=0;i<10;i++){a=i/10*PI*2;M.add(P.rbox(.1,.26,.3,.03,1),0x6e4426,'root',{p:[Math.sin(a)*.58,1.1,Math.cos(a)*.58],r:[.5,a,0]})}
    M.lof([[1.16,.5],[1.17,.78],[1.27,.8],[1.29,.76],[1.3,.2]],0x9a6234,'root',{seg:24});M.add(P.torus(.79,.035,6,28),TP[t].m,'root',{p:[0,1.22,0],r:[PI/2,0,0]});
    for(i=0;i<9;i++){a=(i+.5)/9*PI*2;M.add(P.rbox(.32,.3,.15,.045,1),SC[i%4],'root',{p:[Math.sin(a)*.73,1.42,Math.cos(a)*.73],r:[0,a,0],ro:.9})}
    banner(M,0,.72,.68,0,.9,t,'root');banner(M,(t?-1:1)*.68,.72,0,(t?-1:1)*PI/2,.9,t,'root');flagB(M,-.42,1.4,-.5,t);
    [-1,1].forEach(function(s){M.tub([[s*.42,.78,.52,.03],[s*.46,.98,.6,.045]],0x3a2a20,'root',{seg:6});M.sph(s*.46,1.06,.6,.06,.1,.06,0xffb02e,'root',{gl:1.5,no:1})});return M.build(1.9)});
  P.reg('t1',function(t){var c=TP[t],M=new P.Mdl([['root',null,0,0,0],['pole','root',-.6,2.0,-.75],['flag','pole',-.6,2.9,-.75],['flag2','flag',-.3,2.9,-.75]]),i,s;
    M.box(0,.12,0,2.0,.26,2.0,.08,0x8f897d,'root',{ro:.95});M.box(0,.8,0,1.5,1.3,1.5,.06,0x9a9385,'root',{ro:.95});
    for(var f=0;f<4;f++)for(var j=0;j<5;j++)for(i=0;i<4;i++){var a=f*PI/2,u=(i-1.5+(j%2?.25:-.1))*.36,y=.34+j*.25;if(Math.abs(u)>.66)continue;M.add(P.rbox(.34,.225,.12,.04,1),SC[(i*3+j*5+f)%4],'root',{p:[Math.cos(a)*u+Math.sin(a)*.75,y,-Math.sin(a)*u+Math.cos(a)*.75],r:[0,a,0],ro:.9})}
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q,n){var x=q[0]*.78,z=q[1]*.78;M.lof([[.1,.3],[1.55,.27],[1.6,.36],[1.78,.36],[1.8,.1]].map(function(r){return [r[0],r[1],r[1],x,z]}),SC[n],'root',{seg:14,ro:.9});[.5,.95,1.35].forEach(function(y){M.add(P.torus(.29,.02,5,14),0x8f897d,'root',{p:[x,y,z],r:[PI/2,0,0]})});M.lof([[1.76,.25],[1.78,.45],[1.84,.44],[2.1,.25],[2.45,.02]].map(function(r){return [r[0],r[1],r[1],x,z]}),c.m,'root',{seg:14,ro:.5});M.sph(x,2.46,z,.06,.06,.06,P.GOLD,'root',{me:.5,ro:.3});M.box(x,1.2,z+.27,.09,.24,.04,.02,0x2a211e,'root',{no:1})});
    M.box(0,1.5,0,1.75,.14,1.75,.05,0x9a6234,'root');for(f=0;f<4;f++)for(i=-1;i<2;i++){a=f*PI/2;M.add(P.rbox(.3,.28,.14,.045,1),SC[(i+f+4)%4],'root',{p:[Math.cos(a)*i*.4+Math.sin(a)*.82,1.68,-Math.sin(a)*i*.4+Math.cos(a)*.82],r:[0,a,0],ro:.9})}
    /* porte, écusson couronné */
    s=t?-1:1;M.add(P.rbox(.1,.78,.62,.05,1),0x5e381b,'root',{p:[s*.82,.62,0]});M.add(P.torus(.33,.06,7,16,PI),0x8f897d,'root',{p:[s*.84,.95,0],r:[0,PI/2,0]});[-.18,0,.18].forEach(function(z){M.box(s*.88,.62,z,.03,.74,.03,.01,P.GOLD,'root',{no:1})});
    banner(M,0,.92,.86,0,1.25,t,'root');M.add(P.extr([[-.2,0],[-.2,.16],[-.1,.08],[0,.2],[.1,.08],[.2,.16],[.2,0]],.05,.015),P.GOLD,'root',{p:[0,1.46,.9],me:.45,ro:.3});flagB(M,-.6,1.9,-.78,t);
    [-1,1].forEach(function(k){M.tub([[k*.5,.8,.82,.03],[k*.52,1.0,.9,.05]],0x3a2a20,'root',{seg:6});M.sph(k*.52,1.1,.9,.07,.12,.07,0xffb02e,'root',{gl:1.5,no:1})});return M.build(2.2)});
  P.reg('rub',function(t){var M=new P.Mdl([['root',null,0,0,0]]),R=rnd(31+t),i;for(i=0;i<20;i++){var a=R()*7,r=R()*.8;P.rock(M,Math.cos(a)*r,.08+(.8-r)*.35*R(),Math.sin(a)*r,.24+R()*.3,.2+R()*.2,.26+R()*.24,SC[i%4],'root',i,{r:[R(),R()*3,R()]})}for(i=0;i<4;i++){a=R()*7;M.tub([[Math.cos(a)*.2,.15,Math.sin(a)*.2,.05],[Math.cos(a)*.85,.3+R()*.35,Math.sin(a)*.85,.045]],0x5e381b,'root',{seg:6,sub:1})}M.add(P.rbox(.6,.03,.4,.012,1),TP[t].m,'root',{p:[.25,.42,.35],r:[.5,.4,.2]});return M.build(1.2)});
  P.reg('cour',function(){var M=new P.Mdl([['root',null,0,0,0]]);M.lof([[0,.3],[.01,.36],[.16,.38],[.17,.3]],P.GOLD,'root',{me:.5,ro:.25,seg:20});for(var i=0;i<5;i++){var a=i/5*PI*2;M.add(P.tube([[0,0,0,.1],[0,.3,0,.02]],6,1,.5),P.GOLD,'root',{p:[Math.sin(a)*.36,.14,Math.cos(a)*.36],r:[0,a,0],me:.5,ro:.25});M.sph(Math.sin(a)*.36,.5,Math.cos(a)*.36,.05,.05,.05,0xffffff,'root',{gl:.4});M.sph(Math.sin(a+.6)*.38,.09,Math.cos(a+.6)*.38,.045,.045,.045,i%2?0xf0402a:0x2f7dff,'root')}return M.build(.6)});

  /* ==================== LE MOTEUR ==================== */
  var G=null;/* tout l'état du rendu */
  /* bruitage placé dans le décor (gauche ou droite) */
  function snd(n,X,d,v){if(window.TWS)TWS.p(n,(X||0)/14,d||0,v)}
  var SW={tir:'bow',gar:'bow',gue:'gun',cap:'cannon',can:'cannon',mag:'magic',soi:'leaf',nec:'magic',yet:'snow',hor:'clock'},SH={cos:'punch',col:'heavy',spe:'slash',lan:'slash',pix:'slash',osl:'slash',frm:'bite',bel:'heavy',res:'punch'},AC={cos:0xfff0c0,spe:0xc79bff,col:0xffc890,lan:0xffffff,res:0xffe27a,osl:0xdfffd8,pix:0xffffff};
  function tex(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
  function init(C){if(G)return G;PP.ag.three(C,0x86c4ee);var R=C.R,sc=C.scene;while(sc.children.length)sc.remove(sc.children[0]);R.shadowMap.type=T.PCFSoftShadowMap;R.autoClear=true;
    G={C:C,R:R,sc:sc,cam:new T.PerspectiveCamera(26,16/9,.5,140),t:0,act:{},pool:{},seen:{},tw:[],proj:{},cp:new T.Vector3(),cl:new T.Vector3(),sh:0,cz:0,em:[null,null,null,null],q:'auto',hop:0,intro:9,mode:''};
    G.li=lights(R,sc);G.sm=mats(.03);
    /* ciel */
    G.sky=new T.Mesh(new T.SphereGeometry(90,24,14),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b;void main(){float h=clamp(normalize(p).y*2.6+.08,0.,1.);gl_FragColor=vec4(mix(b,a,pow(h,.7)),1.);\n#include <colorspace_fragment>\n}'}));sc.add(G.sky);
    /* ombre douce et anneau de camp sous chaque troupe */
    var sg=new T.PlaneGeometry(1,1);sg.rotateX(-PI/2);G.shT=tex(128,128,function(g){var r=g.createRadialGradient(64,64,8,64,64,60);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.6,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
    G.riT=tex(128,128,function(g){g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.arc(64,64,54,0,7);g.stroke();g.globalAlpha=.25;g.fillStyle='#fff';g.fill()});
    G.blob=new T.InstancedMesh(sg,new T.MeshBasicMaterial({map:G.shT,color:0x0c1408,transparent:true,opacity:.42,depthWrite:false}),140);G.blob.frustumCulled=false;G.blob.renderOrder=1;sc.add(G.blob);
    G.ring=new T.InstancedMesh(sg,new T.MeshBasicMaterial({map:G.riT,transparent:true,opacity:.75,depthWrite:false}),140);G.ring.setColorAt(0,new T.Color(1,1,1));G.ring.frustumCulled=false;G.ring.renderOrder=2;sc.add(G.ring);
    /* public de petits pixels dans les tribunes */
    var cm=new P.Mdl([['root',null,0,0,0]]);cm.box(0,.3,0,.5,.55,.42,.1,0xffffff,'root');[-1,1].forEach(function(s){cm.box(s*.11,.36,.215,.12,.16,.03,.02,0xffffff,'root',{gl:.4,no:1});cm.box(s*.1,.35,.235,.07,.1,.02,.01,0x17110f,'root',{no:1});cm.box(s*.29,.3,.02,.1,.2,.12,.04,0xffffff,'root')});cm.box(.02,.62,-.02,.2,.14,.18,.04,0xffffff,'root');
    G.crG=cm.build(1);G.cr=new T.InstancedMesh(G.crG,G.sm.m,96);G.cr.frustumCulled=false;G.cr.castShadow=false;G.crP=[];var rr=rnd(12),n=0;
    for(var row=0;row<3;row++)for(var i=0;i<30&&n<96;i++){var x=-11.6+i*.8+(row%2)*.35;if(Math.abs(x)<1.7)continue;if(rr()<.12)continue;G.crP.push({x:x,y:.28+row*.42,z:-6.75-row*.62,p:rr()*6.28,s:.82+rr()*.25,j:rr()});var c=new T.Color(x<0?[0x2f7dff,0x5fa4ff,0x2358c4,0x9cc8ff][Math.floor(rr()*4)]:[0xf0402a,0xff7a5c,0xc22a18,0xffb09c][Math.floor(rr()*4)]);if(rr()<.2)c.set([0xffd23f,0x8fd45a,0xb98cff,0xffffff][Math.floor(rr()*4)]);G.cr.setColorAt(n,c);n++}G.cr.count=n;sc.add(G.cr);
    /* particules : un seul tracé pour toutes */
    var N=1400,pg=new T.BufferGeometry();G.N=N;G.pp=new Float32Array(N*3);G.pc=new Float32Array(N*4);G.ps=new Float32Array(N*3);G.pd=[];for(i=0;i<N;i++)G.pd.push({l:0});G.pi=0;
    pg.setAttribute('position',new T.BufferAttribute(G.pp,3).setUsage(T.DynamicDrawUsage));pg.setAttribute('c',new T.BufferAttribute(G.pc,4).setUsage(T.DynamicDrawUsage));pg.setAttribute('s',new T.BufferAttribute(G.ps,3).setUsage(T.DynamicDrawUsage));
    G.pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{k:{value:1}},
      vertexShader:'attribute vec4 c;attribute vec3 s;varying vec4 vc;varying vec2 vs;uniform float k;void main(){vc=c;vs=s.yz;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=s.x<=0.?0.:clamp(s.x*k/-m.z,1.,420.);if(s.x<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
      fragmentShader:'varying vec4 vc;varying vec2 vs;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a;if(vs.x<.5){a=pow(max(0.,1.-r),1.7);}else if(vs.x<1.5){a=smoothstep(1.,.55,r);a*=.85+.15*(p.y);}else if(vs.x<2.5){vec2 q=abs(p);a=step(max(q.x,q.y),.72);}else if(vs.x<3.5){float an=atan(p.y,p.x);a=smoothstep(.0,.25,.32+.6*pow(abs(cos(an*2.)),8.)-r);}else{vec2 q=abs(p);a=max(step(q.x,.24)*step(q.y,.8),step(q.y,.24)*step(q.x,.8));}a*=vc.a;if(a<.01)discard;gl_FragColor=vec4(vc.rgb*a,a*(1.-vs.y));}'});
    G.pts=new T.Points(pg,G.pm);G.pts.frustumCulled=false;G.pts.renderOrder=8;sc.add(G.pts);
    /* débris cubiques */
    G.db=new T.InstancedMesh(P.rbox(1,1,1,.12,1),new T.MeshStandardMaterial({roughness:.7,envMapIntensity:.42}),220);G.db.setColorAt(0,new T.Color(1,1,1));G.db.castShadow=true;G.db.frustumCulled=false;G.dd=[];for(i=0;i<220;i++)G.dd.push({l:0});G.di=0;sc.add(G.db);
    /* anneaux, traces, colonnes et éclairs */
    G.rings=[];for(i=0;i<26;i++){var m=new T.Mesh(sg,new T.MeshBasicMaterial({map:G.riT,transparent:true,depthWrite:false}));m.visible=false;m.renderOrder=3;sc.add(m);G.rings.push({m:m,l:0})}
    /* traînées des coups au corps à corps */
    var ag=new T.RingGeometry(.35,1,22,1,-1.15,2.3);ag.rotateX(-PI/2);var ap=ag.attributes.position,ac=new Float32Array(ap.count*3);for(i=0;i<ap.count;i++){var ar=Math.hypot(ap.getX(i),ap.getZ(i)),an=Math.atan2(-ap.getZ(i),ap.getX(i));ac[i*3]=ac[i*3+1]=ac[i*3+2]=(ar>.7?1:0)*Math.max(0,1-Math.abs(an)/1.15)}ag.setAttribute('color',new T.BufferAttribute(ac,3));G.arcs=[];for(i=0;i<14;i++){var am=new T.Mesh(ag,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));am.visible=false;am.renderOrder=7;sc.add(am);G.arcs.push({m:am,l:0})}
    G.scT=tex(128,128,function(g){for(var i=0;i<40;i++){var a=i*2.4,r=i*1.2,x=64+Math.cos(a)*r*.7,y=64+Math.sin(a)*r*.7,q=g.createRadialGradient(x,y,0,x,y,24);q.addColorStop(0,'rgba(20,12,8,.22)');q.addColorStop(1,'rgba(20,12,8,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}});G.scor=[];for(i=0;i<10;i++){m=new T.Mesh(sg,new T.MeshBasicMaterial({map:G.scT,transparent:true,depthWrite:false}));m.visible=false;m.renderOrder=1;sc.add(m);G.scor.push({m:m,l:0})}
    var ct=tex(16,128,function(g){var q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'rgba(255,240,170,0)');q.addColorStop(.55,'rgba(255,225,120,.35)');q.addColorStop(1,'rgba(255,245,200,.95)');g.fillStyle=q;g.fillRect(0,0,16,128)});G.cols=[];for(i=0;i<3;i++){m=new T.Mesh(new T.CylinderGeometry(1,1,9,24,1,true),new T.MeshBasicMaterial({map:ct,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.visible=false;m.renderOrder=6;sc.add(m);G.cols.push({m:m,l:0})}
    var bg=new T.BufferGeometry();G.bp=new Float32Array(900*18);bg.setAttribute('position',new T.BufferAttribute(G.bp,3).setUsage(T.DynamicDrawUsage));G.bm=new T.Mesh(bg,new T.MeshBasicMaterial({color:0xfff6b0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));G.bm.frustumCulled=false;G.bm.renderOrder=7;sc.add(G.bm);G.bolts=[];
    /* zone de pose, portée */
    G.zone=[0,1].map(function(i){var m=new T.Mesh(sg,new T.MeshBasicMaterial({color:i?0xffffff:0x120a08,transparent:true,opacity:0,depthWrite:false}));m.renderOrder=1;m.visible=false;sc.add(m);return m});
    G.rng=new T.Mesh(sg,new T.MeshBasicMaterial({map:G.riT,transparent:true,depthWrite:false,opacity:.8}));G.rng.renderOrder=4;G.rng.visible=false;sc.add(G.rng);
    /* scène des émotes (en pixels, par-dessus le jeu) */
    G.es=new T.Scene();lights(R,G.es);G.es.children.forEach(function(l){l.castShadow=false});G.ec=new T.OrthographicCamera(0,960,540,0,-800,800);
    var bs=new T.Shape(),w=66,h=60,r=26;bs.moveTo(-w+r,-h);bs.lineTo(-12,-h);bs.lineTo(0,-h-20);bs.lineTo(12,-h);bs.lineTo(w-r,-h);bs.quadraticCurveTo(w,-h,w,-h+r);bs.lineTo(w,h-r);bs.quadraticCurveTo(w,h,w-r,h);bs.lineTo(-w+r,h);bs.quadraticCurveTo(-w,h,-w,h-r);bs.lineTo(-w,-h+r);bs.quadraticCurveTo(-w,-h,-w+r,-h);G.bub=new T.ShapeGeometry(bs,8);
    return G}
  function setArena(ar,md){var key=ar+(md==='td'?'td':''),q=(PP.settings&&PP.settings.q)||'auto';if(G.key===key)return;G.key=key;if(G.ag){G.sc.remove(G.ag);G.ag.traverse(function(o){if(o.isMesh&&o.geometry)o.geometry.dispose()});G.gt.dispose()}
    var A=TH[ar]||TH[0],g=new T.Group(),td=md==='td',R=rnd(41+ar*7);G.A=A;G.sky.material.uniforms.a.value.set(A.sky[0]);G.sky.material.uniforms.b.value.set(A.sky[1]);G.sc.background=new T.Color(A.sky[1]);G.sc.fog=new T.Fog(A.sky[1],30,80);G.li.h.color.set(A.hemi);G.li.h.groundColor.set(A.gnd);G.li.s.color.set(A.sun);
    G.gt=groundTex(A,md,q==='basse');var gm=new T.MeshStandardMaterial({map:G.gt,roughness:.95,envMapIntensity:.3});
    [-1,1].forEach(function(s){var pg=new T.PlaneGeometry(GX-BK,Z1-Z0);pg.rotateX(-PI/2);var x0=s<0?-GX:BK;pg.translate(x0+(GX-BK)/2,0,(Z0+Z1)/2);var p=pg.attributes.position,u=pg.attributes.uv;for(var i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+GX)/(GX*2),1-(p.getZ(i)-Z0)/(Z1-Z0));var m=new T.Mesh(pg,gm);m.receiveShadow=true;g.add(m);
      var fw=new T.Mesh(new T.PlaneGeometry(90,60),new T.MeshStandardMaterial({color:A.g2,roughness:1,envMapIntensity:.3}));if(s>0){fw.rotation.x=-PI/2;fw.position.y=-.06;fw.receiveShadow=true;g.add(fw)}});
    G.rm=riverMat(A);var rv=new T.PlaneGeometry(BK*2+.1,Z1-Z0,1,1);rv.rotateX(-PI/2);var rm=new T.Mesh(rv,G.rm);rm.position.set(0,-.02,0);rv.translate(0,0,(Z0+Z1)/2);rm.position.y=-.03;g.add(rm);
    g.add(staticMesh(function(M){var i,x,z;
      /* ponts bombés en bois */
      LN.forEach(function(z){for(i=0;i<9;i++){x=-.96+i*.24;var y=.1-.11*x*x*1.0;M.box(x,y,z,.225,.09,1.34,.03,i%2?0xb0753f:0xa06634,'root',{r:[0,0,x*.18]})}[-1,1].forEach(function(s){M.tub([[-1.15,.16,z+s*.7,.055],[0,.4,z+s*.7,.06],[1.15,.16,z+s*.7,.055]],0x6e4426,'root',{seg:7,sub:5});[-1.08,-.4,.4,1.08].forEach(function(x){M.box(x,.2,z+s*.7,.12,.5,.12,.03,0x7c4e2b,'root');});[-1.08,1.08].forEach(function(x){M.sph(x,.5,z+s*.7,.075,.075,.075,P.GOLD,'root',{me:.45,ro:.3})})})});
      /* berges de cailloux */
      for(i=0;i<46;i++){z=Z0+1+R()*(Z1-Z0-1.4);if(LN.some(function(l){return Math.abs(z-l)<.95}))continue;var s=i%2?1:-1,q=.14+R()*.2;P.rock(M,s*(BK+.02+R()*.12),.02,z,q*1.3,q,q*1.2,i%3?A_rk(A):0xc9c2b4,'root',i)}
      /* muret du terrain */
      function wall(x0,z0,x1,z1){var L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.62),h=Math.abs(z1-z0)>Math.abs(x1-x0);for(var i=0;i<n;i++){var t=(i+.5)/n,xx=x0+(x1-x0)*t,zz=z0+(z1-z0)*t;if(Math.abs(xx)<1.05&&!h)continue;P.rock(M,xx,.15,zz,h?.34:.6,.34+R()*.07,h?.6:.34,[A_rk(A),0xb9b2a4,0xa79f90][i%3],'root',i*3+x0)}}
      wall(-11.5,-5.55,11.5,-5.55);wall(-11.5,5.6,11.5,5.6);wall(-11.6,-5.4,-11.6,5.5);wall(11.6,-5.4,11.6,5.5);
      [[-11.6,-5.55],[11.6,-5.55],[-11.6,5.6],[11.6,5.6],[-1.35,-5.55],[1.35,-5.55],[-1.35,5.6],[1.35,5.6],[-6,-5.55],[6,-5.55]].forEach(function(p){var t=p[0]>0?1:0;M.box(p[0],.35,p[1],.5,.7,.5,.07,0xc7bfae,'root',{ro:.9});M.box(p[0],.74,p[1],.6,.12,.6,.04,0x8f897d,'root',{ro:.9});M.sph(p[0],.92,p[1],.15,.17,.15,TP[t].l,'root',{gl:.75,ro:.2})});
      /* tribunes */
      [-1,1].forEach(function(s){for(i=0;i<3;i++)M.box(s*6.6,.12+i*.42,-6.75-i*.62,10.2,.3+i*.02,.62,.05,i%2?0x9a6234:0x86552c,'root');[-1,1].forEach(function(k){M.box(s*6.6+k*5.2,.7,-7.35,.16,1.5,2.0,.05,0x6e4426,'root')});for(i=0;i<6;i++){var bx=s*(1.9+i*1.9);M.tub([[bx,.9,-8.6,.05],[bx,2.5,-8.6,.045]],0x5e381b,'root',{seg:6,sub:1});M.add(P.extr([[-.42,.0],[.42,0],[.42,-.9],[0,-1.2],[-.42,-.9]],.03,.02),i%2?0xfff3d8:TP[s>0?1:0].m,'root',{p:[bx,2.45,-8.5]});[-1,1].forEach(function(k){M.box(bx+k*.12,2.0,-8.45,.13,.42,.03,.01,i%2?TP[s>0?1:0].m:0xfff3d8,'root',{no:1})})}});
      /* arbres et rochers autour */
      for(i=0;i<34;i++){var a;if(i<20){x=-16+i*1.65+R()*.8;z=-9.6-R()*1.6}else{a=i%2?1:-1;x=a*(12.9+R()*2.6);z=-5+((i-20)/14)*12+R()}if(Math.abs(x)<1.5)continue;tree(M,A.tree,x,z,1.0+R()*.5,R)}
      [[-12.4,-3],[12.5,-1.2],[-12.5,2.4],[12.4,3.6],[-12.3,5.6],[12.6,6.2]].forEach(function(p,i){P.rock(M,p[0],.2,p[1],.7+R()*.4,.5,.6,A_rk(A),'root',i*5);P.rock(M,p[0]+.45,.12,p[1]+.3,.4,.3,.4,A_rk(A),'root',i*5+2)});
      for(i=0;i<18;i++){a=i%2?1:-1;x=a*(1.9+R()*9);z=6.15+R()*.9;[0,1,2].forEach(function(k){M.add(P.tube([[0,0,0,.04],[(k-1)*.1,.22+R()*.12,0,.006]],5,1),new T.Color(A.g3).getHex(),'root',{p:[x+(k-1)*.06,0,z],no:1})});if(i%3===0)M.sph(x+.2,.12,z,.09,.09,.09,new T.Color(A.fl[i%A.fl.length]).getHex(),'root',{no:1})}
      /* collines au loin (visibles depuis l'accueil) */
      for(i=0;i<9;i++)M.sph(-36+i*9+R()*3,-1.5,-27-R()*8,6+R()*4,4+R()*4,5,A.hill,'root',{ro:1,no:1})
    },G.sm));
    G.sc.add(g);G.ag=g;G.twK=''}
  function A_rk(A){return A.rk}

  /* ---------- effets ---------- */
  var cT=new T.Color();
  function part(x,y,z,o){var i=G.pi;G.pi=(i+1)%G.N;var d=G.pd[i];d.x=x;d.y=y;d.z=z;d.vx=o.vx||0;d.vy=o.vy||0;d.vz=o.vz||0;d.g=o.g||0;d.dr=o.dr||0;d.l=d.l0=o.l||.6;d.s0=o.s||.2;d.s1=o.s1==null?d.s0:o.s1;d.k=o.k||0;d.a=o.a==null?1:o.a;d.ad=o.ad||0;cT.set(o.c==null?0xffffff:o.c);d.r=cT.r;d.gg=cT.g;d.b=cT.b;if(o.c1!=null){cT.set(o.c1);d.r1=cT.r;d.g1=cT.g;d.b1=cT.b}else d.r1=null}
  function rr(a,b){return a+Math.random()*(b-a)}
  function burst(n,x,y,z,sp,o){for(var i=0;i<n;i++){var a=Math.random()*PI*2,u=Math.random(),v=sp*(.4+Math.random()*.6);part(x,y,z,Object.assign({},o,{vx:Math.cos(a)*v*(1-u*.6),vz:Math.sin(a)*v*(1-u*.6),vy:(o.up||0)+u*v,s:o.s*rr(.6,1.3),l:o.l*rr(.6,1.2)}))}}
  function debris(n,x,y,z,sp,cols,s){for(var i=0;i<n;i++){var j=G.di;G.di=(j+1)%220;var d=G.dd[j],a=Math.random()*PI*2,v=sp*rr(.3,1);d.x=x+rr(-.2,.2);d.y=y+rr(0,.5);d.z=z+rr(-.2,.2);d.vx=Math.cos(a)*v;d.vz=Math.sin(a)*v;d.vy=sp*rr(.6,1.5);d.rx=rr(0,6);d.ry=rr(0,6);d.wx=rr(-9,9);d.wy=rr(-9,9);d.s=s*rr(.6,1.3);d.l=d.l0=rr(.7,1.3);G.db.setColorAt(j,cT.set(cols[i%cols.length]));G.db.instanceColor.needsUpdate=true}}
  function ringFx(x,z,r,c,l,o){for(var i=0;i<G.rings.length;i++){var q=G.rings[i];if(q.l<=0){q.l=q.l0=l;q.r=r;q.o=o||1;q.m.position.set(x,.05,z);q.m.material.color.set(c);q.m.visible=true;return}}}
  function arcFx(x,y,z,a,r,c){for(var i=0;i<G.arcs.length;i++){var q=G.arcs[i];if(q.l<=0){q.l=.2;q.r=r;q.a=a-PI/2;q.s=Math.random()<.5?1:-1;q.m.position.set(x,y,z);q.m.material.color.set(c);q.m.visible=true;return}}}
  function scorch(x,z,r){var q=G.scor.sort(function(a,b){return a.l-b.l})[0];q.l=5;q.m.position.set(x,.03,z);q.m.scale.set(r*2.2,1,r*2.2);q.m.rotation.y=Math.random()*6;q.m.visible=true}
  function boltFx(a,b,w,l,c){G.bolts.push({a:a,b:b,w:w||.1,l:l||.2,l0:l||.2,s:Math.random()*99});G.bm.material.color.set(c||0xfff6b0)}
  function boom(x,z,r,ice){var s=r/1.5;if(ice){ringFx(x,z,r*1.1,0xbfeaff,.6);ringFx(x,z,r*.7,0xffffff,.4);burst(46,x,.2,z,4*s,{c:0xe8f8ff,c1:0x7fcfff,l:.9,s:.22,k:3,g:5,ad:.4});burst(26,x,.3,z,2.2*s,{c:0xd6f1ff,l:1.1,s:.7,s1:1.3,k:1,a:.4,dr:2});return}
    G.sh=Math.max(G.sh,.28*s);ringFx(x,z,r*1.35,0xffe9b0,.45);part(x,.7,z,{c:0xfff3c0,s:r*3.4,s1:r*4.2,l:.22,ad:1});burst(30,x,.35,z,4.4*s,{c:0xffe27a,c1:0xf0401a,l:.55,s:.75,s1:.15,k:1,dr:3,ad:.35});burst(16,x,.5,z,2.2*s,{c:0x4a403c,c1:0x8f867e,l:1.3,s:.6,s1:1.5,k:1,a:.55,up:1.2,dr:2});burst(22,x,.3,z,7*s,{c:0xffd23f,l:.6,s:.16,k:3,g:9,ad:1});debris(9,x,.2,z,4*s,[0x6a4a34,0x8a6a48,0x4a3a30],.16);scorch(x,z,r)}
  function dust(x,z,r,n){for(var i=0;i<(n||10);i++){var a=i/(n||10)*PI*2+Math.random()*.4;part(x+Math.cos(a)*r*.6,.12,z+Math.sin(a)*r*.6,{vx:Math.cos(a)*1.7*r,vz:Math.sin(a)*1.7*r,vy:.5,c:0xe9dcc0,s:.3,s1:.75,l:rr(.35,.6),k:1,a:.6,dr:3})}}
  function pixels(x,y,z,team,n){debris(n,x,y,z,3.2,[TP[team].m,TP[team].l,TP[team].d,0xffffff],.17);burst(8,x,y+.2,z,1.8,{c:0xffffff,l:.5,s:.55,s1:1.1,k:1,a:.55,dr:3})}
  function runFx(dt){var i,d,a=G.pp,c=G.pc,s=G.ps,j;for(i=0;i<G.N;i++){d=G.pd[i];if(d.l<=0){if(s[i*3])s[i*3]=0;continue}d.l-=dt;if(d.l<=0){s[i*3]=0;continue}var u=1-d.l/d.l0,f=Math.max(0,1-d.dr*dt);d.vx*=f;d.vz*=f;d.vy=d.vy*f-d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<.04&&d.g){d.y=.04;d.vy*=-.35}
      a[i*3]=d.x;a[i*3+1]=d.y;a[i*3+2]=d.z;var q=d.r1==null?0:u;c[i*4]=enc(d.r+(q?(d.r1-d.r)*q:0));c[i*4+1]=enc(d.gg+(q?(d.g1-d.gg)*q:0));c[i*4+2]=enc(d.b+(q?(d.b1-d.b)*q:0));c[i*4+3]=d.a*Math.min(1,(1-u)*2.2);s[i*3]=d.s0+(d.s1-d.s0)*u;s[i*3+1]=d.k;s[i*3+2]=d.ad}
    ['position','c','s'].forEach(function(n){G.pts.geometry.attributes[n].needsUpdate=true});
    for(i=0;i<220;i++){d=G.dd[i];if(d.l>0){d.l-=dt;d.vy-=14*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<d.s*.5){d.y=d.s*.5;d.vy*=-.38;d.vx*=.6;d.vz*=.6;d.wx*=.5;d.wy*=.5}d.rx+=d.wx*dt;d.ry+=d.wy*dt;var k=d.s*Math.min(1,d.l*4);if(d.l<=0)k=0;mSet(d.x,d.y,d.z,d.rx,d.ry,0,k,k,k)}else{if(d.z0)continue;mSet(0,-9,0,0,0,0,0,0,0)}d.z0=d.l<=0;G.db.setMatrixAt(i,mM);j=1}if(j)G.db.instanceMatrix.needsUpdate=true;
    G.rings.forEach(function(q){if(q.l>0){q.l-=dt;var u=1-Math.max(0,q.l)/q.l0,e=1-(1-u)*(1-u);var k=q.r*2*(.15+.85*e);q.m.scale.set(k,1,k);q.m.material.opacity=(1-u)*q.o;if(q.l<=0)q.m.visible=false}});
    G.arcs.forEach(function(q){if(q.l>0){q.l-=dt;var u=1-Math.max(0,q.l)/.2,k=q.r*(.75+u*.45);q.m.scale.set(k,1,k);q.m.rotation.set(0,q.a+q.s*(.7-u*1.4),q.s*.28);q.m.material.opacity=Math.min(1,(1-u)*1.7);if(q.l<=0)q.m.visible=false}});
    G.scor.forEach(function(q){if(q.l>0){q.l-=dt;q.m.material.opacity=Math.min(1,q.l*.5);if(q.l<=0)q.m.visible=false}});
    G.cols.forEach(function(q){if(q.l>0){q.l-=dt;var u=1-q.l/1.4,w=.85*(u<.12?u/.12:1-(u-.12)*.85);q.m.scale.set(w,1,w);q.m.rotation.y+=dt*3;q.m.material.opacity=Math.min(1,q.l*2.4);if(Math.random()<dt*60)part(q.m.position.x+rr(-.7,.7),rr(0,.6),q.m.position.z+rr(-.7,.7),{vy:rr(2,5),c:0xfff0a0,c1:0xffa52a,s:.22,l:.8,k:3,ad:1});if(q.l<=0)q.m.visible=false}});
    /* éclairs : rubans face caméra, redessinés à chaque image */
    var o=0,B=G.bp,cp=G.cam.position,dir=new T.Vector3(),sd=new T.Vector3(),to=new T.Vector3();G.bolts=G.bolts.filter(function(b){b.l-=dt;if(b.l<=0)return false;var n=9,px=null,w=b.w*(b.l/b.l0);for(var i=0;i<=n;i++){var u=i/n,m=Math.sin(u*PI)*.34;var x=b.a[0]+(b.b[0]-b.a[0])*u+rr(-m,m),y=b.a[1]+(b.b[1]-b.a[1])*u+rr(-m,m),z=b.a[2]+(b.b[2]-b.a[2])*u+rr(-m,m);if(px&&o<900*18-18){dir.set(x-px[0],y-px[1],z-px[2]);to.set(cp.x-x,cp.y-y,cp.z-z);sd.crossVectors(dir,to).normalize().multiplyScalar(w);var a0=[px[0]-sd.x,px[1]-sd.y,px[2]-sd.z],a1=[px[0]+sd.x,px[1]+sd.y,px[2]+sd.z],b0=[x-sd.x,y-sd.y,z-sd.z],b1=[x+sd.x,y+sd.y,z+sd.z];[a0,a1,b0,b0,a1,b1].forEach(function(v){B[o++]=v[0];B[o++]=v[1];B[o++]=v[2]})}px=[x,y,z]}return true});
    G.bm.geometry.setDrawRange(0,o/3);G.bm.visible=o>0;if(o)G.bm.geometry.attributes.position.needsUpdate=true}
  function enc(v){return v<=.0031308?v*12.92:1.055*Math.pow(v,.41666)-.055}
  var mM=new T.Matrix4(),mQ=new T.Quaternion(),mE=new T.Euler(),mP=new T.Vector3(),mS=new T.Vector3();
  function mSet(x,y,z,a,b,c,sx,sy,sz){mM.compose(mP.set(x,y,z),mQ.setFromEuler(mE.set(a,b,c)),mS.set(sx,sy,sz))}

  /* ---------- acteurs ---------- */
  function take(id,t,big){var k=id+t,p=G.pool[k];if(p&&p.length){var a=p.pop();a.g.visible=true;return a}
    var m=mats(big?.03:.026),o=P.make(id,t,m.m,m.o),g=new T.Group();g.add(o.mesh);o.mesh.castShadow=true;if(big)o.mesh.receiveShadow=true;G.sc.add(g);return {id:id,team:t,g:g,mesh:o.mesh,out:o.out,B:o.B,U:m.U,m:m,A:{id:id,t:0,sd:Math.random()*5,ph:0,sp:0,at:9,yv:0},ck:k}}
  function give(a){a.g.visible=false;(G.pool[a.ck]=G.pool[a.ck]||[]).push(a)}
  function reset(a){a.A.at=9;a.A.sp=0;a.A.yv=0;a.A.win=0;a.A.emo=null;a.A.hit=0;a.A.mo=null;a.U.f.value.w=0;a.U.t.value.w=0;a.U.k.value=0;a.dead=0;a.land=0;a.stp=0;a.g.rotation.set(0,0,0);a.g.scale.setScalar(1);a.m.m.transparent=false;a.m.m.opacity=1;a.out.visible=true;return a}
  var MUZ={tir:[0,1.05,.7],gue:[-.05,1.2,1.4],mag:[-.3,1.6,.8],soi:[-.3,1.5,.8],nec:[-.5,1.4,.8],yet:[-.4,1.5,.7],hor:[-.4,1.7,.7],rei:[-.4,1.7,.8],can:[0,1,1],dra:[0,1.6,1.4],gar:[-.1,.95,.8],cap:[-.2,1.0,1.2],lan:[0,.9,1]};
  function muzzle(a){var m=MUZ[a.id]||[0,1,.5],k=a.mesh.scale.x*a.g.scale.x,c=Math.cos(a.mesh.rotation.y),s=Math.sin(a.mesh.rotation.y);return [a.g.position.x+(m[0]*c+m[2]*s)*k,a.g.position.y+m[1]*k,a.g.position.z+(-m[0]*s+m[2]*c)*k]}
  function nearAct(x,y,id){var b=null,bd=1.2;for(var k in G.act){var a=G.act[k];if(id&&a.id!==id)continue;var d=Math.hypot(a.x-x,a.y-y)/K;if(d<bd){bd=d;b=a}}G.tw.forEach(function(t){if(!id&&t.gd){var d=Math.hypot(t.x-x,t.y-y)/K;if(d<.8&&d<bd){bd=d;b=t.gd}}});return b}
  var CD=null;/* cartes, données par tours.js */
  function actors(S,o,dt){var live={},n=0,TM=o.team;
    S.u.forEach(function(u){if(!u.alive)return;var a=G.act[u.k],c=CD[u.id],cf=P.CFG[u.id]||{k:1};
      if(!a){a=reset(take(u.id,u.team));G.act[u.k]=a;a.x=u.x;a.y=u.y;a.hp=u.hp;a.ac=u.ac||0;a.ang=u.team?-PI/2:PI/2;a.k0=cf.k*(u.up?1.16:1);a.born=G.t;a.dq=u.dep>0?1:0;a.leg=c.rar==='l';a.fly=cf.fly||0;a.U.k.value=u.go?1:0;a.au=0;if(u.id==='nid')a.ang=u.team?-.75:.75;if(u.dep>.4)snd('v:'+u.id,wx(u.x),c.rar==='l'?.75:.35,.8)}
      live[u.k]=1;var frz=u.fz>0,k=1-Math.exp(-dt*(o.guest?11:22)),ox=a.x,oy=a.y,A=a.A;a.x+=(u.x-a.x)*k;a.y+=(u.y-a.y)*k;if(Math.hypot(u.x-a.x,u.y-a.y)>90){a.x=u.x;a.y=u.y}
      var dx=(a.x-ox)/K,dy=(a.y-oy)/K,ds=Math.hypot(dx,dy),v=dt>0?ds/dt*K:0,want=u.dep>0||!c.sp?0:clamp(v/(c.sp*.75),0,1.15);A.sp+=(want-A.sp)*(1-Math.exp(-dt*12));if(A.sp<.02)A.sp=0;A.ph+=ds*3.7/a.k0;
      if(a.ac!==(u.ac||0)){a.ac=u.ac||0;A.at=0}var lent=u.sl>0?.55:1;if(!frz){A.t+=dt*lent;A.at+=dt*(u.sl>0?.75:1)}
      /* vers où il regarde */
      var ta=a.ang;if(u.tg&&(A.at<.8||A.sp<.25))ta=Math.atan2(u.tg.x-a.x,u.tg.y-a.y);else if(ds>.0015)ta=Math.atan2(dx,dy);if(u.id==='mur')ta=u.team?-PI/2:PI/2;else if(u.id==='nid')ta=u.team?-.75:.75;var da=((ta-a.ang+PI*3)%(PI*2))-PI,st=da*(1-Math.exp(-dt*11));if(!frz)a.ang+=st;A.yv+=((dt>0?st/dt:0)-A.yv)*.15;
      /* arrivée : il tombe du ciel (les bâtiments sortent du sol) puis s'écrase un peu */
      var y=a.fly,sx=1,sy=1,q=u.dep>0?u.dep/(u.dep0||.7):0;
      if(q>0){if(c.build||c.token)y-=Math.max(0,q)*(c.token?1.6:1.3);else y+=q*q*(a.leg?9:6);sy=1+q*.25;sx=1-q*.12;if(c.build&&Math.random()<dt*30)dust(wx(u.x),wz(u.y),.9,2)}
      else if(a.dq){a.dq=0;a.land=.32;snd(u.id==='col'||u.id==='yet'?'heavy':'land',wx(u.x),0,c.cnt>1?.4:.8);dust(wx(u.x),wz(u.y),a.leg||u.id==='col'?1.7:.9,a.leg||u.id==='col'?18:9);if(a.leg||u.id==='col'){G.sh=Math.max(G.sh,.2);ringFx(wx(u.x),wz(u.y),2.2,a.leg?0xffd23f:0xfff3d8,.5)}}
      if(u.jp>0){var ju=1-u.jp/.55;y+=Math.sin(ju*PI)*2.1;A.sp=0;A.ph=0;sy*=1+Math.cos(ju*PI*2)*.18}
      /* l'aura de l'Horlogère : une onde au sol qui bat comme une horloge */
      if(c.aura&&q<=0&&(a.au-=dt)<=0){a.au=1;ringFx(wx(a.x),wz(a.y),c.aura/K,0x6ff0e0,1,.5)}
      if(a.land>0){a.land-=dt;var l=a.land/.32,w=Math.sin(l*PI*2.2)*l*.32;sy*=1-w;sx*=1+w*.6}
      if(A.hit>0&&!c.build){var hs=Math.sin(Math.min(1,A.hit/.14)*PI)*.13;sy*=1-hs;sx*=1+hs*.7}
      if(!a.fly&&!c.ghost&&A.sp>.55&&!q){var sg=Math.sin(A.ph)>0?1:-1;if(sg!==a.stp){a.stp=sg;if(n<60)dust(wx(a.x)+rr(-.12,.12),wz(a.y)+.05,u.id==='col'?.9:.32*a.k0,u.id==='col'?5:1)}}
      a.g.position.set(wx(a.x),y+bridgeY(a.x,a.y,a.fly),wz(a.y));a.mesh.scale.setScalar(a.k0);a.g.scale.set(sx,sy,sx);a.mesh.rotation.y=a.ang;A.win=o.win===u.team+1?1:0;
      /* dégâts, gel, surcharge, fantôme */
      if(u.hp<a.hp-.5&&!(c.build&&a.hp-u.hp<8)){var dm=a.hp-u.hp;A.hit=.14;if(dm>=18)G.num.push({x:wx(a.x)+rr(-.2,.2),y:a.fly+1.9*a.k0,z:wz(a.y),v:Math.round(dm),t:.8,c:u.team===TM?'#ff8a78':'#fff3d0'});burst(3,wx(a.x),a.fly+.9*a.k0,wz(a.y),2.2,{c:0xffffff,l:.25,s:.2,k:3,ad:1})}else if(u.hp>a.hp+3)for(var h=0;h<4;h++)part(wx(a.x)+rr(-.4,.4),a.fly+rr(.3,1),wz(a.y)+rr(-.2,.4),{vy:1.3,c:0x7dffa0,s:.3,l:.8,k:4,ad:.4});a.hp=u.hp;
      A.hit=Math.max(0,(A.hit||0)-dt);a.U.f.value.w=A.hit>0?A.hit/.14*.5:0;var T4=a.U.t.value;if(frz){T4.set(.55,.85,1,.72);if(Math.random()<dt*6)part(wx(a.x)+rr(-.4,.4),rr(.2,1.3)+a.fly,wz(a.y)+.3,{c:0xffffff,s:.2,l:.6,k:3,ad:1})}else if(u.up){T4.set(1,.8,.25,.16+.1*Math.sin(G.t*6));if(Math.random()<dt*9)part(wx(a.x)+rr(-.5,.5),rr(0,.4)+a.fly,wz(a.y)+rr(-.3,.3),{vy:1.4,c:0xffe07a,s:.2,l:.7,k:3,ad:1})}else if(u.sl>0){T4.set(.45,.9,1,.3);if(Math.random()<dt*4)part(wx(a.x)+rr(-.4,.4),rr(.3,1.4)+a.fly,wz(a.y)+.3,{c:0x9ff0ff,s:.16,l:.6,k:3,ad:1})}else T4.w=0;
      if(c.ghost){var hid=!(u.rev>0),op=hid?(u.team===TM?.5:(o.spect?.4:0)):1;a.op=a.op==null?1:a.op+(op-a.op)*(1-Math.exp(-dt*9));a.m.m.transparent=a.op<.97;a.m.m.opacity=a.op;a.out.visible=a.op>.8;a.g.visible=a.op>.03}
      if(u.id==='bom'&&Math.random()<dt*40)part(wx(a.x)+rr(-.1,.1),1.35,wz(a.y),{vy:1,vx:rr(-.6,.6),c:0xffd23f,c1:0xff5a1e,s:.22,l:.35,k:3,ad:1});
      if(u.id==='nec'&&Math.random()<dt*5)part(wx(a.x)+rr(-.5,.5),.1,wz(a.y)+rr(-.4,.4),{vy:.9,c:0x7dff9a,s:.24,l:.9,ad:1});if(u.id==='rei'&&A.at>1&&Math.random()<dt*2.2)boltFx([wx(a.x)+rr(-.5,.5),2.7,wz(a.y)],[wx(a.x)+rr(-.6,.6),1.7,wz(a.y)+.2],.03,.12,0xfff6b0);
      if(u.id==='dra'&&A.at>.2&&A.at<.62&&!frz){var mz=muzzle(a),tx=u.tg?wx(u.tg.x):mz[0],tz=u.tg?wz(u.tg.y):mz[2];for(h=0;h<Math.ceil(dt*170);h++){var f=rr(.6,1.1)/.34;part(mz[0],mz[1],mz[2],{vx:(tx-mz[0])*f+rr(-.7,.7),vy:(.3-mz[1])*f+rr(-.5,.5),vz:(tz-mz[2])*f+rr(-.7,.7),c:0xfff0a0,c1:0xf0401a,s:.28,s1:.85,l:.34,k:1,ad:.7})}}
      P.pose(u.id,A,a.B);if(a.leg&&n<140&&Math.random()<dt*4||u.go&&Math.random()<dt*3)part(wx(a.x)+rr(-.6,.6),rr(.1,1.6)+a.fly,wz(a.y)+rr(-.3,.4),{vy:.4,c:0xffe07a,s:.17,l:.7,k:3,ad:1});
      if(a.g.visible){var br=(c.r/K)*(a.k0*1.0)*2.7*(u.id==='col'?1.1:1)*(1-q*.6);mSet(wx(a.x),.035+bridgeY(a.x,a.y,0),wz(a.y)+.04,0,0,0,br*1.15,1,br*1.0);G.blob.setMatrixAt(n,mM);mSet(wx(a.x),.045+bridgeY(a.x,a.y,0),wz(a.y)+.03,0,0,0,br*.98,1,br*.86);G.ring.setMatrixAt(n,mM);G.ring.setColorAt(n,cT.set(u.up?0xffd23f:TP[u.team].m));n++}
    });
    /* ceux qui viennent de tomber */
    for(var k in G.act){var a=G.act[k];if(live[k])continue;if(!a.dead){a.dead=.0001;if(!o.clear&&a.id!=='bom')snd('die',a.g.position.x,0,(CD[a.id]||{}).cnt>2||a.id==='osl'?.3:.7);a.A.sp=0;a.U.t.value.w=0;if(a.id==='bom'||o.clear){a.dead=9;if(o.clear)pixels(a.g.position.x,.5,a.g.position.z,a.team,6)}}
      a.dead+=dt;var bd=!(P.CFG[a.id]&&P.CFG[a.id].st)&&(a.id==='can'||a.id==='mur'||a.id==='nid');a.U.f.value.w=Math.max(0,.55-a.dead*2);var u=Math.min(1,a.dead/.42);
      if(bd){a.g.position.y=-u*.9;a.g.rotation.z=u*.25}else{a.g.rotation.x=0;a.mesh.rotation.x=-u*u*1.35;a.g.position.y=a.fly*(1-u*u)+Math.sin(u*PI)*.35;a.A.mo=1;P.pose(a.id,a.A,a.B)}
      if(a.dead>.42){pixels(a.g.position.x,.35,a.g.position.z,a.team,{osl:5,frm:4,pix:6,col:20,dra:16}[a.id]||9);a.mesh.rotation.x=0;a.op=null;give(a);delete G.act[k]}}
    G.blob.count=G.ring.count=n;G.blob.instanceMatrix.needsUpdate=G.ring.instanceMatrix.needsUpdate=true;if(G.ring.instanceColor)G.ring.instanceColor.needsUpdate=true}
  function bridgeY(x,y,fly){if(fly)return 0;var a=Math.abs(x-480)/K;return a>1.15?0:.16*(1-a*a/1.33)}
  function towers(S,o,dt){var key=S.id0+'|'+S.md;if(G.twK!==key){G.twK=key;G.tw.forEach(function(t){give(t.b);if(t.gd)give(t.gd);if(t.ru)give(t.ru)});G.tw=S.tw.map(function(t){var b=reset(take(t.king?'t1':'t0',t.team,1)),g=reset(take(t.king?'cap':'gar',t.team));b.g.position.set(wx(t.x),0,wz(t.y));b.mesh.position.set(0,0,0);g.ang=t.team?-PI/2:PI/2;return {b:b,gd:g,x:t.x,y:t.y,hp:t.hp,ac:t.ac||0,king:t.king,team:t.team,fall:0}});
      G.tw.forEach(function(t,i){if(!S.tw[i].alive)t.fall=9})}
    S.tw.forEach(function(s,i){var t=G.tw[i];if(!t)return;var X=wx(s.x),Z=wz(s.y),b=t.b,g=t.gd,tt=G.t+i;
      if(!s.alive){if(!t.fall){t.fall=.001;snd('tower',X);snd('cheer',X,.35,.8);t.x=s.x;G.sh=Math.max(G.sh,s.king?.7:.42);G.hop=3;boom(X,Z,s.king?2.4:1.7);debris(s.king?40:26,X,1,Z,5.5,SC.concat([TP[s.team].m,0x5e381b]),.3);G.cour={x:X,z:Z,t:0};t.ru=reset(take('rub',s.team,1));t.ru.g.position.set(X,0,Z);t.ru.mesh.scale.setScalar(.01)}
        t.fall+=dt;var u=clamp(t.fall/.75,0,1);b.g.visible=u<1;b.g.position.y=-u*u*2.6;b.g.rotation.z=(s.team?1:-1)*u*u*.4;b.g.position.x=X+rr(-.05,.05)*(1-u);g.g.visible=false;if(!t.ru){t.ru=reset(take('rub',s.team,1));t.ru.g.position.set(X,0,Z)}t.ru.mesh.scale.setScalar((s.king?1.5:1.1)*u);if(u<1&&Math.random()<dt*40)part(X+rr(-1,1),rr(.2,1.2),Z+rr(-.7,.9),{vy:1.2,c:0xd8cdb8,s:.8,s1:1.8,l:1,k:1,a:.5,dr:1.5});if(Math.random()<dt*2.2)part(X+rr(-.4,.4),.4,Z,{vy:.9,vx:.2,c:0x6a625c,s:.35,s1:1.1,l:1.8,k:1,a:.35});return}
      if(s.hp<t.hp-.5){var d=t.hp-s.hp;t.hit=.16;if(d>=18)G.num.push({x:X+rr(-.4,.4),y:2.4,z:Z+.4,v:Math.round(d),t:.8,c:s.team===o.team?'#ff8a78':'#fff3d0'});if(d>15)debris(2,X+rr(-.5,.5),rr(.5,1.2),Z+.5,2.2,SC,.13)}t.hp=s.hp;t.hit=Math.max(0,(t.hit||0)-dt);
      b.g.position.set(X+(t.hit>0?rr(-.03,.03):0),0,Z);b.U.f.value.w=t.hit>0?t.hit*1.6:0;b.U.t.value.set(.55,.85,1,s.fz>0?.6:0);g.U.t.value.set(.55,.85,1,s.fz>0?.7:0);P.rot(b.B.flag,0,Math.sin(tt*2.6)*.3,Math.sin(tt*3)*.05);P.rot(b.B.flag2,0,Math.sin(tt*2.6-1.2)*.55,Math.sin(tt*3-1)*.08);
      /* abîmée : fumée sous la moitié de sa vie */
      if(s.hp<s.max*.5&&Math.random()<dt*(s.hp<s.max*.25?7:3))part(X+rr(-.4,.4),1.5,Z+rr(-.3,.3),{vy:1.1,vx:.25,c:s.hp<s.max*.25&&Math.random()<.4?0xff9a2a:0x5a524e,s:.3,s1:.95,l:1.2,k:1,a:.5});if(Math.random()<dt*5)part(X+(Math.random()<.5?-1:1)*(s.king?.52:.46),s.king?1.15:1.1,Z+(s.king?.9:.6),{vy:.8,c:0xffd23f,c1:0xff5a1e,s:.2,s1:.05,l:.45,ad:1});
      /* garde */
      var A=g.A;g.g.visible=true;g.g.position.set(X,s.king?1.56:1.29,Z);g.mesh.scale.setScalar(P.CFG[g.id].k);if(t.ac!==(s.ac||0)){t.ac=s.ac||0;A.at=0}if(!(s.fz>0)){A.t+=dt;A.at+=dt}var ta=s.tg&&A.at<1.4?Math.atan2(s.tg.x-s.x,s.tg.y-s.y):(s.team?-PI/2:PI/2)*.72+Math.sin(tt*.5)*.25,da=((ta-g.ang+PI*3)%(PI*2))-PI;g.ang+=da*(1-Math.exp(-dt*12));g.mesh.rotation.y=g.ang;g.x=s.x;g.y=s.y;A.win=o.win===s.team+1?1:0;A.emo=s.king&&!s.awake?sleep:null;P.pose(g.id,A,g.B)})}
  function sleep(A,B){var t=A.t;B.chest.rotation.x+=.28+Math.sin(t*1.6)*.05;B.head.rotation.x+=.35+Math.sin(t*1.6)*.06;if(B.eyes)B.eyes.scale.y=.1}

  /* ---------- effets venus de la partie : chaque effet a un numéro, joué une seule fois ---------- */
  var SPC={yet:'snow',hor:'time',tir:'arrow',gar:'arrow',gue:'bullet',cap:'ball',can:'ball',mag:'orb',soi:'leaf',nec:'soul'};
  function fxs(S,o,dt){S.fx.forEach(function(f){if(f.i==null)return;var X=wx(f.x),Z=wz(f.y);
      if(f.k==='shot'){var p=G.proj[f.i];if(!p&&!G.seen[f.i]){var a=nearAct(f.x,f.y,f.w==='gar'||f.w==='cap'?null:f.w),m=a?muzzle(a):[X,1,Z];p=G.proj[f.i]={a:m,t:0,d:f.t0||.18,w:SPC[f.w]||'orb',tm:f.team};p.o=projMesh(p.w,f.team);snd(SW[f.w]||'magic',X,0,f.w==='gar'?.3:f.w==='cap'?.45:.75);if(p.w==='ball'||p.w==='bullet'){burst(p.w==='ball'?9:5,m[0],m[1],m[2],1.6,{c:0xffe9a8,c1:0x6a605a,s:.35,s1:.7,l:.4,k:1,a:.8,dr:3});part(m[0],m[1],m[2],{c:0xffd87a,s:1.3,l:.09,ad:1})}}if(p)p.b=[wx(f.x2),.75+(f.h||0),wz(f.y2)]}
      if(G.seen[f.i])return;G.seen[f.i]=G.t;
      if(f.k==='ring'){ringFx(X,Z,f.r?f.r/K:1.0,f.c,.4)}
      else if(f.k==='hop'){snd('spring',X);dust(X,Z,1,9)}
      else if(f.k==='nest'){snd('bite',X,0,.5);snd('bite',X,.09,.5);dust(X,Z,.7,6)}
      else if(f.k==='leg'){snd('legend',X);var c=G.cols.sort(function(a,b){return a.l-b.l})[0];c.l=1.4;c.m.position.set(X,4.4,Z);c.m.visible=true;ringFx(X,Z,2.4,0xffd23f,.8);G.sh=Math.max(G.sh,.12)}
      else if(f.k==='heal'){snd('heal',X,0,.6);ringFx(X,Z,1.95,0x7dffa0,.6);burst(12,X,.3,Z,1.6,{c:0x7dffa0,s:.3,l:.8,k:4,ad:.4,up:.8})}
      else if(f.k==='soul'){snd('summon',X,0,.8);ringFx(X,Z,1.2,0x7dff9a,.6);burst(16,X,.1,Z,1.5,{c:0x7dff9a,s:.35,l:.8,ad:1,up:1.2})}
      else if(f.k==='met'){if(f.id==='met'){snd('fire',X);var q=take('met',0);reset(q);q.t=0;q.d=Math.max(.05,f.t);q.x=X;q.z=Z;G.met.push(q);ringFx(X,Z,1.6,0xff7a1e,f.t0||.7)}else if(f.id==='ecl'){q=reset(take('ecl',0));q.t=0;q.x=X;q.z=Z;G.cloud.push(q)}}
      else if(f.k==='boom'){snd(f.ice?'ice':'boom',X);if(f.ice){q=reset(take('gel',0));q.t=0;q.x=X;q.z=Z;q.r=f.r/K;G.ice.push(q)}boom(X,Z,(f.r||50)/K,f.ice)}
      else if(f.k==='bolt'){snd('bolt',X);boltFx([X+rr(-.4,.4),4.6,Z-.2],[X,.2,Z],.17,.3,0xfff6b0);boltFx([X+rr(-.6,.6),4.6,Z],[X,.2,Z],.07,.22,0xfff6b0);part(X,.5,Z,{c:0xfff6b0,s:3.2,l:.18,ad:1});burst(14,X,.3,Z,4,{c:0xffe27a,s:.2,l:.45,k:3,g:8,ad:1});scorch(X,Z,.6);G.sh=Math.max(G.sh,.18)}
      else if(f.k==='zap'){snd('zap',X);var a0=nearAct(f.pts[0][0],f.pts[0][1],'rei'),pr=a0?muzzle(a0):[wx(f.pts[0][0]),1.8,wz(f.pts[0][1])];for(var i=1;i<f.pts.length;i++){var nx=[wx(f.pts[i][0]),.8,wz(f.pts[i][1])];boltFx(pr,nx,.1,.24,0xfff6b0);boltFx(pr,nx,.045,.3,0xfff6b0);burst(6,nx[0],nx[1],nx[2],2.4,{c:0xfff0a0,s:.2,l:.3,k:3,ad:1});part(nx[0],nx[1],nx[2],{c:0xfff6b0,s:1.4,l:.14,ad:1});pr=nx}}
      else if(f.k==='splash'){if(f.w==='dra')snd('fire',X);else if(f.w==='col'||f.w==='res'){snd('heavy',X);G.sh=Math.max(G.sh,.14);dust(X,Z,1.2,10)}else if(f.w==='yet'){snd('snow',X,0,.8);burst(14,X,.6,Z,3,{c:0xffffff,s:.28,l:.6,g:7})}ringFx(X,Z,(f.r||42)/K,f.c,.35);burst(12,X,.5,Z,2.6,{c:0xffffff,c1:f.c,s:.35,s1:.1,l:.45,ad:.8})}
      else if(f.k==='slash'){snd(SH[f.w]||'slash',X,0,f.w==='frm'||f.w==='pix'||f.w==='osl'?.35:.75);if(AC[f.w]&&f.a!=null)arcFx(X,f.w==='col'?1.2:.8,Z,f.a,f.w==='col'?1.9:f.w==='pix'||f.w==='osl'?.7:1.15,AC[f.w]);burst(5,X,.8,Z,2.4,{c:0xfff3d0,s:.24,l:.22,k:3,ad:1})}
      else if(f.k==='td'){G.hop=4;snd('cheer',X);snd('win',X,.1,.8);for(i=0;i<90;i++)part(X+rr(-.5,.5),rr(.2,1),rr(-5,5),{vx:(f.x<480?1:-1)*rr(1,6),vy:rr(3,8),vz:rr(-1,1),g:7,dr:.8,c:[0xffd23f,0xffffff,TP[f.team].m,TP[f.team].l][i%4],s:.2,l:rr(1.2,2.2),k:2})}
    });
    for(var k in G.proj){var p=G.proj[k];p.t+=dt;var u=Math.min(1,p.t/p.d),b=p.b,h=(p.w==='arrow'?.55:p.w==='ball'?1.1:p.w==='bullet'?0:.35)*Math.sin(u*PI),x=lerp(p.a[0],b[0],u),y=lerp(p.a[1],b[1],u)+h,z=lerp(p.a[2],b[2],u);
      if(p.o){if(p.px!=null)p.o.lookAt(x*2-p.px,y*2-p.py,z*2-p.pz);p.o.position.set(x,y,z);if(p.w==='ball')p.o.rotation.x+=p.t*9}
      if(p.w==='orb')part(x,y,z,{c:0xe9b0ff,c1:0x7a3cf0,s:.5,s1:.05,l:.3,ad:.9});else if(p.w==='soul')part(x,y,z,{c:0xbfffd0,c1:0x2ad070,s:.5,s1:.05,l:.35,ad:.9});else if(p.w==='time')part(x,y,z,{c:0xc8fff6,c1:0x1fb0a0,s:.45,s1:.05,l:.32,ad:.9});else if(p.w==='snow')part(x,y,z,{c:0xffffff,s:.2,s1:.05,l:.35,g:3});else if(p.w==='leaf')part(x,y,z,{c:0xd8ffb0,c1:0x4fc04a,s:.3,s1:.05,l:.3,ad:.6});else if(p.w==='ball')part(x,y,z,{c:0x8a827a,s:.25,s1:.6,l:.4,k:1,a:.4});else if(p.w==='bullet')part(x,y,z,{c:0xfff3c0,s:.22,s1:.02,l:.16,ad:1});p.px=x;p.py=y;p.pz=z;
      if(u>=1){if(p.w==='ball'||p.w==='bullet')burst(6,x,y,z,2.4,{c:0xffe9a8,c1:0xff7a1e,s:.32,s1:.1,l:.3,k:1,ad:.5});else if(p.w==='arrow')burst(4,x,y,z,1.8,{c:0xffffff,s:.18,l:.2,k:3,ad:1});if(p.o)freeMesh(p.o);delete G.proj[k]}}
    G.met=G.met.filter(function(q){q.t+=dt;var u=Math.min(1,q.t/q.d);if(u>=1){give(q);return false}q.g.position.set(q.x-6*(1-u),9.5*(1-u*u)+.1,q.z-2.5*(1-u));q.mesh.rotation.set(0,0,-.55);q.mesh.scale.setScalar(1.15);for(var i=0;i<3;i++)part(q.g.position.x-rr(0,.6),q.g.position.y+rr(.6,1.6),q.g.position.z+rr(-.3,.3),{vx:-1,vy:2,c:0xffe27a,c1:0xf0401a,s:.9,s1:.2,l:.4,k:1,ad:.6});return true});
    G.ice=G.ice.filter(function(q){q.t+=dt;var u=q.t<.18?q.t/.18:q.t>1.5?Math.max(0,1-(q.t-1.5)/.4):1;if(q.t>1.9){give(q);return false}q.g.position.set(q.x,0,q.z);q.mesh.rotation.y=1;q.mesh.scale.set(q.r*.75*u,q.r*.5*u*(1+.15*Math.sin(Math.min(1,q.t*3)*PI)),q.r*.75*u);return true});
    G.cloud=G.cloud.filter(function(q){q.t+=dt;if(q.t>1.1){give(q);return false}var u=q.t<.2?q.t/.2:q.t>.8?Math.max(.001,1-(q.t-.8)/.3):1;q.g.position.set(q.x,3.4,q.z-.2);q.mesh.scale.setScalar(1.25*u);return true});
    if(G.cour){var c=G.cour;c.t+=dt;if(!c.a)c.a=reset(take('cour',0));c.a.g.position.set(c.x,1+c.t*2.1,c.z);c.a.mesh.rotation.y=c.t*6;c.a.mesh.scale.setScalar(2.2*Math.min(1,c.t*5)*(c.t>1.5?Math.max(.01,1-(c.t-1.5)*3):1));if(Math.random()<dt*40)part(c.x+rr(-.8,.8),1+c.t*2.1+rr(-.2,1),c.z,{c:0xffe07a,s:.26,l:.6,k:3,ad:1});if(c.t>1.8){give(c.a);G.cour=null}}
    if(G.t-(G.gcT||0)>4){G.gcT=G.t;for(k in G.seen)if(G.t-G.seen[k]>6)delete G.seen[k]}}
  var PM={},PF={};
  function projMesh(w,t){if(w==='orb'||w==='soul'||w==='leaf'||w==='time')return null;var k=w+(t||0);if(PF[k]&&PF[k].length){var m=PF[k].pop();m.visible=true;return m}if(!PM[k]){var M=new P.Mdl([['root',null,0,0,0]]);if(w==='arrow'){M.tub([[0,0,-.4,.03],[0,0,.35,.03]],0xd8b070,'root',{seg:5,sub:1});M.add(P.tube([[0,0,0,.08],[0,.22,0,.005]],5,1),0xe6edf4,'root',{p:[0,0,.32],r:[PI/2,0,0]});[0,1,2].forEach(function(i){M.add(P.rbox(.02,.14,.24,.008,1),TP[t||0].m,'root',{p:[Math.sin(i*2.09)*.07,Math.cos(i*2.09)*.07,-.32],r:[0,0,-i*2.09]})})}else if(w==='snow')M.sph(0,0,0,.24,.24,.24,0xffffff,'root',{ro:.95});else M.sph(0,0,0,w==='ball'?.2:.08,w==='ball'?.2:.08,w==='ball'?.2:.22,w==='ball'?0x2b2a36:0xffe27a,'root',{gl:w==='ball'?0:1.4});PM[k]=M.build(9)}
    var g=new T.Mesh(PM[k],G.sm.m);g.castShadow=true;g.add(new T.Mesh(PM[k],G.sm.o));g.userData.k=k;G.sc.add(g);return g}
  function freeMesh(m){m.visible=false;(PF[m.userData.k]=PF[m.userData.k]||[]).push(m)}

  /* ---------- aperçu de pose ---------- */
  function ghost(o){var g=o.ghost;if(G.gh&&(!g||g.id!==G.gh.key||g.spell||!g.on)){G.gh.l.forEach(function(a){a.m.m.transparent=false;a.m.m.opacity=1;a.out.visible=true;give(a)});G.gh=null}
    var zs=G.zone;zs[0].visible=zs[1].visible=!!g;G.rng.visible=!!(g&&g.on);if(!g)return;var s=g.team?1:-1;if(g.spell){zs[0].visible=false;zs[1].scale.set(22,1,10.2);zs[1].position.set(0,.025,0)}else{zs[1].scale.set(10.2,1,10.2);zs[1].position.set(s*5.85,.025,0);zs[0].scale.set(10.6,1,10.2);zs[0].position.set(-s*5.7,.025,0)}zs[1].material.color.set(TP[g.team].l);zs[1].material.opacity=.13+.05*Math.sin(G.t*4);zs[0].material.opacity=.3;
    if(!g.on)return;var X=wx(g.x),Z=wz(g.y);G.rng.position.set(X,.06,Z);var r=(g.spell?g.r:g.r)/K*2;G.rng.visible=r>0;G.rng.scale.set(r,1,r);G.rng.material.color.set(!g.ok?0xff4a30:g.spell?0xffd23f:0xffffff);G.rng.material.opacity=g.spell?.95:.5;if(g.spell)return;
    if(!G.gh){G.gh={key:g.id,l:[]};for(var i=0;i<g.n;i++){var a=reset(take(g.id,g.team));a.m.m.transparent=true;a.out.visible=true;G.gh.l.push(a)}}
    G.gh.l.forEach(function(a,i){var an=i/g.n*6.283,cf=P.CFG[g.id];a.g.position.set(X+(g.n>1?Math.cos(an)*14/K:0),(cf.fly||0)+.05,Z+(g.n>1?Math.sin(an)*14/K:0));a.mesh.scale.setScalar(cf.k);a.mesh.rotation.y=g.team?-PI/2:PI/2;a.m.m.opacity=.72;a.U.t.value.set(g.ok?.75:1,g.ok?.9:.2,g.ok?1:.12,g.ok?.25:.7);a.A.t=G.t;a.A.sp=.0;P.pose(g.id,a.A,a.B)})}

  /* ---------- caméra ---------- */
  var V=new T.Vector3(),GP={p:new T.Vector3(0,19.6,15.4),l:new T.Vector3(0,0,.78),f:28.9};
  function setCam(o,dt){var c=G.cam,p=GP.p.clone(),l=GP.l.clone(),f=GP.f;
    if(o.lobby){var t=G.t*.16;p.set(-.6+Math.sin(t)*.6,2.5+Math.sin(t*1.4)*.12,11.6);l.set(-2.1,1.62,1);f=30;G.lob=1}
    else{if(G.lob){G.lob=0;G.intro=0}G.intro+=dt;var k=clamp(G.intro/1.35,0,1),sd=o.team&&!o.spect?-1:1;k=k*k*(3-2*k);if(k<1){p.lerp(V.set(-3*sd,7,13),1-k);l.lerp(V.set(-6.5*sd,1,0),1-k)}
      if(o.focus)G.fo=o.focus;G.cz=clamp((G.cz||0)+(o.focus?dt*(o.slow?1.8:.7):-dt*1.4),0,1);if(G.cz>0&&G.fo){var e=G.cz*G.cz*(3-2*G.cz)*.38;p.lerp(V.set(wx(G.fo.x)*.8,9,9),e);l.lerp(V.set(wx(G.fo.x),.5,wz(G.fo.y)),e)}}
    G.sh=Math.max(0,G.sh-dt*1.1);var q=G.sh*G.sh*1.6;if(q>0&&!o.lobby){p.x+=rr(-q,q);p.y+=rr(-q,q);l.x+=rr(-q,q)*.6}
    c.position.copy(p);c.near=o.lobby?7.4:.5;c.fov=f;c.lookAt(l);c.updateProjectionMatrix();c.updateMatrixWorld();G.pm.uniforms.k.value=G.R.domElement.height/(2*Math.tan(f*PI/360))}
  function project(x,y,h){V.set(wx(x),h||0,wz(y)).project(G.cam);return [(V.x*.5+.5)*960,(.5-V.y*.5)*540]}
  function proj3(x,y,z){V.set(x,y,z).project(G.cam);return [(V.x*.5+.5)*960,(.5-V.y*.5)*540]}
  function pick(px,py){if(!G)return [px,py];V.set(px/480-1,1-py/270,.5).unproject(G.cam);var c=G.cam.position,k=c.y/(c.y-V.y);if(c.y-V.y<=.001)return [480,-99];return [(c.x+(V.x-c.x)*k)*K+480,(c.z+(V.z-c.z)*k)*K+240]}

  /* ---------- présentation du deck sur l'accueil ---------- */
  function sad(A,B){var t=A.t+A.sd;if(B.head){B.head.rotation.x+=.42;B.head.rotation.y=Math.sin(t*1.8)*.22}if(B.chest)B.chest.rotation.x+=.14;if(B.eyes)B.eyes.scale.y*=.55;if(B.armR&&B.legR){B.armR.rotation.x*=.3;B.armL.rotation.x*=.3}}
  function lineup(o,dt){var deck=o.deck;var ids=deck.filter(function(k){return !CD[k].spell}).slice(0,6),key=ids.map(function(id){return id+(window.TWC&&TWC.gold(id)?'*':'')}).join();if(G.lk!==key){dropLine();G.lk=key;G.ll=ids.map(function(id,i){var a=reset(take(id,0));a.t0=i*.09;a.t=0;a.U.k.value=window.TWC&&TWC.gold(id)?1:0;return a})}
    var SL=[[-3.7,2.9],[-2.15,3.1],[-5.3,2.3],[-.75,2.4],[-4.6,.7],[-2.9,.5]],n=0;G.ll.forEach(function(a,i){a.t+=dt;var cf=P.CFG[a.id],u=clamp((a.t-a.t0)/.45,0,1),y=(1-u)*(1-u)*5;if(u>=1&&!a.ok){a.ok=1;a.land=.3;dust(SL[i][0],SL[i][1],.8,7)}var sq=1;if(a.land>0){a.land-=dt;sq=1-Math.sin(a.land/.3*PI*2)*.2*a.land/.3}a.g.position.set(SL[i][0],y+(cf.fly?.55:0),SL[i][1]);a.g.scale.set(2-sq,sq,2-sq);a.mesh.scale.setScalar(cf.k*(a.id==='col'?.82:1));a.mesh.rotation.y=(SL[i][0]+3)*-.12+.2;a.A.t+=dt;a.A.at+=dt;if(cf.atk&&Math.random()<dt*.09&&a.A.at>3)a.A.at=0;a.A.win=o.mood>0?1:0;a.A.emo=o.mood<0?sad:null;P.pose(a.id,a.A,a.B);mSet(SL[i][0],.035,SL[i][1],0,0,0,1.35*cf.k,1,1.05*cf.k);G.blob.setMatrixAt(n++,mM)});G.blob.count=n;G.ring.count=0;G.blob.instanceMatrix.needsUpdate=true}
  function dropLine(){if(G.ll)G.ll.forEach(function(a){a.ok=0;give(a)});G.ll=null;G.lk=''}

  /* ==================== ÉMOTES 3D ==================== */
  var kf=P.kf,rot=P.rot;
  var EMO=[
    {n:'Mort de rire',c:'cos',k:43,y:-46,w:function(A,B){var t=A.t,s=Math.sin(t*17);A.mo=1.15;B.eyes.scale.y=.14;B.chest.rotation.x=-.16+s*.05;B.head.rotation.set(-.38+s*.08,0,Math.sin(t*4)*.12);B.hips.position.y=B.hips.r0.y+Math.abs(Math.sin(t*8.5))*.05;rot(B.armR,-.75,0,.3);rot(B.foreR,-1.3);rot(B.armL,-.75,0,-.2);rot(B.foreL,-1.35);rot(B.handR,1.9,0,0)}},
    {n:'Snif',c:'pix',k:52,y:-44,w:function(A,B){var t=A.t;A.mo=.9+.3*Math.sin(t*9);B.eyes.scale.y=.45;B.head.rotation.set(.12,Math.sin(t*2.2)*.12,Math.sin(t*10)*.03);rot(B.armR,-1.9,0,-.5);rot(B.armL,-1.9,0,.5);rot(B.foreR,-1.1);rot(B.foreL,-1.1);B.hips.position.y=B.hips.r0.y+Math.sin(t*9)*.025}},
    {n:'Grrr',c:'bel',k:54,y:-42,ry:.7,w:function(A,B,U){var t=A.t,s=Math.sin(t*13);rot(B.neck,.2+Math.abs(s)*.2,Math.sin(t*3)*.12,0);rot(B.fR,-.7*Math.max(0,s));rot(B.f2R,.9*Math.max(0,s));B.root.position.x=Math.sin(t*46)*.015;if(U)U.t.value.set(1,.25,.1,.3+.15*Math.sin(t*8))}},
    {n:'Bravo !',c:'rei',k:39,y:-46,w:function(A,B){var t=A.t,c=Math.abs(Math.sin(t*9));rot(B.armR,-1.25,0,.12-.42*c);rot(B.armL,-1.25,0,-.12+.42*c);rot(B.foreR,-.5,0,.4);rot(B.foreL,-.5,0,-.4);rot(B.handR,1.2,0,0);B.head.rotation.set(-.1+Math.sin(t*4.5)*.06,0,Math.sin(t*4.5)*.1);A.mo=.7;B.hips.position.y=B.hips.r0.y+c*.07}},
    {n:'GG',c:'lan',k:44,y:-46,w:function(A,B){var t=A.t,j=Math.abs(Math.sin(t*5.5));B.hips.position.y=B.hips.r0.y+j*.28;rot(B.armL,-2.75,0,.5+.15*Math.sin(t*11));rot(B.foreL,-.2);rot(B.armR,-2.5,0,-.45);rot(B.foreR,-.15);rot(B.handR,1.35,0,0);rot(B.legR,.35*j);rot(B.legL,-.35*j);rot(B.shinR,.8*j);rot(B.shinL,.8*j);A.mo=.9;B.head.rotation.x=-.18}},
    {n:'Dodo',c:'col',k:34,y:-46,w:function(A,B){var t=A.t,b=Math.sin(t*2.1);B.chest.rotation.x=.24+b*.06;B.head.rotation.set(.45+b*.08,0,.18);B.eyes.scale.y=.08;rot(B.armR,-.3+b*.05,0,.08);rot(B.armL,-.3+b*.05,0,-.08);B.chest.scale.setScalar(1+b*.025)}},
    {n:'Bisou',c:'tir',k:46,y:-46,w:function(A,B){var t=A.t%1.5,p=kf(t,[[0,0],[.35,1],[.6,1],[.8,0]]),o=kf(t,[[.5,0],[.75,1],[1.2,1],[1.5,0]]);B.chest.rotation.set(.1+o*.16-p*.06,0,.08);B.head.rotation.set(-.05,.1,.18*Math.sin(A.t*2));rot(B.armR,-2.1*p-1.35*o,0,.25*p-.1);rot(B.foreR,-1.6*p-.1*o);A.mo=p>.5&&t<.7?.4:.001;if(t>.5&&t<1.1)B.eyes.scale.y=.12}},
    {n:'Danse',c:'osl',k:47,y:-46,w:function(A,B){var t=A.t*7.4,s=Math.sin(t),c=Math.cos(t);B.hips.position.x=s*.14;rot(B.hips,0,s*.25,-s*.16);B.hips.position.y=B.hips.r0.y+Math.abs(c)*.06;rot(B.chest,0,-s*.3,s*.12);rot(B.head,0,-s*.2,-s*.12);var f=Math.sin(t*.5)>0?1:-1;rot(B.armR,.35*f,0,-.25-s*.75);rot(B.armL,.35*f,0,.25-s*.75);rot(B.foreR,-.1);rot(B.foreL,-.1);rot(B.legR,0,0,s*.18);rot(B.legL,0,0,s*.18)}},
    {n:'Oh non !',c:'mag',k:40,y:-46,w:function(A,B){var t=A.t%1.8,j=kf(t,[[0,0],[.12,1],[.5,.25],[1.4,.15],[1.8,0]]);A.mo=.4+j*1.1;B.eyes.scale.set(1.15,1+j*.35,1);B.hat.position.y=B.hat.r0.y+j*.55;B.hat.rotation.z=j*.3*Math.sin(A.t*9);rot(B.armL,-2.3,0,-.15);rot(B.foreL,-1.45);B.head.rotation.set(-.12*j,Math.sin(A.t*18)*.06,0);B.hips.position.y=B.hips.r0.y+j*.12}},
    {n:'Ça chauffe',c:'dra',k:34,y:-40,ry:.75,w:function(A,B){var t=A.t%1.6;A.at=t<.9?t:9;A.mo=kf(t,[[.1,0],[.25,1],[.8,1],[1,0]])}}];
  function emoAct(i,team,p){var e=EMO[i],a=G.pool['em'+i+team+p];if(!a){var m=mats(.03),o=P.make(e.c,team,m.m,m.o),g=new T.Group();g.add(o.mesh);a={g:g,mesh:o.mesh,B:o.B,U:m.U,A:{id:e.c,t:0,sd:.7,ph:0,sp:0,at:9,yv:0}};a.A.emo=function(A,B){e.w(A,B,a.U)};G.pool['em'+i+team+p]=a}return a}
  function poseEmo(i,a,t){a.A.t=t;a.A.at=9;a.A.mo=null;var e=EMO[i];if(e.c==='dra'){var A=a.A,f=A.emo;A.emo=null;e.w(A,a.B);P.pose(e.c,A,a.B);A.emo=f}else{P.pose(e.c,a.A,a.B);if(a.A.mo!=null){var m=a.A.mo;a.B.mouth.scale.set(m>.01?1.2:.001,Math.max(.001,m*1.3),m>.01?1:.001);if(a.B.smile)a.B.smile.scale.setScalar(m>.01?.001:1)}}}
  /* bulle : slot 0..3, x,y en pixels de scène */
  function emotes(list,dt){G.em.forEach(function(s,i){if(s&&!list.some(function(e){return e.p===i&&e.i===s.i&&e.n===s.n})){G.es.remove(s.g);G.em[i]=null}});
    list.forEach(function(e){var s=G.em[e.p];if(!s){var g=new T.Group(),b=new T.Mesh(G.bub,new T.MeshBasicMaterial({color:0xfffaf0,toneMapped:false})),k=new T.Mesh(G.bub,new T.MeshBasicMaterial({color:0x141210}));k.scale.setScalar(1.075);k.position.set(0,-1,-302);b.position.z=-300;g.add(k);g.add(b);var a=emoAct(e.i,e.team,e.p);a.g=new T.Group();a.g.add(a.mesh);g.add(a.g);s=G.em[e.p]={g:g,a:a,t:0,i:e.i,n:e.n};G.es.add(g)}
      s.t+=dt;var d=EMO[e.i],u=Math.min(1,s.t/.22),pop=u<1?1.18*Math.sin(u*PI*.62)+.0:1+.06*Math.exp(-(s.t-.22)*9)*Math.cos((s.t-.22)*26);if(e.t<.2)pop*=Math.max(.001,e.t/.2);s.k=pop;s.x=e.x;s.y=e.y;s.g.position.set(e.x,540-e.y,0);s.g.scale.setScalar(pop);poseEmo(e.i,s.a,s.t);s.a.mesh.scale.setScalar(d.k);s.a.g.position.y=d.y;s.a.g.rotation.set(.16,(d.ry==null?.0:d.ry)+Math.sin(s.t*1.3)*.12,0)})}
  /* larmes, cœurs, Z, flammes… dessinés par-dessus en 2D */
  function heart(g,x,y,s){g.beginPath();g.moveTo(x,y+s*.35);g.bezierCurveTo(x-s*1.2,y-s*.5,x-s*.45,y-s*1.15,x,y-s*.45);g.bezierCurveTo(x+s*.45,y-s*1.15,x+s*1.2,y-s*.5,x,y+s*.35);g.fill()}
  function emoFx(g,i,t,x,y,k){g.save();g.translate(x,y);g.scale(k,k);g.lineJoin='round';var j,u;function word(s,px,py,z,c,r){g.save();g.translate(px,py);g.rotate(r||0);g.font='400 '+z+'px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=z*.28;g.strokeStyle='#141210';g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
    function drop(px,py,s){g.fillStyle='#4fb4ff';g.strokeStyle='#1c5a9c';g.lineWidth=1.2;g.beginPath();g.moveTo(px,py-s*1.6);g.quadraticCurveTo(px+s*1.1,py-s*.1,px,py+s*.8);g.quadraticCurveTo(px-s*1.1,py-s*.1,px,py-s*1.6);g.fill();g.stroke()}
    if(i===0){for(j=0;j<4;j++){u=(t*1.5+j*.25)%1;var d=j%2?1:-1;g.globalAlpha=1-u;drop(d*(18+u*34),-16-Math.sin(u*PI)*18,3.6)}g.globalAlpha=1;word('HA',-42,-36+Math.sin(t*14)*3,17,'#ffd23f',-.25);word('HA',42,-44+Math.sin(t*14+2)*3,20,'#ffd23f',.2)}
    else if(i===1){for(j=0;j<14;j++){u=(t*1.25+j/7)%1;d=j%2?1:-1;g.globalAlpha=Math.min(1,(1-u)*2.4);drop(d*(12+u*42),6-Math.sin(u*2.5)*24+u*u*38,3.8-u)}g.globalAlpha=1}
    else if(i===2){for(j=0;j<6;j++){u=(t*1.3+j/6)%1;d=j%2?1:-1;g.globalAlpha=(1-u)*.85;g.fillStyle='#b8ada2';g.beginPath();g.arc(20+d*(4+u*28),-4-u*22,3+u*8,0,7);g.fill()}g.globalAlpha=1;word('GRRR',0,-46+Math.sin(t*30)*1.5,20,'#f0402a',Math.sin(t*22)*.04)}
    else if(i===3){for(j=0;j<7;j++){u=(t*.9+j/7)%1;var a=j*2.4;g.globalAlpha=1-u;g.fillStyle=['#ffd23f','#3a86ff','#f0402a','#7dd85a'][j%4];g.save();g.translate(Math.cos(a)*(18+u*36),-14+Math.sin(a)*(12+u*30)+u*u*18);g.rotate(t*5+j);g.fillRect(-3,-3,6,6);g.restore()}g.globalAlpha=1;if(Math.sin(t*18)<0&&Math.sin(t*9)*Math.sin(t*9)<.3){g.strokeStyle='#ffd23f';g.lineWidth=3;for(j=0;j<6;j++){a=j/6*PI*2;g.beginPath();g.moveTo(Math.cos(a)*9,8+Math.sin(a)*9);g.lineTo(Math.cos(a)*15,8+Math.sin(a)*15);g.stroke()}}}
    else if(i===4){word('GG',0,40,27+Math.sin(t*11)*2,'#ffd23f',Math.sin(t*5.5)*.07)}
    else if(i===5){for(j=0;j<3;j++){u=(t*.55+j/3)%1;g.globalAlpha=Math.sin(u*PI);word('Z',22+u*22+Math.sin(u*7)*4,-18-u*32,10+u*13,'#8cc2ff',.15)}g.globalAlpha=1}
    else if(i===6){for(j=0;j<3;j++){u=((t%1.5)-.55-j*.13)/.8;if(u<0||u>1)continue;g.globalAlpha=1-u*u;g.fillStyle='#ff4f86';g.strokeStyle='#8c1440';g.lineWidth=2;heart(g,4+u*(38-j*12),-4-u*(24+j*14),8+u*8);g.stroke()}g.globalAlpha=1}
    else if(i===7){for(j=0;j<3;j++){u=(t*.7+j/3)%1;g.globalAlpha=Math.sin(u*PI);d=j%2?1:-1;word('♪',d*(34+Math.sin(u*6)*6),10-u*50,20,['#7dd85a','#ffd23f','#3a86ff'][j],d*.2)}g.globalAlpha=1}
    else if(i===8){word('!?',38,-36+Math.abs(Math.sin(t*8))*-5,28,'#ffd23f',.15)}
    else if(i===9){u=t%1.6;if(u>.2&&u<.95)for(j=0;j<16;j++){var q=(t*3+j/16)%1;g.globalAlpha=(1-q)*.95;g.fillStyle=q<.35?'#fff0a0':q<.7?'#ffa52a':'#f0401a';g.beginPath();g.arc(20+q*42,-4+q*10+Math.sin(j*9+t*20)*q*12,3.5+q*8,0,7);g.fill()}g.globalAlpha=1}
    g.restore()}

  /* ==================== CARTES : portraits rendus une fois puis gardés ==================== */
  var AR=null,ARTS={},QUE=[],busy=false;
  /* id : [échelle, y, rotation, posture] */
  var FR={pix:[.92,-.78,.42,{at:9,win:0}],cos:[1.12,-1.32,.5,{at:.13}],tir:[1.18,-1.42,.75,{at:.2}],bel:[1.08,-1.0,.75,{sp:1,ph:.7}],mag:[1.02,-1.45,.4,{at:.24}],col:[.86,-1.12,.42,{at:.14}],can:[1.35,-.72,.7,{}],frm:[1.15,-.45,.7,{sp:1,ph:.5}],lan:[1.08,-1.32,.7,{at:.24}],gue:[1.08,-1.36,.85,{at:.16}],soi:[1.12,-1.3,.4,{at:.26}],bom:[1.45,-.78,.4,{ph:-.12}],mur:[1.25,-.75,1.05,{}],dra:[.82,-1.2,.7,{at:.3,t:.12}],spe:[1.1,-1.12,.55,{at:.15}],rei:[.98,-1.36,.35,{at:.2}],nec:[.95,-1.42,.35,{at:.24}],met:[.92,-1.25,-.3,{}],gel:[1.05,-.95,.4,{}],ecl:[.95,-1.12,-.2,{}],res:[1.12,-1.32,.4,{at:.2}],yet:[.92,-1.3,.4,{at:.12}],nid:[1.2,-.98,.35,{}],hor:[1.0,-1.55,.4,{at:.2}]};
  function artInit(){if(AR)return AR;var cv=document.createElement('canvas'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});R.__ppSkip=true;R.setPixelRatio(1);R.setClearColor(0,0);var sc=new T.Scene();lights(R,sc);sc.children.forEach(function(l){l.castShadow=false});var rim=new T.DirectionalLight(0x9fd0ff,1.3);rim.position.set(6,5,-7);sc.add(rim);
    AR={R:R,cv:cv,sc:sc,cam:new T.PerspectiveCamera(24,1,.1,50),a:{}};AR.cam.position.set(0,1.0,7.6);AR.cam.lookAt(0,0,0);return AR}
  function artAct(id,n,t){var k=id+n+(t||0);if(!AR.a[k]){var m=mats(.032),o=P.make(id,t||0,m.m,m.o),g=new T.Group();g.add(o.mesh);AR.a[k]={g:g,mesh:o.mesh,B:o.B,U:m.U,A:{id:id,t:1.2,sd:.4+n,ph:0,sp:0,at:9,yv:0}}}return AR.a[k]}
  function artDraw(id,w,h,anim,gold){var A=artInit(),f=FR[id],sm=CD[id].cnt>2,L=sm?[[-.62,.1,-.55,.72],[.66,.14,-.5,.72],[0,-.28,.5,.92]]:[[0,0,0,1]];A.R.setSize(w,h,false);A.cam.aspect=w/h;A.cam.updateProjectionMatrix();var used=[];
    L.forEach(function(q,i){var a=artAct(id,i),s=f[0]*q[3];Object.assign(a.A,{t:1.2,sp:0,ph:0,at:9,win:0},f[3]);if(anim){a.A.t=anim.t+i*.3;a.A.at=anim.at==null?9:anim.at-i*.12;if(a.A.at<0)a.A.at=9;a.A.sp=anim.sp||0;a.A.ph=(anim.ph||0)+i}a.g.position.set(q[0]*1.35,f[1]*(sm?.8:1)+q[1],q[2]);a.g.rotation.y=anim?anim.ry:f[2];a.mesh.scale.setScalar(s);a.U.k.value=gold?1:0;if(id==='met')a.mesh.rotation.z=-.5;if(P.CFG[id])P.pose(id,a.A,a.B);A.sc.add(a.g);used.push(a)});
    A.R.render(A.sc,A.cam);used.forEach(function(a){A.sc.remove(a.g)});return A.cv}
  /* art : « id* » = version dorée, « k0 » à « k2 » = coffres */
  function art(id,vite){if(ARTS[id])return ARTS[id];if(vite)QUE.unshift(id);else if(QUE.indexOf(id)<0)QUE.push(id);pump();return ''}
  function emoArt(i){var k='e'+i;if(ARTS[k])return ARTS[k];if(QUE.indexOf(k)<0)QUE.push(k);pump();return ''}
  function now(k){var u;if(k.charAt(0)==='e'&&k!=='ecl'){var i=+k.slice(1),e=EMO[i],A=artInit();init_em(i);var a=A.a['em'+i],w=112;A.R.setSize(w,w,false);A.cam.aspect=1;A.cam.updateProjectionMatrix();var t=[.3,.45,.2,.35,.28,.6,.62,.2,.16,.42][i];poseEmo(i,a,t);a.mesh.scale.setScalar(e.k/40*1.02);a.g.position.set(0,e.y/40,0);a.g.rotation.set(.05,(e.ry||0)+.1,0);A.sc.add(a.g);A.R.render(A.sc,A.cam);A.sc.remove(a.g);var c=document.createElement('canvas');c.width=c.height=w;var g=c.getContext('2d');g.drawImage(A.cv,0,0);emoFx(g,i,t,w/2,w/2,w/132);u=c.toDataURL()}else if(/^k\d$/.test(k)){var c3=document.createElement('canvas');c3.width=c3.height=260;chest(c3,+k.charAt(1),{t:0,ry:-.45,flat:1});u=c3.toDataURL()}else u=artDraw(k.replace('*',''),240,250,null,k.slice(-1)==='*').toDataURL();ARTS[k]=u;return u}
  function init_em(i){var A=AR,e=EMO[i];if(!A.a['em'+i]){var m=mats(.03),o=P.make(e.c,0,m.m,m.o),g=new T.Group();g.add(o.mesh);var a={g:g,mesh:o.mesh,B:o.B,U:m.U,A:{id:e.c,t:0,sd:.7,ph:0,sp:0,at:9,yv:0}};a.A.emo=function(X,B){e.w(X,B,a.U)};A.a['em'+i]=a}}
  function pump(){if(busy)return;busy=true;setTimeout(function(){var t0=performance.now();while(QUE.length&&performance.now()-t0<14){var k=QUE.shift(),u;try{u=now(k)}catch(e){console.error(e);continue}document.querySelectorAll('img[data-art="'+k+'"]').forEach(function(m){m.src=u})}busy=false;if(QUE.length)pump()},16)}
  /* aperçu animé d'une carte dans l'écran des decks */
  function view(cv,id,t,gold){if(!FR[id])return;var w=cv.width,h=cv.height,c=CD[id],cy=t%4.2,an={t:t,ry:.45+Math.sin(t*.9)*.35};if(!c.spell){if(cy>1.4&&cy<2.6&&c.sp){an.sp=1;an.ph=t*7}else if(cy>=2.6)an.at=(cy-2.6)%1.05}else an.ry=t*.9;var s=artDraw(id,w,h,an,gold),g=cv.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(s,0,0)}

  /* coffre : o = { t horloge, open 0..1, sh tremblement, y hauteur, sq écrasement, ry rotation, flat image fixe } ; rayons et étincelles en 2D */
  var CHC=['#ffd98a','#9fd8ff','#e3a6ff'];
  function chest(cv,k,o){var A=artInit(),w=cv.width,h=cv.height,a=A.a['cof'+k],op=o.open||0,g=cv.getContext('2d'),i;if(!a){var m=mats(.03),q=P.make('cof',k,m.m,m.o),gr=new T.Group();gr.add(q.mesh);a=A.a['cof'+k]={g:gr,mesh:q.mesh,B:q.B}}
    A.R.setSize(w,h,false);A.cam.aspect=w/h;A.cam.updateProjectionMatrix();var s=o.flat?1.05:.92,sq=o.sq||0,sh=o.sh||0,t=o.t||0;a.g.position.set(Math.sin(t*61)*.05*sh,-.92+(o.y||0),0);a.g.rotation.set(.22,(o.ry||0),Math.sin(t*47)*.07*sh);a.g.scale.set(s*(1+sq*.5),s*(1-sq),s*(1+sq*.5));
    a.B.lid.rotation.x=-1.95*op-Math.abs(Math.sin(t*38))*.09*sh;a.B.lock.rotation.x=op*.25;A.sc.add(a.g);A.R.render(A.sc,A.cam);A.sc.remove(a.g);g.clearRect(0,0,w,h);
    var cx=w/2,cy=h*.56,R=Math.max(w,h),c=CHC[k];
    if(!o.flat){g.save();g.translate(cx,cy);g.globalCompositeOperation='lighter';var pw=.1+op*.35+sh*.15;for(i=0;i<14;i++){var an=i/14*PI*2+t*.25;g.globalAlpha=pw*(i%2?1:.6);var gd=g.createRadialGradient(0,0,R*.05,0,0,R*(.35+op*.3));gd.addColorStop(0,c);gd.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gd;g.beginPath();g.moveTo(0,0);g.arc(0,0,R,an-.1,an+.1);g.fill()}g.restore()}
    g.drawImage(A.cv,0,0,w,h);
    if(!o.flat){g.save();g.globalCompositeOperation='lighter';if(op>0){var gd2=g.createRadialGradient(cx,cy-h*.06,0,cx,cy-h*.06,h*.42);gd2.addColorStop(0,'#fffbe0');gd2.addColorStop(.25,c);gd2.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=op*.75;g.fillStyle=gd2;g.fillRect(0,0,w,h)}
      for(i=0;i<(op>0?40:12);i++){var p=(t*(op>0?.55:.22)+i*.377)%1,ax=Math.sin(i*12.9)*w*(op>0?.12+p*.34:.3),ay=op>0?-p*h*.55+p*p*h*.35:-p*h*.5;g.globalAlpha=Math.sin(p*PI);g.fillStyle=i%3?c:'#fff';var z=h*(.006+.008*((i*7)%5)/4)*(op>0?1.5:1);g.beginPath();g.moveTo(cx+ax,cy+ay-z*2);g.lineTo(cx+ax+z*.6,cy+ay);g.lineTo(cx+ax,cy+ay+z*2);g.lineTo(cx+ax-z*.6,cy+ay);g.fill();g.fillRect(cx+ax-z*1.5,cy+ay-z*.35,z*3,z*.7)}g.restore()}}

  /* ==================== UNE IMAGE ==================== */
  /* mort subite : le jour baisse et la lumière vire au rouge */
  var cA=new T.Color(),cR=new T.Color(0xff4a2a),cN=new T.Color(0x2a1030),cM=new T.Color(0x8a2a3a);
  function dusk(o,dt){var w=o.ot&&!o.lobby?1:0;G.ot=G.ot||0;if(G.ot===w&&!w&&!G.otd)return;G.ot+=(w-G.ot)*(1-Math.exp(-dt*1.6));if(!w&&G.ot<.004)G.ot=0;G.otd=G.ot>0;var k=G.ot,A=G.A,U=G.sky.material.uniforms;
    G.li.s.color.copy(cA.set(A.sun)).lerp(cR,.55*k);G.li.s.intensity=2.2-.5*k;G.li.h.color.copy(cA.set(A.hemi)).lerp(cM,.6*k);G.li.h.intensity=.85-.2*k;U.a.value.copy(cA.set(A.sky[0])).lerp(cN,.85*k);U.b.value.copy(cA.set(A.sky[1])).lerp(cM,.8*k);G.sc.background.copy(U.b.value);G.sc.fog.color.copy(U.b.value);
    if(k>.5&&Math.random()<dt*14)part(rr(-12,12),rr(0,.5),rr(-6,6),{vx:rr(-.4,.4),vy:rr(.8,2),c:0xffc04a,c1:0xff3a1a,s:.14,l:2.6,k:3,ad:1})}
  function frame(S,o,dt){var dr=dt;if(o.slow)dt*=.34;G.t+=dt;G.num=(G.num||[]).filter(function(n){n.t-=dt;n.y+=dt*1.3;return n.t>0});G.met=G.met||[];G.ice=G.ice||[];G.cloud=G.cloud||[];
    setArena(S.ar,S.md);G.rm.uniforms.t.value=G.t;var low=(PP.settings&&PP.settings.q)==='basse';
    if(G.sid!==S.id0){G.sid=S.id0;for(var k in G.act){G.act[k].mesh.rotation.x=0;G.act[k].op=null;give(G.act[k])}G.act={};for(k in G.proj)if(G.proj[k].o)freeMesh(G.proj[k].o);G.proj={};G.seen={};G.num=[];G.cz=0;if(G.cour&&G.cour.a)give(G.cour.a);G.cour=null;G.fo=null}
    dusk(o,dr);setCam(o,dr);towers(S,o,dt);if(o.lobby){lineup(o,dt);ghost({})}else{if(G.ll)dropLine();actors(S,o,dt);fxs(S,o,dt);ghost(o)}
    /* tribunes */
    G.hop=Math.max(0,G.hop-dt);var hp=.05+(G.hop>0?.42:0)+(o.win?.35:0);G.crP.forEach(function(c,i){var side=c.x<0?1:2,e=hp*(o.win&&o.win!==side?.15:1),y=Math.abs(Math.sin(G.t*(3.2+c.j*2)+c.p))*e;mSet(c.x,c.y+y,c.z,0,Math.sin(G.t*.6+c.p)*.25,Math.sin(G.t*4+c.p)*.05,c.s,c.s*(1+y*.25),c.s);G.cr.setMatrixAt(i,mM)});G.cr.instanceMatrix.needsUpdate=true;
    /* ambiance : pollen, braises, neige */
    if(!low&&Math.random()<dt*7){var A=G.A,sn=A.tree==='sapin';part(rr(-12,12),sn?rr(3,6):rr(.2,2),rr(-7,6),{vx:rr(-.3,.5),vy:sn?-1:A.lava?rr(.6,1.4):rr(-.1,.35),vz:rr(-.2,.2),c:A.lava?0xffa52a:sn?0xffffff:0xfff6c8,s:sn?.13:.1,l:3,ad:sn?0:.8,k:sn?1:0,a:.8})}
    runFx(dt);G.sf=!G.sf;G.R.shadowMap.autoUpdate=!P.LITE||G.sf;emotes(o.emo||[],dt);G.R.autoClear=true;G.R.render(G.sc,G.cam);if((o.emo||[]).length){G.R.autoClear=false;G.R.clearDepth();var bg=G.es.background;var sk=G.R.__ppSkip;G.R.__ppSkip=true;G.R.render(G.es,G.ec);G.R.__ppSkip=sk;G.es.background=bg;G.R.autoClear=true}}
  /* photo de l'arène pour la miniature et les captures */
  window.TW3={mats:mats,lights:lights,init:function(C,cards){CD=cards;return init(C)},cards:function(c){CD=c},frame:frame,project:project,proj3:proj3,pick:pick,art:art,emoArt:emoArt,view:view,chest:chest,EMO:EMO,emoFx:emoFx,TH:TH,nums:function(){return G&&G.num||[]},slots:function(){return G?G.em:[]},hop:function(){if(G)G.hop=2.5},shake:function(k){if(G)G.sh=Math.max(G.sh,k)},reset:function(){if(G)G.intro=0},state:function(){return G}};
})();

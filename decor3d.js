/* Pixel Pause — les décors 3D communs à tous les jeux (31/12/2026), dans le même style que le perso : formes douces, sculptées, sans arêtes de cube.
   PP.D3 : bloc (boîte aux bords arrondis), fut (cylindre aux bords arrondis), ciel, sol, plante (arbres, sapins, palmiers, buissons, rochers…),
   foule (public qui bouge tout seul), reflets. Les formes sont calculées une fois puis gardées. Chargé après sculpte.js et perso.js. */
(function(){
  'use strict';
  var T=window.THREE,S=window.PPS;if(!T||!S||!window.PP)return;
  var D={},LEG=!!window.PP_LEGER,u=S.u,moins=S.moins,et=S.et,boule=S.boule,boudin=S.boudin,PI=Math.PI,mi=Math.min,ma=Math.max;PP.D3=D;
  /* le hasard des décors est toujours le même : une partie ressemble à la suivante */
  D.des=function(g){var x=(g||7)*7919%2147483647;return function(){return (x=x*16807%2147483647)/2147483647}};

  /* ================= formes de base ================= */
  /* boîte aux bords arrondis : mêmes faces, mêmes groupes et même dessin qu'une BoxGeometry */
  D.bloc=function(w,h,d,b){var m=mi(w,h,d);if(b==null)b=mi(.06,m*.16);if(b<.006||(LEG&&m<.25))return new T.BoxGeometry(w,h,d);
    var g=new T.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal,U=g.attributes.uv,H=[w/2,h/2,d/2],i,k;
    for(i=0;i<p.count;i++){var c=[p.getX(i),p.getY(i),p.getZ(i)],N=[n.getX(i),n.getY(i),n.getZ(i)],q=[],e=[],l=0,ux=0;
      for(k=0;k<3;k++){var s=c[k]<0?-1:1,bord=Math.abs(c[k])>H[k]*.67,v=H[k]-b;q[k]=s*v;/* 2 lignes : la face, et l'arrondi */e[k]=bord?s:0;if(!bord)q[k]=s*v}
      /* sur la face, la ligne du bord de la grille est l'arrondi */
      for(k=0;k<3;k++)l+=e[k]*e[k];var nb=l;l=Math.sqrt(l)||1;
      if(nb>1){p.setXYZ(i,q[0]+e[0]/l*b,q[1]+e[1]/l*b,q[2]+e[2]/l*b);n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}
      else p.setXYZ(i,N[0]?N[0]*H[0]:q[0],N[1]?N[1]*H[1]:q[1],N[2]?N[2]*H[2]:q[2]);
      function re(t){return t<.1?0:t<.5?.04:t<.9?.96:1}U.setXY(i,re(U.getX(i)),re(U.getY(i)))}
    return g};
  /* cylindre aux bords arrondis */
  D.fut=function(rt,rb,h,seg,b){var m=mi(ma(rt,rb),h/2);if(b==null)b=mi(.05,m*.3);if(b<.006||mi(rt,rb)<b*1.2||LEG&&m<.12)return new T.CylinderGeometry(rt,rb,h,seg||20);
    var P=[],k,y=h/2,V2=T.Vector2;P.push(new V2(0,-y));P.push(new V2(rb-b,-y));for(k=1;k<=2;k++)P.push(new V2(rb-b+Math.sin(k*PI/4)*b,-y+b-Math.cos(k*PI/4)*b));for(k=0;k<=2;k++)P.push(new V2(rt-b+Math.cos(k*PI/4)*b,y-b+Math.sin(k*PI/4)*b));P.push(new V2(0,y));
    return new T.LatheGeometry(P,seg||20)};

  /* sculpture → géométrie ; col(x,y,z,nx,ny,nz) → [r,v,b] peint chaque point */
  var formes={};
  function forme(cle,fait){return formes[cle]||(formes[cle]=fait())}
  function geo(l){var nv=0,ni=0,v=0,q=0;l.forEach(function(m){nv+=m.p.length;ni+=m.i.length});var P=new Float32Array(nv),N=new Float32Array(nv),C=new Float32Array(nv),I=nv/3>65535?new Uint32Array(ni):new Uint16Array(ni);
    l.forEach(function(m){P.set(m.p,v*3);N.set(m.n,v*3);C.set(m.c,v*3);for(var i=0;i<m.i.length;i++)I[q++]=m.i[i]+v;v+=m.p.length/3});
    var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(I,1));return g}
  var GROS=1;
  function taille(ops,box,pas,col){var m=S.maille(ops,box,(LEG?pas*1.45:pas)*GROS),n=m.p.length/3,c=new Float32Array(n*3),i;for(i=0;i<n;i++){var r=typeof col==='function'?col(m.p[i*3],m.p[i*3+1],m.p[i*3+2],m.n[i*3],m.n[i*3+1],m.n[i*3+2]):col;c[i*3]=r[0];c[i*3+1]=r[1];c[i*3+2]=r[2]}m.c=c;return m}
  D.taille=taille;D.geo=geo;
  /* colle plusieurs formes en une seule, chacune peinte d'une couleur : [[forme, couleur, x, y, z, rx, ry, rz]…] */
  D.colle=function(l){var e=new T.Object3D();return geo(l.map(function(q){var g=q[0].index?q[0].toNonIndexed():q[0],c=rvb(q[1]),n,C,I,i;e.position.set(q[2]||0,q[3]||0,q[4]||0);e.rotation.set(q[5]||0,q[6]||0,q[7]||0);e.updateMatrix();g=g.clone().applyMatrix4(e.matrix);n=g.attributes.position.count;C=new Float32Array(n*3);I=new Uint32Array(n);for(i=0;i<n;i++){C[i*3]=c[0];C[i*3+1]=c[1];C[i*3+2]=c[2];I[i]=i}return {p:g.attributes.position.array,n:g.attributes.normal.array,c:C,i:I}}))};
  var CO=new T.Color();function rvb(h){CO.set(h);return [CO.r,CO.g,CO.b]}function mel(a,b,t){t=t<0?0:t>1?1:t;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}D.rvb=rvb;D.mel=mel;

  /* ================= temps (vent, public, nuages) ================= */
  var temps={value:0};D.temps=temps;(function tic(){requestAnimationFrame(tic);temps.value=performance.now()/1000%3600})();

  /* ================= reflets et lumière d'ambiance ================= */
  D.reflets=function(R,sc,k){try{if(R&&PP.perso&&PP.perso.reflets&&PP.perso.reflets(T,R,sc)&&k!=null&&'environmentIntensity' in sc)sc.environmentIntensity=k}catch(e){}};

  /* ================= mêmes noms que THREE, en plus beau =================
     « var THREE=PP.D3.T3; » en haut d'un jeu : ses boîtes ont les bords arrondis, ses ronds sont vraiment ronds et ses matières
     reçoivent les reflets. Rien d'autre ne change. Sur téléphone, on garde les formes légères. */
  D.T3=(function(){var X=Object.assign({},T);Object.defineProperty(X,'WebGLRenderer',{get:function(){return T.WebGLRenderer}});if(LEG)return X;
    X.BoxGeometry=function(w,h,d,a,b,c){return a>1||b>1||c>1||(w===1&&h===1&&d===1)||mi(w,h,d)<.05?new T.BoxGeometry(w,h,d,a,b,c):D.bloc(w,h,d)};
    X.CylinderGeometry=function(a,b,h,n,m,o,t,l){return new T.CylinderGeometry(a,b,h,n>=6||n==null?ma(n||0,24):n,m,o,t,l)};
    X.ConeGeometry=function(r,h,n,m,o,t,l){return new T.ConeGeometry(r,h,n>=6||n==null?ma(n||0,22):n,m,o,t,l)};
    X.SphereGeometry=function(r,a,b,c,d,e,f){return new T.SphereGeometry(r,ma(a||0,r<.08?12:22),ma(b||0,r<.08?8:16),c,d,e,f)};
    function std(o,r){o=Object.assign({},o);var s=o.shininess;delete o.shininess;delete o.specular;delete o.reflectivity;if(o.roughness==null)o.roughness=s==null?r:ma(.14,.75-s/160);return new T.MeshStandardMaterial(o)}
    X.MeshLambertMaterial=function(o){return std(o,.82)};X.MeshPhongMaterial=function(o){return std(Object.assign({shininess:30},o),.5)};return X})();
  /* lumière d'extérieur ou de salle toute prête */
  D.eclaire=function(R,sc,o){o=o||{};D.reflets(R,sc,o.env==null?.5:o.env);R.shadowMap.type=T.PCFSoftShadowMap;var h=new T.HemisphereLight(o.ciel||0xe4f1ff,o.terre||0x8a7a64,o.amb==null?.8:o.amb);sc.add(h);var d=new T.DirectionalLight(o.c||0xffefd2,o.i==null?2.4:o.i),s=o.s||16,c=d.shadow;d.position.fromArray(o.p||[8,14,10]);d.castShadow=true;c.camera.left=c.camera.bottom=-s;c.camera.right=c.camera.top=s;c.camera.far=o.far||60;c.mapSize.set(2048,2048);c.bias=-.0004;c.normalBias=.03;c.radius=3;sc.add(d);sc.add(d.target);d.hemi=h;return d};

  /* ================= ciel ================= */
  /* o : haut, bas (couleurs), soleil [x,y,z], nuages 0…1, r (rayon). Suit la caméra. */
  D.ciel=function(sc,o){o=o||{};var so=new T.Vector3().fromArray(o.soleil||[8,9,-14]).normalize();
    var m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{t:temps,h:{value:new T.Color(o.haut||0x3f8fe0)},b:{value:new T.Color(o.bas||0xbfe3f5)},s:{value:so},f:{value:o.fond||0},n:{value:LEG?ma(0,(o.nuages==null?.55:o.nuages)):o.nuages==null?.55:o.nuages},l:{value:new T.Color(o.lueur||0xfff0c8)}},
      vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*(mat3(modelMatrix)*position),1.);gl_Position=p.xyww;}',
      fragmentShader:'uniform float t,n,f;uniform vec3 h,b,s,l;varying vec3 d;float r(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}'+
        'float q(vec2 p){float a=0.,k=.5;for(int i=0;i<'+(LEG?3:5)+';i++){a+=k*v(p);p=p*2.03+vec2(17.,9.);k*=.5;}return a;}'+
        'void main(){vec3 e=normalize(d);float y=max(e.y,0.);vec3 c=mix(b,h,pow(y,.55));if(e.y<0.)c=mix(b,h,f*pow(-e.y,.8));float z=max(dot(e,s),0.);c+=l*(pow(z,6.)*.12+pow(z,60.)*.22);c=mix(c,vec3(1.,.98,.9),smoothstep(.9985,.9992,z));'+
        'if(n<0.&&e.y>.03){vec2 p=vec2(atan(e.x,e.z)*26.,e.y*34.),i=floor(p);float a=r(i);vec2 f=fract(p)-vec2(.3+.4*r(i+3.),.3+.4*r(i+7.));c+=vec3(1.,.96,.86)*step(.86,a)*smoothstep(.13,.02,length(f))*smoothstep(.03,.3,e.y)*(.55+.45*sin(t*1.7+a*90.));}'+
        'if(n>0.&&e.y>.015){vec2 p=e.xz/(e.y+.16)*1.15+t*.006;float a=q(p*1.35),g=smoothstep(1.02-n*.95,1.32-n*.95,a+.16*v(p*.6+4.));float o=q(p*1.35+s.xz*.22);vec3 w=mix(vec3(1.),mix(b,h,.35)*.92,clamp((o-a)*1.6+.32,0.,.75));c=mix(c,w,g*smoothstep(.015,.17,e.y)*.94);}'+
        'gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
    var e=new T.Mesh(new T.SphereGeometry(1,24,16),m);e.scale.setScalar(o.r||50);e.frustumCulled=false;e.renderOrder=-20;e.userData.ciel=1;e.teint=function(h,b){m.uniforms.h.value.set(h);m.uniforms.b.value.set(b);var q=m.uniforms.b.value,w=m.uniforms.h.value,nuit=w.r*.3+w.g*.55+w.b*.15<.05;m.uniforms.n.value=nuit?-1:(o.nuages==null?.55:o.nuages);m.uniforms.l.value.set(nuit?0x000000:0xfff0c8);return e};if(o.nuages==null)e.teint(o.haut||0x3f8fe0,o.bas||0xbfe3f5);sc.add(e);return e};

  /* ================= sols ================= */
  var texs={};
  /* petites textures grises qui se répètent, teintées par la couleur de la matière */
  function tuile(k){if(texs[k])return texs[k];var N=512,c=document.createElement('canvas');c.width=c.height=N;var g=c.getContext('2d'),r=D.des(k.length*31+k.charCodeAt(0)),i;
    function tous(f){/* recopie de l'autre côté : pas de couture */[-N,0,N].forEach(function(a){[-N,0,N].forEach(function(b){g.save();g.translate(a,b);f();g.restore()})})}
    g.fillStyle=k==='herbe'?'#d6d6d6':'#e9e9e9';g.fillRect(0,0,N,N);
    function tache(n,R,al,cl,fo){for(i=0;i<n;i++){var x=r()*N,y=r()*N,q=R*(.4+r()*.8),v=r()<.5?cl:fo;tous(function(){var a=g.createRadialGradient(x,y,0,x,y,q);a.addColorStop(0,'rgba('+v+','+al+')');a.addColorStop(1,'rgba('+v+',0)');g.fillStyle=a;g.fillRect(x-q,y-q,q*2,q*2)})}}
    if(k==='herbe'){tache(26,110,.16,'255,255,255','90,90,90');g.lineCap='round';for(i=0;i<5200;i++){var x=r()*N,y=r()*N,l=5+r()*9,a=-PI/2+(r()-.5)*1.1,v=150+Math.floor(r()*105);g.strokeStyle='rgba('+v+','+v+','+(v-14)+','+(.35+r()*.4)+')';g.lineWidth=1+r()*1.6;var X=Math.cos(a)*l,Y=Math.sin(a)*l;(x<20||y<20||x>N-20||y>N-20?tous:function(f){f()})(function(){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+X*.3,y+Y*.7,x+X,y+Y);g.stroke()})}}
    else if(k==='sable'){tache(22,120,.12,'255,255,255','150,140,120');for(i=0;i<9000;i++){v=r()<.5?255:150;g.fillStyle='rgba('+v+','+v+','+v+',.35)';g.fillRect(r()*N,r()*N,1.4,1.4)}for(i=0;i<9;i++){y=i*N/9+10;g.strokeStyle='rgba(140,130,110,.13)';g.lineWidth=7;tous(function(){g.beginPath();for(var q=0;q<=N;q+=16)g.lineTo(q,y+Math.sin(q/N*PI*4+i)*7);g.stroke()})}}
    else if(k==='neige'){tache(22,140,.16,'255,255,255','190,205,225');for(i=0;i<700;i++){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(r()*N,r()*N,1.5,1.5)}}
    else if(k==='bois'){for(var q=0;q<8;q++){var y0=q*64;v=205+Math.floor(r()*42);g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(0,y0,N,64);for(i=0;i<16;i++){g.strokeStyle='rgba(90,80,70,'+(.05+r()*.12)+')';g.lineWidth=1+r()*2;y=y0+r()*64;g.beginPath();g.moveTo(0,y);g.lineTo(N,y);g.stroke()}g.fillStyle='rgba(40,34,30,.5)';g.fillRect(0,y0,N,2.5);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,y0+2.5,N,2);x=r()*N;g.fillStyle='rgba(40,34,30,.5)';g.fillRect(x,y0,2.5,64)}}
    else if(k==='dalle'){tache(26,120,.12,'255,255,255','120,120,120');for(i=0;i<2600;i++){v=r()<.5?255:110;g.fillStyle='rgba('+v+','+v+','+v+',.2)';g.fillRect(r()*N,r()*N,2,2)}g.fillStyle='rgba(60,60,60,.3)';for(q=0;q<2;q++){g.fillRect(q*256,0,4,N);g.fillRect(0,q*256,N,4)}g.fillStyle='rgba(255,255,255,.35)';for(q=0;q<2;q++){g.fillRect(q*256+4,0,3,N);g.fillRect(0,q*256+4,N,3)}}
    else{tache(26,120,.13,'255,255,255','110,110,110');for(i=0;i<5200;i++){v=r()<.5?255:100;g.fillStyle='rgba('+v+','+v+','+v+',.16)';g.fillRect(r()*N,r()*N,2,2)}}
    var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.dispose=function(){};return texs[k]=t}
  D.tuile=tuile;
  /* devine la matière d'après la couleur demandée */
  D.genre=function(c){CO.set(c);var h={};CO.getHSL(h,T.SRGBColorSpace);if(h.l>.82&&h.s<.75&&(h.h>.45&&h.h<.72||h.s<.2))return 'neige';if(h.h>.19&&h.h<.45&&h.s>.15)return 'herbe';if(h.h>.07&&h.h<=.19&&h.l>.55)return 'sable';return 'lisse'};
  /* matière posée au sol : le dessin suit le monde (pas les coordonnées de l'objet), avec de grandes nuances pour casser la répétition */
  D.matSol=function(c,k,o){o=o||{};k=k||D.genre(c);var m=new T.MeshStandardMaterial({color:c,roughness:o.r==null?(k==='bois'?.55:.95):o.r,metalness:0}),P=1/(o.pas||{herbe:5,sable:9,neige:12,bois:3.2,dalle:4,lisse:8}[k]||6);m.userData.sol=k;
    m.onBeforeCompile=function(sh){sh.uniforms.ppT={value:tuile(k)};sh.vertexShader='varying vec3 ppW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nppW=(modelMatrix*q).xyz;}');
      sh.fragmentShader='uniform sampler2D ppT;varying vec3 ppW;float ppr(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ppv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ppr(i),ppr(i+vec2(1,0)),f.x),mix(ppr(i+vec2(0,1)),ppr(i+vec2(1,1)),f.x),f.y);}\n'+
        sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec2 q=ppW.xz*'+P.toFixed(4)+';vec3 a=texture2D(ppT,q).rgb;'+(k==='bois'||k==='dalle'?'':'vec3 b=texture2D(ppT,q*.37+.31).rgb;a=mix(a,b,.42);')+'float g=ppv(ppW.xz*.11)*.6+ppv(ppW.xz*.034+7.)*.6;diffuseColor.rgb*=a*a*'+(k==='herbe'?'1.42*mix(vec3(.86,.93,.8),vec3(1.1,1.06,.96),g)':'1.18*mix(vec3(.93),vec3(1.04),g)')+';}')};
    m.customProgramCacheKey=function(){return 'sol'+k+P.toFixed(4)};return m};

  /* ================= plantes, rochers ================= */
  function bruit(x,y,z){return Math.sin(x*3.1+y*1.7)*Math.sin(y*2.9-z*2.3)*Math.sin(z*3.3+x*1.3)}
  function feuillage(bs,am,f){/* grosses touffes rondes, bosselées comme de vraies feuilles taillées */var c=S.champ(bs.map(function(b){return u(boule(b[0],b[1],b[2],b[3],b[3]*.88,b[3]),b[3]*.28)}));return function(x,y,z){return c(x,y,z)-am*bruit(x*f,y*f,z*f)-am*.45*bruit(x*f*2.3+1,y*f*2.3,z*f*2.3)}}
  var VERT=[['#2f6b2c','#8fc94a'],['#2b6236','#79b848'],['#3c7030','#a9cf52'],['#7a4a16','#f0a63a'],['#8a3f56','#f4a9c0']];
  function vertDe(k,y0,y1){var a=rvb(VERT[k][0]),b=rvb(VERT[k][1]);return function(x,y,z,nx,ny){var t=(y-y0)/(y1-y0)*.62+ny*.3+.1+bruit(x*5,y*5,z*5)*.12;return mel(a,b,t)}}
  var ECO=rvb('#5b3a22'),ECOc=rvb('#8a5f3a');function ecorce(x,y,z,nx,ny){return mel(ECO,ECOc,.45+.5*Math.sin(Math.atan2(z,x)*7+y*3)*.5+ny*.2)}
  var PL={
    arbre:function(k){var V=[[[0,2.1,0,.78],[.55,1.8,.12,.52],[-.52,1.86,-.1,.55],[.08,2.65,-.05,.55],[.1,1.8,.52,.48],[-.1,1.85,-.5,.5]],[[0,2,0,.62],[.32,2.45,.1,.56],[-.3,2.75,0,.5],[.05,3.1,.05,.42],[-.45,2,.2,.42],[.4,1.75,-.25,.4]],[[0,1.75,0,.7],[.72,1.65,0,.5],[-.72,1.7,.1,.52],[0,2.05,.35,.52],[.3,2.1,-.4,.5],[-.35,2.2,-.25,.48]]][k%3];
      return [taille([u(function(x,y,z){var r=.13+.12*Math.exp(-y*4.5);return (Math.sqrt(x*x+z*z)-r*(1+.13*Math.sin(Math.atan2(z,x)*5)))*.8}),et(function(x,y){return ma(y-1.95,-.06-y)},.02),u(boudin([0,1.1,0],[.42,1.75,.08],.07,.05),.05),u(boudin([0,1.2,0],[-.4,1.8,-.06],.07,.05),.05)],[-.6,-.1,-.45,.6,2,.45],.085,ecorce),
        taille([u(feuillage(V,.075,2.4))],[-1.5,1.05,-1.25,1.5,3.75,1.25],.125,vertDe(k%VERT.length,1.2,3.1))]},
    sapin:function(k){var o=[],i,N=5;for(i=0;i<N;i++)(function(i){var y=.62+i*.52,r=.98-i*.18;o.push(u(function(x,Y,z){var a=Math.atan2(z,x)+i*.7,t=(Y-y)/.86,R=r*(1-t)*(1+.075*Math.sin(a*9))+.0,q=Math.sqrt(x*x+z*z);return ma((q-R)*.6,ma((y+.1*Math.cos(a*9)*q/r-.1*q/r-Y),Y-y-.86)*.8)-.025},.04))})(i);var a=rvb(k%2?'#1f5240':'#1e4d2c'),b=rvb(k%2?'#5fa883':'#6aa84a');
      return [taille([u(boudin([0,-.05,0],[0,.8,0],.15,.11))],[-.2,-.1,-.2,.2,.9,.2],.075,ecorce),taille(o,[-1.15,.45,-1.15,1.15,3.7,1.15],.1,function(x,y,z,nx,ny){return mel(a,b,Math.sqrt(x*x+z*z)*.55+ny*.3+(y-.6)*.07)})]},
    sapinneige:function(){var l=PL.sapin(1),m=l[1],n=m.p.length/3,i;for(i=0;i<n;i++){var t=(m.n[i*3+1]-.12)*3.2+bruit(m.p[i*3]*4,m.p[i*3+1]*4,m.p[i*3+2]*4)*.5;t=t<0?0:t>1?1:t;m.c[i*3]+=(.93-m.c[i*3])*t;m.c[i*3+1]+=(.96-m.c[i*3+1])*t;m.c[i*3+2]+=(1-m.c[i*3+2])*t}return l},
    palmier:function(k){var l=[],i,b=rvb('#3f8a34'),c=rvb('#b4d85a'),tx=.55;l.push(taille([u(S.meche([[0,-.1,0,.2],[.08,1,0,.13],[.25,2.1,0,.115],[tx,3.1,0,.12]])),u(boule(tx-.1,3.05,.1,.12)),u(boule(tx+.1,3.02,.1,.12)),u(boule(tx,3.03,-.13,.12))],[-.3,-.1,-.3,.85,3.3,.3],.07,function(x,y,z,nx,ny){return mel(rvb('#6d4a2a'),rvb('#a87c4c'),.5+.5*Math.sin(y*19))}));
      for(i=0;i<9;i++)(function(i){var a=i/9*PI*2+.2+(i%2)*.12,ca=Math.cos(a),sa=Math.sin(a),L=1.35+(i%3)*.16,H=.55+(i%2)*.22,P=[],N=[],C=[],I=[],n=11,k,w;
        function pt(t,s,c){var r=t*L,y=3.13+r*H-r*r*.62,X=tx+ca*r-sa*s,Z=sa*r+ca*s;P.push(X,y-Math.abs(s)*.5,Z);var q=Math.hypot(.6,1);N.push(-ca*.35*t-sa*s*.6,.92,-sa*.35*t+ca*s*.6);var m=mel(b,c0,t*.6+c);C.push(m[0],m[1],m[2]);return P.length/3-1}
        var c0=c;for(k=0;k<n;k++){var t=k/n,t2=(k+.8)/n,lw=.34*Math.sin(Math.min(1,t*1.05+.1)*PI*.93)+.02;[-1,1].forEach(function(s){var A=pt(t,0,.05),B=pt(t+1/n,0,.05),D=pt(Math.min(1.04,t2+.12),s*lw,.45);if(s>0)I.push(A,D,B,A,B,D);else I.push(A,B,D,A,D,B)})}
        l.push({p:new Float32Array(P),n:new Float32Array(N),c:new Float32Array(C),i:I})})(i);return l},
    buisson:function(k){return [taille([u(feuillage([[0,.3,0,.45],[.42,.24,.06,.34],[-.4,.26,-.05,.36],[.08,.3,.36,.32],[-.05,.34,-.34,.32]],.05,3.4)),et(function(x,y){return -y-.02},.02)],[-.95,-.05,-.85,.95,.95,.85],.085,vertDe(k%VERT.length,-.1,.75))]},
    nuage:function(k){var r=D.des(k+21),b=[],i,n=6+k;for(i=0;i<n;i++){var t=(i+.5)/n*2-1,q=.42*(1-t*t*.65)+r()*.12;b.push([t*1.35,q*.45+r()*.12,(r()-.5)*.5,q])}return [taille([u(feuillage(b,.03,2.2)),et(function(x,y){return -y-.02},.16)],[-2,-.15,-1,2,1.2,1],.11,function(x,y,z,nx,ny){return mel([.72,.79,.9],[1,1,1],.45+ny*.4+y*.35)})]},
    rocher:function(k){var r=D.des(k+3),a=[],i;for(i=0;i<3;i++)a.push(u(boule((r()-.5)*.55,.18+r()*.14,(r()-.5)*.45,.34+r()*.2,.26+r()*.16,.3+r()*.18),.12));for(i=0;i<8;i++){var t=r()*6.3,h=.15+r()*.75;a.push(et(S.plan(Math.cos(t),h,Math.sin(t),.36+r()*.14),.035))}a.push(et(S.plan(0,-1,0,.08),.02));var b=rvb('#6c6a6e'),c=rvb('#b9b4ac');return [taille(a,[-.95,-.12,-.85,.95,.85,.85],.075,function(x,y,z,nx,ny){return mel(b,c,.25+ny*.5+bruit(x*4,y*4,z*4)*.18)})]},
    fleurs:function(k){var l=[],r=D.des(k+11),i,t=[['#ff5a4a','#ffd23a'],['#ffd23a','#f08a1c'],['#ffffff','#ffd23a'],['#c06bff','#ffd23a'],['#ff8ac0','#fff0a0']];for(i=0;i<6;i++){var x=(r()-.5)*.8,z=(r()-.5)*.8,h=.2+r()*.2,c=t[(k+i%2*2)%5],p=rvb(c[0]),q=rvb(c[1]);(function(x,z,h,p,q){l.push(taille([u(boudin([x,-.02,z],[x,h,z],.014,.012))],[x-.05,-.03,z-.05,x+.05,h+.02,z+.05],.022,rvb('#4b8a36')),taille([u(function(X,Y,Z){X-=x;Y-=h;Z-=z;var a=Math.atan2(Z,X),R=.062*(1+.38*Math.cos(a*5));return (Math.sqrt(X*X+Z*Z+Y*Y*5)-R)*.6})],[x-.11,h-.05,z-.11,x+.11,h+.06,z+.11],.022,function(X,Y,Z){return Math.hypot(X-x,Z-z)<.03?q:p}))})(x,z,h,p,q)}return l},
    touffe:function(k){var l=[],r=D.des(k+5),i,a=rvb('#3f7a2c'),b=rvb('#a5d356');for(i=0;i<5;i++){var x=(r()-.5)*.22,z=(r()-.5)*.22,A=r()*6.3,h=.2+r()*.2;l.push(taille([u(S.meche([[x,-.02,z,.024],[x+Math.cos(A)*.04,h*.6,z+Math.sin(A)*.04,.018],[x+Math.cos(A)*.12,h,z+Math.sin(A)*.12,.004]]))],[x-.2,-.03,z-.2,x+.2,h+.04,z+.2],.03,function(X,y){return mel(a,b,y*3)}))}return l}};
  var MP={};
  function matPl(vent){var k=vent?1:0;if(MP[k])return MP[k];var m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});m.dispose=function(){};if(vent){m.onBeforeCompile=function(sh){sh.uniforms.ppt=temps;sh.vertexShader='uniform float ppt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 o=vec3(0.);\n#ifdef USE_INSTANCING\no=instanceMatrix[3].xyz;\n#endif\nfloat k=max(0.,position.y-.35)*.022;transformed.x+=sin(ppt*1.5+o.x*.4+o.z*.7+position.y)*k;transformed.z+=cos(ppt*1.2+o.x*.6+position.y*1.3)*k*.7;}')};m.customProgramCacheKey=function(){return 'vent'}}return MP[k]=m}
  D.matPlante=matPl;
  D.formePlante=function(g,k,loin){k=k||0;var n={arbre:15,sapin:2,rocher:4,buisson:5,fleurs:5,touffe:3,nuage:3}[g]||1;k=k%n;return forme(g+k+(loin?'l'+(+loin):''),function(){GROS=loin===3?4.4:loin===2?2.7:loin?1.75:1;var r;try{r=geo(PL[g](k))}finally{GROS=1}r.dispose=function(){};return r})};
  /* liste : [x, z, taille, y] ; un seul dessin par variante. o.teinte : indice de feuillage (0 à 4) */
  D.plante=function(par,g,liste,o){o=o||{};var nv=o.nv||{arbre:3,sapin:2,rocher:4,buisson:2,fleurs:5,touffe:3,nuage:3}[g]||1,L=[],i,r=D.des(liste.length+g.length),M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),out=[];
    liste.forEach(function(e,i){var k=(o.vars?o.vars[i%o.vars.length]:o.teinte!=null?o.teinte*3+i%3:i%nv);(L[k]=L[k]||[]).push(e)});
    L.forEach(function(l,k){if(!l)return;var kk=g==='arbre'&&o.teinte!=null?k:k,m=new T.InstancedMesh(D.formePlante(g,kk,o.loin),matPl(g!=='rocher'&&g!=='nuage'),l.length);l.forEach(function(e,i){var s=(e[2]||1)*(.9+r()*.2);M.compose(new T.Vector3(e[0],e[3]||0,e[1]),Q.setFromAxisAngle(Y,r()*6.28),new T.Vector3(s,s*(.92+r()*.16),s));m.setMatrixAt(i,M);if(o.couleur!=null)CO.set(o.couleur);else CO.setScalar(1);m.setColorAt(i,CO.multiplyScalar(.88+r()*.2))});
      m.castShadow=g!=='touffe'&&g!=='fleurs';m.receiveShadow=true;m.computeBoundingSphere();par.add(m);out.push(m)});return out};
  /* bouquets semés autour d'une zone libre : dehors(x,z) dit où on a le droit de planter */
  D.seme=function(n,R0,R1,g,ok){var r=D.des(g||3),l=[],i=0;while(l.length<n&&i++<n*8){var a=r()*PI*2,q=Math.sqrt(R0*R0+r()*(R1*R1-R0*R0)),x=Math.cos(a)*q,z=Math.sin(a)*q;if(!ok||ok(x,z))l.push([x,z,.75+r()*.6])}return l};

  /* roche : strates, fissures et grain dans la matière, quelle que soit la pente (les couleurs viennent de la forme) */
  var MRO=null;D.matRoche=function(){if(MRO)return MRO;var m=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});m.dispose=function(){};
    m.onBeforeCompile=function(sh){sh.uniforms.ppT={value:tuile('lisse')};sh.vertexShader='varying vec3 ppW,ppN;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nppW=(modelMatrix*vec4(transformed,1.)).xyz;ppN=mat3(modelMatrix)*normal;');
      sh.fragmentShader='uniform sampler2D ppT;varying vec3 ppW,ppN;float ppr(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float ppv(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ppr(i),ppr(i+vec3(1,0,0)),f.x),mix(ppr(i+vec3(0,1,0)),ppr(i+vec3(1,1,0)),f.x),f.y),mix(mix(ppr(i+vec3(0,0,1)),ppr(i+vec3(1,0,1)),f.x),mix(ppr(i+vec3(0,1,1)),ppr(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
        sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec3 n=abs(normalize(ppN));n/=n.x+n.y+n.z;vec3 p=ppW;float g=texture2D(ppT,p.zy*.35).r*n.x+texture2D(ppT,p.xz*.35).r*n.y+texture2D(ppT,p.xy*.35).r*n.z;float w=ppv(p*vec3(.5,1.1,.5)),q=ppv(p*vec3(1.1,2.6,1.1)+w*3.);float c=abs(ppv(p*vec3(.7,.45,.7)+q*.55+9.)-.5);float s=.5+.5*sin(p.y*3.2+w*7.);diffuseColor.rgb*=g*g*1.42*mix(.84,1.1,q)*mix(.94,1.04,s)*mix(.62,1.,smoothstep(.0,.035,c));}')};
    m.customProgramCacheKey=function(){return 'roche'};return MRO=m};
  /* bosquet : on y ajoute arbres, buissons, rochers et fleurs un par un, puis pose() les dessine par secteur (ce qui est dans le dos n'est pas dessiné) */
  D.bosquet=function(pres){var B={L:{}};pres=pres||90;function a(g,x,z,s,y){var d=Math.hypot(x,z),l=LEG||d>pres?2:1,q=g+'|'+l+'|'+Math.floor((Math.atan2(z,x)/PI+1)*(l===1?2:3.99));(B.L[q]||(B.L[q]=[])).push([x,z,s,y||0])}
    B.arbre=function(x,z,s,k){a(k===1?'sapin':k===2?'palmier':k===3?'sapinneige':'arbre',x,z,s*(k===1||k===3?1.4:1.18))};B.buis=function(x,z,s,y){a('buisson',x,z,s,y)};B.roc=function(x,z,s){a('rocher',x,z,s*1.35)};
    B.fleurs=function(x,z,n,r){for(var i=0;i<Math.max(1,n/4);i++){var t=Math.random()*6.283,d=n<5?0:Math.sqrt(Math.random())*r;a('fleurs',x+Math.cos(t)*d,z+Math.sin(t)*d,1+Math.random()*.4)}};B.touffe=function(x,z,s){a('touffe',x,z,s)};
    B.pose=function(sc){Object.keys(B.L).forEach(function(k){var q=k.split('|');D.plante(sc,q[0],B.L[k],{loin:+q[1],nv:LEG?1:{arbre:2,fleurs:4,rocher:3}[q[0]]||2})});B.L={}};return B};

  /* rocher qui roule, rayon r */
  var MC;D.caillou=function(sc,x,y,z,r){if(!MC){MC=new T.MeshStandardMaterial({vertexColors:true,roughness:1,color:0xd8b48c});MC.dispose=function(){}}
    var g=forme('caillou',function(){var n=D.des(9),a=[u(boule(0,0,0,1,1,1))],i;for(i=0;i<16;i++){var t=n()*6.3,h=n()*2-1,q=Math.sqrt(1-h*h);a.push(et(S.plan(Math.cos(t)*q,h,Math.sin(t)*q,.8+n()*.12),.05))}var b=rvb('#6a5a4c'),c=rvb('#a89480'),o=geo([taille(a,[-1.1,-1.1,-1.1,1.1,1.1,1.1],.1,function(x,y,z){return mel(b,c,.5+bruit(x*3,y*3,z*3)*.6)})]);o.dispose=function(){};return o});
    var m=new T.Mesh(g,MC);m.scale.setScalar(r);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;sc.add(m);return m};
  /* collines et montagnes du fond : une forme bosselée, teintée ; la brume est déjà dans la couleur */
  D.relief=function(k){return forme('relief'+k,function(){var N=56,M=26,P=[],C=[],I=[],i,j,mo=k>=3;for(j=0;j<=M;j++)for(i=0;i<=N;i++){var a=i/N*PI*2,r=j/M,x=Math.cos(a)*r,z=Math.sin(a)*r,y,q=k*3.7,b=0,f=2.2,w=.5,o;
          for(o=0;o<5;o++){var v=bruit(x*f+q,o*1.3+q,z*f-q);b+=w*(mo?1-Math.abs(v)*2.4:v);f*=1.93;w*=.5}
          y=mo?Math.pow(1-r,1.15)*(.62+.42*b)+(r<.04?.02:0):Math.pow(Math.max(0,1-r*r),.8)*(1+.22*b);if(r===1)y=0;P.push(x,y,z);
          var h=mo?Math.min(1,Math.max(0,(y-.42-.13*bruit(x*9,2,z*9))*9)):0,t=mo?.72+.3*b:.86+.3*b+.14*bruit(x*17,1,z*17);C.push(t+(1.65-t)*h,t+(1.7-t)*h,t+(1.8-t)*h)}
        for(j=0;j<M;j++)for(i=0;i<N;i++){var A=j*(N+1)+i,B=A+N+1;I.push(A,A+1,B,B,A+1,B+1)}
        var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.dispose=function(){};return g})};

  /* ================= public ================= */
  /* petits personnages dans le style du perso ; tout bouge dans la carte graphique. pts : [x,y,z,angle] ; assis : jambes pliées */
  /* deux niveaux de détail : v=1 pour les grandes foules (et sur téléphone), 4 fois plus léger */
  var CRS=[];
  function corpsFoule(v){if(CRS[v])return CRS[v];var CR,f=v?LEG?1.35:1.75:1,p=.052*f,no=[.03,.025,.03],bl=[1,1,1],m=S.miroir;
    /* mêmes proportions que le perso : 1,95 de haut, petite tête */
    function tete(){return [taille([u(boule(0,1.75,0,.15,.17,.16)),u(boule(0,1.645,-.03,.1,.09,.105),.06),u(m(boule(.148,1.73,.01,.022,.035,.02)),.015),u(boule(0,1.7,-.16,.018,.026,.022),.02),u(boudin([0,1.46,.01],[0,1.64,.01],.062,.06),.02)],[-.2,1.42,-.21,.2,1.95,.2],.036*f,bl),
      taille([u(m(boule(.056,1.742,-.142,.021,.029,.017)))],[-.1,1.7,-.18,.1,1.79,-.11],.014*f,no)]}
    function bras(h,peau){var a=h?[.19,1.42,0]:[.19,1.4,0],b=h?[.33,1.64,-.03]:[.27,1.15,-.02],c=h?[.28,1.92,-.07]:[.23,.93,-.12];return peau?u(m(boule(c[0],c[1],c[2],.05))):[u(m(boudin(a,b,.07,.058)),.04),u(m(boudin(b,c,.058,.047)),.02)]}
    function haut(h){return geo([taille([u(S.plat(boudin([0,.94,0],[0,1.3,0],.155,.175),0,.78)),u(boule(0,1.41,0,.14,.08,.11),.08)].concat(bras(h)),[-.45,.7,-.25,.45,2.0,.25],p,function(x,y,z,a,b){var k=.8+.2*mi(1,ma(0,(y-.85)*2.6));return [k,k,k]})])}
    function peau(h){return geo(tete().concat([taille([bras(h,1)],[-.42,.8,-.3,.42,2.05,.2],.034*f*(v?1.25:1),bl)]))}
    var jb=[u(m(boudin([.085,.86,0],[.09,.12,0],.082,.058))),u(S.plat(boule(0,.86,0,.15,.09,.15),0,.78),.05),u(m(boule(.095,.055,-.045,.06,.055,.115)),.02)],ja=[u(m(boudin([.085,.8,0],[.1,.78,-.42],.082,.066))),u(m(boudin([.1,.78,-.42],[.1,.36,-.44],.064,.052)),.02),u(S.plat(boule(0,.84,0,.15,.1,.15),0,.78),.05),u(m(boule(.1,.3,-.49,.058,.052,.11)),.02)];
    function j(o){return geo([taille(o,[-.25,-.02,-.65,.25,.97,.2],p*.9,function(x,y,z){return (o===jb?y<.11:y<.35)?[1.7,1.7,1.7]:[.8,.8,.85]})])}
    function chev(k){return geo([taille([u(boule(0,1.775,.015,.168,.18,.175)),moins(S.plan(0,.62,-1,.03+.62*1.78+.07),.03)].concat(k===0?[et(S.plan(0,-1,0,-1.73),.02)]:k===1?[u(boudin([-.12,1.74,.08],[-.13,1.47,.09],.08,.055),.04),u(boudin([.12,1.74,.08],[.13,1.47,.09],.08,.055),.04),u(boule(0,1.6,.1,.13,.15,.065),.05)]:[et(S.plan(0,-1,0,-1.69),.02),u(boule(0,1.95,.03,.07),.02)]),[-.25,1.36,-.25,.25,2.05,.25],.04*f,function(x,y,z,a,b){var q=.75+.25*b+.12*Math.sin(Math.atan2(x,z)*12);return [q,q,q]})])}
    CR={h:[haut(0),haut(1)],p:[peau(0),peau(1)],j:[j(jb),j(ja)],c:[chev(0),chev(1),chev(2)]};['h','p','j','c'].forEach(function(k){CR[k].forEach(function(g){g.dispose=function(){}})});return CRS[v]=CR}
  var HAB=['#e2361b','#f3c623','#3a8ae8','#35b57a','#8b5ce0','#ff8a3d','#f4f0e6','#26303c','#e86aa8','#4cc0c8'],PEAU=['#fbe0cc','#eec3a0','#d9a07a','#b97a52','#8d5634','#5e3820'],CHE=['#17120e','#2b1b12','#6e4322','#8a4a22','#e6cf96','#a8a29a','#e2361b'],PAN=['#2a3a5a','#4a4a52','#6a5236','#c9a27a','#26262c'];
  D.foule=function(par,pts,o){o=o||{};if(LEG&&pts.length>90)pts=pts.filter(function(p,i){return i%3<2});var F=corpsFoule(LEG||pts.length>40?1:0),r=D.des(o.graine||pts.length+5),k={value:o.joie==null?.06:o.joie},grp=new T.Group(),lots={},M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0),e=o.e||.8,hab=o.couleurs||HAB;
    var mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});mat.onBeforeCompile=function(sh){sh.uniforms.ppt=temps;sh.uniforms.ppk=k;sh.vertexShader='uniform float ppt,ppk;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{float a=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*4375.85),w=4.+a*3.5;float s=ppt*w+a*6.28;transformed.y+=abs(sin(s))*ppk*2.2*step(.18,a);float q=max(0.,position.y-.9);transformed.x+=sin(s*.5)*q*(.045+ppk*.12);}\n#endif')};mat.customProgramCacheKey=function(){return 'foule'};
    function met(n,g,i,c){(lots[n]=lots[n]||{g:g,l:[]}).l.push([i,c])}
    var P=pts.map(function(p,i){var h=r()<(o.bras==null?.28:o.bras)?1:0,c=Math.floor(r()*3),a=o.assis?1:0;met('h'+h,F.h[h],i,hab[Math.floor(r()*hab.length)]);met('p'+h,F.p[h],i,PEAU[Math.floor(r()*6)]);met('c'+c,F.c[c],i,CHE[Math.floor(r()*7)]);if(!o.sansJambes)met('j'+a,F.j[a],i,PAN[Math.floor(r()*5)]);
      var s=e*(.92+r()*.16);return M.compose(new T.Vector3(p[0],p[1],p[2]),Q.setFromAxisAngle(Y,(p[3]||0)+(r()-.5)*.3),new T.Vector3(s,s,s)).clone()});
    Object.keys(lots).forEach(function(n){var L=lots[n],m=new T.InstancedMesh(L.g,mat,L.l.length);L.l.forEach(function(x,j){m.setMatrixAt(j,P[x[0]]);m.setColorAt(j,CO.set(x[1]))});m.receiveShadow=true;m.castShadow=!!o.ombre;m.computeBoundingSphere();grp.add(m)});
    par.add(grp);return {g:grp,k:k,base:k.value,/* un instant de joie */joie:function(v){k.value=v}}};
})();

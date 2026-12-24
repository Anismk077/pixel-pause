/* Pixel Pause — studio des miniatures : petites scènes 3D façon jouets, trait d'encre, couleurs du site.
   Chaque jeu est une fonction dans scenes-*.js : J('id', function(){ ... }). Rendu par rendre.js. */
(function(){
  'use strict';
  var T=THREE,W=1280,H=720,JX={};window.JX=JX;window.J=function(id,f){JX[id]=f};
  var C=window.C={red:'#e2361b',yel:'#f6c420',grn:'#35d08a',blu:'#3a9dff',pur:'#9558f5',ora:'#ff8a2b',pnk:'#ff6fae',ink:'#1b1714',pap:'#f4eee2',wht:'#ffffff',wood:'#b87842',dwood:'#7d4a29',grs:'#6cc04a',dgrs:'#3f9440',sky:'#8fd6ff',nav:'#1d2b57',ngt:'#1c1836',gry:'#8d8f98',dgry:'#43444e',skin:'#e0a578',sand:'#f0d49a',ice:'#dff3ff',cre:'#efe3c8',brk:'#b8492f',gold:'#ffc62e',tea:'#23b5a8'};
  function col(c){return new T.Color(C[c]||c)}
  var R,rt,quad,post,qs,qc,env,font,sc,cam,par,fitO;
  window.studioInit=async function(fontB64){
    font=opentype.parse(Uint8Array.from(atob(fontB64),function(c){return c.charCodeAt(0)}).buffer);
    R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);document.body.appendChild(R.domElement);
    R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;
    rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});rt.depthTexture=new T.DepthTexture(W,H);
    /* reflets doux de studio : deux grands panneaux lumineux */
    var es=new T.Scene();es.background=new T.Color(.42,.42,.45);[[0,6,0,8,8,3],[-7,3,3,4,5,2.2],[7,2,4,3,5,1.4]].forEach(function(p){var m=new T.Mesh(new T.PlaneGeometry(p[3],p[4]),new T.MeshBasicMaterial({color:new T.Color(p[5],p[5],p[5]),side:T.DoubleSide}));m.position.set(p[0],p[1],p[2]);m.lookAt(0,0,0);es.add(m)});
    env=new T.PMREMGenerator(R).fromScene(es,.03).texture;
    post=new T.ShaderMaterial({uniforms:{t:{value:rt.texture},d:{value:rt.depthTexture},px:{value:new T.Vector2(1/W,1/H)},n:{value:.1},f:{value:200},ink:{value:1},k:{value:1}},
      vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'varying vec2 u;uniform sampler2D t,d;uniform vec2 px;uniform float n,f,ink,k;float z(vec2 p){float q=texture2D(d,p).x*2.-1.;return 2.*n*f/(f+n-q*(f-n));}'+
        'void main(){vec4 c=texture2D(t,u);float a=z(u),e=0.;for(int i=0;i<12;i++){float g=6.28318*float(i)/12.;vec2 o=vec2(cos(g),sin(g))*px*2.6;float b=z(u+o),b2=z(u-o);float lap=(b+b2-2.*a);float th=a*.028*k;e=max(e,smoothstep(th,th*1.8,abs(lap)));}'+
        'c.rgb=mix(c.rgb,vec3(.0095,.007,.005),e*ink);gl_FragColor=vec4(c.rgb,1.);\n#include <colorspace_fragment>\n}',depthTest:false});
    qs=new T.Scene();quad=new T.Mesh(new T.PlaneGeometry(2,2),post);quad.frustumCulled=false;qs.add(quad);qc=new T.Camera();
  };
  /* ---------- matières et formes ---------- */
  function mat(c,o){o=o||{};if(c&&c.isMaterial)return c;if(c&&c.isTexture)return new T.MeshStandardMaterial({map:c,roughness:o.ro==null?.6:o.ro,transparent:!!o.tr,side:o.ds?T.DoubleSide:T.FrontSide,emissive:o.e?0xffffff:0,emissiveMap:o.e?c:null,emissiveIntensity:o.e||0});
    var m=new T.MeshStandardMaterial({color:col(c),roughness:o.ro==null?.5:o.ro,metalness:o.m||0});
    if(o.e){m.emissive=col(c);m.emissiveIntensity=o.e===true?.8:o.e}if(o.a!=null){m.transparent=true;m.opacity=o.a;if(o.a<.9)m.depthWrite=false}if(o.ds)m.side=T.DoubleSide;if(o.flat)m.flatShading=true;return m}
  function put(geo,c,x,y,z,o){o=o||{};var m=new T.Mesh(geo,mat(c,o));place(m,x,y,z,o);m.castShadow=!o.ns&&!(o.a<.9);m.receiveShadow=!o.nr;if(o.bg)m.userData.bg=1;par.add(m);return m}
  function place(m,x,y,z,o){m.position.set(x||0,y||0,z||0);m.rotation.order=o.ord||'YXZ';m.rotation.set(o.rx||0,o.ry||0,o.rz||0);if(o.s)Array.isArray(o.s)?m.scale.set(o.s[0],o.s[1],o.s[2]):m.scale.setScalar(o.s)}
  /* rectangle arrondi, sans points en double (ils font des pointes dans les biseaux) */
  function rshape(w,h,r){var p=[];r=Math.min(r,w*.49,h*.49);[[1,-1,-.5],[1,1,0],[-1,1,.5],[-1,-1,1]].forEach(function(k){for(var i=0;i<=6;i++){var a=(k[2]+i/12)*Math.PI;p.push(new T.Vector2(k[0]*(w/2-r)+Math.cos(a)*r,k[1]*(h/2-r)+Math.sin(a)*r))}});return new T.Shape(p)}
  function extr(shape,d,bev){bev=bev==null?.03:bev;var g=new T.ExtrudeGeometry(shape,{depth:Math.max(.001,d-2*bev),bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelOffset:-bev,bevelSegments:3,curveSegments:16});g.translate(0,0,-Math.max(.001,d-2*bev)/2);return g}
  var X={
    /* boîte aux bords ronds, centrée ; o.r = arrondi */
    box:function(w,h,d,c,x,y,z,o){o=o||{};var r=Math.min(o.r==null?.05:o.r,w/2.01,h/2.01,d/2.01);return put(r<.004?new T.BoxGeometry(w,h,d):extr(rshape(w,h,r),d,r*.6),c,x,y,z,o)},
    /* dalle : arrondi vu du dessus */
    slab:function(w,h,d,c,x,y,z,o){o=o||{};var r=Math.min(o.r==null?.15:o.r,w/2.01,d/2.01),g=extr(rshape(w,d,r),h,Math.min(.04,h/3));g.rotateX(-Math.PI/2);return put(g,c,x,y,z,o)},
    sph:function(r,c,x,y,z,o){return put(new T.SphereGeometry(r,40,28),c,x,y,z,o)},
    dome:function(r,c,x,y,z,o){return put(new T.SphereGeometry(r,40,20,0,Math.PI*2,0,(o&&o.th)||Math.PI/2),c,x,y,z,Object.assign({ds:1},o))},
    cyl:function(rt,rb,h,c,x,y,z,o){o=o||{};var b=Math.min(o.b==null?.03:o.b,h/3,Math.max(rt,rb)/3),n=o.n||48,p=[new T.Vector2(0,-h/2),new T.Vector2(Math.max(0,rb-b),-h/2),new T.Vector2(rb,-h/2+b),new T.Vector2(rt,h/2-b),new T.Vector2(Math.max(0,rt-b),h/2),new T.Vector2(0,h/2)];return put(new T.LatheGeometry(p,n),c,x,y,z,Object.assign({flat:!!o.n||undefined},o))},
    lathe:function(p,c,x,y,z,o){return put(new T.LatheGeometry(p.map(function(q){return new T.Vector2(q[0],q[1])}),48),c,x,y,z,Object.assign({ds:1},o))},
    cone:function(r,h,c,x,y,z,o){return put(new T.ConeGeometry(r,h,(o&&o.n)||40),c,x,y,z,o)},
    tor:function(r,t,c,x,y,z,o){return put(new T.TorusGeometry(r,t,20,56,(o&&o.arc)||Math.PI*2),c,x,y,z,o)},
    cap:function(r,l,c,x,y,z,o){return put(new T.CapsuleGeometry(r,l,10,24),c,x,y,z,o)},
    rock:function(r,c,x,y,z,o){var g=new T.IcosahedronGeometry(r,1),p=g.attributes.position,k=((x||0)*7.3+(z||0)*3.1+r*11);for(var i=0;i<p.count;i++){var a=p.getX(i),b=p.getY(i),e=p.getZ(i),n=1+.16*Math.sin(a/r*3.1+k)*Math.cos(b/r*2.7+k)+.1*Math.sin(e/r*4+k);p.setXYZ(i,a*n,b*n,e*n)}g.computeVertexNormals();return put(g,c,x,y,z,Object.assign({flat:1,ro:.85},o))},
    /* tube qui passe par des points */
    tube:function(p,r,c,o){var v=p.map(function(q){return new T.Vector3(q[0],q[1],q[2]||0)}),k=o&&o.poly?(function(){var cp=new T.CurvePath();for(var i=1;i<v.length;i++)cp.add(new T.LineCurve3(v[i-1],v[i]));return cp})():new T.CatmullRomCurve3(v,!!(o&&o.closed),'catmullrom',.5);return put(new T.TubeGeometry(k,(o&&o.seg)||90,r,14,!!(o&&o.closed)),c,0,0,0,o)},
    /* forme plate découpée : liste de points */
    ext:function(p,d,c,x,y,z,o){var s=new T.Shape();p.forEach(function(q,i){i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1])});return put(extr(s,d,(o&&o.b)==null?.03:o.b),c,x,y,z,o)},
    shape:function(s,d,c,x,y,z,o){return put(extr(s,d,(o&&o.b)==null?.03:o.b),c,x,y,z,o)},
    star:function(r,d,c,x,y,z,o){var p=[],n=(o&&o.k)||5,q=(o&&o.q)||.48;for(var i=0;i<n*2;i++){var a=Math.PI/2+i*Math.PI/n,e=i%2?r*q:r;p.push([Math.cos(a)*e,Math.sin(a)*e])}return X.ext(p,d,c,x,y,z,o)},
    heart:function(s,d,c,x,y,z,o){var h=new T.Shape();h.moveTo(0,-s);h.bezierCurveTo(-s*1.6,-s*.1,-s*1.1,s*1.05,0,s*.42);h.bezierCurveTo(s*1.1,s*1.05,s*1.6,-s*.1,0,-s);return X.shape(h,d,c,x,y,z,o)},
    plane:function(w,h,c,x,y,z,o){return put(new T.PlaneGeometry(w,h),c,x,y,z,o)},
    /* lettres en relief (Anton), centrées ; s = hauteur des capitales */
    txt:function(str,s,d,c,x,y,z,o){var pth=font.getPath(String(str),0,0,s*1.16),sp=new T.ShapePath();pth.commands.forEach(function(q){if(q.type==='M')sp.moveTo(q.x,-q.y);else if(q.type==='L')sp.lineTo(q.x,-q.y);else if(q.type==='Q')sp.quadraticCurveTo(q.x1,-q.y1,q.x,-q.y);else if(q.type==='C')sp.bezierCurveTo(q.x1,-q.y1,q.x2,-q.y2,q.x,-q.y)});
      var sh=sp.toShapes(false),b=Math.min(.02,d/4);if(sh.length&&T.ShapeUtils.area(sh[0].getPoints())===0)sh=[];var g=new T.ExtrudeGeometry(sh,{depth:d-2*b,bevelEnabled:true,bevelSize:b*.6,bevelThickness:b,bevelSegments:2,curveSegments:10});g.computeBoundingBox();var q=g.boundingBox;g.translate(-(q.min.x+q.max.x)/2,-(q.min.y+q.max.y)/2,-(q.min.z+q.max.z)/2);return put(g,c,x,y,z,o)},
    /* groupe : tout ce qui est créé dans f y va */
    g:function(x,y,z,o,f){if(typeof o==='function'){f=o;o={}}var q=new T.Group(),old=par;place(q,x,y,z,o);par.add(q);par=q;f&&f(q);par=old;return q},
    /* texture dessinée */
    tex:function(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');f(g,w,h);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t},
    /* perso du site ; pose : a=[gx,gz,dx,dz] bras, e=[g,d] coudes, l=[g,d] jambes, k=[g,d] genoux, lean, h=[rx,ry] tête */
    perso:function(x,y,z,o){o=o||{};var md=PP.perso.build(Object.assign({},PP.perso.DEF,o.av||{})),p=md.userData.parts,q=new T.Group();place(q,x,y,z,{ry:(o.ry||0)+PI,rx:o.rx&&-o.rx,rz:o.rz&&-o.rz,s:o.s||1,ord:o.ord});q.add(md);p.head.scale.setScalar(o.hs||1.45);par.add(q);
      if(o.a){p.arms[0].rotation.x=o.a[0];p.arms[0].rotation.z=-o.a[1];p.arms[1].rotation.x=o.a[2];p.arms[1].rotation.z=o.a[3]}if(o.e){p.elbows[0].rotation.x=o.e[0];p.elbows[1].rotation.x=o.e[1]}
      if(o.l){p.legs[0].rotation.x=o.l[0];p.legs[1].rotation.x=o.l[1]}if(o.k){p.knees[0].rotation.x=-o.k[0];p.knees[1].rotation.x=-o.k[1]}if(o.lean)p.root.rotation.x=-o.lean;if(o.h){p.head.rotation.x=o.h[0];p.head.rotation.y=o.h[1]}
      md.traverse(function(m){if(m.isMesh){m.castShadow=true;if(o.bg)m.userData.bg=1}});
      q.hand=function(i,f){var old=par;par=p.hands[i];f();par=old};q.head=function(f){var old=par;par=p.head;f();par=old};q.p=p;return q},
    /* fond : dégradé + motif (rays, dots, stars, grid) */
    bg:function(a,b,m){var t=X.tex(1280,720,function(g,w,h){var k=g.createRadialGradient(w/2,h*.52,40,w/2,h*.52,w*.62);k.addColorStop(0,'#'+col(a).getHexString());k.addColorStop(1,'#'+col(b||a).getHexString());g.fillStyle=k;g.fillRect(0,0,w,h);var i;
        if(m==='rays'){g.fillStyle='rgba(255,255,255,.17)';for(i=0;i<16;i++){var q=i*Math.PI/8+.1;g.beginPath();g.moveTo(w/2,h*.55);g.arc(w/2,h*.55,1000,q,q+Math.PI/16);g.fill()}}
        if(m==='dots'){for(var y=0;y<20;y++)for(var x=0;x<34;x++){var dx=x*40+(y%2)*20,dy=y*38,r=Math.max(0,(Math.hypot(dx-w/2,dy-h/2)/w-.2)*22);g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.arc(dx,dy,r,0,7);g.fill()}}
        if(m==='stars'){for(i=0;i<90;i++){var s=Math.sin(i*127.1)*43758.5,u=s-Math.floor(s),s2=Math.sin(i*311.7)*24634.6,v=s2-Math.floor(s2);g.fillStyle=i%5?'rgba(255,255,255,.65)':'#ffd95a';g.beginPath();g.arc(u*w,v*h,1.5+(i%4)*1.1,0,7);g.fill()}}
        if(m==='grid'){g.strokeStyle='rgba(255,255,255,.13)';g.lineWidth=3;for(i=0;i<=w;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke()}for(i=8;i<=h;i+=64){g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}}});sc.background=t},
    /* ciel vertical, pour les scènes avec horizon */
    sky:function(a,b){sc.background=X.tex(16,720,function(g,w,h){var k=g.createLinearGradient(0,0,0,h*.75);k.addColorStop(0,'#'+col(a).getHexString());k.addColorStop(1,'#'+col(b||'#ffffff').getHexString());g.fillStyle=k;g.fillRect(0,0,w,h)})},
    /* sol : couleur = plan plein, sinon juste l'ombre */
    floor:function(c,y,o){var m=c?mat(c,Object.assign({ro:.95},o)):new T.ShadowMaterial({opacity:.24,color:0x141210}),q=new T.Mesh(new T.PlaneGeometry(160,160),m);q.rotation.x=-Math.PI/2;q.position.y=y||0;q.receiveShadow=true;q.userData.bg=1;if(!c)m.depthWrite=false;sc.add(q);return q},
    /* cadrage : direction de vue (angles en degrés), champ, marge ; tout ce qui n'est pas bg doit tenir dedans */
    cam:function(o){fitO=Object.assign(fitO,o)},
    tree:function(x,z,s,o){o=o||{};s=s||1;X.g(x,o.y||0,z,{s:s},function(){X.cyl(.14,.2,.9,'dwood',0,.45,0,o);[[0,1.35,0,.62],[.38,1.1,.15,.42],[-.4,1.12,.05,.44],[.05,1.8,0,.42]].forEach(function(b){X.sph(b[3],o.c||'dgrs',b[0],b[1],b[2],Object.assign({ro:.8},o))})})},
    pine:function(x,z,s,o){o=o||{};s=s||1;X.g(x,o.y||0,z,{s:s},function(){X.cyl(.12,.15,.5,'dwood',0,.25,0,o);[[.75,.95,.8],[.6,.85,1.35],[.42,.75,1.85]].forEach(function(b){X.cone(b[0],b[1],o.c||'#2f8a55',0,b[2],0,Object.assign({ro:.8},o));if(o.snow)X.cone(b[0]*.55,b[1]*.5,'wht',0,b[2]+b[1]*.27,0,Object.assign({ro:.8},o))})})},
    cloud:function(x,y,z,s,o){X.g(x,y,z,{s:s||1},function(){[[0,0,0,.5],[.5,-.08,.05,.36],[-.52,-.1,.02,.38],[.2,.26,-.05,.36],[-.24,.2,.05,.34],[.85,-.18,0,.22],[-.86,-.2,0,.24]].forEach(function(b){X.sph(b[3],'wht',b[0],b[1],b[2],Object.assign({ro:.9},o))})})},
    boom:function(r,x,y,z,o){X.star(r,.12,'yel',x,y,z,Object.assign({k:9,q:.62},o));X.star(r*.66,.12,'ora',x,y,z+.08,Object.assign({k:9,q:.6,},o));X.star(r*.34,.12,'wht',x,y,z+.16,Object.assign({k:9,q:.6},o))},
    flame:function(s,x,y,z,o){X.g(x,y,z,Object.assign({s:s},o),function(){function f(k,c,q){var h=new T.Shape();h.moveTo(0,0);h.bezierCurveTo(-.75*k,0,-.6*k,.75*k,-.28*k,.95*k);h.bezierCurveTo(-.25*k,.7*k,-.1*k,.7*k,-.12*k,.85*k);h.bezierCurveTo(-.2*k,1.2*k,.05*k,1.4*k,.1*k,1.65*k);h.bezierCurveTo(.3*k,1.3*k,.75*k,.7*k,.55*k,.3*k);h.bezierCurveTo(.45*k,.05*k,.2*k,0,0,0);X.shape(h,.14,c,0,.02*q,q*.09,{e:.55})}f(1,'red',0);f(.7,'ora',1);f(.42,'yel',2)})},
    coin:function(x,y,z,s,o){X.g(x,y,z,Object.assign({s:s||1},o),function(){X.cyl(.4,.4,.12,'gold',0,0,0,{rx:Math.PI/2,ro:.3,m:.15});X.tor(.33,.035,'#e09a12',0,0,.06);X.txt('P',.36,.06,'#e09a12',0,0,.07)})},
    ball:function(r,x,y,z,o){X.sph(r,X.tex(1024,512,function(g){g.fillStyle='#fff';g.fillRect(0,0,1024,512);g.fillStyle='#1b1714';for(var j=0;j<3;j++)for(var i=0;i<(j===1?6:5);i++){var a=(i+(j%2)*.5)*(1024/(j===1?6:5)),b=[110,256,402][j],k=j===1?1:1.35;g.beginPath();for(var q=0;q<5;q++){var e=q*Math.PI*2/5-Math.PI/2;g.lineTo(a+Math.cos(e)*48*k,b+Math.sin(e)*48)}g.fill()}g.fillRect(0,0,1024,26);g.fillRect(0,486,1024,26)}),x,y,z,o)},
    car:function(c,x,y,z,o){o=o||{};X.g(x,y,z,o,function(){X.box(1.9,.42,.95,c,0,.42,0,{r:.14});X.box(1.05,.42,.8,o.top||c,-.08,.78,0,{r:.14});X.box(.98,.28,.84,'#bfe6ff',-.08,.79,0,{r:.06,ro:.15});X.box(.16,.3,.86,o.top||c,-.08,.8,0,{r:.03});[[.58,.48],[-.58,.48],[.58,-.48],[-.58,-.48]].forEach(function(w){X.cyl(.22,.22,.16,'ink',w[0],.22,w[1],{rx:Math.PI/2});X.cyl(.11,.11,.18,'#d9d9de',w[0],.22,w[1],{rx:Math.PI/2})});[.28,-.28].forEach(function(k){X.sph(.085,'#fff6c8',.94,.46,k,{e:.5});X.box(.05,.1,.16,'#a01810',-.95,.48,k)});if(o.pol){X.box(.16,.1,.24,'red',-.08,1.04,.14,{e:.6});X.box(.16,.1,.24,'blu',-.08,1.04,-.14,{e:.6})}})},
    card:function(v,s,x,y,z,o){var red=s==='♥'||s==='♦';X.g(x,y,z,o||{},function(){X.box(1,1.4,.05,'wht',0,0,0,{r:.1});X.plane(.94,1.34,X.tex(376,536,function(g,w,h){g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle=red?'#e2361b':'#1b1714';g.textAlign='center';g.textBaseline='middle';g.font='120px Anton';g.fillText(v,72,86);g.font='90px "DejaVu Sans"';g.fillText(s,72,190);g.font='270px "DejaVu Sans"';g.fillText(s,w*.56,h*.64)}),0,0,.028)})},
    chip:function(c,x,y,z,o){X.g(x,y,z,o||{},function(){X.cyl(.42,.42,.13,c,0,0,0);for(var i=0;i<6;i++){var a=i*Math.PI/3;X.box(.12,.135,.14,'wht',Math.cos(a)*.37,0,Math.sin(a)*.37,{ry:-a+Math.PI/2*0,r:.01})}X.cyl(.24,.24,.15,'wht',0,0,0);X.cyl(.19,.19,.16,c,0,0,0)})},
    die:function(n,s,x,y,z,o){o=o||{};X.g(x,y,z,Object.assign({s:s},o),function(){X.box(1,1,1,o.c||'wht',0,0,0,{r:.17});var P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[1,-1],[-1,1]],5:[[-1,-1],[1,1],[1,-1],[-1,1],[0,0]],6:[[-1,-1],[1,1],[1,-1],[-1,1],[-1,0],[1,0]]};var f=[n,n%6+1,(n+2)%6+1];P[f[0]].forEach(function(p){X.sph(.1,n===1?'red':'ink',p[0]*.25,p[1]*.25,.47,{s:[1,1,.45]})});P[f[1]].forEach(function(p){X.sph(.1,'ink',p[0]*.25,.47,p[1]*.25,{s:[1,.45,1]})});P[f[2]].forEach(function(p){X.sph(.1,'ink',.47,p[0]*.25,p[1]*.25,{s:[.45,1,1]});X.sph(.1,'ink',-.47,p[0]*.25,p[1]*.25,{s:[.45,1,1]})})})},
    eyes:function(d,r,x,y,z,o){X.g(x,y,z,o||{},function(){[-1,1].forEach(function(k){X.sph(r,'wht',k*d,0,0);X.sph(r*.55,'ink',k*d,0,r*.62)})})},
    house:function(c,r,x,y,z,o){X.g(x,y,z,o||{},function(){X.box(1.2,1,1.1,c,0,.5,0,{r:.04});X.ext([[-.8,0],[.8,0],[0,.72]],1.3,r,0,.96,0);X.box(.3,.55,.06,'dwood',0,.28,.56,{r:.03});[-.38,.38].forEach(function(k){X.box(.24,.26,.06,'#bfe6ff',k,.62,.56,{r:.02})})})},
    build:function(w,h,d,c,x,y,z,o){X.g(x,y,z,o||{},function(){X.box(w,h,d,c,0,h/2,0,Object.assign({r:.04},o));var nx=Math.max(2,Math.round(w/.42)),ny=Math.round(h/.5);for(var i=0;i<nx;i++)for(var j=0;j<ny;j++)X.box(.2,.26,.04,(i*3+j*5+Math.round(h*7))%4?(o&&o.wc)||'#cfeaff':'yel',(i-(nx-1)/2)*(w/nx),.35+j*(h-.4)/ny,d/2,Object.assign({r:.02,e:o&&o.e},{bg:o&&o.bg}))})},
    raw:put,
    flag:function(x,y,z,c,o){g(x,y,z,o||{},function(){cyl(.035,.035,1.1,'ink',0,.55,0);ext([[0,0],[.62,.2],[0,.4]],.06,c||'red',.03,.68,0)})},
    target:function(r,x,y,z,o){g(x,y,z,o||{},function(){['red','wht','red','wht','red'].forEach(function(c,i){var k=r*(1-i*.21);cyl(k,k,.12,c,0,0,i*.035,{rx:PI/2})})})},
    bomb:function(r,x,y,z,o){g(x,y,z,Object.assign({s:r},o),function(){sph(1,'#2b2830',0,0,0,{ro:.25});cyl(.3,.3,.3,'dgry',.45,.88,0,{rz:-.45});tube([[.55,1.05,0],[.75,1.35,0],[1.05,1.4,0]],.07,'cre');star(.38,.12,'yel',1.12,1.42,.05,{k:7,e:.8});star(.2,.12,'red',1.12,1.42,.12,{k:7,e:.8})})},
    robot:function(c,x,y,z,o){g(x,y,z,o||{},function(){box(1,.8,.75,c,0,1.25,0,{r:.18});box(.76,.46,.1,'ink',0,1.27,.36,{r:.12});[-.18,.18].forEach(function(k){sph(.09,'#7dffcf',k,1.29,.42,{e:1})});cyl(.03,.03,.28,'gry',0,1.75,0);sph(.09,'red',0,1.92,0,{e:.4});box(.8,.65,.6,c,0,.5,0,{r:.15});box(.4,.22,.06,'wht',0,.55,.3,{r:.05});[-.52,.52].forEach(function(k){cap(.1,.3,'gry',k,.5,0)});[-.22,.22].forEach(function(k){box(.24,.22,.4,'dgry',k,.1,.04,{r:.08})})})},
    saucer:function(c,x,y,z,o){g(x,y,z,o||{},function(){lathe([[0,-.22],[.5,-.2],[1,0],[.5,.2],[0,.24]],c,0,0,0);dome(.45,'#a9ecff',0,.15,0,{ro:.1});sph(.17,'grn',0,.28,0);rep(8,function(i){var a=i*PI/4;sph(.08,'yel',Math.cos(a)*.78,-.03,Math.sin(a)*.78,{e:.7})})})},
    ship:function(c,x,y,z,o){g(x,y,z,o||{},function(){lathe([[0,-.9],[.32,-.85],[.42,-.2],[.3,.6],[0,1.25]],c,0,0,0);sph(.22,'#a9ecff',0,.2,.3,{ro:.1,s:[1,1.5,.7]});[-1,1].forEach(function(k){ext([[0,0],[k*.8,-.75],[k*.8,-1.05],[0,-.75]].slice(0,4),.12,'dgry',k*.3,.05,0)});cyl(.2,.28,.22,'dgry',0,-.95,0);cone(.2,.7,'yel',0,-1.4,0,{rx:PI,e:.8});cone(.11,.45,'wht',0,-1.28,.09,{rx:PI,e:.8})})},
    fish:function(c,x,y,z,o){g(x,y,z,o||{},function(){sph(.5,c,0,0,0,{s:[1.25,.85,.55]});ext([[0,0],[-.55,.42],[-.4,0],[-.55,-.42]],.12,c,-.45,0,0);ext([[-.25,0],[.2,0],[-.2,.32]],.1,c,0,.36,0);sph(.13,'wht',.36,.12,.2);sph(.07,'ink',.4,.12,.3)})},
    flower:function(c,x,y,z,o){g(x,y,z,o||{},function(){rep(6,function(i){var a=i*PI/3;sph(.22,c,Math.cos(a)*.27,Math.sin(a)*.27,0,{s:[1,1,.45]})});sph(.18,'yel',0,0,.06,{s:[1,1,.6]})})},
    key:function(t,s,x,y,z,o){o=o||{};g(x,y,z,Object.assign({s:s},o),function(){box(1,1,.42,o.d||'#cfc6b4',0,0,-.08,{r:.14});box(.84,.84,.42,o.c||'wht',0,.03,.06,{r:.14});txt(t,.42,.06,o.t||'ink',0,.03,.28)})},
    bee:function(x,y,z,o){g(x,y,z,o||{},function(){sph(.5,'yel',0,0,0,{s:[1.3,1,1]});[-.22,.15].forEach(function(k){tor(.44,.09,'ink',k,0,0,{ry:PI/2})});[-.25,.25].forEach(function(k){sph(.36,'#e8f8ff',-.05,.6,k,{s:[.6,1,.25],rx:k*1.6,ro:.1})});eyes(.16,.13,.55,.12,.05,{ry:.9});cone(.09,.25,'ink',-.74,0,0,{rz:PI/2})})},
    paddle:function(c,x,y,z,o){g(x,y,z,o||{},function(){cyl(.6,.66,.24,c,0,.12,0,{b:.08});cyl(.26,.3,.42,c,0,.42,0,{b:.1});tor(.45,.05,'wht',0,.25,0,{rx:PI/2})})},
    ghost:function(c,x,y,z,o){g(x,y,z,o||{},function(){lathe([[0,1.2],[.3,1.12],[.5,.85],[.55,.5],[.6,0],[.4,.12],[.2,0],[0,.1]],c,0,0,0);eyes(.2,.15,0,.72,.42)})},
    slime:function(c,x,y,z,o){g(x,y,z,o||{},function(){lathe([[0,1],[.35,.92],[.62,.6],[.78,.22],[.7,0],[0,0]],c,0,0,0,{ro:.15});eyes(.22,.15,0,.55,.52);tube([[-.14,.3,.7],[0,.24,.73],[.14,.3,.7]],.03,'ink')})}
  };
  Object.keys(X).forEach(function(k){window[k==='raw'?'mesh':k]=X[k]});
  window.PI=Math.PI;window.av=function(c,h,hc,sk,o){return Object.assign({topCol:C[c]||c,hair:h||'court',hairCol:hc||'#3a2416',skin:sk||'#eec3a0'},o||{})};window.BLU=av('blu','meche','#6e4322');window.GRN=av('#3f9440','afro','#17120e','#8d5634');window.YEL=av('yel','queue','#8a4a22','#f6dcc4');window.PUR=av('pur','boucle','#17120e','#b97a52');window.rep=function(n,f){for(var i=0;i<n;i++)f(i)};window.rnd=function(i){var s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)};
  window.studioRender=function(id){
    if(sc)sc.traverse(function(o){if(o.geometry)o.geometry.dispose()});
    sc=new T.Scene();par=sc;sc.environment=env;fitO={az:0,el:14,fov:28,m:.93,dx:0,dy:0,z:1,ink:1,k:1};
    var hemi=new T.HemisphereLight(0xffffff,0xc8b8a8,.8);sc.add(hemi);var d=new T.DirectionalLight(0xfff4e2,1.75);sc.add(d,d.target);
    JX[id]();if(!sc.background)X.bg('pap','cre');
    sc.updateMatrixWorld(true);
    /* cadrage automatique */
    var pts=[],bb=new T.Box3(),v=new T.Vector3();
    sc.traverse(function(o){if(!o.isMesh)return;for(var q=o;q;q=q.parent)if(q.userData.bg)return;var p=o.geometry.attributes.position,st=Math.max(1,Math.floor(p.count/60));for(var i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);pts.push(v.clone());bb.expandByPoint(v)}});
    var ctr=bb.getCenter(new T.Vector3()),sz=bb.getSize(new T.Vector3()).length();
    cam=new T.PerspectiveCamera(fitO.fov,W/H,.1,200);var az=fitO.az*PI/180,el=fitO.el*PI/180,dir=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
    if(fitO.pos){cam.position.fromArray(fitO.pos);cam.lookAt(new T.Vector3().fromArray(fitO.at));cam.updateMatrixWorld()}
    else{var dist=sz*2,tg=ctr.clone(),r=new T.Vector3(),u=new T.Vector3();
    for(var it=0;it<14;it++){cam.position.copy(tg).addScaledVector(dir,dist);cam.lookAt(tg);cam.updateMatrixWorld();var a=1e9,b=-1e9,e=1e9,f=-1e9;pts.forEach(function(p){v.copy(p).project(cam);a=Math.min(a,v.x);b=Math.max(b,v.x);e=Math.min(e,v.y);f=Math.max(f,v.y)});
      r.setFromMatrixColumn(cam.matrixWorld,0);u.setFromMatrixColumn(cam.matrixWorld,1);var hh=Math.tan(fitO.fov*PI/360)*dist;tg.addScaledVector(r,(a+b)/2*hh*W/H).addScaledVector(u,(e+f)/2*hh);dist*=Math.max((b-a)/2,(f-e)/2)/fitO.m}
    dist/=fitO.z;var h2=Math.tan(fitO.fov*PI/360)*dist;tg.addScaledVector(r,fitO.dx*h2).addScaledVector(u,fitO.dy*h2);cam.position.copy(tg).addScaledVector(dir,dist);cam.lookAt(tg);cam.updateMatrixWorld()}
    cam.near=.1;cam.updateProjectionMatrix();
    /* lumière qui suit la caméra : ombre vers la droite */
    var rr=Math.min(14,Math.max(1.5,sz*.75)),la=az-.75;d.position.set(ctr.x+Math.sin(la)*rr*1.8,ctr.y+rr*2.5,ctr.z+Math.cos(la)*rr*1.8);d.target.position.copy(ctr);d.castShadow=true;d.shadow.mapSize.set(2048,2048);var s=d.shadow.camera;s.left=s.bottom=-rr*1.5;s.right=s.top=rr*1.5;s.near=.1;s.far=rr*8;d.shadow.bias=-.0006;d.shadow.normalBias=rr*.004;d.shadow.radius=5;
    if(fitO.dark){hemi.intensity*=fitO.dark;d.intensity*=fitO.dark;sc.traverse(function(o){if(o.isMesh&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=fitO.dark})}
    R.setRenderTarget(rt);R.render(sc,cam);R.setRenderTarget(null);
    post.uniforms.n.value=cam.near;post.uniforms.f.value=cam.far;post.uniforms.ink.value=fitO.ink;post.uniforms.k.value=fitO.k;R.render(qs,qc);
    return R.domElement.toDataURL('image/png');
  };
})();

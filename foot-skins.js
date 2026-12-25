/* Pixel Pause — Foot 2v2 : boutique de crampons (v1), sur le modèle du Garage de Pixel Kart (kart-skins.js).
   Icône dorée dans l'écran du foot → boutique payée en zgegcoins (PP.store('zg')).
   - Couleurs (100) : la chaussure de base, seule la couleur change.
   - Épiques (300) : motifs (éclair, damier, flammes, camouflage).
   - Légendaires (1000) : or massif, lave, glace (matières qui brillent).
   - Mythique (10 000) : Comète, dégradé animé + traînée d'étincelles, offerte d'office aux admins.
   Chaussures achetées et équipées : PP.text('ft-shoes') = {o:[ids], e:id} → sauvegardé sur le compte comme le reste.
   En salon, la paire équipée part chez l'hôte (message foot-sh) : tout le monde la voit sur le terrain. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc;
  var PRICE={c:100,e:300,l:1000,m:10000},RAR={c:'Classique',e:'Épique',l:'Légendaire',m:'Mythique'};
  var SHOES=[
    {id:'c-rouge',r:'c',n:'Rouge feu',c:0xe2361b},
    {id:'c-bleu',r:'c',n:'Bleu électrique',c:0x2f6bff},
    {id:'c-jaune',r:'c',n:'Jaune soleil',c:0xf3c623},
    {id:'c-vert',r:'c',n:'Vert menthe',c:0x3fbf6a},
    {id:'c-violet',r:'c',n:'Violet',c:0x7c46c8},
    {id:'c-orange',r:'c',n:'Orange',c:0xff8a1e},
    {id:'c-rose',r:'c',n:'Rose bonbon',c:0xf08bb0},
    {id:'c-turquoise',r:'c',n:'Turquoise',c:0x2ec4c4},
    {id:'c-noir',r:'c',n:'Noir mat',c:0x2a282e},
    {id:'c-blanc',r:'c',n:'Blanc nacré',c:0xf4f1ea},
    {id:'e-eclair',r:'e',n:'Éclair',d:'Jaune avec un zigzag noir',t:'eclair',c:0xf3c623,a:0x141210},
    {id:'e-damier',r:'e',n:'Damier',d:'Cases noires et blanches',t:'damier',c:0xffffff,a:0xe2361b},
    {id:'e-flamme',r:'e',n:'Flammes',d:'Rouge, orange et jaune',t:'flamme',c:0xff6a1e,a:0x141210},
    {id:'e-camo',r:'e',n:'Camouflage',d:'Taches vertes et kaki',t:'camo',c:0x5a7a3a,a:0xf3c623},
    {id:'c-corail',r:'c',n:'Corail',c:0xff6a5a},
    {id:'c-nuit',r:'c',n:'Bleu nuit',c:0x1c2a5a},
    {id:'e-zebre',r:'e',n:'Zèbre',d:'Rayures noires sur blanc',t:'zebre',c:0xf4f1ea,a:0xe2361b},
    {id:'e-leopard',r:'e',n:'Léopard',d:'Taches de fauve',t:'leopard',c:0xe0a050,a:0x2a1a10},
    {id:'e-pixel',r:'e',n:'Pixels',d:'Un damier de bleus rétro',t:'pixel',c:0x2f6bff,a:0xffffff},
    {id:'e-vague',r:'e',n:'Grande vague',d:'Bleu profond et écume',t:'vague',c:0x1d5fa8,a:0xffffff},
    {id:'e-noel',r:'e',n:'Flocons',d:'Rouge d\'hiver, flocons blancs',t:'noel',c:0xb81e24,a:0xffffff},
    {id:'l-or',r:'l',n:'Or massif',d:'Crampons dorés qui brillent',t:'or',c:0xe0a91b,a:0xfff0b0,met:1},
    {id:'l-lave',r:'l',n:'Pas de lave',d:'Roche noire, fissures de lave',t:'lave',c:0x1c1614,a:0xff5a10},
    {id:'l-glace',r:'l',n:'Cristal de glace',d:'Glace bleue transparente',t:'glace',c:0x8fe0ff,a:0xffffff},
    {id:'l-galaxie',r:'l',n:'Galaxie',d:'Nébuleuse violette et étoiles',t:'galaxie',c:0x1b1240,a:0xb58cff},
    {id:'l-arc',r:'l',n:'Prisme',d:'Toutes les couleurs en reflets',t:'arc',c:0xffffff,a:0xffffff},
    {id:'l-circuit',r:'l',n:'Circuit',d:'Pistes électroniques vertes',t:'circuit',c:0x0e2a22,a:0x3fe09a},
    {id:'m-comete',r:'m',n:'Comète',d:'Dégradé animé rose, violet, orange et traînée d\'étincelles',t:'grad',c:0xff4fb4,a:0xffffff,trail:true}];
  var BY={};SHOES.forEach(function(s){BY[s.id]=s});

  /* ---------- paires achetées / équipée (sauvegardées sur le profil, donc sur le compte) ---------- */
  function isAdmin(){var C=PP.cloud,u=C&&C.user&&C.user.uid,a=PP.site&&PP.site.adm;return !!(u&&a&&a.indexOf(u)>=0)}
  function data(){var o=null;try{o=JSON.parse(PP.text('ft-shoes'))}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];o.o=o.o.filter(function(id){return BY[id]});if(o.e&&(!BY[o.e]||(o.o.indexOf(o.e)<0&&!(BY[o.e].r==='m'&&isAdmin()))))o.e='';return o}
  function save(o){PP.text('ft-shoes',JSON.stringify({o:o.o,e:o.e||''}))}
  function owns(id){return data().o.indexOf(id)>=0||(BY[id]&&BY[id].r==='m'&&isAdmin())}
  function equipped(){return data().e||''}
  var subs=[];function changed(){subs.forEach(function(f){try{f()}catch(e){console.error(e)}})}
  function equip(id){var o=data();if(id&&!owns(id))return;o.e=id||'';save(o);changed()}
  function coins(){return Math.max(0,Math.round(PP.zg?PP.zg.coins():PP.store('zg')))}
  function buy(id){var s=BY[id],p=s&&PRICE[s.r];if(!s||owns(id))return false;var c=coins();if(c<p){PP.toast('Pas assez de zgegcoins ('+c+' / '+p+')','warn');return false}
    PP.store('zg',c-p);if(PP.zg)PP.zg.refresh();var o=data();o.o.push(id);o.e=id;save(o);
    PP.toast(s.n+' achetés (−'+p+' zgegcoins) et équipés !','ok');try{PP.sfx&&PP.sfx.play('win')}catch(e){}changed();return true}

  /* ---------- textures des motifs ---------- */
  var TEX={};
  function hex(c){return '#'+('00000'+c.toString(16)).slice(-6)}
  function tex(s){if(TEX[s.id])return TEX[s.id];var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d'),i,j;
    g.fillStyle=hex(s.c);g.fillRect(0,0,128,128);
    if(s.t==='eclair'){g.fillStyle=hex(s.a);g.beginPath();g.moveTo(0,52);for(i=0;i<=8;i++)g.lineTo(i*16,i%2?40:64);for(i=8;i>=0;i--)g.lineTo(i*16,(i%2?40:64)+18);g.fill()}
    else if(s.t==='damier'){g.fillStyle='#141210';for(i=0;i<8;i++)for(j=0;j<8;j++)if((i+j)%2)g.fillRect(i*16,j*16,16,16)}
    else if(s.t==='flamme'){var gr=g.createLinearGradient(0,128,0,0);gr.addColorStop(0,'#c8102e');gr.addColorStop(.55,'#ff6a1e');gr.addColorStop(1,'#ffd23f');g.fillStyle=gr;g.fillRect(0,0,128,128);
      g.fillStyle='#ffd23f';for(i=0;i<6;i++){g.beginPath();g.moveTo(i*22,128);g.quadraticCurveTo(i*22+4,70,i*22+14,40+(i%2)*20);g.quadraticCurveTo(i*22+10,80,i*22+22,128);g.fill()}}
    else if(s.t==='camo'){var cs=['#3b5428','#8a7a4a','#24331a','#6b8a44'];for(i=0;i<34;i++){g.fillStyle=cs[i%4];g.beginPath();g.ellipse((i*37)%128,(i*53)%128,10+(i%3)*6,6+(i%4)*4,i,0,7);g.fill()}}
    else if(s.t==='or'){var go=g.createLinearGradient(0,0,128,128);go.addColorStop(0,'#fff0b0');go.addColorStop(.4,'#e0a91b');go.addColorStop(.7,'#a87408');go.addColorStop(1,'#f4cf5a');g.fillStyle=go;g.fillRect(0,0,128,128)}
    else if(s.t==='lave'){g.strokeStyle='#ff5a10';g.lineWidth=3;for(i=0;i<9;i++){g.beginPath();var x=(i*29)%128,y=(i*41)%128;g.moveTo(x,y);for(j=0;j<4;j++){x+=(j%2?14:-8)+i%3*3;y+=12;g.lineTo(x,y)}g.stroke()}}
    else if(s.t==='glace'){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;for(i=0;i<10;i++){g.beginPath();g.moveTo((i*31)%128,0);g.lineTo((i*31+40)%128,128);g.stroke()}}
    else if(s.t==='zebre'){g.strokeStyle='#17120e';for(i=0;i<9;i++){g.lineWidth=5+i%3*2;g.beginPath();g.moveTo(i*16-4,0);g.bezierCurveTo(i*16+16,40,i*16-18,84,i*16+8,128);g.stroke()}}
    else if(s.t==='leopard'){for(i=0;i<30;i++){var lx=(i*47)%128,ly=(i*71)%128;g.fillStyle='#a8682a';g.beginPath();g.ellipse(lx,ly,7,5,i,0,7);g.fill();g.strokeStyle='#2a1a10';g.lineWidth=3;g.beginPath();g.ellipse(lx,ly,7,5,i,.3,2.6);g.stroke();g.beginPath();g.ellipse(lx,ly,7,5,i,3.4,5.6);g.stroke()}}
    else if(s.t==='pixel'){var px=['#1c3fae','#2f6bff','#6fa0ff','#bcd4ff','#2450d8'];for(i=0;i<16;i++)for(j=0;j<16;j++){g.fillStyle=px[(i*7+j*11+i*j)%5];g.fillRect(i*8,j*8,8,8)}}
    else if(s.t==='vague'){['#2f86d0','#6fc0ea','#ffffff','#174a86'].forEach(function(co,n){g.strokeStyle=co;g.lineWidth=n===2?4:9;for(j=0;j<4;j++){g.beginPath();for(i=0;i<=128;i+=4)g[i?'lineTo':'moveTo'](i,j*34+n*8+Math.sin(i/128*Math.PI*4+n)*7);g.stroke()}})}
    else if(s.t==='noel'){g.strokeStyle='#fff';g.lineWidth=2;for(i=0;i<9;i++){var nx=(i*43+14)%128,ny=(i*59+18)%128;for(j=0;j<3;j++){var na=j*Math.PI/3;g.beginPath();g.moveTo(nx-Math.cos(na)*9,ny-Math.sin(na)*9);g.lineTo(nx+Math.cos(na)*9,ny+Math.sin(na)*9);g.stroke()}}}
    else if(s.t==='galaxie'){[[30,40,'#7a3ad0'],[90,80,'#c84aa8'],[60,110,'#2f5fd0'],[110,20,'#5a2aa0']].forEach(function(q){var ga=g.createRadialGradient(q[0],q[1],2,q[0],q[1],46);ga.addColorStop(0,q[2]);ga.addColorStop(1,'rgba(27,18,64,0)');g.fillStyle=ga;g.fillRect(0,0,128,128)});g.fillStyle='#fff';for(i=0;i<60;i++)g.fillRect((i*37)%128,(i*53+i*i)%128,i%7?1.5:3,i%7?1.5:3)}
    else if(s.t==='arc'){var ar=g.createLinearGradient(0,0,128,60);['#ff5a7a','#ffb43a','#fff27a','#5ae89a','#5ab8ff','#a87aff','#ff7ad8'].forEach(function(co,n){ar.addColorStop(n/6,co)});g.fillStyle=ar;g.fillRect(0,0,128,128);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=3;for(i=0;i<6;i++){g.beginPath();g.moveTo(i*26,0);g.lineTo(i*26-30,128);g.stroke()}}
    else if(s.t==='circuit'){g.strokeStyle='#3fe09a';g.fillStyle='#b8ffd8';g.lineWidth=2.5;for(i=0;i<9;i++){var cx=(i*31+6)%128,cy=(i*47+4)%128;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+22,cy);g.lineTo(cx+34,cy+(i%2?12:-12));g.lineTo(cx+50,cy+(i%2?12:-12));g.stroke();g.beginPath();g.arc(cx,cy,3.5,0,7);g.fill()}}
    var t=new THREE.CanvasTexture(c);if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return TEX[s.id]=t}

  /* matière « mythique » : même dégradé rose → violet → orange qui défile que la voiture Mirage */
  var uT={value:0},GRAD=null;
  function gradMat(){if(GRAD)return GRAD;var m=new THREE.MeshPhongMaterial({color:0xffffff,shininess:70,specular:0x553355});
    m.onBeforeCompile=function(sh){sh.uniforms.uT=uT;
      sh.vertexShader='varying vec3 vGp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGp=position;');
      sh.fragmentShader='uniform float uT;varying vec3 vGp;\nvec3 ftGrad(float t){t=fract(t)*3.0;vec3 a=vec3(1.0,.08,.5),b=vec3(.42,.08,.9),c=vec3(1.0,.38,.0);return t<1.0?mix(a,b,t):t<2.0?mix(b,c,t-1.0):mix(c,a,t-2.0);}\n'+
        sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse*ftGrad(vGp.z*2.2+vGp.y*3.0-uT*.6), opacity );').replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive+ftGrad(vGp.z*2.2+vGp.y*3.0-uT*.6)*.35;')};
    m.customProgramCacheKey=function(){return 'ftgrad'};return GRAD=m}

  /* ---------- modèle 3D d'une chaussure (pointe vers +z, semelle à y = −0.12) ---------- */
  var MATS={};
  function mats(id){if(MATS[id])return MATS[id];var s=BY[id],M={};
    if(!s){M.up=new THREE.MeshStandardMaterial({color:0x1a1a1e,roughness:.5});M.ac=new THREE.MeshStandardMaterial({color:0xf4f1ea,roughness:.5});M.sole=new THREE.MeshStandardMaterial({color:0xf4f1ea,roughness:.6})}
    else if(s.r==='c'){M.up=new THREE.MeshStandardMaterial({color:s.c,roughness:.45,emissive:s.c,emissiveIntensity:.18});M.ac=new THREE.MeshStandardMaterial({color:s.c===0xf4f1ea?0x141210:0xffffff,roughness:.5});M.sole=new THREE.MeshStandardMaterial({color:0x141210,roughness:.6})}
    else if(s.t==='grad'){M.up=gradMat();M.ac=new THREE.MeshBasicMaterial({color:0xffffff});M.sole=new THREE.MeshStandardMaterial({color:0x2a1040,roughness:.4,emissive:0x8c40f2,emissiveIntensity:.5})}
    else if(s.r==='l'){M.up=new THREE.MeshStandardMaterial({map:tex(s),color:0xffffff,roughness:s.met?.3:.4,metalness:s.met?.35:0,emissive:s.t==='or'?0xe0a91b:s.a,emissiveIntensity:/lave|circuit|galaxie/.test(s.t)?.35:s.met?.3:.12,emissiveMap:/lave|circuit|galaxie|arc/.test(s.t)?tex(s):null,transparent:s.t==='glace',opacity:s.t==='glace'?.78:1});
      M.ac=new THREE.MeshBasicMaterial({color:s.a});M.sole=new THREE.MeshStandardMaterial({color:s.t==='or'?0xa87408:s.t==='lave'?0xff5a10:0xdff6ff,roughness:.3,metalness:s.met?.8:0,emissive:s.t==='lave'?0xff3a00:0x000000,emissiveIntensity:.6})}
    else{M.up=new THREE.MeshStandardMaterial({map:tex(s),color:0xffffff,roughness:.5,emissive:0xffffff,emissiveMap:tex(s),emissiveIntensity:.12});M.ac=new THREE.MeshStandardMaterial({color:s.a,roughness:.5});M.sole=new THREE.MeshStandardMaterial({color:s.a,roughness:.6})}
    M.stud=new THREE.MeshStandardMaterial({color:s&&s.r==='l'&&s.met?0xfff0b0:0xd8d4cc,roughness:.3,metalness:.5});return MATS[id]=M}
  var GEO=null;
  /* tige galbée : une suite de coupes du talon à la pointe (z, demi-largeur, bas, haut) */
  var COUPES=[[-.285,.03,-.05,.06],[-.27,.075,-.07,.13],[-.23,.1,-.075,.165],[-.15,.112,-.075,.155],[-.06,.114,-.075,.135],[.03,.12,-.075,.115],[.12,.134,-.075,.078],[.2,.137,-.075,.045],[.28,.116,-.072,.012],[.33,.075,-.066,-.018],[.352,.02,-.055,-.04]];
  function tige(){var n=22,P=[],U=[],I=[],k=COUPES.length,i,j;
    COUPES.forEach(function(c,a){for(j=0;j<=n;j++){var t=j/n*Math.PI*2,x=Math.sin(t),y=-Math.cos(t),m=(c[2]+c[3])/2,h=(c[3]-c[2])/2,e=y<0?.55:.85;P.push(Math.sign(x)*Math.pow(Math.abs(x),e)*c[1],m+Math.sign(y)*Math.pow(Math.abs(y),y<0?.6:1)*h,c[0]);U.push(a/(k-1)*1.5,j/n*1.4)}});
    for(i=0;i<k-1;i++)for(j=0;j<n;j++){var a=i*(n+1)+j,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1)}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
  function semelle(){var s=new THREE.Shape(),g;s.moveTo(0,-.29);s.bezierCurveTo(.12,-.29,.118,-.17,.108,-.06);s.bezierCurveTo(.105,.03,.148,.1,.146,.2);s.bezierCurveTo(.143,.31,.07,.365,0,.365);s.bezierCurveTo(-.07,.365,-.143,.31,-.146,.2);s.bezierCurveTo(-.148,.1,-.105,.03,-.108,-.06);s.bezierCurveTo(-.118,-.17,-.12,-.29,0,-.29);
    g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelThickness:.012,bevelSize:.01,bevelSegments:2,curveSegments:10});g.rotateX(Math.PI/2);return g}
  function virgule(k){return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.103,.1,-.22],[.122,.0,-.1],[.136,-.03,.02],[.143,-.005,.13]].map(function(p){return new THREE.Vector3(k*p[0],p[1],p[2])})),18,.013,6)}
  function geo(){if(GEO)return GEO;GEO={up:tige(),sole:semelle(),v1:virgule(1),v2:virgule(-1),lace:new THREE.CapsuleGeometry(.009,.1,3,6),stud:new THREE.CylinderGeometry(.03,.017,.055,8),coll:new THREE.TorusGeometry(.078,.02,8,20),tongue:new THREE.BoxGeometry(.1,.018,.17),trou:new THREE.CircleGeometry(.072,18),heel:new THREE.BoxGeometry(.05,.11,.022)};return GEO}
  function shoe(id){id=BY[id]?id:'';var G=geo(),M=mats(id),g=new THREE.Group(),blanc=new THREE.MeshStandardMaterial({color:0xf7f4ec,roughness:.8});
    function add(gm,mt,x,y,z,rx,sx,sy,sz){var m=new THREE.Mesh(gm,mt);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(sx)m.scale.set(sx,sy,sz);m.castShadow=true;g.add(m);return m}
    add(G.up,M.up,0,0,0);add(G.sole,M.sole,0,-.072,0);add(G.v1,M.ac,0,0,0);add(G.v2,M.ac,0,0,0);add(G.heel,M.ac,0,.06,-.274,-.12);
    add(G.coll,M.ac,0,.156,-.165,Math.PI/2+.1,1,1.12,1);add(G.trou,new THREE.MeshStandardMaterial({color:0x17120e,roughness:1}),0,.16,-.165,-Math.PI/2+.1,1,1.12,1);
    add(G.tongue,M.ac,0,.14,-.02,.36);
    for(var i=0;i<4;i++)add(G.lace,blanc,0,.146-i*.022,-.045+i*.044,0).rotation.set(.3,0,Math.PI/2+(i%2?.12:-.12));
    [[-.09,.2],[.09,.2],[0,.29],[-.085,.06],[.085,.06],[-.07,-.21],[.07,-.21]].forEach(function(p){add(G.stud,M.stud,p[0],-.142,p[1])});
    g.scale.setScalar(1.18);g.userData.shoe=id;return g}

  /* ---------- vignettes (rendues une fois avec three.js) ---------- */
  var TR=null,TS,TC,THUMB={};
  function thumb(id){if(THUMB[id]!==undefined)return THUMB[id];if(!window.THREE)return '';try{
    if(!TR){TR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TR.setPixelRatio(1);TR.setSize(390,240,false);if(THREE.SRGBColorSpace)TR.outputColorSpace=THREE.SRGBColorSpace;
      TS=new THREE.Scene();TS.add(new THREE.HemisphereLight(0xffffff,0x554433,1.3));var d=new THREE.DirectionalLight(0xffffff,1.6);d.position.set(2,4,3);TS.add(d);
      TC=new THREE.PerspectiveCamera(30,390/240,.1,20);TC.position.set(1.36,.78,1.17);TC.lookAt(0,.02,.03)}
    uT.value=1.3;var a=shoe(id),b=shoe(id);a.position.set(-.02,0,.2);a.rotation.y=.12;b.position.set(.02,0,-.2);b.rotation.y=-.12;a.rotation.y+=Math.PI/2-.5;b.rotation.y+=Math.PI/2-.5;TS.add(a);TS.add(b);TR.render(TS,TC);THUMB[id]=TR.domElement.toDataURL('image/png');TS.remove(a);TS.remove(b)}catch(e){THUMB[id]=''}return THUMB[id]}

  /* ---------- boutique (mêmes styles que le Garage du kart) ---------- */
  function css(){if(PP.ktSkins&&PP.ktSkins.css)PP.ktSkins.css();if($('fts-css'))return;var st=document.createElement('style');st.id='fts-css';st.textContent=
    '.fts-btn{position:absolute;top:14px;right:14px;height:48px;border-radius:24px;border:2px solid #141210;background:radial-gradient(circle at 35% 30%,#ffe9a0,var(--gold,#e0a91b) 60%,#a87408);box-shadow:3px 3px 0 #141210;display:flex;align-items:center;gap:6px;cursor:pointer;padding:0 14px 0 8px;z-index:3;font:700 12px "IBM Plex Mono",monospace;color:#141210;animation:ktsglint 3s ease-in-out infinite}'+
    '.fts-btn svg{width:30px;height:30px}.fts-btn:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 #141210}.fts-btn:focus-visible{outline:3px solid #fff;outline-offset:2px}'+
    '.fts .kts-h{background:var(--gold,#e0a91b)}.fts .kts-c .im{background:linear-gradient(#e9e3d6,#cfc7b6)}.fts .r-e .kts-c .im{background:linear-gradient(#e7dcf7,#b9a3e0)}.fts .r-l .kts-c .im{background:radial-gradient(circle at 50% 70%,#fff4c8,#e0b84a 70%,#9a6a10)}'+
    '.fts .r-m .kts-c .im{background:linear-gradient(120deg,#ff4fb4,#8c40f2,#ff8c1f,#ff4fb4);background-size:300% 300%;animation:ktsgr 6s linear infinite}.kts.fts .r-m .kts-c .im img{object-fit:contain;width:auto;height:100%;margin:0 auto}';document.head.appendChild(st)}
  var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5c0-.8.6-1.5 1.4-1.5h4.1l1.3 2.2c.6 1 1.7 1.6 2.9 1.6h4.4c2.4 0 4.4 1.6 4.9 3.9l.1.8H3z" fill="#141210"/><rect x="3" y="16.6" width="18.2" height="1.9" fill="#141210"/><path d="M5 19.3h1.6v1.6H5zM9.4 19.3H11v1.6H9.4zM13.8 19.3h1.6v1.6h-1.6zM18.2 19.3h1.6v1.6h-1.6z" fill="#141210"/><path d="M6 12.5l9.5.3M7.3 10l1.2 2" stroke="#f4cf5a" stroke-width="1.5"/><path d="M18.5 2.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="#141210"/></svg>';
  function addButton(){var ov=$('foot-ov');if(!ov||ov.querySelector('.fts-btn'))return;css();var b=document.createElement('button');b.type='button';b.className='fts-btn';b.title='Boutique de crampons';b.setAttribute('aria-label','Boutique de crampons');b.innerHTML=ICON+'<span>Crampons</span>';
    b.addEventListener('click',function(e){e.stopPropagation();open()});ov.appendChild(b)}
  var bg=null,sure='';
  function card(s){var own=!s||owns(s.id),on=(s?s.id:'')===equipped(),p=s?PRICE[s.r]:0,id=s?s.id:'',im=thumb(id),btn;
    if(on)btn='<button type="button" class="eq" disabled>Équipées ✓</button>';
    else if(own)btn='<button type="button" data-eq="'+id+'">Équiper</button>';
    else if(sure===id)btn='<button type="button" class="sure" data-buy="'+id+'">Confirmer : −'+p.toLocaleString('fr-FR')+' ?</button>';
    else btn='<button type="button" class="buy" data-ask="'+id+'"'+(coins()<p?' disabled':'')+'>'+(coins()<p?'Il faut ':'Acheter · ')+p.toLocaleString('fr-FR')+' zgeg</button>';
    return '<div class="kts-c'+(on?' on':'')+'"><div class="im">'+(im?'<img alt="" src="'+im+'">':'')+'</div><div class="tx"><b>'+esc(s?s.n:'Crampons de base')+'</b><small>'+esc(s?(s.d||'Crampons '+s.n.toLowerCase()):'Gratuits · noirs et blancs')+'</small></div>'+btn+'</div>'}
  function render(){if(!bg)return;var h='<div class="kts fts" role="dialog" aria-modal="true" aria-label="Boutique de crampons Foot 2v2"><div class="kts-h"><h3>Vestiaire Foot 2v2<small>Boutique de crampons</small></h3><span class="kts-bal">'+coins().toLocaleString('fr-FR')+' zgegcoins</span><button type="button" class="kts-x" data-x aria-label="Fermer">×</button></div>';
    ['m','c','e','l'].forEach(function(r){var l=SHOES.filter(function(s){return s.r===r});h+='<div class="kts-sec r-'+r+'"><h4>'+(r==='c'?'Couleurs':r==='e'?'Motifs épiques':r==='m'?'Crampons mythiques':'Légendaires')+' <i>'+RAR[r]+' · '+PRICE[r].toLocaleString('fr-FR')+' zgegcoins'+(r==='m'?' · offerts aux admins':'')+'</i></h4><div class="kts-g">'+(r==='c'?card(null):'')+l.map(card).join('')+'</div></div>'});
    var C=PP.cloud;h+='<p class="kts-f">'+(C&&C.user?'Tes crampons sont enregistrés sur ton compte.':'Connecte-toi à ton compte pour retrouver tes crampons sur tous tes appareils.')+' En salon, les autres joueurs voient tes crampons sur le terrain.</p></div>';
    var sc=bg.firstChild?bg.firstChild.scrollTop:0;bg.innerHTML=h;bg.firstChild.scrollTop=sc}
  function open(){css();if(bg)return;sure='';bg=document.createElement('div');bg.className='kts-bg';document.body.appendChild(bg);render();var x=bg.querySelector('[data-x]');if(x)x.focus();try{PP.sfx&&PP.sfx.play('ui')}catch(e){}
    bg.addEventListener('click',function(e){if(e.target===bg||e.target.closest('[data-x]'))return close();var t=e.target.closest('button');if(!t||t.disabled)return;
      if(t.dataset.eq!=null){equip(t.dataset.eq);sure='';render();try{PP.sfx&&PP.sfx.play('pickup')}catch(_){}}
      else if(t.dataset.ask!=null){sure=t.dataset.ask;render()}
      else if(t.dataset.buy!=null){sure='';buy(t.dataset.buy);render()}});
    bg.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Escape')close()})}
  function close(){if(bg){bg.remove();bg=null}}
  document.addEventListener('pp-go',function(){close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&bg)close()});

  PP.ftShoes={buy:buy,price:PRICE,rar:RAR,tick:function(t){uT.value=t},list:SHOES,get:function(id){return BY[id]||null},equipped:equipped,owns:owns,equip:equip,shoe:shoe,thumb:thumb,addButton:addButton,open:open,isAdmin:isAdmin,
    onChange:function(f){subs.push(f)},trail:function(id){return !!(BY[id]&&BY[id].trail)}};
})();

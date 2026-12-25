/* Pixel Pause — Pixel Kart : boutique de skins (v1).
   Petite icône dorée dans le salon du kart → boutique payée en zgegcoins (PP.store('zg')).
   - Classiques (100) : le kart de base, seule la couleur change.
   - Épiques (300) : d'autres modèles (bolide de formule, buggy, muscle car, rallye).
   - Légendaires (1000) : des hypercars inspirées des voitures de luxe (noms et looks inventés, aucune vraie marque).
   Skins achetés et skin équipé : PP.text('kt-skins') = {o:[ids], e:id} → sauvegardé sur le compte comme le reste.
   En salon, le skin équipé part avec la position du kart (champ « sk ») : les autres joueurs le voient en course. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc;
  var PRICE={c:100,e:300,l:1000,m:10000},RAR={c:'Classique',e:'Épique',l:'Légendaire',m:'Mythique'};
  var SKINS=[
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
    {id:'c-corail',r:'c',n:'Corail',c:0xff6a5a},
    {id:'c-citron',r:'c',n:'Citron vert',c:0xb8e02a},
    {id:'c-nuit',r:'c',n:'Bleu nuit',c:0x1c2a5a},
    {id:'c-choco',r:'c',n:'Chocolat',c:0x6a4228},
    {id:'e-formule',r:'e',n:'Bolide F',d:'Monoplace avec ailerons',m:'formule',c:0xd81e2a,a:0xf4f1ea},
    {id:'e-buggy',r:'e',n:'Buggy des dunes',d:'Grosses roues et arceau',m:'buggy',c:0xff8a1e,a:0x2a282e},
    {id:'e-muscle',r:'e',n:'Muscle Car',d:'Gros moteur et bandes',m:'muscle',c:0x1f4fa8,a:0xf4f1ea},
    {id:'e-rallye',r:'e',n:'Rallye',d:'Phares et gros aileron',m:'rallye',c:0xf4f1ea,a:0x2a5bd7,b:0xf3c623},
    {id:'e-traineau',r:'e',n:'Traîneau',d:'Patins dorés, hotte pleine de cadeaux',m:'traineau',c:0xb81e24,a:0xe8b923},
    {id:'e-requin',r:'e',n:'Requin',d:'Aileron, queue et grandes dents',m:'requin',c:0x5a86a8,a:0xf4f1ea},
    {id:'e-banane',r:'e',n:'Banane',d:'Pelée, prête à glisser',m:'banane',c:0xf6cf2a,a:0x6a4a1e},
    {id:'e-nuit',r:'e',n:'Bolide de nuit',d:'La monoplace en noir et néon',m:'formule',c:0x1c1c24,a:0x3fe0ff},
    {id:'l-stallone',r:'l',n:'Stallone Rosso',d:'Supercar italienne rouge',m:'stallone',c:0xc8102e,a:0xf3c623},
    {id:'l-toro',r:'l',n:'Toro Verde',d:'Hypercar taillée comme une flèche',m:'toro',c:0x8fd400,a:0x1a1a1c},
    {id:'l-royale',r:'l',n:'Royale Bleue',d:'Hypercar bicolore de luxe',m:'royale',c:0x14284b,a:0x4a8be0},
    {id:'l-soucoupe',r:'l',n:'Soucoupe',d:'Tombée du ciel, lumières qui tournent',m:'soucoupe',c:0xb8c4d0,a:0x3fe09a},
    {id:'l-obsidienne',r:'l',n:'Toro Obsidienne',d:'L\'hypercar en noir et orange',m:'toro',c:0x232228,a:0xff7a1a},
    {id:'l-doree',r:'l',n:'Royale Dorée',d:'Or et ivoire, rien que ça',m:'royale',c:0xd9a520,a:0xf4f1ea},
    /* v2 : une seule voiture mythique, offerte d'office aux admins (liste config/site.adm, voir admin.js) */
    {id:'m-mirage',r:'m',n:'Mirage Céleste',d:'Dégradé animé rose, violet, orange et traînée de lumière',m:'mirage',c:0xff4fb4,trail:true}];
  var BY={};SKINS.forEach(function(s){BY[s.id]=s});

  /* ---------- skins achetés / équipé (sauvegardés sur le profil, donc sur le compte) ---------- */
  function data(){var o=null;try{o=JSON.parse(PP.text('kt-skins'))}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];o.o=o.o.filter(function(id){return BY[id]});if(o.e&&o.o.indexOf(o.e)<0&&!(BY[o.e].r==='m'&&isAdmin()))o.e='';return o}
  function save(o){PP.text('kt-skins',JSON.stringify({o:o.o,e:o.e||''}))}
  function isAdmin(){var C=PP.cloud,u=C&&C.user&&C.user.uid,a=PP.site&&PP.site.adm;return !!(u&&a&&a.indexOf(u)>=0)}
  function owns(id){return data().o.indexOf(id)>=0||(BY[id]&&BY[id].r==='m'&&isAdmin())}
  function equipped(){return data().e||''}
  var subs=[];function changed(){subs.forEach(function(f){try{f()}catch(e){console.error(e)}})}
  function equip(id){var o=data();if(id&&!owns(id))return;o.e=id||'';save(o);changed()}
  function coins(){return Math.max(0,Math.round(PP.zg?PP.zg.coins():PP.store('zg')))}
  function buy(id){var s=BY[id],p=s&&PRICE[s.r];if(!s||owns(id))return false;var c=coins();if(c<p){PP.toast('Pas assez de zgegcoins ('+c+' / '+p+')','warn');return false}
    PP.store('zg',c-p);if(PP.zg)PP.zg.refresh();var o=data();o.o.push(id);o.e=id;save(o);
    PP.toast(s.n+' acheté (−'+p+' zgegcoins) et équipé !','ok');try{PP.sfx&&PP.sfx.play('win')}catch(e){}changed();return true}

  /* ---------- modèles 3D (avant du kart vers −z, arrière vers +z) ---------- */
  function phong(c,o){return new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:80,specular:0x555555},o||{}))}
  function glow(c){return new THREE.MeshBasicMaterial({color:c})}
  var GLASS=null;function glass(){return GLASS||(GLASS=new THREE.MeshPhongMaterial({color:0x9fc8e8,transparent:true,opacity:.45,shininess:100,specular:0xffffff}))}
  function profile(pts,depth,bev,flat){var sh=new THREE.Shape();pts.forEach(function(p,i){i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1])});sh.closePath();
    var g=new THREE.ExtrudeGeometry(sh,{depth:depth,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:flat?1:2});g.rotateY(-Math.PI/2);g.translate(depth/2,0,0);return g}
  function add(par,geo,mat,x,y,z,rx,ry,rz){var m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.rotation.set(rx||0,ry||0,rz||0);par.add(m);return m}
  function box(par,w,h,l,mat,x,y,z,rx,ry,rz){return add(par,new THREE.BoxGeometry(w,h,l),mat,x,y,z,rx,ry,rz)}
  function bar(par,a,b,r,mat){var A=new THREE.Vector3(a[0],a[1],a[2]),B=new THREE.Vector3(b[0],b[1],b[2]),d=B.clone().sub(A),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),mat);
    m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());par.add(m);return m}
  function both(f){f(-1);f(1)}
  /* matière « mythique » : dégradé rose → violet → orange qui défile (couleur calculée dans le shader, animée par uT) */
  var uT={value:0},GRAD=null;
  function gradMat(o){var m=new THREE.MeshPhongMaterial(Object.assign({color:0xffffff,shininess:60,specular:0x332233,emissive:0x000000},o||{}));
    m.onBeforeCompile=function(sh){sh.uniforms.uT=uT;
      sh.vertexShader='varying vec3 vGp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGp=position;');
      sh.fragmentShader='uniform float uT;varying vec3 vGp;\nvec3 ktGrad(float t){t=fract(t)*3.0;vec3 a=vec3(1.0,.08,.5),b=vec3(.42,.08,.9),c=vec3(1.0,.38,.0);return t<1.0?mix(a,b,t):t<2.0?mix(b,c,t-1.0):mix(c,a,t-2.0);}\n'+
        sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse*ktGrad(vGp.z*.22+vGp.y*.35+vGp.x*.12-uT*.45), opacity );').replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive+ktGrad(vGp.z*.22+vGp.y*.35+vGp.x*.12-uT*.45)*.16;')};
    m.customProgramCacheKey=function(){return 'ktgrad'};return m}
  function gradBody(){return GRAD||(GRAD=gradMat())}
  /* chaque modèle ajoute sa carrosserie dans « b » et renvoie où mettre les roues, les flammes du turbo, le pilote et la plaque */
  var MODELS={
    /* traîneau : caisse galbée, patins dorés, hotte et cadeaux */
    traineau:function(b,s,M){var c=M.c,o=phong(s.a),dk=M.dk,bl=M.lam(0xf4f1ea);
      add(b,profile([[-2.0,.42],[-2.15,.95],[-1.95,1.18],[-1.7,.98],[-1.2,.74],[.5,.72],[1.0,1.1],[1.75,1.5],[1.95,1.35],[1.9,.42]],1.35,.1),c);
      add(b,profile([[-2.1,1.0],[-1.95,1.24],[-1.68,1.03],[-1.8,.95]],1.5,.05),o);add(b,profile([[1.0,1.12],[1.75,1.55],[1.98,1.38],[1.8,1.3],[1.1,.98]],1.5,.05),o);
      both(function(x){var p=new THREE.CatmullRomCurve3([[-2.0,.95],[-2.5,.8],[-2.55,.38],[-2.1,.16],[-.5,.13],[1.9,.13],[2.2,.22]].map(function(q){return new THREE.Vector3(x*.84,q[1],q[0])}));b.add(new THREE.Mesh(new THREE.TubeGeometry(p,28,.055,6),o));
        [-1.2,0,1.3].forEach(function(z){bar(b,[x*.84,.14,z],[x*.7,.5,z],.04,o)});add(b,new THREE.TorusGeometry(.2,.035,6,16,Math.PI*1.5),o,x*.8,.72,-1.35,0,Math.PI/2,0)});
      var sac=add(b,new THREE.SphereGeometry(.62,14,10),M.lam(0x3f7a3a),0,1.45,1.55);sac.scale.set(1.05,.95,.75);add(b,new THREE.TorusGeometry(.24,.05,6,14),o,0,2.02,1.55,Math.PI/2);
      [[-.35,2.0,1.5,.32,0xf3c623],[.3,2.05,1.45,.36,0xe2361b],[0,2.2,1.7,.3,0x3a6ad8]].forEach(function(k,i){box(b,k[3],k[3],k[3],M.lam(k[4]),k[0],k[1],k[2],.2,i*.7,.15);box(b,k[3]+.02,k[3]+.02,.07,bl,k[0],k[1],k[2],.2,i*.7,.15)});
      both(function(x){add(b,new THREE.SphereGeometry(.12,10,8),glow(0xfff2b0),x*.55,.98,-2.05)});
      return {wh:[[-1.02,.36,-1.25,0,.8],[1.02,.36,-1.25,0,.8],[-1.04,.4,1.2,1,.9],[1.04,.4,1.2,1,.9]],exh:[[.4,.5,2.15]],drv:[0,.62,.2],plate:null}},
    requin:function(b,s,M){var c=phong(s.c),w=M.lam(s.a),dk=M.dk;
      function fin(pts,ep,x,y,z,rx,ry,rz){return add(b,profile(pts,ep,.03),c,x,y,z,rx,ry,rz)}
      var co=add(b,new THREE.SphereGeometry(1,22,14),c,0,.72,-.1);co.scale.set(.86,.52,2.35);var ve=add(b,new THREE.SphereGeometry(1,20,12),w,0,.6,-.15);ve.scale.set(.83,.45,2.28);
      fin([[.2,0],[.95,.85],[1.15,.8],[1.05,0]],.1,0,1.12,.55);fin([[0,0],[.75,1.05],[.95,1.0],[.55,.1],[.8,-.35],[.62,-.4]],.1,0,.75,1.95);
      both(function(x){fin([[0,0],[.75,.12],[.8,0],[.1,-.35]],.5,x*.95,.62,-.35,0,x*.15,-x*.25);add(b,new THREE.SphereGeometry(.12,10,8),w,x*.52,.95,-1.42);add(b,new THREE.SphereGeometry(.075,8,6),dk,x*.58,.97,-1.5);
        [0,1,2].forEach(function(i){box(b,.03,.24,.05,dk,x*(.83-.02*i),.72,-.55+i*.17,0,0,x*.12)})});
      var bo=add(b,new THREE.TorusGeometry(.42,.09,8,18,Math.PI),M.lam(0x8a1f2a),0,.52,-1.98,-.5,0,Math.PI);bo.scale.set(1.15,.55,1);for(var i=0;i<7;i++){var a=Math.PI*(i+.5)/7;add(b,new THREE.ConeGeometry(.06,.16,4),w,Math.cos(a)*.44,.56-Math.sin(a)*.2,-2.05,Math.PI*0+.1)}
      return {wh:[[-1.05,.4,-1.2,0,.95],[1.05,.4,-1.2,0,.95],[-1.08,.45,1.15,1,1.05],[1.08,.45,1.15,1,1.05]],exh:[[0,.7,2.75]],drv:[0,.62,.2],plate:null}},
    banane:function(b,s,M){var c=phong(s.c,{shininess:40}),br=M.lam(s.a),cr=M.lam(0xfff3c4);
      var p=new THREE.CatmullRomCurve3([[-2.6,1.45],[-2.0,.85],[-1.0,.52],[.2,.45],[1.3,.62],[2.1,1.1],[2.6,1.75]].map(function(q){return new THREE.Vector3(0,q[1]+.08,q[0])}));
      var g=new THREE.TubeGeometry(p,40,.62,10),P=g.attributes.position,V=new THREE.Vector3();for(var i=0;i<P.count;i++){var u=Math.floor(i/11)/40,k=Math.min(1,Math.sin(Math.PI*(.04+u*.92))*1.55+.05);p.getPointAt(u,V);P.setXYZ(i,V.x+(P.getX(i)-V.x)*k*1.15,V.y+(P.getY(i)-V.y)*k*.85,V.z+(P.getZ(i)-V.z)*k)}g.computeVertexNormals();add(b,g,c);
      add(b,new THREE.CylinderGeometry(.1,.14,.4,8),br,0,1.66,-2.68,-.75);add(b,new THREE.SphereGeometry(.12,8,6),br,0,1.92,2.66);
      both(function(x){var l=add(b,profile([[0,0],[.25,.45],[1.1,.5],[1.5,.05],[1.0,-.1]],.06,.03),c,x*.72,.95,-.5,0,x*.1,-x*.7);l.scale.set(1,1,1.05);var l2=add(b,profile([[.1,.03],[.3,.4],[1.05,.44],[1.35,.08]],.03,.02),cr,x*.7,.99,-.5,0,x*.1,-x*.7);l2.scale.set(1,1,1.02);
        add(b,new THREE.SphereGeometry(.12,10,8),glow(0xfff6d0),x*.32,1.0,-2.0)});
      return {wh:[[-1.05,.4,-1.2,0,.95],[1.05,.4,-1.2,0,.95],[-1.08,.45,1.2,1,1.05],[1.08,.45,1.2,1,1.05]],exh:[[0,.9,2.4]],drv:[0,.66,.25],plate:null}},
    soucoupe:function(b,s,M){var c=phong(s.c,{shininess:130,specular:0xaaaaaa}),dk=M.dk,li=glow(s.a);
      var pr=[[.3,.2],[1.1,.24],[1.75,.44],[2.05,.62],[1.95,.72],[1.4,.88],[.95,.98],[.8,.9]].map(function(q){return new THREE.Vector2(q[0],q[1])});
      add(b,new THREE.LatheGeometry(pr,36),c).scale.set(.78,1,1.12);var an=add(b,new THREE.TorusGeometry(1.98,.05,6,40),li,0,.66,0,Math.PI/2);an.scale.set(.78,1.12,1);
      var cols=[s.a,0xfff2b0,0xff5ac8];for(var i=0;i<14;i++){var a=i/14*Math.PI*2;add(b,new THREE.SphereGeometry(.085,8,6),glow(cols[i%3]),Math.cos(a)*1.62*.78,.84,Math.sin(a)*1.62*1.12)}
      var d=add(b,new THREE.SphereGeometry(.86,20,10,0,Math.PI*2,0,Math.PI*.36),glass(),0,.78,-.5);d.rotation.x=-.55;
      both(function(x){bar(b,[x*.45,.9,1.0],[x*.6,1.5,1.35],.03,dk);add(b,new THREE.SphereGeometry(.09,8,6),li,x*.6,1.55,1.38)});add(b,new THREE.CylinderGeometry(.5,.35,.12,20),li,0,.2,0);
      return {wh:[[-1.0,.34,-1.2,0,.78],[1.0,.34,-1.2,0,.78],[-1.02,.36,1.2,1,.85],[1.02,.36,1.2,1,.85]],exh:[[-.4,.6,2.25],[.4,.6,2.25]],drv:[0,.56,.2],plate:null,rim:'chrome',glow:s.a}},
    formule:function(b,s,M){var c=M.c,a=M.lam(s.a),dk=M.dk;
      add(b,profile([[-2.5,.28],[-2.5,.4],[-1.0,.52],[-.3,.62],[.78,.62],[.88,1.05],[1.25,1.0],[1.8,.62],[1.8,.28]],.62,.06),c);
      both(function(x){add(b,profile([[-.6,.28],[-.6,.52],[-.3,.6],[1.2,.58],[1.6,.4],[1.6,.28]],.42,.05),c,x*.58,0,0);box(b,.44,.05,.9,a,x*.58,.62,.3)});
      box(b,2.3,.06,.5,a,0,.24,-2.4);both(function(x){box(b,.06,.3,.6,c,x*1.15,.34,-2.4)});box(b,.5,.04,1.6,a,0,.5,-1.6,.09);
      box(b,2.0,.1,.45,c,0,1.38,1.8);box(b,2.0,.06,.3,a,0,1.22,1.85);both(function(x){box(b,.06,.6,.62,a,x*1.0,1.15,1.8);box(b,.07,.5,.18,dk,x*.3,1.08,1.7)});
      return {wh:[[-1.12,.4,-1.55,0,1],[1.12,.4,-1.55,0,1],[-1.12,.47,1.25,1,1.08],[1.12,.47,1.25,1,1.08]],exh:[[0,.62,2.0]],drv:[0,.48,.3],plate:[0,.53,-1.2,-1.45]}},
    buggy:function(b,s,M){var c=M.c,a=M.lam(s.a),dk=M.dk,me=M.me;
      box(b,1.5,.42,2.9,c,0,.6,.1);add(b,new THREE.BoxGeometry(1.4,.3,1.0),c,0,.62,-1.65,.3);box(b,1.3,.08,3.4,dk,0,.36,0);
      both(function(x){bar(b,[x*.66,.8,-.2],[x*.5,1.85,.2],.055,a);bar(b,[x*.66,.8,1.2],[x*.5,1.85,1.0],.055,a);bar(b,[x*.5,1.85,.2],[x*.5,1.85,1.0],.055,a);bar(b,[x*.66,.8,-.2],[x*.75,.62,-1.4],.05,a)});
      bar(b,[-.5,1.85,.2],[.5,1.85,.2],.055,a);bar(b,[-.5,1.85,1.0],[.5,1.85,1.0],.055,a);
      [-.3,0,.3].forEach(function(x){add(b,new THREE.SphereGeometry(.11,8,6),glow(0xfff2a8),x,1.95,.18)});
      var sp=new THREE.Group();sp.add(new THREE.Mesh(M.G.tireR,dk));sp.add(new THREE.Mesh(M.G.rimR,M.cr));sp.rotation.y=Math.PI/2;sp.scale.setScalar(1.1);sp.position.set(0,1.05,1.75);b.add(sp);
      box(b,.4,.12,.4,me,.45,.55,1.7);
      return {wh:[[-1.08,.55,-1.25,0,1.3],[1.08,.55,-1.25,0,1.3],[-1.12,.6,1.15,1,1.38],[1.12,.6,1.15,1,1.38]],exh:[[.45,.55,1.95]],drv:[0,.62,.55],plate:[0,.74,-1.5,-1.0]}},
    muscle:function(b,s,M){var c=M.c,a=M.lam(s.a),dk=M.dk,me=M.me;
      add(b,profile([[-2.2,.3],[-2.2,.72],[-1.95,.84],[-.45,.9],[1.4,.9],[2.0,.86],[2.12,.62],[2.12,.3]],1.8,.1),c);
      box(b,1.6,.55,.05,glass(),0,1.18,-.42,-.45);box(b,1.7,.06,.06,dk,0,1.42,-.3,-.45);
      box(b,.5,.18,.7,dk,0,1.0,-1.2);both(function(x){box(b,.22,.02,1.75,a,x*.24,.93,-1.28);box(b,.22,.02,.9,a,x*.24,.93,1.55)});
      box(b,1.95,.16,.16,me,0,.42,-2.3);box(b,1.95,.16,.16,me,0,.42,2.24);
      both(function(x){add(b,new THREE.CylinderGeometry(.14,.14,.06,12),glow(0xfff6d0),x*.62,.66,-2.3,Math.PI/2);box(b,.36,.14,.05,glow(0xff2a2a),x*.62,.68,2.25);add(b,new THREE.CylinderGeometry(.07,.08,.4,8),me,x*.45,.36,2.3,Math.PI/2)});
      return {wh:[[-.98,.42,-1.4,0,1.05],[.98,.42,-1.4,0,1.05],[-1.0,.47,1.35,1,1.12],[1.0,.47,1.35,1,1.12]],exh:[[-.45,.36,2.55],[.45,.36,2.55]],drv:[0,.5,.4],plate:null}},
    rallye:function(b,s,M){var c=M.c,a=M.lam(s.a),y=M.lam(s.b),dk=M.dk;
      add(b,profile([[-2.0,.3],[-2.0,.68],[-1.6,.86],[-.5,.94],[1.55,.94],[1.85,.8],[1.85,.3]],1.7,.1),c);
      both(function(x){box(b,.03,.22,3.4,a,x*.96,.6,0);box(b,.03,.08,3.4,y,x*.965,.78,0);box(b,.3,.35,.04,dk,x*.95,.35,-.75);box(b,.3,.35,.04,dk,x*.95,.38,1.92)});
      box(b,1.5,.5,.05,glass(),0,1.2,-.5,-.4);box(b,.5,.02,2.4,a,0,.97,-.9+.15);
      box(b,1.85,.08,.5,a,0,1.42,1.65);both(function(x){box(b,.08,.42,.3,dk,x*.6,1.18,1.6)});
      bar(b,[-.7,.94,1.05],[-.6,1.55,1.05],.05,dk);bar(b,[.7,.94,1.05],[.6,1.55,1.05],.05,dk);bar(b,[-.6,1.55,1.05],[.6,1.55,1.05],.05,dk);
      [-.66,-.22,.22,.66].forEach(function(x){add(b,new THREE.CylinderGeometry(.16,.16,.08,12),glow(0xfff6d0),x,.98,-1.75,Math.PI/2-.2);add(b,new THREE.TorusGeometry(.17,.03,4,12),dk,x,.98,-1.79,-.2)});
      return {wh:[[-.92,.42,-1.2,0,1],[.92,.42,-1.2,0,1],[-.94,.44,1.2,1,1.05],[.94,.44,1.2,1,1.05]],exh:[[.55,.4,2.05]],drv:[0,.52,.35],plate:null}},
    stallone:function(b,s,M){var c=M.c,y=phong(s.a),dk=M.dk,me=M.me;
      add(b,profile([[-2.4,.28],[-2.45,.5],[-2.2,.62],[-1.0,.78],[-.45,.82],[1.0,.84],[1.6,.94],[2.22,.86],[2.3,.52],[2.25,.28]],1.85,.14),c);
      add(b,new THREE.SphereGeometry(.5,14,8),c,-.42,.86,1.45).scale.set(.75,.42,1.6);add(b,new THREE.SphereGeometry(.5,14,8),c,.42,.86,1.45).scale.set(.75,.42,1.6);
      box(b,1.7,.42,.05,glass(),0,1.06,-.55,-.6);
      both(function(x){box(b,.06,.26,.7,dk,x*1.06,.56,.85);box(b,.5,.06,.12,glow(0xfff6d0),x*.65,.63,-2.36,0,x*.25);
        [.42,.78].forEach(function(xx){add(b,new THREE.CylinderGeometry(.12,.12,.05,14),glow(0xff2020),x*xx,.66,2.4,Math.PI/2)})});
      box(b,.22,.28,.03,y,0,.74,-1.1,-1.3);box(b,1.4,.2,.25,dk,0,.32,2.32);box(b,.12,.012,3.2,y,0,.9,.15);
      both(function(x){add(b,new THREE.CylinderGeometry(.08,.08,.3,10),me,x*.16,.4,2.45,Math.PI/2)});
      return {wh:[[-1.02,.42,-1.45,0,1.05],[1.02,.42,-1.45,0,1.05],[-1.04,.47,1.42,1,1.15],[1.04,.47,1.42,1,1.15]],exh:[[-.16,.4,2.7],[.16,.4,2.7]],drv:[0,.44,.3],plate:null,rim:'gold',glow:s.c}},
    toro:function(b,s,M){var c=phong(s.c,{flatShading:true,shininess:110}),k=phong(s.a,{flatShading:true}),dk=M.dk;
      add(b,profile([[-2.5,.28],[-2.52,.42],[-1.2,.7],[-.42,.78],[.95,.84],[1.5,1.02],[2.3,.92],[2.36,.5],[2.3,.28]],1.95,.04,true),c);
      box(b,1.6,.4,.05,glass(),0,1.0,-.5,-.75);
      both(function(x){add(b,new THREE.CylinderGeometry(.3,.3,.06,6),k,x*1.0,.55,.95,0,0,Math.PI/2);box(b,.4,.03,.5,k,x*.35,.73,-1.35,.15);
        box(b,.55,.05,.07,glow(0xffffff),x*.68,.58,-2.36,0,0,x*.35);box(b,.05,.05,.3,glow(0xffffff),x*.92,.55,-2.25,0,x*.6);box(b,.5,.05,.07,glow(0xff2020),x*.7,.78,2.34,0,0,-x*.3)});
      box(b,2.1,.08,.5,k,0,1.4,2.0);both(function(x){box(b,.08,.42,.3,k,x*.75,1.18,1.95)});box(b,1.7,.22,.3,k,0,.33,2.32);
      add(b,new THREE.CylinderGeometry(.16,.16,.3,6),M.me,0,.62,2.45,Math.PI/2);
      return {wh:[[-1.06,.42,-1.5,0,1.06],[1.06,.42,-1.5,0,1.06],[-1.08,.48,1.45,1,1.18],[1.08,.48,1.45,1,1.18]],exh:[[0,.62,2.7]],drv:[0,.44,.3],plate:null,rim:'dark',glow:s.c}},
    royale:function(b,s,M){var c=M.c,l=phong(s.a),me=M.me,dk=M.dk;
      add(b,profile([[-2.4,.28],[-2.45,.55],[-2.1,.7],[-.9,.8],[-.4,.82],[1.1,.86],[1.7,.92],[2.3,.82],[2.35,.5],[2.3,.28]],1.95,.14),c);
      add(b,profile([[-2.42,.52],[-2.1,.72],[-.9,.82],[-.45,.84],[-.45,.6],[-2.3,.45]],1.98,.12),l);
      add(b,profile([[1.05,.88],[1.7,.94],[2.3,.84],[2.36,.6],[1.05,.6]],1.98,.12),l);
      both(function(x){var t=add(b,new THREE.TorusGeometry(.62,.06,6,18,Math.PI*1.2),me,x*1.07,.55,.35,0,Math.PI/2,Math.PI*.4);t.scale.set(1,1.1,1)});
      add(b,new THREE.TorusGeometry(.26,.06,6,16,Math.PI*1.3),me,0,.5,-2.6,0,0,-Math.PI*.15-Math.PI*.5);add(b,new THREE.CircleGeometry(.24,14),dk,0,.5,-2.57,0,Math.PI);
      box(b,.05,.06,1.6,me,0,.86,-1.35);box(b,.05,.06,1.1,me,0,.95,1.7);box(b,1.7,.42,.05,glass(),0,1.05,-.6,-.6);
      box(b,1.6,.06,.04,glow(0xff2020),0,.72,2.38);both(function(x){box(b,.5,.06,.08,glow(0xfff6d0),x*.7,.62,-2.38,0,x*.2)});
      box(b,1.4,.2,.25,dk,0,.33,2.3);both(function(x){add(b,new THREE.CylinderGeometry(.09,.09,.3,10),me,x*.25,.42,2.42,Math.PI/2)});
      return {wh:[[-1.04,.42,-1.45,0,1.06],[1.04,.42,-1.45,0,1.06],[-1.06,.48,1.42,1,1.16],[1.06,.48,1.42,1,1.16]],exh:[[-.25,.42,2.7],[.25,.42,2.7]],drv:[0,.44,.3],plate:null,rim:'chrome',glow:s.a}},
    /* mythique : longue flèche basse, ailerons jumeaux, carénages de roues et filets lumineux */
    mirage:function(b,s,M){var g=gradBody(),dk=M.dk,wt=glow(0xffffff);
      add(b,profile([[-2.7,.3],[-2.75,.44],[-2.3,.58],[-1.1,.74],[-.5,.8],[1.0,.82],[1.7,.9],[2.45,.8],[2.55,.5],[2.45,.3]],1.8,.16),g);
      both(function(x){add(b,profile([[-2.0,.3],[-2.0,.6],[-1.0,.72],[-.75,.62],[-.75,.3]],.42,.1),g,x*1.12,0,0);add(b,profile([[.75,.3],[.75,.66],[1.2,.8],[2.1,.74],[2.1,.3]],.46,.1),g,x*1.14,0,0);
        add(b,profile([[1.3,.85],[2.2,1.75],[2.6,1.75],[2.4,.82]],.08,.03),g,x*.62,0,0,0,0,x*.12);
        box(b,.04,.04,3.6,wt,x*.93,.7,.15);box(b,.6,.05,.06,glow(0xffd0f0),x*.62,.6,-2.7,0,x*.18);box(b,.7,.05,.05,glow(0xff7a2a),x*.55,.72,2.5)});
      box(b,1.9,.07,.55,g,0,1.78,2.4);box(b,1.75,.4,.05,glass(),0,1.02,-.6,-.7);box(b,.05,.05,1.6,wt,0,.83,-1.5);
      box(b,1.5,.18,.3,dk,0,.33,2.45);
      return {wh:[[-1.12,.42,-1.5,0,1.04],[1.12,.42,-1.5,0,1.04],[-1.14,.47,1.45,1,1.12],[1.14,.47,1.45,1,1.12]],exh:[[0,.5,2.75]],drv:[0,.44,.3],plate:null,rim:'grad',glow:0xb84cff,trail:true}}};
  /* M = {c: matière principale, dk, me, cr, G: géométries du kart, lam} */
  function build(id,b,M){var s=BY[id];if(!s||!s.m||!MODELS[s.m])return null;return MODELS[s.m](b,s,M)}
  function bodyMat(id){var s=BY[id];if(!s||s.r==='c')return null;if(s.r==='m')return gradBody();return s.r==='l'?phong(s.c,{shininess:120,specular:0x888888}):new THREE.MeshLambertMaterial({color:s.c})}

  /* ---------- boutique ---------- */
  function css(){if($('kts-css'))return;var st=document.createElement('style');st.id='kts-css';st.textContent=
    '.kts-btn{position:absolute;top:14px;right:196px;width:46px;height:46px;border-radius:50%;border:2px solid #141210;background:radial-gradient(circle at 35% 30%,#ffe9a0,var(--gold,#e0a91b) 60%,#a87408);box-shadow:3px 3px 0 #141210;display:grid;place-items:center;cursor:pointer;padding:0;z-index:3;animation:ktsglint 3s ease-in-out infinite}'+
    '.kts-btn svg{width:26px;height:26px}.kts-btn:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 #141210}.kts-btn:focus-visible{outline:3px solid #fff;outline-offset:2px}'+
    '@keyframes ktsglint{0%,80%,100%{filter:none}88%{filter:brightness(1.35)}}'+
    '.kts-bg{position:fixed;inset:0;background:rgba(11,13,18,.72);z-index:9000;display:flex;align-items:center;justify-content:center;padding:14px}'+
    '.kts{background:#f1ece2;color:#141210;border:3px solid #141210;box-shadow:8px 8px 0 #141210;width:min(920px,100%);max-height:calc(100vh - 28px);overflow:auto;font:500 13px "IBM Plex Mono",monospace;text-align:left}'+
    '.kts-h{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:12px 16px;background:var(--gold,#e0a91b);border-bottom:3px solid #141210}'+
    '.kts-h h3{margin:0;font:400 28px/1 Anton,Impact,sans-serif;letter-spacing:.02em;flex:1}.kts-h h3 small{display:block;font:600 11px "IBM Plex Mono",monospace;letter-spacing:.06em;text-transform:uppercase;margin-top:4px}'+
    '.kts-bal{background:#141210;color:var(--gold2,#f4cf5a);padding:6px 10px;font:700 14px "IBM Plex Mono",monospace;white-space:nowrap}.kts-x{width:36px;height:36px;border:2px solid #141210;background:#f1ece2;font:700 20px/1 sans-serif;cursor:pointer;padding:0}'+
    '.kts-sec{padding:12px 16px 4px}.kts-sec h4{margin:4px 0 10px;font:400 20px Anton,Impact,sans-serif;display:flex;align-items:center;gap:10px}.kts-sec h4 i{font:700 11px "IBM Plex Mono",monospace;font-style:normal;padding:3px 7px;border:2px solid #141210}'+
    '.kts-sec.r-c h4 i{background:#fff}.kts-sec.r-e h4 i{background:#7c46c8;color:#fff}.kts-sec.r-l h4 i{background:var(--gold,#e0a91b)}'+
    '.kts-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}.kts-sec.r-l .kts-g{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}'+
    '.kts-c{border:2px solid #141210;background:#fff;display:flex;flex-direction:column;box-shadow:3px 3px 0 #141210}.kts-c.on{outline:3px solid #3fbf6a;outline-offset:-1px}'+
    '.kts-c .im{aspect-ratio:13/8;background:linear-gradient(#e9e3d6,#cfc7b6);display:grid;place-items:center;border-bottom:2px solid #141210;overflow:hidden}.kts-c .im img{width:100%;height:100%;object-fit:cover;display:block}'+
    '.r-e .kts-c .im{background:linear-gradient(#e7dcf7,#b9a3e0)}.r-l .kts-c .im{background:radial-gradient(circle at 50% 70%,#fff4c8,#e0b84a 70%,#9a6a10)}'+
    '.kts-c .tx{padding:8px 10px 4px;flex:1}.kts-c b{display:block;font-size:14px}.kts-c small{color:#6a645a}.kts-c button{margin:6px 10px 10px;border:2px solid #141210;background:#f1ece2;font:700 12px "IBM Plex Mono",monospace;padding:7px;cursor:pointer;color:#141210}'+
    '.kts-c button.buy{background:var(--gold,#e0a91b)}.kts-c button.sure{background:#141210;color:var(--gold2,#f4cf5a)}.kts-c button.eq{background:#3fbf6a}.kts-c button:disabled{opacity:.5;cursor:not-allowed}'+
    '.kts-sw{width:58%;aspect-ratio:2;border:2px solid #141210;border-radius:10px 10px 4px 4px}'+
    '.kts-sec.r-m h4 i{background:linear-gradient(90deg,#ff4fb4,#8c40f2,#ff8c1f,#ff4fb4);background-size:300% 100%;color:#fff;animation:ktsgr 4s linear infinite}'+
    '.kts-sec.r-m .kts-g{grid-template-columns:minmax(0,440px)}.r-m .kts-c{border-width:3px}.r-m .kts-c .im{aspect-ratio:13/8;background:linear-gradient(120deg,#ff4fb4,#8c40f2,#ff8c1f,#ff4fb4);background-size:300% 300%;animation:ktsgr 6s linear infinite}.r-m .kts-c .im img{object-fit:contain}'+
    '@keyframes ktsgr{to{background-position:300% 0}}'+
    '.kts-pv{display:flex;align-items:center;gap:16px;padding:10px 16px;border-bottom:3px solid #141210;background:radial-gradient(ellipse at 35% 60%,#fffaf0,#e6dcc8)}.kts-pvc{flex:none;width:min(390px,55%);aspect-ratio:390/240}.kts-pvc canvas{width:100%;height:100%;display:block}'+
    '.kts-pvt{display:flex;flex-direction:column;gap:6px}.kts-pvt b{font:400 30px/1 Anton,Impact,sans-serif}.kts-pvt i{align-self:flex-start;font:700 11px "IBM Plex Mono",monospace;font-style:normal;padding:3px 7px;border:2px solid #141210;background:#fff}.kts-pvt i.rr-e{background:#7c46c8;color:#fff}.kts-pvt i.rr-l{background:var(--gold,#e0a91b)}.kts-pvt i.rr-m{background:linear-gradient(90deg,#ff4fb4,#8c40f2,#ff8c1f);color:#fff}'+
    '@media (max-width:560px){.kts-pv{flex-direction:column;align-items:stretch}.kts-pvc{width:100%}}'+
    '.kts-f{padding:8px 16px 16px;color:#6a645a;font-size:12px}';document.head.appendChild(st)}
  var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 15.5v-2.2c0-.7.4-1.2 1-1.4l3-1 2.6-3.1c.3-.4.8-.6 1.3-.6h4.2c.5 0 1 .2 1.3.6l2.4 3 2.3.6c.7.2 1.2.8 1.2 1.5v2.6z" fill="#141210"/><circle cx="7" cy="16.3" r="2.3" fill="#141210" stroke="#f4cf5a" stroke-width="1.4"/><circle cx="17" cy="16.3" r="2.3" fill="#141210" stroke="#f4cf5a" stroke-width="1.4"/><path d="M10.4 8.3h2.3v2.6H8.3zM13.8 8.3h1.2l1.9 2.6h-3.1z" fill="#f4cf5a"/><path d="M19.5 2.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="#141210"/></svg>';
  function addButton(){var ov=$('kt-ov');if(!ov||ov.querySelector('.kts-btn'))return;css();var b=document.createElement('button');b.type='button';b.className='kts-btn';b.title='Boutique de skins';b.setAttribute('aria-label','Boutique de skins');b.innerHTML=ICON;
    b.addEventListener('click',function(e){e.stopPropagation();open()});ov.appendChild(b)}
  var THUMB={};function thumb(id){if(THUMB[id]!==undefined)return THUMB[id];var u='';try{u=PP.ktThumb?PP.ktThumb(id):''}catch(e){u=''}THUMB[id]=u;return u}
  var bg=null,sure='';
  function card(s){var own=!s||owns(s.id),on=(s?s.id:'')===equipped(),p=s?PRICE[s.r]:0,id=s?s.id:'',im=thumb(id),btn;
    if(on)btn='<button type="button" class="eq" disabled>Équipé ✓</button>';
    else if(own)btn='<button type="button" data-eq="'+id+'">Équiper</button>';
    else if(sure===id)btn='<button type="button" class="sure" data-buy="'+id+'">Confirmer : −'+p.toLocaleString('fr-FR')+' ?</button>';
    else btn='<button type="button" class="buy" data-ask="'+id+'"'+(coins()<p?' disabled':'')+'>'+(coins()<p?'Il faut ':'Acheter · ')+p.toLocaleString('fr-FR')+' zgeg</button>';
    var sw=s&&s.r==='c'?'<span class="kts-sw" style="background:#'+('00000'+s.c.toString(16)).slice(-6)+'"></span>':'';
    return '<div class="kts-c'+(on?' on':'')+'" data-pv="'+id+'"><div class="im">'+(im?'<img alt="" src="'+im+'">':sw)+'</div><div class="tx"><b>'+esc(s?s.n:'Kart de base')+'</b><small>'+esc(s?(s.d||'Kart de base, couleur '+s.n.toLowerCase()):'Gratuit · ta couleur de départ')+'</small></div>'+btn+'</div>'}
  function render(){if(!bg)return;var h='<div class="kts" role="dialog" aria-modal="true" aria-label="Boutique de skins Pixel Kart"><div class="kts-h"><h3>Garage Pixel Kart<small>Boutique de skins</small></h3><span class="kts-bal">'+coins().toLocaleString('fr-FR')+' zgegcoins</span><button type="button" class="kts-x" data-x aria-label="Fermer">×</button></div><div class="kts-pv"><div class="kts-pvc"></div><div class="kts-pvt"></div></div>';
    ['m','c','e','l'].forEach(function(r){var l=SKINS.filter(function(s){return s.r===r});h+='<div class="kts-sec r-'+r+'"><h4>'+(r==='c'?'Couleurs':r==='e'?'Modèles épiques':r==='m'?'Voiture mythique':'Légendaires')+' <i>'+RAR[r]+' · '+PRICE[r].toLocaleString('fr-FR')+' zgegcoins'+(r==='m'?' · offerte aux admins':'')+'</i></h4><div class="kts-g">'+(r==='c'?card(null):'')+l.map(card).join('')+'</div></div>'});
    var C=PP.cloud;h+='<p class="kts-f">'+(C&&C.user?'Tes skins sont enregistrés sur ton compte.':'Connecte-toi à ton compte pour retrouver tes skins sur tous tes appareils.')+' En salon, les autres joueurs voient ton skin pendant la course. Les noms et modèles sont inventés.</p></div>';
    var sc=bg.firstChild?bg.firstChild.scrollTop:0;bg.innerHTML=h;bg.firstChild.scrollTop=sc;pvText()}
  /* aperçu 3D qui tourne : le skin survolé, sinon celui équipé */
  var pv=null,pvRaf=0;function pvId(){return pv!=null?pv:equipped()}
  function pvText(){var t=bg&&bg.querySelector('.kts-pvt');if(!t)return;var s=BY[pvId()];t.innerHTML='<i class="rr-'+(s?s.r:'c')+'">'+(s?RAR[s.r]:'Gratuit')+'</i><b>'+esc(s?s.n:'Kart de base')+'</b><small>'+esc(s?(s.d||'Kart de base, couleur '+s.n.toLowerCase()):'Ta couleur de départ')+'</small>'+(s&&s.r==='m'?'<small>Offerte aux admins</small>':'')}
  function pvLoop(t){if(!bg){pvRaf=0;return}var box=bg.querySelector('.kts-pvc'),c=PP.ktTurn?PP.ktTurn(pvId(),t/1000):null;if(c&&box&&c.parentNode!==box){box.innerHTML='';box.appendChild(c)}pvRaf=requestAnimationFrame(pvLoop)}
  function open(){css();if(bg)return;sure='';pv=null;bg=document.createElement('div');bg.className='kts-bg';document.body.appendChild(bg);render();var x=bg.querySelector('[data-x]');if(x)x.focus();try{PP.sfx&&PP.sfx.play('ui')}catch(e){}
    bg.addEventListener('click',function(e){if(e.target===bg||e.target.closest('[data-x]'))return close();var t=e.target.closest('button');if(!t||t.disabled)return;
      if(t.dataset.eq!=null){equip(t.dataset.eq);sure='';pv=null;render();try{PP.sfx&&PP.sfx.play('pickup')}catch(_){}}
      else if(t.dataset.ask!=null){sure=t.dataset.ask;render()}
      else if(t.dataset.buy!=null){sure='';buy(t.dataset.buy);render()}});
    bg.addEventListener('mouseover',function(e){var c=e.target.closest('[data-pv]');if(c&&c.dataset.pv!==pv){pv=c.dataset.pv;pvText()}});
    pvRaf=requestAnimationFrame(pvLoop);
    bg.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Escape')close()})}
  function close(){if(bg){bg.remove();bg=null}}
  document.addEventListener('pp-go',function(){close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&bg)close()});

  PP.ktSkins={buy:buy,price:PRICE,rar:RAR,tick:function(t){uT.value=t},isAdmin:isAdmin,css:css,list:SKINS,get:function(id){return BY[id]||null},equipped:equipped,owns:owns,equip:equip,build:build,bodyMat:bodyMat,addButton:addButton,open:open,onChange:function(f){subs.push(f)},
    color:function(id){var s=BY[id];return s?s.c:null}};
})();

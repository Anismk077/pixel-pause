/* Pixel Pause — outils 3D des mini-jeux (three.js) : décor, lumières, ton perso, bots, caméra, souris → sol.
   Un mini-jeu 3D se déclare avec PP.mini({three:true, ...}) ; S.scene est recréée à chaque partie. */
(function(){
  'use strict';
  var T=window.THREE;if(!T)return;
  var M3={},D3=PP.D3;PP.M3=M3;
  M3.setup=function(S,C,d){
    if(!C.R){C.R=new T.WebGLRenderer({canvas:C.cv,antialias:true});C.R.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));C.R.setSize(960,540,false);C.R.shadowMap.enabled=true;C.R.shadowMap.type=T.PCFSoftShadowMap;C.R.toneMapping=T.ACESFilmicToneMapping;C.R.outputColorSpace=T.SRGBColorSpace;C.cam=new T.PerspectiveCamera(55,960/540,.1,400)}
    C.cam.fov=d.fov||55;C.cam.updateProjectionMatrix();S.scene=new T.Scene();S.mats={};S.T=T;S.R=C.R;D3.reflets(C.R,S.scene,.5);
  };
  M3.reset=function(S){if(!S||!S.scene)return;S.scene.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){if(m.map)m.map.dispose();m.dispose()})}});S.scene=null};
  function mat(S,c,r,m){var k=c+'|'+(r==null?.8:r)+'|'+(m||0);if(!S.mats[k])S.mats[k]=new T.MeshStandardMaterial({color:c,roughness:r==null?.8:r,metalness:m||0});return S.mats[k]}
  M3.mat=mat;
  function add(S,par,geo,c,x,y,z,o){var mt=c&&c.isMaterial?c:mat(S,c,o&&o.r,o&&o.m),me=new T.Mesh(geo,mt);me.position.set(x||0,y||0,z||0);me.castShadow=!(o&&o.noShadow);me.receiveShadow=true;(par||S.scene).add(me);return me}
  M3.box=function(S,par,w,h,d,c,x,y,z,o){return add(S,par,D3.bloc(w,h,d),c,x,y,z,o)};
  M3.sph=function(S,par,r,c,x,y,z,o){return add(S,par,new T.SphereGeometry(r,Math.max(20,(o&&o.seg)||24),Math.max(12,(o&&o.seg)?o.seg/2:16)),c,x,y,z,o)};
  M3.cyl=function(S,par,rt,rb,h,c,x,y,z,o){return add(S,par,D3.fut(rt,rb,h,(o&&o.seg)||24),c,x,y,z,o)};
  M3.cone=function(S,par,r,h,c,x,y,z,o){return add(S,par,new T.ConeGeometry(r,h,(o&&o.seg)||16),c,x,y,z,o)};
  M3.group=function(S,par,x,y,z){var g=new T.Group();g.position.set(x||0,y||0,z||0);(par||S.scene).add(g);return g};
  /* décor de base : ciel, brouillard, lumières avec ombres, sol */
  function clair(c){var q=new T.Color(c);return q.r*.3+q.g*.55+q.b*.15}
  M3.world=function(S,o){o=o||{};var sc=S.scene,ciel=o.sky||0xa9d6ef,jour=clair(ciel)>.2&&!o.dedans;
    if(o.fog!==false)sc.fog=new T.Fog(ciel,o.near||30,o.far||90);
    if(jour)S.ciel=D3.ciel(sc,{haut:o.top||new T.Color(ciel).lerp(new T.Color(0x1f6fd8),.62).getHex(),bas:ciel,nuages:o.nuages,soleil:[(o.lx||8)*.9,9,-16]});sc.background=new T.Color(ciel);
    if('environmentIntensity' in sc)sc.environmentIntensity=jour?.55:.42;
    sc.add(new T.HemisphereLight(jour?0xdff0ff:0xffffff,o.groundLight||0x8a7a64,jour?.75:.8));var d=new T.DirectionalLight(0xffefd2,jour?2.5:1.9);d.position.set(o.lx||8,14,o.lz||10);d.castShadow=true;var s=o.shadow||16,h=d.shadow;h.camera.left=-s;h.camera.right=s;h.camera.top=s;h.camera.bottom=-s;h.camera.far=60;h.mapSize.set(2048,2048);h.bias=-.0004;h.normalBias=.03;h.radius=3;sc.add(d);sc.add(d.target);S.sun=d;
    if(o.ground!==false){var g=new T.Mesh(new T.PlaneGeometry(o.size||200,o.size||200),D3.matSol(o.ground||0x7fb069,o.sol));g.rotation.x=-Math.PI/2;g.receiveShadow=true;sc.add(g);S.ground=g}return sc};
  M3.follow=function(S,x,z){if(S.sun){S.sun.position.set(x+8,14,z+10);S.sun.target.position.set(x,0,z)}};
  /* ton perso (ou un perso au hasard pour les bots) : groupe qu'on déplace, modèle qu'on anime */
  M3.perso=function(S,o){o=o||{};var g=M3.group(S,o.par,o.x,o.y,o.z),md=null,a=o.av?o.av:o.random?PP.perso.random():PP.perso.get();
    /* tenue achetée dans la boutique du jeu (skins.js) */
    if(!o.av&&!o.random&&S.skin&&S.skin.o)a=Object.assign({},a,S.skin.o);
    try{md=PP.perso.build(a)}catch(e){md=null}
    if(!md){md=new T.Group();M3.cyl(S,md,.25,.3,1.1,o.random?0x3fa9ff:0xe2361b,0,.9,0);M3.sph(S,md,.22,0xd9a47a,0,1.65,0);md.userData.parts=null}
    md.scale.setScalar(o.scale||.8);md.traverse(function(m){if(m.isMesh)m.castShadow=true});g.add(md);var sh=new T.Mesh(new T.CircleGeometry(.45,20),new T.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.25,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.02;g.add(sh);
    return {g:g,m:md,P:md.userData.parts,st:{wave:0,waveT:1.6,jump:0,look:0,walk:false},sh:sh,yaw:o.yaw||0}};
  /* anime : marche, saut, coucou ; et poses simples (bras levés, etc.) */
  M3.anim=function(p,dt,o){o=o||{};var st=p.st;st.walk=!!o.walk;if(st.jump>0)st.jump=Math.max(0,st.jump-dt*(o.jumpSpeed||1.6));if(st.wave>0)st.wave=Math.max(0,st.wave-dt);
    if(p.P){try{PP.perso.animate(p.m,performance.now()*(o.speed||1),st)}catch(e){}}p.g.rotation.y+=(p.yaw-p.g.rotation.y)*Math.min(1,dt*12)};
  M3.face=function(p,dx,dz){if(Math.abs(dx)+Math.abs(dz)<1e-4)return;var a=Math.atan2(-dx,-dz),cur=p.g.rotation.y;while(a-cur>Math.PI)a-=Math.PI*2;while(a-cur<-Math.PI)a+=Math.PI*2;p.yaw=a};
  M3.arms=function(p,lx,lz,rx,rz){if(!p.P)return;var A=p.P.arms;A[0].rotation.x=lx;A[0].rotation.z=lz==null?A[0].rotation.z:lz;A[1].rotation.x=rx;A[1].rotation.z=rz==null?A[1].rotation.z:rz};
  /* caméra qui suit en douceur */
  M3.cam=function(C,x,y,z,lx,ly,lz,k){var c=C.cam;if(k==null||k>=1){c.position.set(x,y,z)}else{c.position.x+=(x-c.position.x)*k;c.position.y+=(y-c.position.y)*k;c.position.z+=(z-c.position.z)*k}c.lookAt(lx,ly,lz)};
  /* souris → point du plan horizontal y=h */
  var rc=new T.Raycaster(),v2=new T.Vector2(),pl=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
  M3.ground=function(C,x,y,h){v2.set(x/480-1,1-y/270);rc.setFromCamera(v2,C.cam);pl.constant=-(h||0);return rc.ray.intersectPlane(pl,hit)?hit.clone():null};
  M3.pick=function(C,x,y,objs){v2.set(x/480-1,1-y/270);rc.setFromCamera(v2,C.cam);var r=rc.intersectObjects(objs,true);return r[0]||null};
  /* direction des flèches / ZQSD (et vecteur normalisé) */
  M3.dir=function(C){var x=(C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0),z=(C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0),l=Math.hypot(x,z);return l?[x/l,z/l]:[0,0]};
  /* petits décors */
  /* arbre sculpté, dans un groupe qu'on peut déplacer ; type : arbre, sapin, sapinneige, palmier… */
  var nArb=0;M3.tree=function(S,x,z,s,type){var g=new T.Group();g.position.set(x,0,z);S.scene.add(g);D3.plante(g,type||'arbre',[[0,0,(s||1)*.95]],{teinte:type?null:nArb++%3});return g};
  M3.coin=function(S,x,y,z){var c=M3.cyl(S,null,.32,.32,.07,0xf3b81f,x,y,z,{r:.28,m:.55,seg:28}),i;[-1,1].forEach(function(k){M3.cyl(S,c,.25,.25,.012,0xd8940f,0,k*.034,0,{r:.35,m:.5,seg:24,noShadow:true});for(i=0;i<5;i++){var a=i*1.2566,b=M3.box(S,c,.07,.014,.17,0xffe27a,Math.sin(a)*.075,k*.042,Math.cos(a)*.075,{r:.3,m:.5,noShadow:true});b.rotation.y=a}});c.rotation.x=Math.PI/2;return c};
  M3.label=function(txt,col){var c=document.createElement('canvas');c.width=512;c.height=128;var g=c.getContext('2d');g.fillStyle=col||'#141210';g.font='700 68px "IBM Plex Mono", monospace';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=8;g.strokeStyle=clair(col||'#141210')>.45?'rgba(20,18,16,.85)':'rgba(255,252,244,.9)';g.strokeText(txt,256,68,496);g.fillText(txt,256,68,496);var s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));s.scale.set(2,.5,1);return s};
})();

/* Pixel Pause — Pixel Kart 3D v27 : virages trop serrés adoucis (le bord intérieur se repliait), on glisse le long des murs,
   3 nouveaux circuits (Ville la nuit, Canyon, Pays des bonbons), sélecteur de circuits qu'on fait défiler, ciel en dégradé,
   nuages ou étoiles, tribune, lampadaires, aperçu 3D qui tourne dans la boutique.
   v26 : voiture mythique (dégradé animé + traînée), offerte aux admins.
   v25 : boutique de skins (kart-skins.js, icône dorée du salon) ; le skin se voit en course pour tout le salon.
   v24 : 6 circuits (Ville, Désert, Neige, Plage, Forêt, Volcan), chacun avec ses pièges
   (cônes, virevoltants, plaques de glace, crabes, boue, rochers qui roulent) et des plaques d'accélération ;
   karts redessinés (carrosserie arrondie, vraies roues qui braquent, flammes du turbo, fumée de dérapage),
   objets en plus (bouclier, triple turbo), interface refaite (objet, position, tours, mauvais sens) et décor fusionné
   (beaucoup moins d'appels de dessin : plus fluide).
   Avant : vrais circuits en 3D (Ville, Désert, Neige), karts pilotés par les persos des joueurs,
   dérapage avec mini-turbo, caisses à objets (turbo, flaque d'huile, boule chercheuse), 3 tours.
   Solo contre 5 karts, duel en écran partagé, ou en salon (chacun sur son appareil). */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var THREE=PP.D3.T3,D3=PP.D3; /* v28 : formes et matières du nouveau moteur de décor (decor3d.js, kart-decor.js) */
  var $=PP.$,sfx=PP.sfx,net=PP.net,mp=PP.mp,cv=$('kt-cv');cv.width=960;cv.height=540;
  var R=null,scene,cams=[],K=[],S=null,raf=0,last=0,running=false,humans=1,mapId=PP.store('kt-map')||'ville',KEYS={},TOUCH={};
  var LAPS=3,W=16,NS=1400;
  var MAPS={
    ville:{n:'Ville',pts:[[0,0],[120,0],[185,35],[195,115],[150,170],[70,165],[25,115],[-40,95],[-110,125],[-175,85],[-180,5],[-120,-55],[-45,-45]],sky:0xf3dcb8,ground:0x55585f,grass:0x6d6f76,deco:'ville'},
    desert:{n:'Désert',pts:[[0,0],[150,-25],[225,40],[205,135],[105,145],[65,205],[-60,215],[-145,150],[-120,65],[-205,15],[-150,-85],[-60,-65]],sky:0xf6d29a,ground:0xd9a86a,grass:0xe2b878,deco:'desert'},
    neige:{n:'Neige',pts:[[0,0],[105,10],[165,75],[115,135],[165,205],[60,255],[-45,205],[-20,125],[-105,95],[-165,20],[-105,-65]],sky:0xd8e6f2,ground:0xf4f7fb,grass:0xe6eef6,deco:'neige'},
    plage:{n:'Plage',pts:[[0,0],[140,10],[210,70],[185,150],[95,140],[45,205],[-70,195],[-125,125],[-205,90],[-195,-10],[-100,-45]],sky:0xbfe3f2,grass:0xead7a6,deco:'plage',road:'#6d6a66'},
    foret:{n:'Forêt',pts:[[0,0],[95,-30],[175,0],[205,85],[140,125],[175,195],[80,235],[0,175],[-65,215],[-155,170],[-140,85],[-195,10],[-110,-45]],sky:0xcfe3c8,grass:0x5a8f42,deco:'foret',road:'#4a4640'},
    volcan:{n:'Volcan',pts:[[0,0],[130,-20],[205,40],[165,105],[215,175],[120,225],[30,170],[-40,225],[-145,190],[-125,110],[-205,60],[-175,-30],[-80,-55]],sky:0xe9c9ae,grass:0x4f403a,deco:'volcan',road:'#2e2a2a'},
    /* v27 : 3 nouveaux circuits */
    nuit:{n:'Ville la nuit',pts:[[0,0],[140,0],[205,60],[175,145],[85,125],[45,195],[-60,205],[-95,125],[-185,110],[-205,20],[-120,-50]],sky:0x161a36,grass:0x2a2c36,deco:'nuit',road:'#34343f',night:true},
    canyon:{n:'Canyon',pts:[[0,0],[160,-10],[235,70],[185,165],[90,115],[20,185],[-80,235],[-175,170],[-150,70],[-215,-10],[-110,-60]],sky:0xf2c49b,grass:0xc0683e,deco:'canyon',road:'#5a4236'},
    bonbon:{n:'Pays des bonbons',pts:[[0,0],[110,-30],[195,20],[205,110],[120,150],[150,235],[40,265],[-40,190],[-135,235],[-205,150],[-150,60],[-195,-20],[-90,-50]],sky:0xffd6ec,grass:0xa8e6b0,deco:'bonbon',road:'#8a6a8e'}};
  var MAPIDS=['ville','desert','neige','plage','foret','volcan','nuit','canyon','bonbon'];if(!MAPS[mapId])mapId='ville';
  /* pièges propres à chaque circuit */
  var HZ={ville:'cone',desert:'herbe',neige:'glace',plage:'crabe',foret:'boue',volcan:'rocher',nuit:'cone',canyon:'rocher',bonbon:'glace'};
  var ITN={turbo:'Turbo',turbo3:'Triple turbo',turbo2:'Turbo ×2',huile:'Flaque d\'huile',boule:'Boule chercheuse',bouclier:'Bouclier'};
  var COLS=[0xe2361b,0x3a6ad8,0xf3c623,0x3fbf6a,0x7c46c8,0xff8a1e,0xf08bb0,0x4ad0d8],NAMES=['Rex','Nova','Kiki','Turbo','Zed','Lou','Momo'];
  var TRK=null;
  /* ---------- circuit ---------- */
  /* v27 : les virages trop serrés (rayon < 26) sont adoucis avant de construire la piste. Avant, sur Neige, Forêt et Volcan,
     le bord intérieur (bordures, barrières, pneus) se repliait sur lui-même et le kart était renvoyé n'importe où dans ces virages. */
  function rad(P,i,n){var L=P.length,a=P[(i+L-n)%L],b=P[i],c=P[(i+n)%L],ab=a.distanceTo(b),bc=b.distanceTo(c),ca=c.distanceTo(a),cr=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x));return cr<1e-9?1e9:ab*bc*ca/(2*cr)}
  var TCACHE={};
  function trackPts(id){if(TCACHE[id])return TCACHE[id];var M=MAPS[id],curve=new THREE.CatmullRomCurve3(M.pts.map(function(p){return new THREE.Vector3(p[0],0,p[1])}),true,'centripetal'),P=curve.getSpacedPoints(NS);P.pop();var L=P.length;
    for(var it=0;it<400;it++){var mk=new Uint8Array(L),any=false;for(var i=0;i<L;i++)if(rad(P,i,4)<26){any=true;for(var o=-25;o<=25;o++)mk[(i+o+L)%L]=1}if(!any)break;
      var Q=P.map(function(p){return p.clone()});for(var j=0;j<L;j++)if(mk[j]){var sm=new THREE.Vector3();for(var o2=-3;o2<=3;o2++)sm.add(P[(j+o2+L)%L]);Q[j].lerp(sm.multiplyScalar(1/7),.6)}P=Q}
    P=new THREE.CatmullRomCurve3(P.filter(function(p,i){return i%5===0}),true,'centripetal').getSpacedPoints(NS);P.pop();return TCACHE[id]=P}
  function buildTrack(){var M=MAPS[mapId];
    var P=trackPts(mapId).map(function(p){return p.clone()}),T=[],N=[];for(var i=0;i<NS;i++){var a=P[(i+NS-1)%NS],b=P[(i+1)%NS],t=b.clone().sub(a).normalize();T.push(t);N.push(new THREE.Vector3(-t.z,0,t.x))}
    var len=0;for(var j=0;j<NS;j++)len+=P[j].distanceTo(P[(j+1)%NS]);TRK={P:P,T:T,N:N,len:len,step:len/NS,M:M}}
  function ribbon(w0,w1,y,mat,rep){var pos=[],uv=[],idx=[],acc=0;for(var i=0;i<=NS;i++){var k=i%NS,p=TRK.P[k],n=TRK.N[k];pos.push(p.x+n.x*w0,y,p.z+n.z*w0,p.x+n.x*w1,y,p.z+n.z*w1);uv.push(0,acc/(rep||8),1,acc/(rep||8));acc+=TRK.step;if(i<NS){var q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();var m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);return m}
  function tex(w,h,fn,rx,ry){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rx)t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
  function lam(c,o){return new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}))}
  /* matières partagées pour le décor (pour pouvoir tout fusionner ensuite) */
  var MC={};function mc(c,flat,map){var k=c+'|'+(flat?1:0)+'|'+(map?map.uuid:'');return MC[k]||(MC[k]=lam(c,Object.assign(flat?{flatShading:true}:{},map?{map:map}:{})))}
  /* fusionne tout un groupe statique : un seul maillage par matière → quelques appels de dessin au lieu de centaines */
  function bake(root,shadow){root.updateMatrixWorld(true);var B={};
    root.traverse(function(o){if(!o.isMesh)return;var m=o.material,g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(o.userData.uvs){var uv=g.attributes.uv;for(var i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*o.userData.uvs[0],uv.getY(i)*o.userData.uvs[1])}(B[m.uuid]=B[m.uuid]||{m:m,gs:[]}).gs.push(g)});
    Object.keys(B).forEach(function(k){var b=B[k],n=0;b.gs.forEach(function(g){n+=g.attributes.position.count});var pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),o=0;
      b.gs.forEach(function(g){var c=g.attributes.position.count;pos.set(g.attributes.position.array,o*3);if(g.attributes.normal)nor.set(g.attributes.normal.array,o*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,o*2);o+=c;g.dispose()});
      var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.computeBoundingSphere();
      var M=new THREE.Mesh(G,b.m);M.castShadow=shadow!==false;M.receiveShadow=true;scene.add(M)})}
  var AMB={ville:[0x3f95e6,0xffe9cc,'dalle',0xb9b2a4],desert:[0x3a8ee0,0xffe0ae,'sable',0xecc184],neige:[0x5a9fe0,0xe4f1fc,'neige',0xdbe7f2],plage:[0x2f93e8,0xc8ecf8,'sable',0xf3dcaa],foret:[0x3f8fd8,0xd4ecd2,'herbe',0x62a13e],volcan:[0x3c2c40,0xe08a58,'sable',0x6a5148],nuit:[0x070a24,0x2c2c5e,'dalle',0x3c4054],canyon:[0x3f8ad8,0xffd6a8,'sable',0xd98a56],bonbon:[0x8f9cf4,0xffdcf0,'herbe',0xa4e8b0]};
  function buildScene(){scene=new THREE.Scene();var M=TRK.M,A=AMB[M.deco];scene.background=new THREE.Color(A[1]);scene.fog=new THREE.Fog(A[1],M.night?90:130,M.night?460:620);
    /* v23 : le soleil suit le joueur avec une petite zone d'ombre → ombres nettes au lieu de grosses taches floues */
    var sun=D3.eclaire(R,scene,{p:[40,70,30],s:70,far:220,env:M.night?.28:.5,i:M.night?.75:M.deco==='volcan'?1.9:M.deco==='neige'?1.7:2.3,c:M.night?0xa8b8ff:M.deco==='volcan'?0xffc49a:0xffefd2,amb:M.night?1.15:.85,ciel:M.night?0x8a98e0:0xe4f1ff,terre:M.deco==='bonbon'?0xd8a8c8:M.night?0x2a2a48:0x8a7a64});S.sun=sun;
    S.ciel=D3.ciel(scene,{haut:A[0],bas:A[1],soleil:[40,38,30],nuages:M.night?0:.5});
    var gr=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),D3.matSol(A[3],A[2]));gr.rotation.x=-Math.PI/2;gr.position.set(0,-.05,60);gr.receiveShadow=true;scene.add(gr);
    /* bitume : grain, traces de gomme, lignes peintes un peu usées */
    var RT={ville:'#5a5a62',desert:'#8a7462',neige:'#8796a6',plage:'#7c7a78',foret:'#635c52',volcan:'#453e40',nuit:'#3c3d4c',canyon:'#7a5c4a',bonbon:'#a884b8'}[M.deco],road=tex(1024,1024,function(g,w,h){var q=D3.des(9),i,x,y;g.fillStyle=RT;g.fillRect(0,0,w,h);for(i=0;i<26000;i++){var v=q();g.fillStyle=v<.5?'rgba(255,255,255,'+q()*.1+')':'rgba(0,0,0,'+q()*.13+')';var z=1+q()*2.6;g.fillRect(q()*w,q()*h,z,z)}
      [[.2,.06],[.34,.05],[.63,.05],[.77,.06]].forEach(function(t){var l=g.createLinearGradient((t[0]-t[1])*w,0,(t[0]+t[1])*w,0);l.addColorStop(0,'rgba(20,16,20,0)');l.addColorStop(.5,'rgba(20,16,20,.2)');l.addColorStop(1,'rgba(20,16,20,0)');g.fillStyle=l;g.fillRect((t[0]-t[1])*w,0,t[1]*2*w,h)});
      g.fillStyle='rgba(255,252,240,.92)';g.fillRect(w/2-13,h*.06,26,h*.4);g.fillRect(24,0,24,h);g.fillRect(w-48,0,24,h);
      for(i=0;i<900;i++){g.fillStyle=RT;x=q()<.34?w/2-13+q()*26:q()<.5?24+q()*24:w-48+q()*24;g.globalAlpha=.35+q()*.4;g.fillRect(x,q()*h,1+q()*4,1+q()*5)}g.globalAlpha=1});road.anisotropy=16;
    ribbon(-W/2,W/2,0,new THREE.MeshStandardMaterial({map:road,roughness:M.night?.45:.86}),16);
    var CU={bonbon:['#ff5fae','#ffffff'],nuit:['#7c46c8','#f1ecff'],neige:['#2f6bd8','#f7fbff'],plage:['#1f9fb8','#fffaf0']}[M.deco]||['#e2361b','#f7f3ea'],curb=tex(64,128,function(g,w,h){g.fillStyle=CU[0];g.fillRect(0,0,w,h/2);g.fillStyle=CU[1];g.fillRect(0,h/2,w,h/2);var l=g.createLinearGradient(0,0,w,0);l.addColorStop(0,'rgba(0,0,0,.28)');l.addColorStop(.16,'rgba(255,255,255,.18)');l.addColorStop(.84,'rgba(255,255,255,.12)');l.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=l;g.fillRect(0,0,w,h)}),cm=new THREE.MeshStandardMaterial({map:curb,roughness:.5});ribbon(W/2,W/2+1.4,.03,cm,4);ribbon(-W/2-1.4,-W/2,.03,cm,4);
    var chk=tex(256,64,function(g){for(var x=0;x<16;x++)for(var y=0;y<4;y++){g.fillStyle=(x+y)%2?'#141210':'#ffffff';g.fillRect(x*16,y*16,16,16)}});var sl=new THREE.Mesh(new THREE.PlaneGeometry(W,3.6),new THREE.MeshStandardMaterial({map:chk,roughness:.6}));sl.rotation.x=-Math.PI/2;sl.rotation.z=-Math.atan2(TRK.T[0].x,TRK.T[0].z);sl.position.set(TRK.P[0].x,.03,TRK.P[0].z);sl.receiveShadow=true;scene.add(sl);
    S.deco=PP.ktDecor(scene,TRK,M,{W:W,NS:NS,pres:nearTrack,ruban:ribbon});
    /* plaques d'accélération et pièges */
    S.pads=[];var padT=tex(64,128,function(g,w,h){g.fillStyle='#f3c623';g.fillRect(0,0,w,h);g.fillStyle='#141210';for(var q=0;q<3;q++){g.beginPath();g.moveTo(8,30+q*34);g.lineTo(w/2,8+q*34);g.lineTo(w-8,30+q*34);g.lineTo(w-8,42+q*34);g.lineTo(w/2,20+q*34);g.lineTo(8,42+q*34);g.closePath();g.fill()}g.strokeStyle='#141210';g.lineWidth=6;g.strokeRect(0,0,w,h)});
    [.12,.36,.62,.86].forEach(function(f,q){var k=Math.floor(f*NS),p=TRK.P[k],n=TRK.N[k],l=(q%2?1:-1)*3.5,m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,5),new THREE.MeshLambertMaterial({map:padT}));m.rotation.x=-Math.PI/2;m.rotation.z=Math.atan2(TRK.T[k].x,TRK.T[k].z)+Math.PI;m.position.set(p.x+n.x*l,.04,p.z+n.z*l);scene.add(m);S.pads.push({x:m.position.x,z:m.position.z})});
    buildHazards(M);
    /* caisses à objets */
    S.boxes=[];[.18,.5,.78].forEach(function(f){var k=Math.floor(f*NS);for(var l=-1.5;l<=1.5;l++){var p=TRK.P[k],n=TRK.N[k],m=itemBoxMesh();m.position.set(p.x+n.x*l*3.2,1.1,p.z+n.z*l*3.2);scene.add(m);S.boxes.push({m:m,t:0})}});
    S.slicks=[];S.balls=[]}
  var IBT=null;function itemBoxMesh(){var t=IBT||(IBT=tex(64,64,function(g,w,h){g.fillStyle='#f3c623';g.fillRect(0,0,w,h);g.strokeStyle='#141210';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);g.font='400 44px Anton, Impact';g.fillStyle='#141210';g.textAlign='center';g.textBaseline='middle';g.fillText('?',w/2,h/2+3)}));return new THREE.Mesh(new THREE.BoxGeometry(1.6,1.6,1.6),new THREE.MeshLambertMaterial({map:t,transparent:true,opacity:.92}))}
  function nearTrack(x,z){var best=1e9;for(var i=0;i<NS;i+=8){var p=TRK.P[i],d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(d<best)best=d}return Math.sqrt(best)}
  function locate(k){var best=1e9,bi=k.si;for(var o=-40;o<=40;o++){var i=(k.si+o+NS)%NS,p=TRK.P[i],d=(p.x-k.x)*(p.x-k.x)+(p.z-k.z)*(p.z-k.z);if(d<best){best=d;bi=i}}
    var moved=bi-k.si;if(moved<-NS/2){if(k.half){k.lap++;k.half=false;k.lapT=0;if(k.me)onLap(k)}}else if(moved>NS/2){k.lap--}k.si=bi;if(bi>NS*.45&&bi<NS*.6)k.half=true;
    var p2=TRK.P[bi],n=TRK.N[bi];k.lat=(k.x-p2.x)*n.x+(k.z-p2.z)*n.z;k.prog=k.lap*NS+bi}
  /* ---------- karts ---------- */
  /* v24 : kart redessiné — carrosserie arrondie (profil extrudé), pontons, aileron, vraies roues (pneu + jante) qui braquent,
     plaque avec le numéro, flammes du turbo et bouclier */
  var KG=null;function kartGeo(){if(KG)return KG;function shp(pts){var sh=new THREE.Shape();pts.forEach(function(p,i){i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1])});sh.closePath();return sh}
    var body=new THREE.ExtrudeGeometry(shp([[-1.95,.3],[-1.95,.44],[-1.55,.6],[-.75,.7],[-.45,.58],[.55,.56],[.8,.82],[1.45,.86],[1.65,.62],[1.65,.3]]),{depth:1.0,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:window.PP_LEGER?2:5,curveSegments:10});body.rotateY(-Math.PI/2);body.translate(.5,0,0);
    var pod=new THREE.ExtrudeGeometry(shp([[-.95,.28],[-.95,.46],[-.6,.56],[.55,.56],[.75,.42],[.75,.28]]),{depth:.3,bevelEnabled:true,bevelThickness:.08,bevelSize:.07,bevelSegments:window.PP_LEGER?1:4});pod.rotateY(-Math.PI/2);pod.translate(.15,0,0);
    /* pneus au profil arrondi avec flanc, jantes à cinq branches */
    function pneu(r,l){var h=l/2,p=[[r*.56,-h*.86],[r*.72,-h],[r*.9,-h*.94],[r*.985,-h*.72],[r,-h*.35],[r,h*.35],[r*.985,h*.72],[r*.9,h*.94],[r*.72,h],[r*.56,h*.86]].map(function(q){return new THREE.Vector2(q[0],q[1])}),g=new THREE.LatheGeometry(p,window.PP_LEGER?18:30);g.rotateZ(Math.PI/2);return g}
    function jante(r,l){var k=[[new THREE.CylinderGeometry(r*.95,r*.95,l*.55,20),'#3a3b44',0,0,0,0,0,Math.PI/2],[new THREE.CylinderGeometry(r*.26,r*.26,l*1.02,14),'#f4f1ea',0,0,0,0,0,Math.PI/2]],i;[-1,1].forEach(function(s){k.push([new THREE.TorusGeometry(r*.93,r*.1,8,24),'#f4f1ea',s*l*.4,0,0,0,Math.PI/2,0]);for(i=0;i<5;i++){var a=i/5*Math.PI*2;k.push([D3.bloc(l*.14,r*.8,r*.24,.015),'#f4f1ea',s*l*.38,Math.cos(a)*r*.5,Math.sin(a)*r*.5,a,0,0])}});return D3.colle(k)}
    var tire=pneu(.42,.4),tireR=pneu(.48,.52),rim=jante(.25,.4),rimR=jante(.29,.52);
    var tube=new THREE.CylinderGeometry(.06,.06,2,6);tube.rotateZ(Math.PI/2);var exh=new THREE.CylinderGeometry(.08,.11,.5,8);exh.rotateX(Math.PI/2);var fl=new THREE.ConeGeometry(.15,.7,8);fl.rotateX(Math.PI/2);fl.translate(0,0,.35);
    KG={body:body,pod:pod,tire:tire,tireR:tireR,rim:rim,rimR:rimR,tube:tube,exh:exh,fl:fl,wing:new THREE.BoxGeometry(1.9,.08,.4),strut:new THREE.BoxGeometry(.07,.42,.2),seat:new THREE.BoxGeometry(.8,.7,.22),plate:new THREE.PlaneGeometry(.62,.44),ring:new THREE.TorusGeometry(1.9,.06,6,36)};return KG}
  function vif(c,r,m){return window.PP_LEGER?lam(c):new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m||0})}
  function numTex(n,col){return tex(64,46,function(g,w,h){g.fillStyle='#f1ece2';g.fillRect(0,0,w,h);g.strokeStyle='#141210';g.lineWidth=5;g.strokeRect(2,2,w-4,h-4);g.font='400 34px Anton, Impact';g.fillStyle='#141210';g.textAlign='center';g.textBaseline='middle';g.fillText(String(n),w/2,h/2+2)})}
  /* v25 : skins de la boutique (kart-skins.js) : couleur seule (classique) ou autre modèle (épique, légendaire) */
  function kartMesh(col,av,num,skin){var G=kartGeo(),g=new THREE.Group(),body=new THREE.Group();g.add(body);var SK=PP.ktSkins,sk=skin&&SK?SK.get(skin):null;if(sk&&sk.r==='c')col=sk.c;
    var c=(sk&&SK.bodyMat(skin))||vif(col,.26),dk=mc(0x1f1d1b),me=vif(0xd4d6dc,.22,.6),cr=vif(0xf7f3ea,.35),L=null;
    if(sk&&sk.r!=='c')L=SK.build(skin,body,{c:c,dk:dk,me:me,cr:cr,G:G,lam:lam});
    if(!L){body.add(new THREE.Mesh(G.body,c));[-1,1].forEach(function(s){var pd=new THREE.Mesh(G.pod,cr);pd.position.x=s*.78;body.add(pd)});
      var fb=new THREE.Mesh(G.tube,dk);fb.position.set(0,.36,-2.08);body.add(fb);var rb=new THREE.Mesh(G.tube,dk);rb.position.set(0,.36,1.8);body.add(rb);
      var wing=new THREE.Mesh(G.wing,c);wing.position.set(0,1.22,1.5);body.add(wing);[-1,1].forEach(function(s){var st=new THREE.Mesh(G.strut,dk);st.position.set(s*.55,1.0,1.5);body.add(st);var ex=new THREE.Mesh(G.exh,me);ex.position.set(s*.28,.72,1.78);body.add(ex)});
      var seat=new THREE.Mesh(G.seat,dk);seat.position.set(0,.86,.6);seat.rotation.x=-.2;body.add(seat);
      var sw=new THREE.Mesh(new THREE.TorusGeometry(.2,.04,6,14),dk);sw.position.set(0,1.05,-.35);sw.rotation.x=-1.1;body.add(sw);
      L={wh:[[-.95,.4,-1.2,0,1],[.95,.4,-1.2,0,1],[-1.0,.45,1.15,1,1],[1.0,.45,1.15,1,1]],exh:[[-.28,.72,2.0],[.28,.72,2.0]],drv:[0,.55,.45],plate:[0,.71,-1.28,-1.4]}}
    if(L.plate){var plate=new THREE.Mesh(G.plate,new THREE.MeshLambertMaterial({map:numTex(num||1)}));plate.position.set(L.plate[0],L.plate[1],L.plate[2]);plate.rotation.x=L.plate[3];body.add(plate)}
    var rimM=L.rim==='grad'?SK.bodyMat(skin):L.rim==='gold'?new THREE.MeshPhongMaterial({color:0xe0a91b,shininess:90,specular:0xfff0b0}):L.rim==='dark'?vif(0x6a6a74,.3):L.rim==='chrome'?new THREE.MeshPhongMaterial({color:0xd8dce2,shininess:120,specular:0xffffff}):cr;if(!rimM.vertexColors&&L.rim!=='grad'){rimM=rimM.clone();rimM.vertexColors=true}
    var wh=[];L.wh.forEach(function(p){var w=new THREE.Group(),spin=new THREE.Group();spin.add(new THREE.Mesh(p[3]?G.tireR:G.tire,dk));spin.add(new THREE.Mesh(p[3]?G.rimR:G.rim,rimM));var hub=new THREE.Mesh(new THREE.BoxGeometry(p[3]?.52:.42,.08,.32),c);spin.add(hub);w.add(spin);w.position.set(p[0],p[1],p[2]);if(p[4]&&p[4]!==1)w.scale.setScalar(p[4]);body.add(w);wh.push(w)});
    var drv=null,ech=sk&&sk.r!=='c'?.62:.74;if(av&&PP.perso&&PP.perso.build){drv=PP.perso.build(av);drv.scale.setScalar(ech);drv.position.set(L.drv[0],L.drv[1]-.15*ech-(ech>.7?.16:.04),L.drv[2]);var P=drv.userData.parts;P.legs.forEach(function(l){l.rotation.x=1.45});P.knees.forEach(function(k){k.rotation.x=-.9});P.arms.forEach(function(a){a.rotation.x=1.05});P.elbows.forEach(function(e){e.rotation.x=.5});body.add(drv)}
    var rz=L.wh[2][2]+.1,sp=new THREE.Group();[-1,1].forEach(function(s){var f=new THREE.Mesh(new THREE.SphereGeometry(.18,6,4),new THREE.MeshBasicMaterial({color:0x6fc8ff}));f.position.set(s*Math.abs(L.wh[2][0]),.2,rz);sp.add(f)});sp.visible=false;body.add(sp);
    var flm=new THREE.Group();L.exh.forEach(function(e){var f=new THREE.Mesh(G.fl,new THREE.MeshBasicMaterial({color:0xff8a1e}));f.position.set(e[0],e[1],e[2]);flm.add(f);var f2=new THREE.Mesh(G.fl,new THREE.MeshBasicMaterial({color:0xf3c623}));f2.scale.set(.55,.55,.6);f2.position.set(e[0],e[1],e[2]+.02);flm.add(f2)});flm.visible=false;body.add(flm);
    var shd=new THREE.Mesh(G.ring,new THREE.MeshBasicMaterial({color:0xf3c623}));shd.rotation.x=Math.PI/2;shd.position.y=.7;shd.visible=false;if(L.glow)shd.scale.setScalar(1.25);g.add(shd);
    /* légendaires : halo coloré sous la voiture */
    var ug=null;if(L.glow){ug=new THREE.Mesh(new THREE.PlaneGeometry(2.6,5.2),new THREE.MeshBasicMaterial({color:L.glow,transparent:true,opacity:.26,depthWrite:false}));ug.rotation.x=-Math.PI/2;ug.position.y=.06;g.add(ug)}
    g.traverse(function(o){if(o.isMesh&&o!==shd&&o!==ug&&o.parent!==flm&&o.parent!==sp)o.castShadow=true});return {g:g,body:body,wh:wh,drv:drv,sp:sp,fl:flm,shd:shd,trail:!!L.trail}}
  function mkKart(i,name,col,av,me,remote,pid,skin){skin=skinOk(skin);var k={i:i,name:name,col:col,av:av,skin:skin,me:me,remote:remote,pid:pid,x:0,z:0,h:0,v:0,si:0,lat:0,lap:0,half:false,prog:0,item:null,roll:0,boost:0,spin:0,drift:0,driftT:0,hop:0,done:0,lapT:0,ai:{lane:(Math.random()-.5)*8,skill:.9+Math.random()*.1,itemT:1+Math.random()*3},mesh:kartMesh(col,av,i+1,skin)};k.col0=col;if(skin&&PP.ktSkins.get(skin).r==='c')k.col=PP.ktSkins.color(skin);
    var row=Math.floor(i/2),side=i%2?1:-1,si=(NS-6-row*5)%NS,p=TRK.P[si],n=TRK.N[si];k.si=si;k.x=p.x+n.x*side*3.4;k.z=p.z+n.z*side*3.4;k.h=Math.atan2(-TRK.T[si].x,-TRK.T[si].z);k.lap=-1;k.half=true;scene.add(k.mesh.g);return k}
  function skinOk(id){return id&&PP.ktSkins&&PP.ktSkins.get(id)?id:''}
  function mySkin(){return PP.ktSkins?skinOk(PP.ktSkins.equipped()):''}
  /* change le skin d'un kart déjà sur la piste (le mien depuis la boutique, ou celui d'un autre joueur du salon) */
  function reskin(k,id){id=skinOk(id);if(k.skin===id)return;k.skin=id;var old=k.mesh.g,nm=kartMesh(k.col0,k.av,k.i+1,id);k.col=id&&PP.ktSkins.get(id).r==='c'?PP.ktSkins.color(id):k.col0;
    nm.g.position.copy(old.position);nm.g.rotation.copy(old.rotation);if(old.parent)old.parent.remove(old);scene.add(nm.g);k.mesh=nm}
  /* aperçu d'un skin pour la boutique (petit rendu à part) */
  var TR=null,TS=null,TC=null;
  function ktR(){if(TR)return;TR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});TR.setPixelRatio(1);TR.setSize(390,240,false);TR.outputColorSpace=THREE.SRGBColorSpace;
      TS=new THREE.Scene();TS.add(new THREE.HemisphereLight(0xffffff,0x707060,1.1));var dl=new THREE.DirectionalLight(0xfff0d6,1.4);dl.position.set(-4,8,-6);TS.add(dl);var dl2=new THREE.DirectionalLight(0xc8d8ff,.6);dl2.position.set(5,3,6);TS.add(dl2);
      var sh=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.scale.set(1.7,3,1);sh.position.y=.01;TS.add(sh);TC=new THREE.PerspectiveCamera(30,390/240,.1,100)}
  function ktMesh(id){var m=kartMesh(id?0xe2361b:COLS[0],myAv(),1,skinOk(id));if(id&&PP.ktSkins.get(id).r==='m')m.g.scale.setScalar(.66);return m}
  PP.ktThumb=function(id){if(!window.THREE)return '';ktR();TC.position.set(-5.4,2.9,-5.6);TC.lookAt(0,.6,0);if(PV.m)PV.m.g.visible=false;
    var m=ktMesh(id);m.g.rotation.y=-.25;if(id&&PP.ktSkins.get(id).r==='m'){m.g.rotation.y=-.6;m.g.position.y=.45;PP.ktSkins.tick(1.3)}TS.add(m.g);TR.render(TS,TC);var u=TR.domElement.toDataURL('image/png');TS.remove(m.g);if(PV.m)PV.m.g.visible=true;return u};
  /* v27 : aperçu 3D qui tourne dans la boutique (même petit rendu que les vignettes) */
  var PV={id:null,m:null};
  PP.ktTurn=function(id,t){if(!window.THREE)return null;ktR();id=skinOk(id);if(PV.id!==id||!PV.m){if(PV.m)TS.remove(PV.m.g);PV.m=ktMesh(id);PV.id=id;TS.add(PV.m.g)}
    PV.m.g.rotation.y=t*.7;PV.m.wh.forEach(function(w){w.children[0].rotation.x-=.05});PP.ktSkins.tick(t);TC.position.set(-4.9,2.2,-4.9);TC.lookAt(0,.5,0);TR.render(TS,TC);return TR.domElement};
  function p2sk(id,sk){try{net.players.forEach(function(p){if(p.id===id)p.sk=sk})}catch(e){}}
  if(PP.ktSkins)PP.ktSkins.onChange(function(){var k=K.filter(function(q){return q.me})[0];if(!k||!scene)return;reskin(k,mySkin());if(!running)render()});
  function randAv(){var O=PP.perso&&PP.perso.OPT,a={};if(!O)return null;Object.keys(O).forEach(function(k){a[k]=O[k][Math.floor(Math.random()*O[k].length)]});a.back='aucun';return a}
  function myAv(){try{return PP.perso.get()}catch(e){return null}}
  /* ---------- pièges : cônes (Ville), virevoltants (Désert), glace (Neige), crabes (Plage), boue (Forêt), rochers (Volcan) ---------- */
  function buildHazards(M){S.hz=[];var kind=HZ[M.deco],RN=Math.random;
    function at(f,l){var k=((Math.floor(f*NS))%NS+NS)%NS,p=TRK.P[k],n=TRK.N[k];return {k:k,x:p.x+n.x*l,z:p.z+n.z*l,p:p,n:n,h:Math.atan2(TRK.T[k].x,TRK.T[k].z)}}
    if(kind==='cone'){var cg=new THREE.ConeGeometry(.38,1,12),cm2=mc(0xff7a1f),bg=new THREE.CylinderGeometry(.28,.31,.18,12),bm3=mc(0xf1ece2),base=new THREE.BoxGeometry(.8,.08,.8);
      [.07,.24,.42,.55,.7,.9].forEach(function(f,i){for(var q=0;q<3;q++){var a=at(f+q*.004,(i%2?1:-1)*(W/2-1.2-q*.2));var g=new THREE.Group(),c1=new THREE.Mesh(cg,cm2);c1.position.y=.55;g.add(c1);var b1=new THREE.Mesh(bg,bm3);b1.position.y=.62;g.add(b1);var b2=new THREE.Mesh(base,cm2);b2.position.y=.04;g.add(b2);g.position.set(a.x,0,a.z);g.traverse(function(o){if(o.isMesh)o.castShadow=true});scene.add(g);S.hz.push({t:'cone',m:g,x0:a.x,z0:a.z,x:a.x,z:a.z,y:0,vx:0,vy:0,vz:0,fly:0})}})}
    else if(kind==='herbe'){var hg=new THREE.IcosahedronGeometry(.85,1),hm=mc(0xb08a4a,true);[.15,.48,.8].forEach(function(f,i){var a=at(f,0),m=new THREE.Mesh(hg,hm);m.castShadow=true;scene.add(m);S.hz.push({t:'herbe',m:m,a:a,ph:i*2.1,cd:0})})}
    else if(kind==='glace'||kind==='boue'){var col=kind==='glace'?0xcfe8f5:0x5a3e26;[.1,.3,.52,.68,.88].forEach(function(f,i){var a=at(f,(i%3-1)*4),r=kind==='glace'?3.6:3,m=new THREE.Mesh(new THREE.CircleGeometry(r,14),new THREE.MeshLambertMaterial({color:col}));m.rotation.x=-Math.PI/2;m.position.set(a.x,.035,a.z);m.scale.set(1,1.5,1);m.rotation.z=a.h;m.receiveShadow=true;scene.add(m);S.hz.push({t:kind,m:m,x:a.x,z:a.z,r:r*1.15})})}
    else if(kind==='crabe'){var bdg=new THREE.SphereGeometry(.6,10,6),cmt=mc(0xe2361b),clg=new THREE.SphereGeometry(.28,8,6),eg=new THREE.SphereGeometry(.12,6,4),em=mc(0xf1ece2),lgg=new THREE.BoxGeometry(.08,.08,.5);
      [.2,.45,.6,.82].forEach(function(f,i){var a=at(f,0),g=new THREE.Group(),b=new THREE.Mesh(bdg,cmt);b.scale.set(1.3,.6,1);b.position.y=.5;g.add(b);[-1,1].forEach(function(s){var cl=new THREE.Mesh(clg,cmt);cl.position.set(s*.9,.6,-.4);g.add(cl);var e=new THREE.Mesh(eg,em);e.position.set(s*.22,.9,-.35);g.add(e);for(var l=0;l<3;l++){var lg=new THREE.Mesh(lgg,cmt);lg.position.set(s*(.5+l*.15),.25,.2-l*.3);lg.rotation.y=s*.9;g.add(lg)}});g.traverse(function(o){if(o.isMesh)o.castShadow=true});scene.add(g);S.hz.push({t:'crabe',m:g,a:a,ph:i*1.7,cd:0})})}
    else if(kind==='rocher'){var rg=D3.formePlante('rocher',0,0).clone();rg.computeBoundingBox();rg.center();var rb=rg.boundingBox,re=2.9/Math.max(rb.max.x-rb.min.x,rb.max.z-rb.min.z);rg.scale(re,re*1.35,re);var rm=new THREE.MeshStandardMaterial({vertexColors:true,color:M.deco==='volcan'?0x8a6a60:0xe0946c,roughness:1});[.18,.5,.76].forEach(function(f,i){var a=at(f,0),m=new THREE.Mesh(rg,rm);m.castShadow=true;scene.add(m);S.hz.push({t:'rocher',m:m,a:a,ph:i*9,cd:0})})}
    /* fumée de dérapage (petite réserve réutilisée) */
    S.smoke=[];var sg=new THREE.SphereGeometry(.35,6,4);for(var q=0;q<36;q++){var sm=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:M.deco==='desert'||M.deco==='plage'?0xd9c08a:M.deco==='foret'?0x8a6a4a:0xd8d4cc,transparent:true,opacity:0,depthWrite:false}));sm.visible=false;scene.add(sm);S.smoke.push({m:sm,t:0})}S.smI=0}
  function puff(x,y,z){var p=S.smoke[S.smI=(S.smI+1)%S.smoke.length];p.t=.7;p.m.position.set(x,y,z);p.m.visible=true;p.m.scale.setScalar(.6);p.m.material.opacity=.55}
  function hzLat(h,sp,amp){return Math.sin(S.t*sp+h.ph)*amp}
  function stepHazards(dt){if(!S.hz)return;S.hz.forEach(function(h){h.cd=Math.max(0,(h.cd||0)-dt);
      if(h.t==='cone'){if(h.fly>0){h.fly-=dt;h.vy-=22*dt;h.x+=h.vx*dt;h.z+=h.vz*dt;h.y=Math.max(0,h.y+h.vy*dt);h.m.rotation.x+=dt*9;if(h.fly<=0){h.x=h.x0;h.z=h.z0;h.y=0;h.m.rotation.set(0,0,0)}}h.m.position.set(h.x,h.y,h.z);
        if(h.fly<=0)K.forEach(function(k){if(k.remote||h.fly>0)return;if(Math.hypot(k.x-h.x,k.z-h.z)<1.3){h.fly=8;h.vx=-Math.sin(k.h)*Math.max(8,k.v)*.9;h.vz=-Math.cos(k.h)*Math.max(8,k.v)*.9;h.vy=7;k.v*=.85;if(k.me)sfx.play('hit')}});return}
      if(h.t==='glace'||h.t==='boue'){K.forEach(function(k){if(k.remote)return;if(Math.hypot(k.x-h.x,k.z-h.z)<h.r){if(h.t==='glace')k.ice=.6;else{k.mud=.25;if(k.v>12&&Math.random()<.3)puff(k.x,.3,k.z)}}});return}
      var a=h.a,l,y=0;if(h.t==='herbe'){l=hzLat(h,.55,W/2+5);y=.85+Math.abs(Math.sin(S.t*3+h.ph))*.8;h.m.rotation.z-=dt*Math.cos(S.t*.55+h.ph)*3}
      else if(h.t==='crabe'){l=hzLat(h,.7,W/2-1.5);y=0;h.m.rotation.y=a.h;h.m.children.forEach(function(c,i){if(i>0&&i<3)c.position.y=.6+Math.abs(Math.sin(S.t*8+i))*.15})}
      else{var span=W+18;l=((S.t*6+h.ph)%span+span)%span-span/2;y=1.2;h.m.rotation.x+=dt*4}
      h.x=a.p.x+a.n.x*l;h.z=a.p.z+a.n.z*l;h.m.position.set(h.x,y,h.z);
      K.forEach(function(k){if(k.remote||h.cd>0)return;if(Math.hypot(k.x-h.x,k.z-h.z)<(h.t==='rocher'?2.3:1.7)){h.cd=1.2;if(h.t==='herbe'){k.v*=.6;if(k.me)sfx.play('hit')}else spinOut(k)}})})}
  /* ---------- course ---------- */
  /* rend la mémoire de la course précédente (les formes partagées se protègent toutes seules) */
  function vide(sc){sc.traverse(function(o){if(o.isInstancedMesh)o.dispose();if(o.isSkinnedMesh||!o.geometry)return;o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){if(m.map)m.map.dispose();m.dispose()})});if(S&&S.sun&&S.sun.shadow.map)S.sun.shadow.map.dispose()}
  function setup(){if(!R){R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputColorSpace=THREE.SRGBColorSpace}
    if(scene)vide(scene);buildTrack();S={t:-3.2,over:false,fin:[]};buildScene();K=[];cams=[];
    if(mp.on()){var pl=net.players.slice(0,8);pl.forEach(function(p,i){var me=p.id===net.me.id;K.push(mkKart(i,p.name,COLS[i%8],me?myAv():(p.av||randAv()),me,!me,p.id,me?mySkin():(p.sk||'')))})}
    else{for(var i=0;i<6;i++){var hum=i<humans;K.push(mkKart(i,hum?(humans>1?'J'+(i+1):'Toi'):NAMES[i-humans],COLS[i],hum&&i===0?myAv():randAv(),hum,false,null,hum&&i===0?mySkin():''))}}
    K.forEach(function(k){if(k.me)cams.push({k:k,c:new THREE.PerspectiveCamera(68,16/9,.1,600)})});cams.forEach(function(c){placeCam(c,1)});
    VW=0;fitSize();ui();render()}
  /* v23 : rendu à la vraie taille affichée (avant : 960×540 étiré → image floue en grand écran) */
  var VW=960,VH=540;
  function fitSize(){var w=Math.round(cv.clientWidth||960),h=Math.round(w*9/16);w=Math.max(320,Math.min(2560,w));h=Math.max(180,Math.min(1440,h));if(w===VW&&h===VH)return;VW=w;VH=h;R.setPixelRatio(Math.min(2,window.devicePixelRatio||1)*(w>1700?.85:1));R.setSize(w,h,false)}
  function ctl(k){if(k.remote)return null;var n=K.filter(function(q){return q.me}).indexOf(k),T=TOUCH,c={};
    if(humans>1&&!mp.on()){if(n===0)c={L:KEYS.KeyA,R:KEYS.KeyD,U:KEYS.KeyW,D:KEYS.KeyS,X:KEYS.ShiftLeft||KEYS.Space,I:KEYS.KeyE};else c={L:KEYS.ArrowLeft,R:KEYS.ArrowRight,U:KEYS.ArrowUp,D:KEYS.ArrowDown,X:KEYS.ShiftRight||KEYS.Numpad0,I:KEYS.Enter||KEYS.NumpadEnter||KEYS.ControlRight}}
    else c={L:KEYS.KeyA||KEYS.ArrowLeft||T.L,R:KEYS.KeyD||KEYS.ArrowRight||T.R,U:KEYS.KeyW||KEYS.ArrowUp||T.U,D:KEYS.KeyS||KEYS.ArrowDown||T.D,X:KEYS.ShiftLeft||KEYS.ShiftRight||KEYS.Space||T.X,I:KEYS.KeyE||KEYS.Enter||T.I};return c}
  function aiCtl(k){var look=(k.si+18)%NS,p=TRK.P[look],n=TRK.N[look],tx=p.x+n.x*k.ai.lane,tz=p.z+n.z*k.ai.lane,want=Math.atan2(-(tx-k.x),-(tz-k.z)),d=want-k.h;d=Math.atan2(Math.sin(d),Math.cos(d));
    if(Math.random()<.004)k.ai.lane=(Math.random()-.5)*9;var c={L:d>.04,R:d<-.04,U:true,D:false,X:Math.abs(d)>.35&&k.v>18,I:false};k.ai.itemT-=1/60;if(k.item&&k.ai.itemT<=0){c.I=true;k.ai.itemT=1+Math.random()*3}return c}
  function useItem(k){var it=k.item;if(!it||k.roll>0)return;k.item=null;
    if(it==='turbo'){k.boost=1.3;if(k.me)sfx.play('go')}
    else if(it==='turbo3'||it==='turbo2'){k.boost=1.2;k.item=it==='turbo3'?'turbo2':'turbo';if(k.me)sfx.play('go')}
    else if(it==='bouclier'){k.shield=8;if(k.me)sfx.play('pickup')}
    else if(it==='huile'){var b=back(k,3);dropSlick(b.x,b.z,true)}
    else if(it==='boule'){var f=fwd(k,2.5);var m=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),new THREE.MeshStandardMaterial({color:0xe2361b,roughness:.3}));m.position.set(f.x,.6,f.z);scene.add(m);var tg=null,bp=-1e9;K.forEach(function(q){if(q!==k&&q.prog>k.prog&&(tg===null||q.prog<bp)){tg=q;bp=q.prog}});S.balls.push({m:m,x:f.x,z:f.z,si:k.si,tg:tg,t:6,by:k});if(mp.on()&&k.me)net.relay({g:'kart',ev:'ball',x:f.x,z:f.z,si:k.si,tg:tg?tg.pid:null})}
    if(k.me)ui()}
  function dropSlick(x,z,send){var m=new THREE.Mesh(new THREE.CircleGeometry(1.5,20),new THREE.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.85}));m.rotation.x=-Math.PI/2;m.position.set(x,.05,z);scene.add(m);S.slicks.push({m:m,x:x,z:z,t:20});if(send&&mp.on())net.relay({g:'kart',ev:'slick',x:x,z:z})}
  function fwd(k,d){return {x:k.x-Math.sin(k.h)*d,z:k.z-Math.cos(k.h)*d}}
  function back(k,d){return {x:k.x+Math.sin(k.h)*d,z:k.z+Math.cos(k.h)*d}}
  /* pouvoirs d'admin (pouvoirs.js) */
  function pv(k){return !!PP.pouv&&PP.pouv.on('kart',k)}
  function spinOut(k){if(k.me&&pv('god'))return;if(k.shield>0){k.shield=0;if(k.me)sfx.play('hit');return}k.spin=1.1;k.v*=.25;k.drift=0;if(k.me){sfx.play('lose')}}
  function stepKart(k,dt){var c=k.remote?null:(k.me?ctl(k):aiCtl(k));if(k.remote)return;if(S.t<0||k.done)c={L:0,R:0,U:S.t>-1&&c&&c.U,D:0,X:0,I:0};if(k.done&&!k.me)c=aiCtl(k);if(k.done&&k.me)c=aiCtl(k);
    var steer=(c.L?1:0)-(c.R?1:0),off=Math.abs(k.lat)>W/2+.6,maxV=(off?15:31)*(k.me?1:k.ai.skill*(1+Math.max(0,(meProg()-k.prog)/NS)*.25));
    k.shield=Math.max(0,(k.shield||0)-dt);k.mud=Math.max(0,(k.mud||0)-dt);k.ice=Math.max(0,(k.ice||0)-dt);k.padT=Math.max(0,(k.padT||0)-dt);if(k.mud>0)maxV*=.55;
    if(k.me&&!k.done){if(S.t>=0&&pv('turbo'))k.boost=Math.max(k.boost,.2);if(!k.item&&k.roll<=0&&pv('objet')){k.item='turbo3';ui()}}
    if(k.boost>0){maxV=44;k.boost-=dt}
    if(k.spin>0){k.spin-=dt;k.v*=Math.pow(.3,dt);k.mesh.body.rotation.y+=dt*14;steer=0;c={}}else k.mesh.body.rotation.y*=.8;
    if(S.t>=0||k.boost>0){if(c.U)k.v+=(k.v<maxV?24:-8)*dt;else if(c.D)k.v-=34*dt;else k.v-=7*dt;if(k.v>maxV)k.v-=(k.v-maxV)*Math.min(1,dt*3)}k.v=Math.max(-8,k.v);
    /* dérapage : on maintient Maj (ou Espace) en tournant, plus c'est long plus le turbo est fort */
    if(c.X&&!k.drift&&Math.abs(steer)>0&&k.v>14&&k.hop<=0){k.drift=steer;k.driftT=0;k.hop=.25}
    if(k.drift){k.driftT+=dt;if(!c.X||k.v<10){if(k.driftT>.7){k.boost=Math.max(k.boost,k.driftT>1.5?1.2:.6);if(k.me)sfx.play('pickup')}k.drift=0}}
    k.hop=Math.max(0,k.hop-dt);var tr=k.drift?(k.drift*1.05+steer*.55):steer*1.6;if(k.ice>0)tr*=.4;k.steerV=steer;var rate=tr*Math.min(1,Math.abs(k.v)/9)*(k.v<0?-1:1);k.h+=rate*dt;
    var slip=k.drift?k.drift*.35:0,vx=-Math.sin(k.h+slip)*k.v,vz=-Math.cos(k.h+slip)*k.v;k.x+=vx*dt;k.z+=vz*dt;
    locate(k);var lim=W/2+3.9;k.wallT=Math.max(0,(k.wallT||0)-dt);if(Math.abs(k.lat)>lim){var n=TRK.N[k.si],sg=Math.sign(k.lat),e=k.lat-sg*lim;k.x-=n.x*e;k.z-=n.z*e;k.lat=sg*lim;
      /* v27 : on glisse le long du mur (on perd seulement la part de vitesse qui va dans le mur) au lieu d'être collé à chaque image */
      var hx=-Math.sin(k.h),hz=-Math.cos(k.h),into=(hx*n.x+hz*n.z)*sg;if(into>0){k.v*=1-Math.min(.5,into*.6);var t2=TRK.T[k.si],al=Math.atan2(-t2.x*(k.v<0?-1:1),-t2.z*(k.v<0?-1:1)),dh=Math.atan2(Math.sin(al-k.h),Math.cos(al-k.h));if(Math.abs(dh)<1.4)k.h+=dh*Math.min(1,dt*8)}
      if(k.wallT<=0){k.wallT=.35;if(k.me)sfx.play('hit')}if(k.drift&&into>.3)k.drift=0}
    if(c.I)useItem(k);
    if(k.me){var fd=-Math.sin(k.h)*TRK.T[k.si].x-Math.cos(k.h)*TRK.T[k.si].z;k.wrong=fd<-.35&&Math.abs(k.v)>2?(k.wrong||0)+dt:0}
    if(k.roll>0){k.roll-=dt;if(k.roll<=0){var r=Math.random(),ahead=K.filter(function(q){return q.prog>k.prog}).length;k.item=ahead>2?(r<.32?'turbo':r<.5?'turbo3':r<.78?'boule':r<.9?'bouclier':'huile'):ahead>0?(r<.3?'turbo':r<.55?'boule':r<.75?'huile':'bouclier'):(r<.45?'huile':r<.75?'bouclier':'turbo');if(k.me){sfx.play('win');ui()}}}
    if(k.me&&!k.done&&k.lap>=LAPS){k.done=S.t;S.fin.push(k);sfx.play('win');if(mp.on())net.relay({g:'kart',ev:'done',t:k.done});finishCheck()}
    if(!k.me&&!k.remote&&!k.done&&k.lap>=LAPS){k.done=S.t;S.fin.push(k);finishCheck()}}
  function meProg(){var m=K.filter(function(q){return q.me});return m.length?Math.max.apply(null,m.map(function(q){return q.prog})):0}
  function onLap(k){if(k.lap<=0){k.ls=Math.max(0,S.t);k.laps=[];return}var lt=S.t-(k.ls||0);k.ls=S.t;(k.laps=k.laps||[]).push(lt);if(k.lap<LAPS)pop((k.lap===LAPS-1?'DERNIER TOUR':'TOUR '+(k.lap+1))+' · '+lt.toFixed(1)+' s')}
  function pop(t){var st=cv.parentNode,e=document.createElement('div');e.className='ag-pop';e.textContent=t;st.appendChild(e);setTimeout(function(){e.remove()},1300)}
  function finishCheck(){var mine=K.filter(function(q){return q.me});if(mine.every(function(q){return q.done})&&!S.over){S.over=true;setTimeout(results,2200)}}
  function results(){running=false;cancelAnimationFrame(raf);var rk=rank(),me=K.filter(function(q){return q.me})[0];var pos=rk.indexOf(me)+1;
    if(!mp.on()&&humans===1&&me.done){var bk='kt-best-'+mapId,b=PP.store(bk);if(PP.score)PP.score(bk,me.done);if(!b||me.done<b){PP.store(bk,me.done)}if(pos===1)PP.stat&&PP.stat('kart','win')}
    $('kt-title').textContent=pos===1?'Victoire !':pos+'e place';var t0=rk[0]&&rk[0].done,bl=me.laps&&me.laps.length?Math.min.apply(null,me.laps):0;$('kt-msg').innerHTML=rk.map(function(q,i){var t=(i+1)+'. '+PP.esc(q.name)+(q.done?' · '+(i&&t0?'+'+(q.done-t0).toFixed(1)+' s':PP.fmtTime(q.done)):' · en course');return q===me?'<b>'+t+'</b>':t}).join('<br>')+(bl?'<br>Ton meilleur tour : <b>'+bl.toFixed(1)+' s</b>':'');$('kt-start').hidden=mp.on()&&!net.isHost;$('kt-start').textContent='Rejouer';$('kt-ov').hidden=false;sfx.play(pos===1?'win':'lose');
    if(mp.on()&&PP.regarde)PP.regarde('kart',function(){return K.filter(function(q){return q.remote&&!q.done}).map(function(q){return q.pid})})}
  function rank(){return K.slice().sort(function(a,b){if(a.done&&b.done)return a.done-b.done;if(a.done)return -1;if(b.done)return 1;return b.prog-a.prog})}
  function step(dt){S.t+=dt;var prevT=S.t-dt;if(prevT<0&&Math.floor(prevT)!==Math.floor(S.t)&&S.t<1){sfx.play(S.t>=0?'go':'count');if(S.t>=0)pop('GO !');else pop(String(-Math.floor(S.t)))}
    K.forEach(function(k){stepKart(k,dt)});
    /* chocs entre karts */
    for(var i=0;i<K.length;i++)for(var j=i+1;j<K.length;j++){var a=K[i],b=K[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<2.3&&d>0){var push=(2.3-d)/2,nx=dx/d,nz=dz/d;if(!a.remote){a.x-=nx*push;a.z-=nz*push}if(!b.remote){b.x+=nx*push;b.z+=nz*push}}}
    /* plaques d'accélération et pièges du circuit */
    K.forEach(function(k){if(k.remote)return;S.pads.forEach(function(pd){if(Math.hypot(k.x-pd.x,k.z-pd.z)<2.6){k.boost=Math.max(k.boost,.9);if(k.me&&k.padT<=0){sfx.play('go');k.padT=1}}})});
    stepHazards(dt);
    /* caisses, flaques, boules */
    S.boxes.forEach(function(bx){if(bx.t>0){bx.t-=dt;bx.m.visible=bx.t<=0;return}bx.m.rotation.y+=dt*1.5;bx.m.position.y=1.1+Math.sin(S.t*3+bx.m.position.x)*.15;K.forEach(function(k){if(k.remote||bx.t>0)return;if(Math.hypot(k.x-bx.m.position.x,k.z-bx.m.position.z)<2){bx.t=3;bx.m.visible=false;if(!k.item&&k.roll<=0){k.roll=1;if(k.me)sfx.play('tick')}}})});
    S.slicks.forEach(function(s){s.t-=dt;K.forEach(function(k){if(k.remote||k.spin>0)return;if(Math.hypot(k.x-s.x,k.z-s.z)<1.8){spinOut(k);s.t=0}});if(s.t<=0)scene.remove(s.m)});S.slicks=S.slicks.filter(function(s){return s.t>0});
    S.balls.forEach(function(b){b.t-=dt;var tgt=b.tg;var look=(b.si+10)%NS,p=TRK.P[look],tx=p.x,tz=p.z;if(tgt&&((tgt.prog-(b.si))%NS+NS)%NS<60){tx=tgt.x;tz=tgt.z}var dx=tx-b.x,dz=tz-b.z,d=Math.hypot(dx,dz)||1;b.x+=dx/d*52*dt;b.z+=dz/d*52*dt;
      var best=1e9,bi=b.si;for(var o=-5;o<=30;o++){var ii=(b.si+o+NS)%NS,q=TRK.P[ii],dd=(q.x-b.x)*(q.x-b.x)+(q.z-b.z)*(q.z-b.z);if(dd<best){best=dd;bi=ii}}b.si=bi;b.m.position.set(b.x,.6,b.z);
      K.forEach(function(k){if(k===b.by||b.t<=0)return;if(Math.hypot(k.x-b.x,k.z-b.z)<1.8){if(!k.remote)spinOut(k);b.t=0}});if(b.t<=0)scene.remove(b.m)});S.balls=S.balls.filter(function(b){return b.t>0});
    /* envoi en salon */
    if(mp.on()){S.sendT=(S.sendT||0)-dt;if(S.sendT<=0){S.sendT=.066;var m=K.filter(function(q){return q.me})[0];if(m)net.relay({g:'kart',x:+m.x.toFixed(2),z:+m.z.toFixed(2),h:+m.h.toFixed(3),v:+m.v.toFixed(1),lap:m.lap,si:m.si,sp:m.spin>0?1:0,dr:m.drift,b:m.boost>0?1:0,sk:m.skin||''})}}
    K.forEach(function(k){if(k.remote&&k.tx!=null){k.x+=(k.tx-k.x)*Math.min(1,dt*12);k.z+=(k.tz-k.z)*Math.min(1,dt*12);var dh=k.th-k.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));k.h+=dh*Math.min(1,dt*12);k.prog=k.lap*NS+k.si}});
    hud()}
  /* ---------- caméra : 3 vues (touche C), et la souris (ou le doigt) la fait tourner autour du kart ----------
     glisser = tourner/monter, molette = zoom, double-clic ou R = recentrer ; lâchée, elle revient doucement derrière */
  var VIEWS=[{n:'Normale',d:8.2,y:3.7},{n:'Proche',d:5.4,y:2.4},{n:'Haute',d:12,y:7.5}],CAM={view:Math.min(2,PP.store('kt-view')||0),yaw:0,pit:0,zoom:1,drag:null,idle:0};
  function placeCam(c,snap){var k=c.k,V=VIEWS[CAM.view],free=c===cams[0],yaw=free?CAM.yaw:0,pit=free?CAM.pit:0,zm=free?CAM.zoom:1;
    var dist=(V.d+Math.max(0,k.v-25)*.06)*zm,ang=k.h+yaw,hy=V.y*zm+pit*dist*.9;
    var px=k.x+Math.sin(ang)*dist*Math.cos(pit*.6),pz=k.z+Math.cos(ang)*dist*Math.cos(pit*.6),py=Math.max(1.2,hy),tgt=fwd(k,6*Math.cos(yaw));
    if(snap){c.c.position.set(px,py,pz)}else{var f=1-Math.pow(1-(CAM.drag&&free?.35:.14),Math.max(.2,FDT*60));c.c.position.x+=(px-c.c.position.x)*f;c.c.position.z+=(pz-c.c.position.z)*f;c.c.position.y+=(py-c.c.position.y)*(f*.8)}
    var bl=Math.min(1,Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)))/1.2);c.c.lookAt(tgt.x+(k.x-tgt.x)*bl,1.2,tgt.z+(k.z-tgt.z)*bl);var fv=68+(k.boost>0?10:0)+Math.max(0,k.v-25)*.25;c.c.fov+=(fv-c.c.fov)*Math.min(1,FDT*6);c.c.updateProjectionMatrix()}
  function camTick(dt){if(CAM.drag)return;CAM.idle+=dt;if(CAM.idle>1.2){var r=Math.min(1,dt*2.2);CAM.yaw=Math.atan2(Math.sin(CAM.yaw),Math.cos(CAM.yaw))*(1-r);CAM.pit*=1-r}}
  function camView(){CAM.view=(CAM.view+1)%VIEWS.length;PP.store('kt-view',CAM.view);CAM.yaw=CAM.pit=0;CAM.zoom=1;pop('VUE '+VIEWS[CAM.view].n.toUpperCase())}
  cv.addEventListener('pointerdown',function(e){if(PP.cur()!=='kart')return;CAM.drag={x:e.clientX,y:e.clientY,id:e.pointerId};CAM.idle=0;cv.classList.add('drag');try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',function(e){var d=CAM.drag;if(!d||d.id!==e.pointerId)return;var dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;var s=(PP.settings&&PP.settings.sens?PP.settings.sens/100:1)*.008;CAM.yaw-=dx*s;CAM.pit=Math.max(-.35,Math.min(.9,CAM.pit+dy*s*.8));CAM.idle=0});
  ['pointerup','pointercancel'].forEach(function(ev){cv.addEventListener(ev,function(e){if(CAM.drag&&CAM.drag.id===e.pointerId){CAM.drag=null;cv.classList.remove('drag')}})});
  cv.addEventListener('wheel',function(e){if(PP.cur()!=='kart')return;e.preventDefault();CAM.zoom=Math.max(.6,Math.min(1.8,CAM.zoom*(e.deltaY>0?1.08:1/1.08)))},{passive:false});
  cv.addEventListener('dblclick',function(){CAM.yaw=CAM.pit=0;CAM.zoom=1});
  window.addEventListener('resize',function(){if(R&&PP.cur()==='kart'){fitSize();if(!running)render()}});
  function syncMeshes(){K.forEach(function(k){var g=k.mesh.g;g.position.set(k.x,k.hop>0?Math.sin(k.hop/.25*Math.PI)*.35:0,k.z);g.rotation.y=k.h+(k.drift?k.drift*.45:0);
      var sv=(k.steerV||0)*.35+(k.drift?-k.drift*.2:0);k.mesh.wh.forEach(function(w,i){w.children[0].rotation.x-=k.v*FDT*2.4;if(i<2)w.rotation.y+=(sv-w.rotation.y)*Math.min(1,FDT*12)});
      k.mesh.fl.visible=k.boost>0;if(k.boost>0)k.mesh.fl.children.forEach(function(f,i){f.scale.z=(i%2?.6:1)*(.8+Math.random()*.6)});k.mesh.shd.visible=k.shield>0&&!(k.shield<1.5&&Math.floor(S.t*8)%2);if(k.mesh.shd.visible)k.mesh.shd.rotation.z+=FDT*2;
      if(S.smoke&&((k.drift&&k.v>10)||(Math.abs(k.lat)>W/2+.6&&k.v>12))&&Math.random()<FDT*25){var bb=back(k,1.4);puff(bb.x+(Math.random()-.5),.3,bb.z+(Math.random()-.5))}
      if(k.mesh.trail&&Math.abs(k.v)>2)trailEmit(k);
      k.mesh.sp.visible=!!k.drift&&k.driftT>.7;if(k.mesh.sp.visible)k.mesh.sp.children.forEach(function(s){s.material.color.setHex(k.driftT>1.5?0xff8a1e:0x6fc8ff);s.scale.setScalar(.7+Math.random()*.6)});
      if(k.mesh.drv){var P=k.mesh.drv.userData.parts;P.torso.rotation.z=(k.drift?k.drift*.15:0);P.head.rotation.y=k.drift?k.drift*.2:0}});}
  /* v26 : traînée de lumière de la voiture mythique (rose → violet → orange, comme sa carrosserie) */
  var TRC=[[1,.08,.5],[.42,.08,.9],[1,.38,0]];function trailCol(t){t=((t%1)+1)%1*3;var i=Math.floor(t),f=t-i,a=TRC[i],b=TRC[(i+1)%3];return new THREE.Color(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f)}
  function trailEmit(k){if(!S||!scene)return;if(!S.trail){S.trail=[];S.trI=0;var g=new THREE.SphereGeometry(.26,8,6);for(var q=0;q<220;q++){var m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,toneMapped:false}));m.visible=false;scene.add(m);S.trail.push({m:m,t:0})}}
    var now=performance.now()/1000;[-1,1].forEach(function(sd){var p=S.trail[S.trI=(S.trI+1)%S.trail.length],b=back(k,2.5),c=Math.cos(k.h),sn=Math.sin(k.h);p.t=.9;p.m.visible=true;p.m.position.set(b.x+c*sd*.75,.55,b.z-sn*sd*.75);p.m.material.color.copy(trailCol(now*.45+sd*.15));p.m.material.opacity=.7;p.m.scale.setScalar(1)})}
  function trailTick(){if(!S||!S.trail)return;S.trail.forEach(function(p){if(p.t<=0)return;p.t-=FDT;var f=Math.max(0,p.t/.9);p.m.material.opacity=f*.7;p.m.scale.setScalar(.35+f*.75);if(p.t<=0)p.m.visible=false})}
  function render(){if(!R)return;fitSize();if(PP.ktSkins)PP.ktSkins.tick(performance.now()/1000);syncMeshes();trailTick();if(S&&S.smoke)S.smoke.forEach(function(p){if(p.t<=0)return;p.t-=FDT;p.m.scale.setScalar(.6+(.7-p.t)*2.4);p.m.position.y+=FDT*.8;p.m.material.opacity=Math.max(0,p.t*.8);if(p.t<=0)p.m.visible=false});if(S&&S.deco)S.deco.tick(FDT);cams.forEach(function(c){placeCam(c)});
    /* l'ombre suit le premier joueur */
    if(S&&S.sun&&cams[0]){var k0=cams[0].k;S.sun.position.set(k0.x+40,70,k0.z+30);S.sun.target.position.set(k0.x,0,k0.z);S.sun.target.updateMatrixWorld()}
    R.setScissorTest(cams.length>1);var hh=VH/2;
    if(cams.length>1){cams.forEach(function(c,i){c.c.aspect=VW/hh;c.c.updateProjectionMatrix();R.setViewport(0,i?0:hh,VW,hh);R.setScissor(0,i?0:hh,VW,hh);R.render(scene,c.c)})}
    else if(cams[0]){cams[0].c.aspect=VW/VH;cams[0].c.updateProjectionMatrix();R.setViewport(0,0,VW,VH);R.render(scene,cams[0].c)}drawMini()}
  var FDT=1/60;function loop(t){var dt=last?Math.min(.05,(t-last)/1000):0;last=t;FDT=dt||1/60;if(!running)return;if(PP.cur()!=='kart'){running=false;return}step(dt);camTick(dt);render();raf=requestAnimationFrame(loop)}
  /* ---------- interface ---------- */
  /* v24 : interface refaite au style du site (cartes crème à bord noir) : objet avec son icône, position, tour, mauvais sens */
  var ICO={turbo:'<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#f3c623" stroke="#141210" stroke-width="2" stroke-linejoin="round"/></svg>',
    huile:'<svg viewBox="0 0 24 24"><path d="M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill="#141210"/></svg>',
    boule:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#e2361b" stroke="#141210" stroke-width="2"/><circle cx="9" cy="9" r="2" fill="#f1ece2"/></svg>',
    bouclier:'<svg viewBox="0 0 24 24"><path d="M12 2 20 5v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#f3c623" stroke="#141210" stroke-width="2" stroke-linejoin="round"/></svg>'};
  ICO.turbo3=ICO.turbo2=ICO.turbo;
  function kcss(){if(document.getElementById('kt-css'))return;var st=document.createElement('style');st.id='kt-css';st.textContent=
    '.kt-items{left:12px;top:12px;gap:8px}.kt-it{display:flex;align-items:center;gap:10px;background:#f1ece2;color:#141210;border:2px solid #141210;box-shadow:3px 3px 0 #141210;padding:5px 12px 5px 5px;font:600 12px "IBM Plex Mono",monospace}'+
    '.kt-it b{color:#141210}.kt-it .ic{width:40px;height:40px;border:2px solid #141210;background:#fff;display:grid;place-items:center;font:400 24px Anton,Impact,sans-serif}.kt-it .ic svg{width:28px;height:28px}.kt-it small{display:block;font-weight:400;color:#6a645a}'+
    '.kt-it.roll .ic{animation:ktroll .3s steps(2) infinite}@keyframes ktroll{50%{background:#f3c623}}.kt-it.p2{margin-top:auto}'+
    '.kt-posb{position:absolute;left:12px;bottom:12px;display:flex;gap:8px}.kt-posb span{background:#141210;color:#f1ece2;border:2px solid #141210;padding:2px 12px;font:400 40px/1.1 Anton,Impact,sans-serif}.kt-posb small{font-size:18px;color:#f3c623;margin-left:2px}'+
    '.kt-lapb{position:absolute;right:12px;bottom:12px;background:#f1ece2;color:#141210;border:2px solid #141210;box-shadow:3px 3px 0 #141210;font:600 13px "IBM Plex Mono",monospace;padding:6px 10px}'+
    '.kt-car{display:flex;align-items:stretch;gap:8px;margin:10px auto 12px;max-width:960px}.kt-trk{flex:1;display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:thin;padding:4px 4px 10px}'+
    '.kt-arr{flex:none;width:40px;border:2px solid #141210;background:#f1ece2;font:400 30px/1 Anton,Impact,sans-serif;cursor:pointer;color:#141210;box-shadow:3px 3px 0 #141210}.kt-arr:hover{background:#f3c623}'+
    '.kt-mp{position:relative;flex:none;width:190px;scroll-snap-align:center;border:2px solid #141210;background:#f8f4ea;padding:0 0 8px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:2px;box-shadow:3px 3px 0 #141210;color:#141210}'+
    '.kt-mp canvas{width:100%;aspect-ratio:5/3;display:block;border-bottom:2px solid #141210;margin-bottom:4px}.kt-mp b{font:400 18px Anton,Impact,sans-serif;padding:0 10px;letter-spacing:.02em}.kt-mp span{font:500 11px "IBM Plex Mono",monospace;color:#6a645a;padding:0 10px}'+
    '.kt-mp.on{background:#141210;color:#f1ece2;outline:3px solid #f3c623;outline-offset:-1px}.kt-mp.on span{color:#f3c623}.kt-mp i{position:absolute;top:6px;right:6px;background:#e2361b;color:#fff;font:700 10px "IBM Plex Mono",monospace;font-style:normal;padding:2px 6px;border:2px solid #141210}'+
    '.kt-warn{position:absolute;left:50%;top:24%;transform:translateX(-50%);background:#e2361b;color:#fff;border:3px solid #141210;font:400 34px Anton,Impact,sans-serif;padding:4px 18px;letter-spacing:.02em}';document.head.appendChild(st)}
  function ui(){kcss();var st=cv.parentNode,u=st.querySelector('.kt-ui');if(!u){u=document.createElement('div');u.className='kt-ui';u.innerHTML='<canvas class="kt-mini" width="170" height="170"></canvas><div class="kt-items"></div><div class="kt-posb"></div><div class="kt-lapb"></div><div class="kt-warn" hidden>MAUVAIS SENS</div>';st.appendChild(u)}
    var mine=K.filter(function(q){return q.me}),h=mine.map(function(k,i){var it=k.item,ic=it?ICO[it]:(k.roll>0?'?':'–'),nm=it?ITN[it]:(k.roll>0?'Caisse…':'Pas d\'objet');return '<span class="kt-it'+(k.roll>0?' roll':'')+(mine.length>1?' p'+(i+1):'')+'"><span class="ic">'+ic+'</span><span>'+(mine.length>1?'<small>'+PP.esc(k.name)+'</small>':'')+'<b>'+nm+'</b>'+(k.shield>0?'<small>Bouclier actif</small>':'')+'</span></span>'}).join('');
    var box=u.querySelector('.kt-items');if(box._h!==h){box._h=h;box.innerHTML=h}}
  function drawMini(){var c=cv.parentNode.querySelector('.kt-mini');if(!c||!TRK)return;var g=c.getContext('2d');if(!TRK.mm){var mn=[1e9,1e9],mx=[-1e9,-1e9];TRK.P.forEach(function(p){mn[0]=Math.min(mn[0],p.x);mn[1]=Math.min(mn[1],p.z);mx[0]=Math.max(mx[0],p.x);mx[1]=Math.max(mx[1],p.z)});var s=150/Math.max(mx[0]-mn[0],mx[1]-mn[1]);TRK.mm={mn:mn,s:s}}
    var M=TRK.mm,X=function(x){return 10+(x-M.mn[0])*M.s},Z=function(z){return 10+(z-M.mn[1])*M.s};g.clearRect(0,0,170,170);g.lineJoin='round';g.strokeStyle='rgba(20,18,16,.75)';g.lineWidth=9;g.beginPath();TRK.P.forEach(function(p,i){if(i%4)return;i?g.lineTo(X(p.x),Z(p.z)):g.moveTo(X(p.x),Z(p.z))});g.closePath();g.stroke();g.strokeStyle='#f1ece2';g.lineWidth=3;g.stroke();
    K.forEach(function(k){g.fillStyle='#'+('00000'+k.col.toString(16)).slice(-6);g.strokeStyle=k.me?'#fff':'#141210';g.lineWidth=k.me?3:1.5;g.beginPath();g.arc(X(k.x),Z(k.z),k.me?6:4.5,0,7);g.fill();g.stroke()})}
  function hud(){var mine=K.filter(function(q){return q.me})[0];if(!mine)return;var rk=rank(),u=cv.parentNode.querySelector('.kt-ui');
    if(u){var pb=K.filter(function(q){return q.me}).map(function(k){var n=rk.indexOf(k)+1;return '<span>'+n+'<small>'+(n===1?'er':'e')+' / '+K.length+'</small></span>'}).join(''),pe=u.querySelector('.kt-posb');if(pe._h!==pb){pe._h=pb;pe.innerHTML=pb}
      var lb='Tour <b>'+Math.max(1,Math.min(LAPS,mine.lap+1))+'/'+LAPS+'</b> · '+Math.round(Math.abs(mine.v)*3.6)+' km/h',le=u.querySelector('.kt-lapb');if(le._h!==lb){le._h=lb;le.innerHTML=lb}
      var wr=u.querySelector('.kt-warn'),ww=!(mine.wrong>1.2);if(wr.hidden!==ww)wr.hidden=ww}$('kt-pos').textContent=(rk.indexOf(mine)+1)+'/'+K.length;$('kt-lap').textContent=Math.max(1,Math.min(LAPS,mine.lap+1))+'/'+LAPS;$('kt-time').textContent=PP.fmtTime(Math.max(0,S.t));
    var b=PP.store('kt-best-'+mapId);$('kt-best').textContent=b?PP.fmtTime(b):'—';ui()}
  /* ---------- menus ---------- */
  function menus(){var mo=$('kt-modes');mo.innerHTML='<button type="button" class="mode'+(humans===1?' on':'')+'" data-n="1"><b>Solo</b><span>Toi contre 5 karts</span></button><button type="button" class="mode'+(humans===2?' on':'')+'" data-n="2"><b>2 joueurs</b><span>Écran partagé, contre 4 karts</span></button>';
    /* v27 : sélecteur de circuits qu'on fait défiler (flèches, molette, glisser au doigt), avec un aperçu du tracé */
    kcss();var mm=$('kt-maps');if(!mm){mm=document.createElement('div');mm.id='kt-maps';mm.className='kt-car';mm.innerHTML='<button type="button" class="kt-arr" data-sc="-1" aria-label="Circuits précédents">‹</button><div class="kt-trk"></div><button type="button" class="kt-arr" data-sc="1" aria-label="Circuits suivants">›</button>';mo.parentNode.insertBefore(mm,mo.nextSibling);
      mm.querySelector('.kt-trk').addEventListener('wheel',function(e){if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){this.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})}
    var trk=mm.querySelector('.kt-trk'),HZN={cone:'cônes',herbe:'virevoltants',glace:'glace',crabe:'crabes',boue:'boue',rocher:'rochers'};
    trk.innerHTML=MAPIDS.map(function(id,i){var b=PP.store('kt-best-'+id);return '<button type="button" class="kt-mp'+(id===mapId?' on':'')+'" data-map="'+id+'"><canvas width="200" height="120"></canvas><b>'+MAPS[id].n+'</b><span>'+HZN[HZ[id]]+' · '+(b?'record '+PP.fmtTime(b):'3 tours')+'</span>'+(i>=6?'<i>nouveau</i>':'')+'</button>'}).join('');
    trk.querySelectorAll('canvas').forEach(function(c){prevMap(c,c.parentNode.dataset.map)});var on=trk.querySelector('.on');if(on)trk.scrollLeft=on.offsetLeft-trk.clientWidth/2+on.offsetWidth/2;mm.hidden=mp.on()&&!net.isHost}
  function hex(c){return '#'+('00000'+c.toString(16)).slice(-6)}
  function prevMap(cv2,id){var M=MAPS[id],g=cv2.getContext('2d'),w=cv2.width,h=cv2.height,gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,hex(M.sky));gr.addColorStop(1,hex(M.grass));g.fillStyle=gr;g.fillRect(0,0,w,h);
    var P=window.THREE?trackPts(id).filter(function(p,i){return i%6===0}).map(function(p){return [p.x,p.z]}):M.pts,mn=[1e9,1e9],mx=[-1e9,-1e9];P.forEach(function(p){mn[0]=Math.min(mn[0],p[0]);mn[1]=Math.min(mn[1],p[1]);mx[0]=Math.max(mx[0],p[0]);mx[1]=Math.max(mx[1],p[1])});
    var sc=Math.min((w-24)/(mx[0]-mn[0]),(h-20)/(mx[1]-mn[1])),ox=(w-(mx[0]-mn[0])*sc)/2,oy=(h-(mx[1]-mn[1])*sc)/2,X=function(p){return [ox+(p[0]-mn[0])*sc,oy+(p[1]-mn[1])*sc]};
    g.lineJoin='round';g.beginPath();P.forEach(function(p,i){var q=X(p);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.strokeStyle='#141210';g.lineWidth=9;g.stroke();g.strokeStyle=M.road||'#3e3d44';g.lineWidth=6;g.stroke();g.setLineDash([4,4]);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.2;g.stroke();g.setLineDash([]);
    var s0=X(P[0]);g.fillStyle='#fff';g.strokeStyle='#141210';g.lineWidth=2;g.fillRect(s0[0]-4,s0[1]-4,8,8);g.strokeRect(s0[0]-4,s0[1]-4,8,8)}
  document.addEventListener('click',function(e){var a=e.target.closest('#kt-maps [data-sc]');if(a){var t=$('kt-maps').querySelector('.kt-trk');t.scrollBy({left:+a.dataset.sc*t.clientWidth*.8,behavior:'smooth'});return}var b=e.target.closest('#kt-modes [data-n],#kt-maps [data-map]');if(!b)return;if(b.dataset.n)humans=+b.dataset.n;if(b.dataset.map){mapId=b.dataset.map;PP.store('kt-map',mapId)}menus();if(running){running=false;cancelAnimationFrame(raf)}setup();intro();sfx.play('ui')});
  function intro(){$('kt-title').textContent='Pixel Kart · '+MAPS[mapId].n+' ('+{cone:'cônes',herbe:'virevoltants',glace:'plaques de glace',crabe:'crabes',boue:'boue',rocher:'rochers qui roulent'}[HZ[mapId]]+')';$('kt-msg').innerHTML=humans===2&&!mp.on()?'J1 : <b>Z Q S D</b>, Maj gauche pour déraper, E pour l\'objet.<br>J2 : <b>flèches</b>, Maj droite pour déraper, Entrée pour l\'objet.':'Flèches ou ZQSD. Maintiens <b>Maj</b> (ou Espace) en tournant pour déraper : plus tu tiens, plus le turbo est fort (bleu puis orange). Passe dans les caisses <b>?</b> et lance ton objet avec <b>E</b> (turbo, triple turbo, huile, boule chercheuse, bouclier). Les plaques jaunes donnent un coup de turbo. 3 tours.<br>Caméra : <b>glisse la souris</b> sur l\'écran pour la tourner, molette pour zoomer, <b>C</b> change de vue, <b>R</b> recentre.';$('kt-start').hidden=false;$('kt-start').textContent='Démarrer';$('kt-ov').hidden=false;mp.lobby('kt','Pixel Kart');}
  function start(fromNet){if(mp.on()&&net.isHost&&!fromNet)net.broadcast({t:'kart-go',map:mapId});setup();$('kt-ov').hidden=true;running=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
  $('kt-start').addEventListener('click',function(){start(false)});
  net.on(function(m,from){if(PP.cur()!=='kart'||!mp.on())return;
    if(m.t==='kart-go'&&!net.isHost){if(m.map&&MAPS[m.map])mapId=m.map;start(true);return}
    if(m.t==='rel'&&m.d&&m.d.g==='kart'&&K.length){var d=m.d,k=K.filter(function(q){return q.pid===m.from})[0];
      if(d.ev==='slick'){dropSlick(d.x,d.z,false);return}if(d.ev==='ball'){var mm2=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),new THREE.MeshStandardMaterial({color:0xe2361b}));scene.add(mm2);S.balls.push({m:mm2,x:d.x,z:d.z,si:d.si,tg:K.filter(function(q){return q.pid===d.tg})[0]||null,t:6,by:k});return}
      if(d.ev==='done'&&k){k.done=d.t;return}
      if(k&&typeof d.sk==='string'&&d.sk!==k.skin){reskin(k,d.sk);p2sk(m.from,k.skin)}if(k){k.tx=d.x;k.tz=d.z;k.th=d.h;k.v=d.v;k.lap=d.lap;k.si=d.si;k.drift=d.dr||0;k.spin=d.sp?.2:0;k.boost=d.b?.1:0;if(k.x===0&&k.z===0){k.x=d.x;k.z=d.z}}}});
  /* touches (e.code : marche en AZERTY comme en QWERTY) */
  document.addEventListener('keydown',function(e){if(PP.cur()!=='kart'||/INPUT|TEXTAREA/.test(e.target.tagName))return;KEYS[e.code]=true;if(running&&/^(Arrow|Space|ShiftRight|Enter)/.test(e.code))e.preventDefault();
    if(!e.repeat&&e.code==='KeyC')camView();if(!e.repeat&&e.code==='KeyR'){CAM.yaw=CAM.pit=0;CAM.zoom=1}});
  document.addEventListener('keyup',function(e){KEYS[e.code]=false});window.addEventListener('blur',function(){KEYS={}});
  (function pad(){var p=$('kt-pad');if(!p)return;p.innerHTML='<button type="button" data-k="L">←</button><button type="button" data-k="X">DÉRAPE</button><button type="button" data-k="I">OBJET</button><button type="button" data-k="D">FREIN</button><button type="button" data-k="U">GAZ</button><button type="button" data-k="R">→</button>';
    function set(e,v){var b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();TOUCH[b.dataset.k]=v;b.classList.toggle('on',v)}
    p.addEventListener('pointerdown',function(e){set(e,true)});['pointerup','pointercancel','pointerleave'].forEach(function(ev){p.addEventListener(ev,function(e){var b=e.target.closest('[data-k]');if(b){TOUCH[b.dataset.k]=false;b.classList.remove('on')}})})})();
  PP.games.kart={open:function(){menus();if(!window.THREE){$('kt-msg').textContent='La 3D (three.js) n\'a pas pu se charger.';$('kt-ov').hidden=false;return}setup();intro()},close:function(){running=false;cancelAnimationFrame(raf);KEYS={}}};
  PP._kart=function(){return {K:K,S:S}};
})();

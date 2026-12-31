/* Pixel Pause — Avion 3D (v89) : refait de zéro.
   Archipel avec village, piste, phare, forêts et montagnes ; pilotage assisté (l'avion se remet à plat tout seul
   et remonte s'il frôle le sol) ; 8 missions sauvegardées ; vol libre ; duel contre l'ordi ;
   combat aérien en salon (1v1 ou jusqu'à 6), chacun pilote sur son appareil. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,esc=PP.esc,net=PP.net;
  var DESK=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var THREE=PP.D3.T3,D3=PP.D3,LEG=!!window.PP_LEGER;
  function lam(c,o){return new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}))}
  function cl(v,a,b){return v<a?a:v>b?b:v}
  function wrap(a){while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a}
  function rng(seed){var s=seed>>>0;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}

  /* ---------- la carte : un archipel ---------- */
  var LIM=1150;
  var ISL=[[0,60,560,0],[-230,-170,230,95],[640,-430,300,70],[-660,400,330,40],[-420,-720,280,150],[580,620,250,30],[-860,-150,190,60],[260,-900,190,45]];
  function n2(x,z){return Math.sin(x*.021+Math.cos(z*.017)*1.7)*Math.cos(z*.019-Math.sin(x*.013))}
  function hgt(x,z){var h=-26;for(var i=0;i<ISL.length;i++){var I=ISL[i],dx=x-I[0],dz=z-I[1],d=(dx*dx+dz*dz)/(I[2]*I[2]);if(d>5)continue;h+=40*Math.exp(-d*1.1)+(I[3]?I[3]*Math.exp(-d*4.5)*(.75+.45*n2(x+i*91,z-i*57)):0)}
    h+=3.5*n2(x*1.7,z*1.7);
    /* piste d'atterrissage aplanie */
    var rx=Math.abs(x-150),rz=Math.abs(z-140);if(rx<30&&rz<130){var w=Math.min(1,(30-rx)/10)*Math.min(1,(130-rz)/20);h=h+(9-h)*w}
    return h}
  function ground(x,z){return Math.max(hgt(x,z),0)}

  var W_EAU=null;
  var W=null;/* monde 3D, construit une seule fois */
  function buildWorld(sc){
    var g=new THREE.Group();
    /* ciel */
    var i,sky=D3.ciel(g,{haut:0x2a7be0,bas:0xcfe8f7,soleil:[5,6,-9],r:4000});
    /* relief */
    var geo=new THREE.PlaneGeometry(2700,2700,LEG?190:300,LEG?190:300);geo.rotateX(-Math.PI/2);var p=geo.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
    var SAND=new THREE.Color(0xe6d59e),WET=new THREE.Color(0x9fd6c8),GR=new THREE.Color(0x67ab4b),GR2=new THREE.Color(0x4b8f37),FO=new THREE.Color(0x356f2a),RO=new THREE.Color(0x8b8379),SN=new THREE.Color(0xf4f6f8),RUN=new THREE.Color(0x55585e);
    for(i=0;i<p.count;i++){var x=p.getX(i),z=p.getZ(i),h=hgt(x,z);p.setY(i,h);
      if(h<-3)c.copy(WET).lerp(SAND,cl((h+14)/12,0,1));else if(h<3)c.copy(SAND);else if(h<30)c.copy(GR).lerp(GR2,(n2(x*3,z*3)+1)/2);else if(h<60)c.copy(GR2).lerp(FO,cl((h-30)/25,0,1));else if(h<95)c.copy(FO).lerp(RO,cl((h-60)/25,0,1));else c.copy(RO).lerp(SN,cl((h-95)/20,0,1));
      if(h>4&&h<90){var q=n2(x*7+30,z*7)*.5+n2(x*19,z*17)*.35;c.multiplyScalar(1+q*.16)}col.set([c.r,c.g,c.b],i*3)}
    geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();var ter=D3.matSol(0xffffff,'herbe',{pas:46});ter.vertexColors=true;var tm=new THREE.Mesh(geo,ter);tm.receiveShadow=true;g.add(tm);
    /* piste goudronnée avec son marquage */
    var rc=document.createElement('canvas');rc.width=256;rc.height=2048;var rx=rc.getContext('2d');rx.fillStyle='#4b4e55';rx.fillRect(0,0,256,2048);for(var k=0;k<16000;k++){rx.fillStyle=k%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.09)';rx.fillRect(Math.random()*256,Math.random()*2048,2+Math.random()*3,2)}for(k=0;k<26;k++){rx.fillStyle='rgba(15,15,18,.16)';rx.fillRect(70+Math.random()*110,Math.random()*300+(k%2?1700:0),5,90+Math.random()*180)}
    rx.fillStyle='#f3f0e6';rx.fillRect(8,0,5,2048);rx.fillRect(243,0,5,2048);for(k=0;k<13;k++)rx.fillRect(123,330+k*110,10,62);[60,1880].forEach(function(y){for(var j=0;j<8;j++)rx.fillRect(28+j*27-(j>3?0:0),y,15,110)});rx.font='700 90px Arial';rx.textAlign='center';rx.fillText('09',128,1850);rx.save();rx.translate(128,215);rx.rotate(Math.PI);rx.fillText('27',0,0);rx.restore();
    var rt=new THREE.CanvasTexture(rc);rt.colorSpace=THREE.SRGBColorSpace;rt.anisotropy=16;var rw=new THREE.Mesh(new THREE.PlaneGeometry(24,238),new THREE.MeshStandardMaterial({map:rt,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));rw.rotation.x=-Math.PI/2;rw.position.set(150,9.3,140);g.add(rw);
    var bl=[];for(k=0;k<20;k++)[-13,13].forEach(function(x){bl.push([150+x,9.5,25+k*12.1])});var bm=new THREE.InstancedMesh(new THREE.SphereGeometry(.35,10,8),new THREE.MeshBasicMaterial({color:0xffd96a}),bl.length),bM=new THREE.Matrix4();bl.forEach(function(q,j){bm.setMatrixAt(j,bM.makeTranslation(q[0],q[1],q[2]))});g.add(bm);
    /* mer : vagues, reflets, eau claire près des plages */
    var sea=PP.K3.water({scene:g},{w:9000,h:9000,c:0x1b7fc4,l:0x9fd6ee,far:0xcfe8f7,fade:2600}),sm=sea.material;sm.fragmentShader=sm.fragmentShader.replace('vec2 p=w.xz+off;','vec2 p=(w.xz+off)*.16;').replace('gl_FragColor=vec4(c,1.)','gl_FragColor=vec4(c,mix(.72,1.,smoothstep(.05,.5,D/d)))');sm.transparent=true;W_EAU=sm;
    /* arbres (instanciés) */
    var R=rng(42),dm=new THREE.Object3D(),spots=[];
    for(k=0;k<3400&&spots.length<(LEG?520:1300);k++){var tx=(R()-.5)*2300,tz=(R()-.5)*2300,th=hgt(tx,tz);if(th<5||th>70)continue;if(Math.abs(tx-150)<40&&Math.abs(tz-140)<150)continue;if(Math.hypot(tx-(-40),tz-260)<95)continue;spots.push([tx,th,tz,.7+R()*.8])}
    spots.forEach(function(q){q.e=[q[0],q[2],q[3]*2.5,q[1]-.6];q.s=q[1]>34||n2(q[0]*2,q[2]*2)>.25});D3.plante(g,'sapin',spots.filter(function(q){return q.s}).map(function(q){return q.e}),{loin:2});D3.plante(g,'arbre',spots.filter(function(q){return !q.s}).map(function(q){return q.e}),{loin:2});
    /* village */
    var hs=[];for(k=0;k<400&&hs.length<46;k++){var a=R()*Math.PI*2,r=20+R()*80,hx=-40+Math.cos(a)*r,hz2=260+Math.sin(a)*r,hh=hgt(hx,hz2);if(hh<3)continue;var ok=hs.every(function(o){return Math.hypot(o[0]-hx,o[2]-hz2)>11});if(ok)hs.push([hx,hh,hz2,R()])}
    var BX=function(w,h,d){return new THREE.BoxGeometry(w,h,d)},hp=[[BX(7,5.4,6),0xffffff,0,2.6,0]],pig=new THREE.Shape();pig.moveTo(-3,0);pig.lineTo(3,0);pig.lineTo(0,2.7);
    hp.push([new THREE.ExtrudeGeometry(pig,{depth:6.9,bevelEnabled:false}),0xffffff,-3.45,5.3,0,0,Math.PI/2,0]);[-1,1].forEach(function(s){[-2,2].forEach(function(x){hp.push([BX(1.3,1.5,.2),0x3f5a72,x,3,s*3.02],[BX(1.6,.2,.4),0xb0a08a,x,2.15,s*3.05])});hp.push([BX(.2,1.4,1.3),0x3f5a72,s*3.52,3,0])});hp.push([BX(1.3,2.6,.25),0x7a4a2a,0,1.3,3.03]);
    var hb=D3.colle(hp),rf=D3.colle([[BX(7.9,.35,4.4),0xffffff,0,6.55,1.72,.735,0,0],[BX(7.9,.35,4.4),0xffffff,0,6.55,-1.72,-.735,0,0],[BX(.9,2.4,.9),0xd8b0a0,2,7.6,-1]]);
    var hm=new THREE.InstancedMesh(hb,lam(0xffffff,{vertexColors:true}),hs.length),rm=new THREE.InstancedMesh(rf,lam(0xffffff,{vertexColors:true}),hs.length),WALL=[0xf3ead8,0xe9d6b6,0xf6f1ea,0xdfe7ee],ROOF=[0xc0472c,0xa63a26,0x6d4b3a,0xd05a33];
    hs.forEach(function(o,j){dm.position.set(o[0],o[1]-.6,o[2]);dm.scale.set(1,.8+o[3]*.6,1);dm.rotation.y=o[3]*6;dm.updateMatrix();hm.setMatrixAt(j,dm.matrix);rm.setMatrixAt(j,dm.matrix);hm.setColorAt(j,new THREE.Color(WALL[j%4]));rm.setColorAt(j,new THREE.Color(ROOF[(j*7)%4]))});g.add(hm);g.add(rm);
    /* clocher */
    var cb=hgt(-40,260);var tow=new THREE.Mesh(new THREE.BoxGeometry(6,22,6),lam(0xeee4cf));tow.position.set(-40,cb+11,260);g.add(tow);var sp2=new THREE.Mesh(new THREE.ConeGeometry(4.8,10,4),lam(0x4a5a6a));sp2.rotation.y=Math.PI/4;sp2.position.set(-40,cb+27,260);g.add(sp2);
    /* phare */
    var lx=330,lz=-170,lh=Math.max(0,hgt(lx,lz));var ph=new THREE.Group();[0,1,2,3,4].forEach(function(j){var s=new THREE.Mesh(new THREE.CylinderGeometry(3.4-j*.3,3.6-j*.3,5,12),lam(j%2?0xd8322a:0xf4f1ea));s.position.y=2.5+j*5;ph.add(s)});
    var lamp=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,3,10),new THREE.MeshBasicMaterial({color:0xfff2a8}));lamp.position.y=26.5;ph.add(lamp);var cap=new THREE.Mesh(new THREE.ConeGeometry(2.8,3,10),lam(0x30343a));cap.position.y=29.5;ph.add(cap);ph.position.set(lx,lh,lz);g.add(ph);
    /* hangar près de la piste */
    var hg=new THREE.Mesh(new THREE.CylinderGeometry(9,9,22,14,1,false,0,Math.PI),lam(0x9aa3ad));hg.rotation.z=Math.PI/2;hg.rotation.y=Math.PI/2;hg.position.set(190,9,60);g.add(hg);
    /* rochers en mer */
    var ro=[];for(k=0;k<60;k++){var rx2=(R()-.5)*2400,rz2=(R()-.5)*2400;if(hgt(rx2,rz2)>-6)continue;ro.push([rx2,rz2,5+R()*8,-1.5])}D3.plante(g,'rocher',ro,{loin:1});
    /* nuages */
    var nu=[];for(k=0;k<70;k++)nu.push([(R()-.5)*3000,(R()-.5)*3000,13+R()*16,150+R()*110]);D3.plante(g,'nuage',nu,{loin:1}).forEach(function(m){m.castShadow=m.receiveShadow=false;m.material=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0x6a7686,roughness:1})});
    /* bouées de la limite de zone */
    sc.add(g);return {g:g,sky:sky}
  }
  /* image de la mini-carte */
  var MAPI=null;function mapImg(){if(MAPI)return MAPI;var c=document.createElement('canvas');c.width=c.height=150;var x=c.getContext('2d'),im=x.createImageData(150,150);
    for(var j=0;j<150;j++)for(var i=0;i<150;i++){var wx=(i/150-.5)*2*LIM,wz=(j/150-.5)*2*LIM,h=hgt(wx,wz),o=(j*150+i)*4,r,gg,b;if(h<0){r=31;gg=110+Math.max(-40,h)*1.2|0;b=180}else if(h<3){r=226;gg=210;b=158}else if(h<60){r=88;gg=150;b=66}else if(h<95){r=120;gg=118;b=108}else{r=235;gg=238;b=240}im.data[o]=r;im.data[o+1]=gg;im.data[o+2]=b;im.data[o+3]=225}
    x.putImageData(im,0,0);MAPI=c;return c}

  /* ---------- l'avion ---------- */
  /* avion à hélice sculpté ; c1 : fuselage, c2 : ailes ; qui : le look du pilote (le tien, ou un autre) */
  var FUS={};
  function fuselage(c1,c2){var k=c1+'_'+c2;if(FUS[k])return FUS[k];var P=PPS,a=D3.rvb(c1),b=D3.rvb(c2),n=[.03,.032,.04],m=[.62,.64,.68];
    function sec(z){/* rayon et hauteur du fuselage */var t=cl((z+3)/6.2,0,1);return [z<-1.6?.6+.1*Math.sin(cl((z+3)/1.4,0,1)*1.57):.7-.52*Math.pow(cl((z+1.6)/4.8,0,1),1.5),.24*t*t]}
    var g=D3.geo([D3.taille([P.u(function(x,y,z){var q=sec(z),r=Math.sqrt(x*x*1.1+(y-q[1])*(y-q[1])*.92);return Math.max(r-q[0],Math.abs(z-.08)-3.06)*.86}),P.u(P.boule(0,.52,1.05,.3,.3,1.35),.3),P.moins(P.boule(0,.86,-.42,.4,.52,.86),.06),P.moins(P.boule(0,0,-3.12,.46,.46,.34),.05),P.u(P.miroir(P.boule(.5,-.22,-.55,.42,.16,1.05)),.16)],[-1.15,-.95,-3.2,1.15,1.15,3.3],LEG?.11:.075,function(x,y,z,nx,ny,nz){var q=sec(z);if(Math.hypot(x,y)<.47&&z<-2.75)return n;if(z<-2.3)return m;if(y>.45&&Math.abs(x)<.42&&z>-1.25&&z<.42&&ny<.55&&nz*0===0&&Math.hypot(x/.41,(z+.42)/.87)<.98)return n;if(z<-2.18)return n;var f=Math.abs(y-q[1]-.02);if(z>-1.9&&f<.085)return b;if(z>1.75&&z<2.05)return b;return a})]);g.dispose=function(){};return FUS[k]=g}
  function aile(pts,ep,bs){var s=new THREE.Shape();pts.forEach(function(p,i){i?(p.length>2?s.quadraticCurveTo(p[0],p[1],p[2],p[3]):s.lineTo(p[0],p[1])):s.moveTo(p[0],p[1])});var g=new THREE.ExtrudeGeometry(s,{depth:ep,bevelEnabled:true,bevelThickness:ep*.55,bevelSize:bs||.06,bevelSegments:3,curveSegments:14});g.translate(0,0,-ep/2);g.rotateX(Math.PI/2);return g}
  var AIL=null;function makePlane(c1,c2,name,qui){
    if(!AIL){AIL={a:aile([[.3,-1.25],[3.6,-1.12],[4.75,-1.0,4.75,-.35],[4.7,.18,3.7,.24],[.3,.5]],.1),b:aile([[3.42,-1.13],[3.6,-1.12],[4.75,-1.0,4.75,-.35],[4.7,.18,3.7,.24],[3.42,.27]],.135,.085),h:aile([[-.1,2.35],[1.3,2.5],[1.75,2.58,1.72,2.88],[1.6,3.2,1.2,3.2],[-.1,3.25]],.07),f:aile([[0,2.1],[1.15,2.75],[1.5,2.95,1.42,3.2],[1.3,3.4,1,3.36],[-.05,3.25]],.07)};Object.keys(AIL).forEach(function(k){AIL[k].dispose=function(){}})}
    var g=new THREE.Group(),pt=function(c){return new THREE.MeshStandardMaterial({color:c,roughness:.34,metalness:.08})},m1=pt(c1),m2=pt(c2),dk=lam(0x26282c),met=new THREE.MeshStandardMaterial({color:0xc4c8d0,roughness:.25,metalness:.8}),A=function(geo,m,x,y,z,p){var e=new THREE.Mesh(geo,m);e.position.set(x||0,y||0,z||0);(p||g).add(e);return e};
    A(fuselage(c1,c2),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.1}));
    [-1,1].forEach(function(s){[['a',m2],['b',m1]].forEach(function(q){var w=A(AIL[q[0]],q[1],0,-.26,-.3);w.scale.x=s;w.rotation.z=s*.055;if(s<0)w.material=(q[1].inv||(q[1].inv=(function(m){m=m.clone();m.side=THREE.DoubleSide;return m})(q[1])))});
      var h=A(AIL.h,m2,0,.2,-.25);h.scale.x=s;if(s<0)h.material=m2.inv;
      var c=A(new THREE.CircleGeometry(.46,30),lam(0xffffff),s*2.5,-.025,-.72);c.rotation.set(-Math.PI/2,0,0);c.rotation.y=0;c.position.y=-.26+.2+.055*2.5-.02;c.rotation.set(-Math.PI/2,s*.055,0);var c2b=A(new THREE.CircleGeometry(.26,26),m1);c2b.position.copy(c.position);c2b.position.y+=.012;c2b.rotation.copy(c.rotation);
      var gun=A(new THREE.CylinderGeometry(.05,.05,.75,12),dk,s*1.6,-.2,-1.75);gun.rotation.x=Math.PI/2;
      for(var i=0;i<3;i++){var ec=A(new THREE.CylinderGeometry(.06,.05,.24,10),dk,s*.66,-.14,-2.05+i*.24);ec.rotation.set(.9,0,s*.5)}
      var st=A(new THREE.CylinderGeometry(.05,.05,.85,10),met,s*.78,-.72,-1.15);st.rotation.z=s*.12;A(new THREE.SphereGeometry(.3,18,12),m1,s*.84,-1,-1.02).scale.set(.45,.62,1.25);var wh=A(new THREE.CylinderGeometry(.27,.27,.17,24),dk,s*.84,-1.15,-1.12);wh.rotation.z=Math.PI/2;var j=A(new THREE.CylinderGeometry(.12,.12,.19,18),met,s*.84,-1.15,-1.12);j.rotation.z=Math.PI/2});
    var fin=A(AIL.f,m1,0,.3,-.22);fin.rotation.z=Math.PI/2;fin.material=m1.inv;
    /* moteur, hélice */
    for(var i=0;i<7;i++){var a=i/7*6.283,cy=A(new THREE.CylinderGeometry(.1,.1,.2,12),met,Math.cos(a)*.3,Math.sin(a)*.3,-2.95);cy.rotation.z=a+Math.PI/2}
    var cn=new THREE.LatheGeometry([[0,-.36],[.1,-.31],[.18,-.18],[.22,0],[0,.02]].map(function(q){return new THREE.Vector2(q[0],-q[1])}),24);cn.rotateX(-Math.PI/2);A(cn,m2,0,0,-3.2);
    var prop=new THREE.Group();[0,1,2].forEach(function(i){var b=A(new THREE.SphereGeometry(1,14,10),dk,0,0,0,prop);b.scale.set(.1,.52,.03);b.geometry=b.geometry.clone().translate(0,1,0);b.rotation.set(0,0,i*2.094);var t=A(new THREE.SphereGeometry(.05,8,6),lam(0xf3c623),-Math.sin(i*2.094)*1,Math.cos(i*2.094)*1,0,prop);t.scale.z=.6});prop.position.z=-3.26;g.add(prop);
    A(new THREE.CircleGeometry(1.08,36),new THREE.MeshBasicMaterial({color:0xe8eef4,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}),0,0,-3.28);
    /* pilote et pare-brise */
    if(PP.perso&&PP.perso.build&&(!LEG||qui)){var pi=PP.perso.build(qui||PP.perso.random(D3.des(c1%9973+7))),Q=pi.userData.parts;pi.scale.setScalar(.72);pi.position.set(0,-.36,-.18);Q.legs.forEach(function(l){l.visible=false});Q.arms.forEach(function(l){l.rotation.x=.75});Q.elbows.forEach(function(l){l.rotation.x=.7});g.add(pi);g.userData.pilote=Q}
    var pb=new THREE.SphereGeometry(.44,24,12,Math.PI*1.08,Math.PI*.84,.35,1.15);var v=A(pb,new THREE.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.42,roughness:.05,side:THREE.DoubleSide,depthWrite:false}),0,.52,-1);v.scale.set(1,.9,1);
    if(name){var tc=document.createElement('canvas');tc.width=256;tc.height=64;var x=tc.getContext('2d');x.font='700 34px Inter, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=6;x.strokeStyle='rgba(0,0,0,.7)';x.strokeText(name,128,32);x.fillStyle='#fff';x.fillText(name,128,32);
      var spr=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(tc),depthTest:false,transparent:true}));spr.scale.set(10,2.5,1);spr.position.y=3.6;g.add(spr)}
    g.userData.prop=prop;return g}

  /* ---------- missions ---------- */
  var LV=[
    {n:'Baptême de l\'air',d:'Passe dans 6 anneaux. Prends ton temps.',rings:6,time:120},
    {n:'Tour de l\'île',d:'10 anneaux autour de l\'île.',rings:10,time:150},
    {n:'Fête foraine',d:'Éclate 12 ballons avec tes mitrailleuses.',balloons:12,time:120},
    {n:'Le canyon',d:'8 anneaux bas, entre les montagnes.',rings:8,time:140,low:1,at:[-420,-560]},
    {n:'Premier duel',d:'Abats l\'avion rouge.',bots:1,time:180,lvl:0},
    {n:'Course et ballons',d:'8 anneaux et 8 ballons.',rings:8,balloons:8,time:180},
    {n:'Escadrille',d:'Abats 3 avions.',bots:3,time:220,lvl:1},
    {n:'As du ciel',d:'5 avions qui visent bien.',bots:5,time:300,lvl:2}
  ];
  function unl(){return cl(PP.store('plane-lv')|0,0,LV.length-1)}

  var S=null,CC=null;
  var BOTC=[[0xc8322a,0x2a2a2a],[0x3a3f46,0xd23b2b],[0x7a3fb0,0xf1ece2],[0x2b8a4a,0xf3c623],[0xe07a1f,0x2a2a2a]];
  var PCOL=[[0xe2361b,0xf1ece2],[0x2d7fd6,0xf1ece2],[0x2fae5a,0xf3c623],[0xf3c623,0x2a2a2a],[0x8a3fd0,0xf1ece2],[0xe07a1f,0x2a2a2a]];

  function newPlane(x,y,z,yaw,col,name,moi){var m=makePlane(col[0],col[1],name,moi?PP.perso.get():null);S.dyn.add(m);return {x:x,y:y,z:z,yaw:yaw,pitch:0,roll:0,sp:50,hp:100,alive:true,mesh:m,cd:0,inv:0,boost:1,rt:0}}
  function fly(p,tx,ty,bo,dt,bot){
    p.roll+=(tx*.85-p.roll)*Math.min(1,dt*3.2);p.yaw=wrap(p.yaw+p.roll*dt*1.35);
    var tp=ty*.62,fx=-Math.sin(p.yaw),fz=-Math.cos(p.yaw),clr=p.y-Math.max(ground(p.x,p.z),ground(p.x+fx*45,p.z+fz*45),ground(p.x+fx*90,p.z+fz*90)*.9);
    if(clr<24)tp=Math.max(tp,(24-clr)/24*.75);if(p.y>260)tp=Math.min(tp,0);
    p.pitch+=(tp-p.pitch)*Math.min(1,dt*2.6);
    var ts=50*(bo?1.65:1);p.sp+=(ts-p.sp)*Math.min(1,dt*1.8);
    var cp=Math.cos(p.pitch);p.x+=fx*cp*p.sp*dt;p.z+=fz*cp*p.sp*dt;p.y+=Math.sin(p.pitch)*p.sp*dt;
    p.mesh.position.set(p.x,p.y,p.z);p.mesh.rotation.set(p.pitch,p.yaw,p.roll,'YXZ');p.mesh.userData.prop.rotation.z+=dt*45}
  function backHome(p){var r=Math.hypot(p.x,p.z);if(r<LIM-60)return null;var want=Math.atan2(p.x,p.z);return cl(wrap(want-p.yaw)*2,-1,1)}

  /* ---------- tirs, effets ---------- */
  var BG=null,BM=null;
  function shoot(p,own,targets,col){
    if(p.cd>0)return;p.cd=.11;p.side=-(p.side||1);
    var fx=-Math.sin(p.yaw)*Math.cos(p.pitch),fy=Math.sin(p.pitch),fz=-Math.cos(p.yaw)*Math.cos(p.pitch),rx=Math.cos(p.yaw),rz=-Math.sin(p.yaw);
    var ox=p.x+rx*1.6*p.side+fx*2,oy=p.y-.2+fy*2,oz=p.z+rz*1.6*p.side+fz*2;
    /* petite aide à la visée : si une cible est presque en face, les balles partent vers elle */
    var best=null,bd=.11;(targets||[]).forEach(function(t){if(!t.alive)return;var dx=t.x-p.x,dy=t.y-p.y,dz=t.z-p.z,d=Math.hypot(dx,dy,dz);if(d>340||d<5)return;var dot=(dx*fx+dy*fy+dz*fz)/d,a=Math.acos(cl(dot,-1,1));if(a<bd){bd=a;best=[t,d]}});
    var V=340,vx=fx*V,vy=fy*V,vz=fz*V;if(best){var t=best[0],tt=best[1]/V,tvx=t.vx||0,tvy=t.vy||0,tvz=t.vz||0,ax=t.x+tvx*tt-ox,ay=t.y+tvy*tt-oy,az=t.z+tvz*tt-oz,L=Math.hypot(ax,ay,az);vx=ax/L*V;vy=ay/L*V;vz=az/L*V}
    addBullet(ox,oy,oz,vx+fx*p.sp,vy+fy*p.sp,vz+fz*p.sp,own,col);
    if(own==='me'){sfx.play('shoot');if(S.mode==='online')net.relay({t:'pl-f',id:net.me.id,p:[r1(ox),r1(oy),r1(oz),r1(vx+fx*p.sp),r1(vy+fy*p.sp),r1(vz+fz*p.sp)]})}}
  function r1(v){return Math.round(v*10)/10}
  function addBullet(x,y,z,vx,vy,vz,own,col){if(!BG){BG=new THREE.BoxGeometry(.22,.22,5)}var m=S.bpool.pop();if(!m){m=new THREE.Mesh(BG,new THREE.MeshBasicMaterial({color:0xffe066}))}m.material.color.setHex(col||0xffe066);m.visible=true;S.dyn.add(m);m.position.set(x,y,z);m.lookAt(x+vx,y+vy,z+vz);S.bul.push({m:m,x:x,y:y,z:z,vx:vx,vy:vy,vz:vz,t:1.15,own:own})}
  function segHit(b,px,py,pz,nx,ny,nz,t,R){var dx=nx-px,dy=ny-py,dz=nz-pz,L2=dx*dx+dy*dy+dz*dz||1,u=cl(((t.x-px)*dx+(t.y-py)*dy+(t.z-pz)*dz)/L2,0,1),cx=px+dx*u-t.x,cy=py+dy*u-t.y,cz=pz+dz*u-t.z;return cx*cx+cy*cy+cz*cz<R*R}
  function boom(x,y,z,big){var n=big?14:5;for(var i=0;i<n;i++){var m=new THREE.Mesh(new THREE.IcosahedronGeometry(big?2.2:.8,0),new THREE.MeshBasicMaterial({color:i%3?0xff8a1e:0xffd34a,transparent:true}));m.position.set(x,y,z);S.dyn.add(m);var a=Math.random()*6.28,b=Math.random()*3.14,v=(big?22:9)*(.4+Math.random());S.fx.push({m:m,vx:Math.cos(a)*Math.sin(b)*v,vy:Math.cos(b)*v,vz:Math.sin(a)*Math.sin(b)*v,t:0,life:big?1.1:.4})}
    if(big){for(i=0;i<6;i++){var s=new THREE.Mesh(new THREE.IcosahedronGeometry(2.6,0),new THREE.MeshBasicMaterial({color:0x444444,transparent:true,opacity:.6}));s.position.set(x,y,z);S.dyn.add(s);S.fx.push({m:s,vx:(Math.random()-.5)*6,vy:3+Math.random()*4,vz:(Math.random()-.5)*6,t:0,life:2,smoke:1})}}}

  /* ---------- objectifs ---------- */
  function addRing(x,y,z,nx,ny,nz){var m=new THREE.Mesh(new THREE.TorusGeometry(8,.62,16,60),new THREE.MeshStandardMaterial({color:0xffc928,emissive:0xb06a00,emissiveIntensity:.55,roughness:.22,metalness:.35}));m.position.set(x,y,z);m.lookAt(nx,ny,nz);S.dyn.add(m);var r={x:x,y:y,z:z,m:m,done:false,alive:true};S.rings.push(r);return r}
  function addBalloon(x,y,z,c){var g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(3,16,12),new THREE.MeshPhongMaterial({color:c,shininess:80}));b.scale.y=1.15;g.add(b);var k=new THREE.Mesh(new THREE.ConeGeometry(.5,.9,8),lam(c));k.rotation.x=Math.PI;k.position.y=-3.6;g.add(k);
    var st=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,8,4),lam(0xffffff));st.position.y=-8;g.add(st);g.position.set(x,y,z);S.dyn.add(g);var o={x:x,y:y,z:z,y0:y,m:g,alive:true,ph:Math.random()*6};S.balls.push(o);return o}
  function routeRings(n,low,seed,at){var R=rng(seed),x,z,dir,pts=[];
    if(at){x=at[0];z=at[1];dir=Math.atan2(S.me.x-x,S.me.z-z)+Math.PI}else{dir=S.me.yaw;x=S.me.x-Math.sin(dir)*130;z=S.me.z-Math.cos(dir)*130}
    for(var i=0;i<n;i++){var g=ground(x,z),y=low?g+16+R()*12:Math.max(g+35,45+R()*70);pts.push([x,Math.min(y,230),z]);
      dir+=(R()-.5)*(low?1.1:.9);if(Math.hypot(x,z)>LIM-260)dir+=wrap(Math.atan2(x,z)-dir)*.7;var st=low?100+R()*30:130+R()*40;x-=Math.sin(dir)*st;z-=Math.cos(dir)*st}
    pts.forEach(function(p,i){var q=pts[i+1]||[p[0]-Math.sin(dir)*50,p[1],p[2]-Math.cos(dir)*50];addRing(p[0],p[1],p[2],q[0],q[1],q[2])})}
  function botAt(i,lvl){var a=i*1.3+.6,x=Math.sin(a)*500,z=-Math.cos(a)*300-200;var b=newPlane(x,110+i*12,z,Math.atan2(x-S.me.x,z-S.me.z),BOTC[i%BOTC.length],'');b.lvl=lvl;b.bot=1;b.think=0;b.tx=0;b.ty=0;S.bots.push(b);return b}
  /* v120 : nouvel ordi. Avant, il visait la position actuelle avec un tangage trop mou et volait 7 % moins vite :
     il traînait toujours sous et derrière le joueur. Maintenant il anticipe (visée en avance), gère son altitude
     (il préfère arriver d'au-dessus ou de côté), rompt le combat quand on est dans sa queue, se dégage quand il passe
     trop près, et choisit régulièrement un nouvel angle d'attaque pour ne jamais rester à la même place. */
  function botStep(b,dt,tg){
    var lv=b.lvl||0,fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw);
    var dx=tg.x-b.x,dy=tg.y-b.y,dz=tg.z-b.z,dist=Math.hypot(dx,dy,dz)||1,tt=Math.min(1.2,dist/390);
    var lx=tg.x+(tg.vx||0)*tt,ly=tg.y+(tg.vy||0)*tt,lz=tg.z+(tg.vz||0)*tt;
    if(b.boost==null)b.boost=1;if(!b.st){b.st='atk';b.stT=0;b.off=[0,25,0]}
    b.stT-=dt;b.think-=dt;
    /* le joueur est-il dans sa queue ? (derrière lui, et le nez pointé vers lui) */
    var tfx=-Math.sin(tg.yaw||0)*Math.cos(tg.pitch||0),tfy=Math.sin(tg.pitch||0),tfz=-Math.cos(tg.yaw||0)*Math.cos(tg.pitch||0);
    var onMe=(-dx*tfx-dy*tfy-dz*tfz)/dist,behind=(dx*fx+dz*fz)/Math.hypot(dx,dz||1)<-.35;
    if(tg.alive&&b.st==='atk'&&onMe>.93&&behind&&dist<230&&Math.random()<dt*(.8+lv*.9)){b.st='brk';b.stT=1.1+Math.random()*1.1;b.ev=Math.random()<.5?1:-1;b.evp=Math.random()<.6?.85:-.55}
    if(tg.alive&&b.st==='atk'&&dist<38){b.st='ext';b.stT=1.3+Math.random()*.8;b.ev=Math.random()<.5?.35:-.35}
    if(b.evade>0&&b.st==='atk'){b.st='brk';b.stT=.8+Math.random()*.6;b.ev=b.ev||1;b.evp=Math.random()<.5?.8:-.5}
    if(b.st!=='atk'&&b.stT<=0){b.st='atk';b.off=[(Math.random()-.5)*90,10+Math.random()*45,(Math.random()-.5)*90]}
    /* nouvel angle d'attaque de temps en temps (au-dessus, sur le côté…) */
    b.reT=(b.reT||0)-dt;if(b.reT<=0){b.reT=3+Math.random()*3;b.off=[(Math.random()-.5)*90,Math.random()<.75?10+Math.random()*45:-10,(Math.random()-.5)*90]}
    var tx,ty,bo=false;
    if(b.st==='brk'){tx=b.ev;ty=b.evp;bo=true}
    else if(b.st==='ext'){var w=wrap(Math.atan2(dx,dz)-b.yaw);tx=b.ev+cl(w*.4,-.3,.3);ty=.35;bo=true}
    else{/* approche : point visé décalé loin, puis pile sur la cible pour tirer */
      var k=cl((dist-110)/220,0,1),ax=lx+b.off[0]*k,ay=ly+b.off[1]*k,az=lz+b.off[2]*k;
      if(!tg.alive){ax=Math.sin(S.time*.2)*300;ay=120;az=Math.cos(S.time*.2)*300}
      var ex=ax-b.x,ey=ay-b.y,ez=az-b.z,hd=Math.hypot(ex,ez)||1,want=Math.atan2(-ex,-ez),dyw=wrap(want-b.yaw),wp=Math.atan2(ey,hd);
      tx=cl(dyw*2.6,-1,1);ty=cl(wp/.62,-1,1);if(Math.abs(dyw)>1.2)ty=Math.max(ty,.15);bo=dist>180||Math.abs(dyw)>1.6}
    /* temps de réaction selon le niveau : les commandes ne changent pas à chaque image */
    if(b.think<=0){b.think=.06+(2-lv)*.07;b.tx=tx;b.ty=ty}else{b.tx+=(tx-b.tx)*Math.min(1,dt*(4+lv*3));b.ty+=(ty-b.ty)*Math.min(1,dt*(4+lv*3))}
    var g0=ground(b.x,b.z),cl0=b.y-g0;if(cl0<35)b.ty=Math.max(b.ty,(35-cl0)/35);
    var h=backHome(b);bo=bo&&b.boost>.1;b.boost=cl(b.boost+(bo?-dt*.3:dt*.2),0,1);
    fly(b,h!=null?h:b.tx,b.ty,bo,dt*(.94+lv*.04),true);b.cd-=dt;b.evade=(b.evade||0)-dt;
    /* tir : seulement quand le nez est vraiment sur le point d'anticipation */
    var px=lx-b.x,py=ly-b.y,pz=lz-b.z,pl=Math.hypot(px,py,pz)||1,nf=[-Math.sin(b.yaw)*Math.cos(b.pitch),Math.sin(b.pitch),-Math.cos(b.yaw)*Math.cos(b.pitch)],dot=(px*nf[0]+py*nf[1]+pz*nf[2])/pl;
    if(tg.alive&&b.st==='atk'&&dist<300&&dot>Math.cos(.07+lv*.025)&&Math.random()<dt*(3+lv*3)){var sv=b.sp;shoot(b,'bot',[],0xff6a4a);b.sp=sv}}

  /* ---------- HUD 2D : mini-carte et flèche ---------- */
  function radar(){var st=CC.cv.parentNode,r=st.querySelector('.pl-radar');if(!r){r=document.createElement('canvas');r.className='pl-radar';r.width=r.height=150;st.appendChild(r)}return r}
  function drawRadar(){var r=radar(),x=r.getContext('2d');r.hidden=!CC.running;if(!CC.running)return;x.clearRect(0,0,150,150);x.save();x.beginPath();x.arc(75,75,74,0,7);x.clip();x.drawImage(mapImg(),0,0);
    function pt(o){return [(o.x/LIM/2+.5)*150,(o.z/LIM/2+.5)*150]}
    function dot(o,c,s){var p=pt(o);x.fillStyle=c;x.beginPath();x.arc(p[0],p[1],s,0,7);x.fill()}
    S.rings.forEach(function(o){if(!o.done)dot(o,'#f3c623',3)});S.balls.forEach(function(o){if(o.alive)dot(o,'#ff5fa2',3)});S.bots.forEach(function(o){if(o.alive)dot(o,'#ff3b2f',3.5)});
    Object.keys(S.rem).forEach(function(k){var o=S.rem[k];if(o.alive)dot(o,'#ff3b2f',3.5)});
    var p=pt(S.me);x.translate(p[0],p[1]);x.rotate(-S.me.yaw);x.fillStyle='#fff';x.strokeStyle='#141210';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-6);x.lineTo(4.5,5);x.lineTo(0,3);x.lineTo(-4.5,5);x.closePath();x.fill();x.stroke();x.restore();
    x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=2;x.beginPath();x.arc(75,75,73,0,7);x.stroke()}
  var CSS=document.createElement('style');CSS.textContent='.stage canvas.pl-radar{position:absolute!important;left:auto!important;top:auto!important;right:10px!important;bottom:10px!important;width:min(19%,150px)!important;height:auto!important;aspect-ratio:1;border:0!important;box-shadow:none!important;border-radius:50%;pointer-events:none;z-index:3;filter:drop-shadow(0 2px 6px rgba(0,0,0,.4))}'+
    '.pl-lv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px auto 0;max-width:460px}.pl-lv button{font:600 12.5px var(--font,Inter),sans-serif;padding:8px 10px;border-radius:10px;border:2px solid #f1ece2;background:rgba(20,18,16,.55);color:#f1ece2;text-align:left;cursor:pointer}.pl-lv button.on{background:#f3c623;color:#141210;border-color:#f3c623}.pl-lv button:disabled{opacity:.35;cursor:default}'+
    '.pl-bar{position:absolute;left:10px;bottom:10px;display:flex;flex-direction:column;gap:5px;z-index:3;pointer-events:none;width:min(30%,190px)}.pl-bar i{display:block;height:9px;border-radius:5px;background:rgba(20,18,16,.5);overflow:hidden;border:1.5px solid rgba(255,255,255,.75)}.pl-bar i b{display:block;height:100%;background:#3fe09a;transition:width .15s}.pl-bar i.bo b{background:#3fa9ff}'+
    '.pl-msg{position:absolute;left:50%;top:14%;transform:translateX(-50%);z-index:3;font:700 15px var(--font,Inter),sans-serif;color:#fff;text-shadow:0 2px 4px #000;pointer-events:none;text-align:center}'+
    '.pl-res{margin:8px auto 0;border-collapse:collapse;font:600 14px var(--font,Inter),sans-serif}.pl-res td{padding:3px 10px}';document.head.appendChild(CSS);
  function bars(){var st=CC.cv.parentNode,b=st.querySelector('.pl-bar');if(!b){b=document.createElement('div');b.className='pl-bar';b.innerHTML='<i class="hp"><b></b></i><i class="bo"><b></b></i>';st.appendChild(b);var m=document.createElement('div');m.className='pl-msg';st.appendChild(m)}
    b.hidden=!CC.running;if(!CC.running)return;b.querySelector('.hp b').style.width=Math.max(0,S.me.hp)+'%';b.querySelector('.hp b').style.background=S.me.hp<35?'#e2361b':'#3fe09a';b.querySelector('.bo b').style.width=(S.me.boost*100)+'%'}
  function msg(t){var m=CC.cv.parentNode.querySelector('.pl-msg');if(m)m.textContent=t||''}

  /* ---------- la partie ---------- */
  function clearDyn(){if(S&&S.dyn){CC.scene.remove(S.dyn)}}
  function fresh(C){clearDyn();var keep=S||{};S={mode:C.mode,lv:keep.lv!=null?keep.lv:unl(),dyn:new THREE.Group(),bul:[],bpool:[],fx:[],rings:[],balls:[],bots:[],rem:{},kills:{},score:0,time:0,arrow:null,mouse:null,mOn:false,mdown:false,hudT:0,ended:false,sendT:0};C.scene.add(S.dyn);
    S.me=newPlane(150,40,330,0,PCOL[0],'',1);S.me.id='me';
    var ar=new THREE.ConeGeometry(.9,3.2,10);ar.rotateX(Math.PI/2);S.arrow=new THREE.Mesh(ar,new THREE.MeshBasicMaterial({color:0xf3c623,transparent:true,opacity:.85,depthTest:false}));S.arrow.renderOrder=5;S.dyn.add(S.arrow);
    return S}
  function camSnap(C){var p=S.me,bx=Math.sin(p.yaw)*16,bz=Math.cos(p.yaw)*16;C.cam.position.set(p.x+bx,p.y+5,p.z+bz);C.cam.lookAt(p.x,p.y+1.5,p.z)}
  function intro(C){
    var m=S.mode,html;
    if(m==='niveaux'){var u=unl();html='<span>Choisis ta mission :</span><div class="pl-lv">'+LV.map(function(l,i){return '<button type="button" data-pl-lv="'+i+'"'+(i>u?' disabled':'')+(i===S.lv?' class="on"':'')+'>'+(i>u?'🔒 ':'')+(i+1)+'. '+l.n+'</button>'}).join('')+'</div>';
      C.over('Mission '+(S.lv+1)+' · '+LV[S.lv].n,LV[S.lv].d+'<br>'+html,'Décoller')}
    else if(m==='libre')C.over('Vol libre','Toute l\'île est à toi. Chaque anneau doré donne des points et 5 s de carburant.<br>Record : <b>'+C.best('pts')+'</b>','Décoller');
    else if(m==='bot')C.over('Duel contre l\'ordi','Le premier à abattre l\'autre 3 fois gagne. Les balles visent un peu toutes seules quand l\'ennemi est en face.','Décoller');
    else onlineLobby(C)}
  function ctrlText(C){C.keysText('<kbd>←</kbd><kbd>→</kbd> ou <kbd>Q</kbd><kbd>D</kbd> tourner · <kbd>↑</kbd><kbd>↓</kbd> ou <kbd>Z</kbd><kbd>S</kbd> monter / descendre · <kbd>Espace</kbd> ou clic : tirer · <kbd>Maj</kbd> turbo · la souris pilote aussi. L\'avion se remet à plat tout seul et remonte s\'il frôle le sol.')}

  function startGame(C){fresh(C);var m=S.mode;S.time=0;
    if(m==='niveaux'){var L=LV[S.lv];S.limit=L.time;if(L.rings)routeRings(L.rings,L.low,S.lv*977+3,L.at);if(L.balloons){var R=rng(S.lv*31+5),BC=[0xff4f8b,0x3fa9ff,0xf3c623,0x3fe09a,0xb565ff];for(var i=0;i<L.balloons;i++){var a=R()*6.28,r=150+R()*550,x=Math.sin(a)*r,z=Math.cos(a)*r-80;addBalloon(x,Math.max(ground(x,z)+30,50+R()*80),z,BC[i%5])}}
      if(L.bots)for(i=0;i<L.bots;i++)botAt(i,L.lvl)}
    else if(m==='libre'){S.fuel=45;S.next=null;for(var k=0;k<4;k++)moreRing()}
    else if(m==='bot'){S.score=0;S.foe=0;botAt(0,1)}
    else if(m==='online'){S.limit=180;spawnOnline()}
    camSnap(C)}
  function moreRing(){var last=S.rings.filter(function(r){return !r.done}).slice(-1)[0],p=last||S.me,dir=last?last.dir:S.me.yaw,R=Math.random;dir+=(R()-.5)*1.1;var x=p.x-Math.sin(dir)*(140+R()*40),z=p.z-Math.cos(dir)*(140+R()*40);if(Math.hypot(x,z)>LIM-200){dir=Math.atan2(x,z);x=p.x-Math.sin(dir)*150;z=p.z-Math.cos(dir)*150}
    var y=cl(Math.max(ground(x,z)+35,(p.y||80)+(R()-.5)*50),40,220);var r=addRing(x,y,z,x-Math.sin(dir)*50,y,z-Math.cos(dir)*50);r.dir=dir}

  /* combat en salon */
  function slotOf(id){return net.slot(id)}
  function spawnOnline(){var n=Math.max(2,net.players.length),i=Math.max(0,slotOf(net.me.id)),a=i/n*Math.PI*2,x=Math.sin(a)*520,z=Math.cos(a)*520;
    var me=S.me;me.x=x;me.z=z;me.y=120;me.yaw=Math.atan2(x,z);me.pitch=0;me.roll=0;me.hp=100;me.alive=true;me.inv=2.5;me.mesh.visible=true;
    S.dyn.remove(me.mesh);me.mesh=makePlane(PCOL[i%6][0],PCOL[i%6][1],'',PP.perso.get());S.dyn.add(me.mesh)}
  function remote(id){var o=S.rem[id];if(o)return o;var i=Math.max(0,slotOf(id)),pl=net.players[i]||{name:'?'};var m=makePlane(PCOL[i%6][0],PCOL[i%6][1],pl.name||'?');S.dyn.add(m);o=S.rem[id]={id:id,x:0,y:-999,z:0,yaw:0,pitch:0,roll:0,tx:0,ty:-999,tz:0,alive:false,mesh:m,vx:0,vy:0,vz:0,name:pl.name||'?'};m.visible=false;return o}
  function pname(id){if(id===net.me.id)return 'Toi';var p=net.players[slotOf(id)];return p?p.name:'?'}
  function onlineLobby(C){var n=net.players.length,host=net.isHost;
    var list=net.players.map(function(p,i){return '<b style="color:#'+PCOL[i%6][0].toString(16).padStart(6,'0')+'">'+esc(p.name||'?')+'</b>'}).join(' · ');
    C.over('Combat aérien en salon',(n<2?'Il faut au moins 2 joueurs dans le salon.<br>':'')+'Pilotes : '+list+'<br>Le premier à 5 avions abattus gagne (3 minutes max). Avec 2 joueurs, c\'est un vrai 1 contre 1.'+(host?'':'<br><i>L\'hôte lance le combat.</i>'),host&&n>=2?'Lancer le combat':false,host?function(){var seed=(Math.random()*1e9)|0;net.relay({t:'pl-go',seed:seed});goOnline(C)}:null)}
  function goOnline(C){S.mode='online';startGame(C);C.go()}
  function onNet(C,m){
    if(m.t==='players'){Object.keys(S.rem).forEach(function(id){if(slotOf(id)<0){S.dyn.remove(S.rem[id].mesh);delete S.rem[id]}});if(!C.running&&!S.ended)onlineLobby(C);return}
    if(m.t!=='rel'||!m.d)return;var d=m.d;
    if(d.t==='pl-go'){goOnline(C);return}
    if(!C.running&&d.t!=='pl-k')return;
    if(d.t==='pl-s'){var o=remote(d.id);o.tx=d.p[0];o.ty=d.p[1];o.tz=d.p[2];o.yaw=d.p[3];o.pitch=d.p[4];o.roll=d.p[5];o.vx=d.p[6];o.vy=d.p[7];o.vz=d.p[8];if(!o.alive&&d.a){o.x=o.tx;o.y=o.ty;o.z=o.tz}o.alive=!!d.a;o.mesh.visible=o.alive;o.hp=d.h}
    else if(d.t==='pl-f'){addBullet(d.p[0],d.p[1],d.p[2],d.p[3],d.p[4],d.p[5],d.id,0xff9a5a)}
    else if(d.t==='pl-k'){var v=S.rem[d.id];if(v){boom(v.x,v.y,v.z,true);v.alive=false;v.mesh.visible=false}if(d.by)S.kills[d.by]=(S.kills[d.by]||0)+1;
      if(d.by===net.me.id){CC.pop('Abattu !','#f3c623','52px');sfx.play('kill')}else msg(pname(d.id)+(d.by?' abattu par '+pname(d.by):' s\'est écrasé'));
      checkWin()}}
  function checkWin(){if(S.ended)return;var top=null;Object.keys(S.kills).forEach(function(k){if(S.kills[k]>=5)top=k});if(top||S.time>=S.limit)endOnline()}
  function endOnline(){S.ended=true;CC.stop();var rows=net.players.map(function(p){return [p.id,p.name,S.kills[p.id]||0,(S.deaths&&S.deaths[p.id])||0]}).sort(function(a,b){return b[2]-a[2]});
    var win=rows[0]&&rows[0][0]===net.me.id&&rows[0][2]>0;if(win){C_win();sfx.play('win')}else sfx.play('lose');
    CC.over(win?'Tu gagnes le combat !':'Fin du combat','<table class="pl-res">'+rows.map(function(r,i){return '<tr><td>'+(i+1)+'.</td><td>'+esc(r[1]||'?')+(r[0]===net.me.id?' (toi)':'')+'</td><td><b>'+r[2]+'</b> abattus</td></tr>'}).join('')+'</table>',net.isHost?'Revanche':false,net.isHost?function(){net.relay({t:'pl-go',seed:1});goOnline(CC)}:null)}
  function C_win(){CC.win()}

  function endLocal(ok,title,txt){var C=CC;C.stop();S.ended=true;
    if(S.mode==='niveaux'){if(ok){sfx.play('win');var nx=Math.min(LV.length-1,S.lv+1);if(S.lv+1>unl())PP.store('plane-lv',Math.min(LV.length-1,S.lv+1));if(S.lv===LV.length-1)C.win();
        var last=S.lv===LV.length-1;C.over(last?'Toutes les missions réussies !':'Mission réussie !',txt+(last?'<br>Tu es un vrai as du ciel.':''),last?'Rejouer':'Mission suivante',function(){if(!last)S.lv=nx;startGame(C);C.go()})}
      else{sfx.play('lose');C.over(title,txt,'Réessayer',function(){startGame(C);C.go()})}}
    else if(S.mode==='libre'){var nb=C.best('pts',S.score);if(S.score>=1500)C.win();C.over(title,'Score : <b>'+S.score+'</b>'+(nb?' · nouveau record !':''),'Redécoller',function(){startGame(C);C.go()})}
    else if(S.mode==='bot'){if(ok){C.win();sfx.play('win')}else sfx.play('lose');C.over(ok?'Victoire !':'Défaite…','Toi <b>'+S.score+'</b> – <b>'+S.foe+'</b> ordi','Revanche',function(){startGame(C);C.go()})}}

  /* pouvoirs d'admin (pouvoirs.js) */
  function pv(k){return !!PP.pouv&&PP.pouv.on('plane',k)}
  function die(C,why,by){var me=S.me;if(!me.alive)return;if(pv('god')){me.hp=100;var gy=ground(me.x,me.z)+3;if(me.y<gy){me.y=gy;me.pitch=Math.max(me.pitch,.35)}return}me.alive=false;me.mesh.visible=false;boom(me.x,me.y,me.z,true);sfx.play('crash');C.shake(10);
    if(S.mode==='niveaux'){setTimeout(function(){if(S.ended||CC.mode!=='niveaux')return;endLocal(false,why,'La mission « '+LV[S.lv].n+' » a raté. Retente ta chance !')},1200)}
    else if(S.mode==='libre'){setTimeout(function(){if(!S.ended)endLocal(false,why,'')},1000)}
    else if(S.mode==='bot'){S.foe+=1;msg(why);if(S.foe>=3){setTimeout(function(){if(!S.ended)endLocal(false)},1000)}else setTimeout(function(){respawnMe()},2200)}
    else if(S.mode==='online'){var killer=by&&by!=='bot'&&by!=='me'?by:null;net.relay({t:'pl-k',id:net.me.id,by:killer});if(killer)S.kills[killer]=(S.kills[killer]||0)+1;checkWin();S.deaths=S.deaths||{};S.deaths[net.me.id]=(S.deaths[net.me.id]||0)+1;msg(why);setTimeout(function(){if(!S.ended&&CC.running){spawnOnline();msg('')}},3000)}}
  function respawnMe(){var me=S.me;me.x=150;me.z=330;me.y=110;me.yaw=0;me.pitch=0;me.roll=0;me.hp=100;me.alive=true;me.inv=2;me.mesh.visible=true;msg('')}

  PP.arcade({id:'plane',three:true,
    setup:function(C){CC=C;PP.ag.three(C);if(!W){var sc=C.scene;while(sc.children.length)sc.remove(sc.children[0]);
        sc.background=null;var sun=D3.eclaire(C.R,sc,{p:[400,560,-620],amb:.75,i:2.3,env:.45});sun.castShadow=false;
        sc.fog=new THREE.Fog(0xcfe8f7,700,2700);W=buildWorld(sc);C.cam.near=.5;C.cam.far=5000;C.cam.fov=60;C.cam.updateProjectionMatrix()}
      S=S||{};var lv=S.lv;fresh(C);if(lv!=null)S.lv=lv;camSnap(C);ctrlText(C);
      if(C.mode==='online')C.listen(function(m){onNet(C,m)});
      intro(C)},
    start:function(C){startGame(C)},
    close:function(){if(S)S.mdown=false},
    mouse:function(C,t,x,y,e){if(!S||!e||e.pointerType!=='mouse'||!DESK)return;if(t==='move'){var nm=[x/960,y/540];if(S.mouse&&Math.hypot(nm[0]-S.mouse[0],nm[1]-S.mouse[1])>.004)S.mOn=true;S.mouse=nm}else if(t==='down'&&C.running)S.mdown=true;else if(t==='up')S.mdown=false},
    step:function(C,dt){var k=C.keys,me=S.me;S.time+=dt;
      /* pilotage */
      var tx=0,ty=0;
      if(S.mOn&&S.mouse){var dx=S.mouse[0]-.5,dy=S.mouse[1]-.55;dx=Math.abs(dx)<.06?0:dx-Math.sign(dx)*.06;dy=Math.abs(dy)<.06?0:dy-Math.sign(dy)*.06;tx=cl(-dx*3.2,-1,1);ty=cl(-dy*3.4,-1,1)}
      var kl=k.ArrowLeft||k.KeyA,kr=k.ArrowRight||k.KeyD,ku=k.ArrowUp||k.KeyW,kd=k.ArrowDown||k.KeyS;if(kl||kr||ku||kd)S.mOn=false;
      if(kl)tx=1;if(kr)tx=-1;if(ku)ty=1;if(kd)ty=-1;
      var hb=backHome(me);if(hb!=null){tx=hb;msg('Limite de la carte : demi-tour');S.limMsg=1}else if(S.limMsg){S.limMsg=0;msg('')}
      if(pv('boost'))me.boost=1;var bo=(k.ShiftLeft||k.ShiftRight)&&me.boost>.05;me.boost=cl(me.boost+(bo?-dt*.35:dt*.18),0,1);
      var targets=S.bots.concat(S.balls).concat(Object.keys(S.rem).map(function(i){return S.rem[i]}));
      if(me.alive){var px=me.x,py=me.y,pz=me.z;fly(me,tx,ty,bo,dt);me.vx=(me.x-px)/dt;me.vy=(me.y-py)/dt;me.vz=(me.z-pz)/dt;me.cd-=dt;me.inv-=dt;
        if(k.Space||S.mdown)shoot(me,'me',targets);
        if(me.y<ground(me.x,me.z)+1.4)die(C,me.y<1.5&&hgt(me.x,me.z)<0?'Plouf ! Dans l\'eau':'Crash contre le relief');
        me.mesh.visible=me.inv>0?((S.time*10|0)%2===0):true}
      /* caméra de poursuite */
      var p=me,cx=p.x+Math.sin(p.yaw)*16*Math.cos(p.pitch*.6),cy=p.y+4.8-Math.sin(p.pitch*.6)*12,cz=p.z+Math.cos(p.yaw)*16*Math.cos(p.pitch*.6);
      C.cam.position.lerp(new THREE.Vector3(cx,Math.max(cy,ground(cx,cz)+2),cz),Math.min(1,dt*(me.alive?5:1)));C.cam.lookAt(p.x-Math.sin(p.yaw)*6,p.y+1.5+Math.sin(p.pitch)*6,p.z-Math.cos(p.yaw)*6);
      W.sky.position.copy(C.cam.position);if(W_EAU)W_EAU.uniforms.t.value=S.time*1.6;var PQ=S.me.mesh.userData.pilote;if(PQ){PQ.head.rotation.y=S.me.roll*.7;PQ.head.rotation.x=S.me.pitch*.4;PQ.torso.rotation.z=S.me.roll*.12}
      /* bots */
      S.bots.forEach(function(b){if(!b.alive){b.rt-=dt;if(S.mode==='bot'&&b.rt<=0&&!S.ended){b.alive=true;b.hp=100;var ra=Math.random()*6.28;b.x=cl(me.x+Math.sin(ra)*480,-LIM+200,LIM-200);b.z=cl(me.z+Math.cos(ra)*480,-LIM+200,LIM-200);b.y=cl(me.y+(Math.random()-.3)*70,ground(b.x,b.z)+50,240);b.yaw=Math.atan2(b.x-me.x,b.z-me.z);b.st=null;b.mesh.visible=true}return}
        var px=b.x,py=b.y,pz=b.z;botStep(b,dt,me.alive?me:{x:0,y:100,z:0,alive:false});b.vx=(b.x-px)/dt;b.vy=(b.y-py)/dt;b.vz=(b.z-pz)/dt;
        if(b.y<ground(b.x,b.z)+1.2)downBot(C,b,false)});
      /* joueurs distants : on glisse vers leur dernière position connue */
      Object.keys(S.rem).forEach(function(id){var o=S.rem[id];if(!o.alive)return;o.tx+=o.vx*dt;o.ty+=o.vy*dt;o.tz+=o.vz*dt;var f=Math.min(1,dt*10);o.x+=(o.tx-o.x)*f;o.y+=(o.ty-o.y)*f;o.z+=(o.tz-o.z)*f;o.mesh.position.set(o.x,o.y,o.z);o.mesh.rotation.set(o.pitch,o.yaw,o.roll,'YXZ');o.mesh.userData.prop.rotation.z+=dt*45});
      if(S.mode==='online'){S.sendT-=dt;if(S.sendT<=0){S.sendT=1/14;net.relay({t:'pl-s',id:net.me.id,a:me.alive?1:0,h:Math.round(me.hp),p:[r1(me.x),r1(me.y),r1(me.z),Math.round(me.yaw*100)/100,Math.round(me.pitch*100)/100,Math.round(me.roll*100)/100,r1(me.vx||0),r1(me.vy||0),r1(me.vz||0)]})}}
      /* balles */
      for(var i=S.bul.length-1;i>=0;i--){var b=S.bul[i],ox=b.x,oy=b.y,oz=b.z;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.t-=dt;b.m.position.set(b.x,b.y,b.z);var gone=b.t<=0||b.y<ground(b.x,b.z);
        if(!gone&&b.own==='me'){S.bots.forEach(function(t){if(!gone&&t.alive&&segHit(b,ox,oy,oz,b.x,b.y,b.z,t,4)){gone=true;t.hp-=10;t.evade=.8;t.ev=Math.random()<.5?1:-1;boom(b.x,b.y,b.z);sfx.play('hit');if(t.hp<=0)downBot(C,t,true)}});
          S.balls.forEach(function(t){if(!gone&&t.alive&&segHit(b,ox,oy,oz,b.x,b.y,b.z,t,4)){gone=true;t.alive=false;S.dyn.remove(t.m);boom(t.x,t.y,t.z);sfx.play('pickup');C.pop('POP !','#ff5fa2','40px')}});
          Object.keys(S.rem).forEach(function(id){var t=S.rem[id];if(!gone&&t.alive&&segHit(b,ox,oy,oz,b.x,b.y,b.z,t,4)){gone=true;boom(b.x,b.y,b.z);sfx.play('hit')}})}
        else if(!gone&&me.alive&&me.inv<=0&&b.own!=='me'&&segHit(b,ox,oy,oz,b.x,b.y,b.z,me,3.4)){gone=true;var dmg=b.own==='bot'?(S.mode==='niveaux'?[5,7,9][LV[S.lv].lvl||0]:8):9;me.hp-=dmg;boom(b.x,b.y,b.z);sfx.play('hurt');C.shake(4);
          if(me.hp<=0)die(C,S.mode==='online'?'Abattu par '+pname(b.own):'Abattu !',b.own)}
        if(gone){S.dyn.remove(b.m);b.m.visible=false;S.bpool.push(b.m);S.bul.splice(i,1)}}
      /* effets */
      for(i=S.fx.length-1;i>=0;i--){var f=S.fx[i];f.t+=dt;f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;var u=f.t/f.life;f.m.scale.setScalar(f.smoke?1+u*3:1-u*.6);f.m.material.opacity=(f.smoke?.6:1)*(1-u);if(u>=1){S.dyn.remove(f.m);S.fx.splice(i,1)}}
      /* anneaux et ballons */
      S.rings.forEach(function(r){if(r.done)return;r.m.rotation.z+=dt*.6;if(me.alive&&Math.hypot(me.x-r.x,me.y-r.y,me.z-r.z)<8.6){r.done=true;r.alive=false;r.m.material.color.setHex(0x3fe09a);r.m.material.emissive.setHex(0x0a4a2a);sfx.play('win');
        if(S.mode==='libre'){S.score+=100;S.fuel+=5;C.pop('+100 · +5 s','#f3c623','40px');moreRing()}else C.pop('Anneau !','#f3c623','40px');setTimeout(function(){S.dyn.remove(r.m)},700)}});
      S.balls.forEach(function(o){if(!o.alive)return;o.ph+=dt;o.y=o.y0+Math.sin(o.ph)*2;o.m.position.y=o.y;o.m.rotation.y+=dt*.5});
      /* flèche vers l'objectif le plus proche */
      var obj=null,od=1e9;S.rings.concat(S.balls,S.bots).forEach(function(o){if(o.done||o.alive===false)return;var d=Math.hypot(o.x-me.x,o.y-me.y,o.z-me.z);if(d<od){od=d;obj=o}});
      if(S.mode==='online')Object.keys(S.rem).forEach(function(id){var o=S.rem[id];if(!o.alive)return;var d=Math.hypot(o.x-me.x,o.y-me.y,o.z-me.z);if(d<od){od=d;obj=o}});
      S.arrow.visible=!!obj&&me.alive&&od>30;if(S.arrow.visible){S.arrow.position.set(me.x-Math.sin(me.yaw)*14,me.y+3.4,me.z-Math.cos(me.yaw)*14);S.arrow.lookAt(obj.x,obj.y,obj.z);S.arrow.material.color.setHex(obj.bot||obj.id?0xff4a3a:obj.m&&obj.m.children&&obj.m.children.length?0xff5fa2:0xf3c623)}
      /* règles de chaque mode */
      var hud='';
      if(S.mode==='niveaux'){var L=LV[S.lv],rl=S.rings.filter(function(r){return !r.done}).length,bl=S.balls.filter(function(b){return b.alive}).length,el=S.bots.filter(function(b){return b.alive}).length,left=Math.max(0,L.time-S.time);
        hud='<span>Mission <b>'+(S.lv+1)+'/'+LV.length+'</b></span>'+(L.rings?'<span>Anneaux <b>'+(L.rings-rl)+'/'+L.rings+'</b></span>':'')+(L.balloons?'<span>Ballons <b>'+(L.balloons-bl)+'/'+L.balloons+'</b></span>':'')+(L.bots?'<span>Ennemis <b>'+el+'</b></span>':'')+'<span>Temps <b>'+Math.ceil(left)+' s</b></span>';
        if(!S.ended&&me.alive&&!rl&&!bl&&!el)endLocal(true,'','Réussie en <b>'+Math.round(S.time)+' s</b>, avec '+Math.round(me.hp)+' % de vie.');
        else if(!S.ended&&left<=0&&me.alive){me.alive=false;endLocal(false,'Temps écoulé','Il fallait finir en '+L.time+' s. Retente !')}}
      else if(S.mode==='libre'){S.fuel-=dt;hud='<span>Score <b>'+S.score+'</b></span><span>Carburant <b>'+Math.max(0,Math.ceil(S.fuel))+' s</b></span><span>Altitude <b>'+Math.round(me.y-ground(me.x,me.z))+' m</b></span>';if(S.fuel<=0&&me.alive&&!S.ended){me.alive=false;endLocal(false,'Plus de carburant','')}}
      else if(S.mode==='bot'){hud='<span>Toi <b>'+S.score+'</b></span><span>Ordi <b>'+S.foe+'</b></span><span>Premier à <b>3</b></span>'}
      else if(S.mode==='online'){var ks=net.players.map(function(p,i){return '<span style="color:#'+PCOL[i%6][0].toString(16).padStart(6,'0')+'">'+esc((p.id===net.me.id?'Toi':p.name)||'?')+' <b>'+(S.kills[p.id]||0)+'</b></span>'}).join('');hud=ks+'<span>Temps <b>'+Math.max(0,Math.ceil(S.limit-S.time))+' s</b></span>';if(S.time>=S.limit)checkWin()}
      S.hudT-=dt;if(S.hudT<=0){S.hudT=.2;C.hud(hud)}},
    draw:function(C){if(!S)return;bars();drawRadar();C.R.render(C.scene,C.cam)}});

  function downBot(C,b,byMe){if(!b.alive)return;b.alive=false;b.mesh.visible=false;boom(b.x,b.y,b.z,true);sfx.play('kill');if(byMe){C.pop('Abattu !','#f3c623','52px');C.shake(6)}
    if(S.mode==='bot'){if(byMe)S.score++;b.rt=2.5;if(S.score>=3)setTimeout(function(){if(!S.ended)endLocal(true)},900)}}

  /* choix de mission dans l'écran de départ */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pl-lv]');if(!b||!S||!CC)return;e.preventDefault();S.lv=+b.dataset.plLv;intro(CC)},true);
})();

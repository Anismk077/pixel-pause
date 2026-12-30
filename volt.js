/* Pixel Pause — Voltige : jeu de mouvement en 3D. Sprint, double saut, course sur les murs, saut de mur,
   glissade, grappin, escalade des rebords. Trois armes (inventaire 1-2-3), des cibles à exploser ou des zombies.
   Grande ville avec mini-carte. Pas de barre de vie : un zombie qui te touche te fait perdre des points. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,V=null,BOX=[],RND;
  function rng(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
  /* v95 : les armes de Zone Morte (mêmes modèles, mêmes dégâts) */
  var K=PP.fpsKit,WK=['pistol','smg','shotgun','rifle','sniper','rocket'],WEAP=WK.map(function(k){var g=K.GUNS[k];return {k:k,n:g.n,cd:k==='rocket'?1:Math.max(.06,g.rate),mag:k==='rocket'?4:g.mag,rl:Math.min(2,g.rel),dmg:g.dmg,sp:g.spread*.8,pel:g.pel,auto:g.auto,kick:Math.min(1.2,.2+g.kick*7),climb:g.kick*.35,rk:!!g.rk}}),RKT=WEAP[5];
  var G=26,JV=8.6,WALK=7.6,SPR=11.8,ACC=70,AIR=22,FRIC=11,R=.36;
  function lam(c,o){return new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}))}
  /* v51 : figures et combo. Chaque figure (mur, balancement, glissade, tremplin…) monte le multiplicateur, qui retombe au bout de 5 s. */
  function trick(C,n,pts){if(n!==V.trickN||!V.combo)V.combo=Math.min(5,(V.combo||0)+1);V.comboT=5;V.score+=pts;V.trickN=n}
  /* point d'accroche du grappin : là où on vise, sinon le premier bâtiment trouvé un peu plus haut (aide à la visée) */
  function anchor(C,assist){var o=C.cam.position,q=C.cam.quaternion,tr=assist?[[0,0],[.2,0],[.4,0],[.2,.28],[.2,-.28],[.62,0],[.45,.45],[.45,-.45],[.9,0]]:[[0,0]];
    for(var i=0;i<tr.length;i++){var d=new THREE.Vector3(Math.tan(tr[i][1]),Math.tan(tr[i][0]),-1).normalize().applyQuaternion(q),r=rayWorld(o,d,110);
      if(r.b&&!r.b.pad&&r.t<110&&r.t>2.5){var pt=o.clone().addScaledVector(d,r.t);if(i===0||pt.y>V.pos.y+5)return pt}}return null}
  function release(C){if(!V.grap)return;var v=V.vel;if(V.gMode==='s'&&v.length()>13){trick(C,'BALANCEMENT',100);v.multiplyScalar(1.08);v.y+=2.5}V.grap=null;V.jumps=Math.min(V.jumps,1);inv()}
  function skyTex(){var c=document.createElement('canvas');c.width=4;c.height=256;var g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#5b8fd0');gr.addColorStop(.45,'#b9cfe0');gr.addColorStop(.62,'#f0d9b5');gr.addColorStop(1,'#f0d9b5');g.fillStyle=gr;g.fillRect(0,0,4,256);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
  function winTex(base,lit){var c=document.createElement('canvas');c.width=64;c.height=128;var g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,64,128);
    for(var y=6;y<128;y+=16)for(var x=5;x<64;x+=15){g.fillStyle=Math.random()<lit?'#ffe9a8':'rgba(20,24,40,.55)';g.fillRect(x,y,9,10)}var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
  var AB={};function addBox(sc,x0,y0,z0,x1,y1,z1,mat,wall){BOX.push({x0:x0,y0:y0,z0:z0,x1:x1,y1:y1,z1:z1,wall:!!wall});if(!sc)return;
    /* v57 : les blocs unis (murs rouges, plateformes, tremplins…) sont dessinés ensemble, en une fois par couleur */if(!mat.map&&!mat.transparent){(AB[mat.uuid]||(AB[mat.uuid]={m:mat,L:[]})).L.push([x0,y0,z0,x1,y1,z1]);return null}var m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.castShadow=m.receiveShadow=true;sc.add(m);return m}
  /* ---------- v110 : boîtes instanciées (beaucoup de décor en un seul dessin) ---------- */
  var INST={},UNIT=null;
  function cssHex(c){return '#'+('00000'+(c>>>0).toString(16)).slice(-6)}
  function addBoxI(x0,y0,z0,x1,y1,z1,key,col,coll){if(coll!==false)BOX.push({x0:x0,y0:y0,z0:z0,x1:x1,y1:y1,z1:z1,mc:col!=null?cssHex(col):null});(INST[key]||(INST[key]=[])).push([x0,y0,z0,x1,y1,z1,col==null?0xffffff:col])}
  function flushAB(sc,extra){var o=new THREE.Object3D();(extra||[]).forEach(function(e){(AB[e[1].uuid]||(AB[e[1].uuid]={m:e[1],L:[],ns:1})).L.push(e[0])});Object.keys(AB).forEach(function(k){var A=AB[k],im=new THREE.InstancedMesh(UNIT||(UNIT=new THREE.BoxGeometry(1,1,1)),A.m,A.L.length);
    A.L.forEach(function(b,i){o.position.set((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2);o.scale.set(Math.max(.01,b[3]-b[0]),Math.max(.01,b[4]-b[1]),Math.max(.01,b[5]-b[2]));o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=!A.ns;im.receiveShadow=true;sc.add(im)});AB={}}
  function flushInst(sc,mats){var o=new THREE.Object3D(),c=new THREE.Color();Object.keys(INST).forEach(function(k){var L=INST[k];if(!L.length)return;var im=new THREE.InstancedMesh(UNIT||(UNIT=new THREE.BoxGeometry(1,1,1)),mats[k]||mats.def,L.length);
      L.forEach(function(b,i){o.position.set((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2);o.scale.set(Math.max(.01,b[3]-b[0]),Math.max(.01,b[4]-b[1]),Math.max(.01,b[5]-b[2]));o.updateMatrix();im.setMatrixAt(i,o.matrix);c.set(b[6]);im.setColorAt(i,c)});
      im.castShadow=k!=='sol';im.receiveShadow=true;sc.add(im)});INST={}}
  /* ---------- v110 : vraies voitures en 3D (carrosserie profilée, vitres, roues avec jantes, phares, pare-chocs) ---------- */
  function mergeG(list){var pos=[],nor=[],col=[],c=new THREE.Color(),hasC=list.some(function(it){return it[2]!=null});
    list.forEach(function(it){var g=it[0].index?it[0].toNonIndexed():it[0].clone();g.applyMatrix4(it[1]);var p=g.attributes.position.array,n=g.attributes.normal.array;for(var i=0;i<p.length;i++){pos.push(p[i]);nor.push(n[i])}
      if(hasC){c.set(it[2]==null?0xffffff:it[2]);for(var j=0;j<p.length/3;j++)col.push(c.r,c.g,c.b)}g.dispose()});
    var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));if(hasC)G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.computeBoundingSphere();return G}
  function M4(x,y,z,rx,ry,rz,sx,sy,sz){var o=new THREE.Object3D();o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.scale.set(sx||1,sy||1,sz||1);o.updateMatrix();return o.matrix.clone()}
  /* profils vus de côté (x = avant), hauteur du toit, empattement */
  var CARS={
    citadine:{n:'citadine',L:3.7,W:1.72,H:1.5,wf:1.2,wr:-1.22,low:[[1.85,.34],[1.87,.62],[1.7,.78],[1.0,.9],[-1.62,.98],[-1.85,.94],[-1.87,.42]],cab:[[1.02,.9],[.22,1.47],[-1.3,1.47],[-1.66,.98]]},
    berline:{n:'berline',L:4.5,W:1.82,H:1.45,wf:1.45,wr:-1.42,low:[[2.25,.34],[2.27,.6],[2.1,.76],[1.05,.88],[-1.6,.96],[-2.22,.93],[-2.27,.44]],cab:[[1.0,.88],[.15,1.42],[-.95,1.42],[-1.65,.96]]},
    break:{n:'break',L:4.6,W:1.82,H:1.5,wf:1.5,wr:-1.45,low:[[2.3,.34],[2.32,.6],[2.15,.76],[1.1,.88],[-2.2,.97],[-2.3,.92],[-2.32,.44]],cab:[[1.05,.88],[.2,1.47],[-2.05,1.47],[-2.22,.97]]},
    van:{n:'van',L:4.9,W:1.98,H:2.0,wf:1.65,wr:-1.6,low:[[2.45,.36],[2.47,.7],[2.3,.92],[1.7,1.04],[-2.4,1.06],[-2.47,1.0],[-2.47,.46]],cab:[[1.72,1.04],[1.05,1.95],[-2.42,1.98],[-2.45,1.06]],van:1},
    pickup:{n:'pickup',L:5.0,W:1.95,H:1.75,wf:1.6,wr:-1.6,low:[[2.5,.4],[2.52,.72],[2.35,.92],[1.25,1.02],[-2.45,1.04],[-2.52,1.0],[-2.52,.5]],cab:[[1.2,1.02],[.62,1.72],[-.45,1.72],[-.55,1.02]],bed:1}};
  var CKINDS=['citadine','citadine','berline','berline','break','van','pickup'],CARGEO={},CARMAT=null;
  function carMats(){if(!CARMAT)CARMAT={body:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.32,metalness:.25}),rest:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.15})};return CARMAT}
  function carGeo(kind){if(CARGEO[kind])return CARGEO[kind];var D=CARS[kind],L=D.L,W=D.W,r=.43,body=[],rest=[],I=new THREE.Matrix4();
    var s=new THREE.Shape(),y0=.26;s.moveTo(-L/2,y0);[D.wr,D.wf].forEach(function(w){s.lineTo(w-r,y0);s.lineTo(w-r,.32);s.absarc(w,.32,r,Math.PI,0,true);s.lineTo(w+r,y0)});s.lineTo(L/2,y0);D.low.forEach(function(p){s.lineTo(p[0],p[1])});s.closePath();
    var lg=new THREE.ExtrudeGeometry(s,{depth:W-.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:2,curveSegments:10});lg.translate(0,0,-(W-.12)/2);body.push([lg,I,null]);
    var cs=new THREE.Shape();cs.moveTo(D.cab[0][0],D.cab[0][1]);D.cab.slice(1).forEach(function(p){cs.lineTo(p[0],p[1])});cs.closePath();
    var cw=W-.3,cg=new THREE.ExtrudeGeometry(cs,{depth:cw,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1});cg.translate(0,0,-cw/2);
    var top=D.cab[1][1],rx0=D.cab[2][0],rx1=D.cab[1][0];
    if(D.van){body.push([cg,I,null]);/* fourgon : carrosserie pleine, vitres posées dessus */
      var ws=new THREE.Shape();ws.moveTo(D.cab[0][0]-.02,D.cab[0][1]+.06);ws.lineTo(D.cab[1][0]+.06,D.cab[1][1]-.1);ws.lineTo(D.cab[1][0]-.05,D.cab[1][1]-.1);ws.lineTo(D.cab[0][0]-.15,D.cab[0][1]+.06);ws.closePath();
      var wg=new THREE.ExtrudeGeometry(ws,{depth:cw+.08,bevelEnabled:false});wg.translate(0,0,-(cw+.08)/2);rest.push([wg,I,0x1c2a3a]);
      [-1,1].forEach(function(sd){rest.push([new THREE.BoxGeometry(.9,.5,.02),M4(.75,1.45,sd*(cw/2+.035)),0x1c2a3a])})}
    else{rest.push([cg,I,0x1c2a3a]);
      body.push([new THREE.BoxGeometry(rx1-rx0+.12,.07,cw+.1),M4((rx0+rx1)/2,top+.02,0),null]);
      /* montants : avant, milieu, arrière */
      [-1,1].forEach(function(sd){var zz=sd*(cw/2+.03);body.push([new THREE.BoxGeometry(.09,top-D.cab[0][1],.05),M4((rx0+rx1)/2+.05,(top+D.cab[0][1])/2,zz),null]);
        var a=D.cab[0],b=D.cab[1],dx=b[0]-a[0],dy=b[1]-a[1],ln=Math.hypot(dx,dy);body.push([new THREE.BoxGeometry(ln,.07,.05),M4((a[0]+b[0])/2,(a[1]+b[1])/2,zz,0,0,Math.atan2(dy,dx)),null]);
        var c2=D.cab[2],d2=D.cab[3],ex=d2[0]-c2[0],ey=d2[1]-c2[1],l2=Math.hypot(ex,ey);body.push([new THREE.BoxGeometry(l2,.08,.05),M4((c2[0]+d2[0])/2,(c2[1]+d2[1])/2,zz,0,0,Math.atan2(ey,ex)),null])})}
    if(D.bed){/* benne du pick-up */[-1,1].forEach(function(sd){body.push([new THREE.BoxGeometry(1.9,.42,.08),M4(-1.55,1.22,sd*(W/2-.08)),null])});body.push([new THREE.BoxGeometry(.08,.42,W-.1),M4(-2.47,1.22,0),null]);rest.push([new THREE.BoxGeometry(1.85,.04,W-.25),M4(-1.55,1.05,0),0x2a2724])}
    var fx=D.low[0][0],rxp=D.low[D.low.length-1][0],hy=D.low[1][1];
    [-1,1].forEach(function(sd){var zz=sd*(W/2-.3);
      rest.push([new THREE.BoxGeometry(.08,.13,.34),M4(fx+.01,hy-.02,zz),0xfff4cf]);/* phares */
      rest.push([new THREE.BoxGeometry(.08,.12,.32),M4(rxp-.01,hy+.04,zz),0xd81e10]);/* feux arrière */
      rest.push([new THREE.BoxGeometry(.06,.06,.2),M4(fx+.02,hy-.16,sd*(W/2-.12)),0xf3a020]);/* clignotants */
      rest.push([new THREE.BoxGeometry(.16,.1,.12),M4(D.cab[0][0]-.08,D.cab[0][1]+.07,sd*(W/2+.06)),0x1a1a1e]);/* rétros */
      /* poignées */rest.push([new THREE.BoxGeometry(.18,.03,.03),M4(D.cab[0][0]-.45,D.cab[0][1]-.06,sd*(W/2+.0)),0xb8bcc2])});
    rest.push([new THREE.BoxGeometry(.14,.2,W-.02),M4(fx+.02,.34,0),0x232326]);rest.push([new THREE.BoxGeometry(.14,.2,W-.02),M4(rxp-.02,.36,0),0x232326]);/* pare-chocs */
    rest.push([new THREE.BoxGeometry(.05,.16,W*.42),M4(fx+.03,hy-.06,0),0x18181b]);/* calandre */
    rest.push([new THREE.BoxGeometry(.03,.12,.42),M4(fx+.1,.36,0),0xf1ece2]);rest.push([new THREE.BoxGeometry(.03,.12,.42),M4(rxp-.1,.38,0),0xf1ece2]);/* plaques */
    rest.push([new THREE.BoxGeometry(L-.6,.08,W+.02),M4(0,.3,0),0x1c1c20]);/* bas de caisse */
    CARGEO[kind]={body:mergeG(body),rest:mergeG(rest),D:D};return CARGEO[kind]}
  var WHEELG=null;function wheelGeo(){if(WHEELG)return WHEELG;var R=Math.PI/2;WHEELG=mergeG([[new THREE.CylinderGeometry(.34,.34,.24,18),M4(0,0,0,R),0x161618],[new THREE.CylinderGeometry(.21,.21,.26,14),M4(0,0,0,R),0xb8bcc4],[new THREE.BoxGeometry(.36,.05,.27),M4(0,0,0),0x7a7e86],[new THREE.BoxGeometry(.05,.36,.27),M4(0,0,0),0x7a7e86],[new THREE.CylinderGeometry(.06,.06,.28,8),M4(0,0,0,R),0x3a3a40]]);return WHEELG}
  function wheelSpots(D){var W=D.W;return [[D.wf,W/2-.14],[D.wf,-W/2+.14],[D.wr,W/2-.14],[D.wr,-W/2+.14]]}
  var CARCOL=[0xe2361b,0x3fa9ff,0xf3c623,0xf1ece2,0x2a2a30,0x3fbf6a,0x8a8f99,0xa46cf0,0x1f4e8c,0xc8ccd2,0x7a1f1a,0xf08a3a];
  /* ---------- v110 : quartiers autour du centre (port, chantier, grand parc, zone industrielle) ---------- */
  var DZN={centre:'CENTRE-VILLE',ville:'LES QUARTIERS',port:'LE PORT',chantier:'LE CHANTIER',parc:'LE GRAND PARC',usine:'LA ZONE INDUSTRIELLE'};
  function district(bx,bz,N){var m=(N-1)/2,dc=Math.max(Math.abs(bx-m),Math.abs(bz-m));if(dc<=1)return 'centre';if(bx<=1)return 'port';if(bx>=N-2)return 'chantier';if(bz<=1)return 'parc';if(bz>=N-2)return 'usine';return 'ville'}
  function districtAt(x,z){var G=V.G;if(!G)return 'ville';var bx=Math.floor((x-G.S0)/(G.BS+G.ST)),bz=Math.floor((z-G.S0)/(G.BS+G.ST));bx=Math.max(0,Math.min(G.N-1,bx));bz=Math.max(0,Math.min(G.N-1,bz));return district(bx,bz,G.N)}
  var CONTC=[0xc0392b,0x2e86c1,0xd68910,0x27ae60,0x7d3c98,0xe2361b,0x3fa9ff,0xf3c623,0x5d6d7e,0x117a65];
  function buildDistrict(sc,dz,x0,z0,BS,bx,bz,parks,M){var R=RND,x1=x0+BS,z1=z0+BS;
    var gcol={port:0x9b978e,chantier:0xa48c68,parc:0x5f8f3e,usine:0x7e7b75}[dz];addBoxI(x0,.12,z0,x1,.16,z1,'sol',gcol,false);V.mapZ.push([x0,z0,BS,BS,cssHex(gcol)]);
    if(dz==='port'){/* conteneurs empilés (on grimpe dessus), et des portiques jaunes géants */
      var rows=[[1,6.6],[7.4,13],[13.8,17.2]];
      if((bz%4)===1){/* portique de levage */var gx=x0+2,gx2=x1-2;addBoxI(gx,0,z0+1,gx+1.2,26,z0+2.2,'acier',0xf3c623);addBoxI(gx2-1.2,0,z0+1,gx2,26,z0+2.2,'acier',0xf3c623);addBoxI(gx,0,z1-2.2,gx+1.2,26,z1-1,'acier',0xf3c623);addBoxI(gx2-1.2,0,z1-2.2,gx2,26,z1-1,'acier',0xf3c623);
        addBoxI(gx,26,z0+1,gx2,27.4,z0+2.2,'acier',0xf3c623);addBoxI(gx,26,z1-2.2,gx2,27.4,z1-1,'acier',0xf3c623);addBoxI(x0+BS/2-1.5,24.6,z0+1,x0+BS/2+1.5,26,z1-1,'acier',0xe2361b);addBoxI(x0+BS/2-1.2,22.6,z0+BS/2-1,x0+BS/2+1.2,24.6,z0+BS/2+1,'acier',0x2a2a30)}
      rows.forEach(function(rw){for(var cx=x0+1;cx+6<=x1-1;cx+=6.4){if(R()<.18)continue;var st=1+Math.floor(R()*3);for(var s=0;s<st;s++){var y=s*2.6,col=CONTC[Math.floor(R()*CONTC.length)],w=rw[1]-rw[0]>4?2.5:2.5;addBoxI(cx,y,z0+rw[0],cx+6,y+2.55,z0+rw[0]+w,'cont',col)}}});
      for(var b=0;b<4;b++){var bxp=x0+1+R()*(BS-2),bzp=z0+.4;addBoxI(bxp,0,bzp,bxp+.4,.6,bzp+.4,'acier',0x2a2a30)}}
    else if(dz==='chantier'){var kind=(bx*7+bz*3)%3;
      if(kind===0){/* immeuble en construction : dalles et poteaux, on monte à l'intérieur */var fl=6+Math.floor(R()*5),fx0=x0+2,fx1=x1-2,fz0=z0+2,fz1=z1-2;
        for(var f=1;f<=fl;f++){var y=f*4,gap=f%2?[fz0,fz0+3.4]:[fz1-3.4,fz1];addBoxI(fx0,y-.35,gap[0]===fz0?fz0+3.4:fz0,fx1,y,gap[0]===fz0?fz1:fz1-3.4,'beton',0xbdb7ac);addBoxI(fx0,y-.35,gap[0],fx0+4,y,gap[1],'beton',0xbdb7ac)}
        [[fx0,fz0],[fx1-.6,fz0],[fx0,fz1-.6],[fx1-.6,fz1-.6],[(fx0+fx1)/2-.3,fz0],[(fx0+fx1)/2-.3,fz1-.6]].forEach(function(c){addBoxI(c[0],0,c[1],c[0]+.6,fl*4,c[1]+.6,'beton',0x9f998e)});
        /* échafaudage sur une face */for(var f2=1;f2<fl;f2++)addBoxI(fx0-1.6,f2*4-.15,fz0,fx0-.2,f2*4,fz1,'acier',0x3f6fb0)}
      else if(kind===1){/* grue à tour : mât, flèche (on s'y accroche), contrepoids */var mx=x0+BS/2,mz=z0+BS/2,H=48+R()*14,dir=R()<.5?1:-1;
        addBoxI(mx-.9,0,mz-.9,mx+.9,H,mz+.9,'acier',0xf3c623);addBoxI(mx-.8,H,mz-.8,mx+.8,H+2.2,mz+.8,'acier',0x2a2a30);
        if(dir>0){addBoxI(mx-8,H+2.2,mz-.6,mx+34,H+3.2,mz+.6,'acier',0xf3c623);addBoxI(mx-8,H-1,mz-1.2,mx-4,H+2.2,mz+1.2,'beton',0x6a6560)}else{addBoxI(mx-.6,H+2.2,mz-34,mx+.6,H+3.2,mz+8,'acier',0xf3c623);addBoxI(mx-1.2,H-1,mz+4,mx+1.2,H+2.2,mz+8,'beton',0x6a6560)}
        for(var p=0;p<5;p++){var px=x0+1+R()*(BS-4),pz=z0+1+R()*(BS-4);addBoxI(px,0,pz,px+2.6,.8+R()*1.6,pz+1.4,'beton',R()<.5?0x8a6a4a:0xbdb7ac)}}
      else{/* tas de sable, palettes, bungalows de chantier empilés */for(var t=0;t<3;t++){var sx=x0+1+R()*(BS-6),sz=z0+1+R()*(BS-6);addBoxI(sx,0,sz,sx+5,1,sz+5,'beton',0xd8c08a);addBoxI(sx+1,1,sz+1,sx+4,2,sz+4,'beton',0xd8c08a);addBoxI(sx+2,2,sz+2,sx+3,2.6,sz+3,'beton',0xd8c08a)}
        addBoxI(x0+1,0,z1-4,x0+7,2.7,z1-1.5,'cont',0xf1ece2);addBoxI(x0+1,2.7,z1-4,x0+7,5.4,z1-1.5,'cont',0x3fa9ff);addBoxI(x0+7.5,0,z1-4,x0+13.5,2.7,z1-1.5,'cont',0xf1ece2)}
      /* palissade de chantier */addBoxI(x0,0,z0-.15,x1,2.2,z0+.05,'acier',0xf1ece2,false);}
    else if(dz==='parc'){parks.push([x0,z0]);
      var k=(bx*5+bz)%3;
      if(k===0){/* colline en terrasses */var hx=x0+BS/2,hz=z0+BS/2;for(var l=0;l<4;l++){var rr=7-l*1.6;addBoxI(hx-rr,0,hz-rr,hx+rr,1+l*1.1,hz+rr,'herbe',l%2?0x6a9a48:0x5f8f3e)}}
      else if(k===1){/* étang et kiosque à musique */var pond=new THREE.Mesh(new THREE.PlaneGeometry(BS-6,BS-8),M.water);pond.rotation.x=-Math.PI/2;pond.position.set(x0+BS/2,.18,z0+BS/2);sc.add(pond);V.mapZ.push([x0+3,z0+4,BS-6,BS-8,'#4a8fc0']);
        var kx=x0+BS/2,kz=z0+2.5;addBoxI(kx-3,0,kz-1.6,kx+3,.5,kz+1.6,'beton',0xd8cfc0);[[-2.6,-1.3],[2.4,-1.3],[-2.6,1.1],[2.4,1.1]].forEach(function(o){addBoxI(kx+o[0],.5,kz+o[1],kx+o[0]+.2,3.6,kz+o[1]+.2,'acier',0xf1ece2)});addBoxI(kx-3.3,3.6,kz-1.9,kx+3.3,4,kz+1.9,'beton',0xe2361b)}
      else{/* rochers et bancs */for(var rk=0;rk<6;rk++){var rx=x0+1+R()*(BS-4),rz=z0+1+R()*(BS-4),rh=.8+R()*2.6;addBoxI(rx,0,rz,rx+1.4+R()*2,rh,rz+1.4+R()*2,'roche',0x8f8a82)}}
      for(var bn=0;bn<3;bn++){var bxx=x0+1+R()*(BS-3),bzz=z0+1+R()*(BS-2);addBoxI(bxx,.4,bzz,bxx+1.8,.5,bzz+.5,'bois',0x8a5a32);addBoxI(bxx,.5,bzz+.4,bxx+1.8,1,bzz+.5,'bois',0x8a5a32,false)}}
    else if(dz==='usine'){var u=(bx*3+bz*5)%3;
      if(u!==2){/* hangar à toit en dents de scie */var h=8+R()*4,hx0=x0+1,hx1=x1-1,hz0=z0+1,hz1=z1-(u?6:1);var bb=addBox(sc,hx0,0,hz0,hx1,h,hz1,M.hangar);if(bb){bb.material=M.hangar}
        for(var sx2=hx0;sx2<hx1-1;sx2+=3.2){addBoxI(sx2,h,hz0,sx2+1.6,h+1.4,hz1,'acier',0x7a7670);addBoxI(sx2+1.6,h,hz0,sx2+1.75,h+1.4,hz1,'vitre',0x9fc2d8,false)}
        if(u){addBoxI(hx0,0,hz1+1,hx0+6,2.6,hz1+3.6,'cont',CONTC[bx%CONTC.length])}}
      else{/* silos et cheminée */for(var si=0;si<3;si++){var cx=x0+3.5+si*5.2,cz=z0+4.5,sh=14+R()*6;var sl=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,sh,18),M.silo);sl.position.set(cx,sh/2,cz);sl.castShadow=sl.receiveShadow=true;sc.add(sl);var cap=new THREE.Mesh(new THREE.ConeGeometry(2.3,1.2,18),M.silo);cap.position.set(cx,sh+.6,cz);sc.add(cap);BOX.push({x0:cx-1.8,y0:0,z0:cz-1.8,x1:cx+1.8,y1:sh,z1:cz+1.8,mc:'#c8c4bc'})}
        addBoxI(x0+1.3,10,z0+4,x1-1.3,10.6,z0+5,'acier',0x5a5f66);/* passerelle entre silos */
        var chx=x0+BS/2,chz=z1-4.5,chh=42+R()*16,ch=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.3,chh,14),M.chem);ch.position.set(chx,chh/2,chz);ch.castShadow=true;sc.add(ch);BOX.push({x0:chx-1,y0:0,z0:chz-1,x1:chx+1,y1:chh,z1:chz+1,mc:'#e2361b'});
        /* tuyaux */addBoxI(x0+1,6,chz-.4,chx-1,6.8,chz+.4,'acier',0x8a8f99)}}}
  /* ---------- la ville ---------- */
  /* v73 : ville bien plus grande (9×9 pâtés), immeubles bien plus hauts (tours jusqu'à 130 m), trottoirs, marquages, toits détaillés */
  function glassTex(base){var c=document.createElement('canvas');c.width=64;c.height=128;var g=c.getContext('2d');var gr=g.createLinearGradient(0,0,64,128);gr.addColorStop(0,base);gr.addColorStop(1,'#1d2a3a');g.fillStyle=gr;g.fillRect(0,0,64,128);
    g.fillStyle='rgba(255,255,255,.08)';for(var y=0;y<128;y+=8)g.fillRect(0,y,64,1);g.fillStyle='rgba(20,24,30,.7)';for(var x=0;x<64;x+=16)g.fillRect(x,0,2,128);
    for(var y2=2;y2<128;y2+=8)for(var x2=3;x2<64;x2+=16)if(Math.random()<.12){g.fillStyle='rgba(255,233,168,.75)';g.fillRect(x2,y2,12,5)}var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
  function buildCity(C){var sc=C.scene;BOX=[];RND=rng(77);V.grid=null;
    /* v110 : ville agrandie avec 6 quartiers · v57 : 17×17 pâtés (presque deux fois plus grande) */var N=17,BS=18,ST=11,S0=-(N*(BS+ST))/2;V.lim=-S0+6;var L2=V.lim;V.G={N:N,BS:BS,ST:ST,S0:S0};V.mapZ=[];INST={};
    sc.background=skyTex();sc.fog=new THREE.Fog(0xf0d9b5,110,L2*2.6);
    sc.add(new THREE.HemisphereLight(0xfff4e0,0x6a5a4a,1.0));var sun=new THREE.DirectionalLight(0xffe2b8,1.3);sun.position.set(40,90,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;var sc2=sun.shadow.camera;sc2.left=sc2.bottom=-70;sc2.right=sc2.top=70;sc2.far=320;sc.add(sun);sc.add(sun.target);V.sun=sun;
    /* sol : asphalte + lignes */
    var gtx=document.createElement('canvas');gtx.width=gtx.height=256;var gg=gtx.getContext('2d');gg.fillStyle='#38373d';gg.fillRect(0,0,256,256);for(var i=0;i<900;i++){gg.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.06)';gg.fillRect(Math.random()*256,Math.random()*256,2,2)}
    var gt=new THREE.CanvasTexture(gtx);gt.wrapS=gt.wrapT=THREE.RepeatWrapping;var GS=L2*2+80;gt.repeat.set(GS/8,GS/8);gt.colorSpace=THREE.SRGBColorSpace;
    var ground=new THREE.Mesh(new THREE.PlaneGeometry(GS,GS),new THREE.MeshLambertMaterial({map:gt}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;sc.add(ground);
    var lineM=new THREE.MeshBasicMaterial({color:0xe8dcc0}),walkM=lam(0x8d8a86),curbM=lam(0xb9b4ac);
    var dash=[];for(var li=0;li<=N;li++){var c0=S0+li*(BS+ST);for(var a0=S0;a0<-S0;a0+=6){dash.push([c0,a0+3,0]);dash.push([a0+3,c0,1])}}
    var dm=new THREE.InstancedMesh(new THREE.PlaneGeometry(.22,2.6),lineM,dash.length),dO=new THREE.Object3D();dash.forEach(function(d,i){dO.position.set(d[0],.03,d[1]);dO.rotation.set(-Math.PI/2,0,d[2]?Math.PI/2:0);dO.updateMatrix();dm.setMatrixAt(i,dO.matrix)});sc.add(dm);
    var mats=['#c9b79a','#9fb3c8','#d29a7a','#b5c2a0','#e0c98a','#a99ab8','#d8cfc0','#b98f78'].map(function(c){return new THREE.MeshLambertMaterial({map:winTex(c,.25)})}),
      glass=['#4f7aa8','#5e8f9a','#6a7fa0','#3f6a8a'].map(function(c){return new THREE.MeshLambertMaterial({map:glassTex(c)})}),
      roof=lam(0x5a5560),trim=lam(0x2e2b30),wallM=lam(0xe2361b),plat=lam(0xf1ece2),ramp=lam(0x3fa9ff),tank=lam(0x8a6a4a),ant=lam(0xd8d2c8),redL=new THREE.MeshBasicMaterial({color:0xff3b2a});
    var contTx=(function(){var c=document.createElement('canvas');c.width=64;c.height=32;var g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,64,32);for(var x=0;x<64;x+=4){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x,0,1.5,32)}g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,64,2);g.fillRect(0,30,64,2);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
    var DM={def:lam(0xffffff),sol:lam(0xffffff),acier:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.55,metalness:.35}),cont:lam(0xffffff,{map:contTx}),beton:lam(0xffffff),herbe:lam(0xffffff),roche:lam(0xffffff),bois:lam(0xffffff),vitre:new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.7})},
      M={water:new THREE.MeshLambertMaterial({color:0x3f86b8,transparent:true,opacity:.88}),hangar:new THREE.MeshLambertMaterial({map:winTex('#a8a39a',.05)}),silo:new THREE.MeshStandardMaterial({color:0xd8d4cc,roughness:.4,metalness:.4}),chem:new THREE.MeshLambertMaterial({map:(function(){var c=document.createElement('canvas');c.width=8;c.height=64;var g=c.getContext('2d');for(var i=0;i<8;i++){g.fillStyle=i%2?'#f1ece2':'#e2361b';g.fillRect(0,i*8,8,8)}var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})()})};
    var FC={},MG={};function facade(b,m,w,h,d){if(!b)return;var rx=Math.max(1,Math.round(Math.max(w,d)/6)),ry=Math.max(1,Math.round(h/4))/2,key=m.uuid+rx+'_'+ry;if(!FC[key]){var mm=m.clone();mm.map=m.map.clone();mm.map.needsUpdate=true;mm.map.repeat.set(rx,ry);FC[key]=mm}
      /* v57 : les immeubles qui ont la même façade sont fusionnés par morceau de ville (beaucoup moins d'appels de dessin) */var g=b.geometry;g.translate(b.position.x,b.position.y,b.position.z);sc.remove(b);var ck=key+'|'+Math.floor((b.position.x-S0)/(N*(BS+ST))*3)+Math.floor((b.position.z-S0)/(N*(BS+ST))*3);(MG[ck]||(MG[ck]={m:FC[key],g:[]})).g.push(g)}
    function flushMG(){Object.keys(MG).forEach(function(k){var L=MG[k].g,nv=0,ni=0;L.forEach(function(g){nv+=g.attributes.position.count;ni+=g.index.count});var P=new Float32Array(nv*3),Nn=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni),ov=0,oi=0;
      L.forEach(function(g){P.set(g.attributes.position.array,ov*3);Nn.set(g.attributes.normal.array,ov*3);U.set(g.attributes.uv.array,ov*2);var ix=g.index.array;for(var i=0;i<ix.length;i++)I[oi+i]=ix[i]+ov;ov+=g.attributes.position.count;oi+=ix.length;g.dispose()});
      var G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(Nn,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.setIndex(new THREE.BufferAttribute(I,1));G.computeBoundingSphere();var me=new THREE.Mesh(G,MG[k].m);me.castShadow=me.receiveShadow=true;sc.add(me)});MG={}}
    /* v57 : immeubles bien plus détaillés : corniches, rez-de-chaussée de boutiques avec vitrines et enseignes, balcons (on peut s'y poser), muret sur le toit, clims, cages d'escalier, échelles de secours */
    var SHOPC=[0xe2361b,0x3fa9ff,0xf3c623,0x5fa35a,0xf1ece2],BAL=0xe8e1d4;
    function detailB(X0,Z0,X1,Z1,h,isT,gl){var w=X1-X0,d=Z1-Z0,lc=gl?0x2e2b30:0xd8cfc0;
      if(!isT||!gl){/* rez-de-chaussée sombre + vitrines + enseigne */addBoxI(X0-.12,0,Z0-.12,X1+.12,3.4,Z1+.12,'def',0x34302e,false);addBoxI(X0-.3,3.4,Z0-.3,X1+.3,3.75,Z1+.3,'beton',lc,false);
        [[0,-1],[0,1],[1,-1],[1,1]].forEach(function(f){var L=f[0]?d:w,n=Math.max(1,Math.floor((L-1)/3.2)),gap=(L-n*2.4)/(n+1);for(var i=0;i<n;i++){var a=(f[0]?Z0:X0)+gap+i*(2.4+gap);if(f[0]){var xx=f[1]<0?X0-.2:X1+.02;addBoxI(xx,.5,a,xx+.18,2.9,a+2.4,'vitre',0x9fc0d8,false)}else{var zz=f[1]<0?Z0-.2:Z1+.02;addBoxI(a,.5,zz,a+2.4,2.9,zz+.18,'vitre',0x9fc0d8,false)}}});
        if(RND()<.6){var sc3=SHOPC[Math.floor(RND()*SHOPC.length)],sz=RND()<.5;if(sz)addBoxI(X0+1,3.0,Z0-.45,X1-1,3.35,Z0-.2,'def',sc3,false);else addBoxI(X0-.45,3.0,Z0+1,X0-.2,3.35,Z1-1,'def',sc3,false)}}
      /* corniches tous les deux étages */var stp=isT?12:8;for(var y=stp;y<h-2;y+=stp)addBoxI(X0-.22,y,Z0-.22,X1+.22,y+.28,Z1+.22,'beton',lc,false);
      /* balcons d'un côté (petites plateformes) */if(!isT&&h>=14&&RND()<.7){var sd=Math.floor(RND()*4),L2b=sd<2?w:d,nb=Math.max(1,Math.floor(L2b/5.5));for(var fy=7;fy<h-3;fy+=4)for(var bi=0;bi<nb;bi++){var u=(sd<2?X0:Z0)+(L2b/nb)*(bi+.5)-1.2;
          if(sd===0){addBoxI(u,fy,Z0-1.1,u+2.4,fy+.18,Z0,'beton',BAL);addBoxI(u,fy+.18,Z0-1.1,u+2.4,fy+1.05,Z0-1.02,'acier',0x2e2b30,false)}
          else if(sd===1){addBoxI(u,fy,Z1,u+2.4,fy+.18,Z1+1.1,'beton',BAL);addBoxI(u,fy+.18,Z1+1.02,u+2.4,fy+1.05,Z1+1.1,'acier',0x2e2b30,false)}
          else if(sd===2){addBoxI(X0-1.1,fy,u,X0,fy+.18,u+2.4,'beton',BAL);addBoxI(X0-1.1,fy+.18,u,X0-1.02,fy+1.05,u+2.4,'acier',0x2e2b30,false)}
          else{addBoxI(X1,fy,u,X1+1.1,fy+.18,u+2.4,'beton',BAL);addBoxI(X1+1.02,fy+.18,u,X1+1.1,fy+1.05,u+2.4,'acier',0x2e2b30,false)}}}
      /* échelle de secours sur une façade */else if(!isT&&h>=14&&RND()<.5){var ex=X0+2+RND()*Math.max(.1,w-5);for(var fy2=4;fy2<h-2;fy2+=4){addBoxI(ex,fy2,Z1,ex+3,fy2+.12,Z1+1.2,'acier',0x2e2b30);addBoxI(ex,fy2+.12,Z1+1.12,ex+3,fy2+1,Z1+1.2,'acier',0x2e2b30,false)}addBoxI(ex+2.6,4,Z1+.9,ex+2.7,h,Z1+1,'acier',0x2e2b30,false)}
      /* muret sur le toit */var pc=gl?0x2e2b30:0xb9b0a2;addBoxI(X0-.1,h,Z0-.1,X1+.1,h+.7,Z0+.25,'beton',pc,false);addBoxI(X0-.1,h,Z1-.25,X1+.1,h+.7,Z1+.1,'beton',pc,false);addBoxI(X0-.1,h,Z0+.25,X0+.25,h+.7,Z1-.25,'beton',pc,false);addBoxI(X1-.25,h,Z0+.25,X1+.1,h+.7,Z1-.25,'beton',pc,false);
      /* clims et cage d'escalier */var nac=1+Math.floor(RND()*3);for(var a2=0;a2<nac;a2++){var ax=X0+1.2+RND()*Math.max(.1,w-3.6),az=Z0+1.2+RND()*Math.max(.1,d-3.6);addBoxI(ax,h,az,ax+1.3,h+.95,az+1.1,'acier',0xc8c4bc);addBoxI(ax+.2,h+.95,az+.2,ax+1.1,h+1.02,az+.9,'def',0x2e2b30,false)}
      if(!isT&&w>7&&d>7&&RND()<.6){var sx=X0+w*.6,sz2=Z0+d*.25;addBoxI(sx,h,sz2,sx+2.6,h+2.8,sz2+3,'beton',0x9a9288);addBoxI(sx-.15,h+2.8,sz2-.15,sx+2.75,h+3.05,sz2+3.15,'def',0x2e2b30,false)}}
    var walks=[],mid=(N-1)/2,parks=[],PARKS=[[3,N-5],[N-4,4],[4,3],[N-5,N-6],[mid+3,mid-3]];
    for(var bx=0;bx<N;bx++)for(var bz=0;bz<N;bz++){var x0=S0+bx*(BS+ST)+ST/2,z0=S0+bz*(BS+ST)+ST/2;
      /* trottoir */walks.push([[x0-1.2,0,z0-1.2,x0+BS+1.2,.14,z0+BS+1.2],walkM]);
      var dzk=district(bx,bz,N);if(dzk!=='centre'&&dzk!=='ville'){buildDistrict(sc,dzk,x0,z0,BS,bx,bz,parks,M);continue}
      if(bx===mid&&bz===mid){/* place centrale : plateformes en escalier et un mât */for(var k=0;k<6;k++)addBox(sc,x0+2+k*2.4,0,z0+3+k*1.6,x0+4.2+k*2.4,1.2+k*1.4,z0+5.2+k*1.6,plat);addBox(sc,x0+14,0,z0+12,x0+15,16,z0+13,plat);continue}
      if(PARKS.some(function(q){return q[0]===bx&&q[1]===bz})){var gr=new THREE.Mesh(new THREE.PlaneGeometry(BS,BS),lam(0x5f8f3e));gr.rotation.x=-Math.PI/2;gr.position.set(x0+BS/2,.15,z0+BS/2);gr.receiveShadow=true;sc.add(gr);parks.push([x0,z0]);/* parcs : quelques blocs bas pour sauter */for(var k2=0;k2<7;k2++){var px0=x0+1+RND()*(BS-4),pz0=z0+1+RND()*(BS-4),ph=.8+RND()*3;addBox(sc,px0,0,pz0,px0+2.5,ph,pz0+2.5,k2%2?plat:ramp)}continue}
      var dc=Math.max(Math.abs(bx-mid),Math.abs(bz-mid)),split=RND()<.55,parts=split?(RND()<.5?[[0,0,BS*.45,BS],[BS*.55,0,BS,BS]]:[[0,0,BS,BS*.45],[0,BS*.55,BS,BS]]):[[0,0,BS,BS]];
      parts.forEach(function(p){var w=p[2]-p[0],d=p[3]-p[1],r=RND(),h=10+Math.floor(RND()*8)*4,isT=false;
        if(r<.3){h=48+RND()*40;isT=true}if(dc<=1&&RND()<.55){h=85+RND()*45;isT=true}
        var gl=isT&&RND()<.6,m=gl?glass[Math.floor(RND()*glass.length)]:mats[Math.floor(RND()*mats.length)],cx=x0+(p[0]+p[2])/2,cz=z0+(p[1]+p[3])/2;
        var b=addBox(sc,x0+p[0],0,z0+p[1],x0+p[2],h,z0+p[3],m);facade(b,m,w,h,d);detailB(x0+p[0],z0+p[1],x0+p[2],z0+p[3],h,isT,gl);
        var top=h;
        /* tours : un ou deux retraits en escalier, on peut s'y poser */
        if(isT&&w>6&&d>6){var steps=RND()<.5?2:1;for(var s=0;s<steps;s++){var ins=2+s*1.6,sh=10+RND()*18;if(w-2*ins<3||d-2*ins<3)break;var b2=addBox(sc,x0+p[0]+ins,top,z0+p[1]+ins,x0+p[2]-ins,top+sh,z0+p[3]-ins,m);facade(b2,m,w-2*ins,sh,d-2*ins);addBoxI(x0+p[0]+ins-.2,top+sh,z0+p[1]+ins-.2,x0+p[2]-ins+.2,top+sh+.4,z0+p[3]-ins+.2,'def',0x2e2b30,false);top+=sh}
          /* antenne avec feu rouge */var an=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,8,6),ant);an.position.set(cx,top+4,cz);sc.add(an);var lt=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),redL);lt.position.set(cx,top+8.2,cz);sc.add(lt)}
        else{/* toit : château d'eau, clim, petit muret */
          if(RND()<.5){var ax=x0+p[0]+1+RND()*(w-4),az=z0+p[1]+1+RND()*(d-4);addBox(sc,ax,h,az,ax+2.2,h+1.4,az+2.2,roof)}
          if(RND()<.35){var tx2=x0+p[0]+2+RND()*(w-5),tz2=z0+p[1]+2+RND()*(d-5);var tk=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,2.2,12),tank);tk.position.set(tx2,h+2.6,tz2);tk.castShadow=true;sc.add(tk);BOX.push({x0:tx2-1.1,y0:h+1.5,z0:tz2-1.1,x1:tx2+1.1,y1:h+3.7,z1:tz2+1.1});[[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]].forEach(function(o){var lg=new THREE.Mesh(new THREE.BoxGeometry(.15,1.5,.15),trim);lg.position.set(tx2+o[0],h+.75,tz2+o[1]);sc.add(lg)})}}
        /* auvent rouge sur certaines façades : petite plateforme à 4 m */
        if(RND()<.3&&h>12){var side=RND()<.5?-1:1,az3=side<0?z0+p[1]-1.6:z0+p[3],ax3=x0+p[0]+1+RND()*Math.max(0,w-6);addBox(sc,ax3,4,az3,ax3+4,4.3,az3+1.6,wallM)}});
    }
    /* murs rouges pour courir dessus, dans les rues */
    for(var w=0;w<170;w++){var horiz=RND()<.5,line=Math.floor(RND()*(N+1)),off=S0+line*(BS+ST)+(RND()<.5?-2.95:2.95),a=S0+RND()*(N*(BS+ST)-20),L=12+RND()*10,hh=5+RND()*4;
      if(Math.abs(off)>L2-3)continue;if(horiz)addBox(sc,a,1.2,off-.35,a+L,1.2+hh,off+.35,wallM,true);else addBox(sc,off-.35,1.2,a,off+.35,1.2+hh,a+L,wallM,true)}
    /* passerelles et petits cubes pour sauter */
    for(var q=0;q<290;q++){var px=S0+RND()*N*(BS+ST),pz=S0+RND()*N*(BS+ST),py=2.6+RND()*11;if(hit(px-.5,py-1,pz-.5,px+2.9,py+2.5,pz+2.9))continue;addBox(sc,px,py,pz,px+2.4,py+.5,pz+2.4,RND()<.5?plat:ramp)}
    /* tremplins jaunes dans les rues : on atterrit dessus et on s'envole */
    var padM=lam(0xf3c623),np=0;for(var pd=0;pd<340&&np<110;pd++){var onX=RND()<.5,sl=S0+Math.floor(RND()*(N+1))*(BS+ST)+(RND()-.5)*4,fr=S0+RND()*N*(BS+ST),ax2=onX?sl:fr,az2=onX?fr:sl;
      if(Math.abs(ax2)>L2-4||Math.abs(az2)>L2-4||hit(ax2-1.6,0,az2-1.6,ax2+1.6,3,az2+1.6))continue;addBox(sc,ax2-1.3,0,az2-1.3,ax2+1.3,.3,az2+1.3,padM);BOX[BOX.length-1].pad=true;np++}
    /* lampadaires (décor) */
    var lamps=[];for(var lp=0;lp<290;lp++){var onX2=RND()<.5,sl2=S0+Math.floor(RND()*(N+1))*(BS+ST)+(RND()<.5?-4.6:4.6),fr2=S0+RND()*N*(BS+ST),lx=onX2?sl2:fr2,lz=onX2?fr2:sl2;if(Math.abs(lx)>L2-3||Math.abs(lz)>L2-3||hit(lx-.3,0,lz-.3,lx+.3,5,lz+.3))continue;lamps.push([lx,lz])}
    var pm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.08,.1,5,6),lam(0x2e2b30),lamps.length),bm=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.18,.3),new THREE.MeshBasicMaterial({color:0xfff2c0}),lamps.length),lo=new THREE.Object3D();
    lamps.forEach(function(l,i){lo.position.set(l[0],2.5,l[1]);lo.updateMatrix();pm.setMatrixAt(i,lo.matrix);lo.position.y=5;lo.updateMatrix();bm.setMatrixAt(i,lo.matrix)});pm.castShadow=true;sc.add(pm);sc.add(bm);
    /* v95 : la ville refaite : passages piétons, voitures garées (on peut monter dessus), arbres le long des trottoirs et dans les parcs */
    var RC=function(i){return S0+i*(BS+ST)},stripes=[];
    for(var ix=0;ix<=N;ix++)for(var iz=0;iz<=N;iz++){var icx=RC(ix),icz=RC(iz);for(var sd=-1;sd<=1;sd+=2)for(var k5=-3;k5<=3;k5++){stripes.push([icx+sd*(ST/2+1.4),icz+k5*1.3,0]);stripes.push([icx+k5*1.3,icz+sd*(ST/2+1.4),1])}}
    var swM=new THREE.MeshBasicMaterial({color:0xece6d8}),sim=new THREE.InstancedMesh(new THREE.PlaneGeometry(2.4,.6),swM,stripes.length),so=new THREE.Object3D();stripes.forEach(function(t,i){so.position.set(t[0],.035,t[1]);so.rotation.set(-Math.PI/2,0,t[2]?Math.PI/2:0);so.updateMatrix();sim.setMatrixAt(i,so.matrix)});sc.add(sim);
    /* v110 : voitures garées = vrais modèles 3D (dessinés tous ensemble par modèle), on peut toujours monter dessus */
    var parked={},nc=0;
    for(var ct=0;ct<1000&&nc<200;ct++){var alongX=RND()<.5,li2=Math.floor(RND()*(N+1)),side=RND()<.5?-1:1,bi=Math.floor(RND()*N),t0=RC(bi)+ST/2+2.6+RND()*(BS-7.2),c1=RC(li2)+side*3.55,kd=CKINDS[Math.floor(RND()*CKINDS.length)],D=CARS[kd];
      var cx2=alongX?t0:c1,cz2=alongX?c1:t0,hx=alongX?D.L/2:D.W/2,hz=alongX?D.W/2:D.L/2;if(Math.abs(cx2)>L2-5||Math.abs(cz2)>L2-5||hit(cx2-hx-.4,0,cz2-hz-.4,cx2+hx+.4,2.2,cz2+hz+.4))continue;
      var cxs=alongX?[D.cab[3][0],D.cab[0][0]]:null,ry=alongX?(side>0?0:Math.PI):(side>0?Math.PI/2:-Math.PI/2);
      BOX.push({x0:cx2-hx,y0:.26,z0:cz2-hz,x1:cx2+hx,y1:1.0,z1:cz2+hz,mc:cssHex(0xc8c4bc)});var ch=alongX?.6:D.W/2-.15,cl=alongX?D.W/2-.15:.6;BOX.push({x0:cx2-(alongX?D.L*.28:cl),y0:1.0,z0:cz2-(alongX?cl:D.L*.28),x1:cx2+(alongX?D.L*.28:cl),y1:D.H,z1:cz2+(alongX?cl:D.L*.28)});
      (parked[kd]||(parked[kd]=[])).push([cx2,cz2,ry,CARCOL[Math.floor(RND()*CARCOL.length)]]);nc++}
    var CM=carMats(),po=new THREE.Object3D(),pc=new THREE.Color(),wl=[];
    Object.keys(parked).forEach(function(kd){var G=carGeo(kd),L=parked[kd],ib=new THREE.InstancedMesh(G.body,CM.body,L.length),ir=new THREE.InstancedMesh(G.rest,CM.rest,L.length);
      L.forEach(function(c,i){po.position.set(c[0],0,c[1]);po.rotation.set(0,c[2],0);po.scale.set(1,1,1);po.updateMatrix();ib.setMatrixAt(i,po.matrix);ir.setMatrixAt(i,po.matrix);pc.set(c[3]);ib.setColorAt(i,pc);
        wheelSpots(G.D).forEach(function(w){var cs=Math.cos(c[2]),sn=Math.sin(c[2]);wl.push([c[0]+w[0]*cs+w[1]*sn,c[1]-w[0]*sn+w[1]*cs,c[2]])})});
      ib.castShadow=ir.castShadow=true;ib.receiveShadow=true;sc.add(ib);sc.add(ir)});
    var wim=new THREE.InstancedMesh(wheelGeo(),CM.rest,wl.length);wl.forEach(function(w,i){po.position.set(w[0],.34,w[1]);po.rotation.set(0,w[2],0);po.updateMatrix();wim.setMatrixAt(i,po.matrix)});wim.castShadow=true;sc.add(wim);
    /* v110 : la circulation : des voitures roulent dans les rues (à droite), freinent, s'arrêtent aux croisements et renversent les zombies */
    V.cars=[];V.dyn=[];var lanes=[];for(var ln=0;ln<=N;ln++){var cc=RC(ln);lanes.push(['x',cc+1.15,1],['x',cc-1.15,-1],['z',cc-1.15,1],['z',cc+1.15,-1])}
    var ncar=0,used={};for(var tr=0;tr<300&&ncar<44;tr++){var la=lanes[Math.floor(RND()*lanes.length)],kd2=CKINDS[Math.floor(RND()*CKINDS.length)],D2=CARS[kd2],s0=(RND()*2-1)*(L2-8),key=la[0]+la[1]+'_'+Math.round(s0/14);if(used[key])continue;used[key]=1;
      var G2=carGeo(kd2),col=CARCOL[Math.floor(RND()*CARCOL.length)],mat=CM.body.clone();mat.color.set(col);var gr=new THREE.Group(),mb=new THREE.Mesh(G2.body,mat),mr=new THREE.Mesh(G2.rest,CM.rest);mb.castShadow=mr.castShadow=true;gr.add(mb);gr.add(mr);
      var whs=wheelSpots(D2).map(function(w){var wm=new THREE.Mesh(wheelGeo(),CM.rest);wm.position.set(w[0],.34,w[1]);wm.castShadow=true;gr.add(wm);return wm});
      sc.add(gr);var car={id:ncar,k:kd2,D:D2,ax:la[0],lane:la[1],dir:la[2],s:s0,ts:s0,v:6+RND()*5,cur:0,g:gr,body:gr,wh:whs,wait:0,b:{x0:0,y0:.26,z0:0,x1:0,y1:D2.H,z1:0,car:true,mc:'#ffffff'}};car.b.ref=car;V.cars.push(car);V.dyn.push(car.b);placeCar(car);ncar++}
    var trees=[];for(var tt=0;tt<850&&trees.length<290;tt++){var bx4=Math.floor(RND()*N),bz4=Math.floor(RND()*N),ex0=RC(bx4)+ST/2,ez0=RC(bz4)+ST/2,sd4=Math.floor(RND()*4),u=1.5+RND()*(BS-3),tx4,tz4;
      if(sd4===0){tx4=ex0+u;tz4=ez0-.65}else if(sd4===1){tx4=ex0+u;tz4=ez0+BS+.65}else if(sd4===2){tx4=ex0-.65;tz4=ez0+u}else{tx4=ex0+BS+.65;tz4=ez0+u}
      if(hit(tx4-.6,0,tz4-.6,tx4+.6,4,tz4+.6)||trees.some(function(q){return Math.abs(q[0]-tx4)+Math.abs(q[1]-tz4)<5}))continue;trees.push([tx4,tz4,.8+RND()*.5])}
    parks.forEach(function(pk){for(var n2=0;n2<9;n2++){var px2=pk[0]+1.5+RND()*(BS-3),pz2=pk[1]+1.5+RND()*(BS-3);if(!hit(px2-.8,0,pz2-.8,px2+.8,4,pz2+.8))trees.push([px2,pz2,1+RND()*.6])}});
    var trM=lam(0x6a4a2e),lfM=[0x4f8a3a,0x5e9a44,0x3f7a34,0x7aa84a].map(function(c){return lam(c)}),tkI=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.2,2.6,7),trM,trees.length),lfI=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.5,1),lfM[0],trees.length),to=new THREE.Object3D(),tcol=new THREE.Color();
    trees.forEach(function(t,i){to.position.set(t[0],1.3*t[2],t[1]);to.scale.set(t[2],t[2],t[2]);to.rotation.set(0,RND()*6,0);to.updateMatrix();tkI.setMatrixAt(i,to.matrix);to.position.y=3.4*t[2];to.scale.set(t[2],t[2]*1.15,t[2]);to.updateMatrix();lfI.setMatrixAt(i,to.matrix);tcol.setHSL(.27+RND()*.08,.4+RND()*.2,.3+RND()*.12);lfI.setColorAt(i,tcol);BOX.push({x0:t[0]-.2,y0:0,z0:t[1]-.2,x1:t[0]+.2,y1:2.6*t[2],z1:t[1]+.2,tree:true})});
    lfI.material=new THREE.MeshLambertMaterial({color:0xffffff});tkI.castShadow=lfI.castShadow=true;sc.add(tkI);sc.add(lfI);
    /* bords de la carte */
    [[-L2-2,-L2,L2+2,-L2+.01],[-L2-2,L2,L2+2,L2+2],[-L2-2,-L2,-L2,L2],[L2,-L2,L2+2,L2]].forEach(function(b,i){addBox(sc,b[0],0,b[1]-(b[1]===b[3]?1:0),b[2],i===2?1.2:10,b[3],lam(i===2?0x5a5f66:0x8a8478))});
    /* v110 : côté port, on voit la mer et des cargos au large */
    var sea=new THREE.Mesh(new THREE.PlaneGeometry(260,GS+200),new THREE.MeshLambertMaterial({color:0x3f7fae}));sea.rotation.x=-Math.PI/2;sea.position.set(-L2-132,-.4,0);sc.add(sea);
    [[-L2-55,-80],[-L2-90,60],[-L2-70,170]].forEach(function(sp,i){var sh=new THREE.Group(),hl=new THREE.Mesh(new THREE.BoxGeometry(14,7,64),lam(i%2?0x7a1f1a:0x1f3f6a));hl.position.y=1.5;sh.add(hl);var br=new THREE.Mesh(new THREE.BoxGeometry(12,8,7),lam(0xf1ece2));br.position.set(0,9,26);sh.add(br);
      for(var cx=-1;cx<=1;cx++)for(var cz=-3;cz<=2;cz++){var ctn=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.5,7),lam(CONTC[(cx*7+cz*3+9+i)%CONTC.length]));ctn.position.set(cx*3.8,6.3+((cx+cz+3)%2)*2.5,cz*8);sh.add(ctn)}sh.position.set(sp[0],0,sp[1]);sc.add(sh)});
    flushMG();flushAB(sc,walks);flushInst(sc,DM);
    /* mini-carte pré-dessinée */
    var MS=360,mc=document.createElement('canvas');mc.width=mc.height=MS;var m2=mc.getContext('2d');m2.fillStyle='#2b2a30';m2.fillRect(0,0,MS,MS);var sM=MS/(2*L2);
    V.mapZ.forEach(function(z){m2.fillStyle=z[4];m2.fillRect((z[0]+L2)*sM,(z[1]+L2)*sM,z[2]*sM,z[3]*sM)});
    BOX.slice().sort(function(a,b){return a.y1-b.y1}).forEach(function(b){if(b.y0>2&&!b.wall&&b.y1-b.y0<6)return;m2.fillStyle=b.tree?'#5f8f3e':b.pad?'#f3c623':b.wall?'#e2361b':b.mc||'rgba(241,236,226,'+Math.min(.95,.25+b.y1/110)+')';m2.fillRect((b.x0+L2)*sM,(b.z0+L2)*sM,Math.max(1,(b.x1-b.x0)*sM),Math.max(1,(b.z1-b.z0)*sM))});V.mapImg=mc;
    /* grille de collisions : bien plus rapide avec une grande ville */
    V.cell=12;V.grid={};BOX.forEach(function(b,bi){for(var gx=Math.floor(b.x0/V.cell);gx<=Math.floor(b.x1/V.cell);gx++)for(var gz=Math.floor(b.z0/V.cell);gz<=Math.floor(b.z1/V.cell);gz++){var key=gx+','+gz;(V.grid[key]||(V.grid[key]=[])).push(b)}})}
  /* ---------- collisions ---------- */
  function hitDyn(x0,y0,z0,x1,y1,z1){var D=V&&V.dyn;if(D)for(var j=0;j<D.length;j++){var q=D[j];if(x1>q.x0&&x0<q.x1&&y1>q.y0&&y0<q.y1&&z1>q.z0&&z0<q.z1)return q}return null}
  function hit(x0,y0,z0,x1,y1,z1){var hd=hitDyn(x0,y0,z0,x1,y1,z1);if(hd)return hd;if(V&&V.grid){var c=V.cell,gx1=Math.floor(x1/c),gz1=Math.floor(z1/c);for(var gx=Math.floor(x0/c);gx<=gx1;gx++)for(var gz=Math.floor(z0/c);gz<=gz1;gz++){var Lc=V.grid[gx+','+gz];if(Lc)for(var j=0;j<Lc.length;j++){var q=Lc[j];if(x1>q.x0&&x0<q.x1&&y1>q.y0&&y0<q.y1&&z1>q.z0&&z0<q.z1)return q}}return null}for(var i=0;i<BOX.length;i++){var b=BOX[i];if(x1>b.x0&&x0<b.x1&&y1>b.y0&&y0<b.y1&&z1>b.z0&&z0<b.z1)return b}return null}
  function height(){return V.slide>0?1.0:1.8}
  function moveAxis(ax,d){var p=V.pos,h=height();p[ax]+=d;var b=hit(p.x-R,p.y,p.z-R,p.x+R,p.y+h,p.z+R);if(!b)return null;
    if(ax==='y'){if(d<0){p.y=b.y1;V.vel.y=0;V.ground=true}else{p.y=b.y0-h-.001;V.vel.y=Math.min(0,V.vel.y)}return b}
    /* petite marche : on monte dessus */if(V.wasG&&b.y1-p.y<.6&&!hit(p.x-R,b.y1+.01,p.z-R,p.x+R,b.y1+h,p.z+R)){p.y=b.y1+.001;return null}
    if(ax==='x'){p.x=d>0?b.x0-R-.001:b.x1+R+.001;V.vel.x=0}else{p.z=d>0?b.z0-R-.001:b.z1+R+.001;V.vel.z=0}return b}
  function wallNear(){var p=V.pos,h=height(),e=V.wr?.6:1.0,y0=p.y+.3,y1=p.y+h-.2,res=null;
    var sides=[[1,0,p.x+R,p.z-R+.05,p.x+R+e,p.z+R-.05],[-1,0,p.x-R-e,p.z-R+.05,p.x-R,p.z+R-.05],[0,1,p.x-R+.05,p.z+R,p.x+R-.05,p.z+R+e],[0,-1,p.x-R+.05,p.z-R-e,p.x+R-.05,p.z-R]];
    sides.forEach(function(s){if(res)return;var b=hit(s[2],y0,s[3],s[4],y1,s[5]);if(b)res={nx:-s[0],nz:-s[1],b:b}});return res}
  function rayBox(o,d,b){var t0=0,t1=1e9;['x','y','z'].forEach(function(a){var lo=b[a+'0'],hi=b[a+'1'];if(Math.abs(d[a])<1e-9){if(o[a]<lo||o[a]>hi)t0=1e9}else{var ta=(lo-o[a])/d[a],tb=(hi-o[a])/d[a];if(ta>tb){var s=ta;ta=tb;tb=s}t0=Math.max(t0,ta);t1=Math.min(t1,tb)}});return t0<=t1?t0:1e9}
  /* v110 : le rayon parcourt seulement les cases de la grille qu'il traverse (la ville est bien plus grande) */
  var RSTAMP=0;
  function rayWorld(o,d,max){var best=max||1e9,bb=null,i,t;(V&&V.dyn||[]).forEach(function(q){var tq=rayBox(o,d,q);if(tq<best){best=tq;bb=q}});
    if(!V||!V.grid){for(i=0;i<BOX.length;i++){t=rayBox(o,d,BOX[i]);if(t<best){best=t;bb=BOX[i]}}return {t:best,b:bb}}
    var c=V.cell,gx=Math.floor(o.x/c),gz=Math.floor(o.z/c),sx=d.x>0?1:-1,sz=d.z>0?1:-1,tdx=Math.abs(d.x)>1e-9?c/Math.abs(d.x):1e9,tdz=Math.abs(d.z)>1e-9?c/Math.abs(d.z):1e9,
      tmx=Math.abs(d.x)>1e-9?((gx+(sx>0?1:0))*c-o.x)/d.x:1e9,tmz=Math.abs(d.z)>1e-9?((gz+(sz>0?1:0))*c-o.z)/d.z:1e9,tc=0,st=++RSTAMP,n=0;
    while(tc<=best&&n++<600){var Lc=V.grid[gx+','+gz];if(Lc)for(i=0;i<Lc.length;i++){var q=Lc[i];if(q._rs===st)continue;q._rs=st;t=rayBox(o,d,q);if(t<best){best=t;bb=q}}
      if(tmx<tmz){tc=tmx;tmx+=tdx;gx+=sx}else{tc=tmz;tmz+=tdz;gz+=sz}}
    return {t:best,b:bb}}
  /* ---------- arme en main ---------- */
  /* v73 : armes refaites : vrais modèles (culasse, viseurs, chargeur, crosse), recul, éclair de bouche qui éclaire, traçantes, impacts, et un lance-roquettes (rocket jump !) */
  function gunModel(w){var g=new THREE.Group(),gun=K.gun(WEAP[w].k),GD=K.GUNS[WEAP[w].k];g.add(gun);
    var bb=new THREE.Box3().setFromObject(gun),mz=bb.min.z-.02,ud=gun.userData;
    var a=PP.perso&&PP.perso.get?PP.perso.get():{topCol:'#e2361b',skin:'#d9a07a'},glove=new THREE.MeshStandardMaterial({color:0x2a2724,roughness:.85}),sl=new THREE.MeshStandardMaterial({color:new THREE.Color(a.topCol||'#e2361b'),roughness:.9});
    function hand(h,back){var hd=new THREE.Mesh(new THREE.BoxGeometry(.05,.09,.08),glove);hd.position.set(h[0]+(back?.02:-.01),h[1],h[2]);g.add(hd);var dv=new THREE.Vector3(back?.24:-.38,-.45,.8).normalize(),len=.45,arm=new THREE.Mesh(new THREE.CapsuleGeometry(.05,len,4,10),sl);arm.position.set(h[0]+dv.x*(len/2+.04),h[1]-.03+dv.y*(len/2+.04),h[2]+dv.z*(len/2+.04));arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dv);g.add(arm)}
    hand(GD.grip,true);hand(GD.hg||[GD.grip[0]-.02,GD.grip[1]-.04,GD.grip[2]-.02],false);
    var fl=new THREE.Group(),fm=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.95,depthWrite:false});[0,1,2].forEach(function(i){var p=new THREE.Mesh(new THREE.PlaneGeometry(.16,.07),fm);p.rotation.z=i*Math.PI/3;fl.add(p)});var core=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:0xfff6d0}));fl.add(core);
    fl.position.set(0,.03,mz);fl.visible=false;g.add(fl);g.userData.flash=fl;g.userData.mz=new THREE.Vector3(0,.03,mz);
    if(ud.pump){g.userData.pump=ud.pump;g.userData.pump0=ud.pump.position.z}if(ud.slide){g.userData.slide=ud.slide;g.userData.slide0=ud.slide.position.z}
    g.scale.setScalar(.62);g.traverse(function(o){if(o.isMesh)o.renderOrder=5});return g}
  function setWeapon(C,i){if(V.gun)C.cam.remove(V.gun);V.w=i;V.gun=gunModel(i);V.gun.position.set(.13,-.105,-.33);C.cam.add(V.gun);V.swap=.25;sfx.play('tick');inv()}
  /* ---------- cibles et zombies ---------- */
  function spawnTargets(C){var sc=C.scene;V.tg=[];var tries=0;while(V.tg.length<24&&tries<500){tries++;var x=(RND()*2-1)*(V.lim-6),z=(RND()*2-1)*(V.lim-6),y=2+RND()*55;
      if(hit(x-1.2,y-1.2,z-1.2,x+1.2,y+1.2,z+1.2))continue;var g=new THREE.Group(),c=document.createElement('canvas');c.width=c.height=128;var x2=c.getContext('2d');['#f1ece2','#e2361b','#f1ece2','#e2361b','#f3c623'].forEach(function(col,i){x2.fillStyle=col;x2.beginPath();x2.arc(64,64,64-i*12.5,0,7);x2.fill()});
      var disc=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.12,28),[lam(0x141210),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})]);disc.rotation.x=Math.PI/2;g.add(disc);
      var ring=new THREE.Mesh(new THREE.TorusGeometry(.95,.04,8,30),new THREE.MeshBasicMaterial({color:0xf3c623}));g.add(ring);g.position.set(x,y,z);sc.add(g);V.tg.push({g:g,x:x,y:y,z:z,mv:RND()<.3?RND()*6:0,ph:RND()*6,alive:true})}}
  /* mode Course : 18 anneaux à traverser dans l'ordre. Le parcours est le même pour tout le monde (classement juste). */
  function spawnRings(C){var r=rng(4242),x=V.pos.x,z=V.pos.z,ang=r()*6.28;V.rings=[];V.ri=0;V.rmA=new THREE.MeshBasicMaterial({color:0xf3c623});V.rmB=new THREE.MeshBasicMaterial({color:0xf1ece2,transparent:true,opacity:.45});
    for(var i=0;i<18;i++){var ok=false,nx=0,ny=0,nz=0;for(var t=0;t<80&&!ok;t++){var a=ang+(r()-.5)*2.2,d=26+r()*16;nx=x+Math.cos(a)*d;nz=z+Math.sin(a)*d;ny=4+r()*(8+i*1.2);
        if(Math.abs(nx)>V.lim-8||Math.abs(nz)>V.lim-8){ang+=1.3;continue}if(hit(nx-3,ny-3,nz-3,nx+3,ny+3,nz+3))continue;ang=a;ok=true}
      if(!ok)continue;var g=new THREE.Group(),tor=new THREE.Mesh(new THREE.TorusGeometry(2.5,.17,10,36),V.rmA);g.add(tor);g.position.set(nx,ny,nz);g.lookAt(x,ny,z);C.scene.add(g);
      var beam=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,90,8),new THREE.MeshBasicMaterial({color:0xf3c623,transparent:true,opacity:.22,depthWrite:false}));beam.position.set(nx,45,nz);C.scene.add(beam);
      V.rings.push({g:g,t:tor,beam:beam,x:nx,y:ny,z:nz});x=nx;z=nz}showRings()}
  function showRings(){(V.rings||[]).forEach(function(r,i){r.g.visible=i===V.ri||i===V.ri+1;r.beam.visible=i===V.ri;r.t.material=i===V.ri?V.rmA:V.rmB;r.g.scale.setScalar(i===V.ri?1:.7)})}
  /* ---------- v110 : circulation ---------- */
  function placeCar(c){var D=c.D,hl=D.L/2,hw=D.W/2,b=c.b;if(c.ax==='x'){c.g.position.set(c.s,0,c.lane);c.g.rotation.y=c.dir>0?0:Math.PI;b.x0=c.s-hl;b.x1=c.s+hl;b.z0=c.lane-hw;b.z1=c.lane+hw}else{c.g.position.set(c.lane,0,c.s);c.g.rotation.y=c.dir>0?-Math.PI/2:Math.PI/2;b.x0=c.lane-hw;b.x1=c.lane+hw;b.z0=c.s-hl;b.z1=c.s+hl}
    c.g.visible=Math.abs(c.s)<V.lim-3}
  function carXZ(c){return c.ax==='x'?[c.s,c.lane]:[c.lane,c.s]}
  function trafficStep(C,dt){if(!V.cars)return;var L2=V.lim-2,p=V.pos,auth=!V.mp||V.host;
    V.cars.forEach(function(c){var me=carXZ(c),stop=false;
      if(auth){V.cars.forEach(function(o){if(o===c||stop)return;var op=carXZ(o),f,lat;if(c.ax==='x'){f=(op[0]-me[0])*c.dir;lat=Math.abs(op[1]-me[1])}else{f=(op[1]-me[1])*c.dir;lat=Math.abs(op[0]-me[0])}
          if(o.ax===c.ax){if(o.lane===c.lane&&f>0&&f<c.D.L/2+o.D.L/2+2.5)stop=true}else if(f>0&&f<c.D.L/2+3.2&&lat<2.6&&!(c.wait>1.4&&c.id<o.id))stop=true});
        /* freine devant le joueur */var pf=c.ax==='x'?(p.x-me[0])*c.dir:(p.z-me[1])*c.dir,pl=c.ax==='x'?Math.abs(p.z-me[1]):Math.abs(p.x-me[0]);if(pf>0&&pf<c.D.L/2+4&&pl<1.4&&p.y<2.2){stop=true;if(!c.honk){c.honk=1;sfx.play('tick')}}else c.honk=0;
        c.wait=stop?c.wait+dt:0;c.cur=stop?Math.max(0,c.cur-16*dt):Math.min(c.v,c.cur+5*dt);c.s+=c.dir*c.cur*dt;if(c.s*c.dir>L2){c.s=-c.dir*L2;c.cur=c.v*.6}c.ts=c.s}
      else{var ds=c.ts-c.s;if(Math.abs(ds)>20)c.s=c.ts;else c.s+=ds*Math.min(1,dt*10);c.cur=Math.abs(ds)*8}
      placeCar(c);c.spin=(c.spin||0)+c.cur*dt/.34;c.wh.forEach(function(w){w.rotation.z=-c.spin});
      /* petite suspension */c.g.children[0].rotation.z=c.g.children[1].rotation.z=Math.sin(c.spin*.7)*.006*Math.min(1,c.cur/6);
      if(c.cur<2)return;var b=c.b;
      /* renverse les zombies (seulement là où les zombies vivent) */
      if(auth)V.zs.forEach(function(z){if(!z.alive||z.y>1.2)return;if(z.x>b.x0-.3&&z.x<b.x1+.3&&z.z>b.z0-.3&&z.z<b.z1+.3){hurtZ(C,z,140,false,'car');z.vy=7;var dv=c.ax==='x'?[c.dir,0]:[0,c.dir];z.jx=dv[0]*c.cur*1.2;z.jz=dv[1]*c.cur*1.2;z.gr=false}});
      /* percute le joueur */
      if(p.y<b.y1-.3&&p.x+R>b.x0&&p.x-R<b.x1&&p.z+R>b.z0&&p.z-R<b.z1){var v=V.vel;if(c.ax==='x'){var lz=p.z<c.lane?b.z0-R-.05:b.z1+R+.05;p.z=lz;v.x+=c.dir*c.cur*1.1;v.z+=(p.z<c.lane?-1:1)*6}else{var lx=p.x<c.lane?b.x0-R-.05:b.x1+R+.05;p.x=lx;v.z+=c.dir*c.cur*1.1;v.x+=(p.x<c.lane?-1:1)*6}
        v.y=7;V.ground=false;if((V.carHitCd||0)<=0){V.carHitCd=1;V.hurt=.4;sfx.play('lose');C.shake(6);if(V.surv)dmgMe(C,15);else if(V.mode==='zombies'){V.score=Math.max(0,V.score-20)}C.pop('ATTENTION AUX VOITURES !','#f1ece2','22px')}}});
    V.carHitCd=Math.max(0,(V.carHitCd||0)-dt)}
  /* ---------- v110 : zombies de Voltige : ils grimpent aux murs, sautent, volent, et des zombies spéciaux selon le mois ---------- */
  var ZX={
    volant:{n:'Volant',base:'ghoul',hp:40,sp:6,fly:1,wings:0x2a1f33,tint:0x5a3a6a},
    sauteur:{n:'Sauteur',base:'runner',hp:45,sp:4.4,leap:1,tint:0xf3c623},
    grimpeur:{n:'Grimpeur',base:'runner',hp:40,sp:4.6,climb:7,tint:0xff6b9a},
    geant:{n:'Géant',base:'tank',hp:650,sp:1.7,sc:2.3,slam:1,climb:1.4,tint:0x2a2a30},
    neige:{n:'Zombie des neiges',m:0,base:'walker',hp:70,sp:2.7,tint:0xd8e6f2,skin:0xbfd8ea,thr:'snow',deco:'neige'},
    cupidon:{n:'Cupidon zombie',m:1,base:'ghoul',hp:45,sp:5,fly:1,wings:0xffc2d4,tint:0xff6b9a,thr:'heart',deco:'cupidon'},
    lutin:{n:'Lutin zombie',m:2,base:'runner',hp:35,sp:5.6,sc:.72,leap:1,tint:0x2e8b3a,deco:'lutin',bonus:200},
    lapin:{n:'Lapin de Pâques zombie',m:3,base:'walker',hp:55,sp:3.4,leap:1,hi:1,tint:0xf1ece2,deco:'lapin',bonus:150},
    jardinier:{n:'Jardinier zombie',m:4,base:'walker',hp:65,sp:2.6,tint:0x6a8a3a,thr:'pot',deco:'jardinier'},
    footeux:{n:'Footeux zombie',m:5,base:'runner',hp:55,sp:4,charge:1,tint:0x2a4aa0,deco:'foot'},
    artifice:{n:'Artificier zombie',m:6,base:'exploder',hp:50,sp:3.8,boom:1,tint:0x1a3a8a,deco:'artifice'},
    plagiste:{n:'Plagiste zombie',m:7,base:'walker',hp:80,sp:2.4,thr:'ball',tint:0xff8a3d,deco:'plage'},
    ecolier:{n:'Écolier zombie',m:8,base:'runner',hp:40,sp:4.4,sc:.8,thr:'book',tint:0xc0392b,deco:'ecole'},
    citrouille:{n:'Tête de citrouille',m:9,base:'walker',hp:75,sp:2.8,thr:'pumpkin',tint:0x2a2a30,deco:'citrouille'},
    epouvantail:{n:'Épouvantail zombie',m:10,base:'walker',hp:70,sp:2.6,thr:'crow',tint:0x9a7a3a,deco:'epouv',climb:4},
    noel:{n:'Père Noël zombie',m:11,base:'tank',hp:220,sp:2.4,sc:1.2,thr:'gift',tint:0xc0221a,deco:'noel',bonus:300}};
  var MONTHZ=Object.keys(ZX).filter(function(k){return ZX[k].m!=null});
  function monthZ(){var m=new Date().getMonth();return MONTHZ.filter(function(k){return ZX[k].m===m})[0]||'citrouille'}
  var PROJ={snow:[0xf4f8ff,.22],heart:[0xff4f8a,.2],pot:[0xb5582e,.24],ball:[0xf3c623,.32],book:[0x2e86c1,.2],pumpkin:[0xff8a1a,.3],crow:[0x141210,.22],gift:[0xd81e10,.28],acid:[0x7adf3a,.2]};
  function zl(c,e){return new THREE.MeshLambertMaterial(Object.assign({color:c},e||{}))}
  function wingPair(col){var sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(.55,.32);sh.lineTo(1.05,.18);sh.lineTo(.9,-.02);sh.lineTo(1.0,-.22);sh.lineTo(.7,-.12);sh.lineTo(.55,-.34);sh.lineTo(.36,-.12);sh.lineTo(.12,-.2);sh.closePath();var geo=new THREE.ShapeGeometry(sh),m=zl(col,{side:THREE.DoubleSide});
    return [-1,1].map(function(s){var piv=new THREE.Group(),w=new THREE.Mesh(geo,m);w.scale.set(s,1,1);w.rotation.y=s*.25;piv.add(w);piv.position.set(s*.12,.62,.16);return piv})}
  function deco(m,k,D){var P=m.userData.parts;if(!P)return;var H=P.head,T=P.torso;function add(geo,mat,x,y,z,par,rx,ry,rz){var o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;(par||H).add(o);return o}
    if(D.wings){var ws=wingPair(D.wings);ws.forEach(function(w){T.add(w)});m.userData.wings=ws}
    if(k==='neige'){add(new THREE.SphereGeometry(.2,14,10,0,Math.PI*2,0,Math.PI/2),zl(0x2e5fa8),0,.17,0);add(new THREE.SphereGeometry(.07,10,8),zl(0xffffff),0,.38,0);add(new THREE.TorusGeometry(.13,.05,8,16),zl(0xe2361b),0,.82,-.01,T,Math.PI/2)}
    if(k==='cupidon'){add(new THREE.TorusGeometry(.17,.025,8,24),new THREE.MeshBasicMaterial({color:0xf3c623}),0,.42,0,H,Math.PI/2);add(new THREE.TorusGeometry(.22,.02,6,16,Math.PI),zl(0x8a5a32),.3,.4,-.25,T,0,0,Math.PI/2)}
    if(k==='lutin'){add(new THREE.ConeGeometry(.2,.55,12),zl(0x1f7a2e),0,.42,0,H,-.2);add(new THREE.BoxGeometry(.2,.06,.05),zl(0xf3c623),0,.2,-.17);add(new THREE.BoxGeometry(.22,.16,.08),zl(0xd8641a),0,-.08,-.15)}
    if(k==='lapin'){[-1,1].forEach(function(s){add(new THREE.CapsuleGeometry(.05,.4,4,8),zl(0xf1ece2),s*.08,.48,0,H,0,0,s*-.15);add(new THREE.CapsuleGeometry(.025,.3,4,8),zl(0xffb3c8),s*.08,.48,-.035,H,0,0,s*-.15)});add(new THREE.SphereGeometry(.1,10,8),zl(0xffffff),0,.05,.25,T)}
    if(k==='jardinier'){add(new THREE.CylinderGeometry(.36,.36,.03,18),zl(0xe0c070),0,.22,0);add(new THREE.CylinderGeometry(.17,.19,.15,14),zl(0xe0c070),0,.3,0);add(new THREE.SphereGeometry(.06,8,6),zl(0xe2361b),.14,.3,-.1)}
    if(k==='foot'){add(new THREE.TorusGeometry(.19,.03,6,18),zl(0xffffff),0,.2,0,H,Math.PI/2);add(new THREE.IcosahedronGeometry(.16,1),zl(0xf1ece2,{flatShading:true}),.34,-.12,-.22,T)}
    if(k==='artifice'){[[-.12,0xe2361b],[0,0xf3c623],[.12,0x3fa9ff]].forEach(function(r){add(new THREE.CylinderGeometry(.045,.045,.5,8),zl(r[1]),r[0],.6,.24,T);add(new THREE.ConeGeometry(.055,.12,8),zl(0xf1ece2),r[0],.91,.24,T)})}
    if(k==='plage'){add(new THREE.TorusGeometry(.36,.1,10,20),zl(0xff6b3a),0,.18,0,T,Math.PI/2);add(new THREE.BoxGeometry(.26,.06,.03),zl(0x141210),0,.11,-.2)}
    if(k==='ecole'){add(new THREE.BoxGeometry(.36,.42,.18),zl(0x2e86c1),0,.45,.26,T);add(new THREE.SphereGeometry(.2,14,10,0,Math.PI*2,0,Math.PI/2),zl(0xe2361b),0,.14,0);add(new THREE.BoxGeometry(.2,.03,.16),zl(0xe2361b),0,.15,-.2)}
    if(k==='citrouille'){H.children.forEach(function(o){o.visible=false});var pm=zl(0xff8a1a,{emissive:0x3a1400}),pk=add(new THREE.SphereGeometry(.3,16,12),pm,0,.1,0);pk.scale.set(1.15,.92,1.1);pk.userData.head=true;
      var gl=new THREE.MeshBasicMaterial({color:0xffe066});[-1,1].forEach(function(s){add(new THREE.ConeGeometry(.06,.08,3),gl,s*.11,.16,-.31,H,Math.PI/2)});add(new THREE.BoxGeometry(.24,.05,.02),gl,0,-.02,-.33);add(new THREE.CylinderGeometry(.03,.04,.12,6),zl(0x3a6a20),0,.4,0)}
    if(k==='epouv'){add(new THREE.CylinderGeometry(.4,.4,.03,16),zl(0xc8a050),0,.24,0);add(new THREE.ConeGeometry(.2,.3,14),zl(0xc8a050),0,.38,0);for(var i=0;i<6;i++){add(new THREE.ConeGeometry(.03,.2,4),zl(0xe0c070),(Math.random()-.5)*.3,.02,-.1+Math.random()*.2,T,Math.PI)}add(new THREE.BoxGeometry(.12,.12,.02),zl(0x8a3a3a),.1,.5,-.21,T)}
    if(k==='noel'){add(new THREE.ConeGeometry(.2,.42,14),zl(0xd81e10),0,.38,.04,H,.35);add(new THREE.TorusGeometry(.19,.05,8,18),zl(0xffffff),0,.2,0,H,Math.PI/2);add(new THREE.SphereGeometry(.07,8,6),zl(0xffffff),0,.56,.18);var bd=add(new THREE.SphereGeometry(.17,12,10),zl(0xf1ece2),0,-.06,-.1);bd.scale.set(1,1.2,.6);add(new THREE.BoxGeometry(.6,.08,.42),zl(0x141210),0,.08,0,T)}}
  var MKM={};function markMat(col){if(MKM[col])return MKM[col];var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d');g.fillStyle='#141210';g.beginPath();g.moveTo(8,10);g.lineTo(56,10);g.lineTo(32,54);g.closePath();g.fill();g.fillStyle=col;g.beginPath();g.moveTo(16,16);g.lineTo(48,16);g.lineTo(32,44);g.closePath();g.fill();
    var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;MKM[col]=new THREE.SpriteMaterial({map:t,depthTest:false,depthWrite:false,sizeAttenuation:false,transparent:true});return MKM[col]}
  function zType(){var w=V.wave,r=Math.random();
    if(V.firstOfWave){V.firstOfWave=false;return V.monthZ}
    if(w>=2&&r<.1)return V.monthZ;if(w>=6&&r<.14)return MONTHZ[Math.floor(Math.random()*MONTHZ.length)];
    r=Math.random();if(w>=3&&r<.12)return 'volant';if(w>=2&&r<.2)return 'sauteur';if(w>=2&&r<.27)return 'grimpeur';if(w>=5&&r<.3)return 'geant';
    r=Math.random();if(w>=5&&r<.07)return 'tank';if(w>=4&&r<.2)return 'armored';if(w>=3&&r<.32)return 'ghoul';if(w>=2&&r<.5)return 'runner';if(r<.62)return 'crawler';if(w>=3&&r<.7)return 'spitter';return 'walker'}
  function mkZombie(C,id,type,x,z,y){var D=ZX[type],base=D?D.base:type,m=K.zombie(base);if(D){if(D.sc)m.scale.multiplyScalar(D.sc);var P=m.userData.parts;if(P&&P.body&&D.tint!=null)P.body.material.color.set(D.tint);if(D.skin!=null&&P&&P.head)P.head.children.forEach(function(o){if(o.userData&&o.userData.head&&o.material)o.material.color.set(D.skin)});deco(m,D.deco||type,D)}
    m.position.set(x,y||0,z);C.scene.add(m);var T=D||(K.ZT&&K.ZT[type])||{hp:60,sp:2.3,sc:1},hp=T.hp*(1+V.wave*.1);
    var mk=new THREE.Sprite(markMat(D&&D.m!=null?'#f3c623':D?'#a46cf0':'#e2361b'));mk.scale.setScalar(.03/m.scale.x);mk.position.y=2.35;mk.renderOrder=20;mk.visible=false;m.add(mk);
    var zz={id:id,type:type,D:D||{},m:m,mk:mk,x:x,z:z,tx:x,tz:z,y:y||0,ty:y||0,vy:0,gr:true,hp:hp,max:hp,sp:Math.min(9,T.sp*1.45+V.wave*.12)*(.9+Math.random()*.2),alive:true,hitCd:0,atk:0,thrCd:2+Math.random()*3,leapCd:1+Math.random()*2,ph:Math.random()*6,far:0,
      pers:{sway:.5+Math.random(),bob:Math.random()*6,lean:(Math.random()-.5)*.25}};zz.sc=m.scale.x;V.zs.push(zz);V.zmap[id]=zz;return zz}
  function spawnSpot(o,fly){for(var k=0;k<40;k++){var a=Math.random()*7,d=22+Math.random()*30,x=o[0]+Math.cos(a)*d,z=o[1]+Math.sin(a)*d;if(Math.abs(x)>V.lim-3||Math.abs(z)>V.lim-3)continue;var y=fly?Math.max(6,(o[3]||0)+6+Math.random()*8):0;if(hit(x-.5,y,z-.5,x+.5,y+1.9,z+.5))continue;return [x,z,y]}return null}
  function spawnZombie(C){var pl=V.mp?mpPlayers():[[V.pos.x,V.pos.z,'me',V.pos.y]],o=pl[Math.floor(Math.random()*pl.length)],t=zType(),sp=spawnSpot(o,ZX[t]&&ZX[t].fly);if(!sp)return;var z=mkZombie(C,V.zid++,t,sp[0],sp[1],sp[2]);if(ZX[t]&&ZX[t].m!=null&&!V.mp)C.pop(ZX[t].n.toUpperCase()+' !','#f3c623','26px')}
  /* déplacement d'un zombie (chef de partie ou solo) : marche, escalade des murs, sauts, vol, charge */
  function zMove(z,dt,tg){var D=z.D,tx=tg[0]-z.x,tz=tg[1]-z.z,ty=(tg[3]||0)-z.y,d=Math.hypot(tx,tz),mv=false,hs=z.sc||1;z.ph+=dt;
    if(D.fly){var gy=(tg[3]||0)+1.1+Math.sin(z.ph*1.6)*.9,dy=gy-z.y,l=Math.hypot(tx,dy,tz)||1,s=z.sp*dt*(d<6?1.5:1),nx=z.x+tx/l*s,ny=z.y+dy/l*s,nz=z.z+tz/l*s;
      if(hit(nx-.4,ny,nz-.4,nx+.4,ny+1.7,nz+.4)){nx=z.x;nz=z.z;ny=z.y+z.sp*dt}if(!hit(nx-.4,ny,nz-.4,nx+.4,ny+1.7,nz+.4)){z.x=nx;z.y=Math.max(.6,ny);z.z=nz}else z.y+=z.sp*dt*.5;
      z.ry=Math.atan2(-tx,-tz);z.gr=false;return true}
    if(z.climb){var cs=(D.climb||2.8)*(hs>1.5?.6:1);z.y+=cs*dt;z.vy=0;var cx=z.x+z.cdx*.45,cz=z.z+z.cdz*.45;if(!hit(cx-.3,z.y+.05,cz-.3,cx+.3,z.y+1.7*hs,cz+.3)){z.x=cx;z.z=cz;z.climb=false;z.y+=.05;z.gr=false}else if(z.y>160)z.climb=false;return true}
    z.chargeT=Math.max(0,(z.chargeT||0)-dt);if(D.charge&&z.gr&&d<15&&d>4&&(z.chCd=(z.chCd||0)-dt)<=0){z.chargeT=1.1;z.chCd=4+Math.random()*2}
    var s2=z.sp*dt*(z.chargeT>0?2.4:1);
    if(d>.8&&!z.jx){var ux=tx/d,uz=tz/d,nx2=z.x+ux*s2,nz2=z.z+uz*s2,y0=z.y+.2,y1=z.y+1.7*hs,w=.3*Math.min(2,hs);
      var bx=hit(nx2-w,y0,z.z-w,nx2+w,y1,z.z+w);if(!bx)z.x=nx2;var bz=hit(z.x-w,y0,nz2-w,z.x+w,y1,nz2+w);if(!bz)z.z=nz2;var b=bx||bz;
      if(b&&b.tree){var px=z.x-uz*s2,pz=z.z+ux*s2;if(!hit(px-w,y0,pz-w,px+w,y1,pz+w)){z.x=px;z.z=pz}}
      else if(b&&!b.car&&z.gr){if(b.y1-z.y<.8)z.y=b.y1+.01;else{z.climb=true;z.cdx=bx?(ux>0?1:-1):0;z.cdz=bx?0:(uz>0?1:-1)}}
      mv=true}
    if(D.leap&&z.gr&&d<18&&d>3&&(z.leapCd-=dt)<=0){z.leapCd=2.2+Math.random()*2;var jh=D.hi?13:9;z.vy=Math.min(18,jh+Math.max(0,ty)*1.1);var js=Math.min(15,d*1.1);z.jx=tx/d*js;z.jz=tz/d*js;z.gr=false}
    if(z.jx){var jx=z.x+z.jx*dt,jz=z.z+z.jz*dt;if(!hit(jx-.3,z.y+.2,jz-.3,jx+.3,z.y+1.7*hs,jz+.3)){z.x=jx;z.z=jz}else{z.jx=z.jz=0}}
    z.vy-=24*dt;var ny2=z.y+z.vy*dt,fb=z.vy<=0?hit(z.x-.25,ny2,z.z-.25,z.x+.25,z.y,z.z+.25):null;
    if(fb&&!fb.car&&fb.y1<=z.y+.3){z.y=fb.y1;z.vy=0;z.gr=true;z.jx=z.jz=0}else if(ny2<=0){z.y=0;z.vy=0;z.gr=true;z.jx=z.jz=0}else{z.y=ny2;z.gr=false}
    z.ry=Math.atan2(-tx,-tz);return mv||!z.gr}
  /* projectiles lancés par les zombies : chacun les simule chez lui et ne compte que les coups qu'il reçoit */
  function throwP(C,kind,p,v){var P2=PROJ[kind]||PROJ.acid,m;
    if(kind==='book'||kind==='gift'){m=new THREE.Mesh(new THREE.BoxGeometry(P2[1]*1.4,P2[1],P2[1]*1.1),zl(P2[0]));if(kind==='gift'){var rb=new THREE.Mesh(new THREE.BoxGeometry(P2[1]*1.45,P2[1]*1.05,.06),zl(0xf3c623));m.add(rb)}}
    else if(kind==='crow'){m=new THREE.Group();var bd=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),zl(0x141210));bd.scale.set(1,.8,1.6);m.add(bd);[-1,1].forEach(function(s){var w=new THREE.Mesh(new THREE.BoxGeometry(.4,.02,.16),zl(0x141210));w.position.x=s*.24;m.add(w)});var bk=new THREE.Mesh(new THREE.ConeGeometry(.04,.12,4),zl(0xf3a020));bk.rotation.x=-Math.PI/2;bk.position.z=-.24;m.add(bk)}
    else{m=new THREE.Mesh(new THREE.SphereGeometry(P2[1],10,8),zl(P2[0],kind==='pumpkin'?{emissive:0x3a1400}:{}))}
    m.position.set(p[0],p[1],p[2]);C.scene.add(m);V.zp.push({m:m,k:kind,p:new THREE.Vector3(p[0],p[1],p[2]),v:new THREE.Vector3(v[0],v[1],v[2]),t:0})}
  function zThrow(C,z,tg){var dx=tg[0]-z.x,dz=tg[1]-z.z,d=Math.hypot(dx,dz),hy=z.y+1.6*(z.sc||1),ty=(tg[3]||0)+1.1,crow=z.D.thr==='crow',tt=Math.max(.5,d/(crow?16:15)),g=crow?0:12,v=[dx/tt,(ty-hy)/tt+.5*g*tt,dz/tt],o=[z.x,hy,z.z];
    if(rayWorld(new THREE.Vector3(o[0],o[1],o[2]),new THREE.Vector3(dx,ty-hy,dz).normalize(),Math.hypot(d,ty-hy)-.5).b)return false;
    z.atk=.45;throwP(C,z.D.thr,o,v);if(V.mp)mpSend({t:'vt-zp',k:z.D.thr,p:o.map(function(a){return +a.toFixed(2)}),v:v.map(function(a){return +a.toFixed(2)})});return true}
  function projStep(C,dt){var p=V.pos;V.zp=V.zp.filter(function(q){q.t+=dt;if(q.k!=='crow')q.v.y-=12*dt;q.p.addScaledVector(q.v,dt);q.m.position.copy(q.p);q.m.rotation.x+=dt*6;if(q.k==='crow'){q.m.lookAt(q.p.clone().add(q.v));q.m.children[1].rotation.z=Math.sin(q.t*30)*.6;q.m.children[2].rotation.z=-Math.sin(q.t*30)*.6}
      var me=Math.hypot(q.p.x-p.x,q.p.y-(p.y+1.0),q.p.z-p.z),done=q.t>5||q.p.y<0||!!hit(q.p.x-.1,q.p.y-.1,q.p.z-.1,q.p.x+.1,q.p.y+.1,q.p.z+.1);
      if(me<1.0&&!V.over){done=true;playerHit(C,q.k,q.v)}
      if(done){C.scene.remove(q.m);if(q.k==='pumpkin'||q.k==='gift')burst(C,q.p,q.k==='gift'?0xd81e10:0xff8a1a);else spark(C,q.p,PROJ[q.k]?PROJ[q.k][0]:0xffffff);return false}return true})}
  /* ---------- v57 : mode Survie (solo ou à plusieurs) : vie, K.O., pauses entre les vagues, boss toutes les 5 vagues ---------- */
  /* pouvoirs d'admin (pouvoirs.js) */
  function pv(k){return !!PP.pouv&&PP.pouv.on('volt',k)}
  function dmgMe(C,n){if(!V.surv||V.dead||V.over||pv('god'))return;V.hp=Math.max(0,V.hp-n);V.regT=4;V.hurt=.45;if(V.hp<=0){V.hp=0;sfx.play('lose');C.shake(12);if(!V.mp){finish(C);return}if(PP.regarde){var v0=V;setTimeout(function(){PP.regarde('volt',function(){var n=performance.now();return V===v0&&V.dead&&!V.over?Object.keys(V.rp).filter(function(id){var r=V.rp[id];return !r.d&&n-r.t<4000}):[]},true)},1600)}V.dead=true;V.grap=null;V.trig=false;V.grapKey=false;V.wr=null;if(V.gun)V.gun.visible=false;var ko=V.ui&&V.ui.querySelector('.vt-ko');if(ko)ko.hidden=false;C.pop('K.O.','#e2361b','56px');mpSend({t:'vt-p',x:+V.pos.x.toFixed(2),y:+V.pos.y.toFixed(2),z:+V.pos.z.toFixed(2),yw:+V.yaw.toFixed(2),s:V.score,k:V.kills,d:1})}}
  function waveBreak(C,w){V.ammo=WEAP.map(function(x){return x.mag});V.reload=0;V.hp=100;V.regT=0;if(V.dead){V.dead=false;V.vel.set(0,0,0);if(V.gun)V.gun.visible=true;C.pop('DE RETOUR !','#f3c623','40px')}var ko=V.ui&&V.ui.querySelector('.vt-ko');if(ko)ko.hidden=true;sfx.play('win');C.pop('VAGUE '+w+' TERMINÉE','#f3c623','44px');inv()}
  function startWave(C){V.wave++;V.spawnT=1;V.toSpawn=Math.min(70,5+V.wave*3);C.pop('VAGUE '+V.wave,'#e2361b','56px');
    if(V.wave%5===0){var pl=mpPlayers(),o=pl[0],sp=spawnSpot(o,false);if(sp){var z=mkZombie(C,V.zid++,'geant',sp[0],sp[1],sp[2]);z.boss=1;z.max=z.hp=Math.round(z.hp*(1+V.wave*.1));z.sp=(z.sp||1.7)*1.15;C.pop('BOSS : GÉANT !','#e2361b','40px')}}}
  function allDead(){if(!V.dead)return false;var now=performance.now();return Object.keys(V.rp).every(function(id){var r=V.rp[id];return r.d||now-r.t>4000})}
  function playerHit(C,k,dir){if(V.dead)return;var v=V.vel,pen={snow:20,heart:20,pot:30,ball:15,book:25,pumpkin:40,crow:20,gift:40,acid:30,slam:60,boom:50}[k]||30;if(V.surv)dmgMe(C,Math.round(pen*.5));else V.score=Math.max(0,V.score-pen);V.hurt=.4;sfx.play('lose');C.shake(k==='slam'||k==='boom'?10:4);
    if(dir){var l=Math.hypot(dir.x,dir.z)||1;v.x+=dir.x/l*(k==='ball'?14:6);v.z+=dir.z/l*(k==='ball'?14:6)}if(k==='slam'||k==='boom'||k==='pumpkin'||k==='gift'){v.y=Math.max(v.y,9);V.ground=false}
    if(k==='snow'){V.slowT=2.5;C.pop('GELÉ !','#bfe0ff','28px')}else if(k==='heart'){V.slowT=1.6;C.pop('AMOUREUX…','#ff6b9a','28px')}else if(k==='crow'){C.pop('CROÂ !','#f1ece2','26px')}}
  function fireworks(C,pos){[0xe2361b,0x3fa9ff,0xf3c623,0xf1ece2,0x3fbf6a].forEach(function(c){burst(C,new THREE.Vector3(pos.x,pos.y+1+Math.random()*2,pos.z),c)});sfx.play('hit');C.shake(5)}
  function slamFx(C,z){var r=new THREE.Mesh(new THREE.TorusGeometry(1,.12,6,28),new THREE.MeshBasicMaterial({color:0xd8cfc0,transparent:true,opacity:.9,depthWrite:false}));r.rotation.x=Math.PI/2;r.position.set(z.x,z.y+.15,z.z);C.scene.add(r);V.fx.push({m:r,t:.45,v:new THREE.Vector3(),grow:14,disp:true});for(var i=0;i<2;i++)burst(C,new THREE.Vector3(z.x,z.y+.2,z.z),0x8a7a60);sfx.play('hit');if(Math.hypot(V.pos.x-z.x,V.pos.z-z.z)<14)C.shake(7)}
  /* poses en plus des animations de Zone Morte : escalade, vol (ailes qui battent), saut, coup de poing au sol du géant */
  function zPose(z,dt){var P=z.m.userData.parts;if(!P||!P.arms)return;var t=performance.now()/1000+z.pers.bob;
    z.m.rotation.z=z.pers.lean*(z.climb||z.D.fly?0:1);
    if(z.climb){var a=Math.sin(t*9);P.arms[0].rotation.x=2.7+a*.45;P.arms[1].rotation.x=2.7-a*.45;P.arms[0].rotation.z=-.15;P.arms[1].rotation.z=.15;P.legs[0].rotation.x=.6-a*.5;P.legs[1].rotation.x=.6+a*.5;if(P.knees){P.knees[0].rotation.x=.8;P.knees[1].rotation.x=.8}P.root.rotation.x=-.12;P.head.rotation.x=-.5}
    else if(z.D.fly){var f=Math.sin(t*13);(z.m.userData.wings||[]).forEach(function(w,i){w.rotation.y=(i?-1:1)*(.35+f*.75);w.rotation.z=(i?1:-1)*f*.25});P.legs[0].rotation.x=-.35+Math.sin(t*3)*.15;P.legs[1].rotation.x=-.5-Math.sin(t*3)*.15;P.arms[0].rotation.x=1.5+Math.sin(t*4)*.2;P.arms[1].rotation.x=1.4-Math.sin(t*4)*.2;P.root.rotation.x=.35}
    else if(!z.gr&&z.vy!==0){P.legs[0].rotation.x=-.9;P.legs[1].rotation.x=-.5;if(P.knees){P.knees[0].rotation.x=1.3;P.knees[1].rotation.x=1.1}P.arms[0].rotation.x=2.4;P.arms[1].rotation.x=2.2}
    if(z.slam>0){var k=1-z.slam/.9;var up=k<.6?k/.6:1-(k-.6)/.4*1.2;P.arms[0].rotation.x=P.arms[1].rotation.x=Math.max(.2,3*up);P.root.rotation.x=k<.6?-.2:.5}
    if(z.D.wings&&!z.D.fly){}}
  /* ---------- v110 : mode Exploration : 30 pièces cachées sur les toits des 6 quartiers ---------- */
  function spawnCoins(C){var r=rng(555),cand=BOX.filter(function(b){return !b.wall&&!b.tree&&!b.pad&&!b.car&&b.y1>3&&b.x1-b.x0>1.2&&b.z1-b.z0>1.2&&b.y1<140}),by={};
    cand.forEach(function(b){var k=districtAt((b.x0+b.x1)/2,(b.z0+b.z1)/2);(by[k]||(by[k]=[])).push(b)});
    V.coins=[];var per={centre:6,ville:6,port:5,chantier:5,parc:4,usine:4},gm=new THREE.MeshStandardMaterial({color:0xf3c623,roughness:.25,metalness:.7,emissive:0x5a3a00}),bm=new THREE.MeshBasicMaterial({color:0xf3c623,transparent:true,opacity:.16,depthWrite:false});
    Object.keys(per).forEach(function(k){var L=by[k]||[],n=0;while(n<per[k]&&L.length){var b=L.splice(Math.floor(r()*L.length),1)[0],x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,y=b.y1+1.2;if(hit(x-.4,y-.8,z-.4,x+.4,y+.8,z+.4))continue;
      var g=new THREE.Group(),c=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.12,24),gm);c.rotation.x=Math.PI/2;g.add(c);var st=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.16),new THREE.MeshBasicMaterial({color:0xe2361b}));st.rotation.z=Math.PI/4;g.add(st);
      var beam=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,40,6),bm);beam.position.y=20;g.add(beam);g.position.set(x,y,z);C.scene.add(g);V.coins.push({g:g,x:x,y:y,z:z,k:k,alive:true});n++}})}
  /* ---------- à plusieurs (salon) : le chef fait vivre les zombies, chacun envoie sa position ---------- */
  function mpPlayers(){var l=V.dead?[]:[[V.pos.x,V.pos.z,'me',V.pos.y]],now=performance.now();Object.keys(V.rp).forEach(function(id){var r=V.rp[id];if(now-r.t<4000&&!r.d)l.push([r.x,r.z,id,r.y])});if(!l.length)l.push([V.pos.x,V.pos.z,'me',V.pos.y]);return l}
  function mpSend(d){if(V.mp&&V.C&&V.C.net)try{V.C.net.relay(d)}catch(e){}}
  function rpModel(C,id){var av=null,nm='?';(C.net.players||[]).forEach(function(q){if(q.id===id){av=q.av;nm=q.name}});var m=null;
    if(av&&PP.perso&&PP.perso.build){try{m=PP.perso.build(av)}catch(e){m=null}}
    if(!m){m=new THREE.Group();var b=new THREE.Mesh(new THREE.CapsuleGeometry(.35,1,4,10),lam(0x3fa9ff));b.position.y=.9;m.add(b);var h=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),lam(0xd9a07a));h.position.y=1.75;m.add(h)}
    var c=document.createElement('canvas');c.width=256;c.height=64;var g=c.getContext('2d');g.fillStyle='rgba(20,18,16,.8)';g.fillRect(0,8,256,48);g.fillStyle='#3fa9ff';g.fillRect(0,8,8,48);g.fillStyle='#f1ece2';g.font='700 30px "IBM Plex Mono",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(String(nm).slice(0,12),132,33);
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));sp.scale.set(2.2,.55,1);sp.position.y=2.45;m.add(sp);
    m.traverse(function(o){if(o.isMesh)o.castShadow=true});C.scene.add(m);return {m:m,n:nm,x:0,y:0,z:0,tx:0,ty:0,tz:0,yaw:0,s:0,k:0,t:0,ph:0}}
  function onNet(C,msg){if(msg.t!=='rel'||!V)return;var d=msg.d||{},from=msg.from;if(!d.t||d.t.indexOf('vt-')!==0)return;
    if(d.t==='vt-go'){if(!C.running&&PP.cur()==='volt'&&!V.host){C.d.start(C);C.go()}return}
    if(d.t==='vt-p'){var r=V.rp[from];if(!r)r=V.rp[from]=rpModel(C,from);if(!r.t){r.x=d.x;r.y=d.y;r.z=d.z}r.tx=d.x;r.ty=d.y;r.tz=d.z;r.yaw=d.yw;r.s=d.s;r.k=d.k;r.d=!!d.d;r.t=performance.now();return}
    if(d.t==='vt-bye'){var r2=V.rp[from];if(r2){C.scene.remove(r2.m);delete V.rp[from]}return}
    if(V.host){if(d.t==='vt-h'){var z=V.zmap[d.id];if(z&&z.alive)hurtZ(C,z,d.d,!!d.h,from)}return}
    if(d.t==='vt-z'){if(d.br&&!V.brk&&V.wave)waveBreak(C,V.wave);V.brk=d.br||0;V.wave=d.w;V.time=d.tm;var seen={};d.z.forEach(function(e){var z=V.zmap[e[0]];if(!z){z=mkZombie(C,e[0],e[1],e[2],e[3],e[7]||0)}if(!z.alive)return;seen[e[0]]=1;z.tx=e[2];z.tz=e[3];z.ry=e[4];z.hpF=e[5];if(e[6]&&!z.atkN)z.atk=.45;z.atkN=!!e[6];z.ty=e[7]||0;z.climb=!!(e[8]&1);z.gr=!(e[8]&2);if(e[9]&&e[9]!==z.slamN){z.slamN=e[9];z.slamHit=1}});
      if(d.c)d.c.forEach(function(e,i){var c=V.cars&&V.cars[i];if(c)c.ts=e});
      V.zs.forEach(function(z){if(z.alive&&!seen[z.id]){z.alive=false;C.scene.remove(z.m)}});return}
    if(d.t==='vt-k'){var zk=V.zmap[d.id];if(zk&&zk.alive){if(d.b){fireworks(C,new THREE.Vector3(zk.x,zk.y,zk.z));if(Math.hypot(V.pos.x-zk.x,V.pos.z-zk.z)<4&&Math.abs(V.pos.y-zk.y)<2.5)playerHit(C,'boom',new THREE.Vector3(V.pos.x-zk.x,0,V.pos.z-zk.z))}killZ(C,zk,d.by===C.net.me.id,!!d.h)}return}
    if(d.t==='vt-zp'){throwP(C,d.k,d.p,d.v);return}
    if(d.t==='vt-end'){V.board=d.b;finish(C);return}}
  function mpStep(C,dt){V.sendT=(V.sendT||0)-dt;if(V.sendT<=0){V.sendT=.08;mpSend({t:'vt-p',x:+V.pos.x.toFixed(2),y:+V.pos.y.toFixed(2),z:+V.pos.z.toFixed(2),yw:+V.yaw.toFixed(2),s:V.score,k:V.kills,d:V.dead?1:0})}
    if(V.host){V.zsT=(V.zsT||0)-dt;if(V.zsT<=0){V.zsT=.1;mpSend({t:'vt-z',w:V.wave,br:V.brk>0?Math.ceil(V.brk):0,tm:+V.time.toFixed(1),z:V.zs.filter(function(z){return z.alive}).map(function(z){return [z.id,z.type,+z.x.toFixed(2),+z.z.toFixed(2),+(z.ry||0).toFixed(2),+(z.hp/z.max).toFixed(2),z.atk>0?1:0,+z.y.toFixed(2),(z.climb?1:0)|(z.gr?0:2),z.slamN||0]}),c:(V.cars||[]).map(function(c){return +c.s.toFixed(1)})})}}
    Object.keys(V.rp).forEach(function(id){var r=V.rp[id],k=Math.min(1,dt*12),ox=r.x,oz=r.z;r.x+=(r.tx-r.x)*k;r.y+=(r.ty-r.y)*k;r.z+=(r.tz-r.z)*k;r.m.position.set(r.x,r.y+(r.d?.3:0),r.z);r.m.rotation.y=r.yaw;r.m.rotation.x+=((r.d?-1.45:0)-r.m.rotation.x)*k;r.m.visible=performance.now()-r.t<4000;
      var sp=Math.hypot(r.x-ox,r.z-oz)/Math.max(dt,1e-3);r.ph+=dt*Math.min(14,sp*1.2);var P2=r.m.userData.parts;if(P2&&P2.legs){var sw=sp>.5?Math.sin(r.ph)*.7:0;P2.legs[0].rotation.x=sw;P2.legs[1].rotation.x=-sw;if(P2.arms){P2.arms[0].rotation.x=-sw*.6;P2.arms[1].rotation.x=-1.2}}})}
  function killZ(C,z,mine,head){z.alive=false;z.die=.6;if(z.mk)z.mk.visible=false;burst(C,new THREE.Vector3(z.x,z.y+1.2,z.z),z.D&&z.D.tint!=null?z.D.tint:0x7aa868);sfx.play('hit');
    if(mine&&z.boss){V.score+=1500;C.pop('BOSS VAINCU +1500','#f3c623','34px')}if(mine&&z.D&&z.D.bonus){V.score+=z.D.bonus;C.pop((z.D.n||'')+' +'+z.D.bonus,'#f3c623','26px')}
    if(mine){V.kills++;var mz=Math.max(1,V.combo||0)*(V.ground?1:2);V.score+=(head?150:100)*mz;if(V.combo)V.comboT=5;if(!V.ground)C.pop('EN L\'AIR x2','#f3c623','26px');hitMark(true);if(head)C.pop('TÊTE !','#e2361b','30px')}}
  /* ---------- tir ---------- */
  function muzzleWorld(C){var m=V.gun.userData.mz.clone().multiplyScalar(V.gun.scale.x).add(V.gun.position);return m.applyQuaternion(C.cam.quaternion).add(C.cam.position)}
  function boxNormal(p,b){var best=1e9,n=[0,1,0];[['x',1,0,0],['y',0,1,0],['z',0,0,1]].forEach(function(a){var d0=Math.abs(p[a[0]]-b[a[0]+'0']),d1=Math.abs(p[a[0]]-b[a[0]+'1']);if(d0<best){best=d0;n=[-a[1],-a[2],-a[3]]}if(d1<best){best=d1;n=[a[1],a[2],a[3]]}});return new THREE.Vector3(n[0],n[1],n[2])}
  function decal(C,p,b){if(!V.decM)V.decM=new THREE.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    var n=boxNormal(p,b),m=new THREE.Mesh(V.decG||(V.decG=new THREE.CircleGeometry(.07,8)),V.decM);m.position.copy(p).addScaledVector(n,.01);m.lookAt(p.clone().add(n));C.scene.add(m);V.decals.push(m);if(V.decals.length>80)C.scene.remove(V.decals.shift())}
  function tracer(C,a,b,col){var geo=new THREE.BufferGeometry().setFromPoints([a,b]),l=new THREE.Line(geo,new THREE.LineBasicMaterial({color:col||0xffe2a0,transparent:true,opacity:.85}));C.scene.add(l);V.fx.push({m:l,t:.06,v:new THREE.Vector3(),disp:true})}
  function hitMark(kill){var h=V.ui&&V.ui.querySelector('.vt-hit');if(!h)return;h.style.borderColor=kill?'#e2361b':'#fff';h.style.opacity=1;h.style.transform='scale('+(kill?1.4:1)+') rotate(45deg)';V.hitT=.18}
  function hurtZ(C,z,dmg,head,by){if(!by&&pv('one'))dmg=1e6;z.flinch=.15;if(!by)hitMark(false);if(V.mp&&!V.host){mpSend({t:'vt-h',id:z.id,d:Math.round(dmg),h:head?1:0});return}z.hp-=dmg;if(z.hp<=0&&z.alive){var mine=!by;killZ(C,z,mine,head);if(V.mp)mpSend({t:'vt-k',id:z.id,by:by||C.net.me.id,h:head?1:0})}}
  function hitTarget(C,t){t.alive=false;C.scene.remove(t.g);V.hits++;var mu=Math.max(1,V.combo||0)*(V.ground?1:2);V.score+=100*mu;if(V.combo)V.comboT=5;sfx.play('win');burst(C,t.g.position,0xe2361b);hitMark(true);C.pop(V.ground?'+'+100*mu:'EN L\'AIR +'+100*mu,'#f3c623','34px');if(V.tg.every(function(t){return !t.alive}))finish(C)}
  function fire(C){var W=WEAP[V.w];if(V.fireCd>0||V.reload>0||V.swap>0)return;if(V.ammo[V.w]<=0){reload();return}if(!pv('mun'))V.ammo[V.w]--;V.fireCd=W.cd;V.recoil=Math.min(1.2,V.recoil+W.kick);V.pitch=Math.min(1.5,V.pitch+W.climb*(.7+Math.random()*.6));V.yaw+=(Math.random()-.5)*W.climb*.6;
    sfx.play(WEAP[V.w].rk?'go':'shoot');var fl=V.gun.userData.flash;fl.visible=true;fl.rotation.z=Math.random()*3;fl.scale.setScalar((WEAP[V.w].pel>1)?1.6:WEAP[V.w].rk?2:1);V.flashT=.05;if(V.mLight){V.mLight.intensity=WEAP[V.w].rk?6:4}
    if(V.gun.userData.pump)V.pumpT=.45;if(V.gun.userData.slide)V.slideT=.08;
    var o=C.cam.position.clone(),mzw=muzzleWorld(C);
    if(WEAP[V.w].rk){var d0=new THREE.Vector3(0,0,-1).applyQuaternion(C.cam.quaternion),rk=new THREE.Group(),body=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.4,8),lam(0x4a5a3a));body.rotation.x=Math.PI/2;rk.add(body);var tip=new THREE.Mesh(new THREE.ConeGeometry(.06,.14,8),lam(0xe2361b));tip.rotation.x=-Math.PI/2;tip.position.z=-.27;rk.add(tip);var fire2=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xffb347}));fire2.position.z=.24;rk.add(fire2);
      rk.position.copy(mzw);rk.lookAt(mzw.clone().add(d0));C.scene.add(rk);V.rockets.push({m:rk,p:mzw.clone(),v:d0.multiplyScalar(48),t:0,o:o.clone(),dir:d0.clone().normalize()});return}
    var spread=W.sp*(V.ground?1:1.4)*(Math.hypot(V.vel.x,V.vel.z)>9?1.3:1);
    for(var p=0;p<W.pel;p++){var d=new THREE.Vector3((Math.random()-.5)*spread*2,(Math.random()-.5)*spread*2,-1).normalize().applyQuaternion(C.cam.quaternion);
      var wr=rayWorld(o,d,200),best=wr.t,what=null;
      (V.tg||[]).forEach(function(t){if(!t.alive)return;var oc=new THREE.Vector3(t.g.position.x-o.x,t.g.position.y-o.y,t.g.position.z-o.z),tc=oc.dot(d);if(tc<0||tc>best)return;var d2=oc.lengthSq()-tc*tc;if(d2<.85*.85){best=tc;what={t:t}}});
      (V.zs||[]).forEach(function(z){if(!z.alive)return;var zs0=z.sc||1;(z.type==='crawler'?[[.55,.28,2],[.35,.55,1]]:[[1.95,.26,2],[1.35,.42,1],[.6,.35,1]]).forEach(function(sp){var oc=new THREE.Vector3(z.x-o.x,z.y+sp[0]*zs0-o.y,z.z-o.z),tc=oc.dot(d);if(tc<0||tc>best)return;var d2=oc.lengthSq()-tc*tc;if(d2<sp[1]*sp[1]*zs0*zs0){best=tc;what={z:z,mul:sp[2]}}})});
      var hp=o.clone().addScaledVector(d,Math.min(best,200));spark(C,hp,what?(what.z?0x9a1a10:0xf3c623):0xcfc8bb);if(p<3||Math.random()<.3)tracer(C,mzw,hp);
      if(!what&&wr.b&&best<200)decal(C,hp,wr.b);
      if(what&&what.t)hitTarget(C,what.t);
      if(what&&what.z){var dmg=W.dmg*what.mul*((WEAP[V.w].pel>1)?Math.max(.4,1-best/30):1);hurtZ(C,what.z,dmg,what.mul>1)}}}
  function explode(C,pos){sfx.play('hit');C.shake(8);for(var i=0;i<3;i++)burst(C,pos,i?0xff8a3d:0xf3c623);
    var ball=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.85,depthWrite:false}));ball.position.copy(pos);C.scene.add(ball);V.fx.push({m:ball,t:.35,v:new THREE.Vector3(),grow:14,disp:true});
    if(V.mLight){V.mLight.intensity=10}
    var RAD=5.5;(V.zs||[]).forEach(function(z){if(!z.alive)return;var d=Math.hypot(z.x-pos.x,z.y+1-pos.y,z.z-pos.z);if(d<RAD)hurtZ(C,z,RKT.dmg*(1-d/RAD*.6),false)});
    (V.tg||[]).forEach(function(t){if(t.alive&&t.g.position.distanceTo(pos)<RAD-1)hitTarget(C,t)});
    var me=new THREE.Vector3(V.pos.x,V.pos.y+.9,V.pos.z),dv=me.clone().sub(pos),dd=dv.length();
    if(dd<RAD){var f=(1-dd/RAD);dv.normalize();V.vel.addScaledVector(dv,26*f);V.vel.y=Math.max(V.vel.y,0)+16*f;V.ground=false;V.jumps=1;if(f>.25)trick(C,'ROCKET JUMP',120)}}
  function rocketStep(C,dt){V.rockets=V.rockets.filter(function(r){r.t+=dt;var np=r.p.clone().addScaledVector(r.v,dt),boom=null;
      var seg=np.clone().sub(r.p),len=seg.length(),dir=seg.clone().normalize(),wr=rayWorld(r.p,dir,len+.1);if(wr.b&&wr.t<=len+.1)boom=r.p.clone().addScaledVector(dir,Math.max(0,wr.t-.15));
      if(!boom&&np.y<=.1)boom=new THREE.Vector3(np.x,.15,np.z);
      if(!boom)(V.zs||[]).forEach(function(z){if(!boom&&z.alive&&Math.hypot(z.x-np.x,z.z-np.z)<.7*(z.sc||1)&&np.y<z.y+2.1*(z.sc||1)&&np.y>z.y-.2)boom=np.clone()});
      if(!boom)(V.tg||[]).forEach(function(t){if(!boom&&t.alive&&t.g.position.distanceTo(np)<1)boom=np.clone()});
      if(!boom&&r.t>4)boom=np.clone();
      if(boom){C.scene.remove(r.m);explode(C,boom);return false}
      r.p.copy(np);r.m.position.copy(np);if(Math.random()<.7){var sm=new THREE.Mesh(V.smG||(V.smG=new THREE.SphereGeometry(.14,6,4)),new THREE.MeshBasicMaterial({color:0xd8d2c8,transparent:true,opacity:.6,depthWrite:false}));sm.position.copy(np);C.scene.add(sm);V.fx.push({m:sm,t:.5,v:new THREE.Vector3(0,.6,0),grow:2,fade:true,disp:'mat'})}return true})}
  function reload(){var W=WEAP[V.w];if(V.reload>0||V.ammo[V.w]===W.mag)return;V.reload=W.rl;sfx.play('tick')}
  function spark(C,p,col){var m=new THREE.Mesh(new THREE.SphereGeometry(.08,6,4),new THREE.MeshBasicMaterial({color:col}));m.position.copy(p);C.scene.add(m);V.fx.push({m:m,t:.25,v:new THREE.Vector3(),disp:true})}
  function burst(C,p,col){for(var i=0;i<14;i++){var m=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.14),new THREE.MeshBasicMaterial({color:i%2?col:0xf1ece2}));m.position.copy(p);C.scene.add(m);V.fx.push({m:m,t:.7,v:new THREE.Vector3((Math.random()-.5)*9,Math.random()*8,(Math.random()-.5)*9),disp:true})}}
  function mpEnd(C){var b=[{n:C.net.me.name||'Chef',s:V.score,k:V.kills}];Object.keys(V.rp).forEach(function(id){var r=V.rp[id];b.push({n:r.n,s:r.s||0,k:r.k||0})});b.sort(function(a,c){return c.k-a.k||c.s-a.s});V.board=b;mpSend({t:'vt-end',b:b})}
  function finish(C){if(V.over)return;V.over=true;if(V.ui){V.ui.querySelector('.vt-ko').hidden=true;V.ui.querySelector('.vt-wv').hidden=true}C.stop();if(document.pointerLockElement)document.exitPointerLock();sfx.play('win');
    if(V.mode==='course'){var tc=Math.round(V.time*10)/10,nbc=C.best('course',tc,true);if(tc<90)C.win();C.over('Course terminée !','Les '+V.rings.length+' anneaux en <b>'+tc.toFixed(1)+' s</b>'+(nbc?'<br><b>Nouveau record !</b>':'<br>Record : '+C.best('course')+' s')+'<br>Astuce : grappin vers le haut, puis course sur les murs pour garder ta vitesse.','Rejouer')}
    else if(V.mode==='explo'){var te=Math.round(V.time*10)/10,nbe=C.best('explo',te,true);if(te<600)C.win();C.over('Toutes les pièces !','30 pièces en <b>'+Math.floor(te/60)+' min '+Math.round(te%60)+' s</b>'+(nbe?'<br><b>Nouveau record !</b>':''),'Rejouer')}
    else if(V.mode==='cibles'){var t=Math.round(V.time*10)/10,nb=C.best('temps',t,true);if(t<120)C.win();C.over('Toutes les cibles !','Temps : <b>'+t.toFixed(1)+' s</b>'+(nb?'<br><b>Nouveau record !</b>':'<br>Record : '+C.best('temps')+' s'),'Rejouer')}
    else if(V.surv&&!V.mp){var nbw=C.best('vague',V.wave);if(V.wave>=10)C.win();C.over('K.O. à la vague '+V.wave,'<b>'+V.score+'</b> points · '+V.kills+' zombies · '+Math.floor(V.time/60)+' min '+Math.round(V.time%60)+' s'+(nbw?'<br><b>Nouveau record : vague '+V.wave+' !</b>':'<br>Record : vague '+C.best('vague'))+'<br>Astuce : reste en hauteur et bouge sans arrêt, ta vie remonte toute seule.','Rejouer')}
    else if(V.mp&&V.board){var me=C.net.me.name;C.over(V.surv?'Toute l\'équipe est K.O.':'Fin de la partie','Vous avez tenu jusqu\'à la vague <b>'+V.wave+'</b><br>'+V.board.map(function(r,i){return (i+1)+'. '+(r.n===me?'<b>'+PP.esc(r.n)+'</b>':PP.esc(r.n))+' · '+r.k+' zombies · '+r.s+' pts'}).join('<br>'),V.host?'Rejouer':'OK')}
    else{var nb2=C.best('pts',V.score);if(V.kills>=40)C.win();C.over('Fin de la partie','<b>'+V.score+'</b> points · '+V.kills+' zombies · vague '+V.wave+(nb2?'<br><b>Nouveau record !</b>':''),'Rejouer')}}
  /* ---------- interface (viseur, inventaire, mini-carte) ---------- */
  /* HUD : on ne réécrit un élément que si son contenu change (sinon le navigateur recalcule la page à chaque image) */
  function vtSet(el,h,txt){if(!el||el._h===h)return;el._h=h;if(txt)el.textContent=h;else el.innerHTML=h}
  function ui(C){var st=C.cv.parentNode;vtCss();if(!V.ui){var d=document.createElement('div');d.className='vt-ui';d.innerHTML='<div class="vt-cross"></div><canvas class="vt-map" width="160" height="160"></canvas><div class="vt-zone" style="position:absolute;left:12px;top:12px;background:#141210;color:#f1ece2;font:700 11px IBM Plex Mono,monospace;padding:5px 9px;letter-spacing:.04em"></div><div class="vt-inv"></div><div class="vt-ammo"></div><div class="vt-hp" hidden>VIE<b>100</b><div><i></i></div></div><div class="vt-wv" hidden></div><div class="vt-ko" hidden><div><b>K.O.</b>tu reviens à la prochaine vague</div></div><div class="vt-speed"></div><div class="vt-hurt"></div><div class="vt-hit" style="position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px 0 0 -10px;border:2px solid #fff;border-radius:2px;opacity:0;transform:rotate(45deg);box-shadow:0 0 0 1px rgba(0,0,0,.4)"></div><div class="vt-fast" style="position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse at center,transparent 48%,rgba(255,255,255,.55) 135%)"></div><div class="vt-gr" style="position:absolute;left:50%;top:50%;width:36px;height:36px;margin:-18px 0 0 -18px;border:2px solid #f3c623;border-radius:50%;opacity:0;transition:opacity .1s"></div><div class="vt-combo" style="position:absolute;left:50%;top:14%;transform:translateX(-50%);text-align:center;color:#fff;font:400 34px Anton,Impact,sans-serif;text-shadow:0 2px 0 #141210;line-height:1;opacity:0"></div>';st.appendChild(d);V.ui=d}
    V.ui.hidden=false;V.ui.querySelector('.vt-ko').hidden=true;V.ui.querySelector('.vt-wv').hidden=true;inv()}
  /* v57 : vraie barre d'armes en bas (icônes des armes de Zone Morte, munitions de chaque arme, grappin), au style du site */
  function vtCss(){if(document.getElementById('vt-css'))return;var st=document.createElement('style');st.id='vt-css';st.textContent=
    '.vt-ui .vt-inv{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:6px;align-items:flex-end}'+
    '.vt-ui .vt-slot{position:relative;box-sizing:border-box;width:clamp(58px,7.4vw,84px);height:clamp(46px,5.8vw,60px);background:rgba(20,18,16,.78);border:2px solid rgba(241,236,226,.22);display:flex;align-items:center;justify-content:center;transition:transform .12s,border-color .12s,background .12s;padding:0}'+
    '.vt-ui .vt-slot svg{width:76%;height:auto;fill:#f1ece2;opacity:.6}.vt-ui .vt-slot kbd{position:absolute;left:3px;top:3px;font:700 9px "IBM Plex Mono",monospace;padding:0 4px;background:#f1ece2;color:#141210;line-height:14px}'+
    '.vt-ui .vt-slot i{position:absolute;right:4px;bottom:5px;font:700 9px "IBM Plex Mono",monospace;font-style:normal;color:#f1ece2;opacity:.75}.vt-ui .vt-slot i.lo{color:#e2361b;opacity:1}'+
    '.vt-ui .vt-slot:after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(241,236,226,.18)}.vt-ui .vt-slot small{position:absolute;left:50%;bottom:calc(100% + 5px);transform:translateX(-50%);font:700 10px "IBM Plex Mono",monospace;white-space:nowrap;color:#141210;background:#f1ece2;padding:2px 6px;opacity:0}'+
    '.vt-ui .vt-slot.on{border-color:#f1ece2;background:#141210;transform:translateY(-7px)}.vt-ui .vt-slot.on svg{opacity:1}.vt-ui .vt-slot.on:after{background:#e2361b}.vt-ui .vt-slot.on small{opacity:1}'+
    '.vt-ui .vt-slot.gr{width:clamp(50px,6vw,66px);margin-left:8px}.vt-ui .vt-slot.gr svg{fill:none;stroke:#f3c623;stroke-width:2.4}.vt-ui .vt-slot.gr.on{border-color:#f3c623}.vt-ui .vt-slot.gr.on:after{background:#f3c623}'+
    '.vt-ui .vt-slot.rl:before{content:"";position:absolute;left:0;bottom:0;height:3px;background:#f3c623;width:var(--rl,0%);z-index:1}'+
    '.vt-ui .vt-ammo{right:16px;bottom:14px;text-align:right;color:#f1ece2;text-shadow:none;background:rgba(20,18,16,.78);padding:6px 12px 7px;border-left:4px solid #e2361b}.vt-ui .vt-ammo b{font:400 30px Anton,Impact,sans-serif;line-height:1}.vt-ui .vt-ammo span{display:block;font:700 10px "IBM Plex Mono",monospace;opacity:.7;letter-spacing:.04em}'+
    '.vt-ui .vt-speed{left:16px;bottom:14px;color:#f1ece2;text-shadow:none;background:rgba(20,18,16,.78);padding:6px 10px}'+
    '.vt-ui .vt-hp{position:absolute;left:12px;top:44px;width:170px;box-sizing:border-box;background:rgba(20,18,16,.78);padding:6px 9px;font:700 10px "IBM Plex Mono",monospace;color:#f1ece2;letter-spacing:.04em}.vt-ui .vt-hp b{font:400 20px Anton,Impact,sans-serif;float:right;line-height:1}.vt-ui .vt-hp div{height:7px;background:rgba(241,236,226,.15);margin-top:4px;clear:both}.vt-ui .vt-hp div i{display:block;height:100%;background:#f1ece2;transition:width .15s}.vt-ui .vt-hp.lo div i{background:#e2361b}'+
    '.vt-ui .vt-wv{position:absolute;left:50%;top:70px;transform:translateX(-50%);background:#f1ece2;color:#141210;border:2px solid #141210;box-shadow:4px 4px 0 #141210;padding:8px 16px;text-align:center;font:700 11px "IBM Plex Mono",monospace;letter-spacing:.04em}.vt-ui .vt-wv b{display:block;font:400 28px Anton,Impact,sans-serif;letter-spacing:0;line-height:1.1}'+
    '.vt-ui .vt-ko{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(20,18,16,.35)}.vt-ui .vt-ko div{background:#141210;color:#f1ece2;border-left:6px solid #e2361b;padding:14px 22px;font:700 12px "IBM Plex Mono",monospace;text-align:center}.vt-ui .vt-ko b{display:block;font:400 44px Anton,Impact,sans-serif;color:#e2361b;line-height:1}'+
    '@media (max-width:700px){.vt-ui .vt-slot small{display:none}}';document.head.appendChild(st)}
  var GRAP_SVG='M14 20a8 8 0 1 0 8-8M22 12V4M17 8l5-5 5 5M30 16h28';
  function inv(){if(!V||!V.ui)return;var el=V.ui.querySelector('.vt-inv');if(!el.firstChild||el.children.length!==WEAP.length+1){el.innerHTML=WEAP.map(function(w,i){return '<div class="vt-slot" data-i="'+i+'"><kbd>'+(i+1)+'</kbd><svg viewBox="0 0 64 24"><path d="'+(K.icon?K.icon(w.k):'')+'"/></svg><i></i><small>'+w.n+'</small></div>'}).join('')+'<div class="vt-slot gr"><kbd>E</kbd><svg viewBox="0 0 64 24"><path d="'+GRAP_SVG+'"/></svg><small>Grappin</small></div>'}
    var sl=el.children;for(var i=0;i<WEAP.length;i++){sl[i].classList.toggle('on',i===V.w);var a=sl[i].querySelector('i'),am=V.ammo[i];a.textContent=am;a.classList.toggle('lo',am<=Math.ceil(WEAP[i].mag*.25))}sl[WEAP.length].classList.toggle('on',!!V.grap)}
  function drawMap(){var c=V.ui.querySelector('.vt-map'),g=c.getContext('2d'),L=V.lim,s=160/(2*L),px=(V.pos.x+L)*s,pz=(V.pos.z+L)*s;g.save();g.clearRect(0,0,160,160);g.beginPath();g.arc(80,80,78,0,7);g.clip();g.fillStyle='#2b2a30';g.fillRect(0,0,160,160);
    /* carte qui tourne avec le joueur, centrée sur lui */g.translate(80,80);g.rotate(V.yaw);g.scale(2.2,2.2);g.translate(-px,-pz);g.drawImage(V.mapImg,0,0,160,160);
    (V.tg||[]).forEach(function(t){if(!t.alive)return;g.fillStyle='#f3c623';g.fillRect((t.g.position.x+L)*s-1.4,(t.g.position.z+L)*s-1.4,2.8,2.8)});(V.coins||[]).forEach(function(c){if(!c.alive)return;g.fillStyle='#f3c623';g.fillRect((c.x+L)*s-1.6,(c.z+L)*s-1.6,3.2,3.2)});(V.cars||[]).forEach(function(c){var q=carXZ(c);g.fillStyle='#f1ece2';g.fillRect((q[0]+L)*s-.8,(q[1]+L)*s-.8,1.6,1.6)});(V.zs||[]).forEach(function(z){if(!z.alive)return;g.fillStyle=z.D&&z.D.m!=null?'#f3c623':z.D&&z.D.n?'#c08cff':'#ff3b2a';g.beginPath();g.arc((z.x+L)*s,(z.z+L)*s,1.5,0,7);g.fill()});
    Object.keys(V.rp||{}).forEach(function(id){var r=V.rp[id];if(!r.m.visible)return;g.fillStyle='#3fa9ff';g.beginPath();g.arc((r.x+L)*s,(r.z+L)*s,2.4,0,7);g.fill()});var rg=V.rings&&V.rings[V.ri];if(rg){g.fillStyle='#f3c623';g.beginPath();g.arc((rg.x+L)*s,(rg.z+L)*s,2.6,0,7);g.fill();g.strokeStyle='#141210';g.lineWidth=.6;g.stroke()}
    g.restore();g.fillStyle='#fff';g.beginPath();g.moveTo(80,72);g.lineTo(85,86);g.lineTo(80,83);g.lineTo(75,86);g.closePath();g.fill();g.strokeStyle='#f1ece2';g.lineWidth=3;g.beginPath();g.arc(80,80,78,0,7);g.stroke()}
  /* ---------- souris (vue) ---------- */
  document.addEventListener('mousemove',function(e){if(!V||!V.C||document.pointerLockElement!==V.C.cv||!V.C.running)return;var sens=.0022*(PP.store('vt-sens')||1);V.yaw-=e.movementX*sens;V.pitch=Math.max(-1.5,Math.min(1.5,V.pitch-e.movementY*sens))});
  document.addEventListener('wheel',function(e){if(!V||!V.C||!V.C.running||PP.cur()!=='volt')return;setWeapon(V.C,(V.w+(e.deltaY>0?1:WEAP.length-1))%WEAP.length)},{passive:true});
  document.addEventListener('contextmenu',function(e){if(V&&V.C&&e.target===V.C.cv)e.preventDefault()});

  PP._voltT=function(L){return L.map(function(e){var z=mkZombie(V.C,V.zid++,e[0],e[1],e[2],ZX[e[0]]&&ZX[e[0]].fly?1.5:0);if(!e[3])z.sp=.001;return z.id})};
  PP._volt=function(){return V};PP._voltF=function(){return {hurtZ:hurtZ,fire:fire}};PP._voltB=function(){return BOX};
  if(PP.pouv)PP.pouv.act('volt',{tuer:function(){if(!V||!V.C||!V.C.running||V.over)return 'Lance d\'abord une partie';if(!V.zs.length)return 'Pas de zombie pour l\'instant';V.zs.slice().forEach(function(z){if(z.alive)hurtZ(V.C,z,1e6,false)})}});
  PP.arcade({id:'volt',three:true,
    setup:function(C){ag.three(C);var sc=C.scene;while(sc.children.length)sc.remove(sc.children[0]);/* v104 : on enlève l'arme et la lumière de la partie d'avant restées accrochées à la caméra */while(C.cam.children.length)C.cam.remove(C.cam.children[0]);C.cam.fov=82;C.cam.near=.05;C.cam.far=800;C.cam.updateProjectionMatrix();sc.add(C.cam);
      var MP=C.mode==='online',SV=MP||C.mode==='vagues';V={C:C,mode:SV?'zombies':C.mode,surv:SV,hp:100,regT:0,brk:0,dead:false,mp:MP,host:!MP||!!C.net.isHost,rp:{},zmap:{},zid:1,dur:MP?240:180,pos:new THREE.Vector3(0,0,0),vel:new THREE.Vector3(),yaw:0,pitch:0,ground:false,jumps:0,wr:null,wrT:0,slide:0,grap:null,w:0,ammo:WEAP.map(function(w){return w.mag}),fireCd:0,reload:0,swap:0,recoil:0,roll:0,fovK:0,bob:0,land:0,fx:[],zs:[],tg:[],time:0,score:0,hits:0,kills:0,wave:0,spawnT:0,over:false,hurt:0,coyote:0,combo:0,comboT:0,air:0,rings:null,ri:0,rockets:[],decals:[],zp:[],coins:null,monthZ:monthZ(),dzCur:'',up:new THREE.Vector3(0,1,0),ui:V&&V.ui};
      if(MP)C.listen(function(m){onNet(C,m)});
      buildCity(C);var sp=[0,0],rs=V.mode==='course'?rng(99):Math.random;for(var k=0;k<200;k++){var x=(rs()*2-1)*20,z=(rs()*2-1)*20;if(!hit(x-.5,0,z-.5,x+.5,2,z+.5)){sp=[x,z];break}}if(MP){var sl=Math.max(0,(C.net.players||[]).map(function(q){return q.id}).indexOf(C.net.me.id));sp=[sp[0]+(sl%3)*2.2,sp[1]+Math.floor(sl/3)*2.2];if(hit(sp[0]-.5,0,sp[1]-.5,sp[0]+.5,2,sp[1]+.5))sp=[0,0]}V.pos.set(sp[0],0,sp[1]);
      RND=rng(Date.now()%100000);if(V.mode==='cibles')spawnTargets(C);if(V.mode==='explo')spawnCoins(C);if(V.mode==='course')spawnRings(C);setWeapon(C,0);ui(C);V.ui.hidden=true;
      V.mLight=new THREE.PointLight(0xffc070,0,12,2);V.mLight.position.set(.2,-.1,-.9);C.cam.add(V.mLight);
      V.rope=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,1,6),new THREE.MeshBasicMaterial({color:0xf1ece2}));V.rope.frustumCulled=false;V.rope.visible=false;sc.add(V.rope);
      V.hook=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:0xf3c623}));V.hook.visible=false;sc.add(V.hook);
      C.keysText('<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> bouger · <kbd>Maj</kbd> sprint · <kbd>Espace</kbd> saut et double saut · saute contre un mur rouge (ou un bâtiment) en avançant pour courir dessus, re-saute pour rebondir · <kbd>C</kbd> glissade · <kbd>E</kbd> ou clic droit maintenu : grappin · longe un mur, même en marchant, pour courir dessus · tremplins jaunes · clic : tirer · <kbd>R</kbd> recharger · <kbd>1</kbd> à <kbd>6</kbd> ou molette : armes de Zone Morte (6 = lance-roquettes : tire à tes pieds en sautant pour un rocket jump) · <kbd>K</kbd> <kbd>L</kbd> : souris moins ou plus rapide');
      C.over('Voltige',(V.mode==='explo'?'La ville est immense : centre-ville, quartiers, port, chantier, grand parc et zone industrielle. Trouve les <b>30 pièces dorées</b> cachées sur les toits, les grues et les conteneurs (rayon doré, points jaunes sur la mini-carte).':V.mode==='course'?'Traverse les 18 anneaux dans l\'ordre le plus vite possible. Le prochain anneau a un rayon de lumière jaune et un point sur la mini-carte.':V.mode==='cibles'?'Explose les 24 cibles cachées dans la ville le plus vite possible.':(MP?(V.host?'Survie à plusieurs : vous êtes '+(C.net.players||[]).length+' dans la ville. Quand tu lances, tout le salon démarre. Des vagues sans fin : si tu tombes K.O., tu reviens à la vague suivante. La partie s\'arrête quand toute l\'équipe est K.O.':'Survie à plusieurs : le chef du salon lance la partie, tu démarres tout seul avec lui. Tu peux aussi cliquer Jouer pour te balader en attendant.'):SV?'Survie : des vagues de zombies sans fin. Tu as <b>100 de vie</b>, elle remonte quand tu n\'es plus touché. Entre deux vagues, 8 s de pause : vie et munitions rechargées. Un <b>boss Géant</b> toutes les 5 vagues.':'Des zombies arrivent par vagues pendant 3 minutes : fais le plus de points.')+'<br>Ils grimpent aux murs, sautent et volent maintenant. Zombie du mois : <b>'+ZX[V.monthZ].n+'</b>.')+'<br>Longe un mur pour courir dessus, lance ton grappin (<b>E</b> ou clic droit maintenu) sur les bâtiments, prends les tremplins jaunes. Enchaîne les figures pour faire monter le combo.','Jouer');
      C.cam.position.set(V.pos.x,1.6,V.pos.z);C.R.render(sc,C.cam)},
    start:function(C){if(V.time>0||V.over){this.setup(C)}ui(C);V.ui.hidden=false;V.C=C;if(V.mp&&V.host)mpSend({t:'vt-go'})},
    close:function(C){if(V&&V.ui)V.ui.hidden=true;if(V&&V.mp)mpSend({t:'vt-bye'})},
    mouse:function(C,t,x,y,e){if(!C.running||!e||V.dead)return;if(t==='down'){if(e.button===2){V.grapKey=true}else{V.trig=true;fire(C)}}if(t==='up'){if(e.button===2)V.grapKey=false;else V.trig=false}},
    key:function(C,k,d){if(!C.running||V.dead)return;if(d){if(k==='Space')V.jumpQ=.15;if(k==='KeyC'||k==='ControlLeft')V.slideQ=.15;if(k==='KeyR')reload();if(k==='KeyK'||k==='KeyL'){var se=Math.round(Math.max(.3,Math.min(3,(PP.store('vt-sens')||1)+(k==='KeyL'?.1:-.1)))*10)/10;PP.store('vt-sens',se);C.pop('Souris x'+se.toFixed(1),'#f1ece2','24px')}var dn=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(dn&&+dn[1]<=WEAP.length&&+dn[1]-1!==V.w)setWeapon(C,+dn[1]-1)}},
    step:function(C,dt){if(V.over)return;var k=V.dead?{}:C.keys,p=V.pos,v=V.vel;if(V.surv&&!V.dead){V.regT-=dt;if(V.regT<=0&&V.hp<100)V.hp=Math.min(100,V.hp+9*dt)}if(V.dead){V.jumpQ=0;V.slideQ=0}if(!V.mp||V.host)V.time+=dt;
      var fw=((k.KeyW||k.KeyZ||k.ArrowUp)?1:0)-((k.KeyS||k.ArrowDown)?1:0),st=((k.KeyD||k.ArrowRight)?1:0)-((k.KeyA||k.KeyQ||k.ArrowLeft)?1:0);
      var sy=Math.sin(V.yaw),cy=Math.cos(V.yaw),dx=-sy*fw+cy*st,dz=-cy*fw-sy*st,dl=Math.hypot(dx,dz);if(dl>0){dx/=dl;dz/=dl}
      var sprint=(k.ShiftLeft||k.ShiftRight)&&fw>0,max=(sprint?SPR:WALK)*(V.slowT>0?.55:1);V.slowT=Math.max(0,(V.slowT||0)-dt);
      V.jumpQ=Math.max(0,(V.jumpQ||0)-dt);V.slideQ=Math.max(0,(V.slideQ||0)-dt);V.coyote=V.ground?.12:Math.max(0,V.coyote-dt);
      /* glissade */
      if(V.slideQ>0&&V.ground&&V.slide<=0&&Math.hypot(v.x,v.z)>6){V.slide=.85;V.slideQ=0;var hs=Math.hypot(v.x,v.z);v.x*=(hs+4)/hs;v.z*=(hs+4)/hs;sfx.play('ui');trick(C,'GLISSADE',30)}
      if(V.slide>0){V.slide-=dt;if(V.slide<=0&&hit(p.x-R,p.y,p.z-R,p.x+R,p.y+1.8,p.z+R))V.slide=.05}
      /* grappin */
      /* v51 : clic droit = vraie corde (on se balance comme un pendule, la corde se raccourcit toute seule), E = traction directe */
      /* v52 : retour au grappin d'avant (demande d'Anis) : E ou clic droit, ça tire droit vers le point visé */
      if((k.KeyE||V.grapKey)&&!V.grap&&!V.grapFail){var ap=anchor(C,false);
        if(ap){V.grap=ap;V.gMode='z';V.ropeL=Math.max(4,ap.distanceTo(new THREE.Vector3(p.x,p.y+1.2,p.z))*.94);V.ropeMin=Math.max(3.5,V.ropeL*.6);if(V.ground||V.gMode==='z')v.y=Math.max(v.y,5);V.ground=false;sfx.play('shoot');inv()}
        else{V.grapFail=true;C.pop('trop loin','#f1ece2','22px')}}
      if(V.grap&&!(V.grapKey||k.KeyE))release(C);
      if(!k.KeyE&&!V.grapKey)V.grapFail=false;
      if(V.grap&&V.gMode==='z'){var to=V.grap.clone().sub(new THREE.Vector3(p.x,p.y+1.2,p.z)),dd=to.length();if(dd<1.8){V.grap=null;V.jumps=Math.min(V.jumps,1);trick(C,'GRAPPIN',40);inv()}else{to.normalize();v.addScaledVector(to,62*dt);v.x+=dx*10*dt;v.z+=dz*10*dt;var sp2=v.length();if(sp2>26)v.multiplyScalar(26/sp2);V.ground=false}}
      var swing=V.grap&&V.gMode==='s'&&!V.ground;
      if(swing){if(p.y+1.2<V.grap.y)V.ropeL=Math.max(V.ropeMin,V.ropeL-4*dt);v.x+=dx*15*dt;v.z+=dz*15*dt}
      /* course sur les murs */
      var wn=!V.ground?wallNear():null,hsp=Math.hypot(v.x,v.z);
      if(V.ground)V.lastWall=null;
      /* v52 : les murs accrochent bien plus facilement : même en marchant, de plus loin, plus longtemps, et on peut reprendre le même mur */
      V.wallCd=Math.max(0,(V.wallCd||0)-dt);
      if(wn&&!V.grap&&dl>0&&hsp>2.2&&(V.wr?V.wrT<3:(wn.b!==V.lastWall||V.wallCd<=0))){if(!V.wr){V.wr=wn;V.wrT=0;V.jumps=1;v.y=Math.min(Math.max(v.y,1.5),3.2);sfx.play('tick');trick(C,'MUR',50)}V.wr=wn;V.wrT+=dt;
        var tx=-wn.nz,tz=wn.nx;if(tx*v.x+tz*v.z<0){tx=-tx;tz=-tz}var along=Math.max(hsp,9);v.x=tx*along-wn.nx*2.5;v.z=tz*along-wn.nz*2.5;v.y-=3.2*dt;if(v.y<-1)v.y=-1;
        var rs=(-sy*wn.nz+cy*wn.nx);V.roll+=((wn.nx*cy-wn.nz*sy>0?-.16:.16)-V.roll)*Math.min(1,dt*8)}
      else{if(V.wr){V.lastWall=V.wr.b;V.wr=null;V.wallCd=.5}var rt=-st*.025;if(V.grap&&V.gMode==='s')rt=Math.max(-.2,Math.min(.2,-(v.x*cy-v.z*sy)*.011));V.roll+=(rt-V.roll)*Math.min(1,dt*6);if(V.ground)V.wrT=0}
      /* saut, double saut, saut de mur */
      if(V.jumpQ>0&&V.grap&&V.gMode==='s'){release(C);v.y+=4.5;V.jumpQ=0;V.grapFail=true;sfx.play('ui')}
      if(V.jumpQ>0){if(V.wr){var w2=V.wr;v.x+=w2.nx*9;v.z+=w2.nz*9;v.y=JV;V.lastWall=w2.b;V.wallCd=.35;V.wr=null;V.jumpQ=0;V.jumps=1;sfx.play('ui');trick(C,'SAUT DE MUR',80)}
        else if(V.ground||V.coyote>0){v.y=JV;V.ground=false;V.coyote=0;V.jumpQ=0;V.jumps=1;if(V.slide>0){V.slide=0;v.x*=1.08;v.z*=1.08}sfx.play('ui')}
        else if(V.jumps<2){v.y=JV*.92;V.jumps=2;V.jumpQ=0;if(dl>0){var hs2=Math.max(Math.hypot(v.x,v.z),WALK);v.x=dx*hs2;v.z=dz*hs2}sfx.play('ui');for(var i=0;i<6;i++)spark(C,new THREE.Vector3(p.x+(Math.random()-.5),p.y,p.z+(Math.random()-.5)),0xf1ece2)}}
      /* accélération (sol / air) */
      if(!V.wr&&!swing&&!(V.grap&&V.gMode==='z')){var acc=V.ground?(V.slide>0?2:ACC):AIR,cur=v.x*dx+v.z*dz,add=Math.max(0,Math.min(acc*dt,max-cur));if(dl>0){v.x+=dx*add;v.z+=dz*add}
        if(V.ground&&V.slide<=0){var s3=Math.hypot(v.x,v.z),drop=s3*FRIC*dt*(dl>0?.35:1);if(s3>0){var ns=Math.max(0,s3-drop)/s3;v.x*=ns;v.z*=ns}}else if(V.ground&&V.slide>0){v.x*=Math.pow(.55,dt);v.z*=Math.pow(.55,dt)}}
      if(!V.wr)v.y-=G*(V.grap&&V.gMode==='z'?.2:1)*dt;
      /* escalade automatique d'un rebord */
      var wasGround=V.ground;V.wasG=wasGround;V.ground=false;var bxh=moveAxis('x',v.x*dt),bzh=moveAxis('z',v.z*dt),hb=bxh||bzh;
      /* on tape une façade au bout de la corde : la corde lâche et on rebondit vers le haut au lieu de rester collé */
      /* v52 : en marchant le long d'un mur haut, un petit saut automatique lance la course sur le mur */
      if(hb&&wasGround&&dl>0&&!V.grap&&V.slide<=0&&hb.y1-p.y>2.2&&Math.hypot(v.x,v.z)>2.5&&(V.hopCd||0)<=0){v.y=5.2;V.hopCd=.8}
      V.hopCd=Math.max(0,(V.hopCd||0)-dt);
      if(hb&&V.grap&&V.gMode==='s'&&!wasGround){V.grap=null;V.grapFail=true;v.y=Math.max(v.y,10);V.jumps=1;trick(C,'REBOND',40);inv()}
      if(hb&&fw>0&&!wasGround&&hb.y1-p.y<1.6&&hb.y1-p.y>0&&!hit(p.x-R,hb.y1+.05,p.z-R,p.x+R,hb.y1+1.85,p.z+R)){v.y=Math.max(v.y,7.5);V.jumps=1}
      var yb=moveAxis('y',v.y*dt);if(yb&&yb.car&&V.ground){var rc=yb.ref;moveAxis(rc.ax,rc.dir*rc.cur*dt);if(rc.cur>4&&!V.rideT){V.rideT=1;trick(C,'EN VOITURE',60)}}else if(V.ground)V.rideT=0;if(!V.ground&&hit(p.x-R,p.y-.05,p.z-R,p.x+R,p.y,p.z+R)&&v.y<=0)V.ground=true;if(p.y<0){p.y=0;v.y=0;V.ground=true}
      /* corde tendue : on reste à la longueur de la corde et on garde seulement la vitesse qui tourne autour du point d'accroche */
      if(V.grap&&V.gMode==='s'){var rx=p.x-V.grap.x,ry=p.y+1.2-V.grap.y,rz=p.z-V.grap.z,rd=Math.hypot(rx,ry,rz);
        if(rd>V.ropeL){rx/=rd;ry/=rd;rz/=rd;var ex=Math.min(rd-V.ropeL,2),vr=v.x*rx+v.y*ry+v.z*rz;if(vr>0){v.x-=rx*vr;v.y-=ry*vr;v.z-=rz*vr}var vy0=v.y,g0=V.ground;moveAxis('x',-rx*ex);moveAxis('z',-rz*ex);moveAxis('y',-ry*ex);if(-ry*ex>0){V.ground=false;v.y=vy0}else V.ground=g0||V.ground}
        var s9=v.length();if(s9>42)v.multiplyScalar(42/s9)}
      /* tremplin */
      if(yb&&yb.pad&&V.ground){v.y=24;V.ground=false;V.jumps=1;sfx.play('go');trick(C,'TREMPLIN',40);burst(C,new THREE.Vector3(p.x,p.y+.3,p.z),0xf3c623)}
      V.air=V.ground?0:V.air+dt;
      if(V.ground&&!wasGround){V.jumps=0;V.land=Math.min(.25,Math.max(0,-V.lastVy)/60);if(V.lastVy<-10)sfx.play('tick');if(V.lastAir>1.8)trick(C,'GRAND SAUT',60)}V.lastVy=v.y;V.lastAir=V.air;
      V.comboT-=dt;if(V.comboT<=0)V.combo=0;
      if(V.mode==='course'){var rg=V.rings[V.ri];if(rg&&Math.hypot(p.x-rg.x,p.y+1-rg.y,p.z-rg.z)<3.2){V.ri++;sfx.play('pickup');burst(C,new THREE.Vector3(rg.x,rg.y,rg.z),0xf3c623);C.pop(V.ri+' / '+V.rings.length,'#f3c623','40px');showRings();if(V.ri>=V.rings.length){finish(C);return}}}
      if(V.coins){V.coins.forEach(function(c){if(!c.alive)return;c.g.rotation.y+=dt*2.5;if(Math.hypot(p.x-c.x,p.y+1-c.y,p.z-c.z)<1.7){c.alive=false;C.scene.remove(c.g);V.hits++;V.score+=100;sfx.play('pickup');burst(C,new THREE.Vector3(c.x,c.y,c.z),0xf3c623);C.pop('PIÈCE '+V.hits+' / '+V.coins.length,'#f3c623','36px')}});if(V.hits>=V.coins.length){finish(C);return}}
      V.dzT=(V.dzT||0)-dt;if(V.dzT<=0){V.dzT=.4;var dzn=districtAt(p.x,p.z);if(dzn!==V.dzCur){var first=!V.dzCur;V.dzCur=dzn;var zl2=V.ui&&V.ui.querySelector('.vt-zone');if(zl2)zl2.textContent=DZN[dzn];if(!first&&dzn!=='ville')C.pop(DZN[dzn],'#f1ece2','30px')}}
      p.x=Math.max(-V.lim+.6,Math.min(V.lim-.6,p.x));p.z=Math.max(-V.lim+.6,Math.min(V.lim-.6,p.z));
      /* caméra : balancement, roulis sur les murs, champ de vision qui s'ouvre avec la vitesse */
      var spd=Math.hypot(v.x,v.z);V.bob+=V.ground&&V.slide<=0?spd*dt*1.4:0;V.land=Math.max(0,V.land-dt*.9);
      var eye=(V.slide>0?.95:1.62)+(V.ground?Math.sin(V.bob)*.035*Math.min(1,spd/8):0)-V.land;if(V.ui)V.ui.querySelector('.vt-cross').style.opacity=V.dead?0:1;V.ghost=(V.ghost||0)+((V.dead?6:0)-(V.ghost||0))*Math.min(1,dt*2);eye+=V.ghost;C.cam.position.set(p.x,p.y+eye,p.z);
      V.recoil=Math.max(0,V.recoil-dt*5);C.cam.rotation.order='YXZ';C.cam.rotation.set(V.pitch+V.recoil*.05,V.yaw,V.roll);
      V.fovK+=((spd>9?Math.min(26,(spd-9)*1.15):0)+(V.slide>0?6:0)-V.fovK)*Math.min(1,dt*5);C.cam.fov=82+V.fovK;C.cam.updateProjectionMatrix();
      /* arme */
      V.fireCd=Math.max(0,V.fireCd-dt);V.swap=Math.max(0,V.swap-dt);if(V.reload>0){V.reload-=dt;if(V.reload<=0){V.ammo[V.w]=WEAP[V.w].mag;sfx.play('pickup')}}
      if(V.trig&&WEAP[V.w].auto)fire(C);if(V.flashT>0){V.flashT-=dt;if(V.flashT<=0)V.gun.userData.flash.visible=false}
      var gb=V.ground?Math.sin(V.bob)*.012:0;V.gun.position.set(.13+gb,-.105-Math.abs(gb)-(V.reload>0?.15:0)-V.swap*.4,-.33+V.recoil*.07);V.gun.rotation.set(V.recoil*.25+(V.reload>0?.6:0),0,V.slide>0?.3:0);var ud=V.gun.userData;if(ud.pump){V.pumpT=Math.max(0,(V.pumpT||0)-dt);ud.pump.position.z=ud.pump0+Math.sin(Math.min(1,(.45-V.pumpT)/.45)*Math.PI)*(V.pumpT>0?.09:0)}if(ud.slide){V.slideT=Math.max(0,(V.slideT||0)-dt);ud.slide.position.z=ud.slide0+(V.slideT>0?.05:0)}
      /* corde du grappin */
      if(V.grap){V.rope.visible=V.hook.visible=true;var gp=new THREE.Vector3(.22,-.15,-.8).applyQuaternion(C.cam.quaternion).add(C.cam.position),rd2=V.grap.clone().sub(gp),rl=rd2.length();V.rope.position.copy(gp).addScaledVector(rd2,.5);V.rope.scale.set(1,rl,1);V.rope.quaternion.setFromUnitVectors(V.up,rd2.normalize());V.hook.position.copy(V.grap)}else V.rope.visible=V.hook.visible=false;
      /* cibles qui bougent */
      (V.tg||[]).forEach(function(t){if(!t.alive)return;t.ph+=dt;if(t.mv)t.g.position.y=t.y+Math.sin(t.ph*1.2)*t.mv*.4;t.g.lookAt(C.cam.position)});
      /* zombies */
      if(V.surv&&(!V.mp||V.host)){V.spawnT-=dt;var alv=V.zs.filter(function(z){return z.alive}).length;
        if(V.brk>0){V.brk-=dt;if(V.brk<=0){V.brk=0;startWave(C)}}
        else if(alv===0&&!(V.toSpawn>0)&&V.spawnT<=0){if(V.wave===0)startWave(C);else{V.brk=8;waveBreak(C,V.wave)}}
        if(V.toSpawn>0&&V.spawnT<=0&&alv<(V.mp?26:20)){V.spawnT=Math.max(.2,.45-V.wave*.015);V.toSpawn--;spawnZombie(C)}
        if(V.mp&&allDead()){mpEnd(C);finish(C);return}}
      else if(V.mode==='zombies'&&(!V.mp||V.host)){V.spawnT-=dt;var alive=V.zs.filter(function(z){return z.alive}).length;if(alive===0&&V.spawnT<=0&&!(V.toSpawn>0)){V.wave++;V.spawnT=2;V.toSpawn=4+V.wave*3;V.firstOfWave=true;C.pop('VAGUE '+V.wave,'#e2361b','56px')}
        if(V.toSpawn>0&&V.spawnT<=0&&alive<(V.mp?26:20)){V.spawnT=.35;V.toSpawn--;spawnZombie(C)}
        if(V.time>=V.dur){if(V.mp)mpEnd(C);finish(C)}}
      var PLS=V.mp?mpPlayers():[[p.x,p.z,'me',p.y]],auth=!V.mp||V.host;
      V.zs.forEach(function(z){if(z.die>0){z.die-=dt;z.m.rotation.x=-(1-z.die/.6)*1.5;z.m.position.y=z.y-(1-z.die/.6)*.4;if(z.die<=0){C.scene.remove(z.m)}return}if(!z.alive)return;
        var ox=z.x,oz=z.z,mv=false;
        if(auth){var tg=PLS[0],bd=1e9;PLS.forEach(function(q){var dq=Math.hypot(q[0]-z.x,q[1]-z.z)+Math.abs((q[3]||0)-z.y)*.5;if(dq<bd){bd=dq;tg=q}});
          /* v110 : un zombie perdu trop loin de tout le monde revient près des joueurs (avant, il restait coincé et on ne le retrouvait plus) */
          if(bd>95){z.far+=dt;if(z.far>5){var sp=spawnSpot(tg,z.D.fly);if(sp){z.x=sp[0];z.z=sp[1];z.y=sp[2];z.vy=0;z.climb=false;z.far=0;burst(C,new THREE.Vector3(z.x,z.y+.5,z.z),0x7aa868)}}}else z.far=0;
          mv=zMove(z,dt,tg);var td=Math.hypot(tg[0]-z.x,tg[1]-z.z),tdy=(tg[3]||0)-z.y;
          if(z.D.thr&&td<32&&td>4&&(z.thrCd-=dt)<=0){z.thrCd=2.4+Math.random()*2.2;if(!zThrow(C,z,tg))z.thrCd=.6}
          if(z.D.slam&&td<7&&Math.abs(tdy)<2.5&&z.gr&&!(z.slam>0)&&(z.slCd=(z.slCd||0)-dt)<=0){z.slCd=4;z.slam=.9}
          if(z.slam>0){z.slam-=dt;if(z.slam<=0){z.slamN=(z.slamN||0)+1;z.slamHit=1}}
          if(z.D.boom&&td<2.2&&Math.abs(tdy)<2)z.boomNow=1;
          if(td<1.2&&Math.abs(tdy)<2&&tg[2]!=='me'&&(z.atkCd=(z.atkCd||0)-dt)<=0){z.atkCd=1.2;z.atk=.45}}
        else{var kk=Math.min(1,dt*10);z.x+=(z.tx-z.x)*kk;z.z+=(z.tz-z.z)*kk;z.y+=(z.ty-z.y)*kk;mv=Math.hypot(z.x-ox,z.z-oz)>dt*.4}
        if(z.slamHit){z.slamHit=0;slamFx(C,z);var sd=Math.hypot(p.x-z.x,p.z-z.z);if(sd<6.5&&Math.abs(p.y-z.y)<2)playerHit(C,'slam',new THREE.Vector3(p.x-z.x,0,p.z-z.z))}
        if(z.boomNow&&auth){z.boomNow=0;fireworks(C,new THREE.Vector3(z.x,z.y,z.z));if(Math.hypot(p.x-z.x,p.z-z.z)<4&&Math.abs(p.y-z.y)<2.5)playerHit(C,'boom',new THREE.Vector3(p.x-z.x,0,p.z-z.z));killZ(C,z,false,false);if(V.mp)mpSend({t:'vt-k',id:z.id,by:'',h:0,b:1});return}
        var tx=p.x-z.x,tz=p.z-z.z,d=Math.hypot(tx,tz)||.01;
        z.m.position.set(z.x,z.y,z.z);z.m.rotation.y=z.ry||0;K.anim(z,dt,mv);zPose(z,dt);
        var far=d>40;if(z.lod!==far){z.lod=far;(z.m.userData.det||[]).forEach(function(o){o.visible=!far})}
        z.mk.visible=d>9&&d<170;
        var hs=z.sc||1;z.hitCd=Math.max(0,z.hitCd-dt);if(!V.dead&&d<.75+.3*hs&&p.y>z.y-1.2&&p.y<z.y+1.7*hs&&z.hitCd<=0){z.hitCd=1.2;z.atk=.45;if(V.surv)dmgMe(C,Math.round((z.boss?35:z.D&&z.D.slam?22:14)*Math.min(2,1+V.wave*.04)));else V.score=Math.max(0,V.score-50);V.hurt=.4;v.x+=tx/d*10;v.z+=tz/d*10;v.y=5;V.ground=false;sfx.play('lose');C.shake(6)}});
      projStep(C,dt);trafficStep(C,dt);
      V.zs=V.zs.filter(function(z){return z.alive||z.die>0});if(V.mp)mpStep(C,dt);
      rocketStep(C,dt);if(V.sun){V.sun.position.set(p.x+40,p.y+90,p.z+30);V.sun.target.position.set(p.x,p.y,p.z)}
      if(V.mLight)V.mLight.intensity=Math.max(0,V.mLight.intensity-dt*60);V.hitT=Math.max(0,(V.hitT||0)-dt);if(V.ui){var hm=V.ui.querySelector('.vt-hit');if(hm)hm.style.opacity=Math.min(1,V.hitT*6)}
      V.fx.forEach(function(f){f.t-=dt;if(f.grow){f.m.scale.addScalar(f.grow*dt);f.m.material.opacity=Math.max(0,f.m.material.opacity-dt*2.4)}else f.v.y-=20*dt;f.m.position.addScaledVector(f.v,dt);if(f.t<=0){C.scene.remove(f.m);if(f.disp){if(f.disp===true&&f.m.geometry)f.m.geometry.dispose();if(f.m.material)f.m.material.dispose()}}});V.fx=V.fx.filter(function(f){return f.t>0});
      V.hurt=Math.max(0,V.hurt-dt);
      /* interface */
      if(V.ui){drawMap();var W=WEAP[V.w];vtSet(V.ui.querySelector('.vt-ammo'),(V.reload>0?'<b>RECHARGE</b>':'<b>'+V.ammo[V.w]+'</b> / '+W.mag)+'<span>'+W.n.toUpperCase()+'</span>');
        V.invT=(V.invT||0)-dt;if(V.invT<=0){V.invT=.1;inv();var on=V.ui.querySelector('.vt-slot.on:not(.gr)');V.ui.querySelectorAll('.vt-slot.rl').forEach(function(e){if(e!==on)e.classList.remove('rl')});if(on){on.classList.toggle('rl',V.reload>0);on.style.setProperty('--rl',V.reload>0?Math.round((1-V.reload/W.rl)*100)+'%':'0%')}}
        var hpE=V.ui.querySelector('.vt-hp');hpE.hidden=!V.surv;if(V.surv){var hpv=Math.ceil(V.hp);if(hpE._v!==hpv){hpE._v=hpv;hpE.querySelector('b').textContent=hpv;hpE.querySelector('i').style.width=hpv+'%';hpE.classList.toggle('lo',hpv<=30)}}
        var wvE=V.ui.querySelector('.vt-wv');wvE.hidden=!(V.surv&&V.brk>0);if(V.surv&&V.brk>0)vtSet(wvE,'<b>VAGUE '+(V.wave+1)+' DANS '+Math.ceil(V.brk)+' s</b>vie et munitions rechargées'+((V.wave+1)%5===0?' · un boss arrive':''));var s3d=v.length();vtSet(V.ui.querySelector('.vt-speed'),Math.round(s3d*3.6)+' km/h'+(V.wr?' · MUR':V.slide>0?' · GLISSE':V.grap?' · GRAPPIN':''),1);V.ui.querySelector('.vt-hurt').style.opacity=V.hurt*2;
        V.ui.querySelector('.vt-fast').style.opacity=Math.max(0,Math.min(.8,(s3d-16)/22));
        V.gT=(V.gT||0)-dt;if(V.gT<=0){V.gT=.1;V.ui.querySelector('.vt-gr').style.opacity=!V.grap&&anchor(C,false)?.9:0}
        var cb=V.ui.querySelector('.vt-combo');if(V.combo>0){cb.style.opacity=Math.min(1,V.comboT);vtSet(cb,'x'+V.combo+'<div style="font:700 12px \'IBM Plex Mono\',monospace;margin-top:4px">'+V.trickN+'</div>')}else cb.style.opacity=0}
      C.hud('<span>'+(V.mode==='explo'?'Pièces <b>'+V.hits+' / '+(V.coins?V.coins.length:30)+'</b>':V.mode==='course'?'Anneaux <b>'+V.ri+' / '+V.rings.length+'</b>':V.mode==='cibles'?'Cibles <b>'+V.hits+' / '+V.tg.length+'</b>':'Vague <b>'+V.wave+'</b>')+'</span><span>'+(V.surv?'Survie <b>'+Math.floor(V.time/60)+':'+('0'+Math.floor(V.time%60)).slice(-2)+'</b>':V.mode!=='zombies'?'Temps <b>'+V.time.toFixed(1)+' s</b>':'Reste <b>'+Math.max(0,Math.ceil(V.dur-V.time))+' s</b>')+'</span><span>Points <b>'+V.score+'</b></span>'+(V.mode==='zombies'?'<span>Zombies <b>'+V.kills+'</b></span>':'')+(V.mp?'<span>Équipe <b>'+(1+Object.keys(V.rp).filter(function(id){return V.rp[id].m.visible}).length)+'</b></span>':''))},
    draw:function(C){C.R.render(C.scene,C.cam)}});
})();

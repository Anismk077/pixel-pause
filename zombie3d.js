/* Pixel Pause — les zombies (01/01/2027), en blocs comme le perso : un seul objet à dessiner par zombie.
   PP.mort(o) → modèle avec les mêmes articulations que l'ancien (root, torso, body, head, jaw, arms, elbows, legs, knees), posé sur ses pieds, face vers -z.
   o : g (gros), v (tenue 0 à 3), fin (maigre), h (cheveux 0 à 3), skin, shirt, pants, eye (couleurs). Utilisé par Zone Morte, Dernier Debout et Voltige. */
(function(){
  'use strict';
  var T=window.THREE;if(!T||!window.PP||!window.PPBlocs)return;
  var LEG=!!window.PP_LEGER,formes={};
  var SANG=[.15,.012,.01],SANGC=[.075,.008,.008],OS=[.72,.66,.5],NOIR=[.02,.016,.014];
  /* os : 0 root 1 torso 2 body 3 head 4 jaw 5-6 arms 7-8 elbows 9-10 legs 11-12 knees */
  function sculpte(o){
    var G=o.g?1:0,v=o.v,AX=G?.57:.34,P=[];
    var B=window.PPBlocs.bloc,X,z,f;
    /* un bloc : os, taille, centre, couleur [r,v,b, peau, haut, bas, lueur], options de PPBlocs.bloc ; chaque bloc a sa petite nuance */
    function b(os,w,h,d,x,y,zz,c,o){var m=B(os,w,h,d,x,y,zz,o),k=.95+.05*((++num*7)%3-1)*(c[6]?0:1),n=m.p.length/3,i,cc=new Float32Array(n*3),ww=new Float32Array(n*4),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
      for(i=0;i<n;i++){var q=k*m.a[i];cc[i*3]=c[0]*q;cc[i*3+1]=c[1]*q;cc[i*3+2]=c[2]*q;ww[i*4]=(c[3]||0)*q;ww[i*4+1]=(c[4]||0)*q;ww[i*4+2]=(c[5]||0)*q;ww[i*4+3]=c[6]||0;si[i*4]=os;sw[i*4]=1}
      P.push({p:m.p,n:m.n,i:m.i,c:cc,w:ww,si:si,sw:sw,nv:n})}
    var num=0,PE=[0,0,0,1,0,0],PE2=[0,0,0,.78,0,0],PE3=[0,0,0,.6,0,0],HA=[0,0,0,0,1,0],HA2=[0,0,0,0,.72,0],HA3=[0,0,0,0,.5,0],BA0=[0,0,0,0,0,1],BA2=[0,0,0,0,0,.7];
    /* couleurs foncées mélangées à la peau : peau abîmée */
    var PL=[.16,.03,.025,.3,0,0],dt=!o.loin;

    /* ================= tête : crâne, yeux creux qui brillent, mâchoire qui s'ouvre ================= */
    var tw=G?.4:.34,td=G?.36:.32;
    b(3,tw,.28,td,0,2.07,0,PE,{r:.035});b(3,tw*.86,.1,td*.6,0,1.9,.06,PE2,{r:.02});b(1,G?.24:.17,.2,G?.22:.16,0,1.78,.02,PE3,{r:.02});
    b(3,tw*.74,.05,.05,0,1.925,-td/2+.03,NOIR,{r:.008});
    [-1,1].forEach(function(s){b(3,.1,.085,.02,s*.078,2.045,-td/2-.002,NOIR,{r:.008});b(3,.05,s<0?.05:.036,.02,s*.078,2.04,-td/2-.012,[.25,.25,.25,0,0,0,1],{r:.006});b(3,.11,.03,.03,s*.08,2.1,-td/2-.006,PE2,{r:.008,rz:s*.22});b(3,.04,.08,.07,s*(tw/2+.012),2.03,.01,s>0?PL:PE2,{r:.012})});
    b(3,.04,.05,.022,0,1.985,-td/2-.002,PE3,{r:.008});
    if(dt){b(3,.11,.1,.03,-.1,2.17,-td/2+.01,PL,{r:.01});b(3,.05,.035,.012,.12,1.965,-td/2-.002,SANG,{r:.004});for(f=0;f<5;f++)if(f!==2)b(3,.03,.034,.022,-.084+f*.042,1.915,-td/2+.004,OS,{r:.006})}
    b(4,tw*.84,.07,td*.8,0,1.845,-.045,PE2,{r:.02});b(4,tw*.7,.02,td*.62,0,1.886,-.05,SANG,{r:.006});if(dt){for(f=0;f<4;f++)if(f!==1)b(4,.03,.032,.022,-.07+f*.047,1.892,-.16,OS,{r:.006});b(4,.1,.05,.014,.04,1.845,-.045-td*.4,SANG,{r:.005})}
    var HC=[[.045,.034,.028],[.16,.12,.09],[.3,.27,.23],[.05,.04,.04]][o.h];
    if(o.h===0){b(3,tw+.03,.07,td*.7,0,2.2,.06,HC);b(3,tw+.03,.2,.07,0,2.1,td/2-.01,HC);b(3,.14,.06,.1,-.08,2.215,-.08,HC)}
    else if(o.h===1){b(3,tw+.02,.06,td+.02,0,2.2,0,HC);[[-.1,-.1],[.06,-.12],[.12,.03],[-.04,.06]].forEach(function(q,i){b(3,.1,.07,.1,q[0],2.235,q[1],HC,{ry:i})});b(3,tw+.02,.14,.06,0,2.11,td/2,HC)}
    else if(o.h===2){b(3,tw+.04,.07,td+.03,0,2.2,.01,HC);b(3,tw+.03,.42,.07,0,1.98,td/2+.005,HC);[-1,1].forEach(function(s){b(3,.05,.34,.12,s*(tw/2+.01),2.01,.08,HC);b(3,.045,.22,.05,s*(tw/2-.0),2.08,-td/2+.01,HC)})}
    else for(f=0;f<7;f++)b(3,.07,.15,.07,-.13+(f%4)*.087,2.24,-.08+(f>>2)*.14,HC,{k:[.3,1],r:.01,rz:((f*5)%7-3)*.12});

    /* ================= buste : tissu déchiré, côtes à l'air ================= */
    var bw=G?.92:o.fin?.42:.5,bd=G?.5:o.fin?.24:.29,pc=v===1?1:-1,px=pc*bw*.2;
    b(2,bw,.5,bd,0,1.46,0,HA,{r:.035});b(1,bw*(G?1.02:.94),.24,bd*(G?1.1:.96),0,1.12,G?-.03:0,HA,{r:.03});if(G)b(2,bw*.8,.34,.12,0,1.28,-bd/2-.03,HA2,{r:.045});
    [-.36,-.1,.17,.38].forEach(function(q,i){b(1,bw*.22,.1+(i%2)*.05,bd*.9,q*bw,.985-(i%2)*.02,0,i%2?HA2:HA,{r:.012})});
    var zf=-bd/2-(G?.088:0);
    b(2,.19,.2,.03,px,1.42,zf+.004,SANGC,{r:.01});if(dt){for(f=0;f<3;f++)b(2,.15,.026,.02,px,1.48-f*.055,zf-.014,OS,{r:.006,rz:pc*-.12});b(2,.05,.06,.014,px-pc*.12,1.3,zf-.004,SANG,{r:.005});b(2,.07,.16,.014,-px,1.5,zf-.003,HA3,{r:.005,rz:.3});b(2,.2,.05,.02,0,1.69,-bd*.3,HA3,{r:.01});b(2,.12,.15,.02,bw*.2,1.5,bd/2+.002,HA3,{r:.006})}

    /* ================= bras et mains griffues ================= */
    var ml=v===2?0:v===3?1:2,mr=v===2?0:v===3?1:v===1?1:2,aw=G?.24:o.fin?.115:.14;/* manche : 0 courte, 1 mi-longue, 2 longue */
    [-1,1].forEach(function(s,i){X=s*AX;var m=s<0?ml:mr,a=5+i,e=7+i,hw=aw*(G?.8:.94);
      b(a,aw+.025,m?.38:.2,aw+.04,X,m?1.54:1.63,0,HA,{r:.022});if(!m)b(a,aw-.012,.22,aw,X,1.43,0,PE,{r:.018});
      b(e,hw,.34,hw+.01,X,1.17,0,PE,{r:.018});if(m===2){b(e,aw+.02,.2,aw+.035,X,1.26,0,HA,{r:.02});b(e,aw*.55,.07,aw+.03,X-s*.02,1.14,0,HA2,{r:.01})}
      if(dt){b(e,.02,.11,.07,X+s*(hw/2+.001),1.09,-.01,SANG,{r:.006});if(!m)b(a,.05,.06,aw+.03,X+s*.03,1.51,0,HA2,{r:.01})}
      var H=G?1.45:1.08;b(e,.075*H,.09*H,.11*H,X,.955,-.004,PE2,{r:.016});
      for(f=0;f<4;f++){z=(-.041+f*.027)*H;b(e,.026*H,.075*H,.02*H,X-s*.006,.885,z,PE,{r:.006});b(e,.016*H,.05*H,.014*H,X-s*.016*H,.835-(G?.02:0),z,NOIR,{r:.004,k:[1,.95],rz:s*-.35})}
      b(e,.03*H,.06*H,.026*H,X-s*.03*H,.935,-.058*H,PE,{r:.007,rx:.5})});

    /* ================= jambes ================= */
    var LX=.14*(G?1.15:1),nu=v===0?-1:v===3?1:0,sh=v===1,lw=G?.28:o.fin?.17:.205;/* jambe déchirée, ou short */
    b(0,G?.62:bw*.9,.16,bd*.92,0,.97,0,BA0,{r:.025});
    [-1,1].forEach(function(s,i){X=s*LX;var a=9+i,e=11+i,court=sh||s===nu;
      b(a,lw,.42,lw+.02,X,.72,0,BA0,{r:.022});b(e,lw-(court?.05:.012),court?.46:.4,lw-(court?.03:-.004),X,court?.3:.32,0,court?PE:BA0,{r:.02});
      if(court){b(e,lw-.005,.1,lw+.012,X,.485,0,BA0,{r:.014});b(e,lw*.4,.07,lw+.006,X+s*.03,.42,0,BA2,{r:.01});if(dt)b(e,.06,.1,.02,X,.3,-lw/2+.012,SANG,{r:.006})}
      else{b(e,lw*.45,.06,lw+.012,X-s*.04,.13,0,BA2,{r:.01});if(dt)b(e,.1,.09,.02,X,.5,-lw/2-.002,PE3,{r:.006})}
      if(s===nu&&v===0){b(e,lw-.05,.09,.26,X,.045,-.045,PE2,{r:.016});for(f=0;f<3;f++)b(e,.034,.035,.05,X-.045+f*.045,.02,-.185,PE,{r:.008})}
      else{b(e,lw-.005,.1,.3,X,.062,-.05,[.085,.055,.036],{r:.025});b(e,lw+.012,.03,.32,X,.016,-.05,[.03,.026,.024],{r:.008});b(e,lw-.02,.09,.15,X,.125,.02,[.1,.065,.045],{r:.02})}});

    /* ================= assemblage ================= */
    var nv=0,ni=0;P.forEach(function(m){nv+=m.nv;ni+=m.i.length});var A=function(k){return new Float32Array(nv*k)},pp=A(3),nn=A(3),cc=A(3),ww=A(4),sw=A(4),si=new Uint16Array(nv*4),I=new Uint16Array(ni),q=0,j=0;
    P.forEach(function(m){pp.set(m.p,q*3);nn.set(m.n,q*3);cc.set(m.c,q*3);ww.set(m.w,q*4);sw.set(m.sw,q*4);si.set(m.si,q*4);for(var i=0;i<m.i.length;i++)I[j++]=m.i[i]+q;q+=m.nv});
    var g=new T.BufferGeometry(),BA=T.BufferAttribute;g.setAttribute('position',new BA(pp,3));g.setAttribute('normal',new BA(nn,3));g.setAttribute('color',new BA(cc,3));g.setAttribute('zon',new BA(ww,4));g.setAttribute('skinIndex',new BA(si,4));g.setAttribute('skinWeight',new BA(sw,4));g.setIndex(new BA(I,1));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),2);g.boundingBox=new T.Box3(new T.Vector3(-1.4,-.5,-1.4),new T.Vector3(1.4,2.8,1.4));g.dispose=function(){};return g}

  /* une matière par zombie : mêmes calculs pour tous, seules les couleurs changent */
  function matiere(c){var M=new (LEG?T.MeshLambertMaterial:T.MeshStandardMaterial)({vertexColors:true});if(!LEG)M.roughness=.78;
    var U={zP:{value:c[0]},zH:{value:c[1]},zB:{value:c[2]},zL:{value:c[3]},zK:{value:1.5}};M.userData={};M.zu=U;
    M.onBeforeCompile=function(sh){Object.assign(sh.uniforms,U);sh.vertexShader='attribute vec4 zon;varying vec4 vZ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=zon;');
      sh.fragmentShader='uniform vec3 zP,zH,zB,zL;uniform float zK;varying vec4 vZ;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb+=vZ.x*zP+vZ.y*zH+vZ.z*zB;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=zL*vZ.w*zK;')};
    M.customProgramCacheKey=function(){return 'zombi'+(LEG?1:0)};return M}
  var CIB=null;function cibles(){if(CIB)return CIB;CIB={t:new T.SphereGeometry(.225,10,8),b:new T.CylinderGeometry(.27,.24,.72,8),j:new T.CylinderGeometry(.12,.1,.46,6),a:new T.CylinderGeometry(.08,.07,.38,6),m:new T.MeshBasicMaterial({visible:false})};['t','b','j','a','m'].forEach(function(k){CIB[k].dispose=function(){}});return CIB}
  function prend(cle,o,l){var k=cle+(l?'l':'');return formes[k]||(formes[k]=sculpte({g:o.g,fin:o.fin,v:(o.v||0)%4,h:o.h||0,loin:l}))}
  PP.mort=function(o){o=o||{};var v=(o.v||0)%4,cle=(o.g?'g':o.fin?'f':'n')+v+(o.h||0),geo=prend(cle,o,0);
    function C(c){return c&&c.isColor?c.clone():new T.Color(c)}
    var AX=o.g?.57:.34,LX=.14*(o.g?1.15:1),g=new T.Group();function os(par,x,y,z){var b=new T.Bone();b.position.set(x,y,z);par.add(b);return b}
    var root=os(g,0,0,0),torso=os(root,0,1,0),body=os(torso,0,0,0),head=os(torso,0,.9,-.02),jaw=os(head,0,0,-.04),arms=[-1,1].map(function(s){return os(torso,s*AX,.68,0)}),elbows=arms.map(function(a){return os(a,0,-.36,0)}),legs=[-1,1].map(function(s){return os(root,s*LX,.95,0)}),knees=legs.map(function(l){return os(l,0,-.43,0)});
    g.updateMatrixWorld(true);var mat=matiere([C(o.skin||0x8fa877),C(o.shirt||0x5a6a4a),C(o.pants||0x3a3a48),C(o.eye||0xff4020)]),me=new T.SkinnedMesh(geo,mat);me.castShadow=me.receiveShadow=true;me.raycast=function(){};me.boundingSphere=geo.boundingSphere;me.boundingBox=geo.boundingBox;me.userData.garde=1;g.add(me);
    me.bind(new T.Skeleton([root,torso,body,head,jaw].concat(arms,elbows,legs,knees)),new T.Matrix4());
    /* cibles invisibles : on tire sur des formes simples, bien plus rapide */
    var c=cibles();[[c.t,head,.11,0],[c.b,torso,.34,0],[c.j,legs[0],-.2,0],[c.j,legs[1],-.2,0],[c.j,knees[0],-.2,0],[c.j,knees[1],-.2,0],[c.a,arms[0],-.18,0],[c.a,arms[1],-.18,0],[c.a,elbows[0],-.2,0],[c.a,elbows[1],-.2,0]].forEach(function(q,i){var x=new T.Mesh(q[0],c.m);x.position.y=q[2];x.userData.garde=x.userData.leurre=1;if(!i)x.userData.head=true;if(i===1&&o.g)x.scale.set(1.5,1,1.3);q[1].add(x)});
    /* sans tête après un tir dans la tête */
    var vu=true;Object.defineProperty(head,'visible',{configurable:true,get:function(){return vu},set:function(k){vu=!!k;head.scale.setScalar(vu?1:.0001)}});
    body.material={color:mat.zu.zH.value,dispose:function(){}};
    g.userData.leger=true;g.userData.peau=me;g.userData.mat=mat;g.userData.coul={skin:mat.zu.zP.value,shirt:mat.zu.zH.value,pants:mat.zu.zB.value,eye:mat.zu.zL.value};g.userData.brille=mat.zu.zK;
    g.userData.parts={legs:legs,arms:arms,knees:knees,elbows:elbows,torso:torso,body:body,head:head,jaw:jaw,root:root};/* de loin : trois fois moins de triangles */g.userData.detail=function(l){var k=prend(cle,o,l?1:0);if(me.geometry!==k)me.geometry=k};return g};
  /* sculpte d'avance toutes les tenues, une à la fois, pour qu'aucune arrivée de zombie ne fasse d'à-coup */
  var att=null;PP.mort.prepare=function(){if(att)return;att=[];[0,1,2,3].forEach(function(v){['n','f','g'].forEach(function(t){[0,1].forEach(function(l){att.push([t+v+v,{g:t==='g',fin:t==='f',v:v,h:v},l])})})});
    (function un(){var q=att.shift();if(!q)return;prend(q[0],q[1],q[2]);setTimeout(un,70)})()};
  PP.mort.formes=formes;
})();

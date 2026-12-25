/* Pixel Pause — regroupe tout seul les objets 3D qui ne bougent pas les uns par rapport aux autres (téléphone, tablette, console, PC lent).
   Un décor de 3 000 petits objets coûte 3 000 ordres à la carte graphique par image, le plus gros frein sur téléphone. Ici, les objets
   immobiles qui ont la même matière sont dessinés d'un seul coup, sans rien changer au jeu : ses objets restent dans sa scène, à leur place.
   Dès que le jeu en touche un (il bouge, se cache, change de couleur, disparaît), il ressort du lot dans la même image.
   - appui(o)  = l'ancêtre le plus proche qui bouge (ou la scène) : le lot suit cet appui ; les membres d'un perso sont donc regroupés aussi.
   - un objet sorti d'un lot parce qu'il a bougé est marqué « mobile » : il n'y retourne plus, et ses enfants prennent appui sur lui.
   Appelé par perf.js : PPLots.avant(renderer, scène, caméra) avant chaque rendu, PPLots.apres(scène) juste après. ?lots=0 pour couper. */
(function(){
  'use strict';
  var T=window.THREE;if(!T||!T.Object3D)return;
  var CALME=24,MAXV=2600,LOTV=24000,CASE=44,BUDGET=3,CACHE={},SCENES=[],umw=T.Object3D.prototype.updateMatrixWorld;
  /* sphère « jamais visible » : three.js saute l'objet (image et ombres) sans toucher à visible ni aux enfants */
  var NULLE=new T.Sphere(new T.Vector3(),-Infinity);
  var off=/[?&]lots=0/.test(location.search);

  /* ---------- suivi des objets : fait aussi la mise à jour des positions, en sautant ce qui n'a pas changé ---------- */
  function suivi(o){var p=o.position,q=o.quaternion,s=o.scale;return o.__l={x:p.x,y:p.y,z:p.z,a:q.x,b:q.y,c:q.z,d:q.w,i:s.x,j:s.y,k:s.z,par:o.parent,vis:o.visible,t:0,pet:!!(o.userData&&o.userData.petit),mob:false,fois:0,wv:true,lots:null,rec:null,n:0}}
  function visite(o,force,wv,B){
    var l=o.__l,neuf=!l,chg=false;if(neuf){l=suivi(o);/* ombres : une carte de 1024 suffit sur un écran de téléphone */if(o.isLight&&o.castShadow&&window.PP_LEGER&&o.shadow&&!o.shadow.map&&o.shadow.mapSize.x>1024)o.shadow.mapSize.set(1024,1024)}
    if(o.updateMatrixWorld!==umw){o.updateMatrixWorld(force);l.n=B.n;l.t=B.n;l.mob=true;l.wv=wv&&o.visible;return}
    if(o.matrixAutoUpdate){
      var p=o.position,q=o.quaternion,s=o.scale;
      if(neuf||p.x!==l.x||p.y!==l.y||p.z!==l.z||q.x!==l.a||q.y!==l.b||q.z!==l.c||q.w!==l.d||s.x!==l.i||s.y!==l.j||s.z!==l.k){
        l.x=p.x;l.y=p.y;l.z=p.z;l.a=q.x;l.b=q.y;l.c=q.z;l.d=q.w;l.i=s.x;l.j=s.y;l.k=s.z;o.matrix.compose(p,q,s);o.matrixWorldNeedsUpdate=true;chg=true}
    }else if(o.matrixWorldNeedsUpdate||neuf)chg=true;
    var par=o.parent;if(par!==l.par){l.par=par;chg=true;force=true}
    if(o.visible!==l.vis){l.vis=o.visible;chg=true;force=true}
    if(chg){l.t=B.n;if(!neuf&&++l.fois>8)l.mob=true;if(l.lots)sortir(o,l,B)}
    if(o.matrixWorldNeedsUpdate||force||neuf){if(par===null||o===B.sc)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(par.matrixWorld,o.matrix);o.matrixWorldNeedsUpdate=false;force=true}
    l.n=B.n;l.wv=wv=wv&&o.visible;
    /* yeux, cils, bouche d'un perso à plus de 18 m : 3 pixels à l'écran, on ne les dessine pas */
    if(l.pet){var w=o.matrixWorld.elements,dx=w[12]-B.cx,dy=w[13]-B.cy,dz=w[14]-B.cz,loin=dx*dx+dy*dy+dz*dz>324;if(loin!==!!l.loin){l.loin=loin;if(loin)o.boundingSphere=NULLE;else delete o.boundingSphere}return}
    if(l.rec){var r=l.rec;if(o.geometry!==r.geo||o.material!==r.mat||o.castShadow!==r.cs||o.receiveShadow!==r.rs||r.geo.attributes.position.version!==r.v||o.isInstancedMesh&&!suitInst(o,r,B)||o.renderOrder||o.layers.mask!==1)retirer(o,l,B)}
    else if(o.isMesh&&!l.mob)B.libres++
    /* caché, et rien dessous n'est dans un lot : on ne descend pas (tout est remis à jour quand il réapparaît) */
    if(!o.visible&&!neuf&&l.t!==B.n)return;
    for(var c=o.children,i=0;i<c.length;i++)visite(c[i],force,wv,B)}
  /* un maillon de la chaîne objet → appui a bougé : tout ce qui dépend de lui sort, et il devient un appui */
  function sortir(o,l,B){l.mob=true;var L=l.lots;l.lots=null;for(var i=0;i<L.length;i++)if(L[i].__l&&L[i].__l.rec)retirer(L[i],L[i].__l,B)}
  /* on sort un objet du lot en vidant ses triangles (petit envoi), sans refaire le lot */
  function retirer(o,l,B){var r=l.rec;if(!r)return;l.rec=null;montrer(o,r);l.t=B.n;var L=r.lot;if(L.solo){defaire(L,B);return}var ix=L.me.geometry.index;ix.array.fill(0,r.i0,r.i0+r.ni);ix.needsUpdate=true;
    L.vifs--;L.obj[r.k]=null;if(L.vifs<Math.max(1,L.obj.length*.35))defaire(L,B)}
  function montrer(o,r){if(o.boundingSphere===NULLE)delete o.boundingSphere;o.frustumCulled=r.fc}
  function defaire(L,B){if(L.mort)return;L.mort=true;L.obj.forEach(function(o){if(!o)return;var l=o.__l,r=l.rec;l.rec=null;if(r)montrer(o,r)});if(L.solo)L.mes.forEach(function(m){if(m.isInstancedMesh)m.dispose();else{/* les sommets sont ceux du jeu : on ne rend que notre découpage */var g=m.geometry;g.attributes={};g.dispose()}});else L.me.geometry.dispose();if(L.mp)L.mp.dispose();
    B.lots=B.lots.filter(function(x){return x!==L});B.att[L.cle]=B.n+120}

  /* ---------- matières ---------- */
  var OK={MeshStandardMaterial:1,MeshLambertMaterial:1,MeshPhongMaterial:1,MeshBasicMaterial:1};
  function h3(c){return c?c.r.toFixed(4)+','+c.g.toFixed(4)+','+c.b.toFixed(4):''}
  function simple(m){return !!OK[m.type]&&!m.transparent&&m.opacity===1&&!m.alphaTest&&!m.alphaMap&&!m.lightMap&&!m.aoMap&&!m.displacementMap&&!m.bumpMap&&!m.normalMap&&!m.roughnessMap&&!m.metalnessMap&&!m.emissiveMap&&!m.specularMap&&!m.envMap&&!m.wireframe&&!m.polygonOffset&&m.depthTest&&m.depthWrite&&m.colorWrite&&m.blending===T.NormalBlending&&!m.clippingPlanes&&!m.stencilWrite&&
    !Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')&&!Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')}
  function groupable(m){return !Array.isArray(m)&&m.isMaterial&&!m.transparent&&!m.isShaderMaterial&&m.visible&&!m.clippingPlanes}
  function cleMat(m){if(m.__vif||!simple(m))return m.uuid;var k=[m.type,m.map?m.map.uuid:'',m.side,m.flatShading,m.fog,m.toneMapped,m.vertexColors];
    if(m.emissive)k.push(h3(m.emissive),m.emissiveIntensity);if(m.roughness!=null)k.push(Math.round(m.roughness*12),Math.round(m.metalness*12));if(m.specular)k.push(h3(m.specular),m.shininess);return k.join('|')}
  /* photo d'une matière : si le jeu la modifie, ses objets sortent */
  function photo(m){return {m:m,r:m.color?m.color.r:0,g:m.color?m.color.g:0,b:m.color?m.color.b:0,er:m.emissive?m.emissive.r:0,eg:m.emissive?m.emissive.g:0,eb:m.emissive?m.emissive.b:0,ei:m.emissiveIntensity,o:m.opacity,t:m.transparent,map:m.map,v:m.version,vi:m.visible,ro:m.roughness}}
  function change(p){var m=p.m,c=m.color,e=m.emissive;return (c&&(c.r!==p.r||c.g!==p.g||c.b!==p.b))||(e&&(e.r!==p.er||e.g!==p.eg||e.b!==p.eb||m.emissiveIntensity!==p.ei))||m.opacity!==p.o||m.transparent!==p.t||m.map!==p.map||m.version!==p.v||m.visible!==p.vi||m.roughness!==p.ro}
  /* lot d'une seule matière : elle sert telle quelle, le jeu peut changer sa couleur ; il ne doit juste pas la rendre transparente ou invisible */
  function changeSeule(p){var m=p.m;return m.transparent!==p.t||m.visible!==p.vi}
  function surveille(B){for(var i=0;i<B.lots.length;i++){var L=B.lots[i];for(var j=0;j<L.ph.length;j++)if(L.mp?change(L.ph[j]):changeSeule(L.ph[j])){var m=L.ph[j].m;m.__vif=true;for(var k=0;k<L.obj.length&&!L.mort;k++){var o=L.obj[k];if(o&&o.material===m)retirer(o,o.__l,B)}if(L.mort){i--;break}L.ph.splice(j,1);j--}}}

  /* ---------- choisir quoi regrouper ---------- */
  function bonGeo(g){var c=g.__lot;if(c!==undefined)return c;var a=g.attributes,p=a.position,n;c=false;
    if(p&&a.normal&&!p.isInterleavedBufferAttribute&&!g.morphAttributes.position&&p.count<=MAXV&&p.count>2&&g.drawRange.start===0&&g.drawRange.count===Infinity){n=(a.uv?1:0)|(a.color?2:0);c=p.itemSize===3&&(!a.color||a.color.itemSize===3)?n+1:false}
    return g.__lot=c}
  function appui(o,B){var p=o;while(p!==B.sc){var l=p.__l;if(!l||l.mob&&p!==o||l.n!==B.n)return l&&l.n===B.n?p:null;if(B.n-l.t<CALME||p===o&&l.mob)return null;p=p.parent;if(!p)return null}return p}
  var S0=new T.Sphere(),M0=new T.Matrix4(),N0=new T.Matrix3(),V0=new T.Vector3();
  function cherche(B){var G=new Map();
    B.sc.traverseVisible(function(o){
      if(!o.isMesh||o.isSkinnedMesh||o.isBatchedMesh)return;var l=o.__l;if(!l||l.rec||l.mob||l.pet||l.n!==B.n)return;
      if(o.isInstancedMesh||o.geometry&&gros(o.geometry)){if(!o.__pasCoupe&&!B.coupe&&!o.renderOrder&&o.layers.mask===1&&!Array.isArray(o.material)&&o.material&&!o.material.transparent&&(o.isInstancedMesh?o.count>=40:o.material.isMeshStandardMaterial||o.material.isMeshLambertMaterial||o.material.isMeshPhongMaterial)&&appui(o,B)===B.sc)B.coupe=o;return}
      if(Object.prototype.hasOwnProperty.call(o,'onBeforeShadow')||o.renderOrder||o.layers.mask!==1||o.customDepthMaterial||o.customDistanceMaterial||o.onBeforeRender!==T.Object3D.prototype.onBeforeRender||o.onAfterRender!==T.Object3D.prototype.onAfterRender||!o.material||!groupable(o.material))return;
      var g=o.geometry,bg=g&&bonGeo(g);if(!bg)return;if(g.attributes.position.usage!==T.StaticDrawUsage)return;
      var m=o.material;if(m.vertexColors&&!g.attributes.color||m.map&&!g.attributes.uv)return;
      var a=appui(o,B);if(!a)return;
      if(!g.boundingSphere)g.computeBoundingSphere();var c='';
      if(a===B.sc){S0.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(!(S0.radius<1e4))return;c=S0.radius>CASE?'g':Math.floor(S0.center.x/CASE)+','+Math.floor(S0.center.z/CASE)}
      var k=a.id+'#'+c+'#'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'#'+cleMat(m);if(B.att[k]>B.n)return;
      var q=G.get(k);if(!q)G.set(k,q={k:k,a:a,l:[],v:0});if(q.v+g.attributes.position.count>LOTV){B.file.push(q);G.set(k,q={k:k,a:a,l:[],v:0})}q.l.push(o);q.v+=g.attributes.position.count});
    G.forEach(function(q){if(q.l.length>1)B.file.push(q)})}

  /* ---------- découper les très gros objets ----------
     Une forêt de 1 000 arbres (InstancedMesh) ou un terrain entier est un seul objet : la carte graphique calcule tout, même derrière
     le joueur. On le dessine par carrés : seuls ceux qui sont dans l'image (ou dans l'ombre) sont calculés. */
  function gros(g){return !!(g.index&&g.index.count>45000&&g.attributes.position&&!g.attributes.position.isInterleavedBufferAttribute&&!g.morphAttributes.position&&!g.groups.length&&g.drawRange.start===0&&g.drawRange.count===Infinity)}
  function coupe(o,B){B.coupe=null;var l=o.__l;if(!l||l.rec||l.mob||l.n!==B.n||!l.wv||appui(o,B)!==B.sc)return;var mes=[],i,v=V0,C={},x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,X,Z,g=o.geometry;o.__pasCoupe=1;
    if(o.isInstancedMesh){var a=o.instanceMatrix.array,n=o.count;X=new Float32Array(n);Z=new Float32Array(n);
      for(i=0;i<n;i++){v.set(a[i*16+12],a[i*16+13],a[i*16+14]).applyMatrix4(o.matrixWorld);X[i]=v.x;Z[i]=v.z;x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z)}
      var et=Math.max(x1-x0,z1-z0);if(!(et>50&&et<1e5))return;var tt=n*(g.index?g.index.count:g.attributes.position.count)/3;if(tt<6000)return;/* un carré par 3 000 triangles environ : trop de carrés coûteraient plus qu'ils ne rapportent */var cs=Math.max(20,et/Math.max(2,Math.min(7,Math.sqrt(tt/3000))));
      for(i=0;i<n;i++){var k=Math.floor((X[i]-x0)/cs)+','+Math.floor((Z[i]-z0)/cs);(C[k]||(C[k]=[])).push(i)}
      for(k in C){var L0=C[k],im=new T.InstancedMesh(g,o.material,L0.length);im.__ids=L0;if(o.instanceColor)im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(L0.length*3),3);if(o.customDepthMaterial)im.customDepthMaterial=o.customDepthMaterial;copieInst(o,im);mes.push(im)}}
    else{var p=g.attributes.position,ix=g.index,nt=ix.count/3,e;if(!g.boundingBox)g.computeBoundingBox();S0.copy(g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere)).applyMatrix4(o.matrixWorld);var c2=S0.radius*2/7;if(!(S0.radius>40))return;
      for(i=0;i<nt;i++){var q=ix.getX(i*3);v.fromBufferAttribute(p,q).applyMatrix4(o.matrixWorld);e=Math.floor(v.x/c2)+','+Math.floor(v.z/c2);(C[e]||(C[e]=[])).push(i)}
      for(e in C){var l1=C[e],I=p.count>65535?new Uint32Array(l1.length*3):new Uint16Array(l1.length*3),bb=new T.Box3();for(i=0;i<l1.length;i++)for(var j=0;j<3;j++){var w=ix.getX(l1[i]*3+j);I[i*3+j]=w;bb.expandByPoint(v.fromBufferAttribute(p,w))}
        var G=new T.BufferGeometry();G.attributes=g.attributes;G.setIndex(new T.BufferAttribute(I,1));G.boundingBox=bb;G.boundingSphere=bb.getBoundingSphere(new T.Sphere());mes.push(new T.Mesh(G,o.material))}}
    mes.forEach(function(m){m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;m.matrixWorld=o.matrixWorld;m.raycast=function(){}});
    var L={cle:'coupe'+o.id,a:B.sc,mes:mes,me:mes[0],solo:true,obj:[o],vifs:1,ph:[]};l.rec={lot:L,k:0,geo:g,mat:o.material,cs:o.castShadow,rs:o.receiveShadow,v:g.attributes.position.version,fc:o.frustumCulled,iv:o.isInstancedMesh?o.instanceMatrix.version:0,ic:o.instanceColor?o.instanceColor.version:0,ct:o.count,coups:0,quand:0};
    o.boundingSphere=NULLE;o.frustumCulled=true;for(var pp=o;pp&&pp!==B.sc;pp=pp.parent){var ql=pp.__l;(ql.lots||(ql.lots=[])).push(o)}B.lots.push(L)}
  function copieInst(o,im){var a=o.instanceMatrix.array,b=im.instanceMatrix.array,L=im.__ids,i,j;for(i=0;i<L.length;i++)for(j=0;j<16;j++)b[i*16+j]=a[L[i]*16+j];im.instanceMatrix.needsUpdate=true;
    if(im.instanceColor&&o.instanceColor){a=o.instanceColor.array;b=im.instanceColor.array;for(i=0;i<L.length;i++)for(j=0;j<3;j++)b[i*3+j]=a[L[i]*3+j];im.instanceColor.needsUpdate=true}im.boundingSphere=null}
  /* arbre coupé, caisse cassée : on recopie ; si ça change sans arrêt (objets animés), on laisse le jeu dessiner lui-même */
  function suitInst(o,r,B){var c=o.instanceColor?o.instanceColor.version:0;if(o.count!==r.ct||!!o.instanceColor!==!!r.lot.me.instanceColor)return false;if(o.instanceMatrix.version===r.iv&&c===r.ic)return true;r.iv=o.instanceMatrix.version;r.ic=c;
    r.coups=B.n-r.quand<90?r.coups+1:0;r.quand=B.n;if(r.coups>6)return false;r.lot.mes.forEach(function(m){copieInst(o,m)});return true}

  /* ---------- fabriquer un lot ---------- */
  function fabrique(q,B,r,cam){var a=q.a,l=[],nv=0,ni=0,i,j;if(a!==B.sc&&(!a.__l||a.__l.n!==B.n))return;
    for(i=0;i<q.l.length;i++){var o=q.l[i],lo=o.__l;if(!lo||lo.rec||lo.mob||lo.n!==B.n||!lo.wv||appui(o,B)!==a||cleMat(o.material)!==cleMat(q.l[0].material))continue;var g=o.geometry;if(!g.attributes.position)continue;l.push(o);nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
    if(l.length<2)return;
    var m0=l[0].material,seule=l.every(function(o){return o.material===m0}),uv=!!m0.map,uc=seule?m0.vertexColors:true;
    /* matière non simple (relief, reflets…) : elle sert telle quelle, il lui faut les uv */
    if(seule&&!simple(m0))uv=!!l[0].geometry.attributes.uv;
    if(uv&&l.some(function(o){return !o.geometry.attributes.uv}))return;
    var P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=uv?new Float32Array(nv*2):null,C=uc?new Float32Array(nv*3):null,I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),v=0,ii=0,recs=[],inv=null;
    if(a!==B.sc){inv=new T.Matrix4().copy(a.matrixWorld).invert();if(!isFinite(inv.elements[0])||a.matrixWorld.determinant()===0)return}
    for(i=0;i<l.length;i++){o=l[i];g=o.geometry;var p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=g.attributes.color;
      if(inv)M0.multiplyMatrices(inv,o.matrixWorld);else M0.copy(o.matrixWorld);N0.getNormalMatrix(M0);var e=M0.elements,k=N0.elements,neg=M0.determinant()<0,col=o.material.color,cr=!seule&&col?col.r:1,cg=!seule&&col?col.g:1,cb=!seule&&col?col.b:1;
      for(j=0;j<p.count;j++){var x=p.getX(j),y=p.getY(j),z=p.getZ(j),w=(v+j)*3,A=n.getX(j),D=n.getY(j),E=n.getZ(j),nx=k[0]*A+k[3]*D+k[6]*E,ny=k[1]*A+k[4]*D+k[7]*E,nz=k[2]*A+k[5]*D+k[8]*E,d=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
        P[w]=e[0]*x+e[4]*y+e[8]*z+e[12];P[w+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[w+2]=e[2]*x+e[6]*y+e[10]*z+e[14];N[w]=nx/d;N[w+1]=ny/d;N[w+2]=nz/d;
        if(U){U[(v+j)*2]=u.getX(j);U[(v+j)*2+1]=u.getY(j)}
        if(C){var vc=o.material.vertexColors&&c;C[w]=cr*(vc?c.getX(j):1);C[w+1]=cg*(vc?c.getY(j):1);C[w+2]=cb*(vc?c.getZ(j):1)}}
      var i0=ii;if(g.index){var ix=g.index;for(j=0;j<ix.count;j++)I[ii++]=ix.getX(j)+v}else for(j=0;j<p.count;j++)I[ii++]=v+j;
      if(neg)for(j=i0;j+2<ii;j+=3){var tmp=I[j];I[j]=I[j+1];I[j+1]=tmp}
      recs.push([i0,ii-i0]);v+=p.count}
    var G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));if(U)G.setAttribute('uv',new T.BufferAttribute(U,2));if(C)G.setAttribute('color',new T.BufferAttribute(C,3));G.setIndex(new T.BufferAttribute(I,1));G.computeBoundingSphere();
    var mt=m0,mp=null;if(!seule){try{mp=matiere(m0)}catch(x){return}mt=mp}
    var me=new T.Mesh(G,mt);me.castShadow=l[0].castShadow;me.receiveShadow=l[0].receiveShadow;me.matrixAutoUpdate=false;me.matrixWorldAutoUpdate=false;me.raycast=function(){};
    var L={cle:q.k,a:a,me:me,mp:mp,obj:l,vifs:l.length,mort:false,pret:false,recs:recs,ph:[],vs:l.map(function(o){return [o.geometry,o.material,o.geometry.attributes.position.version]}),t:B.n};
    var vu=new Set();l.forEach(function(o){if(!vu.has(o.material)){vu.add(o.material);L.ph.push(photo(o.material))}});
    /* la carte graphique prépare le programme en avance : pas d'à-coup au moment de basculer */
    if(mp&&r.compileAsync&&!B.prg[mp.__cle]){B.prg[mp.__cle]=1;B.prep.push(L);try{r.compileAsync(me,cam,B.sc).then(function(){L.pret=true},function(){L.pret=true})}catch(x){L.pret=true}setTimeout(function(){L.pret=true},4000)}
    else L.pret=true,B.prep.push(L)}
  function matiere(m){var ud=m.userData;m.userData={};var c;try{c=m.clone()}finally{m.userData=ud}c.color.setRGB(1,1,1);c.vertexColors=true;c.__cle=[c.type,!!c.map,c.side,c.flatShading,c.fog,c.toneMapped].join();return c}
  /* mise en service : on vérifie que rien n'a bougé pendant la préparation */
  function pose(L,B){var seul=[],i;
    for(i=0;i<L.obj.length;i++){var o=L.obj[i],l=o.__l,x=L.vs[i];if(!l||l.rec||l.mob||l.n!==B.n||l.t>L.t||!l.wv||appui(o,B)!==L.a||o.geometry!==x[0]||o.material!==x[1]||x[0].attributes.position.version!==x[2])seul.push(i)}
    if(L.obj.length-seul.length<2||L.ph.some(L.mp?change:changeSeule)){L.me.geometry.dispose();if(L.mp)L.mp.dispose();B.att[L.cle]=B.n+90;return}
    var ix=L.me.geometry.index.array;seul.forEach(function(i){ix.fill(0,L.recs[i][0],L.recs[i][0]+L.recs[i][1]);L.obj[i]=null;L.vifs--});
    L.obj.forEach(function(o,i){if(!o)return;var l=o.__l;l.rec={lot:L,k:i,i0:L.recs[i][0],ni:L.recs[i][1],geo:o.geometry,mat:o.material,cs:o.castShadow,rs:o.receiveShadow,v:L.vs[i][2],fc:o.frustumCulled};o.boundingSphere=NULLE;o.frustumCulled=true;
      for(var p=o;p&&p!==L.a;p=p.parent){var q=p.__l;(q.lots||(q.lots=[])).push(o)}});
    if(L.a!==B.sc)L.me.matrixWorld=L.a.matrixWorld;L.vs=null;B.lots.push(L)}

  /* ---------- à chaque image ---------- */
  function base(sc){var B={sc:sc,n:0,libres:0,lots:[],file:[],prep:[],att:{},prg:{},t:0,scan:0,pas:20,ajout:0};SCENES.push(B);return B}
  function avant(r,sc,cam,actif){
    var B=sc.__lots;if(!B){if(!actif||off||!sc.isScene)return;B=sc.__lots=base(sc)}
    var now=performance.now(),i,j,L;
    if(actif&&sc.matrixWorldAutoUpdate!==false&&!sc.overrideMaterial){
      var ce=cam.matrixWorld.elements;B.cx=ce[12];B.cy=ce[13];B.cz=ce[14];B.t=now;B.n++;B.libres=0;visite(sc,false,true,B);sc.matrixWorldAutoUpdate=false;B.rend=true;
      for(i=0;i<B.lots.length;i++){L=B.lots[i];/* tout le perso (ou tout le groupe) est caché : le lot attend avec lui */if(L.a!==sc&&L.a.__l.n!==B.n){L.cache=(L.cache||0)+1;if(L.cache>900){defaire(L,B);i--}continue}L.cache=0;for(j=0;j<L.obj.length;j++){var o=L.obj[j];if(o&&o.__l.n!==B.n)/* retiré de la scène par le jeu */{retirer(o,o.__l,B);if(L.mort){i--;break}}}}
      surveille(B);
      if(B.prep.length){for(i=0;i<B.prep.length;i++)if(B.prep[i].pret){pose(B.prep[i],B);B.prep.splice(i,1);i--}}
      if(B.file.length){do{fabrique(B.file.shift(),B,r,cam)}while(B.file.length&&performance.now()-now<BUDGET)}
      else if(B.coupe)coupe(B.coupe,B);
      else if(!B.prep.length&&B.n>=B.scan&&B.libres>12&&B.n>CALME){cherche(B);
        /* rien de nouveau : on cherche de moins en moins souvent */
        B.pas=B.file.length||B.coupe?20:Math.min(240,B.pas*2);B.scan=B.n+B.pas}
    }
    if(B.lots.length){var c=sc.children,av=c.length;for(i=0;i<B.lots.length;i++){L=B.lots[i];if(L.solo){for(j=0;j<L.mes.length;j++)c.push(L.mes[j]);continue}L.me.visible=L.a===sc||!!(L.a.__l&&L.a.__l.wv&&L.a.__l.n===B.n);c.push(L.me)}B.ajout=c.length-av}
  }
  function apres(sc){var B=sc.__lots;if(!B)return;if(B.ajout){sc.children.length-=B.ajout;B.ajout=0}if(B.rend){sc.matrixWorldAutoUpdate=true;B.rend=false}}
  function vider(B){while(B.lots.length)defaire(B.lots[0],B);B.prep.forEach(function(L){L.me.geometry.dispose()});B.prep=[];B.file=[];B.sc.__lots=null}
  /* un jeu fermé : on rend la mémoire de la carte graphique */
  setInterval(function(){var t=performance.now();SCENES=SCENES.filter(function(B){if(t-B.t<6000||(window.PP&&PP.isPaused&&PP.isPaused()))return true;vider(B);return false})},4000);
  window.PPLots={avant:avant,apres:apres,scenes:function(){return SCENES}};
})();

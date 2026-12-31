/* Pixel Pause : ton vrai perso du site dans Edelweiss.
   Le site construit ton perso en 3D (PP.perso.build, avec sa version de three.js) ; on recopie chaque pièce
   (formes, couleurs, textures de tissu) dans la version de three.js d'Edelweiss, puis on l'anime avec
   l'animation du site (PP.perso.animate) : marche, saut, et les bras levés quand tu grimpes. */
(function(){
  var P=null;try{if(window.parent!==window&&window.parent.PP&&window.parent.PP.perso)P=window.parent.PP}catch(e){}
  if(!P)return;

  function copieTexture(t){
    if(!t||!t.image)return null;
    try{var c=document.createElement('canvas');c.width=t.image.width;c.height=t.image.height;c.getContext('2d').drawImage(t.image,0,0);
      var n=new THREE.CanvasTexture(c);n.encoding=THREE.sRGBEncoding;n.wrapS=n.wrapT=THREE.RepeatWrapping;if(t.repeat)n.repeat.set(t.repeat.x,t.repeat.y);return n}catch(e){return null}
  }
  function couleur(c){return new THREE.Color('#'+c.getHexString()).convertSRGBToLinear()}
  function copieMatiere(m){
    if(Array.isArray(m))return m.map(copieMatiere);
    var o={visible:m.visible!==false,color:m.color?couleur(m.color):undefined,transparent:!!m.transparent,opacity:m.opacity==null?1:m.opacity,side:m.side||0};
    var map=copieTexture(m.map);if(map)o.map=map;
    if(m.vertexColors)o.vertexColors=THREE.VertexColors||true;
    if(m.isMeshBasicMaterial)return new THREE.MeshBasicMaterial(o);
    o.roughness=m.roughness==null?.8:m.roughness;o.metalness=m.metalness||0;
    if(m.emissive){o.emissive=couleur(m.emissive);o.emissiveIntensity=m.emissiveIntensity==null?1:m.emissiveIntensity;if(m.emissiveMap)o.emissiveMap=m.emissiveMap===m.map&&o.map?o.map:copieTexture(m.emissiveMap)}
    return new THREE.MeshStandardMaterial(o);
  }
  function copieForme(g){
    var n=new THREE.BufferGeometry();
    ['position','normal','uv'].forEach(function(k){var a=g.attributes[k];if(a)n.addAttribute(k,new THREE.BufferAttribute(new Float32Array(a.array),a.itemSize))});
    ['skinIndex','skinWeight'].forEach(function(k){var a=g.attributes[k];if(a)n.addAttribute(k,new THREE.BufferAttribute(k==='skinIndex'?new Uint16Array(a.array):new Float32Array(a.array),4))});
    var co=g.attributes.color;if(co){var ca=new Float32Array(co.array.length);for(var i=0;i<ca.length;i++){var v=co.itemSize===4&&i%4===3?1:co.array[i];ca[i]=v}n.addAttribute('color',new THREE.BufferAttribute(ca,co.itemSize))}  /* couleurs par sommet : déjà linéaires, comme le rendu du jeu */
    if(g.index){var Ctor=g.index.array.constructor.name==='Uint32Array'?Uint32Array:Uint16Array;n.setIndex(new THREE.BufferAttribute(new Ctor(g.index.array),1))}  /* tableaux recréés ici : ceux du site viennent d'une autre fenêtre */
    (g.groups||[]).forEach(function(gr){n.addGroup(gr.start,gr.count,gr.materialIndex)});
    return n;
  }
  function copie(o,lien){
    var n;
    if(o.isSkinnedMesh){n=new THREE.SkinnedMesh(copieForme(o.geometry),copieMatiere(o.material));n.frustumCulled=false;[].concat(n.material).forEach(function(m){m.skinning=true;if(o.geometry.attributes.mat){m.metalness=0;m.roughness=.78}})}  /* « mat » : matière par sommet, propre au site */
    else if(o.isMesh)n=new THREE.Mesh(copieForme(o.geometry),copieMatiere(o.material));
    else if(o.isBone)n=new THREE.Bone();
    else n=new THREE.Group();
    n.name=o.name;n.visible=o.visible;n.position.copy(o.position);n.quaternion.set(o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w);n.scale.copy(o.scale);
    n.castShadow=!!o.castShadow;n.receiveShadow=!!o.receiveShadow;
    lien.set(o,n);
    o.children.forEach(function(c){if(c.isLight||c.isCamera)return;n.add(copie(c,lien))});
    return n;
  }
  function construire(){
    var src=P.perso.build(P.perso.get());if(!src)return null;
    var lien=new Map(),md=copie(src,lien),p=src.userData.parts||{},parts={};
    /* le corps du site est articulé par des os : même squelette, recopié */
    src.traverse(function(o){if(!o.isSkinnedMesh)return;var n=lien.get(o),k=o.skeleton;
      n.bind(new THREE.Skeleton(k.bones.map(function(b){return lien.get(b)}),k.boneInverses.map(function(m){return new THREE.Matrix4().fromArray(m.elements)})),new THREE.Matrix4().fromArray(o.bindMatrix.elements))});
    Object.keys(p).forEach(function(k){var v=p[k];parts[k]=Array.isArray(v)?v.map(function(x){return lien.get(x)}):lien.get(v)});
    md.userData.parts=parts;
    src.traverse(function(o){if(o.geometry)o.geometry.dispose()});
    return md;
  }
  window.ppPerso={construire:construire,portrait:function(){try{return window.parent.document.querySelector('.moi-av .perso-pic,img.perso-pic').src}catch(e){return ''}},animer:function(md,t,st){try{P.perso.animate(md,t,st)}catch(e){}}};
})();

/* animation de ton perso, d'après ce que fait l'alpiniste */
(function(){
  if(!window.ppPerso)return;
  var avant=null,st={wave:0,waveT:1.6,jump:0,look:0,walk:false},vy=0;
  function pas(t){
    requestAnimationFrame(pas);
    var md=window.ppPersoModele;if(!md||!window.atlas||!atlas.player)return;
    var p=atlas.player.position,etat='';try{etat=charaAnim.getAnimState()}catch(e){}
    if(avant){var dx=p.x-avant.x,dz=p.z-avant.z,dy=p.y-avant.y;vy=vy*.6+dy*.4;var h=Math.sqrt(dx*dx+dz*dz);
      var enLair=Math.abs(vy)>.012&&!/climb|Climb/.test(etat);
      st.walk=!enLair&&(h>.004||etat==='running');
      st.jump=enLair?.5:0}
    avant={x:p.x,y:p.y,z:p.z};
    window.ppPerso.animer(md,t,st);
    var parts=md.userData.parts;
    /* en escalade : les bras montent et descendent à tour de rôle */
    if(/climb|Climb/.test(etat)&&parts.arms){var s=Math.sin(t/180)*(etat==='climbing'?1:0);
      parts.arms[0].rotation.x=-2.6+s*.35;parts.arms[1].rotation.x=-2.6-s*.35;
      if(parts.legs){parts.legs[0].rotation.x=-.3-s*.3;parts.legs[1].rotation.x=-.3+s*.3}}
    else if(/glid/i.test(etat)&&parts.arms){parts.arms[0].rotation.x=parts.arms[1].rotation.x=-2.9}
  }
  requestAnimationFrame(pas);
})();

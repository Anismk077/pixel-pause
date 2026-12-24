/* Pixel Pause — Guerre des Tours : personnages 3D originaux (modèles, squelettes et animations).
   Tout est modelé en code, sans fichier à télécharger. Un personnage = un seul maillage articulé (os + peau),
   donc une troupe ne coûte qu'un ou deux tracés à la carte graphique, même sur téléphone.
   Repère d'un modèle : pieds à y=0, il regarde vers +z, sa main droite est du côté x négatif. */
(function(){
  'use strict';
  if(!window.THREE)return;
  var T=THREE,PI=Math.PI;
  var TP=[{m:0x2f7dff,d:0x1b4aa8,l:0x8cc2ff},{m:0xf0402a,d:0x9c1c0e,l:0xffa48c}];
  var INKC=0x1b1614,GOLD=0xffc62e,STEEL=0xb9c3d0,DSTEEL=0x6b7686,WOOD=0x9a6234,DWOOD=0x5e381b,BONE=0xf3ead6,LEATH=0x7a4a28;
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function sm(a,b,v){v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)}

  /* ---------- formes de base ---------- */
  /* téléphone et tablette : formes un peu moins découpées, moitié moins de triangles à dessiner */
  var LITE=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
  function sg(n){return LITE&&n>=8?Math.max(6,Math.round(n*.34)*2):n}
  var GC={};
  function sphere(a,b){a=sg(a);b=sg(b);var k='s'+a+'_'+b;if(!GC[k]){var g=new T.SphereGeometry(1,a,b);g.rotateY(-PI/2);GC[k]=g}return GC[k]}
  function rbox(w,h,d,r,s){s=(s||1)*2+1;r=Math.min(r,w/2,h/2,d/2);var g=new T.BoxGeometry(1,1,1,s,s,s),P=g.attributes.position,N=g.attributes.normal,bx=w/2-r,by=h/2-r,bz=d/2-r,hs=.5/s;
    for(var i=0;i<P.count;i++){var x=P.getX(i),y=P.getY(i),z=P.getZ(i),nx=x-Math.sign(x)*hs,ny=y-Math.sign(y)*hs,nz=z-Math.sign(z)*hs,l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      P.setXYZ(i,bx*Math.sign(x)+nx*r,by*Math.sign(y)+ny*r,bz*Math.sign(z)+nz*r);N.setXYZ(i,nx,ny,nz)}return g}
  function skin(rings,seg,closed){/* rings : tableaux de points d'un même nombre seg ; relie les anneaux et ferme les bouts */
    var pos=[],ix=[],n=rings.length;rings.forEach(function(r){r.forEach(function(p){pos.push(p[0],p[1],p[2])})});
    for(var i=0;i<n-1;i++)for(var j=0;j<seg;j++){var a=i*seg+j,b=i*seg+(j+1)%seg,c=a+seg,d=b+seg;ix.push(a,c,b,b,c,d)}
    if(closed!==false)[0,n-1].forEach(function(q){var c=[0,0,0];rings[q].forEach(function(p){c[0]+=p[0]/seg;c[1]+=p[1]/seg;c[2]+=p[2]/seg});var k=pos.length/3;pos.push(c[0],c[1],c[2]);
      for(var j=0;j<seg;j++){var a=q*seg+j,b=q*seg+(j+1)%seg;if(q===0)ix.push(k,a,b);else ix.push(k,b,a)}});
    /* faces toujours tournées vers l'extérieur : on regarde le signe du volume */
    var vol=0,X=function(q){return q*3};for(i=0;i<ix.length;i+=3){a=X(ix[i]);b=X(ix[i+1]);var e=X(ix[i+2]);vol+=pos[a]*(pos[b+1]*pos[e+2]-pos[b+2]*pos[e+1])-pos[a+1]*(pos[b]*pos[e+2]-pos[b+2]*pos[e])+pos[a+2]*(pos[b]*pos[e+1]-pos[b+1]*pos[e])}
    if(vol<0)for(i=0;i<ix.length;i+=3){var z=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=z}
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g}
  /* loft : anneaux elliptiques empilés [y, rx, rz, cx, cz] */
  function loft(R,seg){seg=sg(seg||14);return skin(R.map(function(r){var o=[];for(var j=0;j<seg;j++){var a=j/seg*PI*2;o.push([(r[3]||0)+Math.sin(a)*r[1],r[0],(r[4]||0)+Math.cos(a)*(r[2]==null?r[1]:r[2])])}return o}),seg)}
  /* tube : chemin de points [x,y,z,rayon], lissé, bouts arrondis */
  function tube(P,seg,sub,flat){seg=sg(seg||8);sub=sub||3;var c=[],i,k;
    function cr(a,b,d,e,t){return .5*((2*b)+(-a+d)*t+(2*a-5*b+4*d-e)*t*t+(-a+3*b-3*d+e)*t*t*t)}
    if(P.length<3&&sub>1&&!P.keep)sub=Math.min(sub,3);
    for(i=0;i<P.length-1;i++){var p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];for(k=0;k<sub;k++){var t=k/sub;c.push([cr(p0[0],p1[0],p2[0],p3[0],t),cr(p0[1],p1[1],p2[1],p3[1],t),cr(p0[2],p1[2],p2[2],p3[2],t),p1[3]+(p2[3]-p1[3])*t])}}
    c.push(P[P.length-1].slice());
    var rings=[],n=c.length,nr=new T.Vector3(),bi=new T.Vector3(),tg=new T.Vector3(),pt=null,q=new T.Quaternion();
    for(i=0;i<n;i++){var a=c[Math.max(0,i-1)],b=c[Math.min(n-1,i+1)];tg.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      if(!pt){nr.set(Math.abs(tg.y)>.9?0:0,Math.abs(tg.y)>.9?0:1,Math.abs(tg.y)>.9?1:0);nr.addScaledVector(tg,-nr.dot(tg)).normalize()}else{q.setFromUnitVectors(pt,tg);nr.applyQuaternion(q).normalize()}
      pt=tg.clone();bi.crossVectors(tg,nr);
      var add=function(off,rr){var o=[];for(var j=0;j<seg;j++){var an=j/seg*PI*2,cs=Math.cos(an)*rr,sn=Math.sin(an)*rr*(flat||1);o.push([c[i][0]+tg.x*off+nr.x*cs+bi.x*sn,c[i][1]+tg.y*off+nr.y*cs+bi.y*sn,c[i][2]+tg.z*off+nr.z*cs+bi.z*sn])}rings.push(o)};
      var r=Math.max(.002,c[i][3]);if(i===0){add(-r*.85,r*.5)}add(0,r);if(i===n-1){add(r*.85,r*.5)}}
    return skin(rings,seg)}
  function extr(pts,d,bev){var s=new T.Shape();pts.forEach(function(p,i){i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1])});var g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:1,steps:1});g.translate(0,0,-d/2);return g}
  function torus(R,r,a,b,arc){return new T.TorusGeometry(R,r,a||6,sg(b||16),arc||PI*2)}

  /* ---------- assemblage : une seule géométrie avec couleurs, matières et poids d'os ---------- */
  var _m=new T.Matrix4(),_nm=new T.Matrix3(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_n=new T.Vector3();
  function Mdl(bones){this.B=bones;this.bi={};for(var i=0;i<bones.length;i++)this.bi[bones[i][0]]=i;this.P=[];this.N=[];this.C=[];this.M=[];this.SI=[];this.SW=[];this.I=[]}
  Mdl.prototype={
    /* o : p position, r rotation, s échelle, gl brillance propre, ro rugosité, me métal, no 1 = sans contour, b2 + w = 2e os et son poids, fn = déformation */
    add:function(g,color,bone,o){o=o||{};var s=o.s==null?[1,1,1]:typeof o.s==='number'?[o.s,o.s,o.s]:o.s,p=o.p||[0,0,0],r=o.r||[0,0,0];
      if(o.fn){g=g.clone();var gp=g.attributes.position;for(var q=0;q<gp.count;q++){_v.fromBufferAttribute(gp,q);o.fn(_v);gp.setXYZ(q,_v.x,_v.y,_v.z)}g.computeVertexNormals()}
      _m.compose(new T.Vector3(p[0],p[1],p[2]),_q.setFromEuler(_e.set(r[0],r[1],r[2])),new T.Vector3(s[0],s[1],s[2]));_nm.getNormalMatrix(_m);
      var P=g.attributes.position,N=g.attributes.normal,base=this.P.length/3,b1=this.bi[bone],b2=o.b2?this.bi[o.b2]:0,flip=_m.determinant()<0,cf=typeof color==='function',c=cf?null:new T.Color(color);
      if(b1==null)throw new Error('os inconnu '+bone);
      for(var i=0;i<P.count;i++){_v.fromBufferAttribute(P,i).applyMatrix4(_m);_n.fromBufferAttribute(N,i).applyMatrix3(_nm).normalize();this.P.push(_v.x,_v.y,_v.z);this.N.push(_n.x,_n.y,_n.z);
        var cc=cf?new T.Color(color(_v)):c;this.C.push(cc.r,cc.g,cc.b);this.M.push(o.gl||0,o.ro==null?.62:o.ro,o.me||0,o.no?0:1);
        var w=o.b2?clamp(o.w(_v),0,1):0;this.SI.push(b1,b2,0,0);this.SW.push(1-w,w,0,0)}
      var ix=g.index;var n=ix?ix.count:P.count;for(i=0;i<n;i+=3){var a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,d=ix?ix.getX(i+2):i+2;if(flip)this.I.push(base+a,base+d,base+b);else this.I.push(base+a,base+b,base+d)}
      return this},
    sph:function(x,y,z,rx,ry,rz,c,b,o){o=Object.assign({p:[x,y,z],s:[rx,ry,rz]},o||{});var m=Math.max(rx,ry,rz),a=o.seg||(m>.3?20:m>.12?14:m>.05?10:6);return this.add(sphere(a,Math.round(a*.7)),c,b,o)},
    box:function(x,y,z,w,h,d,r,c,b,o){return this.add(rbox(w,h,d,r,1),c,b,Object.assign({p:[x,y,z]},o||{}))},
    tub:function(P,c,b,o){o=o||{};return this.add(tube(P,o.seg||8,o.sub||3,o.flat),c,b,o)},
    lof:function(R,c,b,o){o=o||{};return this.add(loft(R,o.seg||16),c,b,o)},
    build:function(H){var g=new T.BufferGeometry(),C=this.C,i;H=H||1.9;/* lumière d'ambiance : un peu plus sombre vers les pieds */
      for(i=0;i<this.P.length/3;i++){if(this.M[i*4]>.3)continue;var k=.72+.34*sm(-.05,1,this.P[i*3+1]/H);C[i*3]*=k;C[i*3+1]*=k;C[i*3+2]*=k}
      g.setAttribute('position',new T.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aM',new T.Float32BufferAttribute(this.M,4));
      g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.SI,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.SW,4));g.setIndex(this.I);g.computeBoundingSphere();g.boundingSphere.radius*=1.6;return g}
  };

  /* ---------- squelette d'un humanoïde ---------- */
  var SH=.31,HP=.15;
  var BIP=[['root',null,0,0,0],['hips','root',0,.6,0],['chest','hips',0,.8,0],['head','chest',0,1.2,0],['eyes','head',0,1.53,.3],['mouth','head',0,1.36,.36],['smile','head',0,1.38,.36],
    ['armR','chest',-SH,1.08,0],['foreR','armR',-SH-.07,.86,0],['handR','foreR',-SH-.1,.64,.02],['armL','chest',SH,1.08,0],['foreL','armL',SH+.07,.86,0],['handL','foreL',SH+.1,.64,.02],
    ['legR','hips',-HP,.56,0],['shinR','legR',-HP-.01,.32,0],['legL','hips',HP,.56,0],['shinL','legL',HP+.01,.32,0]];
  function face(M,o){o=o||{};var y=o.y==null?1.53:o.y,z=o.z||.375,dx=o.dx||.145,e=o.e||1,b=o.b||'head';
    [-1,1].forEach(function(s){
      M.sph(s*dx,y,z-.02,.092*e,.118*e,.05,0xffffff,'eyes',{ro:.25,no:1,r:[0,s*.32,0]});
      M.sph(s*dx*.94,y-.004,z+.016,.062*e,.086*e,.034,o.iris||0x3a2416,'eyes',{ro:.2,no:1,r:[0,s*.32,0]});
      M.sph(s*dx*.94,y-.006,z+.034,.036*e,.052*e,.022,0x120c0a,'eyes',{ro:.15,no:1});
      M.sph(s*dx*.94-.022,y+.034,z+.05,.02*e,.024*e,.012,0xffffff,'eyes',{gl:.9,no:1});
      if(o.lid)M.add(sphere(14,10),o.lid,b,{p:[s*dx,y+.004,z-.022],s:[.101*e,.127*e,.062],r:[0,s*.32,0],no:1,fn:function(v){v.y=Math.max(v.y,.5+(o.angry||0)*.18*(1-s*v.x))}});
      if(o.lash)M.tub([[s*(dx-.09),y+.09,z+.02,.012],[s*dx,y+.128,z+.03,.018],[s*(dx+.1),y+.085,z-.02,.016],[s*(dx+.135),y+.11,z-.05,.008]],0x2a1712,b,{no:1,seg:5});
      if(o.brow!=null){var a=o.angry||0;M.tub([[s*(dx-.085),y+.15-a*.07,z+.035,.017],[s*dx,y+.185,z+.035,.024],[s*(dx+.09),y+.16+a*.02,z-.015,.015]],o.brow,b,{no:1,seg:6})}
      if(o.blush)M.sph(s*(dx+.085),y-.13,z-.045,.055,.034,.02,o.blush,b,{no:1,r:[0,s*.5,0]})});
    if(o.nose!==0)M.sph(0,y-.075,z+.045,(o.ns||.045),(o.ns||.045)*.9,(o.ns||.045),o.nose||0xe9a27c,b,{no:1});
    if(o.mouth!==0){M.sph(0,y-.185,z+.005,.075,.055,.03,0x5a1512,'mouth',{no:1,ro:.5});M.sph(0,y-.21,z+.018,.045,.022,.022,0xe8606a,'mouth',{no:1});
      M.tub([[-.07,y-.17,z+.008,.011],[0,y-.197,z+.026,.014],[.07,y-.17,z+.008,.011]],0x5a2018,'smile',{no:1,seg:5})}}
  function shade(c,k){return new T.Color(c).multiplyScalar(k).getHex()}
  /* corps de base ; o : skin, top, pant, boot, glove, sleeve, w largeur, hw largeur de tête, robe */
  function human(o){var M=new Mdl(BIP.concat(o.bones||[])),W=o.w||1,sk=o.skin||0xf6c39a,hc=1.53;M.o=o;
    /* jambes et bottes */
    [['R',-1],['L',1]].forEach(function(q){var s=q[1],n=q[0];
      M.tub([[s*HP*W*.95,.62,0,.135*W],[s*HP*W,.34,.01,.112*W],[s*HP*W,.12,0,.1*W]],o.pant||0x4a3a34,'leg'+n,{b2:'shin'+n,w:function(v){return sm(.42,.24,v.y)},seg:9});
      M.add(sphere(12,9),o.boot||LEATH,'shin'+n,{p:[s*HP*W,.1,.055],s:[.125*W,.115,.195],fn:function(v){if(v.y<-.7)v.y=-.7}});
      M.add(sphere(12,9),0x2a1d18,'shin'+n,{p:[s*HP*W,.1,.055],s:[.134*W,.115,.206],fn:function(v){v.y=clamp(v.y,-.86,-.55)},ro:.9});
      M.tub([[s*HP*W-.115*W,.15,.09,.016],[s*HP*W,.2,.2,.02],[s*HP*W+.115*W,.15,.09,.016]],0x2a1d18,'shin'+n,{no:1,seg:5});M.box(s*HP*W,.196,.216,.062,.055,.025,.012,GOLD,'shin'+n,{no:1,me:.5,ro:.3});
      M.lof([[.13,.105*W,.11*W],[.15,.128*W,.132*W],[.24,.128*W,.13*W],[.26,.108*W,.11*W]].map(function(r){return [r[0],r[1],r[2],s*HP*W,0]}),o.cuff||o.boot||LEATH,'shin'+n,{seg:10});
      /* bras, manche, gant */
      var sx=s*(SH+(W-1)*.22);
      M.tub([[sx*.93,1.08,0,.12*Math.sqrt(W)],[s*(Math.abs(sx)+.07),.86,0,.1*Math.sqrt(W)],[s*(Math.abs(sx)+.1),.69,.02,.085*Math.sqrt(W)]],function(v){return v.y>(o.slv==null?.84:o.slv)?(o.sleeve||o.top):(o.fore||sk)},'arm'+n,{b2:'fore'+n,w:function(v){return sm(.93,.79,v.y)},seg:9});
      var hx=s*(Math.abs(sx)+.1),gc=o.glove||sk;M.sph(hx,.63,.025,.1*Math.sqrt(W),.105*Math.sqrt(W),.1*Math.sqrt(W),gc,'hand'+n);M.sph(hx-s*.05,.64,.1,.038,.05,.045,gc,'hand'+n,{no:1});
      for(var f=0;f<3;f++)M.sph(hx+s*.012,.578+f*.046,.106-Math.abs(f-1)*.012,.058*Math.sqrt(W),.027,.034,gc,'hand'+n,{no:1,seg:7});
      if(o.glove)M.lof([[.685,.08*W],[.69,.115*W],[.75,.12*W],[.755,.09*W]].map(function(r){return [r[0],r[1],r[1],hx-s*.01,.02]}),o.gcuff||o.glove,'fore'+n,{seg:10})});
    /* torse */
    var tw=function(v){return sm(.62,.92,v.y)};
    if(o.robe){var rl=o.robe;M.lof([[rl,.1,.1],[rl+.01,.4*W,.36*W],[rl+.06,.41*W,.37*W],[.5,.31*W,.28*W],[.74,.245*W,.215*W],[.92,.27*W,.225*W],[1.08,.25*W,.2*W],[1.17,.15*W,.14*W],[1.21,.1,.1]],o.top,'hips',{b2:'chest',w:tw,seg:18})}
    else{var by=o.belly||0;M.lof([[.47,.12*W,.11*W],[.5,.235*W,.2*W],[.62,(.265+by*.08)*W,(.225+by*.14)*W],[.8,(.275+by*.05)*W,(.225+by*.1)*W],[.98,.29*W,.225*W],[1.1,.25*W,.19*W],[1.18,.14*W,.13*W],[1.22,.1,.1]],o.top,'hips',{b2:'chest',w:tw,seg:18});
      if(o.skirt)M.lof([[.36,.1,.1],[.37,.31*W,.27*W],[.42,.325*W,.285*W],[.58,.29*W,.25*W],[.66,.2,.18]],o.skirt,'hips',{seg:16})}
    if(o.belt!=null){M.lof([[.59,.2,.18],[.595,.292*W+(o.belly||0)*.07,.25*W+(o.belly||0)*.12],[.675,.292*W+(o.belly||0)*.07,.25*W+(o.belly||0)*.12],[.68,.2,.18]],o.belt,'hips',{seg:18});M.box(0,.635,.25*W+(o.belly||0)*.125,.12,.1,.05,.02,GOLD,'hips',{ro:.35,me:.5})}
    /* tête */
    if(o.head!==0){var hw=o.hw||1;M.add(sphere(22,16),sk,'head',{p:[0,hc,0],s:[.415*hw,.4,.39],fn:function(v){if(v.y<0){var k=1-.2*v.y*v.y;v.x*=k;v.z*=1-.08*v.y*v.y}}});
      [-1,1].forEach(function(s){M.sph(s*.41*hw,hc-.03,0,.06,.09,.07,sk,'head');M.sph(s*.445*hw,hc-.03,.015,.03,.055,.04,shade(sk,.78),'head',{no:1})});
      face(M,Object.assign({nose:o.nosec,lid:shade(sk,.86)},o.face||{}))}
    /* col, ourlets et sacoche */
    if(o.trim!=null){M.lof([[1.1,.2*W,.16*W],[1.105,.215*W,.185*W],[1.165,.185*W,.17*W],[1.17,.14*W,.13*W]],o.trim,'chest',{seg:16});if(!o.robe)M.box(0,.52,.235*W+(o.belly||0)*.1,.05,.1,.02,.01,o.trim,'hips',{no:1})}
    if(o.pouch){M.box(-.2*W,.56,.2*W+(o.belly||0)*.09,.15,.15,.09,.035,0x8a5a34,'hips',{r:[0,-.45,0]});M.box(-.205*W,.6,.245*W+(o.belly||0)*.09,.155,.06,.05,.02,0x6b4022,'hips',{no:1,r:[0,-.45,0]});M.sph(-.21*W,.575,.275*W+(o.belly||0)*.09,.018,.018,.014,GOLD,'hips',{no:1,me:.5,ro:.3})}
    return M}
  function pauseLogo(M,x,y,z,k,c,b,o){[-1,1].forEach(function(s){M.box(x+s*.055*k,y,z,.06*k,.2*k,.035,.012,c,b,Object.assign({no:1},o||{}))})}
  function pair(f){f(-1,'R');f(1,'L')}

  /* ==================== LES PERSONNAGES ==================== */
  var MK={},POSE={},CFG={};

  /* Pixels : petits cubes farceurs, la mascotte de Pixel Pause */
  MK.pix=function(t){var P=TP[t],M=new Mdl(BIP.concat([['tuft','head',0,1.72,0]]));
    pair(function(s,n){M.tub([[s*.17,.5,0,.095],[s*.18,.3,0,.09],[s*.18,.1,0,.085]],P.d,'leg'+n,{b2:'shin'+n,w:function(v){return sm(.4,.24,v.y)}});M.box(s*.18,.075,.06,.2,.15,.3,.05,0x2a2430,'shin'+n);
      M.tub([[s*.46,1.0,0,.08],[s*.54,.84,.02,.075],[s*.54,.68,.05,.07]],P.d,'arm'+n,{b2:'fore'+n,w:function(v){return sm(.92,.78,v.y)}});M.box(s*.54,.62,.06,.19,.19,.19,.05,0xfff1d6,'hand'+n)});
    M.box(0,1.05,0,1.02,1.0,.86,.17,P.m,'head',{ro:.5});M.box(0,1.12,.4,.8,.62,.1,.05,0xffe9c9,'head',{no:1});
    M.box(0,.6,.02,1.06,.14,.9,.05,P.d,'head');M.box(0,.6,.46,.2,.18,.06,.03,GOLD,'head',{me:.4,ro:.35});
    [[-.2,1.62,-.05,.24],[.06,1.66,.05,.28],[.28,1.6,-.12,.2],[.08,1.86,.02,.17]].forEach(function(b,i){M.box(b[0],b[1],b[2],b[3],b[3],b[3],.035,i%2?P.l:P.d,'tuft')});
    pair(function(s){M.box(s*.21,1.14,.455,.24,.3,.05,.03,0xffffff,'eyes',{no:1,ro:.3});M.box(s*.17,1.12,.482,.14,.2,.04,.02,0x17110f,'eyes',{no:1,ro:.2});M.box(s*.17-.035,1.17,.505,.05,.06,.02,.01,0xffffff,'eyes',{no:1,gl:.9})});
    M.box(0,.9,.45,.22,.13,.05,.02,0x5a1512,'mouth',{no:1});M.box(0,.93,.455,.2,.035,.04,.012,0x5a2018,'smile',{no:1});
    /* joues roses, rivets, baudrier et sac à dos */
    pair(function(s){M.box(s*.33,.98,.452,.12,.07,.03,.015,0xf29a86,'eyes',{no:1});[.62,1.44].forEach(function(y){M.sph(s*.45,y===.62?.6:1.46,.4,.035,.035,.035,GOLD,'head',{no:1,me:.5,ro:.3,seg:6})});M.box(s*.52,1.1,0,.05,.4,.4,.03,P.d,'head');M.box(s*.55,1.1,0,.03,.22,.22,.015,P.l,'head',{no:1})});
    M.box(0,1.0,-.5,.56,.5,.2,.07,0x8a5630,'head');M.box(0,1.14,-.6,.6,.14,.06,.03,0x6b4022,'head',{no:1});M.box(0,1.02,-.61,.1,.12,.04,.015,GOLD,'head',{no:1,me:.5,ro:.3});
    /* petite massue en pixels */
    M.tub([[-.54,.62,-.02,.04],[-.54,.62,.35,.045]],DWOOD,'handR');M.box(-.54,.62,.5,.26,.26,.3,.05,GOLD,'handR',{ro:.35,me:.3});M.box(-.54,.8,.5,.1,.1,.12,.02,0xfff0b0,'handR',{gl:.4});
    return M.build(1.8)};
  CFG.pix={k:.78,atk:'slash',st:1.25,bounce:1.6,eyeY:1.14};

  /* Costaud : bonhomme barbu, bouclier rond et grosse masse */
  MK.cos=function(t){var P=TP[t],M=human({w:1.45,skin:0xf0b48c,top:P.m,sleeve:P.m,fore:0xf0b48c,pant:0x4b3b36,boot:0x5a3620,glove:LEATH,belt:LEATH,belly:.9,hw:1,pouch:1,bones:[['beard','head',0,1.36,.25]],face:{brow:0x8a3d14,angry:.9,nose:0xe08c68,ns:.075,iris:0x2e5c3a}});
    /* barbe rousse tressée et calvitie avec chignon */
    var B=0xc85a1c,B2=0xe87a30;M.add(sphere(18,12),B,'head',{p:[0,1.38,.06],s:[.42,.3,.38],fn:function(v){if(v.y>.35){v.y=.35;v.z=Math.min(v.z,.55)}if(v.z>.3&&v.y>-.1)v.y=Math.min(v.y,.1-v.z*.1)}});
    M.tub([[-.14,1.26,.36,.1],[-.16,1.08,.42,.085],[-.15,.92,.42,.05]],B2,'beard');M.tub([[.14,1.26,.36,.1],[.16,1.08,.42,.085],[.15,.92,.42,.05]],B2,'beard');M.tub([[0,1.24,.4,.12],[0,1.06,.47,.1],[0,.9,.46,.05]],B,'beard');
    [[-.155,.95],[0,.94],[.155,.95]].forEach(function(b){M.sph(b[0],b[1],.45,.06,.03,.06,GOLD,'beard',{me:.5,ro:.35})});
    pair(function(s){M.tub([[0,1.42,.42,.05],[s*.13,1.42,.42,.07],[s*.26,1.47,.33,.03]],B2,'head',{no:1})});
    M.sph(0,1.95,-.08,.12,.12,.12,B,'head');M.lof([[1.86,.1,.1,0,-.06],[1.87,.14,.14,0,-.06],[1.91,.14,.14,0,-.06],[1.92,.1,.1,0,-.06]],GOLD,'head',{me:.5,ro:.35,seg:12});
    /* épaulières et gilet de cuir */
    pair(function(s,n){M.add(sphere(14,10),STEEL,'arm'+n,{p:[s*.46,1.14,0],s:[.2,.16,.2],ro:.35,me:.55,fn:function(v){if(v.y<-.25)v.y=-.25}});M.sph(s*.5,1.29,0,.05,.05,.05,GOLD,'arm'+n,{me:.5,ro:.3})});
    M.lof([[.7,.3,.3],[.71,.44,.375],[1.02,.44,.35],[1.03,.3,.25]],0x6e4426,'chest',{seg:18});M.box(0,.87,.39,.2,.22,.04,.03,GOLD,'chest',{me:.4,ro:.35});pauseLogo(M,0,.87,.42,.62,0x6e4426,'chest');
    /* masse */
    M.tub([[-.51,.63,-.12,.045],[-.51,.63,.62,.05]],DWOOD,'handR');M.lof([[-.24,.05],[-.22,.16],[0,.21],[.22,.16],[.24,.05]],STEEL,'handR',{p:[-.51,.63,.72],r:[PI/2,0,0],ro:.35,me:.6,seg:8});
    for(var i=0;i<6;i++){var a=i/6*PI*2;M.add(tube([[0,0,0,.055],[0,.13,0,.008]],6,1),0xe9eef4,'handR',{p:[-.51+Math.cos(a)*.17,.63+Math.sin(a)*.17,.72],r:[0,0,a-PI/2],ro:.3,me:.6})}
    /* bouclier */
    M.add(loft([[-.04,.3],[-.035,.43],[.02,.45],[.05,.43],[.07,.36],[.1,.05]],24),function(v){return P.m},'foreL',{p:[.62,.76,.12],r:[PI/2,0,-PI/2+.1]});
    M.add(torus(.43,.045,8,26),STEEL,'foreL',{p:[.65,.76,.12],r:[0,PI/2,.1],ro:.35,me:.6});M.add(sphere(12,8),GOLD,'foreL',{p:[.735,.77,.12],s:[.05,.13,.13],me:.45,ro:.35});
    /* bracelets cloutés, coutures du gilet et cicatrice */
    pair(function(s,n){for(var i=0;i<5;i++){var a=i/5*PI*2;M.sph(s*.5+Math.cos(a)*.135,.74,.02+Math.sin(a)*.135,.022,.022,.022,GOLD,'fore'+n,{no:1,me:.5,ro:.3,seg:6})}for(i=0;i<4;i++)M.tub([[s*.17,.76+i*.075,.395,.009],[s*.22,.775+i*.075,.375,.009]],0xf0d9a8,'chest',{no:1,seg:4,sub:1})});
    M.tub([[.2,1.82,.245,.008],[.24,1.72,.3,.013],[.26,1.63,.32,.008]],0xc9805e,'head',{no:1,seg:5});
    return M.build(1.9)};
  CFG.cos={k:1.12,atk:'slash',st:.95,heavy:1,shield:1};

  /* Tireuse : capuche, longue tresse, arc courbe */
  function bow(M,c,b,x){M.tub([[x,1.34,.0,.018],[x,1.18,.14,.034],[x,.86,.24,.038],[x,.63,.17,.05],[x,.4,.24,.038],[x,.08,.14,.034],[x,-.08,0,.018]],c,b,{seg:7});M.tub([[x,1.33,0,.008],[x,.63,-.0,.008],[x,-.07,0,.008]],0xf6f0e0,'string',{no:1,seg:4,sub:2,b2:b,w:function(v){return sm(0,.6,Math.abs(v.y-.63))}});pair(function(s){M.sph(x,.63+s*.71,.01,.03,.03,.03,GOLD,b,{me:.4,ro:.35})})}
  MK.tir=function(t){var P=TP[t],M=human({w:.92,skin:0xf7c8a2,top:0x3f8f58,sleeve:0xf4ead6,slv:.8,pant:0x5b4334,boot:0x7a4a28,cuff:0xa9713f,glove:0x8a5630,skirt:0x347a49,belt:0x7a4a28,pouch:1,bones:[['string','handL',.41,.63,0],['arrow','handL',.41,.63,0],['braid','head',.24,1.35,-.1],['braid2','braid',.34,1.06,.0],['hood','head',0,1.6,-.2],['scarf','chest',0,1.15,-.2]],face:{brow:0xa4501c,lash:1,blush:0xf39a86,iris:0x2f8a5a}});
    var H=0xd9702a;
    M.add(sphere(20,14),H,'head',{p:[0,1.6,.0],s:[.43,.38,.41],fn:function(v){if(v.z>.5&&v.y<.55){v.z=.5}if(v.y<-.4)v.y=-.4}});
    M.tub([[-.3,1.82,.24,.08],[-.05,1.84,.36,.09],[.2,1.76,.36,.08],[.36,1.6,.24,.05]],0xe88a3c,'head',{seg:8});M.tub([[-.24,1.84,.24,.07],[-.36,1.7,.24,.07],[-.4,1.5,.18,.03]],H,'head');
    /* tresse */
    [[.27,1.33,.05,.1],[.31,1.22,.1,.1],[.34,1.1,.13,.09],[.35,.98,.14,.08],[.35,.88,.14,.065]].forEach(function(b,i){M.sph(b[0],b[1],b[2],b[3],b[3]*.85,b[3],i%2?0xe88a3c:H,i<2?'braid':'braid2')});M.sph(.35,.81,.14,.06,.035,.06,P.m,'braid2');M.tub([[.35,.8,.14,.04],[.36,.7,.15,.008]],H,'braid2');
    /* capuche ouverte aux couleurs du camp */
    M.add(sphere(20,14),P.m,'head',{p:[0,1.62,-.04],s:[.5,.48,.47],fn:function(v){if(v.z>.25){var k=(v.z-.25);v.z=.25+k*.12;}if(v.y<-.62)v.y=-.62;if(v.z<0&&v.y>.2){v.y+=.25*-v.z*(v.y-.2);v.z-=.12}}});
    M.add(torus(.44,.05,8,24),P.l,'head',{p:[0,1.62,.1],s:[1,.98,1]});
    M.lof([[1.04,.2,.2],[1.05,.3,.27],[1.12,.31,.28],[1.2,.22,.21],[1.22,.1,.1]],P.m,'chest',{seg:16});M.sph(0,1.12,.27,.06,.06,.04,GOLD,'chest',{me:.45,ro:.3});
    /* cape courte */
    M.add(rbox(.52,.6,.05,.025,2),P.d,'scarf',{p:[0,.86,-.27],r:[.12,0,0],fn:function(v){v.z-=.25*v.x*v.x;v.x*=1+(.3-v.y)*.35}});
    /* carquois */
    M.lof([[-.24,.06],[-.23,.085],[.22,.1],[.24,.08]],0x7a4a28,'chest',{p:[-.12,.98,-.32],r:[0,0,.5],seg:10});[[-.29,1.27],[-.24,1.31],[-.2,1.25]].forEach(function(a){M.box(a[0],a[1],-.32,.03,.16,.07,.01,0xffffff,'chest',{r:[0,0,.5]})});
    bow(M,0x8a4f22,'handL',.41);
    M.tub([[.41,.63,-.06,.014],[.41,.63,.52,.014]],0xd8b070,'arrow',{no:1,seg:5,sub:1});M.add(tube([[0,0,0,.045],[0,.14,0,.004]],5,1),STEEL,'arrow',{p:[.41,.63,.5],r:[PI/2,0,0],me:.4,ro:.35});
    /* broderies du corsage, laçage et taches de rousseur */
    for(var q=0;q<4;q++)pair(function(s){M.tub([[s*.055,.76+q*.07,.262-q*.004,.009],[-s*.055,.8+q*.07,.262-q*.004,.009]],0xf4e2b0,'chest',{no:1,seg:4,sub:1})});M.lof([[.365,.29,.25],[.37,.292,.255],[.4,.302,.265],[.405,.29,.25]],0xe8c76a,'hips',{seg:16,no:1});
    pair(function(s){[[.17,1.43],[.21,1.455],[.235,1.42]].forEach(function(d){M.sph(s*d[0],d[1],.352-d[0]*.2,.011,.011,.008,0xc97a4c,'head',{no:1,seg:6})})});
    return M.build(2)};
  CFG.tir={k:.98,atk:'bow',st:1.1};

  /* Mage : grand chapeau étoilé, barbe blanche, bâton à orbe */
  function star(r1,r2,d,n){var p=[];n=n||5;for(var i=0;i<n*2;i++){var a=i/(n*2)*PI*2+PI/2,r=i%2?r2:r1;p.push([Math.cos(a)*r,Math.sin(a)*r])}return extr(p,d,.012)}
  function staff(M,x,c){M.tub([[x,-.02,.02,.03],[x+.01,.4,.03,.034],[x,.9,.02,.036],[x-.02,1.4,.02,.036]],c,'handR',{seg:7})}
  MK.mag=function(t){var P=TP[t],M=human({w:.98,skin:0xf0bf98,top:0x5a35b8,sleeve:0x5a35b8,slv:0,pant:0x33206a,boot:0x33206a,robe:.13,belt:P.m,bones:[['hat','head',0,1.76,0],['hat2','hat',0,2.1,-.02],['hat3','hat2',.05,2.36,-.1],['beard','head',0,1.34,.28],['orb','handR',-.43,1.62,.02]],face:{y:1.52,brow:0xffffff,nose:0xe39a78,ns:.06,iris:0x5a35b8}});
    M.lof([[.13,.1,.1],[.135,.425,.385],[.22,.42,.38],[.225,.1,.1]],P.m,'hips',{seg:18});
    pair(function(s,n){M.lof([[.7,.08],[.71,.17,.16],[.76,.165,.155],[.9,.12,.12],[.92,.08]].map(function(r){return [r[0],r[1],r[2]||r[1],s*(SH+.09),.02]}),0x7a50dc,'fore'+n,{seg:12});M.lof([[.695,.09],[.697,.178,.168],[.735,.178,.168],[.74,.09]].map(function(r){return [r[0],r[1],r[2]||r[1],s*(SH+.09),.02]}),GOLD,'fore'+n,{seg:12,me:.4,ro:.35})});
    /* barbe */
    M.add(sphere(16,12),0xf4f1ea,'head',{p:[0,1.36,.1],s:[.36,.24,.32],fn:function(v){if(v.y>.3)v.y=.3;if(v.z>.4&&v.y>-.05)v.y=Math.min(v.y,.05)}});M.tub([[0,1.26,.36,.17],[0,1.06,.43,.14],[.02,.86,.42,.09],[.05,.72,.38,.02]],0xffffff,'beard',{seg:9});pair(function(s){M.tub([[0,1.41,.42,.045],[s*.13,1.4,.42,.055],[s*.25,1.33,.36,.02]],0xffffff,'head',{no:1})});
    /* chapeau */
    M.lof([[1.7,.3,.3],[1.705,.62,.6],[1.735,.64,.62],[1.77,.6,.58],[1.79,.36,.35]],0x5a35b8,'hat',{seg:24,fn:function(v){v.y+=.12*Math.abs(v.x)*Math.abs(v.x)-.05*v.z}});
    M.lof([[1.74,.36,.35],[1.86,.35,.34],[2.02,.27,.26,0,-.01],[2.18,.19,.18,.02,-.04],[2.34,.12,.12,.06,-.1],[2.46,.07,.07,.13,-.16],[2.52,.02,.02,.18,-.18]],0x5a35b8,'hat',{seg:16,b2:'hat2',w:function(v){return sm(1.95,2.25,v.y)}});
    M.lof([[1.76,.2,.2],[1.765,.372,.362],[1.86,.362,.352],[1.865,.2,.2]],P.m,'hat',{seg:18});M.add(star(.12,.055,.03),GOLD,'hat',{p:[0,1.83,.36],r:[-.12,0,0],gl:.35,me:.3,ro:.35});
    [[-.2,2.0,.2,.05],[.17,2.08,.19,.04],[.0,2.2,.16,.035]].forEach(function(s){M.add(star(s[3],s[3]*.45,.02),0xffe48a,'hat2',{p:[s[0],s[1],s[2]],r:[-.3,s[0]*2,0],gl:.5,no:1})});M.sph(.19,2.52,-.18,.06,.06,.06,GOLD,'hat3',{gl:.3});
    /* bâton */
    staff(M,-.42,0x7a4c26);M.tub([[-.44,1.38,.02,.04],[-.58,1.5,.02,.035],[-.6,1.68,.02,.028],[-.5,1.8,.02,.012]],0x7a4c26,'handR');M.tub([[-.44,1.38,.02,.04],[-.3,1.48,.02,.035],[-.26,1.64,.02,.028],[-.32,1.74,.02,.012]],0x7a4c26,'handR');
    M.sph(-.43,1.62,.02,.13,.13,.13,0xffc94a,'orb',{gl:1.1,ro:.2});M.sph(-.47,1.67,.1,.04,.04,.03,0xffffff,'orb',{gl:1,no:1});
    /* étoiles sur la robe, livre à la ceinture */
    [[-.19,.34,.36],[.2,.42,.33],[.06,.27,.385],[-.29,.5,.2],[.3,.28,.28]].forEach(function(d,i){M.add(star(.05-i%2*.012,.022,.012),0xffe48a,'hips',{p:d,r:[-.16,Math.atan2(d[0],d[2]),i],gl:.45,no:1})});
    M.box(.24,.56,.19,.16,.2,.08,.02,0x8a2f3a,'hips',{r:[0,.8,-.1]});M.box(.25,.56,.2,.13,.17,.085,.01,0xfff3d8,'hips',{r:[0,.8,-.1],no:1});M.add(star(.04,.018,.015),GOLD,'hips',{p:[.275,.56,.235],r:[0,.8,0],no:1,me:.4,ro:.3});
    return M.build(2.3)};
  CFG.mag={k:1,atk:'cast',st:.9,robe:1,staff:1};

  /* Bélier : vrai bélier de guerre en armure */
  var QUAD=[['root',null,0,0,0],['hips','root',0,.72,0],['chest','hips',0,.78,.25],['neck','chest',0,.95,.55],['head','neck',0,1.12,.78],['eyes','head',0,1.18,.95],['mouth','head',0,.92,1.1],['smile','head',0,.92,1.1],['tail','hips',0,.9,-.62],['flag','hips',0,1.3,-.2],
    ['fR','chest',-.24,.62,.36],['f2R','fR',-.24,.34,.36],['fL','chest',.24,.62,.36],['f2L','fL',.24,.34,.36],['bR','hips',-.24,.62,-.36],['b2R','bR',-.24,.34,-.38],['bL','hips',.24,.62,-.36],['b2L','bL',.24,.34,-.38]];
  MK.bel=function(t){var P=TP[t],M=new Mdl(QUAD),WO=0xf7efdf,FA=0x5a4438,i;
    [['f',.36],['b',-.36]].forEach(function(q){pair(function(s,n){var a=q[0]+n,b=q[0]+'2'+n;M.tub([[s*.24,.68,q[1],.13],[s*.25,.36,q[1]+(q[0]==='b'?-.03:0),.085],[s*.25,.12,q[1],.075]],FA,a,{b2:b,w:function(v){return sm(.44,.26,v.y)}});M.lof([[0,.1,.12],[.02,.115,.14],[.13,.095,.11],[.15,.06,.07]].map(function(r){return [r[0],r[1],r[2],s*.25,q[1]+.02]}),0x2a211e,b,{seg:10});M.lof([[.2,.08],[.21,.11],[.28,.11],[.29,.08]].map(function(r){return [r[0],r[1],r[1],s*.25,q[1]]}),GOLD,b,{seg:10,me:.45,ro:.35})})});
    /* laine : corps + boucles */
    M.sph(0,.88,-.02,.46,.42,.66,WO,'hips',{b2:'chest',w:function(v){return sm(-.1,.3,v.z)}});
    var R=[[0,1.22,.35],[-.25,1.2,.25],[.25,1.2,.25],[-.38,1.0,.4],[.38,1.0,.4],[-.42,.95,.05],[.42,.95,.05],[-.38,1.0,-.35],[.38,1.0,-.35],[-.22,1.2,-.42],[.22,1.2,-.42],[0,1.12,-.6],[-.3,.75,.5],[.3,.75,.5],[-.34,.72,-.45],[.34,.72,-.45],[-.2,.85,-.62],[.2,.85,-.62]];
    R.forEach(function(r,j){var q=.2+(j%3)*.02;M.sph(r[0],r[1],r[2],q,q*.92,q,j%2?0xfffaf0:0xefe4cf,r[2]>.1?'chest':'hips',{seg:9})});
    /* caparaçon du camp */
    M.add(rbox(1.06,.62,.52,.2,2),P.m,'hips',{p:[0,1.02,-.08],fn:function(v){v.x*=1-.18*sm(-.1,.4,v.y)}});M.add(rbox(1.09,.1,.56,.05,1),GOLD,'hips',{p:[0,.76,-.08],me:.4,ro:.35});pair(function(s){pauseLogo(M,0,0,0,1,0xfff3d8,'hips',{p:[s*.535,1.0,-.08+0],r:[0,PI/2,0]})});
    pair(function(s){[-1,1].forEach(function(k){M.box(s*.525,.98,-.08+k*.06,.04,.2,.065,.012,0xfff3d8,'hips',{no:1})})});
    M.tub([[0,1.3,-.2,.03],[0,2.05,-.22,.028]],DWOOD,'flag');M.add(extr([[0,0],[-.62,-.16],[0,-.38]],.03,.01),P.m,'flag',{p:[0,2.05,-.22],r:[0,PI/2+PI,0]});M.sph(0,2.08,-.22,.05,.05,.05,GOLD,'flag',{me:.5,ro:.3});
    /* cou, tête, masque d'acier */
    M.sph(0,1.05,.56,.3,.32,.28,WO,'neck');M.tub([[0,1.18,.72,.24],[0,1.1,.95,.2],[0,.96,1.14,.14]],FA,'head',{seg:12});
    M.add(rbox(.42,.5,.14,.07,2),STEEL,'head',{p:[0,1.24,1.0],r:[-.72,0,0],me:.6,ro:.32,fn:function(v){v.z-=v.x*v.x*1.2;v.x*=1-.35*sm(.25,-.25,v.y)}});M.sph(0,1.33,1.05,.075,.075,.05,P.m,'head',{ro:.2,gl:.2});
    M.sph(0,1.42,.72,.24,.17,.24,WO,'head');pair(function(s){M.sph(s*.17,1.17,1.0,.07,.08,.05,0xffffff,'eyes',{no:1});M.sph(s*.175,1.165,1.035,.038,.055,.03,0x1a100c,'eyes',{no:1});M.tub([[s*.08,1.24,1.1,.022],[s*.24,1.3,.99,.03]],0x2a211e,'head',{no:1,sub:1});
      M.tub([[s*.2,1.36,.7,.13],[s*.42,1.46,.62,.13],[s*.56,1.3,.55,.12],[s*.55,1.06,.6,.105],[s*.48,.96,.78,.085],[s*.5,1.04,.93,.06],[s*.56,1.16,.94,.025]],function(v){return Math.sin(v.y*34+v.z*20)>0?0xe9c98c:0xc99a55},'head',{seg:10,sub:5,ro:.45});
      M.tub([[s*.28,1.22,.72,.05],[s*.44,1.2,.7,.055],[s*.52,1.16,.68,.02]],FA,'head',{seg:6});M.sph(s*.05,.97,1.27,.024,.02,.02,0x1a100c,'head',{no:1})});
    M.sph(0,.9,1.13,.07,.04,.05,0x5a1512,'mouth',{no:1});M.sph(0,.93,-.66,.13,.12,.12,WO,'tail');
    return M.build(1.6)};
  CFG.bel={k:.98,rig:'quad',atk:'butt',st:1.5};

  /* Colosse : golem de pierre moussue, veines de lumière */
  function rock(M,x,y,z,a,b,c,co,bo,sd,o){var s=sd;M.add(rbox(a,b,c,Math.min(a,b,c)*.28,1),co,bo,Object.assign({p:[x,y,z],ro:.9,fn:function(v){var h=Math.sin(v.x*7.1+s*3.3)*Math.cos(v.y*6.3+s)*Math.sin(v.z*7.7+s*1.7);v.multiplyScalar(1+h*.07)}},o||{}))}
  MK.col=function(t){var P=TP[t],G=0x9d978c,G2=0x7f796f,G3=0xb9b3a6,MO=0x6f9a3c,M=new Mdl([['root',null,0,0,0],['hips','root',0,.7,0],['chest','hips',0,.95,0],['head','chest',0,1.62,.18],['eyes','head',0,1.72,.45],['mouth','head',0,1.55,.45],['smile','head',0,1.55,.45],['armR','chest',-.68,1.45,0],['foreR','armR',-.86,1.02,.02],['handR','foreR',-.9,.62,.06],['armL','chest',.68,1.45,0],['foreL','armL',.86,1.02,.02],['handL','foreL',.9,.62,.06],['legR','hips',-.28,.62,0],['shinR','legR',-.3,.34,0],['legL','hips',.28,.62,0],['shinL','legL',.3,.34,0]]);
    pair(function(s,n){rock(M,s*.29,.5,0,.36,.38,.38,G2,'leg'+n,1+s);rock(M,s*.3,.17,.04,.46,.34,.54,G,'shin'+n,2+s);
      rock(M,s*.74,1.42,0,.52,.5,.52,G3,'arm'+n,3+s);rock(M,s*.86,1.02,.02,.36,.4,.38,G2,'arm'+n,4+s);rock(M,s*.9,.66,.06,.54,.56,.56,G,'fore'+n,5+s);
      M.add(rbox(.58,.14,.6,.05,1),P.m,'fore'+n,{p:[s*.9,.9,.05]});for(var k=0;k<3;k++)rock(M,s*.9+(k-1)*.17,.42,.26,.16,.2,.2,G2,'hand'+n,6+k);M.sph(s*.76,1.7,-.02,.24,.09,.22,MO,'arm'+n,{ro:.95})});
    rock(M,0,.72,0,.72,.42,.56,G2,'hips',9);rock(M,0,1.25,0,1.16,.86,.8,G,'chest',10);rock(M,-.26,1.42,.3,.46,.4,.3,G3,'chest',11);rock(M,.28,1.4,.3,.44,.42,.3,G3,'chest',12);
    M.add(rbox(1.2,.15,.86,.05,1),P.m,'chest',{p:[0,.95,0]});M.add(rbox(.34,.3,.1,.05,1),GOLD,'chest',{p:[0,.95,.44],me:.5,ro:.35});pauseLogo(M,0,.95,.5,.85,INKC,'chest');
    /* runes et fissures lumineuses */
    M.add(extr([[-.13,.02],[0,.17],[.13,.02],[.05,.02],[.05,-.16],[-.05,-.16],[-.05,.02]],.02,.008),P.l,'chest',{p:[0,1.38,.47],gl:1.2,no:1});pair(function(s,n){M.tub([[s*.6,1.55,.24,.012],[s*.7,1.42,.27,.024],[s*.66,1.3,.27,.01]],P.l,'arm'+n,{gl:1.2,no:1,seg:5});M.tub([[s*.84,.78,.35,.01],[s*.92,.66,.36,.024],[s*.86,.54,.35,.01]],P.l,'fore'+n,{gl:1.2,no:1,seg:5})});
    /* tête enfoncée dans les épaules */
    rock(M,0,1.78,.16,.62,.5,.54,G3,'head',14);rock(M,0,1.92,.32,.6,.13,.3,G2,'head',15);rock(M,0,1.58,.34,.44,.14,.24,G,'mouth',16);
    pair(function(s){M.box(s*.14,1.79,.43,.15,.1,.06,.03,0xffe27a,'eyes',{gl:1.4,no:1})});M.sph(-.1,2.06,.05,.3,.09,.24,MO,'head',{ro:.95});M.sph(.17,2.05,-.02,.18,.1,.18,0x86b34a,'head',{ro:.95});M.sph(.0,1.7,-.36,.42,.12,.2,MO,'chest',{ro:.95});
    M.tub([[.12,2.1,.05,.018],[.14,2.22,.05,.012]],0x4f7a2a,'head',{seg:5});[0,1,2,3,4].forEach(function(i){var a=i/5*PI*2;M.sph(.14+Math.cos(a)*.055,2.24,.05+Math.sin(a)*.055,.04,.02,.04,0xffffff,'head',{no:1})});M.sph(.14,2.25,.05,.032,.028,.032,GOLD,'head',{no:1});
    return M.build(2)};
  CFG.col={k:1.42,atk:'pound',st:.72,heavy:2};

  /* Lancier : heaume à plumet, lance longue, écu */
  MK.lan=function(t){var P=TP[t],M=human({w:1.02,skin:0xe8aa80,top:P.m,sleeve:DSTEEL,slv:0,pant:0x4c5564,boot:0x8d98a8,glove:0x8d98a8,skirt:P.d,belt:0x5a3a22,bones:[['plume','head',0,1.95,-.05],['plume2','plume',0,2.1,-.3]],face:{brow:0x3a2416,angry:.4,mouth:1}});
    /* plastron */
    M.lof([[.7,.2,.18],[.71,.3,.25],[.9,.33,.29],[1.06,.31,.25],[1.14,.2,.17]],STEEL,'chest',{me:.6,ro:.3,seg:18});M.box(0,.92,.285,.05,.36,.04,.015,GOLD,'chest',{me:.5,ro:.3});pair(function(s,n){M.add(sphere(12,9),STEEL,'arm'+n,{p:[s*.36,1.12,0],s:[.16,.14,.17],me:.6,ro:.3,fn:function(v){if(v.y<-.3)v.y=-.3}})});
    /* heaume ouvert */
    M.add(sphere(22,16),STEEL,'head',{p:[0,1.6,-.02],s:[.47,.45,.45],me:.6,ro:.28,fn:function(v){if(v.z>.35&&v.y<.32){v.z=.35+(v.z-.35)*.1}if(v.y<-.75)v.y=-.75}});M.tub([[-.4,1.78,.2,.045],[0,1.84,.42,.05],[.4,1.78,.2,.045]],GOLD,'head',{me:.5,ro:.3});pair(function(s){M.add(rbox(.1,.34,.2,.04,1),STEEL,'head',{p:[s*.41,1.42,.16],r:[0,s*.2,s*.08],me:.6,ro:.3})});M.box(0,1.67,.43,.06,.24,.05,.02,GOLD,'head',{me:.5,ro:.3});
    M.lof([[2.0,.05],[2.01,.08],[2.08,.07],[2.1,.04]],GOLD,'plume',{me:.5,ro:.3,seg:10});M.tub([[0,2.06,.02,.05],[0,2.28,-.1,.13],[0,2.24,-.36,.13],[0,2.0,-.52,.09],[0,1.8,-.56,.02]],P.m,'plume',{b2:'plume2',w:function(v){return sm(-.1,-.35,v.z)},seg:9,sub:4,flat:.7});
    /* lance */
    M.tub([[-.41,.63,-.75,.032],[-.41,.63,1.25,.032]],0xa56a34,'handR',{sub:1});M.add(extr([[0,.42],[.1,.12],[.05,0],[-.05,0],[-.1,.12]],.03,.018),0xe6edf4,'handR',{p:[-.41,.63,1.27],r:[PI/2,0,0],me:.6,ro:.22});M.lof([[0,.04],[.01,.065],[.08,.06],[.09,.04]],GOLD,'handR',{p:[-.41,.63,1.2],r:[PI/2,0,0],me:.5,ro:.3,seg:9});M.add(extr([[0,0],[.34,-.06],[.24,-.13],[.34,-.22],[0,-.22]],.015,.006),P.m,'handR',{p:[-.41,.6,1.05],r:[0,PI/2,0]});
    /* écu */
    M.add(extr([[-.27,.3],[.27,.3],[.27,-.02],[.16,-.26],[0,-.4],[-.16,-.26],[-.27,-.02]],.04,.03),STEEL,'foreL',{p:[.52,.78,.12],r:[0,PI/2,0],me:.55,ro:.32});M.add(extr([[-.21,.24],[.21,.24],[.21,-.02],[.12,-.21],[0,-.32],[-.12,-.21],[-.21,-.02]],.03,.02),P.m,'foreL',{p:[.565,.78,.12],r:[0,PI/2,0],no:1});[-1,1].forEach(function(k){M.box(.605,.8,.12+k*.07,.03,.24,.075,.012,0xfff3d8,'foreL',{no:1})});
    /* tassettes, rivets et genouillères */
    for(var i=0;i<5;i++){var a=(i-2)*.55;M.add(rbox(.13,.2,.035,.02,1),STEEL,'hips',{p:[Math.sin(a)*.315,.49,Math.cos(a)*.28],r:[-.12,a,0],me:.6,ro:.3});M.sph(Math.sin(a)*.335,.54,Math.cos(a)*.302,.018,.018,.014,GOLD,'hips',{no:1,me:.5,ro:.3,seg:6})}
    pair(function(s,n){M.add(sphere(10,8),STEEL,'shin'+n,{p:[s*.155,.33,.09],s:[.09,.085,.06],me:.6,ro:.28});M.lof([[1.005,.12],[1.01,.155],[1.045,.15],[1.05,.12]].map(function(q){return [q[0],q[1],q[1],s*.37,0]}),GOLD,'arm'+n,{no:1,seg:12,me:.5,ro:.3});[-.08,.08].forEach(function(z){M.sph(s*.44,1.72,z,.022,.022,.022,GOLD,'head',{no:1,me:.5,ro:.3,seg:6})})});
    return M.build(2.1)};
  CFG.lan={k:1,atk:'thrust',st:1.05,spear:1};

  /* Guetteur : chapeau large, manteau, longue-vue montée sur mousquet */
  MK.gue=function(t){var P=TP[t],M=human({w:.95,skin:0xc98d62,top:0x6b5a45,sleeve:0x6b5a45,slv:0,pant:0x3b332e,boot:0x2e2622,glove:0x3b2c22,robe:.3,belt:0x2e2622,bones:[['hat','head',0,1.78,0],['scarf','chest',0,1.18,-.2],['scarf2','scarf',0,1.05,-.5]],face:{brow:0x2a1c14,angry:.3,nose:0xb57850,iris:0x3a2a1a,mouth:0}});
    M.lof([[1.0,.2,.2],[1.02,.29,.26],[1.14,.33,.3],[1.26,.31,.29],[1.33,.22,.22]],P.m,'chest',{seg:16});M.lof([[1.27,.3,.28],[1.3,.4,.38,0,.01],[1.42,.42,.4,0,.01],[1.44,.3,.3]],P.m,'head',{seg:18});
    M.add(rbox(.24,.12,.7,.05,2),P.m,'scarf',{p:[.1,1.14,-.5],b2:'scarf2',w:function(v){return sm(-.35,-.65,v.z)}});M.add(rbox(.2,.1,.5,.04,2),P.d,'scarf2',{p:[-.06,1.06,-.52]});
    M.lof([[1.75,.35,.35],[1.755,.66,.62],[1.785,.68,.64],[1.82,.62,.58],[1.83,.38,.36]],0x4a3a2c,'hat',{seg:24,fn:function(v){v.y+=.28*v.x*v.x-.04*v.z}});M.lof([[1.78,.36,.35],[1.95,.35,.33],[2.1,.29,.27],[2.16,.2,.18],[2.13,.02,.02]],0x4a3a2c,'hat',{seg:18});M.lof([[1.8,.2,.2],[1.805,.372,.362],[1.9,.365,.352],[1.905,.2,.2]],P.m,'hat',{seg:18});
    M.add(tube([[.3,1.9,.1,.02],[.42,2.1,-.02,.05],[.46,2.32,-.16,.012]],7,3,.5),0xf4ead6,'hat');
    /* monocle de visée */
    M.add(torus(.115,.03,8,18),GOLD,'head',{p:[-.145,1.53,.41],r:[0,-.25,0],me:.5,ro:.3});M.sph(-.145,1.53,.415,.1,.1,.03,0x7fe3ff,'head',{gl:.5,no:1,ro:.1});
    /* mousquet */
    var x=-.41;M.tub([[x,.5,-.42,.07],[x,.6,-.2,.06],[x,.64,.05,.05]],0x7a4a28,'handR',{flat:.6});M.tub([[x,.67,-.1,.04],[x,.67,1.35,.032]],0x4b5563,'handR',{sub:1,me:.5,ro:.35});M.lof([[0,.03],[.01,.055],[.1,.055],[.11,.03]],GOLD,'handR',{p:[x,.67,1.28],r:[PI/2,0,0],me:.5,ro:.3,seg:10});M.tub([[x,.62,.0,.045],[x,.62,.7,.036]],0x8a5630,'handR',{sub:1});
    M.lof([[0,.03],[.01,.06],[.12,.055],[.36,.05],[.46,.07],[.47,.04]],GOLD,'handR',{p:[x,.79,.02],r:[PI/2,0,0],me:.45,ro:.3,seg:12});M.sph(x,.79,.495,.055,.055,.015,0x7fe3ff,'handR',{gl:.7,no:1});
    /* cartouchière, boutons et pans du manteau */
    M.tub([[-.27,1.02,.16,.03],[-.05,.84,.285,.032],[.2,.68,.22,.03]],0x3b2618,'chest',{no:1,seg:6});for(var i=0;i<5;i++){var u=i/4;M.tub([[-.21+u*.33,.985-u*.25,.235+Math.sin(u*PI)*.075,.022],[-.19+u*.33,1.045-u*.25,.225+Math.sin(u*PI)*.075,.016]],GOLD,'chest',{no:1,seg:6,sub:1,me:.5,ro:.3})}
    [.42,.52].forEach(function(y){M.sph(.09,y,.325,.02,.02,.014,GOLD,'hips',{no:1,me:.5,ro:.3,seg:6})});M.tub([[0,.34,.36,.012],[0,.58,.29,.008]],0x4a3d2e,'hips',{no:1,seg:5});
    return M.build(2.1)};
  CFG.gue={k:.98,atk:'gun',st:.95,robe:.6,gun:1};

  /* Soigneuse : couronne de fleurs, bâton-bourgeon */
  MK.soi=function(t){var P=TP[t],M=human({w:.94,skin:0x9a6242,top:0xfdf6e8,sleeve:0xfdf6e8,slv:.8,pant:0xe9dfcb,boot:0x8a5a34,robe:.15,belt:P.m,bones:[['hair','head',0,1.6,-.25],['orb','handR',-.43,1.6,.02],['scarf','chest',0,1.15,-.22]],face:{lash:1,brow:0x2a1710,blush:0xc26a50,nose:0x87523a,iris:0x3a7a34}});
    M.lof([[.15,.1,.1],[.155,.42,.38],[.27,.405,.365],[.275,.1,.1]],P.m,'hips',{seg:18});M.add(rbox(.24,.52,.04,.02,2),P.m,'hips',{p:[0,.42,.3],r:[-.17,0,0]});M.box(0,.44,.335,.05,.2,.03,.01,0xffffff,'hips',{no:1,r:[-.17,0,0]});M.box(0,.44,.338,.16,.06,.03,.01,0xffffff,'hips',{no:1,r:[-.17,0,0]});
    var H=0x3a2018;M.add(sphere(20,14),H,'head',{p:[0,1.6,-.04],s:[.46,.42,.42],fn:function(v){if(v.z>.4&&v.y<.5)v.z=.4;if(v.y<-.5)v.y=-.5}});
    /* cheveux bouclés en nuage */
    [[-.42,1.55,-.05,.19],[.42,1.55,-.05,.19],[-.36,1.35,-.16,.19],[.36,1.35,-.16,.19],[0,1.35,-.32,.24],[-.24,1.72,-.24,.22],[.24,1.72,-.24,.22],[0,1.55,-.4,.24],[-.2,1.92,-.02,.18],[.2,1.92,-.02,.18],[0,1.94,-.16,.2]].forEach(function(b){M.sph(b[0],b[1],b[2],b[3],b[3],b[3],H,'hair',{seg:10,ro:.8})});M.tub([[-.3,1.78,.22,.09],[0,1.86,.34,.1],[.3,1.78,.22,.09]],H,'head',{ro:.8});
    var F=[0xff8fb4,0xfff3a0,0xffffff,P.l,0xff8fb4,0xfff3a0,0xffffff];for(var i=0;i<7;i++){var a=(i/6-.5)*2.7,fx=Math.sin(a)*.45,fz=Math.cos(a)*.41-.02,fy=1.8+.02*Math.cos(i*3);for(var k=0;k<5;k++){var b=k/5*PI*2;M.sph(fx+Math.cos(b)*.05*Math.cos(a),fy+Math.sin(b)*.05,fz-Math.cos(b)*.05*Math.sin(a),.04,.04,.03,F[i],'head',{no:1})}M.sph(fx*1.06,fy,fz+.03*Math.cos(a),.028,.028,.028,GOLD,'head',{no:1});M.sph(fx*1.02,fy-.05,fz,.06,.03,.04,0x4fa04a,'head',{no:1})}
    staff(M,-.42,0x8a5a30);M.tub([[-.44,1.3,.02,.03],[-.56,1.42,.06,.03],[-.55,1.58,.06,.012]],0x5fae4c,'handR');M.tub([[-.44,1.3,.02,.03],[-.3,1.42,-.02,.03],[-.3,1.6,-.02,.012]],0x5fae4c,'handR');
    M.lof([[1.42,.03],[1.5,.12],[1.6,.14],[1.7,.1],[1.8,.01]].map(function(r){return [r[0],r[1],r[1],-.43,.02]}),0x7dffa0,'orb',{gl:1,seg:10,ro:.3});[0,1,2,3].forEach(function(i){var a=i/4*PI*2;M.sph(-.43+Math.cos(a)*.1,1.5,.02+Math.sin(a)*.1,.05,.11,.05,0x4fa04a,'handR',{r:[Math.sin(a)*.5,0,-Math.cos(a)*.5]})});
    return M.build(2)};
  CFG.soi={k:.98,atk:'cast',st:1,robe:1,staff:1};

  /* Fourmi soldat */
  MK.frm=function(t){var P=TP[t],D=t?0x7a2418:0x24386e,B=[['root',null,0,0,0],['hips','root',0,.42,0],['chest','hips',0,.42,.2],['head','chest',0,.5,.46],['eyes','head',0,.55,.7],['mouth','head',0,.38,.78],['smile','head',0,.38,.78],['tail','hips',0,.45,-.15]],i;
    for(i=0;i<3;i++)pair(function(s,n){B.push(['l'+i+n,'hips',s*.14,.42,.22-i*.2])});var M=new Mdl(B);
    M.sph(0,.52,-.45,.27,.25,.36,D,'tail',{ro:.3});M.add(torus(.24,.03,6,16),P.m,'tail',{p:[0,.52,-.4],s:[1,.93,1]});M.sph(0,.43,.0,.17,.16,.2,D,'hips',{ro:.35});M.sph(0,.45,.24,.19,.18,.2,D,'chest',{ro:.35});
    M.sph(0,.54,.55,.28,.26,.26,D,'head',{ro:.35});M.add(sphere(14,10),P.m,'head',{p:[0,.63,.52],s:[.3,.25,.29],fn:function(v){if(v.y<0)v.y=0},ro:.4});M.add(torus(.29,.03,6,18),GOLD,'head',{p:[0,.63,.52],r:[PI/2,0,0],me:.4,ro:.35});M.add(tube([[0,.86,.52,.05],[0,1.0,.48,.01]],6,1),GOLD,'head',{me:.4,ro:.35});
    pair(function(s,n){M.sph(s*.14,.52,.76,.09,.1,.06,0xffffff,'eyes',{no:1});M.sph(s*.13,.515,.81,.05,.065,.03,0x120c0a,'eyes',{no:1});M.sph(s*.13-.015,.54,.835,.017,.02,.01,0xffffff,'eyes',{no:1,gl:.9});M.tub([[s*.12,.78,.66,.022],[s*.22,.98,.82,.018],[s*.34,1.0,.94,.03]],D,'head',{seg:5});M.tub([[s*.09,.38,.76,.035],[s*.13,.36,.92,.03],[s*.04,.36,.98,.01]],0xf3e3c0,'mouth',{seg:5});
      for(var i=0;i<3;i++){var z=.22-i*.2;M.tub([[s*.12,.42,z,.045],[s*.36,.58,z+(1-i)*.1,.036],[s*.48,.03,z+(1-i)*.22,.024]],D,'l'+i+n,{seg:5,sub:2})}});
    return M.build(.9)};
  CFG.frm={k:.82,rig:'ant',atk:'bite'};

  /* Bombe roulante */
  MK.bom=function(t){var P=TP[t],M=new Mdl([['root',null,0,0,0],['hips','root',0,.5,0],['ball','hips',0,.5,0],['eyes','ball',0,.56,.42],['mouth','ball',0,.3,.45],['smile','ball',0,.3,.45],['fuse','ball',0,1.0,0]]);
    M.sph(0,.5,0,.5,.5,.5,0x2b2a36,'ball',{ro:.25,seg:26});M.add(torus(.5,.05,8,30),P.m,'ball',{p:[0,.5,0],r:[0,PI/2,0]});M.add(torus(.5,.05,8,30),P.m,'ball',{p:[0,.5,0]});
    for(var i=0;i<8;i++){var a=i/8*PI*2;M.sph(0,.5+Math.sin(a+.39)*.53,Math.cos(a+.39)*.53,.045,.045,.045,GOLD,'ball',{me:.5,ro:.3});}
    pair(function(s){M.sph(s*.2,.6,.45,.14,.16,.08,0xffffff,'eyes',{no:1,r:[-.15,s*.35,0]});M.sph(s*.17,.59,.52,.065,.085,.04,0x120c0a,'eyes',{no:1});M.sph(s*.15,.63,.555,.022,.026,.014,0xffffff,'eyes',{no:1,gl:.9});M.tub([[s*.06,.7,.53,.03],[s*.32,.84,.4,.04]],0xf3ead6,'ball',{no:1,sub:1})});
    M.sph(0,.32,.49,.15,.07,.05,0x7a1b14,'mouth',{no:1});M.box(0,.35,.525,.2,.04,.02,.01,0xffffff,'mouth',{no:1});
    M.lof([[.96,.1],[.97,.15],[1.06,.15],[1.07,.1]],STEEL,'ball',{seg:12,me:.55,ro:.3});M.tub([[0,1.05,0,.035],[.06,1.2,0,.03],[.2,1.26,.02,.026],[.28,1.36,.02,.024]],0xd8b98a,'fuse',{seg:6});M.sph(.29,1.39,.02,.065,.065,.065,0xffb02e,'fuse',{gl:1.5,no:1});
    return M.build(1.2)};
  CFG.bom={k:1,rig:'ball'};

  /* Canon : affût de bois à roues */
  MK.can=function(t){var P=TP[t],M=new Mdl([['root',null,0,0,0],['hips','root',0,.3,0],['gun','hips',0,.74,-.05],['tube','gun',0,.74,-.05]]),i;
    M.lof([[0,.78],[.02,.86],[.16,.84],[.2,.76]],0x8b8478,'root',{seg:10,ro:.95});for(i=0;i<10;i++){var a=i/10*PI*2;rock(M,Math.cos(a)*.76,.1,Math.sin(a)*.76,.26,.2,.24,i%2?0x9d978c:0x7f796f,'root',i)}
    pair(function(s){M.add(rbox(.12,.46,1.0,.05,1),WOOD,'gun',{p:[s*.3,.5,-.1],fn:function(v){if(v.z<0)v.y-=.12*sm(0,-.5,v.z);}});M.add(torus(.3,.06,8,20),DWOOD,'gun',{p:[s*.43,.36,.02],r:[0,PI/2,0]});for(var k=0;k<3;k++)M.add(rbox(.05,.56,.07,.02,1),WOOD,'gun',{p:[s*.43,.36,.02],r:[k*PI/3,0,0]});M.sph(s*.49,.36,.02,.05,.09,.09,GOLD,'gun',{me:.5,ro:.3})});
    M.box(0,.42,-.1,.56,.12,.8,.04,P.m,'gun');
    M.lof([[-.56,.04],[-.54,.18],[-.46,.27],[-.3,.3],[0,.28],[.5,.225],[.72,.215],[.74,.275],[.84,.28],[.87,.24],[.86,.15],[.7,.14]],0x3b4150,'tube',{p:[0,.76,-.05],r:[PI/2,0,0],me:.45,ro:.35,seg:20});
    [[-.26,.32],[.24,.275]].forEach(function(b){M.lof([[b[0]-.04,.2],[b[0]-.035,b[1]],[b[0]+.035,b[1]],[b[0]+.04,.2]],GOLD,'tube',{p:[0,.76,-.05],r:[PI/2,0,0],me:.5,ro:.3,seg:20})});M.sph(0,.76,-.64,.09,.09,.09,GOLD,'tube',{me:.5,ro:.3});
    /* yeux peints, façon mascotte */
    pair(function(s){M.sph(s*.15,.98,.18,.075,.085,.06,0xffffff,'tube',{no:1});M.sph(s*.14,.985,.225,.04,.05,.035,0x120c0a,'tube',{no:1})});
    return M.build(1.1)};
  CFG.can={k:.98,rig:'gun'};

  /* Barricade */
  MK.mur=function(t){var P=TP[t],M=new Mdl([['root',null,0,0,0],['hips','root',0,.5,0]]),i;
    for(i=0;i<5;i++){var z=(i-2)*.36,h=1.25+(i%2)*.16;M.lof([[0,.16],[.02,.19],[h-.25,.18],[h,.02]].map(function(r){return [r[0],r[1],r[1],0,z]}),i%2?WOOD:0x86552c,'hips',{seg:10,ro:.85})}
    [.38,.88].forEach(function(y){M.box(.17,y,0,.12,.17,1.8,.04,DWOOD,'hips');M.box(-.17,y,0,.12,.17,1.8,.04,DWOOD,'hips')});[-2,-1,0,1,2].forEach(function(k){[.38,.88].forEach(function(y){pair(function(s){M.sph(s*.235,y,k*.36,.035,.035,.035,STEEL,'hips',{me:.5,ro:.35,seg:6})})})});
    pair(function(s){M.add(extr([[-.25,.28],[.25,.28],[.25,-.04],[.14,-.24],[0,-.36],[-.14,-.24],[-.25,-.04]],.05,.03),P.m,'hips',{p:[s*.28,.72,0],r:[0,PI/2,0]});[-1,1].forEach(function(k){M.box(s*.345,.76,k*.075,.03,.24,.08,.012,0xfff3d8,'hips',{no:1})});[-.62,.62].forEach(function(z){M.add(tube([[0,0,0,.05],[s*.42,.3,0,.012]],6,1),0xd9c7a2,'hips',{p:[s*.12,.12,z]})})});
    for(i=0;i<7;i++)rock(M,(i%2?1:-1)*.24,.08,(i-3)*.28,.28,.2,.28,i%2?0x9d978c:0x7f796f,'root',i);
    return M.build(1.4)};
  CFG.mur={k:1.02,rig:'wall'};

  /* Dragonne : ailes articulées, long cou, collier d'or */
  MK.dra=function(t){var P=TP[t],SC=P.m,BE=0xffe2ac,ME=t?0xffb25a:0x9be0ff,M=new Mdl([['root',null,0,0,0],['hips','root',0,.8,0],['chest','hips',0,.9,.2],['neck','chest',0,1.1,.42],['head','neck',0,1.5,.7],['eyes','head',0,1.68,.95],['mouth','head',0,1.5,.85],['smile','head',0,1.5,.85],['tail','hips',0,.75,-.4],['tail2','tail',0,.7,-.85],['tail3','tail2',0,.75,-1.25],
      ['wingR','chest',-.26,1.2,.0],['wing2R','wingR',-.95,1.5,-.08],['wingL','chest',.26,1.2,.0],['wing2L','wingL',.95,1.5,-.08],['legR','hips',-.25,.6,-.1],['legL','hips',.25,.6,-.1],['armR','chest',-.26,.88,.42],['armL','chest',.26,.88,.42]]);
    M.sph(0,.85,0,.42,.42,.55,SC,'hips',{b2:'chest',w:function(v){return sm(-.05,.35,v.z)},seg:22,ro:.45});M.sph(0,.78,.1,.33,.36,.5,BE,'hips',{b2:'chest',w:function(v){return sm(-.05,.35,v.z)}});
    M.tub([[0,.95,.32,.32],[0,1.2,.5,.23],[0,1.45,.62,.2]],SC,'chest',{b2:'neck',w:function(v){return sm(1.0,1.25,v.y)},seg:14,ro:.45});M.tub([[0,.92,.44,.24],[0,1.18,.62,.16],[0,1.38,.72,.13]],BE,'chest',{b2:'neck',w:function(v){return sm(1.0,1.25,v.y)},seg:12});
    M.tub([[0,.8,-.35,.3],[0,.68,-.75,.2],[0,.72,-1.15,.13],[0,.88,-1.5,.05]],SC,'tail',{b2:'tail2',w:function(v){return sm(-.65,-.95,v.z)},seg:12,sub:4,ro:.45});M.add(extr([[0,.2],[.17,0],[.06,-.05],[0,-.2],[-.06,-.05],[-.17,0]],.04,.02),GOLD,'tail3',{p:[0,.96,-1.62],r:[-PI/2+.4,0,0]});
    M.add(torus(.24,.05,8,20),GOLD,'neck',{p:[0,1.2,.52],r:[-.95,0,0],me:.5,ro:.28});M.add(new T.OctahedronGeometry(.1),0x9dffcf,'neck',{p:[0,1.1,.76],gl:.6,ro:.15});
    /* tête */
    M.sph(0,1.66,.74,.33,.3,.34,SC,'head',{seg:20,ro:.45});M.add(sphere(16,12),SC,'head',{p:[0,1.58,1.05],s:[.23,.16,.27],ro:.45});M.sph(0,1.48,1.0,.19,.08,.25,BE,'mouth');M.sph(0,1.52,1.02,.15,.05,.2,0x8a2016,'mouth',{no:1});
    pair(function(s,n){M.sph(s*.09,1.68,1.27,.04,.035,.035,P.d,'head',{no:1});M.sph(s*.21,1.74,.96,.1,.13,.07,0xffffff,'eyes',{no:1,r:[0,s*.6,0]});M.sph(s*.215,1.735,1.0,.062,.095,.05,GOLD,'eyes',{no:1,r:[0,s*.6,0]});M.sph(s*.21,1.735,1.035,.026,.075,.028,0x120c0a,'eyes',{no:1});M.sph(s*.19,1.78,1.05,.02,.024,.014,0xffffff,'eyes',{no:1,gl:.9});
      M.tub([[s*.12,1.87,1.0,.018],[s*.24,1.9,.96,.024],[s*.37,1.88,.84,.01]],0x2a1712,'head',{no:1,seg:5});M.tub([[s*.17,1.88,.62,.085],[s*.26,2.08,.44,.07],[s*.24,2.28,.3,.045],[s*.16,2.42,.26,.01]],GOLD,'head',{me:.35,ro:.35,seg:9});M.tub([[s*.3,1.66,.66,.06],[s*.48,1.74,.52,.07],[s*.62,1.86,.42,.01]],ME,'head',{flat:.4});M.add(tube([[s*.1,1.5,1.2,.022],[s*.1,1.42,1.21,.004]],5,1),0xffffff,'head',{no:1});
      /* ailes : bras, doigts et membrane */
      var W=function(v){return sm(.75,1.1,Math.abs(v.x))},a='wing'+n,b='wing2'+n;
      M.tub([[s*.24,1.18,0,.09],[s*.6,1.48,-.02,.07],[s*.95,1.52,-.06,.06],[s*1.35,1.38,-.1,.045],[s*1.75,1.02,-.2,.012]],P.d,a,{b2:b,w:W,seg:8,sub:4});
      var mem=[],ix=[],A=[[.24,1.16,-.02],[.6,1.46,-.04],[.95,1.5,-.08],[1.35,1.36,-.12],[1.74,1.02,-.2]],Bm=[[.26,.95,-.42],[.55,.98,-.78],[.9,1.06,-.78],[1.25,1.02,-.68],[1.74,1.0,-.24]];
      var pts=[],nU=16,nV=5;for(var i=0;i<=nU;i++){var u=i/nU*4,k=Math.min(3,Math.floor(u)),f=u-k,sag=Math.sin(f*PI);for(var j=0;j<=nV;j++){var v=j/nV,q=function(c){return (A[k][c]*(1-f)+A[k+1][c]*f)*(1-v)+(Bm[k][c]*(1-f)+Bm[k+1][c]*f)*v};pts.push(s*q(0),q(1)-.05*sag*v,q(2)+.16*sag*v*v)}}
      for(i=0;i<nU;i++)for(j=0;j<nV;j++){var c0=i*(nV+1)+j,c1=c0+nV+1;ix.push(c0,c1,c0+1,c0+1,c1,c1+1)}
      [0,1].forEach(function(sd){var g=new T.BufferGeometry(),pp=pts.slice();for(var z=1;z<pp.length;z+=3)pp[z]+=sd?-.012:.012;g.setAttribute('position',new T.Float32BufferAttribute(pp,3));var flip=(s>0)!==!!sd;g.setIndex(flip?ix.slice():ix.slice().reverse());g.computeVertexNormals();M.add(g,ME,a,{b2:b,w:W,gl:.12,no:1})});
      [[.95,1.5,-.06,.9,1.06,-.78],[1.35,1.36,-.11,1.25,1.02,-.68],[.6,1.46,-.03,.55,.98,-.78]].forEach(function(f){M.tub([[s*f[0],f[1],f[2],.035],[s*(f[0]+f[3])/2,(f[1]+f[4])/2+.03,(f[2]+f[5])/2,.026],[s*f[3],f[4],f[5],.01]],P.d,a,{b2:b,w:W,seg:6})});M.tub([[s*.95,1.53,-.04,.045],[s*1.0,1.68,.04,.008]],GOLD,a,{b2:b,w:W,seg:6});
      /* pattes */
      M.tub([[s*.26,.62,-.12,.16],[s*.32,.38,-.02,.12],[s*.32,.2,-.12,.09]],SC,'leg'+n,{seg:10});M.sph(s*.32,.15,-.04,.12,.08,.17,SC,'leg'+n);[-1,0,1].forEach(function(k){M.add(tube([[0,0,0,.035],[0,-.02,.09,.004]],5,1),BE,'leg'+n,{p:[s*.32+k*.07,.13,.1]})});M.tub([[s*.27,.9,.42,.09],[s*.34,.72,.52,.07],[s*.3,.62,.64,.06]],SC,'arm'+n,{seg:8});M.sph(s*.3,.6,.68,.075,.06,.08,SC,'arm'+n)});
    [[0,1.96,.55,.13,'head'],[0,1.6,.4,.12,'neck'],[0,1.36,.24,.13,'neck'],[0,1.28,-.02,.15,'chest'],[0,1.22,-.3,.13,'hips'],[0,1.0,-.62,.11,'tail'],[0,.88,-.95,.09,'tail2']].forEach(function(b){M.add(tube([[0,0,0,b[3]*.75],[0,b[3]*1.5,-b[3]*.8,.01]],7,2,.5),GOLD,b[4],{p:[b[0],b[1]-.05,b[2]],r:[-.2,0,0]})});
    return M.build(2.1)};
  CFG.dra={k:1.05,rig:'dragon',fly:1.15};

  /* Spectre : cape vide, lames de lune */
  MK.spe=function(t){var P=TP[t],M=new Mdl([['root',null,0,0,0],['hips','root',0,.7,0],['chest','hips',0,.95,0],['head','chest',0,1.3,0],['eyes','head',0,1.5,.3],['mouth','head',0,1.36,.3],['smile','head',0,1.36,.3],['tail','hips',0,.55,-.05],['tail2','tail',0,.28,-.2],['armR','chest',-.3,1.12,0],['foreR','armR',-.42,.9,.06],['handR','foreR',-.46,.7,.14],['armL','chest',.3,1.12,0],['foreL','armL',.42,.9,.06],['handL','foreL',.46,.7,.14]]),C=t?0x5c1f3a:0x233a7a,C2=t?0x7e2b4a:0x3157a8;
    M.lof([[.02,.02,.02,0,-.42],[.14,.09,.09,0,-.36],[.3,.2,.18,0,-.22],[.52,.31,.27,0,-.07],[.78,.29,.25],[1.0,.32,.25],[1.14,.26,.21],[1.24,.12,.12]],C,'hips',{b2:'tail',w:function(v){return sm(.62,.2,v.y)},seg:18});
    for(var i=0;i<6;i++){var a=i/6*PI*2;M.tub([[Math.sin(a)*.27,.56,Math.cos(a)*.23-.06,.08],[Math.sin(a)*.25,.32,Math.cos(a)*.22-.18,.06],[Math.sin(a)*.17,.12,Math.cos(a)*.16-.34,.01]],C2,'tail',{b2:'tail2',w:function(v){return sm(.42,.15,v.y)},seg:6,flat:.6})}
    M.sph(0,1.5,.04,.34,.34,.3,0x0d0a18,'head',{no:1});M.add(sphere(22,16),C2,'head',{p:[0,1.52,-.05],s:[.46,.47,.45],fn:function(v){if(v.z>.3){v.z=.3+(v.z-.3)*.12;}if(v.y<-.75)v.y=-.75;if(v.z<0&&v.y>.25){v.y+=.45*-v.z*(v.y-.25);v.z-=.3*(v.y-.25)}}});M.add(torus(.41,.05,8,24),P.m,'head',{p:[0,1.52,.09]});
    pair(function(s,n){M.sph(s*.135,1.52,.33,.075,.05,.04,P.l,'eyes',{gl:2,no:1,r:[0,0,s*.35]});
      M.tub([[s*.27,1.12,0,.12],[s*.42,.92,.06,.12],[s*.46,.76,.12,.15]],C2,'arm'+n,{b2:'fore'+n,w:function(v){return sm(1.0,.86,v.y)},seg:10});M.sph(s*.46,.7,.14,.085,.085,.085,0xdfe7ff,'hand'+n);
      M.tub([[s*.46,.7,.05,.03],[s*.46,.7,.28,.03]],INKC,'hand'+n,{sub:1});M.tub([[s*.46,.7,.28,.05],[s*.5,.84,.52,.06],[s*.46,1.04,.72,.05],[s*.36,1.24,.78,.008]],0xe9f2ff,'hand'+n,{flat:.3,me:.4,ro:.2,gl:.25,sub:5});});
    M.box(0,1.04,.24,.18,.2,.06,.03,GOLD,'chest',{me:.45,ro:.3});pauseLogo(M,0,1.04,.28,.55,INKC,'chest');M.lof([[1.0,.2,.2],[1.01,.36,.3],[1.12,.35,.29],[1.2,.2,.18]],P.m,'chest',{seg:16});
    return M.build(1.7)};
  CFG.spe={k:1.05,rig:'ghost',atk:'slash2'};

  /* Reine des orages : cheveux-nuage, couronne d'éclairs, robe qui flotte */
  var BOLT=[[.05,.3],[-.13,-.03],[-.01,-.03],[-.07,-.3],[.14,.06],[.01,.06]];
  MK.rei=function(t){var P=TP[t],M=human({w:.95,skin:0xcfe0ff,top:0x3b3f8f,sleeve:0x3b3f8f,slv:.95,fore:0xcfe0ff,pant:0x2a2d6a,boot:GOLD,robe:.12,belt:GOLD,gcuff:GOLD,nosec:0xa9c0ea,bones:[['hair','head',0,1.7,-.2],['hair2','hair',0,1.3,-.35],['cape','chest',0,1.15,-.2],['cape2','cape',0,.7,-.35],['orb','handR',-.43,1.6,.02]],face:{lash:1,brow:0xf4f7ff,angry:.35,nose:0xa9c0ea,blush:0x9fb4ff,iris:0xffc62e}});
    M.lof([[.12,.1,.1],[.125,.44,.4],[.24,.425,.385],[.245,.1,.1]],P.m,'hips',{seg:20});for(var i=0;i<8;i++){var a=i/8*PI*2;M.add(extr(BOLT,.02,.008),GOLD,'hips',{p:[Math.sin(a)*.375,.36,Math.cos(a)*.34],r:[-.2,a,0],s:.5,gl:.6,no:1})}
    M.lof([[.98,.2,.2],[1.0,.3,.26],[1.1,.31,.27],[1.2,.17,.17]],P.m,'chest',{seg:16});M.add(new T.OctahedronGeometry(.085),0xfff2a0,'chest',{p:[0,1.06,.29],gl:.8,ro:.1});
    pair(function(s,n){M.lof([[1.02,.05],[1.06,.15],[1.16,.16],[1.24,.05]].map(function(r){return [r[0],r[1],r[1],s*.33,0]}),0x5a60c8,'arm'+n,{seg:12});M.lof([[.7,.07],[.71,.105],[.77,.105],[.78,.07]].map(function(r){return [r[0],r[1],r[1],s*.405,.02]}),GOLD,'fore'+n,{seg:10,me:.5,ro:.3})});
    M.add(rbox(.7,.92,.05,.025,3),P.d,'cape',{p:[0,.72,-.34],r:[.16,0,0],b2:'cape2',w:function(v){return sm(.95,.5,v.y)},fn:function(v){v.z-=.3*v.x*v.x;v.x*=1+(.45-v.y)*.3}});
    /* cheveux en nuage d'orage */
    var CL=0xeef3ff,CD=0xb7c4ee;[[0,1.86,-.1,.3],[-.3,1.78,-.08,.23],[.3,1.78,-.08,.23],[-.4,1.55,-.12,.2],[.4,1.55,-.12,.2],[-.2,2.02,-.04,.2],[.22,2.02,-.06,.19],[0,2.1,-.16,.2],[0,1.65,-.36,.28],[-.24,1.42,-.36,.24],[.24,1.42,-.36,.24]].forEach(function(b,i){M.sph(b[0],b[1],b[2],b[3],b[3]*.94,b[3],i%3===1?CD:CL,'hair',{seg:12,ro:.9})});[[0,1.2,-.42,.24],[-.2,1.05,-.44,.19],[.2,1.08,-.44,.18],[0,.88,-.46,.17],[.08,.72,-.46,.11]].forEach(function(b,i){M.sph(b[0],b[1],b[2],b[3],b[3]*.94,b[3],i%2?CD:CL,'hair2',{seg:11,ro:.9})});M.tub([[-.34,1.72,.18,.1],[-.12,1.85,.32,.11],[.14,1.84,.32,.11],[.34,1.72,.18,.1]],CL,'head',{ro:.9});
    /* couronne d'éclairs */
    M.add(torus(.33,.035,8,24),GOLD,'head',{p:[0,1.98,.03],r:[PI/2-.12,0,0],me:.4,ro:.28});[-1.2,-.6,0,.6,1.2].forEach(function(a,i){var k=i===2?1.05:i%2?.8:.62;M.add(extr(BOLT,.03,.012),0xffdf5a,'head',{p:[Math.sin(a)*.33,2.0+.26*k,.03+Math.cos(a)*.33],r:[-.15*Math.cos(a),a,0],s:k,gl:.7})});
    /* sceptre */
    staff(M,-.42,GOLD);M.add(torus(.17,.03,7,20),GOLD,'handR',{p:[-.43,1.62,.02],me:.4,ro:.28});M.add(extr(BOLT,.04,.014),0xfff07a,'orb',{p:[-.43,1.62,.02],s:.72,gl:1.3});
    return M.build(2.2)};
  CFG.rei={k:1.12,atk:'cast',st:.85,robe:1,staff:1,hover:.12};

  /* Osselet : petit squelette casserole sur la tête */
  function skull(M,b,y,z,k,gl){M.add(sphere(18,13),BONE,b,{p:[0,y,z],s:[.38*k,.35*k,.36*k]});M.add(rbox(.42*k,.2*k,.34*k,.07*k,1),BONE,b,{p:[0,y-.27*k,z+.08*k]});pair(function(s){M.sph(s*.145*k,y-.02*k,z+.31*k,.105*k,.12*k,.07*k,0x1a1218,b,{no:1});if(gl!=null)M.sph(s*.145*k,y-.02*k,z+.355*k,.042*k,.05*k,.03*k,gl,'eyes',{no:1,gl:1.8})});M.add(new T.ConeGeometry(.04*k,.07*k,3),0x1a1218,b,{p:[0,y-.14*k,z+.36*k],no:1});for(var i=-2;i<=2;i++)M.box(i*.066*k,y-.31*k,z+.25*k,.05*k,.1*k,.03*k,.01,i%2?0xffffff:0xfaf3e2,b,{no:1})}
  MK.osl=function(t){var P=TP[t],M=new Mdl(BIP);
    pair(function(s,n){M.tub([[s*.13,.58,0,.055],[s*.14,.45,0,.035],[s*.14,.32,.01,.055],[s*.14,.2,0,.035],[s*.14,.1,0,.05]],BONE,'leg'+n,{b2:'shin'+n,w:function(v){return sm(.38,.26,v.y)},seg:7});M.sph(s*.14,.06,.07,.085,.06,.15,BONE,'shin'+n);M.tub([[s*.28,1.05,0,.06],[s*.34,.94,0,.036],[s*.38,.84,0,.055],[s*.4,.73,.01,.034],[s*.41,.66,.02,.05]],BONE,'arm'+n,{b2:'fore'+n,w:function(v){return sm(.92,.8,v.y)},seg:7});M.sph(s*.41,.62,.03,.075,.075,.075,BONE,'hand'+n)});
    M.sph(0,.58,0,.18,.1,.13,BONE,'hips');M.tub([[0,.6,-.03,.05],[0,.85,-.05,.05],[0,1.15,-.02,.05]],BONE,'hips',{b2:'chest',w:function(v){return sm(.65,.85,v.y)}});[[.84,.17],[.94,.2],[1.04,.2]].forEach(function(r){M.add(torus(r[1],.032,6,16),BONE,'chest',{p:[0,r[0],0],r:[PI/2-.12,0,0],s:[1,.78,1]})});M.lof([[1.02,.1,.1],[1.03,.25,.2],[1.14,.24,.19],[1.18,.1,.1]],P.m,'chest',{seg:14});M.add(extr([[-.16,0],[.16,0],[.06,-.2],[0,-.13],[-.08,-.22]],.02,.01),P.m,'chest',{p:[0,1.06,.2]});
    skull(M,'head',1.52,0,1.02,0x7dff9a);
    M.add(sphere(18,10),P.m,'head',{p:[0,1.62,-.02],s:[.42,.34,.41],fn:function(v){if(v.y<.05)v.y=.05},me:.25,ro:.4});M.add(torus(.41,.035,7,22),STEEL,'head',{p:[0,1.64,-.02],r:[PI/2,0,0],me:.5,ro:.35});M.tub([[-.36,1.7,-.2,.035],[-.62,1.76,-.42,.04],[-.74,1.78,-.52,.05]],STEEL,'head',{me:.5,ro:.35});
    M.tub([[-.41,.62,-.05,.045],[-.41,.62,.4,.05]],BONE,'handR');pair(function(s){M.sph(-.41+s*.06,.62,.46,.08,.08,.08,BONE,'handR')});
    return M.build(1.9)};
  CFG.osl={k:.76,atk:'slash',st:1.25,bounce:1.3};

  /* Nécromancienne : coiffe à cornes, lanterne d'âmes */
  MK.nec=function(t){var P=TP[t],M=human({w:.92,skin:0xc9d8c4,top:0x2c2438,sleeve:0x2c2438,slv:0,pant:0x1c1726,boot:0x1c1726,robe:.1,belt:P.m,nosec:0xa9bca4,bones:[['hair','head',0,1.6,-.25],['cape','chest',0,1.15,-.2],['cape2','cape',0,.7,-.35],['orb','handR',-.62,1.46,.02]],face:{lash:1,brow:0x1c1726,angry:.5,nose:0xa9bca4,iris:0x5dff8a}});
    M.lof([[.1,.1,.1],[.105,.43,.39],[.2,.42,.38],[.205,.1,.1]],P.m,'hips',{seg:18});M.add(rbox(.26,.62,.04,.02,2),0x43375a,'hips',{p:[0,.42,.31],r:[-.16,0,0]});M.lof([[1.02,.2,.2],[1.03,.32,.28],[1.13,.33,.29],[1.26,.27,.25],[1.27,.2,.2]],P.m,'chest',{seg:16});
    var H=0xf2f6ff;M.add(sphere(20,14),H,'head',{p:[0,1.6,-.04],s:[.44,.41,.41],fn:function(v){if(v.z>.45&&v.y<.5)v.z=.45;if(v.y<-.5)v.y=-.5}});pair(function(s){M.tub([[s*.36,1.68,.16,.1],[s*.43,1.42,.16,.09],[s*.38,1.12,.2,.07],[s*.36,.9,.22,.015]],H,'head',{seg:9});M.tub([[0,1.86,.3,.07],[s*.18,1.82,.34,.09],[s*.36,1.66,.24,.05]],H,'head')});M.tub([[0,1.6,-.3,.3],[0,1.2,-.38,.24],[0,.85,-.4,.14],[.03,.6,-.38,.02]],H,'hair',{seg:12,flat:.6});
    /* coiffe : petit crâne et cornes */
    M.lof([[1.82,.2,.2],[1.83,.4,.38],[1.93,.38,.36],[1.95,.2,.2]],0x2c2438,'head',{seg:18});pair(function(s){M.tub([[s*.32,1.88,0,.1],[s*.56,2.02,-.03,.09],[s*.68,2.26,-.02,.065],[s*.6,2.5,.04,.01]],function(v){return Math.sin(v.y*40)>.2?0x5d5070:0x3a3048},'head',{seg:9,sub:5})});
    M.add(sphere(12,9),BONE,'head',{p:[0,2.02,.28],s:[.15,.14,.13]});M.add(rbox(.15,.08,.12,.02,1),BONE,'head',{p:[0,1.9,.32]});pair(function(s){M.sph(s*.055,2.01,.39,.038,.045,.025,0x1a1218,'head',{no:1});M.sph(s*.055,2.01,.405,.017,.02,.015,0x7dff9a,'head',{no:1,gl:2})});
    pair(function(s,n){M.lof([[.66,.08],[.67,.2,.18],[.73,.19,.17],[.9,.12,.12],[.92,.08]].map(function(r){return [r[0],r[1],r[2]||r[1],s*(SH+.09),.02]}),0x43375a,'fore'+n,{seg:12})});
    M.add(rbox(.72,.95,.05,.025,3),0x1c1726,'cape',{p:[0,.7,-.36],r:[.16,0,0],b2:'cape2',w:function(v){return sm(.95,.5,v.y)},fn:function(v){v.z-=.3*v.x*v.x;v.x*=1+(.45-v.y)*.35;if(v.y<-.4)v.y+=.06*Math.sin(v.x*22)}});
    /* bâton-crosse et lanterne */
    M.tub([[-.42,-.02,.02,.03],[-.41,.6,.03,.034],[-.42,1.2,.02,.036],[-.4,1.7,.02,.036],[-.5,1.88,.02,.032],[-.62,1.82,.02,.026],[-.62,1.72,.02,.014]],0x5a4a6a,'handR',{seg:7,sub:4});M.add(torus(.03,.012,5,10),GOLD,'orb',{p:[-.62,1.68,.02]});M.lof([[1.58,.02],[1.6,.12],[1.64,.05],[1.67,.02]].map(function(r){return [r[0],r[1],r[1],-.62,.02]}),GOLD,'orb',{seg:8,me:.4,ro:.35});M.lof([[1.3,.05],[1.31,.12],[1.35,.12],[1.36,.05]].map(function(r){return [r[0],r[1],r[1],-.62,.02]}),GOLD,'orb',{seg:8,me:.4,ro:.35});M.sph(-.62,1.47,.02,.1,.13,.1,0x7dff9a,'orb',{gl:1.5,ro:.2});[0,1,2,3].forEach(function(i){var a=i/4*PI*2+.4;M.tub([[-.62+Math.cos(a)*.11,1.34,.02+Math.sin(a)*.11,.012],[-.62+Math.cos(a)*.11,1.6,.02+Math.sin(a)*.11,.012]],GOLD,'orb',{no:1,seg:4,sub:1})});
    return M.build(2.2)};
  CFG.nec={k:1.08,atk:'cast',st:.85,robe:1,staff:1};

  /* Garde des tours latérales : arbalète */
  MK.gar=function(t){var P=TP[t],M=human({w:1,skin:0xf2bd94,top:P.m,sleeve:0xe9e2d2,slv:.8,pant:0x4a3a34,boot:LEATH,glove:LEATH,skirt:P.d,belt:LEATH,bones:[['string','handR',-.41,.63,.4]],face:{brow:0x5a3018,mouth:1,blush:0xef9a80}});
    M.add(sphere(20,12),STEEL,'head',{p:[0,1.66,-.01],s:[.46,.4,.45],me:.55,ro:.3,fn:function(v){if(v.y<.0)v.y=.0}});M.lof([[1.63,.4,.4],[1.64,.55,.54],[1.68,.55,.54],[1.7,.4,.4]],STEEL,'head',{me:.55,ro:.3,seg:22});M.box(0,1.9,.0,.07,.34,.74,.03,P.m,'head');
    var x=-.41;M.tub([[x,.6,-.36,.05],[x,.63,.1,.05],[x,.65,.62,.045]],WOOD,'handR');M.tub([[x-.44,.68,.36,.018],[x-.22,.69,.52,.036],[x,.69,.58,.042],[x+.22,.69,.52,.036],[x+.44,.68,.36,.018]],0x5e6a7a,'handR',{me:.4,ro:.35});M.tub([[x-.43,.69,.36,.009],[x,.7,.2,.009],[x+.43,.69,.36,.009]],0xf6f0e0,'handR',{no:1,seg:4,sub:1});M.tub([[x,.71,.2,.016],[x,.71,.72,.016]],0xd8b070,'handR',{no:1,sub:1});
    return M.build(2)};
  CFG.gar={k:.86,atk:'gun',st:1,gun:1};

  /* Capitaine du donjon : bicorne géant, moustache, tromblon à confettis */
  MK.cap=function(t){var P=TP[t],M=human({w:1.3,skin:0xf2b78e,top:P.m,sleeve:P.m,slv:.0,pant:0xf4ead6,boot:0x2a2430,glove:0xffffff,belt:0x2a2430,belly:1,bones:[['hat','head',0,1.76,0],['cape','chest',0,1.15,-.25],['cape2','cape',0,.7,-.4]],face:{y:1.5,brow:0x3a2a22,nose:0xe58f6c,ns:.075,iris:0x3a2416,mouth:1,blush:0xef9078}});
    M.box(0,.9,.36,.3,.44,.05,.02,0xfff3d8,'chest',{r:[-.05,0,0]});[-.12,0,.12].forEach(function(y){pair(function(s){M.sph(s*.1,.9+y,.395,.028,.028,.02,GOLD,'chest',{me:.5,ro:.3,no:1})})});pair(function(s,n){M.lof([[1.12,.1],[1.13,.2],[1.18,.2],[1.2,.1]].map(function(r){return [r[0],r[1],r[1],s*.4,0]}),GOLD,'arm'+n,{seg:14,me:.5,ro:.3});for(var i=0;i<6;i++){var a=(i/5-.5)*2.6;M.tub([[s*.4+s*Math.cos(a)*.18,1.13,Math.sin(a)*.18,.026],[s*.4+s*Math.cos(a)*.2,1.02,Math.sin(a)*.2,.02]],GOLD,'arm'+n,{no:1,seg:5,sub:1,me:.4,ro:.35})}});
    /* moustache */
    pair(function(s){M.tub([[0,1.39,.42,.06],[s*.15,1.37,.43,.08],[s*.32,1.42,.34,.05],[s*.42,1.54,.28,.012]],0x5a3420,'head',{seg:8,sub:4})});M.add(sphere(18,12),0x5a3420,'head',{p:[0,1.58,-.06],s:[.43,.36,.38],fn:function(v){if(v.z>.2)v.z=.2;if(v.y<-.6)v.y=-.6}});
    /* bicorne */
    M.add(extr([[-.86,.0],[-.72,.16],[-.4,.36],[-.15,.56],[0,.6],[.15,.56],[.4,.36],[.72,.16],[.86,0],[.5,-.05],[0,-.08],[-.5,-.05]],.2,.13),P.d,'hat',{p:[0,1.86,.0]});M.tub([[-.95,1.86,.2,.035],[-.6,2.12,.24,.04],[-.2,2.44,.24,.04],[0,2.5,.24,.045],[.2,2.44,.24,.04],[.6,2.12,.24,.04],[.95,1.86,.2,.035]],GOLD,'hat',{me:.5,ro:.3});M.sph(0,2.16,.25,.15,.15,.05,0xfff3d8,'hat');pauseLogo(M,0,2.16,.3,.75,P.m,'hat');M.tub([[0,2.5,0,.05],[.08,2.66,-.06,.11],[.24,2.74,-.16,.09],[.42,2.7,-.22,.02]],0xffffff,'hat',{seg:9});
    M.add(rbox(.9,1.0,.06,.03,3),P.d,'cape',{p:[0,.7,-.42],r:[.14,0,0],b2:'cape2',w:function(v){return sm(.95,.5,v.y)},fn:function(v){v.z-=.25*v.x*v.x;v.x*=1+(.45-v.y)*.25}});
    /* tromblon */
    var x=-.475;M.tub([[x,.5,-.36,.08],[x,.6,-.1,.07],[x,.65,.15,.06]],WOOD,'handR',{flat:.7});M.lof([[-.1,.05],[-.09,.09],[.5,.09],[.72,.15],[.86,.24],[.88,.24],[.86,.17],[.6,.06]],GOLD,'handR',{p:[x,.68,.12],r:[PI/2,0,0],me:.5,ro:.3,seg:14});
    return M.build(2.3)};
  CFG.cap={k:1.12,atk:'gun',st:.8,gun:1};

  /* objets des sorts (cartes et effets) */
  MK.met=function(){var M=new Mdl([['root',null,0,0,0]]);M.add(new T.IcosahedronGeometry(.62,2),0x5a3a34,'root',{p:[0,.85,0],fn:function(v){v.multiplyScalar(1+.1*Math.sin(v.x*9)*Math.cos(v.y*8+v.z*7))},ro:.95});
    for(var i=0;i<11;i++){var a=i*2.4,y=1-i/5.2,r=Math.sqrt(Math.max(.05,1-y*y));M.sph(Math.cos(a)*r*.56,.85+y*.56,Math.sin(a)*r*.56,.15,.15,.15,i%2?0xff7a1e:0xffc23a,'root',{gl:1.3,no:1})}
    for(i=0;i<9;i++){a=i/9*PI*2;var l=1.1+(i%3)*.35;M.tub([[Math.cos(a)*.42,1.1,Math.sin(a)*.42-.1,.24],[Math.cos(a)*.34+.2,1.1+l*.45,Math.sin(a)*.34-.3,.18],[Math.cos(a)*.15+.5,1.1+l,Math.sin(a)*.15-.6,.02]],i%2?0xff5a1e:0xffa52a,'root',{gl:.9,seg:7})}return M.build(3)};
  function crystal(M,x,y,z,r,h,c,o){M.add(new T.CylinderGeometry(r*.12,r,h*.35,6),c,'root',Object.assign({p:[x,y,z]},o));}
  MK.gel=function(){var M=new Mdl([['root',null,0,0,0]]);function pic(x,z,r,h,rx,rz,c){var g=skin([0,.12,.72,1].map(function(t,i){var q=[r*.55,r,r*.8,.01][i],o=[];for(var j=0;j<6;j++){var a=j/6*PI*2;o.push([Math.cos(a)*q,t*h,Math.sin(a)*q])}return o}),6).toNonIndexed();g.computeVertexNormals();M.add(g,c,'root',{p:[x,0,z],r:[rx,0,rz],gl:.22,ro:.08})}
    pic(0,0,.34,2.0,0,0,0x9fe2ff);pic(-.38,.1,.24,1.35,.1,.42,0x6cc6ff);pic(.4,.08,.25,1.45,.1,-.4,0xc4f0ff);pic(-.12,.38,.2,.95,.5,.12,0xe4f8ff);pic(.22,.36,.17,.8,.55,-.25,0x86d2ff);pic(.05,-.35,.24,1.4,-.35,0,0x5ab4f4);pic(-.62,.25,.14,.7,.3,.8,0xc4f0ff);pic(.66,.22,.14,.7,.3,-.8,0x9fe2ff);return M.build(3)};
  MK.ecl=function(){var M=new Mdl([['root',null,0,0,0]]);M.add(extr(BOLT,.1,.03),0xffe24a,'root',{p:[0,.85,.1],s:[2.9,2.9,2.2],r:[0,.15,0],gl:.75});[[0,1.85,-.1,.42],[-.45,1.78,-.05,.32],[.45,1.8,-.05,.33],[-.2,2.05,-.12,.32],[.22,2.08,-.12,.3],[-.72,1.7,-.05,.2],[.74,1.72,-.05,.2]].forEach(function(b,i){M.sph(b[0],b[1],b[2],b[3],b[3]*.86,b[3],i%2?0x8c96c4:0x6d76a6,'root',{ro:.95})});return M.build(3)};

  /* Robot ressort : une télé cabossée montée sur un gros ressort, avec des gants de boxe */
  MK.res=function(t){var P=TP[t],M=new Mdl([['root',null,0,0,0],['foot','root',0,.1,0],['spring','root',0,.14,0],['hips','root',0,.66,0],['chest','hips',0,.95,0],['head','chest',0,1.32,0],['eyes','head',0,1.62,.4],['mouth','head',0,1.42,.42],['smile','head',0,1.42,.42],['ant','head',0,1.98,0],['armR','chest',-.4,1.05,0],['foreR','armR',-.58,.92,.06],['handR','foreR',-.68,.8,.16],['armL','chest',.4,1.05,0],['foreL','armL',.58,.92,.06],['handL','foreL',.68,.8,.16]]),i,a;
    M.lof([[.0,.2],[.01,.36],[.07,.37],[.12,.24],[.15,.1]],0x3a4354,'foot',{seg:18});M.add(torus(.36,.03,6,22),P.m,'foot',{p:[0,.05,0],r:[PI/2,0,0]});
    var H=[];for(i=0;i<=34;i++){a=i/34*PI*2*3.5;H.push([Math.cos(a)*.17,.14+i/34*.5,Math.sin(a)*.17,.042])}M.tub(H,0xdfe7f0,'spring',{seg:7,sub:1,me:.65,ro:.25});
    M.lof([[.62,.1],[.63,.24],[.72,.27],[.76,.2]],0x3a4354,'hips',{seg:16});M.add(rbox(.74,.5,.52,.13,2),P.m,'chest',{p:[0,.97,0],ro:.4});M.box(0,.97,.27,.46,.3,.04,.03,0xdfe7f0,'chest',{me:.5,ro:.35});[0xff5a3c,GOLD,0x5fe07a].forEach(function(c,k){M.sph(-.12+k*.12,1.03,.3,.035,.035,.02,c,'chest',{gl:.5,no:1})});M.box(0,.91,.295,.3,.04,.02,.01,0x3a4354,'chest',{no:1});
    pair(function(s){M.sph(s*.37,1.05,0,.13,.13,.13,0xdfe7f0,s<0?'armR':'armL',{me:.55,ro:.3});var n=s<0?'R':'L',Q=[];for(i=0;i<=16;i++){a=i/16*PI*2*2.5;var u=i/16;Q.push([s*(.4+u*.26),1.05-u*.22+Math.cos(a)*.05,u*.14+Math.sin(a)*.05,.026])}M.tub(Q,0xb7c2d0,'arm'+n,{seg:6,sub:1,me:.6,ro:.3,b2:'fore'+n,w:function(v){return sm(.46,.6,Math.abs(v.x))}});
      M.sph(s*.7,.79,.2,.19,.18,.2,0xe23a2a,'hand'+n,{ro:.35});M.sph(s*.6,.86,.3,.08,.07,.09,0xc22a1c,'hand'+n,{ro:.35});M.lof([[-.05,.1],[-.04,.14],[.05,.14],[.06,.1]],0xfff3d8,'hand'+n,{p:[s*.66,.8,.02],r:[PI/2,0,0],seg:12})});
    M.lof([[1.18,.08],[1.3,.08]],0x3a4354,'head',{seg:10});M.add(rbox(.98,.74,.62,.17,2),0xf0e4c6,'head',{p:[0,1.63,-.02],ro:.45});M.add(rbox(.76,.54,.08,.09,2),0x16263a,'head',{p:[0,1.63,.29],ro:.15});pair(function(s){M.box(s*.17,1.68,.34,.13,.2,.03,.02,0x7df0ff,'eyes',{gl:1.3,no:1});M.sph(s*.5,1.63,-.02,.07,.13,.13,P.m,'head')});
    M.box(0,1.47,.34,.16,.1,.02,.01,0x7df0ff,'mouth',{gl:1.2,no:1});M.tub([[-.13,1.5,.345,.018],[0,1.45,.35,.02],[.13,1.5,.345,.018]],0x7df0ff,'smile',{gl:1.3,no:1,seg:5});
    pair(function(s){M.tub([[s*.05,1.98,-.02,.022],[s*.2,2.2,-.04,.018],[s*.28,2.36,-.06,.014]],0xb7c2d0,'ant',{seg:5,me:.5,ro:.3});M.sph(s*.29,2.39,-.06,.06,.06,.06,s<0?0xff5a3c:GOLD,'ant',{gl:.6})});M.box(0,1.63,-.36,.6,.44,.1,.05,P.d,'head');
    return M.build(2.2)};
  CFG.res={k:.9,rig:'spring',atk:'slash'};

  /* Yéti : grosse boule de fourrure, visage bleu, boule de neige à la main */
  MK.yet=function(t){var P=TP[t],F=0xeef6ff,F2=0xcfe2f5,B=0x7fb4e8,M=human({w:1.5,skin:B,top:F,sleeve:F,slv:.0,pant:F,boot:F2,cuff:F2,glove:B,hw:1.12,belly:1,bones:[['hair','head',0,1.75,-.1],['orb','handR',-.52,.5,.2]],face:{y:1.5,brow:F,angry:.2,nose:0x4f86c4,ns:.07,iris:0x2a5a9a,blush:0xa9d0f5,mouth:1}}),i,a;
    /* fourrure en mèches */
    function tuft(x,y,z,k,b,rx,ry,rz,c){M.add(tube([[0,0,0,k*.5],[0,-k*.7,k*.12,k*.36],[0,-k*1.35,k*.3,k*.02]],7,2),c,b,{p:[x,y,z],r:[rx,ry,rz],ro:.95})}
    for(var j=0;j<4;j++)for(i=0;i<11;i++){a=(i+(j%2)*.5)/11*PI*2;var R=[.4,.5,.52,.44][j],y=[1.12,.98,.82,.66][j];if(Math.cos(a)>.75&&j===0)continue;tuft(Math.sin(a)*R,y,Math.cos(a)*R*.84,.2,j<2?'chest':'hips',-.35,a,0,(i+j)%2?F:F2)}
    M.add(sphere(20,14),F,'head',{p:[0,1.6,-.07],s:[.56,.5,.48],ro:.95,fn:function(v){if(v.z>.35){v.z=.35+(v.z-.35)*.1}if(v.y<-.8)v.y=-.8}});for(i=0;i<13;i++){a=(i-6)/6*2.2;tuft(Math.sin(a)*.47,1.66+Math.cos(a)*.34,.12,.17,'head',-1.15,a*.35,-a*.95,i%2?F:F2)}
    [[-.12,2.05],[.05,2.12],[.18,2.02]].forEach(function(h,k){M.tub([[h[0],1.95,.05,.12],[h[0]*1.4,h[1]+.05,.02,.08],[h[0]*2.2,h[1]+.22,.08,.01]],k%2?F2:F,'hair',{seg:7,ro:.95})});
    pair(function(s,n){M.tub([[s*.36,1.88,-.02,.1],[s*.56,1.98,.0,.085],[s*.66,2.16,.06,.055],[s*.62,2.32,.12,.008]],function(v){return Math.sin(v.y*42)>.2?0xe0c08a:0xb98d52},'head',{seg:9,sub:4});M.tub([[s*.09,1.27,.41,.03],[s*.1,1.38,.45,.008]],0xffffff,'head',{no:1,seg:6});for(i=0;i<6;i++){a=i/6*PI*2;tuft(s*.53+Math.cos(a)*.13,.86,.02+Math.sin(a)*.13,.17,'fore'+n,-.2,PI/2-a,0,i%2?F:F2)}});
    /* écharpe du camp */
    M.lof([[1.14,.3,.28],[1.16,.46,.42],[1.26,.47,.43],[1.3,.3,.3]],P.m,'chest',{seg:18});M.add(rbox(.18,.5,.09,.035,2),P.m,'chest',{p:[.2,.98,.5],r:[-.18,0,-.12]});M.box(.17,.76,.545,.19,.05,.095,.02,0xfff3d8,'chest',{r:[-.18,0,-.12],no:1});
    M.sph(-.53,.46,.16,.25,.24,.25,0xffffff,'orb',{ro:.95});M.sph(-.45,.53,.3,.06,.05,.05,0xdceefc,'orb',{no:1});
    return M.build(2.2)};
  CFG.yet={k:1.18,atk:'slash',st:.85,heavy:1};

  /* Fourmilière : dôme de terre percé de galeries */
  MK.nid=function(t){var P=TP[t],D=t?0x7a2418:0x24386e,M=new Mdl([['root',null,0,0,0],['hips','root',0,0,0],['flag','hips',.05,1.6,0],['a1','hips',0,.62,.5],['a2','hips',-.45,.95,.2]]),i,a;
    M.lof([[0,.9,.86],[.03,.98,.92],[.3,.88,.82],[.62,.66,.62],[.95,.47,.44],[1.28,.3,.28],[1.5,.16,.15],[1.56,.03,.03]],function(v){var q=Math.sin(v.x*9+v.y*13)*Math.cos(v.z*11);return q>.25?0x9a6a40:q<-.35?0x6e4526:0x845631},'hips',{seg:24,ro:.98,fn:function(v){var q=1+.07*Math.sin(v.y*11+v.x*5)*Math.cos(v.z*7);v.x*=q;v.z*=q}});
    [[0,.5,.7,.24,'hips'],[-.5,.86,.24,.16,'hips'],[.46,.92,.26,.15,'hips'],[.1,1.2,.3,.12,'hips']].forEach(function(h){var ry=Math.atan2(h[0],h[2]);M.sph(h[0],h[1],h[2],h[3],h[3]*.95,.1,0x1c110a,h[4],{no:1,r:[-.45,ry,0]});M.add(torus(h[3],.05,7,18),0xb07e4e,h[4],{p:[h[0],h[1],h[2]],r:[-.45,ry,0],ro:.95})});
    function ant(b,x,y,z,k){M.sph(x,y,z,.17*k,.16*k,.16*k,D,b,{ro:.35});M.add(sphere(12,8),P.m,b,{p:[x,y+.05*k,z-.01],s:[.18*k,.15*k,.17*k],fn:function(v){if(v.y<0)v.y=0}});pair(function(s){M.sph(x+s*.085*k,y,z+.13*k,.055*k,.065*k,.04*k,0xffffff,b,{no:1});M.sph(x+s*.08*k,y,z+.165*k,.028*k,.036*k,.02*k,0x120c0a,b,{no:1});M.tub([[x+s*.07*k,y+.14*k,z,.018],[x+s*.15*k,y+.3*k,z+.1*k,.014],[x+s*.24*k,y+.3*k,z+.18*k,.024]],D,b,{seg:5})})}
    ant('a1',0,.53,.76,1.05);ant('a2',-.52,.88,.3,.72);
    for(i=0;i<11;i++){a=i*2.3;M.tub([[Math.sin(a)*.86,.05,Math.cos(a)*.8,.02],[Math.sin(a)*.6,.35+(i%3)*.14,Math.cos(a)*.56,.024],[Math.sin(a+.4)*.5,.6+(i%3)*.16,Math.cos(a+.4)*.48,.01]],i%2?0xc99a5e:0x5b3a1f,'hips',{no:1,seg:5})}
    [[.8,.12,.42],[-.78,.1,.5],[.66,.1,.66]].forEach(function(p,k){P2(p,k)});function P2(p,k){M.sph(p[0],p[1],p[2],.14,.1,.12,k%2?0xb9b2a4:0x9d978c,'hips',{ro:.9})}
    M.sph(.42,.72,.42,.16,.04,.1,0x6fae3c,'hips',{r:[-.6,.7,.5]});M.sph(-.3,1.2,.2,.13,.035,.08,0x8bd65a,'hips',{r:[-.5,-.6,-.6]});
    M.tub([[.05,1.45,0,.03],[.05,2.12,0,.026]],DWOOD,'flag');M.add(extr([[0,0],[.5,-.15],[0,-.32]],.03,.01),P.m,'flag',{p:[.06,2.1,0]});M.sph(.05,2.15,0,.05,.05,.05,GOLD,'flag',{me:.5,ro:.3});
    return M.build(2)};
  CFG.nid={k:.98,rig:'nest'};

  /* Horlogère : chapeau-pendule, lunettes de laiton, longue aiguille en guise de bâton */
  MK.hor=function(t){var P=TP[t],BR=0xd99a2e,M=human({w:.94,skin:0xf3c4a0,top:0x20504f,sleeve:0xf4ead6,slv:.8,pant:0x33261e,boot:0x6b4022,robe:.24,belt:0x6b4022,glove:0x6b4022,trim:BR,pouch:1,bones:[['hat','head',0,1.82,0],['hair','head',0,1.6,-.25],['hair2','hair',0,1.3,-.3],['cape','chest',0,1.15,-.2],['cape2','cape',0,.7,-.35],['orb','handR',-.43,1.72,.02],['gear','chest',0,1.15,-.35]],face:{lash:1,brow:0x7a2c1a,blush:0xef9a86,iris:0x2f8f86}}),i,a;
    function gear(b,x,y,z,R,c,rx,ry){var p=[];for(var i=0;i<40;i++){var a=i/40*PI*2,q=(i%4<2)?R:R*.8;p.push([Math.cos(a)*q,Math.sin(a)*q])}M.add(extr(p,.04,.012),c,b,{p:[x,y,z],r:[rx||0,ry||0,0],me:.55,ro:.3});M.sph(x+Math.sin(ry||0)*.03,y,z+Math.cos(ry||0)*.03,R*.3,R*.3,.03,0x5a3a22,b,{no:1})}
    M.lof([[.24,.1,.1],[.245,.36,.32],[.33,.35,.31],[.335,.1,.1]],P.m,'hips',{seg:18});M.lof([[1.0,.2,.2],[1.02,.3,.26],[1.1,.31,.27],[1.2,.17,.17]],P.m,'chest',{seg:16});for(i=0;i<4;i++)M.sph(0,.76+i*.075,.262-i*.003,.022,.022,.016,BR,'chest',{no:1,me:.55,ro:.3});gear('hips',-.2,.46,.285,.09,BR,-.15,-.55);gear('hips',.19,.52,.265,.065,0xdfe7f0,-.15,.6);
    var H=0xa8401f,H2=0xc9552a;M.add(sphere(20,14),H,'head',{p:[0,1.6,-.04],s:[.45,.41,.42],fn:function(v){if(v.z>.45&&v.y<.5)v.z=.45;if(v.y<-.55)v.y=-.55}});M.tub([[.02,1.84,.32,.07],[-.2,1.8,.34,.1],[-.38,1.62,.24,.07],[-.4,1.42,.2,.02]],H2,'head',{seg:8});M.tub([[.02,1.84,.32,.07],[.2,1.8,.34,.09],[.36,1.66,.24,.05]],H2,'head',{seg:8});M.sph(0,1.52,-.44,.2,.19,.19,H2,'hair');M.tub([[0,1.42,-.46,.13],[.04,1.15,-.5,.12],[-.02,.92,-.46,.02]],H,'hair2',{seg:9});
    /* chapeau avec une pendule */
    M.lof([[1.8,.35,.34],[1.805,.56,.53],[1.835,.57,.54],[1.86,.5,.48],[1.87,.3,.3]],0x20504f,'hat',{seg:24,fn:function(v){v.y+=.16*v.x*v.x}});M.lof([[1.82,.33,.32],[2.0,.31,.3],[2.24,.34,.33],[2.27,.3,.29],[2.25,.02,.02]],0x20504f,'hat',{seg:20});M.lof([[1.85,.2,.2],[1.855,.345,.335],[1.94,.335,.325],[1.945,.2,.2]],P.m,'hat',{seg:20});
    M.add(new T.CylinderGeometry(.19,.19,.06,24),BR,'hat',{p:[0,2.1,.33],r:[PI/2,0,0],me:.55,ro:.3});M.add(new T.CylinderGeometry(.155,.155,.07,24),0xfff8e6,'hat',{p:[0,2.1,.335],r:[PI/2,0,0],no:1});for(i=0;i<12;i+=3){a=i/12*PI*2;M.box(Math.sin(a)*.12,2.1+Math.cos(a)*.12,.373,.02,.03,.01,.004,INKC,'hat',{no:1})}M.box(0,2.145,.376,.02,.1,.01,.004,INKC,'hat',{no:1});M.box(.035,2.1,.378,.08,.018,.01,.004,0xe23a2a,'hat',{no:1});gear('hat',.27,1.95,.24,.085,0xdfe7f0,0,.8);
    /* lunettes remontées sur le front */
    pair(function(s){M.add(torus(.095,.028,7,18),BR,'head',{p:[s*.13,1.76,.385],r:[-.45,s*.3,0],me:.55,ro:.3});M.sph(s*.13,1.76,.385,.08,.08,.025,0x7fe3ff,'head',{no:1,gl:.35,ro:.1,r:[-.45,s*.3,0]})});
    M.add(rbox(.66,.86,.05,.025,3),P.d,'cape',{p:[0,.74,-.33],r:[.16,0,0],b2:'cape2',w:function(v){return sm(.95,.5,v.y)},fn:function(v){v.z-=.3*v.x*v.x;v.x*=1+(.45-v.y)*.25}});gear('gear',0,1.06,-.46,.2,BR,0,PI);
    /* bâton : grande aiguille et sablier */
    staff(M,-.42,0x7a4c26);M.add(torus(.24,.035,8,26),BR,'handR',{p:[-.43,1.72,.02],me:.55,ro:.28});M.lof([[1.55,.02],[1.56,.1],[1.6,.1],[1.71,.02],[1.73,.02],[1.84,.1],[1.88,.1],[1.89,.02]].map(function(q){return [q[0],q[1],q[1],-.43,.02]}),0x9ff0e4,'orb',{seg:12,gl:.9,ro:.1});[1.55,1.9].forEach(function(y){M.lof([[y-.02,.05],[y-.015,.13],[y+.015,.13],[y+.02,.05]].map(function(q){return [q[0],q[1],q[1],-.43,.02]}),BR,'orb',{seg:12,me:.5,ro:.3})});M.add(extr([[0,.42],[.07,.1],[.03,0],[-.03,0],[-.07,.1]],.03,.012),BR,'handR',{p:[-.43,1.95,.02],me:.5,ro:.28});
    return M.build(2.35)};
  CFG.hor={k:1.06,atk:'cast',st:.95,robe:.8,staff:1};

  /* coffres : t = 0 bois, 1 acier, 2 royal */
  MK.cof=function(t){var M=new Mdl([['root',null,0,0,0],['base','root',0,0,0],['lid','base',0,.86,-.56],['lock','lid',0,.86,.6]]),C=[{a:0x9a5f30,b:0xb87840,m:0x6f7a88,me:.55,d:0x5a341a},{a:0x3f5f96,b:0x5b80bd,m:0xd9e2ec,me:.7,d:0x22355c},{a:0x6d2fb0,b:0x8d48d8,m:0xffc62e,me:.6,d:0x3c1668}][t],W=.96,i,j;
    M.box(0,.06,0,2.04,.12,1.24,.04,C.d,'base');for(j=0;j<3;j++){[-1,1].forEach(function(s){M.box(0,.23+j*.235,s*.555,1.86,.225,.09,.03,j%2?C.a:C.b,'base');M.box(s*.915,.23+j*.235,0,.09,.225,1.1,.03,j%2?C.b:C.a,'base')})}
    M.box(0,.5,0,1.7,.66,.98,.02,0x1c120c,'base',{no:1});
    /* trésor visible quand le couvercle s'ouvre */
    for(i=0;i<34;i++){var a=i*2.4,q=Math.sqrt(i/34);M.add(new T.CylinderGeometry(.1,.1,.03,10),i%5?0xffcf3a:0xfff0a8,'base',{p:[Math.cos(a)*q*.74,.84+(1-q)*.12,Math.sin(a)*q*.4],r:[Math.sin(i*3)*.6,0,Math.cos(i*5)*.6],gl:.35,no:1,me:.4,ro:.25})}
    [-1,1].forEach(function(s){[-1,1].forEach(function(z){M.box(s*.9,.44,z*.53,.17,.84,.17,.04,C.m,'base',{me:C.me,ro:.3});[.16,.72].forEach(function(y){M.sph(s*.9,y,z*.63,.035,.035,.03,t===2?0xffffff:GOLD,'base',{no:1,me:.4,ro:.25})})});M.box(s*.42,.44,.6,.13,.84,.06,.025,C.m,'base',{me:C.me,ro:.3});M.add(torus(.13,.035,7,16),C.m,'base',{p:[s*1.0,.5,0],r:[0,PI/2,0],me:C.me,ro:.3})});
    M.box(0,.83,.585,1.94,.1,.09,.03,C.m,'base',{me:C.me,ro:.3});
    /* couvercle bombé en lattes */
    var n=7;for(i=0;i<n;i++){var u=(i+.5)/n*PI,y=.88+Math.sin(u)*.42,z=Math.cos(u)*.55;M.add(rbox(1.86,.1,.29,.03,1),i%2?C.a:C.b,'lid',{p:[0,y,z],r:[PI/2-u+0,0,0]})}
    var half=[];for(i=0;i<=10;i++){u=i/10*PI;half.push([Math.cos(u)*.53,Math.sin(u)*.4])}[-1,1].forEach(function(s){M.add(extr(half,.07,.02),C.a,'lid',{p:[s*.9,.87,0],r:[0,PI/2,0]})});M.box(0,.885,0,1.78,.03,1.04,.01,C.d,'lid',{no:1});
    [-.9,-.42,.42,.9].forEach(function(x){var P=[];for(i=0;i<=12;i++){u=i/12*PI;P.push([x,.88+Math.sin(u)*.485,Math.cos(u)*.615,.062])}M.tub(P,C.m,'lid',{sub:1,seg:8,flat:.55,me:C.me,ro:.3})});M.box(0,.9,.585,1.94,.09,.09,.03,C.m,'lid',{me:C.me,ro:.3});
    /* serrure au logo pause */
    M.box(0,.78,.68,.42,.46,.1,.07,GOLD,'lock',{me:.5,ro:.28});M.box(0,.78,.74,.3,.33,.03,.04,t===2?0xfff3d8:0x2a1d18,'lock',{no:1});pauseLogo(M,0,.78,.762,.95,t===2?C.a:GOLD,'lock',{gl:.25});
    if(t===1)[-1,1].forEach(function(s){M.add(new T.OctahedronGeometry(.09),0x5fe0ff,'base',{p:[s*.66,.47,.63],gl:.5,ro:.1})});
    if(t===2){[-1,1].forEach(function(s){M.add(new T.OctahedronGeometry(.12),0xff4f7a,'base',{p:[s*.66,.47,.63],gl:.5,ro:.1});M.add(star(.13,.06,.03),GOLD,'lid',{p:[s*.66,1.2,.42],r:[-.75,0,0],me:.4,ro:.3})});
      M.lof([[1.3,.2],[1.31,.3],[1.42,.3],[1.43,.2]],GOLD,'lid',{seg:16,me:.5,ro:.28});for(i=0;i<6;i++){a=i/6*PI*2;M.add(tube([[0,0,0,.075],[0,.26,0,.01]],6,1),GOLD,'lid',{p:[Math.sin(a)*.27,1.38,Math.cos(a)*.27],me:.5,ro:.28});M.sph(Math.sin(a)*.27,1.65,Math.cos(a)*.27,.045,.045,.045,i%2?0xff4f7a:0x5fe0ff,'lid',{gl:.4,no:1})}}
    return M.build(2.2)};

  /* ==================== ANIMATIONS ==================== */
  /* courbe par points clés [temps, valeur], transitions adoucies */
  function kf(t,K){if(t<=K[0][0])return K[0][1];for(var i=1;i<K.length;i++)if(t<K[i][0]){var a=K[i-1],b=K[i],u=(t-a[0])/(b[0]-a[0]);u=u*u*(3-2*u);return a[1]+(b[1]-a[1])*u}return K[K.length-1][1]}
  /* A : état de l'acteur { t horloge, ph phase de marche, sp vitesse 0..1, at temps depuis le début du coup, hit, yv vitesse de rotation, win, emo } */
  function rot(b,x,y,z){if(b)b.rotation.set(x,y||0,z||0)}
  function breathe(A,B){var t=A.t;if(B.eyes){var bl=(t+A.sd*3)%3.4;B.eyes.scale.y=bl<.12?.12+Math.abs(bl-.06)*14:1;if(A.at<.5&&A.at>.05)B.eyes.scale.y=.75}if(B.mouth){var o=A.mo!=null?A.mo:(A.at<.45?1:0);B.mouth.scale.set(o?1:.001,o||.001,o?1:.001);if(B.smile){var q=o?.001:1;B.smile.scale.set(q,q,q)}}}
  function biped(A,B,c){var t=A.t+A.sd,p=A.ph*(c.st||1),w=A.sp,hv=c.heavy||0,s=Math.sin(p),co=Math.cos(p),id=1-w,at=A.at,L=(c.robe?.55:.85)*(hv?.75:1);
    var bob=Math.abs(co)*.07*w*(c.bounce||1)+Math.sin(t*2.2)*.012*id;
    B.hips.position.y=B.hips.r0.y+bob+(c.hover?c.hover+Math.sin(t*2)*.05:0);
    rot(B.hips,.06*w,s*.16*w,co*.05*w*(1+hv*.6));rot(B.chest,.1*w+Math.sin(t*2.2)*.02,-s*.3*w,-co*.06*w*(1+hv*.6));rot(B.head,-.12*w-.06,s*.12*w+Math.sin(t*.7)*.18*id,Math.sin(t*1.1)*.03*id);
    rot(B.legR,s*L*w,0,0);rot(B.legL,-s*L*w,0,0);rot(B.shinR,Math.max(0,-co)*1.15*w,0,0);rot(B.shinL,Math.max(0,co)*1.15*w,0,0);
    var aR=[-s*.75*w,0,-.12-.03*Math.sin(t*2.2)*id],aL=[s*.75*w,0,.12+.03*Math.sin(t*2.2)*id],fR=-.35-.25*w,fL=-.35-.25*w,hR=[0,0,0],hL=[0,0,0];
    if(c.shield){aL=[-.45+s*.12*w,-.15,.35];fL=-1.0}
    if(c.staff){aR=[-.42+s*.12*w,0,-.2];fR=-.55;hR=[.97-s*.12*w,0,.2]}
    if(c.spear){aR=[-.25+s*.18*w,0,-.22];fR=-.9;hR=[1.15-.55*id-s*.18*w-.35,0,.1];if(id>.5)hR[0]=lerp(hR[0],-.35,id*.8);aL=[-.5,-.1,.3];fL=-.9}
    if(c.gun){aR=[-.35,.0,-.05];fR=-.85;hR=[1.1+s*.05*w,.35,0];aL=[-.75,-.55,.1];fL=-.75}
    if(c.atk==='bow'){aL=[-.45+s*.2*w,0,.18];fL=-.35;hL=[.4,0,-.1]}
    var bx=0,by=0,cx=0,fwd=0,fRz=0,lv=null;
    if(at<1.2){switch(c.atk){
      case 'slash':aR=[aR[0]+kf(at,[[0,0],[.13,-2.7],[.21,-1.0],[.3,-.2],[.55,0]]),kf(at,[[0,0],[.13,.3],[.24,-.5],[.55,0]]),aR[2]+kf(at,[[0,0],[.13,-.35],[.24,.3],[.55,0]])];fR+=kf(at,[[0,0],[.13,-.9],[.22,.3],[.55,0]]);hR=[kf(at,[[0,0],[.13,-.4],[.22,1.0],[.36,.9],[.55,0]]),0,0];
        cx=kf(at,[[0,0],[.13,-.22],[.22,.36],[.55,0]]);by=kf(at,[[0,0],[.13,-.55],[.23,.5],[.55,0]]);bx=kf(at,[[0,0],[.13,.05],[.2,.06],[.5,0]]);fwd=kf(at,[[0,0],[.13,-.08],[.21,.18],[.5,0]]);if(!c.shield)aL[0]+=kf(at,[[0,0],[.13,.6],[.24,-.5],[.55,0]]);break;
      case 'thrust':aR=[kf(at,[[0,aR[0]],[.14,.35],[.21,-1.25],[.32,-1.2],[.6,aR[0]]]),0,-.15];fR=kf(at,[[0,fR],[.14,-1.75],[.21,-.12],[.32,-.15],[.6,fR]]);lv=['handR',kf(at,[[0,0],[.1,1],[.36,1],[.6,0]]),0,0,0];by=kf(at,[[0,0],[.14,-.6],[.21,.55],[.6,0]]);cx=kf(at,[[0,0],[.14,-.1],[.21,.28],[.6,0]]);fwd=kf(at,[[0,0],[.14,-.14],[.21,.34],[.32,.3],[.6,0]]);break;
      case 'bow':{var dr=kf(at,[[0,0],[.06,0],[.19,1],[.235,1],[.255,0]]),hold=kf(at,[[0,0],[.09,1],[.5,1],[.8,0]]);by=-.95*hold;aL=[lerp(aL[0],-1.5,hold),0,lerp(aL[2],.95,hold)];fL=lerp(fL,-.04,hold);lv=['handL',hold,-.04,0,0];
        aR=[lerp(aR[0],-1.5,hold),0,lerp(aR[2],lerp(.8,-.75,dr),hold)];fR=lerp(fR,-.05,hold);fRz=lerp(.15,2.15,dr)*hold;if(B.string)B.string.position.z=B.string.r0.z-.42*dr;if(B.arrow){B.arrow.position.z=B.arrow.r0.z-.42*dr;B.arrow.scale.setScalar(at>.24&&at<.62?.001:1)}cx=kf(at,[[.23,0],[.27,-.08],[.5,0]]);break}
      case 'cast':aR=[aR[0]+kf(at,[[0,0],[.16,-1.35],[.26,-.75],[.4,-.7],[.75,0]]),0,aR[2]];fR+=kf(at,[[0,0],[.16,-.45],[.26,.5],[.4,.5],[.75,0]]);hR=[hR[0]+kf(at,[[0,0],[.16,1.1],[.26,.95],[.4,.9],[.75,0]]),0,hR[2]];aL[0]+=kf(at,[[0,0],[.16,.5],[.26,-1.5],[.42,-1.4],[.75,0]]);by=kf(at,[[0,0],[.16,.45],[.26,-.25],[.75,0]]);cx=kf(at,[[0,0],[.16,-.25],[.26,.25],[.75,0]]);bx=kf(at,[[0,0],[.2,.14],[.28,0]]);break;
      case 'gun':{var ai=kf(at,[[0,0],[.1,1],[.6,1],[.95,0]]),kc=kf(at,[[.17,0],[.2,1],[.5,0]]);aR=[lerp(aR[0],-1.3,ai)-.12*kc,0,lerp(aR[2],-.05,ai)];fR=lerp(fR,-.25,ai)-.3*kc;lv=['handR',ai,-.32*kc,0,0];aL=[lerp(aL[0],-1.35,ai)-.2*kc,lerp(aL[1],-.65,ai),.1];fL=lerp(fL,-.35,ai);cx=-.22*kc;fwd=-.16*kc;by=0;break}
      case 'pound':{var up=kf(at,[[0,0],[.2,1],[.32,-.1],[.5,-.05],[.9,0]]);aR=[-3.0*Math.max(0,up)-kf(at,[[.2,0],[.32,.95],[.5,.8],[.9,0]]),0,-.1];aL=[aR[0],0,.1];fR=fL=-.35-.3*Math.max(0,up);cx=kf(at,[[0,0],[.2,-.38],[.32,.6],[.5,.5],[.9,0]]);bx=kf(at,[[0,0],[.2,.12],[.32,-.12],[.9,0]]);break}
    }}
    /* au repos : il change d'appui, regarde autour de lui et joue avec son arme de temps en temps */
    if(!A.win&&at>1.2&&id>.6){var cyc=(t+A.sd*2)%7.5,g=kf(cyc,[[0,0],[.45,1],[1.15,1],[1.6,0]])*id,g2=kf(cyc,[[3.6,0],[4,1],[5,1],[5.4,0]])*id;by+=.16*Math.sin(t*.55)*id-.25*g2;cx-=.1*g;bx+=.05*Math.max(0,Math.sin(cyc*7))*g;
      if(c.atk==='slash'||c.atk==='thrust'){aR[0]-=(c.spear?.25:1.5)*g;hR[0]+=Math.sin(cyc*11)*.35*g}else if(c.staff){aR[0]-=.45*g;hR[0]+=.3*g;aL[0]-=1.1*g;aL[2]+=.5*g}else if(c.atk==='bow')aL[0]-=.35*g;else if(c.gun)aR[0]-=.15*g;aL[2]+=.25*g2;fL-=.5*g2}
    if(A.hit>0){var hk=Math.min(1,A.hit/.14);cx-=.32*hk;fwd-=.08*hk;aL[2]+=.35*hk;aR[2]-=.25*hk}
    if(A.win){var j=Math.abs(Math.sin(t*6));bx+=j*.22;aR=[-2.7,0,-.35-.25*Math.sin(t*12)];aL=[-2.7,0,.35+.25*Math.sin(t*12)];fR=fL=-.2;if(c.staff||c.spear||c.gun)hR=[1.4,0,0]}
    B.chest.rotation.x+=cx;B.chest.rotation.y+=by;B.head.rotation.y-=by*.8;B.head.rotation.x-=cx*.7;B.hips.position.y+=bx;B.root.position.z=B.root.r0.z+fwd;
    if(fwd>0){B.legL.rotation.x-=fwd*1.4;B.legR.rotation.x+=fwd*1.2}
    rot(B.armR,aR[0],aR[1],aR[2]);rot(B.armL,aL[0],aL[1],aL[2]);rot(B.foreR,fR,0,fRz);rot(B.foreL,fL);rot(B.handR,hR[0],hR[1],hR[2]);rot(B.handL,hL[0],hL[1],hL[2]);if(lv)level(B[lv[0]],lv[1],lv[2],lv[3],lv[4]);
    /* tissus, cheveux et chapeaux qui suivent avec du retard */
    var yv=clamp(A.yv||0,-6,6)*.06,wv=Math.sin(t*5),sw=.35*w;
    if(B.cape){rot(B.cape,.12+sw+wv*.05*w-cx*.4,-yv,yv*.6);rot(B.cape2,.1+sw*.9+Math.sin(t*5-1)*.1*(w+.2),-yv,0)}
    if(B.scarf){rot(B.scarf,.05+sw*1.2+wv*.06,-yv*1.4,yv);if(B.scarf2)rot(B.scarf2,.1*Math.sin(t*6-1)*(w+.3),-yv+Math.sin(t*5)*.15,0)}
    if(B.hair)rot(B.hair,sw*.35+wv*.02,-yv*.6,yv*.4);if(B.hair2)rot(B.hair2,sw*.8+Math.sin(t*3-1)*.07,-yv,0);
    if(B.hat){rot(B.hat,-.05*w+Math.sin(p*2)*.05*w-cx*.2,0,Math.sin(p*2)*.03*w);if(B.hat2)rot(B.hat2,-.18*w+Math.sin(p*2-1)*.13*w+wv*.03,0,Math.sin(t*2)*.07-yv*.6);if(B.hat3)rot(B.hat3,Math.sin(p*2-1.8)*.2*w,0,Math.sin(t*2-1)*.12)}
    if(B.beard)rot(B.beard,.05-.18*w+Math.sin(p*2-.6)*.12*w-cx*.3,0,Math.sin(t*1.6)*.04+s*.08*w);
    if(B.braid){rot(B.braid,-sw*.3+Math.sin(p*2)*.12*w,0,Math.sin(t*2)*.05+yv);rot(B.braid2,Math.sin(p*2-1)*.2*w,0,Math.sin(t*2-1)*.09+yv)}
    if(B.plume){rot(B.plume,Math.sin(p*2)*.06*w,0,0);rot(B.plume2,.15*w+Math.sin(p*2-1)*.18*w+Math.sin(t*3)*.05,-yv*2,0)}
    if(A.id==='yet'&&B.orb){B.orb.scale.setScalar(at<.21?1:at<.75?.001:Math.min(1,(at-.75)/.35+.001))}
    if(B.tuft)rot(B.tuft,Math.sin(p*2-.7)*.16*w-cx*.4,0,Math.sin(t*3)*.05);
    if(B.orb&&c.staff){var pk=at<.5?1+.7*Math.sin(clamp(at/.4,0,1)*PI):1+.06*Math.sin(t*4);B.orb.scale.setScalar(pk);if(B.gear)B.gear.rotation.z=t*.8;if(A.id==='hor')rot(B.orb,0,t*1.6,0);if(A.id==='nec')rot(B.orb,Math.sin(t*3)*.15+s*.25*w,0,Math.sin(t*2.3)*.12)}}
  /* oriente une main dans le repère du personnage (l'arme reste bien droite quoi que fassent les bras) */
  var _a=new T.Quaternion(),_b=new T.Quaternion(),_ee=new T.Euler();
  function level(b,k,x,y,z){_a.identity();for(var p=b.parent;p&&p.name!=='root'&&p.isBone;p=p.parent)_a.premultiply(p.quaternion);_a.invert().multiply(_b.setFromEuler(_ee.set(x,y,z)));b.quaternion.slerp(_a,k)}
  function lerp(a,b,k){return a+(b-a)*k}
  var RIG={
    quad:function(A,B){var t=A.t+A.sd,p=A.ph*1.15,w=A.sp,at=A.at,s=Math.sin(p),id=1-w;var g=function(o){return Math.sin(p+o)};
      B.hips.position.y=B.hips.r0.y+Math.max(0,Math.sin(p*2+.6))*.13*w+Math.sin(t*2)*.012*id;rot(B.hips,Math.sin(p*2)*.1*w,0,0);rot(B.chest,-Math.sin(p*2)*.12*w,0,0);
      [['fR',0],['fL',.5],['bR',2.7],['bL',3.2]].forEach(function(q){var r=g(q[1]*1);rot(B[q[0]],r*.85*w);rot(B[q[0].charAt(0)+'2'+q[0].charAt(1)],(q[0].charAt(0)==='f'?1:-1)*Math.max(0,-Math.cos(p+q[1]))*1.0*w)});
      rot(B.neck,.25*w+Math.sin(p*2)*.1*w+Math.sin(t*1.6)*.04*id+kf(at,[[0,0],[.14,-.55],[.22,.75],[.34,.6],[.6,0]]),Math.sin(t*.8)*.15*id,0);rot(B.head,.15*w+kf(at,[[0,0],[.14,-.2],[.22,.35],[.6,0]]),0,0);B.root.position.z=kf(at,[[0,0],[.14,-.28],[.22,.36],[.6,0]]);if(at<.6)B.root.rotation.x=kf(at,[[0,0],[.14,-.22],[.22,.1],[.6,0]]);
      rot(B.tail,.3+Math.sin(t*9)*.1,Math.sin(t*9)*.4,0);rot(B.flag,.12*w+Math.sin(p*2)*.05*w,0,Math.sin(t*2)*.03);if(A.win){B.root.rotation.x=-.35*Math.abs(Math.sin(t*4));B.root.position.y=.15*Math.abs(Math.sin(t*4))}},
    ant:function(A,B){var t=A.t+A.sd,p=A.ph*1.7,w=A.sp,at=A.at;B.hips.position.y=B.hips.r0.y+Math.abs(Math.sin(p*2))*.04*w;rot(B.hips,0,Math.sin(p)*.08*w,0);
      for(var i=0;i<3;i++){var a=(i%2?PI:0);rot(B['l'+i+'R'],0,Math.sin(p+a)*.45*w,-Math.max(0,Math.cos(p+a))*.4*w);rot(B['l'+i+'L'],0,-Math.sin(p+a+PI)*.45*w,Math.max(0,Math.cos(p+a+PI))*.4*w)}
      rot(B.head,Math.sin(t*3)*.05+kf(at,[[0,0],[.1,-.5],[.17,.4],[.4,0]]),Math.sin(t*1.3)*.2*(1-w),0);rot(B.tail,.1*Math.sin(t*4)-.1,0,0);B.root.position.z=kf(at,[[0,0],[.1,-.1],[.17,.25],[.4,0]]);if(A.win)B.root.position.y=.2*Math.abs(Math.sin(t*7+A.sd))},
    ball:function(A,B){var t=A.t+A.sd,w=A.sp;B.ball.rotation.x=A.ph*.9*1;B.hips.position.y=B.hips.r0.y+Math.abs(Math.sin(A.ph*.9))*.06*w;rot(B.fuse,0,0,Math.sin(t*8)*.1);var k=1+.05*Math.sin(t*14);B.hips.scale.set(k,2-k,k);rot(B.hips,0,0,Math.sin(t*9)*.04)},
    gun:function(A,B){var at=A.at;B.tube.position.z=B.tube.r0.z-kf(at,[[.16,0],[.2,.3],[.55,0]]);rot(B.tube,-.12-kf(at,[[.16,0],[.2,.14],[.5,0]]),0,0);B.gun.position.z=B.gun.r0.z-kf(at,[[.17,0],[.23,.12],[.6,0]]);var q=kf(at,[[0,0],[.12,.09],[.19,-.1],[.35,0]]);B.gun.scale.set(1+q,1-q*.6,1-q)},
    wall:function(A,B){rot(B.hips,A.hit>0?Math.sin(A.t*60)*.03:0,0,A.hit>0?Math.sin(A.t*50)*.05:0)},
    /* ressort : il se tasse puis bondit ; pas de jambes, tout passe par l'étirement */
    spring:function(A,B){var t=A.t+A.sd,p=A.ph*.62,w=A.sp,at=A.at,u=Math.abs(Math.sin(p)),id=1-w,h=u*w*.95+kf(at,[[0,0],[.1,-.18],[.19,.45],[.3,0],[.45,0]]),sq=(1-u)*w*.3-Math.sin(t*4)*.05*id;if(A.win)h+=Math.abs(Math.sin(t*5.5))*.8;
      B.root.position.y=Math.max(0,h);var c=clamp(1-sq+Math.min(.35,Math.max(0,h)*.35),.45,1.4);B.spring.scale.set(1,c,1);B.hips.position.y=B.hips.r0.y+(c-1)*.5;rot(B.hips,.16*w+kf(at,[[0,0],[.12,-.2],[.2,.45],[.45,0]]),Math.sin(t*1.3)*.12*id,Math.sin(t*2)*.05);rot(B.head,-.1*w,Math.sin(t*.8)*.25*id,Math.sin(t*4+1)*.05);rot(B.ant,Math.sin(t*9)*.12,0,Math.sin(t*7)*.14);
      var g=Math.sin(t*4)*.1;rot(B.armR,-.35+g+kf(at,[[0,0],[.12,.7],[.2,-1.25],[.45,0]]),kf(at,[[0,0],[.2,.4],[.45,0]]),-.1);rot(B.armL,-.35-g+kf(at,[[.1,0],[.2,.5],[.3,-1.25],[.55,0]]),kf(at,[[.1,0],[.3,-.4],[.55,0]]),.1);rot(B.foreR,-.2);rot(B.foreL,-.2);var e=1+kf(at,[[0,0],[.2,.5],[.45,0]]);B.handR.scale.setScalar(e);B.handL.scale.setScalar(1+kf(at,[[.1,0],[.3,.5],[.55,0]]));if(A.win){B.armR.rotation.x=B.armL.rotation.x=-2.4}},
    nest:function(A,B){var t=A.t+A.sd,g=kf(A.at,[[0,0],[.12,.09],[.25,-.06],[.5,0]]);B.hips.scale.set(1-g*.6,1+g,1-g*.6);rot(B.flag,0,Math.sin(t*3)*.35,Math.sin(t*2)*.05);var a=Math.sin(t*1.7),b=Math.sin(t*1.3+2);B.a1.position.z=B.a1.r0.z+Math.min(.1,a*.35);B.a1.position.y=B.a1.r0.y+Math.min(0,a*.12);rot(B.a1,0,Math.sin(t*2.6)*.35,0);B.a2.position.z=B.a2.r0.z+Math.min(.05,b*.3);rot(B.a2,0,Math.sin(t*2.1+1)*.4,0)},
    dragon:function(A,B){var t=A.t+A.sd,w=A.sp,at=A.at,f=t*(6.4+w*1.6),s=Math.sin(f);
      B.hips.position.y=B.hips.r0.y-s*.1;rot(B.hips,.1+.18*w+Math.sin(f)*.03,0,clamp(A.yv||0,-5,5)*-.05);rot(B.chest,-.05,0,0);
      ['R','L'].forEach(function(n){var d=n==='R'?1:-1;rot(B['wing'+n],.05,d*Math.cos(f)*.2,-d*(s*.78+.1));rot(B['wing2'+n],0,d*(.15+Math.cos(f)*.2),-d*(Math.sin(f-1.05)*.72-.12))});
      rot(B.neck,-.1+Math.sin(f+.8)*.05+kf(at,[[0,0],[.18,-.6],[.28,.5],[.6,.42],[.85,0]]),Math.sin(t*.9)*.12*(1-w),0);rot(B.head,.12+kf(at,[[0,0],[.18,-.25],[.28,-.1],[.6,-.1],[.85,0]]),Math.sin(t*.9)*.15*(1-w),0);
      var o=kf(at,[[.1,0],[.24,1],[.6,1],[.8,0]]);if(A.mo!=null)o=A.mo;rot(B.mouth,.55*o,0,0);B.mouth.scale.set(1,1,1);rot(B.tail,-.1+Math.sin(t*2.4)*.15,Math.sin(t*1.9)*.25,0);rot(B.tail2,Math.sin(t*2.4-.9)*.22,Math.sin(t*1.9-.9)*.35,0);rot(B.tail3,Math.sin(t*2.4-1.7)*.25,Math.sin(t*1.9-1.7)*.4,0);
      rot(B.legR,.75+Math.sin(f)*.08,0,0);rot(B.legL,.75+Math.sin(f+.5)*.08,0,0);rot(B.armR,.2+Math.sin(t*3)*.1,0,0);rot(B.armL,.2+Math.sin(t*3+1)*.1,0,0);if(A.win)B.root.rotation.y+=0},
    ghost:function(A,B){var t=A.t+A.sd,w=A.sp,at=A.at;B.hips.position.y=B.hips.r0.y+.12+Math.sin(t*2.6)*.07;rot(B.hips,.1+.38*w,0,Math.sin(t*1.7)*.05);rot(B.chest,.05*w,0,0);rot(B.head,-.12-.3*w,Math.sin(t*.8)*.2*(1-w),0);rot(B.tail,.15+.5*w+Math.sin(t*3)*.12,Math.sin(t*2)*.12,0);rot(B.tail2,.2+.35*w+Math.sin(t*3-1)*.25,Math.sin(t*2-1)*.2,0);
      var a=[-.55-.2*w,0,-.3],b=[-.55-.2*w,0,.3];a[0]+=kf(at,[[0,0],[.13,-1.9],[.21,-.2],[.4,0]]);a[1]+=kf(at,[[0,0],[.13,.6],[.21,-.9],[.45,0]]);b[0]+=kf(at,[[.1,0],[.22,-1.9],[.3,-.2],[.5,0]]);b[1]+=kf(at,[[.1,0],[.22,-.6],[.3,.9],[.55,0]]);
      rot(B.armR,a[0]+Math.sin(t*2.2)*.06,a[1],a[2]);rot(B.armL,b[0]+Math.sin(t*2.2+1)*.06,b[1],b[2]);rot(B.foreR,-.5);rot(B.foreL,-.5);rot(B.handR,.35);rot(B.handL,.35);B.chest.rotation.y=kf(at,[[0,0],[.13,-.7],[.22,.6],[.32,-.4],[.55,0]]);B.root.position.z=kf(at,[[0,0],[.13,-.1],[.21,.35],[.32,.3],[.55,0]]);if(A.win)B.root.rotation.y=t*5}
  };
  function pose(id,A,B){var c=CFG[id];if(B.root){B.root.rotation.set(0,0,0);B.root.position.set(0,0,0)}if(c&&c.rig)RIG[c.rig](A,B,c);else if(B.legR)biped(A,B,c||{});breathe(A,B);if(A.emo)A.emo(A,B)}

  /* géométries gardées en mémoire (une par personnage et par camp) */
  var CA={};
  function geo(id,t){var k=id+(t||0);if(!CA[k]){var keep=null,mk=MK[id],bd=Mdl.prototype.build;Mdl.prototype.build=function(h){keep=this.B;return bd.call(this,h)};try{var g=mk(t||0)}finally{Mdl.prototype.build=bd}CA[k]={g:g,b:keep||BIP}}return CA[k]}
  /* crée le maillage articulé ; mat et contour fournis par le moteur de rendu */
  function make(id,t,mat,out){var G=geo(id,t),bones=[],B={},m=new T.SkinnedMesh(G.g,mat),R=null;
    G.b.forEach(function(d){var b=new T.Bone(),pa=d[1]?G.b.filter(function(x){return x[0]===d[1]})[0]:null;b.name=d[0];b.position.set(d[2]-(pa?pa[2]:0),d[3]-(pa?pa[3]:0),d[4]-(pa?pa[4]:0));b.r0=b.position.clone();B[d[0]]=b;bones.push(b);if(pa)B[d[1]].add(b);else R=b});
    m.add(R);m.updateMatrixWorld(true);var sk=new T.Skeleton(bones);m.bind(sk,new T.Matrix4());m.frustumCulled=false;var o=null;if(out){o=new T.SkinnedMesh(G.g,out);o.bind(sk,new T.Matrix4());o.frustumCulled=false;m.add(o)}
    return {mesh:m,out:o,B:B,sk:sk}}
  window.TWP={LITE:LITE,reg:function(id,fn,cfg){MK[id]=fn;if(cfg)CFG[id]=cfg},pauseLogo:pauseLogo,lerp:lerp,rot:rot,TP:TP,CFG:CFG,make:make,geo:geo,pose:pose,kf:kf,sm:sm,Mdl:Mdl,loft:loft,tube:tube,rbox:rbox,extr:extr,sphere:sphere,torus:torus,rock:rock,skin:skin,star:star,BOLT:BOLT,ids:Object.keys(MK),GOLD:GOLD};
})();

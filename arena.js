/* Pixel Pause — Fight Arena : FPS joueurs contre joueurs, avec les armes de Zone Morte (PP.fpsKit).
   Contre des bots qui savent jouer (4 niveaux : ils se déplacent, visent, se mettent à couvert, esquivent),
   en duel 1 contre 1, ou en salon : Free For All, Battle Royale sans zone, Gun Game.
   Réglages : condition de victoire, nombre de kills, durée, nombre de joueurs, bots, armes, carte.
   En salon : chaque joueur gère sa propre vie et ses tirs ; le chef du salon fait vivre les bots, tient le chrono et annonce la fin. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  if(!window.PP||!PP.arcade)return;
  var sfx=PP.sfx,ag=PP.ag,esc=PP.esc,A=null,BOX=[],NAV=null;
  var GRAV=22,JV=7.6,WALK=6,SPRINT=8.8,CROUCH=3.2,R=.36,EYE=1.62,EYEC=1.12,FOV=78,LIM=31;
  function rng(s){s=s>>>0||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
  var LEG=!!window.PP_LEGER,D3=PP.D3,M3=PP.murs;
  function lam(c,o){return LEG?new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})):new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{}))}
  function now(){return performance.now()}
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function angDiff(a,b){var d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d}

  /* ---------- armes (modèles et cadence de Zone Morte, dégâts réglés pour le joueur contre joueur) ---------- */
  var WL=['pistol','magnum','revolver','smg','pdw','rifle','carbine','bullpup','shotgun','autoshot','dmr','hunter','sniper','lmg','launcher'];
  /* [dégâts, multiplicateur tête, portée sans perte] */
  var PVP={pistol:[26,1.6,22],magnum:[52,1.7,30],revolver:[60,1.7,30],smg:[17,1.5,14],pdw:[18,1.5,14],rifle:[24,1.6,38],carbine:[29,1.6,36],bullpup:[25,1.6,34],shotgun:[14,1.3,7],autoshot:[11,1.3,6],dmr:[46,1.8,60],hunter:[72,2,80],sniper:[105,2.2,140],lmg:[23,1.5,36],launcher:[115,1,0]};
  var GGL=['pistol','magnum','smg','pdw','carbine','rifle','bullpup','shotgun','autoshot','lmg','dmr','hunter','sniper','launcher','knife'];
  /* distance de combat préférée des bots selon l'arme */
  var PREF={pistol:13,magnum:16,revolver:16,smg:10,pdw:10,rifle:20,carbine:20,bullpup:17,shotgun:5,autoshot:5,dmr:28,hunter:30,sniper:38,lmg:20,launcher:16,knife:0};
  var WD={};
  function wd(k){if(WD[k])return WD[k];
    if(k==='knife')return WD[k]={k:'knife',n:'Couteau',dmg:60,hm:1,rng:2,rate:.5,mag:1,auto:false,rel:0,pel:1,spread:0,zoom:FOV,kick:0,melee:true,sight:0};
    var g=PP.fpsKit.GUNS[k]||PP.fpsKit.GUNS.pistol,p=PVP[k]||[g.dmg,1.5,30];
    return WD[k]={k:k,n:g.n,dmg:p[0],hm:p[1],rng:p[2],rate:Math.max(.05,g.rate),mag:g.mag,auto:!!g.auto,rel:Math.min(2.6,g.rel),pel:g.pel||1,spread:g.spread,zoom:g.zoom,kick:g.kick,sight:g.sight,grip:g.grip,hg:g.hg,boom:!!g.boom,scope:k==='sniper'||k==='hunter'}}

  /* ---------- réglages ---------- */
  var MAPS={entrepot:'Entrepôt',quartier:'Quartier',usine:'Usine'};
  var DIFF={
    facile   :{n:'Facile',   react:.8, err:.17,focus:1.3,turn:3.4,snap:5, fov:1.7,view:42,head:.05,strafe:.35,jump:0,  cover:0, hear:16,burst:3,tap:.28,dodge:.05,spd:.82},
    normal   :{n:'Normal',   react:.48,err:.095,focus:2.2,turn:6,  snap:8, fov:2.1,view:58,head:.15,strafe:.7, jump:.05,cover:32,hear:26,burst:5,tap:.16,dodge:.2, spd:.92},
    difficile:{n:'Difficile',react:.3, err:.06,focus:3.4,turn:9,  snap:11,fov:2.6,view:75,head:.3, strafe:1,  jump:.14,cover:45,hear:36,burst:6,tap:.09,dodge:.4, spd:1},
    expert   :{n:'Expert',   react:.18,err:.035,focus:5,  turn:13, snap:15,fov:3.1,view:95,head:.45,strafe:1,  jump:.25,cover:55,hear:48,burst:8,tap:.05,dodge:.6, spd:1.04}};
  var OPD={v:'ffa',win:'kills',kills:10,time:5,n:6,bots:2,diff:'normal',map:'entrepot',arms:WL.slice()};
  function loadOP(){var o={};try{o=JSON.parse(localStorage.getItem(PP.key('fa-opts')))||{}}catch(e){}o=Object.assign({},OPD,o);if(!Array.isArray(o.arms)||!o.arms.length)o.arms=WL.slice();o.arms=o.arms.filter(function(k){return WL.indexOf(k)>=0});if(!o.arms.length)o.arms=WL.slice();if(!MAPS[o.map])o.map='entrepot';if(!DIFF[o.diff])o.diff='normal';return o}
  var OP=loadOP();
  function saveOP(){try{localStorage.setItem(PP.key('fa-opts'),JSON.stringify(OP))}catch(e){}}
  var BOTN=['Rayan','Inès','Yanis','Lina','Sami','Nora','Kenzo','Maya','Ilyes','Jade','Bilal','Zoé','Hugo','Sofia','Adam','Léa','Nassim','Chloé','Mehdi','Sarah'];

  /* ---------- style (dans l'esprit du site : papier crème, encre noire, rouge, Anton + IBM Plex Mono, bords nets) ---------- */
  var CSS='#arena-ov{justify-content:safe center;overflow:auto}'+
    '.fa-opts{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;max-width:780px;width:100%;text-align:left;margin:0 auto}.fa-opts .sn-opt{gap:4px}.fa-opts .sn-opt.full{grid-column:1/-1}.fa-opts .sn-opt span{min-width:80px}.fa-opts .sn-opt button{padding:4px 7px}.fa-opts .sn-opt button.off{opacity:.4;text-decoration:line-through}.fa-opts .sn-opt.dis{opacity:.35;pointer-events:none}@media(max-width:760px){.fa-opts{grid-template-columns:1fr}}'+
    '.fa-ui{position:absolute;inset:0;pointer-events:none;z-index:4;color:#f1ece2;font:700 12px "IBM Plex Mono",monospace;overflow:hidden}'+
    '.fa-cross{position:absolute;left:50%;top:50%;width:0;height:0}.fa-cross i{position:absolute;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.55)}.fa-cross i.v{width:2px;height:8px;left:-1px}.fa-cross i.h{height:2px;width:8px;top:-1px}.fa-cross b{position:absolute;left:-1px;top:-1px;width:2px;height:2px;background:#e2361b}'+
    '.fa-hit{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;opacity:0;color:#fff}.fa-hit i{position:absolute;width:2px;height:8px;background:currentColor;left:12px;box-shadow:0 0 0 1px rgba(0,0,0,.4)}.fa-hit i:nth-child(1){top:0;transform:rotate(-45deg) translate(-6px,0)}.fa-hit i:nth-child(2){top:0;transform:rotate(45deg) translate(6px,0)}.fa-hit i:nth-child(3){bottom:0;transform:rotate(45deg) translate(-6px,0)}.fa-hit i:nth-child(4){bottom:0;transform:rotate(-45deg) translate(6px,0)}'+
    '.fa-top{position:absolute;left:50%;top:10px;transform:translateX(-50%);display:flex;gap:6px;align-items:stretch}.fa-top>div{background:rgba(20,18,16,.82);padding:5px 10px;display:flex;align-items:center;gap:8px;white-space:nowrap}.fa-top b{font:400 22px Anton,Impact,sans-serif;letter-spacing:.02em}.fa-top .goal{font-size:11px;opacity:.85}'+
    '.fa-feed{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;align-items:flex-end;gap:4px}.fa-feed div{background:rgba(20,18,16,.8);padding:4px 8px;font-size:11px}.fa-feed div.me{border-left:3px solid #e2361b}.fa-feed em{font-style:normal;color:#f3c623;margin:0 6px}'+
    '.fa-slots{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:6px}.fa-slots:has(.fa-slot:nth-child(9)){width:min(94%,760px);flex-wrap:wrap;justify-content:center;gap:4px}.fa-slots:has(.fa-slot:nth-child(9)) .fa-slot{width:52px!important;height:36px!important}.fa-slot{position:relative;box-sizing:border-box;width:clamp(64px,9vw,88px);height:clamp(48px,6.6vw,62px);background:rgba(20,18,16,.72);border:2px solid rgba(241,236,226,.25);display:flex;align-items:center;justify-content:center;transition:transform .15s,border-color .15s,background .15s;--t:#9b9384}.fa-slot:after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--t)}.fa-slot.t1{--t:#5fc95a}.fa-slot.t2{--t:#a46cf0}.fa-slot.t3{--t:#e8b531}.fa-slot.t4{--t:#ff7a1a}.fa-slot svg{width:78%;height:auto;fill:#f1ece2;opacity:.75}.fa-slot kbd{position:absolute;left:3px;top:3px;font:700 9px "IBM Plex Mono",monospace;padding:0 4px;background:#f1ece2;color:#141210}.fa-slot small{position:absolute;left:50%;top:calc(100% + 3px);transform:translateX(-50%);font-size:9px;white-space:nowrap;opacity:0}.fa-slot.on{border-color:#f1ece2;background:rgba(241,236,226,.16);transform:translateY(-6px)}.fa-slot.on svg{opacity:1}.fa-slot.on small{opacity:.9}.fa-slot.kn{width:clamp(44px,6vw,58px)}'+
    '.fa-sum{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;font:700 12px "IBM Plex Mono",monospace;max-width:640px}.fa-sum span{opacity:.85}.fa-sum button{font:700 11px "IBM Plex Mono",monospace;padding:5px 10px;border:2px solid currentColor;background:transparent;color:inherit;cursor:pointer}'+
    '.fa-rank{position:absolute;left:12px;top:12px;background:rgba(20,18,16,.82);padding:6px 10px;font-size:11px;line-height:1.5}.fa-rank b{font:400 20px Anton,Impact,sans-serif;margin-right:6px}'+
    '.fa-hp{position:absolute;left:14px;bottom:14px;background:rgba(20,18,16,.82);padding:8px 10px;min-width:190px}.fa-hp span{font-size:10px;opacity:.75;letter-spacing:.1em}.fa-hp b{font:400 26px Anton,Impact,sans-serif;float:right;line-height:1}.fa-hp .bar{height:6px;background:rgba(241,236,226,.18);margin-top:8px;clear:both}.fa-hp .bar i{display:block;height:100%;background:#f1ece2;width:100%;transition:width .12s}.fa-hp.low .bar i{background:#e2361b}'+
    '.fa-ammo{position:absolute;right:14px;bottom:14px;background:rgba(20,18,16,.82);padding:8px 12px;text-align:right;min-width:150px}.fa-ammo span{display:block;font-size:10px;letter-spacing:.08em;opacity:.85;text-transform:uppercase}.fa-ammo b{font:400 32px Anton,Impact,sans-serif;line-height:1.05}.fa-ammo small{font-size:13px;opacity:.7;margin-left:4px}.fa-ammo .sl{display:flex;gap:4px;justify-content:flex-end;margin-top:6px}.fa-ammo .sl i{font-style:normal;font-size:10px;padding:2px 6px;border:1px solid rgba(241,236,226,.35)}.fa-ammo .sl i.on{background:#e2361b;border-color:#e2361b}'+
    '.fa-board{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#f1ece2;color:#141210;min-width:420px;max-width:92%;padding:14px 18px;border:3px solid #141210}.fa-board h4{font:400 24px Anton,Impact,sans-serif;margin:0 0 8px;letter-spacing:.02em}'+
    '.fa-tab{width:100%;border-collapse:collapse;font:700 12px "IBM Plex Mono",monospace;color:inherit}.fa-tab td,.fa-tab th{padding:4px 8px;text-align:left;border-bottom:1px solid rgba(20,18,16,.15)}.fa-tab th{font-size:10px;opacity:.6;text-transform:uppercase}.fa-tab td.n{text-align:right}.fa-tab tr.me td{background:#e2361b;color:#fff}.fa-tab tr.out td{opacity:.45}'+
    '.overlay .fa-tab{max-width:520px;margin:4px auto 0;background:#f1ece2;color:#141210}'+
    '.fa-dead{position:absolute;left:50%;top:26%;transform:translateX(-50%);text-align:center;background:rgba(20,18,16,.86);padding:12px 22px}.fa-dead b{display:block;font:400 30px Anton,Impact,sans-serif;color:#e2361b;letter-spacing:.02em}'+
    '.fa-hurt{position:absolute;inset:0;box-shadow:inset 0 0 140px rgba(226,54,27,.95);opacity:0}'+
    '.fa-dmg{position:absolute;left:50%;top:50%;width:0;height:0}.fa-dmg i{position:absolute;left:-46px;top:-150px;width:92px;height:16px;background:#e2361b;transform-origin:46px 150px;opacity:0;clip-path:polygon(0 100%,50% 0,100% 100%)}'+
    '.fa-pick{position:absolute;left:50%;top:63%;transform:translateX(-50%);background:rgba(20,18,16,.84);padding:6px 12px}.fa-pick kbd{background:#f1ece2;color:#141210;padding:1px 6px;margin-right:6px;font:inherit}'+
    '.fa-scope{position:absolute;inset:0;background:radial-gradient(circle closest-side,transparent 0,transparent 93%,#0a0908 94%)}.fa-scope:before{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(10,9,8,.9)}.fa-scope:after{content:"";position:absolute;top:0;bottom:0;left:50%;width:1px;background:rgba(10,9,8,.9)}.fa-scope i{position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px;background:#e2361b;border-radius:50%}'+
    '.fa-spec{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);background:rgba(20,18,16,.84);padding:6px 12px}';
  function css(){if(document.getElementById('fa-css'))return;var s=document.createElement('style');s.id='fa-css';s.textContent=CSS;document.head.appendChild(s)}

  /* ---------- matières (dessinées dans murs3d.js) ---------- */
  var NOM={concrete:'beton',metal:'tole',wood:'caisse',brick:'brique2',tile:'pierre',hazard:'danger',plaque:'plaque'};
  function MT(k,col){return k.indexOf('cont')===0&&k!=='concrete'?M3.mat('conteneur',k.slice(4)):M3.mat(NOM[k],col==null?{metal:0xc2ccd4,wood:0xd99a54,brick:0xc8704e,concrete:0xe6ddce}[k]:col)}
  /* boîte dont la texture se répète selon sa taille (ts = mètres par motif) */
  function boxGeo(w,h,d,ts){var gm=new THREE.BoxGeometry(w,h,d),uv=gm.attributes.uv,s=ts||2;
    var dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(var f=0;f<6;f++)for(var v=0;v<4;v++){var i=f*4+v;uv.setXY(i,uv.getX(i)*dims[f][0]/s,uv.getY(i)*dims[f][1]/s)}uv.needsUpdate=true;return gm}
  function addBox(sc,x0,z0,x1,z1,h,mat,ts,noCol){if(x0>x1){var a=x0;x0=x1;x1=a}if(z0>z1){var b=z0;z0=z1;z1=b}
    if(!noCol)BOX.push({x0:x0,y0:0,z0:z0,x1:x1,y1:h,z1:z1});var m=new THREE.Mesh(boxGeo(x1-x0,h,z1-z0,ts),mat);m.position.set((x0+x1)/2,h/2,(z0+z1)/2);m.castShadow=m.receiveShadow=true;sc.add(m);return m}
  /* décor sans collision, rangé par matière et dessiné en une fois */
  var DL={};function dec(x0,y0,z0,x1,y1,z1,mat){(DL[mat.uuid]||(DL[mat.uuid]={m:mat,L:[]})).L.push([Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1)])}
  function flushDec(sc){var g=new THREE.BoxGeometry(1,1,1),o=new THREE.Object3D();Object.keys(DL).forEach(function(k){var A2=DL[k],im=new THREE.InstancedMesh(g,A2.m,A2.L.length);A2.L.forEach(function(b,i){o.position.set((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2);o.scale.set(b[3]-b[0],b[4]-b[1],b[5]-b[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;sc.add(im)});DL={}}
  function bloque(x0,z0,x1,z1,h){BOX.push({x0:Math.min(x0,x1),y0:0,z0:Math.min(z0,z1),x1:Math.max(x0,x1),y1:h,z1:Math.max(z0,z1)})}
  /* immeuble : façade à vraies fenêtres, boutiques en bas, stores, corniche. Mêmes murs pour les collisions qu'une simple boîte */
  var STO=[],rd=D3.des(7);
  function immeuble(sc,x0,z0,x1,z1,h,mat,o){o=o||{};if(x0>x1){var a=x0;x0=x1;x1=a}if(z0>z1){a=z0;z0=z1;z1=a}var w=x1-x0,d=z1-z0,et=Math.max(1,Math.round(h/3));BOX.push({x0:x0,y0:0,z0:z0,x1:x1,y1:h,z1:z1});
    var m=new THREE.Mesh(M3.uv(new THREE.BoxGeometry(w,h,d),w,h,d,10,h*4/et,0),mat);m.position.set((x0+x1)/2,h/2,(z0+z1)/2);m.castShadow=m.receiveShadow=true;sc.add(m);
    var cl=o.clair||(o.clair=lam(0xefe6d6)),bas=lam([0x6a5f72,0x4f6478,0x7a5a4c,0x5a6a5c][Math.floor(rd()*4)]),q=Math.floor(rd()*4);dec(x0-.12,h-.3,z0-.12,x1+.12,h-.02,z1+.12,cl);dec(x0+.05,h-.01,z0+.05,x1-.05,h+.015,z1-.05,A.toitM);
    if(h<3.5)return;dec(x0-.07,0,z0-.07,x1+.07,2.85,z1+.07,bas);dec(x0-.14,2.85,z0-.14,x1+.14,3.05,z1+.14,cl);dec(x0-.1,0,z0-.1,x1+.1,.25,z1+.1,cl);
    [[0,-1],[0,1],[1,-1],[1,1]].forEach(function(f){var L=f[0]?d:w,c=f[0]?(f[1]<0?x0:x1):(f[1]<0?z0:z1);if(L<2.6||Math.abs(c)>=LIM+.5)return;if(o.dedans&&Math.sign(c)===f[1])return;var n=Math.floor((L-.3)/2.5),g=(L-n*2.1)/(n+1);for(var i=0;i<n;i++){var u=(f[0]?z0:x0)+g+i*(2.1+g),vt=M3.mat('vitrine',0xffffff,Math.floor(rd()*4)),e0=c+(f[1]<0?-.12:0),e1=c+(f[1]<0?0:.12);if(f[0])dec(e0,.35,u,e1,2.35,u+2.1,vt);else dec(u,.35,e0,u+2.1,2.35,e1,vt);if(rd()<.7)STO.push([f[0]?c+f[1]*.08:u+1.05,f[0]?u+1.05:c+f[1]*.08,f[0]?f[1]*Math.PI/2:(f[1]<0?Math.PI:0),q])}})}
  function flushStores(sc){[0xe8402a,0x2f8fe0,0x3aa86a,0xf2a81e].forEach(function(c,i){var L=STO.filter(function(e){return e[3]===i});if(!L.length)return;var im=new THREE.InstancedMesh(M3.formeStore(),M3.mat('store',c),L.length),o=new THREE.Object3D();L.forEach(function(e,k){o.position.set(e[0],2.82,e[1]);o.rotation.y=e[2];o.scale.set(.85,.85,.8);o.updateMatrix();im.setMatrixAt(k,o.matrix)});im.castShadow=im.receiveShadow=true;sc.add(im)});STO=[]}
  /* paysage derrière les murs */
  function loin(sc,o){var i,r=D3.des(5),l=[];for(i=0;i<9;i++){var a=i/9*6.28+.3,q=34+r()*18,m=new THREE.Mesh(D3.relief(i%3),lam(i%2?o.a:o.b));m.position.set(Math.cos(a)*125,-2,Math.sin(a)*125);m.scale.set(q,15+r()*12,q);m.frustumCulled=true;sc.add(m)}
    for(i=0;i<(LEG?16:30);i++){var t=i/(LEG?16:30)*6.28,d=47+r()*12;l.push([Math.cos(t)*d,Math.sin(t)*d,2.6+r()*1.2,-.1])}D3.plante(sc,o.g||'arbre',l,{loin:2,nv:2})}
  /* lampadaire */
  function lampe(x,z,a){var n=lam(0x3a3f4a);dec(x-.06,0,z-.06,x+.06,4.6,z+.06,A.noirM);dec(x-.16,0,z-.16,x+.16,.4,z+.16,A.noirM);dec(x-.28,4.6,z-.28,x+.28,4.72,z+.28,A.noirM);dec(x-.2,4.2,z-.2,x+.2,4.6,z+.2,A.lumM)}
  /* escalier plein : n marches de 0,5 m qui montent dans la direction (dx,dz) */
  function stairs(sc,x,z,dx,dz,n,w,mat,step){step=step||.5;for(var i=0;i<n;i++){var cx=x+dx*i,cz=z+dz*i,hw=w/2;if(dx)addBox(sc,cx,z-hw,cx+dx,z+hw,(i+1)*step,mat,1);else addBox(sc,x-hw,cz,x+hw,cz+dz,(i+1)*step,mat,1)}}
  /* même élément dans les 4 coins de la carte (cartes symétriques = parties justes) */
  function sym4(fn){[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(s){fn(s[0],s[1])})}
  function sym2(fn){[[1,1],[-1,-1]].forEach(function(s){fn(s[0],s[1])})}

  /* ---------- collisions ---------- */
  function hit(x0,y0,z0,x1,y1,z1){for(var i=0;i<BOX.length;i++){var b=BOX[i];if(x1>b.x0&&x0<b.x1&&y1>b.y0&&y0<b.y1&&z1>b.z0&&z0<b.z1)return b}return null}
  function floorAt(x,z){var h=0;for(var i=0;i<BOX.length;i++){var b=BOX[i];if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1>h)h=b.y1}return h}
  function fh(f){return f.cr>.5?1.2:1.8}
  function moveAxis(f,ax,d){var p=f.p,h=fh(f);p[ax]+=d;var b=hit(p.x-R,p.y,p.z-R,p.x+R,p.y+h,p.z+R);if(!b)return null;
    if(ax==='y'){if(d<0){p.y=b.y1;f.v.y=0;f.ground=true}else{p.y=b.y0-h-.001;f.v.y=Math.min(0,f.v.y)}return b}
    if(f.wasG&&b.y1-p.y<.62&&!hit(p.x-R,b.y1+.01,p.z-R,p.x+R,b.y1+h,p.z+R)){p.y=b.y1+.001;return null}
    if(ax==='x'){p.x=d>0?b.x0-R-.001:b.x1+R+.001;f.v.x=0}else{p.z=d>0?b.z0-R-.001:b.z1+R+.001;f.v.z=0}return b}
  function phys(f,dt,wx,wz,spd,jump){var v=f.v,k=f.ground?Math.min(1,dt*13):Math.min(1,dt*2.2);v.x+=(wx*spd-v.x)*k;v.z+=(wz*spd-v.z)*k;
    if(jump&&f.ground){v.y=JV;f.ground=false;f.jumped=true}v.y-=GRAV*dt;f.wasG=f.ground;f.ground=false;
    var bx=moveAxis(f,'x',v.x*dt),bz=moveAxis(f,'z',v.z*dt);moveAxis(f,'y',v.y*dt);if(f.p.y<=0){f.p.y=0;v.y=0;f.ground=true}
    f.p.x=clamp(f.p.x,-LIM+R,LIM-R);f.p.z=clamp(f.p.z,-LIM+R,LIM-R);return bx||bz}
  function rayBox(o,d,b){var t0=0,t1=1e9,ax=['x','y','z'];for(var i=0;i<3;i++){var a=ax[i],lo=b[a+'0'],hi=b[a+'1'];if(Math.abs(d[a])<1e-9){if(o[a]<lo||o[a]>hi)return 1e9}else{var ta=(lo-o[a])/d[a],tb=(hi-o[a])/d[a];if(ta>tb){var s=ta;ta=tb;tb=s}if(ta>t0)t0=ta;if(tb<t1)t1=tb;if(t0>t1)return 1e9}}return t0}
  function rayWorld(o,d,max){var best=max||1e9,bb=null;for(var i=0;i<BOX.length;i++){var t=rayBox(o,d,BOX[i]);if(t<best){best=t;bb=BOX[i]}}if(d.y<-1e-6){var tg=-o.y/d.y;if(tg>0&&tg<best){best=tg;bb={ground:1}}}return {t:best,b:bb}}
  var _v1=new THREE.Vector3(),_v2=new THREE.Vector3();
  function los(a,b){_v1.subVectors(b,a);var d=_v1.length();if(d<.01)return true;_v1.multiplyScalar(1/d);return rayWorld(a,_v1,d).t>=d-.05}

  /* ---------- navigation des bots : grille de 1 m avec hauteurs, A* ---------- */
  function buildNav(){var N=62,o=-31,h=new Float32Array(N*N),ok=new Uint8Array(N*N);
    for(var j=0;j<N;j++)for(var i=0;i<N;i++){var x=o+i+.5,z=o+j+.5,c=floorAt(x,z),good=c<5;
      if(good)[[.45,0],[-.45,0],[0,.45],[0,-.45],[.42,.42],[-.42,.42],[.42,-.42],[-.42,-.42]].forEach(function(q){if(floorAt(x+q[0],z+q[1])>c+.55)good=false});
      if(Math.abs(x)>LIM-.6||Math.abs(z)>LIM-.6)good=false;h[j*N+i]=c;ok[j*N+i]=good?1:0}
    NAV={N:N,o:o,h:h,ok:ok}}
  function cellOf(x,z){var i=Math.floor(x-NAV.o),j=Math.floor(z-NAV.o);if(i<0||j<0||i>=NAV.N||j>=NAV.N)return -1;return j*NAV.N+i}
  function cellPos(c){return {x:NAV.o+(c%NAV.N)+.5,z:NAV.o+Math.floor(c/NAV.N)+.5,y:NAV.h[c]}}
  function nearOk(c){if(c>=0&&NAV.ok[c])return c;var N=NAV.N,ci=c%N,cj=Math.floor(c/N);for(var r=1;r<5;r++)for(var dj=-r;dj<=r;dj++)for(var di=-r;di<=r;di++){var i=ci+di,j=cj+dj;if(i<0||j<0||i>=N||j>=N)continue;var k=j*N+i;if(NAV.ok[k])return k}return -1}
  function edge(a,b){var dh=NAV.h[b]-NAV.h[a];if(dh>1.25)return -1;return dh>.55?2.2:dh<-1.6?.6:0}
  function astar(sx,sz,tx,tz){if(!NAV)return null;var N=NAV.N,s=nearOk(cellOf(sx,sz)),t=nearOk(cellOf(tx,tz));if(s<0||t<0)return null;if(s===t)return [cellPos(t)];
    var g=new Float32Array(N*N).fill(1e9),from=new Int32Array(N*N).fill(-1),closed=new Uint8Array(N*N),heap=[],ti=t%N,tj=Math.floor(t/N);
    function hh(c){var dx=Math.abs(c%N-ti),dz=Math.abs(Math.floor(c/N)-tj);return Math.max(dx,dz)+.414*Math.min(dx,dz)}
    function push(c,f){heap.push([f,c]);var i=heap.length-1;while(i>0){var p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;var q=heap[p];heap[p]=heap[i];heap[i]=q;i=p}}
    function pop(){var top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;var i=0;for(;;){var l=i*2+1,r=l+1,m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;var q=heap[m];heap[m]=heap[i];heap[i]=q;i=m}}return top}
    g[s]=0;push(s,hh(s));var it=0;
    while(heap.length&&it++<5000){var cur=pop()[1];if(cur===t)break;if(closed[cur])continue;closed[cur]=1;var ci=cur%N,cj=Math.floor(cur/N);
      for(var dj=-1;dj<=1;dj++)for(var di=-1;di<=1;di++){if(!di&&!dj)continue;var i=ci+di,j=cj+dj;if(i<0||j<0||i>=N||j>=N)continue;var nb=j*N+i;if(!NAV.ok[nb]||closed[nb])continue;
        var e=edge(cur,nb);if(e<0)continue;if(di&&dj){var a1=cj*N+i,a2=j*N+ci;if(!NAV.ok[a1]||!NAV.ok[a2]||edge(cur,a1)!==0||edge(cur,a2)!==0)continue}
        var ng=g[cur]+(di&&dj?1.414:1)+e;if(ng<g[nb]){g[nb]=ng;from[nb]=cur;push(nb,ng+hh(nb))}}}
    if(from[t]<0)return null;var path=[],c=t;while(c!==s&&c>=0){path.push(cellPos(c));c=from[c]}path.reverse();return path}
  /* ligne droite praticable au sol (pour raccourcir les chemins) */
  function straight(ax,az,ay,bx,bz){var d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.5),py=ay;for(var i=1;i<=n;i++){var t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,c=cellOf(x,z);if(c<0||!NAV.ok[c])return false;var hy=NAV.h[c];if(Math.abs(hy-py)>.55)return false;py=hy}return true}

  /* ---------- les cartes ---------- */
  function lights(sc,o){var R=A.C.R;R.toneMapping=THREE.NoToneMapping;sc.background=null;sc.fog=new THREE.Fog(o.bas,70,210);D3.ciel(sc,{haut:o.haut,bas:o.bas,soleil:[30,40,18]});A.toitM=D3.matSol(0xcfc6b8,'lisse',{pas:3});A.noirM=lam(0x3a3f4a);A.lumM=new THREE.MeshBasicMaterial({color:0xfff3cf});
    var sun=D3.eclaire(R,sc,{p:[30,60,18],s:42,far:150,env:.45,i:o.i||2.2,amb:.95,c:o.c,terre:o.terre||0xa89a8c});sun.shadow.camera.near=10}
  function ground(sc,col,k,pas,ext){var m=new THREE.Mesh(new THREE.PlaneGeometry(64,64),D3.matSol(col,k,{pas:pas}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;sc.add(m);
    var out=new THREE.Mesh(new THREE.PlaneGeometry(400,400),lam(ext||0x8cc26a));out.rotation.x=-Math.PI/2;out.position.y=-.06;sc.add(out)}
  function perimeter(sc,mat,h,ts){addBox(sc,-32,-32,32,-31,h,mat,ts);addBox(sc,-32,31,32,32,h,mat,ts);addBox(sc,-32,-31,-31,31,h,mat,ts);addBox(sc,31,-31,32,31,h,mat,ts)}
  function crate(sc,x,z,s,h){return addBox(sc,x-s/2,z-s/2,x+s/2,z+s/2,h||s,MT('wood'),s)}
  function container(sc,x0,z0,x1,z1,h,col){var m=addBox(sc,x0,z0,x1,z1,h,MT('cont'+col),2.6);var cw=Math.abs(x1-x0),cd=Math.abs(z1-z0);m.geometry.dispose();m.geometry=M3.uv(new THREE.BoxGeometry(cw,h,cd),cw,h,cd,0,2.6);
    /* portes et barres de fermeture sur les petits côtés */var lx=Math.abs(x1-x0)<Math.abs(z1-z0),bar=lam(0xd8dce0);
    for(var k=0;k<2;k++){var e=new THREE.Mesh(new THREE.BoxGeometry(lx?Math.abs(x1-x0)*.9:.05,h*.85,lx?.05:Math.abs(z1-z0)*.9),lam(new THREE.Color(col).multiplyScalar(.75)));for(var b=0;b<4;b++){var q=(b-1.5)*.5,z2=k?Math.max(z0,z1)+.07:Math.min(z0,z1)-.07,x2=k?Math.max(x0,x1)+.07:Math.min(x0,x1)-.07;for(var n=0;n<Math.round(h/2.6);n++){if(lx)dec((x0+x1)/2+q-.03,n*2.6+.15,z2-.03,(x0+x1)/2+q+.03,n*2.6+2.45,z2+.03,A.noirM);else dec(x2-.03,n*2.6+.15,(z0+z1)/2+q-.03,x2+.03,n*2.6+2.45,(z0+z1)/2+q+.03,A.noirM)}}
      if(lx)e.position.set((x0+x1)/2,h*.47,k?Math.max(z0,z1)+.03:Math.min(z0,z1)-.03);else e.position.set(k?Math.max(x0,x1)+.03:Math.min(x0,x1)-.03,h*.47,(z0+z1)/2);sc.add(e)}
    return m}
  function buildMap(C,id){var sc=C.scene;BOX=[];DL={};STO=[];rd=D3.des(7);A.arb=[];A.terreM=lam(0x8a6a4a);
    if(id==='quartier'){lights(sc,{haut:0x3a8fe8,bas:0xd3e8f4});ground(sc,0x8b8c95,'lisse',7);loin(sc,{a:0x6ea655,b:0x7fb35f});
      var facs=[['classique','#f0dcb4'],['moderne','#bcd6ea'],['brique','#cf7f5e'],['classique','#c4d8ae'],['classique','#f6cf7c'],['moderne','#d4c4e6']].map(function(f){return M3.facade(f[0],f[1])}),walk=MT('tile',0xe6dccb),brick=MT('brick'),DD={dedans:1},trot=D3.matSol(0xdcd4c6,'dalle',{pas:2.4}),blanc=lam(0xfff6e0);
      function trottoir(x0,z0,x1,z1){dec(x0,0,z0,x1,.035,z1,trot)}trottoir(-30,-30,30,-28.2);trottoir(-30,28.2,30,30);trottoir(-30,-28.2,-28.2,28.2);trottoir(28.2,-28.2,30,28.2);
      /* marquage au sol */[-1,1].forEach(function(s){for(var i=0;i<6;i++){dec(s*(7+i*3.6),0,-.1,s*(8.8+i*3.6),.02,.1,blanc);dec(-.1,0,s*(7+i*3.6),.1,.02,s*(8.8+i*3.6),blanc);}for(i=-4;i<5;i++){dec(s*5.9,0,i*.62-.17,s*7.9,.022,i*.62+.17,blanc);dec(i*.62-.17,0,s*5.9,i*.62+.17,.022,s*7.9,blanc)}});
      /* immeubles du tour de la carte */
      for(var i=0;i<8;i++){var a=-32+i*8,h1=10+((i*7)%5)*2;immeuble(sc,a,-32,a+8,-30,h1,facs[i%6],DD);immeuble(sc,a,30,a+8,32,h1+2,facs[(i+3)%6],DD);immeuble(sc,-32,a,-30,a+8,h1+1,facs[(i+1)%6],DD);immeuble(sc,30,a,32,a+8,h1-1,facs[(i+4)%6],DD)}
      /* pâtés de maisons, trottoirs et toits accessibles */
      sym4(function(sx,sz){trottoir(5.9*sx,5.9*sz,15.1*sx,15.1*sz);trottoir(18*sx,5*sz,27*sx,13*sz);trottoir(5.2*sx,18.1*sz,11.9*sx,26.9*sz);lampe(5.5*sx,16.2*sz);lampe(16.8*sx,5.6*sz);A.arb.push([15.9*sx,16*sz,1.15],[12.6*sx,27.4*sz,1.2],[27.4*sx,27.2*sz,1.3]);immeuble(sc,7*sx,7*sz,14*sx,14*sz,9,facs[(sx+2*sz+3)%6]);
        immeuble(sc,19*sx,6*sz,26*sx,12*sz,3,facs[(sx*3+sz+6)%6]);stairs(sc,22.5*sx,13*sz,0,1*sz,6,2.4,walk,.5);
        immeuble(sc,6*sx,19*sz,11*sx,26*sz,7,facs[(sx+sz+7)%6]);
        /* voiture garée */var cx=16.5*sx,cz=21*sz,K=PP.voitures,G=K.geo(['berline','citadine','break','pickup'][(sx+1)+(sz+1)/2]),car=new THREE.Group(),pe=K.mats().body.clone();bloque(cx-1,cz-2.2,cx+1,cz+2.2,1.15);pe.color.set([0xe8402a,0x2f7fd0,0xf2b81e,0x3aa86a][(sx+1)+(sz+1)/2]);[[G.body,pe],[G.rest,K.mats().rest]].forEach(function(q){var m=new THREE.Mesh(q[0],q[1]);m.castShadow=m.receiveShadow=true;car.add(m)});K.places(G.D).forEach(function(w){var m=new THREE.Mesh(K.roue(),K.mats().rest);m.position.set(w[0],.34,w[1]);m.castShadow=true;car.add(m)});car.position.set(cx,0,cz);car.rotation.y=sz*Math.PI/2;sc.add(car);
        /* murets et sacs de sable */addBox(sc,17*sx,1.5*sz,19.5*sx,2.3*sz,1,brick,1);addBox(sc,2*sx,17*sz,2.8*sx,19.5*sz,1,brick,1);addBox(sc,24*sx,24*sz,26*sx,24.8*sz,1.1,brick,1);
        crate(sc,15.5*sx,9*sz,1.2);crate(sc,27*sx,17*sz,1.2);crate(sc,27*sx,18.3*sz,1.2,2.4);crate(sc,10*sx,16.5*sz,1.2)});
      /* fontaine au centre */for(var k=0;k<8;k++){var a2=k/8*Math.PI*2,x=Math.cos(a2)*4,z=Math.sin(a2)*4;bloque(x-1.1,z-1.1,x+1.1,z+1.1,.85)}bloque(-.7,-.7,.7,.7,2.6);
      var pi=lam(0xefe4d0),prof=function(l){return l.map(function(q){return new THREE.Vector2(q[0],q[1])})};
      [prof([[2.95,.05],[2.95,.7],[2.85,.74],[2.85,.85],[5.25,.85],[5.25,.72],[5.1,.68],[5.05,.3],[5.3,.2],[5.3,0]]),prof([[.02,2.6],[.5,2.6],[.95,2.7],[1.05,2.62],[.5,2.3],[.22,2.1],[.2,1.5],[.6,1.45],[1.9,1.62],[2,1.5],[.8,1.2],[.42,1],[.45,.3],[.75,.1]])].forEach(function(q){var m=new THREE.Mesh(new THREE.LatheGeometry(q,48),pi);m.material.side=2;m.castShadow=m.receiveShadow=true;sc.add(m)});
      var eau=lam(0x4fc0e8,LEG?{}:{roughness:.06});[[2.95,.55],[1.85,1.56],[.9,2.66]].forEach(function(q){var m=new THREE.Mesh(new THREE.CircleGeometry(q[0],32),eau);m.rotation.x=-Math.PI/2;m.position.y=q[1];m.receiveShadow=true;sc.add(m)});
      var jet=new THREE.MeshBasicMaterial({color:0xdff6ff,transparent:true,opacity:.55,depthWrite:false});for(k=0;k<8;k++){var a3=k/8*6.283,t2=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(Math.cos(a3)*1.85,1.58,Math.sin(a3)*1.85),new THREE.Vector3(Math.cos(a3)*2.3,1.6,Math.sin(a3)*2.3),new THREE.Vector3(Math.cos(a3)*2.45,.55,Math.sin(a3)*2.45)),8,.05,6),jet);sc.add(t2)}
      D3.plante(sc,'arbre',A.arb,{loin:LEG?2:1,nv:2});A.arb.forEach(function(t){bloque(t[0]-.18,t[1]-.18,t[0]+.18,t[1]+.18,2.4);dec(t[0]-.6,0,t[1]-.6,t[0]+.6,.06,t[1]+.6,A.terreM)})}
    else if(id==='usine'){lights(sc,{haut:0x5a9ae6,bas:0xffe3c2,c:0xffe2b4});ground(sc,0xc9bca8,'dalle',8);loin(sc,{a:0x8aa858,b:0xa0b868});
      var br=MT('brick'),mt=MT('plaque',0x8fb0c4),hz=MT('hazard'),pipeM=lam(0xe8883a,LEG?{}:{roughness:.45}),tankM=lam(0xd3dae0,LEG?{}:{roughness:.4}),gris=lam(0x7d8894);perimeter(sc,br,7,3);[[-32,-32,32,-30.9],[-32,30.9,32,32],[-32,-31,-30.9,31],[30.9,-31,32,31]].forEach(function(q){dec(q[0]-.05,6.75,q[1]-.05,q[2]+.05,7.1,q[3]+.05,gris);dec(q[0],0,q[1],q[2],.5,q[3],gris)});
      /* cheminées et hangars derrière les murs */[[-44,-40],[-38,-47],[46,36],[40,-44]].forEach(function(q,i){for(var k=0;k<6;k++){var c=new THREE.Mesh(new THREE.CylinderGeometry(1.9-k*.12,2.02-k*.12,4.4,20),k%2?tankM:lam(0xe8502e));c.position.set(q[0],2.2+k*4.4,q[1]);sc.add(c)}});[[-12,-44],[14,-42],[-10,43],[17,45]].forEach(function(q){dec(q[0]-9,0,q[1]-7,q[0]+9,11,q[1]+7,MT('metal',0xa8c4d4));for(var k=0;k<6;k++)dec(q[0]-9+k*3,11,q[1]-7,q[0]-7.6+k*3,12.4,q[1]+7,gris)});
      [-1,1].forEach(function(s){[-20,-10,0,10,20].forEach(function(u){dec(u-.4,0,s*31,u+.4,7,s*30.75,gris);dec(s*31,0,u-.4,s*30.75,7,u+.4,gris);dec(u-3.6,4,s*31,u+3.6,5.6,s*30.9,M3.mat('plateforme',0x8fd0ec));})});
      /* tour centrale : on y monte par deux escaliers */addBox(sc,-3,-3,3,3,4.5,mt,2);stairs(sc,3,0,1,0,8,2.6,mt,.56);stairs(sc,-3,0,-1,0,8,2.6,mt,.56);
      addBox(sc,-3,-3,-1.8,-1.8,5.6,hz,1);addBox(sc,1.8,1.8,3,3,5.6,hz,1);addBox(sc,1.8,-3,3,-1.8,5.6,hz,1);addBox(sc,-3,1.8,-1.8,3,5.6,hz,1);
      sym2(function(sx,sz){/* murs qui forment des couloirs */addBox(sc,10*sx,6*sz,11*sx,20*sz,3.4,br,2);addBox(sc,-10*sx,-6*sz,-11*sx,-20*sz,3.4,br,2);addBox(sc,-20*sx,10*sz,-6*sx,11*sz,3.4,br,2);addBox(sc,20*sx,-10*sz,6*sx,-11*sz,3.4,br,2)});
      sym4(function(sx,sz){/* cuves (cylindres, collision carrée) */var cx=21*sx,cz=21*sz;BOX.push({x0:cx-2.4,y0:0,z0:cz-2.4,x1:cx+2.4,y1:6,z1:cz+2.4});var tk=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,6,24),tankM);tk.position.set(cx,3,cz);tk.castShadow=tk.receiveShadow=true;sc.add(tk);[[.25,2.5,.5],[2.2,2.43,.22],[4.2,2.43,.22],[5.95,2.48,.2]].forEach(function(q){var cap=new THREE.Mesh(new THREE.CylinderGeometry(q[1],q[1],q[2],28),q[0]===.25?gris:pipeM);cap.position.set(cx,q[0],cz);cap.castShadow=true;sc.add(cap)});
        /* tuyaux bas à sauter */BOX.push({x0:Math.min(14*sx,26*sx),y0:0,z0:13.6*sz-.45,x1:Math.max(14*sx,26*sx),y1:.9,z1:13.6*sz+.45});if(sz<0){var b0=BOX[BOX.length-1];b0.z0=Math.min(13.6*sz-.45,13.6*sz+.45);b0.z1=Math.max(13.6*sz-.45,13.6*sz+.45)}var pp=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,12,14),pipeM);pp.rotation.z=Math.PI/2;pp.position.set(20*sx,.45,13.6*sz);pp.castShadow=true;sc.add(pp);[14.3,18,22,25.7].forEach(function(u){var f=new THREE.Mesh(new THREE.CylinderGeometry(.52,.52,.18,18),gris);f.rotation.z=Math.PI/2;f.position.set(u*sx,.45,13.6*sz);sc.add(f)});
        /* quais de chargement (1,2 m, on saute dessus) */addBox(sc,14*sx,24*sz,18*sx,30*sz,1.2,mt,2);addBox(sc,25*sx,4*sz,30*sx,8*sz,1.2,mt,2);
        crate(sc,6*sx,15*sz,1.3);crate(sc,15*sx,6*sz,1.3);crate(sc,15*sx,7.4*sz,1.3,2.6);crate(sc,4.5*sx,25*sz,1.2);crate(sc,26*sx,14*sz+(sz>0?-2.2:2.2),1.2);
        addBox(sc,5.5*sx,5.5*sz,7*sx,7*sz,6.5,mt,2)})}
    else{/* entrepôt (par défaut) */lights(sc,{haut:0x3f95ea,bas:0xd8ebf4});ground(sc,0xb4b2ae,'dalle',8);loin(sc,{a:0x6ea655,b:0x7fb35f});
      var wall=MT('metal',0xa9cbdc),plat=MT('concrete',0xd6ccba),hz2=MT('hazard'),cols=['#e2502e','#2f86d0','#3fa868','#f2ac1e'],bl=lam(0xf6f1e6),jau=lam(0xf6c81e);perimeter(sc,wall,6.5,3);
      [[-32,-32,32,-30.92],[-32,30.92,32,32],[-32,-31,-30.92,31],[30.92,-31,32,31]].forEach(function(q){dec(q[0],6.2,q[1],q[2],6.62,q[3],bl);dec(q[0],0,q[1],q[2],.9,q[3],A.noirM);dec(q[0],.9,q[1],q[2],1.05,q[3],jau)});[-1,1].forEach(function(s){[-20,-10,0,10,20].forEach(function(u){dec(u-.25,1.05,s*31,u+.25,6.3,s*30.8,bl);dec(s*31,1.05,u-.25,s*30.8,6.3,u+.25,bl)});/* grands portails */dec(-3.6,0,s*31,3.6,4.6,s*30.85,M3.mat('tole',0xf0a030));dec(s*31,0,-3.6,s*30.85,4.6,3.6,M3.mat('tole',0xf0a030));
        /* piles de conteneurs et portiques dehors */for(var i=0;i<5;i++){var x=-24+i*12;for(var k=0;k<3+(i+(s>0?1:0))%2;k++)dec(x-5,k*2.6,s*40-1.3,x+5,k*2.6+2.58,s*40+1.3,MT('cont'+cols[(i+k*3+(s>0?1:0))%4]))}[-22,22].forEach(function(z){dec(s*42-.6,0,z-9,s*42+.6,17,z-7.8,jau);dec(s*42-.6,0,z+7.8,s*42+.6,17,z+9,jau);dec(s*42-.7,17,z-13,s*42+.7,18.4,z+13,jau);dec(s*42-1,14.6,z-1.5,s*42+1,17,z+1.5,lam(0xe2502e))})});
      /* marquage jaune au sol */[-1,1].forEach(function(s){dec(-29,0,s*17.1,29,.02,s*17.25,jau);dec(s*6.3,0,-29,s*6.45,.02,29,jau)});
      /* plateforme centrale à 3 m avec deux escaliers */addBox(sc,-5,-5,5,5,3,plat,2);stairs(sc,0,-11,0,1,6,3,plat,.5);stairs(sc,0,11,0,-1,6,3,plat,.5);
      addBox(sc,3.6,3.6,4.8,4.8,4.1,MT('wood'),1.2);addBox(sc,-4.8,-4.8,-3.6,-3.6,4.1,MT('wood'),1.2);addBox(sc,-5,-1,-4.6,1,4,hz2,1);addBox(sc,4.6,-1,5,1,4,hz2,1);
      sym4(function(sx,sz){var c=(sx>0?0:1)+(sz>0?0:2);container(sc,8*sx,5*sz,14*sx,7.5*sz,2.6,cols[c]);container(sc,18*sx,12*sz,20.5*sx,18*sz,2.6,cols[(c+1)%4]);container(sc,22*sx,22*sz,28*sx,24.5*sz,5.2,cols[(c+2)%4]);container(sc,8*sx,20*sz,10.5*sx,26*sz,2.6,cols[(c+3)%4]);
        crate(sc,14*sx,14*sz,1.2);crate(sc,24.5*sx,4.5*sz,1.2);crate(sc,26*sx,4.5*sz,1.2,2.4);crate(sc,4.5*sx,24.5*sz,1.2);crate(sc,15.3*sx,14*sz,1.2,2.4);crate(sc,9.2*sx,8.6*sz,1.2);
        addBox(sc,12*sx-.4,2*sz-.4,12*sx+.4,2*sz+.4,6.5,plat,1);addBox(sc,2*sx-.4,14*sz-.4,2*sx+.4,14*sz+.4,6.5,plat,1);[[12*sx,2*sz],[2*sx,14*sz]].forEach(function(q){dec(q[0]-.46,0,q[1]-.46,q[0]+.46,1,q[1]+.46,hz2);dec(q[0]-.55,6.3,q[1]-.55,q[0]+.55,6.55,q[1]+.55,A.noirM);dec(q[0]-.3,6,q[1]-.3,q[0]+.3,6.3,q[1]+.3,A.lumM)});addBox(sc,27*sx,10*sz,30*sx,10.8*sz,1.1,hz2,1)})}
    flushDec(sc);flushStores(sc);buildNav();
    /* points d'apparition : cases libres au sol, réparties sur la carte */
    var sp=[],r=rng(id.length*977+13);for(var t=0;t<4000&&sp.length<20;t++){var x=(r()*2-1)*28,z=(r()*2-1)*28,c=cellOf(x,z);if(c<0||!NAV.ok[c]||NAV.h[c]>.01)continue;if(sp.some(function(q){return Math.hypot(q.x-x,q.z-z)<9}))continue;if(hit(x-.6,0,z-.6,x+.6,1.9,z+.6))continue;sp.push({x:x,z:z})}
    A.spawns=sp;A.mapId=id}

  /* ---------- modèles ---------- */
  function randAv(r){var O=PP.perso&&PP.perso.OPT,a={};if(!O)return null;Object.keys(O).forEach(function(k){a[k]=O[k][Math.floor(r()*O[k].length)]});if(r()<.6)a.acc='aucun';if(r()<.7)a.back='aucun';if(r()<.5)a.beard='aucune';return a}
  function knifeModel(){var g=new THREE.Group(),bl=new THREE.Mesh(new THREE.BoxGeometry(.018,.05,.26),new THREE.MeshStandardMaterial({color:0xc9ccd2,metalness:.7,roughness:.25}));bl.position.z=-.17;g.add(bl);var tip=new THREE.Mesh(new THREE.ConeGeometry(.026,.07,4),bl.material);tip.rotation.x=-Math.PI/2;tip.position.z=-.33;tip.scale.x=.5;g.add(tip);
    var gd=new THREE.Mesh(new THREE.BoxGeometry(.05,.07,.02),lam(0x2a2724));gd.position.z=-.035;g.add(gd);var hd=new THREE.Mesh(new THREE.BoxGeometry(.035,.045,.13),lam(0x3a2a1a));hd.position.z=.04;g.add(hd);return g}
  function gunMesh(k){if(k==='knife')return knifeModel();return PP.fpsKit.gun(k)}
  function tag(name,col){var c=document.createElement('canvas');c.width=256;c.height=64;var g=c.getContext('2d');g.fillStyle='rgba(20,18,16,.8)';g.fillRect(0,10,256,44);g.fillStyle=col||'#e2361b';g.fillRect(0,10,7,44);g.fillStyle='#f1ece2';g.font='700 28px "IBM Plex Mono",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(String(name).slice(0,14),132,33);
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));sp.scale.set(1.9,.48,1);sp.position.y=2.25;return sp}
  function mkModel(f){var m=null;if(PP.perso&&PP.perso.build)try{m=PP.perso.build(f.av||undefined)}catch(e){m=null}
    if(!m){m=new THREE.Group();var b=new THREE.Mesh(new THREE.CapsuleGeometry(.32,.9,4,10),lam(0x3a6ad8));b.position.y=.95;m.add(b);var h=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),lam(0xd9a07a));h.position.y=1.65;m.add(h)}
    m.traverse(function(o){if(o.isMesh)o.castShadow=true});f.tagS=tag(f.n,f.kind==='bot'||f.bot?'#f3c623':'#3a6ad8');m.add(f.tagS);A.C.scene.add(m);f.m=m;f.gunShown=null;return m}
  /* pose : arme en main, visée, accroupi, course, mort */
  function pose(f,dt){var m=f.m;if(!m)return;var p=m.userData.parts;m.position.copy(f.p);m.rotation.y=f.yaw;
    if(p&&p.elbows&&f.gunShown!==f.w){if(f.gunM&&f.gunM.parent)f.gunM.parent.remove(f.gunM);var gm=gunMesh(f.w);gm.rotation.x=-Math.PI/2;gm.position.set(0,-.32,-.03);gm.scale.setScalar(1);gm.traverse(function(o){if(o.isMesh)o.castShadow=true});p.elbows[1].add(gm);f.gunM=gm;f.gunShown=f.w}
    var k=Math.min(1,dt*14);f.pz=f.pz||{};var Z=f.pz;function to(n,v,kk){Z[n]=(Z[n]==null?v:Z[n]+(v-Z[n])*(kk||k));return Z[n]}
    if(!f.al){var dk=Math.min(1,dt*5);if(p&&p.root){p.root.rotation.x=to('die',-1.45,dk);p.root.position.y=to('dy',-.75,dk)}else m.rotation.x=to('die',-1.45,dk);if(f.tagS)f.tagS.visible=false;return}
    if(f.tagS)f.tagS.visible=true;
    var sp=Math.hypot(f.vx||0,f.vz||0),mv=sp>.6,cr=f.cr>.5?1:0,pt=f.pitch||0;f.anim=(f.anim||0)+dt*Math.min(13,sp*1.5);
    if(!p||!p.knees){return}
    var up=1.45+pt*.9;p.arms[1].rotation.x=to('a1',up);p.arms[1].rotation.z=to('a1z',.12);p.elbows[1].rotation.x=to('e1',.1);
    p.arms[0].rotation.x=to('a0',up-.05);p.arms[0].rotation.z=to('a0z',.55);p.elbows[0].rotation.x=to('e0',.4);
    var th=cr*1.05,kn=-cr*1.9,ry=-cr*.38,lean=-cr*.15;
    if(!f.gr){th=.5;kn=-1}
    if(mv&&f.gr){var s=Math.sin(f.anim);p.legs[0].rotation.x=th+s*.6*(1-cr*.5);p.legs[1].rotation.x=th-s*.6*(1-cr*.5);p.knees[0].rotation.x=kn-Math.max(0,-s)*.9;p.knees[1].rotation.x=kn-Math.max(0,s)*.9;ry+=Math.abs(Math.cos(f.anim))*.04}
    else{p.legs[0].rotation.x=to('l0',th);p.legs[1].rotation.x=to('l1',th);p.knees[0].rotation.x=to('k0',kn);p.knees[1].rotation.x=to('k1',kn)}
    p.root.position.y=to('ry',ry);p.root.rotation.x=to('die',lean);Z.dy=0;
    if(p.head)p.head.rotation.x=-pt*.5;
    if(f.gunM)f.gunM.position.z=(f.fireT>0)?.06:-.02;if(f.fireT>0)f.fireT-=dt;
    p.elbows[0].rotation.z=p.elbows[1].rotation.z=0;if(p.torso)p.torso.rotation.y=0}

  /* ---------- arme en main (vue à la première personne, dessinée par-dessus le décor) ---------- */
  var VS=.6;
  /* arme en main reprise de Zone Morte : mêmes modèles, mêmes viseurs (PP.fpsKit.optic), gants et doigts sur la poignée */
  function viewGun(k){var gg=new THREE.Group(),gun=gunMesh(k),GD=PP.fpsKit.GUNS[k]||{grip:[0,-.1,.03],hg:null,sight:.1};gg.add(gun);if(k==='knife')GD={grip:[0,0,.04],hg:null,sight:0};
    var PA=PP.perso&&PP.perso.get?PP.perso.get():null,tc=new THREE.Color(PA?PA.topCol:'#e2361b'),glove=new THREE.MeshStandardMaterial({color:0x2a2724,roughness:.85}),knuck=new THREE.MeshStandardMaterial({color:0x3a3632,roughness:.7}),
      sleeve=new THREE.MeshStandardMaterial({color:tc.getHex(),roughness:.9}),cuff=new THREE.MeshStandardMaterial({color:tc.clone().multiplyScalar(.55).getHex(),roughness:.9}),skinM=new THREE.MeshStandardMaterial({color:PA?PA.skin:0xc98f68,roughness:.65});
    function limb(par,a,dir,len,r,mat){var d=new THREE.Vector3(dir[0],dir[1],dir[2]).normalize(),m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,4,12),mat);m.position.set(a[0]+d.x*len/2,a[1]+d.y*len/2,a[2]+d.z*len/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);par.add(m);return m}
    function seg(par,x,y,z,len,r,ax){var m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,3,8),glove);m.position.set(x,y,z);if(ax==='z')m.rotation.x=Math.PI/2;else if(ax==='x')m.rotation.z=Math.PI/2;par.add(m);return m}
    var rh=new THREE.Group();rh.position.set(GD.grip[0],GD.grip[1],GD.grip[2]);gg.add(rh);
    var palm=new THREE.Mesh(new THREE.BoxGeometry(.026,.1,.085),glove);palm.position.set(.036,0,.012);rh.add(palm);var back=new THREE.Mesh(new THREE.BoxGeometry(.06,.07,.06),glove);back.position.set(.024,.01,.07);rh.add(back);
    for(var f=0;f<4;f++){var fy=.036-f*.025;seg(rh,.032,fy,-.038,.018,.0115,'z');seg(rh,.004,fy,-.052,.03,.011,'x');seg(rh,-.03,fy,-.04,.012,.0105,'z');var kn=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),knuck);kn.position.set(.034,fy,-.05);rh.add(kn)}
    var th=seg(rh,-.03,.052,0,.04,.012,'z');th.rotation.y=.3;limb(rh,[.03,0,.09],[.24,-.42,.86],.36,.05,sleeve);limb(rh,[.026,.005,.075],[.24,-.42,.86],.03,.043,skinM);
    var c1=new THREE.Mesh(new THREE.CylinderGeometry(.056,.056,.05,14),cuff);c1.position.set(.06,-.055,.2);c1.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(.24,-.42,.86).normalize());rh.add(c1);
    if(k!=='knife'){var lh=new THREE.Group(),hg=GD.hg||[GD.grip[0]-.03,GD.grip[1]-.045,GD.grip[2]-.01];lh.position.set(hg[0],hg[1],hg[2]);gg.add(lh);
      if(GD.hg){var lp=new THREE.Mesh(new THREE.BoxGeometry(.085,.024,.075),glove);lp.position.set(-.004,-.04,0);lh.add(lp);for(var lf=0;lf<4;lf++){var fz=-.03+lf*.021;seg(lh,.04,-.02,fz,.026,.011);seg(lh,.042,.016,fz,.012,.0105)}var lt=seg(lh,-.042,-.012,.012,.04,.012,'z');lt.rotation.y=-.25;limb(lh,[-.02,-.05,.04],[-.42,-.5,.76],.42,.05,sleeve)}
      else{lh.rotation.z=-.5;var lp2=new THREE.Mesh(new THREE.BoxGeometry(.03,.09,.08),glove);lp2.position.set(-.03,0,0);lh.add(lp2);for(var pf=0;pf<4;pf++)seg(lh,-.002,.03-pf*.022,-.045,.03,.011,'x');limb(lh,[-.035,-.02,.05],[-.38,-.48,.78],.42,.05,sleeve)}}
    var bb=new THREE.Box3().setFromObject(gun),mz=bb.min.z-.02,ud=gun.userData;
    var fl=new THREE.Group(),fm=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.95,depthWrite:false});[0,1,2].forEach(function(i){var p=new THREE.Mesh(new THREE.PlaneGeometry(.16,.07),fm);p.rotation.z=i*Math.PI/3;fl.add(p)});fl.add(new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:0xfff6d0})));
    fl.position.set(0,.03,mz);fl.visible=false;gg.add(fl);gg.userData.flash=fl;gg.userData.mz=new THREE.Vector3(0,.03,mz);
    if(ud.pump){gg.userData.pump=ud.pump;gg.userData.pump0=ud.pump.position.z}if(ud.slide){gg.userData.slide=ud.slide;gg.userData.slide0=ud.slide.position.z}
    gg.userData.ads=(k!=='knife'&&PP.fpsKit.optic)?PP.fpsKit.optic(gun,k):null;
    gg.scale.setScalar(VS);return gg}
  function setWeapon(k){var me=A.me;if(!me)return;me.w=k;if(A.vg)A.vs.remove(A.vg);A.vg=viewGun(k);A.vs.add(A.vg);A.swap=.3;A.ads=Math.min(A.ads,.3);me.rel=0;if(me.ammo[k]==null)me.ammo[k]=wd(k).mag;sfx.play('tick');hud(true)}

  /* ---------- combattants ---------- */
  function myId(){return A.mp?A.C.net.me.id:'me'}
  function auth(){return !A.mp||A.host}
  function mkF(id,n,kind,av,bot){var f={id:id,n:n,kind:kind,av:av,bot:!!bot,p:new THREE.Vector3(0,0,0),v:new THREE.Vector3(),yaw:0,pitch:0,hp:100,al:false,cr:0,ground:true,w:'pistol',slots:['pistol'],si:0,ammo:{},res:{},fireCd:0,rel:0,hurtT:0,respT:0,prot:0,seen:0,shots:0};A.F[id]=f;if(!A.SC[id])A.SC[id]={n:n,k:0,d:0,hs:0,gg:0,bot:!!bot,al:true,place:0};return f}
  function ggList(){var l=GGL.filter(function(k){return k==='knife'||A.cfg.arms.indexOf(k)>=0});return l.length<4?GGL:l}
  function loadout(f){f.ammo={};f.res={};var cfg=A.cfg,R2=Math.random;
    if(cfg.v==='gg'){var L=ggList();f.slots=[L[Math.min(L.length-1,A.SC[f.id].gg||0)]]}
    else if(cfg.v==='br'){f.slots=['pistol']}
    else{var arms=cfg.arms.filter(function(k){return k!=='launcher'||cfg.arms.length===1}),pri=arms[Math.floor(R2()*arms.length)]||'rifle',sec=['pistol','magnum','revolver'].filter(function(k){return cfg.arms.indexOf(k)>=0&&k!==pri})[0];f.slots=sec?[pri,sec]:[pri]}
    f.slots.forEach(function(k){var w2=wd(k);f.ammo[k]=w2.mag;f.res[k]=cfg.v==='br'?w2.mag*2:Infinity});f.si=0;f.w=f.slots[0]}
  /* apparition : le point le plus loin des adversaires en vie (un peu de hasard parmi les meilleurs) */
  function spawnPoint(f,idx){var sp=A.spawns;if(!sp||!sp.length)return {x:0,z:0};if(idx!=null)return sp[idx%sp.length];
    var others=Object.keys(A.F).map(function(k){return A.F[k]}).filter(function(o){return o!==f&&o.al});if(!others.length)return sp[Math.floor(Math.random()*sp.length)];
    var sc=sp.map(function(q){var m=1e9;others.forEach(function(o){var d=Math.hypot(o.p.x-q.x,o.p.z-q.z);if(d<m)m=d});return {q:q,d:m}}).sort(function(a,b){return b.d-a.d});return sc[Math.floor(Math.random()*Math.min(3,sc.length))].q}
  function spawn(f,idx){var q=spawnPoint(f,idx);f.p.set(q.x,floorAt(q.x,q.z),q.z);f.v.set(0,0,0);f.hp=100;f.al=true;f.cr=0;f.prot=1.5;f.hurtT=9;f.fireCd=.3;f.rel=0;loadout(f);
    var dx=-f.p.x,dz=-f.p.z;f.yaw=Math.atan2(-dx,-dz);f.pitch=0;if(A.SC[f.id])A.SC[f.id].al=true;
    if(f.m){var p=f.m.userData.parts;if(p&&p.root){p.root.rotation.x=0;p.root.position.y=0}f.m.rotation.x=0;f.pz={}}
    if(f.kind==='bot')botReset(f);
    if(f===A.me){setWeapon(f.w);A.deadUI(false)}}

  /* ---------- tir (le même pour le joueur et les bots) ---------- */
  var HB=[[1.6,.2,'head'],[1.27,.29,'body'],[.97,.27,'body'],[.58,.22,'leg'],[.24,.2,'leg']];
  function hitscan(o,d,max,sid){var wr=rayWorld(o,d,max),best=wr.t,hf=null,part=null;
    Object.keys(A.F).forEach(function(id){var f=A.F[id];if(!f.al||id===sid)return;var s=f.cr>.5?.7:1,px=f.p.x-o.x,pz=f.p.z-o.z;
      for(var i=0;i<HB.length;i++){var cy=f.p.y+HB[i][0]*s-o.y,r=HB[i][1],tc=px*d.x+cy*d.y+pz*d.z;if(tc<0||tc>best)continue;var d2=px*px+cy*cy+pz*pz-tc*tc;if(d2<r*r){var t=tc-Math.sqrt(r*r-d2);if(t<best){best=t;hf=f;part=HB[i][2]}}}});
    return {t:best,f:hf,part:part,b:hf?null:wr.b}}
  function dirOf(yaw,pitch,sp){var a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*sp,y=yaw+Math.cos(a)*r,p=pitch+Math.sin(a)*r;return new THREE.Vector3(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p))}
  function eyeOf(f){return new THREE.Vector3(f.p.x,f.p.y+(f.cr>.5?EYEC:EYE),f.p.z)}
  function falloff(w2,t){if(!w2.rng)return 1;return clamp(1-(t-w2.rng)/(w2.rng*2.2),.5,1)}
  /* tire : o = œil, mz = bouche du canon (pour la traçante), sp = dispersion */
  function shoot(f,o,mz,sp){var w2=wd(f.w),me=f===A.me;f.fireT=.07;f.shots++;A.noise.push({x:f.p.x,z:f.p.z,id:f.id,t:now()});
    if(w2.melee){var best=null,bd=2.3;Object.keys(A.F).forEach(function(id){var t=A.F[id];if(t===f||!t.al)return;var dx=t.p.x-f.p.x,dz=t.p.z-f.p.z,dd=Math.hypot(dx,dz);if(dd>bd||Math.abs(t.p.y-f.p.y)>1.4)return;var a=Math.atan2(-dx,-dz);if(Math.abs(angDiff(a,f.yaw))>.75)return;best=t;bd=dd});
      if(best){var back=Math.abs(angDiff(best.yaw,f.yaw))<.9;applyHit(best,back?100:w2.dmg,false,f.id,'knife')}if(me)sfx.play(best?'hit':'tick');return}
    if(w2.boom){var d0=dirOf(f.yaw,f.pitch,.004);A.nades.push({p:mz.clone(),v:d0.multiplyScalar(30).add(new THREE.Vector3(0,2.5,0)),t:0,by:f.id,m:nadeMesh(mz)});if(A.mp&&me)send({t:'fa-g',o:[+mz.x.toFixed(2),+mz.y.toFixed(2),+mz.z.toFixed(2)],v:[+A.nades[A.nades.length-1].v.x.toFixed(2),+A.nades[A.nades.length-1].v.y.toFixed(2),+A.nades[A.nades.length-1].v.z.toFixed(2)]});return}
    var first=null;
    for(var i=0;i<w2.pel;i++){var d=dirOf(f.yaw,f.pitch,sp),r=hitscan(o,d,220,f.id),end=o.clone().addScaledVector(d,Math.min(r.t,220));if(!first)first=end;
      if(i<3)tracer(mz,end,me?0xffe2a0:0xffc890);
      if(r.f){var mul=r.part==='head'?w2.hm:r.part==='leg'?.8:1,dmg=w2.dmg*mul*falloff(w2,r.t);spark(end,0x9a1a10);applyHit(r.f,dmg,r.part==='head',f.id,f.w)}
      else if(r.b&&r.t<220){spark(end,0xcfc8bb);if(!r.b.ground&&i<2)decal(end,r.b,d)}}
    if(A.mp&&me&&first)send({t:'fa-s',o:[+mz.x.toFixed(2),+mz.y.toFixed(2),+mz.z.toFixed(2)],e:[+first.x.toFixed(2),+first.y.toFixed(2),+first.z.toFixed(2)]})}
  function nadeMesh(p){var m=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8),lam(0x3a4a2a));m.position.copy(p);A.C.scene.add(m);return m}
  function nadeStep(dt){A.nades=A.nades.filter(function(n){n.t+=dt;n.v.y-=GRAV*.55*dt;var np=n.p.clone().addScaledVector(n.v,dt),seg=np.clone().sub(n.p),len=seg.length(),dir=seg.clone().normalize(),boom=null;
      var wr=rayWorld(n.p,dir,len+.05);if(wr.b&&wr.t<=len+.05)boom=n.p.clone().addScaledVector(dir,Math.max(0,wr.t-.08));
      if(!boom){var h=hitscan(n.p,dir,len+.05,n.by);if(h.f)boom=n.p.clone().addScaledVector(dir,h.t)}if(!boom&&n.t>3.5)boom=np;
      if(boom){A.C.scene.remove(n.m);explode(boom,n.by,n.fake);return false}n.p.copy(np);n.m.position.copy(np);return true})}
  function explode(pos,by,fake){sfx.play('crash');var ball=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.85,depthWrite:false}));ball.position.copy(pos);A.C.scene.add(ball);A.fx.push({m:ball,t:.32,grow:12});
    for(var i=0;i<10;i++)debris(pos,i%2?0xff8a3d:0x3a3530);if(A.me&&A.me.al&&A.me.p.distanceTo(pos)<14)A.C.shake(8*(1-A.me.p.distanceTo(pos)/14));if(fake)return;
    var RAD=4.8,w2=wd('launcher');Object.keys(A.F).forEach(function(id){var t=A.F[id];if(!t.al)return;var dd=Math.hypot(t.p.x-pos.x,t.p.y+.9-pos.y,t.p.z-pos.z);if(dd>RAD)return;var c=t.p.clone();c.y+=1;if(!los(pos.clone().add(new THREE.Vector3(0,.2,0)),c))return;var dmg=w2.dmg*(1-dd/RAD*.7)*(id===by?.5:1);
      /* chacun applique les dégâts de ses propres explosions (sinon elles comptent deux fois en salon) */applyHit(t,dmg,false,by,'launcher')})}
  /* dégâts : chacun gère sa vie, le chef gère les bots ; sinon le message part sur le réseau */
  function applyHit(t,dmg,head,by,wk){if(by===myId()&&t!==A.me&&pv('one'))dmg=1000;if(by===myId()&&t!==A.me)hitMark(false,head);
    if(t===A.me)hurtMe(dmg,head,by,wk);else if(t.kind==='bot'&&auth())hurtBot(t,dmg,head,by,wk);else if(A.mp)send({t:'fa-h',to:t.id,d:Math.round(dmg),h:head?1:0,by:by,w:wk})}
  function hurtMe(dmg,head,by,wk){var me=A.me;if(pv('god')||!me||!me.al||me.prot>0||A.freeze>0||A.over)return;me.hp-=dmg;me.hurtT=0;A.hurtFx=Math.min(1,A.hurtFx+dmg/60);sfx.play('hurt');var src=A.F[by];if(src&&by!==me.id)dmgDir(src.p);
    if(me.hp<=0){me.hp=0;killed(me.id,by,wk,head)}hud()}
  function hurtBot(b,dmg,head,by,wk){if(!b.al||b.prot>0||A.freeze>0||A.over)return;b.hp-=dmg;b.hurtT=0;var ai=b.ai;if(ai&&by&&by!==b.id&&A.F[by]){ai.att=by;ai.attT=now();if(!ai.tgt||ai.tgt!==by){ai.mem={x:A.F[by].p.x,z:A.F[by].p.z,t:now()}}if(Math.random()<ai.D.dodge){ai.sDir*=-1;ai.sT=.5+Math.random()*.6;if(Math.random()<.5)ai.jumpQ=true}}
    if(b.hp<=0){b.hp=0;killed(b.id,by,wk,head)}}
  function killed(v,by,wk,head){var ev={t:'fa-k',v:v,by:by||v,w:wk,h:head?1:0};onKill(ev);send(ev)}
  function onKill(ev){var V=A.F[ev.v],SC=A.SC;if(V&&!V.al&&V.deadAt&&now()-V.deadAt<500)return;if(V){V.al=false;V.deadAt=now();V.respT=A.cfg.v==='br'?Infinity:3.2;V.hp=0}
    if(SC[ev.v]){SC[ev.v].d++;if(A.cfg.v==='br'){SC[ev.v].al=false;SC[ev.v].place=aliveN()+1}}
    var kf=ev.by!==ev.v&&SC[ev.by];if(kf){kf.k++;if(ev.h)kf.hs++;if(A.cfg.v==='gg'){var L=ggList();if(ev.w==='knife'&&kf.gg>=L.length-1)kf.ggWin=true;else kf.gg=Math.min(L.length-1,kf.gg+1);var KF=A.F[ev.by];if(KF&&(KF===A.me||(KF.kind==='bot'&&auth()))&&KF.al&&!kf.ggWin){KF.slots=[L[kf.gg]];KF.si=0;KF.w=L[kf.gg];KF.ammo[KF.w]=wd(KF.w).mag;KF.res[KF.w]=Infinity;if(KF===A.me)setWeapon(KF.w)}}}
    var mine=ev.by===myId(),me=ev.v===myId();feedAdd(ev,mine||me);
    if(mine&&!me){hitMark(true,ev.h);sfx.play('kill');A.C.pop(ev.h?'TÊTE !':'ÉLIMINÉ','#e2361b','30px');A.myKills++;if(A.cfg.v==='gg'&&!kf.ggWin)setTimeout(function(){if(A&&!A.over)A.C.pop(wd(A.me.w).n.toUpperCase(),'#f3c623','24px')},500)}
    if(me){sfx.play('die');A.killer=ev.by;A.deadUI(true,ev.by===ev.v?null:(SC[ev.by]||{}).n,ev.w);if(document.pointerLockElement&&A.cfg.v==='br'){}}
    if(V&&V.kind==='bot'&&V.ai){V.ai.path=null}
    hud(true);if(auth())checkEnd()}
  function aliveN(){var n=0;Object.keys(A.SC).forEach(function(k){if(A.SC[k].al&&!A.SC[k].gone)n++});return n}

  /* ---------- effets ---------- */
  function tracer(a,b,col){var geo=new THREE.BufferGeometry().setFromPoints([a,b]),l=new THREE.Line(geo,new THREE.LineBasicMaterial({color:col||0xffe2a0,transparent:true,opacity:.85}));A.C.scene.add(l);A.fx.push({m:l,t:.05})}
  function spark(p,col){var m=new THREE.Mesh(A.spG||(A.spG=new THREE.SphereGeometry(.07,6,4)),new THREE.MeshBasicMaterial({color:col}));m.position.copy(p);A.C.scene.add(m);A.fx.push({m:m,t:.2})}
  function debris(p,col){var m=new THREE.Mesh(A.dbG||(A.dbG=new THREE.BoxGeometry(.16,.16,.16)),new THREE.MeshBasicMaterial({color:col}));m.position.copy(p);A.C.scene.add(m);A.fx.push({m:m,t:.8,v:new THREE.Vector3((Math.random()-.5)*10,Math.random()*9,(Math.random()-.5)*10)})}
  function decal(p,b,d){if(!A.decM)A.decM=new THREE.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
    var n=new THREE.Vector3(),best=1e9;[['x',1,0,0],['y',0,1,0],['z',0,0,1]].forEach(function(a){var d0=Math.abs(p[a[0]]-b[a[0]+'0']),d1=Math.abs(p[a[0]]-b[a[0]+'1']);if(d0<best){best=d0;n.set(-a[1],-a[2],-a[3])}if(d1<best){best=d1;n.set(a[1],a[2],a[3])}});
    var m=new THREE.Mesh(A.decG||(A.decG=new THREE.CircleGeometry(.06,8)),A.decM);m.position.copy(p).addScaledVector(n,.01);m.lookAt(p.clone().add(n));A.C.scene.add(m);A.decals.push(m);if(A.decals.length>90)A.C.scene.remove(A.decals.shift())}
  function fxStep(dt){A.fx=A.fx.filter(function(e){e.t-=dt;if(e.v){e.v.y-=18*dt;e.m.position.addScaledVector(e.v,dt)}if(e.grow){e.m.scale.multiplyScalar(1+e.grow*dt);if(e.m.material)e.m.material.opacity=Math.max(0,e.t*2.5)}if(e.t<=0){A.C.scene.remove(e.m);if(e.m.geometry&&e.m.geometry!==A.spG&&e.m.geometry!==A.dbG)e.m.geometry.dispose();if(e.m.material)e.m.material.dispose();return false}return true})}

  /* ---------- objets au sol : soins et armes ---------- */
  var MED=null;function dessin(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
  function medTex(){return MED||(MED=dessin(64,64,function(g){g.fillStyle='#f1ece2';g.fillRect(0,0,64,64);g.fillStyle='#e2361b';g.fillRect(24,10,16,44);g.fillRect(10,24,44,16)}))}
  function itemMesh(it){var g=new THREE.Group();if(it.k==='hp'){var b=new THREE.Mesh(new THREE.BoxGeometry(.5,.32,.38),new THREE.MeshLambertMaterial({map:medTex()}));g.add(b)}else{var gm=gunMesh(it.w);gm.scale.setScalar(1.3);g.add(gm)}
    var base=new THREE.Mesh(new THREE.CylinderGeometry(.55,.6,.06,20),lam(it.k==='hp'?0xe2361b:0xf3c623));base.position.y=-.62;g.add(base);g.position.set(it.x,it.y+.75,it.z);A.C.scene.add(g);return g}
  function placeItems(){A.items.forEach(function(it){A.C.scene.remove(it.m)});A.items=[];var cfg=A.cfg,r=rng(A.seed*31+7),nh=cfg.v==='br'?Math.max(4,cfg.n):4,nw=cfg.v==='gg'?0:cfg.v==='br'?Math.max(8,cfg.n*2+2):6,spots=[];
    for(var t=0;t<6000&&spots.length<nh+nw;t++){var x=(r()*2-1)*28,z=(r()*2-1)*28,c=cellOf(x,z);if(c<0||!NAV.ok[c])continue;if(spots.some(function(q){return Math.hypot(q.x-x,q.z-z)<5.5}))continue;spots.push({x:x,z:z,y:NAV.h[c]})}
    var arms=cfg.arms.filter(function(k){return k!=='pistol'});if(!arms.length)arms=cfg.arms;
    spots.forEach(function(s,i){var it={id:i,k:i<nh?'hp':'w',w:arms[Math.floor(r()*arms.length)],x:s.x,y:s.y,z:s.z,taken:0};it.m=itemMesh(it);A.items.push(it)})}
  function takeItem(it,f,local){it.taken=cfgRespawn(it);it.m.visible=false;if(local&&A.mp)send({t:'fa-i',id:it.id})}
  function cfgRespawn(it){return A.cfg.v==='br'?Infinity:(it.k==='hp'?15:20)}
  function giveItem(it,f){if(it.k==='hp'){f.hp=Math.min(100,f.hp+50);if(f===A.me){sfx.play('pickup');A.C.pop('+50 VIE','#f1ece2','24px')}return}
    var w2=wd(it.w);if(f.slots.indexOf(it.w)>=0){f.res[it.w]=(f.res[it.w]===Infinity?Infinity:(f.res[it.w]||0)+w2.mag*2);f.ammo[it.w]=Math.max(f.ammo[it.w]||0,w2.mag)}
    else{if(f.slots.length<2)f.slots.push(it.w);else f.slots[f.si]=it.w;f.ammo[it.w]=w2.mag;f.res[it.w]=A.cfg.v==='br'?w2.mag*3:Infinity;f.si=f.slots.indexOf(it.w);f.w=it.w}
    if(f===A.me){sfx.play('pickup');setWeapon(f.w)}}
  function itemsStep(dt){var me=A.me,t=now()/1000;A.pickIt=null;A.items.forEach(function(it){if(it.taken){if(it.taken!==Infinity){it.taken-=dt;if(it.taken<=0){it.taken=0;it.m.visible=true}}return}
      it.m.rotation.y=t*1.6+it.id;it.m.position.y=it.y+.75+Math.sin(t*2+it.id)*.08;
      if(me&&me.al){var d=Math.hypot(me.p.x-it.x,me.p.z-it.z);if(d<1.3&&Math.abs(me.p.y-it.y)<1.3){if(it.k==='hp'){if(me.hp<100){giveItem(it,me);takeItem(it,me,true)}}else if(me.slots.indexOf(it.w)>=0||me.slots.length<2){giveItem(it,me);takeItem(it,me,true)}else A.pickIt=it}}
      if(auth())Object.keys(A.F).forEach(function(id){var b=A.F[id];if(b.kind!=='bot'||!b.al||it.taken)return;if(Math.hypot(b.p.x-it.x,b.p.z-it.z)<1.2&&Math.abs(b.p.y-it.y)<1.3){if(it.k==='hp'&&b.hp>=100)return;if(it.k==='w'&&!botWants(b,it))return;giveItem(it,b);takeItem(it,b,true)}})})}
  function botWants(b,it){if(b.slots.indexOf(it.w)>=0)return (b.res[it.w]||0)<wd(it.w).mag;var cur=b.w;return b.slots.length<2||cur==='pistol'||wd(it.w).dmg/wd(it.w).rate>wd(cur).dmg/wd(cur).rate*1.15}

  /* ---------- l'intelligence des bots ---------- */
  function botReset(b){var D=DIFF[A.cfg.diff]||DIFF.normal;b.ai={D:D,tgt:null,seeT:0,react:0,ax:b.yaw,ay:0,ex:0,ey:0,path:null,pathT:0,goal:null,goalT:0,sDir:Math.random()<.5?-1:1,sT:0,percT:Math.random()*.2,mem:null,att:null,attT:0,state:'roam',coverT:0,stuck:0,stuckP:b.p.clone(),stuckT:0,burst:0,burstT:0,still:0,jumpQ:false,headAim:Math.random()<D.head,crT:0,hearT:0}}
  function enemies(b){return Object.keys(A.F).map(function(k){return A.F[k]}).filter(function(o){return o!==b&&o.al})}
  function perceive(b){var ai=b.ai,D=ai.D,eye=eyeOf(b),best=null,bs=1e9;
    enemies(b).forEach(function(o){var dx=o.p.x-b.p.x,dz=o.p.z-b.p.z,d=Math.hypot(dx,dz);if(d>D.view)return;var a=Math.atan2(-dx,-dz),inF=Math.abs(angDiff(a,ai.ax))<D.fov/2||d<5||(ai.att===o.id&&now()-ai.attT<2500);if(!inF)return;
      var h=o.p.clone();h.y+=o.cr>.5?.95:1.35;if(!los(eye,h)){h.y=o.p.y+(o.cr>.5?.7:1.6);if(!los(eye,h))return}
      var s=d-(o.id===ai.tgt?10:0)-(o.id===ai.att?12:0)+(o.hp/100)*4;if(s<bs){bs=s;best=o}});
    if(best){if(ai.tgt!==best.id){var dd=best.p.distanceTo(b.p);ai.react=D.react*(ai.att===best.id?.65:1)*(.8+Math.random()*.5);ai.ex=(Math.random()<.5?-1:1)*D.err*(.6+Math.random()*.8)*(1+dd/40);ai.ey=(Math.random()-.3)*D.err*(1+dd/40);ai.headAim=Math.random()<D.head}ai.tgt=best.id;ai.seeT=now();ai.mem={x:best.p.x,z:best.p.z,t:now()};if(ai.state==='roam'||ai.state==='chase')ai.state='fight'}
    else{if(ai.tgt){ai.tgt=null;if(ai.state==='fight')ai.state=ai.mem?'chase':'roam'}}
    /* bruit : un coup de feu entendu, on va voir */
    if(!best){for(var i=A.noise.length-1;i>=0;i--){var n=A.noise[i];if(n.id===b.id||now()-n.t>1200)continue;var dn=Math.hypot(n.x-b.p.x,n.z-b.p.z);if(dn<D.hear){ai.mem={x:n.x,z:n.z,t:now()};if(ai.state==='roam')ai.state='chase';break}}}}
  function goTo(b,x,z,force){var ai=b.ai;if(!force&&ai.path&&ai.goal&&Math.hypot(ai.goal.x-x,ai.goal.z-z)<2&&now()-ai.pathT<1500)return;ai.goal={x:x,z:z};ai.path=astar(b.p.x,b.p.z,x,z);ai.pathT=now()}
  /* va à un endroit à l'abri de la vue de l'adversaire */
  function findCover(b,o){var eye=eyeOf(o),best=null,bd=1e9;for(var i=0;i<28;i++){var a=Math.random()*Math.PI*2,r=3+Math.random()*11,x=b.p.x+Math.cos(a)*r,z=b.p.z+Math.sin(a)*r,c=cellOf(x,z);if(c<0||!NAV.ok[c])continue;var cp=cellPos(c),pt=new THREE.Vector3(cp.x,cp.y+1.1,cp.z);if(los(eye,pt))continue;var d=r+(Math.hypot(cp.x-o.p.x,cp.z-o.p.z)<6?20:0);if(d<bd){bd=d;best=cp}}return best}
  function roamGoal(b){var ai=b.ai,cfg=A.cfg;
    if(b.hp<60){var hp=nearestItem(b,'hp');if(hp)return hp}
    if(cfg.v==='br'||b.w==='pistol'){var w=nearestItem(b,'w',true);if(w)return w}
    var en=enemies(b);if(en.length&&Math.random()<.75){var o=en[Math.floor(Math.random()*en.length)],fz=ai.D.n==='Facile'?14:9;return {x:clamp(o.p.x+(Math.random()-.5)*fz*2,-28,28),z:clamp(o.p.z+(Math.random()-.5)*fz*2,-28,28)}}
    var s=A.spawns[Math.floor(Math.random()*A.spawns.length)];return {x:s.x,z:s.z}}
  function nearestItem(b,k,want){var best=null,bd=1e9;A.items.forEach(function(it){if(it.taken||it.k!==k)return;if(want&&!botWants(b,it))return;var d=Math.hypot(it.x-b.p.x,it.z-b.p.z);if(d<bd&&d<35){bd=d;best=it}});return best?{x:best.x,z:best.z}:null}
  function followPath(b,dt){var ai=b.ai,p=ai.path;if(!p||!p.length)return null;
    /* raccourci : saute les points qu'on peut rejoindre en ligne droite */
    ai.smT=(ai.smT||0)-dt;if(ai.smT<=0&&p.length>1){ai.smT=.25;var n=Math.min(p.length-1,6);for(var k=n;k>=1;k--){if(straight(b.p.x,b.p.z,b.p.y,p[k].x,p[k].z)){p.splice(0,k);break}}}
    var w=p[0],dx=w.x-b.p.x,dz=w.z-b.p.z,d=Math.hypot(dx,dz);if(d<.45){p.shift();if(!p.length)return null;w=p[0];dx=w.x-b.p.x;dz=w.z-b.p.z;d=Math.hypot(dx,dz)}
    if(w.y-b.p.y>.6&&d<1.7&&b.ground)ai.jumpQ=true;return {x:dx/(d||1),z:dz/(d||1)}}
  function botStep(b,dt){var ai=b.ai;if(!ai)return;var D=ai.D;if(b.prot>0)b.prot-=dt;
    if(A.freeze>0){phys(b,dt,0,0,0,false);return}
    ai.percT-=dt;if(ai.percT<=0){ai.percT=.16+Math.random()*.08;perceive(b)}
    var o=ai.tgt?A.F[ai.tgt]:null;if(o&&!o.al){o=null;ai.tgt=null;ai.state='roam'}
    var w2=wd(b.w),wx=0,wz=0,spd=WALK*D.spd,jump=false,want=true,dist=o?Math.hypot(o.p.x-b.p.x,o.p.z-b.p.z):0;
    /* recharge */
    if(b.rel>0){b.rel-=dt;if(b.rel<=0){var need=w2.mag-(b.ammo[b.w]||0),have=b.res[b.w]===Infinity?need:Math.min(need,b.res[b.w]||0);b.ammo[b.w]=(b.ammo[b.w]||0)+have;if(b.res[b.w]!==Infinity)b.res[b.w]-=have}}
    else if(!w2.melee&&((b.ammo[b.w]||0)<=0||(!o&&(b.ammo[b.w]||0)<w2.mag*.5))){if(b.res[b.w]===Infinity||(b.res[b.w]||0)>0)b.rel=w2.rel*1.05;else if(b.slots.length>1){b.si=(b.si+1)%b.slots.length;b.w=b.slots[b.si]}}
    /* à couvert quand la vie est basse */
    if(o&&D.cover&&b.hp<D.cover&&ai.state==='fight'&&!w2.melee){var cv=findCover(b,o);if(cv){ai.state='cover';ai.coverT=4+Math.random()*3;goTo(b,cv.x,cv.z,true)}}
    if(ai.state==='cover'){ai.coverT-=dt;if(b.rel<=0&&(b.ammo[b.w]||0)<w2.mag&&(b.res[b.w]===Infinity||b.res[b.w]>0))b.rel=w2.rel;if(ai.coverT<=0||b.hp>=90)ai.state=o?'fight':'roam';var dc=followPath(b,dt);if(dc){wx=dc.x;wz=dc.z;spd=SPRINT*D.spd}}
    else if(o){/* combat : garde sa distance, se décale de côté, saute parfois */
      var pref=PREF[b.w]||15,tox=(o.p.x-b.p.x)/(dist||1),toz=(o.p.z-b.p.z)/(dist||1);
      if(dist>pref*1.35||!o){goTo(b,o.p.x,o.p.z);var df=followPath(b,dt);if(df){wx=df.x;wz=df.z}}else if(dist<pref*.6&&!w2.melee){wx=-tox;wz=-toz}
      ai.sT-=dt;if(ai.sT<=0){ai.sT=.45+Math.random()*(1.3-D.strafe*.5);if(Math.random()<.6)ai.sDir*=-1;if(Math.random()<D.jump)ai.jumpQ=true;ai.crT=(D.n!=='Facile'&&dist>22&&Math.random()<.25&&!w2.melee)?1.2:0}
      var sa=D.strafe*(w2.scope?.3:1);wx+=-toz*ai.sDir*sa;wz+=tox*ai.sDir*sa;spd=WALK*D.spd*(w2.melee?1.45:1)}
    else{/* pas d'ennemi en vue : va voir le dernier endroit connu, sinon se balade vers l'action */
      if(ai.mem&&now()-ai.mem.t<6000&&ai.state==='chase'){goTo(b,ai.mem.x,ai.mem.z);if(Math.hypot(ai.mem.x-b.p.x,ai.mem.z-b.p.z)<1.5){ai.mem=null;ai.state='roam'}}
      else{ai.state='roam';ai.goalT-=dt;if(ai.goalT<=0||!ai.path||!ai.path.length){ai.goalT=5+Math.random()*4;var g=roamGoal(b);goTo(b,g.x,g.z,true)}}
      var dr=followPath(b,dt);if(dr){wx=dr.x;wz=dr.z;spd=(ai.state==='chase'?WALK:SPRINT)*D.spd}else want=false}
    var wl=Math.hypot(wx,wz);if(wl>1){wx/=wl;wz/=wl}
    if(ai.crT>0){ai.crT-=dt;b.cr=1;spd=Math.min(spd,CROUCH)}else b.cr=0;
    /* coincé : saute et cherche un autre chemin */
    ai.stuckT+=dt;if(ai.stuckT>.7){if(want&&wl>.3&&b.p.distanceTo(ai.stuckP)<.35){ai.stuck++;ai.jumpQ=true;ai.sDir*=-1;if(ai.goal)goTo(b,ai.goal.x,ai.goal.z,true);if(ai.stuck>3){ai.stuck=0;ai.goalT=0;ai.path=null}}else ai.stuck=0;ai.stuckT=0;ai.stuckP.copy(b.p)}
    if(ai.jumpQ&&b.ground){jump=true;ai.jumpQ=false}
    var ox=b.p.x,oz=b.p.z;phys(b,dt,wx,wz,spd,jump);b.vx=(b.p.x-ox)/Math.max(dt,1e-3);b.vz=(b.p.z-oz)/Math.max(dt,1e-3);b.gr=b.ground;
    ai.still=Math.hypot(b.vx,b.vz)<1?ai.still+dt:0;
    /* visée : tourne vers la cible avec un temps de réaction, une erreur qui se corrige, une vitesse de rotation limitée */
    var dyaw,dpit;
    if(o){var eye=eyeOf(b),ty=o.p.y+(o.cr>.5?.7:1)*(ai.headAim?1.58:1.2),dx=o.p.x-eye.x,dz=o.p.z-eye.z,dy=ty-eye.y,hd=Math.hypot(dx,dz);
      if(w2.boom){dy=o.p.y+.2-eye.y-hd*hd*.0045}
      dyaw=Math.atan2(-dx,-dz);dpit=Math.atan2(dy,hd);
      var ov=Math.hypot(o.vx||o.v.x||0,o.vz||o.v.z||0);ai.ex+=(Math.random()-.5)*D.err*.12*(ov/6);ai.ex*=Math.exp(-dt*D.focus);ai.ey*=Math.exp(-dt*D.focus);
      dyaw+=ai.ex;dpit+=ai.ey;if(ai.react>0)ai.react-=dt}
    else if(ai.mem&&now()-ai.mem.t<6000){dyaw=Math.atan2(-(ai.mem.x-b.p.x),-(ai.mem.z-b.p.z));dpit=0}
    else if(wl>.2){dyaw=Math.atan2(-wx,-wz);dpit=0}else{dyaw=ai.ax;dpit=0}
    var stY=angDiff(dyaw,ai.ax)*Math.min(1,dt*D.snap),stP=(dpit-ai.ay)*Math.min(1,dt*D.snap),mt=D.turn*dt;ai.ax+=clamp(stY,-mt,mt);ai.ay+=clamp(stP,-mt,mt);ai.ay=clamp(ai.ay,-1.2,1.2);
    b.yaw=ai.ax;b.pitch=ai.ay;
    /* tir */
    if(b.fireCd>0)b.fireCd-=dt;if(ai.burstT>0)ai.burstT-=dt;
    if(o&&ai.react<=0&&b.rel<=0&&b.fireCd<=0&&ai.burstT<=0&&ai.state!=='cover'){
      var tol=Math.atan2(.3,dist)*1.5+w2.spread*.6,err=Math.abs(angDiff(dyaw-ai.ex,ai.ax))+Math.abs(dpit-ai.ey-ai.ay)*.8;
      var inR=w2.melee?dist<2:w2.boom?dist>5:true,scopeOk=!w2.scope||ai.still>.3;
      if(err<tol*2.2&&inR&&scopeOk&&(b.ammo[b.w]>0||w2.melee)){
        var eye2=eyeOf(b),sp=w2.spread*(Math.hypot(b.vx,b.vz)>1.5?1.25:.55)*(b.ground?1:2.2)*(w2.scope&&ai.still>.3?.03:1)*(b.cr?.8:1);
        var mz=eye2.clone().add(new THREE.Vector3(-Math.sin(b.yaw)*.5+Math.cos(b.yaw)*.18,-.25,-Math.cos(b.yaw)*.5-Math.sin(b.yaw)*.18));
        shoot(b,eye2,mz,sp);if(!w2.melee)b.ammo[b.w]--;b.fireCd=w2.rate+(w2.auto?0:Math.random()*D.tap);
        if(w2.auto&&dist>16){ai.burst++;if(ai.burst>=D.burst+Math.floor(Math.random()*3)){ai.burst=0;ai.burstT=.22+Math.random()*.25}}
        if(!A.mp||dist<45)botSound(b)}}
    if(b.hurtT<4.5)b.hurtT+=dt;else if(b.hp<100&&A.cfg.v!=='br')b.hp=Math.min(100,b.hp+30*dt);else if(b.hp<100&&b.hurtT>7)b.hp=Math.min(100,b.hp+8*dt)}
  function botSound(b){var me=A.me;if(!me)return;var d=me.p.distanceTo(b.p);if(d<38&&Math.random()<(d<15?1:.5))sfx.play('shoot')}

  /* ---------- en salon ---------- */
  function send(d){if(A&&A.mp&&A.C&&A.C.net)try{A.C.net.relay(d)}catch(e){}}
  function avOf(id){var pl=(A.C.net.players||[]).filter(function(q){return q.id===id})[0];return pl&&pl.av||null}
  function nameOf(id){var pl=(A.C.net.players||[]).filter(function(q){return q.id===id})[0];return pl?pl.name:'?'}
  function remote(id){var f=A.F[id];if(f)return f;f=mkF(id,nameOf(id),'rp',avOf(id),false);f.tp=new THREE.Vector3();f.seen=0;mkModel(f);f.m.visible=false;return f}
  function onNet(C,msg){if(msg.t!=='rel'||!A)return;var d=msg.d||{},from=msg.from;if(!d.t||d.t.indexOf('fa-')!==0)return;
    if(d.t==='fa-hello'){if(A.host&&A.started&&!A.over)send(goMsg());return}
    if(d.t==='fa-go'){if(A.host)return;A.goMsg=d;if(PP.cur()==='arena'){C.d.start(C);C.go()}return}
    if(!A.started)return;
    if(d.t==='fa-p'){var r=remote(from);if(r===A.me)return;r.tp.set(d.x,d.y,d.z);if(!r.seen){r.p.copy(r.tp)}r.seen=now();r.yaw=d.yw;r.pitch=d.pt;r.w=d.w||'pistol';r.cr=d.cr||0;var wasAl=r.al;r.al=!!d.al;if(r.al&&!wasAl){r.p.copy(r.tp);var pp=r.m&&r.m.userData.parts;if(pp&&pp.root){pp.root.rotation.x=0;pp.root.position.y=0}r.pz={}}r.gr=!!d.g;if(A.host&&!A.SC[from])A.SC[from]={n:r.n,k:0,d:0,hs:0,gg:0,al:true,place:0};return}
    if(d.t==='fa-b'){if(A.host)return;d.b.forEach(function(e){var f=A.F[e[0]];if(!f)return;f.tp.set(e[1],e[2],e[3]);if(!f.seen)f.p.copy(f.tp);f.seen=now();f.yaw=e[4];f.pitch=e[5];f.w=e[6];var was=f.al;f.al=!!e[7];if(f.al&&!was){f.p.copy(f.tp);var pp=f.m&&f.m.userData.parts;if(pp&&pp.root){pp.root.rotation.x=0;pp.root.position.y=0}f.pz={}}f.cr=e[8];f.gr=!!e[10];if(e[9]>f.shots){f.shots=e[9];f.fireT=.07;var eye=f.p.clone();eye.y+=f.cr>.5?EYEC:EYE;var dd=dirOf(f.yaw,f.pitch,0),wr=hitscan(eye,dd,200,f.id);tracer(eye.clone().addScaledVector(dd,.6),eye.clone().addScaledVector(dd,Math.min(wr.t,200)),0xffc890);botSound(f)}});return}
    if(d.t==='fa-s'){var a=new THREE.Vector3(d.o[0],d.o[1],d.o[2]),e2=new THREE.Vector3(d.e[0],d.e[1],d.e[2]);tracer(a,e2,0xffc890);var rf=A.F[from];if(rf){rf.fireT=.07;A.noise.push({x:rf.p.x,z:rf.p.z,id:from,t:now()})}if(A.me&&A.me.p.distanceTo(a)<40)sfx.play('shoot');return}
    if(d.t==='fa-g'){var n={p:new THREE.Vector3(d.o[0],d.o[1],d.o[2]),v:new THREE.Vector3(d.v[0],d.v[1],d.v[2]),t:0,by:from,fake:true};n.m=nadeMesh(n.p);A.nades.push(n);return}
    if(d.t==='fa-h'){if(d.to===myId())hurtMe(d.d,!!d.h,d.by,d.w);else if(A.host){var b=A.F[d.to];if(b&&b.kind==='bot')hurtBot(b,d.d,!!d.h,d.by,d.w)}return}
    if(d.t==='fa-k'){onKill(d);return}
    if(d.t==='fa-sc'){if(A.host)return;Object.keys(d.sc).forEach(function(k){A.SC[k]=Object.assign(A.SC[k]||{},d.sc[k])});A.time=d.tm;return}
    if(d.t==='fa-i'){var it=A.items[d.id];if(it&&!it.taken){it.taken=cfgRespawn(it);it.m.visible=false}return}
    if(d.t==='fa-end'){if(A.host)return;A.SC=d.sc;finish(d.why);return}
    if(d.t==='fa-bye'){var g=A.F[from];if(g&&g!==A.me){if(g.m)C.scene.remove(g.m);delete A.F[from];if(A.SC[from]){A.SC[from].gone=true;A.SC[from].al=false}}if(from==='host'&&!A.over){finish('host')}return}}
  function goMsg(){var cfg=A.cfg;return {t:'fa-go',cfg:cfg,seed:A.seed,tm:A.time,bots:A.botRoster,sc:A.SC,order:A.order}}
  function mpStep(dt){var me=A.me;A.sendT-=dt;if(A.sendT<=0&&me){A.sendT=.066;send({t:'fa-p',x:+me.p.x.toFixed(2),y:+me.p.y.toFixed(2),z:+me.p.z.toFixed(2),yw:+me.yaw.toFixed(2),pt:+me.pitch.toFixed(2),w:me.w,cr:me.cr>.5?1:0,al:me.al?1:0,g:me.ground?1:0});
      if(A.host){var bl=[];Object.keys(A.F).forEach(function(id){var b=A.F[id];if(b.kind!=='bot')return;bl.push([id,+b.p.x.toFixed(2),+b.p.y.toFixed(2),+b.p.z.toFixed(2),+b.yaw.toFixed(2),+b.pitch.toFixed(2),b.w,b.al?1:0,b.cr>.5?1:0,b.shots,b.ground?1:0])});if(bl.length)send({t:'fa-b',b:bl})}}
    if(A.host){A.scT-=dt;if(A.scT<=0){A.scT=1;send({t:'fa-sc',sc:A.SC,tm:+A.time.toFixed(1)})}}
    Object.keys(A.F).forEach(function(id){var r=A.F[id];if(r===A.me||!r.tp||(r.kind==='bot'&&A.host))return;var k=Math.min(1,dt*14),ox=r.p.x,oz=r.p.z;r.p.lerp(r.tp,k);r.vx=(r.p.x-ox)/Math.max(dt,1e-3);r.vz=(r.p.z-oz)/Math.max(dt,1e-3);
      if(r.m)r.m.visible=!!r.seen&&now()-r.seen<5000;if(r.kind==='rp'&&r.seen&&now()-r.seen>8000&&r.al){r.al=false}})}

  /* ---------- fin de partie ---------- */
  function ranking(){var SC=A.SC,ids=Object.keys(SC).filter(function(k){return !SC[k].gone||SC[k].k>0}),v=A.cfg.v;
    return ids.map(function(k){return Object.assign({id:k},SC[k])}).sort(function(a,b){if(v==='gg'){if(!!b.ggWin!==!!a.ggWin)return b.ggWin?1:-1;if(b.gg!==a.gg)return b.gg-a.gg}if(v==='br'){if(a.al!==b.al)return b.al?1:-1;if(!a.al&&a.place!==b.place)return a.place-b.place}return b.k-a.k||a.d-b.d||b.hs-a.hs})}
  function checkEnd(){if(A.over||!A.started)return;var cfg=A.cfg,SC=A.SC,why=null;
    if(cfg.v==='gg'){Object.keys(SC).forEach(function(k){if(SC[k].ggWin)why='gg'})}
    else if(cfg.v==='br'){if(aliveN()<=1&&Object.keys(SC).length>1)why='br'}
    else if(cfg.win==='kills'){Object.keys(SC).forEach(function(k){if(SC[k].k>=cfg.kills)why='kills'})}
    if(!why&&cfg.time>0&&A.time>=cfg.time*60)why='time';
    if(why){if(A.mp)send({t:'fa-end',sc:SC,why:why});finish(why)}}
  function boardHtml(cls){var rk=ranking(),me=myId(),v=A.cfg.v,L=ggList();
    return '<table class="fa-tab '+(cls||'')+'"><tr><th>#</th><th>Joueur</th>'+(v==='gg'?'<th class="n">Arme</th>':'')+'<th class="n">Kills</th><th class="n">Morts</th><th class="n">Têtes</th></tr>'+rk.map(function(r,i){return '<tr class="'+(r.id===me?'me':'')+(v==='br'&&!r.al?' out':'')+'"><td>'+(i+1)+'</td><td>'+esc(r.n||'?')+(r.bot?' <small>bot</small>':'')+'</td>'+(v==='gg'?'<td class="n">'+(r.gg+1)+'/'+L.length+'</td>':'')+'<td class="n">'+r.k+'</td><td class="n">'+r.d+'</td><td class="n">'+r.hs+'</td></tr>'}).join('')+'</table>'}
  function finish(why){if(A.over)return;A.over=true;var C=A.C;C.stop();if(document.pointerLockElement)try{document.exitPointerLock()}catch(e){}if(A.ui)A.ui.hidden=true;
    var rk=ranking(),first=rk[0],me=myId(),win=first&&first.id===me,my=A.SC[me]||{k:0};
    if(why==='host'){C.over('Partie arrêtée','Le chef du salon a quitté la partie.<br>'+boardHtml(),'OK',function(){C.hide();waitScreen()});return}
    sfx.play(win?'win':'lose');if(win)C.win();var rec=C.best('kills',my.k);
    var t=why==='gg'?'Gun Game':why==='br'?'Dernier debout':why==='kills'?A.cfg.kills+' kills':'Temps écoulé';
    C.over(win?'Victoire !':(first?esc(first.n)+' gagne':'Fin de la partie'),'<b>'+t+'</b> · tes kills : <b>'+my.k+'</b>'+(rec?' · <b>nouveau record</b>':'')+boardHtml()+(A.mp&&!A.host?'':'<small>Mêmes règles avec Rejouer · pour les changer, clique sur un mode au-dessus</small>'),A.mp&&!A.host?'OK':'Rejouer',A.mp&&!A.host?function(){C.hide();waitScreen()}:null);var ob=$x('arena-opts');if(ob)ob.hidden=true}
  function waitScreen(){var C=A.C;C.over('Fight Arena','Le chef du salon choisit les règles et lance la partie. Tu démarres avec lui.',false);optsUI()}

  /* ---------- interface ---------- */
  function ui(){var st=A.C.cv.parentNode;if(!A.ui||!A.ui.parentNode){var d=document.createElement('div');d.className='fa-ui';
      d.innerHTML='<div class="fa-cross"><i class="v"></i><i class="v"></i><i class="h"></i><i class="h"></i><b></b></div><div class="fa-hit"><i></i><i></i><i></i><i></i></div><div class="fa-scope" hidden><i></i></div><div class="fa-hurt"></div><div class="fa-dmg"></div>'+
        '<div class="fa-top"><div><b class="tm">0:00</b></div><div class="goal"></div><div class="rk"></div></div><div class="fa-feed"></div><div class="fa-pick" hidden></div><div class="fa-spec" hidden></div>'+
        '<div class="fa-hp"><span>VIE</span><b>100</b><div class="bar"><i></i></div></div><div class="fa-slots"></div><div class="fa-ammo"><span class="wn"></span><b class="am">0</b><small class="rs"></small></div><div class="fa-board" hidden></div><div class="fa-dead" hidden></div>';
      st.appendChild(d);A.ui=d}
    var U=A.ui;A.q=function(s){return U.querySelector(s)};
    A.deadUI=function(on,by,w){var el=A.q('.fa-dead');if(!on){el.hidden=true;return}el.hidden=false;el.innerHTML='<b>'+(by?'ÉLIMINÉ':'MORT')+'</b>'+(by?'par '+esc(by)+' · '+esc(wd(w||'pistol').n):'')+'<br><small>'+(A.cfg.v==='br'?'Tu regardes la fin de la partie (clic : joueur suivant)':'Retour dans <span class="rt">3</span> s')+'</small>'};
    U.hidden=false;hud(true)}
  function hud(full){if(!A||!A.ui||!A.me)return;var me=A.me,w2=wd(me.w),q=A.q;
    var hpE=q('.fa-hp');hpE.querySelector('b').textContent=Math.ceil(me.hp);hpE.querySelector('.bar i').style.width=me.hp+'%';hpE.classList.toggle('low',me.hp<35);
    q('.wn').textContent=w2.n;q('.am').textContent=w2.melee?'—':(me.rel>0?'…':(me.ammo[me.w]||0));q('.rs').textContent=w2.melee?'':(me.res[me.w]===Infinity?'/ ∞':'/ '+(me.res[me.w]||0));
    if(full){var K2=PP.fpsKit,KN='M4 13h30l14-5h8l-6 9H34v-2H4z';q('.fa-slots').innerHTML=me.slots.map(function(k,i){var g=K2.GUNS[k]||{tier:0};return '<div class="fa-slot t'+(g.tier||0)+(k===me.w?' on':'')+'"><kbd>'+(i+1)+'</kbd><svg viewBox="0 0 64 24"><path d="'+(K2.icon?K2.icon(k):'')+'"/></svg><small>'+esc(wd(k).n)+'</small></div>'}).join('')+(me.slots.indexOf('knife')<0?'<div class="fa-slot kn'+(me.w==='knife'?' on':'')+'"><kbd>V</kbd><svg viewBox="0 0 64 24"><path d="'+KN+'"/></svg><small>Couteau</small></div>':'');
      var rk=ranking(),mi=0;rk.forEach(function(r,i){if(r.id===myId())mi=i});var my=A.SC[myId()]||{k:0,d:0},cfg=A.cfg,L=ggList();
      q('.rk').innerHTML='<b>'+(mi+1)+(mi?'e':'er')+'</b>/'+rk.length+' · '+my.k+' kills'+(cfg.v==='gg'?' · arme '+((my.gg||0)+1)+'/'+L.length:'');
      var goal=cfg.v==='gg'?'GUN GAME':cfg.v==='br'?aliveN()+' EN VIE':cfg.win==='kills'?'PREMIER À '+cfg.kills:cfg.win==='time'?'MEILLEUR SCORE':'ILLIMITÉ';q('.goal').textContent=goal;
      if(!q('.fa-board').hidden)q('.fa-board').innerHTML='<h4>Classement</h4>'+boardHtml()}}
  function timeHud(){if(!A.ui)return;var cfg=A.cfg,t=cfg.time>0?Math.max(0,cfg.time*60-A.time):A.time,m=Math.floor(t/60),s=Math.floor(t%60);A.q('.tm').textContent=m+':'+(s<10?'0':'')+s}
  function feedAdd(ev,mine){var SC=A.SC,k=SC[ev.by]||{},v=SC[ev.v]||{},el=document.createElement('div');if(mine)el.className='me';
    el.innerHTML=ev.by===ev.v?esc(v.n||'?')+'<em>✕</em>':esc(k.n||'?')+'<em>'+esc(wd(ev.w||'pistol').n)+(ev.h?' · tête':'')+'</em>'+esc(v.n||'?');var fd=A.q&&A.q('.fa-feed');if(!fd)return;fd.insertBefore(el,fd.firstChild);while(fd.children.length>5)fd.removeChild(fd.lastChild);setTimeout(function(){el.remove()},6000)}
  function hitMark(kill,head){var h=A.q&&A.q('.fa-hit');if(!h)return;h.style.color=kill||head?'#e2361b':'#fff';h.style.opacity=1;h.style.transform='scale('+(kill?1.35:1)+')';A.hitT=kill?.3:.15;if(!kill)sfx.play('hit')}
  function dmgDir(src){var me=A.me,el=A.q('.fa-dmg');if(!el)return;var a=Math.atan2(-(src.x-me.p.x),-(src.z-me.p.z)),rel=angDiff(a,me.yaw),i=document.createElement('i');i.style.transform='rotate('+(-rel)+'rad)';i.style.opacity=.9;el.appendChild(i);setTimeout(function(){i.style.transition='opacity .6s';i.style.opacity=0},250);setTimeout(function(){i.remove()},900)}

  /* ---------- réglages dans l'écran de départ ---------- */
  function optsUI(){var C=A&&A.C;if(!C)return;var host=$x('arena-start'),box=$x('arena-opts');if(!host)return;
    if(!box){box=document.createElement('div');box.id='arena-opts';box.className='fa-opts';host.parentNode.insertBefore(box,host);
      box.addEventListener('click',function(e){var b=e.target.closest('[data-o]');if(!b)return;var k=b.dataset.o,v=b.dataset.v;
        if(k==='arm'){var i=OP.arms.indexOf(v);if(i>=0){if(OP.arms.length>1)OP.arms.splice(i,1)}else OP.arms.push(v)}
        else if(k==='open'){A.optOpen=v==='1';optsUI();return}
        else if(k==='armall')OP.arms=v==='all'?WL.slice():['rifle'];
        else OP[k]=isNaN(+v)?v:+v;
        saveOP();optsUI();if(k==='map'&&A&&!A.started){rebuild(OP.map)}})}
    var show=!A.mp||A.host;box.hidden=!show;if(!show)return;
    function row(k,label,list,cls,dis){return '<div class="sn-opt'+(cls?' '+cls:'')+(dis?' dis':'')+'"><span>'+label+'</span>'+list.map(function(o){return '<button type="button" data-o="'+k+'" data-v="'+o[0]+'" class="'+(String(OP[k])===String(o[0])?'on':'')+'">'+o[1]+'</button>'}).join('')+'</div>'}
    var duel=A.mode==='duel',on=A.mp,ffa=OP.v==='ffa';
    if(!A.optOpen){var vn={ffa:'Free For All',br:'Battle Royale',gg:'Gun Game'}[OP.v],wn=OP.v!=='ffa'?'':OP.win==='kills'?' · premier à '+OP.kills+' kills':OP.win==='time'?' · meilleur score':' · illimité',tn=(ffa&&OP.win==='inf')||!OP.time?'':' · '+OP.time+' min';
      box.className='fa-sum';box.innerHTML='<span>'+vn+wn+tn+' · '+(on?'+'+OP.bots+' bots':(duel?2:OP.n)+' joueurs')+' · bots '+DIFF[OP.diff].n.toLowerCase()+' · '+MAPS[OP.map]+' · '+OP.arms.length+' armes</span><button type="button" data-o="open" data-v="1">Changer les règles</button>';return}
    box.className='fa-opts';box.innerHTML='<div class="sn-opt full" style="justify-content:flex-end"><button type="button" data-o="open" data-v="0">Fermer les règles</button></div>'+row('v','Mode',[['ffa','Free For All'],['br','Battle Royale'],['gg','Gun Game']])+
      row('win','Victoire',[['kills','Premier à X kills'],['time','Meilleur score'],['inf','Illimité']],'',!ffa)+
      row('kills','Kills',[[5,'5'],[10,'10'],[20,'20'],[30,'30']],'',!ffa||OP.win!=='kills')+
      row('time','Durée',[[3,'3 min'],[5,'5 min'],[10,'10 min'],[15,'15 min'],[0,'Sans limite']],'',ffa&&OP.win==='inf')+
      (on?row('bots','Bots en plus',[[0,'0'],[1,'1'],[2,'2'],[4,'4'],[6,'6']]):row('n','Joueurs',[[2,'2'],[4,'4'],[6,'6'],[8,'8'],[12,'12']],'',duel))+
      row('diff','Bots',Object.keys(DIFF).map(function(k){return [k,DIFF[k].n]}))+
      row('map','Carte',Object.keys(MAPS).map(function(k){return [k,MAPS[k]]}))+
      '<div class="sn-opt full"><span>Armes</span>'+WL.map(function(k){return '<button type="button" data-o="arm" data-v="'+k+'" class="'+(OP.arms.indexOf(k)>=0?'on':'off')+'">'+esc(wd(k).n)+'</button>'}).join('')+'<button type="button" data-o="armall" data-v="all">Toutes</button></div>'}
  function $x(id){return document.getElementById(id)}

  /* ---------- souris ---------- */
  document.addEventListener('mousemove',function(e){if(!A||!A.C||document.pointerLockElement!==A.C.cv||!A.C.running)return;var me=A.me;
    if(!me||!me.al){if(A.cfg&&A.cfg.v==='br'){A.specYaw=(A.specYaw||0)-e.movementX*.004}return}
    var sens=.0022*(+localStorage.getItem(PP.key('fa-sens'))||1)*(A.C.cam.fov/FOV);me.yaw-=e.movementX*sens;me.pitch=clamp(me.pitch-e.movementY*sens,-1.5,1.5);A.swayX+=e.movementX*.00006;A.swayY+=e.movementY*.00006});
  document.addEventListener('wheel',function(e){if(!A||!A.C||!A.C.running||PP.cur()!=='arena'||!A.me||!A.me.al||A.me.slots.length<2)return;var me=A.me;me.si=(me.si+(e.deltaY>0?1:me.slots.length-1))%me.slots.length;setWeapon(me.slots[me.si])},{passive:true});
  document.addEventListener('contextmenu',function(e){if(A&&A.C&&e.target===A.C.cv)e.preventDefault()});
  /* clic gauche + clic droit en même temps : les « pointer events » n'envoient pas le 2e bouton, on écoute donc la souris directement */
  function inGame(e){return A&&A.C&&A.C.running&&A.me&&PP.cur()==='arena'&&(document.pointerLockElement===A.C.cv||e.target===A.C.cv)}
  document.addEventListener('mousedown',function(e){if(!inGame(e))return;if(!A.me.al&&A.cfg.v==='br'){A.specI=(A.specI||0)+1;return}if(e.button===2)A.adsK=true;else if(e.button===0){A.trig=true;A.trigUsed=false;tryFire();A.trigUsed=true}});
  document.addEventListener('mouseup',function(e){if(!A||!A.C)return;if(e.button===2)A.adsK=false;else if(e.button===0){A.trig=false;A.trigUsed=false}});
  document.addEventListener('keydown',function(e){if(PP.cur()==='arena'&&e.code==='Tab'&&A&&A.C&&A.C.running){e.preventDefault()}},true);

  /* ---------- joueur ---------- */
  /* pouvoirs d'admin (pouvoirs.js) */
  function pv(k){return !!PP.pouv&&PP.pouv.on('arena',k)}
  function pvArmes(f){Object.keys(PP.fpsKit.GUNS).forEach(function(k){if(k==='laser'||f.slots.indexOf(k)>=0||!wd(k))return;f.slots.push(k);f.ammo[k]=wd(k).mag;f.res[k]=Infinity})}
  function tryFire(){var me=A.me,w2=wd(me.w);if(!me.al||A.freeze>0||me.fireCd>0||A.swap>0||A.over)return;
    if(w2.melee){me.fireCd=w2.rate;A.knifeT=.3;shoot(me,eyeOf(me),eyeOf(me),0);return}
    if(me.rel>0)return;if((me.ammo[me.w]||0)<=0){reload();return}
    me.ammo[me.w]--;me.fireCd=w2.rate;A.sprintLock=.25;
    var mv=Math.hypot(me.v.x,me.v.z),sp=curSpread();
    var o=eyeOf(me),mz=muzzleWorld();shoot(me,o,mz,sp);
    /* recul : la caméra monte, l'arme recule */
    var kick=w2.kick*(A.ads>.5?.55:.8)*(me.cr>.5?.75:1);me.pitch=Math.min(1.5,me.pitch+kick*(.55+Math.random()*.3));me.yaw+=(Math.random()-.5)*kick*.45;A.recoil=Math.min(1.4,A.recoil+.25+w2.kick*6);A.recP+=kick*.6;
    sfx.play('shoot');var fl=A.vg&&A.vg.userData.flash;if(fl&&!(w2.scope&&A.ads>.9)){fl.visible=true;fl.rotation.z=Math.random()*3;fl.scale.setScalar(w2.pel>1?1.6:1);A.flashT=.045}if(A.mLight)A.mLight.intensity=4;
    if(A.vg&&A.vg.userData.pump)A.pumpT=.45;if(A.vg&&A.vg.userData.slide)A.slideT=.08;hud()}
  function curSpread(){var me=A.me,w2=wd(me.w),mv=Math.hypot(me.v.x,me.v.z),s=w2.spread*1.25;if(A.ads>.6)s=w2.scope?.0012:w2.spread*(w2.pel>1?.75:.3);
    if(mv>1)s*=1+(mv/WALK)*(A.ads>.6?.6:.5);if(!me.ground)s*=2.4;if(me.cr>.5)s*=.78;if(w2.scope&&A.ads<.6)s=Math.max(s,.09);return s+A.recoil*.006}
  function muzzleWorld(){var vg=A.vg;if(!vg)return eyeOf(A.me);var m=vg.userData.mz.clone().multiplyScalar(vg.scale.x).add(vg.position);
    /* le canon est dans la scène de l'arme : on le ramène dans le monde avec l'orientation de la caméra */var q=A.C.cam.quaternion;m.applyQuaternion(q).add(A.C.cam.position);return m}
  function reload(){var me=A.me,w2=wd(me.w);if(w2.melee||me.rel>0||(me.ammo[me.w]||0)>=w2.mag)return;if(me.res[me.w]!==Infinity&&(me.res[me.w]||0)<=0){A.C.pop('PLUS DE MUNITIONS','#e2361b','20px');return}me.rel=w2.rel;sfx.play('tick');hud()}
  function meStep(dt){var me=A.me,k=A.C.keys,w2=wd(me.w);
    if(!me.al){if(A.cfg.v!=='br'){me.respT-=dt;var rt=A.q('.rt');if(rt)rt.textContent=Math.max(0,Math.ceil(me.respT));if(me.respT<=0)spawn(me)}return}
    if(me.prot>0)me.prot-=dt;
    if(A.cfg.v!=='gg'&&me.slots.length<8&&pv('armes')){pvArmes(me);hud(true)}
    if(!w2.melee&&pv('mun')&&me.ammo[me.w]<w2.mag){me.ammo[me.w]=w2.mag;me.rel=0;hud()}
    var fw=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),st=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0);
    var cr=k.KeyC||k.ControlLeft;if(!cr&&me.cr>.5&&hit(me.p.x-R,me.p.y+1.2,me.p.z-R,me.p.x+R,me.p.y+1.8,me.p.z+R))cr=true;me.cr=cr?1:0;
    var sprint=(k.ShiftLeft||k.ShiftRight)&&fw>0&&!cr&&A.adsK!==true&&A.sprintLock<=0&&me.rel<=0;A.sprinting=sprint;
    var spd=cr?CROUCH:sprint?SPRINT:WALK;if(A.ads>.5)spd*=.62;
    var sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),wx=-sy*fw+cy*st,wz=-cy*fw-sy*st,l=Math.hypot(wx,wz);if(l>1){wx/=l;wz/=l}
    if(A.freeze>0){wx=wz=0}
    var wasAir=!me.ground,vy=me.v.y;phys(me,dt,wx,wz,spd,!!k.Space&&A.freeze<=0);if(wasAir&&me.ground&&vy<-6)A.land=Math.min(1,-vy/16);
    me.vx=me.v.x;me.vz=me.v.z;me.gr=me.ground;
    /* visée : clic droit maintenu */
    var wantAds=!!A.adsK&&!sprint&&me.rel<=0&&A.swap<=0&&!w2.melee;A.ads+=((wantAds?1:0)-A.ads)*Math.min(1,dt*(wantAds?11:14));
    if(me.fireCd>0)me.fireCd-=dt;if(A.swap>0)A.swap-=dt;if(A.sprintLock>0)A.sprintLock-=dt;
    if(me.rel>0){me.rel-=dt;if(me.rel<=0){var need=w2.mag-(me.ammo[me.w]||0),have=me.res[me.w]===Infinity?need:Math.min(need,me.res[me.w]||0);me.ammo[me.w]=(me.ammo[me.w]||0)+have;if(me.res[me.w]!==Infinity)me.res[me.w]-=have;sfx.play('tick');hud()}}
    if(A.trig&&(w2.auto||!A.trigUsed)){tryFire();A.trigUsed=true}
    A.recoil=Math.max(0,A.recoil-dt*(A.trig&&w2.auto?2.2:5));
    /* le recul revient un peu tout seul quand on arrête de tirer */if(!A.trig&&A.recP>0){var rb=Math.min(A.recP,dt*1.6);me.pitch-=rb*.6;A.recP-=rb}
    if(me.hurtT<4)me.hurtT+=dt;else if(me.hp<100){me.hp=Math.min(100,me.hp+(A.cfg.v==='br'?(me.hurtT>6?8:0):30)*dt);hud()}
    var pk=A.q('.fa-pick');if(A.pickIt){pk.hidden=false;pk.innerHTML='<kbd>E</kbd>Prendre '+esc(wd(A.pickIt.w).n)+' (à la place de '+esc(wd(me.w).n)+')'}else pk.hidden=true}
  /* caméra et arme en main */
  function camStep(dt){var me=A.me,cam=A.C.cam,w2=wd(me.w);
    if(!me.al){/* mort : on regarde le tueur, ou on suit un joueur en vie (Battle Royale) */
      var tgt=A.F[A.killer];if(A.cfg.v==='br'){var al=Object.keys(A.F).map(function(k){return A.F[k]}).filter(function(f){return f.al});if(al.length){A.specI=(A.specI||0)%al.length;tgt=al[A.specI]}var sp=A.q('.fa-spec');sp.hidden=!tgt;if(tgt)sp.textContent='Tu regardes '+(A.SC[tgt.id]||{n:'?'}).n}
      if(tgt&&tgt!==me){var yaw=A.cfg.v==='br'?(A.specYaw||0):tgt.yaw,dx=Math.sin(yaw)*4.2,dz=Math.cos(yaw)*4.2;var to=new THREE.Vector3(tgt.p.x+dx,tgt.p.y+2.6,tgt.p.z+dz);cam.position.lerp(to,Math.min(1,dt*4));cam.lookAt(tgt.p.x,tgt.p.y+1.3,tgt.p.z)}else{cam.position.y+=(me.p.y+3-cam.position.y)*Math.min(1,dt*2)}
      cam.fov+=(FOV-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix();if(A.vg)A.vg.visible=false;A.q('.fa-scope').hidden=true;A.q('.fa-cross').style.opacity=0;return}
    A.q('.fa-spec').hidden=true;
    var eyeH=me.cr>.5?EYEC:EYE;A.eyeY=(A.eyeY==null?eyeH:A.eyeY+(eyeH-A.eyeY)*Math.min(1,dt*12));
    var mv=Math.hypot(me.v.x,me.v.z);A.bob+=dt*mv*(A.sprinting?1.25:1.05)*(me.ground?1:0);A.land=Math.max(0,A.land-dt*3);
    var bobY=Math.sin(A.bob*2)*.035*(mv/WALK)*(1-A.ads*.85)-A.land*.12;
    cam.position.set(me.p.x,me.p.y+A.eyeY+bobY,me.p.z);cam.rotation.order='YXZ';cam.rotation.set(me.pitch,me.yaw,0);
    var AK=(A.vg&&A.vg.userData.ads||{}).k,scoped=(AK==='sniper'||AK==='scope')&&A.ads>.85,fovT=A.ads>.01?(scoped?w2.zoom:FOV-(FOV-w2.zoom)*.5):FOV;if(A.sprinting)fovT+=6;cam.fov+=(fovT-cam.fov)*Math.min(1,dt*(scoped?20:12));cam.updateProjectionMatrix();
    /* arme : hanche ↔ visée (le viseur de l'arme vient au centre de l'écran) */
    var vg=A.vg;if(!vg)return;vg.visible=!scoped;A.q('.fa-scope').hidden=!scoped;
    var a=A.ads,AD=vg.userData.ads||{},hx=.15,hy=-.115,hz=-.36,adY=w2.melee?hy:AD.ed?-AD.y*VS:-(w2.sight||.1)*VS-.036,adZ=AD.ed?-AD.ed-AD.z*VS:-.47,ax=hx+(0-hx)*a,ay=hy+(adY-hy)*a,az=hz+(adZ-hz)*a;
    A.swayX*=Math.exp(-dt*8);A.swayY*=Math.exp(-dt*8);var sw=1-a*.85;
    var bx=Math.cos(A.bob)*.012*(mv/WALK)*sw,by=Math.abs(Math.sin(A.bob))*.012*(mv/WALK)*sw;
    var rl=me.rel>0?Math.sin(Math.min(1,1-me.rel/w2.rel)*Math.PI):0,swp=A.swap>0?A.swap/.3:0,spr=A.sprinting?1:0;A.sprK=(A.sprK||0)+(spr-(A.sprK||0))*Math.min(1,dt*8);
    vg.position.set(ax+bx-A.swayX*sw+A.sprK*.04,ay+by+A.swayY*sw-rl*.12-swp*.25-A.sprK*.05,az+A.recoil*.05*(1-a*.5));
    vg.rotation.set(A.recoil*.09*(1-a*.6)+rl*.6-swp*.8-A.sprK*.35,A.sprK*.55+(A.knifeT>0?-.6:0),rl*.35+A.sprK*.25);if(A.knifeT>0){A.knifeT-=dt;vg.position.z-=.12*Math.sin(A.knifeT/.3*Math.PI)}
    if(A.flashT>0){A.flashT-=dt;if(A.flashT<=0&&vg.userData.flash)vg.userData.flash.visible=false}
    if(A.mLight)A.mLight.intensity=Math.max(0,A.mLight.intensity-dt*60);
    if(vg.userData.pump){A.pumpT=Math.max(0,(A.pumpT||0)-dt);vg.userData.pump.position.z=vg.userData.pump0+Math.sin(Math.min(1,(.45-A.pumpT)/.45)*Math.PI)*.08*(A.pumpT>0?1:0)}
    if(vg.userData.slide){A.slideT=Math.max(0,(A.slideT||0)-dt);vg.userData.slide.position.z=vg.userData.slide0+(A.slideT>0?.04:0)}
    /* viseur à la hanche : s'écarte avec la dispersion, disparaît quand on vise */
    var cr=A.q('.fa-cross'),g=4+curSpread()*420;cr.style.opacity=a>.5||A.sprinting||w2.melee?0:1;var is=cr.querySelectorAll('i');is[0].style.top=(-g-8)+'px';is[1].style.top=g+'px';is[2].style.left=(-g-8)+'px';is[3].style.left=g+'px';
    if(A.hitT>0){A.hitT-=dt;if(A.hitT<=0)A.q('.fa-hit').style.opacity=0}
    A.hurtFx=Math.max(0,A.hurtFx-dt*1.4);A.q('.fa-hurt').style.opacity=Math.max(A.hurtFx,me.hp<30?.35+Math.sin(now()/200)*.1:0)}

  /* ---------- mise en place ---------- */
  function rebuild(map){var C=A.C,sc=C.scene;sc.remove(C.cam);M3.vide(sc);sc.add(C.cam);buildMap(C,map);A.items=[];A.decals=[];A.fx=[];A.nades=[]}
  function clearFighters(){Object.keys(A.F).forEach(function(k){var f=A.F[k];if(f.m)A.C.scene.remove(f.m)});A.F={};A.SC={};A.items.forEach(function(it){A.C.scene.remove(it.m)});A.items=[];A.nades.forEach(function(n){A.C.scene.remove(n.m)});A.nades=[];A.fx.forEach(function(e){A.C.scene.remove(e.m)});A.fx=[]}
  function begin(cfg,seed){var C=A.C;A.cfg=cfg;A.seed=seed;if(A.mapId!==cfg.map)rebuild(cfg.map);clearFighters();A.decals.forEach(function(m){C.scene.remove(m)});A.decals=[];
    A.time=0;A.over=false;A.started=true;A.freeze=3;A.myKills=0;A.noise=[];A.killer=null;A.ads=0;A.recoil=0;A.recP=0;A.hurtFx=0;A.swap=0;A.sendT=0;A.scT=0;A.bob=0;A.land=0;A.swayX=A.swayY=0;A.sprintLock=0;A.trig=false;A.adsK=false;
    var me=mkF(myId(),A.mp?(C.net.me.name||'Moi'):'Toi','me',null,false);A.me=me;ui();
    /* bots */
    var r=rng(seed*13+5),names=BOTN.slice().sort(function(){return r()-.5});
    if(!A.mp||A.host){var nb=A.mp?cfg.bots:(A.mode==='duel'?1:Math.max(1,cfg.n-1));A.botRoster=[];for(var i=0;i<nb;i++)A.botRoster.push({id:'b'+i,n:names[i%names.length],av:randAv(r)})}
    (A.botRoster||[]).forEach(function(bd){var b=mkF(bd.id,bd.n,A.mp&&!A.host?'bd':'bot',bd.av,true);if(b.kind==='bd'){b.tp=new THREE.Vector3();b.seen=0}mkModel(b);if(b.kind==='bd')b.m.visible=false});
    /* joueurs du salon */
    if(A.mp){(C.net.players||[]).forEach(function(p){if(p.id!==me.id)remote(p.id)});if(A.goMsg&&A.goMsg.sc)Object.keys(A.goMsg.sc).forEach(function(k){A.SC[k]=Object.assign(A.SC[k]||{},A.goMsg.sc[k])})}
    placeItems();
    /* ordre d'apparition (Battle Royale : chacun son coin, le même pour tout le monde) */
    var ids=A.mp?(C.net.players||[]).map(function(p){return p.id}).concat((A.botRoster||[]).map(function(b){return b.id})):[me.id].concat((A.botRoster||[]).map(function(b){return b.id}));
    var r2=rng(seed*7+3),sp=A.spawns.map(function(_,i){return i}).sort(function(){return r2()-.5});A.order=ids;
    function idx(id){var i=ids.indexOf(id);return i<0?null:sp[i%sp.length]}
    var late=A.goMsg&&A.goMsg.tm>3;
    if(late&&cfg.v==='br'){me.al=false;me.respT=Infinity;A.SC[me.id].al=false;A.SC[me.id].place=99;A.freeze=0}else spawn(me,late?null:idx(me.id));
    if(late){A.time=A.goMsg.tm;A.freeze=0}
    Object.keys(A.F).forEach(function(k){var f=A.F[k];if(f.kind==='bot')spawn(f,idx(k))});
    if(!me.al){A.vg&&(A.vg.visible=false)}
    ui();hud(true);timeHud();
    if(A.freeze>0){['3','2','1'].forEach(function(n,i){setTimeout(function(){if(A&&A.started&&!A.over&&PP.cur()==='arena'){C.pop(n,null,'100px');sfx.play('tick')}},i*1000)});setTimeout(function(){if(A&&A.started&&!A.over&&PP.cur()==='arena'){C.pop('GO !','#e2361b','100px');sfx.play('go')}},3000)}}
  function newCfg(){var c=JSON.parse(JSON.stringify(OP));if(A.mode==='duel')c.n=2;if(c.v==='ffa'&&c.win==='time'&&!c.time)c.time=5;if(c.v==='ffa'&&c.win==='inf')c.time=0;return c}

  PP._arena=function(){return A};PP._arenaF={hitscan:hitscan,astar:astar,applyHit:applyHit,finish:finish,spawn:spawn,killed:killed,ggList:ggList,rebuild:rebuild,tryFire:tryFire};
  PP.arcade({id:'arena',three:true,
    setup:function(C){css();ag.three(C);C.R.autoClear=false;var MP=C.mode==='online';
      if(!A||A.C!==C){A={C:C,F:{},SC:{},items:[],fx:[],nades:[],decals:[],noise:[],mapId:null}}
      A.mode=C.mode;A.optOpen=false;A.mp=MP;A.host=!MP||!!C.net.isHost;A.started=false;A.over=false;A.goMsg=null;clearFighters();A.me=null;if(A.ui)A.ui.hidden=true;
      C.cam.fov=FOV;C.cam.near=.03;C.cam.far=400;C.cam.updateProjectionMatrix();while(C.cam.children.length)C.cam.remove(C.cam.children[0]);
      rebuild(OP.map);A.cfg=newCfg();
      /* l'arme en main a sa propre scène (elle ne rentre pas dans les murs) */
      A.vs=new THREE.Scene();A.vcam=new THREE.PerspectiveCamera(60,960/540,.01,10);A.vs.add(new THREE.HemisphereLight(0xfff4e0,0x6a5a4a,1.5));var dl=new THREE.DirectionalLight(0xfff0d8,1.2);dl.position.set(1,2,1.5);A.vs.add(dl);A.mLight=new THREE.PointLight(0xffc070,0,3,2);A.mLight.position.set(0,0,-.6);A.vs.add(A.mLight);A.vg=null;
      if(MP)C.listen(function(m){onNet(C,m)});
      C.keysText('<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> bouger · <kbd>Maj</kbd> sprint · <kbd>Espace</kbd> sauter · <kbd>C</kbd> s\'accroupir · clic : tirer · clic droit maintenu : viser avec le viseur de l\'arme · <kbd>R</kbd> recharger · <kbd>1</kbd> <kbd>2</kbd> ou molette : changer d\'arme · <kbd>V</kbd> couteau · <kbd>E</kbd> ramasser · <kbd>Tab</kbd> classement · <kbd>K</kbd> <kbd>L</kbd> sensibilité de la souris');
      var intro=C.mode==='duel'?'Un contre un face à un bot qui sait se déplacer, viser et se mettre à couvert.':MP?(A.host?'Toi et ton salon ('+(C.net.players||[]).length+' joueurs), plus des bots si tu veux. Choisis les règles puis lance : tout le salon démarre.':''):'Toi contre des bots, chacun pour soi.';
      if(MP&&!A.host){waitScreen();send({t:'fa-hello'})}else{C.over('Fight Arena',intro,MP?'Lancer pour le salon':'Jouer');optsUI()}
      C.cam.position.set(24,14,24);C.cam.lookAt(0,0,0);this.draw(C)},
    start:function(C){css();if(A.mp&&!A.host){var g=A.goMsg;if(!g){waitScreen();return}A.botRoster=g.bots||[];begin(g.cfg,g.seed);if(g.tm>3)A.C.pop('PARTIE EN COURS','#f3c623','28px');return}
      var cfg=newCfg();A.goMsg=null;begin(cfg,(Math.random()*1e9)>>>0);if(A.mp)send(goMsg())},
    close:function(C){if(A&&A.mp&&A.started&&!A.over)send({t:'fa-bye'});if(A&&A.ui)A.ui.hidden=true;if(A)A.started=false},
    key:function(C,k,d,e){if(!C.running||!A||!A.me)return;var me=A.me;
      if(k==='Tab'){if(e&&e.preventDefault)e.preventDefault();var bd=A.q('.fa-board');bd.hidden=!d;if(d)hud(true);return}
      if(!d)return;
      if(k==='KeyR')reload();
      if(/^Digit[1-9]$/.test(k)&&me.al){var i=+k.slice(5)-1;if(me.slots[i]&&me.slots[i]!==me.w){me.si=i;setWeapon(me.slots[i])}}
      if((k==='KeyV'||k==='KeyF')&&me.al&&A.freeze<=0&&me.w!=='knife'){var keep=me.w;me.w='knife';me.fireCd=0;tryFire();me.w=keep;A.knifeT=.3}
      if(k==='KeyE'&&A.pickIt&&me.al){var it=A.pickIt;giveItem(it,me);takeItem(it,me,true);A.pickIt=null}
      if(k==='KeyK'||k==='KeyL'){var se=Math.round(clamp((+localStorage.getItem(PP.key('fa-sens'))||1)+(k==='KeyL'?.1:-.1),.3,3)*10)/10;try{localStorage.setItem(PP.key('fa-sens'),se)}catch(x){}C.pop('SOURIS '+se.toFixed(1),'#f1ece2','22px')}},
    step:function(C,dt){if(!A||!A.started||A.over||!A.me)return;
      if(A.freeze>0)A.freeze-=dt;else if(auth())A.time+=dt;else A.time+=dt;
      meStep(dt);Object.keys(A.F).forEach(function(k){var f=A.F[k];if(f.kind==='bot'){if(f.al)botStep(f,dt);else if(A.cfg.v!=='br'){f.respT-=dt;if(f.respT<=0)spawn(f)}}});
      if(A.mp)mpStep(dt);nadeStep(dt);itemsStep(dt);fxStep(dt);
      Object.keys(A.F).forEach(function(k){var f=A.F[k];if(f!==A.me)pose(f,dt)});
      A.noise=A.noise.filter(function(n){return now()-n.t<1500});
      A.hudT=(A.hudT||0)-dt;if(A.hudT<=0){A.hudT=.25;timeHud();hud(true)}
      if(auth()){A.endT=(A.endT||0)-dt;if(A.endT<=0){A.endT=.5;checkEnd()}}},
    draw:function(C){if(!A)return;var R2=C.R;
      if(!C.running||!A.started||!A.me){var t=now()/9000;C.cam.position.set(Math.cos(t)*30,15,Math.sin(t)*30);C.cam.lookAt(0,1,0);C.cam.fov=FOV;C.cam.updateProjectionMatrix();R2.clear();R2.render(C.scene,C.cam);return}
      camStep(Math.min(.05,(now()-(A.lastDraw||now()))/1000));A.lastDraw=now();
      R2.clear();R2.render(C.scene,C.cam);if(A.me.al&&A.vg&&A.vg.visible){R2.clearDepth();R2.render(A.vs,A.vcam)}}});
})();

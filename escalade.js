/* Pixel Pause — Escalade 3D (v2, refaite de zéro).
   Une vallée avec un camp de base et 4 montagnes, de la plus facile à la plus dure. On est en première personne
   et on grimpe avec ses deux mains : clic gauche = main gauche, clic droit = main droite, sur une prise à portée.
   Endurance des mains, paliers pour souffler, sauts (dyno), prises d'or cachées, chrono par montagne.
   Au camp : la boutique du grimpeur (équipement payé en zgegcoins, sauvegardé sur le compte via PP.text('esc-gear'))
   et le panneau des concours (course contre des robots, ou duel avec tout le salon en mode « En salon »).
   En salon, tout le monde est dans la même vallée et on se voit grimper (messages es-p / es-race / es-fin). */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!K||!M3||!T)return;
  var net=PP.net,ID='escalade',DESK=matchMedia('(hover:hover) and (pointer:fine)').matches,A={cur:null};
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,GRN=0x3fe09a,ORA=0xff8a3d,WOOD=0x8a5a3a,CREAM=0xf1ece2;
  var EYE=1.62,GRAV=18,REACH=2,LIM=135;

  /* ---------- petits outils ---------- */
  function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function hash(x,y,z){var h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h)}
  function vn(x,y,z){var xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),u=x-xi,v=y-yi,w=z-zi;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
    function h(a,b,c){return hash(xi+a,yi+b,zi+c)}function L(a,b,t){return a+(b-a)*t}
    return L(L(L(h(0,0,0),h(1,0,0),u),L(h(0,1,0),h(1,1,0),u),v),L(L(h(0,0,1),h(1,0,1),u),L(h(0,1,1),h(1,1,1),u),v),w)}
  function fbm(x,y,z){return vn(x,y,z)*.55+vn(x*2.1,y*2.1,z*2.1)*.3+vn(x*4.3,y*4.3,z*4.3)*.15}
  function fmt(t){return t==null?'—':t<60?t.toFixed(1)+' s':Math.floor(t/60)+' min '+('0'+Math.floor(t%60)).slice(-2)}
  function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
  var V=function(x,y,z){return new T.Vector3(x||0,y||0,z||0)};

  /* ---------- équipement sauvegardé + zgegcoins ---------- */
  var GEAR=[
    {k:'c',n:'Magnésie',ic:'🧂',d:['Tes mains tiennent 30 % plus longtemps','Tes mains tiennent 60 % plus longtemps','Tes mains tiennent deux fois plus longtemps'],p:[60,160,400]},
    {k:'g',n:'Gants de grimpe',ic:'🧤',d:['Portée +12 cm, petites prises moins dures','Portée +24 cm','Portée +36 cm, les petites prises comme des grosses'],p:[80,200,480]},
    {k:'s',n:'Chaussons',ic:'👟',d:['Tu te hisses et tu cours plus vite','Encore plus vite, sauts plus hauts','Vitesse maximale'],p:[70,180,420]},
    {k:'r',n:'Corde de sécurité',ic:'🪢',d:['Te rattrape 1 fois par ascension','Te rattrape 2 fois','Te rattrape 3 fois'],p:[120,300,600]}];
  function gear(){var o=null;try{o=JSON.parse(PP.text('esc-gear')||'null')}catch(e){}o=o&&typeof o==='object'?o:{};GEAR.forEach(function(g){o[g.k]=Math.max(0,Math.min(3,o[g.k]|0))});o.gold=o.gold||{};o.sum=o.sum||{};return o}
  function saveGear(o){PP.text('esc-gear',JSON.stringify(o))}
  function coins(){return Math.max(0,Math.round(PP.zg?PP.zg.coins():PP.store('zg')))}
  function setCoins(v){PP.store('zg',Math.max(0,Math.round(v)));try{PP.zg&&PP.zg.refresh()}catch(e){}}
  var CAP=400;
  function reward(n,why,free){if(!(n>0))return 0;if(!free){var d=null;try{d=JSON.parse(PP.text('esc-day')||'null')}catch(e){}if(!d||d.d!==today())d={d:today(),n:0};n=Math.min(n,CAP-d.n);if(n<=0)return 0;d.n+=n;PP.text('esc-day',JSON.stringify(d))}
    setCoins(coins()+n);PP.toast('+'+n+' zgegcoins · '+why,'ok');return n}

  /* ---------- les montagnes ---------- */
  /* difficulté 0 à 3 : espacement des prises, nombre de voies, petites prises, récompenses */
  var DF=[{lv:'Facile',step:[.5,.68],lines:6,fill:.35,crimp:.04,first:40,again:4,race:15},{lv:'Moyen',step:[.55,.75],lines:5,fill:.25,crimp:.14,first:80,again:8,race:30},
    {lv:'Difficile',step:[.6,.8],lines:4,fill:.18,crimp:.26,first:150,again:15,race:50},{lv:'Expert',step:[.64,.82],lines:4,fill:.13,crimp:.36,first:300,again:25,race:80}];
  /* les cartes : la vallée d'origine + de vraies montagnes (forme, roche, neige, altitude réelle) */
  var MAPS=[
    {k:'vallee',n:'Vallée du camp',d:'4 montagnes pour apprendre',sky:0x9fcbe8,fog:0xb8d6ea,ground:0x6f9a52,trees:1,mt:[
      {id:0,n:'Le Caillou',df:0,H:16,W:14,D:9,ang:-.95,dist:46,rock:0xa39a8a,rock2:0x7b7468,hold:YEL,led:[]},
      {id:1,n:'Falaise Rouge',df:1,H:30,W:18,D:11,ang:-.32,dist:64,rock:0xc0673f,rock2:0x8c3f28,hold:BLU,led:[15],strata:true},
      {id:2,n:'Pic Glacé',df:2,H:46,W:20,D:12,ang:.32,dist:78,rock:0x8d939b,rock2:0x5b6169,hold:ORA,led:[16,32],snow:true},
      {id:3,n:'Tour du Géant',df:3,H:66,W:16,D:12,ang:.95,dist:94,rock:0x58524f,rock2:0x34302e,hold:GRN,led:[18,36,52]}]},
    {k:'alpes',n:'Les Alpes',d:'France · Suisse : Mont Blanc, Cervin, Aiguille du Midi',sky:0xa8d4f0,fog:0xc4dcee,ground:0x79a55a,trees:1,flowers:1,mt:[
      {id:'midi',n:'Aiguille du Midi',alt:'3 842 m',df:0,H:22,W:12,D:9,ang:.9,dist:58,rock:0xb5afa4,rock2:0x857f76,hold:YEL,shape:'spire',snow:true},
      {id:'montblanc',n:'Mont Blanc',alt:'4 808 m',df:1,H:40,W:22,D:14,ang:-.55,dist:82,rock:0x9aa0a8,rock2:0x6b7078,hold:BLU,shape:'dome',snow:true},
      {id:'cervin',n:'Cervin',alt:'4 478 m',df:2,H:58,W:16,D:12,ang:.15,dist:96,rock:0x7a7068,rock2:0x4f4842,hold:ORA,shape:'pyr',snow:true}]},
    {k:'yosemite',n:'Yosemite',d:'États-Unis : El Capitan, Half Dome',sky:0x8fc4ea,fog:0xb4d4ea,ground:0x7a9a50,trees:1.4,mt:[
      {id:'glacier',n:'Glacier Point',alt:'2 199 m',df:0,H:18,W:16,D:10,ang:1.15,dist:52,rock:0xd2cbbd,rock2:0xa39c8e,hold:YEL},
      {id:'halfdome',n:'Half Dome',alt:'2 694 m',df:2,H:52,W:24,D:10,ang:.45,dist:86,rock:0xcdc6b6,rock2:0x948d7f,hold:BLU,shape:'half'},
      {id:'elcap',n:'El Capitan',alt:'2 307 m',df:3,H:86,W:30,D:16,ang:-.4,dist:104,rock:0xdcd6ca,rock2:0xa8a296,hold:GRN,shape:'mono',strata:true}]},
    {k:'himalaya',n:'Himalaya',d:'Népal : Everest, Ama Dablam, Island Peak',sky:0x7fb3e0,fog:0xc8dcef,ground:0xe6edf3,snowy:1,trees:.15,flags:1,mt:[
      {id:'island',n:'Island Peak',alt:'6 165 m',df:1,H:28,W:18,D:11,ang:.85,dist:62,rock:0x77716c,rock2:0x524d49,hold:YEL,shape:'dome',snow:true},
      {id:'amadablam',n:'Ama Dablam',alt:'6 812 m',df:2,H:48,W:16,D:12,ang:-.7,dist:80,rock:0x6f6a66,rock2:0x4a4542,hold:ORA,shape:'spire',snow:true},
      {id:'everest',n:'Everest',alt:'8 849 m',df:3,H:78,W:20,D:14,ang:.05,dist:106,rock:0x5a5552,rock2:0x3a3533,hold:RED,shape:'pyr',snow:true}]}];
  MAPS.forEach(function(M,k){M.i=k;M.mt.forEach(function(m,i){var d=DF[m.df];m.i=i;m.map=M;m.seed=typeof m.id==='number'?m.id:String(m.id).split('').reduce(function(a,c){return a*31+c.charCodeAt(0)|0},7);
    ['lv','step','lines','fill','crimp','first','again','race'].forEach(function(f){if(m[f]==null)m[f]=d[f]});if(!m.led){m.led=[];for(var L=16;L<m.H-7;L+=16)m.led.push(L)}
    m.px=Math.sin(m.ang)*m.dist;m.pz=-Math.cos(m.ang)*m.dist;var l=Math.hypot(m.px,m.pz);m.nx=-m.px/l;m.nz=-m.pz/l;m.ry=Math.atan2(m.nx,m.nz);m.cs=Math.cos(m.ry);m.sn=Math.sin(m.ry);m.N=V(m.nx,0,m.nz);m.Tg=V(m.cs,0,-m.sn)})});
  var MAP=MAPS[0],MT=MAP.mt;
  function setMap(k){MAP=MAPS[k]||MAPS[0];MT=MAP.mt;MT.forEach(function(m){if(!m.holds)m.holds=genHolds(m)})}
  function toW(m,x,y,z){return V(m.px+x*m.cs+z*m.sn,y,m.pz-x*m.sn+z*m.cs)}
  function toL(m,wx,wz){var dx=wx-m.px,dz=wz-m.pz;return [dx*m.cs-dz*m.sn,dx*m.sn+dz*m.cs]}
  /* relief de la paroi (z local) : bosses de rocher, rentré sur les bords et en haut pour rejoindre le bloc */
  function disp(m,x,y){var e=Math.min(1,(m.W/2-Math.abs(x))/1.1),t=Math.min(1,(m.H-y)/1.3),k=Math.max(0,Math.min(e,t));k=k*k*(3-2*k);return -.28+(.28+fbm(x*.33+(m.seed%97)*17.3,y*.33,(m.seed%13)*3.1)*.55)*k}
  var LIPZ=1.15;
  /* prises : des « voies » garanties (chaînes de prises à portée l'une de l'autre) + des prises en plus partout */
  function genHolds(m){var r=rng(4242+m.seed*977),hs=[];
    function add(x,y,k,mant){var z=mant&&mant.ledge!=null?LIPZ:mant?.2:disp(m,x,y)+.07,h={m:m,x:x,y:y,z:z,k:k,mant:mant||null,id:hs.length};h.w=toW(m,x,y,z);hs.push(h);return h}
    function band(y){return m.led.some(function(L){return y>L-.88&&y<L+.55})}
    function kind(){return r()<m.crimp?'crimp':'jug'}
    var xm=m.W/2-1.3;
    for(var c=0;c<m.lines;c++){var x=-xm+(c+.5)*(2*xm/m.lines)+(r()-.5)*.6,y=.8+r()*.4;
      while(y<m.H-.75){add(x,y,kind());var ny=y+m.step[0]+r()*(m.step[1]-m.step[0]);
        for(var j=0;j<m.led.length;j++){var L=m.led[j];if(ny>L-.88&&y<L+.55){if(y<L-1.05){ny=L-.9-r()*.1}else{ny=L+.6+r()*.4}}}
        if(ny>m.H-.75&&y<m.H-1.25)ny=m.H-.8-r()*.15;y=ny;x=K.clamp(x+(r()*2-1)*.5,-xm,xm)}}
    for(var bx=-xm;bx<=xm;bx+=.9)add(bx+(r()-.5)*.3,.9+r()*.4,'jug');
    var nf=Math.round(m.W*m.H*m.fill);for(var f=0;f<nf;f++){var fx=(r()*2-1)*xm,fy=.7+r()*(m.H-1.6);if(band(fy))continue;if(hs.some(function(h){return Math.abs(h.x-fx)<.35&&Math.abs(h.y-fy)<.35}))continue;add(fx,fy,kind())}
    for(var lx=-m.W/2+1.4;lx<=m.W/2-1.3;lx+=.8){add(lx,m.H-.08,'lip',{top:true});m.led.forEach(function(L){add(lx,L-.04,'lip',{ledge:L})})}
    var cand=hs.filter(function(h){return h.k!=='lip'&&h.y>m.H*.3});for(var g=0;g<3&&cand.length;g++){var jj=Math.floor(r()*cand.length),h=cand.splice(jj,1)[0];h.k='gold';h.gi=g}
    return hs}
  setMap(0);
  /* œil du grimpeur quand il tient la prise h (pour les robots et la cible du joueur) */
  function hangEye(h,one){var m=h.m;if(h.mant&&h.mant.ledge!=null)return h.w.clone().add(V(0,-.72,0)).addScaledVector(m.N,.62);return h.w.clone().add(V(0,one?-.66:-.56,0)).addScaledVector(m.N,.72)}
  /* chemin des robots : de prise en prise vers le haut, en restant à peu près dans leur couloir */
  function route(m,lane,seed){var r=rng(seed),H=m.holds,n=H.length,reach=1.5,cost=new Float64Array(n).fill(1e9),prev=new Int32Array(n).fill(-2),done=new Uint8Array(n),noise=H.map(function(){return r()*.6});reach=1.7;
    function eyeOf(h){return h.mant?toW(m,h.x,h.mant.ledge+EYE,.85):hangEye(h,false)}
    function relax(from,eye,base){for(var j=0;j<n;j++){var h=H[j];if(done[j])continue;var d=h.w.distanceTo(eye);if(d>reach)continue;var dy=h.y-eye.y,c=base+1+(dy<-.2?2:0)+Math.abs(h.x-lane)*.25+noise[j]+(h.k==='crimp'?.4:0);if(c<cost[j]){cost[j]=c;prev[j]=from}}}
    for(var sx=-m.W/2+1.3;sx<=m.W/2-1.3;sx+=.5)relax(-1,toW(m,sx,EYE,1),Math.abs(sx-lane)*.8);var goal=-1;
    for(var it=0;it<n;it++){var bi=-1,bc=1e9;for(var j=0;j<n;j++)if(!done[j]&&cost[j]<bc){bc=cost[j];bi=j}if(bi<0)break;done[bi]=1;var h=H[bi];if(h.mant&&h.mant.top){goal=bi;break}relax(bi,eyeOf(h),bc)}
    if(goal<0)return [];var path=[];for(var k=goal;k>=0;k=prev[k])path.unshift(H[k]);var out=[];
    path.forEach(function(h){if(h.mant){out.push({h:h,eye:hangEye(h,true)});var tp=h.mant.top;out.push({stand:true,eye:toW(m,h.x,(tp?m.H:h.mant.ledge)+EYE,tp?-1.6:.85),top:tp})}else out.push({h:h,eye:hangEye(h,false)})});return out}

  /* ---------- construction du monde ---------- */
  function vcolGeo(geo,fn){var p=geo.attributes.position,c=new Float32Array(p.count*3),col=new T.Color();for(var i=0;i<p.count;i++){fn(p.getX(i),p.getY(i),p.getZ(i),col,i);c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}geo.setAttribute('color',new T.BufferAttribute(c,3));return geo}
  function rockMat(){return new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95})}
  function rockCol(m,x,y,z,col){var a=new T.Color(m.rock),b=new T.Color(m.rock2),n=fbm(x*.21+9,y*.21,z*.21);col.copy(b).lerp(a,Math.min(1,Math.max(0,n*1.5-.2)));
    if(m.strata){var s=Math.sin(y*1.7+fbm(x*.1,y*.1,z*.1)*4);if(s>.55)col.lerp(new T.Color(0xe0a070),.35);else if(s<-.7)col.multiplyScalar(.82)}
    if(m.snow&&y>m.H*.55+fbm(x*.2,y*.05,z*.2)*m.H*.25)col.lerp(new T.Color(0xf4f7fb),.85);
    col.multiplyScalar(.9+hash(Math.round(x*3),Math.round(y*3),Math.round(z*3))*.15)}
  function mountain(S,m){var g=new T.Group();g.position.set(m.px,0,m.pz);g.rotation.y=m.ry;S.scene.add(g);m.g=g;
    /* paroi d'escalade */
    var fg=new T.PlaneGeometry(m.W,m.H,Math.ceil(m.W*1.6),Math.ceil(m.H*1.6));fg.translate(0,m.H/2,0);var p=fg.attributes.position;
    for(var i=0;i<p.count;i++)p.setZ(i,disp(m,p.getX(i),p.getY(i)));fg.computeVertexNormals();vcolGeo(fg,function(x,y,z,col){rockCol(m,x,y,z,col);if(Math.abs(x)<m.W/2-1&&y<m.H-1)col.lerp(new T.Color(0xd8d2c4),.06)});
    var face=new T.Mesh(fg,rockMat());face.receiveShadow=true;face.castShadow=true;g.add(face);
    /* bloc de la montagne derrière, cabossé */
    var bx=new T.BoxGeometry(m.W,m.H,m.D,Math.ceil(m.W/2.4),Math.ceil(m.H/2.4),Math.ceil(m.D/2.4));bx.translate(0,m.H/2,-.2-m.D/2);p=bx.attributes.position;
    for(i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y<.01)continue;var a=1.3,dx=(fbm(x*.12+1,y*.12,z*.12)-.5)*2*a,dy=(fbm(x*.12+5,y*.12,z*.12)-.5)*2*a,dz=(fbm(x*.12+9,y*.12,z*.12)-.5)*2*a;
      if(z>-.7)dz=Math.min(0,dz)-.05;if(y>m.H-.05){dy=Math.max(-.2,Math.min(.05,dy*.15))}if(Math.abs(x)>=m.W/2-.01)dx=Math.sign(x)*Math.abs(dx);p.setXYZ(i,x+dx,y+dy,z+dz)}
    bx.computeVertexNormals();vcolGeo(bx,function(x,y,z,col){rockCol(m,x,y,z,col);if(y>m.H-.3&&m.snow)col.setHex(0xf4f7fb);else if(y>m.H-.3)col.lerp(new T.Color(0x7a8a5a),.35)});
    var body=new T.Mesh(bx,rockMat());body.castShadow=true;body.receiveShadow=true;g.add(body);
    /* rochers autour (pas devant la paroi) */
    var r=rng(77+m.seed);for(i=0;i<14;i++){var s=1+r()*2.6,side=i%2?1:-1,ro=new T.Mesh(new T.DodecahedronGeometry(s,0),new T.MeshStandardMaterial({color:i%3?m.rock2:m.rock,flatShading:true,roughness:.95}));
      ro.position.set(side*(m.W/2+s*.6+r()*2),s*.5,-r()*(m.D+3)-.5);ro.rotation.set(r()*3,r()*3,r()*3);ro.castShadow=true;g.add(ro)}
    for(i=0;i<5;i++){s=.8+r()*1.6;ro=new T.Mesh(new T.DodecahedronGeometry(s,0),new T.MeshStandardMaterial({color:m.snow?0xf4f7fb:m.rock,flatShading:true,roughness:.95}));ro.position.set((r()-.5)*(m.W-3),m.H+s*.3,-m.D*.55-r()*m.D*.4);ro.castShadow=true;g.add(ro)}
    /* paliers (repos + point de passage) */
    m.ledges=m.led.map(function(L){var w=m.W-2,lg=new T.Mesh(new T.BoxGeometry(w,.36,LIPZ+.5),new T.MeshStandardMaterial({color:0x8a6a48,roughness:.9}));lg.position.set(0,L-.18,(LIPZ-.5)/2);lg.castShadow=true;lg.receiveShadow=true;g.add(lg);
      var ed=new T.Mesh(new T.BoxGeometry(w,.06,.08),M3.mat(S,CREAM));ed.position.set(0,L+.01,LIPZ-.02);g.add(ed);
      for(var x=-w/2+.3;x<w/2;x+=2.2){var pst=M3.cyl(S,g,.04,.04,.9,0x3a3630,x,L+.45,LIPZ-.12,{noShadow:true})}var rp=new T.Mesh(new T.BoxGeometry(w-.4,.03,.03),M3.mat(S,RED));rp.position.set(0,L+.85,LIPZ-.12);g.add(rp);
      var lb=M3.label('Palier · '+L+' m','#141210');lb.position.set(-w/2+1.6,L+1.3,LIPZ-.2);lb.scale.set(2.2,.55,1);g.add(lb);return {L:L,x0:-w/2,x1:w/2}});
    /* prises */
    var geo=new T.DodecahedronGeometry(.13,0),list=m.holds.filter(function(h){return h.k!=='gold'&&!(h.mant&&h.mant.ledge!=null)}),im=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.55,flatShading:true}),list.length),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color(),hc=new T.Color(m.hold);
    list.forEach(function(h,j){var s=(h.k==='crimp'?.62:h.k==='lip'?1.2:1+hash(h.x,h.y,1)*.35)*.78;e.set(hash(h.x,2,h.y)*3,hash(3,h.x,h.y)*3,0);q.setFromEuler(e);M.compose(V(h.x,h.y,h.z),q,V(s*1.2,s*(h.k==='crimp'?.55:1),s*.8));im.setMatrixAt(j,M);c.copy(hc);if(h.k==='crimp')c.multiplyScalar(.7);else if(h.k==='lip')c.setHex(CREAM);else c.offsetHSL((hash(h.x,h.y,4)-.5)*.06,0,(hash(h.y,h.x,5)-.5)*.12);im.setColorAt(j,c)});
    im.castShadow=true;g.add(im);
    var gm=new T.MeshStandardMaterial({color:0xf3c623,emissive:0x8a6400,roughness:.3,metalness:.6});m.gold=[];m.holds.forEach(function(h){if(h.k!=='gold')return;var o=new T.Mesh(new T.OctahedronGeometry(.17,0),gm);o.position.set(h.x,h.y,h.z+.03);g.add(o);h.mesh=o;m.gold.push(h)});
    /* sommet : drapeau, cairn, panneau */
    var fx=0,fz=-m.D*.45;M3.cyl(S,g,.05,.05,3.2,0x3a3630,fx,m.H+1.6,fz);var fl=M3.box(S,g,1.3,.75,.04,m.hold,fx+.68,m.H+2.75,fz);m.flag=fl;
    for(i=0;i<6;i++)M3.sph(S,g,.35-i*.04,0x9a9284,(i%2-.5)*.15,m.H+.25+i*.28,fz+.9,{seg:6});
    var tl=M3.label(m.n+(m.alt?' · '+m.alt:' · '+m.H+' m'),'#141210');tl.position.set(0,m.H+4,fz);tl.scale.set(4,1,1);g.add(tl);m.top=toW(m,fx,m.H,fz);
    /* pied de la paroi : ligne de départ et panneau */
    var sl=new T.Mesh(new T.BoxGeometry(m.W-1,.03,.25),new T.MeshBasicMaterial({color:0xffffff}));sl.position.set(0,.02,2.2);g.add(sl);
    var sg=M3.group(S,g,m.W/2+1.4,0,2.6);M3.cyl(S,sg,.07,.07,2.4,WOOD,0,1.2,0);M3.box(S,sg,2.6,1.2,.12,CREAM,0,2.2,0);var sb=M3.label(m.n,'#141210');sb.position.set(0,2.45,.08);sb.scale.set(2.4,.6,1);sg.add(sb);var sb2=M3.label(m.lv+' · '+m.H+' m','#e2361b');sb2.position.set(0,1.95,.08);sb2.scale.set(2.2,.55,1);sg.add(sb2);
    peak(S,m,g);
    /* crash pad au pied */
    var pad=new T.Mesh(new T.BoxGeometry(m.W-2,.3,1.6),M3.mat(S,0x2f6bff,.8));pad.position.set(0,.15,1.3);pad.receiveShadow=true;g.add(pad)}
  /* silhouette de la vraie montagne derrière la paroi (pyramide du Cervin, dôme du Mont Blanc, aiguilles, Half Dome…) */
  function shapeGeo(geo,m,snowFrom,amp){var p=geo.attributes.position;for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=amp*(fbm(x*.08+3,y*.08,z*.08)-.5)*2;p.setXYZ(i,x+a,y+a*.4,z+a)}geo.computeVertexNormals();
    var bb=new T.Box3().setFromBufferAttribute(p);return vcolGeo(geo,function(x,y,z,col){rockCol(m,x,y,z,col);var hy=(y-bb.min.y)/Math.max(1,bb.max.y-bb.min.y);if(snowFrom!=null&&hy>snowFrom+(fbm(x*.15,y*.05,z*.15)-.5)*.25)col.setHex(0xf2f6fa)})}
  function peak(S,m,g){var sh=m.shape,mesh,geo,mt=rockMat();
    /* épaules de la montagne de chaque côté de la paroi : on ne voit plus un simple bloc */
    var r=rng(31+m.seed);[-1,1].forEach(function(sd){var rr=m.H*(.38+r()*.12)+3,hh=m.H*(.62+r()*.15),cg=new T.ConeGeometry(rr,hh,7,6);cg.translate(0,hh/2,0);shapeGeo(cg,m,m.snow||MAP.snowy?.55:null,rr*.12);var c=new T.Mesh(cg,mt);var lx=sd*(m.W/2+rr*.92),lz=-m.D*.35-r()*m.D*.3;c.position.set(lx,-1,lz);c.rotation.y=r()*3;c.castShadow=c.receiveShadow=true;g.add(c);var w=toW(m,lx,0,lz);S.circ.push([w.x,w.z,rr*.8])});
    var bk=m.H*.55+4,bg=new T.ConeGeometry(bk,m.H*.8,8,6);bg.translate(0,m.H*.4,0);shapeGeo(bg,m,m.snow||MAP.snowy?.6:null,bk*.1);var bm=new T.Mesh(bg,mt);bm.position.set(0,-1,-m.D-bk*.6);bm.castShadow=true;g.add(bm);
    if(!sh)return;
    if(sh==='pyr'){var R0=Math.max(m.W,m.D)*1.1,h=m.H*1.05;geo=new T.ConeGeometry(R0,h,4,10,true);geo.rotateY(Math.PI/4);geo.translate(0,h/2,0);shapeGeo(geo,m,m.snow?.45:null,2.4);mesh=new T.Mesh(geo,mt);mesh.position.set(R0*.12,m.H-4,-m.D-R0*.55);mesh.rotation.z=.05}
    else if(sh==='dome'){geo=new T.SphereGeometry(m.W*.62,22,12,0,Math.PI*2,0,Math.PI/2);shapeGeo(geo,m,m.snow?.1:null,1.4);mesh=new T.Mesh(geo,mt);mesh.scale.set(.95,.75,1);mesh.position.set(0,m.H-3,-m.D-m.W*.35)}
    else if(sh==='spire'){var h2=m.H*.9;geo=new T.ConeGeometry(m.W*.42,h2,6,10,true);geo.translate(0,h2/2,0);shapeGeo(geo,m,m.snow?.55:null,1.2);mesh=new T.Mesh(geo,mt);mesh.position.set(-m.W*.12,m.H-2,-m.D*.75);
      var g2=new T.ConeGeometry(m.W*.25,h2*.55,6,8,true);g2.translate(0,h2*.275,0);shapeGeo(g2,m,m.snow?.5:null,.8);var s2=new T.Mesh(g2,mt);s2.position.set(m.W*.38,m.H-2,-m.D*.5);s2.castShadow=true;g.add(s2)}
    else if(sh==='half'){geo=new T.SphereGeometry(m.W*.62,26,14,0,Math.PI,0,Math.PI/2);geo.rotateY(Math.PI);shapeGeo(geo,m,null,1);mesh=new T.Mesh(geo,mt);mesh.scale.set(1.05,(m.H+4)/(m.W*.62),1.5);mesh.position.set(0,0,-.3)}
    else if(sh==='mono'){geo=new T.SphereGeometry(m.W*.6,22,10,0,Math.PI*2,0,Math.PI/2);shapeGeo(geo,m,null,1.4);mesh=new T.Mesh(geo,mt);mesh.scale.set(1,.28,.8);mesh.position.set(0,m.H-2.5,-m.D*.5-m.W*.35)}
    if(mesh){mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh)}
    if(m.alt){var al=M3.label('Altitude réelle : '+m.alt,'#e2361b');al.position.set(-m.W/2-1.6,3.6,2.6);al.scale.set(3.6,.9,1);g.add(al)}}
  /* ciel en dégradé, nuages, lac, drapeaux de prière */
  function scenery(S){var sc=S.scene,top=new T.Color(MAP.sky).multiplyScalar(.75),bot=new T.Color(MAP.fog);
    var sg=new T.SphereGeometry(420,24,12);vcolGeo(sg,function(x,y,z,col){var t=Math.max(0,Math.min(1,y/260));col.copy(bot).lerp(top,Math.pow(t,.7))});var sky=new T.Mesh(sg,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-1;sc.add(sky);sc.background=bot.clone();
    var r=rng(55+MAP.i),cm=new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true,transparent:true,opacity:.95});S.clouds=[];
    for(var i=0;i<14;i++){var cg=new T.Group(),n=3+Math.floor(r()*4);for(var j=0;j<n;j++){var b=new T.Mesh(new T.IcosahedronGeometry(4+r()*5,1),cm);b.position.set(j*5-n*2.5,r()*2,r()*4);b.scale.y=.6;cg.add(b)}var a=r()*Math.PI*2,d=60+r()*160;cg.position.set(Math.cos(a)*d,70+r()*60,Math.sin(a)*d);sc.add(cg);S.clouds.push(cg)}
    if(!MAP.snowy){var lk=new T.Mesh(new T.CircleGeometry(16,40),new T.MeshStandardMaterial({color:0x3f8fc8,roughness:.15,metalness:.2}));lk.rotation.x=-Math.PI/2;lk.position.set(-62,.04,42);lk.receiveShadow=true;sc.add(lk);S.lake=lk;
      var sh=new T.Mesh(new T.RingGeometry(16,18.5,40),M3.mat(S,0xcdbb92,.95));sh.rotation.x=-Math.PI/2;sh.position.set(-62,.03,42);sc.add(sh);S.circ.push([-62,42,16])}
    if(MAP.flags){var cols=[0x2f6bff,0xffffff,0xe2361b,0x3fbf6a,0xf3c623];[[-15,-15,15,-15],[-15,-15,-17,12],[15,-15,17,12]].forEach(function(L){M3.cyl(S,null,.08,.08,6,WOOD,L[0],3,L[1]);M3.cyl(S,null,.08,.08,6,WOOD,L[2],3,L[3]);
      for(var k=0;k<20;k++){var t=k/19,f=new T.Mesh(new T.PlaneGeometry(.6,.45),new T.MeshStandardMaterial({color:cols[k%5],side:T.DoubleSide,roughness:.9}));f.position.set(L[0]+(L[2]-L[0])*t,5.7-Math.sin(t*Math.PI)*1.4,L[1]+(L[3]-L[1])*t);f.rotation.y=Math.atan2(L[2]-L[0],L[3]-L[1])+Math.PI/2;sc.add(f)}})}
    if(MAP.flowers){var fl=new T.InstancedMesh(new T.ConeGeometry(.12,.3,5),new T.MeshStandardMaterial({color:0xffffff}),260),M=new T.Matrix4(),c=new T.Color(),fc=[0xf3c623,0xe2361b,0xffffff,0xa46bff,0x3fa9ff],n=0;
      for(i=0;i<1200&&n<260;i++){var x=(r()*2-1)*LIM,z=(r()*2-1)*LIM;if(Math.hypot(x,z)<20||Math.hypot(x,z)>LIM)continue;M.makeTranslation(x,.15,z);fl.setMatrixAt(n,M);fl.setColorAt(n,c.setHex(fc[n%5]));n++}fl.count=n;sc.add(fl)}}
  function camp(S){var sc=S.scene;
    var pl=new T.Mesh(new T.CircleGeometry(17,48),M3.mat(S,0xb9a07a,.95));pl.rotation.x=-Math.PI/2;pl.position.y=.02;pl.receiveShadow=true;sc.add(pl);
    /* feu de camp */
    for(var i=0;i<9;i++){var a=i/9*Math.PI*2,st=new T.Mesh(new T.DodecahedronGeometry(.22,0),new T.MeshStandardMaterial({color:0x8a8378,flatShading:true}));st.position.set(Math.cos(a)*.75,.12,Math.sin(a)*.75);sc.add(st)}
    [0,1.2,2.2].forEach(function(r){var l=M3.cyl(S,null,.09,.09,1.2,0x5a3a22,0,.15,0);l.rotation.set(Math.PI/2,r,0)});
    S.flames=[];[[0,.5,0,.32,.9,0xff7a1a],[.12,.45,.08,.2,.7,0xffb020],[-.1,.42,-.06,.18,.6,0xffd060]].forEach(function(f){var c=new T.Mesh(new T.ConeGeometry(f[3],f[4],7),new T.MeshBasicMaterial({color:f[5],transparent:true,opacity:.92}));c.position.set(f[0],f[1]+.05,f[2]);sc.add(c);S.flames.push(c)});
    S.fire=new T.PointLight(0xffa040,2.2,16,1.6);S.fire.position.set(0,1.2,0);sc.add(S.fire);S.box.push([-1,-1,1,1,.6]);
    [[0,3.2,0],[3.2,0,Math.PI/2],[0,-3.2,0],[-3.2,0,Math.PI/2]].forEach(function(b){var l=M3.cyl(S,null,.25,.25,2.2,0x7a5232,b[0],.25,b[1]);l.rotation.set(0,b[2],Math.PI/2)});
    /* boutique */
    var sh=M3.group(S,null,-12,0,3);M3.box(S,sh,6,3.2,4,0xa0703f,0,1.6,0);var rf=M3.box(S,sh,6.6,.25,4.8,0x6a3a22,0,3.45,.1);rf.rotation.x=-.12;
    for(i=0;i<7;i++)M3.box(S,sh,6.6/7,.08,1.6,i%2?CREAM:RED,-3.3+6.6/7*(i+.5),2.75,2.7).rotation.x=.35;
    M3.box(S,sh,4.6,1.05,.9,0x7a5232,0,.52,2.6);M3.box(S,sh,4.8,.08,1,0x5a3a22,0,1.08,2.6);
    [[-1.6,RED],[-.6,BLU],[.4,YEL],[1.4,GRN]].forEach(function(t){var tr=new T.Mesh(new T.TorusGeometry(.26,.07,8,18),M3.mat(S,t[1],.7));tr.position.set(t[0],2.1,2.03);sh.add(tr);M3.sph(S,sh,.17,t[1],t[0],1.28,2.45,{seg:10}).scale.y=.7});
    var sl=M3.label('BOUTIQUE','#141210');sl.position.set(0,4.2,1.8);sl.scale.set(4,1,1);sh.add(sl);var sl2=M3.label('du grimpeur','#e2361b');sl2.position.set(0,3.65,2);sl2.scale.set(3,.75,1);sh.add(sl2);
    S.box.push([-15.1,.9,-8.9,6.1,3.5]);S.shop=V(-12,0,7.2);
    /* panneau des concours + podium */
    var bd=M3.group(S,null,12,0,4);[-1.9,1.9].forEach(function(x){M3.cyl(S,bd,.1,.12,3.4,WOOD,x,1.7,0)});M3.box(S,bd,4.4,2.4,.18,0x7a5232,0,2.3,0);M3.box(S,bd,4,2,.05,CREAM,0,2.3,.11);
    var bl=M3.label('CONCOURS','#e2361b');bl.position.set(0,3.05,.16);bl.scale.set(3.2,.8,1);bd.add(bl);['Course contre les robots','Duel entre potes','Records'].forEach(function(t,j){var l=M3.label(t,'#141210');l.position.set(0,2.45-j*.45,.16);l.scale.set(3.4,.6,1);bd.add(l)});
    S.box.push([9.9,3.7,14.1,4.3,3.5]);
    var pd=M3.group(S,null,15.5,0,6.5);[[0,.9,YEL,'1'],[-1.1,.6,0xc0c0c8,'2'],[1.1,.42,0xc98a4a,'3']].forEach(function(p){M3.box(S,pd,1.05,p[1],1,p[2],p[0],p[1]/2,0);var l=M3.label(p[3],'#141210');l.position.set(p[0],p[1]/2,.52);l.scale.set(1.2,.3,1);pd.add(l)});S.box.push([13.9,5.9,17.1,7.1,1]);
    S.board=V(12,0,6.8);
    /* panneau « Voyager » : changer de carte */
    var tv=M3.group(S,null,0,0,15);[-1.6,1.6].forEach(function(x){M3.cyl(S,tv,.1,.12,3,WOOD,x,1.5,0)});M3.box(S,tv,3.8,2.2,.16,0x2f6bff,0,2.1,0);M3.box(S,tv,3.5,1.9,.05,CREAM,0,2.1,-.1);
    var tl=M3.label('VOYAGER','#e2361b');tl.position.set(0,2.6,-.16);tl.scale.set(3,.75,1);tv.add(tl);var tl2=M3.label('Carte du monde','#141210');tl2.position.set(0,2,-.16);tl2.scale.set(2.8,.6,1);tv.add(tl2);var tl3=M3.label('Ici : '+MAP.n,'#141210');tl3.position.set(0,1.5,-.16);tl3.scale.set(2.8,.6,1);tv.add(tl3);
    S.box.push([-1.8,14.8,1.8,15.2,3]);S.travel=V(0,0,12.6);
    /* tentes */
    [[-6,13,RED],[6,13,BLU],[-13,11,GRN],[13,11,ORA]].forEach(function(t){var te=new T.Mesh(new T.ConeGeometry(2,2.4,4),new T.MeshStandardMaterial({color:t[2],roughness:.8,flatShading:true}));te.position.set(t[0],1.2,t[1]);te.rotation.y=Math.PI/4;te.castShadow=true;sc.add(te);var dr=new T.Mesh(new T.PlaneGeometry(.8,1.2),M3.mat(S,0x141210));dr.position.set(t[0],.6,t[1]-1.05);dr.rotation.y=Math.PI;dr.rotation.x=-.33;sc.add(dr);S.box.push([t[0]-1.4,t[1]-1.4,t[0]+1.4,t[1]+1.4,2.4])});
    /* lanternes autour de la place */
    for(i=0;i<10;i++){a=i/10*Math.PI*2+.3;var lx=Math.cos(a)*16,lz=Math.sin(a)*16;if(lz<-6&&Math.abs(lx)<12)continue;M3.cyl(S,null,.06,.08,2.6,0x2a2a2a,lx,1.3,lz);var lp=M3.sph(S,null,.2,0xfff0b0,lx,2.7,lz,{noShadow:true});lp.material=new T.MeshBasicMaterial({color:0xfff0b0})}
    /* chemins + panneaux vers chaque montagne */
    MT.forEach(function(m){var a0=V(m.nx,0,m.nz).multiplyScalar(-15),a1=toW(m,0,0,4),len=a0.distanceTo(a1),mid=a0.clone().add(a1).multiplyScalar(.5);var pa=new T.Mesh(new T.BoxGeometry(3,.04,len),M3.mat(S,0xb9a07a,.95));pa.position.set(mid.x,.03,mid.z);pa.rotation.y=m.ry;pa.receiveShadow=true;sc.add(pa);
      var sp=V(m.nx,0,m.nz).multiplyScalar(-17).addScaledVector(m.Tg,2.2),pg=M3.group(S,null,sp.x,0,sp.z);M3.cyl(S,pg,.07,.07,2.6,WOOD,0,1.3,0);var ar=M3.box(S,pg,2.2,.5,.1,m.hold,0,2.2,0);pg.rotation.y=m.ry;
      var l=M3.label(m.n+' →','#141210');l.position.set(sp.x,3.1,sp.z);l.scale.set(3.2,.8,1);sc.add(l);var l2=M3.label(m.lv+' · '+m.H+' m','#e2361b');l2.position.set(sp.x,2.65,sp.z);l2.scale.set(2.6,.65,1);sc.add(l2)})}
  function nature(S){var r=rng(99),tr=[],ok=function(x,z){if(Math.hypot(x,z)<21||Math.hypot(x+62,z-42)<20)return false;for(var i=0;i<MT.length;i++){var m=MT[i],l=toL(m,x,z);if(l[0]>-m.W/2-6&&l[0]<m.W/2+6&&l[1]>-m.D-6&&l[1]<9)return false;
        var a=V(m.nx,0,m.nz).multiplyScalar(-15),b=toW(m,0,0,4),ab=b.clone().sub(a),t=Math.max(0,Math.min(1,V(x,0,z).sub(a).dot(ab)/ab.lengthSq())),p=a.clone().addScaledVector(ab,t);if(Math.hypot(p.x-x,p.z-z)<4)return false}return true};
    var nT=Math.round(260*(MAP.trees||0));for(var i=0;i<900&&tr.length<nT;i++){var x=(r()*2-1)*LIM,z=(r()*2-1)*LIM;if(Math.hypot(x,z)>LIM||!ok(x,z))continue;tr.push([x,z,.8+r()*.9,r()])}
    var n=tr.length,trunk=new T.InstancedMesh(new T.CylinderGeometry(.16,.24,1.6,6),M3.mat(S,0x6a4a2a),n),c1=new T.InstancedMesh(new T.ConeGeometry(1.5,2.6,7),new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:.9}),n),c2=new T.InstancedMesh(new T.ConeGeometry(1.1,2.1,7),new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:.9}),n),M=new T.Matrix4(),q=new T.Quaternion(),col=new T.Color();
    tr.forEach(function(t,j){var s=t[2];M.compose(V(t[0],.8*s,t[1]),q,V(s,s,s));trunk.setMatrixAt(j,M);M.compose(V(t[0],2.4*s,t[1]),q,V(s,s,s));c1.setMatrixAt(j,M);M.compose(V(t[0],3.6*s,t[1]),q,V(s,s,s));c2.setMatrixAt(j,M);col.setHSL(.3+t[3]*.06,MAP.snowy?.15:.45,MAP.snowy?.75:.22+t[3]*.1);c1.setColorAt(j,col);c2.setColorAt(j,col.offsetHSL(0,0,.05));S.circ.push([t[0],t[1],.45*s])});
    [trunk,c1,c2].forEach(function(m){m.castShadow=true;S.scene.add(m)});
    var rk=new T.InstancedMesh(new T.DodecahedronGeometry(.5,0),new T.MeshStandardMaterial({color:0x8a8378,flatShading:true}),60),bu=new T.InstancedMesh(new T.IcosahedronGeometry(.55,0),new T.MeshStandardMaterial({color:0x4f8a3a,flatShading:true}),90),k=0,kb=0;
    for(i=0;i<600&&(k<60||kb<90);i++){x=(r()*2-1)*LIM;z=(r()*2-1)*LIM;if(Math.hypot(x,z)>LIM||!ok(x,z))continue;var s=.5+r()*1.2;q.setFromEuler(new T.Euler(r()*3,r()*3,0));M.compose(V(x,s*.2,z),q,V(s,s*.7,s));if(k<60&&r()<.45)rk.setMatrixAt(k++,M);else if(kb<90){M.compose(V(x,.25,z),q,V(s,s*.6,s));bu.setMatrixAt(kb++,M)}}
    rk.count=k;bu.count=kb;rk.castShadow=bu.castShadow=true;S.scene.add(rk);S.scene.add(bu);
    /* chaîne de montagnes au loin */
    for(i=0;i<30;i++){var a=i/30*Math.PI*2+r()*.1,d=200+r()*70,h=50+r()*90,rad=35+r()*35,mm=new T.Mesh(new T.ConeGeometry(rad,h,6+Math.floor(r()*3)),new T.MeshStandardMaterial({color:new T.Color().setHSL(.6,.12,.42+r()*.12),flatShading:true,roughness:1,fog:true}));mm.position.set(Math.cos(a)*d,h/2-3,Math.sin(a)*d);mm.rotation.y=r()*3;S.scene.add(mm);
      var cap=new T.Mesh(new T.ConeGeometry(rad*.34,h*.34,mm.geometry.parameters.radialSegments),new T.MeshStandardMaterial({color:0xf4f7fb,flatShading:true,roughness:1}));cap.position.set(mm.position.x,h-3-h*.17+.4,mm.position.z);cap.rotation.y=mm.rotation.y;S.scene.add(cap)}
    /* barrière de la vallée */
    for(i=0;i<120;i++){a=i/120*Math.PI*2;M3.box(S,null,.14,1,.14,WOOD,Math.cos(a)*(LIM+2),.5,Math.sin(a)*(LIM+2),{noShadow:true})}}
  function npcs(S){S.npc=[];[[-12,5.2,0,'Marchand'],[10.2,6.4,-.4,'Arbitre'],[-2.4,2.6,2.4,''],[2.5,2.2,-2.2,''],[-4,11,.5,'']].forEach(function(n,i){var p=M3.perso(S,{x:n[0],z:n[1],random:true});p.yaw=n[2];p.g.rotation.y=n[2];if(n[3]){var l=M3.label(n[3],'#141210');l.position.set(0,2.4,0);l.scale.set(1.8,.45,1);p.g.add(l)}S.npc.push(p);S.circ.push([n[0],n[1],.5])})}

  /* ---------- tes mains en première personne ---------- */
  function glove(S,col){var o=new T.Group(),inr=new T.Group();o.add(inr);var gm=new T.MeshStandardMaterial({color:col,roughness:.7});
    var palm=new T.Mesh(new T.BoxGeometry(.085,.09,.035),gm);inr.add(palm);for(var i=0;i<4;i++){var f=new T.Mesh(new T.BoxGeometry(.018,.07,.022),gm);f.position.set(-.03+i*.02,.075,.008);f.rotation.x=.5;inr.add(f)}
    var th=new T.Mesh(new T.BoxGeometry(.02,.055,.022),gm);th.position.set(.05,.02,.01);th.rotation.z=-.7;inr.add(th);
    var arm=new T.Mesh(new T.CylinderGeometry(.022,.03,1,8),new T.MeshStandardMaterial({color:RED,roughness:.8}));S.scene.add(o);S.scene.add(arm);var cuff=new T.Mesh(new T.CylinderGeometry(.046,.046,.05,10),M3.mat(S,CREAM));o.add(cuff);cuff.position.y=-.06;
    return {o:o,inr:inr,arm:arm,gm:gm}}
  var GCOL=[0xd9a47a,0x3a3630,0x2f6bff,0xf3c623];

  /* ---------- interface (dans le cadre du jeu) ---------- */
  var CSS='.esc-ui{position:absolute;inset:0;pointer-events:none;z-index:4;font-family:"IBM Plex Mono",monospace;color:#141210}'+
    '.esc-x{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(20,18,16,.55)}.esc-x.ok{background:#3fe09a;width:12px;height:12px;margin:-6px 0 0 -6px}.esc-x.far{background:#e2361b}'+
    '.esc-tip{position:absolute;left:50%;top:calc(50% + 18px);transform:translateX(-50%);background:#141210;color:#f1ece2;padding:3px 8px;font-size:12px;white-space:nowrap}.esc-tip:empty{display:none}'+
    '.esc-act{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);background:#f1ece2;border:2px solid #141210;box-shadow:3px 3px 0 #141210;padding:6px 12px;font-size:14px;font-weight:700;white-space:nowrap}.esc-act:empty{display:none}.esc-act kbd{background:#141210;color:#f1ece2;padding:0 6px;margin-right:6px}'+
    '.esc-st{position:absolute;left:12px;bottom:12px;width:min(220px,40%);background:rgba(241,236,226,.92);border:2px solid #141210;padding:5px 8px;font-size:11px}.esc-st b{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase}.esc-bar{height:9px;border:2px solid #141210;margin-top:3px;background:#fff}.esc-bar i{display:block;height:100%;background:#3fe09a}.esc-bar.low i{background:#e2361b}'+
    '.esc-hand{display:flex;gap:6px;margin-top:4px}.esc-hand span{flex:1;text-align:center;border:2px solid #141210;padding:1px 0;background:#fff}.esc-hand span.on{background:#141210;color:#f1ece2}'+
    '.esc-race{position:absolute;right:12px;top:12px;background:rgba(241,236,226,.94);border:2px solid #141210;padding:6px 10px;font-size:12px;min-width:170px}.esc-race:empty{display:none}.esc-race b{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:16px;letter-spacing:.04em}'+
    '.esc-cd{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font:400 clamp(40px,9vw,110px)/1 Anton,Impact,sans-serif;color:#f3c623;text-shadow:4px 4px 0 #141210}.esc-cd:empty{display:none}'+
    '.esc-pan{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(760px,94%);max-height:92%;overflow:auto;background:#f1ece2;border:3px solid #141210;box-shadow:6px 6px 0 #141210;pointer-events:auto;padding:16px 18px;z-index:6;text-align:left}'+
    '.esc-pan h3{font:400 28px/1 Anton,Impact,sans-serif;letter-spacing:.03em;text-transform:uppercase;margin:0 0 2px}.esc-pan h4{font:700 12px/1.2 "IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;margin:14px 0 6px;color:#e2361b}.esc-pan p{margin:0 0 6px;font-size:13px}'+
    '.esc-pan .x{position:absolute;right:10px;top:8px;border:2px solid #141210;background:#fff;width:30px;height:30px;font-size:18px;cursor:pointer}'+
    '.esc-bal{display:inline-block;background:#141210;color:#f3c623;padding:2px 8px;font-weight:700;font-size:13px}'+
    '.esc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}.esc-c{border:2px solid #141210;background:#fff;padding:8px;font-size:12px;display:flex;flex-direction:column;gap:4px}.esc-c b{font-size:14px}.esc-c i{font-style:normal;color:#6a645a}'+
    '.esc-lv{display:flex;gap:3px}.esc-lv span{flex:1;height:7px;border:1.5px solid #141210}.esc-lv span.on{background:#e2361b}'+
    '.esc-pan button.b{border:2px solid #141210;background:#141210;color:#f1ece2;font:700 12px "IBM Plex Mono",monospace;padding:6px 8px;cursor:pointer;margin-top:auto}.esc-pan button.b:disabled{background:#cfc8bb;color:#6a645a;border-color:#8a8378;cursor:default}.esc-pan button.b.alt{background:#fff;color:#141210}.esc-pan button.b.on{background:#e2361b;border-color:#e2361b}'+
    '.esc-row{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.esc-tab{width:100%;border-collapse:collapse;font-size:12px}.esc-tab td{border-bottom:1px solid #cfc8bb;padding:3px 4px}.esc-tab td:last-child{text-align:right;font-weight:700}';
  function ui(C){var st=C.cv.parentNode,u=st.querySelector('.esc-ui');if(u)return u;if(!document.getElementById('esc-css')){var s=document.createElement('style');s.id='esc-css';s.textContent=CSS;document.head.appendChild(s)}
    u=document.createElement('div');u.className='esc-ui';u.innerHTML='<div class="esc-x"></div><div class="esc-tip"></div><div class="esc-act"></div><div class="esc-race"></div><div class="esc-cd"></div><div class="esc-st"><b>Endurance des mains</b><div class="esc-bar"><i></i></div><div class="esc-hand"><span>Main G</span><span>Main D</span></div></div>';st.appendChild(u);
    st.addEventListener('contextmenu',function(e){if(PP.cur()===ID)e.preventDefault()});return u}
  function q(u,s){return u.querySelector(s)}

  /* ---------- état d'une partie ---------- */
  function build(S,C){M3.world(S,{sky:MAP.sky,ground:MAP.ground,near:110,far:360,size:700,shadow:26,lx:30,lz:20});S.scene.fog.color.setHex(MAP.fog);
    C.cam.far=450;C.cam.near=.05;C.cam.updateProjectionMatrix();S.box=[];S.circ=[];scenery(S);camp(S);MT.forEach(function(m){mountain(S,m)});nature(S);npcs(S);
    S.ring=new T.Mesh(new T.TorusGeometry(.19,.022,8,28),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthTest:false}));S.ring.renderOrder=8;S.ring.visible=false;S.scene.add(S.ring);
    var gl=gear();S.gl=[glove(S,GCOL[gl.g]),glove(S,GCOL[gl.g])];S.rope=new T.Line(new T.BufferGeometry().setFromPoints([V(),V()]),new T.LineBasicMaterial({color:RED}));S.rope.visible=false;S.scene.add(S.rope);
    S.amb=[];MT.slice(0,3).forEach(function(m,i){S.amb.push(mkBot(S,m,null,1,(i-1)*3,true))});
    /* en salon, chacun arrive à côté des autres et pas dans leur tête */
    var pl=net&&net.inRoom()?net.players.length:1;S.pos=V(pl>1?(net.slot(net.me.id)-(pl-1)/2)*1.7:0,EYE,9);S.yaw=0;S.pitch=.08;C.cam.rotation.order='YXZ';C.cam.position.copy(S.pos);C.cam.rotation.set(.12,0,0);C.cam.fov=70;C.cam.updateProjectionMatrix();S.built=true}
  function fresh(C,live){if(A.S&&A.S.scene)M3.reset(A.S);setMap(Math.max(0,MAPS.findIndex(function(M){return M.k===PP.text('esc-map')})));var S={C:C,mode:C.mode,t:0,live:!!live};A.S=S;M3.setup(S,C,{fov:70});build(S,C);
    S.u=ui(C);S.st='walk';S.vel=V();S.hands=[null,null];S.stam=1;S.gear=gear();S.catches=0;S.chrono=null;S.race=null;S.gh={};S.panel=null;S.nextHand=0;S.fallY=null;S.stun=0;S.bob=0;S.lastHold=null;
    S.room=S.mode==='online'&&net&&net.inRoom();return S}

  /* ---------- robots grimpeurs ---------- */
  var BLV=[{n:'Débutants',dt:.78,slip:.035},{n:'Grimpeurs',dt:.56,slip:.018},{n:'Champions',dt:.42,slip:.007}];
  var BN=['Rocco','Lila','Bloc','Mia','Yéti','Zoé','Gecko','Nino'];
  function mkBot(S,m,name,lv,lane,amb){var b={m:m,name:name,lv:lv,lane:lane,amb:amb,p:M3.perso(S,{random:true}),i:-1,t:amb?Math.random()*3:0,fin:null,eye:toW(m,lane,EYE,2.4),seed:Math.floor(Math.random()*1e6)};b.r=route(m,lane,b.seed);
    if(name){var l=M3.label(name,'#141210');l.position.set(0,2.4,0);l.scale.set(1.6,.4,1);b.p.g.add(l)}b.p.yaw=m.ry;b.p.g.rotation.y=m.ry;return b}
  function botStep(S,b,dt,run){var m=b.m,L=BLV[b.lv];if(b.fin==null&&run){b.t-=dt;if(b.t<=0){b.t=L.dt*(.75+Math.random()*.5)*(m.df>=2?1.15:1);
        if(b.i>2&&Math.random()<L.slip*(1+m.df*.4)){b.i=Math.max(-1,b.i-3);while(b.i>=0&&b.r[b.i].stand)b.i--;b.t=1.2;if(!b.amb&&S.race)S.race.msg=b.name+' a glissé !'}
        else{b.i++;if(b.i>=b.r.length-1&&b.r.length&&b.r[b.r.length-1].top){b.i=b.r.length-1;b.fin=S.race&&!b.amb?S.race.t:0;b.wait=4}}}}
    if(b.amb&&b.fin!=null){b.wait-=dt;if(b.wait<=0){b.fin=null;b.i=-1;b.r=route(m,b.lane,++b.seed);b.eye=toW(m,b.lane,EYE,2.4)}}
    var n=b.i>=0?b.r[b.i]:null,te=n?n.eye:toW(m,b.lane,EYE,2.4);b.eye.lerp(te,Math.min(1,dt*7));var p=b.p,climbing=n&&!n.stand;
    p.g.position.set(b.eye.x,b.eye.y-(climbing?1.25:EYE),b.eye.z);if(climbing)p.g.position.addScaledVector(m.N,-.12);p.yaw=n&&n.top&&b.fin!=null?m.ry+Math.PI:m.ry;
    M3.anim(p,dt,{});if(climbing&&p.P){var up=b.i%2;M3.arms(p,0,up?-2.9:-2.25,0,up?2.25:2.9);p.P.legs.forEach(function(l,i){l.rotation.x=i===up?-.7:.15})}
    else if(b.fin!=null&&p.P&&!b.amb){M3.arms(p,0,-2.8,0,2.8)}}

  /* ---------- physique du joueur ---------- */
  function feet(S){return S.pos.y-EYE}
  function support(S,x,z,fy){var best=0;
    MT.forEach(function(m){var l=toL(m,x,z);if(l[0]>-m.W/2-.1&&l[0]<m.W/2+.1&&l[1]>-m.D-.25&&l[1]<.3&&fy>=m.H-.45)best=Math.max(best,m.H);
      (m.ledges||[]).forEach(function(L){if(l[0]>L.x0&&l[0]<L.x1&&l[1]>-.3&&l[1]<LIPZ+.05&&fy>=L.L-.45)best=Math.max(best,L.L)})});return best}
  function collide(S,fy){var p=S.pos,x=p.x,z=p.z;
    MT.forEach(function(m){if(fy>=m.H-.45)return;var l=toL(m,x,z),hw=m.W/2+.35;if(l[0]<-hw||l[0]>hw||l[1]<-m.D-.6||l[1]>.62)return;
      var o=[.62-l[1],l[1]+m.D+.6,l[0]+hw,hw-l[0]],k=o.indexOf(Math.min.apply(null,o)),lx=l[0],lz=l[1];if(k===0)lz=.62;else if(k===1)lz=-m.D-.6;else if(k===2)lx=-hw;else lx=hw;var w=toW(m,lx,0,lz);x=w.x;z=w.z});
    if(fy<4){S.box.forEach(function(b){if(fy>b[4])return;var cx=K.clamp(x,b[0],b[2]),cz=K.clamp(z,b[1],b[3]),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d<.4){if(d<1e-4){dx=0;dz=1;d=1e-4}x=cx+dx/d*.4;z=cz+dz/d*.4}});
      S.circ.forEach(function(c){var dx=x-c[0],dz=z-c[1],d=Math.hypot(dx,dz),r=c[2]+.35;if(d<r&&d>1e-4){x=c[0]+dx/d*r;z=c[1]+dz/d*r}})}
    var dd=Math.hypot(x,z);if(dd>LIM){x*=LIM/dd;z*=LIM/dd}p.x=x;p.z=z}
  function nearMt(S){var best=null,bd=1e9;MT.forEach(function(m){var l=toL(m,S.pos.x,S.pos.z),d=Math.max(0,Math.abs(l[0])-m.W/2)+Math.max(0,l[1]-1);if(l[1]>-m.D-2&&d<bd){bd=d;best=m}});return bd<10?best:null}
  var TV=new T.Vector3();
  function reach(S){return REACH+S.gear.g*.12}
  function fwd(S){return V(-Math.sin(S.yaw)*Math.cos(S.pitch),Math.sin(S.pitch),-Math.cos(S.yaw)*Math.cos(S.pitch))}
  function hover(S){var m=S.st==='climb'&&S.hands.some(Boolean)?(S.hands[0]||S.hands[1]).m:nearMt(S);S.hov=null;if(!m)return;var f=fwd(S),best=null,ba=1e9,R=reach(S);
    for(var i=0;i<m.holds.length;i++){var h=m.holds[i],v=TV.copy(h.w).sub(S.pos),d=v.length();if(d>7.5||d<.05)continue;var a=Math.acos(Math.max(-1,Math.min(1,f.dot(v)/d))),tol=.05+.16/d+(d<=R?.03:0);if(a>tol)continue;var sc=a-(d<=R?.04:0);if(sc<ba){ba=sc;best=h}}
    if(best)S.hov={h:best,ok:best.w.distanceTo(S.pos)<=R}}
  function grab(S,i,h){var C=S.C;if(S.panel||S.stun>0||(S.race&&S.race.t<0))return;
    if(!h){if(S.hov&&!S.hov.ok)C.pop('Trop loin !','#e2361b','34px');return}
    var o=S.hands[1-i];if(o&&o!==h&&o.w.distanceTo(h.w)>2.5)S.hands[1-i]=null;
    var was=S.st;S.hands[i]=h;S.lastHold=h;S.nextHand=1-i;K.sfx('tick');
    if(was!=='climb'){if(was==='air'){var sp=-S.vel.y;if(sp>6)S.stam-=Math.min(.35,(sp-6)*.05)}S.st='climb';S.vel.set(0,0,0);
      if(feet(S)<.6&&(!S.chrono||S.chrono.m!==h.m)&&!(S.race&&S.race.m!==h.m.i)){S.chrono={m:h.m,t0:S.t};S.catches=S.gear.r}}
    if(h.k==='gold'){var key=h.m.id+'-'+h.gi;if(h.mesh&&h.mesh.visible){h.mesh.visible=false;C.pop('Prise d\'or !','#f3c623');K.sfx('pickup');if(!S.gear.gold[key]){S.gear.gold[key]=1;saveGear(S.gear);reward(20,'prise d\'or trouvée',true)}}}}
  function letGo(S,why){S.hands=[null,null];S.st='air';S.vel.set(0,0,0);S.fallY=S.pos.y;if(why==='stam'){S.C.pop('Tes mains lâchent !','#e2361b','40px');K.sfx('hurt');S.catchAt=S.t+.45}}
  function summit(S,m){var C=S.C,g=S.gear,first=!g.sum[m.id],tm=S.chrono&&S.chrono.m===m?S.t-S.chrono.t0:null;S.chrono=null;K.sfx('win');C.pop('SOMMET !','#f3c623','80px');C.shake(4);
    if(S.race&&S.race.m===m.i&&S.race.t>=0&&!S.race.me){raceFinish(S);return}
    if(first){g.sum[m.id]=1;saveGear(g);reward(m.first,'premier sommet : '+m.n,true)}else reward(m.again,'sommet '+m.n);
    if(tm!=null){tm=Math.round(tm*10)/10;var nw=C.best('m'+m.id,tm,true);setTimeout(function(){PP.toast(m.n+' en '+fmt(tm)+(nw?' · nouveau record !':' · record '+fmt(C.best('m'+m.id))),nw?'ok':'')},600);if(nw&&!first)reward(10,'record battu')}}
  function startMantle(S,h){var m=h.m,tp=h.mant.top,to=toW(m,h.x,(tp?m.H:h.mant.ledge)+EYE,tp?-1.5:.88);S.st='mantle';S.mt={a:S.pos.clone(),b:to,t:0,top:tp,m:m};S.hands=[null,null];K.sfx('boost')}
  /* grimpe automatique : Z maintenu (ou toucher l'écran) = la main libre attrape la meilleure prise au-dessus, dans la direction où tu regardes */
  /* distance (en prises) de chaque prise jusqu'au sommet : la grimpe auto suit toujours une voie qui mène en haut */
  function toGoal(m){if(m.gd)return m.gd;var H=m.holds,n=H.length,eye=H.map(function(h){return h.mant?toW(m,h.x,h.mant.ledge+EYE,.85):hangEye(h,false)}),inc=H.map(function(){return []}),g=new Float64Array(n).fill(1e9),done=new Uint8Array(n);
    for(var i=0;i<n;i++){if(H[i].mant&&H[i].mant.top)continue;for(var j=0;j<n;j++)if(i!==j&&H[j].w.distanceTo(eye[i])<=1.75)inc[j].push(i)}
    for(i=0;i<n;i++)if(H[i].mant&&H[i].mant.top)g[i]=0;
    for(var it=0;it<n;it++){var bi=-1,bc=1e9;for(j=0;j<n;j++)if(!done[j]&&g[j]<bc){bc=g[j];bi=j}if(bi<0)break;done[bi]=1;inc[bi].forEach(function(k){var c=bc+1+(H[k].k==='crimp'?.3:0);if(c<g[k])g[k]=c})}
    m.gd=g;return g}
  /* grimpe automatique : Z maintenu = la main libre attrape la prise à portée qui rapproche le plus du sommet (la souris départage) */
  function autoPick(S,m,skip){var g=toGoal(m),f=fwd(S),side=f.dot(m.Tg),Rr=reach(S),best=null,bs=1e9,lx=toL(m,S.pos.x,S.pos.z)[0];
    for(var i=0;i<m.holds.length;i++){var h=m.holds[i];if(skip&&skip.indexOf(h)>=0||g[i]>=1e9)continue;if(h.w.distanceTo(S.pos)>Rr)continue;var sc=g[i]+Math.abs((h.x-lx)-side*1.5)*.25-(h.k==='gold'?.5:0);if(sc<bs){bs=sc;best=h}}return best}
  function autoClimb(S){var hs=S.hands,m=(hs[0]||hs[1]).m,g=toGoal(m),gv=function(h){return h?g[h.id]:1e9},low=!hs[0]?0:!hs[1]?1:(gv(hs[0])>=gv(hs[1])?0:1);S.autoN=S.t+.12;
    var best=autoPick(S,m,[hs[0],hs[1]]),ref=hs[low]?gv(hs[low]):Math.min(gv(hs[0]),gv(hs[1]))+.5;if(best&&g[best.id]<ref)grab(S,low,best);else if(hs[0]&&hs[1]){S.hands[low]=null;S.autoN=S.t+.35}}
  function playerStep(S,C,dt){var k=C.keys,g=S.gear,frozen=S.panel||(S.race&&S.race.t<0)||S.stun>0;S.stun=Math.max(0,S.stun-dt);
    if(S.st==='mantle'){var mt=S.mt;mt.t+=dt/.55;var t=Math.min(1,mt.t),e=t*t*(3-2*t);S.pos.lerpVectors(mt.a,mt.b,e);S.pos.y+=Math.sin(t*Math.PI)*.35;if(t>=1){S.st='walk';S.vel.set(0,0,0);if(mt.top)summit(S,mt.m);else{C.pop('Palier !',null,'40px');S.stam=Math.max(S.stam,.5)}}return}
    if(S.st==='rappel'){var rp=S.rp;rp.t+=dt;var d=rp.dur,u=Math.min(1,rp.t/d);if(u<.15)S.pos.lerpVectors(rp.a,rp.e,u/.15);else S.pos.lerpVectors(rp.e,rp.b,(u-.15)/.85);S.rope.visible=true;S.rope.geometry.setFromPoints([rp.e.clone().setY(rp.top),S.pos.clone().add(V(0,-.3,0))]);if(u>=1){S.st='walk';S.rope.visible=false}return}
    if(S.st==='climb'){var hs=S.hands.filter(Boolean);if(!hs.length){letGo(S);return}var m=hs[0].m,tg=V(),mh=hs.filter(function(h){return h.mant})[0];if(mh)tg.copy(hangEye(mh,true));else{hs.forEach(function(h){tg.add(hangEye(h,hs.length===1))});tg.multiplyScalar(1/hs.length)}
      var sp=3.8*(1+.15*g.s),dv=tg.clone().sub(S.pos),dl=dv.length();if(dl>1e-3)S.pos.addScaledVector(dv,Math.min(1,sp*dt/dl));
      /* v3 : endurance bien plus douce (et on récupère quand on est bien calé à deux mains sur de grosses prises) */
      var cr=hs.some(function(h){return h.k==='crimp'})?(1.3-g.g*.1):1,drain=(hs.length===2?.012:.03)*cr*(1-g.c*.2)*(1+m.df*.08);if(dl>.05&&dv.y>0)drain+=.008;
      if(hs.length===2&&cr===1&&dl<.05)drain=-.05;S.stam=Math.min(1,S.stam-drain*dt);if(PP.pouv&&PP.pouv.on('escalade','god'))S.stam=1;
      if(!frozen&&(k.KeyW||k.KeyZ||k.ArrowUp||S.autoT>0)&&dl<.3&&S.t>=(S.autoN||0))autoClimb(S);if(S.autoT>0)S.autoT-=dt;
      if(S.stam<=0){S.stam=0;letGo(S,'stam');return}
      for(var i=0;i<hs.length;i++){var h=hs[i];if(h.mant&&S.pos.y>=h.y-.86&&dl<.25){startMantle(S,h);return}}
      if(!frozen&&(k.KeyX||k.ControlLeft)){letGo(S);return}return}
    /* marche / chute */
    var fy=feet(S),gnd=support(S,S.pos.x,S.pos.z,fy),onG=S.st==='walk';
    if(onG){S.stam=Math.min(1,S.stam+dt*.4);if(fy>gnd+.06){S.st='air';S.fallY=S.pos.y}}
    var f=frozen?0:(k.KeyW||k.KeyZ||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),s=frozen?0:(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.KeyQ||k.ArrowLeft?1:0);
    if(S.goTo&&!f&&!s&&!frozen){var gd=S.goTo.clone().sub(S.pos);gd.y=0;if(gd.length()<.6)S.goTo=null;else{var da=Math.atan2(-gd.x,-gd.z)-S.yaw;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;S.yaw+=K.clamp(da,-dt*3,dt*3);f=1}}else if(f||s)S.goTo=null;
    var sy=Math.sin(S.yaw),cy=Math.cos(S.yaw),mx=-sy*f+cy*s,mz=-cy*f-sy*s,l=Math.hypot(mx,mz),run=k.ShiftLeft||k.ShiftRight,spd=(run?8.6:4.8)*(1+g.s*.06)*(onG?1:.85);
    if(l>0){mx/=l;mz/=l}var ax=onG?14:4;S.vel.x+=(mx*spd-S.vel.x)*Math.min(1,dt*ax);S.vel.z+=(mz*spd-S.vel.z)*Math.min(1,dt*ax);
    S.pos.x+=S.vel.x*dt;S.pos.z+=S.vel.z*dt;
    if(onG&&!frozen&&f>0&&S.t>=(S.autoN||0)){var nm=nearMt(S);if(nm){var ll=toL(nm,S.pos.x,S.pos.z);if(ll[1]<1.1&&Math.abs(ll[0])<nm.W/2-1){var bh=autoPick(S,nm);S.autoN=S.t+.3;if(bh){grab(S,0,bh);return}}}}
    if(onG&&S.st==='walk'){S.pos.y=gnd+EYE;S.vel.y=0;if(l>0)S.bob+=dt*(run?13:9);if(!frozen&&k.Space&&!S.jl){S.vel.y=6.4*(1+g.s*.05);S.st='air';S.fallY=S.pos.y;S.jl=1}}
    else{var py=feet(S);S.vel.y-=GRAV*dt;S.pos.y+=S.vel.y*dt;var ny=feet(S),sup=support(S,S.pos.x,S.pos.z,py);if(S.vel.y<=0&&ny<=sup){S.pos.y=sup+EYE;var drop=(S.fallY||S.pos.y)-S.pos.y;S.st='walk';S.vel.y=0;if(drop>7){S.stun=.8;C.shake(8);C.pop('Aïe !','#e2361b','44px');K.sfx('crash')}else if(drop>2)K.sfx('hit');S.fallY=null}
      if(S.catchAt&&S.t>=S.catchAt){S.catchAt=0;if(PP.pouv&&PP.pouv.on('escalade','corde'))S.catches=Math.max(S.catches,2);if(S.catches>0&&S.lastHold&&S.st==='air'){S.catches--;S.pos.copy(hangEye(S.lastHold,true));S.hands=[S.lastHold,null];S.st='climb';S.vel.set(0,0,0);S.stam=.4;C.pop('La corde te rattrape !','#3fe09a','36px');K.sfx('boost')}}}
    if(!k.Space)S.jl=0;collide(S,feet(S));
    if(S.st==='walk'&&feet(S)<.3&&S.chrono&&!S.race){S.chrono=null}
    if(S.st==='walk'&&feet(S)<.3)S.catches=g.r}
  function dyno(S){if(S.st!=='climb'||S.panel)return;if(S.stam<.12){S.C.pop('Plus assez d\'endurance','#e2361b','30px');return}var m=(S.hands[0]||S.hands[1]).m,f=fwd(S),side=f.dot(m.Tg);S.hands=[null,null];S.st='air';S.fallY=S.pos.y;S.vel.copy(m.Tg).multiplyScalar(side*2.6).add(V(0,5.4*(1+S.gear.s*.06)+Math.max(0,f.y)*1.5,0)).addScaledVector(m.N,.3);S.stam-=.12;K.sfx('boost')}

  /* ---------- rendu des mains, prise visée, caméra ---------- */
  function view(S,C,dt){var cam=C.cam;cam.rotation.order='YXZ';var bob=S.st==='walk'?Math.sin(S.bob)*.035:0;cam.position.set(S.pos.x,S.pos.y+bob,S.pos.z);cam.rotation.set(S.pitch,S.yaw,0);
    var R=V(1,0,0).applyQuaternion(cam.quaternion),U=V(0,1,0).applyQuaternion(cam.quaternion),F=V(0,0,-1).applyQuaternion(cam.quaternion),qy=new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI);
    S.gl.forEach(function(G,i){var sg=i?1:-1,h=S.hands[i],sh=cam.position.clone().addScaledVector(R,sg*.34).addScaledVector(U,-.36).addScaledVector(F,-.2),hp;
      if(h){hp=h.w.clone().addScaledVector(h.m.N,.07);G.o.position.copy(hp);G.o.lookAt(hp.clone().sub(h.m.N));G.o.rotateZ(sg*.25)}
      else{var lift=S.st==='air'?.12:S.st==='climb'?.05:-.09,reachH=S.hov&&S.hov.ok&&S.nextHand===i&&S.st!=='walk';hp=cam.position.clone().addScaledVector(R,sg*.3).addScaledVector(U,-.36+lift+Math.sin(S.bob+i*Math.PI)*.025).addScaledVector(F,.62);
        if(reachH)hp.lerp(S.hov.h.w,.12);G.o.position.copy(hp);G.o.quaternion.copy(cam.quaternion).multiply(qy);G.o.rotateZ(-sg*.2);G.o.rotateX(-.3)}
      var w=G.o.position.clone().add(V(0,-.07,0).applyQuaternion(G.o.quaternion)),d=w.clone().sub(sh),L=d.length();G.arm.position.copy(sh).addScaledVector(d,.5);G.arm.scale.set(1,L,1);G.arm.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())});
    var hv=S.hov,u=S.u,x=q(u,'.esc-x'),tip=q(u,'.esc-tip');
    if(hv&&!S.panel){var m=hv.h.m;S.ring.visible=true;S.ring.position.copy(hv.h.w).addScaledVector(m.N,.06);S.ring.lookAt(S.ring.position.clone().add(m.N));S.ring.scale.setScalar(hv.h.k==='crimp'?.8:hv.h.k==='lip'?1.3:1);S.ring.material.color.setHex(hv.ok?0x3fe09a:0xe2361b);
      x.className='esc-x '+(hv.ok?'ok':'far');tip.textContent=hv.ok?(DESK?(S.hands[0]||S.hands[1]?'Clic '+(S.nextHand?'droit':'gauche')+' : main '+(S.nextHand?'droite':'gauche'):'Clic gauche / droit : attraper'):'Touche pour attraper')+(hv.h.k==='crimp'?' · petite prise':hv.h.k==='gold'?' · prise d\'or !':hv.h.mant?' · se hisser':''):'Trop loin';}
    else{S.ring.visible=false;x.className='esc-x';tip.textContent=''}}

  /* ---------- panneaux : boutique, concours, résultats ---------- */
  function panel(S,html,bind){var C=S.C,u=S.u,old=q(u,'.esc-pan');if(old)old.remove();var p=document.createElement('div');p.className='esc-pan';p.innerHTML='<button type="button" class="x" aria-label="Fermer">×</button>'+html;u.appendChild(p);S.panel=p;try{C.unlock()}catch(e){}
    p.querySelector('.x').addEventListener('click',function(){closePanel(S)});p.addEventListener('pointerdown',function(e){e.stopPropagation()});if(bind)bind(p)}
  function closePanel(S){if(S.panel){S.panel.remove();S.panel=null}}
  function shopHtml(S){var g=S.gear,c=coins();return '<h3>Boutique du grimpeur</h3><p>Ton équipement reste sauvegardé sur ton compte. Tu as <span class="esc-bal">'+c.toLocaleString('fr-FR')+' zgegcoins</span></p><div class="esc-g">'+GEAR.map(function(it){var lv=g[it.k],mx=lv>=3,pr=mx?0:it.p[lv];
      return '<div class="esc-c"><b>'+it.ic+' '+it.n+'</b><div class="esc-lv">'+[0,1,2].map(function(j){return '<span'+(j<lv?' class="on"':'')+'></span>'}).join('')+'</div><i>'+(mx?'Niveau max : '+it.d[2]:'Niveau '+(lv+1)+' : '+it.d[lv])+'</i>'+(mx?'<button class="b" disabled>Au maximum</button>':'<button class="b" data-buy="'+it.k+'"'+(c<pr?' disabled':'')+'>'+(c<pr?'Il faut ':'Acheter · ')+pr+' zgeg</button>')+'</div>'}).join('')+'</div>'+
    '<h4>Comment gagner des zgegcoins ici</h4><p>Premier sommet de chaque montagne : 40 à 300. Chaque sommet : 4 à 25. Prises d\'or cachées : 20 chacune. Concours gagné : 15 à 80. Duel gagné en salon : 50.</p>'}
  function openShop(S){panel(S,shopHtml(S),function bind(p){p.querySelectorAll('[data-buy]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.buy,it=GEAR.filter(function(x){return x.k===k})[0],lv=S.gear[k],pr=it.p[lv],c=coins();if(lv>=3||c<pr)return;
      setCoins(c-pr);S.gear[k]=lv+1;saveGear(S.gear);K.sfx('win');PP.toast(it.n+' niveau '+(lv+1)+' ! (−'+pr+' zgegcoins)','ok');if(k==='g')S.gl.forEach(function(G){G.gm.color.setHex(GCOL[S.gear.g])});if(k==='r')S.catches=Math.max(S.catches,S.gear.r);panel(S,shopHtml(S),bind)})})})}
  function boardHtml(S){var C=S.C,g=S.gear,lvl=S.blv==null?1:S.blv;
    var h='<h3>Concours</h3><p>Grimpe plus vite que les autres. La course démarre au pied de la montagne après un 3, 2, 1.</p><h4>Course contre les robots</h4><div class="esc-row">'+BLV.map(function(b,i){return '<button class="b '+(i===lvl?'on':'alt')+'" data-lv="'+i+'">'+b.n+'</button>'}).join('')+'</div><div class="esc-row">'+MT.map(function(m){return '<button class="b" data-race="'+m.i+'">'+m.n+' · '+m.lv+' (+'+m.race+')</button>'}).join('')+'</div>';
    if(S.room){var n=(net.players||[]).length;h+='<h4>Duel entre potes (salon · '+n+' joueur'+(n>1?'s':'')+')</h4><p>Tout le salon est envoyé au pied de la même montagne. Le premier au sommet gagne 50 zgegcoins.</p><div class="esc-row">'+MT.map(function(m){return '<button class="b" data-duel="'+m.i+'">Duel : '+m.n+'</button>'}).join('')+'</div>'}
    else h+='<h4>Duel entre potes</h4><p>Crée ou rejoins un salon, puis lance l\'Escalade en mode « En salon » : vous êtes tous dans la vallée et tu peux lancer un duel ici.</p>';
    h+='<h4>Tes records</h4><table class="esc-tab">'+MT.map(function(m){var b=C.best('m'+m.id),gd=[0,1,2].filter(function(j){return g.gold[m.id+'-'+j]}).length;return '<tr><td>'+m.n+' <i>('+m.H+' m)</i></td><td>'+(g.sum[m.id]?'✓ sommet':'pas encore')+'</td><td>Prises d\'or '+gd+' / 3</td><td>'+(b?fmt(b):'—')+'</td></tr>'}).join('')+'</table>';return h}
  function openBoard(S){panel(S,boardHtml(S),function bind(p){p.querySelectorAll('[data-lv]').forEach(function(b){b.addEventListener('click',function(){S.blv=+b.dataset.lv;panel(S,boardHtml(S),bind)})});
      p.querySelectorAll('[data-race]').forEach(function(b){b.addEventListener('click',function(){closePanel(S);startRace(S,+b.dataset.race,{bots:S.blv==null?1:S.blv})})});
      p.querySelectorAll('[data-duel]').forEach(function(b){b.addEventListener('click',function(){var m=+b.dataset.duel;closePanel(S);try{net.relay({t:'es-race',m:m,map:MAP.i,by:net.me.name})}catch(e){}startRace(S,m,{online:true,by:net.me.name})})})})}

  /* ---------- courses (robots ou salon) ---------- */
  function startRace(S,mi,o){var m=MT[mi],C=S.C;if(S.race)endRaceBots(S);closePanel(S);S.hands=[null,null];S.st='walk';S.vel.set(0,0,0);S.stam=1;S.catches=S.gear.r;var lane=0;
    if(o.online){var ids=(net.players||[]).map(function(p){return p.id}).sort(),k=Math.max(0,ids.indexOf(net.me.id));lane=(k-(ids.length-1)/2)*Math.min(3,(m.W-4)/Math.max(1,ids.length-1))}else lane=-m.W/4;
    S.pos.copy(toW(m,K.clamp(lane,-m.W/2+1.5,m.W/2-1.5),EYE,3.2));S.yaw=m.ry;S.pitch=.25;
    S.race={m:mi,t:-3.2,bots:[],online:!!o.online,me:null,peers:{},by:o.by,msg:''};S.chrono=null;
    if(!o.online){[0,1,2].forEach(function(j){var b=mkBot(S,m,BN[(j+mi*3)%BN.length],o.bots,(j-.5)*(m.W/4)*.9,false);S.race.bots.push(b)})}
    else (net.players||[]).forEach(function(p){if(p.id!==net.me.id)S.race.peers[p.id]={n:p.name,tm:null}});
    if(o.online&&o.by&&o.by!==net.me.name)C.pop(PP.esc(o.by)+' lance un duel !',null,'34px');S.cdN=4}
  function raceTick(S,C,dt){var R=S.race;if(!R)return;var prev=R.t;R.t+=dt;if(prev<0){var n=Math.ceil(-R.t);if(R.t<0&&n!==S.cdN){S.cdN=n;K.sfx('tick')}q(S.u,'.esc-cd').textContent=R.t<0?n:'';if(R.t>=0&&prev<0){K.sfx('go');C.pop('GRIMPE !','#e2361b','90px');S.chrono={m:MT[R.m],t0:S.t}}}
    R.bots.forEach(function(b){botStep(S,b,dt,R.t>=0)});
    if(R.me!=null){R.endT=(R.endT||0)+dt}
    var ids=Object.keys(R.peers),others=R.bots.length+ids.length>0,all=R.bots.every(function(b){return b.fin!=null})&&ids.every(function(id){return R.peers[id].tm!=null});
    if(R.shown){if(!S.panel){endRaceBots(S);S.race=null}return}
    if(R.me!=null){if(all||R.endT>(R.online?60:2.5)){R.shown=true;showResult(S)}}
    else if(others&&all){R.lostT=(R.lostT||0)+dt;if(R.lostT>3){R.me=-1;R.shown=true;showResult(S)}}
    else if(R.online&&R.first!=null&&R.t-R.first>120){R.me=-1;R.shown=true;showResult(S)}}
  function rankList(S){var R=S.race,L=[];L.push({n:'Toi',tm:R.me!=null&&R.me>=0?R.me:null,me:true});R.bots.forEach(function(b){L.push({n:b.name,tm:b.fin})});Object.keys(R.peers).forEach(function(id){L.push({n:R.peers[id].n,tm:R.peers[id].tm})});
    return L.sort(function(a,b){return (a.tm==null?1e9:a.tm)-(b.tm==null?1e9:b.tm)})}
  function raceFinish(S){var R=S.race,m=MT[R.m];R.me=Math.round(R.t*10)/10;if(R.online)try{net.relay({t:'es-fin',m:R.m,tm:R.me})}catch(e){}var rk=rankList(S),pos=rk.findIndex(function(x){return x.me})+1;
    S.C.pop(pos===1?'1er !':pos+'e',pos===1?'#f3c623':null,'70px');var nw=S.C.best('m'+m.id,R.me,true);if(!S.gear.sum[m.id]){S.gear.sum[m.id]=1;saveGear(S.gear);reward(m.first,'premier sommet : '+m.n,true)}
    if(pos===1){var bonusOk=R.online?Object.keys(R.peers).length>0:true;if(bonusOk)reward(R.online?50:m.race,R.online?'duel gagné':'concours gagné')}else if(R.online&&pos===2)reward(15,'2e du duel');if(pos===1)PP.stat(ID,'win')}
  function showResult(S){var R=S.race,m=MT[R.m],rk=rankList(S);panel(S,'<h3>'+(R.online?'Duel':'Concours')+' · '+m.n+'</h3><table class="esc-tab">'+rk.map(function(x,i){return '<tr><td>'+(i+1)+'. '+(x.me?'<b>Toi</b>':PP.esc(x.n))+'</td><td>'+(x.tm!=null?fmt(x.tm):'pas arrivé')+'</td></tr>'}).join('')+'</table><div class="esc-row" style="margin-top:10px"><button class="b" data-again>'+(R.online?'Fermer':'Recommencer')+'</button><button class="b alt" data-close>Retour à la vallée</button></div>',function(p){
      p.querySelector('[data-again]').addEventListener('click',function(){var mi=R.m,o=R.online;endRaceBots(S);S.race=null;closePanel(S);if(!o)startRace(S,mi,{bots:S.blv==null?1:S.blv})});p.querySelector('[data-close]').addEventListener('click',function(){endRaceBots(S);S.race=null;closePanel(S)})})}
  function endRaceBots(S){if(!S.race)return;S.race.bots.forEach(function(b){S.scene.remove(b.p.g)});q(S.u,'.esc-cd').textContent=''}
  function raceHud(S){var R=S.race,box=q(S.u,'.esc-race');if(!R){box.innerHTML='';return}var m=MT[R.m],me=S.pos.y-EYE;
    var L=[{n:'Toi',y:R.me!=null?m.H:Math.max(0,me),tm:R.me}];R.bots.forEach(function(b){L.push({n:b.name,y:b.fin!=null?m.H:Math.max(0,b.eye.y-EYE),tm:b.fin})});Object.keys(R.peers).forEach(function(id){var gh=S.gh[id],p=R.peers[id];L.push({n:p.n,y:p.tm!=null?m.H:gh?Math.max(0,gh.y-EYE):0,tm:p.tm})});
    L.sort(function(a,b){if(a.tm!=null||b.tm!=null)return (a.tm==null?1e9:a.tm)-(b.tm==null?1e9:b.tm);return b.y-a.y});
    box.innerHTML='<b>'+(R.online?'DUEL':'COURSE')+' · '+m.n.toUpperCase()+'</b><br>'+L.map(function(x,i){return (i+1)+'. '+(x.n==='Toi'?'<u>Toi</u>':PP.esc(x.n))+' · '+(x.tm!=null?'✓ '+fmt(x.tm):Math.round(x.y)+' m')}).join('<br>')+(R.msg?'<br><i>'+PP.esc(R.msg)+'</i>':'')}

  /* ---------- salon : on se voit grimper ---------- */
  function ghost(S,id){var g=S.gh[id];if(g)return g;var pl=(net.players||[]).filter(function(p){return p.id===id})[0];g=S.gh[id]={p:M3.perso(S,{av:pl&&pl.av,random:!(pl&&pl.av)}),x:0,y:EYE,z:0,ya:0,c:0,ry:0,seen:S.t};var l=M3.label(pl?pl.name:'?','#141210');l.position.set(0,2.4,0);l.scale.set(1.6,.4,1);g.p.g.add(l);return g}
  function netIn(S,m){if(m.t==='players'){Object.keys(S.gh).forEach(function(id){if(!(net.players||[]).some(function(p){return p.id===id})){S.scene.remove(S.gh[id].p.g);delete S.gh[id]}});return}
    if(m.t!=='rel'||!m.d)return;var d=m.d,id=m.from;
    if(d.t==='es-p'){var g=ghost(S,id);g.x=d.x;g.y=d.y;g.z=d.z;g.ya=d.a;g.c=d.c;g.ry=d.r||0;g.seen=S.t}
    if(d.t==='es-map'&&S.room&&MAPS[d.k]&&MAPS[d.k]!==MAP){travel(S,d.k);var pl=(net.players||[]).filter(function(q){return q.id===id})[0];PP.toast((pl?pl.name:'Un joueur')+' emmène le salon : '+MAPS[d.k].n,'')}
    if(d.t==='es-race'&&S.room){if(d.map!=null&&MAPS[d.map]!==MAP)travel(S,d.map,true);startRace(S,d.m,{online:true,by:d.by})}
    if(d.t==='es-fin'&&S.race&&S.race.online&&S.race.m===d.m){var p=S.race.peers[id];if(p&&p.tm==null){p.tm=d.tm;if(S.race.first==null)S.race.first=S.race.t;S.race.msg=p.n+' est au sommet !'}}}
  function ghostsStep(S,dt){Object.keys(S.gh).forEach(function(id){var g=S.gh[id],p=g.p,k=Math.min(1,dt*10);p.g.position.x+=(g.x-p.g.position.x)*k;p.g.position.y+=(g.y-(g.c?1.25:EYE)-p.g.position.y)*k;p.g.position.z+=(g.z-p.g.position.z)*k;
      var mv=Math.hypot(g.x-p.g.position.x,g.z-p.g.position.z)>.05;p.yaw=g.c?g.ry:g.ya;M3.anim(p,dt,{walk:!g.c&&mv});if(g.c&&p.P){var up=Math.floor(S.t*1.5)%2;M3.arms(p,0,up?-2.9:-2.3,0,up?2.3:2.9)}})}
  function netOut(S,dt){if(!S.room)return;S.nt=(S.nt||0)-dt;if(S.nt>0)return;S.nt=.12;var c=S.st==='climb'||S.st==='mantle',m=c?((S.hands[0]||S.hands[1]||{}).m||nearMt(S)):null;
    try{net.relay({t:'es-p',x:+S.pos.x.toFixed(2),y:+S.pos.y.toFixed(2),z:+S.pos.z.toFixed(2),a:+S.yaw.toFixed(2),c:c?1:0,r:m?+m.ry.toFixed(2):0})}catch(e){}}

  /* ---------- interactions (touche E) ---------- */
  function spot(S){if(S.st!=='walk')return null;var p=S.pos;if(Math.hypot(p.x-S.shop.x,p.z-S.shop.z)<3.4)return 'shop';if(Math.hypot(p.x-S.board.x,p.z-S.board.z)<3.4)return 'board';if(Math.hypot(p.x-S.travel.x,p.z-S.travel.z)<3)return 'map';
    for(var i=0;i<MT.length;i++){var m=MT[i];if(feet(S)>m.H-.5&&Math.hypot(p.x-m.top.x,p.z-m.top.z)<4.5)return 'top'+i}return null}
  function act(S){var s=spot(S);if(!s||S.race&&S.race.t<0)return;if(s==='shop')openShop(S);else if(s==='board')openBoard(S);else if(s==='map')openMap(S);else if(/^top/.test(s)){var m=MT[+s.slice(3)],l=toL(m,S.pos.x,S.pos.z),x=K.clamp(l[0],-m.W/2+1.5,m.W/2-1.5);
      S.st='rappel';S.rp={a:S.pos.clone(),e:toW(m,x,m.H+1.2,1),b:toW(m,x,EYE,2.8),t:0,dur:1.5+m.H/14,top:m.H+.3};K.sfx('boost')}}
  var ACT={shop:'Ouvrir la boutique du grimpeur',board:'Voir les concours',map:'Voyager vers d\'autres montagnes'};
  /* changer de carte : on reconstruit la scène, on garde la partie (salon, équipement) */
  function travel(S,k,quiet){var C=S.C,M=MAPS[k];if(!M)return;closePanel(S);if(S.race)endRaceBots(S);S.race=null;PP.text('esc-map',M.k);M3.reset(S);setMap(k);M3.setup(S,C,{fov:70});build(S,C);
    S.gh={};S.st='walk';S.vel.set(0,0,0);S.hands=[null,null];S.stam=1;S.chrono=null;S.hov=null;if(!quiet)C.pop(M.n,null,'54px');K.sfx('go')}
  function mapHtml(S){var g=S.gear;return '<h3>Carte du monde</h3><p>Choisis où grimper. Tu es à : <b>'+MAP.n+'</b>.'+(S.room?' En salon, tout le monde part avec toi.':'')+'</p><div class="esc-g">'+MAPS.map(function(M){var done=M.mt.filter(function(m){return g.sum[m.id]}).length;
      return '<div class="esc-c"><b>'+M.n+'</b><i>'+M.d+'</i><i>'+M.mt.map(function(m){return (g.sum[m.id]?'✓ ':'')+m.n+' ('+m.lv.toLowerCase()+')'}).join('<br>')+'</i><i>Sommets : '+done+' / '+M.mt.length+'</i>'+(M===MAP?'<button class="b" disabled>Tu es ici</button>':'<button class="b" data-map="'+M.i+'">Y aller</button>')+'</div>'}).join('')+'</div>'}
  function openMap(S){panel(S,mapHtml(S),function(p){p.querySelectorAll('[data-map]').forEach(function(b){b.addEventListener('click',function(){var k=+b.dataset.map;if(S.room)try{net.relay({t:'es-map',k:k})}catch(e){}travel(S,k)})})})}

  /* ---------- le jeu ---------- */
  var KEYS='<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> marcher · <kbd>Maj</kbd> courir · <b><kbd>Z</kbd> maintenu contre la paroi : grimper tout seul</b> (la souris choisit la direction) · ou <b>clic gauche / clic droit</b> sur une prise pour chaque main · <kbd>Espace</kbd> sauter, accroché : bondir · <kbd>X</kbd> lâcher · <kbd>E</kbd> boutique, concours, voyager, rappel';
  function intro(C){var g=gear(),n=Object.keys(g.sum).length,tot=MAPS.reduce(function(a,M){return a+M.mt.length},0);return 'Grimpe de vraies montagnes en première personne : <b>Mont Blanc</b>, <b>Cervin</b>, <b>El Capitan</b>, <b>Half Dome</b>, <b>Everest</b>… et la vallée du camp pour t\'entraîner. <b>Maintiens Z contre la paroi pour grimper tout seul</b> en visant avec la souris, ou attrape chaque prise à la main (clic gauche, clic droit). Souffle sur les paliers.<br><br>Au camp : la <b>boutique</b> (équipement sauvegardé), les <b>concours</b> et le panneau <b>Voyager</b> pour changer de carte.'+
    (C.mode==='online'?'<br><b>En salon</b> : tout le monde est sur la même carte, et le panneau des concours lance un duel pour tout le salon.':'')+'<br><i>Sommets atteints : '+n+' / '+tot+' · '+coins().toLocaleString('fr-FR')+' zgegcoins</i>'}
  PP.arcade({id:ID,three:true,
    setup:function(C){var S=fresh(C,false);C.keysText(KEYS);C.hud('');S.u.hidden=true;closePanel(S);C.over('Escalade',intro(C),C.mode==='online'?'Entrer dans la vallée':'Jouer');A.cur=null},
    start:function(C){C.subs.forEach(function(u){try{u()}catch(e){}});C.subs=[];var S=A.S&&A.S.built&&!A.S.live?A.S:fresh(C,true);S.live=true;S.mode=C.mode;S.room=S.mode==='online'&&net&&net.inRoom();S.u.hidden=false;A.cur=S;S.gear=gear();
      if(S.room){C.listen(function(m){if(A.cur===S)netIn(S,m)});C.pop('Bienvenue dans la vallée !',null,'38px')}},
    step:function(C,dt){var S=A.cur;if(!S)return;S.t+=dt;if(S.panel&&document.pointerLockElement===C.cv)try{C.unlock()}catch(e){}
      playerStep(S,C,dt);if(S.st!=='mantle'&&S.st!=='rappel')hover(S);else S.hov=null;
      S.amb.forEach(function(b){if(!S.race||S.race.m!==b.m.i)botStep(S,b,dt,true);b.p.g.visible=!S.race||S.race.m!==b.m.i});raceTick(S,C,dt);ghostsStep(S,dt);netOut(S,dt);
      S.npc.forEach(function(p,i){if(Math.random()<dt*.08)p.st.wave=1.6;M3.anim(p,dt,{})});
      (S.clouds||[]).forEach(function(c,i){c.position.x+=dt*(1+i%3)*.6;if(c.position.x>230)c.position.x=-230});
      S.flames.forEach(function(f,i){var s=1+Math.sin(S.t*(9+i*3))*.12+Math.sin(S.t*23+i)*.06;f.scale.set(1/s,s,1/s)});S.fire.intensity=2+Math.sin(S.t*17)*.3+Math.sin(S.t*7)*.2;
      MT.forEach(function(m){if(m.flag)m.flag.rotation.y=Math.sin(S.t*3+m.i)*.25;m.gold.forEach(function(h){if(h.mesh&&h.mesh.visible)h.mesh.rotation.y+=dt*2})});
      M3.follow(S,S.pos.x,S.pos.z);if(S.sun){S.sun.position.y=S.pos.y+14;S.sun.target.position.y=Math.max(0,S.pos.y-3)}
      var u=S.u,bar=q(u,'.esc-bar');bar.firstChild.style.width=Math.round(S.stam*100)+'%';bar.classList.toggle('low',S.stam<.3);var hs=u.querySelectorAll('.esc-hand span');hs[0].className=S.hands[0]?'on':'';hs[1].className=S.hands[1]?'on':'';
      var sp=spot(S);q(u,'.esc-act').innerHTML=sp&&!S.panel?'<kbd>E</kbd>'+(ACT[sp]||'Descendre en rappel'):'';raceHud(S);
      var m=nearMt(S),alt=Math.max(0,Math.round(feet(S)));C.hud('<span>'+(m?m.n:'Camp de base')+'</span><span>Altitude <b>'+alt+' m</b></span>'+(S.chrono?'<span>Chrono <b>'+fmt(S.t-S.chrono.t0)+'</b></span>':'')+(S.gear.r?'<span>Corde <b>'+S.catches+' / '+S.gear.r+'</b></span>':'')+'<span>Zgegcoins <b>'+coins().toLocaleString('fr-FR')+'</b></span>')},
    draw:function(C,dt){var S=A.cur||A.S;if(!S||!S.scene||!C.R)return;if(A.cur)view(S,C,dt);else{var t=performance.now()/1000;C.cam.rotation.order='YXZ';C.cam.position.set(Math.sin(t*.05)*6,6+Math.sin(t*.1)*.5,22);C.cam.rotation.set(.02,Math.sin(t*.05)*.25,0)}C.R.render(S.scene,C.cam)},
    key:function(C,k,down){var S=A.cur;if(!S||!down)return;if(k==='KeyE'){if(S.panel)closePanel(S);else act(S)}else if(k==='Space'&&S.st==='climb')dyno(S);else if(k==='Escape'&&S.panel)closePanel(S)},
    mouse:function(C,t,x,y,e){var S=A.cur;if(!S||!C.running)return;var lk=document.pointerLockElement===C.cv;
      if(!DESK){if(t==='down'){S.tch={x:x,y:y,x0:x,y0:y,t0:performance.now()}}else if(t==='move'&&S.tch){S.yaw-=(x-S.tch.x)*.006;S.pitch=K.clamp(S.pitch-(y-S.tch.y)*.005,-1.45,1.45);S.tch.x=x;S.tch.y=y}
        else if(t==='up'&&S.tch){var tap=Math.hypot(x-S.tch.x0,y-S.tch.y0)<14&&performance.now()-S.tch.t0<350;S.tch=null;if(tap&&!S.panel)tapAt(S,C,x,y)}return}
      if(!lk||S.panel)return;if(t==='down'){var b=e&&e.button===2?1:0;grab(S,b,S.hov&&S.hov.ok?S.hov.h:null)}},
    close:function(C){var S=A.cur;A.cur=null;if(S&&S.u)S.u.hidden=true}});
  /* tactile : toucher une prise = l'attraper (mains en alternance), toucher le sol = y marcher */
  function tapAt(S,C,x,y){var best=null,bd=46,v=V();var m=S.st==='climb'?(S.hands[0]||S.hands[1]).m:nearMt(S);
    if(m)m.holds.forEach(function(h){v.copy(h.w).project(C.cam);if(v.z>1)return;var sx=(v.x+1)*480,sy=(1-v.y)*270,d=Math.hypot(sx-x,sy-y);if(d<bd&&h.w.distanceTo(S.pos)<=reach(S)){bd=d;best=h}});
    if(best){grab(S,S.nextHand,best);return}if(S.st==='climb'){S.autoT=.7;return}var gp=M3.ground(C,x,y,0);if(gp)S.goTo=gp}
  document.addEventListener('mousemove',function(e){var S=A.cur;if(!S||!S.C.running||PP.cur()!==ID||document.pointerLockElement!==S.C.cv||S.panel)return;S.yaw-=e.movementX*.0024;S.pitch=K.clamp(S.pitch-e.movementY*.0024,-1.45,1.45)});
  PP.escalade={GEAR:GEAR,MAPS:MAPS,get MT(){return MT},setMap:setMap,route:route,gear:gear,_A:A,_dbg:{travel:travel,autoClimb:autoClimb,grab:grab,dyno:dyno,startRace:startRace,openShop:openShop,openBoard:openBoard,hover:hover,act:act}};
})();

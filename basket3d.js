/* Pixel Pause — Basket 3D, refait en monde ouvert (v3 : ville, ballons et paniers redessinés, matchs entre potes à rejoindre en route ; remplace l'ancien Basket 3D d'arcade4.js).
   - Une petite ville à parcourir : le Palais (salle couverte avec gradins), deux terrains dehors (Playground et parc),
     des mini-paniers un peu partout qui rapportent des zgegcoins, une boutique pour améliorer son ballon.
   - Le ballon est un vrai objet : il rebondit, roule, se ramasse par terre ; on dribble, on saute, on tire avec une
     courbe de visée légère (on n'en voit que le début), on contre, on vole la balle.
   - Matchs de 1 contre 1 à 4 contre 4 contre des robots sur chaque terrain (touche E sur le rond « Jouer »),
     avec sorties, fautes et lancers francs. En salon, n'importe qui lance un match : entre potes ou ensemble contre les robots (robots pour compléter).
   - Achats (ballons, améliorations) sauvegardés sur le compte : PP.text('bk-save').
   - Dans le Palais, des robots jouent en continu : on peut s'asseoir dans les gradins pour regarder (E). */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!K||!M3||!T)return;
  var net=PP.net,esc=PP.esc||function(s){return String(s)};
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,INK=0x141210,CR=0xf1ece2,GRN=0x3fe09a,WOOD=0x8a5a3a;
  var TEAMC=[0x2f6bff,0xe2361b],TEAMH=['#2f6bff','#e2361b'],TEAMN=['Bleus','Rouges'];
  var G=9.8,BR=.12,RIM=.23,RH=3.05,DUR=180,CAP=400,WB=86,PH=1.0;
  var DESK=matchMedia('(hover:hover) and (pointer:fine)').matches,A={cur:null};
  var BOTN=['Momo','Lulu','Sami','Yanis','Inès','Kenza','Théo','Nora','Bilal','Jade','Rayan','Lina','Hugo','Sofia','Adam','Maya'];

  /* ---------------- sauvegarde, zgegcoins ---------------- */
  var BALLS=[
    {id:'b-base',n:'Classique',p:0,c:'#e0661a',l:'#2a1408'},
    {id:'b-street',n:'Street noir',p:150,c:'#25242b',l:'#ff8a1e'},
    {id:'b-ciel',n:'Bleu ciel',p:150,c:'#3f9fef',l:'#f4f1ea'},
    {id:'b-cuir',n:'Cuir vintage',p:300,c:'#8a5a3a',l:'#2e1a0c'},
    {id:'b-tri',n:'Tricolore',p:300,c:'tri',l:'#141210'},
    {id:'b-past',n:'Pastèque',p:400,c:'past',l:'#143a18'},
    {id:'b-zebre',n:'Zèbre',p:400,c:'zeb',l:'#e2361b'},
    {id:'b-pixel',n:'Pixels',p:500,c:'pix',l:'#141210'},
    {id:'b-neige',n:'Boule de Noël',p:500,c:'noel',l:'#e8b923',metal:1},
    {id:'b-lave',n:'Lave',p:700,c:'lave',l:'#ffd23a',glow:0x5a1400,trail:0xff6a1a},
    {id:'b-or',n:'Ballon d\'or',p:1200,c:'#e8b923',l:'#7a5a10',metal:1,trail:0xf3c623},
    {id:'b-galaxie',n:'Galaxie',p:2000,c:'gal',l:'#f4f1ea',glow:0x1a0838,trail:0xa46bff},
    {id:'b-disco',n:'Boule disco',p:2500,c:'disco',l:'#5a6474',metal:1,trail:0xffffff}];
  var BBY={};BALLS.forEach(function(b){BBY[b.id]=b});
  var UPS=[{id:'prec',n:'Précision',d:'La zone parfaite de la jauge est plus large',p:[150,350,700]},
    {id:'pow',n:'Portée',d:'Les tirs de loin (3 points) sont plus faciles',p:[150,350,700]},
    {id:'grip',n:'Grip',d:'Plus dur de te voler la balle',p:[120,300,600]},
    {id:'jump',n:'Détente',d:'Tu sautes plus haut : contres et rebonds',p:[120,300,600]}];
  function sv(){var o=null;try{o=JSON.parse(PP.text('bk-save')||'null')}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];o.o=o.o.filter(function(id){return BBY[id]});
    if(!o.u||typeof o.u!=='object')o.u={};if(!BBY[o.e]||(o.e!=='b-base'&&o.o.indexOf(o.e)<0))o.e='b-base';if(!o.day||typeof o.day!=='object')o.day={};if(!o.st||typeof o.st!=='object')o.st={};return o}
  function save(o){try{PP.text('bk-save',JSON.stringify(o))}catch(e){}}
  function lvl(k){return Math.max(0,Math.min(3,+sv().u[k]||0))}
  function coins(){var v=PP.zg?PP.zg.coins():PP.store('zg');return Math.max(0,Math.round(+v||0))}
  function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
  function gain(S,n,why){var o=sv();if(o.day.d!==today())o.day={d:today(),n:0};n=Math.min(n,CAP-o.day.n);if(n<=0){if(!S.capMsg){S.capMsg=1;S.C.pop('Plafond du jour atteint ('+CAP+' zgegcoins)','#f1ece2','26px')}return 0}
    o.day.n+=n;save(o);PP.store('zg',coins()+n);try{PP.zg&&PP.zg.refresh()}catch(e){}if(why)S.C.pop('+'+n+' zgegcoins · '+why,'#f3c623','30px');return n}

  /* ---------------- textures ---------------- */
  var LEGER=!!window.PP_LEGER;
  function cvTex(w,h,fn,rep){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
  function noise(g,w,h,cols,n,s){for(var i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(Math.random()*w,Math.random()*h,s,s)}}
  var TX={};
  function tex(k){if(TX[k])return TX[k];var t;
    /* herbe : petits brins doux, sans gros pixels */
    if(k==='grass')t=cvTex(512,512,function(g,w,h){g.fillStyle='#74b356';g.fillRect(0,0,w,h);var c=['rgba(94,156,66,.5)','rgba(140,200,104,.45)','rgba(104,168,74,.5)'];g.lineWidth=2;for(var i=0;i<2600;i++){var x=Math.random()*w,y=Math.random()*h;g.strokeStyle=c[i%3];g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*6-3,y-5-Math.random()*6);g.stroke()}});
    if(k==='asph')t=cvTex(512,512,function(g,w,h){g.fillStyle='#565b66';g.fillRect(0,0,w,h);noise(g,w,h,['rgba(0,0,0,.05)','rgba(255,255,255,.045)'],7000,2)});
    /* dalles carrées, joints fins */
    if(k==='pave')t=cvTex(512,512,function(g,w,h){g.fillStyle='#b9ad97';g.fillRect(0,0,w,h);var n=4,s=w/n,c=['#ded4c0','#d8cdb8','#e3dac8','#dbd1bc'];for(var y=0;y<n;y++)for(var x=0;x<n;x++){g.fillStyle=c[(x*3+y*5+(x*y))%4];g.fillRect(x*s+2,y*s+2,s-4,s-4)}});
    if(k==='trot')t=cvTex(256,256,function(g,w,h){g.fillStyle='#b4b2ad';g.fillRect(0,0,w,h);g.fillStyle='#cfccc5';g.fillRect(2,2,w-4,h-4)});
    if(k==='parq')t=cvTex(512,512,function(g,w,h){lames(g,0,0,w,h,32,['#8a5c36','#835732','#90623b','#875a34'])});
    /* grillage : pas de découpe nette, il devient un voile gris au loin au lieu de disparaître */
    if(k==='fence')t=cvTex(128,128,function(g,w,h){g.clearRect(0,0,w,h);g.strokeStyle='rgba(38,50,70,.95)';g.lineWidth=7;[-w,0,w].forEach(function(o){g.beginPath();g.moveTo(o-8,-8);g.lineTo(o+w+8,h+8);g.moveTo(o+w+8,-8);g.lineTo(o-8,h+8);g.stroke()})});
    if(k==='ombre')t=cvTex(64,64,function(g){var r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(20,18,16,1)');r.addColorStop(.55,'rgba(20,18,16,.6)');r.addColorStop(1,'rgba(20,18,16,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
    TX[k]=t;return t}
  function texM(k,rx,ry,o){var t=tex(k).clone();t.needsUpdate=true;t.repeat.set(rx,ry);t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshStandardMaterial(Object.assign({map:t,roughness:.92},o||{}))}
  /* parquet : lames décalées */
  function lames(g,x0,y0,w,h,p,cols){var r=11;function rn(){r=(r*16807)%2147483647;return r/2147483647}
    for(var i=0;i*p<w;i++){var y=-rn()*p*7;while(y<h){var l=p*(6+rn()*5),a=Math.max(0,y),b=Math.min(h,y+l),pw=Math.min(p,w-i*p);if(b>a){g.fillStyle=cols[Math.floor(rn()*cols.length)];g.fillRect(x0+i*p,y0+a,pw+.5,b-a);g.fillStyle='rgba(60,28,6,.16)';g.fillRect(x0+i*p,y0+a,pw,1)}y+=l}g.fillStyle='rgba(60,28,6,.13)';g.fillRect(x0+i*p,y0,1,h)}}
  /* terrain avec toutes ses lignes (raquettes, cercles, ligne à 3 points) */
  function courtTex(c,st){var P=LEGER?38:62,m=1.4,W=Math.round((c.L+2*m)*P),H=Math.round((c.W+2*m)*P);
    return cvTex(W,H,function(g){var x0=m*P,y0=m*P,cw=c.L*P,ch=c.W*P,cy=y0+ch/2,lw=.06*P;
      g.fillStyle=st.out;g.fillRect(0,0,W,H);
      if(st.wood)lames(g,x0,y0,cw,ch,.3*P,['#e2ac6c','#dda565','#e7b375','#dfa968']);else{g.fillStyle=st.in;g.fillRect(x0,y0,cw,ch);noise(g,W,H,['rgba(0,0,0,.035)','rgba(255,255,255,.035)'],9000,2)}
      g.fillStyle=st.key;[0,1].forEach(function(s){g.fillRect(s?x0+cw-5.8*P:x0,cy-2.45*P,5.8*P,4.9*P)});
      g.beginPath();g.arc(x0+cw/2,cy,1.8*P,0,7);g.fill();
      g.strokeStyle=st.line;g.lineWidth=lw;g.strokeRect(x0,y0,cw,ch);g.beginPath();g.moveTo(x0+cw/2,y0);g.lineTo(x0+cw/2,cy-1.8*P);g.moveTo(x0+cw/2,cy+1.8*P);g.lineTo(x0+cw/2,y0+ch);g.stroke();g.beginPath();g.arc(x0+cw/2,cy,1.8*P,0,7);g.stroke();
      [0,1].forEach(function(s){var sg=s?-1:1,bx=s?x0+cw:x0,hx=bx+sg*1.575*P,kx=s?x0+cw-5.8*P:x0;g.strokeRect(kx,cy-2.45*P,5.8*P,4.9*P);
        /* demi-cercle des lancers francs : plein dehors, pointillé dans la raquette */
        g.beginPath();g.arc(bx+sg*5.8*P,cy,1.8*P,s?Math.PI/2:-Math.PI/2,s?Math.PI*1.5:Math.PI/2);g.stroke();g.setLineDash([.32*P,.24*P]);g.beginPath();g.arc(bx+sg*5.8*P,cy,1.8*P,s?-Math.PI/2:Math.PI/2,s?Math.PI/2:Math.PI*1.5);g.stroke();g.setLineDash([]);
        g.beginPath();g.arc(hx,cy,1.25*P,s?Math.PI/2:-Math.PI/2,s?Math.PI*1.5:Math.PI/2);g.stroke();
        var zc=c.W/2-.9,a=Math.asin(Math.min(1,zc/c.tp)),lx=1.575+c.tp*Math.cos(a);g.beginPath();g.moveTo(bx,cy-zc*P);g.lineTo(bx+sg*lx*P,cy-zc*P);g.moveTo(bx,cy+zc*P);g.lineTo(bx+sg*lx*P,cy+zc*P);g.stroke();
        g.beginPath();if(s)g.arc(hx,cy,c.tp*P,Math.PI-a,Math.PI+a);else g.arc(hx,cy,c.tp*P,-a,a);g.stroke()});
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=st.line;g.font='400 '+Math.round(.98*P)+'px Anton, Impact, sans-serif';g.fillText('PIXEL',x0+cw/2,cy-.5*P);g.fillText('PAUSE',x0+cw/2,cy+.6*P);
      if(st.side){g.font='400 '+Math.round(.85*P)+'px Anton, Impact, sans-serif';[-1,1].forEach(function(s){g.fillText(st.side,x0+cw/2+s*cw*.27,y0+ch+m*P*.52)})}})}
  /* petit terrain sous chaque mini-panier ; l'arc marque les 5 m (panier de loin) */
  function miniTex(col,key){var P=LEGER?34:56,w=7.4,l=8.6;return cvTex(Math.round(w*P),Math.round(l*P),function(g,W,H){var cx=W/2,hy=1.3*P;g.fillStyle=col;g.fillRect(0,0,W,H);noise(g,W,H,['rgba(0,0,0,.035)','rgba(255,255,255,.035)'],2500,2);
      g.fillStyle=key;g.fillRect(cx-1.5*P,0,3*P,4.4*P);g.strokeStyle='#f6f1e6';g.lineWidth=.07*P;g.strokeRect(.12*P,.12*P,W-.24*P,H-.24*P);g.strokeRect(cx-1.5*P,.12*P,3*P,4.3*P);g.beginPath();g.arc(cx,4.42*P,1.5*P,0,Math.PI);g.stroke();
      var a=Math.asin((W/2-.12*P)/(5*P));g.beginPath();g.arc(cx,hy,5*P,Math.PI/2-a,Math.PI/2+a);g.stroke()})}

  /* ---------------- ballons ----------------
     Les coutures sont calculées sur la vraie sphère (deux grands cercles et deux courbes, comme un vrai ballon), avec un léger relief. */
  var SEAM={};
  function seam(w,h){var k=w+'x'+h;if(SEAM[k])return SEAM[k];var m=new Float32Array(w*h),n=new Float32Array(w*h);
    for(var j=0;j<h;j++){var th=(j+.5)/h*Math.PI,y=Math.cos(th),s=Math.sin(th);for(var i=0;i<w;i++){var ph=(i+.5)/w*Math.PI*2,x=-Math.cos(ph)*s,z=Math.sin(ph)*s,ax=Math.abs(x);
        var d=Math.min(ax,Math.abs(y),Math.abs(ax-.5-.42*y*y)/1.15),e=Math.max(0,Math.min(1,(d-.013)/.014));m[j*w+i]=1-e*e*(3-2*e);
        n[j*w+i]=Math.sin(x*62+y*9)*Math.sin(y*62+z*9)*Math.sin(z*62+x*9)}}
    return SEAM[k]={m:m,n:n}}
  function ballCanvas(sk,w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d',{willReadFrequently:true}),uni=0;
    if(sk.c==='tri'){['#2f5fd0','#f4f1ea','#e2361b'].forEach(function(col,i){g.fillStyle=col;g.fillRect(i*w/3,0,w/3+1,h)})}
    else if(sk.c==='lave'){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ff9a2a');gr.addColorStop(.5,'#e2361b');gr.addColorStop(1,'#7a1205');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(40,8,0,.55)';g.lineWidth=w/128;for(var i=0;i<26;i++){g.beginPath();var x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(var j=0;j<4;j++){x+=(Math.random()-.5)*w*.08;y+=(Math.random()-.5)*h*.11;g.lineTo(x,y)}g.stroke()}}
    else if(sk.c==='gal'){g.fillStyle='#1b1240';g.fillRect(0,0,w,h);for(var k=0;k<5;k++){var gx=w*(.2+Math.random()*.6),gy=Math.random()*h,rg=g.createRadialGradient(gx,gy,2,gx,gy,w*.2);rg.addColorStop(0,'rgba(164,107,255,.6)');rg.addColorStop(1,'rgba(164,107,255,0)');g.fillStyle=rg;g.fillRect(0,0,w,h)}g.fillStyle='#fff';for(k=0;k<90;k++)g.fillRect(Math.random()*w,Math.random()*h,w/170,w/170)}
    else if(sk.c==='past'){g.fillStyle='#3f9a4a';g.fillRect(0,0,w,h);g.fillStyle='#1f5a2a';for(var pa=0;pa<8;pa++){g.beginPath();for(var py=0;py<=h;py+=4)g[py?'lineTo':'moveTo'](pa*w/8+Math.sin(py/h*14+pa)*w*.012,py);for(py=h;py>=0;py-=4)g.lineTo(pa*w/8+w*.05+Math.sin(py/h*11+pa*2)*w*.014,py);g.fill()}}
    else if(sk.c==='zeb'){g.fillStyle='#f4f1ea';g.fillRect(0,0,w,h);g.strokeStyle='#17120e';for(var z=0;z<14;z++){g.lineWidth=w*(.018+z%3*.006);g.beginPath();g.moveTo(z*w/14,0);g.bezierCurveTo(z*w/14+w*.06,h*.33,z*w/14-w*.06,h*.66,z*w/14+w*.02,h);g.stroke()}}
    else if(sk.c==='pix'){var pc=['#ff6fb5','#ffd23a','#3fa9ff','#3fe09a','#a46bff','#ff8a1e'],pn=16;for(var pi=0;pi<pn*2;pi++)for(var pj=0;pj<pn;pj++){g.fillStyle=pc[(pi*5+pj*7+pi*pj)%6];g.fillRect(pi*w/pn/2,pj*h/pn,w/pn/2+1,h/pn+1)}}
    else if(sk.c==='noel'){g.fillStyle='#b81e24';g.fillRect(0,0,w,h);g.fillStyle='#f4f1ea';for(var ne=0;ne<26;ne++){var nr=h*.035;g.save();g.translate((ne*w*.273)%w,h*.12+(ne*h*.381)%(h*.76));for(var nk=0;nk<3;nk++){g.rotate(Math.PI/3);g.fillRect(-nr,-nr*.16,nr*2,nr*.32)}g.restore()}}
    else if(sk.c==='disco'){for(var di=0;di<32;di++)for(var dj=0;dj<16;dj++){var dv=(di*13+dj*29+di*dj*3)%9;g.fillStyle=dv===0?'#ffffff':dv===1?'#ffd0f0':dv===2?'#c0f0ff':'hsl(215,14%,'+(52+dv*4)+'%)';g.fillRect(di*w/32,dj*h/16,w/32-1,h/16-1)}}
    else{g.fillStyle=sk.c;g.fillRect(0,0,w,h);uni=1}
    var im=g.getImageData(0,0,w,h),q=im.data,sm=seam(w,h),lc=new T.Color(sk.l),lr=parseInt(sk.l.slice(1,3),16),lg=parseInt(sk.l.slice(3,5),16),lb2=parseInt(sk.l.slice(5,7),16);
    for(var p=0;p<w*h;p++){var a=sm.m[p],f=1+(uni?sm.n[p]*.09:0);q[p*4]=q[p*4]*f*(1-a)+lr*a;q[p*4+1]=q[p*4+1]*f*(1-a)+lg*a;q[p*4+2]=q[p*4+2]*f*(1-a)+lb2*a}
    g.putImageData(im,0,0);return c}
  var BMAT={},BUMP=null;
  function bump(){if(BUMP)return BUMP;var w=LEGER?512:1024,h=w/2,c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d'),im=g.createImageData(w,h),sm=seam(w,h);for(var p=0;p<w*h;p++){var v=(150+sm.n[p]*60)*(1-sm.m[p]);im.data[p*4]=im.data[p*4+1]=im.data[p*4+2]=v;im.data[p*4+3]=255}g.putImageData(im,0,0);BUMP=new T.CanvasTexture(c);BUMP.wrapS=T.RepeatWrapping;BUMP.anisotropy=8;return BUMP}
  function ballMat(id){if(BMAT[id])return BMAT[id];var sk=BBY[id]||BALLS[0],w=LEGER?512:1024,t=new T.CanvasTexture(ballCanvas(sk,w,w/2));t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;
    return BMAT[id]=new T.MeshStandardMaterial({map:t,bumpMap:bump(),bumpScale:1.2,roughness:sk.metal?.32:.58,metalness:sk.metal?.55:0,emissive:sk.glow||0x000000,emissiveIntensity:sk.glow?1:0})}
  /* image pour la boutique : vraie boule éclairée, un peu tournée */
  var ICO={};
  function ballIcon(id){if(ICO[id])return ICO[id];var sk=BBY[id],n=160,w=512,h=256,src=ballCanvas(sk,w,h).getContext('2d').getImageData(0,0,w,h).data,c=document.createElement('canvas');c.width=c.height=n;var g=c.getContext('2d'),im=g.createImageData(n,n),R=n*.46,N=new T.Vector3(),q=new T.Quaternion().setFromEuler(new T.Euler(.45,-.5,.35)),L=new T.Vector3(-.45,.65,.62).normalize();
    for(var y=0;y<n;y++)for(var x=0;x<n;x++){var dx=(x+.5-n/2)/R,dy=(n/2-y-.5)/R,r2=dx*dx+dy*dy,al=Math.min(1,(1.012-Math.sqrt(r2))*R);if(al<=0)continue;N.set(dx,dy,Math.sqrt(Math.max(0,1-r2)));var li=.42+.75*Math.max(0,N.dot(L)),sp=Math.pow(Math.max(0,2*N.dot(L)*N.z-L.z),sk.metal?14:9)*(sk.metal?.6:.22);N.applyQuaternion(q);
      var v=Math.min(h-1,Math.floor(Math.acos(K.clamp(N.y,-1,1))/Math.PI*h)),u=Math.floor(((Math.atan2(N.z,-N.x)/(Math.PI*2)+1)%1)*w)%w,s=(v*w+u)*4,o=(y*n+x)*4;for(var k=0;k<3;k++)im.data[o+k]=Math.min(255,src[s+k]*li+255*sp);im.data[o+3]=255*al}
    g.putImageData(im,0,0);return ICO[id]=c.toDataURL()}

  /* ---------------- briques du décor ----------------
     Tout ce qui ne bouge pas est rangé dans des listes (S.bt) puis dessiné d'un coup par forme : la ville est nette ET légère.
     Formes : b (boîte), n (boîte sans ombre), v (vitre), l (lumière), c (cylindre), s (boule), r (toit), f (feuillage), p (fleur). */
  function L(S,x,z,ry){var c=Math.cos(ry||0),s=Math.sin(ry||0);return function(k,w,h,d,col,lx,y,lz,o){(S.bt[k]||(S.bt[k]=[])).push({x:x+lx*c+lz*s,y:y,z:z-lx*s+lz*c,w:w,h:h,d:d,c:col,ry:(ry||0)+(o&&o.ry||0),rx:o&&o.rx||0,rz:o&&o.rz||0})}}
  function toitGeo(){var a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.22,1,0],f=[.22,1,0],t=[a,b,f,a,f,e,c,d,e,c,e,f,b,c,f,d,a,e],p=[];t.forEach(function(v){p.push(v[0],v[1],v[2])});var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
  function batir(S){var M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),p=new T.Vector3(),s=new T.Vector3(),co=new T.Color();
    var DEF={b:[function(){return new T.BoxGeometry(1,1,1)},{roughness:.82},1],n:[function(){return new T.BoxGeometry(1,1,1)},{roughness:.82},0],v:[function(){return new T.BoxGeometry(1,1,1)},{roughness:.12,metalness:.25},0],l:[function(){return new T.BoxGeometry(1,1,1)},null,0],
      c:[function(){return new T.CylinderGeometry(1,1,1,14)},{roughness:.6},1],s:[function(){return new T.SphereGeometry(1,18,12)},{roughness:.8},1],r:[toitGeo,{roughness:.88},1],f:[function(){return new T.IcosahedronGeometry(1,LEGER?1:2)},{roughness:.95},1],p:[function(){return new T.IcosahedronGeometry(1,0)},{roughness:.9},0]};
    Object.keys(S.bt).forEach(function(k){var D=DEF[k],l=S.bt[k],m=new T.InstancedMesh(D[0](),D[1]?new T.MeshStandardMaterial(D[1]):new T.MeshBasicMaterial({toneMapped:false}),l.length);
      l.forEach(function(o,i){m.setMatrixAt(i,M.compose(p.set(o.x,o.y,o.z),q.setFromEuler(e.set(o.rx,o.ry,o.rz,'YXZ')),s.set(o.w,o.h,o.d)));m.setColorAt(i,co.setHex(o.c))});m.castShadow=!!D[2];m.receiveShadow=!!D[1];m.frustumCulled=false;S.scene.add(m)});S.bt={}}
  function lbl(txt,col,bg,w){var W=(w||384)*2,c=document.createElement('canvas');c.width=W;c.height=160;var g=c.getContext('2d');
    if(bg){g.fillStyle=bg;g.beginPath();if(g.roundRect)g.roundRect(6,20,W-12,120,60);else g.rect(6,20,W-12,120);g.fill()}
    g.fillStyle=col||'#141210';g.font='700 62px "Inter Tight", Inter, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,83,W-60);
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;var s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));s.scale.set(W/160*.5,.5,1);return s}
  function plane(S,w,d,mat,x,y,z){var m=new T.Mesh(new T.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;S.scene.add(m);return m}
  /* obstacle : haut h ; fin = la caméra passe au travers (poteaux, arbres, grillage) ; bas = hauteur du dessous (linteau, écran) */
  function solid(S,x0,z0,x1,z1,h,fin,bas){S.box.push([Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),h,fin?1:0,bas||0])}
  var ACIER=0x2c3444,ANTH=0x3a4356,CREME=0xf3ecdf;
  function lamp(S,x,z,ry){var a=L(S,x,z,ry||0);a('c',.16,.3,.16,ACIER,0,.15,0);a('c',.06,4.3,.06,ACIER,0,2.2,0);a('n',.9,.07,.07,ACIER,.42,4.33,0);a('n',.52,.1,.26,ACIER,.72,4.28,0);a('l',.44,.04,.2,0xfff1c4,.72,4.215,0);solid(S,x-.14,z-.14,x+.14,z+.14,4.3,1)}
  function bench(S,x,z,r){var a=L(S,x,z,r);[-.14,0,.14].forEach(function(o){a('b',1.8,.05,.12,0xb57a48,0,.47,o)});[.66,.82].forEach(function(y){a('b',1.8,.12,.04,0xb57a48,0,y,-.24,{rx:-.12})});[-.7,.7].forEach(function(s){a('n',.07,.46,.42,ACIER,s,.23,0);a('n',.07,.5,.05,ACIER,s,.68,-.27,{rx:-.12})});
    var c=Math.abs(Math.cos(r||0)),s2=Math.abs(Math.sin(r||0)),w=1.8*c+.5*s2,d=.5*c+1.8*s2;solid(S,x-w/2,z-d/2,x+w/2,z+d/2,.8)}
  function tree(S,x,z,s,k){var a=L(S,x,z,k*1.7),g=[[0x5da34a,0x6fb657,0x4f9340],[0x7ab85a,0x8cc76a,0x69a64c],[0x4c9a56,0x5cab65,0x41894a]][k%3];a('c',.14*s,1.7*s,.14*s,0x8a5f3e,0,.85*s,0);a('f',.98*s,.92*s,.98*s,g[0],0,2.15*s,0);a('f',.66*s,.62*s,.66*s,g[1],.42*s,2.75*s,.2*s);a('f',.6*s,.56*s,.6*s,g[2],-.5*s,2.5*s,-.18*s);solid(S,x-.22*s,z-.22*s,x+.22*s,z+.22*s,2*s,1)}
  function bac(S,x,z,ry){var a=L(S,x,z,ry||0);a('b',1.7,.5,.7,CREME,0,.25,0);a('n',1.55,.04,.55,0x6a4a34,0,.5,0);[-.5,0,.5].forEach(function(o,i){a('f',.34,.28,.28,i%2?0x6fb657:0x5da34a,o,.62,0);a('p',.08,.08,.08,[0xf3c623,0xe2566a,0xffffff][i],o-.1,.88,.1);a('p',.08,.08,.08,[0xffffff,0xf3c623,0xe2566a][i],o+.14,.84,-.06)});var c=Math.abs(Math.cos(ry||0))>.5;solid(S,x-(c?.85:.35),z-(c?.35:.85),x+(c?.85:.35),z+(c?.35:.85),.5)}
  /* maison : soubassement, étages soulignés, vraies fenêtres (cadre, vitre, volets), porte, toit à quatre pans */
  function house(S,x,z,w,d,h,wc,rc,vc,door){var a=L(S,x,z,0),F=[[0,1,w,d/2],[0,-1,w,d/2],[1,0,d,w/2],[-1,0,d,w/2]];
    a('b',w,h,d,wc,0,h/2,0);a('n',w+.14,.5,d+.14,0x9b9388,0,.25,0);for(var e=3;e<h;e+=3)a('n',w+.1,.14,d+.1,0xffffff,0,e,0);solid(S,x-w/2,z-d/2,x+w/2,z+d/2,h+.2);
    F.forEach(function(f){var nx=f[0],nz=f[1],n=Math.max(1,Math.round((f[2]-1)/2.4)),dr=door[0]===nx&&door[1]===nz;
      function p(k,u,y,ww,hh,t,c,out){a(k,nx?t:ww,hh,nx?ww:t,c,nx*(f[3]+(out||0))+nz*u,y,nz*(f[3]+(out||0))-nx*u)}
      for(var fl=0;fl<Math.round(h/3);fl++)for(var i=0;i<n;i++){var u=(i-(n-1)/2)*(f[2]/n),y=1.72+fl*3;if(dr&&!fl&&Math.abs(u)<1)continue;
        p('n',u,y,1.16,1.5,.12,0xffffff);p('v',u,y,.96,1.3,.16,0x5d8fb8);p('n',u,y,.06,1.3,.19,0xffffff);p('n',u,y+.12,.96,.06,.19,0xffffff);p('n',u,y-.8,1.3,.1,.3,0xffffff);[-1,1].forEach(function(s){p('n',u+s*.78,y,.34,1.46,.12,vc)})}
      if(dr){p('n',0,1.2,1.5,2.4,.14,0xffffff);p('n',0,1.15,1.2,2.2,.2,vc);p('v',0,1.75,.7,.5,.24,0x5d8fb8);p('s',.42,1.1,.05,.05,.05,0xf3c623,.13);p('n',0,.08,1.8,.16,.9,0xbab3a7,.3);p('b',0,2.62,1.9,.12,.9,rc,.42)}});
    var W=w+.9,D=d+.9,long=W>=D;a('b',W,.2,D,0xffffff,0,h+.1,0);a('r',long?W:D,2.1,long?D:W,rc,0,h+.2,0,{ry:long?0:Math.PI/2});a('b',.6,1.5,.6,0xa85a42,w*.24,h+1.45,-d*.16);a('n',.74,.14,.74,0xe6ddcd,w*.24,h+2.25,-d*.16)}
  function fence(S,x0,z0,x1,z1,gaps){var h=3;
    function seg(ax,az,bx,bz){var len=Math.hypot(bx-ax,bz-az);if(len<.3)return;var t=tex('fence').clone();t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(len/.2,h/.2);
      var p=new T.Mesh(new T.PlaneGeometry(len,h),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}));p.position.set((ax+bx)/2,h/2,(az+bz)/2);p.rotation.y=Math.atan2(-(bz-az),bx-ax);S.scene.add(p);
      var a=L(S,(ax+bx)/2,(az+bz)/2,p.rotation.y),n=Math.max(1,Math.round(len/3));for(var k=0;k<=n;k++)a('c',.05,h+.12,.05,ACIER,-len/2+len*k/n,(h+.12)/2,0);a('n',len,.07,.07,ACIER,0,h,0);a('n',len,.07,.07,ACIER,0,.12,0);a('n',len,.05,.05,ACIER,0,1.5,0);
      solid(S,ax-.1,az-.1,bx+.1,bz+.1,h,1)}
    var sides=[[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]];
    sides.forEach(function(sd,i){var gp=(gaps||[]).filter(function(g){return g[0]===i});if(!gp.length){seg(Math.min(sd[0],sd[2]),Math.min(sd[1],sd[3]),Math.max(sd[0],sd[2]),Math.max(sd[1],sd[3]));return}
      var horiz=sd[1]===sd[3],a=horiz?Math.min(sd[0],sd[2]):Math.min(sd[1],sd[3]),b=horiz?Math.max(sd[0],sd[2]):Math.max(sd[1],sd[3]),g0=gp[0][1],g1=gp[0][2];
      if(horiz){seg(a,sd[1],g0,sd[1]);seg(g1,sd[1],b,sd[1])}else{seg(sd[0],a,sd[0],g0);seg(sd[0],g1,sd[0],b)}})}

  /* panier : planche, cercle, filet en vraies cordelettes, pied rembourré. n = direction vers le terrain */
  var BT={};
  function boardTex(k,col){if(BT[k])return BT[k];return BT[k]=cvTex(512,300,function(c,w,h){c.clearRect(0,0,w,h);c.fillStyle=k==='verre'?'rgba(226,240,248,.42)':'#fbf8f1';c.fillRect(0,0,w,h);c.strokeStyle=k==='verre'?'#ffffff':col;c.lineWidth=20;c.strokeRect(10,10,w-20,h-20);c.lineWidth=11;c.strokeStyle=k==='verre'?'#ffffff':col;c.strokeRect(w*.335,h*.36,w*.33,h*.44)})}
  function filet(S,g,rr,rh){var N=12,LV=5,l=[],R=[1,.86,.75,.68,.66,.7],H=[0,.09,.18,.27,.35,.42];function P(i,k){var a=(i+(k%2)*.5)/N*Math.PI*2,r=rr*R[k];return new T.Vector3(Math.cos(a)*r,-H[k]*rr/.23,Math.sin(a)*r)}
    for(var k=0;k<LV;k++)for(var i=0;i<N;i++){var a=P(i,k);l.push([a,P(i,k+1)],[a,P(k%2?i+1:i-1,k+1)])}
    var m=new T.InstancedMesh(new T.CylinderGeometry(.0065,.0065,1,5,1,true),new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),l.length),up=new T.Vector3(0,1,0),d=new T.Vector3(),q=new T.Quaternion(),M=new T.Matrix4(),s=new T.Vector3(1,1,1);
    l.forEach(function(e,i){d.subVectors(e[1],e[0]);s.y=d.length();q.setFromUnitVectors(up,d.normalize());M.compose(e[0].clone().add(e[1]).multiplyScalar(.5),q,s);m.setMatrixAt(i,M)});var G2=new T.Group();G2.position.y=rh;G2.add(m);g.add(G2);return G2}
  function hoop(S,x,z,nx,nz,o){o=o||{};var rh=o.h||RH,rr=o.r||RIM,bw=o.bw||1.8,bh=o.bh||1.05,pl=o.pole==null?1.2:o.pole,yaw=Math.atan2(nx,nz),g=M3.group(S,null,x,0,z),a=L(S,x,z,yaw),pc=o.poleC||ACIER,by=rh-.15+bh/2;g.rotation.y=yaw;
    var verre=!!o.verre,mt=boardTex(verre?'verre':'m'+(o.trait||'#e2361b'),o.trait||'#e2361b'),face=new T.MeshStandardMaterial({map:mt,roughness:verre?.15:.5,transparent:verre}),side=new T.MeshStandardMaterial({color:0xf4f4f4,roughness:.5});
    var board=new T.Mesh(new T.BoxGeometry(bw,bh,.05),[side,side,side,side,face,face]);board.position.set(0,by,-.38);board.castShadow=true;g.add(board);
    a('n',bw+.1,.12,.12,o.pad||pc,0,rh-.17,-.39);[-1,1].forEach(function(s){a('n',.1,bh*.42,.12,o.pad||pc,s*(bw/2+.01),rh-.15+bh*.18,-.39)});
    var rimM=new T.MeshStandardMaterial({color:0xf0561d,roughness:.35,metalness:.3,emissive:0x000000}),rim=new T.Mesh(new T.TorusGeometry(rr+.008,.02,12,40),rimM);rim.rotation.x=Math.PI/2;rim.position.set(0,rh,0);rim.castShadow=true;g.add(rim);
    var pt=new T.Mesh(new T.BoxGeometry(.18,.05,.36-rr+.02),rimM);pt.position.set(0,rh-.005,-(rr+.36)/2);g.add(pt);var pq=new T.Mesh(new T.BoxGeometry(.24,.2,.04),rimM);pq.position.set(0,rh-.03,-.345);g.add(pq);
    var net2=filet(S,g,rr,rh);
    if(pl>0){var zb=-.41,len=pl+zb;
      if(verre){/* grand panier de salle : socle, mât penché, deux bras */
        a('b',1.1,.42,1.7,o.pad,0,.21,-pl-.5);a('b',.42,1.75,.5,o.pad,0,1.15,-pl);a('b',.2,2.3,.2,ACIER,0,2.55,-pl);[rh+.12,rh+.62].forEach(function(y){a('b',.1,.1,len,ACIER,0,y,(zb-pl)/2)});a('b',.09,.09,Math.hypot(1.15,len*.75),ACIER,0,rh-.42,-pl+len*.375,{rx:-Math.atan2(1.15,len*.75)});
        a('n',.5,.34,.08,INK,0,rh-.15+bh+.22,-.4);var sc=new T.Mesh(new T.PlaneGeometry(.44,.28),new T.MeshBasicMaterial({toneMapped:false,map:cvTex(128,82,function(c,w,h){c.fillStyle='#141210';c.fillRect(0,0,w,h);c.fillStyle='#ff4a2e';c.font='700 66px "IBM Plex Mono", monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('24',w/2,h/2+4)})}));sc.position.set(0,rh-.15+bh+.22,-.35);g.add(sc)}
      else{a('c',.18,.12,.18,ACIER,0,.06,-pl);a('c',.085,rh+.55,.085,pc,0,(rh+.55)/2,-pl);a('s',.1,.1,.1,pc,0,rh+.56,-pl);[rh+.08,rh+.42].forEach(function(y){a('b',.08,.08,len,pc,0,y,(zb-pl)/2)});if(o.pad)a('b',.4,1.8,.4,o.pad,0,.98,-pl)}
      var px=x-nx*pl,pz=z-nz*pl,r=o.pad?.26:.12;solid(S,px-r,pz-r,px+r,pz+r,rh+.5,1);if(verre)solid(S,x-nx*(pl+.5)-(nx?.85:.55),z-nz*(pl+.5)-(nx?.55:.85),x-nx*(pl+.5)+(nx?.85:.55),z-nz*(pl+.5)+(nx?.55:.85),.42)}
    var H={x:x,z:z,nx:nx,nz:nz,rh:rh,rr:rr,bw:bw,bh:bh,net:net2,rim:rimM,g:g,kind:o.kind||'court',cool:0,sw:0,court:o.court||null,pts:o.pts||0};S.hoops.push(H);
    /* mini-panier : une lampe verte sur la planche dit qu'il est prêt */
    if(o.kind==='mini'){H.lamp=new T.Mesh(new T.SphereGeometry(.075,14,10),new T.MeshBasicMaterial({color:0x3fe09a,toneMapped:false}));H.lamp.position.set(0,rh-.15+bh+.09,-.38);g.add(H.lamp)}return H}

  /* ---------------- la ville ---------------- */
  var COURTS=[
    {id:'palais',n:'Le Palais',x:0,z:-63,L:28,W:15,tp:6.75,indoor:true,pad:[0,-54.4],st:{wood:1,out:'#1f3f86',key:'#2a55b4',line:'#fbf7ee',side:'LE PALAIS'}},
    {id:'street',n:'Playground',x:48,z:4,L:24,W:13,tp:6.25,pad:[48,11.6],st:{out:'#24457f',in:'#3f7fd6',key:'#f08a3a',line:'#fbf7ee'}},
    {id:'parc',n:'Terrain du parc',x:-48,z:4,L:24,W:13,tp:6.25,pad:[-48,11.6],st:{out:'#2c6b50',in:'#45a077',key:'#e2643c',line:'#fbf7ee'}}];
  var ARENA={x0:-26,x1:26,z0:-79,z1:-40,h:13,door:[-3.5,3.5]};
  var SHOP={x:9,z:-9};
  /* mini-paniers : place et direction du tir, chacun a son petit terrain dégagé */
  var MINI=[[24,-34,0,1],[-24,-34,0,1],[22,30,0,-1],[-22,30,0,-1],[38,30,0,-1],[-38,30,0,-1],[56,30,0,-1],[-56,30,0,-1],[12,55,0,-1],[-12,55,0,-1],[0,60,0,-1]];
  /* rues : x0, z0, x1, z1 (chaussée) ; t = trottoir de chaque côté */
  var RUES=[[-3,-32.5,3,-12,0],[12,-3,32,3,1],[-32,-3,-12,3,1],[-3,12,3,37,0],[-WB,37,WB,42,1]];
  var HS=[[16,-13,7,6,6,0xf6e7cb,0xb8513a,0x3f7f8c,[0,1]],[26,-14,8,7,9,0xf2c9a8,0x4c5a72,0xffffff,[0,1]],[-16,-13,7,6,6,0xd5e4ea,0x4c5a72,0x2f5f9a,[0,1]],[-26,-14,8,7,6,0xfaf3e6,0xb8513a,0x5a8a5a,[0,1]],
    [17,14.5,7,7,6,0xcfe0c6,0x9a4a36,0xffffff,[0,-1]],[27,14.5,7,6,9,0xf6e7cb,0x4c5a72,0xc4523a,[0,-1]],[-17,14.5,7,7,6,0xf4d3a0,0xb8513a,0x3f7f8c,[0,-1]],[-27,14.5,7,6,9,0xe9d8d2,0x4c5a72,0x7a4a5a,[0,-1]],
    [10.5,-36,8,7,9,0xf0b99a,0x4c5a72,0xffffff,[-1,0]],[-10.5,-36,8,7,9,0xf6e7cb,0xb8513a,0x3f7f8c,[1,0]],[10,-24,6,6,6,0xd5e4ea,0xb8513a,0x2f5f9a,[-1,0]],[-10,-24,6,6,6,0xfaf3e6,0x4c5a72,0xc4523a,[1,0]],
    [12,27.5,7,7,6,0xfaf3e6,0xb8513a,0x5a8a5a,[-1,0]],[-12,27.5,7,7,6,0xf2c9a8,0x4c5a72,0xffffff,[1,0]],[28,49,9,7,6,0xf4d3a0,0x4c5a72,0x2f5f9a,[0,-1]],[-28,49,9,7,6,0xcfe0c6,0xb8513a,0xffffff,[0,-1]],[44,49,8,7,9,0xe9d8d2,0xb8513a,0x3f7f8c,[0,-1]],[-44,49,8,7,9,0xd5e4ea,0x4c5a72,0xc4523a,[0,-1]],
    [40,-20,9,8,9,0xf6e7cb,0xb8513a,0x5a8a5a,[0,1]],[-40,-20,9,8,9,0xf0b99a,0x4c5a72,0xffffff,[0,1]],[56,-20,8,8,6,0xd5e4ea,0x4c5a72,0x2f5f9a,[0,1]],[-56,-20,8,8,6,0xf4d3a0,0xb8513a,0x3f7f8c,[0,1]]];
  function inArena(x,z,m){m=m||0;return x>ARENA.x0-m&&x<ARENA.x1+m&&z>ARENA.z0-m&&z<ARENA.z1+m}
  function anneau(S,r0,r1,col,x,y,z,o){var m=new T.Mesh(new T.RingGeometry(r0,r1,128),o||new T.MeshStandardMaterial({color:col,roughness:.9}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=!o;S.scene.add(m);return m}
  /* hauteurs des sols : herbe -4 cm, trottoir -2, rue -1, place et dalles 0, terrains +1. Jamais deux sols au même niveau : plus rien ne scintille. */
  function world(S){S.bt={};M3.world(S,{sky:0xcfe9f7,near:95,far:240,shadow:32,ground:false,groundLight:0xa8a088});S.sun.intensity=2.3;if(!LEGER){S.sun.shadow.mapSize.set(2048,2048);S.sun.shadow.normalBias=.03}
    PP.K3.sky(S,0x4a9fe6,0xcfe9f7);
    var gg=new T.PlaneGeometry(420,420,70,70),gp=gg.attributes.position,gc=[],i;for(i=0;i<gp.count;i++){var gx=gp.getX(i),gy=gp.getY(i),v=.95+.05*Math.sin(gx*.07+Math.sin(gy*.05)*2)*Math.cos(gy*.09);gc.push(v*.98,v,v*.94)}gg.setAttribute('color',new T.Float32BufferAttribute(gc,3));
    var gm=texM('grass',70,70);gm.vertexColors=true;var gr=new T.Mesh(gg,gm);gr.rotation.x=-Math.PI/2;gr.position.y=-.04;gr.receiveShadow=true;S.scene.add(gr);S.ground=gr;
    var V=L(S,0,0,0);
    RUES.forEach(function(r){var w=r[2]-r[0],d=r[3]-r[1],cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2,h=r[4],t=1.8;plane(S,h?w:w+2*t,h?d+2*t:d,texM('trot',(h?w:w+2*t)/.9,(h?d+2*t:d)/.9),cx,h?-.021:-.024,cz);plane(S,w,d,texM('asph',w/5,d/5),cx,h?-.01:-.013,cz)});
    /* bordures, lignes blanches et passages piétons */
    function bord(x0,z0,x1,z1){V('n',Math.max(.16,x1-x0),.05,Math.max(.16,z1-z0),0xe9e5dc,(x0+x1)/2,-.002,(z0+z1)/2)}
    [-1,1].forEach(function(s){bord(s*3.08,-32.5,s*3.08,-14.8);bord(s*3.08,14.8,s*3.08,37);[-3.08,3.08].forEach(function(z){bord(s>0?14.8:-32,z,s>0?32:-14.8,z)});bord(s>0?3:-WB,36.92,s>0?WB:-3,36.92)});bord(-WB,42.08,WB,42.08);
    for(i=0;i<5;i++)V('n',.16,.012,1.5,0xffffff,0,0,-30.5+i*3.1);for(i=0;i<5;i++)V('n',.16,.012,1.5,0xffffff,0,0,20+i*3.1);
    for(i=0;i<4;i++)[-1,1].forEach(function(s){V('n',1.5,.012,.16,0xffffff,s*(20.5+i*3.1),0,0)});for(i=0;i<50;i++){var dx=-WB+4+i*3.4;if(Math.abs(dx)>4&&dx<WB-2)V('n',1.5,.012,.16,0xffffff,dx,0,39.5)}
    for(i=0;i<5;i++){var q=-2.4+i*1.2;V('n',.6,.012,1.9,0xffffff,q,0,-16.4);V('n',.6,.012,1.9,0xffffff,q,0,16.4);V('n',.6,.012,1.9,0xffffff,q,0,35.4);[-1,1].forEach(function(s){V('n',1.9,.012,.6,0xffffff,s*16.4,0,q)})}
    /* place centrale : dalles, deux cercles, fontaine avec un ballon géant */
    var pl=new T.Mesh(new T.CircleGeometry(15,72),texM('pave',12.5,12.5));pl.rotation.x=-Math.PI/2;pl.receiveShadow=true;S.scene.add(pl);anneau(S,14.6,15.1,0xc9755a,0,.008,0);anneau(S,6.4,6.8,0xc9755a,0,.008,0);
    var pier=new T.MeshStandardMaterial({color:0xe9e2d4,roughness:.8}),eau=new T.MeshStandardMaterial({color:0x4fb4e0,roughness:.08,metalness:.1});
    var bas=new T.Mesh(new T.LatheGeometry([[2.25,.3],[2.25,.62],[2.35,.7],[2.65,.7],[2.75,.62],[2.75,.1],[2.9,0]].map(function(p){return new T.Vector2(p[0],p[1])}),56),pier);bas.castShadow=true;pier.side=T.DoubleSide;S.scene.add(bas);
    var ea=new T.Mesh(new T.CircleGeometry(2.28,48),eau);ea.rotation.x=-Math.PI/2;ea.position.y=.52;S.scene.add(ea);var ft=new T.Mesh(new T.LatheGeometry([[.55,.4],[.4,.7],[.3,1.3],[.42,1.55],[.95,1.75],[1,1.85],[.9,1.85],[.5,1.72],[0,1.7]].map(function(p){return new T.Vector2(p[0],p[1])}),40),pier);ft.castShadow=true;S.scene.add(ft);
    S.water=new T.Mesh(new T.CircleGeometry(.86,36),eau);S.water.rotation.x=-Math.PI/2;S.water.position.y=1.8;S.scene.add(S.water);
    var bg=new T.Mesh(new T.SphereGeometry(.72,48,32),ballMat('b-base'));bg.position.set(0,2.42,0);bg.rotation.set(.3,.6,.2);bg.castShadow=true;S.scene.add(bg);S.statue=bg;
    var jet=[];for(i=0;i<8;i++)for(var j=0;j<9;j++)jet.push([i*Math.PI/4,j/9]);S.jet=new T.InstancedMesh(new T.SphereGeometry(.045,8,6),new T.MeshStandardMaterial({color:0xd6f1ff,roughness:.1,transparent:true,opacity:.8}),jet.length);S.jet.frustumCulled=false;S.jetL=jet;S.scene.add(S.jet);jets(S,0);solid(S,-2.6,-2.6,2.6,2.6,.7);
    [[-8.4,8.4,Math.PI*.75],[-11.6,-5,Math.PI/2],[11.6,5,-Math.PI/2],[8.4,8.4,-Math.PI*.75]].forEach(function(b){bench(S,b[0],b[1],b[2])});[[-9.4,-9.4,Math.PI/4*0],[-12.4,4.9,Math.PI/2],[5,12.6,0],[-5,12.6,0]].forEach(function(b){bac(S,b[0],b[1],b[2])});
    for(i=0;i<8;i++){var a=i/8*Math.PI*2+.39;lamp(S,Math.cos(a)*13.6,Math.sin(a)*13.6,Math.PI-a)}
    [-19.5,-28.5].forEach(function(z){lamp(S,-4.4,z,0);lamp(S,4.4,z,Math.PI)});[22,33].forEach(function(z){lamp(S,-4.4,z,0);lamp(S,4.4,z,Math.PI)});[20,29].forEach(function(x){lamp(S,x,-4.4,-Math.PI/2);lamp(S,-x,-4.4,-Math.PI/2)});for(i=-3;i<=3;i++)if(i)lamp(S,i*18+4,43.4,Math.PI/2);
    HS.forEach(function(h){house.apply(null,[S].concat(h))});S.houses=HS;
    arena(S);COURTS.forEach(function(c){if(!c.indoor)outCourt(S,c)});shop(S);
    var MT=[['#3f7fd6','#f08a3a',RED],['#e2643c','#2a55b4',0x2a55b4],['#45a077','#f3c623',0x2c6b50],['#7a5bd0','#f08a3a',0x5a3fb0]].map(function(m){return {t:new T.MeshStandardMaterial({map:miniTex(m[0],m[1]),roughness:.85}),c:m[2],k:m[0]}});
    MINI.forEach(function(m,i){var t=MT[(i+(i>>1))%4],g=M3.group(S,null,m[0],.004,m[1]),p=new T.Mesh(new T.PlaneGeometry(7.4,8.6),t.t);g.rotation.y=Math.atan2(m[2],m[3]);p.rotation.x=-Math.PI/2;p.rotation.z=0;p.position.z=3;p.receiveShadow=true;g.add(p);
      var a=L(S,m[0],m[1],g.rotation.y);[-3.75,3.75].forEach(function(x){a('n',.12,.05,8.72,CREME,x,-.005,3)});[-1.35,7.35].forEach(function(z){a('n',7.62,.05,.12,CREME,0,-.005,z)});
      hoop(S,m[0],m[1],m[2],m[3],{h:2.75,r:.21,bw:1.3,bh:.86,pole:1,kind:'mini',pts:3,poleC:t.c,trait:'#'+('00000'+t.c.toString(16)).slice(-6)})});
    /* arbres, buissons et fleurs (graine fixe : tout le salon voit la même ville) */
    var sd=7;function rnd(){sd=(sd*16807)%2147483647;return sd/2147483647}var pris=[];
    for(i=0;i<420;i++){var bo=i<210,an=rnd()*Math.PI*2,x=bo?Math.sign(Math.cos(an))*Math.min(WB-3,Math.abs(Math.cos(an))*WB*1.5)-rnd()*Math.sign(Math.cos(an))*9:(rnd()*2-1)*(WB-6),z=bo?Math.sign(Math.sin(an))*Math.min(WB-3,Math.abs(Math.sin(an))*WB*1.5)-rnd()*Math.sign(Math.sin(an))*9:(rnd()*2-1)*(WB-6),s=1+rnd()*.7;if(blocked(S,x,z,2.4))continue;if(pris.some(function(p){return Math.hypot(p[0]-x,p[1]-z)<3.4}))continue;pris.push([x,z]);tree(S,x,z,s,i)}
    for(i=0;i<130;i++){x=(rnd()*2-1)*66;z=(rnd()*2-1)*66;if(blocked(S,x,z,1.2))continue;for(j=0;j<3;j++)V('f',.42+rnd()*.3,.34+rnd()*.2,.42+rnd()*.3,[0x5da34a,0x6fb657,0x4f9340][j],x+j*.55-.5,.22,z+rnd()*.5)}
    for(i=0;i<260;i++){x=(rnd()*2-1)*62;z=(rnd()*2-1)*62;if(blocked(S,x,z,.5))continue;var fc=[0xffffff,0xf3c623,0xf08aa8][i%3];for(j=0;j<3;j++)V('p',.07,.06,.07,fc,x+rnd()*.7,.1,z+rnd()*.7)}
    /* bord du monde : barrière blanche, collines et nuages derrière */
    for(i=-WB;i<=WB;i+=4)[-1,1].forEach(function(s){V('b',.16,1.1,.16,0xffffff,i,.5,s*(WB-1));if(Math.abs(i-39.5)>5)V('b',.16,1.1,.16,0xffffff,s*(WB-1),.5,i)});[.45,.85].forEach(function(y){[-1,1].forEach(function(s){V('n',2*WB,.12,.06,0xffffff,0,y,s*(WB-1));V('n',.06,.12,WB+34.5,0xffffff,s*(WB-1),y,(34.5-WB)/2);V('n',.06,.12,WB-44.5,0xffffff,s*(WB-1),y,(WB+44.5)/2)})});
    var co=[];for(i=0;i<18;i++){a=i/18*Math.PI*2+.1;if(Math.abs(Math.sin(a)*150-39)<26)continue;co.push({x:Math.cos(a)*(148+i%3*9),y:-9,z:Math.sin(a)*(148+i%4*7),sx:36+i%4*7,sy:22+i%5*4,sz:36+i%3*7,c:[0x86bf6c,0x78b361,0x93c97a][i%3]})}PP.K3.inst(S,new T.SphereGeometry(1,28,16),null,co,{noShadow:true});
    var nu=[];for(i=0;i<16;i++){a=i/16*Math.PI*2;for(j=0;j<4;j++)nu.push({x:Math.cos(a)*150+(j-1.5)*7*Math.sin(a),y:48+i%4*9+(j%2)*2.4,z:Math.sin(a)*150-(j-1.5)*7*Math.cos(a),sx:8-Math.abs(j-1.5)*2,sy:3.6-Math.abs(j-1.5)*.8,sz:8-Math.abs(j-1.5)*2})}PP.K3.inst(S,new T.IcosahedronGeometry(1,3),0xffffff,nu,{noShadow:true,mat:new T.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false})});
    batir(S);
    solid(S,-WB-3,-WB-3,WB+3,-WB+1,30);solid(S,-WB-3,WB-1,WB+3,WB+3,30);solid(S,-WB-3,-WB,-WB+1,WB,30);solid(S,WB-1,-WB,WB+3,WB,30)}
  /* jets d'eau de la fontaine */
  var JM=new T.Matrix4();
  function jets(S,t){for(var i=0;i<S.jetL.length;i++){var e=S.jetL[i],u=(e[1]+t*.7)%1,r=.9+u*1.05,s=1-u*.35;S.jet.setMatrixAt(i,JM.makeScale(s,s,s).setPosition(Math.cos(e[0])*r,1.85+u*.75-u*u*2.05,Math.sin(e[0])*r))}S.jet.instanceMatrix.needsUpdate=true}
  function blocked(S,x,z,m){if(Math.hypot(x,z)<16+m)return true;var i;for(i=0;i<RUES.length;i++){var r=RUES[i];if(x>r[0]-2-m&&x<r[2]+2+m&&z>r[1]-2-m&&z<r[3]+2+m)return true}
    if(inArena(x,z,m+2))return true;if(Math.abs(x)<16+m&&z>-41&&z<-31)return true;
    for(i=0;i<COURTS.length;i++){var c=COURTS[i];if(Math.abs(x-c.x)<c.L/2+4+m&&Math.abs(z-c.z)<c.W/2+4.5+m)return true}
    for(i=0;i<MINI.length;i++){var q=MINI[i],l=(x-q[0])*q[2]+(z-q[1])*q[3],t=(x-q[0])*q[3]-(z-q[1])*q[2];if(l>-1.6-m&&l<7.6+m&&Math.abs(t)<3.9+m)return true}
    for(i=0;i<S.box.length;i++){var b=S.box[i];if(x>b[0]-m&&x<b[2]+m&&z>b[1]-m&&z<b[3]+m)return true}return false}
  function outCourt(S,c){var hx=c.L/2+3.6,sm=new T.MeshStandardMaterial({color:0xb9b6ae,roughness:.95});plane(S,c.L+8,c.W+9.2,sm,c.x,-.004,c.z+.2);plane(S,c.L+2.8,c.W+2.8,new T.MeshStandardMaterial({map:courtTex(c,c.st),roughness:.8}),c.x,.012,c.z);
    var fz0=c.z-c.W/2-4,fz1=c.z+c.W/2+4.4,inner=c.x<0?1:3,pc=c.x<0?0x2c6b50:0x24457f;fence(S,c.x-hx,fz0,c.x+hx,fz1,[[inner,-2.5,2.5]]);
    c.hoops=[1,-1].map(function(s){return hoop(S,c.x-s*(c.L/2-1.575),c.z,s,0,{court:c,pole:2.4,pad:pc,poleC:ACIER})});
    [[-1,fz0+.4,-Math.PI/2],[1,fz0+.4,-Math.PI/2],[-1,fz1-.4,Math.PI/2],[1,fz1-.4,Math.PI/2]].forEach(function(p){lamp(S,c.x+p[0]*(c.L/2+2.6),p[1],p[2])});
    [-6,0,6].forEach(function(dx){bench(S,c.x+dx,fz0+1.1,0)});pad(S,c);rack(S,c.pad[0]+3.2,c.pad[1]+.6)}
  function pad(S,c){var r=anneau(S,.92,1.12,0,c.pad[0],.03,c.pad[1],new T.MeshBasicMaterial({color:0xf3c623,toneMapped:false}));
    var dsc=new T.Mesh(new T.CircleGeometry(.92,40),new T.MeshBasicMaterial({color:0xf3c623,transparent:true,opacity:.28,depthWrite:false}));dsc.rotation.x=-Math.PI/2;dsc.position.set(c.pad[0],.028,c.pad[1]);S.scene.add(dsc);
    var s=lbl(c.n+' · Jouer','#141210','#f3c623',460);s.position.set(c.pad[0],2.5,c.pad[1]);S.scene.add(s);c.padM=r;c.lb=s}
  function rack(S,x,z){var a=L(S,x,z,0);[.42,.95].forEach(function(y){a('n',1.4,.04,.04,ACIER,0,y,.1);a('n',1.4,.04,.04,ACIER,0,y,-.1)});[-.7,.7].forEach(function(s){a('b',.05,1.25,.05,ACIER,s,.62,.14);a('b',.05,1.25,.05,ACIER,s,.62,-.14);a('n',.05,.05,.33,ACIER,s,1.24,0)});
    [-.45,-.15,.15,.45].forEach(function(s,i){[.545,1.075].forEach(function(y,j){var b=new T.Mesh(new T.SphereGeometry(BR,28,20),ballMat('b-base'));b.position.set(x+s,y,z);b.rotation.set(i*1.3+j,i*.9,j*2);b.castShadow=true;S.scene.add(b)})});solid(S,x-.74,z-.2,x+.74,z+.2,1.2);S.racks.push([x,z])}
  function enseigne(txt,w,h,bg,col){return cvTex(w,h,function(g){g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=col;g.font='400 '+Math.round(h*.62)+'px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h*.54,w*.92)})}
  /* le Palais : grande salle fermée (vrai plafond), gradins où s'asseoir, écran géant, robots qui jouent en continu */
  function arena(S){var R=ARENA,c=COURTS[0],H=R.h,cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,W=R.x1-R.x0,D=R.z1-R.z0,V=L(S,0,0,0),i,k;S.ar={};
    plane(S,29,7.8,texM('pave',12,3.25),0,.002,-36.4);plane(S,7,1,texM('pave',3,.4),0,.0025,-40);
    plane(S,W-.6,D-.6,texM('parq',W/5,D/5,{roughness:.6}),cx,-.002,cz);plane(S,c.L+2.8,c.W+2.8,new T.MeshStandardMaterial({map:courtTex(c,c.st),roughness:.38}),c.x,.012,c.z);
    /* murs : façade claire à pilastres et grandes vitres dehors, bleu et crème dedans */
    function mur(x0,z0,x1,z1,ox,oz){var w=Math.max(.6,x1-x0),d=Math.max(.6,z1-z0),x=(x0+x1)/2,z=(z0+z1)/2,len=Math.max(w,d);solid(S,x-w/2,z-d/2,x+w/2,z+d/2,H);
      V('b',w,H,d,0xefe4d2,x,H/2,z);V('n',w+(ox?.16:0),1.1,d+(oz?.16:0),0x4b566d,x,.55,z);V('n',w+(ox?.12:0),.5,d+(oz?.12:0),0xd2492f,x,3.6,z);
      var n=Math.max(1,Math.round(len/5.6)),p=len/n;for(var i=0;i<n;i++){var u=-len/2+p*(i+.5),px=x+(ox?ox*.3:u),pz=z+(oz?oz*.3:u);V('n',ox?.14:p*.62,5,oz?.14:p*.62,0xffffff,px,7.4,pz);V('v',ox?.2:p*.62-.24,4.76,oz?.2:p*.62-.24,0x5b93c2,px,7.4,pz);V('n',ox?.24:.08,4.76,oz?.24:.08,0xffffff,px,7.4,pz);V('n',ox?.24:p*.62-.2,.08,oz?.24:p*.62-.2,0xffffff,px,8,pz)}
      for(i=0;i<=n;i++){u=-len/2+p*i;V('b',ox?.3:.5,H,oz?.3:.5,0xf8f0e2,x+(ox?ox*.36:u*.995),H/2,z+(oz?oz*.36:u*.995))}
      /* côté salle */
      var ix=x-ox*.35,iz=z-oz*.35;V('n',ox?.1:w,3.4,oz?.1:d,0x274a94,ix,1.7,iz);V('n',ox?.13:w,.16,oz?.13:d,0xf3c623,ix,3.45,iz);V('n',ox?.1:w,H-3.4,oz?.1:d,0xe8dfce,ix,3.4+(H-3.4)/2,iz)}
    mur(R.x0,R.z0,R.x1,R.z0,0,-1);mur(R.x0,R.z0,R.x0,R.z1,-1,0);mur(R.x1,R.z0,R.x1,R.z1,1,0);mur(R.x0,R.z1,R.door[0],R.z1,0,1);mur(R.door[1],R.z1,R.x1,R.z1,0,1);
    /* entrée : linteau, enseigne, auvent rouge, encadrement */
    V('b',7,H-4.2,.58,0xefe4d2,0,4.2+(H-4.2)/2,R.z1);V('n',7,H-4.2,.1,0xe8dfce,0,4.2+(H-4.2)/2,R.z1-.36);solid(S,R.door[0],R.z1-.3,R.door[1],R.z1+.3,H,1,4.2);
    var sm=new T.Mesh(new T.PlaneGeometry(17,2.6),new T.MeshBasicMaterial({map:enseigne('LE PALAIS DU BASKET',1360,208,'#1f3f86','#ffd23a'),toneMapped:false}));sm.position.set(0,7.6,R.z1+.98);S.scene.add(sm);V('b',17.4,3,.34,0xf8f0e2,0,7.6,R.z1+.8);
    V('b',9.4,.3,3,0xd2492f,0,4.4,R.z1+1.5);V('n',9.5,.1,3.1,0xffffff,0,4.24,R.z1+1.5);[-4.2,4.2].forEach(function(x){V('c',.13,4.2,.13,0xf8f0e2,x,2.1,R.z1+2.7);solid(S,x-.16,R.z1+2.54,x+.16,R.z1+2.86,4.2,1);bac(S,x*1.62,R.z1+1.6,0)});[-3.62,3.62].forEach(function(x){V('n',.24,4.2,.74,0xffffff,x,2.1,R.z1)});
    /* toit, corniche, plafond, poutres et rampes de lumière */
    V('b',W+1.4,.6,D+1.4,0x4b566d,cx,H+.3,cz);V('n',W+1,.5,D+1,0xf8f0e2,cx,H+.8,cz);V('l',W-.6,.06,D-.6,0x35425f,cx,H-.03,cz);;
    for(i=-2;i<=2;i++){var bz=c.z+i*6;V('n',W-.8,.12,.3,0xdfe4ee,cx,H-.5,bz);V('n',W-.8,.12,.3,0xdfe4ee,cx,H-1.5,bz);for(k=-12;k<=12;k++)V('n',.08,1.35,.08,0xdfe4ee,k*2,H-1,bz,{rz:k%2?.75:-.75});[-15,-7.5,7.5,15].forEach(function(x){V('n',3.3,.14,1.1,0xf4f6fa,x,H-1.68,bz);V('l',3,.05,.86,0xfff7e2,x,H-1.77,bz)})}
    [[-8,c.z],[8,c.z]].forEach(function(p){var pl=new T.PointLight(0xfff2dc,150,42,1.6);pl.position.set(p[0],H-2.4,p[1]);S.scene.add(pl)});
    [['PIXEL PAUSE','#d2492f'],['BASKET CLUB','#1f3f86'],['3 POINTS','#1f3f86'],['DÉFENSE !','#d2492f']].forEach(function(b,i){var m=new T.Mesh(new T.PlaneGeometry(8,2),new T.MeshBasicMaterial({map:enseigne(b[0],768,192,b[1],'#fbf7ee'),toneMapped:false})),s=i<2?-1:1;m.position.set(s*(R.x1-.44),7.4,c.z+(i%2?5.5:-5.5));m.rotation.y=-s*Math.PI/2;S.scene.add(m)});
    c.hoops=[1,-1].map(function(s){return hoop(S,c.x-s*(c.L/2-1.575),c.z,s,0,{court:c,pole:2.6,pad:0x1f3f86,verre:true})});
    /* écran géant au-dessus du terrain */
    S.jb=document.createElement('canvas');S.jb.width=1024;S.jb.height=512;S.jbT=new T.CanvasTexture(S.jb);S.jbT.colorSpace=T.SRGBColorSpace;S.jbT.anisotropy=8;var jg=M3.group(S,null,c.x,8.7,c.z);
    V('n',4.3,2.4,4.3,0x232a3a,c.x,8.7,c.z);V('n',4.5,.14,4.5,0xf3c623,c.x,9.95,c.z);V('n',4.5,.14,4.5,0xf3c623,c.x,7.45,c.z);for(k=0;k<4;k++){var sc=new T.Mesh(new T.PlaneGeometry(4.1,2.05),new T.MeshBasicMaterial({map:S.jbT,toneMapped:false}));sc.position.set(Math.sin(k*Math.PI/2)*2.17,0,Math.cos(k*Math.PI/2)*2.17);sc.rotation.y=k*Math.PI/2;jg.add(sc);V('n',.05,2.4,.05,ACIER,c.x+(k%2?1.6:-1.6),11.1,c.z+(k>1?1.6:-1.6))}solid(S,c.x-2.15,c.z-2.15,c.x+2.15,c.z+2.15,9.95,1,7.4);
    /* gradins : nord (deux blocs, allée au milieu pour entrer) et sud ; public tiré avec une graine fixe, quelques places libres */
    S.seats=[];var crowd=[],RW=5,DP=.9,ST=.45,sd=31;function rnd(){sd=(sd*16807)%2147483647;return sd/2147483647}
    function stand(x0,x1,zF,dir){var mx=(x0+x1)/2,bleu=dir<0;for(var r=0;r<RW;r++){var z0=zF+dir*r*DP,z1=z0+dir*DP,h=(r+1)*ST,zc=(z0+z1)/2;
        V('n',x1-x0,h,DP,0xd9d5cc,mx,h/2,zc);V('n',x1-x0,.05,.07,0xf3c623,mx,h+.005,z0+dir*.035);solid(S,x0,Math.min(z0,z1),x1,Math.max(z0,z1),h);[x0,x1].forEach(function(x){V('n',.07,h+.5,DP,0xeceff5,x,(h+.5)/2,zc)});
        for(var x=x0+.5;x<x1-.3;x+=.75){var sc=bleu?0x2f63cf:0xd2492f;V('n',.54,.08,.44,sc,x,h+.2,zc+dir*.08);V('n',.54,.46,.07,sc,x,h+.42,zc+dir*.32,{rx:dir*.12});V('n',.08,.2,.3,ACIER,x,h+.1,zc+dir*.1);
          var s={x:x,y:h+.24,z:zc+dir*.05,yaw:dir>0?0:Math.PI,taken:false,out:[x,zF-dir*.75]};if(rnd()<.62&&!(r<2&&Math.abs(x)<8)){s.taken=true;crowd.push(s)}S.seats.push(s)}}
      var zb=zF+dir*(RW*DP+.06);V('n',x1-x0,3.4,.12,0x274a94,mx,1.7,zb);V('n',x1-x0,.1,.16,0xf3c623,mx,3.42,zb);solid(S,x0,Math.min(zb-.06,zb+.06),x1,Math.max(zb-.06,zb+.06),3.4)}
    stand(-21,-3,c.z+c.W/2+1.8,1);stand(3,21,c.z+c.W/2+1.8,1);stand(-21,21,c.z-c.W/2-1.8,-1);
    /* public : buste arrondi, tête, cheveux, jambes */
    var n=crowd.length;function im(geo,r){var m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:r}),n);m.frustumCulled=false;S.scene.add(m);return m}
    var bi=im(new T.CapsuleGeometry(.155,.24,4,10),.8),hi=im(new T.SphereGeometry(.125,14,10),.7),ci=im(new T.SphereGeometry(.137,12,8,0,Math.PI*2,0,Math.PI*.52),.9),col=new T.Color();
    var shirts=[0xe2361b,0x2f6bff,0xf3c623,0x3fb07a,0xf1ece2,0xa86fd8,0x2b3040,0xff8a3d],skins=[0xf1c7a0,0x9a6438,0x5a3a22,0xd9a47a],hair=[0x2a1a12,0x17120e,0x8a5a2a,0x4a2c18,0xc9a05a];
    crowd.forEach(function(s,i){bi.setColorAt(i,col.setHex(shirts[(i*5+(i>>3))%8]));hi.setColorAt(i,col.setHex(skins[(i*7+(i>>2))%4]));ci.setColorAt(i,col.setHex(hair[(i*3+(i>>1))%5]));var d=s.yaw?1:-1;V('n',.11,.1,.34,0x36405a,s.x-.08,s.y+.06,s.z+d*.2);V('n',.11,.1,.34,0x36405a,s.x+.08,s.y+.06,s.z+d*.2)});
    S.crowd={b:bi,h:hi,c:ci,list:crowd,ph:crowd.map(function(){return Math.random()*6})};crowdPut(S,0);
    /* bancs des équipes, hall : vitrine à trophées et plantes */
    [-1,1].forEach(function(s){V('b',.55,.12,6,s<0?0x2f63cf:0xd2492f,s*20,.46,c.z);[-2.5,0,2.5].forEach(function(z){V('n',.4,.4,.12,ACIER,s*20,.2,c.z+z)});solid(S,s*20-.3,c.z-3,s*20+.3,c.z+3,.5);
      V('b',4,.9,.7,0x8a5f3e,s*14,.45,R.z1-.9);V('n',4,.08,.74,0xf3c623,s*14,.94,R.z1-.9);[-1.3,0,1.3].forEach(function(u,i){var x=s*14+u;V('n',.3,.12,.3,INK,x,1.04,R.z1-.9);V('c',.04,.24,.04,0xf3c623,x,1.2,R.z1-.9);V('s',.17,.2,.17,0xf3c623,x,1.44,R.z1-.9)});solid(S,s*14-2,R.z1-1.25,s*14+2,R.z1-.5,1.6);bac(S,s*8,R.z1-1,0)});
    pad(S,c);rack(S,5.5,-46)}
  /* boutique : un vrai kiosque ouvert, le vendeur est derrière son comptoir */
  var VEND={skin:'#c98e62',headShape:'rond',nose:'petit',marks:'aucune',eyeShape:'rond',eyes:'#3a2616',brows:'normaux',expr:'calme',hair:'court',hairCol:'#17120e',beard:'aucune',mouth:'sourire',top:'sweat',topCol:'#f3c623',topCol2:'#141210',motif:'logo',veste:'aucune',vesteCol:'#2f4f86',botType:'jean',botCol:'#2a3a5a',shoe:'baskets',shoeCol:'#f1ece2',shoeCol2:'#f4f1ea',acc:'aucun',accCol:'#17120e',lunettes:'aucune',glassCol:'#17120e',cou:'aucun',back:'aucun',aura:'aucune',ami:'aucun',danse:'coucou'};
  function shop(S){var x=SHOP.x,z=SHOP.z,a=L(S,x,z,0);plane(S,6.4,5.4,texM('pave',2.7,2.25),x,.004,z);
    a('n',5,.14,3.2,0xc9755a,0,.07,-.3);a('b',4.8,2.9,.14,0x274a94,0,1.5,-1.8);[-1,1].forEach(function(s){a('b',.14,2.9,2.1,0x274a94,s*2.33,1.5,-.8);a('b',.14,2.9,.14,0xffffff,s*2.33,1.5,1.2)});
    a('b',4.6,.95,.6,0xb57a48,0,.5,1);a('b',4.84,.09,.76,CREME,0,1.02,1);a('n',4.3,.5,.04,0xf3c623,0,.52,1.31);[1.35,2.05].forEach(function(y){a('n',4.2,.06,.4,0xb57a48,0,y,-1.52)});a('b',5.2,.16,3.5,0xffffff,0,3.02,-.3);
    for(var i=0;i<10;i++){a('b',.52,.05,1.25,i%2?0xffffff:0xd2492f,-2.34+i*.52,2.76,1.86,{rx:.38});a('n',.52,.2,.04,i%2?0xffffff:0xd2492f,-2.34+i*.52,2.43,2.44)}
    var sm=new T.Mesh(new T.PlaneGeometry(4.6,.86),new T.MeshBasicMaterial({map:enseigne('BOUTIQUE DU BALLON',1024,192,'#1f3f86','#ffd23a'),toneMapped:false}));sm.position.set(x,3.6,z+1.32);S.scene.add(sm);a('b',4.8,1,.12,0xffffff,0,3.6,1.24);
    function b(id,px,py,pz,r){var m=new T.Mesh(new T.SphereGeometry(r,30,22),ballMat(id));m.position.set(x+px,py,z+pz);m.rotation.set(px,px*2,.4);m.castShadow=true;S.scene.add(m)}
    ['b-street','b-ciel','b-zebre','b-or','b-past','b-galaxie'].forEach(function(id,i){b(id,-1.8+i*.72,i%2?1.53:2.23,-1.5,.15)});[['b-base',-1.9],['b-tri',-1.45],['b-pixel',1.45],['b-lave',1.9]].forEach(function(q){a('c',.09,.06,.09,ACIER,q[1],1.09,1);b(q[0],q[1],1.25,1,.15)});
    S.vendor=M3.perso(S,{x:x,z:z+.1,av:VEND});S.vendor.g.position.y=.14;S.vendor.yaw=Math.PI;S.vendor.g.rotation.y=Math.PI;
    var lb=lbl('Boutique · E','#141210','#f3c623',320);lb.position.set(x,4.55,z+1.2);S.scene.add(lb);solid(S,x-2.45,z-1.9,x+2.45,z+1.38,3.1)}

  /* ---------------- le ballon : vraie physique ---------------- */
  var TRG=new T.SphereGeometry(BR*.8,12,8);
  function mkBall(S,skin){var m=new T.Mesh(new T.SphereGeometry(BR,36,26),ballMat(skin||'b-base'));m.castShadow=true;S.scene.add(m);
    var sh=new T.Mesh(new T.CircleGeometry(BR*1.7,24),new T.MeshBasicMaterial({map:tex('ombre'),transparent:true,opacity:.3,depthWrite:false}));sh.rotation.x=-Math.PI/2;S.scene.add(sh);
    return {m:m,sd:sh,p:new T.Vector3(),v:new T.Vector3(),h:null,prevY:0,sh0:null,trail:[],skin:skin||'b-base',ng:0}}
  function setSkin(S,b,id){b.skin=id;b.m.material=ballMat(id)}
  function ballBox(b,q){var x0=q[0],z0=q[1],x1=q[2],z1=q[3],h=q[4],p=b.p;if(p.y-BR>h||p.y+BR<q[6]||p.x<x0-BR||p.x>x1+BR||p.z<z0-BR||p.z>z1+BR)return false;
    var cx=K.clamp(p.x,x0,x1),cz=K.clamp(p.z,z0,z1),cy=K.clamp(p.y,q[6]||-9,h),dx=p.x-cx,dy=p.y-cy,dz=p.z-cz,d=Math.hypot(dx,dy,dz),nx,ny,nz;
    if(d>=BR)return false;if(d>1e-4){nx=dx/d;ny=dy/d;nz=dz/d;p.set(cx+nx*BR,cy+ny*BR,cz+nz*BR)}
    else{var pen=[[p.x-x0,-1,0,0],[x1-p.x,1,0,0],[p.z-z0,0,0,-1],[z1-p.z,0,0,1],[h-p.y,0,1,0]].sort(function(a,c){return a[0]-c[0]})[0];nx=pen[1];ny=pen[2];nz=pen[3];
      if(nx)p.x=(nx<0?x0:x1)+nx*BR;else if(nz)p.z=(nz<0?z0:z1)+nz*BR;else p.y=h+BR}
    var vn=b.v.x*nx+b.v.y*ny+b.v.z*nz;if(vn<0){b.v.x-=1.65*vn*nx;b.v.y-=1.65*vn*ny;b.v.z-=1.65*vn*nz;if(-vn>2)b.thud=Math.min(1,-vn/8)}return true}
  function hoopCol(S,b,H,cb){var p=b.p,dx=p.x-H.x,dz=p.z-H.z,dr=Math.hypot(dx,dz);if(dr>2.2||p.y>H.rh+H.bh+.5||p.y<H.rh-1.4)return;
    var ringD=Math.hypot(dr-H.rr,p.y-H.rh);if(ringD<BR+.018){var nx=dr-H.rr,ny=p.y-H.rh,l=Math.hypot(nx,ny)||1,rx=dx/(dr||1),rz=dz/(dr||1),N=new T.Vector3(rx*nx/l,ny/l,rz*nx/l),vn=b.v.dot(N);
      if(vn<0){b.v.addScaledVector(N,-1.55*vn);b.v.multiplyScalar(.82);b.thud=Math.min(1,-vn/6);b.rimHit=1}p.addScaledVector(N,BR+.018-ringD)}
    var s=dx*H.nx+dz*H.nz,lt=-dx*H.nz+dz*H.nx,y=p.y-H.rh;
    if(Math.abs(lt)<H.bw/2+BR*.5&&y>-.15-BR&&y<H.bh-.15+BR){var f=-.38+.025;if(s<f+BR&&s>f-.12){var vn2=b.v.x*H.nx+b.v.z*H.nz;if(vn2<0){b.v.x-=1.6*vn2*H.nx;b.v.z-=1.6*vn2*H.nz;b.thud=Math.min(1,-vn2/6);b.board=1}var push=f+BR-s;p.x+=H.nx*push;p.z+=H.nz*push}
      else if(s<f-.05&&s>f-.05-BR){var vn3=b.v.x*H.nx+b.v.z*H.nz;if(vn3>0){b.v.x-=1.5*vn3*H.nx;b.v.z-=1.5*vn3*H.nz}p.x-=H.nx*(s-(f-.05-BR));p.z-=H.nz*(s-(f-.05-BR))}}
    /* le filet freine un peu la balle quand elle passe dedans */
    if(dr<H.rr&&y<0&&y>-.45){b.v.x*=.985;b.v.z*=.985}
    if(b.prevY>H.rh&&p.y<=H.rh&&dr<H.rr-.035&&b.v.y<0&&cb)cb(H)}
  function ballStep(S,b,dt,cb){if(b.h)return;var sp=b.v.length(),n=Math.max(2,Math.min(12,Math.ceil(sp*dt/.06))),h=dt/n;b.thud=0;
    for(var s=0;s<n;s++){b.prevY=b.p.y;b.v.y-=G*h;b.p.addScaledVector(b.v,h);var p=b.p;
      for(var i=0;i<S.hoops.length;i++)hoopCol(S,b,S.hoops[i],cb);
      for(i=0;i<S.box.length;i++)ballBox(b,S.box[i]);
      if(inArena(p.x,p.z)){if(b.prevY>ARENA.h){if(p.y<ARENA.h+1.05+BR){p.y=ARENA.h+1.05+BR;b.v.y=Math.abs(b.v.y)*.5}}else if(p.y>ARENA.h-.2-BR){p.y=ARENA.h-.2-BR;if(b.v.y>0)b.v.y*=-.5}}
      if(p.y<BR){p.y=BR;if(b.v.y<-.9){if(b.v.y<-2)b.thud=Math.max(b.thud,Math.min(1,-b.v.y/7));b.v.y=-b.v.y*.74;b.v.x*=.9;b.v.z*=.9}else{b.v.y=0;var fr=Math.max(0,1-1.4*h);b.v.x*=fr;b.v.z*=fr}b.ground=1}}
    /* ballon coincé en hauteur (toit, cercle, banc) : on le fait retomber vers le joueur */
    if(b.p.y>.45&&Math.abs(b.v.y)<.9&&Math.hypot(b.v.x,b.v.z)<.6){b.stk=(b.stk||0)+dt;if(b.stk>.9){b.stk=.3;var tx=S.me.x-b.p.x,tz=S.me.z-b.p.z,tl=Math.hypot(tx,tz)||1;b.v.set(tx/tl*2.6+K.rnd(-.8,.8),1.8,tz/tl*2.6+K.rnd(-.8,.8))}}else b.stk=0;
    if(b.thud>.12)K.sfx(b.rimHit?'hit':'tick');b.rimHit=0;
    var hs=Math.hypot(b.v.x,b.v.z);if(hs>.05){b.m.rotateOnWorldAxis(new T.Vector3(b.v.z,0,-b.v.x).normalize(),hs*dt/BR)}}
  function ballDraw(S,b,dt){b.m.position.copy(b.p);b.sd.position.set(b.p.x,.034,b.p.z);var hgt=Math.max(0,b.p.y-BR);b.sd.scale.setScalar(1+hgt*.25);b.sd.material.opacity=Math.max(.12,.6-hgt*.1);
    var sk=BBY[b.skin];if(sk&&sk.trail&&!b.h&&b.v.length()>4){b.tT=(b.tT||0)-dt;if(b.tT<=0){b.tT=.025;var q=new T.Mesh(TRG,new T.MeshBasicMaterial({color:sk.trail,transparent:true,opacity:.55,depthWrite:false}));q.position.copy(b.p);S.scene.add(q);b.trail.push({m:q,t:.35})}}
    b.trail=b.trail.filter(function(t){t.t-=dt;t.m.material.opacity=Math.max(0,t.t/.35*.55);t.m.scale.setScalar(Math.max(.1,t.t/.35));if(t.t<=0){S.scene.remove(t.m);t.m.material.dispose();return false}return true})}
  function delBall(S,b){if(!b)return;S.scene.remove(b.m);S.scene.remove(b.sd);b.trail.forEach(function(t){S.scene.remove(t.m)});b.trail=[]}

  /* ---------------- les joueurs (toi, robots, potes du salon) ---------------- */
  function mkActor(S,o){var p=M3.perso(S,{x:o.x||0,z:o.z||0,random:o.random,av:o.av});var a={id:o.id,name:o.name||'',kind:o.kind,p:p,x:o.x||0,z:o.z||0,y:0,vy:0,vx:0,vz:0,yaw:o.yaw||0,dr:Math.random()*6,team:-1,pts:0,cool:0,hold:0,pw:0,charging:false,sit:null,tx:o.x||0,tz:o.z||0,skin:o.skin||'b-base',sk:o.sk||1};
    var ring=new T.Mesh(new T.RingGeometry(.42,.56,28),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;ring.visible=false;p.g.add(ring);a.ring=ring;
    if(o.label){a.lb=lbl(o.name,'#141210','#f1ece2',300);a.lb.position.y=2.05;a.lb.scale.multiplyScalar(.42);p.g.add(a.lb)}return a}
  function delActor(S,a){if(!a)return;S.scene.remove(a.p.g);if(a.ball)delBall(S,a.ball)}
  function setTeam(a,t){a.team=t;a.ring.visible=t>=0;if(t>=0)a.ring.material.color.setHex(TEAMC[t])}
  function fwdOf(yaw){return [-Math.sin(yaw),-Math.cos(yaw)]}
  function face(a,dx,dz){if(Math.abs(dx)+Math.abs(dz)<1e-4)return;var t=Math.atan2(-dx,-dz),d=t-a.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));a.yaw+=d*.35}
  function jumpV(a){return 5.3+(a.kind==='me'?lvl('jump')*.5:0)}
  function doJump(S,a){if(a.y>.01||a.sit)return;a.vy=jumpV(a);a.p.st.jump=1;if(a.kind==='me')S.jumpT=0}
  /* position du ballon dans la main : dribble à droite, au-dessus de la tête quand on arme le tir */
  function handBall(S,a,b,dt){var f=fwdOf(a.yaw),r=[-f[1],f[0]],spd=Math.hypot(a.vx,a.vz);
    if(a.charging){b.p.set(a.x+f[0]*.18,a.y+2.05,a.z+f[1]*.18);return}
    if(a.sit){b.p.set(a.x+f[0]*.3,a.y+.75,a.z+f[1]*.3);return}
    if(a.y>.05){b.p.set(a.x+f[0]*.3,a.y+1.25,a.z+f[1]*.3);return}
    a.dr+=dt*(6.5+spd*1.1);var bn=Math.abs(Math.sin(a.dr)),lead=Math.min(.4,spd*.06),hy=.92;
    b.p.set(a.x+f[0]*(.32+lead)+r[0]*.28,BR+(hy-BR)*bn,a.z+f[1]*(.32+lead)+r[1]*.28);
    if(bn<.1&&!a.thud){a.thud=1;if(a.kind==='me'||Math.hypot(a.x-S.me.x,a.z-S.me.z)<9)K.sfx('tick')}if(bn>.3)a.thud=0;
    b.m.rotation.x-=dt*(3+spd*2)}
  function pose(S,a,dt,hb){var p=a.p,spd=Math.hypot(a.vx,a.vz);p.g.position.set(a.x,a.y,a.z);p.yaw=a.yaw;
    M3.anim(p,dt,{walk:spd>.4&&a.y<.05&&!a.sit,speed:1.25,jumpSpeed:1.45});var P=p.P;if(!P)return;
    if(a.sit){P.legs[0].rotation.x=P.legs[1].rotation.x=1.45;P.knees[0].rotation.x=P.knees[1].rotation.x=-1.45;P.root.position.y=0;
      var ch=S.cheerT>0?Math.abs(Math.sin(performance.now()/90))*1.4:0;M3.arms(p,.35+ch*1.6,-.1,.35+ch*1.6,.1);return}
    if(a.charging){P.arms[0].rotation.x=P.arms[1].rotation.x=2.75;P.arms[0].rotation.z=-.12;P.arms[1].rotation.z=.12;P.elbows[0].rotation.x=P.elbows[1].rotation.x=.9-a.pw*.4;P.torso.rotation.x=-.05;return}
    if(a.block>0){P.arms[0].rotation.x=P.arms[1].rotation.x=3;P.arms[0].rotation.z=-.3;P.arms[1].rotation.z=.3;P.elbows[0].rotation.x=P.elbows[1].rotation.x=0;return}
    if(hb&&a.y<.05){var bn=Math.abs(Math.sin(a.dr));P.arms[1].rotation.x=.55+bn*.35;P.elbows[1].rotation.x=.3+(1-bn)*.6;P.arms[1].rotation.z=.25;P.arms[0].rotation.x=.4;P.elbows[0].rotation.x=.6;P.arms[0].rotation.z=-.45;P.torso.rotation.x=.14+Math.min(.12,spd*.02);return}
    if(a.def&&spd<4){P.arms[0].rotation.z=-.9;P.arms[1].rotation.z=.9;P.arms[0].rotation.x=P.arms[1].rotation.x=.3;P.torso.rotation.x=.18;P.root.position.y=-.06}else P.torso.rotation.x=0}
  function physA(S,a,dt){a.vy-=18*dt;a.y+=a.vy*dt;if(a.y<=0){a.y=0;a.vy=0}}
  function pushOut(S,x,z,rad){for(var i=0;i<S.box.length;i++){var b=S.box[i];if(b[6]>2)continue;if(x<b[0]-rad||x>b[2]+rad||z<b[1]-rad||z>b[3]+rad)continue;var cx=K.clamp(x,b[0],b[2]),cz=K.clamp(z,b[1],b[3]),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d>=rad)continue;
    if(d>1e-4){x=cx+dx/d*rad;z=cz+dz/d*rad}else{var m=Math.min(x-b[0],b[2]-x,z-b[1],b[3]-z);if(m===x-b[0])x=b[0]-rad;else if(m===b[2]-x)x=b[2]+rad;else if(m===z-b[1])z=b[1]-rad;else z=b[3]+rad}}return [K.clamp(x,-WB+1.6,WB-1.6),K.clamp(z,-WB+1.6,WB-1.6)]}
  function moveTo(S,a,tx,tz,sp,dt){var dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz),want=d<.25?0:Math.min(sp,d*3),ix=d>1e-3?dx/d*want:0,iz=d>1e-3?dz/d*want:0,k=Math.min(1,dt*8);a.vx+=(ix-a.vx)*k;a.vz+=(iz-a.vz)*k;
    var q=pushOut(S,a.x+a.vx*dt,a.z+a.vz*dt,.38);a.x=q[0];a.z=q[1];if(d>.3)face(a,a.vx,a.vz)}

  /* ---------------- tir : trajectoire par le sommet de la courbe ---------------- */
  function shotVel(fx,fy,fz,H,f,side){var dx=H.x-fx,dz=H.z-fz,dh=Math.max(.2,Math.hypot(dx,dz)),apex=Math.max(fy+.4,H.rh+.55+dh*.17),vy=Math.sqrt(2*G*(apex-fy)),tt=vy/G+Math.sqrt(2*(apex-H.rh)/G),vh=dh/tt,hx=dx/dh,hz=dz/dh,c=Math.cos(side||0),s=Math.sin(side||0);
    return {v:new T.Vector3((hx*c-hz*s)*vh*f,vy*f,(hx*s+hz*c)*vh*f),t:tt}}
  function sweetOf(d){return K.clamp(.3+d*.05,.3,.92)}
  function tolOf(d,isMe){var pr=isMe?lvl('prec'):1,pw=isMe?lvl('pow'):1;return (.05+.022*pr)*(1-Math.min(.55,Math.max(0,d-5)*.07*(1-.28*pw)))}
  function errOf(pw,d,isMe){var sw=sweetOf(d),tol=tolOf(d,isMe),e=pw-sw;if(Math.abs(e)<=tol)return 0;return (e-Math.sign(e)*tol)*(.85-(isMe?lvl('prec')*.08:0))}
  function contest(S,M,a){if(!M)return 0;var best=9;M.act.forEach(function(o){if(o.team===a.team||o.team<0)return;var d=Math.hypot(o.x-a.x,o.z-a.z);if(d<best)best=d});return best<1.4?(1.4-best)*.03:0}

  /* ---------------- interface ---------------- */
  var CSS='.bk-ui{position:absolute;inset:0;pointer-events:none;font-family:"IBM Plex Mono",monospace;z-index:5}.bk-ui *{box-sizing:border-box}'+
    '.bk-tip{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);background:#f1ece2;color:#141210;font-size:14px;font-weight:600;padding:7px 14px;border-radius:999px;box-shadow:0 2px 10px rgba(20,18,16,.25);white-space:nowrap}.bk-tip:empty{display:none}'+
    '.bk-tip kbd{display:inline-block;background:#141210;color:#f1ece2;padding:0 7px;margin:0 2px;font:inherit;border-radius:5px}'+
    '.bk-gauge{position:absolute;left:calc(50% + 90px);top:32%;width:14px;height:34%;border:2px solid #fff;border-radius:9px;background:rgba(20,18,16,.55)}.bk-gauge[hidden]{display:none}'+
    '.bk-gauge i{position:absolute;left:0;right:0;background:#3fe09a}.bk-gauge b{position:absolute;left:-6px;right:-6px;height:3px;background:#e2361b;border:1px solid #141210}'+
    '.bk-board{position:absolute;top:8px;left:50%;transform:translateX(-50%);display:flex;align-items:stretch;border-radius:10px;overflow:hidden;box-shadow:0 2px 12px rgba(20,18,16,.3);background:#f1ece2;font-family:Anton,Impact,sans-serif;font-size:22px;line-height:1}.bk-board[hidden]{display:none}'+
    '.bk-board span{padding:6px 12px}.bk-board .t0{background:#2f6bff;color:#fff}.bk-board .t1{background:#e2361b;color:#fff}.bk-board .cl{font-family:"IBM Plex Mono",monospace;font-weight:700;font-size:18px;padding:8px 12px}.bk-board small{font-size:11px;display:block;font-family:"IBM Plex Mono",monospace;opacity:.85}'+
    '.bk-ui canvas.bk-map{position:absolute;right:10px;top:10px;left:auto;bottom:auto;width:128px!important;height:128px!important;max-width:none;aspect-ratio:auto;border:3px solid #fff;border-radius:12px;box-shadow:0 2px 12px rgba(20,18,16,.25);background:#e9e2d3;margin:0;transform:none}'+
    '.bk-modal{position:absolute;inset:0;background:rgba(20,18,16,.55);display:flex;align-items:center;justify-content:center;pointer-events:auto}.bk-modal[hidden]{display:none}'+
    '.bk-card{background:#f1ece2;color:#141210;border-radius:14px;box-shadow:0 12px 40px rgba(20,18,16,.4);width:min(760px,94%);max-height:90%;overflow:auto;padding:14px 16px}'+
    '.bk-card h3{font:400 30px Anton,Impact,sans-serif;margin:0;letter-spacing:.5px}.bk-card h4{font:400 18px Anton,Impact,sans-serif;margin:14px 0 6px}.bk-card p{margin:4px 0 8px;font-size:13px}'+
    '.bk-hd{display:flex;align-items:center;gap:10px}.bk-hd h3{flex:1}.bk-bal{background:#f3c623;border-radius:999px;padding:4px 11px;font-weight:700;font-size:13px}'+
    '.bk-x{padding:0;line-height:34px;text-align:center;border:0;border-radius:8px;background:#141210;color:#f1ece2;font:700 18px "IBM Plex Mono",monospace;width:34px;height:34px;cursor:pointer}'+
    '.bk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}'+
    '.bk-it{border:1px solid #d8d0c0;border-radius:10px;background:#fff;padding:8px;text-align:center;font-size:12px;display:flex;flex-direction:column;gap:4px;align-items:center}.bk-it.on{outline:3px solid #e2361b;outline-offset:-1px}.bk-it img{width:56px;height:56px}.bk-it b{font-size:13px}'+
    '.bk-it button,.bk-go{border:1px solid #141210;border-radius:7px;background:#141210;color:#f1ece2;font:700 12px "IBM Plex Mono",monospace;padding:5px 8px;cursor:pointer;width:100%}.bk-it button.alt{background:#f1ece2;color:#141210}.bk-it button:disabled{opacity:.45;cursor:default}'+
    '.bk-lv{display:flex;gap:3px}.bk-lv i{width:18px;height:6px;border:1px solid #141210;background:#fff}.bk-lv i.f{background:#e2361b}'+
    '.bk-fmt{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}.bk-fmt button{border:1px solid #141210;border-radius:9px;background:#fff;font:400 22px Anton,Impact,sans-serif;padding:12px 4px;cursor:pointer}.bk-fmt button:hover{background:#f3c623}.bk-inv{border:0;border-radius:8px;background:#e2361b;color:#fff;font:700 14px "IBM Plex Mono",monospace;padding:10px 16px;cursor:pointer;margin:4px 0 6px}'+
    '.bk-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px}.bk-row label{display:flex;gap:4px;align-items:center;cursor:pointer}'+
    '@media (max-width:700px){.bk-ui canvas.bk-map{width:90px!important;height:90px!important}.bk-tip{font-size:12px}.bk-fmt{grid-template-columns:repeat(2,1fr)}}';
  function ui(S,C){if(A.ui&&A.ui.parentNode!==C.cv.parentNode){A.ui.remove();A.ui=null}
    if(!document.getElementById('bk-css')){var st=document.createElement('style');st.id='bk-css';st.textContent=CSS;document.head.appendChild(st)}
    if(!A.ui){var u=document.createElement('div');u.className='bk-ui';u.innerHTML='<div class="bk-board" hidden></div><canvas class="bk-map" width="128" height="128"></canvas><div class="bk-gauge" hidden><i></i><b></b></div><div class="bk-tip"></div><div class="bk-modal" hidden></div>';
      C.cv.parentNode.appendChild(u);A.ui=u;u.querySelector('.bk-modal').addEventListener('pointerdown',function(e){e.stopPropagation()});
      C.cv.addEventListener('contextmenu',function(e){if(PP.cur()==='hoops')e.preventDefault()})}
    var q=function(s){return A.ui.querySelector(s)};S.U={board:q('.bk-board'),map:q('.bk-map'),gauge:q('.bk-gauge'),tip:q('.bk-tip'),modal:q('.bk-modal')};S.U.modal.hidden=true;S.U.board.hidden=true;S.U.gauge.hidden=true;A.ui.hidden=false}
  function tip(S,h){if(S.tipH!==h){S.tipH=h;S.U.tip.innerHTML=h}}
  function modal(S,h){var m=S.U.modal;if(!h){m.hidden=true;m.innerHTML='';S.ui=false;return}S.ui=true;m.innerHTML=h;m.hidden=false;S.me.charging=false;try{S.C.unlock&&S.C.unlock()}catch(e){}}
  function shopHtml(S){var o=sv(),c=coins();
    var h='<div class="bk-card"><div class="bk-hd"><h3>Boutique du ballon</h3><span class="bk-bal">'+c.toLocaleString('fr-FR')+' zgegcoins</span><button class="bk-x" data-x aria-label="Fermer">×</button></div><p>Ce que tu achètes est gardé sur ton compte. Gagne des zgegcoins avec les mini-paniers de la ville et en gagnant des matchs.</p><h4>Ballons</h4><div class="bk-grid">';
    BALLS.forEach(function(b){var own=b.p===0||o.o.indexOf(b.id)>=0,on=o.e===b.id;h+='<div class="bk-it'+(on?' on':'')+'"><img src="'+ballIcon(b.id)+'" alt=""><b>'+esc(b.n)+'</b>'+(b.trail?'<span>avec traînée</span>':'<span>&nbsp;</span>')+
      (on?'<button disabled>Équipé</button>':own?'<button class="alt" data-eq="'+b.id+'">Équiper</button>':'<button data-buy="'+b.id+'"'+(c<b.p?' disabled':'')+'>'+b.p.toLocaleString('fr-FR')+' zgeg</button>')+'</div>'});
    h+='</div><h4>Améliorations</h4><div class="bk-grid">';UPS.forEach(function(u){var l=Math.max(0,Math.min(3,+o.u[u.id]||0)),p=u.p[l];h+='<div class="bk-it"><b>'+esc(u.n)+'</b><span>'+esc(u.d)+'</span><span class="bk-lv">'+[0,1,2].map(function(i){return '<i'+(i<l?' class="f"':'')+'></i>'}).join('')+'</span>'+
      (l>=3?'<button disabled>Au max</button>':'<button data-up="'+u.id+'"'+(c<p?' disabled':'')+'>Niveau '+(l+1)+' · '+p.toLocaleString('fr-FR')+' zgeg</button>')+'</div>'});
    return h+'</div></div>'}
  function openShop(S){modal(S,shopHtml(S));var m=S.U.modal;m.onclick=function(e){var t=e.target.closest('button');if(!t)return;if(t.dataset.x!=null){modal(S,null);return}var o=sv(),c=coins();
      if(t.dataset.eq){o.e=t.dataset.eq;save(o);applySkin(S);K.sfx('ui')}
      if(t.dataset.buy){var b=BBY[t.dataset.buy];if(b&&c>=b.p&&o.o.indexOf(b.id)<0){PP.store('zg',c-b.p);try{PP.zg&&PP.zg.refresh()}catch(x){}o.o.push(b.id);o.e=b.id;save(o);applySkin(S);K.sfx('win');PP.toast&&PP.toast(b.n+' acheté et équipé !','ok')}}
      if(t.dataset.up){var u=UPS.filter(function(x){return x.id===t.dataset.up})[0],l=+o.u[u.id]||0,p=u.p[l];if(u&&l<3&&c>=p){PP.store('zg',c-p);try{PP.zg&&PP.zg.refresh()}catch(x){}o.u[u.id]=l+1;save(o);K.sfx('win');PP.toast&&PP.toast(u.n+' niveau '+(l+1)+' !','ok')}}
      modal(S,shopHtml(S))}}
  function applySkin(S){var id=sv().e;S.me.skin=id;if(S.fb)setSkin(S,S.fb,id)}
  function openMenu(S,c){var room=S.room,pot=amis(S),h='<div class="bk-card"><div class="bk-hd"><h3>'+esc(c.n)+' · match</h3><button class="bk-x" data-x aria-label="Fermer">×</button></div>';
    function fmt(m,l){return '<div class="bk-fmt">'+l.map(function(n){return '<button data-n="'+n+'" data-m="'+m+'">'+n+' c. '+n+'</button>'}).join('')+'</div>'}
    h+='<p>3 minutes. Paniers à 2 et 3 points, sorties, fautes et lancers francs.</p>';
    if(room&&pot.length){h+='<h4>Entre potes</h4><p>Les joueurs présents sont répartis dans les deux équipes, des robots complètent.</p>'+fmt('vs',[1,2,3,4].filter(function(n){return n*2>=Math.min(8,pot.length+1)}));
      h+='<h4>Ensemble contre les robots</h4><p>Tous les potes dans la même équipe.</p>'+fmt('coop',[1,2,3,4].filter(function(n){return n>=Math.min(4,pot.length+1)}))}
    else h+='<h4>Contre des robots</h4>'+(room?'<p>Un pote qui arrive pendant le match prend la place d\'un robot.</p>':'')+fmt(room?'vs':'solo',[1,2,3,4]);
    h+='<div class="bk-row">Niveau des robots : '+[['1','Facile'],['2','Normal'],['3','Fort']].map(function(l){return '<label><input type="radio" name="bkd" value="'+l[0]+'"'+((S.diff||2)==+l[0]?' checked':'')+'> '+l[1]+'</label>'}).join('')+'</div>';
    if(PP.potes)h+='<h4>Jouer avec tes potes</h4><button class="bk-inv" data-inv>'+(room?'Inviter un pote':'Créer un salon et inviter')+'</button>';
    modal(S,h+'</div>');S.U.modal.onclick=function(e){var r=e.target.closest('input[name=bkd]');if(r){S.diff=+r.value;return}var t=e.target.closest('button');if(!t)return;if(t.dataset.x!=null){modal(S,null);return}
      if(t.dataset.inv!=null){modal(S,null);if(room)PP.potes.invite();else PP.potes.jouer('hoops');return}
      if(t.dataset.n){modal(S,null);startMatch(S,c,+t.dataset.n,t.dataset.m)}}}
  /* potes du salon vraiment dans la ville en ce moment */
  function amis(S){var now=performance.now(),l=(net&&net.players||[]).map(function(p){return p.id});return Object.keys(S.gh).filter(function(id){return l.indexOf(id)>=0&&S.gh[id].lt&&now-S.gh[id].lt<6000})}

  /* minicarte */
  function mapBase(S){var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d'),k=128/(2*WB),X=function(x){return (x+WB)*k},Z=function(z){return (z+WB)*k};
g.fillStyle='#a5d08c';g.fillRect(0,0,128,128);g.fillStyle='#7c828e';RUES.forEach(function(r){g.fillRect(X(r[0]),Z(r[1]),(r[2]-r[0])*k,(r[3]-r[1])*k)});
    g.fillStyle='#e8dfcd';g.beginPath();g.arc(X(0),Z(0),15*k,0,7);g.fill();g.fillStyle='#c9a98a';(S.houses||[]).forEach(function(h){g.fillRect(X(h[0]-h[2]/2),Z(h[1]-h[3]/2),h[2]*k,h[3]*k)});
    g.fillStyle='#1f3f86';g.fillRect(X(ARENA.x0),Z(ARENA.z0),(ARENA.x1-ARENA.x0)*k,(ARENA.z1-ARENA.z0)*k);
    COURTS.forEach(function(ct){g.fillStyle=ct.indoor?'#e2ac6c':ct.st.in;g.fillRect(X(ct.x-ct.L/2),Z(ct.z-ct.W/2),ct.L*k,ct.W*k)});
    g.fillStyle='#e2361b';g.fillRect(X(SHOP.x)-3,Z(SHOP.z)-3,6,6);S.mapC=c}
  function mapDraw(S){var g=S.U.map.getContext('2d'),k=128/(2*WB),X=function(x){return (x+WB)*k},Z=function(z){return (z+WB)*k};g.drawImage(S.mapC,0,0);
    S.hoops.forEach(function(H){if(H.kind!=='mini')return;g.fillStyle=H.cool>0?'#8a8378':'#f3c623';g.beginPath();g.arc(X(H.x),Z(H.z),2.6,0,7);g.fill();g.strokeStyle='#141210';g.lineWidth=1;g.stroke()});
    Object.keys(S.gh).forEach(function(id){var o=S.gh[id];g.fillStyle='#2f6bff';g.fillRect(X(o.x)-2,Z(o.z)-2,4,4)});
    var a=S.me,f=fwdOf(a.yaw);g.save();g.translate(X(a.x),Z(a.z));g.rotate(Math.atan2(f[0],-f[1]));g.fillStyle='#e2361b';g.strokeStyle='#141210';g.beginPath();g.moveTo(0,-5);g.lineTo(3.6,4);g.lineTo(-3.6,4);g.closePath();g.fill();g.stroke();g.restore()}
  function jbDraw(S){var M=S.M&&S.M.court===COURTS[0]?S.M:S.ex,g=S.jb.getContext('2d');g.setTransform(2,0,0,2,0,0);S.jbT.needsUpdate=true;g.fillStyle='#0b0b10';g.fillRect(0,0,512,256);g.textAlign='center';g.textBaseline='middle';
    g.font='400 40px Anton, Impact';g.fillStyle='#f3c623';g.fillText(M?(M===S.ex?'MATCH DES ROBOTS':'MATCH EN COURS'):'LE PALAIS',256,40);if(!M)return;
    g.font='700 96px "IBM Plex Mono", monospace';g.fillStyle='#4f86ff';g.fillText(('0'+M.sc[0]).slice(-2),120,140);g.fillStyle='#ff5a3d';g.fillText(('0'+M.sc[1]).slice(-2),392,140);
    var cl=Math.max(0,Math.ceil(M.cl));g.font='700 44px "IBM Plex Mono", monospace';g.fillStyle='#f4f1ea';g.fillText(Math.floor(cl/60)+':'+('0'+cl%60).slice(-2),256,140);g.font='400 30px Anton, Impact';g.fillText('BLEUS          ROUGES',256,220)}

  /* ---------------- matchs : règles, robots ---------------- */
  function rot(nx,nz,a){var c=Math.cos(a),s=Math.sin(a);return [nx*c-nz*s,nx*s+nz*c]}
  function hpt(H,ang,d){var v=rot(H.nx,H.nz,ang);return [H.x+v[0]*d,H.z+v[1]*d]}
  function inCourt(c,x,z,m){return Math.abs(x-c.x)<=c.L/2+(m||0)&&Math.abs(z-c.z)<=c.W/2+(m||0)}
  function clampC(c,p,m){return [K.clamp(p[0],c.x-c.L/2+m,c.x+c.L/2-m),K.clamp(p[1],c.z-c.W/2+m,c.z+c.W/2-m)]}
  function gauss(){return (Math.random()+Math.random()+Math.random()-1.5)/1.5}
  function newMatch(S,c,o){var M={court:c,n:o.n,auth:!!o.auth,room:!!o.room,exhib:!!o.exhib,act:[],byId:{},sc:[0,0],cl:o.exhib?150:DUR,st:'tip',tm:o.exhib?1:2.4,fouls:[0,0],diff:o.diff||2,ft:null,seq:o.seq||0};
    M.atk=[c.hoops[1],c.hoops[0]];M.lm=S.t||0;M.mode=o.mode||'';M.rev=o.rev||0;roster(S,M,o.ro);
    M.ball=mkBall(S,'b-base');M.ball.p.set(c.x,BR,c.z);kick(S,M);return M}
  /* qui joue : [id, nom, équipe, robot]. Peut changer en cours de match quand un pote arrive ou s'en va. */
  function roster(S,M,ro){var garde={},b=M.ball;ro.forEach(function(r){garde[r[0]]=1});
    M.act.forEach(function(a){if(garde[a.id])return;if(b&&b.h===a){b.h=null;b.v.set(0,1.5,0)}if(M.ft&&M.ft.a===a){M.ft=null;M.st='play'}if(a.bot)delActor(S,a);else{setTeam(a,-1);a.charging=false}});
    var av=M.byId;M.act=[];M.byId={};M.ro=ro;
    ro.forEach(function(r){var id=r[0],a=av[id];
      if(!a){if(id===S.myId)a=S.me;else if(r[3]){a=mkActor(S,{id:id,kind:'bot',random:true,name:r[1],label:!M.exhib,x:M.court.x+K.rnd(-3,3),z:M.court.z+K.rnd(-3,3)});a.bot=true}else{a=ghost(S,id);if(!a)return}
        a.pts=0;a.fouls=0;a.charging=false;a.sit=null}
      setTeam(a,r[2]);M.act.push(a);M.byId[id]=a});
    /* chacun défend sur celui qui a le même numéro dans l'autre équipe */
    [0,1].forEach(function(t){var mine=M.act.filter(function(a){return a.team===t}),oth=M.act.filter(function(a){return a.team!==t});mine.forEach(function(a,i){a.mark=oth[i%Math.max(1,oth.length)]||null;a.slot=i})})}
  /* chez celui qui fait tourner le match : un pote qui arrive remplace un robot, un pote parti est remplacé par un robot */
  function effectif(S,M){if(M.st==='over')return;var la=amis(S),ro=M.ro.map(function(r){return r.slice()}),chg=0,hum=function(t){return ro.filter(function(r){return !r[3]&&r[2]===t}).length};
    ro.forEach(function(r,i){if(r[3]||r[0]===S.myId||la.indexOf(r[0])>=0)return;M.nb=(M.nb||0)+1;ro[i]=['r'+M.nb,BOTN[(M.nb*7+i)%BOTN.length],r[2],1];chg=1});
    la.forEach(function(id){if(ro.some(function(r){return r[0]===id}))return;var t=M.mode==='coop'?0:hum(0)<=hum(1)?0:1,k=-1;[t,1-t].forEach(function(e){if(k<0)ro.forEach(function(r,i){if(k<0&&r[3]&&r[2]===e)k=i})});if(k<0)return;
      var p=net.players.filter(function(q){return q.id===id})[0];ro[k]=[id,p?p.name:'?',ro[k][2],0];chg=1;S.C.pop((p?p.name:'Un pote')+' rejoint le match','#3fe09a','28px')});
    if(chg){M.rev++;roster(S,M,ro);annonce(S,M)}}
  function annonce(S,M){try{net.relay({t:'bk-ms',c:COURTS.indexOf(M.court),n:M.n,ro:M.ro,seq:M.seq,d:M.diff,m:M.mode,v:M.rev})}catch(e){}}
  function kick(S,M){var c=M.court;M.act.forEach(function(a){var sl=a.slot||0,x=c.x+(a.team?1:-1)*(1.6+sl*2.1),z=c.z+[0,-3.2,3.2,-5.4][sl%4];if(a===S.me||a.kind==='bot'){a.x=a.tx=x;a.z=a.tz=z;a.vx=a.vz=0;a.yaw=a.team?Math.PI/2:-Math.PI/2}});
    var b=M.ball;b.h=null;b.sh=null;b.pass=null;b.p.set(c.x,BR+.01,c.z);b.v.set(0,0,0)}
  function isFT(M,a){return !!(M&&M.st==='ft'&&((M.ft&&M.ft.a===a)||(M.ftA&&M.ftA===a.id)))}
  function take(M,a){var b=M.ball;b.h=a;b.sh=null;b.pass=null;a.hold=0;b.last=a;b.lastTeam=a.team;b.scored=0}
  function mEv(S,M,txt,col,x){if(!M.exhib)S.C.pop(txt,col);else if(inArena(S.me.x,S.me.z))S.C.pop(txt,col,'30px');if(M.room&&M.auth){try{net.relay(Object.assign({t:'bk-ev',x:txt,c:col},x||{}))}catch(e){}}}
  function doShot(S,M,a,from,v,info){var b=M?M.ball:S.fb;b.h=null;b.p.copy(from);b.v.copy(v);b.sh={by:a,t:0,three:!!info.three,ft:!!info.ft,from:info.from||0};b.pass=null;b.ground=0;b.scored=0;a.charging=false;a.cool=.15;if(M){b.last=a;b.lastTeam=a.team}K.sfx('ui')}
  function doPass(S,M,a,to){var b=M.ball,f=fwdOf(a.yaw),from=new T.Vector3(a.x+f[0]*.35,a.y+1.3,a.z+f[1]*.35),d=Math.hypot(to.x-a.x,to.z-a.z),tt=K.clamp(d/13,.22,.85),tx=to.x+(to.vx||0)*tt,tz=to.z+(to.vz||0)*tt,ty=1.25+(to.y||0);
    b.h=null;b.p.copy(from);b.v.set((tx-from.x)/tt,(ty-from.y+.5*G*tt*tt)/tt,(tz-from.z)/tt);b.pass={to:to,by:a,t:0};b.sh=null;b.last=a;b.lastTeam=a.team;a.cool=.25;K.sfx('tick')}
  function mateFor(S,M,a,dirYaw){var best=null,bs=1e9,f=dirYaw==null?null:fwdOf(dirYaw);M.act.forEach(function(o){if(o===a||o.team!==a.team)return;var dx=o.x-a.x,dz=o.z-a.z,d=Math.hypot(dx,dz)||1,s=d;
      if(f){var ang=Math.acos(K.clamp((dx*f[0]+dz*f[1])/d,-1,1));s=ang*6+d*.15}else{var op=9;M.act.forEach(function(e){if(e.team!==a.team)op=Math.min(op,Math.hypot(e.x-o.x,e.z-o.z))});var H=M.atk[a.team];s=Math.hypot(o.x-H.x,o.z-H.z)*.4-op*1.2+d*.1}
      if(s<bs){bs=s;best=o}});return best}
  function foul(S,M,s,h,shooting){s.fouls=(s.fouls||0)+1;M.fouls[s.team]++;var nm=s===S.me?'toi':s.name;
    if(shooting){var H=M.atk[h.team],three=Math.hypot(h.x-H.x,h.z-H.z)>M.court.tp,n=three?3:2;mEv(S,M,'FAUTE ('+nm+') · '+n+' lancers francs','#f3c623');startFT(S,M,h,n)}
    else{mEv(S,M,'FAUTE ('+nm+') · remise en jeu','#f3c623');var c=M.court;deadBall(M,h.team,[h.x,h.z<c.z?c.z-c.W/2+.4:c.z+c.W/2-.4],1.1)}}
  function steal(S,M,s){if(s.cool>0||M.st!=='play')return;s.cool=.8;s.block=.35;var b=M.ball,h=b.h;if(!h||h.team===s.team){if(b.sh&&!b.h&&Math.hypot(b.p.x-s.x,b.p.z-s.z)<3)doJump(S,s);return}
    var d=Math.hypot(h.x-s.x,h.z-s.z);if(d>1.55)return;var f=fwdOf(h.yaw),dot=((s.x-h.x)*f[0]+(s.z-h.z)*f[1])/(d||1);
    if(h.charging){foul(S,M,s,h,true);return}
    if((dot<-.35&&Math.random()<.6)||Math.random()<.07){foul(S,M,s,h,false);return}
    var pr=(s.kind==='me'||s.kind==='net'?.45:[.2,.3,.4][M.diff-1])-(h.kind==='me'?lvl('grip')*.08:0)-(h.kind==='net'?.06:0);
    if(Math.random()<pr){var dx=(s.x-h.x)/(d||1),dz=(s.z-h.z)/(d||1);b.h=null;b.v.set(dx*2.4+K.rnd(-1,1),2.6,dz*2.4+K.rnd(-1,1));b.last=s;b.lastTeam=s.team;b.sh=null;b.pass=null;h.cool=.6;mEv(S,M,'BALLE VOLÉE !',TEAMH[s.team]);K.sfx('pickup')}}
  function deadBall(M,team,pt,t){M.st='dead';M.tm=t||1.2;M.next={team:team,pt:pt};var b=M.ball;if(b.h){b.h=null;b.v.set(0,0,0)}b.sh=null;b.pass=null}
  function startFT(S,M,a,n){var H=M.atk[a.team];M.st='ft';M.ft={a:a,n:n,H:H,w:1.4,fly:false,t:0,res:null};var sp=hpt(H,0,4.6);var b=M.ball;b.h=null;b.sh=null;b.pass=null;
    if(a===S.me||(M.auth&&a.kind==='bot')){a.x=sp[0];a.z=sp[1];a.vx=a.vz=0;a.yaw=Math.atan2(H.x-sp[0],H.z-sp[1])+Math.PI}
    if(M.auth&&a.kind==='net')try{net.relay({t:'bk-ev',tp:[a.id,sp[0],sp[1]]})}catch(e){}
    var lane=[[1.8,1],[1.8,-1],[2.9,1],[2.9,-1],[3.9,1],[3.9,-1]],k=0;M.act.forEach(function(o){if(o===a)return;var l=lane[k%6],v=hpt(H,0,l[0]),p=[v[0]-H.nz*2.3*l[1]*(k<6?1:1.6),v[1]+H.nx*2.3*l[1]*(k<6?1:1.6)];k++;
      if(o===S.me||(M.auth&&o.kind==='bot')){o.x=p[0];o.z=p[1];o.vx=o.vz=0;o.ftp=p}else if(M.auth&&o.kind==='net')try{net.relay({t:'bk-ev',tp:[o.id,p[0],p[1]]})}catch(e){}});
    take(M,a)}
  function inbound(S,M){var nx=M.next,c=M.court,pt=clampC(c,nx.pt,.35),best=null,bd=1e9;M.act.forEach(function(a){if(a.team!==nx.team)return;var d=Math.hypot(a.x-pt[0],a.z-pt[1]);if(d<bd){bd=d;best=a}});if(!best)return;
    if(best===S.me||best.kind==='bot'){best.x=pt[0];best.z=pt[1];best.vx=best.vz=0}else if(best.kind==='net'){best.x=best.tx=pt[0];best.z=best.tz=pt[1];try{net.relay({t:'bk-ev',tp:[best.id,pt[0],pt[1]]})}catch(e){}}
    M.st='play';take(M,best)}
  function mScore(S,M,H){var b=M.ball;if(b.scored)return;var t=M.atk[0]===H?0:M.atk[1]===H?1:-1;if(t<0)return;b.scored=1;H.sw=.55;
    if(H.court===COURTS[0])S.cheerT=2.2;
    if(M.st==='ft'){M.sc[t]+=1;if(M.ft)M.ft.res='in';if(b.sh&&b.sh.by)b.sh.by.pts+=1;mEv(S,M,'LANCER FRANC RÉUSSI',TEAMH[t],{sw:S.hoops.indexOf(H)});K.sfx('win');return}
    if(M.st!=='play')return;var pts=b.sh&&b.sh.three?3:2;M.sc[t]+=pts;if(b.sh&&b.sh.by&&b.sh.by.team===t)b.sh.by.pts+=pts;
    var who=b.sh&&b.sh.by?(b.sh.by===S.me?'TOI':b.sh.by.name.toUpperCase()):'';mEv(S,M,(pts===3?'3 POINTS ! ':'PANIER ! ')+who,TEAMH[t],{sw:S.hoops.indexOf(H)});K.sfx('win');
    var c=M.court;deadBall(M,1-t,[H.x-H.nx*.4,c.z+1.6],1.4)}
  /* robots : attaque (dribble vers le panier, passe, tir), défense (marquage, interceptions, contres), rebonds */
  function bot(S,M,a,dt){var b=M.ball,c=M.court,H=M.atk[a.team],D=M.atk[1-a.team],sp=[4.3,5,5.7][M.diff-1],tgt=null,run=sp;a.def=false;a.cool=Math.max(0,a.cool-dt);a.block=Math.max(0,(a.block||0)-dt);
    if(a.charging){a.shootT-=dt;face(a,H.x-a.x,H.z-a.z);a.vx*=.8;a.vz*=.8;if(a.shootT<=0&&b.h===a)botShot(S,M,a);else if(b.h!==a)a.charging=false;return}
    if(M.st==='ft'){if(M.ft.a===a&&b.h===a){M.ft.w-=dt;face(a,H.x-a.x,H.z-a.z);if(M.ft.w<=0){a.charging=true;a.shootT=.5}}else if(a.ftp)moveTo(S,a,a.ftp[0],a.ftp[1],2,dt);return}
    if(M.st==='tip'){var tp=[c.x+(a.team?1:-1)*(1.6+(a.slot||0)*2.1),c.z+[0,-3.2,3.2,-5.4][(a.slot||0)%4]];moveTo(S,a,tp[0],tp[1],3,dt);return}
    if(M.st==='dead'||M.st==='over'){var hm=hpt(M.next&&M.next.team===a.team?H:D,[0,-.9,.9,-1.4][(a.slot||0)%4],5.5);moveTo(S,a,hm[0],hm[1],2.5,dt);return}
    var dH=Math.hypot(a.x-H.x,a.z-H.z);
    if(b.h===a){a.hold+=dt;var op=9,opA=null;M.act.forEach(function(o){if(o.team===a.team)return;var d=Math.hypot(o.x-a.x,o.z-a.z);if(d<op){op=d;opA=o}});
      var sk=[.7,1,1.3][M.diff-1];
      if(dH<1.9||(dH<c.tp+.6&&op>1.9&&a.hold>.7&&Math.random()<dt*1.3*sk)||(dH<5.2&&a.hold>1.3&&Math.random()<dt*1.1)||(a.hold>6&&dH<10)){a.charging=true;a.shootT=.42;return}
      if(a.hold>.8&&Math.random()<dt*(op<1.5?1.1:.45)){var m=mateFor(S,M,a,null);if(m){face(a,m.x-a.x,m.z-a.z);doPass(S,M,a,m);return}}
      var g=hpt(H,0,1.3);tgt=[g[0],g[1]];if(opA&&op<2){var px=-(g[1]-a.z),pz=g[0]-a.x,pl=Math.hypot(px,pz)||1,sd=((opA.x-a.x)*px+(opA.z-a.z)*pz)>0?-1:1;tgt=[a.x+(g[0]-a.x)*.5+px/pl*sd*2,a.z+(g[1]-a.z)*.5+pz/pl*sd*2]}run=sp*.92}
    else if(b.h&&b.h.team===a.team){var i=a.slot||0,ang=[[-1.05,6.2],[1.05,6.2],[0,6.6],[-1.45,4],[1.45,4]][(i+(b.h.slot||0)+1)%5];var t2=S.t||0;tgt=hpt(H,ang[0]+Math.sin(t2*.5+i)*.15,ang[1]);run=sp*.8}
    else if(b.h){var mk=a.mark&&a.mark.team!==a.team?a.mark:b.h,cl=null,cd=1e9;M.act.forEach(function(o){if(o.team!==a.team)return;var d=Math.hypot(o.x-b.h.x,o.z-b.h.z);if(d<cd){cd=d;cl=o}});if(cl===a)mk=b.h;
      var gx=D.x-mk.x,gz=D.z-mk.z,gl=Math.hypot(gx,gz)||1;tgt=[mk.x+gx/gl*1.15,mk.z+gz/gl*1.15];a.def=true;face(a,mk.x-a.x,mk.z-a.z);
      var dm=Math.hypot(mk.x-a.x,mk.z-a.z),fh=fwdOf(mk.yaw),inF=((a.x-mk.x)*fh[0]+(a.z-mk.z)*fh[1])>0;if(mk===b.h){if(dm<1.4&&inF&&!mk.charging&&a.cool<=0&&Math.random()<dt*[.2,.35,.55][M.diff-1])steal(S,M,a);if(b.h&&b.h.charging&&dm<2.1&&Math.random()<dt*[2,3.5,5.5][M.diff-1]){doJump(S,a);a.block=.6}}}
    else{var px2=b.p.x+b.v.x*.3,pz2=b.p.z+b.v.z*.3,me=1e9,ch=null;M.act.forEach(function(o){if(o.team!==a.team)return;var d=Math.hypot(o.x-px2,o.z-pz2);if(d<me){me=d;ch=o}});
      if(ch===a||Math.hypot(a.x-px2,a.z-pz2)<2.5){tgt=[px2,pz2];run=sp*1.18;var hd=Math.hypot(b.p.x-a.x,b.p.z-a.z);if(hd<1.3&&b.p.y>1.9&&b.p.y<3.2&&b.v.y<0&&Math.random()<dt*6)doJump(S,a)}
      else{var ds=hpt(D,[0,-.9,.9,-1.4][(a.slot||0)%4],3.5);tgt=ds;run=sp*.85}}
    if(tgt){if(!(b.h===a)||true)tgt=clampC(c,tgt,.45);var fx=a.def?null:1;moveTo(S,a,tgt[0],tgt[1],run,dt);if(a.def){var mk2=b.h&&(a.mark&&a.mark.team!==a.team?a.mark:b.h);if(mk2)face(a,mk2.x-a.x,mk2.z-a.z)}}}
  function botShot(S,M,a){var b=M.ball,H=M.ft&&M.st==='ft'?M.ft.H:M.atk[a.team],f=fwdOf(a.yaw),from=new T.Vector3(a.x+f[0]*.18,a.y+2.05,a.z+f[1]*.18),d=Math.hypot(H.x-a.x,H.z-a.z),ft=M.st==='ft';
    var sig=[.032,.022,.015][M.diff-1]+d*.0025+contest(S,M,a)*(ft?0:1);var sv=shotVel(from.x,from.y,from.z,H,1+gauss()*sig,gauss()*.02);doShot(S,M,a,from,sv.v,{three:d>M.court.tp,ft:ft,from:d});if(ft){M.ft.fly=true;M.ft.t=0}else doJump(S,a)}
  function pickups(S,M){var b=M.ball;if(b.h||M.st!=='play')return;if(b.sh&&b.sh.t<.32)return;
    for(var i=0;i<M.act.length;i++){var a=M.act[i];if(a.cool>0&&!(b.pass&&b.pass.to===a))continue;var d=Math.hypot(b.p.x-a.x,b.p.z-a.z),r=b.pass&&b.pass.to===a?1:.72;if(d<r&&b.p.y<a.y+2.35&&b.p.y>a.y-.1){take(M,a);if(a===S.me)K.sfx('pickup');return}}}
  function blocks(S,M){var b=M.ball;if(b.h||!b.sh||b.sh.ft||b.sh.t>.55)return;for(var i=0;i<M.act.length;i++){var a=M.act[i];if(a.team===b.sh.by.team||a.y<.18)continue;var dx=b.p.x-a.x,dy=b.p.y-(a.y+2.25),dz=b.p.z-a.z;
      if(Math.hypot(dx,dy,dz)<.55){var f=fwdOf(a.yaw);b.v.set(f[0]*3.2+K.rnd(-1,1),1.2,f[1]*3.2+K.rnd(-1,1));b.sh=null;b.last=a;b.lastTeam=a.team;mEv(S,M,'CONTRÉ ! ('+(a===S.me?'toi':a.name)+')',TEAMH[a.team]);K.sfx('hit');S.C.shake(4);return}}}
  function oob(S,M){var b=M.ball,c=M.court;if(M.st!=='play')return;
    if(b.h){if(!inCourt(c,b.h.x,b.h.z,.05)){mEv(S,M,'SORTIE !'+(b.h===S.me?' (toi)':''),'#f1ece2');deadBall(M,1-b.h.team,[b.h.x,b.h.z],1.2)}}
    else if(!inCourt(c,b.p.x,b.p.z,.05)&&(b.p.y<BR+.06||b.stk>.2||!inCourt(c,b.p.x,b.p.z,2.2))){mEv(S,M,'SORTIE !','#f1ece2');deadBall(M,b.lastTeam==null?0:1-b.lastTeam,[b.p.x,b.p.z],1.2)}}
  /* les joueurs ne se traversent pas (on ne bouge que ceux qu'on contrôle ici) */
  function sep(S,M){var L=M.act,n=L.length;for(var i=0;i<n;i++)for(var j=i+1;j<n;j++){var a=L[i],b=L[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),r=.62;if(d>=r||M.st==='ft')continue;if(d<1e-3){dx=1;dz=0;d=1}
    var ma=a===S.me||(M.auth&&a.bot),mb=b===S.me||(M.auth&&b.bot),o=(r-d),ux=dx/d,uz=dz/d;if(ma&&mb){a.x-=ux*o/2;a.z-=uz*o/2;b.x+=ux*o/2;b.z+=uz*o/2}else if(ma){a.x-=ux*o;a.z-=uz*o}else if(mb){b.x+=ux*o;b.z+=uz*o}}}
  function matchStep(S,M,dt){var b=M.ball,c=M.court;M.tm-=dt;
    M.act.forEach(function(a){a.cool=Math.max(0,(a.cool||0)-dt);a.block=Math.max(0,(a.block||0)-dt)});
    if(M.auth){
      if(M.st==='tip'&&M.tm<=0){b.h=null;b.p.set(c.x,2.3,c.z);b.v.set(0,5.6,0);b.sh=null;b.lastTeam=null;M.st='play';if(!M.exhib)mEv(S,M,'C\'EST PARTI !','#f3c623');M.act.forEach(function(a){if(a.bot&&Math.hypot(a.x-c.x,a.z-c.z)<2.5)setTimeout(function(){doJump(S,a)},250)})}
      if(M.st==='play'){M.cl-=dt;if(M.cl<=0&&!(b.sh&&!b.h&&b.sh.t<2.4)){endMatch(S,M);return}}
      if(M.st==='dead'&&M.tm<=0)inbound(S,M);
      if(M.st==='over'&&M.tm<=0){closeMatch(S,M);return}
      if(M.st==='ft'){var F=M.ft;if(F.fly){F.t+=dt;if(b.ground&&!F.res)F.res='out';if(F.res||F.t>2.6){F.fly=false;F.n--;var r=F.res;F.res=null;if(F.n>0){F.w=1.2;setTimeout(function(){if(M.st==='ft'&&(S.M===M||S.ex===M)&&M.ft===F){take(M,F.a)}},500)}else{if(r==='in')deadBall(M,1-F.a.team,[F.H.x-F.H.nx*.4,c.z+1.6],1.2);else{M.st='play';M.ft=null}}}}}
      M.act.forEach(function(a){if(a.bot)bot(S,M,a,dt)});sep(S,M);pickups(S,M);blocks(S,M);oob(S,M)}
    else{sep(S,M);M.act.forEach(function(a){if(a.bot){var k=Math.min(1,dt*10);var ox=a.x,oz=a.z;a.x+=(a.tx-a.x)*k;a.z+=(a.tz-a.z)*k;a.vx=(a.x-ox)/Math.max(dt,1e-3);a.vz=(a.z-oz)/Math.max(dt,1e-3);a.y=a.ty||0;var d=(a.tyaw||0)-a.yaw;a.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*k}})}
    if(b.h)handBall(S,b.h,b,dt);else{if(b.sh)b.sh.t+=dt;if(b.pass){b.pass.t+=dt;if(b.pass.t>1.6)b.pass=null}ballStep(S,b,dt,function(H){if(M.auth)mScore(S,M,H);else H.sw=.55})}
    ballDraw(S,b,dt);M.act.forEach(function(a){if(a.bot){if(M.auth)physA(S,a,dt);if(!M.exhib||Math.hypot(a.x-S.me.x,a.z-S.me.z)<70)pose(S,a,dt,b.h===a)}})}
  function endMatch(S,M){M.st='over';M.tm=5.5;var w=M.sc[0]===M.sc[1]?-1:M.sc[0]>M.sc[1]?0:1;if(M.exhib){M.tm=8;return}
    mEv(S,M,w<0?'ÉGALITÉ !':TEAMN[w].toUpperCase()+' GAGNENT !',w<0?'#f1ece2':TEAMH[w]);if(M.room)try{net.relay({t:'bk-me',sc:M.sc,w:w,seq:M.seq})}catch(e){}finish(S,M,w)}
  function finish(S,M,w){if(M.done)return;M.done=true;var me=S.me;if(M.act.indexOf(me)<0)return;var C=S.C,o=sv();o.st.m=(o.st.m||0)+1;
    var nr=C.best('pts',me.pts);if(w===me.team){o.st.w=(o.st.w||0)+1;save(o);try{C.win()}catch(e){}gain(S,25,'victoire')}else{save(o);gain(S,5,'match joué')}
    setTimeout(function(){if(S.C&&S.M===M)S.C.pop('Tu as marqué '+me.pts+' pts'+(nr?' · record !':''),'#f1ece2','32px')},1400)}
  function closeMatch(S,M){if(M.exhib){S.ex.act.forEach(function(a){delActor(S,a)});delBall(S,S.ex.ball);S.ex=null;S.exT=4;return}
    M.act.forEach(function(a){if(a.bot)delActor(S,a);else{setTeam(a,-1);a.charging=false}});delBall(S,M.ball);if(S.M===M)S.M=null;S.me.pts=0;
    var f=fwdOf(S.me.yaw);S.fb=mkBall(S,S.me.skin);S.fb.p.set(S.me.x+f[0]*.8,BR,S.me.z+f[1]*.8);if(!S.ex&&M.court===COURTS[0])S.exT=6}
  function startExhib(S){var ro=[];for(var i=0;i<8;i++)ro.push(['x'+i,BOTN[(i*3+K.ri(0,5))%BOTN.length],i%2,1]);S.ex=newMatch(S,COURTS[0],{n:4,ro:ro,auth:true,exhib:true,diff:2})}
  /* mode : 'solo' (robots), 'vs' (potes répartis), 'coop' (potes ensemble contre les robots). Dans un salon, celui qui lance fait tourner le match. */
  function startMatch(S,c,n,mode){if(S.M)return;var ro=[],seq=Date.now()%1e9,room=!!S.room,nom=function(id){var p=(net.players||[]).filter(function(q){return q.id===id})[0];return p?p.name:'?'};
    ro.push([S.myId,room?net.me.name||'?':'Toi',0,0]);if(room)amis(S).slice(0,7).forEach(function(id,i){ro.push([id,nom(id),mode==='coop'?(i<3?0:1):(i+1)%2,0])});
    [0,1].forEach(function(t){n=Math.max(n,ro.filter(function(r){return r[2]===t}).length)});n=Math.min(4,n);
    var k=0;[0,1].forEach(function(t){while(ro.filter(function(r){return r[2]===t}).length<n){ro.push(['b'+t+'-'+k,BOTN[(k*5+t*3+seq)%BOTN.length],t,1]);k++}});
    beginMatch(S,c,n,ro,true,room,seq,mode,0);if(room){annonce(S,S.M);S.M.anT=.5}}
  function beginMatch(S,c,n,ro,auth,room,seq,mode,rev){if(c===COURTS[0]){if(S.ex)closeMatch(S,S.ex);S.exT=1e9}if(S.fb){delBall(S,S.fb);S.fb=null}S.me.charging=false;if(S.me.sit){S.me.sit.taken=false;S.me.sit=null}
    S.M=newMatch(S,c,{n:n,ro:ro,auth:auth,room:room,diff:S.diff||2,seq:seq,mode:mode,rev:rev});tonEquipe(S)}
  function tonEquipe(S){var t=S.M.act.indexOf(S.me)>=0?S.me.team:-1;S.cy=t===1?Math.PI/2:-Math.PI/2;S.cp=.3;S.C.pop(t<0?'Match en cours':'Tu joues chez les '+TEAMN[t],t<0?'#f1ece2':TEAMH[t],'34px')}

  /* ---------------- salon : positions, matchs avec les potes ---------------- */
  function ghost(S,id){if(S.gh[id])return S.gh[id];var p=(net.players||[]).filter(function(q){return q.id===id})[0];if(!p)return null;
    var a=mkActor(S,{id:id,kind:'net',av:p.av,random:!p.av,name:p.name,label:true});a.ball=null;S.gh[id]=a;return a}
  function onNet(S,m,from){if(!m)return;if(m.t!=='rel'||!m.d)return;var d=m.d,id=m.from;if(id===S.myId)return;
    if(d.t==='bk-p'){var g=ghost(S,id);if(!g)return;var now=performance.now();if(g.lt){var dt=(now-g.lt)/1000;if(dt>.02){g.vx=(d.x-g.tx)/dt;g.vz=(d.z-g.tz)/dt}}g.lt=now;g.tx=d.x;g.tz=d.z;g.ty=d.y;g.tyaw=d.r;g.charging=!!(d.f&1);g.sitF=!!(d.f&2);g.hb=!!(d.f&4);g.block=(d.f&8)?.3:0;g.fb=d.b||null;g.bs=BALLS[d.k]?BALLS[d.k].id:'b-base';if(g.first==null){g.first=1;g.x=d.x;g.z=d.z}return}
    if(d.t==='bk-ms'){if(S.fini===d.seq)return;if(S.M&&S.M.seq===d.seq){if(!S.M.auth){S.M.lm=S.t;if(d.v!==S.M.rev){var dans=S.M.act.indexOf(S.me)>=0;S.M.rev=d.v;roster(S,S.M,d.ro);if(!dans&&S.M.act.indexOf(S.me)>=0){S.me.x=S.M.court.x+(S.me.team?3:-3);S.me.z=S.M.court.z;tonEquipe(S)}}}return}
      /* deux potes ont lancé en même temps : le premier gagne */
      if(S.M&&S.M.room&&S.M.auth&&d.seq<S.M.seq){try{net.relay({t:'bk-me',seq:S.M.seq,stop:1})}catch(e){}closeMatch(S,S.M)}
      if(S.M)return;S.diff=d.d||2;var c=COURTS[d.c];if(!c||!Array.isArray(d.ro))return;modal(S,null);beginMatch(S,c,d.n,d.ro,false,true,d.seq,d.m,d.v);return}
    var M=S.M;
    if(d.t==='bk-m'&&M&&M.room&&!M.auth&&d.seq===M.seq){M.lm=S.t;M.st=d.st;M.cl=d.cl;M.sc=d.sc;M.fouls=d.fl;M.ftA=d.fa;
      (d.a||[]).forEach(function(q){var a=M.byId[q[0]];if(!a||!a.bot)return;a.tx=q[1];a.tz=q[2];a.ty=q[3];a.tyaw=q[4];a.charging=!!(q[5]&1);a.block=(q[5]&2)?.3:0;a.def=!!(q[5]&4);a.pts=q[6]||0});
      var b=M.ball,h=d.b[6]?M.byId[d.b[6]]:null;if(h===S.me&&S.predT>0)h=null;
      if(h){b.h=h}else if(!(S.predT>0)){b.h=null;var tp=new T.Vector3(d.b[0],d.b[1],d.b[2]);if(b.p.distanceTo(tp)>.8)b.p.copy(tp);else b.p.lerp(tp,.35);b.v.set(d.b[3],d.b[4],d.b[5])}
      (d.pp||[]).forEach(function(q){var a=M.byId[q[0]];if(a)a.pts=q[1]});return}
    if(d.t==='bk-ev'){if(d.tp&&d.tp[0]===S.myId){S.me.x=d.tp[1];S.me.z=d.tp[2];S.me.vx=S.me.vz=0}if(d.x&&M&&M.room)S.C.pop(d.x,d.c);if(d.sw!=null&&S.hoops[d.sw])S.hoops[d.sw].sw=.55;return}
    if(d.t==='bk-me'&&M&&M.room&&!M.auth&&d.seq===M.seq){if(d.stop){closeMatch(S,M);return}S.fini=d.seq;M.sc=d.sc;M.st='over';S.C.pop(d.w<0?'ÉGALITÉ !':TEAMN[d.w].toUpperCase()+' GAGNENT !',d.w<0?'#f1ece2':TEAMH[d.w]);finish(S,M,d.w);setTimeout(function(){if(S.M===M)closeMatch(S,M)},5000);return}
    if(d.t==='bk-a'&&M&&M.auth&&M.room){var a=M.byId[id];if(!a)return;var b2=M.ball;
      if(d.k==='shot'&&b2.h===a){doShot(S,M,a,new T.Vector3(d.p[0],d.p[1],d.p[2]),new T.Vector3(d.v[0],d.v[1],d.v[2]),{three:d.th,ft:d.ft,from:d.fr});if(d.ft&&M.ft){M.ft.fly=true;M.ft.t=0}}
      if(d.k==='pass'&&b2.h===a){var to=M.byId[d.to];if(to&&to.team===a.team)doPass(S,M,a,to)}
      if(d.k==='steal')steal(S,M,a)}}
  function netSend(S,dt){if(!S.room)return;var a=S.me;S.sendT=(S.sendT||0)-dt;if(S.sendT<=0){S.sendT=.1;var fb=S.fb,hb=!!(fb&&fb.h===a);try{net.relay({t:'bk-p',k:BALLS.indexOf(BBY[a.skin]),b:fb&&!hb&&Math.hypot(fb.p.x-a.x,fb.p.z-a.z)<40?[+fb.p.x.toFixed(2),+fb.p.y.toFixed(2),+fb.p.z.toFixed(2)]:0,x:+a.x.toFixed(2),z:+a.z.toFixed(2),y:+a.y.toFixed(2),r:+a.yaw.toFixed(2),f:(a.charging?1:0)|(a.sit?2:0)|(hb?4:0)|(a.block>0?8:0)})}catch(e){}}
    var M=S.M;
    if(M&&M.room&&!M.auth&&S.t-M.lm>7){S.C.pop('Le match s\'est arrêté','#f1ece2','30px');closeMatch(S,M);return}
    if(M&&M.room&&M.auth&&M.st!=='over'){M.anT=(M.anT||0)-dt;if(M.anT<=0){M.anT=2;effectif(S,M);annonce(S,M)}}
    if(M&&M.room&&M.auth){S.mT=(S.mT||0)-dt;if(S.mT<=0){S.mT=.08;var b=M.ball;
      try{net.relay({t:'bk-m',seq:M.seq,fa:M.st==='ft'&&M.ft?M.ft.a.id:'',st:M.st,cl:+M.cl.toFixed(1),sc:M.sc,fl:M.fouls,b:[+b.p.x.toFixed(2),+b.p.y.toFixed(2),+b.p.z.toFixed(2),+b.v.x.toFixed(2),+b.v.y.toFixed(2),+b.v.z.toFixed(2),b.h?b.h.id:''],
        a:M.act.filter(function(q){return q.bot}).map(function(q){return [q.id,+q.x.toFixed(2),+q.z.toFixed(2),+q.y.toFixed(2),+q.yaw.toFixed(2),(q.charging?1:0)|(q.block>0?2:0)|(q.def?4:0),q.pts]}),pp:M.act.filter(function(q){return !q.bot}).map(function(q){return [q.id,q.pts]})})}catch(e){}}}}
  var BV=new T.Vector3();
  function ghostsStep(S,dt){var ids=(net&&net.players||[]).map(function(p){return p.id});Object.keys(S.gh).forEach(function(id){var g=S.gh[id];
      if(S.room&&ids.indexOf(id)<0&&!(S.M&&S.M.byId[id])){delActor(S,g);delete S.gh[id];return}
      var k=Math.min(1,dt*12);g.x+=(g.tx-g.x)*k;g.z+=(g.tz-g.z)*k;g.y=g.ty||0;var dy=(g.tyaw||0)-g.yaw;g.yaw+=Math.atan2(Math.sin(dy),Math.cos(dy))*k;g.sit=g.sitF?{}:null;
      var inM=S.M&&S.M.byId[id],hb=inM?S.M.ball.h===g:g.hb;if(!inM&&(g.hb||g.fb)){if(!g.ball){g.ball=mkBall(S,g.bs);if(g.fb)g.ball.p.fromArray(g.fb)}if(g.ball.skin!==g.bs)setSkin(S,g.ball,g.bs);if(g.hb)handBall(S,g,g.ball,dt);else{g.ball.m.rotation.x+=dt*4*Math.min(1,g.ball.p.distanceTo(BV.fromArray(g.fb))*4);g.ball.p.lerp(BV,Math.min(1,dt*14))}ballDraw(S,g.ball,dt)}else if(g.ball){delBall(S,g.ball);g.ball=null}
      pose(S,g,dt,hb)})}

  /* ---------------- toi : déplacements, caméra libre, visée ---------------- */
  function myBall(S){if(S.M){return S.M.ball.h===S.me?S.M.ball:null}return S.fb&&S.fb.h===S.me?S.fb:null}
  function meStep(S,C,dt){var a=S.me,k=C.keys,M=S.M;a.cool=Math.max(0,a.cool-dt);a.block=Math.max(0,(a.block||0)-dt);
    if(a.sit){a.vx=a.vz=0;a.x=a.sit.x;a.z=a.sit.z;a.y=a.sit.y-.5;a.yaw=a.sit.yaw;return}
    var frozen=S.ui||(M&&M.st==='over')||(M&&M.st==='ft');
    var f=frozen?0:((k.KeyW||k.KeyZ||k.ArrowUp)?1:0)-((k.KeyS||k.ArrowDown)?1:0),st=frozen?0:((k.KeyD||k.ArrowRight)?1:0)-((k.KeyA||k.KeyQ||k.ArrowLeft)?1:0);
    var cf=fwdOf(S.cy),cr=[-cf[1],cf[0]],ix=cf[0]*f+cr[0]*st,iz=cf[1]*f+cr[1]*st,il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il}
    var sprint=(k.ShiftLeft||k.ShiftRight),hb=!!myBall(S),vmax=a.charging?1.2:sprint?(hb?7:7.8):(hb?4.8:5.2),kk=Math.min(1,dt*(a.y>.01?2.5:(il?11:9)));
    a.vx+=(ix*vmax-a.vx)*kk;a.vz+=(iz*vmax-a.vz)*kk;var q=pushOut(S,a.x+a.vx*dt,a.z+a.vz*dt,.38);a.x=q[0];a.z=q[1];
    if(a.charging&&S.tgt)face(a,S.tgt.x-a.x,S.tgt.z-a.z);else if(a.charging)face(a,cf[0],cf[1]);else if(Math.hypot(a.vx,a.vz)>.4)face(a,a.vx,a.vz);
    physA(S,a,dt);if(a.charging){a.pw+=S.pwDir*dt*1.05;if(a.pw>=1){a.pw=1;S.pwDir=-1}if(a.pw<=0){a.pw=0;S.pwDir=1}}}
  function insideBox(S,p){for(var i=0;i<S.box.length;i++){var b=S.box[i];if(b[5])continue;if(p.x>b[0]-.12&&p.x<b[2]+.12&&p.z>b[1]-.12&&p.z<b[3]+.12&&p.y<b[4]+.12)return true}return false}
  function camStep(S,C,dt){var a=S.me,cf=fwdOf(S.cy),r=[-cf[1],cf[0]],cp=S.cp,ch=a.charging?1:0;S.chK=(S.chK||0)+(ch-(S.chK||0))*Math.min(1,dt*6);var D=a.sit?5.6:4.5-S.chK*.6,sh=.42+S.chK*.45,base=new T.Vector3(a.x+r[0]*sh,a.y+1.55,a.z+r[1]*sh),dir=new T.Vector3(-cf[0]*Math.cos(cp),Math.sin(cp),-cf[1]*Math.cos(cp)),d=D,p=new T.Vector3();
    for(var s=.35;s<=D;s+=.15){p.copy(base).addScaledVector(dir,s);if(p.y<.2||insideBox(S,p)||(inArena(a.x,a.z)&&!inArena(p.x,p.z,-.4))||(inArena(a.x,a.z)&&p.y>ARENA.h-2)){d=Math.max(.5,s-.3);break}}
    /* la caméra se rapproche tout de suite d'un mur mais recule en douceur ; collée au joueur, on le cache */
    S.camD=S.camD==null||d<S.camD?d:S.camD+(d-S.camD)*Math.min(1,dt*5);d=S.camD;a.p.g.visible=d>.95;
    var cam=base.clone().addScaledVector(dir,d);if(!S.camInit){C.cam.position.copy(cam);S.camInit=1}C.cam.position.lerp(cam,Math.min(1,dt*16));C.cam.lookAt(base.clone().addScaledVector(dir,-6));
    /* les ombres suivent par pas de 6 m : elles ne tremblent plus quand on marche */
    if(S.sx==null||Math.hypot(a.x-S.sx,a.z-S.sz)>6){S.sx=a.x;S.sz=a.z;M3.follow(S,a.x,a.z)}}
  /* panier visé : le plus proche dans la direction de la caméra (en match : celui de ton équipe) */
  function pickTarget(S){var a=S.me,M=S.M;if(M&&M.act.indexOf(a)>=0){if(M.st==='ft'&&M.ft)return M.ft.H;return M.atk[a.team]}
    var cf=fwdOf(S.cy),best=null,bs=1e9;S.hoops.forEach(function(H){var dx=H.x-a.x,dz=H.z-a.z,d=Math.hypot(dx,dz);if(d>15||d<.4)return;if((a.x-H.x)*H.nx+(a.z-H.z)*H.nz<.2)return;var ang=Math.acos(K.clamp((dx*cf[0]+dz*cf[1])/d,-1,1));if(ang>.8)return;var s=ang*8+d*.3;if(s<bs){bs=s;best=H}});return best}
  function shotNow(S){var a=S.me,f=fwdOf(a.yaw),from=new T.Vector3(a.x+f[0]*.18,a.y+2.05+(a.y<.01?.15:0),a.z+f[1]*.18),H=S.tgt;
    if(H){var d=Math.hypot(H.x-a.x,H.z-a.z),e=errOf(a.pw,d,true);return {from:from,v:shotVel(from.x,from.y,from.z,H,1+e).v,d:d,H:H,perfect:e===0}}
    var cf=fwdOf(S.cy),pl=K.clamp(.75-S.cp*.7,.15,1.1),sp=5+a.pw*9;return {from:from,v:new T.Vector3(cf[0]*Math.cos(pl)*sp,Math.sin(pl)*sp,cf[1]*Math.cos(pl)*sp),d:0,H:null}}
  function aimStep(S,dt){var a=S.me,hb=myBall(S),old=S.tgt;S.tgt=hb&&!S.ui?pickTarget(S):null;if(old!==S.tgt){if(old)old.rim.emissive.setHex(0);if(S.tgt)S.tgt.rim.emissive.setHex(0x6a5200)}
    var gz=S.U.gauge;if(!a.charging||!hb){S.pv.visible=false;gz.hidden=true;if(!hb)a.charging=false;return}
    var sh=shotNow(S),pos=S.pv.geometry.attributes.position,n=pos.count,tt=sh.H?Math.max(.35,(sh.v.y+Math.sqrt(Math.max(0,sh.v.y*sh.v.y-2*G*(sh.H.rh-sh.from.y))))/G):1.1,lim=tt*.58;
    for(var i=0;i<n;i++){var t=lim*(i+1)/n;pos.setXYZ(i,sh.from.x+sh.v.x*t,sh.from.y+sh.v.y*t-.5*G*t*t,sh.from.z+sh.v.z*t)}pos.needsUpdate=true;S.pv.geometry.computeBoundingSphere();S.pv.visible=true;S.pv.material.color.setHex(sh.perfect?0x8dffc0:0xffffff);
    gz.hidden=false;var zi=gz.firstChild,mk=gz.lastChild;if(sh.H){var sw=sweetOf(sh.d),tol=tolOf(sh.d,true);zi.style.display='';zi.style.bottom=((sw-tol)*100)+'%';zi.style.height=(tol*200)+'%'}else zi.style.display='none';mk.style.bottom='calc('+(a.pw*100)+'% - 2px)'}
  function startCharge(S){var a=S.me;if(S.ui||a.sit||a.charging||!myBall(S))return;if(S.M&&S.M.st!=='play'&&!isFT(S.M,a))return;a.charging=true;a.pw=0;S.pwDir=1}
  function release(S){var a=S.me;if(!a.charging)return;var b=myBall(S);a.charging=false;if(!b)return;var sh=shotNow(S),M=S.M,ft=!!(M&&M.st==='ft');
    if(M){var cn=contest(S,M,a);if(cn)sh.v.multiplyScalar(1+gauss()*cn)}var three=M?sh.d>M.court.tp:sh.d>6.6;
    if(M&&!M.auth){try{net.relay({t:'bk-a',k:'shot',p:[sh.from.x,sh.from.y,sh.from.z],v:[sh.v.x,sh.v.y,sh.v.z],th:three,ft:ft,fr:sh.d})}catch(e){}S.predT=.6}
    doShot(S,M,a,sh.from,sh.v,{three:three,ft:ft,from:sh.d});if(M&&ft&&M.auth&&M.ft){M.ft.fly=true;M.ft.t=0}
    if(!ft)doJump(S,a);if(sh.perfect)S.C.pop('Tir parfait','#3fe09a','28px')}
  function passMe(S){var M=S.M,a=S.me;if(!M||M.ball.h!==a||a.charging||M.st!=='play')return;var to=mateFor(S,M,a,S.cy);if(!to){S.C.pop('Pas de coéquipier','#f1ece2','26px');return}
    face(a,to.x-a.x,to.z-a.z);a.yaw=Math.atan2(-(to.x-a.x),-(to.z-a.z));if(!M.auth){try{net.relay({t:'bk-a',k:'pass',to:to.id})}catch(e){}S.predT=.5}doPass(S,M,a,to)}
  function stealMe(S){var M=S.M,a=S.me;if(a.sit||S.ui)return;a.block=.45;if(!M){if(a.y<.01)doJump(S,a);return}
    var b=M.ball;if(b.sh&&!b.h&&b.sh.by.team!==a.team&&Math.hypot(b.p.x-a.x,b.p.z-a.z)<3.2){doJump(S,a);return}
    if(M.auth)steal(S,M,a);else{try{net.relay({t:'bk-a',k:'steal'})}catch(e){}}}
  /* ballon perso de la balade : on le ramasse par terre, il rebondit partout */
  function freeStep(S,dt){var b=S.fb;if(!b)return;var a=S.me;
    if(b.h===a){handBall(S,a,b,dt)}else{if(b.sh)b.sh.t+=dt;ballStep(S,b,dt,function(H){freeScore(S,H)});
      var d=Math.hypot(b.p.x-a.x,b.p.z-a.z);if(d<.8&&b.p.y<a.y+2.3&&!(b.sh&&b.sh.t<.35)&&!a.sit){b.h=a;b.sh=null;K.sfx('pickup')}}
    ballDraw(S,b,dt)}
  function freeScore(S,H){var b=S.fb;if(!b.sh||b.sh.by!==S.me)return;var d=b.sh.from||0;b.sh=null;H.sw=.55;if(H.court===COURTS[0])S.cheerT=1.6;
    if(H.cool>0){S.C.pop('PANIER ! (ce panier recharge : '+Math.ceil(H.cool)+' s)','#f1ece2','28px');K.sfx('hit');return}
    if(H.kind==='mini'){var n=3+(d>5?2:0);H.cool=20;K.sfx('win');S.C.pop(d>5?'DE LOIN !':'PANIER !','#f3c623');gain(S,n,d>5?'panier de loin':'mini-panier')}
    else{H.cool=6;K.sfx('win');var th=d>(H.court?H.court.tp:6.75);S.C.pop(th?'3 POINTS !':'PANIER !','#f1ece2');gain(S,th?2:1,'')}}
  function interact(S){var a=S.me;if(S.ui){modal(S,null);return}if(a.sit){var s=a.sit;s.taken=false;a.sit=null;a.x=s.out[0];a.z=s.out[1];var q=pushOut(S,a.x,a.z,.4);a.x=q[0];a.z=q[1];a.y=0;return}
    var it=near(S);if(!it){S.C.pop('Rien à faire ici','#f1ece2','24px');return}
    if(it.k==='shop')openShop(S);else if(it.k==='pad'){if(S.M)S.C.pop('Un match est déjà en cours','#f1ece2','26px');else openMenu(S,it.c)}
    else if(it.k==='seat'){if(myBall(S)&&S.fb){S.fb.h=null;S.fb.p.set(a.x,BR,a.z)}it.s.taken=true;a.sit=it.s;a.charging=false}
    else if(it.k==='ball'){if(!S.fb)return;S.fb.h=a;S.fb.sh=null;K.sfx('pickup');S.C.pop('Nouveau ballon','#f1ece2','26px')}}
  function near(S){var a=S.me;if(Math.hypot(a.x-SHOP.x,a.z-(SHOP.z+2.4))<3.2)return {k:'shop',t:'<kbd>E</kbd> Boutique du ballon'};
    for(var i=0;i<COURTS.length;i++){var c=COURTS[i];if(Math.hypot(a.x-c.pad[0],a.z-c.pad[1])<1.4)return {k:'pad',c:c,t:'<kbd>E</kbd> Lancer un match · '+esc(c.n)}}
    if(!S.M&&S.fb&&S.fb.h!==a){for(i=0;i<S.racks.length;i++)if(Math.hypot(a.x-S.racks[i][0],a.z-S.racks[i][1])<2.2)return {k:'ball',t:'<kbd>E</kbd> Prendre un ballon'}}
    if(inArena(a.x,a.z)&&!S.M){var bs=null,bd=2.6;S.seats.forEach(function(s){if(s.taken)return;var d=Math.hypot(s.x-a.x,s.z-a.z);if(d<bd){bd=d;bs=s}});if(bs)return {k:'seat',s:bs,t:'<kbd>E</kbd> S\'asseoir pour regarder'}}
    if(!S.M&&S.fb&&S.fb.h!==a&&Math.hypot(S.fb.p.x-a.x,S.fb.p.z-a.z)>12)return {k:'ball',t:'<kbd>E</kbd> Récupérer ton ballon'};return null}
  function tipStep(S){var a=S.me,M=S.M,h='';if(S.ui){tip(S,'');return}
    if(a.sit)h='<kbd>E</kbd> ou <kbd>Espace</kbd> se lever';
    else if(isFT(M,a))h='Lancer franc · maintiens le clic, relâche dans la zone verte';
    else if(M&&M.ball.h===a)h=a.charging?'Relâche dans la zone verte':'<kbd>Clic</kbd> tir · <kbd>R</kbd>/clic droit passe · <kbd>Maj</kbd> sprint';
    else if(M&&M.ball.h&&M.ball.h.team!==a.team&&a.team>=0)h='<kbd>F</kbd> voler la balle (de face !) · <kbd>Espace</kbd> sauter pour contrer';
    else{var it=near(S);if(it)h=it.t;else if(!M&&S.tgt&&!a.charging)h='<kbd>Clic</kbd> maintenu : tirer';}
    tip(S,h)}
  function boardStep(S){var M=S.M,u=S.U.board;if(!M){if(!u.hidden)u.hidden=true;return}u.hidden=false;var cl=Math.max(0,Math.ceil(M.cl)),me=S.me;
    var h='<span class="t0">BLEUS '+M.sc[0]+'<small>fautes '+M.fouls[0]+'</small></span><span class="cl">'+Math.floor(cl/60)+':'+('0'+cl%60).slice(-2)+'<small>'+(M.st==='ft'?'lancers francs':M.st==='dead'?'remise en jeu':M.st==='tip'?'entre-deux':M.st==='over'?'terminé':M.n+' c. '+M.n)+'</small></span><span class="t1">'+M.sc[1]+' ROUGES<small>fautes '+M.fouls[1]+'</small></span>';
    if(u.innerHTML!==h)u.innerHTML=h}
  function crowdPut(S,t){var c=S.crowd,m=new T.Matrix4();c.list.forEach(function(s,i){var up=S.cheerT>0?Math.abs(Math.sin(t*9+c.ph[i]))*.3:0;c.b.setMatrixAt(i,m.makeTranslation(s.x,s.y+.27+up,s.z));c.h.setMatrixAt(i,m.makeTranslation(s.x,s.y+.68+up,s.z));c.c.setMatrixAt(i,m.makeTranslation(s.x,s.y+.695+up,s.z))});[c.b,c.h,c.c].forEach(function(x){x.instanceMatrix.needsUpdate=true})}
  function crowdStep(S,dt){var c=S.crowd;if(!c)return;S.cheerT=Math.max(0,(S.cheerT||0)-dt);if(S.cheerT<=0&&!c.was)return;c.was=S.cheerT>0;crowdPut(S,performance.now()/1000)}
  function hoopsStep(S,dt){S.hoops.forEach(function(H){if(H.sw>0){H.sw-=dt;H.net.scale.y=1+Math.sin(H.sw*28)*.22*H.sw/.55}else if(H.net.scale.y!==1)H.net.scale.y=1;
      if(H.cool>0)H.cool-=dt;if(H.lamp){var pr=H.cool<=0;if(H.pret!==pr){H.pret=pr;H.lamp.material.color.setHex(pr?0x3fe09a:0x8a8f9a)}}});
    S.U.map&&(S.mapT=(S.mapT||0)-dt);if(S.mapT<=0){S.mapT=.15;mapDraw(S)}}
  function spawnSpot(i){var a=(i||0)*.9+1.2;return [Math.cos(a)*8,Math.sin(a)*8+1]}

  function pas(S,C,dt){if(!S.me)return;S.predT=Math.max(0,(S.predT||0)-dt);
    meStep(S,C,dt);aimStep(S,dt);
    if(S.M)matchStep(S,S.M,dt);
    freeStep(S,dt);
    if(S.ex){matchStep(S,S.ex,dt)}else{S.exT-=dt;if(S.exT<=0&&!(S.M&&S.M.court===COURTS[0])){S.exT=1e9;startExhib(S)}}
    pose(S,S.me,dt,!!myBall(S));ghostsStep(S,dt);hoopsStep(S,dt);crowdStep(S,dt);
    if(S.jet&&Math.hypot(S.me.x,S.me.z)<45)jets(S,S.t);
    camStep(S,C,dt);netSend(S,dt);
    S.tipT=(S.tipT||0)-dt;if(S.tipT<=0){S.tipT=.12;tipStep(S);boardStep(S)}
    S.jbTT=(S.jbTT||0)-dt;if(S.jbTT<=0){S.jbTT=.5;jbDraw(S)}}

  /* ---------------- déclaration du jeu ---------------- */
  PP.mini({id:'hoops',three:true,fov:62,ownOnline:true,libre:true,recKey:function(){return 'pts'},
    intro:function(m){return 'Une ville entière pour jouer au basket ! Balade-toi, ramasse ton ballon, vise les <b>mini-paniers</b> pour gagner des zgegcoins, et dépense-les à la <b>Boutique du ballon</b> (nouveaux ballons, précision, grip, détente).<br>Sur chaque terrain, le rond jaune <b>« Jouer »</b> lance un match de 1 c. 1 à 4 c. 4 contre des robots : sorties, fautes, lancers francs, contres. Au <b>Palais</b>, des robots jouent en continu : assieds-toi dans les gradins pour les regarder.'+
      (m==='online'?'<br><br><b>En salon</b> : tout le monde est dans la même ville. Va sur un rond jaune pour lancer un match : entre vous, ou tous ensemble contre les robots. Un pote peut arriver à tout moment, il prend la place d\'un robot.':'')+'<br><i>Clique dans le jeu pour capturer la souris (caméra libre), Échap pour la libérer.</i>'},
    keys:'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> bouger · <kbd>Maj</kbd> sprint · <kbd>Espace</kbd> sauter · souris : caméra · clic maintenu (ou <kbd>J</kbd>) : tirer, relâche dans la zone verte · <kbd>R</kbd> / clic droit : passe · <kbd>F</kbd> voler / contrer · <kbd>E</kbd> interagir',
    init:function(S,C){C.cam.near=.2;C.cam.far=420;C.cam.updateProjectionMatrix();if(C.R)C.R.toneMappingExposure=1.16;S.box=[];S.hoops=[];S.racks=[];S.seats=[];S.gh={};S.C=C;S.diff=S.diff||2;world(S);mapBase(S);ui(S,C);
      S.room=!!(S.mode==='online'&&S.live&&net&&net.inRoom());S.myId=S.room?net.me.id:'me';var sp=S.room?spawnSpot(net.slot(net.me.id)):[0,8];
      S.me=mkActor(S,{id:S.myId,kind:'me',x:sp[0],z:sp[1]});S.me.skin=sv().e;S.cy=0;S.cp=.3;S.pwDir=1;S.M=null;S.ex=null;S.exT=S.live?.5:1e9;
      S.fb=mkBall(S,S.me.skin);S.fb.p.set(sp[0],BR,sp[1]-1.7);
      var pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(22*3),3));S.pv=new T.Points(pg,new T.PointsMaterial({color:0xffffff,size:.1,transparent:true,opacity:.6,depthWrite:false}));S.pv.visible=false;S.pv.frustumCulled=false;S.scene.add(S.pv);
      C.cam.position.set(sp[0]+3,4,sp[1]+7);C.cam.lookAt(0,1,-20);A.cur=S;S.camInit=0;
      if(S.room)C.listen(function(m,from){onNet(S,m,from)});pose(S,S.me,0,false)},
    hud:function(S){if(!S.me)return '';var M=S.M;if(M)return '<span>Match <b>'+M.n+' c. '+M.n+'</b> · '+esc(M.court.n)+'</span><span>Tes points <b>'+S.me.pts+'</b></span>';
      return '<span>Balade libre</span>'+(S.room?'<span>Salon <b>'+((net.players||[]).length)+'</b> joueurs</span>':'')},
    step:pas,
    key:function(S,k,down,C){if(!S.me)return;
      if(k==='Escape'&&down&&S.ui){modal(S,null);return}if(S.ui){if(down&&k==='KeyE')modal(S,null);return}
      if(k==='KeyJ'){if(down)startCharge(S);else release(S);return}if(!down)return;
      if(k==='Space'){if(S.me.sit)interact(S);else{doJump(S,S.me);if(S.M&&S.M.ball.h&&S.M.ball.h.team!==S.me.team)S.me.block=.5}}
      if(k==='KeyE')interact(S);if(k==='KeyR')passMe(S);if(k==='KeyF')stealMe(S)},
    mouse:function(S,t,x,y,C,e){if(!S.me)return;var lk=document.pointerLockElement===C.cv;
      if(!DESK){if(t==='down'){S.tch=[x,y]}else if(t==='move'&&S.tch){S.cy-=(x-S.tch[0])*.006;S.cp=K.clamp(S.cp+(y-S.tch[1])*.004,-.35,1.1);S.tch=[x,y]}else if(t==='up')S.tch=null;return}
      if(!lk||S.ui)return;var btn=e&&e.button;if(t==='down'){if(btn===2)passMe(S);else if(btn===0||btn==null)startCharge(S)}if(t==='up'&&(btn===0||btn==null))release(S)},
    close:function(S){A.cur=null;if(A.ui)A.ui.hidden=true;if(S&&S.U)modal(S,null)}});
  document.addEventListener('mousemove',function(e){var S=A.cur;if(!S||!S.C||!S.C.running||S.over||S.ui||PP.cur()!=='hoops'||document.pointerLockElement!==S.C.cv)return;var k=.0024*(PP.settings&&PP.settings.sens?PP.settings.sens/100:1);S.cy-=e.movementX*k;S.cp=K.clamp(S.cp+e.movementY*k,-.35,1.1)});
  /* boutique centrale (shop.js) : même sauvegarde PP.text('bk-save') */
  PP.bkShop={balls:BALLS,ups:UPS,icon:ballIcon};
  PP._bk=function(){return A.cur};PP._bkD={pas:pas,charge:startCharge,release:release,interact:interact,shop:openShop,menu:openMenu,match:startMatch,courts:COURTS,pass:passMe,steal:stealMe,near:near};
})();

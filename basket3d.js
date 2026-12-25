/* Pixel Pause — Basket 3D, refait en monde ouvert (v2, remplace l'ancien Basket 3D d'arcade4.js).
   - Une petite ville à parcourir : le Palais (salle couverte avec gradins), deux terrains dehors (Playground et parc),
     des mini-paniers un peu partout qui rapportent des zgegcoins, une boutique pour améliorer son ballon.
   - Le ballon est un vrai objet : il rebondit, roule, se ramasse par terre ; on dribble, on saute, on tire avec une
     courbe de visée légère (on n'en voit que le début), on contre, on vole la balle.
   - Matchs de 1 contre 1 à 4 contre 4 contre des robots sur chaque terrain (touche E sur le rond « Jouer »),
     avec sorties, fautes et lancers francs. En salon, le chef lance un match avec tout le salon (robots pour compléter).
   - Achats (ballons, améliorations) sauvegardés sur le compte : PP.text('bk-save').
   - Dans le Palais, des robots jouent en continu : on peut s'asseoir dans les gradins pour regarder (E). */
(function(){
  'use strict';
  var K=PP.MJ,M3=PP.M3,T=window.THREE;if(!K||!M3||!T)return;
  var net=PP.net,esc=PP.esc||function(s){return String(s)};
  var RED=0xe2361b,YEL=0xf3c623,BLU=0x3fa9ff,INK=0x141210,CR=0xf1ece2,GRN=0x3fe09a,WOOD=0x8a5a3a;
  var TEAMC=[0x2f6bff,0xe2361b],TEAMH=['#2f6bff','#e2361b'],TEAMN=['Bleus','Rouges'];
  var G=9.8,BR=.12,RIM=.23,RH=3.05,DUR=180,CAP=400,WB=112,PH=1.0;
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
    o.day.n+=n;save(o);PP.store('zg',coins()+n);try{PP.zg&&PP.zg.refresh()}catch(e){}S.coinFx=1;if(why)S.C.pop('+'+n+' zgegcoins · '+why,'#f3c623','30px');return n}
  function earnedToday(){var o=sv();return o.day.d===today()?o.day.n:0}

  /* ---------------- textures ---------------- */
  function cvTex(w,h,fn,rep){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
  function noise(g,w,h,cols,n,s){for(var i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(Math.random()*w,Math.random()*h,s,s)}}
  var TX={};
  function tex(k){if(TX[k])return TX[k];var t;
    if(k==='grass')t=cvTex(256,256,function(g,w,h){g.fillStyle='#78a85e';g.fillRect(0,0,w,h);noise(g,w,h,['#6c9c52','#86b66a','#719f57','#8dbb70'],2600,3)},[60,60]);
    if(k==='asph')t=cvTex(256,256,function(g,w,h){g.fillStyle='#55555c';g.fillRect(0,0,w,h);noise(g,w,h,['#4a4a50','#606068','#5a5a61','#47474d'],4000,2)},[1,1]);
    if(k==='pave')t=cvTex(256,256,function(g,w,h){g.fillStyle='#cfc4ab';g.fillRect(0,0,w,h);g.strokeStyle='#b4a88e';g.lineWidth=3;for(var y=0;y<h;y+=32){for(var x=(y/32%2)*24;x<w+48;x+=48)g.strokeRect(x,y,48,32)}noise(g,w,h,['#c4b89e','#d8cdb4'],900,2)},[1,1]);
    if(k==='parq')t=cvTex(512,512,function(g,w,h){for(var i=0;i<16;i++){g.fillStyle=['#c98d4f','#bf8446','#d29757','#c48a4c'][i%4];g.fillRect(0,i*32,w,32);g.fillStyle='rgba(0,0,0,.07)';g.fillRect(0,i*32,w,2);for(var j=0;j<4;j++){g.fillRect(((i*97+j*131)%w),i*32,2,32)}}},[1,1]);
    if(k==='brick')t=cvTex(256,256,function(g,w,h){g.fillStyle='#8c8072';g.fillRect(0,0,w,h);for(var y=0;y<h;y+=16)for(var x=-(y/16%2)*16;x<w;x+=32){g.fillStyle=['#a0472f','#954129','#aa5236','#8e3c26'][(x*7+y*3)%4&3];g.fillRect(x+1,y+1,30,14)}},[1,1]);
    if(k==='fence')t=cvTex(64,64,function(g,w,h){g.clearRect(0,0,w,h);g.strokeStyle='rgba(60,64,70,.9)';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.stroke()},[1,1]);
    if(k==='roof')t=cvTex(128,128,function(g,w,h){g.fillStyle='#6a6a72';g.fillRect(0,0,w,h);g.fillStyle='#5c5c63';for(var y=0;y<h;y+=16)g.fillRect(0,y,w,3)},[1,1]);
    if(k==='seat')t=cvTex(64,64,function(g,w,h){g.fillStyle='#2a5bd7';g.fillRect(0,0,w,h);g.fillStyle='#1e47b0';g.fillRect(0,48,w,16)},[1,1]);
    TX[k]=t;return t}
  function texM(k,rx,ry,o){var t=tex(k).clone();t.needsUpdate=true;t.repeat.set(rx,ry);t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshStandardMaterial(Object.assign({map:t,roughness:.9},o||{}))}
  /* terrain avec toutes ses lignes (raquettes, cercles, ligne à 3 points) */
  function courtTex(c,st){var P=36,m=1.4,W=Math.round((c.L+2*m)*P),H=Math.round((c.W+2*m)*P);
    return cvTex(W,H,function(g){var x0=m*P,y0=m*P,cw=c.L*P,ch=c.W*P,cy=y0+ch/2;
      g.fillStyle=st.out;g.fillRect(0,0,W,H);if(!st.wood)noise(g,W,H,['rgba(0,0,0,.06)','rgba(255,255,255,.05)'],6000,2);
      if(st.wood){for(var i=0;i<cw/18;i++){g.fillStyle=['#d79a5a','#cf9150','#dca262','#d3964f'][i%4];g.fillRect(x0+i*18,y0,18,ch)}g.fillStyle='rgba(0,0,0,.05)';for(var yy=y0;yy<y0+ch;yy+=90)g.fillRect(x0,yy,cw,2)}
      else{g.fillStyle=st.in;g.fillRect(x0,y0,cw,ch);noise(g,W,H,['rgba(0,0,0,.05)'],3000,2)}
      g.fillStyle=st.key;[0,1].forEach(function(s){var kx=s?x0+cw-5.8*P:x0;g.fillRect(kx,cy-2.45*P,5.8*P,4.9*P)});
      g.beginPath();g.arc(x0+cw/2,cy,1.8*P,0,7);g.fillStyle=st.key;g.fill();
      g.strokeStyle=st.line;g.lineWidth=4;g.strokeRect(x0,y0,cw,ch);g.beginPath();g.moveTo(x0+cw/2,y0);g.lineTo(x0+cw/2,y0+ch);g.stroke();g.beginPath();g.arc(x0+cw/2,cy,1.8*P,0,7);g.stroke();
      [0,1].forEach(function(s){var sg=s?-1:1,bx=s?x0+cw:x0,hx=bx+sg*1.575*P,kx=s?x0+cw-5.8*P:x0;g.strokeRect(kx,cy-2.45*P,5.8*P,4.9*P);
        g.beginPath();g.arc(bx+sg*5.8*P,cy,1.8*P,0,7);g.stroke();g.beginPath();g.arc(hx,cy,1.25*P,s?Math.PI/2:-Math.PI/2,s?Math.PI*1.5:Math.PI/2);g.stroke();
        var zc=c.W/2-.9,a=Math.asin(Math.min(1,zc/c.tp)),lx=1.575+c.tp*Math.cos(a);g.beginPath();g.moveTo(bx,cy-zc*P);g.lineTo(bx+sg*lx*P,cy-zc*P);g.moveTo(bx,cy+zc*P);g.lineTo(bx+sg*lx*P,cy+zc*P);g.stroke();
        g.beginPath();if(s)g.arc(hx,cy,c.tp*P,Math.PI-a,Math.PI+a);else g.arc(hx,cy,c.tp*P,-a,a);g.stroke()});
      g.save();g.translate(x0+cw/2,cy);g.font='400 '+Math.round(1.1*P)+'px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=st.logo;g.fillText(st.txt||'PIXEL PAUSE',0,0);g.restore();
      if(st.side){g.font='400 '+Math.round(.8*P)+'px Anton, Impact, sans-serif';g.fillStyle=st.line;g.textAlign='center';g.fillText(st.side,x0+cw/2,y0-.45*P)}})}
  /* ballons : couleur de base + coutures */
  function ballCanvas(sk,w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');
    if(sk.c==='tri'){['#2f5fd0','#f4f1ea','#e2361b'].forEach(function(col,i){g.fillStyle=col;g.fillRect(i*w/3,0,w/3+1,h)})}
    else if(sk.c==='lave'){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ff9a2a');gr.addColorStop(.5,'#e2361b');gr.addColorStop(1,'#7a1205');g.fillStyle=gr;g.fillRect(0,0,w,h);g.strokeStyle='rgba(40,8,0,.55)';g.lineWidth=2;for(var i=0;i<26;i++){g.beginPath();var x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(var j=0;j<4;j++){x+=Math.random()*20-10;y+=Math.random()*14-7;g.lineTo(x,y)}g.stroke()}}
    else if(sk.c==='gal'){g.fillStyle='#1b1240';g.fillRect(0,0,w,h);for(var k=0;k<5;k++){var rg=g.createRadialGradient(Math.random()*w,Math.random()*h,2,Math.random()*w,Math.random()*h,w*.3);rg.addColorStop(0,'rgba(164,107,255,.6)');rg.addColorStop(1,'rgba(164,107,255,0)');g.fillStyle=rg;g.fillRect(0,0,w,h)}g.fillStyle='#fff';for(k=0;k<90;k++)g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}
    else if(sk.c==='past'){g.fillStyle='#3f9a4a';g.fillRect(0,0,w,h);g.fillStyle='#1f5a2a';for(var pa=0;pa<8;pa++){g.beginPath();for(var py=0;py<=h;py+=4)g[py?'lineTo':'moveTo'](pa*w/8+Math.sin(py/h*14+pa)*w*.012,py);for(py=h;py>=0;py-=4)g.lineTo(pa*w/8+w*.05+Math.sin(py/h*11+pa*2)*w*.014,py);g.fill()}}
    else if(sk.c==='zeb'){g.fillStyle='#f4f1ea';g.fillRect(0,0,w,h);g.strokeStyle='#17120e';for(var z=0;z<14;z++){g.lineWidth=w*(.018+z%3*.006);g.beginPath();g.moveTo(z*w/14,0);g.bezierCurveTo(z*w/14+w*.06,h*.33,z*w/14-w*.06,h*.66,z*w/14+w*.02,h);g.stroke()}}
    else if(sk.c==='pix'){var pc=['#ff6fb5','#ffd23a','#3fa9ff','#3fe09a','#a46bff','#ff8a1e'],pn=16;for(var pi=0;pi<pn*2;pi++)for(var pj=0;pj<pn;pj++){g.fillStyle=pc[(pi*5+pj*7+pi*pj)%6];g.fillRect(pi*w/pn/2,pj*h/pn,w/pn/2+1,h/pn+1)}}
    else if(sk.c==='noel'){g.fillStyle='#b81e24';g.fillRect(0,0,w,h);g.fillStyle='#f4f1ea';for(var ne=0;ne<26;ne++){var nr=h*.035;g.save();g.translate((ne*w*.273)%w,(ne*h*.381)%h);for(var nk=0;nk<3;nk++){g.rotate(Math.PI/3);g.fillRect(-nr,-nr*.16,nr*2,nr*.32)}g.restore()}}
    else if(sk.c==='disco'){for(var di=0;di<32;di++)for(var dj=0;dj<16;dj++){var dv=(di*13+dj*29+di*dj*3)%9;g.fillStyle=dv===0?'#ffffff':dv===1?'#ffd0f0':dv===2?'#c0f0ff':'hsl(215,14%,'+(52+dv*4)+'%)';g.fillRect(di*w/32,dj*h/16,w/32-1,h/16-1)}}
    else{g.fillStyle=sk.c;g.fillRect(0,0,w,h);noise(g,w,h,['rgba(0,0,0,.08)','rgba(255,255,255,.05)'],w*h/30,1.5)}
    g.strokeStyle=sk.l;g.lineWidth=Math.max(2,w/80);g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.moveTo(w/4,0);g.lineTo(w/4,h);g.moveTo(w*3/4,0);g.lineTo(w*3/4,h);g.stroke();
    g.beginPath();g.arc(0,h/2,h*.4,-1.2,1.2);g.stroke();g.beginPath();g.arc(w,h/2,h*.4,Math.PI-1.2,Math.PI+1.2);g.stroke();g.beginPath();g.arc(w/2,h/2,h*.4,-1.2,1.2);g.stroke();g.beginPath();g.arc(w/2,h/2,h*.4,Math.PI-1.2,Math.PI+1.2);g.stroke();return c}
  var BMAT={};
  function ballMat(id){if(BMAT[id])return BMAT[id];var sk=BBY[id]||BALLS[0],t=new T.CanvasTexture(ballCanvas(sk,256,128));t.colorSpace=T.SRGBColorSpace;
    return BMAT[id]=new T.MeshStandardMaterial({map:t,roughness:sk.metal?.3:.62,metalness:sk.metal?.75:0,emissive:sk.glow||0x000000,emissiveIntensity:sk.glow?1:0})}
  function ballIcon(id){var sk=BBY[id],n=200,m=n/2,ra=n*.45,c=document.createElement('canvas');c.width=c.height=n;var g=c.getContext('2d'),src=ballCanvas(sk,n*2,n);
    g.save();g.beginPath();g.arc(m,m,ra,0,7);g.clip();g.drawImage(src,-m,0,n*2,n);var rg=g.createRadialGradient(m*.72,m*.66,n*.05,m,m,n*.47);rg.addColorStop(0,'rgba(255,255,255,'+(sk.metal?.6:.35)+')');rg.addColorStop(.55,'rgba(255,255,255,0)');rg.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=rg;g.fillRect(0,0,n,n);g.restore();return c.toDataURL()}

  /* ---------------- petites briques du décor ---------------- */
  function lbl(txt,col,bg,w){var c=document.createElement('canvas');c.width=w||384;c.height=80;var g=c.getContext('2d');
    if(bg){g.fillStyle=bg;g.fillRect(0,8,c.width,64);g.strokeStyle='#141210';g.lineWidth=4;g.strokeRect(2,10,c.width-4,60)}
    g.fillStyle=col||'#141210';g.font='700 34px "IBM Plex Mono", monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,c.width/2,42);
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;var s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true}));s.scale.set(c.width/80*.5,.5,1);return s}
  function plane(S,w,d,mat,x,y,z){var m=new T.Mesh(new T.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;S.scene.add(m);return m}
  function solid(S,x0,z0,x1,z1,h){S.box.push([Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),h])}
  function blk(S,w,h,d,c,x,y,z,o){var m=M3.box(S,null,w,h,d,c,x,y,z,o);if(!(o&&o.ghost))solid(S,x-w/2,z-d/2,x+w/2,z+d/2,y+h/2);return m}
  function lamp(S,x,z){M3.cyl(S,null,.07,.1,4.2,0x2a2a2e,x,2.1,z);M3.box(S,null,.7,.08,.08,0x2a2a2e,x+.3,4.15,z,{noShadow:true});var l=new T.Mesh(new T.BoxGeometry(.36,.12,.24),new T.MeshBasicMaterial({color:0xfff2c4}));l.position.set(x+.6,4.06,z);S.scene.add(l);solid(S,x-.12,z-.12,x+.12,z+.12,4)}
  function bench(S,x,z,r){var g=M3.group(S,null,x,0,z);g.rotation.y=r||0;M3.box(S,g,1.8,.08,.45,WOOD,0,.48,0);M3.box(S,g,1.8,.4,.06,WOOD,0,.75,-.22);[-.75,.75].forEach(function(s){M3.box(S,g,.08,.48,.45,0x2a2a2e,s,.24,0)});var c=Math.abs(Math.cos(r||0)),w=c>.5?1.8:.5,d=c>.5?.5:1.8;solid(S,x-w/2,z-d/2,x+w/2,z+d/2,.8)}
  function tree(S,x,z,s){M3.tree(S,x,z,s);solid(S,x-.3*s,z-.3*s,x+.3*s,z+.3*s,4)}
  function house(S,x,z,w,d,h,wc,rc,door){var m=M3.box(S,null,w,h,d,wc,x,h/2,z);solid(S,x-w/2,z-d/2,x+w/2,z+d/2,h+2);
    var rf=new T.Mesh(new T.ConeGeometry(Math.max(w,d)*.74,2.6,4),M3.mat(S,rc,.85));rf.rotation.y=Math.PI/4;rf.scale.set(w/Math.max(w,d)*1.02,1,d/Math.max(w,d)*1.02);rf.position.set(x,h+1.3,z);rf.castShadow=true;S.scene.add(rf);
    var win=M3.mat(S,0x33465a,.2,.3),fr=M3.mat(S,0xf4efe6,.7);for(var f=0;f<Math.floor(h/3);f++){var wy=1.9+f*3;[-1,1].forEach(function(s){[[s*(w/2+.02),wy,z-d/4,.06,1,1],[s*(w/2+.02),wy,z+d/4,.06,1,1],[x-w/4,wy,s*(d/2+.02),1,1,.06],[x+w/4,wy,s*(d/2+.02),1,1,.06]].forEach(function(q){var px=q[3]<.1?x+q[0]:q[0],pz=q[5]<.1?z+q[2]:q[2];if(q[3]<.1)pz=q[2];var fm=new T.Mesh(new T.BoxGeometry(q[3]+.08,q[4]+.14,q[5]+.08),fr);fm.position.set(px,q[1],pz);S.scene.add(fm);var wm=new T.Mesh(new T.BoxGeometry(q[3]+.02,q[4],q[5]+.02),win);wm.position.set(px,q[1],pz);S.scene.add(wm)})})}
    if(door){var dx=door[0],dz=door[1];var dm=new T.Mesh(new T.BoxGeometry(dx?.08:1.2,2.1,dx?1.2:.08),M3.mat(S,0x6a3a22,.7));dm.position.set(x+dx*(w/2+.03),1.05,z+dz*(d/2+.03));S.scene.add(dm)}return m}
  function fence(S,x0,z0,x1,z1,gaps){var h=3,mat=new T.MeshStandardMaterial({map:tex('fence'),transparent:true,alphaTest:.3,side:T.DoubleSide,roughness:.6,metalness:.4});
    function seg(ax,az,bx,bz){var len=Math.hypot(bx-ax,bz-az);if(len<.3)return;var t=tex('fence').clone();t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(len/.18,h/.18);var m2=mat.clone();m2.map=t;
      var p=new T.Mesh(new T.PlaneGeometry(len,h),m2);p.position.set((ax+bx)/2,h/2,(az+bz)/2);p.rotation.y=Math.atan2(-(bz-az),bx-ax);S.scene.add(p);
      for(var k=0;k<=Math.ceil(len/3);k++){var u=Math.min(1,k/Math.ceil(len/3));M3.cyl(S,null,.05,.05,h+.1,0x3a3e46,ax+(bx-ax)*u,(h+.1)/2,az+(bz-az)*u,{seg:6,noShadow:true})}
      M3.cyl(S,null,.04,.04,len,0x3a3e46,(ax+bx)/2,h+.05,(az+bz)/2,{seg:6,noShadow:true}).rotation.set(0,Math.atan2(-(bz-az),bx-ax),Math.PI/2);
      solid(S,ax-.1,az-.1,bx+.1,bz+.1,h);S.box[S.box.length-1][5]=1}
    var sides=[[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]];
    sides.forEach(function(sd,i){var gp=(gaps||[]).filter(function(g){return g[0]===i});if(!gp.length){seg(Math.min(sd[0],sd[2]),Math.min(sd[1],sd[3]),Math.max(sd[0],sd[2]),Math.max(sd[1],sd[3]));return}
      var horiz=sd[1]===sd[3],a=horiz?Math.min(sd[0],sd[2]):Math.min(sd[1],sd[3]),b=horiz?Math.max(sd[0],sd[2]):Math.max(sd[1],sd[3]),g0=gp[0][1],g1=gp[0][2];
      if(horiz){seg(a,sd[1],g0,sd[1]);seg(g1,sd[1],b,sd[1])}else{seg(sd[0],a,sd[0],g0);seg(sd[0],g1,sd[0],b)}})}

  /* panier : planche, cercle, filet (vrai filet en fils, plus de grille), poteau. n = direction vers le terrain */
  function hoop(S,x,z,nx,nz,o){o=o||{};var rh=o.h||RH,rr=o.r||RIM,bw=o.bw||1.8,bh=o.bh||1.05,pl=o.pole==null?1.2:o.pole,g=M3.group(S,null,x,0,z);g.rotation.y=Math.atan2(nx,nz);
    var bt=cvTex(256,150,function(c,w,h){c.fillStyle='rgba(255,255,255,.92)';c.fillRect(0,0,w,h);c.strokeStyle='#e2361b';c.lineWidth=8;c.strokeRect(4,4,w-8,h-8);c.lineWidth=7;c.strokeRect(w*.33,h*.38,w*.34,h*.42);if(o.logo){c.fillStyle='#141210';c.font='400 22px Anton, Impact';c.textAlign='center';c.fillText(o.logo,w/2,h*.28)}});
    var bm=new T.MeshStandardMaterial({map:bt,roughness:.3,transparent:true,opacity:.95});var board=new T.Mesh(new T.BoxGeometry(bw,bh,.05),[M3.mat(S,0xdddddd),M3.mat(S,0xdddddd),M3.mat(S,0xdddddd),M3.mat(S,0xdddddd),bm,M3.mat(S,0xeeeeee)]);board.position.set(0,rh-.15+bh/2,-.38);board.castShadow=true;g.add(board);
    M3.box(S,g,bw+.08,.06,.08,0x2a2a2e,0,rh-.15,-.4,{noShadow:true});
    var rimM=new T.MeshStandardMaterial({color:0xe85a1a,roughness:.4,metalness:.5,emissive:0x000000});var rim=new T.Mesh(new T.TorusGeometry(rr,.017,8,28),rimM);rim.rotation.x=Math.PI/2;rim.position.set(0,rh,0);rim.castShadow=true;g.add(rim);M3.box(S,g,.1,.04,.16,0xe85a1a,0,rh,-.3,{noShadow:true});
    var net=new T.Group();net.position.set(0,rh,0);g.add(net);var pts=[],N=14,L=4;for(var i=0;i<N;i++){for(var k=0;k<L;k++){var a0=(i+(k%2)*.5)/N*Math.PI*2,a1=(i+((k+1)%2)*.5)/N*Math.PI*2,r0=rr*(1-k*.1),r1=rr*(1-(k+1)*.1),y0=-k*.11,y1=-(k+1)*.11;
      pts.push(new T.Vector3(Math.cos(a0)*r0,y0,Math.sin(a0)*r0),new T.Vector3(Math.cos(a1)*r1,y1,Math.sin(a1)*r1));var a2=(i+1+((k+1)%2)*.5)/N*Math.PI*2;pts.push(new T.Vector3(Math.cos(a0)*r0,y0,Math.sin(a0)*r0),new T.Vector3(Math.cos(a2-Math.PI*2/N)*r1,y1,Math.sin(a2-Math.PI*2/N)*r1))}}
    net.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xf4f1ea})));
    if(pl>0){M3.box(S,g,.12,.12,pl-.35,0x2a2a2e,0,rh+.25,-.4-(pl-.35)/2);M3.cyl(S,g,.1,.12,rh+.3,o.poleC||0x2a2a2e,0,(rh+.3)/2,-pl,{seg:10});M3.box(S,g,.5,.5,.5,0x2a2a2e,0,.25,-pl);
      if(o.pad)M3.box(S,g,.5,1.8,.5,o.pad,0,.9,-pl,{noShadow:true});var px=x-nx*pl,pz=z-nz*pl;solid(S,px-.28,pz-.28,px+.28,pz+.28,rh+.3)}
    var H={x:x,z:z,nx:nx,nz:nz,rh:rh,rr:rr,bw:bw,bh:bh,net:net,rim:rimM,g:g,kind:o.kind||'court',cool:0,sw:0,court:o.court||null,pts:o.pts||0};S.hoops.push(H);return H}

  /* ---------------- la ville ---------------- */
  var COURTS=[
    {id:'palais',n:'Le Palais',x:0,z:-63,L:28,W:15,tp:6.75,indoor:true,pad:[0,-54.4],st:{wood:1,out:'#b5743c',key:'#1f4fa8',line:'#f4f1ea',logo:'rgba(20,18,16,.22)',side:'LE PALAIS'}},
    {id:'street',n:'Playground',x:48,z:4,L:24,W:13,tp:6.25,pad:[48,11.6],st:{out:'#3a6e4a',in:'#2f5fa8',key:'#e2361b',line:'#f4f1ea',logo:'rgba(244,241,234,.25)'}},
    {id:'parc',n:'Terrain du parc',x:-48,z:4,L:24,W:13,tp:6.25,pad:[-48,11.6],st:{out:'#8a4a32',in:'#c0603a',key:'#2f6b4a',line:'#f4f1ea',logo:'rgba(244,241,234,.25)'}}];
  var ARENA={x0:-26,x1:26,z0:-86,z1:-40,h:13,door:[-3.5,3.5]};
  var SHOP={x:9,z:-9};
  var MINI=[[20,-21],[-20,-21],[22,20],[-22,20],[0,34],[30,-26],[-30,-26],[12,46],[-12,46],[34,30],[-34,30]];
  function inArena(x,z,m){m=m||0;return x>ARENA.x0-m&&x<ARENA.x1+m&&z>ARENA.z0-m&&z<ARENA.z1+m}
  function world(S){M3.world(S,{sky:0xa9d6ef,near:80,far:250,size:2*WB+80,shadow:34,ground:false});
    var gr=new T.Mesh(new T.PlaneGeometry(2*WB+80,2*WB+80),new T.MeshStandardMaterial({map:tex('grass'),roughness:.95}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;S.scene.add(gr);S.ground=gr;
    var asph=function(w,d){return texM('asph',w/6,d/6)};
    /* routes : avenue vers le Palais, rues vers les deux terrains, rue du sud */
    plane(S,8,28,asph(8,28),0,.015,-27);plane(S,22,8,asph(22,8),24,.015,0);plane(S,22,8,asph(22,8),-24,.015,0);plane(S,8,44,asph(8,44),0,.015,36);plane(S,84,7,asph(84,7),0,.016,40);
    [[-4,-27,.15,28],[4,-27,.15,28]].forEach(function(r){M3.box(S,null,r[2],.12,r[3],0xd8d2c4,r[0],.06,r[1],{noShadow:true})});
    for(var i=0;i<6;i++){M3.box(S,null,.18,.02,1.6,0xf4f1ea,0,.03,-38+i*4.6,{noShadow:true});M3.box(S,null,1.6,.02,.18,0xf4f1ea,16+i*3.6,.03,0,{noShadow:true});M3.box(S,null,1.6,.02,.18,0xf4f1ea,-16-i*3.6,.03,0,{noShadow:true})}
    /* place centrale pavée, fontaine */
    var pl=new T.Mesh(new T.CircleGeometry(14,48),texM('pave',6,6));pl.rotation.x=-Math.PI/2;pl.position.set(0,.02,0);pl.receiveShadow=true;S.scene.add(pl);
    M3.cyl(S,null,2.6,2.8,.7,0xb9b2a6,0,.35,0);M3.cyl(S,null,2.3,2.3,.08,0x3a8cc4,0,.66,0,{noShadow:true,r:.2});M3.cyl(S,null,.35,.45,1.8,0xb9b2a6,0,1.4,0);M3.cyl(S,null,1,1,.15,0xb9b2a6,0,2.3,0);M3.cyl(S,null,.9,.9,.05,0x3a8cc4,0,2.38,0,{noShadow:true});solid(S,-2.6,-2.6,2.6,2.6,.8);
    S.water=M3.sph(S,null,.35,0xbfe6ff,0,2.6,0,{noShadow:true});S.water.material=new T.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.6});
    [[-9,9,Math.PI*.75],[-11,-4,Math.PI/2],[11,5,-Math.PI/2],[-4,11,Math.PI]].forEach(function(b){bench(S,b[0],b[1],b[2])});
    for(i=0;i<8;i++){var a=i/8*Math.PI*2+.39;lamp(S,Math.cos(a)*13,Math.sin(a)*13)}
    [-14,-24,-34].forEach(function(z){lamp(S,-5.2,z);lamp(S,5.2,z)});[20,30].forEach(function(x){lamp(S,x,-4.8);lamp(S,-x,-4.8)});
    /* maisons */
    var HS=[[16,-13,7,6,6,0xe9dcc0,0x8a3a2a,[0,1]],[26,-14,8,7,9,0xf1e3c8,0x5a3a2a,[0,1]],[-16,-13,7,6,6,0xe0d0b0,0x6a4a3a,[0,1]],[-26,-14,8,7,6,0xf4ead6,0x8a3a2a,[0,1]],
      [17,14,7,7,6,0xe0d0b0,0x8a3a2a,[0,-1]],[27,14,7,6,9,0xe9dcc0,0x6a4a3a,[0,-1]],[-17,14,7,7,6,0xf1e3c8,0x5a3a2a,[0,-1]],[-27,14,7,6,9,0xe0d0b0,0x8a3a2a,[0,-1]],
      [10,-36,8,7,9,0xe9dcc0,0x5a3a2a,[-1,0]],[-10,-36,8,7,9,0xf1e3c8,0x8a3a2a,[1,0]],[10,-24,6,6,6,0xf4ead6,0x6a4a3a,[-1,0]],[-10,-24,6,6,6,0xe0d0b0,0x8a3a2a,[1,0]],
      [12,28,7,7,6,0xe9dcc0,0x8a3a2a,[-1,0]],[-12,28,7,7,6,0xf4ead6,0x5a3a2a,[1,0]],[28,48,9,7,6,0xe0d0b0,0x6a4a3a,[0,-1]],[-28,48,9,7,6,0xe9dcc0,0x8a3a2a,[0,-1]],[44,48,8,7,9,0xf1e3c8,0x8a3a2a,[0,-1]],[-44,48,8,7,9,0xf4ead6,0x5a3a2a,[0,-1]],
      [40,-20,9,8,9,0xe0d0b0,0x6a4a3a,[0,1]],[-40,-20,9,8,9,0xe9dcc0,0x8a3a2a,[0,1]],[56,-20,8,8,6,0xf1e3c8,0x5a3a2a,[0,1]],[-56,-20,8,8,6,0xe0d0b0,0x8a3a2a,[0,1]]];
    HS.forEach(function(h){house(S,h[0],h[1],h[2],h[3],h[4],h[5],h[6],h[7])});S.houses=HS;
    arena(S);COURTS.forEach(function(c){if(!c.indoor)outCourt(S,c)});shop(S);
    MINI.forEach(function(m,i){var dx=-m[0],dz=-m[1],l=Math.hypot(dx,dz);if(m[1]>=40){dx=0;dz=-1;l=1}if(i===4){dx=0;dz=-1;l=1}var nx=dx/l,nz=dz/l,H=hoop(S,m[0],m[1],nx,nz,{h:2.75,r:.21,bw:1.2,bh:.8,pole:.7,kind:'mini',pts:3,poleC:[RED,BLU,YEL,GRN][i%4]});
      var sp=lbl('+3 zgeg','#141210','#f3c623',300);sp.position.set(m[0]-nx*.4,4.3,m[1]-nz*.4);S.scene.add(sp);H.lb=sp;
      var ring=new T.Mesh(new T.RingGeometry(.42,.52,28),new T.MeshBasicMaterial({color:0xf3c623}));ring.rotation.x=-Math.PI/2;ring.position.set(m[0]+nx*5.2,.03,m[1]+nz*5.2);S.scene.add(ring)});
    /* arbres et buissons (graine fixe : tout le salon voit la même ville) */
    var sd=7;function rnd(){sd=(sd*16807)%2147483647;return sd/2147483647}
    for(i=0;i<260;i++){var x=(rnd()*2-1)*(WB-4),z=(rnd()*2-1)*(WB-4),s=.9+rnd()*.9;if(blocked(S,x,z,2.2))continue;tree(S,x,z,s)}
    for(i=0;i<8;i++){var hl=M3.sph(S,null,30+i*3,0x6c9a4a,(i%2?-1:1)*(WB+40),-20,-110+i*34,{seg:14,noShadow:true});hl.scale.y=.45}
    /* murs invisibles au bord du monde */
    solid(S,-WB-2,-WB-2,WB+2,-WB,30);solid(S,-WB-2,WB,WB+2,WB+2,30);solid(S,-WB-2,-WB,-WB,WB,30);solid(S,WB,-WB,WB+2,WB,30)}
  function blocked(S,x,z,m){if(Math.hypot(x,z)<16+m)return true;if(Math.abs(x)<5+m&&z<-10&&z>-42)return true;if(Math.abs(z)<5+m&&Math.abs(x)<36)return true;if(Math.abs(x)<5+m&&z>10&&z<60)return true;if(Math.abs(z-40)<4+m&&Math.abs(x)<44)return true;
    if(inArena(x,z,m+2))return true;if(Math.abs(x-SHOP.x)<5&&Math.abs(z-SHOP.z)<5)return true;
    for(var i=0;i<COURTS.length;i++){var c=COURTS[i];if(Math.abs(x-c.x)<c.L/2+4+m&&Math.abs(z-c.z)<c.W/2+4.5+m)return true}
    for(i=0;i<S.box.length;i++){var b=S.box[i];if(x>b[0]-m&&x<b[2]+m&&z>b[1]-m&&z<b[3]+m)return true}
    for(i=0;i<MINI.length;i++)if(Math.hypot(x-MINI[i][0],z-MINI[i][1])<7)return true;return false}
  function outCourt(S,c){var pw=c.L+2.8,ph=c.W+2.8;plane(S,c.L+8,c.W+9,texM('asph',(c.L+8)/6,(c.W+9)/6),c.x,.012,c.z);plane(S,pw,ph,new T.MeshStandardMaterial({map:courtTex(c,c.st),roughness:.85}),c.x,.025,c.z);
    var fx0=c.x-c.L/2-3.6,fx1=c.x+c.L/2+3.6,fz0=c.z-c.W/2-4,fz1=c.z+c.W/2+4.4,inner=c.x<0?1:3;fence(S,fx0,fz0,fx1,fz1,[[inner,-2.5,2.5]]);
    c.hoops=[hoop(S,c.x-c.L/2+1.575,c.z,1,0,{court:c,pole:2.4,pad:c.x<0?0x2f6b4a:0x2f5fa8}),hoop(S,c.x+c.L/2-1.575,c.z,-1,0,{court:c,pole:2.4,pad:c.x<0?0x2f6b4a:0x2f5fa8})];
    [[c.x-c.L/2-2.6,fz0+.3],[c.x+c.L/2+2.6,fz0+.3],[c.x-c.L/2-2.6,fz1-.3],[c.x+c.L/2+2.6,fz1-.3]].forEach(function(p){lamp(S,p[0],p[1])});
    [-6,0,6].forEach(function(dx){bench(S,c.x+dx,fz0+1.1,0)});pad(S,c);rack(S,c.pad[0]+3.2,c.pad[1]+.6)}
  function pad(S,c){var r=new T.Mesh(new T.RingGeometry(.9,1.15,36),new T.MeshBasicMaterial({color:0xf3c623,transparent:true,opacity:.95}));r.rotation.x=-Math.PI/2;r.position.set(c.pad[0],.035,c.pad[1]);S.scene.add(r);
    var dsc=new T.Mesh(new T.CircleGeometry(.9,36),new T.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.35}));dsc.rotation.x=-Math.PI/2;dsc.position.set(c.pad[0],.03,c.pad[1]);S.scene.add(dsc);
    var s=lbl(c.n+' · Jouer','#141210','#f1ece2',460);s.position.set(c.pad[0],2.6,c.pad[1]);S.scene.add(s);c.padM=r;c.lb=s}
  function rack(S,x,z){var g=M3.group(S,null,x,0,z);M3.box(S,g,1.4,.06,.4,0x2a2a2e,0,.55,0);M3.box(S,g,1.4,.06,.4,0x2a2a2e,0,1.05,0);[-.65,.65].forEach(function(s){M3.box(S,g,.06,1.1,.4,0x2a2a2e,s,.55,0)});
    [-.4,0,.4].forEach(function(s,i){var b=new T.Mesh(new T.SphereGeometry(BR,16,12),ballMat('b-base'));b.position.set(s,.7,0);b.castShadow=true;g.add(b);var b2=b.clone();b2.position.y=1.2;b2.rotation.y=i;g.add(b2)});solid(S,x-.7,z-.2,x+.7,z+.2,1.2);S.racks.push([x,z])}
  /* le Palais : grande salle, gradins (on peut s'y asseoir), écran géant, robots qui jouent en continu */
  function arena(S){var R=ARENA,c=COURTS[0],H=R.h,wm=texM('brick',1,1),cx=(R.x0+R.x1)/2,cz=(R.z0+R.z1)/2,W=R.x1-R.x0,D=R.z1-R.z0;S.ar={parts:[]};
    plane(S,30,10,texM('pave',3,1),0,.02,-37);
    var fl=plane(S,W-.6,D-.6,texM('parq',W/8,D/8),cx,.02,cz);plane(S,c.L+2.8,c.W+2.8,new T.MeshStandardMaterial({map:courtTex(c,c.st),roughness:.5}),c.x,.03,c.z);
    function wall(w,d,x,z){var t=tex('brick').clone();t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(Math.max(w,d)/4,H/4);var m=new T.Mesh(new T.BoxGeometry(w,H,d),new T.MeshStandardMaterial({map:t,roughness:.9}));m.position.set(x,H/2,z);m.receiveShadow=true;S.scene.add(m);solid(S,x-w/2,z-d/2,x+w/2,z+d/2,H);return m}
    wall(W,.6,cx,R.z0);wall(.6,D,R.x0,cz);wall(.6,D,R.x1,cz);wall(R.door[0]-R.x0,.6,(R.x0+R.door[0])/2,R.z1);wall(R.x1-R.door[1],.6,(R.x1+R.door[1])/2,R.z1);
    var lin=new T.Mesh(new T.BoxGeometry(R.door[1]-R.door[0]+.2,H-4.2,.6),wm);lin.position.set(0,4.2+(H-4.2)/2,R.z1);S.scene.add(lin);
    /* fronton et enseigne */
    var sg=cvTex(1024,160,function(g,w,h){g.fillStyle='#141210';g.fillRect(0,0,w,h);g.fillStyle='#f3c623';g.font='400 92px Anton, Impact';g.textAlign='center';g.textBaseline='middle';g.fillText('LE PALAIS DU BASKET',w/2,h/2+4)});
    var sm=new T.Mesh(new T.PlaneGeometry(16,2.5),new T.MeshBasicMaterial({map:sg}));sm.position.set(0,H-2.4,R.z1+.33);S.scene.add(sm);
    M3.box(S,null,8,.25,2.4,RED,0,4.4,R.z1+1.2);[-3.8,3.8].forEach(function(x){M3.cyl(S,null,.12,.12,4.4,0x2a2a2e,x,2.2,R.z1+2.3)});solid(S,-4,R.z1+2.1,-3.6,R.z1+2.5,4.4);solid(S,3.6,R.z1+2.1,4,R.z1+2.5,4.4);
    /* toit (caché quand on est dedans) */
    var rf=new T.Mesh(new T.BoxGeometry(W+1,.5,D+1),new T.MeshStandardMaterial({map:texM('roof',W/6,D/6).map,roughness:.8}));rf.position.set(cx,H+.25,cz);S.scene.add(rf);S.ar.roof=rf;
    /* poutres et lumières du plafond */
    for(var i=-2;i<=2;i++){var bm=M3.box(S,null,W,.4,.4,0x3a3e46,cx,H-.8,c.z+i*7,{noShadow:true});S.ar.parts.push(bm);[-9,0,9].forEach(function(x){var l=new T.Mesh(new T.BoxGeometry(2.2,.15,.9),new T.MeshBasicMaterial({color:0xfff6dc}));l.position.set(x,H-1.1,c.z+i*7);S.scene.add(l);S.ar.parts.push(l)})}
    [[-8,c.z],[8,c.z]].forEach(function(p){var pl=new T.PointLight(0xfff2dc,140,40,1.6);pl.position.set(p[0],H-2,p[1]);S.scene.add(pl)});
    /* bannières aux murs */
    [['PIXEL PAUSE',RED],['BASKET CLUB',0x1f4fa8],['3 POINTS',0x141210],['DEFENSE !',RED]].forEach(function(b,i){var t=cvTex(512,128,function(g,w,h){g.fillStyle='#'+('00000'+b[1].toString(16)).slice(-6);g.fillRect(0,0,w,h);g.fillStyle='#f4f1ea';g.font='400 70px Anton, Impact';g.textAlign='center';g.textBaseline='middle';g.fillText(b[0],w/2,h/2+3)});
      var m=new T.Mesh(new T.PlaneGeometry(8,2),new T.MeshBasicMaterial({map:t}));var sx=i<2?R.x0+.32:R.x1-.32;m.position.set(sx,8,c.z+(i%2?5:-5));m.rotation.y=i<2?Math.PI/2:-Math.PI/2;S.scene.add(m)});
    c.hoops=[hoop(S,c.x-c.L/2+1.575,c.z,1,0,{court:c,pole:2.6,pad:0x1f4fa8,logo:'PALAIS'}),hoop(S,c.x+c.L/2-1.575,c.z,-1,0,{court:c,pole:2.6,pad:0x1f4fa8,logo:'PALAIS'})];
    /* écran géant au-dessus du terrain */
    S.jb=document.createElement('canvas');S.jb.width=512;S.jb.height=256;S.jbT=new T.CanvasTexture(S.jb);S.jbT.colorSpace=T.SRGBColorSpace;var jg=M3.group(S,null,c.x,8.6,c.z);
    M3.box(S,jg,4.2,2.4,4.2,0x1a1a1e,0,0,0,{noShadow:true});for(var k=0;k<4;k++){var sc=new T.Mesh(new T.PlaneGeometry(3.9,2),new T.MeshBasicMaterial({map:S.jbT}));sc.position.set(Math.sin(k*Math.PI/2)*2.11,0,Math.cos(k*Math.PI/2)*2.11);sc.rotation.y=k*Math.PI/2;jg.add(sc)}
    M3.cyl(S,jg,.05,.05,3.2,0x2a2a2e,0,2.8,0,{noShadow:true});S.ar.parts.push(jg);
    /* gradins : nord (deux blocs, allée au milieu pour entrer) et sud ; public en instances, quelques places libres */
    S.seats=[];var crowd=[],RW=5,DP=.9,ST=.45;
    function stand(x0,x1,zFront,dir){for(var r=0;r<RW;r++){var z0=zFront+dir*r*DP,z1=z0+dir*DP,h=(r+1)*ST,zc=(z0+z1)/2;
        var st=new T.Mesh(new T.BoxGeometry(x1-x0,h,DP),M3.mat(S,r%2?0x8a8378:0x9a938a,.9));st.position.set((x0+x1)/2,h/2,zc);st.receiveShadow=true;S.scene.add(st);solid(S,x0,Math.min(z0,z1),x1,Math.max(z0,z1),h);
        for(var x=x0+.45;x<x1-.3;x+=.75){var seat=new T.Mesh(new T.BoxGeometry(.5,.12,.42),M3.mat(S,dir<0?0x2a5bd7:0xe2361b,.6));seat.position.set(x,h+.06,zc+dir*.1);S.scene.add(seat);
          var back=new T.Mesh(new T.BoxGeometry(.5,.4,.06),seat.material);back.position.set(x,h+.3,zc+dir*.33);S.scene.add(back);
          var s={x:x,y:h+.12,z:zc+dir*.05,yaw:dir>0?0:Math.PI,taken:false,out:[x,zFront-dir*.75]};if(Math.random()<.62&&!(r<2&&Math.abs(x)<8)){s.taken=true;crowd.push(s)}S.seats.push(s)}}
      var rail=M3.box(S,null,x1-x0,.06,.06,0x2a2a2e,(x0+x1)/2,1,zFront-dir*.05,{noShadow:true})}
    stand(-21,-3,c.z+c.W/2+1.6,1);stand(3,21,c.z+c.W/2+1.6,1);stand(-21,21,c.z-c.W/2-1.6,-1);
    /* public : corps + tête, deux instanced meshes */
    var n=crowd.length,bodyG=new T.BoxGeometry(.3,.42,.2),headG=new T.SphereGeometry(.11,10,8),bi=new T.InstancedMesh(bodyG,new T.MeshStandardMaterial({roughness:.8}),n),hi=new T.InstancedMesh(headG,new T.MeshStandardMaterial({roughness:.7}),n),mtx=new T.Matrix4(),col=new T.Color();
    var shirts=[0xe2361b,0x2f6bff,0xf3c623,0x3fe09a,0xf1ece2,0xb072e0,0x141210,0xff8a3d],skins=[0xf1c7a0,0x9a6438,0x5a3a22,0xd9a47a];
    crowd.forEach(function(s,i){mtx.makeTranslation(s.x,s.y+.25,s.z);bi.setMatrixAt(i,mtx);bi.setColorAt(i,col.setHex(shirts[i%shirts.length]));mtx.makeTranslation(s.x,s.y+.57,s.z);hi.setMatrixAt(i,mtx);hi.setColorAt(i,col.setHex(skins[(i*7)%4]))});
    bi.castShadow=false;S.scene.add(bi);S.scene.add(hi);S.crowd={b:bi,h:hi,list:crowd,ph:crowd.map(function(){return Math.random()*6})};
    /* bancs des équipes */
    [-1,1].forEach(function(s){M3.box(S,null,.6,.5,6,0x2a2a2e,s*20,.25,c.z);solid(S,s*20-.3,c.z-3,s*20+.3,c.z+3,.5)});
    pad(S,c);rack(S,5.5,-46)}
  function shop(S){var x=SHOP.x,z=SHOP.z,g=M3.group(S,null,x,0,z);M3.box(S,g,4.4,2.6,2.6,0xf1ece2,0,1.3,-.6);M3.box(S,g,4.6,.9,.7,WOOD,0,.45,1.05);M3.box(S,g,4.8,.08,.8,0x6a3a22,0,.92,1.05);
    var aw=cvTex(256,64,function(c,w,h){for(var i=0;i<8;i++){c.fillStyle=i%2?'#f4f1ea':'#e2361b';c.fillRect(i*32,0,32,h)}});var awn=new T.Mesh(new T.BoxGeometry(5,.1,1.8),new T.MeshStandardMaterial({map:aw}));awn.position.set(0,2.9,.7);awn.rotation.x=.25;awn.castShadow=true;g.add(awn);
    [-2.3,2.3].forEach(function(s){M3.cyl(S,g,.06,.06,2.9,0x2a2a2e,s,1.45,1.5,{seg:8})});
    var sg=cvTex(512,96,function(c,w,h){c.fillStyle='#141210';c.fillRect(0,0,w,h);c.fillStyle='#f3c623';c.font='400 56px Anton, Impact';c.textAlign='center';c.textBaseline='middle';c.fillText('BOUTIQUE DU BALLON',w/2,h/2+3)});var sm=new T.Mesh(new T.PlaneGeometry(4.4,.82),new T.MeshBasicMaterial({map:sg}));sm.position.set(0,3.4,.75);g.add(sm);
    [[-1.6,1.1],[-1.1,1.1],[1.2,1.1],[1.7,1.1]].forEach(function(p,i){var b=new T.Mesh(new T.SphereGeometry(.16,16,12),ballMat(BALLS[(i*2+1)%BALLS.length].id));b.position.set(p[0],1.1,p[1]);b.castShadow=true;g.add(b)});
    S.vendor=M3.perso(S,{x:x,z:z-.2,random:true});S.vendor.yaw=Math.PI;S.vendor.g.rotation.y=Math.PI;
    var lb=lbl('Boutique · E','#141210','#f3c623',360);lb.position.set(x,4.3,z+.8);S.scene.add(lb);solid(S,x-2.5,z-2,x+2.5,z+1.45,3)}

  /* ---------------- le ballon : vraie physique ---------------- */
  function mkBall(S,skin){var m=new T.Mesh(new T.SphereGeometry(BR,22,16),ballMat(skin||'b-base'));m.castShadow=true;S.scene.add(m);
    var sh=new T.Mesh(new T.CircleGeometry(BR*1.1,16),new T.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.3,depthWrite:false}));sh.rotation.x=-Math.PI/2;S.scene.add(sh);
    return {m:m,sd:sh,p:new T.Vector3(),v:new T.Vector3(),h:null,prevY:0,sh0:null,trail:[],skin:skin||'b-base',ng:0}}
  function setSkin(S,b,id){b.skin=id;b.m.material=ballMat(id)}
  function ballBox(b,q){var x0=q[0],z0=q[1],x1=q[2],z1=q[3],h=q[4],p=b.p;if(p.y-BR>h||p.x<x0-BR||p.x>x1+BR||p.z<z0-BR||p.z>z1+BR)return false;
    var cx=K.clamp(p.x,x0,x1),cz=K.clamp(p.z,z0,z1),cy=Math.min(p.y,h),dx=p.x-cx,dy=p.y-cy,dz=p.z-cz,d=Math.hypot(dx,dy,dz),nx,ny,nz;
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
      if(inArena(p.x,p.z)&&p.y>ARENA.h-.2-BR){p.y=ARENA.h-.2-BR;if(b.v.y>0)b.v.y*=-.5}
      if(p.y<BR){p.y=BR;if(b.v.y<-.9){if(b.v.y<-2)b.thud=Math.max(b.thud,Math.min(1,-b.v.y/7));b.v.y=-b.v.y*.74;b.v.x*=.9;b.v.z*=.9}else{b.v.y=0;var fr=Math.max(0,1-1.4*h);b.v.x*=fr;b.v.z*=fr}b.ground=1}}
    if(b.thud>.12)K.sfx(b.rimHit?'hit':'tick');b.rimHit=0;
    var hs=Math.hypot(b.v.x,b.v.z);if(hs>.05){b.m.rotateOnWorldAxis(new T.Vector3(b.v.z,0,-b.v.x).normalize(),hs*dt/BR)}}
  function ballDraw(S,b,dt){b.m.position.copy(b.p);b.sd.position.set(b.p.x,.03,b.p.z);var hgt=Math.max(0,b.p.y-BR);b.sd.scale.setScalar(1+hgt*.25);b.sd.material.opacity=Math.max(.05,.32-hgt*.05);
    var sk=BBY[b.skin];if(sk&&sk.trail&&!b.h&&b.v.length()>4){b.tT=(b.tT||0)-dt;if(b.tT<=0){b.tT=.025;var q=new T.Mesh(new T.SphereGeometry(BR*.8,8,6),new T.MeshBasicMaterial({color:sk.trail,transparent:true,opacity:.55,depthWrite:false}));q.position.copy(b.p);S.scene.add(q);b.trail.push({m:q,t:.35})}}
    b.trail=b.trail.filter(function(t){t.t-=dt;t.m.material.opacity=Math.max(0,t.t/.35*.55);t.m.scale.setScalar(Math.max(.1,t.t/.35));if(t.t<=0){S.scene.remove(t.m);t.m.geometry.dispose();t.m.material.dispose();return false}return true})}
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
  function pushOut(S,x,z,rad){for(var i=0;i<S.box.length;i++){var b=S.box[i];if(x<b[0]-rad||x>b[2]+rad||z<b[1]-rad||z>b[3]+rad)continue;var cx=K.clamp(x,b[0],b[2]),cz=K.clamp(z,b[1],b[3]),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d>=rad)continue;
    if(d>1e-4){x=cx+dx/d*rad;z=cz+dz/d*rad}else{var m=Math.min(x-b[0],b[2]-x,z-b[1],b[3]-z);if(m===x-b[0])x=b[0]-rad;else if(m===b[2]-x)x=b[2]+rad;else if(m===z-b[1])z=b[1]-rad;else z=b[3]+rad}}return [K.clamp(x,-WB+1,WB-1),K.clamp(z,-WB+1,WB-1)]}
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
    '.bk-tip{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);background:#f1ece2;color:#141210;font-size:14px;font-weight:600;padding:6px 12px;border:2px solid #141210;white-space:nowrap}.bk-tip:empty{display:none}'+
    '.bk-tip kbd{display:inline-block;background:#141210;color:#f1ece2;padding:0 6px;margin:0 2px;font:inherit}'+
    '.bk-gauge{position:absolute;left:calc(50% + 90px);top:32%;width:14px;height:34%;border:2px solid #141210;background:rgba(241,236,226,.85)}.bk-gauge[hidden]{display:none}'+
    '.bk-gauge i{position:absolute;left:0;right:0;background:#3fe09a}.bk-gauge b{position:absolute;left:-6px;right:-6px;height:3px;background:#e2361b;border:1px solid #141210}'+
    '.bk-board{position:absolute;top:8px;left:50%;transform:translateX(-50%);display:flex;align-items:stretch;border:2px solid #141210;background:#f1ece2;font-family:Anton,Impact,sans-serif;font-size:22px;line-height:1}.bk-board[hidden]{display:none}'+
    '.bk-board span{padding:6px 12px}.bk-board .t0{background:#2f6bff;color:#fff}.bk-board .t1{background:#e2361b;color:#fff}.bk-board .cl{font-family:"IBM Plex Mono",monospace;font-weight:700;font-size:18px;padding:8px 12px}.bk-board small{font-size:11px;display:block;font-family:"IBM Plex Mono",monospace;opacity:.85}'+
    '.bk-ui canvas.bk-map{position:absolute;right:10px;top:10px;left:auto;bottom:auto;width:128px!important;height:128px!important;max-width:none;aspect-ratio:auto;border:2px solid #141210;background:#e9e2d3;margin:0;transform:none}'+
    '.bk-coin{position:absolute;left:10px;bottom:10px;background:#f3c623;color:#141210;border:2px solid #141210;font-weight:700;font-size:13px;padding:4px 9px;transition:transform .15s}.bk-coin.up{transform:scale(1.15)}'+
    '.bk-modal{position:absolute;inset:0;background:rgba(20,18,16,.55);display:flex;align-items:center;justify-content:center;pointer-events:auto}.bk-modal[hidden]{display:none}'+
    '.bk-card{background:#f1ece2;color:#141210;border:3px solid #141210;width:min(760px,94%);max-height:90%;overflow:auto;padding:14px 16px}'+
    '.bk-card h3{font:400 30px Anton,Impact,sans-serif;margin:0;letter-spacing:.5px}.bk-card h4{font:400 18px Anton,Impact,sans-serif;margin:14px 0 6px}.bk-card p{margin:4px 0 8px;font-size:13px}'+
    '.bk-hd{display:flex;align-items:center;gap:10px}.bk-hd h3{flex:1}.bk-bal{background:#f3c623;border:2px solid #141210;padding:3px 8px;font-weight:700;font-size:13px}'+
    '.bk-x{border:2px solid #141210;background:#141210;color:#f1ece2;font:700 18px "IBM Plex Mono",monospace;width:34px;height:34px;cursor:pointer}'+
    '.bk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}'+
    '.bk-it{border:2px solid #141210;background:#fff;padding:8px;text-align:center;font-size:12px;display:flex;flex-direction:column;gap:4px;align-items:center}.bk-it.on{outline:3px solid #e2361b;outline-offset:-1px}.bk-it img{width:56px;height:56px}.bk-it b{font-size:13px}'+
    '.bk-it button,.bk-go{border:2px solid #141210;background:#141210;color:#f1ece2;font:700 12px "IBM Plex Mono",monospace;padding:5px 8px;cursor:pointer;width:100%}.bk-it button.alt{background:#f1ece2;color:#141210}.bk-it button:disabled{opacity:.45;cursor:default}'+
    '.bk-lv{display:flex;gap:3px}.bk-lv i{width:18px;height:6px;border:1px solid #141210;background:#fff}.bk-lv i.f{background:#e2361b}'+
    '.bk-fmt{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}.bk-fmt button{border:2px solid #141210;background:#fff;font:400 22px Anton,Impact,sans-serif;padding:12px 4px;cursor:pointer}.bk-fmt button:hover{background:#f3c623}'+
    '.bk-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px}.bk-row label{display:flex;gap:4px;align-items:center;cursor:pointer}'+
    '@media (max-width:700px){.bk-ui canvas.bk-map{width:90px!important;height:90px!important}.bk-tip{font-size:12px}.bk-fmt{grid-template-columns:repeat(2,1fr)}}';
  function ui(S,C){if(A.ui&&A.ui.parentNode!==C.cv.parentNode){A.ui.remove();A.ui=null}
    if(!document.getElementById('bk-css')){var st=document.createElement('style');st.id='bk-css';st.textContent=CSS;document.head.appendChild(st)}
    if(!A.ui){var u=document.createElement('div');u.className='bk-ui';u.innerHTML='<div class="bk-board" hidden></div><canvas class="bk-map" width="128" height="128"></canvas><div class="bk-coin"></div><div class="bk-gauge" hidden><i></i><b></b></div><div class="bk-tip"></div><div class="bk-modal" hidden></div>';
      C.cv.parentNode.appendChild(u);A.ui=u;u.querySelector('.bk-modal').addEventListener('pointerdown',function(e){e.stopPropagation()});
      C.cv.addEventListener('contextmenu',function(e){if(PP.cur()==='hoops')e.preventDefault()})}
    var q=function(s){return A.ui.querySelector(s)};S.U={board:q('.bk-board'),map:q('.bk-map'),coin:q('.bk-coin'),gauge:q('.bk-gauge'),tip:q('.bk-tip'),modal:q('.bk-modal')};S.U.modal.hidden=true;S.U.board.hidden=true;S.U.gauge.hidden=true;A.ui.hidden=false}
  function tip(S,h){if(S.tipH!==h){S.tipH=h;S.U.tip.innerHTML=h}}
  function modal(S,h){var m=S.U.modal;if(!h){m.hidden=true;m.innerHTML='';S.ui=false;return}S.ui=true;m.innerHTML=h;m.hidden=false;S.me.charging=false;try{S.C.unlock&&S.C.unlock()}catch(e){}}
  function shopHtml(S){var o=sv(),c=coins();
    var h='<div class="bk-card"><div class="bk-hd"><h3>Boutique du ballon</h3><span class="bk-bal">'+c.toLocaleString('fr-FR')+' zgegcoins</span><button class="bk-x" data-x aria-label="Fermer">×</button></div><p>Ce que tu achètes est gardé sur ton compte. Gagne des zgegcoins avec les mini-paniers jaunes de la ville et en gagnant des matchs.</p><h4>Ballons</h4><div class="bk-grid">';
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
  function openMenu(S,c){var room=S.room,host=room&&net.isHost,h='<div class="bk-card"><div class="bk-hd"><h3>'+esc(c.n)+' · match</h3><button class="bk-x" data-x aria-label="Fermer">×</button></div>';
    h+='<p>3 minutes. Paniers à 2 et 3 points, sorties, fautes et lancers francs. Tu es chez les <b style="color:#2f6bff">Bleus</b>.</p>';
    if(host)h+='<h4>Avec tout le salon</h4><p>Les joueurs du salon sont répartis dans les deux équipes, des robots complètent.</p><div class="bk-fmt">'+[2,3,4].map(function(n){return '<button data-room="'+n+'">'+n+' c. '+n+'</button>'}).join('')+'<button data-room="0">Auto</button></div>';
    else if(room)h+='<p><i>Les matchs avec tout le salon sont lancés par le chef du salon. Tu peux jouer contre des robots en attendant.</i></p>';
    h+='<h4>Contre des robots</h4><div class="bk-fmt">'+[1,2,3,4].map(function(n){return '<button data-n="'+n+'">'+n+' c. '+n+'</button>'}).join('')+'</div>';
    h+='<div class="bk-row">Niveau des robots : '+[['1','Facile'],['2','Normal'],['3','Fort']].map(function(l){return '<label><input type="radio" name="bkd" value="'+l[0]+'"'+((S.diff||2)==+l[0]?' checked':'')+'> '+l[1]+'</label>'}).join('')+'</div></div>';
    modal(S,h);S.U.modal.onclick=function(e){var r=e.target.closest('input[name=bkd]');if(r){S.diff=+r.value;return}var t=e.target.closest('button');if(!t)return;if(t.dataset.x!=null){modal(S,null);return}
      if(t.dataset.n){modal(S,null);startMatch(S,c,+t.dataset.n,null)}
      if(t.dataset.room){modal(S,null);var ids=(net.players||[]).map(function(p){return p.id}),n=+t.dataset.room||Math.max(1,Math.min(4,Math.ceil(ids.length/2)));startMatch(S,c,Math.max(n,Math.ceil(Math.min(8,ids.length)/2)),ids.slice(0,8))}}}

  /* minicarte */
  function mapBase(S){var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d'),k=128/(2*WB),X=function(x){return (x+WB)*k},Z=function(z){return (z+WB)*k};
    g.fillStyle='#9cc489';g.fillRect(0,0,128,128);g.fillStyle='#6a6a72';[[-4,-41,8,31],[14,-4,22,8],[-36,-4,22,8],[-4,14,8,44],[-42,36.5,84,7]].forEach(function(r){g.fillRect(X(r[0]),Z(r[1]),r[2]*k,r[3]*k)});
    g.fillStyle='#d8cdb4';g.beginPath();g.arc(X(0),Z(0),14*k,0,7);g.fill();g.fillStyle='#b9a98e';(S.houses||[]).forEach(function(h){g.fillRect(X(h[0]-h[2]/2),Z(h[1]-h[3]/2),h[2]*k,h[3]*k)});
    g.fillStyle='#8c3a28';g.fillRect(X(ARENA.x0),Z(ARENA.z0),(ARENA.x1-ARENA.x0)*k,(ARENA.z1-ARENA.z0)*k);
    COURTS.forEach(function(ct){g.fillStyle=ct.indoor?'#d79a5a':ct.st.in;g.fillRect(X(ct.x-ct.L/2),Z(ct.z-ct.W/2),ct.L*k,ct.W*k)});
    g.fillStyle='#e2361b';g.fillRect(X(SHOP.x)-3,Z(SHOP.z)-3,6,6);S.mapC=c}
  function mapDraw(S){var g=S.U.map.getContext('2d'),k=128/(2*WB),X=function(x){return (x+WB)*k},Z=function(z){return (z+WB)*k};g.drawImage(S.mapC,0,0);
    S.hoops.forEach(function(H){if(H.kind!=='mini')return;g.fillStyle=H.cool>0?'#8a8378':'#f3c623';g.beginPath();g.arc(X(H.x),Z(H.z),2.6,0,7);g.fill();g.strokeStyle='#141210';g.lineWidth=1;g.stroke()});
    Object.keys(S.gh).forEach(function(id){var o=S.gh[id];g.fillStyle='#2f6bff';g.fillRect(X(o.x)-2,Z(o.z)-2,4,4)});
    var a=S.me,f=fwdOf(a.yaw);g.save();g.translate(X(a.x),Z(a.z));g.rotate(Math.atan2(f[0],-f[1]));g.fillStyle='#e2361b';g.strokeStyle='#141210';g.beginPath();g.moveTo(0,-5);g.lineTo(3.6,4);g.lineTo(-3.6,4);g.closePath();g.fill();g.stroke();g.restore()}
  function jbDraw(S){var M=S.M&&S.M.court===COURTS[0]?S.M:S.ex,g=S.jb.getContext('2d');g.fillStyle='#0b0b10';g.fillRect(0,0,512,256);g.textAlign='center';g.textBaseline='middle';
    g.font='400 40px Anton, Impact';g.fillStyle='#f3c623';g.fillText(M?(M===S.ex?'MATCH DES ROBOTS':'MATCH EN COURS'):'LE PALAIS',256,40);if(!M)return;
    g.font='700 96px "IBM Plex Mono", monospace';g.fillStyle='#4f86ff';g.fillText(('0'+M.sc[0]).slice(-2),120,140);g.fillStyle='#ff5a3d';g.fillText(('0'+M.sc[1]).slice(-2),392,140);
    var cl=Math.max(0,Math.ceil(M.cl));g.font='700 44px "IBM Plex Mono", monospace';g.fillStyle='#f4f1ea';g.fillText(Math.floor(cl/60)+':'+('0'+cl%60).slice(-2),256,140);g.font='400 30px Anton, Impact';g.fillText('BLEUS          ROUGES',256,220);S.jbT.needsUpdate=true}

  /* ---------------- matchs : règles, robots ---------------- */
  function rot(nx,nz,a){var c=Math.cos(a),s=Math.sin(a);return [nx*c-nz*s,nx*s+nz*c]}
  function hpt(H,ang,d){var v=rot(H.nx,H.nz,ang);return [H.x+v[0]*d,H.z+v[1]*d]}
  function inCourt(c,x,z,m){return Math.abs(x-c.x)<=c.L/2+(m||0)&&Math.abs(z-c.z)<=c.W/2+(m||0)}
  function clampC(c,p,m){return [K.clamp(p[0],c.x-c.L/2+m,c.x+c.L/2-m),K.clamp(p[1],c.z-c.W/2+m,c.z+c.W/2-m)]}
  function gauss(){return (Math.random()+Math.random()+Math.random()-1.5)/1.5}
  function newMatch(S,c,o){var M={court:c,n:o.n,auth:!!o.auth,room:!!o.room,exhib:!!o.exhib,act:[],byId:{},sc:[0,0],cl:o.exhib?150:DUR,st:'tip',tm:o.exhib?1:2.4,fouls:[0,0],diff:o.diff||2,ft:null,seq:o.seq||0};
    M.atk=[c.hoops[1],c.hoops[0]];
    o.ro.forEach(function(r,i){var id=r[0],team=r[2],a;
      if(id===S.myId){a=S.me}else if(r[3]){a=mkActor(S,{id:id,kind:'bot',random:true,name:r[1],label:!o.exhib});a.bot=true}else{a=ghost(S,id);if(!a)return}
      setTeam(a,team);a.pts=0;a.fouls=0;a.charging=false;a.sit=null;M.act.push(a);M.byId[id]=a});
    /* chacun défend sur celui qui a le même numéro dans l'autre équipe */
    [0,1].forEach(function(t){var mine=M.act.filter(function(a){return a.team===t}),oth=M.act.filter(function(a){return a.team!==t});mine.forEach(function(a,i){a.mark=oth[i%Math.max(1,oth.length)]||null;a.slot=i})});
    M.ball=mkBall(S,'b-base');M.ball.p.set(c.x,BR,c.z);kick(S,M);return M}
  function kick(S,M){var c=M.court;M.act.forEach(function(a){var sl=a.slot||0,x=c.x+(a.team?1:-1)*(1.6+sl*2.1),z=c.z+[0,-3.2,3.2,-5.4][sl%4];if(a===S.me||a.kind==='bot'){a.x=a.tx=x;a.z=a.tz=z;a.vx=a.vz=0;a.yaw=a.team?-Math.PI/2:Math.PI/2}});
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
    else if(b.p.y<BR+.06&&!inCourt(c,b.p.x,b.p.z,.05)){mEv(S,M,'SORTIE !','#f1ece2');deadBall(M,b.lastTeam==null?0:1-b.lastTeam,[b.p.x,b.p.z],1.2)}}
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
  function startMatch(S,c,n,ids){if(S.M)return;var ro=[],seq=Date.now()%1e9;
    if(ids){ids.forEach(function(id,i){var p=(net.players||[]).filter(function(q){return q.id===id})[0];ro.push([id,p?p.name:'?',i%2,0])})}else ro.push([S.myId,'Toi',0,0]);
    var k=0;[0,1].forEach(function(t){while(ro.filter(function(r){return r[2]===t}).length<n){ro.push(['b'+t+'-'+k,BOTN[(k*5+t*3+seq)%BOTN.length],t,1]);k++}});
    if(ids){var msg={t:'bk-ms',c:COURTS.indexOf(c),n:n,ro:ro,seq:seq,d:S.diff||2};[0,500,1500].forEach(function(t){setTimeout(function(){if(S.M&&S.M.seq===seq&&!S.over)try{net.relay(msg)}catch(e){}},t)})}
    beginMatch(S,c,n,ro,true,!!ids,seq)}
  function beginMatch(S,c,n,ro,auth,room,seq){if(c===COURTS[0]){if(S.ex)closeMatch(S,S.ex);S.exT=1e9}if(S.fb){delBall(S,S.fb);S.fb=null}S.me.charging=false;S.me.sit=null;
    S.M=newMatch(S,c,{n:n,ro:ro,auth:auth,room:room,diff:S.diff||2,seq:seq});var t=S.M.act.indexOf(S.me)>=0?S.me.team:-1;
    S.cy=t===1?-Math.PI/2:Math.PI/2;S.cp=.3;S.C.pop(t<0?'Match en cours':'Tu joues chez les '+TEAMN[t],t<0?'#f1ece2':TEAMH[t],'34px')}

  /* ---------------- salon : positions, matchs avec les potes ---------------- */
  function ghost(S,id){if(S.gh[id])return S.gh[id];var p=(net.players||[]).filter(function(q){return q.id===id})[0];if(!p)return null;
    var a=mkActor(S,{id:id,kind:'net',av:p.av,random:!p.av,name:p.name,label:true});a.ball=null;S.gh[id]=a;return a}
  function onNet(S,m,from){if(!m)return;if(m.t!=='rel'||!m.d)return;var d=m.d,id=m.from;if(id===S.myId)return;
    if(d.t==='bk-p'){var g=ghost(S,id);if(!g)return;var now=performance.now();if(g.lt){var dt=(now-g.lt)/1000;if(dt>.02){g.vx=(d.x-g.tx)/dt;g.vz=(d.z-g.tz)/dt}}g.lt=now;g.tx=d.x;g.tz=d.z;g.ty=d.y;g.tyaw=d.r;g.charging=!!(d.f&1);g.sitF=!!(d.f&2);g.hb=!!(d.f&4);g.block=(d.f&8)?.3:0;if(g.first==null){g.first=1;g.x=d.x;g.z=d.z}return}
    if(d.t==='bk-ms'){if(S.M&&S.M.seq===d.seq)return;if(S.M&&!S.M.room)closeMatch(S,S.M);if(S.M)return;if(S.me.sit){S.me.sit.taken=false;S.me.sit=null}S.diff=d.d||2;var c=COURTS[d.c];if(!c)return;modal(S,null);beginMatch(S,c,d.n,d.ro,false,true,d.seq);return}
    var M=S.M;
    if(d.t==='bk-m'&&M&&M.room&&!M.auth&&d.seq===M.seq){M.st=d.st;M.cl=d.cl;M.sc=d.sc;M.fouls=d.fl;M.ftA=d.fa;
      (d.a||[]).forEach(function(q){var a=M.byId[q[0]];if(!a||!a.bot)return;a.tx=q[1];a.tz=q[2];a.ty=q[3];a.tyaw=q[4];a.charging=!!(q[5]&1);a.block=(q[5]&2)?.3:0;a.def=!!(q[5]&4);a.pts=q[6]||0});
      var b=M.ball,h=d.b[6]?M.byId[d.b[6]]:null;if(h===S.me&&S.predT>0)h=null;
      if(h){b.h=h}else if(!(S.predT>0)){b.h=null;var tp=new T.Vector3(d.b[0],d.b[1],d.b[2]);if(b.p.distanceTo(tp)>.8)b.p.copy(tp);else b.p.lerp(tp,.35);b.v.set(d.b[3],d.b[4],d.b[5])}
      (d.pp||[]).forEach(function(q){var a=M.byId[q[0]];if(a)a.pts=q[1]});return}
    if(d.t==='bk-ev'){if(d.tp&&d.tp[0]===S.myId){S.me.x=d.tp[1];S.me.z=d.tp[2];S.me.vx=S.me.vz=0}if(d.x&&M&&M.room)S.C.pop(d.x,d.c);if(d.sw!=null&&S.hoops[d.sw])S.hoops[d.sw].sw=.55;return}
    if(d.t==='bk-me'&&M&&M.room&&!M.auth&&d.seq===M.seq){M.sc=d.sc;M.st='over';S.C.pop(d.w<0?'ÉGALITÉ !':TEAMN[d.w].toUpperCase()+' GAGNENT !',d.w<0?'#f1ece2':TEAMH[d.w]);finish(S,M,d.w);setTimeout(function(){if(S.M===M)closeMatch(S,M)},5000);return}
    if(d.t==='bk-a'&&M&&M.auth&&M.room){var a=M.byId[id];if(!a)return;var b2=M.ball;
      if(d.k==='shot'&&b2.h===a){doShot(S,M,a,new T.Vector3(d.p[0],d.p[1],d.p[2]),new T.Vector3(d.v[0],d.v[1],d.v[2]),{three:d.th,ft:d.ft,from:d.fr});if(d.ft&&M.ft){M.ft.fly=true;M.ft.t=0}}
      if(d.k==='pass'&&b2.h===a){var to=M.byId[d.to];if(to&&to.team===a.team)doPass(S,M,a,to)}
      if(d.k==='steal')steal(S,M,a)}}
  function netSend(S,dt){if(!S.room)return;var a=S.me;S.sendT=(S.sendT||0)-dt;if(S.sendT<=0){S.sendT=.1;var hb=!!(S.fb&&S.fb.h===a);try{net.relay({t:'bk-p',x:+a.x.toFixed(2),z:+a.z.toFixed(2),y:+a.y.toFixed(2),r:+a.yaw.toFixed(2),f:(a.charging?1:0)|(a.sit?2:0)|(hb?4:0)|(a.block>0?8:0)})}catch(e){}}
    var M=S.M;if(M&&M.room&&M.auth){S.mT=(S.mT||0)-dt;if(S.mT<=0){S.mT=.08;var b=M.ball;
      try{net.relay({t:'bk-m',seq:M.seq,fa:M.st==='ft'&&M.ft?M.ft.a.id:'',st:M.st,cl:+M.cl.toFixed(1),sc:M.sc,fl:M.fouls,b:[+b.p.x.toFixed(2),+b.p.y.toFixed(2),+b.p.z.toFixed(2),+b.v.x.toFixed(2),+b.v.y.toFixed(2),+b.v.z.toFixed(2),b.h?b.h.id:''],
        a:M.act.filter(function(q){return q.bot}).map(function(q){return [q.id,+q.x.toFixed(2),+q.z.toFixed(2),+q.y.toFixed(2),+q.yaw.toFixed(2),(q.charging?1:0)|(q.block>0?2:0)|(q.def?4:0),q.pts]}),pp:M.act.filter(function(q){return !q.bot}).map(function(q){return [q.id,q.pts]})})}catch(e){}}}}
  function ghostsStep(S,dt){var ids=(net&&net.players||[]).map(function(p){return p.id});Object.keys(S.gh).forEach(function(id){var g=S.gh[id];
      if(S.room&&ids.indexOf(id)<0&&!(S.M&&S.M.byId[id])){delActor(S,g);delete S.gh[id];return}
      var k=Math.min(1,dt*12);g.x+=(g.tx-g.x)*k;g.z+=(g.tz-g.z)*k;g.y=g.ty||0;var dy=(g.tyaw||0)-g.yaw;g.yaw+=Math.atan2(Math.sin(dy),Math.cos(dy))*k;g.sit=g.sitF?{}:null;
      var inM=S.M&&S.M.byId[id],hb=inM?S.M.ball.h===g:g.hb;if(!inM&&g.hb){if(!g.ball)g.ball=mkBall(S,'b-base');handBall(S,g,g.ball,dt);ballDraw(S,g.ball,dt)}else if(g.ball){delBall(S,g.ball);g.ball=null}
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
    for(var s=.35;s<=D;s+=.15){p.copy(base).addScaledVector(dir,s);if(p.y<.2||insideBox(S,p)||(inArena(a.x,a.z)&&!inArena(p.x,p.z,-.4))||(inArena(a.x,a.z)&&p.y>ARENA.h-1.5)){d=Math.max(.5,s-.3);break}}
    var cam=base.clone().addScaledVector(dir,d);if(!S.camInit){C.cam.position.copy(cam);S.camInit=1}C.cam.position.lerp(cam,Math.min(1,dt*16));C.cam.lookAt(base.clone().addScaledVector(dir,-6));
    var inside=inArena(C.cam.position.x,C.cam.position.z,.5)||inArena(a.x,a.z);S.ar.roof.visible=!inside;M3.follow(S,a.x,a.z)}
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
  function crowdStep(S,dt){var c=S.crowd;if(!c)return;S.cheerT=Math.max(0,(S.cheerT||0)-dt);if(S.cheerT<=0&&!c.was)return;c.was=S.cheerT>0;var m=new T.Matrix4(),t=performance.now()/1000;
    c.list.forEach(function(s,i){var up=S.cheerT>0?Math.abs(Math.sin(t*9+c.ph[i]))*.35:0;m.makeTranslation(s.x,s.y+.25+up,s.z);c.b.setMatrixAt(i,m);m.makeTranslation(s.x,s.y+.57+up,s.z);c.h.setMatrixAt(i,m)});c.b.instanceMatrix.needsUpdate=true;c.h.instanceMatrix.needsUpdate=true}
  function hoopsStep(S,dt){S.hoops.forEach(function(H){if(H.sw>0){H.sw-=dt;H.net.scale.y=1+Math.sin(H.sw*28)*.22*H.sw/.55}else if(H.net.scale.y!==1)H.net.scale.y=1;
      if(H.cool>0){H.cool-=dt;if(H.kind==='mini'&&H.lb)H.lb.material.opacity=.3}else if(H.kind==='mini'&&H.lb&&H.lb.material.opacity<1)H.lb.material.opacity=1});
    S.U.map&&(S.mapT=(S.mapT||0)-dt);if(S.mapT<=0){S.mapT=.15;mapDraw(S)}}
  function spawnSpot(i){var a=(i||0)*.9+1.2;return [Math.cos(a)*8,Math.sin(a)*8+1]}

  /* ---------------- déclaration du jeu ---------------- */
  PP.mini({id:'hoops',three:true,fov:62,ownOnline:true,recKey:function(){return 'pts'},
    intro:function(m){return 'Une ville entière pour jouer au basket ! Balade-toi, ramasse ton ballon, vise les <b>mini-paniers jaunes</b> pour gagner des zgegcoins, et dépense-les à la <b>Boutique du ballon</b> (nouveaux ballons, précision, grip, détente).<br>Sur chaque terrain, le rond jaune <b>« Jouer »</b> lance un match de 1 c. 1 à 4 c. 4 contre des robots : sorties, fautes, lancers francs, contres. Au <b>Palais</b>, des robots jouent en continu : assieds-toi dans les gradins pour les regarder.'+
      (m==='online'?'<br><br><b>En salon</b> : tout le monde est dans la même ville. Le chef du salon lance des matchs avec tout le salon sur le rond « Jouer ».':'')+'<br><i>Clique dans le jeu pour capturer la souris (caméra libre), Échap pour la libérer.</i>'},
    keys:'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> bouger · <kbd>Maj</kbd> sprint · <kbd>Espace</kbd> sauter · souris : caméra · clic maintenu (ou <kbd>J</kbd>) : tirer, relâche dans la zone verte · <kbd>R</kbd> / clic droit : passe · <kbd>F</kbd> voler / contrer · <kbd>E</kbd> interagir',
    init:function(S,C){S.box=[];S.hoops=[];S.racks=[];S.seats=[];S.gh={};S.C=C;S.diff=S.diff||2;world(S);mapBase(S);ui(S,C);
      S.room=!!(S.mode==='online'&&S.live&&net&&net.inRoom());S.myId=S.room?net.me.id:'me';var sp=S.room?spawnSpot(net.slot(net.me.id)):[0,8];
      S.me=mkActor(S,{id:S.myId,kind:'me',x:sp[0],z:sp[1]});S.me.skin=sv().e;S.cy=0;S.cp=.3;S.pwDir=1;S.M=null;S.ex=null;S.exT=S.live?.5:1e9;
      S.fb=mkBall(S,S.me.skin);S.fb.p.set(sp[0],BR,sp[1]-1.7);
      var pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(22*3),3));S.pv=new T.Points(pg,new T.PointsMaterial({color:0xffffff,size:.1,transparent:true,opacity:.6,depthWrite:false}));S.pv.visible=false;S.pv.frustumCulled=false;S.scene.add(S.pv);
      C.cam.position.set(sp[0]+3,4,sp[1]+7);C.cam.lookAt(0,1,-20);A.cur=S;S.camInit=0;
      if(S.room)C.listen(function(m,from){onNet(S,m,from)});pose(S,S.me,0,false);S.coinT=0},
    hud:function(S){if(!S.me)return '';var M=S.M;if(M)return '<span>Match <b>'+M.n+' c. '+M.n+'</b> · '+esc(M.court.n)+'</span><span>Tes points <b>'+S.me.pts+'</b></span>';
      return '<span>Balade libre</span><span>Aujourd\'hui <b>+'+earnedToday()+'</b> / '+CAP+' zgeg</span>'+(S.room?'<span>Salon <b>'+((net.players||[]).length)+'</b> joueurs</span>':'')},
    step:function(S,C,dt){if(!S.me)return;S.predT=Math.max(0,(S.predT||0)-dt);
      meStep(S,C,dt);aimStep(S,dt);
      if(S.M)matchStep(S,S.M,dt);
      freeStep(S,dt);
      if(S.ex){matchStep(S,S.ex,dt)}else{S.exT-=dt;if(S.exT<=0&&!(S.M&&S.M.court===COURTS[0])){S.exT=1e9;startExhib(S)}}
      pose(S,S.me,dt,!!myBall(S));ghostsStep(S,dt);hoopsStep(S,dt);crowdStep(S,dt);
      if(S.water)S.water.scale.y=1+Math.sin(S.t*6)*.15;
      camStep(S,C,dt);netSend(S,dt);
      S.tipT=(S.tipT||0)-dt;if(S.tipT<=0){S.tipT=.12;tipStep(S);boardStep(S);var cn=coins().toLocaleString('fr-FR')+' zgegcoins';if(S.U.coin.textContent!==cn){S.U.coin.textContent=cn;S.U.coin.classList.add('up');setTimeout(function(){S.U&&S.U.coin.classList.remove('up')},180)}}
      S.jbTT=(S.jbTT||0)-dt;if(S.jbTT<=0){S.jbTT=.5;jbDraw(S)}},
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
  PP._bk=function(){return A.cur};PP._bkD={charge:startCharge,release:release,interact:interact,shop:openShop,menu:openMenu,match:startMatch,courts:COURTS,pass:passMe,steal:stealMe,near:near};
})();

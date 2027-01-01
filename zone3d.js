/* Pixel Pause — zone3d.js : décors, matières et lumière de Zone Morte (01/01/2027).
   PP.zone : textures(TX) remplace les dessins des murs et des sols, murs() bâtit les cartes (socles, corniches, façades, arbres),
   cuire() calcule une fois la lumière des lampes sur toute la carte, et eclaire() la donne aux matières. Chargé après murs3d.js. */
(function(){
  'use strict';var T=window.THREE;if(!T||!window.PP||!PP.D3||!PP.murs)return;
  var Z={},D3=PP.D3,M3=PP.murs,LEG=!!window.PP_LEGER;PP.zone=Z;
  function toile(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
  function hex(c){return '#'+new T.Color(c).getHexString()}
  function nuance(c,k){var q=new T.Color(c);q.offsetHSL(0,0,k);return '#'+q.getHexString()}
  /* dessin qui se raccorde d'un bord à l'autre */
  function taches(g,w,h,n,a,r,cl,fo){for(var i=0;i<n;i++){var x=r()*w,y=r()*h,q=w*(.08+r()*.2),c=r()<.5?(cl||'255,255,255'):(fo||'70,60,60');[-w,0,w].forEach(function(dx){if(x+dx<-q||x+dx>w+q)return;var d=g.createRadialGradient(x+dx,y,0,x+dx,y,q);d.addColorStop(0,'rgba('+c+','+a+')');d.addColorStop(1,'rgba('+c+',0)');g.fillStyle=d;g.fillRect(x+dx-q,y-q,q*2,q*2)})}}
  function grain(g,w,h,n,a,r){for(var i=0;i<n;i++){g.fillStyle=(r()<.5?'rgba(255,255,255,':'rgba(40,35,40,')+(r()*a).toFixed(3)+')';var q=1+r()*1.6;g.fillRect(r()*w,r()*h,q,q)}}
  function rainure(g,x,y,w,h){var v=h>w;g.fillStyle='rgba(40,38,44,.42)';g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.4)';if(v)g.fillRect(x+w,y,2,h);else g.fillRect(x,y+h,w,2)}
  function coule(g,w,n,y0,r,a){for(var i=0;i<n;i++){var x=r()*w,l=30+r()*150,d=g.createLinearGradient(0,y0,0,y0+l);d.addColorStop(0,'rgba(70,55,45,'+a+')');d.addColorStop(1,'rgba(70,55,45,0)');g.fillStyle=d;g.fillRect(x,y0,2+r()*5,l)}}

  /* ================= matières ================= */
  Z.textures=function(TX){var N=LEG?512:1024,r=D3.des(41),G=LEG?.35:1;
    /* béton coffré : grands panneaux clairs, trous de coffrage, bas peint (4 m × 5,4 m) */
    TX.concrete=toile(N,N,function(g,w,h){var k=w/1024;g.fillStyle='#d6d1c6';g.fillRect(0,0,w,h);taches(g,w,h,26,.13,r);grain(g,w,h,9000*G,.13,r);var P=[0,.37,.74],i,j;
      for(j=0;j<3;j++)for(i=0;i<2;i++){g.fillStyle='rgba('+(r()<.5?'255,255,255':'60,55,60')+','+(r()*.07)+')';g.fillRect(i*w/2,P[j]*h,w/2,h*.37)}
      coule(g,w,16,h*.37,r,.13);coule(g,w,12,0,r,.16);
      var bas=h*.74;g.fillStyle='rgba(84,98,112,.62)';g.fillRect(0,bas,w,h-bas);taches(g,w,h,0,.1,r);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,bas-10*k,w,10*k);
      for(i=0;i<90;i++){g.fillStyle='rgba(225,220,210,'+(.1+r()*.35)+')';g.fillRect(r()*w,bas+r()*(h-bas),4+r()*22,1+r()*3)}
      for(j=0;j<2;j++)rainure(g,0,P[j]*h,w,5*k);rainure(g,0,0,5*k,h);rainure(g,w/2,0,5*k,bas);
      for(j=0;j<2;j++)for(i=0;i<4;i++){var x=w*[.07,.43,.57,.93][i],y=(P[j]+.185)*h;g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.arc(x+1.5*k,y+2*k,11*k,0,7);g.fill();g.fillStyle='#6f6b68';g.beginPath();g.arc(x,y,10*k,0,7);g.fill();g.fillStyle='#4a474a';g.beginPath();g.arc(x-1*k,y-1.5*k,6*k,0,7);g.fill()}});
    /* dalles de béton ciré */
    TX.bfloor=toile(N,N,function(g,w,h){g.fillStyle='#a5a29d';g.fillRect(0,0,w,h);taches(g,w,h,34,.12,r,0,'80,75,75');grain(g,w,h,10000*G,.12,r);for(var i=0;i<2;i++)for(var j=0;j<2;j++){g.fillStyle='rgba('+(r()<.5?'255,255,255':'60,55,60')+','+(r()*.1)+')';g.fillRect(i*w/2,j*h/2,w/2,h/2)}
      for(i=0;i<2;i++){rainure(g,0,i*h/2,w,w*.007);rainure(g,i*w/2,0,w*.007,h)}fissures(g,w,h,4,r);for(i=0;i<26;i++){g.strokeStyle='rgba(60,52,50,'+(.05+r()*.1)+')';g.lineWidth=2+r()*3;g.beginPath();var x=r()*w,y=r()*h,a=r()*6.3;g.arc(x,y,40+r()*160,a,a+.4+r()*.6);g.stroke()}});
    function fissures(g,w,h,n,r){for(var c=0;c<n;c++){var x=w*(.15+r()*.7),y=h*(.15+r()*.7),a=r()*6.3;g.strokeStyle='rgba(50,45,48,.5)';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);for(var s=0;s<9;s++){a+=(r()-.5)*1.1;x+=Math.cos(a)*w*.022;y+=Math.sin(a)*w*.022;g.lineTo(x,y)}g.stroke()}}
    /* tôle nervurée */
    TX.metal=toile(N,N,function(g,w,h){var n=16,p=w/n,i;g.fillStyle='#c3d2de';g.fillRect(0,0,w,h);for(i=0;i<n;i++){var d=g.createLinearGradient(i*p,0,(i+1)*p,0);d.addColorStop(0,'rgba(30,40,70,.34)');d.addColorStop(.2,'rgba(30,40,70,.06)');d.addColorStop(.34,'rgba(255,255,255,.34)');d.addColorStop(.6,'rgba(255,255,255,.05)');d.addColorStop(1,'rgba(30,40,70,.3)');g.fillStyle=d;g.fillRect(i*p,0,p,h)}
      taches(g,w,h,18,.1,r);grain(g,w,h,3000*G,.1,r);coule(g,w,16,h*.5,r,.22);coule(g,w,10,0,r,.2);
      g.fillStyle='#6b7a8a';g.fillRect(0,h*.49,w,h*.022);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(0,h*.49,w,h*.004);g.fillStyle='rgba(20,25,50,.3)';g.fillRect(0,h*.512,w,h*.008);for(i=0;i<8;i++){g.fillStyle='#dfe7ee';g.beginPath();g.arc((i+.5)*w/8,h*.501,w*.007,0,7);g.fill()}
      g.fillStyle='rgba(70,84,104,.75)';g.fillRect(0,h*.8,w,h*.2);g.fillStyle='#fffaf0';g.fillRect(0,h*.792,w,h*.012)});
    TX.wfloor=toile(N,N,function(g,w,h){g.fillStyle='#b9b6ae';g.fillRect(0,0,w,h);taches(g,w,h,30,.1,r,0,'95,85,75');grain(g,w,h,9000*G,.11,r);rainure(g,0,0,w,w*.006);rainure(g,0,0,w*.006,h);fissures(g,w,h,2,r);
      for(var t=0;t<7;t++){var y=r()*h,x=r()*w;g.strokeStyle='rgba(50,45,45,.1)';g.lineWidth=w*.016;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.2,y,x+w*.3,y+h*.1,x+w*.5,y+h*(.1+r()*.1));g.stroke()}});
    /* plafond : caissons et nervures */
    TX.ceil=toile(512,512,function(g,w,h){g.fillStyle='#aeaba8';g.fillRect(0,0,w,h);taches(g,w,h,14,.1,r);grain(g,w,h,3000*G,.1,r);for(var i=0;i<4;i++){g.fillStyle='rgba(40,38,46,.4)';g.fillRect(i*128,0,5,h);g.fillRect(0,i*128,w,5);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(i*128+5,0,2,h);g.fillRect(0,i*128+5,w,2)}});
    /* papier peint à médaillons (le lambris est en relief) */
    TX.wallpaper=toile(N,N,function(g,w,h){g.fillStyle='#e6dccb';g.fillRect(0,0,w,h);var n=8,p=w/n,i,j;for(i=0;i<n;i++){g.fillStyle=i%2?'rgba(255,255,255,.12)':'rgba(60,30,30,.07)';g.fillRect(i*p,0,p,h)}
      for(j=0;j<11;j++)for(i=0;i<5;i++){var x=(i*2+(j%2))*p,y=(j+.5)*p*.98;g.save();g.translate(x,y);g.scale(p/64,p/64);g.fillStyle='rgba(255,246,222,.6)';for(var q=0;q<4;q++){g.save();g.rotate(q*Math.PI/2);g.beginPath();g.moveTo(0,-4);g.bezierCurveTo(20,-16,16,-38,0,-50);g.bezierCurveTo(-16,-38,-20,-16,0,-4);g.fill();g.restore()}g.fillStyle='rgba(70,30,30,.24)';for(q=0;q<4;q++){g.save();g.rotate(q*Math.PI/2+Math.PI/4);g.beginPath();g.ellipse(0,-24,5,13,0,0,7);g.fill();g.restore()}g.beginPath();g.arc(0,0,6,0,7);g.fill();g.restore()}
      taches(g,w,h,20,.12,r,'255,240,210','60,35,30');coule(g,w,7,0,r,.2);grain(g,w,h,5000*G,.08,r)});
    TX.lambris=toile(512,256,function(g,w,h){g.fillStyle='#8d5b36';g.fillRect(0,0,w,h);for(var i=0;i<260;i++){g.fillStyle='rgba('+(r()<.5?'50,22,8':'255,205,150')+','+(r()*.13)+')';g.fillRect(r()*w,0,1+r()*3,h)}for(i=0;i<4;i++){var x=i*w/4,m=w*.035;g.fillStyle='rgba(40,16,6,.5)';g.fillRect(x+m,h*.14,w/4-2*m,h*.7);g.fillStyle='#a06c42';g.fillRect(x+m+4,h*.14+4,w/4-2*m-8,h*.7-8);g.fillStyle='rgba(255,220,170,.35)';g.fillRect(x+m+4,h*.84-6,w/4-2*m-8,2);g.fillStyle='rgba(40,16,6,.25)';g.fillRect(x+m+14,h*.14+14,w/4-2*m-28,h*.7-28);g.fillStyle='#96633c';g.fillRect(x+m+17,h*.14+17,w/4-2*m-34,h*.7-34)}g.fillStyle='rgba(40,16,6,.4)';g.fillRect(0,h*.95,w,h*.05)});
    /* mur de village : enduit clair, pans de bois, soubassement de pierres */
    TX.colombage=toile(N,N,function(g,w,h){g.fillStyle='#f3e6cd';g.fillRect(0,0,w,h);taches(g,w,h,26,.14,r,'255,255,250','190,150,110');grain(g,w,h,7000*G,.1,r);var b=w*.055;function po(x,y,l,a){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(80,50,30,.3)';g.fillRect(0,b*.5,l,b*.16);g.fillStyle='#8a5a38';g.fillRect(0,-b/2,l,b);for(var i=0;i<12;i++){g.fillStyle='rgba(50,24,10,'+(.1+r()*.2)+')';g.fillRect(0,-b/2+r()*b,l,1.5)}g.fillStyle='rgba(255,220,170,.28)';g.fillRect(0,-b/2,l,2);g.restore()}
      var H=h*.8;po(w*.03,H*.02,Math.hypot(w*.47,H*.43),Math.atan2(H*.43,w*.47));po(w*.97,H*.02,Math.hypot(w*.47,H*.43),Math.PI-Math.atan2(H*.43,w*.47));
      po(0,H*.03,w,0);po(0,H*.48,w,0);po(0,H*.97,w,0);po(0,0,H,Math.PI/2);po(w,0,H,Math.PI/2);po(w/2,0,H,Math.PI/2);
      var n=3,i,j,ph=(h-H)/n;g.fillStyle='#8f8578';g.fillRect(0,H,w,h-H);for(j=0;j<n;j++)for(i=-1;i<7;i++){var x=(i+(j%2)*.5)*w/6,c=185+r()*35;g.fillStyle='rgb('+(c|0)+','+((c-8)|0)+','+((c-24)|0)+')';rond(g,x+3,H+j*ph+3,w/6-6,ph-6,9);g.fill()}});
    TX.muret=toile(N,N,function(g,w,h){g.fillStyle='#94897a';g.fillRect(0,0,w,h);var n=11,ph=h/n,j,i;for(j=0;j<n;j++){var q=5,x0=-(j%2)*w/q/2;for(i=0;i<=q;i++){var c=186+r()*44,k=r()*12;g.fillStyle='rgb('+(c|0)+','+((c-6-k)|0)+','+((c-20-k)|0)+')';var x=x0+i*w/q;rond(g,x+4,j*ph+4,w/q-8,ph-8,13);g.fill();g.fillStyle='rgba(255,255,255,.22)';rond(g,x+8,j*ph+7,w/q-18,ph*.2,7);g.fill();g.fillStyle='rgba(60,45,40,.16)';rond(g,x+8,(j+1)*ph-ph*.26,w/q-18,ph*.16,7);g.fill()}}
      /* la première et la dernière colonne se raccordent */taches(g,w,h,18,.1,r,'255,255,240','90,110,60');grain(g,w,h,8000*G,.13,r);var d=g.createLinearGradient(0,h*.82,0,h);d.addColorStop(0,'rgba(100,130,55,0)');d.addColorStop(1,'rgba(96,128,52,.6)');g.fillStyle=d;g.fillRect(0,h*.82,w,h*.18)});
    function rond(g,x,y,w,h,q){q=Math.min(q,w/2,h/2);g.beginPath();g.moveTo(x+q,y);g.arcTo(x+w,y,x+w,y+h,q);g.arcTo(x+w,y+h,x,y+h,q);g.arcTo(x,y+h,x,y,q);g.arcTo(x,y,x+w,y,q);g.closePath()}
    /* rideau de fer, barricade, caisse */
    TX.shutter=toile(512,512,function(g,w,h){g.fillStyle='#a9b4bf';g.fillRect(0,0,w,h);for(var y=0;y<h;y+=32){var d=g.createLinearGradient(0,y,0,y+32);d.addColorStop(0,'rgba(30,35,60,.42)');d.addColorStop(.25,'rgba(255,255,255,.4)');d.addColorStop(.7,'rgba(255,255,255,0)');d.addColorStop(1,'rgba(30,35,60,.24)');g.fillStyle=d;g.fillRect(0,y,w,32)}taches(g,w,h,12,.1,r);coule(g,w,9,0,r,.2);
      g.fillStyle='#f6c81e';g.fillRect(0,h-64,w,64);g.fillStyle='#2b2830';for(var i=-2;i<9;i++){g.beginPath();g.moveTo(i*64,h-64);g.lineTo(i*64+32,h-64);g.lineTo(i*64+96,h);g.lineTo(i*64+64,h);g.fill()}grain(g,w,h,1400,.12,r)});
    TX.planks=toile(512,512,function(g,w,h){g.fillStyle='#4a2c18';g.fillRect(0,0,w,h);var n=6,p=h/n,i,k;for(i=0;i<n;i++){var c=new T.Color('#b98250').offsetHSL(0,0,(r()-.5)*.1);g.fillStyle='#'+c.getHexString();g.fillRect(0,i*p+4,w,p-8);for(k=0;k<22;k++){g.fillStyle='rgba(80,40,14,'+(.06+r()*.16)+')';g.fillRect(r()*w*.6,i*p+6+r()*(p-14),w*(.2+r()*.6),1.5)}g.fillStyle='rgba(255,230,185,.3)';g.fillRect(0,i*p+4,w,3);[24,w-36].forEach(function(x){g.fillStyle='#54504f';g.beginPath();g.arc(x+6,i*p+p/2,6,0,7);g.fill();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.arc(x+4,i*p+p/2-2,2,0,7);g.fill()})}
      g.save();g.translate(w/2,h/2);g.rotate(.62);g.fillStyle='rgba(50,24,8,.45)';g.fillRect(-w,-30,w*2,72);g.fillStyle='#a06c3e';g.fillRect(-w,-34,w*2,64);g.fillStyle='rgba(255,230,185,.3)';g.fillRect(-w,-34,w*2,4);g.restore()});
    TX.crate=M3.mat('caisse',0xc98f52).map;
    TX.tapis=toile(512,352,function(g,w,h){g.fillStyle='#8e2730';g.fillRect(0,0,w,h);function cadre(m,l,c){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(m,m,w-2*m,h-2*m)}cadre(14,10,'#e6bf74');cadre(34,18,'#27365e');cadre(54,5,'#e6bf74');for(var i=0;i<22;i++){g.fillStyle=i%2?'#e6bf74':'#c8504a';g.beginPath();g.arc(44+i*(w-88)/21,34,5,0,7);g.arc(44+i*(w-88)/21,h-34,5,0,7);g.fill()}
      g.save();g.translate(w/2,h/2);for(i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);g.fillStyle=i%2?'#27365e':'#e6bf74';g.beginPath();g.ellipse(0,-58,20,42,0,0,7);g.fill();g.fillStyle='#c8504a';g.beginPath();g.ellipse(0,-58,9,24,0,0,7);g.fill();g.restore()}g.fillStyle='#27365e';g.beginPath();g.arc(0,0,32,0,7);g.fill();g.fillStyle='#f0d9a0';g.beginPath();g.arc(0,0,16,0,7);g.fill();g.restore();for(i=0;i<5000;i++){g.fillStyle='rgba('+(r()<.5?'0,0,0':'255,240,220')+','+r()*.1+')';g.fillRect(r()*w,r()*h,2,2)}});
    TX.sang=toile(256,256,function(g,w){g.clearRect(0,0,w,w);g.fillStyle='#7d1414';function b(x,y,q){g.beginPath();g.arc(x,y,q,0,7);g.fill()}b(128,128,44);for(var i=0;i<34;i++){var a=r()*6.3,d=20+r()*70;b(128+Math.cos(a)*d,128+Math.sin(a)*d,Math.max(2,(100-d)*.27*r()+3))}g.globalCompositeOperation='source-atop';var e=g.createRadialGradient(118,112,6,128,128,90);e.addColorStop(0,'rgba(170,40,34,.7)');e.addColorStop(1,'rgba(60,6,10,.5)');g.fillStyle=e;g.fillRect(0,0,w,w)});
    TX.sang.wrapS=TX.sang.wrapT=T.ClampToEdgeWrapping};

  /* ================= lumière cuite ================= */
  /* une image de la carte vue de dessus : chaque point dit combien de lumière les lampes y envoient, murs compris */
  var U={zlT:{value:null},zlS:{value:new T.Vector4(1,1,0,0)}},QT=LEG?3:5;Z.U=U;(function(){var t=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);t.needsUpdate=true;U.zlT.value=t})();
  Z.cuire=function(G,W,H,S,lampes,base){var w=W*QT,h=H*QT,a=new Float32Array(w*h*3),i,j,c=new T.Color(),b=new T.Color(base||0);
    function mur(x,y){var q=G[y];return !q||q[x]==null||q[x]==='#'}
    lampes.forEach(function(l){c.set(l.c).multiplyScalar(l.i==null?1:l.i);var R=l.r||10,lx=l.x/S*QT,lz=l.z/S*QT,q=R/S*QT,x0=Math.max(0,Math.floor(lx-q)),x1=Math.min(w-1,Math.ceil(lx+q)),y0=Math.max(0,Math.floor(lz-q)),y1=Math.min(h-1,Math.ceil(lz+q));
      for(j=y0;j<=y1;j++)for(i=x0;i<=x1;i++){if(mur(Math.floor(i/QT),Math.floor(j/QT)))continue;var dx=i+.5-lx,dz=j+.5-lz,d=Math.sqrt(dx*dx+dz*dz)/q;if(d>=1)continue;var n=Math.ceil(d*q/1.5),k,ok=1;for(k=1;k<n;k++){if(mur(Math.floor((lx+dx*k/n)/QT),Math.floor((lz+dz*k/n)/QT))){ok=.1;break}}
        var f=(1-d*d);f=f*f*ok,k=(j*w+i)*3;a[k]+=c.r*f;a[k+1]+=c.g*f;a[k+2]+=c.b*f}});
    /* deux passages de flou qui ne traversent pas les murs, puis les murs prennent la lumière de leur voisin */
    for(var p=0;p<4;p++){var o=new Float32Array(a);for(j=0;j<h;j++)for(i=0;i<w;i++){var m=mur(Math.floor(i/QT),Math.floor(j/QT));if(m&&p<2)continue;var s0=0,s1=0,s2=0,n2=0;for(var v=-1;v<=1;v++)for(var u=-1;u<=1;u++){var X=i+u,Y=j+v;if(X<0||Y<0||X>=w||Y>=h)continue;var K=(Y*w+X)*3;if(mur(Math.floor(X/QT),Math.floor(Y/QT))&&!(p>2&&o[K]))continue;s0+=o[K];s1+=o[K+1];s2+=o[K+2];n2++}if(n2&&(!m||!o[(j*w+i)*3])){K=(j*w+i)*3;a[K]=s0/n2;a[K+1]=s1/n2;a[K+2]=s2/n2}}}
    var D=new Uint8Array(w*h*4);for(i=0;i<w*h;i++){D[i*4]=Math.min(255,Math.sqrt((a[i*3]+b.r)/4)*255);D[i*4+1]=Math.min(255,Math.sqrt((a[i*3+1]+b.g)/4)*255);D[i*4+2]=Math.min(255,Math.sqrt((a[i*3+2]+b.b)/4)*255);D[i*4+3]=255}
    if(U.zlT.value)U.zlT.value.dispose();var t=new T.DataTexture(D,w,h);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;U.zlT.value=t;U.zlS.value.set(1/(W*S),1/(H*S),1,0)};
  Z.eteint=function(){U.zlS.value.z=0};
  Z.eclaire=function(m){if(!m||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial)||m.userData.zl)return m;m.userData.zl=1;var av=m.onBeforeCompile,ck=m.customProgramCacheKey;
    m.onBeforeCompile=function(s,R){if(av)av.call(m,s,R);s.uniforms.zlT=U.zlT;s.uniforms.zlS=U.zlS;
      s.vertexShader='varying vec3 zlP,zlN;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 zq=vec4(transformed,1.);vec3 zn=objectNormal;\n#ifdef USE_INSTANCING\nzq=instanceMatrix*zq;zn=mat3(instanceMatrix)*zn;\n#endif\nzlP=(modelMatrix*zq).xyz;zlN=mat3(modelMatrix)*zn;}');
      s.fragmentShader='uniform sampler2D zlT;uniform vec4 zlS;varying vec3 zlP,zlN;\n'+s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{vec3 zn=normalize(zlN+vec3(0.,1e-4,0.));vec3 zc=texture2D(zlT,(zlP.xz+zn.xz*.75)*zlS.xy).rgb;zc*=zc*4.;reflectedLight.directDiffuse+=diffuseColor.rgb*zc*zlS.z*(zn.y<-.5?.5:.82+.18*zn.y)*mix(1.12,.8,clamp(zlP.y*.2,0.,1.));}')};
    m.customProgramCacheKey=function(){return 'zl|'+(ck?ck.call(m):'')};m.needsUpdate=true;return m};
  Z.eclaireTout=function(sc){sc.traverse(function(o){var m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(function(q){if(!q.vertexColors)Z.eclaire(q)})})};

  /* ================= bâti ================= */
  var mx=new T.Matrix4(),qt=new T.Quaternion(),YY=new T.Vector3(0,1,0);
  function pose(sc,geo,mat,l,o){/* l : [x,y,z,ry,sx,sy,sz] */if(!l.length)return null;o=o||{};var m=new T.InstancedMesh(geo,mat,l.length);l.forEach(function(e,i){mx.compose(new T.Vector3(e[0],e[1],e[2]),qt.setFromAxisAngle(YY,e[3]||0),new T.Vector3(e[4]||1,e[5]||1,e[6]||1));m.setMatrixAt(i,mx);if(e[7]!=null)m.setColorAt(i,new T.Color(e[7]))});m.castShadow=!!o.o;m.receiveShadow=o.r!==false;m.raycast=function(){};sc.add(m);return m}
  Z.pose=pose;
  /* faces visibles des murs : [x, z, angle, case libre devant] */
  Z.faces=function(G,W,H,S,ok){var l=[];for(var z=0;z<H;z++)for(var x=0;x<W;x++){if(G[z][x]!=='#'||ok&&!ok(x,z))continue;[[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]].forEach(function(d){var q=G[z+d[1]];if(!q||q[x+d[0]]==null||q[x+d[0]]==='#')return;l.push([(x+.5+d[0]/2)*S,(z+.5+d[1]/2)*S,d[2],x+d[0],z+d[1],x,z])})}return l};
  function lam(o){return new T.MeshLambertMaterial(o)}Z.lam=lam;
  /* socle, corniche, poteaux d'angle */
  Z.relief=function(sc,f,S,WH,o){function bande(h,e,y,m){pose(sc,new T.BoxGeometry(S+e*2,h,e*2),m,f.map(function(q){return [q[0],y,q[1],q[2]]}))}
    (o.bandes||[]).forEach(function(b){bande(b[0],b[1],b[2],b[3])});
    if(o.piliers){var vu={},l=[];f.forEach(function(q){if((q[5]*3+q[6]*5+Math.round(q[2]*2))%(o.pas||2)!==0)return;var k=q.join();if(vu[k])return;vu[k]=1;l.push([q[0],WH/2,q[1],q[2]])});pose(sc,new T.BoxGeometry(o.pl||.5,WH,(o.pe||.16)*2),o.piliers,l)}};
  Z.matSol=function(c,k,o){return D3.matSol(c,k,o)};

  /* façades d'immeubles de ville : rez-de-chaussée (vitrines, murs de pierre) et étages */
  Z.immeubles=function(sc,l,S,BH,o){/* l : [cx,cz,groupe,teinte] */var RC=4.3,hau=BH-RC,gr={},vit={},NUIT=o.nuit;
    var bg=new T.BoxGeometry(S,RC,S),hg=new T.BoxGeometry(S,hau,S),uv=hg.attributes.uv,i;for(i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.5,uv.getY(i)*.5);
    l.forEach(function(e){var k=['classique','brique','moderne'][e[2]%3];(gr[k]=gr[k]||[]).push([e[0],RC+hau/2,e[1],0,1,1,1,e[3]]);var v=(Math.floor(e[0]/S)*5+Math.floor(e[1]/S)*3)%7,q=v<5?'v'+(v%4):'m';(vit[q]=vit[q]||[]).push([e[0],RC/2,e[1],0])});
    Object.keys(gr).forEach(function(k){var m0=M3.facade(k,k==='brique'?0xd9a58a:0xf1e6d4),m=lam({map:m0.map});if(NUIT){m.emissive.set(0xffffff);m.emissiveMap=fenetres(k)}pose(sc,hg,m,gr[k],{o:1})});
    Object.keys(vit).forEach(function(k){var m0=k==='m'?M3.mat('pierre',0xe9dcc6):M3.mat('vitrine',0x39343f,+k[1]),m=lam({map:m0.map});if(NUIT&&k!=='m'){m.emissive.set(0xb0a090);m.emissiveMap=m0.map}pose(sc,bg,m,vit[k],{o:1})});
    return {vit:vit,RC:RC}};
  var FE={};function fenetres(k){if(FE[k])return FE[k];var r=D3.des(k.length*5);return FE[k]=toile(512,512,function(g,w,h){g.fillStyle='#000';g.fillRect(0,0,w,h);var p=w/4,i,j;for(j=0;j<4;j++)for(i=0;i<4;i++){if(r()<.4)continue;var b=k==='classique'?[.33,.25,.34,.56]:k==='brique'?[.285,.26,.43,.53]:[.02,.24,.56,.52],x=(i+b[0])*p,y=(j+b[1])*p,a=b[2]*p,e=b[3]*p,c=['#ffcf7a','#ffe2a8','#ffb95e','#a8dcff'][Math.floor(r()*4)],d=g.createLinearGradient(0,y,0,y+e);d.addColorStop(0,c);d.addColorStop(1,nuance(c,-.22));g.fillStyle=d;g.fillRect(x,y,a,e);g.fillStyle='rgba(30,15,10,.55)';g.fillRect(x+a/2-p*.012,y,p*.024,e);if(r()<.4)g.fillRect(x,y+e*(.45+r()*.3),a*.4,e)}})}
  Z.facadeLoin=function(k,nuit){var c={classique:0xf1e6d4,brique:0xd9a58a,moderne:0xe8e2d8,verre:0x7fb6d8}[k],m=lam({map:M3.facade(k,c).map});if(nuit){m.emissive.set(0xffffff);m.emissiveMap=fenetres(k)}return m};
  /* stores rayés au-dessus des vitrines */
  Z.stores=function(sc,f,y){var g=M3.formeStore(),c=[0xe2361b,0x2f7fd0,0x3a9a55,0xf0a020],l=[[],[],[],[]];f.forEach(function(q){l[(q[5]+q[6])%4].push([q[0],y,q[1],q[2],1.35,1.2,1.15])});l.forEach(function(e,i){if(e.length)pose(sc,g,lam({map:M3.mat('store',c[i]).map,side:T.DoubleSide}),e,{o:1})})};

  /* même chose à l'intérieur d'un objet (armurerie, distributeur) : les pièces qui bougent ou transparentes restent à part */
  Z.fondDans=function(g,sauf){var par={},inv;g.updateMatrixWorld(true);inv=new T.Matrix4().copy(g.matrixWorld).invert();g.traverse(function(o){var m=o.material;if(!o.isMesh||!o.visible||Array.isArray(m)||m.transparent||sauf.indexOf(o)>=0||!o.geometry.index||!o.geometry.attributes.uv||o.geometry.attributes.color)return;
      var k=[m.type,m.color&&m.color.getHex(),m.roughness,m.metalness,m.map&&m.map.uuid,m.emissive&&m.emissive.getHex(),m.emissiveIntensity,m.emissiveMap&&m.emissiveMap.uuid,m.side].join(),e=par[k]||(par[k]={m:m,l:[],o:[]}),c=o.geometry.clone();c.applyMatrix4(mx.multiplyMatrices(inv,o.matrixWorld));e.l.push(c);e.o.push(o)});
    Object.keys(par).forEach(function(k){var e=par[k];if(e.l.length<2)return;var m=M3.fonds(e.l,e.m);m.raycast=function(){};g.add(m);e.o.forEach(function(o){o.visible=false});e.l.forEach(function(c){c.dispose()})})};
  /* rassemble des objets faits de plein de petites pièces en quelques dessins ; les pièces d'origine ne servent plus qu'aux balles */
  Z.fond=function(sc,groupes){var par={};groupes.forEach(function(g){g.updateMatrixWorld(true);var s=Math.floor(g.position.x/44)+'_'+Math.floor(g.position.z/44);g.traverse(function(o){if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||!o.geometry.index||!o.geometry.attributes.uv)return;var k=s+o.material.uuid,e=par[k]||(par[k]={m:o.material,l:[]}),c=o.geometry.clone();c.applyMatrix4(o.matrixWorld);e.l.push(c);o.layers.set(0);o.visible=false})});
    Object.keys(par).forEach(function(k){var m=M3.fonds(par[k].l,par[k].m);m.castShadow=m.receiveShadow=true;m.raycast=function(){};if(!m.parent)sc.add(m);par[k].l.forEach(function(g){g.dispose()})})};
})();

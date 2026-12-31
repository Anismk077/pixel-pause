/* Pixel Pause — les effets communs des jeux 2D (31/12/2026) : lumière, feu, fumée, eau, textures et décors.
   Tout est préparé une fois dans de petites images, puis seulement recopié : ça reste fluide sur téléphone.
   Le feu, la fumée et les explosions ne gardent rien en mémoire : même temps t et même numéro n, même dessin.

   cache(clé, w, h, f, z)      : une image dessinée une seule fois par f(g), z fois plus fine que l'écran
   halo(g,x,y,r,c,a)           : lumière ronde ;                 ombre(g,x,y,rx,ry,a) : ombre douce au sol
   flamme(g,x,y,z,t,n)         : feu animé de hauteur z ;        fumee(g,x,y,z,t,n,c)  : colonne de fumée
   explosion(g,x,y,z,e,n)      : e de 0 à 1 ;                    gerbe(g,x,y,z,e,n)    : obus qui tombe dans l'eau
   eau(g,x,y,w,h,t,c)          : mer qui bouge ;                 grain(g,x,y,w,h,k,a)  : texture 'grain', 'bois', 'feutre' ou 'eau'
   table(g,W,H,c)              : le fond éclairé des jeux de plateau et de cartes */
window.PP_BEAU=(function(){
  'use strict';
  var LG=!!window.PP_LEGER,LG0=LG,IM={},NI=0,SP={},TX={},PT=typeof WeakMap==='function'?new WeakMap():null;
  function toile(w,h){var c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
  function cache(k,w,h,f,z){var i=IM[k];if(i)return i;if(NI>260){IM={};NI=0}z=z||(LG?1.75:2.5);i=toile(w*z,h*z);var g=i.getContext('2d');g.scale(z,z);f(g,w,h);IM[k]=i;NI++;return i}
  function rgb(c){if(c.charAt(0)!=='#'){var m=c.match(/[\d.]+/g);return [+m[0],+m[1],+m[2]]}if(c.length<6)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];var n=parseInt(c.slice(1),16);return [n>>16,n>>8&255,n&255]}
  function rgba(c,a){var v=rgb(c);return 'rgba('+v[0]+','+v[1]+','+v[2]+','+a+')'}
  /* plus sombre (k < 0) ou plus clair (k > 0) */
  function ton(c,k){return 'rgb('+rgb(c).map(function(v){return Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)))}).join(',')+')'}
  function cl(v){return v<0?0:v>1?1:v}
  function al(n){var s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
  function rond(c,m){var k=c+(m||0),i=SP[k];if(i)return i;i=toile(64,64);var g=i.getContext('2d'),d=g.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,rgba(c,1));d.addColorStop(m?.55:.25,rgba(c,m?.8:.5));d.addColorStop(1,rgba(c,0));g.fillStyle=d;g.fillRect(0,0,64,64);SP[k]=i;return i}
  function pose(g,i,x,y,r,a){if(a<=.01||r<=0)return;var o=g.globalAlpha;g.globalAlpha=o*Math.min(1,a);g.drawImage(i,x-r,y-r,r*2,r*2);g.globalAlpha=o}
  function halo(g,x,y,r,c,a){var o=g.globalCompositeOperation;g.globalCompositeOperation='lighter';pose(g,rond(c),x,y,r,a==null?.5:a);g.globalCompositeOperation=o}
  function ombre(g,x,y,rx,ry,a){var o=g.globalAlpha;g.globalAlpha=o*(a==null?.4:a);g.drawImage(rond('#000000',1),x-rx,y-ry,rx*2,ry*2);g.globalAlpha=o}

  /* ---------- feu, fumée, explosions ---------- */
  function flamme(g,x,y,z,t,n){var i,N=LG?7:11,o=g.globalCompositeOperation;n=n||0;pose(g,rond('#ff6a1a'),x,y-z*.25,z*.85,.35+.08*Math.sin(t*13+n));
    for(i=0;i<N;i++){var v=1.15+al(n+i)*.7,f=(t*v+al(n*3+i*7))%1,b=(al(n*5+i*3)-.5)*z*.42,w=Math.sin(t*5+i*2+n)*z*.09*f,r=z*(.27*(1-f*.72)),a=f<.12?f/.12:1-Math.pow(f,1.6);pose(g,rond('#d8290f',1),x+b*(1-f*.75)+w,y-f*z*.95,r*1.18,a*.75)}
    g.globalCompositeOperation='lighter';
    for(i=0;i<N;i++){v=1.3+al(n+i+40)*.8;f=(t*v+al(n*2+i*5+9))%1;b=(al(n*4+i*3+2)-.5)*z*.26;w=Math.sin(t*6+i*2+n)*z*.06*f;a=f<.1?f/.1:1-f;pose(g,rond('#ff8a1e',1),x+b*(1-f*.8)+w,y-f*z*.66,z*.2*(1-f*.7),a*.7)}
    pose(g,rond('#ffe08a',1),x,y-z*.05,z*.17*(1+.12*Math.sin(t*17+n)),.85);g.globalCompositeOperation=o;
    for(i=0;i<3;i++){f=(t*(.7+al(n+i)*.5)+al(n*9+i))%1;pose(g,rond('#ffd27a'),x+Math.sin(t*3+i*4+n)*z*.3*f+(al(n+i*2)-.5)*z*.3,y-f*z*1.5,z*.05,(1-f))}}
  function fumee(g,x,y,z,t,n,c){var N=LG?5:8,i;n=n||0;c=c||'#2b2a2c';for(i=0;i<N;i++){var f=(t*.34+i/N+al(n)*.9)%1,q=al(n*7+i);pose(g,rond(c,1),x+f*z*.55+Math.sin(f*5+i+n)*z*.09,y-f*z*1.5,z*(.13+.33*f)*(.8+q*.4),(f<.15?f/.15:1-(f-.15)/.85)*.5)}}
  function explosion(g,x,y,z,e,n){var i,a,d,o=g.globalCompositeOperation,s=1-Math.pow(1-e,3);n=n||0;
    if(e<.3){g.globalCompositeOperation='lighter';pose(g,rond('#fff1c4'),x,y,z*2.6*(.5+e*2),1-e/.3);g.globalCompositeOperation=o}
    if(e<.6){g.strokeStyle='rgba(255,236,200,'+(.7*(1-e/.6))+')';g.lineWidth=z*.09*(1-e/.6)+1;g.beginPath();g.arc(x,y,z*1.7*s,0,6.29);g.stroke()}
    for(i=0;i<(LG?8:14);i++){a=i*2.4+n;d=z*(.25+.75*al(n+i))*s;pose(g,rond('#2a2523',1),x+Math.cos(a)*d*1.1,y+Math.sin(a)*d*.9-z*.7*e*e,z*(.35+.45*s)*(.7+al(i+n)*.5),(e<.2?e/.2:1-(e-.2)/.8)*.62)}
    if(e<.7){var k=1-e/.7;for(i=0;i<(LG?9:16);i++){a=i*1.9+n;d=z*.85*al(n*2+i)*s;pose(g,rond('#d62d0c',1),x+Math.cos(a)*d,y+Math.sin(a)*d-z*.25*e,z*.46*k*(.7+al(i)*.6)+z*.08,k)}
      g.globalCompositeOperation='lighter';for(i=0;i<(LG?6:10);i++){a=i*2.2+n;d=z*.55*al(n*3+i)*s;pose(g,rond('#ff9a2a',1),x+Math.cos(a)*d,y+Math.sin(a)*d-z*.2*e,z*.36*k,k*.8)}pose(g,rond('#fff0b0',1),x,y,z*.5*k*k,k);g.globalCompositeOperation=o}
    g.save();for(i=0;i<(LG?8:14);i++){a=i*.45*3.1+n*1.7;d=z*(.7+1.5*al(n*5+i))*s;var X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.85+z*.9*e*e-z*.4*Math.sin(e*3.14);g.globalAlpha=1-e;if(i%3){g.fillStyle='#2c2724';g.save();g.translate(X,Y);g.rotate(e*9+i);g.fillRect(-z*.06,-z*.035,z*.12,z*.07);g.restore()}else{g.globalAlpha=1;pose(g,rond('#ffb648'),X,Y,z*.13,1-e)}}g.restore()}
  /* la gerbe d'eau : une colonne qui monte, retombe en gouttes, et des ronds dans l'eau */
  function gerbe(g,x,y,z,e,n){var i,a,h=Math.sin(Math.min(1,e*1.25)*3.14),k;n=n||0;
    for(i=0;i<3;i++){k=cl(e*1.5-i*.2);if(k<=0||k>=1)continue;g.strokeStyle='rgba(235,248,255,'+(.75*(1-k))+')';g.lineWidth=Math.max(1,z*.07*(1-k*.6));g.beginPath();g.ellipse(x,y+z*.1,z*(.2+.75*k),z*(.12+.45*k),0,0,6.29);g.stroke()}
    pose(g,rond('#eaf7ff',1),x,y+z*.08,z*.42*(1-e*.4),(1-e)*.75);
    if(h>0){for(i=0;i<16;i++){k=(i%8)/7;var c2=i<8?0:(i%2?1:-1)*.22;pose(g,rond(i%3?'#ffffff':'#bfe4f7',1),x+((al(n+i)-.5)*.16+c2*k)*z,y-k*h*z*(i<8?1.25:.8),z*(.27-.13*k)*(1.1-e*.4),(1-e*.75)*.95)}}
    for(i=0;i<(LG?9:16);i++){a=al(n*3+i)*6.28;var d=z*(.25+.7*al(n+i*2))*e,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.55-Math.sin(e*3.14)*z*(.5+.9*al(n*2+i));pose(g,rond('#ffffff',1),X,Y,z*.055*(1.3-e),1-e*e)}}

  /* ---------- textures (carrés qui se répètent) ---------- */
  function texture(k){if(TX[k])return TX[k];var Z=256,c=toile(Z,Z),g=c.getContext('2d'),im=g.createImageData(Z,Z),d=im.data,x,y,i,v,a;
    if(k==='eau'){/* les reflets du soleil dans l'eau : on éclaire là où deux cellules se touchent */
      var P=[];for(i=0;i<30;i++)P.push([al(i+1)*Z,al(i+77)*Z]);
      for(y=0;y<Z;y++)for(x=0;x<Z;x++){var m=1e9,m2=1e9,xx=x+Math.sin(y*6.283/64)*5,yy=y+Math.sin(x*6.283/64)*5;for(i=0;i<30;i++){var dx=Math.abs(xx-P[i][0]),dy=Math.abs(yy-P[i][1]);if(dx>Z/2)dx=Math.abs(Z-dx);if(dy>Z/2)dy=Math.abs(Z-dy);v=dx*dx+dy*dy*1.7;if(v<m){m2=m;m=v}else if(v<m2)m2=v}a=1-(Math.sqrt(m2)-Math.sqrt(m))/11;i=(y*Z+x)*4;d[i]=d[i+1]=d[i+2]=255;d[i+3]=a>0?a*a*a*255:0}}
    else for(y=0;y<Z;y++)for(x=0;x<Z;x++){i=(y*Z+x)*4;v=Math.random();
      if(k==='bois'){a=Math.sin((y+7*Math.sin(x*6.283/256+1)+3*Math.sin(x*6.283*2/256))*6.283/16+3*Math.sin(y*6.283/128));v=a*.45+(v-.5)*.5+.35*Math.sin(y*6.283*9/256)}
      else if(k==='feutre')v=(v-.5)*.9+((x+y)%4<2?.18:-.18)*((x-y+Z)%4<2?1:.4);else v=(v-.5)*1.2;
      d[i]=d[i+1]=d[i+2]=v>0?255:0;d[i+3]=Math.min(255,Math.abs(v)*(k==='bois'?95:120))}
    g.putImageData(im,0,0);return TX[k]=c}
  function motif(g,k){var m=PT&&PT.get(g);if(!m){m={};if(PT)PT.set(g,m)}return m[k]||(m[k]=g.createPattern(texture(k),'repeat'))}
  function grain(g,x,y,w,h,k,a,dx,dy,z){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalAlpha*=a;g.translate(x+(dx||0),y+(dy||0));z=z||1;g.scale(z,z);g.fillStyle=motif(g,k);g.fillRect(-(dx||0)/z,-(dy||0)/z,w/z,h/z);g.restore()}
  /* la mer : du profond au clair, deux nappes de reflets qui se croisent */
  function eau(g,x,y,w,h,t,c,z){c=c||'#1d6fa5';z=z||1;var i=cache('eau'+c+Math.round(w)+'x'+Math.round(h),w/4,h/4,function(g,w,h){var d=g.createRadialGradient(w*.38,h*.3,0,w*.5,h*.5,Math.max(w,h)*.8);d.addColorStop(0,ton(c,.16));d.addColorStop(.5,c);d.addColorStop(1,ton(c,-.38));g.fillStyle=d;g.fillRect(0,0,w,h)},1);g.drawImage(i,x,y,w,h);
    grain(g,x,y,w,h,'eau',.2,t*7,t*4,.75*z);if(!LG)grain(g,x,y,w,h,'eau',.13,-t*9+40,t*5+90,.48*z)}
  function vignette(g,x,y,w,h,a){var i=cache('vig',64,64,function(g){var d=g.createRadialGradient(32,30,14,32,32,46);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=d;g.fillRect(0,0,64,64)},1),o=g.globalAlpha;g.globalAlpha=o*a;g.drawImage(i,x,y,w,h);g.globalAlpha=o}
  function table(g,W,H,c){var i=cache('table'+c+W+'x'+H,W,H,function(g){g.fillStyle=ton(c,-.22);g.fillRect(0,0,W,H);grain(g,0,0,W,H,'feutre',.16);var d=g.createRadialGradient(W/2,H*.42,20,W/2,H*.45,Math.hypot(W,H)*.6);d.addColorStop(0,rgba(ton(c,.32),.55));d.addColorStop(.45,rgba(c,.25));d.addColorStop(1,'rgba(0,0,0,.52)');g.fillStyle=d;g.fillRect(0,0,W,H)},LG?1:1.5);g.drawImage(i,0,0,W,H)}
  return {cache:cache,ton:ton,rgba:rgba,al:al,halo:halo,ombre:ombre,pose:pose,rond:rond,flamme:flamme,fumee:fumee,explosion:explosion,gerbe:gerbe,grain:grain,eau:eau,vignette:vignette,table:table,LG:LG0,
    /* eco(true) : dessin plus simple, pour les petites démonstrations du menu et du parcours */eco:function(v){LG=LG0||!!v}};
})();

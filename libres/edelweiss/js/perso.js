/* Pixel Pause : ton perso dans Edelweiss. La texture de l'alpiniste (assets/models/hero-texture-0.png)
   est faite de 9 couleurs : on remplace chacune par la couleur qui correspond dans ton perso. */
(function(){
  var sk={top:'#e2361b',top2:'#17120e',bot:'#2a3a5a',skin:'#e4b48e',hair:'#2b1b12',acc:'#d4a32a',shoe:'#f1ece2'};
  try{if(window.PPB&&PPB.skin)sk=PPB.skin()}catch(e){}
  var test=(location.search.match(/[?&]grille=(\d)/)||[])[1];
  /* couleur d'origine → couleur de ton perso */
  /* repéré en peignant chaque couleur à part : haut, short, peau, cheveux, chaussures, accessoire */
  var MAP={fffaf5:sk.top,e71908:sk.bot,ffcfa9:sk.skin,b97315:sk.hair,'643800':sk.shoe,'6dcff6':sk.acc};
  var c=document.createElement('canvas');c.width=c.height=64;window.ppSkinCanvas=c;
  var im=new Image();
  im.onload=function(){
    var g=c.getContext('2d');g.drawImage(im,0,0,64,64);
    var d=g.getImageData(0,0,64,64),p=d.data,seen=[];
    for(var i=0;i<p.length;i+=4){
      var hex=((1<<24)|(p[i]<<16)|(p[i+1]<<8)|p[i+2]).toString(16).slice(1);
      if(seen.indexOf(hex)<0)seen.push(hex);
      var PAL=['#ff0000','#00ff00','#0000ff','#ffff00','#ff00ff','#00ffff','#ffffff','#000000','#ff8800','#8800ff'];var to=test!=null?PAL[seen.indexOf(hex)]:MAP[hex];
      if(to){var n=parseInt(to.replace('#',''),16);p[i]=n>>16&255;p[i+1]=n>>8&255;p[i+2]=n&255}
    }
    g.putImageData(d,0,0);
    if(window.ppSkinTexRef)window.ppSkinTexRef.needsUpdate=true;
    window.ppCouleursVues=seen;
  };
  im.src='assets/models/hero-texture-0.png';
})();

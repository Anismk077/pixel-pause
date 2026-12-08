/* HexGL dans Pixel Pause : départ direct (le menu est celui du site), mode Normal ou Difficile,
   vaisseau aux couleurs de ton perso, chrono et fin de course envoyés au site. */
(function(){
  'use strict';
  var B=window.PPB;if(!B||!B.on)return;
  var hard=B.mode==='hard'?1:0,sk=B.skin();
  /* vaisseau repeint : la texture de la coque est teintée avec la couleur de ton haut */
  function tint(tex){try{var img=tex&&tex.image;if(!img||!img.width)return;var c=document.createElement('canvas');c.width=img.width;c.height=img.height;var g=c.getContext('2d');
    g.drawImage(img,0,0);g.globalCompositeOperation='multiply';g.globalAlpha=.65;g.fillStyle=sk.top;g.fillRect(0,0,c.width,c.height);
    g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);tex.image=c;tex.needsUpdate=true}catch(e){}}
  var T=bkcore.hexgl.tracks.Cityscape,bm=T.buildMaterials;
  T.buildMaterials=function(){try{tint(this.lib.get('textures','ship.feisar.diffuse'))}catch(e){}return bm.apply(this,arguments)};
  /* fin de course : temps (ms) si arrivée, sinon vaisseau détruit */
  var P=bkcore.hexgl.HexGL.prototype,ds=P.displayScore,sent=false;
  P.displayScore=function(f,l){var win=this.gameplay&&this.gameplay.result==this.gameplay.results.FINISH;
    if(!sent){sent=true;B.end({win:!!win,time:f,laps:l})}
    this.active=false;try{this.containers.main.parentElement.style.display='none'}catch(e){}};
  /* chrono en direct sous le jeu */
  setInterval(function(){var h=window.hexGL;if(!h||!h.gameplay||!h.active)return;try{var t=h.gameplay.timer.time.elapsed,lap=h.gameplay.lap||1,sh=h.components.shipControls.getShield(100);
    B.score('Tour <b>'+Math.min(3,lap)+'/3</b> · Temps <b>'+Math.floor(t/60000)+':'+('0'+Math.floor(t/1000)%60).slice(-2)+'</b> · Bouclier <b>'+Math.round(sh)+' %</b>')}catch(e){}},300);
  /* pendant la pause du site, le chrono de la course s'arrête aussi */
  var pt=0;window.addEventListener('ppb-pause',function(){pt=Date.now()});
  window.addEventListener('ppb-resume',function(){var h=window.hexGL;if(!pt||!h||!h.gameplay)return;var d=Date.now()-pt;pt=0;try{h.gameplay.timer.time.start+=d;h.gameplay.timer.time.previous+=d}catch(e){}});
  /* départ direct */
  function pads(){try{var g=navigator.getGamepads?navigator.getGamepads():[];for(var i=0;i<g.length;i++)if(g[i])return true}catch(e){}return false}
  var touch=bkcore.Utils.isTouchDevice(),ctrl=touch?1:pads()?3:0,q=touch?1:3;
  var st=document.createElement('style');st.textContent='#step-1,#step-2,#credits,#leapinfo{display:none!important}#step-3{display:block}#step-5{display:none!important}#progressbar{background:#e2361b!important}';document.head.appendChild(st);
  document.getElementById('step-1').style.display='none';document.getElementById('step-3').style.display='block';
  window.hexInit(ctrl,q,1,0,hard);
})();

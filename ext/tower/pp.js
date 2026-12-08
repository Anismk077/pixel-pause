/* Tower Game dans Pixel Pause : page simplifiée (le menu est celui du site), police et couleurs du site,
   étages aux couleurs de ton perso, Espace pour lâcher, score et fin de partie envoyés au site. */
(function(){
  'use strict';
  var B=window.PPB||{on:false,skin:function(){return {top:'#e2361b'}},score:function(){},end:function(){},coins:function(){}};
  /* la police chinoise d'origine est remplacée par Anton (celle des titres du site) */
  var d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');
  Object.defineProperty(CanvasRenderingContext2D.prototype,'font',{get:function(){return d.get.call(this)},set:function(v){d.set.call(this,String(v).replace(/wenxue/g,'Anton, Impact, sans-serif'))}});
  /* taille : portrait 2:3 dans la hauteur disponible */
  var H=innerHeight,W=Math.round(H/1.5);
  if(W>innerWidth){W=innerWidth;H=Math.round(W*1.5)}
  var side=document.getElementById('side'),lv={style:{},querySelectorAll:function(){return []}};
  var gap=Math.max(0,(innerWidth-W)/2);
  side.style.left=Math.max(0,(gap-150)/2)+'px';
  if(gap<160)side.style.display='none'
  var floors=0,score=0,fails=0,done=false,lastCoin=0;
  function hud(){document.getElementById('floors').textContent=floors;document.getElementById('score').textContent=score;
    lv.querySelectorAll('i').forEach(function(e,i){e.className=i<fails?'off':''});
    B.score('Étages <b>'+floors+'</b> · Score <b>'+score+'</b> · Ratés <b>'+fails+'/3</b>')}
  var game=TowerGame({width:W,height:H,canvasId:'canvas',soundOn:true,
    setGameScore:function(s){score=s;hud()},
    setGameSuccess:function(s){floors=s;hud();if(floors-lastCoin>=10){lastCoin=floors;B.coins(3,'Tower Game '+floors+' étages')}},
    setGameFailed:function(f){fails=f;hud();if(f>=3&&!done){done=true;B.end({floors:floors,score:score})}}});
  /* étages recolorés une fois chargés */
  function tint(img,col){var c=document.createElement('canvas');c.width=img.width;c.height=img.height;var g=c.getContext('2d');
    g.drawImage(img,0,0);g.globalCompositeOperation='multiply';g.fillStyle=col;g.globalAlpha=.55;g.fillRect(0,0,c.width,c.height);
    g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);return c}
  game.load(function(){
    try{var sk=B.skin(),im=game.assetsObj&&game.assetsObj.image;if(im){['block','blockRope','block-perfect'].forEach(function(k){if(im[k]&&im[k].width)im[k]=tint(im[k],sk.top)})}}catch(e){}
    game.init();hud();
    setTimeout(function(){game.playBgm&&game.playBgm();game.start()},250)});
  /* Espace / Entrée / clic lâchent l'étage (le jeu d'origine n'écoute que le toucher) */
  function drop(e){if(done||B.paused&&B.paused())return;if(e&&e.type==='keydown'){if(e.repeat||!/^(Space|Enter|NumpadEnter|ArrowDown|KeyS)$/.test(e.code))return;e.preventDefault()}
    try{game.touchStartListener()}catch(er){}}
  window.addEventListener('keydown',drop);
  window.addEventListener('ppb-pause',function(){try{game.paused||game.togglePaused()}catch(e){}});
  window.addEventListener('ppb-resume',function(){try{game.paused&&game.togglePaused()}catch(e){}});
})();

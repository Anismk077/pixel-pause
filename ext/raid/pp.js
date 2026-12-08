/* Radius Raid dans Pixel Pause : jeu adapté à la fenêtre, ZQSD, vaisseau aux couleurs de ton perso,
   départ direct (le menu est celui du site) et score envoyé au site à la fin. */
(function(){
  'use strict';
  var B=window.PPB||{on:false,skin:function(){return {top:'#fff'}}};
  if(!B.on)return;
  var sk=B.skin();
  /* --- vaisseau et tirs à tes couleurs --- */
  var H=$.Hero;$.Hero=function(){H.apply(this,arguments);this.fillStyle=sk.top;this.weapon.bullet.strokeStyle=sk.top};$.Hero.prototype=H.prototype;
  /* --- la zone de jeu (800 × 600) s'adapte à la taille de l'iframe --- */
  var k=1;
  function fit(){var w=$.wrap;if(!w)return;k=Math.min(innerWidth/820,innerHeight/620);
    w.style.transformOrigin='50% 50%';w.style.transform='scale('+k+')';$.resizecb()}
  $.resizecb=function(){var r=$.cmg.getBoundingClientRect();$.cOffset={left:r.left,top:r.top}};
  $.mousescreen=function(){var r=$.cmg.getBoundingClientRect();k=r.width/$.cw||1;
    $.mouse.sx=($.mouse.ax-r.left)/k;$.mouse.sy=($.mouse.ay-r.top)/k;
    $.mouse.x=$.mouse.sx-$.screen.x;$.mouse.y=$.mouse.sy-$.screen.y};
  window.addEventListener('resize',function(){setTimeout(fit,30)});
  /* --- ZQSD (clavier français) en plus de WASD et des flèches --- */
  var kd=$.keydowncb,ku=$.keyupcb;
  $.keydowncb=function(e){var c=e.keyCode||e.which;if(c===90)$.keys.state.up=1;else if(c===81)$.keys.state.left=1;kd(e)};
  $.keyupcb=function(e){var c=e.keyCode||e.which;if(c===90)$.keys.state.up=0;else if(c===81)$.keys.state.left=0;ku(e)};
  /* --- départ direct, fin de partie envoyée au site --- */
  var set0=$.setState,sent=false,lastLvl=0;
  $.setState=function(s){
    if(s==='menu'&&!$._ppMenu){$._ppMenu=1;set0.call($,'menu');$.reset();$.audio.play('levelup');s='play'}
    if(s==='play'){sent=false}
    set0.call($,s);
    if(s==='gameover'&&!sent){sent=true;$.buttons.length=0;
      B.end({score:$.score,txt:'Niveau '+($.level.current+1)+' · '+$.kills+' ennemis détruits'})}};
  /* score en direct sous le jeu */
  setInterval(function(){if($.state==='play'){if($.level&&$.level.current!==lastLvl){lastLvl=$.level.current;if(lastLvl>1)B.coins(2,'Radius Raid niveau '+lastLvl)}B.score('Score <b>'+($.score||0).toLocaleString('fr-FR')+'</b> · Niveau <b>'+($.level?$.level.current+1:1)+'</b>')}},400);
  /* quand le site reprend après sa pause, on enlève aussi la pause du jeu */
  window.addEventListener('ppb-resume',function(){if($.state==='pause')set0.call($,'play')});
  window.addEventListener('load',function(){setTimeout(fit,0)});
  /* habillage */
  var st=document.createElement('style');st.textContent='body{background:#0b0908!important;overflow:hidden}#wrap{background:#17120e!important;box-shadow:0 0 0 2px #e2361b,0 20px 60px rgba(0,0,0,.6)!important}';document.head.appendChild(st);
})();

/* Edelweiss dans Pixel Pause : démarrage automatique une fois la montagne chargée (le menu est celui du site),
   alpiniste aux couleurs de ton perso, edelweiss trouvés envoyés au site (record + zgegcoins). */
(function(){
  'use strict';
  var B=window.PPB;if(!B||!B.on)return;
  var sk=B.skin();
  /* texture du personnage : une palette de 3 × 3 couleurs (voir assets/models/hero-texture-0.png) */
  try{var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d');
    /* cases repérées : [0,0] chaussettes, [1,0] peau, [2,0] chaussures, [0,1] t-shirt, [1,1] short et bretelles, [0,2] cheveux */
    var P=[['#e8e4dc',sk.skin,sk.shoe],[sk.top,sk.bot,sk.top2],[sk.hair,sk.acc,'#111111']];
    P.forEach(function(row,y){row.forEach(function(col,x){g.fillStyle=col;g.fillRect(Math.round(x*64/3),Math.round(y*64/3),Math.ceil(64/3)+1,Math.ceil(64/3)+1)})});
    window.ppSkinTex=new THREE.CanvasTexture(c);window.ppSkinTex.magFilter=THREE.NearestFilter;window.ppSkinTex.minFilter=THREE.NearestFilter}catch(e){}
  /* edelweiss trouvés */
  var n=0;
  B.flower=function(){n++;B.coins(8,'Edelweiss trouvé');B.record({flowers:n});hud()};
  function hud(){B.score('Edelweiss trouvés <b>'+n+' / 7</b>')}
  /* écran d'accueil : titre + chargement, sans les champs du multijoueur */
  var st=document.createElement('style');st.textContent=
    '#menu-element .input,#credits,#gui,#menu-element>div>:not(#start-button){display:none!important}'+
    '#title-image-container{font-family:grobold;color:#333}'+
    '#start-button{pointer-events:none}';
  document.head.appendChild(st);
  function fr(){var t=document.getElementById('title-image-container');if(t)t.innerHTML=t.innerHTML.replace('a game by Felix Mariotto','un jeu de Félix Mariotto');
    var s=document.getElementById('start-button');if(s&&s.firstChild&&s.firstChild.nodeType===3)s.firstChild.nodeValue='Chargement de la montagne… ';
    var m=document.getElementById('menu-element');if(m){[].forEach.call(m.querySelectorAll('div'),function(d){if(d.firstChild&&d.firstChild.nodeType===3&&/display name|game pass/.test(d.firstChild.nodeValue))d.firstChild.nodeValue=''})}}
  document.addEventListener('DOMContentLoaded',fr);
  /* départ automatique dès que tout est chargé */
  var touch=('ontouchstart' in window)&&matchMedia('(pointer:coarse)').matches,started=false;
  var iv=setInterval(function(){var b=document.getElementById('start-button');if(!b||started)return;
    if(b.style.color==='rgb(17, 17, 17)'){started=true;clearInterval(iv);
      setTimeout(function(){try{if(touch)b.dispatchEvent(new TouchEvent('touchstart',{bubbles:true}));else b.click()}catch(e){b.click()}hud();window.focus()},300)}},200);
})();
/* après la pause du site, on repart sans rattraper le temps passé en pause */
window.addEventListener('ppb-resume',function(){try{clock.getDelta()}catch(e){}});

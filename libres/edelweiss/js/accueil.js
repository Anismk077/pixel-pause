/* Pixel Pause : écran d'accueil d'Edelweiss — neige et edelweiss qui tombent, bouton qui s'anime
   quand la montagne est chargée, « Continuer » si une partie est sauvegardée. */
(function(){
  function pret(){
    var neige=document.getElementById('pp-neige');
    if(neige){for(var i=0;i<34;i++){var b=document.createElement('b');var fleur=i%5===0;b.className=fleur?'fleur':'';b.textContent=fleur?'✿':'•';
      var t=7+Math.random()*9;b.style.left=(Math.random()*100)+'vw';b.style.fontSize=(fleur?14+Math.random()*12:6+Math.random()*10)+'px';
      b.style.animationDuration=t+'s';b.style.animationDelay=(-Math.random()*t)+'s';b.style.opacity=.55+Math.random()*.45;
      b.style.setProperty('--dx',(Math.random()*16-8)+'vw');b.style.setProperty('--rot',(Math.random()*540-270)+'deg');neige.appendChild(b)}}
    var btn=document.getElementById('start-button');
    var sauve=null;try{sauve=JSON.parse(localStorage.getItem('pp-edelweiss-sauvegarde'))}catch(e){}
    if(sauve&&btn&&btn.firstChild&&btn.firstChild.nodeType===3){btn.firstChild.nodeValue='Continuer ';var n=document.getElementById('pp-nouvelle');if(n)n.hidden=false}
    var nb=document.getElementById('pp-nouvelle-btn');
    if(nb)nb.addEventListener('click',function(){window.ppNouvellePartie=true;btn.firstChild.nodeValue='Jouer ';document.getElementById('pp-nouvelle').hidden=true;btn.click()});
    /* quand la barre de chargement est pleine, le bouton se met à battre */
    var iv=setInterval(function(){var l=document.getElementById('start-loaded'),f=document.getElementById('start-background');
      if(l&&f&&f.clientWidth&&l.clientWidth/f.clientWidth>0.98){btn.classList.add('pp-pret');clearInterval(iv)}},250);
    var menu=document.getElementById('start-menu');
    new MutationObserver(function(){if(menu.style.display==='none'&&neige)neige.remove()}).observe(menu,{attributes:true,attributeFilter:['style']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pret);else pret();
})();

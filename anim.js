/* Pixel Pause — les mouvements du site : passage d'un écran à l'autre, entrée de l'accueil, petites réactions. Les styles
   sont à la fin de propre.css. Le titre de l'accueil arrive lettre par lettre, et les vignettes en fondu quand elles finissent de charger. */
(function(){
  var d=document,root=d.documentElement;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function regle(){root.classList.toggle('pp-anim',PP.settings.anim!==false)}
  document.addEventListener('pp-settings',regle);regle();root.classList.add('premiere');
  setTimeout(function(){root.classList.remove('premiere')},1700);

  /* ---------- Passage d'un écran à l'autre ----------
     Le navigateur photographie l'ancien écran et le nouveau, puis glisse de l'un à l'autre (View Transitions) : une seule mise en
     page, le reste est fait par la carte graphique. Depuis l'accueil, la vignette du jeu s'agrandit jusqu'à devenir l'écran du jeu,
     et elle fait le chemin inverse au retour. */
  var cours=null,porte=null,cible=null; /* cible : l'écran demandé pendant qu'une transition se prépare encore */
  function nomme(e){if(porte)porte.style.viewTransitionName='';porte=e;if(e)e.style.viewTransitionName='jeu'}
  function alecran(e){if(!e)return false;var r=e.getBoundingClientRect();return r.width>20&&r.bottom>70&&r.top<innerHeight-30}
  function scene(){var v=d.querySelector('.view.on');if(!v)return null;var l=v.querySelectorAll('.av-gi,.stage,.geo-stage');for(var i=0;i<l.length;i++)if(alecran(l[i]))return l[i];return null}
  function vignette(id){var l=d.querySelectorAll('.jc[data-go="'+id+'"] .rg-img,#tiles .row-game[data-go="'+id+'"] .rg-img');for(var i=0;i<l.length;i++)if(alecran(l[i]))return l[i];return l[0]}
  window.PP_passe=function(v,src,faire){
    var avant=PP.cur();
    if(v===(cible||avant)){if(!cible)faire(v);return}
    if(!d.startViewTransition||d.hidden||d.fullscreenElement||PP.settings.anim===false){cible=null;faire(v);var n=d.querySelector('.view.on');if(n){n.classList.add('entre');setTimeout(function(){n.classList.remove('entre')},400)}return}
    if(cours)cours.skipTransition();
    var im=src&&src.closest('.row-game,.jc,.hasard');im=im&&im.querySelector('.rg-img,.hz img:last-child');
    if(!im&&v==='menu'&&vignette(avant))im=scene();
    if(!alecran(im))im=null;
    root.dataset.sens=v==='menu'?'retour':'aller';root.classList.add('vt');nomme(im);
    cible=v;
    var t=cours=d.startViewTransition(function(){if(cible!==v)return;cible=null;faire(v);var c=im?(v==='menu'?vignette(avant):scene()):null;nomme(alecran(c)?c:null)});
    t.ready.catch(function(){});
    t.finished.catch(function(){}).then(function(){if(cours!==t)return;cours=null;nomme(null);root.classList.remove('vt')});
  };

  /* filtres de l'accueil et rayons de la boutique : le contenu glisse au lieu de sauter */
  d.addEventListener('click',function(e){
    var b=e.target.closest('#genres [data-g],.ry-v,#gr-tete [data-fil],#bq-tabs [data-tab]');if(!b)return;
    var c=d.getElementById(b.closest('#bq-tabs')?'bq-body':'tiles');if(!c||!c.animate)return;
    c.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})});

  /* ---------- Titre découpé en lettres ---------- */
  var t=d.querySelector('.mast-title');
  if(t&&!t.dataset.split){
    var i=0,h='';
    Array.prototype.forEach.call(t.childNodes,function(n){
      if(n.nodeType===3){n.textContent.split('').forEach(function(c){if(c.trim())h+='<i class="ch" style="--i:'+(i++)+'">'+c+'</i>'})}
      else if(n.nodeName==='BR')h+='<br>';
      else h+='<i class="ch" style="--i:'+(i++)+'">'+n.outerHTML+'</i>';
    });
    var words=[];Array.prototype.forEach.call(t.childNodes,function(n){if(n.nodeType===3)words.push(n.textContent)});
    t.setAttribute('aria-label',words.join(' ')+'.');t.dataset.split='1';t.innerHTML=h;
    Array.prototype.forEach.call(t.querySelectorAll('.ch'),function(c){c.setAttribute('aria-hidden','true')});
  }

  /* v2 : vignettes des jeux en fondu quand elles finissent de charger */
  function imgs(){Array.prototype.forEach.call(d.querySelectorAll('#tiles .rg-img:not([data-ld])'),function(im){im.dataset.ld='1';if(im.complete&&im.naturalWidth)return;im.addEventListener('load',function(){im.classList.add('ld')},{once:true})})}
  imgs();if('MutationObserver' in window&&d.getElementById('tiles'))new MutationObserver(imgs).observe(d.getElementById('tiles'),{childList:true});
})();

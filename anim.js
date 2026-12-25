/* Pixel Pause — le titre de l'accueil arrive lettre par lettre, et les vignettes en fondu quand elles finissent de charger. */
(function(){
  var d=document,root=d.documentElement;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  root.classList.add('pp-anim');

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

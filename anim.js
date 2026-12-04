/* Pixel Pause — animations légères : titre lettre par lettre, apparitions au scroll,
   rideau entre les pages, en-tête qui réagit au scroll. Rien ne tourne pendant les jeux. */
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

  /* ---------- Apparition au scroll ---------- */
  var items=function(){return d.querySelectorAll('.row-game:not(.in),footer .wrap:not(.in)')};
  if(!('IntersectionObserver' in window)){Array.prototype.forEach.call(items(),function(e){e.classList.add('in')})}
  else{
    var io=new IntersectionObserver(function(es){
      var k=0;
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        var el=e.target,delay=Math.min(k++,5)*35;
        el.style.transitionDelay=delay+'ms';el.classList.add('in');io.unobserve(el);
        setTimeout(function(){el.style.transitionDelay=''},delay+800);
      });
    },{rootMargin:'0px 0px 8% 0px',threshold:0});
    var watch=function(){Array.prototype.forEach.call(items(),function(e){io.observe(e)})};
    watch();
    /* les lignes ajoutées plus tard (liste des jeux arcade) */
    var tl=d.getElementById('tiles');
    if(tl&&'MutationObserver' in window)new MutationObserver(watch).observe(tl,{childList:true});
  }

  /* ---------- En-tête : ombre et barre de progression ---------- */
  var hd=d.querySelector('header'),bar=null;
  if(hd){bar=d.createElement('div');bar.className='pp-prog';hd.appendChild(bar)}
  var queued=false;
  function onScroll(){
    queued=false;
    var y=window.scrollY||root.scrollTop,max=root.scrollHeight-window.innerHeight;
    if(hd)hd.classList.toggle('pp-scrolled',y>8);
    if(bar)bar.style.transform='scaleX('+(max>40?Math.min(1,y/max):0)+')';
  }
  window.addEventListener('scroll',function(){if(!queued){queued=true;requestAnimationFrame(onScroll)}},{passive:true});
  window.addEventListener('resize',onScroll,{passive:true});
  d.addEventListener('pp-go',function(){setTimeout(onScroll,50)});
  onScroll();

  /* v2 : vignettes des jeux en fondu quand elles finissent de charger */
  function imgs(){Array.prototype.forEach.call(d.querySelectorAll('#tiles .rg-img:not([data-ld])'),function(im){im.dataset.ld='1';if(im.complete&&im.naturalWidth)return;im.addEventListener('load',function(){im.classList.add('ld')},{once:true})})}
  imgs();if('MutationObserver' in window&&d.getElementById('tiles'))new MutationObserver(imgs).observe(d.getElementById('tiles'),{childList:true});
})();

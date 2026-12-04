/* Pixel Pause — la balle de l'accueil (v1, 04/12/2026).
   Le point orange de « Pause. » se détache quand on descend : il tombe avec nous, rebondit sur les cartes des jeux
   (chaque carte touchée sursaute) et revient se ranger dans le titre quand on remonte tout en haut.
   Seulement sur l'accueil, rien ne tourne quand on ne bouge pas, coupé si « réduire les animations » est activé. */
(function(){
  'use strict';
  var d=document;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var tiles=d.getElementById('tiles'),title=d.querySelector('.mast-title');if(!tiles||!title)return;
  var ball=d.createElement('div');ball.className='pp-ball';ball.setAttribute('aria-hidden','true');d.body.appendChild(ball);
  var S=0,x=0,y=0,vx=0,vy=0,mode='park',raf=0,last=0,cards=[],cardsT=0,hit=new Set(),still=0,homeT=0,hx=0,hy=0;
  var G=2600; /* gravité, en px/s² */

  function dot(){var s=title.querySelector('span');if(!s)return null;var c=s.querySelector('.ch')?s:s;return s}
  function dotBox(){var s=dot();if(!s)return null;var r=s.getBoundingClientRect();if(!r.width)return null;
    /* le point est un carré en bas à gauche du caractère « . » */
    var w=Math.max(10,Math.min(42,r.width*.55));return {x:r.left+scrollX+r.width*.12+w/2,y:r.bottom+scrollY-w/2-r.height*.08,w:w}}
  function onMenu(){return !PP.cur||PP.cur()==='menu'}
  function measure(){cards=[];var sx=scrollX,sy=scrollY;
    tiles.querySelectorAll('.row-game').forEach(function(el){if(el.classList.contains('hide'))return;var r=el.getBoundingClientRect();if(!r.width)return;cards.push({el:el,t:r.top+sy,l:r.left+sx,r:r.right+sx,b:r.bottom+sy})});
    var tr=tiles.getBoundingClientRect();tiles._l=tr.left+sx;tiles._r=tr.right+sx;tiles._t=tr.top+sy;tiles._b=tr.bottom+sy;cardsT=performance.now()}
  function bonk(el,dir){el.classList.remove('pp-bonk','pp-bonk-l');void el.offsetWidth;el.classList.add(dir<0?'pp-bonk-l':'pp-bonk');clearTimeout(el._bk);el._bk=setTimeout(function(){el.classList.remove('pp-bonk','pp-bonk-l')},420)}
  function show(on){ball.classList.toggle('on',on);var s=dot();if(s)s.classList.toggle('pp-ball-off',on)}
  function place(){ball.style.transform='translate3d('+(x-S/2-scrollX)+'px,'+(y-S/2-scrollY)+'px,0)'}

  function activeZone(){var b=dotBox();if(!b)return false;return scrollY>b.y-innerHeight*.18&&tiles._b>scrollY}

  function step(t){raf=0;if(!onMenu()||d.hidden){mode==='park'||park();return}
    var dt=Math.min(.033,(t-last)/1000||.016);last=t;
    if(performance.now()-cardsT>900)measure();
    var H=innerHeight,top=scrollY+H*.12,floor=Math.min(scrollY+H*.62,(tiles._b||1e9)-S/2);
    if(mode==='home'){homeT+=dt*2.6;var k=Math.min(1,homeT),e=1-Math.pow(1-k,3),b=dotBox();if(b){x=hx+(b.x-hx)*e;y=hy+(b.y-hy)*e-Math.sin(k*Math.PI)*90}place();if(k>=1){park();return}raf=requestAnimationFrame(step);return}
    if(!activeZone()){goHome();raf=requestAnimationFrame(step);return}
    vy+=G*dt;var oy=y;x+=vx*dt;y+=vy*dt;vx*=Math.pow(.6,dt);
    /* murs : les bords de la grille */
    var L=(tiles._l||0)+S/2,R=(tiles._r||innerWidth)-S/2;if(x<L){x=L;vx=Math.abs(vx)*.7}if(x>R){x=R;vx=-Math.abs(vx)*.7}
    /* rebond sur le haut d'une carte, une fois par carte à chaque descente */
    if(vy>0)for(var i=0;i<cards.length;i++){var c=cards[i];if(hit.has(c.el))continue;
      if(oy+S/2<=c.t&&y+S/2>=c.t&&x>=c.l-S*.3&&x<=c.r+S*.3&&c.t<floor+S){y=c.t-S/2;hit.add(c.el);var dir=x<(c.l+c.r)/2?-1:1;bonk(c.el,dir);
        vy=-Math.min(Math.max(vy*.42,260),620);vx=(Math.random()-.5)*360+(x<(c.l+c.r)/2?-60:60);break}}
    /* on oublie les cartes repassées au-dessus de la balle : elles pourront être retouchées */
    if(hit.size&&Math.random()<.2)hit.forEach(function(el){var c=null;for(var j=0;j<cards.length;j++)if(cards[j].el===el){c=cards[j];break}if(!c||c.t>y+S*2+40)hit.delete(el)});
    /* sol et plafond invisibles qui suivent l'écran : la balle reste toujours visible */
    if(y>floor){y=floor;if(vy>40){vy=-vy*.35}else vy=0}
    if(y<top){y=top;if(vy<0)vy=0}
    place();
    if(Math.abs(vy)<8&&Math.abs(vx)<12&&y>=floor-1){if(++still>20)return}else still=0;
    raf=requestAnimationFrame(step)}
  function park(){mode='park';show(false);vx=vy=0;hit.clear()}
  function goHome(){if(mode!=='fall')return;mode='home';homeT=0;hx=x;hy=y}
  function wake(){if(!onMenu())return;
    if(mode==='park'){if(!(cardsT&&performance.now()-cardsT<900))measure();if(!activeZone())return;var b=dotBox();if(!b)return;
      S=Math.round(b.w);ball.style.width=ball.style.height=S+'px';x=b.x;y=b.y;vx=(Math.random()-.3)*240;vy=-380;mode='fall';hit.clear();show(true);place()}
    else if(mode==='home'&&activeZone()){mode='fall';vy=0}
    still=0;if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
  addEventListener('scroll',wake,{passive:true});
  addEventListener('resize',function(){cardsT=0;if(mode!=='park')wake()});
  d.addEventListener('pp-go',function(){if(mode!=='park'){if(raf){cancelAnimationFrame(raf);raf=0}park()}});
  /* filtres, recherche : la grille change, on remesure */
  new MutationObserver(function(){cardsT=0}).observe(tiles,{attributes:true,subtree:true,attributeFilter:['class']});
})();

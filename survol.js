/* Pixel Pause — au passage de la souris sur une carte, une mini vidéo du vrai jeu se lance sur la miniature.
   Rien n'est téléchargé tant qu'on ne survole pas ; rien au doigt, en mode léger, en économie de données
   ou si l'appareil demande moins d'animations. Vidéos : mini/v/<jeu>.mp4 (voir outils/miniatures). */
/* l'adresse de la vidéo d'un jeu ; change v quand on la refait */
window.PP_film=function(id){return 'mini/v/'+id+'.mp4?v='+(/^(maze|kart)$/.test(id)?62:(window.PP_FILM3D&&PP_FILM3D.test(id))?60:id==='edelweiss'?40:/^(navale|mjcroque|baton)$/.test(id)?30:/^(chess|hextris|wire|bj|poker|roue|rr|bricks|pong|c4|blocs|hockey|snake|tanks|pool|snakeio|mines|mj(aiguillage|rythme|invasion|mot|motsmeles|comptebon|morpion|othello|points|solitaire|traversee|buche|bouclier|sudoku|fusion|taquin))$/.test(id)?31:id==='draw'||id==='imp'?22:id==='chess'||id==='hextris'?21:id==='wire'||/^mj(aiguillage|rythme)$/.test(id)?22:id==='bj'||id==='poker'||id==='roue'||id==='rr'?20:id==='bricks'||id==='pong'||id==='mjinvasion'||id==='mjcroque'?17:id==='reflex'?13:id==='typing'?12:id==='potion'?12:id==='debouche'?14:id==='memory'?13:id==='garde'?14:id==='c4'||id==='blocs'?15:id==='briques'||id==='hockey'||id==='snake'||id==='tanks'?16:id==='saut'?17:/^mj(mot|motsmeles|comptebon)$/.test(id)?18:/^(mjmorpion|mjothello|mjpoints|mjsolitaire|navale)$/.test(id)?19:/^(pool|snakeio|mjtraversee|mjbuche|mjbouclier)$/.test(id)?20:id==='mines'||id==='mjsudoku'||id==='mjfusion'||id==='mjtaquin'?18:11)};
(function(){
  var tiles=document.getElementById('v-menu');
  if(!tiles||!window.matchMedia||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  var calme=matchMedia('(prefers-reduced-motion:reduce)'),net=navigator.connection,carte=null,film=null,attente=0,absents={};
  function arret(){clearTimeout(attente);if(carte)carte.classList.remove('filme');carte=null;if(film){film.pause();film.removeAttribute('src');film.load();film.remove();film=null}}
  function lance(c){
    var im=c.querySelector('.rg-img'),id=c.dataset.go;if(!im||!im.offsetWidth)return;
    var v=film=document.createElement('video');v.className='rg-vid';v.muted=v.loop=v.playsInline=true;v.setAttribute('aria-hidden','true');
    v.style.width=im.clientWidth+'px';v.style.height=im.clientHeight+'px';
    v.addEventListener('playing',function(){v.classList.add('on');c.classList.add('filme')},{once:true});
    v.addEventListener('error',function(){if(film===v){absents[id]=1;arret()}});
    v.src=PP_film(id);(c.querySelector('.jc-i')||c).appendChild(v);var p=v.play();if(p)p.catch(function(){});
  }
  tiles.addEventListener('pointerover',function(e){
    if(e.pointerType==='touch')return;
    var c=e.target.closest('.row-game[data-go],.jc[data-go]');if(c===carte)return;arret();
    if(!c||absents[c.dataset.go]||PP.settings.anim===false||calme.matches||net&&net.saveData||document.documentElement.classList.contains('pp-lite')||document.body.classList.contains('pp-lite'))return;
    carte=c;attente=setTimeout(function(){lance(c)},120);
  });
  tiles.addEventListener('pointerleave',arret);
  document.addEventListener('click',arret);
  document.addEventListener('visibilitychange',function(){if(document.hidden)arret()});
})();

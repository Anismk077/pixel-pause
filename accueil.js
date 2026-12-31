/* Pixel Pause — l'accueil : les jeux à la une avec ton perso, la recherche (dans la barre du haut), les genres, et des
   rayons à faire défiler. La grille complète (#tiles) reste la liste de référence de tout le site (noms, images, notes,
   jeux bloqués) : elle est cachée sur « Tout » et s'affiche, filtrée, dès qu'on choisit un genre ou qu'on cherche. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc,C=PP.cloud,tiles=$('tiles'),menu=$('v-menu');if(!tiles||!menu||!$('rayons'))return;
  var calme=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),souris=!!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches);

  /* ---------- Les genres ----------
     Un jeu peut être dans plusieurs genres. Un nouveau jeu absent de ces listes est rangé tout seul d'après sa description. */
  var GENRES=[
    ['action','Action','fps arena volt tanks baton shuggers radius surv bitume mjinvasion mjbouclier m3boxe m3prisonniers'],
    ['course','Course','kart run hexgl m3slalom m3sprint m3sac m3livreur mjsurf mjtraversee m3tapis'],
    ['sport','Sport','hoops foot tennis golf bowl arch pool hockey pong m3penalty m3petanque m3flechettes m3curling m3volley m3plongeon m3trampoline m3boxe m3patinoire m3sprint'],
    ['aventure','Aventure','surv saut escalade edelweiss maze plane bitume volt m3cambriole m3parachute m3tour'],
    ['arcade','Arcade','mjcroque snake snakeio bricks stack briques hextris reflex wire marz mjrythme mjbuche mjtraversee mjequilibre mjbille mjserveur mjpompiers mjbarbouille mjgrenouille mjsurf mjbouclier mjinvasion m3nuages m3pieces m3sol m3marteau m3chamboule m3poules m3tondeuse m3peinture m3ricochets m3pinata m3rochers'],
    ['reflexion','Réflexion','potion debouche blocs mines mjsudoku memory mjfusion mjtaquin mjaiguillage mjinter mjinondation mjsolitaire m3dalles'],
    ['plateau','Plateau','chess garde tours navale c4 mjmorpion mjothello mjpoints mjsolitaire'],
    ['cartes','Casino','poker bj roue rr'],
    ['mots','Lettres','mjmot typing mjmotsmeles mjcomptebon'],
    ['soiree','Entre potes','party imp draw sumo reflex geo time m3soleil m3chaises m3prisonniers m3pont'],
    ['savoir','Culture','geo time term cisco typing']
  ],PAR={};
  GENRES.forEach(function(g){g[2].split(' ').forEach(function(id){(PAR[id]=PAR[id]||[]).push(g[0])})});
  var DEVINE=[[/fps|combat|bagarre|tir|shoot|action|zombie/,'action'],[/course|circuit|kart/,'course'],[/sport|ballon|billard|adresse/,'sport'],[/plateforme|aventure|explor|survie|monde/,'aventure'],[/casino|cartes?\b|d[ée]s\b/,'cartes'],[/mots?\b|lettres|calcul|clavier/,'mots'],[/party|soir[ée]e/,'soiree'],[/strat[ée]gie|tower|plateau/,'plateau'],[/r[ée]flexion|casse-t[êe]te|logique/,'reflexion']];
  function genresDe(r){var id=r.dataset.go;if(!PAR[id]){var s=((r.querySelector('.rg-sub')||{}).textContent||'').toLowerCase(),g=DEVINE.filter(function(d){return d[0].test(s)})[0];PAR[id]=[g?g[1]:'arcade']}return PAR[id]}
  /* autres mots pour trouver un jeu : ce que les gens tapent vraiment */
  var MOTS={mjcroque:'pacman pac-man pac man fantome labyrinthe',blocs:'tetris',mjfusion:'2048',mines:'minesweeper mine bombe',c4:'puissance 4 puissance quatre connect',kart:'mario kart voiture course',hoops:'basket nba ballon',foot:'football soccer fifa',fps:'zombie zombies call of duty cod guerre arme tir battle royale fps',arena:'fps tir arme guerre',saut:'mario plateforme',garde:'tower defense slime',tours:'clash royale',bitume:'gta voiture police',navale:'touche coule bateau',snakeio:'slither io',snake:'serpent',debouche:'rush hour parking voiture',draw:'dessin gartic skribbl pictionary',imp:'undercover imposteur among us',geo:'geoguessr carte monde ville',time:'histoire photo date',party:'fall guys',run:'subway surfers',mjmot:'wordle motus sutom',poker:'cartes texas holdem',bj:'cartes 21',chess:'echec',pool:'8 pool',surv:'minecraft survie ile',edelweiss:'montagne randonnee',escalade:'montagne grimpe',term:'linux ssh informatique',cisco:'reseau informatique',wire:'cable electricite',bricks:'arkanoid breakout brique',mjtraversee:'crossy road poule route',briques:'tour empile',hexgl:'wipeout vaisseau',baton:'baston combat bagarre stickman',plane:'avion vol',golf:'golf',arch:'arc fleche cible',mjinvasion:'space invaders vaisseau',typing:'dactylo clavier vitesse',memory:'memoire paires',potion:'water sort tri couleur'};

  /* ---------- Lecture de la liste ---------- */
  function rows(){return [].slice.call(tiles.querySelectorAll('.row-game[data-go]'))}
  function ouverts(){return rows().filter(function(r){return !r.classList.contains('blocked')})}
  function ligne(id){return tiles.querySelector('.row-game[data-go="'+id+'"]')}
  function nom(r){return (r.querySelector('.rg-name')||r).textContent}
  function lit(k){try{return JSON.parse(localStorage.getItem(PP.key(k))||'[]')||[]}catch(e){return []}}
  function ecrit(k,v){try{localStorage.setItem(PP.key(k),JSON.stringify(v))}catch(e){}}
  function plat(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').trim()}
  function deListe(l){return l.map(ligne).filter(function(r){return r&&!r.classList.contains('blocked')})}
  function son(n){if(PP.sfx&&PP.sfx.play)PP.sfx.play(n)}

  /* ---------- Favoris et derniers jeux (rangés dans le profil, donc sauvegardés avec le compte) ---------- */
  document.addEventListener('pp-go',function(e){var id=e.detail;if(id!=='menu'&&q){vide();applique()}if(!id||!ligne(id)){if(id==='menu')rayonsPlusTard();return}
    var r=lit('recent').filter(function(x){return x!==id});r.unshift(id);ecrit('recent',r.slice(0,12));barreJeu(id)});
  function etoiles(){var f=lit('favs');rows().forEach(function(r){var st=r.querySelector('.rg-fav');if(!st){st=document.createElement('span');st.className='rg-fav';st.setAttribute('role','button');st.tabIndex=0;r.appendChild(st)}peintFav(st,f.indexOf(r.dataset.go)>=0)});
    document.querySelectorAll('.jeu-fav').forEach(function(b){var on=f.indexOf(b.dataset.fav)>=0;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?'★ Dans tes favoris':'☆ Ajouter aux favoris'})}
  function peintFav(st,on){st.classList.toggle('on',on);st.textContent=on?'★':'☆';st.title=on?'Retirer des favoris':'Mettre en favori';st.setAttribute('aria-label',st.title)}
  function favori(id){var f=lit('favs'),i=f.indexOf(id);if(i>=0)f.splice(i,1);else f.push(id);ecrit('favs',f);etoiles();if(genre==='fav')applique();rayonsPlusTard();
    PP.toast(i>=0?'Retiré des favoris':'Ajouté aux favoris','ok');son(i>=0?'ui':'pickup')}
  tiles.addEventListener('click',function(e){var st=e.target.closest('.rg-fav');if(!st)return;e.preventDefault();e.stopPropagation();favori(st.closest('.row-game').dataset.go)},true);
  tiles.addEventListener('keydown',function(e){var st=e.target.closest&&e.target.closest('.rg-fav');if(st&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();favori(st.closest('.row-game').dataset.go)}},true);
  /* sous chaque jeu : sa note et le bouton favori */
  function barreJeu(id){var v=$('v-'+id);if(!v)return;var b=v.querySelector('.jeu-av');
    if(!b){b=document.createElement('div');b.className='jeu-av';b.innerHTML='<span class="jeu-q">Tu aimes ce jeu ?</span><span class="jeu-note"></span><button type="button" class="ghost jeu-fav" data-fav="'+id+'"></button>';v.appendChild(b);b.querySelector('.jeu-fav').onclick=function(){favori(id)}}
    if(PP.ratings&&PP.ratings.html)b.querySelector('.jeu-note').innerHTML=PP.ratings.html(id);etoiles()}
  document.addEventListener('pp-note',function(e){var b=document.querySelector('#v-'+e.detail+' .jeu-note');if(b)b.innerHTML=PP.ratings.html(e.detail);rayonsPlusTard()});

  /* ---------- Une carte de rayon ---------- */
  function carte(r){var id=r.dataset.go,pl=(r.querySelector('.rg-pl')||{firstChild:null}).firstChild,n=pl?pl.textContent:'',s=PP.ratings?PP.ratings.stats(id):{n:0};
    return '<button type="button" class="jc" data-go="'+esc(id)+'"><span class="jc-i"><img class="rg-img" src="'+esc(r.querySelector('.rg-img').getAttribute('src'))+'" alt="" loading="lazy" decoding="async" width="640" height="360"></span><span class="jc-t"><b>'+esc(nom(r))+'</b>'+(s.n?'<i title="Note des joueurs">★ '+s.avg.toFixed(1).replace('.',',')+'</i>':'')+'</span><span class="jc-s">'+esc(n)+(n==='1'?' joueur':' joueurs')+'</span></button>'}

  /* ---------- Les rayons ---------- */
  var ray=$('rayons'),sig='',attente=0;
  function rayonsPlusTard(){clearTimeout(attente);attente=setTimeout(rayons,60)}
  function rayons(){
    var L=[],o=ouverts(),rec=deListe(lit('recent')),fav=deListe(lit('favs')),vus={};
    if(rec.length)L.push(['rec','Reprendre',rec,rec.length]);
    if(fav.length)L.push(['fav','Tes favoris',fav,fav.length]);
    var top=o.filter(function(r){return PP.ratings&&PP.ratings.stats(r.dataset.go).n}).slice(0,12);
    if(top.length>4){L.push(['','Les mieux notés',top,0]);top.slice(0,5).forEach(function(r){vus[r.dataset.go]=1})}
    GENRES.forEach(function(g){var l=o.filter(function(r){return genresDe(r).indexOf(g[0])>=0});if(!l.length)return;
      /* dans l'ordre choisi plus haut ; un jeu déjà montré dans un genre passe après les autres */
      var ord=g[2].split(' ');l.sort(function(a,b){var A=a.dataset.go,B=b.dataset.go,x=ord.indexOf(A),y=ord.indexOf(B);return (vus[A]?1:0)-(vus[B]?1:0)||(x<0?99:x)-(y<0?99:y)});
      var n=l.length;l=l.slice(0,12);l.slice(0,5).forEach(function(r){vus[r.dataset.go]=1});L.push([g[0],g[1],l,n])});
    var s=L.map(function(x){return x[0]+x[3]+x[2].map(function(r){return r.dataset.go+(PP.ratings?PP.ratings.stats(r.dataset.go).avg:'')}).join()}).join('|');if(s===sig)return;sig=s;
    var pos={};ray.querySelectorAll('.ry').forEach(function(e){pos[e.dataset.r]=e.querySelector('.ry-l').scrollLeft});
    ray.innerHTML=L.map(function(x){return '<section class="ry" data-r="'+(x[0]||'top')+'"><header><h2>'+x[1]+'</h2>'+(x[3]>5?'<button type="button" class="ry-v" data-g="'+x[0]+'">Voir les '+x[3]+'</button>':'')+'<span class="ry-f" aria-hidden="true"><button type="button" tabindex="-1" data-d="-1">‹</button><button type="button" tabindex="-1" data-d="1">›</button></span></header><div class="ry-l">'+x[2].map(carte).join('')+'</div></section>'}).join('');
    ray.querySelectorAll('.ry').forEach(function(e){var l=e.querySelector('.ry-l');if(pos[e.dataset.r])l.scrollLeft=pos[e.dataset.r];l.addEventListener('scroll',function(){fleches(e)},{passive:true});fleches(e)});
  }
  function fleches(e){var l=e.querySelector('.ry-l'),b=e.querySelectorAll('.ry-f button'),m=l.scrollWidth-l.clientWidth;b[0].disabled=l.scrollLeft<4;b[1].disabled=m<4||l.scrollLeft>m-4}
  window.addEventListener('resize',function(){ray.querySelectorAll('.ry').forEach(fleches)});
  ray.addEventListener('click',function(e){var b=e.target.closest('.ry-v');if(b){choisit(b.dataset.g);return}b=e.target.closest('.ry-f button');if(b){var l=b.closest('.ry').querySelector('.ry-l');l.scrollBy({left:+b.dataset.d*l.clientWidth*.85,behavior:calme?'auto':'smooth'})}});

  /* ---------- Genres, filtres et recherche ---------- */
  var genre='all',filtre='',q='',bar=$('genres'),tete=$('gr-tete');
  var FIL=[['','Tous'],['solo','Seul'],['pc','Même écran'],['3d','En 3D']];
  function titre(){return genre==='fav'?'Tes favoris':genre==='rec'?'Derniers jeux':genre==='tous'?'Tous les jeux':(GENRES.filter(function(g){return g[0]===genre})[0]||['',''])[1]}
  bar.innerHTML=[['all','Accueil'],['tous','Tous les jeux']].concat(GENRES).map(function(g){return '<button type="button" data-g="'+g[0]+'" aria-pressed="'+(g[0]==='all')+'">'+g[1]+'</button>'}).join('');
  bar.addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(b)choisit(b.dataset.g)});
  function choisit(g){genre=g;filtre='';vide();applique();monte();son('ui')}
  function monte(){window.scrollTo(0,0)}
  function vide(){q='';if(champ)champ.value='';if(cherche)cherche.classList.remove('plein')}
  function dans(r){return genre==='all'||genre==='tous'||(genre==='fav'?lit('favs').indexOf(r.dataset.go)>=0:genre==='rec'?lit('recent').indexOf(r.dataset.go)>=0:genresDe(r).indexOf(genre)>=0)}
  /* 0 = pas trouvé ; plus c'est haut, plus le jeu correspond. Une faute de frappe est acceptée à partir de 4 lettres. */
  function score(r,m){var n=plat(nom(r)),k=MOTS[r.dataset.go]||'',s=plat((r.querySelector('.rg-sub')||{}).textContent||''),g=genresDe(r).map(function(x){return plat(GENRES.filter(function(y){return y[0]===x})[0][1])}).join(' ');
    if(n.indexOf(m)===0)return 9;if((' '+n).indexOf(' '+m)>=0)return 8;if((' '+k).indexOf(' '+m)>=0)return 7;if(n.indexOf(m)>=0)return 6;if((' '+g).indexOf(' '+m)>=0)return 5;if((' '+s).indexOf(' '+m)>=0)return 4;
    var ws=m.split(/\s+/);if(ws.length>1&&ws.every(function(w){return (n+' '+k+' '+s+' '+g).indexOf(w)>=0}))return 3;
    if(m.length>3&&(n+' '+k).split(/[\s-]+/).some(function(w){return Math.abs(w.length-m.length)<2&&proche(w,m)||w.length>m.length&&proche(w.slice(0,m.length),m)}))return 2;return 0}
  function proche(a,b){var i=0,j=0,f=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++f>1)return false;if(a[i+1]===b[j]&&a[i]===b[j+1]){i+=2;j+=2}else if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return f+(a.length-i)+(b.length-j)<=1}
  function applique(){
    var m=plat(q),tout=genre==='all'&&!m,vus=0,n=0,parF={};
    menu.classList.toggle('acc-tout',tout);tiles.hidden=tout;ray.hidden=!tout;tete.hidden=tout;menu.querySelector('.mast').hidden=!tout;
    bar.querySelectorAll('[data-g]').forEach(function(b){var on=!m&&b.dataset.g===genre;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(on&&bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:b.offsetLeft-bar.clientWidth/2+b.offsetWidth/2,behavior:calme?'auto':'smooth'})});
    if(tout){rayons();ray.querySelectorAll('.ry').forEach(fleches);return}
    var rl=lit('recent');
    rows().forEach(function(r){var ok=m?score(r,m):dans(r),blk=r.classList.contains('blocked'),cats=r.dataset.cat.split(' ');
      if(ok&&!blk){n++;cats.forEach(function(c){parF[c]=(parF[c]||0)+1})}
      r.style.order=m?-ok:genre==='rec'?rl.indexOf(r.dataset.go):'';if(!m&&filtre&&cats.indexOf(filtre)<0)ok=0;r.classList.toggle('hide',!ok);if(ok&&!blk)vus++});
    tiles.classList.add('filtered');
    tete.innerHTML='<h2>'+(m?'Résultats pour « '+esc(q.trim())+' »':titre())+' <small>'+vus+(vus>1?' jeux':' jeu')+'</small></h2>'+
      (m?'<button type="button" class="ghost" data-raz>Effacer la recherche</button>':n>6?'<div class="gr-f" role="group" aria-label="Filtrer">'+FIL.filter(function(f){return !f[0]||parF[f[0]]}).map(function(f){return '<button type="button" data-fil="'+f[0]+'" aria-pressed="'+(f[0]===filtre)+'">'+f[1]+'</button>'}).join('')+'</div>':'')+
      (vus?'':'<p class="gr-0">'+(m?'Aucun jeu trouvé. Essaie un autre mot, comme « voiture », « zombie » ou « cartes ».':genre==='fav'?'Pas encore de favori. Touche l\'étoile d\'un jeu pour le garder ici.':genre==='rec'?'Tes derniers jeux apparaîtront ici.':'Aucun jeu avec ce filtre.')+'</p>');
  }
  tete.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if('raz' in b.dataset){vide();applique();monte()}else if('fil' in b.dataset){filtre=b.dataset.fil;applique();son('ui')}});

  /* la recherche vit dans la barre du haut, sur toutes les pages (cachée pendant une partie) */
  var cherche=document.createElement('label'),champ;cherche.className='cherche';
  cherche.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" placeholder="Chercher un jeu" aria-label="Chercher un jeu" autocomplete="off" enterkeyhint="search"><kbd aria-hidden="true">/</kbd>';
  (function(){var w=document.querySelector('body>header .wrap');w.insertBefore(cherche,w.querySelector('nav'))})();
  champ=cherche.querySelector('input');
  champ.addEventListener('input',function(){q=champ.value;cherche.classList.toggle('plein',!!q);if(PP.cur()!=='menu'){if(!plat(q))return;PP.go('menu');champ.focus()}applique();monte()});
  champ.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Escape'){vide();applique();champ.blur()}
    if(e.key==='Enter'&&plat(q)){var l=rows().filter(function(x){return !x.classList.contains('hide')&&!x.classList.contains('blocked')}).sort(function(a,b){return a.style.order-b.style.order})[0];if(l){champ.blur();l.click()}}});
  document.addEventListener('keydown',function(e){if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||document.body.classList.contains('pp-ingame'))return;var t=e.target;if(t&&(/INPUT|TEXTAREA|SELECT/.test(t.tagName)||t.isContentEditable))return;e.preventDefault();champ.focus()});
  /* « Jeux » ou le logo, quand on est déjà sur l'accueil : on revient au début */
  document.addEventListener('click',function(e){var b=e.target.closest('body>header [data-go="menu"]');if(!b||PP.cur()!=='menu')return;e.preventDefault();e.stopPropagation();genre='all';filtre='';vide();applique();window.scrollTo({top:0,behavior:calme?'auto':'smooth'})},true);

  /* ---------- À la une : cinq jeux, avec un extrait et ton perso devant ---------- */
  var UNE='garde fps kart hoops saut tours run bitume golf foot'.split(' '),une=$('une'),choix=[],iU=0,tU=0,perso=null,TOUR=9000;
  function preparation(){var l=deListe(UNE),j=Math.floor(Date.now()/864e5)%Math.max(1,l.length);choix=l.slice(j).concat(l.slice(0,j)).slice(0,5);if(!choix.length)return;
    une.innerHTML='<button type="button" class="une-c"><span class="une-i"></span><span class="une-t"><b></b><span></span><em>Jouer</em></span></button><canvas id="mp-cv" aria-hidden="true"></canvas><div class="une-n">'+choix.map(function(r,i){return '<button type="button" data-u="'+i+'" aria-label="'+esc(nom(r))+'"><img src="'+esc(r.querySelector('.rg-img').getAttribute('src'))+'" alt="" width="64" height="36"><i></i></button>'}).join('')+'</div>';
    une.querySelector('.une-n').addEventListener('click',function(e){var b=e.target.closest('[data-u]');if(b){montre(+b.dataset.u);son('ui')}});
    montre(0)}
  function video(id){if(!souris||calme||PP.settings.anim===false||navigator.connection&&navigator.connection.saveData||!window.PP_film||document.documentElement.classList.contains('pp-lite'))return;
    setTimeout(function(){if(choix[iU].dataset.go!==id||PP.cur()!=='menu')return;var v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=PP_film(id);v.addEventListener('playing',function(){v.classList.add('on')},{once:true});v.addEventListener('error',function(){v.remove()});une.querySelector('.une-i').appendChild(v);var p=v.play();if(p)p.catch(function(){})},500)}
  function montre(i){iU=i;var r=choix[i],id=r.dataset.go,c=une.querySelector('.une-c');c.dataset.go=id;
    une.querySelector('.une-i').innerHTML='<img src="'+esc(r.querySelector('.rg-img').getAttribute('src'))+'" alt="">';
    c.querySelector('.une-t b').textContent=nom(r);c.querySelector('.une-t span').textContent=(r.querySelector('.rg-sub')||{}).textContent||'';
    une.querySelectorAll('[data-u]').forEach(function(b,k){b.classList.toggle('on',k===i)});video(id);clearTimeout(tU);if(!calme&&PP.settings.anim!==false)tU=setTimeout(suite,TOUR)}
  function suite(){clearTimeout(tU);if(document.hidden||PP.cur()!=='menu'||menu.querySelector('.mast').hidden||scrollY>500||une.matches(':hover')||une.contains(document.activeElement)){tU=setTimeout(suite,2500);return}montre((iU+1)%choix.length)}
  /* la vidéo ne tourne pas pour rien quand on quitte l'accueil */
  document.addEventListener('pp-go',function(e){var v=une.querySelector('video');if(v){if(e.detail==='menu'){var p=v.play();if(p)p.catch(function(){})}else v.pause()}});
  function persoLa(){var cv=$('mp-cv');if(!cv||!window.THREE||!PP.perso||perso)return;perso=PP.perso.stage(cv,{hello:true,autoWave:true,yaw:Math.PI+.2,onClick:function(){perso.jump();perso.wave()}});
    window.addEventListener('pointermove',function(e){if(perso&&e.pointerType==='mouse'&&PP.cur()==='menu'&&scrollY<500&&cv.offsetWidth){var b=cv.getBoundingClientRect();perso.look(Math.max(-.75,Math.min(.75,(b.left+b.width/2-e.clientX)/700)))}},{passive:true})}
  document.addEventListener('pp-perso',function(e){if(perso)perso.set(e.detail)});

  /* ---------- « Au hasard » : les vignettes défilent, puis s'arrêtent sur un jeu ---------- */
  (function(){var cta=document.querySelector('.mast-cta');if(!cta)return;
    var b=document.createElement('button'),tourne=false,der='';b.type='button';b.className='line hasard';b.innerHTML='<span class="hz" aria-hidden="true"></span><span>Au hasard</span>';cta.appendChild(b);var hz=b.firstChild;
    function tire(){var l=ouverts(),r;do{r=l[Math.floor(Math.random()*l.length)]}while(l.length>1&&r.dataset.go===der);der=r.dataset.go;return r}
    function met(r,ms){var im=new Image();im.alt='';im.src=r.querySelector('.rg-img').src;im.style.animationDuration=ms+'ms';hz.appendChild(im);while(hz.children.length>2)hz.removeChild(hz.firstChild)}
    var l0=ouverts();if(l0.length)met(l0[Math.min(3,l0.length-1)],1);
    b.onclick=function(){if(tourne)return;var fin=tire(),pool=ouverts().slice(0,24),n=0,max=calme?0:9;tourne=true;new Image().src=fin.querySelector('.rg-img').src;
      (function pas(){if(n<max){var ms=55+n*n*2.2;met(pool[Math.floor(Math.random()*pool.length)],ms);if(n%2===0)son('ui');n++;setTimeout(pas,ms)}
        else{met(fin,160);setTimeout(function(){tourne=false;if(PP.cur()!=='menu')return;if(window.PP_passe)PP_passe(fin.dataset.go,b,PP.go);else PP.go(fin.dataset.go)},calme?0:330)}})()}})();

  /* ---------- Mises à jour : jeux bloqués, notes, autre profil, compte rechargé ---------- */
  function tout(){etoiles();applique()}
  if(PP.site&&PP.site.on)PP.site.on(tout);if(C&&C.on)C.on(function(){etoiles();rayonsPlusTard()});
  document.addEventListener('pp-profile',tout);document.addEventListener('pp-notes',rayonsPlusTard);window.addEventListener('storage',tout);
  preparation();tout();
  if(document.readyState==='complete')setTimeout(persoLa,50);else window.addEventListener('load',function(){setTimeout(persoLa,50)});
  PP.accueil={genre:choisit,cherche:function(t){champ.value=q=t;applique()}};
})();

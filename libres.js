/* Pixel Pause — jeux libres : des jeux open source trouvés sur GitHub, refaits aux couleurs du site.
   Chaque jeu vit dans libres/<dossier>/ et s'ouvre dans un cadre (iframe) à l'intérieur de son écran,
   avec la pause, le plein écran et le retour du site. Chargé avant core.js (pour la barre Pause / Plein écran). */
window.LIBRES=[
  {id:'shuggers',dir:'space-huggers',n:'Space Huggers',sub:'Plateformes · tout explose, jusqu\'à 4 en coop à la manette',pl:'1–4',cat:'pc solo',
    desc:'Soldat rebelle, tu rases les bases ennemies sur des planètes où tout se casse. 10 clones de réserve, 3 de plus à chaque mission.',
    keys:'<kbd>Q</kbd><kbd>D</kbd> ou croix : bouger · <kbd>Z</kbd> sauter et grimper · <kbd>W</kbd> tirer · <kbd>X</kbd> roulade · <kbd>C</kbd> grenade · Manette : jusqu\'à 4 joueurs',
    auteur:'Frank Force',licence:'GPL-3.0',src:'https://github.com/KilledByAPixel/SpaceHuggers'},
  {id:'edelweiss',dir:'edelweiss',n:'Edelweiss',sub:'3D · grimpe la montagne, trouve les edelweiss',pl:'1',cat:'pc tel solo 3d',
    desc:'Escalade les Alpes, parle aux habitants et récolte les edelweiss pour gagner endurance, double saut et planeur.',
    keys:'<kbd>←</kbd><kbd>→</kbd> ou <kbd>Q</kbd><kbd>D</kbd> : bouger · <kbd>Espace</kbd> : sauter, parler · Manette : stick et A · Téléphone : joystick à l\'écran',
    auteur:'Félix Mariotto',licence:'CC0',src:'https://github.com/felixmariotto/Edelweiss'},
  {id:'hexgl',dir:'hexgl',n:'HexGL',sub:'Course 3D · vaisseaux anti-gravité à pleine vitesse',pl:'1',cat:'pc tel solo 3d',
    desc:'Trois tours de piste futuriste au volant d\'un vaisseau qui frôle le sol. Évite les murs, prends les boosts, bats ton chrono.',
    keys:'<kbd>↑</kbd> accélérer · <kbd>←</kbd><kbd>→</kbd> tourner · <kbd>Q</kbd> / <kbd>D</kbd> aérofreins · Manette : choisie d\'office si elle est branchée · Téléphone : commandes tactiles',
    auteur:'Thibaut Despoulain (BKcore)',licence:'MIT',src:'https://github.com/BKcore/HexGL'},
  {id:'briques',dir:'tower-game',n:'Tour de Briques',sub:'Adresse · lâche les étages pile au bon moment',pl:'1',cat:'pc tel solo',
    desc:'La grue balance un étage : lâche-le pile sur la tour. Les tirs parfaits rapportent plus. Trois ratés et la partie s\'arrête.',
    keys:'Clic, doigt, <kbd>Espace</kbd> ou <kbd>A</kbd> : lâcher l\'étage',
    auteur:'iamkun',licence:'MIT',src:'https://github.com/iamkun/tower_game'},
  {id:'radius',dir:'radius-raid',n:'Radius Raid',sub:'Shoot\'em up · tiens bon face aux vagues dans l\'espace',pl:'1',cat:'pc solo',
    desc:'Ton vaisseau est encerclé : vise, tire et ramasse les bonus pour survivre aux vagues d\'ennemis, de plus en plus nombreuses.',
    keys:'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> : bouger · souris : viser et tirer · <kbd>F</kbd> : tir auto · Manette : stick gauche bouger, stick droit viser, RT tirer',
    auteur:'Jack Rugile',licence:'MIT',src:'https://github.com/jackrugile/radius-raid-js13k'},
  {id:'hextris',dir:'hextris',n:'Hextris',sub:'Réflexion · tourne l\'hexagone, aligne les couleurs',pl:'1',cat:'pc tel solo',
    desc:'Des blocs de couleur tombent vers l\'hexagone : tourne-le pour coller 3 blocs pareils et les faire disparaître. Ne dépasse pas le bord.',
    keys:'<kbd>←</kbd><kbd>→</kbd> ou <kbd>Q</kbd><kbd>D</kbd> : tourner · <kbd>↓</kbd> ou <kbd>S</kbd> : accélérer · Téléphone : touche à gauche ou à droite · Manette : croix et A',
    auteur:'Logan Engstrom et Garrett Finucane',licence:'GPL-3.0',src:'https://github.com/Hextris/hextris'},
  {id:'chess',dir:'echecs',n:'Échecs',sub:'Stratégie · contre l\'ordi, 3 niveaux',pl:'1',cat:'pc tel solo',
    desc:'Une partie contre l\'ordinateur. Touche une pièce puis sa case d\'arrivée. Ta partie est gardée si tu quittes.',
    keys:'Souris ou doigt : touche une pièce puis une case · Manette : croix pour bouger, A choisir, B annuler, Y revenir d\'un coup, X nouvelle partie',
    auteur:'Lauri Hartikka (IA), Jeff Hlywa (règles chess.js), pièces Wikipédia (Cburnett)',licence:'Apache-2.0, BSD, CC BY-SA',src:'https://github.com/lhartikk/simple-chess-ai'}
];
(function(){
  var tiles=document.getElementById('tiles'),anchor=document.getElementById('v-geo');if(!tiles||!anchor)return;
  var n=tiles.querySelectorAll('.row-game').length;
  LIBRES.forEach(function(g){
    n++;
    var b=document.createElement('button');b.type='button';b.className='row-game';b.dataset.go=g.id;b.dataset.cat=g.cat;
    b.innerHTML='<span class="rg-n">'+(n<10?'0':'')+n+'</span><span class="rg-name">'+g.n+'</span><span class="rg-sub">'+g.sub+'</span><span class="rg-pl">'+g.pl+'<small>joueur'+(g.pl==='1'?'':'s')+'</small></span><img class="rg-img" src="thumb-'+g.id+'.jpg?v=1" alt="" loading="lazy" decoding="async">';
    tiles.appendChild(b);
    var s=document.createElement('section');s.className='view libre';s.id='v-'+g.id;
    s.innerHTML='<h2>'+g.n+'</h2>'+
      '<div class="stage wide libre-stage" data-dir="'+g.dir+'"><iframe class="libre-frame" id="'+g.id+'-frame" title="'+g.n+'" allow="autoplay; fullscreen; gamepad" allowfullscreen></iframe>'+
      '<div class="overlay" id="'+g.id+'-ov"><h3>'+g.n+'</h3><p>'+g.desc+'</p><button type="button" class="primary" id="'+g.id+'-start">Jouer</button></div></div>'+
      '<p class="libre-hud" id="'+g.id+'-hud"></p><p class="keys">'+g.keys+'</p>'+
      '<p class="libre-credit">Jeu libre de <b>'+g.auteur+'</b> · licence '+g.licence+' · <a href="'+g.src+'" target="_blank" rel="noopener">code source</a> · adapté pour Pixel Pause</p>'+
      '<p class="back"><button type="button" class="ghost" data-go="menu">← Retour aux jeux</button></p>';
    anchor.parentNode.insertBefore(s,anchor.nextSibling);anchor=s;
  });

  /* appelé depuis le jeu (libres/pp-pont.js) : records, classement, zgegcoins, score en direct */
  function fmtT(s){var m=Math.floor(s/60),r=(s%60).toFixed(1);return m+':'+(r<10?'0':'')+r}
  var REC={
    shuggers:{k:'lvl',v:function(o){return o.level||0},c:function(o){return Math.min(40,(o.level||1)*4)},t:function(v){return 'niveau '+v}},
    edelweiss:{k:'fleurs',v:function(o){return o.flowers||0},c:function(){return 0},t:function(v){return v+' edelweiss'}},
    hexgl:{k:'t',v:function(o){return o.win?Math.round(o.time/100)/10:0},low:1,c:function(o){return o.win?25:3},t:fmtT},
    briques:{k:'h',v:function(o){return o.floors||0},c:function(o){return Math.min(40,Math.floor((o.floors||0)/2))},t:function(v){return v+' étages'}},
    hextris:{k:'pts',v:function(o){return o.score||0},c:function(o){return Math.min(40,Math.floor((o.score||0)/150))},t:function(v){return Math.round(v).toLocaleString('fr-FR')+' pts'}},
    radius:{k:'pts',v:function(o){return o.score||0},c:function(o){return Math.min(40,Math.floor((o.score||0)/2500))},t:function(v){return Math.round(v).toLocaleString('fr-FR')+' pts'}}
  };
  function best(id,k,v,low){var key='ag-'+id+'-'+k,b=PP.store(key);if(PP.score)PP.score(key,v);if(!b||(low?v<b:v>b)){PP.store(key,v);return true}return false}
  function hud(id,h){var e=document.getElementById(id+'-hud');if(e)e.innerHTML=h||''}
  window.PP_libres={
    score:function(id,h){if(PP.cur()===id)hud(id,h)},
    coins:function(id,n,why){if(PP.zg&&PP.zg.earn&&n>0)PP.zg.earn(n,why||id,true)},
    record:function(id,o){var r=REC[id];if(!r)return;var v=r.v(o);if(v>0&&best(id,r.k,v,r.low))PP.toast('Nouveau record : '+r.t(v),'ok')},
    end:function(id,o){var r=REC[id];if(!r||PP.cur()!==id)return;var v=r.v(o),rec=v>0&&best(id,r.k,v,r.low);
      if(o.win&&PP.stat)PP.stat(id,'win');
      var n=Math.max(0,Math.round(r.c(o)||0));if(n&&PP.zg&&PP.zg.earn)PP.zg.earn(n,(LIBRES.filter(function(g){return g.id===id})[0]||{}).n||id,false);
      PP.toast((rec?'Nouveau record : '+r.t(v):'Partie finie')+(n?' · +'+n+' zgegcoins':''),rec?'ok':undefined)}
  };
  function frame(g){return document.getElementById(g.id+'-frame')}
  function start(g){
    var f=frame(g),ov=document.getElementById(g.id+'-ov');
    ov.hidden=true;
    f.src='libres/'+g.dir+'/index.html?v=3';
    f.onload=function(){try{f.focus({preventScroll:true})}catch(e){}};
  }
  function stop(g){
    var f=frame(g);if(f.getAttribute('src'))f.src='about:blank';f.removeAttribute('src');
    document.getElementById(g.id+'-ov').hidden=false;hud(g.id,'');
  }
  document.addEventListener('DOMContentLoaded',function(){
    LIBRES.forEach(function(g){
      document.getElementById(g.id+'-start').addEventListener('click',function(){start(g)});
      if(window.PP&&PP.games)PP.games[g.id]={open:function(){},close:function(){stop(g)},restart:function(){stop(g);start(g);return true}};
    });
  });
  /* un clic dans le cadre ou sur la scène redonne le clavier au jeu */
  document.addEventListener('pp-fs',function(){var v=document.querySelector('.view.libre.on iframe');if(v&&v.getAttribute('src'))setTimeout(function(){try{v.focus({preventScroll:true})}catch(e){}},80)});
  document.addEventListener('pp-resume',function(){var v=document.querySelector('.view.libre.on iframe');if(v&&v.getAttribute('src'))try{v.focus({preventScroll:true})}catch(e){}});
})();

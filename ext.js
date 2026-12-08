/* Pixel Pause — jeux libres venus de GitHub (dossier ext/) : chacun tourne dans une iframe du site,
   avec le même écran de départ que les autres jeux, la pause et le plein écran du site, les couleurs
   de ton perso, les records, le classement et les zgegcoins (voir ext/pp-bridge.js côté jeu). */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc;
  function fmtMs(ms){ms=Math.max(0,Math.round(ms));var m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,c=Math.floor(ms%1000/10);return m+':'+('0'+s).slice(-2)+'.'+('0'+c).slice(-2)}
  /* id → description du jeu */
  var G={
    huggers:{n:'Space Huggers',src:'ext/huggers/index.html',
      d:'Un soldat rebelle fait sauter des bases ennemies sur des planètes où tout explose. Le décor est destructible, les ennemis aussi.',
      keys:'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou flèches : bouger et sauter · <kbd>Espace</kbd> ou <kbd>K</kbd> : tirer · <kbd>Maj</kbd> ou <kbd>L</kbd> : roulade · <kbd>E</kbd> ou <kbd>J</kbd> : grenade · manette : jusqu\'à 4 joueurs',
      by:'Frank Force',lic:'GPL-3.0',url:'https://github.com/KilledByAPixel/SpaceHuggers',
      best:{k:'lvl',v:function(o){return o.level||0}},coins:function(o){return Math.min(40,(o.level||1)*4)},
      res:function(o){return 'Niveau <b>'+(o.level||1)+'</b>'+(o.kills?' · '+o.kills+' ennemis':'')}},
    edel:{n:'Edelweiss',src:'ext/edel/index.html',
      d:'Une montagne des Alpes à escalader en 3D : grimpe, saute, explore les grottes et trouve les edelweiss qui te rendent plus fort.',
      keys:'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou flèches : bouger, avance vers un mur pour grimper · <kbd>Espace</kbd> : sauter ou parler (maintenu en grimpant : élan) · manette et tactile aussi',
      by:'Félix Mariotto',lic:'MIT',url:'https://github.com/felixmariotto/Edelweiss',net:1,
      best:{k:'fleurs',v:function(o){return o.flowers||0}},coins:function(){return 0},
      res:function(o){return '<b>'+(o.flowers||0)+'</b> edelweiss trouvé'+((o.flowers||0)>1?'s':'')}},
    hexgl:{n:'HexGL',src:'ext/hexgl/index.html',
      d:'Course de vaisseaux anti-gravité sur une piste futuriste. 3 tours, le plus vite possible, sans toucher les murs.',
      keys:'<kbd>↑</kbd> ou <kbd>Z</kbd> : accélérer · <kbd>←</kbd><kbd>→</kbd> ou <kbd>Q</kbd><kbd>D</kbd> : tourner · <kbd>A</kbd> et <kbd>E</kbd> : aérofreins · manette et tactile aussi',
      by:'Thibaut Despoulain (BKcore)',lic:'MIT',url:'https://github.com/BKcore/HexGL',
      modes:{casual:0,hard:1},
      best:{k:function(m){return 't-'+m},v:function(o){return o.win?Math.round(o.time/100)/10:0},low:1},coins:function(o){return o.win?(o.mode==='hard'?40:25):3},
      t:function(o){return o.win?'Course finie':'Vaisseau détruit'},
      res:function(o){return o.win?'Arrivée en <b>'+fmtMs(o.time)+'</b>':'Ton bouclier a lâché avant la ligne'}},
    tower:{n:'Tower Game',src:'ext/tower/index.html',
      d:'Lâche chaque étage au bon moment pour construire la plus haute tour possible. Un étage bien posé = bonus parfait.',
      keys:'Un seul geste : <kbd>Espace</kbd>, clic ou toucher l\'écran pour lâcher l\'étage · 3 ratés et c\'est fini',
      by:'iamkun',lic:'MIT',url:'https://github.com/iamkun/tower_game',
      best:{k:'h',v:function(o){return o.floors||0}},coins:function(o){return Math.min(40,Math.floor((o.floors||0)/2))},
      res:function(o){return '<b>'+(o.floors||0)+'</b> étage'+((o.floors||0)>1?'s':'')+' · score '+(o.score||0)}},
    raid:{n:'Radius Raid',src:'ext/raid/index.html',
      d:'Shoot\'em up dans l\'espace : tiens face aux vagues d\'ennemis, ramasse les bonus et monte de niveau.',
      keys:'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou flèches : bouger · souris : viser · clic maintenu : tirer · <kbd>F</kbd> : petite fenêtre de suivi · <kbd>M</kbd> : son',
      by:'Jack Rugile',lic:'MIT',url:'https://github.com/jackrugile/radius-raid-js13k',
      best:{k:'pts',v:function(o){return o.score||0}},coins:function(o){return Math.min(40,Math.floor((o.score||0)/2500))},
      res:function(o){return 'Score <b>'+(o.score||0).toLocaleString('fr-FR')+'</b>'+(o.txt?'<br><small>'+esc(o.txt)+'</small>':'')}}
  };
  var CX={};
  function frame(C){return C.cv.parentNode.querySelector('iframe.ext-frame')}
  function kill(C){var f=frame(C);if(f){try{f.contentWindow.location.replace('about:blank')}catch(e){}f.remove()}C.cv.style.visibility='';C.hud('')}
  function credit(g){return '<small class="ext-credit">Jeu libre de '+esc(g.by)+' · licence '+esc(g.lic)+' · <a href="'+g.url+'" target="_blank" rel="noopener">code source</a></small>'}
  function intro(C){var g=G[C.id];C.over(g.n,'<span>'+esc(g.d)+'</span>'+(g.net?'<br><small>Les décors se chargent depuis Internet.</small>':'')+'<br>'+credit(g),'Jouer')}
  function launch(C){var g=G[C.id];kill(C);
    var f=document.createElement('iframe');f.className='ext-frame';f.title=g.n;f.allow='fullscreen; gamepad; autoplay';
    f.src=g.src+'?m='+encodeURIComponent(C.mode)+'&v=1';
    C.cv.parentNode.insertBefore(f,C.cv);C.cv.style.visibility='hidden';C.ended=false;
    f.addEventListener('load',function(){try{f.contentWindow.focus()}catch(e){}});
    f.addEventListener('pointerenter',function(){if(!PP.isPaused())try{f.contentWindow.focus()}catch(e){}})}
  /* reprise après la pause du site : le clavier revient au jeu */
  document.addEventListener('pp-resume',function(){var c=CX[PP.cur()];if(c){var f=frame(c);if(f)setTimeout(function(){try{f.contentWindow.focus()}catch(e){}},30)}});
  /* appelé depuis le jeu (ext/pp-bridge.js) */
  window.PP_ext={
    score:function(id,h){var C=CX[id];if(C&&PP.cur()===id)C.hud(h)},
    coins:function(id,n,why){if(PP.zg&&n>0)PP.zg.earn(n,why||G[id].n,true)},
    quit:function(id){if(PP.cur()===id)PP.go('menu')},
    record:function(id,o){var C=CX[id],g=G[id];if(!C)return;var v=g.best.v(o),key=typeof g.best.k==='function'?g.best.k(C.mode):g.best.k;if(v>0&&C.best(key,v,g.best.low))PP.toast('Nouveau record : '+v,'ok')},
    end:function(id,o){var C=CX[id],g=G[id];if(!C||C.ended||PP.cur()!==id)return;C.ended=true;o.mode=C.mode;
      var v=g.best.v(o),key=typeof g.best.k==='function'?g.best.k(C.mode):g.best.k,rec=v>0&&C.best(key,v,g.best.low),b=C.best(key);
      if(o.win)C.win();
      var n=Math.max(0,Math.round(g.coins(o)||0));if(n&&PP.zg)PP.zg.earn(n,g.n,false);
      PP.sfx&&PP.sfx.play&&PP.sfx.play(o.win||rec?'win':'lose');
      var bt=b?(g.best.low?fmtMs(b*1000):Math.round(b).toLocaleString('fr-FR')):'';
      setTimeout(function(){if(PP.cur()!==id)return;
        C.over(g.t?g.t(o):'Partie finie',g.res(o)+(rec?'<br><b class="ext-rec">Nouveau record !</b>':bt?'<br><small>Record : '+bt+'</small>':'')+(n?'<br><small>+'+n+' zgegcoins</small>':''),'Rejouer')},o.delay==null?900:o.delay)}};
  Object.keys(G).forEach(function(id){
    PP.arcade({id:id,three:true,
      setup:function(C){CX[id]=C;kill(C);intro(C);C.keysText(G[id].keys)},
      start:function(C){CX[id]=C;launch(C)},
      close:function(C){kill(C)}});
  });
})();

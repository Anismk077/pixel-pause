/* Pixel Pause — jeux libres : des jeux open source trouvés sur GitHub, refaits aux couleurs du site.
   Chaque jeu vit dans libres/<dossier>/ et s'ouvre dans un cadre (iframe) à l'intérieur de son écran,
   avec la pause, le plein écran et le retour du site. Chargé avant core.js (pour la barre Pause / Plein écran). */
window.LIBRES=[
  {id:'shuggers',dir:'space-huggers',n:'Space Huggers',sub:'Plateformes · tout explose, jusqu\'à 4 en coop à la manette',pl:'1–4',cat:'pc solo',
    desc:'Soldat rebelle, tu rases les bases ennemies sur des planètes où tout se casse. 10 clones de réserve, 3 de plus à chaque mission.',
    keys:'<kbd>Q</kbd><kbd>D</kbd> ou croix : bouger · <kbd>Z</kbd> sauter et grimper · <kbd>W</kbd> tirer · <kbd>X</kbd> roulade · <kbd>C</kbd> grenade · Manette : jusqu\'à 4 joueurs',
    auteur:'Frank Force',licence:'GPL-3.0',src:'https://github.com/KilledByAPixel/SpaceHuggers',online:1},
  {id:'edelweiss',dir:'edelweiss',n:'Edelweiss',sub:'3D · grimpe la montagne, trouve les edelweiss',pl:'1–8',salon:'Cinq minutes pour trouver le plus de fleurs',cat:'pc tel solo 3d',
    desc:'Escalade les Alpes, parle aux habitants et récolte les edelweiss pour gagner endurance, double saut et planeur.',
    keys:'<kbd>←</kbd><kbd>→</kbd> ou <kbd>Q</kbd><kbd>D</kbd> : bouger · <kbd>Espace</kbd> : sauter, parler · Manette : stick et A · Téléphone : joystick à l\'écran',
    auteur:'Félix Mariotto',licence:'CC0',src:'https://github.com/felixmariotto/Edelweiss'},
  {id:'hexgl',dir:'hexgl',n:'HexGL',sub:'Course 3D · vaisseaux anti-gravité à pleine vitesse',pl:'1–8',salon:'La même course, le meilleur chrono gagne',cat:'pc tel solo 3d',
    desc:'Trois tours de piste futuriste au volant d\'un vaisseau qui frôle le sol. Évite les murs, prends les boosts, bats ton chrono.',
    keys:'<kbd>↑</kbd> accélérer · <kbd>←</kbd><kbd>→</kbd> tourner · <kbd>Q</kbd> / <kbd>D</kbd> aérofreins · Manette : choisie d\'office si elle est branchée · Téléphone : commandes tactiles',
    auteur:'Thibaut Despoulain (BKcore)',licence:'MIT',src:'https://github.com/BKcore/HexGL'},
  {id:'briques',dir:'tower-game',n:'Tour de Briques',sub:'Adresse · lâche les étages pile au bon moment',pl:'1–8',salon:'La plus haute tour gagne',cat:'pc tel solo',
    desc:'La grue balance un étage : lâche-le pile sur la tour. Les tirs parfaits rapportent plus. Trois ratés et la partie s\'arrête.',
    keys:'Clic, doigt, <kbd>Espace</kbd> ou <kbd>A</kbd> : lâcher l\'étage',
    auteur:'iamkun',licence:'MIT',src:'https://github.com/iamkun/tower_game'},
  {id:'radius',dir:'radius-raid',n:'Radius Raid',sub:'Shoot\'em up · tiens bon face aux vagues dans l\'espace',pl:'1–8',salon:'Le meilleur score contre les vagues',cat:'pc solo',
    desc:'Ton vaisseau est encerclé : vise, tire et ramasse les bonus pour survivre aux vagues d\'ennemis, de plus en plus nombreuses.',
    keys:'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> : bouger · souris : viser et tirer · <kbd>F</kbd> : tir auto · Manette : stick gauche bouger, stick droit viser, RT tirer',
    auteur:'Jack Rugile',licence:'MIT',src:'https://github.com/jackrugile/radius-raid-js13k'},
  {id:'hextris',dir:'hextris',n:'Hextris',sub:'Réflexion · tourne l\'hexagone, aligne les couleurs',pl:'1–8',salon:'Le meilleur score gagne',cat:'pc tel solo',
    desc:'Des blocs de couleur tombent vers l\'hexagone : tourne-le pour coller 3 blocs pareils et les faire disparaître. Ne dépasse pas le bord.',
    keys:'<kbd>←</kbd><kbd>→</kbd> ou <kbd>Q</kbd><kbd>D</kbd> : tourner · <kbd>↓</kbd> ou <kbd>S</kbd> : accélérer · Téléphone : touche à gauche ou à droite · Manette : croix et A',
    auteur:'Logan Engstrom et Garrett Finucane',licence:'GPL-3.0',src:'https://github.com/Hextris/hextris'},
  {id:'chess',dir:'echecs',n:'Échecs',sub:'Stratégie · contre l\'ordi ou contre un pote',pl:'1–2',salon:'De vraies parties, le gagnant reste',cat:'pc tel solo',
    desc:'Une partie contre l\'ordinateur, ou de vraies parties dans un salon. Touche une pièce puis sa case d\'arrivée. Ta partie est gardée si tu quittes.',
    keys:'Souris ou doigt : touche une pièce puis une case · Manette : croix pour bouger, A choisir, B annuler, Y revenir d\'un coup, X nouvelle partie',
    auteur:'Lauri Hartikka (IA), Jeff Hlywa (règles chess.js), pièces Wikipédia (Cburnett)',licence:'Apache-2.0, BSD, CC BY-SA',src:'https://github.com/lhartikk/simple-chess-ai'}
];
(function(){
  var tiles=document.getElementById('tiles'),anchor=document.getElementById('v-geo');if(!tiles||!anchor)return;
  var n=tiles.querySelectorAll('.row-game').length;
  LIBRES.forEach(function(g){
    n++;
    var b=document.createElement('button');b.type='button';b.className='row-game';b.dataset.go=g.id;b.dataset.cat=g.cat;
    b.innerHTML='<span class="rg-n">'+(n<10?'0':'')+n+'</span><span class="rg-name">'+g.n+'</span><span class="rg-sub">'+g.sub+'</span><span class="rg-pl">'+g.pl+'<small>joueur'+(g.pl==='1'?'':'s')+'</small></span><img class="rg-img" src="'+PP_MINIATURE(g.id)+'" alt="" loading="lazy" decoding="async">';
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
    record:function(id,o){var r=REC[id];if(!r)return;if(id==='edelweiss'&&T&&T.id===id&&T.on){T.n++;send()}
      var v=r.v(o);if(v>0&&best(id,r.k,v,r.low))PP.toast('Nouveau record : '+r.t(v),'ok')},
    end:function(id,o){var r=REC[id];if(!r||PP.cur()!==id)return;var v=r.v(o);if(T&&T.id===id&&T.on)finish(v);var rec=v>0&&best(id,r.k,v,r.low);
      if(o.win&&PP.stat)PP.stat(id,'win');
      var n=Math.max(0,Math.round(r.c(o)||0));if(n&&PP.zg&&PP.zg.earn)PP.zg.earn(n,(LIBRES.filter(function(g){return g.id===id})[0]||{}).n||id,false);
      PP.toast((rec?'Nouveau record : '+r.t(v):'Partie finie')+(n?' · +'+n+' zgegcoins':''),rec?'ok':undefined)}
  };
  /* ---------- Concours entre potes : tout le salon lance le même jeu, chacun sur son écran, classement à la fin ----------
     T = {id, on (je joue), b: {id joueur: {n, v, o (a fini)}}, n (fleurs trouvées), left (secondes restantes)} */
  var T=null,EDEL=300;
  function G(id){return LIBRES.filter(function(g){return g.id===id})[0]}
  function salon(g){return g.salon&&REC[g.id]&&PP.net&&PP.net.inRoom()}
  function ovSet(g,t,h,b,fn){var ov=document.getElementById(g.id+'-ov');ov.hidden=false;ov.querySelector('h3').textContent=t;ov.querySelector('p').innerHTML=h;var x=document.getElementById(g.id+'-start');x.textContent=b;x._salon=fn||null}
  function intro(g){if(!salon(g)){ovSet(g,g.n,g.desc,'Jouer');return}
    var h=PP.net.isHost,n=PP.net.players.length;
    ovSet(g,g.n+' · entre potes',g.salon+'.<br>Tout le salon joue en même temps, chacun sur son écran.<br>'+(n>1?'<b>'+n+' joueurs</b> dans le salon.':'<b>Il faut un pote</b> : envoie-lui le lien du salon.')+(h?'':'<br><i>Le chef du salon lance la partie.</i>'),n<2?'Aller au salon':h?'Lancer pour tout le salon':'Demander le départ',function(){ask(g)})}
  function ask(g){if(PP.net.players.length<2){PP.go('room');return}
    if(PP.net.isHost)PP.net.all({t:'lb-go',g:g.id});else{PP.net.send({t:'lb-ask',g:g.id});PP.toast('Demande envoyée au chef du salon','ok')}}
  function begin(g){stop(g);var b={};PP.net.players.forEach(function(p){b[p.id]={n:p.name,v:null,o:false}});T={id:g.id,on:true,b:b,n:0,left:g.id==='edelweiss'?EDEL:null};start(g);pousser(g)}
  /* en concours, le bouton « Lancer » du salon suffit : on passe tout seul le menu du jeu dans son cadre */
  var MENU={
    briques:function(w,d){var a=d.getElementById('accueil');if(!a||a.classList.contains('hide'))return;d.getElementById('start').click();return true},
    hextris:function(w){if(w.gameState!==0||!w.$||!w.$('#startBtn').is(':visible'))return;w.$('#startBtn').trigger(w.settings&&w.settings.platform==='mobile'?'touchstart':'mousedown');return true},
    radius:function(w){if(!w.$||w.$.state!=='menu')return;w.$.reset();w.$.setState('play');return true},
    hexgl:function(w,d){var a=d.getElementById('step-1'),b=d.getElementById('step-2');if(!a||!d.getElementById('start').onclick||!b.onclick)return;
      if(a.style.display!=='none'){d.getElementById('start').onclick();setTimeout(function(){if(b.style.display==='block')b.click()},2500)}return true}};
  function pousser(g){var f=MENU[g.id],t0=T,n=0;if(!f)return;
    var iv=setInterval(function(){if(T!==t0||!T.on||++n>120){clearInterval(iv);return}var fr=frame(g),ok=false;
      try{if(fr.contentDocument&&fr.contentDocument.readyState==='complete'&&/libres/.test(fr.contentWindow.location.pathname))ok=f(fr.contentWindow,fr.contentDocument)}catch(e){console.warn(e)}
      if(ok)clearInterval(iv)},250)}
  function mine(){return T.b[PP.net.me.id]=T.b[PP.net.me.id]||{n:PP.net.me.name}}
  function send(){var m=mine();if(T.id==='edelweiss')m.v=T.n;PP.net.relay({t:'lb-s',g:T.id,v:m.v,o:!!m.o});live()}
  function finish(v){var id=T.id,m=mine(),g=G(id);m.v=v>0?v:REC[id].low?null:0;m.o=true;T.on=false;send();var t0=T;setTimeout(function(){if(T===t0&&PP.cur()===id){var f=frame(g);f.src='about:blank';f.removeAttribute('src');show()}},1400)}
  function order(){var low=REC[T.id].low;return Object.keys(T.b).map(function(k){var x=T.b[k],here=PP.net.players.some(function(p){return p.id===k});return {id:k,n:x.n,v:x.v,o:x.o||!here}}).sort(function(a,b){if(a.v==null||b.v==null)return (a.v==null)-(b.v==null);return low?a.v-b.v:b.v-a.v})}
  function live(){if(!T||T.id!=='edelweiss'||!T.on)return;var m=Math.floor(T.left/60),s=Math.floor(T.left%60);hud(T.id,'<b>'+m+':'+(s<10?'0':'')+s+'</b> · '+order().slice(0,4).map(function(x){return PP.esc(x.n)+' <b>'+(x.v||0)+'</b>'}).join(' · '))}
  function show(){var g=G(T.id),r=order(),all=r.every(function(x){return x.o}),w=r[0]&&r[0].v!=null&&r[0].v>0?r[0]:null,tie=w&&r[1]&&r[1].v===w.v,me=PP.net.me.id;
    if(all&&!T.done){T.done=1;if(w&&r.length>1){if(w.id===me&&!tie){try{PP.sfx.play('win')}catch(e){}if(PP.stat)PP.stat(T.id,'win')}if(PP.net.isHost&&PP.soiree){var ok=r.filter(function(x){return x.v!=null});PP.soiree.add(ok.map(function(x){return x.n}),ok.map(function(x){return x.v}))}}}
    ovSet(g,all?(tie?'Égalité !':w?(w.id===me?'Tu gagnes !':w.n+' gagne !'):'Personne ne gagne'):'Fin de partie',all&&r.length>1?PP.podium(r.map(function(x){return {id:x.id,n:x.n,k:x.v,t:x.v==null?'pas arrivé':REC[T.id].t(x.v)}})):'<b>Classement du salon</b>'+(all?'':' <i>(on attend les autres)</i>')+'<br>'+r.map(function(x,i){return (i+1)+'. '+PP.esc(x.n)+' : '+(x.o?(x.v==null?'pas arrivé':'<b>'+REC[T.id].t(x.v)+'</b>'):'<i>joue encore…</i>')}).join('<br>'),PP.net.isHost?'Rejouer pour tout le salon':'Demander une revanche',function(){ask(g)});
    var t0=T;if(!all&&PP.regarde)PP.regarde(g.id,function(){return T===t0&&T&&!T.on?order().filter(function(x){return !x.o}).map(function(x){return x.id}):[]})}
  function ecouter(){var net=PP.net;if(!net||!net.on)return;
    net.on(function(m,from){if(!m)return;
      if(m.t==='lb-go'){var g=G(m.g);if(!g)return;if(PP.cur()!==g.id)PP.go(g.id);begin(g);return}
      if(m.t==='lb-ask'&&net.isHost){if(G(m.g)&&PP.cur()===m.g&&!(T&&T.on))net.all({t:'lb-go',g:m.g});return}
      if(m.t==='rel'&&m.d&&m.d.t==='lb-s'&&T&&T.id===m.d.g){var q=T.b[m.from]=T.b[m.from]||{n:(net.players.filter(function(p){return p.id===m.from})[0]||{}).name||'?'};q.v=m.d.v;q.o=m.d.o;if(T.on)live();else show();return}
      if(m.t==='players'){var c=G(PP.cur());if(!c)return;if(T&&T.id===c.id&&!T.on&&mine().o)show();else if(!T&&!document.getElementById(c.id+'-ov').hidden)intro(c)}
      /* échecs : la page du jeu parle au salon par ici (texte JSON, car un objet venu d'un cadre ne passe pas dans le réseau) */
      if(/^ch-/.test(m.t)||m.t==='players'){var f=document.getElementById('chess-frame');try{if(PP.cur()==='chess'&&f.contentWindow.PPCH)f.contentWindow.PPCH(JSON.stringify(m.t==='players'?{t:'players'}:m),from||'')}catch(e){console.warn(e)}}
    });
    setInterval(function(){if(!T||!T.on||T.left==null||PP.isPaused&&PP.isPaused())return;T.left--;live();if(T.left<=0)finish(T.n)},1000)}
  window.PP_libres.salon={
    info:function(){var n=PP.net;return JSON.stringify(n&&n.inRoom()?{me:n.me.id,host:n.isHost,l:n.players.map(function(p){return {id:p.id,n:p.name}})}:null)},
    envoyer:function(j){var m=JSON.parse(j);if(PP.net.isHost)PP.net.broadcast(m);else PP.net.send(m)},
    points:function(n){if(PP.soiree)PP.soiree.add([String(n)])},
    inviter:function(){PP.go('room')}};
  function frame(g){return document.getElementById(g.id+'-frame')}
  function start(g){
    var f=frame(g),ov=document.getElementById(g.id+'-ov');
    ov.hidden=true;
    f.src='libres/'+g.dir+'/index.html?v=10';
    f.onload=function(){try{f.focus({preventScroll:true})}catch(e){}};
  }
  function stop(g){
    var f=frame(g);if(f.getAttribute('src'))f.src='about:blank';f.removeAttribute('src');
    document.getElementById(g.id+'-ov').hidden=false;hud(g.id,'');
  }
  document.addEventListener('DOMContentLoaded',function(){
    ecouter();
    LIBRES.forEach(function(g){
      document.getElementById(g.id+'-start').addEventListener('click',function(){if(this._salon)this._salon();else start(g)});
      /* dans un salon, les jeux en ligne (Space Huggers) se lancent tout seuls pour tout le monde */
      if(window.PP&&PP.games)PP.games[g.id]={open:function(){T=null;if((g.online||g.id==='chess')&&PP.net&&PP.net.inRoom()){stop(g);start(g)}else intro(g)},close:function(){stop(g);if(T&&T.id===g.id&&T.on){T.on=false;mine().o=true;send()}T=null},restart:function(){if(salon(g)){PP.toast('Dans un concours, on ne peut pas recommencer','warn');return true}stop(g);start(g);return true}};
    });
  });
  /* un clic dans le cadre ou sur la scène redonne le clavier au jeu */
  document.addEventListener('pp-fs',function(){var v=document.querySelector('.view.libre.on iframe');if(v&&v.getAttribute('src'))setTimeout(function(){try{v.focus({preventScroll:true})}catch(e){}},80)});
  document.addEventListener('pp-resume',function(){var v=document.querySelector('.view.libre.on iframe');if(v&&v.getAttribute('src'))try{v.focus({preventScroll:true})}catch(e){}});
})();

/* Pixel Pause — skins de Space Huggers : achetés en zgegcoins (ici, dans le jeu ou dans la Boutique), sauvegardés
   comme le reste (PP.text('sh-skins') = {o: skins achetés, e: skin équipé}). Couleurs en [r,g,b] de 0 à 1. */
(function init(){
  if(!window.PP||!PP.text){document.addEventListener('DOMContentLoaded',init,{once:true});return}
  var L=[
    {id:'classique',n:'Classique',d:'Le soldat d\'origine',r:'c',c:[1,1,1],eye:[1,0,0],free:1},
    {id:'perso',n:'Ton perso',d:'Aux couleurs de ton perso du site',r:'c',perso:1,free:1},
    {id:'commando',n:'Commando',d:'Vert camouflage',r:'c',c:[.45,.58,.3],eye:[1,.9,.2]},
    {id:'glace',n:'Glace',d:'Bleu givré',r:'c',c:[.62,.86,1],eye:[0,.45,1]},
    {id:'rubis',n:'Rubis',d:'Rouge Pixel Pause',r:'c',c:[.89,.21,.11],eye:[1,1,1]},
    {id:'jungle',n:'Jungle',d:'Vert sombre, visière orange',r:'c',c:[.2,.42,.26],eye:[1,.55,.1]},
    {id:'bonbon',n:'Bonbon',d:'Rose vif, visière bleue',r:'c',c:[1,.5,.75],eye:[.2,.6,1]},
    {id:'or',n:'Plaqué or',d:'Brille dans le noir',r:'e',c:[1,.8,.25],eye:[.1,.1,.1],glow:[.18,.12,0]},
    {id:'neon',n:'Néon',d:'Lueur cyan',r:'e',c:[.25,1,.9],eye:[1,0,.8],glow:[0,.22,.2]},
    {id:'toxique',n:'Toxique',d:'Vert acide qui luit',r:'e',c:[.6,1,.2],eye:[.1,.1,.1],glow:[.08,.2,0]},
    {id:'ombre',n:'Ombre violette',d:'Violet profond, regard rose',r:'e',c:[.42,.25,.72],eye:[1,.4,.9],glow:[.08,.02,.16]},
    {id:'lave',n:'Lave',d:'Brûle et pulse',r:'l',c:[1,.42,.1],eye:[1,1,0],fx:'lave'},
    {id:'fantome',n:'Fantôme',d:'Translucide, avec une lueur bleue',r:'l',c:[.85,.92,1],eye:[.3,1,1],a:.72,glow:[0,.1,.16]},
    {id:'arcenciel',n:'Arc-en-ciel',d:'Change de couleur sans arrêt',r:'m',c:[1,0,0],eye:[1,1,1],fx:'arc'}
  ];
  var PRIX={c:150,e:400,l:900,m:2000},AP={},PL=new Image();PL.src='libres/space-huggers/tiles.png';
  function lire(){var o=null;try{o=JSON.parse(PP.text('sh-skins')||'null')}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];if(!o.e)o.e='perso';return o}
  function ecrire(o){PP.text('sh-skins',JSON.stringify({o:o.o,e:o.e}))}
  function coins(){return Math.max(0,Math.round(+(PP.zg?PP.zg.coins():PP.store('zg'))||0))}
  function hexRgb(h){h=String(h||'#ffffff').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');var n=parseInt(h,16)||0;return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
  PP.shSkins={list:L,price:PRIX,
    prix:function(s){return s.free?0:PRIX[s.r]},
    owns:function(id){var s=L.filter(function(x){return x.id===id})[0];return !!s&&(s.free||lire().o.indexOf(id)>=0)},
    equipped:function(){var e=lire().e;return PP.shSkins.owns(e)?e:'perso'},
    equip:function(id){if(!PP.shSkins.owns(id))return false;var o=lire();o.e=id;ecrire(o);return true},
    coins:coins,
    buy:function(id){var s=L.filter(function(x){return x.id===id})[0];if(!s)return false;if(PP.shSkins.owns(id))return PP.shSkins.equip(id);
      var p=PRIX[s.r],c=coins();if(c<p){PP.toast('Pas assez de zgegcoins ('+c.toLocaleString('fr-FR')+' / '+p.toLocaleString('fr-FR')+')','warn');return false}
      PP.store('zg',c-p);try{PP.zg&&PP.zg.refresh()}catch(e){}
      var o=lire();o.o.push(id);o.e=id;ecrire(o);PP.toast('Skin '+s.n+' acheté (−'+p.toLocaleString('fr-FR')+' zgegcoins) et équipé !','ok');try{PP.sfx&&PP.sfx.play('win')}catch(e){}return true},
    /* aperçu : le vrai soldat du jeu (planche tiles.png), peint aux couleurs du skin, en grand et net */
    apercu:function(id,cb){var k=PP.shSkins.couleurs(id),cle=id+'|'+JSON.stringify(k.c);if(AP[cle])return AP[cle];
      if(!PL.complete||!PL.naturalWidth){PL.addEventListener('load',function(){cb&&cb()},{once:true});return ''}
      var Z=8,c=document.createElement('canvas');c.width=30*Z;c.height=26*Z;var g=c.getContext('2d');g.imageSmoothingEnabled=false;
      function teinte(sx,sy,sw,sh,dx,dy,dw,dh,col,al,glow){var t=document.createElement('canvas');t.width=dw;t.height=dh;var q=t.getContext('2d');q.imageSmoothingEnabled=false;
        q.drawImage(PL,sx,sy,sw,sh,0,0,dw,dh);
        if(col==='ARC'){var gr=q.createLinearGradient(0,0,dw,dh);['#ff3b30','#ffd60a','#34c759','#0a84ff','#bf5af2'].forEach(function(h,i){gr.addColorStop(i/4,h)});q.globalCompositeOperation='multiply';q.fillStyle=gr;q.fillRect(0,0,dw,dh)}
        else if(col){q.globalCompositeOperation='multiply';q.fillStyle='rgb('+col.map(function(v){return Math.round(v*255)}).join(',')+')';q.fillRect(0,0,dw,dh)}
        if(glow){q.globalCompositeOperation='lighter';q.fillStyle='rgb('+glow.map(function(v){return Math.round(Math.min(1,v*2.2)*255)}).join(',')+')';q.fillRect(0,0,dw,dh)}
        q.globalCompositeOperation='destination-in';q.drawImage(PL,sx,sy,sw,sh,0,0,dw,dh);
        g.globalAlpha=al==null?1:al;g.drawImage(t,dx,dy);g.globalAlpha=1}
      var col=k.c,arc=k.fx==='arc';
      /* ombre au sol */
      g.fillStyle='rgba(0,0,0,.28)';g.fillRect(7*Z,24*Z,14*Z,Z);
      /* corps (case 5 en 16 px), tête (case 18 en 8 px), yeux (case 19), arme (case 4) */
      var bx=6*Z,by=8*Z;
      teinte(80,0,16,16,bx,by,16*Z,16*Z,arc?'ARC':col,k.a,k.glow);
      teinte(16,8,8,8,bx+4.8*Z,by-5.4*Z,8*Z,8*Z,arc?'ARC':col,k.a,k.glow);
      teinte(24,8,8,8,bx+4.8*Z,by-5.4*Z,8*Z,8*Z,k.eye,1);
      teinte(32,0,8,8,bx+13*Z,by+5*Z,10*Z,10*Z,null,1);
      return AP[cle]=c.toDataURL('image/png')},
    /* couleurs prêtes pour le jeu */
    couleurs:function(id){var s=L.filter(function(x){return x.id===(id||PP.shSkins.equipped())})[0]||L[1];var o={id:s.id,c:s.c,eye:s.eye,glow:s.glow,fx:s.fx,a:s.a};
      if(s.perso){var p={};try{p=PP.perso.get()||{}}catch(e){}o.c=hexRgb(p.topCol||'#e2361b');o.eye=hexRgb(p.eyes||p.hairCol||'#141210');
        /* un haut noir ou très foncé donnait une silhouette toute noire dans le jeu : on l'éclaircit juste assez pour voir le soldat,
           et la visière prend une couleur claire pour rester lisible */
        var lum=function(c){return .3*c[0]+.59*c[1]+.11*c[2]},l=lum(o.c);
        if(l<.5){var k=(.5-l)/(1-l);o.c=o.c.map(function(v){return v+(1-v)*k});
          var c2=hexRgb(p.topCol2||'#f1ece2');o.eye=lum(c2)>.6?c2:[.95,.93,.88]}}return o}};
})();

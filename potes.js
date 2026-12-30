/* Pixel Pause : jouer entre potes.
   Dans un salon, une barre sous le titre de chaque jeu montre qui est là. Hors salon il n'y a rien : créer un salon et inviter
   se passe dans l'onglet Salon.
   Le score de la soirée (3, 2 et 1 points aux trois premiers) est tenu par le chef du salon dans room.js. */
(function(){
  'use strict';
  var net=PP.net,esc=PP.esc,$=PP.$,box=null,bars={};
  function game(){var v=PP.cur();return bars[v]?v:null}
  function pic(p){return PP.perso?PP.perso.img(p.av,28,'perso-pic'):''}

  function paint(id){
    var b=bars[id];if(!b)return;
    if(!net.inRoom()){
      if(b.dataset.s==='off')return;b.dataset.s='off';
      b.hidden=true;b.innerHTML='';
      return;
    }
    var l=net.players||[],s=net.code+'|'+l.map(function(p){return p.id+p.name}).join();
    if(b.dataset.s===s)return;b.dataset.s=s;b.hidden=false;
    b.innerHTML='<span class="pb-av">'+l.slice(0,6).map(pic).join('')+'</span><span class="pb-t"><b>Salon '+esc(net.code)+'</b> · '+(l.length>1?l.length+' joueurs, vous jouez ensemble':'Tu es seul pour l\'instant')+'</span>';
  }
  function all(){var v=game();if(v){paint(v);wait(v)}}

  /* ---------- Avant la partie, dans un salon : le même grand écran que le jeu solo (voir aventure.css, .av-go) ----------
     On garde l'écran d'origine du jeu (ses réglages et son bouton), on change seulement sa présentation tant que personne n'a lancé.
     Dès que la partie part, le jeu reprend sa place ; les résultats s'affichent sur le jeu, comme en solo. */
  var LOBBY={},OUT={fps:1,surv:1,party:1,tours:1},
    /* jeux où chacun entre de son côté : quand le chef part, les autres partent avec lui */
    SUIT={bitume:1,bj:1,c4:1,poker:1,rr:1,navale:1,escalade:1},
    /* choix du chef parmi plusieurs façons de jouer à plusieurs */
    CHOIX={memory:['online','v1'],debouche:['online','duo','v1'],draw:['online','secret']};
  function lobby(id,v){
    var ov=v.querySelector('.stage>.overlay');if(!ov||OUT[id])return;
    var st=ov.parentNode,L=LOBBY[id]={v:v,ov:ov,st:st,on:false,done:false},p=document.createElement('div');
    p.className='pl-p';p.hidden=true;var sb=st.nextElementSibling;(sb&&sb.classList.contains('stage-bar')?sb:st).insertAdjacentElement('afterend',p);L.p=p;
    var im=document.createElement('span');im.className='pl-i';im.setAttribute('aria-hidden','true');ov.insertBefore(im,ov.firstChild);L.im=im;
    new MutationObserver(function(){wait(id)}).observe(ov,{attributes:true,attributeFilter:['hidden']});
    if(CHOIX[id]){v.querySelectorAll('.ag-modes .mode').forEach(function(b){if(CHOIX[id].indexOf(b.dataset.m)>=0)b.classList.add('pl-ok')});
      v.addEventListener('click',function(e){var b=e.target.closest('.ag-modes .mode.pl-ok');if(!b||!net.inRoom()||!net.isHost)return;L.done=false;wait(id);net.broadcast({t:'pl-m',g:id,m:b.dataset.m})})}
  }
  function wait(id){
    var L=LOBBY[id];if(!L)return;
    var room=net.inRoom(),open=!L.ov.hidden,on=room&&open&&!L.done;
    L.v.classList.toggle('pl-room',room);L.v.classList.toggle('pl-chef',room&&net.isHost&&open);
    if(room&&!open&&!L.done&&PP.cur()===id){L.done=true;
      if(net.isHost)net.broadcast({t:'pl-go',g:id})}
    if(on)players(L);
    if(on===L.on)return;L.on=on;L.v.classList.toggle('pl-on',on);L.p.hidden=!on;
    if(on&&!L.im.style.backgroundImage)L.im.style.backgroundImage='url("'+(window.PP_MINIATURE?PP_MINIATURE(id):'thumb-'+id+'.jpg?v=8.3')+'")';
    if(!on){try{window.dispatchEvent(new Event('resize'))}catch(e){}
      if(room&&!open){var r=L.st.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0)L.st.scrollIntoView({block:r.height>innerHeight?'start':'center'})}}
  }
  function players(L){
    var l=net.players||[],pts=PP.soiree&&PP.soiree.pts?PP.soiree.pts():{},k=net.code+JSON.stringify(pts)+l.map(function(p){return p.id+p.name}).join();
    if(L.k===k)return;L.k=k;
    L.p.innerHTML='<h3>Dans le salon</h3><ul>'+l.map(function(p,i){return '<li>'+pic(p)+'<span><b>'+esc(p.name)+'</b><small>'+(i?'':'chef du salon, ')+(p.id===net.me.id?'toi':i?'prêt':'').replace(/^$/,'lance la partie')+'</small></span>'+(pts[p.name]?'<i>'+pts[p.name]+' pt'+(pts[p.name]>1?'s':'')+'</i>':'')+'</li>'}).join('')+'</ul>';
  }
  /* un joueur arrive : il ouvre le jeu dans la même façon de jouer que le chef */
  net.on(function(m){if(m&&m.t==='players'&&net.isHost)setTimeout(function(){var v=PP.cur(),b=CHOIX[v]&&net.inRoom()&&LOBBY[v]&&LOBBY[v].v.querySelector('.ag-modes .mode.on');if(b)net.broadcast({t:'pl-m',g:v,m:b.dataset.m})},1500)});
  function reset(){var v=PP.cur();for(var i in LOBBY){if(i===v)LOBBY[i].done=false;wait(i)}}
  net.on(function(m){
    if(!m||net.isHost||!LOBBY[m.g]||PP.cur()!==m.g)return;var L=LOBBY[m.g];
    if(m.t==='pl-m'){var b=L.v.querySelector('.ag-modes .mode.pl-ok[data-m="'+String(m.m).replace(/\W/g,'')+'"]');if(b&&!b.classList.contains('on')){L.done=false;b.click();wait(m.g)}}
    if(m.t==='pl-go'&&SUIT[m.g])setTimeout(function(){var s=L.ov.querySelector('button.primary');if(PP.cur()===m.g&&L.on&&s&&!s.hidden&&!s.disabled)s.click()},250);
  });

  /* ---------- Le chef change d'onglet : le navigateur arrête l'affichage, donc la partie de tout le monde ----------
     En salon, un petit minuteur à part prend le relais tant que la page est cachée. */
  (function(){
    if(!window.Worker||!window.Blob)return;var W=null,q=new Map(),n=0,nat=0,real=window.requestAnimationFrame.bind(window);
    function flush(t){var l=Array.from(q.keys());l.forEach(function(i){var f=q.get(i);if(!f)return;q.delete(i);try{f(t)}catch(e){setTimeout(function(){throw e},0)}});if(PP.apresImage)PP.apresImage(t)}
    function arm(){if(!nat)nat=real(function(t){nat=0;flush(t)})}
    window.requestAnimationFrame=function(f){q.set(++n,f);arm();return n};
    window.cancelAnimationFrame=function(i){q.delete(i)};
    function relay(){var on=document.hidden&&net.inRoom();
      if(on&&!W){try{W=new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},33)'],{type:'text/javascript'})));W.onmessage=function(){if(document.hidden&&!PP.isPaused())flush(performance.now())}}catch(e){W=null}}
      else if(!on&&W){W.terminate();W=null}}
    document.addEventListener('visibilitychange',relay);
  })();

  /* ---------- Pause du salon : le chef met en pause et relance pour tout le monde (voir setPause dans core.js) ---------- */
  var pauseDe=null;
  function invite(){document.body.classList.toggle('pz-invite',net.inRoom()&&!net.isHost);if(PP.pauseSalon()&&!net.inRoom()){pauseDe=null;PP.pauseChef(false)}}
  net.on(function(m){if(!m)return;
    if(/^(players|closed|kicked|migrated|migrating)$/.test(m.t))setTimeout(invite,0);
    if(/^(closed|kicked|migrating|migrated)$/.test(m.t)){pauseDe=null;if(PP.pauseSalon())PP.pauseChef(false)}
    if(net.isHost){/* quelqu'un arrive pendant la pause : il attend avec les autres */
      if(m.t==='players'&&PP.pauseSalon())setTimeout(function(){if(PP.pauseSalon())net.broadcast({t:'pz',g:PP.cur(),on:1})},900);return}
    if(m.t==='launch')pauseDe=null;
    if(m.t==='pz'){pauseDe=m.on?m.g:null;if(PP.cur()===m.g)PP.pauseChef(!!m.on)}});
  document.addEventListener('pp-go',function(e){invite();if(pauseDe&&e.detail===pauseDe&&net.inRoom()&&!net.isHost)PP.pauseChef(true)});

  /* ---------- Les gagnants, sur un podium (fin de partie en salon) ----------
     l : du premier au dernier, {id, n : pseudo, t : résultat écrit, k : valeur (les ex aequo partagent la marche)} */
  var CP=['#e2361b','#2f7fe0','#1f9d5a','#c98a00','#8a4bd8','#d6458c','#0d8f98','#5b6270'];
  PP.podium=function(l){
    var rang=0;l=l.map(function(x,i){if(!i||x.k==null||x.k!==l[i-1].k)rang=i+1;return {x:x,r:rang}});
    function tete(x,t){var p=(net.players||[]).filter(function(q){return q.id===x.id})[0];return p&&PP.perso?PP.perso.img(p.av,t,'perso-pic'):'<span class="perso-pic"></span>'}
    function col(x){return CP[Math.max(0,net.slot(x.id))%CP.length]}
    function moi(x){return x.id===net.me.id?' moi':''}
    var h=[1,0,2].filter(function(i){return l[i]}).map(function(i){var q=l[i],x=q.x;
      return '<span class="pw m'+q.r+moi(x)+'" style="--c:'+col(x)+';--d:'+[.5,.25,0][i]+'s">'+(q.r===1?'<svg class="pw-c" viewBox="0 0 32 22" aria-hidden="true"><path d="M2 5l7 6 7-10 7 10 7-6-3 15H5z"/></svg>':'')+
        '<span class="pw-a">'+tete(x,96)+'</span><b>'+esc(x.n)+'</b><i>'+x.t+'</i><em>'+q.r+'</em></span>'}).join('');
    return '<span class="pw-l">'+h+'</span>'+(l.length>3?'<span class="pw-s">'+l.slice(3).map(function(q){return '<span class="'+moi(q.x)+'" style="--c:'+col(q.x)+'"><em>'+q.r+'</em>'+tete(q.x,28)+'<b>'+esc(q.x.n)+'</b><i>'+q.x.t+'</i></span>'}).join('')+'</span>':'')};

  /* une barre par jeu de l'accueil (et pour les épreuves de Dernier Debout) */
  var ids={};document.querySelectorAll('#tiles .row-game').forEach(function(r){ids[r.dataset.go]=1});
  (window.ARCADE_LIST||[]).forEach(function(g){ids[g.id]=1});
  Object.keys(ids).forEach(function(id){
    var v=$('v-'+id);if(!v||id==='tours')return; /* Guerre des Tours a son propre bouton dans son accueil */
    var b=document.createElement('div');b.className='potes-bar';bars[id]=b;
    var h=v.querySelector('h2');if(h)h.insertAdjacentElement('afterend',b);else v.insertBefore(b,v.firstChild);
    paint(id);lobby(id,v);
  });
  document.addEventListener('pp-go',function(){close();all();reset();setTimeout(reset,0)});
  net.on(function(m){if(m&&/^(players|closed|kicked|migrated|migrating)$/.test(m.t))setTimeout(all,0)});
  setInterval(all,2000);
})();

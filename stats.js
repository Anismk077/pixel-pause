/* Pixel Pause — fréquentation du site (anonyme) : visites, provenance, heures, jeux lancés, joueurs en ligne,
   temps de jeu de chacun, jeux bloqués par l'admin. Tout passe par Firestore (PP.cloud.db). */
PP.site=(function(){
  'use strict';
  var C=PP.cloud,S={online:0,blocked:[],listeners:[]};
  var PAGES={menu:1,room:1,join:1,perso:1,friends:1,account:1,settings:1,admin:1};
  function emit(){S.listeners.forEach(function(f){try{f(S)}catch(e){}})}
  S.on=function(f){S.listeners.push(f)};
  function day(d){d=d||new Date();return 'd'+d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2)}
  S.day=day;
  function sid(){var s=null;try{s=localStorage.getItem('pp-sid');if(!s){s=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('pp-sid',s)}}catch(e){s='x'+Math.random().toString(36).slice(2)}return s}
  var mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&innerWidth<900);
  function ref(){var r=document.referrer||'';try{if(r&&new URL(r).hostname===location.hostname)r=sessionStorage.getItem('pp-ref')||r}catch(e){}if(!r)return 'direct';var h='';try{h=new URL(r).hostname.replace(/^www\./,'')}catch(e){return 'autre'}
    if(h===location.hostname)return null;if(/google\./.test(h))return 'google';if(/bing\./.test(h))return 'bing';if(/duckduckgo/.test(h))return 'duckduckgo';if(/instagram/.test(h))return 'instagram';if(/tiktok/.test(h))return 'tiktok';
    if(/snapchat/.test(h))return 'snapchat';if(/youtube|youtu\.be/.test(h))return 'youtube';if(/discord/.test(h))return 'discord';if(/whatsapp/.test(h))return 'whatsapp';if(/facebook|fb\./.test(h))return 'facebook';if(/(^|\.)t\.co$|twitter|x\.com/.test(h))return 'twitter';if(/github/.test(h))return 'github';return h.replace(/[.\/]/g,'_').slice(0,30)}
  function bump(db,o){var FV=C.FV,data={};Object.keys(o).forEach(function(k){var v=o[k];if(v==null)return;if(typeof v==='object'){data[k]={};Object.keys(v).forEach(function(s){data[k][s]=FV.increment(v[s])})}else data[k]=FV.increment(v)});
    return db.collection('stats').doc(day()).set(data,{merge:true}).catch(function(){})}
  S.newAccount=function(){C.whenReady(function(db){bump(db,{acc:1})})};
  /* v2 : compteurs du jour pour la page Admin (rc = salons créés, gu = nouveaux invités) */
  S.bumpTotal=function(o){C.whenReady(function(db){bump(db,o)})};
  if(!C||!C.whenReady)return S;
  C.whenReady(function(db){
    /* une visite par onglet ouvert ; un visiteur unique par jour et par navigateur */
    try{if(!sessionStorage.getItem('pp-visit')){sessionStorage.setItem('pp-visit','1');var r=ref(),o={v:1,h:{},dev:{}},hh=String(new Date().getHours());o.h[hh]=1;o.dev[mobile?'mobile':'ordi']=1;if(r){o.ref={};o.ref[r]=1}
      if(localStorage.getItem('pp-vday')!==day()){localStorage.setItem('pp-vday',day());o.u=1}bump(db,o)}}catch(e){}
    /* joueurs en ligne : chaque navigateur signale sa présence toutes les 60 s */
    var me=sid();
    function beat(){if(document.hidden)return;var v=PP.cur();var n=PP.net,rc=n&&n.inRoom&&n.inRoom()?String(n.code||''):'';db.collection('presence').doc(me).set({t:Date.now(),p:v||'menu',m:mobile,u:(C.name||'').slice(0,14),r:rc,id:PP.track&&PP.track.pid?PP.track.pid():''}).catch(function(){})}
    beat();setInterval(beat,60000);document.addEventListener('visibilitychange',function(){if(!document.hidden)beat()});
    var gT=0;document.addEventListener('pp-go',function(e){var v=e.detail;clearTimeout(gT);gT=setTimeout(beat,1500);
      if(v&&!PAGES[v]){var o={g:{}};o.g[v]=1;bump(db,o)}});
    function count(){var q=db.collection('presence').where('t','>',Date.now()-130000);var p=q.count?q.count().get().then(function(s){return s.data().count}):q.get().then(function(s){return s.size});
      return p.then(function(n){S.online=Math.max(1,n);emit();return S.online}).catch(function(){})}
    S.refresh=count;count();setInterval(function(){if(!document.hidden&&(PP.cur()==='room'||PP.cur()==='menu'||PP.cur()==='admin'))count()},45000);
    /* jeux bloqués par l'admin */
    db.collection('config').doc('site').onSnapshot(function(d){S.blocked=(d.exists&&d.data().blocked)||[];S.adm=(d.exists&&d.data().adm)||[];S.gban=(d.exists&&d.data().gban)||{};S.cado=(d.exists&&d.data().cado)||{};S.paye=(d.exists&&d.data().paye)||{};S.ach=(d.exists&&d.data().ach)||{};applyBlock();gifts();emit()},function(){});
  });
  /* temps de jeu : 10 s comptées toutes les 10 s passées dans un jeu, onglet visible */
  setInterval(function(){var v=PP.cur();if(v&&!PAGES[v]&&!document.hidden)PP.store('play-time',PP.store('play-time')+10)},10000);
  /* ---------- joueur banni d'un jeu précis (Admin > Joueurs > fiche) ----------
     config/site.gban = {identifiant du joueur : {jeu : {t: date, until: fin ou 0, why: raison}}}. L'identifiant est celui de
     track.js : compte, ou « g-… » pour le navigateur d'un invité. On retient les identifiants vus dans ce navigateur :
     se déconnecter de son compte ne suffit pas pour rejouer. */
  function ids(){var l=[];try{l=JSON.parse(localStorage.getItem('pp-pids'))||[]}catch(e){}
    var g='g-'+sid(),u=C.user&&C.user.uid;if(u&&l.indexOf(u)<0){l.push(u);l=l.slice(-10);try{localStorage.setItem('pp-pids',JSON.stringify(l))}catch(e){}}
    return u?[u,g]:l.concat(g)}
  S.banned=function(game){var B=S.gban;if(!B)return null;var now=Date.now(),r=null;ids().forEach(function(i){var b=B[i]&&B[i][game];if(b&&(!b.until||b.until>now))r=b});return r};
  function banMsg(game,b){var n=document.querySelector('#tiles [data-go="'+game+'"] .rg-name');return 'Un admin t\'a retiré l\'accès à '+(n?n.textContent:'ce jeu')+(b.until?' jusqu\'au '+new Date(b.until).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'')+(b.why?'. Raison : '+b.why:'')}
  function banTiles(){document.querySelectorAll('#tiles [data-go]').forEach(function(r){r.classList.toggle('interdit',!!S.banned(r.dataset.go))})}
  function kick(game){var b=S.banned(game);if(!b)return false;PP.toast(banMsg(game,b),'warn');PP.go('menu');return true}
  /* ---------- zgegcoins donnés ou retirés par un admin ----------
     config/site.cado = {identifiant : total depuis le début}. Le profil retient ce qu'il a déjà reçu et prend la différence.
     config/site.paye = la part de ce total qui a été achetée (page Soutenir) : elle va dans zg-ach, voir PP.zg.libre (classement.js). */
  function gifts(){var i=PP.track&&PP.track.pid&&PP.track.pid();if(!i||!S.cado||!PP.zg)return;
    if(i.indexOf('g-')!==0&&(!C.local||PP.profile()!==C.local||C.state!=='sync'))return;/* compte pas encore chargé */
    var tot=+S.cado[i]||0,d=tot-PP.store('cado-recu');if(!d)return;PP.store('cado-recu',tot);PP.store('zg',Math.max(0,PP.store('zg')+d));
    var pt=+S.paye[i]||0,dp=pt-PP.store('paye-recu');if(dp){PP.store('paye-recu',pt);PP.store('zg-ach',Math.max(0,PP.store('zg-ach')+dp))}PP.zg.refresh();
    if(dp>0){PP.toast('Merci pour ton soutien ! +'+dp.toLocaleString('fr-FR')+' zgegcoins','ok');return}
    PP.toast(d>0?'Un admin t\'a donné '+d.toLocaleString('fr-FR')+' zgegcoins':'Un admin t\'a retiré '+(-d).toLocaleString('fr-FR')+' zgegcoins',d>0?'ok':'warn')}
  if(C&&C.on)C.on(function(){if(S.gban){applyBlock();gifts()}});
  setInterval(function(){if(S.gban)applyBlock()},60000);/* un bannissement qui se termine */
  function applyBlock(){var b=S.blocked;banTiles();if(kick(PP.cur()))return;document.querySelectorAll('#tiles [data-go]').forEach(function(r){r.classList.toggle('blocked',b.indexOf(r.dataset.go)>=0)});if(b.indexOf(PP.cur())>=0){PP.toast('Ce jeu est en maintenance, reviens plus tard','warn');PP.go('menu')}}
  document.addEventListener('pp-go',function(e){if(S.blocked.indexOf(e.detail)>=0){setTimeout(function(){PP.toast('Ce jeu est en maintenance, reviens plus tard','warn');PP.go('menu')},0)}
    else if(S.banned(e.detail)){var bg=e.detail;setTimeout(function(){kick(bg)},0)}});
  return S;
})();

/* Pixel Pause — historique des joueurs pour la page Admin (v2, 03/12/2026 ; v1 29/11/2026).
   Chaque navigateur a une fiche joueur dans Firestore : players/{id}, avec id = uid du compte si on est connecté,
   sinon « g-<identifiant du navigateur> » pour un invité. Sous chaque fiche, players/{id}/ev garde l'historique :
   visites (début, durée, appareil, provenance), connexions / déconnexions, parties lancées (jeu, durée), salons.
   Seuls les admins peuvent lire ces données (règles Firestore). Rien n'est affiché au joueur. */
PP.track=(function(){
  'use strict';
  var C=PP.cloud,T={};
  if(!C||!C.whenReady)return T;
  var PAGES={menu:1,room:1,join:1,perso:1,friends:1,account:1,settings:1,admin:1};
  var mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&innerWidth<900);
  function sid(){var s=null;try{s=localStorage.getItem('pp-sid');if(!s){s=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('pp-sid',s)}}catch(e){s='x'+Math.random().toString(36).slice(2)}return s}
  var SID=sid().slice(0,30),GID='g-'+SID;
  function uid(){return C.user?C.user.uid:''}
  function pid(){return uid()||GID}
  function name(){return String(C.name||PP.myName()||'').slice(0,14)}
  /* navigateur et système, en clair (« Chrome · Windows ») */
  function ua(){var u=navigator.userAgent,b='Autre',o='Autre';
    if(/Edg\//.test(u))b='Edge';else if(/OPR\/|Opera/.test(u))b='Opera';else if(/SamsungBrowser/.test(u))b='Samsung';else if(/Firefox\//.test(u))b='Firefox';else if(/Chrome\//.test(u))b='Chrome';else if(/Safari\//.test(u))b='Safari';
    if(/iPhone|iPad|iPod/.test(u))o='iOS';else if(/Android/.test(u))o='Android';else if(/Windows/.test(u))o='Windows';else if(/Mac OS X/.test(u))o='macOS';else if(/CrOS/.test(u))o='ChromeOS';else if(/Linux/.test(u))o='Linux';
    return b+' · '+o}
  /* arrivé par une page de jeu (jeux/, en/) : la vraie provenance, gardée par cette page */
  function prov(){var r=document.referrer||'';try{if(r&&new URL(r).hostname===location.hostname)r=sessionStorage.getItem('pp-ref')||r}catch(e){}return r}
  function ref(){var r=prov();if(!r)return 'direct';try{var h=new URL(r).hostname.replace(/^www\./,'');return h===location.hostname?'':h.slice(0,40)}catch(e){return 'autre'}}
  /* v2 (03/12/2026) : plus de détails pour la page Admin.
     - lien complet d'arrivée (sans les paramètres de suivi trop longs), page d'arrivée, paramètres utm_* ;
     - appareil détaillé (navigateur + version, système + version, modèle Android, écran, langue, fuseau horaire) ;
     - localisation approximative à partir de l'adresse IP (pays, région, ville, fournisseur d'accès) via GeoJS,
       sinon ipapi.co. Pas d'adresse postale : la ville d'une IP est souvent celle du fournisseur, pas celle du joueur.
     Tout ça n'est lisible que par les admins (règles Firestore) et est expliqué sur /confidentialite.html. */
  function refUrl(){var r=prov();if(!r)return '';try{var u=new URL(r);if(u.hostname===location.hostname)return '';return (u.hostname.replace(/^www\./,'')+u.pathname).slice(0,120)}catch(e){return ''}}
  function land(){var q={};try{var sp=new URLSearchParams(location.search);['utm_source','utm_medium','utm_campaign','ref','salon','ami'].forEach(function(k){var v=sp.get(k);if(v)q[k.replace('utm_','')]=v.slice(0,40)})}catch(e){}
    return {path:(location.pathname+(location.hash||'')).slice(0,60),q:q}}
  function detail(){var u=navigator.userAgent,m,o={};
    [['Edg','Edge'],['OPR','Opera'],['SamsungBrowser','Samsung'],['Firefox','Firefox'],['FxiOS','Firefox'],['CriOS','Chrome'],['Chrome','Chrome'],['Version','Safari']].some(function(b){m=new RegExp(b[0]+'/(\\d+)').exec(u);if(m)o.bv=b[1]+' '+m[1];return !!m});
    m=/Windows NT ([\d.]+)/.exec(u);if(m)o.os='Windows '+({'10.0':'10/11','6.3':'8.1','6.1':'7'}[m[1]]||m[1]);
    m=/Android ([\d.]+)(?:;[^;)]*)*?; ([^;)]+?)(?: Build|\))/.exec(u);if(m){o.os='Android '+m[1];if(m[2]&&!/^(K|wv|Linux|U)$/.test(m[2]))o.model=m[2].slice(0,30)}
    m=/(?:iPhone|CPU) OS (\d+[_\d]*)/.exec(u);if(m)o.os='iOS '+m[1].replace(/_/g,'.');if(/iPad/.test(u))o.model='iPad';else if(/iPhone/.test(u))o.model='iPhone';
    m=/Mac OS X (\d+[_.\d]*)/.exec(u);if(m&&!o.os)o.os='macOS '+m[1].replace(/_/g,'.');
    try{o.tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
    o.lang=(navigator.language||'').slice(0,8);o.scr=screen.width+'x'+screen.height;o.win=innerWidth+'x'+innerHeight;
    if(navigator.hardwareConcurrency)o.cpu=navigator.hardwareConcurrency;if(navigator.deviceMemory)o.ram=navigator.deviceMemory;
    var c=navigator.connection;if(c&&c.effectiveType)o.net=c.effectiveType;o.touch=navigator.maxTouchPoints>0;
    return o}
  /* une seule requête de localisation par onglet (gardée en sessionStorage) */
  function geo(cb){var k='pp-geo',g=null;try{g=JSON.parse(sessionStorage.getItem(k))}catch(e){}if(g)return cb(g);
    function keep(x){if(!x||!x.ip){cb(null);return}try{sessionStorage.setItem(k,JSON.stringify(x))}catch(e){}cb(x)}
    function cut(v,n){return v==null?'':String(v).slice(0,n||40)}
    function get(url,map,next){var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctl)ctl.abort()},5000);
      fetch(url,ctl?{signal:ctl.signal}:{}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){clearTimeout(tm);var x=map(j);if(!x.ip)throw 0;keep(x)}).catch(function(){clearTimeout(tm);next()})}
    get('https://get.geojs.io/v1/ip/geo.json',function(j){return {ip:cut(j.ip,45),cc:cut(j.country_code,2),country:cut(j.country),region:cut(j.region),city:cut(j.city),org:cut(j.organization_name||j.organization,60)}},
      function(){get('https://ipapi.co/json/',function(j){return {ip:cut(j.ip,45),cc:cut(j.country_code,2),country:cut(j.country_name),region:cut(j.region),city:cut(j.city),org:cut(j.org,60)}},function(){cb(null)})})}
  function key(v){return String(v||'').replace(/[.\/#$\[\]~*`]/g,' ').trim().slice(0,30)}
  /* on complète la visite et la fiche avec la localisation, et on compte pays / villes dans les stats du jour */
  function addGeo(vref,p,count){geo(function(g){if(!g||!db)return;var o={geo:g,ips:FV.arrayUnion(g.ip)};col(p).set(o,{merge:true}).catch(function(){});
    if(vref)vref.set({geo:g},{merge:true}).catch(function(){});
    if(count&&PP.site&&PP.site.bumpTotal){var b={};if(g.cc){b.cc={};b.cc[key(g.cc)]=1}if(g.city){b.city={};b.city[key(g.city+(g.cc?' ('+g.cc+')':''))]=1}if(Object.keys(b).length)PP.site.bumpTotal(b)}})}
  var db=null,FV=null,visit=null,game=null,room='',linked='',lastPid='';
  function col(p){return db.collection('players').doc(p||pid())}
  function ev(o,p){if(!db)return null;o.t=o.t||Date.now();var r=col(p).collection('ev').doc();r.set(o).catch(function(){});return r}
  /* fiche du joueur : infos qui changent peu + compteurs */
  function touch(extra,p){if(!db)return;var o={k:(p||pid()).indexOf('g-')===0?'g':'a',last:Date.now(),dev:mobile?'mobile':'ordi',ua:ua()};var n=name();if(n)o.name=n;
    if(o.k==='a')o.uid=p||pid();Object.keys(extra||{}).forEach(function(k){o[k]=extra[k]});return col(p).set(o,{merge:true}).catch(function(){})}
  /* v2 : détails en plus, écrits à part (si les règles les refusaient, la fiche de base continue de marcher) */
  function more(p,o){if(!db)return;o=o||{};o.dv=detail();if((p||pid()).indexOf('g-')===0&&PP.perso&&PP.perso.get){try{o.av=PP.perso.get()}catch(e){}}col(p).set(o,{merge:true}).catch(function(){})}
  function inc(n){return FV.increment(n||1)}
  /* une visite = un onglet ouvert ; sa durée est mise à jour quand l'onglet est caché ou fermé */
  function startVisit(){var t=Date.now(),p=pid(),r=ref();
    var first=!localStorage.getItem('pp-tr-'+p);try{localStorage.setItem('pp-tr-'+p,'1')}catch(e){}
    var ru=refUrl(),L=land(),ex={n:inc(),sids:FV.arrayUnion(SID)};if(first)ex.first=t;if(r)ex.ref=r;
    var mo={};if(ru)mo.refUrl=ru;if(first){mo.land=L.path;if(Object.keys(L.q).length)mo.landQ=L.q}more(p,mo);
    touch(ex,p);if(first&&p===GID&&PP.site&&PP.site.bumpTotal)PP.site.bumpTotal({gu:1});
    visit={ref:ev({k:'visit',dev:mobile?'mobile':'ordi',ua:ua(),ref:r||'',lang:(navigator.language||'').slice(0,8),scr:screen.width+'x'+screen.height,t:t},p),t:t,p:p,act:t};
    if(visit.ref)visit.ref.set({refUrl:ru,land:L.path,lq:L.q,dv:detail()},{merge:true}).catch(function(){});
    addGeo(visit.ref,p,true)}
  function endVisit(){if(!visit||!visit.ref)return;var d=Math.round((Date.now()-visit.t)/1000);visit.ref.set({d:d,end:Date.now()},{merge:true}).catch(function(){})}
  /* parties : début à l'entrée dans un jeu, durée à la sortie */
  function startGame(g){endGame();var p=pid();game={g:g,t:Date.now(),p:p,room:room||'',ref:ev({k:'game',g:g,room:room||''},p)};
    var o={gp:inc(),lastGame:g};o['games.'+g]=inc();col(p).update(o).catch(function(){touch({gp:inc(),lastGame:g},p)})}
  function endGame(){if(!game)return;var d=Math.round((Date.now()-game.t)/1000),g=game;game=null;if(g.ref)g.ref.set({d:d},{merge:true}).catch(function(){});
    if(d>2){var o={time:inc(d)};o['gtime.'+g.g]=inc(d);col(g.p).update(o).catch(function(){})}}
  /* salons : on note chaque salon rejoint ou créé (code, nom, rôle, joueurs) */
  function roomCheck(){var net=PP.net;if(!net||!db)return;var c=net.inRoom&&net.inRoom()?net.code:'';if(c===room)return;
    if(room)ev({k:'room-out',room:room});room=c;if(!c)return;
    var info=(PP.roomInfo&&PP.roomInfo())||{},host=!!net.isHost,key='pp-tr-room-'+c;
    var again=false;try{again=sessionStorage.getItem(key)==='1';sessionStorage.setItem(key,'1')}catch(e){}
    if(again)return; /* simple rechargement de la page : même salon, on ne recompte pas */
    var o={k:'room',room:c,host:host,name:String(info.name||'').slice(0,28),vis:info.vis||'',n:(net.players||[]).length,chef:String(((net.players||[])[0]||{}).name||'').slice(0,14)};
    ev(o);col().update({rooms:inc()}).catch(function(){touch({rooms:inc()})});
    if(host){if(PP.site&&PP.site.bumpTotal)PP.site.bumpTotal({rc:1});
      db.collection('roomlog').doc().set({t:Date.now(),code:c,name:o.name,vis:o.vis,host:name(),pid:pid()}).catch(function(){})}}
  /* connexion / déconnexion d'un compte : l'historique passe sur la fiche du compte, et on relie l'invité au compte */
  function authCheck(){var p=pid();if(p===lastPid)return;var was=lastPid;lastPid=p;if(!was)return;
    if(uid()){ev({k:'login',from:was.indexOf('g-')===0?'invité':'',ua:ua()},p);
      if(linked!==p){linked=p;touch({sids:FV.arrayUnion(SID),guest:GID},p);col(GID).set({acc:p,accName:name()},{merge:true}).catch(function(){})}
      if(visit){endVisit();startVisit()}}
    else if(visit){endVisit();startVisit()}}
  T.log=function(k,o){o=o||{};o.k=String(k).slice(0,20);ev(o)};
  T.pid=pid;T.gid=GID;
  /* on attend que Firebase sache si le joueur est connecté, sinon chaque rechargement compterait une visite invité + une connexion */
  C.whenReady(function(d){var go=false,start=function(){if(go)return;go=true;init(d)};
    try{var un=firebase.auth().onAuthStateChanged(function(){setTimeout(start,0);try{un()}catch(e){}})}catch(e){start()}setTimeout(start,6000)});
  function init(d){db=d;FV=C.FV;lastPid=pid();
    try{if(!sessionStorage.getItem('pp-tr-visit')){sessionStorage.setItem('pp-tr-visit','1');startVisit()}else{visit={t:Date.now(),p:pid()};visit.ref=ev({k:'visit',dev:mobile?'mobile':'ordi',ua:ua(),reload:true});touch({});more(visit.p);addGeo(visit.ref,visit.p,false)}}catch(e){startVisit()}
    var v=PP.cur&&PP.cur();if(v&&!PAGES[v])startGame(v);
    C.on(authCheck);setInterval(roomCheck,4000);roomCheck();
  }
  document.addEventListener('pp-go',function(e){if(!db)return;var v=e.detail;if(game&&game.g===v)return;if(v&&!PAGES[v])startGame(v);else endGame()});
  document.addEventListener('visibilitychange',function(){if(!db)return;if(document.hidden){endVisit();if(game){var g=game;if(g.ref)g.ref.set({d:Math.round((Date.now()-g.t)/1000)},{merge:true}).catch(function(){})}}});
  window.addEventListener('pagehide',function(){if(!db)return;endGame();endVisit();touch({})});
  return T;
})();

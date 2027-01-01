/* Pixel Pause — onglet doré « Classement » : les dix meilleurs joueurs et le top 3 de six jeux
   + la monnaie du site, les zgegcoins. La semaine (remise à zéro le lundi à 0 h, heure de Paris) sert aux zgegcoins du podium.
   Scores de la semaine : profiles/{uid}.w{année}_{semaine}.{record} (un champ par semaine, donc la remise
   à zéro est automatique). On garde la semaine d'avant pour distribuer les zgegcoins du podium.
   Joueurs sans compte : records/{semaine}.{record}/invites (voir scores.js) ; ils sont dans le tableau, mais les zgegcoins
   du podium restent pour les comptes.
   Zgegcoins : PP.store('zg') sur le profil (synchronisé avec le compte comme le reste). */
(function(){
  'use strict';
  var esc=PP.esc,$=PP.$;
  var orig=PP.store; /* déjà enveloppé par scores.js : écrire un record passe aussi par le classement général */

  /* ---------- Semaines (heure de Paris, lundi → dimanche) ---------- */
  function paris(d){var o={};try{new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d||new Date()).forEach(function(p){o[p.type]=+p.value})}catch(e){var x=d||new Date();o={year:x.getFullYear(),month:x.getMonth()+1,day:x.getDate(),hour:x.getHours(),minute:x.getMinutes()}}return o}
  function dayKey(d){var p=paris(d);return p.year+'-'+('0'+p.month).slice(-2)+'-'+('0'+p.day).slice(-2)}
  function isoWeek(y,m,d){var t=new Date(Date.UTC(y,m-1,d)),wd=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-wd);var y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return {y:t.getUTCFullYear(),w:Math.ceil(((t-y0)/864e5+1)/7)}}
  function weekKey(d){var p=paris(d),k=isoWeek(p.year,p.month,p.day);return 'w'+k.y+'_'+('0'+k.w).slice(-2)}
  function prevWeekKey(){return weekKey(new Date(Date.now()-7*864e5))}

  /* ---------- Les classements de chaque jeu (repris de scores.js, sans les « Victoires ») ---------- */
  var B=(PP.lb&&PP.lb.boards)||{},IDX={},GAMES=[];
  Object.keys(B).forEach(function(g){var l=B[g].filter(function(b){return !/^st-/.test(b[0])});if(!l.length)return;GAMES.push(g);
    l.forEach(function(b,i){IDX[b[0]]={g:g,k:b[0],n:b[1],low:!!b[2],f:b[3],i:i,id:b[0].replace(/[^a-z0-9]/gi,'_')}})});
  function cloud(){var C=PP.cloud;return C&&C.db&&C.user?C:null}
  function gname(g){var e=document.querySelector('.row-game[data-go="'+g+'"] .rg-name');return e?e.textContent:g}
  function gimg(g){var e=document.querySelector('.row-game[data-go="'+g+'"] img');return e?e.getAttribute('src'):''}

  /* ---------- Meilleurs scores de la semaine (sur cet appareil, puis en ligne) ---------- */
  function wkLocal(){var o=null;try{o=JSON.parse(PP.text('wk-best'))}catch(e){}if(!o||o.w!==weekKey())o={w:weekKey(),r:{}};return o}
  var pend={},pendT=null;
  function flush(){pendT=null;var C=cloud();if(!C){guestWeek();return}var wk=weekKey(),o={name:C.name||PP.myName()};o[wk]=pend;pend={};
    C.db.collection('profiles').doc(C.user.uid).set(o,{merge:true}).then(function(){cache={};if(PP.cur()==='classement')render()}).catch(function(){})}
  /* sans compte : les scores de la semaine partent dans le classement des invités */
  function guestWeek(){if(!PP.lb.isGuest())return;pend={};var o=wkLocal(),low={};Object.keys(IDX).forEach(function(k){low[IDX[k].id]=IDX[k].low});Object.keys(o.r).forEach(function(id){PP.lb.guest(o.w+'.'+id,o.r[id],low[id])})}
  document.addEventListener('pp-invite',guestWeek);
  /* appelé à chaque partie finie (ou record) : garde le meilleur score de la semaine */
  function score(k,v){var b=IDX[k];v=+v;if(!b||!(v>0))return;var o=wkLocal(),c=o.r[b.id];
    if(c!=null&&(b.low?v>=c:v<=c))return;o.r[b.id]=v;PP.text('wk-best',JSON.stringify(o));pend[b.id]=v;clearTimeout(pendT);pendT=setTimeout(flush,1500)}
  PP.score=score;
  /* les records écrits directement (PP.store) comptent aussi pour la semaine ; un nouveau record rapporte des zgegcoins */
  /* compteurs cumulés (ex. tours détruites au total) : la semaine compte seulement ce qui a été ajouté cette semaine */
  var SUM={'ag-tours-cr':1};
  PP.store=function(k,v){if(v===undefined||!IDX[k])return orig.apply(this,arguments);var b=IDX[k],old=orig(k),r=orig.apply(this,arguments);
    if(SUM[k]){var d=+v-old;if(d>0)score(k,(wkLocal().r[b.id]||0)+d);return r}
    if(+v>0&&b.i===0&&old>0&&(b.low?+v<old:+v>old))earn(10,'nouveau record',true);score(k,v);return r};
  /* les victoires rapportent des zgegcoins */
  var oStat=PP.stat;PP.stat=function(g,f,n){var r=oStat.apply(this,arguments);if(f==='win')earn(5,'victoire',true);return r};
  /* une partie lancée (même bouton que le compteur de parties de core.js) */
  document.addEventListener('click',function(e){var b=e.target.closest('button[id$="-start"],#sv-cont');if(!b)return;var v=b.closest('.view');if(v&&v.id!=='v-account')earn(1,'',false)},true);

  /* ---------- Zgegcoins ---------- */
  var CAP=150; /* gain maximum par jour avec les parties, victoires et records (hors bonus du jour et podium) */
  function coins(){return orig('zg')}
  function day(){var o=null;try{o=JSON.parse(PP.text('zg-day'))}catch(e){}if(!o||o.d!==dayKey())o={d:dayKey(),n:0,b:0};return o}
  function add(n,why){if(!(n>0))return;orig('zg',coins()+n);updChip();if(why){PP.toast('+'+n+' zgegcoins · '+why,'ok');pulse()}if(PP.cur()==='classement')renderTop()}
  function earn(n,why,show){var d=day();n=Math.min(n,CAP-d.n);if(n<=0)return;d.n+=n;PP.text('zg-day',JSON.stringify(d));add(n,show?why:'')}
  function daily(){var d=day();if(d.b)return;d.b=1;PP.text('zg-day',JSON.stringify(d));add(10,'bonus du jour')}
  /* podium de la semaine passée : 50 / 25 / 10 zgegcoins par jeu, distribués à la première visite de la semaine suivante */
  var POD=[50,25,10],claiming=false;
  function claim(){var C=cloud();if(!C||claiming)return;var pw=prevWeekKey();if(PP.text('zg-claim')===pw)return;claiming=true;
    var me=C.user.uid,tot=0,got=[];
    var jobs=GAMES.map(function(g){var b=IDX[B[g].filter(function(x){return !/^st-/.test(x[0])})[0][0]];
      return C.db.collection('profiles').orderBy(new firebase.firestore.FieldPath(pw,b.id),b.low?'asc':'desc').limit(3).get().then(function(s){var i=0;s.forEach(function(d){if(d.id===me){tot+=POD[i];got.push(gname(g)+' ('+(i+1)+(i?'e':'er')+')')}i++})}).catch(function(){})});
    Promise.all(jobs).then(function(){PP.text('zg-claim',pw);claiming=false;
      if(tot){add(tot,'podium de la semaine');setTimeout(function(){PP.toast('Podium la semaine dernière : '+got.slice(0,4).join(', ')+(got.length>4?'…':''),'ok')},400)}
      /* ménage : on ne garde que cette semaine et la précédente sur le profil */
      C.db.collection('profiles').doc(me).get().then(function(d){if(!d.exists)return;var del={},n=0,cw=weekKey();Object.keys(d.data()).forEach(function(k){if(/^w\d{4}_\d\d$/.test(k)&&k!==cw&&k!==pw){del[k]=firebase.firestore.FieldValue.delete();n++}});if(n)d.ref.update(del).catch(function(){})}).catch(function(){})})}
  /* à la connexion : bonus du jour, scores de la semaine faits avant de se connecter, podium */
  var started=false;
  function start(){var C=cloud();if(!C||started)return;started=true;daily();var o=wkLocal();Object.keys(o.r).forEach(function(id){pend[id]=o.r[id]});if(Object.keys(pend).length)pendT=setTimeout(flush,2000);setTimeout(claim,4000)}
  setInterval(start,3000);
  setTimeout(daily,1500);

  /* ---------- Onglet doré dans la barre ---------- */
  var COIN='<svg class="zg-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8.5 8h7l-7 8h7"/></svg>';
  function nav(){var n=document.querySelector('header nav');if(!n||n.querySelector('[data-go="classement"]'))return;
    var b=document.createElement('button');b.type='button';b.dataset.go='classement';b.id='nav-lb';
    b.innerHTML='<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 21h8M9.5 18h5"/></svg><span class="nl">Classement</span><i class="zg-chip" id="zg-chip"></i>';
    var after=n.querySelector('[data-go="menu"]');n.insertBefore(b,after?after.nextSibling:n.firstChild);updChip()}
  function updChip(){var c=$('zg-chip');if(c)c.textContent=coins().toLocaleString('fr-FR');try{document.dispatchEvent(new CustomEvent('pp-zg'))}catch(e){}}
  function pulse(){var b=$('nav-lb');if(!b)return;b.classList.remove('zg-pop');void b.offsetWidth;b.classList.add('zg-pop')}
  nav();document.addEventListener('pp-navready',nav);

  /* ---------- La page ----------
     Tout se voit d'un coup, sans onglet ni liste à ouvrir : les dix meilleurs joueurs, et le top 3 de six jeux. */
  var view=document.createElement('section');view.className='view';view.id='v-classement';
  view.innerHTML='<div class="cl-wrap"><h2 class="cl-title">Classement</h2><div class="cl-2">'+
    '<article class="cl-board"><header><h3>Meilleurs joueurs</h3><small>Victoires, tous jeux ensemble</small></header><div class="cl-res" id="cl-gen" aria-live="polite"></div></article>'+
    '<div class="cl-jeux" id="cl-jeux"></div></div>'+
    '<details class="cl-how"><summary>'+COIN+'<b id="cl-coins">0</b> zgegcoins<span>Comment en gagner ?</span></summary><ul>'+
    '<li><b>+10</b> bonus du jour, à ta première visite</li><li><b>+1</b> par partie lancée</li><li><b>+5</b> par victoire</li><li><b>+10</b> quand tu bats ton record</li>'+
    '<li><b>+50 / +25 / +10</b> pour chaque podium (1er, 2e, 3e) à la fin de la semaine</li>'+
    '<li>Au casino (Blackjack, Poker, La Roue, Roulette russe), tu peux miser tes zgegcoins pour en gagner plus… ou les perdre</li><li class="cl-cap">Parties, victoires et records : 150 zgegcoins max par jour. Les zgegcoins du podium demandent un compte.</li></ul></details></div>';
  (document.querySelector('main')||document.body).appendChild(view);

  var cache={},NB=10,NJ=6,vu=0;
  /* tous jeux ensemble, d'après les stats publiques des comptes */
  function loadG(){if(cache.g&&Date.now()-cache.g.t<60000)return Promise.resolve(cache.g.rows);var C=PP.cloud;if(!C||!C.db)return Promise.reject('off');
    return C.db.collection('profiles').orderBy(new firebase.firestore.FieldPath('stats','w'),'desc').limit(NB).get().then(function(s){var rows=[];s.forEach(function(d){var x=d.data(),v=x.stats&&+x.stats.w;if(v>0&&x.name)rows.push({uid:d.id,n:x.name,av:x.av,v:v})});cache.g={t:Date.now(),rows:rows};return rows})}
  /* les jeux montrés : tes derniers joués, puis ceux de l'accueil */
  function jeux(){var l=[],rec=[];document.querySelectorAll('#tiles .row-game[data-go]').forEach(function(e){if(PP.lb.principal(e.dataset.go)&&!e.classList.contains('blocked'))l.push(e.dataset.go)});
    try{rec=JSON.parse(PP.text('recent'))||[]}catch(e){}
    return rec.concat(l).filter(function(g,i,t){return l.indexOf(g)>=0&&t.indexOf(g)===i}).slice(0,NJ)}
  function pic(r,n){try{if(r.av&&PP.perso&&PP.perso.img)return PP.perso.img(r.av,n,'cl-pic')}catch(e){}return '<span class="cl-pic cl-nopic" aria-hidden="true">'+esc(String(r.n||'?').charAt(0))+'</span>'}
  function qui(x){return x.inv?'':' data-joueur="'+esc(x.uid)+'" role="button" tabindex="0"'}
  function general(n){var r=$('cl-gen'),me=PP.lb.myId();function f(v){return v.toLocaleString('fr-FR')}
    if(!r.firstChild)r.innerHTML='<div class="cl-att" aria-hidden="true"><i></i><i></i><i></i></div>';
    loadG().then(function(rows){if(vu!==n)return;
      if(!rows.length){r.innerHTML='<div class="cl-vide"><b>La place est libre</b><p>Joue avec un compte pour être le premier ici.</p></div>';return}
      r.innerHTML='<ol class="cl-pod">'+[1,0,2].map(function(i){var x=rows[i];return x?'<li class="p'+(i+1)+(x.uid===me?' me':'')+'" value="'+(i+1)+'"'+qui(x)+'>'+pic(x,i?72:96)+'<span class="cl-n">'+esc(x.n)+'</span><b>'+f(x.v)+'</b><span class="cl-m">'+(i+1)+'</span></li>':'<li class="p'+(i+1)+' libre"><span class="cl-m">'+(i+1)+'</span></li>'}).join('')+'</ol>'+
        (rows.length>3?'<ol class="cl-top" start="4">'+rows.slice(3).map(function(x,i){return '<li class="'+(x.uid===me?'me':'')+'"'+qui(x)+'><span class="cl-r">'+(i+4)+'</span>'+pic(x,36)+'<span class="cl-n">'+esc(x.n)+'</span><b>'+f(x.v)+'</b></li>'}).join('')+'</ol>':'')+
        (cloud()?'':'<p class="cl-moi"><a href="#account" data-go="account">Crée un compte</a> pour apparaître ici.</p>')})
    .catch(function(){if(vu===n)r.innerHTML='<div class="cl-vide"><b>Classement indisponible</b><p>Réessaie dans un instant.</p></div>'})}
  function parJeu(n){var l=jeux(),me=PP.lb.myId(),bx=$('cl-jeux');
    bx.innerHTML=l.map(function(g){var b=PP.lb.principal(g);return '<article class="cl-j" data-j="'+g+'"><button type="button" class="cl-jt" data-go="'+g+'"><img src="'+esc(gimg(g))+'" alt="" width="96" height="54" decoding="async"><span><b>'+esc(gname(g))+'</b><small>'+esc(b.n)+'</small></span></button><ol></ol></article>'}).join('');
    l.forEach(function(g){var b=PP.lb.principal(g),o=bx.querySelector('[data-j="'+g+'"] ol');function dit(t){o.innerHTML='<li class="cl-0">'+t+'</li>'}
      PP.lb.load(b).then(function(rows){if(vu!==n)return;if(!rows.length)return dit('La place est libre');
        o.innerHTML=rows.slice(0,3).map(function(x,i){return '<li class="'+(x.uid===me?'me':'')+'"'+qui(x)+'><span class="cl-r r'+(i+1)+'">'+(i+1)+'</span><span class="cl-n">'+esc(x.n)+'</span><b>'+PP.lb.fmt(b,x.v)+'</b></li>'}).join('')}).catch(function(){if(vu===n)dit('Indisponible pour l\'instant')})})}
  function ouvreJoueur(e){var l=e.target.closest('[data-joueur]');if(l&&PP.card){e.preventDefault();PP.card({uid:l.dataset.joueur,name:l.querySelector('.cl-n').textContent})}}
  view.addEventListener('click',ouvreJoueur);view.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')ouvreJoueur(e)});
  function renderTop(){$('cl-coins').textContent=coins().toLocaleString('fr-FR');updChip()}
  function render(){renderTop();vu++;general(vu);parJeu(vu)}
  document.addEventListener('pp-records',function(){cache={}});
  document.addEventListener('pp-invite',function(){if(PP.cur()==='classement')render()});
  PP.games.classement={open:render,close:function(){}};
  /* zgegcoins achetés (page Soutenir) : ils servent aux boutiques mais ne se misent pas (casino, duel). On dépense d'abord les gagnés. */
  function achetes(){var a=orig('zg-ach'),z=coins();if(a>z){a=Math.max(0,z);orig('zg-ach',a)}return a}
  function libre(){return Math.max(0,Math.round(coins()-achetes()))}
  document.addEventListener('pp-zg',achetes);
  PP.zg={coins:coins,achetes:achetes,libre:libre,earn:earn,week:weekKey,refresh:function(){updChip();if(PP.cur()==='classement')renderTop()}};
})();

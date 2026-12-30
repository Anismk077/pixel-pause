/* Pixel Pause — onglet doré « Classement » : top 3 de la semaine pour chaque jeu (remis à zéro chaque
   lundi à 0 h, heure de Paris), les records de tous les temps de tous les jeux + la monnaie du site, les zgegcoins.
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
  /* lundi de la semaine en cours (date de Paris) et temps restant avant lundi prochain 0 h */
  function weekInfo(){var p=paris(),t=new Date(Date.UTC(p.year,p.month-1,p.day)),wd=t.getUTCDay()||7,mon=new Date(t-(wd-1)*864e5),sun=new Date(+mon+6*864e5);
    var left=((7-wd)*24+(23-p.hour))*60+(60-p.minute);return {mon:mon,sun:sun,left:left}}
  var MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  function dfmt(d){return d.getUTCDate()+' '+MOIS[d.getUTCMonth()]}
  function leftTxt(min){var j=Math.floor(min/1440),h=Math.floor(min%1440/60),m=min%60;return j?j+(PP.lang&&PP.lang!=='fr'?' d ':' j ')+h+' h':h?h+' h '+('0'+m).slice(-2):m+' min'}

  /* ---------- Les classements de chaque jeu (repris de scores.js, sans les « Victoires ») ---------- */
  var B=(PP.lb&&PP.lb.boards)||{},IDX={},GAMES=[];
  Object.keys(B).forEach(function(g){var l=B[g].filter(function(b){return !/^st-/.test(b[0])});if(!l.length)return;GAMES.push(g);
    l.forEach(function(b,i){IDX[b[0]]={g:g,k:b[0],n:b[1],low:!!b[2],f:b[3],i:i,id:b[0].replace(/[^a-z0-9]/gi,'_')}})});
  function fmt(b,v){if(b.f==='time')return PP.fmtTime(v);if(b.f==='dec')return (+v).toFixed(1)+' s';if(b.f==='niv')return 'niveau '+v;return Math.round(v).toLocaleString('fr-FR')+b.f}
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

  /* ---------- La page ---------- */
  var view=document.createElement('section');view.className='view';view.id='v-classement';
  view.innerHTML='<div class="cl-wrap"><div class="cl-head"><div><p class="cl-kick" id="cl-kick"></p><h2 class="cl-title"><b id="cl-t"></b><span>.</span></h2><p class="cl-week" id="cl-week"></p></div>'+
    '<div class="cl-wallet"><div class="cl-bal">'+COIN+'<b id="cl-coins">0</b><span>zgegcoins</span></div><p class="cl-shop"><a href="#boutique" data-go="boutique">Ouvrir la boutique →</a></p><button type="button" class="ghost mini cl-sout" data-go="soutien">Soutenir le site · proposer un jeu →</button></div></div>'+
    '<details class="cl-how"><summary>Comment gagner des zgegcoins ?</summary><ul>'+
    '<li><b>+10</b> bonus du jour, à ta première visite</li><li><b>+1</b> par partie lancée</li><li><b>+5</b> par victoire</li><li><b>+10</b> quand tu bats ton record</li>'+
    '<li>Au casino (Blackjack, Poker, La Roue, Roulette russe), tu peux miser tes zgegcoins pour en gagner plus… ou les perdre</li><li><b>+50 / +25 / +10</b> pour chaque podium (1er, 2e, 3e) à la fin de la semaine</li><li class="cl-cap">Parties, victoires et records : 150 zgegcoins max par jour. Les zgegcoins du podium demandent un compte.</li></ul></details>'+
    '<div class="cl-bar"><div class="cl-modes" role="group" aria-label="Période"><button type="button" data-clm="w">Cette semaine</button><button type="button" data-clm="r">Records de tous les temps</button></div><input type="search" id="cl-q" placeholder="Chercher un jeu" aria-label="Chercher un jeu"></div>'+
    '<p class="cl-note" id="cl-note"></p><div class="cl-grid" id="cl-grid"></div><p class="cl-none" id="cl-none" hidden>Aucun jeu avec ce nom.</p></div>';
  (document.querySelector('main')||document.body).appendChild(view);

  var cache={},tabs={},io=null,mode='w',q='';
  function load(b){var wk=weekKey(),ck=wk+b.id;if(cache[ck]&&Date.now()-cache[ck].t<60000)return Promise.resolve(cache[ck].rows);var C=PP.cloud;if(!C||!C.db)return Promise.reject('off');
    return Promise.all([C.db.collection('profiles').orderBy(new firebase.firestore.FieldPath(wk,b.id),b.low?'asc':'desc').limit(3).get(),PP.lb.guests(wk+'.'+b.id,b.low,3)]).then(function(R){var rows=[];R[0].forEach(function(d){var x=d.data(),v=x[wk]&&x[wk][b.id];if(v>0)rows.push({uid:d.id,n:x.name||'?',av:x.av,v:v})});rows=PP.lb.mix(rows,R[1],b.low,3);cache[ck]={t:Date.now(),rows:rows};return rows})}
  /* semaine : les jeux à score ; records : tous les jeux du site, victoires comprises, dans l'ordre de l'accueil */
  function boards(g){return mode==='r'?PP.lb.boards[g]||[]:B[g].filter(function(x){return !/^st-/.test(x[0])})}
  function games(){if(mode!=='r')return GAMES;var l=[];document.querySelectorAll('.row-game[data-go]').forEach(function(e){var g=e.dataset.go;if(boards(g).length&&l.indexOf(g)<0)l.push(g)});return l}
  function info(k){return mode==='r'?PP.lb.idx[k]:IDX[k]}
  function pic(r){try{if(r.av&&PP.perso&&PP.perso.img)return PP.perso.img(r.av,34,'cl-pic')}catch(e){}return '<span class="cl-pic cl-nopic"></span>'}
  function card(g){var l=boards(g),cur=Math.min(tabs[mode+g]||0,l.length-1),b=info(l[cur][0]),im=gimg(g);
    return '<article class="cl-card" data-g="'+g+'"><header>'+(im?'<img src="'+esc(im)+'" alt="" loading="lazy">':'')+'<h3><a href="#'+g+'" data-go="'+g+'">'+esc(gname(g))+'</a></h3>'+
      (l.length>1?'<select data-clt="'+g+'" aria-label="Mode">'+l.map(function(x,i){return '<option value="'+i+'"'+(i===cur?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select>':'<span class="cl-mode">'+esc(b.n)+'</span>')+
      '</header><ol class="cl-top" data-k="'+b.k+'"><li class="cl-wait">…</li></ol></article>'}
  function fill(card){var ol=card.querySelector('.cl-top');if(!ol||ol.dataset.done)return;ol.dataset.done=1;var all=mode==='r',b=info(ol.dataset.k),me=PP.lb.myId();
    (all?PP.lb.load(b):load(b)).then(function(rows){rows=rows.slice(0,3);if(!rows.length){ol.innerHTML='<li class="cl-empty">'+(all?'Pas encore de record. À toi de jouer !':'Personne cette semaine. La place est libre !')+'</li>';return}
      ol.innerHTML=rows.map(function(r,i){return '<li class="p'+(i+1)+(r.uid===me?' me':'')+'"><span class="cl-r">'+(i+1)+'</span>'+pic(r)+'<span class="cl-n">'+esc(r.n)+(r.inv?'<i class="lb-inv">invité</i>':'')+'</span><b>'+PP.lb.fmt(b,r.v)+'</b></li>'}).join('')})
      .catch(function(){ol.innerHTML='<li class="cl-empty">Classement indisponible pour l\'instant.</li>'})}
  function renderTop(){var w=weekInfo(),all=mode==='r';$('cl-kick').textContent=all?'Records de tous les temps':'Classement de la semaine';$('cl-t').textContent=all?'Les records':'Le podium';
    $('cl-week').textContent=all?'Les 3 meilleurs de chaque jeu, avec ou sans compte':'Du lundi '+dfmt(w.mon)+' au dimanche '+dfmt(w.sun)+' · remise à zéro dans '+leftTxt(w.left);$('cl-coins').textContent=coins().toLocaleString('fr-FR');updChip()}
  function norm(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
  function find(){var n=0;$('cl-grid').querySelectorAll('.cl-card').forEach(function(c){var ok=!q||norm(gname(c.dataset.g)).indexOf(norm(q))>=0;c.hidden=!ok;if(ok)n++});$('cl-none').hidden=!!n}
  function render(){renderTop();var C=cloud();
    view.querySelectorAll('[data-clm]').forEach(function(x){var on=x.dataset.clm===mode;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
    $('cl-note').innerHTML=C?'':PP.lb.isGuest()?'Tu joues sans compte : tes scores sont dans le classement sous le nom « '+esc(PP.lb.guestName())+' ». <a href="#account" data-go="account">Crée un compte</a> pour toucher les zgegcoins du podium.':'Tu joues en invité : tes scores ne montent pas au classement. <a href="#account" data-go="account">Connecte-toi</a> pour y apparaître et toucher les zgegcoins du podium.';
    var grid=$('cl-grid');grid.innerHTML=games().map(card).join('');find();
    if(io)io.disconnect();
    if('IntersectionObserver' in window){io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fill(e.target);io.unobserve(e.target)}})},{rootMargin:'200px'});grid.querySelectorAll('.cl-card').forEach(function(c){io.observe(c)})}
    else grid.querySelectorAll('.cl-card').forEach(fill);
    grid.querySelectorAll('[data-clt]').forEach(function(s){s.onchange=function(){tabs[mode+s.dataset.clt]=+s.value;var c=s.closest('.cl-card'),n=document.createElement('div');n.innerHTML=card(s.dataset.clt);var nc=n.firstChild;c.replaceWith(nc);fill(nc);nc.querySelector('[data-clt]').onchange=s.onchange}})}
  view.querySelectorAll('[data-clm]').forEach(function(x){x.onclick=function(){if(mode===x.dataset.clm)return;mode=x.dataset.clm;render()}});
  $('cl-q').addEventListener('input',function(){q=this.value.trim();find()});
  document.addEventListener('pp-records',function(){cache={}});
  document.addEventListener('pp-invite',function(){if(PP.cur()==='classement')render()});
  var tick=null;
  PP.games.classement={open:function(){render();clearInterval(tick);tick=setInterval(renderTop,60000)},close:function(){clearInterval(tick);if(io)io.disconnect()}};
  /* zgegcoins achetés (page Soutenir) : ils servent aux boutiques mais ne se misent pas (casino, duel). On dépense d'abord les gagnés. */
  function achetes(){var a=orig('zg-ach'),z=coins();if(a>z){a=Math.max(0,z);orig('zg-ach',a)}return a}
  function libre(){return Math.max(0,Math.round(coins()-achetes()))}
  document.addEventListener('pp-zg',achetes);
  PP.zg={coins:coins,achetes:achetes,libre:libre,earn:earn,week:weekKey,refresh:function(){updChip();if(PP.cur()==='classement')renderTop()}};
})();

/* Pixel Pause — le défi du jour (30/12/2026, demandé par Anis).
   Un mini-jeu par jour, le même pour tout le monde et avec les mêmes tirages au sort, un classement remis à zéro à minuit
   (heure de Paris) et un lien pour envoyer son score. Essais illimités, le meilleur compte.
   Scores en ligne : rangés avec ceux de la semaine, dans profiles/{uid}.{semaine}.{jAAAAMMJJ_jeu} (voir classement.js), donc
   effacés avec eux. Sans compte : records/{semaine}.{jAAAAMMJJ_jeu}/invites (voir scores.js).
   Lien : https://pixelpause.fr/?defi=AAAAMMJJ-score-pseudo#defi
   À charger après PP.arcadeRun() et avant boot.js. */
(function(){
  'use strict';
  var esc=PP.esc,NB=30,MIN=60000;
  /* que des jeux courts, jouables à la souris et au doigt, où le tirage ne dépend pas de ce que fait le joueur : [jeu, unité] */
  var JEUX=[['mjtuiles','tuiles'],['mjcible','pts'],['mjpasserelle','pts'],['mjballons','pts'],['mjcanon','pts'],['mjcouleur','pts'],['mjrebond','m'],['mjpigeon','pts'],['mjtri','déchets'],['mjpluie','pts'],['mjcomptebon','pts'],['mjcouteaux','pts'],['mjaiguillage','trains'],['mjpanier','pts']];

  /* ---------- le jour (heure de Paris) et son jeu ---------- */
  function paris(t){var o={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(t)).forEach(function(p){o[p.type]=p.value});return o}
  function jour(t){t=t||Date.now();var p=paris(t),d=p.year+p.month+p.day,n=Math.round(Date.UTC(+p.year,p.month-1,+p.day)/864e5),b=(PP.site&&PP.site.blocked)||[],i=n%JEUX.length;
    for(var k=0;k<JEUX.length&&b.indexOf(JEUX[i][0])>=0;k++)i=(i+1)%JEUX.length; /* jeu en maintenance : le suivant */
    var g=JEUX[i];return {d:d,g:g[0],u:g[1],wk:PP.zg.week(new Date(t)),key:'j'+d+'_'+g[0],seed:n*7919+13,left:(23-p.hour)*60+(60-p.minute)}}
  function hier(){var p=paris(Date.now());return jour(Date.UTC(+p.year,p.month-1,+p.day,12)-864e5)}
  function nom(g){var L=(window.ARCADE_LIST||[]).filter(function(x){return x.id===g})[0];return L?L.n:g}
  function sous(g){var L=(window.ARCADE_LIST||[]).filter(function(x){return x.id===g})[0];return L?L.sub:''}
  function fmt(J,v){return Math.round(v).toLocaleString('fr-FR')+' '+J.u}
  function reste(m){var h=Math.floor(m/60);return h?h+' h '+('0'+m%60).slice(-2):m+' min'}
  function dateTxt(d){return new Date(Date.UTC(+d.slice(0,4),d.slice(4,6)-1,+d.slice(6,8))).toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'UTC'}).replace(/^1 (?=[a-zéû])/,'1er ')}

  /* ---------- mon score du jour ---------- */
  function lis(s,J){var o=null;try{o=JSON.parse(s)}catch(e){}return o&&o.k===J.key?o:null}
  function mien(J){var o=lis(PP.text('df'),J);
    /* joué sans compte, puis connecté : le score du jour suit le joueur */
    if(!o&&PP.profile()){try{o=lis(localStorage.getItem('pp-df'),J)}catch(e){}if(o){PP.text('df',JSON.stringify(o));try{localStorage.removeItem('pp-df')}catch(e){}}}
    return o||{k:J.key,v:0,n:0}}
  function garde(J,v){var o=mien(J),mieux=v>o.v;o.n++;if(mieux)o.v=v;if(jour().key===J.key)PP.text('df',JSON.stringify(o));if(mieux)envoi(J,v);return mieux}

  /* ---------- le classement en ligne ---------- */
  function cloud(){var C=PP.cloud;return C&&C.db&&C.user&&C.name?C:null}
  var cache={};
  function envoi(J,v){if(!(v>0))return;var C=cloud();
    if(!C){PP.lb.guest(J.wk+'.'+J.key,v,false);return}
    var ref=C.db.collection('profiles').doc(C.user.uid);
    /* fait sur un autre appareil : on ne remplace jamais un meilleur score */
    ref.get().then(function(d){var x=d.exists&&d.data()[J.wk];if(x&&x[J.key]>=v)return;var o={name:C.name},w={};w[J.key]=v;o[J.wk]=w;return ref.set(o,{merge:true})}).then(vide).catch(function(){})}
  function vide(){cache={};if(PP.cur()==='defi')page();accueil()}
  function charge(J,n){n=n||NB;var c=cache[J.key+n];if(c&&Date.now()-c.t<MIN)return c.p;var C=PP.cloud;if(!C||!C.db)return Promise.reject('off');
    var p=Promise.all([C.db.collection('profiles').orderBy(new firebase.firestore.FieldPath(J.wk,J.key),'desc').limit(n).get(),PP.lb.guests(J.wk+'.'+J.key,false,n)]).then(function(R){var l=[];
      R[0].forEach(function(d){var x=d.data(),v=x[J.wk]&&x[J.wk][J.key];if(v>0)l.push({uid:d.id,n:x.name||'?',av:x.av,v:v})});return PP.lb.mix(l,R[1],false,n)});
    cache[J.key+n]={t:Date.now(),p:p};p.catch(function(){delete cache[J.key+n]});return p}
  var suivi='';
  function relie(){var C=cloud(),k=C?C.user.uid:'';if(k===suivi)return;suivi=k;if(!k)return;var J=jour(),o=mien(J);if(o.v)envoi(J,o.v);else vide()}
  document.addEventListener('pp-invite',function(){var J=jour(),o=mien(J);if(o.v)PP.lb.guest(J.wk+'.'+J.key,o.v,false)});

  /* ---------- le lien d'un pote ---------- */
  var pote=null;
  (function(){var m=/[?&]defi=(\d{8})-(\d{1,9})-([^&#]*)/.exec(location.search);if(!m)return;var n='';try{n=decodeURIComponent(m[3].replace(/\+/g,' '))}catch(e){}
    n=PP.cloud&&PP.cloud.cleanName?PP.cloud.cleanName(n):n.replace(/[^\wÀ-ÿ .-]/g,'').trim().slice(0,14);if(+m[2]>0)pote={d:m[1],v:+m[2],n:n}})();
  function moiNom(){return cloud()?PP.cloud.name:PP.myName()||''}
  function partage(J,v){var url='https://pixelpause.fr/?defi='+J.d+'-'+Math.round(v)+'-'+encodeURIComponent(moiNom())+'#defi',T=PP.t||function(s){return s};
    var txt=T('Défi du jour sur Pixel Pause')+' ('+T(nom(J.g))+') : '+T(fmt(J,v))+'. '+T('Tu fais mieux ?');
    function copie(){var s=txt+' '+url;function ok(){PP.toast('Lien copié : colle-le à tes potes','ok')}
      function main(){var a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var r=false;try{r=document.execCommand('copy')}catch(e){}a.remove();if(r)ok();else PP.toast('Copie impossible dans ce navigateur','warn')}
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,main);else main()}
    if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({text:txt,url:url}).catch(function(e){if(!e||e.name!=='AbortError')copie()});else copie()}

  /* ---------- la partie ---------- */
  var D=null; /* défi en cours : {J, C, v, triche} */
  function joue(){var J=jour(),A=PP.aventure;
    if(PP.net&&PP.net.inRoom&&PP.net.inRoom()){PP.toast('Quitte ton salon pour faire le défi du jour','warn');return}
    PP.go(J.g);if(PP.cur()!==J.g)return;
    var C=A.ct[J.g];if(!C){PP.toast('Le jeu n\'est pas prêt, réessaie','warn');return}
    branche(C);lance(C,J)}
  function lance(C,J){D={J:J,C:C,v:0,go:1};var h=C.L.modes[0][0];C._seed=J.seed;C.cd=true;try{PP.aventure.play(C,{t:'m',m:h})}finally{C._seed=0;C.cd=false;if(D)D.go=0}
    barre(C);
    /* « Recommencer » du menu Pause relance le défi, pas une partie libre */
    PP.games[C.id].restart=function(){if(!D&&fini!==C.id)return false;lance(C,jour());return true}}
  var fini='';
  function sort(){if(!D)return;var C=D.C,v=document.getElementById('v-'+C.id);D=null;v.classList.remove('df-on')}
  function branche(C){if(C._df)return;C._df=1;var best=C.best,over=C.over,start=C.d.start;
    /* une partie lancée autrement (menu du jeu, partie libre) n'est plus le défi */
    C.d.start=function(c){if(D&&D.C===C&&!D.go)sort();return start.apply(this,arguments)};
    C.best=function(k,v){if(D&&D.C===C&&v!=null&&k!=='av')D.v=+v||0;return best.apply(C,arguments)};
    C.over=function(t,m,b,cb){if(!D||D.C!==C||D.go)return over.apply(C,arguments);
      var J=D.J,v=D.v;D.v=0;
      if(PP.pouv&&PP.pouv.triche(C.id))return over.call(C,t,(m||'')+'<br>Partie avec un pouvoir : elle ne compte pas pour le défi.'+liens(0),'Rejouer',function(){lance(C,jour())});
      var mieux=garde(J,v),o=mien(J),p=pote&&pote.d===J.d?pote:null;barre(C);
      var h='<span class="df-sc"><b>'+esc(fmt(J,v))+'</b></span>'+(mieux?'<b class="df-new">Ton meilleur score du jour !</b>':'Ton meilleur du jour : <b>'+esc(fmt(J,o.v))+'</b>');
      if(p)h+='<br>'+(o.v>p.v?'Tu passes devant <b translate="no">'+esc(p.n||'?')+'</b>.':'À battre : <b translate="no">'+esc(p.n||'?')+'</b>, '+esc(fmt(J,p.v)));
      h+='<span class="df-rg" aria-live="polite"></span>'+liens(o.v);
      over.call(C,'Défi du jour',h,'Rejouer',function(){lance(C,jour())});
      rang(C,J,o.v)}}
  function liens(v){return '<span class="df-lk">'+(v>0?'<button type="button" class="ink" data-df="envoyer">Envoyer mon score</button>':'')+'<button type="button" class="ghost" data-go="defi">Voir le classement</button></span>'}
  /* ma place, une fois le score enregistré */
  function rang(C,J,v){if(!(v>0))return;var e=document.querySelector('#v-'+C.id+' .df-rg');if(!e)return;
    if(!cloud()&&!PP.lb.isGuest()){e.innerHTML='<button type="button" class="mm-link" data-go="account">Connecte-toi pour entrer dans le classement</button>';return}
    charge(J).then(function(l){if(!document.contains(e))return;var me=PP.lb.myId(),n=1;l.forEach(function(r){if(r.uid!==me&&r.v>v)n++});if(n<=NB)e.textContent='Tu es '+n+(n>1?'e':'er')+' aujourd\'hui'}).catch(function(){})}
  function barre(C){var v=document.getElementById('v-'+C.id),b=v.querySelector('.df-bar'),J=D.J,o=mien(J);v.classList.add('df-on');
    if(!b){b=document.createElement('div');b.className='df-bar';var h=document.getElementById(C.id+'-hud')||C.cv.parentNode;h.parentNode.insertBefore(b,h)}
    b.innerHTML='<button type="button" class="ghost" data-go="defi">← Défi du jour</button><span>'+(o.v?'Ton meilleur du jour : <b>'+esc(fmt(J,o.v))+'</b>':'Même partie pour tout le monde')+'</span>'}
  document.addEventListener('pp-go',function(e){if(!D)return;fini=D.C.id;sort();
    /* le menu Pause ferme et rouvre le jeu dans la foulée : on attend de voir s'il y est encore */
    setTimeout(function(){fini=''},0)});

  /* ---------- le tableau (page du défi, et aperçu dans Admin) ---------- */
  function pic(r,n){try{if(r.av&&PP.perso&&PP.perso.img)return PP.perso.img(r.av,n,'cl-pic')}catch(e){}return '<span class="cl-pic cl-nopic" aria-hidden="true">'+esc(String(r.n||'?').charAt(0))+'</span>'}
  function inv(r){return r.inv?'<i class="lb-inv">invité</i>':''}
  function tableau(J,l,me){
    if(!l.length)return '<div class="cl-vide"><b>La place est libre</b><p>Personne n\'a encore joué aujourd\'hui. Fais un score et tu es premier.</p></div>';
    return '<ol class="cl-pod">'+[1,0,2].map(function(i){var x=l[i];return x?'<li class="p'+(i+1)+(x.uid===me?' me':'')+'" value="'+(i+1)+'">'+pic(x,i?72:96)+'<span class="cl-n" translate="no">'+esc(x.n)+'</span>'+inv(x)+'<b>'+esc(fmt(J,x.v))+'</b><span class="cl-m">'+(i+1)+'</span></li>':'<li class="p'+(i+1)+' libre"><span class="cl-m">'+(i+1)+'</span></li>'}).join('')+'</ol>'+
      (l.length>3?'<ol class="cl-top" start="4">'+l.slice(3,NB).map(function(x,i){return '<li class="'+(x.uid===me?'me':'')+'"><span class="cl-r">'+(i+4)+'</span>'+pic(x,36)+'<span class="cl-n" translate="no">'+esc(x.n)+'</span>'+inv(x)+'<b>'+esc(fmt(J,x.v))+'</b></li>'}).join('')+'</ol>':'')}
  function tete(J,o){return '<div class="df-hero"><img src="'+esc(PP_MINIATURE(J.g))+'" alt=""><div><h3>'+esc(nom(J.g))+'</h3><p>'+esc(sous(J.g))+'</p><p class="df-regle">La même partie pour tout le monde. Essais illimités, ton meilleur score compte.</p>'+
      '<div class="df-act"><button type="button" class="primary" data-df="jouer">'+(o.n?'Rejouer':'Jouer')+'</button>'+(o.v?'<button type="button" class="ghost" data-df="envoyer">Envoyer mon score</button>':'')+'</div>'+
      (o.v?'<p class="df-moi">Ton meilleur du jour : <b>'+esc(fmt(J,o.v))+'</b></p>':'')+'</div></div>'}

  /* ---------- la page ---------- */
  var view=document.createElement('section');view.className='view';view.id='v-defi';
  view.innerHTML='<div class="df-top"><h2>Défi du jour</h2><p id="df-left"></p></div><div id="df-pote"></div><div id="df-box"></div><article class="cl-board df-board"><header><div><h3>Classement du jour</h3><p id="df-hier"></p></div></header><div class="cl-res" id="df-res" aria-live="polite"></div></article><p class="cl-note" id="df-note"></p><p class="back"><button type="button" class="ghost" data-go="menu">← Retour aux jeux</button></p>';
  (document.querySelector('main')||document.body).appendChild(view);
  var $=PP.$,vu='';
  function reboot(J){$('df-left').textContent='Nouveau défi dans '+reste(J.left)}
  function page(){var J=jour(),o=mien(J),clef=J.key;reboot(J);
    $('df-pote').innerHTML=!pote?'':'<p class="df-lien">'+(pote.d===J.d?(o.v>pote.v?'Tu es devant <b translate="no">'+esc(pote.n||'?')+'</b>, qui a fait <b>'+esc(fmt(J,pote.v))+'</b>.':'<b translate="no">'+esc(pote.n||'?')+'</b> te défie : <b>'+esc(fmt(J,pote.v))+'</b> à battre.'):'Ce lien date du '+esc(dateTxt(pote.d))+'. Voici le défi d\'aujourd\'hui.')+'</p>';
    var h=tete(J,o);if($('df-box')._h!==h){$('df-box')._h=h;$('df-box').innerHTML=h}
    $('df-note').innerHTML=cloud()?'':PP.lb.isGuest()?'Tu joues sans compte : tu es dans le classement sous le nom « <span translate="no">'+esc(PP.lb.guestName())+'</span> ».':'<a href="#account" data-go="account">Connecte-toi</a> pour entrer dans le classement. Ton score d\'aujourd\'hui sera gardé.';
    if(vu!==clef){vu=clef;$('df-hier').textContent='';$('df-res').innerHTML='<div class="cl-att" aria-hidden="true"><i></i><i></i><i></i></div>'}
    charge(J).then(function(l){if(vu===clef)$('df-res').innerHTML=tableau(J,l,PP.lb.myId())}).catch(function(e){if(vu===clef)$('df-res').innerHTML='<div class="cl-vide"><b>'+(e==='off'&&PP.cloud&&PP.cloud.state==='loading'?'Chargement…':'Classement indisponible')+'</b><p>'+(e==='off'&&PP.cloud&&PP.cloud.state==='loading'?'':'Réessaie dans un instant.')+'</p></div>'});
    var H=hier();charge(H,1).then(function(l){if(vu===clef)$('df-hier').innerHTML=l[0]?'Gagnant d\'hier : <b translate="no">'+esc(l[0].n)+'</b>, '+esc(fmt(H,l[0].v)):''}).catch(function(){})}
  var tic=null;
  PP.games.defi={open:function(){page();clearInterval(tic);tic=setInterval(function(){var J=jour();if(J.key!==vu)page();else reboot(J)},20000)},close:function(){clearInterval(tic);pote=pote&&pote.d===jour().d?pote:null}};
  document.addEventListener('click',function(e){var b=e.target.closest('[data-df]');if(!b)return;e.preventDefault();
    if(b.dataset.df==='jouer')joue();else if(b.dataset.df==='envoyer'){var J=jour(),o=mien(J);if(o.v)partage(J,o.v)}});

  /* ---------- la carte de l'accueil ---------- */
  function accueil(){var m=document.querySelector('#v-menu .mast');if(!m)return;var b=$('df-home'),J=jour(),o=mien(J);
    if(!b){b=document.createElement('button');b.type='button';b.id='df-home';b.dataset.go='defi';m.parentNode.insertBefore(b,m.nextSibling)}
    var h='<img src="'+esc(PP_MINIATURE(J.g))+'" alt=""><span class="df-t"><b>Défi du jour</b><span>'+esc(nom(J.g))+'</span></span><span class="df-i"><span>'+(o.v?'Ton meilleur du jour : <b>'+esc(fmt(J,o.v))+'</b>':'Même partie pour tout le monde')+'</span><span>Nouveau défi dans '+reste(J.left)+'</span></span><span class="df-go">'+(o.v?'Voir le classement':'Relever le défi')+'</span>';
    if(b._h!==h){b._h=h;b.innerHTML=h}}
  accueil();setInterval(function(){if(PP.cur()==='menu'&&!document.hidden)accueil()},30000);
  document.addEventListener('pp-go',function(e){if(e.detail==='menu')accueil()});
  if(PP.site&&PP.site.on)PP.site.on(function(){var k=jour().key;if(k!==site){site=k;accueil();if(PP.cur()==='defi')page()}});var site=jour().key;

  PP.defi={jour:jour,jeux:JEUX,charge:charge,tableau:tableau,nom:nom,fmt:fmt,jouer:joue};

  /* en dernier : si le joueur est déjà connecté, ces appels répondent tout de suite */
  if(PP.cloud&&PP.cloud.on)PP.cloud.on(relie);
  document.addEventListener('pp-records',vide);
  if(PP.cloud&&PP.cloud.whenReady)PP.cloud.whenReady(function(){vide()});
})();

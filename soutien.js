/* Pixel Pause — page « Soutenir » (v3, 25/12/2026) : soutenir le site et recevoir des zgegcoins, proposer un jeu, une idée, signaler un bug.
   Soutien : le joueur choisit un montant et paie sur PayPal (lien PayPal.me réglé dans l'admin), avec une référence PP-XXXXX
   à coller dans la note. Le site n'a pas de serveur, donc il ne voit pas le paiement : la demande arrive dans Admin › Messages
   (rangée sur players/{uid}.msgs, type « achat ») et un admin la valide quand l'argent est là. La validation écrit dans config/site :
   cado.{uid} (zgegcoins à recevoir, voir stats.js), paye.{uid} (la part achetée, qui ne se mise pas) et ach.{référence} (l'état, lu par le joueur).
   Un message est rangé dans Firestore contact/{id} (lu seulement par les admins, règles Firestore), gardé aussi
   dans l'historique du joueur (PP.track), et envoyé sur Discord si un webhook est réglé dans l'admin.
   Réglages (lien de don, webhook Discord) : config/site.don et config/site.hook, modifiables dans Admin › Messages.
   Les admins voient un compteur de messages non lus sur l'onglet Admin, et une notification quand il en arrive un. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc,C=PP.cloud;
  var TYPES=[['jeu','Proposer un jeu'],['idee','Une idée pour le site'],['bug','Signaler un bug'],['autre','Autre chose']];
  var TN={};TYPES.forEach(function(t){TN[t[0]]=t[1]});
  var DON='https://paypal.me/anismk077';/* lien d'Anis, tant que rien n'est réglé dans l'admin ; vider la case dans l'admin ferme les paiements */
  TN.achat='Soutien à vérifier';
  var site={don:'',hook:'',zge:300};/* zge : zgegcoins pour 1 € */
  function okUrl(u){return /^https:\/\/[^\s"'<>]+$/.test(u||'')}
  function db(){return C&&C.db}

  /* ---------- la page ---------- */
  var view=document.createElement('section');view.className='view';view.id='v-soutien';
  view.innerHTML='<h2>Soutenir</h2><div id="sout-box"></div><p class="back"><button type="button" class="ghost" data-go="menu">← Retour aux jeux</button></p>';
  (document.querySelector('main')||document.body).appendChild(view);
  var box=$('sout-box');

  function loadSite(){var d=db();if(!d)return Promise.resolve();
    return d.collection('config').doc('site').get().then(function(s){var x=s.exists?s.data():{};site.don=x.don==null?DON:okUrl(x.don)?x.don:'';site.zge=+x.zge>0?Math.round(+x.zge):300;site.ach=x.ach||{};site.hook=/^https:\/\/(discord(app)?\.com)\/api\/webhooks\//.test(x.hook||'')?x.hook:''}).catch(function(){})}

  /* ---------- soutenir : montant, PayPal, zgegcoins ---------- */
  var COIN='<svg class="zg-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8.5 8h7l-7 8h7"/></svg>';
  var EUROS=[2,5,10,20],MAXE=100,eur=5,accord=false;
  function nb(n){return (+n||0).toLocaleString('fr-FR')}
  function compte(){return !!(C&&C.user&&C.name)}
  function mieux(u){u=String(u||'').trim();return /^(www\.)?paypal\.(me|com)\//i.test(u)?'https://'+u:u}
  /* lien PayPal.me : on y ajoute le montant ; un autre lien (Ko-fi…) s'ouvre tel quel */
  function ppme(u){var m=/^https:\/\/(?:www\.)?paypal\.(?:me|com\/paypalme)\/([\w.-]+)\/?(?:\?.*)?$/i.exec(u||'');return m&&m[1]}
  function payUrl(e){var n=ppme(site.don);return n?'https://www.paypal.com/paypalme/'+n+'/'+e+'EUR':site.don}
  function newRef(){var A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r='PP-',b=new Uint8Array(5);crypto.getRandomValues(b);for(var i=0;i<5;i++)r+=A[b[i]%A.length];return r}
  function REF(r){return /^PP-[A-Z0-9]{5}$/.test(r||'')}
  function achats(){try{var l=JSON.parse(PP.text('achats'));return Array.isArray(l)?l:[]}catch(e){return []}}
  function garde(l){PP.text('achats',JSON.stringify(l.slice(0,10)))}
  function etat(o){var a=((PP.site&&PP.site.ach)||site.ach||{})[o.r];return !a?'wait':a.no?'no':'ok'}
  function fiche(o){return {t:o.t,type:'achat',msg:'Soutien de '+o.e+' € · référence '+o.r,name:C.name,mail:C.user.email||'',ref:o.r,eur:o.e}}
  /* la demande est écrite sur la fiche du joueur ; tant qu'elle n'est pas partie (o.s absent) on la renvoie, sans doublon (arrayUnion) */
  function envoie(o){if(!db()||!compte())return Promise.reject();var m=fiche(o);
    return db().collection('players').doc(C.user.uid).set({msgT:o.t,msgs:C.FV.arrayUnion(m)},{merge:true}).then(function(){var l=achats();l.forEach(function(x){if(x.r===o.r)x.s=m});garde(l);if(site.hook)discord({t:o.t,type:'achat',msg:m.msg,name:m.name,uid:1,mail:''}).catch(function(){});don()})}
  function renvoie(){achats().forEach(function(o){if(!o.s&&etat(o)==='wait')envoie(o).catch(function(){})})}
  function don(){var el=$('sout-don-box');if(!el)return;
    var co=compte(),l=co?achats():[],att=l.filter(function(o){return etat(o)==='wait'})[0];
    var x='<p class="sout-k">Soutenir le jeu</p><h3>Aide Pixel Pause à grandir<span>.</span></h3><p>Le site est gratuit et sans pub, et il le restera. Ton soutien paie le nom de domaine et du temps pour faire de nouveaux jeux.'+(co?' En merci, tu reçois des zgegcoins.':'')+'</p>';
    if(!site.don)x+='<p class="sout-soon">Le paiement ouvre bientôt.</p>'+(isAdm()?'<form class="sout-reg" id="sout-reg"><label>Ton lien PayPal.me (seuls les admins voient cette case)<input placeholder="paypal.me/tonnom" autocomplete="off"></label><button type="submit">Ouvrir les paiements</button></form>':'');
    else if(att){
      x+='<div class="sout-att"><p class="sout-ref"><span>Ta référence</span><b>'+esc(att.r)+'</b><button type="button" id="sout-cp">Copier</button></p>'+
        '<ol><li>Paie <b>'+att.e+' €</b> sur PayPal, si ce n\'est pas déjà fait.</li><li>Colle ta référence dans la note du paiement, pour qu\'Anis sache que c\'est toi.</li><li>Anis vérifie le paiement à la main, puis tes <b>'+nb(att.z)+' zgegcoins</b> arrivent tout seuls sur ton compte.</li></ol>'+
        (att.s?'':'<p class="sout-warn">Ta demande n\'est pas encore partie. Laisse cette page ouverte ou reviens dessus quand tu as du réseau.</p>')+
        '<div class="sout-acts"><a class="sout-btn" href="'+esc(payUrl(att.e))+'" target="_blank" rel="noopener">Ouvrir PayPal</a><button type="button" class="sout-lien" id="sout-no">Je n\'ai pas payé, annuler</button></div></div>'}
    else{
      x+='<div class="sout-eur" role="group" aria-label="Montant">'+EUROS.map(function(e){return '<button type="button" data-e="'+e+'" aria-pressed="'+(e===eur)+'" class="'+(e===eur?'on':'')+'"><b>'+e+' €</b><span>'+nb(e*site.zge)+' '+COIN+'</span></button>'}).join('')+'</div>'+
        '<label class="sout-libre">Ou un autre montant <input type="number" id="sout-e" min="1" max="'+MAXE+'" step="1" inputmode="numeric" value="'+eur+'"> €</label>'+
        '<p class="sout-tot" id="sout-tot" aria-live="polite"></p>'+
        '<label class="sout-ok18"><input type="checkbox" id="sout-18"'+(accord?' checked':'')+'><span>J\'ai 18 ans, ou un de mes parents est d\'accord pour ce paiement.</span></label>'+
        '<p class="sout-warn" id="sout-de" role="alert"></p><a class="sout-btn" id="sout-pay" target="_blank" rel="noopener"></a>'+
        (co?'':'<p class="sout-pt">Tu n\'es pas connecté : ton don aide le site, mais ne donne pas de zgegcoins. <a href="#account" data-go="account">Connecte-toi</a> pour en recevoir.</p>')}
    var vieux=l.filter(function(o){return o!==att&&etat(o)!=='wait'}).slice(0,3);
    if(vieux.length)x+='<ul class="sout-hist">'+vieux.map(function(o){var a=((PP.site&&PP.site.ach)||site.ach||{})[o.r]||{};return '<li><b>'+esc(o.r)+'</b><span>'+(a.no?'Paiement non trouvé. Si tu as payé, écris à Anis avec ta référence.':'Merci ! '+nb(a.z)+' zgegcoins reçus.')+'</span></li>'}).join('')+'</ul>';
    if(site.don&&co)x+='<p class="sout-pt">Les zgegcoins servent aux boutiques du site. Ceux que tu achètes ne se misent pas au casino ni en duel, et ne s\'échangent pas contre de l\'argent. Tu changes d\'avis ? Écris à Anis dans les 14 jours : ce que tu n\'as pas dépensé est remboursé.</p>';
    el.innerHTML=x;cable(att)}
  function isAdm(){var b=$('nav-adm');return !!(b&&!b.hidden)}
  function cable(att){var r=$('sout-reg'),b;
    if(r)r.onsubmit=function(ev){ev.preventDefault();var u=mieux(r.querySelector('input').value);if(!okUrl(u))return PP.toast('Colle ton lien PayPal.me, par exemple paypal.me/tonnom','warn');
      db().collection('config').doc('site').set({don:u},{merge:true}).then(function(){site.don=u;PP.toast('Les paiements sont ouverts','ok');don()}).catch(function(e){PP.toast(C.msg(e),'warn')})};
    if(b=$('sout-cp'))b.onclick=function(){var c=navigator.clipboard;(c?c.writeText(att.r):Promise.reject()).then(function(){PP.toast('Référence copiée','ok')},function(){PP.toast('Copie-la à la main : '+att.r,'warn')})};
    if(b=$('sout-no'))b.onclick=function(){if(!confirm('Annuler cette demande ? Ne le fais que si tu n\'as rien payé.'))return;var m=att.s;garde(achats().filter(function(o){return o.r!==att.r}));if(m)db().collection('players').doc(C.user.uid).set({msgs:C.FV.arrayRemove(m)},{merge:true}).catch(function(){});don()};
    var p=$('sout-pay');if(!p)return;var i=$('sout-e');
    function bon(){return Number.isInteger(eur)&&eur>=1&&eur<=MAXE}
    function maj(){var co=compte();$('sout-tot').innerHTML=!bon()?'Choisis un montant entier, de 1 à '+MAXE+' €.':co?'Tu paies <b>'+eur+' €</b> et tu reçois <b>'+nb(eur*site.zge)+' zgegcoins</b>.':'Tu donnes <b>'+eur+' €</b>.';
      p.textContent=(co?'Payer ':'Donner ')+(bon()?eur+' € ':'')+(ppme(site.don)?'avec PayPal':'');if(bon())p.href=payUrl(eur);else p.removeAttribute('href');
      $('sout-don-box').querySelectorAll('[data-e]').forEach(function(k){var on=+k.dataset.e===eur;k.classList.toggle('on',on);k.setAttribute('aria-pressed',on)})}
    $('sout-don-box').querySelectorAll('[data-e]').forEach(function(k){k.onclick=function(){eur=+k.dataset.e;i.value=eur;maj()}});
    i.oninput=function(){eur=+i.value;maj()};
    $('sout-18').onchange=function(){accord=this.checked;if(accord)$('sout-de').textContent=''};
    p.onclick=function(ev){
      if(!bon()||!accord){ev.preventDefault();$('sout-de').textContent=bon()?'Coche la case au-dessus pour continuer.':'Choisis un montant entier, de 1 à '+MAXE+' €.';return}
      if(!compte())return;
      var o={r:newRef(),e:eur,z:eur*site.zge,t:Date.now()};garde([o].concat(achats()));
      envoie(o).catch(function(){});setTimeout(don,0)};/* après le clic : le lien PayPal s'ouvre, la page montre la référence */
    maj()}

  function render(){
    var online=!!(C&&C.user&&C.name),me=online?C.name:(PP.myName&&PP.myName())||'';
    var x='<div class="sout">';
    x+='<div class="sout-don" id="sout-don-box"></div>';
    x+='<form class="sout-form" id="sout-f"><p class="sout-k">Nous écrire</p><h3>Propose un jeu, une idée<span>.</span></h3><p class="muted">Ton message arrive directement chez Anis. Les meilleures idées finissent sur le site.</p>'+
      '<div class="sout-types">'+TYPES.map(function(t,i){return '<label><input type="radio" name="ty" value="'+t[0]+'"'+(i?'':' checked')+'><span>'+t[1]+'</span></label>'}).join('')+'</div>'+
      '<label class="lbl">Ton message<textarea name="m" rows="6" maxlength="1500" placeholder="Par exemple : un jeu de cache-cache en 3D à 4 joueurs, où…" required></textarea></label><span class="sout-cnt" id="sout-cnt">0 / 1500</span>'+
      (online?'<p class="muted sout-who">Envoyé en tant que <b>'+esc(me)+'</b>. On pourra te répondre par message privé.</p>'
        :'<label class="lbl">Ton pseudo (facultatif)<input name="n" maxlength="20" value="'+esc(me)+'"></label><label class="lbl">Ton mail, si tu veux une réponse (facultatif)<input name="e" type="email" maxlength="80" autocomplete="email"></label>')+
      '<p class="err" id="sout-err"></p><button type="submit" class="primary big">Envoyer</button></form>';
    x+='</div>';
    box.innerHTML=x;don();
    var f=$('sout-f'),cnt=$('sout-cnt');
    f.m.oninput=function(){cnt.textContent=f.m.value.length+' / 1500'};
    f.onsubmit=function(ev){ev.preventDefault();send(f)};
  }

  function send(f){
    var e=$('sout-err'),btn=f.querySelector('[type=submit]');e.textContent='';
    var msg=f.m.value.trim(),ty=(f.querySelector('input[name=ty]:checked')||{}).value||'autre';
    if(msg.length<5)return e.textContent='Écris un peu plus (au moins quelques mots).';
    var last=+(localStorage.getItem('pp-sout-t')||0);if(Date.now()-last<60000)return e.textContent='Attends une minute avant d\'envoyer un autre message.';
    var online=!!(C&&C.user&&C.name);
    var name=online?C.name:String((f.n&&f.n.value)||'').trim().slice(0,20);
    var mail=online?(C.user.email||''):String((f.e&&f.e.value)||'').trim().slice(0,80);
    if(!online&&mail&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail))return e.textContent='Ce mail n\'a pas l\'air valide (ou laisse la case vide).';
    var pid=PP.track&&PP.track.pid?PP.track.pid():'';
    var doc={t:Date.now(),type:ty,msg:msg,name:name,uid:online?C.user.uid:null,pid:pid,mail:mail,ua:navigator.userAgent.slice(0,120),read:false};
    btn.disabled=true;btn.textContent='Envoi…';
    var saved=false,hooked=false;
    var p1=db()?db().collection('contact').add(doc).then(function(){saved=true}).catch(function(err){console.warn('contact',err)}):Promise.resolve();
    /* v2 : copie aussi rangée sur la fiche du joueur (players/{pid}, toujours autorisée) : l'admin la voit même si la règle « contact » manque */
    var p3=(db()&&pid&&C.FV)?db().collection('players').doc(pid).set({msgT:doc.t,msgs:C.FV.arrayUnion({t:doc.t,type:ty,msg:msg,name:name,mail:mail})},{merge:true}).then(function(){saved=true}).catch(function(){}):Promise.resolve();
    try{PP.track&&PP.track.log&&PP.track.log('contact',{type:ty,msg:msg.slice(0,1500),mail:mail})}catch(x){}
    var p2=site.hook?discord(doc).then(function(){hooked=true}).catch(function(){}):Promise.resolve();
    Promise.all([p1,p2,p3]).then(function(){
      if(!saved&&!hooked&&!(PP.track&&PP.track.log)){btn.disabled=false;btn.textContent='Envoyer';e.textContent='Envoi impossible pour l\'instant. Réessaie dans un moment.';return}
      try{localStorage.setItem('pp-sout-t',String(Date.now()))}catch(x){}
      PP.sfx&&PP.sfx.play&&PP.sfx.play('win');
      box.querySelector('.sout-form').outerHTML='<div class="sout-form sout-ok"><p class="sout-k">Message envoyé</p><h3>Merci'+(name?' '+esc(name):'')+' !<span>.</span></h3><p>Anis a bien reçu ton message. Si ton idée est retenue, tu la verras bientôt sur le site.</p><button type="button" class="ghost" id="sout-again">Envoyer un autre message</button></div>';
      $('sout-again').onclick=render;
    });
  }

  /* message posté sur un salon Discord via webhook (formulaire multipart : pas de requête préalable CORS) */
  function discord(d){
    var who=(d.name||'Invité')+(d.uid?' (compte)':' (invité)')+(d.mail?' · '+d.mail:'');
    var body={username:'Pixel Pause',allowed_mentions:{parse:[]},embeds:[{title:TN[d.type]||'Message',description:d.msg.slice(0,1500),color:0xd6342b,footer:{text:who.slice(0,200)},timestamp:new Date(d.t).toISOString()}]};
    var fd=new FormData();fd.append('payload_json',JSON.stringify(body));
    return fetch(site.hook,{method:'POST',mode:'no-cors',body:fd});
  }

  PP.games.soutien={open:function(){render();loadSite().then(function(){if(PP.cur()==='soutien'){vu='';suivi();renvoie()}})}};
  /* le compte se charge, ou Anis valide un paiement pendant que la page est ouverte (sans toucher au message en cours d'écriture) */
  var vu='';function suivi(){if(PP.cur()!=='soutien')return;var k=[compte(),isAdm(),site.don,achats().map(function(o){return o.r+etat(o)}).join()].join('|');if(k===vu)return;vu=k;var m=box.querySelector('textarea');if(m&&!m.value&&m!==document.activeElement)render();else don()}
  if(C&&C.on)C.on(function(){if(C.ready&&PP.cur()==='soutien'&&!site.don)loadSite().then(suivi);suivi()});if(PP.site&&PP.site.on)PP.site.on(suivi);

  /* ---------- côté admin : onglet Messages (appelé par admin.js) + compteur de non lus ---------- */
  var unread=0,first=true,un=null,watching='';
  function badge(){var b=$('nav-adm');if(!b)return;var i=b.querySelector('.adm-n');if(!i){i=document.createElement('i');i.className='adm-n';b.appendChild(i)}var u=unread+pUnread;i.textContent=u>9?'9+':String(u);i.hidden=!u}
  function watch(){var k=C&&C.user&&C.verified?C.user.uid:'';if(k===watching)return;watching=k;if(un){un();un=null}unread=0;first=true;badge();if(!k||!db())return;
    un=db().collection('contact').where('read','==',false).onSnapshot(function(s){var n=s.size;
      if(!first&&n>unread){var last=null;s.docChanges().forEach(function(c){if(c.type==='added')last=c.doc.data()});
        if(last&&PP.toast)PP.toast('Nouveau message de '+(last.name||'un invité')+' : '+(TN[last.type]||''),'ok')}
      if(first&&n>0&&$('nav-adm')&&PP.toast)setTimeout(function(){PP.toast(n+' message'+(n>1?'s':'')+' non lu'+(n>1?'s':'')+' dans Admin › Messages','ok')},2500);
      first=false;unread=n;badge()},function(){if(un){un();un=null}})}
  if(C&&C.on){C.on(watch);document.addEventListener('pp-navready',badge);setInterval(badge,4000)}

  /* ---------- v2 : messages rangés sur les fiches des joueurs ---------- */
  var PM={},pUnread=0,pFirst=true;
  function rdMap(){try{return JSON.parse(localStorage.getItem('pp-adm-rd'))||{}}catch(e){return {}}}
  function setRead(id,v){var m=rdMap();if(v)m[id]=1;else delete m[id];try{localStorage.setItem('pp-adm-rd',JSON.stringify(m))}catch(e){}}
  function pMsgs(){var d=db();if(!d)return Promise.resolve([]);
    return d.collection('players').where('msgT','>',0).get().then(function(s){var l=[],rd=rdMap();PM={};
      s.forEach(function(doc){var x=doc.data();(x.msgs||[]).forEach(function(m){var id='p:'+doc.id+':'+m.t;var o={id:id,t:m.t,type:m.type,msg:m.msg,name:m.name||x.name||'',mail:m.mail||'',uid:x.k==='a'?doc.id:null,pid:doc.id,read:!!rd[id]};if(m.type==='achat'&&REF(m.ref)){var A=((PP.site&&PP.site.ach)||{})[m.ref];o.ref=m.ref;o.eur=Math.max(1,Math.min(MAXE,Math.round(+m.eur)||1));o.fait=A||null;o.read=!!A}PM[id]={pid:doc.id,raw:m};l.push(o)})});return l}).catch(function(){return []})}
  /* compteur et notification pour ces messages : vérifiés toutes les 45 s tant qu'un admin a le site ouvert */
  function scanP(){if(!C||!C.user||!C.verified||!db()||!$('nav-adm'))return;pMsgs().then(function(l){var n=l.filter(function(m){return !m.read}).length;
    if(!pFirst&&n>pUnread){var last=l.filter(function(m){return !m.read}).sort(function(a,b){return b.t-a.t})[0];if(last&&PP.toast)PP.toast('Nouveau message de '+(last.name||'un invité')+' : '+(TN[last.type]||''),'ok')}
    if(pFirst&&n>0&&PP.toast)PP.toast(n+' idée'+(n>1?'s':'')+' ou message'+(n>1?'s':'')+' à lire dans Admin › Messages','ok');
    pFirst=false;pUnread=n;badge()})}
  if(C&&C.on)setTimeout(function(){scanP();setInterval(function(){if(document.visibilityState==='visible')scanP()},45000)},6000);
  function when(t){return new Date(t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
  /* ---------- soutiens à vérifier : l'admin regarde son PayPal, puis valide ---------- */
  function soutiens(S,opts){var w=S.filter(function(m){return !m.fait}),ok=S.filter(function(m){return m.fait&&!m.fait.no}),no=S.filter(function(m){return m.fait&&m.fait.no}),som=ok.reduce(function(a,m){return a+(+m.fait.eur||0)},0);
    if(!S.length&&!site.don)return '';
    function ligne(m){return '<li class="'+(m.fait?'':'sout-new')+'"><div class="sout-am"><b>'+esc(m.name||'?')+' · '+(m.fait&&!m.fait.no?+m.fait.eur:m.eur)+' € · '+m.ref+'</b><span>'+when(m.t)+(m.mail?' · '+esc(m.mail):'')+(m.fait?m.fait.no?' · marqué non reçu':' · '+nb(m.fait.z)+' zgegcoins envoyés':'')+'</span></div>'+
      (opts.pay&&(!m.fait||m.fait.no)?'<form class="sout-aa" data-ok="'+m.ref+'"><label class="sout-recu">Reçu <input type="number" min="0.01" max="1000" step="0.01" value="'+m.eur+'" aria-label="Montant reçu en euros"> €</label><button type="submit" class="mini primary">Reçu, envoyer les zgegcoins</button>'+(m.fait?'':'<button type="button" class="mini ghost" data-nr="'+m.ref+'">Pas reçu</button>')+'</form>':'')+'</li>'}
    return '<div class="panel ad-wide"><div class="acc-h"><b>Soutiens</b><span class="muted">'+w.length+' à vérifier · '+nb(som)+' € validés</span></div><p class="muted">Ouvre ton PayPal et cherche la référence. Ne valide que si l\'argent est vraiment arrivé : le site ne peut pas le voir à ta place.</p>'+
      '<ul class="ad-list sout-adl">'+(w.map(ligne).join('')||'<li class="muted">Rien à vérifier.</li>')+'</ul>'+(ok.length||no.length?'<details class="sout-vieux"><summary>Déjà traités ('+(ok.length+no.length)+')</summary><ul class="ad-list sout-adl">'+no.concat(ok).map(ligne).join('')+'</ul></details>':'')+'</div>'}
  /* transaction : deux admins (ou deux clics) ne peuvent pas envoyer deux fois les zgegcoins du même paiement */
  function traite(m,e){var d=db(),R=d.collection('config').doc('site'),z=Math.round(e*site.zge);
    return d.runTransaction(function(tx){return tx.get(R).then(function(s){var a=((s.exists&&s.data().ach)||{})[m.ref],o={ach:{}};if(a&&!a.no)throw {message:'Ce paiement est déjà validé'};
      if(!e)o.ach[m.ref]={no:1,t:Date.now()};
      else{o.ach[m.ref]={no:0,z:z,eur:e,t:Date.now()};o.cado={};o.cado[m.pid]=C.FV.increment(z);o.paye={};o.paye[m.pid]=C.FV.increment(z)}
      tx.set(R,o,{merge:true})})}).then(function(){return z})}
  function cableS(body,S,opts){function par(r){return S.filter(function(m){return m.ref===r})[0]}
    body.querySelectorAll('[data-ok]').forEach(function(f){f.onsubmit=function(ev){ev.preventDefault();var m=par(f.dataset.ok),e=Math.round(+f.querySelector('input').value*100)/100,b=f.querySelector('[type=submit]');if(!(e>0))return;b.disabled=true;
      traite(m,e).then(function(z){PP.toast(nb(z)+' zgegcoins envoyés à '+m.name,'ok');adminTab(body,opts);scanP()}).catch(function(x){b.disabled=false;PP.toast(C.msg(x),'warn')})}});
    body.querySelectorAll('[data-nr]').forEach(function(b){b.onclick=function(){b.disabled=true;traite(par(b.dataset.nr),0).then(function(){adminTab(body,opts);scanP()}).catch(function(x){b.disabled=false;PP.toast(C.msg(x),'warn')})}})}
  function adminTab(body,opts){opts=opts||{};var d=db();
    Promise.all([d.collection('contact').orderBy('t','desc').limit(200).get().then(function(s){var l=[];s.forEach(function(x){var o=x.data();o.id=x.id;l.push(o)});return l},function(e){return {err:e}}),loadSite(),pMsgs()]).then(function(r){
      var l=r[0],h='<div class="ad-grid">',S=r[2].filter(function(m){return m.ref}).sort(function(a,b){return b.t-a.t});r[2]=r[2].filter(function(m){return !m.ref});S.forEach(function(m){m.fait=site.ach[m.ref]||null});h+=soutiens(S,opts);
      /* v2 : on ajoute les messages rangés sur les fiches des joueurs (sans doublon avec « contact ») */
      if(r[2].length){if(l.err)l=[];var seen={};l.forEach(function(m){seen[m.t+'|'+(m.msg||'').slice(0,40)]=1});r[2].forEach(function(m){if(!seen[m.t+'|'+(m.msg||'').slice(0,40)])l.push(m)});l.sort(function(a,b){return b.t-a.t})}
      h+='<div class="panel ad-wide"><div class="acc-h"><b>Messages reçus</b><span class="muted">'+(l.err?'':l.length+' · '+l.filter(function(m){return !m.read}).length+' non lu(s)')+'</span></div>';
      if(l.err)h+='<p class="err">Lecture refusée par Firestore. Ajoute la règle « contact » dans la console Firebase (voir le message de Claude), puis recharge.</p>';
      else h+='<ul class="ad-list sout-adl">'+(l.map(function(m){return '<li class="'+(m.read?'':'sout-new')+'"><div class="sout-am"><b>'+esc(TN[m.type]||m.type||'Message')+'</b><span>'+esc(m.name||'Invité')+(m.uid?' (compte)':' (invité)')+(m.mail?' · <a href="mailto:'+esc(m.mail)+'">'+esc(m.mail)+'</a>':'')+' · '+when(m.t)+'</span><p>'+esc(m.msg||'')+'</p></div><div class="sout-aa">'+
          (opts.fiche&&m.pid?'<button type="button" class="mini ghost ad-click" data-pid="'+esc(m.pid)+'">Fiche</button>':'')+
          '<button type="button" class="mini ghost" data-rd="'+m.id+'" data-v="'+(m.read?0:1)+'">'+(m.read?'Non lu':'Lu')+'</button><button type="button" class="mini red" data-dl="'+m.id+'">Suppr.</button></div></li>'}).join('')||'<li class="muted">Aucun message pour l\'instant.</li>')+'</ul>';
      h+='</div><div class="panel ad-wide"><div class="acc-h"><b>Réglages</b></div>'+
        '<label class="lbl">Lien de paiement (PayPal.me conseillé : le montant est rempli tout seul)<input id="sout-don" placeholder="paypal.me/tonnom" value="'+esc(site.don)+'"></label>'+
        '<label class="lbl" style="margin-top:12px">Zgegcoins donnés pour 1 €<input id="sout-zge" type="number" min="1" max="100000" step="1" value="'+site.zge+'"></label>'+
        '<label class="lbl" style="margin-top:12px">Webhook Discord (facultatif) : chaque message est aussi posté dans ton salon Discord<input id="sout-hook" placeholder="https://discord.com/api/webhooks/…" value="'+esc(site.hook)+'"></label>'+
        '<p class="muted">Discord › Paramètres du salon › Intégrations › Webhooks › Nouveau webhook › Copier l\'URL. Attention : cette adresse est lisible par le site, utilise un salon réservé à ça.</p>'+
        '<div class="row"><button type="button" class="primary" id="sout-save">Enregistrer</button></div></div></div>';
      body.innerHTML=h;
      if(opts.wire)opts.wire(body);
      cableS(body,S,opts);
      body.querySelectorAll('[data-rd]').forEach(function(b){if(b.dataset.rd.indexOf('p:')===0)b.onclick=function(){setRead(b.dataset.rd,b.dataset.v==='1');adminTab(body,opts);scanP()}});
      body.querySelectorAll('[data-dl]').forEach(function(b){if(b.dataset.dl.indexOf('p:')!==0)return;b.onclick=function(){if(!confirm('Supprimer ce message ?'))return;var m=PM[b.dataset.dl];if(!m)return;
        d.collection('players').doc(m.pid).set({msgs:C.FV.arrayRemove(m.raw)},{merge:true}).then(function(){adminTab(body,opts);scanP()}).catch(function(e){PP.toast(C.msg(e),'warn')})}});
      body.querySelectorAll('[data-rd]').forEach(function(b){if(b.dataset.rd.indexOf('p:')===0)return;b.onclick=function(){d.collection('contact').doc(b.dataset.rd).update({read:b.dataset.v==='1'}).then(function(){adminTab(body,opts)}).catch(function(e){PP.toast(C.msg(e),'warn')})}});
      body.querySelectorAll('[data-dl]').forEach(function(b){if(b.dataset.dl.indexOf('p:')===0)return;b.onclick=function(){if(!confirm('Supprimer ce message ?'))return;d.collection('contact').doc(b.dataset.dl).delete().then(function(){adminTab(body,opts)}).catch(function(e){PP.toast(C.msg(e),'warn')})}});
      $('sout-save').onclick=function(){var don=mieux($('sout-don').value),zge=Math.round(+$('sout-zge').value),hook=$('sout-hook').value.trim();
        if(don&&!okUrl(don))return PP.toast('Le lien de paiement doit commencer par https:// ou paypal.me/','warn');
        if(!(zge>=1&&zge<=100000))return PP.toast('Choisis entre 1 et 100 000 zgegcoins pour 1 €','warn');
        if(hook&&!/^https:\/\/(discord(app)?\.com)\/api\/webhooks\//.test(hook))return PP.toast('Ce n\'est pas une adresse de webhook Discord','warn');
        d.collection('config').doc('site').set({don:don,hook:hook,zge:zge},{merge:true}).then(function(){site.don=don;site.zge=zge;$('sout-don').value=don;site.hook=hook;PP.toast('Réglages enregistrés','ok');
          if(hook&&hook!==r.hook0)discord({t:Date.now(),type:'autre',msg:'Webhook Pixel Pause branché : les nouveaux messages arriveront ici.',name:C.name||'Admin',uid:1,mail:''}).catch(function(){})})
          .catch(function(e){PP.toast(C.msg(e),'warn')})};
      r.hook0=site.hook;
    })}
  PP.soutien={adminTab:adminTab,unread:function(){return unread}};
})();

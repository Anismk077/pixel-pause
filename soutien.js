/* Pixel Pause — page « Soutenir » (v1, 03/12/2026) : faire un don, proposer un jeu, une idée, signaler un bug.
   Un message est rangé dans Firestore contact/{id} (lu seulement par les admins, règles Firestore), gardé aussi
   dans l'historique du joueur (PP.track), et envoyé sur Discord si un webhook est réglé dans l'admin.
   Réglages (lien de don, webhook Discord) : config/site.don et config/site.hook, modifiables dans Admin › Messages.
   Les admins voient un compteur de messages non lus sur l'onglet Admin, et une notification quand il en arrive un. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc,C=PP.cloud;
  var TYPES=[['jeu','Proposer un jeu'],['idee','Une idée pour le site'],['bug','Signaler un bug'],['autre','Autre chose']];
  var TN={};TYPES.forEach(function(t){TN[t[0]]=t[1]});
  var site={don:'',hook:''};
  function okUrl(u){return /^https:\/\/[^\s"'<>]+$/.test(u||'')}
  function db(){return C&&C.db}

  /* ---------- la page ---------- */
  var view=document.createElement('section');view.className='view';view.id='v-soutien';
  view.innerHTML='<h2>Soutenir</h2><div id="sout-box"></div><p class="back"><button type="button" class="ghost" data-go="menu">← Retour aux jeux</button></p>';
  (document.querySelector('main')||document.body).appendChild(view);
  var box=$('sout-box');

  function loadSite(){var d=db();if(!d)return Promise.resolve();
    return d.collection('config').doc('site').get().then(function(s){var x=s.exists?s.data():{};site.don=okUrl(x.don)?x.don:'';site.hook=/^https:\/\/(discord(app)?\.com)\/api\/webhooks\//.test(x.hook||'')?x.hook:''}).catch(function(){})}

  function render(){
    var online=!!(C&&C.user&&C.name),me=online?C.name:(PP.myName&&PP.myName())||'';
    var x='<div class="sout">';
    x+='<div class="sout-don"><p class="sout-k">Faire un don</p><h3>Aide Pixel Pause à grandir<span>.</span></h3><p>Le site est gratuit et sans pub. Un don, même petit, paie le nom de domaine et donne du temps pour faire de nouveaux jeux.</p>'+
      (site.don?'<a class="sout-btn" href="'+esc(site.don)+'" target="_blank" rel="noopener">Faire un don →</a>':'<p class="sout-soon">Le lien de don arrive bientôt.</p>')+'</div>';
    x+='<form class="sout-form" id="sout-f"><p class="sout-k">Nous écrire</p><h3>Propose un jeu, une idée<span>.</span></h3><p class="muted">Ton message arrive directement chez Anis. Les meilleures idées finissent sur le site.</p>'+
      '<div class="sout-types">'+TYPES.map(function(t,i){return '<label><input type="radio" name="ty" value="'+t[0]+'"'+(i?'':' checked')+'><span>'+t[1]+'</span></label>'}).join('')+'</div>'+
      '<label class="lbl">Ton message<textarea name="m" rows="6" maxlength="1500" placeholder="Par exemple : un jeu de cache-cache en 3D à 4 joueurs, où…" required></textarea></label><span class="sout-cnt" id="sout-cnt">0 / 1500</span>'+
      (online?'<p class="muted sout-who">Envoyé en tant que <b>'+esc(me)+'</b>. On pourra te répondre par message privé.</p>'
        :'<label class="lbl">Ton pseudo (facultatif)<input name="n" maxlength="20" value="'+esc(me)+'"></label><label class="lbl">Ton mail, si tu veux une réponse (facultatif)<input name="e" type="email" maxlength="80" autocomplete="email"></label>')+
      '<p class="err" id="sout-err"></p><button type="submit" class="primary big">Envoyer</button></form>';
    x+='</div>';
    box.innerHTML=x;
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

  PP.games.soutien={open:function(){render();loadSite().then(function(){if(PP.cur()==='soutien')render()})}};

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
      s.forEach(function(doc){var x=doc.data();(x.msgs||[]).forEach(function(m){var id='p:'+doc.id+':'+m.t;var o={id:id,t:m.t,type:m.type,msg:m.msg,name:m.name||x.name||'',mail:m.mail||'',uid:x.k==='a'?doc.id:null,pid:doc.id,read:!!rd[id]};PM[id]={pid:doc.id,raw:m};l.push(o)})});return l}).catch(function(){return []})}
  /* compteur et notification pour ces messages : vérifiés toutes les 45 s tant qu'un admin a le site ouvert */
  function scanP(){if(!C||!C.user||!C.verified||!db()||!$('nav-adm'))return;pMsgs().then(function(l){var n=l.filter(function(m){return !m.read}).length;
    if(!pFirst&&n>pUnread){var last=l.filter(function(m){return !m.read}).sort(function(a,b){return b.t-a.t})[0];if(last&&PP.toast)PP.toast('Nouveau message de '+(last.name||'un invité')+' : '+(TN[last.type]||''),'ok')}
    if(pFirst&&n>0&&PP.toast)PP.toast(n+' idée'+(n>1?'s':'')+' ou message'+(n>1?'s':'')+' à lire dans Admin › Messages','ok');
    pFirst=false;pUnread=n;badge()})}
  if(C&&C.on)setTimeout(function(){scanP();setInterval(function(){if(document.visibilityState==='visible')scanP()},45000)},6000);
  function when(t){return new Date(t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
  function adminTab(body,opts){opts=opts||{};var d=db();
    Promise.all([d.collection('contact').orderBy('t','desc').limit(200).get().then(function(s){var l=[];s.forEach(function(x){var o=x.data();o.id=x.id;l.push(o)});return l},function(e){return {err:e}}),loadSite(),pMsgs()]).then(function(r){
      var l=r[0],h='<div class="ad-grid">';
      /* v2 : on ajoute les messages rangés sur les fiches des joueurs (sans doublon avec « contact ») */
      if(r[2].length){if(l.err)l=[];var seen={};l.forEach(function(m){seen[m.t+'|'+(m.msg||'').slice(0,40)]=1});r[2].forEach(function(m){if(!seen[m.t+'|'+(m.msg||'').slice(0,40)])l.push(m)});l.sort(function(a,b){return b.t-a.t})}
      h+='<div class="panel ad-wide"><div class="acc-h"><b>Messages reçus</b><span class="muted">'+(l.err?'':l.length+' · '+l.filter(function(m){return !m.read}).length+' non lu(s)')+'</span></div>';
      if(l.err)h+='<p class="err">Lecture refusée par Firestore. Ajoute la règle « contact » dans la console Firebase (voir le message de Claude), puis recharge.</p>';
      else h+='<ul class="ad-list sout-adl">'+(l.map(function(m){return '<li class="'+(m.read?'':'sout-new')+'"><div class="sout-am"><b>'+esc(TN[m.type]||m.type||'Message')+'</b><span>'+esc(m.name||'Invité')+(m.uid?' (compte)':' (invité)')+(m.mail?' · <a href="mailto:'+esc(m.mail)+'">'+esc(m.mail)+'</a>':'')+' · '+when(m.t)+'</span><p>'+esc(m.msg||'')+'</p></div><div class="sout-aa">'+
          (opts.fiche&&m.pid?'<button type="button" class="mini ghost ad-click" data-pid="'+esc(m.pid)+'">Fiche</button>':'')+
          '<button type="button" class="mini ghost" data-rd="'+m.id+'" data-v="'+(m.read?0:1)+'">'+(m.read?'Non lu':'Lu')+'</button><button type="button" class="mini red" data-dl="'+m.id+'">Suppr.</button></div></li>'}).join('')||'<li class="muted">Aucun message pour l\'instant.</li>')+'</ul>';
      h+='</div><div class="panel ad-wide"><div class="acc-h"><b>Réglages</b></div>'+
        '<label class="lbl">Lien de don (PayPal, Ko-fi, Tipeee, Buy Me a Coffee…)<input id="sout-don" placeholder="https://…" value="'+esc(site.don)+'"></label>'+
        '<label class="lbl" style="margin-top:12px">Webhook Discord (facultatif) : chaque message est aussi posté dans ton salon Discord<input id="sout-hook" placeholder="https://discord.com/api/webhooks/…" value="'+esc(site.hook)+'"></label>'+
        '<p class="muted">Discord › Paramètres du salon › Intégrations › Webhooks › Nouveau webhook › Copier l\'URL. Attention : cette adresse est lisible par le site, utilise un salon réservé à ça.</p>'+
        '<div class="row"><button type="button" class="primary" id="sout-save">Enregistrer</button></div></div></div>';
      body.innerHTML=h;
      if(opts.wire)opts.wire(body);
      body.querySelectorAll('[data-rd]').forEach(function(b){if(b.dataset.rd.indexOf('p:')===0)b.onclick=function(){setRead(b.dataset.rd,b.dataset.v==='1');adminTab(body,opts);scanP()}});
      body.querySelectorAll('[data-dl]').forEach(function(b){if(b.dataset.dl.indexOf('p:')!==0)return;b.onclick=function(){if(!confirm('Supprimer ce message ?'))return;var m=PM[b.dataset.dl];if(!m)return;
        d.collection('players').doc(m.pid).set({msgs:C.FV.arrayRemove(m.raw)},{merge:true}).then(function(){adminTab(body,opts);scanP()}).catch(function(e){PP.toast(C.msg(e),'warn')})}});
      body.querySelectorAll('[data-rd]').forEach(function(b){if(b.dataset.rd.indexOf('p:')===0)return;b.onclick=function(){d.collection('contact').doc(b.dataset.rd).update({read:b.dataset.v==='1'}).then(function(){adminTab(body,opts)}).catch(function(e){PP.toast(C.msg(e),'warn')})}});
      body.querySelectorAll('[data-dl]').forEach(function(b){if(b.dataset.dl.indexOf('p:')===0)return;b.onclick=function(){if(!confirm('Supprimer ce message ?'))return;d.collection('contact').doc(b.dataset.dl).delete().then(function(){adminTab(body,opts)}).catch(function(e){PP.toast(C.msg(e),'warn')})}});
      $('sout-save').onclick=function(){var don=$('sout-don').value.trim(),hook=$('sout-hook').value.trim();
        if(don&&!okUrl(don))return PP.toast('Le lien de don doit commencer par https://','warn');
        if(hook&&!/^https:\/\/(discord(app)?\.com)\/api\/webhooks\//.test(hook))return PP.toast('Ce n\'est pas une adresse de webhook Discord','warn');
        d.collection('config').doc('site').set({don:don,hook:hook},{merge:true}).then(function(){site.don=don;site.hook=hook;PP.toast('Réglages enregistrés','ok');
          if(hook&&hook!==r.hook0)discord({t:Date.now(),type:'autre',msg:'Webhook Pixel Pause branché : les nouveaux messages arriveront ici.',name:C.name||'Admin',uid:1,mail:''}).catch(function(){})})
          .catch(function(e){PP.toast(C.msg(e),'warn')})};
      r.hook0=site.hook;
    })}
  PP.soutien={adminTab:adminTab,unread:function(){return unread}};
})();

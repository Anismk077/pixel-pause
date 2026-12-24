/* Pixel Pause — page Admin (v3, 03/12/2026 ; v2 29/11/2026). Visible seulement par les admins : le site ne fait que demander,
   ce sont les règles Firestore qui décident qui peut lire quoi (propriétaire + documents admins/{uid} avec permissions).
   Onglets : Vue d'ensemble (stats générales), Joueurs (comptes ET invités, fiche détaillée avec tout l'historique),
   Salons (ouverts maintenant + historique), Nouveautés (mini rapport de chaque mise à jour, lu dans nouveautes/journal.json),
   Jeux finis (une case par jeu : cochée = fini à 100 %, rangé dans config/site.fini),
   Admins (permissions de chaque admin). */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc,C=PP.cloud,box=$('adm-box'),isAdmin=false,timer=0;
  if(!C||!C.on)return;
  var PERMS=[['stats','Voir les statistiques et les salons'],['players','Voir les joueurs et leur historique'],['ban','Bannir / débannir'],['rename','Renommer un joueur'],['block','Bloquer un jeu'],['msgs','Lire les messages et propositions'],['admins','Gérer les admins']];
  var me={owner:false,perms:{},role:''},tab='home',fiche=null,cache={};
  function can(p){return me.owner||!!me.perms[p]}
  /* l'onglet Admin n'apparaît que si Firestore accepte la lecture de admin/ping (règle réservée aux admins).
     Un admin ajouté a un document admins/{uid} ; le propriétaire n'en a pas besoin. */
  var tried='';
  C.on(function(){var k=C.user&&C.verified?C.user.uid:'';if(k===tried)return;tried=k;if(!k){isAdmin=false;setNav(false);return}
    me={owner:false,perms:{},role:''};
    C.db.collection('admin').doc('ping').get().then(function(){isAdmin=true;
      return C.db.collection('admins').doc(k).get().then(function(d){if(d.exists){var x=d.data();me.perms=x.perms||{};me.role=x.role||'Admin'}else{me.owner=true;me.role='Propriétaire';syncAdm()}setNav(true)},function(){me.owner=true;me.role='Propriétaire';setNav(true)})
    },function(){isAdmin=false;setNav(false)})});
  function setNav(on){var b=$('nav-adm');
    if(on&&!b){var nav=document.querySelector('header nav');b=document.createElement('button');b.type='button';b.id='nav-adm';b.dataset.go='admin';b.innerHTML='<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg><span class="nl">admin</span>';nav.appendChild(b)}
    if(b)b.hidden=!on;if(!on&&PP.cur()==='admin')PP.go('menu');if(on&&PP.cur()==='admin')render()}

  /* ---------- petits outils ---------- */
  function day(off){var d=new Date();d.setDate(d.getDate()-off);return PP.site.day(d)}
  function label(off){var d=new Date();d.setDate(d.getDate()-off);return d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})}
  function games(){var o={};document.querySelectorAll('#tiles .row-game[data-go]').forEach(function(r){var n=r.querySelector('.rg-name');o[r.dataset.go]=n?n.textContent:r.dataset.go});return o}
  var PAGE_N={menu:'Accueil',room:'Salon',friends:'Amis',account:'Compte',perso:'Mon perso',settings:'Paramètres',join:'Rejoindre',admin:'Admin'};
  function gname(id){var G=cache.G||(cache.G=games());return G[id]||PAGE_N[id]||id||'?'}
  function bars(list,max,cls){max=max||Math.max.apply(null,list.map(function(x){return x[1]}).concat([1]));return '<div class="ad-bars '+(cls||'')+'">'+list.map(function(x){return '<div class="ad-bar"><span class="ad-bl">'+esc(x[0])+'</span><span class="ad-bt"><i style="width:'+Math.max(2,x[1]/max*100)+'%"></i></span><b>'+esc(x[2]||x[1])+'</b></div>'}).join('')+'</div>'}
  function sum(docs,k){var o={};docs.forEach(function(d){var m=d[k]||{};Object.keys(m).forEach(function(s){o[s]=(o[s]||0)+m[s]})});return Object.keys(o).map(function(s){return [s,o[s]]}).sort(function(a,b){return b[1]-a[1]})}
  function tot(m){var n=0;Object.keys(m||{}).forEach(function(k){n+=+m[k]||0});return n}
  function when(t){if(!t)return '—';var y=new Date(t).getFullYear()!==new Date().getFullYear();return new Date(t).toLocaleString('fr-FR',y?{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}:{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
  function ago(t){if(!t)return 'jamais';var s=(Date.now()-t)/1000;if(s<90)return 'à l\'instant';if(s<3600)return 'il y a '+Math.round(s/60)+' min';if(s<86400)return 'il y a '+Math.round(s/3600)+' h';if(s<86400*30)return 'il y a '+Math.round(s/86400)+' j';return when(t)}
  function dur(s){s=+s||0;if(s<60)return s+' s';if(s<3600)return Math.round(s/60)+' min';var h=Math.floor(s/3600);return h+' h '+('0'+Math.round(s%3600/60)).slice(-2)}
  function kpi(list){return '<div class="ad-kpi">'+list.map(function(k,i){return '<div class="acc-st" style="--d:'+i*40+'ms"'+(k[2]?' title="'+esc(k[2])+'"':'')+'><b>'+k[0]+'</b><span>'+k[1]+'</span></div>'}).join('')+'</div>'}
  function fail(e){var b=box.querySelector('.ad-body');if(b)b.innerHTML='<div class="panel"><p class="err">Impossible de charger : '+esc(C.msg?C.msg(e):String(e))+'</p></div>'}
  function pname(p){return p.name||(p.k==='g'?'Invité '+String(p.id).slice(2,6):'?')}
  var VIS={invite:'privé',friends:'amis',public:'public'};
  /* v3 (03/12/2026) : localisation approximative (pays, ville, IP), appareil détaillé, lien d'arrivée, et bouton
     « Rejoindre » sur chaque salon ouvert (même privé ou entre amis). Données collectées par track.js. */
  function flag(cc){cc=String(cc||'').toUpperCase();if(!/^[A-Z]{2}$/.test(cc))return '';return String.fromCodePoint(127397+cc.charCodeAt(0),127397+cc.charCodeAt(1))}
  function place(g){if(!g)return '';return [g.city,g.region&&g.region!==g.city?g.region:'',g.country||g.cc].filter(Boolean).join(', ')}
  function devTxt(dv){dv=dv||{};return [dv.model,dv.os,dv.bv].filter(Boolean).join(' · ')}
  var CC_N={};function ccName(cc){if(CC_N[cc])return CC_N[cc];try{CC_N[cc]=new Intl.DisplayNames(['fr'],{type:'region'}).of(cc)}catch(e){CC_N[cc]=cc}return CC_N[cc]}
  /* rejoindre un salon depuis la page Admin : le chef du salon laisse passer les admins (liste config/site.adm, voir room.js) */
  function joinRoom(code){if(!PP.room||!PP.room.join){PP.toast('Mets la page à jour pour rejoindre','warn');return}
    var n=PP.net;if(n&&n.inRoom&&n.inRoom()){if(n.code===code){PP.go('room');return}if(!confirm('Tu vas quitter ton salon actuel ('+n.code+') pour rejoindre '+code+'. Continuer ?'))return;try{n.leave()}catch(e){}}
    PP.go('room');setTimeout(function(){PP.room.join(code)},300)}
  function wireJoin(el){el.querySelectorAll('[data-jr]').forEach(function(b){b.onclick=function(e){e.stopPropagation();joinRoom(b.dataset.jr)}})}
  /* le propriétaire publie la liste des comptes admins dans config/site.adm (lue par tous les navigateurs) */
  function syncAdm(){if(!me.owner||!C.user)return;C.db.collection('admins').get().then(function(s){var l=[C.user.uid];s.forEach(function(d){l.push(d.id)});return C.db.collection('config').doc('site').set({adm:l},{merge:true})}).catch(function(){})}

  /* ---------- squelette : onglets ---------- */
  function render(){
    if(!isAdmin){box.innerHTML='<div class="panel"><p class="muted">Page réservée aux admins.</p></div>';return}
    var T=[['home','Vue d\'ensemble','stats'],['players','Joueurs','players'],['rooms','Salons','stats'],['done','Jeux finis',''],['news','Nouveautés',''],['msgs','Messages','msgs'],['admins','Admins','admins']].filter(function(t){return !t[2]||can(t[2])});
    if(!T.length){box.innerHTML='<div class="panel"><p class="muted">Tu es admin, mais aucune permission ne t\'a encore été donnée.</p></div>';return}
    if(!T.some(function(t){return t[0]===tab}))tab=T[0][0];
    box.innerHTML='<div class="ad-top"><div class="ad-tabs" role="tablist">'+T.map(function(t){return '<button type="button" role="tab" class="'+(t[0]===tab?'on':'')+'" data-tab="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div><span class="ad-me">'+esc(C.name||'')+' · '+esc(me.role||'Admin')+'</span></div><div class="ad-body"><p class="wait">Chargement…</p></div>';
    box.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){tab=b.dataset.tab;fiche=null;render()}});
    ({home:home,players:players,rooms:rooms,done:done,news:news,msgs:msgs,admins:admins})[tab]();
  }

  /* ---------- Vue d'ensemble ---------- */
  function home(){
    var db=C.db,now=Date.now(),ids=[];for(var i=13;i>=0;i--)ids.push(day(i));
    var cP=can('players');
    Promise.all([
      db.collection('stats').get(),
      db.collection('presence').where('t','>',now-130000).get(),
      db.collection('profiles').get(),
      db.collection('config').doc('site').get(),
      db.collection('rooms').where('t','>',now-60000).get(),
      cP?db.collection('players').where('k','==','g').get().catch(function(){return null}):Promise.resolve(null)
    ]).then(function(r){
      if(tab!=='home')return;
      var all={};r[0].forEach(function(d){all[d.id]=d.data()});
      var st=ids.map(function(id){return all[id]||{}}),allDays=Object.keys(all).filter(function(k){return /^d\d{8}$/.test(k)}).map(function(k){return all[k]});
      var pres=[],blocked=(r[3].exists&&r[3].data().blocked)||[],dir=[];r[1].forEach(function(d){var x=d.data();x.sid=d.id;pres.push(x)});r[4].forEach(function(d){dir.push(d.data())});
      var nAcc=r[2].size,nGuest=r[5]?r[5].size:null;
      var open={};dir.forEach(function(x){open[x.code]=1});pres.forEach(function(p){if(p.r)open[p.r]=1});
      var td=st[13],last7=st.slice(7),sumK=function(list,k){return list.reduce(function(a,d){return a+(+d[k]||0)},0)};
      var h='<div class="ad-sec"><b>En direct</b></div>'+kpi([[pres.length,'en ligne maintenant'],[Object.keys(open).length,'salons ouverts','Tous les salons, y compris privés (code), où au moins un joueur est connecté'],[pres.filter(function(p){return p.p&&!PAGE_N[p.p]}).length,'joueurs en partie'],[pres.filter(function(p){return p.u}).length,'connectés avec un compte']]);
      h+='<div class="ad-sec"><b>Depuis le début</b><span class="muted">salons créés et invités comptés depuis le 29/11/2026</span></div>'+kpi([[nAcc,'joueurs inscrits'],[nGuest==null?'—':nGuest,'joueurs invités','Navigateurs qui ont joué sans compte'],[sumK(allDays,'v'),'visites'],[allDays.reduce(function(a,d){return a+tot(d.g)},0),'parties jouées'],[sumK(allDays,'rc'),'salons créés'],[sumK(allDays,'acc'),'comptes créés (suivis)']]);
      h+='<div class="ad-sec"><b>Aujourd\'hui</b></div>'+kpi([[td.v||0,'visites'],[td.u||0,'visiteurs uniques'],[tot(td.g),'parties lancées'],[td.rc||0,'salons créés'],[td.acc||0,'nouveaux comptes'],[td.gu||0,'nouveaux invités']]);
      var mx=Math.max.apply(null,st.map(function(d){return d.v||0}).concat([1]));
      h+='<div class="ad-grid"><div class="panel ad-wide"><div class="acc-h"><b>Visites, 14 derniers jours</b><span class="muted"><i class="ad-k v"></i>visites <i class="ad-k u"></i>visiteurs uniques</span></div><div class="ad-days">'+st.map(function(d,i){return '<div class="ad-day" title="'+(d.v||0)+' visites, '+(d.u||0)+' uniques"><div class="ad-col"><i class="v" style="height:'+((d.v||0)/mx*100)+'%"></i><i class="u" style="height:'+((d.u||0)/mx*100)+'%"></i></div><small>'+esc(label(13-i))+'</small><b>'+(d.v||0)+'</b></div>'}).join('')+'</div></div>';
      var gm=Math.max.apply(null,st.map(function(d){return Math.max(tot(d.g),d.rc||0)}).concat([1]));
      h+='<div class="panel ad-wide"><div class="acc-h"><b>Activité, 14 derniers jours</b><span class="muted"><i class="ad-k v"></i>parties <i class="ad-k u"></i>salons créés</span></div><div class="ad-days">'+st.map(function(d,i){var g=tot(d.g);return '<div class="ad-day" title="'+g+' parties, '+(d.rc||0)+' salons"><div class="ad-col"><i class="v" style="height:'+(g/gm*100)+'%"></i><i class="u" style="height:'+((d.rc||0)/gm*100)+'%"></i></div><small>'+esc(label(13-i))+'</small><b>'+g+'</b></div>'}).join('')+'</div></div>';
      var hrs={};last7.forEach(function(d){Object.keys(d.h||{}).forEach(function(k){hrs[k]=(hrs[k]||0)+d.h[k]})});var hm=Math.max.apply(null,Object.keys(hrs).map(function(k){return hrs[k]}).concat([1]));
      h+='<div class="panel ad-wide"><div class="acc-h"><b>À quelle heure on joue (7 jours)</b></div><div class="ad-hours">'+Array.apply(null,Array(24)).map(function(_,i){var v=hrs[i]||0;return '<div class="ad-hr" title="'+i+' h : '+v+' visites"><i style="height:'+(v/hm*100)+'%"></i><small>'+(i%3===0?i+'h':'')+'</small></div>'}).join('')+'</div></div>';
      var REF={direct:'Tapé directement ou lien d\'une appli',google:'Recherche Google',bing:'Recherche Bing',duckduckgo:'DuckDuckGo',instagram:'Instagram',tiktok:'TikTok',snapchat:'Snapchat',youtube:'YouTube',discord:'Discord',whatsapp:'WhatsApp',facebook:'Facebook',twitter:'X / Twitter',github:'GitHub'};
      h+='<div class="panel"><div class="acc-h"><b>D\'où ils viennent (7 jours)</b></div>'+(sum(last7,'ref').length?bars(sum(last7,'ref').map(function(x){return [REF[x[0]]||x[0].replace(/_/g,'.'),x[1]]})):'<p class="muted">Pas encore de données.</p>')+'</div>';
      var ccs=sum(last7,'cc'),cts=sum(last7,'city');
      h+='<div class="panel"><div class="acc-h"><b>Pays (7 jours)</b><span class="muted">d\'après l\'adresse IP</span></div>'+(ccs.length?bars(ccs.slice(0,12).map(function(x){return [flag(x[0])+' '+ccName(x[0]),x[1]]})):'<p class="muted">Pas encore de données (suivi depuis le 03/12/2026).</p>')+'</div>';
      h+='<div class="panel"><div class="acc-h"><b>Villes (7 jours)</b><span class="muted">approximatif</span></div>'+(cts.length?bars(cts.slice(0,12)):'<p class="muted">Pas encore de données (suivi depuis le 03/12/2026).</p>')+'</div>';
      h+='<div class="panel"><div class="acc-h"><b>Appareils (7 jours)</b></div>'+(sum(last7,'dev').length?bars(sum(last7,'dev').map(function(x){return [x[0]==='mobile'?'Téléphone / tablette':'Ordinateur',x[1]]})):'<p class="muted">Pas encore de données.</p>')+'</div>';
      var gp=sum(last7,'g'),gAll=sum(allDays,'g'),G=cache.G=games(),cB=can('block');
      h+='<div class="panel ad-wide"><div class="acc-h"><b>Jeux les plus lancés (7 jours)</b><span class="muted">'+(cB?'Bloquer cache le jeu pour tout le monde · ':'')+'total depuis le début entre parenthèses</span></div><div class="ad-games">'+Object.keys(G).map(function(id){var n=(gp.filter(function(x){return x[0]===id})[0]||[0,0])[1],a=(gAll.filter(function(x){return x[0]===id})[0]||[0,0])[1];return {id:id,n:n,a:a}}).sort(function(a,b){return b.n-a.n||b.a-a.a}).map(function(o){var bl=blocked.indexOf(o.id)>=0,mxg=gp.length?gp[0][1]:1;return '<div class="ad-g'+(bl?' bl':'')+(cB?'':' nb')+'"><span class="ad-bl">'+esc(G[o.id])+'</span><span class="ad-bt"><i style="width:'+Math.max(1,o.n/Math.max(1,mxg)*100)+'%"></i></span><b>'+o.n+' <small>('+o.a+')</small></b>'+(cB?'<button type="button" class="mini '+(bl?'primary':'ghost')+'" data-block="'+o.id+'">'+(bl?'Débloquer':'Bloquer')+'</button>':'')+'</div>'}).join('')+'</div></div>';
      h+='<div class="panel"><div class="acc-h"><b>En ligne maintenant</b><span class="muted">'+pres.length+'</span></div><ul class="ad-list">'+(pres.sort(function(a,b){return (b.u?1:0)-(a.u?1:0)}).map(function(p){return '<li'+(p.id&&cP?' class="ad-click" data-pid="'+esc(p.id)+'"':'')+'><b>'+esc(p.u||'Invité')+'</b><span>'+esc(gname(p.p))+(p.r?' · salon '+esc(p.r):'')+'</span><i>'+(p.m?'📱':'💻')+'</i></li>'}).join('')||'<li class="muted">Personne</li>')+'</ul></div>';
      h+='<div class="panel"><div class="acc-h"><b>Salons ouverts</b><span class="muted">'+Object.keys(open).length+'</span></div>'+openRooms(dir,pres)+'</div></div>';
      box.querySelector('.ad-body').innerHTML=h;
      box.querySelectorAll('[data-block]').forEach(function(b){b.onclick=function(){var id=b.dataset.block,bl=blocked.indexOf(id)>=0;db.collection('config').doc('site').set({blocked:bl?C.FV.arrayRemove(id):C.FV.arrayUnion(id)},{merge:true}).then(function(){PP.toast((bl?'Débloqué : ':'Bloqué : ')+G[id],'ok');render()}).catch(function(e){PP.toast(C.msg(e),'warn')})}});
      wirePids(box);wireJoin(box);
    }).catch(fail);
  }
  function jb(c){return c?'<button type="button" class="mini ghost" data-jr="'+esc(c)+'">Rejoindre</button>':''}
  function openRooms(dir,pres){var by={};pres.forEach(function(p){if(p.r)(by[p.r]=by[p.r]||[]).push(p)});var seen={};
    var li=dir.map(function(r){seen[r.code]=1;return '<li><b>'+esc(r.name)+'</b><span>'+esc(r.code)+' · '+esc(r.host)+' · '+r.n+' joueur'+(r.n>1?'s':'')+(r.game?' · '+esc(gname(r.game)):'')+'</span><i>'+esc(VIS[r.vis]||r.vis)+'</i>'+jb(r.code)+'</li>'});
    Object.keys(by).forEach(function(c){if(seen[c])return;var l=by[c];li.push('<li><b>Salon '+esc(c)+'</b><span>'+l.map(function(p){return esc(p.u||'Invité')}).join(', ')+'</span><i>privé</i>'+jb(c)+'</li>')});
    return '<ul class="ad-list">'+(li.join('')||'<li class="muted">Aucun salon ouvert</li>')+'</ul>'}
  function wirePids(el){el.querySelectorAll('[data-pid]').forEach(function(a){a.onclick=function(e){e.preventDefault();tab='players';fiche=a.dataset.pid;render()}})}

  /* ---------- Joueurs : comptes + invités ---------- */
  var filt='all',q='';
  function loadPlayers(){var db=C.db;return Promise.all([
      db.collection('players').orderBy('last','desc').limit(3000).get(),
      db.collection('profiles').get(),
      db.collection('banned').get(),
      db.collection('presence').where('t','>',Date.now()-130000).get()
    ]).then(function(r){var byId={},list=[],ban={},on={};
      r[0].forEach(function(d){var x=d.data();x.id=d.id;byId[d.id]=x;list.push(x)});
      r[1].forEach(function(d){var x=d.data(),p=byId[d.id];if(!p){p={id:d.id,k:'a',name:x.name,last:x.seen||0,old:true};byId[d.id]=p;list.push(p)}p.prof=x;p.uid=d.id;if(x.name)p.name=x.name;if(x.seen&&x.seen>(p.last||0))p.last=x.seen});
      r[2].forEach(function(d){ban[d.id]=d.data()});
      r[3].forEach(function(d){var x=d.data();if(x.id)on[x.id]=x});
      list.sort(function(a,b){return (b.last||0)-(a.last||0)});
      cache.pl={list:list,byId:byId,ban:ban,on:on,t:Date.now()};return cache.pl})}
  function players(){
    if(fiche)return showFiche(fiche);
    if(cache.pl&&Date.now()-cache.pl.t<60000)draw(cache.pl);else loadPlayers().then(function(d){if(tab==='players'&&!fiche)draw(d)}).catch(fail);
    function draw(d){var nA=d.list.filter(function(p){return p.k!=='g'}).length,nG=d.list.length-nA,nO=Object.keys(d.on).length,nB=Object.keys(d.ban).length;
      var F=[['all','Tous',d.list.length],['a','Comptes',nA],['g','Invités',nG],['on','En ligne',nO],['ban','Bannis',nB]];
      box.querySelector('.ad-body').innerHTML='<div class="panel ad-wide"><div class="acc-h"><b>Tous les joueurs</b><span class="muted">'+nA+' comptes · '+nG+' invités · <button type="button" class="mini ghost" id="ad-reload">Actualiser</button></span></div>'+
        '<input id="ad-q" placeholder="Chercher un pseudo, une ville, une IP, un téléphone…" autocomplete="off" value="'+esc(q)+'"><div class="ad-filt">'+F.map(function(f){return '<button type="button" class="mini '+(filt===f[0]?'primary':'ghost')+'" data-f="'+f[0]+'">'+f[1]+' <small>'+f[2]+'</small></button>'}).join('')+'</div><div id="ad-players"></div></div>';
      function list(){var s=q.toLowerCase().trim();var l=d.list.filter(function(p){
          if(filt==='a'&&p.k==='g')return false;if(filt==='g'&&p.k!=='g')return false;if(filt==='on'&&!d.on[p.id])return false;if(filt==='ban'&&!d.ban[p.id])return false;
          var g=p.geo||{},dv=p.dv||{};return !s||[p.name,p.id,p.ua,p.accName,p.acc,g.city,g.region,g.country,g.ip,g.org,dv.model,dv.os,p.refUrl].concat(p.ips||[]).some(function(v){return String(v||'').toLowerCase().indexOf(s)>=0})});
        var more=l.length>150;l=l.slice(0,150);
        $('ad-players').innerHTML='<ul class="ad-list ad-pl">'+l.map(function(p){var b=d.ban[p.id],o=d.on[p.id];
          return '<li class="ad-click'+(b?' bl':'')+'" data-pid="'+esc(p.id)+'"><span class="av-wrap">'+(p.prof&&p.prof.av?PP.perso.img(p.prof.av,32,'perso-pic'):(p.av&&PP.perso?PP.perso.img(p.av,32,'perso-pic'):'<i class="ad-guest">?</i>'))+'</span><b>'+esc(pname(p))+'</b><em class="ad-chip '+(p.k==='g'?'g':'a')+'">'+(p.k==='g'?'invité':'compte')+'</em>'+(o?'<em class="ad-chip on">en ligne</em>':'')+(b?'<em class="ad-chip ban">banni</em>':'')+
            '<span>'+(p.old?'pas encore revenu depuis le suivi':(p.n||0)+' visite'+((p.n||0)>1?'s':'')+' · '+(p.gp||0)+' parties · '+dur(p.time))+' · '+ago(p.last)+(p.geo&&p.geo.city?' · '+flag(p.geo.cc)+' '+esc(p.geo.city):'')+(p.ua?' · '+esc(p.ua):'')+'</span><i>'+(p.dev==='mobile'?'📱':p.dev?'💻':'')+'</i></li>'}).join('')+(l.length?'':'<li class="muted">Aucun joueur</li>')+'</ul>'+(more?'<p class="muted">Les 150 premiers sont affichés : précise ta recherche.</p>':'');
        wirePids($('ad-players'))}
      $('ad-q').oninput=function(){q=this.value;list()};
      box.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){filt=b.dataset.f;draw(d)}});
      $('ad-reload').onclick=function(){cache.pl=null;players()};
      list();if(q){var i=$('ad-q');i.focus();i.setSelectionRange(q.length,q.length)}}
  }

  /* ---------- Fiche détaillée d'un joueur ---------- */
  var fTab='all';
  function showFiche(id){var db=C.db,body=box.querySelector('.ad-body');body.innerHTML='<p class="wait">Chargement de la fiche…</p>';
    var isG=id.indexOf('g-')===0;
    Promise.all([
      db.collection('players').doc(id).get(),
      db.collection('players').doc(id).collection('ev').orderBy('t','desc').limit(500).get(),
      isG?Promise.resolve(null):db.collection('profiles').doc(id).get(),
      isG?Promise.resolve(null):db.collection('users').doc(id).get().catch(function(){return null}),
      isG?Promise.resolve(null):db.collection('banned').doc(id).get().catch(function(){return null}),
      db.collection('presence').where('id','==',id).get().catch(function(){return null})
    ]).then(function(r){
      if(fiche!==id)return;
      var p=r[0].exists?r[0].data():{k:isG?'g':'a'};p.id=id;var evs=[];r[1].forEach(function(d){var x=d.data();x._id=d.id;evs.push(x)});
      var prof=r[2]&&r[2].exists?r[2].data():null,usr=r[3]&&r[3].exists?r[3].data():null,ban=r[4]&&r[4].exists?r[4].data():null,on=null;
      if(r[5])r[5].forEach(function(d){var x=d.data();if(x.t>Date.now()-130000)on=x});
      if(prof&&prof.name)p.name=prof.name;
      var visits=evs.filter(function(e){return e.k==='visit'||e.k==='login'||e.k==='logout'||e.k==='signup'}),gamesE=evs.filter(function(e){return e.k==='game'}),roomsE=evs.filter(function(e){return e.k==='room'});
      var gm=p.games||{},gt=p.gtime||{},st=(prof&&prof.stats)||{},firstEv=evs.length?evs[evs.length-1].t:0;
      var h='<p><button type="button" class="ghost mini" id="ad-back">← Tous les joueurs</button></p>';
      h+='<div class="panel ad-fiche"><div class="ad-fh"><span class="av-wrap">'+(prof&&prof.av?PP.perso.img(prof.av,72,'perso-pic'):p.av&&PP.perso?PP.perso.img(p.av,72,'perso-pic'):'<i class="ad-guest big">?</i>')+'</span><div class="ad-fn"><h3>'+esc(pname(p))+'</h3><p>'+
        '<em class="ad-chip '+(p.k==='g'?'g':'a')+'">'+(p.k==='g'?'invité':'compte')+'</em>'+(on?'<em class="ad-chip on">en ligne · '+esc(gname(on.p))+'</em>':'<em class="ad-chip">vu '+esc(ago(p.last||(prof&&prof.seen)))+'</em>')+(ban?'<em class="ad-chip ban">banni'+(ban.why?' : '+esc(ban.why):'')+'</em>':'')+'</p>'+
        '<p class="muted ad-id">Identifiant : '+esc(id)+(p.acc?' · a ensuite utilisé le compte <a href="#" data-pid="'+esc(p.acc)+'">'+esc(p.accName||p.acc)+'</a>':'')+(p.guest?' · a d\'abord joué en <a href="#" data-pid="'+esc(p.guest)+'">invité</a>':'')+'</p></div>'+
        '<div class="ad-fa">'+(!isG&&prof?'<button type="button" class="mini ghost" data-card>Profil public</button>':'')+(!isG&&can('rename')?'<button type="button" class="mini ghost" data-ren>Renommer</button>':'')+(!isG&&can('ban')?'<button type="button" class="mini '+(ban?'ghost':'red')+'" data-ban>'+(ban?'Débannir':'Bannir')+'</button>':'')+'</div></div>';
      var rows=[['Première visite suivie',when(p.first||firstEv)],['Dernière activité',when(p.last||(prof&&prof.seen))],['Visites',p.n||0],['Appareil',(p.dev==='mobile'?'Téléphone / tablette':p.dev?'Ordinateur':'—')+(p.ua?' · '+p.ua:'')],['Arrivé par',p.ref||'—']];
      var g=p.geo,dv=p.dv||{};
      if(g){rows.push(['Localisation (approx.)',(flag(g.cc)+' '+place(g)).trim()||'—']);rows.push(['Adresse IP',g.ip+(p.ips&&p.ips.length>1?' (+'+(p.ips.length-1)+' autre'+(p.ips.length>2?'s':'')+')':'')]);if(g.org)rows.push(['Fournisseur d\'accès',g.org])}
      if(p.ips&&p.ips.length>1)rows.push(['Toutes ses IP',p.ips.slice(-12).join(', ')]);
      if(devTxt(dv))rows.push(['Appareil détaillé',devTxt(dv)]);
      if(dv.scr)rows.push(['Écran · fenêtre',dv.scr+(dv.win?' · '+dv.win:'')+(dv.touch?' · tactile':'')]);
      if(dv.lang||dv.tz)rows.push(['Langue · fuseau',[dv.lang,dv.tz].filter(Boolean).join(' · ')]);
      if(dv.cpu||dv.ram||dv.net)rows.push(['Machine',[dv.cpu?dv.cpu+' cœurs':'',dv.ram?dv.ram+' Go RAM':'',dv.net?'réseau '+dv.net:''].filter(Boolean).join(' · ')]);
      if(p.refUrl)rows.push(['Lien cliqué',p.refUrl]);
      if(p.land)rows.push(['Première page',p.land]);
      if(p.landQ){var LQ={source:'source',medium:'support',campaign:'campagne',ref:'ref',salon:'invitation salon',ami:'lien d\'ami'};rows.push(['Paramètres du lien',Object.keys(p.landQ).map(function(k){return (LQ[k]||k)+' : '+p.landQ[k]}).join(' · ')])}
      if(usr){if(usr.email)rows.push(['E-mail',usr.email]);if(usr.devs)rows.push(['Appareils de confiance',Object.keys(usr.devs).length])}
      if(prof){if(prof.st)rows.push(['Statut',prof.st]);if(prof.room)rows.push(['Salon actuel',((prof.room.name||'')+' '+(prof.room.code||'')).trim()])}
      if(p.sids)rows.push(['Navigateurs utilisés',p.sids.length]);
      h+='<dl class="ad-dl">'+rows.map(function(x){return '<dt>'+esc(x[0])+'</dt><dd>'+esc(String(x[1]))+'</dd>'}).join('')+'</dl></div>';
      h+=kpi([[p.gp||st.p||0,'parties lancées'],[dur(p.time),'temps en jeu'],[p.rooms||0,'salons rejoints'],[roomsE.filter(function(e){return e.host}).length,'salons créés'],[st.w!=null?st.w:'—','victoires'],[prof&&prof.rec?Object.keys(prof.rec).length:'—','records en ligne']]);
      var gl=Object.keys(gm).map(function(k){return [gname(k),gm[k],gm[k]+' · '+dur(gt[k])]}).sort(function(a,b){return b[1]-a[1]});
      h+='<div class="ad-grid"><div class="panel"><div class="acc-h"><b>Jeux préférés</b><span class="muted">parties · temps</span></div>'+(gl.length?bars(gl.slice(0,12)):'<p class="muted">Pas encore de partie suivie.</p>')+'</div>';
      var byDay={};evs.forEach(function(e){byDay[new Date(e.t).toDateString()]=1});var nd=Object.keys(byDay).length;
      var hrs={};evs.forEach(function(e){var hh=new Date(e.t).getHours();hrs[hh]=(hrs[hh]||0)+1});var hm=Math.max.apply(null,Object.keys(hrs).map(function(k){return hrs[k]}).concat([1]));
      h+='<div class="panel"><div class="acc-h"><b>Habitudes</b><span class="muted">'+nd+' jour'+(nd>1?'s':'')+' actif'+(nd>1?'s':'')+'</span></div><div class="ad-hours sm">'+Array.apply(null,Array(24)).map(function(_,i){var v=hrs[i]||0;return '<div class="ad-hr" title="'+i+' h : '+v+'"><i style="height:'+(v/hm*100)+'%"></i><small>'+(i%6===0?i+'h':'')+'</small></div>'}).join('')+'</div></div></div>';
      var FT=[['all','Tout',evs.length],['visit','Connexions',visits.length],['game','Parties',gamesE.length],['room','Salons',roomsE.length]];
      h+='<div class="panel ad-wide"><div class="acc-h"><b>Historique</b><span class="muted">500 derniers évènements</span></div><div class="ad-filt">'+FT.map(function(f){return '<button type="button" class="mini '+(fTab===f[0]?'primary':'ghost')+'" data-ft="'+f[0]+'">'+f[1]+' <small>'+f[2]+'</small></button>'}).join('')+'</div><ol class="ad-tl" id="ad-tl"></ol></div>';
      body.innerHTML=h;
      function tl(){var l=fTab==='visit'?visits:fTab==='game'?gamesE:fTab==='room'?roomsE:evs;var last='';
        $('ad-tl').innerHTML=l.map(function(e){var dk=new Date(e.t).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),sep=dk!==last?'<li class="ad-tld">'+esc(dk)+'</li>':'';last=dk;
          return sep+'<li class="ad-ev '+esc(e.k)+'"><time>'+new Date(e.t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+'</time><span>'+evText(e)+'</span></li>'}).join('')||'<li class="muted">Rien pour l\'instant. L\'historique est enregistré depuis le 29/11/2026.</li>'}
      tl();
      body.querySelectorAll('[data-ft]').forEach(function(b){b.onclick=function(){fTab=b.dataset.ft;body.querySelectorAll('[data-ft]').forEach(function(x){x.className='mini '+(x===b?'primary':'ghost')});tl()}});
      $('ad-back').onclick=function(){fiche=null;render()};
      wirePids(body);
      var cb=body.querySelector('[data-card]');if(cb)cb.onclick=function(){PP.card({uid:id})};
      var rb=body.querySelector('[data-ren]');if(rb)rb.onclick=function(){rename(id,p.name||'',function(){showFiche(id)})};
      var bb=body.querySelector('[data-ban]');if(bb)bb.onclick=function(){banToggle(id,p.name||'',!!ban,function(){showFiche(id)})};
    }).catch(fail);
  }
  function evText(e){var d=e.d?' · <b>'+dur(e.d)+'</b>':'';
    switch(e.k){
      case 'visit':return (e.reload?'Page rechargée':'Arrivée sur le site')+d+' <small>'+esc([e.dev==='mobile'?'téléphone':e.dev?'ordinateur':'',e.ua,e.refUrl?'depuis '+e.refUrl:e.ref&&e.ref!=='direct'?'depuis '+e.ref:'',e.geo?(flag(e.geo.cc)+' '+[e.geo.city,e.geo.cc].filter(Boolean).join(', ')).trim():'',e.geo&&e.geo.ip?'IP '+e.geo.ip:'',e.dv?devTxt(e.dv):'',e.lq&&e.lq.salon?'lien de salon '+e.lq.salon:'',e.lq&&e.lq.source?'utm '+e.lq.source:'',e.scr].filter(Boolean).join(' · '))+'</small>';
      case 'login':return 'Connexion au compte'+(e.from?' (jouait en invité avant)':'')+(e.ua?' <small>'+esc(e.ua)+'</small>':'');
      case 'logout':return 'Déconnexion';
      case 'signup':return '<b>Création du compte</b>';
      case 'game':return 'Partie de <b>'+esc(gname(e.g))+'</b>'+d+(e.room?' <small>dans le salon '+esc(e.room)+'</small>':'');
      case 'room':return (e.host?'<b>A créé</b> le salon ':'A rejoint le salon ')+'<b>'+esc(e.name||e.room)+'</b> <small>'+esc(['code '+e.room,VIS[e.vis]||'',e.host?'':'chef : '+(e.chef||'?'),e.n?e.n+' joueur'+(e.n>1?'s':''):''].filter(Boolean).join(' · '))+'</small>';
      case 'room-out':return 'A quitté le salon '+esc(e.room);
      default:return esc(e.k)}}
  function rename(uid,old,done){var db=C.db,n=prompt('Nouveau pseudo pour '+old+' (2 à 14 caractères) :',old);if(n===null)return;
    n=String(n).replace(/[^\wÀ-ÿ .-]/g,'').replace(/\s+/g,' ').trim().slice(0,14);if(n.length<2){PP.toast('Pseudo trop court','warn');return}var key=n.toLowerCase();
    db.collection('usernames').doc(key).get().then(function(d){if(d.exists&&d.data().uid!==uid)throw {message:'Ce pseudo est déjà pris.'};if(!d.exists)return db.collection('usernames').doc(key).set({uid:uid,name:n})})
      .then(function(){return db.collection('profiles').doc(uid).set({name:n},{merge:true})})
      .then(function(){if(old&&old.toLowerCase()!==key)return db.collection('usernames').doc(old.toLowerCase()).delete().catch(function(){})})
      .then(function(){cache.pl=null;PP.toast(old+' s\'appelle maintenant '+n,'ok');done()})
      .catch(function(e){PP.toast((e&&e.message)||'Impossible','warn')})}
  function banToggle(uid,n,is,done){var db=C.db;if(is){db.collection('banned').doc(uid).delete().then(function(){cache.pl=null;PP.toast('Débanni','ok');done()}).catch(function(e){PP.toast(C.msg(e),'warn')});return}
    var why=prompt('Bannir '+n+' ? Raison (facultatif) :','');if(why===null)return;db.collection('banned').doc(uid).set({why:why.slice(0,120),t:Date.now(),name:n}).then(function(){cache.pl=null;PP.toast(n+' est banni','ok');done()}).catch(function(e){PP.toast(C.msg(e),'warn')})}

  /* ---------- Salons ---------- */
  function rooms(){var db=C.db,now=Date.now();
    Promise.all([db.collection('roomlog').orderBy('t','desc').limit(200).get(),db.collection('rooms').where('t','>',now-60000).get(),db.collection('presence').where('t','>',now-130000).get()]).then(function(r){
      if(tab!=='rooms')return;
      var log=[],dir=[],pres=[];r[0].forEach(function(d){log.push(d.data())});r[1].forEach(function(d){dir.push(d.data())});r[2].forEach(function(d){pres.push(d.data())});
      var cP=can('players');
      var h='<div class="ad-grid"><div class="panel ad-wide"><div class="acc-h"><b>Ouverts maintenant</b></div>'+openRooms(dir,pres)+'</div>';
      h+='<div class="panel ad-wide"><div class="acc-h"><b>Derniers salons créés</b><span class="muted">'+log.length+' (suivis depuis le 29/11/2026)</span></div><ul class="ad-list ad-long">'+(log.map(function(x){return '<li'+(cP&&x.pid?' class="ad-click" data-pid="'+esc(x.pid)+'"':'')+'><b>'+esc(x.name||('Salon '+x.code))+'</b><span>'+esc(x.code)+' · créé par '+esc(x.host||'?')+' · '+when(x.t)+'</span><i>'+esc(VIS[x.vis]||x.vis||'')+'</i></li>'}).join('')||'<li class="muted">Aucun salon enregistré pour l\'instant.</li>')+'</ul></div></div>';
      box.querySelector('.ad-body').innerHTML=h;wirePids(box);wireJoin(box);
    }).catch(fail)}

  /* ---------- Messages (page Soutenir) : la liste et les réglages sont dans soutien.js ---------- */
  function msgs(){var b=box.querySelector('.ad-body');if(PP.soutien)PP.soutien.adminTab(b,{fiche:can('players'),wire:wirePids});else b.innerHTML='<p class="muted">Module indisponible.</p>'}

  /* ---------- Admins et permissions ---------- */
  function admins(){var db=C.db;
    db.collection('admins').get().then(function(s){if(tab!=='admins')return;var l=[];s.forEach(function(d){var x=d.data();x.uid=d.id;l.push(x)});
      var h='<div class="panel ad-wide"><div class="acc-h"><b>Admins</b><span class="muted">Le propriétaire a tous les droits et ne peut pas être retiré</span></div><ul class="ad-list ad-adm"><li><b>Propriétaire</b><span>Anis · tous les droits</span><i>★</i></li>'+
        l.map(function(a){var self=C.user&&a.uid===C.user.uid;return '<li class="ad-arow"><div class="ad-an"><b>'+esc(a.name||a.uid)+'</b><span>'+esc(a.role||'Admin')+(a.by?' · ajouté par '+esc(a.by):'')+(a.t?' · '+when(a.t):'')+'</span></div><div class="ad-perms">'+PERMS.map(function(p){return '<label><input type="checkbox" data-u="'+a.uid+'" data-p="'+p[0]+'"'+((a.perms||{})[p[0]]?' checked':'')+(self?' disabled':'')+'> '+esc(p[1])+'</label>'}).join('')+'</div>'+(self?'':'<button type="button" class="mini red" data-rm="'+a.uid+'" data-n="'+esc(a.name||'')+'">Retirer</button>')+'</li>'}).join('')+'</ul>'+
        '<div class="ad-add"><input id="ad-new" placeholder="Pseudo du compte à ajouter" autocomplete="off" maxlength="14"><button type="button" class="primary" id="ad-add">Ajouter comme admin</button></div><p class="muted">Un nouvel admin peut d\'abord voir les statistiques et les joueurs. Coche ensuite ce qu\'il a le droit de faire en plus. Il doit avoir confirmé son adresse mail.</p></div>';
      box.querySelector('.ad-body').innerHTML=h;
      box.querySelectorAll('[data-p]').forEach(function(c){c.onchange=function(){var o={};o['perms.'+c.dataset.p]=c.checked;db.collection('admins').doc(c.dataset.u).update(o).then(function(){PP.toast('Permission mise à jour','ok')}).catch(function(e){c.checked=!c.checked;PP.toast(C.msg(e),'warn')})}});
      box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){if(!confirm('Retirer '+(b.dataset.n||'cet admin')+' des admins ?'))return;db.collection('admins').doc(b.dataset.rm).delete().then(function(){PP.toast('Admin retiré','ok');syncAdm();admins()}).catch(function(e){PP.toast(C.msg(e),'warn')})}});
      $('ad-add').onclick=function(){var n=$('ad-new').value.trim();if(!n)return;
        db.collection('usernames').doc(n.toLowerCase()).get().then(function(d){if(!d.exists)throw {message:'Aucun compte ne s\'appelle '+n};var u=d.data();
          return db.collection('admins').doc(u.uid).set({name:u.name||n,role:'Admin',perms:{stats:true,players:true},by:C.name||'',t:Date.now()})})
          .then(function(){PP.toast(n+' est maintenant admin','ok');syncAdm();admins()}).catch(function(e){PP.toast((e&&e.message)||C.msg(e),'warn')})};
    }).catch(fail)}

  /* ---------- Jeux finis : une case par jeu, cochée quand il est jouable à 100 % ----------
     La liste (noms, images) est lue dans les tuiles de l'accueil : elle suit donc les jeux ajoutés, retirés ou renommés.
     Les cases sont rangées dans config/site.fini = {idDuJeu: date}, partagées entre tous les appareils. */
  var dFilt='all',dQ='';
  function plain(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
  function done(){var ref=C.db.collection('config').doc('site'),edit=me.owner||can('block');
    ref.get().then(function(d){if(tab!=='done')return;
      var fini=(d.exists&&d.data().fini)||{},list=[];
      document.querySelectorAll('#tiles .row-game[data-go]').forEach(function(r){var n=r.querySelector('.rg-name'),im=r.querySelector('.rg-img');list.push({id:r.dataset.go,n:n?n.textContent:r.dataset.go,img:im?im.getAttribute('src'):''})});
      function info(id){return fini[id]?'Fini le '+new Date(fini[id]).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'À finir'}
      box.querySelector('.ad-body').innerHTML='<div class="ad-sec"><b>Jeux finis à 100 %</b><span class="muted">'+(edit?'coche un jeu quand il n\'a plus de bug et qu\'il est propre et jouable à 100 %':'lecture seule')+'</span></div>'+
        '<div class="dn-prog"><span class="ad-bt"><i id="dn-bar"></i></span><b id="dn-n" aria-live="polite"></b></div><input id="dn-q" type="search" placeholder="Chercher un jeu…" aria-label="Chercher un jeu" autocomplete="off" value="'+esc(dQ)+'"><div class="ad-filt" id="dn-f"></div>'+
        '<div class="dn-list">'+list.map(function(g){return '<label class="dn'+(edit?'':' ro')+'" data-g="'+esc(g.id)+'">'+(g.img?'<img src="'+esc(g.img)+'" alt="" loading="lazy" decoding="async">':'<span class="dn-noimg"></span>')+'<span class="dn-t"><b>'+esc(g.n)+'</b><small></small></span><input type="checkbox" aria-label="'+esc(g.n)+' : fini à 100 %"'+(edit?'':' disabled')+'></label>'}).join('')+'</div><p class="muted" id="dn-empty" hidden></p>';
      var rows=box.querySelectorAll('.dn');
      function paint(){var n=0,vis=0,s=plain(dQ);list.forEach(function(g,i){var el=rows[i],ok=!!fini[g.id];if(ok)n++;
          el.classList.toggle('ok',ok);el.querySelector('input').checked=ok;el.querySelector('small').textContent=info(g.id);
          el.hidden=(dFilt==='ok'?!ok:dFilt==='todo'?ok:false)||(!!s&&plain(g.n).indexOf(s)<0);if(!el.hidden)vis++});
        $('dn-bar').style.width=(list.length?n/list.length*100:0)+'%';$('dn-n').textContent=n+' / '+list.length;
        $('dn-empty').hidden=vis>0;$('dn-empty').textContent=s?'Aucun jeu trouvé.':dFilt==='ok'?'Aucun jeu fini pour l\'instant.':'Tous les jeux sont finis !';
        $('dn-f').innerHTML=[['all','Tous',list.length],['todo','À finir',list.length-n],['ok','Finis',n]].map(function(f){return '<button type="button" class="mini '+(dFilt===f[0]?'primary':'ghost')+'" data-df="'+f[0]+'">'+f[1]+' <small>'+f[2]+'</small></button>'}).join('');
        $('dn-f').querySelectorAll('[data-df]').forEach(function(b){b.onclick=function(){dFilt=b.dataset.df;paint()}})}
      list.forEach(function(g,i){var c=rows[i].querySelector('input');c.onchange=function(){var old=fini[g.id],on=c.checked,o={};
        if(on)fini[g.id]=Date.now();else delete fini[g.id];
        o[g.id]=on?fini[g.id]:C.FV.delete();c.disabled=true;
        /* la case suit tout de suite ; si Firestore refuse, elle revient comme avant */
        rows[i].classList.toggle('ok',on);rows[i].querySelector('small').textContent='Enregistrement…';
        ref.set({fini:o},{merge:true}).then(function(){PP.toast(g.n+(on?' : fini à 100 %':' : à finir'),'ok')},function(e){if(old)fini[g.id]=old;else delete fini[g.id];PP.toast('Pas enregistré : '+C.msg(e),'warn')})
          .then(function(){c.disabled=false;if(tab==='done'&&document.contains(c))paint()})}});
      $('dn-q').oninput=function(){dQ=this.value;paint()};
      paint();
    }).catch(fail)}

  /* ---------- Nouveautés : mini rapport de chaque mise à jour ----------
     Source : nouveautes/journal.json (une entrée par publication, voir nouveautes/LISEZMOI.md).
     En plus, les derniers envois GitHub plus récents que la dernière entrée sont montrés « sans fiche »,
     pour qu'une mise à jour oubliée apparaisse quand même. */
  var GH_WHO={anismk077:'Anis',anis:'Anis',lugane14:'Lugane',lugane:'Lugane',mateya:'Mateya',claude:'Claude'};
  function parisStr(iso){try{var f=new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date(iso)),o={};f.forEach(function(x){o[x.type]=x.value});return o.year+'-'+o.month+'-'+o.day+' '+(o.hour==='24'?'00':o.hour)+':'+o.minute}catch(e){return String(iso).slice(0,16).replace('T',' ')}}
  function newsDay(s){var d=new Date(s.slice(0,10)+'T12:00:00'),t=new Date(),y=new Date();y.setDate(t.getDate()-1);
    if(d.toDateString()===t.toDateString())return 'Aujourd\'hui';if(d.toDateString()===y.toDateString())return 'Hier';
    return d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}
  function news(){var b=box.querySelector('.ad-body');
    var j=cache.news&&Date.now()-cache.news.t<60000?Promise.resolve(cache.news):fetch('nouveautes/journal.json?t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('journal introuvable');return r.json()}).then(function(d){
      var gh=fetch('https://api.github.com/repos/Anismk077/pixel-pause/commits?per_page=20').then(function(r){return r.ok?r.json():[]}).catch(function(){return []});
      return gh.then(function(c){cache.news={t:Date.now(),l:d.entrees||[],gh:Array.isArray(c)?c:[]};return cache.news})});
    j.then(function(d){if(tab!=='news')return;
      var l=d.l.slice(),known={},newest='';l.forEach(function(e){String(e.commit||'').split(/[\s,]+/).forEach(function(h){if(h)known[h.slice(0,7)]=1});if(e.date>newest)newest=e.date});
      /* une entrée publiée avec son envoi n'a pas encore l'identifiant du commit : on considère couverts les envois des 20 min qui suivent */
      if(newest){var nd=new Date(newest.replace(' ','T')+':00');nd.setMinutes(nd.getMinutes()+20);newest=nd.getFullYear()+'-'+('0'+(nd.getMonth()+1)).slice(-2)+'-'+('0'+nd.getDate()).slice(-2)+' '+('0'+nd.getHours()).slice(-2)+':'+('0'+nd.getMinutes()).slice(-2)}
      d.gh.forEach(function(c){var sha=(c.sha||'').slice(0,7),dt=parisStr(c.commit&&c.commit.author&&c.commit.author.date);if(!sha||known[sha]||dt<=newest)return;
        var a=(c.author&&c.author.login)||(c.commit.author&&c.commit.author.name)||'?';
        l.push({date:dt,quoi:String(c.commit.message||'').split('\n')[0],qui:GH_WHO[String(a).toLowerCase()]||a,capture:'',commit:sha,brut:1})});
      l.sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0});
      if(!l.length){b.innerHTML='<div class="panel"><p class="muted">Pas encore de nouveautés.</p></div>';return}
      var h='<div class="ad-sec"><b>Nouveautés</b><span class="muted">un mini rapport à chaque mise à jour du site · '+l.length+' mises à jour</span></div>',last='';
      l.forEach(function(e,i){var dy=e.date.slice(0,10);if(dy!==last){if(last)h+='</div>';last=dy;h+='<h4 class="nw-day">'+esc(newsDay(e.date))+'</h4><div class="nw-list">'}
        var img=e.capture?'nouveautes/captures/'+encodeURIComponent(e.capture):'';
        h+='<article class="nw'+(e.brut?' nw-raw':'')+(img?'':' nw-noimg')+'" style="--d:'+Math.min(i,12)*30+'ms">'+
          (img?'<a class="nw-img" href="'+img+'" target="_blank" rel="noopener"><img src="'+img+'" alt="" loading="lazy"></a>':'')+
          '<div class="nw-txt"><p>'+esc(e.quoi||'')+'</p><span class="nw-meta"><b>'+esc(e.qui||'?')+'</b>'+(e.avec?' avec '+esc(e.avec):'')+' · '+esc(e.date.slice(11,16))+
          (e.commit?' · <a href="https://github.com/Anismk077/pixel-pause/commit/'+esc(String(e.commit).split(/[\s,]+/)[0])+'" target="_blank" rel="noopener">'+esc(String(e.commit).split(/[\s,]+/)[0])+'</a>':'')+
          (e.brut?' · <i>sans fiche</i>':'')+'</span></div></article>'});
      b.innerHTML=h+'</div>';
    }).catch(fail)}

  PP.games.admin={open:function(){render();clearInterval(timer);timer=setInterval(function(){if(PP.cur()==='admin'&&tab==='home'&&!document.hidden)render()},60000)},close:function(){clearInterval(timer)}};
})();

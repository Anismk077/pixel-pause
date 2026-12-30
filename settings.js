/* Pixel Pause — Paramètres (langue, son, souris, graphismes, touches), traduction français / anglais,
   et avis des joueurs (étoiles) qui classent les jeux de l'accueil. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc,SET=PP.settings;

  /* ================= Langue ================= */
  /* le dictionnaire et la traduction sont dans langue.js */
  var L10N=window.PP_LANGUE||{lang:'fr',t:function(s){return s},xl:{}},LANG=L10N.lang,XL=L10N.xl;
  PP.lang=LANG;PP.t=L10N.t;

  /* nombre de jeux de l'accueil, compté automatiquement */
  (function(){var p=document.querySelector('.mast-side p'),n=document.querySelectorAll('#tiles .row-game').length;if(!p||!n)return;
    p.textContent=XL[LANG]&&XL[LANG].home?n+XL[LANG].home:LANG==='en'?n+' little games to play right in your browser. Solo, on one keyboard, or everyone on their own phone with a code.':n+' petits jeux à lancer dans le navigateur. Seul, sur un même clavier, ou chacun sur son téléphone avec un code.'})();

  /* ================= Page Paramètres ================= */
  var ACT=[['fwd','Avancer'],['back','Reculer'],['left','Gauche'],['right','Droite'],['jump','Sauter'],['sprint','Courir'],['slide','Glisser'],['reload','Recharger'],['use','Ouvrir / acheter'],['next','Arme suivante'],['prev','Arme précédente'],['map','Grande carte']];
  var layout=null;try{if(navigator.keyboard&&navigator.keyboard.getLayoutMap)navigator.keyboard.getLayoutMap().then(function(m){layout=m;if(PP.cur()==='settings')render()})}catch(e){}
  var AZ=/^fr/i.test(navigator.language||'')&&!/Mac/.test('')?{KeyQ:'A',KeyW:'Z',KeyA:'Q',KeyZ:'W',Semicolon:'M',KeyM:'M'}:{};
  function keyLabel(c){if(!c)return '—';var sp={Space:LANG!=='fr'?'Space':'Espace',ShiftLeft:LANG!=='fr'?'Left Shift':'Maj gauche',ShiftRight:LANG!=='fr'?'Right Shift':'Maj droite',ControlLeft:'Ctrl',ControlRight:'Ctrl',AltLeft:'Alt',AltRight:'Alt Gr',Tab:'Tab',CapsLock:LANG!=='fr'?'Caps':'Verr. maj',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:LANG!=='fr'?'Enter':'Entrée',Backspace:'⌫',MetaLeft:'⌘',MetaRight:'⌘'};
    if(sp[c])return sp[c];if(c==='KeyM')return 'M';if(layout&&layout.get(c))return layout.get(c).toUpperCase();if(AZ[c])return AZ[c];if(/^Key/.test(c))return c.slice(3);if(/^Digit/.test(c))return c.slice(5);if(/^Numpad/.test(c))return 'Pavé '+c.slice(6);return c}
  var listening=null;
  function binds(){return PP.fpsBinds?PP.fpsBinds.get():{}}
  function setBind(a,code){var b=Object.assign({},binds()),old=b[a];Object.keys(b).forEach(function(k){if(k!==a&&b[k]===code)b[k]=old});b[a]=code;PP.setSetting('binds',b)}
  function syncPauseOv(){document.querySelectorAll('.pause-ov [data-set]').forEach(function(i){var k=i.dataset.set;if(i.type==='checkbox')i.checked=!!SET[k];else i.value=SET[k]});document.querySelectorAll('.pause-ov [data-val]').forEach(function(e){var k=e.dataset.val,v=SET[k];e.textContent=k==='fov'?v+'°':v+' %'})}
  function rng(k,l,min,max,step,unit){return '<label class="st-row"><span>'+PP.t(l)+'</span><input type="range" data-st="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+SET[k]+'"><em>'+SET[k]+unit+'</em></label>'}
  function chk(k,l){return '<label class="st-row chk"><span>'+PP.t(l)+'</span><input type="checkbox" data-st="'+k+'"'+(SET[k]?' checked':'')+'><em></em></label>'}
  function render(){
    var box=$('set-box');if(!box)return;var b=binds();
    /* v2 : page rangée en sections avec un sommaire (à gauche sur PC, en haut sur téléphone) */
    function sec(id,t,sub,body){return '<section class="panel st2-sec" id="st-'+id+'"><div class="st2-h"><h3 class="t">'+PP.t(t)+'</h3>'+(sub?'<p class="muted">'+sub+'</p>':'')+'</div><div class="st2-b">'+body+'</div></section>'}
    var NAV=[['son','Son'],['vue','Souris et vue'],['gfx','Graphismes'],['lang','Langue'],['keys','Touches de Zone Morte']];
    var h='<p class="lead">'+PP.t('Tes réglages sont gardés dans ce navigateur (et en ligne si tu es connecté).')+'</p><div class="st2"><nav class="st2-nav" aria-label="Sections">'+NAV.map(function(n,i){return '<a href="#st-'+n[0]+'" data-stnav="'+n[0]+'"'+(i?'':' class="on"')+'>'+PP.t(n[1])+'</a>'}).join('')+'</nav><div class="st2-main">';
    h+=sec('son','Son','','<label class="st-row chk"><span>'+PP.t('Son')+'</span><input type="checkbox" data-mute'+(PP.sfx.muted?'':' checked')+'><em></em></label>'+rng('vol','Volume',0,100,5,' %'));
    h+=sec('vue','Souris et vue','',rng('sens','Sensibilité souris',30,250,5,' %')+rng('fov','Champ de vision (3D)',60,100,1,'°')+chk('invY','Inverser la souris (haut/bas)')+chk('zHp','Zone Morte : afficher la vie des ennemis')+'<label class="st-row"><span>'+PP.t('Caméra du Foot 2v2')+'</span><select data-st="footCam">'+(PP.footCams||[['tv','Télé']]).map(function(c){return '<option value="'+c[0]+'">'+esc(PP.t(c[1]))+'</option>'}).join('')+'</select><em></em></label>');
    h+=sec('gfx','Graphismes','','<label class="st-row"><span>'+PP.t('Qualité (3D)')+'</span><select data-st="q"><option value="auto">Auto</option><option value="haute">'+PP.t('Haute')+'</option><option value="basse">'+PP.t('Basse (plus fluide)')+'</option></select><em></em></label>'+chk('fpsMeter','Afficher les images par seconde'));
    h+=sec('lang','Langue',PP.t('La page se recharge pour changer de langue.'),'<div class="st-lang">'+[['fr','Français'],['en','English']].concat(Object.keys(XL).map(function(k){return [k,XL[k].n]})).map(function(l){return '<button type="button" class="mode'+(LANG===l[0]?' on':'')+'" data-lang="'+l[0]+'"><b>'+l[1]+'</b><span>'+l[0].toUpperCase()+'</span></button>'}).join('')+'</div>');
    h+=sec('keys','Touches de Zone Morte',PP.t('Clique sur une touche, puis appuie sur la nouvelle.')+' '+PP.t('Les armes se choisissent aussi avec 1 à 4 et la molette.'),'<div class="st-kgrid">'+
      ACT.map(function(a){return '<div class="st-k"><span>'+PP.t(a[1])+'</span><button type="button" class="st-key'+(listening===a[0]?' wait':'')+'" data-bind="'+a[0]+'">'+(listening===a[0]?PP.t('Appuie sur une touche…'):esc(keyLabel(b[a[0]])))+'</button></div>'}).join('')+
      '</div><button type="button" class="ghost st2-reset" id="st-reset">'+PP.t('Remettre par défaut')+'</button>');
    h+='</div></div>';
    box.innerHTML=h;
    box.querySelectorAll('select[data-st]').forEach(function(sel){var v=SET[sel.dataset.st];if(v!=null)sel.value=v});
    box.querySelectorAll('[data-st]').forEach(function(i){var k=i.dataset.st;function upd(){var v=i.type==='checkbox'?i.checked:i.type==='range'?+i.value:i.value;PP.setSetting(k,v);var em=i.parentNode.querySelector('em');if(em&&i.type==='range')em.textContent=v+(k==='fov'?'°':' %');syncPauseOv()}i.addEventListener('input',upd);i.addEventListener('change',upd)});
    box.querySelectorAll('[data-stnav]').forEach(function(a){a.onclick=function(e){e.preventDefault();var t=$('st-'+a.dataset.stnav);if(!t)return;var hd=document.querySelector('body>header');window.scrollTo({top:t.getBoundingClientRect().top+scrollY-((hd?hd.offsetHeight:0)+14),behavior:'smooth'});box.querySelectorAll('[data-stnav]').forEach(function(x){x.classList.toggle('on',x===a)})}});
    box.querySelectorAll('[data-lang]').forEach(function(x){x.onclick=function(){var l=x.dataset.lang;if(l===LANG)return;try{localStorage.setItem('pp-lang',l)}catch(e){}location.hash='settings';location.reload()}});
    box.querySelectorAll('[data-bind]').forEach(function(x){x.onclick=function(){listening=listening===x.dataset.bind?null:x.dataset.bind;render()}});
    $('st-reset').onclick=function(){PP.setSetting('binds',{});listening=null;render();PP.toast(PP.t('Remettre par défaut'),'ok')};
  }
  document.addEventListener('keydown',function(e){if(!listening||PP.cur()!=='settings')return;e.preventDefault();e.stopImmediatePropagation();if(e.key!=='Escape'&&e.code)setBind(listening,e.code);listening=null;render()},true);
  document.addEventListener('click',function(e){if(e.target.closest('[data-mute]')&&PP.cur()==='settings')setTimeout(render,0)});
  PP.games.settings={open:function(){listening=null;render()},close:function(){listening=null}};

  /* ================= Avis des joueurs (étoiles) ================= */
  /* Il faut un compte pour noter. Les notes sont gardées en ligne quand les comptes en ligne sont activés,
     sinon dans ce navigateur (pour tous les comptes de cet appareil). Les jeux les mieux notés passent en haut. */
  var LK='pp-ratings',RT={},cloudRT=null;
  try{RT=JSON.parse(localStorage.getItem(LK))||{}}catch(e){RT={}}
  function me(){var c=PP.cloud;if(c&&c.user)return 'u:'+c.user.uid;var p=PP.profile();return p?'p:'+p:null}
  function data(){return cloudRT||RT}
  function stats(id){var r=data()[id]||{},v=Object.keys(r).map(function(k){return r[k]}).filter(function(x){return x>=1&&x<=5});var s=v.reduce(function(a,b){return a+b},0);return {n:v.length,avg:v.length?s/v.length:0,mine:me()?r[me()]||0:0}}
  function starsHtml(id){var st=stats(id),h='<span class="rg-rate" data-rate="'+id+'" title="'+(st.n?st.avg.toFixed(1)+' / 5':PP.t('pas encore noté'))+'"><span class="rg-stars">';
    for(var i=1;i<=5;i++){var fill=Math.max(0,Math.min(1,st.avg-(i-1)));h+='<i data-star="'+i+'" class="'+(st.mine>=i?'me':'')+'" style="--f:'+Math.round(fill*100)+'%">★</i>'}
    return h+'</span><small>'+(st.n?st.avg.toFixed(1).replace('.',LANG==='en'?'.':XL[LANG]?XL[LANG].dec:',')+' · '+st.n+' '+(XL[LANG]?XL[LANG].rev[st.n>1?1:0]:LANG==='en'?(st.n>1?'reviews':'review'):'avis'):PP.t('pas encore noté'))+'</small></span>'}
  var tiles=$('tiles'),order=null;
  function paint(){if(!tiles)return;var rows=[].slice.call(tiles.querySelectorAll('.row-game'));
    if(!order){order={};rows.forEach(function(r,i){order[r.dataset.go]=i})}
    rows.forEach(function(r){var id=r.dataset.go,old=r.querySelector('.rg-rate'),tmp=document.createElement('span');tmp.innerHTML=starsHtml(id);var nw=tmp.firstChild;if(old)r.replaceChild(nw,old);else{var nm=r.querySelector('.rg-name');nm.parentNode.insertBefore(nw,nm.nextSibling)}});
    rows.sort(function(a,b){var A=stats(a.dataset.go),Bs=stats(b.dataset.go);return (Bs.avg-A.avg)||(Bs.n-A.n)||(order[a.dataset.go]-order[b.dataset.go])});
    rows.forEach(function(r,i){tiles.appendChild(r);var n=r.querySelector('.rg-n');if(n)n.textContent=(i<9?'0':'')+(i+1)});
    var lb=$('rate-note');if(!lb){lb=document.createElement('p');lb.id='rate-note';lb.className='rate-note';tiles.parentNode.insertBefore(lb,tiles)}lb.textContent=PP.t('Classés par note des joueurs');}
  function rate(id,n){var who=me();if(!who){PP.toast(PP.t('Crée un compte pour donner ton avis'),'warn');PP.go('account');return}
    RT[id]=RT[id]||{};RT[id][who]=n;try{localStorage.setItem(LK,JSON.stringify(RT))}catch(e){}
    if(PP.cloud&&PP.cloud.rate&&PP.cloud.user){PP.cloud.rate(id,n);if(cloudRT){cloudRT[id]=cloudRT[id]||{};cloudRT[id][who]=n}}
    PP.sfx.play('pickup');PP.toast(PP.t('Merci pour ta note !'),'ok');paint();
    var r=tiles.querySelector('[data-rate="'+id+'"]');if(r){r.classList.add('pop');setTimeout(function(){r.classList.remove('pop')},500)}}
  if(tiles){
    tiles.addEventListener('click',function(e){var s=e.target.closest('[data-star]');if(!s)return;e.preventDefault();e.stopPropagation();rate(s.closest('[data-rate]').dataset.rate,+s.dataset.star)},true);
    tiles.addEventListener('mousedown',function(e){if(e.target.closest('[data-star]'))e.stopPropagation()},true);
    paint();
    if(PP.cloud&&PP.cloud.on)PP.cloud.on(function(c){if(c.ratings&&!cloudRT)c.ratings(function(d){cloudRT=d;paint()});else paint()});
  }
  PP.ratings={paint:paint,stats:stats};
})();

/* Bandeau « nouvelle version » : le site vérifie s'il a été mis à jour et propose de recharger (évite de rester sur l'ancienne version en cache) */
(function(){
  function sig(t){return (t.match(/\.(?:js|css)\?v=[\d.]+/g)||[]).join('|')}
  var mine=null;
  function show(){if(document.getElementById('pp-update'))return;var b=document.createElement('button');b.id='pp-update';b.type='button';b.className='pp-update';b.textContent=(PP.t?PP.t('Nouvelle version disponible · Recharger'):'Nouvelle version disponible · Recharger');b.onclick=function(){location.href=location.pathname+'?u='+Date.now()+location.hash};document.body.appendChild(b)}
  function check(){if(mine===null)mine=sig(document.documentElement.innerHTML);if(!window.fetch||!mine)return;fetch(location.pathname+'?vcheck='+Date.now(),{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){var s=sig(t);if(s&&s!==mine)show()}).catch(function(){})}
  setTimeout(check,5000);setInterval(check,120000);
})();

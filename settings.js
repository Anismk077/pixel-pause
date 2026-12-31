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
    p.textContent=XL[LANG]&&XL[LANG].home?n+XL[LANG].home:LANG==='en'?n+' free games right in your browser, nothing to install. Solo, on one keyboard, or with friends using a code.':n+' jeux gratuits dans ton navigateur, sans rien installer. Seul, sur le même clavier, ou entre potes avec un code.'})();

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
  /* toutes les rubriques sur une page ; un réglage changé met à jour sa ligne, jamais toute la page */
  var IC={son:'M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12',vue:'M12 3a6 6 0 0 1 6 6v6a6 6 0 0 1-12 0V9a6 6 0 0 1 6-6zM12 7v4',gfx:'M3 5h18v11H3zM8 20h8M12 16v4',lang:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',keys:'M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8'};
  var NAV=[['son','Son'],['vue','Souris et vue'],['gfx','Graphismes'],['lang','Langue'],['keys','Touches de Zone Morte']];
  function lig(l,d,c,cls){return '<label class="se-l '+(cls||'')+'"><span><b>'+PP.t(l)+'</b>'+(d?'<small>'+PP.t(d)+'</small>':'')+'</span>'+c+'</label>'}
  function unite(k){return k==='fov'?'°':' %'}
  function plein(i){i.style.setProperty('--p',(i.value-i.min)/(i.max-i.min)*100+'%')}
  function rng(k,l,min,max,step,d){return lig(l,d,'<span class="se-r"><input type="range" data-st="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+SET[k]+'"><em>'+SET[k]+unite(k)+'</em></span>')}
  function chk(k,l,d){return lig(l,d,'<input type="checkbox" class="se-c" data-st="'+k+'"'+(SET[k]?' checked':'')+'>','c')}
  function seg(k,l,d,o){return '<div class="se-l"><span><b>'+PP.t(l)+'</b>'+(d?'<small>'+PP.t(d)+'</small>':'')+'</span><div class="se-s" role="group" aria-label="'+esc(PP.t(l))+'">'+o.map(function(x){var on=(SET[k]||o[0][0])===x[0];return '<button type="button" data-seg="'+k+'" data-v="'+x[0]+'" aria-pressed="'+on+'">'+esc(PP.t(x[1]))+'</button>'}).join('')+'</div></div>'}
  function touches(){var b=binds();return ACT.map(function(a){var w=listening===a[0];return '<button type="button" class="se-k'+(w?' wait':'')+'" data-bind="'+a[0]+'"><span>'+PP.t(a[1])+'</span><kbd>'+(w?PP.t('Appuie sur une touche…'):esc(keyLabel(b[a[0]])))+'</kbd></button>'}).join('')}
  function corps(tab){
    if(tab==='son')return lig('Son','Bruitages et musique de tous les jeux','<input type="checkbox" class="se-c" data-mute'+(PP.sfx.muted?'':' checked')+'>','c')+rng('vol','Volume',0,100,5);
    if(tab==='vue')return rng('sens','Sensibilité souris',30,250,5,'Plus haut, la vue tourne plus vite')+rng('fov','Champ de vision (3D)',60,100,1,'Plus haut, tu vois plus large')+chk('invY','Inverser la souris (haut/bas)')+chk('zHp','Zone Morte : afficher la vie des ennemis')+
      '<div class="se-l"><span><b>'+PP.t('Caméra du Foot 2v2')+'</b></span><select data-st="footCam">'+(PP.footCams||[['tv','Télé']]).map(function(c){return '<option value="'+c[0]+'"'+(SET.footCam===c[0]?' selected':'')+'>'+esc(PP.t(c[1]))+'</option>'}).join('')+'</select></div>';
    if(tab==='gfx')return seg('q','Qualité (3D)','Si un jeu rame, choisis Basse',[['auto','Auto'],['haute','Haute'],['basse','Basse']])+chk('anim','Animations du site','Transitions entre les pages, vidéos au passage de la souris')+chk('fpsMeter','Afficher les images par seconde');
    if(tab==='lang')return '<div class="se-g">'+[['fr','Français'],['en','English']].concat(Object.keys(XL).map(function(k){return [k,XL[k].n]})).map(function(l){return '<button type="button" class="se-o" data-lang="'+l[0]+'" lang="'+l[0]+'" translate="no" aria-pressed="'+(LANG===l[0])+'"><b>'+l[1]+'</b><small>'+l[0].toUpperCase()+'</small></button>'}).join('')+'</div><p class="se-n">'+PP.t('La page se recharge pour changer de langue.')+'</p>';
    return '<p class="se-n">'+PP.t('Clique sur une touche, puis appuie sur la nouvelle.')+' '+PP.t('Les armes se choisissent aussi avec 1 à 4 et la molette.')+'</p><div class="se-ks">'+touches()+'</div><button type="button" class="ghost" id="st-reset">'+PP.t('Remettre par défaut')+'</button>'}
  function render(){
    var box=$('set-box');if(!box)return;
    if(!box.firstChild){
      box.innerHTML='<div class="se"><nav class="se-nav" aria-label="'+esc(PP.t('Paramètres'))+'">'+NAV.map(function(n){return '<button type="button" data-se="'+n[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+IC[n[0]]+'"/></svg><span>'+PP.t(n[1])+'</span></button>'}).join('')+'</nav><div class="se-tout">'+NAV.map(function(n){return '<section class="se-m" id="se-'+n[0]+'"><h3>'+PP.t(n[1])+'</h3><div class="se-c0"></div></section>'}).join('')+'<p class="se-n">'+PP.t('Tes réglages sont gardés dans ce navigateur (et en ligne si tu es connecté).')+'</p></div></div>'}
    NAV.forEach(function(n){var c=$('se-'+n[0]).querySelector('.se-c0');c.innerHTML=corps(n[0]);c.querySelectorAll('input[type=range]').forEach(plein)});suit()}
  /* la rubrique visible est marquée dans le menu de gauche */
  function suit(){if(PP.cur()!=='settings'||!$('se-son'))return;var on=NAV[0][0];NAV.forEach(function(n){if($('se-'+n[0]).getBoundingClientRect().top<innerHeight*.35)on=n[0]});if(scrollY>40&&scrollY+innerHeight>document.documentElement.scrollHeight-60)on='keys';
    document.querySelectorAll('[data-se]').forEach(function(b){if(b.dataset.se===on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})}
  window.addEventListener('scroll',suit,{passive:true});
  function clavier(){var k=document.querySelector('.se-ks');if(k)k.innerHTML=touches()}
  (function(){var box=$('set-box');if(!box)return;
    function change(e){var i=e.target,k=i.dataset.st;if(!k)return;var v=i.type==='checkbox'?i.checked:i.type==='range'?+i.value:i.value;
      if(i.type==='range'){plein(i);i.parentNode.querySelector('em').textContent=v+unite(k)}
      if(SET[k]===v)return;PP.setSetting(k,v);syncPauseOv()}
    box.addEventListener('input',change);box.addEventListener('change',change);
    box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
      if(d.se)$('se-'+d.se).scrollIntoView({behavior:document.documentElement.classList.contains('pp-anim')?'smooth':'auto',block:'start'});
      else if(d.seg){PP.setSetting(d.seg,d.v);syncPauseOv();b.parentNode.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})}
      else if(d.lang){if(d.lang===LANG)return;try{localStorage.setItem('pp-lang',d.lang)}catch(x){}location.hash='settings';location.reload()}
      else if(d.bind){listening=listening===d.bind?null:d.bind;clavier()}
      else if(b.id==='st-reset'){PP.setSetting('binds',{});listening=null;clavier();PP.toast(PP.t('Touches remises par défaut'),'ok')}})})();
  document.addEventListener('keydown',function(e){if(!listening||PP.cur()!=='settings')return;e.preventDefault();e.stopImmediatePropagation();if(e.key!=='Escape'&&e.code)setBind(listening,e.code);listening=null;clavier()},true);
  PP.games.settings={open:function(){listening=null;render()},close:function(){listening=null}};

  /* ================= Avis des joueurs (étoiles) ================= */
  /* Il faut un compte pour noter. Les notes sont gardées en ligne quand les comptes en ligne sont activés,
     sinon dans ce navigateur (pour tous les comptes de cet appareil). Les jeux les mieux notés passent en haut. */
  var LK='pp-ratings',RT={},cloudRT=null;
  try{RT=JSON.parse(localStorage.getItem(LK))||{}}catch(e){RT={}}
  function me(){var c=PP.cloud;if(c&&c.user)return 'u:'+c.user.uid;var p=PP.profile();return p?'p:'+p:null}
  function data(){return cloudRT||RT}
  function stats(id){var r=data()[id]||{},v=Object.keys(r).map(function(k){return r[k]}).filter(function(x){return x>=1&&x<=5});var s=v.reduce(function(a,b){return a+b},0);return {n:v.length,avg:v.length?s/v.length:0,mine:me()?r[me()]||0:0}}
  function starsHtml(id){var st=stats(id),h='<span class="rg-rate'+(st.n?'':' nul')+'" data-rate="'+id+'" title="'+(st.n?st.avg.toFixed(1)+' / 5':PP.t('pas encore noté'))+'"><span class="rg-stars">';
    for(var i=1;i<=5;i++){var fill=Math.max(0,Math.min(1,st.avg-(i-1)));h+='<i data-star="'+i+'" class="'+(st.mine>=i?'me':'')+'" style="--f:'+Math.round(fill*100)+'%">★</i>'}
    return h+'</span><small>'+(st.n?st.avg.toFixed(1).replace('.',LANG==='en'?'.':XL[LANG]?XL[LANG].dec:',')+' · '+st.n+' '+(XL[LANG]?XL[LANG].rev[st.n>1?1:0]:LANG==='en'?(st.n>1?'reviews':'review'):'avis'):PP.t('pas encore noté'))+'</small></span>'}
  var tiles=$('tiles'),order=null;
  function paint(){if(!tiles)return;var rows=[].slice.call(tiles.querySelectorAll('.row-game'));
    if(!order){order={};rows.forEach(function(r,i){order[r.dataset.go]=i})}
    rows.forEach(function(r){var id=r.dataset.go,old=r.querySelector('.rg-rate'),tmp=document.createElement('span');tmp.innerHTML=starsHtml(id);var nw=tmp.firstChild;if(old)r.replaceChild(nw,old);else{var nm=r.querySelector('.rg-name');nm.parentNode.insertBefore(nw,nm.nextSibling)}});
    rows.sort(function(a,b){var A=stats(a.dataset.go),Bs=stats(b.dataset.go);return (Bs.avg-A.avg)||(Bs.n-A.n)||(order[a.dataset.go]-order[b.dataset.go])});
    rows.forEach(function(r,i){tiles.appendChild(r);var n=r.querySelector('.rg-n');if(n)n.textContent=(i<9?'0':'')+(i+1)});
    try{document.dispatchEvent(new CustomEvent('pp-notes'))}catch(e){}}
  function rate(id,n){var who=me();if(!who){PP.toast(PP.t('Crée un compte pour donner ton avis'),'warn');PP.go('account');return}
    RT[id]=RT[id]||{};RT[id][who]=n;try{localStorage.setItem(LK,JSON.stringify(RT))}catch(e){}
    if(PP.cloud&&PP.cloud.rate&&PP.cloud.user){PP.cloud.rate(id,n);if(cloudRT){cloudRT[id]=cloudRT[id]||{};cloudRT[id][who]=n}}
    PP.sfx.play('pickup');PP.toast(PP.t('Merci pour ta note !'),'ok');paint();
    try{document.dispatchEvent(new CustomEvent('pp-note',{detail:id}))}catch(e){}
    var r=document.querySelector('.jeu-note [data-rate="'+id+'"]')||tiles.querySelector('[data-rate="'+id+'"]');if(r){r.classList.add('pop');setTimeout(function(){r.classList.remove('pop')},500)}}
  if(tiles){
    tiles.addEventListener('click',function(e){var s=e.target.closest('[data-star]');if(!s)return;e.preventDefault();e.stopPropagation();rate(s.closest('[data-rate]').dataset.rate,+s.dataset.star)},true);
    /* les étoiles sous chaque jeu (accueil.js) */
    document.addEventListener('click',function(e){var s=e.target.closest('.jeu-note [data-star]');if(s)rate(s.closest('[data-rate]').dataset.rate,+s.dataset.star)});
    tiles.addEventListener('mousedown',function(e){if(e.target.closest('[data-star]'))e.stopPropagation()},true);
    paint();
    if(PP.cloud&&PP.cloud.on)PP.cloud.on(function(c){if(c.ratings&&!cloudRT)c.ratings(function(d){cloudRT=d;paint()});else paint()});
  }
  PP.ratings={paint:paint,stats:stats,html:starsHtml};
})();

/* Bandeau « nouvelle version » : le site vérifie s'il a été mis à jour et propose de recharger (évite de rester sur l'ancienne version en cache) */
(function(){
  function sig(t){var o={};(t.match(/[\w-]+\.(?:js|css)\?v=[\d.]+/g)||[]).forEach(function(x){o[x]=1});return Object.keys(o).sort().join('|')}
  var mine=null;
  function show(){if(document.getElementById('pp-update'))return;var b=document.createElement('button');b.id='pp-update';b.type='button';b.className='pp-update';b.textContent=(PP.t?PP.t('Nouvelle version disponible · Recharger'):'Nouvelle version disponible · Recharger');b.onclick=function(){location.href=location.pathname+'?u='+Date.now()+location.hash};document.body.appendChild(b)}
  function check(){if(mine===null)mine=sig(document.documentElement.innerHTML);if(!window.fetch||!mine)return;fetch(location.pathname+'?vcheck='+Date.now(),{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){var s=sig(t);if(s&&s!==mine)show()}).catch(function(){})}
  setTimeout(check,5000);setInterval(check,120000);
})();

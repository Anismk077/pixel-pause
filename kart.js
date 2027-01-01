/* Pixel Pause — Pixel Kart (refait le 01/01/2027) : le parcours, les courses rapides, les mini-jeux, l'affichage et le salon.
   Règles et conduite : kart-moteur.js. Images 3D : kart-monde.js. Décors : kart-decor.js. Sons : kart-son.js. Menu et parcours : grilles.js.
   Une partie P = {S : la course (moteur), ph : 'carte' (annonce) | 'jeu' | 'finit', vues : les karts suivis (2 en écran partagé), L : le niveau, salon : le mode}.
   En salon, chacun conduit chez lui et envoie sa position ; le chef conduit les robots, élimine, compte les points et enchaîne les manches. */
(function(){
  'use strict';
  var X=PP_KART,Q=PP_GRILLES,So=PP_KART_SON,net=PP.net,esc=PP.esc,ID='kart',PM=6,NS=X.NS,P=null,HO=null,CC=null,A,D=null,TC={},LEG=!!window.PP_LEGER,fmt=function(s){s=Math.max(0,s);var m=Math.floor(s/60),r=(s-m*60).toFixed(2).replace('.',',');return m+':'+(s-m*60<10?'0':'')+r};
  var COL=[0xe2361b,0x2f7fe0,0xf3c623,0x1f9d5a,0x8a4bd8,0xff8a1e,0xf06fa8,0x2ec4c4];function hex(c){return '#'+('00000'+c.toString(16)).slice(-6)}
  var DIF=[{id:'easy',n:'Facile',c:'#1f9d5a',t:'Des robots tranquilles, pour apprendre à déraper',f:.1},{id:'mid',n:'Moyen',c:'#2b6fb8',t:'Ils connaissent le circuit et visent mieux',f:.34},{id:'hard',n:'Difficile',c:'#b8690c',t:'Ils dérapent dans tous les virages',f:.58},{id:'exp',n:'Expert',c:'#c42a12',t:'Une erreur, et ils passent tous devant',f:.86}];
  /* couleur et petit décor du parcours pour chaque terrain de X.TER */
  var DEC=[['#c0502c','ville'],['#1787a8','mer'],['#3f8f3a','foret'],['#b8780c','desert'],['#3f7fae','neige'],['#5b3fb0','nuit'],['#b0532a','desert'],['#c2468c','bonbon'],['#c8642c','mer'],['#a8701a','foret'],['#a5301c','volcan'],['#6a4a86','desert'],['#1f6f78','neige'],['#4d5a6c','ville'],['#a04a4a','desert'],['#7a4ab8','bonbon'],['#2f5a4a','foret'],['#33566e','mer'],['#8f1f12','volcan'],['#4a2ab0','nuit']];
  var PHR=['Ta première course','Attention aux crabes','Évite la boue','Des boules d\'herbe traversent la piste','Ça glisse sur la glace','Les néons s\'allument','Des rochers roulent sur la piste','Une piste en sucre','Le soleil se couche','Les feuilles tombent','Des flammes sortent du sol','Sous les étoiles','Une aurore dans le ciel','La pluie rend la piste glissante','Tout devient orange','La lune se lève','Il y a des fantômes','La tempête arrive','Le volcan explose','La piste flotte dans l\'espace'];
  var WO=X.TER.map(function(t,i){return {n:t.n,c:DEC[i][0],s:DEC[i][1],t:PHR[i]}}),NB=X.NN;
  var MO={course:'Course',duel:'Duel',chrono:'Contre la montre',pieces:'Chasse aux pièces',derive:'Concours de dérapage',elim:'Élimination',ballons:'Bataille de ballons',montre:'Sans fin'};
  function pl(n,a,b){return n+' '+(n>1?b||a+'s':a)}
  function rang(n){return n===1?'1er':n+'e'}
  /* les 120 niveaux : X.niveau compte à partir de 1, le parcours à partir de 0 */
  function niveau(n){var R=X.niveau(n+1),T=X.TER[R.t],L={num:n,i:n%PM,w:R.t,c:WO[R.t].c,R:R,boss:R.mode==='duel',n:R.mode==='duel'?T.b[0]:MO[R.mode]};
    if(R.mode==='course'){L.n=['La découverte','','Nouveau tracé','','La grande course'][R.j];L.but='Finis dans les 3 premiers, en '+pl(R.tours,'tour');L.e=['Finis 3e','Finis 2e','Finis premier']}
    else if(R.mode==='duel'){L.but='Bats '+T.b[0]+', '+(/[AEIOUÉÈH]/.test(T.n[0])?'l\'as':'l\'as')+' du terrain';L.e=['Gagne le duel','Gagne avec un peu d\'avance','Gagne avec beaucoup d\'avance']}
    else if(R.mode==='chrono'){L.but='Fais '+pl(R.tours,'tour')+' en moins de '+Q.duree(R.lim);L.e=R.et.slice().reverse().map(function(e){return 'Fais '+fmt(R.lim*e).replace(/,\d+$/,'')+' ou mieux'})}
    else if(R.mode==='pieces'){L.but='Ramasse '+Math.ceil(R.but*R.et[2])+' pièces en '+R.lim+' secondes';L.e=R.et.slice().reverse().map(function(e){return 'Ramasse '+Math.ceil(R.but*e)+' pièces'})}
    else if(R.mode==='derive'){L.but='Marque '+Math.ceil(R.but*R.et[2])+' points en dérapant';L.e=R.et.slice().reverse().map(function(e){return 'Marque '+Math.ceil(R.but*e)+' points'})}
    else if(R.mode==='elim'){L.but='Le dernier est éliminé, reste jusqu\'au bout';L.e=['Finis dans les 3 derniers en piste','Finis dans les 2 derniers en piste','Sois le dernier en piste']}
    else{L.but='Crève les ballons des autres, garde les tiens';L.e=['Finis 3e','Finis 2e','Finis premier']}
    return L}

  /* ---------- une partie ---------- */
  var NOMS=['Bidule','Zinzin','Boulon','Zigzag','Turbine','Cobalt','Octet','Titan','Méga-Bit','Rustine','Pépin','Vroum'];
  function melange(l,r){l=l.slice();for(var i=l.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),x=l[i];l[i]=l[j];l[j]=x}return l}
  function moiAv(){try{return PP.perso.get()}catch(e){return null}}
  function monSkin(){var K=PP.ktSkins,s=K&&K.equipped();return s&&K.get(s)?s:''}
  function skinDe(m){var l=PP.ktSkins?PP.ktSkins.list.filter(function(s){return s.m===m}):[];return l.length?l[0].id:''}
  /* o.hum : nombre de joueurs sur l'écran ; o.grille : pilotes imposés (salon, coupe) */
  function partie(R,o){var p={ph:'carte',ct:2,t:0,h:0,c:'#c0502c',titre:'',regle:'',live:true,nv:0,msg:[]};for(var k in o)p[k]=o[k];met(p,R,o&&o.grille);return p}
  function met(p,R,grille){var S=p.S=X.neuf(R),r=X.rng(R.d||Math.random()*1e6|0),hum=p.hum||1,i;S.ev=function(e,k,a,b){evt(p,e,k,a,b)};
    if(grille)grille.forEach(function(g,i){X.kart(S,Object.assign({coul:COL[i%8],num:i+1},g))});
    else{var n=Math.max(R.nb,hum),no=melange(NOMS,r),cl=melange(COL.slice(1),r),pl=[];for(i=0;i<n-hum;i++)pl.push({robot:1,f:Math.max(0,R.f-.1+.17*(i+1)/Math.max(1,n-hum)),n:no[i],coul:cl[(i+(hum>1?1:0))%7],av:PP_KART_M.aleat(r)});
      /* le joueur part au milieu de la grille, il doit remonter */
      if(R.mode==='duel'){var T=X.TER[R.t];pl=[{robot:1,f:R.f,n:T.b[0],coul:0x232026,av:PP_KART_M.aleat(X.rng(R.t*31+7)),skin:skinDe(T.b[1]),masse:1.5,boss:1}]}
      var gr=Math.min(pl.length,Math.floor(n/2)),hu=[];for(i=0;i<hum;i++)hu.push(p.live||p.robot?{hum:1,n:hum>1?'Joueur '+(i+1):'Toi',coul:i?0x2f7fe0:COL[0],av:i?PP_KART_M.aleat(r):moiAv(),skin:i?'':monSkin()}:{});var l=pl.slice(0,gr).concat(hu,pl.slice(gr));
      l.forEach(function(g,i){g.num=i+1;X.kart(S,g)})}
    p.moi=S.K.filter(function(k){return k.hum});if(!p.moi.length)p.moi=[S.K[0]];p.vues=p.moi.slice();p.v1=0;p.rt=p.ft=null;p.fait=0;
    S.K.forEach(function(k){k.v0=0});
    /* X.etoiles regarde le premier kart : on lui donne le joueur */
    return S}
  function etoilesDe(p){var S=p.S,k=p.moi[0],S2={R:S.R,P:S.P,t:S.t,K:[k].concat(S.K.filter(function(q){return q!==k}))};return X.etoiles(S2)}
  function vueDe(p,k){return p.vues.indexOf(k)}
  function dit(p,i,t,s,c){if(i<0)return;p.msg[i]={t:t,d:s||1.8,c:c||''}}
  function gros(p,i,t,c){if(i<0||!HU)return;var e=HU.j[i]&&HU.j[i].gr;if(!e)return;e.textContent=t;e.style.color=c||'';e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
  function pan(p,k){var v=p.vues[0];return v&&k?X.borne(((k.x-v.x)*Math.cos(v.h)-(k.z-v.z)*Math.sin(v.h))/18,-1,1):0}
  function loin(p,k){var v=p.vues[0];return v&&k?Math.max(0,1-Math.hypot(k.x-v.x,k.z-v.z)/55):1}

  /* ---------- tout ce qui arrive pendant la course ---------- */
  function evt(p,e,k,a,b){var S=p.S,i=k?vueDe(p,k):-1,moi=i>=0;if(D&&COUR===S)D.ev(e,k,a,b);if(p.salon)versSalon(p,e,k,a,b);if(!p.live||p!==P)return;
    if(e==='compte'){if(a>0){So.bip(a);if(HU)HU.j.forEach(function(h,j){gros(p,j,String(a))})}else{So.depart();HU&&HU.j.forEach(function(h,j){gros(p,j,'Partez !','#ffd23a')})}}
    else if(e==='depart'&&moi){dit(p,i,'Super départ !',1.6,'or');So.turbo()}
    else if(e==='piece'){if(moi)So.piece(k.pieces)}else if(e==='boite'){So.boite(moi?1:loin(p,k)*.4)}
    else if(e==='recu'&&moi)So.recu();
    else if(e==='objet'){if(a==='fusee')So.fusee(moi?1:loin(p,k),pan(p,k));else if(moi){if(a==='huile')So.huile();else if(a==='bouclier')So.bouclier();else if(a==='etoile')So.etoile();else if(a==='eclair')So.tonnerre(1);else So.turbo()}if(a==='eclair'&&!moi)So.tonnerre(.7)}
    else if(e==='foudre'){if(moi){dit(p,i,'Foudroyé ! Tu es tout petit',2,'non');flash(i,'ecl')}}
    else if(e==='plaque'||e==='miniturbo'){if(moi){So.turbo(e==='miniturbo'?a:2);flash(i,'vit')}}
    else if(e==='etincelle'){if(moi)So.etincelle(a)}
    else if(e==='rampe'){if(moi)So.saut()}else if(e==='vrille'){if(moi)So.vrille()}else if(e==='figure'){if(moi){dit(p,i,'Figure réussie !',1.3,'or');So.turbo(2)}}else if(e==='pose'){if(moi){So.pose();D&&D.tremble(k,.35)}}
    else if(e==='mur'){if(moi){So.choc(a);D&&D.tremble(k,.3+a*.5);vibre(30)}}else if(e==='choc'){var j=vueDe(p,a);if(moi||j>=0){So.choc(.4);if(D){D.tremble(k,.25);D.tremble(a,.25)}}}
    else if(e==='cone'){if(moi)So.cone()}
    else if(e==='touche'){So.touche(moi?1:loin(p,k)*.7,pan(p,k));if(moi){D&&D.tremble(k,1);vibre(90);flash(i,'mal')}if(a&&a!==k&&vueDe(p,a)>=0&&!moi){gros(p,vueDe(p,a),'Touché !','#ffd23a')}}
    else if(e==='pare'){if(moi)So.pare()}
    else if(e==='boum')So.boum(Math.max(.25,moi?1:loin(p,k)),pan(p,k));
    else if(e==='remet'){if(moi)dit(p,i,'Remis sur la piste',1.2)}
    else if(e==='tour'&&moi&&a>0&&!S.fini){if(p.mk!=='montre'&&/course|duel|chrono/.test(S.R.mode)&&a<S.tours){var der=a===S.tours-1;gros(p,i,der?'Dernier tour !':'Tour '+(a+1),der?'#ff8a3a':'');So.tour(der)}}
    else if(e==='porte'&&moi){gros(p,i,'+'+a.toFixed(1).replace('.',',')+' s','#7affa0');So.tour(0)}
    else if(e==='arrive'){if(moi){var pls=X.place(S,k);gros(p,i,S.R.mode==='chrono'?'Arrivée !':rang(pls)+' !',pls===1?'#ffd23a':'');So.arrive(pls<4)}}
    else if(e==='out'){if(moi){gros(p,i,S.R.mode==='ballons'?'Plus de ballons !':'Éliminé !','#ff6a4a');So.arrive(0);vibre(120)}else{p.msg.length||1;p.vues.forEach(function(v,j){dit(p,j,k.n+(S.R.mode==='ballons'?' n\'a plus de ballons':' est éliminé'),1.8)});So.out()}}
    else if(e==='fin'){if(S.R.mode==='ballons'||S.R.mode==='elim'){if(p.moi.some(function(m){return !m.out})){So.arrive(1);p.moi.forEach(function(m,j){if(!m.out)gros(p,j,'Gagné !','#ffd23a')})}}else if(/pieces|derive|montre/.test(S.R.mode)){So.arrive(1);p.vues.forEach(function(v,j){gros(p,j,'Terminé !')})}else if(S.R.mode==='chrono'&&!p.moi[0].fini){gros(p,0,'Temps écoulé !','#ff6a4a');So.arrive(0)}p.moi.forEach(function(m){if(!m.out)m.fete=1})}}
  function vibre(n){if(document.body.classList.contains('pp-touch')&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}}

  /* ---------- commandes ---------- */
  /* seul : flèches ou ZQSD. À deux : ZQSD + Espace + E à gauche, flèches + Entrée + Maj droite (ou M) à droite */
  var SEUL={KeyW:'haut',ArrowUp:'haut',KeyS:'bas',ArrowDown:'bas',KeyA:'g',ArrowLeft:'g',KeyD:'d',ArrowRight:'d',Space:'x',ShiftLeft:'x',ShiftRight:'x',KeyE:'obj',Enter:'obj',KeyX:'obj',ControlRight:'obj'},
    DEUX={KeyW:'0haut',KeyS:'0bas',KeyA:'0g',KeyD:'0d',Space:'0x',KeyE:'0obj',ShiftLeft:'0x',ArrowUp:'1haut',ArrowDown:'1bas',ArrowLeft:'1g',ArrowRight:'1d',Enter:'1x',NumpadEnter:'1x',ShiftRight:'1obj',KeyM:'1obj',Numpad0:'1obj'};
  function commande(p){p.moi.forEach(function(k,i){if(k.loin)return;var pre=p.moi.length>1?i:'',c=k.c;['haut','bas','g','d','x'].forEach(function(q){c[q]=TC[pre+q]?1:0});if(Q.tactile()&&!c.bas&&(p.S.t>-.55))c.haut=1;if(Q.tactile()&&p.S.t<-.55)c.haut=0;
      if(PP.pouv&&!p.salon){if(PP.pouv.on(ID,'turbo'))k.turbo=Math.max(k.turbo,.2),k.tf=1;k.dieu=PP.pouv.on(ID,'god');if(PP.pouv.on(ID,'objet')&&!k.item&&k.tir<=0){k.item='turbo3';k.nbt=3}}})}
  function passe(){if(P&&P.ph==='carte'&&!P.salon&&P.t>.4&&P.t<P.ct-.2)P.t=P.ct-.2}

  /* ---------- l'affichage par-dessus l'image ---------- */
  function sv(l){return '<svg viewBox="0 0 48 48">'+l+'</svg>'}
  var OBI={turbo:sv('<path fill="#ff5a1e" d="M24 46c-9 0-15-6-15-14 0-9 8-12 9-22 6 3 9 8 9 13 2-1 3-4 3-6 5 4 9 9 9 16 0 8-6 13-15 13z"/><path fill="#ffd23a" d="M24 44c-5 0-8-3-8-8 0-5 5-7 6-13 5 4 10 8 10 13s-3 8-8 8z"/>'),
    huile:sv('<path fill="#0f0b14" d="M6 34c0-5 6-6 9-9 3-4 7-9 13-8 7 1 6 6 10 9 3 2 6 4 5 8-1 6-10 8-19 8S6 40 6 34z"/><path fill="#6a5aa8" d="M14 32c1-3 5-3 7-6 2-2 4-4 7-3-4 1-5 4-8 6-2 2-4 1-6 3z"/><path fill="#3d3450" d="M31 33c3 0 5-1 6 1s-3 4-7 3-2-4 1-4z"/>'),
    fusee:sv('<path fill="#ff8a1e" d="M12 30 4 44l14-8z"/><path fill="#f7f3ea" d="M14 24C20 12 30 5 43 5c0 13-7 23-19 29z"/><path fill="#e2361b" d="M34 6c3-1 6-1 9-1 0 3 0 6-1 9zM15 22l-9 3 6 6zM26 33l-3 9-6-6z"/><circle cx="30" cy="18" r="4.500" fill="#4ab4f0"/>'),
    bouclier:sv('<path fill="#2f8fe8" d="M24 3 41 9v13c0 11-7 19-17 23C14 41 7 33 7 22V9z"/><path fill="#9fe0ff" d="M24 8v32C16 36 11.500 30 11.500 22V12.300z"/>'),
    eclair:sv('<path fill="#ffd23a" d="M29 2 8 27h13l-4 19 23-27H26z"/><path fill="#fff6cc" d="M26 8 13.500 24H23z"/>'),
    etoile:sv('<path fill="#ffc42a" d="m24 2 6.500 14 15.500 1.800-11.500 10.400 3.200 15.300L24 36l-13.700 7.500 3.200-15.300L2 17.800 17.500 16z"/><path fill="#8a5a06" d="M18 19h3v7h-3zM27 19h3v7h-3z"/>')};
  OBI.turbo3='<span class="tr">'+OBI.turbo+OBI.turbo+OBI.turbo+'</span>';
  var IC={piece:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 5.500l2 4.300 4.600.6-3.400 3.200.9 4.600L12 16l-4.100 2.200.9-4.600-3.400-3.200 4.600-.6z" fill="#8a5a06"/></svg>',tour:'<svg viewBox="0 0 24 24"><path d="M5 2h2v20H5zM8 3h12l-3 5 3 5H8z"/></svg>',ballon:'<svg viewBox="0 0 24 24"><path d="M12 2c4 0 7 3 7 7.500S15.500 18 12 18 5 14 5 9.500 8 2 12 2zM11 18h2l1 2h-4zM11.500 20h1v3h-1z"/></svg>'};
  var HU=null;
  function un(){return '<div class="kt-j"><div class="kt-li"></div><div class="kt-fl"></div><div class="kt-po"><b></b><sup></sup><small></small></div><div class="kt-h"><span class="kt-c t"></span><span class="kt-c p"></span><span class="kt-c b"></span></div><div class="kt-ob"><i></i></div><div class="kt-vi"><b></b><small>km/h</small><i></i></div><p class="kt-d"></p><div class="kt-al"><i></i><b></b></div><div class="kt-gr"></div></div>'}
  function hud(C,n){var st=C.cv.parentNode;if(HU&&HU.n===n&&HU.e.parentNode===st)return HU;if(HU&&HU.e.parentNode)HU.e.remove();var e=document.createElement('div');e.className='kt-hud'+(n>1?' duo':'');e.setAttribute('aria-hidden','true');e.innerHTML='<div class="kt-noms"></div>'+un()+(n>1?un():'')+'<b class="kt-t"></b><canvas class="kt-m" width="320" height="320"></canvas><div class="kt-an"><small></small><b></b><p></p></div><div class="kt-rg"></div>';st.appendChild(e);
    HU={e:e,n:n,v:{},t:e.querySelector('.kt-t'),m:e.querySelector('.kt-m'),an:e.querySelector('.kt-an'),rg:e.querySelector('.kt-rg'),no:e.querySelector('.kt-noms'),j:[].map.call(e.querySelectorAll('.kt-j'),function(j){var h={e:j,v:{}};['li','fl','po','ob','vi','d','al','gr'].forEach(function(k){h[k]=j.querySelector('.kt-'+k)});h.ct=j.querySelector('.kt-c.t');h.cp=j.querySelector('.kt-c.p');h.cb=j.querySelector('.kt-c.b');return h})};return HU}
  function ecrit(h,e,k,x,html){if(h.v[k]===x)return;h.v[k]=x;if(html)e.innerHTML=x;else e.textContent=x}
  function classe(h,e,k,c,on){on=!!on;if(h.v[k]===on)return;h.v[k]=on;e.classList.toggle(c,on)}
  function style(h,e,k,p,v){if(h.v[k]===v)return;h.v[k]=v;e.style.setProperty(p,v)}
  function flash(i,k){if(!HU||!HU.j[i])return;var e=HU.j[i].fl;e.className='kt-fl';void e.offsetWidth;e.className='kt-fl '+k}
  var TIRE=['turbo','fusee','huile','bouclier','eclair','etoile','turbo3'];
  function affiche(C,p){var on=!!p&&!p.muet,h=on?hud(C,p.vues.length):HU;if(!h)return;if(h.on!==on){h.on=on;h.e.hidden=!on}if(!on)return;var S=p.S,R=S.R,m=R.mode;
    var an=p.ph==='carte',cl=an?p.titre+p.nv:0;if(h.v.an!==cl){h.v.an=cl;h.an.classList.toggle('on',an);if(an){h.an.style.setProperty('--c',p.c);h.an.children[0].textContent=p.sur||'';h.an.children[1].textContent=p.titre;h.an.children[2].textContent=p.regle}}
    /* le temps : celui qui reste, ou celui de la course */
    var t=Math.max(0,S.t),re=m==='montre'?S.reste:m==='elim'&&!S.fini?S.elT:R.lim?R.lim-t:null,fin=p.moi[0].fini;ecrit(h,h.t,'t',S.t<0&&re==null?'':re!=null&&m!=='chrono'?(re<10?Math.max(0,re).toFixed(1).replace('.',','):Q.duree(Math.ceil(re))):m==='chrono'&&!fin?(R.lim?fmt(Math.max(0,re)):fmt(t)).replace(/,(\d)\d$/,',$1'):fmt(fin||(S.fini&&S.tf)||t).replace(/,(\d)\d$/,',$1'));classe(h,h.t,'tv','vite',re!=null&&re<(m==='elim'?5:10)&&!S.fini&&S.t>0);
    p.vues.forEach(function(k,i){var H=h.j[i];if(!H)return;var pc=m!=='chrono'&&m!=='derive'&&m!=='montre'&&S.K.length>1,r=pc?X.place(S,k):0;
      if(r&&r!==H.r0&&S.t>0){if(p.pt==null||p.h-p.pt>.25){H.po.classList.remove('mo','de');void H.po.offsetWidth;if(H.r0)H.po.classList.add(r<H.r0?'mo':'de');H.r0=r}else r=H.r0}if(r!==p['r'+i]){p['r'+i]=r;p.pt=p.h}
      H.po.hidden=!pc;if(pc){ecrit(H,H.po.children[0],'po',String(r));ecrit(H,H.po.children[1],'su',PP.lang==='fr'||!PP.lang?r===1?'er':'e':r===1?'st':r===2?'nd':r===3?'rd':'th');ecrit(H,H.po.children[2],'n','/ '+S.K.length);classe(H,H.po,'or','or',r===1)}
      ecrit(H,H.ct,'tr',/course|duel|chrono/.test(m)?IC.tour+'<span>'+X.borne(k.tour+1,1,S.tours)+' / '+S.tours+'</span>':m==='derive'?'<span>'+Math.round(k.pts)+(R.but?' / '+R.but:' pts')+'</span>':m==='montre'?'<span>'+S.dist+' m</span>':m==='elim'?'<span>Encore '+S.K.filter(function(q){return !q.out}).length+' en piste</span>':'',1);
      ecrit(H,H.cp,'pc',m==='pieces'?IC.piece+'<span>'+(k.tot||0)+(R.but?' / '+R.but:'')+'</span>':S.pieces.length?IC.piece+'<span>'+k.pieces+'</span>':'',1);
      ecrit(H,H.cb,'ba',m==='ballons'?[0,1,2].map(function(z){return '<i class="'+(z<k.bal?'':'n')+'">'+IC.ballon+'</i>'}).join(''):'',1);
      var ob=R.objets===false?null:k.tir>0?TIRE[Math.floor(p.h*13)%7]:k.item;H.ob.hidden=R.objets===false;ecrit(H,H.ob.children[0],'ob',ob?ob==='turbo3'&&k.item?'<span class="tr">'+Array(Math.max(1,k.nbt)+1).join(OBI.turbo)+'</span>':OBI[ob]:'',1);classe(H,H.ob,'rl','rl',k.tir>0);classe(H,H.ob,'pl','pl',!!k.item);
      var v=Math.round(Math.abs(k.v)*4.6);if(!(p.cv=(p.cv||0)+1)%3||p.cv%3===0||H.v.vi==null)ecrit(H,H.vi.children[0],'vi',String(v));style(H,H.vi.children[2],'vb','--v',Math.round(Math.min(1,Math.abs(k.v)/44)*40)/40);classe(H,H.vi,'vt','tu',k.turbo>0);
      var M=p.msg[i];if(M&&M.d>0)M.d-=1/60;var wr=k.wrong>.7&&!k.fini&&!S.fini,mt=wr?'Mauvais sens !':M&&M.d>0?M.t:p.aide||'';if(mt)ecrit(H,H.d,'d',mt);var dc='kt-d'+(mt?' on ':'')+(wr?'non':M&&M.d>0?M.c:'');if(H.v.dc!==dc){H.v.dc=dc;H.d.className=dc}
      /* une fusée arrive */
      var f=null,fd=60;S.fusees.forEach(function(q){if(q.c!==k)return;var d=Math.hypot(q.x-k.x,q.z-k.z);if(d<fd){fd=d;f=q}});classe(H,H.al,'al','on',!!f);if(f){var bp=Math.max(.12,fd/90);if((k.bp=(k.bp||0)-1/60)<=0){k.bp=bp;if(p.live)So.alerte(1-fd/60)}style(H,H.al.children[0],'al2','left',Math.round(50+X.borne(-Math.sin(Math.atan2(-(f.x-k.x),-(f.z-k.z))-k.h)*Math.min(1,10/fd)*50,-40,40))+'%');ecrit(H,H.al.children[1],'al3',Math.ceil(fd)+' m')}
      style(H,H.li,'li','opacity',k.turbo>0&&!S.fini?'.8':Math.abs(k.v)>36?'.4':'0')});
    if((p.cm=(p.cm||0)+1)%2===1)mini(p,h.m.getContext('2d'),320)}
  /* la petite carte : le circuit entier, tourné pour tenir, et la tête de chacun en couleur */
  function trace(S,T,ma){var l=S.P.P,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;l.forEach(function(p){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)});var e=(T-ma*2)/Math.max(x1-x0,z1-z0);return {e:e,x:T/2-(x0+x1)/2*e,z:T/2-(z0+z1)/2*e}}
  function chemin(g,S,V){g.beginPath();for(var i=0;i<NS;i+=10){var p=S.P.P[i];g.lineTo(V.x+p.x*V.e,V.z+p.z*V.e)}g.closePath()}
  function mini(p,g,T){var S=p.S,V=p.VC;if(!V||V.S!==S){V=p.VC=trace(S,T,26);V.S=S;var c=V.c=document.createElement('canvas');c.width=c.height=T;var q=c.getContext('2d');q.lineJoin='round';chemin(q,S,V);q.lineWidth=21;q.strokeStyle='rgba(20,18,16,.78)';q.stroke();q.lineWidth=12;q.strokeStyle='#f1ece2';q.stroke();var a=S.P.P[0],n=S.P.N[0];q.lineWidth=7;q.strokeStyle='#e2361b';q.beginPath();q.moveTo(V.x+(a.x-n.x*12)*V.e,V.z+(a.z-n.z*12)*V.e);q.lineTo(V.x+(a.x+n.x*12)*V.e,V.z+(a.z+n.z*12)*V.e);q.stroke()}
    g.clearRect(0,0,T,T);g.drawImage(V.c,0,0);S.fusees.forEach(function(f){g.fillStyle='#ff5a1e';g.beginPath();g.arc(V.x+f.x*V.e,V.z+f.z*V.e,5,0,7);g.fill()});
    S.K.slice().sort(function(a,b){return (p.moi.indexOf(a)>=0?1:0)-(p.moi.indexOf(b)>=0?1:0)}).forEach(function(k){if(k.out)return;var m=p.moi.indexOf(k)>=0,x=V.x+k.x*V.e,y=V.z+k.z*V.e,r=m?13:9;g.beginPath();g.arc(x,y,r+3.5,0,7);g.fillStyle=m?'#fff':'#141210';g.fill();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=coulDe(k);g.fill();if(m){g.save();g.translate(x,y);g.rotate(-k.h);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-8);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.fill();g.restore()}})}
  function coulDe(k){var s=k.skin&&PP.ktSkins&&PP.ktSkins.get(k.skin);return hex(s?s.c:k.coul==null?COL[0]:k.coul)}
  /* le nom des autres, au-dessus de leur kart */
  function noms(p){var S=p.S,o=p.vues[0],l=p.vues.length>1?[]:S.K.filter(function(k){return k!==o&&!k.out&&Math.hypot(k.x-o.x,k.z-o.z)<(k.loin?60:32)}),e=HU.no;while(e.children.length<l.length)e.appendChild(document.createElement('span'));
    for(var i=0;i<e.children.length;i++){var s=e.children[i],k=l[i],q=k&&p.ph!=='carte'&&D.ecran(0,k.x,3.5+(k.y||0),k.z);s.hidden=!q;if(!q)continue;if(s.textContent!==k.n)s.textContent=k.n;s.style.background=coulDe(k);s.style.color=/^#(f3c623|ffce|f4f1|f6cf|8fd4|b8e0)/.test(coulDe(k))?'#141210':'#fff';s.style.left=(q[0]*100).toFixed(1)+'%';s.style.top=(q[1]*100).toFixed(1)+'%'}}

  /* ---------- le dessin ---------- */
  var COUR=null;
  function trois(C){if(D)return D;if(!C.R)PP.ag.three(C,0x0d0b10);D=PP_KART_M(C.R);D.tonnerre=function(){if(P&&CC&&CC.running)So.tonnerre(.35)};return D}
  /* au téléphone en plein écran, l'image prend toute la place ; ailleurs elle est en 16/9 */
  function taille(C){var st=C.cv.parentNode,W=960,H=540;if(Q.tactile()&&window.PP_fs&&PP_fs.isOn(st)&&C.cv.clientHeight){var r=Math.max(.45,Math.min(2.4,C.cv.clientWidth/C.cv.clientHeight));if(r<1){W=540;H=Math.round(540/r)}else{H=540;W=Math.round(540*r)}}if(C.lw!==W||C.lh!==H){C.lw=W;C.lh=H;C.R.setSize(W,H,false)}}
  function image(C,p,dt){trois(C);taille(C);if(COUR!==p.S){COUR=p.S;D.pose(p.S)}var v=p.vues;D.image(p.S,v.length>1?[{k:v[0],r:[0,0,.5,1]},{k:v[1],r:[.5,0,.5,1]}]:[{k:v[0]}],dt)}

  /* ---------- une image de jeu ---------- */
  function pas(p,dt){var S=p.S;p.h+=dt;if(p.ph==='carte'){p.t+=dt;if(p.t>=p.ct){p.ph='jeu';S.t=-3.2}return}
    if(p.ph==='table'){p.tt-=dt;X.pas(S,dt);if(p.tt<=0)p.apresTable(p);return}
    if(p.robot)p.moi.forEach(function(k){k.robot=1;k.f=.75});else if(p.live)commande(p);
    X.pas(S,dt);if(S!==p.S)return;
    /* éliminé : on regarde celui qui est devant */
    p.vues.forEach(function(k,i){if(k.out&&S.t-k.out>1.6&&!S.fini){var l=X.classe(S).filter(function(q){return !q.out});if(l[0]){p.vues[i]=l[0];if(p.live)p.aide='Tu regardes '+l[0].n}}});
    if(S.fini&&!p.salon&&p.ph==='jeu'){p.ph='finit';p.ft=/course|duel|chrono|elim/.test(S.R.mode)?2.6:1.9}
    if(p.ph==='finit'){p.ft-=dt;if(p.ft<=0&&!p.fait){p.fait=1;if(!(p.suite&&p.suite(p))&&p.fin)p.fin(p)}}}
  function touches(C,n){C.keysText(n>1?'Joueur 1 : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> rouler · <kbd>Espace</kbd> déraper · <kbd>E</kbd> objet &nbsp;&nbsp; Joueur 2 : <kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> rouler · <kbd>Entrée</kbd> déraper · <kbd>Maj droite</kbd> objet':'<kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> rouler · <kbd>Espace</kbd> sauter et déraper · <kbd>E</kbd> ou <kbd>Entrée</kbd> utiliser l\'objet · <kbd>R</kbd> revenir sur la piste')}
  function part(C,mk,fin){CC=C;TC={};A.lance(C,function(){trois(C);if(HU)HU.rg.classList.remove('on');P=mk();P.fin=function(p){fin(p)};touches(C,P.vues.length)})}
  /* le tableau d'arrivée, en petit */
  function tableau(S,moi,f){return '<span class="kt-cl">'+X.classe(S).map(function(k,i){return '<span class="'+(moi.indexOf(k)>=0?'moi':'')+'"><i style="background:'+coulDe(k)+'">'+(i+1)+'</i><em>'+esc(k.n)+'</em><strong>'+(f?f(k,i):'')+'</strong></span>'}).join('')+'</span>'}

  /* ---------- le parcours ---------- */
  var CON={0:['Maintiens ↑ pour rouler, et prends les caisses','Tourne avec le joystick, et prends les caisses'],1:['Tiens Espace en tournant pour déraper, puis lâche : turbo !','Tiens DÉRAPE en tournant, puis lâche : turbo !'],2:['Appuie sur ↑ juste avant le départ pour partir plus vite','Roule dans le sillage des autres pour aller plus vite'],3:['Toutes les 12 secondes, le dernier est éliminé','Toutes les 12 secondes, le dernier est éliminé'],4:['Appuie sur Espace en l\'air, après un tremplin','Appuie sur DÉRAPE en l\'air, après un tremplin'],9:['Plus tu dérapes longtemps, plus ça rapporte','Plus tu dérapes longtemps, plus ça rapporte'],15:['Lance tes fusées sur les ballons des autres','Lance tes fusées sur les ballons des autres']};
  function mkNiveau(L,o){var R=L.R;return partie(R,Object.assign({L:L,mk:'niveau',c:L.c,sur:WO[L.w].n+' · '+(L.i+1)+' / '+PM,titre:L.boss?L.n:'Niveau '+(L.num+1),regle:L.i===0&&L.num?WO[L.w].t+'. '+L.but:L.but,ct:L.i===0||L.boss?2.5:1.9},o))}
  /* ceux qui roulent encore quand c'est fini : leur temps est estimé d'après leur vitesse moyenne */
  function detail(p){var S=p.S,k=p.moi[0],m=S.R.mode;if(m==='pieces')return Q.stats([[k.tot||0,'pièces'],[Q.duree(S.tf),'temps']]);if(m==='derive')return Q.stats([[Math.round(k.pts),'points']]);if(m==='chrono')return Q.stats([[k.fini?fmt(k.fini):'pas fini','ton temps'],[Q.duree(S.R.lim),'à battre']]);
    var av=S.tf||0;return tableau(S,p.moi,function(k){return m==='ballons'?(k.out?'':pl(k.bal,'ballon')):m==='elim'?(k.out?fmt(k.out):'en piste'):fmt(av=k.fini||Math.max(av+.13,S.t*S.tours*NS/Math.max(NS*.3,k.s)))})}
  function jouerNiveau(C,n){var L=niveau(n);part(C,function(){var p=mkNiveau(L);if(CON[n])p.con=CON[n][Q.tactile()?1:0];return p},function(p){var S=p.S,e=etoilesDe(p),m=S.R.mode,neuf=e&&n===A.etoiles().length,pr=X.place(S,p.moi[0]);
      var t=L.w+1,g=neuf&&L.boss&&t<WO.length?'<span class="kt-neuf"><img src="'+photoUrl('w'+t)+'" alt=""><span><small>Nouveau terrain gagné</small><b>'+WO[t].n+'</b></span></span>':'';
      A.finNiveau(C,n,e,g+detail(p),e?'':m==='duel'?L.n+' a gagné cette fois. Dérape dans les virages pour gagner des turbos':m==='chrono'?'Dérape dans les virages et roule sur les flèches':/pieces|derive/.test(m)?L.e[0]:'Tu as fini '+rang(pr)+', il faut être dans les 3 premiers')})}

  /* ---------- partie rapide ---------- */
  function cle(k){return k+'-'+A.dif().id}
  function au(l){return l[Math.random()*l.length|0]}
  /* les terrains déjà gagnés (les 4 premiers au moins) */
  function gagnes(){return Math.max(4,Math.min(WO.length,Math.floor(A.etoiles().length/PM)+1))}
  var der=-1;function terrain(){var t;do t=Math.random()*gagnes()|0;while(t===der);return der=t}
  function course(t,o){var T=X.TER[t],c=t*3+(Math.random()*3|0),inv=Math.random()<.3;return Object.assign({t:t,c:c,inv:inv,deco:T.d,pluie:T.pl,dur:.3+A.diff()*.2,d:1+Math.random()*1e6|0,f:A.dif().f,nb:8,tours:X.piste(c,inv).len>880?2:3,mode:'course'},o)}
  function rap(C,k){var d=A.diff();
    if(k==='course')part(C,function(){var t=terrain();return partie(course(t),{mk:k,c:WO[t].c,sur:'Course contre 7 robots',titre:WO[t].n,regle:'Finis premier'})},function(p){var S=p.S,r=X.place(S,p.moi[0]),n=(C.best(cle('c'))||0)+(r===1?1:0);if(r===1){C.best(cle('c'),n);C.win();Q.gagne(3+d*3,'course gagnée à Pixel Kart')}A.ecran(C,r===1?'Tu gagnes la course !':'Tu finis '+rang(r),detail(p)+'<small>'+(n>1?n+' courses gagnées':n+' course gagnée')+'</small>'+A.liens(),'Nouvelle course',null,r===1)});
    if(k==='elim')part(C,function(){var t=terrain();return partie(course(t,{mode:'elim',elT:20,elN:12}),{mk:k,c:WO[t].c,sur:WO[t].n,titre:'Élimination',regle:'Toutes les 12 secondes, le dernier est éliminé'})},function(p){var S=p.S,r=X.place(S,p.moi[0]),n=(C.best(cle('e'))||0)+(r===1?1:0);if(r===1){C.best(cle('e'),n);C.win();Q.gagne(4+d*3,'élimination gagnée à Pixel Kart')}A.ecran(C,r===1?'Tu es le dernier en piste !':'Éliminé, '+rang(r)+' sur 8',detail(p)+A.liens(),'Rejouer',null,r===1)});
    if(k==='duo')part(C,function(){var t=terrain();return partie(course(t,{nb:6}),{mk:k,hum:2,c:WO[t].c,sur:'À 2 sur le même écran',titre:WO[t].n,regle:'Joueur 1 à gauche, joueur 2 à droite',ct:2.8})},function(p){var S=p.S,a=X.place(S,p.moi[0]),b=X.place(S,p.moi[1]);A.ecran(C,(a<b?'Joueur 1':'Joueur 2')+' gagne !',detail(p)+A.liens(),'Nouvelle course',null,true)});
    if(k==='coupe')coupe(C)}
  /* la coupe : 4 courses, les points s'additionnent */
  var PTS=[10,8,6,5,4,3,2,1];
  function coupe(C){part(C,function(){var g=gagnes(),ts=melange(Array.apply(0,Array(g)).map(function(x,i){return i}),Math.random).slice(0,4),p=partie(course(ts[0]),{mk:'coupe',c:WO[ts[0]].c,sur:'Coupe · course 1 / 4',titre:WO[ts[0]].n,regle:'10 points au premier, 8 au deuxième…',ts:ts,cn:0,pts:{}});
      p.S.K.forEach(function(k){p.pts[k.n]=0});
      p.suite=function(p){var l=X.classe(p.S);l.forEach(function(k,i){p.pts[k.n]+=PTS[i]});p.grilleF=l.slice().sort(function(a,b){return p.pts[a.n]-p.pts[b.n]}).map(function(k){var o={};['hum','robot','n','coul','av','skin','f'].forEach(function(q){if(k[q]!=null)o[q]=k[q]});return o});
        var tr=l.slice().sort(function(a,b){return p.pts[b.n]-p.pts[a.n]});table('Classement de la coupe',tr.map(function(k){return {c:coulDe(k),n:k.n,m:k.hum,s:'+'+PTS[l.indexOf(k)],v:p.pts[k.n]}}));p.cn++;p.ph='table';p.tt=5;
        p.apresTable=function(p){HU.rg.classList.remove('on');if(p.cn>=4){p.ph='finit';p.fait=1;p.fin(p);return}var t=p.ts[p.cn];met(p,course(t),p.grilleF);p.c=WO[t].c;p.sur='Coupe · course '+(p.cn+1)+' / 4';p.titre=WO[t].n;p.regle=p.cn===3?'La dernière course':WO[t].t;p.nv++;p.ph='carte';p.t=0;p.ct=2;p.msg=[];TC={}};return true};return p},
    function(p){var d=A.diff(),l=Object.keys(p.pts).sort(function(a,b){return p.pts[b]-p.pts[a]}),r=l.indexOf('Toi')+1,K=cle('g'),nb=C.best(K,p.pts.Toi);if(r===1){C.win();Q.gagne(10+d*6,'coupe gagnée à Pixel Kart')}A.ecran(C,r===1?'Tu gagnes la coupe !':'Tu finis '+rang(r)+' de la coupe','<span class="kt-cl">'+l.map(function(n,i){var k=p.S.K.filter(function(q){return q.n===n})[0];return '<span class="'+(n==='Toi'?'moi':'')+'"><i style="background:'+coulDe(k)+'">'+(i+1)+'</i><em>'+esc(n)+'</em><strong>'+p.pts[n]+' pts</strong></span>'}).join('')+'</span>'+Q.record(nb,(C.best(K)||0)+' points')+A.liens(),'Nouvelle coupe',null,r===1)})}
  function table(t,l){var e=hud(CC,P?P.vues.length:1).rg;e.innerHTML='<b>'+t+'</b>'+l.map(function(q,i){return '<span'+(q.m?' class="moi"':'')+' style="--i:'+i+'"><i style="background:'+q.c+'">'+(i+1)+'</i><em>'+esc(q.n)+'</em><small>'+q.s+'</small><strong>'+q.v+'</strong></span>'}).join('');e.classList.add('on')}

  /* ---------- mini-jeux ---------- */
  var NMI={pieces:'Chasse aux pièces',derive:'Roi du dérapage',ballons:'Bataille de ballons',montre:'Sans fin'};
  function valMini(k,v){return k==='pieces'?pl(v,'pièce'):k==='derive'?v+' points':k==='ballons'?(v>1?v+' victoires':v+' victoire'):v+' m'}
  function kMini(k,d){var t=terrain();return k==='pieces'?course(t,{mode:k,nb:1,lim:60,objets:false,dur:d*.3}):k==='derive'?course(t,{mode:k,nb:1,lim:60,objets:false,sansPieges:1}):k==='ballons'?course(t,{mode:k,nb:6,lim:120,c:t*3}):course(t,{mode:k,nb:1,lim:16-d,gain:[9.5,8.6,7.9,7.2][d]*X.piste(t*3).len/720,perd:.12+d*.03,gmin:3,c:t*3,inv:false,objets:true,sansGros:1,dur:.2+d*.25})}
  function mini1(C,k){var d=A.diff(),K='m-'+k+'-'+A.dif().id;part(C,function(){var R=kMini(k,d);return partie(R,{mk:k,c:{pieces:'#b8780c',derive:'#8a4bd8',ballons:'#c8325a',montre:'#1f6f78'}[k],sur:WO[R.t].n,titre:NMI[k],regle:{pieces:'60 secondes pour en ramasser un maximum',derive:'60 secondes, ne lâche pas le dérapage',ballons:'Trois ballons chacun, le dernier qui en a gagne',montre:'Chaque porte te redonne du temps'}[k]})},
    function(p){var S=p.S,q=p.moi[0],r=X.place(S,q),v=k==='pieces'?q.tot||0:k==='derive'?Math.round(q.pts):k==='montre'?S.dist:(C.best(K)||0)+(r===1?1:0),nb=v>0&&C.best(K,v);if(k!=='ballons'||r===1){if(nb)Q.gagne(2+d*2,'record à Pixel Kart')}if(k==='ballons'?r===1:v>={pieces:70,derive:500,montre:3000}[k])C.win();
      A.ecran(C,k==='ballons'?(r===1?'Tu gagnes la bataille !':'Tu finis '+rang(r)):valMini(k,v),k==='ballons'?detail(p)+'<small>'+valMini(k,C.best(K)||0)+'</small>':Q.record(nb,C.best(K)?valMini(k,C.best(K)):'—')+'','Rejouer',null,k==='ballons'?r===1:!!nb);var o=CC.cv.parentNode.querySelector('.overlay');if(o&&!o.querySelector('.av-lk')){var m=o.querySelector('p')||o;m.insertAdjacentHTML('beforeend',A.liens())}})}

  /* ---------- démonstrations : de vraies courses de robots sur ordinateur, des photos du jeu qui bougent sur téléphone ---------- */
  var IM={};function photoUrl(k){return 'mini/k/'+k+'.jpg?v=1'}function img(k){var i=IM[k];if(!i){i=IM[k]=new Image();i.src=photoUrl(k)}return i}
  function photo(k,ph,dess){var i=img(k),t=ph||0;return {pas:function(dt){t+=dt;return false},peint:function(g){g.fillStyle='#1b1815';g.fillRect(0,0,960,540);if(i.complete&&i.naturalWidth){var z=1.1+.06*Math.sin(t*.35),w=960*z,h=540*z;g.drawImage(i,(960-w)/2+Math.sin(t*.27)*26,(540-h)/2+Math.cos(t*.31)*12,w,h)}if(dess)dess(g,t)}}}
  /* dans le parcours : la photo du terrain, le tracé du circuit dessus, et un kart qui en fait le tour */
  function plan(L){var S={P:X.piste(L.R.c,L.R.inv)},V=trace(S,440,26);V.x+=490;V.z+=50;return photo('w'+L.w,L.w,function(g,t){g.fillStyle='rgba(20,18,16,.34)';g.fillRect(0,0,960,540);g.lineJoin='round';chemin(g,S,V);g.lineWidth=26;g.strokeStyle='#141210';g.stroke();g.lineWidth=16;g.strokeStyle='#f1ece2';g.stroke();var a=S.P.P[0],n=S.P.N[0];g.lineWidth=8;g.strokeStyle='#e2361b';g.beginPath();g.moveTo(V.x+(a.x-n.x*13)*V.e,V.z+(a.z-n.z*13)*V.e);g.lineTo(V.x+(a.x+n.x*13)*V.e,V.z+(a.z+n.z*13)*V.e);g.stroke();
      var k=S.P.P[Math.floor((t*.07%1)*NS)];g.beginPath();g.arc(V.x+k.x*V.e,V.z+k.z*V.e,17,0,7);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(V.x+k.x*V.e,V.z+k.z*V.e,12,0,7);g.fillStyle='#e2361b';g.fill()})}
  function film(q,x){if(q==='mini')return photo('m-'+x,x.length);if(q==='niveau')return plan(niveau(x));var i=film.i=(film.i||0)+1,p0=A.etoiles().length,n=i===1?Math.min(NB-1,p0):[4,19,7,12,16,1,10,5,15,8][i%10]*PM,L=niveau(n),st=photo('w'+L.w);if(LEG||Q.calme()||!CC)return st;
    if(L.R.mode!=='course')L=niveau(L.w*PM);var R=Object.assign({},L.R,{nb:6,f:.6}),p=partie(R,{live:false,robot:1,muet:1});p.ph='jeu';p.S.t=-.8;p.S.ciné=1;p.moi[0].sansElas=1;var ac=0,vrai=0;
    return {p:p,pas:function(dt){st.pas(dt);ac+=dt;pas(p,dt);return p.S.fini||p.h>26},peint:function(g){if(P||PP.cur()!==ID){st.peint(g);return}if(ac>=1/40||!vrai){var C=CC;try{image(C,p,Math.min(.06,ac||.02))}catch(e){st.peint(g);return}ac=0;if(C.R.__att||C.R.info.render.calls<3){st.peint(g);return}vrai=1;g.drawImage(C.cv,0,0,960,540)}}}}

  /* ---------- salon ---------- */
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={course:['Course','Le premier à l\'arrivée gagne',SV+'<path class="c" d="M0 14h64v12H0z"/><path fill="#fff" d="M4 19h8v2H4zM20 19h8v2h-8zM36 19h8v2h-8z"/><circle class="b" cx="12" cy="20" r="5"/><circle class="a d" cx="34" cy="20" r="5"/><path d="M54 4h3v24h-3zM57 5h7l-2 3 2 4h-7z"/></svg>'],
      elim:['Élimination','Le dernier est éliminé, jusqu\'à ce qu\'il en reste un',SV+'<circle class="a d" cx="52" cy="17" r="6"/><circle class="b" cx="34" cy="17" r="6"/><circle class="c" cx="12" cy="17" r="6"/><path fill="#e2361b" d="m5 7 2-2 16 20-2 2z"/></svg>'],
      ballons:['Bataille de ballons','Crève les ballons des autres avec tes objets',SV+'<circle class="a d" cx="16" cy="12" r="8"/><circle class="b" cx="33" cy="15" r="8"/><circle class="e" cx="50" cy="12" r="8" fill="#1f9d5a"/><path d="M15 20h2v12h-2zM32 23h2v9h-2zM49 20h2v12h-2z"/></svg>'],
      pieces:['Chasse aux pièces','75 secondes, celui qui en ramasse le plus gagne',SV+'<circle class="b d" cx="12" cy="17" r="7"/><circle class="b" cx="32" cy="17" r="7"/><circle class="b d" cx="52" cy="17" r="7"/></svg>']};
  var OPT=[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[8,'8']]},{k:'r',l:'Robots',v:[[0,'Non'],[1,'Oui']]},{k:'d',l:'Difficulté',v:DIF.map(function(B,i){return [i,B.n]})}];
  /* chasse aux pièces : chacun ramasse ses propres pièces, sinon celui qui est devant prend tout */
  function hote(C,R){HO={R:R,n:0,pts:{},noms:{}};hoteManche(C)}
  function hoteManche(C){var h=HO;if(net.players.length<2){HO=null;A.attente(C);PP.toast('Il faut être au moins 2','warn');return}h.n++;var ids=net.players.slice(0,8).map(function(p){return p.id}),g=net.players.slice(0,8).map(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name;return {id:p.id,n:p.name}});
    /* à la manche suivante, le dernier part devant */
    if(h.ordre)g.sort(function(a,b){return h.ordre.indexOf(b.id)-h.ordre.indexOf(a.id)});else g=melange(g,Math.random);if(+h.R.r){var no=melange(NOMS,Math.random);for(var i=0;g.length<8;i++)g.splice(Math.random()*g.length|0,0,{b:1,n:no[i]})}
    var t;do t=Math.random()*WO.length|0;while(t===h.der);h.der=t;h.ids=ids;h.st={};ids.forEach(function(i){h.st[i]={s:-999}});h.ph='j';h.t0=PP.temps();h.lim=0;h.elT=20; /* en temps de course */
    net.all({t:'kt-go',n:h.n,N:h.R.N,m:h.R.m,d:h.R.d,te:t,c:t*3+(Math.random()*3|0),inv:Math.random()<.3?1:0,g:1+Math.random()*1e6|0,l:g})}
  function hotePas(C){var h=HO,now=PP.temps(),p=P;if(!h||!net.isHost)return;var m=h.R.m;
    if(h.ph==='j'){if(!p||p.sn!==h.n)return;var S=p.S,e=S.t;S.K.forEach(function(k){if(k.pid&&net.slot(k.pid)<0&&!k.out&&!k.fini){k.out=Math.max(.01,S.t);net.broadcast({t:'kt-out',n:h.n,i:k.i})}});
      var viv=S.K.filter(function(k){return !k.out}),hum=S.K.filter(function(k){return k.pid}),hv=hum.filter(function(k){return !k.out}),fi=hum.filter(function(k){return k.fini});
      if(m==='course'&&fi.length&&!h.lim){h.lim=now+25000;net.all({t:'kt-lim',n:h.n})}
      if(m==='elim'&&e>=h.elT&&viv.length>1){h.elT=e+12;var d=viv.slice().sort(function(a,b){return a.s-b.s})[0];net.all({t:'kt-out',n:h.n,i:d.i,el:12});return}
      var bout=m==='course'?fi.length>=hv.length||h.lim&&now>=h.lim||e>300:m==='pieces'?e>=75:viv.length<2||!hv.length||m==='ballons'&&e>=120;if(!bout)return;
      var l=X.classe(S).filter(function(k){return k.pid}),n=l.length,q=n>2?3:1;h.ordre=l.map(function(k){return k.pid});var r=l.map(function(k,i){var g=i<q?q-i:0;h.pts[k.pid]+=g;return {id:k.pid,i:k.i,g:g,v:m==='course'?k.fini||0:m==='pieces'?k.tot||0:m==='ballons'?(k.out?0:k.bal):0}});h.ph='w';h.t1=now+5500;net.all({t:'kt-end',n:h.n,l:r});return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.R.N&&net.players.length>1){hoteManche(C);return}h.ph='fin';net.all({t:'kt-fin',pts:h.pts,noms:h.noms})}}
  function recoit(C,m,from){CC=C;if(m.t==='rel'){ami(m.d,m.from);return}if(from!=='host'&&!net.isHost)return;
    if(m.t==='kt-go'&&MOD[m.m]&&Array.isArray(m.l)&&X.TER[m.te]){var T=X.TER[m.te],d=DIF[m.d]?m.d:0,moi=net.me.id,R={t:m.te,c:m.c,inv:!!m.inv,deco:T.d,pluie:T.pl,d:m.g,dur:.2+d*.2,f:DIF[d].f,nb:m.l.length,mode:m.m,tours:X.piste(m.c,!!m.inv).len>880?2:3,lim:m.m==='pieces'?75:m.m==='ballons'?120:0,objets:m.m==='pieces'?false:undefined,elT:20};
      var gr=m.l.slice(0,8).map(function(q,i){var j=net.players.filter(function(z){return z.id===q.id})[0],o={n:q.n,coul:q.id?parseInt(Q.couleur(q.id).slice(1),16):0x8a8f9a,av:q.id===moi?moiAv():j&&j.av?j.av:PP_KART_M.aleat(X.rng(m.g+i*7))};if(q.b){o.robot=1;o.f=Math.max(0,DIF[d].f-.06+i*.02);o.bot=1;if(!net.isHost)o.loin=1}else{o.pid=q.id;if(q.id===moi){o.hum=1;o.skin=monSkin()}else o.loin=1}return o});
      var p=P=partie(R,{grille:gr,salon:m.m,mk:'salon',sn:m.n,c:WO[m.te].c,sur:MOD[m.m][0]+(m.N>1?' · manche '+m.n+' / '+m.N:''),titre:WO[m.te].n,regle:{course:'Le premier à l\'arrivée gagne',elim:'Toutes les 12 secondes, le dernier est éliminé',ballons:'Trois ballons chacun, garde-les',pieces:'Ramasse un maximum de pièces'}[m.m],ct:2.4,nv:m.n,st:0}),S=p.S;S.net=1;S.K.forEach(function(k){if(k.loin){k.tx=k.x;k.tz=k.z;k.th=k.tm=k.h;k.c={}}});
      if(!p.moi[0].hum){p.moi=[];p.vues=[S.K[0]];p.aide='Tu regardes la manche'}if(HU)HU.rg.classList.remove('on');TC={};trois(C);touches(C,1);A.mancheSalon(C);return}
    p=P;if(!p||!p.salon)return;S=p.S;
    if(m.n===p.sn){if(m.t==='kt-lim'&&!S.fini){if(p.moi[0]&&!p.moi[0].fini)dit(p,0,'Le premier est arrivé, plus que 25 secondes !',3.5,'non');So.bip(1)}
      if(m.t==='kt-out'&&S.K[m.i]){var k=S.K[m.i];if(m.el)S.elT=m.el;if(!k.out){k.out=Math.max(.01,S.t);evt(p,'out',k)}}
      if(m.t==='kt-end'&&Array.isArray(m.l)){S.fini=true;S.tf=S.t;p.ph='finit';p.ft=1e9;p.aide='';var g=m.l[0]&&m.l[0].id===net.me.id;p.moi.forEach(function(k){if(!k.out)k.fete=1});So.arrive(g?1:0);table(g?'Tu gagnes la manche !':esc((S.K[m.l[0]?m.l[0].i:0]||{n:'?'}).n)+' gagne la manche',m.l.map(function(q){var k=S.K[q.i]||{n:'?'};return {c:coulDe(k),n:k.n,m:q.id===net.me.id,s:p.salon==='course'?q.v?fmt(q.v):'pas arrivé':p.salon==='pieces'?pl(q.v,'pièce'):p.salon==='ballons'?q.v?pl(q.v,'ballon'):'':'',v:'+'+q.g}}))}}
    if(m.t==='kt-fin'){HO=null;P=null;So.coupe();if(HU){HU.rg.classList.remove('on');HU.e.hidden=true;HU.on=false}var l2=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),ega=l2.length>1&&m.pts[l2[0]]===m.pts[l2[1]],ga=!ega&&l2[0]===net.me.id;if(ga)C.win();if(net.isHost){var gp=l2.filter(function(i){return m.pts[i]>0});if(PP.soiree&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      A.attente(C,ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l2[0]]+' gagne la partie !',PP.podium(l2.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:pl(m.pts[i],'point')}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit')}}
  function A2(v){return +(+v).toFixed(2)}
  /* un kart en quelques nombres */
  function dos(k){return [k.i,A2(k.x),A2(k.z),A2(k.y),A2(k.h),A2(k.m),A2(k.v),A2(k.st),k.drift,k.dn,k.s,k.tour,(k.boucl>0?1:0)|(k.etoile>0?2:0)|(k.turbo>0?4:0)|(k.lent>0?8:0)|(k.inv>0?16:0),A2(Math.max(0,k.tourne)),k.fini?A2(k.fini):0,k.out?A2(k.out):0,k.bal,k.tot||0]}
  function lisDos(p,a,de){var k=p.S.K[a[0]];if(!k||!k.loin)return;if(k.pid?k.pid!==de:net.players[0]&&0)return;k.tx=+a[1]||0;k.tz=+a[2]||0;k.y=+a[3]||0;k.sol=k.y>.02?0:1;k.th=+a[4]||0;k.tm=+a[5]||0;k.v=X.borne(+a[6]||0,-10,60);k.st=X.borne(+a[7]||0,-1,1);k.drift=a[8]|0;k.dn=a[9]|0;k.s=+a[10]||0;k.tour=a[11]|0;var f=a[12]|0;k.boucl=f&1?3:0;k.etoile=f&2?3:0;k.turbo=f&4?.4:0;k.tf=1;k.lent=f&8?1:0;k.inv=f&16?.3:0;var to=+a[13]||0;if(to>0&&!(k.tourne>0))k.tour0=Math.max(.7,to);k.tourne=to;if(+a[14]&&!k.fini)k.fini=+a[14];if(+a[15]&&!k.out)k.out=Math.max(.01,p.S.t);k.bal=a[16]|0;k.tot=a[17]|0;if(Math.hypot(k.tx-k.x,k.tz-k.z)>14){k.x=k.tx;k.z=k.tz;k.h=k.th}}
  function versSalon(p,e,k,a){if(!k||k.loin)return;var S=p.S;function dis(o){o.n=p.sn;net.relay(o)}
    if(e==='objet'){if(a==='huile'){var h=S.huiles[S.huiles.length-1];h.id=k.i*1000+(p.no=(p.no||0)+1);dis({t:'kt-o',o:a,k:k.i,x:A2(h.x),z:A2(h.z),id:h.id})}else if(a==='fusee'){var f=S.fusees[S.fusees.length-1];f.id=k.i*1000+(p.no=(p.no||0)+1);dis({t:'kt-o',o:a,k:k.i,x:A2(f.x),z:A2(f.z),h:A2(f.h),si:f.si,c:f.c?f.c.i:-1,id:f.id})}else if(a==='eclair')dis({t:'kt-o',o:a,k:k.i})}
    else if(e==='boum'||e==='huile-')dis({t:'kt-x',id:a,k:k.i,b:e==='boum'?1:0});else if(e==='boite')dis({t:'kt-b',i:a});else if(e==='piece')dis({t:'kt-c',i:a})}
  function ami(d,de){var p=P;if(!d||!p||!p.salon||d.n!==p.sn)return;var S=p.S,k=S.K[d.k];
    if(d.t==='kt-p'&&Array.isArray(d.l)){d.l.forEach(function(a){if(Array.isArray(a))lisDos(p,a,de)});if(d.sk!=null){k=S.K.filter(function(q){return q.pid===de})[0];if(k&&(k.skin||'')!==d.sk){k.skin=d.sk;if(D&&COUR===S)D.skin(k)}}return}
    if(d.t==='kt-o'&&k){if(d.o==='huile')X.pose(S,{x:+d.x,z:+d.z,id:d.id,de:k});else if(d.o==='fusee'){X.lance(S,{x:+d.x,z:+d.z,h:+d.h,si:d.si|0,c:S.K[d.c]||null,de:k,id:d.id});if(p===P)So.fusee(loin(p,k),pan(p,k))}else if(d.o==='eclair'){S.K.forEach(function(q){if(q!==k&&!q.loin)X.foudre(S,q,k)});So.tonnerre(.7)}}
    if(d.t==='kt-x'){S.huiles=S.huiles.filter(function(h){return h.id!==d.id});S.fusees=S.fusees.filter(function(h){if(h.id===d.id&&d.b&&k){if(D)D.ev('boum',k);So.boum(Math.max(.2,loin(p,k)),pan(p,k));if(h.de&&vueDe(p,h.de)>=0)gros(p,0,'Touché !','#ffd23a')}return h.id!==d.id})}
    if(d.t==='kt-b'&&S.boites[d.i])S.boites[d.i].t=3;if(d.t==='kt-c'&&S.R.mode!=='pieces'&&S.pieces[d.i])S.pieces[d.i].t=9}
  function pasSalon(p,dt){var S=p.S;if(p.ph==='carte')return;
    /* les autres continuent tout droit entre deux messages, puis on corrige en douceur */
    S.K.forEach(function(k){if(!k.loin||k.out)return;k.tx-=Math.sin(k.tm)*k.v*dt;k.tz-=Math.cos(k.tm)*k.v*dt;var q=1-Math.exp(-dt*11);k.x+=(k.tx-k.x)*q-Math.sin(k.tm)*k.v*dt*(1-q);k.z+=(k.tz-k.z)*q-Math.cos(k.tm)*k.v*dt*(1-q);k.h=X.ang(k.h+X.ang(k.th-k.h)*q);k.m=k.tm;if(k.tourne>0)k.tourne=Math.max(.01,k.tourne-dt);var s=k.s;X.situe(S,k);k.s=s});
    var m=p.moi[0];if(m&&m.fini&&!S.fini)p.aide='Arrivé '+rang(X.place(S,m))+', on attend les autres';if(S.R.mode==='elim'&&!net.isHost)S.elT=Math.max(0,S.elT-(S.t>0?dt:0));if(S.R.mode==='elim'&&net.isHost&&HO)S.elT=Math.max(0,HO.elT-S.t);
    if((p.st-=dt)<=0){p.st=.08;p.nb=(p.nb||0)+1;var l=S.K.filter(function(k){return !k.loin}).map(dos),o={t:'kt-p',n:p.sn,l:l};if(p.nb%25===1&&m)o.sk=m.skin||'';if(l.length)net.relay(o)}}

  /* ---------- le jeu ---------- */
  function svg(l){return '<svg class="ic-kt" viewBox="0 0 32 28" aria-hidden="true">'+l+'</svg>'}
  var ICO={course:svg('<path d="M5 2h3v24H5z"/><path class="d" d="M8 3h20l-4 6 4 6H8z"/><path fill="#fff" d="M8 3h5v4H8zM18 3h5v4h-5zM13 7h5v4h-5zM8 11h5v4H8zM18 11h5v4h-5z" opacity=".9"/>'),coupe:svg('<path class="a" d="M9 3h14v8a7 7 0 0 1-14 0z"/><path d="M4 5h5v3H7c0 3 1 4 3 5l-1 3C5 14 4 11 4 5zM28 5h-5v3h2c0 3-1 4-3 5l1 3c4-2 5-5 5-11zM14 17h4v5h-4zM10 22h12v4H10z"/>'),elim:svg('<circle class="s" cx="6" cy="14" r="4.500"/><circle cx="16" cy="14" r="4.500"/><circle class="a" cx="26" cy="14" r="4.500"/><path class="a" d="m1 7 2-2 9 15-2 2z"/>'),duo:Q.ICO.duo};
  var CAR=[{k:'course',n:'Course',d:'Un de tes terrains au hasard, contre 7 robots',ico:ICO.course},{k:'coupe',n:'La coupe',d:'4 courses, les points s\'additionnent',ico:ICO.coupe},{k:'elim',n:'Élimination',d:'Le dernier sort, toutes les 12 secondes',ico:ICO.elim},{k:'duo',n:'À deux',d:'Sur le même écran, coupé en deux',ico:ICO.duo}];
  if(document.body.classList.contains('pp-touch'))CAR.pop();
  A=Q({id:ID,nom:'Pixel Kart',px:'kt',dif:DIF,pm:PM,mondes:WO,niveau:niveau,cols:CAR.length,cartes:CAR,
    recs:function(C){var c=C.best(cle('c'))||0,e=C.best(cle('e'))||0,g=C.best(cle('g'));return {course:c?pl(c,'victoire'):'',elim:e?pl(e,'victoire'):'',coupe:g?'Record : '+g+' points':'',duo:''}},
    titre:'Mini-jeux',minis:[{k:'pieces',n:NMI.pieces,d:'60 secondes, un maximum de pièces'},{k:'derive',n:NMI.derive,d:'Des points tant que tu dérapes'},{k:'ballons',n:NMI.ballons,d:'Crève les ballons des 5 autres'},{k:'montre',n:NMI.montre,d:'Passe les portes avant la fin du temps'}],
    rec:function(C,k){var r=C.best('m-'+k+'-'+A.dif().id);return r?(k==='ballons'?'':'Record : ')+valMini(k,r):'Pas encore joué'},
    film:film,jouer:jouerNiveau,rapide:rap,mini:mini1,vide:function(C){So.coupe();P=null;HO=null;TC={};if(HU){HU.e.hidden=true;HU.on=false;HU.rg.classList.remove('on')}},recoit:function(C,m,f){recoit(C,m,f)},
    regle:'<p>Tiens la touche de dérapage en tournant : des étincelles bleues, puis orange, puis violettes. Quand tu lâches, tu gagnes un turbo, de plus en plus long. Roule sur les flèches, ramasse les pièces (elles te font aller plus vite) et passe par les tremplins.</p><p>Les caisses donnent un objet : turbo, flaque d\'huile, fusée, bouclier, éclair ou étoile. Plus tu es loin derrière, meilleur est l\'objet. Tous les 6 niveaux, un champion t\'attend : bats-le et tu gagnes un nouveau terrain.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Pixel Kart. On joue de 2 à 8, avec des robots en plus si vous voulez.</p>',
    salon:{titre:'Pixel Kart entre potes',modes:MOD,opts:OPT,reg:{m:'course',N:3,r:1,d:0},lance:hote}});
  A.def({three:true,
    key:function(C,c,d,e){var p=P;if(!p||e&&(e.ctrlKey&&c!=='ControlRight'||e.metaKey)||e&&d&&e.repeat)return;var q=(p.moi.length>1?DEUX:SEUL)[c];
      if(q){if(/obj$/.test(q)){if(d&&C.running&&p.ph==='jeu'){var k=p.moi[q[0]==='1'?1:0];if(k)k.c.obj=1}}else TC[q]=d&&C.running}if(!d||!C.running)return;if(p.ph==='carte'){if(c==='Space'||c==='Enter')passe();return}if(c==='KeyR'&&p.ph==='jeu'&&p.moi.length===1&&p.S.t>1&&!(p.moi[0].inv>0)&&!p.moi[0].fini&&!p.moi[0].out)X.remet(p.S,p.moi[0])},
    mouse:function(C,t){if(t==='down')passe()},
    step:function(C,dt){if(P){if(P.con&&P.ph==='jeu'&&P.S.t>.6){dit(P,0,P.con,5);P.con=null}pas(P,dt);if(P&&P.salon)pasSalon(P,dt)}if(HO)hotePas(C)},
    draw:function(C,dt){var vif=C.running&&!!P&&P.ph!=='carte'&&P.ph!=='table';So.tick(vif?P.vues[0]:null,vif?P.S:null,dt);if(A.panneau==='menu'||A.panneau==='niveaux'||!P)return;image(C,P,C.running?dt:0);affiche(C,P);noms(P)}});
  if(PP.ktSkins)PP.ktSkins.onChange(function(){if(!P||!D||COUR!==P.S)return;var k=P.moi[0];if(k&&k.hum&&!k.robot){k.skin=monSkin();D.skin(k)}});
  /* le robot des miniatures et les essais passent par là */
  PP.kart={etat:function(){return P},hote:function(){return HO},niveau:niveau,mkNiveau:mkNiveau,pas:pas,NB:NB,X:X,dessin:function(){return D},touche:TC,A:A,joue:function(p){P=p},kMini:kMini,partie:partie,image:image};
})();

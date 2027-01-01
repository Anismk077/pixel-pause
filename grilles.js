/* Pixel Pause — ce que Quatre en ligne et Blocs ont en commun (31/12/2026) : le menu, le parcours, les fins de partie et l'attente en salon,
   avec les mêmes classes rx-* que Réflexes et Memory (reflex.css), plus grilles.css.

   PP_GRILLES(o) renvoie les outils d'un jeu. o :
     id, nom        : le jeu ;                    px : le début de ses messages de salon et de ses sauvegardes (« px-p » = étoiles, « px-dif »)
     dif            : 4 difficultés {id, n, c, t}
     pm, mondes     : le parcours (voir parcours.js) ; niveau(n) → {n, but, boss, e:[3 phrases], c}
     cartes         : la partie rapide, [{k, n, d, ico}] ; recs(C) → {k: 'petite ligne en gras'} ; cols : cartes par rangée
     minis, titre   : les mini-jeux, [{k, n, d}] ; rec(C,k) → 'petite ligne'
     film(quoi, x)  : une partie jouée par un robot, {pas(dt) → vrai si finie, peint(g)} ; quoi = 'menu', 'mini' (x = k) ou 'niveau' (x = n)
     plus()         : facultatif, html d'un réglage en plus sous la difficulté (boutons data-gr="x:valeur") ; plusClic(C, valeur, panneau) : il a changé
     jouer(C,n), rapide(C,k), mini(C,k), aide(C) : lancer ; regle : html de « Comment jouer »
     salon          : {titre, modes: {k: [nom, phrase, svg]}, opts: [{k, l, v: [[valeur, nom]]}], reg: {réglages de départ}, lance(C, reg)} */
window.PP_GRILLES=(function(){
  'use strict';var setTimeout=PP.apres; /* s'arrête pendant la pause d'un salon */
  var U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,bo=U.bo,eo=U.eo,$=PP.$,esc=PP.esc,net=PP.net;
  var CJ=['#e2361b','#2f7fe0','#1f9d5a','#c98a00','#8a4bd8','#d6458c','#0d8f98','#5b6270'],JOU='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
  function calme(){return matchMedia('(prefers-reduced-motion:reduce)').matches}
  function tactile(){return document.body.classList.contains('pp-touch')||matchMedia('(pointer:coarse)').matches}
  function droit(){return document.body.classList.contains('pp-touch')&&innerHeight>innerWidth}
  function fr(v){return (+v).toLocaleString('fr-FR')}
  function duree(s){s=Math.max(0,s);var m=Math.floor(s/60);s=Math.floor(s-m*60);return m+':'+(s<10?'0':'')+s}
  function couleur(id){return CJ[Math.max(0,net.slot(id))%CJ.length]}
  /* petits sons, au volume du site */
  var ac=null;
  function son(f0,f1,d,v,ty,de){if(PP.sfx.muted||PP.settings.vol<=0)return;try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();var t=ac.currentTime+(de||0),o=ac.createOscillator(),g=ac.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*PP.settings.vol/80,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}

  /* ---------- dessin partagé ---------- */
  function nuance(c,k){var n=parseInt(c.slice(1),16),f=function(v){return Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)))};return 'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'}
  function etoile(g,x,y,r,c){g.fillStyle=c;g.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
  function coeur(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();g.moveTo(0,s*.95);g.bezierCurveTo(-s*1.7,-s*.1,-s*.8,-s*1.3,0,-s*.45);g.bezierCurveTo(s*.8,-s*1.3,s*1.7,-s*.1,0,s*.95);g.fill();g.restore()}
  /* la carte d'annonce : titre, règle, puis 3, 2, 1. o : {t, ct, c, titre, regle, motif(g)} */
  function annonce(g,W,H,o){var t=o.t,v=H>W,k=cl(t/.3),a=bo((t-.05)/.3),n=Math.ceil(o.ct-t),f=cl((o.ct-t)/.18);g.save();g.globalAlpha=f;g.beginPath();g.arc(W/2,H/2,eo(k)*Math.hypot(W,H)*.52,0,6.29);g.clip();g.fillStyle=o.c;g.fillRect(0,0,W,H);if(o.motif)o.motif(g);
    var y=v?H*.3:o.compte?150:225;big(g,trad(o.titre).toUpperCase(),W/2,y+(1-a)*40,v?74:88,'#fff',W-60);
    g.globalAlpha=f*cl((t-.15)/.25);lignes(g,o.regle,W/2,y+(v?78:80),v?24:29,W-(v?70:120));
    if(o.compte&&n>0&&n<=3){var h=1-(o.ct-t)%1;y=v?H*.6:390;g.globalAlpha=f;circ(g,W/2,y,86,'rgba(0,0,0,.2)');U.at(g,W/2,y,1+.5*(1-eo(h/.28)),function(){big(g,n,0,0,112,'#fff')})}
    g.restore()}
  /* un texte sur une ou deux lignes */
  function lignes(g,s,x,y,z,mw,c,al){g.font='700 '+z+'px "Inter Tight", system-ui, sans-serif';s=trad(s);if(g.measureText(s).width<=mw){lab(g,s,x,y,z,c||'#fff',al);return 1}
    var m=s.split(' '),i,b=1e9,q=1;for(i=1;i<m.length;i++){var d=Math.max(g.measureText(m.slice(0,i).join(' ')).width,g.measureText(m.slice(i).join(' ')).width);if(d<b){b=d;q=i}}
    lab(g,m.slice(0,q).join(' '),x,y,z,c||'#fff',al,mw);lab(g,m.slice(q).join(' '),x,y+z*1.3,z,c||'#fff',al,mw);return 2}
  /* traduire avant de couper une phrase en deux (le moteur de langue traduit ensuite ligne par ligne) */
  function trad(s){try{return PP.t?PP.t(s):s}catch(e){return s}}
  /* haut : le bandeau vient d'en haut, pour ne pas cacher le bas de la grille */
  function bande(g,W,H,k,c,a,b,ca,haut){if(k<=0)return;var v=H>W,h=v?150:104,y=haut?h*eo(k)-h:H-h*eo(k);g.fillStyle=c;g.fillRect(0,y,W,h+(haut?0:6));g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,haut?y+h-3:y,W,3);
    a=trad(a);if(v){big(g,a.toUpperCase(),W/2,y+52,50,ca||'#fff',W-40);lab(g,b,W/2,y+110,21,'rgba(255,255,255,.92)','center',W-40)}else{big(g,a.toUpperCase(),34,y+53,58,ca||'#fff',480,'left');lab(g,b,W-34,y+54,22,'rgba(255,255,255,.92)','right',420)}}

  /* ---------- html ---------- */
  function etl(n){return '<span class="av-st">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'" style="animation-delay:'+i*.18+'s">★</i>'}).join('')+'</span>'}
  function stats(l){return '<span class="rx-st">'+l.map(function(x){return '<span><b>'+x[0]+'</b><small>'+x[1]+'</small></span>'}).join('')+'</span>'}
  function liens(a){return '<span class="av-lk">'+(a||[]).concat([['menu','Menu du jeu']]).map(function(x){return '<button type="button" class="mm-link" data-gr="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</span>'}
  function record(nb,v){return nb?'<b class="rx-rec">Nouveau record !</b>':'<small>Record : '+v+'</small>'}
  function gagne(n,w){try{PP.zg.earn(n,w,true)}catch(e){}}
  function fete(C){var st=C.cv.parentNode,b=document.createElement('div'),c=[CO.R,CO.Y,CO.B,CO.G,CO.V];b.className='av-fete';for(var i=0;i<40;i++){var e=document.createElement('i');e.className='c';e.style.cssText='left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*.7).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;background:'+c[i%5];b.appendChild(e)}st.appendChild(b);setTimeout(function(){b.remove()},3200)}

  function jeu(o){
    var ID=o.id,NB=o.mondes.length*o.pm,CC=null,A={},diff=Math.max(0,Math.min(3,+PP.store(o.px+'-dif')||0)),dr=0,relance=null,REG=Object.assign({},o.salon.reg),distant=null;
    var V0=$('v-'+ID);if(V0)V0.classList.add('gr-vue');A.panneau='';A.diff=function(){return diff};A.dif=function(){return o.dif[diff]};A.reg=REG;
    function vue(){return $('v-'+ID)}
    function toile(c){return c._g||(c._g=c.getContext('2d'))}
    function etoiles(){var s=PP.text(o.px+'-p');return /^[1-3]*$/.test(s)&&s.length<=NB?s:''}
    /* la première fois, les étoiles de l'ancienne aventure deviennent celles du début du parcours (3 mondes au plus) */
    function reprise(){if(PP.text(o.px+'-p'))return;try{var s=JSON.parse(PP.text('av-'+ID)).s.map(String).filter(function(x){return /^[1-3]+$/.test(x)}).sort(function(a,b){return b.length-a.length})[0];if(s){PP.text(o.px+'-p',s.slice(0,Math.min(NB,3*o.pm)))}}catch(e){}}
    function total(){var t=0;etoiles().split('').forEach(function(x){t+=+x});return t}
    function pan(C){var v=vue(),p=v.querySelector('.av.rx:not(.rx-bas)');if(!p){p=document.createElement('section');p.className='av rx';v.insertBefore(p,v.querySelector('.ag-modes'));p.addEventListener('click',function(e){var b=e.target.closest('[data-gr]');if(b&&!b.disabled)agit(C,b.dataset.gr)})}return p}
    function sansRegle(){var e=vue().querySelector('.rx-bas');if(e)e.hidden=true}
    function regle(h){var v=vue(),e=v.querySelector('.rx-bas');if(!e){e=document.createElement('div');e.className='av rx rx-bas'}e.innerHTML=h;e.hidden=false;function place(){if(v.lastElementChild!==e)v.appendChild(e)}place();setTimeout(place,60);setTimeout(place,1500)}
    function retour(on){var v=vue(),b=v.querySelector('.av-ret');if(!b){b=document.createElement('button');b.type='button';b.className='av-back av-ret';b.dataset.gr='menu';b.textContent='← Menu du jeu';v.insertBefore(b,$(ID+'-hud'))}b.hidden=!on}
    function ouvre(C){sansRegle();C.stop();C.hide();o.vide(C);if(window.PP_fs&&PP_fs.isOn(C.cv.parentNode))PP_fs.toggle(C.cv.parentNode);retour(false);vue().classList.add('av-on','av-solo')}
    function carte(c,x){return '<button type="button" class="av-c rx-m" data-gr="r:'+c.k+'"><span class="av-i">'+c.ico+'</span><span class="av-n">'+c.n+'</span><span class="av-d">'+c.d+'</span><span class="av-x" data-x="'+c.k+'">'+(x||'')+'</span></button>'}
    function menu(C){ouvre(C);reprise();A.panneau='menu';var p=etoiles(),n=Math.min(NB-1,p.length),L=o.niveau(n),w=Math.floor(n/o.pm),R0=o.recs(C),h;
      h='<div class="av-hero rx-hero"><div class="rx-demo"><canvas width="960" height="540" aria-hidden="true"></canvas></div><div class="av-gt"><small>Parcours · monde '+(w+1)+' · '+o.mondes[w].n+'</small><b>Niveau '+(n+1)+'</b><i>'+esc(L.n)+' : '+L.but.charAt(0).toLowerCase()+esc(L.but.slice(1))+'</i>'+PP.parcours.bande({mondes:o.mondes,pm:o.pm,etoiles:p})+'<div class="av-pg"><em>'+p.length+' / '+NB+' niveaux · '+total()+' ★</em></div><div class="av-hb"><button type="button" class="av-big" data-gr="n:'+n+'">'+JOU+'<span>'+(p.length?'Continuer':'Commencer')+'</span></button><button type="button" class="av-line" data-gr="niveaux">Voir le parcours</button></div></div></div>'+
        '<section class="av-sec rx-sec"><h3>Partie rapide</h3><div class="rx-dif" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+o.dif.map(function(D,i){return '<button type="button" role="radio" aria-checked="'+(i===diff)+'" data-gr="d:'+i+'">'+D.n+'</button>'}).join('')+'</div><p class="rx-dt" aria-live="polite"><span>'+o.dif[diff].t+'</span></p>'+(o.plus?'<div class="gr-plus">'+o.plus()+'</div>':'')+
        '<div class="av-g rx-rap gr-c'+o.cols+'">'+o.cartes.map(function(c){return carte(c,R0[c.k])}).join('')+'</div></section>'+
        '<section class="av-sec rx-sec"><h3>'+o.titre+'</h3><div class="rx-g gr-g">'+o.minis.map(function(m,i){return '<button type="button" class="rx-j" data-gr="j:'+m.k+'" data-g="'+m.k+'" style="--i:'+i+'"><span class="gr-v"><canvas width="480" height="270" aria-hidden="true"></canvas></span><b>'+m.n+'</b><small>'+m.d+'</small><em data-m="'+m.k+'">'+o.rec(C,m.k)+'</em></button>'}).join('')+'</div></section>';
      regle('<section class="av-sec av-how rx-sec"><h3>Comment jouer</h3><div>'+o.regle+'</div></section>');
      pan(C).innerHTML=h;teinte(C);demos(C)}
    function teinte(C){var p=pan(C);p.style.setProperty('--rx',o.dif[diff].c);p.style.setProperty('--k',diff)}
    /* changer de difficulté ne recharge rien : seuls les textes qui changent bougent */
    function change(C,i){if(i===diff)return;var av=diff;diff=i;PP.store(o.px+'-dif',i);var p=pan(C),R0=o.recs(C);teinte(C);p.querySelectorAll('.rx-dif button').forEach(function(b,k){b.setAttribute('aria-checked',k===i)});p.querySelector('.rx-dt').innerHTML='<span class="'+(i>av?'dr':'ga')+'">'+o.dif[i].t+'</span>';
      function maj(e,t){if(e.textContent===t)return;e.textContent=t;e.classList.remove('rx-chg');void e.offsetWidth;e.classList.add('rx-chg')}
      p.querySelectorAll('[data-x]').forEach(function(e){maj(e,R0[e.dataset.x]||'')});p.querySelectorAll('[data-m]').forEach(function(e){maj(e,o.rec(C,e.dataset.m))})}

    /* les démonstrations : le vrai jeu, joué par des robots, seulement quand on les voit */
    function stop(){cancelAnimationFrame(dr);dr=0}
    function demos(C){stop();var fixe=calme(),l=[].map.call(pan(C).querySelectorAll('.rx-demo canvas,.rx-j canvas'),function(c){var b=c.closest('.rx-j'),v={c:c,q:b?'mini':'menu',k:b?b.dataset.g:0,dt:0,f:b?1/26:0};v.film=o.film(v.q,v.k);return v});
      function peint(v){var x=toile(v.c),e=v.c.width/960;x.setTransform(e,0,0,e,0,0);v.film.peint(x)}
      l.forEach(function(v){if(fixe)for(var i=0;i<240;i++)if(v.film.pas(1/30))v.film=o.film(v.q,v.k);peint(v)});if(fixe)return;var a=0;
      (function f(t){if(PP.cur()!==ID||A.panneau!=='menu'||!l[0].c.isConnected)return;var dt=a?Math.min(.05,(t-a)/1000):0;a=t;l.forEach(function(v){v.dt+=dt;if(v.dt<v.f)return;var r=v.c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){if(v.film.pas(Math.min(.06,v.dt)))v.film=o.film(v.q,v.k);peint(v)}v.dt=0});dr=requestAnimationFrame(f)})(performance.now())}

    function chemin(C,sel){ouvre(C);stop();A.panneau='niveaux';PP.parcours.ouvre(pan(C),{id:ID,mondes:o.mondes,pm:o.pm,etoiles:etoiles(),ico:ICO.bot,vif:true,sel:sel,niveau:o.niveau,jouer:function(n){o.jouer(C,n)},retour:function(){menu(C)},
        apercu:function(c,n,t){var a=c._a;if(!a){a=c._a={f:o.film('niveau',n),t:0};for(var i=0;i<20;i++)a.f.pas(1/30)}var dt=Math.max(0,Math.min(.05,t-a.t));a.t=t;if(a.f.pas(dt))a.f=o.film('niveau',n);var x=toile(c);x.setTransform(.5,0,0,.5,0,0);a.f.peint(x)}});window.scrollTo(0,0)}
    function agit(C,a){var p=a.split(':');PP.sfx.play('ui');if(a==='menu')menu(C);else if(a==='regl')attente(C);else if(a==='niveaux')chemin(C);else if(a==='encore'&&relance)relance();else if(p[0]==='n')o.jouer(C,+p[1]);else if(p[0]==='d')change(C,+p[1]);else if(p[0]==='x')o.plusClic(C,p[1],pan(C));else if(p[0]==='r')o.rapide(C,p[1]);else if(p[0]==='j')o.mini(C,p[1])}
    document.addEventListener('click',function(e){if(PP.cur()!==ID||!CC)return;var b=e.target.closest('[data-gr]');if(!b||b.disabled||b.closest('.av.rx'))return;e.preventDefault();var p=b.dataset.gr.split(':');
      if(p[0]==='rg'){if(!net.isHost)return;PP.sfx.play('ui');REG[p[1]]=/^\d+$/.test(p[2])?+p[2]:p[2];attente(CC);envoieReg();return}agit(CC,b.dataset.gr)});

    /* ---------- lancer et finir une partie ---------- */
    /* sur un téléphone, on joue en plein écran */
    function grand(st){if(!tactile()||!window.PP_fs||PP_fs.isOn(st))return false;setTimeout(function(){if(!PP_fs.isOn(st)&&A.panneau==='jeu')PP_fs.toggle(st)},30);return true}
    /* f() crée la partie ; elle est rappelée pour « Rejouer » */
    function lance(C,f){C.cv.parentNode.querySelectorAll('.av-fete').forEach(function(e){e.remove()});relance=function(){lance(C,f)};stop();sansRegle();A.panneau='jeu';vue().classList.remove('av-on');vue().classList.add('av-solo');retour(true);f();C.go();
      var st=C.cv.parentNode;st.classList.remove('rx-in');void st.offsetWidth;st.classList.add('rx-in');
      if(!grand(st))try{st.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}}
    function ecran(C,t,h,b,cb,ok){C.stop();C.over(t,h,b,cb||relance);if(ok){fete(C);PP.sfx.play('win')}else PP.sfx.play('lose')}
    /* st = étoiles gagnées (0 = raté) ; h = html en plus ; rate = pourquoi c'est raté */
    function finNiveau(C,n,st,h,rate){var L=o.niveau(n),p=etoiles(),neuf=st&&n===p.length,suiv=st&&n<NB-1;if(st&&(neuf||st>+p.charAt(n))){PP.text(o.px+'-p',neuf?p+st:p.slice(0,n)+st+p.slice(n+1));C.best('et',total())}
      if(neuf)gagne(3+Math.floor(n/o.pm)+(L.boss?5:0),'niveau réussi à '+o.nom);if(st&&(L.boss||n%o.pm===o.pm-2))C.win();
      h=(st?PP.parcours.bande({mondes:o.mondes,pm:o.pm,etoiles:etoiles(),n:n,gagne:true}):'')+etl(st)+h+'<small>'+(st===3?'Parfait, tu ne peux pas faire mieux':st?(st===2?'3 étoiles : ':'2 étoiles : ')+L.e[st].charAt(0).toLowerCase()+L.e[st].slice(1):rate||'')+'</small>';
      ecran(C,st?(n===NB-1&&neuf?'Parcours terminé !':'Niveau '+(n+1)+' réussi !'):'Niveau '+(n+1)+' raté',h+liens([['niveaux','Voir le parcours']].concat(suiv?[['encore','Rejouer']]:[])),suiv?'Niveau suivant':'Réessayer',function(){o.jouer(C,suiv?n+1:n)},st>0)}

    /* ---------- l'attente en salon ---------- */
    function carteMode(k,tag,at){var m=o.salon.modes[k];return '<'+tag+at+'>'+m[2]+'<b>'+m[0]+'</b><small>'+m[1]+'</small></'+(tag.split(' ')[0])+'>'}
    function reglages(){return '<span class="gr-ms">'+Object.keys(o.salon.modes).map(function(k){return carteMode(k,'button type="button" data-gr="rg:m:'+k+'"',' aria-pressed="'+(REG.m===k)+'"')}).join('')+'</span>'+o.salon.opts.map(function(x){return '<span class="rx-rg"><em>'+x.l+'</em><span>'+x.v.map(function(v){return '<button type="button" data-gr="rg:'+x.k+':'+v[0]+'" aria-pressed="'+(REG[x.k]===v[0])+'">'+v[1]+'</button>'}).join('')+'</span></span>'}).join('')}
    function regInvite(m){if(!m||!o.salon.modes[m.m])return '';return '<span class="gr-ms un">'+carteMode(m.m,'span','')+'</span>'+o.salon.opts.map(function(x){var v=x.v.filter(function(q){return q[0]===m[x.k]})[0];return v?'<span class="rx-rg"><em>'+x.l+'</em><span class="rx-dit">'+v[1]+'</span></span>':''}).join('')}
    function envoieReg(){net.broadcast({t:o.px+'-set',r:REG})}
    function attente(C,t,h){A.panneau='salon';C.stop();if(window.PP_fs&&PP_fs.isOn(C.cv.parentNode)&&tactile())PP_fs.toggle(C.cv.parentNode);C.over(t||o.salon.titre,(h||'')+(net.isHost?t?'<span class="av-lk"><button type="button" class="mm-link" data-gr="regl">Changer les réglages</button></span>':'<span class="rx-regs">'+reglages()+'</span>':t?'<i class="rx-att">Le chef du salon peut relancer</i>':'<span class="rx-regs rx-set">'+regInvite(distant)+'</span><i class="rx-att">Le chef du salon va lancer la partie</i>'),net.isHost?(t?'Rejouer':'Lancer la partie'):false,net.isHost?function(){o.salon.lance(C,REG)}:null)}
    function salon(C,recoit){sansRegle();stop();o.vide(C);distant=null;vue().classList.remove('av-on','av-solo');retour(false);C.keysText('Le chef du salon choisit la partie');
      C.listen(function(m,from){if(!m)return;
        if(m.t==='migrated'||m.t==='closed'||m.t==='kicked'){setTimeout(function(){if(PP.cur()===ID){C.mode=net.inRoom()?'online':'solo';C.d.setup(C);C.loop()}},60);return}
        if(m.t==='players'&&net.isHost||m.t===o.px+'-q'&&net.isHost)envoieReg();
        if(m.t===o.px+'-set'&&!net.isHost&&m.r&&o.salon.modes[m.r.m]){distant=m.r;var e=vue().querySelector('.rx-set');if(e)e.innerHTML=regInvite(m.r);return}
        recoit(C,m,from)});
      attente(C);if(net.isHost)envoieReg();else net.send({t:o.px+'-q'})}
    /* une manche de salon commence */
    function mancheSalon(C){stop();sansRegle();A.panneau='jeu';vue().classList.remove('av-on','av-solo');C.go();grand(C.cv.parentNode)}

    A.def=function(d){d.id=ID;d.setup=function(C){CC=C;C.hud('');if(PP.games[ID])PP.games[ID].restart=function(){if(!relance)return false;relance();return true};if(C.mode==='online'&&net.inRoom()){salon(C,o.recoit);return}C.mode='solo';C.over(o.nom,'','Jouer',function(){menu(C)});menu(C)};d.start=function(){};d.close=function(C){stop();o.vide(C);A.panneau='';sansRegle();retour(false)};PP.arcade(d)};
    A.menu=menu;A.lance=lance;A.ecran=ecran;A.finNiveau=finNiveau;A.attente=attente;A.mancheSalon=mancheSalon;A.etoiles=etoiles;A.vue=vue;A.liens=liens;
    return A}
  var ICO={bot:'<svg class="ic-bot" viewBox="0 0 32 28" aria-hidden="true"><g class="t"><path d="M15 3h2v3h-2z"/><circle class="a" cx="16" cy="2.600" r="2.100"/><path class="o" d="M3 11.500h2.200v6H3zM26.800 11.500H29v6h-2.200z"/><rect x="6" y="5.500" width="20" height="19" rx="3"/><g class="y"><rect class="n" x="10.500" y="10" width="4" height="5" rx="1"/><rect class="n" x="17.500" y="10" width="4" height="5" rx="1"/></g><rect class="n b" x="11" y="18.500" width="10" height="2.400" rx="1"/></g></svg>',
    duo:'<svg class="ic-duo" viewBox="0 0 32 28" aria-hidden="true"><g><circle cx="9.500" cy="9" r="4"/><path d="M4 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g><g><circle cx="22.500" cy="9" r="4"/><path d="M17 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g></svg>'};
  return Object.assign(jeu,{ICO:ICO,CJ:CJ,droit:droit,tactile:tactile,calme:calme,fr:fr,duree:duree,couleur:couleur,son:son,nuance:nuance,etoile:etoile,coeur:coeur,annonce:annonce,lignes:lignes,trad:trad,bande:bande,stats:stats,record:record,etl:etl,gagne:gagne,fete:fete,
    BOT:['Bidule','Turbine','Méga-Bit','Le Patron'],ROB:['Bidule','Zinzin','Boulon','Zigzag','Turbine','Cobalt','Octet','Titan','Méga-Bit','Le Patron']});
})();

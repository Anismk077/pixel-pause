/* Pixel Pause — base commune des jeux de soirée (Mot imposteur, Le plus probable, Dessine et devine).
   PP_FETE(o) s'occupe du menu, de la préparation (prénoms ou salon, réglages), des chronos, de l'envoi à chacun de SA vue, et de l'écran de fin.
   Le chef du salon (ou l'appareil, quand on joue sur un seul écran) garde la vraie partie G ; chaque joueur ne reçoit que ce qu'il a le droit de voir.
   Un jeu donne : o.lance(A,joueurs,reg) crée la partie, o.vue(G,id) = ce que voit un joueur, o.recoit(G,id,a) = une action, o.peint(E,A) = le HTML. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc,net=PP.net,sfx=PP.sfx,CALME=matchMedia('(prefers-reduced-motion:reduce)');
  var ICO={
    seul:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 9h32v25H8zM18 40h12v3H18z"/><circle class="n" cx="18" cy="19" r="3.500"/><circle class="n" cx="30" cy="19" r="3.500"/><path class="n" d="M12 31c0-5 3-7 6-7s6 2 6 7zM24 31c0-5 3-7 6-7s6 2 6 7z"/></svg>',
    salon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 12h12v24H4zM18 7h12v34H18zM32 12h12v24H32z"/><path class="n" d="M6.500 15h7v15h-7zM20.500 11h7v23h-7zM34.500 15h7v15h-7z"/></svg>',
    robot:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M22 4h4v7h-4zM9 11h30v28H9zM4 20h4v10H4zM40 20h4v10h-4z"/><path class="n" d="M15 18h6v7h-6zM27 18h6v7h-6zM16 30h16v4H16z"/></svg>'};
  var NOMS='Joueur 1|Joueur 2|Joueur 3|Joueur 4';
  function lisNoms(){return (PP.text('fe-noms')||NOMS).split('|').filter(Boolean).slice(0,12)}
  function tete(n){return '<span class="fe-av">'+PP.avatar(n)+'</span>'}

  ICO.solo=ICO.robot;
  window.PP_FETE=function(o){
    var ID=o.id,PX=o.px,V=$('v-'+ID),REG={},sub=null,tic=0,fin=0,distant=null,noms=[],pretG=null;
    V.classList.add('fe-vue');V.style.setProperty('--fe',o.c);
    var box=document.createElement('div');box.className='fe';V.insertBefore(box,V.querySelector('h2').nextSibling);
    var A={ID:ID,V:V,box:box,ou:'',ctx:'',G:null,E:null,reg:REG,tete:tete,esc:esc};
    function regInit(){o.opts.forEach(function(x){var s=PP.text(PX+'-r-'+x.k);REG[x.k]=x.v.some(function(q){return String(q[0])===s})?x.v.filter(function(q){return String(q[0])===s})[0][0]:x.d})}

    /* ---------- écrans hors partie ---------- */
    function ecran(ou,h,noir){A.ou=ou;box.className='fe'+(noir?' fe-noir':' av rx');box.innerHTML=h;V.classList.toggle('fe-jeu',ou==='jeu')}
    function arrete(){clearTimeout(tic);clearInterval(fin);fin=0;A.G=null;A.E=null}
    function menu(){arrete();if(o.vide)o.vide();
      if(net.inRoom()){prepare('salon');return}
      A.ctx='';ecran('menu','<div class="av-hero rx-hero"><div class="fe-demo" aria-hidden="true">'+o.demo+'</div><div class="av-gt"><small>'+o.small+'</small><b>'+o.titre+'</b><i>'+o.intro+'</i><div class="av-hb"><button type="button" class="av-big" data-a="ctx:'+o.cartes[0].k+'"><span>'+o.cartes[0].b+'</span></button></div></div></div>'+
        '<section class="av-sec rx-sec"><h3>Choisis comment jouer</h3><div class="av-g gr-c'+o.cartes.length+'">'+o.cartes.map(function(c){return '<button type="button" class="av-c rx-m" data-a="ctx:'+c.k+'"><span class="av-i">'+(c.i||ICO[c.k])+'</span><span class="av-n">'+c.n+'</span><span class="av-d">'+c.d+'</span><span class="av-x">'+(c.x?c.x():'')+'</span></button>'}).join('')+'</div></section>'+
        '<section class="av-sec av-how rx-sec"><h3>Comment jouer</h3><div>'+o.regle+'</div></section>');
      if(o.film)o.film(box.querySelector('.fe-demo'))}
    function choisit(k){A.ctx=k;if(k==='salon'){if(net.inRoom())prepare('salon');else sansSalon()}else prepare(k)}
    function sansSalon(){ecran('sans','<div class="fe-t"><div class="fe-c"><p class="fe-sur">Chacun son téléphone</p><h3>'+o.titre+' en salon</h3><p>Crée un salon et donne le code à 3 chiffres à tes amis. Chacun joue sur son écran, sans rien installer.</p><div class="fe-b"><button type="button" class="fe-go" data-go="room">Créer un salon</button><button type="button" class="fe-li" data-go="join">J\'ai un code</button></div><button type="button" class="fe-lk" data-a="menu">Menu du jeu</button></div></div>',1)}
    function opts(ed){var c=A.ctx;return o.opts.filter(function(x){return !x.si||x.si(c,ed?REG:distant||{})}).map(function(x){var r=ed?REG:distant||{},cur=r[x.k],q=x.v.filter(function(v){return v[0]===cur})[0];
      if(x.cartes)return '<div class="fe-ms">'+x.v.filter(function(v){return (ed||v[0]===cur)&&(!v[4]||v[4].indexOf(c)>=0)}).map(function(v){return (ed?'<button type="button" data-a="rg:'+x.k+':'+v[0]+'" aria-pressed="'+(cur===v[0])+'">':'<span class="dit">')+(v[3]||'')+'<b>'+v[1]+'</b><small>'+v[2]+'</small>'+(ed?'</button>':'</span>')}).join('')+'</div>';
      return '<div class="fe-rg"><em>'+x.l+'</em><span>'+(ed?x.v.map(function(v){return '<button type="button" data-a="rg:'+x.k+':'+v[0]+'" aria-pressed="'+(cur===v[0])+'">'+v[1]+'</button>'}).join(''):'<b>'+(q?q[1]:'')+'</b>')+'</span></div>'}).join('')}
    function mini(){return o.min(A.ctx,REG)}
    function gens(){if(A.ctx==='solo')return '';
      if(A.ctx==='salon')return '<h4>Dans le salon <u>'+net.players.length+'</u></h4><ul class="fe-gens">'+net.players.map(function(p,i){return '<li'+(p.id===net.me.id?' class="moi"':'')+'>'+tete(p.name)+'<b translate="no">'+esc(p.name)+'</b><small>'+(p.id===net.me.id?'toi':i?'':'chef')+'</small></li>'}).join('')+'</ul>';
      return '<h4>Autour de la table <u>'+noms.length+'</u></h4><ul class="fe-gens ed">'+noms.map(function(n,i){return '<li>'+tete(n)+'<input data-nom="'+i+'" value="'+esc(/^Joueur \d+$/.test(n)&&PP.t?PP.t(n):n)+'" maxlength="14" autocomplete="off" aria-label="Prénom du joueur '+(i+1)+'"><button type="button" data-a="nom-:'+i+'" aria-label="Enlever ce joueur"'+(noms.length<=mini()?' disabled':'')+'>×</button></li>'}).join('')+'</ul>'+(noms.length<12?'<button type="button" class="fe-plus" data-a="nom+">+ Ajouter un joueur</button>':'')}
    /* préparation : les joueurs d'un côté, les réglages de l'autre */
    function prepare(c,haut){arrete();if(o.vide)o.vide();A.ctx=c;if(c==='seul'){noms=lisNoms();while(noms.length<mini())noms.push('Joueur '+(noms.length+1))}
      var salon=c==='salon',chef=!salon||net.isHost,nb=salon?net.players.length:c==='seul'?noms.length:99,m=mini();
      ecran('prep','<div class="fe-t">'+(haut||'')+'<div class="fe-p'+(c==='solo'?' un':'')+'"><div class="fe-pg">'+gens()+'</div><div class="fe-po"><h4>'+(haut?'La prochaine partie':chef?'La partie':'La partie choisie par le chef')+'</h4>'+opts(chef)+'</div></div>'+
        '<div class="fe-b">'+(chef?'<button type="button" class="fe-go" data-a="lance"'+(nb<m?' disabled':'')+'>'+(haut?'Rejouer':'Lancer la partie')+'</button>':'<p class="fe-att">Le chef du salon va lancer la partie</p>')+(nb<m&&chef?'<p class="fe-att">Il faut au moins '+m+' joueurs</p>':'')+'</div>'+(salon?'':'<button type="button" class="fe-lk" data-a="menu">Menu du jeu</button>')+'</div>',1);
      if(salon&&chef)net.broadcast({t:PX+'-set',r:REG})}
    function sauveNoms(){box.querySelectorAll('[data-nom]').forEach(function(i){var v=i.value.trim().replace(/\|/g,'');if(v)noms[+i.dataset.nom]=v});PP.text('fe-noms',noms.join('|'))}

    /* ---------- la partie (chef) ---------- */
    function lance(){if(A.ctx==='seul')sauveNoms();
      var vus={},J=A.ctx==='salon'?net.players.map(function(p){return {id:p.id,n:p.name}}):A.ctx==='seul'?noms.map(function(n,i){var b=n,k=2;while(vus[b.toLowerCase()])b=n+' '+k++;vus[b.toLowerCase()]=1;return {id:'j'+i,n:b}}):[{id:'moi',n:PP.myName()||'Toi'}];
      if(J.length<mini())return;sfx.play('go');A.G={cle:0,J:J};o.lance(A,J,REG);try{V.scrollIntoView({block:'start',behavior:CALME.matches?'auto':'smooth'})}catch(e){}}
    /* change de moment : ph = nom, s = durée en secondes (0 = pas de chrono), puis = quoi faire à la fin */
    A.phase=function(ph,s,puis){var G=A.G;if(!G)return;clearTimeout(tic);G.ph=ph;G.cle++;G.duree=(s||0)*1000;G.butoir=s?PP.temps()+G.duree:0;if(s)tic=PP.apres(function(){if(A.G===G&&PP.cur()===ID)puis()},G.duree);A.diffuse()};
    /* raccourcit le chrono en cours (tout le monde a répondu) */
    A.vite=function(s,puis){var G=A.G,r=G.butoir-PP.temps();if(G.butoir&&r<=s*1000)return;clearTimeout(tic);G.butoir=PP.temps()+s*1000;G.duree=s*1000;tic=PP.apres(function(){if(A.G===G&&PP.cur()===ID)puis()},s*1000)};
    function vue(id){var G=A.G,E=G.fin?{fin:G.fin}:o.vue(G,id);E.ph=G.ph;E.cle=G.cle;E.moi=id;E.duree=G.duree;E.reste=G.butoir?Math.max(0,G.butoir-PP.temps()):0;E.ctx=A.ctx;E.chef=A.ctx!=='salon'||id==='host';E.J=E.J||G.J.map(function(j){return {id:j.id,n:j.n}});return E}
    A.diffuse=function(){if(!A.G)return;if(A.ctx!=='salon'){recu(vue(A.ctx==='seul'?null:'moi'));return}
      net.players.forEach(function(p){if(p.id!=='host')net.to(p.id,{t:PX+'-e',e:vue(p.id)})});recu(vue('host'))};
    A.nom=function(id){var j=A.G.J.filter(function(x){return x.id===id})[0];return j?j.n:'?'};
    /* fin : rows = [{id,n,k:points,t:texte}], du premier au dernier ; gagne = ids des gagnants ; h = html en plus */
    A.finit=function(titre,sous,rows,gagne,h){var G=A.G;clearTimeout(tic);G.ph='fin';G.cle++;G.butoir=0;G.fin={titre:titre,sous:sous||'',rows:rows||[],gagne:gagne||[],h:h||''};
      if(A.ctx==='salon'&&PP.soiree&&rows&&rows.length>1){var r=rows.filter(function(x){return x.k>0});if(r.length)PP.soiree.add(r.map(function(x){return x.n}),r.map(function(x){return x.k}))}
      A.diffuse()};
    A.agit=function(a){if(A.ctx==='salon')net.send({t:PX+'-a',a:a});else if(A.G&&!A.G.fin)o.recoit(A.G,A.ctx==='seul'?null:'moi',a)};

    /* ---------- l'affichage ---------- */
    function podium(r){if(A.ctx==='salon'&&r.length>1)return PP.podium(r);var g=0;return '<ol class="fe-cl">'+r.map(function(x,i){if(!i||x.k!==r[i-1].k)g=i+1;return '<li class="r'+g+'" style="--i:'+i+'"><em>'+g+'</em>'+tete(x.n)+'<b translate="no">'+esc(x.n)+'</b><i>'+x.t+'</i></li>'}).join('')+'</ol>'}
    function recu(E){var neuf=!A.E||A.E.cle!==E.cle;A.E=E;clearInterval(fin);fin=0;
      if(E.ph==='fin'){var F=E.fin;if(neuf){var g=F.gagne.indexOf(E.moi)>=0;sfx.play(g||A.ctx!=='salon'?'win':'lose');if(g)PP.stat(ID,'win');if(A.ctx!=='salon'&&F.gagne.length&&A.ctx==='seul')PP.stat(ID,'win')}
        var haut='<div class="fe-fin"><p class="fe-sur">Partie terminée</p><h3>'+F.titre+'</h3>'+(F.sous?'<p>'+F.sous+'</p>':'')+(F.rows.length?podium(F.rows):'')+F.h+'</div>',c=A.ctx;if(neuf){prepare(c,haut);V.scrollIntoView({block:'start'})}return}
      if(A.ou!=='jeu')ecran('jeu','<div class="fe-t"><div class="fe-tete"></div><div class="fe-corps"></div></div>',1);
      var T=box.querySelector('.fe-tete'),B=box.querySelector('.fe-corps'),s=Math.ceil(E.reste/1000);
      T.innerHTML='<b>'+(E.titre||'')+'</b><span>'+(E.info||'')+'</span>'+(E.duree?'<i class="fe-ch" aria-label="Temps restant">'+s+'</i><u class="fe-bar"><s style="animation-duration:'+E.duree+'ms;animation-delay:-'+Math.max(0,E.duree-E.reste)+'ms"></s></u>':'');
      peint(B,o.peint(E,A),neuf);if(o.apres)o.apres(E,A,neuf);
      if(neuf&&E.son!==0)sfx.play(E.son||'tick');
      if(E.duree){var b=PP.temps()+E.reste,av=s;fin=setInterval(function(){if(PP.cur()!==ID||A.E!==E){clearInterval(fin);return}var x=Math.max(0,Math.ceil((b-PP.temps())/1000));if(x===av)return;av=x;var c=T.querySelector('.fe-ch');if(c){c.textContent=x;c.classList.toggle('chaud',x<=5)}if(x<=5&&x>0)sfx.play('tick')},120)}}
    /* nouveau moment : tout est remplacé. Sinon on ne touche qu'à ce qui a changé : un doigt posé sur un bouton ou une réponse en cours d'écriture ne sont pas perdus */
    function peint(B,h,neuf){var q=document.createElement('div');q.innerHTML=h;
      if(neuf){B.classList.remove('neuf');B.replaceChildren.apply(B,[].slice.call(q.childNodes));source(B);void B.offsetWidth;B.classList.add('neuf')}else greffe(B,q)}
    /* le texte d'origine, avant la traduction de la page */
    function source(n){if(n.nodeType===3)n.src0=n.nodeValue;else [].forEach.call(n.childNodes,source)}
    function greffe(a,b){var x=[].slice.call(a.childNodes),y=[].slice.call(b.childNodes);y.forEach(function(n,i){var v=x[i];if(!v){source(n);a.appendChild(n);return}
        if(v.nodeType!==n.nodeType||v.nodeName!==n.nodeName){source(n);v.replaceWith(n);return}
        if(n.nodeType===3){if(v.src0!==n.nodeValue){v.nodeValue=n.nodeValue;v.src0=n.nodeValue}return}
        [].slice.call(v.attributes).forEach(function(t){if(!n.hasAttribute(t.name))v.removeAttribute(t.name)});
        [].forEach.call(n.attributes,function(t){if(v.nodeName==='INPUT'&&/value|placeholder/.test(t.name))return;if(v.getAttribute(t.name)!==t.value)v.setAttribute(t.name,t.value)});
        if(!v.hasAttribute('data-garde'))greffe(v,n)});
      x.slice(y.length).forEach(function(n){a.removeChild(n)})}

    /* ---------- gestes ---------- */
    box.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b||b.disabled)return;var a=b.dataset.a,p=a.split(':');
      if(p[0]==='menu'){sfx.play('ui');A.ctx='';menu()}
      else if(p[0]==='ctx'){sfx.play('ui');choisit(p[1])}
      else if(p[0]==='rg'){if(A.ctx==='seul')sauveNoms();var x=o.opts.filter(function(q){return q.k===p[1]})[0],w=x.v.filter(function(q){return String(q[0])===p[2]})[0];REG[x.k]=w[0];PP.text(PX+'-r-'+x.k,String(w[0]));sfx.play('ui');var haut=box.querySelector('.fe-fin');prepare(A.ctx,haut?haut.outerHTML:'')}
      else if(p[0]==='nom+'){sauveNoms();noms.push('Joueur '+(noms.length+1));PP.text('fe-noms',noms.join('|'));prepare('seul')}
      else if(p[0]==='nom-'){sauveNoms();noms.splice(+p[1],1);PP.text('fe-noms',noms.join('|'));prepare('seul')}
      else if(p[0]==='lance')lance();
      else if(p[0]==='x'&&o.touche){o.touche(p.slice(1),b,A)}
      else{sfx.play('ui');A.agit(p)}});
    box.addEventListener('submit',function(e){e.preventDefault();var i=e.target.querySelector('[data-champ]'),t=i&&i.value.trim();if(!t)return;if(!i.dataset.reste)i.value='';A.agit([e.target.dataset.f,t])});

    /* ---------- le salon ---------- */
    function ecoute(){if(sub)return;sub=net.on(function(m,from){if(PP.cur()!==ID||!m)return;
      if(m.t==='migrated'||m.t==='closed'||m.t==='kicked'){setTimeout(function(){if(PP.cur()===ID)menu()},80);return}
      if(o.rel&&m.t==='rel'&&m.d){o.rel(m.d,m.from||from,A);return}
      if(!net.inRoom())return;
      if(net.isHost){
        if(m.t==='players'){if(A.ctx!=='salon'){menu();return}if(A.G&&!A.G.fin){var ici={};net.players.forEach(function(p){ici[p.id]=1});var la=A.G.J.filter(function(j){return !ici[j.id]&&!j.parti});la.forEach(function(j){j.parti=1});if(la.length&&o.part){o.part(A.G,la.map(function(j){return j.id}))}else A.diffuse()}else if(A.ou==='prep'){var f=box.querySelector('.fe-fin');prepare('salon',f?f.outerHTML:'')}}
        if(m.t===PX+'-q'){net.to(from,{t:PX+'-set',r:REG});if(A.G&&!A.G.fin){net.to(from,{t:PX+'-e',e:vue(from)});if(o.rattrape)o.rattrape(from,A)}}
        if(m.t===PX+'-a'&&A.G&&!A.G.fin)o.recoit(A.G,from,m.a)}
      else{
        if(m.t===PX+'-set'){distant=m.r;A.ctx='salon';if(A.ou==='prep'){var g=box.querySelector('.fe-fin');prepare('salon',g?g.outerHTML:'')}}
        if(m.t==='players'&&A.ou==='prep'){var g2=box.querySelector('.fe-fin');A.ctx='salon';prepare('salon',g2?g2.outerHTML:'')}
        if(m.t===PX+'-e'){A.ctx='salon';recu(m.e)}}})}
    PP.games[ID]={open:function(){ecoute();A.ctx='';menu();if(net.inRoom()&&!net.isHost)net.send({t:PX+'-q'})},close:function(){arrete();if(o.vide)o.vide();A.ou='';if(sub){sub();sub=null}},
      restart:function(){if(net.inRoom()&&!net.isHost||A.ou!=='jeu')return false;lance();return true}};
    A.lance=lance;A.menu=menu;A.recu=recu;regInit();return A};
  /* briques communes */
  PP_FETE.tete=tete;PP_FETE.ICO=ICO;
  /* les joueurs, avec leur état : l = [{id,n,c:classe,t:petit texte}], act = action au toucher */
  PP_FETE.jetons=function(l,act,cls){return '<div class="fe-j '+(cls||'')+'">'+l.map(function(p,i){var t=act&&!p.non?'button':'span';return '<'+t+(t==='button'?' type="button" data-a="'+act+':'+esc(p.id)+'"':'')+' class="'+(p.c||'')+'" style="--i:'+i+'">'+tete(p.n)+'<b translate="no">'+esc(p.n)+'</b>'+(p.t?'<small>'+p.t+'</small>':'')+'</'+t+'>'}).join('')+'</div>'};
  PP_FETE.barres=function(l){var m=Math.max.apply(0,l.map(function(x){return x.k}).concat(1));return '<div class="fe-bs">'+l.map(function(x,i){return '<div class="'+(x.c||'')+'" style="--i:'+i+';--w:'+Math.round(100*x.k/m)+'%"><span>'+tete(x.n)+'<b translate="no">'+esc(x.n)+'</b></span><i><s></s></i><em>'+(x.t!=null?x.t:x.k)+'</em></div>'}).join('')+'</div>'};
})();

/* Pixel Pause — l'écran d'accueil de chaque mini-jeu, dans l'esprit de « Débouche moi » (23/12/2026).
   Chargé juste après mini.js : il enveloppe PP.mini et ajoute, sans toucher aux jeux eux-mêmes :
   - Aventure : 4 difficultés × 5 mondes × 10 niveaux = 200 niveaux par jeu, avec étoiles ;
   - Contre l'ordi : une course en direct contre un robot (4 forces) ;
   - Partie libre (les records habituels), les autres modes du jeu, et la Boutique (zgegcoins) ;
   - les classements en dessous (record + étoiles de l'aventure).
   En salon (mode 'online') cet écran ne s'affiche pas : c'est mini.js et potes.js qui mènent.
   Réglages d'un jeu : la table T ci-dessous. Skins propres à un jeu : d.shop={n:'Garage',l:[{id,n,p,c}]} dans PP.mini, lus par S.skin. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var K=PP.MJ,esc=PP.esc,base=PP.mini,INFO={},ST={};
  /* id : [score d'une bonne partie, durée en secondes, unité, réglages]
     réglages : n = pas d'accélération (jeu de réflexion), max = score maximum possible, low = le plus petit gagne, win = il faut gagner le match */
  var T={
    mjpluie:[380,38,'pts'],mjpanier:[300,60,'pts'],mjcible:[380,30,'pts'],mjfusion:[2600,240,'pts',{n:1}],mjtaupe:[190,45,'pts'],mjecho:[8,80,'couleurs',{n:1}],mjinter:[4,180,'grilles',{n:1}],
    mjtaquin:[170,170,'s',{low:1,n:1}],mjpfc:[4,40,'manches',{n:1,max:7}],mjpigeon:[210,75,'pts',{max:420}],mjrebond:[420,55,'m'],mjcaillasse:[1400,70,'pts'],mjhaies:[560,45,'m'],mjchrono:[150,60,'centièmes',{low:1,n:1}],
    mjcouleur:[24,45,'bonnes'],mjcanon:[380,90,'pts',{n:1,max:950}],mjbarrage:[380,60,'pts'],mjfil:[60,80,'pts',{n:1}],mjequilibre:[1000,60,'pts'],mjbuche:[42,60,'pts'],mjsudoku:[600,600,'s',{low:1,n:1}],
    mjmot:[2,200,'mots',{n:1}],mjglouton:[560,60,'pts'],mjlaser:[480,34,'pts'],mjpasserelle:[15,60,'pts'],mjcorde:[32,40,'sauts'],mjcrepes:[16,60,'crêpes'],mjtri:[28,45,'déchets'],mjbouclier:[750,70,'pts'],
    mjtraversee:[300,60,'pts'],mjwestern:[4,40,'bandits',{n:1}],mjinondation:[2,100,'grilles',{n:1}],mjballons:[200,45,'pts'],mjrythme:[900,60,'pts'],mjalunissage:[420,80,'pts'],mjjongle:[18,28,'touches'],mjsquash:[28,45,'pts'],
    mjparking:[420,90,'pts'],mjaiguillage:[16,60,'trains'],mjburger:[230,90,'pts'],mjfusee:[420,45,'m'],mjluge:[26,45,'portes'],mjmouches:[34,45,'pts'],mjtuiles:[60,30,'tuiles'],mjzigzag:[320,40,'pts'],mjorbite:[320,45,'pts'],
    mjvoies:[900,50,'pts'],mjgravite:[700,40,'m'],mjsolitaire:[25,200,'billes',{n:1,max:31}],mjothello:[33,200,'pions',{n:1,end:1,min:20,max:64}],mjpoints:[1,120,'',{win:1,n:1}],mjyams:[190,240,'pts',{n:1,max:340}],mjmotsmeles:[150,180,'pts',{n:1,max:300}],
    mjcomptebon:[240,240,'pts',{n:1,max:490}],mjcouteaux:[55,60,'pts'],mjinvasion:[850,70,'pts'],mjcroque:[1700,80,'pts'],mjantiaerien:[750,70,'pts'],mjabeille:[380,90,'pts'],mjmontgolfiere:[1100,50,'pts'],mjsousmarin:[140,75,'pts'],
    mjlongueur:[620,60,'cm',{n:1,max:900}],m3pieces:[26,60,'pièces'],m3soleil:[32,40,'s',{low:1}],m3sprint:[14,20,'s',{low:1}],m3prisonniers:[330,34,'pts'],m3sol:[300,30,'pts'],m3marteau:[150,45,'pts',{n:1}],
    m3flechettes:[190,60,'pts',{n:1,max:450}],m3curling:[18,120,'pts',{n:1,max:44}],m3plongeon:[120,60,'pts'],m3slalom:[260,60,'pts'],m3poules:[16,60,'poules'],m3tondeuse:[68,75,'%',{max:99}],m3livreur:[6,80,'pizzas'],
    m3tour:[22,60,'plateformes'],m3patinoire:[16,60,'étoiles'],m3pinata:[55,30,'bonbons'],m3jongles:[13,30,'touches'],m3danse:[900,60,'pts'],m3cambriole:[2,80,'diamants'],m3parachute:[150,110,'pts'],
    mjmorpion:[1,60,'',{win:1,n:1}],m3petanque:[1,90,'',{win:1,n:1}],m3volley:[1,70,'',{win:1}],mille:[90,45,'pts'],
    mjpompiers:[280,120,'pts'],mjserveur:[170,120,'€'],mjbille:[480,120,'pts',{max:1300}],mjbarbouille:[28,75,'%',{max:62}],mjgrenouille:[260,60,'pts'],mjsurf:[800,60,'pts'],m3nuages:[420,60,'pts'],m3ricochets:[240,60,'pts',{n:1}],
    m3chamboule:[900,90,'pts',{max:1900}],m3boxe:[2400,75,'pts'],m3trampoline:[1700,75,'pts'],m3dalles:[230,90,'pts',{n:1}],
    /* grands jeux : g = nom du record donné à C.best (le score n'est connu qu'à la fin), m = modes joués par difficulté */
    stack:[26,60,'étages',{g:'h',m:['solo']}],bricks:[3200,120,'pts',{g:'pts',m:['solo']}],flap:[24,60,'cheminées',{g:'pts',m:['solo','solo','hard','hard']}],wire:[11,60,'panneaux',{g:'pts',m:['solo'],n:1}],marz:[260,90,'kg',{g:'kg',m:['solo']}],
    bowl:[120,120,'pts',{g:'pts',m:['solo'],n:1,max:300}],snakeio:[260,120,'points',{g:'m',m:['solo','solo','big','big']}],pool:[34,240,'coups',{g:'coups',low:1,n:1,m:['solo']}],mines:[70,120,'s',{g:'*',low:1,n:1,m:['easy','easy','mid','mid']}],
    c4:[1,90,'',{g:'*',win:1,n:1,m:['facile','solo','dur','dur']}],hockey:[1,90,'',{g:'*',win:1,m:['facile','solo','dur','dur']}],pong:[1,90,'',{g:'*',win:1,m:['facile','solo','dur','dur']}],tanks:[1,90,'',{g:'*',win:1,m:['facile','solo','dur','dur']}]};
  /* grands jeux qui ont déjà leurs propres niveaux : même écran d'accueil, avec leurs modes */
  var SOLO=['typing','quiz','memory','maze','potion','blocs','bj','poker','roue','rr','navale','plane','saut','baton','tennis'];
  var DIF=[{n:'Facile',c:'#3fe09a',a:.12,b:.5,s0:.82,s1:.94,z:3},{n:'Moyen',c:'#3fa9ff',a:.3,b:.78,s0:.95,s1:1.06,z:5},{n:'Difficile',c:'#f3c623',a:.5,b:1.05,s0:1.05,s1:1.18,z:8},{n:'Expert',c:'#e2361b',a:.75,b:1.4,s0:1.16,s1:1.32,z:12}];
  var WO=[{n:'Échauffement',d:'Atteins l\'objectif, tranquille',c:'#7fbf5c',i:'★'},{n:'Turbo',d:'Tout va plus vite',c:'#ff8a3d',i:'»'},{n:'Contre la montre',d:'Le temps est limité',c:'#3fa9ff',i:'⏱'},{n:'Marathon',d:'Des objectifs plus hauts',c:'#a46bff',i:'∞'},{n:'Duel final',d:'Atteins l\'objectif avant le robot',c:'#e2361b',i:'VS'}];
  var WOG=['Pour se mettre en jambes','Tout va plus vite','Il faut être régulier','Des objectifs plus hauts','Réservé aux champions'],WOL=['On apprend','On accélère','On se concentre','On enchaîne','Le dernier effort'];
  var BOTS=[{n:'Bidule',d:'Il débute, il se trompe beaucoup',f:.35},{n:'Turbine',d:'Il joue correctement',f:.65},{n:'Méga-Bit',d:'Rapide et régulier',f:1},{n:'Le Patron',d:'Presque imbattable',f:1.45}];
  var NW=5,NL=10,TOT=NW*NL;

  /* ---------- niveaux ---------- */
  function nice(v){if(v<12)return Math.max(1,Math.round(v));if(v<60)return Math.round(v);if(v<400)return Math.round(v/5)*5;return Math.round(v/10)*10}
  function level(id,k,n){var t=T[id],o=t[3]||{},D=DIF[k],w=Math.floor(n/NL),p=(n%NL+w*4)/(NL-1+(NW-1)*4),f=D.a+(D.b-D.a)*p,sp=D.s0+(D.s1-D.s0)*p,L={k:k,n:n,w:w,u:t[2]};
    if(o.low){var m=[2.6,1.8,1.3,.95][k]*(1-.32*p),g=t[0]*m,r=function(x){return x<40?Math.round(x*10)/10:Math.round(x)};L.low=1;L.sp=1;L.g=[r(g),r(g*.82),r(g*.66)];return L}
    if(o.win){L.win=1;L.g=[1,1,1];L.sp=o.n?1:o.g?Math.max(.9,sp):sp;return L}
    if(w===1)sp=Math.max(1.05,sp*1.12);if(w===3)f*=1.2;if(o.n)sp=1;
    var a=o.min?o.min+(t[0]*1.4-o.min)*f/1.4:t[0]*f,mx=o.max||1e9;if(a*1.7>mx)a=mx/1.7;var g1=nice(a),g2=Math.max(g1+1,nice(a*1.3)),g3=Math.max(g2+1,nice(a*1.7));if(g1<4&&o.n){g2=g1+1;g3=g1+2}
    L.g=[g1,g2,g3];L.sp=Math.round(sp*100)/100;if(o.end){L.end=1;return L}if(o.g)return L;
    /* durée laissée : large au début, serrée en expert */
    if(w===2)L.lim=Math.round((t[1]*Math.max(f,g1/t[0])*[2.1,1.75,1.45,1.25][k]+8)/L.sp);
    if(w===4)L.rv=Math.round((t[1]*Math.max(f,g1/t[0])*[2,1.6,1.3,1.1][k]+6)/L.sp);
    return L}
  function goalTxt(L){if(L.win)return 'Gagne le match';if(L.low)return 'Termine en '+fr(L.g[0])+' '+L.u+' ou moins';return fr(L.g[0])+' '+L.u}
  function fr(v){return (+v).toLocaleString('fr-FR')}

  /* ---------- sauvegarde ---------- */
  function data(id){if(ST[id])return ST[id];var o=null;try{o=JSON.parse(PP.text('av-'+id))}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.s))o.s=['','','',''];if(!Array.isArray(o.b))o.b=[0,0,0,0];return ST[id]=o}
  function save(id){PP.text('av-'+id,JSON.stringify(ST[id]))}
  function starsAt(id,k,n){return +(data(id).s[k].charAt(n)||0)}
  function done(id,k){return data(id).s[k].length}
  function sum(id,k){var s=0;(k==null?data(id).s:[data(id).s[k]]).forEach(function(x){for(var i=0;i<x.length;i++)s+=+x.charAt(i)});return s}
  function setStars(id,k,n,v){var o=data(id),s=o.s[k];if(n>s.length)return 0;var old=+(s.charAt(n)||0);if(v<=old)return 0;o.s[k]=s.slice(0,n)+v+s.slice(n+1);save(id);return old?0:1}
  function coins(){try{return Math.max(0,Math.round(PP.zg?PP.zg.coins():0))}catch(e){return 0}}
  function earn(n,w){try{PP.zg.earn(n,w,true)}catch(e){}}
  var COIN='<svg class="zg-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8.5 8h7l-7 8h7"/></svg>';

  /* ---------- boutique : cadres et fêtes pour tous les jeux, plus les skins du jeu ---------- */
  var FR=[{id:'0',n:'Classique',p:0,c:'#141210'},{id:'rouge',n:'Rouge pause',p:40,c:'#e2361b'},{id:'bois',n:'Bois ciré',p:80,c:'#9a6a42'},{id:'menthe',n:'Menthe',p:120,c:'#3fe09a'},{id:'damier',n:'Damier',p:200,c:'#f1ece2'},{id:'neon',n:'Néon',p:350,c:'#3fe0ff'},{id:'or',n:'Or massif',p:700,c:'#e9b923'},{id:'arc',n:'Arc-en-ciel',p:1000,c:'#a46bff'}];
  /* ambiances : un filtre d'image posé sur le jeu, pour changer de décor */
  var AM=[{id:'0',n:'Normale',p:0,f:''},{id:'soleil',n:'Plein soleil',p:30,f:'saturate(1.35) brightness(1.05)'},{id:'pastel',n:'Pastel',p:60,f:'saturate(.65) brightness(1.1)'},{id:'retro',n:'Vieille photo',p:100,f:'sepia(.65) contrast(1.05)'},{id:'lune',n:'Clair de lune',p:150,f:'saturate(.7) hue-rotate(20deg) brightness(.85) contrast(1.1)'},{id:'bd',n:'Bande dessinée',p:220,f:'contrast(1.35) saturate(1.5)'},{id:'nb',n:'Noir et blanc',p:300,f:'grayscale(1) contrast(1.15)'}];AM.forEach(function(a){a.c='#4b9ac0'});
  var FE=[{id:'0',n:'Confettis',p:0,c:['#e2361b','#f3c623','#3fa9ff','#3fe09a']},{id:'coeur',n:'Cœurs',p:60,c:['#ff5a7a','#ffb0c4'],t:'♥'},{id:'etoile',n:'Étoiles',p:120,c:['#f3c623','#fff2b0'],t:'★'},{id:'note',n:'Musique',p:180,c:['#3fa9ff','#a46bff'],t:'♪'},{id:'zg',n:'Pluie de zgegcoins',p:400,c:['#f4cf5a','#e9b923'],t:'Ⓩ'}];
  function gl(){var o=null;try{o=JSON.parse(PP.text('av-shop'))}catch(e){}if(!o||typeof o!=='object')o={};o.o=o.o||{};return o}
  function by(l,id){for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return l[0]}
  function shopLists(d){var a=[];if(d.shop)a.push({k:'s-'+d.id,n:d.shop.n,l:d.shop.l});a.push({k:'amb',n:'Ambiances',l:AM},{k:'cadre',n:'Cadres',l:FR},{k:'fete',n:'Fêtes de victoire',l:FE});return a}
  function worn(k,l){return by(l,gl()[k]||l[0].id)}
  function owns(k,it){if(!it.p)return true;var o=gl().o;if(o[k+':'+it.id])return true;return k.indexOf('s-')===0&&!!(PP.avSkins&&PP.avSkins.freres)&&PP.avSkins.freres(k.slice(2)).some(function(j){return !!o['s-'+j+':'+it.id]})}
  function frame(C){var f=worn('cadre',FR),st=C.cv.parentNode;st.dataset.cadre=f.id;st.style.setProperty('--cad',f.c);C.cv.style.filter={mjcouleur:1,mjinondation:1,mjtri:1,mjaiguillage:1,mjmot:1}[C.id]?'':worn('amb',AM).f}
  function party(C){var f=worn('fete',FE),st=C.cv.parentNode,b=document.createElement('div');b.className='av-fete';for(var i=0;i<34;i++){var s=document.createElement('i');s.style.cssText='left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*.7).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;color:'+f.c[i%f.c.length]+';'+(f.t?'':'background:'+f.c[i%f.c.length]);if(f.t)s.textContent=f.t;else s.className='c';b.appendChild(s)}st.appendChild(b);setTimeout(function(){b.remove()},3200)}

  /* ---------- le panneau ---------- */
  function view(C){return document.getElementById('v-'+C.id)}
  function panel(C){var v=view(C),p=v.querySelector('.av');if(!p){p=document.createElement('section');p.className='av';var a=v.querySelector('.ag-modes');v.insertBefore(p,a);p.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b&&!b.disabled)act(C,b.dataset.a,b)});p.addEventListener('dblclick',function(e){var b=e.target.closest('[data-a^="n:"]');if(b&&!b.disabled)act(C,'jouer')})}return p}
  function open(C){C.running=false;C.stop();view(C).classList.add('av-on');if(window.PP_fs){var st=C.cv.parentNode;if(PP_fs.isOn(st))PP_fs.toggle(st)}}
  function shut(C){var v=view(C);v.classList.remove('av-on');
    /* retour au menu à tout moment */
    if(!v.querySelector('.av-ret')){var b=document.createElement('button');b.type='button';b.className='av-back av-ret';b.dataset.av='menu';b.textContent='← Menu du jeu';var h=PP.$(C.id+'-hud')||C.cv.parentNode;h.parentNode.insertBefore(b,h)}}
  function me(n){try{return PP.perso.img(PP.perso.get(),n||44,'av-me')}catch(e){return ''}}
  /* image du jeu : la fonction des nouvelles miniatures si elle est là */
  function pic(C){return window.PP_MINIATURE?PP_MINIATURE(C.id):C.L.img||'thumb-'+C.id+'.jpg?v=8.3'}
  function isWin(id){return T[id]&&T[id][3]&&T[id][3].win}
  function card(a,ic,n,d,x,cls){return '<button type="button" class="av-c '+(cls||'')+'" data-a="'+a+'"><span class="av-i">'+ic+'</span><span class="av-n">'+n+'</span><span class="av-d">'+d+'</span>'+(x?'<span class="av-x">'+x+'</span>':'')+'</button>'}
  function wtxt(id,w){var o=T[id][3]||{};return o.g?(o.n||o.low?WOL:WOG)[w]:o.low||o.win?'De plus en plus dur':WO[w].d}
  function wnom(id,w){var o=T[id][3]||{};return o.g&&w===2?'Sang-froid':o.g&&w===4?'Légende':WO[w].n}
  /* petits dessins des cartes : des barres pour la difficulté, des bonshommes pour le nombre de joueurs */
  function barres(n,t){var h='';for(var i=0;i<t;i++)h+='<rect x="'+(4+i*(24/t))+'" y="'+(22-(i+1)*(18/t))+'" width="'+(24/t-2.5)+'" height="'+((i+1)*(18/t)+3)+'" rx="1"'+(i<n?'':' opacity=".25"')+'/>';return '<svg viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  function joueurs(n){var h='',w=n>2?9:11,x0=16-(n-1)*w/2;for(var i=0;i<n;i++){var x=x0+i*w,r=n>2?3:3.8;h+='<circle cx="'+x+'" cy="9" r="'+r+'"/><path d="M'+(x-r-1.2)+' 24v-4a'+(r+1.2)+' '+(r+1.2)+' 0 0 1 '+(2*r+2.4)+' 0v4z"/>'}return '<svg viewBox="'+(n>3?'-3 0 38 28':'0 0 32 28')+'" aria-hidden="true">'+h+'</svg>'}
  var IC={libre:'<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M9 4l16 10L9 24z"/></svg>',robot:'<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M15 1h2v4h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h7zM11 10v5h3.5v-5zm6.500 0v5H21v-5zM11 18v2h10v-2z" fill-rule="evenodd"/></svg>'};
  var NIV=/^(ordi |robot )?(facile|normal|moyen|difficile|dur|extrême|fort|expert)$/i;
  /* nombre de joueurs sur le même écran, d'après l'id ou le nom du mode */
  function nbj(m){var x=/^(\d) joueurs/.exec(m[1]);return x?+x[1]:m[0]==='duel'&&!/ordi|bot/i.test(m[1]+m[2])?2:0}
  function groupe(t,cs){return cs.length?'<section class="av-sec"><h3>'+t+'</h3><div class="av-g">'+cs.join('')+'</div></section>':''}
  function hero(C,k,t,i,pg,bt,a,plus){return '<div class="av-hero"><div class="av-gi" style="background-image:url(&quot;'+pic(C)+'&quot;)"></div><div class="av-gt"><small>'+k+'</small><b>'+t+'</b><i>'+i+'</i>'+pg+'<div class="av-hb"><button type="button" class="av-big" data-a="'+a+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span>'+bt+'</span></button>'+plus+'</div></div></div>'}
  function menu(C){var d=INFO[C.id],id=C.id,t=T[id],h='',o=data(id),k=o.k||0,dn=done(id,k),n=Math.min(TOT-1,dn),rec=d.grand?(t&&t[3].g!=='*'?C.best(t[3].g):0):d.rec===false?0:C.best(d.recKey?d.recKey({mode:C.L.modes[0][0]}):C.L.modes[0][0]);
    open(C);C.scr='menu';
    if(t)h+=hero(C,'Aventure · '+DIF[k].n+' · '+wnom(id,Math.floor(n/NL)),'Niveau '+(n+1),'Objectif : '+goalTxt(level(id,k,n)),'<div class="av-pg"><span><u style="width:'+(dn/TOT*100)+'%"></u></span><em>'+dn+' / '+TOT+' niveaux · '+sum(id)+' ★</em></div>',dn?'Continuer':'Commencer','suite','<button type="button" class="av-line" data-a="aventure">Choisir un niveau</button>');
    var ex=C.L.modes.filter(function(m){return m[0]!=='online'&&m[0]!=='v1'});if(id==='memory'||id==='quiz')ex=[['solo','Jouer',id==='quiz'?'14 thèmes au choix, défi du jour':'Seul, contre l\'ordi ou à deux']];
    if(!t&&ex.length){var m0=ex[0],seul=ex.length===1;h+=hero(C,id==='memory'||id==='quiz'?'Partie libre':seul?'Contre l\'ordi':esc(m0[1]),esc(C.L.n),esc(m0[2]),'','Jouer','m:'+m0[0],'');ex=ex.slice(1)}
    var niv=[],pl=[],au=[],l0=ex.filter(function(m){return NIV.test(m[1])}).length;
    if(t&&!(t[3]&&(t[3].low||t[3].win||t[3].end||t[3].g)))au.push(card('ordi',IC.robot,'Contre l\'ordi','4 robots à battre en direct',(o.b.filter(function(x){return x}).length)+' / 4 battus'));
    ex.forEach(function(m){var j=nbj(m),solo=m[0]==='solo'&&!l0&&ex.filter(function(x){return !nbj(x)}).length===1&&m[1]!=='Jouer'&&d.grand!==2;
      if(l0>1&&NIV.test(m[1]))niv.push(card('m:'+m[0],barres(niv.length+1,l0),esc(m[1]),esc(m[2]),'','n'+(l0<4?[0,1,3][niv.length]:Math.min(3,niv.length))));
      else if(j)pl.push(card('m:'+m[0],joueurs(j),esc(m[1]),esc(m[2])));
      else au.push(card('m:'+m[0],/ordi|bot|robot/i.test(m[1])?IC.robot:IC.libre,solo?'Partie libre':esc(m[1]),solo?'Sans objectif, pour le record':esc(m[2]),solo&&rec?'Record '+fr(rec):''))});
    var own=0,all=0;shopLists(d).forEach(function(l){l.l.forEach(function(i){all++;if(owns(l.k,i))own++})});
    var bt=card('shop',COIN,d.shop?esc(d.shop.n):'Boutique',d.shop?'Skins, ambiances, cadres et fêtes':'Ambiances, cadres et fêtes',own+' / '+all+' débloqués','y');
    h+=groupe('Partie rapide',niv);
    /* peu de choix : une seule rangée, sinon une rangée par sorte */
    if(pl.length>1){h+=groupe('À plusieurs sur cet écran',pl)+groupe('Autres modes',au.concat(bt))}
    else h+=groupe(!au.length&&!pl.length?'Personnaliser':niv.length||!t?'Autres modes':'Autres façons de jouer',au.concat(pl,bt));
    h+='<section class="av-sec av-how"><h3>Comment jouer</h3><div><p>'+(d.grand?clean(C._intro):typeof d.intro==='function'?d.intro('solo'):d.intro||'')+'</p><p class="av-k">'+(d.grand?PP.$(id+'-keys').innerHTML:typeof d.keys==='function'?d.keys(C.mode):d.keys||'')+'</p></div></section>';
    panel(C).innerHTML=h}
  var NODE=[[7,74],[25,82],[43,70],[61,82],[80,72],[92,46],[74,28],[55,36],[36,24],[15,34]];
  function map(C,k,w,sel){var id=C.id,o=data(id),dn=done(id,k);o.k=k;if(w==null)w=Math.min(NW-1,Math.floor(Math.min(dn,TOT-1)/NL));if(sel==null)sel=Math.floor(Math.min(dn,TOT-1)/NL)===w?Math.min(dn,TOT-1):w*NL;C.sel=sel;C.w=w;C.scr='map';open(C);
    var W=WO[w],h='<div class="av-h"><button type="button" class="av-back" data-a="menu">← Menu</button><h3>Aventure</h3><span class="av-tot">'+sum(id)+' ★</span></div><div class="av-t" role="tablist">'+DIF.map(function(D,i){return '<button type="button" role="tab" aria-selected="'+(i===k)+'" class="'+(i===k?'on':'')+'" style="--c:'+D.c+'" data-a="d:'+i+'"><b>'+D.n+'</b><i>'+sum(id,i)+' / '+TOT*3+' ★</i></button>'}).join('')+'</div>';
    h+='<div class="av-map w'+w+'" style="--c:'+W.c+'"><div class="av-wh"><button type="button" data-a="w:'+(w-1)+'"'+(w?'':' disabled')+' aria-label="Monde précédent">◀</button><span><b>Monde '+(w+1)+' · '+wnom(id,w)+'</b><i>'+wtxt(id,w)+'</i></span><button type="button" data-a="w:'+(w+1)+'"'+(w<NW-1?'':' disabled')+' aria-label="Monde suivant">▶</button></div><div class="av-path"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="'+curve()+'"/><path class="b" d="'+curve()+'"/></svg>';
    NODE.forEach(function(p,i){var n=w*NL+i,op=n<=dn,s=starsAt(id,k,n);h+='<button type="button" class="av-l'+(op?'':' off')+(s?' ok':'')+(n===sel?' sel':'')+(i===NL-1?' boss':'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%" data-a="n:'+n+'"'+(op?'':' disabled')+' aria-label="Niveau '+(n+1)+(op?'':' bloqué')+'"><b>'+(op?n+1:'<svg viewBox="0 0 16 16"><path d="M4 7V5a4 4 0 0 1 8 0v2h1v7H3V7zm2 0h4V5a2 2 0 0 0-4 0z"/></svg>')+'</b>'+(s?'<i>'+'★'.repeat(s)+'<u>'+'★'.repeat(3-s)+'</u></i>':'')+(n===sel?me(46):'')+'</button>'});
    panel(C).innerHTML=h+'</div></div>'+detail(id,k,sel,dn)}
  function curve(){var s='M'+NODE[0].join(' ');for(var i=1;i<NODE.length;i++){var a=NODE[i-1],b=NODE[i],p=NODE[i-2]||a,q=NODE[i+1]||b;s+=' C'+[a[0]+(b[0]-p[0])/6,a[1]+(b[1]-p[1])/6,b[0]-(q[0]-a[0])/6,b[1]-(q[1]-a[1])/6].map(function(v){return v.toFixed(1)}).join(' ')+' '+b.join(' ')}return s}
  function detail(id,k,n,dn){var L=level(id,k,n),x=[];if(L.sp!==1)x.push('Vitesse ×'+L.sp.toFixed(2).replace('.',','));if(L.lim)x.push('Temps : '+L.lim+' s');if(L.rv)x.push('Un robot fait la course');
    var g=L.win?'<span>Gagne = ★★★</span>':[1,2,3].map(function(i){return '<span><em>'+'★'.repeat(i)+'</em> '+(L.low?'≤ ':'')+fr(L.g[i-1])+' '+L.u+'</span>'}).join('');
    return '<div class="av-b"><div><b>Niveau '+(n+1)+'</b><i>'+goalTxt(L)+(x.length?' · '+x.join(' · '):'')+'</i><div class="av-s">'+g+'</div></div><button type="button" class="av-play" data-a="jouer"'+(n<=dn?'':' disabled')+'>Jouer</button></div>'}
  function ordi(C){var o=data(C.id),t=T[C.id];open(C);C.scr='ordi';panel(C).innerHTML='<div class="av-h"><button type="button" class="av-back" data-a="menu">← Menu</button><h3>Contre l\'ordi</h3></div><p class="av-p">Course en direct : le premier qui atteint l\'objectif gagne. Si tu perds en route, il faut être devant et avoir fait au moins la moitié de l\'objectif pour gagner.</p><div class="av-g bots">'+BOTS.map(function(b,i){return '<button type="button" class="av-c bot" data-a="b:'+i+'"><span class="av-bt" style="--c:'+DIF[i].c+'">'+robot(DIF[i].c,i)+'</span><span class="av-n">'+b.n+'</span><span class="av-d">'+b.d+'</span><span class="av-x">Objectif '+fr(botGoal(t,i))+' '+t[2]+(o.b[i]?' · battu '+o.b[i]+' fois':'')+'</span></button>'}).join('')+'</div>'}
  function botGoal(t,i){var g=t[0]*BOTS[i].f;if(t[3]&&t[3].max)g=Math.min(g,t[3].max*.85);return nice(g)}
  function robot(c,i){return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6v8" stroke="#141210" stroke-width="3"/><circle cx="32" cy="6" r="4" fill="'+c+'" stroke="#141210" stroke-width="2.5"/><rect x="10" y="14" width="44" height="34" rx="'+[14,9,4,2][i]+'" fill="'+c+'" stroke="#141210" stroke-width="3"/><rect x="17" y="21" width="30" height="13" fill="#141210"/>'+(i===3?'<path d="M20 24l9 4-9 2zM44 24l-9 4 9 2z" fill="#f3c623"/>':'<circle cx="25" cy="27.5" r="3.4" fill="#f1ece2"/><circle cx="39" cy="27.5" r="3.4" fill="#f1ece2"/>')+'<path d="'+['M25 41q7 4 14 0','M25 41h14','M24 39h16v4H24z','M24 43l4-4 4 4 4-4 4 4'][i]+'" fill="none" stroke="#141210" stroke-width="2.5"/><path d="M20 48v8h24v-8" fill="#8a8378" stroke="#141210" stroke-width="3"/></svg>'}
  function picPerso(d,l,i){if(!d.shop||l.l!==d.shop.l||!l.l.some(function(x){return x.o}))return '';try{return PP.perso.img(Object.assign({},PP.perso.get(),i.o||{}),96,'av-pic')}catch(e){return ''}}
  function shop(C){var d=INFO[C.id],c=coins();open(C);C.scr='shop';panel(C).innerHTML='<div class="av-h"><button type="button" class="av-back" data-a="menu">← Menu</button><h3>'+(d.shop?esc(d.shop.n):'Boutique')+'</h3><span class="av-tot">'+COIN+fr(c)+'</span></div>'+shopLists(d).map(function(l){var w=worn(l.k,l.l);return '<h4 class="av-sh">'+esc(l.n)+'</h4><div class="av-g shop">'+l.l.map(function(i){var ow=owns(l.k,i),on=w.id===i.id;return '<button type="button" class="av-c it'+(on?' on':'')+(ow?'':' lock')+'" data-a="i:'+l.k+':'+i.id+'"><span class="av-sw" data-t="'+(l.k==='cadre'?'cadre':l.k==='amb'?'amb':'')+'" data-cadre="'+i.id+'" style="--cad:'+(Array.isArray(i.c)?i.c[0]:i.c)+(i.f?';filter:'+i.f:'')+'">'+(i.t||picPerso(d,l,i))+'</span><span class="av-n">'+esc(i.n)+'</span><span class="av-x">'+(on?'Équipé':ow?'Choisir':COIN+fr(i.p))+'</span></button>'}).join('')+'</div>'}).join('')+'<p class="av-p">Tu gagnes des zgegcoins en réussissant des niveaux, en battant les robots et en faisant des records. Les ambiances, les cadres et les fêtes servent dans tous les mini-jeux.</p>'}
  function buy(C,k,i){var l=shopLists(INFO[C.id]).filter(function(x){return x.k===k})[0],it=by(l.l,i),g=gl();if(!owns(k,it)){var c=coins();if(c<it.p){PP.toast('Il te manque '+(it.p-c)+' zgegcoins','warn');K.sfx('lose');return}PP.store('zg',c-it.p);try{PP.zg.refresh()}catch(e){}g.o[k+':'+it.id]=1;PP.toast(it.n+' : c\'est à toi !','ok');K.sfx('win')}else K.sfx('ui');g[k]=it.id;PP.text('av-shop',JSON.stringify(g));frame(C);shop(C)}

  /* ---------- lancer une partie ---------- */
  function play(C,run){if(INFO[C.id].grand){playG(C,run);return}C._av=run;C.onBtn=null;shut(C);frame(C);var st=C.cv.parentNode;
    var w=mode(C);if(C.mode!==w){C.mode=w;C._skip=1;try{C.d.setup(C)}finally{C._skip=0}C.loop()}
    C.d.start(C);C.go();if(C.onresize)C.onresize();if(document.body.classList.contains('pp-touch')&&window.PP_fs&&!PP_fs.isOn(st))setTimeout(function(){if(!PP_fs.isOn(st))PP_fs.toggle(st)},30);else try{st.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}}
  function full(C){var st=C.cv.parentNode;if(document.body.classList.contains('pp-touch')&&window.PP_fs&&!PP_fs.isOn(st))setTimeout(function(){if(!PP_fs.isOn(st))PP_fs.toggle(st)},30);else try{st.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}}
  /* grands jeux : on prépare le mode, on saute l'écran « Jouer » et on attend C.best / C.win / C.over */
  function playG(C,run){var id=C.id,ownMenu=INFO[id].grand===2;C.stop();run.live=0;C._av=run;C.onBtn=null;shut(C);frame(C);strip(C,false);
    C.mode=run.t==='m'?run.m:T[id][3].m[Math.min(run.L.k,T[id][3].m.length-1)];view(C).querySelectorAll('.ag-modes .mode').forEach(function(b){b.classList.toggle('on',b.dataset.m===C.mode)});
    C._skip=1;try{C.d.setup(C);C.loop();if(!ownMenu)C.d.start(C)}finally{C._skip=0}
    if(!ownMenu){run.live=run.t==='n'?1:0;if(run.live){run.e=strip(C,true);run.h='';draw(C,{score:0},run)}C.go()}full(C)}
  function back(C){var m=PP.$(C.id+'-msg'),o=PP.$(C.id+'-ov');if(m&&o&&!o.hidden&&!m.querySelector('[data-av=menu]'))m.insertAdjacentHTML('beforeend',links())}
  function hook(C){if(C._avh)return;C._avh=1;var ov=C.over,be=C.best,wi=C.win;
    C.best=function(k,v,low){var R=C._av;if(v!=null&&k!=='av'&&R&&R.live)R.v=v;return be.call(C,k,v,low)};
    C.win=function(){if(C._av&&C._av.live)C._av.won=1;return wi.call(C)};
    C.over=function(t,m,b,cb){var R=C._av;if(R&&R.live&&!C._skip){R.live=0;var o=T[C.id][3],bad=o.low&&R.v==null;finish({score:R.v||0},C,R,'<b>'+esc(t)+'</b> '+(m||''),bad,!!R.won);return}
      ov.call(C,t,m,b,cb);if(C._first)C._intro=m||'';if(R&&!salon(C)&&!C._skip&&INFO[C.id].grand===1)back(C)}}
  /* texte d'aide sans les boutons ni les cartes de l'écran de départ d'origine */
  function clean(h){var e=document.createElement('div');e.innerHTML=h||'';e.querySelectorAll('button,input,select,svg,div,section,ul,label,span').forEach(function(x){x.remove()});return e.innerHTML.replace(/(<br>\s*)?Record[^<]*<b>[^<]*<\/b>/g,'').replace(/(<br>\s*)?(Choisis [^<:]*:?|Record[^<]*—)\s*(?=<br>|$)/g,'').replace(/(<br>\s*)+$/,'')}
  function grand(id,ty){var def=PP.arcade.defs&&PP.arcade.defs[id];if(!def)return;INFO[id]={id:id,grand:ty,shop:PP.avSkins&&PP.avSkins(id)};
    var setup=def.setup,step=def.step,close=def.close;
    def.setup=function(C){CT[id]=C;hook(C);if(C._skip||(C._av&&C._av.t==='m'&&ty===2&&!salon(C)))return setup.call(def,C);
      /* C._rgo : départ d'un concours de salon (le mode solo est lancé par arcade.js) : pas d'écran de menu par-dessus */
      strip(C,false);C._av=null;if(salon(C)||C._rgo){shut(C);view(C).classList.remove('av-solo');return setup.call(def,C)}
      C._first=1;try{setup.call(def,C)}finally{C._first=0}C.hide();view(C).classList.add('av-solo');menu(C)};
    if(step)def.step=function(C,dt){var R=C._av,sp=R&&R.t==='n'&&!salon(C)?R.L.sp:1;step.call(def,C,dt*sp)};
    def.close=function(C){if(C){strip(C,false);C._av=null}if(close)return close.apply(def,arguments)}}
  function mode(C){var r=C._av;if(r.t==='m')return r.m;var l=C.L.modes.map(function(m){return m[0]});if(isWin(C.id)&&r.t==='n')return r.L.k===0&&l.indexOf('facile')>=0?'facile':l[0];if(C.id==='mjsudoku'||C.id==='mille')return ['facile','solo','dur','dur'][r.L?r.L.k:Math.min(2,r.i||0)];return l.indexOf('solo')>=0?'solo':l[0]}
  function act(C,a,b){var p=a.split(':'),id=C.id,o=data(id);if(p[0]!=='i')K.sfx('ui');
    if(a==='menu')menu(C);else if(a==='aventure')map(C,o.k||0);else if(a==='ordi')ordi(C);else if(a==='shop')shop(C);
    else if(a==='suite'){var k=o.k||0;play(C,{t:'n',L:level(id,k,Math.min(TOT-1,done(id,k)))})}
    else if(p[0]==='d')map(C,+p[1]);else if(p[0]==='w')map(C,o.k||0,+p[1]);else if(p[0]==='n')map(C,o.k||0,C.w,+p[1]);
    else if(a==='jouer')play(C,{t:'n',L:level(id,o.k||0,C.sel)});
    else if(p[0]==='b')play(C,{t:'b',i:+p[1],F:botGoal(T[id],+p[1])});
    else if(p[0]==='m')play(C,{t:'m',m:p[1]});else if(p[0]==='i')buy(C,p[1],p.slice(2).join(':'))}

  /* ---------- pendant la partie : objectif, étoiles, temps, robot ---------- */
  function salon(C){return C.mode==='online'||(C.mode==='v1'&&PP.net&&PP.net.inRoom())}
  function strip(C,on){var st=C.cv.parentNode,e=st.querySelector('.av-hud');if(!on){if(e)e.remove();return null}if(!e){e=document.createElement('div');e.className='av-hud';st.insertBefore(e,st.querySelector('.overlay'))}return e}
  function draw(C,S,R){var h,L=R.L;if(R.t==='n'){if(T[C.id][3]&&T[C.id][3].g)h='<b>Niveau '+(L.n+1)+' · '+(L.win?'gagne la partie':(L.low?'≤ ':'')+fr(L.g[0])+' '+L.u)+'</b>'+(L.win?'':'<b class="g">★★ '+fr(L.g[1])+' · ★★★ '+fr(L.g[2])+'</b>');else if(L.win)h='<b>Niveau '+(L.n+1)+' · gagne le match</b>';else if(L.low)h='<b>Niveau '+(L.n+1)+' · ≤ '+fr(L.g[0])+' '+L.u+'</b>';
      else{var m=L.g[2],v=Math.max(0,S.score);h='<b>Niveau '+(L.n+1)+' · '+fr(Math.floor(v))+' / '+fr(v<L.g[0]?L.g[0]:v<L.g[1]?L.g[1]:m)+'</b>'+(L.lim?'<b class="'+(L.lim-R.s<6?'red':'')+'">'+Math.max(0,Math.ceil(L.lim-R.s))+' s</b>':'')+'<span class="av-pr"><i style="width:'+Math.min(100,v/m*100).toFixed(1)+'%"></i>'+L.g.map(function(g){return '<u class="'+(v>=g?'on':'')+'" style="left:'+(g/m*100).toFixed(1)+'%">★</u>'}).join('')+'</span>';if(L.rv)h+='<span class="av-pr rv"><i style="width:'+(Math.min(1,R.rv/L.g[0])*L.g[0]/m*100).toFixed(1)+'%"></i><em>Robot</em></span>'}}
    else h='<b>Premier à '+fr(R.F)+' '+T[C.id][2]+'</b><span class="av-pr"><i style="width:'+Math.min(100,S.score/R.F*100).toFixed(1)+'%"></i><em>Toi '+fr(Math.floor(S.score))+'</em></span><span class="av-pr rv"><i style="width:'+Math.min(100,R.rv/R.F*100).toFixed(1)+'%"></i><em>'+BOTS[R.i].n+' '+fr(Math.floor(R.rv))+'</em></span>';
    if(R.h!==h){R.h=h;R.e.innerHTML=h}}
  /* le robot avance par à-coups, comme un vrai joueur */
  function rival(R,dt,F,time){R.nx-=dt;if(R.nx<=0){R.nx=.35+R.rg()*1.1;R.vv=F/time*(.35+R.rg()*1.3)}R.rv=Math.min(F,R.rv+R.vv*dt)}
  function arm(S,C,R){R.S=S;R.s=0;R.rv=0;R.nx=0;R.vv=0;R.h='';R.dn=false;var q=(Date.now()%1e6)+1;R.rg=function(){q=(q*16807)%2147483647;return q/2147483647};R.e=strip(C,true);
    S.end=function(msg,noRec){if(S.over)return;finish(S,C,R,msg,!!noRec,false)};S.win=function(msg){if(S.over)return;finish(S,C,R,msg,false,true)}}
  function after(S,C,R,dt){if(S.over||R.S!==S)return;R.s+=dt;var L=R.L;
    if(R.t==='n'&&!L.win&&!L.low){if(L.end){draw(C,S,R);return}if(L.rv){rival(R,dt,L.g[0],L.rv);if(S.score>=L.g[0]){finish(S,C,R,'');return}if(R.rv>=L.g[0]){finish(S,C,R,'Le robot est arrivé avant toi.');return}}
      if(S.score>=L.g[2]){finish(S,C,R,'');return}if(L.lim&&R.s>=L.lim){finish(S,C,R,'Temps écoulé !');return}}
    if(R.t==='b'){rival(R,dt,R.F,T[C.id][1]*[1.3,1.12,1,.92][R.i]*R.F/T[C.id][0]);if(S.score>=R.F||R.rv>=R.F){finish(S,C,R,'');return}}
    draw(C,S,R)}
  function strs(n){return '<span class="av-st">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'" style="animation-delay:'+i*.18+'s">★</i>'}).join('')+'</span>'}
  function finish(S,C,R,msg,bad,won){S.over=true;R.dn=true;C.stop();draw(C,S,R);strip(C,false);var id=C.id,L=R.L,t,h,ok,next;
    if(R.t==='b'){ok=S.score>=R.F||(R.rv<R.F&&S.score>R.rv&&S.score>=R.F*.5);if(ok){var o=data(id);o.b[R.i]++;save(id);C.win();if(o.b[R.i]===1)earn([5,10,15,25][R.i],BOTS[R.i].n+' battu');party(C);K.sfx('win')}else K.sfx('lose');
      C.over(ok?'Tu bats '+BOTS[R.i].n+' !':BOTS[R.i].n+' gagne','Toi <b>'+fr(Math.floor(S.score))+'</b> · '+BOTS[R.i].n+' <b>'+fr(Math.floor(R.rv))+'</b>'+links('ordi','Changer de robot'),'Revanche',function(){play(C,{t:'b',i:R.i,F:R.F})});return}
    var st=0;if(L.win)st=won?3:0;else if(L.low){if(!bad)st=S.score<=L.g[2]?3:S.score<=L.g[1]?2:S.score<=L.g[0]?1:0}else if(L.rv)st=S.score<L.g[0]?0:R.rv<L.g[0]*.6?3:R.rv<L.g[0]*.82?2:1;else st=S.score>=L.g[2]?3:S.score>=L.g[1]?2:S.score>=L.g[0]?1:0;
    ok=st>0;var first=ok&&setStars(id,L.k,L.n,st);if(ok){C.best('av',sum(id));if(first)earn(DIF[L.k].z+(L.n%NL===NL-1?10:0),'niveau '+(L.n+1)+' réussi');party(C);K.sfx('win')}else K.sfx('lose');
    next=ok&&L.n<TOT-1;var wend=ok&&L.n%NL===NL-1;t=ok?(wend?(L.n===TOT-1?DIF[L.k].n+' terminé !':'Monde '+(L.w+1)+' terminé !'):'Niveau '+(L.n+1)+' réussi !'):'Niveau '+(L.n+1)+' raté';
    h=strs(st)+(L.win?'':'<span class="av-r">'+(L.low&&bad?'Pas terminé':'<b>'+fr(L.low?S.score:Math.floor(S.score))+'</b> '+L.u)+' · objectif '+(L.low?'≤ ':'')+fr(L.g[0])+'</span>')+(!ok&&msg?'<br>'+msg:'');
    var lk='<span class="av-lk">'+(next?'<button type="button" class="mm-link" data-av="again">Rejouer</button>':'')+'<button type="button" class="mm-link" data-av="map">Carte des niveaux</button><button type="button" class="mm-link" data-av="menu">Menu du jeu</button></span>';
    C._last=R;C.over(t,h+lk,next?'Niveau suivant':'Réessayer',function(){play(C,{t:'n',L:next?level(id,L.k,L.n+1):L})})}
  function links(a,n){return '<span class="av-lk">'+(a?'<button type="button" class="mm-link" data-av="'+a+'">'+n+'</button>':'')+'<button type="button" class="mm-link" data-av="menu">Menu du jeu</button></span>'}

  /* ---------- branchement sur PP.mini ---------- */
  var CT={};
  function wrap(def,d){
    var setup=def.setup,start=def.start,step=def.step,close=def.close;
    def.setup=function(C){CT[d.id]=C;strip(C,false);setup(C);if(C._skip)return;C._av=null;if(C.mode==='online'){shut(C);view(C).classList.remove('av-solo');return}
      /* un clic sur un onglet de mode (jeux à plusieurs modes) arrive ici aussi : on revient au menu */
      C.hide();view(C).classList.add('av-solo');menu(C)};
    def.start=function(C){if(C.mode==='online')C._av=null;start(C)};
    def.step=function(C,dt){var R=C._av;if(!R||R.t==='m'||C.mode==='online'){step(C,dt);return}
      var sp=R.L?R.L.sp:1,k=dt*sp,n=k>.05?2:1;for(var i=0;i<n&&!R.dn;i++)step(C,k/n);if(!R.dn)after(R.S,C,R,dt)};
    def.close=function(C){strip(C,false);C._av=null;if(close)close(C)}}
  PP.mini=function(d){
    if(!on(d.id)){base(d);return}
    if(!d.shop&&PP.avSkins)d.shop=PP.avSkins(d.id);INFO[d.id]=d;var A=PP.arcade,init=d.init;
    d.init=function(S,C){S.skin=d.shop?worn('s-'+d.id,d.shop.l):null;if(init)init(S,C);S.C=S.C||C;if(PP.decor)PP.decor(S,C,d.id);if(!S.live||C.mode==='online')return;
      if(C._av&&C._av.t!=='m')arm(S,C,C._av);else{strip(C,false);var e=S.end;S.end=function(m,r){if(S.over)return;e.call(S,m,r);var x=PP.$(d.id+'-msg');if(x)x.insertAdjacentHTML('beforeend',links())}}};
    /* le décor bouge avec le jeu (public, eau, lumières) */
    if(d.three&&d.step){var st0=d.step;d.step=function(S,C,dt){st0(S,C,dt);if(PP.decor)PP.decor.step(S,C,dt)}}
    if(!d.three&&d.draw&&PP.fond){var dr=d.draw;d.draw=function(S,g,C,dt){PP.fond(d.id,S,function(){dr(S,g,C,dt)})}}
    PP.arcade=function(def){wrap(def,d);A(def)};
    try{base(d)}finally{PP.arcade=A}};
  for(var x in base)PP.mini[x]=base[x];
  document.addEventListener('click',function(e){var b=e.target.closest('[data-av]');if(!b)return;var C=CT[PP.cur()];if(!C)return;e.preventDefault();K.sfx('ui');var a=b.dataset.av,R=C._last;C._av=null;strip(C,false);
    if(a==='map')map(C,R.L.k,R.L.w,R.L.n);else if(a==='again')play(C,{t:'n',L:R.L});else if(a==='ordi')ordi(C);else menu(C)});
  /* jeux concernés : tous les mini-jeux de l'accueil sauf les mondes ouverts et les manches de Dernier Debout */
  var OFF={golf:1,arch:1,hoops:1,m3penalty:1,m3neige:1};
  function on(id){if(OFF[id])return false;var L=(window.ARCADE_LIST||[]).filter(function(g){return g.id===id})[0];return !!L&&!L.dd}
  Object.keys(T).forEach(function(id){if(T[id][3]&&T[id][3].g)grand(id,1)});SOLO.forEach(function(id){grand(id,2)});
  /* accès pour la Boutique centrale (shop.js) : ce qui sert partout, puis un rayon par famille de jeux */
  function nomJeu(id){var g=(window.ARCADE_LIST||[]).filter(function(x){return x.id===id})[0];return g?g.n:id}
  PP.avShop={
    rayons:function(){var out=[{id:'partout',n:'Partout',d:'Pour tous les mini-jeux',l:[{k:'amb',n:'Ambiance',l:AM},{k:'cadre',n:'Cadre',l:FR},{k:'fete',n:'Fête de victoire',l:FE}]}],vus=[];
      (PP.avSkins&&PP.avSkins.jeux?PP.avSkins.jeux():[]).forEach(function(id){var s=PP.avSkins(id),f=PP.avSkins.freres(id);if(vus.indexOf(s)>=0)return;vus.push(s);var j=f.filter(function(x){return INFO[x]||T[x]});
        out.push({id:id,n:s.f||s.n,d:f.map(nomJeu).join(', '),jeu:nomJeu(id),jeux:j.length?j:f,l:[{k:'s-'+id,n:s.n,l:s.l}]})});return out},
    owns:owns,worn:function(k,l){return worn(k,l).id},
    buy:function(k,it){if(owns(k,it))return true;var c=coins();if(c<it.p){PP.toast('Il te manque '+(it.p-c)+' zgegcoins','warn');return false}
      PP.store('zg',c-it.p);try{PP.zg.refresh()}catch(e){}var g=gl();g.o[k+':'+it.id]=1;PP.text('av-shop',JSON.stringify(g));PP.avShop.equip(k,it);PP.toast(it.n+' : c\'est à toi ! (−'+fr(it.p)+' zgegcoins)','ok');try{PP.sfx&&PP.sfx.play('win')}catch(e){}return true},
    equip:function(k,it){if(!owns(k,it))return false;var g=gl();(k.indexOf('s-')===0&&PP.avSkins.freres?PP.avSkins.freres(k.slice(2)).map(function(j){return 's-'+j}):[k]).forEach(function(q){g[q]=it.id});PP.text('av-shop',JSON.stringify(g));return true}};
  PP.aventure={level:level,table:T,dif:DIF,games:INFO,ct:CT,play:play,menu:menu};

  /* ---------- classements : record et étoiles de chaque mini-jeu ---------- */
  function boards(){if(!PP.lb||!PP.lb.add)return;Object.keys(INFO).forEach(function(id){var t=T[id],l=[],o=t&&t[3]||{};if(t)l.push(['ag-'+id+'-av','Étoiles',0,' ★']);if(!INFO[id].grand&&INFO[id].rec!==false&&t&&!INFO[id].recKey)l.push(['ag-'+id+'-solo','Record',o.low?1:0,' '+t[2]]);if(INFO[id].recKey&&id==='mjsudoku')l.push(['ag-mjsudoku-solo','Record',1,' s']);if(l.length)PP.lb.add(id,l)})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boards);else boards();
})();

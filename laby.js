/* Pixel Pause — Labyrinthe 3D (refait le 01/01/2027). Règles : laby-moteur.js. Images 3D : laby-monde.js. Sons : laby-son.js. Menu, parcours et salon : grilles.js.
   Une partie P = {S : le labyrinthe (moteur), ph : 'carte' (annonce) | 'jeu' | 'finit', L : le niveau du parcours, mk : le mode, salon : le mode de salon}.
   En salon, chacun bouge chez lui et envoie sa position ; le chef fait vivre les monstres, compte les points et enchaîne les manches. */
(function(){
  'use strict';
  var X=PP_LABY,Q=PP_GRILLES,So=PP_LABY_SON,net=PP.net,esc=PP.esc,ID='maze',PM=12,P=null,HO=null,CC=null,A,D=null,TC={},LEG=!!window.PP_LEGER,COUR=null;
  var DIF=[{id:'easy',n:'Facile',c:'#1f9d5a',t:'Petits labyrinthes, monstres lents, 4 vies contre la peur',d:0,v:.82},{id:'mid',n:'Moyen',c:'#2b6fb8',t:'Plus grand, avec une clé à trouver et des pièges',d:.33,v:.93},{id:'hard',n:'Difficile',c:'#b8690c',t:'Très grand, 2 clés, et des monstres rapides',d:.66,v:1.02},{id:'exp',n:'Expert',c:'#c42a12',t:'Immense, 3 clés, et une seule vie contre la peur',d:1,v:1.1}];
  /* th = le monde dans laby-monde.js ; s = le décor du parcours */
  var WO=[{n:'Les catacombes',c:'#8a5a34',s:'chateau',th:0,t:'Trouve la sortie, et évite les pics',g:'Le Mort-vivant'},{n:'La forêt',c:'#3f8f3a',s:'foret',th:1,t:'Nouveau : des trous à sauter et des bêtes qui te courent après',g:'La Bête des haies'},{n:'Le palais de glace',c:'#3f7fae',s:'neige',th:2,t:'Nouveau : ça glisse',g:'Le Yéti'},
    {n:'La pyramide',c:'#b8780c',s:'desert',th:6,t:'Nouveau : des grilles à ouvrir avec un levier',g:'La Momie'},{n:'Le temple du feu',c:'#a5301c',s:'volcan',th:3,t:'Nouveau : des lance-flammes, passe au bon moment',g:'Le Golem de lave'},{n:'L\'usine',c:'#5b6270',s:'usine',th:4,t:'Nouveau : des tapis roulants',g:'Le Robot fou'},
    {n:'Le manoir hanté',c:'#7a2440',s:'nuit',th:7,peur:1,t:'Horreur : l\'Ombre avance quand tu ne la regardes pas',g:'Le Majordome'},{n:'Le champ de maïs',c:'#7d6a1e',s:'foret',th:8,peur:1,t:'Horreur : quelque chose court dans le maïs',g:'L\'Épouvantail'},{n:'L\'hôpital abandonné',c:'#2f6f64',s:'usine',th:9,peur:1,t:'Horreur : les patients sont toujours là',g:'Le Docteur'},{n:'Le néant',c:'#5a3aa8',s:'nuit',th:5,t:'Nouveau : des téléporteurs, et tous les pièges d\'avant',g:'Le Gardien du vide'}];
  var NB=WO.length*PM,NOM=['Premiers pas','Le grand tour','La clé perdue','Les détours','Le passage piégé','Contre la montre','La salle oubliée','On te suit','Nuit noire','Le long couloir','Le dernier virage'],
    FO=['carre','carre','cercle','croix','carre','losange','nuage','anneau','carre','triangle','sablier','carre'],OBJ={cle:['clé','clés'],page:['page','pages'],poupee:['poupée','poupées'],fusible:['fusible','fusibles']},GE=[0,0,0,0,'fusible',0,0,'page','poupee','fusible'];
  /* temps pour la 3e étoile, mesuré niveau par niveau sur le meilleur chemin */
  var PAR=[40,35,50,45,110,65,65,80,125,60,95,155,55,50,50,60,50,50,70,115,80,65,160,110,75,65,130,75,70,65,125,70,150,145,195,155,65,55,80,65,105,90,90,140,115,145,175,155,65,80,35,175,100,80,140,135,195,170,145,105,100,65,80,95,80,95,100,155,150,150,155,190,120,90,90,110,100,185,140,205,185,205,335,140,75,105,90,110,200,110,200,215,185,180,165,140,100,75,75,125,185,125,160,125,255,160,160,305,70,85,190,90,135,115,160,240,195,220,195,205];
  var BIS={35:1,61:1,67:1,110:1,118:1};
  function objet(th,n){var o=OBJ[GE[th]||'cle'];return o[n>1?1:0]}
  function fem(th){return GE[th]!=='fusible'}
  function trouve(th,n){return n?'Trouve '+(n>1?'les '+n+' '+objet(th,n):(fem(th)?'la ':'le ')+objet(th,1))+', puis la sortie':'Trouve la sortie'}

  /* ---------- niveaux : 6 = contre la montre, 9 = dans le noir, 12 = le gardien du monde ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,W=WO[w],d=n/(NB-1),L={i:i,num:n,w:w,c:W.c,d:d,k:i===5?'chrono':i===8?'noir':i===11?'boss':'perdu',peur:W.peur};
    var N=Math.round(5+i*.42+w*.62-(i>7?1:0)),cle=i===5?(w>2?1:0):n<2?0:Math.min(5,1+(i>3?1:0)+(i>9?1:0)+(w>3&&i>6?1:0)+(W.peur?1:0)),K={th:W.th,N:Math.max(5,Math.min(15,N)),f:N>=8?FO[(i+w)%12]:'carre',b:.07+(w%3)*.03,sal:i>1?1+(i>6?1:0)+(w>5?1:0):0,cle:cle,pc:5+Math.floor(i/3)+(w>4?1:0),tr:{},mon:[],v:.84+d*.18,nuit:i===8||W.peur?1:0};
    var t=K.tr,e=Math.floor(i/3);
    if(w!==1&&w!==7)t.pics=(w===0?(i>1?1+e:0):Math.floor((i+w)/5));if(w===1||w>2&&!W.peur)t.trou=w===1?1+Math.floor(i/3):i%3===1?1:0;if(w===2||w===9&&i%4===2)K.gl=1;if(w===3||w>4&&i%4===3)t.grille=w===3&&i>4?2:1;if(w===4||w===5&&i>5||w===9)t.feu=w===4?1+e:1;if(w===5||w===9&&i>3)t.tapis=w===5?2+e:1;if(w===9)t.tele=1+(i>6?1:0);
    if(L.k==='boss')K.mon=[['rodeur',1]];else if(!W.peur&&L.k!=='chrono'){if(w===0){if(i>6)K.mon=[['fantome',1]]}else if(i>1)K.mon=[[w===9?'fantome':'rodeur',1+(i>8?1:0)]].concat(w>3&&i>5&&w!==9?[['fantome',1]]:w===9&&i>4?[['rodeur',1]]:[])}
    if(W.peur&&L.k!=='boss'){K.mon=w===6?[['ombre',1+(i>6?1:0)]]:w===7?[['rodeur',1+(i>6?1:0)]]:[[i%2?'ombre':'rodeur',1],['fantome',i>5?1:0]];K.spawn=32-i;K.max=2+(i>7?1:0);K.sortes=w===6?['ombre','rodeur']:w===7?['rodeur']:['rodeur','ombre']}
    if(L.k==='boss'){K.v=1.0+d*.08;K.acharne=7;K.vies=3;K.spawn=0;if(W.peur)K.mon.push(['ombre',1])}else if(W.peur)K.vies=3;if(K.nuit)K.pile=2+(K.N>9?1:0);if(L.k==='boss')L.boss=1;
    L.K=K;L.n=L.boss?W.g:W.peur&&i===0?'Bienvenue':W.peur&&i===7?'Il est derrière toi':NOM[i];
    L.but=L.boss?'Échappe-lui et sors avec '+(cle>1?'les '+cle+' '+objet(W.th,cle):(fem(W.th)?'la ':'le ')+objet(W.th,1)):L.k==='chrono'?'Trouve la sortie avant la fin du temps':trouve(W.th,cle);
    L.t3=PAR[n]||120;L.lim=L.k==='chrono'?Math.round(L.t3*1.3/5)*5+10:0;
    L.e=['Trouve la sortie','Ramasse toutes les pièces',L.lim?'Toutes les pièces avec 10 secondes d\'avance':K.vies?'Toutes les pièces sans te faire attraper':'Toutes les pièces en '+Q.duree(L.t3)+' au plus'];return L}
  function etoilesDe(p){var S=p.S,L=p.L;if(S.got<S.pieces.length)return 1;return (L.lim?L.lim-X.temps(S)<10:L.K.vies?S.pris>0:X.temps(S)>L.t3)?2:3}

  /* ---------- réglage : les screamers ---------- */
  function cris(){return PP.text('mz-cris')!=='non'}
  function plus(){var o=cris();return '<div class="lb-cris" role="radiogroup" aria-label="Screamers"><span>Screamers</span><button type="button" role="radio" aria-checked="'+o+'" data-gr="x:oui">Oui</button><button type="button" role="radio" aria-checked="'+!o+'" data-gr="x:non">Non</button></div>'}

  /* ---------- une partie ---------- */
  function partie(K,o){var p={ph:'carte',ct:1.9,t:0,h:0,c:'#8a5a34',titre:'',regle:'',live:true,nv:0};for(var k in o)p[k]=o[k];if(K)met(p,K,o&&o.g);return p}
  function graine(){return 1+Math.floor(Math.random()*1e6)}
  function met(p,K,g){var S=p.S=X.neuf(K,g||graine());p.h0=0;p.peur=WO.some(function(w){return w.th===K.th&&w.peur});S.scream=p.live&&p.peur&&cris();S.ev=p.live?function(e,a,b){evt(p,e,a,b)}:function(){};if(p.gd)S.mon.forEach(function(m){m.garde=1});p.dir={t:14+Math.random()*10,faux:0,c:0};p.carte=null;p.amx=null;return S}
  function pan(S,o){var a=Math.atan2(-(o.x-S.j.x),-(o.z-S.j.z))-S.j.yaw;return -Math.sin(a)}
  function dit(p,t,s,c){p.dit=t;p.ditT=s||2.6;p.ditC=c||''}
  function evt(p,e,a,b){var S=p.S,C=CC,sx=PP.sfx;
    if(e==='marche')So.pas(S.K.th,a);else if(e==='saut')So.saut();else if(e==='pose')So.pose();
    else if(e==='piece'){So.piece();if(p.surPiece)p.surPiece(p,a);else if(S.got===S.pieces.length)dit(p,'Toutes les pièces !',2.4)}
    else if(e==='cle'){So.cle();if(!b&&p.surCle)p.surCle(S.cles.indexOf(a));dit(p,S.reste?(b?b+' : ':'')+'Encore '+S.reste+' '+objet(S.K.th,S.reste):'La sortie est ouverte !',2.8)}
    else if(e==='levier'){So.grille(pan(S,a));if(!b&&p.surLevier)p.surLevier(S.grilles.indexOf(a));dit(p,'Une grille vient de s\'ouvrir',2.6)}
    else if(e==='pile'){So.pile();dit(p,'Lampe rechargée',1.8)}
    else if(e==='mal'){So.mal(a);D.tremble(1);C.pop('+5 s','#ff5a3c','44px');flash('mal')}else if(e==='trou')So.trou();else if(e==='tele'){So.tele();flash('tele')}
    else if(e==='ferme'){So.ferme();dit(p,'La porte est fermée, il manque '+S.reste+' '+objet(S.K.th,S.reste),2.8,'non')}
    else if(e==='vu'){So.vu(pan(S,a));if(!p.peur)dit(p,'On t\'a vu, cours !',2,'non')}else if(e==='semé'&&!p.peur)dit(p,'Tu l\'as semé',1.8);else if(e==='ombre')So.grogne('ombre',.7,pan(S,a));
    else if(e==='arrive')So.grogne(a.t,.6,pan(S,a));
    else if(e==='pris'){if(S.scream){D.cri(a,1.35);So.cri(a.t);D.tremble(1);flash('cri')}else{So.mal();flash('noir')}if(document.body.classList.contains('pp-touch')&&navigator.vibrate)try{navigator.vibrate(S.scream?[60,40,160]:60)}catch(x){}p.cache=1}
    else if(e==='retour'){p.cache=0;dit(p,S.vies?'Encore '+S.vies+(S.vies>1?' vies':' vie'):'Attrapé, tu repars du début',2.6,'non');if(!S.vies)C.pop('+10 s','#ff5a3c','44px')}
    else if(e==='sortie'){So.porte();p.ph='finit';p.ft=.9}
    else if(e==='fin'){p.ph='finit';p.ft=.25}}

  /* ---------- la peur : lumières qui lâchent, bruits, silhouettes, et rarement un faux monstre ---------- */
  function peur(p,dt){var S=p.S,d=p.dir,j=S.j;if(d.nt>0){d.nt-=dt;var k=Math.floor(d.nt/.28);D.lum(d.nt<=0?1:d.noir?d.nt<.5?1-d.nt*1.7:.1:k%2?.25:1);S.coupe=d.nt>0&&!d.noir&&k%2&&S.pris>=0?1:0;if(d.nt<=0){S.coupe=0;d.noir=0}}
    if(D.criActif()||j.gel>0)return;if((d.t-=dt)>0)return;var f=A?A.diff():0;d.t=(17+Math.random()*18)*(p.L?1:1.1-f*.13);d.c++;var r=Math.random(),pn=(Math.random()<.5?-1:1)*(.4+Math.random()*.6);
    if(r<.34)So.frisson(Math.random()*5|0,pn);else if(r<.56){d.nt=1.4;So.frisson(0,pn)}else if(r<.72&&d.c>1){d.nt=3.2;d.noir=1;So.noir()}
    else if(r<.9){/* au bout du couloir, quelqu'un */var b=null,bd=9;[-.5,-.25,0,.25,.5].forEach(function(a){var q=j.yaw+a;for(var l=6;l<22;l+=1){if(!X.voit(S,j.x,j.z,j.x-Math.sin(q)*l,j.z-Math.cos(q)*l))break;if(l>bd){bd=l;b=[j.x-Math.sin(q)*l,j.z-Math.cos(q)*l]}}});if(b&&X.libre(S,b[0],b[1],.4)){D.montre(b[0],b[1],1.5);So.frisson(3,0)}else So.frisson(1,pn)}
    else if(S.scream&&!d.faux&&S.t>35&&!S.mon.some(function(m){return m.et==='chasse'})){d.faux=1;D.cri({t:['rodeur','ombre','fantome'][Math.random()*3|0]},.75);So.cri('fantome');D.tremble(.7);flash('cri')}else So.frisson(2,pn)}

  /* ---------- commandes ---------- */
  var CL={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'g',KeyD:'d',ArrowLeft:'tg',ArrowRight:'td',ShiftLeft:'run',ShiftRight:'run'};
  function commande(p,dt){var c=p.S.j.c,j=p.S.j;c.f=(TC.f?1:0)-(TC.b?1:0);c.s=(TC.d?1:0)-(TC.g?1:0);c.run=TC.run?1:0;j.yaw+=((TC.tg?1:0)-(TC.td?1:0))*2.3*dt}
  function tourne(dx,dy){var p=P;if(!p||p.ph==='finit'||p.S.oeil||!CC||!CC.running||p.S.j.gel>0)return;var s=.0024*(PP.settings?PP.settings.sens/100:1),o=p.S.j;o.yaw-=dx*s;o.pit=Math.max(-1,Math.min(1,o.pit-dy*s))}
  document.addEventListener('mousemove',function(e){if(PP.cur()===ID&&P&&document.pointerLockElement&&document.pointerLockElement===PP.$('maze-cv'))tourne(e.movementX,e.movementY)});
  /* au doigt : glisser n'importe où sur l'image pour tourner la tête */
  function doigts(C){var cv=C.cv,id=null,x,y;if(cv._laby)return;cv._laby=1;
    cv.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;e.preventDefault();passe();if(id===null){id=e.pointerId;x=e.clientX;y=e.clientY;try{cv.setPointerCapture(id)}catch(q){}}});
    cv.addEventListener('pointermove',function(e){if(e.pointerId!==id)return;tourne((e.clientX-x)*2.5,(e.clientY-y)*2.1);x=e.clientX;y=e.clientY});['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(e){if(e.pointerId===id)id=null})})}
  function passe(){if(P&&P.ph==='carte'&&!P.salon&&P.t>.5&&P.t<P.ct-.25)P.t=P.ct-.25}
  function capture(C){if(C.cv.requestPointerLock&&document.pointerLockElement!==C.cv&&matchMedia('(hover:hover)').matches)try{var r=C.cv.requestPointerLock();if(r&&r.catch)r.catch(function(){})}catch(e){}}
  function lache(){if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock()}
  function grandeCarte(p){if(p.ph!=='jeu'||p.S.j.gel>0||p.sansCarte)return;if(p.gc){p.gc=0;return}p.gc=5;if(!p.S.K.vies&&!p.salon){p.S.pen+=5;CC.pop('+5 s','#ff5a3c','44px')}So.piece()}

  /* ---------- l'affichage par-dessus l'image ---------- */
  var HU=null,IC={cle:'<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M8 3a6 6 0 1 1-1.500 11.800A6 6 0 0 1 8 3zm0 3.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM13 8h10v3.500h-2V15h-3v-3.500h-5z"/></svg>',page:'<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M5 2h14v20H5zM8 6v2h8V6zm0 4v2h8v-2zm0 4v2h5v-2z"/></svg>',poupee:'<svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="4"/><path d="M8 11h8v1h5v3h-5v8h-3v-4h-2v4H8v-8H3v-3h5z"/></svg>',fusible:'<svg viewBox="0 0 24 24"><path d="M8 2h8v4H8zM8 18h8v4H8zM7 7h10v10H7z"/></svg>',
    piece:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 5.500l2 4.300 4.600.6-3.400 3.200.9 4.600L12 16l-4.100 2.200.9-4.600-3.400-3.200 4.600-.6z" fill="#8a5a06"/></svg>',coeur:'<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2 11 2 7.500A5 5 0 0 1 12 6a5 5 0 0 1 10 1.500C22 11 20 15 12 21z"/></svg>',court:'<svg viewBox="0 0 24 24"><path d="M13 1 4 14h6l-1 9 10-14h-7z"/></svg>',pile:'<svg viewBox="0 0 24 24"><path d="M7 4h3V1h4v3h3v19H7z"/></svg>'};
  function hud(C){var st=C.cv.parentNode;if(HU&&HU.e.parentNode===st)return HU;var e=document.createElement('div');e.className='lb-hud';e.setAttribute('aria-hidden','true');e.innerHTML='<div class="lb-vi"></div><div class="lb-noms"></div><div class="lb-h"><span class="lb-c o"></span><span class="lb-c p"></span><span class="lb-v"></span></div><b class="lb-t"></b><canvas class="lb-m" width="300" height="300"></canvas><div class="lb-b"><span class="s">'+IC.court+'<i></i></span><span class="l">'+IC.pile+'<i></i></span></div><p class="lb-d"></p><div class="lb-fl"></div><canvas class="lb-g" width="900" height="900"></canvas><div class="lb-an"><small></small><b></b><p></p><i></i></div><div class="lb-rg"></div>';st.appendChild(e);
    HU={e:e,v:{}};['vi','noms','t','m','d','fl','g','an','rg','v'].forEach(function(k){HU[k]=e.querySelector('.lb-'+k)});HU.o=e.querySelector('.lb-c.o');HU.p=e.querySelector('.lb-c.p');HU.s=e.querySelector('.lb-b .s');HU.l=e.querySelector('.lb-b .l');return HU}
  function ecrit(e,k,h,html){if(HU.v[k]===h)return;HU.v[k]=h;if(html)e.innerHTML=h;else e.textContent=h}
  function style(e,k,p,v){if(HU.v[k]===v)return;HU.v[k]=v;e.style.setProperty(p,v)}
  function flash(k){if(!HU)return;var e=HU.fl;e.className='lb-fl';void e.offsetWidth;e.className='lb-fl '+k}
  function affiche(C,p){var h=hud(C),S=p?p.S:null,on=!!p&&!p.muet;if(h.on!==on){h.on=on;h.e.hidden=!on}if(!on)return;var j=S.j,K=S.K,v=S.oeil;
    /* annonce */
    var an=p.ph==='carte';if(h.v.an!==(an?p.titre+p.nv:0)){h.v.an=an?p.titre+p.nv:0;h.an.classList.toggle('on',an);if(an){h.an.style.setProperty('--c',p.c);h.an.children[0].textContent=p.sur||'';h.an.children[1].textContent=p.titre;h.an.children[2].textContent=p.regle}}
    if(an)ecrit(h.an.children[3],'ct',p.compte&&p.ct-p.t<=3?String(Math.max(1,Math.ceil(p.ct-p.t))):'');
    var nc=S.cles.length;ecrit(h.o,'o',nc&&!p.sansObjets?IC[D.genre(K.th)]+'<span>'+(nc-S.reste)+' / '+nc+'</span>':'',1);h.o.classList.toggle('ok',!S.reste);
    ecrit(h.p,'p',p.score?p.score(p):S.pieces.length?IC.piece+'<span>'+S.got+' / '+S.pieces.length+'</span>':'',1);
    ecrit(h.v_||(h.v_=h.e.querySelector('.lb-v')),'vi',K.vies?[0,1,2,3].slice(0,K.vies).map(function(i){return '<i'+(i<S.vies?'':' class="n"')+'>'+IC.coeur+'</i>'}).join(''):'',1);
    var t=p.temps?p.temps(p):X.temps(S);ecrit(h.t,'t',t==null?'':p.reste?(p.reste-t<10?Math.max(0,p.reste-t).toFixed(1).replace('.',','):Q.duree(Math.ceil(p.reste-t))):Q.duree(t));h.t.classList.toggle('vite',!!p.reste&&p.reste-t<10);
    style(h.s,'st','--v',Math.round(j.st*50)/50);h.s.classList.toggle('vide',!!j.c.vide);var la=K.nuit||K.pile;h.l.hidden=!la;if(la){style(h.l,'pi','--v',Math.round(j.pile*50)/50);h.l.classList.toggle('vide',j.pile<.2)}
    h.s.parentNode.hidden=!!v;ecrit(h.d,'d',p.ditT>0?p.dit:p.aide||'');h.d.className='lb-d'+(p.ditT>0?' on '+p.ditC:p.aide?' on fixe':'');
    style(h.vi,'vi2','opacity',Math.round(Math.max(p.danger||0,j.inv>0&&j.inv<1.5&&p.ph==='jeu'?.5:0)*20)/20);
    if(!p.sansCarte||v){if((p.cm=(p.cm||0)+1)%3===1)mini(p,h.m.getContext('2d'),300)}h.m.hidden=!!p.sansCarte&&!v;
    var g=p.gc>0;h.g.classList.toggle('on',g);if(g&&p.cm%3===1||g&&!h.gg)entiere(p,h.g.getContext('2d'),900);h.gg=g}
  /* la petite carte : ce qu'on a déjà vu, autour de soi, tournée dans le sens de la marche. La flèche au bord montre où aller. */
  function couleurs(p){return p.peur?['#2a2422','#cbbfae']:['#1d2730','#f1ece2']}
  function trace1(p,g,tout){var S=p.S,M=S.g.length,co=couleurs(p),i,j,v;for(i=0;i<M;i++)for(j=0;j<M;j++){v=S.g[i][j];if(v===1||!tout&&!S.vu[i+','+j])continue;var x=i%2?2*(i-1)+.45:2*i-.45,z=j%2?2*(j-1)+.45:2*j-.45,w=i%2?3.1:.9,h=j%2?3.1:.9;g.fillStyle=v===2?'#e2361b':co[1];g.fillRect(x-.03,z-.03,w+.06,h+.06)}
    if(!p.sansObjets||1){S.trous.forEach(function(t){if(tout||vu(t))pt(t,1.2,'#5b6270',1)});S.pieces.forEach(function(c){if(!c.pris)pt(c,.62,'#d89a00')});S.piles.forEach(function(c){if(!c.pris&&(tout||vu(c)))pt(c,.7,'#1f9d5a')});S.grilles.forEach(function(q){if(!q.o)pt(q.l,.8,'#e2361b')});if(!S.sansCle)S.cles.forEach(function(c){if(!c.pris)pt(c,1,'#e2361b')});if(!S.ferme)pt({x:S.exp[0],z:S.exp[1]},1.25,S.reste?'#8d857a':'#1f9d5a',1)}
    function vu(o){return S.vu[X.gi(o.x)+','+X.gi(o.z)]}function pt(o,r,c,ca){g.fillStyle=c;g.beginPath();if(ca)g.rect(o.x-r,o.z-r,r*2,r*2);else g.arc(o.x,o.z,r,0,7);g.fill()}}
  function gens(p,g){var S=p.S;S.amis.forEach(function(a){if(a.out||a.cacheCarte)return;g.fillStyle=a.coul||'#2f7fe0';g.beginPath();g.arc(a.x,a.z,1,0,7);g.fill()});if(!p.peur)S.mon.forEach(function(m){if(m.et!=='chasse')return;g.fillStyle='#c42a12';g.beginPath();g.moveTo(m.x,m.z-1.3);g.lineTo(m.x+1.2,m.z+1);g.lineTo(m.x-1.2,m.z+1);g.fill()})}
  function fleche(g,x,y,a,r,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,-r);g.lineTo(r*.72,r*.75);g.lineTo(0,r*.35);g.lineTo(-r*.72,r*.75);g.closePath();g.fill();g.restore()}
  function cible(p){var S=p.S,j=S.j,b=null,bd=1e9;if(S.sansCle&&S.ferme)return null;if(!S.sansCle)S.cles.forEach(function(c){var d=Math.hypot(c.x-j.x,c.z-j.z);if(!c.pris&&d<bd){bd=d;b=c}});return b||(S.ferme||S.reste?null:{x:S.exp[0],z:S.exp[1],s:1})}
  function mini(p,g,T){var S=p.S,o=S.oeil||S.j,R=T/2,z=T/38;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,T,T);g.save();g.beginPath();g.arc(R,R,R-4,0,7);g.fillStyle=couleurs(p)[0];g.fill();g.clip();g.translate(R,R);g.scale(z,z);g.rotate(o.yaw);g.translate(-o.x,-o.z);trace1(p,g,p.toutVu);gens(p,g);g.restore();
    fleche(g,R,R,0,14,'#2f7fe0');g.lineWidth=5;g.strokeStyle='#141210';g.beginPath();g.arc(R,R,R-4,0,7);g.stroke();
    var c=cible(p);if(c){var d=Math.hypot(c.x-o.x,c.z-o.z);if(d>16){var a=Math.atan2(-(c.x-o.x),-(c.z-o.z))-o.yaw;fleche(g,R-Math.sin(a)*(R-20),R-Math.cos(a)*(R-20),-a,15,c.s?'#1f9d5a':'#e2361b')}}}
  function entiere(p,g,T){var S=p.S,M=S.N*4,z=(T-70)/M,o=S.oeil||S.j;g.setTransform(1,0,0,1,0,0);g.fillStyle=couleurs(p)[0];g.fillRect(0,0,T,T);g.save();g.translate(35,35);g.scale(z,z);trace1(p,g,1);gens(p,g);g.restore();fleche(g,35+o.x*z,35+o.z*z,-o.yaw,Math.max(13,z*1.7),'#2f7fe0')}
  /* le nom des potes, au-dessus de leur tête */
  var V3=null;function noms(p,C){var S=p.S,o=S.oeil||S.j,l=p.salon?S.amis.filter(function(a){return !a.out&&!a.fin&&!a.mon&&Math.hypot(a.x-o.x,a.z-o.z)<22&&a!==o&&X.voit(S,o.x,o.z,a.x,a.z)}):[],e=HU.noms;while(e.children.length<l.length)e.appendChild(document.createElement('span'));if(!V3)V3=new THREE.Vector3();
    for(var i=0;i<e.children.length;i++){var s=e.children[i],a=l[i];if(!a){s.hidden=true;continue}V3.set(a.x,2.15+(a.y||0),a.z).project(D.cam);var ok=V3.z<1&&Math.abs(V3.x)<1;s.hidden=!ok;if(!ok)continue;if(s.textContent!==a.n)s.textContent=a.n;s.style.background=a.coul;s.style.left=((V3.x+1)*50).toFixed(1)+'%';s.style.top=((1-V3.y)*50).toFixed(1)+'%'}}

  /* ---------- le dessin ---------- */
  function trois(C){if(D)return D;if(!C.R)PP.ag.three(C,0x0d0b10);D=PP_LABY_M(C.R);return D}
  /* au téléphone en plein écran, l'image prend toute la place ; ailleurs elle est en 16/9 */
  function taille(C){var st=C.cv.parentNode,W=LEG?960:1280,H=W*9/16;if(Q.tactile()&&window.PP_fs&&PP_fs.isOn(st)&&C.cv.clientHeight){var r=Math.max(.45,Math.min(2.4,C.cv.clientWidth/C.cv.clientHeight));if(r<1){W=540;H=Math.round(540/r)}else{H=540;W=Math.round(540*r)}}if(C.lw!==W||C.lh!==H){C.lw=W;C.lh=H;C.R.setSize(W,H,false);D.cam.aspect=W/H;D.cam.userData.v=H>W;D.cam.updateProjectionMatrix()}}
  function image(C,p,dt){trois(C);taille(C);if(COUR!==p.S){COUR=p.S;D.pose(p.S)}var l=p.S.amis.filter(function(a){return !a.out&&!a.fin&&a!==p.S.oeil}).map(function(a){return {id:a.id,av:a.av,x:a.x,y:a.y,z:a.z,yaw:a.yaw,v:a.v,t:a.mon?a.mon:'',cache:Math.hypot(a.x-(p.S.oeil||p.S.j).x,a.z-(p.S.oeil||p.S.j).z)<.62}});D.potes(l);D.image(p.S,dt)}

  /* ---------- une image de jeu ---------- */
  function pas(p,dt){var S=p.S,C=CC;p.h+=dt;if(p.ditT>0)p.ditT-=dt;if(p.gc>0)p.gc=Math.max(0,p.gc-dt);
    if(p.ph==='carte'){p.t+=dt;if(p.compte){var n=Math.ceil(p.ct-p.t);if(n!==p.cn&&n<=3&&n>0){p.cn=n;PP.sfx.play('tick')}}if(p.t>=p.ct){p.ph='jeu';PP.sfx.play('go')}return}
    if(p.robot)X.robot(S,dt);else if(p.live)commande(p,dt);
    if(p.ph==='finit'){p.ft-=dt;if(p.ft<=0&&!p.fait){p.fait=1;if(p.fin&&!(p.suite&&S.ok&&p.suite(p)))p.fin(p);else if(!p.fin&&!p.salon)return}}
    X.pas(S,dt);if(!p.robot&&S.blocs)S.blocs.forEach(function(b){var x=S.j.x-b[0],z=S.j.z-b[1],l=Math.hypot(x,z);if(l<b[2]+.3&&l>.01){S.j.x=b[0]+x/l*(b[2]+.3);S.j.z=b[1]+z/l*(b[2]+.3)}});if(p.apres)p.apres(p,dt);if(!p.live||S!==p.S)return;if(p.peur)peur(p,dt);
    /* plus un monstre est près, plus le cœur bat fort */
    var j=S.j,d=99,q=null;S.mon.forEach(function(m){var e=Math.hypot(m.x-j.x,m.z-j.z);if(m.et==='erre'&&!p.peur)e+=6;if(e<d){d=e;q=m}});p.danger=j.out||S.fini?0:Math.max(0,Math.min(1,(13-d)/11));if(q&&d<14&&(q.bruit-=dt)<=0&&j.gel<=0){q.bruit=2.4+Math.random()*3;So.grogne(q.t,Math.max(.15,1-d/15),pan(S,q))}
    if(p.reste&&p.ph==='jeu'&&X.temps(S)>=p.reste){S.fini=true;S.ok=!!p.finTemps;p.ph='finit';p.ft=.4;PP.sfx.play(p.finTemps?'go':'lose')}}
  function touches(C,ch){C.keysText('<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> marcher · <kbd>clic</kbd> puis souris ou <kbd>←</kbd><kbd>→</kbd> tourner · <kbd>Maj</kbd> courir · <kbd>Espace</kbd> sauter · <kbd>F</kbd> lampe · <kbd>M</kbd> carte complète'+(ch?'':' (+5 s)'))}
  function part(C,mk,fin){CC=C;doigts(C);TC={};A.lance(C,function(){lacheSon();trois(C);P=mk();P.fin=function(p){lache();fin(p)};touches(C,P.S.K.vies||P.salon)})}
  function lacheSon(){So.tick(false)}
  function pieces(p){var n=(p.tot||0)+p.S.got,c=Math.min(15,Math.floor(n/5));if(c>0)Q.gagne(c,'pièces au Labyrinthe');return n}

  /* ---------- le parcours ---------- */
  var CON={0:'Avance, et suis la flèche au bord de la carte',1:'Maintiens Maj pour courir, ta barre se vide',2:'Récupère la clé pour ouvrir la porte',4:'Attends que les pics rentrent dans le sol',7:'Le fantôme est lent, mais il traverse les murs',12:'Saute par-dessus le trou, avec de l\'élan',14:'S\'il te voit, cours et tourne aux croisements',36:'Trouve le levier pour ouvrir la grille',48:'Attends que le feu s\'arrête, puis passe',72:'Regarde l\'Ombre dans les yeux et recule'};
  function mkNiveau(L,o){var W=WO[L.w];return partie(L.K,Object.assign({g:5000+L.num*13+(BIS[L.num]?7001:0),L:L,c:L.c,gd:L.boss,sur:W.n+' · '+(L.i+1)+' / '+PM,titre:L.boss?W.g:'Niveau '+(L.num+1),regle:L.i===0?W.t.replace('Nouveau : ',''):L.but,reste:L.lim,ct:L.i===0||L.boss?2.6:1.9},o))}
  function jouerNiveau(C,n){var L=niveau(n);part(C,function(){var p=mkNiveau(L);if(CON[n]){p.dit=Q.tactile()&&n===1?'Pousse le joystick à fond pour courir':CON[n];p.ditT=6.5}return p},function(p){var S=p.S,t=X.temps(S);pieces(p);A.finNiveau(C,n,S.ok?etoilesDe(p):0,Q.stats([[S.got+' / '+S.pieces.length,'pièces'],[Q.duree(t),'temps']].concat(L.K.vies?[[S.pris,'fois attrapé']]:[])),S.ok?'':L.lim&&!S.pris?'Le temps est écoulé, la sortie était à '+loin(S)+' m':(WO[L.w].peur||L.boss)?'Cours quand il te voit, et tourne aux croisements pour le semer':'')})}
  function loin(S){var d=X.dist(S,S.ex[0],S.ex[1])[X.cel(S.j.x)+','+X.cel(S.j.z)];return Math.max(4,(d||1)*4)}

  /* ---------- partie rapide ---------- */
  function cle(k){return k+'-'+A.dif().id}
  function rec(C,k,f){var r=C.best(cle(k));return r?f(r):''}
  function au(l){return l[Math.random()*l.length|0]}
  function wDe(th){return WO.filter(function(w){return w.th===th})[0]}
  function kRapide(d,N,cl,th,o){var t={pics:d+1,trou:d?1:0,feu:d>1&&th!==1?1:0,tapis:th===4?2:0,tele:th===5?1:0,grille:d>1?1:0};if(th===8)t.trou=0;return Object.assign({th:th,N:N,f:au(['carre','carre','cercle','nuage','losange','croix']),b:.1,sal:2+d,cle:cl,pc:8,tr:t,gl:th===2?1:0,mon:d?[[th===0||th===5?'fantome':'rodeur',d>2?2:1]]:[],v:DIF[d].v},o)}
  function lab1(C){var d=A.diff(),K=cle('t');part(C,function(){var th=au([0,1,2,3,4,5,6]);return partie(kRapide(d,[8,11,13,16][d],d,th),{mk:'lab',c:wDe(th).c,sur:wDe(th).n,titre:'Un labyrinthe',regle:trouve(th,d),ct:2.2})},
    function(p){var v=Math.round(X.temps(p.S)),nb=C.best(K,v,true);C.win();pieces(p);if(nb)Q.gagne(2+d*2,'record au Labyrinthe');A.ecran(C,'Tu es sorti !',Q.stats([[Q.duree(v),'temps'],[p.S.got+' / '+p.S.pieces.length,'pièces']])+Q.record(nb,Q.duree(C.best(K)||v))+A.liens(),'Nouveau labyrinthe',null,true)})}
  function kPeur(d,th,o){return Object.assign({th:th,N:[8,10,11,13][d],f:'carre',b:.13,sal:3,cle:[3,4,5,6][d],pc:0,tr:{pics:d>1?2:0},mon:th===7?[['ombre',1],['rodeur',d>1?1:0]]:th===8?[['rodeur',d>1?2:1]]:[['rodeur',1],['ombre',d>1?1:0]],spawn:[34,27,22,17][d],max:[2,2,3,4][d],sortes:th===8?['rodeur','fantome']:['rodeur','ombre','fantome'],nuit:1,pile:[4,4,3,3][d],vies:[4,3,2,1][d],v:DIF[d].v},o)}
  function horreur(C){var d=A.diff(),K=cle('h');part(C,function(){var th=au([7,8,9]),KK=kPeur(d,th);return partie(KK,{mk:'horreur',c:'#5c1010',sur:wDe(th).n,titre:'Nuit d\'horreur',regle:trouve(th,KK.cle)+'. Ils rôdent.',ct:2.8})},
    function(p){var S=p.S,v=Math.round(X.temps(S)),nb=S.ok&&C.best(K,v,true);if(S.ok){C.win();Q.gagne(4+d*4,'sorti vivant du Labyrinthe')}A.ecran(C,S.ok?'Tu es sorti vivant !':'Ils t\'ont eu',Q.stats([[Q.duree(v),'temps'],[(S.cles.length-S.reste)+' / '+S.cles.length,objet(S.K.th,2)+(fem(S.K.th)?' trouvées':' trouvés')]])+(S.ok||C.best(K)?Q.record(nb,C.best(K)?Q.duree(C.best(K)):'—'):'<small>Survis une fois pour avoir un record</small>')+A.liens(),'Rejouer',null,S.ok)})}
  /* sans fin : le temps est une réserve, chaque sortie en redonne */
  function infini(C){var d=A.diff(),K=cle('inf');function kk(e){var th=au([0,1,2,3,4,5,6]);return kRapide(Math.min(3,d+(e>6?1:0)),Math.min(14,5+d+Math.floor(e*.6)),e>1&&e%2?1:0,th,{pc:5})}
    part(C,function(){var KK=kk(0);return partie(KK,{mk:'infini',c:wDe(KK.th).c,sur:'Labyrinthe 1',titre:'Sans fin',regle:'Chaque sortie te redonne du temps',e:0,reste:75-d*8,tot:0,ct:2.2,suite:function(p){var S=p.S,r=p.reste-X.temps(S);p.tot+=S.got;p.e++;var K2=kk(p.e);met(p,K2);p.reste=Math.min(150,Math.round(r+p.S.par*(1.02-d*.1)+6));p.c=wDe(K2.th).c;p.nv++;p.sur='Labyrinthe '+(p.e+1);p.titre=wDe(K2.th).n;p.regle=trouve(K2.th,K2.cle);p.ph='carte';p.t=0;p.ct=1.7;p.fait=0;return true}})},
    function(p){var v=p.e,nb=v>0&&C.best(K,v);pieces(p);if(nb)Q.gagne(2+d*2,'record au Labyrinthe');if(v>=5)C.win();A.ecran(C,v+(v>1?' labyrinthes traversés':' labyrinthe traversé'),Q.stats([[v,'sorties'],[p.tot+p.S.got,'pièces']])+Q.record(nb,C.best(K)||0)+A.liens(),'Rejouer',null,!!nb)})}
  /* contre 3 robots : chacun son labyrinthe (le même), ils se trompent de chemin plus ou moins souvent */
  function robots(C){var d=A.diff(),K=cle('rob');part(C,function(){var th=au([0,1,3,4,6]),KK=kRapide(0,[7,9,11,13][d],d>1?2:1,th,{pc:6,tr:{pics:1+d,trou:th===8?0:1}}),g=graine(),p=partie(KK,{g:g,mk:'robots',c:wDe(th).c,sur:wDe(th).n,titre:'Contre 3 robots',regle:trouve(th,KK.cle)+' avant eux',ct:3.4,compte:1,arr:0}),nn=Q.ROB.slice().sort(function(){return Math.random()-.5});
      p.S.amis=[0,1,2].map(function(i){var R=X.neuf(KK,g),l=Object.keys(R.D),det=[];for(var n=0;n<Math.max(0,3-d+i%2);n++)det.push(l[Math.random()*l.length|0].split(',').map(Number));R.calme=1;R.infini=1;R.rb={det:det,court:d>1&&i===0,vif:5};R.j.bonus=-1.5+d*.35+Math.random()*.5;R.ev=function(){};
        return {id:'bot'+i,n:nn[i],av:PP.perso.random(D0(g+i*17)),R:R,x:R.j.x,z:R.j.z,y:0,yaw:0,v:0,coul:['#e2361b','#1f9d5a','#8a4bd8'][i],bot:1}});
      p.apres=function(p,dt){p.S.amis.forEach(function(a){if(a.fin)return;X.robot(a.R,dt);X.pas(a.R,dt);var j=a.R.j;a.x=j.x;a.z=j.z;a.y=j.y;a.yaw=j.yaw;a.v=j.va||0;if(a.R.ok){a.fin=1;if(p.ph==='jeu'){p.arr++;PP.sfx.play('hit');dit(p,a.n+' est sorti !',2.6,'non');if(p.arr>=3){p.S.fini=true;p.ph='finit';p.ft=1}}}})};return p},
    function(p){var S=p.S,pl=S.ok?p.arr+1:4,g=pl===1,n=(C.best(K)||0)+(g?1:0);if(g){C.best(K,n);C.win();Q.gagne(3+d*2,'course gagnée au Labyrinthe')}pieces(p);A.ecran(C,g?'Premier sorti !':pl+'e sur 4',Q.stats([[pl===1?'1er':pl+'e','place'],[Q.duree(X.temps(S)),'temps']])+'<small>'+(n>1?n+' courses gagnées':n+' course gagnée')+'</small>'+A.liens(),'Rejouer',null,g)})}
  function D0(s){return X.rng(s)}
  function rapide(C,k){({lab:lab1,horreur:horreur,infini:infini,robots:robots})[k](C)}

  /* ---------- mini-jeux ---------- */
  var NMI={pieces:'Chasse aux pièces',noir:'Dans le noir',fuite:'La fuite',memoire:'De mémoire'};
  function valMini(k,v){return k==='pieces'?v+(v>1?' pièces':' pièce'):k==='fuite'?Q.duree(v):v+(v>1?' sorties':' sortie')}
  function mini1(C,k){var d=A.diff(),K='m-'+k+'-'+A.dif().id,B=DIF[d];part(C,function(){var p;
      if(k==='pieces'){p=partie({th:au([1,2,6]),N:8+d,f:'carre',b:.4,sal:3,cle:0,pc:26,tr:{pics:d*2},mon:d>1?[['rodeur',d-1]]:[],v:B.v},{c:'#b8780c',regle:'60 secondes pour en attraper un maximum',reste:60,finTemps:1,sansObjets:1,score:function(p){return IC.piece+'<span>'+p.S.got+'</span>'},surPiece:function(p,i){replace(p.S,i)}});p.S.ferme=1;p.S.infini=1;p.toutVu=1}
      if(k==='noir'){var kk=function(e){return {th:au([0,7,9]),N:Math.min(12,5+Math.floor((e+d)*.7)),f:'carre',b:.1,sal:1,cle:0,pc:0,tr:{pics:d?1:0},nuit:1,pile:1+(e>4?1:0),mon:d>1&&e>1?[['fantome',1]]:[]}};p=partie(kk(0),{c:'#1f2430',regle:'Trouve un maximum de sorties avant que ta lampe s\'éteigne',e:0,temps:function(){return null},score:function(p){return '<span>'+valMini('noir',p.e)+'</span>'},apres:function(p){if(p.S.j.pile<=0&&p.ph==='jeu'){p.S.fini=true;p.ph='finit';p.ft=.9;So.noir()}},suite:function(p){var v=p.S.j.pile;p.e++;met(p,kk(p.e));p.S.usure=.017+d*.004+p.e*.0008;p.S.j.pile=Math.min(1,v+.3);p.fait=0;p.ph='jeu';dit(p,'Sortie numéro '+p.e+', ta lampe a repris des forces',2.4);flash('tele');return true}});p.S.usure=.017+d*.004}
      if(k==='fuite'){p=partie({th:au([7,8,9]),N:10,f:'carre',b:.34,sal:4,cle:0,pc:0,tr:{},nuit:1,pile:3,mon:[['rodeur',1]],spawn:16-d*2,max:4+d,sortes:['rodeur','rodeur','ombre','fantome'],vies:1,v:B.v*.97,acharne:60},{c:'#5c1010',regle:'Ils te poursuivent. Tiens le plus longtemps possible.',sansObjets:1});p.S.ferme=1;p.S.usure=.004}
      if(k==='memoire'){var km=function(e){return {th:au([0,1,2,4,6]),N:Math.min(11,4+Math.floor((e+d)/2)),f:'carre',b:.08,sal:0,cle:0,pc:0,tr:{},mon:[]}},nou=function(p){p.montre=Math.max(2.5,4.5-d*.5);p.reste=Math.round(p.S.par*(1.25-d*.1));p.S.toutVu=1};p=partie(km(0),{c:'#2b6fb8',regle:'Regarde bien la carte : elle disparaît quand tu pars',e:0,sansCarte:1,score:function(p){return '<span>'+valMini('memoire',p.e)+'</span>'},apres:function(p,dt){if(p.montre>0){p.montre-=dt;p.gc=p.montre;p.S.t=0;var j=p.S.j;j.x=X.cw(p.S.s0[0]);j.z=X.cw(p.S.s0[1]);j.yaw=p.S.yaw0;if(p.montre<=0){p.gc=0;PP.sfx.play('go');dit(p,'À toi !',1.4)}}},suite:function(p){p.e++;met(p,km(p.e));nou(p);p.fait=0;p.ph='jeu';return true}});nou(p)}
      p.mk=k;p.titre=NMI[k];p.ct=2.4;return p},
    function(p){var S=p.S,v=k==='pieces'?S.got:k==='fuite'?Math.floor(S.t):p.e,nb=v>0&&C.best(K,v);if(nb)Q.gagne(2+d*2,'record au Labyrinthe');if(v>={pieces:35,noir:6,fuite:90,memoire:6}[k])C.win();
      A.ecran(C,valMini(k,v),Q.stats(k==='pieces'?[['60 s','temps']]:k==='fuite'?[[S.mon.length,S.mon.length>1?'monstres à tes trousses':'monstre à tes trousses']]:[[v,'sorties']])+Q.record(nb,C.best(K)?valMini(k,C.best(K)):'—')+A.liens(),'Rejouer',null,!!nb)})}
  /* une pièce ramassée revient ailleurs */
  function replace(S,i,n){var l=S.libres||(S.libres=Object.keys(S.D).filter(function(k){return !S.pics.some(function(p){return p.c[0]+','+p.c[1]===k})}).sort()),c=S.pieces[i],r=X.rng(S.graine+i*97+(c.nb=(c.nb||0)+1)*13);setTimeout(function(){if(!P||P.S!==S)return;for(var e=0;e<30;e++){var k=l[r()*l.length|0].split(',').map(Number),x=X.cw(k[0]),z=X.cw(k[1]);if(S.pieces.some(function(q){return q!==c&&q.x===x&&q.z===z}))continue;c.x=x;c.z=z;c.pris=false;c.pk=0;return}},520)}

  /* ---------- démonstrations ---------- */
  /* de vrais moments de jeu, filmés (outils/miniatures/laby.js) : un film par monde en haut du menu et dans le parcours, et un par mini-jeu, qui part au passage de la souris.
     L'image fixe sert en attendant le film, et si l'appareil demande moins d'animations. */
  var IM={},VU='?v=2';function img(k){var i=IM[k];if(!i){i=IM[k]=new Image();i.src='mini/l/'+k+'.jpg'+VU}return i}
  function couvre(g,i,w,h){if(!w)return 0;g.drawImage(i,0,0,w,h,0,0,960,540);return 1}
  function bouge(k){var i=img(k),v=null,der=0,chien=0,o={fini:false,lance:function(){if(v)return;v=document.createElement('video');v.muted=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.onended=function(){o.fini=true};v.onerror=function(){o.rate=true};v.src='mini/l/'+k+'.mp4'+VU;o.joue()},
      joue:function(){if(!v||o.rate)return;var p=v.play();if(p)p.catch(function(){});clearInterval(chien);/* plus personne ne regarde : on arrête le film */chien=setInterval(function(){if(performance.now()-der>500){clearInterval(chien);chien=0;v.pause()}},400)},
      vu:function(){der=performance.now();if(v&&v.paused&&!o.fini&&!chien)o.joue()},debut:function(){if(v){o.fini=false;try{v.currentTime=0}catch(e){}v.pause()}},
      peint:function(g){if(v&&v.readyState>=2&&(v.currentTime>0||o.fini))return couvre(g,v,v.videoWidth,v.videoHeight);if(i.complete&&i.naturalWidth)return couvre(g,i,i.naturalWidth,i.naturalHeight);g.fillStyle='#1b1815';g.fillRect(0,0,960,540)}};return o}
  function film(q,x){var fixe=Q.calme()||navigator.connection&&navigator.connection.saveData;
    if(q==='mini'){var b=document.querySelector('#v-maze .rx-j[data-g="'+x+'"]'),f=bouge('m-'+x),sur=false;
      return {pas:function(){if(fixe||!b)return false;var s=Q.tactile()||b.matches(':hover')||b.matches(':focus-visible');if(s){f.lance();if(!sur||f.fini){f.debut();f.joue()}f.vu()}else if(sur)f.debut();sur=s;return false},peint:f.peint}}
    var n=q==='niveau'?Math.floor(x/PM):0;if(q==='menu'){var i=film.i=(film.i||0)+1,w0=Math.floor(Math.min(NB-1,A.etoiles().length)/PM);if(i===1&&window.PP_LABY_PRET)setTimeout(function(){PP_LABY_PRET(WO[w0].th)},1200);n=(w0+[0,1,6,7,3,2,8,5,9,4][(i-1)%10])%10}
    var V=bouge('w'+WO[n].th),t=0;return {pas:function(dt){if(fixe)return false;t+=dt;V.lance();V.vu();if(V.fini&&q==='niveau'){V.debut();V.joue()}return q==='menu'&&(V.fini||V.rate&&t>6)},peint:V.peint}}

  /* ---------- salon ---------- */
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={course:['Course','Le même labyrinthe pour tous, le premier sorti gagne',SV+'<path class="c" d="M0 0h64v5H0zM0 29h64v5H0zM22 5h5v14h-5zM40 15h5v14h-5z"/><circle class="b" cx="11" cy="17" r="5"/><circle class="a d" cx="33" cy="17" r="5"/><path class="e" fill="#1f9d5a" d="M54 9h10v16H54z"/></svg>'],
      survie:['Survie horreur','Tous ensemble : trouvez les clés et sortez vivants',SV+'<path d="M36 34V14a13 13 0 0 1 26 0v20l-4-4-4 4-5-4-4 4-5-4z" fill="#8d857a"/><circle class="a e" cx="44" cy="14" r="3"/><circle class="a e" cx="54" cy="14" r="3"/><circle class="b" cx="8" cy="22" r="5"/><circle class="c" cx="21" cy="22" r="5"/></svg>'],
      chasse:['Le monstre, c\'est toi','L\'un de vous joue le monstre, les autres doivent sortir',SV+'<path class="a" d="M4 34V12l5-8 4 6h8l4-6 5 8v22z"/><path fill="#fff" d="M10 15h5v5h-5zM20 15h5v5h-5z"/><circle class="b d" cx="44" cy="20" r="5"/><circle class="c d" cx="57" cy="16" r="5"/></svg>'],
      pieces:['Chasse aux pièces','75 secondes, celui qui en ramasse le plus gagne',SV+'<circle class="b d" cx="12" cy="17" r="7"/><circle class="b" cx="32" cy="17" r="7"/><circle class="b d" cx="52" cy="17" r="7"/></svg>']};
  var OPT=[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[8,'8']]},{k:'d',l:'Difficulté',v:DIF.map(function(B,i){return [i,B.n]})}],GELE=7;
  function hote(C,R){HO={R:R,n:0,pts:{},noms:{}};hoteManche(C)}
  function hoteManche(C){var h=HO,ps={};if(net.players.length<2){HO=null;A.attente(C);PP.toast('Il faut être au moins 2','warn');return}h.n++;net.players.forEach(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name;ps[p.id]={n:p.name}});h.ps={};for(var i in ps)h.ps[i]={n:ps[i].n,pr:-999,fin:0,dead:0,pc:0};
    h.ph='j';h.t0=PP.temps();h.lim=0;var m=h.R.m,l=m==='course'?[0,1,2,3,4,5,6]:m==='pieces'?[1,2,6]:[7,8,9],th;do th=au(l);while(th===h.der);h.der=th;
    /* chacun son tour de faire le monstre */
    h.deja=h.deja||[];var mo=null;if(m==='chasse'){var ids=Object.keys(ps),re=ids.filter(function(i){return h.deja.indexOf(i)<0});if(!re.length){h.deja=[];re=ids}mo=au(re);h.deja.push(mo)}h.mo=mo;
    net.all({t:'mz-go',n:h.n,N:h.R.N,m:m,d:h.R.d,g:graine(),th:th,ps:ps,mo:mo})}
  function hotePas(C){var h=HO,now=PP.temps();if(!h||!net.isHost)return;var ids=Object.keys(h.ps),m=h.R.m,e=(now-h.t0)/1000;
    if(h.ph==='j'){ids.forEach(function(i){if(net.slot(i)<0)h.ps[i].dead=1});var jo=ids.filter(function(i){return i!==h.mo}),fi=jo.filter(function(i){return h.ps[i].fin}),al=jo.filter(function(i){return !h.ps[i].dead&&!h.ps[i].fin});if(m==='course'&&fi.length&&al.length&&!h.lim){h.lim=now+20000;net.all({t:'mz-lim',n:h.n})}
      var bout=m==='pieces'?e>81:!al.length||h.lim&&now>=h.lim||e>(m==='course'?330:m==='chasse'?270:480)||m==='chasse'&&net.slot(h.mo)<0;if(!bout)return;
      var l,v={},q;if(m==='pieces')l=ids.sort(function(a,b){return h.ps[b].pc-h.ps[a].pc});else if(m==='chasse')l=[h.mo].concat(jo);else{fi.sort(function(a,b){return h.ps[a].fin-h.ps[b].fin});l=fi.concat(jo.filter(function(i){return !h.ps[i].fin}).sort(function(a,b){return h.ps[b].pr-h.ps[a].pr}))}
      l.forEach(function(i,k){var s=h.ps[i],g=0;q=l.length>2?3:1;if(m==='course')g=k<q?q-k:0;else if(m==='pieces')g=s.pc&&k<q?q-k:0;else if(m==='survie')g=s.fin?2+(fi.length===jo.length?1:0):0;else g=i===h.mo?jo.length-fi.length:s.fin?2:0;h.pts[i]+=g;v[i]=[m==='pieces'?s.pc:s.fin?1:0,g]});
      if(m==='chasse')l.sort(function(a,b){return v[b][1]-v[a][1]});h.ph='w';h.t1=now+5000;net.all({t:'mz-end',n:h.n,so:fi.length,jo:jo.length,l:l.map(function(i){return {id:i,n:h.ps[i].n,v:v[i][0],g:v[i][1]}})});return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.R.N&&net.players.length>1){hoteManche(C);return}h.ph='fin';net.all({t:'mz-fin',pts:h.pts,noms:h.noms})}}
  function kSalon(m,d,th,nb){if(m==='pieces')return {th:th,N:7+Math.min(4,nb),f:'carre',b:.42,sal:4,cle:0,pc:10+nb*5,tr:{pics:d},mon:[]};if(m==='course')return kFixe(d,[8,10,12,14][d],d,th);
    return {th:th,N:Math.min(13,8+d+Math.floor(nb/2)),f:'carre',b:.15,sal:4,cle:m==='survie'?Math.min(7,2+d+Math.ceil(nb/2)):Math.min(6,2+Math.ceil(nb/2)),pc:0,tr:{},nuit:1,pile:3+Math.floor(nb/2),vies:m==='survie'?[3,2,2,1][d]:[3,2,2,1][d],v:DIF[d].v,
      mon:m==='survie'?[['rodeur',1+(d>1?1:0)],['ombre',d?1:0]]:[],spawn:m==='survie'?30-d*4:0,max:2+d,sortes:['rodeur','ombre','fantome']}}
  /* la même chose que la partie rapide, mais sans hasard : tout le monde doit avoir le même labyrinthe */
  function kFixe(d,N,cl,th){return {th:th,N:N,f:'carre',b:.12,sal:3,cle:cl,pc:0,tr:{pics:1+d,trou:1,feu:d&&th!==1?1:0,tapis:th===4?2:0,tele:th===5?1:0,grille:d>1?1:0},gl:th===2?1:0,mon:[]}}
  function recoit(C,m,from){CC=C;var h=HO;if(m.t==='rel'){ami(m.d,m.from);return}
    if(net.isHost&&h&&h.ph==='j'&&m.t==='mz-st'&&m.n===h.n&&h.ps[from]){var q=h.ps[from];q.pc=+m.pc||0;if(!q.dead&&!q.fin){q.pr=+m.pr||0;if(m.fin)q.fin=+m.fin;else if(m.dead)q.dead=1}return}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='mz-go'&&MOD[m.m]&&m.ps&&WO.some(function(w){return w.th===m.th})){var moi=net.me.id,ids=Object.keys(m.ps),d=DIF[m.d]?m.d:0,w=wDe(m.th),mo=m.mo===moi,p=P=partie(kSalon(m.m,d,m.th,ids.length),{g:m.g,salon:m.m,c:w.c,sur:w.n+(m.N>1?' · manche '+m.n+' / '+m.N:''),titre:mo?'Tu es le monstre':MOD[m.m][0],
        regle:m.m==='course'?'Le premier sorti gagne':m.m==='survie'?'Cherchez ensemble, les clés comptent pour tous':m.m==='pieces'?'Ramasse un maximum de pièces':mo?'Attrape-les avant qu\'ils sortent':(m.ps[m.mo]||{n:'?'}).n+' est le monstre. Trouvez les clés et sortez.',ct:m.n===1?3.8:3.2,compte:1,noms:m.ps,sn:m.n,mo:m.mo,mon:mo,st:0,nv:m.n}),S=p.S,j=S.j;
      S.net=1;S.scream=p.peur&&cris();if(m.m==='pieces'){S.ferme=1;S.infini=1;p.toutVu=1;p.reste=75;p.finTemps=1;p.sansObjets=1;p.score=function(p){return IC.piece+'<span>'+p.S.got+'</span>'};p.surPiece=function(p,i){net.relay({t:'mz-pc',n:p.sn,i:i});replace(p.S,i)}}
      if(m.m==='survie'&&!net.isHost)S.dist=true;if(m.m==='survie'||m.m==='chasse'){p.surCle=function(i){net.relay({t:'mz-k',n:p.sn,i:i})};p.surLevier=function(i){net.relay({t:'mz-l',n:p.sn,i:i})}}
      /* départs un peu écartés, pour ne pas être tous au même endroit */
      var k=Math.max(0,ids.sort().indexOf(moi));if(m.m==='pieces'){var l=Object.keys(S.D).sort(),c=l[Math.floor((k+.5)*l.length/ids.length)].split(',').map(Number);j.x=X.cw(c[0]);j.z=X.cw(c[1])}else{var a=k/ids.length*6.28;j.x+=Math.cos(a)*.75;j.z+=Math.sin(a)*.75}
      if(mo){j.x=X.cw(S.ex[0]);j.z=X.cw(S.ex[1]);j.yaw=Math.atan2(S.exd[0],S.exd[1]);j.bonus=.45+d*.2;S.sansCle=S.ferme=1;S.vies=0;S.K.vies=0;S.scream=false;p.sansObjets=1;p.pris={};p.score=function(p){return '<span>'+Object.keys(p.pris).length+' / '+(ids.length-1)+'</span>'}}
      if(!m.ps[moi]){j.out=true;S.fini=true}S.amis=ids.filter(function(i){return i!==moi}).map(function(i){var pl=net.players.filter(function(q){return q.id===i})[0];return {id:i,n:m.ps[i].n,av:pl&&pl.av,x:i===m.mo?X.cw(S.ex[0]):X.cw(S.s0[0]),z:i===m.mo?X.cw(S.ex[1]):X.cw(S.s0[1]),y:0,yaw:0,pit:0,v:0,coul:Q.couleur(i),mon:i===m.mo?'rodeur':0,cacheCarte:m.m==='chasse'&&(mo||i===m.mo)}});
      S.amis.forEach(function(a){a.tx=a.x;a.tz=a.z});if(HU)HU.rg.classList.remove('on');TC={};trois(C);doigts(C);touches(C,1);A.mancheSalon(C);return}
    p=P;if(!p||!p.salon)return;
    if(m.n===p.sn){if(m.t==='mz-lim'&&!p.S.fini){dit(p,'Le premier est sorti, plus que 20 secondes !',4,'non');PP.sfx.play('tick')}
      if(m.t==='mz-m'&&p.S.dist&&Array.isArray(m.l)){var v={};m.l.forEach(function(q){var o=p.S.mon.filter(function(z){return z.id===q[0]})[0];if(!o){o={id:q[0],t:['rodeur','ombre','fantome'][q[1]]||'rodeur',x:+q[2],z:+q[3],yaw:0,bruit:1,ph:0,s:0,v:0};p.S.mon.push(o)}v[q[0]]=1;o.tx=+q[2];o.tz=+q[3];o.yaw=+q[4]||0;o.et=q[5]?'chasse':'erre';o.fige=q[6];if(Math.hypot(o.tx-o.x,o.tz-o.z)>6){o.x=o.tx;o.z=o.tz}});p.S.mon=p.S.mon.filter(function(z){return v[z.id]})}
      if(m.t==='mz-end'&&Array.isArray(m.l)){p.rg=m;p.S.fini=true;if(p.ph!=='finit'){p.ph='finit';p.ft=0}lache();var g=m.l[0]&&m.l[0].id===net.me.id;PP.sfx.play(g?'win':'hit');var e=hud(C).rg;e.innerHTML='<b>'+(p.salon==='survie'?(m.so===m.jo?'Tout le monde est sorti !':m.so?'Sortis vivants : '+m.so+' sur '+m.jo:'Personne n\'est sorti…'):p.salon==='chasse'?(m.so?'Sortis : '+m.so+' sur '+m.jo:'Le monstre vous a tous eus'):g?'Tu gagnes la manche !':esc(m.l[0]?m.l[0].n:'')+' gagne la manche')+'</b>'+m.l.map(function(q,i){return '<span'+(q.id===net.me.id?' class="moi"':'')+'><i style="background:'+Q.couleur(q.id)+'">'+(i+1)+'</i><em>'+esc(q.n)+'</em><small>'+(p.salon==='pieces'?q.v+(q.v>1?' pièces':' pièce'):q.id===p.mo?'monstre':q.v?'sorti':p.salon==='course'?'pas sorti':'attrapé')+'</small><strong>+'+q.g+'</strong></span>'}).join('');e.classList.add('on')}}
    if(m.t==='mz-fin'){HO=null;P=null;lacheSon();lache();if(HU){HU.rg.classList.remove('on');HU.e.hidden=true;HU.on=false}var l2=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),ega=l2.length>1&&m.pts[l2[0]]===m.pts[l2[1]],ga=!ega&&l2[0]===net.me.id;if(ga)C.win();if(net.isHost){var gp=l2.filter(function(i){return m.pts[i]>0});if(PP.soiree&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      A.attente(C,ega?p&&p.salon==='survie'&&m.pts[l2[0]]?'Bravo à tous !':'Égalité !':ga?'Tu gagnes la partie !':m.noms[l2[0]]+' gagne la partie !',PP.podium(l2.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:m.pts[i]+' point'+(m.pts[i]>1?'s':'')}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit')}}
  function ami(d,de){var p=P;if(!d||!p||!p.salon||d.n!==p.sn)return;var S=p.S,a=S.amis.filter(function(q){return q.id===de})[0];if(!a)return;
    if(d.t==='mz-p'){a.tx=+d.x||0;a.tz=+d.z||0;a.y=+d.y||0;a.tw=+d.w||0;a.pit=+d.q||0;a.v=+d.v||0;a.court=d.v>5;a.lampe=d.l;a.out=!!d.o;a.fin=!!d.f;a.inv=!!d.i;if(Math.hypot(a.tx-a.x,a.tz-a.z)>5){a.x=a.tx;a.z=a.tz}}
    if(d.t==='mz-k'&&S.cles[d.i])X.prendCle(S,d.i,a.n);if(d.t==='mz-l'&&S.grilles[d.i])X.levier(S,d.i,a.n);
    if(d.t==='mz-pc'&&S.pieces[d.i]){var c=S.pieces[d.i];c.pris=true;c.pk=.45;replace(S,d.i)}
    if(d.t==='mz-att'&&d.id===net.me.id&&a.mon&&!S.fini)X.attrape(S,{t:'rodeur'})}
  function vivants(p){return p.S.amis.filter(function(a){return !a.out&&!a.fin})}
  /* sorti ou attrapé : on regarde les autres */
  function change(p){var l=vivants(p);if(!l.length){p.S.oeil=null;return}var i=l.indexOf(p.S.oeil);p.S.oeil=l[(i+1)%l.length]}
  function pasSalon(p,dt){var S=p.S,j=S.j;S.amis.forEach(function(a){var k=Math.min(1,dt*12),w=(a.tw||0)-a.yaw;a.x+=(a.tx-a.x)*k;a.z+=(a.tz-a.z)*k;a.yaw+=Math.atan2(Math.sin(w),Math.cos(w))*k});
    if(S.fini&&!S.ok&&!j.out&&p.salon!=='pieces')j.out=true;
    if(S.ok&&!p.tf)p.tf=S.t;if((S.ok||j.out)&&!p.rg&&p.ft<=0){if(!S.oeil||S.oeil.out||S.oeil.fin)change(p);p.aide=S.oeil?'Tu regardes '+S.oeil.n+(vivants(p).length>1?' · Espace pour changer':''):S.ok?'Tu es dehors':'On attend la fin de la manche'}else p.aide='';if(p.rg)p.aide='';
    if(p.mon){if(p.ph==='jeu'&&(p.att=(p.att==null?GELE:p.att)-dt)>0){j.x=X.cw(S.ex[0]);j.z=X.cw(S.ex[1]);p.aide='Ils ont '+Math.ceil(p.att)+' s d\'avance'}
      if(p.ph==='jeu'&&p.att<=0&&!p.rg)S.amis.forEach(function(a){if(a.out||a.fin||a.inv||a.ko>p.h)return;if(Math.hypot(a.x-j.x,a.z-j.z)<1.25&&X.voit(S,j.x,j.z,a.x,a.z)){a.ko=p.h+4;net.relay({t:'mz-att',n:p.sn,id:a.id});So.cri('rodeur');D.tremble(.6);CC.pop('Attrapé !',a.coul,'54px')}});S.amis.forEach(function(a){if(a.out&&!a.fin)p.pris[a.id]=1})}
    else if(p.mo){var m=S.amis.filter(function(a){return a.mon})[0];if(m&&!j.out&&!S.fini){var d=Math.hypot(m.x-j.x,m.z-j.z);p.danger=Math.max(0,Math.min(1,(15-d)/12));if(d<14&&(p.gr=(p.gr||0)-dt)<=0){p.gr=2.5+Math.random()*2;So.grogne('rodeur',1-d/16,pan(S,m))}}}
    if(p.ph==='carte')return;
    /* le chef fait vivre les monstres pour tout le monde */
    if(net.isHost&&p.salon==='survie'&&(p.sm=(p.sm||0)-dt)<=0){p.sm=.1;net.broadcast({t:'mz-m',n:p.sn,l:S.mon.map(function(m){return [m.id,['rodeur','ombre','fantome'].indexOf(m.t),+m.x.toFixed(2),+m.z.toFixed(2),+m.yaw.toFixed(2),m.et==='chasse'?1:0,m.fige?1:0]})})}
    if((p.st-=dt)<=0){p.st=.085;p.nb=(p.nb||0)+1;var out=j.out&&!S.ok;net.relay({t:'mz-p',n:p.sn,x:+j.x.toFixed(2),z:+j.z.toFixed(2),y:+j.y.toFixed(2),w:+j.yaw.toFixed(2),q:+j.pit.toFixed(2),v:+(j.va||0).toFixed(1),l:j.lampe?1:0,o:out?1:0,f:S.ok?1:0,i:j.inv>0||j.gel>0?1:0});
      if(p.nb%4===1||(S.ok||out)&&!p.dt){if(S.ok||out)p.dt=1;if(!p.ou){p.ou=X.dist(S,S.ex[0],S.ex[1],null,1)}net.send({t:'mz-st',n:p.sn,pr:-(p.ou[X.cel(j.x)+','+X.cel(j.z)]||0)-S.reste*200,fin:p.salon!=='pieces'&&S.ok?p.tf:0,dead:out?1:0,pc:S.got})}}}

  /* ---------- le jeu ---------- */
  function svg(l){return '<svg class="ic-lb" viewBox="0 0 32 28" aria-hidden="true">'+l+'</svg>'}
  var ICO={lab:svg('<path d="M0 0h32v28H0zM3 3v22h12v-3H6v-5h9v-3H6V6h6v5h3V3zm15 0v14h8v5h-8v3h11V3zm3 3h5v8h-5z" fill-rule="evenodd"/><circle class="a" cx="9" cy="8.500" r="2"/>'),horreur:svg('<path class="f" fill-rule="evenodd" d="M4 28V14a12 12 0 0 1 24 0v14l-4-4-4 4-4-4-4 4-4-4zM9.500 11a2.500 3.200 0 1 0 5 0 2.500 3.200 0 1 0-5 0zm8 0a2.500 3.200 0 1 0 5 0 2.500 3.200 0 1 0-5 0zM13 18.500a3 3.500 0 1 0 6 0 3 3.500 0 1 0-6 0z"/>'),infini:svg('<path class="i" d="M9 7c5 0 9 14 14 14a7 7 0 0 0 0-14C18 7 14 21 9 21A7 7 0 0 1 9 7z"/>'),robots:Q.ICO.bot};
  var CAR=[{k:'lab',n:'Un labyrinthe',d:'Un décor au hasard, sors le plus vite possible',ico:ICO.lab},{k:'horreur',n:'Nuit d\'horreur',d:'Des monstres, le noir, et des screamers',ico:ICO.horreur},{k:'infini',n:'Sans fin',d:'Des labyrinthes à la suite, contre le temps',ico:ICO.infini},{k:'robots',n:'Contre 3 robots',d:'Une course dans le même labyrinthe',ico:ICO.robots}];
  /* les étoiles de l'ancienne aventure (36 niveaux) deviennent celles du début du parcours */
  function reprise(){if(PP.text('mz-p'))return;try{var o=JSON.parse(localStorage.getItem(PP.key('mz-adv'))||'null'),n=o?Math.min(36,o.u|0):Math.min(36,(PP.store('ag-maze-lvl')|0)-1),s='';for(var i=0;i<n;i++){var e=o&&o.s&&o.s[i];s+=Math.max(1,Math.min(3,+(e&&e.s||e)||1))}if(s)PP.text('mz-p',s)}catch(e){}}
  A=Q({id:ID,nom:'Labyrinthe 3D',px:'mz',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,cartes:CAR,plus:plus,plusClic:function(C,v,p){PP.text('mz-cris',v);p.querySelectorAll('.lb-cris button').forEach(function(b){b.setAttribute('aria-checked',String(b.dataset.gr==='x:'+v))})},
    recs:function(C){return {lab:rec(C,'t',function(r){return 'Record : '+Q.duree(r)}),horreur:rec(C,'h',function(r){return 'Record : '+Q.duree(r)}),infini:rec(C,'inf',function(r){return 'Record : '+r+(r>1?' labyrinthes':' labyrinthe')}),robots:rec(C,'rob',function(r){return r+(r>1?' courses gagnées':' course gagnée')})}},
    titre:'Mini-jeux',minis:[{k:'pieces',n:NMI.pieces,d:'60 secondes, un maximum de pièces'},{k:'noir',n:NMI.noir,d:'Trouve les sorties avant que ta lampe s\'éteigne'},{k:'fuite',n:NMI.fuite,d:'Des monstres te poursuivent, tiens bon'},{k:'memoire',n:NMI.memoire,d:'Retiens la carte, puis débrouille-toi'}],
    rec:function(C,k){var r=C.best('m-'+k+'-'+A.dif().id);return r?'Record : '+valMini(k,r):'Pas encore joué'},
    film:film,jouer:jouerNiveau,rapide:rapide,mini:mini1,vide:function(C){lache();lacheSon();P=null;HO=null;TC={};if(HU){HU.e.hidden=true;HU.on=false}},recoit:function(C,m,f){recoit(C,m,f)},
    regle:'<p>Trouve la sortie. Si la porte est fermée, il te manque des clés : la flèche au bord de la carte montre où aller. Cours avec Maj, mais ta barre se vide, et les monstres t\'entendent. Les pièges coûtent 5 secondes.</p><p>Dans les mondes d\'horreur, tu as une lampe et 3 vies. Le rôdeur court dès qu\'il te voit : tourne aux croisements pour le semer. L\'Ombre avance seulement quand tu ne la regardes pas. Le fantôme est lent, mais il traverse les murs. Si tu n\'aimes pas les sursauts, coupe les screamers au-dessus.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Labyrinthe 3D. On joue de 2 à 8 : course, survie ensemble, ou un pote qui joue le monstre.</p>',
    salon:{titre:'Labyrinthe 3D entre potes',modes:MOD,opts:OPT,reg:{m:'course',N:3,d:0},lance:hote}});
  reprise();var menu0=A.menu;
  A.def({three:true,
    key:function(C,c,d,e){var p=P;if(!p||e&&(e.ctrlKey||e.metaKey)||e&&d&&e.repeat)return;var q=CL[c];if(q)TC[q]=d&&C.running;if(!d||!C.running)return;if(p.ph==='carte'){if(c==='Space'||c==='Enter')passe();return}if(c==='Space'){if(p.S.oeil)change(p);else p.S.j.c.saut=1}if(c==='KeyF'){p.S.j.lampe=!p.S.j.lampe;PP.sfx.play('tick')}if(c==='KeyM'||c==='Tab')grandeCarte(p)},
    mouse:function(C,t){if(t==='down'){passe();if(C.running&&P)capture(C)}},
    step:function(C,dt){if(P){if(PP.pouv&&!P.salon){P.S.dieu=PP.pouv.on(ID,'god');P.toutVu=P.mk==='pieces'||PP.pouv.on(ID,'carte')}pas(P,dt);if(P&&P.salon)pasSalon(P,dt)}if(HO)hotePas(C)},
    draw:function(C,dt){var n=performance.now(),vif=C.running&&!!P;So.tick(vif&&P.ph!=='carte',vif&&P.peur,vif&&P.ph==='jeu'&&P.S.j.gel<=0?P.danger||0:0,vif?P.S.K.th:0,dt);if(A.panneau==='menu'||A.panneau==='niveaux'||!P)return;image(C,P,C.running?dt:0);affiche(C,P);if(P.salon)noms(P,C)}});
  /* pouvoirs d'admin (pouvoirs.js) */
  function enJeu(){return P&&P.live&&P.ph==='jeu'&&!P.S.fini&&CC&&CC.running&&!P.salon}
  if(PP.pouv)PP.pouv.act(ID,{sortie:function(){if(!enJeu())return 'Lance d\'abord une partie';var S=P.S;S.cles.forEach(function(c,i){X.prendCle(S,i)});S.grilles.forEach(function(g,i){X.levier(S,i)});S.j.x=X.cw(S.ex[0]);S.j.z=X.cw(S.ex[1]);S.j.yaw=Math.atan2(-S.exd[0],-S.exd[1])},cle:function(){if(!enJeu())return 'Lance d\'abord une partie';P.S.cles.forEach(function(c,i){X.prendCle(P.S,i)})}});
  PP.laby={etat:function(){return P},hote:function(){return HO},niveau:niveau,mkNiveau:mkNiveau,pas:pas,NB:NB,X:X,dessin:function(){return D},touche:TC,A:A,joue:function(p){P=p}};
})();

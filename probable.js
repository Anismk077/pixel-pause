/* Pixel Pause — Le plus probable : trois jeux de questions (Qui est le plus probable, Tu préfères, Déjà fait).
   En salon chacun répond en secret sur son téléphone ; sur un seul écran on lit la question et on montre du doigt. Base commune : soirees.js */
(function(){
  'use strict';
  var esc=PP.esc,F=PP_FETE;
  var QUI=[
    'oublier son propre anniversaire','se perdre avec le GPS allumé','répondre « oui » sans avoir écouté la question','manger la dernière part sans demander','arriver en retard à son propre mariage',
    'envoyer un message au mauvais groupe','dormir pendant un film au cinéma','se faire virer d\'un escape game','pleurer devant une pub','devenir influenceur par accident',
    'acheter un truc inutile à 3 h du matin','mettre un vocal de 6 minutes','faire semblant de comprendre une blague','rater le dernier métro','finir en garde à vue pour une bêtise',
    'se tromper de prénom en rencard','appeler sa mère pour une recette simple','perdre ses clés deux fois le même jour','se faire avoir par un faux mail','manger des pâtes 7 jours de suite',
    'oublier un enfant au supermarché','devenir riche puis tout perdre','survivre le plus longtemps à une apocalypse zombie','être pris pour un employé dans un magasin','chanter faux en étant sûr de chanter juste',
    'parler à son chat comme à un humain','se réveiller à 14 h un jour de travail','rater un vol parce qu\'il est au Starbucks','faire un karaoké à jeun','prendre un abonnement salle de sport et n\'y aller qu\'une fois',
    'se faire bannir d\'un jeu en ligne','se disputer avec un GPS','rire à un enterrement','commander un dessert « pour partager » et ne rien partager','poser une question déjà posée 2 minutes avant',
    'se faire arnaquer en vacances','gagner au loto et ne le dire à personne','oublier son mot de passe pour la 5e fois','adopter un animal sur un coup de tête','avoir 300 onglets ouverts',
    'être la cause d\'une panne WiFi','mettre un selfie avec filtre sur LinkedIn','se cacher pour éviter quelqu\'un','mentir sur sa taille','lire les conditions générales jusqu\'au bout',
    'passer la nuit sur un seul épisode « de plus »','se faire réveiller par le voisin','avoir peur des pigeons','partir en voyage sans rien prévoir','manger un truc tombé par terre',
    'gagner un concours sans savoir qu\'il participait','oublier pourquoi il est entré dans la pièce','applaudir à l\'atterrissage de l\'avion','lancer un feu d\'artifice à l\'envers','rester bloqué dans un ascenseur et se faire des amis',
    'manger les chips avant la fin du générique','envoyer un pouce comme seule réponse','partir en courant devant une guêpe','finir présentateur météo','dire « j\'arrive » alors qu\'il est encore au lit',
    'garder un pull troué pendant dix ans','perdre au Uno et renverser la table','inventer une excuse avec un pigeon','apprendre une langue entière pour une série','raconter la fin du film sans faire exprès',
    'se perdre dans un magasin de meubles','goûter la nourriture du chat par curiosité','rire au pire moment d\'une réunion','faire une valise dix minutes avant de partir','oublier son téléphone dans le frigo',
    'devenir ami avec le livreur','construire une cabane et y habiter','gagner un procès contre son voisin','se faire suivre par une oie','commander une pizza à la place du dîner prévu',
    'pleurer à la fin d\'un dessin animé','prendre 400 photos du même coucher de soleil','avoir un plan pour cambrioler le Louvre','tomber en montrant une danse','répondre au téléphone en chuchotant dans le train',
    'mettre du ketchup sur tout','vivre un an sans internet','parler plus fort que la télé','lire l\'horoscope et y croire','casser un meuble en le montant',
    'devenir maire de son village','traverser le pays en trottinette','se vexer pour un score de bowling','finir dans une vidéo virale','garder la monnaie dans un énorme bocal',
    'réveiller tout l\'immeuble en cherchant ses clés','demander la recette au restaurant','négocier le prix d\'une baguette','adopter une plante et lui donner un nom','porter des claquettes en hiver',
    'rater sa photo d\'identité quatre fois','dormir avec cinq réveils','faire peur à un fantôme','gagner Koh-Lanta','inviter tout le monde et oublier de faire les courses'
  ];
  var PREF=[
    'Pouvoir voler|Être invisible','Vivre sans musique|Vivre sans séries','Toujours trop chaud|Toujours trop froid','Parler aux animaux|Parler toutes les langues','Voyager dans le passé|Voyager dans le futur','Un an sans téléphone|Un an sans dessert',
    'Habiter à la mer|Habiter à la montagne','Avoir un dragon|Être un dragon','Se lever à 5 h tous les jours|Se coucher à 20 h tous les jours','Que du sucré|Que du salé','Être célèbre|Être très riche et inconnu','Chanter tout ce que tu dis|Danser partout où tu vas',
    'Perdre ses clés chaque semaine|Perdre son téléphone une fois par an','Un robot qui fait le ménage|Un robot qui fait la cuisine','Lire dans les pensées|Voir une minute dans le futur','Combattre 100 canards|Combattre un canard géant','Des frites à la place des doigts|Du ketchup à la place des larmes','Vacances en camping|Vacances en croisière',
    'Toujours dix minutes en retard|Toujours une heure en avance','Vivre dans un jeu vidéo|Vivre dans un dessin animé','Oublier tous les prénoms|Oublier tous les visages','Une pizza par jour|Plus jamais de pizza','Un chat qui parle|Un chien qui conduit','Remonter dans le temps une fois|Mettre pause quand tu veux',
    'Avoir une piscine|Avoir un cinéma chez toi','Marcher sur un Lego|Se cogner le petit orteil','Plus jamais de bouchons|Plus jamais de files d\'attente','Sentir la raclette|Avoir les chaussettes mouillées','Être le héros|Être le grand méchant','Dormir dans un igloo|Dormir dans un arbre',
    'Répondre à tous les appels|Répondre à tous les messages','Rire comme un phoque|Éternuer très fort','Gagner au foot|Gagner un Oscar','Vivre 200 ans|Vivre 5 vies de 40 ans','Une seule chanson pour toujours|Un seul film pour toujours','Explorer l\'espace|Explorer le fond des océans'
  ];
  var DEJA=[
    'dormi pendant un cours ou une réunion','cassé un objet sans le dire','fait semblant d\'être malade','mangé un plat entier prévu pour deux','envoyé un message à la mauvaise personne','pleuré devant un dessin animé','raté un train ou un avion','menti sur mon âge',
    'fait semblant de connaître une chanson','porté un vêtement à l\'envers toute la journée','offert un cadeau que j\'avais reçu','parlé à une plante','couru après un bus et perdu','oublié l\'anniversaire d\'un proche','ri tout seul dans la rue','regardé une série entière en un week-end',
    'chanté sous la douche','goûté de la nourriture pour animaux','fait un gâteau immangeable','appelé un prof « maman »','perdu mon téléphone alors que je l\'avais en main','dormi plus de 14 heures','mis du sel à la place du sucre','eu peur d\'un bruit que je faisais moi-même',
    'gagné quelque chose à un concours','voyagé seul','rencontré quelqu\'un de célèbre','fait du camping sous la pluie','cherché mes lunettes alors que je les portais','fini un puzzle de 1000 pièces','monté un meuble à l\'envers','fait une nuit blanche pour un jeu',
    'marché dans une bouse','rendu un objet dix ans plus tard','fait tomber mon téléphone dans les toilettes','quitté un film avant la fin'
  ];
  var L={qui:QUI,pref:PREF,deja:DEJA},SUR={qui:'Qui est le plus susceptible de…',pref:'Tu préfères…',deja:'As-tu déjà…'};
  function neuve(g){var k='prob-v-'+g,v=(PP.text(k)||'').split(',').filter(Boolean).map(Number),l=L[g].map(function(_,i){return i}).filter(function(i){return v.indexOf(i)<0});if(!l.length){v=[];l=L[g].map(function(_,i){return i})}var i=PP.pick(l);v.push(i);PP.text(k,v.join(','));return L[g][i]}

  function lance(A,J,R){var G=A.G;G.R={m:R.m,nb:R.nb,s:R.s};J.forEach(function(j){j.pts=0;j.cite=0;j.best=0});G.k=0;question(A)}
  function ici(G){return G.J.filter(function(j){return !j.parti})}
  function question(A){var G=A.G;if(G.k>=G.R.nb){fin(A);return}G.k++;var m=G.R.m;G.g=m==='mix'?['qui','pref','deja'][(G.k-1)%3]:m;G.q=neuve(G.g);G.r={};G.p={};
    if(A.ctx==='seul')G.J.forEach(function(j){if(G.g==='pref')G.r[j.id]='0'});A.phase('q',A.ctx==='seul'?0:G.R.s,function(){compte(A)})}
  function plein(G){return ici(G).every(function(j){return G.r[j.id]!=null&&(G.g!=='deja'||G.p[j.id]!=null)})}
  function compte(A){var G=A.G,J=G.J,loc=A.ctx==='seul',n={},m=0;G.gain={};function pt(j,x){if(x){j.pts+=x;G.gain[j.id]=x}}
    if(G.g==='qui'){if(loc)J.forEach(function(j){n[j.id]=G.r[j.id]?1:0});else J.forEach(function(j){var v=G.r[j.id];if(v)n[v]=(n[v]||0)+1});
      Object.keys(n).forEach(function(k){m=Math.max(m,n[k])});J.forEach(function(j){var x=n[j.id]||0;if(m&&x===m){j.cite++;if(loc)pt(j,1);if(x>=j.best){j.best=x;j.port=G.q}}if(!loc&&m>1&&G.r[j.id]&&n[G.r[j.id]]===m)pt(j,1)})}
    else if(G.g==='pref'){var a=0,b=0;J.forEach(function(j){if(G.r[j.id]==='0')a++;if(G.r[j.id]==='1')b++});J.forEach(function(j){var v=G.r[j.id];if(v!=null&&(a===b||v===(a>b?'0':'1')))pt(j,1)})}
    else{var o=J.filter(function(j){return G.r[j.id]==='1'}).length;G.nb=o;J.forEach(function(j){if(loc){if(G.r[j.id]==='1')pt(j,1)}else if(G.p[j.id]!=null){var e=Math.abs(G.p[j.id]-o);pt(j,e?e===1?1:0:2)}})}
    G.n=n;G.max=m;A.phase('res',loc?0:12,function(){question(A)})}
  function recoit(G,id,a){var loc=A.ctx==='seul',chef=loc||id==='host',j=G.J.filter(function(x){return x.id===(loc?a[1]:id)})[0];
    if(G.ph==='q'){
      if(a[0]==='clos'&&chef){compte(A);return}if(!j)return;
      if(loc){if(a[0]!=='t')return;if(G.g==='pref')G.r[j.id]=G.r[j.id]==='0'?'1':'0';else if(G.r[j.id])delete G.r[j.id];else G.r[j.id]='1';A.diffuse();return}
      if(a[0]==='v'){if(G.g==='qui'?!G.J.some(function(x){return x.id===a[1]}):!/^[01]$/.test(a[1]))return;G.r[id]=a[1]}
      else if(a[0]==='p'&&G.g==='deja'){var n=+a[1];if(!(n>=0&&n<=G.J.length))return;G.p[id]=n}else return;
      A.diffuse();if(plein(G))A.vite(1.2,function(){compte(A)})}
    else if(G.ph==='res'&&a[0]==='suite'&&chef)question(A)}
  function fin(A){var J=A.G.J.slice().sort(function(a,b){return b.pts-a.pts}),m=J[0].pts,g=m?J.filter(function(j){return j.pts===m}):[],p=J.filter(function(j){return j.port}).sort(function(a,b){return b.cite-a.cite});
    A.finit(g.length===1?'<span translate="no">'+esc(g[0].n)+'</span> <span>gagne !</span>':'Égalité !','',J.map(function(j){return {id:j.id,n:j.n,k:j.pts,t:j.pts+' pt'+(j.pts>1?'s':'')}}),g.length<J.length?g.map(function(j){return j.id}):[],
      p.length?'<div class="pr-po"><h4>Les portraits</h4>'+p.map(function(j){return '<div>'+F.tete(j.n)+'<span><b translate="no">'+esc(j.n)+'</b><small>Le plus susceptible de…</small> <i>'+esc(j.port)+'</i></span></div>'}).join('')+'</div>':'')}
  function part(G){if(G.ph==='q'&&ici(G).length&&plein(G))compte(A);else A.diffuse()}
  function vue(G,id){var loc=A.ctx==='seul',res=G.ph==='res',moi=G.J.some(function(j){return j.id===id});
    return {titre:'Question '+G.k+' / '+G.R.nb,g:G.g,q:G.q,la:moi,r:loc?G.r:G.r[id],p:G.p[id],gain:res?G.gain:null,n:res?G.n:null,max:G.max,nb:G.nb,rep:res&&!loc?G.r:null,par:res?G.p:null,der:G.k>=G.R.nb,
      J:G.J.map(function(j){return {id:j.id,n:j.n,parti:!!j.parti,pts:j.pts,ok:G.r[j.id]!=null&&(G.g!=='deja'||G.p[j.id]!=null)}})}}
  function carte(E){if(E.g==='pref')return '';return '<div class="pr-q '+E.g+'"><small>'+SUR[E.g]+'</small><b>'+esc(E.q)+'</b></div>'}
  function duel(E,act,res){var p=E.q.split('|');return '<p class="fe-sur">Tu préfères…</p><div class="pr-d">'+p.map(function(t,i){var c=res?res[i].length:0,o=res?res[1-i].length:0,g='button type="button" data-a="'+act+':'+i+'" aria-pressed="'+(String(i)===E.r)+'"';
      return '<'+(act?g:'div')+' class="c'+i+(res&&c>=o?' max':'')+'"><b>'+esc(t)+'</b>'+(res?'<em>'+Math.round(100*c/Math.max(1,c+o))+' %</em><span>'+res[i].map(function(j){return F.tete(j.n)}).join('')+'</span>':'')+'</'+(act?'button':'div')+'>'}).join('<i>ou</i>')+'</div>'}
  function cotes(E,r){return [0,1].map(function(i){return E.J.filter(function(j){return r[j.id]===String(i)})})}
  function peint(E){var loc=E.ctx==='seul',J=E.J.filter(function(j){return !j.parti}),h='<div class="fe-c">';
    if(E.ph==='q'&&loc){
      if(E.g==='qui')h+=carte(E)+'<p>À trois, tout le monde montre quelqu\'un du doigt. Touche ensuite la personne la plus montrée.</p>';
      else if(E.g==='deja')h+=carte(E)+'<p>Ceux qui l\'ont déjà fait lèvent la main. Touche leur prénom.</p>';
      else h+=duel(E,'')+'<p>Touche un prénom pour le changer de camp.</p>';
      return h+(E.g==='pref'?'<div class="pr-ca">'+cotes(E,E.r).map(function(l,i){return F.jetons(l.map(function(j){return {id:j.id,n:j.n,c:'c'+i}}),'t','g')}).join('')+'</div>':F.jetons(J.map(function(j){return {id:j.id,n:j.n,c:E.r[j.id]?'sel':''}}),'t','g'))+'<button type="button" class="fe-go" data-a="clos">Valider</button></div>'}
    if(E.ph==='q'){var ok=J.filter(function(j){return j.ok}).length;if(!E.la)h+='<p>La partie a commencé sans toi, tu joues à la prochaine.</p>';
      if(E.g==='pref')h+=duel(E,E.la?'v':'')+'<p>Un point si tu es du côté de la majorité.</p>';
      else if(E.g==='qui')h+=carte(E)+F.jetons(J.map(function(j){return {id:j.id,n:j.n,non:!E.la,c:E.r===j.id?'sel':'',t:j.id===E.moi?'toi':''}}),E.la?'v':null,'g')+'<p>Un point si tu votes comme la majorité.</p>';
      else{h+=carte(E)+'<div class="pr-on"><button type="button" data-a="v:1" aria-pressed="'+(E.r==='1')+'"'+(E.la?'':' disabled')+'>Oui, déjà</button><button type="button" data-a="v:0" aria-pressed="'+(E.r==='0')+'"'+(E.la?'':' disabled')+'>Non, jamais</button></div><p>À ton avis, combien de joueurs l\'ont déjà fait ?</p><div class="pr-nb">';for(var i=0;i<=J.length;i++)h+='<button type="button" data-a="p:'+i+'" aria-pressed="'+(E.p===i)+'"'+(E.la?'':' disabled')+'>'+i+'</button>';h+='</div>'}
      return h+'<p class="fe-att">'+ok+' / '+J.length+' réponses</p>'+(E.chef?'<button type="button" class="fe-lk" data-a="clos">Montrer les résultats maintenant</button>':'')+'</div>'}
    /* résultats */
    var r=loc?E.r:E.rep,mg=E.gain[E.moi];
    if(E.g==='qui')h+=carte(E)+(loc?'':F.barres(J.map(function(j){return {n:j.n,k:E.n[j.id]||0,c:E.max&&E.n[j.id]===E.max?'max':''}}).sort(function(a,b){return b.k-a.k})));
    else if(E.g==='pref')h+=duel(E,'',cotes(E,r));
    else h+=carte(E)+'<div class="pr-gd"><b>'+E.nb+'</b><span>sur '+J.length+'</span></div>'+F.jetons(J.map(function(j){return {id:j.id,n:j.n,c:r[j.id]==='1'?'sel':'',t:!loc&&E.par[j.id]!=null?'a dit '+E.par[j.id]:''}}));
    if(!loc&&E.la)h+='<p class="'+(mg?'fe-oui':'')+'" style="font-weight:600">'+(mg?'+'+mg+' pt'+(mg>1?'s':'')+' pour toi':'Pas de point cette fois')+'</p>';
    h+=F.jetons(E.J.slice().sort(function(a,b){return b.pts-a.pts}).map(function(j){return {id:j.id,n:j.n,c:(E.gain[j.id]?'ok':'')+(j.parti?' out':''),t:j.pts+' pt'+(j.pts>1?'s':'')}}),null,'p');
    return h+(E.chef?'<button type="button" class="fe-go" data-a="suite">'+(E.der?'Voir le classement':'Question suivante')+'</button>':'')+'</div>'}

  /* le menu : des questions passent, les votes montent */
  function film(d){var n=['Bidule','Zinzin','Boulon','Cobalt'],l=PP.shuffle(QUI.slice(0,24)),k=0,q=d.querySelector('.pr-q b'),b=d.querySelectorAll('.fe-bs>div');
    (function f(){if(!d.isConnected)return;q.textContent=l[k++%l.length];var v=PP.shuffle([5,3,1,0]);b.forEach(function(x){x.style.setProperty('--w','0%');x.classList.remove('max');x.querySelector('em').textContent='0'});setTimeout(function(){b.forEach(function(x,i){x.style.setProperty('--w',v[i]*20+'%');x.querySelector('em').textContent=v[i];x.classList.toggle('max',v[i]===5)})},900);setTimeout(f,4200)})()}
  var A=PP_FETE({id:'prob',px:'prob',c:'#2b6fb8',titre:'Le plus probable',small:'De 3 à 12 joueurs',intro:'Une question, tout le monde vote. Les amis ne mentent pas.',
    demo:'<div class="pr-film"><div class="pr-q qui"><small>Qui est le plus susceptible de…</small><b></b></div>'+F.barres(['Bidule','Zinzin','Boulon','Cobalt'].map(function(n){return {n:n,k:0}}))+'</div>',film:film,
    cartes:[{k:'seul',b:'Jouer sur un seul écran',n:'Un seul écran',d:'On lit la question à voix haute et on montre du doigt'},{k:'salon',n:'Chacun son téléphone',d:'En salon, tout le monde vote en secret'}],
    regle:'<p><b>Qui est le plus probable</b> : vote pour la personne qui correspond le mieux à la question. <b>Tu préfères</b> : choisis entre deux idées. <b>Déjà fait</b> : dis si tu l\'as déjà fait, et devine combien de joueurs l\'ont fait.</p><p>En salon, tu marques un point quand tu réponds comme la majorité, et jusqu\'à deux points quand tu devines le bon nombre. À la fin, chacun découvre son portrait.</p>',
    opts:[{k:'m',l:'Questions',d:'qui',cartes:1,v:[['qui','Qui est le plus probable','On vote pour une personne'],['pref','Tu préfères','Deux idées, une seule réponse'],['deja','Déjà fait','Qui l\'a déjà fait, et combien ?'],['mix','Le mélange','Les trois à la suite']]},
      {k:'nb',l:'Nombre',d:8,v:[[6,'6'],[8,'8'],[12,'12'],[18,'18']]},{k:'s',l:'Temps',d:30,si:function(c){return c==='salon'},v:[[15,'15 s'],[30,'30 s'],[60,'1 min'],[0,'Sans limite']]}],
    min:function(){return 3},lance:lance,vue:vue,recoit:recoit,peint:peint,part:part,
    /* classement « Le plus cité » : une fois de plus à chaque question où tu arrives en tête */
    apres:function(E,A,neuf){if(neuf&&E.ph==='res'&&E.g==='qui'&&E.ctx==='salon'&&E.max>0&&E.n[E.moi]===E.max)PP.stat('prob','cite')}});
})();

/* Pixel Pause — Mot imposteur : sur un seul écran, chacun son téléphone (salon), ou une enquête en solo contre des robots.
   Base commune : soirees.js. Mots : imposteur-mots.js. */
(function(){
  'use strict';
  var esc=PP.esc,F=PP_FETE,M=window.IMP_MOTS,NB=10,DIF=['easy','mid','hard','exp'],DN=['Facile','Moyen','Difficile','Expert'];
  function norm(s){return (s||'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')}
  function meme(a,w){a=norm(a);return !!a&&(a===norm(w)||!!PP.t&&a===norm(PP.t(w)))}
  function nomRole(r){return r==='civ'?'civil':r==='imp'?'imposteur':'Mr White'}
  function mot(w,cls){return '<div class="fe-mot '+(cls||'')+(w?'':' vide')+'"><i></i><b'+(w?'':' class="p"')+'>'+(w?esc(w):'Aucun mot')+'</b><small>'+(w?'Ton mot secret':'Tu es Mr White : écoute les autres et bluffe')+'</small></div>'}

  /* ================= à plusieurs ================= */
  function tire(theme){var l=theme==='tout'?Object.keys(M.themes).reduce(function(a,k){return a.concat(M.themes[k].p)},[]):M.themes[theme].p,vus=(PP.text('imp-vus')||'').split('~').filter(Boolean),libre=l.filter(function(x){return vus.indexOf(x)<0});if(!libre.length){vus=[];libre=l}
    var x=PP.pick(libre);vus.push(x);PP.text('imp-vus',vus.slice(-60).join('~'));var p=x.split('|');return Math.random()<.5?p:[p[1],p[0]]}
  function vivants(G){return G.J.filter(function(j){return !j.out&&!j.parti})}
  function motDe(G,j){return j.role==='civ'?G.paire[0]:j.role==='imp'?G.paire[1]:null}
  function lance(A,J,R){
    if(A.ctx==='solo'){enquete(A,R.dif);return}
    var G=A.G,r=J.map(function(_,i){return i<R.imp?'imp':R.white&&i===R.imp?'white':'civ'});r=PP.shuffle(r);J.forEach(function(j,i){j.role=r[i]});
    G.R={ind:R.ind,deb:R.deb};G.paire=tire(R.th);G.tour=1;G.ega=0;G.ind=[];G.i=0;G.pret={};
    if(A.ctx==='seul')A.phase('passe');else A.phase('mot',25,function(){parole(A)})}
  function parole(A){var G=A.G,a=vivants(G),d=Math.floor(Math.random()*a.length),o=a.slice(d).concat(a.slice(0,d));if(o[0].role==='white'&&o.length>1)o.push(o.shift());
    G.ordre=o.map(function(j){return j.id});G.k=0;tourDe(A)}
  function tourDe(A){var G=A.G;while(G.k<G.ordre.length&&joueur(G,G.ordre[G.k]).parti)G.k++;if(G.k>=G.ordre.length){vote(A);return}
    if(A.ctx==='seul')A.phase('parole');else A.phase('parole',G.R.ind==='ecrit'?45:0,function(){G.ind.push({id:G.ordre[G.k],tour:G.tour,m:'…'});G.k++;tourDe(A)})}
  function joueur(G,id){return G.J.filter(function(j){return j.id===id})[0]||{}}
  function vote(A){var G=A.G;G.vx={};A.phase('vote',A.ctx==='seul'?0:G.R.deb,function(){compte(A)})}
  function compte(A){var G=A.G,n={},m=0;Object.keys(G.vx).forEach(function(k){n[G.vx[k]]=(n[G.vx[k]]||0)+1});Object.keys(n).forEach(function(k){m=Math.max(m,n[k])});var t=Object.keys(n).filter(function(k){return n[k]===m});G.nv=n;
    if(t.length!==1&&G.ega<1){G.ega++;G.sorti=null;A.phase('sort',6,function(){suite(A)});return}
    if(!t.length)t=vivants(G).map(function(j){return j.id});G.ega=0;sort(A,PP.pick(t))}
  function sort(A,id){var G=A.G,j=joueur(G,id);j.out=true;G.sorti=id;var w=j.role==='white';G.essai=null;
    A.phase('sort',A.ctx==='seul'?0:w?4:7,function(){if(w)A.phase('devine',30,function(){suite(A)});else suite(A)})}
  function fin(A,camp,txt){var G=A.G,g=G.J.filter(function(j){return camp==='white'?j.id===G.sorti:j.role===(camp==='civ'?'civ':'imp')||camp==='imp'&&j.role==='white'&&!j.out});
    if(A.ctx==='salon'&&PP.soiree)PP.soiree.add(g.map(function(j){return j.n}),g.map(function(){return 1}));
    A.finit(txt,'',[],g.map(function(j){return j.id}),'<div class="fe-duel"><span><small>Mot des civils</small><b>'+esc(G.paire[0])+'</b></span><span class="i"><small>Mot de l\'imposteur</small><b>'+esc(G.paire[1])+'</b></span></div>'+
      F.jetons(G.J.map(function(j){return {id:j.id,n:j.n,c:'r-'+j.role+(j.out?' out':'')+(g.indexOf(j)>=0?' ga':''),t:nomRole(j.role)}})))}
  function suite(A){var G=A.G,a=vivants(G),mal=a.filter(function(j){return j.role!=='civ'}).length;
    if(!mal){fin(A,'civ','Les civils ont démasqué tout le monde !');return}if(mal>=a.length-mal){fin(A,'imp','Les imposteurs gagnent !');return}
    G.tour++;parole(A)}
  function recoit(G,id,a){
    if(A.ctx==='solo'){recoitSolo(G,a);return}var loc=A.ctx==='seul',j=joueur(G,id),chef=loc||id==='host';
    if(G.ph==='passe'&&a[0]==='voir')A.phase('voir');
    else if(G.ph==='voir'&&a[0]==='cache'){G.i++;if(G.i<G.J.length)A.phase('passe');else parole(A)}
    else if(G.ph==='mot'&&a[0]==='pret'){G.pret[id]=1;if(G.J.every(function(x){return x.parti||G.pret[x.id]}))parole(A);else A.diffuse()}
    else if(G.ph==='parole'){
      if(a[0]==='indice'&&G.ordre[G.k]===id){var m=String(a[1]).slice(0,40);if(j.role!=='white'&&meme(m,motDe(G,j))){j.err=1;A.diffuse();return}j.err=0;G.ind.push({id:id,tour:G.tour,m:m});G.k++;tourDe(A)}
      if(a[0]==='dit'&&(loc||(G.R.ind!=='ecrit'&&(G.ordre[G.k]===id||chef)))){G.k++;tourDe(A)}}
    else if(G.ph==='vote'){
      if(a[0]==='v'){var c=joueur(G,a[1]);if(!c.id||c.out||c.parti)return;if(loc){sort(A,a[1]);return}if(j.out||!j.id||a[1]===id)return;G.vx[id]=a[1];if(vivants(G).every(function(x){return G.vx[x.id]}))compte(A);else A.diffuse()}
      if(a[0]==='clos'&&chef&&!loc)compte(A)}
    else if(G.ph==='sort'&&a[0]==='suite'&&loc){if(joueur(G,G.sorti).role==='white')A.phase('devine');else suite(A)}
    else if(G.ph==='devine'){if(a[0]==='devine'&&(loc||id===G.sorti)&&!G.essai){G.essai=String(a[1]).slice(0,40);if(meme(G.essai,G.paire[0])){fin(A,'white','Mr White a deviné le mot et gagne seul !');return}A.phase('rate',4,function(){suite(A)})}}}
  function part(G){if(A.ctx!=='salon')return;var a=vivants(G),mal=a.filter(function(j){return j.role!=='civ'}).length;if(!mal||mal>=a.length-mal){suite(A);return}
    if(G.ph==='parole'&&joueur(G,G.ordre[G.k]).parti)tourDe(A);else if(G.ph==='vote'&&a.every(function(x){return G.vx[x.id]}))compte(A);else if(G.ph==='devine'&&joueur(G,G.sorti).parti)suite(A);else A.diffuse()}
  function vue(G,id){if(A.ctx==='solo')return vueSolo(G);var loc=A.ctx==='seul',j=joueur(G,id),E={k:'jeu',titre:/passe|voir|mot/.test(G.ph)?'Les mots secrets':'Tour '+G.tour,ind:G.ind.slice(-24),tour:G.tour,ecrit:!loc&&G.R.ind==='ecrit',
      J:G.J.map(function(x){return {id:x.id,n:x.n,out:!!x.out,parti:!!x.parti,role:x.out?x.role:'',pret:!!G.pret[x.id],vote:!!(G.vx&&G.vx[x.id])}}),moiIci:!!j.id,moiOut:!!j.out,mot:loc?undefined:j.id?motDe(G,j):undefined,err:j.err};
    if(loc&&/passe|voir/.test(G.ph)){var p=G.J[G.i];E.qui=p.n;E.info=(G.i+1)+' / '+G.J.length;if(G.ph==='voir')E.mot=motDe(G,p)}
    if(G.ph==='parole'){E.ordre=G.ordre;E.kk=G.k}if(G.ph==='vote')E.monVote=G.vx[id];
    if(/sort|devine|rate/.test(G.ph)){E.sorti=G.sorti;E.nv=G.nv;var s=joueur(G,G.sorti);E.srole=s.role;E.essai=G.essai;if(G.sorti&&s.role==='imp')E.smot=null}
    return E}
  function qui(E,id){return E.J.filter(function(j){return j.id===id})[0]||{n:'?'}}
  function memo(E){return E.mot===undefined?'':'<button type="button" class="fe-memo'+(cache?' cache':'')+'" data-a="x:memo"><small>'+(E.mot?'Ton mot':'Ton rôle')+'</small><b>'+(cache?'Toucher pour voir':E.mot?esc(E.mot):'Mr White')+'</b></button>'}
  var cache=false;
  function tableau(E){if(!E.ecrit)return '';var l=E.J.filter(function(j){return !j.parti});return '<div class="imp-ta">'+l.map(function(j){var c=E.ind.filter(function(i){return i.id===j.id});return '<div class="'+(j.out?'out':'')+(E.ph==='parole'&&E.ordre[E.kk]===j.id?' ici':'')+'">'+F.tete(j.n)+'<b translate="no">'+esc(j.n)+'</b><span>'+c.map(function(i){return '<q translate="no">'+esc(i.m)+'</q>'}).join('')+'</span></div>'}).join('')+'</div>'}
  function peint(E){
    if(E.k==='solo')return peintSolo(E);var loc=E.ctx==='seul',h='';
    if(E.ph==='passe')return '<div class="fe-c"><p>Passe l\'écran à</p><div class="fe-qui">'+F.tete(E.qui)+'<b translate="no">'+esc(E.qui)+'</b></div><p>Vérifie que personne d\'autre ne regarde.</p><button type="button" class="fe-go" data-a="voir">Voir mon mot</button></div>';
    if(E.ph==='voir')return '<div class="fe-c"><p translate="no">'+esc(E.qui)+'</p>'+mot(E.mot,'tourne')+'<button type="button" class="fe-go" data-a="cache">C\'est retenu, cacher</button></div>';
    if(E.ph==='mot'){var p=qui(E,E.moi);return '<div class="fe-c">'+(E.mot===undefined?'<p>La partie a commencé sans toi, tu joues à la prochaine.</p>':mot(E.mot,'tourne')+(p.pret?'<p class="fe-att">On attend les autres</p>':'<button type="button" class="fe-go" data-a="pret">J\'ai retenu mon mot</button>'))+F.jetons(E.J.map(function(j){return {id:j.id,n:j.n,c:j.pret?'ok':''}}),null,'p')+'</div>'}
    if(E.ph==='parole'){var id=E.ordre[E.kk],q=qui(E,id),mien=!loc&&id===E.moi;
      h='<div class="fe-c">'+(loc?'':memo(E));
      if(E.ecrit){h+=mien?'<h3>À toi : écris un indice</h3>'+(E.err?'<p class="fe-non">N\'écris pas ton mot, donne un indice.</p>':'<p>Un mot ou une courte phrase, sans dire ton mot.</p>')+'<form class="fe-f" data-f="indice"><input data-champ="ind" maxlength="40" autocomplete="off" placeholder="Ton indice"><button type="submit" class="fe-go">Envoyer</button></form>':'<h3 class="fe-tour">'+F.tete(q.n)+'<span translate="no">'+esc(q.n)+'</span></h3><p class="fe-att">écrit son indice</p>';return h+tableau(E)+'</div>'}
      return h+'<p>'+(mien?'À toi de parler':'C\'est le tour de')+'</p><div class="fe-qui">'+F.tete(q.n)+'<b translate="no">'+esc(q.n)+'</b></div><p>Un seul mot ou une courte phrase qui décrit ton mot, sans le dire.</p>'+(loc||mien||E.chef?'<button type="button" class="fe-go" data-a="dit">'+(E.kk>=E.ordre.length-1?'Passer au vote':'Joueur suivant')+'</button>':'')+
        F.jetons(E.ordre.map(function(i,k){var j=qui(E,i);return {id:i,n:j.n,c:k<E.kk?'ok':k===E.kk?'ici':''}}),null,'p')+'</div>'}
    if(E.ph==='vote'){var peut=loc||E.moiIci&&!E.moiOut,n=E.J.filter(function(j){return j.vote}).length,t=E.J.filter(function(j){return !j.out&&!j.parti}).length;
      return '<div class="fe-c">'+(loc?'':memo(E))+'<h3>Qui est l\'imposteur ?</h3><p>'+(loc?'Discutez, votez à main levée, puis touche la personne qui a le plus de voix.':peut?'Discutez, puis vote. Tu peux changer d\'avis tant que tout le monde n\'a pas voté.':'Tu es éliminé, tu regardes le vote.')+'</p>'+
        F.jetons(E.J.filter(function(j){return !j.parti}).map(function(j){return {id:j.id,n:j.n,non:j.out||!peut||j.id===E.moi,c:(j.out?'out':'')+(E.monVote===j.id?' sel':''),t:j.out?nomRole(j.role):j.id===E.moi?'toi':!loc&&j.vote?'voté':''}}),peut?'v':null,'g')+(loc?'':'<p class="fe-att">'+n+' / '+t+' votes</p>'+(E.chef?'<button type="button" class="fe-lk" data-a="clos">Compter les votes maintenant</button>':''))+tableau(E)+'</div>'}
    if(E.ph==='sort'){if(!E.sorti)return '<div class="fe-c"><h3>Égalité</h3><p>Personne n\'est éliminé, on refait un tour d\'indices.</p>'+voix(E)+'</div>';var s=qui(E,E.sorti);
      return '<div class="fe-c"><p>Éliminé</p><div class="fe-qui sort r-'+E.srole+'">'+F.tete(s.n)+'<b translate="no">'+esc(s.n)+'</b><em>'+nomRole(E.srole)+'</em></div>'+(loc?'':voix(E))+(loc?'<button type="button" class="fe-go" data-a="suite">Continuer</button>':'')+'</div>'}
    if(E.ph==='devine'){var w=qui(E,E.sorti),mo=loc||E.moi===E.sorti;return '<div class="fe-c"><h3>Dernière chance de Mr White</h3><p>'+(mo?'Quel est le mot des civils ? Si c\'est le bon, tu gagnes seul.':'<span translate="no">'+esc(w.n)+'</span> <span>cherche le mot des civils</span>')+'</p>'+(mo?'<form class="fe-f" data-f="devine"><input data-champ="dev" maxlength="40" autocomplete="off" placeholder="Le mot des civils"><button type="submit" class="fe-go">Valider</button></form>':'')+tableau(E)+'</div>'}
    if(E.ph==='rate')return '<div class="fe-c"><h3>Raté !</h3><p>Mr White a proposé</p><div class="fe-mot"><b translate="no">'+esc(E.essai||'…')+'</b></div></div>';
    return ''}
  function voix(E){var l=E.J.filter(function(j){return E.nv&&E.nv[j.id]}).map(function(j){return {n:j.n,k:E.nv[j.id],c:j.id===E.sorti?'max':''}}).sort(function(a,b){return b.k-a.k});return l.length?F.barres(l):''}

  /* ================= l'enquête en solo : 10 affaires, des robots, un imposteur ================= */
  var NS=[4,5,6,6],NR=['Bidule','Zinzin','Boulon','Turbine','Cobalt','Octet','Titan','Zigzag'];
  function enquete(A,d){var G=A.G;G.d=d;G.pts=0;G.bon=0;G.serie=[];G.l=PP.shuffle(PP.t&&PP.t('Jouer')!=='Jouer'&&window.IMP_EN||M.affaires).slice(0,NB);G.k=-1;affaire(A)}
  function affaire(A){var G=A.G;G.k++;if(G.k>=NB){finSolo(A);return}var x=G.l[G.k].split('|'),inv=Math.random()<.5,a=inv?x[1]:x[0],b=inv?x[0]:x[1],com=PP.shuffle(x[2].split(',')),ia=PP.shuffle(x[inv?4:3].split(',')),ib=PP.shuffle(x[inv?3:4].split(',')),n=NS[G.d];
    G.a=a;G.b=b;G.imp=Math.floor(Math.random()*n);G.q=2;G.choix=-1;var direct=Math.random()<[1,.6,.25,0][G.d];G.dImp=direct?ib.shift():com.shift();G.reste=ib;
    var pool=PP.shuffle(ia.slice(0,Math.ceil((n-1)/2)).concat(com.slice(0,Math.floor((n-1)/2))));G.pioche=PP.shuffle(ia.slice(Math.ceil((n-1)/2)).concat(com.slice(Math.floor((n-1)/2))));
    G.S=PP.shuffle(NR).slice(0,n).map(function(nm,i){return {id:String(i),n:nm,ind:[i===G.imp?G.dImp:pool.pop()]}});A.phase('indices')}
  function recoitSolo(G,a){if(G.ph!=='indices'){if(a[0]==='suite')affaire(A);return}var s=G.S[+a[1]];if(!s)return;
    if(a[0]==='plus'&&G.q>0&&s.ind.length<3){G.q--;s.ind.push(+a[1]===G.imp?G.reste.shift():G.pioche.pop()||'hum…');A.diffuse()}
    if(a[0]==='accuse'){G.choix=+a[1];var ok=G.choix===G.imp,p=ok?1+G.q:0;G.gain=p;G.pts+=p;if(ok)G.bon++;G.serie.push(p);A.phase('verdict');PP.sfx.play(ok?'win':'lose')}}
  function cle(d){return 'ag-imp-enq-'+DIF[d]}
  function finSolo(A){var G=A.G,av=PP.store(cle(G.d));if(G.pts>av)PP.store(cle(G.d),G.pts);if(G.bon>=7)PP.stat('imp','win');
    A.finit(G.bon+' imposteurs démasqués sur '+NB,'','',[],'<div class="imp-pt"><b>'+G.pts+'</b><span>points sur 30</span></div><p>'+(G.pts>av?'Nouveau record !':'Ton record : '+av)+'</p>')}
  function vueSolo(G){return {k:'solo',titre:'Affaire '+Math.min(NB,G.k+1)+' / '+NB,info:G.pts+' pts',S:G.S,q:G.q,a:G.a,b:G.b,d:G.d,imp:G.ph==='verdict'?G.imp:-1,choix:G.choix,gain:G.gain,der:G.k>=NB-1,son:G.ph==='verdict'?0:undefined}}
  function peintSolo(E){var v=E.ph==='verdict',ok=v&&E.choix===E.imp,h='<div class="fe-c large">';
    if(v)h+='<h3 class="'+(ok?'fe-oui':'fe-non')+'">'+(ok?'Démasqué !':'Mauvaise piste')+'</h3><p>'+(ok?'+'+E.gain+' pts':'L\'imposteur était <b>'+esc(E.S[E.imp].n)+'</b>')+'</p><div class="fe-duel"><span><small>Mot du groupe</small><b translate="no">'+esc(E.a)+'</b></span><span class="i"><small>Mot de l\'imposteur</small><b translate="no">'+esc(E.b)+'</b></span></div><button type="button" class="fe-go" data-a="suite">'+(E.der?'Voir mon score':'Affaire suivante')+'</button>';
    else h+=(E.d<3?'<div class="fe-mot petit"><b translate="no">'+esc(E.a)+'</b><small>Le mot du groupe</small></div>':'<div class="fe-mot petit vide"><b class="p">Mot caché</b><small>Trouve celui qui ne parle pas de la même chose</small></div>')+'<h3>Qui n\'a pas le même mot ?</h3><p class="imp-q">'+(E.q?'Questions restantes : '+E.q:'Plus de question, il faut accuser')+'</p>';
    return h+'<div class="imp-su n'+E.S.length+'">'+E.S.map(function(s,i){return '<div class="'+(v?(i===E.imp?'imp':'')+(i===E.choix&&!ok?' faux':''):'')+'" style="--i:'+i+'">'+F.tete(s.n)+'<b translate="no">'+s.n+'</b><span>'+s.ind.map(function(t){return '<q translate="no">'+esc(t)+'</q>'}).join('')+'</span>'+(v?'':'<span class="bo"><button type="button" class="fe-li" data-a="plus:'+i+'"'+(E.q&&s.ind.length<3?'':' disabled')+'>Un autre indice</button><button type="button" class="fe-go" data-a="accuse:'+i+'">Accuser</button></span>')+'</div>'}).join('')+'</div></div>'}

  /* ================= le menu ================= */
  function film(d){var l=PP.shuffle(['Café|Thé','Pirate|Viking','Chat|Chien','Plage|Piscine','Dragon|Dinosaure']),k=0,c=d.querySelectorAll('.imp-fm');
    (function f(){if(!d.isConnected)return;var p=l[k++%l.length].split('|'),im=Math.floor(Math.random()*c.length);c.forEach(function(x,i){x.classList.remove('vu','imp');setTimeout(function(){x.querySelector('b').textContent=i===im?p[1]:p[0];if(i===im)x.classList.add('imp');x.classList.add('vu')},500+i*220)});setTimeout(f,4600)})()}
  var OUI=[[1,'Oui'],[0,'Non']];
  var A=PP_FETE({id:'imp',px:'imp',c:'#c42a12',titre:'Mot imposteur',small:'De 1 à 12 joueurs',intro:'Tout le monde a le même mot, sauf un. Donnez des indices, trouvez qui bluffe.',
    demo:'<div class="imp-film">'+NR.slice(0,4).map(function(n){return '<div class="imp-fm">'+F.tete(n)+'<span><i></i><b></b></span></div>'}).join('')+'</div>',film:film,
    cartes:[{k:'seul',b:'Jouer sur un seul écran',n:'Un seul écran',d:'3 à 12 joueurs, on se passe le téléphone pour lire son mot'},{k:'salon',n:'Chacun son téléphone',d:'En salon, avec les indices à voix haute ou écrits'},{k:'solo',i:F.ICO.robot,n:'Enquête',d:'Seul contre des robots : 10 affaires, un imposteur à chaque fois',x:function(){var b=Math.max.apply(0,DIF.map(function(_,i){return PP.store(cle(i))}));return b?'Record : '+b+' pts':''}}],
    regle:'<p>Les civils ont tous le même mot. L\'imposteur a un mot proche mais différent, et il ne le sait pas forcément. Mr White n\'a aucun mot et doit bluffer.</p><p>Chacun donne un indice à son tour, puis on vote pour éliminer quelqu\'un. Les civils gagnent s\'ils démasquent tout le monde, les imposteurs gagnent s\'ils sont aussi nombreux que les civils. Mr White gagne seul s\'il devine le mot des civils quand on l\'élimine.</p>',
    opts:[{k:'dif',l:'Difficulté',d:0,si:function(c){return c==='solo'},cartes:1,v:[[0,'Facile','4 suspects, l\'imposteur parle trop'],[1,'Moyen','5 suspects, il se trahit une fois sur deux'],[2,'Difficile','6 suspects, il se cache bien'],[3,'Expert','6 suspects, et tu ne connais pas le mot']]},
      {k:'imp',l:'Imposteurs',d:1,si:multi,v:[[1,'1'],[2,'2'],[3,'3']]},{k:'white',l:'Mr White',d:0,si:multi,v:OUI},
      {k:'ind',l:'Indices',d:'voix',si:function(c){return c==='salon'},v:[['voix','À voix haute'],['ecrit','Écrits']]},{k:'deb',l:'Débat et vote',d:120,si:function(c){return c==='salon'},v:[[60,'1 min'],[120,'2 min'],[240,'4 min'],[0,'Sans limite']]},
      {k:'th',l:'Mots',d:'tout',si:multi,v:[['tout','Tous']].concat(Object.keys(M.themes).map(function(k){return [k,M.themes[k].n]}))}],
    min:function(c,R){return c==='solo'?1:Math.max(3,R.imp+R.white+2)},lance:lance,vue:vue,recoit:recoit,peint:peint,part:part,
    touche:function(p,b){if(p[0]==='memo'){cache=!cache;A.recu(A.E)}}});
  function multi(c){return c!=='solo'}
})();

/* Pixel Pause — Yams (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; boutons et fond : table.js.
   Une partie : J = joueurs {n, id, c, bot, sc: 13 cases ou null}, tj = celui qui joue, v = les dés, g = ceux qu'il garde, ro = lancers restants, k = numéro du coup.
   Règles r : cs cases ouvertes, tours, lan lancers par tour, nd dés, gel (un dé bloqué après le 1er lancer), or (un dé doré qui vaut ce qu'on veut), ordre (cases de haut en bas),
   sec (chrono d'un tour), fig (figures à faire), chasse (des Yams à la chaîne).
   En salon : « tour » passe par le chef (sm.chef), les autres modes se jouent chacun chez soi avec les mêmes dés. */
(function(){
  'use strict';
  var T=PP_TERRAIN,B=PP_TABLE,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,SI=['6','5','4','3','2','1'];
  var NC=['As','Deux','Trois','Quatre','Cinq','Six','Brelan','Carré','Full','Petite suite','Grande suite','Yams','Chance'],SO=['Total des 1','Total des 2','Total des 3','Total des 4','Total des 5','Total des 6','3 pareils : total','4 pareils : total','3 + 2 : 25','4 à la suite : 30','5 à la suite : 40','Tous pareils : 50','Total des dés'],HT=[0,1,2,3,4,5],TT=[0,1,2,3,4,5,6,7,8,9,10,11,12],LAN='Lancer',PAR=[2,5,8,12,15,18,21,13,19,18,19,15,22];
  if(window.PP_LANGUE&&PP_LANGUE.lang!=='fr'){LAN='Roll';['Ones','Twos','Threes','Fours','Fives','Sixes','Three of a kind','Four of a kind','Full house','Small straight','Large straight','Yatzy','Any dice'].forEach(function(x,i){NC[i]=x})}
  var DIF=T.dif([{t:'Prends tout ton temps'},{t:'30 secondes par tour, des robots prudents'},{t:'20 secondes par tour, des robots malins'},{t:'15 secondes par tour, et un dé gelé'}]),RD=[{},{sec:30},{sec:20},{sec:15,gel:1}],NIV=[.4,.18,.06,0];
  var WO=[{n:'La cour',c:'#2c8f56',s:'foret',t:'Remplis les cases du haut, des 1 aux 6',r:{cs:HT}},
    {n:'Le quartier',c:'#b8690c',s:'ville',t:'Nouveau : le brelan, le carré et la chance',r:{cs:HT.concat([6,7,12])},f:[[6],[7],[6,7],[6,7]]},
    {n:'Le large',c:'#1c7f96',s:'mer',t:'Nouveau : le full et les deux suites',r:{cs:HT.concat([6,7,8,9,10,12])},f:[[8],[9],[8,9],[10]]},
    {n:'Le canyon',c:'#b5562b',s:'desert',t:'Nouveau : le Yams, 5 dés pareils pour 50 points',r:{},f:[[7,8],[10],[9,10],[7,8,9]]},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : un dé gelé ne se relance pas',r:{gel:1},f:[[6,8],[9],[7],[8,10]]},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : 20 secondes par tour',r:{sec:20},f:[[8,9],[6,7],[6,7,8],[9,10]]},
    {n:'La fabrique',c:'#c2477f',s:'bonbon',t:'Nouveau : un sixième dé',r:{nd:6},f:[[8,10],[7,9],[11],[7,8,10]]},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : seulement 2 lancers par tour',r:{lan:2},f:[[6],[8],[6,8],[6,8]]},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : le dé doré vaut le chiffre que tu veux',r:{or:1},f:[[11],[9,10],[7,8,11],[8,10,11]]},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges, et parfois les cases dans l\'ordre',r:null,f:[[8,9,10],[7,8,9],[6,7,8,9],[9,10]]}],NB=WO.length*PM;
  var FIN=[{ordre:1},{nd:6,sec:12},{gel:1,sec:15},{ordre:1,or:1},{gel:1,or:1},{lan:2,nd:6}];
  /* objectifs mesurés sur 120 parties d'un robot par niveau : points → [1, 2, 3 étoiles] ; figures → [tours, 2 étoiles, 3 étoiles] */
  var OB=/*OB*/[[15,20,25],[25,35,40],[25,30,35],[35,45,50],[25,35,40],0,[25,35,45],[40,50,60],[45,55,100],[45,55,100],[45,55,100],0,[40,50,60],[3,2,1],[35,50,65],[45,65,75],[6,3,2],0,[55,70,85],[7,4,3],[60,75,85],[70,85,95],[7,4,3],0,[50,70,90],[4,2,1],[50,75,90],[65,95,115],[3,2,1],0,[80,110,130],[7,4,3],[80,105,125],[100,125,145],[8,4,2],0,[55,75,90],[9,5,3],[50,70,90],[75,95,115],[7,4,2],0,[95,115,125],[7,5,3],[80,105,125],[100,130,160],[10,7,5],0,[50,70,85],[5,4,3],[50,70,95],[65,95,110],[3,2,1],0,[95,120,145],[6,4,2],[100,120,145],[115,135,155],[9,6,4],0,[50,70,90],[5,4,3],[55,70,90],[70,90,115],[5,4,2],0,[100,125,145],[9,6,4],[105,130,150],[115,140,160],[7,5,3],0,[85,95,100],[4,3,2],[85,95,100],[115,125,140],[4,3,2],0,[155,175,195],[12,7,3],[150,165,190],[180,190,220],[6,5,4],0,[50,60,80],[3,2,1],[45,55,75],[55,75,95],[8,5,3],0,[90,105,125],[7,5,3],[85,105,125],[100,120,140],[8,6,3],0,[90,95,100],[12,11,6],[90,95,100],[105,120,140],[4,3,2],0,[150,165,190],[12,10,6],[150,160,190],[165,180,200],[12,11,5],0,[25,30,40],[5,4,3],[60,70,90],[55,60,70],[6,5,4],0,[55,75,95],[6,5,4],[115,125,145],[120,130,145],[4,3,2],0]/*FO*/;

  /* ---------- la feuille ---------- */
  function noteC(c,n,s,i){var m=0,k,a=0,b=0,l=0,x=0;if(i<6)return c[i+1]*(i+1);if(i===12)return s;for(k=1;k<7;k++){if(c[k]>m)m=c[k];if(c[k]>=3&&!a)a=k;if(c[k]){l++;if(l>x)x=l}else l=0}
    if(i===6)return m>=3?s:0;if(i===7)return m>=4?s:0;if(i===8){for(k=1;k<7;k++)if(k!==a&&c[k]>=2)b=1;return a&&b||m===n?25:0}if(i===9)return x>=4?30:0;if(i===10)return x>=5?40:0;return m>=5?50:0}
  function note(v,i,jo){var c=[0,0,0,0,0,0,0],s=0,j,r=0;for(j=0;j<v.length;j++)if(j!==jo){c[v[j]]++;s+=v[j]}if(jo==null||jo<0)return noteC(c,v.length,s,i);for(j=1;j<7;j++){c[j]++;r=Math.max(r,noteC(c,v.length,s+j,i));c[j]--}return r}
  function haut(sc){return sc.slice(0,6).reduce(function(a,b){return a+(b||0)},0)}
  function bonus(p,j){return p.bh&&haut(j.sc)>=63?35:0}
  function total(p,j){return j.sc.reduce(function(a,b){return a+(b||0)},0)+bonus(p,j)}
  function rempli(j){return j.sc.filter(function(x){return x!=null}).length}
  function libres(p,j){var l=p.cs.filter(function(i){return j.sc[i]==null});return p.r.ordre?l.slice(0,1):l}

  /* ---------- le robot : il essaie toutes les façons de garder des dés, et joue 40 fois la suite dans sa tête ---------- */
  function vaut(p,l,v,jo){var b=-99;for(var k=0;k<l.length;k++){var i=l[k],n=note(v,i,jo),x;if(p.fig)x=n>0?(1+(i-5)*.12):0;else x=n-PAR[i]*(i<6?1:.9)+(i<6&&p.bh?(n-3*(i+1))*.5:0);if(x>b)b=x}return b}
  function quoi(p,j){var l=libres(p,j),b=-1,bv=-99;l.forEach(function(i){var x=vaut(p,[i],p.v,p.jo);if(x>bv){bv=x;b=i}});return p.fig&&bv<=0?-1:b}
  function garde(p,j,rate){var l=libres(p,j),n=p.v.length,bm=0,bv=-1e9,m,i,s,vu={};if(Math.random()<rate){m=0;var c=p.v.reduce(function(c,v){c[v]=(c[v]||0)+1;return c},{}),x=+Object.keys(c).sort(function(a,b){return c[b]-c[a]})[0];p.v.forEach(function(v,i){if(v===x||i===p.gl)m|=1<<i});return m}
    for(m=0;m<1<<n;m++){if(p.gl>=0&&!(m>>p.gl&1))continue;if(p.jo>=0&&!(m>>p.jo&1))continue;var cle='';for(i=0;i<n;i++)if(m>>i&1&&i!==p.jo)cle+=p.v[i];cle=cle.split('').sort().join('');if(vu[cle]&&p.gl<0)continue;vu[cle]=1;var t=0,E=m===(1<<n)-1?1:40;for(s=0;s<E;s++){var v=p.v.slice();for(i=0;i<n;i++)if(!(m>>i&1))v[i]=1+Math.floor(Math.random()*6);t+=vaut(p,l,v,p.jo)}t/=E;if(t>bv){bv=t;bm=m}}return bm}

  /* ---------- niveaux ---------- */
  function regleN(n){var w=Math.floor(n/PM),i=n%PM,W=WO[w],r=Object.assign({cs:TT},W.r||FIN[i%6]);if(i===5||i===11){if(!W.r)delete r.ordre;r.tours=w?i===5?5:7:i===5?4:6;return r}
    if(W.f&&i%3===1){r.fig=W.f[(i-1)/3];r.cs=r.fig;delete r.ordre;return r}
    r.tours=Math.min(r.cs.length,3+Math.floor(i/3)+(w>3&&i>5?1:0));if(r.ordre)r.cs=[3,4,5,6,8,9,12].slice(0,r.tours);if(!w)r.cs=[[1,2,3],[3,4,5],0,[0,1,2,5],0,[2,3,4,5],[0,2,3,5],0,[1,2,3,4,5],HT,0].filter(Boolean)[i>5?i-2:i]||HT;if(!w)r.tours=r.cs.length;return r}
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,W=WO[w],d=n/(NB-1),L={i:n,w:w,c:W.c,d:d},r=regleN(n),o=OB[n]||[50,70,90];L.r=r;L.o=o;
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.nb=.42*(1-d);L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Le plus de points en '+r.tours+' tours';L.e=['Gagne le duel','Gagne avec 15 points d\'avance','Gagne avec 35 points d\'avance'];return L}
    if(r.fig){r.tours=o[0];L.n=r.fig.length>1?r.fig.length+' figures':['Brelan','Carré','Full','Petite suite','Grande suite','Yams'][r.fig[0]-6];L.but=(r.fig.length>1?'Fais les '+r.fig.length+' figures':'Fais la figure')+' en '+B.pl(o[0],'tour');L.e=['Fais '+(r.fig.length>1?'toutes les figures':'la figure'),'Finis en '+B.pl(o[1],'tour')+' au plus','Finis en '+B.pl(o[2],'tour')+' au plus'];return L}
    L.n=r.ordre?'Dans l\'ordre':r.nd?'6 dés':r.gel?'Dé gelé':r.or?'Dé doré':r.lan?'2 lancers':r.sec?'Contre la montre':B.pl(r.tours,'tour');L.but='Marque '+o[0]+' points en '+r.tours+' tours';L.e=o.map(function(x){return 'Marque '+x+' points'});return L}
  function phrase(r){return r.chasse?'Garde les dés pareils et relance : fais un maximum de Yams':r.ordre?'Remplis les cases de haut en bas':r.or?'Le dé doré vaut le chiffre que tu veux':r.gel?'Le dé gelé ne se relance pas':r.nd?'6 dés, 5 pareils suffisent pour un Yams':r.lan?'Seulement 2 lancers par tour':r.sec?r.sec+' secondes par tour':'Garde les bons dés, relance les autres, puis choisis une case'}

  /* ---------- une partie ---------- */
  function partie(r,o){r=Object.assign({cs:TT,tours:13,lan:3,nd:5},r);var p=T.partie(Object.assign({r:r,cs:r.cs,fig:r.fig,bt:[],tj:0,gr:1,k:0,regle:phrase(r),X:null,ind:0,yc:0,an:0,fm:0,jo:r.or?2:-1,gl:-1,J:[{n:'Toi'}],tir:Math.random},o));
    p.J=p.J.map(function(j){return Object.assign({sc:TT.map(function(){return null})},j)});p.bh=HT.every(function(i){return r.cs.indexOf(i)>=0})&&r.tours>=6&&!r.fig;p.sim=sim(p);p.peint=peint(p);tour(p);
    p.ou=function(W,H){return [H>W?W/2:308,p.yM||300]};
    p.annonceFin=function(){if(p.salon)return null;if(r.chasse)return ['Terminé !',B.pl(p.yc,'Yams','Yams')];if(p.L&&!p.J[1])return p.fig?[p.ok?'Réussi !':'Raté',p.ok?'':'Il manque une figure']:[total(p,p.J[0])+' points',''];if(!p.J[1])return [total(p,p.J[0])+' points',''];var l=rang(p),e=total(p,l[0])===total(p,l[1]);return [e?'Égalité !':l[0]===p.J[0]&&p.J[1].bot?'Tu gagnes !':l[0].n+' gagne !',p.J.map(function(j){return total(p,j)}).join(' – ')]};return p}
  function rang(p){return p.J.slice().sort(function(a,b){return (a.x?1:0)-(b.x?1:0)||total(p,b)-total(p,a)})}
  function tour(p){p.ro=p.r.lan;p.v=[];for(var i=0;i<p.r.nd;i++)p.v.push(p.v0?p.v0[i]:1+i%6);p.g=p.v.map(function(){return 0});p.lc=0;p.gl=-1;p.tt=0;p.k++;p.mq=null;p.tb=0;p.aide=null;p.cur=null}
  function local(p){return p.salon?p.CH?p.tj===p.moi:p.moi>=0:!p.J[p.tj].bot&&!p.auto}
  function libre(p){return p.ph==='jeu'&&!p.fm&&p.an<=0&&!p.stop&&!p.rg&&local(p)}
  function lance(p){if(!p.ro&&!p.r.chasse)return;var j=p.J[p.tj];p.v=p.v.map(function(v,i){return p.g[i]?v:1+Math.floor(p.tir(p.gr,p.lc,i)*6)});p.ga=p.g.slice();p.ro--;p.lc++;p.k++;p.an=.75;p.aide=null;if(p.r.gel&&p.lc===1){p.gl=Math.floor(p.tir(p.gr,9,0)*p.v.length);if(p.gl===p.jo)p.gl=(p.gl+1)%p.v.length}if(p.jo>=0)p.g[p.jo]=1;if(p.gl>=0)p.g[p.gl]=1;roule(p)}
  function roule(p){if(!p.live)return;for(var i=0;i<6;i++)Q.son(300+Math.random()*260,140,.04,.13,'square',i*.09+Math.random()*.04)}
  function marque(p,i){var j=p.J[p.tj],n=i<0?0:note(p.v,i,p.jo);if(i>=0)j.sc[i]=n;p.mq={i:i,n:n,t:0};p.k++;p.fm=p.J.length>1&&!local(p)?1.1:.75;p.aide=null;
    if(p.live){if(i===11&&n){PP.sfx.play('win');T.eclats(p,p.xM||300,p.yD||200,CO.Y,40,420);B.dit(p,'Yams !',CO.Y)}else if(n>=25)[523,659,784].forEach(function(f,i){Q.son(f,f,.13,.12,'triangle',i*.07)});else Q.son(n?440:180,n?560:130,.1,.14,'triangle')}}
  function fintour(p){var n=p.J.length,j;p.v0=p.v;
    if(p.fig&&p.fig.every(function(i){return p.J[0].sc[i]!=null})){p.fait=p.gr;T.fini(p,true);return}
    for(var e=0;e<n;e++){p.tj++;if(p.tj>=n){p.tj=0;p.gr++}if(p.gr>p.r.tours)break;if(!p.J[p.tj].x)break}
    if(p.gr>p.r.tours){p.gr=p.r.tours;if(p.salon&&!p.CH){p.stop=1;p.sf=1;return}T.fini(p,p.fig?false:p.L?p.J[1]?total(p,p.J[0])>total(p,p.J[1]):total(p,p.J[0])>=p.L.o[0]:!p.J[1]||rang(p)[0]===p.J[0]);return}tour(p)}
  /* les coups du joueur de cet écran ; chez l'invité d'un salon, ils partent au chef */
  function agit(p,a){if(!libre(p))return;if(p.CH&&!net.isHost){p.cmd={k:p.k,a:a,g:masque(p)};return}joue(p,a)}
  function masque(p){return p.g.reduce(function(m,x,i){return m|(x?1<<i:0)},0)}
  function joue(p,a){if(a==='r'){if((p.ro>0||p.r.chasse)&&!(p.lc&&p.g.every(Boolean)))lance(p)}else if(a==='x'){if(p.fig&&p.lc)marque(p,-1)}else if(a[0]==='c'){var i=+a.slice(1);if(p.lc&&libres(p,p.J[p.tj]).indexOf(i)>=0&&(!p.fig||note(p.v,i,p.jo)))marque(p,i)}}
  function clic(p,k){if(!libre(p))return;if(k==='r'){if(p.lc&&!p.ro&&!p.r.chasse)return;if(p.lc&&p.g.every(Boolean)){B.dit(p,'Libère au moins un dé');return}agit(p,'r')}
    else if(k[0]==='d'){var i=+k.slice(1);if(!p.lc)return;if(i===p.gl||i===p.jo){B.dit(p,i===p.jo?'Le dé doré reste là':'Ce dé est gelé',i===p.jo?CO.Y:'#bfe6ff');return}p.g[i]=p.g[i]?0:1;p.aide=null;if(p.live)Q.son(p.g[i]?520:380,p.g[i]?640:300,.05,.1,'triangle')}
    else if(k==='x')agit(p,'x');else if(k==='ind'){if(!p.lc)return;p.ind++;var j=p.J[p.tj];if(p.ro){var m=garde(p,j,0);if(m!==(1<<p.v.length)-1){p.g=p.g.map(function(_,i){return m>>i&1});p.aide='r';B.dit(p,'Garde ces dés et relance',CO.Y);return}}p.aide='c'+quoi(p,j);if(p.aide==='c-1')p.aide='x'}
    else if(k[0]==='c'){var c=+k.slice(1);if(!p.lc){B.dit(p,'Lance d\'abord les dés');return}if(p.J[p.tj].sc[c]!=null)return;if(libres(p,p.J[p.tj]).indexOf(c)<0){B.dit(p,'Les cases se remplissent dans l\'ordre');return}if(p.fig&&!note(p.v,c,p.jo)){B.dit(p,'Tu n\'as pas cette figure');return}agit(p,k)}}
  function sim(p){return function(dt){if(p.mq)p.mq.t+=dt;p.tt+=dt;
    if(p.r.tmax){B.tic(p,p.r.tmax-p.t);if(p.t>=p.r.tmax){T.fini(p,p.yc>0);return}}
    if(p.an>0){p.an-=dt;if(p.an<=0&&p.r.chasse&&p.v.every(function(v){return v===p.v[0]})){p.yc++;B.dit(p,'Yams !',CO.Y);if(p.live){PP.sfx.play('win');T.eclats(p,p.xM||300,p.yD||200,CO.Y,30,420)}p.fm=.6}return}
    if(p.fm){p.fm-=dt;if(p.fm<=0){p.fm=0;if(p.r.chasse){p.g=p.v.map(function(){return 0});p.lc=0}else fintour(p)}return}
    var j=p.J[p.tj],loc=local(p);
    if(!p.auto&&!j.bot&&p.r.sec){if(loc)B.tic(p,p.r.sec-p.tt);if(p.tt>=p.r.sec){if(!p.lc)lance(p);else marque(p,quoi(p,j));return}}
    if(p.CH&&net.isHost&&p.tj!==p.moi){var m=p.inp[p.tj];if(j.x)fintour(p);else if(m&&m.k===p.k){p.g=p.v.map(function(_,i){return p.lc?m.g>>i&1:0});if(p.gl>=0)p.g[p.gl]=1;if(p.jo>=0&&p.lc)p.g[p.jo]=1;if(m.a)joue(p,m.a)}return}
    if(j.bot||p.auto){p.tb+=dt;var q=p.auto?.45:.85;if(p.tb<q)return;p.tb=0;
      if(!p.lc){lance(p);return}if(p.r.chasse){var c={},b=0;p.v.forEach(function(v){c[v]=(c[v]||0)+1;if(c[v]>(c[b]||0))b=v});p.g=p.v.map(function(v){return v===b?1:0});lance(p);return}
      if(p.pl==null&&p.ro){var z=garde(p,j,j.nb||0);if(z!==(1<<p.v.length)-1){p.g=p.v.map(function(_,i){return z>>i&1});p.pl=1;return}}
      if(p.pl){p.pl=null;lance(p);return}marque(p,quoi(p,j))}}}

  /* ---------- dessin ---------- */
  var PT={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
  function de(g,x,y,s,v,o){o=o||{};var r=s*.2,c=o.or?'#f6c02c':o.gel?'#bfe3f5':'#fbf7ee';g.save();g.translate(x,y);if(o.a)g.rotate(o.a);if(!o.plat){box(g,-s/2,-s/2+s*.07,s,s,r,'rgba(0,0,0,.3)')}if(o.g)box(g,-s/2-5,-s/2-5,s+10,s+10,r+5,CO.Y);box(g,-s/2,-s/2,s,s,r,c);
    if(!o.plat){g.fillStyle='rgba(255,255,255,.45)';U.rr(g,-s*.42,-s*.44,s*.84,s*.26,s*.1);g.fill()}
    if(o.vide){big(g,'?',0,0,s*.5,'#b5aa98')}else if(o.or)Q.etoile(g,0,0,s*.34,'#fff');else PT[v].forEach(function(q){circ(g,q[0]*s*.27,q[1]*s*.27,s*.095,o.gel?'#4b8db0':v===1?CO.R:'#1b1815')});
    if(o.gel){g.strokeStyle='#fff';g.lineWidth=3;g.lineCap='round';for(var i=0;i<3;i++){var a=i*Math.PI/3,X=s*.36,Y=-s*.36;g.beginPath();g.moveTo(X-Math.cos(a)*8,Y-Math.sin(a)*8);g.lineTo(X+Math.cos(a)*8,Y+Math.sin(a)*8);g.stroke()}}g.restore()}
  function figure(p){var l=[11,10,7,8,9,6];for(var i=0;i<l.length;i++)if(p.cs.indexOf(l[i])>=0&&note(p.v,l[i],p.jo))return NC[l[i]];return ''}
  function peintDes(p,g,x,y,w,s){var n=p.v.length,ep=Math.min(s*.24,(w-n*s)/(n-1||1)),x0=x+(w-n*s-(n-1)*ep)/2+s/2;p.v.forEach(function(v,i){var X=x0+i*(s+ep),Y=y,ro=p.an>0&&!(p.ga&&p.ga[i]&&p.lc>1),q=ro?cl((p.an-i*.05)/.5):0,o={g:p.lc&&p.g[i]&&i!==p.gl&&i!==p.jo&&!p.nu,gel:i===p.gl&&p.an<=0,or:i===p.jo,vide:!p.lc};
      if(q>0){v=1+Math.floor((p.h*17+i*2.7)%6);o.a=q*q*(i%2?9:-9);Y-=Math.abs(Math.sin(q*Math.PI*2))*s*.45*q;o.g=0}else if(o.g)Y-=s*.1;
      if(!p.nu)p.bt.push(['d'+i,X-s/2,y-s*.62,s,s*1.24]);de(g,X,Y,s,v,o);if(o.g)lab(g,'gardé',X,y+s*.68,15,'#fff');else if(o.gel)lab(g,'gelé',X,y+s*.68,15,'#d6efff');else if(o.or&&p.lc)lab(g,'doré',X,y+s*.68,15,'#ffe08a')})}
  /* la feuille du joueur dont c'est le tour */
  function feuille(p,g,x,y,w,h){var j=p.J[p.tj],mt=p.J.length>1,n=p.cs.length,co=n>7?2:1,li=Math.ceil(n/co),he=mt?30:0,pied=p.fig?0:46,ep=6,cw=(w-24-(co-1)*ep)/co,ch=Math.min(n<4?86:62,(h-16-he-pied-(li-1)*ep)/li),l=libres(p,j),loc=local(p)&&p.ph==='jeu',hh=16+he+pied+li*(ch+ep)-ep;if(co===1)hh=Math.min(h,hh);B.pan(g,x,y,w,hh);
    if(mt){g.fillStyle=j.c||CO.R;g.fillRect(x+12,y+14,6,20);lab(g,j.n==='Toi'?'Ta feuille':Q.trad('Feuille de')+' '+Q.trad(j.n),x+26,y+25,16,'#d8d0c1','left',w-40)}
    p.cs.forEach(function(c,k){var a=k%li,b=Math.floor(k/li),X=x+12+b*(cw+ep),Y=y+8+he+a*(ch+ep),v=j.sc[c],ok=v==null&&l.indexOf(c)>=0,pv=ok&&p.lc&&p.an<=0&&!p.fm?note(p.v,c,p.jo):null,f=p.mq&&p.mq.i===c?1-cl(p.mq.t/.6):0,hv=p.vu==='c'+c&&ok&&loc||p.cur===c,ai=p.aide==='c'+c;
      if(v==null)p.bt.push(['c'+c,X,Y,cw,ch]);if(ai||hv)box(g,X-3,Y-3,cw+6,ch+6,11,ai?'#6fe0a4':'#fff');box(g,X,Y,cw,ch,9,v!=null?'#2b2622':ok?pv?'#fff3c9':CR(p):'#4a443c');if(f)box(g,X,Y,cw,ch,9,'rgba(255,211,60,'+f*.9+')');
      var fc=v!=null?'#bdb4a5':ok?B.K:'#8a8073',tx=X+12,z=ch>50&&co===1?20:Math.min(18,ch*.42);if(c<6){var s=Math.min(28,ch*.62);de(g,X+10+s/2,Y+ch/2,s,c+1,{plat:1});tx=X+18+s}
      var gd=ch>42;lab(g,NC[c],tx,Y+ch/2+1-(gd?ch*.15:0),z,fc,'left',cw-(tx-X)-46);if(gd)lab(g,SO[c],tx,Y+ch/2+ch*.22,Math.min(14,ch*.25),v!=null?'#8a8073':ok?'#7a7062':'#8a8073','left',cw-(tx-X)-46);
      if(p.fig&&v!=null)U.at(g,X+cw-24,Y+ch/2,1.1,function(){circ(g,0,0,13,CO.G);g.strokeStyle='#fff';g.lineWidth=4;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-6,0);g.lineTo(-1,5);g.lineTo(7,-5);g.stroke()});else if(v!=null||pv!=null)big(g,v!=null?v:pv,X+cw-10,Y+ch/2,Math.min(28,ch*.6),v!=null?'#fff':pv?'#b8690c':'#b5aa98',42,'right')});
    if(pied){var Y=y+hh-24;lab(g,'Total',x+16,Y,18,'#d8d0c1','left');big(g,total(p,j),x+(p.bh?90:w-16),Y-1,30,CO.Y,90,p.bh?'left':'right');if(p.bh){var u=haut(j.sc);lab(g,u>=63?'Bonus du haut : +35':'Haut : '+u+' / 63',x+w-14,Y,15,u>=63?'#6fe0a4':'#a39a8c','right',w-160)}}return hh}
  function CR(p){return p.lc&&p.an<=0?'#d8d0c1':'#b8afa0'}
  function gens(p,g,x,y,w){var l,n;if(p.salon&&!p.CH){n=Math.min(8,p.ids.length);var h=n>4?82:44;B.joueurs(p,g,x,y,w,h,function(e,id){return id===net.me.id?[total(p,p.J[0]),p.sf]:[e.s||0,e.f]});return h+10}
    n=p.J.length;if(n<2)return 0;var co=n>4?3:n,cw=(w-(co-1)*8)/co;p.J.forEach(function(j,i){var X=x+(i%co)*(cw+8),Y=y+Math.floor(i/co)*50,a=p.tj===i;g.globalAlpha=j.x?.4:1;if(a)box(g,X-3,Y-3,cw+6,48,11,'#fff');box(g,X,Y,cw,42,9,B.N);g.fillStyle=j.c;g.fillRect(X,Y+6,6,30);lab(g,j.n,X+15,Y+22,16,'#fff','left',cw-70);big(g,total(p,j),X+cw-10,Y+21,24,a?CO.Y:'#fff',50,'right');g.globalAlpha=1});return Math.ceil(n/co)*50+8}
  function peint(p){return function(g,W,H,nu){p.bt=[];p.nu=nu;var v=H>W,j=p.J[p.tj];B.fond(g,W,H,p.c,p.h,SI);if(nu){menu(p,g,W,H);return}
    var x=v?16:20,w=v?W-32:576,y=v?70:76,n=p.v.length,s=v?n>5?74:88:n>5?82:98,loc=local(p);y+=gens(p,g,x,y,w);if(p.r.sec&&p.ph==='jeu'&&!j.bot)B.barre(p,g,W,1-p.tt/p.r.sec);else if(p.r.tmax&&p.ph==='jeu')B.barre(p,g,W,1-p.t/p.r.tmax);
    var bas=v?0:H-24,li=v?y+34:y+Math.max(20,(bas-y-(s+190))*.46),yd=li+38+s*.65;p.yD=yd;p.xM=x+w/2;
    /* ce qu'on a en main */
    var fg=p.lc&&p.an<=0?figure(p):'',ms=p.ph!=='jeu'?'':!loc&&!p.fm?(j.n+' '+Q.trad('joue')):p.r.chasse?'':!p.lc?'Lance les dés':'';if(p.mq&&p.fm)fg=p.mq.i<0?'Passe':NC[p.mq.i]+' : '+p.mq.n;if(fg)big(g,fg,x+w/2,li,38,p.mq&&!p.mq.n?'#fff':CO.Y,w);else if(ms)big(g,ms,x+w/2,li,32,'#fff',w);else if(p.lc&&p.an<=0)lab(g,'Touche les dés à garder',x+w/2,li,19,'rgba(255,255,255,.85)');
    peintDes(p,g,x,yd,w,s);var by=yd+s*.68+(v?22:30),bh=v?64:70,li2=[],sel=p.lc&&p.g.every(Boolean)&&!p.r.chasse,fini=!p.ro&&!p.r.chasse,pa=p.fig&&p.lc,in_=p.L&&!p.J[1];p.yM=by+bh+48;
    var bw=Math.min(300,w*(pa&&in_?.42:pa||in_?.52:.6)),b2=v?118:130,tot=bw+(pa?b2+12:0)+(in_?b2+12:0),bx=x+(w-tot)/2;
    B.bouton(p,g,'r',bx,by,bw,bh,fini&&p.lc?p.fig?'Plus de lancers':'Choisis une case':p.r.chasse?LAN:LAN+' ('+p.ro+')',{c:fini?'#d8d0c1':CO.R,tc:fini?B.K:'#fff',gros:1,z:31,off:!loc||p.an>0||!!p.fm||p.ph!=='jeu',sel:p.aide==='r'});bx+=bw+12;
    if(in_){B.bouton(p,g,'ind',bx,by,b2,bh,'Indice',{c:CO.Y,z:19,off:!p.lc||p.an>0||!!p.fm});bx+=b2+12}if(pa)B.bouton(p,g,'x',bx,by,b2,bh,'Passer',{z:19,off:p.an>0||!!p.fm,sel:p.aide==='x'});
    if(p.r.chasse){big(g,B.pl(p.yc,'Yams','Yams'),v?W/2:780,v?by+bh+130:270,90,CO.Y,300)}else{var fy=v?by+bh+24:76;feuille(p,g,v?16:616,fy,v?W-32:328,v?H-fy-14:H-76-16)}
    var c=null,d=null,tn='Tour '+Math.min(p.gr,p.r.tours)+' / '+p.r.tours;if(p.r.tmax)c=[Q.duree(Math.ceil(Math.max(0,p.r.tmax-p.t)))];else if(p.L&&!p.J[1]&&!p.fig)c=[total(p,p.J[0])+' / '+p.L.o[0]];else c=[tn];
    if(p.L&&!p.J[1]){var tt=total(p,p.J[0]);d=p.fig?{e:Math.max(1,(p.gr<=p.L.o[2]?3:p.gr<=p.L.o[1]?2:1)-p.ind)}:{e:Math.max(tt>=p.L.o[0]?1:0,p.L.o.filter(function(z){return tt>=z}).length-p.ind),t:tn}}else if(p.r.chasse)d=B.pl(p.yc,'Yams','Yams');else if(p.r.sec)d=Q.duree(Math.ceil(Math.max(0,p.r.sec-p.tt)));
    T.haut(p,g,W,c,d);T.peintFx(p,g)}}
  /* la démonstration du menu et des miniatures : les dés en grand, la feuille en bas */
  function menu(p,g,W,H){var n=p.v.length,j=p.J[p.tj],f=p.lc&&p.an<=0&&(p.fm&&p.mq&&p.mq.i>=0?NC[p.mq.i]+' : '+p.mq.n:figure(p));p.xM=W/2;p.yD=190;if(f)big(g,f,W/2,64,58,CO.Y,600);peintDes(p,g,150,p.r.chasse?270:200,660,n>5?96:112);if(p.r.chasse)return;
    var l=p.cs,co=l.length>7?7:l.length,li=Math.ceil(l.length/co),cw=Math.min(180,(700-(co-1)*8)/co),ch=li>1?74:96;l.forEach(function(c,k){var nb=Math.min(co,l.length-Math.floor(k/co)*co),X=W/2-(nb*cw+(nb-1)*8)/2+(k%co)*(cw+8),Y=(li>1?322:350)+Math.floor(k/co)*(ch+10),v=j.sc[c],q=p.mq&&p.mq.i===c?1-cl(p.mq.t/.6):0;box(g,X,Y,cw,ch,10,v!=null?'#1b1815':'#f1ece2');if(q)box(g,X,Y,cw,ch,10,'rgba(255,211,60,'+q+')');lab(g,NC[c],X+cw/2,Y+20,14,v!=null?'#bdb4a5':'#4a443c','center',cw-10);if(v!=null)big(g,v,X+cw/2,Y+ch*.62,34,'#fff');else if(c<6)de(g,X+cw/2,Y+ch*.63,30,c+1,{plat:1});else lab(g,'–',X+cw/2,Y+ch*.63,24,'#b5aa98')})}

  /* ---------- parties ---------- */
  var RM={or:{or:1,tours:6},six:{nd:6,tours:6},eclair:{tours:8,sec:12},chasse:{chasse:1,tmax:60}},NMI={or:'Dé doré',six:'6 dés',eclair:'Éclair',chasse:'La chasse au Yams'};
  function robots(n,d){return Q.BOT.slice(0,4).map(function(x,i){return {n:x,c:B.DUO[[1,2,3,1][i]],bot:1,nb:NIV[d]}}).slice(n>1?0:d,n>1?n:d+1)}
  function fait(q,x,live){var d=D.A?D.A.diff():0,W=WO[Math.floor(Math.random()*WO.length)],o={c:W.c,live:live},p,moi={n:'Toi',c:B.DUO[0]};
    if(q==='niveau')p=partie(x.r,{live:live,J:x.boss?[moi,{n:x.rob,c:B.DUO[1],bot:1,nb:x.nb}]:[moi],regle:x.boss?'Le plus de points gagne':x.r.fig?(x.r.fig.length>1?'Fais toutes les figures de la feuille':'Fais la figure demandée'):phrase(x.r)});
    else if(q==='menu')p=partie([{tours:5},{tours:4,or:1},{tours:4,nd:6}][(fait.i=(fait.i||0)+1)%3],o);
    else if(q==='mini')p=partie(Object.assign({},RM[x],x==='chasse'?{}:{sec:RM[x].sec?RM[x].sec-d*2:RD[d].sec}),Object.assign(o,{titre:NMI[x]}));
    else if(x==='robot'||x==='robots')p=partie(Object.assign({},RD[d]),Object.assign(o,{J:[moi].concat(robots(x==='robot'?1:3,d)),titre:x==='robot'?Q.BOT[d]:'3 robots',regle:'13 tours, le plus de points gagne'}));
    else if(x==='duo'||x==='quatre')p=partie(Object.assign({},RD[d]),Object.assign(o,{J:['Rouge','Bleu','Vert','Jaune'].slice(0,x==='duo'?2:4).map(function(n,i){return {n:n,c:B.DUO[i]}}),titre:x==='duo'?'2 joueurs':'4 joueurs',regle:'Chacun son tour, 13 tours chacun'}));
    else p=partie(Object.assign({},RD[d]),Object.assign(o,{titre:'13 tours',regle:'13 tours, une case par tour'}));
    if(!live)p.auto=1;return p}
  function touche(p,c,on,C,e){if(!on||e&&e.repeat)return;var m=/^(?:Digit|Numpad)([1-6])$/.exec(c),l;if(c==='Space'||c==='KeyR'){B.appuie(p,'r');clic(p,'r')}else if(m&&m[1]<=p.v.length){clic(p,'d'+(m[1]-1))}else if((c==='ArrowDown'||c==='ArrowUp')&&libre(p)&&!p.r.chasse){l=libres(p,p.J[p.tj]);if(p.r.fig)l=l.filter(function(i){return note(p.v,i,p.jo)});if(l.length)p.cur=l[(l.indexOf(p.cur)+(c==='ArrowDown'?1:l.length-(l.indexOf(p.cur)<0?0:1)))%l.length]}else if(c==='Enter'&&p.cur!=null)clic(p,'c'+p.cur);else return;if(e&&e.preventDefault)e.preventDefault()}
  function nomC(k){return B.cle(k,D.A.dif())}
  function rec(C,k){var v=C.best(nomC(k));return v?'Record : '+(k==='chasse'?B.pl(v,'Yams','Yams'):v+' pts'):'Pas encore joué'}
  function graine(g){return function(a,b,c){return T.hasard((g+a*7919+b*104729+c*1299709)|0)()}}
  var REC=null;
  var D1='<g class="d" style="--i:0"><rect x="1" y="7" width="14" height="14" rx="3"/><circle class="n" cx="5" cy="11" r="1.600"/><circle class="n" cx="8" cy="14" r="1.600"/><circle class="n" cx="11" cy="17" r="1.600"/></g>',D2='<g class="d" style="--i:1"><rect x="17" y="7" width="14" height="14" rx="3"/><circle class="n" cx="21" cy="11" r="1.600"/><circle class="n" cx="27" cy="11" r="1.600"/><circle class="n" cx="21" cy="17" r="1.600"/><circle class="n" cx="27" cy="17" r="1.600"/></g>',
    SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={tour:['Chacun son tour','On se passe les dés, tout le monde regarde',SV+'<rect class="a" x="4" y="9" width="17" height="17" rx="4"/><rect class="c" x="24" y="9" width="17" height="17" rx="4"/><rect class="b e" x="44" y="9" width="17" height="17" rx="4"/></svg>'],ens:['Tous ensemble','Les mêmes dés pour tous, le meilleur choix gagne',SV+'<rect class="b" x="24" y="2" width="16" height="16" rx="4"/><path class="g" d="M14 20h4v6h28v-6h4v10H14z"/></svg>'],
      or:['Dé doré','Un dé vaut le chiffre que tu veux',SV+'<rect class="b e" x="22" y="7" width="20" height="20" rx="4"/></svg>'],express:['Express','12 secondes par tour, pas le temps de réfléchir',SV+'<path class="b e" d="M36 1L20 19h10l-4 14 18-20H33z"/></svg>']};
  var D={id:'mjyams',nom:'Yams',px:'yam',dif:DIF,pm:PM,mondes:WO,niveau:niveau,cols:5,couche:[960,540],debout:[540,960],avance:150,avanceN:90,fait:fait,
    cartes:[{k:'solo',n:'Seul',d:'13 tours, le plus de points',ico:'<svg class="ic-de" viewBox="0 0 32 28" aria-hidden="true"><g transform="translate(8 0)">'+D1+'</g></svg>'},{k:'robot',n:'Contre le robot',d:'13 tours chacun',ico:Q.ICO.bot},{k:'robots',n:'3 robots',d:'Toi contre une table de robots',ico:'<svg class="ic-de" viewBox="0 0 32 28" aria-hidden="true">'+D1+D2+'</svg>'},{k:'duo',n:'2 joueurs',d:'Même écran, chacun sa feuille',ico:Q.ICO.duo},{k:'quatre',n:'4 joueurs',d:'Même écran, on se passe les dés',ico:Q.ICO.duo}],
    recs:function(C){var v=C.best(nomC('solo')),d=D.A.diff();return {solo:v?'Record : '+v+' pts':'Pas encore joué',robot:T.vic(C,'robot',D.A.dif())||'Face à '+Q.BOT[d],robots:T.vic(C,'robots',D.A.dif())||'Finis premier'}},
    titre:'Mini-jeux',minis:[{k:'or',n:'Dé doré',d:'6 tours, un dé vaut ce que tu veux'},{k:'six',n:'6 dés',d:'6 tours avec un dé de plus'},{k:'eclair',n:'Éclair',d:'8 tours, quelques secondes chacun'},{k:'chasse',n:'La chasse au Yams',d:'Des Yams à la chaîne en 60 secondes'}],rec:rec,
    etoiles:function(p){if(p.J[1]){var e=total(p,p.J[0])-total(p,p.J[1]);return e>=35?3:e>=15?2:1}if(p.fig)return Math.max(1,(p.fait<=p.L.o[2]?3:p.fait<=p.L.o[1]?2:1)-p.ind);var t=total(p,p.J[0]);return Math.max(1,p.L.o.filter(function(z){return t>=z}).length-p.ind)},
    stats:function(p){return p.J[1]?[[total(p,p.J[0])+' – '+total(p,p.J[1]),'points']]:p.fig?[[p.fait||p.r.tours,'tours'],[p.L.o[2],'pour 3 étoiles']]:[[total(p,p.J[0]),'points'],[p.L.o[2],'pour 3 étoiles']]},
    rate:function(p){return p.fig?'Garde les dés qui servent à la figure et relance tous les autres':'Mets tes mauvais lancers dans les petites cases, comme les As'},
    bilan:function(C,p,q,k){var DF=D.A.dif(),i=D.A.diff(),s,t=total(p,p.J[0]);
      if(k==='duo'||k==='quatre')return {t:p.annonceFin()[0],h:'<span class="q4-sc">'+p.J.map(function(j,i){return '<span style="--c:'+['#ff8a70','#6fb0ff','#6fe0a4','#ffd166'][i]+'"><b>'+total(p,j)+'</b>'+j.n+'</span>'}).join('')+'</span>',ok:1};
      if(k==='robot'||k==='robots'){s=T.victoire(C,k,DF,i,p.ok,'Yams');var r=rang(p);return {t:p.ok?'Tu gagnes !':r[0].n+' gagne',h:Q.stats([[t,'points'],k==='robot'?[total(p,p.J[1]),'pour le robot']:[r.indexOf(p.J[0])+1+' / 4','place'],s]),ok:p.ok,v:p.ok}}
      var v=k==='chasse'?p.yc:t,nb=C.best(nomC(k),v),o=C.best(nomC(k))||0;if(nb&&v)Q.gagne(2+i*2,'record au Yams');return {t:k==='chasse'?B.pl(v,'Yams','Yams'):v+' points',h:(k==='solo'?Q.stats([[haut(p.J[0].sc),'en haut'],[p.J[0].sc[11]?1:0,'Yams']]):'')+Q.record(nb&&v,k==='chasse'?B.pl(o,'Yams','Yams'):o+' pts'),ok:v>0,v:k==='solo'?v>=200:v>0}},
    touches:function(){return 'Touche les dés à garder, relance, puis choisis une case · clavier : <kbd>Espace</kbd> lancer, <kbd>1</kbd> à <kbd>5</kbd> garder, <kbd>↑</kbd><kbd>↓</kbd> <kbd>Entrée</kbd> choisir'},
    pointe:B.pointe(clic),touche:touche,
    regle:'<p>À chaque tour, lance les 5 dés jusqu\'à 3 fois. Entre deux lancers, touche les dés que tu veux garder. Ensuite, choisis une case libre de ta feuille : elle te donne ses points, ou 0 si tu n\'as pas la figure.</p><p>Brelan, carré et chance rapportent le total des dés, le full 25, la petite suite 30, la grande suite 40 et le Yams 50. Si tes cases du haut font 63 points ou plus, tu gagnes 35 points de bonus.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Yams. On joue jusqu\'à 6, et le chef choisit la règle.</p>',
    salon:{titre:'Yams entre potes',modes:MOD,opts:[{k:'T',l:'Tours',v:[[5,'5'],[8,'8'],[13,'13']]},{k:'N',l:'Manches',v:[[1,'1'],[2,'2'],[3,'3']]}],reg:{m:'tour',T:8,N:1}},
    sm:{max:6,chef:1,fait:function(m,moi){var R=m.R,ch=R.m==='tour';D.sm.chef=ch?1:0;var r={tours:+R.T||8,sec:R.m==='express'?12:ch?40:35};if(R.m==='or')r.or=1;
        var p=partie(r,{J:ch?m.ids.map(function(i){return {n:m.noms[i],id:i,c:Q.couleur(i)}}):[{n:'Toi',c:Q.couleur(net.me.id)}],tir:ch?Math.random:graine(m.g),regle:{tour:'Chacun son tour, 40 secondes au plus',ens:'Les mêmes dés pour tous. À toi de faire les bons choix',or:'Le dé doré vaut le chiffre que tu veux',express:'12 secondes par tour'}[R.m]});p.CH=ch;p.noms=m.noms;p.cmd={k:0,a:'',g:0};if(moi<0&&!ch)p.stop=1;if(!ch&&moi<0)p.J[0].x=1;REC=p;D.A.vue().classList.add('sr-non');return p},
      propre:function(s){return {k:s.k|0,a:String(s.a||'').slice(0,3),g:s.g|0,s:s.s|0,f:s.f?1:0}},
      etat:function(p){return {s:total(p,p.J[0]),f:p.sf?1:0}},finie:function(R,ps){var p=REC;return !!p&&p.ph!=='carte'&&(Object.keys(ps).every(function(i){return ps[i].f||ps[i].x})||p.t>p.r.tours*(p.r.sec*2+4))},
      ordre:function(R,ps,ids){return ids.filter(function(i){return ps[i].s}).sort(function(a,b){return ps[b].s-ps[a].s})},
      photo:function(p){return {k:p.k,tj:p.tj,v:p.v,g:masque(p),ro:p.ro,l:p.lc,J:p.J.map(function(j){return j.sc}),x:p.J.map(function(j){return j.x?1:0}),tt:+p.tt.toFixed(1),gr:p.gr,m:p.mq&&p.fm?p.mq.i:-1}},
      lit:function(p,s){if(!s.J||!s.v)return;var nt=s.tj!==p.tj||s.gr!==p.gr;if(nt||s.k!==p.k){if(!nt&&s.l>p.lc||nt&&s.l){p.ga=nt?null:p.v.map(function(_,i){return p.lc&&s.g>>i&1});p.an=.6;roule(p)}if(nt)p.mq=null;p.fm=0;if(s.m>=0&&!p.mq){p.mq={i:s.m,n:s.J[s.tj][s.m]||0,t:0};p.fm=1;if(s.m===11&&p.mq.n){B.dit(p,'Yams !',CO.Y);PP.sfx.play('win')}else PP.sfx.play('pickup')}p.cmd={k:0,a:'',g:0};p.k=s.k;p.g=p.v.map(function(_,i){return s.g>>i&1})}else if(s.tj!==p.moi)p.g=p.v.map(function(_,i){return s.g>>i&1});
        p.tj=s.tj;p.gr=s.gr;p.v=s.v;p.ro=s.ro;p.lc=s.l;p.tt=s.tt;p.J.forEach(function(j,i){if(s.J[i])j.sc=s.J[i];j.x=s.x&&s.x[i]})},
      lisse:function(p,dt){if(p.an>0)p.an-=dt;if(p.mq)p.mq.t+=dt;p.tt+=dt;if(p.tj===p.moi)B.tic(p,p.r.sec-p.tt)},
      part:function(p,k){if(p.J[k])p.J[k].x=1},
      classe:function(p){var l=rang(p),q=T.points(l.map(function(j){return j.id}));l.forEach(function(j,i){if(i&&total(p,j)===total(p,l[i-1])&&!j.x)q[i].pt=q[i-1].pt;if(j.x)q[i].pt=0});return q}},
    entree:function(C,p){if(!p.CH||p.salon&&net.isHost)return [null];return [{k:p.cmd.k===p.k?p.k:p.tj===p.moi&&p.an<=0?p.k:0,a:p.cmd.k===p.k?p.cmd.a:'',g:masque(p)}]}};
  T.jeu(D);Object.assign(PP.mjyams,{clic:clic,note:note,total:total,garde:garde,quoi:quoi,partie:partie,regleN:regleN});
})();

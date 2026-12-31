/* Pixel Pause — Poker (Texas Hold'em, refait le 31/12/2026) : 120 niveaux, table libre, tournoi, mini-jeux, salon jusqu'à 6. Table, cartes et boutons : tables.js.
   T : j = places {st, c: cartes, fold, allin, bet (ce tour), tot (cette main), acted, out, last, show}, b = cartes du milieu, max, minR, cur, d = donneur
   R (règles) : nc cartes en main (2 ou 3), vu (une carte des autres visible), tapis (tout ou rien), haut (paquet à partir du 6), sec, bb, up (les blindes montent toutes les « up » mains), but, N, elim, quiz */
(function(){
  'use strict';
  var K=PP_TABLES,Q=PP_GRILLES,X=PP_TERRAIN,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,cl=U.cl,ev=K.ev,PM=12,A;
  var DIF=X.dif([{t:'Les robots suivent presque tout',f:.1},{t:'Les robots jouent correctement',f:.45},{t:'Les robots savent se coucher et bluffer',f:.75},{t:'Les robots calculent leurs chances à chaque coup',f:1}]);
  var WO=[{n:'La cuisine',c:'#1f6b47',s:'foret',t:'Fais la meilleure main de 5 cartes',r:{adv:1}},
    {n:'Le bar',c:'#8f5310',s:'ville',t:'Nouveau : deux robots à la table',r:{adv:2}},
    {n:'Le paquebot',c:'#1a6880',s:'mer',t:'Nouveau : 3 cartes en main au lieu de 2',r:{adv:2,nc:3}},
    {n:'Le saloon',c:'#964825',s:'desert',t:'Nouveau : tu vois une carte de chaque robot',r:{adv:2,vu:1}},
    {n:'Le chalet',c:'#2f658f',s:'neige',t:'Nouveau : les blindes montent toutes les 3 mains',r:{adv:2,up:3}},
    {n:'La nuit',c:'#332d66',s:'nuit',t:'Nouveau : 8 secondes pour décider',r:{adv:2,sec:8}},
    {n:'La fabrique',c:'#a63a6b',s:'bonbon',t:'Nouveau : un paquet qui commence au 6, avec de grosses mains',r:{adv:3,haut:1}},
    {n:'Le volcan',c:'#8c2817',s:'volcan',t:'Nouveau : tapis ou rien',r:{adv:2,tapis:1}},
    {n:'La fête',c:'#6a3699',s:'fete',t:'Nouveau : quatre robots à la table',r:{adv:4}},
    {n:'Le château',c:'#5b4930',s:'chateau',t:'Toutes les règles mélangées',r:null}],NB=WO.length*PM;
  var FIN=[{adv:3,nc:3,sec:9},{adv:3,vu:1,up:3},{adv:4,haut:1},{adv:2,tapis:1,nc:3},{adv:4,sec:7},{adv:3,nc:3,haut:1}],SUITE=['b0','q0','b1','e0','b2','d0','b3','q1','b4','e1','b5','d1'];
  function regle(r){return r.tapis?'À chaque main : tapis, ou tu te couches':r.nc===3?'3 cartes en main au lieu de 2':r.vu?'Tu vois une carte de chaque robot':r.haut?'Le paquet commence au 6':r.sec?r.sec+' secondes pour décider':r.up?'Les blindes montent toutes les '+r.up+' mains':'Fais la meilleure main de 5 cartes'}
  function niveau(n){var w=Math.floor(n/PM),x=SUITE[n%PM],z=+x[1],M=WO[w],t=n/(NB-1),r=Object.assign({},M.r||FIN[z%6]),L={w:w,c:M.c,r:r,f:Math.min(1,.05+t*.75),nr:r.adv};
    if(x[0]==='q'){r.quiz=4+Math.floor(t*4);r.nq=w<2?2:w<6?3:4;L.n='Qui gagne ?';L.but='Trouve la meilleure main, '+r.quiz+' fois';L.nr=0;L.e=['Finis avec une vie','Une erreur au plus','Aucune erreur'];return L}
    if(x[0]==='b'){var vb=Math.round((1200+t*350+z*20)/50)*50;r.but=vb;r.N=r.tapis?12:14;L.st=1000;L.n=r.adv>1?'La table':'Le tête-à-tête';L.but='Passe de 1000 à '+vb+' jetons en '+r.N+' mains';L.e=['Atteins '+vb+' jetons','Réussis en 8 mains','Réussis en 5 mains'];L.p=[5,8]}
    else{r.elim=1;L.st=x[0]==='d'?800:600;if(!r.up)r.up=4;if(x[0]==='d'){L.boss=1;L.rob=Q.ROB[w];L.nr=z?Math.min(2,r.adv):1;L.f=Math.min(1,L.f+.12);L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob}else{L.n='Le dernier assis';L.nr=Math.min(3,r.adv)}L.but=L.nr>1?'Prends tous les jetons des robots':'Prends tous les jetons du robot';L.p=[6,10];L.e=['Gagne la table','Gagne en 10 mains','Gagne en 6 mains']}
    return L}

  /* ---------- la valeur d'une main de 5 à 8 cartes : plus le nombre est grand, meilleure elle est ---------- */
  var HN=['Hauteur','Paire','Deux paires','Brelan','Suite',K.L2('Couleur','Flush'),'Full','Carré','Quinte flush'];
  function suite(m){if((m&0x403C)===0x403C)var bas=5;for(var h=14;h>=6;h--){for(var k=0;k<5&&m&(1<<(h-k));k++);if(k===5)return h}return bas||0}
  function valeur(cs){var n=[],sm=[0,0,0,0],sn=[0,0,0,0],m=0,i,r,l=cs.length;for(i=0;i<15;i++)n[i]=0;for(i=0;i<l;i++){var c=cs[i];n[c.r]++;sm[c.s]|=1<<c.r;sn[c.s]++;m|=1<<c.r}
    function sc(t,a,b,c,d,e){return ((((t*15+(a||0))*15+(b||0))*15+(c||0))*15+(d||0))*15+(e||0)}
    var fl=-1;for(i=0;i<4;i++)if(sn[i]>=5){fl=i;var q=suite(sm[i]);if(q)return sc(8,q)}
    var c4=0,c3=[],c2=[];for(r=14;r>=2;r--){if(n[r]===4&&!c4)c4=r;else if(n[r]===3)c3.push(r);else if(n[r]===2)c2.push(r)}
    function reste(a,b,k){var o=[];for(var r=14;r>=2&&o.length<k;r--)if(n[r]&&r!==a&&r!==b)o.push(r);return o}
    var o;if(c4)return sc(7,c4,reste(c4,0,1)[0]);if(c3.length&&(c3.length>1||c2.length))return sc(6,c3[0],Math.max(c3[1]||0,c2[0]||0));
    if(fl>=0){o=[];for(r=14;r>=2&&o.length<5;r--)if(sm[fl]&(1<<r))o.push(r);return sc(5,o[0],o[1],o[2],o[3],o[4])}
    var s=suite(m);if(s)return sc(4,s);if(c3.length){o=reste(c3[0],0,2);return sc(3,c3[0],o[0],o[1])}if(c2.length>1){o=reste(c2[0],c2[1],1);return sc(2,c2[0],c2[1],o[0])}if(c2.length){o=reste(c2[0],0,3);return sc(1,c2[0],o[0],o[1],o[2])}o=reste(0,0,5);return sc(0,o[0],o[1],o[2],o[3],o[4])}
  function cat(v){return Math.floor(v/759375)}
  function nomMain(cs){var v=valeur(cs),t=cat(v),a=Math.floor(v/50625)%15;return t===1?'Paire de '+K.rang(a):t===3?'Brelan de '+K.rang(a):t===7?'Carré de '+K.rang(a):t===0?'Hauteur '+K.rang(a):HN[t]}
  PP._evalH=valeur;

  /* ---------- la partie ---------- */
  var BL=[20,30,40,60,100,150,200,300,500,800,1200,2000,4000];
  function neuf(R,j){R=Object.assign({nc:2,bb:20},R);var T=K.table({R:R,j:j.map(function(x){return Object.assign({c:[],bet:0,tot:0},x)}),b:[],ph:'attente',t:.4,main:0,d:Math.floor(Math.random()*j.length),max:0,minR:20,cur:-1,g:null});if(R.quiz||R.sansFin){T.vies=3;T.score=0;T.ph='quiz';question(T)}return T}
  function blinde(T){var i=BL.indexOf(T.R.bb);return T.R.up?BL[Math.min(BL.length-1,i+Math.floor((T.main-1)/T.R.up))]:T.R.bb}
  function dedans(T){return T.j.filter(function(p){return !p.out&&!p.fold})}
  function pot(T){return T.j.reduce(function(a,p){return a+p.tot},0)}
  function apres(T,i,f){for(var k=1;k<=T.j.length;k++){var q=(i+k)%T.j.length;if(f(T.j[q]))return q}return -1}
  function agit(p){return !p.out&&!p.fold&&!p.allin}
  function met(p,a){a=Math.min(a,p.st);p.st-=a;p.bet+=a;p.tot+=a;if(!p.st)p.allin=1;return a}
  function nouvelle(T){var R=T.R,vis;T.j.forEach(function(p){if(p.st<1||p.parti)p.out=1});if(R.libre)T.j.forEach(function(p){if(p.bot!=null&&p.out){p.st=1000;p.out=0}});
    vis=T.j.filter(function(p){return !p.out});if(vis.length<2){T.ph='attente';T.t=1;return}
    T.main++;T.b=[];T.g=null;var bb=blinde(T);T.bb=bb;T.pq=K.paquet(1,{min:R.haut?6:2});T.minR=bb;T.j.forEach(function(p){p.c=[];p.fold=p.out?1:0;p.allin=0;p.bet=p.tot=0;p.acted=0;p.last='';p.show=0;p.gain=0});
    function la(p){return !p.out}T.d=apres(T,T.d,la);var pb=vis.length===2?T.d:apres(T,T.d,la),gb=apres(T,pb,la);met(T.j[pb],bb/2);T.j[pb].last='Petite blinde';met(T.j[gb],bb);T.j[gb].last='Grosse blinde';T.max=bb;
    for(var k=0;k<R.nc;k++)T.j.forEach(function(p){if(!p.out)p.c.push(T.pq.pop())});T.ph='pre';T.cur=apres(T,gb,agit);T.auto=0;temps(T,1);ev(T,'main');if(T.cur<0||T.j.filter(agit).length<2&&T.j[T.cur].bet>=T.max)file(T)}
  function temps(T,s){var p=T.j[T.cur];T.t=p&&p.bot==null?(p.parti?.2:T.R.sec||(T.salon?35:1e9)):(s||0)+.55+Math.random()*.55}
  function fini(T){return T.j.filter(agit).every(function(p){return p.acted&&p.bet===T.max})}
  function file(T){T.auto=1;T.cur=-1;T.t=1;T.v++}
  function permis(T,i,a){var p=T.j[i];if(T.cur!==i||T.ph==='bilan'||T.ph==='quiz')return false;var call=T.max-p.bet;if(a==='f')return true;if(a==='r')return p.st>call;return !(T.R.tapis&&call>0&&p.st>call&&!T.j.some(function(q){return q!==p&&q.allin&&!q.fold}))}
  function agir(T,i,a,x){var p=T.j[i];if(!p)return;
    if(a==='q'){if(T.ph==='quiz')repond(T,x|0);return}if(a==='suite'){if(T.ph==='bilan'&&!T.salon)T.t=0;return}if(a==='ref'){if(p.st<20&&!T.salon&&(T.ph==='bilan'||T.ph==='attente')){p.st=1000;p.out=0;T.t=.2;T.v++}return}
    if(!permis(T,i,a))return;var call=T.max-p.bet;
    if(a==='f'){p.fold=1;p.last='Se couche';ev(T,'f',i)}else if(a==='c'){if(call>0){met(p,call);p.last=p.allin?'Tapis !':'Suit';ev(T,p.allin?'tapis':'c',i)}else{p.last='Parole';ev(T,'parole',i)}}
    else if(a==='r'){var to=Math.round(+x)||0;if(T.R.tapis)to=1e9;to=Math.min(p.bet+p.st,Math.max(to,T.max+T.minR));var inc=to-T.max;met(p,to-p.bet);if(inc>0){if(inc>=T.minR)T.minR=inc;T.max=p.bet;T.j.forEach(function(q){if(q!==p)q.acted=0})}p.last=p.allin?'Tapis !':'Relance';ev(T,p.allin?'tapis':'r',i)}else return;
    p.acted=1;if(dedans(T).length===1){seul(T);return}if(fini(T)){rue(T);return}T.cur=apres(T,i,agit);if(T.cur<0)rue(T);else temps(T)}
  function rue(T){T.j.forEach(function(p){p.bet=0;p.acted=0;if(p.last!=='Tapis !'&&!p.fold)p.last=''});T.max=0;T.minR=T.bb;if(T.b.length>=5){abat(T);return}
    for(var k=T.b.length?1:3;k>0;k--)T.b.push(T.pq.pop());ev(T,'rue');T.ph='rue';if(T.j.filter(agit).length<2){file(T);return}T.auto=0;T.cur=apres(T,T.d,agit);temps(T,.5)}
  function bilan(T,l){T.ph='bilan';T.cur=-1;T.auto=0;T.g=l;l.forEach(function(x){T.j[x.i].gain=x.a});T.t=T.salon?4.4:4.6;ev(T,'gagne',-1)}
  function seul(T){var w=dedans(T)[0],a=pot(T);w.st+=a;bilan(T,[{i:T.j.indexOf(w),a:a}])}
  function abat(T){var l=dedans(T),nv=[],gn={},av=0;l.forEach(function(p){p.show=1;p.val=valeur(p.c.concat(T.b));p.nom=nomMain(p.c.concat(T.b))});T.j.forEach(function(p){if(p.tot&&nv.indexOf(p.tot)<0)nv.push(p.tot)});nv.sort(function(a,b){return a-b});
    nv.forEach(function(L){var s=0;T.j.forEach(function(p){s+=Math.max(0,Math.min(p.tot,L)-av)});var e=l.filter(function(p){return p.tot>=L});if(!e.length)e=l;var m=Math.max.apply(null,e.map(function(p){return p.val})),w=e.filter(function(p){return p.val===m}),q=Math.floor(s/w.length);w.forEach(function(p,k){var i=T.j.indexOf(p),a=q+(k?0:s-q*w.length);p.st+=a;gn[i]=(gn[i]||0)+a});av=L});
    bilan(T,Object.keys(gn).map(function(i){return {i:+i,a:gn[i]}}).sort(function(a,b){return b.a-a.a}))}
  /* les chances de gagner d'une main, en tirant le reste au hasard */
  function chances(T,p,n){var o=dedans(T).length-1,co=p.c.concat(T.b),ids={},g=0;co.forEach(function(c){ids[c.r*4+c.s]=1});var l=[];for(var s=0;s<4;s++)for(var r=T.R.haut?6:2;r<15;r++)if(!ids[r*4+s])l.push({r:r,s:s});
    var be=5-T.b.length+o*T.R.nc;for(var t=0;t<n;t++){for(var i=0;i<be;i++){var q=i+Math.floor(Math.random()*(l.length-i)),z=l[i];l[i]=l[q];l[q]=z}var b=T.b.concat(l.slice(0,5-T.b.length)),k=5-T.b.length,m=valeur(p.c.concat(b)),ok=1;for(var a=0;a<o&&ok;a++){var v=valeur(l.slice(k,k+T.R.nc).concat(b));k+=T.R.nc;if(v>m)ok=0;else if(v===m)ok=Math.min(ok,.5)}g+=ok}return g/n}
  function robot(T,i){var p=T.j[i],f=p.bot,call=T.max-p.bet,e=chances(T,p,T.film?50:140),pt=pot(T),od=call/(pt+call||1),r=Math.random(),no=dedans(T).length;e+=(Math.random()-.5)*(1-f)*.45;var moy=1/no;
    if(T.R.tapis){if(e>moy+.1+.08*f||e>od+.05&&call>0&&p.st<=call)return ['r',1e9];return call?['f']:['c']}
    if((e>moy+.24&&r<.35+f*.45||r<.04+f*.06&&call<p.st*.2)&&p.st>call){var to=T.max+Math.max(T.minR,Math.round(pt*(e>.8?.9:.55)/10)*10);if(e>.88&&r<.25+f*.2)to=1e9;return ['r',to]}
    if(!call)return ['c'];if(e>od+.03+f*.03||call<=T.bb&&e>moy*.62||f<.3&&r<.45&&call<p.st*.35)return ['c'];return ['f']}
  function verdict(T){var R=T.R,a=T.j[0],au=T.j.slice(1).filter(function(p){return p.st>0&&!p.parti}),f=null;if(R.libre)return;
    if(T.salon){if(R.N&&T.main>=R.N||T.j.filter(function(p){return p.st>0&&!p.parti}).length<2)f={ok:1}}else if(!a.st)f={why:'sec'};else if(R.but&&a.st>=R.but)f={ok:1};else if(!au.length)f={ok:1};else if(R.N&&T.main>=R.N)f={why:'N'};
    if(f){f.main=T.main;T.fin=f;T.v++}}
  function avance(T,dt){if(T.fin)return;T.t-=dt;if(T.t>0)return;
    if(T.ph==='quiz')return;if(T.ph==='rep'){if(T.vies<1||T.R.quiz&&T.score>=T.R.quiz){T.fin={ok:T.vies>0?1:0};T.v++}else question(T);return}
    if(T.ph==='bilan'){if(T.j.some(function(p){return p.bot==null&&p.st<1})&&T.R.libre){T.t=.5;return}verdict(T);if(!T.fin)nouvelle(T);return}
    if(T.ph==='attente'){if(!T.R.libre||T.j[0].st>=1)nouvelle(T);return}
    if(T.auto){T.j.forEach(function(p){if(!p.fold&&!p.out)p.show=1});rue(T);if(T.auto)T.t=1.1;return}
    var p=T.j[T.cur];if(!p)return;if(p.bot!=null){var c=robot(T,T.cur),i=T.cur;if(!permis(T,i,c[0]))c=[permis(T,i,'c')?'c':'f'];agir(T,i,c[0],c[1])}else{ev(T,'tard',T.cur);agir(T,T.cur,T.max>p.bet?'f':'c')}}
  /* « Qui gagne ? » : le milieu est posé, il faut trouver la meilleure main */
  function question(T){var n=T.R.nq||2,pq,m,v,s,t=0;do{pq=K.paquet(1);T.b=pq.splice(0,5);m=[];for(var i=0;i<n;i++)m.push(pq.splice(0,2));v=m.map(function(x){return valeur(x.concat(T.b))});s=v.slice().sort(function(a,b){return b-a})}while(++t<60&&(s[0]===s[1]||cat(s[0])<1||cat(s[1])<(T.score>3?1:0)&&t<40));T.qm=m;T.ok=v.indexOf(s[0]);T.rep=-1;T.ph='quiz';T.qn=(T.qn||0)+1;T.t=0;ev(T,'main')}
  function repond(T,k){if(k<0||k>=T.qm.length)return;T.rep=k;T.ph='rep';T.t=k===T.ok?1.5:2.8;if(k===T.ok)T.score++;else T.vies--;ev(T,k===T.ok?'bon':'faux',0)}
  function vue(T,id){var o=K.copie(T);delete o.pq;o.j.forEach(function(p){if(p.id!==id&&!p.show)p.c=p.c.map(function(c,k){return T.R.vu&&k===0?c:{x:1,id:c.id}})});return o}

  /* ---------- dessin ---------- */
  function lecture(T,mo){return function(p,i,c,k){return i===mo||p.show||T.R.vu&&k===0?c:c.x?c:{x:1,id:c.id}}}
  function peintQuiz(p,g,W,H,nu){var T=p.T,v=H>W,bw=v?88:92,i,n=T.qm.length,by=v?118:nu?46:84,st=bw+10,x0=W/2-(5*st-10)/2;T.b.forEach(function(c,k){K.pose(p,g,c,x0+k*st,by,bw)});if(!nu)lab(g,'Quelle main gagne ?',W/2,by+bw*1.4+(v?44:30),24,'#fff');
    var co=v&&n>2?2:n,hw=v?92:86,e=(v?W-20:Math.min(W-60,n*250))/co,y0=v?390:nu?250:292;for(i=0;i<n;i++){var cx=W/2-e*co/2+e*(i%co+.5),y=y0+Math.floor(i/co)*220,re=T.ph==='rep',bo=re&&i===T.ok,ma=re&&i===T.rep&&!bo,hov=!re&&!nu&&Math.abs(p.mx-cx)<e/2-8&&p.my>y-14&&p.my<y+150;box(g,cx-e/2+8,y-14,e-16,184,14,bo?'#1f9d5a':ma?CO.R:hov?'rgba(255,255,255,.22)':'rgba(20,18,16,.34)');T.qm[i].forEach(function(c,k){K.pose(p,g,c,cx-hw-4+k*(hw+8),y,hw)});
      lab(g,re?nomMain(T.qm[i].concat(T.b)):nu?'':'Main '+(i+1),cx,y+148,19,'#fff','center',e-26);if(!re&&p.loc.length)(function(i){K.zone(p,cx-e/2+8,y-14,e-16,184,function(){PP.poker.joue(p,0,'q',i)},['Digit'+(i+1)])})(i)}
    if(!nu)K.haut(p,g,W,[T.R.quiz?T.score+' / '+T.R.quiz:String(T.score)],{v:T.vies,sur:3})}
  function peint(p,g,W,H,nu){var T=p.T,R=T.R,v=H>W,n=T.j.length,mo=p.loc.length?p.loc[0]:nu?0:-1,lit=lecture(T,mo),i;K.tapis(g,W,H,p.c,p.h);if(T.qm){peintQuiz(p,g,W,H,nu);return}
    var cx=W/2,cy=v?330:nu?212:214,rx=v?196:nu?236:300,ry=v?172:nu?112:104;K.ovale(g,cx,cy,rx,ry,Q.nuance(p.c,.1));
    /* le milieu */
    var bw=v?60:nu?60:62,st=bw+7,x0=cx-(5*st-7)/2,by=cy-bw*.78;for(i=0;i<5;i++){if(T.b[i])K.pose(p,g,T.b[i],x0+i*st,by,bw);else{U.rr(g,x0+i*st,by,bw,bw*1.4,6);g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=2;g.stroke()}}
    var pt=pot(T);if(pt&&T.ph!=='bilan'){K.pile(g,cx-34,by+bw*1.4+20,pt,13)}
    /* les places */
    var P=K.autour(n,mo<0?0:mo,cx,cy,v?206:rx+52,v?206:ry+24);T.j.forEach(function(a,i){if(i===mo)return;var x=Math.max(v?66:80,Math.min(W-(v?66:80),P[i][0])),y=P[i][1],on=T.cur===i&&T.ph!=='bilan',ga=a.gain>0&&T.ph==='bilan',w=v?122:142,cw=a.show?46:36,h=44;y=Math.max(nu?64:v?150:124,y);g.globalAlpha=a.out?.4:1;
      var nc=a.c.length;a.c.forEach(function(c,k){K.pose(p,g,lit(a,i,c,k),x-(nc*(cw+3))/2+k*(cw+3),y-cw*1.4+(a.show?6:12),cw,{gris:a.fold||a.show&&T.ph==='bilan'&&!ga,dx:cx,dy:cy-40})});
      box(g,x-w/2,y,w,h,10,on?CO.Y:ga?'#1f9d5a':'#141210');lab(g,a.n,x-w/2+9,y+h/2+1,16,on?CO.K:'#fff','left',w*.52);big(g,a.out?'—':K.court(a.st),x+w/2-9,y+h/2,20,on?CO.K:CO.Y,w*.4,'right');
      if(i===T.d&&!a.out){U.circ(g,x-w/2,y,11,'#fff');big(g,'D',x-w/2,y,13,CO.K)}
      var s=ga?'+'+a.gain:a.show&&T.ph==='bilan'?a.nom:a.parti?'Parti':a.last;if(s&&!a.out){var hs=!v&&!nu&&y<cy-60&&Math.abs(x-cx)<120,cs=ga?CO.Y:a.fold?'rgba(255,255,255,.6)':'#fff';if(hs)lab(g,s,x+w/2+9,y+h/2+1,16,cs,'left',110);else lab(g,s,x,y+h+13,16,cs,'center',w+20)}g.globalAlpha=1;
      if(a.bet>0)K.pile(g,x+(cx-x)*.36-14,y+22+(cy-y)*.3+(y>cy?-34:26),a.bet,11)});
    /* moi */
    var m=T.j[mo],mw=v?98:nu?96:78,my=v?556:nu?372:346,nc,j;if(m){nc=m.c.length||2;j=nc>2&&!v?mw*.9:mw+6;m.c.forEach(function(c,k){K.pose(p,g,c,cx-((nc-1)*j+mw)/2+k*j,my,mw,{gris:m.fold,or:T.ph==='bilan'&&m.gain>0,dx:cx,dy:cy-40})});if(m.bet>0)K.pile(g,cx-14,v?my-26:my-20,m.bet,12);
      if(!nu){var on=T.cur===mo&&T.ph!=='bilan',nw=v?150:176,nx=v?16:cx-(nc>2?300:276),ny=v?my+24:my+24;box(g,nx,ny,nw,48,11,on?CO.Y:m.gain>0&&T.ph==='bilan'?'#1f9d5a':'#141210');lab(g,m.n,nx+12,ny+25,18,on?CO.K:'#fff','left',nw*.45);big(g,m.st,nx+nw-11,ny+24,23,on?CO.K:CO.Y,nw*.48,'right');if(mo===T.d){U.circ(g,nx,ny,12,'#fff');big(g,'D',nx,ny,14,CO.K)}
        if(m.c.length&&!m.fold){var hx=v?W-91:cx+(nc>2?212:188);box(g,hx-75,ny,150,48,11,'rgba(20,18,16,.55)');lab(g,T.b.length?nomMain(m.c.concat(T.b)):valeur(m.c)>=759375?nomMain(m.c):'Tes cartes',hx,ny+25,18,'#fff','center',138)}else if(m.fold&&!m.out)lab(g,'Tu es couché',v?W-91:cx+188,ny+25,18,'rgba(255,255,255,.8)')}}
    if(nu){if(T.ph==='bilan')titreFin(p,g,W,cx,cy);return}
    var a0=T.j[0],cen,dr;if(R.but){cen=['Main '+Math.max(1,Math.min(T.main,R.N))+' / '+R.N];dr=v?K.court(m.st)+' / '+K.court(R.but):{e:T.main<=p.L.p[0]?3:T.main<=p.L.p[1]?2:1,t:Q.fr(m.st)+' / '+Q.fr(R.but)+' jetons'}}
    else if(R.elim&&p.L){cen=['Main '+Math.max(1,T.main)];dr=v?'Blinde '+T.bb:{e:T.main<=p.L.p[0]?3:T.main<=p.L.p[1]?2:1,t:'Blinde '+(T.bb||20)}}else{cen=['Main '+Math.max(1,T.main)+(R.N?' / '+R.N:'')];dr='Blinde '+(T.bb||20)}K.haut(p,g,W,cen,dr);
    if(T.ph==='bilan')titreFin(p,g,W,cx,cy);K.mots(p,g,W,H,cx,v?500:300);
    if(p.ph!=='jeu'||T.fin||!m)return;function go(a,x){return function(){p.rel=0;PP.poker.joue(p,mo,a,x)}}
    var yb=v?H-68:470,h=v?58:56;
    if((T.ph==='bilan'||T.ph==='attente')&&!T.salon){if(R.libre&&m.st<20){K.bouton(p,g,cx-160,yb,320,h,'1000 jetons gratuits',function(){PP.text('cs-cur','');PP.poker.joue(p,mo,'ref')},{k:['Space'],c:'#7a3fb0'});return}if(T.ph==='bilan'){K.bouton(p,g,v?cx-130:W-264,yb,v?260:240,h,'Main suivante',go('suite'),{k:['Space'],c:'#c42a12'});K.monnaie(p,g,24,v?yb-60:yb+8,190,40)}return}
    if(T.cur===mo){var call=Math.min(m.st,T.max-m.bet),mn=Math.min(m.bet+m.st,T.max+T.minR),mx=m.bet+m.st,to=Math.max(mn,Math.min(mx,p.rel||mn)),peutR=permis(T,mo,'r'),pas=T.bb||20;
      if(R.sec||T.salon){var tk=cl(T.t/(R.sec||35));g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,56,W,8);g.fillStyle=tk<.35?CO.R:CO.Y;g.fillRect(0,56,W*tk,8)}
      function rel(x){return function(){p.rel=Math.max(mn,Math.min(mx,Math.round(x/10)*10||mn));if(x>=mx)p.rel=mx;PP.sfx.play('tick')}}
      var suivre=call>0?(call>=m.st?'Tapis pour suivre':'Suivre '+call):'Parole',okc=permis(T,mo,'c');
      if(R.tapis){var w2=v?250:240;K.bouton(p,g,v?14:cx-w2-8,yb,w2,h,call?'Se coucher':'Parole',go(call?'f':'c'),{k:['KeyF','KeyC'],c:'#3a342c'});K.bouton(p,g,v?W-14-w2:cx+8,yb,w2,h,'Tapis',go(peutR?'r':'c',1e9),{k:['KeyT','Space'],c:'#c42a12'});return}
      var bf=[v?14:20,yb,v?250:170],bc=[v?276:202,yb,v?250:200],br=v?[84,yb-66,372]:[474,yb,216],bm=v?[14,yb-66,60]:[420,yb,46],bp=v?[466,yb-66,60]:[698,yb,46],pr=v?[[14,yb-122,164],[188,yb-122,164],[362,yb-122,164]]:[[752,yb,62],[820,yb,52],[878,yb,66]],hp=v?46:h;
      K.bouton(p,g,bf[0],bf[1],bf[2],h,'Se coucher',go('f'),{k:['KeyF'],c:'#3a342c',off:!call});K.bouton(p,g,bc[0],bc[1],bc[2],h,suivre,go('c'),{k:['KeyC','Space'],c:'#f1ece2',tc:CO.K,off:!okc});
      K.bouton(p,g,bm[0],bm[1],bm[2],h,'−',rel(to-pas),{c:'#3a342c',off:!peutR||to<=mn,z:30,k:['ArrowLeft','ArrowDown']});K.bouton(p,g,br[0],br[1],br[2],h,to>=mx?'Tapis '+mx:(T.max?'Relancer à ':'Miser ')+to,go('r',to),{k:['KeyR'],c:'#c42a12',off:!peutR});K.bouton(p,g,bp[0],bp[1],bp[2],h,'+',rel(to+pas),{c:'#3a342c',off:!peutR||to>=mx,z:30,k:['ArrowRight','ArrowUp']});
      [['½ pot',T.max+(pt+call)/2],['Pot',T.max+pt+call],['Tapis',mx]].forEach(function(q,k){K.bouton(p,g,pr[k][0],pr[k][1],pr[k][2],hp,q[0],rel(q[1]),{c:'#3a342c',off:!peutR,z:v?19:17,k:k===2?['KeyT']:null})});return}
    var c=T.j[T.cur];if(c)lab(g,c.n+(c.bot!=null?' réfléchit':' joue'),cx,yb+h/2,20,'rgba(255,255,255,.9)')}
  function titreFin(p,g,W,cx,cy){var T=p.T,l=T.g;if(!l||!l.length)return;var w=T.j[l[0].i],moi=p.loc.indexOf(l[0].i)>=0,s=l.length>1&&l[1].a>0&&l[1].a>=l[0].a*.6?'Pot partagé':(moi?'Tu gagnes ':w.n+' gagne ')+l[0].a,t=w.show?w.nom:'Les autres se couchent';var y=cy+(W<700?88:74);box(g,cx-165,y-28,330,58,12,'rgba(20,18,16,.92)');big(g,s,cx,y-10,25,moi?CO.Y:'#fff',300);lab(g,t,cx,y+15,16,'#d8d0c1','center',300)}
  function effet(p,e){if(!p.live)return;var k=e.k,m=p.loc.indexOf(e.i)>=0;if(k==='main'){p.rel=0;Q.son(800,420,.06,.13,'triangle');Q.son(800,420,.06,.13,'triangle',.1)}else if(k==='c'||k==='r')Q.son(620,900,.06,.13,'triangle');else if(k==='tapis'){Q.son(500,1000,.12,.16,'triangle');Q.son(700,1300,.12,.14,'triangle',.09);K.dit(p,'Tapis !',CO.Y,34)}else if(k==='parole')Q.son(260,200,.05,.14,'triangle');else if(k==='f')Q.son(320,160,.08,.1);else if(k==='rue')Q.son(900,420,.05,.14,'triangle');else if(k==='tard'&&m)K.dit(p,'Trop tard !');
    else if(k==='bon')[659,880].forEach(function(f,i){Q.son(f,f,.14,.13,'triangle',i*.08)});else if(k==='faux')Q.son(230,120,.25,.17,'triangle');
    else if(k==='gagne'){var g=p.T.g.some(function(x){return p.loc.indexOf(x.i)>=0});if(g)[523,659,784,1046].forEach(function(f,i){Q.son(f,f,.15,.12,'triangle',i*.07)});else Q.son(300,180,.22,.1,'triangle')}}

  /* ---------- les parties ---------- */
  function robots(n,d,st){var l=[];for(var i=0;i<n;i++)l.push(K.place('b'+i,Q.ROB[(d*2+i)%10],st,{bot:DIF[d].f}));return l}
  var MI={ananas:['Trois cartes',{nc:3},'#1a6880'],tapis:['Tapis ou rien',{tapis:1},'#8c2817'],vu:['Cartes sur table',{vu:1},'#964825']};
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],B=K.BANK;function mk(o,R,j){var p=K.partie(Object.assign(o,{T:neuf(R,j)}));p.T.film=!live;return p}
    if(q==='niveau'){var j=[K.place('moi','Toi',x.st||0)],i;for(i=0;i<x.nr;i++)j.push(K.place('b'+i,x.boss&&!i?x.rob:Q.ROB[(x.w+3*i+(x.boss?1:0))%10],x.st,{bot:x.f}));return quizF(mk({regle:x.r.quiz?'Regarde les 5 cartes du milieu et choisis la main la plus forte':x.but},x.r,j),live)}
    if(q==='menu'){fait.i=((fait.i||0)+1)%10;return mk({c:WO[fait.i].c},{libre:1},robots(4,1,1000))}
    if(q==='mini'){if(x==='quiz')return quizF(mk({c:'#6a3699',titre:'Qui gagne ?',regle:'Trouve la main la plus forte. 3 vies'},{sansFin:1,nq:[2,3,4,4][d]},[K.place('moi','Toi',0)]),live);var m=MI[x];return mk({c:m[2],titre:m[0],regle:regle(m[1])+'. Prends tous les jetons des robots'},Object.assign({elim:1,up:4},m[1]),[K.place('moi','Toi',800)].concat(robots(2,d,800)))}
    if(x==='libre'){if(live)B.plein(40);return mk({titre:'Table libre',c:'#1f6b47',regle:'Contre 3 robots, avec ta réserve : '+Q.fr(B.get())+' '+B.nom(),reserve:true},{libre:1},[K.place('moi','Toi',B.get())].concat(robots(3,d,1000)))}
    if(x==='duel')return mk({titre:Q.BOT[d],c:['#1f6b47','#1f4f82','#8a4f0c','#8c2817'][d],regle:'Prends-lui tous ses jetons'},{elim:1,up:5},[K.place('moi','Toi',1000),K.place('b0',Q.BOT[d],1000,{bot:D.f})]);
    return mk({titre:'Tournoi',c:'#6a3699',regle:'5 robots, les blindes montent, un seul gagnant'},{elim:1,up:4},[K.place('moi','Toi',1000)].concat(robots(5,d,1000)))}
  /* en démonstration, le robot répond tout seul aux questions */
  function quizF(p,live){if(!live&&p.T.qm){var a=0,h=0;p.vit=1;p.demo=1;var t=p.T;t.auto2=1}return p}
  function avanceT(T,dt){if(T.film&&T.ph==='quiz'){T.tq=(T.tq||0)+dt;if(T.tq>2.6){T.tq=0;repond(T,T.ok)}return}avance(T,dt)}
  function rec(k){return PP.store('ag-poker-'+k+'-'+DIF[A?A.diff():0].id)}
  function bilanP(C,p,q,k){var T=p.T,d=A.diff(),ok=!!T.fin.ok,v;if(k==='quiz'){var nb=T.score>0&&C.best('quiz-'+DIF[d].id,T.score);if(nb)Q.gagne(2+d*2,'record à Qui gagne ?');return {t:T.score+' bonne'+(T.score>1?'s':'')+' réponse'+(T.score>1?'s':''),h:Q.record(nb,rec('quiz')||0),ok:!!nb,v:T.score>=10}}
    v=X.victoire(C,k,DIF[d],d,ok,'Poker');if(ok&&k==='tournoi')Q.gagne(5+d*5,'tournoi de Poker gagné');return {t:ok?(k==='duel'?'Tu bats '+Q.BOT[d]+' !':'Tu gagnes la table !'):'Tu n\'as plus de jetons',h:Q.stats([[T.main,'mains jouées'],v]),b:'Revanche',ok:ok,v:ok}}
  function vic(C,k){return X.vic(C,k,DIF[A?A.diff():0])}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',CA=function(x,c,r){return '<rect class="'+c+'" x="'+x+'" y="3" width="20" height="28" rx="3"'+(r?' transform="rotate('+r+' '+(x+10)+' 17)"':'')+'/>'};
  A=K.jeu({id:'poker',nom:'Poker',px:'pk',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:3,max:6,avanceF:50,
    cartes:[{k:'libre',n:'Table libre',d:'Contre 3 robots, avec ta réserve ou tes zgegcoins',ico:K.ICO.jeton},{k:'duel',n:'Tête-à-tête',d:'Un seul robot, prends-lui tout',ico:Q.ICO.bot},{k:'tournoi',n:'Tournoi',d:'5 robots, les blindes montent, un gagnant',ico:K.ICO.robs(3)}],
    recs:function(C){return {libre:'Réserve : '+Q.fr(K.BANK.get()),duel:vic(C,'duel')||'Face à '+Q.BOT[A?A.diff():0],tournoi:vic(C,'tournoi')}},
    titre:'Mini-jeux',minis:[{k:'quiz',n:'Qui gagne ?',d:'Trouve la main la plus forte, idéal pour apprendre'},{k:'ananas',n:'Trois cartes',d:'3 cartes en main au lieu de 2'},{k:'tapis',n:'Tapis ou rien',d:'Tu mises tout, ou tu te couches'},{k:'vu',n:'Cartes sur table',d:'Une carte de chaque robot est visible'}],
    rec:function(C,k){if(k==='quiz'){var r=rec('quiz');return r?'Record : '+r:'Pas encore joué'}return vic(C,k)||'Pas encore gagné'},
    regle:'<p>Tu as 2 cartes, et 5 autres arrivent au milieu : la meilleure main de 5 cartes gagne le pot. À chaque tour, tu suis la mise, tu relances ou tu te couches. Si tout le monde se couche, tu gagnes sans montrer tes cartes.</p><p>De la plus faible à la plus forte : hauteur, paire, deux paires, brelan, suite, couleur, full, carré, quinte flush. Pas sûr de toi ? Commence par « Qui gagne ? ».</p><p class="av-k">Jetons virtuels, pas d\'argent réel. À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Poker. On joue de 2 à 6, et des robots peuvent compléter la table.</p>',
    fait:fait,avance:avanceT,agir:agir,vue:vue,peint:peint,effet:effet,bilan:bilanP,
    annonce:function(p){var f=p.T.fin;return p.T.qm?[p.L?(f.ok?'Réussi !':'Perdu'):'Terminé !','']:[f.ok?(p.L&&p.L.r.but?'Réussi !':'Tu gagnes la table !'):'Perdu',f.why==='N'?'C\'était la dernière main':f.ok?'':'Plus de jetons']},
    etoiles:function(p){var T=p.T;return T.qm?T.vies:T.fin.main<=p.L.p[0]?3:T.fin.main<=p.L.p[1]?2:1},
    stats:function(p){var T=p.T;return T.qm?[[T.score,'bonnes réponses'],[3-T.vies,'erreurs']]:[[Q.fr(T.j[0].st),'jetons'],[T.fin.main,'mains jouées']]},
    rate:function(p){return p.T.qm?'Compte bien les cartes du milieu dans chaque main':p.T.fin.why==='N'?'Il te manquait '+Q.fr(p.L.r.but-p.T.j[0].st)+' jetons':'Couche-toi quand tes cartes sont faibles, et mise gros quand elles sont fortes'},
    touches:function(p){return p.T&&p.T.qm?'Clique sur la main la plus forte, ou <kbd>1</kbd> à <kbd>4</kbd>':'<kbd>F</kbd> se coucher · <kbd>C</kbd> suivre ou parole · <kbd>←</kbd><kbd>→</kbd> changer la mise · <kbd>R</kbd> relancer · <kbd>T</kbd> tapis'},
    table:function(R,j){var r=Object.assign({N:R.N,up:R.N>10?6:4},R.m==='normal'?{}:MI[R.m][1]);for(var i=0;R.bots&&j.length<4;i++)j.push(K.place('b'+i,Q.ROB[i*3],1000,{bot:.6}));var T=neuf(r,j);T.salon=1;return T},
    part:function(T,i){var p=T.j[i];p.last='Parti';if(T.ph==='bilan'||T.ph==='attente'||p.out)return;if(T.cur===i){agir(T,i,'f');return}p.fold=1;if(dedans(T).length===1)seul(T)},
    salon:{titre:'Poker entre potes',modes:{normal:['Classique','2 cartes en main, 5 au milieu',SV+CA(14,'c',-8)+CA(30,'a',8)+'</svg>'],ananas:['Trois cartes','3 cartes en main au lieu de 2',SV+CA(6,'c',-12)+CA(22,'b')+CA(38,'a',12)+'</svg>'],tapis:['Tapis ou rien','Tu mises tout, ou tu te couches',SV+'<circle class="a" cx="20" cy="17" r="11"/><circle class="b" cx="32" cy="17" r="11"/><circle class="c d" cx="44" cy="17" r="11"/></svg>'],vu:['Cartes sur table','Une carte de chacun est visible',SV+CA(12,'a')+CA(34,'c')+'<circle cx="22" cy="17" r="5" fill="#fff"/></svg>']},
      opts:[{k:'N',l:'Mains',v:[[8,'8'],[15,'15'],[25,'25'],[99,'Jusqu\'au dernier']]},{k:'bots',l:'Robots',v:[[1,'Pour être 4'],[0,'Aucun']]},K.jetonsSalon],reg:{m:'normal',N:15,bots:1,jet:'egal'}}});
  Object.assign(PP.poker,{neuf:neuf,avance:avance,agir:agir,valeur:valeur,robot:robot,permis:permis});
})();

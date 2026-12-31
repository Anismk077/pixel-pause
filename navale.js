/* Pixel Pause — Bataille navale (refaite le 31/12/2026). Menu, parcours, fins de partie et attente en salon : grilles.js. Les grilles de « La flotte cachée » : navale-niveaux.js.
   Trois sortes de parties s : mot 'bat' (bataille, de 2 à 4 flottes), 'tirs' (couler une flotte avec peu d'obus) et 'casse' (retrouver la flotte grâce aux nombres du bord).
   P = ce que tout le monde voit : P.F[p] = {s: les cases (0 inconnue, 1 dans l'eau, 2 touché, 3 forcément vide, 4 coulé, 5 mine, 9 île), t: touchés, ep: épaves, vif}, P.tour, P.reste (obus de la salve), P.fin.
   V = ce que seul le chef (ou la machine, en solo) connaît : V[p] = {b: numéro du navire de chaque case, nv: navires, mi: mines}.
   resout(P, V, coup) donne le résultat d'un coup, avec seulement ce qui devient public ; applique(P, r) le montre : en salon, tout le monde applique les mêmes résultats.
   Règles r : N la taille de la mer, np le nombre de flottes, il îles, sal obus par tour, mi mines, ra radars, sec secondes par tir. Les navires ne se touchent jamais, même en diagonale. */
(function(){
  'use strict';
  var Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,net=PP.net,PM=12,HB=56,
    COL=['#e2361b','#2f7fe0','#1f9d5a','#e0a800'],BUD={8:13,10:20,12:28,14:36},LMAX={8:5,10:6,12:7,14:8},
    NOMS=['','Vedette','Patrouilleur','Frégate','Destroyer','Croiseur','Cuirassé','Porte-avions','Porte-avions'],MER='#2a78b8',MER2='#2f82c5',COQ='#8c97a1',PONT='#b9c2ca',NUIT='#2b343c';
  var DIF=[{id:'easy',n:'Facile',c:'#1f9d5a',t:'Le robot tire un peu au hasard',f:.05},{id:'mid',n:'Moyen',c:'#2b6fb8',t:'Le robot finit les navires touchés',f:.4},{id:'hard',n:'Difficile',c:'#b8690c',t:'Le robot calcule souvent où tu te caches',f:.72},{id:'exp',n:'Expert',c:'#c42a12',t:'Le robot calcule chaque tir',f:1}];
  var WO=[{n:'La baie',c:'#1c7f96',s:'mer',t:'Une petite mer de 8 sur 8',r:{N:8},k:['k1','k1']},
    {n:'Le port',c:'#b8690c',s:'ville',t:'Nouveau : la vraie mer, 10 sur 10',r:{N:10},k:['k1','k2']},
    {n:'L\'archipel',c:'#2c8f56',s:'foret',t:'Nouveau : des îles où rien ne se cache',r:{N:10,il:12},k:['k2','k2']},
    {n:'Le détroit',c:'#b5562b',s:'desert',t:'Nouveau : trois obus par tour',r:{N:10,sal:3},k:['k2','k2']},
    {n:'La banquise',c:'#3f6f9e',s:'neige',t:'Nouveau : des mines font passer ton tour',r:{N:10,mi:6},k:['k2','k3']},
    {n:'La base',c:'#5b6270',s:'usine',t:'Nouveau : deux radars pour sonder la mer',r:{N:10,ra:2},k:['k3','k3']},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : 8 secondes pour tirer',r:{N:10,sec:8},k:['k3','k3']},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : deux robots en même temps',r:{N:10,np:3},k:['k3','k4']},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : une mer immense, 12 sur 12',r:{N:12},k:['k4','k4']},
    {n:'Le large',c:'#1f4f7a',s:'mer',t:'Toutes les règles, contre les plus forts',r:null,k:['k4','k4']}],NB=WO.length*PM,
    FIN=[{N:12,il:16,mi:6},{N:10,sal:3,ra:1},{N:10,np:3,mi:5},{N:12,sal:3,sec:8},{N:12,ra:2,mi:8},{N:10,np:4}],
    SUITE=['m0','k0','m1','t0','m2','d0','m3','k1','m4','t1','m5','d1'];
  var FEM={1:1,3:1};function acc(n,m){return FEM[n]?m.replace('é','ée'):m}
  function plur(n,m,x){return n+' '+m+(n>1?x||'s':'')}
  function regleT(r){var l=[];if(r.sal)l.push(r.sal+' obus par tour');if(r.mi)l.push('une mine fait passer ton prochain tour');if(r.ra)l.push(plur(r.ra,'radar')+' pour sonder la mer');if(r.il)l.push('rien ne se cache sur les îles');if(r.sec)l.push(r.sec+' secondes pour tirer');if(r.np>2)l.push('choisis la flotte que tu vises');
    if(!l.length)return 'Touché, tu rejoues. Raté, la main passe';var t=l.slice(0,2).join(', ');return t.charAt(0).toUpperCase()+t.slice(1)}
  function nomT(r){return r.np>3?'Trois robots':r.np>2?'Deux robots':r.sal?'La salve':r.ra?'Le radar':r.mi?'Les mines':r.il?'Les îles':r.sec?'Tir rapide':r.N<10?'La petite mer':r.N>10?'La grande mer':'Une bataille'}
  /* obus donnés pour couler une flotte seul, d'après la moyenne d'un très bon tireur (outils : PP.navale.mesure) */
  var MOY={8:29,10:45,12:64,14:87};
  function niveau(n){var w=Math.floor(n/PM),x=SUITE[n%PM],z=+x[1],M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,rob:Q.ROB[w]};
    if(x[0]==='k'){var k=M.k[z],i=0,j;for(j=0;j<w*2+z;j++)if(WO[j>>1].k[j&1]===k)i++;L.t='casse';L.g=PP_NAVALE[k][i%PP_NAVALE[k].length];L.n='La flotte cachée';L.but='Trouve tous les navires grâce aux nombres';L.e=['Trouve toute la flotte','2 erreurs au plus','Sans aucune erreur'];return L}
    if(x[0]==='t'){var N=w<2?8:w<8?10:12,m=MOY[N];L.t='tirs';L.r={N:N,il:M.r&&M.r.il?12:0};L.ob=Math.round(m*(1.5-d*.27));L.l2=Math.round(L.ob*.12);L.l3=Math.round(L.ob*.25);L.n='Obus comptés';L.but='Coule toute la flotte avec '+L.ob+' obus';L.e=['Coule toute la flotte','Garde '+L.l2+' obus','Garde '+L.l3+' obus'];return L}
    L.t='bat';L.boss=x[0]==='d'?z+1:0;L.r=Object.assign({},M.r||FIN[L.boss?4+z:z%FIN.length]);L.f=cl(.02+d*.86+(L.boss?.05+z*.05:0));if(w&&z%2&&!L.boss)L.r.prem=2;
    var B=BUD[L.r.N];L.l2=Math.round(B*(.16-d*.06));L.l3=Math.round(B*(.34-d*.12));L.n=L.boss?(z?'Grand duel contre ':'Duel contre ')+L.rob:nomT(L.r);L.but=L.r.np>2?'Coule toutes les flottes':'Coule toute la flotte du robot';L.e=['Gagne la bataille','Garde '+L.l2+' cases à flot','Garde '+L.l3+' cases à flot'];return L}

  /* ---------- les règles ---------- */
  function cellules(s,N){var c=[],k;for(k=0;k<s.len;k++)c.push((s.y+(s.h?0:k))*N+s.x+(s.h?k:0));return c}
  function autour(N,c){var x=c%N,y=Math.floor(c/N),l=[],i,j;for(j=-1;j<2;j++)for(i=-1;i<2;i++)if((i||j)&&x+i>=0&&y+j>=0&&x+i<N&&y+j<N)l.push((y+j)*N+x+i);return l}
  function cotes(N,c){return autour(N,c).filter(function(a){return a%N===c%N||Math.abs(a-c)===1})}
  function total(l){return l.reduce(function(a,s){return a+s.len},0)}
  function dedans(s,N){return s.x>=0&&s.y>=0&&(s.h?s.x+s.len<=N&&s.y<N:s.y+s.len<=N&&s.x<N)}
  /* occ : cases où un nouveau navire ne peut pas aller */
  function prises(N,l,il,sauf){var o={};(il||[]).forEach(function(c){o[c]=1});l.forEach(function(s,i){if(i!==sauf)cellules(s,N).forEach(function(c){o[c]=1;autour(N,c).forEach(function(a){o[a]=1})})});return o}
  function tient(N,o,s){return dedans(s,N)&&cellules(s,N).every(function(c){return !o[c]})}
  function valide(N,l,il){return Array.isArray(l)&&l.length>0&&l.length<99&&total(l)===BUD[N]&&l.every(function(s,i){return s.len>0&&s.len<=LMAX[N]&&tient(N,prises(N,l,il,i),s)})}
  function hasardF(N,il,q){q=q||Math.random;var M=LMAX[N];for(var t=0;t<400;t++){var len=[],r=BUD[N],l=[],ok=true;while(r>0){var m=Math.min(M,r),a;do{a=1+Math.floor(q()*m)}while(a===1&&r>1&&q()<.72);len.push(a);r-=a}len.sort(function(a,b){return b-a});
      for(var i=0;i<len.length&&ok;i++){var o=prises(N,l,il),p=[],x,y,h;for(h=0;h<2;h++)for(y=0;y<N;y++)for(x=0;x<N;x++){var s={len:len[i],x:x,y:y,h:!h};if(tient(N,o,s))p.push(s)}if(p.length)l.push(p[Math.floor(q()*p.length)]);else ok=false}if(ok)return l}return null}
  function iles(N,n,q){var l=[],v=0;while(l.length<n&&v++<300){var c=Math.floor(q()*N*N),e;for(e=0;e<3&&l.length<n;e++){if(l.indexOf(c)<0)l.push(c);var p=cotes(N,c);c=p[Math.floor(q()*p.length)]}}return l}
  function mines(N,l,il,n){var o={},p=[],i;(il||[]).forEach(function(c){o[c]=1});l.forEach(function(s){cellules(s,N).forEach(function(c){o[c]=1})});for(i=0;i<N*N;i++)if(!o[i])p.push(i);return U.mel(Math.random,p).slice(0,n||0)}
  function neufP(r,il){var P={N:r.N,B:r.B||BUD[r.N],np:r.np||2,r:r,il:il||[],F:[null],tour:r.prem||1,reste:r.sal||1,fin:null,saute:{},ra:{},n:0},i;for(i=1;i<=P.np;i++){var s=[],c;for(c=0;c<r.N*r.N;c++)s.push(0);P.il.forEach(function(c){s[c]=9});P.F.push({s:s,t:0,ep:[],vif:1,so:[]});P.ra[i]=r.ra||0}return P}
  function verite(P,l,mi){var b=[],i;for(i=0;i<P.N*P.N;i++)b.push(0);l.forEach(function(s,k){cellules(s,P.N).forEach(function(c){b[c]=k+1})});return {b:b,nv:l,mi:mi||[]}}
  function vise(P,to,c){return !P.fin&&P.F[to]&&P.F[to].vif&&to!==P.tour&&(P.F[to].s[c]===0)}
  /* coup : {to, c} pour un tir, {to, c, ra: 1} pour un radar de 3 cases sur 3 */
  function resout(P,V,m){var p=P.tour,F=P.F[m.to],T=V[m.to],c=m.c|0;if(P.fin||!F||!F.vif||m.to===p||c<0||c>=P.N*P.N)return null;
    if(m.ra){if(!P.ra[p])return null;var n=0;autour(P.N,c).concat(c).forEach(function(a){if(T.b[a]&&F.s[a]!==4&&F.s[a]!==2)n++});return {p:p,to:m.to,c:c,ra:1,nb:n}}
    if(F.s[c])return null;var r={p:p,to:m.to,c:c,h:0},k=T.b[c];if(k){r.h=1;var l=cellules(T.nv[k-1],P.N);if(l.every(function(a){return a===c||F.s[a]===2})){r.nv=T.nv[k-1];if(F.t+1===P.B)r.mort=1}}else if(T.mi.indexOf(c)>=0)r.h=2;return r}
  function vifs(P){var l=[],i;for(i=1;i<=P.np;i++)if(P.F[i].vif)l.push(i);return l}
  function suivant(P){var g=0,pa=[];P.reste=P.r.sal||1;do{P.tour=P.tour%P.np+1;if(P.F[P.tour].vif&&P.saute[P.tour]){P.saute[P.tour]=0;pa.push(P.tour);continue}if(P.F[P.tour].vif)break}while(++g<20);return pa}
  /* renvoie les joueurs qui passent leur tour */
  function applique(P,r){var F=P.F[r.to],pa=[];P.n++;if(r.ra){P.ra[r.p]--;F.so.push({c:r.c,n:r.nb});return pa}
    F.s[r.c]=r.h===1?2:r.h===2?5:1;F.der=r.c;if(r.h===1)F.t++;
    if(r.nv){var l=cellules(r.nv,P.N);l.forEach(function(c){autour(P.N,c).forEach(function(a){if(!F.s[a])F.s[a]=3})});l.forEach(function(c){F.s[c]=4});F.ep.push(r.nv)}
    if(r.mort){F.vif=0;var v=vifs(P);if(v.length<2){P.fin={w:v[0]||0};return pa}}
    if(r.h===2){P.saute[r.p]=1;return suivant(P)}
    if(P.r.sal){if(--P.reste<=0)return suivant(P)}else if(!r.h)return suivant(P);return pa}
  function quitte(P,p){if(!P.F[p]||!P.F[p].vif)return;P.F[p].vif=0;P.F[p].parti=1;var v=vifs(P);if(v.length<2)P.fin={w:v[0]||0};else if(P.tour===p)suivant(P)}
  function flot(P,p){return P.B-P.F[p].t}

  /* ---------- les robots : ils ne regardent que ce que tout le monde voit ---------- */
  function un(q,a){return a[Math.floor(q()*a.length)]}
  function libres(F){var l=[],i;for(i=0;i<F.s.length;i++)if(!F.s[i])l.push(i);return l}
  /* pour chaque case, combien de navires encore possibles passent par là */
  function chances(P,to){var F=P.F[to],N=P.N,M=Math.min(LMAX[N],P.B-F.t+4),o=[],tch=[],i,L,h,x,y,k,D=[];for(i=0;i<N*N;i++){o.push(F.s[i]&&F.s[i]!==2?1:0);D.push(0);if(F.s[i]===2)tch.push(i)}
    tch.forEach(function(c){autour(N,c).forEach(function(a){if(cotes(N,c).indexOf(a)<0)o[a]=1})});
    F.so.forEach(function(q){if(!q.n)autour(N,q.c).concat(q.c).forEach(function(a){if(!F.s[a])o[a]=1})});
    for(L=1;L<=M;L++)for(h=0;h<(L>1?2:1);h++)for(y=0;y<N;y++)for(x=0;x<N;x++){if(h?y+L>N:x+L>N)continue;var t=0,ok=1,cs=[];for(k=0;k<L;k++){var c=(y+(h?k:0))*N+x+(h?0:k);if(o[c]){ok=0;break}if(F.s[c]===2)t++;cs.push(c)}
        if(!ok||tch.length&&!t||t&&t===L)continue;var w=tch.length?Math.pow(6,t):L===1?.35:1;for(k=0;k<L;k++)if(!F.s[cs[k]])D[cs[k]]+=w}
    return D}
  function meilleur(P,to,q){var D=chances(P,to),m=0,l=[];D.forEach(function(v,i){if(P.F[to].s[i])return;if(v>m+1e-9){m=v;l=[i]}else if(v>0&&v>m-1e-9)l.push(i)});return l.length?un(q,l):un(q,libres(P.F[to]))}
  function finit(P,to,q){var F=P.F[to],N=P.N,l=[];F.s.forEach(function(v,c){if(v===2)cotes(N,c).forEach(function(a){if(F.s[a])return;var op=2*c-a,ligne=op>=0&&op<N*N&&F.s[op]===2&&cotes(N,c).indexOf(op)>=0;l.push([a,ligne?2:1])})});if(!l.length)return -1;var m=Math.max.apply(null,l.map(function(x){return x[1]}));return un(q,l.filter(function(x){return x[1]===m}))[0]}
  function robot(P,f,q){q=q||Math.random;var l=vifs(P).filter(function(p){return p!==P.tour}),ch=l.filter(function(p){return P.F[p].s.indexOf(2)>=0}),to,c=-1,k=q();
    to=k<f+.25&&ch.length?un(q,ch):f>.6?l.slice().sort(function(a,b){return flot(P,a)-flot(P,b)})[0]:un(q,l);
    if(k<f)c=meilleur(P,to,q);else if(k<.35+f*.65)c=finit(P,to,q);if(c<0){l=libres(P.F[to]);if(k<.35+f*.65){var d=l.filter(function(i){return (i%P.N+Math.floor(i/P.N))%2===0});if(d.length)l=d}c=un(q,l)}return {to:to,c:c}}

  /* ---------- une partie ---------- */
  function partie(o){var s={live:true,ph:'carte',ct:2.4,t:0,h:0,mot:'bat',me:1,cible:2,fx:[],file:[],mots:[],tt:0,tirs:0,bons:0,cur:-1,vis:-1,vit:1,c:'#1c7f96',j:[],av:[]};for(var k in o)s[k]=o[k];return s}
  function robots(np,f,n0){var l=[{n:'Toi'}],i;for(i=1;i<np;i++)l.push({n:i===1&&n0?n0:Q.ROB[(Q.ROB.indexOf(n0)+i*3)%10],bot:f});return l}
  function mkBat(r,js,o){var s=partie(Object.assign({r:r,j:js},o)),il=iles(r.N,r.il||0,Math.random);s.P=neufP(r,il);s.V=[null];for(var i=1;i<=s.P.np;i++){var l=hasardF(r.N,il);s.V.push(verite(s.P,l,mines(r.N,l,il,r.mi)))}s.regle=regleT(r);chantier(s,s.V[1].nv);return s}
  function mkTirs(r,o){var s=partie(Object.assign({mot:'tirs',j:[{n:'Toi'},{n:'La flotte'}],r:r},o)),il=iles(r.N,r.il||0,Math.random),l=hasardF(r.N,il);s.r=Object.assign({},r,{sal:999});s.P=neufP(s.r,il);s.V=[null,verite(s.P,l),verite(s.P,l)];s.nv=l;s.regle=s.ob?'Coule tous les navires avec '+s.ob+' obus':'Coule tous les navires avec le moins d\'obus possible';return s}
  function mkCasse(l,o){var s=partie(Object.assign({mot:'casse',l:l,i:0,err:0,j:[{n:'Toi'}],regle:'Les nombres disent combien de cases de navire il y a sur la ligne'},o));casse(s);return s}
  function casse(s){var a=s.l[s.i].split('|'),N=+a[0],i,b=a[1].split('').map(Number),vu={},nv=[];for(i=0;i<N*N;i++)if(b[i]&&!vu[i]){var h=b[i+1]&&i%N<N-1,n=0,c=i;while(c<N*N&&b[c]&&(!h||Math.floor(c/N)===Math.floor(i/N))){vu[c]=1;n++;c+=h?1:N}nv.push({len:n,x:i%N,y:Math.floor(i/N),h:!!h||n===1})}
    s.r={N:N,B:total(nv),sal:999};s.P=neufP(s.r,[]);s.nv=nv;s.V=[null,null,verite(s.P,nv)];s.note={};s.li=[];s.co=[];for(i=0;i<N;i++){s.li.push(0);s.co.push(0)}b.forEach(function(v,i){if(v){s.li[Math.floor(i/N)]++;s.co[i%N]++}});
    a[2].split('.').forEach(function(c){c=+c;if(b[c])applique(s.P,resout(s.P,s.V,{to:2,c:c}));else s.P.F[2].s[c]=1});s.P.F[2].der=-1;s.ici=0}
  function moiJoue(s){return s.ph==='jeu'&&!s.vol&&!s.file.length&&!s.att&&!s.vu&&s.P.tour===s.me&&s.P.F[s.me].vif&&(!s.j[s.me-1]||s.j[s.me-1].bot==null)}
  function dit(s,t,d){s.mots=[{s:t,t:d||1.7}]}
  function bruit(s,k){if(s.live)PP.sfx.play(k)}
  function nomJ(s,p){return p===s.me&&!s.vu?'Toi':s.j[p-1]?s.j[p-1].n:'?'}
  function garde(s){var l=vifs(s.P).filter(function(p){return p!==s.me});if(l.indexOf(s.cible)<0&&l.length)s.cible=l[0]}
  /* un coup accepté : l'obus part, il est montré à l'arrivée */
  function lance(s,r){s.vol={r:r,t:0,d:(r.ra?.35:s.mot==='bat'?.6:.42)/s.vit};s.vis=-1;if(s.vu&&r.to)s.cible=r.to;bruit(s,r.ra?'ui':'shoot')}
  function arrive(s){var r=s.vol.r,P=s.P,moi=r.p===s.me&&!s.vu,av=P.F[r.to],pa;s.vol=null;s.tt=0;s.bt=null;if(s.mot==='bat'&&!r.ra&&moi){s.tirs++;if(r.h===1)s.bons++}if(s.mot!=='bat'&&!r.ra)s.tirs++;pa=applique(P,r);
    s.fx.push({r:r,t:0,d:r.nv?1.1:r.h?.85:.7,g:Math.random()*9});bruit(s,r.ra?'pickup':r.nv?'kill':r.h===1?'hit':r.h===2?'hurt':'tick');if(r.h===1&&s.live&&CC&&CC.shake&&(r.to===s.me||r.nv))CC.shake(r.nv?7:4);
    if(r.ra){if(moi)dit(s,r.nb?plur(r.nb,'case')+' de navire sous le radar':'Rien sous le radar',2)}
    else if(s.mot==='bat'){var m='';if(r.nv)m=moi?(r.mort?'Toute sa flotte est coulée !':NOMS[r.nv.len]+acc(r.nv.len,' coulé !')):'';else if(r.h===2)m=moi?'Une mine ! Tu passes ton prochain tour':nomJ(s,r.p)+' touche une mine';
      if(r.nv&&!moi&&r.to===s.me){m=(FEM[r.nv.len]?'Ta ':'Ton ')+NOMS[r.nv.len].toLowerCase()+' a coulé'}
      if(r.mort&&!moi)m=r.to===s.me?'Ta flotte est coulée':nomJ(s,r.to)+' n\'a plus de flotte';if(!m&&pa.length)m=pa.map(function(p){return p===s.me&&!s.vu?'Tu passes ton tour':nomJ(s,p)+' passe son tour'}).join(' · ');if(m)dit(s,m,r.nv||r.mort?1.9:1.6)}
    if(s.mot==='tirs'&&r.nv&&!r.mort)dit(s,NOMS[r.nv.len]+acc(r.nv.len,' coulé !'),1.2);
    if(s.mot==='casse'&&!r.h){s.err++;s.ici++;dit(s,'Raté, c\'est de l\'eau');bruit(s,'hurt');if(s.vies!=null&&--s.vies<=0){s.ph='finit';s.t=.5;s.perdu=1;return}}
    garde(s);var mort1=s.mot==='bat'&&!s.salon&&!P.F[1].vif;
    if(P.fin||mort1){s.ph='finit';s.t=0;bruit(s,(P.fin&&P.fin.w===s.me)&&!mort1?'win':'lose')}else if(s.mot==='tirs'&&s.ob&&s.tirs>=s.ob){s.ph='finit';s.t=0;s.perdu=1}}
  /* un coup du joueur de cet appareil */
  function joue(s,m){if(s.salon){s.att=1;s.vis=-1;net.send({t:'nv-v',n:s.sn,k:s.nk,to:m.to,c:m.c,ra:m.ra||0});return}var r=resout(s.P,s.V,m);if(r)lance(s,r)}

  function pas(s,dt){var i;s.t+=dt;s.h+=dt;for(i=s.mots.length-1;i>=0;i--)if((s.mots[i].t-=dt)<=0)s.mots.splice(i,1);for(i=s.fx.length-1;i>=0;i--)if((s.fx[i].t+=dt*s.vit)>s.fx[i].d)s.fx.splice(i,1);if(s.bad&&(s.bad.t-=dt)<=0)s.bad=null;
    if(s.ph==='carte'){if(s.t>s.ct){s.ph=s.mot==='bat'&&!s.vu?'place':s.vu?'attend':'jeu';s.t=0}return}
    if(s.ph==='place'){if(s.fini!=null&&(s.fini-=dt)<=0){if(total(s.pl)!==s.P.B)s.pl=hasardF(s.P.N,s.P.il);pret(s)}return}
    if(s.ph==='attend')return;
    if(s.lim!=null&&!s.clos&&s.ph!=='finit'){s.lim-=dt;if(s.lim<=0){s.lim=0;s.clos=1;if(s.fin)s.fin(s);return}}
    if(s.vol){s.vol.t+=dt;if(s.vol.t>=s.vol.d)arrive(s);return}
    if(s.ph==='finit'){if(s.salon||s.clos)return;if(s.t>(s.mot==='casse'?1.2:2)){if(s.mot==='casse'){if(!s.perdu&&s.i+1<s.l.length){s.i++;s.ph='jeu';s.t=0;casse(s);return}if(!s.perdu)s.i++}s.clos=1;if(s.fin)s.fin(s)}return}
    if(s.file.length){lance(s,s.file.shift());return}
    s.tt+=dt;if(s.salon){if(s.P.r.sec&&s.live){compte(s)}return}
    var j=s.j[s.P.tour-1];if(j&&j.bot!=null){if(s.bt==null)s.bt=(s.mot==='bat'?(s.P.np>2?.35:.5)+Math.random()*.35:.18)/s.vit;if((s.bt-=dt)>0)return;s.bt=null;
      if(s.mot==='casse'){var c=[];s.V[2].b.forEach(function(v,i){if(v&&!s.P.F[2].s[i])c.push(i)});if(c.length)lance(s,resout(s.P,s.V,{to:2,c:c[0]}));return}
      var r=resout(s.P,s.V,robot(s.P,j.bot));if(r)lance(s,r);return}
    if(s.mot==='bat'&&s.P.r.sec){compte(s);if(s.tt>s.P.r.sec){dit(s,'Trop tard !');joue(s,{to:s.cible,c:un(Math.random,libres(s.P.F[s.cible]))})}}}
  function compte(s){var b=Math.ceil(s.P.r.sec-s.tt);if(b<=3&&b>0&&b!==s.bp&&s.P.tour===s.me){s.bp=b;bruit(s,'tick')}if(b>3)s.bp=0}

  /* ---------- le chantier : on construit sa flotte comme on veut, avec un budget de cases ---------- */
  function cleL(s){return 'nv3-'+s.P.N}
  function chantier(s,l){var a=null;s.pl=l;if(!s.P.il.length)try{a=JSON.parse(PP.text(cleL(s))||'null').map(function(q){return {len:q[0]|0,x:q[1]|0,y:q[2]|0,h:!!q[3]}})}catch(e){a=null}if(a&&valide(s.P.N,a,s.P.il))s.pl=a;s.hist=[];s.sel=-1;s.pick=0;s.ori=true;s.drag=null;s.mx=s.my=-9;s.msg='Ta flotte est prête, change-la comme tu veux'}
  function memo(s){s.hist.push(JSON.stringify(s.pl));if(s.hist.length>60)s.hist.shift()}
  function reste(s){return s.P.B-total(s.pl)}
  function refus(s,m,o){s.bad=Object.assign({t:.45},o);s.msg=m;bruit(s,'tick')}
  function apresPose(s){var r=reste(s);s.msg=r?'Encore '+plur(r,'case')+' à placer':'Flotte complète, appuie sur Prêt';if(s.pick>r)s.pick=0}
  function place1(s,len,h,c,k,sauf){var N=s.P.N,o=prises(N,s.pl,s.P.il,sauf),x=c%N,y=Math.floor(c/N),t=[k],i;for(i=0;i<len;i++)if(i!==k)t.push(i);for(i=0;i<len;i++){var n={len:len,h:h,x:h?x-t[i]:x,y:h?y:y-t[i]};if(tient(N,o,n))return n}return null}
  function tourne(s,i){var a=s.pl[i],N=s.P.N,o=prises(N,s.pl,s.P.il,i),k;if(a.len===1){refus(s,'Une vedette n\'a pas de sens',{i:i});return}for(k=0;k<a.len;k++){var n={len:a.len,h:!a.h,x:a.h?a.x+k:a.x-k,y:a.h?a.y-k:a.y+k};if(tient(N,o,n)){memo(s);s.pl[i]=n;s.msg=NOMS[a.len]+acc(a.len,' tourné');bruit(s,'ui');return}}
    for(k=0;k<a.len;k++){n={len:a.len,h:!a.h,x:a.h?a.x:a.x-k,y:a.h?a.y-k:a.y};if(tient(N,o,n)){memo(s);s.pl[i]=n;s.msg=NOMS[a.len]+acc(a.len,' tourné');bruit(s,'ui');return}}refus(s,'Pas la place pour tourner ici',{i:i})}
  function bouton(s,k){if(k==='rot'){if(s.sel>=0&&s.pl[s.sel])tourne(s,s.sel);else{s.ori=!s.ori;s.msg=s.ori?'Nouveaux navires à l\'horizontale':'Nouveaux navires à la verticale';bruit(s,'ui')}}
    else if(k==='rnd'){var l=hasardF(s.P.N,s.P.il);if(l){memo(s);s.pl=l;s.sel=-1;s.msg='Nouvelle flotte de '+plur(l.length,'navire');bruit(s,'pickup')}}
    else if(k==='ann'){if(s.hist.length){s.pl=JSON.parse(s.hist.pop());s.sel=-1;s.msg='Dernier changement annulé';bruit(s,'ui')}else refus(s,'Rien à annuler')}
    else if(k==='vid'){if(s.pl.length){memo(s);s.pl=[];s.sel=-1;s.pick=Math.min(4,LMAX[s.P.N]);s.msg='Choisis un navire, puis touche la mer';bruit(s,'ui')}}
    else if(k==='ok')pret(s)}
  function pret(s){var r=reste(s);if(r){refus(s,'Il te reste '+plur(r,'case')+' à placer');return}if(!s.P.il.length)PP.text(cleL(s),JSON.stringify(s.pl.map(function(a){return [a.len,a.x,a.y,a.h?1:0]})));s.drag=null;s.sel=-1;
    if(s.salon){s.ph='attend';s.t=0;net.send({t:'nv-flo',n:s.sn,l:s.pl});bruit(s,'ui');return}
    s.V[1]=verite(s.P,s.pl,mines(s.P.N,s.pl,s.P.il,s.r.mi));s.ph='jeu';s.t=0;s.tt=0;bruit(s,'go');dit(s,s.P.tour===s.me?'À toi de tirer !':nomJ(s,s.P.tour)+' commence',1.4)}

  /* ---------- où est quoi : 960 × 540, ou 540 × 900 sur un téléphone vertical ---------- */
  var BT=[['rot','Tourner'],['rnd','Hasard'],['ann','Annuler'],['vid','Vider']];
  function plan(s,W,H,nu){var v=H>W,N=s.P.N,L={v:v},cs,i;
    if(nu){cs=Math.floor(496/N);L.t={x:(W-cs*N)/2,y:(H-cs*N)/2,cs:cs};if(s.mot==='casse'){cs=Math.floor(450/N);L.t={x:(W-cs*N)/2+18,y:(H-cs*N)/2+18,cs:cs}}return L}
    if(s.ph==='place'){L.pl=1;cs=Math.floor((v?500:442)/N);L.m={x:v?(W-cs*N)/2:34,y:v?HB+22:HB+(H-HB-cs*N)/2,cs:cs};var px=v?16:L.m.x+cs*N+34,pw=W-px-(v?16:24),py=v?L.m.y+cs*N+26:HB+22;L.p={x:px,y:py,w:pw,h:(v?H-104:H-150)-py-10};L.b=[];var bw=(pw-24)/4,by=v?H-92:H-150;
      BT.forEach(function(b,i){L.b.push({k:b[0],n:b[1],x:px+i*(bw+8),y:by,w:bw,h:v?40:46})});if(v)L.b.push({k:'ok',n:'Prêt',x:px,y:H-46,w:pw,h:40});else L.b.push({k:'ok',n:'Prêt',x:px,y:H-92,w:pw,h:64});
      var M=LMAX[N],pc=v?20:M>7?23:26,x=px+12,y=py+(v?62:74),hh=pc+(v?22:30);L.it=[];for(i=1;i<=M;i++){var w=Math.max(i*pc+16,96);if(x+w>px+pw-6){x=px+12;y+=hh+8}L.it.push({len:i,x:x,y:y,w:w,h:hh,pc:pc});x+=w+8}return L}
    if(s.mot==='bat'){var o=[];for(i=1;i<=s.P.np;i++)if(i!==s.me||s.vu)o.push(i);
      if(v){var tw=(W-32-(o.length-1)*10)/o.length;L.tb=o.map(function(p,i){return {p:p,x:16+i*(tw+10),y:HB+14,w:tw,h:58}});cs=Math.floor(506/N);L.t={x:(W-cs*N)/2,y:HB+88,cs:cs};var y0=L.t.y+cs*N+20;var cm=Math.floor(Math.min(H-y0-12,250)/N);L.m={x:18,y:y0,cs:cm};L.inf={x:18+cm*N+20,y:y0-4,w:W-cm*N-54,h:cm*N+8}}
      else{cs=Math.floor(444/N);L.t={x:324,y:HB+(H-HB-cs*N)/2,cs:cs};cm=Math.floor(270/N);L.m={x:(324-cm*N)/2-2,y:HB+62,cs:cm};L.inf={x:20,y:L.m.y+cm*N+18,w:284,h:H-(L.m.y+cm*N+18)-18};var tx=324+cs*N+22;L.tb=o.map(function(p,i){return {p:p,x:tx,y:HB+22+i*(o.length>3?98:112),w:W-tx-18,h:o.length>3?90:100}})}
      if(s.P.r.ra)L.ra=v?{x:L.inf.x,y:L.inf.y+L.inf.h-62,w:L.inf.w,h:58}:{x:L.tb[0].x,y:H-88,w:L.tb[0].w,h:64};if(s.vu)L.m=null;return L}
    var bo=s.mot==='casse'?1:0;cs=Math.floor((v?500:452)/(N+bo));L.t={x:(W-cs*(N+bo))/2+cs*bo*(v?1:.9),y:(v?HB+18:HB+(H-HB-cs*(N+bo))/2)+cs*bo*.95,cs:cs};var bas=L.t.y+cs*N;
    if(v){L.inf={x:16,y:bas+20,w:bo?250:170,h:H-bas-38};L.nv={x:L.inf.x+L.inf.w+14,y:bas+20,w:W-L.inf.w-46,h:Math.min(H-bas-38,224)}}else{var g=L.t.x-cs*bo;L.inf={x:22,y:HB+90,w:g-44,h:bo?240:200};var dx=L.t.x+cs*N+22;L.nv={x:dx,y:HB+52,w:W-dx-22,h:H-HB-104}}
    if(bo){var I=L.inf;L.b=v?[{k:'tir',n:'Navire',x:I.x,y:I.y+86,w:I.w,h:64},{k:'eau',n:'Eau',x:I.x,y:I.y+160,w:I.w,h:64}]:[{k:'tir',n:'Navire',x:I.x,y:I.y+104,w:I.w,h:62},{k:'eau',n:'Eau',x:I.x,y:I.y+176,w:I.w,h:62}]}return L}
  function dans(b,x,y){return !!b&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h}
  function caseA(G,N,x,y){var a=Math.floor((x-G.x)/G.cs),b=Math.floor((y-G.y)/G.cs);return a>=0&&b>=0&&a<N&&b<N?b*N+a:-1}

  /* ---------- dessin ---------- */
  function coque(g,a,b,p){g.beginPath();g.moveTo(-a,-b*.75);g.quadraticCurveTo(-a,-b,-a+b*.4,-b);g.lineTo(a-p,-b);g.quadraticCurveTo(a-p*.25,-b*.8,a,0);g.quadraticCurveTo(a-p*.25,b*.8,a-p,b);g.lineTo(-a+b*.4,b);g.quadraticCurveTo(-a,b,-a,b*.75);g.closePath()}
  function tourelle(g,x,b,d,c){g.fillStyle=c;circ(g,x,0,b*.4,c);g.fillRect(d>0?x:x-b*.95,-b*.24,b*.95,b*.16);g.fillRect(d>0?x:x-b*.95,b*.08,b*.95,b*.16)}
  /* un navire vu du dessus ; o : {ep: épave, a: transparence, teinte, bord} */
  function navire(g,x,y,len,h,cs,o){o=o||{};var l=len*cs,a=l/2-cs*.1,b=cs*(len===1?.28:len===2?.31:.35),p=Math.min(cs*.9,l*.36),C=o.ep?'#4d443f':COQ,D=o.ep?'#655a53':PONT,K=o.ep?'#2a2421':NUIT,m;g.save();g.translate(x+(h?l:cs)/2,y+(h?cs:l)/2);if(!h)g.rotate(Math.PI/2);g.globalAlpha*=o.a==null?1:o.a;
    if(o.bord){coque(g,a+cs*.09,b+cs*.09,p);g.fillStyle=o.bord;g.fill()}
    coque(g,a,b,p);g.fillStyle=o.teinte||K;g.fill();coque(g,a-cs*.05,b-cs*.05,p);g.fillStyle=o.teinte||C;g.fill();
    if(!o.teinte){if(len>6){coque(g,a*.92,b*.7,p*.85);g.fillStyle=K;g.fill();g.fillStyle='#f1ece2';for(m=-3;m<3;m++)g.fillRect(m*a*.25,-cs*.03,a*.13,cs*.06);box(g,a*.05,-b*.95,cs*.9,b*.42,cs*.05,D);for(m=0;m<3;m++){g.beginPath();var q=-a*.65+m*cs*.75;g.moveTo(q+cs*.24,b*.38);g.lineTo(q-cs*.1,b*.14);g.lineTo(q-cs*.1,b*.62);g.closePath();g.fillStyle=CO.Y;g.fill()}}
      else{coque(g,a*.84,b*.56,p*.75);g.fillStyle=D;g.fill();if(len===1)box(g,-cs*.2,-b*.42,cs*.26,b*.84,cs*.06,K);
        else{var bx=len===2?-a*.25:-a*.05;box(g,bx-cs*.27,-b*.6,cs*.5,b*1.2,cs*.07,K);box(g,bx-cs*.12,-b*.36,cs*.24,b*.72,cs*.05,o.ep?K:'#8fd0f5');if(len>2){circ(g,bx-cs*.48,0,b*.26,K);tourelle(g,-a*.62,b,-1,K)}tourelle(g,a*(len===2?.42:.45),b,1,K);if(len>4)tourelle(g,a*.45-cs*.7,b,1,K);if(len>5)tourelle(g,-a*.62+cs*.7,b,-1,K)}}}
    g.restore()}
  function goutte(g,x,y,h,l,c){g.beginPath();g.moveTo(x,y-h);g.quadraticCurveTo(x+l*1.25,y-h*.2,x+l*.8,y+l*.25);g.quadraticCurveTo(x,y+l*1.1,x-l*.8,y+l*.25);g.quadraticCurveTo(x-l*1.25,y-h*.2,x,y-h);g.fillStyle=c;g.fill()}
  function feu(g,x,y,cs,t,q){var k=1+.12*Math.sin(t*9+q);goutte(g,x,y+cs*.14,cs*.5*k,cs*.25,'#e2361b');goutte(g,x+Math.sin(t*7+q)*cs*.02,y+cs*.18,cs*.34*k,cs*.16,'#ff9a2b');goutte(g,x,y+cs*.2,cs*.17*k,cs*.08,'#ffe27a')}
  function mineD(g,x,y,z){for(var i=0;i<4;i++){g.save();g.translate(x,y);g.rotate(i*Math.PI/4);box(g,-z,-z*.14,z*2,z*.28,z*.1,CO.K);g.restore()}circ(g,x,y,z*.68,CO.K);circ(g,x,y,z*.24,'#e2361b')}
  function ile(g,G,N,P){P.il.forEach(function(c){var x=G.x+c%N*G.cs,y=G.y+Math.floor(c/N)*G.cs;box(g,x+1,y+1,G.cs-2,G.cs-2,G.cs*.28,'#e6cf94');box(g,x+G.cs*.17,y+G.cs*.17,G.cs*.66,G.cs*.66,G.cs*.24,'#4fa35c');if(c%3===0)circ(g,x+G.cs*.5,y+G.cs*.48,G.cs*.17,'#2f7a40')})}
  function mer(g,G,N,o){var cs=G.cs,S=cs*N,m=Math.max(5,cs*.16),x,y;if(o.on)box(g,G.x-m-4,G.y-m-4,S+m*2+8,S+m*2+8,m+8,'#fff');box(g,G.x-m,G.y-m+3,S+m*2,S+m*2,m+4,'rgba(20,18,16,.35)');box(g,G.x-m,G.y-m,S+m*2,S+m*2,m+4,'#141210');
    for(y=0;y<N;y++)for(x=0;x<N;x++){box(g,G.x+x*cs+1,G.y+y*cs+1,cs-2,cs-2,Math.min(6,cs*.14),(x+y)%2?MER:MER2);if(cs>24&&(x*7+y*3)%5===0){g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=2;g.lineCap='round';var q=G.x+(x+.5)*cs+Math.sin(o.t*1.2+x*2+y)*cs*.1,w=G.y+(y+.55)*cs;g.beginPath();g.moveTo(q-cs*.18,w);g.quadraticCurveTo(q-cs*.08,w-cs*.1,q,w);g.quadraticCurveTo(q+cs*.08,w+cs*.1,q+cs*.18,w);g.stroke()}}}
  /* une flotte p dans le cadre G ; nv = ses navires quand on a le droit de les voir */
  function flotte(g,s,p,G,o){var P=s.P,N=P.N,F=P.F[p],cs=G.cs,i,c,X=function(c){return G.x+(c%N+.5)*cs},Y=function(c){return G.y+(Math.floor(c/N)+.5)*cs};mer(g,G,N,{t:s.h,on:o.on});ile(g,G,N,P);
    if(!F.vif&&!o.nv)g.globalAlpha=.75;
    F.so.forEach(function(q){g.globalAlpha=.9;var x=X(q.c)-cs*1.5,y=Y(q.c)-cs*1.5;g.strokeStyle='#8df0b8';g.lineWidth=Math.max(2,cs*.07);U.rr(g,Math.max(G.x,x)+1,Math.max(G.y,y)+1,Math.min(G.x+N*cs,x+cs*3)-Math.max(G.x,x)-2,Math.min(G.y+N*cs,y+cs*3)-Math.max(G.y,y)-2,cs*.2);g.stroke();g.globalAlpha=1});
    if(o.nv)o.nv.forEach(function(n){var l=cellules(n,N),co=l.every(function(c){return F.s[c]===4});navire(g,G.x+n.x*cs,G.y+n.y*cs,n.len,n.h,cs,{ep:co,a:co?.8:1})});
    F.ep.forEach(function(n){if(!o.nv)navire(g,G.x+n.x*cs,G.y+n.y*cs,n.len,n.h,cs,{ep:1})});
    for(i=0;i<N*N;i++){c=F.s[i];if(c===1)circ(g,X(i),Y(i),cs*.15,'#fff');else if(c===3)circ(g,X(i),Y(i),cs*.07,'rgba(255,255,255,.55)');else if(c===5)mineD(g,X(i),Y(i),cs*.3);else if(c===2){if(!o.nv)box(g,X(i)-cs*.42,Y(i)-cs*.42,cs*.84,cs*.84,cs*.16,s.mot==='casse'?'#6e7a85':'#7c2214');if(s.mot==='casse')circ(g,X(i),Y(i),cs*.2,PONT);else feu(g,X(i),Y(i),cs,s.h,i)}else if(c===4&&s.mot!=='casse')feu(g,X(i),Y(i)+cs*.05,cs*.62,s.h,i)}
    F.so.forEach(function(q){circ(g,X(q.c),Y(q.c),cs*.4,'#0f3b28');big(g,q.n,X(q.c),Y(q.c),cs*.55,'#8df0b8')});
    if(F.der>=0&&s.mot!=='casse'){g.strokeStyle='#fff';g.lineWidth=2;U.rr(g,X(F.der)-cs/2+2,Y(F.der)-cs/2+2,cs-4,cs-4,Math.min(6,cs*.14));g.stroke()}g.globalAlpha=1;
    s.fx.forEach(function(f){if(f.r.to!==p)return;var x=X(f.r.c),y=Y(f.r.c),e=f.t/f.d,j,a;if(f.r.ra){for(j=0;j<3;j++){a=cl(e*1.6-j*.25);if(a>0&&a<1){g.globalAlpha=1-a;ring(g,x,y,cs*1.6*a,'#8df0b8',4)}}g.globalAlpha=1;return}
      if(!f.r.h){g.globalAlpha=1-e;ring(g,x,y,cs*(.2+.6*e),'#fff',3);for(j=0;j<7;j++){a=j*.9+f.g;circ(g,x+Math.cos(a)*cs*.6*e,y+Math.sin(a)*cs*.3*e-Math.sin(e*3.14)*cs*.7,cs*.1*(1-e*.5),'#fff')}g.globalAlpha=1;return}
      var k=f.r.nv?1.5:1;if(e<.55){a=e/.55;circ(g,x,y,cs*.95*k*Math.sqrt(a),'#e2361b');circ(g,x,y,cs*.72*k*Math.sqrt(a),'#ff9a2b');circ(g,x,y,cs*.5*k*Math.sqrt(a)*(1-a*.3),'#ffe27a')}g.globalAlpha=1-e;for(j=0;j<10;j++){a=j*.63+f.g;var d=cs*(.4+1.5*e*(.6+j%3*.3))*k;box(g,x+Math.cos(a)*d-3,y+Math.sin(a)*d+cs*e*e-3,6,6,2,j%2?'#ff9a2b':NUIT)}g.globalAlpha=1})}
  function obus(g,s,A,B){if(!s.vol)return;var r=s.vol.r,G=B(r.to);if(!G)return;var N=s.P.N,x=G.x+(r.c%N+.5)*G.cs,y=G.y+(Math.floor(r.c/N)+.5)*G.cs,e=cl(s.vol.t/s.vol.d);if(r.ra){ring(g,x,y,G.cs*1.6*(1-e)+4,'#8df0b8',4);return}var a=A(r.p,x,y);ring(g,x,y,G.cs*(.35+.5*(1-e)),'#e2361b',3);
    var ax=a[0]+(x-a[0])*e,ay=a[1]+(y-a[1])*e-Math.sin(e*Math.PI)*70,k;for(k=1;k<4;k++){var f=Math.max(0,e-k*.05);circ(g,a[0]+(x-a[0])*f,a[1]+(y-a[1])*f-Math.sin(f*Math.PI)*70,7-k*1.5,k===1?'#ff9a2b':'#ffd9a0')}circ(g,ax,ay,G.cs*.17+3,CO.K);circ(g,ax-2,ay-2,G.cs*.05+1,'#fff')}
  function btn(g,b,on,sel){box(g,b.x,b.y,b.w,b.h,12,sel?CO.Y:'#f1ece2');lab(g,b.n,b.x+b.w/2,b.y+b.h/2+1,b.k==='ok'?22:17,on?CO.K:'#a09788','center',b.w-12)}
  function cartouche(g,s,b,on){var P=s.P,F=P.F[b.p],c=COL[b.p-1],q=flot(P,b.p)/P.B,tour=s.ph==='jeu'&&P.tour===b.p,pt=s.pts&&s.j[b.p-1]&&s.pts[s.j[b.p-1].id];g.globalAlpha=F.vif?1:.45;if(on)box(g,b.x-3,b.y-3,b.w+6,b.h+6,16,'#fff');box(g,b.x,b.y,b.w,b.h,13,'#1b1815');
    var pe=b.h<70,x=b.x+14,y=b.y+(pe?20:26);circ(g,x+6,y,7,c);lab(g,nomJ(s,b.p),x+20,y+1,pe?16:18,tour?CO.Y:'#fff','left',b.w-(pt?70:46));if(pt)lab(g,'★ '+pt,b.x+b.w-12,y+1,14,CO.Y,'right');var yb=b.y+b.h-(pe?20:46);box(g,x,yb,b.w-28,pe?9:11,5,'#3a342c');if(q>0)box(g,x,yb,Math.max(10,(b.w-28)*q),pe?9:11,5,c);
    if(!pe)lab(g,F.parti?'Parti':F.vif?plur(flot(P,b.p),'case')+' à flot':'Coulé',x,b.y+b.h-18,15,'#bdb4a5','left',b.w-28);g.globalAlpha=1}
  function haut(s,g,W){var v=W<700,y=HB/2+1,i,t='',c='#3a342c',P=s.P;g.fillStyle='#141210';g.fillRect(0,0,W,HB);lab(g,s.titre,16,y,v?17:18,'#d8d0c1','left',v?130:240);
    if(s.ph==='place')t=s.fini!=null?'Prépare ta flotte · '+Math.ceil(s.fini)+' s':'Prépare ta flotte';else if(s.ph==='attend')t='On attend les autres';
    else if(s.ph==='jeu'){if(s.mot==='casse')t=s.eau?'Touche les cases d\'eau':'Touche les cases de navire';else if(s.mot==='tirs')t=s.ob?'Encore '+(s.ob-s.tirs)+' obus':plur(s.tirs,'tir');else{c=COL[P.tour-1];t=P.tour===s.me&&!s.vu?(s.radar?'Place le radar':P.r.sal?'À toi : '+P.reste+' obus':'À toi de tirer'):!P.F[s.me].vif&&!s.vu?'Tu regardes la fin':('Au tour de '+nomJ(s,P.tour)).replace('de Le ','du ')}}
    if(t){t=Q.trad(t);g.font='700 20px "Inter Tight", system-ui, sans-serif';var w=Math.min(v?236:360,g.measureText(t).width+36);box(g,W/2-w/2,9,w,HB-18,10,c);lab(g,t,W/2,y,20,P.tour===4&&c===COL[3]?CO.K:'#fff','center',w-20)}
    if(s.vies!=null){for(i=0;i<3;i++)Q.coeur(g,W-26-i*32,y-2,10,i<s.vies?CO.R:'#3a342c');if(!v)lab(g,plur(s.i,'trouvée'),W-124,y,18,'#fff','right')}
    else if(s.lim!=null)lab(g,Q.duree(Math.ceil(s.lim)),W-16,y,20,'#fff','right');
    else if(s.ph==='jeu'&&P.r.sec&&s.mot==='bat'){var k=cl(1-s.tt/P.r.sec);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,HB,W,7);g.fillStyle=k<.35?CO.R:CO.Y;g.fillRect(0,HB,W*k,7);lab(g,Math.max(0,Math.ceil(P.r.sec-s.tt))+' s',W-16,y,20,'#fff','right')}
    else if(s.L&&s.ph!=='place'){var e=enCours(s,s.L);for(i=0;i<3;i++)Q.etoile(g,W-24-(2-i)*27,HB/2,11,i<e?CO.Y:'#4a443c')}
    else if(s.salon)lab(g,'Manche '+s.sn+' / '+s.sN,W-16,y,18,'#d8d0c1','right',v?120:200)}
  /* les navires à trouver, barrés quand ils sont coulés */
  function aTrouver(g,s,b){box(g,b.x,b.y,b.w,b.h,14,'#1b1815');lab(g,'À trouver',b.x+b.w/2,b.y+24,18,'#d8d0c1','center',b.w-12);var l=s.nv.slice().sort(function(a,c){return c.len-a.len}),d=s.P.F[2].ep.map(function(n){return n.len}),mx=l[0].len,x=b.x+12,y=b.y+44,pc=Math.min(26,(b.w-24)/mx,(b.h-54)/Math.min(l.length,9)-5),co=0;
    if(b.h<330){pc=Math.min(22,(b.w-24)/mx)}l.forEach(function(n){var w=n.len*pc;if(b.w>220||b.h<330){if(x+w>b.x+b.w-10){x=b.x+12;y+=pc+7}}else x=b.x+(b.w-w)/2;if(y+pc>b.y+b.h)return;var i=d.indexOf(n.len),f=i>=0;if(f)d.splice(i,1);navire(g,x,y,n.len,true,pc,{ep:f,a:f?.45:1});if(b.w>220||b.h<330)x+=w+8;else y+=pc+6})}
  function peintPlace(s,g,W,H,L){var G=L.m,N=s.P.N,cs=G.cs,D=s.drag,u=total(s.pl),i,gh=null;mer(g,G,N,{t:s.h});ile(g,G,N,s.P);
    s.pl.forEach(function(n,i){if(D&&D.i===i&&D.bouge)return;navire(g,G.x+n.x*cs,G.y+n.y*cs,n.len,n.h,cs,{bord:s.bad&&s.bad.i===i?CO.R:s.sel===i?CO.Y:null})});
    if(D&&D.bouge&&D.c>=0)gh=D.n;else if(!D&&s.pick&&s.survol>=0&&reste(s)>=s.pick&&!s.tac)gh=place1(s,s.pick,s.ori,s.survol,0);if(gh)navire(g,G.x+gh.x*cs,G.y+gh.y*cs,gh.len,gh.h,cs,{a:.6});
    if(s.bad&&s.bad.c>=0)box(g,G.x+s.bad.c%N*cs+2,G.y+Math.floor(s.bad.c/N)*cs+2,cs-4,cs-4,5,'rgba(226,54,27,.75)');
    var p=L.p,v=L.v;box(g,p.x,p.y,p.w,p.h,14,'#1b1815');lab(g,s.msg,p.x+14,p.y+22,17,'#fff','left',p.w-110);lab(g,u+' / '+s.P.B,p.x+p.w-14,p.y+22,17,u===s.P.B?'#5fd694':CO.Y,'right');var bw=(p.w-28)/s.P.B;for(i=0;i<s.P.B;i++)box(g,p.x+14+i*bw,p.y+40,bw-2,v?9:13,2,i<u?u===s.P.B?'#1f9d5a':CO.Y:'#3a342c');
    L.it.forEach(function(t){var ok=reste(s)>=t.len,on=s.pick===t.len&&ok;box(g,t.x,t.y,t.w,t.h,9,on?'#6b5a16':'#2b2621');g.globalAlpha=ok?1:.35;navire(g,t.x+(t.w-t.len*t.pc)/2,t.y+3,t.len,true,t.pc);lab(g,NOMS[t.len]+' · '+t.len,t.x+t.w/2,t.y+t.h-(v?9:13),v?12:13,'#d8d0c1','center',t.w-8);g.globalAlpha=1});
    L.b.forEach(function(b){btn(g,b,b.k==='ann'?s.hist.length:b.k==='vid'?s.pl.length:b.k==='ok'?u===s.P.B:1,b.k==='ok'&&u===s.P.B)});
    if(D&&D.bouge&&D.c<0)navire(g,D.x-(D.h?(D.k+.5)*cs:cs/2),D.y-(D.h?cs/2:(D.k+.5)*cs),D.len,D.h,cs,{a:.85})}
  function peint(s,g,W,H,nu){g.globalAlpha=1;var L=plan(s,W,H,nu),P=s.P,N=P.N,mien=s.live&&!nu&&moiJoue(s),i,T=L.t;PP_PLATEAU.fond(g,W,H,s.c,s.h);
    if(L.pl)peintPlace(s,g,W,H,L);
    else if(s.mot==='bat'&&!nu){L.tb.forEach(function(b){cartouche(g,s,b,b.p===s.cible&&P.np>2)});flotte(g,s,s.cible,T,{on:mien,nv:s.ph==='finit'&&s.V?s.V[s.cible].nv:null});if(L.m){if(!L.v)lab(g,'Ta flotte',L.m.x+N*L.m.cs/2,L.m.y-24,18,'#fff');flotte(g,s,s.me,L.m,{nv:s.pl})}
      var I=L.inf,y;if(L.m){if(!L.v){box(g,I.x,I.y,I.w,I.h,13,'#1b1815');lab(g,plur(flot(P,s.me),'case')+' à flot',I.x+I.w/2,I.y+30,19,'#fff');lab(g,plur(s.tirs,'tir')+' · '+plur(s.bons,'touché'),I.x+I.w/2,I.y+60,16,'#bdb4a5');if(P.r.sal&&P.tour===s.me)for(i=0;i<P.r.sal;i++)circ(g,I.x+I.w/2+(i-(P.r.sal-1)/2)*30,I.y+I.h-28,10,i<P.reste?CO.Y:'#3a342c')}
        else{lab(g,'Ta flotte',I.x,I.y+18,20,'#fff','left',I.w);lab(g,plur(flot(P,s.me),'case')+' à flot',I.x,I.y+46,17,'rgba(255,255,255,.85)','left',I.w);lab(g,plur(s.tirs,'tir')+' · '+plur(s.bons,'touché'),I.x,I.y+72,17,'rgba(255,255,255,.85)','left',I.w);if(P.r.sal&&P.tour===s.me)for(i=0;i<P.r.sal;i++)circ(g,I.x+12+i*30,I.y+106,10,i<P.reste?CO.Y:'rgba(20,18,16,.4)')}}
      if(L.ra&&!s.vu)btn(g,Object.assign({n:'Radar · '+P.ra[s.me]},L.ra),P.ra[s.me]>0,s.radar);
      if(s.ph==='attend'){box(g,T.x+T.cs*N/2-150,T.y+T.cs*N/2-34,300,68,14,'#141210');lab(g,s.vu?'Les flottes se préparent':'On attend les autres',T.x+T.cs*N/2,T.y+T.cs*N/2+1,20,'#fff','center',280)}}
    else{var vu2=nu&&s.mot!=='casse'?s.V[2].nv:s.ph==='finit'&&s.mot==='tirs'?s.V[2].nv:null;flotte(g,s,2,T,{on:mien,nv:vu2});
      if(s.mot==='casse'){var F=P.F[2].s,li=[],co=[];for(i=0;i<N;i++){li.push(0);co.push(0)}F.forEach(function(v,i){if(v===2||v===4){li[Math.floor(i/N)]++;co[i%N]++}});
        for(i=0;i<N;i++){var a=li[i]===s.li[i],b=co[i]===s.co[i];lab(g,s.li[i],T.x-T.cs*.62,T.y+(i+.5)*T.cs,T.cs*.46,a?'rgba(255,255,255,.4)':'#fff');lab(g,s.co[i],T.x+(i+.5)*T.cs,T.y-T.cs*.56,T.cs*.46,b?'rgba(255,255,255,.4)':'#fff')}
        for(var k in s.note)if(!F[k])circ(g,T.x+(k%N+.5)*T.cs,T.y+(Math.floor(k/N)+.5)*T.cs,T.cs*.12,'rgba(255,255,255,.75)')}
      if(!nu){aTrouver(g,s,L.nv);var J=L.inf;if(s.mot==='tirs'){box(g,J.x,J.y,J.w,Math.min(J.h,200),14,'#1b1815');lab(g,s.ob?'Il reste':'Déjà',J.x+J.w/2,J.y+32,19,'#d8d0c1');big(g,s.ob?s.ob-s.tirs:s.tirs,J.x+J.w/2,J.y+92,80,CO.Y);lab(g,s.ob?'obus':s.tirs>1?'tirs':'tir',J.x+J.w/2,J.y+150,19,'#d8d0c1')}
        else{box(g,J.x,J.y,J.w,L.v?74:92,14,'#1b1815');lab(g,s.err>1?'erreurs':'erreur',J.x+J.w/2,J.y+(L.v?56:72),17,'#d8d0c1');big(g,s.err,J.x+J.w/2,J.y+(L.v?28:38),L.v?36:46,s.err?CO.Y:'#fff');L.b.forEach(function(b){btn(g,b,1,(b.k==='eau')===!!s.eau)})}}}
    /* la case visée */
    if(mien&&T){var c=s.vis>=0?s.vis:s.kb?s.cur:-1;if(c>=0&&!P.F[s.mot==='bat'?s.cible:2].s[c]){var X=T.x+(c%N+.5)*T.cs,Y=T.y+(Math.floor(c/N)+.5)*T.cs,z=T.cs*(s.radar?1.5:.5)-2;g.strokeStyle=s.radar?'#8df0b8':CO.Y;g.lineWidth=4;U.rr(g,X-z,Y-z,z*2,z*2,6);g.stroke();if(!s.radar){box(g,X-2,Y-T.cs*.22,4,T.cs*.44,2,CO.Y);box(g,X-T.cs*.22,Y-2,T.cs*.44,4,2,CO.Y)}}}
    if(!L.pl)obus(g,s,function(p,x,y){if(nu||s.mot!=='bat')return [W/2,H+30];if(p===s.me&&L.m)return [L.m.x+N*L.m.cs/2,L.m.y+N*L.m.cs/2];var b=L.tb.filter(function(b){return b.p===p})[0];return p===s.cible?[T.x+N*T.cs/2,T.y+N*T.cs/2]:b?[b.x+b.w/2,b.y+b.h/2]:[x,-30]},function(p){return s.mot!=='bat'||nu?p===2?T:null:p===s.cible?T:p===s.me?L.m:null});
    if(nu)return;haut(s,g,W);
    s.mots.forEach(function(m){var a=cl(m.t*4);g.globalAlpha=a;g.font='700 22px "Inter Tight", system-ui, sans-serif';var t=Q.trad(m.s),w=Math.min(W-30,g.measureText(t).width+44),y=HB+30;box(g,W/2-w/2,y-22,w,44,11,'rgba(20,18,16,.94)');lab(g,t,W/2,y+1,22,'#fff','center',w-24);g.globalAlpha=1});
    if(s.ph==='finit'&&!s.clos&&s.t>.6){var ga=P.fin&&P.fin.w===s.me&&!s.vu,t,sb='';if(s.mot==='casse')t=s.perdu?'Perdu':'Bravo !';else if(s.mot==='tirs')t=s.perdu?'Plus d\'obus':'Flotte coulée !';else{t=ga?'Tu gagnes !':P.fin?nomJ(s,P.fin.w)+' gagne !':'Ta flotte est coulée';sb=s.salon?'Manche '+s.sn+' / '+s.sN:''}Q.bande(g,W,H,cl((s.t-.6)/.22),ga||s.mot!=='bat'&&!s.perdu?CO.G:CO.K,t,sb,'#fff',false)}
    if(s.ph==='carte')Q.annonce(g,W,H,{t:s.t,ct:s.ct,c:s.c,titre:s.titre,regle:s.regle,motif:function(g){for(var i=0;i<9;i++){var f=(s.t*(.1+i%4*.03)+i*.37)%1;navire(g,f*(W+240)-200,(i*97+30)%H,2+i%4,true,30,{teinte:'rgba(255,255,255,.12)'})}}})}

  /* ---------- étoiles ---------- */
  function etoiles(s,L){if(L.t==='casse')return s.err>2?1:3-Math.min(1,s.err);if(L.t==='tirs'){if(s.perdu)return 0;var r=L.ob-s.tirs;return r>=L.l3?3:r>=L.l2?2:1}if(!s.P.fin||s.P.fin.w!==1)return 0;var f=flot(s.P,1);return f>=L.l3?3:f>=L.l2?2:1}
  function enCours(s,L){if(L.t==='casse')return etoiles(s,L);var r=L.t==='tirs'?L.ob-s.tirs:flot(s.P,1);return r>=L.l3?3:r>=L.l2?2:1}

  /* ---------- lancer, finir ---------- */
  var S=null,HO=null,CC=null,A;
  function taille(C){var v=Q.droit(),W=v?540:960,H=v?900:540;if(C.W!==W||C.H!==H){C.W=W;C.H=H;C.cv.width=W;C.cv.height=H}}
  function touches(C){var m=S&&S.mot;C.keysText(m==='casse'?'Clique où tu es sûr qu\'il y a un navire · clic droit : note de l\'eau · touche un nombre pour remplir sa ligne d\'eau':m==='tirs'?'Clique ou touche une case pour tirer · clavier : <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> puis <kbd>Espace</kbd>':'Glisse un navire pour le déplacer, touche-le pour le tourner (<kbd>R</kbd>), sors-le de la mer pour l\'enlever · ensuite, touche la mer ennemie pour tirer')}
  function part(C,mk,fin){CC=C;A.lance(C,function(){S=mk();S.fin=fin;taille(C);touches(C)})}
  function mkNiveau(L){var b={titre:L.boss?L.rob:'Niveau '+(L.i+1),c:L.c,L:L};return L.t==='casse'?mkCasse([L.g],b):L.t==='tirs'?mkTirs(L.r,Object.assign({ob:L.ob},b)):mkBat(L.r,robots(L.r.np||2,L.f,L.rob),b)}
  function bilan(s){var p=s.tirs?Math.round(s.bons/s.tirs*100):0;return s.mot==='bat'?[[s.tirs,s.tirs>1?'tirs':'tir'],[p+' %','précision'],[flot(s.P,1),'à flot']]:s.mot==='tirs'?[[s.tirs,s.tirs>1?'tirs':'tir']]:[[s.err,s.err>1?'erreurs':'erreur']]}
  function jouer(C,n){var L=niveau(n);part(C,function(){return mkNiveau(L)},function(s){A.finNiveau(C,n,etoiles(s,L),Q.stats(bilan(s)),L.t==='tirs'?'Tire une case sur deux : un navire de deux cases ne peut pas passer entre':'Mélange petits et gros navires, les petits sont plus longs à trouver')})}
  function fond(){return WO[Math.floor(Math.random()*WO.length)]}
  var pr=0,JEU={bot:{N:10},b3:{N:10,np:4},grand:{N:14},salve:{N:10,sal:3},eclair:{N:10,sec:6}},VIEUX=['easy','normal','hard','exp'];
  function vics(C,k){var v=C.best('v-'+k+'-'+DIF[A.diff()].id);return v?plur(v,'victoire'):''}
  function bataille(C,k,titre){var D=DIF[A.diff()],M=fond(),cle='v-'+k+'-'+D.id;part(C,function(){var r=Object.assign({},JEU[k]);if(k!=='bot')r.prem=pr++%2+1;return mkBat(r,robots(r.np||2,D.f,Q.BOT[A.diff()]),{titre:titre,c:M.c})},function(s){var ok=!!s.P.fin&&s.P.fin.w===1,v=(C.best(cle)||0)+(ok?1:0),nb=0,l=bilan(s);
      if(ok){C.win();C.best(cle,v);Q.gagne([3,6,9,14][A.diff()],'victoire à la Bataille navale');if(k==='bot')nb=C.best('tirs2-10-2-'+VIEUX[A.diff()],s.tirs,true)}
      A.ecran(C,ok?'Tu gagnes !':'Ta flotte est coulée',(k==='bot'&&ok?Q.record(nb,plur(C.best('tirs2-10-2-'+VIEUX[A.diff()]),'tir')):'')+Q.stats([[v,'victoire'+(v>1?'s':'')+' en '+D.n]].concat(l))+A.liens(),'Rejouer',null,ok)})}
  function rapide(C,k){bataille(C,k,k==='b3'?'Contre 3 robots':'Contre '+Q.BOT[A.diff()])}
  function serie(){var k=['k1','k2','k3','k4'][A.diff()];return U.mel(Math.random,PP_NAVALE[k])}
  function mini(C,k){var D=DIF[A.diff()],M=fond();if(k==='casse'){part(C,function(){return mkCasse(serie(),{titre:'La flotte cachée',vies:3,c:M.c})},function(s){var b=C.best('casse-'+D.id,s.i),r=C.best('casse-'+D.id)||0;if(b&&s.i)Q.gagne(3+A.diff()*2,'record à la Bataille navale');if(s.i>=4)C.win();A.ecran(C,plur(s.i,'flotte trouvée','').replace(/^([2-9]|\d\d+) flotte trouvée$/,'$1 flottes trouvées'),Q.record(b&&s.i,r)+A.liens(),'Rejouer',null,s.i>0)});return}
    if(k==='tirs'){part(C,function(){return mkTirs({N:[8,10,12,14][A.diff()]},{titre:'Tireur d\'élite',c:M.c})},function(s){var b=C.best('tirs-'+D.id,s.tirs,true);if(b)Q.gagne(4+A.diff()*2,'record à la Bataille navale');C.win();A.ecran(C,'Flotte coulée en '+plur(s.tirs,'tir'),Q.record(b,plur(C.best('tirs-'+D.id),'tir'))+A.liens(),'Rejouer',null,true)});return}
    bataille(C,k,k==='salve'?'La salve':'Tir rapide')}

  /* ---------- démonstrations : on voit la flotte et les obus qui tombent ---------- */
  function film(q,x){var i=film.i=(film.i||0)+1,s,M=q==='niveau'?WO[niveau(x).w]:q==='mini'?WO[{casse:5,tirs:0,salve:3,eclair:6}[x]||0]:WO[(Math.floor(Math.min(NB-1,A.etoiles().length)/PM)+i-1)%WO.length],fini=0,L=q==='niveau'&&niveau(x);
    if(L&&L.t==='casse'||q==='mini'&&x==='casse')s=mkCasse([L?L.g:un(Math.random,PP_NAVALE.k2)],{c:M.c});else{s=mkTirs({N:L?Math.min(12,L.r.N):[10,8,10][i%3],il:L?L.r.il:i%3===2?12:0},{c:M.c});for(var k=0;k<(q==='menu'?14:8);k++){var r=resout(s.P,s.V,robot(s.P,.9));if(r&&!r.mort)applique(s.P,r)}}
    s.j[0].bot=.8;s.live=false;s.ph='jeu';s.vit=x==='eclair'?2.2:x==='salve'?1.7:1.1;s.fin=function(){fini=1};if(s.mot==='casse')s.vit=.7;return {s:s,pas:function(dt){pas(s,dt);return fini||s.h>60},peint:function(g){peint(s,g,960,540,1)}}}

  /* ---------- salon : chaque joueur envoie sa flotte au chef, qui valide les tirs et les montre à tous ---------- */
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={normal:['Classique','Touché, tu rejoues. Le dernier à flot gagne',SV+'<path class="w" d="M4 13h40c6 0 12 4 16 7-4 3-10 6-16 6H8z"/><path class="a" d="M18 6h12v7H18z"/></svg>'],salve:['La salve','Trois obus par tour, touché ou pas',SV+'<circle class="b" cx="12" cy="17" r="8"/><circle class="b" cx="32" cy="17" r="8"/><circle class="b" cx="52" cy="17" r="8"/></svg>'],
      mines:['Les mines','Tire sur une mine et tu passes ton tour',SV+'<path class="a" d="M30 1h4v32h-4zM16 15h32v4H16zM20 4l25 23-3 3L17 7zM42 4l3 3-25 23-3-3z"/><circle class="a" cx="32" cy="17" r="10"/></svg>'],radar:['Radars et îles','Deux radars chacun, et des îles dans la mer',SV+'<path class="s c" d="M14 28a18 18 0 0 1 36 0M22 28a10 10 0 0 1 20 0"/><circle class="d" cx="32" cy="27" r="4"/></svg>']},RM={normal:{},salve:{sal:3},mines:{mi:7},radar:{ra:2,il:12}};
  function hote(C,R){HO={R:R,n:0,pts:{},noms:{}};hoteManche(C)}
  function hoteManche(C){var h=HO,l=net.players.slice(0,4);h.n++;if(l.length<2){HO=null;A.attente(C);PP.toast('Il faut être au moins 2','warn');return}h.ids=l.map(function(p){return p.id});h.ids.forEach(function(i,k){if(h.pts[i]==null)h.pts[i]=0;h.noms[i]=l[k].name});
    h.r=Object.assign({},RM[h.R.m],{N:h.R.T,np:h.ids.length,prem:(h.n-1)%h.ids.length+1});if(h.r.il)h.r.il=Math.round(h.r.N*1.2);var il=iles(h.r.N,h.r.il||0,Math.random);h.P=neufP(h.r,il);h.V=[null];h.ph='place';h.k=0;h.t0=PP.temps()+(h.n===1?92e3:62e3);net.all({t:'nv-go',n:h.n,N:h.R.N,m:h.R.m,T:h.R.T,il:il,ids:h.ids,noms:h.noms,pts:h.pts,pr:h.r.prem,w:Math.floor(Math.random()*WO.length)})}
  function la(i){return net.slot(i)>=0}
  function hoteFlotte(p,l){var h=HO;if(h.V[p])return;l=Array.isArray(l)?l.slice(0,60).map(function(s){return {len:s.len|0,x:s.x|0,y:s.y|0,h:!!s.h}}):null;if(!valide(h.P.N,l,h.P.il))l=hasardF(h.P.N,h.P.il);h.V[p]=verite(h.P,l,mines(h.P.N,l,h.P.il,h.r.mi));net.all({t:'nv-pr',n:h.n,p:p})}
  function hoteCoup(m){var h=HO,r=resout(h.P,h.V,m);if(!r)return;applique(h.P,r);h.k++;h.tt=PP.temps()+900;gagneM(h);net.all({t:'nv-r',n:h.n,k:h.k,r:r,pts:h.pts})}
  function gagneM(h){if(h.P.fin&&h.ph==='jeu'){if(h.P.fin.w)h.pts[h.ids[h.P.fin.w-1]]++;h.ph='w';h.t1=PP.temps()+5600}}
  function hotePas(C){var h=HO,now=PP.temps();if(!h||!net.isHost)return;var n=h.ids.filter(la).length,i;
    if(h.ph==='place'||h.ph==='jeu')h.ids.forEach(function(id,k){if(!la(id)&&h.P.F[k+1].vif){if(!h.V[k+1])h.V[k+1]=verite(h.P,hasardF(h.P.N,h.P.il),[]);quitte(h.P,k+1);if(h.P.fin&&h.ph==='place')h.ph='jeu';gagneM(h);net.all({t:'nv-t',n:h.n,p:k+1,pts:h.pts})}});
    if(h.ph==='place'){if(now>h.t0)for(i=1;i<=h.P.np;i++)if(!h.V[i])hoteFlotte(i,null);for(i=1;i<=h.P.np;i++)if(!h.V[i])return;h.ph='jeu';h.tt=now+1500;net.all({t:'nv-deb',n:h.n});return}
    if(h.ph==='jeu'){if(now-h.tt>(h.r.sec?h.r.sec*1000:45000))hoteCoup(robot(h.P,.3))}
    else if(h.ph==='w'&&now>=h.t1){if(h.n<h.R.N&&n>=2){hoteManche(C);return}h.ph='fin';net.all({t:'nv-fin',pts:h.pts,noms:h.noms})}}
  function recoit(C,m,from){CC=C;var h=HO,s=S;if(net.isHost&&h&&m.n===h.n){var p=h.ids.indexOf(from)+1;if(m.t==='nv-flo'&&h.ph==='place'&&p)hoteFlotte(p,m.l);if(m.t==='nv-v'&&h.ph==='jeu'&&p===h.P.tour&&m.k===h.k)hoteCoup({to:m.to|0,c:m.c|0,ra:m.ra?1:0})}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='nv-go'&&MOD[m.m]&&m.ids&&BUD[m.T]){var i=m.ids.indexOf(net.me.id),r=Object.assign({},RM[m.m],{N:m.T,np:m.ids.length,prem:m.pr});S=s=partie({salon:1,r:r,titre:MOD[m.m][0],c:WO[m.w%WO.length].c,sn:m.n,sN:m.N,pts:m.pts,ct:m.n===1?3:2,me:i<0?1:i+1,vu:i<0,nk:0,j:m.ids.map(function(i){return {id:i,n:m.noms[i]}}),fini:m.n===1?86:57});
      s.P=neufP(r,m.il);s.cible=i<0?1:i?1:2;s.regle=i<0?'Tu regardes la partie, 4 joueurs au plus':regleT(r);if(i>=0)chantier(s,hasardF(r.N,m.il));taille(C);touches(C);A.vue().classList.add('sr-non');A.mancheSalon(C);return}
    if(!s||!s.salon||m.n!==s.sn&&m.t!=='nv-fin')return;
    if(m.t==='nv-deb'){s.ph='jeu';s.t=0;s.tt=0;s.drag=null;garde(s);bruit(s,'go');dit(s,s.P.tour===s.me&&!s.vu?'À toi de tirer !':nomJ(s,s.P.tour)+' commence',1.6)}
    if(m.t==='nv-r'){s.att=0;s.nk=m.k;s.pts2=m.pts;s.file.push(m.r)}
    if(m.t==='nv-t'){if(s.vol)arrive(s);while(s.file.length)applique(s.P,s.file.shift());quitte(s.P,m.p);s.pts2=m.pts;s.att=0;s.tt=0;garde(s);dit(s,s.j[m.p-1].n+' est parti');if(s.P.fin){s.ph='finit';s.t=0}}
    if(m.t==='nv-fin'){HO=null;S=null;var me=net.me.id,l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]],ga=!ega&&l[0]===me;if(ga)C.win();if(net.isHost){var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      A.attente(C,ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l[0]]+' gagne la partie !',PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:plur(m.pts[i],'manche')}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit')}}

  /* ---------- souris, doigt, clavier ---------- */
  function sourisPlace(s,L,t,x,y,tac){var G=L.m,N=s.P.N,c=caseA(G,N,x,y),D=s.drag,i;s.survol=c;s.tac=tac;
    if(t==='down'){for(i=0;i<L.b.length;i++)if(dans(L.b[i],x,y)){bouton(s,L.b[i].k);return}
      for(i=0;i<L.it.length;i++)if(dans(L.it[i],x,y)){var n=L.it[i].len;if(reste(s)<n){refus(s,reste(s)?'Il ne reste que '+plur(reste(s),'case'):'Budget utilisé : enlève un navire avant');return}s.pick=n;s.sel=-1;s.drag={len:n,h:s.ori,k:0,i:-1,x0:x,y0:y,x:x,y:y,c:-1};s.msg='Touche la mer pour poser ce navire';bruit(s,'ui');return}
      if(c<0){s.sel=-1;return}
      for(i=0;i<s.pl.length;i++){var k=cellules(s.pl[i],N).indexOf(c);if(k>=0){s.sel=i;s.drag={len:s.pl[i].len,h:s.pl[i].h,k:k,i:i,x0:x,y0:y,x:x,y:y,c:c,n:s.pl[i]};return}}
      s.sel=-1;if(s.pick&&reste(s)>=s.pick){n=place1(s,s.pick,s.ori,c,0);if(!n){refus(s,'Pas la place, les navires ne se touchent pas',{c:c});return}memo(s);s.pl.push(n);bruit(s,'pickup');apresPose(s)}else if(!reste(s))refus(s,'Budget utilisé : enlève un navire avant');else refus(s,'Choisis d\'abord un navire');return}
    if(!D)return;
    if(t==='move'){D.x=x;D.y=y;if(Math.hypot(x-D.x0,y-D.y0)>9)D.bouge=1;D.c=c;D.n=c>=0?place1(s,D.len,D.h,c,D.k,D.i<0?undefined:D.i):null;return}
    if(t==='up'){s.drag=null;if(!D.bouge){if(D.i>=0)tourne(s,D.i);return}if(D.c<0){if(D.i>=0){memo(s);s.pl.splice(D.i,1);s.sel=-1;bruit(s,'tick');apresPose(s)}return}if(!D.n){refus(s,'Pas la place, les navires ne se touchent pas',{c:D.c});return}memo(s);if(D.i>=0)s.pl[D.i]=D.n;else{s.pl.push(D.n);s.sel=s.pl.length-1}bruit(s,'pickup');if(D.i<0)apresPose(s)}}
  function tire(s,c){var to=s.mot==='bat'?s.cible:2;if(!moiJoue(s)||c<0)return;if(s.radar&&s.P.ra[s.me]>0){s.radar=0;joue(s,{to:to,c:c,ra:1});return}if(!s.P.F[to].vif)return;if(s.P.F[to].s[c]){return}joue(s,{to:to,c:c})}
  function noteEau(s,c){if(c<0||s.P.F[2].s[c])return;if(s.note[c])delete s.note[c];else s.note[c]=1;bruit(s,'ui')}
  /* toucher un nombre : les cases inconnues de la ligne ou de la colonne deviennent de l'eau */
  function rang(s,L,x,y){var T=L.t,N=s.P.N,i=Math.floor((x-T.x)/T.cs),j=Math.floor((y-T.y)/T.cs),l=[],k;if(i<0&&i>=-1&&j>=0&&j<N)for(k=0;k<N;k++)l.push(j*N+k);else if(j<0&&j>=-1&&i>=0&&i<N)for(k=0;k<N;k++)l.push(k*N+i);if(!l.length)return false;l.forEach(function(c){if(!s.P.F[2].s[c])s.note[c]=1});bruit(s,'ui');return true}
  A=Q({id:'navale',nom:'Bataille navale',px:'nv',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:3,
    cartes:[{k:'bot',n:'Contre le robot',d:'La vraie bataille, sur une mer de 10 sur 10',ico:Q.ICO.bot},{k:'b3',n:'Contre 3 robots',d:'Quatre flottes, choisis qui tu vises',ico:'<svg class="ic-nv" viewBox="0 0 32 28" aria-hidden="true"><path class="b" d="M3 6h15l5 3-3 4H5z"/><path class="b" style="animation-delay:-.6s" d="M9 18h15l5 3-3 4H11z"/></svg>'},{k:'grand',n:'La grande mer',d:'Contre le robot, 14 sur 14',ico:'<svg class="ic-nv" viewBox="0 0 32 28" aria-hidden="true"><g class="b"><path d="M2 14h20c4 0 6 2 8 4-2 3-5 5-8 5H5z"/><path d="M9 7h8v7H9z"/><path d="M12 3h2v5h-2z"/></g></svg>'}],
    recs:function(C){var o={},b=C.best('tirs2-10-2-'+VIEUX[A.diff()]);['bot','b3','grand'].forEach(function(k){o[k]=vics(C,k)||(k==='bot'?'Face à '+Q.BOT[A.diff()]:'')});if(b)o.bot='Record : '+plur(b,'tir');return o},
    titre:'Mini-jeux',minis:[{k:'casse',n:'La flotte cachée',d:'Trouve les navires grâce aux nombres du bord'},{k:'tirs',n:'Tireur d\'élite',d:'Coule la flotte avec le moins d\'obus possible'},{k:'salve',n:'La salve',d:'Trois obus par tour, touché ou pas'},{k:'eclair',n:'Tir rapide',d:'6 secondes pour tirer, pas une de plus'}],
    rec:function(C,k){var D=DIF[A.diff()].id,b;if(k==='casse'){b=C.best('casse-'+D);return b?'Record : '+plur(b,'trouvée'):'3 vies'}if(k==='tirs'){b=C.best('tirs-'+D);return b?'Record : '+plur(b,'tir'):'Pas encore joué'}return vics(C,k)||'Pas encore gagné'},
    film:film,jouer:jouer,rapide:rapide,mini:mini,vide:function(){S=null;HO=null;var v=A&&A.vue();if(v)v.classList.remove('sr-non')},recoit:recoit,
    regle:'<p>Tu as un nombre de cases à répartir entre tes navires : un énorme cuirassé ou plein de petites vedettes. Ils ne se touchent jamais, même en diagonale. Ensuite, chacun tire à son tour : touché, tu rejoues ; raté, la main passe. Le dernier avec un navire à flot gagne.</p><p>Dans la flotte cachée, les nombres disent combien de cases de navire il y a dans chaque ligne et chaque colonne. Il y a toujours une seule solution, sans jamais deviner.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Bataille navale. On joue de 2 à 4.</p>',
    salon:{titre:'Bataille navale entre potes',modes:MOD,opts:[{k:'T',l:'Mer',v:[[8,'8 × 8'],[10,'10 × 10'],[12,'12 × 12'],[14,'14 × 14']]},{k:'N',l:'Manches',v:[[1,'1'],[2,'2'],[3,'3'],[5,'5']]}],reg:{m:'normal',T:10,N:1},lance:hote}});
  A.def({
    mouse:function(C,t,x,y,e){var s=S,L,i,c;if(!C.running||!s||!s.P)return;var tac=e&&e.pointerType==='touch';if(s.ph==='carte'){if(t==='down'&&!s.salon&&s.t>.4)s.ct=Math.min(s.ct,s.t+.18);return}L=plan(s,C.W,C.H);
      if(s.ph==='place'){sourisPlace(s,L,t,x,y,tac);return}if(!L.t)return;c=caseA(L.t,s.P.N,x,y);
      if(t==='move'){s.kb=0;s.vis=tac?-1:c;return}if(t!=='down')return;
      if(L.tb)for(i=0;i<L.tb.length;i++)if(dans(L.tb[i],x,y)){if(s.P.F[L.tb[i].p].vif||s.vu){s.cible=L.tb[i].p;bruit(s,'ui')}return}
      if(L.ra&&dans(L.ra,x,y)&&!s.vu){if(s.P.ra[s.me]>0){s.radar=s.radar?0:1;bruit(s,'ui')}return}
      if(s.mot==='casse'&&s.ph==='jeu'){for(i=0;i<L.b.length;i++)if(dans(L.b[i],x,y)){s.eau=L.b[i].k==='eau';bruit(s,'ui');return}if(c<0){rang(s,L,x,y);return}if(s.eau||e&&e.button===2){noteEau(s,c);return}}
      if(e&&e.button)return;tire(s,c)},
    key:function(C,c,on,e){var s=S,N;if(!on||!C.running||!s||e&&(e.ctrlKey||e.metaKey))return;var ok=c==='Space'||c==='Enter'||c==='NumpadEnter';if(s.ph==='carte'){if(ok&&!s.salon&&s.t>.3)s.ct=Math.min(s.ct,s.t+.18);return}N=s.P.N;
      if(s.ph==='place'){if(c==='KeyR'){if(s.drag){s.drag.h=!s.drag.h;s.drag.n=s.drag.c>=0?place1(s,s.drag.len,s.drag.h,s.drag.c,s.drag.k,s.drag.i<0?undefined:s.drag.i):null}else bouton(s,'rot')}else if(c==='Backspace')bouton(s,'ann');else if(c==='Delete'&&s.pl[s.sel]){memo(s);s.pl.splice(s.sel,1);s.sel=-1;apresPose(s)}else if(ok)pret(s);return}
      if(s.vu)return;if(c==='KeyT'&&s.P.r.ra&&s.P.ra[s.me]>0){s.radar=s.radar?0:1;return}if(c==='Tab'||c==='KeyC'){var l=vifs(s.P).filter(function(p){return p!==s.me});if(l.length)s.cible=l[(l.indexOf(s.cible)+1)%l.length];return}
      var dx=c==='ArrowLeft'||c==='KeyA'?-1:c==='ArrowRight'||c==='KeyD'?1:0,dy=c==='ArrowUp'||c==='KeyW'?-1:c==='ArrowDown'||c==='KeyS'?1:0;if(dx||dy){if(s.cur<0)s.cur=Math.floor(N/2)*N+Math.floor(N/2);else s.cur=((Math.floor(s.cur/N)+dy+N)%N)*N+(s.cur%N+dx+N)%N;s.kb=1;s.vis=-1;return}
      if(s.mot==='casse'&&(c==='KeyE'||c==='KeyX')&&s.cur>=0){noteEau(s,s.cur);return}if(ok&&s.cur>=0){s.kb=1;tire(s,s.cur)}},
    step:function(C,dt){if(S){taille(C);pas(S,dt);if(S&&S.salon&&S.ph==='finit'&&S.pts2)S.pts=S.pts2}if(HO)hotePas(C)},
    draw:function(C){if(A.panneau==='menu'||A.panneau==='niveaux')return;if(S)peint(S,C.g,C.W,C.H);else PP_PLATEAU.fond(C.g,C.W,C.H,'#1b1815',0)}});
  /* moyenne d'obus d'un très bon tireur, et batailles entre robots (pour régler les niveaux) */
  function mesure(N,k,f){var t=0,i;for(i=0;i<k;i++){var s=mkTirs({N:N},{}),n=0;while(!s.P.fin&&n<400){applique(s.P,resout(s.P,s.V,robot(s.P,f==null?1:f)));n++}t+=n}return t/k}
  function duel(r,fa,fb,k){var v=0,fl=[],i;for(i=0;i<k;i++){var s=mkBat(Object.assign({},r),robots(r.np||2,fb),{}),n=0;while(!s.P.fin&&n++<3000){var m=robot(s.P,s.P.tour===1?fa:fb);applique(s.P,resout(s.P,s.V,m))}if(s.P.fin&&s.P.fin.w===1){v++;fl.push(flot(s.P,1))}}fl.sort(function(a,b){return a-b});return {v:v/k,flot:fl.filter(function(x,i){return i%Math.ceil(fl.length/8)===0}).join(' ')}}
  PP.navale={etat:function(){return S},hote:function(){return HO},niveau:niveau,mkBat:mkBat,mkTirs:mkTirs,mkCasse:mkCasse,mkNiveau:mkNiveau,film:film,peint:peint,pas:pas,plan:plan,resout:resout,applique:applique,robot:robot,mesure:mesure,duel:duel,WO:WO,NB:NB,A:A,px:'nv'};
})();

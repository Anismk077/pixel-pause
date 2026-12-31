/* Pixel Pause — Sudoku (refait le 31/12/2026). Déroulé, panneau et salon : logique.js ; menu et parcours : grilles.js.
   Une grille s : n × n (4, 6 ou 9), sol = la solution, g = ce qui est écrit, fix = chiffre donné, no = notes (un bit par chiffre), zo = numéro de zone de chaque case.
   Règles en plus : diag (les deux diagonales), irr (zones tordues), pair (cases vertes = chiffres pairs), som (groupes en pointillés avec leur somme). */
(function(){
  'use strict';
  var X=PP_LOGIQUE,T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,cl=U.cl,net=PP.net,ID='mjsudoku',PM=12;
  var DIF=T.dif([{t:'Beaucoup de chiffres donnés',tr:36,cle:'facile'},{t:'Le classique, un peu plus vide',tr:45,cle:'solo'},{t:'Peu de chiffres, il faut chercher',tr:51,cle:'dur'},{t:'Presque vide, pour les champions',tr:56,cle:'exp',fort:1}]);
  var WO=[{n:'L\'école',c:'#2b6fb8',s:'ville',t:'De petites grilles de 4 chiffres pour apprendre',r:{n:4}},
    {n:'Le jardin',c:'#2c8f56',s:'foret',t:'Nouveau : 6 chiffres, et des carrés allongés',r:{n:6}},
    {n:'Le large',c:'#1c7f96',s:'mer',t:'Nouveau : la vraie grille de 9 chiffres',r:{n:9}},
    {n:'La colline',c:'#7a8a2c',s:'champi',t:'Nouveau : les cases rondes cachent un chiffre pair',r:{n:9,pair:1}},
    {n:'Le désert',c:'#b8690c',s:'desert',t:'Nouveau : les deux diagonales comptent aussi',r:{n:9,diag:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tu ne vois que la ligne, la colonne et le carré de ta case',r:{n:9,nuit:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : le temps est compté',r:{n:9,temps:1}},
    {n:'La fabrique',c:'#5b6270',s:'usine',t:'Nouveau : les carrés sont tout tordus',r:{n:9,irr:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : des groupes avec leur total',r:{n:9,som:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Toutes les règles, sur des grilles presque vides',r:null}],NB=WO.length*PM;
  var REG={x:'Chaque ligne, colonne et carré contient chaque chiffre une seule fois',pair:'Une case ronde contient toujours un chiffre pair',diag:'Les deux diagonales contiennent aussi chaque chiffre une fois',nuit:'Le reste de la grille est dans le noir',temps:'Finis la grille avant la fin du temps',irr:'Chaque zone de couleur contient chaque chiffre une fois',som:'Le petit nombre est le total des cases du groupe'},
    NOM={x:'La grille',pair:'Chiffres pairs',diag:'Diagonales',nuit:'Dans le noir',temps:'Contre la montre',irr:'Zones tordues',som:'Les sommes'},CLE=['irr','som','diag','nuit','pair','temps'];
  function cleR(r){return CLE.filter(function(k){return r[k]})[0]||'x'}

  /* ---------- fabriquer une grille ---------- */
  function bits(m){var n=0;while(m){m&=m-1;n++}return n}
  function val(m){return Math.round(Math.log(m)/Math.LN2)+1}
  function carres(n){var bw=n===4?2:3,bh=n===9?3:2,l=[];for(var i=0;i<n*n;i++)l.push(Math.floor(((i/n)|0)/bh)*(n/bw)+Math.floor(i%n/bw));return l}
  function cote(n,i){var l=[],x=i%n;if(x)l.push(i-1);if(x<n-1)l.push(i+1);if(i>=n)l.push(i-n);if(i<n*n-n)l.push(i+n);return l}
  function tient(z,n,k){var l=[],i;for(i=0;i<n*n;i++)if(z[i]===k)l.push(i);var vu={},p=[l[0]],c=0;vu[l[0]]=1;while(p.length){i=p.pop();c++;cote(n,i).forEach(function(j){if(z[j]===k&&!vu[j]){vu[j]=1;p.push(j)}})}return c===l.length}
  function tordre(n,rnd,q){var z=carres(n),g=0;while(q>0&&g++<900){var a=Math.floor(rnd()*n*n),v=cote(n,a),b=v[Math.floor(rnd()*v.length)],A=z[a],B=z[b];if(A===B)continue;var l=[];for(var i=0;i<n*n;i++)if(z[i]===B&&i!==b&&cote(n,i).some(function(j){return z[j]===A&&j!==a}))l.push(i);if(!l.length)continue;i=l[Math.floor(rnd()*l.length)];z[a]=B;z[i]=A;if(tient(z,n,A)&&tient(z,n,B))q--;else{z[a]=A;z[i]=B}}return z}
  /* les groupes de cases où chaque chiffre va une fois, et les voisines de chaque case */
  function unites(s){var n=s.n,u=[],i,j;for(i=0;i<n;i++){var a=[],b=[],c=[];for(j=0;j<n;j++){a.push(i*n+j);b.push(j*n+i)}for(j=0;j<n*n;j++)if(s.zo[j]===i)c.push(j);u.push(a,b,c)}if(s.r.diag){a=[];b=[];for(i=0;i<n;i++){a.push(i*n+i);b.push(i*n+n-1-i)}u.push(a,b)}
    s.un=u;s.vo=[];for(i=0;i<n*n;i++){var v={};u.forEach(function(q){if(q.indexOf(i)>=0)q.forEach(function(j){if(j!==i)v[j]=1})});s.vo.push(Object.keys(v).map(Number))}}
  function cand(s,g,i){var m=s.tous,j,l=s.vo[i];for(j=0;j<l.length;j++)if(g[l[j]])m&=~(1<<g[l[j]]-1);if(s.pa&&s.pa[i])m&=s.pairs;
    if(s.gr&&s.gr[i]!=null){var G=s.ca[s.gr[i]],r=G.t,k=0;G.l.forEach(function(q){if(g[q]){r-=g[q];m&=~(1<<g[q]-1)}else k++});for(var v=1;v<=s.n;v++){if(!(m&1<<v-1))continue;var x=r-v,o=k-1;if(o===0?x!==0:x<o*(o+1)/2||x>o*s.n-o*(o-1)/2)m&=~(1<<v-1)}}return m}
  /* remplir au hasard (rnd) ou compter les solutions (max) : toujours la case qui a le moins de choix */
  function cherche(s,g,rnd,max,lim){var n=0,c={n:lim};(function f(){if(c.n--<0)return true;var b=-1,bm=0,bn=99,i;for(i=0;i<g.length;i++)if(!g[i]){var m=cand(s,g,i),k=bits(m);if(!k)return false;if(k<bn){bn=k;b=i;bm=m;if(k===1)break}}if(b<0)return ++n>=max;var l=[];for(i=1;i<=s.n;i++)if(bm&1<<i-1)l.push(i);if(rnd)l=U.mel(rnd,l);for(i=0;i<l.length;i++){g[b]=l[i];if(f())return true}g[b]=0;return false})();return c.n<0?-1:n}
  /* finir avec les deux règles simples (une case à un seul choix, un chiffre à une seule place) : rend l'ordre des cases, ou null */
  function logique(s,g0){var g=g0.slice(),o=[],i,ch=true;while(ch){ch=false;for(i=0;i<g.length;i++)if(!g[i]){var m=cand(s,g,i);if(!m)return null;if(!(m&m-1)){g[i]=val(m);o.push(i);ch=true}}if(ch)continue;
      for(var u=0;u<s.un.length&&!ch;u++){var l=s.un[u],un=0,pl=0;for(i=0;i<l.length;i++)if(!g[l[i]]){m=cand(s,g,l[i]);pl|=un&m;un|=m}un&=~pl;if(un)for(i=0;i<l.length;i++)if(!g[l[i]]){m=cand(s,g,l[i])&un;if(m){g[l[i]]=val(m&-m);o.push(l[i]);ch=true;break}}}}
    return {o:o,fini:g.every(function(v){return v})}}
  function groupes(s,rnd){var N=s.n*s.n,i;s.gr=[];s.ca=[];for(i=0;i<N;i++)s.gr.push(null);U.mel(rnd,s.gr.map(function(q,i){return i})).forEach(function(i){if(s.gr[i]!=null)return;var l=[i],t=2+Math.floor(rnd()*2.3);while(l.length<t){var v=[];l.forEach(function(q){cote(s.n,q).forEach(function(j){if(s.gr[j]==null&&l.indexOf(j)<0&&l.every(function(x){return s.sol[x]!==s.sol[j]}))v.push(j)})});if(!v.length)break;l.push(v[Math.floor(rnd()*v.length)])}if(l.length<2)return;var k=s.ca.length;l.sort(function(a,b){return a-b});s.ca.push({l:l,t:l.reduce(function(a,q){return a+s.sol[q]},0)});l.forEach(function(q){s.gr[q]=k})})}
  /* r.tr = cases à vider, r.fort = il peut falloir plus que les règles simples */
  function grille(r,rnd){rnd=rnd||Math.random;var n=r.n,N=n*n,s=X.plateau(r,{n:n,tous:(1<<n)-1,pairs:0,no:[],a:[],own:[]}),i,g,k=0;for(i=2;i<=n;i+=2)s.pairs|=1<<i-1;
    do{s.zo=r.irr?tordre(n,rnd,k>12?4:n*2):carres(n);unites(s);g=[];for(i=0;i<N;i++)g.push(0)}while(cherche(s,g,rnd,1,1500)!==1&&k++<60);
    s.sol=g.slice();if(r.pair){s.pa=s.sol.map(function(v){return v%2===0&&rnd()<.62?1:0})}if(r.som)groupes(s,rnd);
    var tr=0;U.mel(rnd,g.map(function(v,i){return i})).forEach(function(i){if(tr>=r.tr)return;var v=g[i],ok;g[i]=0;ok=logique(s,g);ok=!!(ok&&ok.fini);if(!ok&&r.fort&&tr>N*.45)ok=cherche(s,g.slice(),null,2,260)===1;if(ok)tr++;else g[i]=v});
    s.g=g;s.fix=g.map(function(v){return v?1:0});var lo=logique(s,g);s.ordre=lo?lo.o:[];for(i=0;i<N;i++)if(!g[i]&&s.ordre.indexOf(i)<0)s.ordre.push(i);s.vide=N-s.fix.reduce(function(a,b){return a+b},0);for(i=0;i<N;i++){s.no.push(0);s.a.push(-9);s.own.push(null)}s.sel=g.indexOf(0);if(s.sel<0)s.sel=0;return s}
  function reste(s){var n=0;for(var i=0;i<s.g.length;i++)if(!s.g[i])n++;return n}
  function nbV(s,v){var n=0;s.g.forEach(function(q){if(q===v)n++});return n}

  /* ---------- jouer ---------- */
  function ecrit(s,i,v){s.g[i]=v;s.a[i]=s.t;s.no[i]=0;s.vo[i].forEach(function(j){s.no[j]&=~(1<<v-1)});
    /* une ligne, une colonne ou un carré fini s'allume */
    s.un.forEach(function(u){if(u.indexOf(i)>=0&&u.every(function(j){return s.g[j]}))u.forEach(function(j){s.bri=s.bri||{};s.bri[j]=s.t+Math.abs(j%s.n-i%s.n)*.03+Math.abs(((j/s.n)|0)-((i/s.n)|0))*.03})});if(s.ecl||!reste(s))X.finit(s,true)}
  function rate(s,i,v){s.mau={i:i,v:v,t:0}}
  function met(p,s,v){var i=s.sel;if(s.fini||s.fix[i]||s.g[i]||!(v>=1&&v<=s.n))return;
    if(s.nt&&!p.tt&&!p.ecl){s.no[i]^=1<<v-1;Q.son(700,900,.04,.07,'square');return}
    if(p.partage){X.envoie(p,[i,v]);return}
    var ok=v===s.sol[i];if(p.tt){var q=p.tt;if(q.pause)return;q.pause=.5;if(ok){q.sc[q.tour]++;s.own[i]=q.tour;ecrit(s,i,v);T.bruit(p,'mange');if(s.fini)q.fini=1}else{rate(s,i,v);T.bruit(p,'rate')}q.tour=1-q.tour;return}
    if(ok){ecrit(s,i,v);if(!s.bot){p.combo=(p.combo||0)+1;T.bruit(p,s.fini?'or':'parfait')}}
    else{rate(s,i,v);if(!s.bot){p.combo=0;T.bruit(p,'rate')}if(p.ecl){p.t+=3;T.secoue(p,6);T.dit(p,'3 secondes de moins','#ff8a6a');return}X.faute(p,s)}}
  function tourBot(p,s){var i,l;if(p.rnd()>p.tt.bot){l=[];for(i=0;i<s.g.length;i++)if(!s.g[i])l.push(i);s.sel=l[Math.floor(p.rnd()*l.length)];met(p,s,s.sol[s.sel]%s.n+1);return}l=logique(s,s.g);i=l&&l.o.length?l.o[0]:s.g.indexOf(0);s.sel=i;met(p,s,s.sol[i])}
  /* chiffre éclair : une seule case à remplir */
  function eclair(d,rnd){for(var k=0;k<40;k++){var s=grille({n:d?9:6,tr:0},rnd),i,l=U.mel(rnd,s.g.map(function(v,i){return i})),vid=[[8,14],[30,38],[38,46],[44,50]][d],n=vid[0]+Math.floor(rnd()*(vid[1]-vid[0]));for(i=0;i<n;i++)s.g[l[i]]=0;var c=l.slice(0,n).filter(function(i){var m=cand(s,s.g,i);return !(m&m-1)});if(!c.length)continue;s.sel=c[0];s.fix=s.g.map(function(v,i){return i===c[0]?0:1});s.ecl=1;s.ordre=[c[0]];return s}return s}

  /* ---------- dessin ---------- */
  var ZC=['#f7d9c4','#cfe3f6','#d6eecb','#f8e7a8','#e4d3f3','#c9ece6','#f6ccd6','#e3ddc9','#d3d9ea'];
  function cadre(s,z){var cs=Math.floor(Math.min(z.w-12,z.h-12)/s.n*2)/2;return {cs:cs,x:z.x+(z.w-cs*s.n)/2,y:z.y+(z.h-cs*s.n)/2}}
  function dessine(g,s,z,p,o){var K=cadre(s,z),c=K.cs,n=s.n,i,sx=s.sel%n,sy=(s.sel/n)|0,act=!o.nu&&!o.petit&&!s.fini,sv=act?s.g[s.sel]:0,nuit=s.r.nuit&&!s.fini&&!o.petit;
    if(o&&o.petit)box(g,K.x-6,K.y-6,c*n+12,c*n+12,10,'#1b1815');else PP_MATIERE.cadre(g,K.x-13,K.y-13,c*n+26,c*n+26,14,'#1b1815');
    for(i=0;i<n*n;i++){var a=i%n,b=(i/n)|0,x=K.x+a*c,y=K.y+b*c,mx=x+c/2,my=y+c/2,vu=a===sx||b===sy||s.zo[i]===s.zo[s.sel],v=s.g[i];
      g.fillStyle=s.r.irr?ZC[s.zo[i]%9]:'#f4ecda';g.fillRect(x,y,c,c);
      if(s.r.diag&&(a===b||a+b===n-1)){g.fillStyle='rgba(233,140,40,.28)';g.fillRect(x,y,c,c)}
      if(p.partage||p.tt){if(s.own[i]!=null){g.globalAlpha=.3;g.fillStyle=p.own[s.own[i]]||'#888';g.fillRect(x,y,c,c);g.globalAlpha=1}}
      if(s.pa&&s.pa[i])U.circ(g,mx,my,c*.42,'rgba(60,160,90,.3)');
      if(act&&vu&&i!==s.sel){g.fillStyle='rgba(47,111,184,.13)';g.fillRect(x,y,c,c)}
      if(act&&sv&&v===sv){g.fillStyle='rgba(243,190,20,.45)';g.fillRect(x,y,c,c)}
      if(act&&i===s.sel&&!(p.salon&&p.moi<0)){g.fillStyle=s.nt?'#bfe0ef':CO.Y;g.fillRect(x,y,c,c)}
      if(s.bri&&s.bri[i]!=null){var q=(s.t-s.bri[i])/.5;if(q>0&&q<1){g.globalAlpha=(1-q)*.75;g.fillStyle='#5fcf80';g.fillRect(x,y,c,c);g.globalAlpha=1}}
      if(v){var k=cl((s.t-s.a[i])/.2);big(g,v,mx,my,c*.62*(k<1?.5+.5*U.bo(k):1),s.fix[i]?'#1b1815':'#1f5fae')}
      else if(s.no[i]&&!o.petit){for(k=1;k<=n;k++)if(s.no[i]&1<<k-1)lab(g,k,x+c*(.2+.3*((k-1)%3)),y+c*(.24+.27*Math.floor((k-1)/3)),Math.max(9,c*.23),'#5b6f88')}
      if(s.mau&&s.mau.i===i&&s.mau.t<.9){q=s.mau.t;g.fillStyle='#e2361b';g.globalAlpha=cl((.9-q)*4);g.fillRect(x,y,c,c);big(g,s.mau.v,mx+Math.sin(q*50)*5*cl(1-q*2),my,c*.62,'#fff');g.globalAlpha=1}
      if(nuit&&!vu){g.fillStyle='rgba(20,18,44,.95)';g.fillRect(x,y,c,c)}}
    /* les traits : fins entre les cases, épais entre les zones */
    var f=Math.max(.7,c*.02),e=Math.max(1.5,c*.075);g.fillStyle='rgba(27,24,21,.45)';for(i=1;i<n;i++){g.fillRect(K.x+i*c-f/2,K.y,f,c*n);g.fillRect(K.x,K.y+i*c-f/2,c*n,f)}g.fillStyle='#1b1815';
    for(i=0;i<n*n;i++){a=i%n;b=(i/n)|0;x=K.x+a*c;y=K.y+b*c;if(a<n-1&&s.zo[i]!==s.zo[i+1])g.fillRect(x+c-e/2,y-e/2,e,c+e);if(b<n-1&&s.zo[i]!==s.zo[i+n])g.fillRect(x-e/2,y+c-e/2,c+e,e)}
    if(s.ca&&!o.petit){g.lineWidth=Math.max(1.200,c*.03);g.setLineDash([c*.09,c*.06]);g.strokeStyle='#8a2f6a';s.ca.forEach(function(G){var d=c*.07;G.l.forEach(function(i){var a=i%n,b=(i/n)|0,x=K.x+a*c,y=K.y+b*c,k=s.gr[i],L=!(a&&s.gr[i-1]===k),R=!(a<n-1&&s.gr[i+1]===k),H=!(b&&s.gr[i-n]===k),B=!(b<n-1&&s.gr[i+n]===k),x0=x+(L?d:0),x1=x+c-(R?d:0),y0=y+(H?d:0),y1=y+c-(B?d:0);g.beginPath();if(L){g.moveTo(x0,y0);g.lineTo(x0,y1)}if(R){g.moveTo(x1,y0);g.lineTo(x1,y1)}if(H){g.moveTo(x0,y0);g.lineTo(x1,y0)}if(B){g.moveTo(x0,y1);g.lineTo(x1,y1)}g.stroke()});
        i=G.l[0];if(nuit&&!(i%n===sx||((i/n)|0)===sy||s.zo[i]===s.zo[s.sel]))return;x=K.x+(i%n)*c;y=K.y+((i/n)|0)*c;var w=c*(G.t>9?.34:.22);g.fillStyle='#f4ecda';g.fillRect(x+c*.05,y+c*.04,w,c*.25);lab(g,G.t,x+c*.07,y+c*.17,c*.24,'#8a2f6a','left')});g.setLineDash([])}
    if(s.ecl&&!s.fini&&!o.petit){x=K.x+sx*c;y=K.y+sy*c;q=4+Math.sin(p.h*7)*2;g.strokeStyle='#e2361b';g.lineWidth=5;g.strokeRect(x-q/2,y-q/2,c+q,c+q)}}

  var MO={pan:230,bravo:'Grille finie !',rv:function(b){return b.v||2},
    pas:function(s,dt){if(s.fini)s.t+=dt;if(s.mau)s.mau.t+=dt},
    bot:function(s,dt,p){var b=s.bot,i;if(p.tt)return;s.bt=(s.bt==null?b.s*.8:s.bt)-dt;i=s.ordre[0];if(s.bt<b.s*.4&&i!=null&&!s.g[i])s.sel=i;if(s.bt>0)return;s.bt=b.s*(.6+p.rnd()*.8);while(s.ordre.length&&s.g[s.ordre[0]])s.ordre.shift();i=s.ordre[0];if(i==null)return;if(b.e&&p.rnd()<b.e){s.bt=b.s*3;return}s.sel=i;met(p,s,s.sol[i])},
    prog:function(s){return 1-reste(s)/Math.max(1,s.vide)},dessine:dessine,
    infos:function(s,p){if(p.tt)return [['Cases',reste(s)]];if(p.ecl)return [['Trouvées',p.score],['Record',p.rec||'—']];var l=[];if(s.r.tmax){var x=s.r.tmax-s.t;l.push(['Reste',Q.duree(Math.max(0,Math.ceil(x))),x<21])}else l.push(['Temps',Q.duree(s.t)]);l.push(['Cases',reste(s)]);return l},
    tete:function(s){return Math.floor(MO.prog(s)*100)+' %'},
    outils:function(s,p,v){var n=s.n,l=[],i,H=Q.droit(),nt=!p.tt&&!p.ecl;for(i=1;i<=n;i++){var r=n-nbV(s,i);l.push({k:i,t:i,gros:1,s:p.ecl?null:r,non:!p.ecl&&r<=0})}var co=H?n===9?5:n===6?6:4:n===4?2:3;
      if(nt)l.push({k:'n',t:'Notes',on:!!s.nt,large:H?n===9?1:n/2:co});if(nt&&(H||n!==9))l.push({k:'e',t:'Effacer',large:H?n===9?5:n/2:co,non:!s.no[s.sel]});
      return {co:co,h:n===9?52:n===6?56:66,hv:n===9?68:76,v:n===9?nt?3:2:nt?2:1,l:l}},
    outil:function(p,s,k){if(k==='n'){s.nt=!s.nt;PP.sfx.play('ui')}else if(k==='e'){s.no[s.sel]=0;PP.sfx.play('ui')}else met(p,s,k)},
    geste:function(p,s,t,x,y,z){if(t!=='down'||p.ecl||s.bot||p.salon&&p.moi<0)return;var K=cadre(s,z),a=Math.floor((x-K.x)/K.cs),b=Math.floor((y-K.y)/K.cs);if(a<0||b<0||a>=s.n||b>=s.n)return;s.sel=b*s.n+a;Q.son(480,480,.025,.05,'square')},
    cle:function(p,s,c){var m=/^(?:Digit|Numpad)([0-9])$/.exec(c),n=s.n,d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[c];if(d&&!p.ecl){s.sel=(((s.sel/n)|0)+d[1]+n)%n*n+(s.sel%n+d[0]+n)%n;return}if(!X.libre(p,s))return;if(m&&+m[1])met(p,s,+m[1]);else if(c==='KeyN'||c==='Space')MO.outil(p,s,'n');else if(c==='Backspace'||c==='Delete'||m)s.no[s.sel]=0},
    tourBot:tourBot,
    partage:{act:function(p,i,a){var s=p.to[0],c=a[1],v=a[2];if(!(c>=0&&c<s.g.length)||s.g[c]||!(v>0&&v<=s.n))return;if(v===s.sol[c]){p.sc[i]++;s.own[c]=i;ecrit(s,c,v);T.bruit(p,'mange')}else{p.sc[i]=Math.max(0,p.sc[i]-1);p.gl[i]=3;s.ra=(s.ra||0)+1;p.derR=[s.ra,i,c,v];if(i===p.moi)rate(s,c,v)}},
      photo:function(p){return {o:p.to[0].own.map(function(v){return v==null?'-':v}).join(''),r:p.derR||null}},
      lit:function(p,x){var s=p.to[0];for(var i=0;i<s.g.length;i++)if(x.o[i]!=='-'&&!s.g[i]){s.own[i]=+x.o[i];ecrit(s,i,s.sol[i])}if(x.r&&x.r[0]!==s.ra){s.ra=x.r[0];if(x.r[1]===p.moi){rate(s,x.r[2],x.r[3]);Q.son(260,70,.4,.2,'sawtooth')}}}}};

  /* ---------- niveaux ---------- */
  function regles(w,j){return Object.assign({},WO[w].r||[{n:9,irr:1,pair:1},{n:9,diag:1,nuit:1},{n:9,som:1,pair:1},{n:9,irr:1,temps:1},{n:9,diag:1,pair:1},{n:9,som:1,nuit:1},{n:9,irr:1,diag:1},{n:9,som:1,temps:1},{n:9,irr:1,nuit:1},{n:9,som:1,diag:1}][j])}
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],L={i:n,w:w,c:M.c},j=i<5?i:i-1,d=n/(NB-1),r;
    if(X.boss(i)){var z=i===11?1:0,s=w<1?z?6:4:w<3?6:w<6?z?9:6:9;r={n:s,pen:5,tr:s===4?z?9:8:s===6?15+Math.round(d*4)+z:26+Math.round(d*12)+z*3};if(w>3&&z&&w!==6)r[['diag','diag','','irr','som','irr'][w-4]||'diag']=1;L.boss=1;L.rob=Q.ROB[w];L.bot={s:(s===9?9-d*4:s===6?7.5-d*3:6)-z*.4,e:.12-d*.1};L.r=r;L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Remplis la grille avant le robot';L.e=['Gagne le duel','Gagne avec une erreur au plus','Gagne sans erreur'];return L}
    r=w>3&&(i===3||i===8)?Object.assign({},WO[2+(w*3+i)%(w-2)].r):regles(w,j);
    r.tr=r.n===4?5+Math.round(j*.55):r.n===6?12+Math.round(j*.95):Math.round(w===9?48+j*.8:24+(w-2)*2.6+j*1.2);if(r.n===9&&(w===9&&j>3)&&!r.irr)r.fort=1;
    if(r.temps)r.tmax=Math.round((r.tr*(w===9?14:11.5-j*.25)+60)/30)*30;
    var k=cleR(r);L.r=r;L.n=NOM[k];L.but=r.temps?'Remplis '+r.tr+' cases en '+Q.duree(r.tmax):'Remplis les '+r.tr+' cases vides';L.e=['Finis la grille','Finis avec une erreur au plus','Finis sans erreur'];return L}

  /* ---------- les parties ---------- */
  var MI={eclair:['Chiffre éclair','#b8690c'],diag:['Diagonales','#a5301c'],irr:['Zones tordues','#5b6270'],som:['Les sommes','#7a3fb0']},film={},A;
  function best(k){return PP.store('ag-mjsudoku-'+k)}
  function rs(k){var v=best(k);return v?X.temps(v):''}
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],s,z,rnd=Math.random;function B(s,b){if(!live)s.bot=b||{s:.9};return s}
    if(q==='niveau'){s=grille(x.r,PP_REFLEX.rng(x.i*977+5));if(x.boss){z=grille(x.r,PP_REFLEX.rng(x.i*977+5));z.bot=x.bot;z.nom=x.rob;return X.mk(MO,{regle:'Remplis ta grille avant lui. Une erreur te bloque 5 secondes'},[B(s,{s:2}),z])}return X.mk(MO,{regle:REG[cleR(x.r)]},[B(s)])}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];return X.mk(MO,{c:M.c},[B(grille(Object.assign({},M.r||{irr:1},{n:9,tr:44},M.r&&M.r.nuit?{nuit:0}:0),rnd),{s:.75})])}
    if(q==='mini'){var o={c:MI[x][1],titre:MI[x][0]};if(x==='eclair')return X.mk(MO,Object.assign(o,{regle:'Trouve le chiffre de la case rouge, une erreur coûte 3 secondes',ecl:1,tmax:60,unite:'chiffre',unites:'chiffres',rec:best('eclair-'+D.id)||'',suite:function(){return eclair(d,Math.random)}}),[B(eclair(d,rnd),{s:1.4})]);
      var r={n:9,tr:[30,38,45,52][d]};r[x]=1;return X.mk(MO,Object.assign(o,{regle:REG[x],rec:rs(x+'-'+D.id)}),[B(grille(r,rnd),{s:.8})])}
    var c=WO[Math.floor(Math.random()*WO.length)].c;
    if(x==='grille')return X.mk(MO,{c:c,titre:'La grille',regle:REG.x,rec:rs(D.cle)},[grille({n:9,tr:D.tr,fort:D.fort})]);
    if(x==='petite')return X.mk(MO,{c:c,titre:'Petite grille',regle:'Six chiffres seulement, le plus vite possible',rec:rs('petite-'+D.id)},[grille({n:6,tr:[14,17,19,22][d]})]);
    if(x==='bot'){var sd=Math.floor(Math.random()*1e9),g={n:d?9:6,tr:[16,30,38,46][d],pen:5};s=grille(g,PP_REFLEX.rng(sd));z=grille(g,PP_REFLEX.rng(sd));z.nom=Q.BOT[d];z.bot={s:[9,8,6.5,4.6][d],e:[.12,.08,.04,.01][d]};return X.mk(MO,{c:D.c,titre:Q.BOT[d],regle:'Remplis ta grille avant lui. Une erreur te bloque 5 secondes'},[s,z])}
    return X.mk(MO,{c:c,titre:'2 joueurs',regle:'Un chiffre chacun son tour, un point s\'il est bon',tt:{n:['Joueur 1','Joueur 2'],sc:[0,0],tour:0,bot:null}},[grille({n:d?9:6,tr:[17,31,41,47][d]})])}
  function bilan(C,p,q,k){var d=A.diff(),D=DIF[d],s=p.to[0],r,v;
    if(p.tt)return {t:p.eg?'Égalité !':p.tt.n[p.tt.sc[0]>p.tt.sc[1]?0:1]+' gagne !',h:Q.stats([[p.tt.sc[0],'joueur 1'],[p.tt.sc[1],'joueur 2']]),b:'Revanche',ok:!p.eg};
    if(k==='bot'){v=T.victoire(C,k,D,d,p.ok,'Sudoku');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[s.err,s.err>1?'erreurs':'erreur'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    if(k==='eclair'){r=X.record(C,'eclair-'+D.id,p.score,false,String);if(p.score)Q.gagne(Math.min(12,Math.ceil(p.score/3)),'Chiffre éclair');return {t:p.score+' '+(p.score>1?p.unites:p.unite)+' !',h:r.h,ok:r.nb,v:p.score>=10}}
    if(!p.ok)return {t:'Perdu',h:Q.stats([[Math.floor(MO.prog(s)*100)+' %','de la grille'],[Q.duree(s.t),'temps']]),ok:false};
    v=Math.max(1,Math.round(s.t));r=X.record(C,k==='grille'?D.cle:k+'-'+D.id,v,true,X.temps);Q.gagne(k==='petite'?[1,2,3,4][d]:[4,7,11,16][d],'grille finie au Sudoku');return {t:'Grille finie !',h:Q.stats([[X.temps(v),'temps'],[s.err,s.err>1?'erreurs':'erreur']])+r.h,ok:true,v:true}}
  function ic(h){return '<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  function carre(x,y,w,i){return '<g class="l" style="--i:'+i+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" rx="1.200"/></g>'}
  var ICO={grille:ic([0,1,2,3,4,5,6,7,8].map(function(i){return carre(3.500+i%3*8.600,1+Math.floor(i/3)*8.900,7.400,i*3%5)}).join('')),petite:ic([0,1,2,3].map(function(i){return carre(5+i%2*11.500,3+Math.floor(i/2)*11.500,10,i)}).join(''))};
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  function sal(m){var R=m.R,g={n:9,tr:[24,33,41,48][R.d],pen:4};if(R.m==='petite'){g.n=6;g.tr=[13,16,19,21][R.d]}if(R.m==='tordue')g.irr=1;if(R.m==='commune')g.pen=3;return X.mk(MO,{regle:R.m==='commune'?'Un bon chiffre, un point. Une erreur te bloque 3 secondes':'Le premier qui remplit la grille gagne. Une erreur te bloque 4 secondes'},[grille(g,PP_REFLEX.rng(m.g))])}
  A=X.jeu({id:ID,nom:'Sudoku',px:'su',M:MO,dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:90,avanceN:60,
    cartes:[{k:'grille',n:'La grille',d:'9 chiffres, contre le temps',ico:ICO.grille},{k:'petite',n:'Petite grille',d:'6 chiffres, pour une pause',ico:ICO.petite},{k:'bot',n:'Contre le robot',d:'La même grille, le plus rapide gagne',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Un chiffre chacun son tour',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,D=DIF[d],r=rs(D.cle),q=rs('petite-'+D.id);return {grille:r?'Record : '+r:'',petite:q?'Record : '+q:'',bot:T.vic(C,'bot',D)||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'eclair',n:MI.eclair[0],d:'Le bon chiffre, le plus vite possible, 60 secondes'},{k:'diag',n:MI.diag[0],d:'Les deux diagonales comptent aussi'},{k:'irr',n:MI.irr[0],d:'Des zones de toutes les formes'},{k:'som',n:MI.som[0],d:'Chaque groupe donne son total'}],
    rec:function(C,k){var v=best(k+'-'+DIF[A?A.diff():0].id);return v?'Record : '+(k==='eclair'?v:X.temps(v)):'Pas encore joué'},
    regle:'<p>Remplis la grille : chaque ligne, chaque colonne et chaque carré contient tous les chiffres, une seule fois chacun. Choisis une case, puis un chiffre. Le petit nombre sous un chiffre dit combien il en reste à placer.</p><p>Pas sûr ? Le bouton Notes écrit de petits chiffres dans la case. Au bout de 3 erreurs, la partie est perdue.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Sudoku. On joue de 2 à 8, chacun sa grille ou tous sur la même.</p>',
    fait:fait,bilan:bilan,stats:function(p){var s=p.to[0];return [[s.err,s.err>1?'erreurs':'erreur'],[Q.duree(s.t),'temps']]},
    touches:function(p){return p.ecl?'<kbd>1</kbd> à <kbd>9</kbd>, ou les boutons':'Choisis une case, puis un chiffre · clavier : flèches, <kbd>1</kbd> à <kbd>9</kbd>, <kbd>N</kbd> pour les notes'},
    salon:{titre:'Sudoku entre potes',modes:{course:['La course','La même grille chacun chez soi, le premier qui finit gagne',SV+'<path class="a" d="M4 6h44v8H4z"/><path class="c" d="M4 20h30v8H4z"/></svg>'],commune:['Même grille','Tous ensemble : un bon chiffre, un point',SV+'<path class="a" d="M10 3h14v14H10z"/><path class="c" d="M25 3h14v14H25zM10 18h14v14H10z"/><path class="b d" d="M40 18h14v14H40z"/></svg>'],petite:['Petite grille','La course avec 6 chiffres, plus rapide',SV+'<path class="a" d="M18 3h13v13H18zM33 18h13v13H33z"/><path class="c" d="M33 3h13v13H33zM18 18h13v13H18z"/></svg>'],tordue:['Zones tordues','La course, avec des zones de toutes les formes',SV+'<path class="a" d="M10 4h22v10H22v16H10z"/><path class="b" d="M34 4h20v26H26V18h8z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'d',l:'Grille',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'course',N:1,d:0}},
    sm:X.salon(MO,{fait:sal,commun:function(R){return R.m==='commune'},score:function(){return false}})});
  Object.assign(PP[ID],{grille:grille,logique:logique,cherche:cherche,eclair:eclair});
})();

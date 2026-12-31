/* Pixel Pause — Démineur (refait le 31/12/2026). Déroulé, panneau et salon : logique.js ; menu et parcours : grilles.js.
   Les grilles sont vérifiées par un petit solveur : on peut toujours les finir sans deviner.
   Une grille s : w × h cases, m = mine, k = 2 si la case est une caisse (sa mine compte double), ro = rocher, v = chiffre, q = chiffre gelé (« ? »),
   o = ouverte, f = drapeau, x = mine trouvée ou sautée, et = étoile à atteindre, a = moment d'ouverture (pour l'animation), own = qui a ouvert (grille partagée). */
(function(){
  'use strict';
  var X=PP_LOGIQUE,T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,ID='mines',PM=12;
  var NC=['','#2465b8','#1b7f4c','#cf2f16','#6a3bb0','#a35a00','#0b7a84','#1b1815','#6b6257'];
  var DIF=T.dif([{t:'Une petite grille de 12 × 8, 12 mines',g:{w:12,h:8,m:12},s:1.5},{t:'16 × 10 cases, 26 mines',g:{w:16,h:10,m:26},s:1.05},{t:'18 × 12 cases, 45 mines',g:{w:18,h:12,m:45},s:.8},{t:'20 × 13 cases, 58 mines',g:{w:20,h:13,m:58},s:.58}]);
  var WO=[{n:'La pelouse',c:'#2c8f56',s:'foret',t:'Un chiffre dit combien de mines touchent la case',r:{}},
    {n:'La carrière',c:'#8a5a3c',s:'desert',t:'Nouveau : des rochers coupent la grille',r:{ro:1}},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : ouvre les étoiles, pas besoin de vider la grille',r:{et:3}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tu ne vois les chiffres que près de ta lampe',r:{nuit:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : certains chiffres sont gelés, tu ne peux pas les lire',r:{q:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : le temps est compté',r:{temps:1}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : une caisse cache deux mines, ou rien',r:{k:1}},
    {n:'Les champignons',c:'#8a4a78',s:'champi',t:'Nouveau : les chiffres regardent en croix, à deux cases',r:{croix:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : un seul cœur',r:{vies:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Toutes les surprises, sur de grandes grilles',r:null}],NB=WO.length*PM;
  var REG={x:'Ouvre toutes les cases sans mine',ro:'Les rochers ne cachent rien, passe autour',et:'Ouvre toutes les étoiles, tu peux laisser le reste',nuit:'Les chiffres se cachent loin de ta lampe',q:'Un « ? » est un chiffre gelé, aide-toi des autres',temps:'Ouvre toutes les cases avant la fin du temps',k:'Une caisse cache deux mines, ou rien du tout',croix:'Les chiffres comptent en croix, jusqu\'à deux cases',vies:'Une seule mine et c\'est perdu'},
    NOM={x:'Le nettoyage',ro:'Entre les rochers',et:'Les étoiles',nuit:'Dans le noir',q:'Chiffres gelés',temps:'Contre la montre',k:'Les caisses',croix:'En croix',vies:'Un seul cœur'};
  function cleR(r){return ['croix','k','nuit','q','et','temps','vies','ro'].filter(function(k){return r[k]&&(k!=='vies'||r.vies===1)})[0]||'x'}

  /* ---------- la grille et son solveur ---------- */
  var DC=[[1,0],[2,0],[-1,0],[-2,0],[0,1],[0,2],[0,-1],[0,-2]],D8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  function vois(s){var l=[],D=s.r.croix?DC:D8;for(var i=0;i<s.N;i++){var x=i%s.w,y=(i/s.w)|0,o=[];if(!s.ro[i])D.forEach(function(d){var a=x+d[0],b=y+d[1];if(a>=0&&b>=0&&a<s.w&&b<s.h&&!s.ro[b*s.w+a])o.push(b*s.w+a)});l.push(o)}return l}
  function zeros(n){var a=[];while(n--)a.push(0);return a}
  function chiffres(s){for(var i=0;i<s.N;i++){var n=0;s.nb[i].forEach(function(j){if(s.m[j])n+=s.k[j]});s.v[i]=n}}
  /* e[i] : 0 inconnue, 1 ouverte, 2 mine sûre. Rend les cases sûres et les mines qu'on peut déduire tout de suite */
  function deduis(s,e){var S={},M={},C=[],par={},i,tot=0;
    for(i=0;i<s.N;i++){if(s.m[i])tot+=s.k[i];if(e[i]!==1||s.q[i])continue;var l=[],n=s.v[i];s.nb[i].forEach(function(j){if(e[j]===2)n-=s.k[j];else if(!e[j])l.push(j)});if(l.length){var c={l:l,n:n};C.push(c);l.forEach(function(j){(par[j]=par[j]||[]).push(c)})}}
    function regle(l,n){var w=0;l.forEach(function(j){w+=s.k[j]});l.forEach(function(j){if(s.k[j]>n)S[j]=1;else if(w-s.k[j]<n)M[j]=1})}
    C.forEach(function(c){regle(c.l,c.n)});var out=function(){return {s:Object.keys(S).map(Number),m:Object.keys(M).map(Number)}},r=out();if(r.s.length||r.m.length)return r;
    C.forEach(function(a){var vu=[];a.l.forEach(function(j){par[j].forEach(function(b){if(b===a||vu.indexOf(b)>=0||b.l.length<=a.l.length)return;vu.push(b);if(a.l.every(function(x){return b.l.indexOf(x)>=0}))regle(b.l.filter(function(x){return a.l.indexOf(x)<0}),b.n-a.n)})})});
    r=out();if(r.s.length||r.m.length)return r;
    var res=[];for(i=0;i<s.N;i++){if(e[i]===2)tot-=s.k[i];else if(!e[i]&&!s.ro[i])res.push(i)}if(res.length)regle(res,tot);return out()}
  function inonde(s,o,i,f){var p=[[i,0]],n=0;while(p.length){var c=p.shift();if(o[c[0]]===1)continue;o[c[0]]=1;n++;f&&f(c[0],c[1]);if(!s.v[c[0]]&&!s.q[c[0]])s.nb[c[0]].forEach(function(j){if(!o[j]&&!s.ro[j])p.push([j,c[1]+1])})}return n}
  function resous(s){var e=zeros(s.N),ordre=[],i,n=0;inonde(s,e,s.dep);while(n++<900){var d=deduis(s,e);if(!d.s.length&&!d.m.length)break;d.m.forEach(function(j){if(!e[j])e[j]=2});d.s.forEach(function(j){if(!e[j]){ordre.push(j);inonde(s,e,j)}})}
    var ok=true;for(i=0;i<s.N;i++)if(!s.ro[i]&&!s.m[i]&&e[i]!==1)ok=false;return {ok:ok,e:e,ordre:ordre}}
  function grille(r,rnd){rnd=rnd||Math.random;var N=r.w*r.h,s=X.plateau(r,{w:r.w,h:r.h,N:N,m:zeros(N),k:zeros(N).map(function(){return 1}),ro:zeros(N),v:zeros(N),q:zeros(N),o:zeros(N),f:zeros(N),x:zeros(N),a:zeros(N),et:zeros(N)}),i,j,g=0;
    function hz(n){return Math.floor(rnd()*n)}
    s.dep=(1+hz(Math.max(1,r.h-2)))*r.w+1+hz(Math.max(1,r.w-2));
    function proche(i,d){return Math.max(Math.abs(i%s.w-s.dep%s.w),Math.abs(((i/s.w)|0)-((s.dep/s.w)|0)))<=d}
    /* rochers : sans couper la grille en deux */
    if(r.ro){var nr=Math.round(N*.1);while(nr>0&&g++<300){i=hz(N);if(s.ro[i]||proche(i,1))continue;s.ro[i]=1;var vu={},p=[s.dep],n=0;vu[s.dep]=1;while(p.length){j=p.pop();n++;[1,-1,s.w,-s.w].forEach(function(d){var q=j+d;if(q<0||q>=N||s.ro[q]||vu[q]||Math.abs(d)===1&&((q/s.w)|0)!==((j/s.w)|0))return;vu[q]=1;p.push(q)})}if(n<N-s.ro.reduce(function(a,b){return a+b},0))s.ro[i]=0;else nr--}}
    s.nb=vois(s);var sain={};sain[s.dep]=1;s.nb[s.dep].forEach(function(j){sain[j]=1});
    var li=[];for(i=0;i<N;i++)if(!s.ro[i]&&!sain[i])li.push(i);li=U.mel(rnd,li);li.slice(0,Math.min(r.m,Math.floor(li.length*.45))).forEach(function(i){s.m[i]=1});
    if(r.k)li.forEach(function(i){if(rnd()<.16)s.k[i]=2});
    chiffres(s);if(r.q)li.forEach(function(i){if(!s.m[i]&&s.v[i]&&rnd()<.14)s.q[i]=1});
    /* si on est bloqué quelque part, une mine du bord part ailleurs, puis disparaît si ça ne suffit pas */
    for(g=0;g<400;g++){var z=resous(s);if(z.ok)break;var bord=[],loin=[];for(i=0;i<N;i++){if(s.ro[i]||z.e[i]===1)continue;var b=s.nb[i].some(function(j){return z.e[j]===1});if(s.m[i]&&!z.e[i])(b?bord:loin).push(i)}
      var l=bord.length?bord:loin;if(!l.length){for(i=0;i<N;i++)s.q[i]=0;continue}i=l[hz(l.length)];s.m[i]=0;if(g<60){var lib=[];for(j=0;j<N;j++)if(j!==i&&!s.ro[j]&&!s.m[j]&&!sain[j]&&!z.e[j]&&!s.nb[j].some(function(q){return z.e[q]===1}))lib.push(j);if(lib.length)s.m[lib[hz(lib.length)]]=1}chiffres(s);for(j=0;j<N;j++)if(!s.v[j])s.q[j]=0}
    s.ordre=z.ordre;s.tot=0;s.lib=0;for(i=0;i<N;i++){if(s.m[i])s.tot+=s.k[i];else if(!s.ro[i])s.lib++}
    if(r.et){var e=zeros(N);inonde(s,e,s.dep);var c=[];for(i=0;i<N;i++)if(!s.ro[i]&&!s.m[i]&&!e[i])c.push(i);c.sort(function(a,b){return dist(s,b,s.dep)-dist(s,a,s.dep)});for(i=0;i<r.et&&c.length;i++){j=c.splice(Math.floor(rnd()*Math.min(c.length,Math.max(3,c.length*.3))),1)[0];s.et[j]=1;c=c.filter(function(q){return dist(s,q,j)>2})}}
    inonde(s,s.o,s.dep,function(i,d){s.a[i]=-.4+d*.05});s.fo=[s.dep%s.w,(s.dep/s.w)|0];s.sel=s.dep;return s}
  function dist(s,a,b){return Math.hypot(a%s.w-b%s.w,((a/s.w)|0)-((b/s.w)|0))}
  function reste(s){var n=0,e=0;for(var i=0;i<s.N;i++)if(!s.o[i]&&!s.m[i]&&!s.ro[i]){n++;if(s.et[i])e++}return s.r.et?[e,s.r.et]:[n,s.lib]}
  function poses(s){var n=0;for(var i=0;i<s.N;i++)if(s.f[i]||s.x[i])n+=s.k[i];return n}

  /* ---------- jouer ---------- */
  function bruit(s,k){if(!s.bot)T.bruit(s.p,k)}
  function ouvre(p,s,i){if(s.o[i]||s.f[i]||s.ro[i]||s.x[i]||s.fini)return 0;
    if(s.m[i]){s.x[i]=1;s.a[i]=s.t;bruit(s,'boum');X.faute(p,s);s.boum={i:i,t:0};if(!s.bot&&!s.fini)T.dit(p,s.r.pen?'Une mine !':'Une mine ! Un cœur de moins','#ff8a6a');if(!s.fini)verifie(s);return -1}
    var n=inonde(s,s.o,i,function(j,d){s.a[j]=s.t+d*.035;s.f[j]=0});if(!s.bot){if(n>6)Q.son(300,900,.22,.12,'triangle');else Q.son(520+Math.min(8,s.v[i])*50,640+s.v[i]*50,.05,.1,'triangle')}verifie(s);return n}
  function verifie(s){if(!reste(s)[0])X.finit(s,true)}
  function drapeau(p,s,i){if(s.o[i]||s.ro[i]||s.x[i])return;s.f[i]=s.f[i]?0:1;s.fa=s.fa||{};s.fa[i]=s.t;if(!s.bot&&p.live)Q.son(s.f[i]?500:760,s.f[i]?760:500,.07,.12,'square')}
  /* toucher un chiffre dont toutes les mines ont un drapeau ouvre ses voisines */
  function autour(p,s,i){if(!s.o[i]||s.q[i]||!s.v[i])return;var n=0;s.nb[i].forEach(function(j){if(s.f[j]||s.x[j])n+=s.k[j]});if(n!==s.v[i])return;s.nb[i].forEach(function(j){agis(p,s,j)})}
  function agis(p,s,i){if(s.f[i]||s.ro[i])return;if(p.partage){if(!s.o[i]&&!s.x[i])X.envoie(p,[0,i]);return}ouvre(p,s,i)}
  function creuse(p,s,i){if(p.tt){tour(p,s,i);return}if(p.sure){sure(p,s,i);return}if(s.o[i])autour(p,s,i);else agis(p,s,i)}

  /* la chasse aux mines, chacun son tour : une mine trouvée = un point et on rejoue */
  function tour(p,s,i){var q=p.tt;if(q.pause||s.o[i]||s.x[i]||s.ro[i])return;s.der=i;s.a[i]=s.t;if(s.m[i]){s.x[i]=q.tour+1;q.sc[q.tour]+=s.k[i];bruit(s,'or');q.pause=.35;var mo=Math.floor(s.tot/2)+1;if(q.sc[q.tour]>=mo||q.sc[0]+q.sc[1]>=s.tot)q.fini=1;return}
    inonde(s,s.o,i,function(j,d){s.a[j]=s.t+d*.035});bruit(s,'bande');q.tour=1-q.tour;q.pause=.45}
  function tourBot(p,s){var e=zeros(s.N),i,d,g=0,n,l;for(i=0;i<s.N;i++)e[i]=s.o[i]?1:s.x[i]?2:0;var M=[],S={};while(g++<40){d=deduis(s,e);if(!d.s.length&&!d.m.length)break;d.m.forEach(function(j){if(!e[j]){e[j]=3;M.push(j)}});for(i=0;i<s.N;i++)if(e[i]===3)e[i]=2;d.s.forEach(function(j){S[j]=1});if(!d.m.length)break}
    if(M.length&&p.rnd()<p.tt.bot){tour(p,s,M[Math.floor(p.rnd()*M.length)]);return}
    /* sinon une case du bord d'un gros chiffre, au hasard */
    l=[];for(i=0;i<s.N;i++)if(!s.o[i]&&!s.x[i]&&!s.ro[i]&&!S[i]&&M.indexOf(i)<0){n=.5;s.nb[i].forEach(function(j){if(s.o[j])n+=s.v[j]*.5});l.push([i,n*(.4+p.rnd())])}if(!l.length)for(i=0;i<s.N;i++)if(!s.o[i]&&!s.x[i]&&!s.ro[i])l.push([i,p.rnd()]);l.sort(function(a,b){return b[1]-a[1]});if(l.length)tour(p,s,l[0][0])}

  /* la case sûre : une grille en cours, il faut trouver une case sans danger */
  function mkSure(d,rnd){for(var k=0;k<30;k++){var g=[{w:7,h:6,m:8},{w:8,h:7,m:12},{w:9,h:7,m:15},{w:10,h:8,m:20}][d],s=grille(g,rnd),e=s.o.slice(),n=Math.floor(rnd()*s.ordre.length*.7),i=0,x;
      while(i++<n){x=deduis(s,e);if(!x.s.length&&!x.m.length)break;x.m.forEach(function(j){e[j]=2});if(x.s.length)inonde(s,e,x.s[Math.floor(rnd()*x.s.length)])}
      var h=0;do{x=deduis(s,e);x.m.forEach(function(j){e[j]=2})}while(x.m.length&&!x.s.length&&h++<20);if(!x.s.length||x.s.length>[9,6,4,3][d])continue;
      for(i=0;i<s.N;i++){s.o[i]=e[i]===1?1:0;s.f[i]=e[i]===2&&d<3?1:0;s.a[i]=-9}s.bon=x.s;return s}return s}
  function sure(p,s,i){if(s.fini||s.o[i]||s.ro[i])return;s.der=i;if(s.bon.indexOf(i)>=0){s.o[i]=1;s.a[i]=s.t;bruit(s,'parfait');p.combo=(p.combo||0)+1;X.finit(s,true);return}p.combo=0;s.x[i]=s.m[i]?1:0;s.mauv=i;T.secoue(p,6);bruit(s,'rate');T.dit(p,s.m[i]?'C\'était une mine':'Rien ne le prouve','#ff8a6a');X.finit(s,false,'vies')}

  /* ---------- dessin ---------- */
  function cadre(s,z,petit){var tr=z.h>z.w*1.02&&s.w>s.h||!petit&&z.w>z.h*1.02&&s.h>s.w,a=tr?s.h:s.w,b=tr?s.w:s.h,cs=Math.floor(Math.min((z.w-12)/a,(z.h-12)/b,petit?99:78)*2)/2;return {tr:tr,cs:cs,a:a,b:b,x:z.x+(z.w-cs*a)/2,y:z.y+(z.h-cs*b)/2}}
  function pos(s,K,i){var x=i%s.w,y=(i/s.w)|0;return K.tr?[K.x+y*K.cs,K.y+x*K.cs]:[K.x+x*K.cs,K.y+y*K.cs]}
  function caseA(s,K,x,y){var a=Math.floor((x-K.x)/K.cs),b=Math.floor((y-K.y)/K.cs);if(a<0||b<0||a>=K.a||b>=K.b)return -1;return K.tr?a*s.w+b:b*s.w+a}
  function mine(g,x,y,c,col){g.fillStyle=col||'#1b1815';for(var k=0;k<4;k++){g.save();g.translate(x,y);g.rotate(k*Math.PI/4);g.fillRect(-c*.34,-c*.045,c*.68,c*.09);g.restore()}circ(g,x,y,c*.23,col||'#1b1815');circ(g,x-c*.07,y-c*.08,c*.05,'rgba(255,255,255,.8)')}
  function fanion(g,x,y,c,col,k){g.save();g.translate(x,y);g.scale(k,k);g.fillStyle='#fff';g.fillRect(-c*.13,-c*.3,c*.08,c*.6);g.fillRect(-c*.24,c*.24,c*.3,c*.08);g.fillStyle=col;g.beginPath();g.moveTo(-c*.05,-c*.32);g.lineTo(c*.28,-c*.15);g.lineTo(-c*.05,c*.02);g.fill();g.restore()}
  function dessine(g,s,z,p,o){var K=cadre(s,z,o.petit),c=K.cs,i,M=p.c,F0=Q.nuance(M,.34),F1=Q.nuance(M,.44),FH=Q.nuance(M,.66),FB=Q.nuance(M,-.25),nuit=s.r.nuit&&!s.fini,e=o.petit?0:Math.max(1,c*.03);
    box(g,K.x-6,K.y-6,K.a*c+12,K.b*c+12,10,'#1b1815');
    for(i=0;i<s.N;i++){var P=pos(s,K,i),x=P[0],y=P[1],mx=x+c/2,my=y+c/2,da=(i%s.w+((i/s.w)|0))%2;
      if(s.ro[i]){if(!o.petit){g.fillStyle='#2a2521';g.fillRect(x,y,c,c);g.fillStyle='#6b6257';g.beginPath();g.moveTo(x+c*.12,y+c*.82);g.lineTo(x+c*.24,y+c*.34);g.lineTo(x+c*.55,y+c*.16);g.lineTo(x+c*.86,y+c*.42);g.lineTo(x+c*.9,y+c*.82);g.fill();g.fillStyle='#857a6c';g.beginPath();g.moveTo(x+c*.24,y+c*.34);g.lineTo(x+c*.55,y+c*.16);g.lineTo(x+c*.6,y+c*.45);g.lineTo(x+c*.34,y+c*.55);g.fill()}continue}
      var ouv=s.o[i]&&s.t>=s.a[i],k=cl((s.t-s.a[i])/.16),d=nuit?Math.hypot(i%s.w-s.fo[0],((i/s.w)|0)-s.fo[1]):0;
      if(ouv){g.fillStyle=da?'#efe6d2':'#e6dcc5';g.fillRect(x,y,c,c);if(p.partage&&s.own&&s.own[i]!=null){g.globalAlpha=.26;g.fillStyle=p.own[s.own[i]]||'#888';g.fillRect(x,y,c,c);g.globalAlpha=1}
        if(s.et[i])Q.etoile(g,mx,my,c*.4,'rgba(243,190,20,.55)');
        if(s.q[i]){g.fillStyle='#bfe0ef';g.fillRect(x,y,c,c);if(!o.petit)big(g,'?',mx,my,c*.6,'#4a86a8')}else if(s.v[i]&&(!nuit||d<3.4)){g.globalAlpha=nuit?cl(3.4-d):1;big(g,s.v[i],mx,my,c*.66*(k<1?.6+.4*U.bo(k):1),NC[Math.min(8,s.v[i])]);g.globalAlpha=1}}
      if(!ouv||k<1){var q=ouv?1-k:1;g.save();if(ouv){g.globalAlpha=q;g.translate(mx,my);g.scale(q,q);g.translate(-mx,-my)}
        var hv=!o.petit&&!o.nu&&s.hv===i&&X.libre(p,s);{g.fillStyle=hv?FH:da?F0:F1;g.fillRect(x,y,c,c);if(!o.petit){g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x,y,c,Math.max(2,c*.07));g.fillStyle=FB;g.fillRect(x,y+c-Math.max(2,c*.07),c,Math.max(2,c*.07))}}
        if(s.k[i]===2&&!o.petit){g.fillStyle='#9a6432';g.fillRect(x+c*.1,y+c*.1,c*.8,c*.8);g.fillStyle='#c98d4e';g.fillRect(x+c*.16,y+c*.16,c*.68,c*.68);g.strokeStyle='#9a6432';g.lineWidth=c*.08;g.beginPath();g.moveTo(x+c*.18,y+c*.18);g.lineTo(x+c*.82,y+c*.82);g.moveTo(x+c*.82,y+c*.18);g.lineTo(x+c*.18,y+c*.82);g.stroke()}
        if(s.et[i])Q.etoile(g,mx,my,c*(.36+.03*Math.sin(p.h*4+i)),CO.Y);g.restore()}
      if(s.x[i]){var j=p.tt?X.CT[s.x[i]-1]:'#e2361b';g.fillStyle=j;g.fillRect(x,y,c,c);if(p.tt&&!o.petit)fanion(g,mx,my,c,'#fff',U.bo(cl((s.t-s.a[i])/.2)));else mine(g,mx,my,c);if(s.k[i]===2&&!o.petit)big(g,'2',x+c*.8,y+c*.22,c*.32,'#fff')}
      else if(s.fini&&!s.ok&&s.m[i]&&!s.f[i]&&!p.sure)mine(g,mx,my,c,'rgba(27,24,21,.75)');
      else if(s.f[i]&&!s.o[i])fanion(g,mx,my,c,s.fini&&!s.m[i]?'#8d857a':'#e2361b',s.fa&&s.fa[i]!=null?U.bo(cl((s.t-s.fa[i])/.18)):1);
      if(p.sure&&s.fini&&!s.ok&&s.bon.indexOf(i)>=0){g.strokeStyle='#fff';g.lineWidth=c*.1;g.strokeRect(x+c*.07,y+c*.07,c*.86,c*.86)}
      if(s.der===i&&(p.tt||p.sure)&&!o.petit){g.strokeStyle='#fff';g.lineWidth=Math.max(2,c*.07);g.strokeRect(x+2,y+2,c-4,c-4)}
      if(nuit&&!o.petit){g.fillStyle='rgba(14,12,34,'+(.8*cl((d-2.2)/2)).toFixed(2)+')';g.fillRect(x,y,c,c)}}
    if(s.kb&&!o.petit&&X.libre(p,s)){P=pos(s,K,s.sel);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(P[0]+2,P[1]+2,c-4,c-4)}
    /* les cases que regarde un chiffre en croix */
    if(s.r.croix&&s.hv!=null&&s.o[s.hv]&&s.v[s.hv]&&!o.petit&&!o.nu){g.strokeStyle='#fff';g.lineWidth=3;s.nb[s.hv].forEach(function(j){if(!s.o[j]){P=pos(s,K,j);g.strokeRect(P[0]+3,P[1]+3,c-6,c-6)}})}
    if(s.boum){k=cl(s.boum.t/.45);if(k<1){P=pos(s,K,s.boum.i);g.globalAlpha=1-k;U.ring(g,P[0]+c/2,P[1]+c/2,c*(.4+k*1.8),'#ffb13d',c*.3*(1-k));g.globalAlpha=1}}}

  var MO={pan:226,bravo:'Déminé !',
    pas:function(s,dt,p){if(s.fini)s.t+=dt;if(s.boum)s.boum.t+=dt;if(s.pr&&!s.pr.f&&(s.pr.t+=dt)>.36){s.pr.f=1;if(X.libre(p,s)&&!p.tt&&!p.sure){drapeau(p,s,s.pr.i);if(navigator.vibrate)try{navigator.vibrate(18)}catch(e){}}}},
    bot:function(s,dt,p){var b=s.bot;s.bt=(s.bt==null?b.s*.8:s.bt)-dt;if(s.bt>0)return;s.bt=b.s*(.6+p.rnd()*.8);if(p.sure){creuse(p,s,s.bon[0]);return}if(p.tt)return;
      if(b.e&&p.rnd()<b.e){s.bt=b.s*4;return}var i;s.io=s.io||0;while(s.io<s.ordre.length&&s.o[s.ordre[s.io]])s.io++;i=s.ordre[s.io];if(i==null)return;
      if(s.r.nuit){s.fo=[i%s.w,(i/s.w)|0]}
      {/* il pose aussi des drapeaux */var m=s.nb[i].filter(function(j){return s.m[j]&&!s.f[j]&&s.nb[j].some(function(q){return s.o[q]})})[0];if(m!=null&&p.rnd()<.6){s.f[m]=1;s.fa=s.fa||{};s.fa[m]=s.t;s.bt*=.6;return}}ouvre(p,s,i)},
    prog:function(s){if(s.fini&&s.ok)return 1;var r=reste(s);if(s.base==null||r[0]>s.base)s.base=r[0]||1;return Math.max(0,1-r[0]/s.base)},
    dessine:dessine,
    infos:function(s,p){if(p.tt){return [['Mines',s.tot-p.tt.sc[0]-p.tt.sc[1]],['Pour gagner',Math.floor(s.tot/2)+1]]}if(p.sure)return [['Trouvées',p.score],['Record',p.rec||'—']];
      var l=[['Mines',s.tot-poses(s)]];if(s.r.tmax){var x=s.r.tmax-s.t;l.push(['Reste',Q.duree(Math.max(0,Math.ceil(x))),x<21])}else l.push(['Temps',Q.duree(s.t)]);l.push(s.r.et?['Étoiles',(s.r.et-reste(s)[0])+' / '+s.r.et]:['Cases',reste(s)[0]]);return l},
    tete:function(s,p){return p.nomE||(s.r.et?(s.r.et-reste(s)[0])+' / '+s.r.et+' étoiles':Math.floor(MO.prog(s)*100)+' %')},
    outils:function(s,p){if(p.tt||p.sure)return null;function des(k){return function(g,b,c){var y=b.y+b.h/2,x=b.x+30;if(k)fanion(g,x,y,34,'#e2361b',1);else pelle(g,x,y,c);lab(g,k?'Drapeau':'Creuser',b.x+54,y,17,c,'left',b.w-62)}}return {co:2,cv:2,h:50,hv:66,l:[{k:'c',on:!p.dr,des:des(0)},{k:'d',on:p.dr,des:des(1)}]}},
    outil:function(p,s,k){p.dr=k==='d'?1:0;PP.sfx.play('ui')},
    geste:function(p,s,t,x,y,z,e){var K=cadre(s,z),i=caseA(s,K,x,y);if(t==='vise'){s.hv=i;s.kb=0;if(i>=0&&s.r.nuit)s.fo=[i%s.w,(i/s.w)|0];return}
      if(t==='down'){s.kb=0;if(i<0)return;s.fo=[i%s.w,(i/s.w)|0];s.sel=i;if(e.pointerType!=='mouse'){s.hv=i;s.pr={i:i,t:0,x:x,y:y};return}if(!X.libre(p,s))return;if((e.button===2||p.dr&&!s.o[i])&&!p.tt&&!p.sure)drapeau(p,s,i);else if(!e.button)creuse(p,s,i);return}
      if(t==='move'){if(s.pr&&Math.hypot(x-s.pr.x,y-s.pr.y)>K.cs*.8)s.pr=null;if(e.pointerType==='mouse')s.hv=i;return}
      if(t==='up'&&s.pr){var q=s.pr;s.pr=null;if(q.f||!X.libre(p,s))return;if(p.dr&&!s.o[q.i]&&!p.tt&&!p.sure)drapeau(p,s,q.i);else creuse(p,s,q.i)}},
    cle:function(p,s,c){var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[c];if(d){if(Q.droit()&&s.w>s.h)d=[d[1],d[0]];var x=Math.max(0,Math.min(s.w-1,s.sel%s.w+d[0])),y=Math.max(0,Math.min(s.h-1,((s.sel/s.w)|0)+d[1]));s.sel=y*s.w+x;s.kb=1;s.fo=[x,y];s.hv=s.sel;return}
      if(!X.libre(p,s))return;if(c==='Space'||c==='Enter'||c==='NumpadEnter')creuse(p,s,s.sel);else if((c==='KeyF'||c==='KeyD')&&!p.tt&&!p.sure)drapeau(p,s,s.sel)},
    tourBot:tourBot,
    partage:{act:function(p,i,a){var s=p.to[0],c=a[2];if(!(c>=0&&c<s.N)||s.o[c]||s.x[c]||s.ro[c])return;if(s.m[c]){s.x[c]=1;s.a[c]=s.t;s.boum={i:c,t:0};p.sc[i]=Math.max(0,p.sc[i]-5);p.gl[i]=3;T.bruit(p,'boum')}else{var n=inonde(s,s.o,c,function(j,d){s.a[j]=s.t+d*.035;s.f[j]=0;s.own[j]=i});p.sc[i]+=n;T.bruit(p,n>6?'or':'bande')}verifie(s)},
      photo:function(p){var s=p.to[0],o='';for(var i=0;i<s.N;i++)o+=s.x[i]?'x':s.own[i]!=null?s.own[i]:'-';return {o:o}},
      lit:function(p,x){var s=p.to[0];for(var i=0;i<s.N;i++){var c=x.o[i];if(c==='x'){if(!s.x[i]){s.x[i]=1;s.a[i]=s.t;s.boum={i:i,t:0}}}else if(c!=='-'&&!s.o[i]){s.o[i]=1;s.own[i]=+c;s.a[i]=s.t;s.f[i]=0}}}}};
  function pelle(g,x,y,c){g.save();g.translate(x,y);g.rotate(-.75);g.fillStyle=c;g.fillRect(-2.500,-14,5,18);g.fillRect(-6,-16,12,4);g.beginPath();g.moveTo(-7,3);g.lineTo(7,3);g.lineTo(5,11);g.lineTo(0,16);g.lineTo(-5,11);g.fill();g.restore()}

  /* ---------- niveaux ---------- */
  function regles(w,j){if(WO[w].r)return Object.assign({},WO[w].r);return [{ro:1,k:1},{nuit:1,ro:1},{croix:1},{q:1,k:1},{et:4,nuit:1},{temps:1,ro:1},{k:1,vies:1},{croix:1,ro:1},{q:1,temps:1},{nuit:1,k:1}][j]}
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],L={i:n,w:w,c:M.c},j=i<5?i:i-1,d=n/(NB-1),r;
    if(X.boss(i)){var z=i===11?1:0;r=w>1&&w!==5&&w!==8?Object.assign({},regles(w,z?7:0)):{};delete r.temps;delete r.vies;r.pen=4;r.w=z?13:11;r.h=z?9:8;r.m=Math.round(r.w*r.h*(.115+d*.055));L.boss=1;L.rob=Q.ROB[w];L.bot={s:2.5-d*1.35-z*.15,e:.12-d*.1};L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Vide la grille avant le robot';L.r=r;L.e=['Gagne le duel','Gagne en touchant une mine au plus','Gagne sans toucher de mine'];return L}
    /* un niveau sur trois revient sur une surprise déjà vue */
    r=w>1&&(i===3||i===8)?regles(1+(w*3+i)%(w-1||1),0):regles(w,j);var q=Math.min(1,(w+j/9)/9.4);
    r.w=Math.round(8+q*9.500+(j>7?1:0));r.h=Math.round(6+q*5.500);if(r.croix){r.w=Math.min(r.w,14);r.h=Math.min(r.h,10)}r.m=Math.round(r.w*r.h*(.1+q*.095)*(r.croix?.85:r.k?.86:1)*(r.ro?.9:1));if(r.et)r.et=2+Math.round(q*3);
    if(r.temps){r.tmax=Math.round((r.w*r.h*(1.15-q*.35)+25)/10)*10}
    var k=cleR(r);L.r=r;L.n=NOM[k];L.but=k==='et'?'Ouvre les '+r.et+' étoiles':r.temps?'Vide la grille en '+Q.duree(r.tmax):'Vide la grille, '+r.m+' mines';
    if(r.vies===1){L.cr='t';L.s3=Math.round(r.w*r.h*1.1/10)*10+10;L.s2=Math.round(L.s3*1.7/10)*10;L.e=['Finis la grille','Finis en '+Q.duree(L.s2)+' au plus','Finis en '+Q.duree(L.s3)+' au plus']}
    else L.e=['Finis la grille','Finis en touchant une mine au plus','Finis sans toucher de mine'];return L}

  /* ---------- les parties ---------- */
  var MI={serie:['Grilles en série','#2c8f56'],sure:['La case sûre','#b8690c'],nuit:['Dans le noir','#3a3472'],k:['Les caisses','#5b6270']},film={},A;
  function best(k){return PP.store('ag-mines-'+k)}
  function did(){return A?A.dif().id:'easy'}
  function rs(k){var v=best(k);return v?X.temps(v):''}
  function serieG(d,n){return {w:7+Math.min(4,d+(n>>1)),h:6+Math.min(3,(d>>1)+(n>>2)),m:6+d*2+n}}
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],p,s,rnd=Math.random;function B(s,b){if(!live)s.bot=b||{s:.5};return s}
    if(q==='niveau'){rnd=PP_REFLEX.rng(x.i*977+13);s=grille(x.r,rnd);if(x.boss){var z=grille(x.r,PP_REFLEX.rng(x.i*977+13));z.bot=x.bot;z.nom=x.rob;s.nom='Toi';return X.mk(MO,{regle:'Vide ta grille avant lui. Une mine te bloque 4 secondes'},[B(s,{s:1}),z])}return X.mk(MO,{regle:REG[cleR(x.r)]},[B(s)])}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];s=grille(Object.assign({},M.r||{ro:1},{w:11,h:8,m:14,vies:3}));return X.mk(MO,{c:M.c},[B(s,{s:.42})])}
    if(q==='mini'){p={c:MI[x][1],titre:MI[x][0]};
      if(x==='serie')return X.mk(MO,Object.assign(p,{regle:'Vide un maximum de grilles en 3 minutes',tmax:180,vies:3,v0:0,unite:'grille',unites:'grilles',rec:best('serie-'+D.id)||'',suite:function(p){return grille(serieG(d,p.score))}}),[B(grille(serieG(d,0)),{s:.35})]);
      if(x==='sure')return X.mk(MO,Object.assign(p,{regle:'Trouve une case qui ne peut pas cacher de mine',sure:1,tmax:90,vies:3,v0:3,unite:'trouvée',unites:'trouvées',rec:best('sure-'+D.id)||'',suite:function(){return mkSure(d,Math.random)}}),[B(mkSure(d,rnd),{s:1.6})]);
      return X.mk(MO,Object.assign(p,{regle:REG[x],rec:rs(x+'-'+D.id)}),[B(grille(Object.assign(x==='k'?{k:1}:{nuit:1},{w:[10,13,15,17][d],h:[7,9,10,11][d],m:[10,20,27,36][d]})),{s:.4})])}
    var c=WO[Math.floor(Math.random()*WO.length)].c;
    if(x==='grille')return X.mk(MO,{c:c,titre:'La grille',regle:REG.x+(d>1?', et une seule mine suffit pour perdre':''),rec:rs(D.id)},[grille(Object.assign({vies:d>1?1:3},D.g))]);
    if(x==='bot'){var gr=PP_REFLEX.rng,sd=Math.floor(Math.random()*1e9),g={w:13,h:9,m:[13,16,19,22][d],pen:4};s=grille(g,gr(sd));z=grille(g,gr(sd));s.nom='Toi';z.nom=Q.BOT[d];z.bot={s:[2.6,1.8,1.25,.85][d],e:[.12,.07,.04,.01][d]};return X.mk(MO,{c:D.c,titre:Q.BOT[d],regle:'Vide ta grille avant lui. Une mine te bloque 4 secondes'},[s,z])}
    s=grille({w:13,h:9,m:27},rnd);s.o=zeros(s.N);inonde(s,s.o,s.dep);if(s.tot%2===0){for(var i=0;i<s.N;i++)if(!s.m[i]&&!s.o[i]&&!s.nb[i].some(function(j){return s.o[j]})){s.m[i]=1;break}chiffres(s);s.tot=s.m.reduce(function(a,b){return a+b},0)}
    return X.mk(MO,{c:c,titre:'Chasse aux mines',regle:'Trouve les mines : une mine, un point, et tu rejoues',tt:{n:x==='duo'?['Joueur 1','Joueur 2']:['Toi',Q.BOT[d]],sc:[0,0],tour:0,bot:x==='duo'?null:[.45,.68,.87,1][d]}},[s])}
  function bilan(C,p,q,k){var d=A.diff(),D=DIF[d],s=p.to[0],r,v;
    if(k==='duo')return {t:p.eg?'Égalité !':p.tt.n[p.tt.sc[0]>p.tt.sc[1]?0:1]+' gagne !',h:Q.stats([[p.tt.sc[0],'joueur 1'],[p.tt.sc[1],'joueur 2']]),b:'Revanche',ok:!p.eg};
    if(k==='bot'||k==='chasse'){v=T.victoire(C,k,D,d,p.ok,'Démineur');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([k==='chasse'?[p.tt.sc[0]+' – '+p.tt.sc[1],'mines trouvées']:[s.err,'mines touchées'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    if(k==='serie'||k==='sure'){r=X.record(C,k+'-'+D.id,p.score,false,String);if(p.score)Q.gagne(Math.min(12,p.score),MI[k][0]);return {t:p.score+' '+(p.score>1?p.unites:p.unite)+' !',h:r.h,ok:r.nb,v:p.score>=5}}
    var c=k==='grille'?D.id:k+'-'+D.id;v=Math.max(1,Math.round(s.t));if(!p.ok)return {t:'Perdu',h:Q.stats([[Math.floor(MO.prog(s)*100)+' %','de la grille'],[Q.duree(s.t),'temps']]),ok:false};
    r=X.record(C,c,v,true,X.temps);Q.gagne([2,4,7,11][d],'grille finie au Démineur');return {t:'Déminé !',h:Q.stats([[X.temps(v),'temps'],[s.err,'mines touchées']])+r.h,ok:true,v:true}}
  function ic(h){return '<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var DRA='<path d="M11 3h2.600v22H11zM7 24h11v2.600H7z"/>',ICO={grille:ic(DRA+'<g class="t"><path d="M13.600 3.500l12 5.500-12 5.500z"/></g>'),chasse:ic('<g class="l" style="--i:1"><path d="M14.700 2h2.600v24h-2.600zM4 12.700h24v2.600H4z"/></g><circle cx="16" cy="14" r="7.500"/><circle class="n" cx="13.500" cy="11.500" r="1.800"/>')};
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  function sal(m){var R=m.R,g=[{w:11,h:8,m:12},{w:13,h:9,m:20},{w:15,h:10,m:29},{w:17,h:11,m:38}][R.d],r=Object.assign({pen:4},g),s;if(R.m==='nuit')r.nuit=1;if(R.m==='caisse')r.k=1;if(R.m==='commune'){r.w+=2;r.m=Math.round(r.m*1.2);r.pen=3}s=grille(r,PP_REFLEX.rng(m.g));if(R.m==='commune')s.own=s.o.map(function(){return null});return X.mk(MO,{regle:R.m==='commune'?'Une case ouverte, un point. Une mine en coûte 5':'Le premier qui vide la grille gagne. Une mine te bloque 4 secondes'},[s])}
  A=X.jeu({id:ID,nom:'Démineur',px:'mi',M:MO,dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:70,
    cartes:[{k:'grille',n:'La grille',d:'Le vrai Démineur, contre le temps',ico:ICO.grille},{k:'bot',n:'Contre le robot',d:'Chacun sa grille, le plus rapide gagne',ico:Q.ICO.bot},{k:'chasse',n:'Chasse aux mines',d:'Trouve plus de mines que le robot',ico:ICO.chasse},{k:'duo',n:'2 joueurs',d:'La chasse aux mines, chacun son tour',ico:Q.ICO.duo}],
    recs:function(C){var D=DIF[A?A.diff():0],r=rs(D.id);return {grille:r?'Record : '+r:'',bot:T.vic(C,'bot',D)||'Face à '+Q.BOT[A?A.diff():0],chasse:T.vic(C,'chasse',D)}},
    titre:'Mini-jeux',minis:[{k:'serie',n:MI.serie[0],d:'Un maximum de petites grilles en 3 minutes'},{k:'sure',n:MI.sure[0],d:'Trouve la case qui ne cache pas de mine'},{k:'nuit',n:MI.nuit[0],d:'Tu ne vois que près de ta lampe'},{k:'k',n:MI.k[0],d:'Une caisse cache deux mines, ou rien'}],
    rec:function(C,k){var v=best(k+'-'+did());return v?'Record : '+(k==='serie'||k==='sure'?v:X.temps(v)):'Pas encore joué'},
    regle:'<p>Ouvre toutes les cases sans mine. Un chiffre dit combien de mines touchent la case, même en diagonale. Quand tu sais qu\'une case cache une mine, pose un drapeau. La grille commence déjà ouverte, et tu n\'as jamais besoin de deviner.</p><p>Quand un chiffre a tous ses drapeaux, touche-le : ses autres voisines s\'ouvrent d\'un coup. Au doigt, reste appuyé sur une case pour poser un drapeau.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Démineur. On joue de 2 à 8, chacun sa grille ou tous sur la même.</p>',
    fait:fait,bilan:bilan,stats:function(p){var s=p.to[0],L=p.L;return L.s3?[[Q.duree(s.t),'temps'],[Q.duree(L.s3),'pour 3 étoiles']]:[[s.err,'mines touchées'],[Q.duree(s.t),'temps']]},
    touches:function(p){return p.tt||p.sure?'Clic ou doigt : choisir une case · clavier : flèches puis <kbd>Espace</kbd>':'Clic : ouvrir · clic droit ou appui long : drapeau · clic sur un chiffre : ouvrir autour · clavier : flèches, <kbd>Espace</kbd>, <kbd>F</kbd>'},
    salon:{titre:'Démineur entre potes',modes:{course:['La course','La même grille chacun chez soi, le premier qui la vide gagne',SV+'<path class="a" d="M4 6h44v8H4z"/><path class="c" d="M4 20h30v8H4z"/></svg>'],commune:['Même grille','Tous ensemble : une case ouverte, un point',SV+'<path class="a" d="M10 3h14v14H10z"/><path class="c" d="M25 3h14v14H25zM10 18h14v14H10z"/><path class="b d" d="M40 18h14v14H40z"/></svg>'],nuit:['Dans le noir','La course, avec une petite lampe',SV+'<circle class="b e" cx="32" cy="17" r="13"/></svg>'],caisse:['Les caisses','La course, et des caisses de deux mines',SV+'<path class="a" d="M8 6h20v22H8z"/><path class="b d" d="M36 6h20v22H36z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Grille',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'course',N:3,d:0}},
    sm:X.salon(MO,{fait:sal,commun:function(R){return R.m==='commune'},score:function(){return false}})});
  document.addEventListener('contextmenu',function(e){if(PP.cur()===ID&&e.target.tagName==='CANVAS')e.preventDefault()});
  Object.assign(PP.mines,{grille:grille,resous:resous,deduis:deduis,mkSure:mkSure});
})();

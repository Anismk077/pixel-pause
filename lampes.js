/* Pixel Pause — Interrupteurs (refait le 31/12/2026). Une grille d'ampoules : chaque clic change une ampoule et ses voisines. Menu, salon et fins de partie : malin.js.
   Une grille s = {co, li, on : case présente, v : état de chaque ampoule, but : état à atteindre, sol : clics de la meilleure solution trouvée, n : clics joués}.
   Règles r : mo motif d'un clic (croix, ixe, ligne, carre), K états (2 ou 3), trou (forme découpée), modele (dessin à recopier), cad (ampoules sans bouton), fil (ampoules reliées), ex clics de la solution */
(function(){
  'use strict';
  var M=PP_MALIN,T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,A;
  var DIF=T.dif([{t:'De petites grilles, 2 ou 3 clics suffisent',v:3},{t:'Des grilles moyennes, 4 ou 5 clics',v:2.1},{t:'De grandes grilles, 6 ou 7 clics',v:1.5},{t:'De très grandes grilles, il faut tout calculer',v:1.05}]);
  var WO=[{n:'La maison',c:'#b8690c',s:'ville',t:'Éteins toutes les ampoules',r:{}},
    {n:'Le grenier',c:'#8a5a3c',s:'desert',t:'Nouveau : des grilles aux formes bizarres',r:{trou:1}},
    {n:'Le phare',c:'#1c7f96',s:'mer',t:'Nouveau : recopie le dessin au lieu de tout éteindre',r:{modele:1}},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : un clic change les ampoules en diagonale',r:{mo:'ixe'}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : des ampoules gelées, sans bouton',r:{cad:1}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : un clic change toute la ligne et toute la colonne',r:{mo:'ligne'}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : trois états, jaune, rouge puis éteint',r:{K:3}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : des ampoules reliées par un fil changent ensemble',r:{fil:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : tes clics sont comptés',r:{compte:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Toutes les règles mélangées',r:null}],NB=120;
  var FIN=[{trou:1,fil:1},{modele:1,cad:1},{K:3,trou:1},{mo:'ixe',modele:1},{mo:'ligne',cad:1},{K:3,fil:1},{compte:1,modele:1},{fil:1,cad:1,compte:1}];
  var REG={x:'Chaque clic change une ampoule et ses voisines. Éteins tout',trou:'Éteins tout, il n\'y a pas de voisines dans le vide',modele:'Recopie le petit dessin, au lieu de tout éteindre',ixe:'Un clic change l\'ampoule et ses 4 diagonales',cad:'Les ampoules gelées changent, mais tu ne peux pas cliquer dessus',ligne:'Un clic change toute la ligne et toute la colonne',K:'Jaune, puis rouge, puis éteint : éteins tout',fil:'Deux ampoules reliées changent toujours ensemble',compte:'Éteins tout avant de ne plus avoir de clics'};
  var NOM={x:'La lumière',trou:'Drôle de forme',modele:'Le dessin',ixe:'En diagonale',cad:'Le gel',ligne:'Lignes et colonnes',K:'Trois couleurs',fil:'Les fils',compte:'Clics comptés'};
  function cleR(r){return r.compte?'compte':r.K===3?'K':r.fil?'fil':r.mo&&r.mo!=='croix'?r.mo:r.modele?'modele':r.cad?'cad':r.trou?'trou':'x'}

  /* ---------- la grille ---------- */
  var MO={croix:[[0,0],[1,0],[-1,0],[0,1],[0,-1]],ixe:[[0,0],[1,1],[-1,1],[1,-1],[-1,-1]]};
  function effet(s,i){var x=i%s.co,y=Math.floor(i/s.co),l={},k,j;function a(X,Y){if(X<0||Y<0||X>=s.co||Y>=s.li)return;var q=Y*s.co+X;if(s.on[q])l[q]=1}
    if(s.r.mo==='ligne'){for(k=0;k<s.co;k++)a(k,y);for(k=0;k<s.li;k++)a(x,k)}else MO[s.r.mo||'croix'].forEach(function(d){a(x+d[0],y+d[1])});
    /* une ampoule reliée entraîne l'autre */
    var o=Object.keys(l).map(Number);(s.fils||[]).forEach(function(f){var b=o.indexOf(f[0])>=0,c=o.indexOf(f[1])>=0;if(b!==c)o.push(b?f[1]:f[0])});return o}
  function change(s,v,i,n){var K=s.K;(s.ef[i]||(s.ef[i]=effet(s,i))).forEach(function(j){v[j]=(v[j]+(n||1))%K})}
  /* la solution la plus courte : on résout le système modulo K, puis on essaie les combinaisons qui ne changent rien */
  function resout(s){var K=s.K,l=[],n=s.co*s.li,m=[],i,j,k,r=0,piv=[],lib=[];for(i=0;i<n;i++)if(s.on[i]&&!s.cads[i])l.push(i);var N=l.length;
    for(j=0;j<n;j++)if(s.on[j]){var a=new Array(N+1).fill(0);a[N]=((s.but[j]-s.v[j])%K+K)%K;a.j=j;m.push(a)}var ou={};m.forEach(function(a,k){ou[a.j]=k});l.forEach(function(c,q){(s.ef[c]||(s.ef[c]=effet(s,c))).forEach(function(j){m[ou[j]][q]=1})});
    for(var c=0;c<N;c++){for(i=r;i<m.length&&!m[i][c];i++);if(i>=m.length){lib.push(c);continue}var t=m[r];m[r]=m[i];m[i]=t;var iv=m[r][c]===2?2:1;if(iv>1)for(k=c;k<=N;k++)m[r][k]=m[r][k]*iv%K;for(i=0;i<m.length;i++)if(i!==r&&m[i][c]){var f=m[i][c];for(k=c;k<=N;k++)m[i][k]=((m[i][k]-f*m[r][k])%K+K)%K}piv.push(c);r++}
    for(i=r;i<m.length;i++)if(m[i][N])return null;
    var L=lib.length,tot=Math.min(Math.pow(K,L),4096),best=null,bn=1e9;for(var q=0;q<tot;q++){var z=q,w=[],h=0,x=new Array(N).fill(0);for(i=0;i<L;i++){w.push(z%K);z=Math.floor(z/K);x[lib[i]]=w[i];h+=w[i]}for(i=0;i<r&&h<bn;i++){var e=m[i][N];for(k=0;k<L;k++)if(w[k])e-=m[i][lib[k]]*w[k];e=(e%K+K)%K;x[piv[i]]=e;h+=e}if(h<bn){bn=h;best=x}}
    var o=[];best.forEach(function(c,q){while(c-->0)o.push(l[q])});return o}
  function gagnee(s){for(var i=0;i<s.v.length;i++)if(s.on[i]&&s.v[i]!==s.but[i])return false;return true}
  /* une nouvelle grille : on part de la grille finie et on clique au hasard */
  function grille(s){var r=s.r,rd=s.rd,i,k,n,ess=0;s.K=r.K||2;
    do{var n0=Math.min(8,r.co+(r.monte?Math.floor(s.pts/r.monte):0)),ex=r.ex+(r.monte?Math.floor(s.pts/2):0);s.co=n0;s.li=Math.min(8,r.li?r.li+n0-r.co:n0);n=s.co*s.li;ex=Math.min(ex,Math.floor(n*.42));s.on=[];s.cads=[];s.but=[];s.v=[];s.ef={};s.fils=null;for(i=0;i<n;i++){s.on.push(1);s.but.push(0);s.v.push(0)}
      if(r.trou){k=Math.max(1,Math.round(n*(.12+rd()*.12)));var sy=rd()<.6;while(k>0){i=Math.floor(rd()*n);var y=Math.floor(i/s.co),x=i%s.co,j=sy?y*s.co+s.co-1-x:i;if(s.on[i]){s.on[i]=0;k--}if(s.on[j]){s.on[j]=0;k--}}
        /* pas d'ampoule toute seule */for(i=0;i<n;i++)if(s.on[i]&&effet(s,i).length<2)s.on[i]=0}
      if(r.fil){var li=libres(s);li=U.mel(rd,li);s.fils=[];for(i=0;i<(n>16?2:1)&&li.length>1;i++){var a=li.pop(),b=li.filter(function(q){return Math.abs(q%s.co-a%s.co)+Math.abs(Math.floor(q/s.co)-Math.floor(a/s.co))>2})[0];if(b==null)break;li.splice(li.indexOf(b),1);s.fils.push([a,b])}s.ef={}}
      if(r.cad){k=Math.max(1,Math.round(n*.16));U.mel(rd,libres(s)).slice(0,k).forEach(function(i){s.cads[i]=1})}
      if(r.modele){var mot={};for(i=0;i<n;i++){var X=i%s.co,Y=Math.floor(i/s.co),x2=Math.min(X,s.co-1-X)+'.'+Y;if(mot[x2]==null)mot[x2]=rd()<.5?1:0;if(s.on[i])s.but[i]=mot[x2]*(s.K>2&&rd()<.5?2:1)}}
      s.v=s.but.slice();var lc=U.mel(rd,libres(s).filter(function(i){return !s.cads[i]}));for(i=0;i<Math.min(ex,lc.length);i++)change(s,s.v,lc[i],s.K>2&&rd()<.35?2:1);
      s.sol=resout(s)}while(++ess<25&&(!s.sol||s.sol.length<Math.min(2,ex)));
    s.v0=s.v.slice();s.opt=s.sol.length;s.n=0;s.max=r.compte?s.opt+Math.max(1,Math.round(s.opt*(r.marge==null?.5:r.marge))):0;s.k=s.k==null?0:Math.min(s.k,n-1);s.k=s.on[s.k]?s.k:libres(s)[0];s.an=s.v.map(function(){return 0});s.ne=0;s.aide=-1;s.aid=0;s.att=0;s.rec=0}
  function libres(s){var l=[];s.on.forEach(function(o,i){if(o)l.push(i)});return l}
  function clic(s,i){if(s.att||s.rec||!s.on[i])return;if(s.cads[i]){s.bruit('casse');s.gel={i:i,t:.3};return}
    change(s,s.v,i);s.n++;s.nt=(s.nt||0)+1;s.aide=-1;s.ef[i].forEach(function(j){s.an[j]=1});s.bruit('lampe');
    if(gagnee(s)){s.att=.65;s.bruit('bonus');return}
    if(s.max&&s.n>=s.max){s.rec=.7;s.err++;if(s.r.vies)s.vies--;s.dit('Plus de clics !','#ff7a5c');s.bruit('rate')}}
  function refait(s){s.v=s.v0.slice();s.n=0;s.aide=-1;s.an=s.v.map(function(){return 1})}
  function aide(s){var l=resout(s);if(l&&l.length){s.aide=l[0];s.aid=1;s.aideT=0}}

  function neuf(r){var s={r:r,rd:T.hasard(r.g*31+7),pts:0};grille(s);return s}
  function pas(s,dt){s.ne+=dt;for(var i=0;i<s.an.length;i++)if(s.an[i]>0)s.an[i]=Math.max(0,s.an[i]-dt*4.5);if(s.gel&&(s.gel.t-=dt)<=0)s.gel=null;
    if(s.rec>0&&(s.rec-=dt)<=0){s.rec=0;refait(s)}
    if(s.att>0&&(s.att-=dt)<=0){s.att=0;s.pts++;s.derN=s.n;if(!s.r.but||s.pts<s.r.but)grille(s)}}
  /* le robot connaît la solution, mais il réfléchit entre deux clics et se trompe parfois (e) */
  function robot(s,dt){if(s.att||s.rec||s.ne<.5)return;var b=s.bot;b.t=(b.t==null?b.p:b.t)-dt;if(b.t>0)return;b.t=b.p*(.6+Math.random()*.8);if(Math.random()<(b.e||0)){var l=libres(s).filter(function(i){return !s.cads[i]});clic(s,l[Math.floor(Math.random()*l.length)]);return}var so=resout(s);if(so&&so.length){s.k=so[0];clic(s,so[Math.floor(Math.random()*so.length)])}else refait(s)}

  /* ---------- dessin ---------- */
  var LU=['#3a342c','#f3c623','#e2361b'],HA=['','rgba(243,198,35,','rgba(255,96,60,'];
  /* un indice seulement dans les niveaux : pas pour battre un record, ni contre quelqu'un */
  function sansAide(s,L){if(L.bt&&s.r.but!==1){if(L.bt[0].w===200)L.bt[0].x+=103;L.bt.pop()}}
  function place(s,R,nu){var pan=!nu&&R.i===0&&!s.bot,md=s.r.modele;if(R.v){var b=pan?84:0,h=md?Math.min(150,R.h*.2):0;var L=M.cadre({x:R.x,y:R.y+h,w:R.w,h:R.h-h-b},s.co,s.li,{m:22,max:128});if(md)L.md={x:R.x+R.w/2,y:R.y+h/2+8,z:h-16};if(pan)L.bt=[{k:'re',x:R.x+R.w/2-206,y:R.y+R.h-74,w:200,h:54},{k:'ai',x:R.x+R.w/2+6,y:R.y+R.h-74,w:200,h:54}];sansAide(s,L);return L}
    var gr=R.w>700,d=gr&&(pan||md)?230:md?Math.min(130,R.w*.25):0;L=M.cadre(R,s.co,s.li,{m:22,max:122,d:d});if(gr&&d){L.x+=0;L.md=md?{x:R.x+R.w-150,y:R.y+R.h*.33,z:150}:null;var y=R.y+R.h-150;if(pan)L.bt=[{k:'re',x:R.x+R.w-238,y:y,w:196,h:48},{k:'ai',x:R.x+R.w-238,y:y+60,w:196,h:48}];sansAide(s,L)}
    else{if(md)L.md={x:R.x+R.w-d/2-8,y:R.y+R.h/2,z:d-20};if(pan)L.bt=[]}return L}
  function ampoule(g,x,y,z,v,o){var r=z*.31;if(v){g.fillStyle=HA[v]+'.16)';g.beginPath();g.arc(x,y,z*.49,0,7);g.fill();g.fillStyle=HA[v]+'.3)';g.beginPath();g.arc(x,y,z*.39,0,7);g.fill()}
    /* culot, verre, filament */
    box(g,x-r*.42,y+r*.72,r*.84,r*.55,r*.14,v?'#cfc7b8':'#6d675e');g.fillStyle=v?'#8d857a':'#4a443c';g.fillRect(x-r*.42,y+r*.9,r*.84,r*.1);
    circ(g,x,y-r*.1,r,v?LU[v]:'#5b544a');if(v){circ(g,x-r*.32,y-r*.42,r*.24,'rgba(255,255,255,.75)');g.strokeStyle='rgba(20,18,16,.4)'}else{circ(g,x-r*.32,y-r*.42,r*.2,'rgba(255,255,255,.16)');g.strokeStyle='rgba(20,18,16,.45)'}g.lineWidth=Math.max(1.5,r*.1);g.lineJoin='round';g.beginPath();g.moveTo(x-r*.3,y+r*.5);g.lineTo(x-r*.22,y);g.lineTo(x,y+r*.24);g.lineTo(x+r*.22,y);g.lineTo(x+r*.3,y+r*.5);g.stroke()}
  function peint(g,s,R,p,nu){var L=place(s,R,nu),cs=L.cs,i,x,y,fi=s.att>0||s.fini&&s.ok,e=U.bo(s.ne/.35),mo=[L.x,L.y];
    g.save();var cx=L.x+L.w/2,cy=L.y+L.h/2;g.translate(cx,cy);g.scale(.85+.15*e,.85+.15*e);g.translate(-cx,-cy);
    box(g,L.x-12,L.y-8,L.w+24,L.h+24,18,'rgba(20,18,16,.3)');box(g,L.x-12,L.y-12,L.w+24,L.h+24,18,'#1b1815');
    var vo=s.vise!=null&&s.vise>=0&&!s.bot&&!s.cads[s.vise]&&s.on[s.vise]?s.ef[s.vise]||(s.ef[s.vise]=effet(s,s.vise)):null;
    for(i=0;i<s.on.length;i++){if(!s.on[i])continue;x=L.x+i%s.co*cs;y=L.y+Math.floor(i/s.co)*cs;var a=s.an[i]||0,en=1-Math.sin(a*3.14)*.1,z=cs-6,v=fi&&!s.r.modele?0:s.v[i];
      g.save();g.translate(x+cs/2,y+cs/2);g.scale(en,en);box(g,-z/2,-z/2,z,z,cs*.15,fi?'#1f9d5a':v?v===2?'#5a2a20':'#5c4a1a':'#2f2a25');if(vo&&vo.indexOf(i)>=0){g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.55)';U.rr(g,-z/2+1.5,-z/2+1.5,z-3,z-3,cs*.14);g.stroke()}
      ampoule(g,0,-cs*.02,cs*.94,v);
      if(s.cads[i]){g.fillStyle='rgba(150,205,240,.5)';U.rr(g,-z/2,-z/2,z,z,cs*.15);g.fill();g.strokeStyle='#e4f4ff';g.lineWidth=Math.max(2,cs*.035);g.lineCap='round';g.beginPath();for(var q=0;q<3;q++){var an=q*Math.PI/3,l=cs*.13,fx=z*.31;g.moveTo(fx-Math.cos(an)*l,-fx-Math.sin(an)*l);g.lineTo(fx+Math.cos(an)*l,-fx+Math.sin(an)*l)}g.stroke();if(s.gel&&s.gel.i===i){g.strokeStyle=CO.R;g.lineWidth=5;U.rr(g,-z/2,-z/2,z,z,cs*.15);g.stroke()}}
      if(i===s.aide){g.strokeStyle='#5fe08a';g.lineWidth=6;U.rr(g,-z/2,-z/2,z,z,cs*.15);g.globalAlpha=.55+.45*Math.sin((p.h||0)*7);g.stroke();g.globalAlpha=1}
      if(s.kb&&i===s.k&&!s.bot){g.strokeStyle='#fff';g.lineWidth=5;U.rr(g,-z/2,-z/2,z,z,cs*.15);g.stroke()}g.restore()}
    (s.fils||[]).forEach(function(f,k){var c=['#5fd0e8','#f08bb0'][k%2],P=f.map(function(i){return [L.x+(i%s.co+.5)*cs,L.y+(Math.floor(i/s.co)+.5)*cs]}),a=P[0],b=P[1];g.strokeStyle='rgba(20,18,16,.6)';g.lineCap='round';g.lineWidth=cs*.1+4;function tr(){g.beginPath();g.moveTo(a[0],a[1]+cs*.32);g.quadraticCurveTo((a[0]+b[0])/2+cs*.35,(a[1]+b[1])/2+cs*.35,b[0],b[1]+cs*.32);g.stroke()}tr();g.strokeStyle=c;g.lineWidth=cs*.07;tr();P.forEach(function(q){circ(g,q[0],q[1]+cs*.32,cs*.09,c)})});
    g.restore();
    if(L.md){var m=L.md,cz=m.z/Math.max(s.co,s.li);box(g,m.x-cz*s.co/2-10,m.y-cz*s.li/2-10,cz*s.co+20,cz*s.li+20,12,'#f1ece2');for(i=0;i<s.on.length;i++)if(s.on[i])box(g,m.x-cz*s.co/2+i%s.co*cz+1.5,m.y-cz*s.li/2+Math.floor(i/s.co)*cz+1.5,cz-3,cz-3,cz*.2,s.but[i]?LU[s.but[i]]:'#3a342c');if(!R.v&&R.w>700)lab(g,'À recopier',m.x,m.y-cz*s.li/2-28,19,'#fff')}
    if(L.bt&&L.bt.length){L.bt.forEach(function(b){M.bouton(g,b,b.k==='re'?'Recommencer':'Un indice',0,1)});if(!R.v){var bx=L.bt[0];lab(g,s.max?'Clics restants':'Clics',bx.x+98,bx.y-(s.r.modele?72:150),19,'rgba(255,255,255,.85)');big(g,s.max?s.max-s.n:s.n,bx.x+98,bx.y-(s.r.modele?36:100),s.r.modele?44:70,s.max&&s.max-s.n<2?'#ffd9cf':'#fff')}}
    if(R.v&&!nu&&R.i===0&&(s.max||1)&&!s.bot&&!(p.to.length>1))lab(g,s.max?s.max-s.n+' clics restants':s.n+' clic'+(s.n>1?'s':''),R.x+R.w/2,L.y+L.h+36,20,'#fff')}

  /* ---------- niveaux ---------- */
  var niveau=M.niveaux({mondes:WO,niveau:function(L){var w=L.w,i=L.i,d=L.d,r=Object.assign({},WO[w].r||FIN[(i%12)%FIN.length]),k;if(w>2&&WO[w].r&&L.k%4===3)Object.assign(r,WO[1+(i*5+w)%(w-1)].r);
    r.g=i*97+13;r.co=w===0?(L.k<4?3:4):r.mo==='ligne'?3+(L.k>5?1:0):Math.min(6,4+(L.k>6?1:0)+(w>7&&L.k>8?1:0));if(r.K===3&&r.co>4)r.co=4;if(L.k%3===2&&!r.modele)r.li=r.co-1>2?r.co-1:3;
    r.ex=w===0?1+Math.floor(L.k*.45)+(L.k?1:0):Math.min(9,2+Math.round(L.k*.4+w*.22));
    if(L.boss){r.but=L.z?4:3;delete r.compte;r.ex=Math.max(2,r.ex-2);L.r=r;L.regle='Le premier à '+r.but+' grilles gagne';L.bot={p:3.6-d*2.1-L.z*.2,e:.22-d*.18};L.but='Finis '+r.but+' grilles avant le robot';L.e=['Gagne le duel','Gagne avec une grille d\'avance','Gagne avec 2 grilles d\'avance'];return}
    r.but=1;r.marge=.6-d*.3;if(r.compte)r.vies=3;L.r=r;k=cleR(r);L.n=NOM[k];L.regle=REG[k];var s=neuf(r);L.opt=s.opt;L.p3=s.opt+Math.floor(s.opt/4)+(s.opt>2?1:0);L.p2=Math.max(L.p3+2,s.opt*2+1);
    if(r.compte){L.but='Éteins tout en '+s.max+' clics';if(r.modele)L.but='Recopie le dessin en '+s.max+' clics';L.e=['Réussis la grille','Perds un cœur au plus','Réussis du premier coup'];return}
    L.but=r.modele?'Recopie le dessin':'Éteins toutes les ampoules';L.e=['Finis la grille','Finis en '+L.p2+' clics au plus','Finis en '+L.p3+' clics au plus']}});
  function etoiles(p){var L=p.L,s=p.to[0],e;if(L.boss)return p.av>=2?3:p.av>=1?2:1;e=L.r.compte?3-s.err:s.n<=L.p3?3:s.n<=L.p2?2:1;return Math.max(1,s.aid?Math.min(e,1):e)}

  var TA=[{co:3,ex:2},{co:4,ex:4},{co:5,ex:5},{co:6,ex:7}],UG=['grille','grilles'];
  function chrono(x,cle,c,t,regle,sec){return {t:t,c:c,cle:cle,regle:regle,v:5,r:function(di){return Object.assign({tmax:sec||120,monte:6},x,x.K&&di>1?{co:di+2,monte:20}:null)}}}
  var icl=M.svg('<g class="l" style="--i:0"><rect x="3" y="1" width="11" height="11" rx="2.500"/></g><g class="l" style="--i:2"><rect x="18" y="1" width="11" height="11" rx="2.500"/></g><g class="l" style="--i:3"><rect x="3" y="16" width="11" height="11" rx="2.500"/></g><g class="l" style="--i:1"><rect x="18" y="16" width="11" height="11" rx="2.500"/></g>');
  function sv(l){return M.SV+l.map(function(q,i){return q.split('').map(function(c,j){return c==='.'?'':'<rect class="'+c+'" x="'+(16+j*11)+'" y="'+(1+i*11)+'" width="9" height="9" rx="2"/>'}).join('')}).join('')+'</svg>'}
  A=M.jeu({id:'mjinter',nom:'Interrupteurs',px:'il',dif:DIF,pm:12,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,u:UG,
    neuf:neuf,pas:pas,apresS:function(s,dt){for(var i=0;i<s.an.length;i++)s.an[i]=Math.max(0,s.an[i]-dt*4)},peint:peint,robot:robot,humain:{p:.8,e:0},
    regles:function(di){return Object.assign({},TA[di])},etoiles:etoiles,
    reste:function(p){var s=p.to[0],L=p.L;return L.r.compte?'':s.n+' / '+(s.n<=L.p3?L.p3:L.p2)+' clics'},centre:function(s,p){return p.L?s.max?(s.max-s.n)+' clics restants':s.n+' clic'+(s.n>1?'s':''):null},
    demo:function(w){return Object.assign({co:5,ex:7},(WO[w].r||FIN[0]),WO[w].r&&WO[w].r.K?{co:4}:null,{compte:0})},
    cartes:[{k:'chrono',n:'3 minutes',d:'Un maximum de grilles',ico:M.CHR},{k:'compte',n:'Clics comptés',d:'Très peu de clics en trop, et 3 vies',ico:icl},{k:'bot',n:'Contre le robot',d:'Le premier à 5 grilles',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, le premier à 5 grilles',ico:Q.ICO.duo}],
    minis:[{k:'modele',n:'Le dessin',d:'Recopie le modèle au lieu de tout éteindre'},{k:'ixe',n:'En diagonale',d:'Un clic change les 4 diagonales'},{k:'couleurs',n:'Trois couleurs',d:'Jaune, rouge, puis éteint'},{k:'fil',n:'Les fils',d:'Des ampoules loin l\'une de l\'autre changent ensemble'}],
    modes:{chrono:chrono({},'solo',null,'3 minutes','Éteins un maximum de grilles en 3 minutes',180),
      compte:{t:'Clics comptés',c:'#7a3fb0',cle:'compte',regle:'Peu de clics en trop, et tu as 3 vies',v:5,r:function(di){return {compte:1,vies:3,marge:[.7,.5,.3,.15][di],monte:5}}},
      bot:{regle:'Le premier à 5 grilles gagne',r:function(){return {but:5}},bot:function(di){return {p:DIF[di].v,e:[.25,.12,.05,0][di]}}},duo:{regle:'Le premier à 5 grilles gagne',r:function(){return {but:5}}},
      modele:chrono({modele:1},'modele','#1c7f96','Le dessin','Recopie un maximum de dessins en 2 minutes'),ixe:chrono({mo:'ixe'},'ixe','#2c8f56','En diagonale','Un clic change les diagonales. 2 minutes, un maximum de grilles'),
      couleurs:chrono({K:3},'couleurs','#a5301c','Trois couleurs','Jaune, rouge, puis éteint. 2 minutes, un maximum de grilles'),fil:chrono({fil:1},'fil','#3a3472','Les fils','Deux ampoules reliées changent ensemble. 2 minutes, un maximum de grilles')},
    bilanS:function(s){return [[s.nt||0,'clics'],[s.r.vies?s.err:Q.duree(s.t),s.r.vies?'erreurs':'temps']]},coins:function(s){return s.pts},
    stats:function(p){var s=p.to[0],L=p.L;return L.boss?[[s.pts+' – '+p.to[1].pts,'grilles'],[s.nt||0,'clics']]:[[s.derN||s.n,'clics'],[L.opt,'au minimum']]},rate:function(p){return p.L.boss?'Le robot a fini avant toi':'Tu n\'as plus de clics'},
    touches:function(p){return p.duo?'Chacun sa grille : clic ou doigt · joueur 1 : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> et <kbd>Espace</kbd> · joueur 2 : les flèches et <kbd>Entrée</kbd>':'Clic ou doigt sur une ampoule · clavier : les flèches et <kbd>Espace</kbd> · un indice limite le niveau à 1 étoile'},
    souris:function(s,t,x,y,R,p){var L=place(s,R,0),c=Math.floor((x-L.x)/L.cs),l=Math.floor((y-L.y)/L.cs),i=c>=0&&l>=0&&c<s.co&&l<s.li?l*s.co+c:-1;if(t==='move'){s.vise=i;return}if(t!=='down')return;s.kb=0;if(Q.tactile())s.vise=-1;if(i>=0){s.k=s.on[i]?i:s.k;clic(s,i);return}
      (L.bt||[]).forEach(function(b){if(M.dans(b,x,y,4)&&!s.att&&!s.rec){PP.sfx.play('ui');if(b.k==='re'){if(!s.max)refait(s)}else aide(s)}})},
    touche:function(s,a){var x=s.k%s.co,y=Math.floor(s.k/s.co),d={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]}[a];if(a==='ok'){s.kb=1;clic(s,s.k);return}if(!d)return;s.kb=1;s.vise=-1;do{x+=d[0];y+=d[1];if(x<0||y<0||x>=s.co||y>=s.li)return}while(!s.on[y*s.co+x]);s.k=y*s.co+x},
    regle:'<p>Clique sur une ampoule : elle change, et ses voisines du haut, du bas, de gauche et de droite aussi. Éteins toute la grille en un minimum de clics.</p><p>Cliquer deux fois au même endroit ne change rien, et l\'ordre des clics ne compte pas. Commence par le haut, puis sers-toi de chaque ligne pour éteindre celle du dessus.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Interrupteurs. On joue de 2 à 8, avec les mêmes grilles pour tous.</p>',
    salon:{titre:'Interrupteurs entre potes',modes:{normal:['Classique','2 minutes, le plus de grilles éteintes gagne',sv(['bb.','.bb','b.b'])],modele:['Le dessin','2 minutes pour recopier un maximum de dessins',sv(['bab','aba','bab'])],ixe:['En diagonale','2 minutes, un clic change les diagonales',sv(['b.b','.a.','b.b'])],couleurs:['Trois couleurs','2 minutes, jaune, rouge, puis éteint',sv(['ab.','bab','.ba'])]},reg:{m:'normal',N:3,d:0}},
    salonR:function(R){return {regle:R.m==='modele'?REG.modele:R.m==='ixe'?REG.ixe:R.m==='couleurs'?REG.K:REG.x,r:Object.assign({tmax:120,monte:6},R.m==='modele'?{modele:1}:R.m==='ixe'?{mo:'ixe'}:R.m==='couleurs'?{K:3,co:Math.min(4,3+(R.d>1?1:0))}:null)}}});
  PP.mjinter.resout=resout;PP.mjinter.clic=clic;PP.mjinter.place=place;
})();

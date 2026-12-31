/* Pixel Pause — Morpion (refait le 31/12/2026). Déroulé, menu, casse-têtes et salon : plateaux.js.
   P : co × li cases, n signes à aligner, np joueurs, b[case] = 0 vide, 1 à 4, 9 rocher.
   Variantes : dis = chacun garde n signes, le plus vieux disparaît ; gob = trois tailles, un gros mange un plus petit ; sup = Super Morpion (81 cases, 9 petites grilles).
   Un coup = la case (+ 100 × taille avec gob). pose() note de quoi défaire, defait() revient en arrière (robots). */
(function(){
  'use strict';
  var Q=PP_GRILLES,U=PP_REFLEX.u,box=U.box,cl=U.cl,eo=U.eo,COL=['#e2361b','#2f7fe0','#1f9d5a','#e0a800'],NOM=['Rouge','Bleu','Vert','Jaune'],D4=[[1,0],[0,1],[1,1],[1,-1]],L8=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],FEN={};
  function hasard(a){return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function neuf(r,g){r=r||{};var co=r.sup?9:r.co||3,P={co:co,li:co,n:r.n||3,np:r.np||2,dis:r.dis||0,gob:!!r.gob,sup:!!r.sup,b:[],z:-1,q:null,tour:r.prem||1,fin:null,coups:0},i,q=hasard(g||1);
    for(i=0;i<co*co;i++)P.b.push(0);if(P.dis){P.q=[];for(i=0;i<P.np;i++)P.q.push([])}if(P.gob){P.sz=P.b.slice();P.st=[];for(i=0;i<P.np;i++)P.st.push([2,2,2])}if(P.sup)P.gb=[0,0,0,0,0,0,0,0,0];
    for(i=0;i<(r.ro||0);){var c=Math.floor(q()*co*co);if(!P.b[c]){P.b[c]=9;i++}}return P}
  function copie(P){return JSON.parse(JSON.stringify(P))}
  function gr(c){return Math.floor(c/27)*3+Math.floor(c%9/3)}
  function pt(c){return Math.floor(c/9)%3*3+c%3}
  function coups(P){var l=[],c,k,p=P.tour;if(P.fin)return l;
    if(P.gob){for(c=0;c<P.b.length;c++)for(k=0;k<3;k++)if(P.st[p-1][k]&&P.b[c]!==9&&(!P.b[c]||P.sz[c]<k))l.push(c+100*k);return l}
    for(c=0;c<P.b.length;c++)if(!P.b[c]&&(!P.sup||!P.gb[gr(c)]&&(P.z<0||gr(c)===P.z)))l.push(c);return l}
  /* l'alignement qui passe par la case c, ou null */
  function aligne(P,c){var co=P.co,p=P.b[c],x0=c%co,y0=Math.floor(c/co),i,d,x,y,l;for(i=0;i<4;i++){d=D4[i];l=[c];for(x=x0+d[0],y=y0+d[1];x>=0&&x<co&&y>=0&&y<co&&P.b[y*co+x]===p;x+=d[0],y+=d[1])l.push(y*co+x);for(x=x0-d[0],y=y0-d[1];x>=0&&x<co&&y>=0&&y<co&&P.b[y*co+x]===p;x-=d[0],y-=d[1])l.unshift(y*co+x);if(l.length>=P.n)return l}return null}
  function trois(b,p){for(var i=0;i<8;i++)if(b[L8[i][0]]===p&&b[L8[i][1]]===p&&b[L8[i][2]]===p)return L8[i];return null}
  function petite(P,G){var x=G%3*3,y=Math.floor(G/3)*27,l=[];for(var i=0;i<9;i++)l.push(P.b[y+Math.floor(i/3)*9+x+i%3]);return l}
  function pose(P,m){var p=P.tour,c=m%100,u={m:m,p:p,c:c,ob:P.b[c],z:P.z,old:-1},i,l;
    if(P.gob){u.os=P.sz[c];P.sz[c]=Math.floor(m/100);P.st[p-1][P.sz[c]]--}
    if(P.dis&&P.q[p-1].length>=P.dis){u.old=P.q[p-1].shift();P.b[u.old]=0}
    P.b[c]=p;if(P.dis)P.q[p-1].push(c);P.coups++;
    if(P.sup){var G=gr(c),b=petite(P,G);u.G=G;u.og=P.gb[G];l=trois(b,p);if(l)P.gb[G]=p;else if(b.every(function(v){return v}))P.gb[G]=9;if(P.gb[G]!==u.og)u.grille=P.gb[G];var t=l&&trois(P.gb,p);if(t)P.fin={w:p,l:t};else if(P.gb.every(function(v){return v}))P.fin={w:0};P.z=P.gb[pt(c)]?-1:pt(c)}
    else if((l=aligne(P,c)))P.fin={w:p,l:l};
    if(!P.fin)suivant(P);if(!P.fin&&(P.dis&&P.coups>=P.dis*P.np*8||!P.sup&&!reste(P)))P.fin={w:0};return u}
  function reste(P){if(P.gob)return coups(P).length>0;for(var i=0;i<P.b.length;i++)if(!P.b[i])return true;return false}
  function suivant(P){for(var i=0;i<P.np;i++){P.tour=P.tour%P.np+1;if(!P.out||!P.out[P.tour])return}}
  function defait(P,u){var p=u.p,c=u.c;P.fin=null;P.tour=p;P.coups--;P.z=u.z;P.b[c]=u.ob;if(P.gob){P.st[p-1][Math.floor(u.m/100)]++;P.sz[c]=u.os}if(P.dis){P.q[p-1].pop();if(u.old>=0){P.q[p-1].unshift(u.old);P.b[u.old]=p}}if(P.sup)P.gb[u.G]=u.og}
  function part(P,p){P.out=P.out||{};P.out[p]=1;var l=[],i;for(i=1;i<=P.np;i++)if(!P.out[i])l.push(i);if(l.length<2)P.fin={w:l[0]||0};else if(P.tour===p)suivant(P)}

  /* ---------- robots ---------- */
  var VAL=[0,1,5,22,80,300],NO=0;
  function fen(P){var k=P.co+'x'+P.n;if(FEN[k])return FEN[k];var l=[],co=P.co,x,y;for(y=0;y<co;y++)for(x=0;x<co;x++)D4.forEach(function(d){var X=x+d[0]*(P.n-1),Y=y+d[1]*(P.n-1);if(X<0||X>=co||Y<0||Y>=co)return;var w=[];for(var i=0;i<P.n;i++)w.push((y+d[1]*i)*co+x+d[0]*i);l.push(w)});return FEN[k]=l}
  function lignes(b,F,p){var s=0,i,j,a,o,v;for(i=0;i<F.length;i++){a=o=0;for(j=0;j<F[i].length;j++){v=b[F[i][j]];if(v===p)a++;else if(v){o++;if(v===9)a=99}}if(a&&o)continue;if(a)s+=VAL[a];else if(o)s-=VAL[o]}return s}
  function note(P,p){if(P.sup){var s=lignes(P.gb,L8,p)*14,G;for(G=0;G<9;G++)if(!P.gb[G])s+=lignes(petite(P,G),L8,p)*(G===4?1.5:G%2?1:1.2);else if(P.gb[G]!==9)s+=(P.gb[G]===p?1:-1)*(G===4?16:G%2?8:12);return s}
    var t=lignes(P.b,fen(P),p);if(P.gob)for(var c=0;c<P.b.length;c++)if(P.b[c]&&P.b[c]!==9)t+=(P.b[c]===p?1:-1)*P.sz[c]*2;return t}
  /* sur les grandes grilles, on ne regarde que les cases proches des signes déjà posés */
  function choix(P){var l=coups(P);if(P.co<5||P.sup)return l;var co=P.co,m=(co-1)/2,o=l.filter(function(c){var x=c%co,y=Math.floor(c/co);for(var j=-1;j<2;j++)for(var i=-1;i<2;i++){var X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<co&&Y<co&&P.b[Y*co+X]&&P.b[Y*co+X]!==9)return true}return false});if(!o.length)o=l.filter(function(c){return Math.abs(c%co-m)<1.6&&Math.abs(Math.floor(c/co)-m)<1.6});return (o.length?o:l).sort(function(a,b){return Math.hypot(a%co-m,Math.floor(a/co)-m)-Math.hypot(b%co-m,Math.floor(b/co)-m)})}
  function nega(P,d,a,b){if(--NO<0)return 0;if(P.fin)return P.fin.w?-9000-d:0;if(!d)return note(P,P.tour);var l=choix(P),i,u,v;for(i=0;i<l.length;i++){u=pose(P,l[i]);v=-nega(P,d-1,-b,-a);defait(P,u);if(v>a)a=v;if(a>=b)break}return a}
  function essai(P,m,p){var t=P.tour;P.tour=p;var u=pose(P,m),w=P.fin?P.fin.w:0;defait(P,u);P.tour=t;return w}
  function robot(P,f,q){q=q||Math.random;var l=choix(P),p=P.tour,i,k,m;if(!l.length)return coups(P)[0];l=U.mel(q,l);
    for(i=0;i<l.length;i++)if(essai(P,l[i],p)===p&&q()<.5+f*.8)return l[i];
    if(!P.sup)for(k=1;k<P.np;k++){var o=(p-1+k)%P.np+1;if(P.out&&P.out[o])continue;for(i=0;i<l.length;i++)if((!P.gob||P.st[o-1][Math.floor(l[i]/100)])&&essai(P,l[i],o)===o&&q()<.35+f){if(!P.gob)return l[i];var g=l.filter(function(x){return x%100===l[i]%100});return g[Math.floor(q()*g.length)]}}
    if(q()<.42-f*.6)return l[Math.floor(q()*l.length)];
    if(P.np>2){var F=fen(P),bs=-1e9,bm=l[0];l.forEach(function(m){var u=pose(P,m),s=q()*(6+20*(1-f));F.forEach(function(w){if(w.indexOf(m)<0)return;var a=0,x=0,ot=0;w.forEach(function(c){var v=P.b[c];if(c===m)return;if(v===p)a++;else if(v){if(ot&&ot!==v)x=9;ot=v;x++}});if(!x)s+=VAL[a+1];else if(!a&&x<9)s+=VAL[x+1]*.8});defait(P,u);if(s>bs){bs=s;bm=m}});return bm}
    var big=P.co>5&&!P.sup,dm=P.sup?1+Math.round(f*4):big?1+Math.round(f*2):P.co>3?1+Math.round(f*4):P.gob?1+Math.round(f*4):1+Math.round(f*7),best=l[0],d,flou=26*Math.pow(1-Math.min(1,f),2)+.5,br=l.map(function(){return q()*flou});NO=P.sup?9000:big?5000:P.co>3?14000:30000;
    for(d=1;d<=dm;d++){var s0=-1e9,b0=l[0];for(i=0;i<l.length;i++){m=l[i];var u=pose(P,m),v=-nega(P,d-1,-1e9,1e9)+br[i];defait(P,u);if(NO<0)break;if(v>s0){s0=v;b0=m}}if(NO<0)break;best=b0;if(s0>8000)break}return best}

  /* ---------- casse-têtes : « gagne en k coups » ---------- */
  function force(P,k){var l=choix(P),i,p=P.tour;for(i=0;i<l.length;i++)if(essai(P,l[i],p)===p)return l[i];if(k<2)return -1;for(i=0;i<l.length;i++)if(tient(P,l[i],k))return l[i];return -1}
  function tient(P,m,k){var p=P.tour,u=pose(P,m),ok=!!P.fin&&P.fin.w===p;if(!P.fin&&k>1){var l=choix(P),i,v;ok=l.length>0;for(i=0;ok&&i<l.length;i++)if(essai(P,l[i],3-p)===3-p)ok=false;for(i=0;ok&&i<l.length;i++){v=pose(P,l[i]);if(P.fin||force(P,k-1)<0)ok=false;defait(P,v)}}defait(P,u);return ok}
  function resiste(P,k){var l=choix(P),i,j,bm=l[0],bj=-1;for(i=0;i<l.length;i++){var u=pose(P,l[i]);for(j=1;j<k&&force(P,j)<0;j++);defait(P,u);if(j>bj){bj=j;bm=l[i]}}return bm}
  /* a = 4 à aligner sur 5 × 5, d = trois signes chacun, g = trois tailles */
  var SOR={a:{co:5,n:4},d:{dis:3},g:{gob:1}};
  function lit(s,k){var P=neuf(SOR[k[0]],1);s.split('.').forEach(function(m){pose(P,+m)});return P}

  /* ---------- dessin ---------- */
  function signe(g,p,x,y,r,k,c){k=k==null?1:k;g.strokeStyle=g.fillStyle=c||COL[p-1];g.lineWidth=r*.36;g.lineCap='round';g.lineJoin='round';g.beginPath();var q=r*.68;
    if(p===1){var a=cl(k*2),b=cl(k*2-1);g.moveTo(x-q,y-q);g.lineTo(x-q+2*q*a,y-q+2*q*a);if(b>0){g.moveTo(x+q,y-q);g.lineTo(x+q-2*q*b,y-q+2*q*b)}g.stroke()}
    else if(p===2){g.arc(x,y,r*.74,-Math.PI/2,-Math.PI/2+6.2832*k);g.stroke()}
    else if(p===3){g.save();g.translate(x,y);g.scale(k,k);g.moveTo(0,-r*.78);g.lineTo(r*.8,r*.6);g.lineTo(-r*.8,r*.6);g.closePath();g.stroke();g.restore()}
    else{g.save();g.translate(x,y);g.scale(k,k);U.rr(g,-q,-q,2*q,2*q,r*.1);g.stroke();g.restore()}}
  function place(P,W,H,nu){return PP_PLATEAU.cadre(P.co,P.li,W,H,nu,P.gob?(H>W?96:nu?0:76):0)}
  function tailles(P,L){var w=L.v?104:88,h=L.v?78:62;return [0,1,2].map(function(k){return {k:k,x:L.x+L.w/2-w*1.5-12+k*(w+12),y:L.y+L.h+(L.v?26:20),w:w,h:h}})}
  function rayon(P,cs,c){return cs*(P.gob?[.19,.29,.39][P.sz[c]]:.33)}
  function taille(P,s){var st=P.st[P.tour-1],k=s.ta==null?2:s.ta;if(!st[k])k=[2,1,0].filter(function(i){return st[i]})[0];return k==null?0:k}
  function vise(P,L,x,y,s,clic){if(P.gob&&clic){var b=tailles(P,L).filter(function(b){return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h})[0];if(b){if(P.st[P.tour-1][b.k])s.ta=b.k;return -2}}
    var c=Math.floor((x-L.x)/L.cs),r=Math.floor((y-L.y)/L.cs);if(c<0||r<0||c>=P.co||r>=P.li)return -1;c+=r*P.co;return P.gob?c+100*taille(P,s):c}
  function dessine(g,P,L,o){var cs=L.cs,co=P.co,ev=o.ev,i,x,y,s=o.s,e=cs*(co>6?.05:.045),cou=o.mien||o.nu,leg=o.mien?coups(P):null;
    box(g,L.x-12,L.y-8,L.w+24,L.h+24,20,'rgba(0,0,0,.2)');box(g,L.x-12,L.y-12,L.w+24,L.h+24,20,'#1b1815');
    if(P.sup)for(i=0;i<9;i++){var act=!P.fin&&!P.gb[i]&&(P.z<0||P.z===i)&&!ev;box(g,L.x+i%3*3*cs+2,L.y+Math.floor(i/3)*3*cs+2,cs*3-4,cs*3-4,8,act?COL[P.tour-1]:'#3a342c')}
    for(i=0;i<P.b.length;i++){x=L.x+i%co*cs;y=L.y+Math.floor(i/co)*cs;var ma=P.sup?4+(i%9%3===0?2:0):0,X=x+cs/2,Y=y+cs/2,v=P.b[i];
      if(P.sup)box(g,X-cs*.42,Y-cs*.42,cs*.84,cs*.84,5,'#f1ece2');else box(g,x+e,y+e,cs-2*e,cs-2*e,cs*.13,v===9?'#3a342c':'#f1ece2');
      if(v===9&&!P.sup){box(g,X-cs*.24,Y-cs*.24,cs*.48,cs*.48,cs*.1,'#6d675e');continue}
      if(o.vis>=0&&o.vis%100===i&&leg&&leg.indexOf(o.vis)>=0){g.globalAlpha=.32;signe(g,P.tour,X,Y,P.gob?cs*[.19,.29,.39][Math.floor(o.vis/100)]:cs*.33);g.globalAlpha=1}
      if(o.indice>=0&&o.indice%100===i){g.globalAlpha=.55+.4*Math.sin(o.t*5);U.rr(g,x+e,y+e,cs-2*e,cs-2*e,cs*.13);g.strokeStyle='#e2361b';g.lineWidth=cs*.07;g.stroke();g.globalAlpha=1}
      if(o.kb&&o.vis%100===i){U.rr(g,x+e,y+e,cs-2*e,cs-2*e,cs*.13);g.strokeStyle='#141210';g.lineWidth=cs*.05;g.stroke()}
      if(o.rate&&o.rate.m%100===i){g.globalAlpha=1-cl(o.rate.t/.6);signe(g,1,X+Math.sin(o.rate.t*40)*cs*.05,Y,P.gob?cs*[.19,.29,.39][Math.floor(o.rate.m/100)]:cs*.33,1,'#8a8378');g.globalAlpha=1}
      if(ev&&ev.old===i){g.globalAlpha=1-o.k;signe(g,ev.p,X,Y,cs*.33*(1-o.k*.5));g.globalAlpha=1}
      if(!v)continue;var cur=ev&&ev.c===i;if(cur&&ev.ob){signe(g,ev.ob,X,Y,cs*[.19,.29,.39][ev.os])}
      /* le signe qui va disparaître est plus pâle */
      var vieux=P.dis&&!P.fin&&!ev&&P.tour===v&&P.q[v-1].length>=P.dis&&P.q[v-1][0]===i;g.globalAlpha=vieux?.38+.12*Math.sin(o.t*5):P.sup&&P.gb[gr(i)]?.25:1;
      if(P.gob&&cur&&ev.ob){g.globalAlpha=1;box(g,X-cs*.44*o.k,Y-cs*.44*o.k,cs*.88*o.k,cs*.88*o.k,cs*.12,'#f1ece2')}
      signe(g,v,X,Y,rayon(P,cs,i),cur?eo(o.k):1);g.globalAlpha=1;
      if(o.der>=0&&o.der%100===i&&!o.fin)box(g,X-cs*.06,y+cs-e-cs*.09,cs*.12,cs*.045,cs*.02,COL[v-1])}
    if(P.sup)for(i=0;i<9;i++)if(P.gb[i]&&P.gb[i]!==9){var nv=ev&&ev.G===i&&ev.grille;g.globalAlpha=.88;var a=L.x+(i%3*3+1.5)*cs,b=L.y+(Math.floor(i/3)*3+1.5)*cs;box(g,a-cs*1.42,b-cs*1.42,cs*2.84,cs*2.84,8,'#f1ece2');g.globalAlpha=1;signe(g,P.gb[i],a,b,cs*1.12,nv?eo(o.k):1)}
    if(P.gob&&!o.nu){var st=P.st[Math.min(P.np,P.tour)-1],t=taille(P,s);tailles(P,L).forEach(function(b){var on=o.mien&&b.k===t;g.globalAlpha=st[b.k]?1:.35;box(g,b.x,b.y,b.w,b.h,12,on?'#f1ece2':'#3a342c');signe(g,P.tour,b.x+b.w*.38,b.y+b.h/2,b.h*[.19,.28,.37][b.k]);U.lab(g,'× '+st[b.k],b.x+b.w*.8,b.y+b.h/2+1,17,on?'#141210':'#f1ece2');g.globalAlpha=1})}
    if(o.fin&&o.fin.l&&o.tf>=0){var l=o.fin.l,K=cl(o.tf/.35),q=P.sup?function(G){return [L.x+(G%3*3+1.5)*cs,L.y+(Math.floor(G/3)*3+1.5)*cs]}:function(c){return [L.x+(c%co+.5)*cs,L.y+(Math.floor(c/co)+.5)*cs]},A=q(l[0]),B=q(l[l.length-1]),z=P.sup?cs*.3:cs*.12;g.lineCap='round';g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(A[0]+(B[0]-A[0])*K,A[1]+(B[1]-A[1])*K);g.strokeStyle='#141210';g.lineWidth=z*2;g.stroke();g.strokeStyle='#fff';g.lineWidth=z;g.stroke()}}
  function touche(P,s,dx,dy){if(s.cur<0)s.cur=Math.floor(P.b.length/2);else{var x=Math.max(0,Math.min(P.co-1,s.cur%P.co+dx)),y=Math.max(0,Math.min(P.li-1,Math.floor(s.cur/P.co)+dy));s.cur=y*P.co+x}}
  function clavier(P,s){if(s.cur<0)s.cur=Math.floor(P.b.length/2);return s.cur+(P.gob?100*taille(P,s):0)}

  /* ---------- règles ---------- */
  var SV=PP_PLATEAU.SV,G9={co:9,n:5},JEU={bot:{co:5,n:4},sup:{sup:1},b3:{co:7,n:4,np:3},duo:{potes:1},dsup:{sup:1,potes:1},t3:{co:7,n:4,np:3,potes:1},dis:{dis:3},gob:{gob:1},eclair:{co:5,n:4,sec:5}};
  function regleT(r){return r.np>2?'Deux robots en même temps : aligne 4 signes avant eux':r.sup?'Gagne 3 petites grilles alignées. La case jouée choisit la grille du prochain coup':r.dis?'Chacun garde 3 signes : au 4e, le plus vieux disparaît':r.gob?'Un gros signe peut manger un plus petit. Aligne 3 signes':r.sec?r.sec+' secondes par coup, sinon il est joué au hasard':r.ro?'Aligne '+r.n+' signes. Les rochers ne comptent pour personne':r.n>3?'Aligne '+r.n+' signes, en ligne, en colonne ou en diagonale':'Aligne 3 signes, en ligne, en colonne ou en diagonale'}
  function nomT(r){return r.np>2?'Trois signes':r.sup?'Super Morpion':r.dis?'Ça disparaît':r.gob?'Gros mange petit':r.sec?'Éclair':r.ro?'Les rochers':r.n===5?'Aligne 5':r.n===4?'Aligne 4':'Le classique'}
  PP_PLATEAU({id:'mjmorpion',nom:'Morpion',px:'mo',dif:PP_PLATEAU.DIF,col:COL,noms:NOM,npm:2,compte:1,manche:2,maxj:4,CT:PP_PLATEAU.CT.mo,niv:[['a1','d1'],['a2','d2'],['a2','g2','d3'],['a3','d3']],clair:[0,0,0,1],
    mondes:[{n:'La cour',c:'#2c8f56',s:'foret',t:'Le morpion classique, 3 sur 3',r:{},k:['a1','d1','a1','a2']},
      {n:'Le quartier',c:'#b8690c',s:'ville',t:'Nouveau : chacun garde 3 signes, le plus vieux disparaît',r:{dis:3},k:['d1','d2','d1','d2']},
      {n:'Le large',c:'#1c7f96',s:'mer',t:'Nouveau : aligne 4 signes sur une grande grille',r:{co:5,n:4},k:['a2','a2','a2','a2']},
      {n:'Le canyon',c:'#b5562b',s:'desert',t:'Nouveau : des rochers bouchent des cases',r:{co:6,n:4,ro:6},k:['a2','d2','a2','a2']},
      {n:'La fabrique',c:'#c2477f',s:'usine',t:'Nouveau : un gros signe mange un plus petit',r:{gob:1},k:['g2','g2','a2','g2']},
      {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : 5 secondes pour jouer',r:{co:5,n:4,sec:5},k:['a2','d3','a2','a3']},
      {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : le Super Morpion, neuf grilles en une',r:{sup:1},k:['d3','a3','g2','d3']},
      {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : il faut aligner 5 signes',r:G9,k:['a3','a3','d3','a3']},
      {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : deux robots en même temps',r:{co:7,n:4,np:3},k:['d3','a3','d3','a3']},
      {n:'Le château',c:'#6b5637',s:'chateau',t:'Toutes les règles, contre les plus forts',r:null,k:['a3','d3','a3','d3']}],
    fin6:[{dis:3,sec:5},{gob:1},{co:6,n:4,ro:5,sec:6},{co:9,n:5,ro:6},{sup:1},{sup:1}],
    neuf:neuf,copie:copie,coups:coups,pose:pose,part:part,robot:robot,force:force,tient:tient,resiste:resiste,lit:lit,place:place,vise:vise,dessine:dessine,pion:function(g,p,x,y,r){signe(g,p,x,y,r)},duree:function(){return .32},points:function(){return null},touche:touche,clavier:clavier,motif:PP_PLATEAU.fond,regleT:regleT,nomT:nomT,
    autre:function(s,c){if(s.P.gob&&/^Digit[123]$/.test(c)&&s.P.st[s.P.tour-1][c.slice(5)-1])s.ta=c.slice(5)-1},
    nonT:function(P,m){return P.sup&&!P.b[m]&&!P.gb[gr(m)]?'Joue dans la grille de couleur':P.gob?'Il faut un signe plus gros':'Cette case est prise'},
    casseT:function(k){return 'Gagne en '+k[1]+' coup'+(k[1]>1?'s':'')+(k[0]==='d'?' : au 4e signe, le plus vieux part':k[0]==='g'?' : les gros mangent les petits':' : aligne 4 signes')},
    /* petites grilles : le premier à 2 manches, les égalités ne comptent pas ; grandes grilles : une seule manche */
    juge:function(L){var r=L.r,un=r.sup||r.np>2;L.man=un?1:L.boss===2&&!r.sec?3:2;L.max=un?0:L.man*2+3;
      if(un){L.but='Gagne la partie';L.l3=r.sup?26:10;L.l2=r.sup?32:14;L.e=['Gagne la partie','Gagne en '+L.l2+' coups au plus','Gagne en '+L.l3+' coups au plus'];if(r.sup)L.but='Gagne 3 petites grilles alignées'}
      else{L.but='Le premier à '+L.man+' manches';L.e=['Gagne le match','Gagne sans perdre une manche','Gagne '+L.man+' à 0, sans égalité'];if(!r.co&&!r.dis&&!r.gob)L.f=Math.min(.3,L.f)}},
    etoiles:function(s,L){if(L.man<2){var j=Math.ceil(s.P.coups/s.P.np);return s.P.fin.w!==1?0:j<=L.l3?3:j<=L.l2?2:1}return s.sc[0]<L.man?0:s.sc[1]?1:s.mn>L.man?2:3},
    enCours:function(s,L){if(L.man<2){var j=Math.ceil(s.P.coups/s.P.np);return j<=L.l3?3:j<=L.l2?2:1}return s.sc[1]?1:s.mn-1>s.sc[0]?2:3},
    bilan:function(s){return s.man>1?[[s.sc[0]+' – '+s.sc[1],'manches'],[s.mn,'manche'+(s.mn>1?'s':'')+' jouée'+(s.mn>1?'s':'')]]:[[Math.ceil(s.P.coups/s.P.np),'signes posés']]},
    conseil:'Regarde où l\'autre peut finir sa ligne avant de jouer',
    touches:'Clique ou touche une case · clavier : <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> puis <kbd>Espace</kbd>',
    JEU:JEU,NMI:{dis:'Ça disparaît',gob:'Gros mange petit',eclair:'Éclair',casse:'Casse-têtes'},fondMini:{dis:1,gob:4,eclair:9},demo:[{sup:1},{co:5,n:4},{co:7,n:4,np:3}],avance:3,
    grand:function(r){return r.dis||r.gob?{co:4,n:3}:r.sup?{sup:0,co:7,n:4}:{co:7,n:4}},
    cartes:[{k:'bot',n:'Contre le robot',d:'Aligne 4 signes sur une grille de 5 sur 5',ico:Q.ICO.bot},{k:'sup',n:'Super Morpion',d:'Neuf grilles en une, contre le robot',ico:'<svg class="ic-pl" viewBox="0 0 32 28" aria-hidden="true">'+[0,1,2,3,4,5,6,7,8].map(function(i){return '<rect'+(i%4===0?' class="n l"':'')+' style="--i:'+i/2+'" x="'+(3+i%3*9)+'" y="'+(1+Math.floor(i/3)*9)+'" width="7.500" height="7.500" rx="1.500"/>'}).join('')+'</svg>'},
      {k:'b3',n:'Contre 2 robots',d:'Trois signes, sur une grande grille',ico:'<svg class="ic-pl" viewBox="0 0 32 28" aria-hidden="true"><path class="s" d="M3 9l7 9M10 9l-7 9"/><circle class="s n2" cx="17" cy="13.500" r="4"/><path class="s" d="M27 9l4 8h-8z"/></svg>'},
      {k:'duo',n:'2 joueurs',d:'Le morpion classique, même écran',ico:Q.ICO.duo},{k:'dsup',n:'Super à 2',d:'Neuf grilles en une, même écran',ico:Q.ICO.duo},{k:'t3',n:'3 joueurs',d:'Même écran, sur une grande grille',ico:'<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true"><circle cx="8" cy="20" r="6"/><circle cx="24" cy="20" r="6" style="--i:1"/><circle cx="16" cy="7" r="6" style="--i:2"/></svg>'}],
    minis:[{k:'casse',n:'Casse-têtes',d:'Trouve le coup qui gagne à tous les coups'},{k:'dis',n:'Ça disparaît',d:'Trois signes chacun, le plus vieux s\'en va'},{k:'gob',n:'Gros mange petit',d:'Trois tailles, et les gros mangent les petits'},{k:'eclair',n:'Éclair',d:'5 secondes pour jouer chaque coup'}],
    MOD:{sup:['Super Morpion','Neuf grilles en une, ou une grande grille à plus de 2',SV+'<path class="s a" d="M6 7l18 20M24 7L6 27"/><circle class="s c" cx="48" cy="17" r="10"/></svg>',{sup:1}],dis:['Ça disparaît','Trois signes chacun, le plus vieux s\'en va',SV+'<circle class="s c" cx="12" cy="17" r="8"/><circle class="s c" cx="33" cy="17" r="8"/><circle class="s c e" cx="54" cy="17" r="8"/></svg>',{dis:3}],
      gob:['Gros mange petit','Trois tailles, et les gros mangent les petits',SV+'<path class="s a" d="M8 13l8 8M16 13l-8 8"/><circle class="s c" cx="44" cy="17" r="13"/></svg>',{gob:1}],course:['Course','Les mêmes casse-têtes pour tous, jusqu\'à 8 joueurs',SV+'<path class="a" d="M4 6h26v8H4z"/><path class="c" d="M4 20h44v8H4z"/></svg>',{course:1}]},
    course:function(q,dif){var l=[];[['a1','d1'],['a2','d2'],['a2','g2','d2'],['a2','d3','g2']][dif].forEach(function(k){PP_PLATEAU.CT.mo[k].forEach(function(p){l.push({p:p,k:k})})});return U.mel(q,l).slice(0,5)},
    regle:'<p>Pose ton signe dans une case libre. Le premier qui en aligne assez gagne, en ligne, en colonne ou en diagonale. Dans le Super Morpion, la case où tu joues décide dans quelle petite grille l\'autre doit jouer ensuite.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Morpion. On joue de 2 à 4, ou jusqu\'à 8 en course.</p>'});
})();

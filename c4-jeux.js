/* Pixel Pause — Quatre en ligne : les règles, les robots, les casse-têtes et le dessin de la grille (31/12/2026). Le jeu lui-même est dans c4.js.
   Une grille P : co colonnes, li rangées, n jetons à aligner, np joueurs, pop = on peut retirer un de ses jetons du bas.
   b[c*li+r] = 0 vide, 1 à 4 joueur, 9 rocher (r = 0 en bas) ; h[c] = hauteur de la colonne.
   Un coup : 0 à co-1 pour lâcher un jeton, 100 + colonne pour en retirer un. */
window.PP_C4=(function(){
  'use strict';
  var D4=[[1,0],[0,1],[1,1],[1,-1]],FEN={};
  function neuf(o){var P={co:o.co||7,li:o.li||6,n:o.n||4,np:o.np||2,pop:!!o.pop,b:[],h:[],coups:0,gel:-1,ge:!!o.gel,g:o.g||1};for(var i=0;i<P.co*P.li;i++)P.b.push(0);for(i=0;i<P.co;i++)P.h.push(0);(o.roc||[]).forEach(function(c){P.b[c*P.li+P.h[c]++]=9});gele(P);return P}
  function copie(P){return Object.assign({},P,{b:P.b.slice(),h:P.h.slice()})}
  /* la colonne gelée change à chaque coup, la même chez tous les joueurs */
  function gele(P){if(!P.ge)return;var l=[],c;for(c=0;c<P.co;c++)if(P.h[c]<P.li&&c!==P.gel)l.push(c);var x=Math.imul(P.g+P.coups*7919,2654435761)>>>8;P.gel=l.length>1?l[x%l.length]:-1}
  function peut(P,m,p){if(m>=100){var c=m-100;return P.pop&&P.h[c]>0&&P.b[c*P.li]===p}return m>=0&&m<P.co&&P.h[m]<P.li&&m!==P.gel}
  function coups(P,p){var l=[],c,m=(P.co-1)/2;for(c=0;c<P.co;c++)if(peut(P,c,p))l.push(c);l.sort(function(a,b){return Math.abs(a-m)-Math.abs(b-m)});if(P.pop)for(c=0;c<P.co;c++)if(peut(P,100+c,p))l.push(100+c);return l}
  function pose(P,m,p){var o,i,L=P.li;if(m<100){P.b[m*L+P.h[m]++]=p;return}m-=100;o=m*L;for(i=0;i<P.h[m]-1;i++)P.b[o+i]=P.b[o+i+1];P.b[o+--P.h[m]]=0}
  function enleve(P,m,p){var o,i,L=P.li;if(m<100){P.b[m*L+--P.h[m]]=0;return}m-=100;o=m*L;for(i=P.h[m];i>0;i--)P.b[o+i]=P.b[o+i-1];P.b[o]=p;P.h[m]++}
  /* le jeton de la case (c, r) fait-il un alignement ? renvoie les cases, ou null */
  function aligne(P,c,r){var p=P.b[c*P.li+r],i,d,x,y,l;if(!p||p>8)return null;for(i=0;i<4;i++){d=D4[i];l=[[c,r]];for(x=c+d[0],y=r+d[1];x>=0&&x<P.co&&y>=0&&y<P.li&&P.b[x*P.li+y]===p;x+=d[0],y+=d[1])l.push([x,y]);for(x=c-d[0],y=r-d[1];x>=0&&x<P.co&&y>=0&&y<P.li&&P.b[x*P.li+y]===p;x-=d[0],y-=d[1])l.unshift([x,y]);if(l.length>=P.n)return l}return null}
  /* qui gagne juste après le coup m de p : 0, ou le joueur. Après un retrait, celui qui vient de jouer passe en premier */
  function gagnant(P,m,p){if(m<100)return aligne(P,m,P.h[m]-1)?p:0;var c=m-100,r,q=0;for(r=0;r<P.h[c];r++)if(aligne(P,c,r)){if(P.b[c*P.li+r]===p)return p;q=P.b[c*P.li+r]}return q}
  function ligneDe(P,p){for(var c=0;c<P.co;c++)for(var r=0;r<P.h[c];r++)if(P.b[c*P.li+r]===p){var l=aligne(P,c,r);if(l)return l}return null}

  /* ---------- robots ---------- */
  function fenetres(P){var k=P.co+'x'+P.li+'x'+P.n;if(FEN[k])return FEN[k];var l=[],c,r;for(c=0;c<P.co;c++)for(r=0;r<P.li;r++)D4.forEach(function(d){var x=c+d[0]*(P.n-1),y=r+d[1]*(P.n-1);if(x<0||x>=P.co||y<0||y>=P.li)return;var w=[];for(var i=0;i<P.n;i++)w.push((c+d[0]*i)*P.li+r+d[1]*i);l.push(w)});return FEN[k]=l}
  var VAL=[0,1,4,18,60];
  function note(P,p){var F=fenetres(P),s=0,i,j,w,v,a,b,z=5-P.n;for(i=0;i<F.length;i++){w=F[i];a=b=0;for(j=0;j<w.length;j++){v=P.b[w[j]];if(v===p)a++;else if(v){b++;if(v>8)a=9}}if(a&&b)continue;if(a)s+=VAL[Math.max(0,a+z-1)];else if(b)s-=VAL[Math.max(0,b+z-1)]}return s}
  var NO=0;
  function nega(P,p,d,a,b){if(--NO<0)return 0;var l=coups(P,p),i,m,w,v;if(!l.length)return 0;if(!d)return note(P,p);
    for(i=0;i<l.length;i++){m=l[i];pose(P,m,p);w=gagnant(P,m,p);v=w===p?9000+d:w?-9000-d:-nega(P,3-p,d-1,-b,-a);enleve(P,m,p);if(v>a)a=v;if(a>=b)break}return a}
  /* f = force du robot, de 0 (il rate souvent) à 1 (il calcule 8 coups d'avance). q = hasard */
  function robot(P,p,f,q){q=q||Math.random;var l=coups(P,p),i,k,o,m;if(!l.length)return -1;
    for(i=0;i<l.length;i++)if(essai(P,l[i],p)===p&&q()<.55+f*.6)return l[i];
    for(k=1;k<P.np;k++){o=(p-1+k)%P.np+1;for(i=0;i<l.length;i++)if(l[i]<100&&essai(P,l[i],o)===o&&q()<.4+f*.75)return l[i]}
    if(q()<.36-f*.5){m=l.filter(function(x){return x<100});if(m.length)return m[Math.floor(q()*q()*m.length)]}
    if(P.np>2)return melee(P,p,f,l,q);
    var dm=Math.max(1,Math.min(P.co>7||P.pop?5:7,1+Math.round(f*6))),best=l[0],d,flou=70*Math.pow(1-Math.min(1,f),2)+1,br=l.map(function(){return q()*flou});NO=90000;
    for(d=Math.min(2,dm);d<=dm;d++){var bs=-1e9,bm=l[0];for(i=0;i<l.length;i++){m=l[i];pose(P,m,p);var w=gagnant(P,m,p),v=(w===p?9500:w?-9500:-nega(P,3-p,d-1,-1e9,1e9))+br[i];enleve(P,m,p);if(NO<0)break;if(v>bs){bs=v;bm=m}}if(NO<0)break;best=bm;if(bs>8000||bs<-8000&&f>.5)break}
    return best}
  function essai(P,m,p){pose(P,m,p);var w=gagnant(P,m,p);enleve(P,m,p);return w}
  /* à trois ou quatre couleurs : il regarde ses alignements et évite d'offrir la victoire */
  function melee(P,p,f,l,q){var F=fenetres(P),bs=-1e9,bm=l[0];l.forEach(function(m){pose(P,m,p);var s=q()*(8+30*(1-f)),i,j;for(i=0;i<F.length;i++){var a=0,x=0,ot=0,v;for(j=0;j<P.n;j++){v=P.b[F[i][j]];if(v===p)a++;else if(v){if(ot&&ot!==v)x=9;ot=v;x++}}if(a&&!x)s+=VAL[Math.max(0,a+4-P.n)];if(!a&&x&&x<9)s-=VAL[Math.max(0,x+4-P.n)]*.8}
      for(j=1;j<P.np;j++){var o=(p-1+j)%P.np+1;if(m<100&&P.h[m]<P.li&&essai(P,m,o)===o)s-=400*(.3+f)}enleve(P,m,p);if(s>bs){bs=s;bm=m}});return bm}

  /* ---------- casse-têtes : « gagne en k coups » ---------- */
  /* le premier coup qui force la victoire de p en k coups au plus, ou -1 */
  function force(P,p,k){var l=coups(P,p),i;for(i=0;i<l.length;i++)if(essai(P,l[i],p)===p)return l[i];if(k<2)return -1;for(i=0;i<l.length;i++)if(tient(P,l[i],p,k))return l[i];return -1}
  /* le coup m garde-t-il la victoire en k coups (m compris), quoi que fasse l'autre ? */
  function tient(P,m,p,k){pose(P,m,p);var ok=gagnant(P,m,p)===p;if(!ok&&k>1){var l=coups(P,3-p),i;ok=l.length>0;for(i=0;ok&&i<l.length;i++)if(essai(P,l[i],3-p)===3-p)ok=false;for(i=0;ok&&i<l.length;i++){pose(P,l[i],3-p);if(force(P,p,k-1)<0)ok=false;enleve(P,l[i],3-p)}}enleve(P,m,p);return ok}
  /* la réponse qui résiste le plus longtemps */
  function resiste(P,p,k){var l=coups(P,p),i,j,bm=l[0],bj=-1;for(i=0;i<l.length;i++){pose(P,l[i],p);for(j=1;j<k&&force(P,3-p,j)<0;j++);enleve(P,l[i],p);if(j>bj){bj=j;bm=l[i]}}return bm}
  function rejoue(s){var P=neuf({});for(var i=0;i<s.length;i++)pose(P,+s[i],i%2+1);P.coups=s.length;return P}

  /* ---------- dessin ---------- */
  var U=window.PP_REFLEX&&PP_REFLEX.u,COL=['#e2361b','#f3c623','#27a35f','#3a8cff'],NOM=['Rouge','Jaune','Vert','Bleu'];
  /* chaque couleur a aussi son dessin, pour les distinguer sans voir les couleurs */
  function signe(g,p,x,y,r){g.beginPath();if(p===1)g.arc(x,y,r*.42,0,6.29);else if(p===2){for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.24:r*.52;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}else if(p===3){g.moveTo(x,y-r*.5);g.lineTo(x+r*.48,y+r*.34);g.lineTo(x-r*.48,y+r*.34);g.closePath()}else g.rect(x-r*.34,y-r*.34,r*.68,r*.68)}
  var NU={};
  function teinte(p,k){var c=p+','+k;return NU[c]||(NU[c]=PP_GRILLES.nuance(COL[p-1],k))}
  function teinteC(c,k){return PP_BEAU.ton(c,k)}
  function jeton(g,p,x,y,r,a){if(p===9){rocher(g,x,y,r);return}g.globalAlpha=a==null?1:a;g.beginPath();g.arc(x,y,r,0,6.29);g.fillStyle=teinte(p,-.24);g.fill();g.beginPath();g.arc(x,y-r*.05,r*.93,0,6.29);g.fillStyle=PP_ARCADE_DESSIN.lin(g,x,y-r,x,y+r,[teinteC(COL[p-1],.4),COL[p-1],teinteC(COL[p-1],-.18)]);g.fill();g.beginPath();g.arc(x,y,r*.7,0,6.29);g.strokeStyle=teinte(p,-.2);g.lineWidth=r*.09;g.stroke();signe(g,p,x,y,r);g.fillStyle=teinte(p,-.2);g.fill();
    g.beginPath();g.arc(x,y-r*.03,r*.82,-2.6,-1.5);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=r*.08;g.lineCap='round';g.stroke();g.globalAlpha=1}
  function rocher(g,x,y,r){g.beginPath();for(var i=0;i<9;i++){var a=i*6.283/9+.2,q=r*(.9+(i*7%3)*.05);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fillStyle='#6d675e';g.fill();g.beginPath();g.moveTo(x-r*.6,y-r*.1);g.lineTo(x-r*.1,y-r*.62);g.lineTo(x+r*.45,y-r*.35);g.lineTo(x,y);g.closePath();g.fillStyle='#8c8579';g.fill()}
  function flocon(g,x,y,r){g.strokeStyle='#fff';g.lineWidth=r*.16;g.lineCap='round';g.beginPath();for(var i=0;i<3;i++){var a=i*Math.PI/3+Math.PI/2,c=Math.cos(a)*r,s=Math.sin(a)*r;g.moveTo(x-c,y-s);g.lineTo(x+c,y+s)}g.stroke()}
  /* L = {x, y, cs} ; o : an (jetons qui tombent), dec (colonne qui descend après un retrait), vis {m, p}, der, gagne, t, c (couleur du cadre) */
  function dessine(g,P,L,o){o=o||{};var cs=L.cs,R=cs*.41,w=P.co*cs,h=P.li*cs,x0=L.x,y0=L.y,c,r,v,q=cs*.2,cad=o.c||'#2563b8',t=o.t||0;
    /* pieds et ombre */
    PP_BEAU.ombre(g,x0+w/2+6,y0+h/2+20,w*.72,h*.72,.6);
    g.fillStyle='#1b1815';U.rr(g,x0-4,y0-4,w+8,h+8,q);g.fill();
    g.save();g.beginPath();g.rect(x0-4,o.haut||0,w+8,y0+h+4-(o.haut||0));g.clip();
    for(c=0;c<P.co;c++)for(r=0;r<P.h[c];r++){v=P.b[c*P.li+r];if(!v||o.an&&o.an.some(function(a){return a.c===c&&a.r===r}))continue;var dy=o.dec&&o.dec.c===c?-cs*o.dec.k:0;jeton(g,v,x0+c*cs+cs/2,y0+(P.li-1-r)*cs+cs/2+dy,R)}
    (o.an||[]).forEach(function(a){jeton(g,a.p,x0+a.c*cs+cs/2,y0+(P.li-1-a.r)*cs+cs/2-a.y*cs,R)});
    g.restore();
    /* la façade percée */
    g.beginPath();U.rr(g,x0-10,y0-10,w+20,h+20,q+6);/* rr ouvre son propre tracé */for(c=0;c<P.co;c++)for(r=0;r<P.li;r++){var X=x0+c*cs+cs/2,Y=y0+r*cs+cs/2;g.moveTo(X+R,Y);g.arc(X,Y,R,0,6.29,true)}g.fillStyle=L.petit?cad:PP_ARCADE_DESSIN.lin(g,x0,y0,x0+w*.35,y0+h,[teinteC(cad,.26),cad,teinteC(cad,-.28)]);g.fill('evenodd');if(!L.petit){U.rr(g,x0-8.5,y0-8.5,w+17,h+17,q+5);g.strokeStyle='rgba(255,255,255,.38)';g.lineWidth=1.8;g.stroke();for(c=0;c<P.co;c++)for(r=0;r<P.li;r++){X=x0+c*cs+cs/2;Y=y0+r*cs+cs/2;PP_ARCADE_DESSIN.im(g,'tro'+Math.round(cs),X,Y,cs,cs,function(g){var d=g.createRadialGradient(0,R*.22,R*.6,0,R*.22,R*1.12);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=d;g.beginPath();g.arc(0,0,R,0,7);g.fill()})}}
    if(!L.petit){g.lineWidth=cs*.045;g.strokeStyle='rgba(0,0,0,.22)';g.beginPath();for(c=0;c<P.co;c++)for(r=0;r<P.li;r++){X=x0+c*cs+cs/2;Y=y0+r*cs+cs/2;g.moveTo(X+R*Math.cos(3.3),Y+R*Math.sin(3.3));g.arc(X,Y,R,3.3,6.1)}g.stroke();g.strokeStyle='rgba(255,255,255,.22)';g.beginPath();for(c=0;c<P.co;c++)for(r=0;r<P.li;r++){X=x0+c*cs+cs/2;Y=y0+r*cs+cs/2;g.moveTo(X+(R+2)*Math.cos(.5),Y+(R+2)*Math.sin(.5));g.arc(X,Y,R+2,.5,2.6)}g.stroke()}
    if(P.gel>=0){g.fillStyle='rgba(190,232,255,.42)';U.rr(g,x0+P.gel*cs+3,y0-6,cs-6,h+12,q);g.fill();flocon(g,x0+P.gel*cs+cs/2,y0-cs*.52,cs*.26)}
    if(o.indice>=0){g.fillStyle='rgba(255,255,255,'+(.16+.12*Math.sin(t*5))+')';U.rr(g,x0+o.indice*cs+2,y0-6,cs-4,h+12,q);g.fill()}
    if(o.vis&&o.vis.m>=0){if(o.vis.m<100){g.fillStyle='rgba(255,255,255,.13)';U.rr(g,x0+o.vis.m*cs+2,y0-6,cs-4,h+12,q);g.fill();jeton(g,o.vis.p,x0+o.vis.m*cs+cs/2,y0-cs*.56+Math.sin(t*4)*2,R)}else{g.strokeStyle='#fff';g.lineWidth=cs*.08;g.beginPath();g.arc(x0+(o.vis.m-100)*cs+cs/2,y0+h-cs/2,R,0,6.29);g.stroke()}}
    if(o.der&&!o.gagne){g.beginPath();g.arc(x0+o.der[0]*cs+cs/2,y0+(P.li-1-o.der[1])*cs+cs/2,R+cs*.015,0,6.29);g.strokeStyle='#fff';g.lineWidth=cs*.055;g.stroke()}
    if(o.pops)o.pops.forEach(function(c){var X=x0+c*cs+cs/2,Y=y0+h+27;U.box(g,X-cs*.4,Y-13,cs*.8,26,8,o.vis&&o.vis.m===100+c?'#fff':'rgba(255,255,255,.82)');g.fillStyle='#141210';g.beginPath();g.moveTo(X-8,Y-5);g.lineTo(X+8,Y-5);g.lineTo(X,Y+6);g.closePath();g.fill()});
    if(o.gagne){var k=Math.min(1,t/.35),A=o.gagne[0],B=o.gagne[o.gagne.length-1],ax=x0+A[0]*cs+cs/2,ay=y0+(P.li-1-A[1])*cs+cs/2,bx=x0+B[0]*cs+cs/2,by=y0+(P.li-1-B[1])*cs+cs/2;g.lineCap='round';g.strokeStyle='rgba(20,18,16,.5)';g.lineWidth=cs*.24;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+(bx-ax)*k,ay+(by-ay)*k);g.stroke();g.strokeStyle='#fff';g.lineWidth=cs*.13;g.stroke();
      o.gagne.forEach(function(z,i){if(k<i/(o.gagne.length-1))return;var X=x0+z[0]*cs+cs/2,Y=y0+(P.li-1-z[1])*cs+cs/2;g.beginPath();g.arc(X,Y,R*(1.02+.06*Math.sin(t*7-i)),0,6.29);g.strokeStyle='#fff';g.lineWidth=cs*.07;g.stroke()})}}
  /* le fond : une couleur unie et de grands ronds, comme la façade de la grille */
  function fond(g,W,H,c,t){PP_MATIERE.fond(g,W,H,c);g.fillStyle='rgba(255,255,255,.045)';for(var i=0;i<12;i++){var r=34+i*17%60,k=(i*.137+t*(.008+i%4*.003))%1;g.beginPath();g.arc((i*211+90)%(W+80)-40,H+r-k*(H+r*2),r,0,6.29);g.fill()}}
  return {neuf:neuf,copie:copie,gele:gele,peut:peut,coups:coups,pose:pose,enleve:enleve,aligne:aligne,gagnant:gagnant,ligneDe:ligneDe,robot:robot,force:force,tient:tient,resiste:resiste,rejoue:rejoue,essai:essai,jeton:jeton,dessine:dessine,fond:fond,COL:COL,NOM:NOM};
})();

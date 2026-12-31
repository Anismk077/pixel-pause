/* Pixel Pause — les règles des échecs et le robot (31/12/2026, notre propre code). L'habillage est dans echecs.js.
   P : co × li cases ; b[case] = 0, ou la pièce : 1 pion, 2 cavalier, 3 fou, 4 tour, 5 dame, 6 roi, négative pour le joueur 2.
     Le joueur 1 est en bas et monte. tour = 1 ou 2 ; k = [roi du 1, roi du 2] (-1 : pas de roi) ; ep = case de la prise en passant ;
     ro = roques encore possibles (1 et 2 : joueur 1 à droite et à gauche, 4 et 8 : joueur 2) ; inv = le joueur 2 a les blancs ; cin = coups sans prise ni pion
     v : la règle, '' (classique), pions, colline, trois, boum, perd
   Un coup = départ + arrivée * 64 + pièce de promotion * 4096. */
window.PP_ECHECS=(function(){
  'use strict';
  var TAB={},VAL=[0,100,320,335,500,950,0],MAT=100000,NO=0;
  function hasard(a){return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  /* pour chaque case : les sauts du cavalier et du roi, les lignes droites et les diagonales, et ce que vaut la case */
  function table(co,li){var k=co*10+li;if(TAB[k])return TAB[k];var T=TAB[k]={n:[],k:[],r:[],b:[],c:[]},s,x,y,i;
    function ok(x,y){return x>=0&&y>=0&&x<co&&y<li}
    function sauts(l){return l.filter(function(d){return ok(x+d[0],y+d[1])}).map(function(d){return (y+d[1])*co+x+d[0]})}
    function rayons(l){return l.map(function(d){var r=[],a=x+d[0],b=y+d[1];while(ok(a,b)){r.push(b*co+a);a+=d[0];b+=d[1]}return r}).filter(function(r){return r.length})}
    var D=[[1,0],[-1,0],[0,1],[0,-1]],G=[[1,1],[1,-1],[-1,1],[-1,-1]];
    for(s=0;s<co*li;s++){x=s%co;y=(s-x)/co;T.n.push(sauts([[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]]));T.k.push(sauts(D.concat(G)));T.r.push(rayons(D));T.b.push(rayons(G));T.c.push(Math.max(Math.abs(x-(co-1)/2),Math.abs(y-(li-1)/2))*6+Math.abs(x-(co-1)/2)*3+Math.abs(y-(li-1)/2)*3)}
    return T}

  /* ---------- débuts de partie ---------- */
  function vide(co,li,v){return {co:co,li:li,np:2,v:v||'',b:[],tour:1,k:[-1,-1],ep:-1,ro:0,inv:false,cin:0,coups:0,fin:null,ech:[0,0],vus:[],l:[]}}
  function rois(P){P.k=[P.b.indexOf(6),P.b.indexOf(-6)]}
  function neuf(r,g){r=r||{};if(r.pos){var Z=lit(r.pos);Z.v=r.v||'';if(r.prem===2)Z.tour=2;return Z}
    var co=r.co||8,li=co,P=vide(co,li,r.v),q=hasard(g||1),i,l=co===6?[4,2,5,6,2,4]:[4,2,3,5,6,3,2,4];P.inv=r.prem===2;P.tour=P.inv?2:1;
    if(r.mel){l=[0,0,0,0,0,0,0,0];var pr=function(L){return L[Math.floor(q()*L.length)]},lb=function(){return l.map(function(v,i){return v?-1:i}).filter(function(i){return i>=0})};
      l[pr([0,2,4,6])]=3;l[pr([1,3,5,7])]=3;l[pr(lb())]=5;l[pr(lb())]=2;l[pr(lb())]=2;var z=lb();l[z[0]]=4;l[z[1]]=6;l[z[2]]=4}
    else if(P.inv)l=l.slice().reverse();
    if(P.v==='pions')l=l.map(function(){return 0});
    for(i=0;i<co*li;i++){var y=Math.floor(i/co),x=i%co;P.b.push(y===0?-l[x]||0:y===1?-1:y===li-2?1:y===li-1?l[x]:0)}
    if(r.sans)r.sans.forEach(function(p){var c=P.b.indexOf(p);if(c>=0)P.b[c]=0}); /* un robot qui joue sans sa dame… */
    rois(P);if(!r.mel&&co===8&&P.k[0]>=0)P.ro=15;P.vus=[cle(P)];return P}
  /* « 8/5k2/… » : majuscules = joueur 1, qui joue */
  function lit(t){var L=t.split('/'),P=vide(8,8,'');L.forEach(function(r){r.split('').forEach(function(c){if(c>='1'&&c<='8'){for(var i=0;i<+c;i++)P.b.push(0)}else{var p=' pnbrqk'.indexOf(c.toLowerCase());P.b.push(c<'a'?p:-p)}})});rois(P);P.vus=[cle(P)];return P}
  function ecrit(P){var o='',i,n=0;for(i=0;i<P.b.length;i++){if(i&&i%P.co===0){if(n)o+=n;n=0;o+='/'}var p=P.b[i];if(!p)n++;else{if(n)o+=n;n=0;var c=' pnbrqk'[Math.abs(p)];o+=p>0?c.toUpperCase():c}}return n?o+n:o}
  /* la même position vue de l'autre côté */
  function retourne(P){var R=copie(P),co=P.co,i;for(i=0;i<P.b.length;i++){var x=i%co,y=(i-x)/co;R.b[(P.li-1-y)*co+x]=-P.b[i]||0}R.tour=3-P.tour;R.ro=0;R.ep=-1;rois(R);R.vus=[cle(R)];R.l=[];return R}
  function copie(P){return Object.assign({},P,{b:P.b.slice(),k:P.k.slice(),ech:P.ech.slice(),vus:P.vus.slice(),l:P.l.slice()})}
  function cle(P){return P.b.join('')+P.tour+P.ro+(P.ep>=0?'e'+P.ep:'')}

  /* ---------- les coups ---------- */
  /* la case c est-elle attaquée par le camp sg (1 ou -1) ? */
  function attaque(P,c,sg){var b=P.b,co=P.co,T=table(co,P.li),l=T.n[c],i,j,r,p,x=c%co;
    for(i=0;i<l.length;i++)if(b[l[i]]===2*sg)return true;l=T.k[c];for(i=0;i<l.length;i++)if(b[l[i]]===6*sg)return true;
    p=c+co*sg;if(p>=0&&p<b.length){if(x>0&&b[p-1]===sg||x<co-1&&b[p+1]===sg)return true}
    r=T.r[c];for(i=0;i<r.length;i++)for(j=0;j<r[i].length;j++){p=b[r[i][j]];if(p){if(p===4*sg||p===5*sg)return true;break}}
    r=T.b[c];for(i=0;i<r.length;i++)for(j=0;j<r[i].length;j++){p=b[r[i][j]];if(p){if(p===3*sg||p===5*sg)return true;break}}
    return false}
  function echec(P,t){var k=P.k[t-1];return P.v!=='perd'&&k>=0&&attaque(P,k,t===1?-1:1)}
  /* les coups sans regarder si le roi reste en danger ; pr = seulement les prises et les promotions */
  function brut(P,pr){var b=P.b,co=P.co,sg=P.tour===1?1:-1,T=table(co,P.li),o=[],c,i,j,p,a,l,q,x,n=b.length,der=sg>0?0:P.li-1,dep=sg>0?P.li-2:1;
    function pion(c,a){if((a-a%co)/co===der&&P.v!=='pions'){o.push(c+a*64+20480,c+a*64+8192,c+a*64+16384,c+a*64+12288)}else o.push(c+a*64)}
    for(c=0;c<n;c++){p=b[c]*sg;if(p<=0)continue;x=c%co;
      if(p===1){a=c-co*sg;if(a<0||a>=n)continue;if(!b[a]){if(!pr||(a-a%co)/co===der)pion(c,a);if(!pr&&co===8&&(c-x)/co===dep&&!b[a-co*sg])o.push(c+(a-co*sg)*64)}
        if(x>0&&(b[a-1]*sg<0||a-1===P.ep))pion(c,a-1);if(x<co-1&&(b[a+1]*sg<0||a+1===P.ep))pion(c,a+1)}
      else if(p===2||p===6){l=p===2?T.n[c]:T.k[c];for(i=0;i<l.length;i++){q=b[l[i]]*sg;if(q<0?!(p===6&&P.v==='boum'):!q&&!pr)o.push(c+l[i]*64)}
        if(p===6&&!pr&&P.ro&&P.v!=='perd'){var d=sg>0?1:4,h=sg>0?7:0,k=x;if(P.ro&(d*3)&&!attaque(P,c,-sg)){
          /* le roi avance de deux cases vers une tour qui n'a pas bougé */
          if(P.ro&d&&tour(P,c,1,sg))o.push(c+(c+2)*64);if(P.ro&(d*2)&&tour(P,c,-1,sg))o.push(c+(c-2)*64)}}}
      else{if(p!==3)for(l=T.r[c],i=0;i<l.length;i++)for(j=0;j<l[i].length;j++){a=l[i][j];q=b[a];if(!q){if(!pr)o.push(c+a*64)}else{if(q*sg<0)o.push(c+a*64);break}}
        if(p!==4)for(l=T.b[c],i=0;i<l.length;i++)for(j=0;j<l[i].length;j++){a=l[i][j];q=b[a];if(!q){if(!pr)o.push(c+a*64)}else{if(q*sg<0)o.push(c+a*64);break}}}}
    return o}
  function tour(P,c,s,sg){var x=c%P.co+s,a=c+s;while(x>0&&x<P.co-1){if(P.b[a])return false;x+=s;a+=s}return P.b[a]===4*sg&&!attaque(P,c+s,-sg)&&!attaque(P,c+2*s,-sg)}
  /* joue un coup de brut() et renvoie de quoi le défaire */
  function fais(P,m){var b=P.b,co=P.co,de=m&63,a=m>>6&63,pm=m>>12,sg=P.tour===1?1:-1,p=b[de],q=b[a],u={m:m,p:p,q:q,ep:P.ep,ro:P.ro,k0:P.k[0],k1:P.k[1],cin:P.cin,c:-1,t:-1,x:null},ab=p*sg;
    b[de]=0;b[a]=pm?pm*sg:p;P.cin=q||ab===1?0:P.cin+1;
    if(ab===1&&a===P.ep){u.c=a+co*sg;u.q=b[u.c];b[u.c]=0;q=u.q}
    P.ep=-1;if(ab===1&&Math.abs(a-de)===2*co)P.ep=(a+de)/2;
    if(ab===6){P.k[P.tour-1]=a;if(P.ro&&Math.abs(a-de)===2&&co===8){var s=a>de?1:-1,c=a;while(c%co>0&&c%co<co-1)c+=s;u.t=c;b[c]=0;b[a-s]=4*sg}if(P.ro)P.ro&=sg>0?12:3}
    if(P.ro){if(de===63||a===63)P.ro&=14;if(de===56||a===56)P.ro&=13;if(de===7||a===7)P.ro&=11;if(de===0||a===0)P.ro&=7}
    if(q&&P.v==='boum'){u.x=[[a,b[a]]];b[a]=0;table(co,P.li).k[a].forEach(function(c){var z=b[c];if(z&&z!==1&&z!==-1){u.x.push([c,z]);b[c]=0;if(z===6)P.k[0]=-1;if(z===-6)P.k[1]=-1}})}
    if(q===6)P.k[0]=-1;else if(q===-6)P.k[1]=-1;
    P.tour=3-P.tour;return u}
  function defais(P,u){var b=P.b,m=u.m,de=m&63,a=m>>6&63;P.tour=3-P.tour;if(u.x)u.x.forEach(function(z){b[z[0]]=z[1]});
    if(u.t>=0){b[a+(a>de?-1:1)]=0;b[u.t]=P.tour===1?4:-4}b[de]=u.p;if(u.c>=0){b[a]=0;b[u.c]=u.q}else b[a]=u.q;P.ep=u.ep;P.ro=u.ro;P.k[0]=u.k0;P.k[1]=u.k1;P.cin=u.cin}
  /* après fais() : le camp qui vient de jouer avait-il le droit ? */
  function permis(P){if(P.v==='perd'||P.v==='pions')return true;var t=3-P.tour,k=P.k[t-1];if(k<0)return P.v!=='boum';if(P.v==='boum'&&P.k[P.tour-1]<0)return true;return !attaque(P,k,t===1?-1:1)}
  function legaux(P){var l=brut(P),pr;if(P.v==='perd'){pr=l.filter(function(m){return P.b[m>>6&63]||(m>>6&63)===P.ep&&Math.abs(P.b[m&63])===1});return pr.length?pr:l}
    return l.filter(function(m){var u=fais(P,m),k=permis(P);defais(P,u);return k})}
  function coups(P){return P.fin?[]:legaux(P)}
  /* la partie est-elle finie par une règle du jeu choisi ? (juste après fais) : 1 ou 2 = gagnant, 0 = non */
  function regle(P){var t=3-P.tour,k=P.k[t-1];
    if(P.v==='colline'&&k>=0){var x=k%P.co,y=(k-x)/P.co;if(x>=P.co/2-1&&x<=P.co/2&&y>=P.li/2-1&&y<=P.li/2)return t}
    if(P.v==='boum'&&P.k[P.tour-1]<0)return t;
    if(P.v==='pions'){for(var i=0;i<P.co;i++){if(P.b[i]===1)return 1;if(P.b[P.b.length-1-i]===-1)return 2}}
    return 0}
  function pauvre(P){if(P.v&&P.v!=='trois'&&P.v!=='colline'||P.v==='colline')return false;var n=0,i,p;for(i=0;i<P.b.length;i++){p=Math.abs(P.b[i]);if(!p||p===6)continue;if(p===1||p>3)return false;n++}return n<2}
  function pose(P,m){var p=P.tour,u=fais(P,m),a=m>>6&63,ev={m:m,de:m&63,a:a,p:p,pc:u.p,pris:u.q?Math.abs(u.q):0,q:u.q,c:u.c>=0?u.c:a,t:u.t,x:u.x};P.coups++;P.l.push(m);
    var ch=echec(P,P.tour),w=regle(P),k,l;ev.ech=ch;if(ch)P.ech[p-1]++;if(!P.cin)P.vus=[];k=cle(P);P.vus.push(k);
    if(w)P.fin={w:w,t:P.v==='colline'?'Le roi est au centre':P.v==='boum'?'Le roi a sauté':'Un pion est arrivé au bout'};
    else if(P.v==='trois'&&P.ech[p-1]>=3)P.fin={w:p,t:'Trois échecs'};
    else{l=legaux(P);if(!l.length)P.fin=P.v==='perd'?{w:P.tour,t:'Plus rien à jouer, c\'est gagné'}:P.v==='pions'?{w:p,t:'L\'autre ne peut plus bouger'}:ch?{w:p,t:'Échec et mat'}:{w:0,t:'Pat : plus aucun coup possible'};
      else if(pauvre(P))P.fin={w:0,t:'Plus assez de pièces pour gagner'};else if(P.vus.filter(function(x){return x===k}).length>2)P.fin={w:0,t:'Trois fois la même position'};else if(P.cin>=100)P.fin={w:0,t:'50 coups sans prise'}}
    return ev}
  function part(P,p){P.fin={w:3-p,t:'L\'autre est parti'}}

  /* ---------- le robot : il regarde plusieurs coups à l'avance, et continue tant qu'il y a des prises ---------- */
  function force(P){var n=0,i,p;for(i=0;i<P.b.length;i++){p=Math.abs(P.b[i]);if(p>1&&p<6)n+=VAL[p]}return n}
  function note(P){var b=P.b,co=P.co,li=P.li,T=table(co,li).c,s=0,i,p,q,x,y,av,v,fin=force(P)<2600,mat=0,pi=[[],[]];
    if(P.v==='perd'){for(i=0;i<b.length;i++){p=b[i];if(p)s-=p>0?VAL[p]||200:-(VAL[-p]||200)}return P.tour===1?s:-s}
    for(i=0;i<b.length;i++){p=b[i];if(!p)continue;q=p>0?p:-p;x=i%co;y=(i-x)/co;av=p>0?li-1-y:y;v=VAL[q];mat+=p>0?v:-v;
      if(q===1){v+=av*av*(fin?3.2:1.3)+(x>1&&x<co-2?av*3:0);pi[p>0?0:1].push(x);if(P.v==='pions')v+=av*av*5}
      else if(q===2)v-=T[i]*1.5;else if(q===3)v-=T[i]*.8-(av?6:0);else if(q===4)v+=av===li-2?18:0;else if(q===5)v-=T[i]*.3;
      else v+=P.v==='colline'?-T[i]*6:fin?-T[i]*1.3:av?-av*16:(x<3||x>co-3)?18:0;
      s+=p>0?v:-v}
    /* fin de partie gagnée : pousser le roi seul au bord et approcher le sien */
    if(fin&&!P.v&&Math.abs(mat)>350&&P.k[0]>=0&&P.k[1]>=0){var f=mat>0?1:0,k=P.k[f],o=P.k[1-f],d=Math.max(Math.abs(k%co-o%co),Math.abs(Math.floor(k/co)-Math.floor(o/co)));v=T[k]*4-d*12;s+=mat>0?v:-v}
    if(P.v==='trois')s+=(P.ech[0]-P.ech[1])*160;
    return P.tour===1?s:-s}
  function trie(P,l,pv){var b=P.b;return l.map(function(m){var q=b[m>>6&63],v=m===pv?1e6:q?Math.abs(q)*100-Math.abs(b[m&63])+(P.v==='boum'?500:1000):0;if(m>>12===5)v+=900;return [v,m]}).sort(function(a,b){return b[0]-a[0]}).map(function(x){return x[1]})}
  function calme(P,a,b,h){NO--;var s=note(P),l,i,u,v;if(s>=b||h>6||P.v==='perd')return s;if(s>a)a=s;l=trie(P,brut(P,true));for(i=0;i<l.length;i++){u=fais(P,l[i]);if(!permis(P)){defais(P,u);continue}v=regle(P)?MAT-60:-calme(P,-b,-a,h+1);defais(P,u);if(v>a)a=v;if(a>=b||NO<0)break}return a}
  function nega(P,d,a,b,h){if(NO--<0)return 0;var ch=echec(P,P.tour);if(ch&&h<8)d++;if(d<=0)return calme(P,a,b,0);var l=P.v==='perd'?legaux(P):brut(P),i,u,v,n=0,t=P.tour;l=trie(P,l);
    for(i=0;i<l.length;i++){u=fais(P,l[i]);if(!permis(P)){defais(P,u);continue}n++;var e=P.v==='trois'&&echec(P,P.tour);if(e)P.ech[t-1]++;v=regle(P)||e&&P.ech[t-1]>=3?MAT-h:-nega(P,d-1,-b,-a,h+1);if(e)P.ech[t-1]--;defais(P,u);if(v>a)a=v;if(a>=b||NO<0)return a}
    if(!n)return P.v==='perd'?MAT-h:P.v==='pions'||ch?h-MAT:0;return a}
  /* f de 0 à 1 : il voit plus loin et se trompe moins */
  function robot(P,f,q,no){q=q||Math.random;var l=legaux(P),i;if(l.length<2)return l.length?l[0]:-1;l=l.map(function(m){return [q(),m]}).sort(function(a,b){return a[0]-b[0]}).map(function(x){return x[1]});
    if(q()<.3-f*.5)return trie(P,l)[Math.floor(q()*Math.min(l.length,6))];
    var dm=f<.2?1:f<.45?2:f<.75?3:7,flou=Math.pow(1-Math.min(1,f),1.6)*110,br={},best=l[0],d;l.forEach(function(m){br[m]=q()*flou});NO=no||(f<.75?14000:Math.round(16000+(f-.75)*480000));l=trie(P,l);
    for(d=1;d<=dm;d++){var a=-1e9,b0=best,t=P.tour,arr=[];for(i=0;i<l.length;i++){var u=fais(P,l[i]),e=P.v==='trois'&&echec(P,P.tour),v;if(e)P.ech[t-1]++;
        v=regle(P)||e&&P.ech[t-1]>=3?MAT:-nega(P,d-1,-1e9,-(a-flou-1),1);if(P.vus.indexOf(cle(P))>=0&&v>-50)v=Math.min(v,v>150?v-120:0);if(e)P.ech[t-1]--;defais(P,u);if(NO<0)break;v+=br[l[i]];arr.push([v,l[i]]);if(v>a){a=v;b0=l[i]}}
      if(NO<0){if(arr.length>1&&arr[0][1]===best)best=b0;break}best=b0;arr.sort(function(x,y){return y[0]-x[0]});l=arr.map(function(x){return x[1]});if(a>MAT-100)break}
    return best}

  /* ---------- casse-têtes : mat en n coups ---------- */
  /* après le coup m, l'autre est-il mat en n coups au plus, quoi qu'il fasse ? */
  function tient(P,m,n){var u=fais(P,m),r=permis(P)&&perdu(P,n-1);defais(P,u);return r}
  function perdu(P,n){var ch=echec(P,P.tour);if(!n&&!ch)return false;var l=trie(P,brut(P)),i,u,k,v=0;for(i=0;i<l.length;i++){u=fais(P,l[i]);if(permis(P)){v++;k=n>0&&mat(P,n)>=0;defais(P,u);if(!k)return false}else defais(P,u)}return ch||v>0}
  function mat(P,n){var l=brut(P),i,j,u,c=[],r=[];for(i=0;i<l.length;i++){u=fais(P,l[i]);if(permis(P)){if(echec(P,P.tour))c.push(l[i]);else if(n>1)r.push(l[i])}defais(P,u)}c=c.concat(r);for(j=0;j<c.length;j++)if(tient(P,c[j],n))return c[j];return -1}
  /* le robot fait durer : le coup après lequel le mat est le plus long */
  function resiste(P,n){var l=legaux(P),i,k,b=l[0],bk=-1;for(i=0;i<l.length;i++){var u=fais(P,l[i]);for(k=1;k<=n;k++)if(mat(P,k)>=0)break;defais(P,u);var z=k*10+(u.q?3:0);if(z>bk){bk=z;b=l[i]}}return b}
  return {neuf:neuf,lit:lit,ecrit:ecrit,retourne:retourne,copie:copie,coups:coups,legaux:legaux,pose:pose,part:part,robot:robot,echec:echec,tient:tient,mat:mat,force:mat,resiste:resiste,fais:fais,defais:defais,VAL:VAL}
})();

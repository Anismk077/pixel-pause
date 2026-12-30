/* Pixel Pause — Potions (refait le 30/12/2026) : les règles du rangement, la table de fioles animée, les décors et les 8 épreuves.
   Le jeu lui-même (menu, niveaux, robots, salon) est dans potion.js.
   Un rangement E = {t: fioles (couleurs du bas vers le haut), cap: places par fiole, hid: couches cachées au fond, gl: gelée tant que n potions
   ne sont pas finies, sc: scellée tant que cette couleur n'est pas finie (-1 = non), f: potions déjà parties, cf: leurs couleurs}. */
window.PP_POTION=(function(){
  'use strict';
  var X=PP_REFLEX,U=X.u,CO=X.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,bo=U.bo,eo=U.eo,rr=U.rr,lerp=U.lerp,mel=U.mel,W=960,H=540,TAU=Math.PI*2,K=CO.K,P0=CO.P;
  var COL=['#e2361b','#2f6fe0','#f6c21c','#2fae5e','#8243cf','#f58fc0','#ff8a1e','#43cfe0','#8a5632','#b9e34c','#2c3658','#9aa6b2'];
  function clair(c,k){var n=parseInt(c.slice(1),16),f=function(v){return Math.round(k>0?v+(255-v)*k:v*(1+k))};return 'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'}
  var CLA=COL.map(function(c){return clair(c,.28)}),SOM=COL.map(function(c){return clair(c,-.2)});

  /* ---------- règles ---------- */
  function uni(t){for(var i=1;i<t.length;i++)if(t[i]!==t[0])return false;return t.length>0}
  function fini(E,i){return E.t[i].length===4&&!E.hid[i]&&uni(E.t[i])}
  function nbF(E){var n=E.f;for(var i=0;i<E.t.length;i++)if(fini(E,i))n++;return n}
  function colF(E,c){if(E.cf.indexOf(c)>=0)return true;for(var i=0;i<E.t.length;i++)if(fini(E,i)&&E.t[i][0]===c)return true;return false}
  function verrou(E,i){return E.gl[i]>0&&E.gl[i]>nbF(E)?'g':E.sc[i]>=0&&!colF(E,E.sc[i])?'s':''}
  function haut(t,h){var c=t[t.length-1],n=0;for(var i=t.length-1;i>=(h||0)&&t[i]===c;i--)n++;return Math.max(1,n)}
  function peut(E,a,b){var A=E.t[a],B=E.t[b];if(a===b||!A||!B||!A.length||B.length>=E.cap[b]||fini(E,a)||verrou(E,a)||verrou(E,b))return 0;if(B.length&&B[B.length-1]!==A[A.length-1])return 0;return Math.min(haut(A,E.hid[a]),E.cap[b]-B.length)}
  function utile(E,a,b){var k=peut(E,a,b);if(!k)return 0;return !E.t[b].length&&!E.hid[a]&&uni(E.t[a])&&(E.cap[b]<=E.cap[a])?0:k}
  function coup(E){for(var a=0;a<E.t.length;a++)for(var b=0;b<E.t.length;b++)if(utile(E,a,b))return [a,b];return null}
  /* applique un versement ; renvoie la couleur si une potion vient d'être finie, sinon -1 */
  function verse(E,a,b,k){var A=E.t[a],B=E.t[b];for(var i=0;i<k;i++)B.push(A.pop());E.hid[a]=Math.min(E.hid[a],Math.max(0,A.length-1));if(B.length===4&&uni(B)){E.hid[b]=0;return B[0]}return -1}
  function gagne(E){for(var i=0;i<E.t.length;i++)if(E.t[i].length&&!fini(E,i))return false;return true}
  function copie(E){return JSON.parse(JSON.stringify(E))}
  /* cherche une suite de coups qui finit le rangement. q : hasard pour varier, max : on abandonne si c'est plus long */
  function resout(E0,noeuds,q,max){var E=copie(E0),vu={},ch=[],n=0,N=E.t.length,i;max=max||140;for(i=0;i<N;i++)E.hid[i]=0;
    function cle(){var l=[];for(var i=0;i<N;i++)l.push(String.fromCharCode.apply(null,E.t[i].map(function(c){return 97+c}))+(E.cap[i]!==4?'c'+E.cap[i]:'')+(verrou(E,i)?'!':''));return l.sort().join('|')}
    function va(d){if(gagne(E))return true;if(d>=max||++n>noeuds)return false;var k0=cle();if(vu[k0]<=d)return false;vu[k0]=d;
      var l=[],vide=0;for(var a=0;a<N;a++){var A=E.t[a];if(!A.length)continue;for(var b=0;b<N;b++){var k=utile(E,a,b);if(!k)continue;var B=E.t[b],h=haut(A),s;
          if(!B.length){if(vide&(1<<E.cap[b]))continue;s=E.cap[b]<4?-1:-3}else s=B.length+k===4&&uni(B)?9:k===h?4:1;if(A.length===h)s+=3;l.push([a,b,k,s+(q?q()*3:0)])}
        }
      /* une seule fiole vide par taille : les autres reviennent au même */
      var pris={};l=l.filter(function(m){if(E.t[m[1]].length)return true;var c=m[0]+'/'+E.cap[m[1]];if(pris[c])return false;return pris[c]=1});
      l.sort(function(x,y){return y[3]-x[3]});
      for(var j=0;j<l.length;j++){var m=l[j];for(var z=0;z<m[2];z++)E.t[m[1]].push(E.t[m[0]].pop());ch.push([m[0],m[1]]);if(va(d+1))return true;ch.pop();for(z=0;z<m[2];z++)E.t[m[0]].push(E.t[m[1]].pop());if(n>noeuds)return false}
      return false}
    return va(0)?ch:null}
  /* le plus court chemin trouvé en plusieurs essais : sert à fixer les 3 étoiles */
  function court(E,essais,noeuds,q){var m=resout(E,noeuds*4),i,r;for(i=0;i<essais;i++){r=resout(E,noeuds,q,m?m.length-1:0);if(r)m=r}return m}
  /* o : nc couleurs, hid / sc / gl / pe (petites fioles) : ce que le niveau contient */
  function genere(o,graine){var q=X.rng(graine),nc=o.nc,i,E;
    for(var e=0;e<80;e++){var s=[];for(i=0;i<nc*4;i++)s.push(i>>2);s=mel(q,s);E={t:[],cap:[],hid:[],gl:[],sc:[],f:0,cf:[],nc:nc};
      function met(t,c){E.t.push(t);E.cap.push(c);E.hid.push(0);E.gl.push(0);E.sc.push(-1)}
      for(i=0;i<nc;i++)met(s.slice(i*4,i*4+4),4);if(E.t.some(uni))continue;met([],4);if(o.pe){met([],2);met([],2)}else met([],o.un?2:4);
      var l=mel(q,E.t.map(function(t,i){return i}).slice(0,nc));
      if(o.gl)for(i=0;i<o.gl;i++)E.gl[l.pop()]=1+(i%2);
      if(o.sc)for(i=0;i<o.sc;i++){var f=l.pop(),c=[];for(var z=0;z<nc;z++)if(E.t[f].indexOf(z)<0)c.push(z);if(c.length)E.sc[f]=c[Math.floor(q()*c.length)]}
      if(o.hid)for(i=0;i<nc;i++)if(q()<.75)E.hid[i]=q()<o.hid?2:1;
      if(resout(E,o.max||9000))return E}
    return genere({nc:Math.max(3,nc-1)},graine+1)}

  /* ---------- dessin d'une fiole ----------
     Le repère est au milieu du goulot ; w largeur, u hauteur d'une couche, cap nombre de places. */
  function haute(u,cap){return u*cap+30}
  function contour(g,w,h){var n=w*.36,b=w/2,r=w*.4;g.beginPath();g.moveTo(-n,0);g.lineTo(-n,9);g.quadraticCurveTo(-n,15,-b+5,19);g.quadraticCurveTo(-b,22,-b,29);g.lineTo(-b,h-r);g.quadraticCurveTo(-b,h,-b+r,h);g.lineTo(b-r,h);g.quadraticCurveTo(b,h,b,h-r);g.lineTo(b,29);g.quadraticCurveTo(b,22,b-5,19);g.quadraticCurveTo(n,15,n,9);g.lineTo(n,0);g.closePath()}
  /* o : l (couches [couleur, hauteur 0..1, cachée]), ang (inclinaison), t (temps), r (remous), bou (bouchon 0..1), gl, sc, nb */
  function fiole(g,w,u,cap,o){var h=haute(u,cap),b=w/2,i,y=h-3,p=Math.tan(Math.max(-1.15,Math.min(1.15,(o.ang||0)*.8))),t=o.t||0;
    contour(g,w,h);g.fillStyle='rgba(252,250,244,.93)';g.fill();g.save();g.clip();
    var l=o.l||[],som=0;l.forEach(function(q){som+=q[1]});
    for(i=0;i<l.length;i++){var q=l[i],hq=q[1]*u,der=i===l.length-1,a=der?(1.3+(o.r||0)*5):0,c=q[2]?'#4b443d':COL[q[0]];if(hq<=.2)continue;y-=hq;
      g.fillStyle=c;g.beginPath();g.moveTo(-b-2,h+4);for(var x=-b-2;x<=b+2;x+=6)g.lineTo(x,y-p*x+(der?Math.sin(x*.12+t*4)*a:0));g.lineTo(b+3,y-p*b);g.lineTo(b+3,h+4);g.closePath();
      if(i===0)g.fill();else{g.save();g.beginPath();g.moveTo(-b-2,y-60-Math.abs(p)*b);g.lineTo(b+3,y-60-Math.abs(p)*b);g.lineTo(b+3,y+hq-p*b);g.lineTo(-b-2,y+hq+p*b);g.closePath();g.clip();g.beginPath();g.moveTo(-b-2,y+hq+p*b+1);for(x=-b-2;x<=b+2;x+=6)g.lineTo(x,y-p*x+(der?Math.sin(x*.12+t*4)*a:0));g.lineTo(b+3,y-p*b);g.lineTo(b+3,y+hq-p*b+1);g.closePath();g.fill();g.restore()}
      if(der&&!q[2]){g.strokeStyle=CLA[q[0]];g.lineWidth=3.5;g.beginPath();for(x=-b-2;x<=b+2;x+=6)g.lineTo(x,y-p*x+2+Math.sin(x*.12+t*4)*a);g.stroke()}
      if(q[2]&&hq>u*.6)big(g,'?',0,y+hq/2,u*.72,'rgba(241,236,226,.8)')}
    /* bulles qui montent dans la potion, reflets sur le verre */
    if(som>.5&&!o.ang&&!window.PP_LEGER){for(i=0;i<3;i++){var f=(t*(.22+i*.07)+i*.37+(o.k||0)*.31)%1;circ(g,Math.sin(i*2.3+(o.k||0))*b*.5+Math.sin(t*2+i)*2,h-6-f*(som*u-10),2.2*(1-f*.4),'rgba(255,255,255,.35)')}}
    g.fillStyle='rgba(0,0,0,.09)';g.fillRect(b*.5,18,b,h);g.fillStyle='rgba(255,255,255,.55)';rr(g,-b+7,30,5,h-58,2.5);g.fill();
    if(o.gl){g.fillStyle='rgba(176,226,250,.62)';g.fillRect(-b,0,w,h)}
    if(o.sc!=null){g.fillStyle='#2a2622';g.fillRect(-b,18,w,h);g.fillStyle='rgba(241,236,226,.07)';for(i=-h;i<h;i+=22){g.beginPath();g.moveTo(-b,i);g.lineTo(b,i+w);g.lineTo(b,i+w+10);g.lineTo(-b,i+10);g.fill()}}
    g.restore();contour(g,w,h);g.strokeStyle=o.bord||K;g.lineWidth=3;g.lineJoin='round';g.stroke();
    box(g,-w*.36-4,-5,w*.72+8,8,3.5,o.bord||K);
    if(o.gl){g.fillStyle='#e8f8ff';g.strokeStyle='#7cbfe0';g.lineWidth=2;for(i=0;i<4;i++){x=-b+w*(i+.5)/4;g.beginPath();g.moveTo(x-7,20);g.lineTo(x+7,20);g.lineTo(x,34+(i%2)*13);g.closePath();g.fill()}flocon(g,0,h*.5,b*.5,t);circ(g,0,h*.5+b*.95,12,K);big(g,o.gl,0,h*.5+b*.95,16,'#bfe9ff')}
    if(o.sc!=null){var cy=h*.55;g.strokeStyle='#d9a441';g.lineWidth=5;g.beginPath();g.arc(0,cy-10,10,Math.PI,0);g.stroke();box(g,-17,cy-10,34,28,6,'#d9a441');circ(g,0,cy+4,8.5,K);circ(g,0,cy+4,6,COL[o.sc])}
    if(o.bou>0){var e=bo(o.bou);g.save();g.translate(0,-(1-cl(o.bou))*30);g.globalAlpha*=cl(o.bou*3);box(g,-w*.27,-17,w*.54,21,5,'#b77c45');box(g,-w*.27,-17,w*.54,7,4,'#d8a468');g.strokeStyle=K;g.lineWidth=2.6;rr(g,-w*.27,-17,w*.54,21,5);g.stroke();
      /* étiquette avec une étoile */g.scale(e,e);g.restore();g.save();g.translate(0,h*.58);g.scale(e,e);box(g,-b+5,-15,w-10,30,3,'#fbf4e4');etoile(g,0,0,10,l[0]?COL[l[0][0]]:K);g.restore()}}
  function etoile(g,x,y,r,c){g.fillStyle=c;g.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*TAU/10,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
  function flocon(g,x,y,r,t){g.save();g.translate(x,y);g.rotate(Math.sin(t*.7)*.15);g.strokeStyle='#fff';g.lineWidth=3.2;g.lineCap='round';for(var i=0;i<6;i++){g.rotate(TAU/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.moveTo(-r*.25,-r*.85);g.lineTo(0,-r*.6);g.lineTo(r*.25,-r*.85);g.stroke()}g.restore()}

  /* ---------- la table : des fioles qu'on choisit et qu'on verse ----------
     E est toujours à jour tout de suite ; les versements (an) ne sont que du dessin, donc on peut enchaîner sans attendre. */
  function table(E,o){var P={E:E,z:o.z||[30,W-30,70,470],um:o.um,vit:o.vit,part:!!o.part,an:[],vol:[],sel:{},t:0,up:[],sh:[],fl:[],bou:[],pa:[],hov:-1,kb:-1,ind:null,v:0,ou:o.ou};place(P);E.t.forEach(function(t,i){P.bou[i]=fini(E,i)?1:0;P.ver=P.ver||[];P.ver[i]=verrou(E,i)});return P}
  function place(P){var n=P.E.t.length,z=P.z,lw=z[1]-z[0],lh=z[3]-z[2],best=null;
    for(var r=1;r<=2;r++){var per=Math.ceil(n/r),u=Math.min(P.um||46,(lh/r-(r>1?62:92))/4),w=Math.min(u*1.62,lw/per*.76),pas=Math.min(lw/per,w*1.75);if(u<18)continue;var s=w*Math.min(1,u/30);if(!best||s>best.s*1.12)best={r:r,per:per,u:u,w:w,pas:pas,s:s}}
    var B=best,hh=haute(B.u,4),tot=B.r*hh+(B.r-1)*50,y0=z[2]+(lh-tot)/2+12;P.u=B.u;P.w=B.w;P.sol=[];P.pos=P.E.t.map(function(t,i){var l=Math.floor(i/B.per),m=l===B.r-1?n-B.per*(B.r-1):B.per,c=i-l*B.per,cap=P.E.cap[i];return {x:(z[0]+z[1])/2+(c-(m-1)/2)*B.pas,y:y0+l*(hh+50)+(4-cap)*B.u,h:haute(B.u,cap),l:l}});
    for(var l=0;l<B.r;l++)P.sol.push(y0+l*(hh+50)+hh)}
  function touche(P,x,y){var m=-1,d=1e9;P.pos.forEach(function(p,i){var dx=Math.abs(x-p.x),q=P.w*.5+14;if(dx<q&&y>p.y-40&&y<p.y+p.h+20&&dx<d){d=dx;m=i}});return m}
  function finit(P,f){P.an=P.an.filter(function(a){if(!f(a))return true;arrive(P,a);return false})}
  function dit(P,q){if(P.ou)P.ou.apply(null,[q].concat([].slice.call(arguments,2)))}
  function arrive(P,a){if(a.fin>=0){var p=P.pos[a.b];eclat(P,p.x,p.y,COL[a.fin],26);P.fl[a.b]=1;dit(P,'potion',a);if(P.part){P.vol.push({x:p.x,y:p.y,t:0,c:a.fin,qui:a.qui});P.bou[a.b]=0}}}
  function eclat(P,x,y,c,n){if(window.PP_LEGER)n=n>>1;for(var i=0;i<n;i++){var a=Math.random()*TAU,v=80+Math.random()*320;P.pa.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-130,t:1,c:c,s:2.5+Math.random()*4.5})}}
  /* joue un versement dessiné, et met E à jour. Renvoie la couleur finie ou -1, ou null si impossible */
  function joue(P,a,b,qui){var E=P.E,k=peut(E,a,b);if(!k)return null;finit(P,function(x){return x.a===a||x.a===b||x.b===a||(x.b===b&&x.fin>=0)});
    if(P.ch){var pl=Math.min(haut(E.t[a]),E.cap[b]-E.t[b].length);if(!P.ch.length||P.ch[0][0]!==a||P.ch[0][1]!==b)P.ch=null;else if(k>=pl)P.ch.shift()}
    var c=E.t[a][E.t[a].length-1],fin=verse(E,a,b,k),an={a:a,b:b,k:k,c:c,t:0,d:(.44+k*.05)*(P.vit||1),qui:qui,fin:fin};
    if(fin>=0&&P.part){an.cb=E.t[b].slice();E.t[b]=[];E.f++;E.cf.push(fin)}P.an.push(an);P.v++;P.ind=null;for(var q in P.sel)if(P.sel[q]===a&&!E.t[a].length)P.sel[q]=-1;dit(P,'verse',an);
    return fin}
  /* le prochain bon coup : on suit le même chemin tant qu'il est joué, sinon on en cherche un nouveau (null = plus possible) */
  function conseil(P,vite){if(!P.ch||!P.ch.length||!peut(P.E,P.ch[0][0],P.ch[0][1]))P.ch=vite?resout(P.E,2500):court(P.E,6,1200);return P.ch&&P.ch[0]||null}
  /* un clic : renvoie [a,b] s'il faut verser */
  function clic(P,qui,i,glisse){var E=P.E,s=P.sel[qui]==null?-1:P.sel[qui];P.ind=null;
    if(i<0){if(!glisse)P.sel[qui]=-1;return null}
    if(verrou(E,i)){P.sh[i]=1;dit(P,'verrou',i,verrou(E,i));return null}
    if(s>=0&&!E.t[s].length)s=-1;
    if(s<0||s===i){if(s===i){if(!glisse)P.sel[qui]=-1;return null}if(E.t[i].length&&!fini(E,i)){P.sel[qui]=i;P.up[i]=P.up[i]||0;dit(P,'prend',i)}else if(E.t[i].length)P.sh[i]=1;return null}
    if(peut(E,s,i)){P.sel[qui]=-1;return [s,i]}
    P.sh[i]=1;dit(P,'non',i);if(!glisse&&E.t[i].length&&!fini(E,i))P.sel[qui]=i;return null}
  function pasT(P,dt){P.t+=dt;var i,E=P.E,moi=P.sel[0]==null?-1:P.sel[0];
    for(i=P.an.length-1;i>=0;i--){var a=P.an[i];a.t+=dt/a.d;if(a.t>=.3&&!a.g){a.g=1;dit(P,'glou',a)}if(a.t>=1){P.an.splice(i,1);arrive(P,a)}}
    for(i=0;i<E.t.length;i++){var pris=false;for(var q in P.sel)if(P.sel[q]===i)pris=true;var ci=pris?1:P.hov===i&&!P.tac&&!verrou(E,i)&&!fini(E,i)&&(moi>=0?peut(E,moi,i):E.t[i].length)?.3:0;P.up[i]=(P.up[i]||0)+(ci-(P.up[i]||0))*Math.min(1,dt*18);P.sh[i]=Math.max(0,(P.sh[i]||0)-dt*3.2);P.fl[i]=Math.max(0,(P.fl[i]||0)-dt*2);
      var f=fini(E,i)&&!P.an.some(function(a){return a.b===i});P.bou[i]=f?Math.min(1,(P.bou[i]||0)+dt*3.4):0;
      var ve=verrou(E,i);if(P.ver[i]&&!ve&&!P.an.some(function(a){return a.fin>=0})){eclat(P,P.pos[i].x,P.pos[i].y+50,P.ver[i]==='g'?'#bfe9ff':'#d9a441',34);P.fl[i]=1;P.ver[i]='';dit(P,'ouvre',i)}}
    for(i=P.pa.length-1;i>=0;i--){var p=P.pa[i];p.t-=dt*1.5;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=620*dt;if(p.t<=0)P.pa.splice(i,1)}
    for(i=P.vol.length-1;i>=0;i--){P.vol[i].t+=dt/.75;if(P.vol[i].t>=1){dit(P,'range',P.vol[i]);P.vol.splice(i,1)}}
    if(P.ind){P.ind.t-=dt;if(P.ind.t<=0)P.ind=null}}
  function flux(a){return cl((a.t-.3)/.5)}
  function couches(P,i,vol){var E=P.E,t=E.t[i],h=E.hid[i],l=[],cache=0,plus=null,j;P.an.forEach(function(a){if(a.b===i){if(a.cb&&!vol)t=a.cb;cache+=a.k*(1-flux(a))}if(a.a===i&&vol===a)plus=[a.c,a.k*(1-flux(a))]});
    for(j=0;j<t.length;j++){var r=cl(t.length-j-cache>=1?1:t.length-j-cache);if(r<=0)break;var d=l[l.length-1],cc=j<h;if(d&&d[0]===t[j]&&!cc&&!d[2])d[1]+=r;else l.push([t[j],r,cc])}
    if(plus&&plus[1]>.01){d=l[l.length-1];if(d&&d[0]===plus[0]&&!d[2])d[1]+=plus[1];else l.push([plus[0],plus[1],false])}return l}
  /* o.coul(qui) : la couleur d'un joueur ; o.vers(qui) : où part une potion finie */
  function dessine(P,g,o){o=o||{};var E=P.E,w=P.w,u=P.u;
    P.sol.forEach(function(y,l){var a=P.z[0]+4,b=P.z[1]-4;g.fillStyle='rgba(0,0,0,.22)';g.fillRect(a+8,y+15,b-a-16,7);box(g,a,y+1,b-a,15,4,'#8d5a2e');box(g,a,y+1,b-a,6,3,'#b98048');g.fillStyle='rgba(0,0,0,.14)';for(var x=a+70;x<b-20;x+=170)g.fillRect(x+(l*60)%90,y+8,46,2)});
    var moi=P.sel[0]==null?-1:P.sel[0];
    E.t.forEach(function(t,i){if(P.an.some(function(a){return a.a===i}))return;var p=P.pos[i],ve=P.ver[i],sh=P.sh[i]||0,d=Math.sin(sh*22)*7*sh,lv=-26*(P.up[i]||0),q=null,k;for(k in P.sel)if(P.sel[k]===i)q=k;
      g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(p.x,p.y+p.h+2,w*.5*(1-.2*(P.up[i]||0)),4.5,0,0,TAU);g.fill();
      if(moi>=0&&moi!==i&&peut(E,moi,i)){var m=.5+.5*Math.sin(P.t*6);g.save();g.translate(p.x,p.y-24-m*5);g.beginPath();g.moveTo(-10,-7);g.lineTo(10,-7);g.lineTo(0,8);g.closePath();g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.fillStyle=COL[E.t[moi][E.t[moi].length-1]];g.fill();g.restore()}
      g.save();g.translate(p.x+d,p.y+lv);g.rotate(q!=null?Math.sin(P.t*5)*.025:0);
      if(P.ind&&(P.ind.a===i||P.ind.b===i)){contour(g,w,p.h);g.strokeStyle='#ff9d00';g.lineWidth=15+5*Math.sin(P.t*9);g.stroke()}
      if(q!=null){contour(g,w,p.h);g.strokeStyle=o.coul?o.coul(q):CO.R;g.lineWidth=17;g.stroke();g.strokeStyle='#fff';g.lineWidth=8;g.stroke()}
      if(P.fl[i]>0){contour(g,w,p.h);g.strokeStyle='rgba(255,255,255,'+P.fl[i]+')';g.lineWidth=6+26*(1-P.fl[i]);g.stroke()}
      fiole(g,w,u,E.cap[i],{l:couches(P,i),t:P.t+i,k:i,r:(P.up[i]||0)*.4+(P.an.some(function(a){return a.b===i})?1:0),bou:P.bou[i],gl:ve==='g'?E.gl[i]-Math.min(E.gl[i]-1,nbF(E)):0,sc:ve==='s'?E.sc[i]:null});g.restore();
      if(P.ind&&(P.ind.a===i||P.ind.b===i)){circ(g,p.x,p.y+p.h*.5,19,'#fff');circ(g,p.x,p.y+p.h*.5,16,'#d97a00');big(g,P.ind.a===i?1:2,p.x,p.y+p.h*.5,21,'#fff')}
      if(P.kb===i){g.fillStyle=o.ck||CO.R;g.beginPath();var ky=p.y+p.h+24+Math.sin(P.t*6)*2;g.moveTo(p.x,ky-9);g.lineTo(p.x+11,ky+7);g.lineTo(p.x-11,ky+7);g.closePath();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.fill()}});
    /* fioles en train de verser */
    P.an.forEach(function(a){var A=P.pos[a.a],B=P.pos[a.b],s=B.x>=A.x?1:-1,m=a.t<.3?eo(a.t/.3):a.t>.82?1-eo((a.t-.82)/.18):1,ang=s*1.18*m,n=w*.36,f=flux(a),bx=A.x+s*n,by=A.y-26*(1-m),lx=B.x-s*4,ly=B.y-20,cx=bx+(lx-bx)*m,cy=by+(ly-by)*m-Math.sin(m*Math.PI)*20;
      if(f>0&&f<1){var fb=B.y+B.h-5-Math.min(P.E.cap[a.b],couches(P,a.b).reduce(function(z,q){return z+q[1]},0))*u;g.strokeStyle=COL[a.c];g.lineWidth=Math.max(4,w*.13);g.lineCap='round';g.beginPath();g.moveTo(cx,cy+2);g.quadraticCurveTo(B.x,cy+4,B.x,cy+22);g.lineTo(B.x,fb);g.stroke();g.strokeStyle=CLA[a.c];g.lineWidth=2;g.beginPath();g.moveTo(B.x-1.5,cy+22);g.lineTo(B.x-1.5,fb);g.stroke()}
      g.save();g.translate(cx,cy);g.rotate(ang);g.translate(-s*n,0);fiole(g,w,u,P.E.cap[a.a],{l:couches(P,a.a,a),ang:ang,t:P.t,r:.7});g.restore()});
    P.vol.forEach(function(v){var c=o.vers?o.vers(v.qui):[480,28],e=v.t<.25?0:eo((v.t-.25)/.75),y=v.y-50*Math.sin(Math.min(1,v.t*2)*Math.PI/2);g.save();g.translate(v.x+(c[0]-v.x)*e,y+(c[1]-y)*e);g.scale(1-.8*e,1-.8*e);g.rotate(Math.sin(v.t*8)*.12);fiole(g,w,u,4,{l:[[v.c,4,false]],t:P.t,bou:Math.min(1,v.t*4)});g.restore()});
    P.pa.forEach(function(p){g.globalAlpha=cl(p.t*1.5);circ(g,p.x,p.y,p.s*(.5+p.t*.5),p.c)});g.globalAlpha=1}

  /* ---------- décors ---------- */
  var DEC=[{n:'L\'atelier',c:'#b8560c'},{n:'La cave',c:'#8a4bd8'},{n:'La serre',c:'#1f7a4a'},{n:'Le glacier',c:'#2b6fb8'},{n:'Le volcan',c:'#c42a12'},{n:'Le château',c:'#5a3fae'}],FD={};
  function pan(g,a,b){var d=g.createLinearGradient(0,0,0,H);d.addColorStop(0,a);d.addColorStop(1,b);g.fillStyle=d;g.fillRect(0,0,W,H)}
  function peintDecor(g,n){var q=X.rng(n+5),i,x,y;function f(c){g.fillStyle=c}function poly(l,c){f(c);g.beginPath();l.forEach(function(p){g.lineTo(p[0],p[1])});g.closePath();g.fill()}
    if(n===0){pan(g,'#f6e3bd','#e9c68d');f('rgba(140,86,30,.08)');for(i=0;i<W;i+=80)g.fillRect(i,0,3,H);
      box(g,60,92,170,190,85,'#a96a35');box(g,70,102,150,172,75,'#8fd0ee');g.save();rr(g,70,102,150,172,75);g.clip();circ(g,175,150,24,'#fff3b8');f('#6fbf73');g.beginPath();g.ellipse(100,290,90,60,0,0,TAU);g.ellipse(210,296,90,50,0,0,TAU);g.fill();g.restore();f('#a96a35');g.fillRect(141,100,8,176);g.fillRect(66,184,158,8);
      f('#8d5a2e');g.fillRect(600,72,320,8);for(i=0;i<5;i++){x=640+i*60;f('#8d5a2e');g.fillRect(x-1.5,80,3,20);f(['#7da453','#9a6fc4','#c9803e','#5f9a63','#c4566f'][i]);for(var k=-2;k<3;k++){g.save();g.translate(x,98);g.rotate(k*.22);g.beginPath();g.ellipse(0,26,6,27,0,0,TAU);g.fill();g.restore()}}}
    if(n===1){pan(g,'#4a3f63','#2d2640');for(y=56,i=0;y<H;y+=44,i++)for(x=-60+(i%2)*50;x<W;x+=100){f('rgba(255,255,255,'+(.02+q()*.05)+')');rr(g,x+3,y+3,94,38,7);g.fill()}
      for(i=0;i<3;i++){x=150+i*330;f('rgba(12,8,24,.42)');g.beginPath();g.arc(x,230,105,Math.PI,0);g.lineTo(x+105,H);g.lineTo(x-105,H);g.fill()}
      for(i=0;i<2;i++){x=315+i*330;var h=g.createRadialGradient(x,170,5,x,170,150);h.addColorStop(0,'rgba(255,196,90,.6)');h.addColorStop(1,'rgba(255,196,90,0)');f(h);g.fillRect(x-150,20,300,300);f('#1d182b');g.fillRect(x-14,205,28,7);f('#f4e8d0');g.fillRect(x-7,178,14,28);f('#ffb93d');g.beginPath();g.ellipse(x,164,7,14,0,0,TAU);g.fill()}}
    if(n===2){pan(g,'#d8f0d2','#a5d6a2');for(i=0;i<7;i++){f('rgba(255,255,255,.38)');g.fillRect(i*140+10,56,122,H)}f('#5f9a6c');for(i=0;i<8;i++)g.fillRect(i*140-4,56,9,H);g.fillRect(0,210,W,8);
      for(i=0;i<16;i++){x=q()*W;y=q()<.5?60:H;var s=y<100?1:-1;g.strokeStyle='#3f8a55';g.lineWidth=5;g.lineCap='round';var l=50+q()*90;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+20,y+s*l*.5,x+(q()-.5)*50,y+s*l);g.stroke();for(k=0;k<4;k++){f(k%2?'#4fa567':'#69bd74');g.save();g.translate(x+10,y+s*l*(.25+k*.2));g.rotate((k%2?1:-1)*.7);g.beginPath();g.ellipse((k%2?1:-1)*16,0,18,8,0,0,TAU);g.fill();g.restore()}}}
    if(n===3){pan(g,'#d5eefb','#9ccfeb');poly([[0,H],[0,330],[150,170],[280,310],[430,130],[620,330],[760,190],[960,350],[960,H]],'#bfe1f3');poly([[150,170],[104,220],[140,212],[165,232],[196,222]],'#fff');poly([[430,130],[372,204],[415,190],[450,214],[498,200]],'#fff');poly([[760,190],[712,244],[752,234],[780,250],[812,234]],'#fff');poly([[0,H],[0,420],[260,360],[520,430],[760,370],[960,430],[960,H]],'#e9f7fe');
      for(i=0;i<26;i++){x=i*38+q()*12;l=24+q()*62;poly([[x-14,56],[x+14,56],[x,56+l]],i%2?'#f2fbff':'#cbeaf8')}f('rgba(255,255,255,.9)');for(i=0;i<50;i++)circ(g,q()*W,60+q()*460,1.5+q()*2.5,'rgba(255,255,255,.9)')}
    if(n===4){pan(g,'#4c1a1c','#a43a1c');var r=g.createRadialGradient(480,240,20,480,240,430);r.addColorStop(0,'rgba(255,150,50,.65)');r.addColorStop(1,'rgba(255,120,40,0)');f(r);g.fillRect(0,0,W,H);poly([[150,H],[400,220],[430,232],[480,222],[530,234],[560,220],[810,H]],'#33161a');poly([[400,220],[430,232],[480,222],[530,234],[560,220],[540,300],[510,268],[490,360],[462,280],[430,310]],'#ff8a2a');poly([[430,232],[480,222],[530,234],[505,260],[487,310],[466,256]],'#ffd24a');poly([[0,H],[0,400],[160,440],[280,H]],'#27100f');poly([[W,H],[W,380],[800,450],[690,H]],'#27100f');for(i=0;i<40;i++)circ(g,q()*W,60+q()*380,1+q()*2.8,'rgba(255,200,90,'+(.3+q()*.6)+')')}
    if(n===5){pan(g,'#1d1a4a','#5a3b92');for(i=0;i<90;i++)circ(g,q()*W,56+q()*330,.8+q()*1.7,'rgba(255,255,255,'+(.3+q()*.7)+')');circ(g,770,160,62,'#fdf0c0');circ(g,794,146,52,'#2a2359');
      f('#17133a');function tour(x,w,y){g.fillRect(x,y,w,H-y);for(var k=0;k<4;k++)g.fillRect(x-6+k*(w+12-w*.2)/3.0,y-16,w*.2,18);g.fillRect(x-6,y,w+12,12)}tour(40,90,260);tour(180,70,340);tour(300,110,220);tour(450,60,360);tour(560,130,300);tour(830,100,280);poly([[290,206],[355,96],[420,206]],'#17133a');poly([[545,286],[625,180],[705,286]],'#17133a');g.fillRect(0,420,W,140);[[78,320],[350,280],[350,350],[620,360],[875,340],[210,390]].forEach(function(p){box(g,p[0]-8,p[1]-14,18,30,9,'#ffc94a')})}}
  function decor(g,n){n=n||0;if(!FD[n]){var c=document.createElement('canvas');c.width=1440;c.height=810;var x=c.getContext('2d');x.scale(1.5,1.5);peintDecor(x,n);FD[n]=c}g.drawImage(FD[n],0,0,W,H)}

  /* ---------- petits objets des épreuves ---------- */
  function chaudron(g,x,y,s,c,t,r){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(0,104,96,12,0,0,TAU);g.fill();[-62,62].forEach(function(a){box(g,a-9,70,18,34,5,'#1b1815')});
    g.fillStyle='#2c2824';g.beginPath();g.moveTo(-100,0);g.bezierCurveTo(-124,70,-70,100,0,100);g.bezierCurveTo(70,100,124,70,100,0);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.ellipse(-66,38,12,30,.3,0,TAU);g.fill();
    g.fillStyle='#3d3731';g.beginPath();g.ellipse(0,0,112,30,0,0,TAU);g.fill();g.fillStyle=clair(c,-.35);g.beginPath();g.ellipse(0,0,97,23,0,0,TAU);g.fill();g.save();g.clip();g.fillStyle=c;g.beginPath();g.ellipse(0,5,97,21,0,0,TAU);g.fill();
    for(var i=0;i<7;i++){var f=(t*(.5+(i%3)*.17)*(r||1)+i*.31)%1;ring(g,Math.sin(i*2.4)*72,4+Math.cos(i*1.7)*11,3+f*13,'rgba(255,255,255,'+(.6*(1-f)).toFixed(3)+')',3)}g.restore();g.restore()}
  /* petit flacon : f forme (0 rond, 1 conique, 2 carré), c couleur, b bouchon, m signe */
  function flacon(g,x,y,s,o,t){g.save();g.translate(x,y);g.scale(s,s);function corps(){g.beginPath();if(o.f===0){g.moveTo(-9,-34);g.lineTo(-9,-20);g.arc(0,8,30,-1.875,-1.266,true);g.lineTo(9,-34)}else if(o.f===1){g.moveTo(-9,-34);g.lineTo(-9,-16);g.lineTo(-33,30);g.quadraticCurveTo(-35,38,-26,38);g.lineTo(26,38);g.quadraticCurveTo(35,38,33,30);g.lineTo(9,-16);g.lineTo(9,-34)}else{g.moveTo(-9,-34);g.lineTo(-9,-20);g.lineTo(-20,-20);g.quadraticCurveTo(-27,-20,-27,-12);g.lineTo(-27,30);g.quadraticCurveTo(-27,38,-19,38);g.lineTo(19,38);g.quadraticCurveTo(27,38,27,30);g.lineTo(27,-12);g.quadraticCurveTo(27,-20,20,-20);g.lineTo(9,-20);g.lineTo(9,-34)}g.closePath()}
    corps();g.fillStyle='rgba(255,255,255,.85)';g.fill();g.save();g.clip();g.fillStyle=o.c;g.beginPath();g.moveTo(-40,44);for(var i=-40;i<=40;i+=8)g.lineTo(i,-6+Math.sin(i*.12+(t||0)*3+x)*1.8);g.lineTo(40,44);g.fill();g.fillStyle='rgba(255,255,255,.4)';rr(g,-20,2,5,24,2.5);g.fill();g.restore();corps();g.strokeStyle=K;g.lineWidth=3.4;g.lineJoin='round';g.stroke();box(g,-12,-46,24,15,4,o.b);g.strokeStyle=K;g.lineWidth=2.8;rr(g,-12,-46,24,15,4);g.stroke();
    if(o.m===1)etoile(g,0,16,11,'#fff');if(o.m===2)circ(g,0,16,7.5,'#fff');if(o.m===3){g.fillStyle='#fff';g.beginPath();g.moveTo(0,5);g.lineTo(10,16);g.lineTo(0,27);g.lineTo(-10,16);g.fill()}g.restore()}
  var ING=['champignon','cristal','plume','œil','feuille','os'],ICO=['#c42a12','#2b6fb8','#b8690c','#5b6270','#1f7a4a','#8a4bd8'];
  function ingredient(g,k,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.lineCap='round';g.strokeStyle=K;g.lineWidth=3;
    if(k===0){g.fillStyle='#fbf4e4';rr(g,-9,-2,18,30,8);g.fill();g.stroke();g.fillStyle='#e2361b';g.beginPath();g.moveTo(-30,2);g.bezierCurveTo(-30,-38,30,-38,30,2);g.closePath();g.fill();g.stroke();circ(g,-12,-10,5,'#fff');circ(g,5,-18,5,'#fff');circ(g,16,-6,4,'#fff')}
    if(k===1){g.fillStyle='#67c7f0';g.beginPath();[[0,-32],[17,-12],[11,28],[-11,28],[-17,-12]].forEach(function(p){g.lineTo(p[0],p[1])});g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.moveTo(0,-32);g.lineTo(-17,-12);g.lineTo(-3,-10);g.fill();g.lineWidth=2;g.beginPath();g.moveTo(-17,-12);g.lineTo(17,-12);g.moveTo(0,-12);g.lineTo(0,28);g.stroke()}
    if(k===2){g.rotate(.5);g.fillStyle='#ffb13d';g.beginPath();g.moveTo(0,-34);g.bezierCurveTo(22,-18,18,12,0,20);g.bezierCurveTo(-18,12,-22,-18,0,-34);g.fill();g.stroke();g.beginPath();g.moveTo(0,-24);g.lineTo(0,34);g.moveTo(0,-4);g.lineTo(9,-12);g.moveTo(0,8);g.lineTo(-9,0);g.stroke()}
    if(k===3){circ(g,0,0,27,'#fff');ring(g,0,0,27,K,3);circ(g,3,1,14,'#2fae5e');circ(g,4,1,7,K);circ(g,0,-4,3.5,'#fff')}
    if(k===4){g.rotate(-.4);g.fillStyle='#4fb35f';g.beginPath();g.moveTo(0,-32);g.bezierCurveTo(28,-12,20,20,0,24);g.bezierCurveTo(-20,20,-28,-12,0,-32);g.fill();g.stroke();g.beginPath();g.moveTo(0,-18);g.lineTo(0,34);g.moveTo(0,0);g.lineTo(9,-7);g.moveTo(0,10);g.lineTo(-9,3);g.stroke()}
    if(k===5){g.rotate(.7);g.fillStyle='#f6ecd6';g.beginPath();g.arc(-7,-24,9,Math.PI*.7,Math.PI*1.9);g.arc(7,-24,9,Math.PI*1.1,Math.PI*.3);g.lineTo(6,16);g.arc(7,24,9,-Math.PI*.3,Math.PI*.9);g.arc(-7,24,9,Math.PI*.1,Math.PI*1.3);g.closePath();g.fill();g.stroke()}g.restore()}
  function socle(g,x,y,r,c,on){circ(g,x,y+5,r,'rgba(0,0,0,.22)');circ(g,x,y,r,on?c:'#fbf4e4');ring(g,x,y,r,on?'#fff':c,5)}
  function pastille(g,s,x,y,c){g.font='700 20px "Inter Tight", system-ui, sans-serif';var w=g.measureText(s).width+30;box(g,x-w/2,y-18,w,36,10,c||'rgba(20,18,16,.8)');lab(g,s,x,y+1,20,'#fff')}

  /* ---------- fonds calmes des épreuves : un dégradé et quelques formes, pour qu'on ne voie que ce qui compte ---------- */
  var FE={bulles:['#157084','#073441'],pluie:['#46406b','#1a1630'],tri:['#4a3673','#20163a'],melange:['#46315f','#1f1430'],recette:['#246a50','#0d3226']},FC={},SP={};
  function fondE(g,k){var c=FC[k],i;if(!c){c=FC[k]=document.createElement('canvas');c.width=1440;c.height=810;var x=c.getContext('2d'),q=X.rng(k.length*7+3);x.scale(1.5,1.5);pan(x,FE[k][0],FE[k][1]);
      for(i=0;i<9;i++)circ(x,q()*W,q()*H,60+q()*150,'rgba(255,255,255,.022)');
      if(k==='bulles')for(i=0;i<5;i++){var z=80+i*210,l=x.createLinearGradient(0,56,0,H);l.addColorStop(0,'rgba(255,255,255,.1)');l.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=l;x.beginPath();x.moveTo(z,56);x.lineTo(z+60,56);x.lineTo(z-60,H);x.lineTo(z-190,H);x.fill()}
      if(k==='pluie'){for(i=0;i<40;i++)circ(x,q()*W,60+q()*250,.8+q()*1.3,'rgba(255,255,255,.4)');x.fillStyle='#17132c';x.beginPath();x.moveTo(0,H);x.lineTo(0,440);x.quadraticCurveTo(240,370,480,430);x.quadraticCurveTo(720,480,W,390);x.lineTo(W,H);x.fill();x.fillStyle='#0f0c1f';x.fillRect(0,506,W,34);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(0,506,W,2)}
      if(k==='melange'||k==='recette'){x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,k==='melange'?368:196,W,H)}}
    g.drawImage(c,0,0,W,H)}
  /* l'objectif : la couleur demandée et une pastille par réussite, la dernière gonfle */
  function objectif(g,c,i,n,t,tp,ko){var w=n*25+74,x=480-w/2,s=ko!=null?Math.sin((t-ko)*42)*9*Math.max(0,1-(t-ko)*2.6):0;x+=s;box(g,x,72,w,46,23,'rgba(12,10,9,.62)');circ(g,x+27,95,15,c);ring(g,x+27,95,15,'#fff',3);
    for(var k=0;k<n;k++){var px=x+64+k*25,z=k===i-1&&tp!=null?1+.9*Math.max(0,1-(t-tp)*4):1;if(k<i){circ(g,px,95,8.5*z,c);ring(g,px,95,8.5*z,'#fff',2.5)}else ring(g,px,95,7.5,'rgba(255,255,255,.38)',2.5)}}
  function plus1(g,x,y,e){if(e<0||e>1)return;g.globalAlpha=cl(2-e*2);big(g,'+1',x,y-46*eo(e),34,'#fff');g.globalAlpha=1}
  function rgbDe(c){var n=parseInt(c.slice(1),16);return [n>>16,n>>8&255,n&255]}
  function fondu(a,b,k){a=rgbDe(a);b=rgbDe(b);return '#'+a.map(function(v,i){return ('0'+Math.round(v+(b[i]-v)*cl(k)).toString(16)).slice(-2)}).join('')}
  /* images prêtes d'avance : une bulle et une goutte par couleur, donc rien à recalculer pendant le jeu */
  function bulleDe(k){var c=SP['b'+k];if(c)return c;c=SP['b'+k]=document.createElement('canvas');c.width=c.height=200;var g=c.getContext('2d'),h=g.createRadialGradient(72,64,6,100,100,92);h.addColorStop(0,clair(COL[k],.5));h.addColorStop(.45,COL[k]);h.addColorStop(1,clair(COL[k],-.22));circ(g,100,100,92,h);
    ring(g,100,100,90,'rgba(255,255,255,.75)',5);g.lineCap='round';g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=9;g.beginPath();g.arc(100,100,72,.35,1.35);g.stroke();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(66,60,21,12,-.7,0,TAU);g.fill();circ(g,92,40,5,'rgba(255,255,255,.7)');return c}
  function goutteDe(k){var c=SP['g'+k];if(c)return c;c=SP['g'+k]=document.createElement('canvas');c.width=120;c.height=170;var g=c.getContext('2d'),h=g.createLinearGradient(0,20,0,160);h.addColorStop(0,clair(COL[k],.35));h.addColorStop(1,clair(COL[k],-.12));g.beginPath();g.moveTo(60,12);g.bezierCurveTo(70,52,106,78,106,112);g.arc(60,112,46,0,Math.PI);g.bezierCurveTo(14,78,50,52,60,12);g.closePath();g.fillStyle=h;g.fill();g.lineJoin='round';g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=6;g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(41,112,9,17,.35,0,TAU);g.fill();return c}

  /* ---------- les 8 épreuves ----------
     mk(q,d) prépare la manche. dn / mv / up : la souris ou le doigt. Ils renvoient 1 réussi, -1 raté, 2 une étape de faite, -2 à côté, 0 rien.
     but(o,t) = où aller maintenant, a = bouton enfoncé (pour les robots, la démonstration et les images du menu). */
  var J={};
  J.dose={n:'La dose',c:'#b8560c',dec:0,r:function(){return 'Reste appuyé pour verser, lâche entre les deux traits'},
    mk:function(q,d){var n=d<.35?1:d<.75?2:3,l=[];for(var i=0;i<n;i++)l.push({c:Math.floor(q()*8),v:0,m:.42+q()*.44,e:lerp(.06,.029,d)});return {l:l,i:0,lim:n*lerp(9,5.5,d),par:n*lerp(2700,2200,d),vi:lerp(.24,.42,d)}},
    dn:function(o){o.p=1;o.a=0;return 0},
    pas:function(o,dt,t){var f=o.l[o.i];if(o.p&&f){o.a+=dt;f.v+=dt*(o.vi+o.a*.16);if(f.v>f.m+f.e+.012){o.p=0;f.x=1;return -1}}o.g=(o.g||0)+((o.i)-(o.g||0))*Math.min(1,dt*10);return 0},
    up:function(o,t){if(!o.p)return 0;o.p=0;var f=o.l[o.i];if(Math.abs(f.v-f.m)<=f.e){f.ok=1;o.i++;return o.i>=o.l.length?1:2}return 0},
    but:function(o){var f=o.l[Math.min(o.i,o.l.length-1)];return {x:480,y:330,a:f.v<f.m-.012,r:90}},
    draw:function(g,o,t){decor(g,0);var h=300,y1=480;o.l.forEach(function(f,k){var x=480+(k-(o.g||0))*300,a=k===o.i?1:.75;g.globalAlpha=a;bocal(x)
        function bocal(x){g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(x,y1+4,82,9,0,0,TAU);g.fill();rr(g,x-76,y1-h,152,h,34);g.fillStyle='rgba(255,255,255,.72)';g.fill();g.save();g.clip();g.fillStyle=COL[f.c];var y=y1-f.v*h;g.beginPath();g.moveTo(x-80,y1+4);for(var i=-80;i<=80;i+=8)g.lineTo(x+i,y+Math.sin(i*.08+t*7)*(o.p&&k===o.i?4:1.6));g.lineTo(x+80,y1+4);g.fill();
          g.fillStyle=f.ok?'rgba(47,174,94,.4)':'rgba(255,255,255,.55)';g.fillRect(x-80,y1-(f.m+f.e)*h,160,f.e*2*h);g.restore();rr(g,x-76,y1-h,152,h,34);g.strokeStyle=K;g.lineWidth=5;g.stroke();
          [1,-1].forEach(function(s){var yy=y1-(f.m+s*f.e)*h;g.strokeStyle=f.ok?'#1f9d5a':f.x?CO.R:K;g.lineWidth=5;g.setLineDash([16,9]);g.beginPath();g.moveTo(x-76,yy);g.lineTo(x+76,yy);g.stroke();g.setLineDash([])});
          var ym=y1-f.m*h;g.fillStyle=f.ok?'#1f9d5a':CO.R;[-1,1].forEach(function(s){g.beginPath();g.moveTo(x+s*84,ym);g.lineTo(x+s*104,ym-12);g.lineTo(x+s*104,ym+12);g.fill()})}
        g.globalAlpha=1});
      var f=o.l[o.i];box(g,452,56,56,58,8,'#6b655d');box(g,442,100,76,20,7,'#8b847a');g.save();g.translate(480,72);g.rotate(o.p?1.57:0);box(g,-34,-6,68,12,6,CO.R);g.restore();
      if(o.p&&f){var yb=y1-f.v*h;g.fillStyle=COL[f.c];g.fillRect(471,118,18,Math.max(0,yb-116));g.fillStyle='rgba(255,255,255,.35)';g.fillRect(474,118,4,Math.max(0,yb-116));for(var i=0;i<5;i++)circ(g,480+Math.sin(t*31+i*2)*20,yb-6-Math.abs(Math.sin(t*19+i))*13,3.4,COL[f.c])}}};

  var BA=[['Rouge','#e2361b'],['Jaune','#f6c21c'],['Bleu','#2f6fe0'],['Blanc','#fdf9ef'],['Noir','#2a2622']],MX=[[0,1,'#ff8a1e'],[1,2,'#2fae5e'],[0,2,'#8243cf'],[0,3,'#f79aa8'],[2,3,'#8fc0f7'],[4,3,'#9a948b'],[0,4,'#7a1c12'],[2,4,'#1d2f66']];
  J.melange={n:'Le mélange',c:'#8a4bd8',dec:1,r:function(){return 'Clique sur les 2 couleurs qui donnent la potion demandée'},
    mk:function(q,d){var n=d<.35?1:d<.8?2:3,p=mel(q,MX.slice(0,d<.3?3:d<.55?5:8)).slice(0,n),nb=d<.3?3:d<.55?4:5;return {l:p,i:0,m:[],nb:nb,or:mel(q,[0,1,2,3,4].slice(0,nb)),ca:'#5f8f84',cb:'#5f8f84',tc:-9,jets:[],lim:n*lerp(8,4.9,d),par:n*lerp(2600,2300,d)}},
    xy:function(o,k){return {x:480+(k-(o.nb-1)/2)*165,y:436}},
    dn:function(o,t,x,y){if(t<(o.att||0))return 0;for(var k=0;k<o.nb;k++){var p=this.xy(o,k);if(Math.hypot(x-p.x,y-p.y)<78){var c=o.or[k],L=o.l[o.i];if(o.m.indexOf(c)>=0)return 0;o.m.push(c);o.jets.push({k:k,t:t});o.ca=this.teinte(o,t);o.tc=t;
      if(c!==L[0]&&c!==L[1]){o.faux=t;o.cb='#37302a';return -1}if(o.m.length===2){o.cb=L[2];o.fin=o.m;o.i++;o.m=[];o.ok=t;o.att=t+.62;return o.i>=o.l.length?1:2}o.cb=BA[c][1];return 2}}return 0},
    teinte:function(o,t){return fondu(o.ca,o.cb,(t-o.tc-.2)/.3)},
    but:function(o,t){var L=o.l[Math.min(o.i,o.l.length-1)],c=o.m.indexOf(L[0])<0?L[0]:L[1],p=this.xy(o,o.or.indexOf(c));return {x:p.x,y:p.y,a:t>=(o.att||0),r:62}},
    draw:function(g,o,t){fondE(g,'melange');var s=this,vu=o.att!=null&&t<o.att||o.i>=o.l.length,n=vu?o.i-1:o.i,L=o.l[n],m=vu?o.fin:o.m,k,c=s.teinte(o,t),e=o.ok!=null?t-o.ok:9;
      /* la formule en haut : deux cases à remplir, et la potion à obtenir */
      var gl=!vu&&o.ok!=null?1-eo((t-o.att)/.28):0;g.save();g.translate(gl*60,0);g.globalAlpha=1-gl;box(g,300,68,360,92,24,'rgba(12,10,9,.62)');
      for(k=0;k<2;k++){var x=352+k*92,b=m[k];if(b==null){g.setLineDash([7,7]);ring(g,x,114,27,'rgba(255,255,255,.45)',3);g.setLineDash([]);lab(g,'?',x,115,24,'rgba(255,255,255,.6)')}else{var j=o.jets[o.jets.length-1],z=k===m.length-1&&j?bo((t-j.t)/.3):1,fx=o.faux!=null&&k===m.length-1;circ(g,x,114,27*z,BA[b][1]);ring(g,x,114,27*z,fx?CO.R:'#fff',fx?6:4)}}
      big(g,'+',398,114,34,'#fff');big(g,'=',492,114,34,'#fff');var zf=vu?1+.14*Math.sin(cl(e/.5)*Math.PI):1;g.save();g.translate(576,117);g.scale(zf*.84,zf*.84);flacon(g,0,0,1.02,{f:1,c:L[2],b:'#b77c45'},t);g.restore();
      if(n+1<=o.l.length&&o.l.length>1)for(k=0;k<o.l.length;k++)circ(g,632,114+(k-(o.l.length-1)/2)*18,5,k<o.i?'#3fe09a':'rgba(255,255,255,.35)');g.restore();
      /* le chaudron, sa lueur et sa fumée */
      var h=g.createRadialGradient(480,280,20,480,280,230);h.addColorStop(0,c);h.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.32;g.fillStyle=h;g.fillRect(240,60,480,400);g.globalAlpha=1;
      for(k=0;k<6;k++){var f=(t*.32+k/6)%1;circ(g,480+Math.sin(k*2.4+t*.6)*46,266-f*80,8+f*18,'rgba(255,255,255,'+(.1*Math.sin(f*Math.PI)).toFixed(3)+')')}
      chaudron(g,480,272+Math.sin(cl((t-o.tc-.25)/.25)*Math.PI)*5,.98,c,t,1.3);
      if(e<.95&&e>.3){var r=(e-.3)/.65;ring(g,480,272,40+eo(r)*150,'rgba(255,255,255,'+(1-r).toFixed(3)+')',7*(1-r)+1);for(k=0;k<10;k++){var a=k*TAU/10+.3;etoile(g,480+Math.cos(a)*(60+eo(r)*130),264+Math.sin(a)*(30+eo(r)*80),9*(1-r),k%2?'#fff':clair(L[2],.3))}}
      if(o.faux!=null)for(k=0;k<9;k++){var u=cl((t-o.faux-.25)*1.3);if(u>0)circ(g,480+Math.sin(k*2.1)*120*eo(u),254-eo(u)*96-Math.cos(k*1.3)*40*u,30*(1-u*.4),'rgba(70,62,56,'+(.7*(1-u)).toFixed(3)+')')}
      /* les couleurs : la fiole choisie vole au-dessus du chaudron, verse, et revient */
      function etat(k){for(var z=o.jets.length-1;z>=0;z--)if(o.jets[z].k===k){var q=(t-o.jets[z].t)/.58;return q<1?q:-1}return -1}
      for(k=0;k<o.nb;k++){var p=s.xy(o,k),bb=o.or[k],on=m.indexOf(bb)>=0;circ(g,p.x,p.y+5,56,'rgba(0,0,0,.25)');circ(g,p.x,p.y,56,on?'#fff':'#f3e9d6');ring(g,p.x,p.y,56,BA[bb][1],on?9:5);if(etat(k)<0)flacon(g,p.x,p.y+2,.98,{f:0,c:BA[bb][1],b:'#b77c45'},t);lab(g,BA[bb][0],p.x,p.y+78,19,'#fff')}
      for(k=0;k<o.nb;k++){var v=etat(k);if(v<0)continue;p=s.xy(o,k);var sd=p.x>480?1:-1,mo=v<.36?eo(v/.36):v>.7?1-eo((v-.7)/.3):1,vx=p.x+(480+sd*76-p.x)*mo,vy=p.y+(206-p.y)*mo,cc=BA[o.or[k]][1],an=-sd*2.05*cl((mo-.45)/.55);if(v>.32&&v<.74){g.strokeStyle=cc;g.lineWidth=9*Math.sin((v-.32)/.42*Math.PI);g.lineCap='round';g.beginPath();g.moveTo(vx-sd*28,vy+16);g.quadraticCurveTo(vx-sd*46,vy+22,vx-sd*50,272);g.stroke()}g.save();g.translate(vx,vy);g.rotate(an);flacon(g,0,0,.98,{f:0,c:cc,b:v>.2&&v<.86?'rgba(0,0,0,0)':'#b77c45'},t);g.restore()}}};

  J.recette={n:'La recette',c:'#1f7a4a',dec:2,r:function(){return 'Retiens l\'ordre des ingrédients, puis clique dans le même ordre'},
    mk:function(q,d){var n=Math.round(lerp(3,6,d)),l=[];for(var i=0;i<n;i++){var k;do k=Math.floor(q()*6);while(k===l[i-1]);l.push(k)}var v=lerp(.8,.52,d);return {l:l,i:0,or:mel(q,[0,1,2,3,4,5]),v:v,vs:[],t0:.45+n*v,lim:.45+n*v+n*lerp(2.4,1.5,d)+1.5,par:(.45+n*v+n*.75)*1000}},
    xy:function(k){return {x:[230,480,730][k%3],y:k<3?278:436}},
    dn:function(o,t,x,y){if(t<o.t0)return 0;for(var k=0;k<6;k++){var p=this.xy(k);if(Math.hypot(x-p.x,y-p.y)<79){o.vu={k:k,t:t};if(o.or[k]!==o.l[o.i]){o.faux=k;return -1}o.vs.push({k:k,t:t});o.i++;return o.i>=o.l.length?1:2}}return 0},
    but:function(o,t){var p=this.xy(o.or.indexOf(o.l[Math.min(o.i,o.l.length-1)]));return {x:p.x,y:p.y,a:t>=o.t0+.1,r:70}},
    draw:function(g,o,t){fondE(g,'recette');var u=(t-.45)/o.v,i=Math.floor(u),f=u-i,mo=t<o.t0&&t>=.45,s=this,n=o.l.length,k,pa=Math.min(68,560/n),som=t<o.t0?eo(t/.3):1-eo((t-o.t0)/.3);
      function env(f){return eo(f/.22)*(1-eo((f-.7)/.3))}function cx(k){return 480+(k-(n-1)/2)*pa}
      /* la recette : une case par ingrédient, dans l'ordre */
      box(g,480-n*pa/2-16,70,n*pa+32,72,22,'rgba(12,10,9,.62)');
      for(k=0;k<n;k++){var x=cx(k),ici=mo&&k===i?env(f):0,pro=t>=o.t0&&k===o.i&&o.faux==null;circ(g,x,106,25+ici*4,ici?'rgba(255,214,60,'+(.25+.75*ici).toFixed(3)+')':'rgba(255,255,255,.12)');ring(g,x,106,25+ici*4,pro?'#ffd63c':'rgba(255,255,255,.42)',pro?4+Math.sin(t*7):2.5);if(k>=o.i)big(g,k+1,x,106,23,ici>.4?K:'rgba(255,255,255,.75)')}
      pastille(g,t<o.t0?'Regarde bien':'À toi',480,172,t<o.t0?'rgba(12,10,9,.62)':'#1f9d5a');
      for(k=0;k<6;k++){var p=s.xy(k),b=o.or[k],a=mo&&o.l[i]===b?env(f):0,c=o.vu&&o.vu.k===k?Math.max(0,1-(t-o.vu.t)*3.2):0,fx=o.faux===k,z=1+a*.15-Math.sin(c*Math.PI)*.09;
        if(c>0&&!fx)ring(g,p.x,p.y,66+(1-c)*34,'rgba(255,255,255,'+c.toFixed(3)+')',6*c);if(a>0)circ(g,p.x,p.y,68+a*26,'rgba(255,214,60,'+(.38*a).toFixed(3)+')');
        g.save();g.translate(p.x+(fx?Math.sin((t-o.vu.t)*45)*8*c:0),p.y);g.scale(z,z);circ(g,0,5,64,'rgba(0,0,0,.25)');circ(g,0,0,64,fx?CO.R:'#fbf4e4');if(a>0){g.globalAlpha=a;circ(g,0,0,64,'#ffe48a');g.globalAlpha=1}ring(g,0,0,62,fx?'#fff':ICO[b],5);ingredient(g,b,0,0,1.32);g.restore();
        if(som>0&&a<1){g.globalAlpha=.24*som*(1-a);circ(g,p.x,p.y,66,'#0d3226');g.globalAlpha=1}}
      /* l'ingrédient choisi file dans sa case */
      o.vs.forEach(function(v,k){var e=eo((t-v.t)/.34),p=s.xy(v.k),x=p.x+(cx(k)-p.x)*e,y=p.y+(106-p.y)*e-Math.sin(e*Math.PI)*24;if(e>=1)circ(g,x,y,25,'#fbf4e4'),ring(g,x,y,25,'#3fe09a',4);ingredient(g,o.l[k],x,y,1.32-.74*e)})}};

  J.bulles={n:'Les bulles',c:'#0d7f88',dec:3,r:function(){return 'Éclate seulement les bulles de la bonne couleur'},
    /* toutes les bulles montent à la même vitesse et gardent leurs distances : elles ne se cachent jamais */
    mk:function(q,d){var n=Math.round(lerp(4,8,d)),cs=mel(q,[0,1,2,3,4,6]).slice(0,d<.4?3:4),b=[],v=lerp(95,172,d),t=-440/v,per=lerp(.38,.235,d);
      for(var i=0;i<130;i++){var r=lerp(48,35,d)*(.88+q()*.24),x=0,m=-1;for(var e=0;e<14;e++){var y=100+q()*760,z=1e9;for(var j=Math.max(0,b.length-9);j<b.length;j++)z=Math.min(z,Math.hypot(b[j].x-y,(t-b[j].t)*v)-b[j].r-r);if(z>m||e===0){m=z;x=y}if(z>16)break}b.push({t:t,x:x,r:r,c:i%3===0?cs[0]:cs[Math.floor(q()*cs.length)],p:q()*6});t+=per}
      return {b:b,v:v,c:cs[0],n:n,i:0,lim:n*lerp(2.3,1.65,d)+4,par:n*lerp(850,740,d)+500}},
    xy:function(o,b,t){var e=t-b.t;return {x:b.x+Math.sin(t*1.2+b.x*.003)*11,y:H+50-e*o.v}},
    mv:function(o,t,x,y){o.mx=x;o.my=y;return 0},
    dn:function(o,t,x,y){o.mx=x;o.my=y;if(t<(o.gel||0))return 0;var m=null,D=1e9;for(var i=0;i<o.b.length;i++){var b=o.b[i];if(b.m!=null||t<b.t)continue;var p=this.xy(o,b,t),h=Math.hypot(x-p.x,y-p.y)-b.r;if(p.y<130||h>12||h>D)continue;D=h;m=b}
      if(!m)return 0;m.m=t;if(m.c!==o.c){m.f=1;o.gel=t+.6;o.ko=t;return -2}o.i++;o.ok=t;return o.i>=o.n?1:2},
    but:function(o,t){var m=null,s=this;o.b.forEach(function(b){if(b.c!==o.c||b.m!=null||t<b.t+.45)return;var p=s.xy(o,b,t);if(p.y>165&&(!m||p.y<m.y))m={x:p.x,y:p.y,a:1,r:b.r*.6}});return m||{x:480,y:330,a:0,r:40}},
    draw:function(g,o,t){fondE(g,'bulles');var s=this,i;for(i=0;i<18;i++){var f=(t*(.09+i%5*.02)+i*.37)%1;ring(g,(i*137+40)%W+Math.sin(t+i)*8,H+10-f*(H-60),3+i%4,'rgba(255,255,255,'+(.22*(1-f)).toFixed(3)+')',2)}
      o.b.forEach(function(b){if(t<b.t)return;var p=s.xy(o,b,b.m!=null?b.m:t);if(p.y<90)return;
        if(b.m!=null){var e=(t-b.m)/.36;if(e<1){var c=b.f?'#c9c2b6':COL[b.c],k=eo(e);ring(g,p.x,p.y,b.r*(1+k*.7),b.f?'rgba(226,54,27,'+(1-e).toFixed(3)+')':'rgba(255,255,255,'+(1-e).toFixed(3)+')',7*(1-e)+1);for(i=0;i<9;i++){var a=i*TAU/9+b.p;circ(g,p.x+Math.cos(a)*b.r*(.7+k*1.1),p.y+Math.sin(a)*b.r*(.7+k*1.1)+e*e*24,(5+i%3*2)*(1-e),c)}}if(!b.f)plus1(g,p.x,p.y,(t-b.m)/.6);return}
        var su=o.mx!=null&&Math.hypot(o.mx-p.x,o.my-p.y)<b.r+12&&p.y>130,w=Math.sin(t*2.6+b.p)*.03,z=(b.r/92)*(su?1.09:1);g.globalAlpha=cl((p.y-90)/50);g.drawImage(bulleDe(b.c),p.x-100*z*(1+w),p.y-100*z*(1-w),200*z*(1+w),200*z*(1-w));if(su)ring(g,p.x,p.y,b.r*1.09+5,'rgba(255,255,255,.9)',4);g.globalAlpha=1});
      if(t<(o.gel||0)){g.fillStyle='rgba(226,54,27,'+(.26*cl((o.gel-t)/.6)).toFixed(3)+')';g.fillRect(0,56,W,H)}
      objectif(g,COL[o.c],o.i,o.n,t,o.ok,o.ko)}};

  J.jumelle={n:'La bonne fiole',c:'#b8690c',dec:0,r:function(){return 'Trouve la fiole exactement pareille que le modèle'},
    mk:function(q,d){var n=d<.3?8:d<.65?15:24,cs=['#e2361b','#2f6fe0','#2fae5e','#f6c21c','#8243cf'],bs=['#b77c45','#2a2622','#e2361b','#43cfe0'];function al(){return {f:Math.floor(q()*3),c:cs[Math.floor(q()*5)],b:bs[Math.floor(q()*(d<.3?2:4))],m:Math.floor(q()*(d<.3?2:4))}}var M=al(),l=[JSON.parse(JSON.stringify(M))],vu={},g=0;vu[JSON.stringify(M)]=1;
      while(l.length<n&&g++<900){var a;if(q()<.3+d*.7){a=JSON.parse(JSON.stringify(M));var z=al(),k='fcbm'[Math.floor(q()*4)];a[k]=z[k];if(q()<.45){k='fcbm'[Math.floor(q()*4)];a[k]=z[k]}}else a=al();var s=JSON.stringify(a);if(s===JSON.stringify(M)||(vu[s]&&g<600))continue;vu[s]=1;l.push(a)}
      l[0].ok=1;return {M:M,l:mel(q,l),co:n===8?4:n===15?5:6,lim:lerp(9,6.5,d)+n*.12,par:900+n*95}},
    xy:function(o,i){var r=Math.ceil(o.l.length/o.co),pw=640/o.co,ph=440/r;return {x:290+pw*(i%o.co+.5),y:78+ph*(Math.floor(i/o.co)+.5),w:pw,h:ph,s:Math.min(pw/86,ph/104)}},
    dn:function(o,t,x,y){for(var i=0;i<o.l.length;i++){var p=this.xy(o,i);if(Math.abs(x-p.x)<p.w/2&&Math.abs(y-p.y)<p.h/2){o.cl=i;return o.l[i].ok?1:-1}}return 0},
    but:function(o,t){for(var i=0;i<o.l.length;i++)if(o.l[i].ok){var p=this.xy(o,i);return {x:p.x,y:p.y,a:t>.5,r:p.h*.44}}},
    draw:function(g,o,t){decor(g,0);g.fillStyle='rgba(255,250,238,.55)';g.fillRect(276,56,W,H);box(g,36,110,208,330,18,'rgba(20,18,16,.84)');lab(g,'Le modèle',140,146,22,'#fff');flacon(g,140,290,2.3,o.M,t);var s=this;o.l.forEach(function(f,i){var p=s.xy(o,i),z=bo(cl((t+.25-i*.012)/.25));if(z<=0)return;if(o.cl===i)box(g,p.x-p.w/2+4,p.y-p.h/2+3,p.w-8,p.h-6,14,f.ok?'#2fae5e':CO.R);flacon(g,p.x,p.y+4*p.s,p.s*z,f,t)})}};

  J.pluie={n:'La pluie',c:'#2b6fb8',dec:5,r:function(){return 'Déplace la fiole et attrape seulement les gouttes de la bonne couleur'},
    mk:function(q,d){var n=Math.round(lerp(5,9,d)),cs=mel(q,[0,1,2,3,5,6,7]).slice(0,d<.4?3:4),l=[],t=-.5,x=480,v=lerp(235,385,d);
      for(var i=0;i<140;i++){var b=i%2===0||q()<.12,y=0,e=0;if(b)x=Math.max(90,Math.min(870,x+(q()-.5)*lerp(420,760,d)));function pres(z){for(var j=Math.max(0,l.length-3);j<l.length;j++)if(Math.abs(l[j].x-z)<74&&(t-l[j].t)*v<130)return true;return false}
        if(b){y=x;while(pres(y)&&e++<8)y=Math.max(90,Math.min(870,x+(q()<.5?-1:1)*(80+q()*60)));x=y}else do y=90+q()*780;while(pres(y)&&e++<8);l.push({t:t,x:y,c:b?cs[0]:cs[1+Math.floor(q()*(cs.length-1))]});t+=lerp(.46,.27,d)}
      return {l:l,v:v,c:cs[0],n:n,i:0,x:480,nv:0,an:0,lim:n*lerp(1.9,1.5,d)+4,par:n*lerp(1050,800,d)+900}},
    dn:function(o,t,x){o.cx=x;return 0},mv:function(o,t,x){o.cx=x;return 0},
    vis:function(o,dt){var a=o.x;if(o.cx!=null)o.x+=(Math.max(60,Math.min(900,o.cx))-o.x)*(1-Math.exp(-dt*26));var v=dt>0?(o.x-a)/dt:0;o.an+=(Math.max(-.2,Math.min(.2,v*.00022))-o.an)*(1-Math.exp(-dt*12));o.nv+=(o.i/o.n*4-o.nv)*(1-Math.exp(-dt*9))},
    pas:function(o,dt,t){var r=0;o.l.forEach(function(b){if(b.m||t<b.t)return;var y=40+(t-b.t)*o.v;if(y>404&&y<404+Math.max(42,o.v*dt*1.5)&&Math.abs(b.x-o.x)<52){b.m=t;b.mx=o.x;if(b.c===o.c){o.i++;o.ok=t;r=o.i>=o.n?1:2}else{o.i=Math.max(0,o.i-1);o.ko=t;if(r!==1)r=-2}}});return r},
    but:function(o,t){var m=null;o.l.forEach(function(b){if(b.m||t<b.t||b.c!==o.c)return;var y=40+(t-b.t)*o.v;if(y<430&&(!m||y>m.y))m={x:b.x,y:y}});return {x:m?m.x:o.x,y:440,a:0,r:44}},
    draw:function(g,o,t){fondE(g,'pluie');var i;g.strokeStyle='rgba(255,255,255,.09)';g.lineWidth=2;g.lineCap='round';g.beginPath();for(i=0;i<34;i++){var f=(t*(.9+i%4*.14)+i*.293)%1,rx=(i*181+30)%W,ry=40+f*480;g.moveTo(rx,ry);g.lineTo(rx,ry+20)}g.stroke();
      /* l'ombre annonce où la goutte va tomber, puis elle éclabousse le sol si on la laisse */
      o.l.forEach(function(b){if(t<b.t)return;var y=40+(t-b.t)*o.v,e;if(b.m){e=(t-b.m)/.32;if(e<1)for(i=0;i<6;i++){var a=-Math.PI*(i+.5)/6;circ(g,b.mx+Math.cos(a)*(18+e*44),404+Math.sin(a)*(10+Math.sin(e*2.4)*36),5*(1-e),COL[b.c])}if(b.c===o.c)plus1(g,b.mx,384,(t-b.m)/.6);return}
        if(y<500){var k=cl((y-60)/440);g.fillStyle='rgba(0,0,0,'+(.45*k).toFixed(3)+')';g.beginPath();g.ellipse(b.x,509,8+18*k,3+2*k,0,0,TAU);g.fill();var h=g.createLinearGradient(0,y-86,0,y-14);h.addColorStop(0,'rgba(255,255,255,0)');h.addColorStop(1,COL[b.c]);g.globalAlpha=.42;g.fillStyle=h;g.beginPath();g.moveTo(b.x,y-86);g.lineTo(b.x+9,y-6);g.lineTo(b.x-9,y-6);g.fill();g.globalAlpha=1;g.drawImage(goutteDe(b.c),b.x-28,y-52,56,79)}
        else{e=(y-500)/o.v/.34;if(e<1){g.globalAlpha=1-e;g.strokeStyle=COL[b.c];g.lineWidth=4*(1-e)+1;g.beginPath();g.ellipse(b.x,509,10+34*eo(e),3+7*eo(e),0,0,TAU);g.stroke();for(i=0;i<4;i++)circ(g,b.x+(i-1.5)*18*(.4+e),506-Math.sin(e*Math.PI)*(16+i%2*12),4*(1-e),COL[b.c]);g.globalAlpha=1}}});
      var ko=o.ko!=null?Math.max(0,1-(t-o.ko)*2.6):0,z=o.ok!=null?Math.sin(cl((t-o.ok)*4.5)*Math.PI):0;g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(o.x,509,56,6,0,0,TAU);g.fill();
      g.save();g.translate(o.x+Math.sin(ko*22)*9*ko,506);g.rotate(o.an);g.scale(1+z*.07,1-z*.07);g.translate(0,-haute(19,4));if(ko>0){contour(g,100,haute(19,4));g.strokeStyle='rgba(226,54,27,'+ko.toFixed(3)+')';g.lineWidth=16;g.stroke()}fiole(g,100,19,4,{l:[[o.c,Math.max(.16,o.nv),false]],t:t,r:z+Math.abs(o.an)*3,bord:K});box(g,-42,-7,84,11,5,COL[o.c]);g.restore();
      objectif(g,COL[o.c],o.i,o.n,t,o.ok,o.ko)}};

  J.remue={n:'Remue !',c:'#c42a12',dec:4,r:function(){return 'Fais tourner ta souris dans le chaudron, dans le sens de la flèche'},
    mk:function(q,d){var n=Math.round(lerp(4,9,d));return {n:n,s:q()<.5?1:-1,ch:d>.45?Math.floor(n/2):0,p:0,a:null,r:0,c:Math.floor(q()*8),lim:n*lerp(1.5,.95,d)+3,par:n*lerp(560,430,d)+500}},
    mv:function(o,t,x,y){var dx=x-480,dy=(y-312)/.72,r=Math.hypot(dx,dy);if(r<26||r>330){o.a=null;return 0}var a=Math.atan2(dy,dx);if(o.a!=null){var e=Math.atan2(Math.sin(a-o.a),Math.cos(a-o.a));if(Math.abs(e)<1.7){var av=Math.floor(o.p/TAU);o.p=Math.max(0,o.p+e*o.s*(e*o.s<0?.6:1));o.v=e;var n=Math.floor(o.p/TAU);if(o.p>=o.n*TAU){o.a=a;return 1}if(n>av){if(o.ch&&n===o.ch&&!o.fait){o.fait=1;o.s=-o.s;o.tc=t}o.a=a;return 2}}}o.a=a;return 0},
    dn:function(o,t,x,y){o.a=null;return this.mv(o,t,x,y)},
    pas:function(o,dt){o.r+=(o.v||0)*.9;o.v=(o.v||0)*Math.exp(-dt*7);return 0},
    but:function(o,t){var a=t*6*o.s;return {x:480+Math.cos(a)*120,y:312+Math.sin(a)*86,a:1,r:120,libre:1}},
    draw:function(g,o,t){decor(g,4);var c=COL[o.c],k=o.p/(o.n*TAU),i;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(480,328,262,192,0,0,TAU);g.fill();g.fillStyle='#2c2824';g.beginPath();g.ellipse(480,312,250,182,0,0,TAU);g.fill();g.fillStyle='#4a433c';g.beginPath();g.ellipse(480,308,242,174,0,0,TAU);g.fill();g.save();g.beginPath();g.ellipse(480,312,214,154,0,0,TAU);g.fillStyle=c;g.fill();g.clip();
      g.translate(480,312);g.scale(1,.72);g.rotate(o.r);g.lineCap='round';for(i=0;i<4;i++){g.strokeStyle=i%2?'rgba(255,255,255,.34)':'rgba(0,0,0,.14)';g.lineWidth=20;g.beginPath();for(var z=0;z<26;z++){var a=i*TAU/4+z*.13,r=16+z*8;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke()}g.restore();
      /* cuillère */if(o.a!=null){var sx=480+Math.cos(o.a)*118,sy=312+Math.sin(o.a)*85;g.strokeStyle='#5d3a1c';g.lineWidth=20;g.lineCap='round';g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+34,sy-120);g.stroke();g.strokeStyle='#b98048';g.lineWidth=13;g.stroke()}
      g.lineWidth=13;g.strokeStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(480,308,228,164,0,0,TAU);g.stroke();g.strokeStyle='#ffd63c';g.beginPath();g.ellipse(480,308,228,164,0,-Math.PI/2,-Math.PI/2+TAU*cl(k));g.stroke();
      /* flèche du sens */var f=o.tc!=null?Math.max(0,1-(t-o.tc)*1.5):0;[0,Math.PI].forEach(function(b){var a0=b-.6+t*1.4*o.s,ez=o.s;g.strokeStyle='#fff';g.lineWidth=10+f*8;g.beginPath();for(var z=0;z<=10;z++){var a=a0+z*.1*ez;g.lineTo(480+Math.cos(a)*292,300+Math.sin(a)*208)}g.stroke();var e=a0+1.12*ez,hx=480+Math.cos(e)*292,hy=300+Math.sin(e)*208,an=Math.atan2(Math.cos(e)*208*ez,-Math.sin(e)*292*ez);g.save();g.translate(hx,hy);g.rotate(an);g.fillStyle='#fff';g.beginPath();g.moveTo(20,0);g.lineTo(-12,-18);g.lineTo(-12,18);g.fill();g.restore()});
      big(g,Math.min(o.n,Math.floor(o.p/TAU))+' / '+o.n,480,o.a==null?312:108,o.a==null?70:44,'#fff');if(f>0)U.at(g,480,312,1+f*.3,function(){pastille(g,'Change de sens !',0,0,CO.R)})}};

  J.tri={n:'Tri éclair',c:'#d6458c',dec:1,r:function(){return 'Range chaque couleur dans sa fiole, le plus vite possible'},
    mk:function(q,d){var nc=d<.3?3:d<.7?4:5,E=genere({nc:nc},Math.floor(q()*1e9));return {nc:nc,P:table(E,{z:[50,910,118,512],um:58,vit:.68}),dep:JSON.stringify(E),lim:lerp(nc*13,nc*9,d),par:nc*lerp(5200,4300,d)}},
    fin:function(o){if(gagne(o.P.E))return 1;if(!coup(o.P.E)){o.P.E=JSON.parse(o.dep);o.P.an=[];o.P.sel={};o.P.ch=null;return -2}return 0},
    dn:function(o,t,x,y){var v=clic(o.P,0,o.ds=touche(o.P,x,y));if(!v)return 0;o.ds=-1;joue(o.P,v[0],v[1],0);return this.fin(o)||2},
    mv:function(o,t,x,y){o.P.hov=touche(o.P,x,y);return 0},
    up:function(o,t,x,y){var i=touche(o.P,x,y);if(o.ds==null||o.ds<0||i<0||i===o.ds)return 0;o.ds=-1;var v=clic(o.P,0,i,1);if(!v)return 0;joue(o.P,v[0],v[1],0);return this.fin(o)||2},
    vis:function(o,dt){pasT(o.P,dt)},
    but:function(o,t){var P=o.P;if(o.ve!==P.v){o.ve=P.v;o.ch=conseil(P)||coup(P.E)}if(!o.ch)return {x:480,y:300,a:0,r:40};var s=P.sel[0],i=s>=0&&s===o.ch[0]?o.ch[1]:o.ch[0],p=P.pos[i];return {x:p.x,y:p.y+p.h*.55,a:t>.3,r:P.w*.5,id:i}},
    draw:function(g,o,t){fondE(g,'tri');dessine(o.P,g);
      /* une case par couleur, qui se remplit quand la fiole est bouchée */var E=o.P.E,l=[],i;E.t.forEach(function(f,k){if(o.P.bou[k]>0)l.push([f[0],o.P.bou[k]])});var w=o.nc*34+22,x=480-w/2;box(g,x,70,w,42,21,'rgba(12,10,9,.62)');for(i=0;i<o.nc;i++){var px=x+28+i*34;ring(g,px,91,10,'rgba(255,255,255,.4)',2.5);if(l[i]){circ(g,px,91,11*bo(l[i][1]),COL[l[i][0]]);ring(g,px,91,11*bo(l[i][1]),'#fff',2.5)}}}};

  function manche(k,graine,d){var o=J[k].mk(X.rng(graine),d);o.k=k;o.d=d;o.graine=graine;return o}
  return {COL:COL,J:J,ordre:Object.keys(J),manche:manche,DEC:DEC,decor:decor,E:{genere:genere,resout:resout,court:court,peut:peut,coup:coup,utile:utile,verse:verse,gagne:gagne,fini:fini,nbF:nbF,verrou:verrou,copie:copie,uni:uni},
    T:{table:table,place:place,touche:touche,clic:clic,conseil:conseil,joue:joue,pas:pasT,dessine:dessine,eclat:eclat},fiole:fiole,flacon:flacon,etoile:etoile,chaudron:chaudron,clair:clair};
})();

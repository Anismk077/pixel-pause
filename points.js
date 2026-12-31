/* Pixel Pause — Points et carrés (refait le 31/12/2026). Déroulé, menu, casse-têtes et salon : plateaux.js.
   P : co × li carrés. Traits : d'abord les horizontaux (y × co + x), puis les verticaux (H + y × (co + 1) + x). e[trait] = 0 ou le joueur, -1 = n'existe pas.
   b[carré] = 0, le joueur, ou 9 (trou) ; v[carré] = points (1, 3 pour une étoile, -2 pour un piège). Fermer un carré fait rejouer. */
(function(){
  'use strict';
  var Q=PP_GRILLES,U=PP_REFLEX.u,box=U.box,circ=U.circ,cl=U.cl,eo=U.eo,COL=['#e2361b','#2f7fe0','#1f9d5a','#e0a800'],NOM=['Rouge','Bleu','Vert','Jaune'];
  function hasard(a){return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function cotes(P,b){var x=b%P.co,y=Math.floor(b/P.co),H=P.co*(P.li+1);return [b,b+P.co,H+y*(P.co+1)+x,H+y*(P.co+1)+x+1]}
  function voisins(P,e){var H=P.co*(P.li+1),x,y,l=[];if(e<H){x=e%P.co;y=Math.floor(e/P.co);if(y>0)l.push((y-1)*P.co+x);if(y<P.li)l.push(y*P.co+x)}else{e-=H;x=e%(P.co+1);y=Math.floor(e/(P.co+1));if(x>0)l.push(y*P.co+x-1);if(x<P.co)l.push(y*P.co+x)}return l}
  function neuf(r,g){r=r||{};var P={co:r.co||4,li:r.li||r.co||4,np:r.np||2,tour:r.prem||1,fin:null,coups:0,e:[],b:[],v:[],s:[0,0,0,0]},n,i,q=hasard(g||1);n=P.co*P.li;
    for(i=0;i<n;i++){P.b.push(0);P.v.push(1)}function tire(k,f){for(var e=0;k>0&&e<400;e++){var c=Math.floor(q()*n);if(P.b[c]||P.v[c]!==1)continue;f(c);k--}}
    tire(r.tr||0,function(c){P.b[c]=9});tire(r.or||0,function(c){P.v[c]=3});tire(r.pi||0,function(c){P.v[c]=-2});prepare(P);
    /* quelques traits déjà posés : les grandes grilles démarrent plus vite */
    for(i=0;i<(r.deja||0);i++){var l=sur(P);if(!l.length)break;P.e[l[Math.floor(q()*l.length)]]=8}return P}
  function prepare(P){P.vo=[];P.ct=[];var i,m=P.co*(P.li+1)+P.li*(P.co+1);for(i=0;i<P.b.length;i++)P.ct.push(cotes(P,i));for(i=0;i<m;i++){var l=voisins(P,i).filter(function(b){return P.b[b]!==9});P.vo.push(l);P.e.push(l.length?0:-1)}}
  function copie(P){return Object.assign({},P,{e:P.e.slice(),b:P.b.slice(),s:P.s.slice(),out:P.out?Object.assign({},P.out):null})}
  function coups(P){var l=[];if(!P.fin)for(var i=0;i<P.e.length;i++)if(!P.e[i])l.push(i);return l}
  function nb(P,b){var c=P.ct[b];return (P.e[c[0]]?1:0)+(P.e[c[1]]?1:0)+(P.e[c[2]]?1:0)+(P.e[c[3]]?1:0)}
  function suivant(P){for(var i=0;i<P.np;i++){P.tour=P.tour%P.np+1;if(!P.out||!P.out[P.tour])return}}
  function pose(P,m){var p=P.tour,ev={m:m,p:p,l:[],pris:0};P.e[m]=p;P.coups++;P.vo[m].forEach(function(b){if(!P.b[b]&&nb(P,b)===4){P.b[b]=p;P.s[p-1]+=P.v[b];ev.l.push(b);ev.pris++}});if(!ev.pris)suivant(P);if(P.b.every(function(v){return v}))finit(P);return ev}
  function finit(P){var m=null,w=0,i;for(i=0;i<P.np;i++){if(P.out&&P.out[i+1])continue;if(m===null||P.s[i]>m){m=P.s[i];w=i+1}else if(P.s[i]===m)w=0}P.fin={w:w}}
  function part(P,p){P.out=P.out||{};P.out[p]=1;var l=[],i;for(i=1;i<=P.np;i++)if(!P.out[i])l.push(i);if(l.length<2)P.fin={w:l[0]||0};else if(P.tour===p)suivant(P)}
  function sur(P){return coups(P).filter(function(e){return P.vo[e].every(function(b){return nb(P,b)<2})})}

  /* ---------- robots ---------- */
  /* exact : les traits libres sont numérotés, et on garde le meilleur écart possible pour chaque ensemble de traits restants */
  function exact(P){var l=coups(P),n=l.length,M=new Map(),bx=[],i;P.b.forEach(function(v,b){if(v)return;var m=0;P.ct[b].forEach(function(e){var k=l.indexOf(e);if(k>=0)m|=1<<k});bx.push([m,P.v[b]])});
    var par=l.map(function(e,k){return bx.filter(function(q){return q[0]&1<<k})});
    function f(r){if(!r)return 0;var c=M.get(r);if(c!==undefined)return c;var best=-1e9,k,v,j,a,g,t;for(k=0;k<n;k++)if(r&1<<k){t=r&~(1<<k);g=0;a=0;for(j=0;j<par[k].length;j++)if(!(par[k][j][0]&t)){g+=par[k][j][1];a=1}v=a?g+f(t):-f(t);if(v>best)best=v}M.set(r,best);return best}
    var tout=n>30?0:(1<<n)-1;return l.map(function(e,k){var t=tout&~(1<<k),g=0,a=0;par[k].forEach(function(q){if(!(q[0]&t)){g+=q[1];a=1}});return {m:e,v:a?g+f(t):-f(t)}})}
  /* ce que l'autre ramasse d'un coup si on joue le trait e */
  function donne(P,e){var C=copie(P),g=0,i,b,ok=true;C.e[e]=1;C.vo[e].forEach(function(b){if(!C.b[b]&&nb(C,b)===4)C.b[b]=1});while(ok){ok=false;for(i=0;i<C.b.length;i++)if(!C.b[i]&&nb(C,i)===3){b=C.ct[i].filter(function(x){return !C.e[x]})[0];C.e[b]=1;C.vo[b].forEach(function(q){if(!C.b[q]&&nb(C,q)===4){C.b[q]=1;g+=C.v[q]}});ok=true}}return g}
  function robot(P,f,q){q=q||Math.random;var l=U.mel(q,coups(P)),i,b,best,bs;if(l.length<2)return l[0];if(q()<.3-f*.4)return l[0];
    if(P.np<3&&l.length<=6+Math.round(f*9)&&f>.3){var x=exact(P);bs=Math.max.apply(null,x.map(function(o){return o.v}));x=x.filter(function(o){return o.v===bs});return x[Math.floor(q()*x.length)].m}
    var pr=l.filter(function(e){return P.vo[e].some(function(b){return !P.b[b]&&nb(P,b)===3})}).map(function(e){return [e,P.vo[e].reduce(function(s,b){return s+(!P.b[b]&&nb(P,b)===3?P.v[b]:0)},0)]}).sort(function(a,b){return b[1]-a[1]});
    if(pr.length&&pr[0][1]>0&&q()<.55+f)return pr[0][0];
    var s=l.filter(function(e){return P.vo[e].every(function(b){return P.b[b]||nb(P,b)<2})});if(s.length&&q()<.5+f){
      /* difficile et plus : il choisit le trait qui laisse un nombre pair de traits sûrs */
      if(f>.6&&s.length<10&&P.np<3)for(i=0;i<s.length;i++){var C=copie(P);C.e[s[i]]=1;if(sur(C).length%2===0)return s[i]}return s[0]}
    best=l[0];bs=1e9;l.forEach(function(e){var g=donne(P,e)+q()*(1-f)*4;if(pr.some(function(z){return z[0]===e}))g+=1.5;if(g<bs){bs=g;best=e}});return best}

  /* ---------- casse-têtes : la fin d'une partie, à gagner contre un robot qui ne se trompe pas ---------- */
  function ec(P){return P.s[P.tour-1]-P.s[2-P.tour]}
  function gagneAvec(P,m){var e=ec(P);return exact(P).some(function(o){return o.m===m&&o.v+e>0})}
  function force(P){var x=exact(P).sort(function(a,b){return b.v-a.v});return x.length&&x[0].v+ec(P)>0?x[0].m:-1}
  function resiste(P){return exact(P).sort(function(a,b){return b.v-a.v})[0].m}
  /* position : colonnes, lignes, puis les traits (0, 1, 2) et les carrés (0, 1, 2) */
  function lit(s){var P={co:+s[0],li:+s[1],np:2,tour:1,fin:null,coups:0,e:[],b:[],v:[],s:[0,0,0,0]},n=P.co*P.li,i,q=s.split('/');for(i=0;i<n;i++){P.b.push(+q[2][i]);P.v.push(1)}prepare(P);P.e=q[1].split('').map(Number);P.b.forEach(function(v){if(v)P.s[v-1]++});return P}

  /* ---------- dessin ---------- */
  function pion(g,p,x,y,r){box(g,x-r*.9,y-r*.9,r*1.8,r*1.8,r*.28,COL[p-1]);g.strokeStyle='#fff';g.lineWidth=r*.24;g.lineCap='round';g.lineJoin='round';g.beginPath();var q=r*.38;if(p===1){g.moveTo(x-q,y-q);g.lineTo(x+q,y+q);g.moveTo(x+q,y-q);g.lineTo(x-q,y+q)}else if(p===2)g.arc(x,y,q*1.1,0,6.29);else if(p===3){g.moveTo(x,y-q);g.lineTo(x+q*1.1,y+q*.8);g.lineTo(x-q*1.1,y+q*.8);g.closePath()}else{g.moveTo(x-q,y);g.lineTo(x+q,y);g.moveTo(x,y-q);g.lineTo(x,y+q)}g.stroke()}
  function bouts(P,L,e){var H=P.co*(P.li+1),x,y;if(e<H){x=e%P.co;y=Math.floor(e/P.co);return [L.x+x*L.cs,L.y+y*L.cs,L.x+(x+1)*L.cs,L.y+y*L.cs]}e-=H;x=e%(P.co+1);y=Math.floor(e/(P.co+1));return [L.x+x*L.cs,L.y+y*L.cs,L.x+x*L.cs,L.y+(y+1)*L.cs]}
  function trait(g,a,k,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[0]+(a[2]-a[0])*k,a[1]+(a[3]-a[1])*k);g.stroke()}
  function crane(g,x,y,r){g.fillStyle='#141210';circ(g,x,y-r*.15,r*.72,'#141210');box(g,x-r*.42,y+r*.3,r*.84,r*.5,r*.12,'#141210');circ(g,x-r*.28,y-r*.12,r*.19,'#f1ece2');circ(g,x+r*.28,y-r*.12,r*.19,'#f1ece2')}
  function dessine(g,P,L,o){var cs=L.cs,ev=o.ev,i,x,y,m=cs*.34,w=Math.max(6,cs*.1);box(g,L.x-m,L.y-m+6,L.w+2*m,L.h+2*m,18,'rgba(0,0,0,.2)');box(g,L.x-m,L.y-m,L.w+2*m,L.h+2*m,18,'#f1ece2');
    for(i=0;i<P.b.length;i++){x=L.x+i%P.co*cs;y=L.y+Math.floor(i/P.co)*cs;var v=P.b[i],X=x+cs/2,Y=y+cs/2;if(v===9){box(g,x+cs*.13,y+cs*.13,cs*.74,cs*.74,cs*.1,'#ddd5c6');continue}
      var n=ev?ev.l.indexOf(i):-1,k=n<0?1:cl(o.k*1.7-.6-n*.12);if(v&&k>0){var z=cs*.5*U.bo(k),sa=o.fin&&o.fin.w===v&&o.tf>=0?Math.sin(cl(o.tf*2.2-(i%P.co+Math.floor(i/P.co))*.1)*Math.PI)*cs*.1:0;box(g,X-z,Y-z-sa,z*2,z*2,cs*.06,COL[v-1]);if(k>.7&&P.v[i]===1){g.save();g.globalAlpha=.9;g.translate(X,Y-sa);g.beginPath();g.restore();signe(g,v,X,Y-sa,cs*.3);g.globalAlpha=1}}
      if(P.v[i]>1)Q.etoile(g,X,Y,cs*.26,v?'#fff':'#e0a800');else if(P.v[i]<0)crane(g,X,Y,cs*.26)}
    var libre=o.mien||o.nu;for(i=0;i<P.e.length;i++){var e=P.e[i],a=bouts(P,L,i);if(e<0)continue;if(!e){trait(g,a,1,'#ddd5c6',Math.max(2,cs*.03));continue}var c=e===8?'#8a8378':COL[e-1];if(ev&&ev.m===i)trait(g,a,eo(o.k*1.8),c,w);else trait(g,a,1,c,w)}
    if(o.vis>=0&&P.e[o.vis]===0){g.globalAlpha=o.kb?.75:.45;trait(g,bouts(P,L,o.vis),1,COL[P.tour-1],w);g.globalAlpha=1}
    if(o.indice>=0&&!P.e[o.indice]){g.globalAlpha=.5+.4*Math.sin(o.t*5);trait(g,bouts(P,L,o.indice),1,'#1f9d5a',w);g.globalAlpha=1}
    if(o.rate){g.globalAlpha=1-cl(o.rate.t/.6);trait(g,bouts(P,L,o.rate.m),1,'#8a8378',w);g.globalAlpha=1}
    if(o.der>=0&&P.e[o.der]>0&&!o.fin){a=bouts(P,L,o.der);trait(g,a,1,'rgba(255,255,255,.75)',w*.3)}
    for(y=0;y<=P.li;y++)for(x=0;x<=P.co;x++)circ(g,L.x+x*cs,L.y+y*cs,Math.max(6,cs*.085),'#141210')}
  function signe(g,p,x,y,r){g.strokeStyle='rgba(255,255,255,.92)';g.lineWidth=r*.28;g.lineCap='round';g.lineJoin='round';g.beginPath();var q=r*.6;if(p===1){g.moveTo(x-q,y-q);g.lineTo(x+q,y+q);g.moveTo(x+q,y-q);g.lineTo(x-q,y+q)}else if(p===2)g.arc(x,y,q*1.1,0,6.29);else if(p===3){g.moveTo(x,y-q);g.lineTo(x+q*1.1,y+q*.8);g.lineTo(x-q*1.1,y+q*.8);g.closePath()}else{g.moveTo(x-q,y);g.lineTo(x+q,y);g.moveTo(x,y-q);g.lineTo(x,y+q)}g.stroke()}
  function vise(P,L,x,y){var b=-1,bd=L.cs*.5,i,a,e;for(i=0;i<P.e.length;i++){if(P.e[i]<0)continue;a=bouts(P,L,i);var mx=(a[0]+a[2])/2,my=(a[1]+a[3])/2;e=Math.abs(x-mx)+Math.abs(y-my);if(e<bd){bd=e;b=i}}return b}
  /* clavier : on passe au trait libre le plus proche dans la direction de la flèche */
  function touche(P,s,dx,dy){var L={x:0,y:0,cs:2},l=coups(P),b=-1,bs=1e9;if(!l.length)return;if(s.cur<0||P.e[s.cur]<0){s.cur=l[Math.floor(l.length/2)];return}var a=bouts(P,L,s.cur),X=a[0]+a[2],Y=a[1]+a[3];l.forEach(function(e){if(e===s.cur)return;var c=bouts(P,L,e),u=c[0]+c[2]-X,v=c[1]+c[3]-Y,av=u*dx+v*dy,co=Math.abs(u*dy)+Math.abs(v*dx);if(av<=0)return;var t=av+co*2.2;if(t<bs){bs=t;b=e}});if(b>=0)s.cur=b}

  /* ---------- règles ---------- */
  var SV=PP_PLATEAU.SV,JEU={bot:{co:5},grand:{co:7,li:5,deja:8},b3:{co:6,li:5,np:3},duo:{co:5,potes:1},t3:{co:6,li:5,np:3,potes:1},t4:{co:6,li:5,np:4,potes:1},or:{co:5,or:5},pi:{co:5,pi:6},eclair:{co:5,sec:5}};
  function regleT(r){return r.np>2?'Deux robots en même temps : prends le plus de carrés':(r.pi&&r.or?'Une étoile vaut 3 points, une tête de mort en retire 2':r.or?'Un carré avec une étoile vaut 3 points':r.pi?'Un carré avec une tête de mort te retire 2 points':'Ferme un carré pour le prendre et rejouer')+(r.sec?', en '+r.sec+' secondes':'')}
  function nomT(r){return r.np>2?'Trois couleurs':r.or&&r.pi?'Étoiles et pièges':r.or?'Les étoiles':r.pi?'Les pièges':r.sec?'Éclair':r.tr?'Les trous':r.co>5?'La grande grille':r.co<4?'La petite grille':'Un match'}
  PP_PLATEAU({id:'mjpoints',nom:'Points et carrés',px:'pc',dif:PP_PLATEAU.DIF,col:COL,clair:[0,0,0,1],noms:NOM,npm:2,maxj:4,CT:PP_PLATEAU.CT.pc,niv:[['t5','t7'],['t7','t9'],['t11'],['t13']],
    mondes:[{n:'La cour',c:'#2c8f56',s:'foret',t:'Une petite grille de 3 sur 3',r:{co:3},k:['t5','t5','t5','t7']},
      {n:'Le quartier',c:'#b8690c',s:'ville',t:'Nouveau : une grille de 4 sur 4',r:{co:4},k:['t5','t7','t7','t7']},
      {n:'Le large',c:'#1c7f96',s:'mer',t:'Nouveau : des trous dans la grille',r:{co:5,li:4,tr:4},k:['t7','t7','t9','t7']},
      {n:'Le trésor',c:'#5b3f8f',s:'chateau',t:'Nouveau : les étoiles valent 3 points',r:{co:4,or:4},k:['t9','t7','t9','t9']},
      {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : 5 secondes pour jouer',r:{co:5,li:4,sec:5},k:['t9','t9','t9','t11']},
      {n:'Le canyon',c:'#b5562b',s:'desert',t:'Nouveau : les têtes de mort retirent 2 points',r:{co:5,li:4,pi:5},k:['t9','t11','t9','t11']},
      {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : une grande grille de 5 sur 5',r:{co:5},k:['t11','t11','t11','t11']},
      {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : deux robots en même temps',r:{co:5,np:3},k:['t11','t13','t11','t11']},
      {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : une grille géante, déjà commencée',r:{co:7,li:5,deja:10},k:['t13','t11','t13','t13']},
      {n:'Le sommet',c:'#4d5a6b',s:'neige',t:'Toutes les règles, contre les plus forts',r:null,k:['t13','t13','t13','t13']}],
    fin6:[{co:5,or:4,pi:4},{co:5,tr:4,sec:5},{co:6,li:5,or:6,deja:6},{co:5,pi:6,sec:6},{co:5,or:3,pi:3},{co:7,li:5,or:5,pi:4,deja:10}],
    neuf:neuf,copie:copie,coups:coups,pose:pose,part:part,robot:robot,force:force,tient:gagneAvec,resiste:resiste,lit:lit,pion:pion,points:function(P){return P.s},touche:touche,vise:vise,motif:PP_PLATEAU.fond,regleT:regleT,nomT:nomT,dessine:dessine,
    place:function(P,W,H,nu){var v=H>W,L=PP_PLATEAU.cadre(P.co+.7,P.li+.7,W,H,nu),cs=L.cs;return {x:L.x+cs*.35,y:L.y+cs*.35,w:cs*P.co,h:cs*P.li,cs:cs,bas:L.bas}},
    clavier:function(P,s){if(s.cur<0||P.e[s.cur])touche(P,s,1,0);return s.cur},duree:function(ev){return ev.pris?.5:.24},
    nonT:function(){return 'Ce trait est déjà posé'},casseT:function(){return 'Gagne la fin de la partie, le robot joue parfaitement'},
    juge:function(L,n){var r=L.r,t=(r.co*(r.li||r.co)-(r.tr||0)+(r.or||0)*2-(r.pi||0)*2)/((r.np||2)-.6);L.l2=Math.max(2,Math.round(t*.26*(1-n/300)));L.l3=Math.max(L.l2+1,Math.round(t*.55*(1-n/300)));L.but=r.np>2?'Marque plus de points que les robots':'Marque plus de points que le robot';L.e=['Gagne la partie','Gagne avec '+L.l2+' points d\'écart','Gagne avec '+L.l3+' points d\'écart']},
    etoiles:function(s,L){if(s.P.fin.w!==1)return 0;var e=marge(s.P);return e>=L.l3?3:e>=L.l2?2:1},enCours:function(s,L){var e=marge(s.P);return e>=L.l3?3:e>=L.l2?2:e>0?1:0},
    bilan:function(s){return [[s.P.s.slice(0,s.P.np).join(' – '),'points']]},conseil:'Ne pose pas le 3e côté d\'un carré, l\'autre le fermera',
    touches:'Clique ou touche entre deux points · clavier : <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> puis <kbd>Espace</kbd>',
    JEU:JEU,NMI:{or:'Les étoiles',pi:'Les pièges',eclair:'Éclair',casse:'Fins de partie'},fondMini:{or:3,pi:5,eclair:4},demo:[{co:6,li:5,np:3},{co:5},{co:5,or:5}],avance:14,
    cartes:[{k:'bot',n:'Contre le robot',d:'Une grille de 5 sur 5',ico:Q.ICO.bot},{k:'grand',n:'Grande grille',d:'35 carrés contre le robot',ico:'<svg class="ic-pc" viewBox="0 0 32 28" aria-hidden="true"><path class="s l" d="M7 5h18"/><path class="s l" style="--i:1" d="M25 5v18"/><path class="s l" style="--i:2" d="M25 23H7"/><path class="s l" style="--i:3" d="M7 23V5"/><circle cx="7" cy="5" r="3"/><circle cx="25" cy="5" r="3"/><circle cx="7" cy="23" r="3"/><circle cx="25" cy="23" r="3"/></svg>'},{k:'b3',n:'Contre 2 robots',d:'Trois couleurs, 30 carrés',ico:'<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true"><circle cx="8" cy="20" r="6"/><circle cx="24" cy="20" r="6" style="--i:1"/><circle cx="16" cy="7" r="6" style="--i:2"/></svg>'},
      {k:'duo',n:'2 joueurs',d:'Même écran, chacun son tour',ico:Q.ICO.duo},{k:'t3',n:'3 joueurs',d:'Même écran, 30 carrés',ico:Q.ICO.duo},{k:'t4',n:'4 joueurs',d:'Même écran, 30 carrés',ico:Q.ICO.duo}],
    minis:[{k:'casse',n:'Fins de partie',d:'Quelques traits, et un seul bon début'},{k:'or',n:'Les étoiles',d:'5 carrés valent 3 points'},{k:'pi',n:'Les pièges',d:'Les têtes de mort retirent 2 points'},{k:'eclair',n:'Éclair',d:'5 secondes pour jouer chaque coup'}],
    MOD:{normal:['Classique','Une grille de 5 sur 5, plus grande à 3 ou 4',SV+'<path class="s a" d="M18 5h28M18 29V5"/><path class="s c" d="M46 5v24H18"/></svg>',{co:5}],or:['Les étoiles','Les carrés avec une étoile valent 3 points',SV+'<path class="b d" d="M32 2l4.500 9.500 10 1.500-7.300 7 1.800 10.200L32 25.300l-9 4.900 1.800-10.200-7.300-7 10-1.500z"/></svg>',{co:5,or:5}],pi:['Les pièges','Les têtes de mort retirent 2 points',SV+'<rect class="a" x="18" y="3" width="28" height="28" rx="4"/><path class="w" d="M25 15h14v4H25z"/></svg>',{co:5,pi:6}],course:['Course','Les mêmes fins de partie pour tous, jusqu\'à 8',SV+'<path class="a" d="M4 6h26v8H4z"/><path class="c" d="M4 20h44v8H4z"/></svg>',{course:1}]},
    grand:function(){return {co:6,li:5}},course:function(q,dif){var l=[];[['t5','t7'],['t7','t9'],['t9','t11'],['t13']][dif].forEach(function(k){PP_PLATEAU.CT.pc[k].forEach(function(p){l.push({p:p,k:k})})});return U.mel(q,l).slice(0,5)},
    regle:'<p>Chacun son tour, trace un trait entre deux points voisins. Celui qui ferme un carré le prend et rejoue. Celui qui a le plus de points à la fin gagne. Évite de poser le troisième côté d\'un carré : l\'autre n\'aurait plus qu\'à le fermer.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Points et carrés. On joue de 2 à 4, ou jusqu\'à 8 en course.</p>'});
  function marge(P){var m=Math.max.apply(null,P.s.slice(1,P.np));return P.s[0]-m}
})();

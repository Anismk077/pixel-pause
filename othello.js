/* Pixel Pause — Othello (refait le 31/12/2026). Déroulé, menu, casse-têtes et salon : plateaux.js.
   P : co × li cases, b[case] = 0 vide, 1 à 4 joueur, 9 trou ; or[case] = 1 case dorée (3 points) ; env = à l'envers (le moins de pions gagne).
   Un coup = la case. Un joueur sans coup possible passe son tour ; la partie finit quand plus personne ne peut jouer. */
(function(){
  'use strict';
  var Q=PP_GRILLES,U=PP_REFLEX.u,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,COL=['#1b1815','#f1ece2','#e2361b','#2f7fe0'],NOM=['Noir','Blanc','Rouge','Bleu'],D8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],POI={};
  function hasard(a){return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function neuf(r,g){r=r||{};var co=r.co||8,P={co:co,li:co,np:r.np||2,env:!!r.env,b:[],or:null,tour:r.prem||1,fin:null,coups:0},i,n=co*co,q=hasard(g||1),m=co/2-1;
    for(i=0;i<n;i++)P.b.push(0);var D=P.np<3?[2,1,1,2]:P.np===3?[1,2,3,1]:[1,2,3,4];P.b[m*co+m]=D[0];P.b[m*co+m+1]=D[1];P.b[(m+1)*co+m]=D[2];P.b[(m+1)*co+m+1]=D[3];
    if(r.coin)[0,co-1,n-co,n-1].forEach(function(c){P.b[c]=9});
    /* trous et cases dorées par paires opposées : le plateau reste juste pour tous */
    function paires(k,f){for(var e=0;k>0&&e<500;e++){var c=Math.floor(q()*n),x=c%co,y=Math.floor(c/co);if(Math.abs(x-m-.5)<1.6&&Math.abs(y-m-.5)<1.6||P.b[c]||P.or&&P.or[c])continue;f(c);f(n-1-c);k-=2}}
    if(r.tr)paires(r.tr,function(c){P.b[c]=9});if(r.or){P.or=[];for(i=0;i<n;i++)P.or.push(0);paires(r.or,function(c){P.or[c]=1})}
    if(!coups(P).length)suivant(P);return P}
  function copie(P){return Object.assign({},P,{b:P.b.slice(),out:P.out?Object.assign({},P.out):null})}
  /* les pions retournés si p joue en c */
  function prises(P,c,p){var b=P.b,co=P.co,li=P.li;if(b[c])return [];var x0=c%co,y0=(c-x0)/co,r=[],i,x,y,k,v;for(i=0;i<8;i++){x=x0+D8[i][0];y=y0+D8[i][1];k=r.length;while(x>=0&&x<co&&y>=0&&y<li){v=b[y*co+x];if(!v||v===9){r.length=k;break}if(v===p)break;r.push(y*co+x);x+=D8[i][0];y+=D8[i][1]}if(x<0||x>=co||y<0||y>=li)r.length=k}return r}
  function peut(P,p){for(var c=0;c<P.b.length;c++)if(!P.b[c]&&prises(P,c,p).length)return true;return false}
  function coups(P,p){var l=[],c;if(P.fin)return l;p=p||P.tour;for(c=0;c<P.b.length;c++)if(!P.b[c]&&prises(P,c,p).length)l.push(c);return l}
  function points(P){var s=[0,0,0,0],i,v;for(i=0;i<P.b.length;i++){v=P.b[i];if(v&&v<9)s[v-1]+=P.or&&P.or[i]?3:1}return s}
  function suivant(P){var l=[],i;for(i=0;i<P.np;i++){P.tour=P.tour%P.np+1;if(P.out&&P.out[P.tour])continue;if(peut(P,P.tour))return l;l.push(P.tour)}finit(P);return []}
  function finit(P){var s=points(P),m=null,w=0,i;for(i=0;i<P.np;i++){if(P.out&&P.out[i+1])continue;var v=P.env?-s[i]:s[i];if(m===null||v>m){m=v;w=i+1}else if(v===m)w=0}P.fin={w:w}}
  function pose(P,m){var p=P.tour,l=prises(P,m,p),ev={m:m,p:p,l:l.map(function(c){return [c,P.b[c]]}),pris:l.length};P.b[m]=p;l.forEach(function(c){P.b[c]=p});P.coups++;ev.passe=suivant(P);return ev}
  function defait(P,ev){P.b[ev.m]=0;ev.l.forEach(function(q){P.b[q[0]]=q[1]});P.tour=ev.p;P.coups--;P.fin=null}
  function part(P,p){P.out=P.out||{};P.out[p]=1;var l=[],i;for(i=1;i<=P.np;i++)if(!P.out[i])l.push(i);if(l.length<2)P.fin={w:l[0]||0};else if(P.tour===p)suivant(P)}

  /* ---------- robots ---------- */
  /* ce que vaut chaque case : les coins et les bords ne se reprennent pas, les cases à côté d'un coin libre le donnent */
  function poids(P){var k=P.co+(P.b[0]===9?'c':'')+(P.or?P.or.join(''):'');if(POI[k])return POI[k];var co=P.co,w=[],x,y;for(y=0;y<co;y++)for(x=0;x<co;x++){var a=Math.min(x,co-1-x),b=Math.min(y,co-1-y),v=!a&&!b?110:!a||!b?(a+b===1?-22:9):a===1&&b===1?-45:a===1||b===1?-4:1;if(P.b[0]===9&&a<2&&b<2)v=a+b===1?45:-8;if(P.or&&P.or[y*co+x])v+=14;w.push(v)}return POI[k]=w}
  var NO=0;
  function note(P,p){var w=poids(P),s=0,i,v;for(i=0;i<w.length;i++){v=P.b[i];if(v&&v<9)s+=v===p?w[i]:-w[i]}s+=(coups(P,p).length-coups(P,3-p).length)*7;return P.env?-s*.8:s}
  function ecart(P,p){var s=points(P),v=s[p-1]-s[2-p];return P.env?-v:v}
  function nega(P,d,a,b){if(P.fin)return ecart(P,P.tour)*1000;if(--NO<0)return 0;if(!d)return note(P,P.tour);var l=coups(P),w=poids(P),p=P.tour,i,ev,v;l.sort(function(x,y){return P.env?w[x]-w[y]:w[y]-w[x]});for(i=0;i<l.length;i++){ev=pose(P,l[i]);v=P.fin?ecart(P,p)*1000:P.tour===p?nega(P,d-1,a,b):-nega(P,d-1,-b,-a);defait(P,ev);if(v>a)a=v;if(a>=b)break}return a}
  function vides(P){var n=0;P.b.forEach(function(v){if(!v)n++});return n}
  function robot(P,f,q){q=q||Math.random;var l=U.mel(q,coups(P)),p=P.tour,w=poids(P),i,best=l[0],bs=-1e9;if(l.length<2)return best;if(q()<.55-f*.75)return best;
    if(P.np>2){l.forEach(function(m){var ev=pose(P,m),t=q()*20*(1.2-f),s=points(P)[p-1];t+=(P.env?-1:1)*(w[m]+s*(vides(P)<10?6:1.2));defait(P,ev);if(t>bs){bs=t;best=m}});return best}
    var e=vides(P),dm=e<=8&&f>.6?12:1+Math.round(f*3.4),d,flou=60*Math.pow(1-Math.min(1,f),2),br=l.map(function(){return q()*flou});NO=e<=8?20000:Math.round(170000/P.co/P.co);
    for(d=dm>5?dm:1;d<=dm;d++){var s0=-1e9,b0=l[0];for(i=0;i<l.length;i++){var ev=pose(P,l[i]),v=(P.fin?ecart(P,p)*1000:P.tour===p?nega(P,d-1,-1e9,1e9):-nega(P,d-1,-1e9,1e9))+br[i];defait(P,ev);if(NO<0)break;if(v>s0){s0=v;b0=l[i]}}if(NO<0){if(d>5&&dm===d){best=b0}break}best=b0}return best}

  /* ---------- casse-têtes : la fin d'une partie, à gagner contre un robot qui ne se trompe pas ---------- */
  function exact(P,a,b){if(P.fin)return ecart(P,P.tour);var l=coups(P),p=P.tour,i,ev,v;for(i=0;i<l.length;i++){ev=pose(P,l[i]);v=P.fin?ecart(P,p):P.tour===p?exact(P,a,b):-exact(P,-b,-a);defait(P,ev);if(v>a)a=v;if(a>=b)break}return a}
  function vaut(P,m){var p=P.tour,ev=pose(P,m),v=P.fin?ecart(P,p):P.tour===p?exact(P,-200,200):-exact(P,-200,200);defait(P,ev);return v}
  function gagneAvec(P,m){var p=P.tour,ev=pose(P,m),v=P.fin?ecart(P,p):P.tour===p?exact(P,0,1):-exact(P,-1,0);defait(P,ev);return v>0}
  function force(P){var l=coups(P),i;for(i=0;i<l.length;i++)if(gagneAvec(P,l[i]))return l[i];return -1}
  function resiste(P){var l=coups(P),i,bm=l[0],bv=-1e9;for(i=0;i<l.length;i++){var v=vaut(P,l[i]);if(v>bv){bv=v;bm=l[i]}}return bm}
  function lit(s){var co=Math.sqrt(s.length),P={co:co,li:co,np:2,env:false,or:null,b:s.split('').map(Number),tour:1,fin:null,coups:0};return P}

  /* ---------- dessin ---------- */
  function pion(g,p,x,y,r){circ(g,x,y+r*.09,r,Q.nuance(COL[p-1],p===1?.2:-.28));circ(g,x,y-r*.04,r*.96,COL[p-1]);ring(g,x,y-r*.04,r*.66,Q.nuance(COL[p-1],p===1?.16:-.14),r*.09);if(p===1)ring(g,x,y,r*.98,'rgba(255,255,255,.28)',Math.max(1,r*.06))}
  function dessine(g,P,L,o){var cs=L.cs,co=P.co,ev=o.ev,i,x,y,v,fl={},R=cs*.4,ici=o.mien?coups(P):[];
    box(g,L.x-14,L.y-8,L.w+28,L.h+26,16,'rgba(0,0,0,.2)');box(g,L.x-14,L.y-14,L.w+28,L.h+28,16,'#1b1815');
    /* les pions se retournent l'un après l'autre, du plus proche au plus loin */
    if(ev){var mx=ev.m%co,my=Math.floor(ev.m/co),dm=1;ev.l.forEach(function(q){dm=Math.max(dm,Math.max(Math.abs(q[0]%co-mx),Math.abs(Math.floor(q[0]/co)-my)))});ev.l.forEach(function(q){var dd=Math.max(Math.abs(q[0]%co-mx),Math.abs(Math.floor(q[0]/co)-my));fl[q[0]]=[q[1],cl(o.k*(1+dm*.22)*1.35-dd*.22-.12)]})}
    for(i=0;i<P.b.length;i++){x=L.x+i%co*cs;y=L.y+Math.floor(i/co)*cs;v=P.b[i];if(v===9)continue;var X=x+cs/2,Y=y+cs/2;
      box(g,x+1.5,y+1.5,cs-3,cs-3,cs*.09,P.or&&P.or[i]?'#c98a00':(i%co+Math.floor(i/co))%2?'#23804c':'#288d55');if(P.or&&P.or[i]&&!v)Q.etoile(g,X,Y,cs*.26,'#f3c623');
      if(v){var F=fl[i];if(F){var k=F[1],s=Math.abs(1-2*k);g.save();g.translate(X,Y-Math.sin(k*Math.PI)*cs*.12);g.scale(Math.max(.05,s),1);pion(g,k<.5?F[0]:v,0,0,R);g.restore()}
        else if(ev&&ev.m===i){var e=U.bo(o.k*2.2);U.at(g,X,Y,Math.max(.01,e),function(){pion(g,v,0,0,R)})}else pion(g,v,X,Y,R);
        if(P.or&&P.or[i])Q.etoile(g,X,Y-R*.05,cs*.17,'#f3c623');else if(o.der===i&&!o.fin)circ(g,X,Y-R*.04,cs*.07,'#e2361b')}
      else if(ici.indexOf(i)>=0){if(o.vis===i){g.globalAlpha=.5;pion(g,P.tour,X,Y,R);g.globalAlpha=1}else circ(g,X,Y,cs*.1,P.tour===1?'rgba(20,18,16,.45)':P.tour===2?'rgba(255,255,255,.6)':COL[P.tour-1])}
      if(o.kb&&o.vis===i){U.rr(g,x+3,y+3,cs-6,cs-6,cs*.09);g.strokeStyle='#fff';g.lineWidth=3;g.stroke()}
      if(o.indice===i)ring(g,X,Y,R*(.9+.1*Math.sin(o.t*5)),'#f3c623',cs*.08);
      if(o.rate&&o.rate.m===i){g.globalAlpha=1-cl(o.rate.t/.6);pion(g,1,X+Math.sin(o.rate.t*40)*cs*.05,Y,R);g.globalAlpha=1}}
    if(o.mien&&o.vis>=0&&ici.indexOf(o.vis)>=0)prises(P,o.vis,P.tour).forEach(function(c){ring(g,L.x+(c%co+.5)*cs,L.y+(Math.floor(c/co)+.5)*cs,R*.98,'#f3c623',cs*.05)});
    /* fin : les pions du gagnant sautent */
    if(o.fin&&o.fin.w&&o.tf>=0&&o.tf<1.2)for(i=0;i<P.b.length;i++)if(P.b[i]===o.fin.w){var z=cl(o.tf*2.4-(i%co+Math.floor(i/co))*.06);if(z>0&&z<1){X=L.x+(i%co+.5)*cs;Y=L.y+(Math.floor(i/co)+.5)*cs;pion(g,P.b[i],X,Y-Math.sin(z*Math.PI)*cs*.2,R)}}}
  function touche(P,s,dx,dy){if(s.cur<0)s.cur=coups(P)[0]||0;else{var x=Math.max(0,Math.min(P.co-1,s.cur%P.co+dx)),y=Math.max(0,Math.min(P.li-1,Math.floor(s.cur/P.co)+dy));s.cur=y*P.co+x}}

  /* ---------- règles ---------- */
  var SV=PP_PLATEAU.SV,JEU={bot:{},petit:{co:6},b3:{np:4},duo:{potes:1},t3:{np:3,potes:1},t4:{np:4,potes:1},env:{co:6,env:1},or:{or:10},eclair:{co:6,sec:5}};
  function regleT(r){return r.np>2?'Trois robots en même temps : garde le plus de pions':(r.env?'Tout est à l\'envers : celui qui a le moins de pions gagne':r.or?'Un pion sur une case dorée vaut 3 points':r.coin?'Il n\'y a plus de coins : tiens les bords':r.tr?'Les trous arrêtent les lignes':'Encadre les pions de l\'autre pour les retourner')+(r.sec?', en '+r.sec+' secondes':'')}
  function nomT(r){return r.np>2?'Quatre couleurs':r.env?'À l\'envers':r.or?'Cases dorées':r.sec?'Éclair':r.coin?'Sans coins':r.tr?'Les trous':r.co>8?'Le grand plateau':r.co===6?'Le petit plateau':'Un match'}
  PP_PLATEAU({id:'mjothello',nom:'Othello',px:'ot',dif:PP_PLATEAU.DIF,col:COL,colT:['#bdb4a5','#fff','#e2361b','#5aa0f0'],clair:[0,1,0,0],noms:NOM,npm:2,maxj:4,CT:PP_PLATEAU.CT.ot,niv:[['f3','f4'],['f5','f4'],['f6','f7'],['f8','f7']],
    mondes:[{n:'La cour',c:'#b8690c',s:'foret',t:'Un petit plateau de 6 sur 6',r:{co:6},k:['f3','f3','f4','f4']},
      {n:'Le quartier',c:'#8a4b2a',s:'ville',t:'Nouveau : le grand jeu, 8 sur 8',r:{},k:['f4','f4','f5','f4']},
      {n:'Le large',c:'#1c5f96',s:'mer',t:'Nouveau : des trous arrêtent les lignes',r:{tr:6},k:['f5','f4','f5','f5']},
      {n:'Le canyon',c:'#b5562b',s:'desert',t:'Nouveau : plus de coins',r:{coin:1},k:['f5','f5','f5','f6']},
      {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : 5 secondes pour jouer',r:{co:6,sec:5},k:['f5','f6','f5','f6']},
      {n:'Le trésor',c:'#7a5a1e',s:'chateau',t:'Nouveau : les cases dorées valent 3 points',r:{or:10},k:['f6','f6','f6','f6']},
      {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : à l\'envers, le moins de pions gagne',r:{co:6,env:1},k:['f6','f7','f6','f7']},
      {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : un plateau géant, 10 sur 10',r:{co:10},k:['f7','f7','f7','f7']},
      {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : trois robots en même temps',r:{np:4},k:['f7','f8','f7','f8']},
      {n:'Le sommet',c:'#4d5a6b',s:'neige',t:'Toutes les règles, contre les plus forts',r:null,k:['f8','f8','f8','f8']}],
    fin6:[{or:10,sec:6},{env:1},{tr:8,coin:1},{co:10,or:14},{coin:1,or:8},{}],
    neuf:neuf,copie:copie,coups:coups,pose:pose,part:part,robot:robot,force:force,tient:gagneAvec,resiste:resiste,lit:lit,pion:pion,points:points,touche:touche,motif:PP_PLATEAU.fond,regleT:regleT,nomT:nomT,
    place:function(P,W,H,nu){return PP_PLATEAU.cadre(P.co,P.li,W,H,nu)},
    vise:function(P,L,x,y){var c=Math.floor((x-L.x)/L.cs),r=Math.floor((y-L.y)/L.cs);return c<0||r<0||c>=P.co||r>=P.li?-1:r*P.co+c},
    clavier:function(P,s){if(s.cur<0)s.cur=coups(P)[0]||0;return s.cur},duree:function(ev){return .38+Math.min(5,ev.pris)*.05},dessine:dessine,
    nonT:function(P,m){return P.b[m]?'Cette case est prise':'Ici, tu ne retournes aucun pion'},casseT:function(){return 'Gagne la fin de la partie, le robot joue parfaitement'},
    juge:function(L,n){var r=L.r,k=Math.pow(r.co||8,2)*(1-n/240);L.f=Math.max(0,L.f-.04);L.l2=Math.round(k*(r.np>2?.06:.14));L.l3=Math.round(k*(r.np>2?.14:.3));L.but=r.env?'Finis avec moins de pions que le robot':r.np>2?'Finis avec le plus de pions':'Finis avec plus de '+(r.or?'points':'pions')+' que le robot';
      var u=r.or?' points':' pions';L.e=['Gagne la partie','Gagne avec '+L.l2+u+' d\'écart','Gagne avec '+L.l3+u+' d\'écart']},
    etoiles:function(s,L){if(s.P.fin.w!==1)return 0;var e=marge(s.P);return e>=L.l3?3:e>=L.l2?2:1},enCours:function(s,L){var e=marge(s.P);return e>=L.l3?3:e>=L.l2?2:e>0?1:0},
    bilan:function(s){var p=points(s.P).slice(0,s.P.np);return [[p.join(' – '),s.P.or?'points':'pions']]},conseil:'Prends les coins, et ne joue pas juste à côté',
    touches:'Clique ou touche une case marquée d\'un point · clavier : <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> puis <kbd>Espace</kbd>',
    JEU:JEU,NMI:{env:'À l\'envers',or:'Cases dorées',eclair:'Éclair',casse:'Fins de partie'},fondMini:{env:6,or:5,eclair:4},demo:[{np:4},{},{or:10}],avance:12,
    cartes:[{k:'bot',n:'Contre le robot',d:'Le vrai Othello, 8 sur 8',ico:Q.ICO.bot},{k:'petit',n:'Partie courte',d:'Contre le robot, 6 sur 6',ico:'<svg class="ic-ot" viewBox="0 0 32 28" aria-hidden="true"><circle cx="9" cy="14" r="7"/><circle class="n" cx="23" cy="14" r="7"/></svg>'},{k:'b3',n:'Contre 3 robots',d:'Quatre couleurs sur le même plateau',ico:'<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true"><circle cx="9" cy="7" r="6"/><circle cx="23" cy="7" r="6" style="--i:1"/><circle cx="9" cy="21" r="6" style="--i:2"/><circle cx="23" cy="21" r="6" style="--i:3"/></svg>'},
      {k:'duo',n:'2 joueurs',d:'Même écran, chacun son tour',ico:Q.ICO.duo},{k:'t3',n:'3 joueurs',d:'Même écran, trois couleurs',ico:Q.ICO.duo},{k:'t4',n:'4 joueurs',d:'Même écran, quatre couleurs',ico:Q.ICO.duo}],
    minis:[{k:'casse',n:'Fins de partie',d:'Quelques cases vides, un seul bon coup'},{k:'env',n:'À l\'envers',d:'Le moins de pions gagne'},{k:'or',n:'Cases dorées',d:'Elles valent 3 points chacune'},{k:'eclair',n:'Éclair',d:'5 secondes pour jouer chaque coup'}],
    MOD:{normal:['Classique','Le vrai Othello, de 2 à 4 couleurs',SV+'<circle class="k" cx="16" cy="17" r="13"/><circle class="w" cx="48" cy="17" r="13"/></svg>',{}],env:['À l\'envers','Celui qui a le moins de pions gagne',SV+'<circle class="w" cx="12" cy="17" r="9"/><path class="b e" d="M27 13h12V7l12 10-12 10v-6H27z"/></svg>',{co:6,env:1}],or:['Cases dorées','Elles valent 3 points chacune',SV+'<path class="b d" d="M32 2l4.500 9.500 10 1.500-7.300 7 1.800 10.200L32 25.300l-9 4.900 1.800-10.200-7.300-7 10-1.500z"/></svg>',{or:10}],course:['Course','Les mêmes fins de partie pour tous, jusqu\'à 8',SV+'<path class="a" d="M4 6h26v8H4z"/><path class="c" d="M4 20h44v8H4z"/></svg>',{course:1}]},
    grand:function(){return {co:8}},course:function(q,dif){var l=[];[['f3','f4'],['f4','f5'],['f6'],['f7','f8']][dif].forEach(function(k){PP_PLATEAU.CT.ot[k].forEach(function(p){l.push({p:p,k:k})})});return U.mel(q,l).slice(0,5)},
    regle:'<p>Pose un pion pour encadrer ceux de l\'autre, en ligne, en colonne ou en diagonale : ils se retournent et passent à ta couleur. Celui qui a le plus de pions à la fin gagne. Un pion dans un coin ne peut plus jamais être repris.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Othello. On joue de 2 à 4, ou jusqu\'à 8 en course.</p>'});
  function marge(P){var s=points(P),m=null,i;for(i=1;i<P.np;i++)m=m===null?s[i]:P.env?Math.min(m,s[i]):Math.max(m,s[i]);return P.env?m-s[0]:s[0]-m}
})();

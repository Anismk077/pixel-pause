/* Pixel Pause — Solitaire, le jeu de billes (refait le 31/12/2026). Déroulé, menu et salon : plateaux.js.
   P : co × li, b[case] = 1 bille, 0 trou vide, 9 hors du plateau ; tri = plateau en triangle (6 directions), diag = sauts en diagonale permis ;
   cible = la case où finir, or = la case de la bille dorée, qui doit rester la dernière (-1 : aucune) ; h = les sauts joués.
   Un coup = case × 8 + direction. Seul, on finit avec une bille ; à plusieurs (« Dernier saut »), celui qui ne peut plus sauter perd. */
(function(){
  'use strict';
  var Q=PP_GRILLES,U=PP_REFLEX.u,box=PP_MATIERE.box,circ=U.circ,ring=U.ring,cl=U.cl,COL=['#e2361b','#2f7fe0','#1f9d5a','#e0a800'],NOM=['Rouge','Bleu','Vert','Jaune'],D8=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
  function hasard(a){return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  /* plateaux : p croix, e européen, l losange, t et T triangles, c4 à c6 carrés */
  function forme(sh){var co=sh==='l'?9:sh==='t'?5:sh==='T'?6:sh[0]==='c'?+sh[1]:7,b=[],x,y,m=(co-1)/2;for(y=0;y<co;y++)for(x=0;x<co;x++){var a=Math.abs(x-m),c=Math.abs(y-m);b.push((sh==='p'?a<2||c<2:sh==='e'?a+c<5:sh==='l'?a+c<5:sh==='t'||sh==='T'?x<=y:true)?0:9)}return {co:co,b:b}}
  function neuf(r,g){r=r||{};var F=forme(r.sh||'p'),P={co:F.co,li:F.co,sh:r.sh||'p',tri:/t/i.test(r.sh||''),diag:!!r.diag,np:r.np||1,cible:r.cible==null?-1:r.cible,or:r.or==null?-1:r.or,ok:r.ok||1,b:F.b,h:[],tour:r.np>1?r.prem||1:1,fin:null,coups:0},j=0,i,l=[];
    if(r.b)for(i=0;i<P.b.length;i++){if(P.b[i]!==9)P.b[i]=+r.b[j++]}else{for(i=0;i<P.b.length;i++)if(P.b[i]!==9){P.b[i]=1;l.push(i)}var q=hasard(g||1);if(r.vide!=null)P.b[r.vide]=0;else{var n=0;while(n<(r.trous||1)){i=l[Math.floor(q()*l.length)];if(P.b[i]){P.b[i]=0;n++}}if(!coups(P).length&&!r.zz)return neuf(Object.assign({},r,{trous:(r.trous||1)}),(g||1)+1)}}
    return P}
  function copie(P){return Object.assign({},P,{b:P.b.slice(),h:P.h.slice(),out:P.out?Object.assign({},P.out):null})}
  function dirs(P){return P.tri?6:P.diag?8:4}
  function va(P,c,d,k){var x=c%P.co+D8[d][0]*k,y=Math.floor(c/P.co)+D8[d][1]*k;return x<0||y<0||x>=P.co||y>=P.li?-1:y*P.co+x}
  function peut(P,c,d){var a,b;if(P.b[c]!==1)return false;b=va(P,c,d,2);if(b<0||P.b[b]!==0)return false;a=va(P,c,d,1);return P.b[a]===1}
  function coups(P){var l=[],c,d,n=dirs(P);if(!P.fin)for(c=0;c<P.b.length;c++)if(P.b[c]===1)for(d=0;d<n;d++)if(peut(P,c,d))l.push(c*8+d);return l}
  function nb(P){var n=0;P.b.forEach(function(v){if(v===1)n++});return n}
  function saute(P,m){var c=m>>3,d=m&7,a=va(P,c,d,1),b=va(P,c,d,2),o=P.or;P.b[c]=0;P.b[a]=0;P.b[b]=1;if(P.or===c)P.or=b;else if(P.or===a)P.or=-2;return {m:m,c:c,a:a,b:b,o:o}}
  function defait(P,u){P.b[u.c]=1;P.b[u.a]=1;P.b[u.b]=0;P.or=u.o}
  function pose(P,m){var p=P.tour,ev=saute(P,m);ev.p=p;P.h.push(m);P.coups++;ev.pris=P.np>1?0:Math.min(8,P.h.length);if(P.np>1)suivant(P);if(!coups(P).length){if(P.np>1)P.fin={w:p};else{var n=nb(P);P.fin={reste:n,w:n<=P.ok&&P.or!==-2&&(P.cible<0||n===1&&P.b[P.cible]===1)?1:0}}}return ev}
  function suivant(P){for(var i=0;i<P.np;i++){P.tour=P.tour%P.np+1;if(!P.out||!P.out[P.tour])return}}
  function part(P,p){P.out=P.out||{};P.out[p]=1;var l=[],i;for(i=1;i<=P.np;i++)if(!P.out[i])l.push(i);if(l.length<2)P.fin={w:l[0]||0};else if(P.tour===p)suivant(P)}

  /* ---------- chercher une solution : renvoie la liste des sauts, null si c'est impossible, 0 si c'est trop long ---------- */
  function cherche(P,max){var C=copie(P),vus=new Set(),l=[],n=nb(P),stop=false;C.fin=null;
    function f(k){if(k===1)return P.cible<0||C.b[P.cible]===1;var e=C.b.join('')+(P.or>=0?C.or:'');if(vus.has(e))return false;if(vus.size>max){stop=true;return false}vus.add(e);var o=coups(C),i,u;for(i=0;i<o.length;i++){u=saute(C,o[i]);if(C.or!==-2){l.push(o[i]);if(f(k-1))return true;l.pop()}defait(C,u);if(stop)return false}return false}
    if(P.or===-2)return null;return f(n)?l:stop?0:null}
  function force(P,s){var sol=s&&s.r&&s.r.sol,i;if(sol){for(i=0;i<P.h.length&&P.h[i]===sol[i];i++);if(i===P.h.length&&i<sol.length)return sol[i]}var l=cherche(P,30000);return l?l[0]:l===0?-2:-1}

  /* ---------- robot du Dernier saut : il compte s'il restera un nombre pair ou impair de sauts ---------- */
  function robot(P,f,q){q=q||Math.random;var l=U.mel(q,coups(P)),i,M=new Map(),NO=Math.round(200+f*f*14000),bon=-1,flou=-1;if(l.length<2)return l[0];if(q()<.5-f*.6)return l[0];
    if(P.np>2){var bs=1e9,bm=l[0];l.forEach(function(m){var u=saute(P,m),n=coups(P).length;defait(P,u);n=n===0?-99:n+q()*3;if(n<bs){bs=n;bm=m}});return bm}
    function g(){var k=P.b.join(''),v=M.get(k),o,i,u;if(v!==undefined)return v;if(--NO<0)return null;o=coups(P);v=false;for(i=0;i<o.length;i++){u=saute(P,o[i]);var w=g();defait(P,u);if(w===false){v=true;break}if(w===null)v=null}M.set(k,v);return v}
    for(i=0;i<l.length;i++){var u=saute(P,l[i]),v=g();defait(P,u);if(v===false)return l[i];if(v===null)flou=l[i]}return flou>=0?flou:l[0]}
  function lit(s){var a=s.split('|'),r={sh:a[0],b:a[1]};if(a[2])r.cible=+a[2];if(a[3])r.or=+a[3];if(a[4])r.diag=1;r.sol=a[5]?a[5].split('.').map(Number):[];return r}

  /* ---------- dessin ---------- */
  function ou(P,L,c){var x=c%P.co,y=Math.floor(c/P.co);return P.tri?[L.x+(x-y/2+(P.co-1)/2+.5)*L.cs,L.y+(y*.87+.5)*L.cs]:[L.x+(x+.5)*L.cs,L.y+(y+.5)*L.cs]}
  function bille(g,x,y,r,c){PP_MATIERE.bille(g,x,y,r,c)}
  var BI='#2f7fe0',OR='#f3c623';
  function dessine(g,P,L,o){var cs=L.cs,ev=o.ev,i,d,R=cs*.36,s=o.s,sel=o.mien?s.sel:-1,n=dirs(P),h=[];for(i=0;i<P.b.length;i++)if(P.b[i]!==9)h.push([i].concat(ou(P,L,i)));
    /* la planche suit la forme du plateau */
    function planche(dy,q,c){g.fillStyle=g.strokeStyle=c;g.lineCap='round';g.lineWidth=q*2;g.beginPath();h.forEach(function(a){for(d=0;d<(P.tri?6:2);d++){var v=va(P,a[0],d,1);if(v>=0&&P.b[v]!==9){var b=ou(P,L,v);g.moveTo(a[1],a[2]+dy);g.lineTo(b[0],b[1]+dy)}}});g.stroke();if(!P.tri)h.forEach(function(a){var v=va(P,a[0],4,1);if(v>=0&&P.b[v]!==9&&P.b[a[0]+1]!==9&&P.b[a[0]+P.co]!==9){var b=ou(P,L,v);g.fillRect(a[1],a[2]+dy,b[0]-a[1],b[1]-a[2])}})}
    var x0=L.x-cs,y0=L.y-cs,g1=g;var cf='sol'+P.co+'x'+P.li+(P.tri?1:0)+Math.round(cs*4)+P.b.map(function(z){return z===9?1:0}).join('');g.drawImage(PP_BEAU.cache(cf,L.w+2*cs,L.h+2*cs,function(c2){g=c2;g.translate(-x0,-y0);g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=cs*.5;g.shadowOffsetY=cs*.3;planche(cs*.12,cs*.6,'#3a2112');g.restore();planche(0,cs*.6,'#5a3319');planche(0,cs*.57,'#d59a5e');planche(cs*.03,cs*.53,'#a8703f');g.globalCompositeOperation='source-atop';PP_BEAU.grain(g,x0,y0,L.w+2*cs,L.h+cs*1.55,'bois',.45,0,0,.8);g.fillStyle=PP_ARCADE_DESSIN.lin(g,0,y0,0,L.y+L.h,['rgba(255,235,200,.22)','rgba(255,235,200,0)','rgba(0,0,0,.22)']);g.fillRect(x0,y0,L.w+2*cs,L.h+2*cs);g.globalCompositeOperation='source-over';h.forEach(function(a){circ(g,a[1],a[2]+cs*.025,cs*.29,'rgba(255,230,190,.5)');circ(g,a[1],a[2],cs*.28,PP_ARCADE_DESSIN.lin(g,0,a[2]-cs*.28,0,a[2]+cs*.28,['#2a160a','#5a341b','#8a5a34']))});g=g1},PP_BEAU.LG?1.25:2),x0,y0,L.w+2*cs,L.h+2*cs);
    h.forEach(function(a){if(P.cible===a[0]){ring(g,a[1],a[2],cs*.4,OR,cs*.06);Q.etoile(g,a[1],a[2],cs*.2,OR)}});
    var sauts=o.mien?coups(P):[],pe={};sauts.forEach(function(m){pe[m>>3]=1});
    h.forEach(function(a){var c=a[0],x=a[1],y=a[2],co=c===P.or?OR:BI;if(P.b[c]!==1||ev&&ev.b===c)return;var z=o.fin&&o.fin.w&&o.tf>=0?Math.abs(Math.sin(Math.min(o.tf,1)*Math.PI*2))*cs*.18:0;
      if(o.mien&&s.hov===c&&pe[c]&&sel!==c)ring(g,x,y,R*1.12,'#fff',cs*.05);if(sel===c){ring(g,x,y,cs*.44,'#fff',cs*.06);y-=cs*.1}bille(g,x,y-z,R,co)});
    if(sel>=0)for(d=0;d<n;d++)if(peut(P,sel,d)){var t=ou(P,L,va(P,sel,d,2));circ(g,t[0],t[1],cs*(.15+.03*Math.sin(o.t*6)),'#fff')}
    if(o.indice>=0){var A=ou(P,L,o.indice>>3),B=ou(P,L,va(P,o.indice>>3,o.indice&7,2)),k=(o.t*1.1)%1;ring(g,A[0],A[1],cs*.44,OR,cs*.07);ring(g,B[0],B[1],cs*.34,OR,cs*.07);circ(g,A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,cs*.1,OR)}
    if(ev){var a=ou(P,L,ev.c),m=ou(P,L,ev.a),b=ou(P,L,ev.b),e=o.k*o.k*(3-2*o.k),q=1-cl((o.k-.4)/.5);if(q>0)U.at(g,m[0],m[1],q,function(){bille(g,0,0,R,ev.o===ev.a?OR:BI)});bille(g,a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e-Math.sin(e*Math.PI)*cs*.45,R*(1+.15*Math.sin(e*Math.PI)),P.or===ev.b?OR:BI)}
    if(o.kb&&s.cur>=0){var u=ou(P,L,s.cur);ring(g,u[0],u[1],cs*.47,'#fff',cs*.05)}}
  function prend(P,s,c,clic){if(c<0)return -1;if(s.sel>=0)for(var d=0;d<dirs(P);d++)if(va(P,s.sel,d,2)===c&&peut(P,s.sel,d))return s.sel*8+d;if(!clic)return -1;
    if(P.b[c]===1){if(coups(P).some(function(m){return m>>3===c})){s.sel=s.sel===c?-1:c;return -2}s.sel=-1;return c*8+7+P.b.length*8}s.sel=-1;return -2}
  function vise(P,L,x,y,s,clic){var b=-1,bd=L.cs*.55,i;for(i=0;i<P.b.length;i++)if(P.b[i]!==9){var a=ou(P,L,i),e=Math.hypot(x-a[0],y-a[1]);if(e<bd){bd=e;b=i}}if(!clic)s.hov=b;return prend(P,s,b,clic)}
  function touche(P,s,dx,dy){if(s.cur<0){s.cur=(coups(P)[0]||0)>>3;return}var a=ou(P,{x:0,y:0,cs:1},s.cur),b=-1,bs=1e9;P.b.forEach(function(v,i){if(v===9||i===s.cur)return;var c=ou(P,{x:0,y:0,cs:1},i),u=c[0]-a[0],w=c[1]-a[1],av=u*dx+w*dy,e=av+(Math.abs(u*dy)+Math.abs(w*dx))*2;if(av>.2&&e<bs){bs=e;b=i}});if(b>=0)s.cur=b}
  function clavier(P,s,clic){if(s.cur<0)s.cur=(coups(P)[0]||0)>>3;return prend(P,s,s.cur,clic)}

  /* ---------- règles et niveaux ---------- */
  var SV=PP_PLATEAU.SV,DIF=PP_PLATEAU.DIF.map(function(d,i){return Object.assign({},d,{t:['Peu de billes, et un robot distrait','Un peu plus de billes, et un robot moyen','Beaucoup de billes, et un robot qui compte ses sauts','Les plus dures, et un robot presque parfait'][i]})}),
    JEU={bot:{sh:'p',np:2},duo:{sh:'p',np:2,potes:1}},CT=PP_PLATEAU.CT.so||{};
  function regleT(r){return r.np>1?'Chacun un saut. Celui qui ne peut plus sauter perd'+(r.sec?', et '+r.sec+' secondes par coup':''):r.or!=null?'La bille dorée doit rester la dernière':r.cible!=null?'La dernière bille doit finir sur l\'étoile':r.diag?'Ici, on saute aussi en diagonale':'Saute par-dessus une bille pour l\'enlever, et n\'en laisse qu\'une'}
  function billes(r){return (r.b.match(/1/g)||[]).length}
  function niveau(n){var w=Math.floor(n/12),i=n%12,M=MO[w],L={n:n,w:w,c:M.c,rob:Q.ROB[w]};
    if(i===5){L.t='duel';L.boss=1;L.r={sh:['c4','p','T','c5','p','e','c5','e','l','p'][w],np:2,trous:2};if(w===6)L.r.diag=1;if(w===9)L.r.sec=7;L.f=.05+n/119*.95;L.man=3;L.n='Duel contre '+L.rob;L.but='Fais le dernier saut, 3 manches gagnantes';L.e=['Gagne le duel','Perds une manche au plus','Gagne 3 à 0'];return L}
    L.t='solo';L.r=lit(CT.niv[w][i]);var b=billes(L.r);L.bi=b;
    if(i===11){L.r.ok=3;L.boss=2;L.n='Le grand plateau';L.but='Laisse 3 billes au plus';L.e=['Laisse 3 billes','Laisse 2 billes','Laisse une seule bille'];return L}
    L.n=b+' billes';L.but=L.r.or!=null?'Garde la bille dorée pour la fin':L.r.cible!=null?'Finis sur l\'étoile':'Finis avec une seule bille';L.e=['Finis le plateau','3 aides ou retours au plus','Sans annuler et sans indice'];return L}
  var MO=[{n:'La cour',c:'#2c8f56',s:'foret',t:'Saute par-dessus les billes pour les enlever'},{n:'Le quartier',c:'#b8690c',s:'ville',t:'Nouveau : le plateau en croix'},{n:'Le canyon',c:'#b5562b',s:'desert',t:'Nouveau : le triangle, avec six directions'},{n:'Le large',c:'#1c7f96',s:'mer',t:'Nouveau : la dernière bille doit finir sur l\'étoile'},{n:'La banquise',c:'#3f7fae',s:'neige',t:'De plus en plus de billes'},
    {n:'Le trésor',c:'#5b3f8f',s:'chateau',t:'Nouveau : garde la bille dorée pour la fin'},{n:'La fête',c:'#c2477f',s:'fete',t:'Nouveau : les sauts en diagonale'},{n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : le plateau européen'},{n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : le grand losange'},{n:'Le sommet',c:'#4d5a6b',s:'neige',t:'Tous les plateaux, les plus durs'}];
  function serie(q,k,n){var l=U.mel(q,CT.s[k]).map(function(s){return {r:lit(s)}});return n?l.slice(0,n):l}
  var CLA={croix:['La croix','p',24],triangle:['Le triangle','t',0],europe:['L\'européen','e',2]};
  function special(C,k,X){var c=CLA[k],D=DIF[A().diff()];
    if(c){X.part(C,function(){var r=lit(CT[k]);r.ok=99;return X.mkSolo([{r:r}],{titre:c[0],c:X.fond().c,regle0:1,regle:'Laisse le moins de billes possible',libre:1})},function(s){var n=s.P.fin.reste,b=C.best(k,n,true);if(n<4)C.win();if(b)Q.gagne(n<2?15:n<4?8:3,'record au Solitaire');A().ecran(C,n===1?'Une seule bille !':n+' billes restantes',Q.record(b,C.best(k))+Q.stats([[s.ann,'annulé'+(s.ann>1?'s':'')],[s.ind,'indice'+(s.ind>1?'s':'')]])+A().liens(),'Rejouer',null,n<4)});return true}
    if(k==='serie'||k==='chrono'){X.part(C,function(){var o={titre:k==='serie'?'La série':'3 minutes',c:X.fond().c,regle0:1,regle:k==='serie'?'Résous le plus de plateaux, avec 3 vies et sans annuler':'Résous le plus de plateaux en 3 minutes'};if(k==='serie')o.vies=3;else o.lim=180;
        o.suite=function(s){if(s.P.fin.w)return true;if(s.vies!=null&&--s.vies<=0){s.perdu=1;return true}s.ph='jeu';s.t=0;X.solo(s);return false};return X.mkSolo(serie(Math.random,A().diff()),o)},function(s){X.finSerie(C,s,k+'-'+D.id,'plateau')});return true}
    return false}
  function A(){return PP.mjsolitaire.A}
  PP_PLATEAU({id:'mjsolitaire',nom:'Solitaire',px:'so',dif:DIF,col:COL,clair:[0,0,0,1],noms:NOM,npm:2,maxj:4,CT:CT,niv:[],mondes:MO,niveau:niveau,special:special,
    neuf:neuf,copie:copie,coups:coups,pose:pose,part:part,robot:robot,force:force,solution:function(P){return cherche(P,20000)},vise:vise,dessine:dessine,touche:touche,clavier:clavier,motif:PP_PLATEAU.fond,regleT:regleT,nomT:function(){return ''},
    pion:function(g,p,x,y,r){bille(g,x,y,r,COL[p-1])},points:function(){return null},duree:function(){return .42},
    place:function(P,W,H,nu){return P.tri?PP_PLATEAU.cadre(P.co+.3,P.co*.87+.4,W,H,nu):PP_PLATEAU.cadre(P.co+.2,P.co+.2,W,H,nu)},
    nonT:function(P){return P.fin?'Annule un coup pour continuer':'Cette bille ne peut pas sauter'},casseT:function(){return ''},
    soloT:function(s){return s.P.fin&&!s.P.fin.w?'Annule un coup':s.sel>=0?'Choisis où sauter':'Choisis une bille'},selT:'Choisis où sauter',
    panneau:function(s){var n=nb(s.P);return ['Il reste',n,n>1?'billes':'bille',s.r.or!=null?'Garde la dorée':s.r.cible!=null?'Finis sur l\'étoile':'']},
    /* bloqué dans un niveau : ce n'est pas perdu, on peut annuler */
    suite:function(s){if(s.P.fin.w||s.libre)return true;s.ph='jeu';s.t=0;s.mots=[{s:'Plus de saut possible, annule un coup',t:2.4}];return false},
    etoiles:function(s,L){if(L.t==='duel')return s.sc[0]<3?0:3-Math.min(2,s.sc[1]);if(L.boss)return 4-s.P.fin.reste;var a=s.ann+s.ind;return !a?3:a<4?2:1},
    enCours:function(s,L){if(L.t==='duel')return 3-Math.min(2,s.sc[1]);if(L.boss)return null;var a=s.ann+s.ind;return !a?3:a<4?2:1},
    bilan:function(s,L){return s.mot==='solo'?[[s.P.fin.reste,'bille'+(s.P.fin.reste>1?'s':'')],[s.ann,'annulé'+(s.ann>1?'s':'')],[s.ind,'indice'+(s.ind>1?'s':'')]]:s.man>1?[[s.sc[0]+' – '+s.sc[1],'manches']]:[[s.P.coups,'sauts joués']]},
    rateT:function(){return ''},conseil:'Compte les sauts qui restent avant de jouer',touches:'Clique ou touche une bille, puis le trou où elle saute · clavier : flèches puis <kbd>Espace</kbd>',
    JEU:JEU,NMI:{},fondMini:{serie:3,chrono:7,triangle:2,europe:8},demo:[{sh:'p',np:2}],avance:4,
    filme:function(q,x,i){if(q==='menu')return lit(CT.niv[[4,2,7,5][i%4]][6+i%4]);return lit(x==='triangle'?CT.triangle:x==='europe'?CT.niv[7][9]:CT.niv[x==='serie'?1:5][4+i%6])},
    recs:function(C,k,A){var b;if(CLA[k]){b=C.best(k);return b?'Record : '+b+' bille'+(b>1?'s':''):'Pas encore joué'}if(k==='serie'||k==='chrono'){b=C.best(k+'-'+DIF[A.diff()].id);return b?'Record : '+b+' plateau'+(b>1?'x':''):k==='serie'?'3 vies':'3 minutes'}return ''},
    cartes:[{k:'croix',n:'La croix',d:'32 billes, le grand classique',ico:'<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true"><circle cx="16" cy="5" r="4"/><circle cx="7" cy="14" r="4" style="--i:1"/><circle class="v" cx="16" cy="14" r="3"/><circle cx="25" cy="14" r="4" style="--i:2"/><circle cx="16" cy="23" r="4" style="--i:3"/></svg>'},{k:'bot',n:'Dernier saut',d:'Contre le robot : bloque-le, il a perdu',ico:Q.ICO.bot},{k:'duo',n:'Dernier saut à 2',d:'Même écran, chacun un saut',ico:Q.ICO.duo}],
    minis:[{k:'serie',n:'La série',d:'Le plus de plateaux, 3 vies, sans annuler'},{k:'chrono',n:'3 minutes',d:'Le plus de plateaux avant la fin'},{k:'triangle',n:'Le triangle',d:'14 billes et six directions'},{k:'europe',n:'L\'européen',d:'36 billes sur un plateau arrondi'}],
    MOD:{saut:['Dernier saut','Chacun un saut, celui qui est bloqué perd',SV+'<circle class="a" cx="10" cy="22" r="8"/><circle class="b" cx="32" cy="22" r="8"/><path class="s c" d="M12 8c10-8 30-8 42 6"/></svg>',{sh:'p',np:2}],tri:['En triangle','Le Dernier saut sur un plateau à six directions',SV+'<path class="s c" d="M32 4l18 26H14z"/><circle class="a d" cx="32" cy="21" r="5"/></svg>',{sh:'T',np:2}],
      eclair:['Éclair','6 secondes par saut, sinon il est joué au hasard',SV+'<path class="b e" d="M36 1L20 19h10l-4 14 18-20H33z"/></svg>',{sh:'e',np:2,sec:6}],course:['Course','Les mêmes plateaux pour tous, jusqu\'à 8 joueurs',SV+'<path class="a" d="M4 6h26v8H4z"/><path class="c" d="M4 20h44v8H4z"/></svg>',{course:1}]},
    course:function(q,k){return serie(q,k,4)},
    regle:'<p>Une bille saute par-dessus sa voisine et atterrit dans le trou juste derrière : la bille sautée est enlevée. Seul, le but est de n\'en laisser qu\'une. Au Dernier saut, chacun joue un saut, et celui qui ne peut plus sauter perd.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Solitaire. Le Dernier saut se joue de 2 à 4, et la course jusqu\'à 8.</p>'});
  if(window.PP&&PP.mjsolitaire)PP.mjsolitaire.outils={cherche:cherche,lit:lit};
  if(window.PP_SOLO)PP_SOLO({neuf:neuf,coups:coups,saute:saute,defait:defait,copie:copie,va:va,dirs:dirs,nb:nb,cherche:cherche});
})();

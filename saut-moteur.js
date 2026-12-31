/* Pixel Pause — Saute-Pixel, le moteur (refait le 31/12/2026) : niveaux, sauts, bestioles, boss et robot. Rien n'est dessiné ici (voir saut-dessin.js).
   PP_SAUT.niveau(o) fabrique un terrain, PP_SAUT.neuf(L, o) une partie, PP_SAUT.pas(S, dt) l'avance. Une partie ne touche à rien d'autre qu'elle-même :
   on peut en faire tourner plusieurs à la fois (démonstrations du menu). Elle prévient par S.ev(nom, a, b).
   Tout ce qui bouge tout seul (plateformes, scies, lasers, blocs fantômes…) dépend seulement de S.t : c'est donc pareil chez tout le monde en salon,
   et le robot peut prévoir la suite. */
window.PP_SAUT=(function(){
  'use strict';
  var T=48,HR=14,TAU=Math.PI*2;
  /* les mondes : fr = adhérence du sol, gr = gravité, mob = bestioles, neuf = le morceau de terrain propre au monde */
  var MO=[
    {n:'La prairie',fr:1,gr:1,mob:['s','po','s','tp'],neuf:['foule','caisses'],boss:'glu'},
    {n:'Le canyon',fr:1,gr:1,mob:['k','t','s','pg'],neuf:['pont','rochers'],boss:'sco'},
    {n:'Le glacier',fr:.28,gr:1,mob:['s','t','pg'],neuf:['glacons','glisse'],boss:'gol'},
    {n:'La forêt des champignons',fr:1,gr:1,mob:['gr','es','po','s'],neuf:['champis','champihaut'],boss:'pou'},
    {n:'L\'océan',fr:1,gr:1,mob:['cr','s','pg'],neuf:['bassin','bassin'],boss:'cra'},
    {n:'L\'usine',fr:1,gr:1,mob:['ro','s','b'],neuf:['tapis','scies'],boss:'rob'},
    {n:'Les nuages',fr:1,gr:1,mob:['pg','po','b'],neuf:['vent','venthaut'],boss:'nua'},
    {n:'Le château',fr:1,gr:1,mob:['b','fa','k','s'],neuf:['fantomes','barres'],boss:'cor'},
    {n:'Le volcan',fr:1,gr:1,mob:['s','k','t'],neuf:['geysers','pierres'],boss:'dra'},
    {n:'L\'espace',fr:1,gr:.62,mob:['al','ro','s'],neuf:['lasers','grandsaut'],boss:'ovn'}];
  var BOSS={glu:{n:'Gros Gluant',w:100,h:78,pv:3},sco:{n:'Scorpion des sables',w:120,h:62,pv:3},gol:{n:'Golem de glace',w:94,h:114,pv:4},pou:{n:'Maman Poule',w:110,h:100,pv:4},cra:{n:'Crabe Costaud',w:140,h:80,pv:4},
    rob:{n:'Robot Marteau',w:112,h:112,pv:4},nua:{n:'Gros Nuage Grognon',w:180,h:96,pv:4},cor:{n:'Roi Corbeau',w:110,h:70,pv:5},dra:{n:'Dragon du volcan',w:112,h:76,pv:5},ovn:{n:'Soucoupe Zinzin',w:170,h:80,pv:5}};
  var DIT={glu:['Je suis tout mou, mais très fâché !','Splotch ! Tu vas voir !'],sco:['Attention, je pique !','Aïe, mes pinces !'],gol:['Tu vas prendre un coup de froid !','Brrr… je fonds…'],pou:['Qui a touché à mes œufs ?!','Cot cot CODÈÈÈT !'],cra:['Par ici, que je te pince !','Mes belles pinces !'],
    rob:['BIP. Je vais t\'aplatir.','ERREUR. ERREUR.'],nua:['Je suis d\'humeur orageuse !','Pfff… tout essoufflé…'],cor:['Croâ ! Ce château est à moi !','Mes belles plumes !'],dra:['Tu sens le grillé !','Ça chauffe !'],ovn:['Petit Terrien, bonjour !','Ma soucoupe toute neuve !']},AIE=['Aïe !','Ouille !','Même pas mal !','Hé, ça va pas ?','Pas la tête !'];
  /* les bâtons : r = portée, d = nombre de coups */
  var BAT=[{n:'Branche',r:46,d:14},{n:'Bambou',r:68,d:12},{n:'Gourdin',r:50,d:18,casse:1},{n:'Baguette de pain',r:58,d:12,vite:1},{n:'Parapluie',r:54,d:14,vole:1}];
  /* t : on peut lui sauter dessus ; h : un coup de bâton ou une flamme le bat */
  var EN={s:{w:36,h:30,t:1,h2:1,v:62},k:{w:36,h:30,h2:1,v:58},t:{w:38,h:32,t:1,h2:1,v:66},es:{w:38,h:32,t:1,h2:1,v:36},cr:{w:44,h:28,t:1,h2:1,v:105},po:{w:32,h:30,t:1,h2:1,v:110},gr:{w:36,h:28,t:1,h2:1,v:0},ro:{w:36,h:42,t:1,h2:1,v:46},
    b:{w:38,h:26,t:1,h2:1,vol:1},pg:{w:38,h:26,t:1,h2:1,vol:1},al:{w:52,h:30,t:1,h2:1,vol:1},fa:{w:38,h:40,h2:1,vol:1},fi:{w:40,h:26,h2:1,vol:1},me:{w:34,h:38,h2:1,vol:1},tp:{w:34,h:32,t:1,h2:1,vol:1},pl:{w:32,h:52,h2:1,vol:1},j:{w:32,h:32,vol:1},
    sc:{w:60,h:60,vol:1},rk:{w:58,h:58},st:{w:30,h:54,vol:1},fb:{w:24,h:24,vol:1},lz:{w:18,h:10,vol:1},ge:{w:40,h:10,vol:1}};

  function hasard(s){s|=0;return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function hach(n){n=(n*2654435761)>>>0;n^=n>>>15;return n>>>0}
  function cl(v,a,b){return v<a?a:v>b?b:v}

  /* ================= fabriquer un terrain ================= */
  /* o : {w: monde, d: difficulté 0 à 1, g: graine, k: 'course' | 'tour' | 'boss' | 'pieces' | 'rebond', long, doux: pas de mur (course toute seule), neuf: on montre surtout la nouveauté} */
  function niveau(o){
    var w=o.w||0,d=o.d||0,R=hasard(4242+(o.g||0)*977+w*31),k=o.k||'course',B={w:w,d:d,R:R,g:[],en:[],mp:[],it:{},sp:[],r:[],y:11,lune:MO[w].gr<1};
    B.dim=function(W,H){B.W=W;B.H=H;for(var y=0;y<H;y++)B.g.push(new Array(W).fill(' '))};
    B.put=function(x,y,c){x=Math.round(x);if(y>=0&&y<B.H&&x>=0&&x<B.W)B.g[y][x]=c};
    B.sol=function(x0,x1,top){for(var x=x0;x<x1;x++)for(var y=top;y<B.H;y++)B.put(x,y,'#')};
    B.lig=function(x,y,n,c){for(var i=0;i<n;i++)B.put(x+i,y,c)};
    B.arc=function(x,y,n,h){for(var i=0;i<n;i++)B.put(x+i,y-Math.round(Math.sin(i/Math.max(1,n-1)*Math.PI)*h),'$')};
    B.e=function(k,x,y,p){B.en.push(Object.assign({k:k,x:x,y:y},p))};
    B.mob=function(x,k){if(o.doux&&(x<40||R()<.5-d*.3))return;var l=MO[w].mob;k=k||l[Math.floor(R()*l.length)];if(k==='fa'&&d<.1)k='s';B.e(k,x,k==='pg'||k==='b'?B.y-3.6-R()*1.2:k==='al'?B.y-4.2:k==='fa'?B.y-3:B.y)};
    B.va=function(x,y){B.r.push([x,y])};
    B.boite=function(x,y,c){B.put(x,y,'?');B.it[x+','+y]=c};
    B.lot=function(){var r=R();return r<.24?'coeur':r<.44?'flam':r<.6?'plum':r<.72?'mag':r<.8?'star':'pi'};
    B.ri=function(a,b){return a+Math.floor(R()*(b-a+1))};
    var L=k==='tour'?tour(B,o):k==='boss'?arene(B,o):k==='pieces'?piste(B,o):k==='rebond'?vide(B,o):course(B,o);
    L.w=w;L.d=d;L.k=k;return L}
  function rendu(B,o){return Object.assign({g:B.g,W:B.W,H:B.H,en:B.en,mp:B.mp,it:B.it,r:B.r,dep:[2.2,11]},o)}

  /* ---------- une course : des morceaux de terrain mis bout à bout. Chaque morceau part de x et rend le x suivant ---------- */
  var MC={
    plat:function(B,x){var n=B.ri(7,10);B.sol(x,x+n,B.y);B.mob(x+n*.6);if(B.d>.35&&n>8)B.mob(x+n-1.5);if(B.R()<.6)B.arc(x+1,B.y-2,n-3,1);return x+n},
    trou:function(B,x){var n=Math.min(B.lune?6:4,B.ri(2,3)+(B.R()<B.d?1:0)+(B.lune?2:0));B.sol(x,x+3,B.y);x+=3;B.arc(x,B.y-3,n,1);if(B.d>.25&&n>2&&B.R()<.5)B.e('j',x+n/2,B.H);x+=n;B.sol(x,x+3,B.y);return x+3},
    marche:function(B,x){var a=B.y,y=cl(a+(B.R()<.55?-1:1)*B.ri(1,2),7,12);if(y===a)y=a>9?a-2:a+2;B.y=y;B.sol(x,x+7,y);if(B.R()<.65)B.mob(x+4.5);B.lig(x+2,y-1,3,'$');return x+7},
    iles:function(B,x){var n=B.ri(2,3),y=B.y,i;B.sol(x,x+2,B.y);x+=2;for(i=0;i<n;i++){x+=B.ri(1,2)+(B.lune?2:0)+(B.R()<B.d*.6?1:0);y=cl(y+B.ri(-2,1),6,B.y);B.lig(x,y,3,'=');B.lig(x,y-1,3,'$');B.va(x+1,y);if(i===1)B.sp.push([x+1,y-4]);x+=3}x+=2;B.sol(x,x+3,B.y);return x+3},
    caisses:function(B,x){B.sol(x,x+11,B.y);var y=B.y-3;B.put(x+2,y,'B');B.boite(x+3,y,B.lot());B.put(x+4,y,'B');B.boite(x+5,y,'pi');B.put(x+6,y,'B');B.sp.push([x+4,y-3]);B.mob(x+8);if(B.d>.4)B.mob(x+5);return x+11},
    ressort:function(B,x){B.sol(x,x+12,B.y);B.put(x+2,B.y-1,'S');for(var i=1;i<=5;i++)B.lig(x+5,B.y-i,2,'#');B.lig(x+5,B.y-6,2,'$');B.sp.push([x+2,B.y-7]);B.va(x+2,B.y-1);B.va(x+6,B.y-5);B.mob(x+9.5);return x+12},
    piques:function(B,x){var n=B.d>.5?3:2;B.sol(x,x+9,B.y);B.lig(x+3,B.y-1,n,'^');B.arc(x+2,B.y-3,n+2,1);if(B.d>.6)B.mob(x+7.5);return x+9},
    pyramide:function(B,x){B.sol(x,x+11,B.y);for(var i=0;i<4;i++)for(var h=1;h<=i+1;h++)B.put(x+2+i,B.y-h,'#');for(h=1;h<=4;h++)B.put(x+6,B.y-h,'#');B.lig(x+5,B.y-5,2,'$');B.sp.push([x+8,B.y-7]);B.va(x+5,B.y-4);B.mob(x+9);return x+11},
    tuyaux:function(B,x){B.sol(x,x+15,B.y);[2,3,2].forEach(function(h,q){var X=x+1+q*5;for(var i=1;i<=h;i++)B.lig(X,B.y-i,2,'P');if(B.R()<.35+B.d*.35)B.e('pl',X+1,B.y-h);else B.lig(X,B.y-h-1,2,'$');B.va(X+.5,B.y-h)});B.mob(x+4.5,'s');return x+15},
    pont:function(B,x){B.sol(x,x+2,B.y);x+=2;var n=B.ri(5,7);for(var i=0;i<n;i++){B.put(x+i,B.y,'R');if(i%2)B.put(x+i,B.y-1,'$')}B.sp.push([x+Math.floor(n/2),B.y-4]);if(B.d>.45)B.e('j',x+n+.6,B.H);x+=n;B.sol(x,x+3,B.y);return x+3},
    mobile:function(B,x){B.sol(x,x+2,B.y);x+=2;var n=B.lune?10:8;B.mp.push({x:x+n/2-1.5,y:B.y,w:3,ax:n/2-1.8,ay:0,v:1.15+B.d*.35});B.arc(x+1,B.y-3,n-2,1);if(B.d>.4)B.e('j',x+n/2,B.H);x+=n;B.sol(x,x+3,B.y);return x+3},
    foule:function(B,x){var n=B.d>.4?3:2;B.sol(x,x+13,B.y);B.put(x+2,B.y-1,'I');for(var i=0;i<n;i++)B.mob(x+6+i*2.5);B.lig(x+5,B.y-3,5,'$');return x+13},
    grotte:function(B,x){/* un couloir bas, et un passage au-dessus */B.sol(x,x+13,B.y);for(var i=3;i<10;i++){B.put(x+i,B.y-4,'#');B.put(x+i,B.y-5,'#')}B.put(x+1,B.y-1,'#');B.put(x+1,B.y-2,'#');B.lig(x+4,B.y-1,5,'$');B.sp.push([x+6,B.y-7]);B.mob(x+7,'s');if(B.d>.5)B.lig(x+6,B.y-3,2,'v');return x+13},
    grandmur:function(B,x){/* deux murs : on grimpe en sautant de l'un à l'autre */B.sol(x,x+13,B.y);var i;for(i=1;i<=5;i++)B.lig(x+7,B.y-i,2,'#');for(i=4;i<=8;i++)B.put(x+4,B.y-i,'#');B.sp.push([x+5,B.y-7]);B.lig(x+7,B.y-6,2,'$');B.va(x+6,B.y);B.va(x+7.5,B.y-5);return x+13},
    /* le canyon */
    rochers:function(B,x){B.sol(x,x+17,B.y);B.sol(x+13,x+17,B.y-2);B.e('rk',x+15,B.y-2,{per:3.4-B.d,x1:x+1});B.lig(x+3,B.y-1,8,'$');B.boite(x+7,B.y-4,B.lot());B.y-=0;for(var i=1;i<=2;i++)B.lig(x+13,B.y-i,4,'#');B.va(x+14,B.y-2);return x+17},
    /* le glacier */
    glacons:function(B,x){B.sol(x,x+14,B.y);for(var i=2;i<12;i++)B.put(x+i,B.y-6,'#');for(i=0;i<3+Math.round(B.d);i++)B.e('st',x+3.5+i*2.5,B.y-5);B.lig(x+3,B.y-1,8,'$');B.sp.push([x+7,B.y-3]);return x+14},
    glisse:function(B,x){B.sol(x,x+8,B.y);B.put(x+6,B.y-1,'^');x+=8;x+=2;B.sol(x,x+6,B.y);B.put(x+3,B.y-1,'^');B.lig(x+2,B.y-4,3,'$');return x+6},
    /* les champignons */
    champis:function(B,x){B.sol(x,x+2,B.y);x+=2;var n=B.ri(2,3),i,y;for(i=0;i<n;i++){x+=2;y=B.y-(i%2?1:0);B.lig(x,y,3,'C');for(var h=y+1;h<B.H;h++)B.put(x+1,h,'T');B.lig(x,y-5,3,'$');B.va(x+1,y);if(i===1)B.sp.push([x+1,y-5]);x+=3}x+=2;B.sol(x,x+3,B.y);return x+3},
    champihaut:function(B,x){B.sol(x,x+15,B.y);B.lig(x+2,B.y-1,3,'C');for(var i=1;i<=6;i++)B.lig(x+7,B.y-i,3,'#');B.lig(x+4,B.y-6,2,'=');B.lig(x+7,B.y-7,3,'$');B.va(x+3,B.y-1);B.va(x+8,B.y-6);B.mob(x+12);return x+15},
    /* l'océan : un bassin où on nage, avec des piliers à contourner */
    bassin:function(B,x){var n=B.ri(12,16),y,i,h=Math.min(B.y,9);B.y=h;B.sol(x,x+3,h);x+=3;for(i=0;i<n;i++){for(y=h;y<13;y++)B.put(x+i,y,'w');B.put(x+i,13,'#')}var p=x+Math.floor(n/2)-1;if(B.R()<.5)for(y=h-3;y<h+2;y++)B.lig(p,y,2,'#');else for(y=h+2;y<13;y++)B.lig(p,y,2,'#');B.va(x+2,h+2);
      B.va(p+1,B.g[h][p]==='#'?13:h+2);B.va(x+n-1,h+1);B.e('fi',x+n*.25,h+2.4,{am:2});if(B.d>.45)B.e('fi',x+n*.78,h+1.6,{am:1.6});B.e('me',x+n-3,h+2.2,{am:1.3});B.arc(x+2,h+3,n-4,1);B.sp.push([x+1,12]);x+=n;B.sol(x,x+3,h);return x+3},
    /* l'usine */
    tapis:function(B,x){B.sol(x,x+2,B.y);x+=2;for(var i=0;i<2;i++){x+=2;B.lig(x,B.y-i,6,B.R()<.5+B.d*.2?'<':'>');B.lig(x,B.y-i+1,6,'#');B.lig(x+1,B.y-i-1,4,'$');B.va(x+3,B.y-i);if(B.d>.4&&i)B.put(x+3,B.y-i-1,'^');x+=6}x+=2;B.sol(x,x+3,B.y);return x+3},
    scies:function(B,x){B.sol(x,x+14,B.y);B.e('sc',x+5,B.y-.3,{am:2.4,v:1.5+B.d*.7});B.e('sc',x+10.5,B.y-3,{am:2.2,ver:1,v:1.4+B.d*.6});B.lig(x+3,B.y-3,5,'$');B.sp.push([x+7,B.y-4]);return x+14},
    /* les nuages : des colonnes d'air qui soulèvent */
    vent:function(B,x){B.sol(x,x+2,B.y);x+=2;var i,y;for(i=0;i<8;i++)for(y=4;y<B.H;y++)B.put(x+i,y,'~');B.arc(x+1,B.y-4,6,2);B.sp.push([x+4,3]);if(B.d>.4)B.e('b',x+4,B.y-5);x+=8;B.sol(x,x+3,B.y);return x+3},
    venthaut:function(B,x){B.sol(x,x+14,B.y);var i,y;for(i=2;i<5;i++)for(y=1;y<B.y;y++)B.put(x+i,y,'~');for(i=1;i<=7;i++)B.lig(x+6,B.y-i,3,'#');B.lig(x+6,B.y-8,3,'$');B.va(x+3,B.y-7);B.va(x+7,B.y-7);B.mob(x+11);return x+14},
    /* le château : des blocs qui apparaissent chacun leur tour, et des barres de feu */
    fantomes:function(B,x){B.sol(x,x+2,B.y);x+=2;var n=B.ri(3,4);for(var i=0;i<n;i++){x+=1;B.lig(x,B.y-(i%2),3,i%2?'b':'a');B.put(x+1,B.y-(i%2)-1,'$');B.va(x+1,B.y-(i%2));x+=3}B.sp.push([x-6,B.y-4]);x+=1;B.sol(x,x+3,B.y);return x+3},
    barres:function(B,x){B.sol(x,x+14,B.y);[4,10].forEach(function(q,i){B.put(x+q,B.y-3-(i?1:0),'M');B.e('fb',x+q+.5,B.y-2.5-(i?1:0),{n:B.d>.6?4:3,v:(i?-1:1)*(1.5+B.d*.5)})});B.lig(x+5,B.y-1,4,'$');B.sp.push([x+7,B.y-4]);return x+14},
    /* le volcan */
    geysers:function(B,x){B.sol(x,x+15,B.y);[4,8,12].forEach(function(q,i){B.e('ge',x+q,B.y,{per:3,ph:i*.9,ht:4.2})});B.lig(x+3,B.y-1,9,'$');B.boite(x+6,B.y-4,B.lot());return x+15},
    pierres:function(B,x){B.sol(x,x+2,B.y);x+=2;var n=B.ri(3,4),y=B.y;for(var i=0;i<n;i++){x+=B.d>.5?3:2;y=cl(y+B.ri(-1,1),8,B.y);B.lig(x,y,2,'R');B.put(x,y-1,'$');B.va(x+.5,y);if(i===1)B.sp.push([x,y-4]);x+=2}x+=2;B.sol(x,x+3,B.y);return x+3},
    /* l'espace */
    lasers:function(B,x){B.sol(x,x+16,B.y);[4,8,12].forEach(function(q,i){B.e('lz',x+q+.5,B.y,{per:2.6,ph:i*.85,ht:9})});B.lig(x+3,B.y-1,10,'$');return x+16},
    grandsaut:function(B,x){B.sol(x,x+3,B.y);x+=3;var n=B.ri(5,6);B.arc(x,B.y-4,n,2);x+=n;B.lig(x,B.y-1,3,'M');B.va(x+1,B.y-1);B.sp.push([x+1,B.y-5]);x+=3+n;B.sol(x,x+3,B.y);return x+3}};
  var BASE=['plat','trou','marche','caisses','piques','iles','pyramide','foule','tuyaux','ressort','mobile','grotte','grandmur'],DOUX=['plat','trou','marche','piques','trou','iles','caisses'];
  function course(B,o){
    var d=B.d,W=o.long||Math.round(84+d*70),x,avant='',prec='',n=0,anc=[],cp=[],i,f;
    B.dim(W+60,HR);B.sol(0,8,11);B.arc(5,8,3,1);x=8;
    for(i=0;i<B.w;i++)anc=anc.concat(MO[i].neuf.filter(function(k){return k!=='bassin'||!o.sansEau}));
    var base=BASE.slice(0,Math.round(6+Math.min(1,d*3+B.w*.4)*7)),neuf=MO[B.w].neuf;if(o.doux){base=DOUX;anc=[];neuf=['trou','piques'];if(B.w===1)neuf=['pont']}
    while(x<W){var q=B.R();f=n%2===1||o.neuf&&n%3?neuf[B.ri(0,neuf.length-1)]:anc.length&&q<.3?anc[B.ri(0,anc.length-1)]:base[B.ri(0,base.length-1)];
      if(f===avant&&f!=='bassin'||f===prec)f=base[(base.indexOf(f)+1+B.ri(0,2))%base.length];
      B.y=cl(B.y,o.doux?9:8,12);x=MC[f](B,x);B.va(x-1,B.y);prec=avant;avant=f;n++;
      /* un drapeau de retour tous les 40 à 50 blocs */
      if(!o.doux&&x-(cp.length?cp[cp.length-1]:0)>40&&x<W-18){B.sol(x,x+5,B.y);B.put(x+2,B.y-1,'c');cp.push(x+2);x+=5;B.va(x-1,B.y)}}
    B.y=cl(B.y,8,12);B.sol(x,x+14,B.y);B.put(x+8,B.y-1,'F');B.va(x+9,B.y);var fin=x+14;
    B.g.forEach(function(l){l.length=fin});B.W=fin;
    /* les 3 cristaux : aux endroits un peu durs prévus par les morceaux, bien répartis */
    if(!o.doux)cristaux(B,0,function(s){return s[0]/fin});
    return rendu(B,{fin:[x+8,B.y],cp:cp.length})}
  function cristaux(B,v,part){var pris=[];[.2,.5,.82].forEach(function(p){var b=null,m=9;B.sp.forEach(function(s){var e=Math.abs(part(s)-p);if(e<m&&pris.indexOf(s)<0&&s[1]>0&&!plein(B.g[s[1]][s[0]])){m=e;b=s}});
      if(!b||m>.17){/* pas d'endroit prévu par ici : au-dessus d'un bout de sol */var l=B.r.filter(function(r){return Math.abs(part(r)-p)<.16&&r[1]>3&&B.g[r[1]-3][Math.round(r[0])]===' '&&pris.every(function(q){return Math.abs(q[0]-r[0])+Math.abs(q[1]-r[1])>6})});if(l.length)b=[Math.round(l[l.length>>1][0]),l[l.length>>1][1]-3]}
      if(b){pris.push(b);B.g[b[1]][b[0]]='G'}})}
  function plein(c){return '#B?UXPRCM<>abTS^v'.indexOf(c)>=0&&c!==' '}

  /* ---------- une tour : on grimpe pendant que ça monte ---------- */
  function tour(B,o){var h=o.long||Math.round(46+B.d*34),W=20,d=B.d,y,x=9,s=1,i,n=0,R=B.R,LU=B.lune;B.dim(W,h);
    for(y=0;y<h;y++){B.lig(0,y,1,'#');B.lig(W-1,y,1,'#')}B.sol(0,W,h-3);B.va(9,h-3);y=h-3;
    while(y>8){var dy=B.ri(2,3),nx;y-=dy;/* la suivante est à côté, jamais juste au-dessus */var ec=B.ri(4,6)-(dy>2?1:0);nx=x+s*ec;if(nx<2||nx>W-6){s=-s;nx=x+s*ec}if(R()<.3)s=-s;nx=cl(nx,2,W-6);x=nx;n++;
      var t=R(),l=B.ri(3,4),c='=';if(n>2){if(B.w===1&&t<.35||B.w===8&&t<.3||d>.3&&t<.12)c='R';else if(B.w===3&&t<.35)c='C';else if(B.w===5&&t<.4)c=t<.2?'<':'>';else if(B.w===7&&t<.32)c=n%2?'a':'b';else if(t>.82&&d>.1){B.mp.push({x:nx+.5,y:y,w:3,ax:1.6,ay:0,v:1.1+d*.4});c=''}}
      if(c)B.lig(nx,y,l,c);B.va(nx+l/2-.5,y);B.lig(nx,y-1,l,'$');if(n%2===0)B.sp.push([nx+l+2<W-1&&(s<0||nx<5)?nx+l+1:nx>4?nx-2:nx+1,y-3]);if(n%4===3&&d>.08){var m=MO[B.w].mob.filter(function(k){return EN[k].vol&&k!=='pg'&&k!=='tp'})[0]||'b';B.e(m,nx>9?5:14,y-1.4)}
      if(n%7===5){B.boite(cl(nx+1,2,W-3),y-4>1?y-4:1,B.lot())}
      if(B.w===4&&n%3===1){for(i=0;i<5;i++)for(var q=0;q<3;q++)if(B.g[y+q]&&B.g[y+q][nx>9?3+i:12+i]===' ')B.put(nx>9?3+i:12+i,y+q,' ')}}
    B.lig(4,5,12,'=');if(Math.abs(y-5)>3)B.lig(x>9?6:11,7,3,'=');B.va(9,5);B.put(9,4,'F');cristaux(B,1,function(s){return 1-s[1]/h});
    return rendu(B,{dep:[9,h-3],fin:[9,5],monte:o.monte==null?44+d*34:o.monte,haut:1})}

  /* ---------- l'arène d'un boss, et les deux petits terrains des mini-jeux ---------- */
  function arene(B){B.dim(24,HR);B.sol(0,24,11);for(var y=0;y<11;y++){B.put(0,y,'#');B.put(23,y,'#')}[[4,8],[17,8]].forEach(function(p){B.lig(p[0],p[1],3,'=')});if(B.d>.5)B.lig(10,6,4,'=');B.boite(11,B.d>.5?2:7,'coeur');B.boite(12,B.d>.5?2:7,B.d>.3?'plum':'flam');B.put(3,10,'I');return rendu(B,{dep:[4,11],arene:1})}
  function piste(B){B.dim(20,12);B.sol(0,20,10);for(var y=0;y<10;y++){B.put(0,y,'#');B.put(19,y,'#')}B.lig(3,7,4,'=');B.lig(13,7,4,'=');B.lig(8,5,4,'=');B.lig(2,3,3,'=');B.lig(15,3,3,'=');B.put(9,9,'S');return rendu(B,{dep:[5,10],arene:1})}
  function vide(B){B.dim(20,12);B.lig(8,7,4,'R');return rendu(B,{dep:[9.5,7],arene:1,vide:1})}

  /* ================= la partie ================= */
  /* o : {pv: cœurs, n: joueurs, inf: on ne perd jamais (salon), auto: il court tout seul, temps, garde: [ce que chaque joueur garde]} */
  function neuf(L,o){
    o=o||{};var S={L:L,o:o,w:L.w,M:MO[L.w],g:L.g.map(function(l){return l.slice()}),t:0,ps:[],en:[],mp:[],it:[],fb:[],bp:[],fx:[],tx:[],bos:{},cr:{},cam:{x:0,y:0},pieces:0,cri:0,score:0,ko:0,fini:false,ok:false,ev:function(){},boss:null,cp:null,liq:null,mur:null,trem:0,rnd:hasard(77+L.W)};
    var n=o.n||1;for(var i=0;i<n;i++){var p={i:i,x:(L.dep[0]+i*1.1)*T,y:L.dep[1]*T-46,w:28,h:46,vx:0,vy:0,s:true,f:1,c:{g:0,d:0,h:0,b:0},pv:o.pv||3,co:0,jb:0,inv:0,an:0,sq:0,fl:0,plu:0,mag:0,star:0,bat:null,cp:0,cd:0,sw:0,dj:0,bl:0,bd:0,mu:0,on:null,mort:0,out:0,son:0,plo:0,tr:0,combo:0,ox:0,oy:0};
      if(o.garde&&o.garde[i])Object.assign(p,o.garde[i]);S.ps.push(p)}
    L.mp.forEach(function(m){S.mp.push({x0:m.x*T,y0:m.y*T,ax:m.ax*T,ay:(m.ay||0)*T,v:m.v,w:m.w*T,h:16,ph:(m.x*.7)%TAU})});
    L.en.forEach(function(e){S.en.push(bete(S,e))});
    if(L.monte!=null&&!o.calme)S.liq={y:L.H*T+140,v:L.monte*(o.vl||1)};
    if(o.fuite)S.mur={x:-420,v:o.fuite};
    if(L.k==='boss'){S.bt=1.3}
    if(L.k==='pieces'){S.pl=[];for(i=0;i<5;i++)piece(S)}
    S.cp={x:S.ps[0].x,y:S.ps[0].y,tx:-1};return S}
  function bete(S,e){var K=EN[e.k],b=Object.assign({},e,{w:K.w,h:K.h,x:e.x*T-K.w/2,y:e.y*T-K.h,vx:0,vy:0,ph:(e.ph!=null?e.ph:(e.x*.37)%2),f:-1,viv:true,act:false,mo:0,st:'va',tm:1+(e.x%3)*.4});b.x0=b.x;b.y0=b.y;b.bx=e.x*T;b.by=e.y*T;
    if(!K.vol&&K.v){b.vx=(Math.floor(e.x*7)%2?1:-1)*K.v*(1+S.L.d*.35);b.v=Math.abs(b.vx)}if(e.k==='rk'){b.viv=true;b.st='att';b.tm=.6}
    if(e.am!=null)b.am=e.am*T;if(e.ht)b.ht=e.ht*T;return b}

  /* ---------- le terrain ---------- */
  function tuile(S,x,y){if(x<0||x>=S.L.W)return S.L.vide?' ':'#';if(y<0||y>=S.L.H)return ' ';return S.g[y][x]}
  /* blocs fantômes : 'a' puis 'b', ensemble pendant 0,7 s, le temps de passer */
  var PH=1.7;function present(c,t){var k=(t/PH)%2;return c==='a'?k<1.4:k>=1||k<.4}
  function dur(c){return c==='#'||c==='B'||c==='?'||c==='U'||c==='X'||c==='P'||c==='R'||c==='C'||c==='M'||c==='<'||c==='>'}
  function touche(o,tx,ty){return o.ox+o.w>tx*T+.5&&o.ox<tx*T+T-.5&&o.oy+o.h>ty*T+.5&&o.oy<ty*T+T-.5}
  function bloc(S,tx,ty,o,t){var c=tuile(S,tx,ty);if(dur(c))return true;if((c==='a'||c==='b')&&present(c,t))return !touche(o,tx,ty);return false}
  function bute(S,o,t){var x0=Math.floor(o.x/T),x1=Math.floor((o.x+o.w-.01)/T),y0=Math.floor(o.y/T),y1=Math.floor((o.y+o.h-.01)/T);for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)if(bloc(S,x,y,o,t))return [x,y];return null}
  /* avance une boîte de vx,vy pendant dt. r : m = mur touché, p = plafond touché */
  var RZ={m:0,p:null};
  function avance(S,o,dt,g,t,ex){RZ.m=0;RZ.p=null;o.ox=o.x;o.oy=o.y;var v0=o.vy;o.vy=Math.min(1200,o.vy+g*dt);var dx=(o.vx+(ex||0))*dt,b;o.x+=dx;b=bute(S,o,t);
    if(b){if(dx>0){o.x=b[0]*T-o.w;RZ.m=1}else if(dx<0){o.x=(b[0]+1)*T;RZ.m=-1}else{o.x=o.ox}}
    var py=o.y,dy=(v0+o.vy)/2*dt;o.y+=dy;o.s=false;b=bute(S,o,t);
    if(b){if(dy>0){o.y=b[1]*T-o.h;o.s=true;o.vy=0}else{/* on rase un coin : on glisse à côté au lieu de se cogner */
        if(o.pv!=null&&dy<0){var cx=o.x+o.w/2,q;for(q=1;q<=14;q++){var s=cx<b[0]*T+T/2?-1:1,sx=o.x;o.x+=s*q;if(!bute(S,o,t)){return RZ}o.x=sx}}
        o.y=(b[1]+1)*T;RZ.p=b;o.vy=0}}
    else if(dy>=0&&!(o.tr>0)){var fy=Math.floor((o.y+o.h)/T),x0=Math.floor(o.x/T),x1=Math.floor((o.x+o.w-.01)/T);for(var i=x0;i<=x1;i++)if(tuile(S,i,fy)==='='&&py+o.h<=fy*T+2){o.y=fy*T-o.h;o.vy=0;o.s=true;break}}
    return RZ}
  function sur(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
  function mpx(m,t){return m.x0+Math.sin(t*m.v+m.ph)*m.ax}function mpy(m,t){return m.y0+Math.sin(t*m.v+m.ph)*m.ay}

  /* ---------- le joueur. Sert aussi au robot, sur une copie : ici, rien ne change dans la partie ---------- */
  var SAUT=-890;
  function bouge(S,p,dt,t){
    var M=S.M,c=p.c,g0=M.gr,ty=Math.floor((p.y+p.h*.45)/T),tx=Math.floor((p.x+p.w/2)/T),ici=tuile(S,tx,ty),eau=ici==='w',air=ici==='~'&&p.y>T*1.2,dir=(c.d?1:0)-(c.g?1:0),ex=0,mx=(eau?235:330)*(p.star>0?1.15:1)*(p.len>0?.6:1)*(S.vit||1);p.eau=eau;p.eve='';
    if(S.o.auto)dir=1;if(p.son>0){p.son-=dt;dir=0}if(p.bl>0){p.bl-=dt;dir=p.bd}
    if(p.on){var m=p.on;p.x+=mpx(m,t)-mpx(m,t-dt);p.y=mpy(m,t)-p.h;if(p.on.ay)p.vy=0}
    var bas=p.s&&!p.on?tuile(S,tx,Math.floor((p.y+p.h+3)/T)):' ',fr=p.s&&!p.on&&(bas==='#'||bas==='U')?M.fr:1;if(bas==='<')ex=-120;if(bas==='>')ex=120;
    var ac=p.s?2900*Math.max(.34,fr):eau?1500:2100,fre=p.s?3200*fr:eau?500:850;
    if(dir){if(p.vx*dir<0)ac*=1.35*(p.s?Math.max(.6,fr):1);p.vx+=dir*ac*dt;p.f=dir}else{var de=fre*dt;p.vx=Math.abs(p.vx)<=de?0:p.vx-Math.sign(p.vx)*de}
    if(Math.abs(p.vx)>mx)p.vx=Math.sign(p.vx)*Math.max(mx,Math.abs(p.vx)-2600*dt);
    p.co=p.s||p.on?.1:Math.max(0,p.co-dt);p.jb=Math.max(0,p.jb-dt);p.tr=Math.max(0,p.tr-dt);if(p.s||p.on){p.dj=0;p.plo=0}p.mc=Math.max(0,(p.mc||0)-dt);
    if(c.b&&p.s&&bas==='='){p.tr=.22;p.s=false;p.co=0}
    if(p.jb>0&&!(p.son>0)){
      if(eau){var des=tuile(S,tx,ty-1);p.vy=des==='w'?-400:SAUT*.94;p.jb=0;p.eve='nage';p.sq=-.4}
      else if(p.co>0){p.vy=SAUT;p.vx*=1.04;p.jb=0;p.co=0;p.s=false;p.on=null;p.eve='saut';p.sq=-.7;p.reb=0}
      else if(p.mc>0){p.vy=SAUT*.92;p.vx=-p.md*370;p.f=-p.md;p.bl=.15;p.bd=-p.md;p.jb=0;p.mc=0;p.eve='mur';p.sq=-.6;p.reb=0;p.plo=0}
      else if(p.plu&&!p.dj){p.vy=SAUT*.88;p.dj=1;p.jb=0;p.eve='double';p.sq=-.6;p.reb=0;p.plo=0}}
    if(!c.h&&p.vy<-330&&!p.reb&&!eau&&!air)p.vy=-330;if(p.vy>=0)p.reb=0;
    var g=(p.vy<0?2500:3000)*g0,vmax=1200;
    if(eau){g=880;vmax=c.b?330:170;p.plo=0}else if(air){g=-3400;if(p.vy<-430)p.vy=Math.min(-430,p.vy+2600*dt);p.plo=0}
    else if(p.plo){g=0;p.vy=1080;p.vx*=.9}
    else if(c.h&&p.vy>0&&(p.plu||p.bat&&BAT[p.bat.k].vole))vmax=130;
    else if(p.glm&&p.vy>0)vmax=150;
    if(p.vy>vmax)p.vy=Math.max(vmax,p.vy-5200*dt);
    var solA=p.s,y0=p.y,r=avance(S,p,dt,p.on?0:g,t,ex);
    if(r.m)p.vx=0;
    /* contre un mur, on glisse doucement et on peut rebondir dessus */
    p.glm=0;if(!p.s&&!eau&&r.m&&dir===r.m&&!p.on){var mh=Math.floor((p.y+10)/T),mt=r.m>0?Math.floor((p.x+p.w+2)/T):Math.floor((p.x-2)/T);if(bloc(S,mt,mh,p,t)&&mt>=0&&mt<S.L.W){p.mc=.13;p.md=r.m;if(p.vy>0)p.glm=r.m}}
    p.pl=r.p;p.on=null;
    if(p.vy>=0&&!(p.tr>0))for(var i=0;i<S.mp.length;i++){var q=S.mp[i],qx=mpx(q,t),qy=mpy(q,t);if(p.x+p.w>qx+2&&p.x<qx+q.w-2&&y0+p.h<=mpy(q,t-dt)+6&&p.y+p.h>=qy-1){p.y=qy-p.h;p.vy=0;p.s=true;p.on=q}}
    /* champignons et ressorts */
    if(p.s&&!p.on){var fy=Math.floor((p.y+p.h+2)/T);for(i=Math.floor((p.x+3)/T);i<=Math.floor((p.x+p.w-3)/T);i++)if(tuile(S,i,fy)==='C'){p.vy=c.h?-1130:-900;p.s=false;p.co=0;p.reb=1;p.sq=-.8;p.eve='champi';p.cx=i;p.cy=fy;p.dj=0;p.plo=0;break}}
    if(p.vy>=0){fy=Math.floor((p.y+p.h-6)/T);i=Math.floor((p.x+p.w/2)/T);if(tuile(S,i,fy)==='S'&&p.y+p.h>fy*T+20){p.vy=-1330;p.y=fy*T+20-p.h;p.s=false;p.co=0;p.reb=1;p.sq=-.9;p.eve='ressort';p.cx=i;p.cy=fy;p.dj=0;p.plo=0}}
    if(p.s&&!solA)p.eve=p.eve||'pose';
    if(p.s&&Math.abs(p.vx)>20)p.an+=Math.abs(p.vx)*dt*.042;else if(eau)p.an+=dt*6}
  /* ce que le joueur touche : piques, vide, lave. 0 rien, 1 ça fait mal, 2 il tombe */
  function mal(S,p,t){if(p.y>S.L.H*T+30)return 2;if(S.liq&&p.y+p.h>S.liq.y+S.liq.v*(t-S.t)+10)return 2;if(S.mur&&p.x<S.mur.x+S.mur.v*(t-S.t)-10)return 2;
    for(var y=Math.floor(p.y/T);y<=Math.floor((p.y+p.h-1)/T);y++)for(var x=Math.floor((p.x+5)/T);x<=Math.floor((p.x+p.w-5)/T);x++){var c=tuile(S,x,y);if(c==='^'&&p.y+p.h>y*T+20)return 1;if(c==='v'&&p.y<y*T+26)return 1}return 0}

  /* ---------- les bestioles et les pièges qui suivent l'horloge ---------- */
  function place(e,t){
    if(e.k==='b'){e.x=e.x0+Math.sin(t*1.25+e.ph*3)*100;e.y=e.y0+Math.sin(t*3+e.ph)*16;e.f=Math.cos(t*1.25+e.ph*3)>0?1:-1}
    else if(e.k==='pg'){var u=((t*92+e.ph*300)%1040);e.x=e.x0+(u<520?u-260:780-u);e.f=u<520?1:-1;e.y=e.y0+Math.sin(t*2.4+e.ph)*12}
    else if(e.k==='fi'){e.x=e.x0+Math.sin(t*1.1+e.ph*2)*e.am;e.f=Math.cos(t*1.1+e.ph*2)>0?1:-1;e.y=e.y0+Math.sin(t*2)*6}
    else if(e.k==='me')e.y=e.y0+Math.sin(t*1.3+e.ph)*e.am;
    else if(e.k==='sc'){var s=Math.sin(t*e.v+e.ph)*e.am;if(e.ver)e.y=e.y0+30+s;else{e.x=e.x0+s;e.y=e.y0+30}}
    else if(e.k==='pl'){var c=(t+e.ph*1.7)%4.2;e.out=c<1.6?0:c<2?(c-1.6)/.4:c<3.8?1:1-(c-3.8)/.4;e.h=Math.max(1,e.out*52);e.y=e.by-e.h}
    else if(e.k==='j'){c=(t+e.ph*1.3)%2.9;var v=1010,g=1750;e.y=c<2*v/g?e.by+40-(v*c-g*c*c/2):e.by+60;e.vy=-v+g*c}
    else if(e.k==='ge'||e.k==='lz'){c=(t+e.ph)%e.per;var on=e.k==='ge'?1.1:1.15,av=.55;/* av : ça prévient avant */e.out=c<av?-c/av:c<av+.12?(c-av)/.12:c<av+on?1:c<av+on+.12?1-(c-av-on)/.12:0;e.h=e.out>0?e.out*e.ht:1;e.y=e.by-e.h}
    else if(e.k==='fb'){e.a=t*e.v+e.ph;e.x=e.bx-12;e.y=e.by-12}
    else if(e.k==='vo'){e.x=e.x0+e.vx*(t-e.t0);e.y=e.y0+Math.sin((t-e.t0)*2.4+e.ph)*e.am}}
  /* est-ce que cette bestiole touche le joueur ? */
  function croque(e,p){
    if(e.k==='fb'){for(var i=1;i<=e.n;i++){var x=e.bx+Math.cos(e.a)*i*27,y=e.by+Math.sin(e.a)*i*27;if(x>p.x-9&&x<p.x+p.w+9&&y>p.y-9&&y<p.y+p.h+9)return true}return false}
    if(e.k==='pl'&&e.out<.35||e.k==='tp'&&e.out<.5||(e.k==='ge'||e.k==='lz')&&e.out<.6)return false;
    if(e.k==='sc'||e.k==='rk'){var r=e.w/2-6,cx=cl(e.x+e.w/2,p.x,p.x+p.w)-e.x-e.w/2,cy=cl(e.y+e.h/2,p.y,p.y+p.h)-e.y-e.h/2;return cx*cx+cy*cy<r*r}
    var q=e.k==='lz'?0:4;return p.x+q<e.x+e.w&&p.x+p.w-q>e.x&&p.y+3<e.y+e.h&&p.y+p.h>e.y}

  /* ---------- effets ---------- */
  function eclat(S,x,y,c,n,v,s){if(S.sobre)n=Math.ceil(n/3);for(var i=0;i<n;i++){var a=Math.random()*TAU,f=(.3+Math.random()*.7)*(v||240);S.fx.push({x:x,y:y,vx:Math.cos(a)*f,vy:Math.sin(a)*f-80,t:.35+Math.random()*.35,d:.7,c:c,s:(s||5)*(.6+Math.random()*.8),k:'o'})}}
  function poussiere(S,x,y,n,dx){for(var i=0;i<n;i++)S.fx.push({x:x+(Math.random()-.5)*16,y:y-2,vx:(dx||0)+(Math.random()-.5)*110,vy:-20-Math.random()*50,t:.35+Math.random()*.2,d:.5,c:'p',s:5+Math.random()*5,k:'p'})}
  function mot(S,x,y,s,c){S.tx.push({x:x,y:y,s:s,t:0,c:c||'#fff'})}
  function points(S,n,x,y){S.score+=n;if(x!=null&&S.o.points)mot(S,x,y,'+'+n)}
  function secoue(S,n){S.trem=Math.max(S.trem,n)}

  /* ---------- ce qui arrive au joueur ---------- */
  function garde(p){return {pv:p.pv,fl:p.fl,plu:p.plu,bat:p.bat,out:p.out}}
  function blesse(S,p,dir){if(p.inv>0||p.star>0||p.mort||p.out||S.fini||S.dieu)return;
    if(S.o.inf||S.L.k==='pieces'){p.inv=1.5;p.son=.45;p.vy=-430;p.vx=(dir||-p.f)*260;p.s=false;p.on=null;secoue(S,6);S.ev('mal',p);if(S.L.k==='pieces'){var n=Math.min(S.pieces,3);S.pieces-=n;if(n)mot(S,p.x+14,p.y-14,'-'+n,'#ff6a4a')}return}
    var perdu=p.fl||p.plu;p.fl=0;p.plu=0;p.pv--;S.touche=(S.touche||0)+1;secoue(S,8);S.ev('mal',p);S.gele=.07;
    if(perdu)mot(S,p.x+14,p.y-16,'Bonus perdu','#ffb08a');if(p.pv<=0){meurt(S,p);return}
    p.inv=1.8;p.vy=-430;p.vx=(dir||-p.f)*250;p.s=false;p.on=null;p.son=.18}
  function tombe(S,p){if(p.mort||p.out||S.fini)return;if(S.dieu&&!S.L.vide){p.vy=-1300;p.reb=1;p.y=Math.min(p.y,S.L.H*T);return}if(!S.o.inf){p.pv--;S.touche=(S.touche||0)+1;p.fl=0;p.plu=0}secoue(S,9);eclat(S,p.x+14,Math.min(p.y,S.L.H*T-10),S.liqC||'#fff',12,340);S.ev('tombe',p);if(p.pv<=0){p.pv=0;p.out=1;p.mort=1;sortie(S);return}p.mort=S.o.inf?.9:.8;p.vx=p.vy=0}
  function meurt(S,p){p.pv=0;p.out=1;p.mort=1.4;p.vy=-620;p.vx=0;sortie(S)}
  function sortie(S){if(S.ps.every(function(p){return p.out}))finir(S,false,'vie')}
  function finir(S,ok,why){if(S.fini)return;S.fini=true;S.ok=ok;S.why=why;S.ft=0;S.ev('fin',ok)}
  /* retour au dernier drapeau (à deux : à côté de l'autre) */
  function revient(S,p){var m=S.ps.filter(function(q){return q!==p&&!q.mort&&!q.out})[0];p.mort=0;p.inv=2.2;p.vx=p.vy=0;p.on=null;p.plo=0;p.bl=0;p.son=0;p.glm=0;p.combo=0;p.co=0;p.jb=0;
    if(m){p.x=m.x;p.y=m.y-10}else if(S.L.haut){/* dans une tour : la dernière plateforme au-dessus de la lave */var b=null,lim=S.liq?S.liq.y-190:1e9;S.L.r.forEach(function(r){if(r[1]*T<lim&&(!b||r[1]>b[1]))b=r});b=b||S.L.r[S.L.r.length-1];p.x=b[0]*T+10;p.y=b[1]*T-p.h-2;p.sou=1.2}else if(S.o.auto){/* il court tout seul : on repart juste avant l'endroit raté */b=S.L.r[0]||[4,11];S.L.r.forEach(function(r){if(r[0]*T<p.x-T*1.5)b=r});p.x=b[0]*T;p.y=b[1]*T-p.h-2;p.sou=.9;if(S.mur)S.mur.x=p.x-560}else{p.x=S.cp.x;p.y=S.cp.y;if(S.mur)S.mur.x=p.x-560}
    p.apx=p.x;S.ev('revient',p)}
  function bonus(S,p,k,x,y){if(k==='coeur'){p.pv=Math.min(5,p.pv+1);S.ev('mot','+1 cœur','#ff6a7a')}else if(k==='flam'){p.fl=1;S.ev('mot','Flamme !','#ff9a3a')}else if(k==='plum'){p.plu=1;S.ev('mot','Plume : double saut !','#fff')}else if(k==='mag'){p.mag=15;S.ev('mot','Trèfle : les pièces viennent à toi !','#7be07a')}else if(k==='star'){p.star=9;S.ev('mot','Invincible !','#f3c623')}
    p.inv=Math.max(p.inv,.3);S.ev('bonus',k);points(S,100);eclat(S,x,y,'#fff6c8',14,300)}
  function prend(S,p,x,y){S.pieces++;points(S,10);S.ev('piece',p);if(S.fx.length<140)S.fx.push({x:x,y:y,vx:0,vy:-60,t:.3,d:.3,c:'#ffe27a',s:14,k:'e'})}
  function casse(S,x,y){S.g[y][x]=' ';points(S,5);S.ev('casse');for(var i=0;i<6;i++)S.fx.push({x:x*T+12+(i%2)*24,y:y*T+10+(i%3)*14,vx:(i%2?1:-1)*(90+Math.random()*130),vy:-300-Math.random()*260,t:1,d:1,c:'b',s:13,k:'b',r:Math.random()*6})}
  function tape(S,p,x,y){var c=tuile(S,x,y),k=x+','+y;
    if(c==='?'){S.g[y][x]='U';S.bos[k]=.22;var it=S.L.it[k]||'pi';if(it==='pi'){prend(S,p,x*T+24,y*T-20);S.pieces+=2;S.fx.push({x:x*T+24,y:y*T-14,vx:0,vy:-420,t:.45,d:.45,c:'',s:15,k:'$'})}else{S.it.push({k:it,x:x*T+8,y:y*T,w:32,h:32,vx:0,vy:0,m:.4,y0:y*T});S.ev('boite')}}
    else if(c==='B')casse(S,x,y);else if(c==='#'||c==='U'||c==='M')S.ev('cogne');else return;
    S.en.forEach(function(e){if(e.viv&&!e.mo&&Math.abs(e.y+e.h-y*T)<8&&e.x+e.w>x*T&&e.x<x*T+T)bat(S,e,p)})}
  /* une bestiole battue. ecr : écrasée par un saut (sinon elle s'envole) */
  function bat(S,e,p,ecr){if(!e.viv||e.mo)return;e.mo=ecr?.35:1.3;e.ecr=ecr;S.ko++;if(!ecr){e.vy=-480;e.vx=(p?p.x<e.x?1:-1:1)*140}var n=50;
    if(ecr&&p){p.combo++;n=50*Math.min(8,Math.pow(2,p.combo-1));if(p.combo>1)mot(S,e.x+e.w/2,e.y-12,'×'+p.combo,'#f3c623')}points(S,n,e.x+e.w/2,e.y-(p&&p.combo>1?34:8));eclat(S,e.x+e.w/2,e.y+e.h/2,'#fff',7,240,4);S.ev(ecr?'ecrase':'bat',p);S.gele=Math.max(S.gele||0,.035)}

  /* ---------- taper : bâton, mains nues ou flamme ---------- */
  function frappe(S,p){if(!p||p.mort||p.out||S.fini||p.cd>0||p.son>0)return;var st=p.bat&&BAT[p.bat.k],R=st?st.r:30,ok=0;p.swd=st&&st.vite?.18:.26;p.sw=p.swd;p.cd=p.swd+.05;S.ev('coup',p);
    var z={x:p.f>0?p.x+p.w-8:p.x-R+8,y:p.y-8,w:R,h:p.h+10};p.zone=z;
    S.en.forEach(function(e){if(!e.viv||e.mo||!e.act||!EN[e.k]||!sur(z,e)||e.k==='pl'&&e.out<.3||e.k==='tp'&&e.out<.4)return;if(e.k==='st'&&e.st==='va'){return}if(!EN[e.k].h2)return;if((e.k==='t'||e.k==='es')&&e.st!=='va'){e.st='gli';e.vx=p.f*620;e.gr=.25;ok=1;return}bat(S,e,p);ok=1});
    if(S.boss&&!S.boss.mo&&sur(z,S.boss)){frappeBoss(S,S.boss,st?.5:.25);ok=1}
    S.bp=S.bp.filter(function(b){if(b.k==='ecl'||b.k==='onde'||!sur(z,b))return true;eclat(S,b.x+b.w/2,b.y+b.h/2,'#fff',6);ok=1;return false});
    var ty=Math.floor((p.y+p.h/2)/T),x1=Math.floor((p.f>0?p.x+p.w+R*.6:p.x-R*.6)/T),x0=Math.floor((p.f>0?p.x+p.w+4:p.x-4)/T);[x0,x1].some(function(x){var c=tuile(S,x,ty);if(c==='B'||c==='?'){tape(S,p,x,ty);ok=1;return true}return dur(c)});
    if(ok){secoue(S,3);S.ev('touche');if(st&&--p.bat.n<=0){mot(S,p.x+14,p.y-14,st.n+' : cassé !','#ffb08a');eclat(S,p.x+14+p.f*24,p.y+20,'#b98a5a',10,280);p.bat=null}}return ok}
  function lance(S,p){if(!p||!p.fl||p.mort||p.out||S.fini||p.cd>0)return;if(S.fb.filter(function(f){return f.o===p.i}).length>2)return;p.cd=.24;p.sw=.12;p.swd=.12;S.fb.push({x:p.x+p.w/2+p.f*14-9,y:p.y+14,w:18,h:18,vx:p.f*560,vy:60,t:2,o:p.i,s:false});S.ev('flamme')}
  /* une seule touche pour tout : la flamme si on l'a, sinon on tape */
  function action(S,p){if(p.fl)lance(S,p);else frappe(S,p)}
  function saute(S,p){p.jb=.13}
  function plonge(S,p){if(p.s||p.on||p.eau||p.mort||p.out||p.plo||S.fini||p.son>0)return;p.plo=1;p.reb=0;S.ev('plonge')}

  /* ================= une image de jeu ================= */
  function pas(S,dt){if(S.gele>0){S.gele-=dt;if(!S.fini)return}var n=Math.max(1,Math.ceil(dt/.0125));for(var i=0;i<n;i++)tic(S,dt/n);camera(S,dt);effets(S,dt)}
  function vivants(S){return S.ps.filter(function(p){return !p.mort&&!p.out})}
  function proche(S,x){var b=null,m=1e9;S.ps.forEach(function(p){if(p.mort||p.out)return;var d=Math.abs(p.x-x);if(d<m){m=d;b=p}});return b}
  function tic(S,dt){var k,q,L=S.L;S.t+=dt;if(S.fini)S.ft+=dt;var t=S.t;
    for(k in S.bos)if((S.bos[k]-=dt)<=0)delete S.bos[k];
    for(k in S.cr){S.cr[k]+=dt;q=k.split(',');var cx=+q[0],cy=+q[1];if(S.cr[k]>=.5&&S.g[cy][cx]==='R'){S.g[cy][cx]=' ';S.fx.push({x:cx*T+24,y:cy*T+10,vx:0,vy:40,t:.9,d:.9,c:'r',s:20,k:'b',r:.2});S.ev('croule')}
      if(S.cr[k]>4&&!S.L.vide){if(S.ps.some(function(p){return sur(p,{x:cx*T,y:cy*T,w:T,h:T})}))S.cr[k]=3.7;else{S.g[cy][cx]='R';delete S.cr[k]}}}
    if(S.liq&&(!S.fini||S.o.net)){var ha=1e9;S.ps.forEach(function(p){if(!p.out)ha=Math.min(ha,p.y)});if(t>2.2){S.liq.y-=S.liq.v*dt;S.liq.v+=dt*(S.o.acc||0);if(!S.o.inf&&!S.o.net&&S.liq.y-ha>620)S.liq.y=ha+620}}
    if(S.mur&&!S.fini&&t>1.2){S.mur.x+=S.mur.v*dt;var av=0;S.ps.forEach(function(p){av=Math.max(av,p.x)});if(av-S.mur.x>760)S.mur.x=av-760}
    S.ps.forEach(function(p){joueur(S,p,dt,t)});
    if(L.k==='boss'&&!S.boss&&!S.vaincu){S.bt-=dt;if(S.bt<=0)entreBoss(S)}
    if(S.boss)pasBoss(S,S.boss,dt);
    if(L.k==='pieces')pasPieces(S,dt);if(L.vide)pasRebond(S,dt);
    bonusPas(S,dt);flammes(S,dt);S.en.forEach(function(e){pasBete(S,e,dt,t)});tirs(S,dt);
    S.en=S.en.filter(function(e){return e.viv});
    if(S.o.temps&&!S.fini&&t>=S.o.temps)finir(S,S.L.k==='pieces','temps')}

  function joueur(S,p,dt,t){
    ['inv','cd','sw','mag','star','len'].forEach(function(k){p[k]=Math.max(0,(p[k]||0)-dt)});p.sq+=(0-p.sq)*Math.min(1,dt*11);
    if(p.out){if(p.mort){p.vy+=1700*dt;p.y+=p.vy*dt}return}
    if(p.mort){p.mort-=dt;if(p.mort<=0){p.mort=0;if(!S.fini)revient(S,p)}return}
    if(S.fini&&S.ok){/* il fête ça */p.c={g:0,d:0,h:0,b:0};if(p.s&&S.ft>.25){p.vy=-420;p.s=false;p.reb=1}}
    if(p.sou>0){/* il attend dans une bulle au-dessus de la lave */p.sou-=dt;if(p.jb>0||p.c.g||p.c.d)p.sou=0;return}
    var avant=p.vy;bouge(S,p,dt,t);
    if(p.eve){var y=p.y+p.h,x=p.x+p.w/2;if(p.eve==='pose'){if(avant>380){p.sq=.5;poussiere(S,x,y,4);S.ev('pose')}p.combo=0}else{S.ev(p.eve,p);if(p.eve!=='nage')poussiere(S,x,y,5);if(p.eve==='champi'||p.eve==='ressort')S.bos[p.cx+','+p.cy]=.22;if(p.eve==='mur')poussiere(S,p.md>0?p.x+p.w:p.x,p.y+20,4,-p.md*60)}}
    if(p.s&&p.combo)p.combo=0;
    if(p.pl){var hx=Math.floor((p.x+p.w/2)/T);tape(S,p,dur(tuile(S,hx,p.pl[1]))?hx:p.pl[0],p.pl[1])}
    /* le plongeon casse les briques et fait trembler le sol */
    if(p.s&&avant>1000&&p.pv!=null&&p.pf){secoue(S,7);S.ev('boum');poussiere(S,p.x+14,p.y+p.h,10);var by=Math.floor((p.y+p.h+4)/T);for(var bx=Math.floor((p.x+2)/T);bx<=Math.floor((p.x+p.w-2)/T);bx++){var bc=tuile(S,bx,by);if(bc==='B'||bc==='?'){if(bc==='B'){casse(S,bx,by);p.vy=0}else tape(S,p,bx,by)}}S.en.forEach(function(e){if(e.viv&&!e.mo&&e.act&&EN[e.k].t&&Math.abs(e.x+e.w/2-p.x-14)<96&&Math.abs(e.y+e.h-p.y-p.h)<20)bat(S,e,p)})}p.pf=p.plo;
    if(p.s&&!p.on){var fy=Math.floor((p.y+p.h+2)/T);for(var i=Math.floor((p.x+2)/T);i<=Math.floor((p.x+p.w-2)/T);i++)if(tuile(S,i,fy)==='R'&&S.cr[i+','+fy]==null){S.cr[i+','+fy]=S.L.vide?-1.6:0;S.ev('craque')}}
    if(p.s&&Math.abs(p.vx)>250&&Math.random()<dt*9)poussiere(S,p.x+14-p.f*10,p.y+p.h,1,-p.f*30);if(p.glm&&Math.random()<dt*20)poussiere(S,p.glm>0?p.x+p.w:p.x,p.y+30,1);if(p.eau&&Math.random()<dt*4)S.fx.push({x:p.x+14,y:p.y+8,vx:0,vy:-70,t:.9,d:.9,c:'',s:4,k:'u'});
    /* les cases traversées */
    for(var ty=Math.floor((p.y+2)/T);ty<=Math.floor((p.y+p.h-1)/T);ty++)for(var tx=Math.floor((p.x+2)/T);tx<=Math.floor((p.x+p.w-2)/T);tx++){var c=tuile(S,tx,ty);
      if(c==='$'){S.g[ty][tx]=eauPres(S,tx,ty);prend(S,p,tx*T+24,ty*T+24)}
      else if(c==='G'){S.g[ty][tx]=eauPres(S,tx,ty);S.cri++;points(S,200);eclat(S,tx*T+24,ty*T+24,'#8ff0ff',22,380);S.ev('cristal',S.cri)}
      else if(c==='I'&&!p.bat){S.g[ty][tx]=' ';var k=hach(tx*31+S.w*7)%BAT.length;p.bat={k:k,n:BAT[k].d};S.ev('baton',k)}
      else if(c==='c'&&S.cp.tx!==tx){S.cp={x:tx*T+10,y:(ty+1)*T-p.h-1,tx:tx};S.ev('drapeau');eclat(S,tx*T+24,ty*T,'#f3c623',14,260);S.ps.forEach(function(m){if(m.out&&!S.fini){m.out=0;m.pv=2;m.mort=.01;S.ev('mot','De retour !','#fff')}})}
      else if(c==='F')arrive(S,p,tx)}
    if(S.L.fin&&!S.L.haut&&p.x+20>S.L.fin[0]*T+24)arrive(S,p,S.L.fin[0]);if(S.L.haut&&p.s&&Math.abs(p.y+p.h-S.L.fin[1]*T)<4)arrive(S,p,S.L.fin[0]);
    if(p.mag>0){var x0=p.x+14,y0=p.y+20;for(ty=Math.floor(y0/T)-3;ty<=Math.floor(y0/T)+3;ty++)for(tx=Math.floor(x0/T)-3;tx<=Math.floor(x0/T)+3;tx++)if(tuile(S,tx,ty)==='$'){S.g[ty][tx]=eauPres(S,tx,ty);S.fx.push({x:tx*T+24,y:ty*T+24,vx:0,vy:0,t:2,d:2,c:'',s:14,k:'a',p:p})}}
    var m=mal(S,p,t);if(m===2)tombe(S,p);else if(m)blesse(S,p,p.vx>0?-1:1)}
  /* on peut toucher le mât à n'importe quelle hauteur : plus c'est haut, plus ça rapporte */
  function arrive(S,p,x){if(S.fini)return;var h=cl(Math.round((S.L.fin[1]*T-p.y-p.h)/T*2)/2,0,5);S.haut=h;points(S,500+h*100);S.arr=S.t;eclat(S,x*T+24,p.y,'#f3c623',30,460);finir(S,true,'arrive')}
  function eauPres(S,x,y){return tuile(S,x-1,y)==='w'||tuile(S,x+1,y)==='w'?'w':tuile(S,x-1,y)==='~'||tuile(S,x+1,y)==='~'?'~':' '}

  function bonusPas(S,dt){S.it=S.it.filter(function(b){if(b.m>0){b.m-=dt;b.y=b.y0-(1-Math.max(0,b.m)/.4)*36;if(b.m<=0){b.vx=b.k==='plum'||b.k==='flam'?0:b.k==='star'?150:90}return true}
      var r=avance(S,b,dt,b.k==='plum'&&b.vy>40?0:2100,S.t);if(r.m)b.vx=-b.vx;if(b.k==='star'&&b.s)b.vy=-620;if(b.y>S.L.H*T+60)return false;
      for(var i=0;i<S.ps.length;i++){var p=S.ps[i];if(!p.mort&&!p.out&&sur(p,b)){bonus(S,p,b.k,b.x+16,b.y+16);return false}}return true})}
  function flammes(S,dt){S.fb=S.fb.filter(function(f){f.t-=dt;var r=avance(S,f,dt,2000,S.t);if(f.s)f.vy=-430;if(r.m||r.p||f.t<=0||f.y>S.L.H*T||S.fb.length>8){eclat(S,f.x+9,f.y+9,'#ff9a3a',6,200);return false}if(Math.random()<dt*30)S.fx.push({x:f.x+9,y:f.y+9,vx:0,vy:-20,t:.25,d:.25,c:'#ffb04a',s:6,k:'o'});
      for(var i=0;i<S.en.length;i++){var e=S.en[i];if(e.viv&&!e.mo&&e.act&&EN[e.k].h2&&sur(f,e)&&!(e.k==='pl'&&e.out<.3)&&!(e.k==='tp'&&e.out<.4)){bat(S,e,{x:f.x-f.vx,combo:0});eclat(S,f.x+9,f.y+9,'#ff9a3a',8,240);return false}}
      if(S.boss&&!S.boss.mo&&sur(f,S.boss)){frappeBoss(S,S.boss,1/3);eclat(S,f.x+9,f.y+9,'#ff9a3a',6);return false}return f.x>S.cam.x-90&&f.x<S.cam.x+1100})}

  function pasBete(S,e,dt,t){if(!e.viv)return;var K=EN[e.k]||EN.b;
    if(!e.act){if(S.ps.some(function(p){return Math.abs(p.x-e.x)<820&&Math.abs(p.y-e.y)<760}))e.act=true;else return}
    if(e.mo){e.mo-=dt;if(!e.ecr){e.vy+=2100*dt;e.y+=e.vy*dt;e.x+=e.vx*dt}if(e.mo<=0)e.viv=false;return}
    if(K.vol||e.k==='vo'){
      if(e.k==='tp'){/* la taupe sort près du joueur */var c0=((t-dt)*1+e.ph)%3.8,c=(t+e.ph)%3.8;if(c<c0){var g=proche(S,e.x);if(g){var nx=cl(g.x-3,e.x0-110,e.x0+110),bx=Math.floor((nx+17)/T),by=Math.round(e.by/T);if(dur(tuile(S,bx,by))&&!dur(tuile(S,bx,by-1)))e.x=nx}}e.out=c<1.9?(c>1.5?-.1:0):c<2.2?(c-1.9)/.3:c<3.5?1:1-(c-3.5)/.3;e.h=Math.max(1,e.out*32);e.y=e.by-e.h}
      else if(e.k==='fa'){/* le fantôme avance seulement quand on lui tourne le dos */g=proche(S,e.x);if(g){var d=g.x-e.x,vu=d*g.f<0;e.vu=vu;e.f=d>0?1:-1;if(!vu&&Math.abs(d)<640){var l=Math.hypot(d,g.y-e.y)||1;e.x+=d/l*92*dt;e.y+=(g.y-e.y)/l*70*dt}}}
      else if(e.k==='al'){g=proche(S,e.x);e.y=e.y0+Math.sin(t*2+e.ph)*14;if(g){e.x+=cl(g.x-e.x,-1,1)*Math.min(70,Math.abs(g.x-e.x))*dt;e.x=cl(e.x,e.x0-200,e.x0+200);e.tm-=dt;if(e.tm<=0&&Math.abs(g.x-e.x)<60&&g.y>e.y){e.tm=2.4;S.bp.push({k:'zap',x:e.x+20,y:e.y+30,w:12,h:20,vx:0,vy:300,g:0,t:2.5});S.ev('tir')}}}
      else if(e.k==='st'){/* la stalactite tremble puis tombe */if(e.st==='va'){e.y=e.by;g=proche(S,e.x);if(g&&Math.abs(g.x+14-e.bx+g.vx*-.25)<70&&g.y>e.y){e.st='tr';e.tm=.38;S.ev('craque')}}else if(e.st==='tr'){e.tm-=dt;if(e.tm<=0){e.st='to';e.vy=0}}else{e.vy=Math.min(900,e.vy+2300*dt);e.y+=e.vy*dt;if(dur(tuile(S,Math.floor(e.bx/T),Math.floor((e.y+e.h)/T)))||e.y>S.L.H*T){e.viv=false;eclat(S,e.bx,e.y+e.h-6,'#dff2ff',10,260);S.ev('brise')}}}
      else place(e,t);
      if(e.k==='pg'){g=proche(S,e.x);e.tm-=dt;if(e.tm<=0&&g&&Math.abs(g.x-e.x)<80&&g.y>e.y){e.tm=2.6;S.bp.push({k:'fie',x:e.x+14,y:e.y+24,w:12,h:12,vx:e.f*30,vy:60,g:1000,t:3})}}
      if(e.k==='vo'&&(e.x<-160||e.x>S.L.W*T+160))e.viv=false}
    else if(e.k==='rk'){/* un rocher part toutes les quelques secondes */
      if(e.st==='att'){e.tm-=dt;if(e.tm<=0){e.st='ro';e.x=e.x0;e.y=e.y0;e.vx=-235;e.vy=0;e.r=0}}
      else{var r=avance(S,e,dt,2300,t);e.r+=e.vx*dt/29;if(r.m||e.x<e.x1*T||e.y>S.L.H*T){eclat(S,e.x+29,e.y+29,'#a8744a',12,280,7);e.st='att';e.tm=e.per}}}
    else{r=avance(S,e,dt,2500,t);if(r.m){e.vx=-e.vx;if(e.st!=='gli')e.vx=Math.sign(e.vx||1)*e.v}
      if(e.k==='gr'&&e.s){e.vx=0;e.tm-=dt;if(e.tm<=0){g=proche(S,e.x);var s=g?g.x<e.x?-1:1:-1,ax=Math.floor((e.x+18+s*110)/T);if(!solSous(S,ax,Math.floor((e.y+e.h)/T)))s=-s;e.vy=-740;e.vx=s*170;e.f=s;e.s=false;e.tm=1.1+S.rnd()*.7}}
      else if(e.k!=='gr'&&e.vx)e.f=e.vx>0?1:-1;
      if(e.k==='po'&&e.s&&S.rnd()<dt*.6)e.vy=-480;
      if(e.k==='ro'){g=proche(S,e.x);e.tm-=dt;if(e.tm<=0&&g&&Math.abs(g.y-e.y)<70&&Math.abs(g.x-e.x)<430){if(!e.vise){e.vise=1;e.tm=.45;e.vx=0;e.f=g.x>e.x?1:-1}else{e.vise=0;e.tm=2.4;e.vx=e.f*e.v;S.bp.push({k:'zap',x:e.x+18+e.f*20,y:e.y+10,w:20,h:12,vx:e.f*290,vy:0,g:0,t:2.2});S.ev('tir')}}}
      if(e.s&&e.st==='va'&&e.vx){var fx=e.vx>0?e.x+e.w+2:e.x-2;if(!solSous(S,Math.floor(fx/T),Math.floor((e.y+e.h+4)/T)))e.vx=-e.vx}
      if(e.st==='gli'){e.gr=Math.max(0,e.gr-dt);S.en.forEach(function(o){if(o!==e&&o.viv&&!o.mo&&o.act&&EN[o.k]&&EN[o.k].h2&&sur(e,o))bat(S,o,{x:e.x-e.vx,combo:0})});if(Math.abs(e.x-S.cam.x-480)>1000)e.viv=false}
      if(e.y>S.L.H*T+100)e.viv=false}
    if(S.fini)return;
    S.ps.forEach(function(p){if(p.mort||p.out||p.sou>0||!e.viv||e.mo||!croque(e,p))return;contact(S,e,p,dt)})}
  function solSous(S,x,y){var c=tuile(S,x,y);return dur(c)||c==='='}
  function parDessus(e,p){return p.vy>40&&p.oy+p.h<=e.y+Math.max(14,e.h*.45)}
  function contact(S,e,p,dt){var K=EN[e.k]||{t:1};if(e.k==='rk'&&e.st==='att'||e.k==='st'&&e.st!=='to')return;
    if(p.star>0&&(K.h2||e.k==='vo')){bat(S,e,p);return}
    var des=parDessus(e,p)||p.plo&&K.t;
    if(e.k==='t'||e.k==='es'){
      if(des){rebond(S,p);if(e.st==='va'){e.st='coq';e.vx=0;S.ev('ecrase',p);points(S,50,e.x+18,e.y)}else if(e.st==='coq'){e.st='gli';e.vx=(p.x+14<e.x+19?1:-1)*620;e.gr=.25;S.ev('ecrase',p)}else{e.st='coq';e.vx=0}return}
      if(e.st==='coq'){e.st='gli';e.vx=(p.x+14<e.x+19?1:-1)*620;e.gr=.3;S.ev('touche');return}if(e.st==='gli'&&e.gr>0)return;blesse(S,p,p.x<e.x?-1:1);return}
    if(des&&K.t){bat(S,e,p,true);rebond(S,p);return}
    blesse(S,p,p.x+14<e.x+e.w/2?-1:1)}
  function rebond(S,p){p.vy=S.L.vide?-860:p.c.h?-800:-560;p.reb=1;p.s=false;p.sq=-.5;p.dj=0;p.plo=0;p.pf=0;p.on=null}

  /* ---------- ce que les boss et les bestioles envoient ---------- */
  function tirs(S,dt){S.bp=S.bp.filter(function(b){b.t-=dt;
      if(b.k==='oeuf'){var r=avance(S,b,dt,1900,S.t);if(r.m)b.vx=-b.vx;if(b.t<=0){var e=bete(S,{k:'po',x:0,y:0,pou:1});e.x=b.x;e.y=b.y-4;e.w=26;e.h=22;e.act=true;S.en.push(e);eclat(S,b.x+12,b.y+14,'#f5efe0',9);return false}}
      else{b.vy+=(b.g||0)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.ox=b.x;b.oy=b.y;if(b.t<=0)return false;if(!b.nc&&bute(S,b,S.t)){eclat(S,b.x+b.w/2,b.y+b.h/2,{gla:'#d9ebf6',goo:'#6fd66a',feu:'#ff9a3a',bul:'#bff0ff'}[b.k]||'#fff',7,220);if(b.k==='gla')S.ev('brise');return false}}
      if(S.fini)return true;
      for(var i=0;i<S.ps.length;i++){var p=S.ps[i];if(p.mort||p.out||!sur(p,b))continue;
        if(b.k==='fie'){if(!p.inv&&!p.star){p.len=2.2;S.ev('mot','Beurk !','#d8c08a')}return false}
        if((b.k==='oeuf'||b.k==='bul')&&parDessus(b,p)){rebond(S,p);eclat(S,b.x+b.w/2,b.y+b.h/2,'#fff',8);S.ev('ecrase',p);return false}
        blesse(S,p,p.x<b.x?-1:1);return b.k==='ecl'||b.k==='onde'}return true})}

  /* ================= les boss ================= */
  function entreBoss(S){var k=S.M.boss,D=BOSS[k],L=S.L,sol=11*T,b=Object.assign({k:k,n:D.n,w:D.w,h:D.h,max:D.pv+(S.o.pvb||0),x:17*T,y:-D.h-40,vx:0,vy:0,f:-1,inv:0,tm:1.4,st:'att',mo:0,ph:0,sol:sol,pv2:0});b.pv=b.max;b.vole=k==='nua'||k==='cor'||k==='ovn';
    if(k==='dra'){b.x=(L.W-1)*T-b.w-4;b.y=sol+60;b.st='haut';b.cote=1;b.tm=2;b.nb=0}if(b.vole){b.st=k==='cor'?'vole':'flotte';b.tm=2.2}S.boss=b;dit(S,b,DIT[k][0]);S.ev('boss',b)}
  function dit(S,b,s){b.dit=s;b.dt=2.6}
  function tir(S,o){S.bp.push(Object.assign({t:3,vx:0,vy:0,g:0},o))}
  function pasBoss(S,b,dt){var g=proche(S,b.x+b.w/2),L0=T,R0=(S.L.W-1)*T,sol=b.sol,rage=b.pv<=Math.ceil(b.max/2),r;b.inv=Math.max(0,b.inv-dt);b.tm-=dt;b.ph+=dt;b.dt=Math.max(0,(b.dt||0)-dt);
    if(b.mo){b.mo-=dt;b.vy+=1500*dt;b.y+=b.vy*dt;if(b.mo<=0){S.boss=null;S.vaincu=1;finir(S,true,'boss')}return}
    if(S.fini)return;
    var dir=g?g.x+14<b.x+b.w/2?-1:1:b.f,auS=b.s;
    if(b.k==='glu'){/* il saute vers toi, et fait trembler le sol */if(b.s&&b.tm<=0){b.vy=-(880+S.rnd()*200);b.vx=dir*(rage?310:220);b.f=dir;b.tm=rage?.75:1.25;b.s=false}avance(S,b,dt,2300,S.t);if(b.s){b.vx=0;if(!auS){secoue(S,8);S.ev('boum');b.sq=1;poussiere(S,b.x+b.w/2,sol,12);if(rage)[-1,1].forEach(function(s){tir(S,{k:'goo',x:b.x+b.w/2-10,y:b.y+b.h-26,w:20,h:20,vx:s*260,vy:-360,g:1800})})}}}
    else if(b.k==='sco'){/* il fonce, et reste sonné s'il tape le mur */if(b.st==='att'){b.vx=dir*80;b.f=dir;if(b.tm<=0&&b.s){b.st='prep';b.tm=.65}}else if(b.st==='prep'){b.vx=0;if(b.tm<=0){b.st='fonce';b.vx=b.f*(rage?690:570)}}else if(b.st==='sonne'){b.vx=0;if(b.tm<=0){b.st='att';b.tm=1.2}}
      r=avance(S,b,dt,2300,S.t);if(b.st==='fonce'&&r.m){b.st='sonne';b.tm=1.7;secoue(S,10);S.ev('boum');eclat(S,b.x+(r.m>0?b.w:0),b.y+30,'#d9a441',14,320)}}
    else if(b.k==='gol'){/* il avance et lance des blocs de glace */b.vx=dir*(rage?85:55);b.f=dir;avance(S,b,dt,2300,S.t);if(b.tm<=0&&g&&b.s){b.tm=rage?1.35:2;b.lan=.3;var fl=.95;tir(S,{k:'gla',x:b.x+b.w/2-17,y:b.y-6,w:34,h:34,vx:(g.x+14-b.x-b.w/2)/fl,vy:-.5*1560*fl+20,g:1560});S.ev('tir')}b.lan=Math.max(0,(b.lan||0)-dt)}
    else if(b.k==='pou'){/* elle court, pond des œufs qui éclosent, et fait des grands bonds */if(b.st==='att'){b.vx=dir*(rage?145:95);b.f=dir;if(b.tm<=0&&b.s){if(S.rnd()<.55){b.st='pond';b.tm=.6}else{b.st='vole';b.vy=-960;b.vx=dir*(rage?310:230);b.s=false}}}else if(b.st==='pond'){b.vx=0;if(b.tm<=0){for(var q=0;q<(rage?2:1);q++)tir(S,{k:'oeuf',x:b.x+b.w/2-12,y:b.y+b.h-34,w:24,h:28,vx:(q?-dir:dir)*190,vy:-260,t:2.4});S.ev('tir');b.st='att';b.tm=rage?1.1:1.7}}
      avance(S,b,dt,b.st==='vole'&&b.vy>0?1300:2200,S.t);if(b.st==='vole'&&b.s&&!auS){b.st='att';b.tm=rage?.9:1.4;b.vx=0;secoue(S,7);S.ev('boum');poussiere(S,b.x+b.w/2,sol,12)}}
    else if(b.k==='cra'){/* il court de côté, lève les pinces (attention) puis lance des bulles, et souffle */if(b.st==='att'){b.f=dir;b.vx=dir*(rage?230:160);if(b.tm<=0){b.st='leve';b.tm=.7;b.vx=0}}else if(b.st==='leve'){b.vx=0;if(b.tm<=0){[-1,0,1].concat(rage?[2]:[]).forEach(function(q){tir(S,{k:'bul',x:b.x+b.w/2-15,y:b.y-26,w:30,h:30,vx:dir*(150+q*90),vy:-520-q*40,g:1000,t:4})});S.ev('tir');b.st='repos';b.tm=rage?1.1:1.6}}else if(b.tm<=0){b.st='att';b.tm=1.4+S.rnd()*.8}avance(S,b,dt,2300,S.t)}
    else if(b.k==='rob'){/* il saute au-dessus de toi, tape le sol (deux ondes à sauter), et reste coincé un moment */if(b.st==='att'){b.vx=0;b.f=dir;if(b.tm<=0&&g&&b.s){b.st='air';b.vy=-1260;b.vx=cl((g.x+14-b.x-b.w/2)/1.1,-460,460);b.s=false}}else if(b.st==='coince'){b.vx=0;if(b.tm<=0){b.st='att';b.tm=rage?.6:1.1}}
      avance(S,b,dt,b.vy>0?2900:2100,S.t);if(b.st==='air'&&b.s){b.st='coince';b.tm=rage?1.3:1.8;b.vx=0;secoue(S,12);S.ev('boum');poussiere(S,b.x+b.w/2,sol,16);[-1,1].forEach(function(s){tir(S,{k:'onde',x:b.x+b.w/2-14+s*50,y:sol-28,w:28,h:27,vx:s*(rage?400:320),nc:1,t:2.6})})}}
    else if(b.k==='nua'||b.k==='ovn'){/* il te suit, vise, lance 3 éclairs, puis se pose tout essoufflé */var hy=sol-330;if(b.st!=='fatigue'){var tx=g?g.x+14-b.w/2:b.x;b.x+=(tx-b.x)*Math.min(1,dt*(b.st==='vise'?.25:1));b.y+=(hy+Math.sin(b.ph*2)*16-b.y)*Math.min(1,dt*3);b.f=dir;b.rn=(b.rn||0)-dt;
        if(b.rn<=0&&b.ph>1.6){b.rn=(b.k==='ovn'?1.5:.55)*(rage?.72:1);tir(S,b.k==='ovn'?{k:'zap',x:b.x+b.w/2-6,y:b.y+b.h,w:12,h:20,vx:dir*90,vy:300}:{k:'gou',x:b.x+20+S.rnd()*(b.w-40),y:b.y+b.h-10,w:9,h:16,vy:280,g:560})}
        if(b.st==='flotte'&&b.tm<=0&&g){b.st='vise';b.zx=g.x+14;b.tm=.85;S.ev('vise')}else if(b.st==='vise'&&b.tm<=0){var y0=b.y+b.h-10;tir(S,{k:'ecl',x:b.zx-20,y:y0,w:40,h:sol-y0,t:.3,nc:1,ovn:b.k==='ovn'});secoue(S,9);S.ev('eclair');b.zn=(b.zn||0)+1;if(b.zn>=3){b.zn=0;b.st='fatigue';b.tm=rage?2.2:2.8}else{b.st='flotte';b.tm=rage?.8:1.3}}}
      else{b.y+=(sol-b.h-b.y)*Math.min(1,dt*2.6);if(b.tm<=0){b.st='flotte';b.tm=1.6}}}
    else if(b.k==='cor'){/* il plane, lâche des plumes, pique sur toi puis reste au sol un instant */if(b.st==='vole'){var am=(R0-L0)/2-b.w;b.x+=((L0+R0)/2+Math.sin(b.ph*.75)*am-b.w/2-b.x)*Math.min(1,dt*2);b.y+=(sol-370+Math.sin(b.ph*2)*36-b.y)*Math.min(1,dt*3);b.f=dir;if(Math.floor(b.ph/1.1)!==Math.floor((b.ph-dt)/1.1))for(q=0;q<(rage?2:1);q++)tir(S,{k:'plu',x:b.x+b.w/2-7,y:b.y+b.h,w:14,h:26,vx:dir*(70+q*110),vy:240,g:340,t:4});if(b.tm<=0&&g){b.st='pique';b.cx=g.x+14-b.w/2;S.ev('vise')}}
      else if(b.st==='pique'){var dx=b.cx-b.x;b.x+=Math.sign(dx)*Math.min(Math.abs(dx),620*dt);b.y+=780*dt;if(b.y+b.h>=sol){b.y=sol-b.h;b.st='sonne';b.tm=rage?1.3:1.9;secoue(S,8);S.ev('boum');poussiere(S,b.x+b.w/2,sol,12)}}else if(b.tm<=0){b.st='vole';b.tm=rage?1.8:2.7}}
    else if(b.k==='dra'){/* sa tête sort de la lave, crache du feu, puis se pose : c'est le moment */if(b.st==='haut'){var vy=sol-(b.nb%2?96:250);b.y+=(vy-b.y)*Math.min(1,dt*4);b.f=-b.cote;if(b.tm<=0){tir(S,{k:'feu',x:b.x+(b.cote>0?-20:b.w-10),y:b.y+26,w:32,h:28,vx:-b.cote*(rage?430:340),nc:1,t:3.6});S.ev('tir');b.nb++;b.tm=rage?.75:1.05;if(b.nb>=(rage?5:4)){b.nb=0;b.st='bas';b.tm=rage?1.8:2.4}}}
      else if(b.st==='bas'){b.y+=(sol-b.h-b.y)*Math.min(1,dt*5);if(b.tm<=0){b.st='part';b.tm=.8}}else{b.y+=520*dt;if(b.tm<=0){b.cote=-b.cote;b.x=b.cote>0?R0-b.w-4:L0+4;b.st='haut';b.tm=.9}}}
    b.sq=Math.max(0,(b.sq||0)-dt*4);b.x=cl(b.x,L0,R0-b.w);
    S.ps.forEach(function(p){if(p.mort||p.out||!sur(p,b)||b.mo)return;
      if((parDessus({y:b.y,h:52},p)||p.plo)&&ouvert(b)){rebond(S,p);p.vy=Math.min(p.vy,-760);p.vx=(p.x+14<b.x+b.w/2?-1:1)*240;frappeBoss(S,b,1);return}
      if(p.star>0){frappeBoss(S,b,1);p.vx=(p.x<b.x?-1:1)*340;return}
      if(b.st==='fatigue'||b.st==='coince'||b.st==='sonne'||b.st==='bas'||b.inv>0){p.x+=(p.x+14<b.x+b.w/2?-1:1)*260*dt;return}
      blesse(S,p,p.x+14<b.x+b.w/2?-1:1)})}
  /* quand peut-on lui sauter dessus ? */
  function ouvert(b){var s=b.st;return {sco:s!=='fonce',cra:s!=='leve',rob:s==='coince',nua:s==='fatigue',ovn:s==='fatigue',cor:s==='sonne',dra:s==='bas'}[b.k]!==false}
  function frappeBoss(S,b,n){if(b.inv>0||b.mo)return;if(n<1&&!ouvert(b)&&b.k!=='sco')n*=.5;b.pv-=n;b.inv=n>=1?1.1:.22;S.ev('boum');S.gele=n>=1?.09:.02;secoue(S,n>=1?9:3);eclat(S,b.x+b.w/2,b.y+b.h/3,'#f3c623',n>=1?18:5,340);
    if(n>=1){if(b.k==='sco'){b.st='att';b.tm=1}if(b.k==='cor'){b.st='vole';b.tm=2.3}if(b.k==='nua'||b.k==='ovn'){b.st='flotte';b.tm=1.5}if(b.k==='rob'){b.st='att';b.tm=.7}if(b.k==='dra'){b.st='part';b.tm=.8}if(b.pv>.01)dit(S,b,Math.ceil(b.pv)===Math.ceil(b.max/2)?DIT[b.k][1]:AIE[Math.floor(S.rnd()*AIE.length)])}
    if(b.pv<=.01){b.pv=0;b.mo=1.5;b.vy=-620;S.bp=[];S.en.forEach(function(e){if(e.viv&&!e.mo)bat(S,e)});points(S,1000,b.x+b.w/2,b.y);eclat(S,b.x+b.w/2,b.y+b.h/2,'#fff',40,520,8);S.ev('vaincu',b)}}

  /* ================= mini-jeux ================= */
  var OU=[[4,6],[5,6],[14,6],[15,6],[9,4],[10,4],[3,2],[16,2],[6,9],[12,9],[2,9],[17,9],[9,1],[7,8],[12,8]];
  function piece(S){var l=OU.filter(function(o){return S.g[o[1]][o[0]]===' '&&S.ps.every(function(p){return Math.abs(p.x-o[0]*T)>110||Math.abs(p.y-o[1]*T)>90})});if(!l.length)return;var o=l[Math.floor(S.rnd()*l.length)];S.g[o[1]][o[0]]='$';eclat(S,o[0]*T+24,o[1]*T+24,'#ffe27a',4,120)}
  function pasPieces(S,dt){if(S.fini)return;var n=0;OU.forEach(function(o){if(S.g[o[1]][o[0]]==='$')n++});if(n<5)piece(S);S.vt=(S.vt==null?3:S.vt)-dt;if(S.vt<=0&&S.en.length<2+Math.round((S.o.dur||0)*4+S.t/22)){S.vt=3.4-(S.o.dur||0)*1.6;var g=S.rnd()<.5,k=S.rnd()<.45?'vo':['s','po','gr','k'][Math.floor(S.rnd()*(2+(S.o.dur||0)*1.99))];volant(S,k,g)}}
  function volant(S,k,g,y,v){var e;if(k==='vo'){e={k:'vo',w:40,h:28,x0:g?-60:S.L.W*T+20,y0:y!=null?y:(1.5+S.rnd()*6.5)*T,vx:(g?1:-1)*(v||130),am:18,ph:S.rnd()*6,t0:S.t,viv:true,act:true,mo:0,f:g?1:-1,st:'va'};place(e,S.t);S.en.push(e);return}e=bete(S,{k:k,x:g?3:17,y:3});e.y=-40;e.act=true;S.en.push(e)}
  function pasRebond(S,dt){if(S.fini)return;if(S.vt==null){S.vt=.3;for(var i=0;i<7;i++){volant(S,'vo',i%2,(5.8+(i%3)*.7)*T,120);var e=S.en[S.en.length-1];e.t0-=(i<4?2.6:.8)+i%4*.75;place(e,S.t)}}S.vt-=dt;if(S.vt<=0){var u=Math.min(1,S.t/70),D=S.o.dur||0;S.vt=(.62+u*.45)*(1+D*.25);S.vn=!S.vn;volant(S,'vo',S.vn,(5.6+S.rnd()*(2.2+u))*T,120+u*70+D*45)}}

  /* ---------- la caméra et les effets ---------- */
  function camera(S,dt){var W=S.vw||960,H=S.vh||540,LW=S.L.W*T,LH=S.L.H*T,ba=S.bas||0,l=S.ps.filter(function(p){return !p.out}),c=S.cam,x=0,y=0;if(!l.length)l=S.ps;
    l.forEach(function(p){var ap=p.mort?p.apx||p.x:p.x;x+=ap+14+p.f*(S.L.haut||S.L.arene?0:W*.09)+(S.L.haut||S.L.arene?0:p.vx*.16);y+=Math.min(p.y,LH)});x/=l.length;y/=l.length;
    var tx=LW<=W?(LW-W)/2:cl(x-W*.46,0,LW-W),ty=LH<=H?LH-H+ba:cl(y-H*(S.L.haut?.52:.54),0,LH-H+ba);if(!S.L.haut&&LH>H&&LH-H<200){/* terrain presque aussi haut que l'écran : la caméra ne monte que si besoin */ty=cl(y-H*.34,-110,LH-H+ba)}
    if(!c.ok){c.x=tx;c.y=ty;c.ok=1;return}
    c.x+=(tx-c.x)*Math.min(1,dt*5.5);c.y+=(ty-c.y)*Math.min(1,dt*(S.L.haut?5:4))}
  function effets(S,dt){S.trem=Math.max(0,S.trem-dt*26);
    S.fx=S.fx.filter(function(f){f.t-=dt;if(f.k==='a'){var p=f.p,dx=p.x+14-f.x,dy=p.y+22-f.y,d=Math.hypot(dx,dy)||1;f.v=Math.min(1000,(f.v||160)+1700*dt);f.x+=dx/d*f.v*dt;f.y+=dy/d*f.v*dt;if(d<26||f.t<=0){prend(S,p,f.x,f.y);return false}return true}
      if(f.k==='b')f.vy+=1500*dt;else if(f.k==='o')f.vy+=420*dt;else if(f.k==='$')f.vy+=1500*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.r!=null)f.r+=dt*7;return f.t>0});if(S.fx.length>220)S.fx.splice(0,S.fx.length-220);
    S.tx=S.tx.filter(function(m){m.t+=dt;m.y-=46*dt;return m.t<.95})}

  /* ================= le robot : il essaie plusieurs gestes sur une copie de lui-même, et garde le meilleur ================= */
  var ESS=[[1,0,0],[1,1,.36],[1,1,.12],[1,1,.05],[0,0,0],[0,1,.36],[-1,0,0],[-1,1,.36],[-1,1,.12],[2,1,.36],[1,0,0,1],[-1,0,0,1]];
  function robot(S,p,dt){if(p.mort||p.out||S.fini){p.c={g:0,d:0,h:0,b:0};return}p.rb=(p.rb||0)-dt;p.rh=(p.rh||0)-dt;if(p.rh<=0)p.c.h=0;
    var r=S.L.r;p.wi=p.wi||0;if(r.length){suit(S,p);if(p.revu!==p.inv&&p.inv>2){p.revu=p.inv;p.wi=0;var b=1e9;if(S.L.haut)r.forEach(function(q,i){var d=Math.hypot((q[0]+.5)*T-p.x-14,q[1]*T-p.y-p.h);if(d<b){b=d;p.wi=i}});}}
    if(p.rb>0)return;p.rb=.05;
    if(p.sou>0)p.c.d=1;
    var but=S.L.k==='pieces'?pieceProche(S,p):r[p.wi]?[(r[p.wi][0]+.5)*T,r[p.wi][1]*T]:null,best=null,bs=-1e9,E=S.o.auto?[[1,0,0],[1,1,.36],[1,1,.12],[1,1,.05]]:ESS;
    /* s'il traîne trop longtemps au même endroit, il change d'idée */
    p.rl=(p.rl||0)+.05;if(p.rw!==p.wi||S.L.k==='pieces'&&p.rq!==S.pieces){p.rw=p.wi;p.rq=S.pieces;p.rl=0}
    if(S.L.k==='pieces'&&but&&p.s&&but[1]>p.y+p.h+30&&Math.abs(but[0]-p.x-14)<70&&tuile(S,Math.floor((p.x+14)/T),Math.floor((p.y+p.h+3)/T))==='='){p.tr=.22;p.s=false;p.co=0}
    var peutS=p.s||p.on||p.eau||p.mc>0||p.co>0||p.plu&&!p.dj;
    for(var i=0;i<E.length;i++){var e=E[i];if(e[1]&&!peutS)continue;var s=essai(S,p,e,but)+(p.rl>(S.L.k==='pieces'?.9:4)?Math.random()*260:0)+(S.bruit?Math.random()*S.bruit:0);if(S.dbg)S.dbg(e,s);if(s>bs){bs=s;best=e}}
    if(!best[1]&&p.c.h&&p.rh>0){p.c.g=best[0]<0?1:0;p.c.d=best[0]>0?1:0;return}
    p.c.g=best[0]<0?1:0;p.c.d=best[0]===1?1:0;if(best[3]&&!p.s&&!p.on&&p.co>0)best=[best[0],1,.36];if(best[1]){p.jb=.1;p.c.h=1;p.rh=best[2]}}
  /* le chemin prévu : des points à atteindre dans l'ordre ; reste(i) = longueur du chemin après le point i */
  function suit(S,p){var r=S.L.r,j,n=r.length-1;
    if(S.L.haut){if(!p.s)return;for(j=n;j>=0;j--)if(Math.abs(p.y+p.h-r[j][1]*T)<12&&Math.abs(p.x+14-(r[j][0]+.5)*T)<(j?110:500)){p.wi=Math.min(n,j+1);return}return}
    while(p.wi<n){var q=r[p.wi],x=p.x+14-(q[0]+.5)*T,y=p.y+p.h-q[1]*T,c=tuile(S,Math.round(q[0]),q[1]);if((p.s||p.eau)&&(Math.abs(x)<34&&Math.abs(y)<30||x>0&&y<60)||(c==='C'||c==='~'||c==='S')&&x>-50&&y<40||x>5*T)p.wi++;else break}}
  function reste(L,i){if(!L.rs){L.rs=[];var t=0;for(var k=L.r.length-1;k>=0;k--){L.rs[k]=t;if(k)t+=Math.abs(L.r[k][0]-L.r[k-1][0])*T+Math.abs(L.r[k][1]-L.r[k-1][1])*T*(L.haut?1.5:.6)}}return L.rs[i]}
  function pieceProche(S,p){var b=null,m=1e9;OU.forEach(function(o){if(S.g[o[1]][o[0]]!=='$')return;var x=o[0]*T+24,y=(o[1]+1)*T,d=Math.abs(x-p.x)+Math.abs(y-p.y-p.h)*1.6;if(d<m){m=d;b=[x,y]}});return b}
  function essai(S,p,e,but){var c={};for(var k in p)c[k]=p[k];c.c={g:e[0]<0?1:0,d:e[0]===1?1:0,h:e[1]||(p.rh>0?p.c.h:0),b:0};var vu=0,te=e[1]?e[2]:p.rh||0;if(e[1])c.jb=.1;var t=S.t,dt=1/50,n=S.L.vide?52:S.M.gr<1?62:46,suivre=S.L.r.length&&S.L.k!=='pieces',i,j,sc=0,l=[],m,F=[];
    function sauve(){var f=F[F.length-(S.o.auto?9:S.M.fr<1?12:4)];if(!f)return false;c.x=f[0];c.y=f[1];c.wi=f[2];c.s=f[3];sc=f[4]-25;return true}
    for(j=0;j<S.en.length;j++){var q=S.en[j];if(q.viv&&!q.mo&&Math.abs(q.x-p.x)<620&&Math.abs(q.y-p.y)<460||q.k==='rk')l.push(EN[q.k]&&!EN[q.k].vol?{k:q.k,x:q.x,y:q.y,w:q.w,h:q.h,vx:q.vx,st:q.st,gr:q.gr,m:1}:Object.assign({},q))}
    for(i=0;i<n;i++){t+=dt;if(i*dt>te)c.c.h=0;if(e[3]&&!c.s&&!vu&&c.co>0){c.jb=.05;c.c.h=1;te=9;vu=1}if(c.eau&&but&&i%9===8&&c.y+c.h>but[1]+8)c.jb=.05;bouge(S,c,dt,t);m=mal(S,c,t);if(m){if(sauve())break;sc-=(m===2?3000:c.inv>0?200:1700)-i*22;break}if(suivre)suit(S,c);
      /* tant qu'il est posé, il pourra encore changer d'avis : ce qui tue plus tard ne compte pas */if((c.s||c.eau||c.mc>0)&&i>2)F.push([c.x,c.y,c.wi,c.s,sc]);
      if(c.inv>0)c.inv-=dt;
      for(j=0;j<l.length;j++){q=l[j];if(q.pris)continue;if(q.m){q.x+=q.vx*dt}else if(q.k!=='fa'&&q.k!=='al'&&q.k!=='st'&&q.k!=='tp')place(q,t);else if(q.k==='st'&&q.st!=='va'){q.y+=500*dt}
        if(!croque(q,c)||q.k==='st'&&q.st==='va')continue;var K=EN[q.k]||{t:1};if(parDessus(q,c)&&K.t){c.vy=S.L.vide?-860:-600;c.reb=1;q.pris=1;sc+=S.L.vide?2500-i*8:60}else if(!(c.inv>0)&&!(q.k==='rk'&&q.st==='att')&&q.st!=='coq'){if(!sauve())sc-=1500-i*20;i=n;break}}
      if(e[0]===2&&i===13)c.c.d=1;if(e[1]&&i>7&&c.mc>0&&!c.s){c.jb=.05;c.c.h=1}}
    if(S.o.auto)return sc+(c.x-p.x)*.2-(e[1]?14:0);
    if(S.L.vide)return sc-Math.abs(c.x-9.5*T)*.35-Math.max(0,c.y-300)*2;
    if(suivre){but=S.L.r[c.wi];but=[(but[0]+.5)*T,but[1]*T];sc-=reste(S.L,c.wi)}
    if(but){var dx=Math.abs(c.x+14-but[0]),dy=Math.abs(c.y+c.h-but[1]);sc-=dx+dy*(S.L.haut?1.5:.6)+(c.y+c.h>but[1]+30&&S.L.haut?200:0);if(c.s&&dx<40&&dy<20)sc+=120}
    return sc-(e[1]?10:0)-(e[0]===0?6:0)}

  return {T:T,MO:MO,BOSS:BOSS,BAT:BAT,EN:EN,niveau:niveau,neuf:neuf,pas:pas,tuile:tuile,dur:dur,present:present,PH:PH,mpx:mpx,mpy:mpy,hach:hach,hasard:hasard,garde:garde,vivants:vivants,ouvert:ouvert,sur:sur,
    saute:saute,frappe:frappe,lance:lance,action:action,plonge:plonge,finir:finir,robot:robot,bouge:bouge,mal:mal,rebond:rebond,parDessus:parDessus,blesse:blesse,revient:revient,camera:camera}
})();

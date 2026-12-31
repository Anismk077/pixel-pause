/* Pixel Pause — Traversée (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; records et têtes : action.js.
   13 colonnes, et des bandes à perte de vue vers le haut. Une bande l = {t : 'h' herbe, 'r' route, 'e' eau, 't' train, 'g' glace, …}. Tout ce qui roule ou flotte dépend seulement de l'heure p.tv : la même graine donne la même route chez tout le monde. r = les règles :
     vi vitesse, dens (trafic), eau, train, gel (chances d'avoir ces bandes), coule (des rondins qui plongent), fou (la vitesse des voitures change), nuit, lave (elle monte derrière toi), max (bandes dangereuses d'affilée)
   genre : 'passe' (arriver à la bande p.but, 3 vies), 'loin' (le plus loin), 'course' (le premier à p.but), 'temps' (le plus loin en p.lim secondes). Dans 'course' et 'temps', une chute fait seulement perdre du temps. */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,X=PP_ACTION,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,NC=13,PE=23,SAUT=.13;
  var DIF=T.dif([{t:'Peu de voitures, et elles vont doucement',v:.85,m:3,s:.25},{t:'Plus de trafic',v:1.12,m:4,s:.5},{t:'Ça roule vite, et les bandes s\'enchaînent',v:1.4,m:5,s:.72},{t:'Des files entières de bolides',v:1.7,m:6,s:.92}]);
  var WO=[{n:'Le village',c:'#2c8f56',s:'foret',t:'Traverse les routes sans te faire écraser',r:{}},
    {n:'La rivière',c:'#1c7f96',s:'mer',t:'Nouveau : saute de rondin en rondin',r:{eau:.5}},
    {n:'La gare',c:'#b8690c',s:'desert',t:'Nouveau : les trains, dès que le feu clignote',r:{train:.34}},
    {n:'Le marais',c:'#5a7d1e',s:'champi',t:'Nouveau : des rondins qui plongent',r:{eau:.6,coule:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : sur la glace, tu glisses tout droit',r:{gel:.34,eau:.2}},
    {n:'La ville',c:'#5b6270',s:'ville',t:'Nouveau : les voitures accélèrent et freinent',r:{fou:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tu ne vois qu\'autour de toi et les phares',r:{nuit:1,eau:.2}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : la lave monte derrière toi',r:{lave:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : presque plus d\'herbe pour souffler',r:{long:1,eau:.35,train:.15}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{eau:.4,train:.3,fou:1},{nuit:1,coule:1,eau:.5},{lave:1,gel:.3},{long:1,fou:1},{nuit:1,train:.4},{lave:1,eau:.45,coule:1}];
  var ORD=['lave','nuit','coule','gel','train','fou','long','eau'],REG={x:'Traverse les routes, sans te faire écraser',eau:'Dans l\'eau, reste sur les rondins',train:'Quand le feu clignote, un train arrive',coule:'Les rondins qui tremblent vont plonger',gel:'Sur la glace, tu glisses tout droit',fou:'Les voitures accélèrent et freinent sans prévenir',nuit:'Tu ne vois qu\'autour de toi, guette les phares',lave:'La lave monte derrière toi, ne traîne pas',long:'Presque plus d\'herbe pour souffler'},
    NOM={x:'La route',eau:'La rivière',train:'Les rails',coule:'Ça plonge',gel:'Patinage',fou:'Chauffards',nuit:'Dans le noir',lave:'La lave monte',long:'Sans s\'arrêter'};
  function cleR(r){return ORD.filter(function(k){return r[k]})[0]||'x'}

  /* ---------- niveaux ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=Object.assign({},M.r||FIN[i%6]);if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);if(w>1&&M.r&&(i===8||i===10))Object.assign(r,WO[1+(i+w)%(w-1)].r);
    r.vi=.8+d*.65;r.max=2+Math.round(d*1.8);r.g=n*17+5;L.r=r;
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.nb=(i===11?34:26)+Math.round(d*10);L.bot=.25+d*.65;L.n=(i===11?'Grande course contre ':'Course contre ')+L.rob;delete r.lave;L.but='Arrive à la bande '+L.nb+' avant le robot';L.e=['Gagne la course','Gagne avec 4 bandes d\'avance','Gagne avec 10 bandes d\'avance'];return L}
    L.nb=16+Math.round(d*22)+i%3*2;L.n=NOM[cleR(r)];L.but='Traverse '+L.nb+' bandes';var u=.62+d*.12+(r.eau||0)*.25+(r.train||0)*.3+(r.nuit?.1:0);L.t3=Math.round(L.nb*u)+3;L.t2=Math.round(L.nb*u*1.5)+5;L.e=['Arrive de l\'autre côté','Finis en '+Q.duree(L.t2)+' au plus','Finis en '+Q.duree(L.t3)+' au plus'];return L}

  /* ---------- la route : les bandes sont fabriquées dans l'ordre, par paquets ---------- */
  function bande(p,i){while(p.l.length<=i)paquet(p);return p.l[i<0?0:i]}
  function herbe(p,n,f){var q=2+Math.floor(f()*9);for(var k=0;k<n;k++){var o={},c;for(c=0;c<NC;c++)if(f()<(c<2||c>NC-3?.5:k?.2:.08))o[c]=f()<.7?1:2;var av=p.l.length&&p.l[p.l.length-1].t==='h'?p.l[p.l.length-1].o:{};for(c=1;c<NC-1;c++)if(o[c]&&(c>1&&o[c-1]||c<NC-2&&o[c+1]||av[c]||av[c-1]||av[c+1]))delete o[c];delete o[q];if(!p.l.length)o={0:1,12:1};p.l.push({t:'h',o:o,k:p.l.length%2})}}
  function paquet(p){var r=p.r,f=p.f,i=p.l.length,dur=Math.min(1,i/140),mx=(r.max||3)+(p.but?0:Math.floor(dur*3)),k,n;
    if(!i){herbe(p,3,f);return}
    var gl=0;n=1+Math.floor(f()*mx);if(r.long)n+=1;for(k=0;k<n&&!(p.but&&p.l.length>=p.but);k++){var u=f(),t=u<(r.eau||0)?'e':u<(r.eau||0)+(r.train||0)?'t':u<(r.eau||0)+(r.train||0)+(r.gel||0)?'g':'r',l={t:t},s=f()<.5?-1:1,vi=(r.vi||1)*(1+(p.but?0:dur*.5)),j;if(r.seul)t=l.t=r.seul;if(gl){if(t!=='g'&&f()>.4)break;t=l.t='g'}
      if(t==='r'){var ca=f()<.25;l.v=s*(ca?1.6+f()*1.2:2+f()*2.4)*vi;j=Math.round((ca?2:2.4)+f()*1.7+(r.dens||0)+dur);l.w=ca?2.6:1.55;l.ca=ca;l.co=Math.floor(f()*6);l.n=objets(f,j,l.w,(r.fou?2.4:1.75)+Math.abs(l.v)*.24);if(r.fou)l.fo=f()*6.28}
      if(t==='e'){var pr=p.l[p.l.length-1];if(pr.t==='e')s=pr.v>0?-1:1;l.w=2.3+f()*1.5;l.v=s*(.9+f()*.9)*Math.min(1.35,vi);l.n=objets(f,Math.round(PE/(l.w+1.7+f()*.8)),l.w,.8);if(r.coule)l.cou=f()*6.28}
      if(t==='t'){l.T=3.6+f()*2.4;l.ph=f()*l.T;l.v=s*34;l.w=20;l.co=Math.floor(f()*6)}p.l.push(l);gl=t==='g'}
    if(p.l[p.l.length-1].t==='g')p.l.push({t:'h',o:{},k:0});else herbe(p,r.long||f()<.55?1:2,f)}
  /* n objets répartis sur une boucle de PE cases, avec au moins l'écart ec entre deux */
  function objets(f,n,w,ec){n=Math.max(1,Math.min(n,Math.floor(PE/(w+ec))));var l=[],s=PE/n,k,j=f()*PE;for(k=0;k<n;k++)l.push(j+k*s+(f()-.5)*Math.max(0,s-w-ec));return l}
  function parcours(l,t){return l.v*(l.fo!=null?t+.62*Math.sin(t*1.25+l.fo)/1.25*1.1:t)}
  function mod(a,b){return ((a%b)+b)%b}
  function ou(l,k,t){return mod(l.n[k]+parcours(l,t),PE)-6}
  /* de 0 (à la surface) à 1 (sous l'eau) ; il tremble juste avant */
  function plonge(l,k,t){if(l.cou==null||k%2)return 0;var u=mod(t+l.cou+k*1.7,5.2);return u<3.4?0:u<3.8?(u-3.4)/.4:u<4.8?1:(5.2-u)/.4}
  function tremble(l,k,t){return l.cou!=null&&!(k%2)&&mod(t+l.cou+k*1.7,5.2)>2.5}
  /* le train : [temps avant qu'il entre, sa tête] */
  function train(l,t){var u=mod(t+l.ph,l.T),x=u*34;return {dans:l.T-u,av:l.v>0?-7+x:20-x,la:x<27+l.w+1}}
  function heurt(l,c,t){var k,x;if(l.t==='r'){for(k=0;k<l.n.length;k++){x=ou(l,k,t);if(c+.5>x+.14&&c-.5<x+l.w-.14-.0&&c+.32>x&&c-.32<x+l.w)return true}return false}
    if(l.t==='t'){var q=train(l,t);if(!q.la)return false;return l.v>0?c-.3<q.av&&c+.3>q.av-l.w:c+.3>q.av&&c-.3<q.av+l.w}return false}
  function rondin(l,c,t){for(var k=0;k<l.n.length;k++){var x=ou(l,k,t);if(c>x-.1&&c<x+l.w+.1&&plonge(l,k,t)<.7)return k}return -1}

  /* ---------- une partie ---------- */
  function pieton(o){return Object.assign({i:0,c:6,di:0,dc:0,h:0,ok:1,vies:1,inv:0,stun:0,mx:0,dir:[1,0],file:null,th:0,at:0},o)}
  function mk(o,l){var p=T.partie(Object.assign({genre:'loin',r:{},l:[],tv:0,fixe:1},o));p.r=Object.assign({vi:1,max:3,g:Math.floor(Math.random()*1e6)},p.r);p.f=T.hasard(p.r.g*101+13);p.j=l.map(pieton);if(l.length>1&&!p.salon)p.j.forEach(function(j,i){j.c=i?8:4});if(p.r.lave)p.la=-5;
    p.sim=function(dt){sim(p,dt)};p.peint=function(g,W,H,nu){peint(p,g,W,H,nu)};p.apres=function(dt){p.tv+=dt};p.dehors=function(){return p.ph==='finit'};
    p.annonceFin=function(){var a=p.j[0],b=p.j[1];return p.duo?['Joueur '+(p.ga+1)+' gagne !','']:p.genre==='course'?[p.ok?'Tu gagnes !':b.nom+' gagne !',a.mx+' bandes contre '+b.mx]:p.genre==='passe'?[p.ok?'De l\'autre côté !':WHY[p.why]||'Perdu',a.mx+' / '+p.but]:[p.why==='temps'?'Temps écoulé !':WHY[p.why]||'Perdu',X.dit(a.mx,['bande','bandes'])]};p.ou=function(W,H){return [W/2,T.HB+(p.salon&&H>W?80:46)]};return p}
  var WHY={auto:'Écrasé !',train:'Le train !',eau:'Plouf !',bord:'Emporté par le courant !',lave:'La lave t\'a rattrapé'};
  function saute(p,j,di,dc){if(!j.ok||j.stun>0||p.ph!=='jeu')return;if(j.h>0){j.file=[di,dc];return}j.file=null;j.dir=[di,dc];var i=j.i+di,b=bande(p,Math.max(0,i)),c=j.c+dc;if(b.t!=='e'&&(di||bande(p,j.i).t!=='e'))c=Math.round(c);
    if(i<0||c<-.45||c>NC-.55||b.t==='h'&&b.o[Math.round(c)]||p.la!=null&&i<p.la+.5){j.bute=.12;if(j.bot==null)T.bruit(p,'bande');return}
    j.i0=j.i;j.c0=j.c;j.i=i;j.c=c;j.h=1;if(j.bot==null)T.bruit(p,'lache')}
  function dieu(p,j){return p.live&&!p.salon&&!j.bot&&PP.pouv&&PP.pouv.on('mjtraversee','god')}
  function tombe(p,j,why){if(j.inv>0&&why!=='eau'&&why!=='bord'||!j.ok)return;if(dieu(p,j)&&why!=='bord'&&why!=='eau'){return}
    j.why=why;if(j.bot==null){T.bruit(p,why==='eau'||why==='bord'?'rate':'boum');T.secoue(p,9)}p.ecl=p.ecl||[];for(var q=0;q<16;q++){var a=Math.random()*6.28,v=1.5+Math.random()*4;p.ecl.push({c:j.c,i:j.i,vc:Math.cos(a)*v,vi:Math.sin(a)*v,t:1,co:why==='eau'||why==='bord'?'#bfe6ff':why==='lave'?CO.Y:CO.R})}
    if(p.genre==='passe'||p.genre==='loin'){if(!dieu(p,j))j.vies--;if(j.vies<=0){j.ok=0;return}if(j.bot==null)T.dit(p,WHY[why],'#ff7a5c')}
    /* retour sur la dernière herbe */
    var i=j.i;while(i>0&&bande(p,i).t!=='h')i--;var b=bande(p,i),c=Math.max(0,Math.min(NC-1,Math.round(j.c))),k;for(k=0;k<NC;k++){if(c+k<NC&&!b.o[c+k]){c+=k;break}if(c-k>=0&&!b.o[c-k]){c-=k;break}}j.i=i;j.c=c;j.h=0;j.file=null;j.stun=p.genre==='passe'||p.genre==='loin'?.5:1;j.inv=j.stun+.9;if(p.la!=null)p.la=Math.min(p.la,i-4)}
  /* le robot regarde si la case sera libre pendant les prochains instants */
  function sur(p,i,c,t0,t1){var l=bande(p,Math.max(0,i)),t;if(i<0||c<-.4||c>NC-.6)return false;if(l.t==='h'||l.t==='g')return true;if(l.t==='e'){var k=rondin(l,c,t0),d=l.v*(t1-t0);if(k<0)return false;var x=ou(l,k,t0);return c>x+.15&&c<x+l.w-.15&&c+d>-.3&&c+d<NC-.7&&plonge(l,k,t0+.35)<.5&&plonge(l,k,t0)<.3}for(t=t0;t<=t1;t+=.06)if(heurt(l,c,t))return false;return true}
  function robot(p,j,dt){if(j.h>0||j.stun>0)return;j.th-=dt;if(j.th>0)return;var B=j.bot,t=p.tv,l=bande(p,j.i),ha=.34+B*.2;j.th=.02+(1-B)*(.32+Math.random()*.5);
    function va(di,dc){var i=j.i+di,b=bande(p,Math.max(0,i)),c=b.t==='e'||!di&&l.t==='e'?j.c+dc:Math.round(j.c+dc);if(i<0||b.t==='h'&&b.o[Math.round(c)])return false;if(b.t==='g'&&di>0){var z=i;while(bande(p,z).t==='g')z++;return sur(p,z,c,t+SAUT*(z-i+1),t+SAUT*(z-i+1)+ha)&&!(bande(p,z).t==='h'&&bande(p,z).o[Math.round(c)])}return sur(p,i,c,t+SAUT*.4,t+SAUT+ha)}
    if(Math.random()<(1-B)*.05){saute(p,j,1,0);return} /* une bêtise de temps en temps */
    if(va(1,0)){j.at=0;saute(p,j,1,0);return}
    j.at+=j.th+.02;var ici=l.t==='h'||l.t==='g'||(l.t==='e'?j.c+l.v*.5>-.2&&j.c+l.v*.5<NC-.8&&plonge(l,Math.max(0,rondin(l,j.c,t)),t+.4)<.4:sur(p,j.i,j.c,t,t+.45)),h=bande(p,j.i+1),dv=0,k;
    if(h.t==='h'&&h.o[Math.round(j.c)]||h.t==='e'&&j.at>1){for(k=1;k<NC&&!dv;k++)[1,-1].forEach(function(z){var c=Math.round(j.c)+z*k;if(!dv&&c>=0&&c<NC&&!(h.t==='h'&&h.o[c])){var ok=1;if(l.t==='h')for(var q=1;q<=k;q++)if(l.o[Math.round(j.c)+z*q])ok=0;if(ok)dv=z}});if(h.t==='e')dv=j.c>6?-1:1;if(dv&&va(0,dv)){saute(p,j,0,dv);return}if(!dv&&j.at>.6&&va(-1,0)){saute(p,j,-1,0);return}}
    if(!ici||l.t==='e'&&(j.c<1.5||j.c>NC-2.5)){var z=l.t==='e'?(j.c>6?-1:1):Math.random()<.5?1:-1;if(va(0,z))saute(p,j,0,z);else if(va(0,-z))saute(p,j,0,-z);else if(va(-1,0))saute(p,j,-1,0)}}
  function sim(p,dt){p.tv+=dt;var t=p.tv,a=p.j[0],b=p.j[1];
    if(p.ecl)p.ecl=p.ecl.filter(function(e){e.t-=dt*1.6;e.c+=e.vc*dt;e.i+=e.vi*dt;return e.t>0});
    p.j.forEach(function(j,k){j.inv=Math.max(0,j.inv-dt);j.bute=Math.max(0,(j.bute||0)-dt);if(!j.ok)return;if(j.stun>0){j.stun-=dt;return}if(j.fin)return;
      if(j.bot!=null)robot(p,j,dt);var l=bande(p,j.i);
      if(j.h>0){j.h-=dt/SAUT;if(j.h>0){if(j.h<.45&&heurt(l,j.c,t))tombe(p,j,l.t==='t'?'train':'auto');return}j.h=0;
        if(j.i>j.mx){j.mx=j.i;if(j.bot==null&&p.genre==='loin'&&j.mx%25===0){T.dit(p,j.mx+' !',CO.Y);T.bruit(p,'bonus')}}
        if(p.but&&j.i>=p.but){j.fin=1;return}
        if(l.t==='g'&&(j.dir[0]||j.dir[1])){var d=j.dir;saute(p,j,d[0],d[1]);if(j.h>0)return}
        if(j.file){var f=j.file;j.file=null;saute(p,j,f[0],f[1]);if(j.h>0&&l.t!=='e')return}}
      if(l.t==='e'){if(rondin(l,j.c,t)<0){tombe(p,j,'eau');return}j.c+=l.v*dt;if(j.c<-.75||j.c>NC-.25)tombe(p,j,'bord')}else if(heurt(l,j.c,t))tombe(p,j,l.t==='t'?'train':'auto')});
    if(p.la!=null){p.la+=(p.but?.85+p.r.vi*.36:.95+Math.min(1.5,p.t*.013))*dt;p.la=Math.max(p.la,a.mx-9);if(a.ok&&a.i<p.la-.3){a.vies=1;a.inv=0;tombe(p,a,'lave')}}
    X.glisse(p,dt);if(p.ph!=='jeu')return;p.why=a.why;
    if(p.salon){if(!a.ok||a.fin||p.lim&&p.t>=p.lim){p.ph='finit';p.t=0}return}
    if(p.genre==='course'){if(a.fin||b.fin){p.ga=a.fin?0:1;p.av=Math.abs(a.mx-b.mx);T.fini(p,p.duo?true:!!a.fin,'course')}return}
    if(p.lim){if(p.t>=p.lim)T.fini(p,true,'temps');return}
    if(a.fin)T.fini(p,true);else if(!a.ok)T.fini(p,p.genre==='loin',a.why)}

  /* ---------- dessin ---------- */
  var VO=['#e2361b','#2f7fe0','#f3c623','#f1ece2','#8a4bd8','#1fb5bd'];
  function auto(g,x,y,w,k,l){var c=VO[l.co],s=l.v>0?1:-1,h=k*.66,y0=y-h/2;g.save();g.translate(x+w/2,0);g.scale(s,1);g.translate(-w/2,0);box(g,2,y0+4,w,h,k*.13,'rgba(20,18,16,.35)');g.fillStyle='#141210';[.16,.7].forEach(function(q){g.fillRect(w*q,y0-3,k*.26,5);g.fillRect(w*q,y0+h-2,k*.26,5)});
    if(l.ca){box(g,0,y0,w*.7,h,k*.08,'#e9e4d8');g.fillStyle='rgba(20,18,16,.12)';for(var i=1;i<5;i++)g.fillRect(w*.7*i/5,y0+3,2.500,h-6);box(g,w*.72,y0+2,w*.28,h-4,k*.12,c);box(g,w*.86,y0+k*.1,k*.16,h-k*.2,3,'#22364a')}
    else{box(g,0,y0,w,h,k*.17,c);box(g,w*.2,y0+k*.08,w*.56,h-k*.16,k*.1,Q.nuance(c,-.3));box(g,w*.29,y0+k*.12,w*.32,h-k*.24,k*.06,Q.nuance(c,.12));g.fillStyle='#22364a';g.fillRect(w*.64,y0+k*.12,k*.13,h-k*.24)}
    g.fillStyle='#fff3b0';g.fillRect(w-4,y0+k*.07,4,k*.13);g.fillRect(w-4,y0+h-k*.2,4,k*.13);g.restore()}
  function arbre(g,x,y,k,c,q,neige){circ(g,x+3,y+k*.14,k*.36,'rgba(20,18,16,.22)');if(q===2){circ(g,x,y+2,k*.33,'#6a6257');circ(g,x-k*.06,y-k*.04,k*.24,'#8d8475');return}g.fillStyle='#5a3a22';g.fillRect(x-k*.07,y,k*.14,k*.34);circ(g,x,y-k*.12,k*.4,Q.nuance(c,-.42));circ(g,x-k*.05,y-k*.18,k*.31,neige?'#eef6fa':Q.nuance(c,-.2));circ(g,x-k*.12,y-k*.26,k*.12,neige?'#fff':Q.nuance(c,.12))}
  function rond(g,x,y,w,k,l,n,t,c){var pl=plonge(l,n,t),tr=tremble(l,n,t)?Math.sin(t*34)*1.6:0,h=k*.64;if(pl>=1){g.globalAlpha=.25}else g.globalAlpha=1-pl*.7;y+=tr;box(g,x,y-h/2+4,w,h,h/2,'rgba(12,30,50,.3)');var co=l.cou!=null&&!(n%2)?'#8a6a2c':'#8a5a3a';box(g,x,y-h/2,w,h,h/2.2,Q.nuance(co,-.25));box(g,x,y-h/2,w,h*.82,h/2.4,co);g.fillStyle='rgba(20,18,16,.2)';for(var i=0;i<w/(k*.75)-1;i++)g.fillRect(x+k*.5+i*k*.75,y-h*.18+(i%2)*h*.2,k*.34,3);circ(g,x+w-h*.36,y-h*.08,h*.32,'#d9b583');circ(g,x+w-h*.36,y-h*.08,h*.17,'#b98a5a');g.globalAlpha=1}
  function perso(g,a,x,y,k,s,c,h,al){g.save();g.globalAlpha*=al==null?1:al;var r=k*.3;g.fillStyle='rgba(20,18,16,.28)';g.beginPath();g.ellipse(x,y+k*.3,k*.27*(1-h*.3),k*.1,0,0,6.29);g.fill();y-=h*k*.5;box(g,x-k*.2,y+k*.02,k*.4,k*.3,k*.1,c);g.fillStyle='#141210';g.fillRect(x-k*.16,y+k*.29-(h>0?k*.03:0),k*.12,k*.08);g.fillRect(x+k*.04,y+k*.29+(h>0?k*.03:0),k*.12,k*.08);X.visage(g,a,x,y-k*.12,r,c);g.restore()}
  function posJ(j){if(j.h>0){var u=1-j.h;return [j.c0+(j.c-j.c0)*u,j.i0+(j.i-j.i0)*u,Math.sin(u*Math.PI)]}return [j.c,j.i,0]}
  function vueJ(p,g,j,x0,y0,w,h,nu){var k=Math.min(w/NC,h/(w>h?8.6:13)),ox=x0+(w-NC*k)/2,ro=h/k,P=posJ(j),ca=j.cam=j.cam==null?P[1]:j.cam+(P[1]-j.cam)*.14,bas=ca-ro*(h>w?.3:.27),t=p.tv,i,c0=p.c,neige=p.r.gel,L0=(x0-ox)/k,L1=(x0+w-ox)/k,mj=p.r.nuit;
    function Y(i){return y0+h-(i-bas+.5)*k}function Xc(c){return ox+(c+.5)*k}
    g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();var he=neige?'#dcebf2':Q.nuance(c0,.24);
    for(i=Math.floor(bas)-1;i<=bas+ro+1;i++){var l=i<0?{t:'h',o:{},k:mod(i,2)}:bande(p,i),y=Y(i),ar=p.but&&i>=p.but;
      if(ar)l={t:'h',o:{},k:i%2};g.fillStyle=l.t==='h'?(l.k?he:neige?'#cfe2eb':Q.nuance(c0,.16)):l.t==='g'?'#a9dcef':l.t==='e'?'#3a8cc4':l.t==='t'?'#8a7a66':'#4b4742';g.fillRect(x0,y-k/2,w,k+1);
      if(l.t==='r'){g.fillStyle='rgba(241,236,226,.38)';if(i>0&&p.l[i-1]&&p.l[i-1].t==='r')for(var q=Math.floor(L0/1.5);q<L1/1.5+1;q++)g.fillRect(ox+q*1.5*k,y+k/2-1.5,k*.7,3);else{g.fillStyle='rgba(20,18,16,.3)';g.fillRect(x0,y+k/2-4,w,4)}}
      if(l.t==='e'){g.fillStyle='rgba(255,255,255,.2)';for(q=0;q<9;q++){var ex=x0+mod(q*w/8+t*l.v*k*.8+i*53,w+60)-40;g.fillRect(ex,y-k*.3+(q*37+i*11)%Math.max(1,k*.6),k*.45,2.5)}}
      if(l.t==='g'){g.fillStyle='rgba(255,255,255,.55)';for(q=0;q<8;q++){g.save();g.translate(x0+(q*w/7+i*41)%w,y-k*.2+(q%3)*k*.2);g.rotate(-.5);g.fillRect(0,0,k*.5,3);g.restore()}}
      if(l.t==='t'){g.fillStyle='#5a4432';for(q=Math.floor(L0*2);q<L1*2;q++)g.fillRect(ox+q*k/2,y-k*.36,k*.2,k*.72);g.fillStyle='#c9cdd2';g.fillRect(x0,y-k*.24,w,4);g.fillRect(x0,y+k*.18,w,4)}
      if(ar&&i===p.but){for(q=0;q<Math.ceil(w/(k/2));q++)for(var z=0;z<2;z++){g.fillStyle=(q+z)%2?'#141210':'#fff';g.fillRect(x0+q*k/2,y+k/2-(z+1)*k*.22,k/2,k*.22)}}}
    /* de haut en bas : ce qui est plus près passe devant */
    for(i=Math.ceil(bas+ro+1);i>=Math.floor(bas)-1;i--){if(i<0||p.but&&i>=p.but){if(i>=0||1){for(q=Math.floor(L0);q<L1;q++)if((q<0||q>=NC)&&mod(q*7+i*3,3))arbre(g,Xc(q),Y(i),k,c0,1,neige)}}
      else{l=bande(p,i);y=Y(i);if(l.t==='h'){for(q=Math.floor(L0);q<L1;q++)if(q<0||q>=NC?mod(q*7+i*3,4):l.o[q])arbre(g,Xc(q),y,k,c0,q<0||q>=NC?1:l.o[q],neige)}
        else if(l.t==='r')for(q=0;q<l.n.length;q++){var x=ou(l,q,t);if(x<L1+1&&x+l.w>L0-1)auto(g,ox+(x+.5)*k,y,l.w*k,k,l)}
        else if(l.t==='e')for(q=0;q<l.n.length;q++){x=ou(l,q,t);if(x<L1+1&&x+l.w>L0-1)rond(g,ox+(x+.5)*k,y,l.w*k,k,l,q,t,c0)}
        else if(l.t==='t'){var tr=train(l,t),al=tr.dans<1.15||tr.la;if(tr.la){var tx=l.v>0?tr.av-l.w:tr.av;for(q=0;q<5;q++){var wx=ox+(tx+q*4+.5)*k,te=l.v>0?q===4:q===0;box(g,wx+2,y-k*.42,k*3.8,k*.84,k*.12,te?VO[l.co]:'#d8d0c1');g.fillStyle=te?'#22364a':Q.nuance(VO[l.co],-.1);if(te)g.fillRect(l.v>0?wx+k*3.2:wx+k*.3,y-k*.3,k*.3,k*.6);else{g.fillRect(wx+2,y-k*.08,k*3.8,k*.16);g.fillStyle='#22364a';for(z=0;z<4;z++)g.fillRect(wx+k*(.3+z*.9),y-k*.32,k*.5,k*.2)}}}
          [-.5,NC-.5].forEach(function(q){var fx=ox+(q+.5)*k;g.fillStyle='#141210';g.fillRect(fx-2.5,y-k*.5,5,k*.8);box(g,fx-k*.2,y-k*.72,k*.4,k*.3,4,'#141210');[-1,1].forEach(function(s){circ(g,fx+s*k*.1,y-k*.57,k*.075,al&&(Math.sin(t*18)>0)===(s>0)?'#ff3b1f':'#5b1a10')})})}}
      /* les autres joueurs, puis nous */
      X.autres(p).forEach(function(id){var q=p.gh&&p.gh[id],s=p.ps[id];if(!q||s.x&&!s.f||Math.round(q.y)!==i)return;perso(g,X.duJoueur(id),Xc(q.u),Y(q.y),k,0,Q.couleur(id),0,.6);if(!nu)X.nom(g,s.n,Xc(q.u),Y(q.y)-k*.7,null,12)});
      p.j.forEach(function(o){var z=posJ(o);if(Math.round(z[1])!==i||!o.ok||o.stun>.25)return;if(o.inv>0&&Math.sin(p.h*28)>0)return;perso(g,o.a,Xc(z[0])+(o.bute>0?Math.sin(p.h*70)*2:0),Y(z[1]),k,0,o.c0c||CO.R,z[2],o===j?1:.8);if(o.nom&&!nu&&p.j.length>1)X.nom(g,o.nom,Xc(z[0]),Y(z[1])-k*(.7+z[2]*.4),null,12)})}
    (p.ecl||[]).forEach(function(e){g.globalAlpha=cl(e.t);g.fillStyle=e.co;g.fillRect(Xc(e.c)-3,Y(e.i)-3,7,7)});g.globalAlpha=1;
    if(p.la!=null){var ly=Y(p.la-.5);if(ly<y0+h){g.fillStyle='#e2361b';g.beginPath();g.moveTo(x0,y0+h);for(q=0;q<=24;q++)g.lineTo(x0+q*w/24,ly+Math.sin(q*1.3+t*3)*6);g.lineTo(x0+w,y0+h);g.fill();g.fillStyle='#f07a1a';g.beginPath();g.moveTo(x0,y0+h);for(q=0;q<=24;q++)g.lineTo(x0+q*w/24,ly+14+Math.sin(q*1.1-t*2.4)*6);g.lineTo(x0+w,y0+h);g.fill();for(q=0;q<9;q++)circ(g,x0+(q*w/8+31)%w,ly+34+((q*29+t*20)%60),5+q%3*2,CO.Y)}}
    if(w>NC*k+4){g.fillStyle='rgba(20,18,16,.34)';g.fillRect(x0,y0,ox-x0,h);g.fillRect(ox+NC*k,y0,ox-x0+1,h)}
    if(mj){var px=Xc(P[0]),py=Y(P[1]),rr=k*3.1,rg=g.createRadialGradient(px,py,k*1.2,px,py,rr);rg.addColorStop(0,'rgba(10,9,24,0)');rg.addColorStop(1,'rgba(10,9,24,.93)');g.fillStyle=rg;g.fillRect(x0,y0,w,h);for(i=Math.max(0,Math.floor(bas));i<=bas+ro;i++){l=bande(p,i);if(p.but&&i>=p.but)break;y=Y(i);if(l.t==='r')for(q=0;q<l.n.length;q++){x=ou(l,q,t);var hx=ox+(l.v>0?x+l.w+.5:x+.5)*k,s=l.v>0?1:-1;if(hx<x0-k*3||hx>x0+w+k*3)continue;var lg=g.createLinearGradient(hx,0,hx+s*k*2.4,0);lg.addColorStop(0,'rgba(255,238,160,.6)');lg.addColorStop(1,'rgba(255,238,160,0)');g.fillStyle=lg;g.beginPath();g.moveTo(hx,y-k*.2);g.lineTo(hx+s*k*2.4,y-k*.46);g.lineTo(hx+s*k*2.4,y+k*.46);g.lineTo(hx,y+k*.2);g.fill()}if(l.t==='e')for(q=0;q<l.n.length;q++){x=ou(l,q,t);if(plonge(l,q,t)<.6){g.globalAlpha=.3;box(g,ox+(x+.5)*k,y-k*.3,l.w*k,k*.6,k*.28,'#9fd0ea');g.globalAlpha=1}}if(l.t==='t'){tr=train(l,t);if((tr.dans<1.15||tr.la)&&Math.sin(t*18)>0){g.fillStyle='rgba(255,60,30,.3)';g.fillRect(x0,y-k/2,w,k)}}}}
    g.restore()}
  function peint(p,g,W,H,nu){var y=nu?0:T.HB,v=H>W,a=p.j[0],b=p.j[1],L=p.L,d=null,c=null,i,ti=p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0;g.fillStyle='#141210';g.fillRect(0,0,W,H);
    if(p.duo){var h=(H-y);vueJ(p,g,a,0,y,v?W:W/2,v?h/2:h,nu);vueJ(p,g,b,v?0:W/2,v?y+h/2:y,v?W:W/2,v?h/2:h,nu);g.fillStyle='#141210';if(v)g.fillRect(0,y+h/2-3,W,6);else g.fillRect(W/2-3,y,6,h)}else vueJ(p,g,a,0,y,W,H-y,nu);
    if(nu)return;c=b?null:[a.mx+(p.but?' / '+p.but:''),'#3a342c',CO.Y];
    if(p.genre==='passe')d={e:ti<=L.t3?3:ti<=L.t2?2:1,t:Q.duree(ti)+(ti<=L.t2?' / '+Q.duree(ti<=L.t3?L.t3:L.t2):'')};else if(p.lim)d=Q.duree(Math.ceil(Math.max(0,p.lim-(p.ph==='finit'?p.lim:ti))));else if(p.rec)d='Record : '+p.rec;else if(b)d='Premier à '+p.but;
    T.haut(p,g,W,c,d);if(!c)p.j.forEach(function(j,i){var x=W/2+(i?2:-72);box(g,x,8,70,40,9,j.c0c);big(g,j.mx,x+35,29,27,'#fff')});
    if(p.vm>1){box(g,10,H-46,20+p.vm*30,36,9,'rgba(20,18,16,.8)');for(i=0;i<p.vm;i++)Q.coeur(g,34+i*30,H-29,9,i<a.vies?CO.R:'#4a443c')}
    if(p.salon)X.tableau(g,p,W,H,Object.keys(p.ps).map(function(i){var s=p.ps[i];return i===net.me.id?[i,a.mx,!a.ok]:[i,s.h,s.x&&!s.f]}))}

  /* ---------- parties ---------- */
  var A,UB=['bande','bandes'],S=X.scores({id:'mjtraversee',nom:'Traversée',dif:DIF,u:{loin:UB,minute:UB,riviere:UB,trafic:UB,lave:UB,nuit:UB}}),fi=0;
  var MI={riviere:['La rivière','#1c7f96',{seul:'e',coule:1},'Rien que de l\'eau : saute de rondin en rondin'],trafic:['L\'autoroute','#5b6270',{seul:'r',dens:1,max:6,long:1},'Des routes et encore des routes'],lave:['La lave monte','#a5301c',{lave:1,eau:.25},REG.lave],nuit:['Dans le noir','#3a3472',{nuit:1,eau:.2,train:.12},REG.nuit]};
  function rD(d,x){return Object.assign({vi:DIF[d].v,max:DIF[d].m,eau:.25,train:.1},x)}
  function fait(q,x,live){var d=A?A.diff():0,moi={a:X.moi(),bot:live?null:.97,c0c:CO.R};
    if(q==='niveau')return x.boss?mk({genre:'course',but:x.nb,r:x.r,regle:'Le premier à la bande '+x.nb+' gagne, une chute fait perdre du temps'},[Object.assign(moi,{nom:'Toi'}),{a:X.hasard(x.w),bot:x.bot,nom:x.rob,c0c:CO.B}]):mk({genre:'passe',but:x.nb,r:x.r,vm:3,regle:REG[cleR(x.r)]},[Object.assign(moi,{vies:3})]);
    if(q==='menu'){var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+fi++)%WO.length];return mk({c:M.c,r:Object.assign({vi:1.1,max:4,eau:.2},M.r,{nuit:0,lave:0})},[Object.assign(moi,{vies:9})])}
    if(q==='mini'){var m=MI[x];return mk({c:m[1],titre:m[0],regle:m[3],r:rD(live?d:0,m[2]),rec:S.rec(x,d)},[moi])}
    var c=WO[[0,1,2][Math.floor(Math.random()*3)]].c;
    if(x==='loin')return mk({c:c,titre:'Le plus loin possible',regle:'Une seule vie, et le trafic augmente',r:rD(d,{}),rec:S.rec('loin',d)},[moi]);
    if(x==='minute')return mk({c:'#b8690c',titre:'Une minute',regle:'Traverse un maximum de bandes en une minute',genre:'temps',lim:60,r:rD(d,{}),rec:S.rec('minute',d)},[moi]);
    if(x==='bot')return mk({c:c,titre:'Contre '+Q.BOT[d],regle:'Le premier à la bande 40 gagne, une chute fait perdre du temps',genre:'course',but:40,r:rD(d,{})},[Object.assign(moi,{nom:'Toi'}),{a:X.hasard(d),bot:DIF[d].s,nom:Q.BOT[d],c0c:CO.B}]);
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Le premier à la bande 40 gagne',genre:'course',but:40,r:rD(d,{})},[{a:X.moi(),nom:'Joueur 1',c0c:CO.R},{a:X.hasard(1),nom:'Joueur 2',c0c:CO.B}])}
  function bilan(C,p,q,k){var d=A.diff(),a=p.j[0],b=p.j[1];if(p.duo)return {t:'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[a.mx,'joueur 1'],[b.mx,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot')return S.match(C,k,d,p,[[a.mx+' – '+b.mx,'bandes']]);
    if(a.mx>9)Q.gagne(Math.min(15,Math.floor(a.mx/10)),'bandes à Traversée');var z=S.fin(C,k,d,a.mx,null,a.mx>=60);if(WHY[p.why]&&k!=='minute')z.h='<small>'+WHY[p.why]+'</small>'+z.h;return z}
  var CODE={ArrowLeft:[0,-1,1],ArrowRight:[0,1,1],ArrowUp:[1,0,1],ArrowDown:[-1,0,1],KeyA:[0,-1,0],KeyQ:[0,-1,0],KeyD:[0,1,0],KeyW:[1,0,0],KeyZ:[1,0,0],KeyS:[-1,0,0],Space:[1,0,0],Enter:[1,0,1]},DO={};
  function moiJ(p,k){return p.duo?p.j[k]:p.salon&&p.moi<0?null:p.j[0]}
  function ic(h){return '<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'mjtraversee',nom:'Traversée',px:'trv',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,debout:[540,980],avance:120,avanceN:90,
    cartes:[{k:'loin',n:'Le plus loin',d:'Une seule vie, le trafic augmente',ico:'<svg class="ic-bn" viewBox="0 0 32 28" aria-hidden="true"><path d="M16 1l11 13h-7v13h-8V14H5z"/></svg>'},{k:'minute',n:'Une minute',d:'Un maximum de bandes',ico:'<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true"><path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g></svg>'},{k:'bot',n:'Contre le robot',d:'Le premier à la bande 40',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Écran partagé, la même route',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0;return {loin:S.carte('loin',d),minute:S.carte('minute',d),bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'riviere',n:'La rivière',d:'Rien que des rondins, et certains plongent'},{k:'trafic',n:'L\'autoroute',d:'Des routes et encore des routes'},{k:'lave',n:'La lave monte',d:'Elle te suit, et elle accélère'},{k:'nuit',n:'Dans le noir',d:'Tu ne vois que les phares'}],
    rec:function(C,k){return S.mini(k,A.diff())},
    regle:'<p>Avance avec les flèches. Au téléphone, touche l\'écran pour avancer, ou glisse le doigt pour changer de direction. Évite les voitures et les trains, et reste sur les rondins.</p><p>Tu peux attendre sur l\'herbe aussi longtemps que tu veux, sauf quand la lave monte. Dans une course, une chute te fait seulement perdre du temps.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Traversée. On joue de 2 à 8 sur la même route, et on se voit.</p>',
    fait:fait,bilan:bilan,vide:function(){DO={}},
    etoiles:function(p){var L=p.L;return L.boss?p.av>=10?3:p.av>=4?2:1:p.tf<=L.t3?3:p.tf<=L.t2?2:1},
    stats:function(p){var a=p.j[0];return p.L.boss?[[a.mx+' – '+p.j[1].mx,'bandes']]:[[a.mx,'bandes'],[Q.duree(p.tf),'temps'],[Q.duree(p.L.t3),'pour 3 étoiles']]},
    rate:function(p){return p.L.boss?'Le robot est arrivé avant toi':WHY[p.why]||''},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · joueur 2 : les flèches · au doigt, chacun sa moitié':'Flèches ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · au doigt : touche pour avancer, glisse pour changer de direction'},
    touche:function(p,c,on){var k=CODE[c],j;if(!on||!k)return;j=moiJ(p,k[2]);if(j)saute(p,j,k[0],k[1])},
    pointe:function(p,t,x,y,e,C){var i=e.pointerId;if(t==='down'){if(e.preventDefault&&e.pointerType!=='mouse')e.preventDefault();DO[i]={x:x,y:y,k:p.duo&&(C.H>C.W?y>T.HB+(C.H-T.HB)/2:x>C.W/2)?1:0};return}var D=DO[i];if(!D)return;var j=moiJ(p,D.k),dx=x-D.x,dy=y-D.y,s=26;
      if(Math.max(Math.abs(dx),Math.abs(dy))>s){D.g=1;D.x=x;D.y=y;if(j)saute(p,j,Math.abs(dx)>Math.abs(dy)?0:dy<0?1:-1,Math.abs(dx)>Math.abs(dy)?dx>0?1:-1:0);if(t!=='up')return}if(t==='up'){delete DO[i];if(!D.g&&j)saute(p,j,1,0)}},
    salon:{titre:'Traversée entre potes',modes:{course:['La course','Le premier à la bande 40 gagne',SV+'<path class="a" d="M4 20h16v10H4z"/><path class="c" d="M44 20h16v10H44z"/><path class="b d" d="M32 2l9 11h-5v12h-8V13h-5z"/></svg>'],loin:['Le plus loin','2 vies, et le trafic augmente',SV+'<path class="a" d="M2 4h20v8H2zM26 14h20v8H26z"/><path class="c" d="M12 24h20v8H12z"/><path class="b d" d="M55 6l7 9h-4v10h-6V15h-4z"/></svg>'],
        lave:['La lave monte','Une vie, le dernier rattrapé gagne',SV+'<path class="a e" d="M0 24q8-7 16 0t16 0 16 0 16 0v10H0z"/><path class="b d" d="M32 1l8 9h-5v9h-6v-9h-5z"/></svg>'],riviere:['La rivière','Rien que des rondins, 2 vies',SV+'<path class="b" d="M4 4h22v8H4zM36 14h22v8H36z"/><path class="c" d="M12 25h26v8H12z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Difficulté',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'course',N:3,d:0}},
    sm:{max:8,fait:function(m,moi){var M=m.R.m,r=rD(m.R.d,{g:m.g%1e6}),v=M==='loin'||M==='riviere'?2:1;if(M==='lave')r.lave=1;if(M==='riviere')Object.assign(r,MI.riviere[2]);return mk({genre:M==='course'?'course':'loin',but:M==='course'?40:0,vm:v>1?v:0,lim:M==='course'?0:150,r:r,regle:{course:'Le premier à la bande 40 gagne, une chute fait perdre du temps',loin:'Va plus loin que les autres, tu as 2 vies',lave:REG.lave,riviere:'Rien que de l\'eau, et tu as 2 vies'}[M]},[{a:X.moi(),vies:v,c0c:moi<0?CO.R:Q.couleur(m.ids[moi])}])},
      etat:function(p){var a=p.j[0],f=p.ph==='finit';return {h:a.mx,u:Math.round(a.c*10)/10,y:a.i,q:Math.round(p.tv*10),x:f?1:0,f:f&&a.ok?1:0}},propre:function(s){return {h:X.borne(s.h,0,9999)|0,u:X.borne(s.u,-2,15),y:X.borne(s.y,0,9999),q:X.borne(s.q,0,1e6),x:s.x?1:0,f:s.f?1:0}},
      finie:function(R,ps){var l=Object.keys(ps);return l.every(function(i){return ps[i].x})||R.m==='course'&&l.some(function(i){return ps[i].h>=40})},ordre:function(R,ps,ids){return ids.slice().sort(function(a,b){return (ps[b].h||0)-(ps[a].h||0)||(R.m==='lave'?(ps[b].q||0)-(ps[a].q||0):(ps[a].q||0)-(ps[b].q||0))})}}});
  if(PP.pouv)PP.pouv.mini('mjtraversee',{});
})();

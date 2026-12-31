/* Pixel Pause — Croque-points (refait le 31/12/2026). Déroulé, terrain, menu et salon : terrain.js et grilles.js.
   Le labyrinthe fait 21 × 11 cases, il est fabriqué par un tirage (même graine, même labyrinthe) et toujours symétrique. m[y][x] = '#' mur, '.' point, 'o' grosse pastille, ' ' vide.
   p = {pl : croqueurs, gh : robots, fr : secondes où les robots se croquent, fru : fruit, portes}. r = les règles :
     rob nombre de robots, vr leur vitesse, vp la tienne, ia part du temps où ils te suivent, tf durée des pastilles, tun (tunnels), fruit, por (portes), chas (un chasseur ne te lâche pas), nuit, vol (un robot repose des points), sans (pas de grosses pastilles),
     tmax, sf (labyrinthes à la suite), chasse (les robots se croquent tout le temps), but, fuite (aucun point, il faut tenir), duel
   En salon le chef fait tourner la partie ; chez les autres, leur croqueur avance tout de suite. */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,K=PP_CHAMP,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,NX=21,NY=11,S=44,X0=18,W=960,H=484,DX=[0,1,0,-1],DY=[-1,0,1,0];
  var DIF=T.dif([{t:'Deux robots lents, qui se perdent souvent',rob:2,vr:2.7,ia:.45,tf:8},{t:'Trois robots qui te suivent bien',rob:3,vr:3.3,ia:.65,tf:6.5},{t:'Quatre robots rapides',rob:4,vr:3.8,ia:.8,tf:5},{t:'Quatre robots presque aussi rapides que toi',rob:4,vr:4.3,ia:.94,tf:3.8}]);
  var WO=[{n:'La ville',c:'#2b6fb8',s:'ville',t:'Mange tous les points sans te faire attraper',r:{}},
    {n:'Le métro',c:'#5b6270',s:'usine',t:'Nouveau : des tunnels relient les deux côtés',r:{tun:1}},
    {n:'La jungle',c:'#2c8f56',s:'foret',t:'Nouveau : des fruits qui gèlent les robots ou te font courir',r:{fruit:1}},
    {n:'Le château',c:'#8a6d3f',s:'chateau',t:'Nouveau : des portes s\'ouvrent et se ferment',r:{por:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : tout le monde va plus vite',r:{glis:1}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : le chasseur rouge ne te lâche jamais',r:{chas:1}},
    {n:'La nuit',c:'#4a42a0',s:'nuit',t:'Nouveau : on ne voit qu\'autour de toi',r:{nuit:1}},
    {n:'Le marché',c:'#b03a86',s:'fete',t:'Nouveau : le voleur repose des points derrière lui',r:{vol:1}},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : plus aucune grosse pastille',r:{sans:1,tun:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Tous les labyrinthes à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{tun:1,chas:1},{por:1,fruit:1},{nuit:1,tun:1},{vol:1,glis:1},{sans:1,fruit:1,tun:1},{por:1,chas:1}];
  function cleR(r){return ['nuit','vol','sans','chas','por','glis','fruit','tun'].filter(function(k){return r[k]})[0]||'x'}
  var REG={x:'Mange tous les points, les grosses pastilles te rendent plus fort',tun:'Les tunnels passent d\'un côté à l\'autre',fruit:'Attrape les fruits : ils gèlent les robots ou te font courir',por:'Les portes clignotent avant de changer',glis:'Tout va plus vite, anticipe tes virages',chas:'Le chasseur rouge te suit partout',nuit:'On ne voit qu\'autour de toi, retiens le chemin',vol:'Le voleur violet repose des points derrière lui',sans:'Aucune grosse pastille : il faut les semer',chasse:'Les robots ont peur : croque-les',duel:'Mange plus de points que l\'autre'},
    NOM={x:'Le labyrinthe',tun:'Les tunnels',fruit:'Les fruits',por:'Les portes',glis:'Ça file',chas:'Le chasseur',nuit:'Dans le noir',vol:'Le voleur',sans:'Sans pastille'};
  var CG=['#ff5a47','#ff9a3d','#ff7ac0','#47d18c','#7ee0ff'],CP=['#ffd23f','#3fb8ff'];

  /* ---------- niveaux : par monde, 8 labyrinthes, 2 chasses et 2 duels ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=Object.assign({},M.r||FIN[i%6]);if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);
    r.g=n*31+7;r.rob=2+Math.round(d*1.7);r.vr=2.45+d*1.45;r.ia=.35+d*.5;r.tf=8-d*3.6;L.r=r;
    if(i===2||i===8){r.chasse=1;r.rob=4;delete r.sans;delete r.vol;delete r.chas;r.but=5+Math.round(d*7)+(i>5?1:0);r.tmax=75;r.vr=2.3+d*1.1;L.t='chasse';L.n='La chasse';L.but='Croque '+r.but+' robots en '+Q.duree(75);L.t3=Math.round(r.but*(3.6+d*.4));L.t2=Math.round(L.t3*1.5);L.e=['Croque-les tous','Finis en '+Q.duree(L.t2)+' au plus','Finis en '+Q.duree(L.t3)+' au plus'];return L}
    if(i===5||i===11){r.duel=1;delete r.vol;r.rob=1+Math.round(d*2);L.boss=1;L.rob=Q.ROB[w];L.bot={s:.12+d*.75+(i===11?.08:0),v:.74+d*.2};L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Mange plus de points que lui';L.e=['Gagne le duel','Gagne avec 10 points d\'avance','Gagne avec 25 points d\'avance'];return L}
    L.t='points';L.n=NOM[cleR(r)];L.but='Mange tous les points';L.e=['Mange tous les points','Perds une vie au plus','Ne perds aucune vie'];return L}

  /* ---------- le labyrinthe ---------- */
  function carte(g,r){var R=T.hasard(g),m=[],x,y,i,k;for(y=0;y<NY;y++){m.push([]);for(x=0;x<NX;x++)m[y].push('#')}
    function ouvre(x,y){m[y][x]='.';m[y][NX-1-x]='.'}
    /* à gauche, 5 × 5 carrefours reliés au hasard ; à droite, le reflet */
    var vu={},p=[[1,1]];vu['1,1']=1;ouvre(1,1);while(p.length){var c=p[p.length-1],l=[];for(i=0;i<4;i++){x=c[0]+DX[i]*2;y=c[1]+DY[i]*2;if(x>0&&x<10&&y>0&&y<NY&&!vu[x+','+y])l.push(i)}if(!l.length){p.pop();continue}i=l[Math.floor(R()*l.length)];x=c[0]+DX[i]*2;y=c[1]+DY[i]*2;vu[x+','+y]=1;ouvre(c[0]+DX[i],c[1]+DY[i]);ouvre(x,y);p.push([x,y])}
    m[1][10]=m[5][10]=m[9][10]='.';
    /* aucun cul-de-sac, et quelques boucles en plus */
    for(k=0;k<2;k++)for(y=1;y<NY;y+=2)for(x=1;x<10;x+=2){var o=[],f=[];for(i=0;i<4;i++){var a=x+DX[i],b=y+DY[i];if(m[b][a]!=='#')o.push(i);else if(a>0&&a<11&&b>0&&b<NY-1)f.push(i)}if((o.length<2||k&&R()<.12)&&f.length){i=f[Math.floor(R()*f.length)];ouvre(x+DX[i],y+DY[i])}}
    if(r.tun)[3,7].forEach(function(y){m[y][0]=m[y][NX-1]=' '});
    if(!r.sans&&!r.chasse&&!r.fuite)[[1,1],[1,9]].forEach(function(q){m[q[1]][q[0]]=m[q[1]][NX-1-q[0]]='o'});
    if(r.chasse||r.fuite)for(y=0;y<NY;y++)for(x=0;x<NX;x++)if(m[y][x]==='.')m[y][x]=' ';
    m[5][10]=' ';return m}
  function portes(p,g){var R=T.hasard(g+99),l=[],x,y;for(y=1;y<NY-1;y++)for(x=2;x<9;x++)if((x+y)%2&&p.m[y][x]!=='#')l.push([x,y]);p.po=[];for(var k=0;k<4&&l.length;k++){var q=l.splice(Math.floor(R()*l.length),1)[0];p.po.push({x:q[0],y:q[1],g:k%2},{x:NX-1-q[0],y:q[1],g:(k+1)%2})}}
  function ferme(p,x,y){if(!p.po)return false;var o=Math.floor(p.h/3.4)%2;for(var i=0;i<p.po.length;i++)if(p.po[i].x===x&&p.po[i].y===y)return p.po[i].g!==o;return false}
  function libre(p,x,y){if(p.r.tun&&(x<0||x>=NX))return true;return !!p.m[y]&&!!p.m[y][x]&&p.m[y][x]!=='#'&&!ferme(p,x,y)}
  function mod(x){return (x+NX)%NX}
  /* distances depuis une ou plusieurs cases */
  function dist(p,l){var D=new Int16Array(NX*NY).fill(999),q=[],i,k;l.forEach(function(c){var z=c[1]*NX+mod(c[0]);D[z]=0;q.push(z)});for(i=0;i<q.length;i++){var x=q[i]%NX,y=(q[i]-x)/NX;for(k=0;k<4;k++){var a=x+DX[k],b=y+DY[k];if(!libre(p,a,b))continue;var z=b*NX+mod(a);if(D[z]>D[q[i]]+1){D[z]=D[q[i]]+1;q.push(z)}}}return D}

  /* ---------- une partie ---------- */
  var DEP=[[10,9],[1,9],[19,9],[1,1],[19,1],[10,1]];
  function joueur(i,o){return Object.assign({i:i,pts:0,nr:0,mort:0,inv:0,bo:0,gu:0,d:1,nd:1},o)}
  function mk(o){var p=T.partie(Object.assign({r:{},pl:[],gh:[],vies:3,perdu:0,lv:0,fr:0,ge:0,mang:0},o)),r=p.r;p.g0=r.g||1+Math.floor(Math.random()*1e6);if(!p.pl.length)p.pl=[joueur(0,{bot:p.demo})];
    neuf(p);p.sim=function(dt){sim(p,dt)};p.peint=function(g,LW,LH,nu){peint(p,g,LW,LH,nu)};p.annonceFin=function(){return annFin(p)};return p}
  function neuf(p){p.m=carte(p.g0+p.lv*13,p.r);if(p.r.por)portes(p,p.g0+p.lv*13);p.tot=0;p.m.forEach(function(l){l.forEach(function(c){if(c==='.'||c==='o')p.tot++})});p.re=p.tot;p.vq=22;p.fru=null;p.tfr=4;p.fr=p.r.chasse?1e6:0;p.pl.forEach(function(j){place(p,j)});robots(p)}
  function place(p,j){var q=DEP[p.pl.length>1?j.i+1:0];j.x=j.tx=q[0];j.y=j.ty=q[1];j.d=j.nd=j.i%2?3:1;j.inv=p.pl.length>1?2:.6;j.mort=0}
  function robots(p){var r=p.r;p.gh=[];for(var i=0;i<(r.rob||3);i++)p.gh.push(robot0(p,i))}
  function robot0(p,i){return {x:9+i%3,y:5,tx:9+i%3,ty:5,d:i%2?3:1,c:p.r.vol&&i===0?'#a884ff':p.r.chas&&i===0?'#ff2a1a':CG[(i+(p.r.vol||p.r.chas?0:0))%5],k:p.r.vol&&i===0?'v':p.r.chas&&i===0?'c':'',at:i*1.1,cro:0}}
  /* une case à la fois ; choix(e) est appelé à chaque carrefour */
  function avance(p,e,v,dt,choix){var st=v*dt,n=0;while(st>0&&n++<4){var dx=e.tx-e.x,dy=e.ty-e.y,d=Math.abs(dx)+Math.abs(dy);if(d>st){e.x+=Math.sign(dx)*st;e.y+=Math.sign(dy)*st;return true}st-=d;e.x=e.tx;e.y=e.ty;
      if(e.x<0||e.x>=NX){e.x=e.tx=mod(e.x)}choix(e);if(e.stop)return false;if(libre(p,e.x+DX[e.d],e.y+DY[e.d])){e.tx=e.x+DX[e.d];e.ty=e.y+DY[e.d]}else return false}return true}
  function demi(e){/* demi-tour immédiat */if(e.nd===(e.d+2)%4&&(e.x!==e.tx||e.y!==e.ty)){e.tx-=DX[e.d];e.ty-=DY[e.d];e.d=e.nd}}
  function tourne(p){return function(e){if(e.nd!==e.d&&libre(p,e.x+DX[e.nd],e.y+DY[e.nd]))e.d=e.nd}}
  function vj(p,j){return (p.r.vp||4.9)*(p.r.glis?1.28:1)*(j.gu>0?1.35:1)*(j.v||1)}
  function sim(p,dt){var r=p.r,i,multi=p.pl.length>1;if(r.tmax&&p.t>=r.tmax){fin(p,!r.but,'temps');return}
    if(p.dead>0){p.dead-=dt;if(p.dead<=0){p.pl.forEach(function(j){place(p,j)});if(p.vies>0)robots(p)}return}
    if(p.fr>0&&!r.chasse){p.fr-=dt;if(p.fr<=0)p.mult=0}if(p.ge>0)p.ge-=dt;
    p.pl.forEach(function(j,k){if(j.parti)return;if(j.inv>0)j.inv-=dt;if(j.gu>0)j.gu-=dt;if(j.mort>0){j.mort-=dt;if(j.mort<=0)place(p,j);return}
      if(!j.bot){var c=p.inp[k];if(c&&c.d!=null&&c.d>=0){j.nd=c.d;demi(j)}}
      j.bouge=avance(p,j,vj(p,j),dt,function(e){mange(p,j);if(j.bot)pense(p,j);tourne(p)(e)});mange(p,j);j.bo+=j.bouge?dt*11:0});
    if(p.ph!=='jeu')return;
    if(r.fuite){p.tr=(p.tr||0)+dt;p.sec=Math.floor(p.t);if(p.tr>7&&p.gh.length<9){p.tr=0;p.gh.push(robot0(p,p.gh.length));T.bruit(p,'lache')}}
    if(!p.re&&!r.chasse&&!r.fuite){if(r.sf){p.lv++;T.bruit(p,'or');T.dit(p,'Labyrinthe '+(p.lv+1),CO.Y);p.pl.forEach(function(j){j.pts+=multi?0:200});neuf(p)}else fin(p,true);return}
    if(r.fruit||r.sf&&!r.chasse){p.tfr-=dt;if(p.tfr<=0){if(p.fru){p.fru=null;p.tfr=5}else{var l=[];for(var y=1;y<NY;y++)for(var x=1;x<NX-1;x++)if(p.m[y][x]===' ')l.push([x,y]);if(l.length){var q=l[Math.floor(Math.random()*l.length)];p.fru={x:q[0],y:q[1],k:Math.floor(Math.random()*3)}}p.tfr=8}}}
    for(i=0;i<p.gh.length;i++){var g=p.gh[i];if(g.at>0){g.at-=dt;continue}if(p.ge>0&&!g.cro)continue;var v=(r.vr||3.2)*(r.glis?1.28:1)*(1+(r.sf?Math.min(.3,p.lv*.04):0))*(g.cro?2.4:p.fr>0?.62:g.k==='c'?1.04:1);avance(p,g,v,dt,function(e){guide(p,e)});
      for(var k=0;k<p.pl.length;k++){var j=p.pl[k];if(j.mort>0||j.parti||g.cro||Math.abs(j.x-g.x)+Math.abs(j.y-g.y)>.62)continue;
        if(p.fr>0){g.cro=1;j.nr++;p.mult=Math.min(4,(p.mult||0)+1);var pt=r.duel||multi?5:r.chasse?50:50*p.mult*2;j.pts+=pt;T.bruit(p,'or');T.dit(p,'+'+pt,CO.Y);T.eclats(p,X0+(g.x+.5)*S,(g.y+.5)*S,g.c,18,260);if(r.but&&j.nr>=r.but){fin(p,true);return}}
        else if(!(j.inv>0)){T.bruit(p,'rate');T.secoue(p,9);T.eclats(p,X0+(j.x+.5)*S,(j.y+.5)*S,coul(p,j),22,280);p.fr=r.chasse?1e6:0;if(r.fuite){fin(p,true);return}if(multi){j.mort=2.2}else{p.vies--;p.perdu++;if(p.vies<=0){fin(p,false,'vies');return}p.dead=1.1;return}}}}}
  function mange(p,j){var x=Math.round(j.x),y=Math.round(j.y);if(Math.abs(j.x-x)+Math.abs(j.y-y)>.42||!p.m[y])return;var c=p.m[y][x];if(c==='.'||c==='o'){p.m[y][x]=' ';p.re--;p.mang++;j.mg=(j.mg||0)+1;j.pts+=p.pl.length>1?1:c==='o'?50:10;if(c==='o'){p.fr=p.r.tf||6;p.mult=0;p.gh.forEach(function(g){if(!g.cro&&!g.at)g.d=(g.d+2)%4,g.demi=1});T.bruit(p,'bonus')}else if(p.live&&!(j.bot&&p.pl.length>1)&&(j.i===(p.moi||0)||p.duo))Q.son(p.mang%2?420:520,p.mang%2?560:400,.05,.07,'triangle')}
    var f=p.fru;if(f&&f.x===x&&f.y===y){p.fru=null;p.tfr=6;T.bruit(p,'mange');j.pts+=p.pl.length>1?4:100;if(f.k===0){p.ge=4;T.dit(p,'Robots gelés','#9fdcff')}else if(f.k===1){j.gu=6;T.dit(p,'Plus vite !','#ff9a3d')}else{j.pts+=p.pl.length>1?4:200;T.dit(p,p.pl.length>1?'+8':'+300',CO.Y)}}}
  /* un robot à un carrefour : il va vers le croqueur le plus proche, ou au hasard ; croqué, il rentre au milieu */
  function guide(p,e){if(e.demi){e.demi=0;if(libre(p,e.x+DX[e.d],e.y+DY[e.d]))return}if(e.k==='v'&&!e.cro&&p.vq>0&&p.m[e.y]&&p.m[e.y][e.x]===' '&&e.x>0&&e.x<NX-1&&Math.random()<.22){p.m[e.y][e.x]='.';p.re++;p.vq--}
    if(e.cro&&e.x===10&&e.y===5){e.cro=0;e.at=p.r.chasse?1.2:2}
    var o=[],i;for(i=0;i<4;i++)if(i!==(e.d+2)%4&&libre(p,e.x+DX[i],e.y+DY[i]))o.push(i);if(!o.length)o=libre(p,e.x+DX[(e.d+2)%4],e.y+DY[(e.d+2)%4])?[(e.d+2)%4]:[e.d];if(o.length===1){e.d=o[0];return}
    var l=p.pl.filter(function(j){return !(j.mort>0)&&!j.parti}).map(function(j){return [Math.round(j.x),Math.round(j.y)]}),peur=p.fr>0;if(e.cro)l=[[10,5]];else if(!l.length||Math.random()>(e.k==='c'?.98:peur?.8:p.r.ia||.6)){e.d=o[Math.floor(Math.random()*o.length)];return}
    var D=dist(p,l);o.sort(function(a,b){var A=D[(e.y+DY[a])*NX+mod(e.x+DX[a])],B=D[(e.y+DY[b])*NX+mod(e.x+DX[b])];return e.cro||!peur?A-B:B-A});e.d=o[0]}
  /* un croqueur joué par l'ordinateur : le point le plus proche parmi les chemins sûrs, sinon la fuite */
  function pense(p,j){var B=j.bot,x=j.x,y=j.y,i,peur=p.fr>.8,l=p.gh.filter(function(g){return !g.cro&&(g.at<.5||Math.abs(g.x-x)+Math.abs(g.y-y)<3)});if(Math.random()>.25+B.s*.75){var o=[];for(i=0;i<4;i++)if(libre(p,x+DX[i],y+DY[i])&&i!==(j.d+2)%4)o.push(i);if(o.length&&Math.random()<.5){j.nd=o[Math.floor(Math.random()*o.length)];return}}
    var G=!peur&&!(p.ge>1)&&l.length?dist(p,l.map(function(g){return [g.tx,g.ty]}).concat(l.map(function(g){return [Math.round(g.x),Math.round(g.y)]}))):null,D=new Int16Array(NX*NY).fill(-1),q=[[x,y,-1]],best=-1,z0=y*NX+x,k;D[z0]=0;var ca=peur?l.map(function(g){return Math.round(g.y)*NX+mod(Math.round(g.x))}):[];
    for(k=0;k<q.length;k++){var c=q[k],z=c[1]*NX+c[0],t=p.m[c[1]][c[0]],n=D[z];if(k&&(ca.indexOf(z)>=0&&n<p.fr*4||(t==='.'||t==='o'&&(!l.length||p.r.duel||p.pl.length>1||k>0&&(!G||G[z]<14||p.re<12)))||p.fru&&p.fru.x===c[0]&&p.fru.y===c[1])&&!(p.r.chasse&&ca.length&&ca.indexOf(z)<0)){best=c[2];break}
      for(i=0;i<4;i++){var a=c[0]+DX[i],b=c[1]+DY[i];if(!libre(p,a,b))continue;a=mod(a);var w=b*NX+a;if(D[w]>=0)continue;if(G&&G[w]*.98<=(n+1)+(n<2?1.3:.6))continue;D[w]=n+1;q.push([a,b,c[2]<0?i:c[2]])}}
    if(best<0){var m=-1e9;for(i=0;i<4;i++){if(!libre(p,x+DX[i],y+DY[i]))continue;var w2=(y+DY[i])*NX+mod(x+DX[i]),s=0,cn=0;if(G){s=G[w2]*2;/* on garde des sorties */for(k=0;k<4;k++)if(libre(p,mod(x+DX[i])+DX[k],y+DY[i]+DY[k]))cn++;s+=cn*.7}else s=Math.random();for(k=0;k<q.length;k++)if(q[k][2]===i)s+=.12;if(i===(j.d+2)%4)s-=.4;if(s>m){m=s;best=i}}}
    if(best>=0)j.nd=best}
  function fin(p,ok,w){var a=p.pl[0],b=p.pl[1];if(p.r.duel&&!p.salon){p.ga=a.pts>=b.pts?0:1;p.av=Math.abs(a.pts-b.pts);ok=p.duo?true:p.ga===0;w='duel'}T.fini(p,ok,w)}

  /* ---------- dessin ---------- */
  function coul(p,j){return p.salon?Q.couleur(j.id):CP[j.i%2]}
  function murs(p){/* le labyrinthe ne change pas : dessiné une fois */var k=p.g0+'/'+p.lv+p.c;if(p.mc&&p.mk===k)return p.mc;var c=document.createElement('canvas'),g,x,y;c.width=W;c.height=H;g=c.getContext('2d');g.fillStyle=Q.nuance(p.c,-.8);g.fillRect(0,0,W,H);function M(x,y){return x<0||y<0||x>=NX||y>=NY||p.m[y][x]==='#'}
    [[0,Q.nuance(p.c,.05)],[3,Q.nuance(p.c,-.52)]].forEach(function(q){g.fillStyle=q[1];for(y=0;y<NY;y++)for(x=0;x<NX;x++){if(!M(x,y))continue;var e=8+q[0],X=X0+x*S,Y=y*S,l=S-2*e;U.box(g,X+e,Y+e,l,l,6,q[1]);if(x<NX-1&&M(x+1,y))g.fillRect(X+S/2,Y+e,S,l);if(y<NY-1&&M(x,y+1))g.fillRect(X+e,Y+S/2,l,S);if(x<NX-1&&y<NY-1&&M(x+1,y)&&M(x,y+1)&&M(x+1,y+1))g.fillRect(X+S/2,Y+S/2,S,S)}});
    p.mc=c;p.mk=k;return c}
  function croqueur(g,p,j,v){if(j.parti)return;var x=X0+(j.x+.5)*S,y=(j.y+.5)*S,c=coul(p,j),R=17,mo=j.mort>0||p.dead>0&&p.pl.length<2;if(mo){var t=p.dead>0?1.1-p.dead:2.2-j.mort;if(t>.7)return;R*=1-t/.7}else if(j.inv>0&&p.pl.length>1&&Math.floor(p.h*10)%2)return;
    var a=(j.d-1)*Math.PI/2,m=mo?.9:.08+Math.abs(Math.sin(j.bo||0))*.62;if(j.gu>0)for(var k=1;k<4;k++){g.globalAlpha=.25-k*.06;circ(g,x-DX[j.d]*k*11,y-DY[j.d]*k*11,R-k*2,'#ff9a3d')}g.globalAlpha=1;
    g.save();g.translate(x,y);g.rotate(a);if(Math.abs(j.d-3)<.1)g.scale(1,-1);g.fillStyle=c;g.beginPath();g.moveTo(-3,0);g.arc(0,0,R,m,6.283-m);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(-3,-5,R*.55,3.4,5);g.lineTo(-3,-5);g.fill();circ(g,2,-R*.55,3.2,'#141210');g.restore();
    if(p.pl.length>1&&(j.n||p.duo))T.droit(g,v,x+(v?-27:0),y-(v?0:27),function(g){g.font='700 14px "Inter Tight", system-ui, sans-serif';var n=Q.trad(j.n||'Joueur '+(j.i+1)),w=g.measureText(n).width+12;box(g,-w/2,-10,w,20,6,'rgba(20,18,16,.8)');lab(g,n,0,1,14,'#fff')})}
  function robot(g,p,e,v){var x=X0+(e.x+.5)*S,y=(e.y+.5)*S,pe=p.fr>0&&!e.cro,fl=pe&&!p.r.chasse&&p.fr<1.8&&Math.floor(p.h*7)%2,c=p.ge>0&&!e.cro?'#9fdcff':pe?fl?'#fff':'#3a5bd9':e.c;T.droit(g,v,x,y,function(g){var b=Math.sin(p.h*8+e.x)*1.2;g.translate(0,b);
      if(!e.cro){box(g,-1.500,-23,3,8,1,'#8d96a5');circ(g,0,-23,3.500,pe?'#fff':CO.R);box(g,-16,-16,32,29,8,c);g.fillStyle='rgba(20,18,16,.22)';g.fillRect(-16,5,32,4);var q=Math.floor(p.h*6)%2;box(g,-13+(q?1:0),12,9,6,2,Q.nuance(c.length>4?c:'#ffffff',-.35));box(g,4-(q?1:0),12,9,6,2,Q.nuance(c.length>4?c:'#ffffff',-.35))}else g.globalAlpha=.85;
      box(g,-12,-10,24,12,4,'#141210');var d=T.dir2?0:0,ox=DX[e.d]*2,oy=DY[e.d]*2;if(v){var z=ox;ox=oy;oy=-z}if(pe){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();[-6,6].forEach(function(z){g.moveTo(z-2.500,-6.500);g.lineTo(z+2.500,-1.500);g.moveTo(z+2.500,-6.500);g.lineTo(z-2.500,-1.500)});g.stroke()}else{box(g,-9+ox,-8+oy,6,8,2,'#ffe08a');box(g,3+ox,-8+oy,6,8,2,'#ffe08a')}
      if(e.k==='v'&&!e.cro){box(g,8,2,13,13,5,'#8a5a34');circ(g,14,8,2.500,'#ffe9c0')}if(e.k==='c'&&!e.cro&&!pe){g.fillStyle='#141210';g.beginPath();g.moveTo(-12,-12);g.lineTo(-2,-8);g.lineTo(-12,-8);g.moveTo(12,-12);g.lineTo(2,-8);g.lineTo(12,-8);g.fill()}});g.globalAlpha=1}
  function peint(p,g,LW,LH,nu){var r=p.r,x,y,i;g.fillStyle=Q.nuance(p.c,-.8);g.fillRect(0,0,LW,LH);
    T.vue(g,LW,LH,nu,function(g,v){g.save();if(!v||nu){g.beginPath();g.rect(0,0,W,H);g.clip()}g.drawImage(murs(p),0,0);if(r.tun)[3,7].forEach(function(t){[0,NX-1].forEach(function(u){var X=X0+u*S;g.fillStyle='rgba(255,255,255,'+(.12+.08*Math.sin(p.h*4))+')';g.fillRect(X,t*S+6,S,S-12);lab(g,u?'»':'«',X+S/2,t*S+S/2,24,'#fff')})});
      for(y=0;y<NY;y++)for(x=0;x<NX;x++){var c=p.m[y][x],X=X0+(x+.5)*S,Y=(y+.5)*S;if(c==='.')box(g,X-3,Y-3,6,6,2,'#ffe9c0');else if(c==='o'){var z=10+Math.sin(p.h*5)*2;circ(g,X,Y,z+5,'rgba(255,210,63,.22)');circ(g,X,Y,z,CO.Y);circ(g,X-3,Y-3,3,'#fff')}}
      if(p.po){var res=p.h/3.4%1,o=Math.floor(p.h/3.4)%2;p.po.forEach(function(q){var f=q.g!==o,X=X0+q.x*S,Y=q.y*S,cl0=res>.76&&Math.floor(p.h*8)%2,h=q.x%2===0;/* un couloir couché a une porte debout */g.globalAlpha=f?(cl0?.45:1):cl0?.5:.16;if(h){box(g,X+S/2-6,Y-4,12,S+8,4,f?'#e0a800':'#8d857a');box(g,X+S/2-2,Y+4,4,S-8,2,'rgba(0,0,0,.25)')}else{box(g,X-4,Y+S/2-6,S+8,12,4,f?'#e0a800':'#8d857a');box(g,X+4,Y+S/2-2,S-8,4,2,'rgba(0,0,0,.25)')}g.globalAlpha=1})}
      if(p.fru){var F=p.fru,b=Math.sin(p.h*4)*2;T.droit(g,v,X0+(F.x+.5)*S,(F.y+.5)*S+b,function(g){circ(g,0,0,17,'rgba(255,255,255,.14)');if(F.k===0){g.fillStyle='#9fdcff';for(i=0;i<3;i++){g.save();g.rotate(i*1.047);g.fillRect(-2,-13,4,26);g.restore()}}else if(F.k===1){g.fillStyle='#ff5a47';g.beginPath();g.moveTo(-9,-7);g.quadraticCurveTo(10,-10,9,11);g.quadraticCurveTo(0,8,-9,-7);g.fill();box(g,-12,-12,7,5,2,'#47d18c')}else{circ(g,-5,5,6,'#ff5a47');circ(g,6,4,6,'#ff5a47');g.strokeStyle='#47d18c';g.lineWidth=2.500;g.beginPath();g.moveTo(-5,0);g.lineTo(3,-11);g.lineTo(6,-1);g.stroke()}})}
      p.gh.forEach(function(e){robot(g,p,e,v)});p.pl.forEach(function(j){croqueur(g,p,j,v)});
      if(r.nuit&&p.ph!=='finit'){var l=p.salon&&p.moi>=0?[p.pl[p.moi]]:p.pl,cv=p.nc||(p.nc=document.createElement('canvas'));if(!cv.width||cv.width!==W){cv.width=W;cv.height=H}var n=cv.getContext('2d');n.globalCompositeOperation='source-over';n.clearRect(0,0,W,H);n.fillStyle='rgba(8,8,22,.95)';n.fillRect(0,0,W,H);n.globalCompositeOperation='destination-out';l.forEach(function(j){var X=X0+(j.x+.5)*S,Y=(j.y+.5)*S,gr=n.createRadialGradient(X,Y,40,X,Y,p.fr>0&&!r.chasse?215:165);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');n.fillStyle=gr;n.fillRect(0,0,W,H)});g.drawImage(cv,0,0);
        p.gh.forEach(function(e){if(e.cro)return;var ox=DX[e.d]*2,X=X0+(e.x+.5)*S,Y=(e.y+.5)*S;T.droit(g,v,X,Y,function(g){g.globalAlpha=.8;box(g,-8+(v?0:ox),-7,5,6,1,'#ffe08a');box(g,4+(v?0:ox),-7,5,6,1,'#ffe08a');g.globalAlpha=1})})}
      T.peintFx(p,g);if(p.ge>0){g.strokeStyle='rgba(159,220,255,.6)';g.lineWidth=8;g.strokeRect(4,4,W-8,H-8)}g.restore()});
    if(nu)return;var a=p.pl[0],d='',ce;
    if(p.pl.length>1){T.haut(p,g,LW,null,r.tmax?Q.duree(Math.ceil(Math.max(0,r.tmax-(p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0)))):p.re+' point'+(p.re>1?'s':''));var n=p.pl.length,vv=LW<700,l0=vv?(n>4?26:n>2?38:60):n>4?58:n>2?74:100,x0=LW/2-l0*n/2;if(vv&&n>2)x0=Math.max(130,x0);p.pl.forEach(function(j,i){var c=coul(p,j);g.globalAlpha=j.parti?.3:1;box(g,x0+i*l0+2,8,l0-4,40,8,c);big(g,j.pts,x0+i*l0+l0/2,29,vv&&n>2?20:28,c==='#ffd23f'?'#141210':'#fff',l0-10);if(p.salon&&i===p.moi)box(g,x0+i*l0+6,50,l0-12,3,1,'#fff');g.globalAlpha=1});return}
    ce=r.fuite?Q.duree(Math.floor(p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0)):r.but?a.nr+' / '+r.but:r.chasse?a.nr+' robot'+(a.nr>1?'s':''):r.sf||r.tmax?Q.fr(a.pts):p.re+' point'+(p.re>1?'s':'');
    d=r.tmax?Q.duree(Math.ceil(Math.max(0,r.tmax-(p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0)))):r.fuite?p.rec?'Record : '+p.rec:'':{v:p.vies,sur:3,t:p.rec?'Record : '+p.rec:''};T.haut(p,g,LW,[ce,'#3a342c',CO.Y],d)}
  function annFin(p){var a=p.pl[0],b=p.pl[1];if(p.r.duel)return [p.duo?'Joueur '+(p.ga+1)+' gagne !':p.ok?'Tu gagnes !':(p.nom||'Le robot')+' gagne !',a.pts+' – '+b.pts];if(p.r.fuite)return ['Attrapé !',Q.duree(p.tf)];if(p.r.chasse)return [p.why==='temps'?'Temps écoulé !':'Réussi !',a.nr+' robots croqués'];return p.ok?[p.why==='temps'?'Temps écoulé !':'Réussi !',Q.fr(a.pts)+' points']:['Perdu',p.why==='temps'?'Le temps est écoulé':'Plus de vies']}

  /* ---------- parties ---------- */
  var A,film={},DE={s:.97,v:1};
  function reglesD(d,x){var D=DIF[d];return Object.assign({rob:D.rob,vr:D.vr,ia:D.ia,tf:D.tf},x)}
  function cle(k,d){return k+(d?'-'+DIF[d].id:'')}
  function rec(k,d){var b=PP.store('ag-mjcroque-'+cle(k,d));return b?k==='chasse'?b+' robot'+(b>1?'s':''):k==='fuite'?Q.duree(b):Q.fr(b)+' points':''}
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],de=live?null:DE;
    if(q==='niveau'){if(x.boss)return mk({r:x.r,nom:x.rob,regle:REG.duel,pl:[joueur(0,{bot:de,n:'Toi'}),joueur(1,{bot:x.bot,v:x.bot.v,n:x.rob})]});return mk({r:x.r,demo:de,regle:x.r.chasse?REG.chasse:REG[cleR(x.r)]})}
    if(q==='menu'){film.i=(film.i||0)+1;var w=(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length,R=Object.assign({rob:4,vr:3.2,ia:.6,tf:7,sf:1},WO[w].r||FIN[0]);delete R.nuit;return mk({c:WO[w].c,r:R,demo:DE})}
    if(q==='mini'){var M={chasse:['La chasse',{chasse:1,tmax:60,rob:5,sf:1},'#2c8f56',REG.chasse+' en une minute'],nuit:['Dans le noir',{nuit:1,sf:1},'#4a42a0',REG.nuit],vol:['Le voleur',{vol:1,sf:1},'#b03a86',REG.vol],fuite:['La fuite',{fuite:1,fruit:1,tun:1,rob:2},'#a5301c','Tiens le plus longtemps possible, un robot de plus toutes les 7 secondes']}[x];return mk({c:M[2],titre:M[0],regle:M[3],r:reglesD(d,M[1]),demo:de,rec:rec(x,d)})}
    var c=WO[[0,1,2,3,8][Math.floor(Math.random()*5)]].c;
    if(x==='solo')return mk({c:c,titre:'Classique',regle:'Des labyrinthes à l\'infini, tu as 3 vies',rec:rec('solo',d),r:reglesD(d,{sf:1})});
    if(x==='minute')return mk({c:c,titre:'Une minute',regle:'Marque un maximum de points en une minute',vies:99,r:reglesD(d,{sf:1,tmax:60})});
    if(x==='bot')return mk({c:D.c,titre:Q.BOT[d],nom:Q.BOT[d],regle:'Mange plus de points que '+Q.BOT[d],r:reglesD(d,{duel:1,tun:1,rob:[1,2,2,3][d]}),pl:[joueur(0,{n:'Toi'}),joueur(1,{bot:{s:[.25,.55,.8,.97][d]},v:[.78,.87,.95,1][d],n:Q.BOT[d]})]});
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:REG.duel,r:reglesD(d,{duel:1,tun:1,rob:2}),pl:[joueur(0,{n:'Joueur 1'}),joueur(1,{n:'Joueur 2'})]})}
  function bilan(C,p,q,k){var a=p.pl[0],b=p.pl[1],d=A.diff(),v;if(p.mang)Q.gagne(Math.min(20,1+Math.floor(p.mang/40)),'points croqués');
    if(p.duo)return {t:a.pts===b.pts?'Égalité !':'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[a.pts,'joueur 1'],[b.pts,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot'){v=T.victoire(C,'bot',DIF[d],d,p.ok,'Croque-points');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[a.pts+' – '+b.pts,'points'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    var n=k==='chasse'?a.nr:k==='fuite'?Math.floor(p.tf):a.pts,nb=n>0&&C.best(cle(k,d),n);return {t:k==='chasse'?n+' robot'+(n>1?'s':'')+' !':k==='fuite'?'Tu as tenu '+Q.duree(n):Q.fr(n)+' points !',h:Q.stats(k==='chasse'||k==='fuite'?[]:[[a.nr,a.nr>1?'robots croqués':'robot croqué'],[p.lv,p.lv>1?'labyrinthes finis':'labyrinthe fini']])+Q.record(nb,rec(k,d)||'—'),ok:!!nb,v:k==='chasse'?n>=15:k==='fuite'?n>=45:p.lv>=2}}
  /* commandes : la dernière direction demandée reste valable jusqu'au prochain carrefour ; au doigt, on glisse n'importe où */
  var ND=[-1,-1],TO={},DK={KeyW:[0,0,-1],KeyZ:[0,0,-1],KeyD:[0,1,0],KeyS:[0,0,1],KeyA:[0,-1,0],KeyQ:[0,-1,0],ArrowUp:[1,0,-1],ArrowRight:[1,1,0],ArrowDown:[1,0,1],ArrowLeft:[1,-1,0]};
  function sens(C,x,y){var q=T.dir(C,x,y);return Math.abs(q[0])>Math.abs(q[1])?q[0]>0?1:3:q[1]>0?2:0}
  function touche(p,c,on,C){var k=DK[c];if(on&&k)ND[p.duo?k[0]:0]=sens(C,k[1],k[2])}
  function pointe(p,t,x,y,e,C){var tac=e.pointerType==='touch',i=e.pointerId,q=T.dans(C,x,y),k;if(!tac){if(t==='down'&&!p.duo){var j=p.pl[p.moi||0];if(j)ND[0]=sens(C,x-(C.H>C.W?(j.y+.5)*S:X0+(j.x+.5)*S),y-(C.H>C.W?T.HB+W-(X0+(j.x+.5)*S):T.HB+(j.y+.5)*S))}return}
    if(t==='up'){delete TO[i];return}if(t==='down'){TO[i]={x:x,y:y,k:p.duo&&q[0]>W/2?1:0};return}k=TO[i];if(!k){TO[i]={x:x,y:y,k:p.duo&&q[0]>W/2?1:0};return}var dx=x-k.x,dy=y-k.y;if(Math.hypot(dx,dy)>20){ND[k.k]=sens(C,dx,dy);k.x=x;k.y=y}}

  /* ---------- salon ---------- */
  var MODR={points:{tun:1,fruit:1},chasse:{chasse:1,sf:1},nuit:{nuit:1,tun:1},vol:{vol:1}},SV='<svg viewBox="0 0 64 34" aria-hidden="true">',CQ=function(c,x){return '<path class="'+c+'" d="M'+x+' 17L'+(x+11)+' 9A14 14 0 1 0 '+(x+11)+' 25z"/>'};
  function bits(m){var s='',b=0,n=0;m.forEach(function(l){l.forEach(function(c){b=b*4+(c==='.'?1:c==='o'?2:0);if(++n===2){s+=b.toString(16);b=0;n=0}})});return n?s+(b*4).toString(16):s}
  function debits(p,s){var i=0,re=0;for(var y=0;y<NY;y++)for(var x=0;x<NX;x++,i++){if(p.m[y][x]==='#')continue;var h=parseInt(s.charAt(i>>1),16)||0,v=i%2?h&3:h>>2;p.m[y][x]=v===1?'.':v===2?'o':' ';if(v)re++}p.re=re}
  A=T.jeu({id:'mjcroque',nom:'Croque-points',px:'cq',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:90,avanceN:30,
    cartes:[{k:'solo',n:'Classique',d:'Des labyrinthes à l\'infini, 3 vies',ico:K.ic('ic-cq','<path d="M12 14L21 7A10.500 10.500 0 1 0 21 21z"/><circle class="b" cx="25" cy="14" r="2.500"/>')},{k:'minute',n:'Une minute',d:'Un maximum de points',ico:K.ICO.minute},{k:'bot',n:'Contre le robot',d:'Celui qui mange le plus gagne',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, même labyrinthe',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,h=rec('solo',d),m=rec('minute',d);return {solo:h?'Record : '+h:'',minute:m?'Record : '+m:'',bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'chasse',n:'La chasse',d:'Une minute pour croquer les robots'},{k:'fuite',n:'La fuite',d:'Tiens bon, les robots arrivent un par un'},{k:'vol',n:'Le voleur',d:'Il repose des points derrière lui'},{k:'nuit',n:'Dans le noir',d:'On ne voit qu\'autour de toi'}],
    rec:function(C,k){var r=rec(k,A.diff());return r?'Record : '+r:'Pas encore joué'},
    regle:'<p>Dirige ton croqueur avec les flèches ou ZQSD. Au doigt, glisse dans la direction voulue, n\'importe où sur l\'écran. Mange tous les points du labyrinthe sans te faire attraper par les robots.</p><p>Une grosse pastille jaune fait peur aux robots pendant quelques secondes : ils deviennent bleus et tu peux les croquer. Tu peux demander un virage un peu en avance, ton croqueur tournera dès que possible.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Croque-points. On joue de 2 à 5 dans le même labyrinthe.</p>',
    fait:fait,bilan:bilan,entree:function(C,p){return p.duo?[{d:ND[0]},{d:ND[1]}]:[{d:ND[0]}]},touche:touche,pointe:pointe,vide:function(){ND=[-1,-1];TO={}},
    etoiles:function(p){var L=p.L;return L.boss?p.av>=25?3:p.av>=10?2:1:L.t==='chasse'?p.tf<=L.t3?3:p.tf<=L.t2?2:1:p.perdu?p.perdu>1?1:2:3},
    stats:function(p){var a=p.pl[0],L=p.L;return L.boss?[[a.pts+' – '+p.pl[1].pts,'points']]:L.t==='chasse'?[[a.nr+' / '+L.r.but,'robots'],[Q.duree(L.t3),'pour 3 étoiles']]:[[Q.fr(a.pts),'points'],[a.nr,a.nr>1?'robots croqués':'robot croqué']]},
    rate:function(p){return p.L.boss?'Il a mangé plus de points que toi':p.L.t==='chasse'?'Il te manquait '+(p.L.r.but-p.pl[0].nr)+' robot'+(p.L.r.but-p.pl[0].nr>1?'s':''):'Il restait '+p.re+' point'+(p.re>1?'s':'')},
    touches:function(p){return p.duo?'Jaune : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · bleu : les flèches · au doigt, chacun sa moitié d\'écran':'Flèches ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · au doigt : glisse dans la direction voulue'},
    salon:{titre:'Croque-points entre potes',modes:{points:['Aux points','Un seul labyrinthe, celui qui mange le plus gagne',SV+CQ('b',14)+'<circle class="a" cx="42" cy="17" r="4"/><circle class="a" cx="56" cy="17" r="4"/></svg>'],chasse:['La chasse','Une minute pour croquer les robots',SV+CQ('b',14)+'<path class="c" d="M40 8h18v18H40z"/></svg>'],
        nuit:['Dans le noir','Chacun ne voit qu\'autour de lui',SV+'<circle class="c" cx="32" cy="17" r="16" opacity=".35"/>'+CQ('b',32)+'</svg>'],vol:['Le voleur','Il repose des points derrière lui',SV+'<path class="c" d="M8 8h18v18H8z"/><circle class="a" cx="36" cy="17" r="4"/><circle class="a" cx="48" cy="17" r="4"/><circle class="a" cx="60" cy="17" r="3"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Robots',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'points',N:3,d:1}},
    sm:{max:5,chef:1,fait:function(m,moi){var M=m.R.m,r=reglesD(m.R.d,Object.assign({g:m.g%1e6+1,duel:1,tmax:M==='chasse'?60:120},MODR[M]));if(M==='chasse')r.rob=6;var p=mk({r:r,g0:m.g%1e6+1,pl:m.ids.map(function(id,i){return joueur(i,{id:id,n:m.noms[id]})}),regle:M==='chasse'?'Croque plus de robots que les autres':'Mange plus de points que les autres'});p.moi=moi;p.salon=1;return p},
      propre:function(i){return typeof i.d==='number'&&i.d>=0&&i.d<4?{d:i.d|0}:{}},
      photo:function(p){var z=function(v){return Math.round(v*100)};return {k:p.lv,h:+p.h.toFixed(2),b:bits(p.m),j:p.pl.map(function(j){return [z(j.x),z(j.y),j.d,j.pts,+Math.max(0,j.mort).toFixed(2),j.gu>0?1:0,j.parti?1:0,j.inv>0?1:0]}),r:p.gh.map(function(g){return [z(g.x),z(g.y),g.d,g.cro]}),f:p.fr>999?999:+Math.max(0,p.fr).toFixed(1),q:p.ge>0?1:0,u:p.fru?[p.fru.x,p.fru.y,p.fru.k]:0,mo:p.mots[0]?[p.mots[0].s,p.mots[0].c,+p.mots[0].t.toFixed(2)]:0}},
      lit:function(p,s){if(s.k!==p.lv){p.lv=s.k;neuf(p)}if(typeof s.h==='number'&&Math.abs(p.h-s.h)>.12)p.h=s.h;debits(p,s.b);s.j.forEach(function(q,i){var j=p.pl[i];if(!j)return;j.sx=q[0]/100;j.sy=q[1]/100;if(i!==p.moi)j.d=q[2];j.pts=q[3];if(q[4]>0&&!(j.mort>0))T.eclats(p,X0+(j.x+.5)*S,(j.y+.5)*S,coul(p,j),20,260);if(!q[4]&&j.mort>0){j.x=j.tx=Math.round(j.sx);j.y=j.ty=Math.round(j.sy)}j.mort=q[4];j.gu=q[5];j.parti=q[6];j.inv=q[7]});
        while(p.gh.length<s.r.length)p.gh.push(robot0(p,p.gh.length));s.r.forEach(function(q,i){var g=p.gh[i];g.sx=q[0]/100;g.sy=q[1]/100;g.d=q[2];g.cro=q[3]});p.fr=s.f;p.ge=s.q;p.fru=s.u?{x:s.u[0],y:s.u[1],k:s.u[2]}:null;if(s.mo&&(!p.mots[0]||p.mots[0].s!==s.mo[0]))p.mots=[{s:s.mo[0],c:s.mo[1],t:s.mo[2],a:0}]},
      lisse:function(p,dt){function vers(e){if(e.sx==null)return;if(Math.abs(e.sx-e.x)+Math.abs(e.sy-e.y)>2.2){e.x=e.sx;e.y=e.sy;return}var k=Math.min(1,dt*16);e.x+=(e.sx-e.x)*k;e.y+=(e.sy-e.y)*k}
        p.pl.forEach(function(j,i){if(i!==p.moi||j.mort>0){vers(j);j.bo+=dt*11;return}var c=p.inp[i];if(c&&c.d>=0){j.nd=c.d;demi(j)}if(avance(p,j,vj(p,j),dt,tourne(p)))j.bo+=dt*11;if(j.sx!=null&&Math.abs(j.sx-j.x)+Math.abs(j.sy-j.y)>1.9){j.x=j.tx=Math.round(j.sx);j.y=j.ty=Math.round(j.sy)}});p.gh.forEach(vers)},
      part:function(p,i){p.pl[i].parti=1},
      classe:function(p){var l=p.pl.filter(function(j){return !j.parti}).sort(function(a,b){return b.pts-a.pts}),q=T.points(l.map(function(j){return j.id}));q.forEach(function(x,i){if(!l[i].pts)x.pt=0;else if(i&&l[i].pts===l[i-1].pts)x.pt=q[i-1].pt});return q}}});
})();

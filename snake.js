/* Pixel Pause — Paquet Snake (refait le 31/12/2026). Déroulé, terrain, menu et salon : terrain.js et grilles.js.
   Une grille de 28 × 15 cases. Une partie p = {s : serpents (b = cases, tête en premier), f : paquets, mur : cases bouchées, mob : caisses qui bougent}. r = les règles :
     bord (on traverse les bords), mur (numéro d'un plan de murs), vite (ça accélère à chaque paquet), nuit, piege (paquets piégés), or (paquets dorés qui disparaissent), mob, nf (paquets à la fois), tron (la queue ne s'arrête jamais)
     but (paquets à manger), tmax. fin de partie : p.genre = 'mange', 'duel' (le premier à but), 'reste' (le dernier en vie), 'temps' (le plus de paquets)
   En salon le chef fait tourner la partie et envoie les serpents à chaque pas. */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,NC=28,NL=15,K=32,OX=32,OY=2,COL=['#2fae5f','#2f7fe0','#e2361b','#8a4bd8','#f07a1a','#d6458c'];
  var DIF=T.dif([{t:'Le serpent avance doucement',i:.125,s:.35},{t:'Le serpent avance bien',i:.105,s:.6},{t:'Le serpent va vite',i:.088,s:.82},{t:'Le serpent file, il faut prévoir ses virages',i:.074,s:1}]);
  var WO=[{n:'La prairie',c:'#2c8f56',s:'foret',t:'Mange les paquets sans te mordre la queue',r:{}},
    {n:'Les rochers',c:'#b5562b',s:'desert',t:'Nouveau : des murs au milieu du terrain',r:{mur:1}},
    {n:'Le large',c:'#1c7f96',s:'mer',t:'Nouveau : on traverse les bords',r:{bord:1}},
    {n:'La jungle',c:'#5a7d1e',s:'champi',t:'Nouveau : un serpent robot joue contre toi',r:{bot:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : tu accélères à chaque paquet',r:{vite:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : des paquets piégés à éviter',r:{piege:3}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tu ne vois qu\'autour de ta tête',r:{nuit:1}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : des caisses qui se déplacent',r:{mob:3}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : des paquets dorés qui disparaissent vite',r:{or:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{mur:3,piege:3},{nuit:1,bord:1},{mob:3,vite:1},{bot:1,mur:2,piege:2},{nuit:1,mur:1},{or:1,mob:4}];
  function cleR(r){return r.tron?'tron':r.nuit?'nuit':r.mob?'mob':r.bot?'bot':r.piege?'piege':r.or?'or':r.vite?'vite':r.mur?'mur':r.bord?'bord':'x'}
  var REG={x:'Mange les paquets, évite les bords et ta queue',mur:'Évite les murs, et passe par les ouvertures',bord:'Sors d\'un côté, tu reviens de l\'autre',bot:'Un robot mange aussi tes paquets',vite:'Chaque paquet te fait accélérer',piege:'Ne touche pas aux paquets rouges, ils sont piégés',nuit:'Tu ne vois qu\'autour de ta tête et des paquets',mob:'Les caisses se déplacent, ne reste pas devant',or:'Un paquet doré en vaut trois, mais il disparaît vite',tron:'Ta queue ne raccourcit jamais, garde de la place'},
    NOM={x:'Le repas',mur:'Entre les murs',bord:'Traverse les bords',bot:'À deux sur la grille',vite:'Ça accélère',piege:'Paquets piégés',nuit:'Dans le noir',mob:'Les caisses',or:'La ruée vers l\'or',tron:'Queue sans fin'};

  /* ---------- niveaux ---------- */
  /* un monde : 8 repas, 2 fois « queue sans fin », et les duels 6 et 12 */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=M.r?Object.assign({},M.r):Object.assign({},FIN[i%6]);
    if(w&&M.r&&i%3===1)Object.assign(r,w>3?WO[1+(i+w)%(w-1)].r:{});if(r.mur)r.mur=1+(i+w)%6;if(r.piege)r.piege=2+Math.round(d*3);r.g=n+1;L.r=r;L.it=.135-d*.05;L.s=.05+d*.85;
    if(i===5||i===11){L.t='duel';L.boss=1;L.rob=Q.ROB[w];delete r.bot;delete r.vite;r.nf=2;r.but=(i===11?10:7)+Math.round(d*3);L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Mange '+r.but+' paquets avant le robot';L.k3=Math.max(3,r.but-5);L.k2=r.but-2;L.e=['Gagne le duel','Laisse '+L.k2+' paquets au robot au plus','Laisse '+L.k3+' paquets au robot au plus'];return L}
    if(i===4||i===9){L.t='tron';delete r.bot;if(!M.r)delete r.mur;delete r.vite;delete r.or;r.tron=1;r.nf=3;L.sec=16+Math.round(d*10)+(i>5?4:0);L.k2=3+Math.round(d*2);L.k3=L.k2+3;L.n=NOM.tron;L.but='Tiens '+L.sec+' secondes';L.e=['Tiens jusqu\'au bout','Mange '+L.k2+' paquets en plus','Mange '+L.k3+' paquets en plus'];return L}
    L.t='mange';r.but=6+Math.round(d*9)+i%3*2;r.nf=i%4===3?3:1;L.n=NOM[cleR(r)];L.but='Mange '+r.but+' paquets';var a=r.but*(r.nf>1?10:17)*L.it*(r.vite?.86:1)*(r.mur||r.mob?1.2:1)*(r.bord?.85:1)*(r.bot?1.25:1);L.t3=Math.ceil((a*1.15+3)/5)*5;L.t2=Math.ceil(L.t3*1.5/5)*5;L.e=['Mange tous les paquets','Finis en '+Q.duree(L.t2)+' au plus','Finis en '+Q.duree(L.t3)+' au plus'];return L}

  /* ---------- une partie ---------- */
  /* six plans de murs ; les départs (ligne 3, 7 et 11) restent libres */
  function plan(k){var m={},i;function h(x,y,n){for(i=0;i<n;i++)m[x+i+','+y]=1}function v(x,y,n){for(i=0;i<n;i++)m[x+','+(y+i)]=1}
    if(k===1){v(10,5,5);v(17,5,5)}if(k===2){h(10,5,8);h(10,9,8)}if(k===3){v(13,0,5);v(14,10,5)}if(k===4){h(9,5,4);h(15,5,4);h(9,9,4);h(15,9,4)}if(k===5){v(9,5,2);v(9,8,2);v(18,5,2);v(18,8,2);h(13,1,2);h(13,13,2);h(13,7,2)}if(k===6){v(12,2,4);v(15,9,4);h(5,5,3);h(20,9,3)}return m}
  var DEP=[[5,7,1,0],[22,7,-1,0],[5,3,1,0],[22,11,-1,0],[5,11,1,0],[22,3,-1,0]];
  function serpent(i,o){var d=DEP[i];return Object.assign({i:i,b:[[d[0],d[1]],[d[0]-d[2],d[1]],[d[0]-2*d[2],d[1]]],d:[d[2],d[3]],q:[],gr:0,sc:0,ok:1,c:COL[i],n:'',mt:0},o)}
  function mk(o,l){var p=T.partie(Object.assign({r:{},genre:'mange',f:[],mob:[],it:.12,tk:0,res:0},o)),i;p.mur=plan(p.r.mur||0);p.s=l.map(function(x,i){return serpent(i,x)});
    for(i=0;i<(p.r.mob||0);i++)p.mob.push({x:9+i*4,y:3+i*4%10,d:i%2?1:-1,v:i%2});for(i=0;i<(p.r.nf||1);i++)paquet(p,'');for(i=0;i<(p.r.piege||0);i++)paquet(p,'p');
    p.sim=function(dt){sim(p,dt)};p.peint=function(g,W,H,nu){peint(p,g,W,H,nu)};p.annonceFin=function(){return annFin(p)};p.dehors=function(){var s=p.s[p.moi];return s&&!s.ok&&p.genre==='reste'};return p}
  function pris(p,x,y,sauf){if(p.mur[x+','+y])return true;if(p.mob.some(function(m){return m.x===x&&m.y===y}))return true;return p.s.some(function(s){return s.ok&&s.b.some(function(b){return b[0]===x&&b[1]===y})})||!sauf&&p.f.some(function(f){return f.x===x&&f.y===y})}
  function paquet(p,k){for(var e=0;e<200;e++){var x=1+Math.floor(p.rnd()*(NC-2)),y=1+Math.floor(p.rnd()*(NL-2));if(pris(p,x,y))continue;if(p.s.some(function(s){return s.ok&&Math.abs(s.b[0][0]-x)+Math.abs(s.b[0][1]-y)<(k==='p'?6:3)}))continue;
      /* jamais au fond d'un cul-de-sac */
      var lib=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(d){return !p.mur[(x+d[0])+','+(y+d[1])]}).length;if(lib<3)continue;p.f.push({x:x,y:y,k:k,t:0,m:k==='o'?6:0});return}}
  function tourne(s,x,y){var l=s.q.length?s.q[s.q.length-1]:s.d;if(s.q.length>2||x===-l[0]&&y===-l[1]||x===l[0]&&y===l[1])return;s.q.push([x,y])}
  function pouv(k){return !!PP.pouv&&PP.pouv.on('snake',k)}
  function dedans(p,x,y){return p.r.bord||p.dieu?[(x+NC)%NC,(y+NL)%NL]:[x,y]}
  function sim(p,dt){p.f.forEach(function(f){f.t+=dt});p.f=p.f.filter(function(f){return !f.m||f.t<f.m});
    if(p.r.or&&(p.to=(p.to==null?2:p.to)-dt)<0){p.to=5;paquet(p,'o')}
    p.s.forEach(function(s){s.mt+=dt;if(!s.ok&&s.re&&(s.re-=dt)<=0)renait(p,s)});
    if(p.lim&&p.t>=p.lim){if(p.genre==='temps')T.fini(p,true,'temps');else T.fini(p,p.s[0].ok,'temps');return}
    p.tk+=dt;var it=p.it;if(p.r.vite)it=Math.max(.052,it*Math.pow(.965,p.s[0].sc));if(p.classique)it=Math.max(.056,it-p.s[0].sc*.0025);p.pasT=it;while(p.tk>=it&&p.ph==='jeu'){p.tk-=it;tic(p)}}
  function renait(p,s){var best=null,bv=-1;DEP.forEach(function(d){var v=1e9;if(pris(p,d[0],d[1])||pris(p,d[0]+d[2],d[1])||pris(p,d[0]+2*d[2],d[1]))return;p.s.forEach(function(o){if(o.ok)v=Math.min(v,Math.abs(o.b[0][0]-d[0])+Math.abs(o.b[0][1]-d[1]))});if(v>bv){bv=v;best=d}});if(!best){s.re=.5;return}var d=best;s.b=[[d[0],d[1]],[d[0]-d[2],d[1]],[d[0]-2*d[2],d[1]]];s.d=[d[2],d[3]];s.q=[];s.gr=0;s.ok=1;s.re=0;s.mt=0;s.av=null}
  function tic(p){p.nt=(p.nt||0)+1;p.dieu=p.live&&!p.salon&&!p.duo&&pouv('god');
    if(p.nt%5===0)p.mob.forEach(function(m){for(var k=0;k<2;k++){var x=m.x+(m.v?0:m.d),y=m.y+(m.v?m.d:0);if(x<2||y<1||x>NC-3||y>NL-2||pris(p,x,y)){m.d=-m.d;continue}m.px=m.x;m.py=m.y;m.x=x;m.y=y;break}});
    var viv=p.s.filter(function(s){return s.ok});viv.forEach(function(s){if(s.bot!=null)pense(p,s);if(s.q.length)s.d=s.q.shift();var h=s.b[0],q=dedans(p,h[0]+s.d[0],h[1]+s.d[1]);s.nx=q[0];s.ny=q[1];s.mange=null;p.f.forEach(function(f){if(f.x===q[0]&&f.y===q[1]&&f.k!=='p')s.mange=f})});
    var morts=[];viv.forEach(function(s){var x=s.nx,y=s.ny,why=null;if(x<0||y<0||x>=NC||y>=NL)why='bord';else if(p.mur[x+','+y])why='mur';else if(p.mob.some(function(m){return m.x===x&&m.y===y}))why='caisse';else if(p.f.some(function(f){return f.k==='p'&&f.x===x&&f.y===y}))why='piege';
      /* la queue avance en même temps que la tête, sauf si ce serpent grandit */
      viv.forEach(function(o){var n=o.b.length-(o.gr>0||o.mange||p.r.tron?0:1);for(var i=0;i<n;i++)if(o.b[i][0]===x&&o.b[i][1]===y)why=o===s?'queue':'autre';if(o!==s&&o.nx===x&&o.ny===y)why='autre'});
      if(why&&!(p.dieu&&!s.i))morts.push([s,why])});
    viv.forEach(function(s){if(morts.some(function(m){return m[0]===s}))return;s.av=s.b[s.b.length-1];s.b.unshift([s.nx,s.ny]);var f=s.mange;
      if(f){p.f.splice(p.f.indexOf(f),1);var v=f.k==='o'?3:1;s.sc+=v;s.gr+=f.k==='o'?2:1;if(!f.k)paquet(p,'');T.bruit(p,f.k==='o'?'or':s.bot!=null?'tick':'mange');T.eclats(p,OX+f.x*K+16,OY+f.y*K+16,f.k==='o'?CO.Y:'#fff',10,200);if(p.r.piege&&s.sc%3===0){var i=p.f.findIndex(function(q){return q.k==='p'});if(i>=0){p.f.splice(i,1);paquet(p,'p')}}}
      if(p.r.tron)return;if(s.gr>0)s.gr--;else s.b.pop()});
    morts.forEach(function(m){var s=m[0];s.ok=0;s.why=m[1];s.mt=0;T.bruit(p,s.bot!=null&&!p.salon?'casse':'boum');s.b.forEach(function(b,i){if(i%2===0)T.eclats(p,OX+b[0]*K+16,OY+b[1]*K+16,s.c,3,160)});if(s.bot==null)T.secoue(p,9);if(p.genre==='temps'||s.bot!=null&&p.genre!=='reste'||p.genre==='duel'&&p.duo)s.re=1.6;if(p.genre==='temps'){s.sc=Math.max(0,s.sc-2)}});
    var a=p.s[0],g;if(p.genre==='mange'){if(!a.ok)T.fini(p,!!p.libre,a.why);else if(p.r.but&&a.sc>=p.r.but)T.fini(p,true)}
    else if(p.genre==='duel'){g=p.s.filter(function(s){return s.sc>=p.r.but})[0];if(!p.duo&&!a.ok)T.fini(p,false,a.why);else if(g){p.ga=g.i;T.fini(p,p.duo?true:g===a,'course')}}
    else if(p.genre==='reste'){viv=p.s.filter(function(s){return s.ok});morts.forEach(function(m){m[0].rg=viv.length;p.ordre=(p.ordre||[]);p.ordre.unshift(m[0].i)});if(viv.length<2||!p.salon&&!p.duo&&!a.ok){p.ga=viv[0]?viv[0].i:-1;T.fini(p,p.duo?true:a.ok,a.why)}}}

  /* ---------- le robot : le chemin le plus court vers un paquet, sans s'enfermer ---------- */
  function pense(p,s){var h=s.b[0],occ={},i,opt=[],D=[[1,0],[-1,0],[0,1],[0,-1]];for(i in p.mur)occ[i]=1;p.mob.forEach(function(m){occ[m.x+','+m.y]=1;occ[(m.x+(m.v?0:m.d))+','+(m.y+(m.v?m.d:0))]=1});p.f.forEach(function(f){if(f.k==='p')occ[f.x+','+f.y]=1});p.s.forEach(function(o){if(!o.ok)return;o.b.forEach(function(b,j){if(j<o.b.length-1||p.r.tron||o.gr>0)occ[b[0]+','+b[1]]=1});if(o!==s&&s.bot>.5)D.forEach(function(d){occ[(o.b[0][0]+d[0])+','+(o.b[0][1]+d[1])]=1})});
    function lib(x,y){return x>=0&&y>=0&&x<NC&&y<NL&&!occ[x+','+y]}
    D.forEach(function(d){if(d[0]===-s.d[0]&&d[1]===-s.d[1])return;var q=dedans(p,h[0]+d[0],h[1]+d[1]);if(!lib(q[0],q[1]))return;
      /* on compte les cases libres et la distance au premier paquet */
      var vu={},f=[[q[0],q[1],0]],n=0,but=-1,k=0;vu[q[0]+','+q[1]]=1;while(k<f.length&&n<(p.r.tron?420:220)){var c=f[k++];n++;if(but<0&&p.f.some(function(z){return z.k!=='p'&&z.x===c[0]&&z.y===c[1]}))but=c[2];if(but>=0&&!p.r.tron&&n>s.b.length+12)break;D.forEach(function(e){var z=dedans(p,c[0]+e[0],c[1]+e[1]),kk=z[0]+','+z[1];if(!vu[kk]&&lib(z[0],z[1])){vu[kk]=1;f.push([z[0],z[1],c[2]+1])}})}
      var place=n>=s.b.length+4,v=(place?0:900-n)+(p.r.tron?-n*3+D.filter(function(e){var z=dedans(p,q[0]+e[0],q[1]+e[1]);return lib(z[0],z[1])}).length*4+(but>=0&&but<4?but-6:0)+(d[0]===s.d[0]&&d[1]===s.d[1]?0:3):but<0?60:but)+(d[0]===s.d[0]&&d[1]===s.d[1]?-.4:0);opt.push({d:d,v:v,p:place})});
    if(!opt.length)return;opt.sort(function(a,b){return a.v-b.v});var o=opt[0];if(opt[1]&&opt[1].p&&Math.random()<(1-s.bot)*.55)o=opt[1];s.q=o.d[0]===s.d[0]&&o.d[1]===s.d[1]?[]:[o.d]}

  /* ---------- dessin ---------- */
  function fond(g,p){var c=p.c,a=Q.nuance(c,p.r.nuit?-.45:.12),b=Q.nuance(c,p.r.nuit?-.5:.05),x,y;g.fillStyle=Q.nuance(c,-.42);g.fillRect(-60,-60,1080,620);
    g.fillStyle=a;g.fillRect(OX,OY,NC*K,NL*K);g.fillStyle=b;for(y=0;y<NL;y++)for(x=y%2;x<NC;x+=2)g.fillRect(OX+x*K,OY+y*K,K,K);
    if(p.r.bord){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.setLineDash([10,9]);g.lineDashOffset=-p.h*22;g.strokeRect(OX+1,OY+1,NC*K-2,NL*K-2);g.setLineDash([])}else{g.strokeStyle=Q.nuance(c,-.62);g.lineWidth=5;g.strokeRect(OX-2,OY+.5,NC*K+4,NL*K-1)}}
  function mursD(g,p){var k;for(k in p.mur){var q=k.split(','),x=OX+q[0]*K,y=OY+q[1]*K;box(g,x+1,y+4,K-2,K-3,6,'rgba(20,18,16,.3)');box(g,x+1,y+1,K-2,K-4,6,'#4a443c');box(g,x+4,y+3,K-8,K-14,4,'#6a6257')}}
  function caisse(g,x,y){box(g,x+2,y+5,K-4,K-4,5,'rgba(20,18,16,.3)');box(g,x+2,y+2,K-4,K-5,5,'#c98a3a');g.strokeStyle='#7a4e1c';g.lineWidth=3;g.strokeRect(x+6,y+6,K-12,K-13);g.beginPath();g.moveTo(x+6,y+6);g.lineTo(x+K-6,y+K-7);g.stroke()}
  function paq(g,p,f,v){var x=OX+f.x*K+16,y=OY+f.y*K+16,b=Math.sin(p.h*4+f.x)*1.6,z=U.bo(f.t/.25);if(f.m&&f.m-f.t<2&&Math.sin(p.h*16)<-.2)return;circ(g,x,y+11,9*z,'rgba(20,18,16,.2)');T.droit(g,v,x,y+(v?0:b),function(g){g.scale(z,z);
      if(f.k==='p'){box(g,-11,-11,22,22,5,'#c42a12');circ(g,0,-2,6.500,'#fff');g.fillStyle='#fff';g.fillRect(-4,2,8,5);circ(g,-2.500,-2,1.800,'#c42a12');circ(g,2.500,-2,1.800,'#c42a12')}
      else{var o=f.k==='o';box(g,-12,-12,24,24,5,o?'#e0a800':'#c98a3a');box(g,-12,-12,24,10,4,o?CO.Y:'#dda45a');g.fillStyle=o?'#fff':'#f1ece2';g.fillRect(-3,-12,6,24);if(o)big(g,'3',0,3,17,'#141210')}})}
  /* le corps : une bande qui avance en douceur entre deux pas */
  function corps(g,p,s,k){var b=s.b,n=b.length,i,seg=[],cur=[];if(!n)return;function c(q){return [OX+q[0]*K+16,OY+q[1]*K+16]}
    var h=c(b[0]),d=s.d;h=[h[0]-d[0]*K*(1-k),h[1]-d[1]*K*(1-k)];cur=[h];for(i=1;i<n;i++){var q=c(b[i]),pr=i===1?c(b[0]):cur[cur.length-1];if(Math.abs(q[0]-pr[0])>K*1.6||Math.abs(q[1]-pr[1])>K*1.6){seg.push(cur);cur=[]}cur.push(q)}
    if(s.av&&!s.gr&&n>1){var a=c(s.av),l=c(b[n-1]);if(Math.abs(a[0]-l[0])<K*1.6&&Math.abs(a[1]-l[1])<K*1.6)cur.push([l[0]+(a[0]-l[0])*(1-k),l[1]+(a[1]-l[1])*(1-k)])}seg.push(cur);
    g.lineCap='round';g.lineJoin='round';[[Q.nuance(s.c,-.35),25,3],[s.c,23,0],[Q.nuance(s.c,.28),7,-4]].forEach(function(z,j){g.strokeStyle=z[0];g.lineWidth=z[1];if(j===2)g.setLineDash([1,15]);seg.forEach(function(l){if(!l.length)return;g.beginPath();g.moveTo(l[0][0],l[0][1]+z[2]);l.forEach(function(q){g.lineTo(q[0],q[1]+z[2])});if(l.length===1)g.lineTo(l[0][0]+.1,l[0][1]+z[2]);g.stroke()});g.setLineDash([])});
    /* la tête */
    var x=h[0],y=h[1],dx=d[0],dy=d[1];circ(g,x,y+3,15,Q.nuance(s.c,-.35));circ(g,x,y,15,s.c);if(Math.sin(p.h*5+s.i)>.75){g.strokeStyle='#e2361b';g.lineWidth=3;g.beginPath();g.moveTo(x+dx*14,y+dy*14);g.lineTo(x+dx*23,y+dy*23);g.stroke()}[-1,1].forEach(function(e){var ex=x+dx*4-dy*e*6.500,ey=y+dy*4+dx*e*6.500;circ(g,ex,ey,5.200,'#fff');circ(g,ex+dx*2,ey+dy*2,2.700,'#141210')});return h}
  function peint(p,g,W,H,nu){g.fillStyle=Q.nuance(p.c,-.42);g.fillRect(0,0,W,H);var k=p.ph==='carte'?1:p.ph==='finit'?cl(p.kf==null?(p.kf=p.tk/(p.pasT||p.it)):p.kf):cl(p.tk/(p.pasT||p.it));
    T.vue(g,W,H,nu,function(g,v){fond(g,p);var i,m0=p.salon?p.s[p.moi]:p.s[0],tt=[];g.save();g.beginPath();g.rect(OX-8,OY-2,NC*K+16,NL*K+4);g.clip();mursD(g,p);p.f.forEach(function(f){paq(g,p,f,v)});p.mob.forEach(function(m){caisse(g,OX+m.x*K,OY+m.y*K)});
      p.s.forEach(function(s){if(s.ok)tt[s.i]=corps(g,p,s,k)});
      if(p.r.nuit&&p.ph!=='finit'){/* un rond de lumière autour de la tête, et une lueur sur les paquets */g.save();g.beginPath();g.rect(OX,OY,NC*K,NL*K);var h=m0&&tt[m0.i];if(h){g.moveTo(h[0]+128,h[1]);g.arc(h[0],h[1],128,0,Math.PI*2,true)}p.f.forEach(function(f){if(f.k==='p')return;var x=OX+f.x*K+16,y=OY+f.y*K+16;g.moveTo(x+24,y);g.arc(x,y,24,0,Math.PI*2,true)});g.clip();g.fillStyle='rgba(12,11,26,.95)';g.fillRect(OX,OY,NC*K,NL*K);g.restore()}
      g.restore();T.peintFx(p,g);
      if(!nu)p.s.forEach(function(s){var h=tt[s.i];if(!h||!(p.salon||p.duo||s.bot!=null))return;if(p.r.nuit&&s!==m0)return;if(p.s.length<3&&!p.salon&&s.mt>3&&p.h>6)return;var x=h[0]-(v?28:0),y=h[1]-(v?0:28);T.droit(g,v,x,y,function(g){g.font='700 14px "Inter Tight", system-ui, sans-serif';var n=s.n||(s.i?'Robot':'Toi'),w=g.measureText(n).width+12;box(g,-w/2,-10,w,20,6,'rgba(20,18,16,.8)');lab(g,n,0,1,14,'#fff')})})});
    if(nu)return;var a=p.s[0],c=null,d=null,L=p.L,re=p.lim?Q.duree(Math.ceil(Math.max(0,p.lim-(p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||p.lim)))):'',ti=p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0;
    if(L&&L.t==='mange'){c=[a.sc+' / '+p.r.but,'#3a342c',CO.Y];d={e:ti<=L.t3?3:ti<=L.t2?2:1,t:Q.duree(ti)+(ti<=L.t2?' / '+Q.duree(ti<=L.t3?L.t3:L.t2):'')}}else if(L&&L.t==='tron'){c=[re,'#3a342c'];d={e:a.sc>=L.k3?3:a.sc>=L.k2?2:1,t:a.sc+' paquet'+(a.sc>1?'s':'')}}
    else if(p.s.length===2&&!p.salon&&p.genre==='duel'){d=L?{e:p.s[1].sc<=L.k3?3:p.s[1].sc<=L.k2?2:1}:'Premier à '+p.r.but}else if(p.salon||p.genre==='reste'){d=re||null}else{c=[a.sc,'#3a342c',CO.Y];d=re||(p.rec?'Record : '+p.rec:null)}
    T.haut(p,g,W,c,d);if(!c){var n=p.s.length,w=W<700?Math.min(60,(W-270)/n+20):62,x0=W/2-n*w/2+(W<700?16:0);p.s.forEach(function(s,i){g.globalAlpha=s.ok?1:.35;box(g,x0+i*w+1,8,w-2,40,8,s.c);big(g,s.sc,x0+i*w+w/2,29,26,'#fff');g.globalAlpha=1})}}
  var WHY={bord:'Tu as touché le bord',mur:'Tu as foncé dans un mur',caisse:'Une caisse t\'a arrêté',piege:'Ce paquet était piégé',queue:'Tu t\'es mordu la queue',autre:'Tu as touché l\'autre serpent',course:'Le robot a tout mangé avant toi',temps:''};
  function nomS(p,i){var s=p.s[i];return s?s.n||(i?'Robot':'Toi'):'?'}
  function annFin(p){if(p.duo)return [p.ga<0?'Égalité !':nomS(p,p.ga)+' gagne !',''];if(p.libre)return ['Partie finie',WHY[p.why]||''];return [p.ok?p.genre==='duel'||p.genre==='reste'?'Tu gagnes !':'Réussi !':'Perdu',p.ok?'':WHY[p.why]||'']}

  /* ---------- parties ---------- */
  var A,film={},MI={mur:{c:'#b5562b',r:{mur:4}},bord:{c:'#1c7f96',r:{bord:1,vite:1}},nuit:{c:'#3a3472',r:{nuit:1}},piege:{c:'#a5301c',r:{piege:5}}};
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],moi={bot:live?null:.95,n:'',gr:live?0:5};
    if(q==='niveau'){var r=x.r,l=[moi];if(x.t==='duel')l.push({bot:x.s,n:x.rob});else if(r.bot)l.push({bot:x.s*.8,n:'Robot'});if(x.t==='duel')l[0].n='Toi';return mk({r:r,rnd:T.hasard(r.g*77+(live?Math.floor(Math.random()*1e6):0)),genre:x.t==='duel'?'duel':'mange',lim:x.t==='tron'?x.sec:0,it:x.it,regle:x.t==='duel'?'Le premier à '+r.but+' paquets gagne':REG[cleR(r)]},l)}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];return mk({c:M.c,it:.1,r:Object.assign({nf:4},M.r,{nuit:0}),genre:'temps'},[{bot:1},{bot:1},{bot:1}])}
    if(q==='mini'){var m=MI[x];return mk({c:m.c,titre:NOMM[x],regle:REG[x==='mur'?'mur':x],r:Object.assign({nf:live?1:2},m.r),it:D.i,libre:1,rec:rec(x,d)},[moi])}
    var c=WO[[0,2,4][Math.floor(Math.random()*3)]].c;
    if(x==='classique')return mk({c:c,titre:'Classique',regle:REG.vite,r:{},it:D.i,classique:1,libre:1,rec:rec(x,d)},[moi]);
    if(x==='bot')return mk({c:c,titre:'Contre '+Q.BOT[d],regle:'Le premier à 15 paquets gagne',r:{but:15,nf:2},it:D.i,genre:'duel'},[{n:'Toi'},{bot:D.s,n:Q.BOT[d]}]);
    if(x==='arene')return mk({c:c,titre:'L\'arène',regle:'Trois robots, un seul gagnant : reste le dernier en vie',r:{nf:4},it:D.i,genre:'reste'},[{n:'Toi'}].concat([0,1,2].map(function(k){return {bot:Math.max(.2,D.s-k*.1),n:Q.ROB[(d*2+k)%10]}})));
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Le premier à 15 paquets gagne',r:{but:15,nf:3},it:D.i,genre:'duel'},[{n:'Vert'},{n:'Bleu'}])}
  var NOMM={mur:'Le labyrinthe',bord:'Traverse les bords',nuit:'Dans le noir',piege:'Paquets piégés'};
  /* le record d'avant la refonte (sn-best) est celui du mode classique en facile */
  function cle(k,d){return (k==='classique'?'pts':'m-'+k)+(d||k!=='classique'?'-'+DIF[d].id:'')}
  function val(k,d){return k==='classique'&&!d?PP.store('sn-best')||0:PP.store('ag-snake-'+cle(k,d))||0}
  function rec(k,d){var b=val(k,d);return b?b+' paquet'+(b>1?'s':''):''}
  function note(C,k,d,v){if(k==='classique'&&!d){if(PP.pouv&&PP.pouv.triche('snake'))return false;if(PP.score)PP.score('sn-best',v);if(v>val(k,0)){PP.store('sn-best',v);if(PP.refreshHi)PP.refreshHi();return true}return false}return C.best(cle(k,d),v)}
  function bilan(C,p,q,k){var d=A.diff(),a=p.s[0],n=a.sc;
    if(p.duo)return {t:nomS(p,p.ga)+' gagne !',h:Q.stats([[p.s[0].sc,'vert'],[p.s[1].sc,'bleu']]),b:'Revanche',ok:true};
    if(k==='bot'||k==='arene'){var v=T.victoire(C,k,DIF[d],d,p.ok,'Paquet Snake');return {t:p.ok?k==='bot'?'Tu bats '+Q.BOT[d]+' !':'Dernier en vie !':k==='bot'?Q.BOT[d]+' gagne':'Perdu',h:Q.stats([[n,'paquets'],v])+(p.ok?'':'<small>'+(WHY[p.why]||'')+'</small>'),b:'Revanche',ok:p.ok,v:p.ok}}
    var nb=n>0&&note(C,k,d,n);if(n)Q.gagne(Math.min(15,Math.floor(n/5)),'paquets à Paquet Snake');return {t:n+' paquet'+(n>1?'s':'')+' !',h:'<small>'+(WHY[p.why]||'')+'</small>'+Q.record(nb,rec(k,d)||'—'),ok:!!nb,v:n>=25}}
  var CODE={ArrowLeft:[-1,0,1],ArrowRight:[1,0,1],ArrowUp:[0,-1,1],ArrowDown:[0,1,1],KeyA:[-1,0,0],KeyQ:[-1,0,0],KeyD:[1,0,0],KeyW:[0,-1,0],KeyZ:[0,-1,0],KeyS:[0,1,0]},DO=null;
  function ordre(p,C,x,y,j){if(p.ph!=='jeu')return;var d=T.dir(C,x,y),i=p.duo?j:p.loc[0],s=p.s[i];if(!s||!s.ok)return;if(p.salon&&!net.isHost){p.cmd=((p.cmd||0)+1)%1e6;p.cq=(p.cq||[]).concat([[p.cmd,d[0],d[1]]]).slice(-4);return}tourne(s,d[0],d[1])}
  function ic(h){return '<svg class="ic-sn" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var ICO={classique:ic('<path class="q" d="M4 21h9a4 4 0 0 0 0-8h-1a4 4 0 0 1 0-8h15"/><circle class="p" cx="26" cy="20" r="3.500"/>'),arene:ic('<path class="q" d="M3 6h10v6"/><path class="q" d="M29 6v9h-7"/><path class="q" d="M29 24H18v-5"/><path class="q" d="M3 24v-8h6"/>')};
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'snake',nom:'Paquet Snake',px:'psn',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:200,avanceN:200,
    cartes:[{k:'classique',n:'Classique',d:'Mange, grandis, ça accélère',ico:ICO.classique},{k:'bot',n:'Contre le robot',d:'Le premier à 15 paquets',ico:Q.ICO.bot},{k:'arene',n:'L\'arène',d:'Contre 3 robots, le dernier en vie gagne',ico:ICO.arene},{k:'duo',n:'2 joueurs',d:'Même clavier, le premier à 15 paquets',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,r=rec('classique',d);return {classique:r?'Record : '+r:'',bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d],arene:T.vic(C,'arene',DIF[d])}},
    titre:'Mini-jeux',minis:[{k:'mur',n:NOMM.mur,d:'Des murs partout, trouve les passages'},{k:'bord',n:NOMM.bord,d:'Pas de bords, mais tu accélères à chaque paquet'},{k:'nuit',n:NOMM.nuit,d:'Tu ne vois qu\'autour de ta tête'},{k:'piege',n:NOMM.piege,d:'Les rouges sont piégés, et ils se déplacent'}],
    rec:function(C,k){var r=rec(k,A.diff());return r?'Record : '+r:'Pas encore joué'},
    regle:'<p>Dirige ton serpent avec les flèches, ou en glissant le doigt sur l\'écran, et mange les paquets. Chaque paquet te fait grandir. Si tu touches un bord, un mur ou ta queue, c\'est perdu.</p><p>Garde toujours de la place devant toi, et suis ta queue quand tu ne sais plus où aller.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Paquet Snake. On joue de 2 à 6, et le chef choisit la règle.</p>',
    fait:fait,bilan:bilan,vide:function(){DO=null},
    etoiles:function(p){var L=p.L,a=p.s[0];return L.t==='duel'?(p.s[1].sc<=L.k3?3:p.s[1].sc<=L.k2?2:1):L.t==='tron'?(a.sc>=L.k3?3:a.sc>=L.k2?2:1):p.tf<=L.t3?3:p.tf<=L.t2?2:1},
    stats:function(p){var L=p.L,a=p.s[0];return L.t==='duel'?[[a.sc+' – '+p.s[1].sc,'paquets']]:L.t==='tron'?[[a.sc,'paquets'],[L.k3,'pour 3 étoiles']]:[[a.sc,'paquets'],[Q.duree(p.tf),'temps'],[Q.duree(L.t3),'pour 3 étoiles']]},rate:function(p){return WHY[p.why]||''},
    touches:function(p){return p.duo?'Vert : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · bleu : les flèches · au doigt : chacun glisse sur sa moitié':'Flèches ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · au doigt : glisse dans la direction où tu veux aller'},
    touche:function(p,c,on,C){var k=CODE[c];if(on&&k)ordre(p,C,k[0],k[1],k[2])},
    pointe:function(p,t,x,y,e,C){if(e.pointerType==='mouse')return;DO=DO||{};var i=e.pointerId;if(t==='down'){if(e.preventDefault)e.preventDefault();var q=T.dans(C,x,y);DO[i]={x:x,y:y,j:q[0]>T.AW/2?1:0};return}var o=DO[i];if(!o)return;if(t==='up'){delete DO[i];return}var dx=x-o.x,dy=y-o.y,s=C.H>C.W?20:24;if(Math.max(Math.abs(dx),Math.abs(dy))<s)return;var h=Math.abs(dx)>Math.abs(dy);ordre(p,C,h?Math.sign(dx):0,h?0:Math.sign(dy),o.j);o.x=x;o.y=y},
    entree:function(C,p){return p.loc.map(function(){return p.cq?{c:p.cq}:{}})},
    salon:{titre:'Paquet Snake entre potes',modes:{survie:['Dernier en vie','Fais tomber les autres sans te planter',SV+'<path class="s a" d="M4 8h22v10"/><path class="s c" d="M60 28H38V16"/><circle class="b d" cx="32" cy="7" r="4"/></svg>'],gourmand:['Le plus gourmand','90 secondes pour manger le plus de paquets',SV+'<path class="s a" d="M4 17h26"/><circle class="b d" cx="42" cy="17" r="4"/><circle class="b d" cx="53" cy="17" r="4"/></svg>'],
        tron:['Queue sans fin','Les queues ne raccourcissent jamais',SV+'<path class="s a" d="M4 6h30v10H14v12h22"/><path class="s c" d="M60 28V8H46v12"/></svg>'],bord:['Traverse les bords','Le dernier en vie, sans murs autour',SV+'<path class="s a" d="M2 17h14"/><path class="s a" d="M40 17h22"/><path class="b" d="M26 9l8 8-8 8z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Vitesse',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'survie',N:5,d:0}},
    sm:{max:6,chef:1,fait:function(m,moi){var M=m.R.m,p=mk({r:M==='tron'?{tron:1,nf:1}:M==='bord'?{bord:1,nf:3}:{nf:M==='gourmand'?5:3},it:DIF[m.R.d].i,genre:M==='gourmand'?'temps':'reste',lim:M==='gourmand'?90:0,regle:{survie:'Le dernier serpent en vie gagne la manche',gourmand:'Mange le plus de paquets. Si tu te plantes, tu en perds deux',tron:REG.tron,bord:REG.bord+', et le dernier en vie gagne'}[M]},m.ids.map(function(i){return {n:m.noms[i],id:i,c:Q.couleur(i)}}));if(M==='tron')p.f=[];return p},
      propre:function(i){return {c:Array.isArray(i.c)?i.c.slice(0,4).filter(function(q){return Array.isArray(q)&&Math.abs(q[1])+Math.abs(q[2])===1}):[]}},
      photo:function(p,fin){/* les virages reçus des invités entrent dans la file de leur serpent */p.s.forEach(function(s){var i=p.inp[s.i];if(i&&i.c)i.c.forEach(function(q){if(q[0]>(s.vu||0)||(s.vu||0)-q[0]>9e5){s.vu=q[0];if(s.ok)tourne(s,q[1],q[2])}})});if(!fin&&p.nt===p.envoi)return null;p.envoi=p.nt;
        return {k:p.nt||0,it:p.pasT||p.it,t:+p.t.toFixed(2),s:p.s.map(function(s){return [s.b.map(function(b){return String.fromCharCode(48+b[0],48+b[1])}).join(''),s.d,s.sc,s.ok,s.av||0,s.gr]}),f:p.f.map(function(f){return [f.x,f.y,f.k]})}},
      lit:function(p,x){p.tk=0;p.nt=x.k;p.pasT=x.it;if(Math.abs(p.t-x.t)>.4)p.t=x.t;x.s.forEach(function(q,i){var s=p.s[i];if(!s)return;var b=[];for(var j=0;j<q[0].length;j+=2)b.push([q[0].charCodeAt(j)-48,q[0].charCodeAt(j+1)-48]);if(s.ok&&!q[3]){b.forEach(function(c,j){if(j%2===0)T.eclats(p,OX+c[0]*K+16,OY+c[1]*K+16,s.c,3,160)});if(i===p.moi)T.secoue(p,9)}s.b=b;s.d=q[1];s.sc=q[2];s.ok=q[3];s.av=q[4]||null;s.gr=q[5]});p.f=x.f.map(function(f){var o=p.f.filter(function(z){return z.x===f[0]&&z.y===f[1]})[0];return {x:f[0],y:f[1],k:f[2],t:o?o.t:0}})},
      lisse:function(p,dt){p.tk+=dt;p.f.forEach(function(f){f.t+=dt})},part:function(p,i){var s=p.s[i];if(s){s.ok=0;s.re=0;s.parti=1;if(p.genre==='reste'){p.ordre=p.ordre||[];p.ordre.push(i);if(p.s.filter(function(q){return q.ok}).length<2)T.fini(p,true)}}},
      classe:function(p){var l;if(p.genre==='temps'){l=p.s.slice().sort(function(a,b){return b.sc-a.sc});var q=T.points(l.map(function(s){return s.id}));/* à égalité, les mêmes points */l.forEach(function(s,i){if(i&&s.sc===l[i-1].sc)q[i].pt=q[i-1].pt;if(!s.sc)q[i].pt=0});return q}
        l=p.s.filter(function(s){return s.ok}).map(function(s){return s.i}).concat(p.ordre||[]).filter(function(v,i,a){return a.indexOf(v)===i});q=T.points(l.map(function(i){return p.s[i].id}));/* plus personne en vie : pas de gagnant */if(!p.s.some(function(s){return s.ok}))q.forEach(function(x){x.pt=Math.max(0,x.pt-1)});return q}}});
  if(PP.pouv)PP.pouv.act('snake',{grand:function(){var p=PP.serpent.etat();if(!p||p.ph!=='jeu'||p.salon)return 'Lance d\'abord une partie en solo';p.s[0].gr+=5;p.s[0].sc+=5}});
})();

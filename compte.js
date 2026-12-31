/* Pixel Pause — Le compte est bon (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; boutons et fond : table.js.
   Règles r : k plaques, ops signes permis, lo et hi (le nombre à trouver), gros (nombre de grosses plaques), m (plaques utiles), gel (une plaque gelée jusqu'au 2e calcul),
   noir (les plaques se cachent), dbl (deux nombres avec les mêmes plaques), tout (toutes les plaques doivent servir), suite (comptes à la suite), sec (chrono d'un compte), tmax (chrono total).
   Une plaque = {v, s: sa place, gel, t: âge}. Une solution = [[a, signe, b, résultat], …], gardée quand on tire le nombre : il y en a donc toujours une. */
(function(){
  'use strict';
  var T=PP_TERRAIN,B=PP_TABLE,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,cl=U.cl,eo=U.eo,net=PP.net,PM=12,SI=['7','+','3','×','25','−','9','÷','100','5','2'];
  var DIF=T.dif([{t:'5 plaques, 90 secondes par compte'},{t:'6 plaques, 75 secondes par compte'},{t:'6 plaques, des nombres jusqu\'à 999'},{t:'6 plaques, des nombres jusqu\'à 999, 45 secondes'}]),ALL='+−×÷',
    BASE=[{k:5,ops:ALL,lo:40,hi:300,gros:1,m:4,sec:90},{k:6,ops:ALL,lo:101,hi:500,gros:1,m:4,sec:75},{k:6,ops:ALL,lo:101,hi:999,gros:2,m:5,sec:60},{k:6,ops:ALL,lo:200,hi:999,gros:1,m:6,sec:45}],ROBS=[70,48,32,20];
  var WO=[{n:'La cour',c:'#2c8f56',s:'foret',t:'Additionne et soustrais pour trouver le nombre',r:{k:3,ops:'+−',lo:5,hi:40,m:3}},
    {n:'Le quartier',c:'#b8690c',s:'ville',t:'Nouveau : tu peux multiplier',r:{k:4,ops:'+−×',lo:12,hi:100,m:3}},
    {n:'Le large',c:'#1c7f96',s:'mer',t:'Nouveau : tu peux diviser',r:{k:4,ops:ALL,lo:12,hi:150,m:4,div:1}},
    {n:'Le canyon',c:'#b5562b',s:'desert',t:'Nouveau : des grosses plaques, de 25 à 100',r:{k:5,ops:ALL,lo:50,hi:300,gros:1,m:4}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : une plaque gelée jusqu\'au 2e calcul',r:{k:5,ops:ALL,lo:30,hi:300,gros:1,m:4,gel:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : les plaques se cachent, retiens-les',r:{k:4,ops:ALL,lo:20,hi:200,m:4,noir:1}},
    {n:'La fabrique',c:'#c2477f',s:'bonbon',t:'Nouveau : deux nombres avec les mêmes plaques',r:{k:5,ops:ALL,lo:30,hi:300,gros:1,m:4,dbl:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : un signe est interdit',r:{k:5,ops:ALL,lo:30,hi:300,m:4,sans:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : toutes les plaques doivent servir',r:{k:5,ops:ALL,lo:20,hi:300,m:5,tout:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges, avec 6 plaques',r:null}],NB=WO.length*PM;
  var F6={k:6,ops:ALL,lo:101,hi:999,gros:1,m:5},FIN=[{},{gel:1},{sans:1},{dbl:1},{tout:1,m:6,lo:40},{noir:1,k:5,m:5}].map(function(x){return Object.assign({},F6,x)});
  function nomR(r){return r.dbl?'Deux nombres':r.tout?'Toutes les plaques':r.sans?'Un signe interdit':r.noir?'Dans le noir':r.gel?'Plaque gelée':r.suite>1?'À la suite':r.k+' plaques'}
  function phrase(r){return r.dbl?'Trouve les deux nombres, avec les mêmes plaques':r.tout?'Toutes les plaques doivent servir':r.noir?'Les plaques se cachent : retiens-les':r.gel?'La plaque gelée sert à partir du 2e calcul':r.sans?'Un signe est interdit':'Une plaque, un signe, une autre plaque'}

  /* ---------- niveaux : 10 comptes et 2 duels contre le robot par monde ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,W=WO[w],d=n/(NB-1),L={i:n,w:w,c:W.c,d:d},r=Object.assign({},W.r||FIN[i%6]);
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.man=i===11?3:2;L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;delete r.dbl;delete r.noir;r.bot={p:(r.k<4?26:r.k<5?44:58)*(1.15-d*.55)};r.sec=r.k<5?75:100;L.r=r;L.but='Le premier à '+L.man+' comptes';L.e=['Gagne le duel','Perds un compte au plus','Ne perds aucun compte'];return L}
    r.suite=i%3===2?3:i%3===1?2:1;if(W.r&&!r.dbl)r.hi=Math.round(r.hi*(.7+i*.045));if(w<9&&w>2&&!r.dbl&&!r.noir&&i>8){r.k++;r.m++}
    var par=r.suite*({3:14,4:26,5:42,6:60}[r.k]+(r.dbl?30:0)+(r.noir?10:0)+(r.tout?14:0))*(1.12-d*.2);L.s3=Math.round(par/5)*5;L.s2=Math.round(par*2/5)*5;L.r=r;L.n=nomR(r);
    L.but=r.suite>1?'Trouve '+r.suite+(r.dbl?' fois deux nombres':' comptes'):r.dbl?'Trouve les deux nombres':'Trouve le compte exact';L.e=['Trouve '+(r.suite>1?'tous les comptes':'le compte'),'Finis en '+Q.duree(L.s2)+' au plus','Finis en '+Q.duree(L.s3)+' au plus'];return L}

  /* ---------- calculs ---------- */
  function calc(a,o,b){return o==='+'?a+b:o==='−'?a-b:o==='×'?a*b:b&&a%b===0?a/b:null}
  function utile(a,o,b,v){return v!=null&&v>0&&!(o==='−'&&(v===a||v===b))&&!((o==='×'||o==='÷')&&b===1)&&!(o==='×'&&a===1)&&v<3000}
  function de(q,a,b){return a+Math.floor(q()*(b-a+1))}
  function tirePlaques(r,q){var l=[],i,G=[25,50,75,100];for(i=0;i<r.k;i++){var v;do{v=i<(r.gros||0)?G.splice(Math.floor(q()*G.length),1)[0]:de(q,r.k<4?1:2,10)}while(l.filter(function(x){return x===v}).length>(r.k>5?1:0));l.push(v)}for(i=l.length-1;i>0;i--){var j=Math.floor(q()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}return l}
  /* un nombre fabriqué à partir des plaques ; ge = place de la plaque gelée ou -1 */
  function cible(r,l,q,ge,pas){for(var e=0;e<500;e++){var a=l.map(function(v,i){return {v:v,i:i}}),g=ge>=0?a.splice(ge,1)[0]:null,m=r.m,st=[],ok=1;
      for(var s=0;s<m-1;s++){if(g&&s>=1&&(s===m-2||q()<.5)){a.push(g);var x=a.pop();a.unshift(x);g=null;var f=1}else f=0;if(a.length<2){ok=0;break}
        var i=f?0:Math.floor(q()*a.length),j;/* on repart du dernier résultat : les calculs s'enchaînent */if(st.length&&!f&&q()<.75)i=a.length-1;do{j=Math.floor(q()*a.length)}while(j===i);if(f&&st.length)j=a.length-1;
        var A=a[i].v,C=a[j].v,o,v=null;for(var t=0;t<8;t++){o=r.ops[Math.floor(q()*r.ops.length)];if(r.div&&s===1&&q()<.5)o='÷';if(A<C&&(o==='−'||o==='÷')){var z=A;A=C;C=z}v=calc(A,o,C);if(utile(A,o,C,v))break;v=null}
        if(v==null){ok=0;break}st.push([A,o,C,v]);a=a.filter(function(_,k){return k!==i&&k!==j});a.push({v:v,i:9+s})}
      if(!ok)continue;var c=st[st.length-1][3];if(c<r.lo||c>r.hi||l.indexOf(c)>=0||c===pas)continue;if(r.k>3&&facile(r,l,c))continue;return {v:c,sol:st}}return null}
  /* trop facile : un seul calcul suffit */
  function facile(r,l,c){for(var i=0;i<l.length;i++)for(var j=0;j<l.length;j++)if(i!==j)for(var k=0;k<r.ops.length;k++)if(calc(l[i],r.ops[k],l[j])===c)return true;return false}
  /* cherche un chemin depuis les plaques l ([{v, gel}]) ; n = calculs déjà faits */
  function resous(r,l,c,n,lim){var no=lim||250000,res=null;function va(a,n,st){if(--no<0)return false;for(var i=0;i<a.length;i++)for(var j=0;j<a.length;j++){if(i===j||a[i].v<a[j].v||(a[i].v===a[j].v&&i>j)||(a[i].gel||a[j].gel)&&n<1)continue;for(var k=0;k<r.ops.length;k++){var o=r.ops[k],v=calc(a[i].v,o,a[j].v);if(!utile(a[i].v,o,a[j].v,v))continue;var s=st.concat([[a[i].v,o,a[j].v,v]]);if(v===c&&(!r.tout||a.length===2)){res=s;return true}if(a.length>2){var b=a.filter(function(_,q){return q!==i&&q!==j});b.push({v:v});if(va(b,n+1,s))return true}}}return false}va(l,n,[]);return res}

  /* ---------- une partie ---------- */
  function partie(r,o){var p=T.partie(Object.assign({r:Object.assign({},r),bt:[],nb:0,ind:0,sc:[0,0],man:1,tj:0,pts:0,gr:1,fm:0,regle:phrase(r),tir:Math.random,X:[],mx3:0},o));p.sim=sim(p);p.peint=peint(p);p.ou=function(W,H){return H>W?[270,p.lay?p.lay.oy:560]:[322,p.lay?p.lay.oy:390]};compte(p);
    p.annonceFin=function(){if(p.salon)return null;if(p.bot)return [p.sc[0]>=p.man?'Tu gagnes !':p.robN+' gagne !',p.sc[0]+' – '+p.sc[1]];if(p.r.duo)return [p.sc[0]===p.sc[1]?'Égalité !':p.noms2[p.sc[0]>p.sc[1]?0:1]+' gagne !',p.sc[0]+' – '+p.sc[1]];return p.tmax||p.manches?['Terminé !',p.tmax?B.pl(p.nb,'compte'):p.pts+' points']:['Le compte est bon !','']};return p}
  function compte(p){var r=p.r,q=p.tir,l,c,c2,ge,e=0;if(r.sans)r.ops=ALL.replace(r.non=ALL[[2,0,3,1][Math.floor(q()*4)]],'');if(r.non==='×'){r.hi0=r.hi0||r.hi;r.hi=Math.min(r.hi0,140);r.lo0=r.lo0||r.lo;r.lo=Math.min(r.lo0,20)}else if(r.hi0){r.hi=r.hi0;r.lo=r.lo0}
    do{l=tirePlaques(r,q);ge=r.gel?Math.floor(q()*l.length):-1;c=cible(r,l,q,ge);c2=r.dbl&&c?cible(r,l,q,ge,c.v):null}while((!c||r.dbl&&!c2)&&e++<80);
    if(!c){l=[2,3,4,5,6,7].slice(0,r.k);c={v:14,sol:[[2,'×',7,14]]}}
    p.l0=l;p.ge=ge;p.cs=[c].concat(c2?[c2]:[]).map(function(x){return {v:x.v,sol:x.sol,ok:0}});p.best=null;p.tc=0;p.dit1=null;p.fini1=0;remet(p);p.bt1=p.bot?r.bot.p*(.55+Math.random()*.9):0;p.vu0=p.h}
  function remet(p){p.pl=p.l0.map(function(v,i){return {v:v,s:i,gel:i===p.ge,t:0}});p.sel=null;p.op=null;p.hi=[];p.li=[];p.aide=null;p.vol=null}
  function libre(p){return p.ph==='jeu'&&!p.fm&&!p.stop&&!p.fini1&&(!p.salon||p.moi>=0&&!p.rg)}
  function pla(p,s){return p.pl.filter(function(x){return x.s===s})[0]}
  function touchePl(p,s){var a=pla(p,s);if(!libre(p)||!a)return;if(a.gel){B.dit(p,'Gelée jusqu\'au 2e calcul','#bfe6ff');son(p,'non');return}
    if(p.sel==null||p.op==null){p.sel=p.sel===s?null:s;son(p,'clic');return}if(p.sel===s){p.op=null;return}opere(p,p.sel,p.op,s)}
  function toucheOp(p,o){if(!libre(p))return;if(p.r.ops.indexOf(o)<0){B.dit(p,'Ce signe est interdit','#ff9a7a');son(p,'non');return}if(p.sel==null){B.dit(p,'Choisis d\'abord une plaque');return}p.op=p.op===o?null:o;son(p,'clic')}
  function opere(p,s1,o,s2){var a=pla(p,s1),b=pla(p,s2),v=calc(a.v,o,b.v);if((v==null||v<=0)&&(o==='−'||o==='÷')&&calc(b.v,o,a.v)>0){var t=a;a=b;b=t;v=calc(a.v,o,b.v)}
    if(v==null||v<=0){B.dit(p,o==='÷'?'La division ne tombe pas juste':'Le résultat doit être plus grand que 0','#ff9a7a');son(p,'non');p.op=null;return}
    p.hi.push(p.pl.map(function(x){return Object.assign({},x)}));p.li.push([a.v,o,b.v,v]);p.pl=p.pl.filter(function(x){return x.s!==s1&&x.s!==s2});p.pl.push({v:v,s:s2,t:0,res:1});if(p.li.length>=1)p.pl.forEach(function(x){x.gel=false});p.vol={v:pl0(a,b,s1),de:s1,a:s2,t:0};p.sel=s2;p.op=null;p.aide=null;son(p,'pose');juge(p,v);
    if(!p.fm&&p.pl.length===1)p.sel=null}
  function pl0(a,b,s){return a.s===s?a.v:b.v}
  function juge(p,v){var c=p.cs.filter(function(c){return !c.ok&&c.v===v})[0];
    p.cs.forEach(function(c){if(!c.ok&&(p.best==null||Math.abs(v-c.v)<Math.abs(p.best-c.v)))p.best=v});
    if(!c)return;if(p.r.tout&&p.pl.length>1){B.dit(p,'Il faut utiliser toutes les plaques','#ffd166');return}
    c.ok=1;p.gain=1;if(p.live)[523,659,784,1046].forEach(function(f,i){Q.son(f,f,.15,.12,'triangle',i*.07)});var L=p.lay;if(L)T.eclats(p,L.cx,L.cy,CO.Y,26,360);
    if(p.cs.some(function(c){return !c.ok})){p.fm=.9;p.suite2=1;B.dit(p,'Et un ! Encore un nombre',CO.Y);return}
    p.nb++;p.fm=1.1;if(!p.but||p.nb<p.but)B.dit(p,'Le compte est bon !',CO.Y);if(p.bot)p.sc[0]++;if(p.r.duo)p.sc[p.tj]+=100;if(p.manches)p.pts+=100;p.tf0=p.tc}
  function annule(p){if(!libre(p)||!p.hi.length){if(p.sel!=null&&libre(p))p.sel=p.op=null;return}p.pl=p.hi.pop();p.li.pop();p.sel=p.op=null;p.aide=null;p.vol=null;son(p,'clic')}
  function ecart(p){return p.best==null?null:Math.min.apply(null,p.cs.map(function(c){return Math.abs(p.best-c.v)}))}
  function ptsE(d){return d==null?0:d===0?100:Math.max(0,60-d*4)}
  /* « J'ai fini » ou fin du temps : on garde le plus proche */
  function termine(p){if(p.fm||p.fini1)return;var d=ecart(p);if(p.salon){p.fini1=1;return}
    if(p.bot){p.fini1=1;return}
    var x=ptsE(d);if(p.r.duo)p.sc[p.tj]+=x;if(p.manches)p.pts+=x;p.gain=0;p.fm=2.6;p.montre=1;B.dit(p,d==null?'Aucun calcul':Q.trad('Écart')+' '+d+' · +'+x,'#fff');if(p.live)PP.sfx.play(x?'hit':'lose')}
  function indice(p){if(!libre(p)||p.salon||p.sansInd||p.aide)return;var c=p.cs.filter(function(c){return !c.ok})[0],n=p.li.length,ok=c.sol.length>n&&p.li.every(function(l,i){return l.join()===c.sol[i].join()}),s=ok?c.sol.slice(n):resous(p.r,p.pl,c.v,n);p.ind++;if(!s){p.aide='annule';B.dit(p,'Plus possible d\'ici : annule un calcul','#ffd166');return}p.aide=s[0];if(p.live)Q.son(700,1100,.16,.14,'triangle')}
  function son(p,k){if(!p.live)return;if(k==='clic')Q.son(520,470,.04,.09,'triangle');else if(k==='non')Q.son(190,130,.14,.14,'square');else{Q.son(330,440,.07,.14,'triangle');Q.son(660,700,.08,.08,'triangle',.06)}}
  function sim(p){return function(dt){p.pl.forEach(function(x){x.t+=dt});if(p.vol&&(p.vol.t+=dt)>.22)p.vol=null;if(p.auto)joueur(p,dt);
    if(p.tmax){B.tic(p,p.tmax-p.t);if(p.t>=p.tmax){if(p.salon){p.stop=1;return}T.fini(p,p.nb>0);return}}
    if(p.fm){p.fm-=dt;if(p.fm>0)return;p.fm=0;if(p.suite2){p.suite2=0;remet(p);p.best=null;return}
      if(p.salon&&!p.tmax){p.stop=1;p.sf=p.tf0||.1;return}p.montre=0;
      if(p.bot){if(p.sc[0]>=p.man||p.sc[1]>=p.man){T.fini(p,p.sc[0]>=p.man);return}p.gr++;compte(p);return}
      if(p.r.duo){p.tj=1-p.tj;if(!p.tj)p.gr++;if(p.gr>3){T.fini(p,true);return}compte(p);return}
      if(p.manches){if(++p.gr>p.manches){p.gr=p.manches;T.fini(p,p.pts>0);return}compte(p);return}
      if(p.but&&p.nb>=p.but){T.fini(p,true);return}p.gr++;compte(p);return}
    p.tc+=dt;
    if(p.bot){if(p.tc>=p.bt1){p.sc[1]++;p.gain=0;p.fm=2.8;p.montre=1;B.dit(p,p.robN+' '+Q.trad('a trouvé !'),'#8fc3ff');if(p.live)PP.sfx.play('lose');return}if(p.fini1&&p.bt1-p.tc>4)p.bt1=p.tc+4}
    if(p.r.sec&&!p.tmax){B.tic(p,p.r.sec-p.tc);if(p.tc>=p.r.sec)termine(p)}}}
  function joueur(p,dt){if(p.fm)return;p.ja=(p.ja||.8)-dt;if(p.ja>0)return;p.ja=.42;var c=p.cs.filter(function(c){return !c.ok})[0],s=c&&c.sol[p.li.length];if(!s)return;var a=p.pl.filter(function(x){return x.v===s[0]}).pop(),b=a&&p.pl.filter(function(x){return x.v===s[2]&&x!==a})[0];if(!a||!b){remet(p);return}if(p.sel!==a.s){p.sel=a.s;p.op=null}else if(!p.op)p.op=s[1];else{opere(p,a.s,s[1],b.s);if(!p.fm)p.sel=null}}

  /* ---------- dessin ---------- */
  function plaque(g,x,y,w,h,v,o){var r=14;if(o.sel)box(g,x-5,y-5,w+10,h+10,r+5,CO.Y);else box(g,x,y+6,w,h,r,'rgba(0,0,0,.3)');box(g,x,y,w,h,r,o.gel?'#bfe3f5':o.res?'#ffe9a8':'#f6f0e2');g.fillStyle='rgba(255,255,255,.5)';U.rr(g,x+6,y+5,w-12,h*.3,8);g.fill();if(o.dos){big(g,'?',x+w/2,y+h/2,h*.5,'#a09785')}else big(g,v,x+w/2,y+h/2,h*.58,o.gel?'#6fa3bf':'#1b1815',w-18);
    if(o.gel){g.strokeStyle='#fff';g.lineWidth=3;g.lineCap='round';for(var i=0;i<3;i++){var a=i*Math.PI/3;g.beginPath();g.moveTo(x+w-16-Math.cos(a)*8,y+16-Math.sin(a)*8);g.lineTo(x+w-16+Math.cos(a)*8,y+16+Math.sin(a)*8);g.stroke()}}}
  function peint(p){return function(g,W,H,nu){p.bt=[];p.nu=nu;var v=H>W,n=p.r.k,i,hb=nu?0:56,gx=nu?130:v?16:22,gw=nu?700:v?W-32:600,ty=nu?28:v?78:76,th=nu?150:v?130:122,D=p.cs.length>1,ep=v?12:12,co=v?3:n,li=v?Math.ceil(n/3):1,pw=Math.min(v?160:nu?130:116,(gw-(co-1)*ep)/co),ph=nu?120:v?100:118,py=ty+th+(nu?34:24),oy=py+li*(ph+ep)+(nu?22:12),oh=nu?92:v?80:94;
    B.fond(g,W,H,p.c,p.h,SI);p.lay={cx:gx+gw/2,cy:ty+th/2,oy:oy+oh/2};
    /* le nombre à trouver */
    p.cs.forEach(function(c,k){var w=D?Math.min(230,gw/2-10):Math.min(300,gw),x=gx+gw/2-(D?w+8:w/2)+k*(w+16),hot=c.ok&&p.fm?1+.05*Math.sin(p.h*16):1;U.at(g,x+w/2,ty+th/2,hot,function(){box(g,-w/2,-th/2+6,w,th,18,'rgba(0,0,0,.3)');box(g,-w/2,-th/2,w,th,18,c.ok?'#1f9d5a':B.N);big(g,p.ph==='carte'?'?':c.v,0,D?4:8,th*.66,c.ok?'#fff':CO.Y,w-24)});if(!D)lab(g,'Nombre à trouver',x+w/2,ty+18,15,'#bdb4a5')});
    /* les plaques */
    function ou(s){var c=s%co,l=Math.floor(s/co),nl=v&&l===li-1&&n%3?n%3:co,x0=gx+(gw-nl*pw-(nl-1)*ep)/2;return [x0+c*(pw+ep),py+l*(ph+ep)]}
    for(i=0;i<n;i++){var z=ou(i);box(g,z[0],z[1],pw,ph,14,'rgba(0,0,0,.16)')}
    var av=p.aide&&p.aide!=='annule'?[p.aide[0],p.aide[2]]:[],se=pla(p,p.sel);if(se&&av.indexOf(se.v)>=0)av.splice(av.indexOf(se.v),1);p.pl.forEach(function(x){var z=ou(x.s),sel=p.sel===x.s,k=x.res?1+.14*Math.max(0,1-x.t/.25):1,ai=!sel&&!x.gel&&av.indexOf(x.v)>=0,dos=p.r.noir&&!x.res&&!sel&&p.tc>5&&p.ph==='jeu'&&!p.montre;if(ai)av.splice(av.indexOf(x.v),1);if(!nu)p.bt.push(['p'+x.s,z[0],z[1],pw,ph]);U.at(g,z[0]+pw/2,z[1]+ph/2-(sel?6:0),k,function(){if(ai)box(g,-pw/2-5,-ph/2-5,pw+10,ph+10,19,'#6fe0a4');plaque(g,-pw/2,-ph/2,pw,ph,p.ph==='carte'?'?':x.v,{sel:sel,gel:x.gel,res:x.res,dos:dos})})});
    if(p.vol){var a=ou(p.vol.de),b=ou(p.vol.a),q=eo(p.vol.t/.22);g.globalAlpha=1-q*.8;plaque(g,a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,pw,ph,p.vol.v,{});g.globalAlpha=1}
    /* les signes, puis annuler */
    var ow=v?(gw-3*ep)/4:nu?104:104,ox=v?gx:nu?gx+(gw-4*ow-3*ep)/2:gx+(gw-4*ow-3*ep-124)/2;
    ALL.split('').forEach(function(o,k){var no=p.r.ops.indexOf(o)<0;B.bouton(p,g,'o'+o,ox+k*(ow+ep),oy,ow,oh,'',{c:p.op===o?CO.Y:CO.R,sel:p.op===o,off:no,ico:function(g,x,y){signe(g,o,x,y,oh*.22,p.op===o?B.K:'#fff')}});if(no){g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(ox+k*(ow+ep)+16,oy+oh-14);g.lineTo(ox+k*(ow+ep)+ow-16,oy+14);g.stroke()}if(p.aide&&p.aide[1]===o&&p.op!==o){g.strokeStyle='#6fe0a4';g.lineWidth=5;U.rr(g,ox+k*(ow+ep)-3,oy-3,ow+6,oh+6,13);g.stroke()}});
    if(nu){if(p.li.length){var u=p.li[p.li.length-1];lab(g,u[0]+' '+u[1]+' '+u[2]+' = '+u[3],W/2,H-28,24,'#fff')}return}
    var by=oy+oh+16,bh=v?52:48,fin=p.r.sec&&!p.L&&!p.tmax||p.bot,ann={off:!p.hi.length&&p.sel==null,c:p.aide==='annule'?'#6fe0a4':'#d8d0c1',z:19};
    if(v){var bw=(gw-(fin?2:1)*ep)/(fin?3:2);B.bouton(p,g,'ann',gx,by,bw,bh,'Annuler',ann);if(!p.sansInd&&!p.salon)B.bouton(p,g,'ind',gx+bw+ep,by,bw,bh,'Indice',{c:CO.Y,z:19});if(fin)B.bouton(p,g,'fin',gx+gw-bw,by,bw,bh,'J\'ai fini',{c:'#1f9d5a',tc:'#fff',z:19})}
    else{B.bouton(p,g,'ann',ox+4*(ow+ep),oy,112,oh,'Annuler',ann);if(!p.sansInd&&!p.salon){B.bouton(p,g,'ind',gx+gw/2-(fin?190:90),by,180,52,'Indice',{c:CO.Y,z:18})}if(fin)B.bouton(p,g,'fin',gx+gw/2+(p.sansInd||p.salon?-90:10),by,180,52,'J\'ai fini',{c:'#1f9d5a',tc:'#fff',z:18})}
    cote(p,g,v?gx:646,v?by+bh+16:76,v?gw:W-646-20,v?H-by-bh-28:H-94,v);
    var c=null,d=null,Li=p.tmax||p.r.sec,re=p.tmax?p.tmax-p.t:p.r.sec-p.tc;if(p.r.duo)c=['Au tour de '+p.noms2[p.tj],B.DUO[p.tj]];else if(Li)c=[Q.duree(Math.ceil(Math.max(0,re)))];else c=[Q.duree(p.ph==='jeu'?p.t:p.tf||0)];
    if(p.L&&!p.bot){var tt=p.ph==='jeu'?p.t:p.tf||0;d={e:Math.max(1,(tt<=p.L.s3?3:tt<=p.L.s2?2:1)-p.ind),t:p.but>1?p.nb+' / '+p.but:''}}else if(p.tmax)d=B.pl(p.nb,'compte');else if(p.manches)d=p.pts+' pts · '+p.gr+' / '+p.manches;else if(p.r.duo)d='Tour '+p.gr+' / 3';else if(p.bot)d='Le premier à '+p.man;
    T.haut(p,g,W,c,d);if(Li&&p.ph==='jeu')B.barre(p,g,W,re/Li);T.peintFx(p,g)}}
  function signe(g,o,x,y,r,c){g.strokeStyle=c;g.fillStyle=c;g.lineWidth=r*.5;g.lineCap='round';g.beginPath();if(o==='×'){g.moveTo(x-r*.75,y-r*.75);g.lineTo(x+r*.75,y+r*.75);g.moveTo(x+r*.75,y-r*.75);g.lineTo(x-r*.75,y+r*.75)}else{g.moveTo(x-r,y);g.lineTo(x+r,y);if(o==='+'){g.moveTo(x,y-r);g.lineTo(x,y+r)}}g.stroke();if(o==='÷'){U.circ(g,x,y-r*.85,r*.27,c);U.circ(g,x,y+r*.85,r*.27,c)}}
  /* à droite (ou dessous) : les joueurs, puis tes calculs ou la solution */
  function cote(p,g,x,y,w,h,v){var j=0;
    if(p.bot||p.r.duo){j=v?60:86;[0,1].forEach(function(k){var cw=(w-10)/2,X=x+k*(cw+10);if(p.r.duo&&p.tj===k&&p.ph==='jeu')box(g,X-4,y-4,cw+8,j+8,14,'#fff');box(g,X,y,cw,j,11,p.r.duo?B.DUO[k]:B.N);lab(g,p.r.duo?p.noms2[k]:k?p.robN:'Toi',X+14,y+(v||p.r.duo?j/2:28),17,'#fff','left',cw-(v||p.r.duo?70:24));if(p.bot&&!v)lab(g,k?p.fm&&!p.gain?'a trouvé':'cherche':p.fini1?'attend':'à toi',X+14,y+56,15,'#bdb4a5','left',cw-60);big(g,p.sc[k],X+cw-12,y+j/2,p.r.duo&&!v?34:38,'#fff',56,'right')});y+=j+12;h-=j+12}
    if(p.salon){j=Math.min(v?100:200,Math.ceil(Math.min(8,p.ids.length)/(v?Math.min(4,p.ids.length):p.ids.length>4?2:1))*46);B.joueurs(p,g,x,y,w,j,function(e,id){var me=id===net.me.id,f=me?p.sf:e.f,d=me?ecart(p):e.d;return p.tmax?[me?p.nb:e.s||0]:f?['OK',1]:d==null||d<0?['…']:['±'+d]});y+=j+12;h-=j+12}
    if(h<56)return;B.pan(g,x,y,w,h);var sol=p.montre,l=sol?p.cs[p.cs.length-1].sol:p.li,ec=ecart(p),bas=!p.L&&h>150&&!sol?34:0,lh=Math.min(v?34:38,(h-46-bas)/5);
    lab(g,sol?'Une solution':'Tes calculs',x+18,y+25,17,sol?CO.Y:'#bdb4a5','left');
    if(!l.length){Q.lignes(g,p.regle,x+18,y+60,17,w-36,'#8d857a','left')}l.slice(0,5).forEach(function(s,i){big(g,s[0]+' '+s[1]+' '+s[2]+' = '+s[3],x+18,y+44+(i+.5)*lh,Math.min(25,lh*.72),i===l.length-1&&sol?CO.Y:'#fff',w-36,'left')});
    if(bas&&ec!=null)lab(g,Q.trad('Le plus proche')+' : '+p.best,x+18,y+h-22,17,ec===0?CO.Y:'#d8d0c1','left',w-36)}

  /* ---------- parties ---------- */
  var RM={rafale:[{k:3,ops:'+−×',lo:8,hi:60,m:3},{k:4,ops:ALL,lo:15,hi:120,m:3},{k:4,ops:ALL,lo:20,hi:200,m:4},{k:5,ops:ALL,lo:40,hi:300,gros:1,m:4}],tout:[{k:3,ops:ALL,lo:5,hi:80,m:3,tout:1},{k:4,ops:ALL,lo:10,hi:150,m:4,tout:1},{k:5,ops:ALL,lo:10,hi:250,m:5,tout:1},{k:5,ops:ALL,lo:30,hi:500,gros:1,m:5,tout:1}],
    deux:[{k:4,ops:ALL,lo:10,hi:80,m:3,dbl:1},{k:4,ops:ALL,lo:12,hi:150,m:3,dbl:1},{k:5,ops:ALL,lo:20,hi:250,m:4,dbl:1},{k:5,ops:ALL,lo:50,hi:400,gros:1,m:4,dbl:1}],sans:[{k:4,ops:ALL,lo:8,hi:80,m:3,sans:1},{k:4,ops:ALL,lo:12,hi:150,m:4,sans:1},{k:5,ops:ALL,lo:20,hi:250,m:4,sans:1},{k:5,ops:ALL,lo:50,hi:400,gros:1,m:5,sans:1}]},
    NMI={rafale:'Rafale',tout:'Toutes les plaques',deux:'Deux nombres',sans:'Un signe interdit'};
  function fait(q,x,live){var d=D.A?D.A.diff():0,b=BASE[d],p,W=WO[Math.floor(Math.random()*WO.length)],o={c:W.c,live:live};
    if(q==='niveau')p=partie(x.r,{live:live,but:x.boss?0:x.r.suite,man:x.man||1,robN:x.rob,bot:x.r.bot?1:0});
    else if(q==='menu')p=partie([{k:5,ops:ALL,lo:50,hi:300,gros:1,m:4},{k:6,ops:ALL,lo:101,hi:700,gros:1,m:5}][(fait.i=(fait.i||0)+1)%2],o);
    else if(q==='mini')p=partie(RM[x][d],Object.assign(o,{tmax:x==='rafale'?90:120,titre:NMI[x],sansInd:1}));
    else if(x==='robot')p=partie(Object.assign({},b,{sec:120,bot:{p:ROBS[d]}}),Object.assign(o,{bot:1,man:3,robN:Q.BOT[d],titre:Q.BOT[d],regle:'Le premier à 3 comptes. Vous avez les mêmes plaques',sansInd:1}));
    else if(x==='duo')p=partie(Object.assign({},b,{duo:1}),Object.assign(o,{noms2:['Rouge','Bleu'],titre:'2 joueurs',regle:'Chacun son tour, 3 comptes chacun. 100 points si c\'est exact',sansInd:1}));
    else if(x==='zen')p=partie(Object.assign({},b,{sec:0,suite:3}),Object.assign(o,{but:3,titre:'Sans chrono',regle:'3 comptes, prends ton temps'}));
    else p=partie(Object.assign({},b),Object.assign(o,{manches:3,titre:'3 comptes',regle:'3 comptes. 100 points si c\'est exact, moins si tu es à côté',sansInd:1}));
    if(!live)p.auto=1;return p}
  function clic(p,k){if(k[0]==='p')touchePl(p,+k.slice(1));else if(k[0]==='o')toucheOp(p,k[1]);else if(k==='ann')annule(p);else if(k==='ind')indice(p);else if(k==='fin'){if(libre(p))termine(p)}}
  function touche(p,c,on,C,e){if(!on||!e||e.repeat)return;var o={'+':'+','-':'−','*':'×','x':'×','X':'×','/':'÷',':':'÷'}[e.key],m=/^(?:Digit|Numpad)([1-6])$/.exec(c);if(o){B.appuie(p,'o'+o);toucheOp(p,o)}else if(c==='Backspace'){annule(p);e.preventDefault&&e.preventDefault()}else if(m){if(e.preventDefault)e.preventDefault();touchePl(p,m[1]-1)}}
  function nomC(k){return B.cle(k,D.A.dif())}
  function rec(C,k){var v=C.best(nomC(k));return v?'Record : '+B.pl(v,'compte'):'Pas encore joué'}
  var REC=null;
  function finie(R,ps){var p=REC;if(!p||p.ph==='carte')return false;if(p.tmax)return p.t>p.tmax+.8;return Object.keys(ps).every(function(i){return ps[i].f||ps[i].z||ps[i].x})||p.t>p.r.sec+1}
  function ordre(R,ps,ids){return R.m==='rafale'?ids.filter(function(i){return ps[i].s}).sort(function(a,b){return ps[b].s-ps[a].s}):ids.filter(function(i){return ps[i].d>=0}).sort(function(a,b){return ps[a].d-ps[b].d||(ps[a].f||ps[a].tb||999)-(ps[b].f||ps[b].tb||999)})}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={course:['Le compte','Les mêmes plaques pour tous, le plus proche gagne',SV+'<rect class="g" x="2" y="8" width="17" height="18" rx="3"/><path class="b" d="M29.500 8h5v6.500H41v5h-6.500V26h-5v-6.500H23v-5h6.500z"/><rect class="g" x="45" y="8" width="17" height="18" rx="3"/></svg>'],rafale:['Rafale','Des comptes faciles, le plus en 2 minutes',SV+'<path class="b e" d="M36 1L20 19h10l-4 14 18-20H33z"/></svg>'],
    tout:['Toutes les plaques','Il faut se servir de toutes les plaques',SV+'<rect class="a" x="4" y="3" width="12" height="12" rx="2"/><rect class="c" x="20" y="3" width="12" height="12" rx="2"/><rect class="v" x="36" y="3" width="12" height="12" rx="2"/><rect class="b e" x="12" y="19" width="40" height="12" rx="2"/></svg>'],grand:['Grands nombres','6 plaques, des nombres de 200 à 999',SV+'<rect class="a" x="4" y="20" width="12" height="12"/><rect class="c" x="19" y="12" width="12" height="20"/><rect class="b" x="34" y="4" width="12" height="28"/></svg>']};
  var D={id:'mjcomptebon',nom:'Le compte est bon',px:'cpt',dif:DIF,pm:PM,mondes:WO,niveau:niveau,cols:4,couche:[960,540],debout:[540,960],avance:50,avanceN:30,fait:fait,
    cartes:[{k:'solo',n:'3 comptes',d:'Le plus de points en 3 comptes',ico:'<svg class="ic-cb" viewBox="0 0 32 28" aria-hidden="true"><g style="--i:0"><path d="M2 5h12v3H2zM6.500.5h3v12h-3z"/></g><g style="--i:1"><path d="M18 5h12v3H18z"/></g><g style="--i:2"><path d="M3 17.500l2-2 8 8-2 2z"/><path d="M11 15.500l2 2-8 8-2-2z"/></g><g style="--i:3"><path d="M18 19h12v3H18z"/><circle cx="24" cy="16" r="1.800"/><circle cx="24" cy="25" r="1.800"/></g></svg>'},{k:'robot',n:'Contre le robot',d:'Les mêmes plaques, le premier à 3',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son tour',ico:Q.ICO.duo},{k:'zen',n:'Sans chrono',d:'3 comptes, tranquille',ico:'<svg class="ic-cb" viewBox="0 0 32 28" aria-hidden="true"><g style="--i:0"><rect x="2" y="3" width="12" height="9" rx="2"/></g><g style="--i:1"><rect x="18" y="3" width="12" height="9" rx="2"/></g><g style="--i:2"><rect x="2" y="16" width="28" height="9" rx="2"/></g></svg>'}],
    recs:function(C){var v=C.best(nomC('solo'));return {solo:v?'Record : '+v+' pts':'Pas encore joué',robot:T.vic(C,'robot',D.A.dif())||'Face à '+Q.BOT[D.A.diff()]}},
    titre:'Mini-jeux',minis:[{k:'rafale',n:'Rafale',d:'Des comptes faciles, le plus en 90 secondes'},{k:'tout',n:'Toutes les plaques',d:'Aucune plaque ne doit rester'},{k:'deux',n:'Deux nombres',d:'Les mêmes plaques servent deux fois'},{k:'sans',n:'Un signe interdit',d:'Débrouille-toi avec trois signes'}],rec:rec,
    etoiles:function(p){return p.bot?Math.max(1,(p.sc[1]>1?1:p.sc[1]?2:3)-p.ind):Math.max(1,(p.tf<=p.L.s3?3:p.tf<=p.L.s2?2:1)-p.ind)},
    stats:function(p){return p.bot?[[p.sc[0]+' – '+p.sc[1],'comptes']]:[[Q.duree(p.tf||0),'temps'],[Q.duree(p.L.s3),'pour 3 étoiles']].concat(p.ind?[[p.ind,p.ind>1?'indices':'indice']]:[])},
    rate:function(){return 'Approche-toi d\'abord avec une multiplication, puis ajuste'},
    bilan:function(C,p,q,k){var DF=D.A.dif(),i=D.A.diff(),s;
      if(k==='duo')return {t:p.annonceFin()[0],h:'<span class="q4-sc">'+[0,1].map(function(j){return '<span style="--c:'+['#ff8a70','#6fb0ff'][j]+'"><b>'+p.sc[j]+'</b>'+p.noms2[j]+'</span>'}).join('')+'</span>',ok:1};
      if(k==='robot'){s=T.victoire(C,k,DF,i,p.ok,'Le compte est bon');return {t:p.ok?'Tu gagnes !':p.robN+' gagne',h:Q.stats([[p.sc[0]+' – '+p.sc[1],'comptes'],s]),ok:p.ok,v:p.ok}}
      if(k==='zen')return {t:'Le compte est bon !',h:Q.stats([[3,'comptes'],[Q.duree(p.tf),'temps']]),ok:1,v:1};
      if(k==='solo'){var n0=C.best(nomC(k),p.pts),r0=C.best(nomC(k))||0;if(n0&&p.pts)Q.gagne(2+i*2,'record au Compte est bon');return {t:p.pts+' points',h:Q.stats([[p.nb+' / 3',p.nb>1?'comptes exacts':'compte exact']])+Q.record(n0&&p.pts,r0+' pts'),ok:p.pts>0,v:p.pts>=200}}
      var nb=C.best(nomC(k),p.nb),r=C.best(nomC(k))||0;if(nb&&p.nb)Q.gagne(2+i*2,'record au Compte est bon');return {t:B.pl(p.nb,'compte')+' '+Q.trad(p.nb>1?'trouvés':'trouvé'),h:Q.record(nb&&p.nb,B.pl(r,'compte')),ok:p.nb>0,v:p.nb>=3}},
    touches:function(){return 'Touche une plaque, un signe, puis une autre plaque · clavier : <kbd>1</kbd> à <kbd>6</kbd>, <kbd>+</kbd><kbd>-</kbd><kbd>*</kbd><kbd>/</kbd>, <kbd>⌫</kbd> annuler'},
    pointe:B.pointe(clic),touche:touche,
    regle:'<p>Atteins le nombre affiché avec les plaques et les signes. Touche une plaque, un signe, puis une autre plaque : le résultat devient une nouvelle plaque. Chaque plaque sert une seule fois, et tous les résultats sont des nombres entiers. Il y a toujours une solution.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Le compte est bon. On joue jusqu\'à 8, avec les mêmes plaques.</p>',
    salon:{titre:'Le compte est bon entre potes',modes:MOD,opts:[{k:'S',l:'Temps',v:[[45,'45 s'],[60,'60 s'],[90,'90 s']]},{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]}],reg:{m:'course',S:60,N:5}},
    sm:{max:8,fait:function(m,moi){var R=m.R,r=Object.assign({},R.m==='rafale'?RM.rafale[1]:R.m==='tout'?RM.tout[1]:R.m==='grand'?BASE[3]:BASE[0],{sec:R.m==='rafale'?0:+R.S||60}),p=partie(r,{tir:T.hasard(m.g),tmax:R.m==='rafale'?120:0});p.noms=m.noms;if(R.m==='course')p.regle='Le plus proche gagne, le plus rapide en cas d\'égalité';if(moi<0)p.stop=1;REC=p;D.A.vue().classList.add('sr-non');return p},
      propre:function(s){return {f:Math.max(0,+s.f||0),d:s.d==null?-1:+s.d,tb:+s.tb||0,s:s.s|0,z:s.z?1:0}},etat:function(p){var d=p.sf?0:ecart(p);if(p.r.tout&&!p.sf&&d===0)d=1;if(d!==p.dv){p.dv=d;p.tb=p.tc}return {f:p.sf||0,d:d==null?-1:d,tb:p.tb||0,s:p.nb,z:p.fini1}},finie:finie,ordre:ordre}};
  T.jeu(D);PP.mjcomptebon.compte=compte;PP.mjcomptebon.resous=resous;PP.mjcomptebon.clic=clic;
})();

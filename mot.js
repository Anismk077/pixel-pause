/* Pixel Pause — Mot mystère (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; boutons et fond : table.js ; les mots : mots-listes.js.
   Règles r d'une partie : L lettres, E essais, prem (première lettre donnée), strict (les lettres trouvées sont gelées), noir (les essais s'effacent),
   sec (secondes par essai), dbl (deux mots à la fois), suite (mots à trouver d'affilée), tmax (chrono), sansfin (jusqu'à l'erreur), duo, bot.
   Une ligne validée = {w, c: [couleurs par grille], t: âge, j: joueur}. Couleurs : o = bien placée, m = mal placée, n = absente. */
(function(){
  'use strict';
  var T=PP_TERRAIN,B=PP_TABLE,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,M=PP_MOTS,big=U.big,lab=U.lab,box=PP_MATIERE.box,cl=U.cl,eo=U.eo,net=PP.net,PM=12,ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  var OK='#1f9d5a',MI='#e0a800',NO='#5a534a',LI='#2b2622';
  var DIF=T.dif([{t:'Des mots de 5 lettres, 6 essais'},{t:'Des mots de 6 lettres, 6 essais'},{t:'Des mots de 6 lettres, 5 essais'},{t:'Des mots de 7 lettres, 5 essais'}]),
    BASE=[{L:5,E:6},{L:6,E:6},{L:6,E:5},{L:7,E:5}],ROBS=[22,15,10,7];
  var WO=[{n:'La cour',c:'#2c8f56',s:'foret',t:'Trouve des mots de 4 lettres',r:{L:4,E:7}},
    {n:'Le quartier',c:'#b8690c',s:'ville',t:'Nouveau : des mots de 5 lettres',r:{L:5,E:6}},
    {n:'Le large',c:'#1c7f96',s:'mer',t:'Nouveau : plusieurs mots à la suite',r:{L:5,E:6,suite:2}},
    {n:'Le canyon',c:'#b5562b',s:'desert',t:'Nouveau : 6 lettres, mais la première est donnée',r:{L:6,E:6,prem:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : une lettre trouvée est gelée, tu dois la garder',r:{L:5,E:6,strict:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tes essais s\'effacent, retiens les lettres',r:{L:5,E:6,noir:1}},
    {n:'La fabrique',c:'#c2477f',s:'bonbon',t:'Nouveau : deux mots en même temps',r:{L:5,E:7,dbl:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : 30 secondes par essai',r:{L:6,E:6,sec:30}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : des mots de 7 lettres',r:{L:7,E:6,prem:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tout à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{L:7,E:6,strict:1},{L:6,E:7,dbl:1},{L:6,E:5,noir:1},{L:7,E:6,sec:25},{L:6,E:6,strict:1,suite:2},{L:7,E:5,prem:1}];
  function nomR(r){return r.dbl?'Deux mots à la fois':r.sec?'Contre la montre':r.noir?'Dans le noir':r.strict?'Lettres gelées':r.suite>1?'À la suite':r.prem?'La première lettre':r.L+' lettres'}
  function phrase(r){return r.dbl?'Deux mots cachés : chaque essai compte pour les deux':r.noir?'Les lettres de tes essais s\'effacent, retiens-les':r.strict?'Une lettre bien placée est gelée : garde-la dans tes essais':r.sec?r.sec+' secondes par essai, sinon il est perdu':r.prem?'La première lettre est déjà donnée':'Vert : bien placée. Jaune : mal placée'}

  /* ---------- niveaux : 10 mots et 2 duels contre le robot par monde ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,W=WO[w],d=n/(NB-1),L={i:n,w:w,c:W.c,d:d},r=Object.assign({},W.r||FIN[i%6]);
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.man=i===11?2:1;L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;delete r.suite;delete r.dbl;delete r.sec;if(r.L>6)r.L=6;r.bot={p:25-d*15};L.r=r;L.but=L.man>1?'Le premier à 2 mots':'Trouve le mot avant le robot';L.e=['Gagne le duel','Gagne sans indice',L.man>1?'Gagne 2 à 0 sans indice':'Gagne en 4 essais, sans indice'];return L}
    if(W.r&&i%3===2)r.suite=(r.suite||1)+1;if(w>1&&W.r&&(i===7||i===10))Object.assign(r,i===7?{strict:1}:{noir:1});if(r.sec)r.sec=Math.round(r.sec-i*.8);
    var s=r.suite||1,a=r.E-2,b=r.E-1;L.r=r;L.s3=a*s;L.s2=b*s;L.n=nomR(r);L.but='Trouve '+(r.dbl?(s>1?s+' fois deux mots':'les deux mots'):s>1?s+' mots de '+r.L+' lettres':'le mot de '+r.L+' lettres');
    L.e=['Trouve '+(s>1||r.dbl?'tous les mots':'le mot'),'Finis en '+L.s2+' essais au plus','Finis en '+L.s3+' essais au plus'];return L}

  /* ---------- règles ---------- */
  function compare(e,w){var c=[],r={},i,l;for(i=0;i<w.length;i++)if(e[i]===w[i])c[i]='o';else r[w[i]]=(r[w[i]]||0)+1;for(i=0;i<w.length;i++)if(!c[i]){l=e[i];if(r[l]>0){c[i]='m';r[l]--}else c[i]='n'}return c.join('')}
  function tire(p){var l=M.S[p.r.L],w,k=0;do{w=l[Math.floor(p.tir()*l.length)]}while(p.deja.indexOf(w)>=0&&k++<60);p.deja.push(w);return w}
  function partie(r,o){var p=T.partie(Object.assign({r:r,deja:[],nb:0,ess:0,ind:0,bt:[],sc:[0,0],man:1,E:r.E,nl:r.L,regle:phrase(r),tj:0,tir:Math.random},o));M.charge(r.L);p.sim=sim(p);p.peint=peint(p);nouveau(p);p.annonceFin=function(){return p.salon?null:[p.ok?(p.titreOk||'Bravo !'):p.bot&&p.sc[1]>=p.man?p.robN+' '+Q.trad('gagne !'):p.tmax?'Temps écoulé !':'Perdu',p.sol?Q.trad(p.r.dbl?'Les mots étaient':'Le mot était')+' : '+p.sol:'']};return p}
  function nouveau(p){p.mot=[tire(p)];if(p.r.dbl)p.mot.push(tire(p));p.tr=p.mot.map(function(){return 0});p.li=[];p.cur='';p.kl=p.mot.map(function(){return {}});p.don={};if(p.r.prem)p.don[0]=1;p.rev=0;p.att=0;p.te=0;p.sol='';p.bot=p.r.bot&&{li:[],t:p.r.bot.p*(.8+Math.random()*.4),cand:M.S[p.nl].slice(),fini:0};p.fm=0}
  /* ce que la grille montre d'office dans la ligne en cours : première lettre, indices */
  function fixe(p,i){return p.don[i]?p.mot[0][i]:null}
  function libre(p){return p.ph==='jeu'&&!p.rev&&!p.fm&&(!p.salon||p.moi>=0&&!p.rg&&!p.stop)}
  function ajoute(p,l){if(!libre(p)||p.cur.length>=p.nl)return;p.cur+=l;p.ta=p.h;if(p.live)Q.son(420+p.cur.length*30,380,.04,.08,'triangle')}
  function efface(p){if(!libre(p)||!p.cur)return;p.cur=p.cur.slice(0,-1);if(p.live)Q.son(300,240,.05,.08,'triangle')}
  function refuse(p,s){p.nonT=.45;B.dit(p,s,'#ff9a7a');if(p.live)Q.son(180,120,.16,.16,'square')}
  function essaie(p){if(!libre(p))return;if(p.cur.length<p.nl){refuse(p,'Il faut '+p.nl+' lettres');return}var i,g;
    if(p.r.strict)for(g=0;g<p.li.length;g++)for(i=0;i<p.nl;i++)if(p.li[g].c[0]&&p.li[g].c[0][i]==='o'&&p.cur[i]!==p.li[g].w[i]){refuse(p,'La lettre gelée doit rester');p.gel=i;return}
    if(!M.existe(p.cur)&&p.mot.indexOf(p.cur)<0){refuse(p,'Ce mot n\'existe pas');return}pose(p,p.cur)}
  function pose(p,w){p.li.push({w:w,t:0,j:p.tj,c:p.mot.map(function(m,k){return p.tr[k]?'':compare(w,m)})});p.cur='';p.rev=p.nl*.16+.3;p.ess++;p.te=0;p.snd=0}
  function saute(p){p.li.push({w:'',t:9,j:p.tj,c:p.mot.map(function(){return ''})});p.cur='';p.ess++;p.te=0;if(p.live)PP.sfx.play('hurt');B.dit(p,'Trop tard !','#ff9a7a');bilanLigne(p)}
  function bilanLigne(p){var l=p.li[p.li.length-1],RANG={n:1,m:2,o:3};if(l.w)p.mot.forEach(function(m,k){if(!l.c[k])return;for(var i=0;i<p.nl;i++){var x=l.w[i],o=p.kl[k][x];if(!o||RANG[l.c[k][i]]>RANG[o])p.kl[k][x]=l.c[k][i]}if(l.w===m)p.tr[k]=1});
    if(p.tr.every(function(x){return x})){trouve(p);return}if(p.r.duo)p.tj=1-p.tj;if(p.li.length>=p.E)perdu(p)}
  function trouve(p){p.nb++;p.fm=1.5;p.gain=1;if(p.live)[523,659,784,1046].forEach(function(f,i){Q.son(f,f,.15,.12,'triangle',i*.07)});if(p.bot){p.sc[0]++;return}if(p.r.duo){p.sc[p.tj]++;B.dit(p,'Point pour '+p.noms2[p.tj],B.DUO[p.tj]==='#2f7fe0'?'#8fc3ff':'#ff9a7a')}
    if(p.but&&p.nb>=p.but||p.jour||p.salon&&!p.r.tmax){p.fm=1.1;p.gain=2}}
  function perdu(p){p.gain=0;p.sol=p.mot.filter(function(m,k){return !p.tr[k]}).join(', ');p.fm=2.2;if(p.live)Q.son(300,110,.4,.2,'sawtooth');if(p.bot&&!p.bot.fini){p.fm=.1;p.gain=-1}else if(!p.but&&!p.sansfin&&!p.salon||p.r.tmax||p.r.duo||p.salon)B.dit(p,Q.trad('C\'était')+' : '+p.sol,'#fff')}
  function indice(p){if(!libre(p)||p.salon||p.jour||p.sansInd)return;var l=[],i,k=p.tr[0]?1:0;if(k)return;for(i=0;i<p.nl;i++)if(!p.don[i]&&!p.li.some(function(x){return x.c[0]&&x.c[0][i]==='o'}))l.push(i);if(l.length<2)return;i=l[Math.floor(Math.random()*l.length)];p.don[i]=1;p.ind++;p.di=i;p.dit0=p.h;p.kl[0][p.mot[0][i]]=p.kl[0][p.mot[0][i]]||'m';if(p.live)Q.son(700,1100,.16,.14,'triangle')}

  /* ---------- le robot : il garde les mots encore possibles ---------- */
  function choix(cand,sage){return cand[Math.floor(Math.random()*cand.length)]}
  function robot(p,dt){var b=p.bot;if(!b||b.fini||p.fm&&p.gain!==-1)return;b.t-=dt;if(b.t>0)return;var w=choix(b.cand),c=compare(w,p.mot[0]);b.li.push({c:c,t:0});b.t=p.r.bot.p*(.7+Math.random()*.6);b.cand=b.cand.filter(function(x){return x!==w&&compare(w,x)===c});
    if(w===p.mot[0]){b.fini=1;p.sc[1]++;p.cur='';p.sol=p.mot[0];p.fm=2.6;p.gain=0;B.dit(p,p.robN+' '+Q.trad('a trouvé')+' : '+p.sol,'#fff');if(p.live)PP.sfx.play('lose');return}
    if(b.li.length>=p.E||!b.cand.length){b.fini=2;if(p.gain===-1&&p.fm)egal(p)}}
  function egal(p){p.sol=p.mot[0];p.gain=0;p.fm=2.4;B.dit(p,Q.trad('Personne ! C\'était')+' : '+p.sol,'#fff')}

  function sim(p){return function(dt){var i;p.li.forEach(function(l){l.t+=dt});if(p.bot)p.bot.li.forEach(function(l){l.t+=dt});if(p.nonT>0)p.nonT-=dt;
    if(p.auto)joueur(p,dt);
    if(p.r.tmax){B.tic(p,p.r.tmax-p.t);if(p.t>=p.r.tmax){p.stop=1;if(!p.salon)T.fini(p,p.nb>0);return}}
    if(p.rev){var l=p.li[p.li.length-1],k=Math.floor(l.t/.16);if(k>p.snd&&k<=p.nl){p.snd=k;var c=l.c[0]||l.c[1]||'';if(p.live)Q.son(c[k-1]==='o'?660:c[k-1]==='m'?500:300,c[k-1]==='o'?700:c[k-1]==='m'?500:260,.08,.1,'triangle')}
      p.rev-=dt;if(p.rev<=0){p.rev=0;bilanLigne(p)}return}
    robot(p,dt);
    if(p.fm){if(p.gain===-1)return;p.fm-=dt;if(p.fm>0)return;p.fm=0;
      if(p.salon&&!p.r.tmax){p.stop=1;p.sf=p.gain?p.t:0;return}
      if(p.jour){T.fini(p,p.gain>0);return}
      if(p.bot||p.r.duo){var g=p.sc[0]>=p.man?1:p.sc[1]>=p.man?2:0;if(g){p.sol=g===2&&p.bot?p.mot[0]:'';p.g=g;T.fini(p,p.r.duo||g===1);return}nouveau(p);return}
      if(p.gain===2||p.but&&p.nb>=p.but){T.fini(p,true);return}
      if(!p.gain&&(p.but||p.sansfin)){T.fini(p,p.sansfin&&p.nb>0);return}nouveau(p);return}
    if(p.r.sec&&!p.stop){p.te+=dt;B.tic(p,p.r.sec-p.te);if(p.te>=p.r.sec)saute(p)}}}
  /* démonstration : un robot tape au clavier */
  function joueur(p,dt){if(p.rev||p.fm)return;p.ja=(p.ja||.4)-dt;if(p.ja>0)return;if(!p.vise){var k=p.tr[0]?1:0,l=M.S[p.nl].filter(function(w){return p.li.every(function(x){return !x.c[k]||compare(x.w,w)===x.c[k]&&x.w!==w})&&(!p.don[0]||w[0]===p.mot[0][0])});p.vise=p.li.length>=p.E-2?p.mot[k]:l[Math.floor(Math.random()*l.length)]||p.mot[k]}
    if(p.cur.length<p.nl){p.cur+=p.vise[p.cur.length];p.ta=p.h;p.ja=.13+Math.random()*.1}else{pose(p,p.cur);p.vise=null;p.ja=.5}}

  /* ---------- dessin ---------- */
  function tuile(g,x,y,z,l,c,o){o=o||{};var k=1,co=c,r=Math.max(4,z*.13);if(o.f!=null&&o.f<1){k=Math.abs(Math.cos(o.f*Math.PI));if(o.f<.5)co=null;k=Math.max(.04,k)}
    g.save();g.translate(x+z/2,y+z/2);g.scale(o.p||1,k*(o.p||1));var F=co==='o'?OK:co==='m'?MI:co==='n'?NO:LI;
    if(co)box(g,-z/2,-z/2+z*.06,z,z,r,'rgba(0,0,0,.28)');box(g,-z/2,-z/2,z,z,r,F);
    if(!co){g.lineWidth=Math.max(2,z*.04);g.strokeStyle=l?'#f1ece2':o.on?'#8a8073':'#4a443c';U.rr(g,-z/2+1.5,-z/2+1.5,z-3,z-3,r);g.stroke()}
    else{g.fillStyle='rgba(255,255,255,.14)';U.rr(g,-z/2,-z/2,z,z*.46,r);g.fill()}
    if(l&&!o.cache)big(g,l,0,0,z*.62,o.pale?'rgba(255,255,255,.42)':co==='m'?'#1b1815':'#fff');g.restore();
    if(o.givre){g.strokeStyle='rgba(210,240,255,.9)';g.lineWidth=3;U.rr(g,x-1,y-1,z+2,z+2,r);g.stroke()}}
  function grille(p,g,k,x,y,z,e){var i,r,n=p.li.length,sec=p.nonT>0?Math.sin(p.nonT*50)*7*p.nonT/.45:0;
    for(r=0;r<p.E;r++)for(i=0;i<p.nl;i++){var X=x+i*(z+e),Y=y+r*(z+e),l=p.li[r],c=null,L='',o={};
      if(l){L=l.w[i]||'';c=l.c[k]?l.c[k][i]:null;if(l.t<p.nl*.16+.3)o.f=cl((l.t-i*.16)/.3);if(p.r.noir&&l.t>p.nl*.16+1.6&&!(p.fm&&!p.bot)&&p.ph==='jeu')o.cache=1;if(!l.c[k]){if(p.mot.length>1){L='';o.vide=1}}
        if(p.fm&&p.gain&&r===n-1&&l.w===p.mot[k])o.p=1+.09*Math.max(0,Math.sin((1.5-p.fm)*9-i*.7)) }
      else if(r===n&&!p.tr[k]){o.on=1;L=p.cur[i]||'';if(!L&&k===0&&fixe(p,i)){L=fixe(p,i);o.pale=1}if(L&&!o.pale&&i===p.cur.length-1)o.p=1+.12*(1-cl((p.h-(p.ta||0))/.12));X+=sec;if(p.r.strict)for(var q=0;q<n;q++)if(p.li[q].c[0]&&p.li[q].c[0][i]==='o'){o.givre=1;if(!L){L=p.li[q].w[i];o.pale=1}}}
      tuile(g,X,Y,z,L,c,o)}
    if(p.r.duo)p.li.forEach(function(l,r){box(g,x-14,y+r*(z+e)+z*.2,7,z*.6,3,B.DUO[l.j])})}
  function clavier(p,g,x,y,w,ch,v){var R=M.CLAV,e=v?5:6,m=R[0].length,cw=(w-(m-1)*e)/m;
    R.forEach(function(l,r){var n=l.length,sp=r===2,X=x+(w-n*cw-(n-1)*e)/2,Y=y+r*(ch+e+2);
      l.split('').forEach(function(c,i){var a=p.kl[0][c],b=p.mot.length>1?p.kl[1][c]:null,xx=X+i*(cw+e),co={o:OK,m:MI,n:'#3a352e'},f=a?co[a]:'#d8d0c1',tc=a?a==='m'?B.K:a==='n'?'#8a8073':'#fff':B.K;
        if(p.mot.length>1){var A=p.tr[0]?null:a,D=p.tr[1]?null:b,z1=A?co[A]:p.tr[0]?'#3a352e':'#d8d0c1',z2=D?co[D]:p.tr[1]?'#3a352e':'#d8d0c1';f=z1;tc=z1===z2&&z1!=='#d8d0c1'?(z1===MI?B.K:z1==='#3a352e'?'#8a8073':'#fff'):B.K;if(z1!==z2)tc='#fff';
          B.bouton(p,g,c,xx,Y,cw,ch,'',{c:f,r:8});if(z1!==z2){g.save();U.rr(g,xx,Y+(p.app===c&&p.h-p.appT<.13?4:0),cw,ch,8);g.clip();g.fillStyle=z2;g.fillRect(xx+cw/2,Y,cw/2,ch+4);g.restore();big(g,c,xx+cw/2,Y+ch/2,ch*.5,'#141210')}else big(g,c,xx+cw/2,Y+ch/2,ch*.5,tc)}
        else B.bouton(p,g,c,xx,Y,cw,ch,c,{c:f,tc:tc,gros:1,z:ch*.5,r:8})});
      if(sp){var lw=(w-n*cw-(n-1)*e)/2-e;B.bouton(p,g,'del',x,Y,lw,ch,'',{c:'#8a8073',r:8,ico:function(g,a,b){g.strokeStyle='#fff';g.lineWidth=4;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(a+11,b);g.lineTo(a-11,b);g.moveTo(a-3,b-8);g.lineTo(a-11,b);g.lineTo(a-3,b+8);g.stroke()}});
        var plein=p.cur.length===p.nl;B.bouton(p,g,'ok',x+w-lw,Y,lw,ch,'OK',{c:plein?CO.R:'#8a8073',tc:'#fff',gros:1,z:ch*.5,r:8})}})}
  function mini(p,g,b,x,y,z){for(var r=0;r<p.E;r++)for(var i=0;i<p.nl;i++){var l=b.li?b.li[r]&&b.li[r].c:b[r],c=l?l[i]:null;U.rr(g,x+i*(z+3),y+r*(z+3),z,z,3);g.fillStyle=c==='o'?OK:c==='m'?MI:c==='n'?NO:'#3a342c';g.fill()}}
  function peint(p){return function(g,W,H,nu){p.bt=[];p.nu=nu;var v=H>W,D=p.mot.length>1,k,L=p.nl,E=p.E,e=D?4:6,z,x,y,hb=nu?0:56,bas=p.ph==='finit'?70:0;B.fond(g,W,H,p.c,p.h,ABC);
    if(v){var h=D?330:410;z=Math.min(D?(W-60)/2/L-e:(W-60)/L-e,h/E-e,66);y=82}
    else{z=nu?Math.min((D?430:560)/L-e,500/E-e):Math.min((D?225:436)/L-e,(H-hb-32)/E-e);y=hb+(H-hb-E*(z+e)+e)/2}
    var gw=L*(z+e)-e;if(v)x=D?(W-gw*2-22)/2:(W-gw)/2;else x=nu?(W-gw*(D?2:1)-(D?30:0))/2:24+(460-gw*(D?2:1)-(D?16:0))/2;
    for(k=0;k<p.mot.length;k++)grille(p,g,k,x+k*(gw+(v?22:nu?30:16)),y,z,e);
    if(nu)return;
    /* à droite (ou dessous) : ce qui se passe autour, puis le clavier */
    var kx=v?14:500,kw=v?W-28:444,ky=v?H-3*70-16:330,ch=v?60:56,px=kx,py=v?y+E*(z+e)+8:hb+20,ph=ky-py-(v?12:18);
    autour(p,g,px,py,kw,ph,v);clavier(p,g,kx,ky,kw,ch,v);
    var c=null,d=null,t;if(p.r.tmax)c=[Q.duree(Math.max(0,Math.ceil(p.r.tmax-p.t)))];else if(p.bot||p.r.duo)c=p.r.duo?['Au tour de '+p.noms2[p.tj],B.DUO[p.tj]]:p.man>1?[p.sc[0]+' – '+p.sc[1]]:null;else if(p.but>1)c=[p.nb+' / '+p.but+' '+Q.trad('mots')];
    if(p.L3&&!p.bot){t=p.ess+(p.li.length<p.E&&!p.fm?1:0);var q=Math.max(1,(p.ess<=p.L3?3:p.ess<=p.L2?2:1)-p.ind);d={e:q,t:'Essai '+Math.min(t,p.E*(p.but||1))}}else if(!p.salon)d=p.r.duo?p.sc[0]+' – '+p.sc[1]:p.r.tmax||p.sansfin?B.pl(p.nb,'mot'):'Essai '+Math.min(p.li.length+1,E)+' / '+E;
    T.haut(p,g,W,c,d);if(p.r.sec&&p.ph==='jeu')B.barre(p,g,W,1-p.te/p.r.sec);else if(p.r.tmax&&p.ph==='jeu')B.barre(p,g,W,1-p.t/p.r.tmax)}}
  function autour(p,g,x,y,w,h,v){if(h<30)return;
    if(p.salon){B.joueurs(p,g,x,y,w,h,function(s,id){return p.r.tmax?[(id===net.me.id?p.nb:s.s||0)+'',0]:s.f||id===net.me.id&&p.sf?[Q.duree(s.f||p.sf),1]:s.x||s.z?['✕',0]:[(s.e||0)+' / '+p.E,0]});return}
    if(p.bot){B.pan(g,x,y,w,h);var z=Math.min((h-24)/p.E-3,24),mw=p.nl*(z+3);mini(p,g,p.bot,x+w-mw-16,y+(h-p.E*(z+3)+3)/2,z);var q=p.bot.fini===1?'a trouvé':p.bot.fini?'est bloqué':'cherche';lab(g,p.robN,x+18,y+h/2-16,24,'#fff','left',w-mw-50);lab(g,q,x+18,y+h/2+14,18,'#bdb4a5','left',w-mw-50);
      if(p.gain===-1&&p.fm)lab(g,'Plus d\'essai pour toi',x+18,y+h-22,15,'#ff9a7a','left',w-mw-50);else if(!v)B.bouton(p,g,'ind',x+18,y+h-52,130,34,'Indice',{c:'#3a342c',tc:'#fff',z:17});return}
    if(p.r.duo){var cw=(w-12)/2;[0,1].forEach(function(i){var X=x+i*(cw+12),hh=Math.min(h,120);if(p.tj===i)box(g,X-4,y-4,cw+8,hh+8,16,'#fff');box(g,X,y,cw,hh,12,B.DUO[i]);big(g,p.sc[i],X+cw/2,y+hh*.42,hh*.5,'#fff');lab(g,Q.trad(p.noms2[i]),X+cw/2,y+hh*.82,17,'#fff','center',cw-10)});return}
    var H=v?Math.min(h,96):h;B.pan(g,x,y,w,H);var ind=!p.jour&&!p.sansInd,tw=w-36;if(v){Q.lignes(g,p.regle,x+16,y+H/2-(ind?10:10),17,ind?w-176:tw,'#d8d0c1','left')}else{big(g,p.jour?'Mot du jour':nomR(p.r),x+18,y+40,30,'#fff',tw,'left');Q.lignes(g,p.regle,x+18,y+82,18,tw,'#d8d0c1','left');legende(g,x+18,y+H-(ind?88:46))}
    if(ind)B.bouton(p,g,'ind',v?x+w-136:x+18,v?y+H/2-23:y+H-54,v?120:150,v?44:38,'Indice',{c:CO.Y,z:18});if(ind&&!v)lab(g,p.L3?'Coûte une étoile':'Montre une lettre',x+182,y+H-34,16,'#bdb4a5','left',w-200)}
  function legende(g,x,y){[[OK,'bien placée'],[MI,'mal placée'],[NO,'absente']].forEach(function(a,i){box(g,x+i*138,y-9,18,18,4,a[0]);lab(g,a[1],x+26+i*138,y+1,16,'#d8d0c1','left',106)})}

  /* ---------- parties ---------- */
  function jourN(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
  function jourSauve(){try{var o=JSON.parse(PP.text('mot-jour'));return o&&o.d===jourN()?o:null}catch(e){return null}}
  function mkJour(live){var n=jourN(),l=M.S[5],w=l[Math.floor(T.hasard(n*31+7)()*l.length)],p=partie({L:5,E:6},{jour:1,titre:'Mot du jour',regle:'Le même mot pour tout le monde, un seul par jour'}),o=live&&jourSauve();p.mot=[w];
    if(o){o.li.forEach(function(x){p.li.push({w:x,t:9,j:0,c:[compare(x,w)]})});p.ess=p.li.length;p.deja1=1;p.ph='jeu';var ok=o.li[o.li.length-1]===w;if(!ok)p.sol=w;p.sim=function(){T.fini(p,ok)}}return p}
  var CR={serie:{sansfin:1},noir:{noir:1,sansfin:1},sept:{prem:1,sansfin:1},double:{dbl:1,sansfin:1}};
  function fait(q,x,live){var d=D.A?D.A.diff():0,b=BASE[d],p,W=WO[Math.floor(Math.random()*WO.length)],o={c:W.c,live:live};
    if(q==='niveau'){var L=x;p=partie(L.r,{live:live,but:L.boss?0:L.r.suite||1,L3:L.s3,L2:L.s2,man:L.man||1,robN:L.rob});if(!L.boss)p.sansInd=p.r.dbl?1:0}
    else if(q==='menu'){p=partie([{L:5,E:6},{L:6,E:6,prem:1},{L:5,E:7,dbl:1}][(fait.i=(fait.i||0)+1)%3],Object.assign(o,{sansfin:1}))}
    else if(x==='jour'){p=mkJour(live);p.c='#1c7f96'}
    else if(x==='robot')p=partie(Object.assign({},b,{bot:{p:ROBS[d]}}),Object.assign(o,{man:2,robN:Q.BOT[d],titre:Q.BOT[d],regle:'Le premier à 2 mots. Vous cherchez le même mot'}));
    else if(x==='duo')p=partie(Object.assign({},b,{duo:1}),Object.assign(o,{man:3,sansInd:1,noms2:['Rouge','Bleu'],titre:'2 joueurs',regle:'Chacun son essai sur la même grille. Le premier à 3 mots'}));
    else if(x==='eclair')p=partie({L:d>1?5:4,E:6,tmax:[120,100,80,60][d]},Object.assign(o,{titre:'Éclair',regle:'Trouve le plus de mots avant la fin du chrono',sansInd:1}));
    else{var r=x==='double'?{L:[4,5,5,6][d],E:[8,8,7,7][d],dbl:1}:x==='sept'?{L:7,E:6,prem:1,sec:[60,40,30,20][d]}:x==='noir'?{L:[4,5,5,6][d],E:[7,7,6,6][d],noir:1}:Object.assign({},b);p=partie(r,Object.assign(o,{sansfin:1,titre:{serie:'Mots à la suite',double:'Deux mots à la fois',noir:'Dans le noir',sept:'Sept lettres'}[x]||'',sansInd:x!=='serie'?1:0,serie:x==='serie'}));if(x==='serie')p.regle='Trouve le plus de mots d\'affilée';if(x==='sept')p.regle='La première lettre est donnée, et '+p.r.sec+' secondes par essai'}
    if(!live){p.auto=1}return p}
  function clic(p,k){if(k==='ok')essaie(p);else if(k==='del')efface(p);else if(k==='ind')indice(p);else ajoute(p,k)}
  function touche(p,c,on,C,e){if(!on||!e)return;if(c==='Backspace'){efface(p);e.preventDefault&&e.preventDefault();return}if(c==='Enter'||c==='NumpadEnter'){if(!e.repeat)essaie(p);e.preventDefault&&e.preventDefault();return}if(e.altKey)return;var l=String(e.key||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();if(/^[A-Z]$/.test(l)){B.appuie(p,l);ajoute(p,l)}}
  function nomC(k){return B.cle(k==='serie'?'solo':k,D.A.dif())}
  function rec(C,k){var v=C.best(nomC(k));return v?'Record : '+B.pl(v,'mot'):'Pas encore joué'}
  var REC=null;
  function finie(R,ps){var p=REC;if(!p)return false;if(p.r.tmax)return p.t>p.r.tmax+.8&&p.ph!=='carte';var ids=Object.keys(ps),f=ids.filter(function(i){return ps[i].f}).map(function(i){return ps[i].f});return ids.every(function(i){return ps[i].f||ps[i].z||ps[i].x})||p.ph!=='carte'&&(p.t>240||f.length&&p.t>Math.min.apply(null,f)+40)}
  function ordre(R,ps,ids){return R.m==='eclair'?ids.filter(function(i){return ps[i].s}).sort(function(a,b){return ps[b].s-ps[a].s||(ps[a].e||0)-(ps[b].e||0)}):ids.filter(function(i){return ps[i].f}).sort(function(a,b){return ps[a].f-ps[b].f})}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={course:['La course','Le même mot pour tous, le premier qui le trouve gagne',SV+'<rect class="v" x="2" y="8" width="18" height="18" rx="3"/><rect class="b e" x="23" y="8" width="18" height="18" rx="3"/><rect class="g" x="44" y="8" width="18" height="18" rx="3"/></svg>'],eclair:['Éclair','Le plus de mots en 2 minutes',SV+'<path class="b e" d="M36 1L20 19h10l-4 14 18-20H33z"/></svg>'],
    double:['Deux mots','Deux mots cachés à trouver en même temps',SV+'<rect class="v" x="4" y="4" width="11" height="11" rx="2"/><rect class="b" x="17" y="4" width="11" height="11" rx="2"/><rect class="g" x="4" y="18" width="11" height="11" rx="2"/><rect class="v e" x="17" y="18" width="11" height="11" rx="2"/><rect class="b" x="36" y="4" width="11" height="11" rx="2"/><rect class="g" x="49" y="4" width="11" height="11" rx="2"/><rect class="v e" x="36" y="18" width="11" height="11" rx="2"/><rect class="v" x="49" y="18" width="11" height="11" rx="2"/></svg>'],noir:['Dans le noir','Les lettres de tes essais s\'effacent',SV+'<rect class="v" x="2" y="8" width="18" height="18" rx="3"/><rect class="g e" x="23" y="8" width="18" height="18" rx="3"/><rect class="g" x="44" y="8" width="18" height="18" rx="3"/></svg>']};
  var D={id:'mjmot',nom:'Mot mystère',px:'mot',dif:DIF,pm:PM,mondes:WO,niveau:niveau,cols:4,couche:[960,540],debout:[540,960],avance:150,avanceN:20,fait:fait,
    cartes:[{k:'serie',n:'Mots à la suite',d:'Continue tant que tu trouves',ico:'<svg class="ic-mt" viewBox="0 0 32 28" aria-hidden="true"><rect x="1" y="8" width="9" height="12" rx="2" style="--i:0"/><rect x="11.500" y="8" width="9" height="12" rx="2" style="--i:1"/><rect x="22" y="8" width="9" height="12" rx="2" style="--i:2"/></svg>'},{k:'jour',n:'Mot du jour',d:'Le même mot pour tout le monde',ico:'<svg class="ic-mj" viewBox="0 0 32 28" aria-hidden="true"><path d="M4 5h24v20H4z"/><path class="n" d="M7 11h18v11H7z"/><rect class="q" x="13" y="13.500" width="6" height="6" rx="1"/><path d="M9 2h3v5H9zM20 2h3v5h-3z"/></svg>'},{k:'robot',n:'Contre le robot',d:'Le même mot, le premier à 2',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son essai',ico:Q.ICO.duo}],
    recs:function(C){var o=jourSauve();return {serie:rec(C,'serie'),jour:o?(o.ok?'Trouvé en '+B.pl(o.li.length,'essai'):'Raté aujourd\'hui'):'Pas encore fait aujourd\'hui',robot:T.vic(C,'robot',D.A.dif())||'Face à '+Q.BOT[D.A.diff()]}},
    titre:'Mini-jeux',minis:[{k:'double',n:'Deux mots à la fois',d:'Chaque essai compte pour les deux grilles'},{k:'noir',n:'Dans le noir',d:'Tes essais s\'effacent, seules les couleurs restent'},{k:'sept',n:'Sept lettres',d:'La première est donnée, et le temps passe'},{k:'eclair',n:'Éclair',d:'Le plus de mots avant la fin du chrono'}],rec:rec,
    etoiles:function(p){return p.bot?p.ind?1:(p.man>1?p.sc[1]:p.li.length>4)?2:3:Math.max(1,(p.ess<=p.L3?3:p.ess<=p.L2?2:1)-p.ind)},
    stats:function(p){return p.bot?[[p.sc[0]+' – '+p.sc[1],p.man>1?'mots':'mot'],[p.ess,'essais']]:[[p.ess,p.ess>1?'essais':'essai'],[p.L3,'pour 3 étoiles']].concat(p.ind?[[p.ind,p.ind>1?'indices':'indice']]:[])},
    rate:function(p){return p.bot?'Le robot a trouvé avant toi':'Essaie d\'abord des mots avec des lettres toutes différentes'},
    bilan:function(C,p,q,k){var DF=D.A.dif(),i=D.A.diff(),s;
      if(k==='duo')return {t:p.noms2[p.g-1]+' gagne !',h:'<span class="q4-sc">'+[0,1].map(function(j){return '<span style="--c:'+['#ff6b4d','#6fb0ff'][j]+'"><b>'+p.sc[j]+'</b>'+p.noms2[j]+'</span>'}).join('')+'</span>',ok:1};
      if(k==='robot'){var ok=p.g===1;s=T.victoire(C,k,DF,i,ok,'Mot mystère');return {t:ok?'Tu gagnes !':p.robN+' gagne',h:Q.stats([[p.sc[0]+' – '+p.sc[1],'mots'],s]),ok:ok,v:ok}}
      if(k==='jour'){if(!p.deja1){PP.text('mot-jour',JSON.stringify({d:jourN(),ok:p.ok?1:0,li:p.li.map(function(l){return l.w})}));if(p.ok)Q.gagne(5,'mot du jour')}return {t:p.ok?'Mot du jour trouvé !':'Mot du jour raté',h:mosaique(p)+Q.stats([[p.li.length,p.li.length>1?'essais':'essai']])+'<small>Un nouveau mot t\'attend demain</small>',b:'Revoir la grille',ok:p.ok,v:p.ok&&!p.deja1}}
      var c=nomC(k),nb=C.best(c,p.nb),r=C.best(c)||0;if(nb&&p.nb)Q.gagne(2+i*2,'record à Mot mystère');return {t:B.pl(p.nb,'mot')+' '+Q.trad(p.nb>1?'trouvés':'trouvé'),h:(p.sol?'<small>Le mot était : <b translate="no">'+p.sol+'</b></small>':'')+Q.record(nb&&p.nb,B.pl(r,'mot')),ok:p.nb>0,v:p.nb>=3}},
    touches:function(){return 'Tape au clavier, ou touche les lettres · <kbd>Entrée</kbd> valider · <kbd>⌫</kbd> effacer'},
    pointe:B.pointe(clic),touche:touche,
    regle:'<p>Un mot est caché. Propose un mot de la même longueur : une lettre verte est bien placée, une lettre jaune est dans le mot mais ailleurs, une lettre grise n\'y est pas. Commence par un mot avec beaucoup de lettres différentes. Les accents ne comptent pas.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Mot mystère. On joue jusqu\'à 8, et le chef choisit la règle.</p>',
    salon:{titre:'Mot mystère entre potes',modes:MOD,opts:[{k:'L',l:'Lettres',v:[[4,'4'],[5,'5'],[6,'6'],[7,'7']]},{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]}],reg:{m:'course',L:5,N:3}},
    sm:{max:8,fait:function(m,moi){var R=m.R,L=+R.L||5,r=R.m==='double'?{L:L,E:7,dbl:1}:R.m==='eclair'?{L:L,E:6,tmax:120}:R.m==='noir'?{L:L,E:6,noir:1}:{L:L,E:6},p=partie(r,{tir:T.hasard(m.g)});p.noms=m.noms;p.regle=R.m==='eclair'?'Le plus de mots en 2 minutes':phrase(r);if(moi<0)p.stop=1;REC=p;D.A.vue().classList.add('sr-non');return p},
      propre:function(s){return {f:Math.max(0,+s.f||0),e:s.e|0,s:s.s|0,z:s.z?1:0}},etat:function(p){return {f:p.sf||0,e:p.r.tmax?p.ess:p.li.length,s:p.nb,z:p.stop&&!p.sf&&!p.r.tmax?1:0}},finie:finie,ordre:ordre}};
  function mosaique(p){return '<span class="mt-mo" aria-hidden="true">'+p.li.map(function(l){return '<span>'+l.c[0].split('').map(function(c){return '<i class="'+c+'"></i>'}).join('')+'</span>'}).join('')+'</span>'}
  T.jeu(D);PP.mjmot.compare=compare;PP.mjmot.pose=pose;PP.mjmot.clic=clic;
})();

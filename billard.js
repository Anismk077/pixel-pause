/* Pixel Pause — Billard (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; records et têtes : action.js.
   La table fait 960 × 484 (tournée sur un téléphone vertical). p.b = les billes {n (0 = la blanche), x, y, vx, vy, ok}, p.q = les joueurs, p.tour = celui qui joue, p.et = 'vise' ou 'roule'.
   Une commande = {a angle, f force de 0 à 1, s numéro du tir, x, y (où poser la blanche)} : elle tire quand s change.
   genre : 'niv' (rentrer toutes les billes en p.cp coups), 'huit', 'neuf', 'points' (chacun son tour), 'vider' (le moins de coups), 'serie' (3 ratés), 'temps' (p.lim secondes)
   r = les règles : plo (plots), mob (plots qui bougent), sab (sable), ord (dans l'ordre), gli (glace), nuit, pie (ne pas rentrer la noire), all (deux poches allumées seulement), vis (longueur de la visée) */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,X=PP_ACTION,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,R=13,X0=46,X1=914,Y0=46,Y1=438,PR=25,PI2=Math.PI*2;
  var PO=[[X0-3,Y0-3],[480,Y0-11],[X1+3,Y0-3],[X0-3,Y1+3],[480,Y1+11],[X1+3,Y1+3]];
  var BC=['#f7f2e6','#f3c623','#2f6fe0','#e2361b','#7a3fb0','#f07a1a','#1f8f4d','#8e2b22','#1b1815'];
  var DIF=T.dif([{t:'La visée montre où part la bille',v:300,s:.4},{t:'La visée est plus courte',v:150,s:.62},{t:'Presque pas d\'aide pour viser',v:62,s:.82},{t:'Aucune aide, et un robot précis',v:0,s:.97}]);
  var WO=[{n:'Le club',c:'#1f7a4d',s:'foret',t:'Rentre toutes les billes sans dépasser le nombre de coups',r:{}},
    {n:'L\'arcade',c:'#8a3fae',s:'fete',t:'Nouveau : des plots qui font rebondir',r:{plo:2}},
    {n:'La plage',c:'#b8860c',s:'desert',t:'Nouveau : le sable ralentit les billes',r:{sab:2}},
    {n:'L\'école',c:'#2f6fae',s:'ville',t:'Nouveau : rentre les billes dans l\'ordre',r:{ord:1}},
    {n:'La patinoire',c:'#3f8fb5',s:'neige',t:'Nouveau : ça glisse, dose ta force',r:{gli:1}},
    {n:'L\'usine',c:'#566377',s:'usine',t:'Nouveau : des plots qui bougent',r:{mob:2}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tu ne vois qu\'autour de la blanche',r:{nuit:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : ne rentre surtout pas la noire',r:{pie:1}},
    {n:'Le casino',c:'#a8285a',s:'bonbon',t:'Nouveau : seules les deux poches allumées comptent',r:{all:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{pie:1,plo:2},{ord:1,sab:2},{nuit:1,mob:1},{gli:1,pie:1},{all:1,plo:1},{mob:2,ord:1}],ORD=['all','pie','nuit','mob','gli','ord','sab','plo'];
  var REG={x:'Rentre toutes les billes sans dépasser le nombre de coups',plo:'Sers-toi des plots, ils renvoient les billes',sab:'Le sable freine les billes, tire plus fort',ord:'Rentre les billes dans l\'ordre, de la plus petite à la plus grande',gli:'La table est gelée, tire doucement',mob:'Attends que le plot soit passé pour tirer',nuit:'Retiens où sont les billes, la lumière suit la blanche',pie:'Rentre toutes les couleurs, mais jamais la noire',all:'Seules les deux poches allumées comptent, elles changent à chaque coup'},
    NOM={x:'Les poches',plo:'Les plots',sab:'Dans le sable',ord:'Dans l\'ordre',gli:'Sur la glace',mob:'Ça bouge',nuit:'Dans le noir',pie:'Pas la noire',all:'Les bonnes poches'};
  function cleR(r){return ORD.filter(function(k){return r[k]})[0]||'x'}

  /* ---------- niveaux ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=Object.assign({},M.r||FIN[i%6]);if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);if(w>1&&M.r&&(i===8||i===10))Object.assign(r,WO[1+(i+w)%(w-1)].r);
    r.vis=Math.round(320-d*240);r.g=n*29+3;L.r=r;
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.nb=i===11?9:7;delete r.ord;delete r.pie;L.bot=.2+d*.7;L.vic=(L.nb+1)/2;L.n=(i===11?'Grand match contre ':'Match contre ')+L.rob;L.but='Rentre '+L.vic+' billes avant le robot';L.e=['Gagne le match','Gagne avec 2 billes d\'avance','Gagne avec 4 billes d\'avance'];return L}
    var dur=(r.all?2:0)+(r.nuit||r.ord||r.mob?1:0);L.nb=Math.min(7,2+Math.floor(i/3)+Math.round(d*2.4));if(r.all)L.nb=Math.min(4,L.nb);L.cp=L.nb+4+dur+(L.nb>4?1:0)+(w<2?1:0);L.t3=L.nb+(L.nb>3?1:0)+(r.all?2:0);L.t2=Math.min(L.cp-1,L.t3+2);L.n=NOM[cleR(r)];L.but='Rentre '+L.nb+' billes en '+L.cp+' coups au plus';L.e=['Rentre toutes les billes','Finis en '+L.t2+' coups au plus','Finis en '+L.t3+' coups au plus'];return L}

  /* ---------- la table ---------- */
  function bille(n,x,y){return {n:n,x:x,y:y,vx:0,vy:0,ok:1,a:0}}
  function plotOu(o,t){return o.am?[o.x+(o.ho?Math.sin(t*o.w+o.ph)*o.am:0),o.y+(o.ho?0:Math.sin(t*o.w+o.ph)*o.am)]:[o.x,o.y]}
  function libre(p,x,y,m,sauf){return p.b.every(function(b){return !b.ok||b===sauf||Math.hypot(b.x-x,b.y-y)>2*R+m})&&p.plots.every(function(o){return o.am?(o.ho?Math.abs(y-o.y)>o.r+R+m:Math.abs(x-o.x)>o.r+R+m)||Math.hypot(x-o.x,y-o.y)>o.r+R+o.am+m:Math.hypot(o.x-x,o.y-y)>o.r+R+m})&&PO.every(function(q){return Math.hypot(q[0]-x,q[1]-y)>46+m/2})}
  function eparpille(p,l,f,m){l.forEach(function(n){for(var e=0;e<300;e++){var x=X0+R+8+f()*(X1-X0-2*R-16),y=Y0+R+8+f()*(Y1-Y0-2*R-16);if(libre(p,x,y,Math.max(1,m-e*.1))){p.b.push(bille(n,x,y));return}}})}
  function triangle(p,l){var i=0,c,k;for(c=0;c<5;c++)for(k=0;k<=c&&i<l.length;k++)p.b.push(bille(l[i++],650+c*(2*R*.87+.6),242+(k-c/2)*(2*R+.8)))}
  function losange(p){var o=[1,2,3,4,9,5,6,7,8],l=[1,2,3,2,1],i=0;l.forEach(function(n,c){for(var k=0;k<n;k++)p.b.push(bille(o[i++],650+c*(2*R*.87+.6),242+(k-(n-1)/2)*(2*R+.8)))})}
  function pose(p,x,y){var w=p.b[0],e,k;w.vx=w.vy=0;w.ok=1;x=x==null?X0+218:x;y=y==null?242:y;for(e=0;e<60;e++){k=e*2.4;var a=x+Math.cos(k)*e*5,b=y+Math.sin(k)*e*5;if(a>X0+R&&a<X1-R&&b>Y0+R&&b<Y1-R&&libre(p,a,b,1,w)){w.x=a;w.y=b;return}}w.x=x;w.y=y}
  function decor(p,f){var r=p.r,i,x,y;p.plots=[];p.sable=[];for(i=0;i<(r.plo||0);i++){x=300+f()*360;y=130+f()*224;if(p.plots.every(function(o){return Math.hypot(o.x-x,o.y-y)>110}))p.plots.push({x:x,y:y,r:24,am:0,ph:0})}for(i=0;i<(r.mob||0);i++){var ho=i%2;p.plots.push({x:ho?480:360+i*240+f()*60,y:ho?150+f()*180:242,r:22,am:ho?250:120,ho:ho,w:.9+f()*.5,ph:f()*6})}
    for(i=0;i<(r.sab||0);i++)p.sable.push({x:230+i*330+f()*170,y:140+f()*200,a:85+f()*45,b:55+f()*30})}
  function melange(l,f){l=l.slice();for(var i=l.length-1;i>0;i--){var j=Math.floor(f()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}return l}

  /* ---------- une partie ---------- */
  function mk(o,q){var p=T.partie(Object.assign({genre:'niv',r:{},b:[],plots:[],sable:[],et:'vise',tour:0,nc:0,cass:1,mt:0,vis:{a:0,f:0},tt:0,ls:{},rates:0,sco:0},o)),r=p.r;if(r.g==null)r.g=Math.floor(Math.random()*1e6);var f=p.f=T.hasard(r.g*61+7);p.q=q.map(function(z){return Object.assign({pts:0,gr:null},z)});p.b=[bille(0,X0+218,242)];decor(p,f);
    if(p.genre==='huit'){p.eq=[[],[]];p.rot=[0,0];p.q.forEach(function(z,i){z.eq=i%2;p.eq[i%2].push(i)});p.te=0}
    if(p.genre==='huit'||p.genre==='vider'){var l=melange([1,2,3,4,5,6,7,9,10,11,12,13,14,15],f);l.splice(4,0,8);triangle(p,l)}else if(p.genre==='neuf')losange(p);else if(p.genre==='points'&&!p.nb)triangle(p,melange([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],f));
    else{remplit(p,p.nb||(r.ord?6:8));p.cass=0}pose(p);if(p.plots.length&&(p.genre==='points'||p.genre==='vider'))p.b=p.b.filter(function(b){return !b.n||p.plots.every(function(o){return o.am||Math.hypot(o.x-b.x,o.y-b.y)>o.r+R})});if(r.all)p.lum=Math.floor(f()*6);
    p.sim=function(dt){sim(p,dt)};p.peint=function(g,W,H,nu){peint(p,g,W,H,nu)};p.apres=function(dt){if(p.et==='roule')bouge(p,dt)};p.dehors=function(){return p.ph==='finit'};p.vis.a=cible0(p);
    p.annonceFin=function(){var a=p.q[0],b=p.q[1];return p.genre==='niv'?[p.ok?'Table vide !':p.why||'Plus de coups',X.dit(p.nc,['coup','coups'])]:p.genre==='vider'?['Table vide !',X.dit(p.nc,['coup','coups'])]:p.genre==='serie'||p.genre==='temps'?[p.why==='temps'?'Temps écoulé !':'Trois ratés !',X.dit(p.sco,['bille','billes'])]:[p.duo||p.salon?(p.ga==null?'Égalité !':p.nga+' gagne !'):p.ga==null?'Égalité !':p.ok?'Tu gagnes !':b.n+' gagne !',p.pq||(p.genre==='points'?p.q.map(function(z){return z.pts}).join(' – '):'')]};p.ou=function(W,H){return [W/2,T.HB+(H>W?150:92)]};return p}
  function remplit(p,n){var f=p.f,l=[];if(p.r.ord)for(var i=1;i<=n;i++)l.push(i>7?i+1:i);else l=melange([1,2,3,4,5,6,7,9,10,11,12,13,14,15],f).slice(0,n);if(p.r.pie&&!p.b.some(function(b){return b.n===8&&b.ok}))l.push(8);p.b=p.b.filter(function(b){return !b.n||b.ok});eparpille(p,l,f,16)}
  function cible0(p){var w=p.b[0],l=reste(p),b=l[0];return b?Math.atan2(b.y-w.y,b.x-w.x):0}
  function reste(p){return p.b.filter(function(b){return b.n&&b.ok})}
  function mini(p){return reste(p).reduce(function(a,b){return Math.min(a,b.n===8&&p.r.pie?99:b.n)},99)}
  /* les billes que ce joueur a le droit de toucher en premier */
  function legales(p){var l=reste(p),q=p.q[p.tour];if(p.genre==='neuf'||p.r.ord){var m=mini(p);return l.filter(function(b){return b.n===m})}if(p.r.pie)l=l.filter(function(b){return b.n!==8});
    if(p.genre==='huit'){if(p.cass&&!q.gr)return l;var g=q.gr?l.filter(function(b){return b.n!==8&&(b.n>8?'r':'p')===q.gr}):l.filter(function(b){return b.n!==8});return g.length?g:l.filter(function(b){return b.n===8})}
    if(p.genre==='vider'){var z=l.filter(function(b){return b.n!==8});return z.length?z:l}return l}
  function tire(p,a,f){if(p.et!=='vise'||p.ph!=='jeu')return;var w=p.b[0],v=130+Math.pow(cl(f),1.35)*1480;w.vx=Math.cos(a)*v;w.vy=Math.sin(a)*v;p.et='roule';p.nc++;p.leg=legales(p).map(function(b){return b.n});p.pr=null;p.rentre=[];p.main=0;p.coup=.12;p.roul=0;p.vis={a:a,f:0};T.bruit(p,'choc');if(p.genre==='vider'||p.genre==='niv')p.vus=1}
  function dieu(p){return p.live&&!p.salon&&!p.q[p.tour].bot&&PP.pouv&&PP.pouv.on('pool','god')}
  function bouge(p,dt){var i,j,k,l=p.b.filter(function(b){return b.ok}),vm=0;p.son=Math.max(0,(p.son||0)-dt);l.forEach(function(b){vm=Math.max(vm,Math.abs(b.vx)+Math.abs(b.vy))});var n=Math.max(1,Math.min(24,Math.ceil(vm*dt/2.5))),h=dt/n,r=p.r;
    for(k=0;k<n;k++){p.mt+=h;for(i=0;i<l.length;i++){var b=l[i];if(!b.ok)continue;b.x+=b.vx*h;b.y+=b.vy*h;
        var pres=0;for(j=0;j<6;j++){var dx=PO[j][0]-b.x,dy=PO[j][1]-b.y,ds=Math.hypot(dx,dy);if(ds<(j===1||j===4?PR:PR+3)){tombe(p,b,j);pres=2;break}if(ds<(j===1||j===4?PR+10:PR+24))pres=1}if(pres===2)continue;
        if(!pres){if(b.x<X0+R&&b.vx<0){b.x=X0+R;b.vx*=-.86;bande(p,b)}if(b.x>X1-R&&b.vx>0){b.x=X1-R;b.vx*=-.86;bande(p,b)}if(b.y<Y0+R&&b.vy<0){b.y=Y0+R;b.vy*=-.86;bande(p,b)}if(b.y>Y1-R&&b.vy>0){b.y=Y1-R;b.vy*=-.86;bande(p,b)}}
        else if(b.x<X0-26||b.x>X1+26||b.y<Y0-34||b.y>Y1+34){tombe(p,b,procheP(b));continue}
        for(j=0;j<p.plots.length;j++){var o=p.plots[j],q=plotOu(o,p.mt);dx=b.x-q[0];dy=b.y-q[1];ds=Math.hypot(dx,dy)||1;if(ds<o.r+R){dx/=ds;dy/=ds;b.x=q[0]+dx*(o.r+R);b.y=q[1]+dy*(o.r+R);var vn=b.vx*dx+b.vy*dy;if(vn<0){b.vx-=1.95*vn*dx;b.vy-=1.95*vn*dy;var s=60;b.vx+=dx*s;b.vy+=dy*s;o.fl=1;if(p.son<=0){p.son=.06;T.bruit(p,'rebond')}}else if(o.am&&Math.hypot(b.vx,b.vy)<30){b.vx+=dx*70;b.vy+=dy*70}}}}
      for(i=0;i<l.length;i++)for(j=i+1;j<l.length;j++){var a=l[i],c=l[j];if(!a.ok||!c.ok)continue;dx=c.x-a.x;dy=c.y-a.y;if(Math.abs(dx)>2*R||Math.abs(dy)>2*R)continue;ds=Math.hypot(dx,dy)||.01;if(ds>=2*R)continue;var rx=c.vx-a.vx,ry=c.vy-a.vy,A2=rx*rx+ry*ry,B2=dx*rx+dy*ry;if(A2>1&&B2<0){var D2=B2*B2-A2*(ds*ds-4*R*R),tb=(B2+Math.sqrt(Math.max(0,D2)))/A2;if(tb>0&&tb<h*1.5){dx-=rx*tb;dy-=ry*tb;ds=Math.hypot(dx,dy)}}dx/=ds;dy/=ds;var e=Math.max(0,2*R-ds)/2;a.x-=dx*e;a.y-=dy*e;c.x+=dx*e;c.y+=dy*e;var u=(a.vx-c.vx)*dx+(a.vy-c.vy)*dy;if(u<=0)continue;u*=.965;a.vx-=u*dx;a.vy-=u*dy;c.vx+=u*dx;c.vy+=u*dy;if(!a.n&&!p.pr)p.pr=c.n;if(p.son<=0&&u>40){p.son=.045;T.bruit(p,u>420?'choc':'rebond')}}}
    l.forEach(function(b){if(!b.ok)return;var v=Math.hypot(b.vx,b.vy);if(!v)return;var f=(105+v*.42)*(r.gli?.36:r.vif?1.5:1);if(p.sable.some(function(s){return Math.pow((b.x-s.x)/s.a,2)+Math.pow((b.y-s.y)/s.b,2)<1}))f+=720;b.a+=v*dt/R;var w=Math.max(0,v-f*dt);if(w<5)w=0;b.vx*=w/v;b.vy*=w/v});
    p.plots.forEach(function(o){o.fl=Math.max(0,(o.fl||0)-dt*4)})}
  function bande(p,b){if(p.son<=0&&Math.hypot(b.vx,b.vy)>70){p.son=.06;T.bruit(p,'bande')}}
  function procheP(b){var k=0,m=1e9;PO.forEach(function(q,i){var d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<m){m=d;k=i}});return k}
  function tombe(p,b,j){b.ok=0;b.vx=b.vy=0;b.po=j;p.rentre.push({n:b.n,po:j});p.chute=p.chute||[];p.chute.push({n:b.n,x:b.x,y:b.y,j:j,t:0});T.bruit(p,b.n?'parfait':'rate');if(b.n&&p.live)T.eclats(p,PO[j][0],PO[j][1],coul(b.n),10,170)}
  function coul(n){return BC[n>8?n-8:n]}
  function remet(p,n){var b=p.b.filter(function(z){return z.n===n})[0];if(!b)return;b.ok=1;b.vx=b.vy=0;for(var e=0;e<80;e++){var x=650+Math.cos(e*2.4)*e*5,y=242+Math.sin(e*2.4)*e*4;if(x>X0+R&&x<X1-R&&y>Y0+R&&y<Y1-R&&libre(p,x,y,1,b)){b.x=x;b.y=y;return}}}
  function suivant(p,main){var n=p.q.length;if(p.genre==='huit'){p.te=1-p.te;var l=p.eq[p.te].filter(function(i){return !p.q[i].out});if(!l.length)return;p.tour=l[++p.rot[p.te]%l.length]}else for(var e=0;e<n;e++){p.tour=(p.tour+1)%n;if(!p.q[p.tour].out)break}p.main=main?1:0;tourneuf(p)}
  function tourneuf(p){p.et='vise';p.tt=0;p.th=null;p.ls={};p.vis={a:cible0(p),f:0}}
  function finit(p,g,pq){p.ga=g;p.pq=pq||'';if(g!=null)p.nga=p.q[g].n;T.fini(p,p.duo||p.salon?true:g===0)}
  /* toutes les billes sont arrêtées : on applique la règle */
  function regle(p){var bl=p.rentre.some(function(z){return !z.n}),l=p.rentre.filter(function(z){return z.n}),q=p.q[p.tour],mal=0,bon;p.cass=0;
    if(p.r.all){l=l.filter(function(z){if(z.po%3===p.lum%3)return true;remet(p,z.n);mal=1;return false});p.lum=(p.lum+1+Math.floor(p.f()*2))%3}
    var g=p.genre;
    if(g==='niv'||g==='serie'||g==='temps'||g==='vider'){
      if(p.r.pie&&l.some(function(z){return z.n===8})){if(g==='niv'&&!dieu(p)){p.why='La noire est tombée !';T.fini(p,false,p.why);return}remet(p,8);l=l.filter(function(z){return z.n!==8});mal=1;T.dit(p,'Pas la noire !','#ff7a5c')}
      if(p.r.ord){l.sort(function(a,b){return a.n-b.n}).forEach(function(z){var m=Math.min(mini(p),l.filter(function(y){return !y.fait}).reduce(function(a,y){return Math.min(a,y.n)},99));if(z.n<=m)z.fait=1;else{remet(p,z.n);z.non=1;mal=1}});l=l.filter(function(z){return !z.non});if(mal)T.dit(p,'Pas dans l\'ordre !','#ff7a5c')}
      if(g==='vider'&&l.some(function(z){return z.n===8})&&reste(p).length){remet(p,8);l=l.filter(function(z){return z.n!==8});T.dit(p,'La noire en dernier !','#ff7a5c')}
      if(bl){pose(p);p.main=1;if(!dieu(p)&&g!=='serie'){p.nc++;T.dit(p,'Blanche rentrée : un coup de plus','#ff7a5c')}else T.dit(p,'La blanche est tombée !','#ff7a5c')}
      p.sco+=l.length;if(l.length>1)T.dit(p,l.length+' d\'un coup !',CO.Y);else if(p.r.all&&mal&&!l.length)T.dit(p,'Pas la bonne poche !','#ff7a5c');
      var re=reste(p).filter(function(b){return !(p.r.pie&&b.n===8)}).length;
      if(g==='serie'){if(!l.length||bl){if(!dieu(p))p.rates++;if(!bl)T.dit(p,'Raté','#ff7a5c');if(p.rates>=3){T.fini(p,true);return}}else if(p.sco%5===0&&p.rates){p.rates--;T.dit(p,'Un raté en moins !','#9be37c')}if(re<2)remplit(p,p.r.ord?6:7)}
      else if(g==='temps'){if(re<2)remplit(p,8)}
      else if(!re){p.nc=Math.min(p.nc,p.cp||999);T.fini(p,true);return}
      else if(g==='niv'&&p.nc>=p.cp&&!dieu(p)){p.why='Plus de coups';T.fini(p,false,p.why);return}
      p.et='vise';p.tt=0;p.th=null;p.vis={a:cible0(p),f:0};return}
    var faute=bl?'Blanche rentrée':p.pr==null?'Aucune bille touchée':p.leg.indexOf(p.pr)<0?'Mauvaise bille touchée':'';
    if(g==='points'){q.pts+=l.length;if(bl){pose(p);T.dit(p,'Blanche rentrée !','#ff7a5c')}var N=reste(p).length,o=p.q.map(function(z,i){return i}).sort(function(a,b){return p.q[b].pts-p.q[a].pts});if(p.vic&&q.pts>=p.vic){finit(p,p.tour);return}if(!N){finit(p,p.q[o[0]].pts===p.q[o[1]].pts?null:o[0]);return}if(l.length&&!bl){if(l.length>1)T.dit(p,l.length+' d\'un coup !',CO.Y);p.main=0;tourneuf(p)}else suivant(p,bl);return}
    if(g==='neuf'){var neuf=l.some(function(z){return z.n===9});if(!faute&&neuf){q.pts++;finit(p,p.tour,'La 9 est rentrée');return}if(neuf)remet(p,9);if(bl)pose(p);q.pts+=0;if(faute){T.dit(p,'Faute : '+faute.toLowerCase(),'#ff7a5c');suivant(p,1)}else if(l.length)tourneuf(p);else suivant(p);return}
    /* huit */
    var e=p.te,noire=l.some(function(z){return z.n===8}),gr=q.gr,adv=p.eq[1-e][0];
    if(noire){var fini=gr&&!reste(p).some(function(b){return (b.n>8?'r':'p')===gr})&&p.leg.length===1&&p.leg[0]===8;if(fini&&!faute)finit(p,p.tour,'La noire est rentrée');else finit(p,p.eq[1-e].filter(function(i){return !p.q[i].out})[0]||adv,faute&&fini?'Faute sur la noire':'La noire est tombée trop tôt');return}
    if(!gr&&l.length&&!faute){gr=l[0].n>8?'r':'p';p.q.forEach(function(z){z.gr=z.eq===e?gr:gr==='r'?'p':'r'});T.dit(p,q.n+' : '+(gr==='r'?'les rayées':'les pleines'),CO.Y)}
    bon=l.some(function(z){return (z.n>8?'r':'p')===gr});if(bl)pose(p);if(faute){T.dit(p,'Faute : '+faute.toLowerCase(),'#ff7a5c');suivant(p,1)}else if(bon)tourneuf(p);else suivant(p)}
  /* rien entre deux points ? */
  function voie(p,x,y,u,v,sauf){var dx=u-x,dy=v-y,d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;function gene(a,b,r){var t=(a-x)*dx+(b-y)*dy;if(t<-2||t>d+R*.5)return false;return Math.abs((a-x)*dy-(b-y)*dx)<r}return p.b.every(function(b){return !b.ok||sauf.indexOf(b)>=0||!gene(b.x,b.y,2*R-1)})&&p.plots.every(function(o){var q=plotOu(o,p.mt+.5);return !gene(q[0],q[1],R+o.r+(o.am?14:0))})}
  function pense(p){var w=p.b[0],l=legales(p),best=null,B=p.q[p.tour].bot;l.forEach(function(b){PO.forEach(function(q,j){if(p.r.all&&j%3!==p.lum%3)return;var co=j!==1&&j!==4,dx=q[0]+(co?j%3?-7:7:0)-b.x,dy=q[1]+(co?j>2?-7:7:0)-b.y,d=Math.hypot(dx,dy);dx/=d;dy/=d;if((j===1||j===4)&&Math.abs(dy)<.42)return;var gx=b.x-dx*2*R,gy=b.y-dy*2*R;if(gx<X0+R-2||gx>X1-R+2||gy<Y0+R-2||gy>Y1-R+2)return;var ex=gx-w.x,ey=gy-w.y,e=Math.hypot(ex,ey)||1,c=(ex*dx+ey*dy)/e;if(c<.24||!voie(p,w.x,w.y,gx,gy,[w,b])||!voie(p,b.x,b.y,q[0],q[1],[w,b]))return;var s=c*c*900-d*.9-e*.55+Math.random()*(1-B)*300;if(!best||s>best.s)best={s:s,a:Math.atan2(ey,ex),f:Math.min(1,Math.pow(Math.min(1,(170+(e*.62+d*.95)/Math.max(.35,c))/1480),1/1.35)*1.02),d:d,e:e}})});
    var sab=p.sable.length?1.25:1,gl=p.r.gli?.62:1;if(!best){var b=l.sort(function(a,c){return Math.hypot(a.x-w.x,a.y-w.y)-Math.hypot(c.x-w.x,c.y-w.y)}),v=b.filter(function(z){return voie(p,w.x,w.y,z.x,z.y,[w,z])})[0]||b[0];if(!v)return {a:0,f:.5};return {a:Math.atan2(v.y-w.y,v.x-w.x)+(Math.random()-.5)*.03,f:p.cass?1:(.34+Math.random()*.2)*gl}}
    if(p.cass)return {a:best.a,f:.95};best.a+=(Math.random()+Math.random()-1)*(1-B)*.095;best.f=Math.min(1,best.f*sab*gl*(1+(Math.random()-.5)*(1-B)*.4));return best}
  function robot(p,dt){if(!p.th){p.th=pense(p);p.ta=p.vis.a;p.tt0=p.tt;var d=p.th.a-p.ta;while(d>Math.PI)d-=PI2;while(d<-Math.PI)d+=PI2;p.th.d=d}var u=(p.tt-p.tt0)/(p.genre==='temps'?.45:p.live?1.05:.7),k=cl(u/.7);k=k*k*(3-2*k);p.vis={a:p.ta+p.th.d*k,f:cl((u-.65)/.35)*p.th.f};if(u>=1.08){var z=p.th;p.th=null;tire(p,p.ta+z.d,z.f)}}
  function sim(p,dt){var q=p.q[p.tour];p.coup=Math.max(0,(p.coup||0)-dt);(p.chute||[]).forEach(function(c){c.t+=dt*4});if(p.chute)p.chute=p.chute.filter(function(c){return c.t<1});
    if(p.lim&&p.t>=p.lim&&p.genre==='temps'){T.fini(p,true,'temps');return}
    if(p.et==='roule'){bouge(p,dt);p.roul+=dt;if(p.roul>.15&&!p.b.some(function(b){return b.ok&&(b.vx||b.vy)})||p.roul>16){p.b.forEach(function(b){b.vx=b.vy=0});regle(p)}return}
    p.mt+=dt;p.tt+=dt;p.plots.forEach(function(o){o.fl=Math.max(0,(o.fl||0)-dt*4)});
    if(q.bot!=null){robot(p,dt);return}var i=p.inp[p.tour];if(!i)return;if(p.ls.s==null)p.ls.s=i.s;if(p.main&&i.x!=null){var w=p.b[0],x=Math.max(X0+R,Math.min(X1-R,i.x)),y=Math.max(Y0+R,Math.min(Y1-R,i.y));if(libre(p,x,y,0,w)){w.x=x;w.y=y}}
    p.vis={a:i.a,f:i.f};if(i.s!==p.ls.s){p.ls.s=i.s;tire(p,i.a,i.sf);return}if(p.salon&&p.tt>40){T.dit(p,'Trop long, au suivant','#ff7a5c');suivant(p,1)}}

  /* ---------- les commandes : une seule pour l'écran, donnée à celui dont c'est le tour ---------- */
  var CT={a:0,f:0,s:0,sf:0,x:null,y:null},DO=null,TK={},cle='';
  function amoi(p){return p.ph==='jeu'&&p.et==='vise'&&p.q[p.tour]&&p.q[p.tour].bot==null&&p.loc.indexOf(p.tour)>=0}
  function entree(C,p){var k=p.tour+'/'+p.nc+'/'+p.et;if(k!==cle){cle=k;DO=null;CT.f=0;CT.x=CT.y=null;if(p.et==='vise')CT.a=p.vis.a||0;if(p.et==='vise'&&p.mvt)CT.a=Math.atan2(p.mvt[1]-p.b[0].y,p.mvt[0]-p.b[0].x)}
    if(amoi(p)){var v=(TK.r?1:0)-(TK.l?1:0),u=(TK.u?1:0)-(TK.d?1:0);if(v){TK.t=Math.min(1,(TK.t||0)+.02);CT.a+=v*(.003+TK.t*.035)}else TK.t=0;if(u){p.cla=1;CT.f=Math.max(.03,Math.min(1,CT.f+u*.014))}}
    return p.loc.map(function(){return {a:Math.round(CT.a*1e4)/1e4,f:Math.round(CT.f*100)/100,s:CT.s,sf:CT.sf,x:CT.x==null?null:Math.round(CT.x),y:CT.y==null?null:Math.round(CT.y)}})}
  function feu(p,f){CT.sf=Math.round(f*100)/100;CT.s++;CT.f=0}
  function touche(p,c,on){var k={ArrowLeft:'l',KeyQ:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyZ:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'}[c];if(k){TK[k]=on;if(on&&amoi(p)&&!CT.f&&(k==='u'||k==='d'))CT.f=.35;return}if((c==='Space'||c==='Enter')&&on&&amoi(p))feu(p,CT.f||.5)}
  function pointe(p,t,x,y,e,C){var q=T.dans(C,x,y),w=p.b[0],so=e.pointerType==='mouse';if(so)p.mvt=q;if(!amoi(p)){DO=null;return}
    if(t==='down'){if(e.preventDefault&&!so)e.preventDefault();if(p.main&&Math.hypot(q[0]-w.x,q[1]-w.y)<(so?22:44)){DO={pose:1};return}if(so)CT.a=Math.atan2(q[1]-w.y,q[0]-w.x);DO={x:q[0],y:q[1],so:so,a:CT.a};p.vu=1;return}
    if(!DO){if(so&&t==='move')CT.a=Math.atan2(q[1]-w.y,q[0]-w.x);return}
    if(DO.pose){if(t==='move'){CT.x=q[0];CT.y=q[1]}if(t==='up'){DO=null}return}
    var dx=DO.x-q[0],dy=DO.y-q[1],d=Math.hypot(dx,dy);if(DO.so){CT.a=DO.a;CT.f=Math.max(0,Math.min(1,(dx*Math.cos(DO.a)+dy*Math.sin(DO.a)-6)/190))}else{if(d>14)CT.a=Math.atan2(dy,dx);CT.f=Math.max(0,Math.min(1,(d-16)/210))}
    if(t==='up'){var f=CT.f;DO=null;CT.f=0;if(f>.03)feu(p,f)}}

  /* ---------- dessin ---------- */
  function peintB(g,b,v,x,y,s,num){var c=coul(b.n);x=x==null?b.x:x;y=y==null?b.y:y;s=s||1;g.save();g.translate(x,y);g.scale(s,s);if(s===1)circ(g,3,4,R,'rgba(10,20,14,.3)');if(v)g.rotate(Math.PI/2);if(!b.n){circ(g,0,0,R,'#f7f2e6');circ(g,-4,-4,4,'#fff');circ(g,3,3,2,'#e2361b')}else{circ(g,0,0,R,b.n>8?'#f7f2e6':c);if(b.n>8){g.save();g.beginPath();g.arc(0,0,R,0,7);g.clip();g.fillStyle=c;g.fillRect(-R,-6.500,2*R,13);g.restore()}circ(g,0,0,6.800,'#f7f2e6');U.lab(g,b.n,0,.5,num||10,'#141210')}g.restore()}
  function visee(p,g,v){var w=p.b[0],a=p.mavis?CT.a:p.vis.a,f=p.mavis?CT.f:p.vis.f,dx=Math.cos(a),dy=Math.sin(a),best=1e9,hit=null,L=p.r.vis==null?300:p.r.vis,z;p.b.forEach(function(b){if(!b.ok||!b.n)return;var t=(b.x-w.x)*dx+(b.y-w.y)*dy,e=Math.abs((b.x-w.x)*dy-(b.y-w.y)*dx);if(t<=0||e>=2*R)return;t-=Math.sqrt(4*R*R-e*e);if(t<best){best=t;hit=b}});p.plots.forEach(function(o){var q=plotOu(o,p.mt),t=(q[0]-w.x)*dx+(q[1]-w.y)*dy,e=Math.abs((q[0]-w.x)*dy-(q[1]-w.y)*dx),r=o.r+R;if(t<=0||e>=r)return;t-=Math.sqrt(r*r-e*e);if(t<best){best=t;hit=null}});
    [[X0+R-w.x,dx,-1],[X1-R-w.x,dx,1],[Y0+R-w.y,dy,-1],[Y1-R-w.y,dy,1]].forEach(function(q){if(q[1]*q[2]>0){var t=q[0]/q[1];if(t<best&&t>=0){best=t;hit=null}}});best=Math.min(best,1200);var bx=w.x+dx*best,by=w.y+dy*best,ok=!hit||legales(p).indexOf(hit)>=0;
    g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.5;g.setLineDash([9,8]);g.lineDashOffset=-p.h*30;g.beginPath();g.moveTo(w.x+dx*(R+4),w.y+dy*(R+4));g.lineTo(bx,by);g.stroke();g.setLineDash([]);g.lineWidth=2;g.strokeStyle=ok?'#fff':'#ff7a5c';g.beginPath();g.arc(bx,by,R-1,0,7);g.stroke();
    if(hit&&L>4){var ux=(hit.x-bx)/(2*R),uy=(hit.y-by)/(2*R),c=ux*dx+uy*dy;g.strokeStyle=ok?CO.Y:'#ff7a5c';g.lineWidth=3;g.beginPath();g.moveTo(hit.x+ux*R,hit.y+uy*R);g.lineTo(hit.x+ux*(R+L*c*c+8),hit.y+uy*(R+L*c*c+8));g.stroke();var s=dx*uy-dy*ux,k=Math.sqrt(Math.max(0,1-c*c))*L*.45;if(k>8){g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=2;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+(s>0?uy:-uy)*-1*-k*(-1),by+(s>0?-ux:ux)*k*1);g.stroke()}}
    if(!ok&&hit){g.strokeStyle='#ff7a5c';g.lineWidth=4;g.beginPath();g.moveTo(hit.x-8,hit.y-8);g.lineTo(hit.x+8,hit.y+8);g.moveTo(hit.x+8,hit.y-8);g.lineTo(hit.x-8,hit.y+8);g.stroke()}
    /* la queue */
    var re=R+8+f*86;g.save();g.translate(w.x,w.y);g.rotate(a+Math.PI);g.fillStyle='rgba(10,20,14,.25)';g.fillRect(re+6,5,330,8);z=function(x,l,h,c){g.fillStyle=c;g.beginPath();g.moveTo(re+x,-h);g.lineTo(re+x+l,-h-l*.008);g.lineTo(re+x+l,h+l*.008);g.lineTo(re+x,h);g.fill()};z(0,6,3,'#2f7fe0');z(6,10,3.1,'#f7f2e6');z(16,170,3.2,'#d9ad74');z(186,8,4.6,'#f3c623');z(194,130,4.8,'#5a2b1c');z(324,6,5.9,'#141210');g.restore();
    if(f>.02){var px=w.x,py=w.y-46;if(v){px=w.x+46;py=w.y}T.droit(g,v,px,py<Y0+20&&!v?w.y+46:py,function(g){box(g,-46,-8,92,16,8,'rgba(20,18,16,.85)');box(g,-43,-5,Math.max(8,86*f),10,5,f>.8?CO.R:f>.5?CO.O:CO.Y)})}}
  function table(p,g,v,nu){var c=p.c,i,gl=p.r.gli,fe=gl?'#b9dfec':Q.nuance(c,.02);box(g,2,2,956,480,26,'#141210');box(g,6,6,948,472,22,'#5a3520');box(g,10,10,940,464,18,'#7a4a2c');box(g,X0-14,Y0-14,X1-X0+28,Y1-Y0+28,8,gl?'#8fc4d8':Q.nuance(c,-.28));g.fillStyle=fe;g.fillRect(X0,Y0,X1-X0,Y1-Y0);
    g.fillStyle='rgba(255,255,255,.05)';g.fillRect(X0,Y0,(X1-X0)/2,Y1-Y0);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(X0+217,Y0,2,Y1-Y0);circ(g,X0+218,242,4,'rgba(255,255,255,.35)');circ(g,650,242,4,'rgba(255,255,255,.35)');if(gl){g.fillStyle='rgba(255,255,255,.6)';for(i=0;i<16;i++){g.save();g.translate(X0+40+(i*211)%800,Y0+30+(i*97)%340);g.rotate(-.6);g.fillRect(0,0,44,3);g.restore()}}
    for(i=1;i<8;i++)if(i!==4){[24,460].forEach(function(y){g.save();g.translate(X0+i*(X1-X0)/8,y);g.rotate(Math.PI/4);g.fillStyle='#f1ddb0';g.fillRect(-3.500,-3.500,7,7);g.restore()})}
    p.sable.forEach(function(s){g.fillStyle='#c9a45c';g.beginPath();g.ellipse(s.x,s.y,s.a,s.b,0,0,7);g.fill();g.fillStyle='#e6c982';g.beginPath();g.ellipse(s.x,s.y,s.a-6,s.b-6,0,0,7);g.fill();g.fillStyle='#c9a45c';for(var k=0;k<16;k++)g.fillRect(s.x+Math.cos(k*2.4)*s.a*.75*((k%5)/5+.15),s.y+Math.sin(k*2.4)*s.b*.75*((k%5)/5+.15),4,3)});
    PO.forEach(function(q,i){var al=p.r.all,on=al&&i%3===p.lum%3;circ(g,q[0],q[1],PR+4,on?(Math.sin(p.h*7)>0?'#fff3b0':CO.Y):'#3b2215');circ(g,q[0],q[1],PR-1,'#0d0b0a');if(al&&!on){g.strokeStyle='rgba(226,54,27,.75)';g.lineWidth=5;g.beginPath();g.moveTo(q[0]-9,q[1]-9);g.lineTo(q[0]+9,q[1]+9);g.moveTo(q[0]+9,q[1]-9);g.lineTo(q[0]-9,q[1]+9);g.stroke()}});
    p.plots.forEach(function(o){if(o.am){g.strokeStyle='rgba(20,18,16,.22)';g.lineWidth=6;g.lineCap='round';g.beginPath();if(o.ho){g.moveTo(o.x-o.am,o.y);g.lineTo(o.x+o.am,o.y)}else{g.moveTo(o.x,o.y-o.am);g.lineTo(o.x,o.y+o.am)}g.stroke();g.lineCap='butt'}});
    (p.chute||[]).forEach(function(b){var q=PO[b.j];g.globalAlpha=1-b.t*.6;peintB(g,b,v,b.x+(q[0]-b.x)*Math.min(1,b.t*1.6),b.y+(q[1]-b.y)*Math.min(1,b.t*1.6),1-b.t*.55);g.globalAlpha=1});
    var or=p.r.ord||p.genre==='neuf'?mini(p):0;p.b.forEach(function(b){if(!b.ok)return;if(or&&b.n===or){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(b.x,b.y,R+4+Math.sin(p.h*5)*1.5,0,7);g.stroke()}if(p.r.pie&&b.n===8){circ(g,b.x,b.y,R+5,'rgba(226,54,27,'+(.55+.3*Math.sin(p.h*6))+')')}peintB(g,b,v)});
    p.plots.forEach(function(o){var q=plotOu(o,p.mt),s=o.r*(1+.14*(o.fl||0));circ(g,q[0]+3,q[1]+5,s,'rgba(10,20,14,.3)');circ(g,q[0],q[1],s,'#141210');circ(g,q[0],q[1],s-3,o.am?'#f07a1a':'#e2361b');circ(g,q[0],q[1],s-9,'#f7f2e6');circ(g,q[0],q[1],s-14,o.am?'#f07a1a':'#e2361b')});
    if(p.et==='vise'&&p.ph!=='finit'&&p.b[0].ok){visee(p,g,v);if(p.main&&p.mavis){var w=p.b[0];g.strokeStyle='#fff';g.lineWidth=2.5;g.setLineDash([6,5]);g.beginPath();g.arc(w.x,w.y,R+10,0,7);g.stroke();g.setLineDash([])}}
    if(p.r.nuit){var b=p.b[0],bx=b.ok?b.x:480,by=b.ok?b.y:242,rg=g.createRadialGradient(bx,by,70,bx,by,210);rg.addColorStop(0,'rgba(9,8,22,0)');rg.addColorStop(1,'rgba(9,8,22,.95)');g.fillStyle=rg;g.fillRect(X0-14,Y0-14,X1-X0+28,Y1-Y0+28);PO.forEach(function(q){g.strokeStyle='rgba(243,198,35,.55)';g.lineWidth=3;g.beginPath();g.arc(q[0],q[1],PR+3,0,7);g.stroke()})}
    T.peintFx(p,g)}
  function peint(p,g,W,H,nu){var v=H>W,L=p.L,d=null,c=null,i,q=p.q,ti=p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0;g.fillStyle=nu?Q.nuance(p.c,-.55):'#1b1815';g.fillRect(0,0,W,H);p.mavis=p.live&&amoi(p);T.vue(g,W,H,nu,function(g){table(p,g,v,nu)});if(nu)return;
    if(p.genre==='niv'){var n=reste(p).filter(function(b){return !(p.r.pie&&b.n===8)}).length,rc=Math.max(0,p.cp-p.nc);c=['Coups : '+rc,rc<2?'#7a2114':'#3a342c',CO.Y];d={e:p.nc+n<=L.t3?3:p.nc+n<=L.t2?2:1,t:(L.nb-n)+' / '+L.nb}}
    else if(p.genre==='vider'){c=[p.nc,'#3a342c',CO.Y];d=p.rec?'Record : '+p.rec:X.dit(reste(p).length,['bille','billes'])}
    else if(p.genre==='serie'){c=[p.sco,'#3a342c',CO.Y];d=p.rec?'Record : '+p.rec:''}
    else if(p.genre==='temps'){c=[p.sco,'#3a342c',CO.Y];d=Q.duree(Math.ceil(Math.max(0,p.lim-ti)))}
    else d=p.genre==='huit'?'':p.vic?'Premier à '+p.vic:p.genre==='neuf'&&p.ph!=='finit'?'Vise la '+mini(p):p.genre==='points'?X.dit(reste(p).length,['bille','billes']):'';
    if(p.genre==='serie'){for(i=0;i<3;i++){var hx=W/2+52+i*26;Q.coeur(g,hx,28,8,i<3-p.rates?CO.R:'#4a443c')}}
    T.haut(p,g,W,c,d);if(!c)joueurs(p,g,W,H,v)}
  function joueurs(p,g,W,H,v){var q=p.q,n=q.length,i,ty=p.tour;if(n===2){q.forEach(function(z,i){var x=W/2+(i?4:-94),on=i===ty&&p.ph!=='finit';box(g,x,8,90,40,9,on?z.c:'#3a342c');X.visage(g,z.a,x+20,28,14,on?'#fff':z.c);var t=p.genre==='huit'?z.gr?reste(p).filter(function(b){return b.n!==8&&(b.n>8?'r':'p')===z.gr}).length:'–':z.pts;big(g,t,x+48,29,23,'#fff');if(p.genre==='huit'&&z.gr)peintB(g,{n:z.gr==='r'?9:1},0,x+74,28,.85)})}
    else{var w=Math.min(118,(W-20)/Math.min(n,v?4:8)),y=v?T.HB+968:8,pp=v?4:8;if(!v){w=Math.min(66,(W*.62)/n);q.forEach(function(z,i){var x=W/2-n*w/2+i*w,on=i===ty;box(g,x+2,8,w-4,40,8,on?z.c:'#3a342c');X.visage(g,z.a,x+17,28,12,on?'#fff':z.c);if(z.out)g.globalAlpha=.4;big(g,p.genre==='huit'?(z.eq?'B':'A'):z.pts,x+w-17,29,20,'#fff');g.globalAlpha=1})}
      else{w=Math.min(46,(W*.66)/n);q.forEach(function(z,i){var x=W*.62-n*w/2+i*w,on=i===ty;circ(g,x+w/2,24,on?19:15,on?z.c:'#3a342c');X.visage(g,z.a,x+w/2,24,on?16:12,z.c);U.lab(g,p.genre==='huit'?(z.eq?'B':'A'):z.pts,x+w/2,48,11,'#fff')})}}
    /* à qui le tour */
    if(p.ph==='jeu'&&p.et==='vise'){var z=q[ty],moi=p.loc.indexOf(ty)>=0,t=moi&&!p.duo?(p.main?'À toi, déplace la blanche si tu veux':'À toi de jouer'):'Au tour de '+z.n+(p.main&&p.duo?' (la blanche se déplace)':'');if(p.salon&&p.tt>25)t+=' · '+Math.max(0,Math.ceil(40-p.tt))+' s';var a=p.tt<2.2||p.salon&&p.tt>25||p.main?1:Math.max(0,1-(p.tt-2.2)*2);if(a>0){g.globalAlpha=a;g.font='700 15px sans-serif';var tw=g.measureText(t).width+30,x0=W/2-tw/2,y0=v?T.HB+10:T.HB+8;box(g,x0,y0,tw,30,9,z.c);U.lab(g,t,W/2,y0+15,14,'#fff');g.globalAlpha=1}}}

  /* ---------- parties ---------- */
  var A,UB=['bille','billes'],UC=['coup','coups',1],S=X.scores({id:'pool',nom:'Billard',dif:DIF,u:{coups:UC,minute:UB,nuit:UB,ordre:UB,plots:UB}}),fi=0;
  var MI={minute:['Une minute','#b8690c',{vif:1},'Rentre un maximum de billes en une minute'],nuit:['Dans le noir','#3a3472',{nuit:1},REG.nuit],ordre:['Dans l\'ordre','#2f6fae',{ord:1},REG.ord],plots:['Le flipper','#8a3fae',{plo:3,mob:2},'Des plots partout, et trois ratés au plus']};
  function fait(q,x,live){var d=A?A.diff():0,moi={a:X.moi(),n:'Toi',bot:live?null:.96,c:CO.R};if(live){CT.s++;CT.f=0;CT.x=null;TK={};cle=''}
    if(q==='niveau')return x.boss?mk({genre:'points',nb:x.nb,vic:x.vic,r:x.r,regle:'Rentre '+x.vic+' billes avant lui, une bille rentrée fait rejouer'},[moi,{a:X.hasard(x.w),bot:x.bot,n:x.rob,c:CO.B}]):mk({genre:'niv',nb:x.nb,cp:x.cp,r:x.r,regle:REG[cleR(x.r)]},[moi]);
    if(q==='menu'){var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+fi++)%WO.length];return mk({c:M.c,genre:'serie',r:Object.assign({vis:200},M.r,{nuit:0,all:0,pie:0,ord:0})},[Object.assign(moi,{bot:.99})])}
    var V=DIF[live?d:0].v;
    if(q==='mini'){var m=MI[x];return mk({c:m[1],titre:m[0],regle:x==='nuit'||x==='ordre'?m[3]+', trois ratés au plus':m[3],genre:x==='minute'?'temps':'serie',lim:x==='minute'?60:0,r:Object.assign({vis:V},m[2]),rec:S.rec(x,d)},[moi])}
    var c='#1f7a4d',bo={a:X.hasard(d),bot:DIF[d].s,n:Q.BOT[d],c:CO.B};
    if(x==='huit')return mk({c:c,titre:'Billard 8',genre:'huit',r:{vis:V},regle:'Rentre toutes tes billes, puis la noire'},[moi,bo]);
    if(x==='neuf')return mk({c:'#2f6fae',titre:'Billard 9',genre:'neuf',r:{vis:V},regle:'Touche toujours la plus petite d\'abord, qui rentre la 9 gagne'},[moi,bo]);
    if(x==='vider')return mk({c:'#a5301c',titre:'Vider la table',genre:'vider',r:{vis:V},regle:'Les 15 billes en un minimum de coups, la noire en dernier',rec:S.rec('coups',d)},[moi]);
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',genre:'huit',r:{vis:V},regle:'Chacun son tour : rentre toutes tes billes, puis la noire'},[{a:X.moi(),n:'Joueur 1',c:CO.R},{a:X.hasard(1),n:'Joueur 2',c:CO.B}])}
  function bilan(C,p,q,k){var d=A.diff(),a=p.q[0],b=p.q[1];if(p.duo)return {t:p.nga+' gagne !',h:'<small>'+p.pq+'</small>'+Q.stats([[p.nc,'coups']]),b:'Revanche',ok:true};
    if(k==='huit'||k==='neuf'){var z=S.match(C,k,d,p,[[p.nc,'coups']]);z.h='<small>'+p.pq+'</small>'+z.h;return z}
    if(k==='vider'){Q.gagne(15,'une table vide au Billard');return S.fin(C,'coups',d,p.nc,null,p.nc<=22)}
    if(p.sco>4)Q.gagne(Math.min(15,Math.floor(p.sco/2)),'billes au Billard');return S.fin(C,k,d,p.sco,p.lim?null:[[p.nc,'coups']],p.sco>=12)}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  function js(l){return '<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true">'+l+'</svg>'}
  A=T.jeu({id:'pool',nom:'Billard',px:'bil',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:70,avanceN:55,
    cartes:[{k:'huit',n:'Billard 8',d:'Pleines ou rayées, puis la noire, contre le robot',ico:'<svg class="ic-bn" viewBox="0 0 32 28" aria-hidden="true"><path fill-rule="evenodd" d="M16 1a13 13 0 1 0 0 26 13 13 0 0 0 0-26zm0 6a5 5 0 0 1 3 8.600A4.600 4.600 0 1 1 13 15.600 5 5 0 0 1 16 7zm0 2.500a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zm0 6.300a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800z"/></svg>'},{k:'neuf',n:'Billard 9',d:'Qui rentre la 9 gagne, contre le robot',ico:Q.ICO.bot},{k:'vider',n:'Vider la table',d:'Un minimum de coups',ico:js('<circle style="--i:1" cx="16" cy="5" r="4"/><circle style="--i:2" cx="11" cy="14" r="4"/><circle style="--i:3" cx="21" cy="14" r="4"/><circle style="--i:3" cx="6" cy="23" r="4"/><circle style="--i:1" cx="16" cy="23" r="4"/><circle style="--i:2" cx="26" cy="23" r="4"/>')},{k:'duo',n:'2 joueurs',d:'Chacun son tour, sur le même écran',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0;return {huit:T.vic(C,'huit',DIF[d])||'Face à '+Q.BOT[d],neuf:T.vic(C,'neuf',DIF[d])||'Face à '+Q.BOT[d],vider:S.carte('coups',d)}},
    titre:'Mini-jeux',minis:[{k:'minute',n:'Une minute',d:'Un maximum de billes'},{k:'nuit',n:'Dans le noir',d:'La lumière suit la blanche'},{k:'ordre',n:'Dans l\'ordre',d:'De la plus petite à la plus grande'},{k:'plots',n:'Le flipper',d:'Des plots partout, et ils bougent'}],
    rec:function(C,k){return S.mini(k,A.diff())},
    regle:'<p><b>À la souris</b>, vise avec le curseur, puis appuie, recule et lâche. <b>Au doigt</b>, pose le doigt n\'importe où, tire en arrière comme un lance-pierre et lâche. Plus tu recules, plus c\'est fort.</p><p><b>Billard 8</b> : la première bille rentrée te donne les pleines ou les rayées. Rentre toutes les tiennes, puis la noire. <b>Billard 9</b> : touche toujours la plus petite en premier, et rentre la 9 pour gagner.</p><p>Après une faute, l\'autre joueur peut déplacer la blanche : il la fait glisser.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Billard. On joue jusqu\'à 8, chacun son tour.</p>',
    fait:fait,bilan:bilan,entree:entree,touche:touche,pointe:pointe,vide:function(){DO=null;TK={}},
    etoiles:function(p){var L=p.L;if(L.boss){var e=p.q[0].pts-p.q[1].pts;return e>=4?3:e>=2?2:1}return p.nc<=L.t3?3:p.nc<=L.t2?2:1},
    stats:function(p){return p.L.boss?[[p.q[0].pts+' – '+p.q[1].pts,'billes']]:[[p.L.nb-reste(p).filter(function(b){return !(p.r.pie&&b.n===8)}).length+' / '+p.L.nb,'billes'],[p.nc,p.nc>1?'coups':'coup'],[p.L.t3,'pour 3 étoiles']]},
    rate:function(p){return p.L.boss?'Le robot a été plus rapide':p.why||'Plus de coups'},
    touches:function(p){return 'Vise, recule et lâche pour tirer · au clavier : <kbd>←</kbd><kbd>→</kbd> viser, <kbd>↑</kbd><kbd>↓</kbd> force, <kbd>Espace</kbd> tirer'},
    salon:{titre:'Billard entre potes',modes:{huit:['Billard 8','Deux équipes, pleines contre rayées',SV+'<circle class="a" cx="14" cy="17" r="11"/><circle class="c" cx="50" cy="17" r="11"/><path class="b" d="M39 13h22v8H39z"/><circle class="d" cx="32" cy="17" r="6"/></svg>'],neuf:['Billard 9','Qui rentre la 9 gagne',SV+'<circle class="c" cx="20" cy="17" r="6"/><circle class="a" cx="32" cy="9" r="6"/><circle class="a" cx="32" cy="25" r="6"/><circle class="b e" cx="44" cy="17" r="7"/></svg>'],
        points:['Aux points','Une bille, un point',SV+'<circle class="a" cx="10" cy="24" r="8"/><circle class="b" cx="28" cy="24" r="8"/><circle class="c" cx="46" cy="24" r="8"/><circle class="a d" cx="37" cy="9" r="8"/></svg>'],folle:['Table folle','Aux points, avec des plots qui bougent',SV+'<circle class="a" cx="32" cy="17" r="13"/><circle class="b" cx="32" cy="17" r="7"/><circle class="c d" cx="8" cy="10" r="6"/><circle class="c" cx="56" cy="25" r="6"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[2,'2'],[3,'3'],[5,'5']]},{k:'d',l:'Visée',v:[[0,'Longue'],[1,'Moyenne'],[2,'Courte']]}],reg:{m:'huit',N:1,d:0}},
    sm:{max:8,chef:1,fait:function(m,moi){var M=m.R.m,p;CT.f=0;CT.x=null;cle='';p=mk({genre:M==='folle'?'points':M,r:Object.assign({vis:DIF[m.R.d].v,g:m.g%1e6},M==='folle'?{plo:1,mob:2}:{}),regle:{huit:'Rentrez vos billes, puis la noire, chacun son tour',neuf:'Touche toujours la plus petite d\'abord, qui rentre la 9 gagne',points:'Une bille, un point, et tu rejoues',folle:'Une bille, un point, méfie-toi des plots'}[M]},m.ids.map(function(i){return {id:i,n:m.noms[i],a:X.duJoueur(i),c:Q.couleur(i)}}));return p},
      propre:function(i){function n(v,a,b){v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):0}return {a:n(i.a,-1000,1000),f:n(i.f,0,1),s:n(i.s,0,1e9),sf:n(i.sf,0,1),x:i.x==null?null:n(i.x,0,960),y:i.y==null?null:n(i.y,0,484)}},
      photo:function(p){function a(v){return Math.round(v*10)/10}return {t:a(p.t),b:p.b.map(function(b){return [a(b.x),a(b.y),b.ok,b.n]}),e:0,et:p.et,o:p.tour,m:p.main?1:0,v:[Math.round(p.vis.a*1e4)/1e4,p.vis.f],q:p.q.map(function(z){return [z.pts,z.gr,z.out?1:0]}),h:Math.round(p.mt*100)/100,k:p.tt|0,nc:p.nc,c:p.cass,w:p.mots[0]&&p.mots[0].a<.6?[p.mots[0].s,p.mots[0].c]:0}},
      lit:function(p,x){var ne=p.tour!==x.o||p.et!==x.et;p.et=x.et;p.tour=x.o;p.main=x.m;p.nc=x.nc;p.cass=x.c;p.tt=ne?x.k:Math.max(p.tt,x.k);if(Math.abs(p.mt-x.h)>.12)p.mt=x.h;if(x.w&&p.dm!==x.w[0]+x.nc){p.dm=x.w[0]+x.nc;T.dit(p,x.w[0],x.w[1])}x.q.forEach(function(q,i){if(p.q[i]){p.q[i].pts=q[0];p.q[i].gr=q[1];p.q[i].out=q[2]}});p.vt={a:x.v[0],f:x.v[1]};if(ne)p.vis={a:x.v[0],f:x.v[1]};
        x.b.forEach(function(q,i){var b=p.b[i];if(!b||b.n!==q[3]){b=p.b.filter(function(z){return z.n===q[3]})[0];if(!b)return}if(b.ok&&!q[2]){p.chute=p.chute||[];p.chute.push({n:b.n,x:b.x,y:b.y,j:procheP(b),t:0});if(b.n)T.eclats(p,b.x,b.y,coul(b.n),10,170)}if(!b.ok&&q[2]||Math.hypot(b.x-q[0],b.y-q[1])>160){b.x=q[0];b.y=q[1]}b.ok=q[2];b.tx=q[0];b.ty=q[1]})},
      lisse:function(p,dt){p.mt+=dt;p.tt+=dt;var k=Math.min(1,dt*18);p.b.forEach(function(b){if(b.tx!=null&&!(p.mavis&&p.main&&!b.n&&CT.x!=null)){b.x+=(b.tx-b.x)*k;b.y+=(b.ty-b.y)*k}});if(p.main&&p.mavis&&CT.x!=null&&libre(p,CT.x,CT.y,0,p.b[0])){p.b[0].x=Math.max(X0+R,Math.min(X1-R,CT.x));p.b[0].y=Math.max(Y0+R,Math.min(Y1-R,CT.y))}if(p.vt){var d=p.vt.a-p.vis.a;while(d>Math.PI)d-=PI2;while(d<-Math.PI)d+=PI2;p.vis={a:p.vis.a+d*k,f:p.vis.f+(p.vt.f-p.vis.f)*k}}if(p.chute){p.chute.forEach(function(c){c.t+=dt*4});p.chute=p.chute.filter(function(c){return c.t<1})}},
      part:function(p,i){var z=p.q[i];if(!z||z.out)return;z.out=1;if(p.ph!=='jeu')return;if(p.genre==='huit'&&!p.eq[z.eq].some(function(k){return !p.q[k].out})){finit(p,p.eq[1-z.eq].filter(function(k){return !p.q[k].out})[0],'L\'autre équipe est partie');return}if(p.tour===i&&p.et==='vise')suivant(p,0)},
      classe:function(p){if(p.genre==='huit'){var e=p.ga==null?-1:p.q[p.ga].eq;return p.q.map(function(z){return {id:z.id,pt:z.eq===e?1:0}}).sort(function(a,b){return b.pt-a.pt})}var l=p.q.map(function(z,i){return {id:z.id,k:(i===p.ga?1e3:0)+z.pts-(z.out?500:0)}}).sort(function(a,b){return b.k-a.k});return T.points(l.map(function(z){return z.id}))}}});
  if(PP.pouv)PP.pouv.mini('pool',{});
})();

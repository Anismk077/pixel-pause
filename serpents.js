/* Pixel Pause — Serpents (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; records et têtes : action.js.
   Une arène ronde de rayon p.R. Un serpent s = {x, y, a : direction, m : taille, pts : son corps, tête en premier}. La tête est fragile, le corps est une arme. r = les règles :
     nf nourriture, roc (rochers), bon (bonus), glace (on tourne mal), dim (l'arène rétrécit jusqu'à la fin de p.lim), nuit, mine, or (perles dorées qui s'enfuient), geant (tu commences énorme)
   genre : 'taille' (atteindre p.but), 'chasse' (éliminer p.but serpents), 'survie' (tenir p.lim secondes), 'duel' (éliminer l'autre ou atteindre p.but), 'libre', 'reste' (le dernier en vie), 'temps' (p.lim secondes, on revient quand on tombe)
   En salon le chef fait tourner l'arène ; chez les autres, leur serpent répond tout de suite et le corps se reconstruit derrière la tête. */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,X=PP_ACTION,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,TAU=Math.PI*2;
  var PAL=['#e2361b','#2f7fe0','#2fae5f','#f3c623','#8a4bd8','#f07a1a','#e65a9c','#1fb5bd','#9cc72e','#b98a5a'];
  var DIF=T.dif([{t:'Les robots sont lents à réagir',s:.2,n:9},{t:'Les robots se défendent bien',s:.5,n:11},{t:'Les robots te coupent la route',s:.78,n:13},{t:'Les robots chassent, et ils sont nombreux',s:1,n:15}]);
  var WO=[{n:'La prairie',c:'#2c8f56',s:'foret',t:'Mange les perles et fais grandir ton serpent',r:{}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : des rochers à contourner',r:{roc:9}},
    {n:'Le large',c:'#1c7f96',s:'mer',t:'Nouveau : des bonus à attraper',r:{bon:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : ça glisse, tu tournes moins bien',r:{glace:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : l\'arène rétrécit',r:{dim:1}},
    {n:'La jungle',c:'#5a7d1e',s:'champi',t:'Nouveau : beaucoup plus de serpents',r:{plus:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tu ne vois qu\'autour de ta tête',r:{nuit:1}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : des mines à éviter',r:{mine:9}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : des perles dorées qui s\'enfuient',r:{or:5}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{roc:8,mine:6},{nuit:1,bon:1},{glace:1,roc:7},{plus:1,or:4},{nuit:1,mine:6},{glace:1,plus:1}];
  var ORD=['nuit','dim','mine','glace','roc','plus','or','bon'],REG={x:'Mange les perles, et ne touche pas le corps des autres',roc:'Contourne les rochers, ta tête est fragile',bon:'Aimant, éclair, fantôme : attrape les bonus',glace:'Ça glisse : tourne plus tôt',dim:'L\'arène rétrécit, reste au milieu',plus:'Il y a du monde, garde de la place devant toi',nuit:'Tu ne vois qu\'autour de ta tête',mine:'Les mines font exploser ta tête',or:'Les perles dorées valent dix, et elles s\'enfuient'};
  function cleR(r){return ORD.filter(function(k){return r[k]})[0]||'x'}

  /* ---------- niveaux ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=Object.assign({},M.r||FIN[i%6]);if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);if(w>1&&M.r&&(i===6||i===10))Object.assign(r,WO[1+(i+w)%(w-1)].r);
    L.r=r;L.s=.1+d*.8;L.nb=Math.round((5+d*5)*(r.plus?1.6:1));L.R=760+L.nb*26;r.g=n+3;function tps(a){L.t3=Math.round(a/5)*5;L.t2=Math.round(a*1.6/5)*5}
    if(i===5||i===11){L.t='duel';L.boss=1;L.rob=Q.ROB[w];L.nb=1;L.R=i===11?560:620;L.s=Math.min(1,L.s+.12);L.nbut=(i===11?150:110)+Math.round(d*70);L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Élimine-le ou atteins la taille '+L.nbut+' avant lui';tps(L.nbut*.42);delete r.dim}
    else if(i===2||i===8){L.t='chasse';L.nbut=1+Math.round(d*2)+(i>5?1:0);L.n='La chasse';L.but='Élimine '+L.nbut+' serpent'+(L.nbut>1?'s':'');tps(24+L.nbut*16);delete r.dim}
    else if(i===4||i===9){L.t='survie';L.sec=40+Math.round(d*4)*5+(i>5?10:0);L.n=r.dim?'L\'étau':'Tiens bon';L.k2=Math.round((L.sec*.9)/5)*5;L.k3=Math.round(L.sec*1.5/5)*5;L.but='Reste en vie '+L.sec+' secondes';L.e=['Reste en vie','Finis avec une taille de '+L.k2,'Finis avec une taille de '+L.k3];return L}
    else{L.t='taille';L.nbut=70+Math.round(d*15)*10+(i%3)*10;L.n={x:'Le festin',roc:'Entre les rochers',bon:'Les bonus',glace:'Ça glisse',dim:'Le festin',plus:'La cohue',nuit:'Dans le noir',mine:'Terrain miné',or:'Les perles d\'or'}[cleR(r)];L.but='Atteins la taille '+L.nbut;delete r.dim;tps(8+L.nbut*.42)}
    L.e=[L.boss?'Gagne le duel':L.t==='chasse'?'Réussis la chasse':'Atteins la taille demandée','Finis en '+Q.duree(L.t2)+' au plus','Finis en '+Q.duree(L.t3)+' au plus'];return L}

  /* ---------- l'arène ---------- */
  function ray(s){return Math.min(27,8+Math.sqrt(s.m)*1.05)}
  function lon(s){return Math.floor(12+Math.min(900,s.m)*.42)}
  function pas0(s){return Math.max(6,ray(s)*.62)}
  function pose(p,s,x,y,m){s.x=x;s.y=y;s.m=m;s.a=s.ta=Math.atan2(-y,-x)+(Math.random()-.5);s.pts=[];for(var i=0;i<12;i++)s.pts.push([x-Math.cos(s.a)*i*7,y-Math.sin(s.a)*i*7]);s.ok=1;s.safe=2.2;s.b=0;s.ef={};s.re=0}
  function place(p,s){var k=0,x,y,q;do{q=Math.random()*TAU;var d=Math.sqrt(Math.random())*(p.R-130);x=Math.cos(q)*d;y=Math.sin(q)*d;k++}while(k<30&&(p.s.some(function(o){return o!==s&&o.ok&&Math.hypot(o.x-x,o.y-y)<(k<16?380:170)})||durs(p,x,y,60)));pose(p,s,x,y,s.m0||10)}
  function durs(p,x,y,r){return p.roc.some(function(o){return Math.hypot(o[0]-x,o[1]-y)<o[2]+r})||p.mine.some(function(o){return Math.hypot(o[0]-x,o[1]-y)<16+r})}
  function perle(p,x,y,v,c){if(p.f.length<900)p.f.push({x:x,y:y,v:v||1,c:c||PAL[Math.floor(Math.random()*PAL.length)],k:Math.random()*6})}
  function seme(p){var q=Math.random()*TAU,d=Math.sqrt(Math.random())*(p.R-20);perle(p,Math.cos(q)*d,Math.sin(q)*d)}
  function mk(o,l){var p=T.partie(Object.assign({genre:'libre',r:{},R:1000,lim:0,s:[],f:[],roc:[],mine:[],bo:[],or:[],nb:0,vues:[0]},o)),r=p.r,f=T.hasard((r.g||Math.floor(Math.random()*1e6))*97+5),i,q,d;p.R0=p.R;p.nf=Math.round((r.nf||1)*p.R*p.R/2600);
    for(i=0;i<(r.roc||0);i++){q=i/r.roc*TAU+f()*.5;d=p.R*(.3+f()*.55);p.roc.push([Math.cos(q)*d,Math.sin(q)*d,30+f()*36])}for(i=0;i<(r.mine||0);i++){q=i/r.mine*TAU+f();d=p.R*(.2+f()*.68);p.mine.push([Math.cos(q)*d,Math.sin(q)*d,q])}
    p.s=l.map(function(x,i){return Object.assign({i:i,sc:0,k:0,mx:0,c:PAL[i%PAL.length],th:Math.random()*.3,ok:0,x:0,y:0,pts:[]},x)});p.s.forEach(function(s,i){if(i===0&&!p.salon0&&!p.duo&&p.genre!=='duel'){pose(p,s,0,0,s.m0||10);if(durs(p,0,0,50))p.roc=p.roc.filter(function(o){return Math.hypot(o[0],o[1])>o[2]+60}),p.mine=p.mine.filter(function(o){return Math.hypot(o[0],o[1])>90})}else if(l.length===2){pose(p,s,(i?1:-1)*p.R*.5,0,s.m0||10)}else{place(p,s);if(s.bot!=null&&!s.m0)s.m=10+Math.random()*25}});
    for(i=0;i<p.nf;i++)seme(p);
    p.sim=function(dt){sim(p,dt)};p.peint=function(g,W,H,nu){peint(p,g,W,H,nu)};p.apres=function(dt){p.f.forEach(function(f){f.k+=dt})};p.dehors=function(){var s=p.s[p.moi];return s&&!s.ok&&!s.re};p.annonceFin=function(){return annFin(p)};p.ou=function(W,H){return [W/2,T.HB+50]};return p}
  function dieu(p,s){return p.live&&!p.salon&&!s.i&&PP.pouv&&PP.pouv.on('snakeio','god')}
  function meurt(p,s,par,why){if(!s.ok)return;if(dieu(p,s))return;s.ok=0;s.why=why;for(var i=0;i<s.pts.length;i+=2)perle(p,s.pts[i][0]+(Math.random()-.5)*12,s.pts[i][1]+(Math.random()-.5)*12,Math.max(1,Math.min(4,s.m*.8/s.pts.length)),s.c);
    if(par&&par.ok){par.k++;par.m+=Math.min(60,s.m*.15);if(par===p.s[0]&&!p.salon||p.duo){T.dit(p,par.n&&p.duo?par.n+' élimine '+s.n:'Éliminé !',CO.Y);T.bruit(p,'or')}}T.eclats(p,s.x,s.y,s.c,18,260);if(s.bot==null){T.bruit(p,'boum');T.secoue(p,9)}else if(p.salon)T.bruit(p,'casse');
    p.ordre=p.ordre||[];p.ordre.unshift(s.i);if(p.genre==='temps'||s.bot!=null&&(p.genre==='libre'||p.genre==='taille'||p.genre==='chasse'))s.re=p.genre==='temps'?2:1.5}
  function pousse(s){var h=s.pts[0],dx=s.x-h[0],dy=s.y-h[1],d=Math.hypot(dx,dy),e=pas0(s);if(d>260){s.pts=[[s.x,s.y]];return}while(d>=e){h=[h[0]+dx/d*e,h[1]+dy/d*e];s.pts.unshift(h);dx=s.x-h[0];dy=s.y-h[1];d=Math.hypot(dx,dy)}var L=lon(s);if(s.pts.length>L)s.pts.length=L}
  function avance(p,s,dt){var e=s.ta-s.a,tm=(4-Math.min(1.7,s.m/260))*(p.r.glace?.66:1)*dt,vite=s.b&&(s.m>13||s.ef.e>0),v=(vite?325:178)*dt;e=Math.atan2(Math.sin(e),Math.cos(e));s.a+=Math.max(-tm,Math.min(tm,e));s.x+=Math.cos(s.a)*v;s.y+=Math.sin(s.a)*v;pousse(s);return vite}
  /* le robot regarde devant lui, contourne, mange, et coupe la route des plus petits */
  function occupe(p,s,x,y,r){if(Math.hypot(x,y)>p.R-r-14)return true;if(durs(p,x,y,r+8))return true;for(var i=0;i<p.s.length;i++){var o=p.s[i],l=o.pts,ro=ray(o)+r+7,j;if(o===s||!o.ok||o.ef.f>0)continue;if(s.bot>.3&&Math.hypot(o.x+Math.cos(o.a)*42-x,o.y+Math.sin(o.a)*42-y)<ro+24)return true;if(Math.abs(o.x-x)>40+l.length*17||Math.abs(o.y-y)>40+l.length*17)continue;for(j=0;j<l.length;j+=2)if(Math.abs(l[j][0]-x)<ro&&Math.abs(l[j][1]-y)<ro)return true}return false}
  /* le vrai virage vers la direction b, pas à pas : combien de pas avant de toucher quelque chose (7 = rien en vue) */
  function libre(p,s,b,r){var x=s.x,y=s.y,a=s.a,h=.11,tm=(4-Math.min(1.7,s.m/260))*(p.r.glace?.66:1)*h,v=(s.b?290:178)*h,k;for(k=0;k<7;k++){var e=Math.atan2(Math.sin(b-a),Math.cos(b-a));a+=Math.max(-tm,Math.min(tm,e));x+=Math.cos(a)*v;y+=Math.sin(a)*v;if(occupe(p,s,x,y,r))return k}return 7}
  function pense(p,s,dt){s.th-=dt;if(s.th>0)return;s.th=.03+(1-s.bot)*.17+Math.random()*.04;var r=ray(s),B=s.bot,but=null,bd=1e9,i,rt=178/((4-Math.min(1.7,s.m/260))*(p.r.glace?.66:1))*.96,cx=Math.cos(s.a)*rt,cy=Math.sin(s.a)*rt;s.b=0;
    /* ce qui est dans le cercle qu'on ferait en tournant à fond est inaccessible */
    function dedans(f){return Math.hypot(f.x-s.x+cy,f.y-s.y-cx)<rt-ray(s)*.5||Math.hypot(f.x-s.x-cy,f.y-s.y+cx)<rt-ray(s)*.5}
    if(s.cib&&dedans(s.cib))s.vu=0;
    if(!(s.vu>p.h)){s.vu=p.h+.3+Math.random()*.4;s.proie=null;if(!s.paix&&Math.random()<.2+B*.5)p.s.forEach(function(o){if(o===s||!o.ok||o.safe>0||s.m<26||o.i===0&&p.h<10&&!p.boss)return;var d=Math.hypot(o.x-s.x,o.y-s.y);if(d<200+B*200&&d<bd){bd=d;s.proie=o}});
      if(!s.proie){bd=1e9;for(i=0;i<p.f.length;i+=B>.6?1:2){var f=p.f[i],q=((f.x-s.x)*(f.x-s.x)+(f.y-s.y)*(f.y-s.y))/(f.v>1.5?5:1);if(q<bd&&!dedans(f)){bd=q;but=f}}p.or.concat(p.bo).forEach(function(f){var q=((f.x-s.x)*(f.x-s.x)+(f.y-s.y)*(f.y-s.y))/9;if(q<bd){bd=q;but=f}});s.cib=but}}
    var a=s.a,o=s.proie;if(o&&o.ok&&s.m>o.m*.8){var ld=70+ray(o)*3+B*50;a=Math.atan2(o.y+Math.sin(o.a)*ld-s.y,o.x+Math.cos(o.a)*ld-s.x);if(Math.hypot(o.x-s.x,o.y-s.y)<230&&s.m>34&&B>.35)s.b=1}else if(s.cib)a=Math.atan2(s.cib.y-s.y,s.cib.x-s.x);if(Math.hypot(s.x,s.y)>p.R-150)a=Math.atan2(-s.y,-s.x);
    var best=a,bv=libre(p,s,a,r);if(bv<7){s.b=0;for(i=0;i<=5&&bv<7;i++)[1,-1].forEach(function(z){var b=s.a+z*i*.55,v=libre(p,s,b,r);if(v>bv){bv=v;best=b}})}s.ta=best+(Math.random()-.5)*(1-B)*.7}
  function sim(p,dt){var i,j,R=p.R;
    if(p.r.dim&&p.lim)p.R=p.R0*(1-.68*cl(p.t/(p.lim*.92)));
    p.s.forEach(function(s,k){if(!s.ok){if(s.re>0&&(s.re-=dt)<=0){s.m0=s.bot!=null&&p.genre!=='temps'?10+Math.random()*30:10;place(p,s)}return}
      s.safe=Math.max(0,s.safe-dt);for(var e in s.ef)s.ef[e]-=dt;
      if(s.bot!=null)pense(p,s,dt);else{var I=p.inp[k];if(I){if(I.a!=null)s.ta=I.a;s.b=I.b}}
      if(avance(p,s,dt)&&!(s.ef.e>0)&&!(p.live&&!s.i&&PP.pouv&&PP.pouv.on('snakeio','vite'))){s.m-=6.5*dt;s.dr=(s.dr||0)+dt;if(s.dr>.16){s.dr=0;var q=s.pts[s.pts.length-1];perle(p,q[0],q[1],.8,s.c)}}s.mx=Math.max(s.mx,Math.floor(s.m));
      var d=Math.hypot(s.x,s.y);if(d>p.R-ray(s)){if(dieu(p,s)){s.x*=(p.R-ray(s)-2)/d;s.y*=(p.R-ray(s)-2)/d}else meurt(p,s,null,'bord')}});
    /* manger */
    p.f.forEach(function(f){f.k+=dt});p.s.forEach(function(s){if(!s.ok)return;var r=ray(s)+9,am=s.ef.a>0?150:0;for(i=p.f.length-1;i>=0;i--){var f=p.f[i],dx=s.x-f.x,dy=s.y-f.y;if(am&&Math.abs(dx)<am&&Math.abs(dy)<am){var z=Math.hypot(dx,dy)||1;if(z<am){f.x+=dx/z*380*dt;f.y+=dy/z*380*dt}}if(Math.abs(dx)<r&&Math.abs(dy)<r&&dx*dx+dy*dy<r*r){s.m+=f.v*1.35;p.f[i]=p.f[p.f.length-1];p.f.pop();if(!s.i&&!p.salon&&p.live&&(s.tk=(s.tk||0)+1)%3===0)PP.sfx.play('tick')}}
      for(i=p.or.length-1;i>=0;i--)if(Math.hypot(p.or[i].x-s.x,p.or[i].y-s.y)<r+8){p.or.splice(i,1);s.m+=10;T.eclats(p,s.x,s.y,CO.Y,14,200);if(s.bot==null)T.bruit(p,'or')}
      for(i=p.bo.length-1;i>=0;i--)if(Math.hypot(p.bo[i].x-s.x,p.bo[i].y-s.y)<r+16){var b=p.bo.splice(i,1)[0];s.ef[b.k]=b.k==='a'?9:b.k==='e'?6:7;if(s.bot==null){T.bruit(p,'bonus');if(!p.salon)T.dit(p,{a:'Aimant',e:'Éclair',f:'Fantôme'}[b.k],CO.Y)}}});
    if(p.f.length<p.nf*(p.R*p.R)/(p.R0*p.R0))seme(p);if(p.r.dim)p.f=p.f.filter(function(f){return f.x*f.x+f.y*f.y<p.R*p.R});
    if(p.r.or){if(p.or.length<p.r.or){var q=Math.random()*TAU,z=Math.random()*p.R*.8;p.or.push({x:Math.cos(q)*z,y:Math.sin(q)*z,a:q})}p.or.forEach(function(o){var n=null,nd=190;p.s.forEach(function(s){if(!s.ok)return;var d=Math.hypot(s.x-o.x,s.y-o.y);if(d<nd){nd=d;n=s}});if(n){o.a=Math.atan2(o.y-n.y,o.x-n.x);if(Math.hypot(o.x,o.y)>p.R-90)o.a=Math.atan2(-o.y,-o.x)+.9}var v=n?148:32;o.x+=Math.cos(o.a)*v*dt;o.y+=Math.sin(o.a)*v*dt;if(Math.hypot(o.x,o.y)>p.R-30)o.a=Math.atan2(-o.y,-o.x)})}
    if(p.r.bon){p.tb=(p.tb==null?1:p.tb)-dt;if(p.tb<=0&&p.bo.length<5){p.tb=4;q=Math.random()*TAU;z=Math.sqrt(Math.random())*p.R*.8;p.bo.push({x:Math.cos(q)*z,y:Math.sin(q)*z,k:'aef'[Math.floor(Math.random()*3)]})}}
    if(p.r.mine)p.mine.forEach(function(m){m[2]+=dt*.35;var d=Math.hypot(m[0],m[1]);m[0]+=Math.cos(m[2])*16*dt;m[1]+=Math.sin(m[2])*16*dt;if(d>p.R-40){m[0]*=.99;m[1]*=.99}});
    /* la tête qui touche un corps, un rocher ou une mine */
    var mo=[];p.s.forEach(function(s){if(!s.ok||s.safe>0)return;var r=ray(s);if(durs(p,s.x,s.y,r*.7)){mo.push([s,null,p.r.mine&&!p.roc.length?'mine':'roc']);return}if(s.ef.f>0)return;
      for(i=0;i<p.s.length;i++){var o=p.s[i],l=o.pts,ro=ray(o);if(o===s||!o.ok||o.safe>0||o.ef.f>0)continue;var ex=60+l.length*18;if(Math.abs(o.x-s.x)>ex||Math.abs(o.y-s.y)>ex)continue;if(Math.hypot(o.x-s.x,o.y-s.y)<(ro+r)*.95){if(s.m<=o.m*1.1)mo.push([s,o,'tete']);continue}var li=ro+r*.7;li*=li;for(j=2;j<l.length;j++){var dx=l[j][0]-s.x,dy=l[j][1]-s.y;if(dx*dx+dy*dy<li){mo.push([s,o,'corps']);return}}}});
    mo.forEach(function(x){meurt(p,x[0],x[1],x[2])});
    if(p.ph!=='jeu')return;var a=p.s[0],viv=p.s.filter(function(s){return s.ok}),G=p.genre;p.sc=a.mx;
    if(p.lim&&p.t>=p.lim){T.fini(p,true,'temps');return}
    if(G==='reste'){if(viv.length<2||!p.salon&&!p.duo&&!a.ok){p.ga=viv[0]?viv[0].i:-1;T.fini(p,p.duo||p.salon?true:a.ok,a.why)}return}if(G==='temps')return;
    if(G==='duel'){var g=viv.length<2?viv[0]:p.s.filter(function(s){return s.m>=p.but})[0];if(viv.length<2||g){p.ga=g?g.i:-1;T.fini(p,p.duo?true:g===a,a.ok?'course':a.why)}return}
    if(!a.ok){T.fini(p,G==='libre',a.why);return}
    if(G==='taille'&&a.m>=p.but||G==='chasse'&&a.k>=p.but)T.fini(p,true)}

  /* ---------- dessin ---------- */
  function corps(g,s,z,t){var l=s.pts,n=l.length,r=ray(s),i;if(n<2)return;g.lineCap='round';g.lineJoin='round';
    function trait(c,w,dy){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(s.x,s.y+dy);for(i=0;i<n;i++)g.lineTo(l[i][0],l[i][1]+dy);g.stroke()}
    trait(Q.nuance(s.c,-.45),r*2+4,2);trait(s.c,r*2-1,0);g.setLineDash([r*.9,r*1.7]);trait(Q.nuance(s.c,.34),r*1.25,0);g.setLineDash([]);
    if(s.b){g.globalAlpha=.3;trait('#fff',r*.7,0);g.globalAlpha=1}}
  function vueS(p,g,s,x0,y0,w,h,nu){var c=p.c,k=p.r.nuit?-.72:-.5;
    var K=s.cam=s.cam||{x:s.x,y:s.y,z:.9},but=Math.max(.5,1.02-ray(s)/66)*Math.min(1.15,Math.max(.72,Math.min(w,h)/500));if(s.ok&&Math.hypot(K.x-s.x,K.y-s.y)>700){K.x=s.x;K.y=s.y}if(s.ok){K.x+=(s.x-K.x)*.25;K.y+=(s.y-K.y)*.25}K.z+=(but-K.z)*.06;
    g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.fillStyle=Q.nuance(c,-.82);g.fillRect(x0,y0,w,h);g.translate(x0+w/2,y0+h/2);g.scale(K.z,K.z);g.translate(-K.x,-K.y);
    var L=K.x-w/2/K.z,D=K.x+w/2/K.z,H=K.y-h/2/K.z,B=K.y+h/2/K.z,i,j,q;function voit(x,y,m){return x>L-m&&x<D+m&&y>H-m&&y<B+m}
    circ(g,0,0,p.R+12,CO.R);circ(g,0,0,p.R,Q.nuance(c,k));g.fillStyle=Q.nuance(c,k+.07);for(i=Math.floor(L/70);i<D/70;i++)for(j=Math.floor(H/70);j<B/70;j++)if((i+j)%2===0&&(i*70+35)*(i*70+35)+(j*70+35)*(j*70+35)<(p.R-50)*(p.R-50))g.fillRect(i*70,j*70,70,70);
    p.f.forEach(function(f){if(!voit(f.x,f.y,12))return;var r=(3.6+Math.min(6,f.v*1.5))*(1+Math.sin(f.k*4)*.14);circ(g,f.x,f.y+1.5,r+1.5,'rgba(20,18,16,.3)');circ(g,f.x,f.y,r,f.c);circ(g,f.x-r*.3,f.y-r*.35,r*.33,'rgba(255,255,255,.75)')});
    p.or.forEach(function(o){if(!voit(o.x,o.y,20))return;circ(g,o.x,o.y+2,14,'rgba(20,18,16,.35)');circ(g,o.x,o.y,13,'#e0a800');circ(g,o.x,o.y,10,CO.Y);Q.etoile(g,o.x,o.y,7,'#fff')});
    p.roc.forEach(function(o){if(!voit(o[0],o[1],80))return;circ(g,o[0]+3,o[1]+7,o[2],'rgba(20,18,16,.35)');circ(g,o[0],o[1],o[2],'#6a6257');circ(g,o[0]-o[2]*.18,o[1]-o[2]*.2,o[2]*.7,'#857c6e');circ(g,o[0]-o[2]*.3,o[1]-o[2]*.36,o[2]*.3,'#a0978a')});
    p.mine.forEach(function(o){if(!voit(o[0],o[1],30))return;g.strokeStyle='#141210';g.lineWidth=5;g.lineCap='round';g.beginPath();for(q=0;q<8;q++){var a=q*TAU/8+p.h*.4;g.moveTo(o[0],o[1]);g.lineTo(o[0]+Math.cos(a)*21,o[1]+Math.sin(a)*21)}g.stroke();circ(g,o[0],o[1],15,'#141210');circ(g,o[0],o[1],6,Math.sin(p.h*7+o[2])>0?CO.R:'#5b1a10')});
    p.bo.forEach(function(o){if(!voit(o.x,o.y,30))return;var z=1+Math.sin(p.h*5+o.x)*.07;U.at(g,o.x,o.y,z,function(){box(g,-19,-19,38,38,10,'#141210');box(g,-16,-16,32,32,8,{a:CO.R,e:'#c98a00',f:CO.V}[o.k]);g.fillStyle='#fff';g.strokeStyle='#fff';
        if(o.k==='a'){g.lineWidth=6;g.lineCap='butt';g.beginPath();g.moveTo(-7,-9);g.lineTo(-7,1);g.arc(0,1,7,Math.PI,0,true);g.lineTo(7,-9);g.stroke()}else if(o.k==='e'){g.beginPath();g.moveTo(3,-12);g.lineTo(-7,2);g.lineTo(-1,2);g.lineTo(-3,12);g.lineTo(7,-2);g.lineTo(1,-2);g.fill()}else{g.beginPath();g.arc(0,-2,9,Math.PI,0);g.lineTo(9,10);g.lineTo(4.500,6);g.lineTo(0,10);g.lineTo(-4.500,6);g.lineTo(-9,10);g.fill();circ(g,-3,-2,2,CO.V);circ(g,3,-2,2,CO.V)}})});
    p.s.slice().sort(function(a,b){return a.m-b.m}).forEach(function(o){if(!o.ok)return;var e=o.pts.length*18+60;if(!voit(o.x,o.y,e))return;g.globalAlpha=o.ef.f>0?.45:o.safe>0?.6+.3*Math.sin(p.h*18):1;corps(g,o,K.z,p.h);var r=ray(o)*1.24;if(o.ef.a>0){g.strokeStyle='rgba(226,54,27,.6)';g.lineWidth=3;g.setLineDash([10,12]);g.lineDashOffset=p.h*40;g.beginPath();g.arc(o.x,o.y,150,0,TAU);g.stroke();g.setLineDash([])}
      if(o.pr)X.visage(g,o.pr,o.x,o.y,r,o.ef.e>0?CO.Y:Q.nuance(o.c,-.45));else{circ(g,o.x,o.y,r+2,Q.nuance(o.c,-.45));circ(g,o.x,o.y,r,o.c);[-1,1].forEach(function(z){var ex=o.x+Math.cos(o.a+z*.62)*r*.62,ey=o.y+Math.sin(o.a+z*.62)*r*.62;circ(g,ex,ey,r*.32,'#fff');circ(g,ex+Math.cos(o.a)*r*.1,ey+Math.sin(o.a)*r*.1,r*.17,'#141210')})}g.globalAlpha=1});
    T.peintFx(p,g);
    if(p.r.nuit){var rg=g.createRadialGradient(s.x,s.y,90,s.x,s.y,250);rg.addColorStop(0,'rgba(10,9,24,0)');rg.addColorStop(1,'rgba(10,9,24,.955)');g.fillStyle=rg;g.fillRect(L,H,D-L,B-H);g.globalAlpha=.55;p.f.forEach(function(f){if(voit(f.x,f.y,9)&&Math.hypot(f.x-s.x,f.y-s.y)>210)circ(g,f.x,f.y,2.6,f.c)});g.globalAlpha=1}
    if(!nu)p.s.forEach(function(o){if(o.ok&&o.n&&voit(o.x,o.y,20)&&!(p.r.nuit&&o!==s&&Math.hypot(o.x-s.x,o.y-s.y)>200)&&!(o===s&&p.s.length>1&&!p.salon&&!p.duo)){var z=1/K.z;U.at(g,o.x,o.y-ray(o)*1.3-15*z,z,function(){X.nom(g,o.n,0,0,o===s?'rgba(20,18,16,.95)':'rgba(20,18,16,.6)',13)})}});
    /* une flèche vers l'adversaire du duel, quand il est hors de l'image */
    g.restore();if(p.genre==='duel'&&!nu){var o=p.s[s.i?0:1];if(o&&o.ok&&!voit(o.x,o.y,0)&&!p.r.nuit){var an=Math.atan2(o.y-K.y,o.x-K.x),rx=w/2-34,ry=h/2-34,m=Math.min(rx/Math.abs(Math.cos(an)||.001),ry/Math.abs(Math.sin(an)||.001));g.save();g.translate(x0+w/2+Math.cos(an)*m,y0+h/2+Math.sin(an)*m);g.rotate(an);circ(g,0,0,20,'rgba(20,18,16,.8)');g.fillStyle=o.c;g.beginPath();g.moveTo(13,0);g.lineTo(-7,-10);g.lineTo(-7,10);g.fill();g.restore()}}
    /* la carte de l'arène */
    if(!nu){var mr=h>w?50:46,mx=x0+w-mr-12,my=y0+h-mr-12,f=mr/p.R0;circ(g,mx,my,mr+3,'rgba(20,18,16,.75)');circ(g,mx,my,p.R*f,'rgba(255,255,255,.13)');if(!p.r.nuit)p.s.forEach(function(o){if(o.ok&&o!==s)circ(g,mx+o.x*f,my+o.y*f,2.2,o.c)});circ(g,mx+s.x*f,my+s.y*f,4,'#fff')}}
  function peint(p,g,W,H,nu){var y=nu?0:T.HB,v=H>W,a=p.s[p.salon&&p.moi>=0?p.moi:0],L=p.L,c=null,d=null,ti=p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0,re=p.lim?Q.duree(Math.ceil(Math.max(0,p.lim-(p.ph==='finit'&&p.tf==null?p.lim:ti)))):'';
    /* celui qui est tombé regarde le meilleur */
    if(p.salon&&(!a||!a.ok&&!a.re))a=p.s.filter(function(s){return s.ok}).sort(function(a,b){return b.m-a.m})[0]||a||p.s[0];
    if(p.duo){vueS(p,g,p.s[0],0,y,v?W:W/2,v?(H-y)/2:H-y,nu);vueS(p,g,p.s[1],v?0:W/2,v?y+(H-y)/2:y,v?W:W/2,v?(H-y)/2:H-y,nu);g.fillStyle='#141210';if(v)g.fillRect(0,y+(H-y)/2-3,W,6);else g.fillRect(W/2-3,y,6,H)}else vueS(p,g,a,0,y,W,H-y,nu);
    if(nu)return;var m=Math.floor(a.m);
    if(p.genre==='duel'){d=L?{e:ti<=L.t3?3:ti<=L.t2?2:1,t:Q.duree(ti)}:'Taille '+p.but}else if(L&&L.t==='survie'){c=[re,'#3a342c'];d={e:m>=L.k3?3:m>=L.k2?2:1,t:'Taille '+m}}
    else if(L){c=[(L.t==='chasse'?a.k:m)+' / '+p.but,'#3a342c',CO.Y];d={e:ti<=L.t3?3:ti<=L.t2?2:1,t:Q.duree(ti)}}
    else if(p.salon){c=re?[re,'#3a342c']:[m,'#3a342c',CO.Y]}else if(p.genre==='reste'){c=[p.s.filter(function(s){return s.ok}).length+' en vie','#3a342c',CO.Y];d='Taille '+m}else{c=[m,'#3a342c',CO.Y];d=re||(p.rec?'Record : '+p.rec:null)}
    T.haut(p,g,W,c,d);if(!c)p.s.forEach(function(s,i){var x=W/2+(i?2:-72);box(g,x,8,70,40,9,s.c);big(g,Math.floor(s.ok?s.m:s.mx),x+35,29,26,'#fff')});
    if(a.ef&&!p.duo){var i=0;[['a','Aimant',CO.R],['e','Éclair','#c98a00'],['f','Fantôme',CO.V]].forEach(function(z){if(a.ef[z[0]]>0){box(g,12,y+12+i*34,118,28,8,'rgba(20,18,16,.8)');box(g,12,y+12+i*34,118*cl(a.ef[z[0]]/9),28,8,z[2]);lab(g,z[1],71,y+27+i*34,15,'#fff');i++}})}
    if(p.salon||p.genre==='libre'||p.genre==='temps'){var l=p.s.map(function(s){return [s.i,p.genre==='temps'&&p.R1==='k'?s.k:Math.floor(p.genre==='temps'?(p.salon?s.mx:s.m):s.m),!s.ok,s]}).filter(function(x){return !x[2]||p.salon}).sort(function(a,b){return b[1]-a[1]}),n=v?0:Math.min(6,l.length);for(i=0;i<n;i++){var s=l[i][3],yy=y+10+i*27;g.globalAlpha=l[i][2]?.5:1;box(g,W-166,yy,156,24,6,s===a?'rgba(20,18,16,.92)':'rgba(20,18,16,.62)');box(g,W-160,yy+7,10,10,3,s.c);lab(g,s.n||'Toi',W-144,yy+13,13,'#fff','left',86);big(g,l[i][1],W-16,yy+12,16,CO.Y,44,'right')}g.globalAlpha=1}}
  var WHY={bord:'Tu as touché le bord de l\'arène',roc:'Ta tête a tapé un rocher',mine:'Tu as touché une mine',tete:'Tête contre tête, le plus petit perd',corps:'Ta tête a touché le corps d\'un autre serpent',course:'Le robot a grandi plus vite que toi',temps:''};
  function annFin(p){if(p.duo)return [p.ga<0?'Égalité !':p.s[p.ga].n+' gagne !',''];if(p.genre==='libre'||p.genre==='temps')return [p.why==='temps'?'Temps écoulé !':'Éliminé !','Taille '+p.s[0].mx];return [p.ok?p.genre==='duel'||p.genre==='reste'?'Tu gagnes !':'Réussi !':'Perdu',p.ok?'':WHY[p.why]||'']}

  /* ---------- parties ---------- */
  var A,SC=X.scores({id:'snakeio',nom:'Serpents',dif:DIF,u:{m:['de taille','de taille'],minute:['de taille','de taille'],nuit:['de taille','de taille'],or:['de taille','de taille'],geant:['de taille','de taille'],etau:['de taille','de taille']}}),fi=0;
  var NOMS=['Zizou','Nala','Kenzo','Mimi','Rayan','Lou','Sacha','Inès','Bilal','Jade','Tom','Yanis','Léa','Momo','Nour','Max','Sami','Zoé','Adam','Lina'];
  function robots(n,s,o){var l=[],i,d=Math.floor(Math.random()*20);for(i=0;i<n;i++)l.push(Object.assign({bot:Math.max(.05,Math.min(1,s+(Math.random()-.5)*.25)),n:NOMS[(i+d)%20],pr:X.hasard(i),c:PAL[(i+1)%PAL.length]},o));return l}
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],moi={bot:live?null:.95,paix:q!=='niveau'||x.t!=='chasse',pr:X.moi(),c:PAL[0],n:'Toi'};
    if(q==='niveau')return x.boss?mk({genre:'duel',boss:1,but:x.nbut,R:x.R,r:x.r,regle:'Élimine-le, ou atteins la taille '+x.nbut+' avant lui'},[moi,{bot:x.s,n:x.rob,pr:X.hasard(x.w),c:PAL[1]}]):mk({genre:x.t,but:x.nbut||0,lim:x.t==='survie'?x.sec:0,R:x.R,r:x.r,regle:x.t==='chasse'?'Coupe la route aux autres pour qu\'ils touchent ton corps':REG[cleR(x.r)]},[moi].concat(robots(x.nb,x.s)));
    if(q==='menu'){var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+fi++)%WO.length];return mk({c:M.c,genre:'temps',lim:60,R:820,r:Object.assign({},M.r,{nuit:0,dim:0})},[Object.assign(moi,{m0:130})].concat(robots(8,.7,{m0:60})))}
    if(q==='mini'){if(x==='nuit')return mk({c:'#3a3472',titre:'Dans le noir',regle:REG.nuit,R:950,r:{nuit:1},rec:SC.rec(x,d)},[moi].concat(robots(D.n,D.s)));
      if(x==='or')return mk({c:'#7a3fb0',titre:'La ruée vers l\'or',regle:REG.or,genre:'temps',lim:90,R:850,r:{or:9,nf:.35},rec:SC.rec(x,d)},[moi].concat(robots(5,D.s)));
      if(x==='geant')return mk({c:'#b5562b',titre:'Le géant',regle:'Tu commences énorme, et tout le monde te cherche',R:950,r:{},rec:SC.rec(x,d)},[Object.assign(moi,{m0:300})].concat(robots(D.n+3,Math.min(1,D.s+.15))));
      return mk({c:'#a5301c',titre:'L\'étau',regle:'L\'arène rétrécit pendant 90 secondes, grandis et tiens bon',genre:'libre',lim:90,R:900,r:{dim:1},rec:SC.rec(x,d)},[moi].concat(robots(D.n-2,D.s)))}
    var c=WO[[0,1,2,3][Math.floor(Math.random()*4)]].c;
    if(x==='arene')return mk({c:c,titre:'L\'arène',regle:REG.x,R:1150,r:{bon:1},rec:SC.rec('m',d)},[moi].concat(robots(D.n+2,D.s)));
    if(x==='minute')return mk({c:c,titre:'Deux minutes',regle:'Deviens le plus grand possible, tu reviens si tu tombes',genre:'temps',lim:120,R:950,r:{bon:1},rec:SC.rec('minute',d)},[moi].concat(robots(D.n-2,D.s)));
    if(x==='bot')return mk({c:c,titre:'Le dernier en vie',regle:'L\'arène rétrécit, reste le dernier',genre:'reste',lim:0,R:900,r:{dim:1}},[moi].concat(robots(7,D.s)));
    return mk({c:c,duo:1,loc:[0,1],vues:[0,1],titre:'2 joueurs',regle:'Élimine l\'autre, ou atteins la taille 200',genre:'duel',but:200,R:650,r:{bon:1}},[{n:'Joueur 1',pr:X.moi(),c:PAL[0]},{n:'Joueur 2',pr:X.hasard(3),c:PAL[1]}])}
  function bilan(C,p,q,k){var d=A.diff(),a=p.s[0];if(p.duo)return {t:p.ga<0?'Égalité !':p.s[p.ga].n+' gagne !',h:Q.stats([[p.s[0].mx,'joueur 1'],[p.s[1].mx,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot'){var v=T.victoire(C,k,DIF[d],d,p.ok,'Serpents');return {t:p.ok?'Dernier en vie !':'Éliminé !',h:Q.stats([[a.mx,'taille'],[a.k,a.k>1?'éliminés':'éliminé'],v])+(p.ok?'':'<small>'+(WHY[p.why]||'')+'</small>'),b:'Revanche',ok:p.ok,v:p.ok}}
    if(a.mx>40)Q.gagne(Math.min(15,Math.floor(a.mx/30)),'de taille à Serpents');var b=SC.fin(C,k==='arene'?'m':k,d,a.mx,[[a.k,a.k>1?'serpents éliminés':'serpent éliminé'],[Q.duree(p.tf),'temps']],a.mx>=300);b.t='Taille '+a.mx+' !';if(WHY[p.why])b.h+='<small>'+WHY[p.why]+'</small>';return b}

  /* ---------- commandes : la souris donne la direction ; au doigt on glisse n'importe où, un deuxième doigt fonce ---------- */
  var SO=null,CL=0,DO={},AN=[null,null];
  function clav(K,a){var x=0,y=0;if(a!==1){if(K.KeyA||K.KeyQ)x--;if(K.KeyD)x++;if(K.KeyW||K.KeyZ)y--;if(K.KeyS)y++}if(a!==0){if(K.ArrowLeft)x--;if(K.ArrowRight)x++;if(K.ArrowUp)y--;if(K.ArrowDown)y++}return x||y?Math.atan2(y,x):null}
  function entree(C,p){var K=C.keys;function r(v){return v==null?null:Math.round(v*100)/100}
    if(p.duo)return [0,1].map(function(i){var a=clav(K,i),D=DO[i];if(a!=null)AN[i]=a;else if(D&&D.a!=null)AN[i]=D.a;return {a:r(AN[i]),b:(i?K.Enter||K.NumpadEnter||K.ShiftRight:K.Space||K.ShiftLeft)||D&&D.n>1?1:0}});
    var a=clav(K,2),D=DO[0];if(a!=null){AN[0]=a;SO=null}else if(D&&D.a!=null)AN[0]=D.a;else if(SO)AN[0]=Math.atan2(SO[1]-(T.HB+(C.H-T.HB)/2),SO[0]-C.W/2);return [{a:r(AN[0]),b:CL||K.Space||K.ShiftLeft||D&&D.n>1?1:0}]}
  function pointe(p,t,x,y,e,C){if(e.pointerType!=='touch'){if(t==='down')CL=1;if(t==='up')CL=0;SO=[x,y];return}
    if(t==='down'&&e.preventDefault)e.preventDefault();var v=C.H>C.W,i=p.duo?(v?y>T.HB+(C.H-T.HB)/2:x>C.W/2)?1:0:0,D,k;if(t==='down'){D=DO[i]=DO[i]||{n:0,ids:{}};D.n++;D.ids[e.pointerId]=1;if(D.n===1){D.id=e.pointerId;D.x=x;D.y=y;D.a=null}return}
    for(k in DO){D=DO[k];if(!D.ids[e.pointerId])continue;if(t==='up'){D.n--;delete D.ids[e.pointerId];if(D.n<=0)delete DO[k];else if(D.id===e.pointerId){D.id=+Object.keys(D.ids)[0];D.x=null}return}
      if(D.id!==e.pointerId)return;if(D.x==null){D.x=x;D.y=y}var dx=x-D.x,dy=y-D.y,l=Math.hypot(dx,dy);if(l>12)D.a=Math.atan2(dy,dx);if(l>55){D.x+=dx*(l-55)/l;D.y+=dy*(l-55)/l}}}
  function ic(h){return '<svg class="ic-sn" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'snakeio',nom:'Serpents',px:'srp',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,debout:[540,1000],avance:60,avanceN:60,
    cartes:[{k:'arene',n:'L\'arène',d:'Grandis le plus possible, une seule vie',ico:ic('<path class="q" d="M4 21h9a4 4 0 0 0 0-8h-1a4 4 0 0 1 0-8h15"/><circle class="p" cx="26" cy="20" r="3.500"/>')},{k:'minute',n:'Deux minutes',d:'La plus grande taille, tu reviens si tu tombes',ico:'<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true"><path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g></svg>'},{k:'bot',n:'Le dernier en vie',d:'Contre 7 robots, et l\'arène rétrécit',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Écran partagé, élimine l\'autre',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0;return {arene:SC.carte('m',d),minute:SC.carte('minute',d),bot:T.vic(C,'bot',DIF[d])}},
    titre:'Mini-jeux',minis:[{k:'nuit',n:'Dans le noir',d:'Tu ne vois qu\'autour de ta tête'},{k:'or',n:'La ruée vers l\'or',d:'Les perles dorées valent dix, et s\'enfuient'},{k:'geant',n:'Le géant',d:'Tu commences énorme, et on te chasse'},{k:'etau',n:'L\'étau',d:'L\'arène rétrécit pendant 90 secondes'}],
    rec:function(C,k){return SC.mini(k,A.diff())},
    regle:'<p>Ton serpent suit la souris. Au téléphone, glisse le doigt n\'importe où pour choisir la direction. Mange les perles pour grandir.</p><p>Ta tête est fragile : si elle touche le corps d\'un autre, c\'est perdu. Ton corps est une arme : coupe la route aux autres. Maintiens le clic, Espace ou un deuxième doigt pour foncer, mais tu maigris.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Serpents. On joue de 2 à 8 dans la même arène, avec ou sans robots.</p>',
    fait:fait,bilan:bilan,entree:entree,pointe:pointe,vide:function(){SO=null;CL=0;DO={};AN=[null,null]},
    etoiles:function(p){var L=p.L,m=p.s[0].m;return L.t==='survie'?(m>=L.k3?3:m>=L.k2?2:1):p.tf<=L.t3?3:p.tf<=L.t2?2:1},
    stats:function(p){var L=p.L,a=p.s[0];return [[a.mx,'taille'],L.t==='chasse'?[a.k+' / '+p.but,'éliminés']:[Q.duree(p.tf),'temps'],L.t==='survie'?[L.k3,'pour 3 étoiles']:[Q.duree(L.t3),'pour 3 étoiles']]},rate:function(p){return WHY[p.why]||''},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> et <kbd>Espace</kbd> · joueur 2 : les flèches et <kbd>Entrée</kbd> · au doigt, chacun sa moitié':'La souris ou le doigt dirige ta tête · clic maintenu, <kbd>Espace</kbd> ou un deuxième doigt : foncer'},
    salon:{titre:'Serpents entre potes',modes:{grand:['Le plus grand','2 minutes, la plus grande taille gagne',SV+'<path class="s a" d="M4 8h22v10h14V8h12"/><circle class="b d" cx="58" cy="26" r="4"/></svg>'],reste:['Le dernier en vie','L\'arène rétrécit, une seule vie',SV+'<circle cx="32" cy="17" r="15" fill="none" stroke="#e2361b" stroke-width="3"/><path class="s c" d="M24 20h8v-7h9"/></svg>'],
        chasse:['La chasse','2 minutes, le plus de serpents éliminés',SV+'<path class="s a" d="M4 6h24v22"/><path class="s c" d="M60 17H40"/></svg>'],or:['La ruée vers l\'or','90 secondes, les perles dorées valent dix',SV+'<circle class="b d" cx="14" cy="17" r="7"/><circle class="b" cx="34" cy="9" r="7"/><circle class="b d" cx="52" cy="23" r="7"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'b',l:'Robots',v:[[0,'Aucun'],[4,'4'],[8,'8']]}],reg:{m:'grand',N:3,b:4}},
    sm:{max:8,chef:1,fait:function(m){var M=m.R.m,p=mk({salon0:1,genre:M==='reste'?'reste':'temps',R1:M==='chasse'?'k':'',lim:M==='reste'?100:M==='or'?90:120,R:640+(m.ids.length+m.R.b)*38,r:M==='reste'?{dim:1,bon:1,g:m.g}:M==='or'?{or:8,nf:.4,g:m.g}:{bon:1,g:m.g},regle:{grand:'La plus grande taille gagne, tu reviens si tu tombes',reste:'L\'arène rétrécit, reste le dernier en vie',chasse:'Fais tomber les autres sur ton corps',or:REG.or}[M]},m.ids.map(function(i){return {id:i,n:m.noms[i],pr:X.duJoueur(i),c:Q.couleur(i)}}).concat(robots(m.R.b,.55).map(function(b,i){b.c=['#9cc72e','#b98a5a','#1fb5bd','#e65a9c'][i%4];b.n='Robot '+(i+1);return b})));p.tl=0;return p},
      propre:function(i){var a=+i.a;return {a:isFinite(a)&&i.a!=null?Math.max(-7,Math.min(7,a)):null,b:i.b?1:0}},
      photo:function(p,fin){var a=Math.round,o={R:a(p.R),t:+p.t.toFixed(2),s:p.s.map(function(s){return [a(s.x),a(s.y),a(s.a*100),a(s.m*10),s.ok,s.k,s.b?1:0,s.mx,s.safe>0?1:0,a((s.ef.a||0)*10),a((s.ef.e||0)*10),a((s.ef.f||0)*10),s.re>0?1:0]}),b:p.bo.map(function(b){return [a(b.x),a(b.y),b.k]}),o:p.or.map(function(b){return [a(b.x),a(b.y)]})};
        if(p.tl++%6===0||fin)o.f=p.f.map(function(f){return String.fromCharCode(300+a((f.x+1300)/2),300+a((f.y+1300)/2),48+Math.min(9,a(f.v*2)),48+Math.max(0,PAL.indexOf(f.c)))}).join('');return o},
      lit:function(p,x){p.R=x.R;if(Math.abs(p.t-x.t)>.4)p.t=x.t;x.s.forEach(function(q,i){var s=p.s[i];if(!s)return;if(s.ok&&!q[4]){T.eclats(p,s.x,s.y,s.c,18,260);if(i===p.moi)T.secoue(p,9)}if(!s.ok&&q[4]||Math.hypot(s.x-q[0],s.y-q[1])>240){s.x=q[0];s.y=q[1];s.a=q[2]/100;s.pts=[];for(var j=0;j<12;j++)s.pts.push([s.x-Math.cos(s.a)*j*7,s.y-Math.sin(s.a)*j*7])}
          s.tx=q[0];s.ty=q[1];s.tt=0;if(i!==p.moi)s.ta=q[2]/100;s.m=q[3]/10;s.ok=q[4];s.k=q[5];s.b=q[6];s.mx=q[7];s.safe=q[8];s.ef={a:q[9]/10,e:q[10]/10,f:q[11]/10};s.re=q[12]});p.bo=x.b.map(function(b){return {x:b[0],y:b[1],k:b[2]}});p.or=x.o.map(function(b){return {x:b[0],y:b[1]}});
        if(x.f){p.f=[];for(var j=0;j+3<x.f.length;j+=4)p.f.push({x:(x.f.charCodeAt(j)-300)*2-1300,y:(x.f.charCodeAt(j+1)-300)*2-1300,v:(x.f.charCodeAt(j+2)-48)/2,c:PAL[x.f.charCodeAt(j+3)-48]||PAL[0],k:j})}},
      lisse:function(p,dt){p.f.forEach(function(f){f.k+=dt});p.s.forEach(function(s,i){if(!s.ok||s.tx==null)return;var I=p.inp[i],v=(s.b&&(s.m>13||s.ef.e>0)?325:178)*dt;if(i===p.moi&&I){if(I.a!=null)s.ta=I.a;s.b=I.b}s.tx+=Math.cos(s.a)*v;s.ty+=Math.sin(s.a)*v;avance(p,s,dt);var k=Math.min(1,dt*(i===p.moi?3:9));s.x+=(s.tx-s.x)*k;s.y+=(s.ty-s.y)*k;
          var r=ray(s)+7;for(var j=p.f.length-1;j>=0;j--){var f=p.f[j];if(Math.abs(f.x-s.x)<r&&Math.abs(f.y-s.y)<r)p.f.splice(j,1)}})},
      part:function(p,i){var s=p.s[i];s.bot=.5;s.n='Robot';s.parti=1},
      classe:function(p){var l=p.s.filter(function(s){return s.id}),k=p.R1==='k'?'k':'mx',q;
        if(p.genre==='reste'){var o=p.s.filter(function(s){return s.ok}).sort(function(a,b){return b.m-a.m}).map(function(s){return s.i}).concat(p.ordre||[]).filter(function(v,i,a){return a.indexOf(v)===i});l.sort(function(a,b){return o.indexOf(a.i)-o.indexOf(b.i)});return T.points(l.map(function(s){return s.id}))}
        l.sort(function(a,b){return b[k]-a[k]});q=T.points(l.map(function(s){return s.id}));l.forEach(function(s,i){if(i&&s[k]===l[i-1][k])q[i].pt=q[i-1].pt;if(!s[k])q[i].pt=0});return q}}});
  if(PP.pouv)PP.pouv.act('snakeio',{grand:function(){var p=PP.snakeio.etat();if(!p||p.ph!=='jeu'||p.salon||!p.s[0].ok)return 'Lance d\'abord une partie en solo';p.s[0].m+=200}});
})();

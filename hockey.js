/* Pixel Pause — Air Hockey (refait le 31/12/2026). Déroulé, terrain, menu et salon : terrain.js et grilles.js.
   Le terrain fait 960 × 484. Une partie p = {pal : palets, m : maillets (eq 0 à gauche, 1 à droite), sc : buts}. r = les règles :
     n buts pour gagner, pal nombre de palets, plots, mob (plots qui bougent), glace (ça file), fant (palet caché au milieu), but [gauche, droite] demi-hauteur, mur (un volet devant chaque but),
     petit (petits maillets), bonus. mot : 'match', 'tirs' (marque face au gardien) ou 'mur' (arrête les palets du canon).
   En salon le chef fait tourner la partie ; chez les autres, leur maillet suit leur souris tout de suite. */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,net=PP.net,PM=12,W=960,H=484,RM=33,RP=19,BD=14,RC=58,GB=100,EQ=['#e2361b','#2f7fe0'];
  var DIF=T.dif([{t:'Le robot est lent et vise mal',v:300,s:.15},{t:'Le robot défend bien et attaque un peu',v:470,s:.45},{t:'Le robot est rapide et attaque souvent',v:650,s:.72},{t:'Le robot lit les rebonds et frappe fort',v:860,s:1}]);
  var WO=[{n:'La patinoire',c:'#2b6fb8',s:'ville',t:'Envoie le palet dans le but d\'en face',r:{}},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : des plots font rebondir le palet',r:{plots:3}},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : deux palets en même temps',r:{pal:2}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : un volet passe devant les buts',r:{mur:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : le palet ne ralentit plus',r:{glace:1}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : les plots bougent',r:{plots:3,mob:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : le palet disparaît au milieu',r:{fant:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : des bonus à toucher avec le palet',r:{bonus:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : ton but est plus grand que le sien',r:{but:[135,78]}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Toutes les tables, contre les plus forts',r:null}],NB=WO.length*PM;
  var FIN=[{plots:4,mob:1},{pal:2,glace:1},{fant:1,plots:3},{mur:1,pal:2},{bonus:1,glace:1},{but:[130,76],plots:2}];
  function cleR(r){return r.fant?'fant':r.pal>1?'pal':r.mur?'mur':r.mob?'mob':r.plots?'plots':r.bonus?'bonus':r.but?'but':r.glace?'glace':'x'}
  var REG={x:'Marque dans le but d\'en face, et garde le tien',plots:'Les plots font rebondir le palet, sers-t\'en',pal:'Deux palets en même temps, garde un œil sur les deux',mur:'Un volet passe devant chaque but, vise à côté',glace:'Le palet ne ralentit presque plus',mob:'Les plots bougent, fais attention aux rebonds',fant:'Le palet disparaît au milieu de la table',bonus:'Touche les bonus avec le palet, ils sont pour toi',but:'Ton but est plus grand que celui du robot'},
    NOM={x:'Un match',plots:'Les plots',pal:'Deux palets',mur:'Le volet',glace:'Glace rapide',mob:'Les plots qui bougent',fant:'Palet fantôme',bonus:'Les bonus',but:'Grand but'};

  /* ---------- niveaux ---------- */
  /* un monde : 6 matchs, 2 séances de tirs, 2 fois le gardien, et les duels 6 et 12 */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=M.r?Object.assign({},M.r):Object.assign({},FIN[i%6]);
    if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);L.r=r;L.bot={v:260+d*480,s:.05+d*.85};
    if(i===2||i===9){L.t='tirs';L.nb=4+Math.round(d*3)+(i>5?1:0);L.lim=75;L.t3=Math.round(L.nb*(4.4+d*1));L.t2=Math.min(68,Math.round(L.t3*1.45));L.n='Tirs au but';L.but='Marque '+L.nb+' buts en '+Q.duree(L.lim);L.e=['Réussis la séance','Finis en '+Q.duree(L.t2)+' au plus','Finis en '+Q.duree(L.t3)+' au plus'];L.bot.s=Math.min(.55,L.bot.s*.65);return L}
    if(i===4||i===8){L.t='mur';L.nb=9+Math.round(d*13)+(i>5?2:0);L.vit=330+d*400;L.n='Le gardien';L.but='Arrête '+L.nb+' palets';L.e=['Tiens jusqu\'au bout','Laisse passer un palet au plus','Ne laisse rien passer'];return L}
    L.t='match';if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];r.n=i===11?5:4;L.bot.v+=70;L.bot.s=Math.min(1,L.bot.s+.1);L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob}else{r.n=3;L.n=NOM[cleR(r)]}
    L.but='Le premier à '+r.n+' buts';var b=r.pal>1||r.but||r.n>3?1:0;L.k3=b;L.k2=b+1;L.e=['Gagne le match','Prends '+L.k2+' but'+(L.k2>1?'s':'')+' au plus',b?'Prends un but au plus':'Ne prends aucun but'];return L}

  /* ---------- une partie ---------- */
  function mail(eq,x,y,o){return Object.assign({eq:eq,x:x,y:y,px:x,py:y,vx:0,vy:0,r:RM,t:0},o)}
  function mk(o){var p=T.partie(Object.assign({mot:'match',r:{},sc:[0,0],pal:[],m:[],plots:[],bo:[],wt:.5,vies:3,nb:0,ti:1},o)),r=p.r,i;
    p.buts=[(r.but||[GB,GB])[0],(r.but||[GB,GB])[1]];
    if(!p.m.length){p.m=[mail(0,150,H/2)];if(p.mot!=='mur')p.m.push(mail(1,W-150,H/2,{bot:p.bot}))}
    if(r.petit)p.m.forEach(function(m){m.r=25});
    if(r.plots)[[.5,.5],[.5,.2],[.5,.8],[.36,.35]].slice(0,r.plots).forEach(function(q,k){if(k===3){p.plots.push({x:W*.36,y:H*.5,r:20},{x:W*.64,y:H*.5,r:20});return}p.plots.push({x:W*q[0],y:H*q[1],r:22,y0:H*q[1],k:k})});
    if(p.mot!=='mur')engage(p,0);p.sim=function(dt){sim(p,dt)};p.peint=function(g,LW,LH,nu){peint(p,g,LW,LH,nu)};p.annonceFin=function(){return annFin(p)};p.apres=function(dt){p.pal.forEach(function(q){q.tr=[]})};return p}
  function engage(p,srv){var n=p.r.pal||1;p.pal=[];for(var i=0;i<n;i++)p.pal.push(neuf(p.mot==='tirs'?230:n>1?(i?W/2+130:W/2-130):W/2+(srv===1?-130:srv===2?130:0),n>1?H/2+(i?-70:70):H/2+(p.plots.length&&!srv&&p.mot!=='tirs'?90:0)));p.wt=p.live?.7:.3}
  function neuf(x,y){return {x:x,y:y,vx:0,vy:0,tr:[],im:0,cd:0}}
  /* les coins sont arrondis : le palet y rebondit au lieu de s'y coincer */
  function coin(o,r,b){if(!((o.x<BD+RC||o.x>W-BD-RC)&&(o.y<BD+RC||o.y>H-BD-RC)))return false;var cx=o.x<W/2?BD+RC:W-BD-RC,cy=o.y<H/2?BD+RC:H-BD-RC,dx=o.x-cx,dy=o.y-cy,d=Math.hypot(dx,dy),mx=RC-r;
    if(d>mx&&d>0){var nx=dx/d,ny=dy/d;o.x=cx+nx*mx;o.y=cy+ny*mx;if(b){var v=o.vx*nx+o.vy*ny;if(v>0){o.vx-=1.92*v*nx;o.vy-=1.92*v*ny}}return true}return false}
  function volet(p,s){return p.r.mur?H/2+Math.sin(p.h*1.5+s*2)*p.buts[s]*.8:null}
  function serre(p,P){var ox=P.x,oy=P.y;P.y=Math.max(RP+BD,Math.min(H-RP-BD,P.y));if(P.x<RP+BD&&Math.abs(P.y-H/2)>=p.buts[0])P.x=RP+BD;if(P.x>W-RP-BD&&Math.abs(P.y-H/2)>=p.buts[1])P.x=W-RP-BD;coin(P,RP,false);return Math.hypot(P.x-ox,P.y-oy)>.3}
  function borne(m){var g=m.eq?W/2+m.r:m.r+BD,d=m.eq?W-m.r-BD:W/2-m.r;m.x=Math.max(g,Math.min(d,m.x));m.y=Math.max(m.r+BD,Math.min(H-m.r-BD,m.y));coin(m,m.r,false)}
  /* la commande d'un joueur : i = {x, y} visés à la souris ou au doigt, ou {dx, dy} au clavier */
  function mene(m,i,dt){if(!i)return;if(i.dx||i.dy){var l=Math.hypot(i.dx,i.dy);m.x+=i.dx/l*690*dt;m.y+=i.dy/l*690*dt}else if(i.x!=null){var dx=i.x-m.x,dy=i.y-m.y,k=Math.min(1,dt*20),d=Math.hypot(dx,dy)*k,mx=2600*dt;if(d>mx)k*=mx/d;m.x+=dx*k;m.y+=dy*k}}
  /* le robot : il joue toujours comme s'il était à gauche, on retourne la table pour lui */
  function robot(p,m,dt){var B=m.bot,s=m.eq,X=function(x){return s?W-x:x},mx=X(m.x),b=null,bv=1e9,i;p.pal.forEach(function(q){var x=X(q.x),v=s?-q.vx:q.vx,a=x-(v<0?-v*.5:v*.15);if(a<bv){bv=a;b=q}});
    m.er=(m.er||0)-dt;if(m.er<=0){m.er=.35+Math.random()*.5;m.ey=(Math.random()-.5)*2;m.vi=(Math.random()-.5)*2;m.bd=Math.random()<.35?Math.random()<.5?-1:1:0;m.go=Math.random()<.35+B.s*.6}
    var tx=96,ty=H/2,v=B.v,lent;if(b){var x=X(b.x),y=b.y,vx=s?-b.vx:b.vx,flou=(1.3-B.s)*95*m.ey;
      if(vx<-60){/* où passera le palet devant mon but, avec les rebonds si le robot est fort */var t=(x-110)/-vx,yy=y+b.vy*t,lo=RP+BD,hi=H-RP-BD;if(B.s>.4)for(i=0;i<4;i++){if(yy<lo)yy=2*lo-yy;if(yy>hi)yy=2*hi-yy}ty=t>0?yy:y}else ty=H/2+(y-H/2)*.45;
      v*=.36+.3*B.s;ty=Math.max(H/2-p.buts[s]-14,Math.min(H/2+p.buts[s]+14,ty))+flou*.6;
      if(p.mot==='tirs'&&s){/* le gardien va et vient, et suit un peu le palet s'il est fort */tx=62;ty=H/2+Math.sin(p.h*(1.1+B.s*1.1))*p.buts[1]*.95*(1-B.s*.45)+(ty-H/2)*B.s*.5;v=130+B.s*190}
      else if((lent=Math.hypot(b.vx,b.vy)<170,x<W/2+(m.go||lent?30:-60)&&vx>-520)){v=B.v;
        /* on vise un coin du but (ou une bande, si le robot est fort), on se place derrière le palet, puis on frappe */
        var by=H/2+m.vi*(p.buts[1-s]*.75+(1-B.s)*130);if(m.bd&&B.s>.5)by=m.bd<0?2*(RP+BD)-by:2*(H-RP-BD)-by;x+=vx*.05;y+=b.vy*.05;
        var ux=W-x,uy=by-y,un=Math.hypot(ux,uy)||1,rx=x-mx,ry=y-m.y,al,la;ux/=un;uy/=un;al=rx*ux+ry*uy;la=Math.abs(rx*uy-ry*ux);
        if(al>8&&(la<13||(m.at=(m.at||0)+dt)>.55)){tx=x+ux*46;ty=y+uy*46;if(la>13&&al<60)m.at=Math.min(m.at,.75);if(m.at>.9)m.at=0;v*=.8+B.s*.2;if(!m.go&&!lent)tx=Math.min(tx,260)}
        else{tx=Math.max(BD+RM,x-ux*70);ty=y-uy*70;if(mx>x-10&&Math.abs(y-m.y)<52)ty=y+(m.y>y?60:-60);v*=1.1}}else m.at=0}
    if(m.bon>0)v*=1.15;tx=X(tx);var dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy),q=Math.min(d,v*dt);if(d>1){m.x+=dx/d*q;m.y+=dy/d*q}}
  function choc(p,q,m,mv){var dx=q.x-m.x,dy=q.y-m.y,d=Math.hypot(dx,dy),md=m.r+RP;if(d>=md)return;if(d<=0){dx=m.x<W/2?1:-1;dy=0;d=1}var nx=dx/d,ny=dy/d;q.x=m.x+nx*md;q.y=m.y+ny*md;var vx=m.vx||0,vy=m.vy||0,rv=(q.vx-vx)*nx+(q.vy-vy)*ny;
    if(rv<0){q.vx-=1.88*rv*nx;q.vy-=1.88*rv*ny;q.par=m;if(q.cd<=0){T.bruit(p,'choc');q.cd=.1;T.eclats(p,q.x-nx*RP,q.y-ny*RP,mv?EQ[m.eq]:'#fff',5,200)}}
    /* palet écrasé contre une bande : le maillet recule et le palet file vers le centre */
    if(mv&&serre(p,q)){m.x=q.x-nx*md;m.y=q.y-ny*md;var tx=-ny,ty=nx;if(tx*(W/2-q.x)+ty*(H/2-q.y)<0){tx=-tx;ty=-ty}var ps=Math.max(320,Math.hypot(vx,vy)*.6);q.vx=tx*ps+(W/2-q.x>0?40:-40);q.vy=ty*ps+(H/2-q.y>0?40:-40)}}
  function sim(p,dt){var i,k,n=Math.max(1,Math.ceil(dt/.006)),h=dt/n,r=p.r;
    p.m.forEach(function(m,k){m.px=m.x;m.py=m.y;if(m.bot)robot(p,m,dt);else mene(m,p.inp[k],dt);if(m.bon>0&&(m.bon-=dt)<=0)m.r=r.petit?25:RM;borne(m);m.vx=(m.x-m.px)/Math.max(dt,.001);m.vy=(m.y-m.py)/Math.max(dt,.001)});
    /* deux maillets de la même équipe ne se marchent pas dessus */
    for(i=0;i<p.m.length;i++)for(k=i+1;k<p.m.length;k++){var a=p.m[i],b=p.m[k];if(a.eq===b.eq){var dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=a.r+b.r-d;if(o>0){a.x-=dx/d*o/2;a.y-=dy/d*o/2;b.x+=dx/d*o/2;b.y+=dy/d*o/2;borne(a);borne(b)}}}
    if(r.mob)p.plots.forEach(function(q,k){var y=q.y;q.y=H/2+Math.sin(p.h*(.8+k*.25)+k*2.1)*150;q.x=W/2+(k-1)*150;q.vy=(q.y-y)/Math.max(dt,.001)});
    if(p.lim&&p.t>=p.lim){T.fini(p,p.mini?true:false,'temps');return}
    if(p.wt>0){p.wt-=dt;if(p.mot!=='mur')return}
    if(p.mot==='mur')canon(p,dt);if(r.bonus)bonus(p,dt);
    for(var s=0;s<n;s++)for(i=p.pal.length-1;i>=0;i--){var q=p.pal[i];q.x+=q.vx*h;q.y+=q.vy*h;q.cd-=h;var b0=false;
      if(q.y<RP+BD){q.y=RP+BD;q.vy=Math.abs(q.vy)*.93;b0=1}if(q.y>H-RP-BD){q.y=H-RP-BD;q.vy=-Math.abs(q.vy)*.93;b0=1}
      var c=q.x<W/2?0:1,vo=volet(p,c),dans=Math.abs(q.y-H/2)<p.buts[c]-4&&!(vo!=null&&Math.abs(q.y-vo)<34+RP*.6);
      if(q.x<RP+BD&&!dans&&q.x>-4){q.x=RP+BD;q.vx=Math.abs(q.vx)*.93;b0=1}if(q.x>W-RP-BD&&!dans&&q.x<W+4){q.x=W-RP-BD;q.vx=-Math.abs(q.vx)*.93;b0=1}
      if(coin(q,RP,true))b0=1;if(b0&&q.cd<=0&&Math.hypot(q.vx,q.vy)>90){T.bruit(p,'bande');q.cd=.07}
      if(q.x<-RP||q.x>W+RP){sorti(p,q,i);if(p.ph!=='jeu'||p.wt>0)return;continue}
      p.plots.forEach(function(o){choc(p,q,o,0)});p.m.forEach(function(m){choc(p,q,m,1)})}
    if(p.pal.length>1&&p.mot==='match'){var A=p.pal[0],B=p.pal[1],ex=B.x-A.x,ey=B.y-A.y,e=Math.hypot(ex,ey)||1;if(e<RP*2){ex/=e;ey/=e;var rv=(B.vx-A.vx)*ex+(B.vy-A.vy)*ey,ov=RP-e/2;A.x-=ex*ov;A.y-=ey*ov;B.x+=ex*ov;B.y+=ey*ov;if(rv<0){A.vx+=rv*ex;A.vy+=rv*ey;B.vx-=rv*ex;B.vy-=rv*ey}}}
    p.pal.forEach(function(q){var f=Math.pow(r.glace?.93:.6,dt),v;q.vx*=f;q.vy*=f;v=Math.hypot(q.vx,q.vy);var mx=r.glace?1250:1400;if(v>mx){q.vx*=mx/v;q.vy*=mx/v}
      /* palet immobile trop longtemps : la table le renvoie vers le centre */
      if(p.mot==='tirs'&&q.x>W/2-10&&Math.abs(q.vx)<150){q.vx=-300;q.vy=(H/2-q.y)*.6}q.im=v<35?q.im+dt:0;if(q.im>2){var cd=Math.hypot(W/2-q.x,H/2-q.y)||1,z=p.mot==='tirs'?-1:1;q.vx+=(W/2-q.x)/cd*200*(z<0&&q.x<W/2?.1:1)+(Math.random()-.5)*80;q.vy+=(H/2-q.y)/cd*200+(Math.random()-.5)*80;q.im=0}
      q.tr.push([q.x,q.y]);if(q.tr.length>9)q.tr.shift()})}
  function sorti(p,q,i){var c=q.x<W/2?1:0;
    if(p.mot==='mur'){p.pal.splice(i,1);if(c===1){p.vies--;T.bruit(p,'non');T.secoue(p,8);T.eclats(p,14,q.y,EQ[0],20,360);if(p.vies<=0)T.fini(p,false,'vies')}return}
    T.eclats(p,q.x<0?16:W-16,q.y,EQ[c],34,460);T.secoue(p,9);
    if(p.mot==='tirs'){if(c===0){p.nb++;T.bruit(p,'but');T.dit(p,'But !',CO.Y);if(p.but&&p.nb>=p.but){T.fini(p,true);return}}else T.bruit(p,'non');engage(p,0);p.wt=.35;return}
    p.sc[c]++;T.bruit(p,c===(p.moiEq||0)||p.duo?'but':'non');T.dit(p,'But !',c?'#7db8ff':'#ff8a6a');if(p.sc[c]>=p.r.n){T.fini(p,p.duo||p.salon?true:c===0,'buts');return}
    if((p.r.pal||1)>1){p.pal.splice(i,1);p.pal.push(neuf(c?W/2-120:W/2+120,H/2+(Math.random()-.5)*200))}else engage(p,c===0?2:1)}
  /* le canon du gardien : il tire vers ton but, de plus en plus vite */
  function canon(p,dt){p.ti-=dt;var k=p.tires||0;if(p.ti<=0&&(!p.but||k<p.but)){p.tires=k+1;var y0=H/2+Math.sin(k*2.4)*150,yb=H/2+(Math.random()-.5)*p.buts[0]*1.7,v=Math.min(1050,p.vit*(p.but?1:1+k*.022)),reb=p.dur>.3&&Math.random()<p.dur*.6;if(reb)yb=yb<H/2?-(yb-2*(RP+BD)):2*(H-RP-BD)-yb;var dx=-(W-40),dy=yb-y0,l=Math.hypot(dx,dy),q=neuf(W-50,y0);q.vx=dx/l*v;q.vy=dy/l*v;q.nv=1;p.pal.push(q);p.cy=y0;p.flash=.15;p.ti=Math.max(.5,(p.but?1.35-p.dur*.55:1.35-k*.014));T.bruit(p,'tir')}
    p.flash=Math.max(0,(p.flash||0)-dt);p.cy=(p.cy==null?H/2:p.cy);
    for(var i=p.pal.length-1;i>=0;i--){var q=p.pal[i];q.nv+=dt;if(q.par&&(q.vx>0&&q.x>210||q.nv>5)){p.pal.splice(i,1);p.nb++;T.eclats(p,q.x,q.y,CO.Y,12,220);T.bruit(p,'mange');if(p.but&&p.nb+(3-p.vies)>=p.but&&!p.pal.length){T.fini(p,true);return}}else if(!q.par&&q.nv>6){p.pal.splice(i,1)}}
    if(p.but&&p.tires>=p.but&&!p.pal.length&&p.ph==='jeu')T.fini(p,true)}
  function bonus(p,dt){p.tb=(p.tb==null?3:p.tb)-dt;if(p.tb<=0&&p.bo.length<2){p.tb=6;p.bo.push({x:W/2+(Math.random()-.5)*340,y:80+Math.random()*(H-160),k:Math.floor(Math.random()*3),t:9})}
    p.bo=p.bo.filter(function(b){b.t-=dt;if(b.t<0)return false;var q=p.pal.filter(function(q){return q.par&&q.par.eq!=null&&Math.hypot(q.x-b.x,q.y-b.y)<44})[0];if(!q)return true;var eq=q.par.eq;T.bruit(p,'bonus');T.eclats(p,b.x,b.y,CO.Y,14,220);T.dit(p,['Grand maillet','Petit but','Super tir'][b.k],EQ[eq]==='#2f7fe0'?'#7db8ff':'#ff8a6a');
      if(b.k===0)p.m.forEach(function(m){if(m.eq===eq){m.r=48;m.bon=8}});if(b.k===1){p.buts[eq]=46;p['tp'+eq]=8}if(b.k===2){var s=eq?-1:1,l=Math.hypot(W/2+s*W/2-q.x,H/2-q.y)||1;q.vx=(W/2+s*W/2-q.x)/l*1200;q.vy=(H/2-q.y)/l*1200}return false});
    [0,1].forEach(function(e){if(p['tp'+e]>0&&(p['tp'+e]-=dt)<=0)p.buts[e]=(p.r.but||[GB,GB])[e]})}

  /* ---------- dessin ---------- */
  function table(g,p){var c=p.c,i;g.fillStyle=Q.nuance(c,-.5);g.fillRect(-60,-60,W+120,H+120);box(g,2,2,W-4,H-4,RC+10,Q.nuance(c,-.15));box(g,BD,BD,W-2*BD,H-2*BD,RC,p.r.fant?'#dfe0f2':'#f4f8f9');
    g.save();U.box(g,BD,BD,W-2*BD,H-2*BD,RC,'rgba(255,255,255,0)');g.clip();g.fillStyle='rgba(226,54,27,.07)';g.fillRect(0,0,W/2,H);g.fillStyle='rgba(47,127,224,.09)';g.fillRect(W/2,0,W/2,H);
    g.fillStyle='rgba(20,18,16,.07)';for(i=0;i<171;i++)g.fillRect(38+(i%19)*49,40+Math.floor(i/19)*50,3,3);
    g.globalAlpha=.55;ring(g,0,H/2,p.buts[0]+34,EQ[0],5);ring(g,W,H/2,p.buts[1]+34,EQ[1],5);g.fillStyle=Q.nuance(c,.25);g.fillRect(W/2-3,0,6,H);ring(g,W/2,H/2,72,Q.nuance(c,.25),6);circ(g,W/2,H/2,9,Q.nuance(c,.25));g.globalAlpha=1;g.restore();
    [0,1].forEach(function(s){var h=p.buts[s],x=s?W-BD:0;g.fillStyle='#141210';g.fillRect(s?W-BD:-30,H/2-h,BD+30,h*2);box(g,s?W-BD-2:0,H/2-h-8,BD+2,10,3,EQ[s]);box(g,s?W-BD-2:0,H/2+h-2,BD+2,10,3,EQ[s]);var v=volet(p,s);if(v!=null)box(g,s?W-BD-6:-2,v-34,BD+8,68,5,CO.Y)})}
  function maillet(g,m,c,v,nom){circ(g,m.x+3,m.y+6,m.r,'rgba(20,18,16,.2)');circ(g,m.x,m.y,m.r,Q.nuance(c,-.3));circ(g,m.x,m.y-2,m.r-3,c);circ(g,m.x,m.y-2,m.r*.55,Q.nuance(c,-.22));circ(g,m.x,m.y-4,m.r*.45,Q.nuance(c,.3));if(nom)T.droit(g,v,m.x+(v?-(m.r+13):0),m.y-(v?0:m.r+13),function(g){g.font='700 15px "Inter Tight", system-ui, sans-serif';var w=g.measureText(nom).width+14;box(g,-w/2,-11,w,22,6,'rgba(20,18,16,.8)');lab(g,nom,0,1,15,'#fff')})}
  function peint(p,g,LW,LH,nu){g.fillStyle=Q.nuance(p.c,-.5);g.fillRect(0,0,LW,LH);
    T.vue(g,LW,LH,nu,function(g,v){table(g,p);
      p.bo.forEach(function(b){var z=1+Math.sin(p.h*5+b.x)*.06;g.globalAlpha=b.t<2?.4+.6*Math.abs(Math.sin(p.h*8)):1;circ(g,b.x,b.y,27*z,'#141210');circ(g,b.x,b.y,23*z,[CO.G,CO.B,CO.R][b.k]);T.droit(g,v,b.x,b.y,function(g){g.fillStyle='#fff';if(b.k===0){circ(g,0,0,12,'#fff');circ(g,0,0,5,CO.G)}else if(b.k===1){g.fillRect(-12,-11,5,22);g.fillRect(7,-11,5,22);g.fillRect(-4,-3,8,6)}else{g.beginPath();g.moveTo(4,-14);g.lineTo(-9,3);g.lineTo(-1,3);g.lineTo(-4,14);g.lineTo(9,-3);g.lineTo(1,-3);g.fill()}});g.globalAlpha=1});
      if(p.mot==='mur'){var cy=p.cy==null?H/2:p.cy;box(g,W-78,cy-28,60,56,10,'#141210');box(g,W-104,cy-14,36,28,5,'#3a342c');if(p.flash>0)circ(g,W-112,cy,20*p.flash/.15,CO.Y)}
      p.plots.forEach(function(q){circ(g,q.x+2,q.y+5,q.r,'rgba(20,18,16,.18)');circ(g,q.x,q.y,q.r,'#e0a800');circ(g,q.x,q.y-2,q.r-6,CO.Y);circ(g,q.x,q.y-2,6,'#e0a800')});
      p.pal.forEach(function(q){var a=p.r.fant?cl((Math.abs(q.x-W/2)-95)/70):1,vi=Math.hypot(q.vx,q.vy);if(a<=0)return;if(vi>330)q.tr.forEach(function(t,i){g.globalAlpha=a*(.02+i*.022);circ(g,t[0],t[1],RP*(.5+i*.055),'#141210')});g.globalAlpha=a;circ(g,q.x+2,q.y+5,RP,'rgba(20,18,16,.2)');circ(g,q.x,q.y,RP,'#141210');ring(g,q.x,q.y,RP-6,q.par&&q.par.eq!=null&&p.r.bonus?EQ[q.par.eq]:'#5b544a',3);g.globalAlpha=1});
      p.m.forEach(function(m,i){maillet(g,m,p.salon&&p.m.length>2?Q.nuance(EQ[m.eq],m.no?.28:0):EQ[m.eq],v,p.salon&&!nu?(m.n||'Robot'):'')});T.peintFx(p,g)});
    if(nu)return;var c,d;
    if(p.mot==='match'){c=null;d=p.L?{e:p.sc[1]<=p.L.k3?3:p.sc[1]<=p.L.k2?2:1}:p.duo?'':'Premier à '+p.r.n}else if(p.mot==='tirs'){c=[p.nb+(p.but?' / '+p.but:''),'#3a342c',CO.Y];d=Q.duree(Math.ceil(Math.max(0,p.lim-(p.ph==='jeu'?p.t:0))))}else{c=[p.nb+(p.but?' / '+p.but:''),'#3a342c',CO.Y];d={v:p.vies,sur:3}}
    T.haut(p,g,LW,c,d);if(p.mot==='match'){var x=LW/2,z=30;box(g,x-62,8,60,40,9,EQ[0]);box(g,x+2,8,60,40,9,EQ[1]);big(g,p.sc[0],x-32,29,z,'#fff');big(g,p.sc[1],x+32,29,z,'#fff')}}
  function annFin(p){if(p.mot!=='match')return [p.why==='temps'&&p.mini?'Temps écoulé !':p.ok?'Réussi !':'Perdu',p.mot==='tirs'?p.nb+' but'+(p.nb>1?'s':''):p.nb+' arrêt'+(p.nb>1?'s':'')];var g=p.sc[0]>p.sc[1]?0:1;return [p.duo?(g?'Bleu':'Rouge')+' gagne !':p.ok?'Tu gagnes !':(p.nom||'Le robot')+' gagne !',p.sc[0]+' – '+p.sc[1]]}

  /* ---------- parties ---------- */
  var A,film={},MI={pal:{pal:2},fant:{fant:1}};
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],R,B={v:D.v,s:D.s},demo=live?null:{v:560,s:.7};
    function moi(p){if(demo)p.m[0].bot=demo;return p}
    if(q==='niveau'){if(x.t==='tirs')return moi(mk({mot:'tirs',r:Object.assign({},x.r,{pal:1,bonus:0,but:0}),bot:x.bot,but:x.nb,lim:x.lim,regle:'Marque '+x.nb+' buts en '+Q.duree(x.lim)}));if(x.t==='mur')return moi(mk({mot:'mur',r:{glace:x.r.glace,fant:x.r.fant},but:x.nb,vit:x.vit,dur:x.d,regle:'Empêche les palets d\'entrer, tu as 3 vies'}));return moi(mk({r:x.r,bot:x.bot,nom:x.boss?x.rob:'Le robot',regle:REG[cleR(x.r)]}))}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];return moi(mk({c:M.c,r:Object.assign({n:9},M.r&&M.r.fant?{}:M.r),bot:{v:520,s:.65}}))}
    if(q==='mini'){if(x==='tirs')return moi(mk({mot:'tirs',mini:1,c:'#2c8f56',titre:'Tirs au but',regle:'Marque un maximum de buts en une minute',bot:{v:D.v,s:D.s*.85},lim:60,rec:rec('tirs',d)}));if(x==='mur')return moi(mk({mot:'mur',mini:1,c:'#b8690c',titre:'Le gardien',regle:'Arrête un maximum de palets, tu as 3 vies',vit:[330,430,540,650][d],dur:[.1,.4,.7,1][d],rec:rec('mur',d)}));return moi(mk({c:x==='pal'?'#1c7f96':'#3a3472',titre:x==='pal'?'Deux palets':'Palet fantôme',r:Object.assign({n:5},MI[x]),bot:B,nom:Q.BOT[d],regle:REG[x]}))}
    var c=WO[Math.floor(Math.random()*6)].c;
    if(x==='duo')return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Le premier à 7 buts gagne',r:{n:7},m:[mail(0,150,H/2),mail(1,W-150,H/2)]});
    if(x==='plots')return mk({c:'#2c8f56',titre:'Les plots',regle:REG.mob,r:{n:7,plots:3,mob:1},bot:B,nom:Q.BOT[d]});
    if(x==='bonus')return mk({c:'#7a3fb0',titre:'Avec bonus',regle:REG.bonus,r:{n:7,bonus:1},bot:B,nom:Q.BOT[d]});
    return mk({c:c,titre:'Contre '+Q.BOT[d],regle:'Le premier à 7 buts gagne',r:{n:7},bot:B,nom:Q.BOT[d]})}
  function cle(k,d){return k+(d?'-'+DIF[d].id:'')}
  function rec(k,d){var b=PP.store('ag-hockey-'+cle(k,d));return b?b+(k==='tirs'?' but':' arrêt')+(b>1?'s':''):''}
  function bilan(C,p,q,k){var d=A.diff();if(p.duo){var g=p.sc[0]>p.sc[1];return {t:(g?'Rouge':'Bleu')+' gagne !',h:Q.stats([[p.sc[0],'rouge'],[p.sc[1],'bleu']]),b:'Revanche',ok:true}}
    if(p.mot!=='match'){var nb=p.nb>0&&C.best(cle(k,d),p.nb);if(nb)Q.gagne(2+d*2,'record à Air Hockey');return {t:p.nb+(k==='tirs'?' but':' arrêt')+(p.nb>1?'s':'')+' !',h:Q.record(nb,rec(k,d)||'—'),ok:!!nb,v:p.nb>=10}}
    var v=T.victoire(C,k,DIF[d],d,p.ok,'Air Hockey');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[p.sc[0]+' – '+p.sc[1],'buts'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
  /* commandes : la souris ou le doigt donne la place du maillet ; le clavier prend le relais dès qu'on s'en sert */
  var VI={0:null,1:null},DO={};
  function clav(K,a){var x=0,y=0;if(a!==1){if(K.KeyA||K.KeyQ)x--;if(K.KeyD)x++;if(K.KeyW||K.KeyZ)y--;if(K.KeyS)y++}if(a!==0){if(K.ArrowLeft)x--;if(K.ArrowRight)x++;if(K.ArrowUp)y--;if(K.ArrowDown)y++}return [x,y]}
  function entree(C,p){function un(k,a){var v=clav(C.keys,a),d;if(v[0]||v[1]){VI[k]=null;d=T.dir(C,v[0],v[1]);return {dx:d[0],dy:d[1]}}return VI[k]?{x:Math.round(VI[k][0]),y:Math.round(VI[k][1])}:{}}
    return p.duo?[un(0,0),un(1,1)]:[un(0,2)]}
  function pointe(p,t,x,y,e,C){var q=T.dans(C,x,y),tac=e.pointerType==='touch',k=0,i=e.pointerId;if(tac){if(t==='up'){delete DO[i];return}if(t==='down')DO[i]=p.duo?(q[0]>W/2?1:0):0;if(DO[i]==null)return;k=DO[i];/* le maillet se place un peu devant le doigt, pour qu'on le voie */q=[q[0]+(k?-46:46)*(p.salon&&p.moi>=0&&p.m[p.moi].eq?-1:1),q[1]]}else if(p.duo)return;VI[k]=q}

  /* ---------- salon : équipes de gauche et de droite ---------- */
  var MODR={normal:{},pal:{pal:2},plots:{plots:3,mob:1},bonus:{bonus:1}},SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'hockey',nom:'Air Hockey',px:'hk',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:80,
    cartes:[{k:'bot',n:'Contre le robot',d:'Le premier à 7 buts',ico:Q.ICO.bot},{k:'plots',n:'Les plots',d:'Contre le robot, et ça rebondit partout',ico:'<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true"><circle cx="7" cy="19" r="5" style="--i:0"/><circle cx="16" cy="9" r="5" style="--i:1"/><circle cx="25" cy="19" r="5" style="--i:2"/></svg>'},{k:'bonus',n:'Avec bonus',d:'Grand maillet, petit but, super tir',ico:'<svg class="ic-bn" viewBox="0 0 32 28" aria-hidden="true"><path d="M18 1L6 16h8l-3 11 15-16h-9z"/></svg>'},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son côté',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,D=DIF[d];return {bot:T.vic(C,'bot',D)||'Face à '+Q.BOT[d],plots:T.vic(C,'plots',D),bonus:T.vic(C,'bonus',D)}},
    titre:'Mini-jeux',minis:[{k:'tirs',n:'Tirs au but',d:'Une minute pour battre le gardien'},{k:'mur',n:'Le gardien',d:'Arrête les palets du canon, 3 vies'},{k:'pal',n:'Deux palets',d:'Deux fois plus de buts, dans les deux sens'},{k:'fant',n:'Palet fantôme',d:'Il disparaît au milieu de la table'}],
    rec:function(C,k){var r;if(k==='tirs'||k==='mur'){r=rec(k,A.diff());return r?'Record : '+r:'Pas encore joué'}return T.vic(C,k,A.dif())||'Pas encore gagné'},
    regle:'<p>Bouge ton maillet à la souris ou au doigt et envoie le palet dans le but d\'en face. Plus tu arrives vite sur le palet, plus il part fort. Tu ne peux pas passer la ligne du milieu.</p><p>Après une attaque, reviens vite devant ton but. Les rebonds sur les côtés trompent souvent le gardien.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Air Hockey. On joue à 2, ou à 3 et 4 en équipes.</p>',
    fait:fait,bilan:bilan,entree:entree,pointe:pointe,vide:function(){VI={0:null,1:null};DO={}},
    etoiles:function(p){var L=p.L;return L.t==='tirs'?(p.tf<=L.t3?3:p.tf<=L.t2?2:1):L.t==='mur'?Math.max(1,p.vies):p.sc[1]<=L.k3?3:p.sc[1]<=L.k2?2:1},
    stats:function(p){var L=p.L;return L.t==='tirs'?[[p.nb+' / '+L.nb,'buts'],[Q.duree(L.t3),'pour 3 étoiles']]:L.t==='mur'?[[p.nb,p.nb>1?'arrêts':'arrêt'],[p.vies,'vie'+(p.vies>1?'s':'')]]:[[p.sc[0]+' – '+p.sc[1],'buts']]},
    rate:function(p){return p.L.t==='tirs'?'Il te manquait '+(p.L.nb-p.nb)+' but'+(p.L.nb-p.nb>1?'s':''):p.L.t==='mur'?'Reste près de ton but pour couvrir les deux coins':'Reviens vite devant ton but après chaque tir'},
    touches:function(p){return p.duo?'Rouge : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · bleu : les flèches · au doigt, chacun son côté':'Ton maillet suit la souris ou le doigt · clavier : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches'},
    salon:{titre:'Air Hockey entre potes',modes:{normal:['Classique','Un palet, deux buts',SV+'<circle class="a" cx="12" cy="17" r="9"/><circle class="b d" cx="32" cy="17" r="5"/><circle class="c" cx="52" cy="17" r="9"/></svg>'],pal:['Deux palets','Deux fois plus de buts',SV+'<circle class="a" cx="10" cy="17" r="8"/><circle class="b d" cx="27" cy="10" r="5"/><circle class="b d" cx="37" cy="25" r="5"/><circle class="c" cx="54" cy="17" r="8"/></svg>'],
        plots:['Les plots','Des plots qui bougent au milieu',SV+'<circle class="b" cx="32" cy="5" r="5"/><circle class="b d" cx="32" cy="17" r="5"/><circle class="b" cx="32" cy="29" r="5"/><circle class="a" cx="10" cy="17" r="8"/><circle class="c" cx="54" cy="17" r="8"/></svg>'],bonus:['Avec bonus','Grand maillet, petit but, super tir',SV+'<path class="b e" d="M36 1L20 19h10l-4 14 18-20H33z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'b',l:'Buts par manche',v:[[3,'3'],[5,'5'],[7,'7']]}],reg:{m:'normal',N:1,b:7}},
    sm:{max:4,chef:1,equipe:1,fait:function(m,moi){var n=m.ids.length,l=m.ids.map(function(id,i){var e=i%2;return mail(e,e?W-150:150,n>2?H/2+(i<2?-80:80):H/2,{n:m.noms[id],id:id,no:i>1?1:0})});if(n===3)l.push(mail(1,W-150,H/2+80,{bot:{v:560,s:.6},no:1}));
        var p=mk({m:l,r:Object.assign({n:m.R.b},MODR[m.R.m]),regle:moi<0?'':'Tu es à '+(moi%2?'droite':'gauche')+', le premier à '+m.R.b+' buts gagne'});p.moiEq=moi%2;return p},
      propre:function(i){var o={};['x','y','dx','dy'].forEach(function(k){if(typeof i[k]==='number'&&isFinite(i[k]))o[k]=Math.max(-20,Math.min(1000,i[k]))});return o},
      photo:function(p){var a=Math.round;return {q:p.pal.map(function(q){return [a(q.x),a(q.y),a(q.vx),a(q.vy),q.par&&q.par.eq!=null?q.par.eq:-1]}),m:p.m.map(function(m){return [a(m.x),a(m.y),m.r]}),b:p.sc,o:p.plots.map(function(q){return [a(q.x),a(q.y)]}),z:p.bo.map(function(b){return [a(b.x),a(b.y),b.k,+b.t.toFixed(1)]}),g:p.buts,mo:p.mots[0]?[p.mots[0].s,p.mots[0].c,+p.mots[0].t.toFixed(2)]:0}},
      lit:function(p,s){var o=p.pal;p.pal=s.q.map(function(q,i){var v=o[i],n=neuf(q[0],q[1]);n.vx=q[2];n.vy=q[3];n.par=q[4]>=0?{eq:q[4]}:null;if(v){n.tr=v.tr;var d=Math.hypot(v.x-n.x,v.y-n.y);if(d<70){n.x=v.x+(n.x-v.x)*.45;n.y=v.y+(n.y-v.y)*.45}else n.tr=[]}return n});
        s.m.forEach(function(m,i){var t=p.m[i];if(!t)return;t.r=m[2];t.tx=m[0];t.ty=m[1]});if(s.b[0]+s.b[1]>p.sc[0]+p.sc[1])T.eclats(p,s.b[0]>p.sc[0]?W-16:16,H/2,EQ[s.b[0]>p.sc[0]?0:1],30,420);p.sc=s.b;s.o.forEach(function(q,i){if(p.plots[i]){p.plots[i].x=q[0];p.plots[i].y=q[1]}});p.bo=s.z.map(function(b){return {x:b[0],y:b[1],k:b[2],t:b[3]}});p.buts=s.g;if(s.mo&&(!p.mots[0]||p.mots[0].s!==s.mo[0]))p.mots=[{s:s.mo[0],c:s.mo[1],t:s.mo[2],a:0}]},
      lisse:function(p,dt){p.pal.forEach(function(q){q.x+=q.vx*dt;q.y+=q.vy*dt;q.y=Math.max(RP+BD,Math.min(H-RP-BD,q.y));q.tr.push([q.x,q.y]);if(q.tr.length>9)q.tr.shift()});p.m.forEach(function(m,i){if(i===p.moi){mene(m,p.inp[i],dt);borne(m);if(m.tx!=null&&Math.hypot(m.tx-m.x,m.ty-m.y)>190){m.x=m.tx;m.y=m.ty}}else if(m.tx!=null){var k=Math.min(1,dt*22);m.x+=(m.tx-m.x)*k;m.y+=(m.ty-m.y)*k}})},
      part:function(p,i){p.m[i].bot={v:520,s:.55};p.m[i].n='Robot'},
      classe:function(p){var g=p.sc[0]===p.sc[1]?-1:p.sc[0]>p.sc[1]?0:1;return p.m.filter(function(m){return m.id}).map(function(m){return {id:m.id,pt:m.eq===g?1:0}}).sort(function(a,b){return b.pt-a.pt})}}});
})();

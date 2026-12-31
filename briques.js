/* Pixel Pause — Tour de Briques (refait le 31/12/2026, dans notre propre code ; l'idée vient du jeu libre « tower game » d'iamkun).
   Une grue balance un étage, on le lâche sur la tour. Déroulé, menu et salon : terrain.js et grilles.js.
   Une tour s = {et : étages posés (x = décalage du milieu), gr : la grue, ch : l'étage qui tombe, vies, parf, combo}. r = les règles :
     v vitesse de la grue, tol écart « parfait », bal balancement de la tour, vent, elan (l'étage garde son élan), lar largeurs qui changent, fin étages de plus en plus étroits,
     nuit, but (étages à poser), tmax, pur (que des parfaits) */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,FH=56,BW=150,HG=232;
  var DIF=T.dif([{t:'La grue va doucement',v:1,s:24},{t:'La grue va plus vite, il faut viser plus juste',v:1.25,s:15},{t:'La grue va vite',v:1.5,s:9},{t:'La grue file, seuls les tirs très justes sont parfaits',v:1.8,s:5}]),TOL=[12,10,8,7];
  var WO=[{n:'Le chantier',c:'#b8690c',s:'ville',t:'Lâche chaque étage bien au milieu',r:{}},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : la tour se balance',r:{bal:1}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : les étages n\'ont pas tous la même largeur',r:{lar:1}},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : le vent pousse les étages',r:{vent:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : l\'étage garde l\'élan de la grue',r:{elan:1}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : le chrono tourne',r:{chr:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : la tour s\'éteint, retiens où elle est',r:{nuit:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : les étages sont de plus en plus étroits',r:{fin:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : la grue change de vitesse sans prévenir',r:{fou:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{bal:1,vent:1},{lar:1,elan:1},{nuit:1,bal:1},{fin:1,vent:1},{fou:1,lar:1},{elan:1,bal:1,chr:1}];
  var REG={x:'Lâche l\'étage quand il passe au-dessus de la tour',bal:'La tour se balance, attends le bon moment',lar:'Pose chaque étage bien au milieu, large ou étroit',vent:'Le vent pousse l\'étage pendant qu\'il tombe',elan:'L\'étage garde son élan : lâche-le un peu avant',chr:'Finis la tour avant la fin du chrono',nuit:'La tour s\'éteint : retiens où elle est',fin:'Les étages sont de plus en plus étroits',fou:'La grue change de vitesse sans prévenir'};
  var NOM={x:'La tour',bal:'La tour qui bouge',lar:'Petits et grands',vent:'Coup de vent',elan:'Ça glisse',chr:'Contre la montre',nuit:'Dans le noir',fin:'De plus en plus étroit',fou:'La grue folle'};
  function cleR(r){return ['chr','nuit','fou','fin','elan','vent','lar','bal'].filter(function(k){return r[k]})[0]||'x'}

  /* ---------- niveaux : 10 tours et 2 courses contre le robot par monde ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=M.r?Object.assign({},M.r):Object.assign({},FIN[i%6]),k;
    if(w&&M.r&&i%3===1)r=Object.assign({},WO[(i*3+w)%w].r);if(w>1&&M.r&&i>7&&i%2)Object.assign(r,WO[1+(i+w)%(w-1||1)].r);
    r.v=.92+d*.62;r.tol=12.5-d*4;r.g=n+1;L.r=r;k=cleR(r);
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;delete r.chr;r.but=(i===11?14:10)+Math.round(d*8);L.bot={s:30-d*15,p:1.3-d*.6};L.but='Finis '+r.but+' étages avant le robot';L.e=['Gagne la course','Gagne avec 2 étages d\'avance','Gagne avec 4 étages d\'avance'];return L}
    r.but=8+Math.round(d*14)+i%3;if(r.chr)r.tmax=Math.round(r.but*(3.9-d*.8)/5)*5+5;L.n=NOM[k];L.but='Pose '+r.but+' étages'+(r.tmax?' en '+Q.duree(r.tmax):'');
    L.p2=Math.max(2,Math.round(r.but*(.2+d*.08)));L.p3=Math.max(L.p2+2,Math.round(r.but*(.42+d*.12)));L.e=['Finis la tour','Pose '+L.p2+' étages parfaits','Pose '+L.p3+' étages parfaits'];return L}

  /* ---------- une tour ---------- */
  function tour(r,bot,rnd){var s={r:r,et:[],vies:r.vies||3,parf:0,combo:0,mx:0,pts:0,t:0,ph:-1.2,cam:0,bot:bot,rnd:rnd||T.hasard(r.g||1+Math.floor(Math.random()*1e9)),q:Math.random,vv:0,dt0:0};suite(s);return s}
  function larg(s,i){var r=s.r;return r.lar?[150,104,150,128,92,170][Math.floor(s.rnd()*6)]:r.fin?Math.max(78,BW-i*4.2):BW}
  function suite(s){var i=s.et.length;s.gr={w:larg(s,i),i:i,t:0};if(s.r.vent)s.vent=(s.rnd()<.5?-1:1)*(40+s.rnd()*70);if(s.r.fou)s.fv=.6+s.rnd()*1.2;s.vise=null}
  function haut(s,i){return s.et.length?s.et[s.et.length-1]:null}
  /* décalage dû au balancement, plus fort en haut */
  function pli(s,i){if(!s.r.bal||!s.et.length)return 0;var a=Math.min(1,s.et.length/7)*(20+Math.min(20,s.et.length));return Math.sin(s.t*1.25)*a*Math.pow(Math.min(1,(i+1)/Math.max(6,s.et.length)),1.4)}
  function vitesse(s){return 1.75*(s.r.v||1)*(1+(s.r.but?0:Math.min(.75,s.et.length*.011)))*(s.fv||1)}
  function ampl(s){return s.amp||215}
  function grueX(s){return Math.sin(s.ph)*ampl(s)}
  function sommetX(s){var e=haut(s);return e?e.x+pli(s,s.et.length-1):0}
  var CHUTE=Math.sqrt(2*HG/1500);
  function elanDe(s){return s.r.elan?Math.cos(s.ph)*ampl(s)*vitesse(s)*.42:0}
  /* où tombera l'étage, par rapport au sommet, si on lâche maintenant */
  function prevu(s){var x=grueX(s)+elanDe(s)*CHUTE+(s.vent||0)*CHUTE*CHUTE*.9,t=s.t;s.t+=CHUTE;var y=sommetX(s);s.t=t;return x-y}
  function lache(s){if(s.ch||s.fini||s.gr.t<.28)return;s.ch={x:grueX(s),y:HG,vy:0,vx:elanDe(s),w:s.gr.w,i:s.gr.i,a:0,va:0};s.bruit('lache')}
  function pose(s){var c=s.ch,y=sommetX(s),e=c.x-y,b=haut(s),lb=b?b.w:360,lim=(c.w+lb)/2*.6,abs=Math.abs(e);
    if(b&&abs>lim||!b&&abs>200){c.rate=1;c.va=(e>0?1:-1)*3.2;c.vx=(e>0?1:-1)*90;c.vy=-120;s.vies--;s.combo=0;s.bruit('rate');s.dit('Raté !','#ff7a5c');s.sec=8;return}
    var p=b?abs<=(s.r.tol||9):abs<30;if(s.r.pur&&b&&!p){c.rate=1;c.va=(e>0?1:-1)*3.2;c.vx=(e>0?1:-1)*90;c.vy=-120;s.vies--;s.bruit('rate');s.dit('Pas assez juste !','#ff7a5c');s.sec=8;return}
    var x=b?b.x+(p?0:e):0;s.et.push({x:x,w:c.w,p:p&&!!b,t:0,n:s.et.length,g:Math.floor(s.q()*1e4)});s.ch=null;if(p&&b){s.parf++;s.combo++;s.mx=Math.max(s.mx,s.combo);s.pts+=25+Math.min(5,s.combo)*10;s.bruit('parfait');s.dit(s.combo>1?'Parfait ×'+s.combo:'Parfait !',CO.Y);s.eclat(x)}else{if(b)s.combo=0;s.pts+=20;s.bruit('pose');s.sec=3}
    if(s.r.but&&s.et.length>=s.r.but){s.fini=1;s.ok=1}else suite(s)}
  function pasTour(s,dt){s.t+=dt;s.sec=0;s.ph+=vitesse(s)*dt;s.gr.t+=dt;s.et.forEach(function(e){e.t+=dt});
    var c=s.ch;if(c){c.vy+=1500*dt;if(c.rate){c.y-=c.vy*dt;c.x+=c.vx*dt;c.a+=c.va*dt;if(c.y<-420){s.ch=null;if(s.vies<=0){s.fini=1;s.ok=0}else suite(s)}}
      else{if(s.vent)c.vx+=s.vent*1.8*dt;c.x+=c.vx*dt;c.y-=c.vy*dt;if(c.y<=0){c.y=0;pose(s)}}}
    else if(s.bot&&!s.fini){var B=s.bot;if(s.vise==null){var g=(s.q()+s.q()+s.q()-1.5)*1.35;s.vise=g*B.s;s.att=B.p*(.6+s.q()*.8);s.av=null}s.att-=dt;var d=prevu(s)-s.vise;if(s.att<=0&&s.av!=null&&(d>=0)!==(s.av>=0)&&Math.abs(d-s.av)<60)lache(s);s.av=d}
    var cy=Math.max(0,s.et.length*FH-88);s.cam+=(cy-s.cam)*Math.min(1,dt*5);var hx=s.et.length?s.et[s.et.length-1].x:0;s.cx=(s.cx||0)+(hx-(s.cx||0))*Math.min(1,dt*3)}

  /* ---------- dessin ---------- */
  var MUR=['#d9573f','#e8893a','#3f8fd2','#46a86a','#9a62cf','#d8587f'];
  function etage(g,e,x,y,w,o){var c=MUR[(e.n>>2)%MUR.length],k=o||{},i,n=Math.max(2,Math.round((w-14)/36)),lw=20,pas=(w-20)/n;
    box(g,x-w/2,y-FH,w,FH,5,c);g.fillStyle='rgba(20,18,16,.16)';g.fillRect(x-w/2,y-13,w,8);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x-w/2+3,y-FH+3,w-6,4);
    g.fillStyle='rgba(20,18,16,.13)';for(i=0;i<w/30;i++)g.fillRect(x-w/2+8+(i*31+e.n*17)%(w-24),y-FH+12+(i*13)%30,11,4);
    for(i=0;i<n;i++){var fx=x-w/2+10+pas*(i+.5)-lw/2,al=((e.g>>i)&1)||k.fete;box(g,fx-2,y-FH+13,lw+4,28,3,'rgba(20,18,16,.3)');box(g,fx,y-FH+15,lw,24,2,al?'#ffe08a':'#2b3a4d');if(al&&(e.g>>(i+4))%3===0){circ(g,fx+lw/2,y-FH+28,5,'#8a5a3c');g.fillStyle=MUR[(e.g+i)%6];g.fillRect(fx+4,y-FH+33,lw-8,6)}g.fillStyle='rgba(255,255,255,.55)';g.fillRect(fx+lw/2-1,y-FH+15,2,24)}
    box(g,x-w/2-5,y-6,w+10,8,2,e.p?CO.Y:CO.P);if(e.t!=null&&e.t<.35&&e.p){g.globalAlpha=1-e.t/.35;box(g,x-w/2-8,y-FH-6,w+16,FH+12,8,'#fff');g.globalAlpha=1}}
  function ciel(g,x,y,w,h,s,c,nu){var n=s.cam/FH,k=cl(n/45),haut=Q.nuance(c,.42-k*.75),bas=Q.nuance(c,.7-k*.8),gr=g.createLinearGradient(0,y,0,y+h),i,q;gr.addColorStop(0,s.r.nuit?'#12132b':haut);gr.addColorStop(1,s.r.nuit?'#2b2a55':bas);g.fillStyle=gr;g.fillRect(x,y,w,h);
    if(k>.35||s.r.nuit)for(i=0;i<34;i++){g.fillStyle='rgba(255,255,255,'+(s.r.nuit?.55:cl((k-.35)*2)*.6)+')';g.fillRect(x+(i*97)%w,y+(i*61+s.cam*.12)%h,2.5,2.5)}
    for(i=0;i<5;i++){q=(i*173+s.t*(8+i*3)+(s.vent||0)*s.t*.1)%(w+240);if(q<0)q+=w+240;var ny=y+((i*127+60+s.cam*(.35+i*.05))%(h+120))-60;g.fillStyle='rgba(255,255,255,'+(s.r.nuit?.07:.3)+')';g.beginPath();[[-120,0,54,15],[-94,-11,28,17],[-138,-7,22,13]].forEach(function(z){g.moveTo(x+q+z[0]+z[2],ny+z[1]);g.ellipse(x+q+z[0],ny+z[1],z[2],z[3],0,0,Math.PI*2)});g.fill()}
    /* la ville au loin descend quand la tour monte */
    for(i=0;i<w/46+1;i++){var bh=60+(i*67)%110,by=y+h+s.cam*.3-10;g.fillStyle=Q.nuance(c,s.r.nuit?-.62:.12);g.fillRect(x+i*46,by-bh,40,bh+20);g.fillStyle=Q.nuance(c,s.r.nuit?-.35:.3);for(q=0;q<3;q++)g.fillRect(x+i*46+8,by-bh+12+q*20,8,9),g.fillRect(x+i*46+24,by-bh+12+q*20,8,9)}}
  function peintTour(g,s,x,y,w,h,c,o){o=o||{};var e=o.ech||1,W=w/e,H=h/e,sol=H-46+s.cam,mx=W/2-(s.cx||0)*.75,i;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.scale(e,e);ciel(g,0,0,W,H,s,c);
    g.fillStyle=Q.nuance(c,-.45);g.fillRect(0,sol,W,300);g.fillStyle=Q.nuance(c,-.3);g.fillRect(0,sol,W,8);box(g,mx-120,sol-10,240,14,3,'#8d857a');
    var n=s.et.length,noir=s.r.nuit&&!s.fini&&!(s.et[n-1]&&s.et[n-1].t<.7),d=Math.max(0,Math.floor(s.cam/FH)-3);
    for(i=d;i<n;i++){var q=s.et[i],qy=sol-10-i*FH,b=q.t<.22?Math.sin(q.t/.22*3.14)*5:0;if(noir)g.globalAlpha=i===n-1?.16:.07;etage(g,q,mx+q.x+pli(s,i),qy+b,q.w,{fete:s.r.fou});g.globalAlpha=1}
    var top=sol-10-n*FH;
    if(!s.fini||s.ch){var gx=grueX(s),gy=top-HG-FH,tx=gx*.45,by=Math.min(gy-88,-30);g.strokeStyle='#1b1815';g.lineWidth=7;g.fillStyle='#1b1815';var cy=Math.max(-20,gy-150);
      /* la grue : une poutre, un chariot et deux câbles */
      g.fillStyle='#e0a800';g.fillRect(0,cy,W,15);g.strokeStyle='rgba(20,18,16,.45)';g.lineWidth=3;g.beginPath();for(i=0;i<W;i+=24){g.moveTo(i,cy+15);g.lineTo(i+12,cy);g.lineTo(i+24,cy+15)}g.stroke();box(g,mx+tx-26,cy+8,52,18,5,'#1b1815');
      if(!s.ch){var a=cl(s.gr.t/.25),yy=gy+(1-U.eo(a))*-70;g.strokeStyle='#1b1815';g.lineWidth=3;g.beginPath();g.moveTo(mx+tx-6,cy+24);g.lineTo(mx+gx-s.gr.w*.36,yy);g.moveTo(mx+tx+6,cy+24);g.lineTo(mx+gx+s.gr.w*.36,yy);g.stroke();etage(g,{n:n,g:n*7919+13},mx+gx,yy+FH,s.gr.w)}
      else{g.lineWidth=3;g.beginPath();g.moveTo(mx+tx,cy+24);g.lineTo(mx+gx,gy-26);g.stroke();circ(g,mx+gx,gy-22,6,'#1b1815')}}
    if(s.ch){var c0=s.ch;g.save();g.translate(mx+c0.x,top-c0.y-FH/2);g.rotate(c0.a);etage(g,{n:c0.i,g:c0.i*7919+13},0,FH/2,c0.w);g.restore()}
    if(s.fini&&s.ok&&n){var fy=top,fx=mx+s.et[n-1].x+pli(s,n-1);g.fillStyle='#1b1815';g.fillRect(fx-2,fy-60,4,60);g.fillStyle=CO.R;g.beginPath();g.moveTo(fx+2,fy-60);g.quadraticCurveTo(fx+24,fy-66+Math.sin(s.t*6)*5,fx+46,fy-54);g.lineTo(fx+46,fy-32);g.quadraticCurveTo(fx+24,fy-42+Math.sin(s.t*6)*5,fx+2,fy-34);g.fill()}
    (s.fx||[]).forEach(function(f){g.globalAlpha=cl(f.t);g.fillStyle=f.c;g.fillRect(mx+f.x,sol-10-f.y,f.r,f.r)});g.globalAlpha=1;
    g.restore();
    if(s.vent&&!s.fini){var vx=o.vx||x+w/2,vy=y+(o.vy||74),sg=s.vent>0?1:-1,l=26+Math.abs(s.vent)*.5;box(g,vx-66,vy-17,132,34,9,'rgba(20,18,16,.82)');lab(g,'Vent',vx-sg*34,vy+1,16,'#d8d0c1');g.strokeStyle=CO.Y;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(vx+sg*(28-l/2),vy);g.lineTo(vx+sg*(28+l/2-6),vy);g.moveTo(vx+sg*(28+l/2-14),vy-7);g.lineTo(vx+sg*(28+l/2-5),vy);g.lineTo(vx+sg*(28+l/2-14),vy+7);g.stroke()}}

  /* ---------- une partie ---------- */
  function brancheS(p,s,muet){s.bruit=function(k){if(!muet){p.combo=s.combo;T.bruit(p,k)}};s.dit=function(t,c){if(!muet)T.dit(p,t,c)};s.fx=[];s.eclat=function(x){for(var i=0;i<16;i++)s.fx.push({x:x+(Math.random()-.5)*150,y:s.et.length*FH-FH+Math.random()*14,vx:(Math.random()-.5)*260,vy:60+Math.random()*180,t:1,c:i%2?CO.Y:'#fff',r:5})};return s}
  function pasFx(s,dt){for(var i=s.fx.length-1;i>=0;i--){var f=s.fx[i];f.t-=dt*1.6;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy-=300*dt;if(f.t<=0)s.fx.splice(i,1)}}
  /* tours : [{r, bot, n}] ; une seule, ou deux côte à côte (robot, 2 joueurs) */
  function mk(o,l){var p=T.partie(o),g=1+Math.floor(Math.random()*1e9);p.to=l.map(function(x,i){var s=brancheS(p,tour(Object.assign({g:g},x.r),x.bot,T.hasard(x.r.g||g)),i>0&&l[0].bot==null&&x.bot);s.n=x.n;if(l.length>1)s.amp=150;return s});
    p.sim=function(dt){p.to.forEach(function(s){if(!s.fini)pasTour(s,dt);pasFx(s,dt);if(s.sec&&!(s.bot&&p.live))T.secoue(p,s.sec)});var a=p.to[0],b=p.to[1];
      if(a.r.tmax&&p.t>=a.r.tmax&&!a.fini){a.fini=1;a.ok=a.r.but?0:1;a.temps=1}
      if(p.salon){if(a.fini&&p.ph==='jeu'){p.ph='finit';p.t=0}return}
      if(!b){if(a.fini)T.fini(p,!!a.ok,a.temps?'temps':'vies');return}
      if(a.fini||b.fini){var ga=a.fini?a.ok?0:1:b.ok?1:0;p.ga=ga;p.av=Math.abs(a.et.length-b.et.length);T.fini(p,p.duo?true:ga===0,'duel')}};
    p.apres=function(dt){p.to.forEach(function(s){s.t+=dt;pasFx(s,dt);if(s.ch)pasTour(s,dt)})};
    p.annonceFin=function(){return p.duo?['Joueur '+(p.ga+1)+' gagne !','']:p.to.length>1?[p.ok?'Tu gagnes !':p.to[1].n+' gagne !',p.to[0].et.length+' étages contre '+p.to[1].et.length]:p.ok?[p.to[0].temps?'Temps écoulé !':'Tour finie !',p.to[0].parf+' parfaits']:['Perdu',p.why==='temps'?'Le temps est écoulé':'Plus de vies']};
    p.dehors=function(){return p.ph==='finit'};
    /* les messages à l'écart de la grue */
    p.ou=function(W,H){return p.to.length>1?[W/2,H-36]:H>W?[W/2,T.HB+56]:[150,T.HB+92]};
    p.peint=function(g,W,H,nu){var v=H>W,n=p.to.length,y=nu?0:T.HB,i,a=p.to[0],r=a.r;
      if(n>1){for(i=0;i<n;i++)peintTour(g,p.to[i],i*W/n,y,W/n,H-y,p.c,{ech:v?.62:.94,vy:nu?40:H-y-32});g.fillStyle='#141210';g.fillRect(W/2-3,y,6,H);if(!nu)p.to.forEach(function(s,i){var x=W/n*(i+.5),t=s.n,z=v?17:19;box(g,x-(v?100:120),y+12,v?200:240,44,10,'rgba(20,18,16,.88)');lab(g,t,x-(v?90:108),y+35,z,'#fff','left',v?86:110);big(g,s.et.length+(r.but?' / '+r.but:''),x+(v?92:108),y+34,26,CO.Y,90,'right')})}
      else{var aut=p.salon?Object.keys(p.ps||{}).filter(function(i){return i!==net.me.id}):[],L=aut.length&&!v?W-230:W;peintTour(g,a,0,y,L,H-y-(aut.length&&v?150:0),p.c,{vx:v?0:L-84,vy:nu?44:nuit0(v)});if(aut.length)voisins(g,p,aut,v?0:L,v?H-150:y,v?W:230,v?150:H-y,v)}
      if(!nu){var d;if(p.L&&!p.L.boss)d={e:a.parf>=p.L.p3?3:a.parf>=p.L.p2?2:1,t:a.parf+' parfait'+(a.parf>1?'s':'')};else if(p.rec&&!v)d='Record : '+p.rec;
        T.haut(p,g,W,n>1?[p.duo?'2 joueurs':'Course','#3a342c']:[a.et.length+(r.but?' / '+r.but:'')+' étage'+(a.et.length>1||r.but?'s':''),'#3a342c',CO.Y],d);
        /* cœurs et chrono, sous le bandeau */
        p.to.forEach(function(s,i){var x=W/n*i+16,y0=n>1?y+72:y+14;if(!s.r.pur&&!s.r.sansV){box(g,x,y0,104,34,9,'rgba(20,18,16,.82)');for(var k=0;k<3;k++)Q.coeur(g,x+22+k*30,y0+16,9,k<s.vies?CO.R:'#4a443c')}});
        if(r.tmax){var re=Math.max(0,r.tmax-(p.ph==='jeu'?p.t:p.ph==='carte'?0:r.tmax-(p.reste||0)));if(p.ph==='jeu')p.reste=re;var cw=p.salon&&!v&&Object.keys(p.ps||{}).length>1?W-230:W;box(g,cw-116,y+14,100,34,9,re<10?CO.R:'rgba(20,18,16,.82)');big(g,Q.duree(Math.ceil(re)),cw-66,y+31,25,'#fff')}}};return p}
  function nuit0(v){return v?110:80}
  function voisins(g,p,l,x,y,w,h,v){g.fillStyle='#1b1815';g.fillRect(x,y,w,h);var n=l.length,cw=v?w/n:w/Math.min(n,2),li=v?1:Math.ceil(n/2);l.forEach(function(id,k){var s=p.ps[id],cx=x+(v?k:k%2)*cw+cw/2,ch=h/li,cy=y+(v?0:Math.floor(k/2))*ch,m=Math.max(10,(p.R.m==='course'?20:Math.max.apply(null,Object.keys(p.ps).map(function(i){return p.ps[i].h||0})))),hh=Math.max(4,(s.h||0)/m*(ch-78)),c=Q.couleur(id);lab(g,s.n,cx,cy+18,15,'#fff','center',cw-14);big(g,s.h||0,cx,cy+44,26,s.x?'#8d857a':CO.Y);g.globalAlpha=s.x?.4:1;box(g,cx-16,cy+ch-8-hh,32,hh,4,c);g.fillStyle='rgba(20,18,16,.3)';for(var q=1;q<(s.h||0);q++)g.fillRect(cx-16,cy+ch-8-hh*q/s.h,32,1.5);g.globalAlpha=1})}
  function regle(r){return REG[cleR(r)]}

  function reglesD(d,x){return Object.assign({v:DIF[d].v,tol:TOL[d]},x)}
  function cle(k,d){return k+(d?'-'+DIF[d].id:'')} /* les records d'avant la refonte sont ceux de Facile */
  var MI={vent:['Coup de vent',{vent:1},'#2c8f56'],bal:['La tour qui bouge',{bal:1},'#1c7f96'],nuit:['Dans le noir',{nuit:1},'#3a3472'],pur:['Que du parfait',{pur:1,vies:1},'#7a3fb0']};
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],R=D.c;
    if(q==='niveau'){var r=x.r;if(x.boss)return mk({regle:'Le premier à '+r.but+' étages gagne'},[{r:r,n:'Toi',bot:live?null:{s:14,p:.7}},{r:r,n:x.rob,bot:x.bot}]);return mk({regle:regle(r)},[{r:r,bot:live?null:{s:14,p:.6}}])}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];return mk({c:M.c,titre:''},[{r:{v:1.25,tol:12},bot:{s:13,p:.35}}])}
    if(q==='mini'){var m=MI[x],o=reglesD(d,m[1]);if(!live)o.tol=x==='pur'?26:10;return mk({c:m[2],titre:m[0],regle:x==='pur'?'Un étage de travers, et c\'est fini':REG[x]+', et monte le plus haut possible',rec:recN(x,d)},[{r:o,bot:live?null:{s:x==='pur'?8:18,p:.4}}])}
    var c=WO[Math.floor(Math.random()*6)].c;
    if(x==='haut')return mk({c:c,titre:'Tour sans fin',regle:'Monte le plus haut possible, tu as 3 vies',rec:recN('h',d)},[{r:reglesD(d,{})}]);
    if(x==='minute')return mk({c:c,titre:'Une minute',regle:'Pose un maximum d\'étages en une minute',rec:recN('minute',d)},[{r:reglesD(d,{tmax:60,vies:99,sansV:1})}]);
    if(x==='bot')return mk({c:R,titre:Q.BOT[d],regle:'Le premier à 20 étages gagne'},[{r:reglesD(d,{but:20}),n:'Toi'},{r:reglesD(d,{but:20}),n:Q.BOT[d],bot:{s:D.s*1.25,p:[1.5,1.05,.7,.4][d]}}]);
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Le premier à 20 étages gagne'},[{r:reglesD(d,{but:20}),n:'Joueur 1'},{r:reglesD(d,{but:20}),n:'Joueur 2'}])}
  var film={},CC=null;
  function recN(k,d){var b=PP.store('ag-briques-'+cle(k,d));return b?b+' étage'+(b>1?'s':''):''}
  function bilan(C,p,q,k){var s=p.to[0],n=s.et.length,d=A.diff(),v;if(n)Q.gagne(Math.min(20,Math.floor(n/3)),'étages à Tour de Briques');
    if(p.duo)return {t:'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[p.to[0].et.length,'joueur 1'],[p.to[1].et.length,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot'){v=T.victoire(C,'bot',DIF[d],d,p.ok,'Tour de Briques');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[n,'étages'],[s.parf,'parfaits'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    var c=cle(k==='haut'?'h':k,d),nb=n>0&&C.best(c,n);return {t:n+' étage'+(n>1?'s':'')+' !',h:Q.stats([[s.parf,'parfaits'],[s.mx,'d\'affilée'],[s.pts,'points']])+Q.record(nb,recN(k==='haut'?'h':k,d)||'—'),ok:!!nb,v:n>=20}}
  function ic(h){return '<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var ICO={haut:ic('<rect x="9" y="20.500" width="14" height="6.500" rx="1.200"/><rect x="9" y="13" width="14" height="6.500" rx="1.200"/><g class="t"><rect x="9" y="5.500" width="14" height="6.500" rx="1.200"/></g>'),minute:'<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true"><path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g></svg>'};
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',A;
  A=T.jeu({id:'briques',nom:'Tour de Briques',px:'br',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,debout:[590,1092],avance:150,avanceN:330,
    cartes:[{k:'haut',n:'Tour sans fin',d:'Le plus haut possible, 3 vies',ico:ICO.haut},{k:'minute',n:'Une minute',d:'Un maximum d\'étages',ico:ICO.minute},{k:'bot',n:'Contre le robot',d:'Le premier à 20 étages',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun sa tour',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,h=recN('h',d),m=recN('minute',d);return {haut:h?'Record : '+h:'',minute:m?'Record : '+m:'',bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'vent',n:'Coup de vent',d:'Le vent pousse chaque étage qui tombe'},{k:'bal',n:'La tour qui bouge',d:'Elle se balance de plus en plus'},{k:'nuit',n:'Dans le noir',d:'La tour s\'éteint après chaque étage'},{k:'pur',n:'Que du parfait',d:'Un seul étage de travers et c\'est fini'}],
    rec:function(C,k){var r=recN(k,A.diff());return r?'Record : '+r:'Pas encore joué'},
    regle:'<p>La grue balance un étage : clique, touche l\'écran ou appuie sur Espace pour le lâcher sur la tour. S\'il tombe à côté, tu perds une vie, et tu en as trois.</p><p>Un étage posé pile au milieu est parfait : il se recale tout seul et la tour reste droite. Tu gagnes 1 zgegcoin tous les 3 étages.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Tour de Briques. On joue de 2 à 8, chacun sa tour, en même temps.</p>',
    fait:fait,bilan:bilan,etoiles:function(p){var s=p.to[0],L=p.L;return L.boss?p.av>=4?3:p.av>=2?2:1:s.parf>=L.p3?3:s.parf>=L.p2?2:1},
    stats:function(p){var s=p.to[0];return p.L.boss?[[s.et.length+' – '+p.to[1].et.length,'étages'],[s.parf,'parfaits']]:[[s.et.length,'étages'],[s.parf,'parfaits'],[p.L.p3,'pour 3 étoiles']]},
    rate:function(p){return p.L.boss?'Le robot a fini avant toi':p.why==='temps'?'Le temps est écoulé':'Il te manquait '+(p.L.r.but-p.to[0].et.length)+' étages'},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Espace</kbd> ou la moitié gauche de l\'écran · joueur 2 : <kbd>Entrée</kbd> ou la moitié droite':'Clic, doigt ou <kbd>Espace</kbd> : lâcher l\'étage'},
    touche:function(p,c,on){if(!on||p.ph!=='jeu')return;var a=p.to[0],b=p.duo&&p.to[1];if(c==='Space'||c==='KeyA'||c==='ArrowDown'&&!b||c==='Enter'&&!b)lache(a);else if(b&&(c==='Enter'||c==='NumpadEnter'||c==='ArrowDown'))lache(b)},
    pointe:function(p,t,x,y,e,C){if(t!=='down'||p.ph!=='jeu')return;if(e.preventDefault&&e.pointerType!=='mouse')e.preventDefault();lache(p.duo&&x>C.W/2?p.to[1]:p.to[0])},
    salon:{titre:'Tour de Briques entre potes',modes:{haute:['La plus haute','90 secondes et 3 vies, la plus haute tour gagne',SV+'<path class="a" d="M8 22h12v10H8z"/><path class="c" d="M26 12h12v20H26z"/><path class="b" d="M44 2h12v30H44z"/></svg>'],course:['Course','Le premier à 20 étages gagne',SV+'<path class="a" d="M10 24h44v7H10z"/><path class="c" d="M10 15h44v7H10z"/><path class="b d" d="M10 5h44v7H10z"/></svg>'],
        vent:['Coup de vent','90 secondes, et le vent pousse les étages',SV+'<path class="b e" d="M4 8h34a5 5 0 1 0-5-5h4a1.500 1.500 0 1 1 1 2H4zM4 15h48v4H4zM4 25h28a5 5 0 1 1-5 5h4a1.500 1.500 0 1 0 1-2H4z"/></svg>'],bouge:['La tour qui bouge','90 secondes, et chaque tour se balance',SV+'<path class="c" d="M24 22h16v10H24z"/><path class="a" d="M27 12h16v10H27z"/><path class="b d" d="M31 2h16v10H31z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Vitesse',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'haute',N:3,d:0}},
    sm:{max:8,fait:function(m){var r=reglesD(m.R.d,m.R.m==='course'?{but:20,vies:99,sansV:1}:{tmax:90,g:m.g});r.g=m.g;if(m.R.m==='vent')r.vent=1;if(m.R.m==='bouge')r.bal=1;return mk({regle:m.R.m==='course'?'Le premier à 20 étages gagne la manche':'La plus haute tour gagne la manche'},[{r:r}])},
      etat:function(p){var s=p.to[0];return {h:s.et.length,p:s.pts,x:s.fini?1:0}},propre:function(s){return {h:Math.max(0,Math.min(999,s.h|0)),p:s.p|0,x:s.x?1:0}},
      finie:function(R,ps){var l=Object.keys(ps);return l.every(function(i){return ps[i].x})||R.m==='course'&&l.some(function(i){return ps[i].h>=20})},ordre:function(R,ps,ids){return ids.slice().sort(function(a,b){return (ps[b].h||0)-(ps[a].h||0)||(ps[b].p||0)-(ps[a].p||0)})}}});
  PP.briques.lache=lache;PP.briques.mk=mk;PP.briques.tour=tour;
})();

/* Pixel Pause — Envol (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; records et têtes : action.js.
   Le monde fait 424 de haut (le sol est en bas) et défile vers la droite. Une partie p = {v : ceux qui volent (x = distance, y, vy), ch : cheminées, tirées au sort avec la graine}. r = les règles :
     v vitesse, gap passage, ec écart entre deux cheminées, acc (ça accélère), po (pièces), bouge, vent, ouv (le passage s'ouvre et se ferme), cor (corbeaux), nuit, chg (la vitesse change), port (portails qui retournent la gravité)
   genre : 'passe' (p.but cheminées, 3 vies), 'loin' (le plus loin), 'course' (le premier à p.but, un choc fait perdre du temps), 'pieces' (le plus de pièces en p.lim secondes)
   En salon, chacun vole chez soi dans le même ciel et voit les autres en transparence. */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,X=PP_ACTION,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,HM=424,RV=17,LC=34;
  var DIF=T.dif([{t:'Passages larges, vol tranquille',v:195,g:170,b:62},{t:'Un peu plus serré, un peu plus vite',v:220,g:150,b:48},{t:'Serré et rapide',v:248,g:134,b:38},{t:'À peine la place de passer',v:276,g:122,b:29}]);
  var WO=[{n:'Les toits',c:'#b5562b',s:'ville',t:'Bats des ailes et passe entre les cheminées',r:{}},
    {n:'Le parc',c:'#2c8f56',s:'foret',t:'Nouveau : le passage monte et descend',r:{bouge:1}},
    {n:'Le port',c:'#1c7f96',s:'mer',t:'Nouveau : des courants d\'air te poussent',r:{vent:1}},
    {n:'Le désert',c:'#a8741a',s:'desert',t:'Nouveau : le passage s\'ouvre et se ferme',r:{ouv:1}},
    {n:'La montagne',c:'#3f7fae',s:'neige',t:'Nouveau : des corbeaux entre les cheminées',r:{cor:1}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : ta vitesse change tout le temps',r:{chg:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tu ne vois qu\'autour de toi',r:{nuit:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : des portails te retournent',r:{port:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : les cheminées sont plus proches',r:{pres:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{bouge:1,vent:1},{nuit:1,ouv:1},{port:1,cor:1},{chg:1,bouge:1},{port:1,nuit:1},{vent:1,cor:1}];
  var ORD=['port','nuit','cor','ouv','chg','vent','bouge','pres'],REG={x:'Bats des ailes et passe entre les cheminées',bouge:'Le passage monte et descend, attends-le',vent:'Les courants d\'air te poussent vers le haut ou vers le bas',ouv:'Le passage s\'ouvre et se ferme, vise le milieu',cor:'Évite les corbeaux entre les cheminées',chg:'Ta vitesse change tout le temps',nuit:'Tu ne vois qu\'autour de toi, suis les lampes',port:'Les portails te retournent la tête en bas',pres:'Les cheminées sont tout près les unes des autres'},
    NOM={x:'Le vol',bouge:'Ça monte, ça descend',vent:'Courants d\'air',ouv:'Les portes',cor:'Les corbeaux',chg:'Par à-coups',nuit:'Dans le noir',port:'Tête en bas',pres:'Coude à coude'};
  function cleR(r){return ORD.filter(function(k){return r[k]})[0]||'x'}

  /* ---------- niveaux : 10 vols et 2 courses contre le robot par monde ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=Object.assign({},M.r||FIN[i%6]);
    if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);if(w>1&&M.r&&(i===8||i===10))Object.assign(r,WO[1+(i+w)%(w-1)].r);
    r.v=185+d*75;r.gap=176-d*44;r.ec=310-d*30;r.g=n*31+7;L.r=r;
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.nb=(i===11?22:16)+Math.round(d*10);L.bot=72-d*42;L.n=(i===11?'Grande course contre ':'Course contre ')+L.rob;L.but='Passe '+L.nb+' cheminées avant le robot';L.e=['Gagne la course','Gagne avec 2 cheminées d\'avance','Gagne avec 4 cheminées d\'avance'];return L}
    L.nb=10+Math.round(d*18)+i%3;L.n=NOM[cleR(r)];r.po=2;L.po=Math.floor((L.nb-1)/2);L.p2=Math.ceil(L.po/2);L.but='Passe '+L.nb+' cheminées';L.e=['Passe toutes les cheminées','Attrape '+L.p2+' pièces','Attrape les '+L.po+' pièces'];return L}

  /* ---------- le ciel : la cheminée i est toujours la même pour une graine ---------- */
  function che(p,i){if(p.ch[i])return p.ch[i];var r=p.r,f=T.hasard((r.g|0)*131+i*7919),gap=r.gap,ec=r.ec*(r.pres?.8:1),a=r.bouge?22+f()*34:0,mg=34+gap/2+a,c={i:i,x:560+i*ec,gap:gap,a:a,w:1.1+f()*.8,ph:f()*6.28,ec:ec},av=i?che(p,i-1).gy:HM/2,z=ec*.62;
    c.gy=Math.max(mg,Math.min(HM-mg,Math.max(av-z,Math.min(av+z,mg+f()*(HM-2*mg)))));if(r.po&&i%r.po===r.po-1)c.po={x:c.x-ec*(r.port?.3:.5),y:Math.max(40,Math.min(HM-40,(av+c.gy)/2+(f()-.5)*90))};
    if(r.vent&&i)c.vent=f()<.5?-1:1;if(r.cor&&i%2===1&&i>1)c.cor={x:c.x-ec/2,y:HM/2,a:95,w:1.2+f()*.7,ph:f()*6.28};if(r.port&&i%3===2)c.port=c.x-ec/2;return p.ch[i]=c}
  function mil(p,c,t){return c.gy+(c.a?Math.sin(t*c.w+c.ph)*c.a:0)}
  function trou(p,c,t){return p.r.ouv?Math.max(114,c.gap*(.94+.22*Math.sin(t*1.9+c.ph))):c.gap}
  function corY(c,t){return c.cor.y+Math.sin(t*c.cor.w+c.cor.ph)*c.cor.a}
  function vol(o){return Object.assign({x:0,y:HM/2-20,vy:-300,g:1,ok:1,vies:1,inv:0,stun:0,n:0,po:0,pris:{},fl:0,t:Math.random()*6,mis:0,mi:-1},o)}
  function mk(o,l){var p=T.partie(Object.assign({genre:'loin',r:{},ch:[],lim:0},o));p.r=Object.assign({v:195,gap:170,ec:300,g:1+Math.floor(Math.random()*1e6)},p.r);p.v=l.map(vol);
    p.sim=function(dt){sim(p,dt)};p.peint=function(g,W,H,nu){peint(p,g,W,H,nu)};p.apres=function(dt){p.v.forEach(function(v){v.t+=dt;if(!v.ok&&v.y<HM-12){v.vy+=1500*dt;v.y+=v.vy*dt;v.rot=(v.rot||0)+dt*7}})};
    p.dehors=function(){return p.ph==='finit'};p.annonceFin=function(){var a=p.v[0],b=p.v[1];return p.duo?[p.ga<0?'Égalité !':b&&p.v[p.ga].nom+' gagne !','']:p.genre==='course'?[p.ok?'Tu gagnes !':b.nom+' gagne !',a.n+' cheminées contre '+b.n]:p.genre==='passe'?[p.ok?'Bien volé !':'Crash !',a.n+' / '+p.but]:[p.genre==='pieces'?'Temps écoulé !':'Crash !',X.dit(p.genre==='pieces'?a.po:a.n,p.genre==='pieces'?['pièce','pièces']:['cheminée','cheminées'])]};
    p.ou=function(W,H){return [W/2,T.HB+46]};return p}
  function bat(p,v){if(!v||!v.ok||v.stun>0||p.ph!=='jeu')return;v.vy=-430*v.g;v.fl=.25;if(!v.bot)T.bruit(p,'lache')}
  function choc(p,v,c){if(v.inv>0||!v.ok||!v.bot&&PP.pouv&&p.live&&PP.pouv.on('flap','god'))return false;
    var moi=!v.bot||!p.live;T.eclats(p,v.x,v.y,v.bot?'#fff':CO.R,16,260);if(!v.bot){T.bruit(p,'rate');T.secoue(p,9)}
    if(p.genre==='course'||p.genre==='pieces'){v.stun=1.1;v.inv=2.3;v.vy=0;if(c){v.x=Math.max(0,c.x-LC-70);v.y=mil(p,c,p.t+1.1)}else v.y=HM/2;return true}
    v.vies--;v.inv=1.7;if(v.vies<=0){v.ok=0;v.vy=-280;return true}if(moi)T.dit(p,v.vies>1?'Aïe !':'Dernière vie !','#ff7a5c');return true}
  /* le robot vise le milieu du passage, avec plus ou moins d'erreur */
  function robot(p,v,dt){var i=v.n,c=che(p,i),y,mi;if(v.mi!==i){v.mi=i;v.mis=(Math.random()+Math.random()-1)*v.bot}
    y=mil(p,c,p.t+Math.max(0,c.x-v.x)/p.r.v)+v.mis;if(c.po&&v.x<c.po.x-10&&!v.pris[i]&&c.po.x-v.x<210)y=c.po.y;if(c.cor&&v.x<c.cor.x+30&&c.cor.x-v.x<170){mi=corY(c,p.t+.25);if(Math.abs(mi-y)<70)y=mi+(mi>HM/2?-86:86)}
    if((v.y-y)*v.g>16&&v.vy*v.g>-70&&(v.y-28*v.g>20||v.g<0)&&(v.y-28*v.g<HM-20||v.g>0))bat(p,v)}
  function vit(p,v){var r=p.r;return (r.v+(r.acc?Math.min(r.acc,v.n*1.8):0))*(r.chg?1+.34*Math.sin(p.t*1.15):1)}
  function sim(p,dt){var fini=0;p.v.forEach(function(v,k){v.t+=dt;v.fl=Math.max(0,v.fl-dt);v.inv=Math.max(0,v.inv-dt);
      if(!v.ok){if(v.y<HM-12){v.vy+=1500*dt;v.y+=v.vy*dt;v.rot=(v.rot||0)+dt*7}return}
      if(v.stun>0){v.stun-=dt;if(v.stun<=0){v.vy=-300*v.g}return}
      if(v.bot!=null)robot(p,v,dt);var n=Math.max(1,Math.ceil(dt/.017)),h=dt/n;
      for(var s=0;s<n&&v.ok&&v.stun<=0;s++){var c=che(p,v.n),i;v.vy+=1500*v.g*h;if(c.vent&&v.x>c.x-c.ec+LC+16&&v.x<c.x-LC-16)v.vy+=c.vent*370*h;v.vy=Math.max(-640,Math.min(640,v.vy));v.y+=v.vy*h;v.x+=vit(p,v)*h;
        if(v.y<RV){v.y=RV;v.vy=Math.max(0,v.vy);if(v.g<0&&choc(p,v,null)&&v.ok)v.vy=430}if(v.y>HM-RV){v.y=HM-RV;v.vy=Math.min(0,v.vy);if(v.g>0&&choc(p,v,null)&&v.ok&&v.stun<=0)v.vy=-430}
        for(i=Math.max(0,v.n-1);i<=v.n;i++){var q=che(p,i),dx=Math.abs(q.x-v.x);if(dx<LC+RV-4){var m=mil(p,q,p.t),z=trou(p,q,p.t)/2,b=v.y<m?m-z:m+z,ex=Math.max(0,dx-LC),ey=v.y<m?v.y-b:b-v.y;if(dx<LC?ey<RV-2:ey<0||ex*ex+ey*ey<(RV-3)*(RV-3))if(choc(p,v,q))break}}
        if(c.cor&&Math.hypot(c.cor.x-v.x,corY(c,p.t)-v.y)<RV+13)choc(p,v,null);
        if(c.po&&!v.pris[c.i]&&Math.hypot(c.po.x-v.x,c.po.y-v.y)<RV+17){v.pris[c.i]=1;v.po++;if(!v.bot||!p.live){T.bruit(p,'or');T.eclats(p,c.po.x,c.po.y,CO.Y,10,200)}}
        if(c.port&&v.pt!==c.i&&v.x>c.port){v.pt=c.i;v.g=-v.g;v.vy*=.4;if(v.bot==null)T.bruit(p,'bonus')}
        if(v.x>c.x+LC){v.n++;if(v.bot==null){T.bruit(p,'tick');if(p.genre==='loin'&&v.n%10===0)T.dit(p,v.n+' !',CO.Y)}if((p.genre==='course'||p.genre==='passe')&&v.n>=p.but){v.fin=1;fini=1}}}});
    X.glisse(p,dt);var a=p.v[0],b=p.v[1];if(p.ph!=='jeu')return;
    if(p.salon){if(!a.ok||a.fin||p.lim&&p.t>=p.lim){p.ph='finit';p.t=0}return}
    if(p.genre==='course'){if(fini){p.ga=a.fin?0:1;p.av=Math.abs(a.n-b.n);T.fini(p,!!a.fin)}return}
    if(p.genre==='passe'){if(a.fin||!a.ok)T.fini(p,!!a.fin,'crash');return}
    if(p.genre==='pieces'){if(p.t>=p.lim)T.fini(p,true,'temps');return}
    if(p.duo){if(!a.ok||!b.ok){p.ga=a.ok?0:b.ok?1:a.n===b.n?-1:a.n>b.n?0:1;T.fini(p,true)}return}
    if(!a.ok)T.fini(p,true,'crash')}

  /* ---------- dessin ---------- */
  function cadre(W,H,nu){return H>W?{k:1.55,y:T.HB,bx:76}:{k:nu?1.02:1,y:nu?28:T.HB,bx:250}}
  function fondC(g,p,w,cx){var c=p.c,nu=p.r.nuit,i,x,gr=g.createLinearGradient(0,0,0,HM);gr.addColorStop(0,nu?'#14152e':Q.nuance(c,.5));gr.addColorStop(1,nu?'#34315e':Q.nuance(c,.82));g.fillStyle=gr;g.fillRect(0,-60,w,HM+60);
    circ(g,w*.78,86,38,nu?'#e9e6d2':'rgba(255,255,255,.55)');if(nu)circ(g,w*.78+14,78,34,'#1b1c38');
    g.fillStyle='rgba(255,255,255,'+(nu?.08:.55)+')';for(i=0;i<6;i++){x=((i*230-cx*.12)%1380+1380)%1380-170;var y=46+(i*53)%130;g.beginPath();[[0,0,46,13],[24,-9,26,14],[-18,-6,20,11]].forEach(function(z){g.moveTo(x+z[0]+z[2],y+z[1]);g.ellipse(x+z[0],y+z[1],z[2],z[3],0,0,6.29)});g.fill()}
    [[.25,84,150,nu?-.45:.42,60],[.5,118,96,nu?-.62:.2,34]].forEach(function(z,q){for(i=0;i<Math.ceil(w/z[1])+2;i++){var id=Math.floor(cx*z[0]/z[1])+i,h=z[4]+((id*67+q*31)%7+7)%7*z[2]/9;x=id*z[1]-cx*z[0];g.fillStyle=Q.nuance(c,z[3]);g.fillRect(x,HM-h,z[1]*.82,h);if(q){g.beginPath();g.moveTo(x-5,HM-h);g.lineTo(x+z[1]*.41,HM-h-24);g.lineTo(x+z[1]*.82+5,HM-h);g.fill()}
        g.fillStyle=nu?'rgba(255,215,110,.55)':'rgba(255,255,255,.28)';for(var k=0;k<3;k++)if((id*5+k*3)%4)g.fillRect(x+10+k*20,HM-h+14+(k%2)*18,9,11)}})}
  function chem(g,p,c,x){var m=mil(p,c,p.t),z=trou(p,c,p.t)/2,co='#c9492f',i;[[-70,m-z,1],[m+z,HM,0]].forEach(function(s){var y=s[0],h=s[1]-s[0];g.fillStyle=co;g.fillRect(x-LC+4,y,LC*2-8,h);g.fillStyle='rgba(20,18,16,.16)';g.fillRect(x+10,y,LC-14,h);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x-LC+9,y,7,h);
      g.fillStyle='rgba(20,18,16,.2)';for(i=0;i<h/17;i++){var by=s[2]?s[1]-26-i*17:s[0]+26+i*17;if(by<-20||by>HM)continue;g.fillRect(x-LC+4,by,LC*2-8,2);g.fillRect(x-LC+(i%2?20:36),by-15,2,15)}
      var cy=s[2]?s[1]-22:s[0];box(g,x-LC,cy,LC*2,22,4,'#2b2622');g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x-LC+4,cy+4,LC*2-8,3)});return [m-z,m+z]}
  function piece(g,x,y,h){var s=Math.abs(Math.cos(h*3+x));g.save();g.translate(x,y);g.scale(.25+.75*s,1);circ(g,0,0,14,'#8a6400');circ(g,0,0,12.5,CO.Y);circ(g,0,0,8,'#e0a800');g.restore()}
  function corbeau(g,x,y,h){var f=Math.sin(h*13);g.fillStyle='#17151c';g.beginPath();g.ellipse(x,y,15,9,0,0,6.29);g.fill();circ(g,x-13,y-4,7,'#17151c');g.fillStyle='#e0a800';g.beginPath();g.moveTo(x-19,y-6);g.lineTo(x-28,y-3);g.lineTo(x-18,y);g.fill();circ(g,x-15,y-6,2.2,'#fff');g.fillStyle='#2b2833';g.beginPath();g.moveTo(x-6,y-3);g.lineTo(x+8,y-3);g.lineTo(x+13,y-4-f*21);g.fill()}
  function oiseau(g,v,a,x,y,c){var fl=Math.sin(v.t*(v.fl>0?42:13)),r=v.ok?(v.stun>0?0:Math.max(-.45,Math.min(.9,v.vy*v.g/620))*v.g):(v.rot||0);g.save();g.translate(x,y);g.rotate(r);if(v.g<0)g.scale(1,-1);
    /* une écharpe, deux ailes et la tête du perso */
    g.strokeStyle=c;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-10,13);g.quadraticCurveTo(-26,10+Math.sin(v.t*9)*5,-38,15+Math.sin(v.t*9+1)*7);g.stroke();
    g.save();g.translate(-8,2);g.rotate(-.25+fl*.75);g.fillStyle='#17151c';g.beginPath();g.ellipse(-15,-5,20,10.5,-.35,0,6.29);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(-15,-5,17.5,8,-.35,0,6.29);g.fill();g.fillStyle='rgba(20,18,16,.18)';g.fillRect(-28,-3,18,2.5);g.restore();
    X.visage(g,a,0,0,RV,c);g.restore()}
  function peint(p,g,W,H,nu){var K=cadre(W,H,nu),k=K.k,w=W/k,mv=p.v.length>1&&p.genre!=='course'?p.v.reduce(function(a,b){return !a.ok||b.ok&&b.x>a.x?b:a}):p.v[0],i;
    /* la caméra suit en douceur quand un choc nous ramène en arrière */
    if(p.cx==null||Math.abs(p.cx-mv.x)>1500)p.cx=mv.x;p.cx=mv.stun>0?p.cx+(mv.x-p.cx)*.12:mv.x<p.cx?p.cx+(mv.x-p.cx)*.3:mv.x;var cx=p.cx-K.bx/k;
    g.fillStyle='#141210';g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(0,nu?0:K.y,W,H);g.clip();g.translate(0,K.y);g.scale(k,k);fondC(g,p,w,cx);
    var sol=(H-K.y)/k-HM;g.fillStyle=Q.nuance(p.c,-.55);g.fillRect(0,HM,w,sol+4);g.fillStyle=Q.nuance(p.c,-.3);g.fillRect(0,HM,w,9);g.fillStyle='rgba(255,255,255,.09)';for(i=-1;i<w/44+1;i++)g.fillRect(i*44-((cx%44)+44)%44,HM+18,24,6);
    if(sol>70)for(i=0;i<w/64+2;i++){var id=Math.floor(cx/64)+i;g.fillStyle='rgba(20,18,16,.22)';g.fillRect(id*64-cx,HM+42+((id%3)+3)%3*16,44,sol)}
    var a0=0;while(che(p,a0).x<cx-80)a0++;var lam=[];
    for(i=a0;i<a0+9;i++){var c=che(p,i),x=c.x-cx;if(x-c.ec>w+60)break;
      if(c.vent){var x0=x-c.ec+LC+10,l=c.ec-2*LC-20;g.fillStyle='rgba(255,255,255,.13)';g.fillRect(x0,0,l,HM);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=3;g.lineCap='round';for(var q=0;q<7;q++){var yy=(((q*71+p.h*150*c.vent)%HM)+HM)%HM,xx=x0+14+(q*37)%(l-28);g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,yy-26*c.vent);g.moveTo(xx-6,yy-7*c.vent);g.lineTo(xx,yy);g.lineTo(xx+6,yy-7*c.vent);g.stroke()}}
      if(c.port){var px=c.port-cx;for(q=0;q<2;q++){g.strokeStyle=q?'#fff':CO.V;g.lineWidth=q?3:11;g.setLineDash(q?[14,18]:[]);g.lineDashOffset=p.h*60;g.beginPath();g.moveTo(px,0);g.lineTo(px,HM);g.stroke()}g.setLineDash([]);U.at(g,px,HM/2,1,function(){circ(g,0,0,19,CO.V);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-13);g.lineTo(7,-4);g.lineTo(-7,-4);g.moveTo(0,13);g.lineTo(7,4);g.lineTo(-7,4);g.fill()})}
      var bo=chem(g,p,c,x);lam.push([x,bo]);
      if(c.po&&!mv.pris[i])piece(g,c.po.x-cx,c.po.y,p.h);if(c.cor)corbeau(g,c.cor.x-cx,corY(c,p.t),p.h+i);
      if(p.but&&i===p.but-1){var fx=x+LC+26;for(q=0;q<Math.ceil(HM/20);q++){g.fillStyle=q%2?'#141210':'#fff';g.fillRect(fx,q*20,10,20);g.fillStyle=q%2?'#fff':'#141210';g.fillRect(fx+10,q*20,10,20)}}}
    g.save();g.translate(-cx,0);T.peintFx(p,g);g.restore();
    /* les autres joueurs du salon */
    X.autres(p).forEach(function(id){var q=p.gh&&p.gh[id],s=p.ps[id];if(!q||s.x&&!s.f)return;var x=q.u-cx;if(x<-60||x>w+60)return;g.globalAlpha=.6;oiseau(g,{t:p.h,ok:1,vy:q.vy||0,g:1,fl:0,stun:0},X.duJoueur(id),x,q.y,Q.couleur(id));g.globalAlpha=1;X.nom(g,s.n,x,q.y-32,null,13)});
    p.v.slice().reverse().forEach(function(v){var x=v.x-cx;if(x<-60||x>w+60)return;g.globalAlpha=(v.inv>0&&Math.sin(p.h*28)>0?.35:1)*(p.genre==='course'&&v!==p.v[0]?.8:1);oiseau(g,v,v.a,x,v.y,v.c||p.co||CO.R);g.globalAlpha=1;if(v.nom&&!nu&&p.v.length>1)X.nom(g,v.nom,x,v.y-34,null,13)});
    if(p.r.nuit){var lx=mv.x-cx,ly=mv.y,rg=g.createRadialGradient(lx,ly,50,lx,ly,185);rg.addColorStop(0,'rgba(10,9,24,0)');rg.addColorStop(1,'rgba(10,9,24,.95)');g.fillStyle=rg;g.fillRect(0,-60,w,HM+60);lam.forEach(function(l){l[1].forEach(function(y,j){var b=.55+.45*Math.sin(p.h*6+l[0]*.01);circ(g,l[0],y+(j?8:-8),11,'rgba(255,190,70,'+.3*b+')');circ(g,l[0],y+(j?8:-8),4.5,'rgba(255,214,110,'+b+')')})})}
    g.restore();if(nu)return;var a=p.v[0],L=p.L,d=null,c1;
    c1=p.genre==='pieces'?[a.po,'#3a342c',CO.Y]:p.v.length>1?null:[a.n+(p.but?' / '+p.but:''),'#3a342c',CO.Y];
    if(p.genre==='passe')d={e:a.po>=L.po?3:a.po>=L.p2?2:1,t:a.po+' / '+L.po+' pièces'};else if(p.lim)d=Q.duree(Math.ceil(Math.max(0,p.lim-(p.ph==='jeu'?p.t:p.ph==='carte'?0:p.lim))));else if(p.rec)d='Record : '+p.rec;else if(p.genre==='course')d='Premier à '+p.but;
    T.haut(p,g,W,c1,d);if(!c1){var z=W/2;p.v.forEach(function(v,i){var x=z+(i?2:-72);box(g,x,8,70,40,9,v.c||CO.R);big(g,v.n,x+35,29,27,'#fff')})}
    if(p.vm>1){box(g,10,H-46,20+p.vm*30,36,9,'rgba(20,18,16,.8)');for(i=0;i<p.vm;i++)Q.coeur(g,34+i*30,H-29,9,i<a.vies?CO.R:'#4a443c')}
    if(p.salon)X.tableau(g,p,W,H,Object.keys(p.ps).map(function(i){var s=p.ps[i];return i===net.me.id?[i,p.genre==='pieces'?a.po:a.n,!a.ok]:[i,p.genre==='pieces'?s.p:s.h,s.x&&!s.f]}))}

  /* ---------- parties ---------- */
  var A,S=X.scores({id:'flap',nom:'Envol',dif:DIF,u:{pts:['cheminée','cheminées'],pieces:['pièce','pièces'],vent:['cheminée','cheminées'],ouv:['cheminée','cheminées'],nuit:['cheminée','cheminées'],port:['cheminée','cheminées']}});
  var MI={vent:'#1c7f96',ouv:'#a8741a',nuit:'#3a3472',port:'#7a3fb0'},fi=0;
  function rD(d,x){return Object.assign({v:DIF[d].v,gap:DIF[d].g,ec:DIF[d].v*1.48},x)}
  function fait(q,x,live){var d=A?A.diff():0,moi={a:X.moi(),bot:live?null:8};
    if(q==='niveau')return x.boss?mk({genre:'course',but:x.nb,r:x.r,regle:'Le premier à '+x.nb+' cheminées gagne, un choc fait perdre du temps'},[Object.assign(moi,{nom:'Toi',c:CO.R}),{a:X.hasard(x.w),bot:x.bot,nom:x.rob,c:CO.B}]):mk({genre:'passe',but:x.nb,r:x.r,vm:3,regle:REG[cleR(x.r)]},[Object.assign(moi,{vies:3})]);
    if(q==='menu'){var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+fi++)%WO.length];return mk({c:M.c,r:Object.assign({v:210,gap:156,po:1},M.r,{nuit:0})},[moi])}
    if(q==='mini'){var r={};r[x]=1;return mk({c:MI[x],titre:NOM[x],regle:REG[x]+', et va le plus loin possible',r:rD(live?d:0,Object.assign(r,{acc:60})),rec:S.rec(x,d)},[moi])}
    var c=WO[[0,1,2,4][Math.floor(Math.random()*4)]].c;
    if(x==='loin')return mk({c:c,titre:'Le plus loin possible',regle:'Une seule vie, et ça accélère',r:rD(d,{acc:80}),rec:S.rec('pts',d)},[moi]);
    if(x==='pieces')return mk({c:'#a8741a',titre:'Chasse aux pièces',regle:'Attrape un maximum de pièces en une minute',genre:'pieces',lim:60,r:rD(d,{po:1}),rec:S.rec('pieces',d)},[moi]);
    if(x==='bot')return mk({c:c,titre:'Contre '+Q.BOT[d],regle:'Le premier à 25 cheminées gagne, un choc fait perdre du temps',genre:'course',but:25,r:rD(d,{})},[Object.assign(moi,{nom:'Toi',c:CO.R}),{a:X.hasard(d),bot:DIF[d].b,nom:Q.BOT[d],c:CO.B}]);
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Le dernier en vol gagne',r:rD(d,{acc:80})},[{a:X.moi(),nom:'Joueur 1',c:CO.R},{a:X.hasard(1),nom:'Joueur 2',c:CO.B,x:-52}])}
  function bilan(C,p,q,k){var d=A.diff(),a=p.v[0],b=p.v[1];
    if(p.duo)return {t:p.ga<0?'Égalité !':p.v[p.ga].nom+' gagne !',h:Q.stats([[a.n,'joueur 1'],[b.n,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot')return S.match(C,k,d,p,[[a.n+' – '+b.n,'cheminées']]);
    if(k==='pieces')return S.fin(C,'pieces',d,a.po,[[a.n,'cheminées']],a.po>=25);
    if(a.n)Q.gagne(Math.min(15,Math.floor(a.n/5)),'cheminées à Envol');return S.fin(C,k==='loin'?'pts':k,d,a.n,null,a.n>=25)}
  function ic(h){return '<svg class="ic-bn" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'flap',nom:'Envol',px:'env',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,debout:[540,940],avance:90,avanceN:75,
    cartes:[{k:'loin',n:'Le plus loin',d:'Une seule vie, ça accélère',ico:ic('<path d="M3 17c5-1 8-6 9-11 3 3 4 6 4 9 4-1 9-1 13 2-5 0-8 5-14 6C9 24 5 21 3 17z"/>')},{k:'pieces',n:'Les pièces',d:'Une minute pour en attraper un maximum',ico:'<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true"><circle cx="7" cy="17" r="5" style="--i:0"/><circle cx="16" cy="11" r="5" style="--i:1"/><circle cx="25" cy="17" r="5" style="--i:2"/></svg>'},{k:'bot',n:'Contre le robot',d:'Le premier à 25 cheminées',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, le dernier en vol gagne',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0;return {loin:S.carte('pts',d),pieces:S.carte('pieces',d),bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'vent',n:NOM.vent,d:'Entre deux cheminées, l\'air te pousse'},{k:'ouv',n:NOM.ouv,d:'Le passage s\'ouvre et se ferme'},{k:'nuit',n:NOM.nuit,d:'Tu ne vois qu\'autour de toi'},{k:'port',n:NOM.port,d:'Chaque portail te retourne'}],
    rec:function(C,k){return S.mini(k,A.diff())},
    regle:'<p>Clique, touche l\'écran ou appuie sur Espace pour battre des ailes. Entre deux battements, tu descends. Passe entre les cheminées sans les toucher.</p><p>Dans le parcours, tu as trois vies, et les pièces donnent les étoiles. Dans une course, un choc te fait seulement perdre du temps.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Envol. On vole de 2 à 8 dans le même ciel, et on se voit.</p>',
    fait:fait,bilan:bilan,
    etoiles:function(p){var L=p.L,a=p.v[0];return L.boss?p.av>=4?3:p.av>=2?2:1:a.po>=L.po?3:a.po>=L.p2?2:1},
    stats:function(p){var a=p.v[0];return p.L.boss?[[a.n+' – '+p.v[1].n,'cheminées']]:[[a.n,'cheminées'],[a.po+' / '+p.L.po,'pièces']]},
    rate:function(p){return p.L.boss?'Le robot est arrivé avant toi':'Il te manquait '+(p.but-p.v[0].n)+' cheminée'+(p.but-p.v[0].n>1?'s':'')},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Espace</kbd> ou la moitié gauche de l\'écran · joueur 2 : <kbd>↑</kbd> ou la moitié droite':'Clic, doigt ou <kbd>Espace</kbd> : battre des ailes'},
    touche:function(p,c,on){if(!on)return;if(p.duo){if(c==='Space'||c==='KeyW'||c==='KeyZ')bat(p,p.v[0]);if(c==='ArrowUp'||c==='Enter')bat(p,p.v[1])}else if(/^(Space|ArrowUp|KeyW|KeyZ|Enter)$/.test(c)&&!(p.salon&&p.moi<0))bat(p,p.v[0])},
    pointe:function(p,t,x,y,e,C){if(t!=='down'||p.salon&&p.moi<0)return;if(e.preventDefault&&e.pointerType!=='mouse')e.preventDefault();bat(p,p.duo&&x>C.W/2?p.v[1]:p.v[0])},
    salon:{titre:'Envol entre potes',modes:{loin:['Le dernier en vol','2 vies, celui qui va le plus loin gagne',SV+'<path class="a" d="M20 0h9v10h-9zM20 24h9v10h-9zM46 0h9v15h-9zM46 28h9v6h-9z"/><circle class="b d" cx="8" cy="17" r="5"/></svg>'],course:['La course','Le premier à 25 cheminées, un choc ralentit',SV+'<circle class="a" cx="12" cy="10" r="6"/><circle class="c" cx="28" cy="24" r="6"/><path class="b e" d="M50 2h5v30h-5z"/></svg>'],
        pieces:['Les pièces','Une minute pour en attraper le plus',SV+'<circle class="b d" cx="12" cy="17" r="6"/><circle class="b" cx="32" cy="10" r="6"/><circle class="b d" cx="52" cy="22" r="6"/></svg>'],port:['Tête en bas','Des portails te retournent, 2 vies',SV+'<path class="c e" d="M30 0h5v34h-5z"/><path class="a" d="M14 8l7 10H7zM50 26l7-10H43z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Difficulté',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'loin',N:3,d:0}},
    sm:{max:8,fait:function(m,moi){var M=m.R.m,r=rD(m.R.d,{g:m.g%1e6}),v2=M==='loin'||M==='port';if(v2)r.acc=90;if(M==='port')r.port=1;if(M==='pieces')r.po=1;return mk({genre:M==='course'?'course':M==='pieces'?'pieces':'loin',but:M==='course'?25:0,lim:M==='pieces'?60:0,vm:v2?2:0,r:r,co:moi<0?CO.R:Q.couleur(m.ids[moi]),regle:M==='course'?'Le premier à 25 cheminées gagne, un choc fait perdre du temps':M==='pieces'?'Attrape plus de pièces que les autres':'Va plus loin que les autres, tu as 2 vies'},[{a:X.moi(),vies:v2?2:1}])},
      etat:function(p){var a=p.v[0],f=p.ph==='finit';return {h:a.n,p:a.po,u:Math.round(a.x),y:Math.round(a.y),x:f?1:0,f:f&&a.ok?1:0}},propre:function(s){return {h:X.borne(s.h,0,9999)|0,p:X.borne(s.p,0,9999)|0,u:X.borne(s.u,-500,1e7),y:X.borne(s.y,-50,500),x:s.x?1:0,f:s.f?1:0}},
      finie:function(R,ps){var l=Object.keys(ps);return l.every(function(i){return ps[i].x})||R.m==='course'&&l.some(function(i){return ps[i].h>=25})},ordre:function(R,ps,ids){var k=R.m==='pieces'?'p':'h';return ids.slice().sort(function(a,b){return (ps[b][k]||0)-(ps[a][k]||0)||(ps[b].u||0)-(ps[a].u||0)})}}});
  if(PP.pouv)PP.pouv.act('flap',{pts:function(){var p=PP.flap.etat(),v,k;if(!p||p.ph!=='jeu'||p.salon||p.duo)return 'Lance d\'abord une partie en solo';v=p.v[0];k=v.n+10;v.x=che(p,k-1).x+LC+10;v.n=k;v.y=mil(p,che(p,k),p.t);v.inv=1}});
})();

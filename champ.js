/* Pixel Pause — ce que Casse-Briques et Invasion ont en commun (31/12/2026), par-dessus terrain.js : un ou deux champs de jeu qui s'adaptent à l'écran.
   Un champ s = {W, H : sa taille, r : ses règles, vies, vmax, pts, nb : ce qu'on compte, fini, ok, fx : éclats, n : nom, bot}.
   PP_CHAMP.mk(o, l, G) fait une partie de l champs. G = {pas(s, dt, commande, p), peint(g, s, p), etat(s) → texte du milieu}.
   Règles lues ici : tmax (chrono), inf (vies sans fin), but (premier à). */
window.PP_CHAMP=(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,cl=U.cl,net=PP.net,HB=T.HB,BA=40;
  /* taille d'un champ : large sur ordinateur, haut sur un téléphone vertical, et à deux l'un à côté ou au-dessus de l'autre */
  function taille(n,live){var v=live&&Q.droit();return n>1?v?[560,422]:[560,518]:v?[560,924]:[960,484]}
  function champ(n,live,r,o){var z=taille(n,live);return Object.assign({W:z[0],H:z[1],r:r,vies:r.vies||3,vmax:r.vies||3,pts:0,nb:0,combo:0,t:0,fx:[],mots:[],perdu:0,rnd:T.hasard(r.g||1+Math.floor(Math.random()*1e9))},o)}
  /* où dessiner chaque champ */
  function places(p,W,H,nu){var n=p.ch.length,y=nu?0:HB,v=H>W,l=autres(p),bw=l.length&&!v?200:0,bh=l.length&&v?120:0;
    return p.ch.map(function(s,i){var x0=0,y0=y,w=W-bw,h=H-y-bh;if(n>1){if(v){h=h/2;y0=y+(1-i)*h}else{w=w/2;x0=i*w}if(!nu){y0+=BA;h-=BA}}
      var e=Math.min(w/s.W,h/s.H);return {x:x0+(w-s.W*e)/2,y:y0+(h-s.H*e)/2,e:e,x0:x0,y0:y0,w:w,h:h}})}
  /* un point de l'écran devient un point du champ i */
  function vers(p,C,i,x,y){var z=places(p,C.W,C.H,0)[i];return [(x-z.x)/z.e,(y-z.y)/z.e]}
  function sous(p,C,x,y){var l=places(p,C.W,C.H,0);for(var i=0;i<l.length;i++)if(x>=l[i].x0&&x<=l[i].x0+l[i].w&&y>=l[i].y0-BA&&y<=l[i].y0+l[i].h)return i;return 0}
  function eclats(s,x,y,c,n,v){if(s.fx.length>180)return;for(var i=0;i<n;i++){var a=Math.random()*6.28,q=(.3+Math.random()*.7)*(v||220);s.fx.push({x:x,y:y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,t:1,c:c,r:3+Math.random()*4})}}
  function dit(s,x,y,t,c){if(s.mots.length>7)s.mots.shift();s.mots.push({x:x,y:y,s:t,c:c||'#fff',t:1})}
  function effets(s,dt){var i,f;for(i=s.fx.length-1;i>=0;i--){f=s.fx[i];f.t-=dt*1.8;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-2*dt;f.vy=f.vy*(1-2*dt)+220*dt;if(f.t<=0)s.fx.splice(i,1)}for(i=s.mots.length-1;i>=0;i--){f=s.mots[i];f.t-=dt*1.1;f.y-=34*dt;if(f.t<=0)s.mots.splice(i,1)}if(s.sec>0)s.sec-=dt*3}
  function autres(p){return p.salon&&p.ps?Object.keys(p.ps).filter(function(i){return i!==net.me.id}):[]}
  function voisins(g,p,l,W,H){var v=H>W,x=v?0:W-200,y=v?H-120:HB,w=v?W:200,h=v?120:H-HB,n=l.length;g.fillStyle='#141210';g.fillRect(x,y,w,h);
    l.slice().sort(function(a,b){return (p.ps[b].p||0)-(p.ps[a].p||0)}).forEach(function(id,k){var s=p.ps[id],cw=v?w/Math.min(4,n):w,ch=v?h/Math.ceil(n/4):Math.min(62,h/n),cx=x+(v?(k%4)*cw:0),cy=y+(v?Math.floor(k/4)*ch:k*ch);g.globalAlpha=s.x?.5:1;box(g,cx+5,cy+4,cw-10,ch-8,7,'#26221e');box(g,cx+5,cy+4,6,ch-8,3,Q.couleur(id));
      if(v&&ch>50){lab(g,s.n,cx+cw/2+3,cy+ch*.32,15,'#d8d0c1','center',cw-26);big(g,Q.fr(s.p||0),cx+cw/2+3,cy+ch*.66,25,'#fff',cw-24)}else{lab(g,s.n,cx+20,cy+ch/2,15,'#d8d0c1','left',cw-100);big(g,Q.fr(s.p||0),cx+cw-14,cy+ch/2,23,'#fff',76,'right')}g.globalAlpha=1})}

  function mk(o,l,G){var p=T.partie(o),duel=l.length>1;p.ch=l;l.forEach(function(s,i){s.i=i;s.muet=duel&&s.bot&&!l[0].bot});
    p.bruit=function(s,k){if(!s.muet){p.combo=s.combo;T.bruit(p,k)}};
    p.secoue=function(s,k){s.sec=1;if(!s.muet)T.secoue(p,k)};
    p.sim=function(dt){l.forEach(function(s,i){if(!s.fini){s.t+=dt;G.pas(s,dt,s.bot?null:p.inp[i]||{},p)}effets(s,dt)});var a=l[0],b=l[1];
      if(a.r.tmax&&p.t>=a.r.tmax&&!a.fini)l.forEach(function(s){if(!s.fini){s.fini=1;s.ok=!s.r.but;s.temps=1}});
      if(p.salon){if(a.fini&&p.ph==='jeu'){p.ph='finit';p.t=0}return}
      if(!b){if(a.fini)T.fini(p,!!a.ok,a.temps?'temps':'vies');return}
      if(a.fini||b.fini){p.ga=a.temps?a.pts>=b.pts?0:1:a.fini?a.ok?0:1:b.ok?1:0;T.fini(p,p.duo?true:p.ga===0,'duel')}};
    p.apres=function(dt){l.forEach(function(s){effets(s,dt)})};
    p.dehors=function(){return p.ph==='finit'};
    p.annonceFin=function(){return p.duo?['Joueur '+(p.ga+1)+' gagne !','']:duel?[p.ok?'Tu gagnes !':l[1].n+' gagne !',G.score(l[0])+' – '+G.score(l[1])]:p.ok?[l[0].temps?'Temps écoulé !':'Réussi !',G.fin(l[0])]:['Perdu',p.why==='temps'?'Le temps est écoulé':l[0].raison||'Plus de vies']};
    p.peint=function(g,W,H,nu){var c=p.c,z=places(p,W,H,nu);g.fillStyle=Q.nuance(c,-.78);g.fillRect(0,0,W,H);if(p.dc!==c){p.dc=c;p.dec=((G.mondes||[]).filter(function(m){return m.c===c})[0]||{}).s||'ville'}
      l.forEach(function(s,i){var q=z[i];g.save();g.beginPath();g.rect(q.x,q.y,s.W*q.e,s.H*q.e);g.clip();g.translate(q.x,q.y);g.scale(q.e,q.e);fond(g,s,c,p.dec);G.peint(g,s,p);
        s.fx.forEach(function(f){g.globalAlpha=cl(f.t);g.fillStyle=f.c;g.fillRect(f.x-f.r/2,f.y-f.r/2,f.r,f.r)});g.globalAlpha=1;
        s.mots.forEach(function(m){g.globalAlpha=cl(m.t*2);big(g,Q.trad(m.s),Math.max(60,Math.min(s.W-60,m.x)),m.y,24,m.c)});g.globalAlpha=1;g.restore();
        if(duel&&!nu){box(g,q.x0+4,q.y0-BA+3,q.w-8,BA-6,7,'#26221e');lab(g,s.n,q.x0+18,q.y0-BA/2+1,18,'#fff','left',q.w*.5);big(g,G.score(s),q.x0+q.w-18,q.y0-BA/2+1,25,CO.Y,q.w*.4,'right')}});
      if(duel){g.fillStyle='#141210';if(H>W)g.fillRect(0,(nu?0:HB)+(H-(nu?0:HB))/2-2,W,4);else g.fillRect(W/2-2,0,4,H)}
      if(nu)return;var a=l[0],r=a.r,au=autres(p),d='';if(au.length)voisins(g,p,au,W,H);
      if(r.tmax){var re=p.ph==='jeu'?r.tmax-p.t:p.ph==='carte'?r.tmax:p.reste||0;p.reste=Math.max(0,re);d=Q.duree(Math.ceil(p.reste));if(!r.inf&&!duel)d={v:a.vies,sur:Math.max(a.vmax,a.vies),t:d}}
      else if(!r.inf)d={v:a.vies,sur:Math.max(a.vmax,a.vies),t:p.rec?'Record : '+p.rec:''};
      T.haut(p,g,W,duel?[p.duo?'2 joueurs':'Duel','#3a342c']:[G.etat(a),'#3a342c',CO.Y],d);if(r.tmax&&r.inf&&p.reste<10&&p.ph==='jeu'){box(g,W-84,9,70,38,9,CO.R);big(g,d,W-49,29,25,'#fff')}};
    return p}
  /* un fond sombre et calme, à la couleur du monde */
  function fond(g,s,c,q){var i,gr=g.createLinearGradient(0,0,0,s.H);gr.addColorStop(0,Q.nuance(c,-.72));gr.addColorStop(1,Q.nuance(c,-.86));g.fillStyle=gr;g.fillRect(0,0,s.W,s.H);
    for(i=0;i<46;i++){var z=1+i%3;g.fillStyle='rgba(255,255,255,'+(.07+z*.05)+')';g.fillRect((i*211)%s.W,((i*137)+(s.r.nu0?0:s.t*z*9))%s.H,z,z)}decor(g,s,c,q)}
  /* au loin, une silhouette du monde, très discrète */
  function decor(g,s,c,q){var W=s.W,H=s.H,i,k,n,x,y;for(k=0;k<2;k++){g.fillStyle=Q.nuance(c,k?-.72:-.64);var b=H*(k?1:.96),h=Math.min(H,560)*(k?.2:.32);g.beginPath();
      if(q==='foret'||q==='neige'||q==='volcan'||q==='desert'){n=q==='foret'?(k?16:11):q==='neige'?6:4;n=Math.max(3,Math.round(n*W/960));for(i=-1;i<=n;i++){x=(i+(k?.5:0))*W/n;y=h*(.55+((i*7+k*3+14)%5)*.11);var l=W/n*(q==='foret'?.62:.95);
          if(q==='desert'){g.moveTo(x-l,b+20);g.quadraticCurveTo(x,b-y*1.1,x+l,b+20)}else if(q==='volcan'){g.moveTo(x-l,b+20);g.lineTo(x-l*.18,b-y);g.lineTo(x+l*.18,b-y);g.lineTo(x+l,b+20)}else{g.moveTo(x-l,b+20);g.lineTo(x,b-y);g.lineTo(x+l,b+20)}}g.fill();
        if(q==='neige'&&!k){g.fillStyle='rgba(255,255,255,.16)';g.beginPath();for(i=-1;i<=n;i++){x=i*W/n;y=h*(.55+((i*7+14)%5)*.11);l=W/n*.95;g.moveTo(x,b-y);g.lineTo(x-l*.22,b-y*.77);g.lineTo(x-l*.06,b-y*.84);g.lineTo(x+l*.06,b-y*.74);g.lineTo(x+l*.22,b-y*.77)}g.fill()}}
      else if(q==='mer'){g.moveTo(0,H);for(x=0;x<=W+20;x+=20)g.lineTo(x,b-h*.55+Math.sin(x/(k?70:95)+s.t*(k?.9:-.6))*9);g.lineTo(W+20,H+20);g.lineTo(0,H+20);g.fill()}
      else{n=Math.max(5,Math.round((k?13:9)*W/960));for(i=0;i<n;i++){x=i*W/n;y=h*(.45+((i*5+k*2)%7)*.09);var L=W/n-(q==='ville'?6:0);g.rect(x,b-y,L,y+60);if(q==='chateau')for(var m=0;m<3;m++)g.rect(x+m*L*.4,b-y-9,L*.2,10);if(q==='usine'&&i%3===1){g.rect(x+L*.3,b-y-34,L*.18,36)}if(q==='fete'){g.moveTo(x,b-y);g.lineTo(x+L/2,b-y-L*.5);g.lineTo(x+L,b-y)}}g.fill();
        if(!k&&(q==='ville'||q==='nuit'||q==='chateau')){g.fillStyle='rgba(255,224,138,.13)';for(i=0;i<n;i++){x=i*W/n;y=h*(.45+((i*5)%7)*.09);for(m=0;m<6;m++)if((i*3+m*5)%4<2)g.fillRect(x+12+(m%2)*W/n*.4,b-y+12+(m>>1)*20,7,9)}}}}
    if(q==='nuit'){g.fillStyle='rgba(255,240,200,.1)';g.beginPath();g.arc(W*.82,H*.52,38,0,7);g.fill()}}


  /* commandes : la souris ou le doigt donne la place, le clavier prend le relais */
  function commandes(tir){var VI=[null,null],DO={},FE=[0,0];
    return {vide:function(){VI=[null,null];DO={};FE=[0,0]},
      entree:function(C,p){var K=C.keys;function un(k,a){var x=0,f=FE[k];if(a!==1){if(K.KeyA||K.KeyQ)x--;if(K.KeyD)x++;if(K.Space||a===0&&(K.KeyW||K.KeyZ))f=1}if(a!==0){if(K.ArrowLeft)x--;if(K.ArrowRight)x++;if(K.Enter||K.ArrowUp)f=1}if(x)VI[k]=null;return x?{dx:x,f:f}:VI[k]!=null?{x:VI[k],f:f}:{f:f}}return p.duo?[un(0,0),un(1,1)]:[un(0,2)]},
      pointe:function(p,t,x,y,e,C){var tac=e.pointerType==='touch',i=tac?e.pointerId:'s',k=0;if(t==='up'){if(DO[i]!=null)FE[DO[i]]=0;delete DO[i];return -1}if(p.duo&&!tac)return -1;if(t==='down')DO[i]=p.duo?sous(p,C,x,y):0;if(tac&&DO[i]==null)DO[i]=p.duo?sous(p,C,x,y):0;k=DO[i]||0;if(t==='down'||tac)FE[k]=1;VI[k]=vers(p,C,k,x,y)[0];return t==='down'?k:-1}}}
  /* la place suivante d'une raquette ou d'un vaisseau */
  function mene(o,i,dt,v,m,W){if(i.dx)o.x+=i.dx*v*dt;else if(i.x!=null){var d=i.x-o.x,q=v*4*dt;o.x+=Math.max(-q,Math.min(q,d))}o.x=Math.max(m,Math.min(W-m,o.x))}
  /* en salon, chacun joue chez soi le même tirage : le total décide */
  var sm={etat:function(p){var s=p.ch[0];return {p:s.pts,h:s.nb,x:s.fini?s.ok&&!s.temps?2:1:0}},propre:function(s){return {p:Math.max(0,Math.min(1e7,s.p|0)),h:Math.max(0,Math.min(1e5,s.h|0)),x:s.x===2?2:s.x?1:0}},
    finie:function(R,ps){var l=Object.keys(ps);return l.every(function(i){return ps[i].x})||R.m==='course'&&l.some(function(i){return ps[i].x===2})},
    ordre:function(R,ps,ids){return ids.slice().sort(function(a,b){return (R.m==='course'?(ps[b].x===2)-(ps[a].x===2):0)||(ps[b].p||0)-(ps[a].p||0)})}};
  function ic(c,h){return '<svg class="'+c+'" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  return {champ:champ,mk:mk,eclats:eclats,dit:dit,commandes:commandes,mene:mene,sm:sm,taille:taille,ic:ic,
    ICO:{minute:ic('ic-bl','<path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g>')}};
})();

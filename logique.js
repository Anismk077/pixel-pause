/* Pixel Pause — ce que Démineur, Sudoku, Fusion et Taquin ont en commun (31/12/2026), par-dessus terrain.js et grilles.js :
   un ou deux plateaux, le panneau d'à côté (infos, boutons, robot, joueurs du salon), les courses en salon et la grille partagée.

   PP_LOGIQUE.mk(M, o, to) crée une partie. to = les plateaux (le mien d'abord). Un plateau s : {r: réglages, t, err, vies, gel, fini, ok, why, bot, nom}
   r.vies = nombre de cœurs ; r.pen = secondes bloqué à chaque erreur, à la place des cœurs ; r.tmax = temps limite.
   M, le moteur d'un jeu :
     pas(s,dt,p)          animations        bot(s,dt,p)       le robot joue            prog(s)    avancement de 0 à 1
     dessine(g,s,z,p,o)   dans la zone z    infos(s,p)        [[mot, valeur, alerte]]  tete(s,p)  le texte du bandeau
     outils(s,p,v)        {co: colonnes, h: hauteur d'une rangée, l: [{k, t, on, non, large}]}     outil(p,s,k)
     geste(p,s,t,x,y,z,e) la souris ou le doigt sur le plateau                          cle(p,s,touche,i)
     partage              {photo(p), lit(p,x), act(p,i,action)} : la grille commune d'un salon
   o.suite(p) : le plateau suivant (épreuves en série) ; o.tmax : temps de toute la série ; o.tt : chacun son tour {n:[noms], sc:[0,0], tour, bot}. */
window.PP_LOGIQUE=(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,cl=U.cl,net=PP.net,HB=T.HB,CT=['#e2361b','#2f7fe0'];
  function fond(g,W,H,c,t){PP_MATIERE.fond(g,W,H,c);g.fillStyle='rgba(255,255,255,.06)';for(var i=0;i<11;i++){var r=40+i*23%70,k=(i*.173+t*(.006+i%4*.002))%1,x=(i*197+70)%(W+80)-40,y=H+r-k*(H+r*2);g.save();g.translate(x,y);g.rotate(i+t*.05);g.fillRect(-r/2,-r/2,r,r);g.restore()}}
  function plateau(r,o){return Object.assign({r:r,t:0,err:0,vies:r.vies||3,gel:0,fini:false,ok:false},o)}
  function finit(s,ok,why){if(!s.fini){s.fini=true;s.ok=ok;s.why=why||''}}
  /* une erreur : un cœur de moins, ou quelques secondes sans pouvoir jouer */
  function faute(p,s){s.err++;if(s.r.pen)s.gel=s.r.pen;else if(--s.vies<=0)finit(s,false,'vies');if(!s.bot)T.secoue(p,7)}
  function libre(p,s){return p.live&&p.ph==='jeu'&&!s.bot&&!s.fini&&!(s.gel>0)&&!(p.salon&&p.moi<0)&&!(p.tt&&p.tt.bot!=null&&p.tt.tour===1)}
  function secs(v){return String(Math.round(v*10)/10).replace('.',',')+' s'}
  function temps(v){return v<60?Math.floor(v)+' s':Q.duree(v)}

  function mk(M,o,to){var p=T.partie(Object.assign({M:M,to:to,score:0,sc:[],vu:[],gl:[],acts:[],na:0,own:CT},o));
    to.forEach(function(s){s.p=p});
    p.sim=function(dt){var a=p.to[0],i;
      p.to.forEach(function(s){if(!s.fini){s.t+=dt;if(s.gel>0)s.gel-=dt;if(s.r.tmax&&s.t>=s.r.tmax)finit(s,!!s.r.score,'temps');else if(s.bot)M.bot(s,dt,p)}M.pas(s,dt,p)});a=p.to[0];
      if(p.partage&&net.isHost)hoteActes(p,dt);
      if(p.tmax!=null&&p.t>=p.tmax){T.fini(p,true,'temps');return}
      if(p.tt){var q=p.tt;if(q.fini){if(q.sc[0]===q.sc[1])p.eg=1;T.fini(p,q.bot==null||q.sc[0]>q.sc[1],'tour');return}if(q.bot!=null&&q.tour===1&&!q.pause){q.att=(q.att||0)+dt;if(q.att>.9){q.att=0;M.tourBot(p,a)}}if(q.pause>0)q.pause-=dt;if(q.pause<0)q.pause=0;return}
      if(p.suite&&a.fini){p.apS=(p.apS||0)+dt;if(p.apS<(a.ok?.7:1.2))return;p.apS=0;if(a.ok)p.score++;else{p.vies--;if(p.vies<=0){T.fini(p,p.score>0,'vies');return}}var b=p.suite(p);b.p=p;p.to[0]=b;if(!p.live)b.bot=a.bot;return}
      if(p.salon){if(a.fini&&!p.partage&&p.ph==='jeu'){p.ph='finit';p.t=0}return}
      if(p.to.length<2){if(a.fini)T.fini(p,a.ok,a.why);return}
      i=p.to[1];if(a.fini||i.fini){p.ga=a.fini?a.ok?0:1:i.ok?1:0;T.fini(p,p.duo?true:!p.ga,'duel')}};
    p.apres=function(dt){p.to.forEach(function(s){M.pas(s,dt,p)})};
    p.dehors=function(){return p.ph==='finit'&&!p.partage&&!p.to[0].ok};
    p.annonceFin=function(){var a=p.to[0],q=p.tt;if(q)return [p.eg?'Égalité !':q.sc[0]>q.sc[1]?q.bot==null?q.n[0]+' gagne !':'Tu gagnes !':q.n[1]+' gagne !',q.sc[0]+' à '+q.sc[1]];
      if(p.duo)return ['Joueur '+(p.ga+1)+' gagne !',''];if(p.to.length>1)return [p.ok?'Tu gagnes !':p.to[1].nom+' gagne !',''];
      if(p.why==='temps'&&p.ok)return ['Temps écoulé !',''];return [p.ok?M.bravo||'Réussi !':'Perdu',p.ok?'':PQ[p.why]||'']};
    p.ou=function(W,H){return [H>W?W/2:p._z&&p._z[0]?p._z[0].x+p._z[0].w/2:W/2,HB+(H>W?100:40)]};
    p.peint=function(g,W,H,nu){peint(p,g,W,H,nu)};
    return p}
  var PQ={vies:'Plus de cœurs',temps:'Le temps est écoulé',bloque:'Plus aucun coup possible',coups:'Plus de coups'};

  /* ---------- la grille partagée d'un salon : chaque joueur envoie ses derniers coups numérotés, le chef les joue une fois ---------- */
  function envoie(p,a){p.acts.push([++p.na].concat(a));if(p.acts.length>8)p.acts.shift()}
  function hoteActes(p,dt){p.ids.forEach(function(id,i){if(p.gl[i]>0)p.gl[i]-=dt;var q=p.inp[i];if(!q||!q.q)return;q.q.forEach(function(a){if(a[0]>(p.vu[i]||0)){p.vu[i]=a[0];if(!(p.gl[i]>0)&&!p.to[0].fini){p.M.partage.act(p,i,a);p.neuf=1}}})});var s=p.to[0];s.gel=p.gl[p.moi]||0;if(s.fini||p.t>600)T.fini(p,true,'fin')}
  /* sm d'un jeu : fait(m, moi) crée la partie du mode choisi ; score(R) = vrai si le meilleur score gagne (sinon le premier qui finit) */
  function salon(M,o){var sm={max:8,chef:false,fait:function(m,moi){sm.chef=!!(o.commun&&o.commun(m.R));var p=o.fait(m,moi);p.partage=sm.chef;p.noms=m.noms;p.ids=m.ids;if(sm.chef){p.sc=m.ids.map(function(){return 0});p.own=m.ids.map(function(i){return Q.couleur(i)});p.gl=[]}return p},
      etat:function(p){var a=p.to[0];return {p:Math.round((p.suite?0:M.prog(a))*1000),s:p.suite?p.score:a.score||0,x:p.ph==='finit'||a.fini&&!p.suite?1:0,o:a.fini&&a.ok&&!p.suite?1:0}},
      propre:function(s){if(sm.chef)return {q:(Array.isArray(s.q)?s.q:[]).slice(0,8).map(function(a){return (Array.isArray(a)?a:[]).slice(0,4).map(function(v){return v|0})})};return {p:s.p|0,s:Math.max(0,s.s|0),x:s.x?1:0,o:s.o?1:0}},
      finie:function(R,ps){var l=Object.keys(ps);return l.every(function(i){return ps[i].x})||!o.score(R)&&l.some(function(i){return ps[i].o})},
      ordre:function(R,ps,ids){var sc=o.score(R);return ids.slice().sort(function(a,b){a=ps[a];b=ps[b];return sc?(b.s||0)-(a.s||0):(b.o||0)-(a.o||0)||(b.p||0)-(a.p||0)})},
      photo:function(p,f){p.tP=(p.tP||0)+1;if(!f&&!p.neuf&&!p.ev.length&&p.tP%15)return null;p.neuf=0;return Object.assign({sc:p.sc,gl:p.ids.map(function(q,i){return Math.max(0,Math.round((p.gl[i]||0)*10)/10)}),fi:p.to[0].fini?1:0},M.partage.photo(p))},
      lit:function(p,x){p.sc=x.sc||[];p.gl=x.gl||[];p.to[0].gel=p.gl[p.moi]||0;M.partage.lit(p,x);if(x.fi)p.to[0].fini=true},
      lisse:function(p,dt){var s=p.to[0];s.t+=dt;if(s.gel>0)s.gel-=dt;M.pas(s,dt,p)},part:function(){},
      classe:function(p){var l=p.ids.map(function(id,i){return {id:id,s:p.sc[i]||0}}).sort(function(a,b){return b.s-a.s}),q=l.length>2?3:1;return l.map(function(x){var k=l.filter(function(y){return y.s>x.s}).length;return {id:x.id,pt:x.s>0?Math.max(0,q-k):0}})}};return sm}

  /* ---------- où va quoi ---------- */
  function outils(p){return p.M.outils?p.M.outils(p.to[0],p,0):null}
  function rangs(b){var n=0;b.l.forEach(function(x){n+=x.large||1});return Math.ceil(n/b.co)}
  function autresN(p){return p.salon&&p.ids?p.partage?p.ids.length:p.ids.length-(p.moi>=0?1:0):0}
  function plan(p,W,H,nu){var v=H>W,n=p.to.length,L={v:v,z:[]},b,h,na=autresN(p);
    if(nu){L.z=n>1?[{x:16,y:16,w:456,h:508},{x:488,y:16,w:456,h:508}]:[{x:16,y:16,w:928,h:508}];return L}
    if(p.duo){if(v){h=(H-HB)/2;L.z=[{x:12,y:HB+52,w:W-24,h:h-62},{x:12,y:HB+h+52,w:W-24,h:h-62}]}else L.z=[{x:14,y:HB+50,w:W/2-28,h:H-HB-62},{x:W/2+14,y:HB+50,w:W/2-28,h:H-HB-62}];L.nom=1;return L}
    b=outils(p);
    if(v){L.inf={x:12,y:HB+8,w:W-24,h:54};var yb=H-10;if(n>1||na){h=n>1?150:Math.ceil(na/2)*30+14;L.aut={x:12,y:yb-h,w:W-24,h:h};yb-=h+8}if(p.tt){L.aut={x:12,y:yb-62,w:W-24,h:62};yb-=70}
      if(b){var hr=b.hv||62;h=(p.M.rv?p.M.rv(b):rangs(b))*(hr+6)-6;L.out={x:12,y:yb-h,w:W-24,h:h,hr:hr,co:b.cv||b.co};yb-=h+8}var y0=HB+70;L.z=[{x:10,y:y0,w:W-20,h:yb-y0}]}
    else{var pw=p.M.pan||226,x=W-pw-12,y=HB+10,ni=p.M.infos(p.to[0],p).length;L.z=[{x:12,y:HB+10,w:W-pw-36,h:H-HB-20}];L.inf={x:x,y:y,w:pw,h:ni*29+12};y+=L.inf.h+8;if(b){hr=b.h||52;h=rangs(b)*(hr+6)-6;L.out={x:x,y:y,w:pw,h:h,hr:hr,co:b.co};y+=h+8}L.aut={x:x,y:y,w:pw,h:H-10-y}}
    return L}
  function poseB(b,z){var l=[],c=0,y=z.y,w=(z.w-(z.co-1)*6)/z.co;b.l.forEach(function(q){var k=Math.min(z.co,q.large||1);if(c+k>z.co){c=0;y+=z.hr+6}l.push(Object.assign({x:z.x+c*(w+6),y:y,w:w*k+6*(k-1),h:z.hr},q));c+=k});return l}
  function bouton(g,b){g.globalAlpha=b.non?.38:1;box(g,b.x,b.y,b.w,b.h,10,b.on?'#fff':'#1b1815');var c=b.on?CO.K:'#fff',m=b.y+b.h/2;if(b.des)b.des(g,b,c);else if(b.gros){big(g,b.t,b.x+b.w/2,m-(b.s!=null&&b.h>44?5:0),Math.min(34,b.h*.62),c,b.w-10);if(b.s!=null&&b.h>44)lab(g,b.s,b.x+b.w/2,b.y+b.h-10,12,b.on?'#5b5348':'#a79c88')}else lab(g,b.t,b.x+b.w/2,m,17,c,'center',b.w-14);g.globalAlpha=1}
  function modeTete(p){var q=p.tt;if(q)return [q.tour===0&&q.bot!=null?'À toi de jouer':q.bot!=null?q.n[1]+' réfléchit':'Au tour de '+q.n[q.tour],CT[q.tour],'#fff'];var a=p.to[0],t=p.suite?p.score+' '+(p.score>1?p.unites:p.unite):p.duo?'2 joueurs':p.M.tete(a,p);return [t,'#3a342c',CO.Y]}
  function peint(p,g,W,H,nu){var L=plan(p,W,H,nu),v=L.v,a=p.to[0],i;fond(g,W,H,p.c,p.h);p._z=L.z;p._b=[];
    p.to.slice(0,L.z.length).forEach(function(s,k){p.M.dessine(g,s,L.z[k],p,{nu:nu,i:k});gele(g,s,L.z[k])});
    if(nu){if(p.to.length>1){g.fillStyle='rgba(20,18,16,.35)';g.fillRect(W/2-2,0,4,H)}T.peintFx(p,g);return}
    T.peintFx(p,g);
    if(L.nom)p.to.forEach(function(s,k){var z=L.z[k],x=z.x+z.w/2;box(g,x-150,z.y-42,300,36,9,'rgba(20,18,16,.88)');lab(g,s.nom||'Joueur '+(k+1),x-138,z.y-23,18,'#fff','left',150);big(g,p.M.tete(s,p),x+138,z.y-24,22,CO.Y,120,'right')});
    if(L.inf){var l=p.M.infos(a,p);box(g,L.inf.x,L.inf.y,L.inf.w,L.inf.h,12,'#1b1815');if(v){var w=L.inf.w/l.length;l.forEach(function(q,k){lab(g,q[0],L.inf.x+w*(k+.5),L.inf.y+15,14,'#bdb4a5','center',w-8);big(g,q[1],L.inf.x+w*(k+.5),L.inf.y+36,24,q[2]?'#ff6a4a':'#fff',w-10)})}else l.forEach(function(q,k){var y=L.inf.y+20+k*29;lab(g,q[0],L.inf.x+14,y,16,'#bdb4a5','left',L.inf.w*.55);big(g,q[1],L.inf.x+L.inf.w-14,y,22,q[2]?'#ff6a4a':'#fff',L.inf.w*.45,'right')})}
    if(L.out){p._b=poseB(outils(p),L.out);p._b.forEach(function(b){bouton(g,b)})}
    if(L.aut)autour(p,g,L.aut,v);
    var d=null;if(p.suite&&p.vies!=null&&p.v0)d={v:p.vies,sur:p.v0,t:p.tmax!=null?Q.duree(Math.ceil(Math.max(0,p.tmax-(p.ph==='jeu'?p.t:0)))):''};else if(p.tmax!=null)d=Q.duree(Math.ceil(Math.max(0,p.tmax-(p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tmax))));
      else if(p.L&&p.L.s3){var x=p.L.cr==='t'?a.t:a.coups||0;d={e:x<=p.L.s3?3:x<=p.L.s2?2:1}}else if(!p.tt&&!p.duo&&!a.r.pen&&!(p.M.sansV&&p.M.sansV(a)))d={v:a.vies,sur:a.r.vies||3};else if(p.rec&&!v)d='Record : '+p.rec;
    T.haut(p,g,W,modeTete(p),d)}
  function gele(g,s,z){if(!(s.gel>0)||s.fini)return;var w=230,x=z.x+z.w/2,y=z.y+z.h/2;g.globalAlpha=.94;box(g,x-w/2,y-34,w,68,12,'#1b1815');g.globalAlpha=1;big(g,'Bloqué '+Math.ceil(s.gel)+' s',x,y-1,34,'#ff6a4a',w-24)}
  /* le robot en petit, les deux scores, ou les autres joueurs du salon */
  function autour(p,g,z,v){var i,b;
    if(p.tt){var q=p.tt,w=(z.w-8)/2,h=Math.min(z.h,v?62:104);q.n.forEach(function(n,k){var x=v?z.x+k*(w+8):z.x,y=v?z.y:z.y+k*(h+8);var W=v?w:z.w;if(q.tour===k&&p.ph==='jeu')box(g,x-3,y-3,W+6,h+6,14,'#fff');box(g,x,y,W,h,12,'#1b1815');box(g,x,y,10,h,5,CT[k]);lab(g,n,x+24,y+h/2,18,'#fff','left',W-100);big(g,q.sc[k],x+W-18,y+h/2,v?36:46,CT[k]==='#e2361b'?'#ff6a4a':'#6fb0ff',70,'right')});return}
    if(p.to.length>1){b=p.to[1];if(z.h<70)return;box(g,z.x,z.y,z.w,z.h,12,'#1b1815');var m=p.M.prog(b);
      if(v){lab(g,b.nom,z.x+16,z.y+30,19,'#fff','left',z.w-190);barre(g,z.x+16,z.y+54,z.w-200,m,'#ff6a4a');lab(g,'Toi',z.x+16,z.y+90,19,'#fff','left');barre(g,z.x+16,z.y+114,z.w-200,p.M.prog(p.to[0]),CO.Y);p.M.dessine(g,b,{x:z.x+z.w-166,y:z.y+8,w:158,h:z.h-16},p,{petit:1})}
      else{lab(g,b.nom,z.x+14,z.y+18,17,'#fff','left',z.w-80);big(g,Math.round(m*100)+' %',z.x+z.w-14,z.y+17,20,'#ff6a4a',60,'right');barre(g,z.x+14,z.y+32,z.w-28,m,'#ff6a4a');if(z.h>110)p.M.dessine(g,b,{x:z.x+10,y:z.y+50,w:z.w-20,h:z.h-60},p,{petit:1})}return}
    var l;if(p.salon&&p.ids){l=p.partage?p.ids.map(function(id,i){return {n:p.noms[id],c:p.own[i],t:p.sc[i]||0,k:(p.sc[i]||0)/Math.max(1,Math.max.apply(null,p.sc)),moi:id===net.me.id}}).sort(function(a,b){return b.t-a.t}):Object.keys(p.ps||{}).filter(function(i){return i!==net.me.id}).map(function(i){var s=p.ps[i],sc=p.score2;return {n:s.n,c:Q.couleur(i),t:s.o?'Fini':s.x&&!sc?'Éliminé':sc?s.s||0:Math.round((s.p||0)/10)+' %',k:sc?(s.s||0)/Math.max(1,p.score,p.to[0].score||0,Math.max.apply(null,Object.keys(p.ps).map(function(j){return p.ps[j].s||0}))):(s.p||0)/1000,x:s.x&&!s.o}});
      if(!l.length)return;var co=v&&l.length>1?2:1,li=Math.ceil(l.length/co),hh=Math.min(v?30:40,(z.h-14)/li),cw=z.w/co;box(g,z.x,z.y,z.w,li*hh+14,12,'#1b1815');l.forEach(function(q,i){var x=z.x+(i%co)*cw+12,y=z.y+7+Math.floor(i/co)*hh,w=cw-24;g.globalAlpha=q.x?.45:1;lab(g,q.n,x,y+hh*.38,Math.min(16,hh*.55),q.moi?CO.Y:'#fff','left',w-62);lab(g,q.t,x+w,y+hh*.38,Math.min(16,hh*.55),'#fff','right',58);barre(g,x,y+hh*.74,w,q.k,q.c,4);g.globalAlpha=1});return}
    if(p.M.modele&&!p.salon)p.M.modele(g,p.to[0],z,p,v)}
  function barre(g,x,y,w,k,c,h){h=h||10;box(g,x,y,w,h,h/2,'#3a342c');if(k>0)box(g,x,y,Math.max(h,w*cl(k)),h,h/2,c)}

  /* ---------- souris, doigt, clavier ---------- */
  function pointe(p,t,x,y,e){if(!p._z)return;var id=e.pointerId||0,G=p.gr||(p.gr={}),i,z,s;if(p.ph!=='jeu')return;
    if(t==='down'){if(e.pointerType!=='mouse'&&e.preventDefault)e.preventDefault();for(i=0;i<p._b.length;i++){var b=p._b[i];if(x>=b.x-3&&x<=b.x+b.w+3&&y>=b.y-3&&y<=b.y+b.h+3){if(!b.non&&(libre(p,p.to[0])||b.tjs))p.M.outil(p,p.to[0],b.k);return}}
      for(i=0;i<p._z.length;i++){z=p._z[i];s=p.to[i];if(s&&!s.bot&&(p.duo||i===0)&&x>=z.x-12&&x<=z.x+z.w+12&&y>=z.y-12&&y<=z.y+z.h+12){G[id]=i;p.M.geste(p,s,'down',x,y,z,e);return}}return}
    i=G[id];if(i==null){if(t==='move'&&e.pointerType!=='touch'&&p.to[0]&&!p.duo)p.M.geste(p,p.to[0],'vise',x,y,p._z[0],e);return}
    p.M.geste(p,p.to[i],t,x,y,p._z[i],e);if(t==='up')delete G[id]}
  function cle(p,c,on){if(!on||p.ph!=='jeu')return;if(p.duo){var g={KeyW:'ArrowUp',KeyZ:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyQ:'ArrowLeft',KeyD:'ArrowRight'}[c];if(g)p.M.cle(p,p.to[0],g,0);else p.M.cle(p,p.to[1],c,1);return}p.M.cle(p,p.to[0],c,0)}

  /* ---------- les réglages communs d'un jeu ---------- */
  function jeu(d){var M=d.M;
    return T.jeu(Object.assign({debout:[540,1040],couche:[960,540],avance:45,avanceN:45,
      entree:function(C,p){return p.partage?[{q:p.acts}]:[0]},pointe:pointe,touche:cle,
      etoiles:function(p){var L=p.L,a=p.to[0];if(L.s3){var x=L.cr==='t'?a.t:a.coups||0;return x<=L.s3?3:x<=L.s2?2:1}return a.err?a.err>1?1:2:3},
      rate:function(p){return p.L.boss&&p.to[1]&&p.to[1].ok?'Le robot a fini avant toi':PQ[p.why==='duel'?p.to[0].why:p.why]||''}},d))}
  /* une fin de partie avec un record : v = ma valeur, bas = le plus petit gagne, f = comment l'écrire */
  function record(C,k,v,bas,f){var nb=v>0&&C.best(k,v,bas),r=C.best(k);return {nb:!!nb,h:Q.record(nb,r?f(r):'—')}}
  function boss(x){return x===5||x===11}
  return {mk:mk,plateau:plateau,finit:finit,faute:faute,libre:libre,jeu:jeu,salon:salon,envoie:envoie,record:record,boss:boss,fond:fond,barre:barre,secs:secs,temps:temps,bouton:bouton,CT:CT}
})();

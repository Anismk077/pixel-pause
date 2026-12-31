/* Pixel Pause — Fusion (refait le 31/12/2026). Déroulé, panneau et salon : logique.js ; menu et parcours : grilles.js.
   Un plateau s : n × n cases. g[i] = 0 ou une tuile {v, x, y (affichés), gl: gelée, bo: coups avant l'explosion, p: petit rebond}. ro[i] = rocher.
   Réglages r : but {k:'tuile', v} | {k:'cmd', l:[[valeur, combien]…]} | {k:'pts', v}, ro, gl (tuiles gelées), bo (bombes), deux (deux tuiles par coup), cmax (coups), tmax, ann (retours en arrière). */
(function(){
  'use strict';
  var X=PP_LOGIQUE,T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,cl=U.cl,ID='mjfusion',PM=12;
  var DIF=T.dif([{t:'Une grande grille de 5 × 5',r:{n:5},cle:'facile'},{t:'La grille classique de 4 × 4',r:{n:4},cle:'solo'},{t:'4 × 4, avec un rocher au milieu',r:{n:4,ro:1},cle:'dur'},{t:'4 × 4, avec deux rochers',r:{n:4,ro:2},cle:'exp'}]);
  var TC={2:['#efe3cd','#5b4a36'],4:['#ecd3a2','#5b4a36'],8:['#f5b35c','#3b2410'],16:['#f28c3a','#fff'],32:['#ec6438','#fff'],64:['#d93a20','#fff'],128:['#c22f6b','#fff'],256:['#8a4bd8','#fff'],512:['#4557d6','#fff'],1024:['#1f8fc4','#fff'],2048:['#129a72','#fff'],4096:['#1b1815','#f3c623'],8192:['#1b1815','#5fe0a0']};
  function teinte(v){return TC[v]||['#1b1815','#ff8a6a']}
  var WO=[{n:'L\'atelier',c:'#b8690c',s:'ville',t:'Deux tuiles pareilles qui se touchent n\'en font plus qu\'une',k:'x'},
    {n:'La boulangerie',c:'#a5562b',s:'bonbon',t:'Nouveau : prépare toutes les tuiles de la commande',k:'cmd'},
    {n:'La carrière',c:'#7a6a4a',s:'desert',t:'Nouveau : des rochers bloquent les tuiles',k:'ro'},
    {n:'La ruche',c:'#c98a00',s:'champi',t:'Nouveau : une toute petite grille de 3 × 3',k:'mini'},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : des tuiles gelées, colle-leur la même pour les libérer',k:'gl'},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : tes coups sont comptés',k:'cmax'},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : le temps est compté',k:'temps'},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : des bombes, fusionne-les avant zéro',k:'bo'},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : deux tuiles arrivent à chaque coup',k:'deux'},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Toutes les surprises mélangées',k:''}],NB=WO.length*PM;
  var REG={x:'Glisse les tuiles, deux pareilles qui se touchent s\'additionnent',cmd:'Fabrique toutes les tuiles demandées, dans l\'ordre que tu veux',ro:'Les tuiles s\'arrêtent contre les rochers',mini:'Neuf cases seulement, réfléchis avant de glisser',gl:'Une tuile gelée ne bouge pas : colle-lui la même pour la libérer',cmax:'Tes coups sont comptés, n\'en gâche pas',temps:'Vite, le chrono tourne',bo:'Une bombe explose à zéro : fusionne-la avant',deux:'Deux tuiles arrivent à chaque coup'},
    NOM={x:'La tuile',cmd:'La commande',ro:'Les rochers',mini:'Petite grille',gl:'Tuiles gelées',cmax:'Coups comptés',temps:'Contre la montre',bo:'Les bombes',deux:'Deux par deux'};

  /* ---------- les règles, sans dessin : v = valeurs, f = cases fixes (1 gelée, 2 rocher) ---------- */
  function ligne(n,d,a,b){return d===0?b*n+a:d===1?(n-1-b)*n+a:d===2?a*n+b:a*n+n-1-b} /* d : 0 haut, 1 bas, 2 gauche, 3 droite ; b = 0 contre le mur */
  function glisse(v0,f0,n,d){var v=v0.slice(),f=f0.slice(),got=0,mv=[],a,b;for(a=0;a<n;a++){var c=0,der=-1,fu=false;for(b=0;b<n;b++){var i=ligne(n,d,a,b);if(f[i]===2){c=b+1;der=-1;continue}if(!v[i])continue;
        if(f[i]===1){c=b+1;der=i;fu=false;continue}
        if(der>=0&&!fu&&v[der]===v[i]){v[der]*=2;got+=v[der];v[i]=0;f[der]=0;fu=true;mv.push([i,der,1])}
        else{var j=ligne(n,d,a,c);if(j!==i){v[j]=v[i];v[i]=0;mv.push([i,j,0])}der=j;fu=false;c++}}}
    return {v:v,f:f,got:got,mv:mv}}
  function fixes(s){return s.g.map(function(t,i){return s.ro[i]?2:t&&t.gl?1:0})}
  function vals(s){return s.g.map(function(t){return t?t.v:0})}
  function coups(v,f,n){var l=[];for(var d=0;d<4;d++)if(glisse(v,f,n,d).mv.length)l.push(d);return l}
  /* le robot : garde les grosses tuiles dans un coin, essaie chaque coup puis les tuiles qui peuvent arriver */
  function serpent(n){var l=[];for(var y=0;y<n;y++)for(var x=0;x<n;x++)l.push(y%2?n*(y+1)-1-x:y*n+x);return l.map(function(k){return Math.pow(n>4?.72:.58,k)})}
  var PO={};function note(v,f,n){var P=PO[n]||(PO[n]=serpent(n)),a=0,b=0,vi=0,m=0,i;for(i=0;i<v.length;i++){if(f[i]===2)continue;if(!v[i]){vi++;continue}a+=v[i]*P[i];b+=v[i]*P[(i%n)*n+((i/n)|0)];if(v[i]>m)m=v[i]}return Math.max(a,b)+vi*m*.055+(vi<2?-m*.12:0)}
  function pense(v,f,n,prof){var b=-1e9,bd=-1,d,r,i,k;for(d=0;d<4;d++){r=glisse(v,f,n,d);if(!r.mv.length)continue;var x=r.got*.12;if(prof>0){var vi=[];for(i=0;i<v.length;i++)if(!r.v[i]&&r.f[i]!==2)vi.push(i);var pas=Math.max(1,Math.floor(vi.length/3)),s=0,q=0;for(k=0;k<vi.length;k+=pas){r.v[vi[k]]=2;var z=pense(r.v,r.f,n,prof-1);s+=z.d<0?-b/9-500:z.n;q++;r.v[vi[k]]=0}x+=s/q}else x+=note(r.v,r.f,n);if(x>b){b=x;bd=d}}return {d:bd,n:b}}

  /* ---------- un plateau ---------- */
  function neuf(r,rnd){var n=r.n||4,N=n*n,s=X.plateau(r,{n:n,g:[],ro:[],rnd:rnd||Math.random,coups:0,score:0,fait:{},hist:[],ann:r.ann==null?3:r.ann,fan:[],max:2}),i,l;for(i=0;i<N;i++){s.g.push(0);s.ro.push(0)}
    var mil=[];for(i=0;i<N;i++){var x=i%n,y=(i/n)|0;if(x&&y&&x<n-1&&y<n-1)mil.push(i)}l=U.mel(s.rnd,mil);for(i=0;i<(r.ro||0)&&i<l.length;i++)s.ro[l[i]]=1;
    for(i=0;i<(r.gl||0);i++)ajoute(s,Math.pow(2,2+Math.floor(s.rnd()*(r.glm||2))),1);ajoute(s);ajoute(s);return s}
  function ajoute(s,v,gl){var l=[],i;for(i=0;i<s.g.length;i++)if(!s.g[i]&&!s.ro[i])l.push(i);var a=s.rnd(),b=s.rnd();if(!l.length)return;i=l[Math.floor(a*l.length)];var t={v:v||(b<.9?2:4),x:i%s.n,y:(i/s.n)|0,p:0,nv:1};if(gl)t.gl=1;s.g[i]=t;
    if(s.r.bo&&!gl&&s.coups>3){s.pb=(s.pb||s.r.bo)-1;if(s.pb<=0){s.pb=s.r.bo;t.bo=s.r.bt||12;t.v=b<.6?2:4}}}
  function joue(p,s,d){if(s.fini)return false;var r=glisse(vals(s),fixes(s),s.n,d);if(!r.mv.length)return false;
    if(!s.bot&&s.ann>0){s.hist.push({g:s.g.map(function(t){return t?{v:t.v,gl:t.gl,bo:t.bo}:0}),score:s.score,fait:Object.assign({},s.fait),vies:s.vies,err:s.err});if(s.hist.length>6)s.hist.shift()}
    /* les coups sont rangés du mur vers le milieu : chaque case d'arrivée est déjà libre */
    var gros=0;r.mv.forEach(function(m){var t=s.g[m[0]];if(m[2]){var o=s.g[m[1]];s.fan.push({v:t.v,x:t.x,y:t.y,bx:m[1]%s.n,by:(m[1]/s.n)|0,t:0});o.v*=2;if(o.gl)s.lib=(s.lib||0)+1;o.gl=0;o.bo=0;o.p=.18;gros=Math.max(gros,o.v);s.fait[o.v]=(s.fait[o.v]||0)+1;s.g[m[0]]=0}else{s.g[m[1]]=t;s.g[m[0]]=0}});
    s.coups++;s.score+=r.got;s.max=Math.max(s.max,gros);ajoute(s);if(s.r.deux)ajoute(s);
    if(!s.bot){var k=gros?Math.log(gros)/Math.LN2:0;if(gros){Q.son(200*Math.pow(1.122,k*1.6),260*Math.pow(1.122,k*1.6),.13,.15,'triangle',.05);if(gros>=128)Q.son(400*Math.pow(1.122,k),600*Math.pow(1.122,k),.2,.08,'sine',.1)}else Q.son(260,200,.06,.07,'triangle')}
    if(gros>=64&&gros>(s.vumax||32)){s.vumax=gros;if(!s.bot&&p.live&&gros>=128)T.dit(p,'Tuile '+gros+' !',teinte(gros)[0]==='#1b1815'?CO.Y:'#fff')}
    s.g.forEach(function(t,i){if(t&&t.bo&&!t.nv&&--t.bo<=0){s.g[i]=0;s.bx={i:i,t:0};X.faute(p,s);if(!s.bot){T.bruit(p,'boum');T.dit(p,s.r.pen?'Une bombe a sauté !':'Une bombe a sauté ! Un cœur de moins','#ff8a6a')}}if(t)t.nv=0});
    verifie(p,s);return true}
  function manque(s){var b=s.r.but,l=[];if(b&&b.k==='cmd')b.l.forEach(function(q){l.push([q[0],Math.max(0,q[1]-(s.fait[q[0]]||0)),q[1]])});return l}
  function verifie(p,s){if(s.fini)return;var b=s.r.but,ok=b&&(b.k==='tuile'?s.max>=b.v:b.k==='cmd'?manque(s).every(function(q){return !q[1]}):s.score>=b.v);if(ok){X.finit(s,true);return}
    if(s.r.cmax&&s.coups>=s.r.cmax){X.finit(s,false,'coups');return}
    if(!coups(vals(s),fixes(s),s.n).length){if(!s.bot&&s.ann>0&&s.hist.length&&!s.r.pen){s.coince=1;T.dit(p,'Bloqué ! Reviens en arrière','#ff8a6a')}
      else if(s.r.pen){/* en duel : la grille se vide de ses petites tuiles, au prix de quelques secondes */s.err++;s.gel=s.r.pen;var l=s.g.map(function(t,i){return t?[t.v,i]:null}).filter(Boolean).sort(function(a,b){return a[0]-b[0]});l.slice(0,Math.ceil(l.length*.5)).forEach(function(q){s.g[q[1]]=0});if(!s.bot)T.dit(p,'Plus de place ! 4 secondes','#ff8a6a')}
      else X.finit(s,!!s.r.score,'bloque')}else s.coince=0}
  function annule(p,s){if(!s.hist.length||s.ann<=0||s.fini)return;var h=s.hist.pop();s.ann--;s.g=h.g.map(function(t,i){return t?Object.assign({x:i%s.n,y:(i/s.n)|0,p:0},t):0});s.score=h.score;s.fait=h.fait;s.vies=h.vies;s.err=h.err;s.coince=0;s.fan=[];Q.son(600,300,.12,.12,'triangle')}

  /* ---------- dessin ---------- */
  function cadre(s,z){var cs=Math.floor(Math.min(z.w-16,z.h-16,s.n===3?430:9999)/s.n);return {cs:cs,x:z.x+(z.w-cs*s.n)/2,y:z.y+(z.h-cs*s.n)/2}}
  function rond(g,x,y,w,h,q,c){box(g,x,y,w,h,q,c)}
  function tuile(g,x,y,c,t,k,o){var q=teinte(t.v),e=c*.055,w=c-2*e,s=k==null?1:k;g.save();g.translate(x+c/2,y+c/2);g.scale(s,s);g.translate(-w/2,-w/2);
    if(!o)rond(g,0,c*.05,w,w,c*.12,Q.nuance(q[0],-.35));rond(g,0,0,w,w-c*.01,c*.12,t.gl?'#cfe9f5':q[0]);if(!o){g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.moveTo(c*.12,c*.045);g.lineTo(w-c*.12,c*.045);g.lineTo(w-c*.16,c*.085);g.lineTo(c*.16,c*.085);g.fill()}
    var n=String(t.v).length,z=c*(n<2?.56:n<3?.5:n<4?.4:.31);if(c>13)big(g,t.v,w/2,w/2,z,t.gl?'#4a86a8':q[1]);
    if(t.gl&&c>24){g.strokeStyle='#8cc4de';g.lineWidth=c*.05;g.strokeRect(c*.07,c*.07,w-c*.14,w-c*.14);g.lineWidth=c*.025;g.beginPath();g.moveTo(c*.12,c*.34);g.lineTo(c*.34,c*.12);g.moveTo(w-c*.12,w-c*.3);g.lineTo(w-c*.3,w-c*.12);g.stroke()}
    if(t.bo&&c>24){U.circ(g,w-c*.13,c*.13,c*.19,t.bo<4?'#e2361b':'#1b1815');big(g,t.bo,w-c*.13,c*.13,c*.24,'#fff')}g.restore()}
  function dessine(g,s,z,p,o){var K=cadre(s,z),c=K.cs,n=s.n,i,m=c*.08,dx=s.sec>0&&!o.petit?Math.sin(s.sec*60)*s.sec*20:0;if(o.petit)box(g,K.x-m-2,K.y-m-2,c*n+2*m+4,c*n+2*m+4,c*.16,'#1b1815');else PP_MATIERE.cadre(g,K.x-m-8,K.y-m-8,c*n+2*m+16,c*n+2*m+16,c*.18,'#241f1b');
    for(i=0;i<n*n;i++){var x=K.x+i%n*c,y=K.y+((i/n)|0)*c,e=c*.055;if(s.ro[i]){rond(g,x+e,y+e,c-2*e,c-2*e,c*.12,'#4a433a');if(c>24){g.fillStyle='#7d7263';g.beginPath();g.moveTo(x+c*.2,y+c*.78);g.lineTo(x+c*.28,y+c*.4);g.lineTo(x+c*.52,y+c*.22);g.lineTo(x+c*.78,y+c*.42);g.lineTo(x+c*.82,y+c*.78);g.fill();g.fillStyle='#968a79';g.beginPath();g.moveTo(x+c*.28,y+c*.4);g.lineTo(x+c*.52,y+c*.22);g.lineTo(x+c*.58,y+c*.48);g.lineTo(x+c*.38,y+c*.56);g.fill()}}else rond(g,x+e,y+e,c-2*e,c-2*e,c*.12,'#3a332c')}
    s.fan.forEach(function(f){tuile(g,K.x+f.x*c+dx,K.y+f.y*c,c,f,1,o.petit)});
    s.g.forEach(function(t){if(!t)return;var k=t.ap!=null&&t.ap<1?U.bo(t.ap):1+Math.sin(cl(t.p/.18)*Math.PI)*.13;tuile(g,K.x+t.x*c+dx,K.y+t.y*c,c,t,k,o.petit)});
    if(s.bx&&s.bx.t<.5){var q=s.bx.t/.5;g.globalAlpha=1-q;U.ring(g,K.x+(s.bx.i%n+.5)*c,K.y+(((s.bx.i/n)|0)+.5)*c,c*(.3+q),'#ffb13d',c*.25*(1-q));g.globalAlpha=1}
    if(s.coince&&!o.petit&&!o.nu){g.globalAlpha=.4;box(g,K.x-m,K.y-m,c*n+2*m,c*n+2*m,c*.16,'#1b1815');g.globalAlpha=1}}
  /* la commande : les tuiles demandées, avec ce qu'il en reste */
  function commande(g,s,z,v){var l=manque(s);if(!l.length)return;var w=v?z.w/l.length:Math.min(z.w/Math.min(2,l.length),100),c=Math.min(v?46:62,w-34);l.forEach(function(q,i){var x=v?z.x+w*i+w/2:z.x+w*(i%2)+w/2,y=v?z.y+z.h/2:z.y+30+c/2+Math.floor(i/2)*(c+12);g.globalAlpha=q[1]?1:.35;tuile(g,x-c/2-12,y-c/2,c,{v:q[0]});big(g,q[1]?'×'+q[1]:'✓',x+c/2+4,y,24,q[1]?'#fff':'#5fe0a0');g.globalAlpha=1})}

  var MO={sansV:function(s){return !s.r.bo},pan:214,bravo:'Réussi !',
    pas:function(s,dt){if(s.fini)s.t+=dt;var k=1-Math.pow(.00000005,dt),i;s.g.forEach(function(t,i){if(!t)return;var x=i%s.n,y=(i/s.n)|0;t.x+=(x-t.x)*k;t.y+=(y-t.y)*k;if(Math.abs(t.x-x)<.01)t.x=x;if(Math.abs(t.y-y)<.01)t.y=y;if(t.ap==null)t.ap=-.35;if(t.ap<1)t.ap=Math.min(1,t.ap+dt*7);if(t.p>0)t.p-=dt});
        for(i=s.fan.length-1;i>=0;i--){var f=s.fan[i];f.t+=dt;f.x+=(f.bx-f.x)*k;f.y+=(f.by-f.y)*k;if(f.t>.13)s.fan.splice(i,1)}if(s.bx)s.bx.t+=dt;if(s.sec>0)s.sec-=dt},
    bot:function(s,dt,p){var b=s.bot;s.bt=(s.bt==null?b.s:s.bt)-dt;if(s.bt>0)return;s.bt=b.s*(.7+p.rnd()*.6);var v=vals(s),f=fixes(s),l=coups(v,f,s.n);if(!l.length)return;var d=p.rnd()<(b.e||0)?l[Math.floor(p.rnd()*l.length)]:pense(v,f,s.n,b.p==null?1:b.p).d;joue(p,s,d<0?l[0]:d)},
    prog:function(s){var b=s.r.but;if(s.fini&&s.ok)return 1;if(!b)return 0;if(b.k==='cmd'){var a=0,t=0;b.l.forEach(function(q){var w=q[0];t+=q[1]*w;a+=Math.min(q[1],s.fait[q[0]]||0)*w});return a/t}if(b.k==='pts')return Math.min(1,s.score/b.v);
      /* tout ce qui est sur la grille compte un peu : on voit le robot avancer entre deux grosses tuiles */
      var m=vals(s).filter(Boolean).sort(function(a,b){return b-a}),q=0;m.slice(0,4).forEach(function(v,i){q+=v/(1<<i>>1||1)*(i?.5:1)});return Math.min(.97,Math.log(Math.max(2,q))/Math.log(b.v*1.15)*.97)},
    dessine:dessine,
    infos:function(s,p){var l=[];if(s.r.tmax){var x=s.r.tmax-s.t;l.push(['Reste',Q.duree(Math.max(0,Math.ceil(x))),x<16])}if(s.r.cmax)l.push(['Coups',s.r.cmax-s.coups,s.r.cmax-s.coups<8]);else l.push(['Coups',s.coups]);if(!s.r.tmax&&!s.r.cmax&&s.r.but)l.push(['Temps',Q.duree(s.t)]);l.push(s.r.but?['Plus grosse',s.max]:['Points',Q.fr(s.score)]);return l},
    tete:function(s,p){var b=s.r.but;if(!b||s.r.score)return Q.fr(s.score)+' points';return b.k==='tuile'?'Objectif '+b.v:b.k==='pts'?Q.fr(s.score)+' / '+Q.fr(b.v):Math.floor(MO.prog(s)*100)+' %'},
    outils:function(s,p){if(!(s.r.ann==null||s.r.ann>0))return null;return {co:1,cv:1,h:52,hv:62,l:[{k:'a',t:'Revenir en arrière ('+s.ann+')',non:!s.hist.length||s.ann<=0,on:!!s.coince}]}},
    outil:function(p,s){annule(p,s)},
    modele:function(g,s,z,p,v){if(s.r.but&&s.r.but.k==='cmd'&&z&&!v){box(g,z.x,z.y,z.w,Math.min(z.h,34+Math.ceil(manque(s).length/2)*76),12,'#1b1815');lab(g,'Commande',z.x+z.w/2,z.y+17,16,'#bdb4a5');commande(g,s,z)}},
    geste:function(p,s,t,x,y,z,e){if(t==='down'){s.d0=[x,y];return}if(!s.d0||t==='vise')return;var dx=x-s.d0[0],dy=y-s.d0[1];if(Math.max(Math.abs(dx),Math.abs(dy))>34){s.d0=null;if(X.libre(p,s))tente(p,s,Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?0:1))}if(t==='up')s.d0=null},
    cle:function(p,s,c){if(!X.libre(p,s))return;var m={ArrowUp:0,KeyW:0,KeyZ:0,ArrowDown:1,KeyS:1,ArrowLeft:2,KeyA:2,KeyQ:2,ArrowRight:3,KeyD:3}[c];if(m!=null)tente(p,s,m);else if(c==='Backspace'||c==='KeyU')annule(p,s)}};
  function tente(p,s,d){if(!joue(p,s,d)){s.sec=.2;Q.son(150,120,.06,.08,'square')}}

  /* ---------- niveaux ---------- */
  /* nombre de coups d'un bon robot pour chaque niveau : outils/logique/mesure.js les recalcule */
  var MES=[21,22,20,38,40,51,36,75,71,136,130,53,56,63,71,71,72,41,71,70,86,87,171,42,39,42,43,72,40,47,45,49,70,79,76,46,18,19,18,65,36,39,34,36,72,36,35,37,70,64,66,34,63,76,63,122,130,117,106,73,38,37,38,35,73,86,67,66,36,136,133,59,36,40,38,37,70,82,67,67,71,134,131,67,69,68,69,33,66,57,70,64,164,124,126,75,39,39,42,33,74,57,73,69,133,140,141,91,77,65,63,70,143,56,77,35,132,88,135,77];
  function puis(k){return Math.pow(2,k)}
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],L={i:n,w:w,c:M.c},j=i<5?i:i-1,d=n/(NB-1),r;
    if(X.boss(i)){var z=i===11?1:0,v=puis(6+(w>3?1:0)+(w>6&&z?1:0));r={n:4,but:{k:'tuile',v:v},ann:0,pen:4};if(z&&w>1){if(w%3===2)r.ro=1;else if(w%3===0)r.gl=2;else r.deux=w>4?1:0}L.boss=1;L.rob=Q.ROB[w];L.bot={s:1.15-d*.62-z*.06,e:.24-d*.2,p:0};L.r=r;L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Le premier à la tuile '+v;L.cr='t';var m=(MES[n]||60);L.s3=Math.round(m*.62/5)*5;L.s2=Math.round(m*.85/5)*5;L.e=['Gagne le duel','Gagne en '+Q.duree(L.s2)+' au plus','Gagne en '+Q.duree(L.s3)+' au plus'];return L}
    var k=M.k,an=WO.slice(0,Math.min(w,9)).map(function(q){return q.k});if(!k)k=['ro','bo','gl','deux','cmd','temps','mini','cmax','ro','bo'][j];else if(w>1&&(i===3||i===8))k=an[(w*3+i)%an.length];
    var h=Math.floor(d*3.2+j*.16);/* 0 à 4 : la hauteur visée */
    r={n:4,ann:3,vies:3};L.t=k;
    if(k==='x')r.but={k:'tuile',v:puis(w?7+Math.min(2,h>>1):5+Math.floor(j/2.6))};
    if(k==='cmd'){var a=5+Math.floor(h/2);r.but={k:'cmd',l:j<3?[[puis(a),2+(j>1?1:0)],[puis(a-1),3+j%2]]:j<7?[[puis(a+1),1],[puis(a),2],[puis(a-1),5]]:[[puis(a+1),2],[puis(a),3],[puis(a-1),7],[puis(a-2),14]]};if(j<3)r.but.l[1][1]+=r.but.l[0][1]*2;else if(j<7){r.but.l[1][1]=4;r.but.l[2][1]=9}else{r.but.l[1][1]=5;r.but.l[2][1]=11;r.but.l[3][1]=22}}
    if(k==='ro'){r.ro=j>4||w>4?2:1;r.but={k:'tuile',v:puis(Math.min(7,6+(h>>1)+(j>7?1:0)))}}
    if(k==='mini'){r.n=3;r.but={k:'tuile',v:puis(j<3&&w<5?5:6)}}
    if(k==='gl'){r.gl=2+Math.floor(j/3);r.glm=j>5?3:2;r.but={k:'tuile',v:puis(7+(j>5?1:0))}}
    if(k==='cmax'||k==='temps')r.but={k:'tuile',v:puis(j<3?6:j<7?7:8)};
    if(k==='bo'){r.bo=9-Math.floor(j/3);r.bt=j>5?11:14;r.but={k:'tuile',v:puis(7+(j>6?1:0))}}
    if(k==='deux'){r.deux=1;r.but={k:'tuile',v:puis(j<3?7:j<8?8:9)};if(j>7)r.n=5}
    if(w===9&&j>4&&k!=='mini'&&k!=='ro'&&k!=='deux')r.ro=1;
    m=MES[n]||60;if(k==='cmax')r.cmax=Math.ceil(m*(1.45-d*.2)/5)*5;if(k==='temps')r.tmax=Math.ceil(m*(1.2-d*.25)/10)*10+10;
    L.r=r;L.n=NOM[k];var b=r.but;L.but=b.k==='cmd'?'Fabrique '+b.l.reduce(function(a,q){return a+q[1]},0)+' tuiles':k==='cmax'?'Fais la tuile '+b.v+' en '+r.cmax+' coups':k==='temps'?'Fais la tuile '+b.v+' en '+Q.duree(r.tmax):'Fais la tuile '+b.v;
    if(k==='temps'){L.cr='t';L.s2=Math.round(r.tmax*.8/5)*5;L.s3=Math.round(r.tmax*.62/5)*5;L.e=['Finis le niveau','Finis en '+Q.duree(L.s2)+' au plus','Finis en '+Q.duree(L.s3)+' au plus']}
    else{L.cr='c';L.s3=Math.ceil(m*1.08);L.s2=Math.ceil(m*1.3);if(r.cmax){L.s2=Math.min(L.s2,r.cmax-3);L.s3=Math.min(L.s3,L.s2-4)}L.e=['Finis le niveau','Finis en '+L.s2+' coups au plus','Finis en '+L.s3+' coups au plus']}return L}

  /* ---------- les parties ---------- */
  var MI={mini:['Petite grille','#c98a00',{n:3}],bo:['Les bombes','#5b6270',{n:4,bo:7,bt:11}],gl:['Tuiles gelées','#3f7fae',{n:4,gl:4,glm:3}],deux:['2 minutes','#a5301c',{n:4,tmax:120}]},film={},A;
  function best(k){return PP.store('ag-mjfusion-'+k)}
  function pts(k){var v=best(k);return v?Q.fr(v)+' pts':''}
  function optMini(x,d){var r=Object.assign({score:1},MI[x][2]);if(x==='mini')r.ro=d>2?1:0;if(x==='mini'&&d>1)r.deux=0;if(x==='bo'){r.bo=[9,7,5,4][d];r.bt=[15,13,11,9][d]}if(x==='gl'){r.gl=[2,4,5,6][d]}if(x==='deux'){r.tmax=120;if(d>1)r.ro=d-1;if(!d)r.n=5}if(d>1)r.ann=x==='deux'?3:d>2?0:2;return r}
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],s,z,rnd=Math.random;function B(s,b){if(!live)s.bot=b||{s:.3,p:0};return s}
    if(q==='niveau'){if(x.boss){var sd=PP_REFLEX.rng;s=neuf(x.r,live?sd(Date.now()|0):rnd);z=neuf(x.r,rnd);z.bot=x.bot;z.nom=x.rob;return X.mk(MO,{regle:'Fais la tuile '+x.r.but.v+' avant lui'},[B(s,{s:.4,p:0}),z])}return X.mk(MO,{regle:REG[x.t]},[B(neuf(x.r,rnd))])}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];s=neuf({n:4,ro:M.k==='ro'?1:0,gl:M.k==='gl'?2:0,score:1,ann:0});[[0,256],[1,128],[2,64],[3,16],[4,8],[5,32]].forEach(function(q){if(!s.ro[q[0]])s.g[q[0]]={v:q[1],x:q[0]%4,y:(q[0]/4)|0,p:0,ap:1}});return X.mk(MO,{c:M.c},[B(s,{s:.36,p:1})])}
    if(q==='mini')return X.mk(MO,{c:MI[x][1],titre:MI[x][0],regle:{mini:'Neuf cases : marque un maximum de points',bo:REG.bo,gl:REG.gl,deux:'Un maximum de points en 2 minutes'}[x],rec:pts(x+'-'+D.id)},[B(neuf(optMini(x,d)))]);
    var c=WO[Math.floor(Math.random()*WO.length)].c;
    if(x==='fin')return X.mk(MO,{c:c,titre:'Sans fin',regle:'Glisse les tuiles et vise 2048, puis encore plus haut',rec:pts(D.cle)},[neuf(Object.assign({score:1},D.r))]);
    if(x==='sprint')return X.mk(MO,{c:c,titre:'Sprint',regle:'Fais la tuile '+[128,256,256,512][d]+' le plus vite possible',rec:best('sprint-'+D.id)?X.temps(best('sprint-'+D.id)):''},[neuf({n:4,ro:d===2?1:0,but:{k:'tuile',v:[128,256,256,512][d]}})]);
    var v=x==='duo'?128:[128,128,256,256][d],r={n:4,but:{k:'tuile',v:v},pen:4,ann:0};s=neuf(r);z=neuf(r);if(x==='bot'){z.nom=Q.BOT[d];z.bot={s:[1.25,.72,.58,.36][d],e:[.2,.06,.02,0][d],p:d>2?1:0}}
    return X.mk(MO,{c:x==='bot'?D.c:c,duo:x==='duo'?1:0,titre:x==='bot'?Q.BOT[d]:'2 joueurs',regle:'Le premier à la tuile '+v+' gagne'},[s,z])}
  function bilan(C,p,q,k){var d=A.diff(),D=DIF[d],s=p.to[0],r,v;
    if(k==='duo')return {t:'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[p.to[0].max,'joueur 1'],[p.to[1].max,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot'){v=T.victoire(C,k,D,d,p.ok,'Fusion');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[s.coups,'coups joués'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    if(k==='sprint'){if(!p.ok)return {t:'Perdu',h:Q.stats([[s.max,'plus grosse tuile'],[s.coups,'coups joués']]),ok:false};v=Math.max(1,Math.round(s.t));r=X.record(C,'sprint-'+D.id,v,true,X.temps);Q.gagne([3,5,6,10][d],'sprint à Fusion');return {t:'Tuile '+s.r.but.v+' !',h:Q.stats([[X.temps(v),'temps'],[s.coups,'coups joués']])+r.h,ok:true,v:true}}
    r=X.record(C,k==='fin'?D.cle:k+'-'+D.id,s.score,false,function(v){return Q.fr(v)+' pts'});if(s.max>=64)Q.gagne(Math.min(20,Math.round(Math.log(s.max)/Math.LN2)-4+Math.floor(s.score/2500)),'partie de Fusion');return {t:Q.fr(s.score)+' points',h:Q.stats([[s.max,'plus grosse tuile'],[s.coups,'coups joués']])+r.h,ok:r.nb,v:s.max>=1024}}
  function ic(h){return '<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var ICO={fin:ic('<rect x="2" y="14.500" width="12.500" height="12.500" rx="2"/><rect x="17.500" y="14.500" width="12.500" height="12.500" rx="2"/><g class="t"><rect x="9.700" y="0.500" width="12.500" height="12.500" rx="2"/></g>'),sprint:'<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true"><path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g></svg>'};
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  function sal(m){var R=m.R,r={n:4,ro:[0,0,1,2][R.d],ann:0},p;if(!R.d)r.n=5;if(R.m==='course'){r.n=4;r.but={k:'tuile',v:[128,256,256,512][R.d]};r.pen=4}else{r.score=1;r.tmax=120;if(R.m==='bombes'){r.bo=6;r.bt=12;r.vies=3}if(R.m==='glace')r.gl=4}
    p=X.mk(MO,{regle:{points:'Le plus de points en 2 minutes gagne la manche',course:'Le premier à la tuile '+(r.but&&r.but.v)+' gagne la manche',bombes:'2 minutes, le plus de points, et fusionne les bombes avant zéro',glace:'2 minutes, le plus de points, avec des tuiles gelées'}[R.m]},[neuf(r,PP_REFLEX.rng(m.g))]);p.score2=R.m!=='course';return p}
  A=X.jeu({id:ID,nom:'Fusion',px:'fu',M:MO,dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:120,avanceN:150,
    cartes:[{k:'fin',n:'Sans fin',d:'Vise la tuile 2048, et plus haut',ico:ICO.fin},{k:'sprint',n:'Sprint',d:'Une grosse tuile, le plus vite possible',ico:ICO.sprint},{k:'bot',n:'Contre le robot',d:'Le premier à la bonne tuile gagne',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun sa grille',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,D=DIF[d],r=pts(D.cle),t=best('sprint-'+D.id);return {fin:r?'Record : '+r:'',sprint:t?'Record : '+X.temps(t):'Tuile '+[128,256,256,512][d],bot:T.vic(C,'bot',D)||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'mini',n:MI.mini[0],d:'Neuf cases, et pas une de plus'},{k:'bo',n:MI.bo[0],d:'Fusionne chaque bombe avant zéro'},{k:'gl',n:MI.gl[0],d:'Des tuiles bloquées à libérer'},{k:'deux',n:MI.deux[0],d:'Un maximum de points, vite'}],
    rec:function(C,k){var r=pts(k+'-'+DIF[A?A.diff():0].id);return r?'Record : '+r:'Pas encore joué'},
    regle:'<p>Glisse vers le haut, le bas, la gauche ou la droite : toutes les tuiles partent ensemble. Deux tuiles pareilles qui se touchent s\'additionnent, 2 et 2 font 4, 4 et 4 font 8. Une nouvelle tuile arrive à chaque coup.</p><p>Garde ta plus grosse tuile dans un coin et range les autres à côté, de la plus grande à la plus petite. Si tu es bloqué, tu peux revenir en arrière 3 fois.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Fusion. On joue de 2 à 8, chacun sa grille, en même temps.</p>',
    fait:fait,bilan:bilan,stats:function(p){var s=p.to[0],L=p.L;return L.cr==='t'?[[Q.duree(s.t),'temps'],[Q.duree(L.s3),'pour 3 étoiles']]:[[s.coups,'coups joués'],[L.s3,'pour 3 étoiles']]},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · joueur 2 : les flèches · au doigt : chacun glisse sur sa grille':'Les flèches, ou glisse avec la souris ou le doigt · <kbd>Retour</kbd> : revenir en arrière'},
    salon:{titre:'Fusion entre potes',modes:{points:['Le plus de points','2 minutes, le meilleur score gagne',SV+'<path class="a" d="M4 18h12v12H4z"/><path class="c" d="M20 10h14v20H20z"/><path class="b" d="M38 2h16v28H38z"/></svg>'],course:['La course','Le premier à la grosse tuile gagne',SV+'<path class="a" d="M4 6h44v8H4z"/><path class="c" d="M4 20h30v8H4z"/></svg>'],bombes:['Les bombes','2 minutes, et des bombes à fusionner',SV+'<path class="a" d="M10 4h26v26H10z"/><circle class="b d" cx="46" cy="16" r="8"/></svg>'],glace:['Tuiles gelées','2 minutes, avec des tuiles bloquées',SV+'<path class="c" d="M8 4h22v26H8z"/><path class="b e" d="M34 4h22v26H34z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'d',l:'Grille',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'points',N:3,d:1}},
    sm:X.salon(MO,{fait:sal,score:function(R){return R.m!=='course'}})});
  Object.assign(PP[ID],{neuf:neuf,joue:joue,pense:pense,vals:vals,fixes:fixes,coups:coups,MO:MO});
})();

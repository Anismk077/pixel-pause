/* Pixel Pause — ce que Interrupteurs, Inondation, Aiguillage, Câbles et Rythme ont en commun (31/12/2026), par-dessus terrain.js et grilles.js :
   une ou deux planches côte à côte (l'une sous l'autre au téléphone vertical), la fin d'une partie, les records, le clavier à deux et le salon.

   Une planche s = {r : ses règles, pts, vies, err, t, fini, ok}. Règles communes : but (points à atteindre), tmax (secondes), vies, g (la graine du tirage).
   PP_MALIN.jeu(d) crée un jeu. d reprend les réglages de PP_GRILLES et ajoute :
     neuf(r) → s ;  pas(s,dt,p) ;  peint(g,s,R,p) avec R = {x, y, w, h, i} ;  robot(s,dt) quand s.bot = {…} ;  humain = le robot des démonstrations
     souris(s,quoi,x,y,R,p) : quoi = 'down', 'move', 'up' ;   touche(s,a,p) : a = 'u' 'd' 'l' 'r' 'ok' ou 'n1' à 'n9'
     regles(di) : les règles de la difficulté choisie ;  modes : {k: {t: titre, c: couleur, regle, r(di) : règles, cle : record, u: [un, plusieurs], v: points pour une victoire, bot(di)}}
     demo(i) : règles de la démonstration du menu ;  salonR(R) → {r, regle} ;  bilanS(s) → [[nombre, mot]…] */
window.PP_MALIN=(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,cl=U.cl,net=PP.net,HB=T.HB;
  /* nos sons à nous ; les autres noms sont ceux de terrain.js */
  var SONS={lampe:function(){Q.son(1100,700,.03,.12,'square');Q.son(300,240,.06,.14,'triangle')},eau:function(s){var k=Math.min(12,s.gain||1);Q.son(260+k*26,420+k*40,.16,.2,'sine');Q.son(520+k*30,300,.1,.06,'triangle',.04)},aig:function(){Q.son(240,160,.05,.2,'square');Q.son(1500,900,.03,.06,'square',.04)},gare:function(){[659,880].forEach(function(f,i){Q.son(f,f,.13,.14,'triangle',i*.09)})},prise:function(){Q.son(600,900,.05,.12,'square');Q.son(200,120,.08,.2,'triangle')},prend:function(){Q.son(420,560,.05,.1,'triangle')},choc:function(){Q.son(160,60,.22,.22,'sawtooth');Q.son(1800,300,.12,.08,'square')},rame:function(){Q.son(880,440,.08,.1,'square')}};
  function mot(n,u){return u[n>1?1:0]}
  function jeu(d){
    var A,DIF=d.dif,NB=d.mondes.length*d.pm,nD=0,px=d.px;
    function cle(k,i){return k+(i?'-'+DIF[i].id:'')} /* les records d'avant la refonte sont ceux de Facile */
    function lu(k,i){return PP.store('ag-'+d.id+'-'+cle(k,i))}
    function rec(k,i){var m=d.modes[k],b=m.cle&&lu(m.cle,i);return b?b+' '+mot(b,m.u):''}
    function mk(o,l){l=l.filter(Boolean);var p=T.partie(o),g=1+Math.floor(Math.random()*1e9);
      p.to=l.map(function(x,i){var s=d.neuf(Object.assign({g:g},x.r));s.pts=s.pts||0;s.err=0;s.t=0;s.dp=0;s.vies=s.r.vies||0;s.bot=x.bot;s.nom=x.n;if(x.terr){s.noms=x.terr.noms;s.bots=x.terr.bots}s.i=i;s.muet=!!(x.bot&&l.length>1);
        s.bruit=function(k){if(s.muet)return;if(SONS[k]){if(p.live)SONS[k](s)}else T.bruit(p,k)};s.dit=function(t,c){if(!s.muet)T.dit(p,t,c)};s.sec=function(k){if(!s.muet)T.secoue(p,k)};return s});
      p.sim=function(dt){var a=p.to[0],b=p.to[1];
        /* un match au temps ne finit pas sur une égalité */
        if(b&&!d.sansProl&&!a.r.but&&a.r.tmax&&!a.fini&&!b.fini&&a.pts===b.pts&&a.t+dt>=a.r.tmax){a.r.tmax+=10;b.r.tmax+=10;T.dit(p,'Prolongation !',CO.Y)}
        p.to.forEach(function(s){if(s.fini)return;var n=s.pts;s.t+=dt;if(s.bot)d.robot(s,dt,p);d.pas(s,dt,p);if(s.pts!==n)s.dp=s.t;
          if(s.r.but&&s.pts>=s.r.but&&!s.att){s.fini=1;s.ok=1}else if(s.r.vies&&s.vies<=0){s.fini=1;s.ok=0;s.why='vies'}else if(s.r.tmax&&s.t>=s.r.tmax){s.fini=1;s.ok=s.r.but?0:1;s.why='temps'}});
        if(p.salon){if(a.fini){p.ph='finit';p.t=0}return}
        if(a.sc&&a.fini){p.ga=a.ga;p.av=Math.abs(a.sc[0]-a.sc[1]);T.fini(p,p.duo?true:a.ga===0,'duel');return}
        if(!b){if(a.fini)T.fini(p,!!a.ok,a.why);return}
        if(!a.fini&&!b.fini)return;
        var ga;if(a.r.but)ga=a.fini?(a.ok?0:1):b.ok?1:0;else{/* celui qui reste continue tant qu'il n'est pas devant */if(!(a.fini&&b.fini)&&(a.fini?b.pts<=a.pts:a.pts<=b.pts))return;ga=a.pts===b.pts?-1:a.pts>b.pts?0:1}
        p.ga=ga;p.av=Math.abs(a.pts-b.pts);T.fini(p,p.duo?true:ga===0,'duel')};
      p.apres=function(dt){p.to.forEach(function(s){if(d.apresS)d.apresS(s,dt,p)})};
      p.annonceFin=function(){var a=p.to[0],b=p.to[1];if(p.ga===-1)return ['Égalité !',''];return p.duo?['Joueur '+(p.ga+1)+' gagne !','']:b||a.sc?[p.ok?'Tu gagnes !':(b?b.nom:a.noms[p.ga])+' gagne !','']:p.ok?[a.why==='temps'?'Temps écoulé !':'Réussi !','']:['Perdu',d.perdu?d.perdu(a):a.why==='temps'?'Le temps est écoulé':'Plus de vies']};
      p.dehors=function(){return p.to[0].why==='vies'};
      p.ou=function(W,H){return p.to.length>1?[W/2,HB+30]:[W/2-(H>W||!voisins(p).length?0:115),HB+44]};
      p.peint=function(g,W,H,nu){fond(g,W,H,p.c,p.h);var z=zones(p,W,H,nu);
        p.to.forEach(function(s,i){d.peint(g,s,z[i],p,nu);if(p.to.length>1)plaque(g,s,z[i],p,i)});
        var l=voisins(p);if(l.length&&!nu)autres(g,p,l,W,H);if(!nu){if(p.to[0].sc)d.tete(g,p,W);else tete(g,p,W)}};
      if(d.fait)d.fait(p);return p}

    /* ---------- où vont les planches ---------- */
    function voisins(p){return p.salon?Object.keys(p.ps||{}).filter(function(i){return i!==net.me.id}):[]}
    function zones(p,W,H,nu){var v=H>W,y=nu?0:HB+(p.to[0].r.tmax&&!p.sansBarre?8:0),n=p.to.length,h=H-y,L=voisins(p).length,k;
      if(n<2)return [v?{x:0,y:y,w:W,h:h-(L?132:0),v:1,i:0}:{x:0,y:y,w:W-(L?230:0),h:h,i:0}];
      k=p.duo||d.egal?.5:v?.64:.6;
      return v?[{x:0,y:y+h*(1-k)+50,w:W,h:h*k-50,py:y+h*(1-k),v:1,i:0},{x:0,y:y+50,w:W,h:h*(1-k)-54,py:y,v:1,i:1}]:[{x:0,y:y+54,w:W*k-2,h:h-54,py:y,i:0},{x:W*k+2,y:y+54,w:W*(1-k)-2,h:h-54,py:y,i:1}]}
    function plaque(g,s,R,p,i){var w=Math.min(300,R.w-30),x=R.x+R.w/2-w/2,y=R.py+7,c=p.duo||d.camps?CO0[i]:i?'#3a342c':p.c;box(g,x,y,w,42,10,'#1b1815');box(g,x,y,9,42,4,p.duo?c:i?'#8d857a':CO.Y);lab(g,s.nom,x+22,y+22,19,'#fff','left',w-120);big(g,s.pts+(s.r.but?' / '+s.r.but:''),x+w-14,y+21,27,CO.Y,100,'right');
      if(s.r.vies)for(var k=0;k<s.r.vies;k++)Q.coeur(g,x+w-96-k*20,y+20,7,k<s.vies?CO.R:'#4a443c')}
    function tete(g,p,W){var a=p.to[0],r=a.r,v=W<700,m=p.m,u=m&&m.u||d.u,c,dd,re=r.tmax?Math.max(0,r.tmax-a.t):0,n=p.to.length;
      if(n>1)c=r.tmax?[Q.duree(Math.ceil(re)),re<10?CO.R:'#3a342c','#fff']:[p.duo?'2 joueurs':'Duel','#3a342c'];
      else{var tx=d.centre&&d.centre(a,p);if(tx==null)tx=a.pts+(r.but?' / '+r.but:'')+(v?'':' '+mot(r.but||a.pts,u));c=r.tmax&&!r.vies?[Q.duree(Math.ceil(re)),re<10?CO.R:'#3a342c','#fff']:[tx,'#3a342c',CO.Y];
        dd=r.vies?{v:a.vies,sur:r.vies,t:r.tmax?tx:''}:p.L&&!r.tmax?{e:Math.max(1,d.etoiles(p)),t:d.reste?d.reste(p):''}:r.tmax?tx:!v&&p.rec?'Record : '+p.rec:''}
      T.haut(p,g,W,c,dd);
      if(r.tmax&&!p.sansBarre){var k=cl(re/r.tmax);g.fillStyle='#141210';g.fillRect(0,HB,W,8);g.fillStyle=k<.2?CO.R:CO.Y;g.fillRect(0,HB,W*k,8)}}
    function autres(g,p,l,W,H){var v=H>W,x=v?0:W-230,y=v?H-132:HB,w=v?W:230,h=v?132:H-HB,n=l.length,i;g.fillStyle='#1b1815';g.fillRect(x,y,w,h);
      var t=l.map(function(id){return {id:id,s:p.ps[id]||{}}}).sort(function(a,b){return (b.s.h||0)-(a.s.h||0)}),mx=Math.max(1,p.to[0].r.but||p.to[0].pts),co=v?Math.min(n,4):1,li=Math.ceil(n/co),cw=w/co,ch=Math.min(v?h/li:62,h/li);
      t.forEach(function(q){mx=Math.max(mx,q.s.h||0)});for(i=0;i<n;i++){var q=t[i],cx=x+(i%co)*cw+10,cy=y+(v?0:8)+Math.floor(i/co)*ch,c=Q.couleur(q.id);g.globalAlpha=q.s.x?.55:1;box(g,cx,cy+4,cw-20,ch-8,9,'#2a2622');box(g,cx,cy+4,Math.max(8,(cw-20)*cl((q.s.h||0)/mx)),ch-8,9,c);lab(g,q.s.n||'',cx+12,cy+ch/2+1,17,'#fff','left',cw-84);big(g,q.s.h||0,cx+cw-32,cy+ch/2,26,'#fff',60,'right');g.globalAlpha=1}}
    var CO0=[CO.R,CO.B];

    /* ---------- les parties ---------- */
    function fait(q,x,live){var di=A?A.diff():0,m;
      if(q==='niveau'){var L=x,h=live?null:d.humain;if(L.boss&&L.seul)return mk({regle:L.regle},[L.seul(['Toi',L.rob],[h,L.bot])]);if(L.boss)return mk({regle:L.regle},[{r:L.r,n:'Toi',bot:h},{r:L.r,n:L.rob,bot:L.bot}]);return mk({regle:L.regle},[{r:L.r,bot:h}])}
      if(q==='menu'){var n=nD++,w=(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/d.pm)+n)%d.mondes.length;return mk({c:d.mondes[w].c},[{r:d.demo(w),bot:d.humain}])}
      m=d.modes[x];var c=m.c||d.mondes[Math.floor(Math.random()*d.mondes.length)].c,r=function(){return Object.assign({},d.regles(di),m.r(di))},o={titre:m.t,regle:m.regle,c:c,m:m,rec:rec(x,di)};
      if(x==='bot'){o.titre=Q.BOT[di];o.c=DIF[di].c;if(m.seul)return mk(o,[m.seul(r(),['Toi',Q.BOT[di]],[live?null:d.humain,m.bot(di)])]);return mk(o,[{r:r(),n:'Toi',bot:live?null:d.humain},{r:r(),n:Q.BOT[di],bot:m.bot(di)}])}
      if(x==='duo'){o.duo=1;o.titre='2 joueurs';o.loc=[0,1];if(m.seul)return mk(o,[m.seul(r(),['Joueur 1','Joueur 2'],[])]);return mk(o,[{r:r(),n:'Joueur 1'},{r:r(),n:'Joueur 2'}])}
      return mk(o,[{r:r(),bot:live?null:d.humain}])}
    function pt(p,i){return p.to[0].sc?p.to[0].sc[i]:p.to[i].pts}
    function bilan(C,p,q,k){var di=A.diff(),s=p.to[0],m=d.modes[k],n=s.pts,u=m.u||d.u;if(d.coins){var z=d.coins(s,p);if(z>0)Q.gagne(Math.min(15,z),'points à '+d.nom)}
      if(p.duo)return {t:p.ga<0?'Égalité !':'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[pt(p,0),'joueur 1'],[pt(p,1),'joueur 2']]),b:'Revanche',ok:p.ga>=0};
      if(k==='bot'){var v=T.victoire(C,'bot',DIF[di],di,p.ok,d.nom);return {t:p.ga<0?'Égalité !':p.ok?'Tu bats '+Q.BOT[di]+' !':Q.BOT[di]+' gagne',h:Q.stats([[pt(p,0)+' – '+pt(p,1),mot(2,s.sc?['case','cases']:u)],v]),b:'Revanche',ok:p.ok,v:p.ok}}
      var nb=n>0&&C.best(cle(m.cle,di),n);return {t:n+' '+mot(n,u)+' !',h:Q.stats(d.bilanS(s))+Q.record(nb,rec(k,di)||'—'),ok:!!nb,v:n>=(m.v||5)}}

    var K1={KeyW:'u',KeyS:'d',KeyA:'l',KeyD:'r',Space:'ok'},K2={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',Enter:'ok',NumpadEnter:'ok'},prise={};
    /* touche → [planche, action] */
    function code(p,c){var m,b=p.duo&&p.to[1]||p.to[0];if(K1[c])return [p.to[0],K1[c]];if(K2[c])return [b,K2[c]];m=/^(Digit|Numpad)([0-9])$/.exec(c);if(!m)return null;var n=+m[2]||10;if(p.duo){if(m[1]==='Numpad')return [b,'n'+n];return d.nduo&&n>5?[b,'n'+(n-7)]:[p.to[0],'n'+n]}return [p.to[0],'n'+n]}
    var SM={max:8,
        fait:function(m){var o=d.salonR(m.R);return mk({regle:o.regle},[{r:Object.assign({},d.regles(m.R.d),o.r,{g:m.g})}])},
        etat:function(p){var s=p.to[0];return {h:s.pts,p:Math.round(s.dp*10),x:s.fini?1:0}},propre:function(s){return {h:Math.max(0,Math.min(999999,s.h|0)),p:s.p|0,x:s.x?1:0}},
        finie:function(R,ps){var l=Object.keys(ps);return l.length>0&&l.every(function(i){return ps[i].x})},
        /* à égalité, celui qui a marqué son dernier point le premier */
        ordre:function(R,ps,ids){return ids.slice().sort(function(a,b){return (ps[b].h||0)-(ps[a].h||0)||(ps[a].p||0)-(ps[b].p||0)})}};
    if(d.smPlus)d.smPlus(SM);
    A=T.jeu(Object.assign({cols:4,debout:[540,900],titre:'Mini-jeux',avance:75,avanceN:20},d,{
      fait:fait,bilan:bilan,
      recs:function(C){var o={},i=A?A.diff():0;d.cartes.forEach(function(c){if(c.k==='bot')o.bot=T.vic(C,'bot',DIF[i])||'Face à '+Q.BOT[i];else if(c.k!=='duo'){var r=rec(c.k,i);o[c.k]=r?'Record : '+r:''}});return o},
      rec:function(C,k){var r=rec(k,A.diff());return r?'Record : '+r:'Pas encore joué'},
      touche:function(p,c,on,C){if(p.ph!=='jeu')return;if(d.brut){d.brut(p,c,on,C);return}if(!on)return;var a=code(p,c);if(a&&a[0]&&!a[0].fini)d.touche(a[0],a[1],p)},
      pointe:function(p,t,x,y,e,C){var id=e.pointerId||0,i,z;if(t==='down'){if(e.button)return;if(e.preventDefault&&e.pointerType!=='mouse')e.preventDefault()}
        z=zones(p,C.W,C.H);if(t==='down'||prise[id]==null){for(i=z.length-1;i>=0;i--)if(y>=(z[i].py||z[i].y)&&y<z[i].y+z[i].h&&x>=z[i].x&&x<z[i].x+z[i].w)break;if(t==='down'&&i>=0)prise[id]=i}else i=prise[id];if(t==='up')delete prise[id];
        var s=p.to[i];if(!s||s.fini||p.ph!=='jeu'||s.bot)return;d.souris(s,t,x,y,z[i],p,id)},
      salon:Object.assign({opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Difficulté',v:DIF.map(function(D,i){return [i,D.n]})}]},d.salon),
      sm:SM}));
    var P=PP[d.id];P.mk=mk;P.zones=zones;P.d=d;P.A=A;return A}

  /* ---------- dessin partagé ---------- */
  function fond(g,W,H,c,t){g.fillStyle=c;g.fillRect(0,0,W,H);T.motif(g,W,H,t)}
  /* une grille co × li au milieu d'un rectangle : {x, y, cs} */
  function cadre(R,co,li,o){o=o||{};var m=o.m||16,cs=Math.min((R.w-m*2-(o.d||0))/co,(R.h-m*2-(o.b||0))/li,o.max||96);return {cs:cs,x:R.x+(R.w-(o.d||0)-cs*co)/2,y:R.y+(R.h-(o.b||0)-cs*li)/2,w:cs*co,h:cs*li}}
  /* un bouton dessiné dans la toile */
  function bouton(g,b,t,on,sec){box(g,b.x,b.y+3,b.w,b.h,11,'rgba(20,18,16,.45)');box(g,b.x,b.y+(on?3:0),b.w,b.h,11,sec?'#3a342c':'#f1ece2');lab(g,t,b.x+b.w/2,b.y+b.h/2+1+(on?3:0),b.z||18,sec?'#f1ece2':'#141210','center',b.w-14)}
  function dans(b,x,y,m){m=m||0;return x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m}
  function svg(h,c){return '<svg class="'+(c||'ic-bl')+'" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var CHR=svg('<path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g>');
  /* les 10 mondes d'un parcours, et leurs 12 niveaux : 10 défis, et deux duels aux niveaux 6 et 12 */
  function niveaux(o){var memo={};return function(n){if(memo[n])return memo[n];var w=Math.floor(n/12),i=n%12,L={i:n,w:w,c:o.mondes[w].c,d:n/119,k:i<5?i:i-1};if(i===5||i===11){L.boss=1;L.z=i===11?1:0;L.rob=Q.ROB[w];L.n=(L.z?'Grand duel contre ':'Duel contre ')+L.rob}o.niveau(L);return memo[n]=L}}
  return {jeu:jeu,fond:fond,cadre:cadre,bouton:bouton,dans:dans,svg:svg,mot:mot,niveaux:niveaux,CHR:CHR,SV:'<svg viewBox="0 0 64 34" aria-hidden="true">'};
})();

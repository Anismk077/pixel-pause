/* Pixel Pause — ce que Morpion, Othello, Points et carrés et Solitaire ont en commun (31/12/2026), par-dessus grilles.js :
   le tour par tour contre des robots, sur le même écran ou en salon, les casse-têtes, les jeux seul avec Annuler et Indice, et tout l'habillage.

   PP_PLATEAU(d) crée un jeu. d reprend des réglages de PP_GRILLES (id, nom, px, dif, cartes, cols, minis, titre, regle) et ajoute les règles :
     neuf(r, g)          : un plateau P pour la règle r et le tirage g. P.np joueurs, P.tour = à qui le tour, P.fin = null puis {w: gagnant ou 0}
     coups(P)            : les coups permis, des nombres ;   pose(P, m) : joue m, change P.tour et P.fin, renvoie ev (ce qui s'est passé, pour l'animation)
     copie(P)            : pour annuler ;   part(P, p) : le joueur p a quitté le salon
     robot(P, f, q)      : le coup d'un robot de force f (0 à 1), q = hasard
     place(P,W,H,nu,s)   : où dessiner → L {x, y, w, h, bas, …} ;   vise(P,L,x,y,s) : le coup sous la souris, -1 = rien, -2 = une sélection faite
     dessine(g,P,L,o)    : o = {ev, k (animation de 0 à 1), vis, t, fin, mien, s} ;   pion(g,p,x,y,r) : le signe du joueur p ;   duree(ev) : secondes d'animation
     points(P)           : [score de chacun] ou null ;   touche(P,s,dx,dy) : flèches du clavier, change s.cur ;   clavier(P,s) : le coup sous s.cur
     col, nom            : couleurs et noms des joueurs ;   motif(g,W,H,c,t) : le fond
     mondes              : [{n, c, s, t, r: règle, k: [4 sortes de casse-têtes]}], fin6 : les règles du dernier monde
     regleT(r), nomT(r)  : la règle en une phrase et en deux mots ;   juge(L, n) complète la fiche d'un niveau (but, e, man…), etoiles(s, L) → 0 à 3
     CT                  : {sorte: [positions]}, lit(position) → P, tient(P, m, k) : ce coup garde-t-il la victoire ?, force(P, k) : le bon coup, resiste(P, k)
     JEU, NMI, MOD       : règles des parties rapides et mini-jeux, leurs titres, et les règles du salon {k: [nom, phrase, svg, règle]} (règle.course = course)
     btns, bouton, apresT(s, ev), choisit(h, joueurs), vuT, attend : facultatifs (Échecs) : boutons pendant un duel, phrase après un coup, qui joue la manche en salon, temps d'attente
     niveau, special     : facultatifs, pour un jeu qui a ses propres sortes de niveaux (Solitaire) */
window.PP_PLATEAU=function(d){
  'use strict';
  var Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,cl=U.cl,net=PP.net,ID=d.id,PX=d.px,PM=12,WO=d.mondes,NB=WO.length*PM,S=null,HO=null,A,CC=null,DIF=d.dif,MAXJ=d.maxj||4;
  function hasard(a){return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function graine(q){return 1+Math.floor((q||Math.random)()*1e9)}
  function plur(n,m,x){return n+' '+m+(n>1?x||'s':'')}

  /* ---------- niveaux : match, casse-tête, match, casse-tête, match, petit duel, match, casse-tête, match, casse-tête, match, grand duel ---------- */
  var SUITE=['m0','k0','m1','k1','m2','d0','m3','k2','m4','k3','m5','d1'];
  function niveau(n){var L=niveauDe(n);L.no=n+1;return L}
  function niveauDe(n){if(d.niveau)return d.niveau(n);var w=Math.floor(n/PM),x=SUITE[n%PM],z=+x[1],M=WO[w],L={n:n,w:w,c:M.c,rob:Q.ROB[w]};
    if(x[0]==='k'){var k=M.k[z],i=0,j;for(j=0;j<w*4+z;j++)if(WO[j>>2].k[j&3]===k)i++;L.t='casse';L.k=k;L.ct=d.CT[k][i%d.CT[k].length];L.n='Casse-tête';L.but=d.casseT(k);L.e=['Trouve la solution','Une erreur au plus','Trouve du premier coup'];return L}
    L.t='duel';L.r=Object.assign({},M.r||d.fin6[x[0]==='d'?4+z:z%d.fin6.length]);L.boss=x[0]==='d'?z+1:0;L.f=Math.min(1,.02+n/(NB-1)*.8+(L.boss?.05+z*.05:0)-(L.r.np>2?.1:0));
    L.n=L.boss?(z?'Grand duel contre ':'Duel contre ')+L.rob:d.nomT(L.r);if(w&&!L.r.prem&&z%2)L.r.prem=2;d.juge(L,n);return L}
  var PMON=WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}});

  /* ---------- une partie s : mot 'duel' (chacun son tour), 'casse' (casse-têtes) ou 'solo' (seul sur son plateau) ---------- */
  function partie(o){var s={live:true,ph:'carte',ct:2.6,t:0,h:0,mot:'duel',j:[],prem:1,sc:[0,0,0,0],man:1,mn:1,mots:[],file:[],q:Math.random,c:'#2c8f56',vit:1,cur:-1,sel:-1,jet:0};for(var k in o)s[k]=o[k];return s}
  function remet(s){s.an=null;s.ev=null;s.vis=-1;s.sel=-1;s.bt=null;s.tt=0;s.der=-1;s.tour=s.P.tour;s.rate=null;s.att=0;s.indice=-1;s.hist=[]}
  function plateau(s,g){var r=Object.assign({},s.r,{prem:s.prem});s.P=d.neuf(r,g||graine(s.q));remet(s)}
  function mkDuel(r,js,o){var s=partie(Object.assign({r:r,j:js,regle:d.regleT(r)},o));s.prem=r.prem||1;plateau(s);return s}
  /* l = [{p: position, k: sorte}] */
  function mkCasse(l,o){var s=partie(Object.assign({mot:'casse',l:l,i:0,err:0,r:{},j:[{n:'Toi'},{n:'Le robot',bot:1}]},o));casse(s);return s}
  function casse(s){var c=s.l[s.i];s.P=d.lit(c.p,c.k);s.kk=s.kt=parseInt(String(c.k).replace(/\D/g,''),10)||0;s.regle=d.casseT(c.k);s.ici=0;remet(s)}
  /* seul : l = [{r: règle}] ; on peut annuler, recommencer et demander un indice */
  function mkSolo(l,o){var s=partie(Object.assign({mot:'solo',l:l,i:0,err:0,ann:0,ind:0,j:[{n:'Toi'}]},o));solo(s);return s}
  function solo(s){s.r=s.l[s.i].r;if(!s.regle0)s.regle=d.regleT(s.r);s.P=d.neuf(s.r,s.l[s.i].g||1);remet(s)}
  function humain(s){var j=s.j[s.tour-1];return s.ph==='jeu'&&!s.an&&!s.file.length&&!s.att&&!s.rate&&j&&(s.course?s.tour===1:s.salon?j.id===net.me.id:j.bot==null)}
  function bruit(s,f){if(s.live)f()}
  function dit(s,m,t){s.mots=[{s:m,t:t||1.5}]}
  function note(i){Q.son(440*Math.pow(1.122,i),440*Math.pow(1.122,i),.14,.11,'triangle')}

  function joue(s,m){if(d.coups(s.P).indexOf(m)<0)return false;if(s.mot==='solo')s.hist.push(d.copie(s.P));s.ev=d.pose(s.P,m);s.der=m;s.vis=-1;s.sel=-1;s.jet++;s.indice=-1;s.an={t:0,d:d.duree(s.ev)/s.vit};
    bruit(s,function(){Q.son(230,130,.07,.26,'triangle');Q.son(820,520,.03,.05,'square')});return true}
  function nomJ(s,p){if(s.course)return p===1?'Toi':'Le robot';var j=s.j[p-1];return j?j.n:'?'}
  function moi(s,p){var j=s.j[p-1];return !!j&&(s.course?p===1:s.salon?j.id===net.me.id:j.bot==null)}
  function apres(s){var P=s.P,ev=s.ev;s.an=null;s.tt=0;s.bt=null;s.tour=P.tour;if(d.apresT&&!P.fin){var ap=d.apresT(s,ev);if(ap)dit(s,ap,1.4)}
    if(s.live&&ev.pris)note(Math.min(9,2+ev.pris));
    if(P.fin){if(s.mot==='duel'&&P.fin.w)s.sc[P.fin.w-1]++;s.ph='finit';s.t=0;var ok=s.mot==='solo'?s.gagne||P.fin.w:P.fin.w;bruit(s,function(){(ok?[523,659,784,1046]:[330,262,196]).forEach(function(f,i){Q.son(f,f,.16,.11,'triangle',i*.09)})});return}
    if(ev.passe&&ev.passe.length)dit(s,ev.passe.map(function(p){return moi(s,p)&&s.j.filter(function(j){return j.bot==null}).length<2?'Tu passes ton tour':nomJ(s,p)+' passe son tour'}).join(' · '),1.9)}

  /* les casse-têtes : un mauvais coup est refusé, un bon coup avance */
  function essaye(s,m){var P=s.P;if(d.coups(P).indexOf(m)<0)return;if(d.tient(P,m,s.kk)){joue(s,m);s.kk--;return}
    s.err++;s.ici++;if(s.vies!=null)s.vies--;s.rate={m:m,t:0};s.vis=-1;s.sel=-1;dit(s,'Pas celui-là');bruit(s,function(){Q.son(230,120,.2,.16,'triangle',.05)});if(s.ici>=3)s.indice=d.force(P,s.kk)}
  function annule(s){if(!s.hist.length||s.an||s.vies!=null)return;s.P=s.hist.pop();s.ann++;s.der=-1;s.sel=-1;s.ev=null;s.indice=-1;s.ph='jeu';s.t=0;s.tour=s.P.tour;bruit(s,function(){Q.son(320,460,.09,.1,'triangle')})}
  function aide(s){if(s.an||s.ph!=='jeu')return;var m=d.force(s.P,s);if(m===-1){dit(s,'Plus possible d\'ici, annule un coup',2.2);return}if(m===-2){dit(s,'Trop de billes pour calculer d\'ici',2.2);return}s.ind++;s.indice=m;bruit(s,function(){note(7)})}
  function bouton(s,k){if(d.bouton&&s.mot==='duel')d.bouton(s,k,X);else if(k==='ann')annule(s);else if(k==='rec'){if(s.hist.length&&!s.an){s.hist=[s.hist[0]];annule(s)}}else if(k==='ind')aide(s)}

  function pas(s,dt){var i;s.t+=dt;s.h+=dt;for(i=s.mots.length-1;i>=0;i--)if((s.mots[i].t-=dt)<=0)s.mots.splice(i,1);
    if(s.ph==='carte'){if(s.t>s.ct){s.ph='jeu';s.t=0}return}
    if(s.lim!=null&&!s.clos){s.lim-=dt;if(s.live){var q=Math.ceil(s.lim);if(q<=5&&q>0&&q!==s.bp){s.bp=q;PP.sfx.play('tick')}}if(s.lim<=0){s.lim=0;s.clos=1;if(s.fin)s.fin(s);return}}
    if(s.rate){s.rate.t+=dt;if(s.rate.t>.6){s.rate=null;if(s.vies===0){s.ph='finit';s.t=.6;s.perdu=1}}return}
    if(s.an){s.an.t+=dt;if(s.an.t>=s.an.d)apres(s);return}
    if(s.ph==='finit'){if(s.t>(s.salon&&!s.course?1e9:s.mot==='duel'?1.9:s.course||s.lim!=null?.8:1.4)){if(s.clos)return;
        if(s.mot==='solo'&&s.suite&&s.suite(s)===false)return;
        if(s.mot!=='duel'){if(!s.perdu&&s.i+1<s.l.length){s.i++;s.ph='jeu';s.t=0;s.mot==='casse'?casse(s):solo(s);if(s.avance)s.avance(s);return}if(!s.perdu)s.i++;if(s.avance)s.avance(s)}
        else if(Math.max.apply(null,s.sc)<s.man&&s.mn<(s.max||99)){s.prem=s.prem%s.P.np+1;s.mn++;s.ph='jeu';s.t=0;plateau(s);return}
        s.clos=1;if(s.fin)s.fin(s)}return}
    if(s.file.length){joue(s,s.file.shift());return}
    var j=s.course?s.tour===1?{}:{bot:1}:s.j[s.tour-1];s.tt+=dt;if(s.salon&&!s.course||!j)return;
    if(j.bot!=null){if(s.bt==null)s.bt=(s.mot==='duel'?.45+s.q()*.45:.4)/s.vit;if((s.bt-=dt)>0)return;s.bt=null;var m=s.mot==='solo'?s.film.length?s.film.shift():-1:s.mot==='casse'?(s.tour===1?d.force(s.P,s.kk):d.resiste(s.P,s.kk)):d.robot(s.P,j.bot,s.q);if(m<0){s.ph='finit';s.t=0;return}if(s.mot==='casse'&&s.tour===1)s.kk--;joue(s,m);return}
    if(s.r.sec&&s.mot==='duel'){if(s.tt>s.r.sec){var l=d.coups(s.P);dit(s,'Trop tard !');bruit(s,function(){PP.sfx.play('hurt')});joue(s,l[Math.floor(s.q()*l.length)])}
      else if(s.live){var b=Math.ceil(s.r.sec-s.tt);if(b<=3&&b!==s.bp){s.bp=b;PP.sfx.play('tick')}if(b>3)s.bp=0}}}

  /* ---------- dessin ---------- */
  var HB=56;
  function zones(s,W,H,nu){var L=d.place(s.P,W,H,nu,s);L.v=H>W;return L}
  function btns(s,W,H,L){if(d.btns&&s.mot==='duel')return d.btns(s,W,H,L);if(s.mot!=='solo'||s.vies!=null)return [];var n=[['ann','Annuler'],['rec','Recommencer'],['ind','Indice']],v=H>W,o=[],i;if(s.course||s.lim!=null)n.pop();
    if(v){var w=(W-32-12*(n.length-1))/n.length;for(i=0;i<n.length;i++)o.push({k:n[i][0],n:n[i][1],x:16+i*(w+12),y:H-74,w:w,h:58})}
    else{w=Math.min(176,L.x-40);for(i=0;i<n.length;i++)o.push({k:n[i][0],n:n[i][1],x:W-(W-L.x-L.w)/2-w/2,y:204+i*70,w:w,h:58})}return o}
  function cartouche(g,s,i,x,y,w,h){var on=s.ph==='jeu'&&s.tour===i+1&&!s.an&&!s.course,out=s.P.out&&s.P.out[i+1],c=d.col[i],cour=h<70,pt=s.course?null:d.points(s.P),j=s.j[i],nb=s.course?s.avn[j.id]||0:s.pts?s.pts[j.id]||0:null;
    g.globalAlpha=out?.35:1;if(on)box(g,x-4,y-4,w+8,h+8,17,'#fff');box(g,x,y,w,h,14,'#1b1815');
    if(cour){d.pion(g,i+1,x+28,y+h/2,17);var r=pt?pt[i]:nb!=null?nb:s.man>1?s.sc[i]:null;lab(g,j.n,x+54,y+h/2+1,18,'#fff','left',w-(r!=null?104:66));if(r!=null)big(g,r,x+w-26,y+h/2,28,CO.Y);if(pt&&(nb!=null||s.man>1))lab(g,nb!=null?nb:s.sc[i],x+w-56,y+h/2+1,15,'#bdb4a5')}
    else{d.pion(g,i+1,x+w/2,y+40,25);lab(g,j.n,x+w/2,y+84,19,'#fff','center',w-20);var y2=y+(pt?151:124);if(pt)big(g,pt[i],x+w/2,y+118,42,CO.Y);
      if(nb!=null)lab(g,plur(nb,'manche'),x+w/2,y2,17,'#bdb4a5');else if(s.man>1)for(var k=0;k<s.man;k++)Q.etoile(g,x+w/2+(k-(s.man-1)/2)*32,y2,pt?11:14,k<s.sc[i]?CO.Y:'#4a443c')}
    g.globalAlpha=1}
  function statut(s){if(s.mot==='casse')return s.tour===1?(s.kt&&d.compte?'Plus que '+plur(s.kk,'coup'):'À toi de jouer'):'Le robot répond';if(s.mot==='solo')return d.soloT(s);var j=s.j[s.tour-1];if(!j)return '';
    if(moi(s,s.tour))return !s.salon&&s.j.filter(function(x){return x.bot==null}).length>1?('Au tour de '+j.n).replace('de Le ','du '):s.sel>=0&&d.selT?d.selT:'À toi de jouer';return j.bot!=null?j.n+' réfléchit':('Au tour de '+j.n).replace('de Le ','du ')}
  function peint(s,g,W,H,nu){g.globalAlpha=1;var P=s.P,v=H>W,L=zones(s,W,H,nu),i,mien=s.live&&!nu&&humain(s),vis=s.vis;d.motif(g,W,H,s.c,s.h);
    if(mien&&vis<0&&s.kb)vis=d.clavier(P,s);
    d.dessine(g,P,L,{ev:s.an?s.ev:null,k:s.an?cl(s.an.t/s.an.d):1,vis:mien?vis:-1,t:s.h,tf:s.ph==='finit'?s.t:-1,fin:s.ph==='finit'?P.fin:null,mien:mien,der:s.an?-1:s.der,indice:s.indice,rate:s.rate,s:s,nu:nu,kb:mien&&s.kb});
    if(nu)return;
    var np=s.course?0:s.mot==='duel'?P.np:0,w;
    if(v){var yb=L.bas+16;w=(W-48)/2;for(i=0;i<np;i++)cartouche(g,s,i,16+(i%2)*(w+16),yb+(i>>1)*70,w,54);if(s.course)aCourse(g,s,16,yb,W-32);else if(s.mot!=='duel')aPanneau(g,s,16,yb,W-32,s.mot==='solo'?70:90)}
    else{w=Math.min(190,L.x-34);var gx=(L.x-6)/2-w/2,dx=W-(W-L.x-L.w-6)/2-w/2,h=d.points(P)?172:150;for(i=0;i<np;i++)cartouche(g,s,i,i%2?dx:gx,np>2?(i<2?84:300):195,w,h);if(s.course)aCourse(g,s,gx,84,w);else if(s.mot!=='duel')aPanneau(g,s,gx,s.mot==='solo'?204:175,w,s.mot==='solo'?198:200)}
    btns(s,W,H,L).forEach(function(b){var on=b.on!=null?b.on:b.k==='ind'||s.hist.length>0;box(g,b.x,b.y,b.w,b.h,13,s.survol===b.k&&on?'#fff':'#f1ece2');g.globalAlpha=1;lab(g,b.n,b.x+b.w/2,b.y+b.h/2+1,18,on?CO.K:'#9c9486','center',b.w-16)});
    haut(s,g,W);
    s.mots.forEach(function(m){var a=cl(m.t*4);g.globalAlpha=a;g.font='700 23px "Inter Tight", system-ui, sans-serif';var t=Q.trad(m.s),w=Math.min(W-30,g.measureText(t).width+44),y=HB+30;box(g,W/2-w/2,y-22,w,44,11,'rgba(20,18,16,.94)');lab(g,t,W/2,y+1,23,'#fff','center',w-24);g.globalAlpha=1});
    if(s.ph==='finit'&&(!s.clos)&&s.t>.45){var F=P.fin||{w:0},ga=F.w,seul=s.j.filter(function(q){return q.bot==null}).length<2,t,c=CO.K,sb='',ct='#fff';
      if(s.mot==='casse')t=s.perdu?'Perdu':'Bravo !';else if(s.mot==='solo'){t=ga?'Bravo !':'Plus de saut possible';sb=ga?'':plur(F.reste,'bille')+' sur le plateau'}
      else{t=!ga?'Égalité !':moi(s,ga)&&(s.salon||seul)?'Tu gagnes !':nomJ(s,ga)+' gagne !';if(ga){c=d.col[ga-1];if(d.clair&&d.clair[ga-1])ct=CO.K}var pt=d.points(P);sb=pt?pt.slice(0,P.np).join(' à '):s.salon&&!F.t?'Manche '+s.sn+' / '+s.sN:s.man>1?'Manche '+s.mn:F.t?F.t:!ga?'Personne n\'a gagné':''}
      if(s.course&&s.mot==='solo'&&!ga)t='Raté, on recommence';
      Q.bande(g,W,H,cl((s.t-.45)/.22),c,t,sb,ct,false)}
    if(s.ph==='carte')Q.annonce(g,W,H,{t:s.t,ct:s.ct,c:s.c,titre:s.titre,regle:s.regle,motif:function(g){g.globalAlpha=.13;for(var i=0;i<14;i++){var f=(s.t*(.14+i%4*.04)+i*.37)%1;d.pion(g,i%(d.npm||2)+1,(i*173+60)%W,f*(H+120)-60,30)}g.globalAlpha=1}})}
  function aPanneau(g,s,x,y,w,h){box(g,x,y,w,h,14,'#1b1815');var v=h<120,p=s.mot==='solo'?d.panneau(s):d.compte?['Gagne en',s.kt,s.kt>1?'coups':'seul coup','']:['Gagne','la fin','de la partie',''];
    if(v){lab(g,p[0],x+18,y+h/2,19,'#d8d0c1','left');big(g,p[1],x+w/2,y+h/2,typeof p[1]==='number'?46:34,CO.Y,w*.4);lab(g,p[2],x+w-18,y+h/2,19,'#d8d0c1','right')}
    else{lab(g,p[0],x+w/2,y+34,19,'#d8d0c1','center',w-16);big(g,p[1],x+w/2,y+92,typeof p[1]==='number'?80:44,CO.Y,w-20);lab(g,p[2],x+w/2,y+148,19,'#d8d0c1','center',w-16);if(s.mot==='casse'){lab(g,'Tu as',x+w/2-22,y+178,16,'#bdb4a5');d.pion(g,1,x+w/2+22,y+177,10)}else if(p[3])lab(g,p[3],x+w/2,y+175,15,'#bdb4a5','center',w-16)}}
  /* la course en salon : où en est chacun */
  function aCourse(g,s,x,y,w){var v=w>300,n=s.j.length,lh=v?46:Math.min(50,440/n);s.j.slice().sort(function(a,b){return (s.avn[b.id]||0)-(s.avn[a.id]||0)}).forEach(function(j,i){var X=v?x+(i%2)*(w/2+4):x,Y=v?y+(i>>1)*lh:y+i*lh,ww=v?w/2-4:w,k=cl((s.avn[j.id]||0)/s.l.length);if(v&&Y>y+3*lh)return;box(g,X,Y,ww,lh-6,10,'#1b1815');if(k>0)box(g,X,Y+lh-14,Math.max(16,ww*k),8,4,Q.couleur(j.id));lab(g,j.n,X+12,Y+(lh-12)/2,16,j.id===net.me.id?CO.Y:'#fff','left',ww-60);lab(g,(s.avn[j.id]||0)+' / '+s.l.length,X+ww-10,Y+(lh-12)/2,15,'#d8d0c1','right')})}
  function haut(s,g,W){var h=HB,v=W<700,y=h/2+1,i;g.fillStyle='#141210';g.fillRect(0,0,W,h);lab(g,s.titre,16,y,v?17:18,'#d8d0c1','left',v?130:240);
    if(s.ph==='jeu'||s.ph==='finit'&&s.t<.45){var t=Q.trad(statut(s)),p=s.mot==='solo'?0:s.tour,c=p?d.col[p-1]:'#3a342c';g.font='700 20px "Inter Tight", system-ui, sans-serif';var w=Math.min(v?220:350,g.measureText(t).width+36);if(c===CO.K||c==='#1b1815')c='#3a342c';box(g,W/2-w/2,9,w,h-18,10,c);lab(g,t,W/2,y,20,p&&d.clair&&d.clair[p-1]?CO.K:'#fff','center',w-20)}
    if(s.vies!=null){for(i=0;i<3;i++)Q.coeur(g,W-26-i*32,y-2,10,i<s.vies?CO.R:'#3a342c');if(!v)lab(g,plur(s.i,'trouvé'),W-124,y,18,'#fff','right')}
    else if(s.lim!=null)lab(g,(v?'':plur(s.i,'trouvé')+' · ')+Q.duree(Math.ceil(s.lim)),W-16,y,20,'#fff','right');
    else if(s.course)lab(g,'Manche '+s.sn+' / '+s.sN,W-16,y,18,'#d8d0c1','right',v?120:200);
    else if(s.mot==='casse')lab(g,plur(s.err,'erreur'),W-16,y,18,'#fff','right');
    else if(s.r.sec&&s.ph==='jeu'&&s.mot==='duel'){var k=cl(1-s.tt/s.r.sec);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,h,W,8);g.fillStyle=k<.35?CO.R:CO.Y;g.fillRect(0,h,W*k,8);lab(g,Math.max(0,Math.ceil(s.r.sec-s.tt))+' s',W-16,y,20,'#fff','right')}
    else if(s.L){var e=d.enCours?d.enCours(s,s.L):null;if(e!=null)for(i=0;i<3;i++)Q.etoile(g,W-24-(2-i)*27,h/2,11,i<e?CO.Y:'#4a443c');else if(s.man>1)lab(g,'Manche '+s.mn,W-16,y,18,'#d8d0c1','right')}
    else if(s.salon)lab(g,'Manche '+s.sn+' / '+s.sN,W-16,y,18,'#d8d0c1','right',v?120:200)}

  /* ---------- lancer, finir ---------- */
  function taille(C){var v=Q.droit(),W=v?540:960,H=v?900:540;if(C.W!==W||C.H!==H){C.W=W;C.H=H;C.cv.width=W;C.cv.height=H}}
  function part(C,mk,fin){CC=C;A.lance(C,function(){S=mk();S.fin=fin;taille(C);touches(C)})}
  function touches(C){C.keysText(d.touches+(S&&S.mot==='solo'?' · <kbd>U</kbd> annule, <kbd>I</kbd> donne un indice':''))}
  function robotsDe(np,f,n0){var js=[{n:'Toi'}];for(var i=1;i<np;i++)js.push({n:i===1&&n0?n0:Q.ROB[(Q.ROB.indexOf(n0)+i*3)%10],bot:f});return js}
  function mkNiveau(L){var b={titre:L.boss?L.rob:'Niveau '+L.no,c:L.c,L:L};if(L.t==='casse')return mkCasse([{p:L.ct,k:L.k}],b);if(L.t==='solo')return mkSolo([{r:L.r}],Object.assign({suite:d.suite},b));return mkDuel(L.r,robotsDe(L.r.np||2,L.f,L.rob),Object.assign({man:L.man||1,max:L.max},b))}
  function jouerNiveau(C,n){var L=niveau(n);part(C,function(){return mkNiveau(L)},function(s){
    if(L.t==='casse'){A.finNiveau(C,n,s.err>1?1:3-s.err,'');return}
    var st=d.etoiles(s,L);A.finNiveau(C,n,st,Q.stats(d.bilan(s,L)),L.t==='solo'?d.rateT(s,L):s.P.fin&&!s.P.fin.w&&s.man<2?'Égalité : il faut gagner pour passer':d.conseil)})}
  function fond(){return WO[Math.floor(Math.random()*WO.length)]}
  /* contre des robots : on compte les victoires de chaque difficulté */
  var pr=0;
  function robots(C,k,titre){var D=DIF[A.diff()],M=fond(),cle='v-'+k+'-'+D.id;part(C,function(){var r=Object.assign({},d.JEU[k]);if(!(r.np>2))r.prem=++pr%2+1;return mkDuel(r,robotsDe(r.np||2,D.f,Q.BOT[A.diff()]),{titre:titre,c:M.c,man:d.manche||1,max:d.manche?7:0})},function(s){
      var ok=d.manche?s.sc[0]>=s.man:s.P.fin.w===1,v=(C.best(cle)||0)+(ok?1:0),w=s.sc.indexOf(Math.max.apply(null,s.sc))+1,eg=!ok&&(d.manche?s.sc[w-1]<s.man:!s.P.fin.w);if(ok){C.win();C.best(cle,v);C.best('vic',(C.best('vic')||0)+1);Q.gagne([2,4,6,10][A.diff()],'victoire à '+d.nom)}
      A.ecran(C,eg?'Égalité !':ok?'Tu gagnes !':nomJ(s,w)+' gagne',Q.stats([[v,'victoire'+(v>1?'s':'')+' en '+D.n]].concat(d.bilan(s,{})))+A.liens(),'Rejouer',null,ok)})}
  function potes(C,k,n){var M=fond(),sc=[0,0,0,0],p0=0;part(C,function(){var js=[],i;for(i=0;i<n;i++)js.push({n:d.noms[i]});return mkDuel(Object.assign({},d.JEU[k],{prem:p0++%n+1,np:n}),js,{titre:plur(n,'joueur'),c:M.c})},function(s){var w=s.P.fin.w;if(w)sc[w-1]++;
    A.ecran(C,w?d.noms[w-1]+' gagne !':'Égalité !','<span class="q4-sc">'+s.j.map(function(j,i){return '<span style="--c:'+(d.colT||d.col)[i]+'"><b>'+sc[i]+'</b>'+j.n+'</span>'}).join('')+'</span>'+A.liens(),'Rejouer',null,!!w)})}
  function rapide(C,k){if(d.special&&d.special(C,k,X))return;var r=d.JEU[k]||{};if(r.potes)potes(C,k,r.np||2);else robots(C,k,r.np>2?'Contre '+(r.np-1)+' robots':'Contre '+Q.BOT[A.diff()])}
  function serie(q,n){var l=[],i;(d.niv[A?A.diff():0]||[]).forEach(function(k){d.CT[k].forEach(function(p){l.push({p:p,k:k})})});l=U.mel(q,l);if(n)l=l.slice(0,n);return l}
  function mini(C,k){if(d.special&&d.special(C,k,X))return;if(k!=='casse'){robots(C,k,d.NMI[k]);return}var D=DIF[A.diff()],M=fond();part(C,function(){return mkCasse(serie(Math.random),{titre:'Casse-têtes',vies:3,c:M.c})},function(s){finSerie(C,s,'casse-'+D.id,'casse-tête')})}
  function finSerie(C,s,cle,mot){var nb=C.best(cle,s.i),r=C.best(cle)||0;if(nb&&s.i)Q.gagne(2+A.diff()*2,'record à '+d.nom);if(s.i>=5)C.win();A.ecran(C,plur(s.i,mot)+' trouvé'+(s.i>1?'s':''),Q.record(nb&&s.i,r)+A.liens(),'Rejouer',null,s.i>0)}
  function vics(C,k){var v=C.best('v-'+k+'-'+DIF[A.diff()].id);return v?plur(v,'victoire'):''}

  /* ---------- démonstrations ---------- */
  function film(q,x){var s,L,i,M;if(q==='niveau'){L=niveau(x);if(L.t==='duel'){s=mkDuel(L.r,robotsDe(L.r.np||2,.5,L.rob),{c:L.c});s.j[0].bot=.5}else s=mkNiveau(L)}
    else if(q==='mini'&&x==='casse'){M=WO[5];var k=d.niv[1][0];s=mkCasse([{p:d.CT[k][Math.floor(Math.random()*d.CT[k].length)],k:k}],{c:M.c})}
    else{i=film.i=(film.i||0)+1;M=q==='mini'?WO[d.fondMini[x]||0]:WO[(Math.floor(Math.min(NB-1,A.etoiles().length)/PM)+i-1)%WO.length];var sp=d.filme&&d.filme(q,x,i);if(sp)s=mkSolo([{r:sp}],{c:M.c});else{var r=Object.assign({},q==='mini'?d.JEU[x]:d.demo[i%d.demo.length]);s=mkDuel(r,robotsDe(r.np||2,.55,'Bidule'),{c:M.c});s.j[0].bot=.55}}
    if(s.mot!=='duel')s.j[0].bot=1;if(s.mot==='solo')s.film=s.r.sol&&s.r.sol.length?s.r.sol.slice():d.solution(s.P)||[];s.live=false;s.ph='jeu';s.vit=x==='eclair'?1.7:1.15;s.r=Object.assign({},s.r,{sec:0});
    if(q!=='niveau'&&s.mot==='duel'){var n=Math.floor(d.coups(s.P).length*.12)+(q==='menu'?d.avance||4:d.avance||3);for(i=0;i<n&&!s.P.fin;i++){var c=d.copie(s.P),m=d.robot(s.P,.5,Math.random);d.pose(s.P,m);if(s.P.fin){s.P=c;break}}s.tour=s.P.tour}
    var fini=0;s.L=null;s.man=1;s.suite=null;s.fin=function(){fini=1};return {s:s,pas:function(dt){pas(s,dt);return fini||s.h>70},peint:function(g){peint(s,g,960,540,1)}}}

  /* ---------- salon : le chef valide chaque coup et l'envoie à tous ; en course, chacun joue de son côté et le chef compte ---------- */
  var MOD={};Object.keys(d.MOD).forEach(function(k){MOD[k]=d.MOD[k].slice(0,3)});
  function regles(m,np){return Object.assign({},d.MOD[m][3],{np:np},np>2&&d.grand?d.grand(d.MOD[m][3]):null)}
  function hote(C,R){HO={R:R,n:0,pts:{},noms:{},prem:0};hoteManche(C)}
  function hoteManche(C){var h=HO,co=h.co=!!d.MOD[h.R.m][3].course,l=!co&&d.choisit&&net.players.length>MAXJ?d.choisit(h,net.players):net.players.slice(0,co?8:MAXJ);h.n++;if(l.length<2){HO=null;A.attente(C);PP.toast('Il faut être au moins 2','warn');return}h.ids=l.map(function(p){return p.id});h.ids.forEach(function(i,k){if(h.pts[i]==null)h.pts[i]=0;h.noms[i]=l[k].name});
    var m={t:PX+'-go',n:h.n,N:h.R.N,m:h.R.m,d:h.R.d,ids:h.ids,noms:h.noms,pts:h.pts,g:graine(),pr:h.prem++%h.ids.length+1,w:Math.floor(Math.random()*WO.length)};h.k=0;h.ph='j';h.tt=PP.temps()+(h.n===1?3400:2400);h.avn={};
    if(!co){h.r=regles(m.m,h.ids.length);h.r.prem=m.pr;h.P=d.neuf(h.r,m.g)}net.all(m)}
  function hoteJoue(m){var h=HO,P=h.P;if(P.fin||d.coups(P).indexOf(m)<0)return;var ev=d.pose(P,m);h.k++;h.tt=PP.temps()+d.duree(ev)*1000+300;if(P.fin){h.gag=P.fin.w?h.ids[P.fin.w-1]:null;if(P.fin.w)h.pts[h.ids[P.fin.w-1]]++;h.ph='w';h.t1=PP.temps()+4600}net.all({t:PX+'-m',n:h.n,k:h.k,m:m,pts:h.pts})}
  function la(i){return net.slot(i)>=0}
  function hotePas(C){var h=HO,now=PP.temps();if(!h||!net.isHost)return;var n=h.ids.filter(la).length;
    if(h.ph==='j'){if(n<2){h.ph='w';h.t1=now+900;h.R=Object.assign({},h.R,{N:h.n});return}if(h.co)return;
      h.ids.forEach(function(i,k){if(!la(i)&&!(h.P.out&&h.P.out[k+1])){d.part(h.P,k+1);net.all({t:PX+'-t',n:h.n,p:k+1});if(h.P.fin){h.ph='w';h.t1=now+3000}}});if(h.ph!=='j')return;
      if(now-h.tt>(h.r.sec?h.r.sec*1000+400:d.attend||60000)){var l=d.coups(h.P);hoteJoue(h.r.sec?l[Math.floor(Math.random()*l.length)]:d.robot(h.P,.5,Math.random))}return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.R.N&&n>=2){hoteManche(C);return}h.ph='fin';net.all({t:PX+'-fin',pts:h.pts,noms:h.noms})}}
  function recoit(C,m,from){CC=C;var h=HO,s=S;if(net.isHost&&h&&h.ph==='j'&&m.n===h.n){if(m.t===PX+'-v'&&!h.co&&m.k===h.k&&from===h.ids[h.P.tour-1])hoteJoue(m.m|0);
      if(m.t===PX+'-p'&&h.co&&h.ids.indexOf(from)>=0){h.avn[from]=Math.max(h.avn[from]||0,m.i|0);var g=h.avn[from]>=(m.l|0)&&m.l>0?from:null;if(g){h.pts[g]++;h.ph='w';h.t1=PP.temps()+4200}net.all({t:PX+'-a',n:h.n,a:h.avn,g:g,pts:h.pts})}}
    if(from!=='host'&&!net.isHost)return;
    if(m.t===PX+'-go'&&MOD[m.m]&&m.ids){var M=WO[m.w%WO.length],i=m.ids.indexOf(net.me.id),R=d.MOD[m.m][3],o={salon:1,titre:MOD[m.m][0],c:M.c,sn:m.n,sN:m.N,pts:m.pts,ct:m.n===1?3:2,compte:m.n===1},js=m.ids.map(function(i){return {id:i,n:m.noms[i]}});
      if(R.course){var l=d.course(hasard(m.g),m.d|0);o.course=1;o.avn={};S=l[0].r?mkSolo(l,o):mkCasse(l,o);S.j=js;S.vu=i<0;S.regle0=1;S.regle=i<0?'Tu regardes la partie, 8 joueurs au plus':'Le premier à finir les '+l.length+' casse-têtes gagne';
        S.suite=function(s){if(s.P.fin.w)return true;s.ph='jeu';s.t=0;solo(s);return false};S.avance=function(s){net.send({t:PX+'-p',n:s.sn,i:s.i,l:s.l.length});}}
      else{var r=regles(m.m,m.ids.length);r.prem=m.pr;S=partie(Object.assign({r:r,j:js},o));S.prem=m.pr;plateau(S,m.g);S.regle=i<0?d.vuT||'Tu regardes la partie, '+MAXJ+' joueurs au plus':d.regleT(Object.assign({},r,{np:2}))}
      taille(C);touches(C);A.vue().classList.toggle('sr-non',Q.droit()||!!R.course);A.mancheSalon(C);return}
    if(!s||!s.salon||m.n!==s.sn&&m.t!==PX+'-fin')return;
    if(m.t===PX+'-m'){if(s.ph==='carte'){s.ph='jeu';s.t=0}s.att=0;s.nk=m.k;s.npts=m.pts;s.file.push(m.m)}
    if(m.t===PX+'-t'){while(s.file.length)joue(s,s.file.shift());d.part(s.P,m.p);s.tour=s.P.tour;s.tt=0;s.att=0;s.an=null;if(s.P.fin){s.ph='finit';s.t=0}}
    if(m.t===PX+'-a'){s.avn=m.a;s.pts=m.pts;if(m.g){s.clos=1;s.ph='tenu';C.pop(m.g===net.me.id?'Gagné !':'Trop tard !',m.g===net.me.id?CO.Y:'#fff');PP.sfx.play(m.g===net.me.id?'win':'hit')}}
    if(m.t===PX+'-fin'){HO=null;S=null;var me=net.me.id,l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]],ga=!ega&&l[0]===me;if(ga)C.win();if(net.isHost){var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      A.attente(C,ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l[0]]+' gagne la partie !',PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:plur(m.pts[i],'manche')}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit')}}

  /* ---------- souris, doigt, clavier ---------- */
  function clic(s,m){if(m<0||!humain(s)||s.vu)return;if(d.coups(s.P).indexOf(m)<0){dit(s,d.nonT(s.P,m));bruit(s,function(){PP.sfx.play('tick')});return}
    if(s.salon&&!s.course){s.att=1;s.vis=-1;net.send({t:PX+'-v',n:s.sn,k:s.nk||0,m:m});return}if(s.mot==='casse')essaye(s,m);else joue(s,m)}
  function sous(s,C,x,y){return btns(s,C.W,C.H,zones(s,C.W,C.H)).filter(function(b){return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h})[0]}
  var X={part:part,solo:solo,mkSolo:mkSolo,mkDuel:mkDuel,finSerie:finSerie,robots:robots,potes:potes,fond:fond,plur:plur,vics:vics};
  A=Q({id:ID,nom:d.nom,px:PX,dif:DIF,pm:PM,mondes:PMON,niveau:niveau,cols:d.cols||3,cartes:d.cartes,recs:function(C){var o={};d.cartes.forEach(function(c){o[c.k]=d.recs&&d.recs(C,c.k,A)||(d.JEU[c.k]&&d.JEU[c.k].potes?'':vics(C,c.k)||(c.k==='bot'?'Face à '+Q.BOT[A.diff()]:''))});return o},
    titre:'Mini-jeux',minis:d.minis,rec:function(C,k){var v=d.recs&&d.recs(C,k,A);if(v)return v;if(k==='casse'){var r=C.best('casse-'+DIF[A.diff()].id);return r?'Record : '+plur(r,'trouvé'):'3 vies'}return vics(C,k)||'Pas encore gagné'},
    film:film,jouer:jouerNiveau,rapide:rapide,mini:mini,vide:function(){S=null;HO=null;var v=A&&A.vue();if(v)v.classList.remove('sr-non')},recoit:recoit,regle:d.regle,
    salon:{titre:d.nom+' entre potes',modes:MOD,opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Course',v:[[0,'Facile'],[1,'Moyen'],[2,'Difficile'],[3,'Expert']]}],reg:{m:Object.keys(MOD)[0],N:3,d:1},lance:hote}});
  A.def({
    mouse:function(C,t,x,y,e){var s=S;if(!C.running||!s||!s.P)return;var L;
      if(t==='move'){s.kb=0;var b=sous(s,C,x,y);s.survol=b?b.k:null;if(e&&e.pointerType==='touch'||b||!humain(s)||s.vu){s.vis=-1;return}L=zones(s,C.W,C.H);s.vis=d.vise(s.P,L,x,y,s,false);return}
      if(t==='down'){if(e&&e.button)return;if(s.ph==='carte'){if(!s.salon&&s.t>.5)s.ct=Math.min(s.ct,s.t+.18);return}b=sous(s,C,x,y);if(b&&!s.vu){bouton(s,b.k);return}if(!humain(s)||s.vu)return;L=zones(s,C.W,C.H);var m=d.vise(s.P,L,x,y,s,true);if(m===-2){bruit(s,function(){PP.sfx.play('tick')});return}clic(s,m)}},
    key:function(C,c,on,e){var s=S;if(!on||!C.running||!s||e&&(e.ctrlKey||e.metaKey))return;var ok=c==='Space'||c==='Enter'||c==='NumpadEnter';if(s.ph==='carte'){if(ok&&!s.salon&&s.t>.3)s.ct=Math.min(s.ct,s.t+.18);return}if(s.vu)return;
      if(s.mot==='solo'&&(c==='KeyU'||c==='Backspace')){annule(s);return}if(s.mot==='solo'&&c==='KeyI'&&!s.course&&s.lim==null&&s.vies==null){aide(s);return}
      var dx=c==='ArrowLeft'||c==='KeyA'?-1:c==='ArrowRight'||c==='KeyD'?1:0,dy=c==='ArrowUp'||c==='KeyW'?-1:c==='ArrowDown'||c==='KeyS'?1:0;if(dx||dy){d.touche(s.P,s,dx,dy);s.kb=1;s.vis=-1;return}
      if(ok&&humain(s)){s.kb=1;var m=d.clavier(s.P,s,true);if(m!==-2)clic(s,m)}else if(d.autre&&humain(s))d.autre(s,c)},
    step:function(C,dt){if(S){taille(C);if(S.ph!=='tenu')pas(S,dt);if(S&&S.salon&&S.npts&&S.ph==='finit')S.pts=S.npts}if(HO)hotePas(C)},
    draw:function(C){if(A.panneau==='menu'||A.panneau==='niveaux')return;if(S)peint(S,C.g,C.W,C.H);else d.motif(C.g,C.W,C.H,'#1b1815',0)}});
  return PP[ID]={etat:function(){return S},hote:function(){return HO},niveau:niveau,mkDuel:mkDuel,mkCasse:mkCasse,mkSolo:mkSolo,film:film,peint:peint,pas:pas,zones:zones,R:d,NB:NB,A:A};
};
PP_PLATEAU.CT={};
/* le plateau carré, à gauche et à droite les joueurs (ou dessous sur un téléphone vertical) ; co × li cases, sup = place gardée sous le plateau */
PP_PLATEAU.cadre=function(co,li,W,H,nu,sup){var v=H>W,hb=nu?0:56,mw=v?W-44:nu?760:520,mh=v?510:H-hb-44-(sup||0),cs=Math.min(mw/co,mh/li,nu?130:v?160:140),w=cs*co,h=cs*li,x=(W-w)/2,y=v?hb+30:hb+(H-hb-h-(sup||0))/2;return {x:x,y:y,w:w,h:h,cs:cs,bas:y+h+14+(sup||0)}};
/* des ronds qui montent doucement, dans la couleur du monde */
PP_PLATEAU.fond=function(g,W,H,c,t){PP_MATIERE.fond(g,W,H,c);g.fillStyle='rgba(255,255,255,.045)';for(var i=0;i<12;i++){var r=34+i*17%60,k=(i*.137+t*(.008+i%4*.003))%1;g.beginPath();g.arc((i*211+90)%(W+80)-40,H+r-k*(H+r*2),r,0,6.29);g.fill()}};
PP_PLATEAU.DIF=[{id:'easy',n:'Facile',c:'#1f9d5a',t:'Le robot rate souvent des coups',f:.08},{id:'mid',n:'Moyen',c:'#2b6fb8',t:'Le robot se défend, mais il fait des erreurs',f:.4},{id:'hard',n:'Difficile',c:'#b8690c',t:'Le robot prévoit plusieurs coups',f:.7},{id:'exp',n:'Expert',c:'#c42a12',t:'Le robot voit presque tout',f:1}];
PP_PLATEAU.SV='<svg viewBox="0 0 64 34" aria-hidden="true">';

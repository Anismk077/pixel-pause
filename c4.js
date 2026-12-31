/* Pixel Pause — Quatre en ligne (refait le 31/12/2026). Règles, robots, casse-têtes et dessin de la grille : c4-jeux.js. Menu, parcours et salon : grilles.js.
   Une partie s : mot 'duel' (contre des robots, sur le même écran ou en salon) ou 'casse' (gagne en k coups).
   En salon, le chef valide chaque coup et l'envoie à tous ; la grille est la même partout. */
(function(){
  'use strict';
  var X=PP_C4,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,circ=U.circ,cl=U.cl,eo=U.eo,net=PP.net,ID='c4',PM=12,S=null,HO=null,A;
  var DIF=[{id:'easy',n:'Facile',c:'#1f9d5a',t:'Le robot rate souvent des coups',f:.08},{id:'mid',n:'Moyen',c:'#2b6fb8',t:'Le robot se défend, mais il fait des erreurs',f:.4},{id:'hard',n:'Difficile',c:'#b8690c',t:'Le robot prévoit plusieurs coups',f:.68},{id:'exp',n:'Expert',c:'#c42a12',t:'Le robot voit presque tout',f:1}];
  /* les 10 mondes : r = la règle du monde, cad = la couleur de la grille, k = les 4 casse-têtes (gagne en k coups) */
  var WO=[{n:'La cour',c:'#2c8f56',cad:'#2563b8',s:'foret',t:'Aligne 4 jetons avant le robot',r:{},k:[1,1,1,2]},
    {n:'Le quartier',c:'#b8690c',cad:'#2563b8',s:'ville',t:'Nouveau : le robot commence',r:{prem:2},k:[1,2,2,2]},
    {n:'Le large',c:'#1c7f96',cad:'#1f4f9c',s:'mer',t:'Nouveau : une grande grille de 9 colonnes',r:{co:9,li:7},k:[2,2,2,2]},
    {n:'Le canyon',c:'#b5562b',cad:'#2563b8',s:'desert',t:'Nouveau : des rochers bouchent le bas de la grille',r:{ro:5},k:[2,2,2,2]},
    {n:'La banquise',c:'#3f7fae',cad:'#1d3f86',s:'neige',t:'Nouveau : une colonne gelée à chaque coup',r:{gel:1},k:[2,2,3,2]},
    {n:'La nuit',c:'#3a3472',cad:'#2563b8',s:'nuit',t:'Nouveau : 7 secondes pour jouer',r:{sec:7},k:[3,2,3,3]},
    {n:'La fabrique',c:'#c2477f',cad:'#5b34a3',s:'bonbon',t:'Nouveau : il faut aligner 5 jetons',r:{co:9,li:7,n:5},k:[3,3,3,3]},
    {n:'Le volcan',c:'#a5301c',cad:'#3b3632',s:'volcan',t:'Nouveau : tu peux retirer un de tes jetons du bas',r:{pop:1},k:[3,3,3,3]},
    {n:'La fête',c:'#7a3fb0',cad:'#1d3f86',s:'fete',t:'Nouveau : deux robots en même temps',r:{co:9,li:7,np:3},k:[3,3,4,3]},
    {n:'Le château',c:'#6b5637',cad:'#2563b8',s:'chateau',t:'Toutes les règles, contre les plus forts',r:null,k:[4,4,4,4]}],NB=WO.length*PM;
  var FIN=[{prem:2},{ro:6},{gel:1,sec:7},{pop:1},{co:9,li:7,n:5,gel:1},{ro:4,sec:6}];
  function regleT(r){return r.np>2?'Deux robots en même temps : aligne 4 jetons avant eux':r.pop?'Aligne 4 jetons. Tu peux aussi retirer un de tes jetons du bas':r.n===5?'Il faut aligner 5 jetons, sur une grande grille':r.sec&&r.gel?'Une colonne gelée, et '+r.sec+' secondes pour jouer':r.sec?r.sec+' secondes par coup, sinon il est joué au hasard':r.gel?'La colonne gelée est bloquée, et elle change à chaque coup':r.ro?'Les rochers ne comptent pour personne':r.co>7?'Aligne 4 jetons, sur une grande grille':'Aligne 4 jetons, en ligne, en colonne ou en diagonale'}
  function nomT(r){return r.np>2?'Trois couleurs':r.pop?'Retire un jeton':r.n===5?'Aligne 5':r.sec?'Éclair':r.gel?'Colonne gelée':r.ro?'Les rochers':r.co>7?'La grande grille':'Un match'}

  /* ---------- niveaux ---------- */
  /* un monde : match, casse-tête, match, casse-tête, match, petit duel, match, casse-tête, match, casse-tête, match, grand duel */
  var SUITE=['m0','k0','m1','k1','m2','d0','m3','k2','m4','k3','m5','d1'];
  function niveau(n){var w=Math.floor(n/PM),x=SUITE[n%PM],z=+x[1],M=WO[w],L={n:n,w:w,c:M.c,cad:M.cad};
    if(x[0]==='k'){var k=M.k[z],i=0,j;for(j=0;j<w*4+z;j++)if(WO[j>>2].k[j&3]===k)i++;L.t='casse';L.k=k;L.ct=X.CT[k][i*(k===2||k===3?3:1)%X.CT[k].length];L.n='Casse-tête';L.but='Gagne en '+k+' coup'+(k>1?'s':'');L.e=['Trouve la solution','Une erreur au plus','Trouve du premier coup'];return L}
    L.t='duel';L.r=M.r?Object.assign({},M.r):Object.assign({},FIN[x[0]==='d'?3+z:z]);if(w>1&&!L.r.prem&&(n&1)===0&&z%2)L.r.prem=2;L.f=Math.min(1,.02+n/(NB-1)*.8+(x[0]==='d'?.06+z*.04:0)-(L.r.np>2?.12:0));L.rob=Q.ROB[w];
    var g=L.r.co>7,a=(g?11:9)+Math.round(n/NB*7)+(L.r.n===5?11:0);
    if(x[0]==='d'){L.boss=1;L.man=z?2:1;L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob}else{L.man=1;L.n=nomT(L.r)}
    if(L.man>1){L.but='Le premier à 2 manches';L.e=['Gagne le duel','Gagne sans perdre une manche','Gagne 2 à 0 en '+(a*2)+' jetons au plus'];L.l3=a*2}
    else{L.l2=a+3;L.l3=a;L.but='Aligne '+(L.r.n||4)+' jetons avant '+(L.r.np>2?'les robots':'le robot');L.e=['Gagne le match','Gagne en '+L.l2+' jetons au plus','Gagne en '+L.l3+' jetons au plus']}
    return L}
  var PMON=WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}});

  /* ---------- une partie ---------- */
  function partie(o){var s={live:true,ph:'carte',ct:2.6,t:0,h:0,mot:'duel',an:[],der:null,j:[],tour:1,prem:1,sc:[0,0,0,0],jet:[0,0,0,0],man:1,file:[],mots:[],q:Math.random,c:'#2c8f56',cad:'#2563b8',vit:1};for(var k in o)s[k]=o[k];return s}
  function grille(s,g){var r=s.r||{},l=[],i;for(i=0;i<(r.ro||0);i++)l.push(Math.floor(s.q()*(r.co||7)));l=l.filter(function(c,i){return l.slice(0,i).filter(function(x){return x===c}).length<2});s.P=X.neuf({co:r.co,li:r.li,n:r.n,np:r.np,pop:r.pop,gel:r.gel,roc:l,g:g||1+Math.floor(s.q()*1e6)});s.tour=s.prem;s.an=[];s.dec=null;s.der=null;s.gagne=null;s.vis=null;s.bt=null;s.tt=0;s.k=Math.floor(s.P.co/2)}
  function mkDuel(r,js,o){var s=partie(Object.assign({r:r,j:js,regle:regleT(r)},o));s.prem=r.prem||1;grille(s);return s}
  function mkCasse(l,o){var s=partie(Object.assign({mot:'casse',l:l,i:0,err:0,j:[{n:'Toi'},{n:'Le robot',bot:1}],r:{}},o));casse(s);return s}
  function casse(s){var c=s.l[s.i];s.P=X.rejoue(c.p);s.kk=s.kt=c.k;s.regle='Gagne en '+c.k+' coup'+(c.k>1?'s':'')+', quoi que fasse le robot';s.tour=1;s.an=[];s.der=null;s.gagne=null;s.vis=null;s.k=3;s.indice=-1;s.ici=0;s.bt=null}
  function humain(s){var j=s.j[s.tour-1];return s.ph==='jeu'&&!s.an.length&&!s.dec&&!s.file.length&&!s.att&&j&&(s.salon?j.id===net.me.id:j.bot==null)}
  function bruit(s,f){if(s.live)f()}
  function dit(s,m,t){s.mots=[{s:m,t:t||1.5}]}

  /* jouer le coup m pour celui dont c'est le tour */
  function joue(s,m){var P=s.P,p=s.tour;if(!X.peut(P,m,p))return false;X.pose(P,m,p);P.coups++;s.jet[p-1]++;s.w=X.gagnant(P,m,p);s.vis=null;
    if(m<100){var r=P.h[m]-1;s.an=[{c:m,r:r,p:p,y:P.li-r-.4,v:0}];s.der=[m,r]}else{s.dec={c:m-100,k:1};s.der=null;bruit(s,function(){Q.son(300,140,.16,.16,'triangle')})}return true}
  function tombe(s){bruit(s,function(){Q.son(210,120,.07,.3,'triangle');Q.son(900,500,.03,.05,'square')});if(s.live&&CC)CC.shake(2)}
  function apres(s){var P=s.P;if(s.w){s.gagne=X.ligneDe(P,s.w);s.sc[s.w-1]++;s.ph='finit';s.t=0;s.eg=0;bruit(s,function(){[523,659,784,1046].forEach(function(f,i){Q.son(f,f,.16,.11,'triangle',i*.08)})});return}
    for(var i=0;i<P.np;i++){s.tour=s.tour%P.np+1;if(!s.parti||!s.parti[s.tour-1])break}
    X.gele(P);s.tt=0;s.bt=null;if(!X.coups(P,s.tour).length||P.coups>90){s.ph='finit';s.t=0;s.w=0;s.eg=1}}

  /* les casse-têtes : un mauvais coup remonte, un bon coup avance */
  function essaye(s,m){var P=s.P;if(!X.peut(P,m,1))return;var ok=X.tient(P,m,1,s.kk);if(ok){joue(s,m);s.kk--;s.indice=-1;return}
    X.pose(P,m,1);var r=P.h[m]-1;X.enleve(P,m,1);s.err++;s.ici++;if(s.vies!=null)s.vies--;s.rate={c:m,r:r,t:0};s.vis=null;dit(s,'Pas celui-là');bruit(s,function(){Q.son(230,120,.2,.16,'triangle',.25)});if(s.ici>=3)s.indice=X.force(P,1,s.kk)}

  function pas(s,dt){var i;s.t+=dt;s.h+=dt;for(i=s.mots.length-1;i>=0;i--)if((s.mots[i].t-=dt)<=0)s.mots.splice(i,1);
    if(s.ph==='carte'){var n=Math.ceil(s.ct-s.t);if(s.live&&s.t>s.ct){s.ph='jeu';s.t=0}else if(!s.live&&s.t>s.ct){s.ph='jeu';s.t=0}return}
    if(s.rate){s.rate.t+=dt;if(s.rate.t>.75){s.rate=null;if(s.vies===0){s.ph='finit';s.t=1;s.w=2;s.gagne=null}}return}
    for(i=s.an.length-1;i>=0;i--){var a=s.an[i];a.v+=dt*46*s.vit;a.y-=a.v*dt;if(a.y<=0){a.y=0;if(!a.b){a.b=1;tombe(s)}if(a.v>7){a.v*=-.26}else{s.an.splice(i,1);apres(s)}}}
    if(s.dec&&(s.dec.k-=dt*5)<=0){s.dec=null;tombe(s);apres(s)}
    if(s.ph==='finit'){if(s.t>(s.salon?1e9:s.mot==='casse'?1.1:1.7)){if(s.fini)return;if(s.mot==='casse'){if(s.vies!==0&&++s.i<s.l.length){s.ph='jeu';s.t=0;casse(s);return}}
        else if(Math.max.apply(null,s.sc)<s.man){s.prem=s.prem%s.P.np+1;s.mn=(s.mn||1)+1;s.ph='jeu';s.t=0;grille(s);return}s.fini=1;if(s.fin)s.fin(s)}return}
    if(s.an.length||s.dec)return;
    if(s.file.length){joue(s,s.file.shift());return}
    var j=s.j[s.tour-1];s.tt+=dt;if(s.salon||!j)return;
    if(j.bot!=null){if(s.bt==null)s.bt=(s.mot==='casse'?.45:.5+s.q()*.5)/s.vit;if((s.bt-=dt)>0)return;s.bt=null;var m=s.mot==='casse'?(s.tour===1?X.force(s.P,1,s.kk):X.resiste(s.P,2,s.kk)):X.robot(s.P,s.tour,j.bot,s.q);if(s.mot==='casse'&&s.tour===1)s.kk--;joue(s,m);return}
    if(s.r.sec&&s.tt>s.r.sec){var l=X.coups(s.P,s.tour);dit(s,'Trop tard !');bruit(s,function(){PP.sfx.play('hurt')});joue(s,l[Math.floor(s.q()*l.length)])}
    else if(s.r.sec&&s.live){var b=Math.ceil(s.r.sec-s.tt);if(b<=3&&b!==s.bp){s.bp=b;PP.sfx.play('tick')}if(b>3)s.bp=0}}

  /* ---------- dessin ---------- */
  function place(P,W,H,nu){var v=H>W,hb=nu?6:v?64:56,ba=P.pop?44:16,cs;if(v){cs=Math.floor((W-34)/P.co);return {x:(W-cs*P.co)/2,y:hb+30+cs,cs:cs,v:1}}cs=Math.min(nu?74:70,Math.floor((H-hb-ba-12)/(P.li+.98)));return {x:Math.round((W-cs*P.co)/2),y:Math.round(H-ba-4-cs*P.li),cs:cs}}
  function nomJ(s,i){var j=s.j[i];return j?j.n:'?'}
  function cartouche(g,s,i,x,y,w,h){var on=s.ph==='jeu'&&s.tour===i+1&&!s.an.length,out=s.parti&&s.parti[i],c=X.COL[i],cour=h<70,r=cour?17:28;g.globalAlpha=out?.35:1;if(on){box(g,x-4,y-4,w+8,h+8,17,'#fff')}box(g,x,y,w,h,14,'#1b1815');
    if(cour){X.jeton(g,i+1,x+28,y+h/2,r);lab(g,nomJ(s,i),x+54,y+h/2+1,18,'#fff','left',w-(s.pts||s.man>1?100:66));if(s.pts||s.man>1)big(g,s.pts?s.pts[s.j[i].id]||0:s.sc[i],x+w-22,y+h/2,28,X.COL[i])}
    else{X.jeton(g,i+1,x+w/2,y+44,r);lab(g,nomJ(s,i),x+w/2,y+93,19,'#fff','center',w-20);if(s.pts)big(g,s.pts[s.j[i].id]||0,x+w/2,y+130,40,c);else if(s.man>1)for(var k=0;k<s.man;k++)Q.etoile(g,x+w/2+(k-(s.man-1)/2)*34,y+127,14,k<s.sc[i]?CO.Y:'#4a443c');else lab(g,s.jet[i]+' jeton'+(s.jet[i]>1?'s':''),x+w/2,y+126,17,'#bdb4a5')}g.globalAlpha=1}
  function statut(s){var j=s.j[s.tour-1];if(s.mot==='casse')return s.tour===1?'Plus que '+s.kk+' coup'+(s.kk>1?'s':''):'Le robot répond';if(!j)return '';if(s.salon?j.id===net.me.id:j.bot==null)return s.j.filter(function(x){return x.bot==null}).length>1&&!s.salon?'Au tour de '+j.n:'À toi de jouer';return j.bot!=null?j.n+' réfléchit':'Au tour de '+j.n}
  function peint(s,g,W,H,nu){g.globalAlpha=1;var P=s.P,v=H>W,L=place(P,W,H,nu),i,hb=v?64:56,hv=s.vis;X.fond(g,W,H,s.c,s.h);
    if(s.live&&!nu&&!hv&&humain(s)&&(s.kb||!Q.tactile()))hv={m:s.k,p:s.tour};if(hv&&!X.peut(P,hv.m,hv.p))hv=null;
    var pops=null;if(P.pop&&s.live&&humain(s)){pops=[];for(i=0;i<P.co;i++)if(X.peut(P,100+i,s.tour))pops.push(i)}
    var an=s.an,ra=s.rate;if(ra){var y=P.li-ra.r-.4,k=ra.t<.28?1-ra.t/.28*(ra.t/.28):ra.t<.45?0:eo((ra.t-.45)/.3);an=[{c:ra.c,r:ra.r,p:1,y:y*k}]}
    X.dessine(g,P,L,{an:an,dec:s.dec,vis:hv,der:s.der&&!s.an.length?s.der:null,gagne:s.gagne,t:s.gagne?s.t:s.h,c:s.cad,pops:pops,indice:s.indice==null?-1:s.indice,haut:nu?0:hb});
    if(nu)return;
    /* les joueurs : de chaque côté de la grille, ou dessous au téléphone vertical */
    var np=s.mot==='casse'?0:P.np,x,w;
    if(v){var yb=L.y+P.li*L.cs+(P.pop?62:34);w=(W-48)/2;for(i=0;i<np;i++)cartouche(g,s,i,16+(i%2)*(w+16),yb+(i>>1)*70,w,54);if(s.mot==='casse')aCasse(g,s,16,yb,W-32,90)}
    else{w=Math.min(190,L.x-46);for(i=0;i<np;i++){var d=i%2,h=150;x=d?W-(L.x-14)/2-w/2+4:(L.x-14)/2-w/2-4;cartouche(g,s,i,x,np>2?(i<2?100:310):205,w,h)}if(s.mot==='casse')aCasse(g,s,(L.x-14)/2-w/2-4,175,w,210)}
    haut(s,g,W,hb);
    s.mots.forEach(function(m){var a=cl(m.t*4);g.globalAlpha=a;g.font='700 24px "Inter Tight", system-ui, sans-serif';var w=g.measureText(m.s).width+44,y=hb+30;box(g,W/2-w/2,y-22,w,44,11,'rgba(20,18,16,.94)');lab(g,m.s,W/2,y+1,24,'#fff');g.globalAlpha=1});
    if(s.ph==='finit'&&(s.w||s.eg)&&!s.fini&&!s.rate&&s.t>.45){var ga=s.w,moi=s.salon?s.w&&s.j[s.w-1]&&s.j[s.w-1].id===net.me.id:s.w&&s.j[s.w-1].bot==null,t=s.mot==='casse'?(ga===1?'Bravo !':'Perdu'):s.eg?'Égalité !':moi&&(s.salon||s.j.filter(function(q){return q.bot==null}).length<2)?'Tu gagnes !':nomJ(s,ga-1)+' gagne !';
      Q.bande(g,W,H,cl((s.t-.45)/.22),s.eg||s.mot==='casse'?CO.K:X.COL[ga-1],t,s.eg?'Plus personne ne peut gagner':s.mot==='casse'?'':s.salon||s.man>1?(s.salon?'Manche '+s.sn+' / '+s.sN:'Manche '+(s.mn||1)):s.jet[ga-1]+' jetons',ga===2&&!s.eg&&s.mot!=='casse'?CO.K:'#fff',W>H&&s.gagne&&s.gagne.some(function(q){return (q[1]!=null?q[1]:q.r)<2}))}
    if(s.ph==='carte')Q.annonce(g,W,H,{t:s.t,ct:s.ct,c:s.c,titre:s.titre,regle:s.regle,motif:function(g){for(var i=0;i<14;i++){var f=(s.t*(.14+i%4*.04)+i*.37)%1;circ(g,(i*173+60)%W,f*(H+120)-60,30,'rgba(255,255,255,.1)')}}})}
  function aCasse(g,s,x,y,w,h){box(g,x,y,w,h,14,'#1b1815');var v=h<150;lab(g,'Gagne en',v?x+w/2-60:x+w/2,v?y+h/2:y+34,19,'#d8d0c1');big(g,s.kt,v?x+w/2+14:x+w/2,v?y+h/2:y+96,v?60:84,CO.Y);lab(g,s.kt>1?'coups':'seul coup',v?x+w/2+72:x+w/2,v?y+h/2:y+158,19,'#d8d0c1');if(!v)lab(g,'Tu es rouge',x+w/2,y+188,16,'#bdb4a5')}
  function haut(s,g,W,h){var v=W<700,j=s.tour-1,y=h/2+1,i;g.fillStyle='#141210';g.fillRect(0,0,W,h);lab(g,s.titre,16,y,v?17:18,'#d8d0c1','left',v?150:250);
    if(s.ph==='jeu'||s.ph==='finit'&&s.t<.45){var t=statut(s),c=X.COL[j];g.font='700 20px "Inter Tight", system-ui, sans-serif';var w=Math.min(v?210:340,g.measureText(t).width+36);box(g,W/2-w/2,9,w,h-18,10,c);lab(g,t,W/2,y,20,j===1?CO.K:'#fff','center',w-20)}
    if(s.mot==='casse'){if(s.vies!=null){for(i=0;i<3;i++)Q.coeur(g,W-26-i*32,h/2-1,10,i<s.vies?CO.R:'#3a342c');if(!v)lab(g,s.i+' trouvé'+(s.i>1?'s':''),W-124,y,18,'#fff','right')}else lab(g,s.err+' erreur'+(s.err>1?'s':''),W-16,y,18,'#fff','right')}
    else if(s.r.sec&&s.ph==='jeu'){var k=cl(1-s.tt/s.r.sec);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,h,W,8);g.fillStyle=k<.35?CO.R:CO.Y;g.fillRect(0,h,W*k,8);lab(g,Math.max(0,Math.ceil(s.r.sec-s.tt))+' s',W-16,y,20,'#fff','right')}
    else if(s.l3&&s.man<2){var e=s.jet[0]<=s.l3?3:s.jet[0]<=s.l2?2:1;for(i=0;i<3;i++)Q.etoile(g,W-24-(2-i)*27,h/2,11,i<e?CO.Y:'#4a443c');if(!v)lab(g,s.jet[0]+' / '+(e===3?s.l3:s.l2)+' jetons',W-102,y,17,e>1?'#fff':'#8d857a','right')}
    else if(s.salon)lab(g,'Manche '+s.sn+' / '+s.sN,W-16,y,18,'#d8d0c1','right',v?120:200)}

  /* ---------- lancer, finir ---------- */
  var CC=null;
  function taille(C){var v=Q.droit(),W=v?540:960,H=v?900:540;if(C.W!==W||C.H!==H){C.W=W;C.H=H;C.cv.width=W;C.cv.height=H}}
  function part(C,mk,fin){CC=C;A.lance(C,function(){S=mk();S.fin=fin;taille(C);touches(C,S.P.pop)})}
  function touches(C,pop){C.keysText('Clique ou touche une colonne · clavier : <kbd>←</kbd><kbd>→</kbd> puis <kbd>Espace</kbd>'+(pop?' · la flèche sous la grille, ou <kbd>↓</kbd>, retire un de tes jetons':''))}
  function jouerNiveau(C,n){var L=niveau(n),b={titre:'Niveau '+(n+1),c:L.c,cad:L.cad};
    if(L.t==='casse')part(C,function(){return mkCasse([{p:L.ct,k:L.k}],b)},function(s){A.finNiveau(C,n,s.err>1?1:3-s.err,'')});
    else part(C,function(){var js=[{n:'Toi'},{n:L.rob,bot:L.f}];if(L.r.np>2)js.push({n:Q.ROB[(L.w+4)%10],bot:L.f});return mkDuel(L.r,js,Object.assign({man:L.man,l2:L.l2,l3:L.l3},b,L.boss?{titre:L.rob}:null))},function(s){var ok=s.sc[0]>=L.man,st=!ok?0:L.man>1?(s.sc[1]?1:s.jet[0]<=L.l3?3:2):s.jet[0]<=L.l3?3:s.jet[0]<=L.l2?2:1;
      A.finNiveau(C,n,st,Q.stats(L.man>1?[[s.sc[0]+' – '+s.sc[1],'manches'],[s.jet[0],'jetons joués']]:[[s.jet[0],'jetons joués'],[L.l3,'pour 3 étoiles']]),s.eg?'Égalité : il faut gagner pour passer':'Regarde où il peut aligner '+(L.r.n||4)+' jetons avant de jouer')})}
  var JEU={bot:{},b3:{co:9,li:7,np:3},b4:{co:9,li:7,np:4},duo:{},t3:{co:9,li:7,np:3},t4:{co:9,li:7,np:4},cinq:{co:9,li:7,n:5},pop:{pop:1},eclair:{sec:6}},NMI={cinq:'Aligne 5',pop:'Retire un jeton',eclair:'Éclair',casse:'Casse-têtes'};
  function fond(){return WO[Math.floor(Math.random()*WO.length)]}
  /* contre des robots : on compte les victoires de chaque difficulté */
  function robots(C,k,titre){var d=A.diff(),D=DIF[d],M=fond(),cle='v-'+k+'-'+D.id;part(C,function(){var r=Object.assign({},JEU[k]),js=[{n:'Toi'}],i;r.prem=part.p=part.p===1?2:1;for(i=1;i<(r.np||2);i++)js.push({n:Q.BOT[(d+i-1)%4],bot:D.f});if(r.np>2)r.prem=1;return mkDuel(r,js,{titre:titre,c:M.c,cad:M.cad})},function(s){var ok=s.w===1,v=(C.best(cle)||0)+(ok?1:0);if(ok){C.win();C.best(cle,v);C.best('vic',(C.best('vic')||0)+1);Q.gagne([2,4,6,10][d],'victoire à Quatre en ligne')}
      A.ecran(C,s.eg?'Égalité !':ok?'Tu gagnes !':nomJ(s,s.w-1)+' gagne',Q.stats([[v,'victoire'+(v>1?'s':'')+' en '+D.n],[s.jet[0],'jetons joués']])+A.liens(),'Rejouer',null,ok)})}
  function potes(C,k,n){var M=fond(),sc=[0,0,0,0],pr=0;part(C,function(){var js=[],i;for(i=0;i<n;i++)js.push({n:X.NOM[i]});var s=mkDuel(Object.assign({},JEU[k]),js,{titre:n+' joueurs',c:M.c,cad:M.cad});s.prem=s.tour=pr%n+1;pr++;return s},function(s){if(s.w)sc[s.w-1]++;A.ecran(C,s.eg?'Égalité !':X.NOM[s.w-1]+' gagne !','<span class="q4-sc">'+s.j.map(function(j,i){return '<span style="--c:'+X.COL[i]+'"><b>'+sc[i]+'</b>'+j.n+'</span>'}).join('')+'</span>'+A.liens(),'Rejouer',null,!s.eg)})}
  function rapide(C,k){if(k==='bot')robots(C,k,'Contre '+Q.BOT[A.diff()]);else if(k==='b3'||k==='b4')robots(C,k,'Contre '+(k==='b3'?2:3)+' robots');else potes(C,k,k==='duo'?2:+k[1])}
  function mini(C,k){if(k!=='casse'){robots(C,k,NMI[k]);return}var d=A.diff(),D=DIF[d],M=fond();part(C,function(){return mkCasse(U.mel(Math.random,X.CT[d+1]).map(function(p){return {p:p,k:d+1}}),{titre:'Casse-têtes',vies:3,c:M.c,cad:M.cad})},function(s){var nb=C.best('casse-'+D.id,s.i),r=C.best('casse-'+D.id)||0;if(nb&&s.i)Q.gagne(2+d*2,'record aux casse-têtes');if(s.i>=5)C.win();A.ecran(C,s.i+' casse-tête'+(s.i>1?'s':'')+' trouvé'+(s.i>1?'s':''),Q.record(nb&&s.i,r)+A.liens(),'Rejouer',null,s.i>0)})}
  function vics(C,k){var v=C.best('v-'+k+'-'+A.dif().id);return v?v+' victoire'+(v>1?'s':''):''}

  /* ---------- démonstrations ---------- */
  function film(q,x){var s,L,i,r,M;function bots(r,f){var l=[];for(var i=0;i<(r.np||2);i++)l.push({n:'',bot:f});return l}
    if(q==='niveau'){L=niveau(x);s=L.t==='casse'?mkCasse([{p:L.ct,k:L.k}],{c:L.c,cad:L.cad}):mkDuel(L.r,bots(L.r,.5),{c:L.c,cad:L.cad})}
    else if(q==='mini'){M=WO[{casse:5,cinq:6,pop:7,eclair:9}[x]];s=x==='casse'?mkCasse([{p:X.CT[2][Math.floor(Math.random()*60)],k:2}],{c:M.c,cad:M.cad}):mkDuel(Object.assign({},JEU[x]),bots(JEU[x],.45),{c:M.c,cad:M.cad})}
    else{i=film.i=(film.i||0)+1;M=WO[(Math.floor(Math.min(NB-1,A.etoiles().length)/PM)+i-1)%WO.length];r=i%3?{}:{co:9,li:7,np:4};s=mkDuel(r,bots(r,.55),{c:M.c,cad:M.cad})}
    if(s.mot==='casse')s.j[0].bot=1;s.live=false;s.ph='jeu';s.vit=x==='eclair'?1.7:1;if(q!=='niveau'&&s.mot==='duel')for(i=0;i<(q==='menu'?5:3+Math.random()*5);i++){var m=X.robot(s.P,s.tour,.6);X.pose(s.P,m,s.tour);if(X.gagnant(s.P,m,s.tour)){X.enleve(s.P,m,s.tour);break}s.P.coups++;s.tour=s.tour%s.P.np+1}X.gele(s.P);
    var fini=0;s.fin=function(){fini=1};s.man=1;return {s:s,pas:function(dt){pas(s,dt);return fini||s.h>60},peint:function(g){peint(s,g,960,540,1)}}}

  /* ---------- salon ---------- */
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={normal:['Classique','Aligne 4 jetons, de 2 à 4 joueurs',SV+'<circle class="a" cx="11" cy="17" r="8"/><circle class="b" cx="32" cy="17" r="8"/><circle class="a" cx="53" cy="17" r="8"/></svg>'],cinq:['Aligne 5','Une grande grille, et 5 jetons à aligner',SV+'<circle class="a" cx="6" cy="17" r="5"/><circle class="a" cx="19" cy="17" r="5"/><circle class="a" cx="32" cy="17" r="5"/><circle class="a" cx="45" cy="17" r="5"/><circle class="a d" cx="58" cy="17" r="5"/></svg>'],
    pop:['Retire un jeton','On peut aussi retirer un de ses jetons du bas',SV+'<circle class="b" cx="32" cy="9" r="7"/><circle class="a p" cx="32" cy="25" r="7"/></svg>'],eclair:['Éclair','6 secondes par coup, sinon il est joué au hasard',SV+'<path class="b e" d="M36 1L20 19h10l-4 14 18-20H33z"/></svg>']};
  function regles(m,np){var r=Object.assign({},m==='normal'?{}:JEU[m]);if(np>2){r.co=9;r.li=7}r.np=np;return r}
  function hote(C,R){HO={R:R,n:0,pts:{},noms:{},prem:0};hoteManche(C)}
  function hoteManche(C){var h=HO,l=net.players.slice(0,4);h.n++;if(l.length<2){HO=null;A.attente(C);PP.toast('Il faut être au moins 2','warn');return}h.ids=l.map(function(p){return p.id});h.ids.forEach(function(i,k){if(h.pts[i]==null)h.pts[i]=0;h.noms[i]=l[k].name});
    var m={t:'c4-go',n:h.n,N:h.R.N,m:h.R.m,ids:h.ids,noms:h.noms,pts:h.pts,g:1+Math.floor(Math.random()*1e6),pr:h.prem++%h.ids.length+1,w:Math.floor(Math.random()*WO.length)};h.r=regles(m.m,h.ids.length);h.P=X.neuf({co:h.r.co,li:h.r.li,n:h.r.n,np:h.r.np,pop:h.r.pop,g:m.g});h.tour=m.pr;h.k=0;h.ph='j';h.tt=PP.temps()+(h.n===1?3400:2400);net.all(m)}
  function hoteJoue(m){var h=HO;if(!X.peut(h.P,m,h.tour))return;var p=h.tour,i;X.pose(h.P,m,p);h.P.coups++;var w=X.gagnant(h.P,m,p);h.k++;h.tt=PP.temps()+700;if(!w)suite(h);var nul=!w&&(!X.coups(h.P,h.tour).length||h.P.coups>90);if(w)h.pts[h.ids[w-1]]++;if(w||nul){h.ph='w';h.t1=PP.temps()+4200}net.all({t:'c4-m',n:h.n,k:h.k,m:m,p:p,pts:h.pts})}
  function suite(h){for(var i=0;i<h.P.np;i++){h.tour=h.tour%h.P.np+1;if(net.slot(h.ids[h.tour-1])>=0)break}}
  function hotePas(C){var h=HO,now=PP.temps();if(!h||!net.isHost)return;var la=h.ids.filter(function(i){return net.slot(i)>=0}).length;
    if(h.ph==='j'){if(la<2){h.ph='w';h.t1=now+900;h.R=Object.assign({},h.R,{N:h.n});return}if(net.slot(h.ids[h.tour-1])<0){suite(h);net.all({t:'c4-t',n:h.n,k:h.k,tour:h.tour});return}if(now-h.tt>(h.r.sec?h.r.sec*1000+400:45000)){var l=X.coups(h.P,h.tour);hoteJoue(h.r.sec?l[Math.floor(Math.random()*l.length)]:X.robot(h.P,h.tour,.5))}return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.R.N&&la>=2){hoteManche(C);return}h.ph='fin';net.all({t:'c4-fin',pts:h.pts,noms:h.noms})}}
  function recoit(C,m,from){CC=C;if(net.isHost&&HO&&m.t==='c4-v'&&HO.ph==='j'&&m.n===HO.n&&m.k===HO.k&&from===HO.ids[HO.tour-1])hoteJoue(m.m|0);
    if(m.t==='players'&&S&&S.salon)S.parti=S.j.map(function(j){return net.slot(j.id)<0});
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='c4-go'&&MOD[m.m]&&m.ids){var r=regles(m.m,m.ids.length),M=WO[m.w%WO.length],i=m.ids.indexOf(net.me.id);S=partie({salon:1,r:r,titre:MOD[m.m][0],c:M.c,cad:M.cad,sn:m.n,sN:m.N,pts:m.pts,j:m.ids.map(function(i){return {id:i,n:m.noms[i]}}),ct:m.n===1?3:2,compte:m.n===1});S.prem=m.pr;grille(S,m.g);S.regle=i<0?'Tu regardes la partie, 4 joueurs au plus':regleT(r.np>2?Object.assign({},r,{np:2}):r);S.moi=i;taille(C);touches(C,r.pop);A.vue().classList.toggle('sr-non',Q.droit());A.mancheSalon(C);return}
    var s=S;if(!s||!s.salon)return;
    if(m.t==='c4-m'&&m.n===s.sn){if(s.ph==='carte'){s.ph='jeu';s.t=0}s.att=0;s.nk=m.k;s.npts=m.pts;s.file.push(m.m)}
    if(m.t==='c4-t'&&m.n===s.sn){s.tour=m.tour;s.tt=0;s.att=0}
    if(m.t==='c4-fin'){HO=null;S=null;var me=net.me.id,l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]],ga=!ega&&l[0]===me;if(ga)C.win();if(net.isHost){var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      A.attente(C,ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l[0]]+' gagne la partie !',PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:m.pts[i]+' manche'+(m.pts[i]>1?'s':'')}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit')}}

  /* ---------- souris, doigt, clavier ---------- */
  function vise(s,x,y,C){var P=s.P,L=place(P,C.W,C.H),c=Math.floor((x-L.x)/L.cs);if(c<0||c>=P.co)return -1;return P.pop&&y>L.y+P.li*L.cs+8&&X.peut(P,100+c,s.tour)?100+c:c}
  function clic(s,m){if(m<0||!humain(s)||s.rate)return;if(!X.peut(s.P,m,s.tour)){dit(s,m===s.P.gel?'Cette colonne est gelée':'Cette colonne est pleine');bruit(s,function(){PP.sfx.play('tick')});return}
    if(s.salon){s.att=1;s.vis=null;net.send({t:'c4-v',n:s.sn,k:s.nk||0,m:m});return}if(s.mot==='casse')essaye(s,m);else joue(s,m)}
  var ICO={bot:Q.ICO.bot,duo:Q.ICO.duo,b:function(n){return '<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true">'+(n===2?[[9,14],[23,14]]:n===3?[[8,20],[24,20],[16,7]]:[[9,7],[23,7],[9,21],[23,21]]).map(function(p,i){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6" style="--i:'+i+'"/>'}).join('')+'</svg>'},r:function(n){return '<svg class="ic-r" viewBox="0 0 32 28" aria-hidden="true">'+(n===2?[4,18]:[0.5,11.5,22.500]).map(function(x,i){return '<g style="--i:'+i+'"><rect x="'+x+'" y="9" width="'+(n===2?11:9)+'" height="12" rx="2"/><path d="M'+(x+(n===2?4.7:3.7))+' 5h1.600v4h-1.600z"/><rect class="n" x="'+(x+1.8)+'" y="12.500" width="2" height="3"/><rect class="n" x="'+(x+(n===2?7.2:5.2))+'" y="12.500" width="2" height="3"/></g>'}).join('')+'</svg>'}};
  A=Q({id:ID,nom:'Quatre en ligne',px:'c4',dif:DIF,pm:PM,mondes:PMON,niveau:niveau,cols:3,
    cartes:[{k:'bot',n:'Contre le robot',d:'Un contre un, sur la grille classique',ico:ICO.bot},{k:'b3',n:'Contre 2 robots',d:'Trois couleurs, sur une grande grille',ico:ICO.r(2)},{k:'b4',n:'Contre 3 robots',d:'Quatre couleurs, sur une grande grille',ico:ICO.r(3)},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son tour',ico:ICO.duo},{k:'t3',n:'3 joueurs',d:'Même écran, sur une grande grille',ico:ICO.b(3)},{k:'t4',n:'4 joueurs',d:'Même écran, sur une grande grille',ico:ICO.b(4)}],
    recs:function(C){return {bot:vics(C,'bot')||'Face à '+Q.BOT[A.diff()],b3:vics(C,'b3'),b4:vics(C,'b4')}},
    titre:'Mini-jeux',minis:[{k:'casse',n:'Casse-têtes',d:'Trouve le coup qui gagne à tous les coups'},{k:'cinq',n:'Aligne 5',d:'Une grande grille, et un jeton de plus'},{k:'pop',n:'Retire un jeton',d:'Enlève un de tes jetons du bas, tout descend'},{k:'eclair',n:'Éclair',d:'6 secondes pour jouer chaque coup'}],
    rec:function(C,k){if(k==='casse'){var r=C.best('casse-'+A.dif().id);return r?'Record : '+r+' trouvés':'Gagne en '+(A.diff()+1)+' coup'+(A.diff()?'s':'')}return vics(C,k)||'Pas encore gagné'},
    film:film,jouer:jouerNiveau,rapide:rapide,mini:mini,vide:function(){S=null;HO=null;var v=A&&A.vue();if(v)v.classList.remove('sr-non')},recoit:recoit,
    regle:'<p>Choisis une colonne, ton jeton tombe tout en bas. Le premier qui aligne 4 jetons gagne, en ligne, en colonne ou en diagonale. Avant de jouer, regarde toujours si l\'autre peut gagner au coup suivant.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Quatre en ligne. On joue de 2 à 4, et le chef choisit la règle et le nombre de manches.</p>',
    salon:{titre:'Quatre en ligne entre potes',modes:MOD,opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]}],reg:{m:'normal',N:3},lance:hote}});
  A.def({
    mouse:function(C,t,x,y,e){var s=S;if(!C.running||!s||!s.P)return;if(t==='move'){s.kb=0;if(e&&e.pointerType==='touch'){s.vis=null;return}var m=humain(s)&&!s.rate?vise(s,x,y,C):-1;s.vis=m>=0?{m:m,p:s.tour}:null;if(m>=0)s.k=m%100;return}
      if(t==='down'){if(e&&e.button)return;if(s.ph==='carte'){if(!s.salon&&s.t>.5)s.ct=Math.min(s.ct,s.t+.18);return}clic(s,vise(s,x,y,C))}},
    key:function(C,c,d,e){var s=S;if(!d||!C.running||!s||e&&(e.ctrlKey||e.metaKey))return;var ok=c==='Space'||c==='Enter'||c==='NumpadEnter';if(s.ph==='carte'){if(ok&&!s.salon&&s.t>.3)s.ct=Math.min(s.ct,s.t+.18);return}
      var g=c==='ArrowLeft'||c==='KeyA',r=c==='ArrowRight'||c==='KeyD';if(g||r){s.k=Math.max(0,Math.min(s.P.co-1,s.k+(r?1:-1)));s.kb=1;s.vis=null}else if(ok)clic(s,s.k);else if((c==='ArrowDown'||c==='KeyS')&&s.P.pop&&X.peut(s.P,100+s.k,s.tour))clic(s,100+s.k)},
    step:function(C,dt){if(S){taille(C);pas(S,dt);if(S&&S.salon&&S.npts&&S.ph==='finit')S.pts=S.npts}if(HO)hotePas(C)},
    draw:function(C){if(A.panneau==='menu'||A.panneau==='niveaux')return;if(S)peint(S,C.g,C.W,C.H);else X.fond(C.g,C.W,C.H,'#1b1815',0)}});
  PP.c4={etat:function(){return S},hote:function(){return HO},niveau:niveau,mkDuel:mkDuel,mkCasse:mkCasse,film:film,peint:peint,pas:pas,place:place,NB:NB};
})();

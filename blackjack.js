/* Pixel Pause — Blackjack (refait le 31/12/2026) : 120 niveaux, table libre, robots, mini-jeux, salon jusqu'à 5. Table, cartes et boutons : tables.js.
   T : j = places {st, mise, pret, m: mains [{c: cartes, m: mise, dbl, fin, res, g: jetons rendus}]}, d = cartes du croupier, cur = [place, main]
   R (règles) : cible 21 ou 24, jok (jokers), n2 (deux mains), vu (croupier à découvert), sec, haut (sans les petites cartes), min, suite, N mains, but, serie, duel, fixe */
(function(){
  'use strict';
  var K=PP_TABLES,Q=PP_GRILLES,X=PP_TERRAIN,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,cl=U.cl,ev=K.ev,PM=12,A;
  var DIF=X.dif([{t:'Un conseil s\'affiche à chaque coup',R:{aide:1},f:.35},{t:'Les règles normales, sans aide',R:{},f:.6},{t:'10 secondes pour décider, et le croupier tire sur 17 avec un as',R:{sec:10,s17:1},f:.85},{t:'7 secondes, le croupier tire sur 17 avec un as, et le blackjack paie moins',R:{sec:7,s17:1,p65:1},f:1}]);
  var WO=[{n:'Le petit salon',c:'#1f6b47',s:'foret',t:'Approche-toi de 21 sans dépasser',r:{}},
    {n:'La ville',c:'#9a5a12',s:'ville',t:'Nouveau : des jokers, qui valent ce qu\'il te faut',r:{jok:3}},
    {n:'Le bateau',c:'#1a6880',s:'mer',t:'Nouveau : deux mains à la fois',r:{n2:1}},
    {n:'Le saloon',c:'#964825',s:'desert',t:'Nouveau : le croupier montre ses cartes, mais il gagne les égalités',r:{vu:1}},
    {n:'Le palais de glace',c:'#2f658f',s:'neige',t:'Nouveau : il faut viser 24',r:{cible:24}},
    {n:'La nuit',c:'#332d66',s:'nuit',t:'Nouveau : 6 secondes pour décider',r:{sec:6}},
    {n:'La fabrique',c:'#a63a6b',s:'bonbon',t:'Nouveau : un paquet sans les petites cartes',r:{haut:1}},
    {n:'Le volcan',c:'#8c2817',s:'volcan',t:'Nouveau : 100 jetons au moins à chaque main',r:{min:100}},
    {n:'La fête',c:'#6a3699',s:'fete',t:'Nouveau : les mains gagnées d\'affilée paient de plus en plus',r:{suite:1}},
    {n:'Le château',c:'#5b4930',s:'chateau',t:'Toutes les règles mélangées',r:null}],NB=WO.length*PM;
  var FIN=[{jok:3,sec:7},{n2:1,vu:1},{cible:24,jok:2},{suite:1,min:50},{haut:1,sec:6},{n2:1,suite:1}],SUITE=['b0','s0','b1','s1','b2','d0','b3','s2','b4','s3','b5','d1'];
  function regle(r){return r.jok?'Les jokers valent ce qu\'il te faut':r.n2?'Tu joues deux mains à la fois':r.vu?'Tu vois les cartes du croupier, mais il gagne les égalités':r.cible===24?'Il faut viser 24, et le croupier s\'arrête à 20':r.haut?'Le paquet commence au 6 : on dépasse vite':r.suite?'Chaque main gagnée d\'affilée paie plus':r.min>10?r.min+' jetons au moins à chaque main':r.sec?r.sec+' secondes pour décider':'Approche-toi de 21 sans dépasser'}
  function niveau(n){var w=Math.floor(n/PM),x=SUITE[n%PM],z=+x[1],M=WO[w],t=n/(NB-1),r=Object.assign({},M.r||FIN[z%6]),L={w:w,c:M.c,r:r,f:.3+t*.7};if(t>.45)r.s17=1;
    if(x[0]==='b'){var vb=Math.round((560+t*330+z*10)/20)*20;r.N=12;r.but=vb;L.st=500;L.n='Le magot';L.but='Passe de 500 à '+vb+' jetons en 12 mains';L.e=['Atteins '+vb+' jetons','Réussis en 8 mains','Réussis en 4 mains'];L.p=[4,8]}
    else if(x[0]==='s'){var q=t<.3?[2,6]:t<.6?[3,8]:t<.85?[3,7]:[4,9];r.serie=q[0];r.N=q[1];r.fixe=100;delete r.min;L.st=3000;L.n='La série';L.but='Gagne '+q[0]+' mains sur '+q[1];L.e=['Gagne '+q[0]+' mains','Réussis en '+(q[0]+2)+' mains','Réussis en '+(q[0]+1)+' mains'];L.p=[q[0]+1,q[0]+2]}
    else{L.boss=1;L.rob=Q.ROB[w];r.N=z?8:6;r.duel=1;L.nr=z&&w>3?2:1;L.st=500;L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Le plus de jetons après '+r.N+' mains';L.e=['Finis premier','Finis avec 200 jetons d\'avance','Finis avec 500 jetons d\'avance']}
    return L}

  /* ---------- règles ---------- */
  function val(h,cb){var t=0,a=0,k=0;cb=cb||21;h.forEach(function(c){if(c.x)return;if(c.r===15){k++;t++}else if(c.r===14){a++;t++}else t+=Math.min(10,c.r)});var s=false;while(a&&t+10<=cb){t+=10;a--;s=true}while(k&&t<cb){t+=Math.min(10,cb-t);k--;s=true}return {t:t,s:s}}
  function nat(h,cb){return cb===21&&h.length===2&&val(h,cb).t===21}
  function neuf(R,j){R=Object.assign({cible:21,min:10},R);return K.table({R:R,j:j.map(function(x){return Object.assign({mise:0,m:[],g:0,sv:0},x)}),ph:'mise',main:1,d:[],cur:null,t:0,pq:[]})}
  function tire(T){if(T.pq.length<40)T.pq=K.paquet(4,{jok:T.R.jok,min:T.R.haut?6:2});return T.pq.pop()}
  function minimum(T,j){return Math.min(T.R.min,j.st)}
  function pret(T,i){var j=T.j[i];if(T.R.fixe)j.mise=T.R.fixe;var n=T.R.n2&&!T.R.fixe?2:1;j.mise=Math.max(minimum(T,j),Math.min(j.mise,Math.floor(j.st/n)));if(j.st<1)return;j.pret=1;ev(T,'pret',i)}
  function donne(T){T.ph='donne';T.d=[];T.file=[];var i,k;T.j.forEach(function(j){j.m=[];if(!j.pret)return;var n=T.R.n2&&j.st>=j.mise*2?2:1;for(k=0;k<n;k++){j.st-=j.mise;j.m.push({c:[],m:j.mise})}});
    for(k=0;k<2;k++){for(i=0;i<T.j.length;i++)T.j[i].m.forEach(function(m,h){T.file.push([i,h])});T.file.push(null)}T.t=.25;T.v++}
  function main(T){return T.cur&&T.j[T.cur[0]].m[T.cur[1]]}
  function finie(T,m){return m.fin||val(m.c,T.R.cible).t>=T.R.cible}
  function suivant(T){var a=T.cur?T.cur[0]:0,b=T.cur?T.cur[1]:-1;for(var i=a;i<T.j.length;i++)for(var h=i===a?b+1:0;h<T.j[i].m.length;h++){if(!finie(T,T.j[i].m[h])){T.cur=[i,h];T.t=tempsDe(T,i);T.v++;return}}T.cur=null;T.ph='croupier';T.t=.6;T.v++}
  function tempsDe(T,i){var j=T.j[i];return j.bot!=null?.7+Math.random()*.4:j.parti?.2:T.R.sec||(T.salon?35:1e9)}
  function peut(T,i,a){var j=T.j[i],m=main(T);if(T.ph!=='jeu'||!T.cur||T.cur[0]!==i||!m)return false;return a==='c'||a==='r'?true:m.c.length===2&&j.st>=m.m&&(a==='d'||a==='p'&&j.m.length<4&&vc(m.c[0])===vc(m.c[1]))}
  function vc(c){return c.r===15?0:c.r===14?11:Math.min(10,c.r)}
  function agir(T,i,a,x){var j=T.j[i],m;if(!j)return;
    if(a==='m'){if(T.ph==='mise'&&!j.pret){j.mise=Math.max(0,Math.min(Math.floor(j.st/(T.R.n2?2:1)),Math.round(+x||0)));T.v++}return}
    if(a==='go'){if(T.ph==='mise'&&!j.pret)pret(T,i);return}
    if(a==='ref'){if(T.ph==='mise'&&!T.salon&&j.st<10)j.st=1000,T.v++;return}
    if(!peut(T,i,a))return;m=main(T);
    if(a==='c'){m.c.push(tire(T));ev(T,'c',i);T.t=tempsDe(T,i);if(finie(T,m)){if(val(m.c,T.R.cible).t>T.R.cible)ev(T,'saute',i);suivant(T)}}
    else if(a==='r'){m.fin=1;ev(T,'r',i);suivant(T)}
    else if(a==='d'){j.st-=m.m;m.m*=2;m.dbl=1;m.fin=1;m.c.push(tire(T));ev(T,'d',i);if(val(m.c,T.R.cible).t>T.R.cible)ev(T,'saute',i);suivant(T)}
    else if(a==='p'){j.st-=m.m;var n={c:[m.c.pop(),null],m:m.m,sep:1};m.sep=1;m.c.push(tire(T));n.c[1]=tire(T);j.m.splice(T.cur[1]+1,0,n);ev(T,'p',i);T.t=tempsDe(T,i);if(finie(T,m))suivant(T)}}
  /* le bon coup, ou presque : c = carte, r = rester, d = doubler, p = partager */
  function conseil(T,i){var R=T.R,m=main(T),v=val(m.c,R.cible),d=T.d,dec=R.cible-21,t=v.t-dec,u;
    if(R.vu){u=val(d,R.cible).t;if(u>=R.cible-4)return v.t<=u?'c':'r';return v.t>=R.cible-(u-dec>11?8:5)?'r':t>=10&&t<=11&&peut(T,i,'d')?'d':'c'}
    u=vc(d[0])||11;
    if(peut(T,i,'p')){var q=vc(m.c[0]);if(q===11||q===8||(q===9||q===7||q===6||q===3||q===2)&&u<7)return 'p'}
    if(v.s)return t>=19||t===18&&u<9?'r':'c';if(t===11||t===10&&u<10)return peut(T,i,'d')?'d':'c';if(t>=17)return 'r';return t>=13&&u<7||t===12&&u>3&&u<7?'r':'c'}
  function bilan(T){var R=T.R,cb=R.cible,d=val(T.d,cb).t,dn=nat(T.d,cb),x={};T.j.forEach(function(j,i){if(!j.m.length)return;var mis=0,rend=0;j.m.forEach(function(m){var t=val(m.c,cb).t,n=nat(m.c,cb)&&!m.sep;mis+=m.m;
        m.res=t>cb?'saute':n&&!dn?'bj':dn&&!n?'perdu':d>cb||t>d?'gagne':t===d&&!R.vu?'egal':'perdu';var g=m.res==='bj'?m.m*(R.p65?1.2:1.5):m.res==='gagne'?m.m:0;if(g&&R.suite&&j.sv)g*=1+.5*Math.min(4,j.sv);g=Math.round(g);m.g=m.res==='egal'?m.m:g?g+m.m:0;rend+=m.g});
      j.st+=rend;var net=rend-mis;if(net>0){j.g++;j.sv++}else if(net<0)j.sv=0;x[i]=net});
    T.ph='bilan';T.t=T.salon?2.8:2.2;ev(T,'res',-1,x)}
  function apres(T){var R=T.R,a=T.j[0],f=null,s=T.j.filter(function(j){return j.st>=1&&!j.parti});
    if(R.but){if(a.st>=R.but)f={ok:1};else if(a.st<10)f={why:'sec'};else if(T.main>=R.N)f={why:'N'}}
    else if(R.serie){if(a.g>=R.serie)f={ok:1};else if(R.N-T.main<R.serie-a.g)f={why:'N'}}
    else if(R.N&&(T.main>=R.N||!s.length||T.salon&&s.length<2&&T.j.length>1||!T.salon&&a.st<1)){var m=Math.max.apply(null,T.j.slice(1).map(function(j){return j.st}).concat(-1));f={ok:a.st>m&&a.st>0}}
    if(f){f.main=T.main;T.fin=f;T.v++;return}
    T.main++;T.ph='mise';T.t=T.salon?22:0;T.d=[];T.j.forEach(function(j){j.m=[];j.pret=0;j.mise=Math.min(j.mise,j.st)});T.v++}
  function avance(T,dt){if(T.fin)return;var i,j;
    if(T.ph==='mise'){T.t-=dt;var tous=true;for(i=0;i<T.j.length;i++){j=T.j[i];if(j.st<1||j.parti||j.pret)continue;if(j.bot!=null){j.mise=Math.max(T.R.min,Math.round(j.st*(.1+Math.random()*.25*(1.2-j.bot/2))/10)*10);pret(T,i)}else if(T.R.fixe)pret(T,i);else if(T.salon&&T.t<=0)pret(T,i);else tous=false}
      if(tous){if(T.j.some(function(q){return q.pret}))donne(T);else apres(T)}return}
    T.t-=dt;if(T.t>0)return;
    if(T.ph==='donne'){if(T.file.length){var f=T.file.shift();if(f)T.j[f[0]].m[f[1]].c.push(tire(T));else T.d.push(tire(T));T.t=.2;ev(T,'c',-1);return}
      T.ph='jeu';T.cur=null;var u=vc(T.d[0]);if(u>=10&&nat(T.d,T.R.cible)){T.ph='croupier';T.t=.7;T.v++;return}suivant(T);return}
    if(T.ph==='jeu'){i=T.cur[0];j=T.j[i];if(j.bot!=null){var a=conseil(T,i);if(Math.random()>.55+j.bot*.45)a=Math.random()<.5?'c':'r';agir(T,i,peut(T,i,a)?a:'r')}else{ev(T,'tard',i);agir(T,i,'r')}return}
    if(T.ph==='croupier'){if(!T.decouvert){T.decouvert=1;ev(T,'vois',-1);T.t=.65;return}var v=val(T.d,T.R.cible),st=T.R.cible-4,reste=T.j.some(function(q){return q.m.some(function(m){return val(m.c,T.R.cible).t<=T.R.cible&&!(nat(m.c,T.R.cible)&&!m.sep)})});
      if(reste&&(v.t<st||v.t===st&&v.s&&T.R.s17)){T.d.push(tire(T));ev(T,'c',-1);T.t=.65;return}T.decouvert=0;bilan(T);return}
    if(T.ph==='bilan')apres(T)}
  function cache(T){return !T.R.vu&&(T.ph==='donne'||T.ph==='jeu')||T.ph==='croupier'&&!T.decouvert&&!T.R.vu}
  function vue(T){var o=K.copie(T);delete o.pq;delete o.file;if(cache(T)&&o.d[1])o.d[1]={x:1,id:o.d[1].id};return o}

  /* ---------- dessin ---------- */
  function aMoi(p){var T=p.T,l=p.loc;if(T.ph==='mise'){for(var k=0;k<l.length;k++)if(!T.j[l[k]].pret&&T.j[l[k]].st>0)return l[k];return -1}return T.ph==='jeu'&&T.cur&&l.indexOf(T.cur[0])>=0?T.cur[0]:-1}
  function bulle(g,x,y,t,c,tc,z){z=z||24;g.font='400 '+z+'px Anton, Impact, sans-serif';var w=g.measureText(t).width+z*.9;box(g,x-w/2,y-z*.72,w,z*1.44,z*.4,c);big(g,t,x,y,z,tc||'#fff');return w}
  function total(T,h){var v=val(h,T.R.cible);return String(v.t)}
  var RES={bj:['Blackjack !',CO.Y,CO.K],gagne:['Gagné',CO.G],egal:['Égalité','#5b6270'],perdu:['Perdu','#3a342c'],saute:['Dépassé',CO.R]};
  function dMain(p,g,m,cx,y,w,av,on,pt){var T=p.T,n=m.c.length,st=n>1?Math.min(w*(pt?.5:1.05),(av-w)/(n-1)):0,x=cx-(st*(n-1)+w)/2,fini=T.ph==='bilan',k;if(on){box(g,x-12,y-12,st*(n-1)+w+24,w*1.4+24,16,'rgba(255,255,255,.17)')}
    m.c.forEach(function(c,i){K.pose(p,g,c,x+i*st,y,w,{gris:fini&&(m.res==='perdu'||m.res==='saute'),or:fini&&(m.res==='gagne'||m.res==='bj')&&!pt})});
    if(n){var v=val(m.c,T.R.cible).t;bulle(g,x+st*(n-1)+w,y+(pt?0:4),total(T,m.c),v>T.R.cible?CO.R:v===T.R.cible?CO.Y:'#141210',v===T.R.cible?CO.K:'#fff',pt?18:26)}
    if(fini&&m.res){k=RES[m.res];bulle(g,cx,y+w*1.4+(pt?14:22),Q.trad(k[0])+(m.g>m.m?' +'+(m.g-m.m):''),k[1],k[2],pt?17:25)}else if(m.m&&!T.R.fixe)K.pile(g,cx-(pt?16:22),y+w*1.4+(pt?17:26),m.m,pt?10:15)}
  function peint(p,g,W,H,nu){var T=p.T,R=T.R,v=H>W,i,j,n=T.j.length;K.tapis(g,W,H,p.c,p.h);
    var loc=p.loc.length?p.loc:nu?[0]:[],autres=[];for(i=0;i<n;i++)if(loc.indexOf(i)<0)autres.push(i);
    /* le croupier */
    var dw=v?88:nu?122:80,dy=v?96:nu?30:78,nd=T.d.length,ds=nd>1?Math.min(dw*1.06,(v?300:360)/(nd-1)):0,dx=W/2-(ds*(nd-1)+dw)/2,ca=cache(T);
    if(!nd){lab(g,T.ph==='mise'?'Le croupier attend les mises':'',W/2,dy+dw*.7,20,'rgba(255,255,255,.75)','center',W-60)}
    T.d.forEach(function(c,k){K.pose(p,g,ca&&k===1&&!c.x?{x:1,id:c.id}:c,dx+k*ds,dy,dw)});
    if(nd){var vis=ca?T.d.slice(0,1):T.d,dt=val(vis,R.cible).t;bulle(g,dx+ds*(nd-1)+dw,dy+4,String(dt),dt>R.cible?CO.R:'#141210','#fff',26);if(!v)lab(g,'Croupier',dx-18,dy+dw*.7,19,'rgba(255,255,255,.8)','right')}
    /* les autres joueurs */
    autres.forEach(function(ix,k){var a=T.j[ix],cx,cy,w=v?46:50,av;if(v){av=(W-20)/autres.length;cx=10+av*(k+.5);cy=278}else{cx=k%2?W-112:112;cy=(nu?70:84)+(k>>1)*186;av=190}
      var on=T.ph==='jeu'&&T.cur&&T.cur[0]===ix,la=Math.min(170,av-8);box(g,cx-la/2,cy-(v?46:0),la,36,9,on?CO.Y:'rgba(20,18,16,.72)');lab(g,a.n,cx-la/2+10,cy-(v?28:-19),16,on?CO.K:'#fff','left',la-66);big(g,K.court(a.st),cx+la/2-10,cy-(v?28:-19),19,on?CO.K:CO.Y,56,'right');
      var y=cy+(v?4:52);if(a.m.length){var nm=a.m.length;a.m.forEach(function(m,h){dMain(p,g,m,cx+(h-(nm-1)/2)*(la/nm),y,nm>1?w*.8:w,la/nm-6,on&&T.cur[1]===h,1)})}else lab(g,a.parti?'Parti':a.st<1?'À sec':a.pret?'Prêt, mise '+a.mise:'Choisit sa mise',cx,y+24,16,'rgba(255,255,255,.85)','center',la)});
    /* moi */
    var mw=v?100:nu?146:92,my=v?(autres.length?452:380):nu?268:238,xa=autres.length&&!v?226:v?14:110,xb=W-xa,ms=[],ici=aMoi(p);
    loc.forEach(function(ix){var a=T.j[ix];if(a.m.length)a.m.forEach(function(m,h){ms.push([ix,m,h])});else ms.push([ix,null,0])});
    var e=(xb-xa)/ms.length;if(ms.length>1&&mw>e*.42)mw=Math.max(56,e*.42);
    ms.forEach(function(q,k){var cx=xa+e*(k+.5),a=T.j[q[0]],on=T.ph==='jeu'&&T.cur&&T.cur[0]===q[0]&&T.cur[1]===q[2];if(q[1])dMain(p,g,q[1],cx,my,mw,e-26,on&&(ms.length>1||nu),0);
      else if(!nu){U.ring(g,cx,my+62,58,ici===q[0]||a.pret?CO.Y:'rgba(255,255,255,.35)',4);if(a.mise){K.jeton(g,cx,my+62,42,K.jetonC(a.mise),K.court(a.mise))}else lab(g,a.st<1?'À sec':'Ta mise',cx,my+62,19,'rgba(255,255,255,.85)')}
      if(loc.length>1){lab(g,a.n+' · '+K.court(a.st),cx,my+(v?-28:-24),18,'#fff','center',e-10)}});
    if(nu)return;
    /* bandeau */
    var a0=T.j[loc[0]==null?0:loc[0]],cen=R.N?['Main '+Math.min(T.main,R.N)+' / '+R.N]:null,dr;
    if(R.but)dr=v?K.court(a0.st)+' / '+K.court(R.but):{e:T.main<=(p.L?p.L.p[0]:0)?3:T.main<=(p.L?p.L.p[1]:0)?2:1,t:Q.fr(a0.st)+' / '+Q.fr(R.but)+' jetons'};else if(R.serie)dr=v?a0.g+' / '+R.serie+' gagnées':{e:T.main<=p.L.p[0]?3:T.main<=p.L.p[1]?2:1,t:a0.g+' / '+R.serie+' gagnées'};else if(loc.length===1)dr=Q.fr(a0.st)+' '+(p.reserve?K.BANK.nom():'jetons');
    K.haut(p,g,W,cen,dr);
    K.mots(p,g,W,H,W/2,v?(autres.length?420:310):214);
    if(p.ph!=='jeu'||T.fin)return;
    /* boutons */
    var by=v?H-196:444,j0=T.j[ici];function go(x,b){return function(){A0.joue(p,ici,x,b)}}
    if(T.ph==='jeu'&&ici>=0){var B=[['Une carte','c','KeyH','#f1ece2'],['Rester','r','KeyS','#c42a12'],['Doubler','d','KeyD','#2b6fb8'],['Séparer','p','KeyP','#7a3fb0']],ai=R.aide?conseil(T,ici):'';
      B.forEach(function(b,k){var w=v?250:176,x=v?14+(k%2)*262:W/2-(4*w+3*14)/2+k*(w+14),y=v?by+(k>>1)*88:by;K.bouton(p,g,x,y,w,v?74:62,b[0],go(b[1]),{k:[b[2]],c:b[3],tc:b[1]==='c'?'#141210':'#fff',off:!peut(T,ici,b[1]),z:v?25:23,sel:ai===b[1]})});
      if(ai)lab(g,'Le conseil est entouré en jaune',W/2,v?by-20:by+78,16,'rgba(255,255,255,.85)');
      if(loc.length>1)lab(g,'Au tour de '+j0.n,W/2,v?by-20:by+78,18,'#fff');
      if(R.sec||T.salon){var tk=cl(T.t/(R.sec||35));g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,56,W,8);g.fillStyle=tk<.35?CO.R:CO.Y;g.fillRect(0,56,W*tk,8)}return}
    if(T.ph==='mise'&&ici>=0&&!R.fixe){var mx=Math.floor(j0.st/(R.n2?2:1)),mi=minimum(T,j0),l=[10,25,100,500];if(R.min>=100)l=[50,100,250,500];
      if(j0.st<10&&!T.salon){K.bouton(p,g,W/2-150,by,300,62,'1000 jetons gratuits',function(){PP.text('cs-cur','');A0.joue(p,ici,'ref')},{k:['Space'],c:'#7a3fb0'});return}
      function met(x){A0.joue(p,ici,'m',x)}
      if(v){K.mise(p,g,14,by-6,W-28,l,j0.mise,mx,mi,met,36);K.monnaie(p,g,W/2-100,by-104,200,38);K.bouton(p,g,14,by+56,120,64,'Effacer',function(){met(0)},{c:'#3a342c',z:20,off:!j0.mise});K.bouton(p,g,146,by+56,120,64,'Tout',function(){met(mx)},{c:'#3a342c',z:20});K.bouton(p,g,278,by+56,248,64,'Distribuer',go('go'),{k:['Space'],c:'#c42a12',off:j0.mise<mi,z:25});lab(g,j0.mise<mi?'Mise au moins '+mi+' jetons':loc.length>1?'Mise de '+j0.n:'',W/2,by+148,17,'rgba(255,255,255,.85)')}
      else{K.monnaie(p,g,24,by-52,190,38);K.mise(p,g,24,by+30,330,l,j0.mise,mx,mi,met);K.bouton(p,g,380,by,124,62,'Effacer',function(){met(0)},{c:'#3a342c',z:20,off:!j0.mise});K.bouton(p,g,516,by,150,62,'Tout miser',function(){met(mx)},{c:'#3a342c',z:20});K.bouton(p,g,W-268,by,244,62,'Distribuer',go('go'),{k:['Space'],c:'#c42a12',off:j0.mise<mi,z:25});if(j0.mise<mi||loc.length>1)lab(g,j0.mise<mi?'Mise au moins '+mi+' jetons':'Mise de '+j0.n,W/2,by-30,17,'rgba(255,255,255,.85)')}return}
    var s=T.ph==='mise'?'On attend les autres mises':T.ph==='jeu'&&T.cur?T.j[T.cur[0]].n+' joue':T.ph==='croupier'?'Au tour du croupier':'';if(s)lab(g,s,W/2,v?by+40:by+30,21,'rgba(255,255,255,.9)','center',W-40)}
  var A0={joue:function(p,i,a,x){PP.bj.joue(p,i,a,x)}};
  function effet(p,e){if(!p.live)return;var k=e.k,m=p.loc.indexOf(e.i)>=0;if(k==='c'||k==='d'||k==='p')Q.son(900,420,.05,.13,'triangle');else if(k==='pret'){if(m)Q.son(500,760,.07,.12,'triangle')}else if(k==='vois')Q.son(420,900,.07,.13,'triangle');
    else if(k==='saute'&&m){p.C.shake(4);Q.son(220,80,.3,.2,'sawtooth')}else if(k==='tard'&&m)K.dit(p,'Trop tard !');
    else if(k==='res'&&p.loc.length===1){var g=e.x[p.loc[0]];if(g==null)return;var bj=p.T.j[p.loc[0]].m.some(function(q){return q.res==='bj'});if(bj)K.dit(p,'Blackjack !',CO.Y);if(g>0)[523,659,784].forEach(function(f,i){Q.son(f,f,.14,.12,'triangle',i*.07)});else if(g<0)Q.son(300,180,.25,.13,'triangle')}}

  /* ---------- les parties ---------- */
  function robots(n,d,st){var l=[];for(var i=0;i<n;i++)l.push(K.place('b'+i,Q.BOT[(d+i)%4],st,{bot:DIF[d].f}));return l}
  var MI={joker:['Les jokers',{jok:6},'#6a3699'],deux:['Deux mains',{n2:1},'#1a6880'],vise24:['Vise 24',{cible:24},'#2f658f'],vu:['À découvert',{vu:1},'#964825']};
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],B=K.BANK;function mk(o,R,j){return K.partie(Object.assign(o,{T:neuf(R,j)}))}
    if(q==='niveau'){var j=[K.place('moi','Toi',x.st)];for(var i=0;i<(x.nr||(x.boss?1:0));i++)j.push(K.place('b'+i,i?Q.ROB[(x.w+4)%10]:x.rob,x.st,{bot:x.f}));return mk({regle:x.but},x.r,j)}
    if(q==='menu'){var w=fait.i=((fait.i||0)+1)%10;return mk({c:WO[w].c},{N:3},[K.place('a','Toi',500,{bot:.9})])}
    if(q==='mini'){var m=MI[x];return mk({c:m[2],titre:m[0],regle:regle(m[1])+'. 8 mains, à partir de 500 jetons'},Object.assign({N:8},D.R,m[1]),[K.place('moi','Toi',500)])}
    if(x==='libre'){if(live)B.plein(10);return mk({titre:'Table libre',c:'#1f6b47',regle:'Tu joues avec ta réserve : '+Q.fr(B.get())+' '+B.nom(),reserve:true},D.R,[K.place('moi','Toi',B.get())])}
    if(x==='dix')return mk({titre:'Dix mains',c:'#1a6880',regle:'10 mains pour faire grossir 1000 jetons'},Object.assign({N:10},D.R),[K.place('moi','Toi',1000)]);
    if(x==='bots')return mk({titre:'Contre 3 robots',c:['#1f6b47','#1f4f82','#8a4f0c','#8c2817'][d],regle:'Le plus de jetons après 8 mains'},Object.assign({N:8,duel:1},D.R),[K.place('moi','Toi',1000)].concat(robots(3,d,1000)));
    return mk({titre:'2 joueurs',c:'#6a3699',loc:[0,1],regle:'Le plus de jetons après 8 mains'},Object.assign({N:8,duel:1},D.R),[K.place('j1','Joueur 1',1000),K.place('j2','Joueur 2',1000)])}
  function rec(k){return PP.store('ag-bj-'+k+'-'+DIF[A?A.diff():0].id)}
  function bilanP(C,p,q,k){var T=p.T,d=A.diff(),a=T.j[0],v;
    if(k==='bots'){v=X.victoire(C,'bots',DIF[d],d,!!T.fin.ok,'Blackjack');return {t:T.fin.ok?'Tu finis premier !':'Un robot finit devant toi',h:Q.stats([[Q.fr(a.st),'jetons'],v]),b:'Revanche',ok:!!T.fin.ok,v:!!T.fin.ok}}
    if(k==='duo'){var b=T.j[1],e=a.st===b.st;return {t:e?'Égalité !':(a.st>b.st?a.n:b.n)+' gagne !',h:Q.stats([[Q.fr(a.st),'joueur 1'],[Q.fr(b.st),'joueur 2']]),b:'Revanche',ok:!e}}
    var c=k+'-'+DIF[d].id,s0=k==='dix'?1000:500,nb=a.st>s0&&C.best(c,a.st);if(nb)Q.gagne(3+d*2,'record au Blackjack');return {t:Q.fr(a.st)+' jetons',h:Q.stats([[a.g+' / '+T.main,'mains gagnées'],[(a.st>=s0?'+':'')+Q.fr(a.st-s0),'jetons']])+Q.record(nb,rec(k)?Q.fr(rec(k))+' jetons':'—'),ok:!!nb,v:a.st>=s0*2}}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',CA=function(x,c,r){return '<rect class="'+c+'" x="'+x+'" y="3" width="20" height="28" rx="3"'+(r?' transform="rotate('+r+' '+(x+10)+' 17)"':'')+'/>'};
  A=K.jeu({id:'bj',nom:'Blackjack',px:'bj',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,max:5,avanceF:26,
    cartes:[{k:'libre',n:'Table libre',d:'Avec ta réserve de jetons ou tes zgegcoins',ico:K.ICO.jeton},{k:'dix',n:'Dix mains',d:'Fais grossir 1000 jetons',ico:K.ICO.table},{k:'bots',n:'Contre 3 robots',d:'Le plus riche après 8 mains',ico:K.ICO.robs(3)},{k:'duo',n:'2 joueurs',d:'Même écran, chacun sa mise',ico:Q.ICO.duo}],
    recs:function(C){var r=rec('dix');return {libre:'Réserve : '+Q.fr(K.BANK.get()),dix:r?'Record : '+Q.fr(r):'',bots:X.vic(C,'bots',DIF[A?A.diff():0])}},
    titre:'Mini-jeux',minis:[{k:'joker',n:'Les jokers',d:'Un joker vaut toujours ce qu\'il te faut'},{k:'deux',n:'Deux mains',d:'Tu joues deux mains à chaque donne'},{k:'vise24',n:'Vise 24',d:'21 ne suffit plus, va jusqu\'à 24'},{k:'vu',n:'À découvert',d:'Le croupier montre ses deux cartes'}],
    rec:function(C,k){var r=rec(k);return r?'Record : '+Q.fr(r)+' jetons':'Pas encore de record'},
    regle:'<p>Approche-toi de 21 sans dépasser, et fais mieux que le croupier. Les figures valent 10, l\'as vaut 1 ou 11. Le croupier tire jusqu\'à 17. Un as et une figure du premier coup, c\'est un blackjack : il paie une fois et demie ta mise.</p><p>Doubler : tu doubles ta mise et tu reçois une seule carte. Séparer : avec deux cartes de même valeur, tu en fais deux mains.</p><p class="av-k">Jetons virtuels, pas d\'argent réel. À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Blackjack. On joue de 2 à 5 à la même table.</p>',
    fait:fait,avance:avance,agir:agir,vue:vue,peint:peint,effet:effet,bilan:bilanP,
    annonce:function(p){var T=p.T,R=T.R;return p.loc.length>1?['Terminé','']:R.but||R.serie?[T.fin.ok?'Réussi !':'Raté',T.fin.why==='sec'?'Plus de jetons':'']:R.duel?[T.fin.ok?'Tu finis premier !':'Un robot finit devant toi','']:['Terminé !',Q.fr(T.j[0].st)+' jetons']},
    etoiles:function(p){var L=p.L,T=p.T;if(L.boss){var a=T.j[0].st-Math.max.apply(null,T.j.slice(1).map(function(j){return j.st}));return a>=500?3:a>=200?2:1}return T.fin.main<=L.p[0]?3:T.fin.main<=L.p[1]?2:1},
    stats:function(p){var T=p.T,a=T.j[0];return p.L.boss?[[Q.fr(a.st),'tes jetons'],[Q.fr(Math.max.apply(null,T.j.slice(1).map(function(j){return j.st}))),'le robot']]:p.L.r.serie?[[a.g+' / '+T.fin.main,'mains gagnées']]:[[Q.fr(a.st),'jetons'],[T.fin.main,'mains jouées']]},
    rate:function(p){return p.L.boss?'Mise plus gros quand tu es derrière':p.T.fin.why==='sec'?'Tu n\'as plus de jetons : garde une réserve':p.L.r.serie?'Il te manquait '+(p.L.r.serie-p.T.j[0].g)+' mains gagnées':'Il te manquait '+Q.fr(p.L.r.but-p.T.j[0].st)+' jetons'},
    touches:function(){return '<kbd>H</kbd> une carte · <kbd>S</kbd> rester · <kbd>D</kbd> doubler · <kbd>P</kbd> séparer · <kbd>1</kbd> à <kbd>4</kbd> miser · <kbd>Espace</kbd> distribuer'},
    table:function(R,j){var r=Object.assign({N:R.N,duel:1},R.m==='normal'?{}:R.m==='joker'?{jok:6}:R.m==='deux'?{n2:1}:{cible:24});var T=neuf(r,j);T.salon=1;T.t=25;return T},
    part:function(T,i){var j=T.j[i];j.pret=T.ph==='mise'?0:j.pret;if(T.ph==='jeu'&&T.cur&&T.cur[0]===i)T.t=.2;if(T.j.filter(function(q){return !q.parti}).length<2)T.fin={ok:1}},
    salon:{titre:'Blackjack entre potes',modes:{normal:['Classique','Tous à la même table, contre le croupier',SV+CA(14,'c',-8)+CA(30,'a',8)+'</svg>'],joker:['Les jokers','Un joker vaut toujours ce qu\'il te faut',SV+CA(22,'c')+'<path class="b e" d="M32 8l3 6 6 .8-4.500 4.400 1.200 6.300L32 22.500l-5.700 3 1.200-6.300L23 14.800l6-.8z"/></svg>'],deux:['Deux mains','Chacun joue deux mains à chaque donne',SV+CA(3,'a')+CA(16,'a')+CA(28,'c')+CA(41,'c')+'</svg>'],vise24:['Vise 24','21 ne suffit plus, va jusqu\'à 24',SV+CA(6,'c',-12)+CA(22,'b')+CA(38,'a',12)+'</svg>']},
      opts:[{k:'N',l:'Mains',v:[[5,'5'],[10,'10'],[15,'15'],[20,'20']]},K.jetonsSalon],reg:{m:'normal',N:10,jet:'egal'}}});
  PP.bj.neuf=neuf;PP.bj.avance=avance;PP.bj.conseil=conseil;PP.bj.agir=agir;
})();

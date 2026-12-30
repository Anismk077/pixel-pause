/* Pixel Pause — Débouche moi : les 4 mini-jeux de parking (30/12/2026). Le déroulé (vies, points, records) est dans debouche.js.
   Chaque jeu : n (nom), d (carte du menu), r (consigne), zones (là où le décor ne pose rien), neuf(o) → une manche (info : ce qu'elle a de nouveau),
   pas(j,dt,a), souris(j,type,x,y,a), clic(j,x,y) → vrai s'il y a quelque chose à cliquer, dessin(j,g,t), auto(j,dt,a) : le robot des aperçus.
   a : { pt(n,x,y) des points, fini() manche réussie, rate(message,x,y,suite) une vie en moins (suite : la manche continue), dit(message,x,y), son(nom), moteur(), choc(), fumee(x,y) }
   o : { d 0 à 3, n numéro de manche, q hasard, sk ta voiture, m monde } */
window.PP_DEB_JEUX=(function(){
  'use strict';
  var D=PP_DEB,U=PP_REFLEX.u,CO=PP_REFLEX.c,cl=U.cl,eo=U.eo,box=U.box,circ=U.circ,ring=U.ring,lab=U.lab,big=U.big,W=960,H=540,TAU=Math.PI*2,SOL='#565a66',LI='rgba(255,255,255,.8)';
  function auto(g,v,t,z,o){g.save();g.translate(v.x,v.y);g.rotate(v.a||0);g.scale(z,z);D.voiture(g,v.L||130,54,v.c,v.s||'',t,Object.assign({k:v.k||0,m:v.m||0},o||{}));g.restore()}
  function sol(g,x,y,w,h){box(g,x-8,y-8,w+16,h+16,16,'#141210');box(g,x-5,y-5,w+10,h+10,13,'#e9e2d3');box(g,x,y,w,h,9,SOL)}
  function choix(q,l){return l[Math.floor(q()*l.length)]}
  function melange(q,l){for(var i=l.length-1;i>0;i--){var k=Math.floor(q()*(i+1)),v=l[i];l[i]=l[k];l[k]=v}return l}
  function tempsBarre(g,u,x,y,w){box(g,x,y,w,10,5,'rgba(20,18,16,.45)');if(u>0)box(g,x,y,Math.max(10,w*cl(u)),10,5,u<.3?'#ff5a3c':CO.Y)}

    function piece(g,x,y,t){var w=Math.abs(Math.cos(t*2.5))*.75+.25;g.save();g.translate(x,y);g.scale(w,1);circ(g,0,0,15,'#141210');circ(g,0,0,12.5,'#f3c623');ring(g,0,0,8,'#c98a00',2.5);g.restore()}

  /* ================= 1. Trouve ta place : on dessine la route, la voiture la suit ================= */
  var X0=16,Y0=80,LW=928,LH=444,RH=LH/8,ZT=.7,MURS=[250,450,650],PX=862;
  function yr(r){return Y0+(r+.5)*RH}
  function lisse(p){for(var n=0;n<2;n++){var o=[p[0]];for(var i=0;i<p.length-1;i++){var a=p[i],b=p[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(p[p.length-1]);p=o}return p}
  function mesure(p){var l=[0];for(var i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return l}
  function surP(p,l,s){s=Math.max(0,Math.min(l[l.length-1],s));var a=0,b=l.length-1;while(b-a>1){var m=(a+b)>>1;if(l[m]<=s)a=m;else b=m}var u=(s-l[a])/((l[b]-l[a])||1);return [p[a][0]+(p[b][0]-p[a][0])*u,p[a][1]+(p[b][1]-p[a][1])*u]}
  function dansV(v,x,y,e){var hl=(v.v?27:65)*ZT+e,hh=(v.v?65:27)*ZT+e;return Math.abs(x-v.x)<hl&&Math.abs(y-v.y)<hh}
  var trace={n:'Trouve ta place',d:'Trace la route de chaque voiture jusqu\'à sa place',r:'Trace la route de chaque voiture jusqu\'à la place de sa couleur',zones:[[0,0,W,H]],
    neuf:function(o){var q=o.q,D3=o.d*2,na=o.n<3?1:o.n+D3<8?2:3,j={o:o,V:[],B:[],A:[],P:[],T:Math.max(9,[17,15,13,12][o.d]+na*4-o.n*.25),ph:'jeu',pr:null},nb=Math.min(3,1+Math.floor((o.n+[0,2,4,5][o.d])/3)),gr=o.d<2&&o.n<7?3:2,murs=nb===1?[MURS[1]]:nb===2?[MURS[0]+30,MURS[2]-30]:MURS,av=-9,i,r;
      j.t=j.T;j.murs=murs;
      function parc(x,r){j.V.push({x:x+(q()-.5)*7,y:yr(r),a:q()<.5?0:Math.PI,c:['#7a8794','#5b6270','#9aa3ab','#8b7d6b'][Math.floor(q()*4)],k:Math.floor(q()*3),m:o.m})}
      murs.forEach(function(x){var k;do{k=Math.floor(q()*(9-gr))}while(Math.abs(k-av)<2);av=k;j.B.push({x:x,y:Y0+(k+gr/2)*RH});for(r=0;r<8;r++)if(r<k||r>=k+gr)parc(x,r)});
      var bas=melange(q,[0,1,2,3,4,5,6,7]),libre=[],dep=melange(q,na===1?[1,2,3,4,5]:na===2?[1,4]:[0,3,6]);bas.forEach(function(r){if(libre.length<na&&libre.every(function(v){return Math.abs(v-r)>1}))libre.push(r)});if(libre.length<na)libre=[1,4,6].slice(0,na);
      for(i=0;i<8;i++)if(libre.indexOf(i)<0)parc(PX,i);
      for(i=0;i<na;i++)j.A.push({x:78,y:yr(dep[i])+(na>2?RH*.3:0),a:0,c:i?['','#3b86e0','#f08a2c'][i]:o.sk.c,s:i?'':o.sk.s,k:i?2:0,moi:!i,but:{x:PX,y:yr(libre[i]),c:['#1f9d5a','#2b6fb8','#c4640c'][i]},ph:'att',s0:0});
      /* des pièces entre les rangées, et des voitures qui roulent */
      var al=murs.concat([PX]).map(function(x,i){return (x+(i?murs[i-1]:120))/2});for(i=0;i<Math.min(3,1+Math.floor(o.n/2));i++)j.P.push({x:al[Math.floor(q()*al.length)]+(q()-.5)*20,y:Y0+50+q()*(LH-120)});
      var nm=o.n<[6,4,3,2][o.d]?0:o.n<[10,8,6,4][o.d]?1:2;j.R=[];for(i=0;i<Math.min(nm,murs.length);i++){var h=q()<.5?1:-1;j.R.push({x:(murs[murs.length-1-i]+(i?murs[murs.length-i]:PX))/2,y:Y0+q()*LH,h:h,a:h*Math.PI/2,v:1,vi:70+o.d*18+o.n*3,c:choix(q,D.COL),k:0,m:o.m})}
      j.info=o.n===1?'Attrape ta voiture et trace sa route':na>1&&(o.n===3||j.n0)?na+' voitures à garer, chacune à sa couleur':nm?'Attention, des voitures passent entre les rangées':na>1?na+' voitures à garer':'Ramasse les pièces au passage';return j},
    prise:function(j,x,y){var m=null,b=58;j.A.forEach(function(v){var e=Math.hypot(x-v.x,y-v.y);if(v.ph==='att'&&e<b){b=e;m=v}});return m},
    clic:function(j,x,y){return j.ph==='jeu'&&!!trace.prise(j,x,y)},
    souris:function(j,t,x,y,a){if(j.ph!=='jeu')return;var v;if(t==='down'){v=trace.prise(j,x,y);if(v){j.pr=v;v.p=[[v.x,v.y]];a.son('clic')}return}v=j.pr;if(!v||!v.p)return;
      if(t==='move'){x=Math.max(X0+24,Math.min(X0+LW-24,x));y=Math.max(Y0+20,Math.min(Y0+LH-20,y));var e=v.p[v.p.length-1];if(Math.hypot(x-e[0],y-e[1])>7)v.p.push([x,y]);
        if(x>PX-74&&Math.abs(y-v.but.y)<RH*.62)trace.part(j,v,a)}
      if(t==='up'&&v.p){var z=v.p[v.p.length-1];if(z[0]>PX-120&&Math.abs(z[1]-v.but.y)<RH)trace.part(j,v,a);else{if(v.p.length>4)a.dit('Va jusqu\'à la place P de sa couleur',480,Y0+30);v.p=null;j.pr=null}}},
    part:function(j,v,a){var p=v.p.filter(function(q){return q[0]<PX-84});if(!p.length)p=[[v.x,v.y]];p.push([PX-78,v.but.y],[PX-40,v.but.y],[PX,v.but.y]);v.ch=lisse(p);v.l=mesure(v.ch);v.ph='roule';v.s0=0;v.p=null;j.pr=null;a.moteur()},
    boum:function(j,v,w,a){j.ph='boum';j.bt=0;j.bv=[v];if(w.but)j.bv.push(w);j.pr=null;j.A.forEach(function(q){q.p=null});w.x+=Math.cos(v.a)*7;w.y+=Math.sin(v.a)*7;a.choc();a.rate('Aïe !',v.x,v.y)},
    pas:function(j,dt,a){if(j.ph==='boum'){j.bt+=dt;j.bv.forEach(function(v){v.a+=dt*5*Math.max(0,1-j.bt*2);if(Math.random()<dt*20)a.fumee(v.x,v.y)});return}
      j.R.forEach(function(r){r.y+=r.h*r.vi*dt;if(r.y>Y0+LH+60)r.y=Y0-60;if(r.y<Y0-60)r.y=Y0+LH+60});if(j.ph!=='jeu')return;
      if(j.A.some(function(v){return v.ph==='att'})){j.t-=dt;if(j.t<=0){j.ph='fin';j.A.forEach(function(v){v.p=null});a.rate('Trop tard !',480,300);return}}
      for(var q=0;q<j.A.length;q++){var v=j.A[q];if(v.ph!=='roule')continue;var L=v.l[v.l.length-1];v.s0+=dt*Math.min(380,120+v.s0*2.5,90+(L-v.s0)*4);var p=surP(v.ch,v.l,v.s0),f=surP(v.ch,v.l,v.s0+16),b=surP(v.ch,v.l,v.s0-16);v.x=p[0];v.y=p[1];if(Math.hypot(f[0]-b[0],f[1]-b[1])>2&&L-v.s0>4)v.a=Math.atan2(f[1]-b[1],f[0]-b[0]);
        j.P=j.P.filter(function(c){if(Math.hypot(c.x-v.x,c.y-v.y)>38)return true;a.pt(1,c.x,c.y,1);return false});
        var c=Math.cos(v.a)*26,s=Math.sin(v.a)*26,n=j.V.concat(j.R),i,k,z;for(i=0;i<n.length;i++)for(k=-1;k<2;k++)if(dansV(n[i],v.x+c*k,v.y+s*k,11)&&!(v.x>PX-60&&n[i].x>PX-20)){trace.boum(j,v,n[i],a);return}
        for(i=0;i<j.A.length;i++){var w=j.A[i];if(w===v||w.ph==='gare'&&v.x>PX-70)continue;for(k=-1;k<2;k++)for(z=-1;z<2;z++)if(Math.hypot(v.x+c*k-w.x-Math.cos(w.a)*26*z,v.y+s*k-w.y-Math.sin(w.a)*26*z)<27){trace.boum(j,v,w,a);return}}
        if(v.s0>=L-1.5){v.ph='gare';v.x=PX;v.y=v.but.y;v.a=0;a.pt(1,PX,v.y);if(j.A.every(function(w){return w.ph==='gare'})){j.ph='fini';a.fini()}}}},
    dessin:function(j,g,t){sol(g,X0,Y0,LW,LH);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2.5;g.beginPath();j.murs.concat([PX]).forEach(function(x){for(var r=0;r<=8;r++){g.moveTo(x-56,Y0+r*RH);g.lineTo(x+56,Y0+r*RH)}});g.stroke();
      j.A.forEach(function(v){if(v.ph==='gare')return;var b=v.but;box(g,b.x-54,b.y-RH/2+3,108,RH-6,8,b.c);U.at(g,b.x,b.y,1+.05*Math.sin(t*5),function(){big(g,'P',0,1,40,'#fff')})});
      function trait(p,c,al){if(!p||p.length<2)return;g.lineCap='round';g.lineJoin='round';g.globalAlpha=al;g.beginPath();g.moveTo(p[0][0],p[0][1]);p.forEach(function(q){g.lineTo(q[0],q[1])});g.strokeStyle='#141210';g.lineWidth=15;g.stroke();g.strokeStyle='#fff';g.lineWidth=11;g.stroke();g.strokeStyle=c;g.lineWidth=7;g.stroke();g.globalAlpha=1}
      j.A.forEach(function(v){trait(v.p,v.but.c,1);if(v.ch&&v.ph!=='gare')trait(v.ch,v.but.c,.5)});
      j.P.forEach(function(c,i){piece(g,c.x,c.y,t+i)});
      j.V.forEach(function(v){auto(g,v,t,ZT)});j.R.forEach(function(v){g.save();g.beginPath();g.rect(X0,Y0,LW,LH);g.clip();auto(g,v,t,ZT);g.restore()});
      j.A.forEach(function(v){if(v.ph==='att'&&j.ph==='jeu'&&!v.p)ring(g,v.x,v.y,50+4*Math.sin(t*5),v.moi?'#fff':v.but.c,5);auto(g,{x:v.x,y:v.y,a:v.a,c:v.c,s:v.s,k:v.k},t,ZT,{me:1,nom:v.moi})});
      tempsBarre(g,j.t/j.T,X0+20,Y0+LH-20,190)},
    auto:function(j,dt,a){if(j.ph!=='jeu')return;if(j.A.some(function(v){return v.ph==='roule'})){j.cu=null;return}var v=j.A.filter(function(v){return v.ph==='att'})[0];if(!v)return;j.w=(j.w||0)+dt;if(j.w<.5)return;
      if(!v.rt){var p=[[v.x,v.y]];j.B.forEach(function(b){p.push([b.x-86,b.y],[b.x+86,b.y])});p.push([PX-86,v.but.y],[PX-60,v.but.y]);v.rt=lisse(p);v.rl=mesure(v.rt);v.rs=0;trace.souris(j,'down',v.x,v.y,a)}
      v.rs+=dt*700;var q=surP(v.rt,v.rl,v.rs);trace.souris(j,'move',q[0],q[1],a);j.cu=q}};

  /* ================= 2. Le carrefour : quatre feux à gérer, des files qui s'allongent et des conducteurs pressés ================= */
  var CX=480,CY=300,DEM=58,BO=-(DEM+30),ZC=.6,SENS=[0,Math.PI/2,Math.PI,-Math.PI/2],DEB=[-560,-350,-560,-350];/* d'où elle vient : gauche, haut, droite, bas */
  function chemin(tour){var p=[],i,u;if(tour===0)return [[-700,28],[700,28]];if(tour===1){p=[[-700,28],[-64,28]];for(i=1;i<=10;i++){u=i/10;p.push([-64*(1-u)*(1-u)-56*u*(1-u)-28*u*u,28*(1-u)*(1-u)+56*u*(1-u)+64*u*u])}p.push([-28,700]);return p}
    p=[[-700,28],[-50,28]];for(i=1;i<=12;i++){u=i/12;p.push([-50*(1-u)*(1-u)+56*u*(1-u)+28*u*u,28*(1-u)*(1-u)+56*u*(1-u)-50*u*u])}p.push([28,-700]);return p}
  var CH=[0,1,2].map(function(k){var p=chemin(k);return {p:p,l:mesure(p)}});
  function ouC(v){var c=CH[v.tr],s=v.s+700,e=v.L*ZC*.3,p=surP(c.p,c.l,s),b=surP(c.p,c.l,s-e),f=surP(c.p,c.l,s+e),R=SENS[v.d],co=Math.round(Math.cos(R)),si=Math.round(Math.sin(R));v.x=CX+p[0]*co-p[1]*si;v.y=CY+p[0]*si+p[1]*co;v.a=Math.atan2(f[1]-b[1],f[0]-b[0])+R}
  function feu(d){var R=SENS[d],x=BO-16,y=DEM+34;return [CX+x*Math.round(Math.cos(R))-y*Math.round(Math.sin(R)),CY+x*Math.round(Math.sin(R))+y*Math.round(Math.cos(R))]}
  var FEUX=[0,1,2,3].map(feu);
  var carre={n:'Le carrefour',d:'Gère les feux, les files et les pressés',r:'Clique les feux : pas d\'accident, et ne fais attendre personne trop longtemps',zones:[[0,CY-DEM-14,W,DEM*2+28],[CX-DEM-14,0,DEM*2+28,H]].concat(FEUX.map(function(f){return [f[0]-34,f[1]-44,68,88]})),
    neuf:function(o){var n=o.n+[0,1,2,3][o.d],N=7+o.n*3;return {o:o,V:[],F:[0,0,0,0],at:.1,q:o.q,N:N,reste:N,passe:0,ch:0,cht:0,tour:n>1,amb:n>2,bus:n>3,info:o.n===1&&o.d===0?'Clique un feu pour le passer au vert':n===2?'Nouveau : les voitures tournent, regarde les clignotants':n===3?'Nouveau : les ambulances sont pressées, +3 points':n===4?'Nouveau : les bus sont longs et lents':n>4&&n%2?'Heure de pointe !':N+' voitures à faire passer'}},
    lequel:function(x,y){for(var d=0;d<4;d++)if(Math.abs(x-FEUX[d][0])<36&&Math.abs(y-FEUX[d][1])<44)return d;var dx=x-CX,dy=y-CY;return Math.abs(dy)<DEM&&dx<-DEM?0:Math.abs(dx)<DEM&&dy<-DEM?1:Math.abs(dy)<DEM&&dx>DEM?2:Math.abs(dx)<DEM&&dy>DEM?3:-1},
    clic:function(j,x,y){return carre.lequel(x,y)>=0},
    change:function(j,d,a){if(j.stop>0)return;j.F[d]=j.F[d]?0:1;j.vu=1;/* trop tard pour freiner : elle passe à l'orange */if(!j.F[d])j.V.forEach(function(v){if(v.d===d&&!v.boum&&v.vi>150&&v.s<=BO&&BO-v.L*ZC/2-v.s<34)v.eng=1});a.son('clic')},
    souris:function(j,t,x,y,a){if(t!=='down')return;var d=carre.lequel(x,y);if(d>=0)carre.change(j,d,a)},
    touche:function(j,c,a){var d={ArrowLeft:0,ArrowUp:1,ArrowRight:2,ArrowDown:3}[c];if(d!=null)carre.change(j,d,a)},
    dedans:function(v){return !!v.eng||v.s+v.L*ZC/2>BO+4},
    pas:function(j,dt,a){var o=j.o,i,k,V=j.V;j.stop=Math.max(0,(j.stop||0)-dt);j.cht-=dt;j.at-=dt;
      if(j.at<=0&&j.reste>0){j.at=[1.25,1.1,.95,.85][o.d]*Math.max(.6,1-o.n*.035)*(.6+j.q()*.8);var l=[0,1,2,3].filter(function(d){return !V.some(function(v){return v.d===d&&v.s-v.L*ZC/2<DEB[d]+70&&!v.boum})});
        if(l.length){var d=choix(j.q,l),r=j.q(),am=j.amb&&r<.1&&!V.some(function(v){return v.am}),bu=!am&&j.bus&&r>.86,L=bu?202:130;j.reste--;V.push({d:d,s:DEB[d]-L*ZC/2,tr:j.tour&&!bu?choix(j.q,[0,0,0,1,2]):0,vi:200,pa:1,am:am,lg:bu,L:L,c:am?'#ffffff':choix(j.q,D.COL),k:am?0:Math.floor(j.q()*4),m:0});if(am)a.son('sirene')}}
      V.forEach(function(v){if(v.boum){v.boum+=dt;var fr=Math.max(0,1-v.boum*2);v.x+=v.bx*dt*fr;v.y+=v.by*dt*fr;v.a+=v.ba*dt*fr;if(Math.random()<dt*14)a.fumee(v.x,v.y);return}
        var lm=v.L*ZC/2,fin=1e9,dd=carre.dedans(v),ouvert=j.F[v.d];
        /* pour tourner à gauche, on laisse passer ceux d'en face */
        if(!dd&&ouvert&&v.tr===2&&V.some(function(w){if(w.d!==(v.d+2)%4||w.boum)return false;if(carre.dedans(w))return w.s-w.L*ZC/2<75;return j.F[w.d]&&(w.tr!==2?w.s>BO-270:v.d>1&&w.s>BO-120)}))ouvert=0;
        /* et personne ne démarre devant quelqu'un d'en face qui est en train de tourner */
        if(!dd&&ouvert&&V.some(function(w){return w.d===(v.d+2)%4&&!w.boum&&w.tr===2&&carre.dedans(w)&&w.s-w.L*ZC/2<30}))ouvert=0;
        if(!dd&&!ouvert)fin=BO-lm;
        V.forEach(function(w){if(w!==v&&w.d===v.d&&w.s>v.s&&!w.boum&&(w.tr===v.tr||!carre.dedans(w)||w.s<30))fin=Math.min(fin,w.s-w.L*ZC/2-lm-12)});
        var vm=v.lg?175:v.am?330:255;var vv=Math.min(vm,Math.sqrt(1300*Math.max(0,fin-v.s)));v.vi+=(vv-v.vi)*Math.min(1,dt*(vv<v.vi?26:dd?5:7));v.s=fin<v.s?v.s:Math.min(v.s+v.vi*dt,fin);ouC(v);
        if(!dd&&v.vi<25){v.pa-=dt/(v.am?[7,6,5.5,5][o.d]:[17,14,12,10.5][o.d]);if(v.pa<.35&&!v.kl){v.kl=1;a.son('klaxon')}if(v.pa<=0){v.pa=.6;v.kl=0;a.rate(v.am?'L\'ambulance attend !':'Trop d\'attente !',v.x,v.y,1)}}else if(dd)v.pa=1;
        if(!v.ok&&v.s>90+lm){v.ok=1;j.passe++;j.ch=j.cht>0?j.ch+1:1;j.cht=1.5;a.pt(v.am?3:1,v.x,v.y);if(j.ch===6){j.ch=0;a.pt(2,CX,CY,1);a.dit('Circulation fluide !',CX,CY-20)}}});
      for(i=0;i<V.length;i++)for(k=0;k<i;k++){var p=V[i],q=V[k];if(p.boum||q.boum||p.d===q.d||!carre.dedans(p)||!carre.dedans(q)||p.s>150||q.s>150)continue;
        function pts(v){return v.lg?[-42,-14,14,42]:[-20,0,20]}if(pts(p).some(function(e){return pts(q).some(function(f){return Math.hypot(p.x+Math.cos(p.a)*e-q.x-Math.cos(q.a)*f,p.y+Math.sin(p.a)*e-q.y-Math.sin(q.a)*f)<27})})){[p,q].forEach(function(v){v.boum=.001;v.bx=Math.cos(v.a)*150;v.by=Math.sin(v.a)*150;v.ba=j.q()<.5?3:-3;j.passe++});j.F=[0,0,0,0];j.stop=.8;a.choc();a.rate('Accident !',(p.x+q.x)/2,(p.y+q.y)/2,1)}}
      j.V=V.filter(function(v){return v.boum?v.boum<1.3:v.s<640});if(!j.fin&&j.reste<=0&&j.passe>=j.N&&!j.V.some(function(v){return v.boum})){j.fin=1;a.fini()}},
    dessin:function(j,g,t){var i,d;g.fillStyle='#141210';g.fillRect(0,CY-DEM-12,W,DEM*2+24);g.fillRect(CX-DEM-12,0,DEM*2+24,H);g.fillStyle='#e9e2d3';g.fillRect(0,CY-DEM-9,W,DEM*2+18);g.fillRect(CX-DEM-9,0,DEM*2+18,H);g.fillStyle=SOL;g.fillRect(0,CY-DEM,W,DEM*2);g.fillRect(CX-DEM,0,DEM*2,H);
      for(d=0;d<4;d++){g.save();g.translate(CX,CY);g.rotate(d*Math.PI/2);for(i=0;i<9;i++)box(g,BO-48-i*50,-2.5,28,5,2,CO.Y);/* passage piéton, puis ligne d'arrêt */for(i=0;i<6;i++)g.fillStyle='rgba(255,255,255,.85)',g.fillRect(-DEM-20,-DEM+7+i*18.4,16,10);box(g,BO,3,6,DEM-7,2,j.F[d]?'#46c878':'#ff5a3c');g.restore()}
      j.V.forEach(function(v){if(v.x==null)return;if(v.boum)g.globalAlpha=cl((1.3-v.boum)*3);var pr=!v.boum&&v.pa<.35?Math.sin(t*34)*1.5:0;auto(g,{x:v.x+pr,y:v.y,a:v.a,c:v.c,k:v.k,L:v.L},t,ZC,{lg:v.lg});
        g.save();g.translate(v.x+pr,v.y);g.rotate(v.a);if(v.am){box(g,-24,-7,20,14,3,'#fff');g.fillStyle='#e2361b';g.fillRect(-16.5,-6,5,12);g.fillRect(-20,-2.5,12,5);box(g,1,-13,7,10,3,Math.floor(t*7)%2?'#ff3b2a':'#701a10');box(g,1,3,7,10,3,Math.floor(t*7)%2?'#1f3c80':'#4a8bff')}
        if(v.tr&&!v.boum){var y=v.tr===1?1:-1;if(Math.floor(t*4)%2){circ(g,36,y*14,5.5,'#ff9d00');circ(g,-36,y*14,5.5,'#ff9d00')}}g.restore();g.globalAlpha=1});
      /* la patience de ceux qui attendent */
      j.V.forEach(function(v){if(v.boum||v.pa>.8||carre.dedans(v))return;var u=v.pa,c=u<.35?'#ff5a3c':u<.6?CO.Y:'#8fe0a8',r=u<.35?16+1.5*Math.sin(t*14):15;circ(g,v.x,v.y,r+4,'rgba(20,18,16,.92)');g.beginPath();g.arc(v.x,v.y,r,-Math.PI/2,-Math.PI/2+TAU*cl(u));g.strokeStyle=c;g.lineWidth=5;g.lineCap='round';g.stroke();if(u<.35)big(g,'!',v.x,v.y+1,20,'#fff')});
      /* les feux */
      for(d=0;d<4;d++){var f=FEUX[d],x=f[0],y=f[1],v=j.F[d],z=!j.vu&&j.o.n===1?1+.06*Math.sin(t*6+d):1;U.at(g,x,y,z,function(){box(g,-19,-31,38,68,10,'rgba(20,18,16,.35)');box(g,-19,-35,38,68,10,'#fff');box(g,-16,-32,32,62,8,'#1c1a17');circ(g,0,-16,11.5,v?'#4a1d16':'#ff4a34');circ(g,0,14,11.5,v?'#3fd47c':'#173a26');g.globalAlpha=.35;circ(g,-3.5,v?10.5:-19.5,3.5,'#fff');g.globalAlpha=1})}
      /* voitures qu'il reste à faire passer */
      box(g,16,H-52,176,36,10,'rgba(20,18,16,.92)');var re=Math.max(0,j.N-j.passe);big(g,re,62,H-33,24,'#fff',50,'right');lab(g,re>1?'voitures':'voiture',72,H-32,16,'#d8d0c1','left')},
    auto:function(j,dt,a){j.w=(j.w||0)+dt;function urg(x){var u=0;j.V.forEach(function(v){if(v.boum||carre.dedans(v)||v.d%2!==x)return;u+=v.s>BO-260?(v.am?6:1)+(1-v.pa)*5:.2});return u}
      function met(d,v){if(j.F[d]!==v){j.cu=[FEUX[d][0]+6,FEUX[d][1]+8];carre.change(j,d,a)}}
      if(j.ax==null){j.ax=urg(0)>=urg(1)?0:1;j.w=0}var au=1-j.ax;
      if(j.sw){if(j.w>.15)met(j.ax,0);if(j.w>.3)met(j.ax+2,0);if(j.w>.45&&!j.V.some(function(v){return !v.boum&&carre.dedans(v)&&v.s<110})){j.ax=au;j.sw=0;j.w=0}return}
      if(j.w>.12)met(j.ax,1);if(j.w>.3)met(j.ax+2,1);if(j.w>1.4&&(urg(au)>urg(j.ax)+1.5||urg(j.ax)<.5&&urg(au)>.5)){j.sw=1;j.w=0}}};

  /* ================= 3. Les garages : plusieurs voitures rentrent, ils se mélangent, et on te demande l'une d'elles ================= */
  var GY=292,GL=104,GH=146;
  var garage={n:'Les garages',d:'Suis les voitures, on t\'en demandera une',r:'Regarde qui rentre où : à la fin, on te demande une voiture',zones:[[40,150,880,390]],
    neuf:function(o){var n=o.n+o.d,N=Math.min(6,n<4?3:n<7?4:n<11?5:6),nc=Math.min(N-1,n<2?1:n<5?2:3),j={o:o,N:N,G:[],C:[],reste:Math.min(12,2+Math.ceil(o.n*.8)+o.d),dur:Math.max(.26,.66-.03*o.n-.06*o.d),dbl:n>5&&N>3,ph:'entre',t:0,q:o.q},i,co=melange(o.q,['#3b86e0','#f3c623','#35a862','#8a5bd8','#f08a2c']);for(i=0;i<N;i++)j.G.push({p:i,x:garage.xp(N,i),y:GY,ou:1});
      melange(o.q,j.G.map(function(b,i){return i})).slice(0,nc).forEach(function(g,i){j.C.push({g:g,c:i?co[i]:o.sk.c,s:i?'':o.sk.s,k:i?i%3:0,moi:!i,t0:.1+i*.75})});j.te=.1+(nc-1)*.75+.95;j.cb=j.C[nc===1?0:Math.floor(o.q()*nc)];j.k=j.cb.g;
      j.info=n===2||o.n===1&&nc>1?nc+' voitures à suivre, on t\'en demandera une seule':o.n===1?'Suis bien ta voiture':j.dbl?'Ça se mélange deux par deux':nc>2?'3 voitures à suivre':'De plus en plus vite';return j},
    xp:function(N,i){return 480+(i-(N-1)/2)*Math.min(180,850/N)},
    sous:function(j,x,y){return j.G.filter(function(b){return Math.abs(x-b.x)<GL/2+14&&Math.abs(y-b.y)<GH/2+34})[0]},
    clic:function(j,x,y){return j.ph==='choix'&&!!garage.sous(j,x,y)},
    souris:function(j,t,x,y,a){if(j.ph==='choix')j.vise=garage.sous(j,x,y);if(t!=='down'||j.ph!=='choix'||!j.vise)return;garage.prend(j,j.G.indexOf(j.vise),a)},
    touche:function(j,c,a){var n=+c.replace(/Digit|Numpad/,'');if(j.ph==='choix'&&n>0&&n<=j.N)garage.prend(j,j.G.indexOf(j.G.filter(function(b){return b.p===n-1})[0]),a)},
    prend:function(j,i,a){j.ph='voit';j.t=0;j.ch=i;var b=j.G[j.k];if(i===j.k){a.pt(j.C.length,b.x,b.y);a.moteur();a.fini()}else a.rate('Raté !',j.G[i].x,j.G[i].y)},
    pas:function(j,dt,a){j.t+=dt;if(j.ph==='entre'){if(j.t>j.te)j.G.forEach(function(b){b.ou=Math.max(0,b.ou-dt*4)});if(j.t>j.te&&!j.cl){j.cl=1;a.son('porte')}if(j.t>j.te+.6){j.ph='bouge';garage.tour(j,a)}return}
      if(j.ph==='bouge'){var u=cl(j.t/j.dur),k=u*u*(3-2*u);j.E.forEach(function(e){[0,1].forEach(function(i){var b=j.G[e[i]];b.x=e[2+i]+(e[3-i]-e[2+i])*k;b.y=GY+(i?1:-1)*Math.sin(u*Math.PI)*(j.E.length>1?54:66)})});if(u>=1){j.G.forEach(function(b){b.y=GY});j.reste--;if(j.reste>0)garage.tour(j,a);else{j.ph='choix';j.t=0;a.son('pret')}}return}
      if(j.ph==='voit')j.G.forEach(function(b,i){if(j.t>.35||i===j.ch)b.ou=Math.min(1,b.ou+dt*5)})},
    tour:function(j,a){var l,q=j.q,cle;do{l=melange(q,j.G.map(function(b,i){return i}));cle=[l[0],l[1]].sort().join()}while(cle===j.cle||!j.C.some(function(c){return c.g===l[0]||c.g===l[1]}));j.cle=cle;j.t=0;
      function ech(x,y){var b=j.G[x],c=j.G[y],p=b.p;b.p=c.p;c.p=p;return [x,y,b.x,c.x]}j.E=[ech(l[0],l[1])];if(j.dbl&&j.reste%2)j.E.push(ech(l[2],l[3]));a.son('glisse')},
    dessin:function(j,g,t){sol(g,40,172,880,346);g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=3;g.setLineDash([22,18]);g.beginPath();g.moveTo(60,462);g.lineTo(900,462);g.stroke();g.setLineDash([]);
      var ordre=j.G.slice().sort(function(a,b){return a.y-b.y});
      function une(c,x,y){auto(g,{x:x,y:y,a:-Math.PI/2,c:c.c,s:c.s,k:c.k},t,.86,{me:c.moi,nom:c.moi})}
      ordre.forEach(function(b){var x=b.x-GL/2,y=b.y-GH/2,c=j.C.filter(function(c){return j.G[c.g]===b})[0],hv=j.ph==='choix'&&j.vise===b;box(g,x+3,y+10,GL,GH,10,'rgba(20,18,16,.35)');box(g,x-3,y-3,GL+6,GH+6,11,hv?'#fff':'#141210');box(g,x+2,y+2,GL-4,GH-4,7,'#3a3d47');
        if(c&&b.ou>0&&(j.ph!=='entre'||j.t-c.t0>=.85))une(c,b.x,b.y+4);
        /* le toit : il glisse vers le haut quand le garage s'ouvre */
        var h=(GH-4)*(1-b.ou*.86);box(g,x+2,y+2,GL-4,h,7,'#e2563b');g.save();g.beginPath();g.rect(x+2,y+2,GL-4,h);g.clip();g.fillStyle='rgba(20,18,16,.15)';for(var i=1;i<9;i++)g.fillRect(x+2,y+2+h-i*17,GL-4,3);g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x+2,y+2,GL/2-2,h);g.restore();
        if(j.ph==='choix'){circ(g,b.x,b.y,27,'#141210');ring(g,b.x,b.y,27,'#fff',3);big(g,b.p+1,b.x,b.y+1,30,'#fff')}});
      if(j.ph==='entre')j.C.forEach(function(c){var e=eo(cl((j.t-c.t0)/.85));if(j.t-c.t0<.85&&j.t>c.t0-.2)une(c,j.G[c.g].x,GY+4+(1-e)*300)});
      if(j.ph==='choix'||j.ph==='voit'){box(g,290,74,380,82,14,'#141210');lab(g,'Où est cette voiture ?',318,116,20,'#fff','left',210);auto(g,{x:592,y:115,a:0,c:j.cb.c,s:j.cb.s,k:j.cb.k},t,.9,{me:j.cb.moi,nom:j.cb.moi})}},
    auto:function(j,dt,a){if(j.ph==='choix'){j.cu=j.t>.35?[j.G[j.k].x+8,j.G[j.k].y+20]:null;if(j.t>.9)garage.prend(j,j.k,a)}else if(j.ph!=='voit')j.cu=null}};

  /* ================= 4. Cherche la voiture : une liste de modèles à retrouver, des voitures qui roulent, un parking de nuit ================= */
  var GR=[[4,3],[5,3],[6,3],[6,4],[7,4],[8,4],[8,5]],QY=166,QH=358,NU=null;
  var cherche={n:'Cherche la voiture',d:'Retrouve toutes les voitures de la liste',r:'Clique les voitures exactement pareilles que celles du haut',zones:[[0,0,W,H]],
    neuf:function(o){var q=o.q,G=GR[Math.min(6,[0,1,2,3][o.d]+Math.floor((o.n-1)/2.5))],n=G[0]*G[1],nm=o.n<2?1:o.n<5?2:3,nuit=o.n>2&&o.n%4===3,roule=!nuit&&o.n%4===0||o.n>8&&!nuit&&o.n%2===0,T=[13,12,11,10][o.d]+nm*3-Math.min(6,o.n*.2)+(nuit?8:0),j={o:o,G:G,V:[],M:[],T:T,t:T,ph:'jeu',nuit:nuit,lx:480,ly:340,vi:roule?34+o.n*4+o.d*8:0},pris={},L=[],i,x,y,c;
      while(j.M.length<nm){x=Math.floor(q()*12);y=Math.floor(q()*4);if(pris[x+'-'+y])continue;pris[x+'-'+y]=1;c={c:D.COL[x],k:y,cx:x,m:0};j.M.push(c);L.push({c:c.c,k:y,bon:c})}
      for(i=0;L.length<n;i++){c=j.M[i%nm];x=c.cx;y=c.k;if(i%3===0)y=Math.floor(q()*4);else{x=Math.floor(q()*12);if(i%3===2)y=Math.floor(q()*4)}if(!pris[x+'-'+y])L.push({c:D.COL[x],k:y})}melange(q,L);j.cw=LW/G[0];j.rh=QH/G[1];j.z=Math.min(.95,(j.cw-16)/134,(j.rh-14)/62);
      L.forEach(function(v,i){v.r=Math.floor(i/G[0]);v.x=X0+(i%G[0]+.5)*j.cw;v.y=QY+(v.r+.5)*j.rh;v.a=v.r%2?Math.PI:0;v.m=0;j.V.push(v)});
      j.info=nuit?'Il fait nuit : ta lampe suit ta souris ou ton doigt':roule?'Elles roulent !':nm>1?nm+' voitures à retrouver':'Une seule est exactement pareille';return j},
    sous:function(j,x,y){return j.V.filter(function(v){return !v.ok&&Math.abs(x-v.x)<70*j.z+5&&Math.abs(y-v.y)<32*j.z+5})[0]},
    clic:function(j,x,y){return j.ph==='jeu'&&!!cherche.sous(j,x,y)},
    souris:function(j,t,x,y,a){var lu=!j.nuit||Math.hypot(x-j.lx,y-j.ly)<105;if(j.nuit&&t!=='up'){j.lx=x;j.ly=y}if(t!=='down'||j.ph!=='jeu'||!lu)return;var v=cherche.sous(j,x,y);if(!v)return;if(v.bon){v.ok=v.bon.ok=1;a.pt(1,v.x,v.y);if(j.M.every(function(m){return m.ok})){j.ph='fini';if(j.t>j.T*.5){a.pt(1,480,330,1);a.dit('Rapide, +1',480,420)}a.fini()}else a.son('clic')}else{j.ph='voit';j.pris=v;a.rate('Pas celle-là !',v.x,v.y)}},
    pas:function(j,dt,a){if(j.ph!=='jeu')return;j.V.forEach(function(v){if(!j.vi)return;v.x+=(v.r%2?-1:1)*j.vi*dt;if(v.x>X0+LW+j.cw/2)v.x-=LW+j.cw;if(v.x<X0-j.cw/2)v.x+=LW+j.cw});j.t-=dt;if(j.t<=0){j.ph='voit';a.rate('Trop tard !',480,330)}},
    dessin:function(j,g,t){var n=j.M.length,w=n*170+30;box(g,480-w/2,70,w,82,14,'#141210');j.M.forEach(function(m,i){var x=480+(i-(n-1)/2)*170;g.globalAlpha=m.ok?.35:1;auto(g,{x:x,y:111,a:0,c:m.c,k:m.k},t,1);g.globalAlpha=1;if(m.ok){circ(g,x,111,19,'#1f9d5a');g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-8,111);g.lineTo(x-2,118);g.lineTo(x+9,104);g.stroke()}});
      sol(g,X0,QY,LW,QH);g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=2.5;g.beginPath();for(var i=1;i<j.G[1];i++){g.moveTo(X0+10,QY+i*j.rh);g.lineTo(X0+LW-10,QY+i*j.rh)}g.stroke();
      g.save();g.beginPath();g.rect(X0,QY,LW,QH);g.clip();var fi=j.ph==='voit';j.V.forEach(function(v){var on=v.ok||fi&&v.bon;if(fi&&!on&&v!==j.pris)g.globalAlpha=.3;auto(g,v,t,j.z);g.globalAlpha=1;if(on){U.rr(g,v.x-73*j.z,v.y-37*j.z,146*j.z,74*j.z,14);g.strokeStyle=v.ok?'#46c878':'#fff';g.lineWidth=5;g.stroke()}});
      if(j.nuit&&j.ph==='jeu'){if(!NU){NU=document.createElement('canvas');NU.width=480;NU.height=270}var x=NU.getContext('2d'),q=x.createRadialGradient(j.lx/2,j.ly/2,30,j.lx/2,j.ly/2,68);x.globalCompositeOperation='source-over';x.clearRect(0,0,480,270);x.fillStyle='rgba(10,10,24,.965)';x.fillRect(0,0,480,270);x.globalCompositeOperation='destination-out';q.addColorStop(0,'#000');q.addColorStop(.75,'rgba(0,0,0,.85)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,480,270);g.drawImage(NU,0,0,W,H);ring(g,j.lx,j.ly,132,'rgba(255,241,168,.25)',3)}g.restore();
      tempsBarre(g,j.t/j.T,n>2?770:720,106,n>2?160:200)},
    auto:function(j,dt,a){if(j.ph!=='jeu')return;var v=j.V.filter(function(v){return v.bon&&!v.ok})[0];if(!v)return;if(j.cible!==v){j.cible=v;j.w=0}j.w+=dt;if(j.w>.7)j.cu=[v.x+6,v.y+6];if(j.nuit&&j.cu){j.lx+=(v.x-j.lx)*.15;j.ly+=(v.y-j.ly)*.15}if(j.w>1.4&&v.x>60&&v.x<900)cherche.souris(j,'down',v.x,v.y,a)}};
  return {trace:trace,carre:carre,garage:garage,cherche:cherche};
})();

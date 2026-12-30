/* Pixel Pause — Débouche moi : les 4 mini-jeux de parking (30/12/2026). Le déroulé (vies, points, records) est dans debouche.js.
   Chaque jeu : n (nom), d (carte du menu), r (consigne), zones (là où le décor ne pose rien), neuf(o) → une manche,
   pas(j,dt,a), souris(j,type,x,y,a), clic(j,x,y) → vrai s'il y a quelque chose à cliquer, dessin(j,g,t), auto(j,dt,a) : le robot des aperçus.
   a : { ok(x,y), rate(message,x,y), son(nom), moteur(), choc(), fumee(x,y) }. flux : une seule manche sans fin. o : { d 0 à 3, n numéro de manche, q hasard, sk ta voiture, m monde } */
window.PP_DEB_JEUX=(function(){
  'use strict';
  var D=PP_DEB,U=PP_REFLEX.u,CO=PP_REFLEX.c,cl=U.cl,eo=U.eo,box=U.box,circ=U.circ,ring=U.ring,lab=U.lab,big=U.big,W=960,H=540,TAU=Math.PI*2,SOL='#565a66',LI='rgba(255,255,255,.8)';
  function auto(g,v,t,z,o){g.save();g.translate(v.x,v.y);g.rotate(v.a||0);g.scale(z,z);D.voiture(g,v.L||130,54,v.c,v.s||'',t,Object.assign({k:v.k||0,m:v.m||0},o||{}));g.restore()}
  function sol(g,x,y,w,h){box(g,x-8,y-8,w+16,h+16,16,'#141210');box(g,x-5,y-5,w+10,h+10,13,'#e9e2d3');box(g,x,y,w,h,9,SOL)}
  function choix(q,l){return l[Math.floor(q()*l.length)]}
  function melange(q,l){for(var i=l.length-1;i>0;i--){var k=Math.floor(q()*(i+1)),v=l[i];l[i]=l[k];l[k]=v}return l}
  function tempsBarre(g,u,x,y,w){box(g,x,y,w,10,5,'rgba(20,18,16,.45)');if(u>0)box(g,x,y,Math.max(10,w*cl(u)),10,5,u<.3?'#ff5a3c':CO.Y)}

  /* ================= 1. Trouve ta place : on dessine la route, la voiture la suit ================= */
  var X0=16,Y0=80,LW=928,LH=444,RH=LH/8,ZT=.7,MURS=[250,450,650],PX=862;
  function yr(r){return Y0+(r+.5)*RH}
  function lisse(p){for(var n=0;n<2;n++){var o=[p[0]];for(var i=0;i<p.length-1;i++){var a=p[i],b=p[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(p[p.length-1]);p=o}return p}
  function mesure(p){var l=[0];for(var i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return l}
  function surP(p,l,s){s=Math.max(0,Math.min(l[l.length-1],s));var a=0,b=l.length-1;while(b-a>1){var m=(a+b)>>1;if(l[m]<=s)a=m;else b=m}var u=(s-l[a])/((l[b]-l[a])||1);return [p[a][0]+(p[b][0]-p[a][0])*u,p[a][1]+(p[b][1]-p[a][1])*u]}
  function dansV(v,x,y,e){var hl=(v.v?27:65)*ZT+e,hh=(v.v?65:27)*ZT+e;return Math.abs(x-v.x)<hl&&Math.abs(y-v.y)<hh}
  var trace={n:'Trouve ta place',d:'Trace la route jusqu\'à la place libre',r:'Trace la route jusqu\'à la place P, sans rien toucher',zones:[[0,0,W,H]],
    neuf:function(o){var q=o.q,j={o:o,V:[],B:[],T:Math.max(6,[14,12,10,9][o.d]-o.n*.2),ph:'trace',p:null,s:0,tr:[]},nb=Math.min(3,1+Math.floor((o.n+[0,2,4,5][o.d])/3)),gr=o.d<1||o.d<2&&o.n<5?3:2,murs=nb===1?[MURS[1]]:nb===2?[MURS[0]+30,MURS[2]-30]:MURS,av=-9,i,r;
      j.t=j.T;j.murs=murs;
      murs.forEach(function(x){var k;do{k=Math.floor(q()*(9-gr))}while(Math.abs(k-av)<2);av=k;j.B.push({x:x,y:Y0+(k+gr/2)*RH});for(r=0;r<8;r++)if(r<k||r>=k+gr)j.V.push({x:x+(q()-.5)*8,y:yr(r),a:q()<.5?0:Math.PI,c:choix(q,D.COL),k:Math.floor(q()*4),m:o.m})});
      do{r=Math.floor(q()*8)}while(Math.abs(yr(r)-j.B[j.B.length-1].y)<RH);j.but={x:PX,y:yr(r)};for(i=0;i<8;i++)if(i!==r)j.V.push({x:PX+(q()-.5)*6,y:yr(i),a:q()<.5?0:Math.PI,c:choix(q,D.COL),k:Math.floor(q()*4),m:o.m});
      j.dep={x:78,y:yr(1+Math.floor(q()*6))};j.v={x:j.dep.x,y:j.dep.y,a:0};
      /* des voitures qui roulent entre les rangées */
      var nm=o.n<[7,5,3,2][o.d]?0:o.n<[12,9,7,5][o.d]?1:2;j.R=[];for(i=0;i<Math.min(nm,murs.length);i++){var h=q()<.5?1:-1;j.R.push({x:(murs[murs.length-1-i]+(i?murs[murs.length-i]:PX))/2,y:Y0+q()*LH,h:h,a:h*Math.PI/2,v:1,vi:(70+o.d*22+o.n*3),c:choix(q,D.COL),k:0,m:o.m})}return j},
    clic:function(j,x,y){return j.ph==='trace'&&Math.hypot(x-j.v.x,y-j.v.y)<62},
    souris:function(j,t,x,y,a){if(j.ph!=='trace')return;if(t==='down'){if(trace.clic(j,x,y)){j.p=[[j.v.x,j.v.y]];a.son('clic')}return}if(!j.p)return;
      if(t==='move'){x=Math.max(X0+24,Math.min(X0+LW-24,x));y=Math.max(Y0+20,Math.min(Y0+LH-20,y));var e=j.p[j.p.length-1];if(Math.hypot(x-e[0],y-e[1])>7)j.p.push([x,y]);
        if(x>PX-74&&Math.abs(y-j.but.y)<RH*.62)trace.part(j,a)}
      if(t==='up'&&j.p){if(j.p.length<4){j.p=null;return}var z=j.p[j.p.length-1];if(z[0]>PX-120&&Math.abs(z[1]-j.but.y)<RH)trace.part(j,a);else{j.p=null;j.mot=1.6}}},
    part:function(j,a){var p=j.p.filter(function(q){return q[0]<PX-84});if(!p.length)p=[[j.v.x,j.v.y]];p.push([PX-78,j.but.y],[PX-40,j.but.y],[PX,j.but.y]);j.ch=lisse(p);j.l=mesure(j.ch);j.ph='roule';j.s=0;j.p=null;a.moteur()},
    pas:function(j,dt,a){j.mot=Math.max(0,(j.mot||0)-dt);j.R.forEach(function(r){if(j.ph==='boum')return;r.y+=r.h*r.vi*dt;if(r.y>Y0+LH+60)r.y=Y0-60;if(r.y<Y0-60)r.y=Y0+LH+60});
      if(j.ph==='trace'){j.t-=dt;if(j.t<=0){j.ph='fin';j.p=null;a.rate('Trop tard !',j.v.x,j.v.y)}return}
      if(j.ph==='boum'){j.v.a+=dt*5*Math.max(0,1-(j.bt+=dt)*2);if(Math.random()<dt*25)a.fumee(j.v.x,j.v.y);return}
      if(j.ph!=='roule')return;var L=j.l[j.l.length-1];j.s+=dt*Math.min(470,130+j.s*3,90+(L-j.s)*4);var p=surP(j.ch,j.l,j.s),f=surP(j.ch,j.l,j.s+16),b=surP(j.ch,j.l,j.s-16);j.v.x=p[0];j.v.y=p[1];if(Math.hypot(f[0]-b[0],f[1]-b[1])>2&&L-j.s>4)j.v.a=Math.atan2(f[1]-b[1],f[0]-b[0]);
      var c=Math.cos(j.v.a)*26,s=Math.sin(j.v.a)*26,n=j.V.concat(j.R),i,k;for(i=0;i<n.length;i++)for(k=-1;k<2;k++)if(dansV(n[i],j.v.x+c*k,j.v.y+s*k,11)&&!(j.v.x>PX-60&&n[i].x>PX-20)){j.ph='boum';j.bt=0;n[i].x+=Math.cos(j.v.a)*7;n[i].y+=Math.sin(j.v.a)*7;a.choc();a.rate('Aïe !',j.v.x,j.v.y);return}
      if(j.s>=L-1.5){j.ph='gare';j.v.x=PX;j.v.y=j.but.y;j.v.a=0;a.ok(PX,j.but.y)}},
    dessin:function(j,g,t){sol(g,X0,Y0,LW,LH);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2.5;g.beginPath();j.murs.concat([PX]).forEach(function(x){for(var r=0;r<=8;r++){g.moveTo(x-56,Y0+r*RH);g.lineTo(x+56,Y0+r*RH)}});g.stroke();
      var b=j.but,z=1+.04*Math.sin(t*5);if(j.ph!=='gare'){box(g,b.x-54,b.y-RH/2+3,108,RH-6,8,'#1f9d5a');U.at(g,b.x,b.y,z,function(){big(g,'P',0,1,40,'#fff')})}
      function trait(p,al){if(p.length<2)return;g.lineCap='round';g.lineJoin='round';g.globalAlpha=al;g.beginPath();g.moveTo(p[0][0],p[0][1]);p.forEach(function(q){g.lineTo(q[0],q[1])});g.strokeStyle='#141210';g.lineWidth=16;g.stroke();g.strokeStyle=CO.Y;g.lineWidth=10;g.stroke();g.globalAlpha=1}
      if(j.p)trait(j.p,1);if(j.ch&&j.ph!=='gare')trait(j.ch,.45);
      j.V.forEach(function(v){auto(g,v,t,ZT)});j.R.forEach(function(v){g.save();g.beginPath();g.rect(X0,Y0,LW,LH);g.clip();auto(g,v,t,ZT);g.restore()});
      if(j.ph==='trace'&&!j.p){ring(g,j.v.x,j.v.y,52+5*Math.sin(t*5),'#fff',4)}
      auto(g,{x:j.v.x,y:j.v.y,a:j.v.a,c:j.o.sk.c,s:j.o.sk.s},t,ZT,{me:1,nom:1});
      if(j.mot>0){g.globalAlpha=cl(j.mot*3);box(g,300,Y0+16,360,42,10,'rgba(20,18,16,.93)');lab(g,'Va jusqu\'à la place P',480,Y0+38,20,'#fff');g.globalAlpha=1}
      tempsBarre(g,j.t/j.T,X0+20,Y0+LH-20,190)},
    auto:function(j,dt,a){if(j.ph!=='trace')return;j.w=(j.w||0)+dt;if(j.w<.5)return;if(!j.rt){var p=[[j.v.x,j.v.y]];j.B.forEach(function(b){p.push([b.x-86,b.y],[b.x+86,b.y])});p.push([PX-82,j.but.y],[PX-60,j.but.y]);j.rt=lisse(p);j.rl=mesure(j.rt);j.rs=0;trace.souris(j,'down',j.v.x,j.v.y,a)}
      j.rs+=dt*620;var q=surP(j.rt,j.rl,j.rs);trace.souris(j,'move',q[0],q[1],a);j.cu=q}};

  /* ================= 2. Le carrefour : chaque clic laisse passer une voiture ================= */
  var CX=480,CY=298,DEM=58,ST=-(DEM+58),ZC=.62,SENS=[0,Math.PI/2,Math.PI,-Math.PI/2],DEB=[-545,-330,-545,-330];/* d'où elle vient : gauche, haut, droite, bas */
  function chemin(tour){var p=[],i,u;if(tour===0)return [[-600,28],[600,28]];if(tour===1){p=[[-600,28],[-64,28]];for(i=1;i<=10;i++){u=i/10;p.push([-64*(1-u)*(1-u)-56*u*(1-u)-28*u*u,28*(1-u)*(1-u)+56*u*(1-u)+64*u*u])}p.push([-28,600]);return p}
    p=[[-600,28],[-50,28]];for(i=1;i<=12;i++){u=i/12;p.push([-50*(1-u)*(1-u)+56*u*(1-u)+28*u*u,28*(1-u)*(1-u)+56*u*(1-u)-50*u*u])}p.push([28,-600]);return p}
  var CH=[0,1,2].map(function(k){var p=chemin(k);return {p:p,l:mesure(p)}});
  function ouC(v){var c=CH[v.tr],s=v.s+600,p=surP(c.p,c.l,s),b=surP(c.p,c.l,s-12),f=surP(c.p,c.l,s+12),a=Math.atan2(f[1]-b[1],f[0]-b[0]),R=SENS[v.d],co=Math.round(Math.cos(R)),si=Math.round(Math.sin(R));v.x=CX+p[0]*co-p[1]*si;v.y=CY+p[0]*si+p[1]*co;v.a=a+R}
  var carre={n:'Le carrefour',d:'Fais passer les voitures sans accident',r:'Clique une voiture pour la faire passer, sans accident',flux:1,zones:[[0,CY-DEM-14,W,DEM*2+28],[CX-DEM-14,0,DEM*2+28,H]],
    neuf:function(o){return {o:o,V:[],at:.1,nb:0,q:o.q,der:-1}},
    devant:function(j,d){return j.V.filter(function(v){return v.d===d&&!v.go&&!v.boum}).sort(function(a,b){return b.s-a.s})[0]},
    vise:function(j,x,y){var m=null,bd=1e9;[0,1,2,3].forEach(function(d){var v=carre.devant(j,d);if(!v||v.s<ST-40)return;var e=Math.hypot(x-v.x,y-v.y);if(e<bd&&e<64){bd=e;m=v}});if(m)return m;
      var dx=x-CX,dy=y-CY,d=Math.abs(dy)<DEM&&dx<-DEM?0:Math.abs(dx)<DEM&&dy<-DEM?1:Math.abs(dy)<DEM&&dx>DEM?2:Math.abs(dx)<DEM&&dy>DEM?3:-1;m=d<0?null:carre.devant(j,d);return m&&m.s>ST-60?m:null},
    clic:function(j,x,y){return !!carre.vise(j,x,y)},
    lache:function(v,a){v.go=1;a.son('clic')},
    souris:function(j,t,x,y,a){if(t!=='down')return;var v=carre.vise(j,x,y);if(v)carre.lache(v,a)},
    touche:function(j,c,a){var d={ArrowLeft:0,ArrowUp:1,ArrowRight:2,ArrowDown:3}[c];if(d==null)return;var v=carre.devant(j,d);if(v&&v.s>ST-60)carre.lache(v,a)},
    pas:function(j,dt,a){var o=j.o,i,k,V=j.V;j.at-=dt;if(j.at<=0){var l=[0,1,2,3].filter(function(d){return d!==j.der&&!V.some(function(v){return v.d===d&&v.s<DEB[d]+95&&!v.boum})});j.at=[2,1.65,1.35,1.1][o.d]*Math.max(.55,1-j.nb*.011)*(.8+j.q()*.4);
        if(l.length){var d=choix(j.q,l),tr=o.d>0||j.nb>9?choix(j.q,[0,0,1,2]):0;j.der=d;V.push({d:d,s:DEB[d],tr:tr,vi:0,pa:1,c:choix(j.q,D.COL),k:Math.floor(j.q()*4),m:o.m})}}
      V.forEach(function(v){if(v.boum){v.boum+=dt;v.x+=v.bx*dt*Math.max(0,1-v.boum*2);v.y+=v.by*dt*Math.max(0,1-v.boum*2);v.a+=v.ba*dt*Math.max(0,1-v.boum*2);if(Math.random()<dt*14)a.fumee(v.x,v.y);return}
        var fin=v.go?1e9:ST;V.forEach(function(w){if(w!==v&&w.d===v.d&&w.s>v.s&&!w.boum&&(w.tr===v.tr||w.s<ST+100))fin=Math.min(fin,w.s-92)});
        var r=fin-v.s,vm=v.go?340:230;v.vi+=(Math.max(0,Math.min(vm,r*5))-v.vi)*Math.min(1,dt*(v.go?6:9));v.s+=v.vi*dt;ouC(v);
        if(!v.go&&v.s>ST-5&&carre.devant(j,v.d)===v){v.pa-=dt/[10,8.5,7,6][o.d];if(v.pa<=0){v.go=1;v.fache=1;a.son('klaxon')}}
        if(v.go&&!v.ok&&v.s>130){v.ok=1;j.nb++;a.ok(v.x,v.y)}});
      for(i=0;i<V.length;i++)for(k=0;k<i;k++){var p=V[i],q=V[k];if(p.boum||q.boum||p.d===q.d||!p.go||!q.go||p.s<ST+20||q.s<ST+20)continue;if([-19,19].some(function(e){return [-19,19].some(function(f){return Math.hypot(p.x+Math.cos(p.a)*e-q.x-Math.cos(q.a)*f,p.y+Math.sin(p.a)*e-q.y-Math.sin(q.a)*f)<31})})){[p,q].forEach(function(v){v.boum=.001;v.bx=Math.cos(v.a)*160;v.by=Math.sin(v.a)*160;v.ba=j.q()<.5?4:-4});a.choc();a.rate('Accident !',(p.x+q.x)/2,(p.y+q.y)/2)}}
      j.V=V.filter(function(v){return v.boum?v.boum<1.3:v.s<590})},
    dessin:function(j,g,t){var i;g.fillStyle='#141210';g.fillRect(0,CY-DEM-10,W,DEM*2+20);g.fillRect(CX-DEM-10,0,DEM*2+20,H);g.fillStyle='#e9e2d3';g.fillRect(0,CY-DEM-7,W,DEM*2+14);g.fillRect(CX-DEM-7,0,DEM*2+14,H);g.fillStyle=SOL;g.fillRect(0,CY-DEM,W,DEM*2);g.fillRect(CX-DEM,0,DEM*2,H);
      for(var d=0;d<4;d++){g.save();g.translate(CX,CY);g.rotate(d*Math.PI/2);for(i=0;i<9;i++)box(g,-DEM-66-i*50,-2.5,28,5,2,CO.Y);box(g,-DEM-13,4,7,DEM-9,2,'#fff');g.restore()}
      j.V.forEach(function(v){if(v.x==null)return;if(v.boum)g.globalAlpha=cl((1.3-v.boum)*3);auto(g,v,t,ZC);if(v.tr){g.save();g.translate(v.x,v.y);g.rotate(v.a);if(Math.floor(t*4)%2){circ(g,37,v.tr===1?15:-15,5,'#ff9d00');circ(g,-37,v.tr===1?15:-15,5,'#ff9d00')}g.restore()}g.globalAlpha=1});
      for(d=0;d<4;d++){var v=carre.devant(j,d);if(!v||v.s<ST-30)continue;var u=v.pa,pr=u<.35,r=20+(pr?2.5*Math.sin(t*16):0);g.save();g.translate(v.x,v.y);circ(g,0,0,r+3,'rgba(20,18,16,.9)');g.beginPath();g.arc(0,0,r,-Math.PI/2,-Math.PI/2+TAU*cl(u));g.strokeStyle=pr?'#ff5a3c':'#fff';g.lineWidth=4.5;g.lineCap='round';g.stroke();g.rotate(SENS[d]+(v.tr===1?Math.PI/2:v.tr===2?-Math.PI/2:0));g.beginPath();g.moveTo(-9,0);g.lineTo(5,0);g.strokeStyle='#fff';g.lineWidth=4.5;g.stroke();g.beginPath();g.moveTo(2,-8);g.lineTo(12,0);g.lineTo(2,8);g.closePath();g.fillStyle='#fff';g.fill();g.restore()}},
    auto:function(j,dt,a){j.w=(j.w||0)-dt;if(j.w>0)return;var l=[0,1,2,3].map(function(d){return carre.devant(j,d)}).filter(function(v){return v&&v.s>ST-12}).sort(function(x,y){return x.pa-y.pa}),v=l[0];if(!v)return;if(j.V.some(function(w){return w.go&&!w.boum&&w.d!==v.d&&w.s<120}))return;j.w=.35;j.cu=[v.x+6,v.y+6];carre.lache(v,a)}};

  /* ================= 3. Les garages : suis des yeux celui où ta voiture est rentrée ================= */
  var GY=292,GL=104,GH=146;
  var garage={n:'Les garages',d:'Suis bien celui de ta voiture',r:'Suis bien ta voiture, puis clique son garage',zones:[[40,150,880,390]],
    neuf:function(o){var N=Math.min(6,[3,3,4,4][o.d]+(o.n>4?1:0)+(o.n>9?1:0)),j={o:o,N:N,G:[],reste:Math.min(13,2+o.d+o.n),dur:Math.max(.21,.62-.03*o.n-.07*o.d),ph:'entre',t:0,q:o.q},i;for(i=0;i<N;i++)j.G.push({p:i,x:garage.xp(N,i),y:GY,ou:1});j.k=Math.floor(o.q()*N);return j},
    xp:function(N,i){return 480+(i-(N-1)/2)*Math.min(190,860/N)},
    sous:function(j,x,y){return j.G.filter(function(b){return Math.abs(x-b.x)<GL/2+14&&Math.abs(y-b.y)<GH/2+34})[0]},
    clic:function(j,x,y){return j.ph==='choix'&&!!garage.sous(j,x,y)},
    souris:function(j,t,x,y,a){if(t!=='down'||j.ph!=='choix')return;var b=garage.sous(j,x,y);if(!b)return;garage.prend(j,j.G.indexOf(b),a)},
    touche:function(j,c,a){var n=+c.replace(/Digit|Numpad/,'');if(j.ph==='choix'&&n>0&&n<=j.N)garage.prend(j,j.G.indexOf(j.G.filter(function(b){return b.p===n-1})[0]),a)},
    prend:function(j,i,a){j.ph='voit';j.t=0;j.ch=i;var b=j.G[j.k];if(i===j.k){a.ok(b.x,b.y);a.moteur()}else a.rate('Raté !',j.G[i].x,j.G[i].y)},
    pas:function(j,dt,a){j.t+=dt;if(j.ph==='entre'){if(j.t>1.05)j.G.forEach(function(b){b.ou=Math.max(0,b.ou-dt*4)});if(j.t>1.05&&!j.cl){j.cl=1;a.son('porte')}if(j.t>1.55){j.ph='bouge';j.t=0;garage.tour(j,a)}return}
      if(j.ph==='bouge'){var e=j.e,u=cl(j.t/j.dur),k=u*u*(3-2*u);[0,1].forEach(function(i){var b=j.G[e[i]];b.x=e[2+i]+(e[3-i]-e[2+i])*k;b.y=GY+(i?1:-1)*Math.sin(u*Math.PI)*62});if(u>=1){j.G[e[0]].y=j.G[e[1]].y=GY;j.reste--;if(j.reste>0)garage.tour(j,a);else{j.ph='choix';j.t=0;a.son('pret')}}return}
      if(j.ph==='voit')j.G.forEach(function(b,i){if(i===j.k||i===j.ch)b.ou=Math.min(1,b.ou+dt*5)})},
    tour:function(j,a){var x,y,q=j.q;do{x=Math.floor(q()*j.N);y=Math.floor(q()*j.N)}while(x===y||j.e&&j.N>2&&(x===j.e[0]&&y===j.e[1]||x===j.e[1]&&y===j.e[0]));if(j.reste%2&&x!==j.k&&y!==j.k&&!(j.e&&j.e.indexOf(j.k)===0))x=j.k;j.t=0;var b=j.G[x],c=j.G[y];j.e=[x,y,b.x,c.x];var p=b.p;b.p=c.p;c.p=p;a.son('glisse')},
    dessin:function(j,g,t){sol(g,52,176,856,340);g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=3;g.setLineDash([22,18]);g.beginPath();g.moveTo(70,458);g.lineTo(890,458);g.stroke();g.setLineDash([]);
      var ta=j.G[j.k],m=j.o.sk,ordre=j.G.slice().sort(function(a,b){return a.y-b.y});
      function moi(b,y){auto(g,{x:b.x,y:y,a:-Math.PI/2,c:m.c,s:m.s},t,.86,{me:1,nom:1})}
      ordre.forEach(function(b){var x=b.x-GL/2,y=b.y-GH/2;box(g,x+3,y+9,GL,GH,10,'rgba(20,18,16,.35)');box(g,x-2,y-2,GL+4,GH+4,10,'#141210');box(g,x+2,y+2,GL-4,GH-4,7,'#3a3d47');
        if(b===ta){var e=j.ph==='entre'?eo(cl((j.t-.1)/.85)):1;if(b.ou>0&&(j.ph!=='entre'||e>=1))moi(b,b.y+4)}
        /* le toit : il glisse vers le haut quand le garage s'ouvre */
        var h=(GH-4)*(1-b.ou*.86);box(g,x+2,y+2,GL-4,h,7,'#e2563b');g.save();g.beginPath();g.rect(x+2,y+2,GL-4,h);g.clip();g.fillStyle='rgba(20,18,16,.16)';for(var i=1;i<9;i++)g.fillRect(x+2,y+2+h-i*17,GL-4,3);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x+2,y+2,GL/2-2,h);g.restore();
        if(j.ph==='choix')ring(g,b.x,b.y,30+3*Math.sin(t*6),'#fff',4),big(g,b.p+1,b.x,b.y+1,30,'#fff')});
      if(j.ph==='entre'){var e=eo(cl((j.t-.1)/.85));if(e<1)moi(ta,GY+4+(1-e)*300)}
      if(j.ph==='choix'){box(g,340,90,280,44,10,'rgba(20,18,16,.93)');lab(g,'Où est ta voiture ?',480,113,21,'#fff')}},
    auto:function(j,dt,a){if(j.ph==='choix'){j.cu=j.t>.35?[j.G[j.k].x+8,j.G[j.k].y+20]:null;if(j.t>.9)garage.prend(j,j.k,a)}else if(j.ph!=='voit')j.cu=null}};

  /* ================= 4. Cherche la voiture : une seule est exactement pareille ================= */
  var GR=[[4,3],[5,3],[6,3],[6,4],[7,4],[8,4],[8,5]],QY=166,QH=358;
  var cherche={n:'Cherche la voiture',d:'Une seule est exactement pareille',r:'Trouve la voiture exactement pareille que le modèle',zones:[[0,0,W,H]],
    neuf:function(o){var q=o.q,G=GR[Math.min(6,[0,1,2,3][o.d]+Math.floor((o.n-1)/3))],n=G[0]*G[1],T=Math.max(5,[13,12,11,10][o.d]-o.n*.25),j={o:o,G:G,V:[],T:T,t:T,ph:'jeu',vi:o.n<[6,5,4,3][o.d]?0:26+o.n*5+o.d*8},c=Math.floor(q()*12),k=Math.floor(q()*4),L=[],i,x,y;j.mod={c:D.COL[c],k:k,m:0};
      for(i=0;i<n-1;i++){x=c;y=k;if(i%3===0)while(y===k)y=Math.floor(q()*4);else{while(x===c)x=Math.floor(q()*12);if(i%3===2)y=Math.floor(q()*4)}L.push({c:D.COL[x],k:y})}L.push({c:D.COL[c],k:k,bon:1});melange(q,L);j.cw=LW/G[0];j.rh=QH/G[1];j.z=Math.min(.95,(j.cw-16)/134,(j.rh-14)/62);
      L.forEach(function(v,i){v.r=Math.floor(i/G[0]);v.x=X0+(i%G[0]+.5)*j.cw;v.y=QY+(v.r+.5)*j.rh;v.a=v.r%2?Math.PI:0;v.m=0;j.V.push(v)});return j},
    sous:function(j,x,y){return j.V.filter(function(v){return Math.abs(x-v.x)<70*j.z+5&&Math.abs(y-v.y)<32*j.z+5})[0]},
    clic:function(j,x,y){return j.ph==='jeu'&&!!cherche.sous(j,x,y)},
    souris:function(j,t,x,y,a){if(t!=='down'||j.ph!=='jeu')return;var v=cherche.sous(j,x,y);if(!v)return;j.ph='voit';j.pris=v;if(v.bon)a.ok(v.x,v.y);else a.rate('Pas celle-là !',v.x,v.y)},
    pas:function(j,dt,a){if(j.ph!=='jeu')return;j.V.forEach(function(v){if(!j.vi)return;v.x+=(v.r%2?-1:1)*j.vi*dt;if(v.x>X0+LW+j.cw/2)v.x-=LW+j.cw;if(v.x<X0-j.cw/2)v.x+=LW+j.cw});j.t-=dt;if(j.t<=0){j.ph='voit';a.rate('Trop tard !',480,330)}},
    dessin:function(j,g,t){box(g,356,70,248,82,14,'#141210');auto(g,{x:480,y:111,a:0,c:j.mod.c,k:j.mod.k},t,1.05);sol(g,X0,QY,LW,QH);g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=2.5;g.beginPath();for(var i=1;i<j.G[1];i++){g.moveTo(X0+10,QY+i*j.rh);g.lineTo(X0+LW-10,QY+i*j.rh)}g.stroke();
      g.save();g.beginPath();g.rect(X0,QY,LW,QH);g.clip();j.V.forEach(function(v){var on=j.ph==='voit'&&v.bon;if(j.ph==='voit'&&!on&&v!==j.pris)g.globalAlpha=.35;auto(g,v,t,j.z*(on?1.1:1));g.globalAlpha=1;if(on){U.rr(g,v.x-74*j.z,v.y-38*j.z,148*j.z,76*j.z,14);g.strokeStyle='#fff';g.lineWidth=5;g.stroke()}});g.restore();
      tempsBarre(g,j.t/j.T,700,106,220)},
    auto:function(j,dt,a){if(j.ph!=='jeu')return;j.w=(j.w||0)+dt;var v=j.V.filter(function(v){return v.bon})[0];if(j.w>1.1)j.cu=[v.x+6,v.y+6];if(j.w>2&&v.x>60&&v.x<900)cherche.souris(j,'down',v.x,v.y,a)}};
  return {trace:trace,carre:carre,garage:garage,cherche:cherche};
})();

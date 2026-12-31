/* Pixel Pause — Aiguillage (refait le 31/12/2026). Des trains arrivent, on tourne les aiguillages pour envoyer chacun dans la gare de sa couleur. Menu, salon et fins de partie : malin.js.
   Tout se passe entre u = 0 (l'entrée) et u = 1 (les gares) ; v dit à quelle hauteur on est. Un réseau s = {ai : aiguillages {u, v, c : les 2 suites, sw : 0 ou 1}, ga : gares {v, col}, vo : voies {a, b}}, s.tr : les trains.
   Règles r : ga (nombre de gares), v (vitesse), iv (secondes entre deux trains), n (trains à livrer), deux (deux entrées), tun (tunnel), long (wagons), nuit (couleur cachée au départ), auto (aiguillages automatiques), exp (trains express), chg (les gares échangent leurs couleurs), monte (ça accélère) */
(function(){
  'use strict';
  var M=PP_MALIN,T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,A;
  var COL=['#e2361b','#2f7fe0','#f3c623','#2fae63','#9a5bd6','#f08a1c','#38b8cc','#e06aa6'],LET='ABCDEFGH';
  var DIF=T.dif([{t:'4 gares et des trains tranquilles'},{t:'5 gares, les trains se suivent'},{t:'6 gares, il faut prévoir à l\'avance'},{t:'7 gares et des trains partout'}]);
  var WO=[{n:'La campagne',c:'#5e8f2c',s:'foret',t:'Envoie chaque train dans la gare de sa couleur',r:{}},
    {n:'La montagne',c:'#5b6270',s:'neige',t:'Nouveau : un tunnel cache une partie des voies',r:{tun:1}},
    {n:'Le port',c:'#1c7f96',s:'mer',t:'Nouveau : deux entrées, deux lignes à surveiller',r:{deux:1}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : de longs trains qui bloquent l\'aiguillage',r:{long:1}},
    {n:'La ville',c:'#8a5a3c',s:'ville',t:'Nouveau : des trains express, deux fois plus rapides',r:{exp:1}},
    {n:'L\'usine',c:'#6b5637',s:'usine',t:'Nouveau : des aiguillages automatiques qui tournent tout seuls',r:{auto:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : la couleur d\'un train ne se voit qu\'après le signal',r:{nuit:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : les gares échangent leurs couleurs',r:{chg:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : ça accélère à chaque train',r:{monte:1}},
    {n:'Le château',c:'#4f6b3a',s:'chateau',t:'Tous les pièges à la fois',r:null}];
  var FIN=[{tun:1,exp:1},{nuit:1,long:1},{deux:1,exp:1},{auto:1,tun:1},{chg:1,long:1},{monte:1,tun:1},{deux:1,nuit:1},{exp:1,auto:1}];
  var REG={x:'Touche un aiguillage pour le tourner. Chaque train va dans la gare de sa couleur',tun:'Retiens quels trains sont dans le tunnel',deux:'Surveille les deux entrées en même temps',long:'Un aiguillage ne tourne pas tant qu\'un train passe dessus',exp:'Les trains express vont deux fois plus vite',auto:'Les aiguillages à roue dentée tournent tout seuls, remets-les bien',nuit:'La couleur du train apparaît quand il passe le signal',chg:'Quand deux gares clignotent, elles vont échanger leurs couleurs',monte:'Les trains vont de plus en plus vite'};
  var NOM={x:'Les trains',tun:'Le tunnel',deux:'Deux lignes',long:'Longs trains',exp:'Express',auto:'Automatique',nuit:'De nuit',chg:'Gares qui changent',monte:'Ça accélère'},ORD=['chg','nuit','auto','deux','monte','exp','long','tun'];
  function cleR(r){return ORD.filter(function(k){return r[k]})[0]||'x'}

  /* ---------- le réseau ---------- */
  function reseau(s,n){var r=s.r,rd=s.rd,i,u0=r.nuit?.34:.2;s.ga=[];s.ai=[];s.vo=[];s.en=[];s.tr=[];s.nb=n;var cs=U.mel(rd,[0,1,2,3,4,5,6,7]).slice(0,n);for(i=0;i<n;i++)s.ga.push({t:'g',i:i,u:1,v:(i+.5)/n,col:cs[i],ok:0,ko:0});
    function prof(k){return k<2?0:1+prof(Math.ceil(k/2))}
    function voie(a,b){s.vo.push({a:a,b:b});return s.vo.length-1}
    function noeud(a,b,k,P){if(b-a===1)return s.ga[a];var m=a+(b-a>>1);if((b-a)%2&&rd()<.5)m++;var o={t:'a',i:s.ai.length,u:u0+k*(P>1?(.8-u0)/(P-1):0),v:(a+b)/2/n,sw:rd()<.5?0:1,an:1,c:[]};if(k&&P>1)o.u+=(rd()-.5)*.05;s.ai.push(o);var x=noeud(a,m,k+1,P),y=noeud(m,b,k+1,P);o.c=[voie(o,x),voie(o,y)];return o}
    function entree(a,b){var P=prof(b-a),x=noeud(a,b,0,P);s.en.push({v:voie({t:'e',u:-.12,v:x.v},x),a:a,b:b})}
    if(r.deux&&n>3){var h=n>>1;entree(0,h);entree(h,n)}else entree(0,n);
    s.ai.sort(function(a,b){return a.u-b.u||a.v-b.v}).forEach(function(o,i){o.i=i});if(r.auto){var l=U.mel(rd,s.ai);l.slice(0,Math.ceil(l.length/3)).forEach(function(o){o.auto=4.5+rd()*2.5;o.ta=o.auto})}
    s.deco=null;s.ne=0;s.tc=9;s.ch=null}
  function lisse(k){k=cl(k);return k*k*(3-2*k)}
  function vAt(o,u){return o.a.v+(o.b.v-o.a.v)*lisse((u-o.a.u)/(o.b.u-o.a.u))}
  /* les aiguillages à tourner pour atteindre la gare g depuis la voie e : [[aiguillage, sens]…] */
  function chemin(s,e,g){var b=s.vo[e].b;if(b.t==='g')return b===g?[]:null;for(var k=0;k<2;k++){var c=chemin(s,b.c[k],g);if(c)return [[b,k]].concat(c)}return null}
  function gareDe(s,c){return s.ga.filter(function(g){return g.col===c})[0]}
  function vit(s){return s.r.v*(1+(s.r.monte?Math.min(1.1,(s.sortis||0)*.022):0))}
  function neuf(r){var s={r:Object.assign({ga:4,v:.12,iv:3},r),pts:0};if(s.r.mou)s.r.iv+=.4;s.rd=T.hasard(s.r.g*41+3);s.tot=0;s.sortis=0;s.sp=.5;reseau(s,s.r.ga);return s}
  /* un aiguillage est bloqué tant qu'un train est dessus */
  function pris(s,o){return s.tr.some(function(t){return t.h.some(function(e){return s.vo[e].a===o})&&t.u-t.lg<o.u+.012&&t.u>=o.u-.004})}
  function tourne(s,o,auto){if(pris(s,o)){if(!auto)s.bruit('casse');o.no=.3;return false}o.sw^=1;o.an=0;if(!auto)s.bruit('aig');if(o.auto)o.ta=o.auto;return true}
  function depart(s){var rd=s.rd,g=s.ga[Math.floor(rd()*s.ga.length)];if(s.dg===g&&rd()<.6)g=s.ga[Math.floor(rd()*s.ga.length)];if(s.ch&&(g===s.ch.a||g===s.ch.b)){var l=s.ga.filter(function(x){return x!==s.ch.a&&x!==s.ch.b});g=l[Math.floor(rd()*l.length)]||g}s.dg=g;var en=s.en.filter(function(e){return g.i>=e.a&&g.i<e.b})[0],ex=s.r.exp&&rd()<.3,w=s.r.long?3:1+(rd()<.35?1:0);if(ex)w=1;s.tr.push({c:g.col,u:-.02,h:[en.v],v:ex?1.9:1,x:ex,w:w,lg:.035+w*.042,vu:!s.r.nuit,id:s.sortis});s.sortis++}
  function pas(s,dt){var i,k,v=vit(s);s.ne+=dt;s.ai.forEach(function(o){o.an=Math.min(1,o.an+dt*6);if(o.no>0)o.no-=dt;if(o.auto&&(o.ta-=dt)<=0){if(tourne(s,o,1))o.ta=o.auto;else o.ta=.3}});s.ga.forEach(function(g){if(g.ok>0)g.ok-=dt;if(g.ko>0)g.ko-=dt});
    var plus=s.r.grand&&s.nb<Math.min(8,s.r.ga+3)&&s.pts>=(s.nb-s.r.ga+1)*s.r.grand,reste=!s.r.n||s.sortis<s.r.n+(s.err||0);
    if(plus){if(!s.tr.length)reseau(s,s.nb+1)}
    else if(reste&&(s.sp-=dt)<=0){s.sp=s.r.iv*(.8+s.rd()*.45)/(s.r.monte||s.r.grand?1+Math.min(1,s.sortis*.016):1);depart(s)}
    for(i=s.tr.length-1;i>=0;i--){var t=s.tr[i],o=s.vo[t.h[t.h.length-1]];t.u+=v*t.v*dt;
      /* un express ne traverse pas le train de devant : il le suit */
      for(k=0;k<s.tr.length;k++){var q=s.tr[k];if(q!==t&&q.u>t.u-.0001&&q.h[0]===t.h[0]&&q.h[Math.min(q.h.length,t.h.length)-1]===t.h[Math.min(q.h.length,t.h.length)-1]&&t.u>q.u-q.lg-.02&&q.id<t.id)t.u=Math.min(t.u,Math.max(q.u-q.lg-.02,t.u-v*t.v*dt))}
      if(!t.vu&&t.u>.17){t.vu=1;s.bruit('tick')}
      if(t.u>=o.b.u){if(o.b.t==='a'){t.h.push(o.b.c[o.b.sw])}else{var g=o.b;s.tr.splice(i,1);if(g.col===t.c){s.pts++;g.ok=.7;s.bruit('gare')}else{s.err++;g.ko=.8;if(s.r.vies)s.vies--;s.dit('Mauvaise gare !','#ff7a5c');s.bruit('rate');s.sec(6)}}}}
    /* deux gares échangent leurs couleurs, quand aucun train n'est dans la dernière ligne droite */
    if(s.r.chg&&s.ga.length>2){if(!s.ch){if((s.tc-=dt)<=0){var l=U.mel(s.rd,s.ga);s.ch={a:l[0],b:l[1],t:2.6}}}else if((s.ch.t-=dt)<=0){var c=s.ch;/* seulement quand aucun train de ces deux couleurs n'est engagé */if(!s.tr.some(function(t){var b=s.vo[t.h[t.h.length-1]].b;return b===c.a||b===c.b||(t.c===c.a.col||t.c===c.b.col)&&(s.r.deux||t.u>s.ai[0].u-.03)})){var z=c.a.col;c.a.col=c.b.col;c.b.col=z;s.ch=null;s.tc=9;s.bruit('bonus')}}}}
  /* le robot s'occupe du premier train de chaque aiguillage ; e = la part de trains qu'il oublie */
  function robot(s,dt){var b=s.bot;b.t=(b.t||0)-dt;if(b.t>0)return;b.t=b.p*(.6+Math.random()*.8);var l=s.tr.filter(function(t){return t.vu}).sort(function(a,b){return b.u-a.u}),fait={};
    for(var i=0;i<l.length;i++){var t=l[i];if(t.ou==null)t.ou=Math.random()<b.e;if(t.ou)continue;var g=gareDe(s,t.c),c=g&&chemin(s,t.h[t.h.length-1],g);if(!c||!c.length)continue;var o=c[0][0];if(fait[o.i])continue;fait[o.i]=1;if(o.sw!==c[0][1]&&!pris(s,o)){tourne(s,o);return}}
    /* les aiguillages d'après, si personne n'est devant */
    for(i=0;i<l.length;i++){if(l[i].ou)continue;c=chemin(s,l[i].h[l[i].h.length-1],gareDe(s,l[i].c));if(c)for(var k=1;k<c.length;k++){o=c[k][0];if(fait[o.i])continue;fait[o.i]=1;if(o.sw!==c[k][1]&&!pris(s,o)){tourne(s,o);return}}}}

  /* ---------- dessin ---------- */
  function vue(R){var m=R.v?80:86;return {R:R,p:function(u,v){return R.v?[R.x+8+v*(R.w-16),R.y+u*(R.h-m)]:[R.x+u*(R.w-m),R.y+8+v*(R.h-16)]}}}
  function trace(g,V,o,u0,u1){var i,n=14;g.beginPath();for(i=0;i<=n;i++){var u=u0+(u1-u0)*i/n,p=V.p(u,vAt(o,u));if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])}g.stroke()}
  /* un point du train, d pixels derrière la tête */
  function recule(s,V,t){var k=t.h.length-1,u=t.u,pt=[],p=V.p(u,vAt(s.vo[t.h[k]],u)),d=0;pt.push([p[0],p[1],0]);while(d<190&&u>-.3){u-=.006;while(k>0&&u<s.vo[t.h[k]].a.u)k--;var q=V.p(u,vAt(s.vo[t.h[k]],u));d+=Math.hypot(q[0]-p[0],q[1]-p[1]);pt.push([q[0],q[1],d]);p=q}return pt}
  function au(pt,d){for(var i=1;i<pt.length;i++)if(pt[i][2]>=d){var a=pt[i-1],b=pt[i],k=(d-a[2])/((b[2]-a[2])||1);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}return pt[pt.length-1]}
  function arbre(g,x,y,z,c){circ(g,x+z*.12,y+z*.18,z,'rgba(20,18,16,.18)');circ(g,x,y,z,Q.nuance(c,-.28));circ(g,x-z*.22,y-z*.25,z*.6,Q.nuance(c,-.12))}
  function decor(s,V,R){var k=[R.x,R.y,R.w,R.h].join();if(s.deco&&s.deco.k===k)return s.deco.l;var l=[],h=T.hasard(s.r.g*7+s.nb),i,j,n=Math.round(R.w*R.h/9000),P=[];s.vo.forEach(function(o){for(j=0;j<=16;j++){var u=o.a.u+(o.b.u-o.a.u)*j/16;P.push(V.p(u,vAt(o,u)))}});s.ga.forEach(function(q){P.push(V.p(1.08,q.v));P.push(V.p(1,q.v))});
    for(i=0;i<n*4&&l.length<n;i++){var x=R.x+h()*R.w,y=R.y+h()*R.h,z=9+h()*11;if(P.every(function(p){return Math.hypot(p[0]-x,p[1]-y)>z+(R.v?34:40)})&&l.every(function(q){return Math.hypot(q[0]-x,q[1]-y)>(z+q[2])*.8}))l.push([x,y,z])}s.deco={k:k,l:l};return l}
  function peint(g,s,R,p,nu){var V=vue(R),c=p.c,i,pet=R.w<420||R.h<420&&R.v,ec=pet?.8:R.v?.92:1;g.save();g.beginPath();g.rect(R.x,R.y,R.w,R.h);g.clip();g.fillStyle=Q.nuance(c,s.r.nuit?-.45:.16);g.fillRect(R.x,R.y,R.w,R.h);
    g.fillStyle='rgba(255,255,255,.045)';for(i=0;i<8;i++)g.fillRect(R.v?R.x:R.x+R.w*i/8,R.v?R.y+R.h*i/8:R.y,R.v?R.w:R.w/16,R.v?R.h/16:R.h);
    decor(s,V,R).forEach(function(q){arbre(g,q[0],q[1],q[2],s.r.nuit?"#3f5a4a":c)});
    /* le ballast, les traverses, les rails */
    g.lineCap='round';g.lineJoin='round';g.strokeStyle=s.r.nuit?'#8b8169':'#cdbd9c';g.lineWidth=30*ec;s.vo.forEach(function(o){trace(g,V,o,o.a.u,o.b.u)});
    s.vo.forEach(function(o){var on=o.a.t!=='a'||s.vo[o.a.c[o.a.sw]]===o;g.strokeStyle=on?'#6d5234':'rgba(109,82,52,.38)';g.lineWidth=4*ec;var L=0,a=null,u;for(u=o.a.u;u<=o.b.u;u+=.004){var q=V.p(u,vAt(o,u));if(a){L+=Math.hypot(q[0]-a[0],q[1]-a[1]);if(L>13*ec){L=0;var dx=q[0]-a[0],dy=q[1]-a[1],d=Math.hypot(dx,dy)||1,z=11*ec;g.beginPath();g.moveTo(q[0]-dy/d*z,q[1]+dx/d*z);g.lineTo(q[0]+dy/d*z,q[1]-dx/d*z);g.stroke()}}a=q}});
    [0,1].forEach(function(ph){s.vo.forEach(function(o){var on=o.a.t!=='a'||s.vo[o.a.c[o.a.sw]]===o;if(on!==!!ph)return;[-1,1].forEach(function(k){g.strokeStyle=on?'#2a2622':'rgba(42,38,34,.32)';g.lineWidth=3*ec;g.beginPath();var a=null;for(var j=0;j<=18;j++){var u=o.a.u+(o.b.u-o.a.u)*j/18,q=V.p(u,vAt(o,u)),w=V.p(u+.004,vAt(o,u+.004)),dx=w[0]-q[0],dy=w[1]-q[1],d=Math.hypot(dx,dy)||1,X=q[0]-dy/d*6*ec*k,Y=q[1]+dx/d*6*ec*k;if(j)g.lineTo(X,Y);else g.moveTo(X,Y)}g.stroke()})})});
    if(s.r.nuit)s.en.forEach(function(e){var q=V.p(.17,vAt(s.vo[e.v],.17));var x=q[0]+(R.v?30*ec:0),y=q[1]-(R.v?0:32*ec);box(g,x-11,y-18,22,36,7,'#141210');circ(g,x,y-8,6,'#f3c623');circ(g,x,y+8,6,'#2fae63')});
    s.ga.forEach(function(q){gare(g,s,V,q,R,ec,p)});
    s.tr.slice().sort(function(a,b){return a.u-b.u}).forEach(function(t){train(g,s,V,t,ec,p)});
    if(s.r.tun)tunnel(g,V,R,c);
    s.ai.forEach(function(o){aig(g,s,V,o,ec,p,R,nu)});g.restore()}
  
  function tunnel(g,V,R,c){var a=V.p(.44,0),b=V.p(.6,1);var x=a[0],y=a[1],w=b[0]-a[0],h=b[1]-a[1];if(R.v){x=R.x-10;w=R.w+20}else{y=R.y-10;h=R.h+20}box(g,x-6,y-6,w+12,h+12,16,'#3a342c');box(g,x,y,w,h,12,'#8d857a');g.fillStyle='#7a7368';for(var i=0;i<14;i++){var k=i/14,X=x+(i*37%Math.max(30,w-30)),Y=y+k*h;U.rr(g,X,Y+6,26,14,5);g.fill()}
    g.fillStyle='#f1ece2';g.beginPath();if(R.v)for(i=0;i<9;i++){g.moveTo(x+w*(i+.1)/9,y);g.lineTo(x+w*(i+.5)/9,y+16);g.lineTo(x+w*(i+.9)/9,y)}g.fill()}
  function gare(g,s,V,q,R,ec,p){var P=V.p(1,q.v),c=COL[q.col],z=Math.min(62,(R.v?R.w:R.h)/s.nb-14),x=P[0]+(R.v?0:42),y=P[1]+(R.v?40:0),cl0=s.ch&&(s.ch.a===q||s.ch.b===q)&&Math.sin(p.h*14)>0,k=q.ok>0?Math.sin(q.ok/.7*3.14)*.12:0,w=R.v?z:70,h=R.v?64:z;if(q.ko>0)x+=Math.sin(q.ko*50)*5;if(cl0)c=COL[(s.ch.a===q?s.ch.b:s.ch.a).col];
    g.save();g.translate(x,y);g.scale(1+k,1+k);box(g,-w/2-4,-h/2-4+4,w+8,h+8,11,'rgba(20,18,16,.35)');box(g,-w/2-4,-h/2-4,w+8,h+8,11,q.ko>0?CO.R:'#141210');box(g,-w/2,-h/2,w,h,8,c);g.fillStyle='rgba(20,18,16,.22)';g.fillRect(-w/2,-h/2,w,h*.2);for(var i=0;i<4;i++){g.fillStyle=i%2?'rgba(255,255,255,.4)':'rgba(20,18,16,.18)';g.fillRect(-w/2+i*w/4,-h/2+h*.2,w/4,5)}
    circ(g,0,h*.12,Math.min(w,h)*.27,'#f1ece2');big(g,LET[q.col],0,h*.12,Math.min(w,h)*.42,'#141210');g.restore();
    if(q.ok>0){Q.etoile(g,x+(R.v?0:-52),y+(R.v?-52:0)-(1-q.ok/.7)*16,14,CO.Y)}}
  function train(g,s,V,t,ec,p){var pt=recule(s,V,t),W=17*ec,c=t.vu?COL[t.c]:'#8d857a',i,L=34*ec,gap=5*ec;
    for(i=t.w;i>=0;i--){var d0=i*(L+gap),a=au(pt,d0+2),b=au(pt,d0+L),an=Math.atan2(a[1]-b[1],a[0]-b[0]);g.save();g.translate((a[0]+b[0])/2,(a[1]+b[1])/2);g.rotate(an);box(g,-L/2,-W/2-1+4,L,W+4,6,'rgba(20,18,16,.3)');box(g,-L/2-1.5,-W/2-3.5,L+3,W+7,i?5:8,'#141210');box(g,-L/2+1,-W/2-1,L-2,W+2,i?3:6,c);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(-L/2+3,-W/2,L-6,3);
      if(!i){box(g,L/2-13*ec,-W/2+1,8*ec,W-2,2,'#dff3ff');if(t.x){g.fillStyle='#fff';g.beginPath();g.moveTo(-L/2+3,-W/2+3);g.lineTo(2,0);g.lineTo(-L/2+3,W/2-3);g.fill()}circ(g,L/2-1,-W/2+3,2.6,'#fff6c8');circ(g,L/2-1,W/2-3,2.6,'#fff6c8')}else{g.fillStyle='rgba(20,18,16,.25)';g.fillRect(-L/2+6,-1.5,L-12,3)}g.restore()}
    var q=au(pt,L*.55+(t.w?L*.7:0));circ(g,q[0],q[1],10*ec,'#f1ece2');lab(g,t.vu?LET[t.c]:'?',q[0],q[1]+1,14*ec,'#141210')}
  function aig(g,s,V,o,ec,p,R,nu){var P=V.p(o.u,o.v),r=(s.nb>5&&R.v?20:R.h<460&&s.nb>5?21:25)*Math.max(.86,ec),b=pris(s,o),e=1+Math.sin(cl(o.an)*3.14)*.14;if(o.no>0)P=[P[0]+Math.sin(o.no*60)*4,P[1]];var on=s.vise===o.i&&!s.bot||s.kb&&s.k===o.i;
    circ(g,P[0],P[1]+3,r*e+3,'rgba(20,18,16,.35)');circ(g,P[0],P[1],r*e+3,on?'#fff':'#141210');circ(g,P[0],P[1],r*e-1,b?'#b9b0a0':o.auto?'#f3c623':'#f1ece2');
    if(o.auto){g.strokeStyle='#e2361b';g.lineWidth=5;g.beginPath();g.arc(P[0],P[1],r+1,-1.57,-1.57+6.283*cl(o.ta/o.auto));g.stroke();g.fillStyle='#141210';for(var i=0;i<8;i++){var z=i*Math.PI/4+p.h*.8;circ(g,P[0]+Math.cos(z)*(r+6),P[1]+Math.sin(z)*(r+6),3.4,'#141210')}}
    var f=s.vo[o.c[o.sw]],w=V.p(o.u+.07,vAt(f,o.u+.07)),an=Math.atan2(w[1]-P[1],w[0]-P[0]),old=s.vo[o.c[o.sw^1]],w2=V.p(o.u+.07,vAt(old,o.u+.07)),a2=Math.atan2(w2[1]-P[1],w2[0]-P[0]);an=a2+(an-a2)*U.eo(o.an);
    g.save();g.translate(P[0],P[1]);g.rotate(an);g.strokeStyle='#141210';g.lineWidth=5.5*Math.max(.8,ec);g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-r*.5,0);g.lineTo(r*.48,0);g.moveTo(r*.08,-r*.4);g.lineTo(r*.5,0);g.lineTo(r*.08,r*.4);g.stroke();g.restore();
    if(!nu&&!s.bot&&!Q.tactile()){var kx=P[0]-r*.95,ky=P[1]-r*.95;circ(g,kx,ky,10,'#141210');lab(g,touche1(o.i,s,p),kx,ky+1,13,'#fff')}}
  function touche1(i,s,p){return p.duo&&s.i===1?[8,9,0][i]!=null?[8,9,0][i]:'':i+1}

  /* ---------- niveaux ---------- */
  var niveau=M.niveaux({mondes:WO,niveau:function(L){var w=L.w,i=L.i,d=L.d,r=Object.assign({},WO[w].r||FIN[(i%12)%FIN.length]),k;if(w>1&&WO[w].r&&L.k%4===3)Object.assign(r,WO[1+(i*5+w)%(w-1)].r);r.g=i*61+5;
    r.ga=w===0?2+Math.floor(L.k/3):Math.min(7,3+Math.floor((w+L.k*.55)/2.6));if(r.deux)r.ga=Math.max(4,r.ga);r.v=.105+d*.075;r.iv=3.3-d*1.55;if(r.long)r.iv+=.5;if(r.exp)r.iv+=.45;if(r.monte){r.v*=.85;r.iv*=1.1}
    if(L.boss){delete r.monte;r.ga=Math.min(6,r.ga);r.tmax=50+L.z*10;r.iv=Math.max(1.9,r.iv*.85);L.r=r;L.regle='Livre plus de trains que le robot';L.but='Livre plus de trains que le robot en '+Q.duree(r.tmax);L.bot={p:.28,e:.3-d*.2-L.z*.03};L.e=['Gagne le duel','Gagne avec 2 trains d\'avance','Gagne avec 4 trains d\'avance'];return}
    r.but=r.n=8+Math.round(L.k*.8+d*12);r.vies=3;L.r=r;k=cleR(r);L.n=NOM[k];L.regle=REG[k];L.but='Livre '+r.but+' trains';L.e=['3 trains perdus et c\'est fini','Perds un seul train','Ne perds aucun train']}});
  function etoiles(p){var L=p.L,s=p.to[0];if(L.boss)return p.av>=4?3:p.av>=2?2:1;return 3-Math.min(2,s.err||0)}

  var TA=[{ga:4,v:.11,iv:3.1},{ga:5,v:.13,iv:2.6},{ga:6,v:.15,iv:2.2},{ga:7,v:.165,iv:1.9}];
  function chrono(x,cle,c,t,regle){return {t:t,c:c,cle:cle,regle:regle,v:15,r:function(){return Object.assign({vies:3,grand:14},x)}}}
  function ic(h){return M.svg(h)}
  var ICL=ic('<path d="M1 21h30v3H1z"/><path d="M4 25h3v3H4zm7 0h3v3h-3zm7 0h3v3h-3zm7 0h3v3h-3z"/><g class="l" style="--i:0"><path d="M3 7a3 3 0 0 1 3-3h15c4 0 8 6 8 11v3a1.500 1.500 0 0 1-1.500 1.500h-23A1.500 1.500 0 0 1 3 18z"/></g><rect class="n" x="7" y="8" width="5" height="5"/><rect class="n" x="15" y="8" width="5" height="5"/>');
  function sv(x){return M.SV+'<path d="M2 17h18M20 17C34 17 34 6 48 6M20 17c14 0 14 11 28 11" fill="none" stroke="currentColor" stroke-width="3"/>'+x+'</svg>'}
  var VOIT='<rect class="a" x="4" y="12" width="13" height="10" rx="3"/><rect class="b" x="48" y="0" width="14" height="13" rx="3"/><rect class="c" x="48" y="21" width="14" height="13" rx="3"/>';
  A=M.jeu({id:'mjaiguillage',nom:'Aiguillage',px:'ai',dif:DIF,pm:12,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,u:['train','trains'],avance:200,avanceN:120,egal:1,nduo:1,
    neuf:neuf,pas:pas,peint:peint,robot:robot,humain:{p:.12,e:0},regles:function(di){return Object.assign({},TA[di])},etoiles:etoiles,perdu:function(){return '3 trains dans la mauvaise gare'},
    demo:function(w){return Object.assign({ga:6,v:.13,iv:1.9},WO[w].r||FIN[0],{monte:0})},
    cartes:[{k:'libre',n:'Sans fin',d:'De plus en plus de gares, 3 erreurs au plus',ico:ICL},{k:'chrono',n:'90 secondes',d:'Un maximum de trains',ico:M.CHR},{k:'bot',n:'Contre le robot',d:'Les mêmes trains, une minute',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son réseau',ico:Q.ICO.duo}],
    minis:[{k:'tunnel',n:'Le tunnel',d:'Retiens les trains cachés'},{k:'nuit',n:'De nuit',d:'La couleur n\'apparaît qu\'au signal'},{k:'express',n:'Express',d:'Des trains deux fois plus rapides'},{k:'change',n:'Gares qui changent',d:'Les gares échangent leurs couleurs'}],
    modes:{libre:chrono({},'solo',null,'Sans fin','Livre le plus de trains possible, 3 erreurs et c\'est fini'),chrono:{t:'90 secondes',cle:'chrono',regle:'Livre un maximum de trains en 90 secondes',v:15,r:function(di){return {tmax:90,iv:TA[di].iv*.7,v:TA[di].v*1.15}}},
      bot:{regle:'Livre plus de trains que le robot en une minute',r:function(di){return {tmax:60,ga:Math.min(6,TA[di].ga)}},bot:function(di){return {p:.25,e:[.34,.2,.12,.06][di]}}},duo:{regle:'Les mêmes trains pour les deux, une minute',r:function(){return {tmax:60,ga:4}}},
      tunnel:chrono({tun:1},'tunnel','#5b6270','Le tunnel','Retiens quels trains sont cachés. 3 erreurs et c\'est fini'),nuit:chrono({nuit:1},'nuit','#3a3472','De nuit','La couleur apparaît au signal. 3 erreurs et c\'est fini'),express:chrono({exp:1,mou:1},'express','#8a5a3c','Express','Les trains express foncent. 3 erreurs et c\'est fini'),change:chrono({chg:1},'change','#7a3fb0','Gares qui changent','Les gares échangent leurs couleurs. 3 erreurs et c\'est fini')},
    bilanS:function(s){return [[s.err,s.err>1?'erreurs':'erreur'],[s.nb,'gares']]},coins:function(s){return Math.floor(s.pts/3)},
    stats:function(p){var s=p.to[0];return p.L.boss?[[s.pts+' – '+p.to[1].pts,'trains livrés'],[s.err,s.err>1?'erreurs':'erreur']]:[[s.pts,'trains livrés'],[s.err,s.err>1?'erreurs':'erreur']]},rate:function(p){return p.L.boss?'Le robot a livré plus de trains':'Regarde la lettre et la couleur du train, puis prépare la voie'},
    touches:function(p){return p.duo?'Chacun son réseau : clic ou doigt sur les aiguillages · joueur 1 : <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> · joueur 2 : <kbd>8</kbd> <kbd>9</kbd> <kbd>0</kbd>':'Clic ou doigt sur un aiguillage · clavier : son numéro, ou les flèches et <kbd>Espace</kbd>'},
    souris:function(s,t,x,y,R){var V=vue(R),b=null,bd=R.v?48:52;s.ai.forEach(function(o){var P=V.p(o.u,o.v),d=Math.hypot(P[0]-x,P[1]-y);if(d<bd){bd=d;b=o}});s.vise=b?b.i:-1;if(t==='down'&&b){s.kb=0;tourne(s,b)}if(t==='down'&&Q.tactile())s.vise=-1},
    touche:function(s,a){var m=/^n(\d+)$/.exec(a),n=s.ai.length;if(m){var o=s.ai[+m[1]-1];if(o)tourne(s,o);return}s.kb=1;if(a==='ok'){if(s.ai[s.k||0])tourne(s,s.ai[s.k||0]);return}s.k=((s.k||0)+(a==='l'||a==='u'?-1:1)+n)%n},
    regle:'<p>Les trains arrivent d\'un côté, les gares sont de l\'autre. Touche un aiguillage pour changer la voie, et envoie chaque train dans la gare de sa couleur (et de sa lettre).</p><p>Occupe-toi d\'abord du train le plus avancé, puis prépare la voie du suivant. Un aiguillage ne tourne pas quand un train passe dessus.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Aiguillage. On joue de 2 à 8, avec les mêmes trains pour tous.</p>',
    salon:{titre:'Aiguillage entre potes',modes:{normal:['Classique','90 secondes, le plus de trains livrés gagne',sv(VOIT)],nuit:['De nuit','90 secondes, la couleur apparaît au signal',sv(VOIT.replace('class="a"','class="e" fill="#8d857a"'))],express:['Express','90 secondes, et des trains très rapides',sv(VOIT.replace('class="a"','class="a d"'))],change:['Gares qui changent','90 secondes, les gares échangent leurs couleurs',sv(VOIT.replace('class="b"','class="b e"').replace('class="c"','class="c e"'))]},reg:{m:'normal',N:3,d:0}},
    salonR:function(R){return {regle:R.m==='nuit'?REG.nuit:R.m==='express'?REG.exp:R.m==='change'?REG.chg:'Livre plus de trains que les autres en 90 secondes',r:Object.assign({tmax:90,iv:TA[R.d].iv*.8},R.m==='nuit'?{nuit:1}:R.m==='express'?{exp:1}:R.m==='change'?{chg:1}:null)}}});
  PP.mjaiguillage.tourne=tourne;PP.mjaiguillage.vue=vue;
})();

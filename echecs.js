/* Pixel Pause — Échecs (refait le 31/12/2026, dans notre propre code). Les règles et le robot : echecs-moteur.js ; déroulé, menu,
   casse-têtes et salon : plateaux.js. Un réglage r : v (la règle, voir le moteur), co (6 = petit échiquier), mel (pièces mélangées),
   sans (pièces en moins), sec (secondes par coup), pos (position de départ), prem (2 = le joueur 1 a les noirs). */
(function(){
  'use strict';
  var E=PP_ECHECS,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,box=U.box,circ=U.circ,lab=U.lab,big=U.big,cl=U.cl,net=PP.net,INV=false;
  var B='#f6efe0',N='#2b2622',COL=[B,N],CLAIR=[1,0],SV=PP_PLATEAU.SV;

  /* ---------- les pièces, dessinées sur un carré de 45 ---------- */
  var DP=['','M22.500 8a6.300 6.300 0 0 1 4 11.200l3 .3v3.300h-2.700c.2 5.200 1.500 8.700 4.700 11.700h-18c3.200-3 4.500-6.500 4.700-11.700h-2.700v-3.300l3-.3A6.300 6.300 0 0 1 22.500 8z',
    'M13.500 34.500c-.5-7.500 7.500-9.500 8-14.500-3 .8-4.500 2.200-6.500 4.200-2 1.900-5.500.6-5.700-2.200-.2-2.300 1.700-3.800 2.600-6 1.500-3.700 3.600-6.500 7.100-8.200L20 3.500l4.300 3.700C31.500 7.900 36 13.900 36 22c0 5-1.700 8-1.700 12.500z',
    'M22.500 3.300a2.500 2.500 0 0 1 1.900 4.100c4 3.200 6.100 6.300 6.100 9.600 0 2.500-1.600 4.300-4 5.200l2.500.3v3.200h-3c.4 3.600 1.500 6.300 4.500 8.800h-16c3-2.500 4.100-5.200 4.500-8.800h-3v-3.200l2.500-.3c-2.400-.9-4-2.700-4-5.200 0-3.300 2.100-6.400 6.100-9.600a2.500 2.500 0 0 1 1.900-4.100z',
    'M11 7h5.500v3.500h3.300V7h5.400v3.500h3.300V7H34v9.500l-3.200 3 1.700 15h-20l1.700-15-3.200-3z',
    'M7.500 9.500a2.600 2.600 0 0 1 2.100 4.200l6 8 .8-11.700a2.600 2.600 0 1 1 3.400-.3l2.700 10.300 2.700-10.300a2.600 2.600 0 1 1 3.400.3l.8 11.700 6-8a2.600 2.600 0 1 1 2.500 1L33 34.500H12L7.100 14.700a2.600 2.600 0 0 1 .4-5.200z',
    'M20.700 2.500h3.600v3.300h3.300v3.500h-3.300v3.400c1.400.6 2.300 1.900 2.300 3.500 1.600-1.200 3.600-1.900 5.700-1.700 4.200.4 6.700 3.900 6.200 7.900-.5 4.500-4.700 7.300-5.300 12.100H11.800C11.200 29.700 7 26.900 6.500 22.400 6 18.400 8.500 14.900 12.700 14.500c2.100-.2 4.100.5 5.700 1.700 0-1.600.9-2.900 2.300-3.500V9.300h-3.300V5.800h3.300z'],P2=null,BA='M10.500 35.500h24a2.500 2.500 0 0 1 2.500 2.500v3.500H8V38a2.500 2.500 0 0 1 2.500-2.500z';
  /* t = 1 à 6 ; c = 1 clair, 0 sombre ; (x, y) = milieu de la case */
  function piece(g,t,c,x,y,cs){if(!P2){P2=DP.map(function(d){return new Path2D(d+BA)})}var k=cs/47;g.save();g.translate(x-22.5*k,y-22.8*k);g.scale(k,k);g.lineJoin='round';
    g.strokeStyle=c?'#1b1815':'#f6efe0';g.lineWidth=c?3.4:2.6;g.stroke(P2[t]);if(!c){g.strokeStyle='#14110f';g.lineWidth=1.2;g.stroke(P2[t])}g.fillStyle=c?B:N;g.fill(P2[t]);
    /* une ombre à droite, un trait au pied et le détail de la pièce */
    g.save();g.clip(P2[t]);g.fillStyle=c?'rgba(122,84,34,.2)':'rgba(255,255,255,.09)';g.fillRect(c?25.500:8,0,c?20:9.500,45);g.restore();
    var l=c?'#1b1815':'#d9cfbd';g.strokeStyle=l;g.lineWidth=1.700;g.lineCap='round';g.beginPath();g.moveTo(13,35.500);g.lineTo(32,35.500);
    if(t===2){g.moveTo(28,12);g.quadraticCurveTo(32,17,31.500,24)}if(t===3){g.moveTo(22.500,12);g.lineTo(22.500,18);g.moveTo(19.700,15);g.lineTo(25.300,15)}if(t===4){g.moveTo(14.500,19.500);g.lineTo(30.500,19.500)}if(t===5){g.moveTo(13,29.500);g.quadraticCurveTo(22.500,26.500,32,29.500)}if(t===6){g.moveTo(22.500,19);g.lineTo(22.500,31);g.moveTo(12.500,30.500);g.quadraticCurveTo(22.500,27.500,32.500,30.500)}
    g.stroke();if(t===2)circ(g,19.500,13,1.500,l);g.restore()}
  function clair(p){return p>0!==INV?1:0}
  function regleCoul(P){INV=!!P.inv;COL[0]=INV?N:B;COL[1]=INV?B:N;CLAIR[0]=INV?0:1;CLAIR[1]=INV?1:0}
  function pion(g,p,x,y,r){circ(g,x,y,r*1.2,(p===1)!==INV?'#8f6a42':'#e6d3ae');piece(g,p===1?6:5,(p===1)!==INV?1:0,x,y-r*.04,r*2.05)}

  /* ---------- le plateau ---------- */
  function place(P,W,H,nu,s){var L=PP_PLATEAU.cadre(P.co,P.li,W,H,nu);L.fl=!!(s&&s.salon&&!s.course&&s.j[1]&&s.j[1].id===net.me.id);if(s)s.fl=L.fl;return L}
  function xy(P,L,c){var x=c%P.co,y=(c-x)/P.co;if(L.fl){x=P.co-1-x;y=P.li-1-y}return [L.x+(x+.5)*L.cs,L.y+(y+.5)*L.cs]}
  function ou(P,L,x,y){var c=Math.floor((x-L.x)/L.cs),r=Math.floor((y-L.y)/L.cs);if(c<0||r<0||c>=P.co||r>=P.li)return -1;return L.fl?(P.li-1-r)*P.co+P.co-1-c:r*P.co+c}
  /* les quatre pièces proposées quand un pion arrive au bout */
  function choix(P,L,s){var a=xy(P,L,s.prom.l[0]>>6&63),n=s.prom.l.length,w=L.cs*1.15,x=Math.max(L.x,Math.min(L.x+L.w-w*n,a[0]-w*n/2)),y=a[1]<L.y+L.h/2?a[1]+L.cs*.6:a[1]-L.cs*.6-w;return s.prom.l.map(function(m,i){return {m:m,x:x+i*w,y:y,w:w}})}
  function mienne(P,c){return P.b[c]*(P.tour===1?1:-1)>0}
  function vers(P,de,a){return E.coups(P).filter(function(m){return (m&63)===de&&(m>>6&63)===a})}
  function essai(P,s,c,clic){
    if(mienne(P,c)){if(!clic)return -1;s.sel=s.sel===c?-1:c;return -2}
    if(!(s.sel>=0))return -1;var l=vers(P,s.sel,c);if(!l.length)return clic?s.sel+c*64:-1;if(l.length>1&&clic){s.prom={l:l,i:0};return -2}return l[0]}
  function vise(P,L,x,y,s,clic){if(s.prom){if(!clic)return -1;var q=choix(P,L,s).filter(function(z){return x>=z.x&&x<z.x+z.w&&y>=z.y&&y<z.y+z.w})[0];s.prom=null;if(q)return q.m;s.sel=-1;return -2}
    var c=ou(P,L,x,y);if(clic)s.cur=c;s.hov=c;return c<0?-1:essai(P,s,c,clic)}
  function clavier(P,s,clic){if(s.cur<0||s.cur==null)s.cur=P.b.length-Math.ceil(P.co*1.5);if(s.prom){if(!clic)return -1;var m=s.prom.l[s.prom.i];s.prom=null;return m}return essai(P,s,s.cur,clic)}
  function touche(P,s,dx,dy){if(s.prom){s.prom.i=(s.prom.i+dx+4)%4;return}if(s.fl){dx=-dx;dy=-dy}if(!(s.cur>=0)){s.cur=P.b.length-Math.ceil(P.co*1.5);return}var x=Math.max(0,Math.min(P.co-1,s.cur%P.co+dx)),y=Math.max(0,Math.min(P.li-1,Math.floor(s.cur/P.co)+dy));s.cur=y*P.co+x}
  function dessine(g,P,L,o){regleCoul(P);var cs=L.cs,s=o.s||{},ev=o.ev,i,q,c,k,nb=P.b.length,sel=o.mien?s.sel:-1,der=ev?ev.m:o.der;
    if(!o.nu&&s.mot==='duel')prises(g,P,L,s);
    box(g,L.x-12,L.y-6,L.w+24,L.h+22,14,'rgba(0,0,0,.22)');box(g,L.x-12,L.y-12,L.w+24,L.h+24,14,'#3b2a1c');
    for(i=0;i<nb;i++){q=xy(P,L,i);c=(i%P.co+Math.floor(i/P.co))%2;g.fillStyle=c?'#b07f50':'#ecd9b4';g.fillRect(q[0]-cs/2,q[1]-cs/2,cs+.5,cs+.5)}
    if(P.v==='colline')[27,28,35,36].forEach(function(c){q=xy(P,L,c);g.fillStyle='rgba(224,168,0,.5)';g.fillRect(q[0]-cs/2,q[1]-cs/2,cs,cs);if(!P.b[c])Q.etoile(g,q[0],q[1],cs*.2,'rgba(255,255,255,.75)')});
    function teinte(c,t){q=xy(P,L,c);g.fillStyle=t;g.fillRect(q[0]-cs/2,q[1]-cs/2,cs+.5,cs+.5)}
    if(der>=0){teinte(der&63,'rgba(240,196,40,.4)');teinte(der>>6&63,'rgba(240,196,40,.58)')}
    if(sel>=0)teinte(sel,'rgba(60,150,90,.75)');
    if(o.indice>=0){var pu=.55+.25*Math.sin(o.t*5);teinte(o.indice&63,'rgba(47,127,224,'+pu+')');teinte(o.indice>>6&63,'rgba(47,127,224,'+pu+')')}
    var ech=!ev&&E.echec(P,P.tour)?P.k[P.tour-1]:-1;if(ech>=0){q=xy(P,L,ech);var gr=g.createRadialGradient(q[0],q[1],cs*.1,q[0],q[1],cs*.7);gr.addColorStop(0,'rgba(226,54,27,.95)');gr.addColorStop(1,'rgba(226,54,27,.1)');g.fillStyle=gr;g.fillRect(q[0]-cs/2,q[1]-cs/2,cs,cs)}
    if(o.mien&&s.hov>=0&&!o.kb&&mienne(P,s.hov)&&s.hov!==sel)teinte(s.hov,'rgba(255,255,255,.35)');
    /* les pièces ; celle qui bouge glisse par-dessus les autres */
    var k1=ev?U.eo(cl(o.k*1.25)):1,cache={};if(ev){cache[ev.a]=1;if(ev.t>=0)cache[ev.a+(ev.a>ev.de?-1:1)]=1;
      if(ev.q&&k1<.8){q=xy(P,L,ev.c);piece(g,Math.abs(ev.q),clair(ev.q),q[0],q[1],cs*.94)}if(ev.x&&o.k<.7)ev.x.forEach(function(z){if(z[0]!==ev.a){q=xy(P,L,z[0]);piece(g,Math.abs(z[1]),clair(z[1]),q[0],q[1],cs*.94)}})}
    var rt=o.rate&&o.rate.m;for(i=0;i<nb;i++){var p=P.b[i];if(!p||cache[i]||o.rate&&i===(rt&63))continue;q=xy(P,L,i);var dy=0;if(o.fin&&o.fin.w&&o.tf>=0&&p*(o.fin.w===1?1:-1)>0){k=cl(o.tf*2-(i%P.co)*.07);dy=Math.sin(k*Math.PI)*cs*.2}
      if(P.fin&&P.fin.w&&Math.abs(p)===6&&p*(P.fin.w===1?1:-1)<0&&o.tf>=0&&P.k[2-P.fin.w]>=0){g.save();g.translate(q[0],q[1]);g.rotate(U.eo(cl(o.tf*2))*1.45);piece(g,6,clair(p),0,0,cs*.94);g.restore()}else piece(g,Math.abs(p),clair(p),q[0],q[1]-dy-(i===sel?cs*.06:0),cs*(i===sel?1.02:.94))}
    function glisse(de,a,p,k){var u=xy(P,L,de),v=xy(P,L,a);piece(g,Math.abs(p),clair(p),u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k-(Math.abs(p)===2?Math.sin(k*Math.PI)*cs*.35:0),cs*.98)}
    if(ev){if(ev.t>=0)glisse(ev.t,ev.a+(ev.a>ev.de?-1:1),ev.p===1?4:-4,k1);if(!ev.x||o.k<.6)glisse(ev.de,ev.a,k1>.9&&P.b[ev.a]?P.b[ev.a]:ev.pc,k1);
      if(ev.x&&o.k>.5){q=xy(P,L,ev.a);var z=(o.k-.5)*2;g.globalAlpha=1-z;circ(g,q[0],q[1],cs*(.4+z*1.3),'#f3802a');circ(g,q[0],q[1],cs*(.25+z*.8),CO.Y);g.globalAlpha=1}}
    if(o.rate){k=Math.sin(cl(o.rate.t/.6)*Math.PI)*.6;glisse(rt&63,rt>>6&63,P.b[rt&63],k)}
    /* où la pièce choisie peut aller */
    if(sel>=0)E.coups(P).forEach(function(m){if((m&63)!==sel||m>>12&&m>>12!==5)return;var a=m>>6&63,u=xy(P,L,a),h=o.vis>=0&&(o.vis>>6&63)===a||o.kb&&s.cur===a;if(P.b[a]||a===P.ep&&Math.abs(P.b[sel])===1)U.ring(g,u[0],u[1],cs*.42,h?'#1f9d5a':'rgba(31,125,70,.8)',cs*.09);else circ(g,u[0],u[1],cs*(h?.2:.14),h?'#1f9d5a':'rgba(31,125,70,.75)')});
    if(o.kb&&s.cur>=0&&!s.prom){q=xy(P,L,s.cur);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(q[0]-cs/2+2,q[1]-cs/2+2,cs-4,cs-4);g.strokeStyle='#1b1815';g.lineWidth=1.5;g.strokeRect(q[0]-cs/2+4.500,q[1]-cs/2+4.500,cs-9,cs-9)}
    if(!o.nu&&s.prom&&o.mien){g.fillStyle='rgba(20,18,16,.45)';g.fillRect(L.x,L.y,L.w,L.h);choix(P,L,s).forEach(function(z,i){box(g,z.x+2,z.y,z.w-4,z.w,10,o.kb&&i===s.prom.i?CO.Y:'#fff');piece(g,z.m>>12,clair(P.tour===1?1:-1),z.x+z.w/2,z.y+z.w/2,cs)})}}
  /* les pièces prises, et l'avance de chacun */
  function prises(g,P,L,s){var v=L.v,i,j,W=v?540:960,w=v?(W-48)/2:Math.min(190,L.x-34),z=[0,0],l=[[],[]];if(!P.pr)return;for(i=0;i<P.b.length;i++){var p=P.b[i];if(p)z[p>0?0:1]+=E.VAL[Math.abs(p)]}for(j=0;j<2;j++)l[j]=P.pr[j].slice().sort(function(a,b){return Math.abs(b)-Math.abs(a)});
    for(j=0;j<2;j++){var x=v?16+j*(w+16):(j?W-(W-L.x-L.w-6)/2-w/2:(L.x-6)/2-w/2),y=v?L.bas+86:360,n=l[j].length,pas=Math.min(v?23:21,(w-20)/(n>8?n/2:n||1)),a=Math.round((z[j]-z[1-j])/100);
      if(P.v==='trois'){for(i=0;i<3;i++)U.big(g,'+',x+w/2+(i-1)*30,y+12,34,i<P.ech[j]?CO.Y:'rgba(255,255,255,.3)');y+=30}
      l[j].forEach(function(p,i){var li=n>8&&i>=n/2?1:0,k=li?i-Math.ceil(n/2):i;piece(g,Math.abs(p),clair(p),x+14+k*pas,y+14+li*27,27)});
      if(a>0&&P.v!=='perd'&&P.v!=='pions')lab(g,'+'+a,n>8?x+w-6:x+22+n*pas,y+(n>8?68:16),17,'#fff',n>8?'right':'left')}}

  /* ---------- une partie ---------- */
  function pose(P,m){var ev=E.pose(P,m);P.pr=P.pr||[[],[]];if(ev.x)ev.x.forEach(function(z){if(z[0]===ev.a)return;P.pr[z[1]>0?1:0].push(z[1])});if(ev.q)P.pr[ev.p-1].push(ev.q);if(P.garde)garde(P);return ev}
  function copie(P){var R=E.copie(P);R.pr=P.pr?[P.pr[0].slice(),P.pr[1].slice()]:null;R.garde=0;return R}
  function neuf(r,g){var P=E.neuf(r,g);P.pr=[[],[]];return P}
  /* la partie contre le robot est gardée si on quitte */
  var CLE='ch-partie';
  function garde(P){PP.text(CLE,P.fin?'':JSON.stringify({d:P.garde-1,p:P.inv?2:1,l:P.l}))}
  function gardee(){try{var o=JSON.parse(PP.text(CLE)||'null');return o&&o.l&&o.l.length>1&&o.d>=0&&o.d<4?o:null}catch(e){return null}}
  function rejoue(r,l){var P=neuf(r,1),i;for(i=0;i<l.length;i++){if(E.coups(P).indexOf(l[i])<0)break;pose(P,l[i])}return P}
  var JEU={bot:{},petit:{co:6},sans:{sans:[-5]},duo:{potes:1},pions:{v:'pions'},trois:{v:'trois'},boum:{v:'boum'},perd:{v:'perd'},eclair:{sec:10},mel:{mel:1},colline:{v:'colline'}},pr=0;
  var NMI={pions:'La guerre des pions',trois:'Trois échecs',boum:'Boum !',perd:'Qui perd gagne',eclair:'Éclair',mel:'Pièces mélangées',colline:'Le roi de la colline'};
  function lance(C,k,X){var A=PP.chess.A,d=A.diff(),D=PP_PLATEAU.DIF[d],o=k==='bot'&&gardee(),M=X.fond(),cle='v-'+k+'-'+D.id;if(o&&o.d!==d)o=null;
    X.part(C,function(){var r=Object.assign({},JEU[k],{prem:o?o.p:pr++%2+1}),s=X.mkDuel(r,[{n:'Toi'},{n:Q.BOT[d],bot:D.f}],{titre:NMI[k]||(k==='petit'?'Petit échiquier':k==='sans'?'Sans sa dame':'Contre '+Q.BOT[d]),c:M.c,libre:1,ann:0,ind:0});if(o){s.P=rejoue(r,o.l);s.tour=s.P.tour;s.regle='Ta partie t\'attendait, elle reprend ici';s.repris=1}if(k==='bot')s.P.garde=d+1;return s},function(s){
      var w=s.P.fin.w,ok=w===1,sec=s.ann||s.ind,v=(C.best(cle)||0)+(ok&&!sec?1:0);if(ok){C.win();if(!sec){C.best(cle,v);C.best('vic',(C.best('vic')||0)+1);Q.gagne([3,6,10,16][d],'victoire à Échecs')}}
      A.ecran(C,!w?'Égalité !':ok?'Tu gagnes !':Q.BOT[d]+' gagne',Q.stats([[v,'victoire'+(v>1?'s':'')+' en '+D.n],[Math.ceil(s.P.coups/2),'coups']])+(ok&&sec?'<small>Avec un indice ou un retour, la victoire ne compte pas</small>':'')+A.liens(),'Rejouer',null,ok)})}
  function btns(s,W,H,L){if(!s.libre||s.r.sec)return [];var v=L.v,w=v?(W-48)/2:Math.min(176,L.x-40),x=v?16:W-(W-L.x-L.w)/2-w/2,l=[['ind','Indice',!!s.live&&s.tour===1&&!s.an],['ann','Annuler',s.P.l.length>1&&s.tour===1&&!s.an]];
    return l.map(function(b,i){return {k:b[0],n:b[1],on:b[2],x:v?16+i*(w+16):x,y:v?H-66:84+i*54,w:w,h:v?54:46}})}
  function bouton(s,k){if(s.an||s.ph!=='jeu'||s.tour!==1)return;s.prom=null;if(k==='ind'){s.ind++;s.indice=E.robot(s.P,1);PP.sfx.play('tick');return}
    var l=s.P.l.slice(0,-1);if(!l.length)return;var g=s.P.garde,q=rejoue(s.r,l);while(l.length&&q.tour!==1){l.pop();q=rejoue(s.r,l)}if(q.tour!==1)return;q.garde=g;s.P=q;s.tour=1;s.ann++;s.der=l.length?l[l.length-1]:-1;s.sel=-1;s.indice=-1;s.ev=null;s.tt=0;Q.son(320,460,.09,.1,'triangle')}

  /* ---------- règles et niveaux ---------- */
  function regleT(r){return (r.pos?'Tu as l\'avantage : fais échec et mat':r.v==='pions'?'Seulement des pions : le premier arrivé au bout gagne':r.v==='colline'?'Amène ton roi sur une étoile du centre, ou fais échec et mat':r.v==='trois'?'Mets le roi en échec trois fois pour gagner':r.v==='boum'?'Une prise fait tout exploser autour : fais sauter le roi':r.v==='perd'?'Perds toutes tes pièces : prendre est obligatoire':r.sans?'Le robot joue sans sa dame, fais échec et mat':r.mel?'Les pièces du fond sont mélangées, fais échec et mat':r.co===6?'Un petit échiquier sans fous, fais échec et mat':'Fais échec et mat au roi')+(r.sec?', en '+r.sec+' secondes':'')}
  function nomT(r){return r.pos?'Finale':r.v==='pions'?'La guerre des pions':r.v==='colline'?'Le roi de la colline':r.v==='trois'?'Trois échecs':r.v==='boum'?'Boum !':r.v==='perd'?'Qui perd gagne':r.sans?'Sans sa dame':r.mel?'Pièces mélangées':r.sec?'Éclair':r.co===6?'Le petit échiquier':'Un match'}
  var MO=[{n:'La cour',c:'#b8690c',s:'foret',t:'Des pions, des mats en un coup et des finales faciles',r:{v:'pions'},k:['a1','a1','a1','a1','a1','a1']},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : un petit échiquier de 6 sur 6',r:{co:6},k:['a1','a1','a1','a2','a1','a2']},
    {n:'La ville',c:'#8a4b2a',s:'ville',t:'Nouveau : le grand jeu, contre un robot sans sa dame',r:{sans:[-5]},k:['a1','a2','a1','a2','a2','a2']},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : le roi de la colline',r:{v:'colline'},k:['a2','a2','a2','a2','a1','a2']},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : trois échecs et c\'est gagné',r:{v:'trois'},k:['a2','a2','b2','a2','a2','b2']},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : 15 secondes par coup',r:{sec:15},k:['b2','a2','b2','b2','a2','b2']},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : les pièces du fond sont mélangées',r:{mel:1},k:['b2','b2','b2','b2','b2','a3']},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : chaque prise explose',r:{v:'boum'},k:['b2','a3','b2','a3','b2','a3']},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : qui perd gagne',r:{v:'perd'},k:['a3','b2','a3','a3','b2','a3']},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Toutes les règles, contre les plus forts',r:null,k:['a3','a3','a3','a3','a3','a3']}];
  var FIN=[{},{v:'trois'},{mel:1},{}];
  /* finales : [position, coups pour 3 étoiles, coups pour 2 étoiles] */
  var FI=[['4k3/8/8/8/8/8/3QQ3/4K3',5,10],['4k3/8/8/8/8/8/R7/R3K3',7,13],['8/8/8/4k3/8/8/4Q3/4K3',10,18],['6k1/5pp1/7p/8/8/8/5PPP/3Q2K1',20,32],['8/8/8/4k3/8/8/4R3/4K3',18,30],['4k3/8/8/8/8/8/3PPP2/4K3',19,28],['6k1/5pp1/7p/8/8/8/5PPP/R5K1',28,40],['4k3/4p3/8/8/8/8/3PPP2/4K3',22,34],['8/p4k2/8/P1P5/8/8/5K2/8',20,32],['8/8/3nk3/8/8/8/3Q4/3K4',20,34],['4k3/ppp5/8/8/8/8/PPP5/1N2K3',28,42],['r2k4/pp3ppp/2n1b3/8/8/2N5/PP2QPPP/R3K3',26,42],['r3k3/2p2p2/8/8/8/8/2P2P2/3QK3',30,46],['r1b1k3/ppp2ppp/2n5/8/8/2N5/PPP2PPP/R1B1K2R',28,44],['4k3/5ppp/8/8/8/8/5PPP/2B1K3',30,45],['2b1k3/2p2ppp/8/8/8/8/2P2PPP/R3K3',32,48],['r3k3/pp3p2/8/8/8/8/PP3P2/R1B1K3',36,52],['8/3k4/3p4/8/3PP3/8/3K4/8',26,40],['r3k2r/pp3ppp/8/8/8/2N5/PP3PPP/R3K2R',40,58],['8/8/4k3/8/8/8/3BB3/4K3',30,45]];
  var SUITE=['k0','m0','k1','f0','k2','d0','k3','m1','k4','f1','k5','d1'],NIV=null;
  function fab(){NIV=[];var vu={};for(var n=0;n<120;n++){var w=Math.floor(n/12),x=SUITE[n%12],z=+x[1],M=MO[w],L={n:n,w:w,c:M.c,rob:Q.ROB[w],d:n/119};
      if(x[0]==='k'){var k=M.k[z],i=vu[k]=(vu[k]==null?-1:vu[k])+1,T=PP_PLATEAU.CT.ch[k];L.t='casse';L.k=k;L.ct=T[i*Math.max(1,Math.floor(T.length/22))%T.length];L.n='Mat en '+k[1]+(k[1]>1?' coups':' coup');L.but='Trouve l\'échec et mat';L.e=['Trouve la solution','Une erreur au plus','Trouve du premier coup']}
      else{L.t='duel';if(x[0]==='f'){var F=FI[(w*2+z)%FI.length];L.r={pos:F[0]};L.p3=F[1];L.p2=F[2];L.f=.3+L.d*.5}
        else{L.r=Object.assign({},M.r||FIN[x[0]==='d'?2+z:z]);L.boss=x[0]==='d'?z+1:0;L.f=.02+L.d*.42+(L.boss?.03+z*.04:0);if(z%2)L.r.prem=2;var u={pions:[16,12],colline:[22,14],trois:[30,20],boum:[20,12],perd:[44,34]}[L.r.v]||(L.r.co===6?[32,22]:L.r.sans?[36,26]:[45,32]);L.p2=u[0];L.p3=u[1]}
        L.n=L.boss?(z?'Grand duel contre ':'Duel contre ')+L.rob:nomT(L.r);L.but=regleT(L.r);L.e=['Gagne la partie','Gagne en '+L.p2+' coups au plus','Gagne en '+L.p3+' coups au plus']}
      NIV.push(L)}}
  function niveau(n){if(!NIV)fab();return Object.assign({},NIV[n])}
  function mesCoups(s){return s.P.l.filter(function(m,i){return i%2===(s.r.prem===2?1:0)}).length}
  function et(s,L){var n=mesCoups(s);return n<=L.p3?3:n<=L.p2?2:1}
  function ic(h){return '<svg class="ic-ch" viewBox="0 0 45 45" aria-hidden="true">'+h+'</svg>'}
  function icp(t){return ic('<path d="'+DP[t]+BA+'"/>')}

  PP_PLATEAU({id:'chess',nom:'Échecs',px:'ch',dif:PP_PLATEAU.DIF.map(function(D,i){return Object.assign({},D,{t:['Le robot débute et oublie des pièces','Le robot connaît les bases, mais il se trompe','Le robot prévoit plusieurs coups','Le robot calcule loin et ne donne rien'][i]})}),col:COL,colT:['#fff','#bdb4a5'],clair:CLAIR,noms:['Joueur 1','Joueur 2'],npm:2,maxj:2,CT:PP_PLATEAU.CT.ch,niv:[['a1'],['a2'],['b2'],['a3']],
    mondes:MO,niveau:niveau,neuf:neuf,copie:copie,coups:E.coups,pose:pose,part:E.part,robot:E.robot,force:E.force,tient:E.tient,resiste:E.resiste,lit:E.lit,pion:pion,points:function(){return null},touche:touche,clavier:clavier,motif:PP_PLATEAU.fond,regleT:regleT,nomT:nomT,place:place,vise:vise,dessine:dessine,
    duree:function(ev){return ev.x?.75:.3},compte:1,selT:'Choisis la case d\'arrivée',btns:btns,bouton:bouton,attend:180000,
    apresT:function(s,ev){return ev.ech&&s.mot!=='casse'?s.P.v==='trois'?'Échec ! '+s.P.ech[ev.p-1]+' sur 3':'Échec !':null},
    nonT:function(P,m){return P.v==='perd'?'Ici, tu dois prendre une pièce':E.echec(P,P.tour)?'Ton roi est en échec, protège-le':'Cette pièce ne peut pas aller là'},casseT:function(k){return 'Fais échec et mat'+(k==='a1'?' en un seul coup':' en '+k[1]+' coups')},
    etoiles:function(s,L){return s.P.fin.w===1?et(s,L):0},enCours:function(s,L){return L.t==='duel'?et(s,L):null},bilan:function(s){return [[mesCoups(s),mesCoups(s)>1?'coups':'coup']]},conseil:'Avant de jouer, regarde ce que l\'autre peut prendre',
    touches:'Clique ou touche une pièce, puis sa case d\'arrivée · clavier : <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> puis <kbd>Espace</kbd>',
    /* en salon, le gagnant reste et celui qui attend depuis le plus longtemps prend la place de l'autre */
    choisit:function(h,l){h.vu=h.vu||{};var t=l.slice().sort(function(a,b){return (h.vu[a.id]||0)-(h.vu[b.id]||0)}),g=h.gag&&l.filter(function(p){return p.id===h.gag})[0],a=g||t[0],b=t.filter(function(p){return p!==a})[0];h.vu[a.id]=h.vu[b.id]=h.n+1;return [a,b]},vuT:'Tu regardes cette manche, le gagnant reste et tu joueras après',
    special:function(C,k,X){if(k==='casse'||k==='duo')return false;lance(C,k,X);return true},
    recs:function(C,k,A){var o=k==='bot'&&A&&gardee();return o&&o.d===A.diff()?'Partie en cours, reprends-la':''},
    JEU:JEU,NMI:NMI,fondMini:{pions:0,trois:4,boum:7,perd:8,eclair:5,colline:3,mel:6},demo:[{},{co:6},{v:'colline'}],avance:14,
    cartes:[{k:'bot',n:'Contre le robot',d:'Le vrai jeu d\'échecs, ta partie est gardée',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son tour',ico:Q.ICO.duo},{k:'petit',n:'Partie courte',d:'Un petit échiquier de 6 sur 6',ico:icp(2)},{k:'sans',n:'Sans sa dame',d:'Le robot joue avec une dame en moins',ico:icp(5)}],cols:4,
    minis:[{k:'casse',n:'Échec et mat',d:'Trouve le mat, tu as 3 vies'},{k:'pions',n:'La guerre des pions',d:'Le premier pion au bout gagne'},{k:'boum',n:'Boum !',d:'Chaque prise fait tout exploser autour'},{k:'trois',n:'Trois échecs',d:'Mets le roi en échec trois fois'},{k:'colline',n:'Le roi de la colline',d:'Ton roi doit monter au centre'},{k:'perd',n:'Qui perd gagne',d:'Débarrasse-toi de toutes tes pièces'},{k:'eclair',n:'Éclair',d:'10 secondes pour jouer chaque coup'},{k:'mel',n:'Pièces mélangées',d:'La rangée du fond change à chaque partie'}],
    MOD:{normal:['Classique','De vraies parties, le gagnant reste',SV+'<path class="k" transform="translate(4 -3) scale(.9)" d="'+DP[6]+BA+'"/><path class="w" transform="translate(26 -3) scale(.9)" d="'+DP[5]+BA+'"/></svg>',{}],eclair:['Éclair','10 secondes pour jouer chaque coup',SV+'<path class="b d" d="M36 0L16 20h13l-5 14 22-20H33z"/></svg>',{sec:10}],
      boum:['Boum !','Chaque prise explose, fais sauter le roi',SV+'<path class="a d" d="M32 0l5 9 10-5-4 10 11 3-11 4 4 10-10-5-5 8-5-8-10 5 4-10-11-4 11-3-4-10 10 5z"/></svg>',{v:'boum'}],colline:['Le roi de la colline','Le roi au centre gagne',SV+'<path class="c" d="M4 34l18-14h20l18 14z"/><path class="k" transform="translate(20 -1) scale(.52)" d="'+DP[6]+BA+'"/></svg>',{v:'colline'}],
      trois:['Trois échecs','Mets le roi en échec trois fois',SV+'<path class="a" d="M6 13h5V8h6v5h5v6h-5v5h-6v-5H6zM24 13h5V8h6v5h5v6h-5v5h-6v-5h-5zM42 13h5V8h6v5h5v6h-5v5h-6v-5h-5z"/></svg>',{v:'trois'}],course:['Course','Les mêmes mats à trouver, jusqu\'à 8',SV+'<path class="a" d="M4 6h26v8H4z"/><path class="c" d="M4 20h44v8H4z"/></svg>',{course:1}]},
    course:function(q,dif){var l=[],k=['a1','a2','b2','a3'][dif];PP_PLATEAU.CT.ch[k].forEach(function(p){l.push({p:p,k:k})});return U.mel(q,l).slice(0,5)},
    regle:'<p>Touche une pièce, puis une case marquée en vert. Fais échec et mat : le roi de l\'autre est attaqué et ne peut plus s\'échapper. Le roque et la prise en passant marchent, et un pion arrivé au bout devient la pièce de ton choix.</p><p>Contre le robot, tu peux annuler un coup ou demander un indice, mais la victoire ne compte alors plus. Ta partie est gardée si tu quittes.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Échecs. Deux joueurs s\'affrontent, les autres regardent et jouent à leur tour. En course, on joue jusqu\'à 8.</p>'});
})();

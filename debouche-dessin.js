/* Pixel Pause — Débouche moi : les dessins (30/12/2026). Les 10 mondes vus du dessus, les voitures, le parking.
   Tout est dessiné à la main sur la toile, dans le même style que Réflexes et Potions (aplats, traits sombres).
   PP_DEB : mondes, skins, voiture(), decor(), plateau(), curseur(). Le jeu lui-même est dans debouche.js. */
window.PP_DEB=(function(){
  'use strict';
  var U=PP_REFLEX.u,rr=U.rr,box=U.box,circ=U.circ,ring=U.ring,lab=U.lab,big=U.big,cl=U.cl,W=960,H=540,K='#141210',P='#f1ece2',N=6,ROW=2,TAU=Math.PI*2;
  /* c : couleur du monde (texte blanc dessus), g / g2 : le sol, o : ce qu'on pose autour du parking, lg : le camion du coin */
  var MO=[
    {n:'Centre-ville',c:'#2b6fb8',g:'#d8d2c3',g2:'#ccc5b4',o:['imm','imm','imm','arbre','lampe'],lg:'bus',t:'Fais glisser les voitures pour ouvrir la route'},
    {n:'Le parc',c:'#2f8f55',g:'#9ad283',g2:'#8bc674',o:['arbre','arbre','fleur','banc','buisson','fleur'],lg:'glace',t:'Des camions de glaces bloquent les allées'},
    {n:'Le désert',c:'#b8690c',g:'#f2d290',g2:'#e8c279',o:['cactus','rocher','cactus','touffe'],lg:'camping',t:'Les camping-cars prennent trois places'},
    {n:'La plage',c:'#0d7f98',g:'#f8e6b4',g2:'#efd99c',o:['palmier','parasol','palmier','ballon','parasol'],lg:'camping',t:'Tout le monde est garé n\'importe comment'},
    {n:'La forêt',c:'#23703f',g:'#64ab66',g2:'#579c5a',o:['sapin','sapin','champi','sapin','souche'],lg:'bois',t:'Attention aux camions chargés de bois'},
    {n:'La montagne',c:'#476f9e',g:'#edf4f9',g2:'#dbe7f0',o:['sapinN','rocherN','sapinN','bonhomme'],lg:'neige',t:'Les chasse-neige bouchent la sortie'},
    {n:'Le port',c:'#b8461a',g:'#c3ccd1',g2:'#b3bec4',o:['cont','cont','cont','bitte','caisse'],lg:'cont',t:'Fais de la place entre les conteneurs'},
    {n:'La zone industrielle',c:'#6d5844',g:'#d3c6b4',g2:'#c5b7a3',o:['usine','cuve','usine','cone','bidon'],lg:'citerne',t:'Des camions-citernes à chaque rangée'},
    {n:'La ville néon',c:'#7d3cc9',g:'#272047',g2:'#2f2757',o:['neon','neon','neon','lampeN'],lg:'bus',t:'Il fait nuit, suis les flèches'},
    {n:'Le volcan',c:'#c42a12',g:'#5b3a35',g2:'#4c2f2b',o:['lave','roche','roche','lave','fumee'],lg:'citerne',t:'Dernier monde : sors avant l\'éruption'}];
  var COL=['#e2563b','#3b86e0','#35a862','#f08a2c','#8a5bd8','#22a3a8','#e368a4','#b5743d','#8fc13a','#4a5a9c','#7a8794','#d8a21c'];
  /* voitures du joueur : elles se prennent dans l'onglet Boutique (voir PP.dbGarage dans debouche.js) */
  var SK=[{id:'blanche',n:'Citadine',p:0,c:'#fbf7ee',s:''},{id:'taxi',n:'Taxi',p:60,c:'#f3c623',s:'taxi'},{id:'bleue',n:'Coupé bleu',p:120,c:'#2f7fe0',s:'stripe'},{id:'police',n:'Police',p:200,c:'#f4f4f6',s:'police'},{id:'pompier',n:'Pompiers',p:300,c:'#d8281b',s:'fire'},{id:'sport',n:'Sportive',p:450,c:'#ff3b2f',s:'sport'},{id:'neon',n:'Bolide néon',p:650,c:'#2be38f',s:'neon'},{id:'or',n:'Plaquée or',p:1000,c:'#e9b923',s:'gold'},{id:'arc',n:'Arc-en-ciel',p:1500,c:'#e0569a',s:'rainbow'}];
  var teC={};
  function te(h,k){var q=h+k;if(teC[q])return teC[q];var n=parseInt(h.slice(1),16);function f(v){return Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)))}return teC[q]='rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'}
  function hsl(h,s,l){s/=100;l/=100;var a=s*Math.min(l,1-l);function f(n){var k=(n+h/30)%12,c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return ('0'+Math.round(255*c).toString(16)).slice(-2)}return '#'+f(0)+f(8)+f(4)}
  function bx(g,x,y,w,h,q,c,l){rr(g,x,y,w,h,q);g.fillStyle=c;g.fill();if(l){g.strokeStyle=K;g.lineWidth=l;g.stroke()}}
  function ro(g,x,y,q,c,l){circ(g,x,y,q,c);if(l)ring(g,x,y,q,K,l)}

  /* ---------- une voiture vue du dessus, l'avant vers la droite, centrée sur 0,0 ----------
     o : me (contour blanc), lg (3 places), k (modèle 0 à 3), m (monde), tenue */
  function voiture(g,L,w,c,sty,t,o){o=o||{};if(sty==='rainbow')c=hsl(Math.round(t*8)*10%360,82,60);var a=-L/2,b=-w/2,i,x,l=2.4;
    bx(g,a+2,b+(o.tenue?13:6),L-2,w,13,'rgba(20,18,16,'+(o.tenue?.22:.28)+')');
    if(sty==='neon'){g.save();g.shadowColor=c;g.shadowBlur=20;bx(g,a-2,b-2,L+4,w+4,15,'rgba(43,227,143,'+(.35+.2*Math.sin(t*4))+')');g.restore()}
    [a+L*.15,L/2-L*.15-17].forEach(function(x){box(g,x,b-3.5,17,9,3,K);box(g,x,w/2-5.5,17,9,3,K)});
    if(o.me){rr(g,a-3.5,b-3.5,L+7,w+7,16);g.fillStyle='#fff';g.fill();rr(g,a-3.5,b-3.5,L+7,w+7,16);g.strokeStyle='rgba(20,18,16,.55)';g.lineWidth=1.2;g.stroke()}
    if(o.lg)return camion(g,L,w,c,o);
    var cab=o.k===1,dec=o.k===2;
    if(sty==='gold'){var gr=g.createLinearGradient(a,b,L/2,w/2),q=.18+(t*.3%1)*.64;gr.addColorStop(0,'#c79612');gr.addColorStop(q-.16,'#e9b923');gr.addColorStop(q,'#fff3bd');gr.addColorStop(q+.16,'#e9b923');gr.addColorStop(1,'#c79612');bx(g,a,b,L,w,13,gr,l)}else bx(g,a,b,L,w,13,c,l);
    /* capot un peu plus clair, retroviseurs */
    g.save();rr(g,a+1.200,b+1.200,L-2.400,w-2.400,12);g.clip();g.fillStyle=sty==='gold'?'rgba(255,255,255,.12)':te(c,.16);g.fillRect(a,b+7,L,w-14);
    if(sty==='police'){g.fillStyle='#22345c';g.fillRect(a+L*.24,b,L*.4,w)}
    if(sty==='taxi')for(i=0;i<16;i++){g.fillStyle=K;x=a+4+i*(L-8)/16;g.fillRect(x,i%2?b+1:b+4.500,(L-8)/16,3.500);g.fillRect(x,i%2?w/2-4.500:w/2-8,(L-8)/16,3.500)}
    if(sty==='stripe'||sty==='sport'||o.k===3){g.fillStyle=sty==='sport'?K:'rgba(255,255,255,.92)';g.fillRect(a,-7,L,5);g.fillRect(a,2,L,5)}
    if(sty==='fire'){g.fillStyle='#fff';g.fillRect(a,b+4,L,3.500);g.fillRect(a,w/2-7.500,L,3.500)}g.restore();
    bx(g,L*.17,b-4,7,6,2.500,te(sty==='rainbow'?c:c,-.2),1.500);bx(g,L*.17,w/2-2,7,6,2.500,te(c,-.2),1.500);
    /* vitres */
    g.lineJoin='round';g.lineWidth=2;g.strokeStyle=K;g.fillStyle='#bfe6fb';g.beginPath();g.moveTo(L*.08,b+9);g.lineTo(L*.2,b+6);g.quadraticCurveTo(L*.25,0,L*.2,w/2-6);g.lineTo(L*.08,w/2-9);g.closePath();g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2.600;g.lineCap='round';g.beginPath();g.moveTo(L*.155,b+12);g.lineTo(L*.175,b+22);g.stroke();
    if(cab){/* pick-up : benne ouverte */bx(g,a+5,b+6,L*.4,w-12,4,te(c,-.42),2);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;for(i=1;i<4;i++){g.beginPath();g.moveTo(a+9,b+6+i*(w-12)/4);g.lineTo(a+L*.4,b+6+i*(w-12)/4);g.stroke()}bx(g,-L*.07,b+7,L*.15,w-14,5,te(c,.28),2);charge(g,o.m,a+5+L*.2,0,1)}
    else if(dec){/* décapotable : sièges */bx(g,a+L*.16,b+7,L*.42,w-14,7,'#4a3a30',2);[-1,1].forEach(function(d){bx(g,-L*.13,d*w*.17-7,17,14,5,'#e9d9bd',1.500);bx(g,-L*.13-2,d*w*.17-7,6,14,3,'#c9b48f',1.200)});g.strokeStyle=K;g.lineWidth=2;g.beginPath();g.moveTo(L*.05,b*.32-5);g.lineTo(L*.05,b*.32+5);g.stroke()}
    else{g.lineWidth=2;g.strokeStyle=K;g.fillStyle='#9fd0ea';g.beginPath();g.moveTo(a+L*.24,b+9);g.lineTo(a+L*.15,b+8);g.quadraticCurveTo(a+L*.125,0,a+L*.15,w/2-8);g.lineTo(a+L*.24,w/2-9);g.closePath();g.fill();g.stroke();
      bx(g,a+L*.22,b+6,L*.37,w-12,8,sty==='police'?'#fff':sty==='neon'?'#153026':sty==='gold'?'#f6d767':te(c,.3),2);if(!sty)charge(g,o.m,a+L*.405,0,0)}
    if(sty==='taxi'){bx(g,a+L*.405-15,-8,30,16,4,K);lab(g,'TAXI',a+L*.405,.5,9.500,'#f3c623')}
    if(sty==='police'){var on=Math.floor(t*5)%2;box(g,a+L*.405-5,-15,10,14,3,on?'#ff3b2a':'#8a2418');box(g,a+L*.405-5,1,10,14,3,on?'#23428f':'#4a8bff')}
    if(sty==='fire'){g.strokeStyle='#e9e4da';g.lineWidth=2.500;g.beginPath();x=a+L*.25;g.moveTo(x,-6);g.lineTo(x+L*.3,-6);g.moveTo(x,6);g.lineTo(x+L*.3,6);for(i=0;i<5;i++){g.moveTo(x+4+i*L*.065,-6);g.lineTo(x+4+i*L*.065,6)}g.stroke()}
    if(sty==='neon'){g.strokeStyle=c;g.lineWidth=2.500;rr(g,a+L*.22+5,b+11,L*.37-10,w-22,5);g.stroke()}
    if(sty==='sport')bx(g,a-3,b+3,8,w-6,2.500,K);
    phares(g,L,w);
    if(o.nom){bx(g,L*.36-15,-8,30,16,5,'#e2361b',1.500);lab(g,'MOI',L*.36,.5,10.500,'#fff')}}
  function phares(g,L,w){[-1,1].forEach(function(d){g.save();g.scale(1,d);g.beginPath();g.ellipse(L/2-6,w/2-9,4.500,6,0,0,TAU);g.fillStyle='#fff1a8';g.fill();g.strokeStyle=K;g.lineWidth=1.500;g.stroke();box(g,-L/2+1.500,w/2-15,4,9,1.500,'#c8200f');g.restore()})}
  /* petits détails sur le toit selon le monde */
  function charge(g,m,x,y,be){
    if(m===3){g.save();g.translate(x,y);g.rotate(be?0:.12);g.beginPath();g.ellipse(0,0,25,6.500,0,0,TAU);g.fillStyle='#fff6df';g.fill();g.strokeStyle=K;g.lineWidth=1.600;g.stroke();g.strokeStyle='#e2361b';g.lineWidth=2;g.beginPath();g.moveTo(-22,0);g.lineTo(22,0);g.stroke();g.restore()}
    else if(m===5){g.beginPath();g.ellipse(x-1,y-1,17,13,.2,0,TAU);g.fillStyle='#fff';g.fill();circ(g,x+9,y+8,5.500,'#fff')}
    else if(m===2){bx(g,x-13,y-10,17,13,2,'#8a5a32',1.500);bx(g,x-3,y-2,15,12,2,'#c98a3c',1.500)}
    else if(m===4&&be){[-9,0,9].forEach(function(d){bx(g,x-17,y+d-4.500,34,9,4,'#a5703f',1.500);circ(g,x+15,y+d,3,'#e3bd8a')})}
    else if(m===9&&!be){circ(g,x-6,y-5,2,'#6e5a55');circ(g,x+7,y+3,2.500,'#6e5a55');circ(g,x,y+8,1.600,'#6e5a55')}}
  /* trois places : bus, camions, camping-car… */
  function camion(g,L,w,c,o){var a=-L/2,b=-w/2,k=MO[o.m||0].lg,i,x,cx=L/2-L*.24;
    if(k==='bus'||k==='camping'||k==='glace'){bx(g,a,b,L,w,k==='bus'?10:12,k==='glace'?'#fff3e2':k==='camping'?'#fbf5e8':c,2.400);g.save();rr(g,a+1.200,b+1.200,L-2.400,w-2.400,9);g.clip();g.fillStyle=k==='bus'?te(c,.16):c;if(k==='bus')g.fillRect(a,b+8,L,w-16);else{g.fillRect(a,b,L,8);g.fillRect(a,w/2-8,L,8)}g.restore();
      g.fillStyle='#bfe6fb';g.strokeStyle=K;g.lineWidth=2;g.beginPath();g.moveTo(L/2-23,b+7);g.lineTo(L/2-12,b+6);g.quadraticCurveTo(L/2-7,0,L/2-12,w/2-6);g.lineTo(L/2-23,w/2-7);g.closePath();g.fill();g.stroke();
      if(k==='bus'){for(i=0;i<3;i++){x=a+18+i*48;bx(g,x,-12,34,24,6,te(c,.32),2);bx(g,x+9,-6,16,12,3,te(c,-.1),1.200)}}
      else if(k==='camping'){bx(g,a+18,-13,30,26,5,'#cfe9f6',2);bx(g,a+62,-9,24,18,4,'#e6dcc6',2);bx(g,a+100,-14,38,28,4,'#3c5f86',2);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.500;g.beginPath();g.moveTo(a+119,-14);g.lineTo(a+119,14);g.moveTo(a+100,0);g.lineTo(a+138,0);g.stroke()}
      else{for(i=0;i<6;i++){g.fillStyle=i%2?'#fff':c;g.fillRect(a+16+i*13,-14,13,28)}rr(g,a+16,-14,78,28,5);g.strokeStyle=K;g.lineWidth=2;g.stroke();ro(g,a+124,0,13,'#ffb7cf',2);circ(g,a+120,-4,4,'#fff');ro(g,a+124,0,4,'#e2361b',1.500)}
      phares(g,L,w);return}
    /* cabine + remorque */
    box(g,a+10,b+10,L-20,w-20,3,'#4a4640');bx(g,cx,b,L*.24,w,11,c,2.400);g.fillStyle='#bfe6fb';g.strokeStyle=K;g.lineWidth=2;g.beginPath();g.moveTo(cx+20,b+6);g.lineTo(cx+31,b+5);g.quadraticCurveTo(cx+36,0,cx+31,w/2-5);g.lineTo(cx+20,w/2-6);g.closePath();g.fill();g.stroke();bx(g,cx+4,b+7,15,w-14,5,te(c,.3),1.800);
    var R=L*.72;
    if(k==='bois'){bx(g,a,b+1,R,w-2,5,'#5e5348',2.400);for(i=0;i<4;i++){var y=b+9.500+i*(w-19)/3;bx(g,a+5,y-6,R-10,12,5,i%2?'#a5703f':'#b98250',1.800);circ(g,a+R-10,y,4,'#ebcb9c');ring(g,a+R-10,y,2,'#a5703f',1)}[.28,.7].forEach(function(q){box(g,a+R*q,b,5,w,1,'#e9b923')})}
    else if(k==='citerne'){bx(g,a,b+1,R,w-2,22,'#dfe3e6',2.400);bx(g,a+8,-9,R-16,9,5,'#fff');[.2,.5,.8].forEach(function(q){g.strokeStyle='rgba(20,18,16,.35)';g.lineWidth=2;g.beginPath();g.moveTo(a+R*q,b+4);g.lineTo(a+R*q,w/2-4);g.stroke()});ro(g,a+R*.35,3,8,c,2);ro(g,a+R*.65,3,8,c,2)}
    else if(k==='neige'){bx(g,a,b+1,R,w-2,6,te(c,-.25),2.400);rr(g,a+7,b+8,R-14,w-16,9);g.fillStyle='#fff';g.fill();circ(g,a+30,-4,9,'#e6eff6');circ(g,a+78,6,11,'#e6eff6');g.save();g.beginPath();g.moveTo(L/2+3,b-3);g.quadraticCurveTo(L/2-5,0,L/2+3,w/2+3);g.lineTo(L/2-4,w/2+3);g.quadraticCurveTo(L/2-12,0,L/2-4,b-3);g.closePath();g.fillStyle='#f3c623';g.fill();g.strokeStyle=K;g.lineWidth=2;g.stroke();g.restore();return}
    else{bx(g,a,b+1,R,w-2,4,te(c,-.08),2.400);g.strokeStyle='rgba(20,18,16,.28)';g.lineWidth=3;for(i=1;i<9;i++){x=a+i*R/9;g.beginPath();g.moveTo(x,b+5);g.lineTo(x,w/2-5);g.stroke()}}
    phares(g,L,w)}

  /* ---------- ce qui entoure le parking ---------- */
  function etoile(g,x,y,q,n,p,c,a){g.beginPath();for(var i=0;i<n*2;i++){var u=(a||0)+i*Math.PI/n,v=i%2?q*p:q;g.lineTo(x+Math.cos(u)*v,y+Math.sin(u)*v)}g.closePath();g.fillStyle=c;g.fill()}
  function trait(g,l){g.strokeStyle=K;g.lineWidth=l||2;g.lineJoin='round';g.stroke()}
  function objet(g,k,x,y,s,r){var i,a,c,w,h;g.save();g.translate(x,y);
    if(/^(arbre|buisson|sapin|sapinN|palmier|parasol|cuve|ballon|souche|rocher|rocherN|roche|bidon|champi)$/.test(k)){g.beginPath();g.ellipse(s*.1,s*.16,s*.55,s*.52,0,0,TAU);g.fillStyle='rgba(20,18,16,.18)';g.fill()}
    if(k==='arbre'||k==='buisson'){c=['#3f9a4e','#4fae57','#36894a'][r()*3|0];if(k==='buisson')s*=.7;for(i=0;i<7;i++){a=i*TAU/7;circ(g,Math.cos(a)*s*.32,Math.sin(a)*s*.32,s*.24+1.800,K)}for(i=0;i<7;i++){a=i*TAU/7;circ(g,Math.cos(a)*s*.32,Math.sin(a)*s*.32,s*.24,c)}circ(g,0,0,s*.36,c);circ(g,-s*.13,-s*.14,s*.2,te(c,.2));circ(g,s*.14,s*.08,s*.09,te(c,.2))}
    else if(k==='sapin'||k==='sapinN'){a=r()*2;c='#2c7a49';etoile(g,0,0,s*.6+2,9,.72,K,a);etoile(g,0,0,s*.6,9,.72,c,a);etoile(g,0,0,s*.42,8,.7,k==='sapinN'?'#fff':te(c,.14),a+.3);etoile(g,0,0,s*.22,7,.68,k==='sapinN'?'#dbe7f0':te(c,.3),a+.7)}
    else if(k==='palmier'){a=r()*2;for(i=0;i<7;i++){g.save();g.rotate(a+i*TAU/7);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*.35,-s*.24,s*.7,s*.03);g.quadraticCurveTo(s*.33,s*.16,0,0);g.fillStyle=i%2?'#3fa356':'#4fb865';g.fill();trait(g,1.800);g.restore()}ro(g,0,0,s*.11,'#8a5a32',1.800)}
    else if(k==='parasol'){c=['#e2361b','#2f7fe0','#f3c623','#e368a4'][r()*4|0];a=r();for(i=0;i<8;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,s*.55,a+i*TAU/8,a+(i+1)*TAU/8);g.closePath();g.fillStyle=i%2?'#fff':c;g.fill()}ring(g,0,0,s*.55,K,2);circ(g,0,0,3,K)}
    else if(k==='ballon'){ro(g,0,0,s*.26,'#fff',2);g.save();g.beginPath();g.arc(0,0,s*.25,0,TAU);g.clip();g.fillStyle='#e2361b';g.fillRect(-s*.3,-3,s*.6,6);g.restore()}
    else if(k==='fleur'){for(i=0;i<5;i++){c=['#fff','#ffd1e0','#f3c623','#e368a4'][r()*4|0];w=(r()-.5)*s*1.300;h=(r()-.5)*s*1.100;etoile(g,w,h,5.500,5,.5,c,r());circ(g,w,h,1.800,'#d98a00')}}
    else if(k==='banc'){g.rotate(r()<.5?0:Math.PI/2);bx(g,-s*.5+2,-s*.17+5,s,s*.34,3,'rgba(20,18,16,.18)');bx(g,-s*.5,-s*.17,s,s*.34,3,'#a5703f',2);g.fillStyle='rgba(20,18,16,.3)';g.fillRect(-s*.45,-1,s*.9,2)}
    else if(k==='imm'){w=s*(1.100+r()*.4);h=s*(.95+r()*.3);c=['#e8745c','#f0b95a','#7fa8d6','#b9a3d8','#8fc3a3','#efe6d3'][r()*6|0];box(g,-w/2+6,-h/2+8,w,h,4,'rgba(20,18,16,.2)');bx(g,-w/2,-h/2,w,h,4,te(c,-.18),2.200);bx(g,-w/2+5,-h/2+5,w-10,h-10,2,c);bx(g,-w/2+10,-h/2+10,w*.26,h*.24,2,'#f4f1ea',1.600);bx(g,w/2-10-w*.24,h/2-11-h*.2,w*.24,h*.2,2,te(c,-.3),1.600);if(r()<.5){ro(g,w*.18,-h*.17,s*.09,'#cfd6da',1.600)}}
    else if(k==='neon'){w=s*(1.100+r()*.4);h=s*(.95+r()*.3);c=['#ff4fb0','#3fe0ff','#b98cff','#3fe09a','#ffd23f'][r()*5|0];bx(g,-w/2,-h/2,w,h,4,'#17122e');g.save();g.shadowColor=c;g.shadowBlur=14;rr(g,-w/2+3,-h/2+3,w-6,h-6,4);g.strokeStyle=c;g.lineWidth=2.600;g.stroke();g.restore();for(i=0;i<3;i++)if(r()<.75)box(g,-w/2+11,-h/2+11+i*(h-18)/3,(w-22)*(.35+r()*.65),4,2,c)}
    else if(k==='lampe'||k==='lampeN'){if(k==='lampeN'){var q=g.createRadialGradient(0,0,0,0,0,s*.8);q.addColorStop(0,'rgba(255,240,170,.4)');q.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=q;g.fillRect(-s,-s,s*2,s*2)}ro(g,0,0,6,'#ffe88a',2);g.fillStyle=K;g.fillRect(6,-1.500,10,3)}
    else if(k==='cactus'){g.beginPath();g.ellipse(5,s*.5,s*.3,s*.1,0,0,TAU);g.fillStyle='rgba(20,18,16,.18)';g.fill();c='#3f9a4e';[[-s*.4,-s*.15,s*.17,s*.34],[s*.23,-s*.32,s*.17,s*.36]].forEach(function(p){bx(g,p[0],p[1],p[2],p[3],s*.08,c,2)});bx(g,-s*.34,s*.05,s*.7,s*.14,s*.06,c,2);bx(g,-s*.13,-s*.52,s*.26,s*1.040,s*.13,c,2);g.fillStyle=c;g.fillRect(-s*.3,s*.07,s*.6,s*.1);g.fillStyle=te(c,.3);g.fillRect(-s*.05,-s*.4,2.500,s*.8);etoile(g,0,-s*.5,5,5,.5,'#e368a4',0)}
    else if(k==='rocher'||k==='rocherN'||k==='roche'){c=k==='roche'?'#3a2623':k==='rocherN'?'#a9b7c4':'#c99a5e';g.beginPath();for(i=0;i<8;i++){a=i*TAU/8;w=s*(.36+r()*.16);g.lineTo(Math.cos(a)*w,Math.sin(a)*w*.85)}g.closePath();g.fillStyle=c;g.fill();trait(g,2);g.beginPath();g.moveTo(-s*.2,-s*.1);g.lineTo(s*.04,-s*.24);g.lineTo(s*.16,-s*.02);g.lineTo(-s*.06,s*.08);g.closePath();g.fillStyle=k==='rocherN'?'#fff':te(c,.18);g.fill()}
    else if(k==='touffe'){g.strokeStyle='#a98a3c';g.lineWidth=2.200;g.lineCap='round';for(i=0;i<5;i++){a=-Math.PI/2+(i-2)*.38;g.beginPath();g.moveTo(0,4);g.lineTo(Math.cos(a)*s*.3,4+Math.sin(a)*s*.35);g.stroke()}}
    else if(k==='champi'){ro(g,0,0,s*.27,'#e2361b',2);circ(g,-4,-3,3,'#fff');circ(g,4,2,2.500,'#fff');circ(g,2,-6,2,'#fff')}
    else if(k==='souche'){ro(g,0,0,s*.3,'#a5703f',2);circ(g,0,0,s*.2,'#e3bd8a');ring(g,0,0,s*.12,'#a5703f',1.500)}
    else if(k==='bonhomme'){ro(g,2,s*.2,s*.32,'#fff',2);ro(g,0,-s*.14,s*.22,'#fff',2);circ(g,-3,-s*.18,1.800,K);circ(g,4,-s*.18,1.800,K);g.beginPath();g.moveTo(0,-s*.12);g.lineTo(9,-s*.09);g.lineTo(0,-s*.06);g.fillStyle='#f08a2c';g.fill()}
    else if(k==='cont'||k==='caisse'){w=k==='caisse'?s*.6:s*1.500;h=k==='caisse'?s*.6:s*.62;if(r()<.35&&k==='cont')g.rotate(Math.PI/2);c=k==='caisse'?'#c98a4b':['#e2563b','#3b86e0','#35a862','#f0a62c','#22a3a8'][r()*5|0];box(g,-w/2+5,-h/2+6,w,h,3,'rgba(20,18,16,.2)');bx(g,-w/2,-h/2,w,h,3,c,2.200);g.strokeStyle='rgba(20,18,16,.25)';g.lineWidth=2.500;for(i=1;i<(k==='caisse'?3:7);i++){a=-w/2+i*w/(k==='caisse'?3:7);g.beginPath();g.moveTo(a,-h/2+4);g.lineTo(a,h/2-4);g.stroke()}}
    else if(k==='bitte'){ro(g,0,0,8,'#4a4e55',2);circ(g,-2,-2,3,'#7d838c')}
    else if(k==='usine'){w=s*1.400;h=s*1.050;box(g,-w/2+6,-h/2+8,w,h,3,'rgba(20,18,16,.2)');c=['#b4695a','#8d97a0','#a08c74'][r()*3|0];bx(g,-w/2,-h/2,w,h,3,c,2.200);for(i=0;i<4;i++){g.fillStyle=te(c,i%2?.24:-.12);g.fillRect(-w/2+5+i*(w-10)/4,-h/2+5,(w-10)/4,h-10)}ro(g,w*.27,-h*.2,s*.15,'#5a534c',2);circ(g,w*.27,-h*.2,s*.08,K)}
    else if(k==='cuve'){ro(g,0,0,s*.52,'#dfe3e6',2.200);ring(g,0,0,s*.36,'rgba(20,18,16,.2)',2);circ(g,-s*.14,-s*.14,s*.12,'#fff');g.fillStyle='#e2361b';g.fillRect(-s*.06,-s*.52,s*.12,s*.3)}
    else if(k==='cone'){bx(g,-9,-9,18,18,3,'#f07a1a',2);circ(g,0,0,6,'#fff');circ(g,0,0,3,'#f07a1a')}
    else if(k==='bidon'){ro(g,0,0,s*.24,['#2f7fe0','#e2361b','#35a862'][r()*3|0],2);ring(g,0,0,s*.14,'rgba(255,255,255,.5)',2)}
    else if(k==='lave'){g.save();g.shadowColor='#ff7a1a';g.shadowBlur=18;g.beginPath();for(i=0;i<10;i++){a=i*TAU/10;w=s*(.5+r()*.18);g.lineTo(Math.cos(a)*w*1.200,Math.sin(a)*w*.8)}g.closePath();g.fillStyle='#f0501a';g.fill();g.restore();g.strokeStyle='#2a1a18';g.lineWidth=3;g.lineJoin='round';g.stroke();g.beginPath();g.ellipse(-s*.08,-s*.03,s*.32,s*.17,0,0,TAU);g.fillStyle='#ffb52e';g.fill();circ(g,s*.24,s*.1,4,'#ffe28a')}
    else if(k==='fumee'){for(i=0;i<3;i++)circ(g,(r()-.5)*s*.6,(r()-.5)*s*.5,s*(.15+r()*.12),'rgba(255,255,255,.08)')}
    g.restore()}
  /* zones : rectangles à laisser libres (parkings, sorties, panneaux) */
  function decorDirect(g,m,zones,serre){var M=MO[m],r=PP_REFLEX.rng(m*977+31),i,j,x,y,s;g.fillStyle=M.g;g.fillRect(0,0,W,H);
    if(m===0||m===6||m===7){g.strokeStyle=M.g2;g.lineWidth=2.500;var p=m===0?30:60;g.beginPath();for(x=0;x<=W;x+=p){g.moveTo(x,0);g.lineTo(x,H)}for(y=56;y<=H;y+=p){g.moveTo(0,y);g.lineTo(W,y)}g.stroke()}
    else if(m===8){g.strokeStyle='#3b3170';g.lineWidth=1.600;g.beginPath();for(x=0;x<=W;x+=40){g.moveTo(x,0);g.lineTo(x,H)}for(y=16;y<=H;y+=40){g.moveTo(0,y);g.lineTo(W,y)}g.stroke()}
    else if(m===2||m===3||m===5){g.strokeStyle=M.g2;g.lineWidth=5;g.lineCap='round';for(i=0;i<26;i++){x=r()*W;y=60+r()*(H-60);s=40+r()*70;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s/2,y-s*.28,x+s,y);g.stroke()}}
    else for(i=0;i<90;i++){g.beginPath();g.ellipse(r()*W,56+r()*(H-56),14+r()*40,8+r()*18,r()*3,0,TAU);g.fillStyle=M.g2;g.fill()}
    if(m===3||m===6){/* la mer, en bas */var e=m===3?[['#fff',H-56],['#8fdcec',H-50],['#4fc0da',H-34]]:[['#8b979e',H-52],['#3d90ad',H-44]];e.forEach(function(q,k){g.beginPath();g.moveTo(0,H);g.lineTo(0,q[1]);for(x=0;x<=W;x+=60)if(m===3)g.quadraticCurveTo(x+30,q[1]+(x/60%2?9:-9),x+60,q[1]);else g.lineTo(x+60,q[1]);g.lineTo(W+60,H);g.fillStyle=q[0];g.fill()});g.fillStyle='rgba(255,255,255,.45)';for(i=0;i<16;i++)box(g,i*62+r()*26,H-24+r()*14,24,3,1.500,'rgba(255,255,255,.5)')}
    var L=[],bas=m===3||m===6?H-62:H-6,n=serre||60;for(i=0;i<1600&&L.length<n;i++){j=M.o[L.length%M.o.length];s=/imm|neon|usine|cont/.test(j)?44+r()*22:/fleur|cone|bidon|bitte|ballon|champi|lampe|touffe|caisse/.test(j)?34:38+r()*20;var q=s*(/imm|neon|usine|cont/.test(j)?.82:.62);x=r()*W;y=56+q*.7+r()*(bas-56-q*1.400);
      if(zones.some(function(z){return x+q>z[0]&&x-q<z[0]+z[2]&&y+q>z[1]&&y-q<z[1]+z[3]}))continue;if(L.some(function(o){return Math.hypot(o[1]-x,o[2]-y)<o[3]+q+3}))continue;L.push([j,x,y,q,s])}
    L.sort(function(a,b){return a[2]-b[2]}).forEach(function(o){objet(g,o[0],o[1],o[2],o[4],r)})}
  var CA={},ord=[];
  function decor(g,m,cle,zones){var k=m+cle,c=CA[k];if(!c){c=document.createElement('canvas');c.width=W*2;c.height=H*2;var x=c.getContext('2d');x.scale(2,2);decorDirect(x,m,zones);CA[k]=c;ord.push(k);if(ord.length>5)delete CA[ord.shift()]}g.drawImage(c,0,0,W,H)}
  /* ce qui bouge : ombres de nuages, neige, braises, néons */
  function vivant(g,m,t){var i,x,y;if(window.PP_LEGER)return;
    if(m===5)for(i=0;i<34;i++){x=(i*97+Math.sin(t+i)*20+t*12)%W;y=56+(i*61+t*(26+i%4*9))%(H-56);circ(g,x,y,2+i%3,'rgba(255,255,255,.95)')}
    else if(m===9)for(i=0;i<20;i++){x=(i*131+Math.sin(t*1.300+i)*24)%W;y=H-(i*53+t*(30+i%5*9))%(H-56);circ(g,x,y,1.600+i%3*.7,'rgba(255,'+(130+i%4*25)+',50,'+(.25+.6*(y-56)/H)+')')}
    else if(m===8){g.fillStyle='rgba(255,79,176,'+(.05+.04*Math.sin(t*3))+')';g.fillRect(0,56,W,H)}
    else for(i=0;i<3;i++){x=((t*14+i*420)%(W+420))-210;y=120+i*150;g.fillStyle='rgba(20,18,16,.055)';g.beginPath();g.ellipse(x,y,120,42,0,0,TAU);g.ellipse(x+60,y+22,90,34,0,0,TAU);g.fill()}}

  /* ---------- le parking ----------
     b : x, y, cs (taille d'une case), cars, exit (avancée de la voiture qui sort), porte (0 fermée, 1 levée), tenus…
     o : m monde, lane longueur de la route de sortie, t temps, coul couleur du joueur, mini (petit aperçu) */
  function pos(b,o){return {x:b.x+o.vc*b.cs+(o.t?(b.exit||0)*b.cs:0),y:b.y+o.vr*b.cs}}
  function pose(g,b,o,m,t,tenue){var k=b.cs/72,w=(o.h?o.l:1)*72,h=(o.h?1:o.l)*72,p=pos(b,o),L=Math.max(w,h)-14,sk=o.t?b.skin:null,s=tenue?1.045:1;
    g.save();g.translate(p.x+w*k/2+(o.ch?Math.sin(t*70)*o.ch*4*(o.h?1:0):0),p.y+h*k/2+(o.ch&&!o.h?Math.sin(t*70)*o.ch*4:0));g.scale(k*s,k*s);if(!o.h)g.rotate(o.up?-Math.PI/2:Math.PI/2);else if(!o.t&&o.up)g.rotate(Math.PI);
    voiture(g,L,54,o.t?sk.c:o.col,o.t?sk.s:'',t,{me:o.t,nom:o.t&&!b.mini,lg:o.l>2,k:o.t?0:o.k,m:m,tenue:tenue});g.restore()}
  function plateau(g,b,o){var cs=b.cs,X=b.x,Y=b.y,Z=N*cs,M=MO[o.m],t=o.t||0,k=cs/72,e=Y+ROW*cs,ln=o.lane||0,i,c,r,nuit=o.m===8,bord=11*k;
    /* route de sortie */
    if(ln){g.fillStyle='rgba(20,18,16,.16)';g.fillRect(X+Z,e+3*k,ln,cs+5*k);g.fillStyle=nuit?'#4a4380':'#4b505b';g.fillRect(X+Z,e+3*k,ln,cs-6*k);g.fillStyle=nuit?'#ff4fb0':P;g.fillRect(X+Z,e+2*k,ln,4*k);g.fillRect(X+Z,e+cs-6*k,ln,4*k);
      g.save();g.beginPath();g.rect(X+Z+bord,e,ln-bord,cs);g.clip();for(i=-1;i<ln/(cs*.5)+1;i++){r=X+Z+i*cs*.5+(t*34*k)%(cs*.5);g.globalAlpha=.85;g.strokeStyle='#f3c623';g.lineWidth=6*k;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(r,e+cs/2-11*k);g.lineTo(r+11*k,e+cs/2);g.lineTo(r,e+cs/2+11*k);g.stroke()}g.restore();g.globalAlpha=1}
    box(g,X-bord+3*k,Y-bord+8*k,Z+bord*2,Z+bord*2,14*k,'rgba(20,18,16,.22)');bx(g,X-bord,Y-bord,Z+bord*2,Z+bord*2,14*k,o.coul||M.c,Math.max(1.400,2.600*k));rr(g,X-3*k,Y-3*k,Z+6*k,Z+6*k,7*k);g.fillStyle=nuit?'#3a3468':'#5d626e';g.fill();g.strokeStyle=K;g.lineWidth=Math.max(1,2*k);g.stroke();
    /* ouverture dans le bord */
    if(!b.fermee){g.fillStyle=nuit?'#4a4380':'#4b505b';g.fillRect(X+Z-1,e+6*k,bord+3*k,cs-12*k)}
    /* marques au sol */
    if(cs>24){g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=2.400*k;g.lineCap='round';g.beginPath();for(r=1;r<N;r++)for(c=1;c<N;c++){var x=X+c*cs,y=Y+r*cs,q=7*k;g.moveTo(x-q,y);g.lineTo(x+q,y);g.moveTo(x,y-q);g.lineTo(x,y+q)}g.stroke()}
    var d=b.drag;
    if(d&&cs>24){r=d.o;var lo=(r.h?r.c:r.r)+d.lo,hi=(r.h?r.c:r.r)+d.hi+r.l;g.fillStyle='rgba(255,255,255,.13)';if(r.h)rr(g,X+lo*cs+3,Y+r.r*cs+3,(hi-lo)*cs-6,cs-6,9*k);else rr(g,X+r.c*cs+3,Y+lo*cs+3,cs-6,(hi-lo)*cs-6,9*k);g.fill()}
    /* conseil : la voiture à bouger et sa place d'arrivée */
    if(b.ind&&!d){r=b.ind.o;var ax=X+(r.h?b.ind.to:r.c)*cs,ay=Y+(r.h?r.r:b.ind.to)*cs;g.setLineDash([9*k,7*k]);g.lineDashOffset=-t*26;g.strokeStyle='#ffd84a';g.lineWidth=4*k;rr(g,ax+5*k,ay+5*k,(r.h?r.l:1)*cs-10*k,(r.h?1:r.l)*cs-10*k,10*k);g.stroke();g.setLineDash([])}
    var tenus=b.tenus||{};b.cars.forEach(function(c,i){if(d&&d.o===c||tenus[i]||c.t&&b.exit)return;pose(g,b,c,o.m,t)});
    for(i in tenus)if(b.cars[i]&&!(d&&d.o===b.cars[i]))pose(g,b,b.cars[i],o.m,t,1);
    if(b.ind&&!d){r=b.ind.o;c=pos(b,r);g.strokeStyle='rgba(255,216,74,'+(.6+.4*Math.sin(t*7))+')';g.lineWidth=5*k;rr(g,c.x+3*k,c.y+3*k,(r.h?r.l:1)*cs-6*k,(r.h?1:r.l)*cs-6*k,13*k);g.stroke();
      x=c.x+(r.h?r.l:1)*cs/2;y=c.y+(r.h?1:r.l)*cs/2;var dx=ax-c.x,dy=ay-c.y,an=Math.atan2(dy,dx),u=.5+.5*Math.sin(t*4),fx=x+dx*(.35+.65*u),fy=y+dy*(.35+.65*u);g.strokeStyle='#ffd84a';g.lineWidth=7*k;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(fx,fy);g.stroke();g.save();g.translate(fx,fy);g.rotate(an);g.beginPath();g.moveTo(18*k,0);g.lineTo(-4*k,-14*k);g.lineTo(-4*k,14*k);g.closePath();g.fillStyle='#ffd84a';g.fill();g.strokeStyle=K;g.lineWidth=2*k;g.stroke();g.restore()}
    if(b.exit){g.globalAlpha=b.mini||!ln?cl(1.600-b.exit):1;g.save();g.beginPath();g.rect(X-20,Y-20,Z+20+Math.max(ln,bord*2),Z+40);g.clip();pose(g,b,b.cars[0],o.m,t);g.restore();g.globalAlpha=1}
    if(d)pose(g,b,d.o,o.m,t,1);
    /* barrière */
    if(cs>24&&!b.fermee){var bl=(cs-14*k)*(1-.86*(b.porte||0));g.save();g.translate(X+Z+bord*.5,e+7*k);box(g,-4*k,0,8*k,bl,3*k,'#fff');for(i=0;i<4;i++)if(i*2*8*k<bl)box(g,-4*k,i*16*k,8*k,Math.min(8*k,bl-i*16*k),1,'#e2361b');rr(g,-4*k,0,8*k,bl,3*k);g.strokeStyle=K;g.lineWidth=1.800*k;g.stroke();ro(g,0,-2*k,7*k,(b.porte||0)>.5?'#3fe09a':'#e2361b',2*k);g.restore()}
    /* voitures tenues par un autre joueur, et choix au clavier */
    for(i in tenus){c=b.cars[i];if(!c)continue;r=pos(b,c);g.strokeStyle=tenus[i].c;g.lineWidth=5*k;rr(g,r.x+2,r.y+2,(c.h?c.l:1)*cs-4,(c.h?1:c.l)*cs-4,13*k);g.stroke()}
    if(b.kb&&!b.exit&&b.cars[b.sel]){c=b.cars[b.sel];r=pos(b,c);w0(g,r.x,r.y,(c.h?c.l:1)*cs,(c.h?1:c.l)*cs,b.kg,c.h,k,t)}}
  function w0(g,x,y,w,h,kg,hz,k,t){g.strokeStyle=kg?'#3fe09a':'rgba(255,216,74,'+(.65+.35*Math.sin(t*6))+')';g.lineWidth=5*k;rr(g,x+1,y+1,w-2,h-2,14*k);g.stroke();if(!kg)return;[-1,1].forEach(function(d){g.save();g.translate(x+w/2+(hz?d*(w/2+11*k):0),y+h/2+(hz?0:d*(h/2+11*k)));g.rotate(hz?(d>0?0:Math.PI):d*Math.PI/2);g.beginPath();g.moveTo(10*k,0);g.lineTo(-5*k,-10*k);g.lineTo(-5*k,10*k);g.closePath();g.fillStyle='#3fe09a';g.fill();g.strokeStyle=K;g.lineWidth=2*k;g.stroke();g.restore()})}
  function curseur(g,x,y,c,n,z){g.save();g.translate(x,y);if(z)g.scale(z,z);g.beginPath();g.moveTo(0,0);g.lineTo(20,12);g.lineTo(11,14);g.lineTo(6.500,22);g.closePath();g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=2.400;g.lineJoin='round';g.stroke();g.fill();if(n){g.font='600 14px "Inter Tight", system-ui, sans-serif';var w=Math.min(130,g.measureText(n).width+16);box(g,17,20,w,23,8,c);lab(g,n,17+w/2,32,14,'#fff','center',w-10)}g.restore()}
  return {mondes:MO,skins:SK,COL:COL,voiture:voiture,decor:decor,decorDirect:decorDirect,vivant:vivant,plateau:plateau,pos:pos,curseur:curseur,te:te,bx:bx,N:N,ROW:ROW};
})();

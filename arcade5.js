/* Pixel Pause — Marzoukeur : attrape la bouffe avec sa bouche, il grossit à chaque bouchée…
   jusqu'à ce que le porte-monnaie soit vide. Combos, bonus (aspirateur, coupon, burger doré), pièges (salade, facture).
   v11 : 6 maps (au poids max, il repart à 70 kg sur la map suivante en gardant son argent), 17 plats dessinés,
   sons propres (WebAudio doux), beaucoup plus de pièces et de billets, curseur caché (le perso suit la souris),
   clients du resto redessinés, interface et animations retravaillées. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',GRN='#3fbf6a',W=960,H=540,FLOOR=500,KG0=70,KGMAX=240,TR=2.6;
  var S;
  function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
  function hx(c){if(typeof c==='number')return '#'+('00000'+c.toString(16)).slice(-6);return c||'#000'}
  function dk(c,k){c=hx(c);var n=parseInt(c.slice(1),16),r=(n>>16)&255,g2=(n>>8)&255,b=n&255;return 'rgb('+Math.round(Math.min(255,r*k))+','+Math.round(Math.min(255,g2*k))+','+Math.round(Math.min(255,b*k))+')'}

  /* ---------- sons : synthèse douce (sinus / triangle, attaques adoucies, compresseur) ---------- */
  var AU=(function(){var ctx=null,mst=null,nb=null;
    function ac(){if(PP.sfx&&PP.sfx.muted)return null;
      if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)();mst=ctx.createGain();var cp=ctx.createDynamicsCompressor();mst.connect(cp);cp.connect(ctx.destination)}catch(e){ctx=null;return null}}
      mst.gain.value=.34*((PP.settings&&PP.settings.vol!=null?PP.settings.vol:80)/80);if(ctx.state==='suspended')try{ctx.resume()}catch(e){}return ctx}
    function tone(type,f0,f1,dur,vol,dl,att){var c=ac();if(!c)return;var t=c.currentTime+(dl||0),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+(att||.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(mst);o.start(t);o.stop(t+dur+.05)}
    function noise(dur,vol,dl,type,fr,q,fr1){var c=ac();if(!c)return;
      if(!nb){nb=c.createBuffer(1,c.sampleRate,c.sampleRate);var d=nb.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1}
      var t=c.currentTime+(dl||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;f.type=type||'bandpass';f.frequency.setValueAtTime(fr||1000,t);if(fr1)f.frequency.exponentialRampToValueAtTime(fr1,t+dur);f.Q.value=q||1;
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(mst);s.start(t,Math.random()*.4);s.stop(t+dur+.05)}
    var P={
      /* « miam » : croc + glouglou, hauteur un peu différente à chaque bouchée */
      eat:function(big){var p=.88+Math.random()*.28;noise(.06,.42,0,'bandpass',1900*p,1.4);noise(.05,.3,.075,'bandpass',1400*p,1.6);tone('sine',230*p,115*p,.15,.3,.03);if(big)tone('sine',170,72,.24,.28,.12)},
      coin:function(){tone('triangle',1319,1319,.08,.2);tone('sine',1976,1976,.38,.2,.07);tone('sine',3951,3951,.16,.035,.07)},
      bill:function(){[1047,1319,1568,2093].forEach(function(f,i){tone('triangle',f,f,.24,.16,i*.06)});noise(.18,.1,0,'highpass',5000)},
      bad:function(){tone('triangle',392,262,.3,.24);tone('sine',196,131,.34,.18,.02)},
      bill2:function(){tone('triangle',233,233,.16,.26);tone('triangle',175,175,.34,.26,.15)},
      miss:function(){tone('sine',150,75,.12,.12)},
      bonus:function(){[659,880,1175,1568].forEach(function(f,i){tone('triangle',f,f*1.01,.22,.16,i*.07)})},
      combo:function(n){var b=523*Math.pow(2,Math.min(12,n||0)/24);[1,1.26,1.5,2].forEach(function(k,i){tone('triangle',b*k,b*k,.18,.14,i*.05)})},
      stage:function(){[523,659,784].forEach(function(f){tone('triangle',f,f,.55,.11)});tone('sine',1047,1047,.6,.11,.12)},
      map:function(){noise(1,.22,0,'bandpass',260,.8,4200);[392,523,659,784,1047].forEach(function(f,i){tone('triangle',f,f,.3,.15,.45+i*.09)});tone('sine',1568,1568,.9,.09,.92)},
      go:function(){tone('triangle',660,660,.14,.18);tone('triangle',990,990,.32,.18,.12)},
      ruin:function(){[392,330,262,196].forEach(function(f,i){tone('triangle',f,f*.97,.38,.2,i*.22)})}
    };
    return {play:function(n,a){if(P[n])try{P[n](a)}catch(e){}}};
  })();

  /* ---------- la bouffe : kg pris, € (négatif = ça coûte), taille, couleur des miettes ---------- */
  var ITEMS={
    burger:{kg:3,eur:-2,r:30,n:'Burger',c:'#c98a3a'},
    maxi:{kg:8,eur:-5,r:38,n:'Menu maxi',c:'#c98a3a'},
    frites:{kg:2,eur:-1,r:26,n:'Frites',c:'#f7c81e'},
    shake:{kg:4,eur:-3,r:26,n:'Milkshake',c:'#f08bb0'},
    soda:{kg:2,eur:-1,r:24,n:'Soda',c:'#e2361b'},
    hotdog:{kg:4,eur:-2,r:30,n:'Hot-dog',c:'#c0552a'},
    pizza:{kg:4,eur:-2,r:30,n:'Pizza',c:'#f2b33d'},
    glace:{kg:3,eur:-2,r:28,n:'Glace',c:'#f6a9c4'},
    cookie:{kg:2,eur:-1,r:22,n:'Cookie',c:'#a86a32'},
    sushi:{kg:2,eur:-2,r:24,n:'Sushi',c:'#f4f1ea'},
    ramen:{kg:6,eur:-4,r:32,n:'Ramen',c:'#e9b45a'},
    donut:{kg:3,eur:-1,r:26,n:'Donut',c:'#f08bb0'},
    kebab:{kg:6,eur:-3,r:32,n:'Kebab',c:'#c98a3a'},
    tacos:{kg:7,eur:-4,r:32,n:'Tacos',c:'#e3b34a'},
    poulet:{kg:5,eur:-3,r:28,n:'Pilon',c:'#b9662a'},
    croissant:{kg:2,eur:-1,r:26,n:'Croissant',c:'#d9932f'},
    barbe:{kg:2,eur:-1,r:28,n:'Barbe à papa',c:'#f7b6d6'},
    dore:{kg:12,eur:10,r:34,n:'Burger doré',c:YEL},
    salade:{kg:-5,eur:0,r:28,n:'Salade',c:GRN},
    facture:{kg:0,eur:-15,r:26,n:'Facture',c:'#fff'},
    piece:{kg:0,eur:10,r:22,n:'Pièce',c:YEL},
    billet:{kg:0,eur:30,r:26,n:'Billet',c:'#3fbf6a'},
    aspi:{kg:0,eur:0,r:24,n:'Aspirateur',c:'#3a6ad8'},
    coupon:{kg:0,eur:0,r:24,n:'Coupon',c:'#7c46c8'}
  };
  /* les maps : on passe à la suivante quand Marzoukeur atteint le poids max */
  var MAPS=[
    {n:'Marzoukeur Burger',k:'burger',neon:RED,food:{burger:.34,maxi:.09,frites:.15,shake:.07,soda:.06,hotdog:.06},menu:['burger','maxi','frites','shake'],hi:'Bienvenue chez Marzoukeur !'},
    {n:'Pizzeria Marzouki',k:'pizza',neon:'#2e9a4a',food:{pizza:.34,glace:.1,cookie:.08,soda:.06,frites:.08,maxi:.05},menu:['pizza','glace','cookie','soda'],hi:'Mamma mia, il est revenu !'},
    {n:'Sushi Marzouk',k:'sushi',neon:'#ff4f8b',food:{sushi:.32,ramen:.12,donut:.08,soda:.06,glace:.07,shake:.05},menu:['sushi','ramen','donut','glace'],hi:'Irasshaimase Marzouk !'},
    {n:'Kebab du Marzouk',k:'kebab',neon:'#ffb02e',food:{kebab:.24,tacos:.14,poulet:.12,frites:.12,soda:.06,hotdog:.06},menu:['kebab','tacos','poulet','frites'],hi:'Salade tomate oignon chef ?'},
    {n:'Fête du Marzouk',k:'fete',neon:'#7c46c8',food:{donut:.18,barbe:.14,glace:.12,cookie:.1,croissant:.08,hotdog:.08},menu:['donut','barbe','glace','croissant'],hi:'La fête foraine est à lui !'},
    {n:'Marzouk Galaxy',k:'space',neon:'#4fd6ff',food:{burger:.08,pizza:.08,sushi:.06,kebab:.06,tacos:.06,donut:.06,glace:.05,poulet:.05,maxi:.05,ramen:.04,shake:.04,croissant:.03},menu:['burger','pizza','tacos','ramen'],hi:'Plus gros que la Lune là, wow !'}
  ];
  var EXTRA={salade:.085,facture:.04,piece:.15,billet:.035,dore:.025,aspi:.02,coupon:.015};
  var STAGES=[[0,'Normal'],[105,'Gros'],[145,'Très gros'],[185,'Méga gros'],[220,'Giga gros']];
  function stageOf(kg){var s=0;STAGES.forEach(function(st,i){if(kg>=st[0])s=i});return s}
  function pickType(){var M=MAPS[S.map],tab={},k,tot=0;for(k in M.food)tab[k]=M.food[k];for(k in EXTRA)tab[k]=EXTRA[k];if(M.k==='space')tab.dore=.05;
    for(k in tab)tot+=tab[k];var r=Math.random()*tot,a=0;for(k in tab){a+=tab[k];if(r<a)return k}return 'burger'}
  function edible(t){return ITEMS[t].kg>0}

  /* Marzoukeur = le perso du joueur (couleurs, cheveux, barbe de « Mon perso ») */
  function avatar(){var d={skin:'#f3d9c4',hair:'court',hairCol:'#17120e',top:'tshirt',topCol:RED,botCol:'#2b3a5a',shoeCol:'#ffffff',eyes:'#3a2616',beard:'aucune',acc:'aucun',accCol:INK};
    try{var a=PP.perso&&PP.perso.get?PP.perso.get():null;if(a)for(var k in d)if(a[k]!=null)d[k]=a[k]}catch(e){}return d}

  /* ---------- les clients (« les potes ») qui encouragent ---------- */
  var SAY=['Vive les Quick !','Marzouker marzoukerrr !','Marzouk pour vous servir !','Je l\'aime !','Plus gros que Minecraft là, wow !','Encore une bouchée !','Il est trop fort !','C\'est mon idole !'];
  var FANS=[
    {x:110,c:'#3a6ad8',p:'#1f2a44',s:'#e7b48f',h:'#2a1a12',st:'court',k:.95},
    {x:240,c:'#3fbf6a',p:'#3b3226',s:'#8a5a3a',h:'#17120e',st:'afro',k:.86},
    {x:720,c:'#f3c623',p:'#2b3a5a',s:'#f1c9a5',h:'#c8913a',st:'long',k:.9},
    {x:850,c:'#7c46c8',p:'#222',s:'#d9a07a',h:'#6b3b1c',st:'casq',k:1}
  ];
  function say(i,txt){S.bub={i:i==null?Math.floor(Math.random()*FANS.length):i,t:txt||SAY[Math.floor(Math.random()*SAY.length)],life:2.8}}
  function fan(g,f,i){var k=f.k,x=f.x+Math.sin(S.t*.6+i*2)*5,b=FLOOR,talk=S.bub&&S.bub.i===i,ch=S.cheer>0||talk,hop=ch?Math.abs(Math.sin(S.t*9+i*1.3))*10*k:0,br=Math.sin(S.t*2.2+i)*1.4*k,y0=b-hop,look=Math.max(-1,Math.min(1,(S.x-x)/220));
    g.save();
    g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(x,b+3,24*k*(1-hop/50),5*k,0,0,7);g.fill();
    /* jambes, baskets */
    g.fillStyle=f.p;rr(g,x-13*k,y0-46*k,11*k,42*k,4*k);g.fill();rr(g,x+2*k,y0-46*k,11*k,42*k,4*k);g.fill();
    g.fillStyle='#f4f4f4';rr(g,x-17*k,y0-8*k,17*k,9*k,4*k);g.fill();rr(g,x+1*k,y0-8*k,17*k,9*k,4*k);g.fill();g.fillStyle=f.c;g.fillRect(x-16*k,y0-3*k,15*k,2*k);g.fillRect(x+2*k,y0-3*k,15*k,2*k);
    /* torse */
    var ty=y0-98*k+br;g.fillStyle=f.c;rr(g,x-21*k,ty,42*k,58*k,14*k);g.fill();g.fillStyle='rgba(0,0,0,.13)';rr(g,x+7*k,ty+5*k,13*k,50*k,9*k);g.fill();
    g.fillStyle='rgba(255,255,255,.18)';rr(g,x-17*k,ty+6*k,8*k,26*k,4*k);g.fill();
    g.fillStyle=f.s;g.beginPath();g.ellipse(x,ty+2*k,8*k,5*k,0,0,Math.PI);g.fill();
    g.fillStyle='rgba(255,255,255,.85)';g.font='400 '+Math.round(13*k)+'px "Anton",sans-serif';g.textAlign='center';g.fillText('M',x,ty+30*k);
    /* bras (levés quand il encourage) */
    var up=ch?1:0,wv=talk?Math.sin(S.t*12)*8*k:0,lx=x-31*k,ly=up?ty-24*k+wv:ty+46*k,rx=x+31*k,ry=up?ty-24*k-wv:ty+46*k;
    g.strokeStyle=f.c;g.lineCap='round';g.lineWidth=10*k;g.beginPath();g.moveTo(x-16*k,ty+10*k);g.quadraticCurveTo(x-31*k,ty+(up?2:22)*k,lx,ly);g.moveTo(x+16*k,ty+10*k);g.quadraticCurveTo(x+31*k,ty+(up?2:22)*k,rx,ry);g.stroke();
    g.fillStyle=f.s;g.beginPath();g.arc(lx,ly,5.5*k,0,7);g.arc(rx,ry,5.5*k,0,7);g.fill();
    /* cou, tête */
    var hy=ty-20*k;g.fillStyle=dk(f.s,.86);g.fillRect(x-6*k,hy+10*k,12*k,12*k);
    if(f.st==='afro'){g.fillStyle=f.h;g.beginPath();g.arc(x,hy-5*k,27*k,0,7);g.fill()}
    if(f.st==='long'){g.fillStyle=f.h;rr(g,x-23*k,hy-12*k,46*k,40*k,12*k);g.fill()}
    g.fillStyle=f.s;g.beginPath();g.arc(x-19*k,hy+2*k,5*k,0,7);g.arc(x+19*k,hy+2*k,5*k,0,7);g.fill();
    g.beginPath();g.arc(x,hy,19.5*k,0,7);g.fill();
    if(f.st==='court'||f.st==='long'){g.fillStyle=f.h;g.beginPath();g.arc(x,hy-2*k,20.5*k,Math.PI*1.02,Math.PI*1.98);g.quadraticCurveTo(x+4*k,hy-12*k,x-20*k,hy-4*k);g.fill()}
    if(f.st==='casq'){g.fillStyle=RED;g.beginPath();g.arc(x,hy-4*k,20.5*k,Math.PI,0);g.fill();g.fillRect(x+(look>=0?0:-30*k),hy-6*k,30*k,5*k);g.fillStyle='#fff';g.beginPath();g.arc(x,hy-14*k,4*k,0,7);g.fill()}
    /* yeux qui suivent Marzoukeur, sourire, joues */
    var ex=7*k,ey=hy+1*k,lk=look*2.4*k,bl=((S.t+i*.7)%4)<.12;g.fillStyle=INK;
    if(bl){g.fillRect(x-ex-3*k,ey,6*k,1.6*k);g.fillRect(x+ex-3*k,ey,6*k,1.6*k)}
    else{g.fillStyle='#fff';g.beginPath();g.ellipse(x-ex,ey,4*k,4.6*k,0,0,7);g.ellipse(x+ex,ey,4*k,4.6*k,0,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(x-ex+lk,ey+.6*k,2.3*k,0,7);g.arc(x+ex+lk,ey+.6*k,2.3*k,0,7);g.fill()}
    g.fillStyle='rgba(226,54,27,.25)';g.beginPath();g.ellipse(x-12*k,hy+8*k,4*k,2.6*k,0,0,7);g.ellipse(x+12*k,hy+8*k,4*k,2.6*k,0,0,7);g.fill();
    if(ch){g.fillStyle='#7a1a10';g.beginPath();g.ellipse(x+look*2*k,hy+10*k,5*k,4.5*k+Math.abs(Math.sin(S.t*14))*2*k,0,0,7);g.fill()}
    else{g.strokeStyle='#7a1a10';g.lineWidth=2*k;g.beginPath();g.arc(x+look*2*k,hy+6*k,6*k,.25,Math.PI-.25);g.stroke()}
    g.restore()}
  function bubble(g){if(!S.bub)return;var f3=FANS[S.bub.i],k2=f3.k,bx=f3.x,byy=FLOOR-150*k2,a=Math.min(1,S.bub.life*3);g.save();g.globalAlpha=a;g.font='700 14px "IBM Plex Mono",monospace';
    var tw=g.measureText(S.bub.t).width+22,lx=Math.max(8,Math.min(W-tw-8,bx-tw/2));g.fillStyle='rgba(0,0,0,.18)';rr(g,lx+3,byy-31,tw,30,10);g.fill();g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=2.5;rr(g,lx,byy-34,tw,30,10);g.fill();g.stroke();
    g.beginPath();g.moveTo(bx-6,byy-5);g.lineTo(bx,byy+8);g.lineTo(bx+6,byy-5);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(bx-5,byy-7,10,4);
    g.fillStyle=INK;g.textAlign='left';g.fillText(S.bub.t,lx+11,byy-14);g.restore()}

  function reset(){S={av:avatar(),bub:null,bubT:1.5,x:480,vx:0,kg:KG0,shownKg:KG0,eur:150,items:[],spawn:.6,t:0,run:0,speed:1,mouth:0,chew:0,face:0,stage:0,over:false,poor:false,eaten:0,shake:0,parts:[],floats:[],max:KG0,tgt:null,
    combo:0,bestCombo:0,comboT:0,aspi:0,coupon:0,jig:0,jigV:0,blink:2,lean:0,bank:0,map:0,lap:0,trans:0,transTo:0,cheer:0,earned:0,reach:0,rx:480,ry:300,bob:0,eurFlash:0}}
  function dims(kg){var F=Math.max(0,Math.min(.8,(kg-KG0)/230)),bw=58+F*210,bh=92+F*70,cy=FLOOR-bh/2-38,hr=34+F*22,hy=cy-bh/2-hr*.7;return {F:F,bw:bw,bh:bh,cy:cy,hr:hr,hy:hy,my:hy+hr*.42}}
  function float(x,y,t,c,big){S.floats.push({x:x,y:y,t:t,c:c,big:!!big,life:1.15})}
  function burst(x,y,c,n,sp){for(var i=0;i<n;i++)S.parts.push({x:x,y:y,vx:(Math.random()-.5)*(sp||260),vy:-Math.random()*(sp||260)-40,t:.7+Math.random()*.4,c:c,s:3+Math.random()*4,r:Math.random()*6})}
  function score(){return Math.round(S.bank+S.kg)}

  /* ---------- dessins de la bouffe ---------- */
  function burger(g,r,gold){var s=r/30;g.scale(s,s);var bun=gold?'#f5c542':'#e3a447',bunD=gold?'#d49a1a':'#c9852e';
    g.fillStyle=bunD;g.beginPath();g.ellipse(0,-6,31,19,0,Math.PI,0);g.fill();g.fillStyle=bun;g.beginPath();g.ellipse(0,-8,30,18,0,Math.PI,0);g.fill();
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-10,-18,10,4,-.3,0,7);g.fill();
    g.fillStyle='#fff6d8';for(var i=0;i<6;i++){g.beginPath();g.ellipse(-18+i*7,-15+Math.sin(i*2)*3,2,1.2,.5,0,7);g.fill()}
    g.fillStyle='#4fbe45';g.beginPath();g.moveTo(-33,-4);for(var j=0;j<=8;j++)g.lineTo(-33+j*8.25,j%2?3:-6);g.lineTo(33,3);g.lineTo(-33,3);g.fill();
    g.fillStyle='#e2361b';g.fillRect(-27,-3,54,3);
    g.fillStyle='#f7c81e';g.beginPath();g.moveTo(-30,0);g.lineTo(30,0);g.lineTo(24,7);g.lineTo(-18,7);g.fill();
    g.fillStyle='#5a2e18';rr(g,-31,3,62,11,6);g.fill();g.fillStyle='#7a4228';g.fillRect(-26,5,52,2);
    g.fillStyle=bun;rr(g,-29,13,58,11,6);g.fill();g.fillStyle=bunD;g.fillRect(-27,20,54,3)}
  function maxi(g,r){burger(g,r);g.fillStyle=RED;rr(g,-20,-42,40,14,7);g.fill();g.fillStyle='#fff';g.font='800 10px "IBM Plex Mono",monospace';g.textAlign='center';g.fillText('MAXI',0,-32)}
  function frites(g,r){var s=r/26;g.scale(s,s);for(var i=0;i<8;i++){g.save();g.rotate((i-3.5)*.09);g.fillStyle=i%2?'#f7c81e':'#ffd84a';g.fillRect(-3+(i-3.5)*4.2,-32-(i%3)*3,5,28);g.fillStyle='rgba(200,120,20,.35)';g.fillRect(-3+(i-3.5)*4.2,-32-(i%3)*3,5,3);g.restore()}
    g.fillStyle=RED;g.beginPath();g.moveTo(-20,-8);g.lineTo(20,-8);g.lineTo(15,22);g.lineTo(-15,22);g.closePath();g.fill();g.fillStyle='#b8260f';g.fillRect(-19,-8,38,4);
    g.fillStyle='rgba(255,255,255,.2)';g.fillRect(-15,-3,4,22);g.fillStyle=YEL;g.font='400 15px "Anton",sans-serif';g.textAlign='center';g.fillText('M',0,14)}
  function shake(g,r){var s=r/26;g.scale(s,s);g.fillStyle='#f1ece2';g.beginPath();g.moveTo(-14,-14);g.lineTo(14,-14);g.lineTo(10,24);g.lineTo(-10,24);g.closePath();g.fill();
    g.fillStyle='#f08bb0';g.beginPath();g.moveTo(-13,-6);g.lineTo(13,-6);g.lineTo(10,20);g.lineTo(-10,20);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-9,-4,3,22);
    g.fillStyle='#fff';g.beginPath();g.ellipse(0,-16,15,7,0,0,7);g.fill();g.beginPath();g.ellipse(-3,-21,9,5,0,0,7);g.fill();g.fillStyle=RED;g.beginPath();g.arc(2,-26,4,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(6,-20);g.lineTo(12,-36);g.stroke()}
  function soda(g,r){var s=r/24;g.scale(s,s);g.fillStyle='#b8260f';g.beginPath();g.moveTo(-15,-16);g.lineTo(15,-16);g.lineTo(11,24);g.lineTo(-11,24);g.closePath();g.fill();
    g.fillStyle=RED;g.beginPath();g.moveTo(-15,-16);g.lineTo(5,-16);g.lineTo(2,24);g.lineTo(-11,24);g.closePath();g.fill();
    g.fillStyle='#fff';g.beginPath();g.moveTo(-14,0);g.lineTo(14,0);g.lineTo(13,8);g.lineTo(-13,8);g.closePath();g.fill();g.fillStyle=RED;g.font='800 7px "IBM Plex Mono",monospace';g.textAlign='center';g.fillText('COLA',0,7);
    g.save();g.rotate(.22);g.fillStyle='#fff';g.fillRect(-2,-42,4,24);g.fillStyle=RED;g.fillRect(-2,-38,4,3);g.fillRect(-2,-31,4,3);g.restore();
    g.fillStyle='#f4f4f4';rr(g,-17,-21,34,7,3);g.fill();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-10,-12,3,30)}
  function hotdog(g,r){var s=r/30;g.scale(s,s);g.fillStyle='#c9852e';rr(g,-32,-6,64,16,8);g.fill();
    g.fillStyle='#a8401c';rr(g,-37,-12,74,14,7);g.fill();g.fillStyle='rgba(255,255,255,.25)';rr(g,-30,-10,52,3,2);g.fill();
    g.strokeStyle=YEL;g.lineWidth=3;g.lineJoin='round';g.beginPath();for(var i=0;i<=10;i++)g.lineTo(-28+i*5.6,i%2?-9:-3);g.stroke();
    g.fillStyle='#e8a54a';rr(g,-33,0,66,14,7);g.fill();g.fillStyle='rgba(255,255,255,.22)';rr(g,-26,2,40,3,2);g.fill();g.fillStyle='#c27a2a';g.fillRect(-28,10,56,2)}
  function pizza(g,r){var s=r/30;g.scale(s,s);g.fillStyle='#e8a83e';g.beginPath();g.moveTo(-27,-18);g.lineTo(27,-18);g.lineTo(0,32);g.closePath();g.fill();
    g.fillStyle='#ffd65e';g.beginPath();g.moveTo(-23,-15);g.lineTo(23,-15);g.lineTo(0,25);g.closePath();g.fill();
    g.fillStyle='#ffd65e';g.beginPath();g.ellipse(-8,4,3,6,0,0,7);g.fill();
    [[-10,-7],[9,-6],[0,7],[-1,-11]].forEach(function(p){g.fillStyle='#c0392b';g.beginPath();g.arc(p[0],p[1],4.8,0,7);g.fill();g.fillStyle='#9a2a1f';g.beginPath();g.arc(p[0]+1,p[1]+1,1.2,0,7);g.arc(p[0]-1.5,p[1]-1,1,0,7);g.fill()});
    g.strokeStyle='#2a2a2a';g.lineWidth=1.8;g.beginPath();g.arc(12,-12,2.2,0,7);g.moveTo(-3.8,16);g.arc(-6,16,2.2,0,7);g.stroke();
    g.fillStyle='#3f9a3a';g.beginPath();g.ellipse(5,0,4,2,.6,0,7);g.fill();
    g.fillStyle='#c98a3a';rr(g,-31,-27,62,12,6);g.fill();g.fillStyle='#e8b46a';rr(g,-28,-26,56,4,2);g.fill()}
  function glace(g,r){var s=r/28;g.scale(s,s);g.save();g.fillStyle='#d9a05a';g.beginPath();g.moveTo(-14,0);g.lineTo(14,0);g.lineTo(0,36);g.closePath();g.fill();g.clip();
    g.strokeStyle='#b07a38';g.lineWidth=1.6;g.beginPath();for(var i=-3;i<4;i++){g.moveTo(-14+i*8,0);g.lineTo(-14+i*8+30,36);g.moveTo(14-i*8,0);g.lineTo(14-i*8-30,36)}g.stroke();g.restore();
    g.fillStyle='#f6a9c4';g.beginPath();g.arc(0,-4,15,0,7);g.fill();g.beginPath();g.arc(-9,2,5,0,7);g.arc(8,3,5,0,7);g.fill();
    g.fillStyle='#fff4dc';g.beginPath();g.arc(-1,-20,12.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(-5,-24,4,2.5,-.5,0,7);g.fill();
    g.fillStyle=RED;g.beginPath();g.arc(2,-33,4,0,7);g.fill();g.strokeStyle='#3f9a3a';g.lineWidth=1.5;g.beginPath();g.moveTo(3,-36);g.quadraticCurveTo(5,-42,9,-43);g.stroke();
    ['#3a6ad8',YEL,GRN,'#fff'].forEach(function(c,i){g.fillStyle=c;g.save();g.translate(-8+i*5,-8+(i%2)*4);g.rotate(i);g.fillRect(-2,-.8,4,1.6);g.restore()})}
  function cookie(g,r){var s=r/22;g.scale(s,s);g.fillStyle='#a86a32';g.beginPath();g.arc(0,0,22,0,7);g.fill();g.fillStyle='#c98a4a';g.beginPath();g.arc(-1,-1,19,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(-7,-9,7,3,-.5,0,7);g.fill();
    g.fillStyle='#3a2010';[[-8,-4],[6,-9],[9,5],[-3,8],[-12,6],[2,-1]].forEach(function(p){g.beginPath();g.ellipse(p[0],p[1],3,2.4,p[0],0,7);g.fill()})}
  function sushi(g,r){var s=r/24;g.scale(s,s);g.fillStyle='#e6e1d6';rr(g,-22,-2,44,18,9);g.fill();g.fillStyle='#fff';rr(g,-20,-1,38,8,4);g.fill();
    g.fillStyle='#ff8a5c';rr(g,-25,-12,50,14,7);g.fill();g.strokeStyle='#ffd0b8';g.lineWidth=2;g.beginPath();for(var i=0;i<5;i++){g.moveTo(-17+i*9,-11);g.lineTo(-13+i*9,1)}g.stroke();
    g.fillStyle='rgba(255,255,255,.3)';rr(g,-20,-10,26,3,2);g.fill();g.fillStyle='#1d2a1d';g.fillRect(-4,-13,8,29)}
  function ramen(g,r){var s=r/32;g.scale(s,s);
    g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;for(var i=0;i<3;i++){var ox=-10+i*10,ph=S.t*3+i;g.beginPath();g.moveTo(ox,-14);g.bezierCurveTo(ox+5*Math.sin(ph),-22,ox-5*Math.sin(ph),-30,ox,-38);g.stroke()}
    g.fillStyle='#e9b45a';g.beginPath();g.ellipse(0,-6,30,8,0,0,7);g.fill();
    g.strokeStyle='#ffe08a';g.lineWidth=2;g.beginPath();for(var j=0;j<4;j++){g.moveTo(-22+j*4,-8);g.quadraticCurveTo(-8+j*4,-2,6+j*4,-8)}g.stroke();
    g.fillStyle='#fff';g.beginPath();g.ellipse(13,-7,7,4,0,0,7);g.fill();g.fillStyle='#f7a81e';g.beginPath();g.arc(13,-7,2.6,0,7);g.fill();
    g.fillStyle='#3f9a3a';g.beginPath();g.arc(-14,-6,2,0,7);g.arc(-9,-9,2,0,7);g.fill();g.fillStyle='#1d2a1d';g.fillRect(-3,-14,6,9);
    g.fillStyle=RED;g.beginPath();g.moveTo(-31,-6);g.lineTo(31,-6);g.quadraticCurveTo(28,22,0,24);g.quadraticCurveTo(-28,22,-31,-6);g.fill();
    g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-26,2);g.lineTo(26,2);g.stroke();g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.ellipse(-16,8,4,8,.3,0,7);g.fill();
    g.strokeStyle='#d9a066';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(10,-12);g.lineTo(36,-36);g.moveTo(16,-10);g.lineTo(40,-32);g.stroke()}
  function donut(g,r){var s=r/26;g.scale(s,s);g.fillStyle='#d9932f';g.beginPath();g.arc(0,0,26,0,7);g.fill();
    g.fillStyle='#f08bb0';g.beginPath();for(var i=0;i<=24;i++){var a=i/24*Math.PI*2,rr2=21+Math.sin(i*2.7)*2.5;g.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}g.fill();
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-9,-11,8,3,-.6,0,7);g.fill();
    var cs=['#fff',YEL,'#3a6ad8',GRN,RED];for(var k=0;k<14;k++){var a2=k*2.3,d=13+(k%3)*3;g.save();g.translate(Math.cos(a2)*d,Math.sin(a2)*d);g.rotate(k);g.fillStyle=cs[k%5];g.fillRect(-2.5,-.9,5,1.8);g.restore()}
    g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,0,8,0,7);g.fill();g.globalCompositeOperation='source-over';
    g.strokeStyle='#b8762a';g.lineWidth=2;g.beginPath();g.arc(0,0,8,0,7);g.stroke()}
  function kebab(g,r){var s=r/32;g.scale(s,s);g.fillStyle='#f3f1e6';g.beginPath();g.moveTo(-26,-6);g.lineTo(26,-6);g.lineTo(12,30);g.lineTo(-12,30);g.closePath();g.fill();
    g.fillStyle='#e6d6a8';g.beginPath();g.ellipse(0,-8,30,13,0,Math.PI,0);g.fill();
    g.fillStyle='#8a4a22';for(var i=0;i<6;i++){g.beginPath();g.ellipse(-18+i*7,-12+(i%2)*3,6,4,i,0,7);g.fill()}
    g.fillStyle='#4fbe45';for(var j=0;j<5;j++){g.beginPath();g.ellipse(-16+j*8,-18,5,3,j,0,7);g.fill()}
    g.fillStyle='#e2361b';g.beginPath();g.arc(-8,-17,3.5,0,7);g.arc(10,-15,3.5,0,7);g.fill();
    g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(-18,-14);g.quadraticCurveTo(-4,-8,4,-15);g.quadraticCurveTo(12,-20,20,-12);g.stroke();
    g.fillStyle='#d9c89a';g.beginPath();g.moveTo(-26,-6);g.lineTo(-12,30);g.lineTo(-6,30);g.lineTo(-18,-6);g.closePath();g.fill();
    g.fillStyle='#c42a14';g.fillRect(-11,14,22,4)}
  function tacos(g,r){var s=r/32;g.scale(s,s);g.fillStyle='#4fbe45';for(var i=0;i<7;i++){g.beginPath();g.ellipse(-22+i*7.5,-6,6,5,i,0,7);g.fill()}
    g.fillStyle='#7a3a1a';for(var j=0;j<6;j++){g.beginPath();g.arc(-18+j*7.5,-3,4.5,0,7);g.fill()}
    g.fillStyle='#e2361b';g.beginPath();g.arc(-10,-9,3.5,0,7);g.arc(6,-10,3.5,0,7);g.arc(18,-6,3,0,7);g.fill();
    g.fillStyle=YEL;for(var k=0;k<6;k++)g.fillRect(-18+k*7,-13+(k%2)*2,2,6);
    g.fillStyle='#e3b34a';g.beginPath();g.arc(0,-6,30,0,Math.PI);g.closePath();g.fill();g.fillStyle='#f3cf6a';g.beginPath();g.arc(0,-6,26,.15,Math.PI-.15);g.fill();
    g.fillStyle='rgba(160,100,30,.45)';[[-12,6],[4,14],[14,4],[-2,2]].forEach(function(p){g.beginPath();g.arc(p[0],p[1],2,0,7);g.fill()})}
  function poulet(g,r){var s=r/28;g.scale(s,s);g.fillStyle='#f6efe0';rr(g,8,-4,24,8,4);g.fill();g.beginPath();g.arc(32,-5,5,0,7);g.arc(32,5,5,0,7);g.fill();
    g.fillStyle='#9a4f1c';g.beginPath();g.ellipse(-6,0,22,17,-.15,0,7);g.fill();g.fillStyle='#c26a2a';g.beginPath();g.ellipse(-8,-2,19,14,-.15,0,7);g.fill();
    g.fillStyle='#e0904a';[[-16,-6],[-6,-8],[2,0],[-12,4],[-20,2]].forEach(function(p){g.beginPath();g.arc(p[0],p[1],3,0,7);g.fill()});
    g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(-14,-9,6,2.5,-.4,0,7);g.fill()}
  function croissant(g,r){var s=r/26;g.scale(s,s);var seg=[[-24,6,9,-.9],[-14,-3,11,-.5],[0,-6,13,0],[14,-3,11,.5],[24,6,9,.9]];
    seg.forEach(function(q,i){g.fillStyle=i%2?'#d9932f':'#c97a22';g.beginPath();g.ellipse(q[0],q[1],q[2],q[2]*1.15,q[3],0,7);g.fill();g.fillStyle='rgba(255,230,170,.45)';g.beginPath();g.ellipse(q[0]-2,q[1]-4,q[2]*.5,q[2]*.3,q[3],0,7);g.fill()})}
  function barbe(g,r){var s=r/28;g.scale(s,s);g.fillStyle='#f4efe2';g.fillRect(-2,4,4,32);
    [[-10,-4,13],[8,-6,14],[0,-16,14],[-12,-18,10],[12,-20,10],[0,2,12]].forEach(function(c,i){g.fillStyle=i%2?'#f7b6d6':'#fac8e1';g.beginPath();g.arc(c[0],c[1],c[2],0,7);g.fill()});
    g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(-6,-16,5,0,7);g.fill()}
  function salade(g,r){var s=r/28;g.scale(s,s);g.fillStyle='#e8e2d4';g.beginPath();g.ellipse(0,10,28,10,0,0,7);g.fill();g.fillStyle='#cfc8b8';g.beginPath();g.ellipse(0,13,22,6,0,0,Math.PI);g.fill();
    ['#58b84a','#3f9a3a','#79cf5e'].forEach(function(c,i){g.fillStyle=c;for(var k=0;k<4;k++){g.beginPath();g.ellipse(-16+k*11,0-i*4,10,7,(k-1.5)*.5,0,7);g.fill()}});
    g.fillStyle='#e2361b';g.beginPath();g.arc(-6,-6,4,0,7);g.arc(8,-3,4,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(1,-10,2.5,0,7);g.fill()}
  function facture(g,r){var s=r/26;g.scale(s,s);g.rotate(Math.sin(S.t*6)*.15);g.fillStyle='#fff';g.beginPath();g.moveTo(-18,-24);g.lineTo(18,-24);g.lineTo(18,22);for(var i=0;i<6;i++)g.lineTo(18-i*6-3,i%2?18:24);g.lineTo(-18,22);g.closePath();g.fill();
    g.strokeStyle=INK;g.lineWidth=2;g.stroke();g.fillStyle=INK;g.font='800 9px "IBM Plex Mono",monospace';g.textAlign='center';g.fillText('FACTURE',0,-12);g.fillStyle='#bbb';g.fillRect(-12,-6,24,2);g.fillStyle=RED;g.font='800 14px "IBM Plex Mono",monospace';g.fillText('-15€',0,12)}
  function piece(g,r){g.scale(Math.abs(Math.cos(S.t*4))*.7+.3,1);g.fillStyle='#c4921a';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle=YEL;g.beginPath();g.arc(0,0,r*.8,0,7);g.fill();
    g.strokeStyle='#e0a820';g.lineWidth=2;g.beginPath();g.arc(0,0,r*.62,0,7);g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(-r*.35,-r*.35,r*.22,r*.12,-.7,0,7);g.fill();
    g.fillStyle='#8a6a10';g.font='800 '+(r*.8|0)+'px "IBM Plex Mono",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('10',0,1);g.textBaseline='alphabetic'}
  function billet(g,r){var s=r/26;g.scale(s,s);g.rotate(Math.sin(S.t*5)*.2);g.fillStyle='#2e8f4e';rr(g,-28,-15,56,30,4);g.fill();g.fillStyle='#7ad69a';rr(g,-25,-12,50,24,3);g.fill();
    g.fillStyle='#2e8f4e';g.beginPath();g.arc(0,0,8,0,7);g.fill();g.fillStyle='#d8f5e2';g.font='800 9px "IBM Plex Mono",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('30',0,1);
    g.fillStyle='#2e8f4e';g.fillText('€',-18,-4);g.fillText('€',18,5);g.textBaseline='alphabetic'}
  function bonus(g,r,t){var s=r/24;g.scale(s,s);g.fillStyle=t==='aspi'?'#3a6ad8':'#7c46c8';g.beginPath();g.arc(0,0,24,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,20,0,7);g.stroke();
    if(t==='aspi'){g.save();g.rotate(-S.t*6);g.lineWidth=3;g.beginPath();for(var i=0;i<40;i++){var a=i*.4,d=1+i*.38;g.lineTo(Math.cos(a)*d,Math.sin(a)*d)}g.stroke();g.restore()}
    else{g.fillStyle='#fff';g.font='800 9px "IBM Plex Mono",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('GRATUIT',0,1);g.textBaseline='alphabetic'}}
  var DRAW={burger:function(g,r){burger(g,r)},maxi:maxi,dore:function(g,r){burger(g,r,true)},frites:frites,shake:shake,soda:soda,hotdog:hotdog,pizza:pizza,glace:glace,cookie:cookie,sushi:sushi,ramen:ramen,donut:donut,kebab:kebab,tacos:tacos,poulet:poulet,croissant:croissant,barbe:barbe,salade:salade,facture:facture,piece:piece,billet:billet};
  function item(g,o){
    /* ombre au sol : aide à viser */
    var k=Math.max(0,Math.min(1,o.y/FLOOR));g.fillStyle='rgba(0,0,0,'+(.05+k*.14)+')';g.beginPath();g.ellipse(o.x,FLOOR+3,o.r*(.5+k*.5),4+k*3,0,0,7);g.fill();
    var sp=o.t==='dore'||o.t==='aspi'||o.t==='coupon'||o.t==='billet';
    if(sp){g.save();g.globalAlpha=.35+Math.sin(S.t*8)*.15;var gl=g.createRadialGradient(o.x,o.y,o.r*.3,o.x,o.y,o.r*1.8);gl.addColorStop(0,ITEMS[o.t].c);gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.beginPath();g.arc(o.x,o.y,o.r*1.8,0,7);g.fill();g.restore()}
    g.save();g.translate(o.x,o.y);g.rotate(o.rot);var f2=DRAW[o.t];if(f2)f2(g,o.r);else bonus(g,o.r,o.t);g.restore()}

  /* ---------- Marzoukeur ---------- */
  function guy(g,x){
    var D=dims(S.shownKg),F=D.F,poor=S.poor,bw=D.bw,bh=D.bh,base=FLOOR,jig=S.jig,bob=S.bob,cy=D.cy-bob,av=S.av||avatar(),skin=hx(av.skin),skinD=dk(av.skin,.84),shirt=poor?'#8a8070':hx(av.topCol),shirtD=poor?'#6a6052':dk(av.topCol,.78);
    g.save();g.translate(x,FLOOR);g.rotate(S.lean*.06);g.translate(-x,-FLOOR);
    g.fillStyle='rgba(20,18,16,.25)';g.beginPath();g.ellipse(x,base+6,bw*.85,12+F*8,0,0,7);g.fill();
    /* jambes et baskets */
    var lw=20+F*40,mv=Math.min(1,Math.abs(S.vx)/300),ls=Math.sin(S.t*14)*mv*7;
    g.fillStyle=poor?'#5a5248':hx(av.botCol);rr(g,x-bw*.38-lw/2,base-48+ls,lw,48-ls,9);g.fill();rr(g,x+bw*.38-lw/2,base-48-ls,lw,48+ls,9);g.fill();
    g.fillStyle='rgba(0,0,0,.15)';rr(g,x+bw*.38,base-48-ls,lw/2,48+ls,9);g.fill();
    g.fillStyle=hx(av.shoeCol);g.beginPath();g.ellipse(x-bw*.38-4,base-4+Math.min(0,ls),lw*.75,10,0,0,7);g.ellipse(x+bw*.38+4,base-4+Math.min(0,-ls),lw*.75,10,0,0,7);g.fill();
    g.fillStyle=RED;g.fillRect(x-bw*.38-lw*.6,base-6+Math.min(0,ls),lw*1.1,3);g.fillRect(x+bw*.38-lw*.5,base-6+Math.min(0,-ls),lw*1.1,3);
    /* corps qui ballotte */
    var sx=1+jig*.06,sy=1-jig*.05;g.save();g.translate(x,cy+bh/2);g.scale(sx,sy);g.translate(-x,-(cy+bh/2));
    g.fillStyle=shirtD;g.beginPath();g.ellipse(x,cy+4,bw+2,bh/2+12,0,0,7);g.fill();
    g.fillStyle=shirt;g.beginPath();g.ellipse(x,cy,bw,bh/2+10,0,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.ellipse(x-bw*.35,cy-bh*.2,bw*.35,bh*.22,-.4,0,7);g.fill();
    g.fillStyle='rgba(0,0,0,.08)';g.beginPath();g.ellipse(x+bw*.45,cy+bh*.1,bw*.4,bh*.4,.3,0,7);g.fill();
    if(poor){g.fillStyle='#6a6052';[[-.4,-.1],[.3,.2],[.1,-.35]].forEach(function(p){g.beginPath();g.ellipse(x+p[0]*bw,cy+p[1]*bh,10+F*10,7+F*6,.6,0,7);g.fill()})}
    if(F>.08){g.fillStyle=skin;g.beginPath();g.ellipse(x,cy+bh*.28,bw*.62,bh*.22*Math.min(1,F*3),0,0,Math.PI);g.fill();g.fillStyle=skinD;g.beginPath();g.ellipse(x,cy+bh*.32,4,3,0,0,7);g.fill()}
    if(!poor){g.fillStyle=CR;var fs=Math.round(13+F*14);g.font='400 '+fs+'px "Anton","Inter Tight",sans-serif';g.textAlign='center';g.fillText('MARZOUKEUR',x,cy-bh*.05)}
    g.restore();
    /* bras : ils se tendent vers la bouffe qui arrive, et se lèvent quand il mange */
    var hr=D.hr,hy=D.hy-bob-jig*3,ay=cy-bh*.15,up=S.mouth>0?1:0,w=Math.sin(S.t*8)*(.15+up*.5),al=hr*.9+40;
    var lhx=x-bw-14,lhy=ay-34-up*24-w*20,rhx=x+bw+14,rhy=ay-34-up*24+w*20;
    if(S.reach>.01&&!poor){var side=S.rx<x?-1:1,sxh=x+side*bw*.9,dx=S.rx-sxh,dy=S.ry-ay,dl=Math.hypot(dx,dy)||1,m=Math.min(al,dl),tx=sxh+dx/dl*m,ty2=ay+dy/dl*m;
      if(side<0){lhx+=(tx-lhx)*S.reach;lhy+=(ty2-lhy)*S.reach}else{rhx+=(tx-rhx)*S.reach;rhy+=(ty2-rhy)*S.reach}}
    g.strokeStyle=skin;g.lineCap='round';g.lineWidth=16+F*22;
    g.beginPath();g.moveTo(x-bw*.9,ay);g.quadraticCurveTo(x-bw*1.05-20,ay-10,lhx,lhy);g.stroke();
    g.beginPath();g.moveTo(x+bw*.9,ay);g.quadraticCurveTo(x+bw*1.05+20,ay-10,rhx,rhy);g.stroke();
    g.strokeStyle=shirt;g.lineWidth=18+F*24;g.beginPath();g.moveTo(x-bw*.88,ay);g.lineTo(x-bw*.98-6,ay-4);g.moveTo(x+bw*.88,ay);g.lineTo(x+bw*.98+6,ay-4);g.stroke();
    g.fillStyle=skin;g.beginPath();g.arc(lhx,lhy,10+F*8,0,7);g.arc(rhx,rhy,10+F*8,0,7);g.fill();
    /* tête */
    if(F>.15){g.fillStyle=skinD;g.beginPath();g.ellipse(x,hy+hr*.85,hr*(.8+F*.6),hr*.32,0,0,7);g.fill()}
    var rxh=hr*(1+F*.35),puff=S.chew>0?Math.abs(Math.sin(S.t*22))*hr*.08:0;
    g.fillStyle=skin;g.beginPath();g.ellipse(x,hy,rxh+puff,hr,0,0,7);g.fill();
    g.beginPath();g.arc(x-rxh*.98,hy+2,hr*.2,0,7);g.arc(x+rxh*.98,hy+2,hr*.2,0,7);g.fill();
    g.fillStyle='rgba(226,54,27,'+(.18+F*.3)+')';g.beginPath();g.ellipse(x-hr*.62,hy+hr*.2,hr*.24+puff,hr*.16+puff*.6,0,0,7);g.ellipse(x+hr*.62,hy+hr*.2,hr*.24+puff,hr*.16+puff*.6,0,0,7);g.fill();
    hairDraw(g,x,hy,rxh,hr,av,poor);
    if(av.beard==='courte'||av.beard==='longue'){g.fillStyle=dk(av.hairCol,av.beard==='courte'?1.25:1);g.globalAlpha=av.beard==='courte'?.55:.95;g.beginPath();g.ellipse(x,hy+hr*.5,hr*(.85+F*.3),hr*(av.beard==='longue'?.62:.45),0,0,Math.PI);g.fill();g.globalAlpha=1}
    else if(av.beard==='bouc'){g.fillStyle=hx(av.hairCol);g.beginPath();g.ellipse(x,hy+hr*.8,hr*.16,hr*.16,0,0,7);g.fill()}
    /* yeux : regardent la bouffe la plus proche, clignent */
    var ey=hy-hr*.12,ex=hr*.36,blink=S.blink<.12,lx2=S.reach>.01?Math.max(-1,Math.min(1,(S.rx-x)/150))*2.5:0,ly2=S.reach>.01?-2.5:0;g.fillStyle=INK;g.strokeStyle=INK;g.lineWidth=3;
    if(S.face<0||poor){g.beginPath();g.moveTo(x-ex-8,ey-4);g.lineTo(x-ex+8,ey+2);g.moveTo(x+ex+8,ey-4);g.lineTo(x+ex-8,ey+2);g.stroke()}
    else if(blink){g.beginPath();g.moveTo(x-ex-6,ey);g.lineTo(x-ex+6,ey);g.moveTo(x+ex-6,ey);g.lineTo(x+ex+6,ey);g.stroke()}
    else{g.fillStyle='#fff';g.beginPath();g.ellipse(x-ex,ey,8,9,0,0,7);g.ellipse(x+ex,ey,8,9,0,0,7);g.fill();g.fillStyle=hx(av.eyes);g.beginPath();g.arc(x-ex+lx2,ey+1+ly2,5.5,0,7);g.arc(x+ex+lx2,ey+1+ly2,5.5,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(x-ex+lx2,ey+1+ly2,2.8,0,7);g.arc(x+ex+lx2,ey+1+ly2,2.8,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-ex+1.8+lx2,ey-1.8+ly2,1.8,0,7);g.arc(x+ex+1.8+lx2,ey-1.8+ly2,1.8,0,7);g.fill();
      if(S.combo>=5){g.fillStyle=YEL;g.font='14px sans-serif';g.textAlign='center';g.fillText('★',x-ex,ey+5);g.fillText('★',x+ex,ey+5)}}
    g.strokeStyle=dk(av.hairCol,1);g.lineWidth=3;g.beginPath();var eb=S.face<0||poor?4:S.reach>.5?-3:0;g.moveTo(x-ex-8,ey-13+eb);g.lineTo(x-ex+7,ey-14-eb*.3);g.moveTo(x+ex+8,ey-13+eb);g.lineTo(x+ex-7,ey-14-eb*.3);g.stroke();
    if((av.acc==='lunettes'||(av.lunettes&&av.lunettes!=='aucune'))&&!poor){g.strokeStyle=hx(av.glassCol||av.accCol);g.lineWidth=3;g.beginPath();g.arc(x-ex,ey,11,0,7);g.moveTo(x+ex+11,ey);g.arc(x+ex,ey,11,0,7);g.moveTo(x-ex+11,ey);g.lineTo(x+ex-11,ey);g.stroke()}
    /* bouche : grande ouverte quand ça arrive, mâche après */
    var my=hy+hr*.42;g.fillStyle='#7a1a10';
    var open=S.aspi>0?1:S.mouth>0?Math.min(1,S.mouth*3):S.reach>.4?S.reach*.7:S.chew>0?(Math.sin(S.t*22)*.5+.5)*.35:0;
    if(open>.03){g.beginPath();g.ellipse(x,my,hr*.34,hr*.26*open+3,0,0,7);g.fill();g.fillStyle='#e2617a';g.beginPath();g.ellipse(x,my+hr*.12*open,hr*.18,hr*.08*open+1,0,0,7);g.fill();
      g.fillStyle='#fff';g.fillRect(x-hr*.16,my-hr*.26*open-1,hr*.32,Math.max(1,hr*.07*open))}
    else if(S.face<0||poor){g.lineWidth=4;g.strokeStyle='#7a1a10';g.beginPath();g.arc(x,my+12,hr*.25,Math.PI*1.15,Math.PI*1.85);g.stroke()}
    else{g.lineWidth=4;g.strokeStyle='#7a1a10';g.beginPath();g.arc(x,my-6,hr*.25,Math.PI*.15,Math.PI*.85);g.stroke()}
    if(F>.45&&!poor){g.fillStyle='#8fd0ff';var sw=(S.t*1.3)%1;g.globalAlpha=1-sw;g.beginPath();g.ellipse(x+hr*1.1,hy-hr*.2+sw*30,3,5,0,0,7);g.fill();g.globalAlpha=1}
    if(S.aspi>0){g.fillStyle='rgba(58,106,216,'+(.12+Math.sin(S.t*20)*.05)+')';g.beginPath();g.moveTo(x-12,my);g.lineTo(x-200,0);g.lineTo(x+200,0);g.lineTo(x+12,my);g.fill()}
    g.restore();
  }
  function hairDraw(g,x,hy,rx,ry,av,poor){var hc=poor?'#4a4038':hx(av.hairCol),hd=poor?'#3a3028':dk(av.hairCol,.7),hz=av.hair;
    if(av.acc==='casquette'&&!poor){g.fillStyle=hx(av.accCol);g.beginPath();g.ellipse(x,hy-ry*.5,rx*1.04,ry*.6,0,Math.PI,0);g.fill();g.beginPath();g.ellipse(x+rx*.5,hy-ry*.5,rx*.85,ry*.14,0,0,7);g.fill();
      g.fillStyle=RED;g.font='400 '+Math.round(ry*.5)+'px "Anton",sans-serif';g.textAlign='center';g.fillText('M',x,hy-ry*.62);return}
    if(hz==='long'&&!poor){g.fillStyle=hd;rr(g,x-rx*1.08,hy-ry*.4,rx*.42,ry*1.7,ry*.2);g.fill();rr(g,x+rx*.66,hy-ry*.4,rx*.42,ry*1.7,ry*.2);g.fill()}
    if(hz==='afro'||hz==='boucle'){g.fillStyle=hc;var n=hz==='afro'?11:9,R=hz==='afro'?ry*.42:ry*.3;for(var i=0;i<n;i++){var a=Math.PI*(1.0+i/(n-1)),rr2=hz==='afro'?1.08:.95;g.beginPath();g.arc(x+Math.cos(a)*rx*rr2,hy-ry*.15+Math.sin(a)*ry*rr2,R,0,7);g.fill()}
      if(hz==='afro'){g.beginPath();g.ellipse(x,hy-ry*.75,rx*1.05,ry*.55,0,0,7);g.fill()}return}
    var top=hz==='rase'?.5:hz==='crete'?.45:.62;
    g.fillStyle=hz==='rase'||hz==='crete'||hz==='degrade'?dk(av.hairCol,.95):hc;if(hz==='rase')g.globalAlpha=.55;
    g.beginPath();g.ellipse(x,hy-ry*.12,rx*1.02,ry*.98,0,Math.PI*(1+(1-top)*.5),Math.PI*(2-(1-top)*.5));g.closePath();g.fill();g.globalAlpha=1;
    if(hz==='crete'){g.fillStyle=hc;for(var j=0;j<5;j++){var cx=x-rx*.3+j*rx*.15;g.beginPath();g.moveTo(cx-rx*.08,hy-ry*.8);g.lineTo(cx,hy-ry*(1.35+(j===2?.12:0)));g.lineTo(cx+rx*.08,hy-ry*.8);g.fill()}return}
    if(hz==='rase')return;
    g.fillStyle=hc;var nt=6;for(var q=0;q<nt;q++){var u=q/(nt-1)-.5,fx=x+u*rx*1.5+(hz==='meche'?rx*.12:0),fy=hy-ry*(.58-Math.abs(u)*.2);g.beginPath();g.moveTo(fx-rx*.17,fy-ry*.12);g.lineTo(fx+(hz==='meche'?rx*.2:u*rx*.15),fy+ry*.26);g.lineTo(fx+rx*.17,fy-ry*.12);g.fill()}
    g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;g.beginPath();g.arc(x-rx*.2,hy-ry*.3,ry*.75,Math.PI*1.25,Math.PI*1.55);g.stroke();
    if(hz==='chignon'||hz==='queue'){g.fillStyle=hc;g.beginPath();g.arc(x+(hz==='queue'?rx*.95:0),hy-ry*(hz==='queue'?.2:1.05),ry*.3,0,7);g.fill()}
    if(hz==='tresses'){g.fillStyle=hc;[-1,1].forEach(function(s){for(var k=0;k<5;k++){g.beginPath();g.arc(x+s*rx*.98,hy+k*ry*.22,ry*.12,0,7);g.fill()}})}}

  /* ---------- décors des 6 maps ---------- */
  function neon(g,txt,col){var on=Math.sin(S.t*3)>-.85;g.save();g.font='400 40px "Anton","Inter Tight",sans-serif';g.textAlign='center';g.shadowColor=col;g.shadowBlur=on?20:0;g.fillStyle=on?col:'#8a8078';g.fillText(txt.toUpperCase(),W/2,64);g.restore()}
  function lamp(g,lx,col){g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(lx,0);g.lineTo(lx,96);g.stroke();g.fillStyle='rgba(243,198,35,.13)';g.beginPath();g.moveTo(lx-22,118);g.lineTo(lx+22,118);g.lineTo(lx+90,FLOOR);g.lineTo(lx-90,FLOOR);g.closePath();g.fill();
    g.fillStyle=col;g.beginPath();g.moveTo(lx-24,118);g.lineTo(lx+24,118);g.lineTo(lx+10,96);g.lineTo(lx-10,96);g.closePath();g.fill();g.fillStyle='#fff6c8';g.beginPath();g.ellipse(lx,119,12,4,0,0,7);g.fill()}
  var BG={
    burger:function(g){g.fillStyle=CR;g.fillRect(0,0,W,H);g.fillStyle='#e8e0d0';for(var x=0;x<W;x+=60)for(var y=0;y<FLOOR;y+=60)if((x+y)/60%2)g.fillRect(x,y,60,60);
      g.fillStyle='#d8cfbf';g.fillRect(0,392,W,108);g.fillStyle=RED;g.fillRect(0,392,W,8);g.fillStyle='#c4baa8';for(var i=0;i<8;i++)g.fillRect(40+i*120,410,80,4);
      lamp(g,330,RED);lamp(g,630,RED);g.fillStyle=INK;g.fillRect(0,FLOOR,W,40);g.fillStyle=RED;g.fillRect(0,FLOOR,W,6)},
    pizza:function(g){var gr=g.createLinearGradient(0,0,0,FLOOR);gr.addColorStop(0,'#f6e7cc');gr.addColorStop(1,'#ecd3a8');g.fillStyle=gr;g.fillRect(0,0,W,H);
      g.fillStyle='#c46a46';for(var y=330,row=0;y<FLOOR;y+=22,row++)for(var x=(row%2)*30-30;x<W;x+=60){rr(g,x+2,y+2,56,18,3);g.fill()}
      g.fillStyle='#8a3a22';g.beginPath();g.moveTo(340,332);g.arc(480,332,140,Math.PI,0);g.closePath();g.fill();g.strokeStyle='#6a2a18';g.lineWidth=3;for(var a=0;a<9;a++){var an=Math.PI+a*Math.PI/8;g.beginPath();g.moveTo(480+Math.cos(an)*80,332+Math.sin(an)*80);g.lineTo(480+Math.cos(an)*140,332+Math.sin(an)*140);g.stroke()}
      g.fillStyle='#1a0e08';g.beginPath();g.moveTo(410,332);g.arc(480,332,70,Math.PI,0);g.closePath();g.fill();
      var fl=.7+.3*Math.sin(S.t*13)*Math.sin(S.t*7),gl=g.createRadialGradient(480,320,5,480,320,90);gl.addColorStop(0,'rgba(255,170,40,'+(.85*fl)+')');gl.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=gl;g.beginPath();g.arc(480,320,90,0,7);g.fill();
      for(var f=0;f<5;f++){var fx=440+f*20,fh=22+Math.sin(S.t*11+f*2)*8;g.fillStyle=f%2?'#ffb02e':'#ff6a1e';g.beginPath();g.moveTo(fx-9,332);g.quadraticCurveTo(fx-4,332-fh*.6,fx,332-fh);g.quadraticCurveTo(fx+4,332-fh*.6,fx+9,332);g.fill()}
      for(var i=0;i<16;i++){g.fillStyle=['#2e9a4a','#fff','#d22f27'][i%3];g.fillRect(i*60,86,60,16);g.beginPath();g.arc(i*60+30,102,30,0,Math.PI);g.fill()}
      g.fillStyle='#6b3f22';g.fillRect(0,FLOOR,W,40);g.strokeStyle='#583118';g.lineWidth=2;for(var p=0;p<W;p+=80){g.beginPath();g.moveTo(p,FLOOR);g.lineTo(p+20,H);g.stroke()}g.fillStyle='#2e9a4a';g.fillRect(0,FLOOR,W,5)},
    sushi:function(g){var gr=g.createLinearGradient(0,0,0,FLOOR);gr.addColorStop(0,'#141a33');gr.addColorStop(1,'#3b2747');g.fillStyle=gr;g.fillRect(0,0,W,H);
      for(var x=20;x<W;x+=130){g.fillStyle='rgba(255,236,200,.09)';g.fillRect(x,150,110,230);g.strokeStyle='rgba(255,236,200,.2)';g.lineWidth=2;g.strokeRect(x,150,110,230);g.beginPath();g.moveTo(x+55,150);g.lineTo(x+55,380);for(var y=196;y<380;y+=46){g.moveTo(x,y);g.lineTo(x+110,y)}g.stroke()}
      [[250,0],[710,1.3]].forEach(function(L){var sw=Math.sin(S.t*1.6+L[1])*.1;g.save();g.translate(L[0],0);g.rotate(sw);g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,112);g.stroke();
        var gl=g.createRadialGradient(0,155,8,0,155,90);gl.addColorStop(0,'rgba(255,120,80,.45)');gl.addColorStop(1,'rgba(255,60,40,0)');g.fillStyle=gl;g.beginPath();g.arc(0,155,90,0,7);g.fill();
        g.fillStyle='#d8321f';g.beginPath();g.ellipse(0,155,30,40,0,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.5;for(var k=-2;k<=2;k++){g.beginPath();g.ellipse(0,155,Math.abs(k)*9+2,40,0,0,7);g.stroke()}
        g.fillStyle='#111';g.fillRect(-14,110,28,8);g.fillRect(-14,192,28,8);g.fillStyle='#ffe9b0';g.font='700 14px serif';g.textAlign='center';g.fillText('寿',0,160);g.restore()});
      g.fillStyle='#6b4226';g.fillRect(0,388,W,112);g.fillStyle='#8a5a34';g.fillRect(0,388,W,10);g.fillStyle='rgba(0,0,0,.15)';for(var b=0;b<W;b+=96)g.fillRect(b,398,3,102);
      g.fillStyle='#2a1a12';g.fillRect(0,FLOOR,W,40);g.fillStyle='#ff4f8b';g.fillRect(0,FLOOR,W,4)},
    kebab:function(g){var gr=g.createLinearGradient(0,0,0,FLOOR);gr.addColorStop(0,'#2a1a40');gr.addColorStop(.55,'#8a3a6a');gr.addColorStop(1,'#ff9a5a');g.fillStyle=gr;g.fillRect(0,0,W,H);
      for(var i=0;i<11;i++){var bx=i*92-10,bh=150+((i*73)%5)*34;g.fillStyle=i%2?'#2a1f33':'#33263d';g.fillRect(bx,FLOOR-bh,86,bh);g.fillStyle='rgba(255,210,110,.75)';for(var wy=FLOOR-bh+16;wy<FLOOR-30;wy+=30)for(var wx=bx+10;wx<bx+76;wx+=22)if(((wx*7+wy*3+i)%5)<2)g.fillRect(wx,wy,12,16)}
      g.fillStyle='#3a1c14';g.fillRect(300,150,360,280);g.fillStyle='#ffb02e';g.fillRect(300,150,360,8);g.fillStyle='rgba(255,200,120,.25)';g.fillRect(312,166,336,250);
      var hg=g.createRadialGradient(440,270,10,440,270,90);hg.addColorStop(0,'rgba(255,120,30,.6)');hg.addColorStop(1,'rgba(255,80,20,0)');g.fillStyle=hg;g.fillRect(340,170,160,220);
      g.fillStyle='#999';g.fillRect(478,170,4,230);g.save();g.beginPath();g.moveTo(446,190);g.lineTo(514,190);g.lineTo(500,370);g.lineTo(460,370);g.closePath();g.clip();g.fillStyle='#9a5a2a';g.fillRect(440,186,80,190);
      g.fillStyle='#7a3f1a';var off=(S.t*30)%14;for(var s2=-1;s2<8;s2++)g.fillRect(440+s2*14+off,186,6,190);g.fillStyle='rgba(255,200,120,.25)';g.fillRect(446,186,14,190);g.restore();
      g.fillStyle='#e0702a';g.fillRect(420,200,8,160);g.fillStyle='rgba(255,140,40,.6)';g.fillRect(428,200,4,160);
      g.fillStyle='#5a5a62';g.fillRect(0,FLOOR,W,40);g.fillStyle='#77777f';g.fillRect(0,FLOOR,W,6);g.strokeStyle='#4a4a52';g.lineWidth=2;for(var p=0;p<W;p+=120){g.beginPath();g.moveTo(p,FLOOR+6);g.lineTo(p,H);g.stroke()}},
    fete:function(g){var gr=g.createLinearGradient(0,0,0,FLOOR);gr.addColorStop(0,'#6cc4ff');gr.addColorStop(1,'#d6f1ff');g.fillStyle=gr;g.fillRect(0,0,W,H);
      g.fillStyle='rgba(255,255,255,.85)';[[120,170],[520,130],[860,190]].forEach(function(c,i){var cx=(c[0]+S.t*(8+i*3))%(W+200)-100;g.beginPath();g.arc(cx,c[1],22,0,7);g.arc(cx+24,c[1]-10,26,0,7);g.arc(cx+50,c[1],20,0,7);g.fill()});
      var wx=720,wy=250,R=150;g.strokeStyle='#5a4a7a';g.lineWidth=6;g.beginPath();g.moveTo(wx-90,FLOOR);g.lineTo(wx,wy);g.lineTo(wx+90,FLOOR);g.stroke();
      g.strokeStyle='#7c46c8';g.lineWidth=5;g.beginPath();g.arc(wx,wy,R,0,7);g.stroke();g.lineWidth=2;var rot=S.t*.25;for(var k=0;k<10;k++){var a=rot+k*Math.PI/5;g.beginPath();g.moveTo(wx,wy);g.lineTo(wx+Math.cos(a)*R,wy+Math.sin(a)*R);g.stroke()}
      var cc=[RED,YEL,'#3a6ad8',GRN,'#f08bb0'];for(var k2=0;k2<10;k2++){var a2=rot+k2*Math.PI/5,cx2=wx+Math.cos(a2)*R,cy2=wy+Math.sin(a2)*R;g.fillStyle=cc[k2%5];rr(g,cx2-12,cy2,24,20,5);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(cx2-8,cy2+4,16,6)}
      g.fillStyle='#5a4a7a';g.beginPath();g.arc(wx,wy,10,0,7);g.fill();
      [[170,'#e2361b'],[400,'#3a6ad8']].forEach(function(T){var tx=T[0];for(var s=0;s<6;s++){g.fillStyle=s%2?'#fff':T[1];g.beginPath();g.moveTo(tx,230);g.lineTo(tx-90+s*30,300);g.lineTo(tx-60+s*30,300);g.closePath();g.fill();g.fillRect(tx-90+s*30,300,30,100)}
        g.fillStyle='rgba(0,0,0,.25)';g.fillRect(tx-40,330,80,70);g.fillStyle=YEL;g.beginPath();g.moveTo(tx,212);g.lineTo(tx+16,220);g.lineTo(tx,228);g.fill();g.fillStyle='#333';g.fillRect(tx-1,212,2,20)});
      g.strokeStyle='#333';g.lineWidth=1.5;g.beginPath();g.moveTo(0,118);g.quadraticCurveTo(W/2,168,W,118);g.stroke();for(var b=0;b<24;b++){var t2=b/23,bx2=t2*W,by2=118+(1-(2*t2-1)*(2*t2-1))*25;g.fillStyle=((b+Math.floor(S.t*4))%3)?cc[b%5]:'#fff8d0';g.beginPath();g.arc(bx2,by2+5,5,0,7);g.fill()}
      g.fillStyle='#3e9a3a';g.fillRect(0,FLOOR,W,40);g.fillStyle='#5cbf4a';g.fillRect(0,FLOOR,W,6)},
    space:function(g){var gr=g.createLinearGradient(0,0,0,FLOOR);gr.addColorStop(0,'#05051a');gr.addColorStop(1,'#1a1240');g.fillStyle=gr;g.fillRect(0,0,W,H);
      for(var i=0;i<130;i++){var sx=(i*137.5)%W,sy=(i*91.3)%FLOOR,tw=.4+.6*Math.abs(Math.sin(S.t*2+i));g.fillStyle='rgba(255,255,255,'+tw+')';g.fillRect(sx,sy,i%7?1.5:2.5,i%7?1.5:2.5)}
      var px=790,py=230;g.fillStyle='#e0703a';g.beginPath();g.arc(px,py,62,0,7);g.fill();g.fillStyle='#f39a5a';g.beginPath();g.arc(px-10,py-10,52,0,7);g.fill();g.fillStyle='rgba(120,40,20,.3)';g.fillRect(px-60,py-8,120,8);g.fillRect(px-55,py+16,110,6);
      g.strokeStyle='rgba(255,220,170,.75)';g.lineWidth=5;g.beginPath();g.ellipse(px,py,100,22,-.25,0,7);g.stroke();
      g.fillStyle='#c8c8d8';g.beginPath();g.arc(170,240,30,0,7);g.fill();g.fillStyle='#a8a8bc';g.beginPath();g.arc(160,232,6,0,7);g.arc(180,250,4,0,7);g.fill();
      var ss=(S.t*.6)%4;if(ss<1){g.strokeStyle='rgba(255,255,255,'+(1-ss)+')';g.lineWidth=2;g.beginPath();g.moveTo(100+ss*500,90+ss*120);g.lineTo(60+ss*500,80+ss*120);g.stroke()}
      g.fillStyle='#8a8a96';g.fillRect(0,FLOOR,W,40);g.fillStyle='#a8a8b4';g.fillRect(0,FLOOR,W,5);g.fillStyle='#74748a';[[80,518],[300,524],[560,514],[820,522]].forEach(function(c){g.beginPath();g.ellipse(c[0],c[1],24,5,0,0,7);g.fill()})}
  };
  function scene(g){
    if(S.poor){var sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,'#5a6470');sk.addColorStop(1,'#8a8f94');g.fillStyle=sk;g.fillRect(0,0,W,H);
      g.fillStyle='#3a3a40';for(var i=0;i<8;i++)g.fillRect(i*130-20,120+(i%3)*30,110,400);g.fillStyle='#6a6a6e';g.fillRect(0,FLOOR,W,40);
      g.strokeStyle='rgba(200,210,220,.5)';g.lineWidth=1.5;for(var r=0;r<90;r++){var rx=(r*97+S.t*330)%W,ry=(r*53+S.t*500)%H;g.beginPath();g.moveTo(rx,ry);g.lineTo(rx-4,ry+14);g.stroke()}return}
    var M=MAPS[S.map];BG[M.k](g);neon(g,M.n,M.neon);
    /* menu de la map (à gauche) et record (à droite) */
    g.fillStyle='rgba(20,18,16,.88)';rr(g,24,126,170,100,10);g.fill();g.fillStyle=YEL;g.font='700 10px "IBM Plex Mono",monospace';g.textAlign='left';g.fillText('AU MENU',38,146);
    g.font='700 11px "IBM Plex Mono",monospace';M.menu.forEach(function(k,i){g.fillStyle=CR;g.textAlign='left';g.fillText(ITEMS[k].n.toUpperCase(),38,166+i*17);g.textAlign='right';g.fillText((-ITEMS[k].eur)+'€',180,166+i*17)});
    g.fillStyle='rgba(20,18,16,.88)';rr(g,W-194,126,170,100,10);g.fill();g.fillStyle=YEL;g.font='700 10px "IBM Plex Mono",monospace';g.textAlign='left';g.fillText('RECORD',W-180,146);g.fillStyle=CR;g.font='400 30px "Anton",sans-serif';g.fillText((S.rec||0)+' KG',W-180,186);
    g.fillStyle='rgba(241,236,226,.6)';g.font='700 10px "IBM Plex Mono",monospace';g.fillText('MAP '+(S.map+1)+'/'+MAPS.length+(S.lap?' · TOUR '+(S.lap+1):''),W-180,210);
    for(var b=4;b<FANS.length;b++)fan(g,FANS[b],b);for(var f=0;f<4;f++)fan(g,FANS[f],f)}

  /* ---------- interface dessinée ---------- */
  function hudDraw(g){var M=MAPS[S.map];
    /* porte-monnaie */
    g.fillStyle='rgba(20,18,16,.86)';rr(g,16,12,236,64,14);g.fill();
    var cx=46,cyy=44,fl=S.eurFlash>0?1+S.eurFlash*.6:1;g.save();g.translate(cx,cyy);g.scale(fl,fl);g.fillStyle='#c4921a';g.beginPath();g.arc(0,0,16,0,7);g.fill();g.fillStyle=YEL;g.beginPath();g.arc(0,0,12.5,0,7);g.fill();g.fillStyle='#8a6a10';g.font='800 13px "IBM Plex Mono",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('€',0,1);g.textBaseline='alphabetic';g.restore();
    g.fillStyle='rgba(241,236,226,.6)';g.font='700 10px "IBM Plex Mono",monospace';g.textAlign='left';g.fillText('PORTE-MONNAIE',72,32);
    g.fillStyle=S.eur<25?RED:CR;g.font='400 28px "Anton",sans-serif';g.fillText(Math.round(S.eur)+' €',72,62);
    g.fillStyle='rgba(255,255,255,.12)';rr(g,160,52,80,8,4);g.fill();g.fillStyle=S.eur<25?RED:GRN;rr(g,160,52,80*Math.min(1,S.eur/200),8,4);g.fill();
    var by=84;[['aspi','ASPIRATEUR','#3a6ad8',6],['coupon','TOUT GRATUIT','#7c46c8',8]].forEach(function(b){if(S[b[0]]>0){g.fillStyle='rgba(20,18,16,.75)';rr(g,16,by,236,18,9);g.fill();g.fillStyle=b[2];rr(g,16,by,236*S[b[0]]/b[3],18,9);g.fill();g.fillStyle='#fff';g.font='700 10px "IBM Plex Mono",monospace';g.textAlign='left';g.fillText(b[1],26,by+13);by+=22}});
    /* poids et progression vers la map suivante */
    var x0=W-292;g.fillStyle='rgba(20,18,16,.86)';rr(g,x0,12,276,64,14);g.fill();
    g.fillStyle=YEL;g.font='700 10px "IBM Plex Mono",monospace';g.textAlign='left';g.fillText((STAGES[stageOf(S.kg)][1]).toUpperCase()+' · TOTAL '+score()+' KG',x0+14,32);
    g.fillStyle=CR;g.font='400 28px "Anton",sans-serif';g.textAlign='right';g.fillText(Math.round(S.shownKg)+' KG',W-30,62);
    var pr=Math.max(0,Math.min(1,(S.kg-KG0)/(KGMAX-KG0))),bx=x0+14,bw=150;g.fillStyle='rgba(255,255,255,.12)';rr(g,bx,48,bw,10,5);g.fill();
    var pg=g.createLinearGradient(bx,0,bx+bw,0);pg.addColorStop(0,GRN);pg.addColorStop(.6,YEL);pg.addColorStop(1,RED);g.fillStyle=pg;rr(g,bx,48,Math.max(10,bw*pr),10,5);g.fill();
    g.fillStyle='rgba(241,236,226,.6)';g.font='700 9px "IBM Plex Mono",monospace';g.textAlign='left';g.fillText(S.map<MAPS.length-1?'MAP SUIVANTE À '+KGMAX+' KG':'NOUVEAU TOUR À '+KGMAX+' KG',bx,70);
    /* combo */
    if(S.combo>1){g.save();g.translate(W-110,290);var sc=1+Math.max(0,S.comboT-1.9)*2;g.scale(sc,sc);g.fillStyle='rgba(20,18,16,.75)';rr(g,-52,-40,104,66,14);g.fill();g.fillStyle=S.combo>=10?RED:S.combo>=5?YEL:CR;g.font='400 38px "Anton",sans-serif';g.textAlign='center';g.fillText('×'+S.combo,0,4);g.fillStyle='rgba(241,236,226,.7)';g.font='700 10px "IBM Plex Mono",monospace';g.fillText(S.combo>=10?'COMBO ×3 KG':S.combo>=5?'COMBO ×2 KG':'COMBO',0,18);g.restore()}}
  function transDraw(g){if(S.trans<=0)return;var p=1-S.trans/TR,M=MAPS[S.transTo],q=p<.25?0:p<.5?(p-.25)/.25:p<.75?1-(p-.5)/.25:0;q=q*q*(3-2*q);
    if(q>0){g.fillStyle=INK;g.beginPath();g.arc(S.x,FLOOR-140,q*1150,0,7);g.fill()}
    if(p>.3&&p<.98){var a=Math.min(1,(p-.3)*6,(0.98-p)*8);g.save();g.globalAlpha=a;g.fillStyle='rgba(20,18,16,.85)';rr(g,W/2-250,180,500,130,18);g.fill();g.strokeStyle=M.neon;g.lineWidth=3;rr(g,W/2-250,180,500,130,18);g.stroke();
      g.textAlign='center';g.fillStyle=YEL;g.font='700 13px "IBM Plex Mono",monospace';g.fillText(S.lap&&S.transTo===S.map&&S.map===MAPS.length-1?'TROP LOURD ! TOUR '+(S.lap+1):'TROP LOURD ! IL REPART À '+KG0+' KG',W/2,212);
      g.fillStyle=M.neon;g.shadowColor=M.neon;g.shadowBlur=16;g.font='400 46px "Anton",sans-serif';g.fillText(M.n.toUpperCase(),W/2,266);g.shadowBlur=0;
      g.fillStyle=CR;g.font='700 12px "IBM Plex Mono",monospace';g.fillText('MAP '+(S.transTo+1)+'/'+MAPS.length+' · +50 € DE BONUS · ARGENT GARDÉ',W/2,294);g.restore()}}

  function catchItem(C,o,my){
    var it=ITEMS[o.t],free=S.coupon>0&&it.eur<0;
    if(o.t==='salade'){S.kg=Math.max(KG0,S.kg+it.kg);S.face=-1;S.combo=0;AU.play('bad');float(o.x,my-40,'BEURK ! '+it.kg+' kg',GRN,1);C.shake(6);return}
    if(o.t==='facture'){S.eur+=it.eur;S.face=-1;S.combo=0;AU.play('bill2');float(o.x,my-40,'FACTURE ! -15 €',RED,1);C.shake(8);return}
    if(o.t==='piece'||o.t==='billet'){var gain=it.eur*(S.combo>=10?2:1);S.eur+=gain;S.earned+=gain;S.eurFlash=.3;AU.play(o.t==='billet'?'bill':'coin');float(o.x,my-40,'+'+gain+' €','#b58a10',o.t==='billet');burst(o.x,o.y,o.t==='billet'?GRN:YEL,10);return}
    if(o.t==='aspi'){S.aspi=6;AU.play('bonus');float(W/2,200,'ASPIRATEUR À BOUFFE !','#3a6ad8',1);S.cheer=1.2;return}
    if(o.t==='coupon'){S.coupon=8;AU.play('bonus');float(W/2,200,'COUPON : TOUT EST GRATUIT !','#7c46c8',1);S.cheer=1.2;return}
    S.combo++;S.comboT=2.2;S.bestCombo=Math.max(S.bestCombo,S.combo);var mult=S.combo>=10?3:S.combo>=5?2:1,kg=it.kg*mult;
    S.kg+=kg;if(!free)S.eur+=it.eur;if(it.eur>0){S.earned+=it.eur;S.eurFlash=.3}S.mouth=.3;S.chew=.6;S.eaten++;S.jigV+=2.5+Math.min(3,kg/4);AU.play('eat',kg>=8);burst(o.x,my,it.c,10);
    float(o.x,my-50,'+'+kg+' kg'+(mult>1?' ×'+mult:'')+(free?' · gratuit':''),o.t==='dore'?'#b58a10':INK,o.t==='dore'||o.t==='maxi');
    if(S.combo===5||S.combo===10){float(W/2,160,'COMBO ×'+(S.combo===10?3:2)+' !',RED,1);AU.play('combo',S.combo);S.cheer=1.5}
    /* pourboire des fans tous les 10 de combo */
    if(S.combo%10===0){var tip=10+S.combo;S.eur+=tip;S.earned+=tip;S.eurFlash=.3;float(W/2,200,'POURBOIRE DES FANS : +'+tip+' €','#b58a10',1);AU.play('coin');say(null,'Tiens, un pourboire !')}
    if(o.t==='maxi'||o.t==='dore')C.shake(4);
  }
  function nextMap(C){var last=S.map>=MAPS.length-1;S.bank+=S.kg-KG0;S.kg=KG0;S.trans=TR;S.transTo=last?S.map:S.map+1;if(last)S.lap++;
    S.items=[];S.eur+=50;S.earned+=50;S.eurFlash=.4;S.combo=0;S.stage=0;S.aspi=0;S.coupon=0;S.run*=.7;S.tgt=null;S.cheer=2;
    AU.play('map');C.shake(12);var D=dims(S.shownKg);burst(S.x,D.cy,RED,26,420);burst(S.x,D.cy,YEL,20,380);float(S.x,D.hy-40,'TROP LOURD !',RED,1)}
  function setCursor(C,hide){var v=hide?'none':'';if(C.cv&&C.cv.style.cursor!==v)C.cv.style.cursor=v}

  PP._marz=function(){return S};
  PP.arcade({id:'marz',
    setup:function(C){reset();S.rec=C.best('kg')||0;setCursor(C,false);
      C.keysText('Bouge la souris ou le doigt (ou <kbd>←</kbd><kbd>→</kbd>) : Marzoukeur suit, le curseur disparaît · évite la salade et les factures · enchaîne pour les combos');
      C.over('Marzoukeur','Fais grossir Marzoukeur à coups de bouffe. Chaque plat coûte des sous : quand le porte-monnaie est vide, il est ruiné.<br>Attrape les <b>pièces</b> et les <b>billets</b>, enchaîne les <b>combos</b> (pourboire tous les 10). À <b>'+KGMAX+' kg</b> il repart léger sur la map suivante, en gardant son argent : 6 maps à traverser !<br>Record : <b>'+S.rec+' kg</b>','Manger !');this.draw(C)},
    start:function(C){var rec=S.rec;reset();S.rec=rec;AU.play('go')},
    mouse:function(C,t,x){if(t!=='up'&&S&&!S.over)S.tgt=x},
    close:function(C){setCursor(C,false)},
    step:function(C,dt){
      S.t+=dt;S.blink-=dt;if(S.blink<0)S.blink=2+Math.random()*3;
      S.shownKg+=(S.kg-S.shownKg)*Math.min(1,dt*(S.trans>0?3.2:6));
      S.jigV+=(-S.jig*60-S.jigV*6)*dt;S.jig+=S.jigV*dt;
      S.parts.forEach(function(c){c.t-=dt;c.vy+=600*dt;c.x+=c.vx*dt;c.y+=c.vy*dt});S.parts=S.parts.filter(function(c){return c.t>0});
      S.floats.forEach(function(o){o.life-=dt;o.y-=50*dt});S.floats=S.floats.filter(function(o){return o.life>0});
      if(S.bub){S.bub.life-=dt;if(S.bub.life<=0)S.bub=null}
      S.cheer=Math.max(0,S.cheer-dt);S.chew=Math.max(0,S.chew-dt);S.eurFlash=Math.max(0,S.eurFlash-dt);
      if(S.over)return;
      S.run+=dt;
      if(S.trans>0){var o0=S.trans;S.trans-=dt;if(o0>TR*.5&&S.trans<=TR*.5){S.map=S.transTo;say(null,MAPS[S.map].hi);S.bubT=4}if(S.trans<0)S.trans=0}
      S.bubT-=dt;if(S.bubT<=0){S.bubT=3+Math.random()*3;if(!S.bub)say()}
      /* déplacement : le perso suit la souris de très près (le curseur est caché pendant la partie) */
      var k=C.keys,heavy=1-Math.min(.35,(S.kg-KG0)/500),sp=680*heavy,ox=S.x;
      if(k.ArrowLeft||k.KeyA||k.KeyQ){S.tgt=null;S.x-=sp*dt}if(k.ArrowRight||k.KeyD){S.tgt=null;S.x+=sp*dt}
      if(S.tgt!=null)S.x+=(S.tgt-S.x)*Math.min(1,dt*20*heavy);S.x=Math.max(70,Math.min(890,S.x));
      S.vx=(S.x-ox)/Math.max(dt,.001);S.lean+=((Math.max(-1,Math.min(1,S.vx/500)))-S.lean)*Math.min(1,dt*8);
      S.bob=Math.abs(Math.sin(S.t*14))*3*Math.min(1,Math.abs(S.vx)/300);
      S.speed=1+S.run/55;
      if(S.trans<=0){S.spawn-=dt;if(S.spawn<=0){S.spawn=Math.max(.28,.8-S.run/95);var tp=pickType(),it=ITEMS[tp];S.items.push({t:tp,x:60+Math.random()*840,y:-40,r:it.r,vy:(150+Math.random()*90)*S.speed,rot:(Math.random()-.5)*.4,vr:(Math.random()-.5)*2})}}
      S.mouth=Math.max(0,S.mouth-dt);if(S.face<0)S.face=Math.min(0,S.face+dt);
      S.aspi=Math.max(0,S.aspi-dt);S.coupon=Math.max(0,S.coupon-dt);if(S.comboT>0){S.comboT-=dt;if(S.comboT<=0)S.combo=0}
      var D=dims(S.kg),my=D.my,catchW=D.hr*.75+24,near=null,nd=1e9;
      for(var i=S.items.length-1;i>=0;i--){var o=S.items[i];o.y+=o.vy*dt;o.rot+=o.vr*dt;
        if(S.aspi>0&&edible(o.t)&&o.y<my){o.x+=(S.x-o.x)*Math.min(1,dt*3)}
        if(edible(o.t)&&o.y<my+10&&o.y>my-230){var dd=Math.abs(o.x-S.x)+(my-o.y)*.6;if(Math.abs(o.x-S.x)<D.bw+130&&dd<nd){nd=dd;near=o}}
        if(Math.abs(o.y-my)<28&&Math.abs(o.x-S.x)<catchW){S.items.splice(i,1);catchItem(C,o,my);
          var st=stageOf(S.kg);if(st>S.stage){S.stage=st;say(null,st>=3?'Plus gros que Minecraft là, wow !':null);S.bubT=4;S.cheer=1.2;AU.play('stage');C.pop(STAGES[st][1].toUpperCase()+' !',RED,'64px');C.shake(8);burst(S.x,my,RED,18)}
          S.max=Math.max(S.max,S.bank+S.kg);
          if(S.kg>=KGMAX&&S.trans<=0){nextMap(C);near=null;break}
          if(S.eur<=0){S.eur=0;S.over=true;S.poor=true;S.items=[];S.mouth=0;S.aspi=0;S.reach=0;C.stop();setCursor(C,false);AU.play('ruin');var sc=Math.round(S.max),nb=C.best('kg',sc);if(sc>=230)C.win();
            setTimeout(function(){C.over('Marzoukeur est ruiné','Il a tout claqué en bouffe. Poids total : <b>'+sc+' kg</b> · map atteinte : '+MAPS[S.map].n+(S.lap?' (tour '+(S.lap+1)+')':'')+'<br>'+S.eaten+' plats mangés, '+Math.round(S.earned)+' € gagnés, meilleur combo ×'+S.bestCombo+'.'+(nb?'<br><b>Nouveau record !</b>':'<br>Record : '+C.best('kg')+' kg'),'Recommencer')},1000);
            near=null;break}
          continue}
        if(o.y>FLOOR-10){if(edible(o.t)){burst(o.x,FLOOR,ITEMS[o.t].c,5,160);if(S.combo>=3){float(o.x,FLOOR-30,'raté…','#8a7a66');AU.play('miss')}S.combo=0}S.items.splice(i,1)}}
      /* bras et yeux vers la bouffe la plus proche */
      if(near){S.rx+=(near.x-S.rx)*Math.min(1,dt*12);S.ry+=(near.y-S.ry)*Math.min(1,dt*12);S.reach+=(1-S.reach)*Math.min(1,dt*8)}else S.reach+=(0-S.reach)*Math.min(1,dt*6);
      C.hud('<span>Poids <b>'+Math.round(S.kg)+' kg</b></span><span>Total <b>'+score()+' kg</b></span><span>Porte-monnaie <b>'+Math.round(S.eur)+' €</b></span><span>Map '+(S.map+1)+'/'+MAPS.length+' · '+MAPS[S.map].n+'</span>'+(S.combo>1?'<span>Combo <b>×'+S.combo+'</b></span>':''))},
    draw:function(C){var g=C.g;if(!S)reset();setCursor(C,C.running&&!S.over);if(!C.running)S.t+=1/60;g.save();
      scene(g);
      S.items.forEach(function(o){item(g,o)});
      guy(g,S.x);
      S.parts.forEach(function(c){g.fillStyle=c.c;g.save();g.translate(c.x,c.y);g.rotate(c.r+c.t*6);g.fillRect(-c.s/2,-c.s/2,c.s,c.s);g.restore()});
      S.floats.forEach(function(o){g.globalAlpha=Math.min(1,o.life*2);g.font=(o.big?'400 30px "Anton"':'700 17px "IBM Plex Mono"')+',sans-serif';g.textAlign='center';g.lineJoin='round';g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=o.big?6:4;g.strokeText(o.t,o.x,o.y);g.fillStyle=o.c;g.fillText(o.t,o.x,o.y);g.globalAlpha=1});
      if(!S.poor)bubble(g);
      if(S.poor){g.save();g.translate(S.x+150,470);g.rotate(-.06);g.fillStyle='#b8925a';g.fillRect(-80,-46,160,72);g.fillStyle=INK;g.font='700 15px "IBM Plex Mono",monospace';g.textAlign='center';g.fillText('J\'AI TOUT MIS',0,-18);g.fillText('DANS LA BOUFFE',0,2);g.fillText('1 € SVP',0,22);g.restore();
        g.fillStyle='#8a8a8a';g.beginPath();g.ellipse(S.x-150,500,26,8,0,0,7);g.fill();g.fillStyle='#d4a32a';g.beginPath();g.arc(S.x-156,496,5,0,7);g.fill()}
      else hudDraw(g);
      transDraw(g);
      g.restore()}
  });
})();

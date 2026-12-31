/* Pixel Pause — tout ce qui se dessine dans Croque-points (31/12/2026) : un décor par monde, le croqueur, les robots, les fruits.
   Le labyrinthe ne change pas pendant une manche : il est préparé une fois (sol, ombres, murs en relief), puis recopié.
   Une case fait S = 44 ; x et y sont le milieu d'une case. Effets communs : beaux2d.js. */
window.PP_CROQUE_DESSIN=(function(){
  'use strict';
  var B=PP_BEAU,U=PP_REFLEX.u,CO=PP_REFLEX.c,box=U.box,circ=U.circ,rr=U.rr,cl=U.cl,ton=B.ton,al=B.al,S=44,X0=18,W=960,H=484,E=27;
  /* sol : [couleur, texture], mur : la matière, m : sa couleur, l : sa lumière */
  var TH={ville:{s:'#0b1526',mur:'neon',m:'#3f9bff',l:'#a9d7ff'},usine:{s:'#1d2126',mur:'metal',m:'#7c8894',l:'#ffc93d'},foret:{s:'#16301c',mur:'haie',m:'#3f9a44',l:'#a5dd6b'},chateau:{s:'#2a221b',mur:'pierre',m:'#9a8d78',l:'#e9dcc0'},neige:{s:'#17324a',mur:'glace',m:'#9fd4ee',l:'#ffffff'},
    desert:{s:'#4a2c17',mur:'pierre',m:'#cf9450',l:'#ffe0a8'},nuit:{s:'#100e24',mur:'neon',m:'#8b78ff',l:'#d6cdff'},fete:{s:'#27101f',mur:'neon',m:'#ff5fae',l:'#ffe08a',f:1},mer:{s:'#0d3f4e',mur:'bois',m:'#b98148',l:'#f5d9a4'},volcan:{s:'#1c1010',mur:'lave',m:'#4b3a38',l:'#ff7a2a'}};
  function theme(k){return TH[k]||TH.ville}
  function toile(){var c=document.createElement('canvas'),z=B.LG?1.5:2;c.width=W*z;c.height=H*z;var g=c.getContext('2d');g.scale(z,z);return [c,g]}
  /* tous les murs en un seul trait épais aux bouts ronds */
  function trace(g,m,e,c){var x,y,NY=m.length,NX=m[0].length;function M(x,y){return y>=0&&y<NY&&x>=0&&x<NX&&m[y][x]==='#'}g.strokeStyle=c;g.lineWidth=e;g.lineCap=g.lineJoin='round';g.beginPath();for(y=0;y<NY;y++)for(x=0;x<NX;x++){if(!M(x,y))continue;var X=X0+(x+.5)*S,Y=(y+.5)*S,s=0;if(M(x+1,y)){g.moveTo(X,Y);g.lineTo(X+S,Y);s=1}if(M(x,y+1)){g.moveTo(X,Y);g.lineTo(X,Y+S);s=1}if(!s&&!M(x-1,y)&&!M(x,y-1)){g.moveTo(X,Y);g.lineTo(X+.01,Y)}}g.stroke()}
  /* une matière posée seulement sur les murs */
  function matiere(m,e,f){var t=toile(),g=t[1];trace(g,m,e,'#fff');g.globalCompositeOperation='source-in';f(g);return t[0]}
  function briques(g,c,l,h){var x,y;g.fillStyle=ton(c,-.5);g.fillRect(0,0,W,H);for(y=-1;y<H/h;y++)for(x=-1;x<W/l;x++){var k=al(x*13+y*57),X=x*l+(y%2?l/2:0)+1,Y=y*h+1;g.globalCompositeOperation='source-atop';rr(g,X,Y,l-2,h-2,3);g.fillStyle=ton(c,(k-.5)*.3);g.fill();g.fillStyle='rgba(255,255,255,.2)';g.fillRect(X+2,Y+1,l-6,1.5);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(X+2,Y+h-5,l-6,2)}}
  function decor(m,k){var T=theme(k),t=toile(),g=t[1],i,x,y,n=T.mur==='neon',NX=m[0].length,NY=m.length;
    g.fillStyle=T.s;g.fillRect(0,0,W,H);
    for(y=0;y<NY;y++)for(x=0;x<NX;x++)if((x+y)%2){g.fillStyle='rgba(255,255,255,.022)';g.fillRect(X0+x*S,y*S,S,S)}
    B.grain(g,0,0,W,H,T.mur==='bois'?'eau':'grain',T.mur==='bois'?.16:.1);
    if(k==='foret')for(i=0;i<150;i++){x=al(i)*W;y=al(i+300)*H;g.strokeStyle='rgba(120,190,90,.28)';g.lineWidth=1.5;g.beginPath();g.moveTo(x-3,y);g.lineTo(x-4,y-6);g.moveTo(x,y);g.lineTo(x,y-8);g.moveTo(x+3,y);g.lineTo(x+5,y-6);g.stroke()}
    if(k==='chateau'||k==='desert'||k==='usine')for(y=0;y<NY;y++)for(x=0;x<NX;x++){g.strokeStyle='rgba(0,0,0,.24)';g.lineWidth=1.5;g.strokeRect(X0+x*S+1,y*S+1,S-2,S-2)}
    if(k==='volcan')for(i=0;i<26;i++)B.pose(g,B.rond('#ff5a1a'),al(i)*W,al(i+90)*H,10+al(i+5)*26,.2);
    var d=g.createRadialGradient(W/2,H/2,60,W/2,H/2,560);d.addColorStop(0,'rgba(255,255,255,.07)');d.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=d;g.fillRect(0,0,W,H);
    if(n){/* des tubes de néon : un corps sombre, le tube, son reflet et sa lueur */
      g.save();g.shadowColor=T.m;g.shadowBlur=34;trace(g,m,E,T.m);g.restore();trace(g,m,E+1,ton(T.m,-.35));trace(g,m,E-2,T.m);
      if(T.f)g.drawImage(matiere(m,E-2,function(g){var c=['#ff5fae','#ffb03a','#5fd0ff','#8dff9a','#c08bff'];for(i=0;i<40;i++){g.globalCompositeOperation='source-atop';g.fillStyle=c[i%5];g.fillRect(i*30-60+0,0,30,H)}}),0,0,W,H);
      trace(g,m,E-5,T.l);trace(g,m,E-7.5,ton(T.s,-.3));g.drawImage(matiere(m,E-8,function(g){var d=g.createLinearGradient(0,0,0,H);d.addColorStop(0,ton(T.s,.13));d.addColorStop(1,ton(T.s,.03));g.fillStyle=d;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-atop';if(k==='ville')for(y=0;y<NY*4;y++)for(x=0;x<NX*4;x++){if(al(x*7+y*31)<.42)continue;g.fillStyle=al(x+y*17)>.7?'rgba(255,214,120,.5)':'rgba(120,170,230,.16)';g.fillRect(X0+x*11+3.5,y*11+3,4,5)}else for(i=0;i<240;i++)circ(g,al(i)*W,al(i+400)*H,.7+al(i+9)*1.3,T.f?'rgba(255,224,138,.6)':'rgba(255,255,255,.55)')}),0,0,W,H);
      return t[0]}
    /* les murs en relief : ombre au sol, flanc, dessus */
    g.save();g.translate(5,9);g.globalAlpha=.4;trace(g,m,E+1,'#000');g.restore();
    if(T.mur==='lave'){g.save();g.shadowColor='#ff5a1a';g.shadowBlur=22;trace(g,m,E,'#ff5a1a');g.restore()}
    g.save();g.translate(0,5);trace(g,m,E,ton(T.m,-.62));g.translate(0,-1.5);trace(g,m,E,ton(T.m,-.5));g.restore();
    trace(g,m,E+.5,ton(T.m,T.mur==='glace'?.5:-.3));
    g.drawImage(matiere(m,E-1.5,function(g){
      if(T.mur==='pierre')briques(g,T.m,22,11);
      else if(T.mur==='bois'){g.fillStyle=T.m;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-atop';for(x=0;x<W;x+=11){g.fillStyle=ton(T.m,(al(x)-.5)*.34);g.fillRect(x,0,10,H);g.fillStyle='rgba(40,20,6,.55)';g.fillRect(x+10,0,1.4,H)}B.grain(g,0,0,W,H,'bois',.35)}
      else if(T.mur==='metal'){var d=g.createLinearGradient(0,0,W,H);for(i=0;i<9;i++)d.addColorStop(i/8,ton(T.m,i%2?.16:-.12));g.fillStyle=d;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-atop';B.grain(g,0,0,W,H,'grain',.2);for(y=0;y<NY;y++)for(x=0;x<NX;x++){var X=X0+x*S,Y=y*S;g.strokeStyle='rgba(10,14,18,.45)';g.lineWidth=1.5;g.strokeRect(X,Y,S,S);if((x*7+y*3)%9===0){g.save();g.beginPath();g.rect(X+1,Y+1,S-2,S-2);g.clip();for(i=-4;i<8;i++){g.fillStyle=i%2?'#1c1f22':T.l;g.beginPath();g.moveTo(X+i*9,Y+S);g.lineTo(X+i*9+9,Y+S);g.lineTo(X+i*9+9+S*.6,Y);g.lineTo(X+i*9+S*.6,Y);g.fill()}g.restore()}else[[14,14],[30,14],[14,30],[30,30]].forEach(function(q){circ(g,X+q[0],Y+q[1],1.7,'#4c5660');circ(g,X+q[0]-.4,Y+q[1]-.5,.8,'#dfe6ec')})}}
      else if(T.mur==='glace'){d=g.createLinearGradient(0,0,0,H);d.addColorStop(0,'#d9f3ff');d.addColorStop(1,'#8cc8ea');g.fillStyle=d;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-atop';for(i=0;i<130;i++){x=al(i)*W;y=al(i+200)*H;g.strokeStyle=i%2?'rgba(255,255,255,.75)':'rgba(70,140,190,.3)';g.lineWidth=1+al(i)*1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+8+al(i+3)*12,y-8-al(i+7)*10);g.stroke()}}
      else if(T.mur==='haie'){g.fillStyle=ton(T.m,-.35);g.fillRect(0,0,W,H);g.globalCompositeOperation='source-atop';for(i=0;i<5200;i++){x=al(i*1.7)*W;y=al(i*2.3+5)*H;var a=al(i+3)*6.28;g.fillStyle=ton(T.m,(al(i*3)-.45)*.6);g.beginPath();g.ellipse(x,y,4.6,2.5,a,0,6.29);g.fill()}for(i=0;i<130;i++){x=al(i*5)*W;y=al(i*9+2)*H;var c=['#ffd6e8','#fff3a8','#ffffff'][i%3];for(var j=0;j<5;j++)circ(g,x+Math.cos(j*1.257)*2.3,y+Math.sin(j*1.257)*2.3,1.7,c);circ(g,x,y,1.4,'#f1a51c')}}
      else{g.fillStyle=T.m;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-atop';B.grain(g,0,0,W,H,'grain',.4);for(i=0;i<330;i++){x=al(i)*W;y=al(i+500)*H;g.strokeStyle='rgba(255,110,30,.35)';g.lineWidth=4;g.lineJoin='round';for(j=0;j<2;j++){g.beginPath();g.moveTo(x,y);g.lineTo(x+7,y+(al(i+1)-.5)*14);g.lineTo(x+15,y+(al(i+2)-.5)*18);g.stroke();g.strokeStyle='#ffc04a';g.lineWidth=1.3}}}
      }),0,0,W,H);
    /* la lumière vient d'en haut : un filet clair sur le bord */
    var lu=matiere(m,E-1.5,function(g){g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';g.translate(0,2.6);trace(g,m,E-1.5,'#000')});g.globalAlpha=T.mur==='lave'?.18:.42;g.drawImage(lu,0,0,W,H);g.globalAlpha=1;
    if(T.mur==='glace'){g.drawImage(matiere(m,E-9,function(g){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,0,W,H)}),0,-2,W,H)}
    return t[0]}

  function point(g,x,y,k){if(k!=='o'){B.pose(g,B.rond('#ffdf9a'),x,y,9,.45);circ(g,x,y,3.6,'#fff0cf');circ(g,x-.8,y-.9,1.5,'#fff');return}}
  function pastille(g,x,y,t){var z=11+Math.sin(t*5)*1.6,d;B.halo(g,x,y,z*2.9,'#ffc01e',.55+.15*Math.sin(t*5));g.save();g.translate(x,y);g.rotate(t*.8);g.strokeStyle='rgba(255,232,150,.8)';g.lineWidth=2;for(var i=0;i<6;i++){g.rotate(1.047);g.beginPath();g.moveTo(z+4,0);g.lineTo(z+7,0);g.stroke()}g.restore();d=g.createRadialGradient(x-z*.35,y-z*.4,1,x,y,z);d.addColorStop(0,'#fffbe0');d.addColorStop(.4,'#ffd23f');d.addColorStop(1,'#d98a00');circ(g,x,y,z,d)}

  /* le croqueur : c sa couleur, a son angle, m l'ouverture de la bouche, mo de 0 à 1 quand il disparaît */
  function croqueur(g,o){var x=o.x,y=o.y,R=o.R,c=o.c,i,m=o.m,d;if(o.mo==null)B.ombre(g,x+3,y+R*.75,R*1.05,R*.5,.5);
    if(o.vite)for(i=4;i>0;i--)B.pose(g,B.rond(i%2?'#ff7a1e':'#ffc23a',1),x-o.dx*i*10,y-o.dy*i*10,R*(1-i*.12),.42-i*.07);
    g.save();g.translate(x,y);if(o.mo!=null){m=.6+o.mo*2.5;g.rotate(-Math.PI/2)}else{g.rotate(o.a);if(o.gauche)g.scale(1,-1)}
    if(m<3.1){/* l'intérieur de la bouche */g.beginPath();g.moveTo(-R*.2,0);g.arc(0,0,R*.96,-m,m);g.closePath();g.save();g.clip();g.fillStyle='#5a0f14';g.beginPath();g.moveTo(-R*.25,0);g.arc(0,0,R*.72,-m,m);g.closePath();g.fill();g.fillStyle='#ff7f8a';g.beginPath();g.ellipse(R*.28,R*.34,R*.3,R*.17,.5,0,6.29);g.fill();g.restore();
      d=g.createRadialGradient(-R*.25,-R*.42,R*.1,0,0,R*1.05);d.addColorStop(0,ton(c,.62));d.addColorStop(.45,c);d.addColorStop(1,ton(c,-.34));g.fillStyle=d;g.beginPath();g.moveTo(-R*.16,0);g.arc(0,0,R,m,6.283-m);g.closePath();g.fill();g.strokeStyle=ton(c,-.55);g.lineWidth=1.8;g.lineJoin='round';g.stroke();
      g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(-R*.36,-R*.62,R*.3,R*.13,-.55,0,6.29);g.fill();
      if(o.mo==null||o.mo<.35){circ(g,R*.12,-R*.5,R*.245,'#fff');g.strokeStyle='rgba(20,18,16,.6)';g.lineWidth=1;g.stroke();circ(g,R*.2,-R*.48,R*.14,'#141210');circ(g,R*.24,-R*.54,R*.05,'#fff');g.strokeStyle='#141210';g.lineWidth=R*.1;g.lineCap='round';g.beginPath();g.moveTo(-R*.08,-R*.79);g.lineTo(R*.32,-R*.8+(o.mo!=null?-.1:o.fort?.13:.03)*R);g.stroke()}
      B.pose(g,B.rond('#ff6a4a'),-R*.18,-R*.12,R*.2,.5)}
    g.restore();if(o.fort)B.halo(g,x,y,R*2.1,c.charAt(0)==='#'?c:'#ffd23f',.3)}

  /* un robot : k 'c' le chasseur, 'v' le voleur. et : 'n' normal, 'p' il a peur, 'f' la peur s'arrête, 'g' gelé, 'x' croqué */
  function robot(g,x,y,z,c,et,dx,dy,t,k,n){var i,b=Math.sin(t*6+n*1.7)*1.6*z,d,C=et==='p'?'#3152d8':et==='f'?'#f4f1ea':et==='g'?'#8fcdf0':c;
    B.ombre(g,x+2,y+17*z,18*z,7*z,et==='x'?.25:.55);g.save();g.translate(x,y+b);g.scale(z,z);
    if(et!=='x'){B.halo(g,0,15,13,et==='p'?'#6f8bff':'#ffb648',.55+.2*Math.sin(t*22+n));
      /* antenne */g.strokeStyle='#59636e';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(0,-15);g.quadraticCurveTo(-dx*3,-20,-dx*4,-23);g.stroke();circ(g,-dx*4,-24,3.4,et==='p'?'#dfe6ff':'#ff4a35');circ(g,-dx*4-1,-25,1.2,'#fff');
      /* bras */[-1,1].forEach(function(s){rr(g,s*17-3.5,-4+Math.sin(t*8+n+s)*1.4,7,12,3.5);g.fillStyle=ton(C,-.42);g.fill()});
      /* corps */g.beginPath();g.moveTo(-15.5,9);g.lineTo(-15.5,-4);g.bezierCurveTo(-15.5,-22,15.5,-22,15.5,-4);g.lineTo(15.5,9);g.quadraticCurveTo(15.5,13,11,13.500);g.lineTo(-11,13.500);g.quadraticCurveTo(-15.5,13,-15.5,9);g.closePath();d=g.createLinearGradient(-14,-16,12,14);d.addColorStop(0,ton(C,.42));d.addColorStop(.42,C);d.addColorStop(1,ton(C,-.42));g.fillStyle=d;g.fill();g.strokeStyle=ton(C,-.62);g.lineWidth=1.6;g.stroke();
      g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(-6,-13.5,5.5,2,-.35,0,6.29);g.fill();g.fillStyle='rgba(10,12,16,.3)';g.fillRect(-15,7,30,2);[-9,0,9].forEach(function(q){circ(g,q,10.6,1.1,'rgba(10,12,16,.5)')})
      }
    /* la visière et les yeux, qui regardent où il va */
    rr(g,-12.5,-8.500,25,12.500,5.5);g.fillStyle='#0c1016';g.fill();g.strokeStyle=et==='x'?'#8b97a3':'rgba(255,255,255,.25)';g.lineWidth=1.3;g.stroke();g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(-10,-7);g.lineTo(-2,-7);g.lineTo(-7,3);g.lineTo(-11,3);g.fill();
    var ye=et==='x'?'#8fe7ff':k==='c'?'#ff5a3a':k==='v'?'#d9b8ff':'#ffe27a';
    if(et==='p'||et==='f'){g.strokeStyle=et==='f'?'#ff7a6a':'#cfdcff';g.lineWidth=1.9;g.beginPath();[-5.500,5.500].forEach(function(q){g.moveTo(q-2.300,-5);g.lineTo(q+2.300,-1.200);g.moveTo(q+2.300,-5);g.lineTo(q-2.300,-1.200)});g.stroke();g.beginPath();for(i=0;i<5;i++)g.lineTo(-5+i*2.5,i%2?1.2:2.8);g.lineWidth=1.3;g.stroke()}
    else [-5.500,5.500].forEach(function(q){var ex=q+dx*2.300,ey=-2.300+dy*1.900,cli=(t*.7+n*.37)%1>.965?.15:1;B.halo(g,ex,ey,8,ye,.55);rr(g,ex-2.500,ey-3.400*cli,5,6.800*cli,2*cli);g.fillStyle=ye;g.fill()});
    if(k==='c'&&et==='n'){g.strokeStyle='#ff5a3a';g.lineWidth=2;g.beginPath();g.moveTo(-10,-8);g.lineTo(-3,-5.5);g.moveTo(10,-8);g.lineTo(3,-5.5);g.stroke();g.fillStyle='#f1ece2';[-13,13].forEach(function(q){g.beginPath();g.moveTo(q-3,-13);g.lineTo(q+(q<0?-3:3),-21);g.lineTo(q+3,-13);g.fill()})}
    if(k==='v'&&et!=='x'){g.save();g.translate(11,6);circ(g,1,1,7.500,'rgba(0,0,0,.3)');circ(g,0,0,7.300,'#a5713c');circ(g,-1.500,-1.500,4.500,'#c08a50');rr(g,-3,-9.500,6,4,1.5);g.fillStyle='#7a4f26';g.fill();circ(g,0,1,1.900,'#fff0cf');g.restore()}
    if(et==='g'){g.fillStyle='rgba(215,242,255,.4)';rr(g,-18,-20,36,36,6);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.stroke()}
    g.restore()}

  function fruit(g,k,x,y,t){var i,b=Math.sin(t*4)*2,d;B.ombre(g,x+2,y+14,12,5,.5);B.halo(g,x,y+b,27,['#7fd6ff','#ff7a3a','#ff6a7a'][k],.42);g.save();g.translate(x,y+b);
    if(k===0){g.strokeStyle='#e9f9ff';g.lineCap='round';for(i=0;i<6;i++){g.save();g.rotate(i*1.047+t*.4);g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,-13);g.moveTo(0,-8);g.lineTo(-4,-11.5);g.moveTo(0,-8);g.lineTo(4,-11.5);g.stroke();g.restore()}circ(g,0,0,4,'#8fdcff');circ(g,-1,-1,1.6,'#fff')}
    else if(k===1){d=g.createLinearGradient(-10,-8,10,8);d.addColorStop(0,'#ff8a5a');d.addColorStop(.4,'#e8301a');d.addColorStop(1,'#8e120a');g.fillStyle=d;g.beginPath();g.moveTo(-10,-7);g.bezierCurveTo(-4,-14,14,-10,12,13);g.bezierCurveTo(4,14,-12,6,-10,-7);g.fill();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(-4,-6);g.quadraticCurveTo(5,-6,8,3);g.stroke();g.strokeStyle='#3f9a44';g.lineWidth=3.5;g.beginPath();g.moveTo(-9,-8);g.quadraticCurveTo(-13,-10,-13,-15);g.stroke();circ(g,-8,-7.500,4,'#4fb554')}
    else{g.strokeStyle='#4b8a35';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(-6,3);g.quadraticCurveTo(-2,-9,4,-14);g.moveTo(7,2);g.quadraticCurveTo(7,-7,4,-14);g.stroke();g.fillStyle='#5cb84a';g.beginPath();g.moveTo(4,-14);g.quadraticCurveTo(12,-19,15,-11);g.quadraticCurveTo(9,-9,4,-14);g.fill();[[-6,6],[7,5]].forEach(function(q){d=g.createRadialGradient(q[0]-2.500,q[1]-3,1,q[0],q[1],7.500);d.addColorStop(0,'#ff9aa0');d.addColorStop(.4,'#e3223a');d.addColorStop(1,'#7d0a1c');circ(g,q[0],q[1],7.300,d);circ(g,q[0]-2.600,q[1]-3,1.500,'#fff')})}
    g.restore()}

  /* une porte : f fermée, h couchée, cl elle va changer */
  function porte(g,x,y,f,h,bl,t){g.save();g.translate(x,y);if(!h)g.rotate(Math.PI/2);[-1,1].forEach(function(s){rr(g,-7,s*21-5,14,10,3);g.fillStyle='#39424b';g.fill();g.strokeStyle='#8b97a3';g.lineWidth=1.2;g.stroke();circ(g,0,s*21,2.4,f?'#ff4a35':'#53e08a')});
    if(f){var a=bl?.45:1;g.globalAlpha=a;[-4,0,4].forEach(function(q,i){g.strokeStyle='rgba(255,190,40,.35)';g.lineWidth=6;g.beginPath();g.moveTo(q,-16);g.lineTo(q,16);g.stroke();g.strokeStyle=i===1?'#fff4c8':'#ffc62e';g.lineWidth=2;g.stroke()})}else if(bl){g.globalAlpha=.4;g.strokeStyle='#ffc62e';g.lineWidth=2;g.setLineDash([4,5]);g.beginPath();g.moveTo(0,-16);g.lineTo(0,16);g.stroke()}g.restore()}
  /* la base des robots, au milieu du labyrinthe */
  function base(g,x,y,t){g.save();g.translate(x,y);g.scale(1,.8);var i;for(i=0;i<2;i++){g.strokeStyle=i?'rgba(255,255,255,.35)':'rgba(255,90,60,.55)';g.lineWidth=i?1.5:3;g.save();g.rotate(i?-t:t*.6);g.beginPath();for(var j=0;j<3;j++){g.moveTo(Math.cos(j*2.094)*(17-i*5),Math.sin(j*2.094)*(17-i*5));g.arc(0,0,17-i*5,j*2.094,j*2.094+1.4)}g.stroke();g.restore()}g.restore();B.halo(g,x,y,26,'#ff5a3a',.25+.08*Math.sin(t*3))}
  function tunnel(g,x,y,d,t){var i;g.save();g.translate(x,y);g.scale(d,1);var q=g.createLinearGradient(-22,0,22,0);q.addColorStop(0,'rgba(120,220,255,0)');q.addColorStop(1,'rgba(120,220,255,.55)');g.fillStyle=q;g.fillRect(-22,-15,44,30);g.strokeStyle='#fff';g.lineWidth=3.5;g.lineCap=g.lineJoin='round';for(i=0;i<3;i++){var f=(t*1.4+i/3)%1;g.globalAlpha=Math.sin(f*3.14);g.beginPath();g.moveTo(-14+f*26,-7);g.lineTo(-7+f*26,0);g.lineTo(-14+f*26,7);g.stroke()}g.restore()}
  return {decor:decor,theme:theme,point:point,pastille:pastille,croqueur:croqueur,robot:robot,fruit:fruit,porte:porte,base:base,tunnel:tunnel};
})();

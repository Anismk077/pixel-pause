/* Pixel Pause — Memory (refait le 30/12/2026) : les dessins des cartes, les règles, la table animée, les décors et les 8 épreuves.
   Le jeu lui-même (menu, niveaux, robots, salon) est dans memory.js.
   Une table E = {g: cartes par groupe (2 ou 3), v: dessin de chaque carte (-1 = piège), om: montrée en ombre, p: sa place, e: 0 cachée, 1 ouverte,
   2 trouvée, 3 piège sorti, by: qui l'a trouvée, fr: gelée, ou: cartes ouvertes par joueur, at: essais ratés encore visibles, n: groupes, f: groupes trouvés}. */
window.PP_MEMORY=(function(){
  'use strict';
  var X=PP_REFLEX,U=X.u,CO=X.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,bo=U.bo,eo=U.eo,rr=U.rr,lerp=U.lerp,mel=U.mel,W=960,H=540,TAU=Math.PI*2,K=CO.K;
  function doux(t){t=cl(t);return t*t*(3-2*t)}

  /* ---------- les dessins, dans un carré de -32 à 32 ----------
     [couleur, forme, …] : c rond, e ovale, r rectangle, p tracé SVG. « ! » devant la couleur = sans contour, « - » = trait seul. */
  var IC=[
    ['#e2361b',[['-#2f7d3e','p','M-10 8Q-6-14 12-26M14 12Q16-10 12-26',4],['#4fb35f','p','M12-26Q28-34 30-18Q18-12 12-26Z'],['#e2361b','c',-11,14,13],['#e2361b','c',14,17,12],['!#fff','c',-15,9,3],['!#fff','c',10,12,2.8]]],
    ['#e0a800',[['#f6d32d','p','M-29 6Q-32-2-24-8Q-10-26 10-20Q22-17 24-8L31-3L25 5Q18 24-4 23Q-20 22-24 12Z'],['!#fff3a8','e',-6,-8,9,4,-.4],['#4fb35f','p','M2-21Q8-34 22-29Q17-18 2-21Z']]],
    ['#2fae5e',[['#2f9e4e','p','M-31-8A31 31 0 0 0 31-8Z'],['!#e9f7d0','p','M-26-8A26 26 0 0 0 26-8Z'],['!#ef4a3c','p','M-22-8A22 22 0 0 0 22-8Z'],['!#141210','e',-10,-1,2,3.2,.3],['!#141210','e',0,5,2,3.2,0],['!#141210','e',10,-1,2,3.2,-.3]]],
    ['#e2361b',[['#ef3b34','p','M0 30Q-28 8-25-9Q-18-20 0-15Q18-20 25-9Q28 8 0 30Z'],['#4fb35f','p','M0-15L-18-20L-9-25L-10-32L0-26L10-32L9-25L18-20Z'],['!#ffe28a','e',-11,-3,1.8,3,0],['!#ffe28a','e',0,2,1.8,3,0],['!#ffe28a','e',11,-3,1.8,3,0],['!#ffe28a','e',-6,11,1.8,3,0],['!#ffe28a','e',7,11,1.8,3,0]]],
    ['#e0a800',[['#ffd93b','p','M-26-14Q-22 26 26 18Q31 16 28 10Q0 14-14-20Q-18-26-26-14Z'],['!#6b4a1d','p','M-26-14L-22-24L-14-20Z'],['-#d9a300','p','M-19-10Q-10 16 20 15',2.6]]],
    ['#c42a12',[['#fbf4e4','r',-10,-2,20,30,8],['#e2361b','p','M-31 3C-31-40 31-40 31 3Z'],['!#fff','c',-13,-10,5.5],['!#fff','c',5,-19,5.5],['!#fff','c',18,-5,4]]],
    ['#1f7a4a',[['#d9713a','p','M-15 14H15L11 31H-11Z'],['#43a85a','r',-9,-31,18,46,9],['#43a85a','p','M-9 2H-18Q-26 2-26-6V-12Q-22-18-18-12V-7H-9Z'],['#43a85a','p','M9-4H18Q26-4 26-12V-18Q22-24 18-18V-13H9Z'],['-#bfe8b8','p','M-3-22V6M4-22V6',2]]],
    ['#d6458c',[['#ff8fbd','c',0,-17,11],['#ff8fbd','c',16,-5,11],['#ff8fbd','c',10,14,11],['#ff8fbd','c',-10,14,11],['#ff8fbd','c',-16,-5,11],['#ffd23f','c',0,0,10]]],
    ['#e0a800',[['#ffc928','p','M0-31L9.500-11.500L31-8.500L15.500 6.500L19 28L0 18L-19 28L-15.500 6.500L-31-8.500L-9.500-11.500Z'],['!#fff0b0','e',-8,-7,5,2.6,-.7]]],
    ['#e2361b',[['#ef3b34','p','M0 28C-50-6-22-40 0-15C22-40 50-6 0 28Z'],['!#ffb3a6','e',-14,-10,6,4,-.7]]],
    ['#5a3fae',[['#ffe07a','p','M12-29A30 30 0 1 0 28 14A24 24 0 0 1 12-29Z'],['!#e8bf3f','c',-13,2,4],['!#e8bf3f','c',-3,16,3]]],
    ['#f07a1a',[['-#f59a1b','p','M0-31V-22M0 31V22M-31 0H-22M31 0H22M-22-22L-16-16M22 22L16 16M-22 22L-16 16M22-22L16-16',6],['#ffc928','c',0,0,17],['!#141210','c',-6,-2,2.4],['!#141210','c',6,-2,2.4],['-#141210','p','M-6 5Q0 11 6 5',2.6]]],
    ['#2f7fe0',[['#dff0ff','p','M-20 18A12 12 0 0 1-21-6A15 15 0 0 1 7-14A14 14 0 0 1 24 18Z'],['!#fff','e',-7,-4,8,5,0],['-#2f7fe0','p','M-12 23L-15 30M0 23L-3 30M12 23L9 30',3.4]]],
    ['#c98a00',[['#ffd21f','p','M8-32L-20 5H-3L-9 32L21-7H4Z']]],
    ['#f07a1a',[['#ff9233','p','M14 0L31-14V14Z'],['#ff9233','p','M20 0Q4-24-18-12Q-28-6-31 0Q-28 6-18 12Q4 24 20 0Z'],['!#fff','p','M-4-16Q3 0-4 16L-11 14Q-5 0-11-14Z'],['!#fff','c',-20,-3,4.5],['!#141210','c',-20.500,-3,2.4]]],
    ['#5b6270',[['#8d95a5','p','M-25-28L-8-18H8L25-28V8Q22 28 0 28Q-22 28-25 8Z'],['!#ffb3c4','p','M-21-20L-14-15L-20-10Z'],['!#ffb3c4','p','M21-20L14-15L20-10Z'],['!#c9f26a','e',-10,1,5,6,0],['!#c9f26a','e',10,1,5,6,0],['!#141210','e',-10,1,1.8,5,0],['!#141210','e',10,1,1.8,5,0],['!#ff8fae','p','M-4 10H4L0 14Z'],['-#141210','p','M0 14Q-5 20-9 16M0 14Q5 20 9 16',2]]],
    ['#e0a800',[['#ffd93b','p','M-6-2A14 14 0 1 1 14 4Q32 4 27-8Q34 26 4 27Q-24 28-24 8Q-18 8-6-2Z'],['#ff8a1e','p','M-8-14L-24-9L-8-4Z'],['!#141210','c',0,-14,2.6],['-#d9a300','p','M2 13Q10 21 19 12',3]]],
    ['#8a4bd8',[['#fbf8ff','p','M-23 28V-6A23 23 0 0 1 23-6V28L15 21L8 28L0 21L-8 28L-15 21Z'],['!#141210','e',-8,-6,3.4,5,0],['!#141210','e',8,-6,3.4,5,0],['!#ff8fae','e',0,5,4,3.4,0]]],
    ['#2b6fb8',[['#ff9233','p','M-7 20L0 33L7 20Z'],['#e2361b','p','M-11 2L-24 20L-9 18ZM11 2L24 20L9 18Z'],['#f4f7fb','p','M0-33Q18-14 11 20H-11Q-18-14 0-33Z'],['!#e2361b','p','M0-31Q8-24 11-14H-11Q-8-24 0-31Z'],['#67c7f0','c',0,-2,7]]],
    ['#c42a12',[['#e2361b','p','M-31 12V2Q-30-3-22-4L-14-17Q-12-20-8-20H8Q12-20 15-16L22-4Q31-3 31 4V12Z'],['!#bfe6f7','p','M-15-5L-9-15H-2V-5ZM2-5V-15H8Q11-15 15-5Z'],['#2a2622','c',-16,13,8],['#2a2622','c',16,13,8],['!#c9ced8','c',-16,13,3.4],['!#c9ced8','c',16,13,3.4]]],
    ['#2f7fe0',[['#8d5a2e','r',-3,-31,5,42,2],['#fff','p','M6-28Q30-8 27 6H6Z'],['#ff9233','p','M-7-22V6H-27Q-14-4-7-22Z'],['#2f7fe0','p','M-31 11H31Q26 29 12 29H-14Q-27 29-31 11Z']]],
    ['#b8560c',[['#fbe3b4','r',-22,-8,44,37,2],['#c42a12','p','M-31-5L0-31L31-5Z'],['#8d5a2e','r',-6,9,13,20,2],['#8fd0ee','r',-17,0,9,9,1],['#8fd0ee','r',10,0,9,9,1]]],
    ['#c98a00',[['#f2b51d','p','M-6-6H29V4H24V14H16V4H11V10H5V4H-6Z'],['#f2b51d','c',-16,-1,15],['!#fbf4e4','c',-19,-1,5.5],['-#141210','p','M-24.500-1A5.500 5.500 0 1 0-13.500-1A5.500 5.500 0 1 0-24.500-1',3]]],
    ['#c98a00',[['#ffc928','p','M-29 22L-31-14L-14 1L0-26L14 1L31-14L29 22Z'],['#e2361b','c',0,11,5],['#2f7fe0','c',-17,12,4],['#2f7fe0','c',17,12,4]]],
    ['#0d8f98',[['#5ad1e8','p','M-18-24H18L31-7L0 30L-31-7Z'],['!#c6f3fb','p','M-18-24L-10-7H-31Z'],['!#2fb3cf','p','M10-7H31L0 30Z'],['-#141210','p','M-31-7H31M-10-7L0 30L10-7L4-24M-10-7L-4-24',2.2]]],
    ['#c98a00',[['#d9860f','c',0,24,6],['#ffc928','p','M0-29Q20-28 20-2Q20 12 28 20H-28Q-20 12-20-2Q-20-28 0-29Z'],['#ffc928','c',0,-29,4],['-#fff0b0','p','M-12-8Q-12-19-4-22',4]]],
    ['#8a4bd8',[['#a06ae6','r',-24,-6,48,34,3],['#a06ae6','r',-29,-16,58,13,3],['#ffd23f','r',-5,-16,10,44,0],['#ffd23f','p','M0-17Q-24-18-19-29Q-8-34 0-17Q8-34 19-29Q24-18 0-17Z']]],
    ['#d6458c',[['#e0a058','p','M-15-2H15L0 32Z'],['-#a86a2c','p','M-9 0L4 21M8 0L-5 21',2.2],['#ff9dc2','c',-9,-8,11],['#fff3d6','c',9,-8,11],['#a5673f','c',0,-20,11],['#e2361b','c',2,-31,3.5]]],
    ['#e2361b',[['-#5b6270','p','M0 16Q8 22 0 32',2.6],['#ef3b34','p','M0 15Q-24-2-22-14Q-19-32 0-32Q19-32 22-14Q24-2 0 15Z'],['#ef3b34','p','M-5 20L0 13L5 20Z'],['!#ffb3a6','e',-9,-20,4,7,.5]]],
    ['#2f7fe0',[['-#8d5a2e','p','M0-8V20Q0 29 8 29Q15 29 15 21',5],['#3a86e8','p','M-31 2A31 31 0 0 1 31 2Q21-6 10.500 2Q0-6-10.500 2Q-21-6-31 2Z'],['!#a9d0ff','p','M-10 0Q-8-18 0-28Q8-18 10 0Q0-6-10 0Z'],['#3a86e8','c',0,-29,2.500]]],
    ['#5a3fae',[['#f39a4a','c',0,0,19],['!#ffc182','p','M-17-8Q0-2 17-8L18-2Q0 5-18-2Z'],['!#d9772a','p','M-15 11Q0 16 15 11L12 15Q0 20-12 15Z'],['-#8a4bd8','p','M-17-8Q-36 2-30 9Q-20 18 8 6Q34-6 30-13Q27-18 14-13',5]]],
    ['#5b6270',[['#fff','r',-25,-25,50,50,11],['!#e2361b','c',-12,-12,5],['!#e2361b','c',12,-12,5],['!#e2361b','c',0,0,5],['!#e2361b','c',-12,12,5],['!#e2361b','c',12,12,5]]],
    ['#c98a00',[['#aab2c0','r',-9,14,18,16,4],['#ffe15a','p','M-10 14Q-10 7-17 0A22 22 0 1 1 17 0Q10 7 10 14Z'],['-#d98a00','p','M-6 13V0L0 5L6 0V13',2.8],['!#fff','e',-10,-14,3.4,6,.6]]],
    ['#8a5632',[['#e0a058','c',0,0,28],['#ff8fbd','c',0,-1,24],['#fdf6ea','c',0,0,9],['!#fff','r',-18,-10,7,3,1.500],['!#ffe15a','r',10,-14,7,3,1.500],['!#5ad1e8','r',13,6,7,3,1.500],['!#fff','r',-6,14,7,3,1.500],['!#ffe15a','r',-20,6,6,3,1.500],['!#5ad1e8','r',-6,-19,7,3,1.500]]],
    ['#1f7a4a',[['#8d5a2e','r',-5,18,10,13,1],['#2f9e4e','p','M0-10L27 21H-27Z'],['#3db565','p','M0-22L21 6H-21Z'],['#55c97b','p','M0-32L15-8H-15Z'],['!#ffd23f','c',-8,14,3],['!#e2361b','c',9,11,3],['!#ffd23f','c',3,-1,3]]],
    ['#2b6fb8',[['#4b5a78','p','M-4-13H4V18Q15 16 18 6L12 8L22-6L30 10L24 8Q20 30 0 31Q-20 30-24 8L-30 10L-22-6L-12 8L-18 6Q-15 16-4 18Z'],['#4b5a78','r',-14,-12,28,7,3],['#4b5a78','c',0,-22,8],['!#fbf4e4','c',0,-22,3.4]]]
  ],PA={};
  function chemin(s){return PA[s]||(PA[s]=new Path2D(s))}
  /* noir = l'ombre du dessin, d'une seule couleur */
  function icone(g,k,x,y,s,noir){g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.lineCap='round';IC[k][1].forEach(function(q){var c=q[0],f=c.charAt(0),n=null;if(f==='!'&&noir)return;
      if(q[1]==='p')n=chemin(q[2]);else{g.beginPath();if(q[1]==='c')g.arc(q[2],q[3],q[4],0,TAU);if(q[1]==='e')g.ellipse(q[2],q[3],q[4],q[5],q[6],0,TAU);if(q[1]==='r')rr(g,q[2],q[3],q[4],q[5],Math.min(q[6],q[4]/2,q[5]/2))}
      if(f==='-'){var t=function(l,z){g.lineWidth=l;g.strokeStyle=z;g.stroke(n)};if(noir)t(q[3]+3,noir);else{if(q[3]>3.2)t(q[3]+5,K);t(q[3],c.slice(1))}return}
      if(f!=='!'){g.lineWidth=5.4;g.strokeStyle=noir||K;n?g.stroke(n):g.stroke()}g.fillStyle=noir||(f==='!'?c.slice(1):c);n?g.fill(n):g.fill()});g.restore()}
  /* la bombe des cartes pièges */
  function bombe(g,s,t){g.save();g.scale(s,s);g.lineCap='round';g.strokeStyle='#8d5a2e';g.lineWidth=5;g.beginPath();g.moveTo(10,-14);g.quadraticCurveTo(14,-28,24,-25);g.stroke();circ(g,-2,6,22,'#2a2622');circ(g,-9,-2,5,'rgba(255,255,255,.55)');g.save();g.translate(9,-15);g.rotate(.6);box(g,-7,-5,14,9,2,'#4b443d');g.restore();var e=4+Math.sin(t*22)*2;circ(g,25,-25,e+3,'#ff9233');circ(g,25,-25,e,'#ffe15a');g.restore()}

  /* ---------- une carte ----------
     f : 0 = dos, 1 = face. o : v dessin, om ombre, gel, dos (couleurs), bord, pal (pâlie), t */
  /* petit : la carte est toute petite à l'écran, on ne dessine pas ses motifs */
  var petit=false,DOS=[['#d8361c','#b42510'],['#0d8f98','#0a6f77'],['#e07b1a','#bd600c'],['#7c4be0','#5f34ba'],['#2468c4','#1a4e98'],['#2a2622','#141210'],['#3d5a80','#2c4463'],['#c2571b','#9c4312'],['#d6458c','#b02f6f'],['#8f2318','#6d160e']];
  function carte(g,x,y,w,h,f,o){var e=doux(f),a=e*Math.PI,co=Math.abs(Math.cos(a)),lev=Math.sin(a),sx=Math.max(.02,co),q=Math.min(w,h)*.13,z=1+lev*.06+(o.up||0)*.05,dy=-lev*h*.1-(o.up||0)*7,D=DOS[o.dos||0];
    g.save();g.translate(x,y);g.rotate(o.ro||0);if(o.k)g.scale(o.k,o.k);
    g.fillStyle='rgba(20,18,16,.24)';rr(g,-w/2*sx-lev*3,-h/2+5+lev*8+(o.up||0)*5,w*sx+lev*6,h,q);g.fill();
    g.translate(0,dy);g.scale(sx*z,z);
    if(e<.5){box(g,-w/2,-h/2,w,h,q,D[0]);g.save();rr(g,-w/2+w*.08,-h/2+w*.08,w*.84,h-w*.16,q*.6);g.clip();g.fillStyle=D[1];g.fillRect(-w/2,-h/2,w,h);g.fillStyle='rgba(255,255,255,.13)';var p=w*.21;if(!petit)for(var i=-3;i<4;i++)for(var j=-4;j<5;j++){if((i+j)&1)continue;var cx=i*p,cy=j*p;g.beginPath();g.moveTo(cx,cy-p*.62);g.lineTo(cx+p*.62,cy);g.lineTo(cx,cy+p*.62);g.lineTo(cx-p*.62,cy);g.fill()}g.restore();
      rr(g,-w/2+w*.08,-h/2+w*.08,w*.84,h-w*.16,q*.6);g.strokeStyle=o.dos===5?'#e8b93c':'rgba(255,255,255,.75)';g.lineWidth=Math.max(1.4,w*.024);g.stroke();
      circ(g,0,0,w*.21,o.dos===5?'#e8b93c':'#fff');big(g,'?',0,0,w*.3,D[0]);
      if(o.gel){rr(g,-w/2,-h/2,w,h,q);g.fillStyle='rgba(190,232,252,.8)';g.fill();g.strokeStyle='#fff';g.lineWidth=Math.max(2,w*.04);g.stroke();flocon(g,0,0,w*.3,o.t||0)}}
    else{box(g,-w/2,-h/2,w,h,q,o.piege?'#ffd9cf':'#fffdf8');
      if(o.piege)bombe(g,w/82,o.t||0);else if(o.v>=0){rr(g,-w/2+w*.07,-h/2+w*.07,w*.86,h-w*.14,q*.62);g.fillStyle=IC[o.v][0];g.globalAlpha=.13;g.fill();g.globalAlpha=1;icone(g,o.v,0,0,Math.min(w,h)*.0105*(1+(o.saut||0)*.16),o.om?'#2a2622':null)}
      if(o.pal){g.globalAlpha=o.pal*.42;rr(g,-w/2,-h/2,w,h,q);g.fillStyle='#fffdf8';g.fill();g.globalAlpha=1}
      rr(g,-w/2,-h/2,w,h,q);g.strokeStyle=o.bord||'rgba(20,18,16,.2)';g.lineWidth=o.bord?Math.max(3.5,w*.055):1.5;g.stroke()}
    if(lev>.02){rr(g,-w/2,-h/2,w,h,q);g.fillStyle='rgba(20,18,16,'+(lev*.32).toFixed(3)+')';g.fill()}
    g.restore()}
  function flocon(g,x,y,r,t){g.save();g.translate(x,y);g.rotate(Math.sin(t*.7)*.15);g.strokeStyle='#2468c4';g.lineWidth=Math.max(2,r*.16);g.lineCap='round';for(var i=0;i<6;i++){g.rotate(TAU/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.moveTo(-r*.28,-r*.9);g.lineTo(0,-r*.6);g.lineTo(r*.28,-r*.9);g.stroke()}g.restore()}
  /* n cartes les plus grandes possible dans la zone z = [x0,x1,y0,y1] ; la dernière ligne est centrée */
  function range(n,z,max){var lw=z[1]-z[0],lh=z[3]-z[2],m=null,r,co;for(r=1;r<=8;r++){co=Math.ceil(n/r);var w=Math.min(max||150,lw/co*.89,lh/r*.89/1.2),re=co*r-n,s=w*(1-re*.035);if(!m||s>m.s)m={s:s,w:w,r:r,co:co}}
    var pw=Math.min(lw/m.co,m.w*1.17),ph=Math.min(lh/m.r,m.w*1.2*1.13),l=[];for(var i=0;i<n;i++){var li=Math.floor(i/m.co),k=li===m.r-1?n-m.co*(m.r-1):m.co,c=i-li*m.co,gx=c-(k-1)/2;l.push({x:(z[0]+z[1])/2+gx*pw,y:(z[2]+z[3])/2+(li-(m.r-1)/2)*ph,gx:gx,gy:li})}l.w=m.w;l.h=m.w*1.2;return l}

  /* ---------- règles ---------- */
  /* o : n groupes, g par groupe, om (ombres), sw (échanges après 2 erreurs), gl (cartes gelées), pi (pièges), co (en équipe) */
  function genere(o,graine){var q=X.rng(graine),g=o.g||2,ids=mel(q,IC.map(function(z,i){return i})).slice(0,o.n),l=[],i,E;ids.forEach(function(v){for(var k=0;k<g;k++)l.push([v,o.om&&k===1?1:0])});for(i=0;i<(o.pi||0);i++)l.push([-1,0]);l=mel(q,l);
    E={g:g,n:o.n,v:l.map(function(c){return c[0]}),om:l.map(function(c){return c[1]}),p:l.map(function(c,i){return i}),e:l.map(function(){return 0}),by:l.map(function(){return -1}),fr:l.map(function(){return 0}),ou:{},at:[],f:0,coups:0,rate:0,cs:0,sw:o.sw?1:0,co:o.co?1:0,R:Math.floor(q()*1e9)};
    if(o.gl){mel(q,E.v.map(function(v,i){return i})).slice(0,o.gl).forEach(function(i){E.fr[i]=1});degele(E)}return E}
  /* s'il ne reste plus aucun groupe jouable, toute la glace fond */
  function degele(E){var n={},ok=false,i;for(i=0;i<E.v.length;i++)if(E.v[i]>=0&&E.e[i]<2&&!E.fr[i]){n[E.v[i]]=(n[E.v[i]]||0)+1;if(n[E.v[i]]>=E.g)ok=true}if(ok||E.f>=E.n)return [];var l=[];for(i=0;i<E.v.length;i++)if(E.fr[i]){E.fr[i]=0;l.push(i)}return l}
  function attend(E,i){for(var k=0;k<E.at.length;k++)if(E.at[k].l.indexOf(i)>=0)return E.at[k];return null}
  /* en équipe chacun a ses propres essais ; sinon la table est à tout le monde */
  function mien(E,a,qui){return !E.co||a.q===qui}
  function peut(E,i,qui){if(E.e[i]===0)return !E.fr[i];var a=E.e[i]===1&&attend(E,i);return !!a&&mien(E,a,qui)}
  function ferme(E,f){E.at=E.at.filter(function(a){if(!f(a))return true;a.l.forEach(function(i){if(E.e[i]===1)E.e[i]=0});return false})}
  function alea(E){E.R=(E.R*1103515245+12345)%2147483648;return E.R/2147483648}
  /* retourne la carte i. Renvoie null si ce n'est pas possible, sinon {q: ouvre, paire, rate ou piege, l: les cartes, sw, fo} */
  function joue(E,i,qui){if(!peut(E,i,qui))return null;ferme(E,function(a){return mien(E,a,qui)});
    if(E.v[i]<0){E.e[i]=3;E.coups+=2;E.rate+=2;return {q:'piege',l:[i]}}
    var L=E.ou[qui]||(E.ou[qui]=[]),k;E.e[i]=1;L.push(i);
    if(E.co&&E.g===2&&L.length===1)for(k in E.ou)if(k!==String(qui)&&E.ou[k].length===1&&E.v[E.ou[k][0]]===E.v[i]){var au=E.ou[k][0];E.ou[k]=[];L.unshift(au);var aide=k;break}
    if(E.v[L[0]]!==E.v[i]){E.ou[qui]=[];E.coups++;E.rate++;E.cs++;E.at.push({l:L,q:qui,t:0});var r={q:'rate',l:L};
      if(E.sw&&E.cs>=2){var c=[];E.e.forEach(function(e,j){if(e===0&&!E.fr[j])c.push(j)});if(c.length>3){var a=c.splice(Math.floor(alea(E)*c.length),1)[0],b=c[Math.floor(alea(E)*c.length)],t=E.p[a];E.p[a]=E.p[b];E.p[b]=t;E.cs=0;r.sw=[a,b]}}return r}
    if(L.length<E.g)return {q:'ouvre',l:[i]};
    E.ou[qui]=[];E.coups++;E.cs=0;E.f++;L.forEach(function(j){E.e[j]=2;E.by[j]=qui});r={q:'paire',l:L,aide:aide};
    if(E.fr.some(function(x){return x})){var pl=places(E),fo=[];E.fr.forEach(function(x,j){if(x&&L.some(function(m){var A=pl[E.p[m]],B=pl[E.p[j]];return Math.abs(A.gx-B.gx)<1.1&&Math.abs(A.gy-B.gy)<1.1})){E.fr[j]=0;fo.push(j)}});r.fo=fo.concat(degele(E))}
    return r}
  function places(E){return range(E.v.length,E.z||[24,936,70,526],E.mx||132)}
  function gagne(E){return E.f>=E.n}
  function vieillit(E,dt){E.at.forEach(function(a){a.t+=dt});ferme(E,function(a){return a.t>1})}

  /* la mémoire d'un robot : m[i]=1 s'il se souvient de la carte i. Il ne regarde jamais une carte qu'il n'a pas vue. */
  function voit(E,m,l,garde,q){l.forEach(function(i){if(q()<garde)m[i]=1;else delete m[i]})}
  function choix(E,m,qui,q){var L=E.ou[qui]||[],l=[],par={},i,v;for(i=0;i<E.v.length;i++)if(peut(E,i,qui)&&L.indexOf(i)<0){l.push(i);if(m[i]&&E.v[i]>=0)(par[E.v[i]]=par[E.v[i]]||[]).push(i)}
    if(!l.length)return -1;function au(z){return z[Math.floor(q()*z.length)]}var inc=l.filter(function(i){return !m[i]}),con=l.filter(function(i){return m[i]&&E.v[i]>=0});
    if(L.length){var c=par[E.v[L[0]]];if(c)return c[0];return inc.length?au(inc):au(l)}
    for(v in par)if(par[v].length>=E.g)return par[v][0];return inc.length?au(inc):con.length?au(con):au(l)}
  /* le nombre d'essais de quelqu'un qui n'oublie rien, en moyenne : sert à fixer les étoiles */
  function essais(o,n){var tot=0;for(var k=0;k<n;k++){var E=genere(o,77+k*13),q=X.rng(500+k),m={},g=0;if(o.ap)E.v.forEach(function(v,i){if(q()<o.garde)m[i]=1});while(!gagne(E)&&g++<900){var i=choix(E,m,0,q);if(i<0)break;var r=joue(E,i,0);if(r)m[i]=1}tot+=E.coups}return tot/n}

  /* ---------- la table : les cartes qui bougent ----------
     E est toujours à jour tout de suite, le reste n'est que du dessin : on peut enchaîner sans attendre. */
  function table(E,o){o=o||{};var P={E:E,z:o.z||[24,936,70,526],mx:o.mx||132,dos:o.dos||0,ap:o.ap||0,t:0,hov:-1,kb:-1,pa:[],ou:o.ou,vite:o.vite,c:[]};E.z=P.z;E.mx=P.mx;place(P);
    var n=E.v.length;P.dist=o.vite?0:Math.min(.75,n*.03)+.38;P.prete=P.dist+(P.ap?P.ap+.55:0);
    E.v.forEach(function(v,i){var p=P.pl[E.p[i]];P.c.push({x:p.x,y:p.y,a:E.e[i]?1:0,up:0,sh:0,sa:0,fl:0,pal:E.e[i]===2?1:0})});return P}
  function place(P){P.pl=range(P.E.v.length,P.z,P.mx);P.w=P.pl.w;P.h=P.pl.h}
  function pret(P){return P.t>=P.prete}
  function touche(P,x,y){for(var i=0;i<P.E.v.length;i++){var p=P.pl[P.E.p[i]];if(Math.abs(x-p.x)<P.w*.55&&Math.abs(y-p.y)<P.h*.54)return i}return -1}
  function eclat(P,x,y,c,n){if(window.PP_LEGER)n=n>>1;for(var i=0;i<n;i++){var a=Math.random()*TAU,v=70+Math.random()*300;P.pa.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-110,t:1,c:Math.random()<.35?'#fff':c,s:2.5+Math.random()*4})}}
  /* le dessin qui suit un coup joué */
  function montre(P,r,coul){if(!r)return;var E=P.E;P.an=P.an||[];function dit(q){if(P.ou)P.ou(q,r)}
    if(r.q==='ouvre')dit('tourne');if(r.q==='piege'){dit('tourne');P.an.push({t:-.2,f:function(){dit('piege');var p=P.pl[E.p[r.l[0]]];P.c[r.l[0]].sh=1;eclat(P,p.x,p.y,'#ff7a2a',40)}})}
    if(r.q==='rate'){dit('tourne');P.an.push({t:-.3,f:function(){dit('rate');r.l.forEach(function(i){P.c[i].sh=1})}});if(r.sw)P.an.push({t:-1.05,f:function(){dit('echange');r.sw.forEach(function(i){var c=P.c[i];c.mv={x:c.x,y:c.y,t:0}})}})}
    if(r.q==='paire'){dit('tourne');P.an.push({t:-.26,f:function(){dit('paire');r.l.forEach(function(i){var c=P.c[i],p=P.pl[E.p[i]];c.sa=1;c.fl=1;eclat(P,p.x,p.y,coul||'#ffd23f',18)});(r.fo||[]).forEach(function(i){var p=P.pl[E.p[i]];P.c[i].fl=1;eclat(P,p.x,p.y,'#cfefff',14)});if(r.fo&&r.fo.length)dit('fonte')}})}}
  function pasT(P,dt){var E=P.E,i,av=P.t;P.t+=dt;vieillit(E,dt);
    if(P.an)P.an=P.an.filter(function(a){a.t+=dt;if(a.t<0)return true;a.f();return false});
    var D=P.ap&&P.t>P.dist&&P.t<P.dist+P.ap;if(P.ap&&P.ou&&!P.vite){if(av<=P.dist&&P.t>P.dist)P.ou('montre');if(av<P.dist+P.ap&&P.t>=P.dist+P.ap)P.ou('cache')}
    for(i=0;i<E.v.length;i++){var c=P.c[i],p=P.pl[E.p[i]],ci=E.e[i]?1:0;if(D&&E.v[i]>=0&&P.t>P.dist+E.p[i]*.012)ci=1;
      /* les deux cartes échangées bougent seulement quand l'essai raté se recache */
      if(c.mv){c.mv.t+=dt/.5;if(c.mv.t>=1)c.mv=null}if(!c.mv&&!(P.an&&P.an.length)){c.x+=(p.x-c.x)*Math.min(1,dt*14);c.y+=(p.y-c.y)*Math.min(1,dt*14)}
      c.a+=Math.max(-dt/.3,Math.min(dt/.3,ci-c.a));var h=P.hov===i&&!P.tac&&pret(P)&&E.e[i]===0&&!E.fr[i]&&!P.bloc?1:0;c.up+=(h-c.up)*Math.min(1,dt*18);c.sh=Math.max(0,c.sh-dt*2.2);c.sa=Math.max(0,c.sa-dt*1.9);c.fl=Math.max(0,c.fl-dt*2);c.pal+=((E.e[i]>=2&&!c.sa?1:0)-c.pal)*Math.min(1,dt*4)}
    for(i=P.pa.length-1;i>=0;i--){var q=P.pa[i];q.t-=dt*1.5;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=560*dt;if(q.t<=0)P.pa.splice(i,1)}}
  /* o.coul(qui) : la couleur du joueur qui a trouvé la paire (sinon vert) */
  function dessine(P,g,o){o=o||{};petit=!!o.petit;var E=P.E,ordre=E.v.map(function(v,i){return i});ordre.sort(function(a,b){return (P.c[a].mv?2:0)+P.c[a].sa+P.c[a].up-(P.c[b].mv?2:0)-P.c[b].sa-P.c[b].up||a-b});
    ordre.forEach(function(i){var c=P.c[i],p=P.pl[E.p[i]],x=c.x,y=c.y,ro=0,k=1,b=null;
      if(!P.vite&&P.t<P.dist){var d=(P.t-E.p[i]*Math.min(.03,.75/E.v.length))/.38;if(d<=0)return;d=eo(d);x=480+(x-480)*d;y=640+(y-640)*d;ro=(1-d)*(i%2?1.2:-1.2)}
      if(c.mv){var e=doux(c.mv.t),dx=p.x-c.mv.x,dy=p.y-c.mv.y,l=Math.hypot(dx,dy)||1;x=c.mv.x+dx*e;y=c.mv.y+dy*e;var ar=Math.sin(e*Math.PI)*46;x+=-dy/l*ar;y+=dx/l*ar;k=1+Math.sin(e*Math.PI)*.12;if(c.mv.t>=.97){c.x=p.x;c.y=p.y}}
      if(c.sh)x+=Math.sin(c.sh*26)*7*c.sh;if(c.sa){y-=Math.abs(Math.sin((1-c.sa)*Math.PI*2))*18*c.sa;ro+=Math.sin((1-c.sa)*14)*.06*c.sa}
      if(E.e[i]===2)b=o.coul?o.coul(E.by[i]):'#1f9d5a';else if(E.e[i]===1&&attend(E,i)&&c.a>.8)b='#e2361b';else if(E.e[i]===1&&o.coul)for(var q in E.ou)if(E.ou[q].indexOf(i)>=0)b=o.coul(q);
      carte(g,x,y,P.w,P.h,c.a,{v:E.v[i],om:E.om[i],gel:E.fr[i],piege:E.v[i]<0,dos:P.dos,bord:b,ro:ro,k:k,up:c.up,saut:c.sa,pal:c.pal,t:P.t+i});
      if(c.fl>0){g.save();g.globalAlpha=c.fl;ring(g,x,y,P.w*(.5+(1-c.fl)*.55),'#fff',10*c.fl);g.restore()}
      if(P.kb===i){rr(g,x-P.w/2-6,y-P.h/2-6,P.w+12,P.h+12,P.w*.18);g.strokeStyle='#fff';g.lineWidth=8;g.stroke();g.strokeStyle=o.ck||CO.R;g.lineWidth=4;g.stroke()}});
    P.pa.forEach(function(p){g.globalAlpha=cl(p.t*1.5);circ(g,p.x,p.y,p.s*(.5+p.t*.5),p.c)});g.globalAlpha=1;
    petit=false}
  /* ce qui reste du temps pour regarder les cartes, de 1 à 0 */
  function regarde(P){return P.ap&&P.t>P.dist&&P.t<P.dist+P.ap?1-(P.t-P.dist)/P.ap:0}
  function pastille(g,m,x,y,c,barre){g.font='700 21px "Inter Tight", system-ui, sans-serif';var w=g.measureText(m).width+36;box(g,x-w/2,y-22,w,44,12,c||'rgba(20,18,16,.92)');lab(g,m,x,y+(barre!=null?-3:1),21,'#fff');if(barre!=null){g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-w/2+16,y+12,w-32,4);g.fillStyle='#ffd23f';g.fillRect(x-w/2+16,y+12,(w-32)*cl(barre),4)}}

  /* ---------- décors ---------- */
  var DEC=[{n:'Le salon',c:'#b8560c'},{n:'La plage',c:'#0d7f88'},{n:'La forêt',c:'#1f7a4a'},{n:'L\'espace',c:'#5a3fae'},{n:'La banquise',c:'#2b6fb8'},{n:'Le théâtre',c:'#b01a36'},{n:'La ville',c:'#3d5a80'},{n:'Le désert',c:'#b5651d'},{n:'Les bonbons',c:'#c43a7e'},{n:'Le volcan',c:'#8f2318'}],FD={};
  function pan(g,a,b){var d=g.createLinearGradient(0,0,0,H);d.addColorStop(0,a);d.addColorStop(1,b);g.fillStyle=d;g.fillRect(0,0,W,H)}
  function peintDecor(g,n){var q=X.rng(n+11),i,k,x,y;function f(c){g.fillStyle=c}function poly(l,c){f(c);g.beginPath();l.forEach(function(p){g.lineTo(p[0],p[1])});g.closePath();g.fill()}function ov(x,y,a,b,r,c){f(c);g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()}
    if(n===0){pan(g,'#dba56a','#c98c4e');for(y=56,i=0;y<H;y+=61,i++){f(i%2?'rgba(255,240,210,.1)':'rgba(110,60,20,.06)');g.fillRect(0,y,W,61);f('rgba(110,60,20,.28)');g.fillRect(0,y,W,2.5);for(k=0;k<3;k++)g.fillRect(((i*271+k*350)%W),y,2.5,61);g.strokeStyle='rgba(110,60,20,.13)';g.lineWidth=2;for(k=0;k<5;k++){x=q()*W;g.beginPath();g.moveTo(x,y+14+q()*36);g.bezierCurveTo(x+40,y+10+q()*30,x+90,y+20+q()*30,x+150,y+14+q()*36);g.stroke()}}
      box(g,60,82,840,430,215,'rgba(150,40,30,.28)');rr(g,82,104,796,386,193);g.strokeStyle='rgba(255,236,200,.4)';g.lineWidth=5;g.setLineDash([16,12]);g.stroke();g.setLineDash([])}
    if(n===1){pan(g,'#f5deaa','#ecca86');f('#5cc6d6');g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,112);for(x=W;x>=0;x-=20)g.lineTo(x,116+Math.sin(x*.021)*16+Math.sin(x*.05)*6);g.fill();g.strokeStyle='#fff';g.lineWidth=11;g.lineCap='round';g.beginPath();for(x=0;x<=W;x+=20)g.lineTo(x,120+Math.sin(x*.021)*16+Math.sin(x*.05)*6);g.stroke();for(i=0;i<260;i++)circ(g,q()*W,150+q()*390,1+q()*1.6,'rgba(160,110,40,.25)');
      function etm(x,y,r,c){f(c);g.beginPath();for(var i=0;i<10;i++){var a=i*TAU/10+x,z=i%2?r*.5:r;g.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z)}g.closePath();g.lineJoin='round';g.lineWidth=9;g.strokeStyle=c;g.stroke();g.fill()}etm(52,470,24,'#ef7a4a');etm(912,210,18,'#ef7a4a');for(i=0;i<2;i++){x=i?900:70;y=i?480:220;f('#fff3e0');g.beginPath();g.arc(x,y,25,Math.PI,0);g.lineTo(x,y+20);g.closePath();g.fill();g.strokeStyle='#e0a98a';g.lineWidth=2.5;for(k=-2;k<3;k++){g.beginPath();g.moveTo(x,y+19);g.lineTo(x+k*9,y-21+Math.abs(k)*4);g.stroke()}}}
    if(n===2){pan(g,'#8cc46e','#5f9f52');for(i=0;i<180;i++){x=q()*W;y=56+q()*484;g.strokeStyle=i%2?'rgba(40,95,40,.24)':'rgba(230,255,190,.28)';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+(q()-.5)*7,y-9-q()*8);g.stroke()}
      for(i=0;i<26;i++){var b=i<13;x=(i%13)*80+q()*30-10;y=b?52+q()*16:H-8+q()*14;for(k=0;k<3;k++)ov(x+(k-1)*24,y+(k===1?(b?14:-14):0),30,24,0,['#2f7040','#3b8450','#4a9a5c'][(i+k)%3])}[[34,420],[925,350]].forEach(function(p){f('#fbf4e4');rr(g,p[0]-7,p[1],14,26,6);g.fill();f('#d8361c');g.beginPath();g.arc(p[0],p[1]+4,22,Math.PI,0);g.fill();circ(g,p[0]-8,p[1]-7,4,'#fff');circ(g,p[0]+7,p[1]-4,3.5,'#fff')});[[40,230],[918,180],[930,470]].forEach(function(p){for(k=0;k<5;k++)circ(g,p[0]+Math.cos(k*TAU/5)*8,p[1]+Math.sin(k*TAU/5)*8,6,'#fff');circ(g,p[0],p[1],5,'#ffd23f')})}
    if(n===3){pan(g,'#171338','#2f2160');var h=g.createRadialGradient(700,420,20,700,420,420);h.addColorStop(0,'rgba(190,80,200,.34)');h.addColorStop(1,'rgba(190,80,200,0)');f(h);g.fillRect(0,0,W,H);for(i=0;i<210;i++)circ(g,q()*W,q()*H,.7+q()*1.7,'rgba(255,255,255,'+(.3+q()*.7)+')');circ(g,40,480,110,'#e88a4a');ov(70,450,30,12,-.5,'#f5ab70');ov(20,510,40,12,-.3,'#d37333');g.strokeStyle='rgba(255,220,170,.75)';g.lineWidth=9;g.beginPath();g.ellipse(40,480,160,34,-.32,-.75,2.2);g.stroke();circ(g,905,140,52,'#5aa9d8');ov(890,125,22,12,.4,'#8fcff0');ov(925,160,16,9,.2,'#3f8cbb')}
    if(n===4){pan(g,'#dff3fd','#b5dff2');for(i=0;i<9;i++){x=q()*W;y=70+q()*440;ov(x,y,70+q()*120,20+q()*24,0,'rgba(255,255,255,.42)')}g.strokeStyle='rgba(80,150,200,.38)';g.lineWidth=3;for(i=0;i<8;i++){x=q()*W;y=60+q()*460;g.beginPath();g.moveTo(x,y);for(k=0;k<4;k++){x+=(q()-.3)*70;y+=(q()-.4)*50;g.lineTo(x,y)}g.stroke()}
      poly([[0,H],[0,470],[60,455],[120,498],[200,510],[230,H]],'#3f97c9');poly([[W,H],[W,430],[905,452],[870,500],[760,515],[740,H]],'#3f97c9');poly([[0,56],[0,150],[46,128],[80,86],[150,56]],'#3f97c9');poly([[W,56],[W,130],[900,110],[830,72],[800,56]],'#3f97c9');[[918,396],[38,410]].forEach(function(p){ov(p[0],p[1],17,26,0,'#22304a');ov(p[0],p[1]+5,11,19,0,'#fff');circ(g,p[0]-5,p[1]-13,2.4,'#fff');circ(g,p[0]+5,p[1]-13,2.4,'#fff');poly([[p[0]-5,p[1]-8],[p[0]+5,p[1]-8],[p[0],p[1]-1]],'#ff9d2e');ov(p[0]-7,p[1]+26,7,3.500,0,'#ff9d2e');ov(p[0]+7,p[1]+26,7,3.500,0,'#ff9d2e')})}
    if(n===5){pan(g,'#5c1023','#3a0a18');poly([[0,H],[0,430],[W,430],[W,H]],'#8a5230');for(i=0;i<13;i++){f('rgba(40,16,6,.3)');g.fillRect(i*80,430,2.5,120)}f('rgba(40,16,6,.4)');g.fillRect(0,430,W,5);[[260,480],[700,480]].forEach(function(p){var l=g.createLinearGradient(0,40,0,H);l.addColorStop(0,'rgba(255,236,170,.36)');l.addColorStop(1,'rgba(255,236,170,.04)');f(l);g.beginPath();g.moveTo(p[0]-20,40);g.lineTo(p[0]+20,40);g.lineTo(p[0]+210,H);g.lineTo(p[0]-210,H);g.fill()});
      [0,1].forEach(function(s){for(i=0;i<5;i++){x=i*25;f(i%2?'#b81f35':'#d82a42');g.beginPath();var a=s?W-x:x,d=s?-1:1;g.moveTo(a,40);g.lineTo(a+d*27,40);g.quadraticCurveTo(a+d*(30-i*2),300,a+d*(24-i*9),H);g.lineTo(a-d*(i*8),H);g.quadraticCurveTo(a+d*2,300,a,40);g.fill()}});for(i=0;i<12;i++){x=i*80+40;f(i%2?'#b81f35':'#d82a42');g.beginPath();g.ellipse(x,52,44,34,0,0,Math.PI);g.fill();g.strokeStyle='#e8b93c';g.lineWidth=4;g.beginPath();g.ellipse(x,52,42,33,0,.1,Math.PI-.1);g.stroke()}}}
  /* la ville la nuit, le désert, les bonbons et le volcan */
  function peintDecor2(g,n){var q=X.rng(n+31),i,k,x,y,w,h;function f(c){g.fillStyle=c}function ov(x,y,a,b,r,c){f(c);g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()}function poly(l,c){f(c);g.beginPath();l.forEach(function(p){g.lineTo(p[0],p[1])});g.closePath();g.fill()}
    function vague(y0,a,l,c,ph){f(c);g.beginPath();g.moveTo(0,H);for(x=0;x<=W;x+=16)g.lineTo(x,y0+Math.sin(x/l+ph)*a+Math.sin(x/l*2.3+ph)*a*.25);g.lineTo(W,H);g.fill()}
    if(n===6){pan(g,'#1c2c4a','#4a6a94');for(i=0;i<90;i++)circ(g,q()*W,56+q()*230,.7+q()*1.2,'rgba(255,255,255,'+(.25+q()*.5)+')');circ(g,850,130,36,'#f7ecc4');circ(g,866,120,31,'#26385a');
      ['#2b4163','#1d2d49'].forEach(function(c,z){for(x=-20;x<W;){w=58+q()*56;h=(z?90:190)+q()*(z?130:150);f(c);g.fillRect(x,H-h,w,h);if(q()<.4)g.fillRect(x+w/2-2,H-h-24,4,24);for(y=H-h+14;y<H-12;y+=22)for(k=x+10;k<x+w-14;k+=18){f(q()<.42?(z?'rgba(255,214,110,.75)':'rgba(255,214,110,.35)'):'rgba(255,255,255,.05)');g.fillRect(k,y,9,12)}x+=w+(z?16:3)}})}
    if(n===7){pan(g,'#f9c46b','#f2a24e');circ(g,790,140,66,'rgba(255,244,200,.4)');circ(g,790,140,46,'#fff1c2');poly([[90,330],[260,140],[430,330]],'#d98a3e');poly([[260,140],[430,330],[310,330]],'#bf7230');poly([[330,330],[440,205],[555,330]],'#d98a3e');poly([[440,205],[555,330],[474,330]],'#bf7230');vague(312,24,150,'#e9a552',.4);vague(388,28,190,'#dd9240',2.1);vague(470,20,130,'#cd8033',4);
      [[60,440,1],[905,410,1.15],[868,512,.7]].forEach(function(p){g.save();g.translate(p[0],p[1]);g.scale(p[2],p[2]);ov(4,4,38,8,0,'rgba(110,50,10,.25)');g.strokeStyle='#3f7d4a';g.lineCap='round';g.lineJoin='round';g.lineWidth=20;g.beginPath();g.moveTo(0,0);g.lineTo(0,-74);g.moveTo(0,-24);g.lineTo(-27,-24);g.lineTo(-27,-48);g.moveTo(0,-36);g.lineTo(27,-36);g.lineTo(27,-62);g.stroke();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=3;g.beginPath();g.moveTo(-3,-4);g.lineTo(-3,-72);g.stroke();circ(g,0,-85,6,'#ef5a78');g.restore()});for(i=0;i<120;i++)circ(g,q()*W,340+q()*200,1+q()*1.5,'rgba(130,70,20,.2)')}
    if(n===8){pan(g,'#ffd3e6','#f7a9cd');for(i=-6;i<22;i++)poly([[i*80,H],[i*80+38,H],[i*80+300,0],[i*80+262,0]],'rgba(255,255,255,.17)');
      f('#fff');g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,74);for(x=W;x>=0;x-=80){g.arc(x-40,74,40,0,Math.PI)}g.fill();for(i=0;i<46;i++){g.save();g.translate(q()*W,66+q()*34);g.rotate(q()*3);box(g,-7,-2.5,14,5,2.5,['#e2361b','#ffc21a','#2f7fe0','#1f9d5a','#8a4bd8'][i%5]);g.restore()}
      [[52,330,'#e2361b'],[914,300,'#8a4bd8']].forEach(function(p){f('#fff');g.fillRect(p[0]-4,p[1],8,170);circ(g,p[0],p[1],42,p[2]);g.strokeStyle='#fff';g.lineWidth=8;g.lineCap='round';g.beginPath();for(k=0;k<60;k++)g.lineTo(p[0]+Math.cos(k*.24)*k*.55,p[1]+Math.sin(k*.24)*k*.55);g.stroke()});for(i=0;i<11;i++){x=i*98-10;ov(x,H+4,62,34+q()*14,0,['#ff7fb0','#ffe08a','#8fd8c4'][i%3])}}
    if(n===9){pan(g,'#4a1712','#23100f');h=g.createRadialGradient(480,150,10,480,150,420);h.addColorStop(0,'rgba(255,120,40,.6)');h.addColorStop(1,'rgba(255,120,40,0)');f(h);g.fillRect(0,0,W,H);poly([[110,H],[400,175],[560,175],[850,H]],'#3a1a17');poly([[560,175],[850,H],[620,H],[505,175]],'#2c1211');f('#ff8a2a');g.beginPath();g.moveTo(400,175);g.lineTo(560,175);g.lineTo(540,250);g.lineTo(522,214);g.lineTo(498,330);g.lineTo(474,226);g.lineTo(446,280);g.lineTo(430,212);g.closePath();g.fill();ov(480,175,80,12,0,'#ffc34a');
      for(i=0;i<60;i++)circ(g,q()*W,60+q()*420,1+q()*2.4,'rgba(255,'+Math.round(120+q()*100)+',50,'+(.3+q()*.6)+')');vague(490,11,60,'#c93a12',0);vague(508,9,48,'#f0631c',2);vague(526,6,40,'#ffa52e',4);[[0,H,150,120],[W,H,-170,150]].forEach(function(p){poly([[p[0],p[1]],[p[0],p[1]-p[3]],[p[0]+p[2]*.35,p[1]-p[3]*.8],[p[0]+p[2]*.6,p[1]-p[3]*.4],[p[0]+p[2],p[1]]],'#1b0c0b')})}}
  function decor(g,n){n=n||0;if(!FD[n]){var c=document.createElement('canvas');c.width=1440;c.height=810;var x=c.getContext('2d');x.scale(1.5,1.5);(n>5?peintDecor2:peintDecor)(x,n);FD[n]=c}g.drawImage(FD[n],0,0,W,H)}

  /* ---------- les 8 épreuves ----------
     mk(q,d) prépare la manche. dn : le clic. Il renvoie 1 réussi, -1 raté, 2 une étape de faite, 0 rien.
     but(o,t) = où cliquer maintenant, a = c'est le moment (pour les robots, la démonstration et les images du menu). */
  var J={};
  function tire(q,n,sauf){return mel(q,IC.map(function(z,i){return i}).filter(function(i){return !sauf||sauf.indexOf(i)<0})).slice(0,n)}
  function dansC(p,l,x,y){return Math.abs(x-p.x)<l.w*.55&&Math.abs(y-p.y)<l.h*.54}
  function sur(l,x,y){for(var i=0;i<l.length;i++)if(dansC(l[i],l,x,y))return i;return -1}
  function tour(t,a,d){return cl((t-a)/(d||.3))}
  function compte(g,i,n){big(g,i+' / '+n,480,100,40,'#fff')}

  J.place={n:'Où est-elle ?',c:'#b8560c',dec:0,r:function(){return 'Retiens la place des cartes, puis retrouve celle qu\'on te demande'},
    mk:function(q,d){var n=Math.round(lerp(5,14,d)),k=d<.35?1:d<.75?2:3,v=lerp(.32,.2,d)*n+1.1;return {l:tire(q,n),nb:k,c:mel(q,Array.apply(null,{length:n}).map(function(z,i){return i})).slice(0,k),i:0,ou:{},v:v,t0:v+.35,p:range(n,[278,940,72,526],140),lim:v+.35+k*lerp(5,3.4,d),par:(v+.35+k*1.3)*1000}},
    dn:function(o,t,x,y){if(t<o.t0)return 0;var i=sur(o.p,x,y);if(i<0||o.ou[i]!=null)return 0;o.ou[i]=t;if(i!==o.c[o.i]){o.faux=i;return -1}o.i++;o.tc=t;return o.i>=o.nb?1:2},
    but:function(o,t){var p=o.p[o.c[Math.min(o.i,o.nb-1)]];return {x:p.x,y:p.y,a:t>o.t0+.45&&t>(o.tc||0)+.45,r:o.p.w*.5}},
    draw:function(g,o,t){decor(g,0);var s=this;box(g,30,130,220,340,18,'rgba(20,18,16,.88)');if(t<o.t0-.2){lab(g,'Mémorise',140,250,25,'#fff');big(g,Math.max(1,Math.ceil(o.v-t)),140,320,80,'#ffd23f')}else{var c=o.l[o.c[Math.min(o.i,o.nb-1)]],a=o.tc!=null?tour(t,o.tc+.12):tour(t,o.t0-.2);lab(g,'Trouve',140,170,25,'#fff');carte(g,140,312,150,180,o.tc!=null&&t<o.tc+.12?1:a,{v:c,dos:0,t:t});if(o.nb>1)for(var z=0;z<o.nb;z++)circ(g,140+(z-(o.nb-1)/2)*26,436,7,z<o.i?'#3fe09a':'#5b544b')}
      o.p.forEach(function(p,i){var f=o.ou[i]!=null?tour(t,o.ou[i]):1-tour(t,o.v+i*.012),b=o.ou[i]!=null&&f>.6?(o.faux===i?CO.R:'#1f9d5a'):null;if(o.faux!=null&&i===o.c[o.i]){f=tour(t,o.ou[o.faux]+.1);b='#1f9d5a'}carte(g,p.x,p.y,o.p.w,o.p.h,f,{v:o.l[i],dos:0,bord:b,t:t})})}};

  J.suite={n:'La suite',c:'#0d7f88',dec:1,r:function(){return 'Les cartes se montrent une par une : refais la même suite'},
    mk:function(q,d){var n=d<.3?4:d<.7?6:8,m=Math.round(lerp(3,7,d)),l=[],v=lerp(.72,.44,d);for(var i=0;i<m;i++){var k;do k=Math.floor(q()*n);while(k===l[i-1]);l.push(k)}return {ic:tire(q,n),l:l,i:0,v:v,t0:.45+m*v+.1,p:range(n,[70,890,140,526],138),lim:.55+m*v+m*lerp(2.2,1.4,d)+1.5,par:(.55+m*(v+.75))*1000}},
    dn:function(o,t,x,y){if(t<o.t0)return 0;var i=sur(o.p,x,y);if(i<0)return 0;o.vu={i:i,t:t};if(i!==o.l[o.i]){o.faux=i;return -1}o.i++;return o.i>=o.l.length?1:2},
    but:function(o,t){var p=o.p[o.l[Math.min(o.i,o.l.length-1)]];return {x:p.x,y:p.y,a:t>o.t0+.15&&(!o.vu||t>o.vu.t+.3),r:o.p.w*.5}},
    draw:function(g,o,t){decor(g,1);var m=o.l.length,k=Math.floor((t-.45)/o.v),u=((t-.45)/o.v)%1,mo=t<o.t0&&t>.45&&k<m?o.l[k]:-1,i;o.p.forEach(function(p,i){var f=0,b=null,z=1;if(mo===i){f=u<.4?u/.4:u>.72?1-(u-.72)/.28:1;z=1+.09*Math.sin(cl(u)*Math.PI);b='#ffb800'}if(o.vu&&o.vu.i===i){var e=t-o.vu.t;f=e<.2?e/.2:o.faux===i?1:cl(1-(e-.36)/.22);b=o.faux===i?CO.R:'#1f9d5a'}if(o.faux!=null&&i===o.l[o.i]){f=tour(t,o.vu.t+.1);b='#1f9d5a'}
        carte(g,p.x,p.y,o.p.w,o.p.h,f,{v:o.ic[i],dos:1,k:z,bord:b,t:t})});
      if(t<o.t0)pastille(g,'Regarde bien',480,102,K);else{box(g,480-m*25-10,78,m*50+20,48,14,K);for(i=0;i<m;i++){var x=480+(i-(m-1)/2)*50;circ(g,x,102,18,i<o.i?'#fff':'#4a443c');if(i<o.i)icone(g,o.ic[o.l[i]],x,102,.4);else lab(g,i+1,x,103,16,'#b9b0a2')}}}};

  J.disparue={n:'La disparue',c:'#1f7a4a',dec:2,r:function(){return 'Une carte disparaît : laquelle manque ?'},
    mk:function(q,d){var n=Math.round(lerp(4,12,d)),l=tire(q,n),v=lerp(.42,.26,d)*n+.9,m=Math.floor(q()*n),r=l.filter(function(z,i){return i!==m}),nb=4,ch=mel(q,[l[m]].concat(tire(q,nb-1,l)));if(d>.55)r=mel(q,r);
      return {l:l,m:m,r:r,mel:d>.55,ch:ch,v:v,t0:v+.75,p:range(n,[60,900,72,374],116),p2:range(n-1,[60,900,72,374],116),pc:ch.map(function(z,i){return {x:480+(i-(nb-1)/2)*122,y:462}}),lim:v+.75+lerp(8,5,d),par:(v+.75+1.9)*1000}},
    dn:function(o,t,x,y){if(t<o.t0)return 0;o.pc.w=94;o.pc.h=112;var i=sur(o.pc,x,y);if(i<0)return 0;o.cl=i;o.tc=t;return o.ch[i]===o.l[o.m]?1:-1},
    but:function(o,t){var p=o.pc[o.ch.indexOf(o.l[o.m])];return {x:p.x,y:p.y,a:t>o.t0+.7,r:44}},
    draw:function(g,o,t){decor(g,2);var av=t<o.v+.36,P=av||!o.mel?o.p:o.p2,L=av||!o.mel?o.l:o.r;P.forEach(function(p,i){if(!av&&!o.mel&&i===o.m){rr(g,p.x-P.w/2,p.y-P.h/2,P.w,P.h,P.w*.13);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=3;g.setLineDash([9,8]);g.stroke();g.setLineDash([]);big(g,'?',p.x,p.y,P.w*.5,'#fff');return}var z=bo((t-i*.02)/.25);if(z>0)carte(g,p.x,p.y,P.w,P.h,1,{v:L[i],k:z,t:t})});
      /* le rideau de feuilles passe devant pendant qu'une carte s'en va */
      var e=t<o.v?0:t<o.v+.36?eo((t-o.v)/.32):1-eo((t-o.v-.42)/.32);if(e>0){[0,1].forEach(function(s){var x=s?W-485*e:485*e-W;g.fillStyle='#2f7040';g.fillRect(x,56,W,330);for(var y=66;y<400;y+=34)circ(g,s?x:x+W,y,24,y%68<34?'#3b8450':'#2f7040')})}
      box(g,218,392,524,140,18,K);if(t<o.v)pastille(g,'Retiens toutes les cartes',480,462,K,1-t/o.v);else o.pc.forEach(function(p,i){var f=tour(t,o.t0-.28+i*.05),b=o.cl===i?(o.ch[i]===o.l[o.m]?'#1f9d5a':CO.R):o.cl!=null&&o.ch[i]===o.l[o.m]?'#1f9d5a':null;carte(g,p.x,p.y,94,112,f,{v:o.ch[i],dos:2,bord:b,t:t})})}};

  J.bonneteau={n:'Le bonneteau',c:'#b01a36',dec:5,r:function(){return 'Suis la carte étoile des yeux pendant que tout se mélange'},
    mk:function(q,d){var n=d<.35?3:d<.75?4:5,m=Math.round(lerp(4,11,d)),v=lerp(.52,.24,d),l=[],b=Math.floor(q()*n),pos=b;for(var i=0;i<m;i++){var x=q()<.6?pos:Math.floor(q()*n),y;do y=Math.floor(q()*n);while(y===x);l.push([x,y]);if(pos===x)pos=y;else if(pos===y)pos=x}return {n:n,l:l,v:v,b:b,fin:pos,au:tire(q,n,[8]),t1:1.5,t0:1.5+m*v+.1,p:range(n,[90,870,130,500],138),lim:1.6+m*v+4,par:(1.6+m*v+.9)*1000}},
    dn:function(o,t,x,y){if(t<o.t0)return 0;var i=sur(o.p,x,y);if(i<0)return 0;o.cl=i;o.tc=t;return i===o.fin?1:-1},
    but:function(o,t){var p=o.p[o.fin];return {x:p.x,y:p.y,a:t>o.t0+.3,r:o.p.w*.5}},
    draw:function(g,o,t){decor(g,5);var k=Math.floor((t-o.t1)/o.v),i,ou=[],w=o.p.w;for(i=0;i<o.n;i++)ou.push(i);/* ou[place] = carte */for(i=0;i<Math.min(k,o.l.length);i++){var a=o.l[i],z=ou[a[0]];ou[a[0]]=ou[a[1]];ou[a[1]]=z}
      var en=k>=0&&k<o.l.length?o.l[k]:null,u=en?doux((t-o.t1-k*o.v)/o.v):0,l=ou.map(function(c,pl){var p=o.p[pl],x=p.x,y=p.y,s=0;if(en&&(en[0]===pl||en[1]===pl)){var v=o.p[en[0]===pl?en[1]:en[0]],sg=en[0]===pl?1:-1;x+=(v.x-x)*u;y+=(v.y-y)*u+Math.sin(u*Math.PI)*62*sg;s=sg}return {c:c,pl:pl,x:x,y:y,s:s}});l.sort(function(a,b){return a.s-b.s});
      l.forEach(function(c){var et=c.c===o.b,f=t<1.2?(et?tour(t,.15)-tour(t,.95):0):0,b=null;if(o.cl!=null&&(o.cl===c.pl||c.pl===o.fin)){f=tour(t,o.tc+(o.cl===c.pl?0:.15));b=c.pl===o.fin?'#1f9d5a':CO.R}carte(g,c.x,c.y,w,o.p.h,f,{v:et?8:o.au[c.c],dos:5,bord:b,k:1+c.s*Math.sin(u*Math.PI)*.07,t:t})});
      if(t<1.3)pastille(g,'Suis l\'étoile',480,112,K);else if(t>=o.t0&&o.cl==null)pastille(g,'Où est l\'étoile ?',480,112,K)}};

  J.change={n:'Le changement',c:'#5a3fae',dec:3,r:function(){return 'Une carte a changé pendant la coupure : clique dessus'},
    mk:function(q,d){var n=Math.round(lerp(4,15,d)),v=lerp(.38,.22,d)*n+1,z=tire(q,n+1);return {l:z.slice(0,n),x:z[n],m:Math.floor(q()*n),v:v,t0:v+.7,p:range(n,[60,900,76,526],140),lim:v+.7+lerp(7,4.8,d),par:(v+.7+1.7)*1000}},
    dn:function(o,t,x,y){if(t<o.t0)return 0;var i=sur(o.p,x,y);if(i<0)return 0;o.cl=i;o.tc=t;return i===o.m?1:-1},
    but:function(o,t){var p=o.p[o.m];return {x:p.x,y:p.y,a:t>o.t0+.6,r:o.p.w*.5}},
    draw:function(g,o,t){decor(g,3);var N=t>o.v+.35;o.p.forEach(function(p,i){var f=t<o.v+.35?1-tour(t,o.v,.28):tour(t,o.v+.42,.28),b=o.cl===i?(i===o.m?'#1f9d5a':CO.R):o.cl!=null&&i===o.m?'#1f9d5a':null;carte(g,p.x,p.y,o.p.w,o.p.h,t<.3?bo(t/.28):f,{v:N&&i===o.m?o.x:o.l[i],dos:3,bord:b,t:t})});if(t<o.v&&t>.3){g.fillStyle='rgba(255,255,255,.2)';g.fillRect(330,512,300,8);g.fillStyle='#ffd23f';g.fillRect(330,512,300*cl(1-t/o.v),8)}}};

  J.grille={n:'La grille',c:'#2b6fb8',dec:4,r:function(){return 'Retiens les cartes qui se montrent, puis clique sur toutes ces places'},
    mk:function(q,d){var n=d<.3?12:d<.7?18:24,m=Math.round(lerp(3,9,d)),v=lerp(.32,.2,d)*m+.7,l=mel(q,Array.apply(null,{length:n}).map(function(z,i){return i})).slice(0,m),s={};l.forEach(function(i){s[i]=1});return {n:n,m:m,s:s,l:l,ic:tire(q,1)[0],ou:{},i:0,v:v,t0:v+.75,p:range(n,[60,900,76,526],120),lim:v+.75+m*lerp(1.7,1.1,d)+2,par:(v+.75+m*.62)*1000}},
    dn:function(o,t,x,y){if(t<o.t0)return 0;var i=sur(o.p,x,y);if(i<0||o.ou[i]!=null)return 0;o.ou[i]=t;o.tc=t;if(!o.s[i]){o.faux=i;return -1}o.i++;return o.i>=o.m?1:2},
    but:function(o,t){var l=o.l.filter(function(i){return o.ou[i]==null}),p=o.p[l.length?l[0]:o.l[0]];return {x:p.x,y:p.y,a:t>o.t0+.2,r:o.p.w*.5}},
    draw:function(g,o,t){decor(g,4);o.p.forEach(function(p,i){var f=0,b=null;if(o.s[i])f=tour(t,.2)*(1-tour(t,.35+o.v));if(o.ou[i]!=null){f=tour(t,o.ou[i],.22);b=o.faux===i?CO.R:'#1f9d5a'}else if(o.faux!=null&&o.s[i]){f=tour(t,o.tc+.1);b='#ffb800'}carte(g,p.x,p.y,o.p.w,o.p.h,f,{v:o.faux===i?-2:o.ic,dos:4,bord:b,t:t});if(o.faux===i&&f>.5)big(g,'×',p.x,p.y-2,o.p.w*.8,CO.R)})}};

  J.nouvelle={n:'La nouvelle',c:'#1f7a4a',dec:2,r:function(){return 'À chaque tour une carte s\'ajoute : clique sur la nouvelle'},
    mk:function(q,d){var a=d<.4?2:3,m=Math.round(lerp(4,9,d)),l=tire(q,a+m),e=[];for(var i=0;i<=m;i++){var n=a+i;e.push(mel(q,l.slice(0,n)))}return {l:l,a:a,m:m,e:e,i:0,tc:0,v:lerp(1.5,1,d),t0:lerp(1.5,1,d),lim:lerp(1.5,1,d)+m*lerp(4.2,2.7,d),par:(1.3+m*1.75)*1000}},
    pl:function(o,i){o.pls=o.pls||{};return o.pls[i]||(o.pls[i]=range(o.a+i,[60,900,130,526],132))},
    et:function(o){return Math.min(o.m,o.i+1)},
    dn:function(o,t,x,y){if(t<o.t0+.1||t<o.tc+.42)return 0;var k=this.et(o),P=this.pl(o,k),i=sur(P,x,y);if(i<0)return 0;o.der={x:P[i].x,y:P[i].y,t:t};if(o.e[k][i]!==o.l[o.a+k-1]){o.faux=i;return -1}o.i++;if(o.i>=o.m){o.fini=t;return 1}o.tc=t;return 2},
    but:function(o,t){var k=this.et(o),P=this.pl(o,k),p=P[o.e[k].indexOf(o.l[o.a+k-1])];return {x:p.x,y:p.y,a:t>o.t0+.5&&t>o.tc+.8,r:P.w*.5}},
    draw:function(g,o,t){decor(g,2);var deb=t<o.t0,k=deb?0:this.et(o),P=this.pl(o,k),L=o.e[k],av=deb?null:o.e[k-1],Q=deb?null:this.pl(o,k-1),u=deb?1:doux((t-Math.max(o.t0,o.tc))/.42),nv=o.l[o.a+k-1];
      L.forEach(function(v,i){var p=P[i],x=p.x,y=p.y,w=P.w,z=1,b=null,j=av?av.indexOf(v):-1;if(deb)z=bo((t-i*.1)/.3);else if(j>=0){x=Q[j].x+(x-Q[j].x)*u;y=Q[j].y+(y-Q[j].y)*u;w=Q.w+(P.w-Q.w)*u}else z=bo((u-.35)/.65);if(z<=0)return;if(o.faux!=null&&!deb)b=i===o.faux?CO.R:v===nv?'#1f9d5a':null;if(o.fini&&v===nv)b='#1f9d5a';carte(g,x,y,w,w*1.2,1,{v:v,k:z,bord:b,t:t})});
      if(o.der&&o.faux==null&&t-o.der.t<.4){var f=(t-o.der.t)/.4;ring(g,o.der.x,o.der.y,40+f*70,'rgba(255,255,255,'+(1-f)+')',10*(1-f)+1)}
      if(deb)pastille(g,'Retiens ces cartes',480,100,K,1-t/o.t0);else pastille(g,Math.min(o.i,o.m)+' / '+o.m,480,100,K)}};

  J.eclair={n:'Paires éclair',c:'#b8560c',dec:1,r:function(){return 'Retrouve toutes les paires avant la fin du temps'},
    mk:function(q,d){var n=Math.round(lerp(4,10,d)),P=table(genere({n:n},Math.floor(q()*1e9)),{z:[60,900,122,526],mx:128,dos:1,ap:lerp(1.6,1.2,d)});return {P:P,m:{},q:q,lim:P.prete+n*lerp(5,3.4,d),par:(P.prete+n*2.4)*1000}},
    dn:function(o,t,x,y){var P=o.P;if(!pret(P))return 0;var i=touche(P,x,y),r=i<0?null:joue(P.E,i,0);if(!r)return 0;o.m[i]=1;montre(P,r);return gagne(P.E)?1:r.q==='paire'?2:0},
    mv:function(o,t,x,y){o.P.hov=touche(o.P,x,y);return 0},
    pas:function(o,dt){pasT(o.P,dt);return 0},
    but:function(o,t){var P=o.P,E=P.E,k=E.coups+'/'+(E.ou[0]||[]).length;if(o.kk!==k){o.kk=k;o.vz=choix(E,o.m,0,o.q)}if(o.vz<0||!pret(P))return {x:480,y:300,a:0,r:40};var p=P.pl[E.p[o.vz]];return {x:p.x,y:p.y,a:1,r:P.w*.5}},
    draw:function(g,o,t){decor(g,1);dessine(o.P,g);var k=regarde(o.P);if(k)pastille(g,'Mémorise les cartes',480,92,K,k);else if(pret(o.P))pastille(g,o.P.E.f+' / '+o.P.E.n,480,92,K)}};

  function manche(k,graine,d){var o=J[k].mk(X.rng(graine),d);o.k=k;o.d=d;o.graine=graine;return o}
  return {IC:IC,DOS:DOS,J:J,ordre:Object.keys(J),manche:manche,DEC:DEC,decor:decor,icone:icone,carte:carte,range:range,pastille:pastille,doux:doux,
    E:{genere:genere,joue:joue,peut:peut,ferme:ferme,gagne:gagne,vieillit:vieillit,choix:choix,voit:voit,essais:essais,copie:function(E){return JSON.parse(JSON.stringify(E))}},
    T:{table:table,place:place,touche:touche,montre:montre,pas:pasT,pret:pret,regarde:regarde,dessine:dessine,eclat:eclat}};
})();

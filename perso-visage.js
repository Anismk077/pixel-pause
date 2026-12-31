/* Pixel Pause — le visage (peint) et les coiffures (sculptées) du perso, v10. S'ajoute à perso-corps.js.
   Visage : une planche de 4 dessins (yeux ouverts, fermés, regard à gauche, à droite) posée sur l'avant de la tête.
   Petite signature du site : le reflet carré dans l'œil. */
(function(){
  'use strict';
  var C=window.PPCorps,S=window.PPS,O=C.outils,u=O.u,moins=O.moins,et=O.et,sst=O.sst,PI=Math.PI,ma=Math.max,mi=Math.min,ab=Math.abs,sn=Math.sin,cs=Math.cos;
  /* ================= visage peint ================= */
  function rgb(h){h=parseInt(h.slice(1),16);return [h>>16,h>>8&255,h&255]}
  function mix(a,b,t){a=rgb(a);b=rgb(b);return 'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*t)}).join(',')+')'}
  function al(c,k){var m=c[0]==='#'?rgb(c):c.match(/\d+/g);return 'rgba('+m[0]+','+m[1]+','+m[2]+','+k+')'}
  function lum(c){c=rgb(c);return (c[0]*.3+c[1]*.55+c[2]*.15)/255}
  C.mix=mix;C.lum=lum;
  var LARG=.6;C.LARG=LARG;
  /* largeur, hauteur, pente (coin extérieur plus haut), rayon de l'iris */
  var YEUX={rond:[.049,.045,.006,.034],amande:[.054,.038,.012,.031],grands:[.054,.054,.005,.04],fins:[.054,.029,.009,.028],tombants:[.051,.041,-.007,.032],manga:[.054,.063,.009,.045]};
  C.visage=function(a,N){
    var c=document.createElement('canvas');c.width=c.height=N*2;var g=c.getContext('2d'),U=N/LARG,peau=a.skin,L=lum(peau),noir=mix(peau,'#1a0c08',L<.35?.86:.93),trait=mix(peau,L<.35?'#120603':'#5a2010',.62),ombre=mix(peau,L<.35?'#1a0805':'#8a3418',.42);
    function X(x){return N/2-x*U}function Y(y){return N*.47-y*U}
    function un(cad){g.save();g.translate((cad%2)*N,(cad>>1)*N);g.beginPath();g.rect(0,0,N,N);g.clip();g.fillStyle=peau;g.fillRect(0,0,N,N);
      var ex=a.expr,ey=YEUX[a.eyeShape]||YEUX.rond,ferme=cad===1,reg=cad===2?.011:cad===3?-.011:0,i;
      /* joues, dessous du nez */
      [-1,1].forEach(function(s){var r=g.createRadialGradient(X(s*.15),Y(-.085),0,X(s*.15),Y(-.085),.062*U),f=a.marks==='joues'?.62:ex==='joyeux'?.34:.2,k=L<.35?'#a8321c':'#f0553a';r.addColorStop(0,al(k,f));r.addColorStop(.55,al(k,f*.55));r.addColorStop(1,al(k,0));g.fillStyle=r;g.fillRect(0,0,N,N)});
      var rn=g.createRadialGradient(X(0),Y(-.088),0,X(0),Y(-.088),.034*U);rn.addColorStop(0,al(ombre,.5));rn.addColorStop(1,al(ombre,0));g.fillStyle=rn;g.fillRect(0,0,N,N);
      marques(ferme);
      [-1,1].forEach(function(s){oeil(s,ey,ex,ferme,reg);sourcil(s,ey,ex)});
      bouche(ex);g.restore()}
    function oeil(s,e,ex,ferme,reg){
      var w=e[0],h=e[1],p=e[2],cx=s*.094,cy=-.004,haut=1,bas=1;
      if(ex==='colere'||ex==='determine')haut=.8;if(ex==='fatigue')haut=.62;if(ex==='malin')haut=s>0?.72:.86;if(ex==='surpris'){haut=1.14;bas=1.08}if(ex==='joyeux')bas=.72;if(ex==='triste')haut=.88;
      g.save();g.translate(X(cx),Y(cy));g.scale(-s*U,-U);/* +x = vers l'extérieur, +y = vers le haut */
      var tI=ex==='colere'||ex==='determine'?-.012:ex==='triste'?.01:0;/* paupière qui descend vers le nez */
      function pau(k){g.moveTo(-w,-h*.12);g.bezierCurveTo(-w*.92,h*.72*haut*k+tI,-w*.35,h*1.02*haut*k+tI*.6,w*.12,h*1.0*haut*k+p*.5);g.bezierCurveTo(w*.62,h*.96*haut*k+p,w*.95,h*.5*haut*k+p,w*1.0,h*.02+p)}
      function sous(){g.bezierCurveTo(w*.86,-h*.62*bas,w*.42,-h*.9*bas,0,-h*.9*bas);g.bezierCurveTo(-w*.5,-h*.9*bas,-w*.92,-h*.6*bas,-w,-h*.12)}
      if(ferme){g.lineCap='round';g.strokeStyle=noir;g.lineWidth=.0125;g.beginPath();g.moveTo(-w*.95,-h*.18);g.bezierCurveTo(-w*.5,-h*.62,w*.5,-h*.62,w*1.02,-h*.1+p);g.stroke();g.lineWidth=.008;g.beginPath();g.moveTo(w*.92,-h*.18+p);g.lineTo(w*1.24,-h*.32+p);g.stroke();g.restore();return}
      g.beginPath();pau(1);sous();g.closePath();g.save();g.clip();
      g.fillStyle='#ffffff';g.fillRect(-.1,-.1,.2,.2);
      var r=e[3],ix=-.005-s*reg,iy=ex==='surpris'?0:.001,rx=r*.92*(ex==='surpris'?.82:1),ry=r*1.14*(ex==='surpris'?.82:1),hx=a.eyes;
      g.fillStyle=mix(hx,'#0a0608',.62);g.beginPath();g.ellipse(ix,iy,rx,ry,0,0,7);g.fill();
      var gi=g.createLinearGradient(0,iy+ry,0,iy-ry);gi.addColorStop(0,mix(hx,'#080508',.62));gi.addColorStop(.5,hx);gi.addColorStop(1,mix(hx,'#ffb070',.3));g.fillStyle=gi;g.beginPath();g.ellipse(ix,iy,rx*.87,ry*.88,0,0,7);g.fill();
      g.fillStyle='#0d090b';g.beginPath();g.ellipse(ix,iy+.001,rx*.46,ry*.5,0,0,7);g.fill();
      g.fillStyle=al(mix(hx,'#ffe0c0',.5),.4);g.beginPath();g.ellipse(ix,iy-ry*.56,rx*.46,ry*.2,0,0,7);g.fill();
      var ov=g.createLinearGradient(0,h*haut,0,h*.18);ov.addColorStop(0,'rgba(40,22,40,.42)');ov.addColorStop(1,'rgba(40,22,40,0)');g.fillStyle=ov;g.fillRect(-.1,-.1,.2,.2);
      /* reflet carré */var q=r*.44;g.fillStyle='#fff';g.fillRect(ix+(s>0?-1:1)*r*.36-q/2,iy+ry*.3,q,q);g.fillRect(ix+(s>0?1:-1)*r*.38-q*.2,iy-ry*.42,q*.42,q*.42);
      g.restore();
      /* cils : trait épais vers l'extérieur */
      g.lineJoin='round';g.lineCap='round';g.fillStyle=noir;g.beginPath();pau(1);g.lineTo(w*1.17,h*.24+p*1.4);g.bezierCurveTo(w*1.02,h*.82*haut+p,w*.66,h*1.17*haut+p,w*.12,h*1.18*haut+p*.5);g.bezierCurveTo(-w*.4,h*1.16*haut+tI*.6,-w*.86,h*.84*haut+tI,-w*1.02,-h*.12);g.closePath();g.fill();
      g.strokeStyle=al(trait,.55);g.lineWidth=.0045;g.beginPath();g.moveTo(-w*.55,-h*.8*bas);g.bezierCurveTo(-w*.2,-h*.98*bas,w*.3,-h*.98*bas,w*.72,-h*.66*bas);g.stroke();
      g.strokeStyle=al(trait,.4);g.lineWidth=.004;g.beginPath();g.moveTo(-w*.6,h*1.12*haut+.006+tI);g.quadraticCurveTo(w*.1,h*1.36*haut+.008,w*.85,h*1.0*haut+.004+p);g.stroke();
      if(ex==='fatigue'){g.strokeStyle=al(ombre,.7);g.lineWidth=.006;g.beginPath();g.moveTo(-w*.6,-h*1.2);g.quadraticCurveTo(0,-h*1.42,w*.7,-h*1.1);g.stroke()}
      g.restore()}
    function sourcil(s,e,ex){var b=a.brows;if(b==='aucun')return;var ep={epais:.021,fins:.0072,normaux:.0142,arques:.0115,droits:.0155}[b]||.0142,arc=b==='arques'?.021:b==='droits'?.002:.011,y=.068+(e[1]-.05)*.7,di=0,de=-.004;
      if(ex==='colere'){di=-.024;de=.008;y-=.006}else if(ex==='determine'){di=-.014;de=.004;y-=.005}else if(ex==='triste'){di=.017;de=-.014}else if(ex==='surpris'){y+=.021;arc+=.006}else if(ex==='joyeux')y+=.008;else if(ex==='malin'){if(s>0){y+=.017;arc+=.006}else{di=-.012;y-=.004}}
      g.save();g.translate(X(s*.094),Y(0));g.scale(-s*U,-U);g.fillStyle=lum(a.hairCol)>.72?mix(a.hairCol,'#6a4418',.45):mix(a.hairCol,'#0c0806',.28);
      g.beginPath();g.moveTo(-.05,y+di-ep*.5);g.quadraticCurveTo(-.056,y+di+ep*.35,-.046,y+di+ep*.62);g.quadraticCurveTo(.004,y+arc+di*.4+ep*.95,.058,y+de);g.quadraticCurveTo(.002,y+arc+di*.4-ep*.35,-.05,y+di-ep*.5);g.fill();g.restore()}
    function bouche(ex){var m=a.mouth,y=-.137;if(ex==='colere'&&(m==='sourire'||m==='neutre'))m='_co';if(ex==='triste'&&m==='sourire')m='_tr';if(ex==='joyeux'&&m==='sourire')m='grand';if(ex==='surpris'&&m==='sourire')m='o';if(ex==='malin'&&m==='sourire')m='moue';
      g.save();g.translate(X(0),Y(y));g.scale(-U,-U);g.lineCap='round';g.lineJoin='round';var enc=mix(peau,L<.35?'#0c0302':'#48140c',.8);g.strokeStyle=enc;g.lineWidth=.0088;
      function ligne(p){g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[2],p[3],p[4],p[5]);g.stroke()}
      function levre(w,dy){g.strokeStyle=al(ombre,.5);g.lineWidth=.007;ligne([-w,dy,0,dy-.008,w,dy])}
      if(m==='sourire'){ligne([-.042,.008,0,-.026,.042,.008]);g.lineWidth=.007;ligne([-.047,.013,-.044,.006,-.038,.004]);ligne([.047,.013,.044,.006,.038,.004]);levre(.013,-.026)}
      else if(m==='grand'||m==='dents'||m==='langue'){var w=m==='grand'?.052:.047,b=m==='dents'?-.036:-.058;function tour(){g.beginPath();g.moveTo(-w,.012);g.quadraticCurveTo(0,-.004,w,.012);g.bezierCurveTo(w*.86,b*.75,w*.4,b,0,b);g.bezierCurveTo(-w*.4,b,-w*.86,b*.75,-w,.012);g.closePath();}tour();g.save();g.clip();g.fillStyle=m==='dents'?'#fffdf6':'#5e1218';g.fillRect(-.1,-.1,.2,.2);
          if(m!=='dents'){g.fillStyle='#ee6a6a';g.beginPath();g.ellipse(0,b-.002,.034,.028,0,0,7);g.fill();g.fillStyle='#fffdf6';g.beginPath();g.moveTo(-.1,.03);g.lineTo(-.1,-.004);g.quadraticCurveTo(0,-.021,.1,-.004);g.lineTo(.1,.03);g.fill()}else{g.strokeStyle='rgba(60,30,30,.28)';g.lineWidth=.0028;g.beginPath();g.moveTo(-.1,-.014);g.quadraticCurveTo(0,-.024,.1,-.014);g.stroke();for(var i=-2;i<=2;i++){g.beginPath();g.moveTo(i*.017,.02);g.lineTo(i*.016,-.05);g.stroke()}}
          g.restore();tour();g.stroke();if(m==='langue'){g.fillStyle='#ee6a6a';g.beginPath();g.moveTo(-.004,-.022);g.lineTo(.034,-.022);g.bezierCurveTo(.036,-.07,.03,-.083,.015,-.083);g.bezierCurveTo(0,-.083,-.006,-.07,-.004,-.022);g.fill();g.lineWidth=.005;g.stroke();g.strokeStyle='#b8383c';g.beginPath();g.moveTo(.015,-.03);g.lineTo(.015,-.062);g.stroke()}}
      else if(m==='neutre'){ligne([-.03,0,0,-.004,.03,0]);levre(.012,-.018)}
      else if(m==='moue'){ligne([-.028,-.008,.018,-.012,.044,.013]);g.lineWidth=.0065;ligne([.046,.021,.05,.012,.045,.004]);levre(.011,-.026)}
      else if(m==='o'){g.fillStyle='#5e1218';g.beginPath();g.ellipse(0,-.012,.018,.024,0,0,7);g.fill();g.stroke()}
      else if(m==='_co'){ligne([-.034,-.012,0,.012,.034,-.012]);levre(.013,-.022)}
      else{ligne([-.032,-.014,0,.01,.032,-.014]);levre(.012,-.026)}
      g.restore()}
    function marques(){var m=a.marks,i;if(m==='rousseur'){g.fillStyle=al(mix(peau,'#8a3a14',.6),.75);[[.075,-.062,1],[.1,-.075,.8],[.125,-.06,1],[.092,-.092,.7],[.142,-.082,.8],[.03,-.052,.7],[.115,-.1,.7]].forEach(function(p){[-1,1].forEach(function(s){g.beginPath();g.arc(X(s*p[0]+(s>0?.004:0)),Y(p[1]-(s>0?.004:0)),.0052*p[2]*U,0,7);g.fill()})})}
      else if(m==='grain'){g.fillStyle=mix(peau,'#1a0805',.8);g.beginPath();g.arc(X(-.07),Y(-.115),.0068*U,0,7);g.fill()}
      else if(m==='cicatrice'){g.save();g.translate(X(-.098),Y(.0));g.lineCap='round';g.strokeStyle=mix(peau,'#ffd8cc',.55);g.lineWidth=.011*U;g.beginPath();g.moveTo(-.012*U,-.1*U);g.lineTo(.014*U,.1*U);g.stroke();g.strokeStyle=mix(peau,'#b04030',.5);g.lineWidth=.004*U;g.stroke();g.restore()}
      else if(m==='pansement'){g.save();g.translate(X(.13),Y(-.085));g.rotate(-.45);var w=.05*U,h=.021*U;g.fillStyle='#eac49a';g.strokeStyle='#b98a5c';g.lineWidth=.003*U;g.beginPath();g.moveTo(-w+h,-h);g.arcTo(w,-h,w,h,h);g.arcTo(w,h,-w,h,h);g.arcTo(-w,h,-w,-h,h);g.arcTo(-w,-h,w,-h,h);g.fill();g.stroke();g.fillStyle='#d8a878';g.fillRect(-w*.34,-h*.98,w*.68,h*1.96);g.fillStyle='#b98a5c';[-1,1].forEach(function(q){[-1,1].forEach(function(r){g.beginPath();g.arc(q*w*.14,r*h*.4,.0028*U,0,7);g.fill()})});g.restore()}
      else if(m==='peinture'){[-1,1].forEach(function(s){g.save();g.translate(X(s*.125),Y(-.075));g.scale(-s,1);g.rotate(.12);g.fillStyle='#d8281a';g.fillRect(-.042*U,-.011*U,.09*U,.015*U);g.fillStyle='#17120e';g.fillRect(-.036*U,.011*U,.08*U,.012*U);g.restore()})}}
    for(var k=0;k<4;k++)un(k);return c};

  /* ================= coiffures (repère : centre du crâne, rayon ≈ .262) ================= */
  function P(az,el,r,ray){var R=.262+(r||0);az=az*PI/180;el=el*PI/180;return [sn(az)*cs(el)*R,.035+sn(el)*(R-.008),.015-cs(az)*cs(el)*R,ray]}
  function rnd(s){return function(){s=(s*16807)%2147483647;return s/2147483647}}
  /* ligne des cheveux : hauteur selon l'angle (0 devant, 180 derrière) */
  function ligne(l){return function(x,z){var a=ab(Math.atan2(x,.0-z))*180/PI,i=1;while(i<l.length-1&&a>l[i][0])i++;var p=l[i-1],q=l[i],t=mi(1,ma(0,(a-p[0])/(q[0]-p[0])));t=t*t*(3-2*t);return p[1]+(q[1]-p[1])*t}}
  var LC=[[0,.15],[36,.145],[54,.115],[66,.02],[74,-.05],[84,-.045],[94,.02],[108,.015],[128,-.05],[180,-.1]],/* court */
      LL=[[0,.14],[40,.125],[62,.05],[80,-.1],[180,-.17]];/* long */
  function calotte(t,l,o){o=o||{};var f=S.boule(0,.035,.015,.262,.25,.262),g=S.boule(0,-.06,-.035,.226,.185,.212),L=ligne(l||LC),n=o.raie||0,am=o.str==null?.0032:o.str,fr=o.fr||34;
    return function(x,y,z){var d=f(x,y,z);if(d>.14)return d-t;var e=g(x,y,z),h=ma(.09-ab(d-e),0)/.09;d=mi(d,e)-h*h*.09/4;var az=Math.atan2(x-(n?0:.03),.06-z),w=sst(.3,.16,y);d-=t*((o.haut?1+o.haut*sst(0,.25,y):1)-(1-.45)*sst(.1,-.06,y)*(l===LC||!l?1:0));d+=am*sn(az*fr)*w;if(n)d+=.013*Math.exp(-(x-n)*(x-n)/.00012)*sst(.12,.2,y);
      var Li=L(x,z);d+=t*.72*(1-sst(-.01,o.bord||.075,y-Li))*(t>.01?1:0);var c=(Li-y)*.72,k=.022,q=ma(k-ab(d-c),0)/k;return ma(d,c)+q*q*k/4}}
  /* m(az départ, él départ, …) : mèche posée sur le crâne : liste de [azimut, élévation, écart, rayon] */
  function m(l,k){return u(S.meche(l.map(function(p){return P(p[0],p[1],p[2],p[3])})),k==null?.012:k)}
  function mp(l,k){return u(S.meche(l),k==null?.012:k)}
  function deux(f){return [-1,1].reduce(function(o,s){return o.concat(f(s))},[])}
  function frange(l,k){return l.map(function(q){return m([[q[0]*.55,68,.012,.03],[q[0]*.85,46,.034,q[2]||.034],[q[0]+(q[3]||0),q[1],.02,.006]],k)})}
  /* mèches qui descendent tout autour : az de a0 à 180, jusqu'à la hauteur y1 */
  function rideau(o){var l=[],n=o.n,R=rnd(o.g||9);deux(function(s){for(var i=0;i<n;i++){var f=(i+(s>0?.3:.62))/n,az=o.a0+(181-o.a0)*f,r=az*PI/180,w=(o.w||.05)*(.86+R()*.26),sx=sn(r)*s,sz=-cs(r),y1=o.y1-R()*(o.var==null?.07:o.var)+(o.v||0)*(1-f),pts=[P(s*az*.88,56,-.004,w*.7),P(s*az,20,.008+(o.e||0),w)],k,N=o.onde?5:4,ph=R()*6;
      for(k=1;k<=N;k++){var t=k/N,R0=.262+(o.e||0)-.03*sn(t*PI*.9)*(1-(o.ev||0)*8)+(o.ev||0)*t,on=o.onde?sn(k*2.1+ph)*o.onde*(.4+t):0,de=(R()-.5)*.02*t;pts.push([sx*(R0+de)*(1-.1*t)+on*cs(r)*s,.03+(y1-.03)*t,.02+sz*(R0+de)*.94+on*.5,k===N?.004:w*(1.02-.42*Math.pow(t,1.6))])}l.push(mp(pts,o.k==null?.014:o.k))}return []});return l}
  function natte(x,y,z,dx,dz,n,r,pas){var l=[],i;for(i=0;i<n;i++){var s=i%2?1:-1,t=i/n;l.push(u(S.tourne(S.boule(0,0,0,r*(1-.35*t),r*1.05*(1-.25*t),r*.8*(1-.3*t)),x+dx*t+s*r*.32,y-i*pas,z+dz*t,0,0,s*.55),.006))}return l}
  var HB=[-.42,-.36,-.44,.42,.5,.44],BL=[-.44,-.78,-.42,.44,.42,.46];
  var CH={
    rase:function(){return {b:[-.32,-.3,-.3,.32,.36,.32],o:[u(calotte(.0045,LC,{str:0}))],mi:.62}},
    degrade:function(){return {b:HB,o:[u(calotte(.03,[[0,.15],[45,.14],[60,.115],[180,.075]],{haut:.35,fr:26,bord:.13,str:.0026}))].concat(frange([[-34,33,.03],[-17,31,.032],[0,33,.032],[17,31,.032],[34,34,.03]],.02)),bas:.008}},
    court:function(){return {b:HB,o:[u(calotte(.024,LC,{haut:.5,str:.0024})),
      /* dessus : mèches larges balayées sur le côté, bouts pointus */
      m([[64,66,.0,.05],[34,60,.05,.052],[2,42,.062,.046],[-26,20,.04,.006]]),m([[30,78,.01,.05],[-4,62,.058,.052],[-34,40,.055,.042],[-54,16,.028,.006]]),m([[80,56,.0,.04],[56,46,.042,.044],[34,28,.046,.036],[14,14,.034,.005]]),
      m([[88,44,.0,.034],[70,34,.03,.036],[54,16,.028,.028],[44,2,.016,.005]]),m([[-60,72,.01,.05],[-64,50,.042,.048],[-68,26,.034,.034],[-64,4,.012,.005]]),
      m([[120,70,.0,.05],[60,84,.05,.05],[-30,80,.066,.046],[-70,62,.06,.006]]),m([[150,66,.0,.05],[-160,78,.05,.05],[-110,62,.056,.04],[-96,42,.05,.006]]),
      /* côtés et nuque, peignés vers l'arrière */
      m([[-86,40,.004,.04],[-104,26,.024,.04],[-124,8,.02,.03],[-138,-8,.006,.005]]),m([[86,42,.004,.04],[104,26,.024,.04],[124,8,.02,.03],[138,-8,.006,.005]]),m([[-120,56,.0,.05],[-140,34,.032,.046],[-156,10,.024,.036],[-164,-14,.006,.005]]),m([[124,56,.0,.05],[142,34,.032,.046],[158,10,.024,.036],[166,-14,.006,.005]]),m([[176,66,.0,.05],[180,40,.036,.05],[178,14,.026,.04],[182,-16,.006,.006]])]}},
    meche:function(){return {b:HB,o:[u(calotte(.024,LC,{haut:.5})),m([[60,58,.02,.04],[20,56,.055,.06],[-24,38,.06,.05],[-56,8,.03,.007]],.016),m([[66,50,.02,.036],[30,42,.05,.052],[-10,22,.045,.04],[-36,-2,.03,.006]],.014),m([[74,42,.018,.032],[50,28,.036,.036],[34,8,.028,.006]],.014),m([[20,80,.02,.05],[-30,66,.045,.052],[-66,36,.034,.01]],.016)]}},
    boucle:function(){var R=rnd(7),l=[u(calotte(.03,LC,{str:0}))],i;for(i=0;i<46;i++){var y=1-i/46*1.02,a=i*137.5,el=Math.asin(ma(-.2,y*.98))*180/PI,q=((a+180)%360)-180;if(ab(q)<56&&el<26)continue;if(ab(q)<105&&el<-2)continue;l.push(u(S.boule.apply(0,P(q,el,.03+R()*.014).slice(0,3).concat(.05+R()*.012)),.007))}return {b:HB,o:l}},
    long:function(){return {b:BL,o:[u(calotte(.026,LL,{raie:.02,str:.0022}))].concat(rideau({a0:62,n:8,y1:-.5,w:.066,v:.06}),[m([[-14,72,.012,.034],[-40,46,.034,.04],[-60,14,.03,.034],[-66,-14,.018,.007]],.02),m([[18,72,.012,.034],[44,46,.034,.04],[62,14,.03,.034],[68,-14,.018,.007]],.02)])}},
    queue:function(){return {b:[-.42,-.5,-.36,.42,.42,.62],o:[u(calotte(.02,LL.slice(0,3).concat([[80,-.03],[110,-.01],[180,-.06]]),{fr:40,str:.004})),mp([[0,.2,.26,.045],[0,.19,.36,.075],[.01,.02,.45,.085],[.02,-.2,.43,.06],[-.01,-.4,.37,.006]]),mp([[.03,.2,.28,.04],[.06,.14,.38,.055],[.08,-.06,.44,.05],[.07,-.26,.42,.005]],.008),mp([[-.03,.2,.28,.04],[-.06,.13,.38,.055],[-.08,-.08,.43,.05],[-.06,-.3,.4,.005]],.008),m([[-16,64,.012,.03],[-40,38,.03,.03],[-54,4,.022,.005]]),m([[14,64,.012,.03],[36,40,.03,.03],[52,10,.022,.005]])],el:function(){return [u(S.tourne(S.anneau(0,0,0,.042,.017,1),0,.205,.285,PI/2-.3,0,0))]}}},
    tresses:function(){return {b:BL,o:[u(calotte(.02,LL,{raie:.0001,fr:46,str:.0045}))].concat(deux(function(s){return natte(s*.25,-.12,-.01,s*.01,-.09,11,.05,.047).concat([mp([[s*.25,-.62,-.1,.032],[s*.252,-.68,-.105,.034],[s*.25,-.73,-.11,.006]],.004)])})),el:function(){return [u(S.miroir(S.anneau(.25,-.615,-.095,.026,.013,1)))]}}},
    afro:function(){var R=rnd(3),l=[u(S.boule(0,.115,.045,.335,.3,.315)),moins(S.boule(0,-.09,-.29,.225,.215,.25),.05)],i;for(i=0;i<60;i++){var y=1-2*(i+.5)/60,a=i*2.39996,r=Math.sqrt(1-y*y),x=cs(a)*r,z=sn(a)*r;if(y<-.45||(z<-.45&&y<.18))continue;l.push(u(S.boule(x*.325,.115+y*.29,.045+z*.305,.052+R()*.012),.03))}return {b:[-.46,-.24,-.42,.46,.5,.46],o:l}},
    crete:function(){var l=[u(calotte(.007,LC,{str:0}))],i;for(i=0;i<13;i++){var e=30+i*13.5,d=e>90,az=d?180:0,el=d?180-e:e,h=.13+.075*sn(i/12*PI)+(i%2)*.018,b=P(az,el,-.03,.062),t=P(az,el,h,.004),c=P(az,el,h*.5,.046);t[2]+=.055;t[1]+=.012;c[2]+=.014;l.push(u(S.meche([b,c,t]),.01))}return {b:[-.32,-.32,-.5,.32,.6,.56],o:l}},
    chignon:function(){return {b:[-.36,-.3,-.36,.36,.56,.44],o:[u(calotte(.02,LL.slice(0,3).concat([[80,-.03],[110,-.01],[180,-.06]]),{fr:44,str:.0045})),u(S.boule(0,.37,.09,.112,.098,.11),.012),u(S.tourne(S.anneau(0,0,0,.083,.04,1),0,.352,.088,.25,0,0),.004),m([[-34,40,.012,.022],[-54,14,.03,.02],[-62,-22,.022,.004]]),m([[34,40,.012,.022],[54,14,.03,.02],[62,-22,.022,.004]])],el:function(){return [u(S.anneau(0,.292,.075,.074,.016,1,.25))]}}},
    mulet:function(){return {b:[-.42,-.56,-.44,.42,.5,.44],o:[u(calotte(.025,LC,{haut:.6}))].concat(frange([[-42,26,.032],[-20,20,.036],[2,18,.036],[24,22,.034],[44,28,.03]]),rideau({a0:124,n:5,y1:-.34,w:.055,ev:.03}))}},
    undercut:function(){return {b:HB,o:[u(calotte(.032,[[0,.15],[50,.15],[80,.125],[180,.1]],{haut:.4,fr:22,bord:.12})),m([[-50,62,.02,.05],[-10,58,.07,.066],[30,40,.075,.055],[58,24,.03,.008]],.016),m([[-60,72,.02,.05],[-10,80,.07,.066],[60,52,.06,.05],[80,26,.02,.008]],.016),m([[-40,50,.02,.04],[-8,40,.06,.048],[22,24,.05,.01]],.014)],bas:.006}},
    pics:function(){var l=[u(calotte(.026,LC))];[[0,78],[52,66],[-52,66],[115,62],[-115,62],[180,60],[22,44],[-22,44],[64,34],[-64,34],[100,34],[-100,34],[140,26],[-140,26],[180,24]].forEach(function(p){var b=P(p[0],p[1],-.02,.07),t=P(p[0]*1.02,p[1]+10,.15,.004);l.push(mp([b,P(p[0],p[1]+3,.055,.047),t]))});l.push(m([[10,60,.02,.04],[2,36,.045,.034],[-8,14,.03,.005]]));return {b:[-.5,-.32,-.48,.5,.56,.5],o:l}},
    dreads:function(){var l=[u(calotte(.022,LL,{str:0}))],R=rnd(11);deux(function(s){for(var i=0;i<9;i++){var az=s*(58+i*14.5),y1=-.3-R()*.09,r=az*PI/180;l.push(mp([P(az*.7,62,.02,.026),P(az,24,.04,.03),[sn(r)*.3,-.1,.015-cs(r)*.29,.03],[sn(r)*(.3+R()*.03),y1,.02-cs(r)*.29,.026]],.004))}for(i=0;i<4;i++){az=s*(12+i*30);l.push(mp([P(az*.5,80,.02,.026),P(az,54,.05,.03),P(az+s*16,26,.05,.026)],.004))}return []});return {b:[-.44,-.52,-.42,.44,.42,.46],o:l}},
    carre:function(){return {b:[-.42,-.4,-.42,.42,.42,.42],o:[u(calotte(.028,LL,{raie:.05,str:.002}))].concat(rideau({a0:56,n:9,y1:-.235,w:.068,e:.008,ev:.012,var:.03}),[m([[8,74,.012,.036],[-26,50,.04,.044],[-52,20,.034,.036],[-60,-20,.02,.007]],.02),m([[24,72,.012,.034],[46,46,.034,.038],[60,10,.028,.007]],.02)])}},
    frange:function(){return {b:[-.42,-.4,-.44,.42,.42,.42],o:[u(calotte(.028,LL,{str:.002}))].concat(frange([[-50,10,.036,0],[-34,8,.036,0],[-18,7,.036,0],[-1,7,.036,0],[16,7,.036,0],[33,8,.036,0],[50,10,.036,0]],.018),rideau({a0:58,n:9,y1:-.25,w:.066,e:.006,ev:.006,var:.035}))}},
    couettes:function(){return {b:[-.6,-.5,-.36,.6,.42,.36],o:[u(calotte(.02,LL.slice(0,3).concat([[80,-.05],[180,-.09]]),{raie:.0001,fr:40,str:.004}))].concat(deux(function(s){return [mp([[s*.26,.12,.05,.045],[s*.36,.13,.06,.075],[s*.45,-.02,.05,.085],[s*.45,-.2,.02,.06],[s*.39,-.38,.0,.006]]),mp([[s*.3,.12,.07,.04],[s*.42,.06,.1,.05],[s*.48,-.12,.08,.045],[s*.47,-.3,.04,.005]],.008)]}),frange([[-26,24,.03],[0,20,.032],[26,24,.03]])),el:function(){return [u(S.miroir(S.tourne(S.anneau(0,0,0,.044,.016,1),.285,.122,.052,0,0,PI/2-.1)))]}}},
    vagues:function(){return {b:BL,o:[u(calotte(.03,LL,{raie:.03,str:.002}))].concat(rideau({a0:60,n:8,y1:-.46,w:.066,e:.01,onde:.026,v:.04}),[m([[-8,72,.014,.036],[-38,48,.044,.044],[-58,16,.036,.036],[-62,-16,.026,.007]],.018),m([[20,72,.014,.036],[46,48,.044,.044],[62,16,.036,.036],[66,-16,.026,.007]],.018)])}},
    bouclong:function(){var R=rnd(5),l=[u(calotte(.034,LL,{str:0}))],i;for(i=0;i<92;i++){var y=1-i/92*1.0,a=i*137.5,q=((a+180)%360)-180,el=Math.asin(y)*180/PI;if(ab(q)<54&&el<26)continue;l.push(u(S.boule.apply(0,P(q,el,.036+R()*.016).slice(0,3).concat(.05+R()*.01)),.006))}
      for(i=0;i<96;i++){q=62+((i*146.4)%237);var r=q*PI/180,yy=.02-(i/96)*.42,g=.262+.02*sn(i*1.7)+(-yy)*.1;l.push(u(S.boule(sn(r)*g,yy,.02-cs(r)*g*.92,.052+R()*.012-(i>80?.012:0)),.006))}return {b:[-.44,-.52,-.42,.44,.44,.44],o:l}},
    banane:function(){return {b:[-.36,-.32,-.5,.36,.52,.36],o:[u(calotte(.022,LC,{fr:30})),mp([P(-28,48,.0,.05),[-.11,.27,-.27,.075],[-.08,.36,-.22,.065],P(-60,76,.03,.02)],.018),mp([P(0,46,.0,.05),[0,.29,-.31,.085],[.01,.4,-.25,.075],P(180,82,.03,.02)],.018),mp([P(28,48,.0,.05),[.11,.27,-.27,.075],[.09,.36,-.22,.065],P(60,76,.03,.02)],.018)]}},
    chauve:function(){return null},
    heros:function(){var l=[u(calotte(.03,LC))];[[0,70,.34],[42,58,.3],[-42,58,.3],[80,42,.27],[-80,42,.27],[130,50,.3],[-130,50,.3],[180,58,.3],[112,18,.2],[-112,18,.2],[160,18,.18],[-160,18,.18]].forEach(function(p){var a=P(p[0],p[1],-.03,.1),b=P(p[0]*.98,p[1]+8,p[2]*.42,.078),c=P(p[0]*.96,p[1]+20,p[2],.004);c[1]+=.05;l.push(mp([a,b,c],.01))});l.push(m([[24,62,.03,.05],[8,38,.07,.042],[-6,10,.045,.005]]),m([[-26,62,.03,.05],[-32,40,.07,.04],[-40,14,.04,.005]]));return {b:[-.64,-.34,-.56,.64,.74,.62],o:l}}
  };
  CH.feu=CH.heros;
  C.COIFFURES=CH;
  /* chapeau : tout ce qui dépasse du crâne au-dessus du front est aplati */
  C.cheveux=function(q,h,chap,add,co){var f=CH[h]||CH.court,s=f();if(!s)return;var plat=chap?[et(function(x,y,z){return mi(S.boule(0,.035,.015,.262,.25,.262)(x,y,z)-.012,(y-.085)*.8)},.014)]:[],tr=[1,0,0,0,0,1,0,0,0,0,1,0,0,C.D.head+C.D.hc,0,1];
    function lu(x,y,z,a,b){return (.8+.24*sst(-.25,.3,y)+.1*b)}
    add(O.piece(q,'chev'+h+(chap?1:0),function(){return {ops:s.o.concat(plat),box:s.b,g:1,w:O.fixe(9),tr:tr,net:1,lum:lu}}),h==='rase'?co.rase:co.hair,h==="rase"?.85:.6);
    if(s.bas)add(O.piece(q,'tempes'+s.bas,function(){return {ops:[u(calotte(s.bas,LC,{str:0}))],box:[-.32,-.3,-.3,.32,.36,.32],g:1,w:O.fixe(9),tr:tr,net:1}}),co.rase,.85);
    if(s.el)add(O.piece(q,'elas'+h,function(){return {ops:s.el(),box:h==='couettes'?[-.36,0,-.05,.36,.24,.15]:h==='tresses'?[-.32,-.7,-.2,.32,-.55,.0]:h==='chignon'?[-.13,.2,-.05,.13,.38,.2]:[-.1,.1,.2,.1,.32,.36],g:2,w:O.fixe(9),tr:tr,net:1}}),co.elas,.6)};
  /* barbes : la mâchoire, gonflée, moins le tour de la bouche */
  C.barbe=function(q,b,forme,add,co){if(b==='aucune')return;var tr=[1,0,0,0,0,1,0,0,0,0,1,0,0,C.D.head+C.D.hc,0,1],F=S.champ(O.crane(forme)),st=function(x,y,z){return .0022*sn(x*120+y*30)},B=[-.32,-.46,-.42,.32,.08,.12];
    function mous(){return [u(S.miroir(S.meche([[.004,-.098,-.262,.0135],[.03,-.104,-.256,.017],[.062,-.122,-.238,.003]])),.006)]}
    function peau(t,reg){return u(function(x,y,z){var d=F(x,y,z)-t+st(x,y,z),r=reg(ab(x),y,z),k=.018,h=ma(k-ab(d-r),0)/k;return ma(d,r)+h*h*k/4})}
    function menton(y0){return function(x,y,z){return ma((y-(y0+.55*ma(0,x-.12)))*.8,z-.05)}}
    var trou=moins(S.boule(0,-.137,-.24,.062,.04,.09),.014),o;
    if(b==='moustache')o=mous();
    else if(b==='courte')o=[peau(.013,function(x,y,z){return ma((y+.115-ma(0,x-.09)*.95)*.7,z-.03)}),trou].concat(mous());
    else if(b==='bouc')o=[peau(.02,function(x,y,z){return ma(ma(x-.058,y+.172),z+.02)}),u(S.boule(0,-.235,-.17,.04,.05,.035),.02)].concat(mous());
    else if(b==='collier')o=[peau(.014,function(x,y,z){return ma(ma((y+.185-ma(0,x-.08)*1.25)*.62,-(y+.32)),z-.03)})];
    else o=[peau(.024,function(x,y,z){return ma((y+.11-ma(0,x-.09)*.95)*.7,z-.03)}),u(S.meche([[0,-.2,-.16,.1],[0,-.29,-.165,.075],[0,-.4,-.15,.008]]),.05),u(S.miroir(S.meche([[.07,-.19,-.13,.07],[.06,-.28,-.14,.05],[.045,-.37,-.135,.006]])),.012),trou].concat(mous());
    add(O.piece(q,'barbe'+b+forme,function(){return {ops:o,box:B,g:2,w:O.fixe(9),tr:tr,net:1,lum:function(x,y,z,a,n){return .88+.12*n}}}),co.hair,.62)};
})();

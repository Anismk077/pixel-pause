/* Pixel Pause — le perso en blocs (01/01/2027) : tout le corps, les habits, les coiffures et les accessoires sont des blocs aux bords arrondis,
   avec un visage en pixels. Léger : quelques centaines de points par personnage.
   Un bloc = 44 triangles ; un perso entier fait 2 000 à 4 000 triangles et se dessine en 2 ou 3 objets.
   Repères : pieds à y = 0, il regarde vers −z, bras le long du corps. Os : 0 buste, 1-2 bras, 3-4 avant-bras, 5-6 cuisses, 7-8 tibias, 9 tête, 10-11 mains. */
window.PPBlocs=(function(){
  'use strict';
  var PI=Math.PI,ma=Math.max,mi=Math.min,ab=Math.abs,sn=Math.sin,cs=Math.cos,C={};
  /* squelette : mêmes noms qu'avant, les jeux bougent les os pareil */
  var N=C.N={hx:.112,hy:.9,ky:.47,ty:.97,sx:.3125,sy:1.36,l1:.215,l2:.215,head:1.46,hc:.22};
  var TY=N.head+N.hc;/* centre de la tête */

  /* ================= un bloc ================= */
  var FA=[],IDX=null;[0,1,2].forEach(function(ax){[-1,1].forEach(function(s){var b=(ax+1)%3,c=(ax+2)%3;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){var v=[0,0,0];v[ax]=s;v[b]=q[0];v[c]=q[1];FA.push({a:ax,s:s,v:v})})})});
  function trouve(ax,v){for(var i=0;i<24;i++){var f=FA[i];if(f.a===ax&&f.v[0]===v[0]&&f.v[1]===v[1]&&f.v[2]===v[2])return i}}
  function index(){if(IDX)return IDX;var I=[],P=FA.map(function(f){return f.v.map(function(x,k){return k===f.a?x:x*.7})});
    function tri(a,b,c){var A=P[a],B=P[b],D=P[c],u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],w=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(n[0]*A[0]+n[1]*A[1]+n[2]*A[2]<0)I.push(a,c,b);else I.push(a,b,c)}
    var i,s,t,k;for(i=0;i<24;i+=4){tri(i,i+1,i+2);tri(i,i+2,i+3)}
    for(k=0;k<3;k++){var a=(k+1)%3,b=(k+2)%3;[-1,1].forEach(function(s){[-1,1].forEach(function(t){var v=[0,0,0],w;v[a]=s;v[b]=t;v[k]=-1;w=v.slice();w[k]=1;var p=trouve(a,v),q=trouve(a,w),r=trouve(b,w),u=trouve(b,v);tri(p,q,r);tri(p,r,u)})})}
    [-1,1].forEach(function(x){[-1,1].forEach(function(y){[-1,1].forEach(function(z){var v=[x,y,z];tri(trouve(0,v),trouve(1,v),trouve(2,v))})})});
    return IDX=new Uint32Array(I)}
  /* os, taille, centre, {r bord, rx ry rz rotation, uv 1, k : [haut,bas] resserre en x et z} → pièce pour Lot (perso.js) */
  var PER=1.48,HAU=.74;
  function bloc(os,w,h,d,x,y,z,o){o=o||{};var S=[w/2,h/2,d/2],r=mi(o.r==null?.02:o.r,S[0]*.98,S[1]*.98,S[2]*.98),p=new Float32Array(72),n=new Float32Array(72),a=new Float32Array(24),ww=[],uv=o.uv?new Float32Array(48):null,i,rot=o.rx||o.ry||o.rz,
      cx=cs(o.rx||0),sx=sn(o.rx||0),cy=cs(o.ry||0),sy=sn(o.ry||0),cz=cs(o.rz||0),sz=sn(o.rz||0);
    function tourne(v){var X=v[0],Y=v[1],Z=v[2],q;q=Y*cx-Z*sx;Z=Y*sx+Z*cx;Y=q;q=X*cy+Z*sy;Z=-X*sy+Z*cy;X=q;q=X*cz-Y*sz;Y=X*sz+Y*cz;return [q,Y,Z]}
    for(i=0;i<24;i++){var f=FA[i],v=[0,1,2].map(function(k){return f.v[k]*(k===f.a?S[k]:S[k]-r)}),m=[0,0,0];m[f.a]=f.s;
      if(o.k){var t=f.v[1]>0?o.k[0]:o.k[1];v[0]*=t;v[2]*=t}
      a[i]=(o.a||1)*(f.a===1?(f.s>0?1:.72):f.v[1]>0?(o.a1||1):(o.a0||.9));
      if(rot){v=tourne(v);m=tourne(m)}v[0]+=x;v[1]+=y;v[2]+=z;
      p.set(v,i*3);n.set(m,i*3);ww.push(os,1,0,0,0,0,0,0);
      if(uv){var U=f.a===2?(f.s<0?.5-v[0]/PER:v[0]/PER):f.a===0?(.5-f.s*(.23+v[2]+.13)/PER):.5-v[0]/PER;uv[i*2]=U;uv[i*2+1]=1-(1.44-v[1])/HAU+(f.a===1?.0:0)}}
    return {p:p,n:n,o:p,w:ww,a:a,i:index(),et:0,uv:uv}}
  C.bloc=bloc;

  /* ================= couleurs ================= */
  function lum(c){return c.r*.3+c.g*.55+c.b*.15}
  function ton(c,k){c=c.clone();return lum(c)<.03?c.lerp(new window.THREE.Color(0xffffff),(1-k)*.16):c.multiplyScalar(k)}
  function clair(c,k){return c.clone().lerp(new window.THREE.Color(0xffffff),k)}
  C.ton=ton;
  function rgb(h){h=parseInt(h.slice(1),16);return [h>>16,h>>8&255,h&255]}
  function mix(a,b,t){a=rgb(a);b=rgb(b);return 'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*t)}).join(',')+')'}
  function lumh(c){c=rgb(c);return (c[0]*.3+c[1]*.55+c[2]*.15)/255}

  /* ================= le visage, en pixels (16 × 16) =================
     quatre dessins par toile : normal, yeux fermés, regard à gauche, regard à droite */
  C.visage=function(a,N){var c=document.createElement('canvas');c.width=c.height=N*2;var g=c.getContext('2d'),U=N/16,L=lumh(a.skin),P=a.skin,ex=a.expr;
    var bord=mix(P,L<.35?'#120504':'#5a1c10',.62),ombre=mix(P,L<.35?'#160806':'#9a4a30',.28),cil='#17100e',poil=lumh(a.hairCol)>.72?mix(a.hairCol,'#6a4418',.45):mix(a.hairCol,'#0c0806',.25);
    for(var k=0;k<4;k++){g.save();g.translate(k%2*N,(k>>1)*N);g.beginPath();g.rect(0,0,N,N);g.clip();
      var f=function(x,y,w,h,col){g.fillStyle=col;var X=Math.round(x*U),Y=Math.round(y*U);g.fillRect(X,Y,Math.round((x+w)*U)-X,Math.round((y+h)*U)-Y)},
        deux=function(x,y,w,h,col){f(x,y,w,h,col);f(16-x-w,y,w,h,col)};
      f(0,0,16,16,P);
      var jo=a.marks==='joues'||ex==='joyeux'?.5:.2;g.globalAlpha=jo;deux(1,10,2.5,1.25,L<.35?'#b03a24':'#f2604a');g.globalAlpha=1;
      marques();
      /* yeux : blanc, iris, pupille, reflet, paupière */
      var F={rond:[3,2.75],amande:[3.25,2.25],grands:[3.5,3.5],fins:[3.25,1.5],tombants:[3,2.25],manga:[3.5,4]}[a.eyeShape]||[3,2.75],w=F[0],h=F[1];
      if(ex==='fatigue'||ex==='malin')h*=.72;if(ex==='surpris')h+=.5;if(ex==='colere'||ex==='determine')h*=.86;
      [-1,1].forEach(function(s){var x=8+s*3.5-w/2,y=8.6-h/2+(F[1]-h)*.3,bas=a.eyeShape==='tombants'?.25:0;
        if(k===1){f(x,8.9,w,.5,cil);return}
        f(x,y,w,h,'#fbf8f2');var iw=a.eyeShape==='manga'||a.eyeShape==='grands'?2:1.6,reg=k===2?-.55:k===3?.55:0,ix=8+s*3.4-iw/2+reg,ih=mi(h,iw*1.5);if(ex==='surpris')ih=iw;var iy=y+(h-ih)/2;
        f(ix,iy,iw,ih,a.eyes);f(ix,iy+ih*.62,iw,ih*.38,mix(a.eyes,'#ffffff',.22));f(ix+iw*.26,iy+ih*.2,iw*.48,ih*.55,'#0e0909');f(ix+.05,iy+.12,.55,.55,'#ffffff');
        f(x-.0,y-.45,w,.5,cil);f(s>0?x+w-.1:x-.35,y-.45+bas,.45,.9,cil);
        if(ex==='fatigue')f(x+.3,y+h+.35,w-.6,.3,ombre)});
      /* sourcils */
      if(a.brows!=='aucun'){var e={epais:1.15,fins:.45,normaux:.75,arques:.65,droits:.8}[a.brows]||.75,y0=8.6-F[1]/2-1.5,ar=a.brows==='arques'?.5:a.brows==='droits'?0:.25;
        [-1,1].forEach(function(s){var di=0,de=0,y=y0;if(ex==='colere'){di=.9;y+=.2}else if(ex==='determine')di=.55;else if(ex==='triste'){di=-.5;de=.5}else if(ex==='surpris')y-=.8;else if(ex==='joyeux')y-=.35;else if(ex==='malin'){if(s>0)y-=.7;else di=.4}
          [[1.7,di],[2.9,-ar+di*.3],[4.1,-ar+de*.5+.0]].forEach(function(q,i){var xx=s>0?8+q[0]:8-q[0]-1.25;f(xx,y+q[1]+(i===2?ar*.9:0),1.3,i===2?e*.8:e,poil)})})}
      bouche();g.restore()}
    function bouche(){var m=a.mouth,y=12.6;if(ex==='colere'&&(m==='sourire'||m==='neutre'))m='_co';if(ex==='triste'&&m==='sourire')m='_tr';if(ex==='joyeux'&&m==='sourire')m='grand';if(ex==='surpris'&&m==='sourire')m='o';if(ex==='malin'&&m==='sourire')m='moue';
      if(m==='sourire'){f(6,y+.35,4,.7,bord);f(5.3,y-.3,.8,.75,bord);f(9.9,y-.3,.8,.75,bord)}
      else if(m==='grand'||m==='langue'){f(5.2,y-.6,5.6,.75,'#fffdf6');f(5.2,y+.1,5.6,1,'#5e1218');f(5.9,y+1.1,4.2,.7,'#5e1218');f(6.5,y+.9,3,.9,'#ee6a6a');if(m==='langue')f(7.6,y+1,2,2.1,'#ee6a6a')}
      else if(m==='dents'){f(5.2,y-.5,5.6,1.7,bord);f(5.5,y-.2,5,1.1,'#fffdf6');[6.7,7.95,9.2].forEach(function(x){f(x,y-.2,.13,1.1,'#cfc6ba')})}
      else if(m==='neutre')f(6.2,y+.1,3.6,.65,bord);
      else if(m==='moue'){f(6.2,y+.3,3.2,.65,bord);f(9.3,y-.35,.9,.7,bord)}
      else if(m==='o'){f(7.1,y-.5,1.8,2,bord);f(7.45,y-.1,1.1,1.3,'#5e1218')}
      else{f(6.2,y-.2,3.6,.65,bord);f(5.5,y+.4,.8,.75,bord);f(9.7,y+.4,.8,.75,bord)}}
    function marques(){var m=a.marks;if(m==='rousseur')deux(2,10,.5,.5,mix(P,'#8a3a14',.5)),deux(3.1,10.6,.5,.5,mix(P,'#8a3a14',.5)),deux(4.1,10,.5,.5,mix(P,'#8a3a14',.5)),deux(2.4,11.2,.5,.5,mix(P,'#8a3a14',.5));
      else if(m==='grain')f(10.9,11.6,.6,.6,mix(P,'#1a0805',.75));
      else if(m==='cicatrice'){f(11.2,5.4,.7,1.5,mix(P,'#c05040',.45));f(11.5,10.4,.7,1.9,mix(P,'#c05040',.45));f(11.35,6.8,.7,.5,mix(P,'#c05040',.45))}
      else if(m==='pansement'){f(1,10.3,4,1.5,'#f0cfa6');f(2.3,10.3,1.4,1.5,'#dcae80')}
      else if(m==='peinture'){deux(1,10.3,3.6,.75,'#d8281a');deux(1,11.5,3.6,.75,'#17120e')}}
    return c};

  /* ================= la tête ================= */
  var FORME={rond:[.378,.382,.052],ovale:[.355,.398,.05],carre:[.39,.372,.02],long:[.345,.415,.04],coeur:[.38,.385,.045],large:[.418,.37,.045]};
  C.tete=function(a,add,co){var F=FORME[a.headShape]||FORME.rond,w=F[0],h=F[1],r=F[2],d=.35,cy=TY-.2+h/2;/* le menton ne bouge pas */
    var T={w:w/2,h:h/2,d:d/2,y:cy,haut:cy+h/2};
    add(bloc(9,w,h,d,0,cy,0,{r:r,k:a.headShape==='coeur'?[1,.88]:null}),co.skin,.62);
    add(bloc(0,.155,.1,.155,0,1.45,0,{r:.015,a:.82}),co.skin,.62);
    if(!/^(long|carre|frange|dreads|bouclong|afro|vagues)$/.test(a.hair))[-1,1].forEach(function(s){add(bloc(9,.045,.09,.075,s*(w/2+.014),cy-.03,.005,{r:.014}),co.skin,.62)});
    var n={petit:[.045,.035,.018,0],rond:[.065,.05,.034,0],pointu:[.04,.055,.05,0],large:[.09,.04,.03,0],retrousse:[.045,.034,.036,.012]}[a.nose]||[.045,.035,.018,0];
    add(bloc(9,n[0],n[1],n[2]+.02,0,cy-.05+n[3],-d/2-n[2]/2+.006,{r:.01}),ton(co.skin,.93),.62);
    /* le dessin du visage : une plaque posée sur l'avant */
    var m=mi(r,.05)+.004,W=w/2-m,H=h/2-m,z=-d/2-.0012,kx=a.headShape==='coeur'?[1,.88]:[1,1],p=[-W*kx[1],cy-H,z*(kx[1]<1?.9:1),W*kx[1],cy-H,z*(kx[1]<1?.9:1),W,cy+H,z,-W,cy+H,z],nn=[],ww=[],i;if(kx[1]<1){p[2]=p[5]=-d/2*.885-.001;p[8]=p[11]=-d/2*.995-.001}for(i=0;i<4;i++){nn.push(0,0,-1);ww.push(9,1,0,0,0,0,0,0)}
    T.face={p:new Float32Array(p),n:new Float32Array(nn),o:new Float32Array(p),w:ww,a:new Float32Array([1,1,1,1]),et:0,i:new Uint32Array([0,2,1,0,3,2]),uv:new Float32Array([.5,.5,0,.5,0,1,.5,1])};
    return T};

  /* ================= coiffures ================= */
  C.cheveux=function(h,chap,add,co,T){var c=co.hair,c2=lum(c)<.05?clair(c,.055):ton(c,1.22),c3=ton(c,.74),w=T.w,H=T.h,d=T.d,cy=T.y,LIM=H-.1;
    /* b : bloc de cheveux, repère au centre de la tête ; sous un chapeau, ce qui dépasse en haut disparaît */
    function b(W,hh,D,x,y,z,k,o){if(chap){var top=y+hh/2;if(y-hh/2>LIM-.04)return;if(top>LIM){hh-=top-LIM;y=LIM-hh/2}if(z<-d+.03&&ab(x)<w-.05&&y>0)return}o=o||{};if(o.r==null)o.r=.022;add(bloc(9,W,hh,D,x,cy+y,z,o),k===1?c2:k===2?c3:c,.72)}
    function cal(ep,hh,z){b(w*2+ep*2,hh||.09,d*2+ep*2-.01,0,H+ep-(hh||.09)/2,z==null?.004:z)}/* dessus du crâne */
    function nuque(ep,bas,D){b(w*2+ep*2,H+ep-bas,D||.1,0,(H+ep+bas)/2,d+ep-(D||.1)/2,2)}
    function cotes(ep,bas,z0,z1){[-1,1].forEach(function(s){b(.045,H-.02-bas,z1-z0,s*(w+ep-.0225),(H-.02+bas)/2,(z0+z1)/2)})}
    var av=-d-.018;
    if(h==='chauve')return;
    if(h==='rase'){add(bloc(9,w*2+.012,.13,d*2+.012,0,cy+H-.058,.002,{r:.045}),co.rase,.85);add(bloc(9,w*2+.012,.2,.14,0,cy+.06,d-.064,{r:.03}),co.rase,.85);return}
    if(h==='degrade'){add(bloc(9,w*2+.014,.2,d*1.5,0,cy+.06,d*.25+.004,{r:.03}),co.rase,.85);cal(.022,.085);b(w*2+.03,.05,.05,0,H-.035,av+.018,1);return}
    if(h==='court'){cal(.024,.1);nuque(.022,-.06);cotes(.022,.0,-.05,d);b(.15,.085,.07,-w+.07,H-.02,av+.01,1);b(.13,.11,.07,-.0,H-.03,av+.006);b(.14,.075,.07,w-.07,H-.012,av+.01,1);b(.2,.07,.19,-.07,H+.045,-.03,1);b(.17,.06,.17,.1,H+.04,.04);return}
    if(h==='meche'){cal(.026,.1);nuque(.022,-.08);cotes(.022,-.02,-.04,d);b(.24,.13,.06,-.07,H-.045,av+.004,1);b(.14,.19,.055,-w+.05,H-.08,av-.0);b(.17,.06,.065,.1,H-.005,av+.01);b(.26,.06,.24,-.04,H+.045,-.02,1);return}
    if(h==='frange'){cal(.028,.11);nuque(.026,-.12);cotes(.026,-.1,-.06,d);for(var i=0;i<5;i++)b(w*2/5+.006,.12+(i%2)*.016,.05,-w+w*2/5*(i+.5),H-.055-(i%2)*.008,av+.004,i%2);return}
    if(h==='carre'){cal(.032,.11);nuque(.032,-.2,.13);cotes(.034,-.2,-.13,d);b(w*1.1,.085,.05,-.05,H-.03,av+.006,1);b(w*.8,.07,.05,.13,H-.02,av+.008);return}
    if(h==='long'){cal(.032,.11);nuque(.032,-.48,.13);cotes(.036,-.36,-.1,d);[-1,1].forEach(function(s){b(.06,.34,.055,s*(w-.004),-.03,av+.03,1)});b(w*1.1,.075,.05,-.05,H-.025,av+.006,1);b(w*.8,.06,.05,.13,H-.016,av+.008);return}
    if(h==='vagues'){cal(.034,.11);nuque(.034,-.1,.13);[-.17,-.29,-.41].forEach(function(y,i){b(w*2+.1-(i%2)*.05,.12,.13,(i%2?.012:-.012),y,d+.0,i%2?1:0)});[-1,1].forEach(function(s){b(.07,.17,.2,s*(w+.016),.06,.02);b(.085,.13,.17,s*(w+.03),-.09,.03,1);b(.07,.12,.15,s*(w+.014),-.21,.04);b(.08,.11,.12,s*(w+.026),-.32,.05,1)});b(w*1.2,.09,.06,-.05,H-.03,av+.006,1);b(w*.75,.07,.06,.14,H-.02,av+.008);return}
    if(h==='queue'){cal(.024,.09);nuque(.022,-.04);cotes(.02,.02,-.06,d);b(w*1.9,.06,.045,0,H-.02,av+.012,1);b(.09,.09,.07,0,.13,d+.055,2);add(bloc(9,.105,.045,.08,0,cy+.13,d+.1),co.elas,.6);b(.13,.2,.11,0,.06,d+.155,0,{rx:-.25});b(.11,.2,.095,0,-.11,d+.19,1);b(.075,.12,.07,0,-.25,d+.185);return}
    if(h==='tresses'){cal(.02,.07);nuque(.02,-.06);cotes(.018,.0,-.07,d);for(i=-2;i<=2;i++)b(.045,.035,d*2+.02,i*.078,H+.026,0,1);[-1,1].forEach(function(s){for(var j=0;j<5;j++)b(.075-j*.005,.085,.075-j*.004,s*(w+.02-(j%2)*.012),-.07-j*.08,.05,j%2);add(bloc(9,.066,.03,.066,s*(w+.014),cy-.47,.05),co.elas,.6)});return}
    if(h==='couettes'){cal(.024,.09);nuque(.022,-.06);b(w*1.9,.09,.045,0,H-.03,av+.01,1);cotes(.02,.02,-.06,d);[-1,1].forEach(function(s){add(bloc(9,.04,.09,.09,s*(w+.03),cy+.1,.03),co.elas,.6);b(.11,.17,.12,s*(w+.1),.06,.03,0,{rz:s*.3});b(.1,.18,.105,s*(w+.145),-.09,.03,1,{rz:s*.1});b(.07,.1,.075,s*(w+.15),-.22,.03)});return}
    if(h==='chignon'){cal(.022,.085);nuque(.02,-.04);cotes(.018,.02,-.07,d);b(w*1.9,.06,.045,0,H-.02,av+.012,1);b(.17,.14,.17,0,H+.09,.06,0,{r:.045});b(.12,.06,.12,0,H+.165,.06,1);add(bloc(9,.14,.035,.14,0,cy+H+.03,.06),co.elas,.6);return}
    if(h==='afro'){cal(.05,.12);nuque(.055,-.06,.16);[-1,1].forEach(function(s){b(.11,.3,.28,s*(w+.03),.1,.05,0,{r:.045})});
      /* une boule faite de petits cubes */
      for(i=0;i<46;i++){var v=i/45,ph=Math.acos(1-v*1.18),an=i*2.4,sx=Math.sin(ph),X0=Math.cos(an)*sx*(w+.07),Z0=Math.sin(an)*sx*(d+.075)+.015,Y0=Math.cos(ph)*.27+.135;if(Z0<-d+.06&&Y0<H-.02&&ab(X0)<w)Y0=H+.03;b(.13,.125,.13,X0,Y0,Z0,i%4===1?1:i%4===3?2:0,{r:.032,ry:i*.7})}return}
    if(h==='boucle'){cal(.03,.1);nuque(.026,-.08);[[-.15,.2,-.2],[-.05,.225,-.205],[.06,.2,-.2],[.15,.22,-.195],[-.2,.18,-.08],[.2,.19,-.07],[-.12,.255,-.08],[.0,.265,-.1],[.12,.26,-.06],[-.17,.24,.05],[.16,.245,.07],[-.05,.27,.05],[.06,.265,.08],[-.21,.09,.02],[.21,.1,.03],[-.2,.02,.1],[.2,.01,.11],[-.1,.23,.17],[.1,.23,.17]].forEach(function(q,i){b(.105,.1,.105,q[0]*w/.2,q[1]+H-.2,q[2],i%3,{r:.03,ry:i*.5})});return}
    if(h==='bouclong'){cal(.03,.1);nuque(.03,-.3,.12);[[-.14,.21,-.19],[-.03,.23,-.2],[.08,.205,-.195],[.16,.22,-.18],[-.11,.265,-.06],[.02,.27,-.07],[.13,.26,-.03],[-.05,.27,.08],[.08,.265,.1]].forEach(function(q,i){b(.11,.1,.11,q[0]*w/.2,q[1]+H-.2,q[2],i%3,{r:.03})});[-1,1].forEach(function(s){for(var j=0;j<5;j++)b(.11,.11,.13,s*(w+.03+(j%2)*.02),.12-j*.1,.02+(j%2)*.03,(j+(s>0?1:0))%3,{r:.03})});for(i=0;i<4;i++)b(.12,.13,.1,-.16+i*.107,-.33-(i%2)*.03,d+.03,i%3,{r:.03});return}
    if(h==='crete'){add(bloc(9,w*2+.014,.18,d*2+.01,0,cy+H-.085,.004,{r:.04}),co.rase,.85);add(bloc(9,w*2+.014,.2,.12,0,cy+.04,d-.054,{r:.03}),co.rase,.85);[[-.16,.12],[-.07,.17],[.03,.18],[.12,.14],[.18,.1]].forEach(function(q,i){b(.085,q[1],.105,0,H+q[1]/2-.01,q[0],i%2)});return}
    if(h==='undercut'){add(bloc(9,w*2+.014,.2,d*1.6,0,cy+.06,d*.2+.004,{r:.03}),co.rase,.85);b(w*2+.02,.13,d*2+.03,0,H+.0,-.002);b(w*2-.06,.07,.2,.01,H+.09,-.09,1);b(.24,.06,.1,.04,H+.125,-.13);return}
    if(h==='banane'){cal(.02,.08);nuque(.02,-.04);cotes(.018,.02,-.03,d);b(w*1.7,.13,.17,0,H+.055,-d+.05,1,{r:.045});b(w*1.3,.08,.13,0,H+.125,-d+.07,0,{r:.035});b(w*1.5,.07,.2,0,H+.04,.05);return}
    if(h==='mulet'){cal(.026,.1);cotes(.02,.02,-.04,d-.05);nuque(.026,-.26,.12);b(w*1.5,.14,.1,0,-.33,d+.02,1);b(.15,.09,.06,-.1,H-.025,av+.008,1);b(.15,.11,.06,.05,H-.035,av+.006);b(.1,.08,.06,.16,H-.02,av+.01,1);return}
    if(h==='pics'||h==='heros'){var g=h==='heros'?1.75:1;cal(.022,.09);nuque(.02,-.04);cotes(.02,.01,-.04,d);[[-.14,-.14,-.35,.35],[0,-.16,0,.4],[.14,-.14,.35,.35],[-.16,0,-.45,0],[0,-.02,0,.1],[.16,0,.45,0],[-.1,.13,-.3,-.35],[.1,.13,.3,-.35]].forEach(function(q,i){b(.105,.17*g,.105,q[0]*w/.2-q[2]*-.06*g,H+.05*g,q[1],i%2,{rz:-q[2],rx:-q[3],k:[.35,1],r:.014})});[-.11,.01,.12].forEach(function(x,i){b(.1,.13,.05,x,H-.035,av+.006,i%2,{k:[1,.4]})});return}
    if(h==='dreads'){cal(.028,.1);nuque(.026,-.06);[-1,1].forEach(function(s){for(var j=0;j<4;j++)b(.052,.34-(j%2)*.05,.055,s*(w+.022),-.01-(j%2)*.0,-.1+j*.078,j%3)});for(i=0;i<6;i++)b(.056,.4-(i%2)*.06,.056,-w+.03+i*(w*2-.06)/5,-.05,d+.03,i%3);for(i=0;i<5;i++)b(.056,.1+(i%2)*.05,.05,-w+.04+i*(w*2-.08)/4,H-.05-(i%2)*.02,av+.004,i%3);for(i=-2;i<=2;i++)b(.05,.045,d*2,i*.08,H+.04,0,(i+2)%3);return}
    if(h==='feu'){nuque(.02,-.02);return}
    cal(.024,.1);nuque(.022,-.06)};

  C.barbe=function(b,add,co,T){if(b==='aucune')return;var c=ton(co.hair,.95),c2=ton(co.hair,1.2),z=-T.d-.008,y=T.y-T.h,w=T.w;function p(W,h,d,x,yy,zz,k,o){add(bloc(9,W,h,d,x,y+yy,zz,Object.assign({r:.012,a0:1.05},o)),k?c2:c,.8)}
    if(b==='moustache'||b==='longue'||b==='courte'||b==='collier'||b==='bouc'){if(b!=='collier')[-1,1].forEach(function(s){p(.07,.03,.03,s*.036,.116,z,0,{rz:-s*.18})})}
    if(b==='bouc'){p(.1,.05,.035,0,.02,z);p(.06,.05,.03,0,-.02,z+.004,1)}
    if(b==='courte'||b==='longue'||b==='collier'){[-1,1].forEach(function(s){p(.03,.17,.2,s*(w+.004),.09,-.07);p(.075,.1,.03,s*(w-.046),.055,z)});p(w*2-.02,.05,.1,0,.012,z+.04);p(.13,.032,.026,0,.046,z)}
    if(b==='longue'){p(.26,.1,.09,0,-.045,z+.035);p(.17,.09,.075,0,-.125,z+.03,1)}};

  /* ================= habits ================= */
  function bras(s,w,h,d,y,dy){return [s*N.sx,y,0]}
  /* manche : ep = épaisseur en plus, bas = jusqu'où elle descend (y) */
  function manche(add,c,r,ep,bas,o){[-1,1].forEach(function(s,i){var w=.155+ep*2,d=.2+ep*2,x=s*(N.sx+ep*.7),bo=o||{};add(bloc(1+i,w,1.43+ep-ma(bas,1.125),d,x,(1.43+ep+ma(bas,1.125))/2,0,{uv:bo.uv,r:.022,a0:.96}),c,r);if(bas<1.12)add(bloc(3+i,w-.005,1.175-bas,d-.005,x,(1.175+bas)/2,0,{uv:bo.uv,r:.018,a1:.96,a0:.9}),c,r)})}
  function poignet(add,c,r,y,h,ep){[-1,1].forEach(function(s,i){add(bloc((y>1.15?1:3)+i,.155+ep*2,h,.2+ep*2,s*(N.sx+ep*.5),y,0,{r:.012}),c,r)})}
  function peauBras(add,co,haut){[-1,1].forEach(function(s,i){add(bloc(1+i,.138,haut-1.125,.165,s*N.sx,(haut+1.125)/2,0,{r:.018,a1:.86,a0:.96}),co.skin,.62);add(bloc(3+i,.134,.26,.16,s*N.sx,1.045,0,{r:.016,a1:.96,a0:.94}),co.skin,.62)})}
  C.manche=manche;
  C.mains=function(add,co,c){[-1,1].forEach(function(s,i){add(bloc(10+i,.125,.115,.145,s*N.sx,.885,-.002,{r:.022}),c||co.skin,.62);add(bloc(10+i,.045,.07,.05,s*(N.sx-.055),.9,-.062,{r:.014}),c||co.skin,.62)})};
  function tronc(add,c,r,ep,o){add(bloc(0,.46+ep*2,.56+ep,.26+ep*2,0,1.15,0,Object.assign({r:.03},o)),c,r)}
  function plaque(add,c,r,w,h,x,y,ep,o){add(bloc(0,w,h,.02,x,y,-.13-(ep||0),Object.assign({r:.007},o)),c,r)}
  function dosP(add,c,r,w,h,x,y,ep,o){add(bloc(0,w,h,.02,x,y,.13+(ep||0),Object.assign({r:.007},o)),c,r)}
  function col(add,c,r,h,ep){add(bloc(0,.2+ep*2,h,.2+ep*2,0,1.43+h/2-.012,0,{r:.016}),c,r)}
  function boutons(add,c,ys,ep,x){ys.forEach(function(y){plaque(add,c,.4,.016,.016,x||0,y,ep,{r:.005})})}
  function fermeture(add,co,y0,y1,ep){plaque(add,co.zip,.35,.016,y1-y0,0,(y0+y1)/2,ep,{r:.004});plaque(add,co.zip,.3,.028,.036,0,y1-.05,ep+.008,{r:.005})}
  C.habits={
    /* A : add, co, tissu(pièce) pour les parties à motif, couvert = sous une veste */
    tshirt:function(A){A.haut(0);if(!A.couvert){A.manche(0,1.19);peauBras(A.add,A.co,1.24);poignet(A.add,A.co.topD,.85,1.19,.026,.004)}A.add(bloc(0,.482,.036,.284,0,.884,0,{r:.01}),A.co.topD,.85);col(A.add,A.co.topD,.85,.026,-.0)},
    longues:function(A){A.haut(0);if(!A.couvert){A.manche(0,.93);poignet(A.add,A.co.topD,.85,.945,.035,.004)}A.add(bloc(0,.482,.036,.284,0,.884,0,{r:.01}),A.co.topD,.85);col(A.add,A.co.topD,.85,.026,0)},
    sweat:function(A){A.haut(.014);if(!A.couvert){A.manche(.012,.945);poignet(A.add,A.co.topD,.9,.95,.055,.006);A.add(bloc(0,.47,.055,.275,0,.885,0,{r:.014}),A.co.topD,.9);
        plaque(A.add,A.co.topM,.9,.3,.15,0,1.0,.018,{r:.012});[-1,1].forEach(function(s){plaque(A.add,A.co.topD,.9,.012,.1,s*.128,1.0,.021,{rz:s*.28,r:.004})});
        /* capuche */A.add(bloc(0,.36,.15,.15,0,1.4,.16,{r:.045}),A.co.topM,.9);A.add(bloc(0,.25,.1,.05,0,1.39,.235,{r:.022}),A.co.topD,.9)}
      A.add(bloc(0,.3,.07,.25,0,1.452,-.0,{r:.026}),A.co.topM,.9);[-1,1].forEach(function(s){plaque(A.add,A.co.lacet,.6,.016,.13,s*.055,1.33,.02,{r:.005});plaque(A.add,A.co.lacet,.6,.022,.024,s*.055,1.262,.021,{r:.006})})},
    veste:function(A){A.haut(.012);if(!A.couvert){A.manche(.01,.94);poignet(A.add,A.co.top2,.85,.95,.045,.006);[-1,1].forEach(function(s,i){A.add(bloc(1+i,.02,.3,.05,s*(N.sx+.084),1.28,0,{r:.006}),A.co.top2,.8);A.add(bloc(3+i,.02,.2,.05,s*(N.sx+.082),1.06,0,{r:.006}),A.co.top2,.8)})}A.add(bloc(0,.48,.045,.28,0,.885,0,{r:.012}),A.co.top2,.85);col(A.add,A.co.top2,.85,.06,.02);fermeture(A.add,A.co,.9,1.47,.015);[-1,1].forEach(function(s){plaque(A.add,A.co.topD,.85,.075,.012,s*.14,1.02,.014,{rz:-s*.5,r:.004})})},
    debardeur:function(A){A.haut(0);if(!A.couvert){peauBras(A.add,A.co,1.43);[-1,1].forEach(function(s){A.add(bloc(0,.066,.012,.262,s*.2,1.428,0,{r:.006}),A.co.skin,.62);A.add(bloc(0,.014,.14,.17,s*.2315,1.37,0,{r:.006}),A.co.topD,.85)})}plaque(A.add,A.co.skin,.62,.15,.09,0,1.39,-.006);plaque(A.add,A.co.topD,.85,.17,.014,0,1.34,-.004)},
    polo:function(A){A.haut(0);if(!A.couvert){A.manche(0,1.19);peauBras(A.add,A.co,1.24);poignet(A.add,A.co.top2,.85,1.195,.035,.004)}plaque(A.add,A.co.topM,.85,.055,.17,0,1.34,.0);boutons(A.add,A.co.nacre,[1.38,1.33,1.28],.008);[-1,1].forEach(function(s){A.add(bloc(0,.1,.055,.05,s*.052,1.425,-.115,{rz:s*.3,r:.012}),A.co.top2,.85)});A.add(bloc(0,.24,.055,.2,0,1.44,.02,{r:.016}),A.co.top2,.85);plaque(A.add,A.co.top2,.7,.03,.03,.13,1.32,.002)},
    chemise:function(A){A.haut(.004);if(!A.couvert){A.manche(.004,.935);poignet(A.add,A.co.topL,.8,.95,.05,.008)}plaque(A.add,A.co.topL,.8,.04,.54,0,1.15,.004);boutons(A.add,A.co.nacre,[1.36,1.26,1.16,1.06,.96],.013);[-1,1].forEach(function(s){A.add(bloc(0,.11,.06,.05,s*.056,1.425,-.118,{rz:s*.42,r:.01}),A.co.topL,.8)});A.add(bloc(0,.24,.06,.2,0,1.442,.02,{r:.014}),A.co.topL,.8);plaque(A.add,A.co.topM,.85,.095,.1,.13,1.27,.004);plaque(A.add,A.co.topL,.8,.097,.022,.13,1.315,.007)},
    colroule:function(A){A.haut(.004);if(!A.couvert){A.manche(.004,.93);poignet(A.add,A.co.topD,.9,.945,.045,.008)}A.add(bloc(0,.475,.045,.275,0,.885,0,{r:.012}),A.co.topD,.9);A.add(bloc(0,.205,.045,.205,0,1.45,0,{r:.018}),A.co.topM,.9);A.add(bloc(0,.195,.045,.195,0,1.485,0,{r:.018}),A.co.top,.9);if(!A.motif)[-.12,-.04,.04,.12].forEach(function(x){plaque(A.add,A.co.topM,.9,.014,.48,x,1.16,-.0)})},
    maillot:function(A){A.haut(0);if(!A.couvert){A.manche(0,1.17);peauBras(A.add,A.co,1.22);poignet(A.add,A.co.top2,.7,1.185,.035,.005)}[-1,1].forEach(function(s){A.add(bloc(0,.012,.5,.05,s*.231,1.14,0,{r:.004}),A.co.top2,.7);plaque(A.add,A.co.top2,.7,.1,.024,s*.042,1.395,.001,{rz:s*.7})});A.add(bloc(0,.215,.022,.215,0,1.437,0,{r:.008}),A.co.top2,.7);
      if(!A.motif){/* numéro 10 */plaque(A.add,A.co.top2,.7,.032,.16,.068,1.17,0);P0(A,-1)}},
    kimono:function(A){A.haut(.008);if(!A.couvert){[-1,1].forEach(function(s,i){A.tissu(bloc(1+i,.19,.32,.25,s*(N.sx+.016),1.285,0,{uv:A.tout}));A.tissu(bloc(3+i,.215,.19,.3,s*(N.sx+.022),1.06,.0,{uv:A.tout,r:.02}));A.add(bloc(3+i,.222,.035,.307,s*(N.sx+.022),.975,0,{r:.01}),A.co.top2,.8);A.add(bloc(3+i,.13,.12,.16,s*N.sx,.96,0),A.co.skin,.62)})}
      plaque(A.add,A.co.skin,.62,.1,.1,0,1.39,.002);[-1,1].forEach(function(s){plaque(A.add,A.co.top2,.75,.05,.36,s*.062,1.28,.012+(s>0?.004:0),{rz:-s*.34})});A.add(bloc(0,.5,.11,.3,0,1.0,0,{r:.014}),A.co.top2,.75);A.add(bloc(0,.505,.022,.305,0,1.0,0,{r:.006}),0xe2ae2a,.4,.5);dosP(A.add,A.co.top2,.75,.17,.14,0,1.01,.03);A.tissu(bloc(0,.49,.14,.29,0,.86,0,{r:.02,uv:1}))},
    combi:function(A){var b=0xf0f1f4,g=0xaeb4c0;A.add(bloc(0,.5,.58,.3,0,1.15,0,{r:.045}),b,.5);manche(A.add,b,.5,.02,.94);poignet(A.add,g,.45,.95,.05,.028);poignet(A.add,0xff6a2a,.5,1.27,.03,.026);A.add(bloc(0,.34,.07,.3,0,1.44,0,{r:.03}),g,.4,.3);A.add(bloc(0,.51,.05,.31,0,.885,0),g,.4,.3);plaque(A.add,g,.45,.22,.15,0,1.18,.026);[[-.05,1.21,.07,.05,0x2fd8a0],[.03,1.215,.028,.028,0xff3a2a],[.07,1.215,.028,.028,0xffc23a],[.05,1.17,.07,.016,0x3fa9ff]].forEach(function(p){plaque(A.add,p[4],.3,p[2],p[3],p[0],p[1],.036,{r:.005},.7)});
      if(!A.dos){A.add(bloc(0,.34,.42,.13,0,1.2,.21,{r:.03}),b,.5);A.add(bloc(0,.2,.1,.03,0,1.28,.28),g,.45);[-1,1].forEach(function(s){A.add(bloc(0,.05,.56,.03,s*.15,1.16,-.158),g,.5)})}},
    armure:function(A){var ac=0xb4b9c6,or=0xe2ae2a,no=0x34343e;tronc(A.add,no,.6,0);manche(A.add,no,.6,0,.93);A.add(bloc(0,.5,.34,.31,0,1.27,0,{r:.03}),ac,.28,.75);[-1,1].forEach(function(s,i){plaque(A.add,0xc6cbd6,.28,.19,.17,s*.105,1.31,.03,{r:.014},0);A.add(bloc(1+i,.22,.08,.27,s*(N.sx+.02),1.42,0,{r:.02}),ac,.28,.75);A.add(bloc(1+i,.205,.07,.25,s*(N.sx+.022),1.35,0,{r:.018}),0x9aa0ae,.3,.75);A.add(bloc(1+i,.226,.014,.276,s*(N.sx+.02),1.385,0,{r:.005}),or,.25,.75);A.add(bloc(3+i,.19,.17,.235,s*N.sx,1.03,0,{r:.02}),ac,.28,.75);A.add(bloc(3+i,.196,.02,.241,s*N.sx,1.11,0,{r:.006}),or,.25,.75)});
      plaque(A.add,or,.25,.02,.3,0,1.26,.034);plaque(A.add,0x3fe0ff,.15,.05,.05,0,1.3,.045,{rz:PI/4},.7);[1.07,1.0].forEach(function(y){A.add(bloc(0,.48,.06,.285,0,y,0,{r:.012}),0x9aa0ae,.3,.75)});A.add(bloc(0,.5,.055,.3,0,.93,0),0x5a3a22,.7);plaque(A.add,or,.25,.07,.07,0,.93,.025);for(var i=-1;i<=1;i++){A.add(bloc(0,.15,.13,.03,i*.158,.85,-.15,{r:.012}),ac,.3,.75);A.add(bloc(0,.15,.13,.03,i*.158,.85,.15,{r:.012}),ac,.3,.75)}A.add(bloc(0,.28,.04,.25,0,1.45,0),or,.25,.75);A.gants=1}
  };
  function P0(A){[[-.045,1.24,.1,.03],[-.045,1.105,.1,.03],[-.085,1.17,.03,.13],[-.008,1.17,.03,.13]].forEach(function(q){plaque(A.add,A.co.top2,.7,q[2],q[3],q[0],q[1],0)})}
  C.vestes=(function(){
    function corps(A,ep,ouv,r){var c=A.co.ves;/* ouv : largeur de l'ouverture */A.add(bloc(0,.46+ep*2,.57+ep,.15,0,1.15,.055+ep,{r:.028}),c,r);[-1,1].forEach(function(s){var w=.23+ep-ouv/2;A.add(bloc(0,w,.57+ep,.26+ep*2,s*(ouv/2+w/2),1.15,0,{r:.022}),c,r)})}
    function poches(A,y,ep,w,h){[-1,1].forEach(function(s){plaque(A.add,A.co.vesD,.8,w||.1,h||.09,s*.15,y,ep,{r:.01})})}
    function revers(A,ep,c,r,h){[-1,1].forEach(function(s){plaque(A.add,c,r,.06,h||.24,s*.1,1.33,ep,{rz:-s*.2,r:.01});A.add(bloc(0,.1,.05,.06,s*.09,1.445,-.09,{rz:s*.3,r:.014}),c,r)});A.add(bloc(0,.27,.06,.14,0,1.455,.06,{r:.02}),c,r)}
    return {
      bomber:function(A){A.dessous();corps(A,.024,.0,.7);manche(A.add,A.co.ves,.7,.022,.95);poignet(A.add,A.co.vesD,.9,.95,.055,.014);A.add(bloc(0,.5,.06,.3,0,.885,0,{r:.018}),A.co.vesD,.9);A.add(bloc(0,.28,.06,.25,0,1.455,0,{r:.022}),A.co.vesD,.9);fermeture(A.add,A.co,.9,1.43,.027);[-1,1].forEach(function(s){plaque(A.add,A.co.vesD,.8,.016,.11,s*.15,1.02,.025,{rz:s*.35})});A.add(bloc(1,.02,.07,.05,-(N.sx+.108),1.27,0,{r:.006}),A.co.zip,.5)},
      teddy:function(A){A.dessous();corps(A,.022,0,.8);manche(A.add,A.co.clair,.6,.02,.95);poignet(A.add,A.co.ves,.9,.96,.022,.014);poignet(A.add,A.co.clair,.9,.935,.03,.014);A.add(bloc(0,.5,.03,.3,0,.9,0,{r:.01}),A.co.clair,.9);A.add(bloc(0,.498,.03,.298,0,.873,0,{r:.01}),A.co.ves,.9);A.add(bloc(0,.28,.05,.25,0,1.45,0,{r:.02}),A.co.clair,.9);plaque(A.add,A.co.vesD,.8,.05,.55,0,1.16,.018);boutons(A.add,A.co.nacre,[1.38,1.27,1.16,1.05,.94],.03);
        /* écusson P */[[.1,1.3,.022,.12],[.128,1.35,.05,.022],[.128,1.298,.05,.022],[.15,1.324,.02,.05]].forEach(function(q){plaque(A.add,A.co.clair,.7,q[2],q[3],-q[0]+.26,q[1],.024)})},
      doudoune:function(A){A.dessous();[.9,1.01,1.12,1.23,1.34].forEach(function(y,i){A.add(bloc(0,.53-(i===4?.02:0),.115,.335,0,y+.01,0,{r:.045}),i%2?A.co.vesL:A.co.ves,.42)});[-1,1].forEach(function(s,i){[1.39,1.29,1.19].forEach(function(y,j){A.add(bloc(1+i,.215,.11,.26,s*(N.sx+.022),y,0,{r:.045}),j%2?A.co.vesL:A.co.ves,.42)});[1.1,1.0].forEach(function(y,j){A.add(bloc(3+i,.21,.11,.255,s*(N.sx+.022),y,0,{r:.045}),j%2?A.co.ves:A.co.vesL,.42)})});poignet(A.add,A.co.vesD,.9,.935,.03,.006);A.add(bloc(0,.32,.09,.29,0,1.46,0,{r:.04}),A.co.ves,.42);fermeture(A.add,A.co,.88,1.48,.04)},
      gilet:function(A){A.dessous();corps(A,.03,.1,.45);[1.02,1.16,1.3].forEach(function(y){[-1,1].forEach(function(s){plaque(A.add,A.co.vesD,.6,.17,.01,s*.15,y,.028)});A.add(bloc(0,.5,.01,.02,0,y,.16,{r:.004}),A.co.vesD,.6)});A.add(bloc(0,.3,.07,.16,0,1.46,.05,{r:.028}),A.co.ves,.45);poches(A,.95,.034,.11,.08)},
      jean:function(A){A.dessous();corps(A,.016,.13,.85);manche(A.add,A.co.ves,.85,.014,.94);poignet(A.add,A.co.vesD,.85,.95,.05,.018);revers(A,.02,A.co.vesL,.85,.12);poches(A,1.29,.02,.11,.1);[-1,1].forEach(function(s){plaque(A.add,A.co.vesL,.85,.114,.03,s*.15,1.335,.026);plaque(A.add,0xd8a24a,.4,.014,.014,s*.15,1.33,.036);plaque(A.add,A.co.vesL,.85,.008,.33,s*.1,1.06,.017);plaque(A.add,A.co.vesL,.85,.008,.33,s*.2,1.06,.017)});A.add(bloc(0,.494,.05,.15,0,.888,.075,{r:.012}),A.co.vesL,.85);[-1,1].forEach(function(s){A.add(bloc(0,.185,.05,.296,s*.157,.888,0,{r:.012}),A.co.vesL,.85)});boutons(A.add,0xd8a24a,[1.25,1.15,1.05,.95],.02,.078)},
      cuir:function(A){A.dessous();corps(A,.018,.15,.34);manche(A.add,A.co.ves,.34,.016,.935);revers(A,.022,A.co.vesL,.34,.22);[-1,1].forEach(function(s){plaque(A.add,A.co.zip,.3,.012,.5,s*.08,1.13,.02,{r:.004});plaque(A.add,A.co.zip,.3,.085,.012,s*.155,1.06,.02,{rz:-s*.35,r:.004});A.add(bloc(1+(s>0?1:0),.11,.012,.22,s*N.sx,1.452,0,{r:.005}),A.co.vesL,.34)});poignet(A.add,A.co.zip,.3,.975,.012,.019);[-1,1].forEach(function(s){A.add(bloc(0,.18,.045,.302,s*.157,.89,0,{r:.012}),A.co.vesL,.34)});A.add(bloc(0,.5,.045,.14,0,.89,.085,{r:.012}),A.co.vesL,.34)},
      blazer:function(A){A.dessous();corps(A,.014,.15,.8);A.add(bloc(0,.488,.12,.15,0,.85,.066,{r:.02}),A.co.ves,.8);[-1,1].forEach(function(s){A.add(bloc(0,.17,.12,.288,s*.16,.85,0,{r:.02}),A.co.ves,.8)});manche(A.add,A.co.ves,.8,.012,.95);poignet(A.add,A.co.clair,.8,.94,.025,.006);revers(A,.018,A.co.vesD,.8,.28);poches(A,.95,.014,.1,.022);plaque(A.add,A.co.top2,.7,.06,.03,.16,1.3,.016);boutons(A.add,A.co.zip,[1.08,1.0],.016,.088)},
      coupevent:function(A){A.dessous();var w=A.co.ves;A.add(bloc(0,.5,.33,.3,0,1.03,0,{r:.03}),w,.5);A.add(bloc(0,.502,.26,.302,0,1.31,0,{r:.03}),A.co.top2,.5);A.add(bloc(0,.508,.022,.308,0,1.185,0,{r:.006}),A.co.nacre,.5);[-1,1].forEach(function(s,i){A.add(bloc(1+i,.195,.25,.24,s*(N.sx+.016),1.325,0,{r:.026}),A.co.top2,.5);A.add(bloc(1+i,.19,.09,.235,s*(N.sx+.016),1.16,0,{r:.02}),w,.5);A.add(bloc(3+i,.188,.24,.232,s*(N.sx+.016),1.055,0,{r:.02}),w,.5)});poignet(A.add,A.co.vesD,.8,.94,.03,.01);A.add(bloc(0,.34,.1,.28,0,1.455,.02,{r:.035}),w,.5);A.add(bloc(0,.34,.13,.13,0,1.4,.18,{r:.04}),w,.5);fermeture(A.add,A.co,.88,1.47,.022);A.add(bloc(0,.49,.03,.29,0,.872,0,{r:.01}),A.co.vesD,.8)}
    }})();

  /* ================= bas et chaussures ================= */
  function jambe(add,c,r,ep,bas,o){o=o||{};[-1,1].forEach(function(s,i){var x=s*(N.hx+ep*.4);add(bloc(5+i,.205+ep*2,.93-ma(bas,.445),.235+ep*2,x,(.93+ma(bas,.445))/2,0,{r:.022,a1:.9,a0:.96}),c,r);if(bas<.44)add(bloc(7+i,.2+ep*2,.5-bas,.23+ep*2,x,(.5+bas)/2,0,{r:.02,k:o.k,a1:.96,a0:.9}),c,r)})}
  function mollets(add,co,haut){[-1,1].forEach(function(s,i){if(haut>.47)add(bloc(5+i,.16,haut-.44,.18,s*N.hx,(haut+.44)/2,0,{r:.016,a1:.85,a0:.96}),co.skin,.62);add(bloc(7+i,.155,mi(haut,.49)-.1,.175,s*N.hx,(mi(haut,.49)+.1)/2,0,{r:.016,a1:.96}),co.skin,.62)})}
  function chaussettes(add,co){[-1,1].forEach(function(s,i){add(bloc(7+i,.172,.13,.192,s*N.hx,.22,0,{r:.016}),co.chaus,.85);add(bloc(7+i,.175,.016,.195,s*N.hx,.255,0,{r:.005}),co.shoe2,.85)})}
  function cote(add,i,s,c,w,h,d,y,z,ep,r){add(bloc(i,w,h,d,s*(N.hx+.1025+(ep||0)),y,z||0,{r:r||.008}),c,.85)}
  C.pantalons={
    jean:function(A){var c=A.co;jambe(A.add,c.bot,.88,0,.15);[-1,1].forEach(function(s,i){A.add(bloc(7+i,.214,.05,.244,s*N.hx,.165,0,{r:.012}),c.botL,.88);/* coutures et poches */cote(A.add,5+i,s,c.botD,.006,.42,.01,.7,0);cote(A.add,7+i,s,c.botD,.006,.28,.01,.33,0,-.003);A.add(bloc(5+i,.09,.008,.008,s*.16,.86,-.118,{rz:-s*.5,r:.003}),c.botL,.88);A.add(bloc(5+i,.095,.1,.012,s*N.hx,.79,.118,{r:.008}),c.botD,.88)});ceinture(A,c.botD)},
    jogging:function(A){var c=A.co;jambe(A.add,c.bot,.95,.008,.17);[-1,1].forEach(function(s,i){A.add(bloc(7+i,.19,.055,.215,s*N.hx,.16,0,{r:.016}),c.botD,.95);cote(A.add,5+i,s,c.clair,.008,.45,.045,.7,0,.011);cote(A.add,7+i,s,c.clair,.008,.29,.045,.335,0,.008)});A.add(bloc(0,.44,.04,.26,0,.88,0),c.botD,.95);[-1,1].forEach(function(s){A.add(bloc(0,.012,.08,.012,s*.02,.84,-.135,{r:.004}),c.clair,.8)})},
    short:function(A){var c=A.co;jambe(A.add,c.bot,.88,.012,.6);mollets(A.add,c,.66);chaussettes(A.add,c);[-1,1].forEach(function(s,i){cote(A.add,5+i,s,c.clair,.008,.3,.04,.76,0,.014);A.add(bloc(5+i,.233,.02,.263,s*(N.hx+.005),.615,0,{r:.007}),c.botD,.88)});ceinture(A,c.botD)},
    bermuda:function(A){var c=A.co;jambe(A.add,c.bot,.88,.014,.455);mollets(A.add,c,.49);chaussettes(A.add,c);[-1,1].forEach(function(s,i){A.add(bloc(5+i,.237,.035,.267,s*(N.hx+.006),.47,0,{r:.01}),c.botL,.88);A.add(bloc(5+i,.03,.13,.14,s*(N.hx+.124),.64,0,{r:.01}),c.botD,.88)});ceinture(A,c.botD)},
    cargo:function(A){var c=A.co;jambe(A.add,c.bot,.9,.006,.15);[-1,1].forEach(function(s,i){A.add(bloc(5+i,.05,.17,.16,s*(N.hx+.12),.6,0,{r:.014}),c.botD,.9);A.add(bloc(5+i,.056,.05,.166,s*(N.hx+.12),.675,0,{r:.01}),c.bot,.9);A.add(bloc(5+i,.012,.016,.016,s*(N.hx+.152),.665,0,{r:.004}),c.nacre,.5);A.add(bloc(7+i,.17,.09,.014,s*N.hx,.43,-.122,{r:.008}),c.botD,.9);A.add(bloc(7+i,.2,.045,.225,s*N.hx,.155,0,{r:.014}),c.botD,.9)});ceinture(A,c.fonce)},
    large:function(A){var c=A.co;jambe(A.add,c.bot,.9,.014,.07,{k:[1,1.12]});[-1,1].forEach(function(s,i){cote(A.add,5+i,s,c.botD,.006,.42,.01,.7,0,.014);A.add(bloc(7+i,.26,.03,.29,s*(N.hx+.006),.085,0,{r:.01}),c.botD,.9)});ceinture(A,c.botD)},
    jupe:function(A){var c=A.co;mollets(A.add,c,.9);chaussettes(A.add,c);A.add(bloc(0,.46,.1,.275,0,.86,0,{r:.018}),c.bot,.88);[-1,1].forEach(function(s,i){for(var j=0;j<3;j++)[-1,1].forEach(function(f){A.add(bloc(5+i,.082,.24,.03,s*(.045+j*.08),.72,f*.135,{r:.01,rx:f*-.12,rz:s*j*.05}),j%2?c.botD:c.bot,.88)});A.add(bloc(5+i,.03,.24,.27,s*.255,.72,0,{r:.01,rz:s*.12}),c.bot,.88)});ceinture(A,c.botD)}
  };
  function ceinture(A,c){A.add(bloc(0,.445,.04,.262,0,.875,0,{r:.01}),c,.7)}
  C.chaussures=function(t,add,co){[-1,1].forEach(function(s,i){var k=7+i,x=s*N.hx;function b(w,h,d,dx,y,z,c,r,o,g){add(bloc(k,w,h,d,x+dx*s,y,z,o),c,r==null?.6:r,0,g)}
      if(t==='sandales'){b(.2,.045,.34,0,.0225,-.045,co.shoe2,.8,{r:.014});b(.16,.06,.25,0,.075,-.06,co.skin,.62);[-.06,-.02,.02,.06].forEach(function(q){b(.036,.035,.05,q,.062,-.195,co.skin,.62,{r:.01})});b(.19,.03,.06,0,.1,-.12,co.shoe,.6,{r:.01});b(.19,.03,.05,0,.105,.0,co.shoe,.6,{r:.01});b(.18,.1,.04,0,.11,.075,co.shoe,.6,{r:.01});return}
      if(t==='mocassins'){b(.208,.035,.35,0,.0175,-.045,co.shoeD,.6,{r:.01});b(.2,.085,.335,0,.075,-.045,co.shoe,.35,{r:.03});b(.13,.03,.13,0,.118,-.13,co.shoeD,.4,{r:.012});b(.19,.025,.035,0,.128,-.08,co.shoe2,.5,{r:.008});b(.18,.06,.19,0,.13,.02,co.shoe,.35,{r:.02});return}
      if(t==='bottes'){b(.22,.05,.37,0,.025,-.045,co.fonce,.7,{r:.012});b(.212,.11,.35,0,.1,-.045,co.shoe,.5,{r:.032});b(.205,.22,.235,0,.22,.0,co.shoe,.5,{r:.024});b(.214,.045,.245,0,.315,0,co.shoeD,.5,{r:.014});[.14,.18,.22,.26].forEach(function(y){b(.1,.014,.02,0,y,-.118-ma(0,.17-y)*1.2,co.lacet,.7,{r:.005})});b(.03,.1,.015,0,.24,.122,co.shoeD,.5);return}
      var mo=t==='montantes',ru=t==='running';
      b(.222,ru?.06:.048,.375,0,ru?.03:.024,-.045,co.shoe2,.6,{r:.016},co.glow);if(ru){b(.226,.02,.13,0,.05,.075,co.marque,.5,{r:.006});b(.2,.03,.06,0,.075,-.215,co.shoe2,.6,{r:.012})}
      b(.21,.085,.35,0,.088,-.042,co.shoe,.55,{r:.03});b(.16,.05,.1,0,.085,-.185,co.shoeD,.55,{r:.02});/* bout */b(.205,mo?.17:.1,.2,0,mo?.17:.14,.03,co.shoe,.55,{r:.024});
      b(.1,.02,.15,0,.14,-.1,co.shoeD,.55,{r:.006,rx:.28});[0,1,2].forEach(function(j){b(.12,.014,.02,0,.135+j*.018,-.155+j*.042,co.lacet,.7,{r:.005})});
      b(.012,ru?.03:.055,.1,.103,.1,-.03,co.marque,.5,{r:.004,rx:ru?.35:.2});if(!ru)b(.012,.045,.03,.103,.1,.045,co.marque,.5,{r:.004});b(.08,.06,.014,0,mo?.2:.145,.128,co.marque,.5,{r:.006});if(mo){b(.212,.025,.21,0,.245,.03,co.shoeD,.55,{r:.01});[0,1].forEach(function(j){b(.11,.014,.02,0,.19+j*.032,-.073,co.lacet,.7,{r:.005})})}})};

  /* ================= sur la tête ================= */
  C.coiffe=(function(){
    function P(add,T){return function(w,h,d,x,y,z,c,r,o,me,gl){add(bloc(9,w,h,d,x,T.y+y,z,o),c,r==null?.85:r,me,gl)}}
    return {
    casquette:function(add,c,co,X,T){var p=P(add,T),H=T.h,w=T.w*2,d=ton(c,.72);p(w+.05,.13,.42,0,H-.015,.004,c,.8,{r:.035});p(w-.04,.06,.34,0,H+.065,.004,c,.8,{r:.03});p(w-.03,.028,.2,0,H-.07,-.285,d,.75,{r:.012,rx:-.12});p(.04,.02,.04,0,H+.1,.004,d,.7);p(.1,.07,.014,0,H+.0,-.212,co.lisere(c),.6,{r:.008});p(.05,.03,.01,0,H,-.221,d,.6,{r:.004});[-.11,.11].forEach(function(x){p(.01,.1,.01,x,H-.0,-.209,d,.8,{r:.003})});p(.16,.03,.014,0,H-.055,.214,d,.7)},
    bonnet:function(add,c,co,X,T){var p=P(add,T),H=T.h,w=T.w*2;p(w+.055,.17,.43,0,H+.0,.004,c,.95,{r:.05});p(w-.06,.07,.32,0,H+.1,.004,c,.95,{r:.03});p(w+.075,.075,.45,0,H-.065,.004,ton(c,.78),.95,{r:.02});for(var i=-3;i<=3;i++){p(.012,.055,.01,i*.056,H-.065,-.225,ton(c,.62),.95,{r:.004});p(.012,.08,.01,i*.05,H+.03,-.214,ton(c,.88),.95,{r:.004})}p(.11,.1,.11,0,H+.17,.004,co.top2,.95,{r:.035});p(.08,.12,.08,0,H+.17,.004,co.top2,.95,{r:.03,ry:.78})},
    chapeau:function(add,c,co,X,T){var p=P(add,T),H=T.h,w=T.w*2;p(w+.25,.028,.66,0,H-.055,0,c,.85,{r:.012});p(w+.03,.17,.4,0,H+.035,0,c,.85,{r:.035});p(w-.06,.05,.14,0,H+.13,-.08,c,.85,{r:.02});p(w-.06,.05,.14,0,H+.13,.08,c,.85,{r:.02});p(w+.04,.045,.41,0,H-.02,0,co.contre(c),.6,{r:.01})},
    beret:function(add,c,co,X,T){var p=P(add,T),H=T.h,w=T.w*2;p(w+.04,.05,.4,0,H-.02,0,ton(c,.8),.95,{r:.016});p(w+.13,.085,.5,-.035,H+.04,.02,c,.95,{r:.04,rz:.1});p(.025,.05,.025,-.04,H+.1,.02,ton(c,.8),.95,{r:.008})},
    bob:function(add,c,co,X,T){var p=P(add,T),H=T.h,w=T.w*2;p(w+.04,.15,.41,0,H+.015,0,c,.88,{r:.035});p(w+.15,.085,.52,0,H-.065,0,c,.88,{r:.02,k:[.86,1]});p(w+.155,.012,.525,0,H-.1,0,ton(c,.75),.88,{r:.004});p(w+.046,.016,.416,0,H-.015,0,ton(c,.75),.88,{r:.005});p(.07,.05,.012,.1,H+.03,-.207,co.lisere(c),.7,{r:.006})},
    bandana:function(add,c,co,X,T){var p=P(add,T),H=T.h,w=T.w*2;p(w+.035,.075,.405,0,H-.075,0,c,.85,{r:.016});for(var i=-3;i<=3;i++)p(.02,.02,.01,i*.055,H-.075+(i%2?.014:-.014),-.205,0xf4f1ea,.8,{r:.005});p(.08,.06,.06,0,H-.08,.22,c,.85);p(.05,.16,.03,-.04,H-.18,.235,c,.85,{rz:-.25});p(.05,.14,.03,.04,H-.17,.24,ton(c,.85),.85,{rz:.3})},
    casque:function(add,c,co,X,T){var p=P(add,T),H=T.h,w=T.w;p(w*2+.1,.045,.07,0,H+.05,.01,c,.5,{r:.018});p(w*1.4,.02,.06,0,H+.024,.01,0x24202a,.9,{r:.008});[-1,1].forEach(function(s){p(.04,.24,.06,s*(w+.045),H-.07,.01,c,.5,{r:.014});p(.05,.16,.15,s*(w+.03),-.02,.01,0x24202a,.9,{r:.02});p(.05,.18,.17,s*(w+.07),-.02,.01,c,.45,{r:.03});p(.012,.08,.08,s*(w+.097),-.02,.01,co.lisere(c),.4,{r:.005},0,.5)})},
    couronne:function(add,c,co,X,T){var p=P(add,T),H=T.h,w=T.w*2+.04,d=.41,or=0xf2b928;p(w,.06,.03,0,H+.0,-d/2,or,.25,{r:.008},.7);p(w,.06,.03,0,H,d/2,or,.25,{r:.008},.7);[-1,1].forEach(function(s){p(.03,.06,d,s*w/2,H,0,or,.25,{r:.008},.7);[-.4,0,.4].forEach(function(t){p(.06,.09,.028,t*w,H+.06,s*d/2,or,.25,{r:.008},.7);p(.03,.03,.03,t*w,H+.115,s*d/2,or,.25,{r:.01},.7)});p(.028,.08,.07,s*w/2,H+.055,0,or,.25,{r:.008},.7)});p(.05,.045,.02,0,H+.002,-d/2-.014,0xe0301c,.15,{r:.01},.1,.2);[-1,1].forEach(function(s){p(.035,.035,.02,s*.13,H+.002,-d/2-.014,0x2f7dff,.15,{r:.008},.1,.2)})},
    masque:function(add,c,co,X,T){var p=P(add,T),w=T.w;/* loup : deux trous pour les yeux */p(w*2+.02,.03,.03,0,.065,-.188,c,.6,{r:.01});p(w*2+.02,.03,.03,0,-.07,-.188,c,.6,{r:.01});p(.05,.13,.03,0,0,-.189,c,.6,{r:.008});[-1,1].forEach(function(s){p(.05,.13,.03,s*(w-.012),0,-.188,c,.6,{r:.01});p(.02,.05,.38,s*(w+.008),0,0,ton(c,.8),.8,{r:.006});p(.09,.05,.025,s*(w+.0),.085,-.185,c,.6,{r:.008,rz:s*.5})});p(w*2+.03,.05,.02,0,0,.19,ton(c,.8),.8,{r:.006})},
    cornes:function(add,c,co,X,T){var p=P(add,T),H=T.h;[-1,1].forEach(function(s){p(.1,.04,.1,s*.13,H+.02,-.05,ton(c,.6),.5);p(.08,.11,.08,s*.155,H+.075,-.05,c,.4,{rz:-s*.4});p(.06,.11,.06,s*.19,H+.16,-.055,c,.4,{rz:-s*.1});p(.04,.08,.04,s*.185,H+.235,-.06,clair(c,.3),.4,{rz:s*.35,k:[.4,1]})})},
    aureole:function(add,c,co,X,T){var W=X.T,g=new W.Group(),m=X.lueur(0xffdf6a,1.1),q=X.os(X.g,0,0,0);X.g.remove(q);X.head.add(q);q.position.y=T.haut-N.head+.15;[[0,-.15,.34,.035],[0,.15,.34,.035],[-.155,0,.035,.28],[.155,0,.035,.28]].forEach(function(b){X.m(new W.BoxGeometry(b[2],.03,b[3]),m,b[0],0,b[1],q)});X.anims.push(function(t){q.position.y=T.haut-N.head+.15+sn(t*2)*.012})},
    oreilles:function(add,c,co,X,T){var p=P(add,T),H=T.h;p(T.w*2+.04,.03,.05,0,H+.016,-.01,ton(c,.7),.8);[-1,1].forEach(function(s){p(.13,.08,.06,s*.13,H+.05,-.01,c,.9,{rz:-s*.12});p(.09,.06,.055,s*.135,H+.11,-.01,c,.9,{rz:-s*.12});p(.05,.045,.05,s*.14,H+.155,-.01,c,.9,{rz:-s*.12});p(.075,.055,.02,s*.13,H+.05,-.04,0xf4a8bc,.85,{r:.006,rz:-s*.12});p(.045,.045,.02,s*.135,H+.1,-.038,0xf4a8bc,.85,{r:.006,rz:-s*.12})})}
  }})();

  /* ================= lunettes ================= */
  C.lunettes=function(g,add,mon,co,T){var z=-T.d-.022,y=-.008*16/16-.0,w=T.w*2,ey=T.y-.02,ex=w*.205,c=mon;function p(W,h,d,x,yy,zz,cc,r,o,me,gl){add(bloc(9,W,h,d,x,ey+yy,zz,Object.assign({r:.006},o)),cc,r==null?.4:r,me,gl)}
    if(g==='ski'){p(w+.02,.13,.05,0,0,z+.005,c,.5,{r:.022});p(w-.03,.09,.02,0,0,z-.024,0xff8a1c,.12,{r:.012},.3);p(w*.3,.02,.01,-w*.22,.02,z-.036,0xffd08a,.1,{r:.004});[-1,1].forEach(function(s){p(.02,.06,.4,s*(T.w+.012),0,0,0x24202a,.9)});p(w+.03,.06,.02,0,0,T.d+.012,0x24202a,.9);return}
    var so=g==='soleil',av=g==='aviateur',mo=av?0xd9ab2e:c,me=av?.6:0,L=w*.33,h=g==='rondes'?.105:g==='carrees'?.085:av?.1:.085,e=av?.01:so?.02:.015;
    [-1,1].forEach(function(s){var x=s*ex*1.07;if(so||av){p(L,h,.016,x,0,z,so?0x15161c:0x3a2c1c,.1,null,.2);p(L*.3,.016,.006,x-L*.2,h*.22,z-.008,so?0x5a6070:0x9a8a5a,.1,{r:.002})}
      p(L+e,e,.022,x,h/2,z,mo,.35,null,me);p(L-(g==='rondes'?.03:0)+e*.5,e,.022,x,-h/2,z,mo,.35,null,me);p(e,h,.022,x-L/2,0,z,mo,.35,null,me);p(e,h,.022,x+L/2,0,z,mo,.35,null,me);p(.014,.016,.2,s*(T.w+.008),.015,-.095,mo,.35,null,me)});
    p(.04,.014,.02,0,.015,z,mo,.35,null,me);if(av)p(.1,.01,.018,0,h/2,z,mo,.35,null,me)};

  /* ================= autour du cou ================= */
  C.auCou=function(k,add,c,co,X,ep,T){var or=0xe2ae2a;function p(w,h,d,x,y,z,cc,r,o,me){add(bloc(0,w,h,d,x,y,z,o),cc,r,me)}var z=-.14-ep;
    if(k==='chaine'){[-1,1].forEach(function(s){for(var i=0;i<6;i++)p(.022,.03,.014,s*(.115-i*.02),1.4-i*.032,z,or,.22,{r:.005,rz:-s*.55},.7)});p(.075,.075,.02,0,1.185,z-.003,or,.22,{r:.01},.7);p(.04,.04,.01,0,1.185,z-.014,0xfff0b0,.2,{r:.005},.5)}
    else if(k==='perles'){for(var i=-4;i<=4;i++)p(.032,.032,.028,i*.029,1.4-(16-i*i)*.0042,z,0xf8f2e6,.18,{r:.011},.05)}
    else if(k==='echarpe'){p(.34,.085,.31+ep*2,0,1.452,0,c,.95,{r:.034});p(.3,.05,.28,0,1.5,0,ton(c,.85),.95,{r:.022});p(.1,.3,.035,.09,1.27,z-.008,c,.95,{r:.012,rz:.06});[1.16,1.2].forEach(function(y){p(.104,.018,.04,.096,y,z-.008,ton(c,.6),.95,{r:.005,rz:.06})});[-1,0,1].forEach(function(i){p(.022,.045,.022,.1+i*.032,1.105,z-.008,c,.95,{r:.006})})}
    else if(k==='noeud'){[-1,1].forEach(function(s){p(.075,.07,.03,s*.05,1.415,z,c,.5,{r:.01});p(.03,.045,.032,s*.024,1.415,z,ton(c,.8),.5,{r:.008})});p(.032,.045,.04,0,1.415,z-.002,ton(c,.7),.5,{r:.01})}
    else if(k==='cravate'){p(.055,.045,.03,0,1.41,z,ton(c,.85),.55,{r:.01});p(.06,.2,.02,0,1.3,z,c,.55,{r:.006});p(.08,.12,.022,0,1.16,z,c,.55,{r:.008});p(.055,.055,.02,0,1.1,z,c,.55,{rz:PI/4,r:.006});[1.33,1.24,1.15].forEach(function(y){p(.062,.016,.024,0,y,z,ton(c,1.35),.55,{r:.004,rz:.4})})}
    else if(k==='boucles')[-1,1].forEach(function(s){add(bloc(9,.02,.045,.03,s*(T.w+.04),T.y-.1,.005,{r:.008}),or,.22,.7)})};

  /* ================= dans le dos ================= */
  function sangle(add,c,ep){[-1,1].forEach(function(f){add(bloc(0,.045,.62,.016,0,1.15,f*(.134+ep),{r:.005,rz:f*-.72}),c,.7)});add(bloc(0,.02,.045,.28+ep*2,.215,1.4,0,{r:.006}),c,.7)}
  function bretelles(add,c,ep){[-1,1].forEach(function(s){add(bloc(0,.055,.44,.02,s*.15,1.23,-.134-ep,{r:.007}),c,.7);add(bloc(0,.055,.02,.28+ep*2,s*.15,1.445,0,{r:.007}),c,.7);add(bloc(0,.09,.035,.02,s*.185,1.03,-.134-ep,{r:.007,rz:s*.5}),c,.7)})}
  C.sangle=sangle;C.bretelles=bretelles;
  C.auDos=function(k,add,c,co,X,ep){var z=.13+ep;function p(w,h,d,x,y,zz,cc,r,o,me,gl){add(bloc(0,w,h,d,x,y,z+zz,o),cc,r==null?.8:r,me,gl)}
    /* penché : pièces d'un objet en travers du dos, autour de (0,cy) */
    function inc(an,cy){var C0=cs(an),S0=sn(an);return function(w,h,d,x,y,zz,cc,r,o,me,gl){o=Object.assign({},o);o.rz=(o.rz||0)+an;p(w,h,d,x*C0-y*S0,cy+x*S0+y*C0,zz,cc,r,o,me,gl)}}var q;
    if(k==='sac'){var d=ton(c,.72);bretelles(add,d,ep);p(.35,.42,.17,0,1.17,.085,c,.8,{r:.04});p(.27,.17,.06,0,1.06,.19,d,.8,{r:.02});p(.36,.03,.175,0,1.3,.086,d,.8,{r:.01});p(.09,.03,.03,0,1.4,.07,d,.8);[-1,1].forEach(function(s){p(.05,.15,.1,s*.19,1.07,.08,d,.8,{r:.016})});p(.2,.012,.01,0,1.12,.222,co.lisere(c),.5,{r:.003});p(.05,.05,.01,0,1.225,.172,co.lisere(c),.5)}
    else if(k==='cape')X.cape(X.acc);
    else if(k==='ailes'||k==='ailesor'){[-1,1].forEach(function(s){aile(X,s,k==='ailes'?X.M(0xfbf9f4,.7):X.M(0xf2bf2c,.35,.3),k==='ailes'?1:1.12)})}
    else if(k==='bouclier'){p(.44,.44,.045,0,1.16,.05,0xc9ccd4,.25,{r:.03},.75);p(.38,.38,.05,0,1.16,.056,c,.45,{r:.02});p(.06,.38,.055,0,1.16,.058,ton(c,.55),.5);p(.38,.06,.055,0,1.16,.058,ton(c,.55),.5);p(.12,.12,.08,0,1.16,.062,0xc9ccd4,.25,{r:.03},.75)}
    else if(k==='guitare'){q=inc(.62,1.12);q(.28,.22,.07,0,-.13,.05,c,.3,{r:.035});q(.2,.16,.068,0,.03,.05,c,.3,{r:.03});q(.085,.085,.02,0,-.04,.085,0x140e0a,.6,{r:.02});q(.045,.48,.03,0,.34,.07,0x4a2c18,.5,{r:.008});q(.075,.11,.03,0,.62,.066,0x4a2c18,.5,{r:.01});[-1,1].forEach(function(s){q(.03,.016,.02,s*.05,.59,.066,0xc9ccd4,.3);q(.03,.016,.02,s*.05,.64,.066,0xc9ccd4,.3)});q(.1,.025,.02,0,-.17,.088,0x4a2c18,.5,{r:.006});sangle(add,0x2a241e,ep)}
    else if(k==='skate'){q=inc(.5,1.15);q(.19,.62,.022,0,0,.05,c,.5,{r:.01});q(.19,.09,.022,0,.345,.064,c,.5,{r:.01,rx:-.4});q(.19,.09,.022,0,-.345,.064,c,.5,{r:.01,rx:.4});q(.05,.5,.006,0,0,.063,ton(c,.6),.6,{r:.002});[-1,1].forEach(function(e){q(.13,.024,.024,0,e*.22,.083,0xb8bcc4,.3,null,.6);[-1,1].forEach(function(s){q(.035,.055,.055,s*.082,e*.22,.092,0xf6e27a,.5,{r:.016})})});sangle(add,0x2a241e,ep)}
    else if(k==='jetpack'){bretelles(add,0x2a241e,ep);[-1,1].forEach(function(s){p(.15,.34,.15,s*.1,1.19,.09,0xe6e8ec,.28,{r:.035},.4);p(.11,.06,.11,s*.1,1.385,.09,0xe0301c,.35,{r:.025,k:[.6,1]});p(.155,.03,.155,s*.1,1.09,.09,0xe0301c,.35,{r:.008});p(.1,.06,.1,s*.1,.995,.09,0x33302f,.5,{r:.012,k:[.75,1]},.3);
        var W=X.T,f=X.os(X.g,0,0,0);X.g.remove(f);X.tb.add(f);f.position.set(s*.1,.96-N.ty,z+.09);X.m(new W.BoxGeometry(.075,.12,.075),X.lueur(0xffb02a,1.4),0,-.06,0,f);X.m(new W.BoxGeometry(.045,.19,.045),X.lueur(0xfff2b0,1.8),0,-.08,0,f);X.anims.push(function(t){f.scale.set(1,1+sn(t*31+s)*.25,1)})});p(.06,.2,.06,0,1.18,.08,0x33302f,.5,null,.3)}
    else if(k==='katana'){q=inc(-.75,1.17);q(.05,.62,.03,0,-.11,.04,c,.25,{r:.01});q(.056,.03,.036,0,-.42,.04,0xe2ae2a,.25,{r:.008},.7);q(.056,.02,.036,0,-.1,.04,0xe2ae2a,.25,{r:.006},.7);q(.1,.02,.08,0,.21,.04,0xe2ae2a,.25,{r:.007},.7);q(.045,.22,.034,0,.33,.04,0x2a241e,.9,{r:.01});[.27,.33,.39].forEach(function(y){q(.05,.016,.038,0,y,.04,0xf1ece2,.8,{r:.004,rz:.5})});sangle(add,ton(c,.6),ep)}};
  /* ailes : trois rangées de plumes en blocs, sur un os qui bat doucement */
  function aile(X,s,mat,k){var T=X.T,w=X.os(X.g,0,0,0);X.g.remove(w);X.tb.add(w);w.position.set(s*.07,1.3-N.ty,.17);w.scale.setScalar(k);
    [[.1,.12,.2],[.22,.17,.3],[.34,.19,.42],[.45,.16,.5],[.54,.08,.42]].forEach(function(f,i){X.m(new T.BoxGeometry(.115,.11,.05),mat,s*f[0],f[1],0,w);var a=X.m(new T.BoxGeometry(.1,f[2],.032),mat,s*(f[0]+.02),f[1]-.04-f[2]/2,.006*i,w);a.rotation.z=s*.1*i*.5;if(i<4)X.m(new T.BoxGeometry(.085,f[2]*.55,.045),mat,s*f[0],f[1]-.03-f[2]*.28,-.012,w)});
    w.rotation.y=-s*.35;X.anims.push(function(t){w.rotation.y=-s*(.35+sn(t*2.1)*.16);w.rotation.z=s*sn(t*2.1)*.05})}
  /* cape : un drapé qui ondule */
  C.cape=function(X,ep){return function(mat){var T=X.T,ge=new T.PlaneGeometry(1,1,10,10),p=ge.attributes.position,b0=[],i;for(i=0;i<p.count;i++)b0.push(p.getX(i)*2,.5-p.getY(i));
    function pose(t){for(i=0;i<p.count;i++){var u=b0[i*2],v=b0[i*2+1];p.setXYZ(i,u*(.215+v*.1),1.43-N.ty-v*1.08,.15+ep+v*v*.17+sn(u*8)*.022*v+sn(t*1.9-v*3.2+u*1.3)*.045*v*v)}p.needsUpdate=true}
    pose(0);ge.computeVertexNormals();var c=mat.clone();c.side=2;var o=X.m(ge,c,0,0,0,X.tb);o.userData.seul=true;X.anims.push(function(t){pose(t);ge.computeVertexNormals()});
    X.add(bloc(0,.46,.045,.06,0,1.44,.13+ep,{r:.016}),mat.color,.8);[-1,1].forEach(function(s){X.add(bloc(0,.05,.05,.03,s*.17,1.42,-.14-ep,{r:.012}),0xe2ae2a,.25,.7);X.add(bloc(0,.05,.025,.3+ep*2,s*.19,1.447,0,{r:.008}),mat.color,.8)})}};
  return C;
})();

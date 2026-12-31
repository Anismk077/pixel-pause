/* Pixel Pause — le corps du perso (v10, refait de zéro). Tout est sculpté avec sculpte.js : une seule peau lisse qui se plie aux
   articulations (os + peau), au lieu d'un mannequin en morceaux. Un perso = 2 ou 3 objets à dessiner au lieu de 50.
   Proportions de héros de jeu : grosse tête, grandes mains, grosses baskets, visage peint.
   Repères (pose de sculpture, pieds à y = 0, il regarde vers −z) : genoux .41, hanches .78, buste .84, épaules 1.33, centre de la tête 1.73.
   Les os gardent les mêmes noms qu'avant (legs, knees, arms, elbows, hands, torso, head, root) : les jeux les bougent pareil. */
window.PPCorps=(function(){
  'use strict';
  var S=window.PPS,PI=Math.PI,C={},ma=Math.max,mi=Math.min,ab=Math.abs;
  var D=C.D={hx:.101,hy:.78,ky:.41,ty:.84,sx:.19,sy:1.31,th:.95,l1:.235,l2:.225,head:1.395,hc:.29};
  var sT=Math.sin(D.th),cT=Math.cos(D.th),EX=D.sx+sT*D.l1,EY=D.sy-cT*D.l1,WX=EX+sT*D.l2,WY=EY-cT*D.l2;
  function sst(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
  function bras(t){return [D.sx+sT*t,D.sy-cT*t,0]}/* point du bras gauche ou droit (x > 0) à la distance t de l'épaule */
  var u=S.u,moins=S.moins,et=S.et,boule=S.boule,boudin=S.boudin,bloc=S.bloc,anneau=S.anneau,plan=S.plan,mir=S.miroir,plat=S.plat,meche=S.meche;

  /* ================= poids : quel os tire quel point ================= */
  /* os : 0 buste, 1-2 bras, 3-4 avant-bras, 5-6 cuisses, 7-8 tibias, 9 tête, 10-11 mains */
  var PO={
    haut:function(x,y,z,o){var s2,r=x<0?1:2,X=ab(x)-D.sx,Y=y-D.sy,t=X*sT-Y*cT,p=ab(X*cT+Y*sT),w=sst(-.05,.075,t)*(1-sst(.1,.17,p))*sst(.1,.19,ab(x)),e=sst(-.05,.05,t-D.l1)*w;var b=w<.05?1-sst(D.hy-.1,D.hy+.05,y):0;/* pans du haut sur les cuisses */if(b>0){b*=.6;s2=sst(-.09,.09,x);o.push(0,1-b,5,b*(1-s2),6,b*s2,0,0)}else o.push(0,1-w,r,w-e,r+2,e,0,0)},
    bas:function(x,y,z,o){var w=1-sst(D.hy-.1,D.hy+.035,y),s=sst(-.035,.035,x),k=1-sst(D.ky-.055,D.ky+.055,y),L=w*(1-s),R=w*s;if(k>0)o.push(L>R?5:6,ma(L,R)*(1-k),L>R?7:8,ma(L,R)*k,L>R?6:5,mi(L,R),0,1-w);else o.push(0,1-w,5,L,6,R,0,0)},
    jupe:function(x,y,z,o){var w=(1-sst(D.hy-.2,D.hy+.03,y))*.72,s=sst(-.12,.12,x);o.push(0,1-w,5,w*(1-s),6,w*s,0,0)},
    cou:function(x,y,z,o){var w=sst(D.head-.05,D.head+.05,y);o.push(0,1-w,9,w,0,0,0,0)}};
  PO.tronc=function(x,y,z,o){PO.haut(mi(.1,ma(-.1,x)),y,z,o)};
  function fixe(b){return function(x,y,z,o){o.push(b,1,0,0,0,0,0,0)}}

  /* ================= PROPORTIONS =================
     Tout est sculpté dans le repère D (grosse tête, facile à modeler), puis chaque articulation est remise à l'échelle dans le repère N,
     celui du jeu : petite tête, jambes et bras longs. On peut donc changer N sans refaire perso-pieces-*.bin. */
  var N=C.N={hx:.108,hy:.935,ky:.485,ty:.995,sx:.198,sy:1.46,th:D.th,l1:.285,l2:.262,head:1.55,kt:.68,kx:.6,kz:.645,km:.92,kp:.9,kb:1.04};N.hc=D.hc*N.kt;
  function diag(cx,cy,cz,X,Y,Z,kx,ky,kz){/* autour de (cx,cy,cz), posé en (X,Y,Z) */return [kx,0,0,0,ky,0,0,0,kz,X-kx*cx,Y-ky*cy,Z-kz*cz]}
  var OSN=[];(function(){OSN[0]=diag(0,D.ty,0,0,N.ty,0,N.kb,1,1);
    [-1,1].forEach(function(s,i){var dx=s*sT,dy=-cT;function axe(cx,cy,X,Y,k){var w=.93,e=k-w,a=w+e*dx*dx,b=e*dx*dy,d=w+e*dy*dy;/* colonnes */return [a,b,0,b,d,0,0,0,w,X-a*cx-b*cy,Y-b*cx-d*cy,0]}
      var sx=s*D.sx,X=s*N.sx,ex=sx+dx*D.l1,ey=D.sy+dy*D.l1,EX=X+dx*N.l1,EY=N.sy+dy*N.l1;
      OSN[1+i]=axe(sx,D.sy,X,N.sy,N.l1/D.l1);OSN[3+i]=axe(ex,ey,EX,EY,N.l2/D.l2);
      OSN[10+i]=diag(ex+dx*D.l2,ey+dy*D.l2,0,EX+dx*N.l2,EY+dy*N.l2,0,N.km,N.km,N.km);
      OSN[5+i]=diag(s*D.hx,D.hy,0,s*N.hx,N.hy,0,.93,(N.hy-N.ky)/(D.hy-D.ky),.95);OSN[7+i]=diag(s*D.hx,D.ky,0,s*N.hx,N.ky,0,.9,N.ky/D.ky,.92)});
    OSN[9]=diag(0,D.head,0,0,N.head,0,N.kx,N.kt,N.kz)})();
  var PIED=[-1,1].map(function(s){return diag(s*D.hx,0,0,s*N.hx,0,0,N.kp,N.kp,N.kp)});
  function recale(m,pied){var O=m.p,P=new Float32Array(O.length),Q=m.n,R=new Float32Array(O.length),W=m.w,n=O.length/3,i,j,k,M=[];
    for(i=0;i<n;i++){for(k=0;k<12;k++)M[k]=0;if(pied)for(k=0;k<12;k++)M[k]=PIED[pied-1][k];else for(j=0;j<4;j++){var w=W[i*8+j*2+1];if(!w)continue;var A=OSN[W[i*8+j*2]];for(k=0;k<12;k++)M[k]+=w*A[k]}
      var a=i*3,x=O[a],y=O[a+1],z=O[a+2];P[a]=M[0]*x+M[3]*y+M[6]*z+M[9];P[a+1]=M[1]*x+M[4]*y+M[7]*z+M[10];P[a+2]=M[2]*x+M[5]*y+M[8]*z+M[11];
      /* normale : cofacteurs */x=Q[a];y=Q[a+1];z=Q[a+2];var X=(M[4]*M[8]-M[7]*M[5])*x+(M[6]*M[5]-M[3]*M[8])*y+(M[3]*M[7]-M[6]*M[4])*z,Y=(M[7]*M[2]-M[1]*M[8])*x+(M[0]*M[8]-M[6]*M[2])*y+(M[6]*M[1]-M[0]*M[7])*z,Z=(M[1]*M[5]-M[4]*M[2])*x+(M[3]*M[2]-M[0]*M[5])*y+(M[0]*M[4]-M[3]*M[1])*z,l=1/(Math.sqrt(X*X+Y*Y+Z*Z)||1);
      R[a]=X*l;R[a+1]=Y*l;R[a+2]=Z*l}
    m.o=O;m.p=P;m.n=R}

  /* ombres douces peintes dans les creux (sous le menton, entre les jambes, sous le pull) */
  var occ=[boule(0,1.72,0,.25,.24,.24),plat(boudin([0,.92,0],[0,1.26,0],.17,.17),0,.8),boudin([-D.hx,.75,0],[-D.hx,.1,0],.075,.06),boudin([D.hx,.75,0],[D.hx,.1,0],.075,.06)];
  function ombre(p,n,sans){var a=1,i;[.05,.11].forEach(function(h){var d=9;for(i=0;i<4;i++){if(i===sans)continue;d=mi(d,occ[i](p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h))}a-=ma(0,1-ma(0,d)/h)*.24});return a}

  /* ================= pièces (gardées en mémoire, par finesse) ================= */
  var cache={},PAS={h:[.0125,.0105,.0085],n:[.0275,.0225,.0175],l:[.035,.029,.0225]};
  /* d : {ops, box, w (poids), g (0 gros, 1 moyen, 2 fin), sans (occulteur ignoré), uv, tr (matrice locale → pose), lum(x,y,z,n) (teinte)} */
  /* les pièces sont sculptées d'avance, très finement, puis simplifiées par outils/perso/pieces.js → perso-pieces.bin ;
     tant que le fichier n'est pas arrivé (ou s'il manque une pièce), elles sont sculptées ici, plus grossièrement */
  var stock={m:{},l:{}};
  function lis(cle,L){var R=stock[L][cle];if(!R)return null;var D=R.d,o=R.o,nv=R.nv,ni=R.ni,b=R.b,P=new Float32Array(nv*3),N=new Float32Array(nv*3),A=new Float32Array(nv),I=new Uint32Array(ni),i,k,v=0;
    for(k=0;k<3;k++){v=0;for(i=0;i<nv;i++){v=(v+(D[o]|D[o+nv]<<8))&65535;P[i*3+k]=b[k]+v*.00005;o++}o+=nv}
    for(i=0;i<nv;i++){var x=(D[o+i]-128)/127,y=(D[o+nv+i]-128)/127,z=1-ab(x)-ab(y);if(z<0){var t=x;x=(1-ab(y))*(t<0?-1:1);y=(1-ab(t))*(y<0?-1:1)}var l=1/Math.sqrt(x*x+y*y+z*z);N[i*3]=x*l;N[i*3+1]=y*l;N[i*3+2]=z*l;A[i]=D[o+nv*2+i]/200}o+=nv*3;
    var h=0;for(i=0;i<ni;i++){var c=D[o++];if(c>127)c=c&127|D[o++]<<7;I[i]=h-c;if(!c)h++}
    return {p:P,n:N,i:I,a:A}}
  C.charge=function(buf){var D=new Uint8Array(buf),n=D[0]|D[1]<<8|D[2]<<16,t=JSON.parse(new TextDecoder().decode(D.subarray(4,4+n))),o=4+n;t.p.forEach(function(e){stock[t.l][e[0]]={d:D,o:o+e[4],nv:e[1],ni:e[2],b:e[3]}});C.pret=true;cache={}};
  C.PAS=PAS;C.vide=function(){cache={};stock={m:{},l:{}}};
  /* m : les pièces fines (ordinateur, boutique) ; l : les légères (téléphone) */
  function apporte(L){return fetch('/perso-pieces-'+L+'.bin?v='+C.V).then(function(r){if(!r.ok)throw 0;return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}).then(C.charge).catch(function(){})}
  C.V=2;C.apporte=function(leger){if(typeof fetch==='undefined'||typeof DecompressionStream==='undefined')return C.attend=Promise.resolve();if(C.attend)return C.attend;var p=apporte(leger?'l':'m').then(function(){if(leger)setTimeout(function(){apporte('m')},4000)});/* réseau très lent : au bout de 6 s on sculpte sur place */return C.attend=Promise.race([p,new Promise(function(ok){setTimeout(ok,6000)})])};
  /* matière de chaque pièce, pour le dessin du tissu (perso.js, matCorps) : 1 jersey, 2 maille côtelée, 3 coton tissé, 4 jean, 5 cuir, 6 toile technique,
     7 sergé, 8 laine, 9 cheveux, 10 semelle, 11 peau ; +20 = haut du corps (coutures d'épaule et de côté), +40 = pantalon (poches, braguette, coutures) */
  var MT=[[/^tete|^main|^cou$|^bras|^pjnues/,11],[/^chev|^barbe|^tempes/,9],[/^bas(jean|berm|short)/,44],[/^bas(cargo|large)/,47],[/^bas/,41],[/^pj(ourl)?.*(jean|berm)/,4],[/^pjchau/,2],[/^jupe/,7],[/^haut(vj|vjc)/,24],[/^(po|col).*vj/,4],[/^haut(cuir)/,25],[/^col(rev|.*cuir)/,5],[/^haut(doud|gil|vent|bomb)/,26],[/^haut(ted|blaz)/,28],
    [/^haut(chem|kimo|sous|ouv)/,23],[/^haut(sweat|long|roule)/,22],[/^haut/,21],[/^(ab|po|bo)/,2],[/^col(capuche|kangou|roule|rond)/,2],[/^col/,3],[/^ch.*s-?1$/,10],[/^ch.*[fml]-?1$/,0],[/^ch/,5],[/^t?bon/,2],[/^t/,7]];
  function matiere(cle){for(var i=0;i<MT.length;i++)if(MT[i][0].test(cle))return MT[i][1];return 0}
  function piece(q,cle,fait){var k=q+cle;if(cache[k])return cache[k];var d=fait(),i,m=q==='l'?lis(cle,'l')||lis(cle,'m'):lis(cle,'m')||lis(cle,'l'),n,W=[];
    if(m){for(i=0;i<m.p.length;i+=3)d.w(m.p[i],m.p[i+1],m.p[i+2],W);m.w=W}
    else{m=S.maille(d.ops,d.box,PAS[q][d.g||0]*(q==='h'?d.f||1:ma(.72,d.f||1)));var P=m.p,N=m.n,A=new Float32Array(P.length/3),e=d.tr;n=P.length/3;
    for(i=0;i<n;i++){var x=P[i*3],y=P[i*3+1],z=P[i*3+2],a=N[i*3],b=N[i*3+1],c=N[i*3+2],lu=d.lum?d.lum(x,y,z,a,b,c):1;
      if(e){P[i*3]=e[0]*x+e[4]*y+e[8]*z+e[12];P[i*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[i*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];N[i*3]=e[0]*a+e[4]*b+e[8]*c;N[i*3+1]=e[1]*a+e[5]*b+e[9]*c;N[i*3+2]=e[2]*a+e[6]*b+e[10]*c}
      d.w(P[i*3],P[i*3+1],P[i*3+2],W);A[i]=lu*(d.net?1:ombre([P[i*3],P[i*3+1],P[i*3+2]],[N[i*3],N[i*3+1],N[i*3+2]],d.sans))}
    m.w=W;m.a=A;if(C.trace)C.trace(cle,m,d)}
    if(d.uv){d.uv(m);couture(m)}if(C.brut)m.o=m.p;else recale(m,d.pied);m.et=matiere(cle);return cache[k]=m}
  /* la couture du tissu, dans le dos : un triangle à cheval sur les deux bords du dessin l'étirerait en entier */
  function couture(m){var U=m.uv,I=m.i,n=m.p.length/3,av=[],V={},i,j;for(i=0;i<I.length;i+=3){var a=U[I[i]*2],b=U[I[i+1]*2],c=U[I[i+2]*2];if(ma(a,b,c)-mi(a,b,c)<.6||mi(a,b,c)>.3||ma(ab(m.p[I[i]*3]),ab(m.p[I[i+1]*3]))>.19)continue;
      for(j=0;j<3;j++){var k=I[i+j];if(U[k*2]>.5)continue;if(V[k]==null){V[k]=n+av.length;av.push(k)}I[i+j]=V[k]}}
    if(!av.length)return;function plus(T,s,f){var R=new Float32Array(T.length+av.length*s);R.set(T);av.forEach(function(k,q){for(var t=0;t<s;t++)R[T.length+q*s+t]=T[k*s+t]+(f&&!t?f:0)});return R}
    m.p=plus(m.p,3);m.n=plus(m.n,3);m.uv=plus(U,2,1);m.a=plus(m.a,1);av.forEach(function(k){for(var t=0;t<8;t++)m.w.push(m.w[k*8+t])})}

  /* ================= TÊTE (repère : centre du crâne) ================= */
  var FT={rond:[1,1,1],ovale:[.95,1.05,.8],carre:[1.02,.98,1.35],long:[.92,1.1,.95],coeur:[1.05,1,.62],large:[1.08,.96,1.12]};
  function crane(h){var f=FT[h]||FT.rond,X=f[0],Y=f[1],J=f[2];return [u(boule(0,.035,.015,.262*X,.25*Y,.262)),u(boule(0,-.055*Y,-.035,.226*X,.18*Y,.212),.09),u(boule(0,-.19*Y,-.115,.078*J,.066,.1),.09),u(mir(boule(.125*X,-.085*Y,-.13,.085,.06,.085)),.07),u(mir(boule(.09,.072*Y,-.212,.07,.022,.035)),.045),moins(mir(boule(.094,-.006,-.292*1,.05,.04,.045)),.05),u(boule(0,-.137*Y,-.2,.05,.03,.04),.04),u(boule(0,-.2*Y,-.185,.036,.026,.03),.035)]}
  function nez(k){return k==='pointu'?[u(S.meche([[0,.0,-.236,.012],[0,-.045,-.272,.02],[0,-.07,-.276,.019]]),.03)]:k==='large'?[u(boule(0,-.058,-.252,.045,.026,.03),.03)]:k==='rond'?[u(boule(0,-.055,-.262,.034,.031,.032),.022)]:
    k==='retrousse'?[u(S.meche([[0,-.015,-.24,.012],[0,-.05,-.268,.021]]),.028)]:[u(S.meche([[0,.02,-.236,.011],[0,-.035,-.26,.014],[0,-.058,-.27,.019]]),.03),u(mir(boule(.02,-.062,-.25,.014,.012,.016)),.014)]}
  C.tete=function(q,h,n){return piece(q,'tete'+h+n,function(){var X=(FT[h]||FT.rond)[0]*.262;return {ops:crane(h).concat(nez(n),[u(mir(S.tourne(boule(0,0,0,.024,.062,.046),X-.002,-.035,.03,0,-.35,-.12)),.018),moins(mir(S.tourne(boule(0,0,0,.016,.036,.026),X+.018,-.033,.02,0,-.35,-.12)),.014)]),
    box:[-.36,-.29,-.33,.36,.32,.32],g:1,sans:0,w:fixe(9),tr:[1,0,0,0,0,1,0,0,0,0,1,0,0,D.head+D.hc,0,1]}})};
  C.cou=function(q){return piece(q,'cou',function(){return {ops:[u(boudin([0,1.3,.01],[0,1.58,.005],.078,.07)),u(plat(boudin([-.09,1.3,.0],[.09,1.3,.0],.07,.07),0,.8),.06)],box:[-.2,1.2,-.12,.2,1.62,.12],g:1,sans:1,w:PO.cou}})};

  /* ================= BUSTE ================= */
  /* c : forme du haut. e épaisseur, bas (y du bas), m manches (0 aucune, .5 courtes, 1 longues), r rayons de manche, bl blousant, enc encolure */
  function tronc(e,bl){return [u(plat(boudin([0,.9,.004],[0,1.19,-.004],.15+e+bl*.6,.176+e),0,.82)),u(plat(boudin([0,.79,.006],[0,.88,.004],.173+e+bl*.5,.159+e+bl*.5),0,.87),.03),u(plat(boudin([-.112,1.268,.008],[.112,1.268,.008],.078+e,.078+e),0,.95),.09),u(plat(boudin([0,1.3,.008],[0,1.385,.008],.1+e*.6,.072+e*.5),0,.95),.09)].concat(bl?[u(plat(boule(0,.93,0,.2+e+bl,.075,.2+e+bl),0,.82),.07)]:[])}
  function manche(r0,r1,r2,fin,plis,evase){var a=bras(-.01),b=bras(D.l1),c=bras(D.l1+D.l2-(evase||0)),f1=boudin(a,b,r0,r1),f2=boudin(b,c,r1,r2);
    return function(x,y,z){x=ab(x);var d,t=(x-D.sx)*sT-(y-D.sy)*cT;d=f1(x,y,z);var e=f2(x,y,z),h=ma(.05-ab(d-e),0)/.05;d=mi(d,e)-h*h*.05/4;
      if(plis){var w=sst(.13,.2,t)*(1-sst(.29,.36,t)),q=sst(.31,.4,t),c0=(x-D.sx)*cT+(y-D.sy)*sT,s1=.5+.5*mi(1,ma(-1,(-z*.8-c0*.7)*16)),s2=.5+.5*mi(1,ma(-1,(z*.9+c0*.3)*15));d-=plis*(w*Math.sin(t*66+z*30+c0*18)*(.25+s1*.9)+q*(Math.sin(t*92-z*34)*(.35+.65*s2)+.5*Math.sin(t*61+z*40+1)*(1-s2)))}
      return fin?ma(d,t-fin):d}}
  C.haut=function(q,cle,p){return piece(q,'haut'+cle,function(){var e=p.e||0,o=tronc(e,p.bl||0);
    if(p.m){var L=D.l1+D.l2;o.push(u(manche(p.r[0],p.r[1],p.r[2],p.m<1?p.m*L:0,p.plis==null?.0065:p.plis,p.ev||0),.05))}
    if(p.puff){var N=p.puff,f0=S.champ(o);o=[u(function(x,y,z){var d=f0(x,y,z);if(d>.09)return d-.012;var t=(ab(x)-D.sx)*sT-(y-D.sy)*cT,wa=sst(.02,.1,t)*sst(.17,.23,ab(x)),v=ab(Math.sin(y*N)),v2=ab(Math.sin(t*N*1.15));return d-.021*(Math.sqrt(v)*(1-wa)+Math.sqrt(v2)*wa)})]}
    /* le tissu tombe : plis tirés depuis l'aisselle, et un peu de mou au-dessus de la taille */
    if(!p.puff&&!p.sous&&p.drap!==0){var fd=S.champ(o),dr=p.drap||.0042;o=[u(function(x,y,z){var d=fd(x,y,z);if(d>.05||y>1.24)return d;var X=ab(x),c=sst(.05,.13,X)*(1-sst(.19,.24,X)),h=sst(.8,.86,y)*(1-sst(1.0,1.1,y));
      return d-dr*(h*Math.sin(y*74+X*26+(z<0?0:1.7))*(.35+.65*c)+(1-sst(.98,1.06,y)+0)*0+sst(.98,1.08,y)*(1-sst(1.16,1.24,y))*c*Math.sin((y*.72+X)*78+(z<0?0:2)))})]}
    o.push(et(plan(0,-1,0,-(p.bas||.83)),.018));
    if(!p.m)o.push(moins(mir(boule(.225,1.33,0,.07,.13,.16)),.015));
    if(p.sous)o.push(et(function(x){return ab(x)-.125},.02));/* sous une veste : seul le devant se voit */
    if(p.enc)o.push(moins(boule(0,1.43,-.03,p.enc,p.enc*1.15,p.enc*1.05),.012));
    if(p.v)o.push(moins(function(x,y,z){return ma(ab(x)-(y-p.v)*.42,z+.01)*.85},.008));
    if(p.ouvert)o.push(moins(function(x,y,z){var w=p.ouvert*(.55+.75*sst(.85,1.32,y));return ma(ab(x)-w,z+.02)},.016));
    return {ops:o,box:[-.75,.68,-.32,.75,1.5,.32],g:0,sans:1,w:p.m||p.sous?PO.haut:PO.tronc,uv:p.uv?function(m){uvHaut(m,p.uv,p.bas||.83)}:null}})};
  /* dessin du tissu : autour du buste, et le long des manches (uni si le motif n'est que sur la poitrine) */
  function uvHaut(m,mode,bas){var P=m.p,n=P.length/3,U=new Float32Array(n*2),i;for(i=0;i<n;i++){var x=P[i*3],y=P[i*3+1],z=P[i*3+2],X=ab(x)-D.sx,Y=y-D.sy,t=X*sT-Y*cT,pr=ab(X*cT+Y*sT),br=t>.03&&pr<.15&&ab(x)>.19;
      if(br){if(mode===1){U[i*2]=.03;U[i*2+1]=.95}else{var an=Math.atan2(z,X*cT+Y*sT);U[i*2]=.25+an/(2*PI)*.5+(x>0?.0:.5);U[i*2+1]=1-t*1.7}}
      else{U[i*2]=.5-Math.atan2(x,-z)/(2*PI);U[i*2+1]=(y-bas+.01)/(1.42-bas)}}m.uv=U}

  function anneauBuste(q,cle,y,R,r,h,sz,plis){return piece(q,'ab'+cle,function(){var f=anneau(0,y,0,R,r,sz||.82,0,h);return {ops:[u(plis?function(x,Y,z){return f(x,Y,z)-.0028*Math.sin(Math.atan2(x,z)*plis)}:f)],box:[-R-.06,y-h-.05,-R-.06,R+.06,y+h+.05,R+.06],g:1,sans:1,w:PO.haut}})}
  function col(q,cle,f,box,g,fin){return piece(q,'col'+cle,function(){return {f:fin||1,ops:f(),box:box||[-.24,1.2,-.24,.24,1.56,.26],g:g==null?1:g,sans:1,w:PO.haut}})}
  function poignet(q,cle,t,R,r,h){var P=piece(q,'po'+cle,function(){var a=bras(t);return {ops:[u(mir(S.tourne(anneau(0,0,0,R,r,1,0,h),a[0],a[1],0,0,0,D.th)))],box:[-.75,.85,-.17,.75,1.4,.17],g:1,sans:1,w:PO.haut}});P.pg=1;return P}
  C.brasNus=function(q){return piece(q,'bras',function(){var L=D.l1+D.l2;return {ops:[u(mir(boudin(bras(0),bras(D.l1),.066,.052))),u(mir(boudin(bras(D.l1),bras(L),.053,.041)),.02),u(mir(boule(bras(D.l1+.06)[0],bras(D.l1+.06)[1],0,.056,.056,.053)),.05)],box:[-.72,.95,-.12,.72,1.45,.12],g:0,sans:1,w:PO.haut}})};

  /* ================= MAINS (repère : poignet, bras vers le bas) ================= */
  C.main=function(q,s){return piece(q,'main'+s,function(){var o=[u(boudin([0,.03,0],[0,-.03,0],.034,.04)),u(bloc(0,-.055,-.002,.027,.046,.047,.024),.03)],f;
    for(f=0;f<4;f++){var z=-.0345+f*.0235,l=[.05,.058,.054,.042][f];o.push(u(meche([[s*.002,-.085,z,.0165],[-s*.004,-.085-l*.55,z*1.05,.0162],[-s*.018,-.085-l,z*1.02,.0135]]),.009))}
    o.push(u(meche([[-s*.006,-.03,-.036,.02],[-s*.02,-.062,-.066,.0185],[-s*.026,-.092,-.07,.015]]),.018));
    var r=s*D.th,c=Math.cos(r),n=Math.sin(r);return {ops:o,box:[-.075,-.17,-.11,.075,.07,.075],g:2,net:1,w:fixe(s<0?10:11),lum:function(x,y){return 1-.1*sst(-.1,-.15,y)},tr:[c*1.16,n*1.16,0,0,-n*1.16,c*1.16,0,0,0,0,1.16,0,s*WX,WY,0,1]}})};

  /* ================= JAMBES ================= */
  function jambe(p){var a=[D.hx-.022,.79,.004],b=[D.hx,D.ky,-.006],c=[D.hx+.004,.09,.006],f1=boudin(a,b,p.r[0]*.92,p.r[1]),f2=boudin(b,c,p.r[1],p.r[2]);
    return function(x,y,z){x=ab(x);var d=f1(x,y,z),e=f2(x,y,z),h=ma(.06-ab(d-e),0)/.06;d=mi(d,e)-h*h*.06/4;var P=p.plis;
      if(P){var g=sst(.5,.44,y)*sst(.33,.39,y),k=sst(.24,.13,y),o=sst(.6,.7,y);var X=x-D.hx,av=.5+.5*mi(1,ma(-1,(-z*.7-X*.8)*15)),ar=1-av;d-=P*(g*Math.sin(y*84+z*30+X*20)*(.15+.8*ar)+k*(Math.sin(y*104-X*34+z*24)*(.3+.8*av)+.7*Math.sin(y*76+X*40-z*20+2)*ar)+o*Math.sin(y*58+X*64)*.45)}return d}}
  C.bas=function(q,cle,p){return piece(q,'bas'+cle,function(){var o=[u(jambe(p)),u(plat(boudin([0,.8,0],[0,.865,0],.15,.142),0,.84),.05),u(plat(boule(0,.77,.012,.154,.07,.152),0,.88),.05)];
      o.push(et(plan(0,-1,0,-p.fin),.012));if(p.poche)o.push(u(mir(S.tourne(bloc(0,0,0,.022,.062,.052,.014),.198,.56,.0,0,0,.02)),.006),u(mir(S.tourne(bloc(0,0,0,.027,.014,.055,.009),.198,.612,.0,0,0,.02)),.003));
      return {ops:o,box:[-.27,p.fin-.03,-.24,.27,1.04,.24],g:0,sans:-1,w:PO.bas}})};
  function parJambe(q,cle,f,box,g){return piece(q,'pj'+cle,function(){return {ops:f(),box:box,g:g==null?1:g,w:PO.bas,sans:-1}})}
  C.jambesNues=function(q){return parJambe(q,'nues',function(){return [u(mir(boudin([D.hx,.7,0],[D.hx,D.ky,-.004],.077,.058))),u(mir(boudin([D.hx,D.ky,-.004],[D.hx+.003,.1,.008],.058,.044)),.03),u(mir(boule(D.hx,.3,.02,.053,.09,.052)),.05)]},[-.22,.05,-.14,.22,.82,.14])};

  /* ================= CHAUSSURES (repère : sol, sous la cheville) ================= */
  function pied(s){var r=-s*.16,c=Math.cos(r),n=Math.sin(r);var e=1.16;return [c*e,0,-n*e,0,0,e,0,0,n*e,0,c*e,0,s*(D.hx+.006),0,.0,1]}
  function chausse(q,cle,f,box,fin){return [-1,1].map(function(s){return piece(q,'ch'+cle+s,function(){return {ops:f(s),box:box||[-.1,-.01,-.24,.1,.24,.13],g:2,pied:s<0?1:2,f:fin||1.05,net:1,w:fixe(s<0?7:8),tr:pied(s),lum:function(x,y,z,a,b){return b<-.6?.6:1}}})})}
  /* contour de la semelle vu de dessus */
  function patin(y0,y1,m,r){var a=boudin([0,0,.045],[-.004,0,-.115],.056+m,.07+m),cy=(y0+y1)/2,h=(y1-y0)/2-r;return function(x,y,z){var d=a(x,0,z)+r,e=ab(y-cy)-h,p=ma(d,0),o=ma(e,0);return Math.sqrt(p*p+o*o)+mi(ma(d,e),0)-r}}
  function dessus(h,t){return [u(boule(0,.055,-.098,.064,.056,.088)),u(boule(0,.075,.04,.056,.075,.062),.03),u(boudin([0,.13,.024],[0,.1,-.01],.05,.05),.045),et(plan(0,1,0,h),.012)].concat(t||[])}
  var lacets=function(){var o=[],i;for(i=0;i<4;i++){var y=.133-i*.0095,z=-.052-i*.024;o.push(u(boudin([-.028,y-.0085,z+.004],[.028,y-.0085,z-.004],.0072,.0072)))}return o};
  /* la marque du site : deux barres « pause » cousues sur le côté */
  function surPied(ep,f,plus){var t=S.champ(dessus(.128,plus));return function(x,y,z){return ma(t(x,y,z)-ep,f(ab(x),y,z))}}
  var pause=function(){return [u(surPied(.0045,function(x,y,z){var q=z+.028+(y-.075)*.35;return ma(ma(ab(ab(q)-.0125)-.0068,ab(y-.077)-.021),.03-x)}))]};
  C.chaussures=function(q,sh,add,co){var c1=co.shoe,c2=co.shoe2,B=[-.1,-.01,-.24,.1,.24,.13];
    function p(cle,f,c,r,b,fin){chausse(q,sh+cle,f,b||B,fin).forEach(function(g){add(g,c,r,0,c===c2?co.glow:0)})}
    if(sh==='sandales'){p('s',function(){return [u(patin(0,.034,.0,.01))]},c1,.8);p('p',function(){var o=[u(boule(0,.05,-.07,.052,.034,.075)),u(boudin([0,.13,.012],[0,.06,.03],.042,.05),.05)],i;for(i=0;i<5;i++)o.push(u(boule(-.04+i*.02,.047,-.15+ab(i-1.6)*.008,.0125,.013,.02),.008));return o},co.skin,.6);
      p('b',function(){return [u(S.tourne(anneau(0,0,0,.056,.011,1,0,.014),0,.045,-.085,PI/2,0,0)),u(S.tourne(anneau(0,0,0,.054,.01,1,0,.012),0,.06,-.02,PI/2-.5,0,0)),et(plan(0,-1,0,-.035),.004)]},c1,.6);return}
    if(sh==='mocassins'){p('s',function(){return [u(patin(0,.028,-.002,.009))]},co.fonce,.5);p('d',function(){return dessus(.108,[moins(boule(0,.14,.0,.034,.045,.055),.01)])},c1,.3);p('l',function(){return [u(boudin([-.035,.101,-.062],[.035,.101,-.062],.011,.011)),u(bloc(0,.107,-.064,.017,.008,.01,.005))]},0xd9ab2e,.25);return}
    if(sh==='bottes'){p('s',function(){return [u(patin(0,.04,.006,.01)),u(bloc(0,.02,.05,.052,.022,.045,.01),.004)]},c2,.7);p('d',function(){return dessus(.4,[u(boudin([0,.12,.015],[0,.235,.012],.062,.07),.03),et(plan(0,1,0,.235),.012)])},c1,.38,[-.1,-.01,-.24,.1,.27,.13]);p('l',function(){return [u(anneau(0,.215,.012,.069,.009,1,0,.008)),u(anneau(0,.12,.012,.064,.007,1,-.25,.004))]},co.fonce,.5,[-.1,-.01,-.24,.1,.27,.13]);return}
    var run=sh==='running',mont=sh==='montantes';
    p('s',function(){return run?[u(patin(0,.048,.007,.016)),u(bloc(0,.04,.072,.048,.02,.034,.016),.03)]:[u(patin(0,.04,.006,.012))]},c2,.6);
    p('f',function(){var f=patin(0,.04,.0085,.004);return run?[u(boudin([.055,.022,.075],[.07,.03,-.06],.004,.004))]:[u(function(x,y,z){return ma(f(x,y,z),ab(y-.0145)-.0045)})]},run?c2:co.marque,.6,[-.1,-.0,-.24,.1,.05,.13],.6);
    p('d',function(){return dessus(mont?.18:.128,mont?[u(boudin([0,.11,.016],[0,.19,.014],.053,.054),.03),et(plan(0,1,0,.18),.012)]:[])},c1,.55);
    p('b',function(){return [u(surPied(.0055,function(x,y,z){return ma(z+.118-ma(0,.075-y)*.25-x*.2,.03-y)})),et(plan(0,-1,0,-.03),.004)]},c2,.6);
    p('g',function(){return [u(S.tourne(bloc(0,0,0,.027,.04,.011,.009),0,.128+(mont?.05:0),-.03,.5,0,0)),u(surPied(.005,function(x,y,z){return ma(ma(.045-z,ab(y-.085)-.05),x-.03)})),u(anneau(0,mont?.176:.124,.018,mont?.05:.045,.0105,1,.1,.004),.004)]},co.shoeD,.8);
    p('l',lacets,co.lacet,.8,[-.05,.07,-.17,.05,.16,-.02],.62);p('m',pause,co.marque,.6,[-.1,.04,-.09,.1,.12,.04],.62)};

  /* ================= vêtements : ce que chaque choix ajoute ================= */
  /* add(pièce, couleur, brillance, métal) ; co = couleurs */
  var ENC=function(q){return col(q,'rond',function(){return [u(anneau(0,1.385,-.008,.088,.0135,.92,-.22,.004))]})},
    BORD=function(q,k,y,R){return anneauBuste(q,k,y,R,.013,.021,.82,46)};
  /* profondeur de la poitrine en (x, y), à la distance e */
  function zt(x,y,e,bl){var t=S.champ(tronc(e,bl||0)),z=-.4;while(z<0&&t(x,y,z)>0)z+=.0015;return z}
  C.zt=zt;
  function capuche(q,add,c,cf){add(col(q,'capuche',function(){return [u(anneau(0,1.39,.012,.106,.036,.98,-.34,.006)),u(boule(0,1.335,.135,.115,.095,.062),.05),moins(boule(0,1.465,.085,.07,.06,.055),.03),moins(mir(boule(.0,1.33,-.17,.012,.05,.05)),.03)]}),c,.85);
    add(col(q,'cordons',function(){return [u(mir(meche([[.034,1.375,-.135,.0068],[.041,1.335,zt(.041,1.335,.02),.0068],[.044,1.27,zt(.044,1.27,.019),.0068],[.041,1.2,zt(.041,1.2,.019),.0068]]))),u(mir(boudin([.041,1.2,zt(.041,1.2,.019)],[.04,1.178,zt(.04,1.178,.019)],.0098,.0098)))]},[-.08,1.14,-.26,.08,1.41,-.08],2,.62),cf,.6)}
  function dalle(e,ep,f,bl){var t=S.champ(tronc(e,bl||0));return function(x,y,z){return ma(ma(t(x,y,z)-ep,f(x,y,z)),z+.02)}}
  C.LG={e:.012,m:1,r:[.078,.069,.056],uv:1};
  C.habits={
    tshirt:function(q,A){A.haut('tee',{e:.004,m:.44,r:[.079,.084,.084],plis:.002,enc:.092,bas:.83});A.add(ENC(q),A.co.topD,.85);A.nu()},
    longues:function(q,A){A.haut('long',{e:.004,m:1,r:[.074,.062,.05],enc:.092,bas:.83});A.add(ENC(q),A.co.topD,.85);A.add(poignet(q,'long',.435,.046,.011,.014),A.co.topD,.85)},
    sweat:function(q,A){A.haut('sweat',{e:.014,bl:.012,m:1,r:[.088,.078,.066],bas:.845});A.add(BORD(q,'sweat',.835,.177),A.co.topD,.9);A.add(poignet(q,'sweat',.43,.05,.014,.018),A.co.topD,.9);capuche(q,A.add,A.co.top,A.co.clair);
      if(!A.couvert)A.add(col(q,'kangou',function(){return [u(dalle(.014,.009,function(x,y,z){x=ab(x);return ma(ma(y-1.035,.9-y),ma(x-.125,(x-.125)*.8+(y-.95)*.6))},.012)),et(dalle(.014,.009,function(){return -1},.012),.006)]},[-.17,.86,-.28,.17,1.08,-.08],2),A.co.topM,.88)},
    debardeur:function(q,A){A.haut('deb',{e:.002,m:0,enc:.115,bas:.83});A.nu()},
    polo:function(q,A){A.haut('polo',{e:.005,m:.42,r:[.078,.08,.08],plis:.002,enc:.075,v:1.29,bas:.8});rabat(q,A,A.co.top2);A.add(poignet(q,'polo',.188,.081,.011,.007),A.co.top2,.8);boutons(q,A,'polo',[1.2,1.255],A.co.top2);A.nu()},
    chemise:function(q,A){A.haut('chem',{e:.007,m:1,r:[.077,.066,.054],enc:.075,v:1.3,bas:.785});rabat(q,A,A.co.topL);A.add(poignet(q,'chem',.437,.05,.011,.015),A.co.topL,.8);patte(q,A,'chem',.007,A.co.topL,.8);boutons(q,A,'chem',[.86,.95,1.04,1.13,1.22],A.co.nacre)},
    colroule:function(q,A){A.haut('roule',{e:.008,m:1,r:[.077,.066,.054],bas:.81});A.add(col(q,'roule',function(){return [u(anneau(0,1.42,.0,.079,.017,.95,-.1,.024))]}),A.co.topD,.9);A.add(poignet(q,'roule',.435,.047,.012,.016),A.co.topD,.9);A.add(BORD(q,'roule',.815,.172),A.co.topD,.9)},
    maillot:function(q,A){A.haut('mail',{e:.006,m:.42,r:[.081,.086,.088],plis:.0015,enc:.085,v:1.3,bas:.79});A.add(col(q,'mail',function(){return [u(anneau(0,1.39,.004,.088,.0115,.92,-.2,.004)),u(mir(boudin([.055,1.36,-.105],[0,1.295,-.166],.011,.011)),.004)]}),A.co.top2,.7);A.add(poignet(q,'mail',.188,.087,.011,.008),A.co.top2,.7);A.nu()},
    veste:function(q,A){A.haut('sous',{e:.004,m:0,enc:.092,bas:.83},1);A.haut('ouv',{e:.02,m:1,r:[.085,.074,.062],bas:.82,ouvert:.062},2);A.add(BORD2(q,'ouv',.825,.18),A.co.top2D,.85);A.add(poignet(q,'ouv',.432,.054,.012,.016),A.co.top2D,.85)}
  };
  function BORD2(q,k,y,R){return piece(q,'bo'+k,function(){return {ops:[u(anneau(0,y,0,R+.008,.013,.82,0,.02)),moins(function(x,Y,z){return ma(ab(x)-.045,z+.02)},.006)],box:[-.26,y-.06,-.24,.26,y+.06,.24],g:1,sans:1,w:PO.haut}})}
  function rabat(q,A,c,e){e=e||.007;function aile(x,y){x=ab(x);return ma(ma((1.375-y)*.55-(x-.008)*.84,(y-1.268)*-.96+(x-.052)*.3),ma((x-.1)*.95+(y-1.33)*.3,y-1.4))}
    A.add(col(q,'rabat'+e,function(){return [u(anneau(0,1.388,.006,.083,.0115,.97,-.2,.016)),moins(function(x,y,z){return ma(ab(x)-ma(.006,(1.4-y)*.3),z+.02)},.004),u(dalle(e,.0135,aile),.006)]},[-.14,1.22,-.24,.14,1.46,.13],2),c,.8)}
  function patte(q,A,k,e,c,r){A.add(col(q,'pat'+k,function(){return [u(dalle(e,.005,function(x,y){return ma(ab(x)-.017,ma(y-1.32,.8-y))}))]},[-.05,.76,-.28,.05,1.36,-.05],2),c,r)}
  function boutons(q,A,k,ys,c){A.add(col(q,'bou'+k,function(){var t=S.champ(tronc(.01,0));return ys.map(function(y){var z=-.3;while(t(0,y,z)>0)z+=.002;return u(boule(0,y,z,.0095,.0095,.007))})},[-.03,.8,-.28,.03,1.34,-.05],2),c,.35)}
  function fermeture(q,A,k,e,bl){A.add(col(q,'zip'+k,function(){return [u(dalle(e,.0065,function(x,y){return ma(ab(x)-.0085,ma(y-1.4,.84-y))},bl)),u(bloc(0,1.33,-.205,.008,.018,.012,.004))]},[-.04,.8,-.3,.04,1.42,-.05],2),A.co.zip,.3,.6)}
  C.vestes={
    bomber:function(q,A){A.veste('bomb',{e:.024,bl:.018,m:1,r:[.096,.086,.072],bas:.865});bordsV(q,A,'bomb',.85,.18);colV(q,A,'bomb',A.co.vesD);fermeture(q,A,'bomb',.024,.018)},
    teddy:function(q,A){A.veste('ted',{e:.02,bl:.012,m:1,r:[.092,.082,.069],bas:.86},A.co.top2);bordsV(q,A,'ted',.85,.18,A.co.top2);colV(q,A,'ted',A.co.top2);A.add(col(q,'tedP',function(){return [u(dalle(.02,.004,function(x,y){return ma(ab(x-.085)-.024,ab(y-1.21)-.03)},.012)),moins(dalle(.05,.05,function(x,y){return ma(ab(x-.085)-.008,ab(y-1.215)-.012)},.012),0)]},[-.0,1.1,-.3,.2,1.3,-.05],2),A.co.top2,.8);patte(q,A,'ted',.024,A.co.ves,.6);boutons(q,A,'ted2',[.92,1.0,1.08,1.16,1.24,1.32],A.co.top2)},
    doudoune:function(q,A){A.veste('doud',{e:.026,m:1,r:[.092,.084,.072],bas:.82,puff:44,plis:0});colV(q,A,'doud',A.co.ves,.42);fermeture(q,A,'doud',.043,0);A.add(poignet(q,'doud',.435,.054,.013,.014),A.co.vesD,.6)},
    gilet:function(q,A){A.dessous();A.veste('gil',{e:.03,m:0,bas:.82,puff:44},null,1);colV(q,A,'doud',A.co.ves,.42);fermeture(q,A,'doud',.047,0)},
    coupevent:function(q,A){A.veste('vent',{e:.018,bl:.008,m:1,r:[.09,.08,.066],bas:.82,plis:.006});capuche(q,A.add,A.co.ves,A.co.clair);fermeture(q,A,'vent',.018,.008);A.add(col(q,'bandeV',function(){return [u(dalle(.018,.004,function(x,y){return ma(ab(y-1.17)-.024,.0-1)},.008))]},[-.24,1.1,-.3,.24,1.24,.0],1),A.co.top2,.6);A.add(poignet(q,'vent',.435,.05,.012,.012),A.co.vesD,.7)},
    jean:function(q,A){A.dessous();A.veste('vj',{e:.02,m:1,r:[.088,.078,.066],bas:.835,ouvert:.055},null,1);revers(q,A,A.co.vesL,.8);A.add(poignet(q,'vj',.434,.06,.013,.014),A.co.vesL,.8);A.add(col(q,'vjp',function(){return [u(mir(dalle(.02,.0065,function(x,y){return ma(ab(x-.122)-.034,ma(y-1.215,1.13-y-(.034-ab(x-.122))*.45))}))),et(dalle(.02,.0065,function(){return -1}),.004)]},[-.2,1.05,-.3,.2,1.25,-.02],2),A.co.vesL,.8)},
    cuir:function(q,A){A.dessous();A.veste('cuir',{e:.021,m:1,r:[.087,.077,.064],bas:.85,ouvert:.06},null,1);revers(q,A,A.co.ves,.32);A.add(BORD2(q,'cuir',.85,.178),A.co.vesD,.4);A.add(poignet(q,'cuir',.435,.054,.009,.01),A.co.zip,.3,.6)},
    blazer:function(q,A){A.dessous();A.veste('blaz',{e:.022,m:1,r:[.086,.075,.064],bas:.755,ouvert:.045,plis:.0025},null,1);revers(q,A,A.co.vesD,.6,1);boutons(q,A,'blaz',[.9],A.co.zip)}
  };
  function bordsV(q,A,k,y,R,c){A.add(BORD(q,'v'+k,y,R),c||A.co.vesD,.9);A.add(poignet(q,'v'+k,.43,.055,.015,.02),c||A.co.vesD,.9)}
  function colV(q,A,k,c,r){A.add(col(q,'cv'+k,function(){return [u(anneau(0,1.415,.004,.1,.0165,.95,-.16,.026)),moins(function(x,y,z){return ma(ab(x)-.012,z+.02)},.01)]}),c,r||.85)}
  function revers(q,A,c,r,long){A.add(col(q,'rev'+(long||0),function(){return [u(anneau(0,1.4,.022,.1,.014,.95,-.28,.024)),u(mir(S.tourne(bloc(0,0,0,long?.03:.036,long?.12:.058,.0085,.007),long?.066:.082,long?1.23:1.29,long?-.196:-.178,long?-.13:-.24,-.32,long?.2:.32)),.012),moins(function(x,y,z){return ma(ab(x)-.05-ma(0,(y-1.35)*.2),z+.03)},.006)]},[-.24,1.05,-.28,.24,1.52,.2],2),c,r)}
  C.pantalons={
    jean:function(q,A){A.add(C.bas(q,'jean',{r:[.1,.077,.066],plis:.0082,fin:.1}),A.co.bot,.85);A.add(ourlet(q,'jean',.118,.0685,.0085,.017),A.co.botL,.9)},
    jogging:function(q,A){A.add(C.bas(q,'jog',{r:[.103,.084,.066],plis:.006,fin:.1}),A.co.bot,.92);A.add(ourlet(q,'jog',.115,.055,.0135,.018),A.co.botD,.95);A.add(parJambe(q,'bande',function(){var f=jambe({r:[.103,.084,.066],plis:.006});return [u(function(x,y,z){return ma(ma(f(x,y,z)-.005,ab(z)-.013),.1-ab(x))}),et(plan(0,-1,0,-.135),0),et(plan(0,1,0,.79),0)]},[-.24,.1,-.04,.24,.82,.04],2),A.co.clair,.8)},
    cargo:function(q,A){A.add(C.bas(q,'cargo',{r:[.106,.092,.08],plis:.0065,fin:.09,poche:1}),A.co.bot,.92);A.add(ourlet(q,'cargo',.105,.07,.011,.014),A.co.botD,.95)},
    large:function(q,A){A.add(C.bas(q,'large',{r:[.106,.1,.104],plis:.006,fin:.055}),A.co.bot,.85);A.add(ourlet(q,'large',.066,.1,.0065,.009),A.co.botD,.9)},
    short:function(q,A){A.add(C.bas(q,'short',{r:[.104,.1,.1],plis:.002,fin:.475}),A.co.bot,.85);A.add(C.jambesNues(q),A.co.skin,.6);chaussettes(q,A,.2)},
    bermuda:function(q,A){A.add(C.bas(q,'berm',{r:[.103,.095,.095],plis:.003,fin:.36}),A.co.bot,.85);A.add(ourlet(q,'berm',.372,.088,.009,.012),A.co.botD,.9);A.add(C.jambesNues(q),A.co.skin,.6);chaussettes(q,A,.17)},
    jupe:function(q,A){A.add(piece(q,'jupe',function(){return {ops:[u(function(x,y,z){var t=ma(0,(.86-y)/.34),R=.15+t*.121,r=Math.sqrt(x*x+z*z*1.4),a=Math.atan2(x,z);return ma((r-R-.0095*t*Math.sin(a*16))*.8,ma(y-.87,.53-y))})],box:[-.34,.49,-.3,.34,.95,.3],g:0,f:.85,w:PO.jupe,sans:-1}}),A.co.bot,.85);A.add(C.bas(q,'sousj',{r:[.082,.07,.07],fin:.66}),A.co.botD,.9);A.add(C.jambesNues(q),A.co.skin,.6);chaussettes(q,A,.3)}
  };
  function ourlet(q,k,y,R,r,h){return parJambe(q,'our'+k,function(){return [u(mir(function(x,Y,z){return anneau(D.hx+.004,y,.005,R,r,1,0,h)(x,Y,z)}))]},[-.24,y-h-.04,-.15,.24,y+h+.04,.15])}
  function chaussettes(q,A,h){A.add(parJambe(q,'chau'+h,function(){return [u(mir(boudin([D.hx+.003,.08,.008],[D.hx+.002,h,.006],.054,.061+(h>.25?.0125:0)))),et(plan(0,1,0,h),.008)]},[-.18,.04,-.08,.18,h+.03,.1]),A.co.chaus,.9)}

  C.outils={u:u,moins:moins,et:et,sst:sst,bras:bras,piece:piece,col:col,poignet:poignet,anneauBuste:anneauBuste,tronc:tronc,dalle:dalle,crane:crane,fixe:fixe,PO:PO,manche:manche,FT:FT,parJambe:parJambe,ourlet:ourlet,chaussettes:chaussettes};
  return C;
})();

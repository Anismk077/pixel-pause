/* Pixel Pause — les zombies (01/01/2027), sculptés comme le perso : une seule peau souple par zombie (avant : plus de 80 morceaux).
   PP.mort(o) → modèle avec les mêmes articulations que l'ancien (root, torso, body, head, jaw, arms, elbows, legs, knees), posé sur ses pieds, face vers -z.
   o : g (gros), v (tenue 0 à 3), fin (maigre), h (cheveux 0 à 3), skin, shirt, pants, eye (couleurs). Utilisé par Zone Morte, Dernier Debout et Voltige. */
(function(){
  'use strict';
  var T=window.THREE,S=window.PPS,D=window.PP&&PP.D3;if(!T||!S||!D)return;
  var u=S.u,moins=S.moins,et=S.et,boule=S.boule,boudin=S.boudin,LEG=!!window.PP_LEGER,formes={};
  function b3(x,y,z){return Math.sin(x*1.7+y*.9+1)*Math.sin(y*1.9-z*1.3+2)*Math.sin(z*2.1+x*.8)}
  function ss(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
  var SANG=[.15,.012,.01],SANGC=[.075,.008,.008],OS=[.72,.66,.5],NOIR=[.02,.016,.014];
  /* os : 0 root 1 torso 2 body 3 head 4 jaw 5-6 arms 7-8 elbows 9-10 legs 11-12 knees */
  function sculpte(o){
    var G=o.g?1:0,v=o.v,AX=G?.57:.34,W=G?1.55:o.fin?.86:1,RA=G?1.65:o.fin?.84:1,RL=G?1.35:o.fin?.86:1,K=o.loin?2.3:LEG?1.75:1.3,P=[];
    /* paint(x,y,z,nx,ny,nz) → [r,v,b, peau, haut, bas, lueur] ; poids(x,y,z) → [os,part, os,part] */
    function pose(m,paint,poids){var n=m.p.length/3,i,c=new Float32Array(n*3),w=new Float32Array(n*4),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
      for(i=0;i<n;i++){var x=m.p[i*3],y=m.p[i*3+1],z=m.p[i*3+2],q=typeof paint==='function'?paint(x,y,z,m.n[i*3],m.n[i*3+1],m.n[i*3+2]):paint,k=typeof poids==='function'?poids(x,y,z):[poids,1];
        var zo=(q[3]||0)+(q[4]||0)+(q[5]||0)+(q[6]||0),L=zo?(q[0]+q[1]+q[2])/3:0;if(!zo){c[i*3]=q[0];c[i*3+1]=q[1];c[i*3+2]=q[2]}w[i*4]=(q[3]||0)*L;w[i*4+1]=(q[4]||0)*L;w[i*4+2]=(q[5]||0)*L;w[i*4+3]=q[6]||0;si[i*4]=k[0];sw[i*4]=k[1];if(k.length>2){si[i*4+1]=k[2];sw[i*4+1]=k[3]}}
      P.push({p:m.p,n:m.n,i:m.i,c:c,w:w,si:si,sw:sw,nv:n})}
    function taille(ops,box,pas,paint,poids){pose(S.maille(ops,box,pas*K),paint,poids)}
    function forme(g,x,y,z,rx,ry,rz,paint,poids){g=g.clone();var e=new T.Object3D();e.position.set(x,y,z);e.rotation.set(rx||0,ry||0,rz||0);e.updateMatrix();g.applyMatrix4(e.matrix);if(!g.index){var I=[];for(var i=0;i<g.attributes.position.count;i++)I.push(i);g.setIndex(I)}pose({p:g.attributes.position.array,n:g.attributes.normal.array,i:g.index.array},paint,poids)}
    /* couleurs : peau marbrée, veines, sang séché autour des plaies */
    function peau(x,y,z,nx,ny,nz){var n=b3(x*9,y*9,z*9),k=.86+n*.2+ny*.1,t=b3(x*23+4,y*17,z*23);if(t>.34)return [k*.72,k*.78,k*.72,1,0,0];return [k,k,k*.97,1,0,0]}
    function sale(x,y,z){return b3(x*7+3,y*6+1,z*7)+.5*b3(x*19,y*16,z*19)}
    function tissu(i){return function(x,y,z,nx,ny,nz){var s=sale(x,y,z),k=.9+.14*ny+.09*b3(x*31,y*13,z*31);if(s>.72)return [SANG[0],SANG[1],SANG[2],0,0,0];if(s<-.4)k*=.66;return i?[k,k,k,0,0,1]:[k,k,k,0,1,0]}}
    var W0=-1;

    /* ================= tête ================= */
    var crane=[u(boule(0,2.035,.005,.162,.185,.18)),u(boule(0,1.955,-.06,.118,.12,.115),.07),u(boudin([-.095,2.075,-.135],[.095,2.07,-.135],.032,.032),.035),u(boudin([-.12,1.985,-.1],[-.09,1.95,-.145],.03,.022),.03),u(boudin([.12,1.985,-.1],[.09,1.95,-.145],.03,.022),.03),
      moins(boule(-.062,2.025,-.178,.041,.034,.045),.022),moins(boule(.062,2.025,-.178,.041,.034,.045),.022),moins(boule(-.125,1.915,-.07,.035,.055,.06),.04),moins(boule(.125,1.915,-.07,.035,.055,.06),.04),
      u(boudin([0,2.035,-.172],[0,1.985,-.2],.014,.021),.02),moins(boule(-.011,1.968,-.214,.008,.01,.014),.006),moins(boule(.012,1.968,-.214,.008,.012,.014),.006),
      /* la bouche grande ouverte : on coupe sous les dents du haut */moins(S.bloc(0,1.85,-.14,.075,.06,.12,.02),.02),
      u(boule(-.166,2.02,.01,.016,.044,.032),.014),u(boule(.166,2.01,.01,.016,.034,.03),.014),u(boudin([0,1.68,.01],[0,1.93,.02],.078*(G?1.35:1),.072),.05)];
    taille(crane,[-.22,1.66,-.26,.22,2.26,.22],.0215,function(x,y,z,nx,ny,nz){var d=Math.min(Math.hypot(x-.062,y-2.025,z+.16),Math.hypot(x+.062,y-2.025,z+.16)),q=peau(x,y,z,nx,ny,nz);if(d<.06){var k=.16+.6*ss(.03,.06,d);return [q[0]*k,q[1]*k*.85,q[2]*k*.9,1,0,0]}
      if(y<1.945&&y>1.8&&z<-.03&&Math.abs(x)<.1){var b=b3(x*40,y*30,z*20);if(y<1.915&&Math.abs(x)<.07&&z<-.03)return [.1,.006,.008,0,0,0];if(b>-.1)return [SANG[0],SANG[1],SANG[2],0,0,0]}
      if(Math.hypot(x-.1,y-2.12,z+.08)<.045)return [.34,.03,.03,0,0,0];return q},function(x,y){var k=ss(1.74,1.84,y);return [3,k,1,1-k]});
    /* mâchoire */
    taille([u(boudin([-.095,1.93,-.02],[-.05,1.85,-.14],.026,.028)),u(boudin([.095,1.93,-.02],[.05,1.85,-.14],.026,.028),.02),u(boudin([-.05,1.848,-.145],[.05,1.848,-.145],.03,.03),.02),u(boule(0,1.855,-.085,.07,.018,.06),.02)],[-.15,1.79,-.2,.15,1.98,.03],.0215,function(x,y,z,nx,ny,nz){if(ny>.55&&z<-.01||b3(x*40,y*30,z*20)>.3)return [SANG[0],SANG[1],SANG[2],0,0,0];return peau(x,y,z,nx,ny,nz)},4);
    var dent=new T.ConeGeometry(.0085,.027,4),i;for(i=0;i<8;i++){var a=(i-3.5)/3.5,dx=a*.062,dz=-.168+a*a*.05;if(i!==2)forme(dent,dx,1.91,dz,Math.PI,i,0,OS,3);if(i!==5)forme(dent,dx*.9,1.885,dz+.006,0,i,.1*a,OS,4)}
    var oeil=new T.SphereGeometry(.0235,10,8);[-1,1].forEach(function(s){forme(oeil,s*.062,2.024,-.158,0,0,0,[1,1,1,0,0,0,1],3)});
    /* cheveux : calvitie, touffes, longs, en pétard */
    var HC=[[.045,.034,.028],[.16,.12,.09],[.3,.27,.23],[.05,.04,.04]][o.h];
    if(o.h!==3||G){var tr=o.h===2?-.6:.05;taille([u(boule(0,2.05,.012,.172,.188,.19)),et(function(x,y,z){return Math.max(-(y-2.06-.25*z*-1.2+.03*Math.sin(x*60)),-(b3(x*16,y*16,z*16)-tr+.35)*.05)},.01)].concat(o.h===2?[u(function(x,y,z){var A=Math.atan2(x,z),R=.165+.014*Math.sin(A*13);return Math.max((Math.hypot(x,z)-R)*.8,y-2.1,1.72+.06*Math.sin(A*9)-y,-.02-z)},.02)]:[]),[-.24,1.64,-.24,.24,2.28,.24],.026,function(x,y,z){var k=.75+.45*Math.sin(Math.atan2(x,z)*17+y*9);return [HC[0]*k,HC[1]*k,HC[2]*k,0,0,0]},3)}
    else for(i=0;i<13;i++){var ca=i*2.4,cr=.05+.1*((i*37%10)/10);forme(new T.ConeGeometry(.026,.15,5),Math.sin(ca)*cr,2.19+.02*(i%3)-cr*.35,Math.cos(ca)*cr+.02,Math.cos(ca)*cr*4,0,-Math.sin(ca)*cr*4,HC,3)}

    /* ================= buste ================= */
    var PL=.74*(G?.96:1),px=(v===1?.07:-.08)*W,py=1.38,pr=.075;/* la plaie : côtes à l'air */
    function tronc(x,y,z){return 0}
    var base=[u(S.plat(boudin([0,1.1,0],[0,1.5,.01],.185*W,.232*W),0,PL)),u(boudin([-AX+.08,1.665,.01],[AX-.08,1.665,.01],.085*(G?1.5:1),.085*(G?1.5:1)),.09)];if(G)base.push(u(boule(0,1.2,-.07,.31,.25,.25),.12));
    var chair=S.champ(base);
    /* peau visible dans le trou du tissu, avec les côtes */
    var zf=-.232*W*PL*(G?1.3:1);
    taille([u(function(x,y,z){return chair(x,y,z)+.004+.011*Math.max(0,Math.sin((y+Math.abs(x)*.35)*88))*(z<0?1:0)})],[px-pr*1.25,py-pr*1.2,-.5,px+pr*1.25,py+pr*1.2,-.02],.0215,function(x,y,z){var r=Math.sin((y+Math.abs(x)*.35)*88);return r<-.25?[OS[0],OS[1]*.9,OS[2]*.8,0,0,0]:[SANG[0]*.9,SANG[1],SANG[2],0,0,0]},2);
    var ml=v===2?1.14:v===3?1.3:1.44,mr=v===2?1.14:v===3?1.3:v===1?1.36:1.44;/* bas des manches */
    var bas=S.plat(boudin([0,1.02,0],[0,1.2,0],.205*W,.19*W),0,PL);function ourlet(x,y,z,d){var A=Math.atan2(z,x);return Math.max(d,.975+.03*Math.sin(A*7)+.018*Math.sin(A*13+2)-y)}
    function manche(s){var f=boudin([s*(AX-.05),1.66,0],[s*AX,(s<0?ml:mr)-.04,0],.094*RA,(v===2?.07:.083)*RA),y1=s<0?ml:mr;return function(x,y,z){return Math.max(f(x,y,z),y1+.022*Math.sin(Math.atan2(z,s*x-AX)*5)-y)}}
    taille([u(function(x,y,z){return ourlet(x,y,z,chair(x,y,z)-.018-.007*Math.sin(y*26+x*9+Math.sin(z*20))*ss(1.5,1.2,y))}),u(manche(-1),.06),u(manche(1),.06),u(function(x,y,z){return ourlet(x,y,z,bas(x,y,z))},.05),
      moins(boudin([0,1.68,-.03],[0,1.95,-.05],.088*(G?1.35:1),.13),.012),moins(function(x,y,z){var A=Math.atan2(y-py,x-px),R=pr*(1+.28*Math.sin(A*5+1)+.12*Math.sin(A*11));return z>0?1:Math.hypot(x-px,y-py)-R},.006)],
      [-AX-.2,.9,-.52*(G?1:.8),AX+.2,1.84,.42],.034*(G?1.25:1),function(x,y,z,nx,ny,nz){var d=Math.hypot(x-px,y-py);if(z<0&&d<pr*1.6+.02*b3(x*30,y*30,1))return [SANGC[0]*1.5,SANGC[1],SANGC[2],0,0,0];return T0(x,y,z,nx,ny,nz)},
      function(x,y,z){var k=ss(AX-.17,AX-.02,Math.abs(x))*ss(1.02,1.2,y);if(y<1.02)k=0;var b=x<0?5:6;if(y<1.36&&k>.9){var e=ss(1.36,1.28,y);return [b,1-e,b+2,e]}return [b,k,2,1-k]});
    function T0(x,y,z,nx,ny,nz){return tissu(0)(x,y,z,nx,ny,nz)}

    /* ================= bras et mains griffues ================= */
    [-1,1].forEach(function(s){var X=s*AX,y1=s<0?ml:mr;
      taille([u(boudin([X,1.68,0],[X,1.33,.008],.066*RA,.054*RA)),u(boudin([X,1.33,.008],[X,1.0,0],.056*RA,.037*RA),.03),u(boule(X,1.24,.012,.056*RA,.085,.056*RA),.03)].concat(s>0?[moins(boule(X+.045*RA,1.18,-.03,.03,.07,.04),.012)]:[]),[X-.14*(G?1.2:1),.97,-.14,X+.14*(G?1.2:1),Math.min(1.7,y1+.1),.14],.03,function(x,y,z,nx,ny,nz){if(s>0&&Math.hypot(x-X-.045*RA,(y-1.18)*.5,z+.03)<.045)return [SANG[0],SANG[1],SANG[2],0,0,0];return peau(x,y,z,nx,ny,nz)},
        function(x,y){var e=ss(1.39,1.27,y),b=s<0?5:6;return [b,1-e,b+2,e]});
      var H=G?1.5:1.12,m=[u(boudin([X,1.02,0],[X,.975,-.004],.034*H,.036*H)),u(S.bloc(X,.945,-.004,.021*H,.046*H,.04*H,.016*H),.02)],f;
      for(f=0;f<4;f++){var z=(-.03+f*.021)*H,L=(f===1||f===2?1:.86)*H;m.push(u(boudin([X,.91,z],[X-s*.008,.91-.048*L,z*1.25],.0125*H,.011*H),.008));m.push(u(boudin([X-s*.008,.91-.048*L,z*1.25],[X-s*.032*H,.91-.094*L,z*1.3-.006],.011*H,.0055),.004))}
      m.push(u(boudin([X,.965,-.036*H],[X-s*.026,.915,-.066*H],.0145*H,.0075),.01));
      taille(m,[X-.08*H,.91-.11*H,-.1*H,X+.08*H,1.06,.075*H],.0135*H,function(x,y,z,nx,ny,nz){if(y<.91-.07*H)return [.07,.055,.04,0,0,0];if(y<.9&&b3(x*40,y*30,z*40)>0)return [SANG[0],SANG[1],SANG[2],0,0,0];return peau(x,y,z,nx,ny,nz)},s<0?7:8)});

    /* ================= jambes ================= */
    var LX=.14*(G?1.15:1),nu=v===0?-1:v===3?1:0,sh=v===1;/* jambe déchirée, ou short */
    function jb(x,y){if(y>.98)return [0,.5,1,.5];var h=ss(.99,.84,y),b=x<0?9:10;if(y<.6){var e=ss(.585,.455,y);return [b,1-e,b+2,e]}if(Math.abs(x)<.035)return [0,1-h*.5,b,h*.5];return [b,h,0,1-h]}
    function pli(x,y,z){return .006*Math.sin(y*38+x*14+Math.sin(z*26)*1.5)*ss(.75,.4,Math.abs(y-.52)<.2?.4:.75)}
    taille([u(S.plat(boudin([0,.96,0],[0,1.1,0],.185*(G?1.4:W),.19*(G?1.4:W)),0,.78)),u(boudin([-LX*.92,.92,0],[-LX,.52,0],.112*RL,.085*RL),.05),u(boudin([LX*.92,.92,0],[LX,.52,0],.112*RL,.085*RL),.05),u(boudin([-LX,.52,0],[-LX,.13,.012],.084*RL,.08*RL),.02),u(boudin([LX,.52,0],[LX,.13,.012],.084*RL,.08*RL),.02),u(function(x,y,z){return 9},0),
      et(function(x,y,z){var A=Math.atan2(z,Math.abs(x)-LX),c=sh||(x<0?-1:1)===nu?.44+.045*Math.sin(A*3+1)+.025*Math.sin(A*7):.09+.014*Math.sin(A*6);return Math.max(c-y,y-1.09)},.008)],
      [-.34*(G?1.3:1),.05,-.24,.34*(G?1.3:1),1.12,.24],.0345*(G?1.2:1),function(x,y,z,nx,ny,nz){return tissu(1)(x,y+pli(x,y,z)*9,z,nx,ny,nz)},jb);
    [-1,1].forEach(function(s){var X=s*LX,b=s<0?11:12;if(sh||s===nu)taille([u(boudin([X,.56,-.004],[X,.1,.012],.062*RL,.042*RL)),u(boule(X,.36,.026,.056*RL,.11,.056*RL),.03),u(boule(X,.525,-.03,.045*RL,.05,.045*RL),.02)],[X-.13,.07,-.13,X+.13,.58,.13],.031,function(x,y,z,nx,ny,nz){if(y>.42&&b3(x*18,y*18,z*18)>.02)return [SANG[0],SANG[1],SANG[2],0,0,0];return peau(x,y,z,nx,ny,nz)},jb);
      if(s===nu&&v===0){/* pied nu */taille([u(boudin([X,.1,.012],[X,.055,.02],.042*RL,.045*RL)),u(boudin([X,.05,.03],[X,.03,-.12],.045,.034),.03),u(boudin([X-.03,.022,-.12],[X-.035,.018,-.165],.014,.012),.01),u(boudin([X,.022,-.13],[X,.018,-.175],.015,.012),.01),u(boudin([X+.03,.022,-.12],[X+.035,.018,-.16],.013,.011),.01),et(function(x,y){return -y},.006)],[X-.09,-.01,-.2,X+.09,.13,.1],.022,peau,b)}
      else taille([u(boudin([X,.13,.012],[X,.07,.014],.062*RL,.066*RL)),u(boule(X,.055,-.06,.07*RL,.062,.15),.05),u(boule(X,.045,.03,.068*RL,.058,.07),.03),et(function(x,y){return -y},.008)],[X-.13*RL,-.02,-.25,X+.13*RL,.19,.12],.028,function(x,y,z,nx,ny){if(y<.03)return [.035,.03,.028,0,0,0];var k=.8+.35*ny+.2*b3(x*20,y*20,z*20);return [.13*k,.085*k,.055*k,0,0,0]},b)});

    /* ================= assemblage ================= */
    var nv=0,ni=0;P.forEach(function(m){nv+=m.nv;ni+=m.i.length});var A=function(k){return new Float32Array(nv*k)},pp=A(3),nn=A(3),cc=A(3),ww=A(4),sw=A(4),si=new Uint16Array(nv*4),I=new Uint16Array(ni),q=0,j=0;
    P.forEach(function(m){pp.set(m.p,q*3);nn.set(m.n,q*3);cc.set(m.c,q*3);ww.set(m.w,q*4);sw.set(m.sw,q*4);si.set(m.si,q*4);for(var i=0;i<m.i.length;i++)I[j++]=m.i[i]+q;q+=m.nv});
    var g=new T.BufferGeometry(),BA=T.BufferAttribute;g.setAttribute('position',new BA(pp,3));g.setAttribute('normal',new BA(nn,3));g.setAttribute('color',new BA(cc,3));g.setAttribute('zon',new BA(ww,4));g.setAttribute('skinIndex',new BA(si,4));g.setAttribute('skinWeight',new BA(sw,4));g.setIndex(new BA(I,1));
    g.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),2);g.boundingBox=new T.Box3(new T.Vector3(-1.4,-.5,-1.4),new T.Vector3(1.4,2.8,1.4));g.dispose=function(){};return g}

  /* une matière par zombie : mêmes calculs pour tous, seules les couleurs changent */
  function matiere(c){var M=new (LEG?T.MeshLambertMaterial:T.MeshStandardMaterial)({vertexColors:true});if(!LEG)M.roughness=.78;
    var U={zP:{value:c[0]},zH:{value:c[1]},zB:{value:c[2]},zL:{value:c[3]},zK:{value:1.5}};M.userData={};M.zu=U;
    M.onBeforeCompile=function(sh){Object.assign(sh.uniforms,U);sh.vertexShader='attribute vec4 zon;varying vec4 vZ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=zon;');
      sh.fragmentShader='uniform vec3 zP,zH,zB,zL;uniform float zK;varying vec4 vZ;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb+=vZ.x*zP+vZ.y*zH+vZ.z*zB;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=zL*vZ.w*zK;')};
    M.customProgramCacheKey=function(){return 'zombi'+(LEG?1:0)};return M}
  var CIB=null;function cibles(){if(CIB)return CIB;CIB={t:new T.SphereGeometry(.225,10,8),b:new T.CylinderGeometry(.27,.24,.72,8),j:new T.CylinderGeometry(.12,.1,.46,6),a:new T.CylinderGeometry(.08,.07,.38,6),m:new T.MeshBasicMaterial({visible:false})};['t','b','j','a','m'].forEach(function(k){CIB[k].dispose=function(){}});return CIB}
  function prend(cle,o,l){var k=cle+(l?'l':'');return formes[k]||(formes[k]=sculpte({g:o.g,fin:o.fin,v:(o.v||0)%4,h:o.h||0,loin:l}))}
  PP.mort=function(o){o=o||{};var v=(o.v||0)%4,cle=(o.g?'g':o.fin?'f':'n')+v+(o.h||0),geo=prend(cle,o,0);
    function C(c){return c&&c.isColor?c.clone():new T.Color(c)}
    var AX=o.g?.57:.34,LX=.14*(o.g?1.15:1),g=new T.Group();function os(par,x,y,z){var b=new T.Bone();b.position.set(x,y,z);par.add(b);return b}
    var root=os(g,0,0,0),torso=os(root,0,1,0),body=os(torso,0,0,0),head=os(torso,0,.9,-.02),jaw=os(head,0,0,-.04),arms=[-1,1].map(function(s){return os(torso,s*AX,.68,0)}),elbows=arms.map(function(a){return os(a,0,-.36,0)}),legs=[-1,1].map(function(s){return os(root,s*LX,.95,0)}),knees=legs.map(function(l){return os(l,0,-.43,0)});
    g.updateMatrixWorld(true);var mat=matiere([C(o.skin||0x8fa877),C(o.shirt||0x5a6a4a),C(o.pants||0x3a3a48),C(o.eye||0xff4020)]),me=new T.SkinnedMesh(geo,mat);me.castShadow=me.receiveShadow=true;me.raycast=function(){};me.boundingSphere=geo.boundingSphere;me.boundingBox=geo.boundingBox;me.userData.garde=1;g.add(me);
    me.bind(new T.Skeleton([root,torso,body,head,jaw].concat(arms,elbows,legs,knees)),new T.Matrix4());
    /* cibles invisibles : on tire sur des formes simples, bien plus rapide */
    var c=cibles();[[c.t,head,.11,0],[c.b,torso,.34,0],[c.j,legs[0],-.2,0],[c.j,legs[1],-.2,0],[c.j,knees[0],-.2,0],[c.j,knees[1],-.2,0],[c.a,arms[0],-.18,0],[c.a,arms[1],-.18,0],[c.a,elbows[0],-.2,0],[c.a,elbows[1],-.2,0]].forEach(function(q,i){var x=new T.Mesh(q[0],c.m);x.position.y=q[2];x.userData.garde=x.userData.leurre=1;if(!i)x.userData.head=true;if(i===1&&o.g)x.scale.set(1.5,1,1.3);q[1].add(x)});
    /* sans tête après un tir dans la tête */
    var vu=true;Object.defineProperty(head,'visible',{configurable:true,get:function(){return vu},set:function(k){vu=!!k;head.scale.setScalar(vu?1:.0001)}});
    body.material={color:mat.zu.zH.value,dispose:function(){}};
    g.userData.leger=true;g.userData.peau=me;g.userData.mat=mat;g.userData.coul={skin:mat.zu.zP.value,shirt:mat.zu.zH.value,pants:mat.zu.zB.value,eye:mat.zu.zL.value};g.userData.brille=mat.zu.zK;
    g.userData.parts={legs:legs,arms:arms,knees:knees,elbows:elbows,torso:torso,body:body,head:head,jaw:jaw,root:root};/* de loin : trois fois moins de triangles */g.userData.detail=function(l){var k=prend(cle,o,l?1:0);if(me.geometry!==k)me.geometry=k};return g};
  /* sculpte d'avance toutes les tenues, une à la fois, pour qu'aucune arrivée de zombie ne fasse d'à-coup */
  var att=null;PP.mort.prepare=function(){if(att)return;att=[];[0,1,2,3].forEach(function(v){['n','f','g'].forEach(function(t){[0,1].forEach(function(l){att.push([t+v+v,{g:t==='g',fin:t==='f',v:v,h:v},l])})})});
    (function un(){var q=att.shift();if(!q)return;prend(q[0],q[1],q[2]);setTimeout(un,70)})()};
  PP.mort.formes=formes;
})();

/* Pixel Pause — chapeaux, lunettes, bijoux, sacs et tenues spéciales du perso (v10). S'ajoute à perso-corps.js. */
(function(){
  'use strict';
  var C=window.PPCorps,S=window.PPS,O=C.outils,D=C.D,u=O.u,moins=O.moins,et=O.et,sst=O.sst,PI=Math.PI,ma=Math.max,mi=Math.min,ab=Math.abs,sn=Math.sin,cs=Math.cos;
  var boule=S.boule,boudin=S.boudin,bloc=S.bloc,anneau=S.anneau,plan=S.plan,mir=S.miroir,tour=S.tourne,meche=S.meche;
  var TR=[1,0,0,0,0,1,0,0,0,0,1,0,0,D.head+D.hc,0,1];
  /* pièce posée sur la tête (repère : centre du crâne) */
  function tete(q,cle,f,box,g){return O.piece(q,'t'+cle,function(){return {ops:f(),box:box||[-.4,-.12,-.6,.4,.5,.42],g:g==null?1:g,w:O.fixe(9),tr:TR,net:1,lum:function(x,y,z,a,b){return .9+.1*b}}})}
  function dos(q,cle,f,box,g){return O.piece(q,'d'+cle,function(){return {ops:f(),box:box,g:g==null?1:g,w:O.fixe(0),sans:1}})}
  function buste(q,cle,f,box,g,f2){return O.piece(q,'b'+cle,function(){return {ops:f(),box:box,g:g==null?1:g,f:f2||1,w:O.PO.haut,sans:1}})}
  /* calotte de chapeau : dessus rond, coupé net en bas */
  function cal(rx,ry,rz,y,bas){return [u(boule(0,y,.02,rx,ry,rz)),et(plan(0,-1,0,-bas),.012)]}
  function ton(c,k){c=c.clone();return c.r*.3+c.g*.55+c.b*.15<.03?c.lerp(new window.THREE.Color(0xffffff),(1-k)*.22):c.multiplyScalar(k)}
  C.ton=ton;
  C.coiffe={
    casquette:function(q,add,c,co){var d=ton(c,.72);
      add(tete(q,'casq',function(){return cal(.296,.285,.3,.06,.075).concat([moins(function(x,y,z){return ma(ab(ab(Math.atan2(x,z-.02)%(PI/3))-0)*.2-.0022,-(boule(0,.06,.02,.293,.282,.297)(x,y,z)))},0)])}),c,.8);
      add(tete(q,'visi',function(){return [u(function(x,y,z){var Y=y-.092-(z+.27)*.16+x*x*1.1,d=Math.sqrt(x*x*1.06+(z+.2)*(z+.2)*.82)-.215;var a=ma(d,z+.14),b=ab(Y)-.004,p=ma(a+.007,0),o=ma(b+.007,0);return (Math.sqrt(p*p+o*o)+mi(ma(a,b)+.007,0)-.009)*.8})]},[-.27,-.05,-.5,.27,.17,-.08]),d,.75);
      add(tete(q,'casqb',function(){return [u(boule(0,.345,.02,.022,.012,.022)),u(tour(bloc(0,0,0,.047,.036,.012,.01),0,.2,-.253,.42,0,0))]},[-.08,.1,-.31,.08,.38,.06],2),d,.7);
      add(tete(q,'casqp',function(){return [-1,1].map(function(s){return u(tour(bloc(s*.0135,0,0,.0075,.021,.012,.004),0,.2,-.261,.42,0,0))})},[-.05,.15,-.31,.05,.25,-.2],2),co.lisere(c),.6)},
    bonnet:function(q,add,c,co){add(tete(q,'bon',function(){var f=S.champ(cal(.295,.32,.298,.05,.08));return [u(function(x,y,z){return f(x,y,z)-.0045*ab(sn(Math.atan2(x,z-.02)*17))*sst(.38,.3,y)})]}),c,.95);
      add(tete(q,'bonr',function(){var f=anneau(0,.092,.02,.287,.021,1,-.06,.034);return [u(function(x,y,z){return f(x,y,z)-.004*sn(Math.atan2(x,z-.02)*44)})]}),ton(c,.78),.95);
      add(tete(q,'pomp',function(){var o=[u(boule(0,.42,.02,.05,.05,.05))],i;for(i=0;i<26;i++){var y=1-2*(i+.5)/26,a=i*2.4,r=Math.sqrt(1-y*y);o.push(u(boule(cs(a)*r*.05,.42+y*.05,.02+sn(a)*r*.05,.024),.006))}return o},[-.1,.32,-.08,.1,.52,.12],2),co.top2,.95)},
    chapeau:function(q,add,c,co){add(tete(q,'chap',function(){return [u(boudin([0,.15,.02],[0,.27,.02],.243,.205)),moins(boule(0,.5,.02,.07,.06,.2),.05),moins(mir(boule(.2,.44,-.17,.09,.1,.1)),.04),et(plan(0,-1,0,-.09),.01)]}),c,.85);
      add(tete(q,'chapb',function(){return [u(function(x,y,z){z-=.02;var r=Math.sqrt(x*x+z*z*.9),Y=y-.096-x*x*.28+sst(.0,-.42,z)*.03,a=r-.405,p=ma(a+.008,0),o=ma(ab(Y)-.002,0);return (Math.sqrt(p*p+o*o)+mi(ma(a+.008,ab(Y)-.002),0)-.009)*.85})]},[-.45,.04,-.46,.45,.2,.5]),c,.85);
      add(tete(q,'chapr',function(){return [u(anneau(0,.132,.02,.247,.008,1,0,.022))]}),co.contre(c),.6)},
    beret:function(q,add,c){add(tete(q,'beret',function(){return [u(tour(boule(0,0,0,.33,.085,.32),.035,.205,.03,.08,0,-.2)),u(anneau(0,.115,.02,.272,.022,1,-.08,.012),.03),u(boudin([.05,.28,.03],[.06,.325,.03],.01,.009),.006)]}),c,.95)},
    bob:function(q,add,c){add(tete(q,'bob',function(){return [u(boudin([0,.14,.02],[0,.21,.02],.262,.225)),et(plan(0,1,0,.345),.045),u(function(x,y,z){z-=.02;var r=Math.sqrt(x*x+z*z),t=(.13-y),R=.272+t*.62;return ma(ab(r-R)*.85-.009,ab(y-.075)-.062)},.02),et(plan(0,-1,0,-.012),.006)]}),c,.88);
      add(tete(q,'bobl',function(){return [u(anneau(0,.128,.02,.27,.0055,1,0,.004)),u(anneau(0,.045,.02,.33,.0045,1,0,.001)),u(anneau(0,.075,.02,.311,.0045,1,0,.001))]}),ton(c,.75),.85)},
    bandana:function(q,add,c){add(tete(q,'band',function(){return [u(anneau(0,.105,.018,.274,.014,1,-.12,.032)),u(boule(0,.085,.31,.04,.035,.03),.012),u(mir(meche([[.01,.08,.32,.02],[.05,.02,.36,.03],[.07,-.08,.35,.012]])),.006)]},[-.4,-.12,-.35,.4,.25,.42]),c,.85);
      add(tete(q,'bandp',function(){var o=[],i;for(i=0;i<11;i++){var a=(i-5)*.42;o.push(u(boule(sn(a)*.29,.105-cs(a)*.033+(i%2?.016:-.012),.018-cs(a)*.29,.0105)))}return o},[-.33,0,-.33,.33,.2,.33],2),0xf4f1ea,.8)},
    casque:function(q,add,c,co){add(tete(q,'casA',function(){return [u(tour(anneau(0,0,0,.31,.021,1,0,.02),0,.02,.01,PI/2,0,0)),et(plan(0,-1,0,0),.01)]},[-.38,-.02,-.08,.38,.42,.1]),c,.5);
      add(tete(q,'casO',function(){return [u(mir(tour(function(x,y,z){var r=Math.sqrt(y*y+z*z*1.1)-.082,b=ab(x)-.022,p=ma(r+.02,0),o=ma(b+.02,0);return Math.sqrt(p*p+o*o)+mi(ma(r,b)+.02,0)-.02},.315,-.02,.015,0,0,.06)))]},[-.4,-.14,-.12,.4,.12,.14]),c,.45);
      add(tete(q,'casM',function(){return [u(mir(function(x,y,z){y+=.02;z-=.015;var r=Math.sqrt(y*y+z*z*1.1),q=r-.06,b=ab(x-.283);return Math.sqrt(q*q+b*b)-.026}))]},[-.36,-.14,-.12,.36,.12,.14]),0x24202a,.9);
      add(tete(q,'casL',function(){return [u(mir(function(x,y,z){y+=.02;z-=.015;var r=Math.sqrt(y*y+z*z*1.1)-.05,b=x-.334;return Math.sqrt(r*r+b*b)-.006})),u(mir(bloc(.336,-.02,.003,.006,.02,.006,.003))),u(mir(bloc(.336,-.02,.027,.006,.02,.006,.003)))]},[-.36,-.14,-.12,.36,.12,.14],2),co.lisere(c),.4,0,.5)},
    couronne:function(q,add){add(tete(q,'cour',function(){return [u(function(x,y,z){z-=.02;var r=Math.sqrt(x*x+z*z),a=Math.atan2(x,-z),k=ab(((a/(2*PI)*8+8.5)%1)-.5)*2,R=.235+(y-.2)*.28;return ma(ma(ab(r-R)-.011,.17-y),(y-(.22+.135*(1-k)))*.72)-.003})].concat([0,1,2,3,4,5,6,7].map(function(i){var a=i*PI/4;return u(boule(sn(a)*.283,.362,.02-cs(a)*.283,.0185),.006)}),[u(anneau(0,.183,.02,.233,.014,1),.004)])},[-.34,.13,-.32,.34,.42,.36]),0xe2ae2a,.24,hdm);
      add(tete(q,'courj',function(){return [0,2,4,6].map(function(i){var a=i*PI/4;return u(boule(sn(a)*.25,.232,.02-cs(a)*.25,.018,.021,.018))})},[-.3,.18,-.28,.3,.28,.32],2),0xe0301c,.15,.1,.15);
      add(tete(q,'courk',function(){return [1,3,5,7].map(function(i){var a=i*PI/4;return u(boule(sn(a)*.25,.228,.02-cs(a)*.25,.013,.016,.013))})},[-.3,.18,-.28,.3,.28,.32],2),0x2f7dff,.15,.1,.15)},
    masque:function(q,add,c,co){add(tete(q,'masq',function(){var F=S.champ(O.crane('rond'));return [u(function(x,y,z){var X=ab(x),h=.062+.03*sst(.08,.2,X)-.02*sst(.06,0,X),d=ma(ab(y-.006-sst(.1,.22,X)*.025)-h,X-.225);var k=ma(F(x,y,z)-.013,ma(d,z+.05));return k}),moins(mir(tour(boule(0,0,0,.056,.045,.3),.094,-.004,-.2,0,0,.12)),.008)]},[-.3,-.12,-.36,.3,.16,.0]),c,.6);
      add(tete(q,'masqb',function(){return [u(anneau(0,.02,.014,.273,.007,1,0,.012)),et(plan(0,0,-1,.07),.004)]}),ton(c,.8),.8)},
    cornes:function(q,add,c){add(tete(q,'corn',function(){return [u(mir(meche([[.12,.22,-.06,.052],[.19,.33,-.08,.043],[.2,.44,-.11,.026],[.165,.52,-.13,.004]])))]},[-.3,.12,-.2,.3,.56,.04]),c,.4);
      add(tete(q,'cornb',function(){return [u(mir(tour(anneau(0,0,0,.05,.012,1),.135,.245,-.065,0,0,-.55))),u(mir(tour(anneau(0,0,0,.045,.009,1),.165,.29,-.072,0,0,-.5)))]},[-.25,.15,-.2,.25,.36,.06],2),ton(c,.6),.5)},
    aureole:function(q,add,c,co,X){var T=X.T,o=X.m(new T.TorusGeometry(.15,.018,10,40),X.lueur(0xffdf6a,1.1),0,.36,0,X.os(X.H));o.rotation.x=PI/2;var p=o.parent;X.anims.push(function(t){p.position.y=sn(t*2)*.012})},
    oreilles:function(q,add,c,co){function f(e,z){return function(){return [u(mir(function(x,y,Z){x-=.165;y-=.3;var a=x*.94+y*.34,b=-x*.34+y*.94;Z-=.0;var h=(b+.11)/.24;if(h<0)h=0;var w=(.1-e)*(1-h*.86);return ma((Math.sqrt(a*a+Z*Z*2.6+.0002)-w)*.72,ma(-b-.11,b-.13+e))-.006})),moins(mir(tour(boule(0,0,0,.05,.11,.03),.17,.3,-.055,0,0,-.35)),.01)]}}
      add(tete(q,'chat',f(0),[-.34,.12,-.14,.34,.5,.14]),c,.9);add(tete(q,'chatb',function(){return [u(mir(tour(boule(0,0,0,.046,.09,.012),.168,.296,-.022,0,0,-.35)))]},[-.34,.12,-.14,.34,.5,.14],2),0xf4a8bc,.85)}
  };
  var hdm=.7;

  /* ================= lunettes (repère d'avant : crâne .205, X.H) ================= */
  C.lunettes=function(gl,X,mon){var T=X.T,m=X.m,H=X.H,avi=gl==='aviateur',or=avi?X.gold:mon,sol=gl==='soleil'||avi,verre=sol?X.M(gl==='soleil'?0x15161c:0x3a2c1c,.08,.3):new T.MeshStandardMaterial({color:0xcfe6f6,transparent:true,opacity:.22,roughness:.05,depthWrite:false});
    if(gl==='ski'){var g=lat(T,[[.214,-.058],[.232,-.045],[.236,.045],[.216,.06]],PI*.62,PI*.76);m(g,deux(X.M(0xff8a1c,.12,.4)),0,.005,.0,H);[[-.058,.214],[.06,.216]].forEach(function(b){var t=m(new T.TorusGeometry(b[1]+.006,.013,8,40,PI*.76),mon,0,.005+b[0],0,H);t.rotation.set(PI/2,0,PI*.12+PI)});m(lat(T,[[.212,-.022],[.216,-.02],[.216,.024],[.212,.026]],0,PI*2),deux(X.M(0x24202a,.9)),0,.005,.006,H);return}
    [-1,1].forEach(function(s){var q=new T.Group();q.position.set(s*.073,-.002,-.207);q.rotation.y=s*.2;H.add(q);
      var sh=new T.Shape(),w=.052,h=.048,k,pts=[];for(k=0;k<40;k++){var a=k/40*PI*2,x=cs(a),y=sn(a),n=gl==='carrees'||gl==='soleil'?4.5:2.2,r=Math.pow(Math.pow(ab(x),n)+Math.pow(ab(y),n),-1/n);x*=r*w;y*=r*h*(gl==='carrees'?.82:gl==='soleil'?.86:1);if(avi){x+=s*(-y)*.16;if(y>0)y*=.8;else y*=1.08}pts.push(new T.Vector3(x,y,0))}
      var cv=new T.CatmullRomCurve3(pts,true);m(new T.TubeGeometry(cv,60,avi?.0045:gl==='soleil'?.0095:.0075,8,true),or,0,0,0,q);
      pts.forEach(function(p,i){i?sh.lineTo(p.x,p.y):sh.moveTo(p.x,p.y)});var v=m(new T.ShapeGeometry(sh),deux(verre),0,0,-.001,q);v.castShadow=false;
      var b=m(new T.BoxGeometry(avi?.006:.011,avi?.006:.014,.19),or,s*.176,.012,-.1,H);b.rotation.y=s*.28});
    m(new T.CapsuleGeometry(avi?.004:.006,.03,4,8),or,0,.012,-.217,H).rotation.z=PI/2;if(avi)m(new T.CapsuleGeometry(.004,.034,4,8),or,0,.03,-.215,H).rotation.z=PI/2};
  function lat(T,p,a,b){return new T.LatheGeometry(p.map(function(q){return new T.Vector2(q[0],q[1])}),44,a||0,b||PI*2)}
  function deux(m){m=m.clone();m.side=2;return m}

  /* ================= autour du cou ================= */
  function dv(X,y,e){return X.zAt(0,(y-D.ty+.03)/.8,e||0)*.84}/* profondeur de la poitrine à cette hauteur */
  C.auCou=function(k,X,q,add){var c=X.acc.color,z=function(y,e){return dv(X,y,e)};
    function collier(cle,ray,bas,n,pas){return buste(q,cle+Math.round(z(1.25)*1e3),function(){var o=[],i;for(i=0;i<n;i++){var a=i/n*PI*2,cz=cs(a),av=ma(0,cz),y=1.4-av*av*bas;o.push(u(boule(sn(a)*(.1-av*.012),y,-cz*(cz>0?-z(y,.012):.08)*(cz>0?1:1),ray)))}return o},[-.16,1.15,-.3,.16,1.46,.14],2)}
    if(k==='chaine'){add(collier('chaine',.0095,.14,44),0xe2ae2a,.22,.7);add(buste(q,'pend'+Math.round(z(1.25)*1e3),function(){var Z=z(1.225,.016);return [u(tour(bloc(0,0,0,.034,.034,.009,.008),0,1.222,Z,0,0,0)),moins(bloc(-.0105,1.222,Z-.012,.0055,.016,.008,.002),0),moins(bloc(.0105,1.222,Z-.012,.0055,.016,.008,.002),0)]},[-.06,1.16,-.32,.06,1.3,-.08],2),0xe2ae2a,.22,.7)}
    else if(k==='perles')add(collier('perles',.0165,.07,24),0xf8f2e6,.18,.05);
    else if(k==='echarpe'){add(buste(q,'echa',function(){var f=S.champ([u(anneau(0,1.415,.0,.112,.043,.95,-.16,.01)),u(anneau(0,1.45,.01,.1,.034,.95,.12,.006),.01)]);return [u(function(x,y,z){return f(x,y,z)-.004*sn(Math.atan2(x,z)*3+y*160)})]},[-.2,1.3,-.2,.2,1.55,.2]),c,.95);
      add(buste(q,'echp',function(){return [u(tour(bloc(0,0,0,.046,.15,.016,.014),.055,1.235,-.225,-.06,0,.08)),u(bloc(.045,1.375,-.16,.04,.035,.035,.025),.02)].concat([-2,-1,0,1,2].map(function(i){return u(boudin([.067+i*.018,1.09,-.215],[.068+i*.019,1.055,-.214],.0075,.006),.003)}))},[-.05,1.0,-.29,.16,1.45,-.08],2),c,.95);
      add(buste(q,'echr',function(){return [1.15,1.19].map(function(y){return u(tour(bloc(0,0,0,.048,.009,.0185,.004),.06,y,-.225,-.06,0,.08))})},[-.05,1.1,-.29,.16,1.24,-.15],2),C.ton(c,.6),.95)}
    else if(k==='noeud'){var Z=z(1.33,.02);add(buste(q,'noeud',function(){return [u(mir(function(x,y,z){y-=1.345;z+=.155;var w=.016+ma(0,x)*.62;return ma(ma(ab(y)-w,ab(z)-.016-x*.12),x-.068)*.8-.006})),u(boule(0,1.345,-.165,.018,.02,.016))]},[-.1,1.27,-.22,.1,1.42,-.1],2),c,.5)}
    else if(k==='cravate'){add(buste(q,'crav'+Math.round(z(1.1)*1e3),function(){return [u(function(x,y,z0){var t=(1.335-y)/.35,w=.017+.021*sst(0,.85,t)-ma(0,t-.88)*.32;return ma(ma(ab(x)-w,ma(y-1.335,.985-y)),ab(z0-z(y,.012))-.007)*.8-.002}),u(boule(0,1.345,z(1.33,.016),.024,.023,.018))]},[-.07,.95,-.32,.07,1.4,-.05],2),c,.55)}
    else if(k==='boucles'){[-1,1].forEach(function(s){X.m(new X.T.TorusGeometry(.02,.0052,8,20),X.gold,s*.213,-.075,.018,X.H).rotation.y=PI/2})}};

  /* ================= dans le dos ================= */
  function bret(X,q,add,c){add(buste(q,'bret',function(){return [u(mir(meche([[.1,.95,.17,.017],[.125,1.2,.19,.019],[.115,1.4,.05,.021],[.118,1.34,-.13,.02],[.135,1.15,-.185,.018],[.17,1.0,-.1,.015],[.15,.95,.1,.014]])))]},[-.24,.86,-.28,.24,1.5,.28]),c,.7)}
  C.auDos=function(k,X,q,add){var c=X.acc.color,T=X.T,m=X.m,tx=X.torso;
    if(k==='sac'){bret(X,q,add,C.ton(c,.6));add(dos(q,'sac',function(){return [u(bloc(0,1.14,.255,.155,.185,.082,.06)),u(anneau(0,1.35,.24,.035,.011,1),.006)]},[-.22,.9,.1,.22,1.42,.4]),c,.8);add(dos(q,'sacp',function(){return [u(bloc(0,1.05,.335,.12,.075,.035,.028)),u(mir(bloc(.165,1.05,.25,.026,.065,.05,.022)))]},[-.22,.92,.15,.22,1.18,.42]),C.ton(c,.78),.8);
      add(dos(q,'sacz',function(){return [u(bloc(0,1.105,.366,.1,.005,.008,.003)),u(boudin([.085,1.1,.375],[.085,1.065,.378],.006,.008)),u(bloc(-.0135,1.2,.338,.0085,.026,.007,.003)),u(bloc(.0135,1.2,.338,.0085,.026,.007,.003))]},[-.13,1.02,.3,.13,1.26,.42],2),X.co.lisere(c),.5)}
    else if(k==='cape')X.cape(X.acc);
    else if(k==='ailes'||k==='ailesor'){var w=k==='ailes'?X.M(0xfbf9f4,.7):X.M(0xe8b923,.25,.75);[-1,1].forEach(function(s){aile(X,s,w,.52,k==='ailes'?1.1:1.22)})}
    else if(k==='bouclier'){add(dos(q,'boua',function(){return [u(tour(boule(0,0,0,.27,.27,.05),0,1.14,.225,0,0,0))]},[-.3,.85,.14,.3,1.43,.3]),c,.45);add(dos(q,'boub',function(){return [u(tour(anneau(0,0,0,.262,.02,1),0,1.14,.228,PI/2,0,0)),u(boule(0,1.14,.27,.062,.062,.032))]},[-.31,.84,.14,.31,1.44,.33]),0xc9ccd4,.25,.75);
      add(dos(q,'bouc',function(){return [u(bloc(-.0,1.14,.258,.022,.22,.014,.006)),u(bloc(-.0,1.14,.258,.22,.022,.014,.006))]},[-.25,.88,.18,.25,1.4,.3],2),C.ton(c,.55),.5)}
    else if(k==='guitare'){var b=function(o,r,cle,bx,co,ro){add(dos(q,cle,function(){return o().map(function(x){return {o:x.o,k:x.k,f:tour(x.f,0,1.1,.235,0,0,.62)}})},bx||[-.42,.72,.14,.42,1.72,.36],r),co,ro)};
      b(function(){return [u(function(x,y,z){var d=mi(Math.sqrt(x*x+(y+.13)*(y+.13))-.135,Math.sqrt(x*x+(y-.055)*(y-.055))-.1),h=ma(.09-ab((Math.sqrt(x*x+(y+.13)*(y+.13))-.135)-(Math.sqrt(x*x+(y-.055)*(y-.055))-.1)),0)/.09;d-=h*h*.0225;var a=d+.012,e=ab(z)-.026,p=ma(a,0),o=ma(e,0);return Math.sqrt(p*p+o*o)+mi(ma(a,e),0)-.012})]},1,'guiA',null,c,.3);
      b(function(){return [u(bloc(0,.34,.012,.02,.25,.013,.006)),u(bloc(0,.6,.006,.03,.055,.012,.008)),u(mir(boudin([.03,.58,.006],[.048,.58,.006],.008,.009))),u(mir(boudin([.03,.62,.006],[.048,.62,.006],.008,.009))),u(bloc(0,-.17,.036,.045,.012,.01,.004))]},2,'guiB',null,0x4a2c18,.5);
      b(function(){return [u(boule(0,-.03,.03,.042,.042,.014))]},2,'guiC',null,0x140e0a,.6);bandou(X,q,add,0x2a241e)}
    else if(k==='skate'){var r=function(o,cle,co,ro,g){add(dos(q,cle,function(){return o().map(function(x){return {o:x.o,k:x.k,f:tour(x.f,0,1.13,.235,.1,0,.5)}})},[-.36,.66,.1,.36,1.6,.4],g),co,ro)};
      r(function(){return [u(function(x,y,z){var Y=ma(0,ab(y)-.26),d=Math.sqrt(x*x+Y*Y)-.1,Z=z+ma(0,ab(y)-.27)*ma(0,ab(y)-.27)*3,a=d+.008,e=ab(Z)-.004,p=ma(a,0),o=ma(e,0);return (Math.sqrt(p*p+o*o)+mi(ma(a,e),0)-.008)*.85})]},'skaA',c,.5,1);
      r(function(){return [-1,1].reduce(function(l,e){return l.concat([u(mir(tour(anneau(0,0,0,.017,.0135,1,0,.012),.077,e*.215,.05,0,0,PI/2)))])},[])},'skaB',0xf6e27a,.5,2);
      r(function(){return [-1,1].reduce(function(l,e){return l.concat([u(boudin([-.06,e*.215,.045],[.06,e*.215,.045],.009,.009)),u(bloc(0,e*.215,.025,.03,.03,.014,.005))])},[])},'skaC',0xb8bcc4,.3,2);bandou(X,q,add,0x2a241e)}
    else if(k==='jetpack'){bret(X,q,add,0x2a241e);add(dos(q,'jetA',function(){return [u(mir(boudin([.09,1.02,.25],[.09,1.24,.25],.076,.076)))]},[-.2,.9,.12,.2,1.36,.36]),0xe6e8ec,.28,.5);add(dos(q,'jetB',function(){return [u(mir(boudin([.09,1.27,.25],[.09,1.38,.25],.079,.016))),et(plan(0,-1,0,-1.25),.004)]},[-.2,1.2,.12,.2,1.44,.36]),0xe0301c,.35);
      add(dos(q,'jetC',function(){return [u(mir(boudin([.09,.955,.25],[.09,.89,.25],.045,.066))),et(plan(0,-1,0,-.89),.005),u(bloc(0,1.13,.24,.045,.11,.05,.02)),u(mir(anneau(.09,1.06,.25,.077,.008,1))),u(mir(anneau(.09,1.2,.25,.077,.008,1)))]},[-.2,.84,.12,.2,1.3,.36]),0x33302f,.5,.3);
      [-1,1].forEach(function(s){var f=X.os(X.root,s*.09,.88,.25),l=X.lueur(0xffb02a,1.4),b=X.lueur(0xfff2b0,1.8);X.root.remove(f);tx.add(f);f.position.set(s*.11,.09,.3);var a=m(new T.ConeGeometry(.05,.2,14),l,0,-.1,0,f);a.rotation.x=PI;var d=m(new T.ConeGeometry(.028,.12,12),b,0,-.06,-.02,f);d.rotation.x=PI;X.anims.push(function(t){f.scale.set(1,1+sn(t*31+s)*.22,1)})})}
    else if(k==='katana'){var n=function(o,cle,co,ro,me){add(dos(q,cle,function(){return o().map(function(x){return {o:x.o,k:x.k,f:tour(x.f,0,1.14,.215,0,0,-.75)}})},[-.5,.64,.12,.5,1.66,.32],2),co,ro,me)};
      n(function(){return [u(S.plat(meche([[.0,-.42,0,.022],[.018,-.1,0,.024],[0,.2,0,.026]]),0,.72))]},'katA',c,.25);n(function(){return [u(S.plat(boudin([0,.225,0],[-.03,.45,0],.02,.021),0,.8))]},'katB',0x2a241e,.9);
      n(function(){return [u(bloc(0,.212,0,.045,.0075,.036,.006)),u(boule(-.031,.46,0,.021,.012,.018)),u(bloc(.017,-.1,0,.027,.01,.021,.005)),u(bloc(0,-.425,0,.024,.014,.018,.007))]},'katC',0xe2ae2a,.25,.7);bandou(X,q,add,C.ton(c,.6))}};
  /* bandoulière en travers du torse */
  function bandou(X,q,add,c){add(buste(q,'bandou'+Math.round(dv(X,1.2)*1e3),function(){var P=[],i;for(i=0;i<=8;i++){var t=i/8,x=-.17+t*.33,y=.98+t*.42;P.push([x,y,i===8?-.06:i===0?-.09:dv(X,y,.004)*Math.sqrt(ma(.15,1-x*x/.045)),.017])}return [u(meche(P)),u(meche([[.16,1.4,-.06,.017],[.13,1.42,.06,.017],[-.02,1.25,.18,.017]]))]},[-.24,.9,-.3,.24,1.5,.26],1),c,.7)}
  C.bandou=bandou;
  /* aile de plumes : trois rangées de plumes effilées sur un os qui bat doucement */
  function aile(X,s,mat,y,k){var T=X.T,m=X.m,wg=X.os(X.torso,s*.07,y,.2);wg.scale.setScalar(k||1);
    var ax=.27,ay=.24,os1=m(new T.CapsuleGeometry(.032,.33,6,12),mat,s*ax/2,ay/2,0,wg);os1.rotation.z=-s*Math.atan2(ax,ay);
    [[10,.52,.056,0],[8,.35,.052,-.022],[7,.2,.046,-.04]].forEach(function(r){for(var f=0;f<r[0];f++){var u=f/(r[0]-1),L=r[1]*(.55+.45*sn(PI*(.12+.62*u))),an=-1.62+u*1.95,cx=cs(an),cy=sn(an),fe=m(new T.SphereGeometry(1,12,10),mat,s*(ax*u+cx*L*.48),ay*u+cy*L*.48,r[3]-f*.0012,wg);
      fe.scale.set(r[2],L*.54,.015);fe.rotation.z=Math.atan2(cy,s*cx)-PI/2}});
    wg.rotation.y=-s*.35;X.anims.push(function(t){wg.rotation.y=-s*(.35+sn(t*2.1)*.16);wg.rotation.z=s*sn(t*2.1)*.05})}
  /* cape : un vrai drapé qui ondule */
  C.cape=function(X){return function(mat){var T=X.T,ge=new T.PlaneGeometry(1,1,22,16),p=ge.attributes.position,b0=[],i;for(i=0;i<p.count;i++)b0.push(p.getX(i)*2,.5-p.getY(i));
    function pose(t){for(i=0;i<p.count;i++){var u=b0[i*2],v=b0[i*2+1],w=.2+v*.17,pl=sn(u*9+v*1.5)*.026*v,on=sn(t*1.9-v*3.2+u*1.3)*.05*v*v;p.setXYZ(i,sn(u*1.25)*w*1.12,.7-v*1.12+ab(u)*.03,.13-.09*Math.pow(ab(u),3)+cs(u*1.25)*w*.52+pl+v*v*.13+on)}p.needsUpdate=true}
    pose(0);ge.computeVertexNormals();var c=mat.clone();c.side=2;var o=X.m(ge,c,0,0,0,X.torso);o.userData.seul=true;X.anims.push(function(t){pose(t);ge.computeVertexNormals()});
    X.add(buste(X.q,'broche',function(){return [u(mir(boule(.1,1.355,-.115,.026,.026,.016))),u(meche([[-.1,1.35,-.12,.0085],[0,1.31,-.19,.0085],[.1,1.35,-.12,.0085]]))]},[-.15,1.25,-.26,.15,1.42,-.06],2),0xe2ae2a,.25,.7)}};

  /* ================= hauts de la boutique ================= */
  C.speciaux={
    kimono:function(q,A,X){A.haut('kimo',{e:.014,m:1,r:[.084,.088,.104],plis:.004,ev:.09,v:1.19,enc:.09,bas:.72});A.add(O.poignet(q,'kimo',.452,.092,.0135,.012),A.co.top2,.8);A.add(PCbras(q),A.co.skin,.6);
      A.add(buste(q,'kimoS',function(){return [u(S.plat(boudin([0,1.0,0],[0,1.3,0],.155,.165),0,.78))]},[-.2,.8,-.2,.2,1.48,.2]),A.co.skin,.6);
      A.add(buste(q,'kimoC',function(){var t=S.champ(O.tronc(.014,0));function b(s,e){return function(x,y,z){x*=s;var c=.075-(1.38-y)*.42;return ma(ma(t(x*s,y,z)-e,ab(x-c)*.9-.024),ma(ma(y-1.375,s>0?1.0-y:-.012-x),z+.03))}}return [u(b(1,.012)),u(b(-1,.017)),u(anneau(0,1.385,.02,.1,.02,.95,-.3,.014),.004)]},[-.22,.98,-.28,.22,1.46,.17],2),A.co.top2,.7);
      A.add(buste(q,'kimoO',function(){var f=anneau(0,.985,0,.186,.014,.82,0,.055);return [u(f),u(bloc(0,.985,.19,.09,.062,.035,.02)),u(mir(tour(bloc(0,0,0,.03,.1,.012,.01),.05,.9,.2,.12,0,.2)))]},[-.26,.76,-.24,.26,1.08,.28]),A.co.top2,.75);
      A.add(buste(q,'kimoG',function(){return [u(anneau(0,.985,0,.2,.0075,.82,0,.004)),u(bloc(0,.985,.19,.024,.07,.043,.012))]},[-.26,.88,-.24,.26,1.08,.28],2),0xe2ae2a,.3,.6)},
    combi:function(q,A,X){var b=0xf0f1f4,g=0xaeb4c0;A.add(C.haut(q,'combi',{e:.026,bl:.006,m:1,r:[.095,.088,.078],bas:.8,plis:.006}),b,.55);
      A.add(buste(q,'combG',function(){return [u(anneau(0,1.4,0,.105,.028,.95,-.1,.008)),u(anneau(0,.83,0,.185,.02,.82,0,.014)),u(bloc(0,1.17,-.208,.09,.066,.03,.016))]},[-.25,.76,-.28,.25,1.47,.24]),g,.45,.2);
      A.add(O.poignet(q,'cb1',.42,.066,.014,.014),g,.45,.2);A.add(O.poignet(q,'cb2',.15,.092,.0065,.008),0xff6a2a,.5,0,.15);A.add(O.poignet(q,'cb3',.3,.082,.0065,.005),g,.5);
      [[-.04,1.19,.034,.026,0x2fd8a0],[.028,1.2,.0105,.0105,0xff3a2a],[.052,1.2,.0105,.0105,0xffc23a],[.04,1.165,.026,.006,0x3fa9ff],[-.04,1.14,.03,.005,0x3a3a44]].forEach(function(p,i){A.add(buste(q,'cbt'+i,function(){return [u(bloc(p[0],p[1],-.236,p[2],p[3],.008,.004))]},[-.09,1.1,-.26,.09,1.24,-.21],2,.8),p[4],.3,0,i<4?.7:0)});
      if(X.a.back==='aucun'){A.add(dos(q,'cbs',function(){return [u(bloc(0,1.16,.25,.145,.18,.07,.04))]},[-.2,.92,.12,.2,1.4,.36]),b,.5);A.add(dos(q,'cbs2',function(){return [u(bloc(0,1.24,.32,.09,.045,.018,.012)),u(mir(meche([[.1,1.02,.29,.014],[.23,1.02,.16,.014],[.21,1.1,-.08,.014],[.085,1.13,-.215,.014]])))]},[-.28,.94,-.28,.28,1.32,.37]),g,.5)}},
    armure:function(q,A,X){var ac=0xb4b9c6,or=0xe2ae2a,no=0x34343e;A.add(C.haut(q,'arms',{e:.006,m:1,r:[.074,.064,.054],bas:.82}),no,.6,.3);
      A.add(buste(q,'armP',function(){return O.tronc(.028,0).concat([u(mir(boule(.075,1.24,-.135,.095,.085,.075)),.03),et(plan(0,-1,0,-.99),.01),et(plan(0,1,0,1.385),.02),moins(boule(0,1.46,-.02,.115,.13,.13),.01),moins(mir(boule(.262,1.31,0,.085,.15,.2)),.015)])},[-.28,.95,-.3,.28,1.42,.26]),ac,.28,.75);
      A.add(buste(q,'armO',function(){return [u(anneau(0,1.0,0,.197,.012,.84,0,.006)),u(anneau(0,1.385,-.005,.112,.014,.95,-.2,.006)),u(boudin([0,1.02,-.186],[0,1.2,-.212],.009,.009))]},[-.25,.95,-.28,.25,1.45,.24],2),or,.25,.75);
      A.add(buste(q,'armJ',function(){return [u(tour(bloc(0,0,0,.03,.03,.02,.006),0,1.265,-.205,0,0,PI/4))]},[-.06,1.2,-.26,.06,1.33,-.16],2),0x3fe0ff,.15,0,.7);
      A.add(O.piece(q,'armE',function(){return {ops:[u(mir(function(x,y,z){var a=mi(mi(boule(.235,1.345,0,.115,.075,.105)(x,y,z),boule(.268,1.3,0,.107,.072,.1)(x,y,z)),boule(.295,1.255,0,.097,.066,.092)(x,y,z));return a})),et(function(x,y,z){return -((ab(x)-D.sx)*-.58-(y-1.2)*-.81)},.01)],box:[-.42,1.12,-.14,.42,1.45,.14],g:1,sans:1,w:function(x,y,z,o){o.push(0,.35,x<0?1:2,.65,0,0,0,0)}}}),ac,.28,.75);
      A.add(O.poignet(q,'arg',.36,.06,.012,.05),ac,.28,.75);A.add(O.poignet(q,'argo',.305,.066,.0075,.004),or,.25,.75);A.add(O.poignet(q,'argc',.235,.056,.024,.012),ac,.3,.75);
      A.add(buste(q,'armT',function(){return [u(function(x,y,z){var t=(.96-y)/.2,R=.185+t*.055,r=Math.sqrt(x*x+z*z*1.45),a=Math.atan2(x,z)/(2*PI)*8+8,k=ab((a%1)-.5)*2;return ma(ma(ab(r-R)-.009,y-.965),(.775+k*.04-y)*.8)*.8-.003}),moins(function(x,y,z){var a=Math.atan2(x,z)/(2*PI)*8+8,k=ab((a+.5)%1-.5);return k*.8-.022+ma(0,y-.94)},0)]},[-.32,.72,-.28,.32,1.0,.28]),ac,.3,.75);
      A.add(buste(q,'armC',function(){return [u(anneau(0,.965,0,.188,.014,.83,0,.016))]},[-.24,.9,-.24,.24,1.03,.24]),0x5a3a22,.7)}
  };
  function PCbras(q){return C.brasNus(q)}
})();

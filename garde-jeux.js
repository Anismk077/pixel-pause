/* Pixel Pause — DEFEND MONTREUIL : les deux mini-jeux qui ont leur propre terrain (les deux autres, Boss en série et Au choix, sont dans garde.js).
   Chaque jeu : neuf(difficulté, vertical, hasard), pas, dessin, haut (à droite du bandeau), souris, touche (facultatif), auto (le robot des aperçus). */
window.PP_GARDE_JEUX=function(H){
  'use strict';
  var RU=PP_REFLEX.u,big=RU.big,lab=RU.lab,box=RU.box,circ=RU.circ,cl=RU.cl,bo=RU.bo,eo=RU.eo,U=H.U,INK=H.INK,RG='#e2361b',JA='#f3c623';
  function vole(s,x,y,t,c){s.vol.push({x:x,y:y,s:t,c:c||'#fff',t:1})}
  function vols(s,g){s.vol.forEach(function(p){g.globalAlpha=cl(p.t*2.500);big(g,p.s,p.x+2,p.y-(1-p.t)*46+2,34,'rgba(20,18,16,.7)');big(g,p.s,p.x,p.y-(1-p.t)*46,34,p.c);g.globalAlpha=1})}
  function eclats(s,x,y,c,n){for(var i=0;i<n;i++){var a=Math.random()*6.283,v=90+Math.random()*260;s.ec.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:1,c:c,z:3+Math.random()*5})}}
  function commun(s,dt){s.t+=dt;var i;for(i=s.vol.length-1;i>=0;i--)if((s.vol[i].t-=dt*1.200)<=0)s.vol.splice(i,1);for(i=s.ec.length-1;i>=0;i--){var p=s.ec[i];p.t-=dt*1.800;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=600*dt;if(p.t<=0)s.ec.splice(i,1)}}
  function dessEc(s,g){s.ec.forEach(function(p){g.globalAlpha=cl(p.t*1.500);circ(g,p.x,p.y,p.z,p.c);g.globalAlpha=1})}

  /* ---------- Fusion express : les unités tombent dans la grille, on glisse une pareille sur l'autre ; à 3 elles deviennent plus rares ---------- */
  var PTS=[10,40,150,600];
  function fus(){
    function geo(s){return s.v?{x:18,y:66,z:126,c:4,r:6}:{x:20,y:62,z:117,c:6,r:4}}
    function centre(s,i){var G=s.G;return [G.x+(i%G.c+.5)*G.z,G.y+((i/G.c|0)+.5)*G.z]}
    function sac(s,r){return H.BYR[r].slice(0,r===3?3:s.nb)}
    function tire(s){var x=s.q(),r=x<.05+Math.min(.1,s.t*.001)?1:0,l=sac(s,r);return l[Math.floor(s.q()*l.length)]}
    function pose(s,i,id,n){var c=centre(s,i);s.g[i]={u:id,n:n,x:c[0],y:c[1],a:0,cd:0};return s.g[i]}
    function libres(s){var l=[];for(var i=0;i<s.g.length;i++)if(!s.g[i])l.push(i);return l}
    function unit(s,i,j,a){var A=s.g[i],B=s.g[j];if(!A||!B||i===j||A.u!==B.u||A.n+B.n>3)return false;B.n+=A.n;s.g[i]=null;B.a=.6;var c=centre(s,j),r=U[B.u].r;
      if(B.n===3){s.score+=PTS[r];vole(s,c[0],c[1]-20,'+'+PTS[r],JA);eclats(s,c[0],c[1],H.RAR[Math.min(4,r+1)].c,22);if(r>=3){s.g[j]=null;a.son('win')}else{var l=sac(s,r+1),nu=l[Math.floor(s.q()*l.length)];pose(s,j,nu,1);a.son(r?'win':'pickup')}}
      else{s.score+=2;a.son('tick')}return true}
    function arrive(s,a){var l=libres(s);if(!l.length){s.perdu=1;s.mot='GRILLE PLEINE';a.son('lose');a.shake(9);return}var i=l[Math.floor(s.q()*l.length)];pose(s,i,s.suiv,1);s.suiv=tire(s);s.att=s.pas0=Math.max(.62,s.d0*Math.pow(.988,s.k++));if(l.length<5)a.son('count')}
    return {n:'Fusion express',regle:'Glisse une unité sur sa pareille',aide:'Glisse une unité sur une autre pareille, ou clique les deux. À 3, elles fusionnent',
      neuf:function(d,v,q){var s={t:0,score:0,v:v,q:q,nb:[3,4,5,6][d],d0:[2.1,1.8,1.55,1.3][d],k:0,vol:[],ec:[],g:[],sel:-1,dr:null,mx:-1,my:-1};s.G=geo(s);for(var i=0;i<24;i++)s.g.push(null);s.suiv=tire(s);var r={son:function(){},shake:function(){}};for(i=0;i<7;i++)arrive(s,r);s.k=0;s.att=s.pas0=s.d0;return s},
      pas:function(s,dt,a){commun(s,dt);if(s.perdu)return;s.g.forEach(function(c){if(c)c.a=Math.min(1,c.a+dt*4)});s.att-=dt;if(s.att<=0)arrive(s,a)},
      souris:function(s,t,x,y,a){var G=s.G,c=Math.floor((x-G.x)/G.z),r=Math.floor((y-G.y)/G.z),i=c>=0&&c<G.c&&r>=0&&r<G.r?r*G.c+c:-1;s.mx=x;s.my=y;
        if(t==='down'){if(i<0||!s.g[i]){s.sel=-1;return}if(s.sel>=0&&s.sel!==i&&unit(s,s.sel,i,a)){s.sel=-1;return}s.dr={i:i,o:s.g[i],x:x,y:y,m:0}}
        if(t==='move'&&s.dr){s.dr.x=x;s.dr.y=y;var o=centre(s,s.dr.i);if(Math.hypot(x-o[0],y-o[1])>G.z*.42)s.dr.m=1}
        if(t==='up'&&s.dr){var d=s.dr;s.dr=null;if(s.g[d.i]!==d.o)return;if(!d.m){s.sel=s.sel===d.i?-1:d.i;return}s.sel=-1;if(i<0||i===d.i)return;if(!s.g[i]){s.g[i]=d.o;s.g[d.i]=null;d.o.a=.8}else if(!unit(s,d.i,i,a))a.son('ui')}},
      auto:function(s,dt,a){s.rb=(s.rb==null?.5:s.rb)-dt;if(s.rv){s.rv.t+=dt*2.600;var A=centre(s,s.rv.i),B=centre(s,s.rv.j),k=eo(s.rv.t);s.dr={i:s.rv.i,o:s.g[s.rv.i],x:A[0]+(B[0]-A[0])*k,y:A[1]+(B[1]-A[1])*k,m:1};if(s.rv.t>=1){s.dr=null;unit(s,s.rv.i,s.rv.j,a);s.rv=null;s.rb=.35}return}if(s.rb>0)return;
        for(var i=0;i<24;i++)for(var j=0;j<24;j++)if(i!==j&&s.g[i]&&s.g[j]&&s.g[i].u===s.g[j].u&&s.g[i].n+s.g[j].n<=3){s.rv={i:i,j:j,t:0};return}s.rb=.3},
      haut:function(s,g,W,h){var p=libres(s).length;lab(g,p+(p>1?' places libres':' place libre'),W-16,h/2+1,17,p<4?'#ff6a4a':'#fff','right',190)},
      dessin:function(s,g,W,HH){var G=s.G,i,t=s.t;g.fillStyle='#e7dfcf';g.fillRect(0,0,W,HH);var pl=libres(s).length,al=pl<4&&!s.perdu?.5+.5*Math.sin(t*9):0;
        box(g,G.x-6,G.y-6,G.c*G.z+12,G.r*G.z+12,12,al?'rgb('+Math.round(60+al*150)+',40,30)':'#3f4d38');
        for(i=0;i<24;i++){var x=G.x+(i%G.c)*G.z,y=G.y+(i/G.c|0)*G.z;box(g,x+3,y+3,G.z-6,G.z-6,9,((i%G.c)+(i/G.c|0))%2?'#5f9a55':'#558d4c')}
        var so=s.dr&&s.dr.m?s.dr.o:s.sel>=0?s.g[s.sel]:null;
        s.g.forEach(function(c,i){if(!c)return;var x=G.x+(i%G.c)*G.z,y=G.y+(i/G.c|0)*G.z,k=.6+.4*bo(c.a),me=s.dr&&s.dr.m&&s.dr.i===i;g.save();g.translate(x+G.z/2,y+G.z/2);g.scale(k,k);H.tile(g,-G.z/2+2,-G.z/2+2,G.z-4,{u:c.u,n:c.n},s.sel===i,t+i,me?.25:null);
          if(so&&so!==c&&so.u===c.u&&so.n+c.n<=3)H.cadre(g,-G.z/2+3,-G.z/2+3,G.z-6,G.z-6,13,'rgba(255,255,255,'+(.55+.45*Math.sin(t*8))+')',5);g.restore()});
        /* la suivante, et le temps avant qu'elle tombe */
        var r=s.v?[18,836,504,108]:[738,62,204,468],k=cl(s.att/s.pas0);box(g,r[0],r[1],r[2],r[3],12,INK);
        if(s.v){H.tile(g,r[0]+10,r[1]+8,92,{u:s.suiv,n:1},false,t,null,1);big(g,'LA SUIVANTE',r[0]+120,r[1]+36,28,'#fff',230,'left');box(g,r[0]+120,r[1]+66,366,14,7,'#3a342c');box(g,r[0]+120,r[1]+66,Math.max(14,366*k),14,7,k<.25?RG:JA)}
        else{big(g,'LA SUIVANTE',r[0]+102,r[1]+34,28,'#fff',180);H.tile(g,r[0]+32,r[1]+62,140,{u:s.suiv,n:1},false,t,null,1);box(g,r[0]+22,r[1]+220,160,14,7,'#3a342c');box(g,r[0]+22,r[1]+220,Math.max(14,160*k),14,7,k<.25?RG:JA);
          [['Rare',0],['Épique',1],['Légendaire',2],['Mythique',3]].forEach(function(q,i){var y=r[1]+276+i*46;box(g,r[0]+22,y-15,30,30,6,H.FT[i+1]);lab(g,q[0],r[0]+62,y+1,16,'#e6decf','left',78);lab(g,'+'+PTS[i],r[0]+184,y+1,16,JA,'right')})}
        if(s.dr&&s.dr.m)H.tile(g,s.dr.x-G.z/2,s.dr.y-G.z/2-6,G.z,{u:s.dr.o.u,n:s.dr.o.n},true,t,null);dessEc(s,g);vols(s,g)}}}

  /* ---------- Tape-slimes : ils sortent des bouches d'égout ; ne tape pas les potes ---------- */
  function tap(){
    function geo(v){return v?{x:0,y:52,w:180,h:227,c:3,r:4}:{x:0,y:48,w:240,h:164,c:4,r:3}}
    function centre(s,i){var G=s.G;return [G.x+(i%G.c+.5)*G.w,G.y+((i/G.c|0)+.66)*G.h]}
    function touche(s,i,a){var o=s.o[i];if(!o||o.m)return;var c=centre(s,i);
      if(o.k==='ami'){o.m=.01;s.vies--;s.rg=1;vole(s,c[0],c[1]-70,'AÏE !','#ff6a4a');a.son('hurt');a.shake(8);fin(s,a);return}
      o.hp--;o.c=1;if(o.hp>0){a.son('tick');eclats(s,c[0],c[1]-40,'#fff',5);return}
      o.m=.01;var p=o.k==='or'?5:o.k==='gros'?3:1;s.score+=p;s.n++;vole(s,c[0],c[1]-70,'+'+p,o.k==='or'?JA:'#fff');eclats(s,c[0],c[1]-40,o.k==='or'?JA:H.TC[s.th],16);a.son('pickup')}
    function fin(s,a){if(s.vies<=0&&!s.perdu){s.perdu=1;s.mot='FINI !';a.son('lose')}}
    return {n:'Tape-slimes',regle:'Tape les slimes, jamais les potes',aide:'Clique les slimes avant qu\'ils rentrent. Le doré vaut 5, le gros se tape 3 fois, et on ne tape pas les potes',
      neuf:function(d,v,q){return {t:0,score:0,n:0,v:v,q:q,d:d,th:[0,1,4,6][d],vies:3,vol:[],ec:[],o:new Array(12).fill(null),at:.5,G:geo(v),rg:0}},
      pas:function(s,dt,a){commun(s,dt);s.rg=Math.max(0,s.rg-dt*2.500);if(s.perdu)return;var V=1+s.d*.18+Math.min(1.700,s.t*.016);
        s.at-=dt;if(s.at<=0){s.at=(.95-Math.min(.25,s.d*.07))/V*(.7+s.q()*.6);var l=[];s.o.forEach(function(o,i){if(!o)l.push(i)});if(l.length>3){var x=s.q(),k=s.t>4&&x<.13+s.d*.02?'ami':x<.22?'or':s.t>8&&x<.34?'gros':'slime';s.o[l[Math.floor(s.q()*l.length)]]={k:k,t:0,du:(k==='gros'?2.500:k==='or'?1.250:1.900)/Math.sqrt(V),hp:k==='gros'?3:1,m:0,c:0,u:H.BYR[0][Math.floor(s.q()*9)],ph:s.q()*6}}}
        s.o.forEach(function(o,i){if(!o)return;o.c=Math.max(0,o.c-dt*6);if(o.m){o.m+=dt;if(o.m>.28)s.o[i]=null;return}o.t+=dt;if(o.t>=o.du){s.o[i]=null;if(o.k==='slime'||o.k==='gros'){s.vies--;s.rg=1;var c=centre(s,i);vole(s,c[0],c[1]-60,'RATÉ','#ff6a4a');a.son('hurt');fin(s,a)}}})},
      souris:function(s,t,x,y,a){if(t!=='down')return;var G=s.G,c=Math.floor((x-G.x)/G.w),r=Math.floor((y-G.y)/G.h);if(c>=0&&c<G.c&&r>=0&&r<G.r)touche(s,r*G.c+c,a)},
      auto:function(s,dt,a){s.rb=(s.rb||.3)-dt;if(s.rb>0)return;for(var i=0;i<12;i++){var o=s.o[i];if(o&&!o.m&&o.k!=='ami'&&o.t>.45){touche(s,i,a);s.rb=.22;return}}},
      haut:function(s,g,W,h){for(var i=0;i<3;i++){var x=W-26-i*32,y=h/2,z=10,c=i<s.vies?RG:'#3a342c';g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();g.moveTo(0,z*.95);g.bezierCurveTo(-z*1.7,-z*.1,-z*.8,-z*1.3,0,-z*.45);g.bezierCurveTo(z*.8,-z*1.3,z*1.7,-z*.1,0,z*.95);g.fill();g.restore()}},
      dessin:function(s,g,W,HH){var G=s.G,P=H.GRD[s.th],i;
        if(!s.fond){var c=document.createElement('canvas');c.width=W*2;c.height=HH*2;var x=c.getContext('2d'),q=PP_REFLEX.rng(41+s.th);x.scale(2,2);x.fillStyle=P.r;x.fillRect(0,0,W,HH);var ph=30,pw=52;for(var r=0;r*ph<HH;r++)for(i=-1;i*pw<W;i++){x.fillStyle=H.shade(P.r,(q()-.5)*.13);RU.rr(x,i*pw+(r%2)*pw/2+1.5,r*ph+1.5,pw-3,ph-3,5);x.fill()}
          for(i=0;i<12;i++){var o=centre(s,i);x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.ellipse(o[0],o[1]+7,82,31,0,0,7);x.fill();x.fillStyle='#8d8f93';x.beginPath();x.ellipse(o[0],o[1],80,29,0,0,7);x.fill();x.strokeStyle='#55585e';x.lineWidth=3;x.stroke();x.fillStyle='#16130f';x.beginPath();x.ellipse(o[0],o[1],66,22,0,0,7);x.fill()}s.fond=c}
        g.drawImage(s.fond,0,0,W,HH);
        s.o.forEach(function(o,i){if(!o)return;var c=centre(s,i),k=o.m?1-eo(o.m/.28):Math.min(eo(o.t/.2),eo((o.du-o.t)/.22)),big2=o.k==='gros',R=big2?1.3:1,H0=big2?112:92;g.save();g.beginPath();g.rect(c[0]-100,c[1]-190,200,190);g.ellipse(c[0],c[1],66,22,0,0,Math.PI);g.clip();
          var y=c[1]-26+(1-k)*H0;if(o.k==='ami')H.person(g,c[0],y-14,118,o.u,s.t+o.ph,0,1);else{H.slime(g,c[0],y-(big2?6:0),{x:0,y:0,s:0,ph:o.ph,k:0,hp:big2?o.hp:1,max:big2?3:1,hit:o.c>.3||o.m?1:0},170*R,s.t,s.th);if(o.k==='or'){g.globalAlpha=.62;g.globalCompositeOperation='source-atop';g.globalCompositeOperation='source-over';g.globalAlpha=1;H.etoile(g,c[0],y-58-Math.sin(s.t*8)*4,17,JA);H.etoile(g,c[0],y-58-Math.sin(s.t*8)*4,8,'#fff')}}
          g.restore();g.strokeStyle='#8d8f93';g.lineWidth=9;g.beginPath();g.ellipse(c[0],c[1]+3,72,25,0,.12,Math.PI-.12);g.stroke()});
        dessEc(s,g);vols(s,g);if(s.rg>0){g.fillStyle='rgba(226,54,27,'+s.rg*.28+')';g.fillRect(0,0,W,HH)}}}}
  return {fusion:fus(),tape:tap()}};

/* Pixel Pause — Réflexes : les 13 mini-jeux (30/12/2026).
   Un mini-jeu = {n: nom, c: couleur, r(d): la règle en une phrase, mk(r,d): prépare une manche, draw, hit, but}.
   - d : difficulté, de 0 (très facile) à 1 et un peu plus (survie). r : hasard à graine, donc la même manche chez tous les joueurs d'un salon.
   - une manche o a toujours : t0 (le moment où il faut réagir, en secondes), lim (le temps laissé ensuite), par (un bon temps, en ms).
   - hit(o,t,x,y,touche) renvoie 1 = réussi, -1 = raté, 2 = une étape de faite, -2 = à côté (petite attente), 0 = rien.
   - but(o,t) : où il faut cliquer maintenant (robots, démonstration et correction à l'écran).
   Image de 960 × 540 ; le bandeau du haut (56 px) est dessiné par reflex.js. */
window.PP_REFLEX=(function(){
  'use strict';
  var A={},W=960,H=540,P='#f1ece2',K='#141210',R='#e2361b',Y='#f3c623',B='#2f7fe0',G='#1f9d5a',V='#8a4bd8',O='#f07a1a',TAU=Math.PI*2;
  function lerp(a,b,d){return a+(b-a)*Math.max(0,Math.min(1.25,d))}
  function cl(v){return v<0?0:v>1?1:v}
  /* apparition avec un petit rebond, et arrivée en douceur */
  function bo(t){t=cl(t)-1;return t*t*(2.7*t+1.7)+1}
  function eo(t){t=1-cl(t);return 1-t*t*t}
  function ri(r,a,b){return a+Math.floor(r()*(b-a+1))}
  function mel(r,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function rr(g,x,y,w,h,q){g.beginPath();g.moveTo(x+q,y);g.arcTo(x+w,y,x+w,y+h,q);g.arcTo(x+w,y+h,x,y+h,q);g.arcTo(x,y+h,x,y,q);g.arcTo(x,y,x+w,y,q);g.closePath()}
  function box(g,x,y,w,h,q,c){rr(g,x,y,w,h,q);g.fillStyle=c;g.fill()}
  function circ(g,x,y,q,c){g.beginPath();g.arc(x,y,Math.max(0,q),0,TAU);g.fillStyle=c;g.fill()}
  function ring(g,x,y,q,c,w){g.beginPath();g.arc(x,y,Math.max(0,q),0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  function big(g,s,x,y,z,c,mw,al){g.font='400 '+z+'px Anton, Impact, sans-serif';g.textAlign=al||'center';g.textBaseline='middle';s=String(s);if(mw){var w=g.measureText(s).width;if(w>mw)g.font='400 '+Math.floor(z*mw/w)+'px Anton, Impact, sans-serif'}g.fillStyle=c;g.fillText(s,x,y+z*.075)}
  function lab(g,s,x,y,z,c,al,mw){var f=function(k){g.font='700 '+k+'px "Inter Tight", system-ui, sans-serif'};f(z);g.textAlign=al||'center';g.textBaseline='middle';s=String(s);if(mw){var w=g.measureText(s).width;if(w>mw)f(Math.floor(z*mw/w))}g.fillStyle=c;g.fillText(s,x,y)}
  function at(g,x,y,k,f){g.save();g.translate(x,y);g.scale(k,k);f();g.restore()}
  /* fond uni avec une grille de points très légère */
  function fond(g,c,p){g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle=p||'rgba(20,18,16,.07)';for(var y=88;y<H;y+=36)for(var x=30;x<W;x+=36)g.fillRect(x,y,3,3)}
  function dans(x,y,a,b,w,h){return x>=a&&x<=a+w&&y>=b&&y<=b+h}
  /* n places qui ne se touchent pas */
  function places(r,n,q,mg){var L=[],e=0;while(L.length<n&&e++<4000){var p={x:mg+r()*(W-2*mg),y:70+mg+r()*(H-70-2*mg)};if(L.every(function(o){return Math.hypot(o.x-p.x,o.y-p.y)>q}))L.push(p);if(e%400===0)q*=.92}return L}
  function va(v,a,b){var w=b-a,u=((v-a)%(2*w)+2*w)%(2*w);return a+(u<w?u:2*w-u)}
  /* formes simples, partagées par Les jumeaux et L'intrus */
  function forme(g,k,x,y,s,c,rot){g.save();g.translate(x,y);g.rotate(rot||0);g.fillStyle=c;g.beginPath();var i,a;
    if(k===0)g.arc(0,0,s,0,TAU);
    else if(k===1){rr(g,-s*.88,-s*.88,s*1.76,s*1.76,s*.24)}
    else if(k===2){for(i=0;i<3;i++){a=-Math.PI/2+i*TAU/3;g.lineTo(Math.cos(a)*s*1.16,Math.sin(a)*s*1.16+s*.18)}g.closePath()}
    else if(k===3){for(i=0;i<10;i++){a=-Math.PI/2+i*TAU/10;var q=i%2?s*.5:s*1.12;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath()}
    else if(k===4){g.moveTo(0,s*.95);g.bezierCurveTo(-s*1.7,-s*.1,-s*.8,-s*1.3,0,-s*.45);g.bezierCurveTo(s*.8,-s*1.3,s*1.7,-s*.1,0,s*.95)}
    else{q=s*.36;g.moveTo(-q,-s);g.lineTo(q,-s);g.lineTo(q,-q);g.lineTo(s,-q);g.lineTo(s,q);g.lineTo(q,q);g.lineTo(q,s);g.lineTo(-q,s);g.lineTo(-q,q);g.lineTo(-s,q);g.lineTo(-s,-q);g.lineTo(-q,-q);g.closePath()}
    g.fill();g.restore()}
  var COUL=[['ROUGE',R],['BLEU',B],['VERT',G],['JAUNE',Y],['VIOLET',V],['ORANGE',O],['ROSE','#ef6aa8'],['NOIR',K]];
  var J={};

  /* 1. Le signal : l'écran devient rouge */
  J.signal={n:'Le signal',c:R,any:1,r:function(d){return d<.3?'Clique dès que l\'écran devient rouge':'Seul le rouge compte, ignore les autres couleurs'},
    mk:function(r,d){var o={t0:1.1+r()*2.1,lim:Math.max(.5,lerp(2.4,.62,d)),par:d<.3?285:310,f:[]};
      if(d>=.3){var n=(r()<d+.15?1:0)+(r()<d-.25?1:0)+(r()<d-.6?1:0),k=d>.6?['or','vi','mo','mo']:['or','vi'],t=.55;for(var i=0;i<n;i++){t+=.15+r()*.7;o.f.push({a:t,d:.42,k:k[Math.floor(r()*k.length)]});t+=.42}o.t0=Math.max(o.t0,t+.35+r()*1.1)}return o},
    faux:function(o,t){for(var i=0;i<o.f.length;i++)if(t>=o.f[i].a&&t<o.f[i].a+o.f[i].d)return o.f[i];return null},
    draw:function(g,o,t){var i,f=this.faux(o,t);
      if(t>=o.t0){var e=t-o.t0;g.fillStyle=R;g.fillRect(0,0,W,H);for(i=0;i<3;i++)ring(g,480,300,e*1500-i*130,'rgba(255,255,255,'+Math.max(0,.55-e*1.3)+')',18-i*4);
        at(g,480,300,1+Math.max(0,.35-e*4),function(){big(g,'CLIQUE !',0,0,190,P)});return}
      var c=f?{or:O,vi:V,mo:B}[f.k]:'#14263a',l=f?'255,255,255':'140,190,240';g.fillStyle=c;g.fillRect(0,0,W,H);
      for(i=0;i<5;i++){var q=(t*80+i*110)%550;ring(g,480,300,q,'rgba('+l+','+((1-q/550)*.2).toFixed(3)+')',3)}
      if(f)at(g,480,300,1+Math.max(0,.3-(t-f.a)*4),function(){big(g,f.k==='mo'?'ROUGE !':'PAS CELUI-LÀ',0,0,f.k==='mo'?190:120,f.k==='mo'?'#ff5a3c':P)});
      else{var b=1+.05*Math.sin(t*4);circ(g,480,300,118*b,'rgba(140,190,240,.12)');ring(g,480,300,118*b,'rgba(140,190,240,.5)',5);big(g,'ATTENDS',480,300,62,P)}},
    hit:function(o,t){return t>=o.t0?1:-1},but:function(){return {x:480,y:300,r:120}}};

  /* 2. La cible */
  J.cible={n:'La cible',c:O,r:function(d){return d<.5?'Clique sur la cible dès qu\'elle apparaît':'Clique sur la cible rouge, jamais sur la bleue'},
    mk:function(r,d){var o={t0:.6+r()*1.3,lim:lerp(2.6,1,d),par:Math.round(lerp(560,700,d)),R:lerp(62,34,d)},a=r()*TAU,p=places(r,d>=.5?3:1,190,80);o.p=p[0];o.l=p.slice(1);o.v=d>.35?lerp(60,250,d):0;o.vx=Math.cos(a)*o.v;o.vy=Math.sin(a)*o.v;return o},
    pos:function(o,t,p){var e=Math.max(0,t-o.t0),m=o.R+14;return {x:va(p.x+o.vx*e,m,W-m),y:va(p.y+o.vy*e,70+m,H-m)}},
    un:function(g,x,y,q,c,t){circ(g,x,y+6,q,'rgba(20,18,16,.16)');for(var i=0;i<4;i++)circ(g,x,y,q*(1-i*.25),i%2?'#fff':c);ring(g,x,y,q+10+4*Math.sin(t*9),c,3)},
    draw:function(g,o,t){fond(g,P);if(t<o.t0){var k=1+.12*Math.sin(t*7);ring(g,480,300,26*k,'rgba(20,18,16,.3)',4);circ(g,480,300,5,'rgba(20,18,16,.4)');return}
      var z=this,s=bo((t-o.t0)/.18);o.l.forEach(function(p){var q=z.pos(o,t,p);z.un(g,q.x,q.y,o.R*s,B,t)});var q=z.pos(o,t,o.p);z.un(g,q.x,q.y,o.R*s,R,t)},
    hit:function(o,t,x,y){if(t<o.t0)return 0;var z=this,q=z.pos(o,t,o.p);if(Math.hypot(x-q.x,y-q.y)<=o.R+8+(A.marge||0))return 1;return o.l.some(function(p){var u=z.pos(o,t,p);return Math.hypot(x-u.x,y-u.y)<=o.R})?-1:-2},
    but:function(o,t){var q=this.pos(o,t,o.p);return {x:q.x,y:q.y,r:o.R}}};

  /* 13. Dans le mille : un stand de fête foraine. La cible surgit d'en bas, d'en haut ou d'un côté, n'importe où : rien ne l'annonce.
     Facile : à côté du centre, on peut recommencer. Plus dur : une seule fléchette, et la cible bouge et rétrécit. Sert aussi au 1 contre 1 (reflex-mille.js). */
  J.mille={n:'Dans le mille',c:'#b3261a',r:function(d){return d<.3?'La cible surgit n\'importe où : clique en plein centre':'En plein centre du premier coup, sinon c\'est raté'},
    mk:function(r,d){var R=lerp(112,82,d),o={t0:.8+r()*1.9,lim:lerp(3.4,1.8,d),par:Math.round(lerp(800,960,d)),R:R,e:Math.floor(r()*4),x:R+34+r()*(W-2*R-68),y:R+92+r()*(H-R*2-156),w:lerp(1.1,2.5,d),p:r()*TAU,z:d>.5?lerp(0,.3,d):0,a:d<.22?0:lerp(40,200,d)*(.75+r()*.4)*(r()<.5?-1:1),s1:r()*9,s2:r()*9};return o},
    /* le 1 contre 1 choisit le genre de cible */
    genre:function(o,k){o.k=k;o.z=0;if(k!=='bouge'&&k!=='or')o.a=0;else o.a=Math.max(90,Math.abs(o.a))*(o.a<0?-1:1);if(k==='petit'){o.R*=.72;o.z=.45}if(k==='piege'){o.lim=Math.min(o.lim,1.7);o.R*=.95}},
    /* où est la cible, sa taille r et celle du centre rouge m */
    pos:function(o,t){var e=Math.max(0,(o.zt!=null?o.zt:t)-o.t0),k=1-o.z*(.5-.5*Math.cos(e*2.6)),v=1-bo(e/.26),x=o.x,y=o.y,b=o.a*(Math.sin(o.w*e+o.p)-Math.sin(o.p));
      if(o.e<2)x=va(x+b,o.R+20,W-o.R-20);else y=va(y+b*.6,o.R+92,H-o.R-64);
      if(o.e===0)y+=v*(H+o.R-y);if(o.e===1)y-=v*(y+o.R-40);if(o.e===2)x-=v*(x+o.R);if(o.e===3)x+=v*(W+o.R-x);return {x:x,y:y,r:o.R*k,m:o.R*k*.27}},
    flechette:function(g,x,y,k,c){/* k : 0 = encore loin, 1 = plantée */var z=1+2.6*(1-k);c=c||B;g.save();g.translate(x,y);g.fillStyle='rgba(20,18,16,.28)';g.beginPath();g.moveTo(0,0);g.lineTo(30,34);g.lineTo(40,30);g.closePath();g.fill();g.scale(z,z);g.rotate(-.62);
      g.strokeStyle='#d9d3c6';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(0,20);g.stroke();box(g,-5,18,10,30,4,K);g.fillStyle=Y;g.fillRect(-5,30,10,5);g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=2.5;g.lineJoin='round';g.beginPath();g.moveTo(0,46);g.lineTo(-17,60);g.lineTo(-17,82);g.lineTo(0,70);g.lineTo(17,82);g.lineTo(17,60);g.closePath();g.stroke();g.fill();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.moveTo(0,46);g.lineTo(-17,60);g.lineTo(-17,82);g.lineTo(0,70);g.closePath();g.fill();g.restore()},
    disque:function(g,q,t,z,k){/* la cible elle-même, centrée en 0,0 */var C='#f7f3ea',c=k==='or'?['#fff4c2','#a87400','#fff4c2',Y,'#fff4c2',O]:k==='piege'?['#4a443c',K,'#3a342c',K,'#3a342c',R]:[C,K,C,B,C,R],s=[1,.95,.79,.63,.46,.27],i;circ(g,0,9,q,'rgba(60,8,4,.28)');for(i=0;i<6;i++)circ(g,0,0,q*s[i],c[i]);
      if(k==='piege'){g.strokeStyle='#fff';g.lineWidth=q*.09;g.lineCap='round';var a=q*.13;g.beginPath();g.moveTo(-a,-a);g.lineTo(a,a);g.moveTo(a,-a);g.lineTo(-a,a);g.stroke()}else{ring(g,0,0,q*.27,'#fff',Math.max(2,q*.022));circ(g,0,0,q*.05,'#fff')}
      g.save();g.beginPath();g.arc(0,0,q,0,TAU);g.clip();g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(-q,-q);g.lineTo(q*.35,-q);g.lineTo(-q*.55,q);g.lineTo(-q,q);g.fill();
      if(k==='or'){var u=(t*.7%1.6)*q*2.4-q*1.8;g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.moveTo(u,-q);g.lineTo(u+q*.3,-q);g.lineTo(u-q*.3,q);g.lineTo(u-q*.6,q);g.fill()}g.restore();if(z&&k!=='piege')ring(g,0,0,q*(.27+.05*Math.sin(t*9)),'rgba(255,255,255,.55)',3)},
    /* le stand : rideau, projecteurs qui cherchent (ils se trompent exprès), rampe d'ampoules. tt : horloge qui ne s'arrête pas */
    fond:function(g,o,t,tt){var i,n=16,e=t-o.t0;tt=tt==null?t:tt;g.fillStyle='#c93f2f';g.fillRect(0,0,W,H);for(i=0;i<n;i++){var x=i*W/n,w=Math.sin(tt*1.1+i*.8)*3;g.fillStyle='#b93325';g.fillRect(x+w,56,W/n*.42,H);g.fillStyle='rgba(255,190,150,.13)';g.fillRect(x+W/n*.6+w,56,W/n*.16,H)}
      g.fillStyle='rgba(60,6,10,.34)';g.fillRect(0,56,W,H);var p=e>0?this.pos(o,o.t0+Math.max(.3,e)):null,k=eo(e/.2);
      for(i=0;i<2;i++){var a=i?o.s1:o.s2,sx=480+Math.sin(tt*(1.7+i*.6)+a)*360,sy=280+Math.sin(tt*(2.3-i*.5)+a*2)*130,sr=112;if(p){sx+=(p.x-sx)*k;sy+=(p.y-sy)*k;sr+=(p.r*1.35-sr)*k}g.fillStyle='rgba(255,226,170,.05)';g.beginPath();g.moveTo(i?W-90:90,56);g.lineTo(sx-sr*.9,sy);g.lineTo(sx+sr*.9,sy);g.fill();var h=g.createRadialGradient(sx,sy,0,sx,sy,sr);h.addColorStop(0,'rgba(255,220,160,.5)');h.addColorStop(.8,'rgba(255,200,140,.32)');h.addColorStop(1,'rgba(255,200,140,0)');circ(g,sx,sy,sr,h)}
      for(i=0;i<8;i++){g.fillStyle=i%2?'#f7f3ea':'#8c1d13';g.beginPath();g.arc(i*120+60,84,60,0,Math.PI);g.fill();g.fillStyle='rgba(60,6,10,.12)';g.beginPath();g.arc(i*120+60,84,60,0,Math.PI);g.arc(i*120+60,84,48,Math.PI,0,true);g.fill()}
      box(g,-10,54,W+20,32,0,'#6d140c');for(i=0;i<20;i++){var b=.5+.5*Math.sin(tt*(e<0?9:4)-i*.9);circ(g,24+i*48,71,11,'rgba(255,226,138,'+(.1+.3*b).toFixed(3)+')');circ(g,24+i*48,71,6,b>.5?'#ffe9a0':'#d79a1c')}},
    /* la cible et ce qui la tient. al : elle attend encore un clic */
    montre:function(g,o,t,tt,al,ba){var p=this.pos(o,t),f='#3b2a22';
      if(o.e===0){box(g,p.x-8,p.y,16,H-p.y,0,f);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(p.x-4,p.y,3,H-p.y)}else if(o.e===1){g.strokeStyle='#e9d9b5';g.lineWidth=5;g.beginPath();[-1,1].forEach(function(z){g.moveTo(p.x+z*p.r*.5,84);g.lineTo(p.x+z*p.r*.5,p.y)});g.stroke()}else{var c=o.e===2?0:W;box(g,Math.min(c,p.x),p.y-8,Math.abs(c-p.x),16,0,f);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(Math.min(c,p.x),p.y-5,Math.abs(c-p.x),3)}
      g.save();g.translate(p.x,p.y);g.rotate((ba||0)+Math.sin((t-o.t0)*22)*.07*Math.exp(-Math.max(0,t-o.t0-.2)*5));this.disque(g,p.r,tt,al,o.k);g.restore();return p},
    /* le comptoir et ses canards, devant la cible */
    devant:function(g,tt){for(var i=-1;i<9;i++){var x=((i*130+tt*26)%1170+1170)%1170-90,y=H-42+Math.sin(tt*3+i)*3;g.fillStyle='#e9b51d';g.beginPath();g.ellipse(x,y,24,14,0,0,TAU);g.fill();tri3(g,x-20,y-4,x-36,y-16,x-14,y-10,'#e9b51d');circ(g,x+16,y-17,11,'#f3c623');circ(g,x+20,y-19,2.2,K);tri3(g,x+25,y-19,x+37,y-14,x+25,y-11,O);g.fillStyle='#d19c12';g.beginPath();g.ellipse(x-4,y-2,12,6,-.2,0,TAU);g.fill()}
      g.fillStyle='#8c1d13';g.fillRect(0,H-34,W,34);g.fillStyle='#b3392a';g.fillRect(0,H-34,W,6);g.fillStyle='#f7f3ea';for(i=0;i<16;i+=2)g.fillRect(i*60,H-20,60,20)},
    draw:function(g,o,t){var i,k=o.zk,b=k!=null?Math.sin(k*34)*.09*Math.exp(-k*5):0,p;this.fond(g,o,t);if(t<o.t0){this.devant(g,t);return}p=this.montre(g,o,t,t,k==null&&o.zf==null,b);
      /* la fléchette reste plantée là où on a cliqué */
      if(o.hx!=null&&(k!=null||o.zf!=null||t-o.ht<.5)){var f=k!=null?k:o.zf!=null?o.zf:t-o.ht;this.flechette(g,p.x+o.hx*p.r,p.y+o.hy*p.r,eo(f/.11))}else if(k!=null)this.flechette(g,p.x,p.y,eo(k/.11));
      this.devant(g,t);
      if(k!=null&&k>.08){var u=cl((k-.08)/.5);ring(g,p.x,p.y,p.r*(.3+u*1.5),'rgba(255,255,255,'+(1-u)+')',14*(1-u)+1);ring(g,p.x,p.y,p.r*(.2+u),'rgba(243,198,35,'+(1-u)+')',10*(1-u)+1);for(i=0;i<12;i++){var an=i*TAU/12,q1=p.r*(1.08+u*.25),q2=q1+34*Math.sin(u*Math.PI);g.strokeStyle='rgba(255,233,160,'+(1-u)+')';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(p.x+Math.cos(an)*q1,p.y+Math.sin(an)*q1);g.lineTo(p.x+Math.cos(an)*q2,p.y+Math.sin(an)*q2);g.stroke()}
        var ty=p.y-p.r-34;if(ty<118)ty=p.y+p.r+30;at(g,Math.max(170,Math.min(W-170,p.x)),Math.min(ty,410),bo((k-.08)/.22),function(){big(g,'DANS LE MILLE !',2,4,46,'rgba(60,8,4,.45)');big(g,'DANS LE MILLE !',0,0,46,'#fff')})}},
    hit:function(o,t,x,y){if(t<o.t0)return 0;var p=this.pos(o,t),q=Math.hypot(x-p.x,y-p.y);if(q>p.r+4)return -2;o.hx=(x-p.x)/p.r;o.hy=(y-p.y)/p.r;o.ht=t;return q<=p.m+3+(A.marge||0)*.4?1:o.d<.3?-2:-1},
    but:function(o,t){var p=this.pos(o,t);return {x:p.x,y:p.y,r:p.m}}};
  function tri3(g,a,b,c,d,e,f,k){g.fillStyle=k;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineTo(e,f);g.closePath();g.fill()}

  /* 3. L'intrus */
  J.intrus={n:'L\'intrus',c:V,r:function(){return 'Trouve celui qui est différent des autres'},
    mk:function(r,d){var c=ri(r,3,3)+Math.round(d*4),l=2+Math.round(d*2),k=d<.25?'coul':['coul','forme','rot','nuance'][Math.min(3,Math.floor(r()*(d<.55?3:4)))],cs=mel(r,[R,B,G,V,O]),f=ri(r,0,5);if(k==='rot')f=2;
      var o={t0:.55+r()*.5,lim:lerp(5,2.6,d),c:c,l:l,i:Math.floor(r()*c*l),k:k,f:f,f2:f,a:cs[0],b:cs[0]};if(k==='coul')o.b=cs[1];if(k==='forme')o.f2=(f+ri(r,1,5))%6;if(k==='nuance')o.b=null;o.par=Math.round(620+c*l*(k==='nuance'?38:k==='coul'?9:22));
      o.s=Math.min(130,Math.min(880/c,420/l));return o},
    xy:function(o,i){return {x:480+((i%o.c)-(o.c-1)/2)*o.s,y:300+(Math.floor(i/o.c)-(o.l-1)/2)*o.s}},
    draw:function(g,o,t){fond(g,P);for(var i=0;i<o.c*o.l;i++){var p=this.xy(o,i),m=i===o.i,q=o.s*.43,e=t<o.t0?0:bo((t-o.t0)/.2);box(g,p.x-q,p.y-q,q*2,q*2,14,t<o.t0?'#e2dac9':'#fff');if(!e)continue;
      forme(g,m?o.f2:o.f,p.x,p.y,o.s*.24*e,m?(o.b||o.a):o.a,m&&o.k==='rot'?Math.PI:0);if(m&&!o.b){g.globalAlpha=.42;forme(g,o.f,p.x,p.y,o.s*.24*e,'#fff');g.globalAlpha=1}}},
    hit:function(o,t,x,y){if(t<o.t0)return 0;for(var i=0;i<o.c*o.l;i++){var p=this.xy(o,i);if(Math.abs(x-p.x)<o.s*.47&&Math.abs(y-p.y)<o.s*.47)return i===o.i?1:-1}return 0},
    but:function(o){var p=this.xy(o,o.i);return {x:p.x,y:p.y,r:o.s*.42}}};

  /* 4. La bonne couleur */
  J.couleur={n:'La bonne couleur',c:G,r:function(d){return d<.5?'Clique sur la couleur demandée':'Lis le mot, ignore la couleur de l\'encre'},
    mk:function(r,d){var n=Math.min(8,4+Math.round(d*4)),cs=mel(r,COUL).slice(0,n),o={t0:.6+r()*.7,lim:lerp(4,1.9,d),par:Math.round(720+n*24+(d>=.5?130:0)),n:n,cs:cs,i:Math.floor(r()*n),enc:K};if(d>=.5){o.enc=cs[(o.i+ri(r,1,n-1))%n][1];o.mots=d>.75}o.dec=ri(r,1,n-1);return o},
    xy:function(o,i){var c=o.n>4?Math.ceil(o.n/2):o.n,l=Math.floor(i/c),k=l?o.n-c:c;return {x:480+((i%c)-(k-1)/2)*(o.n>4?190:210),y:o.n>4?315+l*145:370,r:o.n>4?60:78}},
    /* une goutte de peinture qui ondule, avec son reflet */
    goutte:function(g,x,y,q,c,w,fo){g.beginPath();for(var i=0;i<=32;i++){var a=i*TAU/32,z=q*(1+fo*(Math.sin(a*3+w*2.6)*.6+Math.sin(a*2-w*1.9)*.4));g.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z)}g.closePath();g.fillStyle=c;g.fill()},
    draw:function(g,o,t){fond(g,P);var z=o.zk;if(z!=null)t=o.zt+z;var v=t>=o.t0,u=t-o.t0,e=v?bo(u/.18):0,i,p,B0=this.xy(o,o.i),co=o.cs[o.i][1];
      if(z!=null){/* bien vu : la peinture éclabousse tout le fond */
        this.goutte(g,B0.x,B0.y,B0.r+eo(z/.55)*1050,co,z*3,.05);for(i=0;i<16;i++){var a=i*TAU/16+.2,d=B0.r+eo(z/.5)*(150+(i*67)%190);circ(g,B0.x+Math.cos(a)*d,B0.y+Math.sin(a)*d+z*z*170,(9+(i*5)%13)*(1-cl(z/.8)),i%3?'#fff':co)}}
      /* la pancarte : elle se balance, puis le mot tombe dessus */
      var ba=Math.sin(t*2.3)*.012+(v?Math.sin(u*19)*.035*Math.exp(-u*5):0);g.save();g.translate(480,56);g.rotate(ba);g.strokeStyle='#b9ae99';g.lineWidth=5;g.beginPath();g.moveTo(-170,0);g.lineTo(-170,40);g.moveTo(170,0);g.lineTo(170,40);g.stroke();
      box(g,-232,36,464,122,20,'rgba(20,18,16,.13)');box(g,-232,28,464,122,20,'#fff');rr(g,-221,39,442,100,12);g.strokeStyle='rgba(20,18,16,.12)';g.lineWidth=3;g.stroke();circ(g,-170,42,6,'#b9ae99');circ(g,170,42,6,'#b9ae99');
      if(v)at(g,0,88,.6+.4*e,function(){big(g,o.cs[o.i][0],0,0,86,o.enc,410)});else for(i=0;i<3;i++)circ(g,(i-1)*38,88-Math.max(0,Math.sin(t*8-i*.9))*13,9,'#c9bfac');g.restore();
      for(i=0;i<o.n;i++){p=this.xy(o,i);var bob=Math.sin(t*2.4+i*1.1)*4,q=p.r*bo((t-i*.03)/.3),c=v?o.cs[i][1]:'#d9d0be';if(z!=null)q*=i===o.i?1+.22*Math.sin(cl(z/.3)*Math.PI):1-eo(z/.25);else if(o.zf!=null&&i!==o.i)q*=1-.25*eo(o.zf/.3);if(q<1)continue;
        g.fillStyle='rgba(20,18,16,.13)';g.beginPath();g.ellipse(p.x,p.y+p.r+9,Math.max(0,q*.8-bob*1.5),7,0,0,TAU);g.fill();
        this.goutte(g,p.x,p.y+bob,q,c,t+i*2,v?.035:.02);
        /* la couleur arrive en vague */
        if(v&&u<.16){g.save();this.goutte(g,p.x,p.y+bob,q,c,t+i*2,.035);g.clip();g.fillStyle='#d9d0be';g.fillRect(p.x-q*1.1,p.y-q*1.2,q*2.2,q*2.4*(1-u/.16));g.restore()}
        g.fillStyle='rgba(255,255,255,'+(v&&c===K?.28:.45)+')';g.beginPath();g.ellipse(p.x-q*.4,p.y+bob-q*.46,q*.25,q*.13,-.7,0,TAU);g.fill();circ(g,p.x-q*.64,p.y+bob-q*.16,q*.06,'rgba(255,255,255,.4)');
        if(v&&o.mots)lab(g,o.cs[(i+o.dec)%o.n][0],p.x,p.y+bob+2,19,c===Y?K:'#fff','center',p.r*1.7);
        if(z!=null&&i===o.i){g.strokeStyle=co===Y?K:'#fff';g.lineWidth=11;g.lineCap='round';g.lineJoin='round';var k=cl((z-.08)/.2);g.beginPath();g.moveTo(p.x-23,p.y+bob+1);if(k>0)g.lineTo(p.x-23+17*Math.min(1,k*2),p.y+bob+1+17*Math.min(1,k*2));if(k>.5)g.lineTo(p.x-6+31*(k*2-1),p.y+bob+18-35*(k*2-1));g.stroke()}}},
    hit:function(o,t,x,y){if(t<o.t0)return 0;for(var i=0;i<o.n;i++){var p=this.xy(o,i);if(Math.hypot(x-p.x,y-p.y)<=p.r+6)return i===o.i?1:-1}return 0},
    but:function(o){return this.xy(o,o.i)}};

  /* 5. Pile dedans : l'aiguille passe dans la zone jaune */
  J.aiguille={n:'Pile dedans',c:'#0d8f98',any:1,r:function(){return 'Clique quand l\'aiguille est dans la zone jaune'},
    mk:function(r,d){var s=r()<.5?-1:1,hw=lerp(.44,.17,d),w=lerp(2.1,4.4,d),z=r()*TAU,t0=.9+r()*1.5;return {t0:t0,s:s,hw:hw,w:w,z:z,a0:z-s*hw-s*w*t0,lim:(2*TAU+hw*2)/w,par:Math.round(hw/w*1000+90)}},
    a:function(o,t){return o.a0+o.s*o.w*t},ecart:function(o,t){var e=(this.a(o,t)-o.z)%TAU;if(e>Math.PI)e-=TAU;if(e<-Math.PI)e+=TAU;return e},
    draw:function(g,o,t){var z=o.zk,f=o.zf,i,b;if(o.zt!=null)t=o.zt;var x=480,y=302,q=188,a=this.a(o,t),ok=z!=null,te=Math.abs(this.ecart(o,t))<=o.hw,co=ok?G:Y;
      fond(g,'#d9ebea','rgba(13,80,86,.1)');if(f!=null)x+=Math.sin(f*55)*11*Math.exp(-f*7);if(ok){a+=Math.sin(z*60)*.05*Math.exp(-z*8);for(i=0;i<3;i++){b=cl((z-i*.12)/.6);if(b>0&&b<1)ring(g,x,y,q+22+b*170,'rgba(31,157,90,'+(1-b)*.7+')',11*(1-b)+1)}}
      circ(g,x,y+11,q+28,'rgba(13,50,55,.2)');var m=g.createLinearGradient(0,y-q-28,0,y+q+28);m.addColorStop(0,'#33474b');m.addColorStop(1,'#0f1a1c');circ(g,x,y,q+28,m);ring(g,x,y,q+22,'rgba(255,255,255,.14)',3);circ(g,x,y,q+4,'#0a1213');circ(g,x,y,q,'#fbf8f1');
      /* la zone à toucher : un arc épais qui respire, des hachures dedans */
      var r0=q-58,r1=q-6+(ok?eo(z/.15)*8:Math.sin(t*5)*2);function arc(ra,rb,h){g.beginPath();g.arc(x,y,rb,o.z-h,o.z+h);g.arc(x,y,ra,o.z+h,o.z-h,true);g.closePath()}
      arc(r0-9,r1+4,o.hw+.05);g.fillStyle=ok?'rgba(31,157,90,.28)':'rgba(243,198,35,'+(te?.55:.3)+')';g.fill();arc(r0,r1,o.hw);g.fillStyle=co;g.fill();g.save();g.clip();g.strokeStyle='rgba(255,255,255,.34)';g.lineWidth=8;for(i=-12;i<13;i++){b=o.z+i*.1+((t*.12*o.s)%.1);g.beginPath();g.moveTo(x+Math.cos(b)*r0,y+Math.sin(b)*r0);g.lineTo(x+Math.cos(b+.09)*r1,y+Math.sin(b+.09)*r1);g.stroke()}g.restore();
      /* graduations : celles que l'aiguille vient de passer restent allumées un instant */
      for(i=0;i<48;i++){b=i*TAU/48;var d=((a-b)*o.s%TAU+TAU)%TAU,l=ok?0:cl(1-d/.9),g4=i%4===0,ra=q+(g4?7:10),rb=q+18;g.strokeStyle=l>0?'rgba(255,'+Math.round(200-90*(1-l))+',90,'+(.35+.65*l)+')':'rgba(255,255,255,.3)';g.lineWidth=g4?5:3;g.lineCap='round';g.beginPath();g.moveTo(x+Math.cos(b)*ra,y+Math.sin(b)*ra);g.lineTo(x+Math.cos(b)*rb,y+Math.sin(b)*rb);g.stroke()}
      /* traînée derrière l'aiguille */
      if(!ok&&f==null)for(i=0;i<12;i++){g.beginPath();g.moveTo(x,y);g.arc(x,y,q-10,a-o.s*(i+1)*.05,a-o.s*i*.05,o.s<0);g.closePath();g.fillStyle='rgba(226,54,27,'+(.2*(1-i/12)).toFixed(3)+')';g.fill()}
      function lame(dy,c){g.save();g.translate(x,y+dy);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(-46,-13);g.lineTo(-46,13);g.lineTo(0,9);g.lineTo(q-16,2.5);g.lineTo(q-10,0);g.lineTo(q-16,-2.5);g.lineTo(0,-9);g.closePath();g.fill();g.restore()}
      lame(6,'rgba(10,18,19,.2)');lame(0,R);circ(g,x,y+3,27,'rgba(10,18,19,.25)');circ(g,x,y,26,'#1d2b2e');circ(g,x,y,17,ok?G:f!=null?R:'#fbf8f1');circ(g,x-7,y-8,4,'rgba(255,255,255,.5)')},
    hit:function(o,t){return t>=o.t0-.03&&Math.abs(this.ecart(o,t))<=o.hw+.035?1:-1},but:function(o){return {x:480+Math.cos(o.z)*148,y:302+Math.sin(o.z)*148,r:46}}};

  /* 6. La taupe */
  J.taupe={n:'La taupe',c:'#8a5a33',r:function(d){return d<.25?'Tape la taupe dès qu\'elle sort':'Tape la taupe, laisse les poussins tranquilles'},
    mk:function(r,d){var c=3+(d>.4?1:0)+(d>.85?1:0),l=d>.2?3:2,n=c*l,h=mel(r,Array.from({length:n},function(_,i){return i})),o={t0:.8+r()*1.7,lim:lerp(2.2,.85,d),par:Math.round(lerp(600,660,d)),c:c,l:l,h:h[0],p:[]},m=d<.25?0:1+Math.round(d*3);
      for(var i=0;i<m;i++)o.p.push({h:h[1+i%(n-1)],a:.35+r()*(o.t0+.25),d:.7+r()*.6});return o},
    xy:function(o,i){var sx=Math.min(250,840/o.c),sy=o.l>2?142:200;return {x:480+((i%o.c)-(o.c-1)/2)*sx,y:(o.l>2?200:270)+Math.floor(i/o.c)*sy}},
    bete:function(g,k,s){if(k){box(g,-34,-66*s,68,110,34,Y);circ(g,-12,-42*s,5,K);circ(g,12,-42*s,5,K);g.fillStyle=O;g.beginPath();g.moveTo(-9,-32*s);g.lineTo(9,-32*s);g.lineTo(0,-20*s);g.fill()}
      else this.taupe(g,null)},
    /* la taupe ; m = secondes depuis le coup de maillet (elle s'écrase, une bosse pousse, elle voit des étoiles) */
    taupe:function(g,m){var e=m==null?0:Math.exp(-m*7)*Math.cos(m*26),y=m==null?1:1-.42*e,x=1+(1-y)*.75,mal=m!=null;g.save();g.scale(x,y);if(mal)g.rotate(Math.sin(m*15)*.07*Math.exp(-m*1.6));
      box(g,-41,-82,82,132,41,'#6b4423');g.fillStyle='#7d5230';g.beginPath();g.ellipse(-14,-66,18,9,-.5,0,TAU);g.fill();g.fillStyle='#b98a60';g.beginPath();g.ellipse(0,-33,28,22,0,0,TAU);g.fill();
      if(mal){g.strokeStyle=K;g.lineWidth=5;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-24,-67);g.lineTo(-11,-60);g.lineTo(-24,-53);g.moveTo(24,-67);g.lineTo(11,-60);g.lineTo(24,-53);g.stroke()}
      else{circ(g,-16,-59,7,K);circ(g,16,-59,7,K);circ(g,-13.500,-61.500,2.500,'#fff');circ(g,18.500,-61.500,2.500,'#fff')}
      g.fillStyle='#ef6a7a';g.beginPath();g.ellipse(0,-45,12,8.500,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-4,-48,3.500,2,0,0,TAU);g.fill();
      if(mal){g.fillStyle='#3a1212';g.beginPath();g.ellipse(0,-22,11,10,0,0,TAU);g.fill();g.fillStyle='#ef6a7a';g.beginPath();g.ellipse(0,-17,7,4.500,0,0,TAU);g.fill();box(g,-7,-32,14,6,2,'#fff')}
      else{box(g,-8,-32,7.500,11,2,'#fff');box(g,.5,-32,7.500,11,2,'#fff')}
      g.restore();if(!mal)return;
      /* bosse, larmes et étoiles */
      var b=bo((m-.12)/.25),i;if(b>0){g.save();g.translate(12,-80*y);g.scale(b,b);circ(g,0,-3,13,'#e8697a');circ(g,-4,-8,4,'rgba(255,255,255,.6)');g.restore()}
      for(i=0;i<2;i++){var q=(m*1.7+i*.5)%1,z=i?1:-1;if(m>.1){g.globalAlpha=1-q;g.fillStyle='#7fd0f5';g.beginPath();g.ellipse(z*(38+q*26),-56*y-26*q+58*q*q,5,8,z*.6,0,TAU);g.fill();g.globalAlpha=1}}
      if(m>.18)for(i=0;i<4;i++){var a=m*5+i*TAU/4,k=cl((m-.18)/.2);g.globalAlpha=k;forme(g,3,Math.cos(a)*50,-108*y+Math.sin(a)*13,Math.sin(a)>0?11:8,Y,m*3);g.globalAlpha=1}},
    pattes:function(g,k){if(k<.6)return;[-1,1].forEach(function(z){g.fillStyle='#8a5a33';g.beginPath();g.ellipse(z*45,8,15,10,0,0,TAU);g.fill();g.fillStyle='#e9c3a0';for(var i=-1;i<2;i++){g.beginPath();g.ellipse(z*45+i*8,14,3.500,5,0,0,TAU);g.fill()}})},
    maillet:function(g,m){if(m>.42)return;var a=m<.05?-1.1*(1-m/.05):-.55*eo((m-.1)/.25);g.save();g.globalAlpha=1-cl((m-.28)/.14);g.translate(118,-66);g.rotate(-a);box(g,-86,-7,104,14,7,'#c98d4f');box(g,-118,-40,56,72,12,R);box(g,-118,-40,56,13,8,'#ff7a5c');box(g,-118,19,56,13,8,'#a82410');g.restore()},
    haut:function(o,t,i){if(i===o.h&&t>=o.t0)return [0,eo((t-o.t0)/.12)];for(var j=0;j<o.p.length;j++){var p=o.p[j];if(p.h===i&&t>=p.a&&t<p.a+p.d)return [1,Math.min(eo((t-p.a)/.12),eo((p.a+p.d-t)/.12))]}return null},
    draw:function(g,o,t){g.fillStyle='#8cc165';g.fillRect(0,0,W,H);g.fillStyle='rgba(20,60,20,.09)';for(var u=0;u<W;u+=120)g.fillRect(u,0,60,H);
      for(var i=0;i<o.c*o.l;i++){var p=this.xy(o,i),b=this.haut(o,t,i);g.fillStyle='#6f4a2c';g.beginPath();g.ellipse(p.x,p.y+4,70,25,0,0,TAU);g.fill();g.fillStyle='#2b1b10';g.beginPath();g.ellipse(p.x,p.y,58,19,0,0,TAU);g.fill();
        if(b){g.save();g.beginPath();g.rect(p.x-90,p.y-150,180,150);g.ellipse(p.x,p.y,58,19,0,0,Math.PI);g.clip();g.translate(p.x,p.y+(1-b[1])*110);var tape=o.zk!=null&&i===o.h;g.scale(1.2,1.2);if(tape)this.taupe(g,o.zk);else this.bete(g,b[0],1);g.restore();if(i===o.h&&t>=o.t0){g.save();g.translate(p.x,p.y);g.scale(1.2,1.2);this.pattes(g,b[1]);if(tape){this.maillet(g,o.zk);if(o.zk<.3){g.globalAlpha=1-o.zk/.3;for(var e=0;e<9;e++){var A0=-Math.PI*(e/8),R0=70+o.zk*190;g.strokeStyle='#fff';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(Math.cos(A0)*R0,-60+Math.sin(A0)*R0);g.lineTo(Math.cos(A0)*(R0+22),-60+Math.sin(A0)*(R0+22));g.stroke()}}}g.restore()}}}},
    hit:function(o,t,x,y){for(var i=o.c*o.l-1;i>=0;i--){var p=this.xy(o,i),b=this.haut(o,t,i);if(b&&dans(x,y,p.x-52,p.y-96,104,118))return b[0]?-1:1}return t<o.t0?0:-2},
    but:function(o){var p=this.xy(o,o.h);return {x:p.x,y:p.y-42,r:52}}};

  /* 7. Les jumeaux : deux cartes pareilles de suite */
  J.jumeaux={n:'Les jumeaux',c:'#c2347a',any:1,r:function(d){return d<.45?'Clique quand les deux cartes sont pareilles':'Même forme ET même couleur, sinon ne clique pas'},
    mk:function(r,d){var st=lerp(1,.6,d),m=2+Math.floor(r()*4),s=[],cs=[R,B,G,V];for(var i=0;i<=m;i++){var p=s[i-1],c;if(i===m){s.push(p);break}do{c=[Math.floor(r()*6),Math.floor(r()*4)];if(p&&d>=.45&&r()<.5){c=r()<.5?[p[0],(p[1]+1+Math.floor(r()*3))%4]:[(p[0]+1+Math.floor(r()*5))%6,p[1]]}}while(p&&c[0]===p[0]&&(c[1]===p[1]||d<.45));s.push(c)}
      /* t0 : le moment où la face apparaît, la carte est alors à la moitié de son tour */
      return {st:st,m:m,s:s,cs:cs,t0:.45+m*st+Math.min(.3,st*.46)*.45,lim:lerp(2.2,.95,d),par:d<.45?430:500}},
    /* une seule carte se retourne à la fois : à gauche, puis à droite, puis à gauche… L'autre ne bouge pas. */
    draw:function(g,o,t){fond(g,P);var i=Math.min(o.m,Math.floor((t-.45)/o.st)),D=Math.min(.3,o.st*.46),k=o.zk;
      for(var z=0;z<2;z++){var j=i<0?-1:i%2===z?i:i-1,q=j<0?1:cl((t-.45-j*o.st)/D),e=q*q*(3-2*q),a=e*Math.PI,co=Math.cos(a),dos=j<0||e<.5,n=dos?j-2:j,sx=Math.max(.02,Math.abs(co)),h=Math.sin(a);
        if(j<0)n=-1;var X=z?660:300,Y0=300-h*20,saut=0,ro=0;
        if(k!=null){saut=Math.abs(Math.sin(Math.min(1,k/.7)*TAU))*26*(1-cl(k/.7));ro=Math.sin(k*13)*.05*Math.exp(-k*3)*(z?1:-1);X+=(z?-1:1)*34*eo(k/.3)}
        /* ombre au sol, plus large quand la carte se lève */
        g.fillStyle='rgba(20,18,16,'+(.15-h*.05)+')';rr(g,X-118*sx-h*6,142+h*8,236*sx+h*12,340+h*10,22);g.fill();
        g.save();g.translate(X,Y0-saut);g.rotate(ro);g.scale(sx*(1+h*.05),1+h*.05);
        if(n<0){box(g,-118,-166,236,332,20,'#c2347a');rr(g,-101,-149,202,298,12);g.save();g.clip();g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=13;for(var u=-9;u<10;u++){g.beginPath();g.moveTo(u*42-170,170);g.lineTo(u*42+170,-170);g.stroke()}g.restore();rr(g,-101,-149,202,298,12);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=4;g.stroke();circ(g,0,0,50,'#c2347a');big(g,'?',0,0,84,'#fff')}
        else{var F=o.s[n],c=o.cs[F[1]];box(g,-118,-166,236,332,20,'#fff');rr(g,-106,-154,212,308,13);g.strokeStyle='rgba(20,18,16,.1)';g.lineWidth=3;g.stroke();forme(g,F[0],0,0,66,c);forme(g,F[0],-84,-130,12,c);forme(g,F[0],84,130,12,c,Math.PI)}
        /* la carte s'assombrit quand elle est de profil */
        if(h>.02){rr(g,-118,-166,236,332,20);g.fillStyle='rgba(20,18,16,'+(h*.3).toFixed(3)+')';g.fill()}
        if(k!=null){g.globalAlpha=cl(k/.12);rr(g,-118,-166,236,332,20);g.strokeStyle=G;g.lineWidth=9;g.stroke();g.globalAlpha=1}g.restore()}},
    hit:function(o,t){return t>=o.t0?1:t<.45?0:-1},but:function(){return {x:480,y:300,r:60}}};

  /* 8. La flèche */
  var DIR=[[1,0],[0,1],[-1,0],[0,-1]],PAD=[[790,300],[480,462],[170,300],[480,140]],KEY=[['ArrowRight','KeyD'],['ArrowDown','KeyS'],['ArrowLeft','KeyA','KeyQ'],['ArrowUp','KeyW','KeyZ']];
  J.fleche={n:'La flèche',c:B,keys:KEY,r:function(d){return d<.45?'Clique du côté que montre la flèche':'Flèche bleue : même côté. Flèche rouge : côté opposé'},
    mk:function(r,d){var k=Math.floor(r()*4),inv=d>=.45&&r()<.5;return {t0:.7+r()*1.6,lim:lerp(2.4,1,d),par:inv?760:d>=.45?660:560,k:k,inv:inv,b:inv?(k+2)%4:k}},
    /* flèche épaisse, tournée vers la droite */
    trait:function(g,c){g.fillStyle=c;g.strokeStyle=c;g.lineWidth=16;g.lineJoin='round';g.beginPath();g.moveTo(92,0);g.lineTo(26,-62);g.lineTo(26,-26);g.lineTo(-84,-26);g.lineTo(-84,26);g.lineTo(26,26);g.lineTo(26,62);g.closePath();g.fill();g.stroke()},
    draw:function(g,o,t){fond(g,'#e3ecf6','rgba(30,70,130,.09)');var z=o.zk,f=o.zf,v=t>=o.t0,u=t-o.t0,i,j;
      /* les quatre allées, avec des chevrons qui avancent */
      for(i=0;i<4;i++){g.save();g.translate(480,300);g.rotate(i*Math.PI/2);var L=i%2?92:236,la=i%2?46:46;g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,-la,L+20,la*2);g.lineWidth=8;g.lineCap='round';g.lineJoin='round';for(j=0;j<(i%2?2:5);j++){var h=(j*46+t*42)%(i%2?92:230),al=Math.sin(h/(i%2?92:230)*Math.PI);g.strokeStyle='rgba(47,127,224,'+(.2*al).toFixed(3)+')';g.beginPath();g.moveTo(h-9,-17);g.lineTo(h+8,0);g.lineTo(h-9,17);g.stroke()}g.restore()}
      for(i=0;i<4;i++){var p=PAD[i],w=i%2?120:70,b=i%2?52:105,juste=i===o.b,en=z!=null&&juste?1:0,enf=en?Math.min(1,z/.07)*(1-.55*cl((z-.25)/.3)):0,dy=enf*11,e=bo((t-i*.05)/.3),c=en?G:f!=null&&juste?(Math.sin(f*13)>0?'#bfe8cf':'#fff'):'#fff';if(e<=0)continue;
        if(en){ring(g,p[0],p[1],70+eo(z/.45)*110,'rgba(31,157,90,'+(1-cl(z/.45))*.8+')',12*(1-cl(z/.45))+1)}
        g.save();g.translate(p[0],p[1]);g.scale(e,e);box(g,-w,-b+13,w*2,b*2,22,en?'#14713f':'#b9c7da');box(g,-w,-b+dy,w*2,b*2,22,c);box(g,-w+9,-b+9+dy,w*2-18,b*2-18,15,en?'rgba(255,255,255,.14)':'rgba(47,127,224,.06)');
        g.translate(0,dy);g.rotate(i*Math.PI/2);g.translate(z==null&&!v?Math.sin(t*4+i)*2.5:0,0);g.strokeStyle=en?'#fff':'#8fa3bf';g.lineWidth=13;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-12,-25);g.lineTo(13,0);g.lineTo(-12,25);g.stroke();g.restore()}
      if(!v){/* en attente : un viseur qui tourne et se resserre */
        var k=1+.08*Math.sin(t*6);g.save();g.translate(480,300);g.rotate(t*2.2);for(i=0;i<4;i++){g.rotate(Math.PI/2);g.strokeStyle=B;g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(0,0,42*k,-.45,.45);g.stroke()}g.restore();circ(g,480,300,9,B);return}
      var s=bo(u/.15),X=480,Y0=300,ro=o.k*Math.PI/2,al2=1,col=o.inv?R:B,fo=o.inv?'#a32310':'#1b559c',D=DIR[o.b];
      if(z!=null){/* elle file dans la bonne touche (la rouge fait d'abord demi-tour) */
        var m=o.inv?cl((z-.12)/.2):cl(z/.2);if(o.inv)ro+=Math.PI*eo(z/.14);m=m*m;X+=(PAD[o.b][0]-480)*m;Y0+=(PAD[o.b][1]-300)*m;s=1-.72*m;al2=1-cl((m-.75)/.25);for(i=1;i<5;i++)if(m>0&&al2>0){g.globalAlpha=.16*al2*(1-i/5);g.save();g.translate(X-D[0]*i*34*m,Y0-D[1]*i*34*m);g.rotate(ro);g.scale(s,s);this.trait(g,col);g.restore()}g.globalAlpha=al2}
      else{var pu=Math.sin(u*9)*7*cl(u/.2);X+=DIR[o.k][0]*pu;Y0+=DIR[o.k][1]*pu;if(u<.3)ring(g,480,300,60+u*330,'rgba('+(o.inv?'226,54,27':'47,127,224')+','+(1-u/.3)*.6+')',10*(1-u/.3)+1)}
      if(f!=null)X+=Math.sin(f*50)*9*Math.exp(-f*6);
      if(al2>0){g.save();g.translate(X,Y0+9*s);g.rotate(ro);g.scale(s,s);this.trait(g,fo);g.restore();g.save();g.translate(X,Y0);g.rotate(ro);g.scale(s,s);this.trait(g,col);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-80,-22,102,13);g.restore()}g.globalAlpha=1},
    hit:function(o,t,x,y,k){var i=-1;if(k){for(var j=0;j<4;j++)if(KEY[j].indexOf(k)>=0)i=j;if(i<0)return 0}else for(j=0;j<4;j++){var v=j%2,p=PAD[j];if(dans(x,y,p[0]-(v?125:75),p[1]-(v?57:110),v?250:150,v?114:220))i=j}if(i<0)return 0;if(t<o.t0)return k?-1:0;return i===o.b?1:-1},
    but:function(o){return {x:PAD[o.b][0],y:PAD[o.b][1],r:50}}};

  /* 9. Calcul éclair */
  J.calcul={n:'Calcul éclair',c:'#0f7a4a',r:function(){return 'Clique sur le bon résultat'},
    mk:function(r,d){var a,b,v,q;if(d<.3){a=ri(r,1,6);b=ri(r,1,5);v=a+b;q=a+' + '+b}else if(d<.62){a=ri(r,5,19);b=ri(r,3,9);if(r()<.5){v=a+b;q=a+' + '+b}else{a+=5;v=a-b;q=a+' − '+b}}else{a=ri(r,3,9);b=ri(r,3,9);if(r()<.65){v=a*b;q=a+' × '+b}else{a+=17;b+=9;v=a+b;q=a+' + '+b}}
      var L=[v],e=mel(r,d<.3?[1,-1,2,-2,3]:[1,-1,2,-2,10,-10]);for(var i=0;L.length<4;i++)if(v+e[i]>0)L.push(v+e[i]);L=mel(r,L);return {t0:.6+r()*.5,lim:lerp(6,3.6,d),par:d<.3?1150:d<.62?1750:2100,q:q,L:L,i:L.indexOf(v)}},
    xy:function(i){return {x:i%2?620:340,y:i<2?322:446}},
    draw:function(g,o,t){fond(g,P);var v=t>=o.t0,e=v?bo((t-o.t0)/.18):0;box(g,210,84,540,150,20,K);if(v)at(g,480,159,.75+.25*e,function(){big(g,o.q,0,0,100,P)});else big(g,'?',480,159,100,'#5a5348');
      for(var i=0;i<4;i++){var p=this.xy(i);box(g,p.x-130,p.y-46,260,104,16,'rgba(20,18,16,.12)');box(g,p.x-130,p.y-52,260,104,16,'#fff');if(v)big(g,o.L[i],p.x,p.y,62,K)}},
    hit:function(o,t,x,y){if(t<o.t0)return 0;for(var i=0;i<4;i++){var p=this.xy(i);if(dans(x,y,p.x-134,p.y-56,268,112))return i===o.i?1:-1}return 0},
    but:function(o){var p=this.xy(o.i);return {x:p.x,y:p.y,r:50}}};

  /* 10. Dans l'ordre */
  J.ordre={n:'Dans l\'ordre',c:'#d08a00',r:function(d){return d<.7?'Clique les nombres du plus petit au plus grand':'Clique les nombres du plus GRAND au plus petit'},
    mk:function(r,d){var n=4+Math.round(d*3),L=[],v=0,i;for(i=0;i<n;i++){v+=d<.4?1:ri(r,1,7);L.push(v)}if(d>=.7)L.reverse();return {t0:.6+r()*.4,lim:n*lerp(1.3,.8,d),par:n*(d<.4?500:590),n:n,L:L,p:places(r,n,125,70),k:0,ks:0}},
    draw:function(g,o,t){fond(g,P);if(t<o.t0){big(g,'...',480,285,90,'#c9bfac');return}
      for(var i=0;i<o.n;i++){var p=o.p[i],f=i<o.k,s=bo((t-o.t0-i*.02)/.18);circ(g,p.x,p.y+6,46*s,'rgba(20,18,16,'+(f?.05:.15)+')');circ(g,p.x,p.y,46*s,f?'#d9d0be':'#fff');if(!f)ring(g,p.x,p.y,43*s,K,5);big(g,o.L[i],p.x,p.y,46*s,f?'#a99f8c':K)}},
    hit:function(o,t,x,y){if(t<o.t0)return 0;for(var i=0;i<o.n;i++)if(Math.hypot(x-o.p[i].x,y-o.p[i].y)<=52+(A.marge||0)*.5){if(i<o.k)return 0;if(i!==o.k)return -2;o.k++;return o.k>=o.n?1:2}return 0},
    but:function(o){var p=o.p[Math.min(o.k,o.n-1)];return {x:p.x,y:p.y,r:46}}};

  /* 11. Allumé, éteint */
  J.lampes={n:'Éteins tout',c:'#4a4fc4',r:function(){return 'Une lampe s\'allume : clique dessus, puis la suivante'},
    mk:function(r,d){var n=4+Math.round(d*3),c=d>.5?6:4,s=[],v=-1;for(var i=0;i<n;i++){var q;do q=Math.floor(r()*c*3);while(q===v);s.push(v=q)}return {t0:.6+r()*.8,lim:n*lerp(1.4,.85,d),par:n*lerp(480,540,d)|0,n:n,s:s,c:c,k:0}},
    xy:function(o,i){return {x:480+((i%o.c)-(o.c-1)/2)*142,y:158+Math.floor(i/o.c)*142}},
    /* une ampoule ; a = allumée de 0 à 1 */
    ampoule:function(g,a){var c=a>.5;box(g,-13,22,26,24,5,c?'#8d8fb0':'#6d6f99');g.strokeStyle='rgba(20,20,45,.45)';g.lineWidth=3;for(var i=0;i<2;i++){g.beginPath();g.moveTo(-13,30+i*8);g.lineTo(13,28+i*8);g.stroke()}circ(g,0,47,6,'#4a4c78');
      g.beginPath();g.arc(0,-8,31,Math.PI*.78,Math.PI*2.22);g.quadraticCurveTo(15,18,14,25);g.lineTo(-14,25);g.quadraticCurveTo(-15,18,-25,10);g.closePath();g.fillStyle=c?'#ffe27a':'#454881';g.fill();if(!c){g.strokeStyle='#6a6db0';g.lineWidth=3;g.stroke()}else{g.save();g.clip();circ(g,0,-6,22,'rgba(255,255,255,.7)');g.restore()}
      g.strokeStyle=c?'#f07a1a':'#7f82c4';g.lineWidth=3.5;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-8,22);g.lineTo(-10,-3);g.lineTo(-3,5);g.lineTo(0,-5);g.lineTo(3,5);g.lineTo(10,-3);g.lineTo(8,22);g.stroke();
      g.strokeStyle='rgba(255,255,255,'+(c?.9:.3)+')';g.lineWidth=5;g.beginPath();g.arc(0,-8,22,Math.PI*1.06,Math.PI*1.36);g.stroke()},
    draw:function(g,o,t){var z=o.zk;if(z!=null)t=o.zt+z;var th=o.th||[],i,p,m=g.createLinearGradient(0,56,0,H);m.addColorStop(0,'#141532');m.addColorStop(1,'#2b2d63');g.fillStyle=m;g.fillRect(0,0,W,H);
      /* des étoiles qui scintillent au fond */
      for(i=0;i<26;i++)circ(g,(i*197+43)%W,72+(i*89)%430,1.6+(i%3)*.8,'rgba(255,255,255,'+(.16+.16*Math.sin(t*2+i*1.7)+(z!=null?.35*cl(z/.4):0)).toFixed(3)+')');
      var cur=t>=o.t0&&o.k<o.n?o.s[o.k]:-1,dt=o.k?t-(th[o.k-1]||0):t-o.t0;
      if(cur>=0){p=this.xy(o,cur);var h=cl(dt/.1),R0=(190+Math.sin(t*7)*8)*h;if(R0>1){var gl=g.createRadialGradient(p.x,p.y,10,p.x,p.y,R0);gl.addColorStop(0,'rgba(255,214,84,.6)');gl.addColorStop(1,'rgba(255,214,84,0)');g.fillStyle=gl;g.fillRect(p.x-R0,p.y-R0,R0*2,R0*2)}}
      for(i=0;i<o.c*3;i++){p=this.xy(o,i);var on=i===cur,last=-1,e=bo((t-(i%o.c+Math.floor(i/o.c))*.035)/.3),k=1,y=0;if(e<=0)continue;for(var j=0;j<Math.min(o.k,th.length);j++)if(o.s[j]===i)last=t-th[j];
        if(on)k=1+.13*Math.sin(cl(dt/.2)*Math.PI)+.02*Math.sin(t*9);if(last>=0&&last<.25){k=1-.13*Math.sin(last/.25*Math.PI);y=5*Math.sin(last/.25*Math.PI)}if(z!=null)y-=Math.max(0,Math.sin(cl((z-.1-(i%o.c)*.05)/.3)*Math.PI))*15;
        g.save();g.translate(p.x,p.y+y);g.scale(e*k,e*k);box(g,-60,-52,120,120,26,'rgba(8,8,26,.35)');box(g,-60,-60,120,120,26,on?'#5a4d1f':'#30325f');rr(g,-57,-57,114,114,23);g.strokeStyle=on?Y:'rgba(255,255,255,.08)';g.lineWidth=on?5:3;g.stroke();
        if(on){g.save();g.translate(0,-8);g.rotate(t*.9);g.strokeStyle='rgba(255,226,122,.85)';g.lineWidth=5;g.lineCap='round';for(j=0;j<8;j++){g.rotate(TAU/8);g.beginPath();g.moveTo(39,0);g.lineTo(46+3*Math.sin(t*10+j),0);g.stroke()}g.restore()}
        this.ampoule(g,on?1:last>=0&&last<.05?1:0);g.restore();
        /* éteinte : un anneau de lumière et un petit filet de fumée */
        if(last>=0&&last<.7){if(last<.35)ring(g,p.x,p.y,48+last*170,'rgba(255,226,122,'+(1-last/.35)*.8+')',8*(1-last/.35)+1);for(j=0;j<3;j++){var q=cl((last-j*.07)/.55);if(q>0&&q<1)circ(g,p.x+Math.sin(q*7+j*2)*9,p.y-34-q*52,4+q*8,'rgba(200,203,240,'+(.38*(1-q)).toFixed(3)+')')}}}
      /* il en reste combien : une guirlande en bas */
      box(g,480-o.n*13-9,514,o.n*26+18,22,11,'rgba(8,8,26,.45)');for(i=0;i<o.n;i++){var fa=i<o.k,s=fa&&i===o.k-1?1+.7*(1-cl((t-(th[i]||0))/.25)):1;circ(g,480+(i-(o.n-1)/2)*26,525,6.5*s,fa?G:'#ffe27a')}
      if(z!=null){/* tout est éteint : la nuit tombe et la lune se lève */
        g.fillStyle='rgba(10,10,34,'+(.5*cl(z/.35)).toFixed(3)+')';g.fillRect(0,0,W,H);var l=bo((z-.08)/.4);if(l>0){g.save();g.translate(480,300-(1-l)*60);g.scale(l,l);circ(g,0,0,92,'rgba(255,236,170,.16)');g.beginPath();g.arc(0,0,64,.5,TAU-.9);g.arc(27,-13,51,-1.02,.62,true);g.closePath();g.fillStyle='#ffe9a3';g.fill();forme(g,3,34,-22,13,'#ffe9a3',z*.8);forme(g,3,56,16,8,'#ffe9a3',-z);g.restore()}}},
    hit:function(o,t,x,y){if(t<o.t0)return 0;for(var i=0;i<o.c*3;i++){var p=this.xy(o,i);if(dans(x,y,p.x-66,p.y-66,132,132)){if(i!==o.s[o.k])return -2;(o.th=o.th||[]).push(t);o.k++;return o.k>=o.n?1:2}}return 0},
    but:function(o){var p=this.xy(o,o.s[Math.min(o.k,o.n-1)]);return {x:p.x,y:p.y,r:62}}};

  /* 12. Attrape : une des barres tombe */
  J.chute={n:'Attrape !',c:'#2c6e8f',r:function(){return 'Une barre va tomber : clique dessus avant le sol'},
    mk:function(r,d){var n=4+Math.round(d*3),o={t0:1+r()*2,lim:lerp(1.5,.74,d),par:540,n:n,i:Math.floor(r()*n),tr:[]};if(d>.35)for(var i=0;i<Math.round(d*3);i++)o.tr.push([Math.floor(r()*n),.4+r()*(o.t0-.5)]);return o},
    x:function(o,i){return 480+(i-(o.n-1)/2)*Math.min(150,820/o.n)},
    y:function(o,i,t){if(i===o.i&&o.zt!=null)t=o.zt;if(i!==o.i||t<o.t0)return 104;var e=Math.min(1,(t-o.t0)/o.lim);return 104+262*e*e},
    /* un bâton : bouts foncés, anneau clair, reflet */
    baton:function(g,c){box(g,-31,0,62,154,16,c);g.save();rr(g,-31,0,62,154,16);g.clip();g.fillStyle='rgba(20,18,16,.24)';g.fillRect(-31,0,62,20);g.fillRect(-31,134,62,20);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(-31,20,62,6);g.fillRect(-31,128,62,6);g.fillStyle='rgba(255,255,255,.26)';g.fillRect(-22,0,13,154);g.fillStyle='rgba(20,18,16,.13)';g.fillRect(16,0,15,154);g.restore()},
    /* la pince qui le tient ; a = ouverture de 0 à 1 */
    pince:function(g,x,a){box(g,x-13,66,26,20,5,'#3a4a55');[-1,1].forEach(function(z){g.save();g.translate(x+z*12,82);g.rotate(-z*a*.75);g.strokeStyle='#3a4a55';g.lineWidth=11;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(0,0);g.lineTo(z*25,9);g.lineTo(z*25,33);g.stroke();g.restore()});circ(g,x,80,6,a>.1?R:'#8fd6a4')},
    draw:function(g,o,t){var gr=g.createLinearGradient(0,56,0,H);gr.addColorStop(0,'#cfe3ec');gr.addColorStop(1,'#eef5f8');g.fillStyle=gr;g.fillRect(0,0,W,H);var i,x,y,k=o.zk,tb=o.t0+o.lim,sol=t>=tb&&k==null?(o.zf!=null?o.zf:t-tb):-1;
      g.fillStyle='rgba(44,110,143,.07)';for(i=0;i<o.n;i++)g.fillRect(this.x(o,i)-46,86,92,434);
      box(g,40,54,880,26,8,'#26333b');g.fillStyle='rgba(255,255,255,.12)';g.fillRect(48,58,864,4);for(i=0;i<12;i++)circ(g,64+i*75.600,69,3.500,'#5f7683');
      g.fillStyle='#2c6e8f';g.fillRect(0,518,W,22);g.fillStyle='#3d86aa';g.fillRect(0,518,W,5);
      for(i=0;i<o.n;i++){x=this.x(o,i);y=this.y(o,i,t);var moi=i===o.i,tombe=moi&&t>=o.t0,ro=Math.sin(t*1.7+i*1.3)*.012,c=[R,Y,B,G,V,O,'#ef6aa8'][i%7],e=eo((t-i*.035)/.32),h=(520-y-154)/262;
        o.tr.forEach(function(q){var u=t-q[1];if(q[0]===i&&u>0&&u<.34&&t<o.t0)ro+=Math.sin(u*62)*.05*(1-u/.34)});
        /* ombre au sol : elle se resserre quand le bâton arrive */
        g.fillStyle='rgba(20,40,55,'+(tombe?.12+.2*(1-h):.1)+')';g.beginPath();g.ellipse(x,524,tombe?46-14*h:34,6,0,0,TAU);g.fill();
        this.pince(g,x,tombe?eo((t-o.t0)/.1):0);
        if(tombe&&k==null&&sol<0){var v=(t-o.t0)/o.lim;g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=5;g.lineCap='round';for(var l=-1;l<2;l++){g.beginPath();g.moveTo(x+l*20,y-10);g.lineTo(x+l*20,y-10-(l?46:74)*v);g.stroke()}}
        g.save();
        if(moi&&k!=null){/* attrapé : il rebondit sur place dans un halo */
          var b=1+.16*Math.exp(-k*6)*Math.cos(k*24);g.translate(x,y+77);g.save();g.globalAlpha=.9*(1-cl(k/.5));ring(g,0,0,80+eo(k/.5)*90,'#fff',12*(1-cl(k/.5))+1);g.globalAlpha=1;circ(g,0,0,112*bo(k/.25),'rgba(255,255,255,.75)');g.restore();g.rotate(Math.sin(k*16)*.12*Math.exp(-k*3));g.scale(2-b,b);g.translate(0,-77)}
        else if(moi&&sol>=0){/* raté : il touche le sol, rebondit et bascule */
          var sa=sol<.3?Math.sin(sol/.3*Math.PI)*34:0,an=eo((sol-.12)/.5)*(Math.PI/2)*(i<o.n/2?1:-1);g.translate(x+Math.sin(an)*20,y+154-sa-Math.abs(Math.sin(an))*31);g.rotate(an);g.translate(0,-154)}
        else{if(e<1){g.beginPath();g.rect(0,80,W,H);g.clip()}g.translate(x,y-(1-e)*230);g.rotate(ro)}
        this.baton(g,c);g.restore();
        if(moi&&sol>=0&&sol<.45)for(l=0;l<8;l++){var w=l<4?-1:1,m=sol/.45;circ(g,x+w*(26+(l%4)*13*m+m*46),514-m*(8+(l%4)*9),(13-(l%4)*2)*(1-m),'#c9dbe4')}}},
    hit:function(o,t,x,y){for(var i=0;i<o.n;i++)if(dans(x,y,this.x(o,i)-46,this.y(o,i,t)-26,92,206))return i===o.i&&t>=o.t0?1:-1;return t<o.t0?0:-2},
    but:function(o,t){return {x:this.x(o,o.i),y:this.y(o,o.i,t+.06)+80,r:58}}};

  function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function manche(id,graine,d){var o=J[id].mk(rng(graine),d);o.g=id;o.d=d;o.graine=graine;o.lim=Math.max(o.lim,o.par*1.35/1000);return o}
  return A={J:J,ordre:Object.keys(J),manche:manche,rng:rng,u:{lerp:lerp,cl:cl,bo:bo,eo:eo,rr:rr,box:box,circ:circ,ring:ring,big:big,lab:lab,at:at,mel:mel},c:{P:P,K:K,R:R,Y:Y,B:B,G:G,V:V,O:O}};
})();

/* Injecté dans la page avant le site : horloge pilotée (le jeu avance image par image, même si le rendu est lent),
   accès à l'état du jeu et robot qui joue. Utilisé par filmer.js. */
(function(){
  var T=performance.now(),D0=Date.now()-T,virt=false,nid=1,raf=[],tim=new Map(),nraf=window.requestAnimationFrame.bind(window),nst=window.setTimeout.bind(window),pn=performance.now.bind(performance),off=0;
  function now(){return virt?T:pn()+off}
  performance.now=now;var RD=Date;Date.now=function(){return Math.round(D0+now())};
  window.Date=new Proxy(RD,{construct:function(t,a){return a.length?new (Function.prototype.bind.apply(t,[null].concat(a))):new t(Date.now())},apply:function(){return new RD(Date.now()).toString()}});
  window.requestAnimationFrame=function(f){var i=nid++;raf.push([i,f]);return i};window.cancelAnimationFrame=function(i){raf=raf.filter(function(r){return r[0]!==i})};
  function add(f,ms,rep,a){var i=nid++;tim.set(i,{f:f,t:now()+Math.max(1,ms||0),r:rep?Math.max(4,ms||4):0,a:a});return i}
  window.setTimeout=function(f,ms){return add(f,ms,0,[].slice.call(arguments,2))};window.setInterval=function(f,ms){return add(f,ms,1,[].slice.call(arguments,2))};
  window.clearTimeout=window.clearInterval=function(i){tim.delete(i)};
  function pump(){var n=now(),l=[];tim.forEach(function(v,k){if(v.t<=n)l.push([v.t,k,v])});l.sort(function(a,b){return a[0]-b[0]});l.forEach(function(x){if(!tim.has(x[1]))return;if(x[2].r)x[2].t=Math.max(x[2].t+x[2].r,n-200);else tim.delete(x[1]);try{typeof x[2].f==='function'?x[2].f.apply(window,x[2].a):0}catch(e){console.log('ERRT '+e.message)}});
    var q=raf;raf=[];q.forEach(function(r){try{r[1](now())}catch(e){console.log('ERRF '+e.message)}})}
  (function real(){if(!virt)pump();nraf(real)})();
  /* souris capturée : on fait semblant */
  var lk=null;try{Object.defineProperty(document,'pointerLockElement',{get:function(){return lk},configurable:true})}catch(e){}
  Element.prototype.requestPointerLock=function(){lk=this;document.dispatchEvent(new Event('pointerlockchange'));return Promise.resolve()};document.exitPointerLock=function(){lk=null;document.dispatchEvent(new Event('pointerlockchange'))};
  var skip=false,R=window.__R={S:null,C:null,d:null,t:0,mx:480,my:270,K:{},
    virt:function(){T=now();virt=true},
    real:function(){off=T-pn();virt=false},
    /* avance d'une image de jeu */
    adv:function(ms,draw){if(R.sub)R.sub.adv(ms,draw);skip=!draw;T+=ms;R.t+=ms/1000;pump();skip=false;
      try{document.getAnimations().forEach(function(a){if(a.__v==null){a.__v=a.currentTime||0;a.pause()}else{a.__v+=ms;var e=a.effect&&a.effect.getComputedTiming().endTime;if(e!=null&&a.__v>=e&&e!==Infinity)a.finish();else a.currentTime=a.__v}})}catch(e){}},
    skip:function(){return skip},
    el:null,
    ev:function(t,x,y,o){var c=R.el||(R.C&&R.C.cv);if(!c)return;var r=c.getBoundingClientRect(),W=R.W||960,H=R.H||540,q=Object.assign({bubbles:true,cancelable:true,clientX:r.left+x/W*r.width,clientY:r.top+y/H*r.height,button:0,buttons:R.dn||t==='down'?1:0,pointerId:1,pointerType:'mouse',isPrimary:true,movementX:(x-R.mx)*r.width/W,movementY:(y-R.my)*r.height/H},o||{});R.mx=x;R.my=y;
      c.dispatchEvent(new PointerEvent('pointer'+t,q));c.dispatchEvent(new MouseEvent('mouse'+t,q))},
    move:function(x,y){R.ev('move',x,y)},
    down:function(x,y){if(x!=null)R.move(x,y);R.dn=1;R.ev('down',R.mx,R.my)},
    up:function(){if(!R.dn)return;R.dn=0;R.ev('up',R.mx,R.my);var c=R.el||(R.C&&R.C.cv);if(c){var r=c.getBoundingClientRect();c.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+R.mx/(R.W||960)*r.width,clientY:r.top+R.my/(R.H||540)*r.height}))}},
    click:function(x,y){R.down(x,y);R.up()},
    /* glisse doucement vers un point, à v px/s */
    to:function(x,y,v){var dx=x-R.mx,dy=y-R.my,d=Math.hypot(dx,dy),m=(v||900)/30;if(d<=m){R.move(x,y);return true}R.move(R.mx+dx/d*m,R.my+dy/d*m);return false},
    key:function(k,on){if(!!R.K[k]===!!on)return;R.K[k]=!!on;var ch={Space:' ',Enter:'Enter'}[k]||(/^Key/.test(k)?k.slice(3).toLowerCase():/^Digit/.test(k)?k.slice(5):k),kc={ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,Space:32,Enter:13}[k]||(/^Key/.test(k)?k.charCodeAt(3):/^Digit/.test(k)?k.charCodeAt(5):0);
      var e=new KeyboardEvent(on?'keydown':'keyup',{code:k,key:ch,keyCode:kc,which:kc,bubbles:true,cancelable:true});(R.kel||document.body).dispatchEvent(e)},
    tap:function(k,s){R.key(k,true);R.rel=R.rel||[];R.rel.push([R.t+(s||.06),k])},
    only:function(l){['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].forEach(function(k){R.key(k,l.indexOf(k)>=0)})},
    /* une action toutes les s secondes */
    ev2:{},every:function(s,n){n=n||'x';if(R.ev2[n]==null||R.t>=R.ev2[n]){R.ev2[n]=R.t+s;return true}return false},
    /* marche vers une cible (dx,dy) au clavier */
    dir:function(dx,dy,z){z=z||.3;var l=[];if(dx>z)l.push('ArrowRight');if(dx<-z)l.push('ArrowLeft');if(dy>z)l.push('ArrowDown');if(dy<-z)l.push('ArrowUp');R.only(l)},
    bot:null,rel:[],
    q:function(q){return window.__E(q)},f:function(n,q){return window.__Q[n](q)},
    /* souris capturée (jeux à la première personne) : tourne la vue */
    look:function(dx,dy){var c=R.el||(R.C&&R.C.cv)||document;['pointermove','mousemove'].forEach(function(t){c.dispatchEvent(new (t[0]==='p'?PointerEvent:MouseEvent)(t,{bubbles:true,clientX:480,clientY:270,movementX:dx,movementY:dy,pointerType:'mouse',pointerId:1}))})},
    tick:function(){var o=ROBOTS[R.id]||{};if(o.q){try{R.S=typeof o.q==='function'?o.q(R):R.q(o.q)}catch(e){}if(R.C&&R.C.running===false&&!o.toujours)return}if(R.S&&o&&o.immortel&&!R.S.__im){R.S.__im=1;R.S.end=function(){}}R.rel=R.rel.filter(function(r){if(R.t>=r[0]){R.key(r[1],false);return false}return true});if(R.bot&&(o.q||!(R.S&&R.S.t!=null&&!R.S.t)))try{R.bot(R.S,R)}catch(e){if(!R.berr)console.log('BOT '+(R.berr=e.message))}},
    gen:function(k){k=k||'';var ar=/←/.test(k),sp=/Espace/.test(k),ms=/ouris|lic|oigt|oucher/.test(k),n=0;return function(S,R){
      if(ar&&R.every(.45,'a')){var l=['ArrowLeft','ArrowRight'];if(/↑/.test(k))l.push('ArrowUp');if(/↓/.test(k))l.push('ArrowDown');R.only([l[Math.floor(Math.random()*l.length)]])}
      if(sp&&R.every(.55,'s'))R.tap('Space');
      if(ms&&!ar){if(!R.g||R.to(R.g[0],R.g[1],1100)){if(R.g&&!sp)R.click(R.g[0],R.g[1]);R.g=[120+Math.random()*720,90+Math.random()*380]}}}}
  };
  /* accroche l'état S des mini-jeux et le jeu courant */
  var hk=nst(function f(){},0);
  document.addEventListener('DOMContentLoaded',function(){});
  window.__accroche=function(){
    var D=PP.arcade.defs;Object.keys(D).forEach(function(id){var d=D[id],s=d.setup;d.setup=function(C){R.C=C;R.d=d;C.pop=function(){};/* pas de gros texte par-dessus l'image */return s.apply(this,arguments)}});
    if(window.THREE){var P=null}};
  var m0=null;Object.defineProperty(window,'__mini',{value:function(){var o=PP.mini;PP.mini=function(d){R.defs=R.defs||{};R.defs[d.id]=d;['init','step','draw'].forEach(function(k){var f=d[k];if(f)d[k]=function(S){R.S=S;return f.apply(this,arguments)}});return o.apply(this,arguments)};Object.assign(PP.mini,o)}});
})();

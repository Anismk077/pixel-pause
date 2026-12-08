/* Pixel Pause — pont entre un jeu externe (dans une iframe, même site) et Pixel Pause :
   pause globale (boucles et sons gelés), Échap qui ouvre la pause du site, couleurs de ton perso,
   et envoi des scores / fins de partie au site (records, classement, zgegcoins). */
(function(){
  'use strict';
  var W=null,PP=null;
  try{if(window.parent&&window.parent!==window&&window.parent.PP){W=window.parent;PP=W.PP}}catch(e){}
  var id=(location.pathname.match(/\/ext\/([^\/]+)\//)||[])[1]||'';
  var B=window.PPB={on:!!PP,id:id};

  /* ---------- Pause : on gèle requestAnimationFrame, les minuteurs des boucles et les sons ---------- */
  function paused(){try{return !!(PP&&PP.isPaused())}catch(e){return false}}
  B.paused=paused;
  var RAF=window.requestAnimationFrame.bind(window),q=[];
  window.requestAnimationFrame=function(cb){if(paused()){q.push(cb);return -1}return RAF(cb)};
  var ctxs=[],medias=[],was=false;
  ['AudioContext','webkitAudioContext'].forEach(function(n){var A=window[n];if(!A)return;
    var Wrap=function(){var c=new (Function.prototype.bind.apply(A,[null].concat([].slice.call(arguments))))();ctxs.push(c);return c};
    Wrap.prototype=A.prototype;window[n]=Wrap});
  var play0=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){if(medias.indexOf(this)<0)medias.push(this);if(paused()){this._ppWant=true;return Promise.resolve()}return play0.apply(this,arguments)};
  setInterval(function(){var p=paused();
    if(p!==was){was=p;
      ctxs.forEach(function(c){try{p?c.suspend():c.resume()}catch(e){}});
      medias.forEach(function(m){try{if(p){if(!m.paused){m._ppWant=true;m.pause()}}else if(m._ppWant){m._ppWant=false;play0.call(m).catch(function(){})}}catch(e){}});
      try{window.dispatchEvent(new CustomEvent(p?'ppb-pause':'ppb-resume'))}catch(e){}}
    if(!p&&q.length){var a=q;q=[];a.forEach(function(cb){RAF(cb)})}
  },80);

  /* ---------- Touches : Échap et Pause vont au site (menu pause), le reste reste au jeu ---------- */
  function fwd(e){if(!PP)return;if(e.key==='Escape'||e.key==='Pause'){e.preventDefault();e.stopImmediatePropagation();
    try{W.document.dispatchEvent(new W.KeyboardEvent('keydown',{key:e.key,code:e.code,bubbles:true,cancelable:true}))}catch(er){}}}
  window.addEventListener('keydown',fwd,true);
  /* pendant la pause, le jeu ne reçoit plus rien */
  ['keydown','keyup','mousedown','pointerdown','touchstart','click'].forEach(function(t){window.addEventListener(t,function(e){if(paused()&&!(e.key==='Escape'||e.key==='Pause')){e.stopImmediatePropagation();if(e.cancelable&&t!=='keyup')e.preventDefault()}},true)});

  /* ---------- Ton perso : couleurs reprises de Pixel Pause ---------- */
  var DEF={top:'#e2361b',top2:'#17120e',veste:'#17120e',bot:'#2a3a5a',skin:'#e4b48e',hair:'#2b1b12',acc:'#d4a32a',shoe:'#f1ece2',name:'Toi'};
  B.skin=function(){var o={};Object.keys(DEF).forEach(function(k){o[k]=DEF[k]});
    try{var p=PP.perso.get();if(p){o.top=p.topCol||o.top;o.top2=p.topCol2||o.top2;o.veste=(p.veste&&p.veste!=='aucune'&&p.vesteCol)||o.top;o.bot=p.botCol||o.bot;o.skin=p.skin||o.skin;o.hair=p.hairCol||o.hair;o.acc=p.accCol||o.acc;o.shoe=p.shoeCol||o.shoe}}catch(e){}
    try{o.name=PP.myName()||o.name}catch(e){}
    return o};
  B.rgb=function(h){h=String(h||'#fff').replace('#','');if(h.length===3)h=h.split('').map(function(c){return c+c}).join('');var n=parseInt(h,16)||0;return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
  B.hsl=function(h){var c=B.rgb(h),r=c[0],g=c[1],b=c[2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=0,hu=0,d=mx-mn;
    if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);hu=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;hu/=6}return [hu,s,l]};
  B.mode=(location.search.match(/[?&]m=([^&]+)/)||[])[1]||'solo';

  /* ---------- Vers le site : scores et fin de partie ---------- */
  function call(n,a){try{if(W&&W.PP_ext&&W.PP_ext[n])return W.PP_ext[n].apply(null,[id].concat(a))}catch(e){console.warn(e)}}
  B.score=function(v){call('score',[v])};                 /* score en direct (affiché sous le jeu) */
  B.end=function(o){call('end',[o||{}])};                 /* fin de partie : {score, win, txt} */
  B.coins=function(n,why){call('coins',[n,why])};
  B.record=function(o){call('record',[o||{}])};           /* record en cours de partie, sans écran de fin */         /* zgegcoins gagnés en cours de partie */
  B.toast=function(t,k){try{PP.toast(t,k)}catch(e){}};
  B.quit=function(){call('quit',[])};
})();

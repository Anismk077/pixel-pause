/* Pixel Pause — double écran : relie le site à la page « écran 2 » (ecran2.html).
   Dans l'appli Android (AYN Thor) : l'écran du bas affiche ecran2.html, les messages passent par window.PPApp.
   Dans un navigateur : ouvrir pixelpause.fr/ecran2.html dans une 2e fenêtre, les messages passent par BroadcastChannel. */
(function(){
  'use strict';
  var app=window.PPApp,bc=null;
  if(app)document.documentElement.classList.add('pp-app');
  if(!app&&'BroadcastChannel' in window){bc=new BroadcastChannel('pp-ecran2');bc.onmessage=function(e){recv(e.data)}}
  if(!app&&!bc)return;
  function send(o){var s=JSON.stringify(o);try{if(app)app.send(s);else bc.postMessage(s)}catch(e){}}
  var linked=false;

  function gameList(){
    var seen={},out=[];
    document.querySelectorAll('#tiles .row-game[data-go]').forEach(function(r){
      var id=r.dataset.go;if(seen[id])return;seen[id]=1;
      var n=r.querySelector('.rg-name'),im=r.querySelector('img');
      out.push({id:id,n:(n?n.textContent:id).trim(),img:im?im.currentSrc||im.src:''});
    });
    return out;
  }
  function vis(el){return !!(el&&el.getClientRects().length)}
  function stage(){var v=document.querySelector('.view.on');if(!v)return null;var s=v.querySelectorAll('.stage');for(var i=0;i<s.length;i++)if(vis(s[i]))return s[i];return null}
  function state(){
    var v=document.querySelector('.view.on'),id=PP.cur(),st=stage(),h=v&&v.querySelector('h2'),k=v&&[].slice.call(v.querySelectorAll('.keys')).filter(vis)[0];
    var pad=window.PP_pad;
    return {t:'state',view:id,title:h?h.textContent.trim():'',paused:PP.isPaused(),inGame:!!(pad&&pad.inGame()),hasStage:!!st,
      fs:!!(st&&window.PP_fs&&PP_fs.isOn(st)),forceMenu:!!(pad&&pad.state().forceMenu),help:pad&&pad.help?pad.help(id):null,keys:k?k.innerHTML:''};
  }
  var lastSig='',lastT=0;
  function push(force){
    if(!linked)return;
    var s=state(),sig=JSON.stringify(s),now=Date.now();
    if(force||sig!==lastSig||now-lastT>1500){lastSig=sig;lastT=now;send(s)}
  }
  function resume(){var b=[].slice.call(document.querySelectorAll('.view.on .pause-ov [data-resume]')).filter(vis)[0];if(b)b.click();else PP.pause(false)}
  function recv(raw){
    var m;try{m=typeof raw==='string'?JSON.parse(raw):raw}catch(e){return}
    if(m.t==='hello'){linked=true;send({t:'games',list:gameList()});push(true);return}
    linked=true;
    if(m.t==='go'&&m.id){PP.go(m.id)}
    else if(m.t==='pause'){
      if(PP.isPaused())resume();
      else if(PP.canPause())PP.pause(true);
      else document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));
    }
    else if(m.t==='fs'){var st=stage();if(st&&window.PP_fs)PP_fs.toggle(st)}
    else if(m.t==='mode'){if(window.PP_pad&&PP_pad.toggleMode)PP_pad.toggleMode()}
    setTimeout(function(){push(true)},150);
  }
  window.PP_appRecv=recv;
  /* l'appli prévient quand le 2e écran apparaît ou disparaît */
  window.PP_appScreens=function(n){if(n<2)linked=false};
  document.addEventListener('pp-go',function(){setTimeout(function(){push(true)},200)});
  setInterval(function(){push(false)},400);
})();

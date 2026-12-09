/* Pixel Pause : Hextris à la manette.
   Croix ou stick gauche : tourner · bas : accélérer · A : jouer / rejouer */
(function(){
  var prev={},rushOn=false,rep={};
  function press(k){if(window.MainHex&&gameState!==0)MainHex.rotate(k==='left'?1:-1)}
  function loop(){
    var pads=navigator.getGamepads?navigator.getGamepads():[],g=null;
    for(var i=0;i<pads.length;i++)if(pads[i]){g=pads[i];break}
    if(g){
      var ax=g.axes[0]||0,ay=g.axes[1]||0,b=function(n){return !!(g.buttons[n]&&g.buttons[n].pressed)};
      var st={left:b(14)||ax<-.5,right:b(15)||ax>.5,down:b(13)||ay>.5,a:b(0)};
      var now=Date.now();
      ['left','right'].forEach(function(k){if(st[k]&&!prev[k]){press(k);rep[k]=now+260}else if(st[k]&&now>rep[k]){press(k);rep[k]=now+110}});
      if(st.a&&!prev.a){
        if($('#gameoverscreen').is(':visible'))$('#restart').trigger('mousedown');
        else if(gameState===0)$('#startBtn').trigger(settings.platform=='mobile'?'touchstart':'mousedown');
      }
      if(st.down!==rushOn&&window.MainHex&&gameState!==0){rushOn=st.down;if(rushOn){window.rush*=4}else{window.rush/=4}}
      prev=st;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  /* Entrée ou Espace sur l'écran de fin : rejouer */
  document.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&$('#gameoverscreen').is(':visible')){e.preventDefault();$('#restart').trigger('mousedown')}},true);
})();

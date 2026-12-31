/* Pixel Pause — mini-jeux, lot 7 : action */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA,GRY=K.GRY,PAPER=K.PAPER;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}
  function act(k){return k==='Space'||k==='Enter'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ'}
  function star(g,x,y,r,c){g.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}
  function inB(x,y,b){return x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]}

  /* ===== 96. DÉFENSE DU CHÂTEAU ===== */
  var DP=[[0,140],[260,140],[260,380],[520,380],[520,120],[760,120],[760,420],[960,420]];
  function dpos(d){for(var i=1;i<DP.length;i++){var a=DP[i-1],b=DP[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l)return [a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l];d-=l}return null}
  function donpath(x,y){for(var i=1;i<DP.length;i++){var a=DP[i-1],b=DP[i];if(x>Math.min(a[0],b[0])-40&&x<Math.max(a[0],b[0])+40&&y>Math.min(a[1],b[1])-40&&y<Math.max(a[1],b[1])+40)return true}return false}
  /* mjdefense retiré (v-tri) */

  /* ===== 103. ARROSAGE ===== */
  /* mjarrosage retiré (v-tri) */

})();

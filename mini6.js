/* Pixel Pause — mini-jeux, lot 6 : duels contre l'ordi et jeux d'adresse */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA,GRY=K.GRY,PAPER=K.PAPER;
  function inB(x,y,b){return x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]}
  function btn(g,b,txt,on,col){K.box(g,b[0],b[1],b[2],b[3],on?(col||INK):'#fff',INK,3,8);K.mono(g,txt,b[0]+b[2]/2,b[1]+b[3]/2,Math.min(20,b[3]*.42),on?CR:INK)}

  /* Yams, Mots mêlés et Le compte est bon : refaits dans yams.js, meles.js et compte.js */
  /* ===== 87. PROGRAMME LE ROBOT ===== */
  var RW=8,RH=5,RCMD={F:'Avance',L:'Tourne ↶',R:'Tourne ↷'};
  function rgen(S){for(;;){S.wall=[];for(var i=0;i<RW*RH;i++)S.wall.push(Math.random()<.22?1:0);S.r0={x:0,y:K.ri(0,RH-1),d:1};S.goal=[K.ri(4,RW-1),K.ri(0,RH-1)];S.wall[S.r0.y*RW]=0;S.wall[S.goal[1]*RW+S.goal[0]]=0;
    var seen={},q=[[0,S.r0.y,1,0]],best=-1;while(q.length){var c=q.shift(),k=c.slice(0,3)+'';if(seen[k])continue;seen[k]=1;if(c[0]===S.goal[0]&&c[1]===S.goal[1]){best=c[3];break}var D=[[0,-1],[1,0],[0,1],[-1,0]][c[2]],nx=c[0]+D[0],ny=c[1]+D[1];if(nx>=0&&ny>=0&&nx<RW&&ny<RH&&!S.wall[ny*RW+nx])q.push([nx,ny,c[2],c[3]+1]);q.push([c[0],c[1],(c[2]+1)%4,c[3]+1]);q.push([c[0],c[1],(c[2]+3)%4,c[3]+1])}
    if(best>=5&&best<=13){S.min=best;S.prog=[];S.run=null;S.rb={x:S.r0.x,y:S.r0.y,d:1};return}}}
  /* mjrobot retiré (v-tri) */
  function rgo(S){if(!S.prog.length||S.run)return;S.rb={x:S.r0.x,y:S.r0.y,d:1};S.run={i:0,t:.2};K.sfx('ui')}



  /* ===== 92. REMPLIS LE VERRE ===== */
  function vnew(S){S.sh=K.ri(0,2);S.tgt=K.rnd(.45,.85);S.lev=0;S.flow=0;S.pour=false;S.wait=0}
  /* mjremplir retiré (v-tri) */
})();

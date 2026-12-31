/* Pixel Pause — mini-jeux, lot 1 */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}

  /* ===== 7. INTERRUPTEURS : éteins toutes les lampes ===== */
  function lflip(S,i){var r=Math.floor(i/5),c=i%5;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var rr=r+d[0],cc=c+d[1];if(rr>=0&&rr<5&&cc>=0&&cc<5)S.L[rr*5+cc]^=1})}
  function lnew(S){S.L=[];for(var i=0;i<25;i++)S.L.push(0);var n=2+S.lv*2;for(var k=0;k<n;k++)lflip(S,K.ri(0,24));if(S.L.every(function(v){return !v}))lflip(S,12);S.mv=0}
  PP.mini({id:'mjinter',intro:'Chaque clic allume ou éteint une lampe et ses 4 voisines. Éteins toute la grille. Les niveaux deviennent plus durs. 3 minutes.',keys:'Clic ou toucher',
    init:function(S){S.lv=1;lnew(S)},
    hud:function(S){return '<span>Niveau <b>'+S.lv+'</b></span><span>Coups <b>'+S.mv+'</b></span><span>Temps <b>'+Math.max(0,180-S.t).toFixed(0)+'</b></span>'},
    step:function(S){if(S.t>=180)S.end('Tu as réussi <b>'+S.score+'</b> grilles.')},
    mouse:function(S,t,x,y){if(t!=='down')return;var c=Math.floor((x-W/2+225)/90),r=Math.floor((y-45)/90);if(c<0||c>4||r<0||r>4)return;lflip(S,r*5+c);S.mv++;K.sfx('ui');
      if(S.L.every(function(v){return !v})){S.score++;S.C.win();S.lv++;K.sfx('win');S.C.pop('Bravo !');lnew(S)}},
    draw:function(S,g){K.bg(g,'#1b1a2a');S.L.forEach(function(v,i){var x=W/2-225+(i%5)*90,y=45+Math.floor(i/5)*90;K.box(g,x+5,y+5,80,80,v?YEL:'#2e2c44',INK,3,12);if(v)K.circ(g,x+45,y+45,16,'#fff6c8')})}});

  /* ===== 10. ALLUMETTES : ne prends pas la dernière ===== */
  /* mjnim retiré (v-tri) */
  function ntake(S,k){if(k>S.n)return;S.n-=k;K.sfx('ui');S.msg=(S.mode==='duel'?'Joueur '+(S.turn+1):S.turn?'L\'ordi':'Tu')+(S.mode!=='duel'&&!S.turn?' prends ':' prend ')+k;if(S.n<=0){if(S.mode==='duel')S.end('Le joueur '+(S.turn+1)+' a pris la dernière : <b>joueur '+(2-S.turn)+' gagne !</b>');else if(S.turn)S.win('L\'ordi a pris la dernière. <b>Tu gagnes !</b>');else S.end('Tu as pris la dernière… <b>l\'ordi gagne</b>.');return}S.turn=1-S.turn}

  /* ===== 12. CALCUL ÉCLAIR ===== */
  function cnew(S){var lv=Math.min(5,1+Math.floor(S.score/5)),a,b,op=K.pick(lv<2?['+','−']:['+','−','×']),r;if(op==='+'){a=K.ri(2,10*lv+8);b=K.ri(2,10*lv+8);r=a+b}else if(op==='−'){a=K.ri(5,12*lv+10);b=K.ri(1,a);r=a-b}else{a=K.ri(2,3+lv*2);b=K.ri(2,9);r=a*b}
    var ch=[r];while(ch.length<4){var f=r+K.pick([-10,-2,-1,1,2,10,K.ri(-6,6)]);if(f>=0&&ch.indexOf(f)<0)ch.push(f)}S.q=a+' '+op+' '+b;S.r=r;S.ch=K.shuffle(ch);S.flash=0}
  /* mjcalcul retiré (v-tri) */
  function cans(S,i){if(S.ch[i]===S.r){S.add(1);S.time+=2;S.ok=true;K.sfx('pickup')}else{S.time-=3;S.ok=false;K.sfx('hurt');S.C.shake(5)}S.flash=.25;cnew(S)}

})();

/* Pixel Pause — mini-jeux, lot 3 */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}
  function act(k){return k==='Space'||k==='Enter'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ'}

  /* Bouclier et Traversée : refaits dans bouclier.js et traversee.js */

  /* ===== 40. INONDATION : une seule couleur ===== */
  var FC=[RED,YEL,GRN,BLU,PUR,ORA];
  function fnew(S){S.n=12;S.g=[];for(var i=0;i<144;i++)S.g.push(K.ri(0,5));S.mv=0;S.max=22;fgrow(S)}
  function fgrow(S){var c=S.g[0],seen={0:1},st=[0];while(st.length){var i=st.pop(),r=Math.floor(i/12),cc=i%12;[[r-1,cc],[r+1,cc],[r,cc-1],[r,cc+1]].forEach(function(p){if(p[0]<0||p[0]>11||p[1]<0||p[1]>11)return;var j=p[0]*12+p[1];if(!seen[j]&&S.g[j]===c){seen[j]=1;st.push(j)}})}S.own=seen;return Object.keys(seen).length}
  PP.mini({id:'mjinondation',intro:'Pars du coin en haut à gauche. Choisis une couleur : ta zone prend cette couleur et avale les cases voisines de la même couleur. Remplis toute la grille en 22 coups maximum. Le score compte les grilles réussies d\'affilée.',keys:'Clic sur une couleur (ou sur la grille) · <kbd>1</kbd> à <kbd>6</kbd>',
    init:function(S){fnew(S)},
    hud:function(S){return '<span>Grilles <b>'+S.score+'</b></span><span>Coups <b>'+S.mv+' / '+S.max+'</b></span>'},
    key:function(S,k,down){var m=/^(Digit|Numpad)([1-6])$/.exec(k);if(down&&m)fpick(S,+m[2]-1)},
    mouse:function(S,t,x,y){if(t!=='down')return;if(x>700){var i=Math.floor((y-40)/76);if(i>=0&&i<6)fpick(S,i)}else{var c=Math.floor((x-200)/40),r=Math.floor((y-30)/40);if(c>=0&&c<12&&r>=0&&r<12)fpick(S,S.g[r*12+c])}},
    draw:function(S,g){K.bg(g,'#2b2622');S.g.forEach(function(v,i){K.box(g,200+(i%12)*40,30+Math.floor(i/12)*40,40,40,FC[v])});K.box(g,200,30,480,480,null,CR,3);FC.forEach(function(c,i){K.box(g,730,46+i*76,150,64,c,CR,3,10);K.mono(g,String(i+1),750,78+i*76,16,INK)})}});
  function fpick(S,c){if(c===S.g[0])return;Object.keys(S.own).forEach(function(i){S.g[i]=c});S.mv++;K.sfx('ui');var n=fgrow(S);if(n===144){S.add(1);S.C.win();K.sfx('win');S.C.pop('Grille remplie !');fnew(S)}else if(S.mv>=S.max)S.end('Plus de coups ! Grilles réussies : <b>'+S.score+'</b>')}


  /* ===== 43. RYTHME : 4 colonnes ===== */
  var RK=['KeyD','KeyF','KeyJ','KeyK'],RC=[RED,YEL,GRN,BLU];
  PP.mini({id:'mjrythme',intro:'Les notes descendent dans 4 colonnes. Appuie sur la bonne touche quand elles passent sur la ligne. 10 notes ratées et c\'est fini.',keys:'<kbd>D</kbd> <kbd>F</kbd> <kbd>J</kbd> <kbd>K</kbd> (ou <kbd>←</kbd><kbd>↓</kbd><kbd>↑</kbd><kbd>→</kbd>), ou toucher les colonnes',
    init:function(S){S.n=[];S.sp=1;S.miss=0;S.combo=0;S.lit=[0,0,0,0];S.msg='';S.mt=0;S.beat=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Combo <b>x'+S.combo+'</b></span><span>Ratées <b>'+S.miss+' / 10</b></span>'},
    step:function(S,C,dt){var v=260+S.t*3;S.sp-=dt;if(S.sp<=0){var bpm=Math.min(220,100+S.t*1.5);S.sp=60/bpm*K.pick([1,1,.5,2]);S.n.push({c:K.ri(0,3),y:-20});if(Math.random()<Math.min(.25,S.t/200))S.n.push({c:K.ri(0,3),y:-20});K.sfx('tick')}
      S.n=S.n.filter(function(n){n.y+=v*dt;if(n.y>480+40){S.miss++;S.combo=0;S.msg='Raté';S.mt=.4;if(S.miss>=10)S.end();return false}return !n.done});S.lit=S.lit.map(function(l){return Math.max(0,l-dt)});if(S.mt>0)S.mt-=dt},
    key:function(S,k,down){if(!down)return;var i=RK.indexOf(k);if(i<0)i=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(k);if(i>=0)rhit(S,i)},
    mouse:function(S,t,x){if(t==='down')rhit(S,K.clamp(Math.floor((x-W/2+200)/100),0,3))},
    draw:function(S,g){K.bg(g,INK);for(var i=0;i<4;i++){var x=W/2-200+i*100;K.box(g,x,0,100,H,i%2?'#1c1a18':'#211e1b');if(S.lit[i]>0){g.globalAlpha=S.lit[i]*3;K.box(g,x,0,100,H,RC[i]);g.globalAlpha=1}K.circ(g,x+50,480,34,null,RC[i],4);K.mono(g,['D','F','J','K'][i],x+50,480,18,CR)}
      S.n.forEach(function(n){K.circ(g,W/2-150+n.c*100,n.y,30,RC[n.c],CR,3)});if(S.mt>0)K.txt(g,S.msg,W/2+330,240,44,S.msg==='Parfait'?YEL:S.msg==='Raté'?RED:CR)}});
  function rhit(S,i){S.lit[i]=.25;var best=null,bd=60;S.n.forEach(function(n){if(n.c===i&&!n.done){var d=Math.abs(n.y-480);if(d<bd){bd=d;best=n}}});if(!best){S.combo=0;return}best.done=true;S.combo++;var p=bd<15?3:bd<35?2:1;S.add(p*10*Math.min(4,1+Math.floor(S.combo/10)));S.msg=p===3?'Parfait':p===2?'Bien':'Ok';S.mt=.4;K.burst(S,W/2-150+i*100,480,RC[i],8)}

})();

/* Pixel Pause — mini-jeux, lot 5 : cerveau et casse-têtes */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA,GRY=K.GRY,PAPER=K.PAPER;
  function inB(x,y,b){return x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]}
  function btn(g,b,txt,on,col){K.box(g,b[0],b[1],b[2],b[3],on?(col||INK):'#fff',INK,3,8);K.mono(g,txt,b[0]+b[2]/2,b[1]+b[3]/2,Math.min(22,b[3]*.45),on?CR:INK)}
  /* pavé numérique à l'écran, commun à plusieurs jeux */
  function pad(x,y){var b=[];for(var i=0;i<10;i++){var n=(i+1)%10,c=i<9?i%3:1,r=i<9?Math.floor(i/3):3;b.push({k:String(n),r:[x+c*64,y+r*52,58,46]})}b.push({k:'⌫',r:[x,y+156,58,46]});b.push({k:'OK',r:[x+128,y+156,58,46]});return b}
  function padDraw(g,P){P.forEach(function(p){btn(g,p.r,p.k,p.k==='OK',RED)})}
  function padHit(P,x,y){var r=null;P.forEach(function(p){if(inB(x,y,p.r))r=p.k});return r}
  function digitKey(k){var m=/^(Digit|Numpad)([0-9])$/.exec(k);return m?m[2]:k==='Backspace'?'⌫':(k==='Enter'||k==='NumpadEnter')?'OK':null}

  /* ===== 62. FAIS 10 ===== */
  var DX=8,DY=5;
  PP.mini({id:'mjdix',intro:'Clique deux chiffres dont la somme fait 10. Ils disparaissent et d\'autres arrivent. Une mauvaise paire te coûte 2 secondes. 60 secondes.',keys:'Clic ou toucher',
    init:function(S){S.g=[];for(var i=0;i<DX*DY;i++)S.g.push(K.ri(1,9));S.sel=-1;S.pen=0;S.fl=[]},
    hud:function(S){return '<span>Paires <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(60-S.t-S.pen))+'</b></span>'},
    step:function(S,C,dt){if(S.t+S.pen>=60)S.end('Paires trouvées : <b>'+S.score+'</b>');S.fl=S.fl.filter(function(f){f.t-=dt;return f.t>0})},
    mouse:function(S,t,x,y){if(t!=='down')return;var cx=Math.floor((x-160)/80),cy=Math.floor((y-60)/84);if(cx<0||cx>=DX||cy<0||cy>=DY)return;var i=cy*DX+cx;if(S.sel<0){S.sel=i;K.sfx('tick');return}if(S.sel===i){S.sel=-1;return}
      if(S.g[S.sel]+S.g[i]===10){S.add(1);K.sfx('pickup');[S.sel,i].forEach(function(j){S.fl.push({i:j,t:.3});S.g[j]=Math.random()<.5?10-S.g[K.ri(0,DX*DY-1)]||5:K.ri(1,9);if(S.g[j]===10||S.g[j]<1)S.g[j]=K.ri(1,9)})}else{S.pen+=2;K.sfx('hurt');S.C.shake(4)}S.sel=-1},
    draw:function(S,g){K.bg(g,PAPER);S.g.forEach(function(n,i){var x=160+(i%DX)*80,y=60+Math.floor(i/DX)*84,f=S.fl.some(function(q){return q.i===i});K.box(g,x+4,y+4,72,76,i===S.sel?YEL:f?GRN:'#fff',INK,3,10);K.txt(g,String(n),x+40,y+44,44,INK)})}});

  /* ===== 63. SUITE LOGIQUE ===== */
  function snew(S){var t=K.ri(0,Math.min(5,1+Math.floor(S.score/2))),a=K.ri(1,9),d=K.ri(2,9),s=[],i;
    if(t===0)for(i=0;i<6;i++)s.push(a+d*i);else if(t===1){var r=K.ri(2,3);a=K.ri(1,4);for(i=0;i<6;i++)s.push(a*Math.pow(r,i))}else if(t===2){var o=K.ri(1,6);for(i=0;i<6;i++)s.push((i+o)*(i+o))}
    else if(t===3){var b=K.ri(1,6);s=[a,b];for(i=2;i<6;i++)s.push(s[i-1]+s[i-2])}else if(t===4){var x=K.ri(3,9),y=K.ri(1,x-1);s=[a+10];for(i=1;i<6;i++)s.push(s[i-1]+(i%2?x:-y))}else{s=[a];for(i=1;i<6;i++)s.push(s[i-1]+i*K.ri(1,1)+(d>5?i:0))}
    var ans=s[5],opts=[ans];while(opts.length<4){var w=ans+K.pick([-1,1])*K.ri(1,Math.max(3,Math.round(ans*.2)));if(w>0&&opts.indexOf(w)<0)opts.push(w)}S.seq=s.slice(0,5);S.ans=ans;S.opts=K.shuffle(opts)}
  PP.mini({id:'mjsuite',intro:'Trouve le nombre qui continue la suite. Additions, multiplications, carrés, suites qui alternent… Une erreur coûte 5 secondes. 60 secondes.',keys:'Clic sur la réponse ou <kbd>1</kbd> à <kbd>4</kbd>',
    init:function(S){S.pen=0;snew(S)},
    hud:function(S){return '<span>Bonnes réponses <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(60-S.t-S.pen))+'</b></span>'},
    step:function(S){if(S.t+S.pen>=60)S.end('Suites trouvées : <b>'+S.score+'</b>')},
    mouse:function(S,t,x,y){if(t!=='down')return;S.opts.forEach(function(o,i){if(inB(x,y,[120+i*190,330,160,90]))sans(S,o)})},
    key:function(S,k,down){var d=digitKey(k);if(down&&d&&+d>=1&&+d<=4)sans(S,S.opts[+d-1])},
    draw:function(S,g){K.bg(g,PAPER);S.seq.concat(['?']).forEach(function(n,i){var x=80+i*135;K.box(g,x,120,120,110,n==='?'?YEL:'#fff',INK,3,12);K.txt(g,String(n),x+60,176,String(n).length>3?36:52,INK)});S.opts.forEach(function(o,i){var b=[120+i*190,330,160,90];K.box(g,b[0],b[1],b[2],b[3],INK,null,0,12);K.txt(g,String(o),b[0]+80,b[1]+46,42,CR);K.mono(g,String(i+1),b[0]+14,b[1]+14,13,GRY)})}});
  function sans(S,o){if(o===S.ans){S.add(1);K.sfx('pickup')}else{S.pen+=5;K.sfx('hurt');S.C.pop('C\'était '+S.ans,'#e2361b')}snew(S)}

  /* ===== 64. LABYRINTHE ===== */
  function lgen(S){var cw=8+S.lv*2,ch=5+S.lv;cw=Math.min(cw,30);ch=Math.min(ch,16);var c=[];for(var i=0;i<cw*ch;i++)c.push(15);var seen=[],st=[0];seen[0]=true;
    while(st.length){var cur=st[st.length-1],x=cur%cw,y=Math.floor(cur/cw),nb=[];if(y>0&&!seen[cur-cw])nb.push([cur-cw,1,4]);if(x<cw-1&&!seen[cur+1])nb.push([cur+1,2,8]);if(y<ch-1&&!seen[cur+cw])nb.push([cur+cw,4,1]);if(x>0&&!seen[cur-1])nb.push([cur-1,8,2]);
      if(!nb.length){st.pop();continue}var n=K.pick(nb);c[cur]&=~n[1];c[n[0]]&=~n[2];seen[n[0]]=true;st.push(n[0])}S.m={c:c,w:cw,h:ch,s:Math.min(Math.floor(900/cw),Math.floor(470/ch))};S.p=[0,0];S.trail=[[0,0]]}
  PP.mini({id:'mjlaby',intro:'Sors du labyrinthe : va du coin en haut à gauche jusqu\'au drapeau. Chaque sortie mène à un labyrinthe plus grand. 2 minutes.',keys:'Flèches / ZQSD (maintiens pour avancer vite) ou clic dans une direction',
    init:function(S){S.lv=0;lgen(S);S.cd=0},
    hud:function(S){return '<span>Labyrinthes <b>'+S.lv+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(120-S.t))+'</b></span>'},
    step:function(S,C,dt){if(S.t>=120){S.end('Labyrinthes réussis : <b>'+S.lv+'</b>');return}S.cd-=dt;if(S.cd<=0){var d=C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?0:C.keys.ArrowRight||C.keys.KeyD?1:C.keys.ArrowDown||C.keys.KeyS?2:C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?3:-1;if(d>=0){lmove(S,d);S.cd=.09}}},
    key:function(S,k,down){if(!down)return;var d={ArrowUp:0,KeyW:0,KeyZ:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3,KeyQ:3}[k];if(d!=null){lmove(S,d);S.cd=.2}},
    mouse:function(S,t,x,y){if(t!=='down')return;var m=S.m,ox=(W-m.w*m.s)/2,oy=50+(470-m.h*m.s)/2,px=ox+(S.p[0]+.5)*m.s,py=oy+(S.p[1]+.5)*m.s,dx=x-px,dy=y-py;if(Math.abs(dx)>Math.abs(dy))lmove(S,dx>0?1:3);else lmove(S,dy>0?2:0)},
    draw:function(S,g){K.bg(g,PAPER);var m=S.m,s=m.s,ox=(W-m.w*s)/2,oy=50+(470-m.h*s)/2;K.box(g,ox,oy,m.w*s,m.h*s,'#fff');g.globalAlpha=.25;S.trail.forEach(function(t){K.box(g,ox+t[0]*s+s*.3,oy+t[1]*s+s*.3,s*.4,s*.4,BLU)});g.globalAlpha=1;
      g.strokeStyle=INK;g.lineWidth=Math.max(2,s/10);g.lineCap='round';g.beginPath();m.c.forEach(function(v,i){var x=ox+(i%m.w)*s,y=oy+Math.floor(i/m.w)*s;if(v&1){g.moveTo(x,y);g.lineTo(x+s,y)}if(v&2){g.moveTo(x+s,y);g.lineTo(x+s,y+s)}if(v&4){g.moveTo(x,y+s);g.lineTo(x+s,y+s)}if(v&8){g.moveTo(x,y);g.lineTo(x,y+s)}});g.stroke();
      var fx=ox+(m.w-.5)*s,fy=oy+(m.h-.5)*s;K.line(g,fx-s*.2,fy+s*.3,fx-s*.2,fy-s*.3,INK,2);K.box(g,fx-s*.2,fy-s*.3,s*.4,s*.25,RED);K.circ(g,ox+(S.p[0]+.5)*s,oy+(S.p[1]+.5)*s,s*.32,RED,INK,2)}});
  function lmove(S,d){var m=S.m,i=S.p[1]*m.w+S.p[0],bit=[1,2,4,8][d];if(m.c[i]&bit)return;S.p[0]+=[0,1,0,-1][d];S.p[1]+=[-1,0,1,0][d];S.trail.push([S.p[0],S.p[1]]);if(S.p[0]===m.w-1&&S.p[1]===m.h-1){S.lv++;S.add(50+S.lv*20);K.sfx('win');S.C.pop('Sorti !');lgen(S)}}

  /* ===== 65. CAISSES ===== */
  var SOK=[[' ######',' #    #','## ## #','#  .  #','# $$. #','#@    #','#######'],['#######','#.  @ #','# $   #','#   $.#','#######'],['  #####','###   #','#. $# #','# $ . #','#.$ ###','## @#','  ####'],['########','#  .   #','# $$#  #','#.  # @#','#   $  #','#  .   #','########'],['########','#   #  #','# $  $ #','##.##. #','#  @ $ #','#  .   #','########'],['#######','#  .  #','# $#$ #','#. @ .#','# $#$ #','#  .  #','#######']];
  function sload(S){var L=SOK[S.lv];S.L=L.map(function(r){return r.split('')});S.b=[];S.goal=[];S.L.forEach(function(r,y){r.forEach(function(c,x){if(c==='$'||c==='*')S.b.push([x,y]);if(c==='.'||c==='*'||c==='+')S.goal.push([x,y]);if(c==='@'||c==='+')S.p=[x,y];if('$.@*+'.indexOf(c)>=0)r[x]=' '})});S.hist=[];S.mv=0}
  PP.mini({id:'mjcaisses',intro:'Pousse toutes les caisses sur les croix. Tu ne peux que pousser, jamais tirer, et une seule caisse à la fois. 6 niveaux. Coincé ? <kbd>R</kbd> recommence le niveau, <kbd>U</kbd> annule un pas.',keys:'Flèches / ZQSD · <kbd>U</kbd> annuler · <kbd>R</kbd> recommencer',
    init:function(S){S.lv=0;sload(S)},
    hud:function(S){return '<span>Niveau <b>'+(S.lv+1)+' / '+SOK.length+'</b></span><span>Pas <b>'+S.mv+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    key:function(S,k,down){if(!down)return;if(k==='KeyR'){sload(S);return}if(k==='KeyU'||k==='Backspace'){var h=S.hist.pop();if(h){S.p=h[0];S.b=h[1];S.mv--}return}var d={ArrowUp:[0,-1],KeyW:[0,-1],KeyZ:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],KeyQ:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[k];if(d)smove(S,d)},
    mouse:function(S,t,x,y){if(t!=='down')return;var c=scell(S),dx=x-(c.ox+(S.p[0]+.5)*c.s),dy=y-(c.oy+(S.p[1]+.5)*c.s);if(Math.abs(dx)<c.s/2&&Math.abs(dy)<c.s/2)return;smove(S,Math.abs(dx)>Math.abs(dy)?[dx>0?1:-1,0]:[0,dy>0?1:-1])},
    draw:function(S,g){K.bg(g,'#3a3630');var c=scell(S),s=c.s;S.L.forEach(function(r,y){r.forEach(function(ch,x){var px=c.ox+x*s,py=c.oy+y*s;if(ch==='#')K.box(g,px,py,s,s,'#8a5a3a',INK,2);else if(sinside(S,x,y))K.box(g,px,py,s,s,PAPER,'rgba(20,18,16,.1)',1)})});
      S.goal.forEach(function(q){var px=c.ox+(q[0]+.5)*s,py=c.oy+(q[1]+.5)*s;K.line(g,px-s*.2,py-s*.2,px+s*.2,py+s*.2,RED,4);K.line(g,px+s*.2,py-s*.2,px-s*.2,py+s*.2,RED,4)});
      S.b.forEach(function(b){var on=S.goal.some(function(q){return q[0]===b[0]&&q[1]===b[1]}),px=c.ox+b[0]*s,py=c.oy+b[1]*s;K.box(g,px+4,py+4,s-8,s-8,on?GRN:YEL,INK,3,4);K.line(g,px+8,py+8,px+s-8,py+s-8,INK,2);K.line(g,px+s-8,py+8,px+8,py+s-8,INK,2)});
      K.circ(g,c.ox+(S.p[0]+.5)*s,c.oy+(S.p[1]+.5)*s,s*.34,BLU,INK,3)}});
  function scell(S){var w=Math.max.apply(null,S.L.map(function(r){return r.length})),h=S.L.length,s=Math.min(Math.floor(860/w),Math.floor(440/h),70);return {s:s,ox:(W-w*s)/2,oy:50+(480-h*s)/2}}
  function sinside(S,x,y){if(S.L[y][x]==='#')return false;var l=S.L[y].slice(0,x).indexOf('#')>=0,r=S.L[y].slice(x).indexOf('#')>=0;return l&&r}
  function swall(S,x,y){return !S.L[y]||S.L[y][x]!==' '&&S.L[y][x]!==undefined?true:S.L[y][x]===undefined}
  function sbox(S,x,y){for(var i=0;i<S.b.length;i++)if(S.b[i][0]===x&&S.b[i][1]===y)return i;return -1}
  function smove(S,d){var nx=S.p[0]+d[0],ny=S.p[1]+d[1];if(swall(S,nx,ny))return;var bi=sbox(S,nx,ny),snap=[S.p.slice(),S.b.map(function(b){return b.slice()})];if(bi>=0){var bx=nx+d[0],by=ny+d[1];if(swall(S,bx,by)||sbox(S,bx,by)>=0)return;S.b[bi]=[bx,by];K.sfx('tick')}S.hist.push(snap);S.p=[nx,ny];S.mv++;
    if(S.b.every(function(b){return S.goal.some(function(q){return q[0]===b[0]&&q[1]===b[1]})})){S.add(100+Math.max(0,100-S.mv));K.sfx('win');S.lv++;if(S.lv>=SOK.length){S.win('Les '+SOK.length+' niveaux sont finis ! Score <b>'+S.score+'</b>');return}S.C.pop('Niveau réussi !');sload(S)}}

  /* ===== 66. TUYAUX ===== */
  var TC=8,TR=5;function rot(m){return ((m<<1)|(m>>3))&15}
  function tgen(S){var r0=K.ri(0,TR-1),r1=K.ri(0,TR-1),path=null;for(var tries=0;tries<200&&!path;tries++){var p=[[0,r0]],seen={};seen[r0*TC]=1;(function walk(){var c=p[p.length-1];if(c[0]===TC-1&&c[1]===r1)return true;var nb=K.shuffle([[1,0],[0,1],[0,-1],[-1,0],[1,0]]);for(var i=0;i<nb.length;i++){var x=c[0]+nb[i][0],y=c[1]+nb[i][1];if(x<0||x>=TC||y<0||y>=TR||seen[y*TC+x])continue;seen[y*TC+x]=1;p.push([x,y]);if(p.length<40&&walk())return true;p.pop()}return false})()&&(path=p)}
    var m=[];for(var i=0;i<TC*TR;i++)m.push(K.pick([5,3,3,7,5]));path.forEach(function(c,i){var v=0,prev=i?path[i-1]:[-1,r0],next=i<path.length-1?path[i+1]:[TC,r1];[prev,next].forEach(function(o){var dx=o[0]-c[0],dy=o[1]-c[1];v|=dy<0?1:dx>0?2:dy>0?4:8});m[c[1]*TC+c[0]]=v});
    S.m=m.map(function(v){var k=K.ri(0,3);for(var j=0;j<k;j++)v=rot(v);return v});S.r0=r0;S.r1=r1;S.wet=tflow(S)}
  function tflow(S){var w={},st=[[0,S.r0,8]],ok=false;while(st.length){var c=st.pop(),i=c[1]*TC+c[0];if(c[0]<0||c[0]>=TC||c[1]<0||c[1]>=TR)continue;var v=S.m[i];if(!(v&c[2])||w[i])continue;w[i]=1;if(c[0]===TC-1&&c[1]===S.r1&&(v&2))ok=true;if(v&1)st.push([c[0],c[1]-1,4]);if(v&2)st.push([c[0]+1,c[1],8]);if(v&4)st.push([c[0],c[1]+1,1]);if(v&8)st.push([c[0]-1,c[1],2])}w.ok=ok;return w}
  PP.mini({id:'mjtuyaux',intro:'Fais couler l\'eau de gauche à droite : clique sur les tuyaux pour les tourner jusqu\'à former un chemin. Le plus de circuits possible en 2 minutes.',keys:'Clic ou toucher (tourne d\'un quart de tour)',
    init:function(S){S.lv=0;S.wait=0;tgen(S)},
    hud:function(S){return '<span>Circuits <b>'+S.lv+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(120-S.t))+'</b></span>'},
    step:function(S,C,dt){if(S.t>=120){S.end('Circuits réussis : <b>'+S.lv+'</b>');return}if(S.wait>0){S.wait-=dt;if(S.wait<=0)tgen(S)}},
    mouse:function(S,t,x,y){if(t!=='down'||S.wait>0)return;var cx=Math.floor((x-120)/90),cy=Math.floor((y-50)/90);if(cx<0||cx>=TC||cy<0||cy>=TR)return;var i=cy*TC+cx;S.m[i]=rot(S.m[i]);K.sfx('tick');S.wet=tflow(S);if(S.wet.ok){S.lv++;S.add(100);K.sfx('win');S.C.pop('L\'eau passe !');S.wait=.9}},
    draw:function(S,g){K.bg(g,'#3a3630');K.box(g,40,50+S.r0*90+30,80,30,BLU);K.box(g,840,50+S.r1*90+30,80,30,S.wet.ok?BLU:'#6a6560');
      S.m.forEach(function(v,i){var x=120+(i%TC)*90,y=50+Math.floor(i/TC)*90,cx=x+45,cy=y+45,wet=S.wet[i];K.box(g,x+2,y+2,86,86,PAPER,INK,2,6);var col=wet?BLU:'#8a8378';
        if(v&1)K.box(g,cx-13,y+2,26,45,col);if(v&2)K.box(g,cx,cy-13,45,26,col);if(v&4)K.box(g,cx-13,cy,26,45,col);if(v&8)K.box(g,x+2,cy-13,45,26,col);K.circ(g,cx,cy,13,col)})}});

  /* ===== 67. CODE SECRET ===== */
  var MC=[RED,YEL,GRN,BLU,PUR,ORA];
  function mnew(S){S.code=[0,0,0,0].map(function(){return K.ri(0,5)});S.rows=[];S.cur=[]}
  PP.mini({id:'mjmastermind',intro:'Devine le code secret de 4 couleurs (une couleur peut revenir). Après chaque essai : un rond noir = bonne couleur bien placée, un rond blanc = bonne couleur mal placée. 10 essais par code, 3 codes.',keys:'Clic sur les couleurs ou <kbd>1</kbd> à <kbd>6</kbd> · <kbd>⌫</kbd> effacer · <kbd>Entrée</kbd> valider',
    init:function(S){S.n=0;mnew(S)},
    hud:function(S){return '<span>Code <b>'+(S.n+1)+' / 3</b></span><span>Essai <b>'+(S.rows.length+1)+' / 10</b></span><span>Score <b>'+S.score+'</b></span>'},
    key:function(S,k,down){if(!down)return;var d=digitKey(k);if(d&&+d>=1&&+d<=6)mput(S,+d-1);if(d==='⌫')S.cur.pop();if(d==='OK')mok(S)},
    mouse:function(S,t,x,y){if(t!=='down')return;MC.forEach(function(c,i){if(K.dist(x,y,560+(i%3)*80,170+Math.floor(i/3)*80)<32)mput(S,i)});if(inB(x,y,[520,340,150,56]))S.cur.pop();if(inB(x,y,[690,340,150,56]))mok(S)},
    draw:function(S,g){K.bg(g,PAPER);K.box(g,60,20,400,500,'#fff',INK,3,12);for(var r=0;r<10;r++){var y=44+r*48,row=S.rows[r],cur=r===S.rows.length;if(cur)K.box(g,66,y-22,388,44,'rgba(243,198,35,.3)');for(var j=0;j<4;j++){var c=row?row.g[j]:cur?S.cur[j]:null;K.circ(g,110+j*60,y,16,c!=null?MC[c]:'#e9e2d3',INK,2)}
        if(row)for(j=0;j<4;j++){var f=j<row.b?INK:j<row.b+row.w?'#fff':null;K.circ(g,370+(j%2)*22,y-9+Math.floor(j/2)*18,7,f||'#e9e2d3',INK,1.5)}}
      MC.forEach(function(c,i){K.circ(g,560+(i%3)*80,170+Math.floor(i/3)*80,30,c,INK,3);K.mono(g,String(i+1),560+(i%3)*80,170+Math.floor(i/3)*80,16,INK)});btn(g,[520,340,150,56],'Effacer');btn(g,[690,340,150,56],'Valider',S.cur.length===4,RED);
      if(S.show){S.code.forEach(function(c,j){K.circ(g,580+j*60,460,20,MC[c],INK,3)});K.mono(g,'Le code était :',700,420,16,INK)}}});
  function mput(S,c){if(S.cur.length<4){S.cur.push(c);K.sfx('tick')}}
  function mok(S){if(S.cur.length<4)return;var b=0,w=0,a=S.code.slice(),g=S.cur.slice();for(var i=0;i<4;i++)if(g[i]===a[i]){b++;a[i]=g[i]=-1}for(i=0;i<4;i++)if(g[i]>=0){var j=a.indexOf(g[i]);if(j>=0){w++;a[j]=-1}}S.rows.push({g:S.cur,b:b,w:w});S.cur=[];
    if(b===4){S.add((11-S.rows.length)*10);K.sfx('win');S.C.pop('Trouvé en '+S.rows.length+' essais !');mnext(S)}else if(S.rows.length>=10){K.sfx('lose');S.show=true;setTimeout(function(){S.show=false;mnext(S)},1800)}else K.sfx('ui')}
  function mnext(S){S.n++;if(S.n>=3){S.end('Les 3 codes sont joués. Score <b>'+S.score+'</b>');return}mnew(S)}

  /* ===== 68. CHIFFRES FLASH ===== */
  function fshow(S){S.num='';for(var i=0;i<S.len;i++)S.num+=String(i?K.ri(0,9):K.ri(1,9));S.ph='show';S.tl=.8+S.len*.3;S.in=''}
  PP.mini({id:'mjflash',intro:'Un nombre s\'affiche un court instant. Retiens-le puis tape-le. À chaque bonne réponse, il prend un chiffre de plus. 3 erreurs et c\'est fini.',keys:'Chiffres du clavier ou pavé à l\'écran · <kbd>Entrée</kbd> valider',
    init:function(S){S.len=3;S.err=0;S.P=pad(600,170);fshow(S)},
    hud:function(S){return '<span>Chiffres <b>'+S.len+'</b></span><span>Score <b>'+S.score+'</b></span><span>Erreurs <b>'+S.err+' / 3</b></span>'},
    step:function(S,C,dt){if(S.ph==='show'){S.tl-=dt;if(S.tl<=0)S.ph='in'}else if(S.ph==='res'){S.tl-=dt;if(S.tl<=0)fshow(S)}},
    key:function(S,k,down){if(down)finp(S,digitKey(k))},mouse:function(S,t,x,y){if(t==='down')finp(S,padHit(S.P,x,y))},
    draw:function(S,g){K.bg(g,PAPER);K.box(g,60,150,480,150,'#fff',INK,3,12);if(S.ph==='show'){K.txt(g,S.num,300,226,S.len>9?50:70,INK);K.box(g,60,320,480*S.tl/(.8+S.len*.3),8,RED)}else if(S.ph==='in'){K.txt(g,S.in+(Math.floor(S.t*3)%2?'_':' '),300,226,S.len>9?50:70,BLU)}else{K.txt(g,S.ok?'Bravo !':S.num,300,210,S.len>9?50:60,S.ok?GRN:RED);if(!S.ok)K.mono(g,'tu as tapé '+S.in,300,270,18,INK)}padDraw(g,S.P)}});
  function finp(S,k){if(!k||S.ph!=='in')return;if(k==='⌫'){S.in=S.in.slice(0,-1);return}if(k==='OK'||S.in.length>=S.len){fcheck(S);return}S.in+=k;K.sfx('tick');if(S.in.length>=S.len)fcheck(S)}
  function fcheck(S){S.ok=S.in===S.num;S.ph='res';S.tl=1.2;if(S.ok){S.add(S.len);S.len++;K.sfx('pickup')}else{S.err++;K.sfx('hurt');if(S.err>=3){S.end('Record de chiffres retenus : <b>'+(S.len-1)+'</b> · score <b>'+S.score+'</b>')}}}

  /* ===== 69. ROTATION MENTALE ===== */
  function pnorm(c){var mx=Math.min.apply(null,c.map(function(p){return p[0]})),my=Math.min.apply(null,c.map(function(p){return p[1]}));return c.map(function(p){return [p[0]-mx,p[1]-my]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]})}
  function pkey(c){return pnorm(c).join(';')}
  function prot(c,k){for(var i=0;i<k;i++)c=c.map(function(p){return [-p[1],p[0]]});return pnorm(c)}
  function pmir(c){return pnorm(c.map(function(p){return [-p[0],p[1]]}))}
  function pshape(n){for(;;){var c=[[0,0]],has={'0,0':1};while(c.length<n){var b=K.pick(c),d=K.pick([[1,0],[-1,0],[0,1],[0,-1]]),q=[b[0]+d[0],b[1]+d[1]];if(!has[q]){has[q]=1;c.push(q)}}c=pnorm(c);var m=pmir(c),ok=true;for(var k=0;k<4;k++)if(pkey(prot(c,k))===pkey(m))ok=false;if(ok)return c}}
  function rnew(S){var n=Math.min(8,5+Math.floor(S.score/4)),c=pshape(n);S.base=c;var good=prot(c,K.ri(1,3)),opts=[{c:good,ok:true}];var mk=pmir(c);var used={};used[pkey(good)]=1;
    while(opts.length<4){var o=Math.random()<.75?prot(mk,K.ri(0,3)):prot(pshape(n),K.ri(0,3));if(!used[pkey(o)]){var same=false;for(var k=0;k<4;k++)if(pkey(prot(o,k))===pkey(c))same=true;if(!same){used[pkey(o)]=1;opts.push({c:o,ok:false})}}}S.opts=K.shuffle(opts)}
  function pdraw(g,c,x,y,s,col){var w=Math.max.apply(null,c.map(function(p){return p[0]}))+1,h=Math.max.apply(null,c.map(function(p){return p[1]}))+1;c.forEach(function(p){K.box(g,x-w*s/2+p[0]*s,y-h*s/2+p[1]*s,s,s,col,INK,2)})}
  PP.mini({id:'mjrotation',intro:'À gauche, une forme. À droite, quatre formes : une seule est la même forme simplement tournée. Les autres sont retournées comme dans un miroir. Une erreur coûte 5 secondes. 60 secondes.',keys:'Clic ou <kbd>1</kbd> à <kbd>4</kbd>',
    init:function(S){S.pen=0;rnew(S)},
    hud:function(S){return '<span>Bonnes réponses <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(60-S.t-S.pen))+'</b></span>'},
    step:function(S){if(S.t+S.pen>=60)S.end('Bonnes réponses : <b>'+S.score+'</b>')},
    mouse:function(S,t,x,y){if(t!=='down')return;S.opts.forEach(function(o,i){if(inB(x,y,[390+(i%2)*280,30+Math.floor(i/2)*250,250,230]))rans(S,o)})},
    key:function(S,k,down){var d=digitKey(k);if(down&&d&&+d>=1&&+d<=4)rans(S,S.opts[+d-1])},
    draw:function(S,g){K.bg(g,PAPER);K.box(g,30,120,320,300,'#fff',INK,3,12);pdraw(g,S.base,190,270,36,RED);S.opts.forEach(function(o,i){var b=[390+(i%2)*280,30+Math.floor(i/2)*250,250,230];K.box(g,b[0],b[1],b[2],b[3],'#fff',INK,3,12);pdraw(g,o.c,b[0]+125,b[1]+115,30,BLU);K.mono(g,String(i+1),b[0]+16,b[1]+16,14,GRY)})}});
  function rans(S,o){if(o.ok){S.add(1);K.sfx('pickup')}else{S.pen+=5;K.sfx('hurt');S.C.shake(4)}rnew(S)}

  /* ===== 70. COULEUR INTRUSE ===== */
  function inew(S){var n=Math.min(8,2+Math.floor((S.score+2)/3)),h=K.ri(0,359),s=K.ri(45,75),l=K.ri(40,60),d=Math.max(3,22-S.score*.8);S.n=n;S.odd=K.ri(0,n*n-1);S.c='hsl('+h+','+s+'%,'+l+'%)';S.c2='hsl('+h+','+s+'%,'+(l+(l>50?-d:d))+'%)'}
  PP.mini({id:'mjintrus',intro:'Toutes les cases ont la même couleur… sauf une, un tout petit peu différente. Trouve-la ! La grille grandit et l\'écart diminue. Une erreur coûte 3 secondes. 60 secondes.',keys:'Clic ou toucher',
    init:function(S){S.pen=0;inew(S)},
    hud:function(S){return '<span>Trouvées <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(60-S.t-S.pen))+'</b></span>'},
    step:function(S){if(S.t+S.pen>=60)S.end('Cases trouvées : <b>'+S.score+'</b>')},
    mouse:function(S,t,x,y){if(t!=='down')return;var sz=460/S.n,cx=Math.floor((x-250)/sz),cy=Math.floor((y-40)/sz);if(cx<0||cy<0||cx>=S.n||cy>=S.n)return;if(cy*S.n+cx===S.odd){S.add(1);K.sfx('pickup');inew(S)}else{S.pen+=3;K.sfx('hurt');S.C.shake(4)}},
    draw:function(S,g){K.bg(g,PAPER);var sz=460/S.n;for(var i=0;i<S.n*S.n;i++)K.box(g,250+(i%S.n)*sz+3,40+Math.floor(i/S.n)*sz+3,sz-6,sz-6,i===S.odd?S.c2:S.c,null,0,Math.min(12,sz/6))}});

  /* ===== 71. QUELLE HEURE ? ===== */
  function hfmt(h,m){return h+'h'+(m<10?'0':'')+m}
  function hnew(S){var h=K.ri(1,12),m=K.ri(0,11)*5;S.h=h;S.m=m;var ok=hfmt(h,m),o=[ok],c=[[(m/5)||12,h*5%60],[h,(m+30)%60],[h%12+1,m],[h,(m+10)%60],[(h+10)%12+1,m],[h,(m+55)%60]];K.shuffle(c).forEach(function(q){var s=hfmt(q[0],q[1]);if(o.length<4&&o.indexOf(s)<0)o.push(s)});S.opts=K.shuffle(o);S.ok=ok}
  PP.mini({id:'mjheure',intro:'Lis l\'heure sur l\'horloge et choisis la bonne réponse. Une erreur coûte 5 secondes. 60 secondes.',keys:'Clic ou <kbd>1</kbd> à <kbd>4</kbd>',
    init:function(S){S.pen=0;hnew(S)},
    hud:function(S){return '<span>Bonnes réponses <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(60-S.t-S.pen))+'</b></span>'},
    step:function(S){if(S.t+S.pen>=60)S.end('Heures lues : <b>'+S.score+'</b>')},
    mouse:function(S,t,x,y){if(t!=='down')return;S.opts.forEach(function(o,i){if(inB(x,y,[580,60+i*110,300,90]))hans(S,o)})},
    key:function(S,k,down){var d=digitKey(k);if(down&&d&&+d>=1&&+d<=4)hans(S,S.opts[+d-1])},
    draw:function(S,g){K.bg(g,PAPER);var cx=280,cy=270;K.circ(g,cx,cy,200,'#fff',INK,6);for(var i=0;i<60;i++){var a=i*Math.PI/30,r1=i%5?188:176;K.line(g,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,cx+Math.cos(a)*194,cy+Math.sin(a)*194,INK,i%5?1.5:4)}
      for(i=1;i<=12;i++){var b=i*Math.PI/6-Math.PI/2;K.txt(g,String(i),cx+Math.cos(b)*150,cy+Math.sin(b)*150,30,INK)}var am=S.m*Math.PI/30-Math.PI/2,ah=(S.h%12+S.m/60)*Math.PI/6-Math.PI/2;K.line(g,cx,cy,cx+Math.cos(ah)*100,cy+Math.sin(ah)*100,INK,10);K.line(g,cx,cy,cx+Math.cos(am)*165,cy+Math.sin(am)*165,RED,5);K.circ(g,cx,cy,10,INK);
      S.opts.forEach(function(o,i){K.box(g,580,60+i*110,300,90,INK,null,0,12);K.txt(g,o,730,105+i*110,44,CR);K.mono(g,String(i+1),596,76+i*110,13,GRY)})}});
  function hans(S,o){if(o===S.ok){S.add(1);K.sfx('pickup')}else{S.pen+=5;K.sfx('hurt');S.C.pop('Il était '+S.ok,'#e2361b')}hnew(S)}

  /* ===== 72. DE 1 À 25 ===== */
  PP.mini({id:'mjschulte',low:true,intro:'Clique les nombres de 1 à 25 dans l\'ordre, le plus vite possible. Ton score est ton temps : moins c\'est mieux.',keys:'Clic ou toucher',
    init:function(S){S.n=K.shuffle(Array.from({length:25},function(_,i){return i+1}));S.next=1;S.bad=-1;S.score=0},
    hud:function(S){return '<span>Prochain <b>'+S.next+'</b></span><span>Temps <b>'+S.t.toFixed(1)+' s</b></span>'},
    step:function(S){S.score=Math.round(S.t*10)/10;if(S.t>120)S.end('Trop long ! Arrêté à <b>'+S.next+'</b>.',true)},
    mouse:function(S,t,x,y){if(t!=='down')return;var cx=Math.floor((x-250)/92),cy=Math.floor((y-40)/92);if(cx<0||cy<0||cx>4||cy>4)return;var i=cy*5+cx;if(S.n[i]===S.next){S.next++;K.sfx('tick');if(S.next>25){S.score=Math.round(S.t*10)/10;S.end('Les 25 nombres en <b>'+S.score.toFixed(1)+' s</b> !')}}else{S.bad=i;K.sfx('hurt');setTimeout(function(){S.bad=-1},200)}},
    draw:function(S,g){K.bg(g,PAPER);S.n.forEach(function(n,i){var x=250+(i%5)*92,y=40+Math.floor(i/5)*92,done=n<S.next;K.box(g,x+3,y+3,86,86,i===S.bad?RED:done?'#d8d0c0':'#fff',INK,3,8);K.txt(g,String(n),x+46,y+48,40,done?GRY:INK)})}});

  /* ===== 73. PLUIE DE LETTRES ===== */
  var ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  PP.mini({id:'mjlettres',intro:'Des lettres tombent. Tape-les au clavier avant qu\'elles ne touchent le sol. 5 lettres au sol et c\'est fini. Ça accélère !',keys:'Clavier : tape la lettre',
    init:function(S){S.l=[];S.sp=0;S.life=5},
    hud:function(S){return '<span>Lettres <b>'+S.score+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.35,1.3-S.t/60);S.l.push({c:ABC[K.ri(0,25)],x:K.rnd(60,W-60),y:-30,v:K.rnd(60,90)+S.t*2.2})}S.l.forEach(function(l){l.y+=l.v*dt;if(l.y>480&&!l.dead){l.dead=true;S.life--;K.sfx('hurt');S.C.shake(4);if(S.life<=0)S.end('Lettres attrapées : <b>'+S.score+'</b>')}});S.l=S.l.filter(function(l){return !l.dead})},
    key:function(S,k,down,C,e){if(!down)return;var ch=e&&e.key&&e.key.length===1?e.key.toUpperCase():(/^Key([A-Z])$/.exec(k)||[])[1];if(!ch||ABC.indexOf(ch)<0)return;var best=null;S.l.forEach(function(l){if(l.c===ch&&(!best||l.y>best.y))best=l});if(best){best.dead=true;S.add(1);K.sfx('hit');K.burst(S,best.x,best.y,YEL,10)}else K.sfx('ui');S.l=S.l.filter(function(l){return !l.dead})},
    draw:function(S,g){K.bg(g,'#1d1c24');K.box(g,0,480,W,60,'#3a3630');S.l.forEach(function(l){var d=l.y/480;K.box(g,l.x-28,l.y-28,56,56,d>.75?RED:CR,INK,3,10);K.txt(g,l.c,l.x,l.y+2,38,d>.75?CR:INK)})}});

  /* ===== 74. NOMBRE MYSTÈRE ===== */
  PP.mini({id:'mjplusmoins',intro:'Je pense à un nombre entre 1 et 100. Propose un nombre, je te dis si c\'est plus ou moins. Moins tu fais d\'essais, plus tu marques. 5 manches.',keys:'Chiffres du clavier ou pavé à l\'écran · <kbd>Entrée</kbd> valider',
    init:function(S){S.r=0;S.P=pad(600,170);pnew(S)},
    hud:function(S){return '<span>Manche <b>'+(S.r+1)+' / 5</b></span><span>Essais <b>'+S.tries+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){S.r++;if(S.r>=5)S.end('Score final : <b>'+S.score+'</b>');else pnew(S)}}},
    key:function(S,k,down){if(down)pinp(S,digitKey(k))},mouse:function(S,t,x,y){if(t==='down')pinp(S,padHit(S.P,x,y))},
    draw:function(S,g){K.bg(g,PAPER);K.box(g,60,40,480,120,'#fff',INK,3,12);K.txt(g,S.in||'—',300,104,70,BLU);K.box(g,60,180,480,80,S.msg==='Gagné !'?GRN:INK,null,0,12);K.txt(g,S.msg,300,222,40,CR);
      K.box(g,60,300,480,30,'#fff',INK,2,6);K.box(g,60+(S.lo-1)/100*480,300,(S.hi-S.lo+1)/100*480,30,YEL,INK,2,6);K.mono(g,S.lo+' … '+S.hi,300,350,18,INK);var hs=S.hist.slice(-6);hs.forEach(function(h,i){K.mono(g,h,100+i*78,400,18,GRY)});padDraw(g,S.P)}});
  function pnew(S){S.sec=K.ri(1,100);S.tries=0;S.in='';S.lo=1;S.hi=100;S.msg='À toi !';S.hist=[];S.wait=0}
  function pinp(S,k){if(!k||S.wait>0)return;if(k==='⌫'){S.in=S.in.slice(0,-1);return}if(k==='OK'){if(!S.in)return;var n=+S.in;S.in='';if(n<1||n>100)return;S.tries++;S.hist.push(n+(n<S.sec?'↑':n>S.sec?'↓':'✓'));
      if(n===S.sec){S.msg='Gagné !';var p=Math.max(0,11-S.tries)*10;S.add(p);K.sfx('win');S.C.pop('+'+p);S.wait=1.4}else{if(n<S.sec){S.msg='C\'est plus !';S.lo=Math.max(S.lo,n+1)}else{S.msg='C\'est moins !';S.hi=Math.min(S.hi,n-1)}K.sfx('ui');if(S.tries>=10){S.msg='C\'était '+S.sec;S.wait=1.6;K.sfx('lose')}}return}if(S.in.length<3){S.in+=k;K.sfx('tick')}}

  /* ===== 75. TOURS DE HANOÏ ===== */
  function hload(S){var n=3+S.lv;S.t3=[[],[],[]];for(var i=n;i>=1;i--)S.t3[0].push(i);S.n=n;S.mv=0;S.hold=-1}
  PP.mini({id:'mjhanoi',intro:'Déplace toute la pile de disques sur la tour de droite. Un seul disque à la fois, et jamais un gros sur un petit. 3 niveaux : 3, 4 puis 5 disques. Moins de coups = plus de points.',keys:'Clic sur une tour pour prendre, clic sur une autre pour poser · ou <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>',
    init:function(S){S.lv=0;hload(S)},
    hud:function(S){return '<span>Niveau <b>'+(S.lv+1)+' / 3</b></span><span>Coups <b>'+S.mv+'</b> (minimum '+(Math.pow(2,S.n)-1)+')</span><span>Score <b>'+S.score+'</b></span>'},
    mouse:function(S,t,x){if(t==='down')htap(S,Math.floor(x/(W/3)))},key:function(S,k,down){var d=digitKey(k);if(down&&d&&+d>=1&&+d<=3)htap(S,+d-1)},
    draw:function(S,g){K.bg(g,PAPER);K.box(g,40,460,W-80,20,'#8a5a3a',INK,3,6);var cols=[RED,ORA,YEL,GRN,BLU];for(var t=0;t<3;t++){var cx=(t+.5)*W/3;K.box(g,cx-8,180,16,280,'#8a5a3a',INK,2,4);if(t===2)K.mono(g,'arrivée',cx,500,15,INK);
        S.t3[t].forEach(function(d,i){var lift=S.hold===t&&i===S.t3[t].length-1,w=50+d*36,y=lift?110:432-i*34;K.box(g,cx-w/2,y,w,30,cols[d-1],INK,3,10)})}}});
  function htap(S,t){if(t<0||t>2)return;if(S.hold<0){if(S.t3[t].length){S.hold=t;K.sfx('tick')}return}if(S.hold===t){S.hold=-1;return}var a=S.t3[S.hold],b=S.t3[t],d=a[a.length-1];if(b.length&&b[b.length-1]<d){K.sfx('hurt');S.C.shake(4);S.hold=-1;return}b.push(a.pop());S.hold=-1;S.mv++;K.sfx('ui');
    if(S.t3[2].length===S.n){var opt=Math.pow(2,S.n)-1;S.add(Math.max(20,100-(S.mv-opt)*5));K.sfx('win');S.lv++;if(S.lv>=3){S.win('Les 3 tours sont déplacées ! Score <b>'+S.score+'</b>');return}S.C.pop('Bravo ! Un disque de plus');hload(S)}}

  /* ===== 76. PICROSS ===== */
  function clue(a){var r=[],n=0;a.forEach(function(v){if(v)n++;else if(n){r.push(n);n=0}});if(n)r.push(n);return r.length?r:[0]}
  function xnew(S){var n=[5,5,6,7][Math.min(3,S.lv)];S.n=n;var sol=[];for(;;){sol=[];for(var i=0;i<n*n;i++)sol.push(Math.random()<.58?1:0);if(sol.indexOf(1)>=0)break}S.rc=[];S.cc=[];for(var y=0;y<n;y++)S.rc.push(clue(sol.slice(y*n,y*n+n)));for(var x=0;x<n;x++){var col=[];for(y=0;y<n;y++)col.push(sol[y*n+x]);S.cc.push(clue(col))}S.g=sol.map(function(){return 0});S.t0=S.t}
  function xsolved(S){var n=S.n,f=S.g.map(function(v){return v===1?1:0});for(var y=0;y<n;y++)if(clue(f.slice(y*n,y*n+n)).join()!==S.rc[y].join())return false;for(var x=0;x<n;x++){var c=[];for(y=0;y<n;y++)c.push(f[y*n+x]);if(clue(c).join()!==S.cc[x].join())return false}return true}
  PP.mini({id:'mjpicross',intro:'Noircis les bonnes cases. Les nombres donnent les blocs de cases noires de chaque ligne et colonne, dans l\'ordre. « 2 1 » = un bloc de 2, un trou, puis un bloc de 1. Clic : noir → croix → vide. 4 grilles.',keys:'Clic ou toucher (noir, puis croix, puis vide)',
    init:function(S){S.lv=0;xnew(S)},
    hud:function(S){return '<span>Grille <b>'+(S.lv+1)+' / 4</b></span><span>Temps <b>'+Math.floor(S.t-S.t0)+' s</b></span><span>Score <b>'+S.score+'</b></span>'},
    mouse:function(S,t,x,y){if(t!=='down')return;var c=xcell(S),cx=Math.floor((x-c.ox)/c.s),cy=Math.floor((y-c.oy)/c.s);if(cx<0||cy<0||cx>=S.n||cy>=S.n)return;var i=cy*S.n+cx;S.g[i]=(S.g[i]+1)%3;K.sfx('tick');
      if(xsolved(S)){S.add(Math.max(30,150-Math.round(S.t-S.t0)));K.sfx('win');S.lv++;if(S.lv>=4){S.win('Les 4 grilles sont résolues ! Score <b>'+S.score+'</b>');return}S.C.pop('Grille résolue !');xnew(S)}},
    draw:function(S,g){K.bg(g,PAPER);var c=xcell(S),s=c.s,n=S.n;K.box(g,c.ox,c.oy,n*s,n*s,'#fff',INK,3);
      for(var y=0;y<n;y++){K.mono(g,S.rc[y].join('  '),c.ox-14,c.oy+y*s+s/2,Math.min(20,s*.4),INK,'right')}for(var x=0;x<n;x++)S.cc[x].slice().reverse().forEach(function(v,j){K.mono(g,String(v),c.ox+x*s+s/2,c.oy-16-j*22,Math.min(20,s*.4),INK)});
      S.g.forEach(function(v,i){var px=c.ox+(i%n)*s,py=c.oy+Math.floor(i/n)*s;if(v===1)K.box(g,px+3,py+3,s-6,s-6,INK,null,0,4);if(v===2){K.line(g,px+s*.3,py+s*.3,px+s*.7,py+s*.7,RED,3);K.line(g,px+s*.7,py+s*.3,px+s*.3,py+s*.7,RED,3)}});
      for(var i=0;i<=n;i++){K.line(g,c.ox+i*s,c.oy,c.ox+i*s,c.oy+n*s,i%5?'rgba(20,18,16,.3)':INK,i%5?1:3);K.line(g,c.ox,c.oy+i*s,c.ox+n*s,c.oy+i*s,i%5?'rgba(20,18,16,.3)':INK,i%5?1:3)}}});
  function xcell(S){var s=Math.floor(340/S.n);return {s:s,ox:(W-S.n*s)/2+60,oy:170}}

  /* ===== 77. SOLITAIRE ===== */
  function sval(x,y){return (x>=2&&x<=4)||(y>=2&&y<=4)}
  PP.mini({id:'mjsolitaire',intro:'Le solitaire à billes : une bille saute par-dessus sa voisine (en ligne ou en colonne) pour atterrir dans un trou vide, et la bille sautée est retirée. Finis avec le moins de billes possible. Une seule = victoire !',keys:'Clic sur une bille puis sur le trou d\'arrivée · <kbd>U</kbd> annuler',
    init:function(S){S.b={};for(var y=0;y<7;y++)for(var x=0;x<7;x++)if(sval(x,y))S.b[x+','+y]=!(x===3&&y===3);S.sel=null;S.hist=[]},
    hud:function(S){return '<span>Billes restantes <b>'+solCount(S)+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    key:function(S,k,down){if(down&&(k==='KeyU'||k==='Backspace')){var h=S.hist.pop();if(h){S.b=h;S.score=32-solCount(S)}}},
    mouse:function(S,t,x,y){if(t!=='down')return;var cx=Math.round((x-W/2)/66)+3,cy=Math.round((y-270)/66)+3;if(!sval(cx,cy)||cx<0||cx>6||cy<0||cy>6)return;var k=cx+','+cy;
      if(S.b[k]){S.sel=[cx,cy];K.sfx('tick');return}if(!S.sel)return;var dx=cx-S.sel[0],dy=cy-S.sel[1];if(!((Math.abs(dx)===2&&dy===0)||(Math.abs(dy)===2&&dx===0))){S.sel=null;return}var mk=(S.sel[0]+dx/2)+','+(S.sel[1]+dy/2);if(!S.b[mk]){S.sel=null;return}
      S.hist.push(Object.assign({},S.b));S.b[S.sel[0]+','+S.sel[1]]=false;S.b[mk]=false;S.b[k]=true;S.sel=null;K.sfx('hit');S.score=32-solCount(S);
      if(!solMoves(S)){var n=solCount(S);if(n===1){S.score+=(S.b['3,3']?20:10);S.win('Une seule bille ! '+(S.b['3,3']?'Et pile au centre ! ':'')+'Score <b>'+S.score+'</b>')}else S.end('Plus de coup possible : il reste <b>'+n+'</b> billes. Score <b>'+S.score+'</b>')}},
    draw:function(S,g){K.bg(g,'#8a5a3a');K.circ(g,W/2,270,250,'#a87048',INK,4);for(var y=0;y<7;y++)for(var x=0;x<7;x++){if(!sval(x,y))continue;var px=W/2+(x-3)*66,py=270+(y-3)*66;K.circ(g,px,py,14,'#5a3a22');if(S.b[x+','+y]){var sel=S.sel&&S.sel[0]===x&&S.sel[1]===y;K.circ(g,px,py+(sel?-4:0),24,sel?YEL:BLU,INK,3);K.circ(g,px-8,py-8+(sel?-4:0),6,'rgba(255,255,255,.6)')}}}});
  function solCount(S){var n=0;for(var k in S.b)if(S.b[k])n++;return n}
  function solMoves(S){for(var k in S.b){if(!S.b[k])continue;var p=k.split(',').map(Number);var D=[[1,0],[-1,0],[0,1],[0,-1]];for(var i=0;i<4;i++){var m=(p[0]+D[i][0])+','+(p[1]+D[i][1]),t=(p[0]+2*D[i][0])+','+(p[1]+2*D[i][1]);if(S.b[m]&&S.b[t]===false)return true}}return false}
})();

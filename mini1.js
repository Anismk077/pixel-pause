/* Pixel Pause — mini-jeux, lot 1 */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}

  /* ===== 4. FUSION : glisse et additionne les tuiles ===== */
  var TC={2:'#f1ece2',4:'#e9dcc0',8:'#f3c623',16:'#ff8a3d',32:'#e2361b',64:'#c22a12',128:'#3fe09a',256:'#3fa9ff',512:'#a46bff',1024:'#141210',2048:'#141210'};
  function fz(S){var e=[];for(var i=0;i<16;i++)if(!S.g[i])e.push(i);if(e.length)S.g[K.pick(e)]=Math.random()<.9?2:4}
  function fmove(S,dir){var moved=false,got=0;for(var a=0;a<4;a++){var idx=[];for(var b=0;b<4;b++){var r,c;if(dir<2){r=dir===0?b:3-b;c=a}else{r=a;c=dir===2?b:3-b}idx.push(r*4+c)}
      var v=idx.map(function(i){return S.g[i]}).filter(Boolean),o=[];for(var i=0;i<v.length;i++){if(v[i]===v[i+1]){o.push(v[i]*2);got+=v[i]*2;i++}else o.push(v[i])}while(o.length<4)o.push(0);
      idx.forEach(function(i,k){if(S.g[i]!==o[k])moved=true;S.g[i]=o[k]})}
    if(moved){S.add(got);fz(S);K.sfx(got?'eat':'ui');if(!fcan(S))S.end('Plus de coup possible. Plus grande tuile : <b>'+Math.max.apply(null,S.g)+'</b> · score <b>'+S.score+'</b>')}}
  function fcan(S){for(var i=0;i<16;i++){if(!S.g[i])return true;if(i%4<3&&S.g[i]===S.g[i+1])return true;if(i<12&&S.g[i]===S.g[i+4])return true}return false}
  PP.mini({id:'mjfusion',intro:'Fais glisser toutes les tuiles. Deux tuiles pareilles qui se touchent fusionnent. Vise la tuile 2048 !',keys:'<kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> ou glisse à la souris',
    init:function(S){S.g=[];for(var i=0;i<16;i++)S.g.push(0);fz(S);fz(S)},
    key:function(S,k,down){if(!down)return;var m={ArrowUp:0,KeyW:0,KeyZ:0,ArrowDown:1,KeyS:1,ArrowLeft:2,KeyA:2,KeyQ:2,ArrowRight:3,KeyD:3}[k];if(m!=null)fmove(S,m)},
    mouse:function(S,t,x,y){if(t==='down')S.d0=[x,y];if(t==='up'&&S.d0){var dx=x-S.d0[0],dy=y-S.d0[1];S.d0=null;if(Math.max(Math.abs(dx),Math.abs(dy))<30)return;fmove(S,Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?0:1))}},
    draw:function(S,g){K.bg(g,'#2b2622');var s=110,x0=W/2-2*s-15,y0=H/2-2*s-15;K.box(g,x0-10,y0-10,4*s+50,4*s+50,'#4a4038',null,0,14);
      S.g.forEach(function(v,i){var x=x0+(i%4)*(s+10),y=y0+Math.floor(i/4)*(s+10);K.box(g,x,y,s,s,v?TC[v]||'#141210':'#5b5048',v?INK:null,3,10);if(v)K.txt(g,String(v),x+s/2,y+s/2+2,v<100?52:v<1000?42:32,v>=1024||v===32||v===64||v===512||v===256?CR:INK)})}});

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

  /* ===== 8. TAQUIN : remets les nombres dans l'ordre ===== */
  function tnew(S){S.p=[];for(var i=1;i<16;i++)S.p.push(i);S.p.push(0);for(var k=0;k<300;k++){var z=S.p.indexOf(0),n=tnb(z);tswap(S,K.pick(n),z)}S.mv=0}
  function tnb(z){var r=Math.floor(z/4),c=z%4,o=[];if(r>0)o.push(z-4);if(r<3)o.push(z+4);if(c>0)o.push(z-1);if(c<3)o.push(z+1);return o}
  function tswap(S,i,z){S.p[z]=S.p[i];S.p[i]=0}
  function ttry(S,i){var z=S.p.indexOf(0);if(tnb(z).indexOf(i)<0)return;tswap(S,i,z);S.mv++;K.sfx('ui');for(var k=0;k<15;k++)if(S.p[k]!==k+1)return;S.score=Math.round(S.t);S.win('Résolu en <b>'+S.t.toFixed(1)+' s</b> et <b>'+S.mv+'</b> coups.')}
  PP.mini({id:'mjtaquin',low:true,intro:'Remets les nombres de 1 à 15 dans l\'ordre en faisant glisser les cases vers le trou. Le record est le temps le plus court (en secondes).',keys:'Clic sur une case, ou les flèches',
    init:function(S){tnew(S)},
    hud:function(S){return '<span>Temps <b>'+S.t.toFixed(1)+' s</b></span><span>Coups <b>'+S.mv+'</b></span>'},
    mouse:function(S,t,x,y){if(t!=='down')return;var c=Math.floor((x-W/2+220)/110),r=Math.floor((y-50)/110);if(c>=0&&c<4&&r>=0&&r<4)ttry(S,r*4+c)},
    key:function(S,k,down){if(!down)return;var z=S.p.indexOf(0),d={ArrowLeft:1,ArrowRight:-1,ArrowUp:4,ArrowDown:-4}[k];if(!d)return;var i=z+d;if(i<0||i>15||(Math.abs(d)===1&&Math.floor(i/4)!==Math.floor(z/4)))return;ttry(S,i)},
    draw:function(S,g){K.bg(g,'#2b2622');S.p.forEach(function(v,i){if(!v)return;var x=W/2-220+(i%4)*110,y=50+Math.floor(i/4)*110;K.box(g,x+4,y+4,102,102,v===i+1?GRN:CR,INK,3,10);K.txt(g,String(v),x+55,y+57,48,INK)})}});

  /* ===== 9. MORPION ===== */
  var LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function mwin(b){for(var i=0;i<8;i++){var l=LINES[i];if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]])return b[l[0]]}return b.indexOf(0)<0?3:0}
  function mmx(b,p){var w=mwin(b);if(w===2)return [10];if(w===1)return [-10];if(w===3)return [0];var best=p===2?[-99]:[99];for(var i=0;i<9;i++)if(!b[i]){b[i]=p;var s=mmx(b,3-p)[0]*.9;b[i]=0;if(p===2?s>best[0]:s<best[0])best=[s,i]}return best}
  function mround(S){S.b=[0,0,0,0,0,0,0,0,0];S.turn=S.first;S.first=3-S.first;S.msg='';S.wait=0}
  PP.mini({id:'mjmorpion',rec:false,
    vs:{n:2,regle:'Aligne 3 symboles. Le premier à 3 manches gagne.',get:function(S){return {b:S.b,pts:S.pts,turn:S.turn,wait:S.wait>0?1:0,msg:S.msg,first:S.first}},set:function(S,o){if(o.b.join()!==S.b.join())K.sfx(o.wait?'pickup':'ui');Object.assign(S,o)},
      act:function(S,i,a){if(S.wait>0||S.turn!==i+1||!(a>=0&&a<9))return;mplay(S,a);if(S.wait>0){var w=mwin(S.b);S.msg=w<3?K.vsName(S,w-1)+' gagne la manche':'Égalité'}},
      input:function(S,e){if(e.m==='down'){var c=Math.floor((e.x-W/2+240)/160),r=Math.floor((e.y-30)/160);return c>=0&&c<3&&r>=0&&r<3?r*3+c:null}var m=e.down&&/^(Digit|Numpad)([1-9])$/.exec(e.k||'');return m?+m[2]-1:null},
      step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){if(S.pts[1]>=3||S.pts[2]>=3)S.vsEnd(S.pts[1]>=3?0:1,'<b>'+Math.max(S.pts[1],S.pts[2])+' – '+Math.min(S.pts[1],S.pts[2])+'</b>');else mround(S)}}},
      hud:function(S){return '<span>✕ '+PP.esc(K.vsName(S,0))+' <b>'+S.pts[1]+'</b> – <b>'+S.pts[2]+'</b> '+PP.esc(K.vsName(S,1))+' ◯</span><span><b>'+PP.esc(S.msg||(S.duel.me===S.turn-1?'À toi':'Au tour de '+K.vsName(S,S.turn-1)))+'</b></span>'}},intro:function(m){return m==='duel'?'Joueur X contre joueur O sur le même écran. Le premier à 3 manches gagne.':'Aligne 3 symboles avant l\'ordi. Le premier à 3 manches gagne.'},keys:'Clic ou toucher · touches <kbd>1</kbd> à <kbd>9</kbd>',
    init:function(S){S.pts=[0,0,0];S.first=1;mround(S)},
    hud:function(S){return '<span>X <b>'+S.pts[1]+'</b> – <b>'+S.pts[2]+'</b> O</span><span>'+(S.msg||(S.turn===1?'Au tour de X':'Au tour de O'))+'</span>'},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){if(S.pts[1]>=3||S.pts[2]>=3){var x=S.pts[1]>=3;if(S.mode!=='duel'&&x)S.win('Tu gagnes <b>'+S.pts[1]+' – '+S.pts[2]+'</b> !');else S.end(S.mode==='duel'?'<b>'+(x?'X':'O')+'</b> gagne '+Math.max(S.pts[1],S.pts[2])+' – '+Math.min(S.pts[1],S.pts[2])+' !':'L\'ordi gagne '+S.pts[2]+' – '+S.pts[1]+'.')}else mround(S)}return}
      if(S.mode!=='duel'&&S.turn===2){S.ai=(S.ai||0)+dt;if(S.ai>.45){S.ai=0;var r=Math.random()<(S.mode==='facile'?.5:.1)?null:mmx(S.b,2)[1];if(r==null){var e=[];S.b.forEach(function(v,i){if(!v)e.push(i)});r=K.pick(e)}mplay(S,r)}}},
    mouse:function(S,t,x,y){if(t!=='down')return;var c=Math.floor((x-W/2+240)/160),r=Math.floor((y-30)/160);if(c>=0&&c<3&&r>=0&&r<3)mhuman(S,r*3+c)},
    key:function(S,k,down){var m=/^(Digit|Numpad)([1-9])$/.exec(k);if(down&&m)mhuman(S,+m[2]-1)},
    draw:function(S,g){K.bg(g,'#2b2622');for(var i=1;i<3;i++){K.line(g,W/2-240+i*160,40,W/2-240+i*160,500,CR,6);K.line(g,W/2-230,30+i*160,W/2+230,30+i*160,CR,6)}
      S.b.forEach(function(v,i){var x=W/2-160+(i%3)*160,y=110+Math.floor(i/3)*160;if(v===1){K.line(g,x-45,y-45,x+45,y+45,RED,12);K.line(g,x+45,y-45,x-45,y+45,RED,12)}if(v===2)K.circ(g,x,y,48,null,YEL,12);if(!v)K.mono(g,String(i+1),x,y,16,'rgba(241,236,226,.18)')})}});
  function mhuman(S,i){if(S.wait>0||(S.mode!=='duel'&&S.turn!==1))return;mplay(S,i)}
  function mplay(S,i){if(S.b[i]||S.wait>0)return;S.b[i]=S.turn;K.sfx('ui');var w=mwin(S.b);if(w){if(w<3){S.pts[w]++;S.msg=(w===1?'X':'O')+' gagne la manche';K.sfx(w===1||S.mode==='duel'?'pickup':'hurt')}else S.msg='Égalité';S.wait=1.3}else S.turn=3-S.turn}

  /* ===== 10. ALLUMETTES : ne prends pas la dernière ===== */
  /* mjnim retiré (v-tri) */
  function ntake(S,k){if(k>S.n)return;S.n-=k;K.sfx('ui');S.msg=(S.mode==='duel'?'Joueur '+(S.turn+1):S.turn?'L\'ordi':'Tu')+(S.mode!=='duel'&&!S.turn?' prends ':' prend ')+k;if(S.n<=0){if(S.mode==='duel')S.end('Le joueur '+(S.turn+1)+' a pris la dernière : <b>joueur '+(2-S.turn)+' gagne !</b>');else if(S.turn)S.win('L\'ordi a pris la dernière. <b>Tu gagnes !</b>');else S.end('Tu as pris la dernière… <b>l\'ordi gagne</b>.');return}S.turn=1-S.turn}

  /* ===== 12. CALCUL ÉCLAIR ===== */
  function cnew(S){var lv=Math.min(5,1+Math.floor(S.score/5)),a,b,op=K.pick(lv<2?['+','−']:['+','−','×']),r;if(op==='+'){a=K.ri(2,10*lv+8);b=K.ri(2,10*lv+8);r=a+b}else if(op==='−'){a=K.ri(5,12*lv+10);b=K.ri(1,a);r=a-b}else{a=K.ri(2,3+lv*2);b=K.ri(2,9);r=a*b}
    var ch=[r];while(ch.length<4){var f=r+K.pick([-10,-2,-1,1,2,10,K.ri(-6,6)]);if(f>=0&&ch.indexOf(f)<0)ch.push(f)}S.q=a+' '+op+' '+b;S.r=r;S.ch=K.shuffle(ch);S.flash=0}
  /* mjcalcul retiré (v-tri) */
  function cans(S,i){if(S.ch[i]===S.r){S.add(1);S.time+=2;S.ok=true;K.sfx('pickup')}else{S.time-=3;S.ok=false;K.sfx('hurt');S.C.shake(5)}S.flash=.25;cnew(S)}

})();

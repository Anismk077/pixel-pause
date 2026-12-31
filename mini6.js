/* Pixel Pause — mini-jeux, lot 6 : duels contre l'ordi et jeux d'adresse */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA,GRY=K.GRY,PAPER=K.PAPER;
  function inB(x,y,b){return x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]}
  function btn(g,b,txt,on,col){K.box(g,b[0],b[1],b[2],b[3],on?(col||INK):'#fff',INK,3,8);K.mono(g,txt,b[0]+b[2]/2,b[1]+b[3]/2,Math.min(20,b[3]*.42),on?CR:INK)}

  /* ===== 78. OTHELLO ===== */
  var OW=[[100,-20,10,5,5,10,-20,100],[-20,-50,-2,-2,-2,-2,-50,-20],[10,-2,1,1,1,1,-2,10],[5,-2,1,0,0,1,-2,5],[5,-2,1,0,0,1,-2,5],[10,-2,1,1,1,1,-2,10],[-20,-50,-2,-2,-2,-2,-50,-20],[100,-20,10,5,5,10,-20,100]];
  function oflips(b,x,y,p){if(b[y][x])return [];var all=[];for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;var l=[],cx=x+dx,cy=y+dy;while(cx>=0&&cx<8&&cy>=0&&cy<8&&b[cy][cx]===-p){l.push([cx,cy]);cx+=dx;cy+=dy}if(l.length&&cx>=0&&cx<8&&cy>=0&&cy<8&&b[cy][cx]===p)all=all.concat(l)}return all}
  function omoves(b,p){var m=[];for(var y=0;y<8;y++)for(var x=0;x<8;x++){var f=oflips(b,x,y,p);if(f.length)m.push({x:x,y:y,f:f})}return m}
  function ocount(b,p){var n=0;b.forEach(function(r){r.forEach(function(v){if(v===p)n++})});return n}
  function oplay(S,m,p){S.b[m.y][m.x]=p;m.f.forEach(function(q){S.b[q[1]][q[0]]=p});S.last=[m.x,m.y];K.sfx('tick')}
  function oend(S){var me=ocount(S.b,1),ai=ocount(S.b,-1);S.score=me;var msg='Toi <b>'+me+'</b> · ordi <b>'+ai+'</b>';if(me>ai)S.win('Gagné ! '+msg);else S.end((me===ai?'Égalité. ':'Perdu. ')+msg)}
  function onext(S){if(!omoves(S.b,1).length){if(!omoves(S.b,-1).length){oend(S);return}S.turn=-1;S.ai=.6;S.C.pop('Tu passes ton tour')}else S.turn=1}
  PP.mini({id:'mjothello',
    vs:{n:2,regle:'Encadre les pions de l\'autre pour les retourner. Celui qui en a le plus à la fin gagne.',get:function(S){return {b:S.b,turn:S.turn,last:S.last||null}},set:function(S,o){if(JSON.stringify(o.b)!==JSON.stringify(S.b))K.sfx('ui');Object.assign(S,o)},
      act:function(S,i,a){var c=i?-1:1;if(S.turn!==c||!a||!(a[0]>=0&&a[0]<8&&a[1]>=0&&a[1]<8))return;var f=oflips(S.b,a[0],a[1],c);if(!f.length)return;oplay(S,{x:a[0],y:a[1],f:f},c);S.turn=-c;
        if(!omoves(S.b,-c).length){if(!omoves(S.b,c).length){var n=ocount(S.b,1),m=ocount(S.b,-1);S.vsEnd(n===m?-1:n>m?0:1,n===m?'Égalité '+n+' – '+m:'<b>'+Math.max(n,m)+' – '+Math.min(n,m)+'</b>');return}S.turn=c;S.vsPop(K.vsName(S,1-i)+' passe son tour')}},
      input:function(S,e){if(e.m!=='down'||S.turn!==(S.duel.me?-1:1))return null;return [Math.floor((e.x-256)/56),Math.floor((e.y-46)/56)]},step:function(){},
      hud:function(S){var t=S.turn===1?0:1;return '<span>● '+PP.esc(K.vsName(S,0))+' <b>'+ocount(S.b,1)+'</b></span><span>○ '+PP.esc(K.vsName(S,1))+' <b>'+ocount(S.b,-1)+'</b></span><span><b>'+(t===S.duel.me?'À toi':'Au tour de '+PP.esc(K.vsName(S,t)))+'</b></span>'}},intro:'Tu as les pions noirs. Pose un pion pour encadrer ceux de l\'ordi en ligne, en colonne ou en diagonale : ils se retournent. Celui qui a le plus de pions à la fin gagne. Les coins valent de l\'or !',keys:'Clic sur une case (les points gris montrent les coups possibles)',
    init:function(S){S.b=[];for(var y=0;y<8;y++)S.b.push([0,0,0,0,0,0,0,0]);S.b[3][3]=S.b[4][4]=-1;S.b[3][4]=S.b[4][3]=1;S.turn=1;S.ai=0},
    hud:function(S){return '<span>Toi ● <b>'+ocount(S.b,1)+'</b></span><span>Ordi ○ <b>'+ocount(S.b,-1)+'</b></span><span><b>'+(S.turn===1?'À toi':'L\'ordi réfléchit…')+'</b></span>'},
    step:function(S,C,dt){S.score=ocount(S.b,1);if(S.turn!==-1)return;S.ai-=dt;if(S.ai>0)return;var ms=omoves(S.b,-1);if(!ms.length){if(!omoves(S.b,1).length){oend(S);return}S.turn=1;S.C.pop('L\'ordi passe son tour');return}
      ms.forEach(function(m){m.v=OW[m.y][m.x]+m.f.length*2+Math.random()});ms.sort(function(a,b){return b.v-a.v});oplay(S,ms[0],-1);onext(S)},
    mouse:function(S,t,x,y){if(t!=='down'||S.turn!==1)return;var cx=Math.floor((x-256)/56),cy=Math.floor((y-46)/56);if(cx<0||cy<0||cx>7||cy>7)return;var f=oflips(S.b,cx,cy,1);if(!f.length)return;oplay(S,{x:cx,y:cy,f:f},1);S.turn=-1;S.ai=.7;if(!omoves(S.b,-1).length){if(!omoves(S.b,1).length){oend(S);return}S.turn=1;S.C.pop('L\'ordi passe son tour')}},
    draw:function(S,g){K.bg(g,PAPER);K.box(g,250,40,460,460,'#2f6a3a',INK,4,10);var mv=S.duel?(S.duel.me>=0&&S.turn===(S.duel.me?-1:1)?omoves(S.b,S.turn):[]):S.turn===1?omoves(S.b,1):[];for(var y=0;y<8;y++)for(var x=0;x<8;x++){var px=256+x*56,py=46+y*56;K.box(g,px,py,56,56,null,'rgba(0,0,0,.35)',1);var v=S.b[y][x];if(v)K.circ(g,px+28,py+28,22,v===1?INK:'#fff',INK,2);if(S.last&&S.last[0]===x&&S.last[1]===y)K.circ(g,px+28,py+28,5,RED)}
      mv.forEach(function(m){K.circ(g,256+m.x*56+28,46+m.y*56+28,7,'rgba(255,255,255,.35)')})}});

  /* ===== 79. POINTS ET CARRÉS ===== */
  var PN=5,PS=80,POX=280,POY=50;
  function pedges(S){var e=[];for(var y=0;y<=PN;y++)for(var x=0;x<PN;x++)e.push({h:1,x:x,y:y});for(y=0;y<PN;y++)for(x=0;x<=PN;x++)e.push({h:0,x:x,y:y});return e}
  function pkey(e){return (e.h?'h':'v')+e.x+','+e.y}
  function pboxSides(S,x,y){return (S.on['h'+x+','+y]?1:0)+(S.on['h'+x+','+(y+1)]?1:0)+(S.on['v'+x+','+y]?1:0)+(S.on['v'+(x+1)+','+y]?1:0)}
  function pboxesOf(e){return e.h?[[e.x,e.y-1],[e.x,e.y]]:[[e.x-1,e.y],[e.x,e.y]]}
  function ptake(S,e,who){S.on[pkey(e)]=who;var got=0;pboxesOf(e).forEach(function(b){if(b[0]<0||b[1]<0||b[0]>=PN||b[1]>=PN)return;if(pboxSides(S,b[0],b[1])===4&&!S.box[b]){S.box[b]=who;got++}});if(got){if(who===1)S.add(got);else S.ais+=got;K.sfx(who===1?'pickup':'hurt')}else K.sfx('tick');
    if(Object.keys(S.box).length>=PN*PN){if(S.duel){S.vsEnd(S.score>S.ais?0:1,'<b>'+Math.max(S.score,S.ais)+' – '+Math.min(S.score,S.ais)+'</b>');return got}var msg='Toi <b>'+S.score+'</b> · ordi <b>'+S.ais+'</b>';if(S.score>S.ais)S.win('Gagné ! '+msg);else S.end((S.score===S.ais?'Égalité. ':'Perdu. ')+msg);return got}return got}
  PP.mini({id:'mjpoints',
    vs:{n:2,regle:'Chacun son tour, trace un trait. Celui qui ferme un carré le prend et rejoue.',get:function(S){return {on:S.on,box:S.box,turn:S.turn,score:S.score,ais:S.ais}},set:function(S,o){K.sfx(o.score+o.ais>S.score+S.ais?'pickup':'tick');Object.assign(S,o)},
      act:function(S,i,k){var c=i?-1:1;if(S.turn!==c)return;var e=S.E.filter(function(x){return pkey(x)===k&&!S.on[k]})[0];if(!e)return;var got=ptake(S,e,c);if(S.over)return;if(!got)S.turn=-c},
      input:function(S,e){if(!e.m)return null;S.hov=pnear(S,e.x,e.y);return e.m==='down'&&S.hov&&S.turn===(S.duel.me?-1:1)?pkey(S.hov):null},step:function(){},
      hud:function(S){var t=S.turn===1?0:1;return '<span><b style="color:#3fa9ff">■</b> '+PP.esc(K.vsName(S,0))+' <b>'+S.score+'</b></span><span><b style="color:#e2361b">■</b> '+PP.esc(K.vsName(S,1))+' <b>'+S.ais+'</b></span><span><b>'+(t===S.duel.me?'À toi':'Au tour de '+PP.esc(K.vsName(S,t)))+'</b></span>'}},intro:'Chacun son tour, trace un trait entre deux points voisins. Celui qui ferme un carré le gagne et rejoue. Attention à ne pas laisser un carré à 3 côtés à l\'ordi !',keys:'Clic sur un trait entre deux points',
    init:function(S){S.on={};S.box={};S.ais=0;S.turn=1;S.ai=0;S.E=pedges(S);S.hov=null},
    hud:function(S){return '<span>Toi <b>'+S.score+'</b></span><span>Ordi <b>'+S.ais+'</b></span><span><b>'+(S.turn===1?'À toi':'L\'ordi joue…')+'</b></span>'},
    step:function(S,C,dt){if(S.turn!==-1)return;S.ai-=dt;if(S.ai>0)return;var free=S.E.filter(function(e){return !S.on[pkey(e)]});if(!free.length)return;
      var win=free.filter(function(e){return pboxesOf(e).some(function(b){return b[0]>=0&&b[1]>=0&&b[0]<PN&&b[1]<PN&&pboxSides(S,b[0],b[1])===3})}),safe=free.filter(function(e){return !pboxesOf(e).some(function(b){return b[0]>=0&&b[1]>=0&&b[0]<PN&&b[1]<PN&&pboxSides(S,b[0],b[1])===2})}),e=win.length?K.pick(win):safe.length?K.pick(safe):K.pick(free);
      var got=ptake(S,e,-1);S.ai=.45;if(!got&&!S.over)S.turn=1},
    mouse:function(S,t,x,y){S.hov=pnear(S,x,y);if(t!=='down'||S.turn!==1||!S.hov)return;var e=S.hov;if(S.on[pkey(e)])return;var got=ptake(S,e,1);if(!got&&!S.over){S.turn=-1;S.ai=.5}},
    draw:function(S,g){K.bg(g,PAPER);Object.keys(S.box).forEach(function(k){var p=k.split(',').map(Number);K.box(g,POX+p[0]*PS+4,POY+p[1]*PS+4,PS-8,PS-8,S.box[k]===1?'rgba(63,169,255,.45)':'rgba(226,54,27,.4)',null,0,6);K.txt(g,S.duel?K.vsName(S,S.box[k]===1?0:1).slice(0,7).toUpperCase():S.box[k]===1?'TOI':'ORDI',POX+p[0]*PS+PS/2,POY+p[1]*PS+PS/2,18,INK)});
      S.E.forEach(function(e){var k=pkey(e),x1=POX+e.x*PS,y1=POY+e.y*PS,x2=x1+(e.h?PS:0),y2=y1+(e.h?0:PS);if(S.on[k])K.line(g,x1,y1,x2,y2,S.on[k]===1?BLU:RED,6);else if(S.hov&&pkey(S.hov)===k&&(S.duel?S.duel.me>=0&&S.turn===(S.duel.me?-1:1):S.turn===1))K.line(g,x1,y1,x2,y2,'rgba(20,18,16,.3)',6)});
      for(var y=0;y<=PN;y++)for(var x=0;x<=PN;x++)K.circ(g,POX+x*PS,POY+y*PS,7,INK)}});
  function pnear(S,x,y){var best=null,bd=18;S.E.forEach(function(e){var cx=POX+e.x*PS+(e.h?PS/2:0),cy=POY+e.y*PS+(e.h?0:PS/2),d=e.h?(Math.abs(x-cx)<PS/2?Math.abs(y-cy):99):(Math.abs(y-cy)<PS/2?Math.abs(x-cx):99);if(d<bd){bd=d;best=e}});return best}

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

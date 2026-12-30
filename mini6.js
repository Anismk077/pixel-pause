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

  /* ===== 80. YAMS ===== */
  var YC=['1','2','3','4','5','6','Brelan','Carré','Full','Petite suite','Grande suite','Yams','Chance'];
  function yscore(d,i){var c=[0,0,0,0,0,0,0];d.forEach(function(v){c[v]++});var sum=d.reduce(function(a,b){return a+b},0),mx=Math.max.apply(null,c),u=c.slice(1).map(function(v){return v>0?1:0}).join('');
    if(i<6)return c[i+1]*(i+1);if(i===6)return mx>=3?sum:0;if(i===7)return mx>=4?sum:0;if(i===8)return c.indexOf(3)>=0&&c.indexOf(2)>=0?25:0;if(i===9)return /1111/.test(u)?30:0;if(i===10)return /11111/.test(u)?40:0;if(i===11)return mx===5?50:0;return sum}
  function ytot(S){var up=0,lo=0;S.sc.forEach(function(v,i){if(v==null)return;if(i<6)up+=v;else lo+=v});return up+lo+(up>=63?35:0)}
  PP.mini({id:'mjyams',intro:'Le Yams : 13 tours. À chaque tour, lance les 5 dés jusqu\'à 3 fois en gardant ceux que tu veux, puis inscris ton résultat dans une case libre. 63 points ou plus dans le haut = 35 points de bonus.',keys:'Clic sur un dé pour le garder · « Lancer » · clic sur une case pour marquer',
    init:function(S){S.d=[1,1,1,1,1];S.hold=[0,0,0,0,0];S.rolls=0;S.sc=YC.map(function(){return null});S.turn=0;S.anim=0},
    hud:function(S){return '<span>Tour <b>'+Math.min(13,S.turn+1)+' / 13</b></span><span>Lancers <b>'+S.rolls+' / 3</b></span><span>Total <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){S.score=ytot(S);if(S.anim>0){S.anim-=dt;S.d=S.d.map(function(v,i){return S.hold[i]?v:K.ri(1,6)});if(S.anim<=0)S.d=S.fin}},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))yroll(S)},
    mouse:function(S,t,x,y){if(t!=='down'||S.anim>0)return;S.d.forEach(function(v,i){if(S.rolls&&inB(x,y,[60+i*90,170,76,76])){S.hold[i]^=1;K.sfx('tick')}});if(inB(x,y,[120,300,320,64]))yroll(S);
      YC.forEach(function(n,i){if(S.rolls&&S.sc[i]==null&&inB(x,y,[540,22+i*38,380,34])){S.sc[i]=yscore(S.d,i);K.sfx('pickup');S.turn++;S.rolls=0;S.hold=[0,0,0,0,0];if(S.turn>=13){S.score=ytot(S);S.end('Total : <b>'+S.score+'</b> points')}}})},
    draw:function(S,g){K.bg(g,'#2f6a3a');S.d.forEach(function(v,i){var x=60+i*90,y=170;K.box(g,x,y+(S.hold[i]?-14:0),76,76,S.hold[i]?YEL:'#fff',INK,3,12);var P={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]}[v];P.forEach(function(p){K.circ(g,x+18+p[0]*20,y+18+p[1]*20+(S.hold[i]?-14:0),7,INK)})});
      if(S.rolls)K.mono(g,'Clique un dé pour le garder',280,140,15,CR);btn(g,[120,300,320,64],S.rolls>=3?'Choisis une case →':'Lancer les dés ('+(3-S.rolls)+')',S.rolls<3,RED);
      YC.forEach(function(n,i){var y=22+i*38,v=S.sc[i],pv=S.rolls&&v==null?yscore(S.d,i):null;K.box(g,540,y,380,34,v!=null?'#d8d0c0':'#fff',INK,2,6);K.mono(g,n,560,y+17,16,INK,'left');K.mono(g,v!=null?String(v):pv!=null?String(pv):'',900,y+17,16,v!=null?INK:pv?GRN:GRY,'right')});
      var up=S.sc.slice(0,6).reduce(function(a,b){return a+(b||0)},0);K.mono(g,'Haut : '+up+' / 63'+(up>=63?' (+35)':''),280,420,16,CR)}});
  function yroll(S){if(S.rolls>=3||S.anim>0)return;S.rolls++;S.fin=S.d.map(function(v,i){return S.hold[i]?v:K.ri(1,6)});S.anim=.45;K.sfx('ui')}

  /* ===== 81. MOTS MÊLÉS ===== */
  var MW=['CHAT','ROBOT','PLANETE','FUSEE','BALLON','MANETTE','ECRAN','CLAVIER','SOURIS','NUAGE','SOLEIL','PIRATE','DRAGON','CHATEAU','TRESOR','ETOILE','GALAXIE','NINJA','ZOMBIE','PIZZA','BURGER','FROMAGE','BANANE','CITRON','FRAISE','ORANGE','TIGRE','ZEBRE','GIRAFE','REQUIN','BALEINE','PINGOUIN','MONTAGNE','RIVIERE','FORET','VOLCAN','TORNADE','PIXEL','PAUSE','MUSIQUE','GUITARE','PIANO','CAMION','VELO','BATEAU','AVION'];
  if(PP.lang&&PP.lang!=='fr'){MW=['CAT','ROBOT','PLANET','ROCKET','BALLOON','GAMEPAD','SCREEN','KEYBOARD','MOUSE','CLOUD','SUNSHINE','PIRATE','DRAGON','CASTLE','TREASURE','STAR','GALAXY','NINJA','ZOMBIE','PIZZA','BURGER','CHEESE','BANANA','LEMON','CHERRY','ORANGE','TIGER','ZEBRA','GIRAFFE','SHARK','WHALE','PENGUIN','MOUNTAIN','RIVER','FOREST','VOLCANO','TORNADO','PIXEL','PAUSE','MUSIC','GUITAR','PIANO','TRUCK','BICYCLE','BOAT','PLANE'];if(window.PP_LANGUE)PP_LANGUE.libre([MW])}
  var MG=10;
  function mmgen(S){for(;;){var g=[],ws=[],pool=K.shuffle(MW.slice()),D=[[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1]];for(var i=0;i<MG*MG;i++)g.push('');
    pool.forEach(function(w){if(ws.length>=8)return;for(var t=0;t<60;t++){var d=K.pick(D),x=K.ri(0,MG-1),y=K.ri(0,MG-1),ex=x+d[0]*(w.length-1),ey=y+d[1]*(w.length-1);if(ex<0||ex>=MG||ey<0||ey>=MG)continue;var ok=true;for(var j=0;j<w.length;j++){var c=g[(y+d[1]*j)*MG+x+d[0]*j];if(c&&c!==w[j]){ok=false;break}}if(!ok)continue;for(j=0;j<w.length;j++)g[(y+d[1]*j)*MG+x+d[0]*j]=w[j];ws.push({w:w,a:[x,y],b:[ex,ey],f:false});return}});
    if(ws.length>=8){S.g=g.map(function(c){return c||'ABCDEFGHIJKLMNOPRSTUVE'[K.ri(0,21)]});S.ws=ws;return}}}
  PP.mini({id:'mjmotsmeles',intro:'8 mots sont cachés dans la grille : en ligne, en colonne ou en diagonale, parfois à l\'envers. Fais glisser de la première à la dernière lettre pour les entourer. 3 minutes.',keys:'Clic maintenu et glisser sur le mot',
    init:function(S){mmgen(S);S.sel=null},
    hud:function(S){return '<span>Mots <b>'+S.ws.filter(function(w){return w.f}).length+' / 8</b></span><span>Temps <b>'+Math.max(0,Math.ceil(180-S.t))+'</b></span>'},
    step:function(S){if(S.t>=180)S.end('Mots trouvés : <b>'+S.ws.filter(function(w){return w.f}).length+' / 8</b> · score <b>'+S.score+'</b>')},
    mouse:function(S,t,x,y){var c=[Math.floor((x-40)/48),Math.floor((y-30)/48)];var ok=c[0]>=0&&c[1]>=0&&c[0]<MG&&c[1]<MG;if(t==='down'&&ok)S.sel={a:c,b:c};else if(t==='move'&&S.sel&&ok){var dx=c[0]-S.sel.a[0],dy=c[1]-S.sel.a[1];if(dx===0||dy===0||Math.abs(dx)===Math.abs(dy))S.sel.b=c}
      else if(t==='up'&&S.sel){var s=S.sel;S.sel=null;S.ws.forEach(function(w){if(w.f)return;if((w.a+''===s.a+''&&w.b+''===s.b+'')||(w.a+''===s.b+''&&w.b+''===s.a+'')){w.f=true;S.add(10+w.w.length*2);K.sfx('pickup');if(S.ws.every(function(q){return q.f})){S.add(Math.round(180-S.t));S.win('Les 8 mots en <b>'+Math.round(S.t)+' s</b> ! Score <b>'+S.score+'</b>')}}})}},
    draw:function(S,g){K.bg(g,PAPER);K.box(g,36,26,MG*48+8,MG*48+8,'#fff',INK,3,10);function hl(a,b,col){K.line(g,40+a[0]*48+24,30+a[1]*48+24,40+b[0]*48+24,30+b[1]*48+24,col,36)}S.ws.forEach(function(w){if(w.f)hl(w.a,w.b,'rgba(63,224,154,.5)')});if(S.sel)hl(S.sel.a,S.sel.b,'rgba(243,198,35,.6)');
      S.g.forEach(function(c,i){K.txt(g,c,40+(i%MG)*48+24,30+Math.floor(i/MG)*48+26,28,INK)});S.ws.forEach(function(w,i){var x=620+(i%2)*170,y=60+Math.floor(i/2)*52;K.mono(g,w.w,x,y,20,w.f?GRY:INK,'left');if(w.f)K.line(g,x-4,y,x+w.w.length*13,y,RED,3)})}});

  /* ===== 82. LE COMPTE EST BON ===== */
  function cbnew(S){for(;;){var n=[K.ri(1,10),K.ri(1,10),K.ri(1,10),K.ri(1,10),K.pick([25,50,75,100]),K.pick([2,3,4,5,6,7,8,9,10])],p=K.shuffle(n.slice()),v=p[0];for(var i=1;i<K.ri(3,6);i++){var o=K.ri(0,3),b=p[i];if(o===0)v+=b;else if(o===1&&v-b>0)v-=b;else if(o===2&&v*b<1000)v*=b;else if(o===3&&v%b===0)v/=b;else v+=b}if(v>=101&&v<=999){S.nums=n.map(function(x,i){return {v:x,id:i}});S.tg=v;S.hist=[];S.pick=null;S.op=null;S.best=null;S.tl=60;return}}}
  PP.mini({id:'mjcomptebon',intro:'Atteins le nombre cible avec les 6 plaques et les 4 opérations. Clique une plaque, une opération, puis une autre plaque : le résultat devient une nouvelle plaque. Le plus proche possible en 60 secondes. 3 manches.',keys:'Clic : plaque, opération, plaque · « Annuler » pour revenir en arrière',
    init:function(S){S.r=0;cbnew(S)},
    hud:function(S){return '<span>Manche <b>'+(S.r+1)+' / 3</b></span><span>Temps <b>'+Math.max(0,Math.ceil(S.tl))+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){S.r++;if(S.r>=3)S.end('Score final : <b>'+S.score+'</b>');else cbnew(S)}return}S.tl-=dt;if(S.tl<=0)cbdone(S)},
    mouse:function(S,t,x,y){if(t!=='down'||S.wait>0)return;S.nums.forEach(function(n,i){if(!inB(x,y,[60+i*140,250,120,80]))return;if(S.pick==null||S.op==null){S.pick=i;K.sfx('tick');return}if(i===S.pick)return;var a=S.nums[S.pick].v,b=n.v,r=null;
        if(S.op==='+')r=a+b;else if(S.op==='−')r=a-b;else if(S.op==='×')r=a*b;else if(S.op==='÷')r=b&&a%b===0?a/b:null;if(r==null||r<=0){K.sfx('hurt');S.C.pop('Pas permis (que des nombres entiers positifs)','#e2361b');S.op=null;return}
        S.hist.push(S.nums.map(function(q){return {v:q.v,id:q.id}}));var lo=Math.min(i,S.pick);S.nums=S.nums.filter(function(q,j){return j!==i&&j!==S.pick});S.nums.splice(lo,0,{v:r,id:'r'+S.hist.length});S.pick=lo;S.op=null;K.sfx('ui');cbbest(S);if(r===S.tg)cbdone(S)});
      ['+','−','×','÷'].forEach(function(o,i){if(inB(x,y,[260+i*110,370,90,70])&&S.pick!=null){S.op=o;K.sfx('tick')}});if(inB(x,y,[720,370,180,70])){var h=S.hist.pop();if(h){S.nums=h;S.pick=null;S.op=null}}if(inB(x,y,[60,370,180,70]))cbdone(S)},
    draw:function(S,g){K.bg(g,'#1d3a6a');K.box(g,330,40,300,150,YEL,INK,4,14);K.txt(g,String(S.tg),480,118,96,INK);S.nums.forEach(function(n,i){var sel=i===S.pick;K.box(g,60+i*140,250+(sel?-8:0),120,80,sel?CR:'#fff',INK,3,10);K.txt(g,String(n.v),120+i*140,292+(sel?-8:0),40,INK)});
      ['+','−','×','÷'].forEach(function(o,i){btn(g,[260+i*110,370,90,70],o,S.op===o,RED)});btn(g,[720,370,180,70],'Annuler');btn(g,[60,370,180,70],'J\'ai fini',true,GRN);
      if(S.best!=null)K.mono(g,'Plus proche : '+S.best+(S.best===S.tg?' — le compte est bon !':' (écart '+Math.abs(S.best-S.tg)+')'),480,480,18,CR)}});
  function cbbest(S){S.nums.forEach(function(n){if(S.best==null||Math.abs(n.v-S.tg)<Math.abs(S.best-S.tg))S.best=n.v})}
  function cbdone(S){if(S.wait>0)return;cbbest(S);var d=Math.abs(S.best-S.tg),p=d===0?100:Math.max(0,60-d*4);S.add(p);K.sfx(d===0?'win':p?'pickup':'lose');S.C.pop(d===0?'Le compte est bon ! +100':'Écart '+d+' · +'+p);S.wait=1.6}





  /* ===== 87. PROGRAMME LE ROBOT ===== */
  var RW=8,RH=5,RCMD={F:'Avance',L:'Tourne ↶',R:'Tourne ↷'};
  function rgen(S){for(;;){S.wall=[];for(var i=0;i<RW*RH;i++)S.wall.push(Math.random()<.22?1:0);S.r0={x:0,y:K.ri(0,RH-1),d:1};S.goal=[K.ri(4,RW-1),K.ri(0,RH-1)];S.wall[S.r0.y*RW]=0;S.wall[S.goal[1]*RW+S.goal[0]]=0;
    var seen={},q=[[0,S.r0.y,1,0]],best=-1;while(q.length){var c=q.shift(),k=c.slice(0,3)+'';if(seen[k])continue;seen[k]=1;if(c[0]===S.goal[0]&&c[1]===S.goal[1]){best=c[3];break}var D=[[0,-1],[1,0],[0,1],[-1,0]][c[2]],nx=c[0]+D[0],ny=c[1]+D[1];if(nx>=0&&ny>=0&&nx<RW&&ny<RH&&!S.wall[ny*RW+nx])q.push([nx,ny,c[2],c[3]+1]);q.push([c[0],c[1],(c[2]+1)%4,c[3]+1]);q.push([c[0],c[1],(c[2]+3)%4,c[3]+1])}
    if(best>=5&&best<=13){S.min=best;S.prog=[];S.run=null;S.rb={x:S.r0.x,y:S.r0.y,d:1};return}}}
  /* mjrobot retiré (v-tri) */
  function rgo(S){if(!S.prog.length||S.run)return;S.rb={x:S.r0.x,y:S.r0.y,d:1};S.run={i:0,t:.2};K.sfx('ui')}



  /* ===== 90. LANCER DE COUTEAUX ===== */
  function knew(S){S.lvk=S.lvk||0;S.ang=0;S.need=5+S.lvk;S.kn=[];for(var i=0;i<Math.min(4,1+Math.floor(S.lvk/2));i++)S.kn.push(K.rnd(6.283));S.ap=[];if(Math.random()<.7)S.ap.push(K.rnd(6.283));S.fly=null;S.spd=1.6+S.lvk*.25;S.mode=K.ri(0,2)}
  PP.mini({id:'mjcouteaux',intro:'Lance tes couteaux dans la bûche qui tourne. Ne touche pas un couteau déjà planté ! Les pommes rapportent un bonus. Chaque bûche est plus dure.',keys:'Clic, toucher ou <kbd>Espace</kbd>',
    init:function(S){S.lvk=0;knew(S)},
    hud:function(S){return '<span>Bûche <b>'+(S.lvk+1)+'</b></span><span>Couteaux <b>'+S.need+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var w=S.spd;if(S.mode===1)w=S.spd*Math.sin(S.t*1.2)*1.4;if(S.mode===2)w=S.spd*(Math.sin(S.t*3)>0?1.5:.4);S.ang+=w*dt;
      if(S.fly!=null){S.fly-=1400*dt;if(S.fly<=330){S.fly=null;var hit=Math.PI/2-S.ang;hit=((hit%6.283)+6.283)%6.283;if(S.kn.some(function(k){var d=Math.abs(((k-hit+9.42)%6.283)-3.14);return d<.2})){K.sfx('crash');S.C.shake(10);S.end('Couteau contre couteau ! Score <b>'+S.score+'</b>');return}
        S.kn.push(hit);S.add(1);K.sfx('hit');S.ap=S.ap.filter(function(a){var d=Math.abs(((a-hit+9.42)%6.283)-3.14);if(d<.25){S.add(5);K.sfx('pickup');S.C.pop('Pomme ! +5');return false}return true});S.need--;if(S.need<=0){S.add(10);S.lvk++;S.C.pop('Bûche coupée !');K.sfx('win');knew(S)}}}},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter')&&S.fly==null)S.fly=500},mouse:function(S,t){if(t==='down'&&S.fly==null)S.fly=500},
    draw:function(S,g){K.bg(g,'#2a2a3a');var cx=W/2,cy=200;S.kn.forEach(function(k){var a=k+S.ang;g.save();g.translate(cx,cy);g.rotate(a);K.box(g,96,-4,60,8,'#c9c6c0',INK,2);K.box(g,150,-7,34,14,'#6a3a22',INK,2,3);g.restore()});
      K.circ(g,cx,cy,100,'#a87048',INK,4);K.circ(g,cx,cy,70,null,'#8a5a3a',3);K.circ(g,cx,cy,40,null,'#8a5a3a',3);S.ap.forEach(function(a){var x=cx+Math.cos(a+S.ang)*112,y=cy+Math.sin(a+S.ang)*112;K.circ(g,x,y,14,RED,INK,2)});
      var ky=S.fly!=null?S.fly:500;K.box(g,cx-4,ky-60,8,60,'#c9c6c0',INK,2);K.box(g,cx-7,ky,14,34,'#6a3a22',INK,2,3);for(var i=0;i<S.need;i++)K.box(g,40,500-i*24,30,8,i===0?CR:'#6a6560')}});


  /* ===== 92. REMPLIS LE VERRE ===== */
  function vnew(S){S.sh=K.ri(0,2);S.tgt=K.rnd(.45,.85);S.lev=0;S.flow=0;S.pour=false;S.wait=0}
  /* mjremplir retiré (v-tri) */
})();

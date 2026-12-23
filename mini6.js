/* Pixel Pause — mini-jeux, lot 6 : duels contre l'ordi et jeux d'adresse */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA,GRY=K.GRY,PAPER=K.PAPER;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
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
      input:function(S,e){if(e.m!=='down'||S.turn!==(S.vs.me?-1:1))return null;return [Math.floor((e.x-256)/56),Math.floor((e.y-46)/56)]},step:function(){},
      hud:function(S){var t=S.turn===1?0:1;return '<span>● '+PP.esc(K.vsName(S,0))+' <b>'+ocount(S.b,1)+'</b></span><span>○ '+PP.esc(K.vsName(S,1))+' <b>'+ocount(S.b,-1)+'</b></span><span><b>'+(t===S.vs.me?'À toi':'Au tour de '+PP.esc(K.vsName(S,t)))+'</b></span>'}},intro:'Tu as les pions noirs. Pose un pion pour encadrer ceux de l\'ordi en ligne, en colonne ou en diagonale : ils se retournent. Celui qui a le plus de pions à la fin gagne. Les coins valent de l\'or !',keys:'Clic sur une case (les points gris montrent les coups possibles)',
    init:function(S){S.b=[];for(var y=0;y<8;y++)S.b.push([0,0,0,0,0,0,0,0]);S.b[3][3]=S.b[4][4]=-1;S.b[3][4]=S.b[4][3]=1;S.turn=1;S.ai=0},
    hud:function(S){return '<span>Toi ● <b>'+ocount(S.b,1)+'</b></span><span>Ordi ○ <b>'+ocount(S.b,-1)+'</b></span><span><b>'+(S.turn===1?'À toi':'L\'ordi réfléchit…')+'</b></span>'},
    step:function(S,C,dt){S.score=ocount(S.b,1);if(S.turn!==-1)return;S.ai-=dt;if(S.ai>0)return;var ms=omoves(S.b,-1);if(!ms.length){if(!omoves(S.b,1).length){oend(S);return}S.turn=1;S.C.pop('L\'ordi passe son tour');return}
      ms.forEach(function(m){m.v=OW[m.y][m.x]+m.f.length*2+Math.random()});ms.sort(function(a,b){return b.v-a.v});oplay(S,ms[0],-1);onext(S)},
    mouse:function(S,t,x,y){if(t!=='down'||S.turn!==1)return;var cx=Math.floor((x-256)/56),cy=Math.floor((y-46)/56);if(cx<0||cy<0||cx>7||cy>7)return;var f=oflips(S.b,cx,cy,1);if(!f.length)return;oplay(S,{x:cx,y:cy,f:f},1);S.turn=-1;S.ai=.7;if(!omoves(S.b,-1).length){if(!omoves(S.b,1).length){oend(S);return}S.turn=1;S.C.pop('L\'ordi passe son tour')}},
    draw:function(S,g){K.bg(g,PAPER);K.box(g,250,40,460,460,'#2f6a3a',INK,4,10);var mv=S.vs?(S.vs.me>=0&&S.turn===(S.vs.me?-1:1)?omoves(S.b,S.turn):[]):S.turn===1?omoves(S.b,1):[];for(var y=0;y<8;y++)for(var x=0;x<8;x++){var px=256+x*56,py=46+y*56;K.box(g,px,py,56,56,null,'rgba(0,0,0,.35)',1);var v=S.b[y][x];if(v)K.circ(g,px+28,py+28,22,v===1?INK:'#fff',INK,2);if(S.last&&S.last[0]===x&&S.last[1]===y)K.circ(g,px+28,py+28,5,RED)}
      mv.forEach(function(m){K.circ(g,256+m.x*56+28,46+m.y*56+28,7,'rgba(255,255,255,.35)')})}});

  /* ===== 79. POINTS ET CARRÉS ===== */
  var PN=5,PS=80,POX=280,POY=50;
  function pedges(S){var e=[];for(var y=0;y<=PN;y++)for(var x=0;x<PN;x++)e.push({h:1,x:x,y:y});for(y=0;y<PN;y++)for(x=0;x<=PN;x++)e.push({h:0,x:x,y:y});return e}
  function pkey(e){return (e.h?'h':'v')+e.x+','+e.y}
  function pboxSides(S,x,y){return (S.on['h'+x+','+y]?1:0)+(S.on['h'+x+','+(y+1)]?1:0)+(S.on['v'+x+','+y]?1:0)+(S.on['v'+(x+1)+','+y]?1:0)}
  function pboxesOf(e){return e.h?[[e.x,e.y-1],[e.x,e.y]]:[[e.x-1,e.y],[e.x,e.y]]}
  function ptake(S,e,who){S.on[pkey(e)]=who;var got=0;pboxesOf(e).forEach(function(b){if(b[0]<0||b[1]<0||b[0]>=PN||b[1]>=PN)return;if(pboxSides(S,b[0],b[1])===4&&!S.box[b]){S.box[b]=who;got++}});if(got){if(who===1)S.add(got);else S.ais+=got;K.sfx(who===1?'pickup':'hurt')}else K.sfx('tick');
    if(Object.keys(S.box).length>=PN*PN){if(S.vs){S.vsEnd(S.score>S.ais?0:1,'<b>'+Math.max(S.score,S.ais)+' – '+Math.min(S.score,S.ais)+'</b>');return got}var msg='Toi <b>'+S.score+'</b> · ordi <b>'+S.ais+'</b>';if(S.score>S.ais)S.win('Gagné ! '+msg);else S.end((S.score===S.ais?'Égalité. ':'Perdu. ')+msg);return got}return got}
  PP.mini({id:'mjpoints',
    vs:{n:2,regle:'Chacun son tour, trace un trait. Celui qui ferme un carré le prend et rejoue.',get:function(S){return {on:S.on,box:S.box,turn:S.turn,score:S.score,ais:S.ais}},set:function(S,o){K.sfx(o.score+o.ais>S.score+S.ais?'pickup':'tick');Object.assign(S,o)},
      act:function(S,i,k){var c=i?-1:1;if(S.turn!==c)return;var e=S.E.filter(function(x){return pkey(x)===k&&!S.on[k]})[0];if(!e)return;var got=ptake(S,e,c);if(S.over)return;if(!got)S.turn=-c},
      input:function(S,e){if(!e.m)return null;S.hov=pnear(S,e.x,e.y);return e.m==='down'&&S.hov&&S.turn===(S.vs.me?-1:1)?pkey(S.hov):null},step:function(){},
      hud:function(S){var t=S.turn===1?0:1;return '<span><b style="color:#3fa9ff">■</b> '+PP.esc(K.vsName(S,0))+' <b>'+S.score+'</b></span><span><b style="color:#e2361b">■</b> '+PP.esc(K.vsName(S,1))+' <b>'+S.ais+'</b></span><span><b>'+(t===S.vs.me?'À toi':'Au tour de '+PP.esc(K.vsName(S,t)))+'</b></span>'}},intro:'Chacun son tour, trace un trait entre deux points voisins. Celui qui ferme un carré le gagne et rejoue. Attention à ne pas laisser un carré à 3 côtés à l\'ordi !',keys:'Clic sur un trait entre deux points',
    init:function(S){S.on={};S.box={};S.ais=0;S.turn=1;S.ai=0;S.E=pedges(S);S.hov=null},
    hud:function(S){return '<span>Toi <b>'+S.score+'</b></span><span>Ordi <b>'+S.ais+'</b></span><span><b>'+(S.turn===1?'À toi':'L\'ordi joue…')+'</b></span>'},
    step:function(S,C,dt){if(S.turn!==-1)return;S.ai-=dt;if(S.ai>0)return;var free=S.E.filter(function(e){return !S.on[pkey(e)]});if(!free.length)return;
      var win=free.filter(function(e){return pboxesOf(e).some(function(b){return b[0]>=0&&b[1]>=0&&b[0]<PN&&b[1]<PN&&pboxSides(S,b[0],b[1])===3})}),safe=free.filter(function(e){return !pboxesOf(e).some(function(b){return b[0]>=0&&b[1]>=0&&b[0]<PN&&b[1]<PN&&pboxSides(S,b[0],b[1])===2})}),e=win.length?K.pick(win):safe.length?K.pick(safe):K.pick(free);
      var got=ptake(S,e,-1);S.ai=.45;if(!got&&!S.over)S.turn=1},
    mouse:function(S,t,x,y){S.hov=pnear(S,x,y);if(t!=='down'||S.turn!==1||!S.hov)return;var e=S.hov;if(S.on[pkey(e)])return;var got=ptake(S,e,1);if(!got&&!S.over){S.turn=-1;S.ai=.5}},
    draw:function(S,g){K.bg(g,PAPER);Object.keys(S.box).forEach(function(k){var p=k.split(',').map(Number);K.box(g,POX+p[0]*PS+4,POY+p[1]*PS+4,PS-8,PS-8,S.box[k]===1?'rgba(63,169,255,.45)':'rgba(226,54,27,.4)',null,0,6);K.txt(g,S.vs?K.vsName(S,S.box[k]===1?0:1).slice(0,7).toUpperCase():S.box[k]===1?'TOI':'ORDI',POX+p[0]*PS+PS/2,POY+p[1]*PS+PS/2,18,INK)});
      S.E.forEach(function(e){var k=pkey(e),x1=POX+e.x*PS,y1=POY+e.y*PS,x2=x1+(e.h?PS:0),y2=y1+(e.h?0:PS);if(S.on[k])K.line(g,x1,y1,x2,y2,S.on[k]===1?BLU:RED,6);else if(S.hov&&pkey(S.hov)===k&&(S.vs?S.vs.me>=0&&S.turn===(S.vs.me?-1:1):S.turn===1))K.line(g,x1,y1,x2,y2,'rgba(20,18,16,.3)',6)});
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

  /* ===== 83. MOTOS LUMIÈRE ===== */
  var TW=96,TH=54;
  PP.mini({id:'mjtron',intro:'Ta moto laisse un mur de lumière derrière elle. Ne touche aucun mur, ni le tien ni ceux des 3 robots. Le dernier en vie gagne la manche. 3 manches.',keys:'Flèches / ZQSD pour tourner',
    init:function(S){S.r=0;S.wins=0;trnew(S)},
    hud:function(S){return '<span>Manche <b>'+(S.r+1)+' / 3</b></span><span>Manches gagnées <b>'+S.wins+'</b></span><span>En vie <b>'+S.bk.filter(function(b){return b.al}).length+'</b></span>'},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){S.r++;if(S.r>=3){if(S.wins>=2)S.win('Tu gagnes <b>'+S.wins+'</b> manches sur 3 ! Score <b>'+S.score+'</b>');else S.end('Manches gagnées : <b>'+S.wins+'</b> / 3 · score <b>'+S.score+'</b>')}else trnew(S)}return}
      S.acc+=dt;var stepT=Math.max(.035,.06-S.r*.008);while(S.acc>=stepT&&!S.wait){S.acc-=stepT;trstep(S)}},
    key:function(S,k,down){if(!down)return;var d={ArrowUp:0,KeyW:0,KeyZ:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3,KeyQ:3}[k];var me=S.bk[0];if(d!=null&&me.al&&(d+2)%4!==me.d)me.nd=d},
    draw:function(S,g){K.bg(g,'#0e0d12');for(var x=0;x<W;x+=40)K.line(g,x,0,x,H,'rgba(255,255,255,.04)',1);for(var y=0;y<H;y+=40)K.line(g,0,y,W,y,'rgba(255,255,255,.04)',1);
      for(var i=0;i<TW*TH;i++){var o=S.g[i];if(o)g.fillStyle=S.bk[o-1].c,g.fillRect((i%TW)*10,Math.floor(i/TW)*10,10,10)}S.bk.forEach(function(b){if(b.al){K.box(g,b.x*10-3,b.y*10-3,16,16,'#fff',b.c,3,3)}else K.burst&&0})}});
  var TD=[[0,-1],[1,0],[0,1],[-1,0]];
  function trnew(S){S.g=new Uint8Array(TW*TH);S.acc=0;S.wait=0;S.bk=[{x:20,y:27,d:1,c:BLU,me:true},{x:76,y:27,d:3,c:RED},{x:48,y:8,d:2,c:YEL},{x:48,y:46,d:0,c:GRN}].map(function(b,i){b.al=true;b.nd=b.d;b.id=i+1;return b});S.bk.forEach(function(b){S.g[b.y*TW+b.x]=b.id})}
  function trfree(S,x,y){return x>=0&&y>=0&&x<TW&&y<TH&&!S.g[y*TW+x]}
  function trspace(S,x,y,lim){var seen={},st=[[x,y]],n=0;while(st.length&&n<lim){var p=st.pop(),k=p[1]*TW+p[0];if(seen[k]||!trfree(S,p[0],p[1]))continue;seen[k]=1;n++;for(var i=0;i<4;i++)st.push([p[0]+TD[i][0],p[1]+TD[i][1]])}return n}
  function trstep(S){S.bk.forEach(function(b){if(!b.al)return;if(!b.me){var opts=[b.d,(b.d+1)%4,(b.d+3)%4].map(function(d){var nx=b.x+TD[d][0],ny=b.y+TD[d][1];return {d:d,s:trfree(S,nx,ny)?trspace(S,nx,ny,120)+(d===b.d?3:0)+Math.random()*4:-1}});opts.sort(function(a,c){return c.s-a.s});if(opts[0].d!==b.d&&Math.random()<.9||opts[0].s>=0&&Math.random()<.03)b.nd=opts[0].d;else if(!trfree(S,b.x+TD[b.d][0],b.y+TD[b.d][1]))b.nd=opts[0].d;else b.nd=b.d}b.d=b.nd;b.x+=TD[b.d][0];b.y+=TD[b.d][1]});
    S.bk.forEach(function(b){if(!b.al)return;var hit=!trfree(S,b.x,b.y)||S.bk.some(function(o){return o!==b&&o.al&&o.x===b.x&&o.y===b.y});if(hit){b.al=false;K.burst(S,b.x*10,b.y*10,b.c,24);K.sfx(b.me?'crash':'hit')}});S.bk.forEach(function(b){if(b.al)S.g[b.y*TW+b.x]=b.id});
    if(S.bk[0].al)S.score+=1;var alive=S.bk.filter(function(b){return b.al});if(!S.bk[0].al||alive.length<=1){if(S.bk[0].al){S.wins++;S.add(300);S.C.pop('Manche gagnée !');K.sfx('win')}else S.C.pop('Crash !','#e2361b');S.wait=1.5}}

  /* ===== 84. ESCRIME ===== */
  PP.mini({id:'mjescrime',intro:'Duel d\'escrime en 5 touches. Approche et attaque. Quand l\'adversaire lève son épée (haut ou bas), pare du bon côté puis riposte tout de suite ! Il pare aussi tes attaques trop prévisibles.',keys:'<kbd>←</kbd> <kbd>→</kbd> bouger · <kbd>Espace</kbd> attaquer · <kbd>↑</kbd> parer en haut · <kbd>↓</kbd> parer en bas',
    init:function(S){S.p={x:300,st:'',t:0,par:0};S.e={x:660,st:'',t:0,cd:1.5};S.me=0;S.ai=0;S.rip=0;S.msg=''},
    hud:function(S){return '<span>Toi <b>'+S.me+'</b></span><span>Adversaire <b>'+S.ai+'</b></span><span>Premier à <b>5</b></span>'},
    step:function(S,C,dt){var p=S.p,e=S.e;if(S.pause>0){S.pause-=dt;if(S.pause<=0){p.x=300;e.x=660;e.st='';p.st='';e.cd=1}return}
      p.x+=lr(C)*220*dt;p.x=K.clamp(p.x,80,e.x-70);p.t-=dt;if(p.t<=0&&p.st==='atk')p.st='';p.par=Math.max(0,p.par-dt);if(p.par<=0&&(p.st==='ph'||p.st==='pl'))p.st='';S.rip=Math.max(0,S.rip-dt);
      var gap=e.x-p.x,lvl=S.me+S.ai;e.t-=dt;e.cd-=dt;
      if(e.st===''){if(gap>170)e.x-=110*dt;else if(gap<110)e.x+=90*dt;if(e.cd<=0&&gap<230){e.st=Math.random()<.5?'th':'tl';e.t=Math.max(.38,.75-lvl*.04);K.sfx('tick')}}
      else if(e.st==='th'||e.st==='tl'){if(e.t<=0){e.h=e.st==='th'?'h':'l';e.st='lunge';e.t=.25;e.x-=Math.max(0,gap-95)}}
      else if(e.st==='lunge'){if(e.t<=0){var ok=(e.h==='h'&&p.st==='ph')||(e.h==='l'&&p.st==='pl');if(ok){K.sfx('hit');S.C.pop('Parade ! Riposte !');S.rip=.6;e.st='open';e.t=.6}else{escPt(S,-1)}}}
      else if(e.st==='open'){if(e.t<=0){e.st='';e.cd=K.rnd(.7,1.4)}}
      else if(e.st==='guard'){if(e.t<=0){e.st='';e.cd=K.rnd(.3,.8)}}},
    key:function(S,k,down){if(!down||S.pause>0)return;var p=S.p,e=S.e;if(k==='ArrowUp'||k==='KeyW'||k==='KeyZ'){p.st='ph';p.par=.35}if(k==='ArrowDown'||k==='KeyS'){p.st='pl';p.par=.35}
      if(k==='Space'||k==='Enter'){if(p.st==='atk')return;p.st='atk';p.t=.25;K.sfx('ui');var gap=e.x-p.x;if(gap>200)return;if(e.st==='open'||S.rip>0){escPt(S,1);return}if(e.st==='th'||e.st==='tl'){escPt(S,1);return}var pp=Math.min(.85,.45+(S.me+S.ai)*.06);if(Math.random()<pp){e.st='guard';e.t=.45;K.sfx('hit');S.C.pop('Paré !')}else escPt(S,1)}},
    draw:function(S,g){K.bg(g,'#e9e2d3');K.box(g,40,400,W-80,20,'#8a8378',INK,2);for(var i=0;i<5;i++){K.circ(g,60+i*30,40,10,i<S.me?BLU:'#fff',INK,2);K.circ(g,W-60-i*30,40,10,i<S.ai?RED:'#fff',INK,2)}fencer(g,S.p.x,1,S.p.st,BLU);fencer(g,S.e.x,-1,S.e.st==='lunge'?'atk'+S.e.h:S.e.st,RED);if(S.msg&&S.pause>0)K.txt(g,S.msg,W/2,150,60,INK)}});
  function fencer(g,x,dir,st,col){var y=400;g.save();g.translate(x,0);g.scale(dir,1);K.line(g,-10,y,0,y-60,INK,6);K.line(g,20,y,0,y-60,INK,6);K.box(g,-14,y-130,28,72,'#fff',INK,3,8);K.circ(g,0,y-150,18,'#fff',INK,3);K.box(g,-12,y-162,24,22,'#3a3630');
    var sy=y-100,ex=60,ey=y-100;if(st==='th'||st==='ph'){ey=y-160}if(st==='tl'||st==='pl'){ey=y-50}if(st==='atk'||st==='atkh'||st==='atkl'){ex=90;ey=st==='atkl'?y-60:y-110}if(st==='guard')ey=y-130;K.line(g,10,sy,ex*.5,(sy+ey)/2,INK,5);K.line(g,ex*.5,(sy+ey)/2,ex+70,ey-(st==='th'?40:st==='tl'?-20:0),'#c9c6c0',3);K.box(g,ex*.5-4,(sy+ey)/2-8,8,16,col);
    if(st==='th'||st==='tl'){K.mono(g,st==='th'?'▲':'▼',0,y-200,28,RED)}g.restore()}
  function escPt(S,w){if(w>0){S.me++;S.msg='Touché !';K.sfx('pickup');S.add(10)}else{S.ai++;S.msg='Touché par l\'adversaire';K.sfx('hurt');S.C.shake(6)}S.pause=1.1;S.rip=0;if(S.me>=5){S.add(20);S.win('Victoire <b>'+S.me+'</b> à <b>'+S.ai+'</b> !')}else if(S.ai>=5)S.end('Défaite <b>'+S.me+'</b> à <b>'+S.ai+'</b>.')}

  /* ===== 85. BRAS DE FER ===== */
  PP.mini({id:'mjbrasdefer',intro:'Bras de fer contre 3 adversaires de plus en plus forts. Un curseur va et vient : appuie quand il est dans la zone verte pour pousser fort. Hors de la zone, tu perds du terrain. Plaque son bras sur la table !',keys:'<kbd>Espace</kbd> ou clic au bon moment',
    init:function(S){S.op=0;banew(S)},
    hud:function(S){return '<span>Adversaire <b>'+(S.op+1)+' / 3</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){if(S.won){S.op++;if(S.op>=3){S.win('Tu as battu les 3 adversaires ! Score <b>'+S.score+'</b>');return}banew(S)}else S.end('Perdu contre l\'adversaire '+(S.op+1)+'. Score <b>'+S.score+'</b>')}return}
      S.c+=S.cv*dt;if(S.c>1){S.c=1;S.cv=-S.cv}if(S.c<0){S.c=0;S.cv=-S.cv}S.a+=(.05+S.op*.03)*dt*(1+Math.sin(S.t*2)*.4);if(S.a>=1){S.won=false;S.wait=1.2;K.sfx('lose')}},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))bapush(S)},mouse:function(S,t){if(t==='down')bapush(S)},
    draw:function(S,g){K.bg(g,'#3a3630');K.box(g,180,330,600,40,'#8a5a3a',INK,3,6);var ang=S.a*1.2;g.save();g.translate(480,320);g.rotate(ang);K.box(g,-12,-150,24,150,'#d9a47a',INK,3,10);K.circ(g,0,-160,26,'#d9a47a',INK,3);g.restore();
      K.box(g,220,300,130,30,BLU,INK,3,8);K.box(g,610,300,130,30,RED,INK,3,8);K.mono(g,'TOI',285,315,16,CR);K.mono(g,['Kévin','Brutus','Le Roc'][S.op],675,315,16,CR);
      var bx=230,bw=500;K.box(g,bx,440,bw,40,'#fff',INK,3,8);K.box(g,bx+S.z*bw,440,S.zw*bw,40,GRN);K.box(g,bx+S.c*bw-4,432,8,56,INK);if(S.wait>0)K.txt(g,S.won?'GAGNÉ !':'PERDU',480,150,80,S.won?GRN:RED)}});
  function banew(S){S.a=0;S.c=0;S.cv=1.1+S.op*.35;S.zw=Math.max(.08,.2-S.op*.04);S.z=K.rnd(.1,.9-S.zw);S.wait=0}
  function bapush(S){if(S.wait>0)return;if(S.c>=S.z&&S.c<=S.z+S.zw){S.a-=.16;S.add(5);K.sfx('hit');S.z=K.rnd(.05,.95-S.zw)}else{S.a+=.06;K.sfx('hurt')}if(S.a<=-1){S.won=true;S.wait=1.2;S.add(100);K.sfx('win')}}

  /* ===== 86. GLISSE-GLACE ===== */
  var GW=11,GH=7;
  function glide(S,x,y,d){var D=[[0,-1],[1,0],[0,1],[-1,0]][d];while(true){var nx=x+D[0],ny=y+D[1];if(nx<0||ny<0||nx>=GW||ny>=GH||S.rk[ny*GW+nx])return [x,y];x=nx;y=ny;if(x===S.ex[0]&&y===S.ex[1])return [x,y]}}
  function ggen(S){for(;;){S.rk=[];for(var i=0;i<GW*GH;i++)S.rk.push(Math.random()<.14+S.lv*.01?1:0);S.st=[K.ri(0,GW-1),GH-1];S.ex=[K.ri(0,GW-1),0];S.rk[S.st[1]*GW+S.st[0]]=0;S.rk[S.ex[1]*GW+S.ex[0]]=0;
    var seen={},q=[[S.st[0],S.st[1],0]],best=-1;seen[S.st]=1;while(q.length){var c=q.shift();if(c[0]===S.ex[0]&&c[1]===S.ex[1]){best=c[2];break}for(var d=0;d<4;d++){var n=glide(S,c[0],c[1],d);if(!seen[n]){seen[n]=1;q.push([n[0],n[1],c[2]+1])}}}if(best>=Math.min(7,3+S.lv)){S.p=S.st.slice();S.min=best;S.mv=0;S.anim=null;return}}}
  PP.mini({id:'mjglisse',intro:'Sur la glace, tu glisses jusqu\'à toucher un rocher ou le bord. Trouve le chemin jusqu\'au drapeau en haut. Le moins de coups possible ! 2 minutes, <kbd>R</kbd> pour recommencer la grille.',keys:'Flèches / ZQSD ou clic dans une direction · <kbd>R</kbd> recommencer',
    init:function(S){S.lv=0;ggen(S)},
    hud:function(S){return '<span>Grilles <b>'+S.lv+'</b></span><span>Coups <b>'+S.mv+'</b> (minimum '+S.min+')</span><span>Temps <b>'+Math.max(0,Math.ceil(120-S.t))+'</b></span>'},
    step:function(S,C,dt){if(S.t>=120){S.end('Grilles réussies : <b>'+S.lv+'</b> · score <b>'+S.score+'</b>');return}if(S.anim){S.anim.u+=dt*8/Math.max(1,S.anim.n);if(S.anim.u>=1){S.p=S.anim.to;S.anim=null;if(S.p[0]===S.ex[0]&&S.p[1]===S.ex[1]){S.add(Math.max(20,100-(S.mv-S.min)*15));S.lv++;K.sfx('win');S.C.pop(S.mv===S.min?'Parfait !':'Sorti !');ggen(S)}}}},
    key:function(S,k,down){if(!down)return;if(k==='KeyR'){S.p=S.st.slice();S.mv=0;return}var d={ArrowUp:0,KeyW:0,KeyZ:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3,KeyQ:3}[k];if(d!=null)gmove(S,d)},
    mouse:function(S,t,x,y){if(t!=='down')return;var px=150+(S.p[0]+.5)*60,py=50+(S.p[1]+.5)*64,dx=x-px,dy=y-py;gmove(S,Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))},
    draw:function(S,g){K.bg(g,'#bfe3f5');for(var i=0;i<GW*GH;i++){var x=150+(i%GW)*60,y=50+Math.floor(i/GW)*64;K.box(g,x+1,y+1,58,62,'#e8f6ff','rgba(150,190,220,.6)',1,4);if(S.rk[i]){g.beginPath();g.moveTo(x+8,y+56);g.lineTo(x+18,y+14);g.lineTo(x+40,y+8);g.lineTo(x+54,y+30);g.lineTo(x+50,y+56);g.closePath();g.fillStyle='#7a7470';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}}
      var fx=150+S.ex[0]*60+30,fy=50+S.ex[1]*64+32;K.line(g,fx-10,fy+20,fx-10,fy-22,INK,3);K.box(g,fx-10,fy-22,24,16,RED);var p=S.p;if(S.anim){p=[S.anim.from[0]+(S.anim.to[0]-S.anim.from[0])*S.anim.u,S.anim.from[1]+(S.anim.to[1]-S.anim.from[1])*S.anim.u]}K.circ(g,150+(p[0]+.5)*60,50+(p[1]+.5)*64,20,ORA,INK,3);K.circ(g,150+(p[0]+.5)*60-6,50+(p[1]+.5)*64-5,4,INK);K.circ(g,150+(p[0]+.5)*60+6,50+(p[1]+.5)*64-5,4,INK)}});
  function gmove(S,d){if(S.anim)return;var to=glide(S,S.p[0],S.p[1],d);if(to[0]===S.p[0]&&to[1]===S.p[1])return;S.mv++;S.anim={from:S.p.slice(),to:to,u:0,n:Math.abs(to[0]-S.p[0])+Math.abs(to[1]-S.p[1])};K.sfx('ui')}

  /* ===== 87. PROGRAMME LE ROBOT ===== */
  var RW=8,RH=5,RCMD={F:'Avance',L:'Tourne ↶',R:'Tourne ↷'};
  function rgen(S){for(;;){S.wall=[];for(var i=0;i<RW*RH;i++)S.wall.push(Math.random()<.22?1:0);S.r0={x:0,y:K.ri(0,RH-1),d:1};S.goal=[K.ri(4,RW-1),K.ri(0,RH-1)];S.wall[S.r0.y*RW]=0;S.wall[S.goal[1]*RW+S.goal[0]]=0;
    var seen={},q=[[0,S.r0.y,1,0]],best=-1;while(q.length){var c=q.shift(),k=c.slice(0,3)+'';if(seen[k])continue;seen[k]=1;if(c[0]===S.goal[0]&&c[1]===S.goal[1]){best=c[3];break}var D=[[0,-1],[1,0],[0,1],[-1,0]][c[2]],nx=c[0]+D[0],ny=c[1]+D[1];if(nx>=0&&ny>=0&&nx<RW&&ny<RH&&!S.wall[ny*RW+nx])q.push([nx,ny,c[2],c[3]+1]);q.push([c[0],c[1],(c[2]+1)%4,c[3]+1]);q.push([c[0],c[1],(c[2]+3)%4,c[3]+1])}
    if(best>=5&&best<=13){S.min=best;S.prog=[];S.run=null;S.rb={x:S.r0.x,y:S.r0.y,d:1};return}}}
  /* mjrobot retiré (v-tri) */
  function rgo(S){if(!S.prog.length||S.run)return;S.rb={x:S.r0.x,y:S.r0.y,d:1};S.run={i:0,t:.2};K.sfx('ui')}

  /* ===== 88. PLINKO ===== */
  var PV=[10,50,100,500,1000,500,100,50,10];
  PP.mini({id:'mjplinko',intro:'Choisis où lâcher la bille : elle rebondit sur les clous et tombe dans une case. Vise les 1000 au centre ! 10 billes.',keys:'Souris ou <kbd>←</kbd> <kbd>→</kbd> pour viser · clic ou <kbd>Espace</kbd> pour lâcher',
    init:function(S){S.x=W/2;S.n=10;S.b=[];S.pegs=[];for(var r=0;r<9;r++)for(var c=0;c<=r+3;c++)S.pegs.push([W/2+(c-(r+3)/2)*40,110+r*38]);S.mx=null;S.last=-1},
    hud:function(S){return '<span>Billes <b>'+S.n+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var v=lr(C);if(v){S.mx=null;S.x+=v*300*dt}else if(S.mx!=null)S.x+=K.clamp(S.mx-S.x,-600*dt,600*dt);S.x=K.clamp(S.x,W/2-150,W/2+150);
      S.b.forEach(function(b){for(var sub=0;sub<3;sub++){var h=dt/3;b.vy+=700*h;b.x+=b.vx*h;b.y+=b.vy*h;S.pegs.forEach(function(p){var dx=b.x-p[0],dy=b.y-p[1],d=Math.hypot(dx,dy);if(d<16&&d>0){var nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.5*vn*nx;b.vy-=1.5*vn*ny;b.vx+=K.rnd(-25,25)}b.x=p[0]+nx*16;b.y=p[1]+ny*16}});if(b.x<W/2-250){b.x=W/2-250;b.vx=Math.abs(b.vx)*.5}if(b.x>W/2+250){b.x=W/2+250;b.vx=-Math.abs(b.vx)*.5}}
        if(b.y>480&&!b.done){b.done=true;var i=K.clamp(Math.floor((b.x-(W/2-250))/(500/9)),0,8);S.add(PV[i]);S.last=i;S.C.pop('+'+PV[i],PV[i]>=500?'#e2361b':null);K.sfx(PV[i]>=500?'win':'pickup')}});S.b=S.b.filter(function(b){return b.y<H+20});
      if(S.n<=0&&!S.b.length)S.end('10 billes jouées. Score <b>'+S.score+'</b>')},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))pdrop(S)},mouse:function(S,t,x){if(t==='move')S.mx=x;if(t==='down'){S.mx=x;pdrop(S)}},
    draw:function(S,g){K.bg(g,'#1d3a6a');K.box(g,W/2-260,60,520,470,'#244a80',INK,3,12);S.pegs.forEach(function(p){K.circ(g,p[0],p[1],6,CR,INK,1.5)});PV.forEach(function(v,i){var x=W/2-250+i*500/9;K.box(g,x+2,480,500/9-4,48,i===S.last?YEL:v>=500?RED:'#fff',INK,2,4);K.mono(g,String(v),x+500/18,504,v>=1000?13:15,v>=500&&i!==S.last?CR:INK)});
      if(S.n>0){K.circ(g,S.x,72,12,YEL,INK,2);K.line(g,S.x,88,S.x,100,'rgba(255,255,255,.4)',2)}S.b.forEach(function(b){K.circ(g,b.x,b.y,10,YEL,INK,2)})}});
  function pdrop(S){if(S.n<=0||S.b.some(function(b){return b.y<160}))return;S.n--;S.b.push({x:S.x+K.rnd(-2,2),y:72,vx:0,vy:0});K.sfx('ui')}

  /* ===== 89. FLIPPER ===== */
  function fseg(b,x1,y1,x2,y2,bounce,vx2,vy2){var dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy,u=K.clamp(((b.x-x1)*dx+(b.y-y1)*dy)/L2,0,1),px=x1+dx*u,py=y1+dy*u,ex=b.x-px,ey=b.y-py,d=Math.hypot(ex,ey);if(d>=12||d===0)return false;var nx=ex/d,ny=ey/d;b.x=px+nx*12;b.y=py+ny*12;var rvx=b.vx-(vx2||0),rvy=b.vy-(vy2||0),vn=rvx*nx+rvy*ny;if(vn<0){b.vx-=(1+bounce)*vn*nx;b.vy-=(1+bounce)*vn*ny}return true}
  var FL={x:380,y:470},FR={x:580,y:470},FLEN=92;
  PP.mini({id:'mjflipper',intro:'Un petit flipper. Garde la bille en jeu avec les flippers et vise les bumpers ronds (100 points) et les cibles. 3 billes.',keys:'<kbd>←</kbd> / <kbd>Q</kbd> flipper gauche · <kbd>→</kbd> / <kbd>D</kbd> flipper droit · ou clic gauche / droite de l\'écran',
    init:function(S){S.balls=3;S.la=.5;S.ra=.5;S.lv=0;S.rv=0;S.bu=[[400,170,28],[560,170,28],[480,250,28]].map(function(q){return {x:q[0],y:q[1],r:q[2],fl:0}});S.tg=[[330,330],[630,330],[480,90]].map(function(q){return {x:q[0],y:q[1],on:true}});fball(S);S.mL=0;S.mR=0},
    hud:function(S){return '<span>Billes <b>'+S.balls+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var L=C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ||S.mL,R=C.keys.ArrowRight||C.keys.KeyD||S.mR;var la=S.la,ra=S.ra;S.la+=((L?-.55:.5)-S.la)*Math.min(1,dt*28);S.ra+=((R?-.55:.5)-S.ra)*Math.min(1,dt*28);var lw=(S.la-la)/dt,rw=(S.ra-ra)/dt;
      var b=S.b;for(var s=0;s<6;s++){var h=dt/6;b.vy+=520*h;b.x+=b.vx*h;b.y+=b.vy*h;
        fseg(b,300,40,660,40,.5);fseg(b,300,40,300,380,.5);fseg(b,660,40,660,380,.5);fseg(b,300,380,FL.x,FL.y-14,.3);fseg(b,660,380,FR.x,FR.y-14,.3);fseg(b,300,40,340,40-0,.5);fseg(b,620,40,660,80,.5);fseg(b,300,80,340,40,.5);
        var lx=FL.x+Math.cos(S.la)*FLEN,ly=FL.y+Math.sin(S.la)*FLEN;var u=K.clamp(((b.x-FL.x)*(lx-FL.x)+(b.y-FL.y)*(ly-FL.y))/(FLEN*FLEN),0,1),r=u*FLEN;fseg(b,FL.x,FL.y,lx,ly,.2,-Math.sin(S.la)*lw*r,Math.cos(S.la)*lw*r);
        var rx=FR.x-Math.cos(S.ra)*FLEN,ry=FR.y+Math.sin(S.ra)*FLEN;u=K.clamp(((b.x-FR.x)*(rx-FR.x)+(b.y-FR.y)*(ry-FR.y))/(FLEN*FLEN),0,1);r=u*FLEN;fseg(b,FR.x,FR.y,rx,ry,.2,-Math.sin(S.ra)*rw*r,-Math.cos(S.ra)*rw*r);
        S.bu.forEach(function(q){var dx=b.x-q.x,dy=b.y-q.y,d=Math.hypot(dx,dy);if(d<q.r+12&&d>0){var nx=dx/d,ny=dy/d;b.x=q.x+nx*(q.r+12);b.y=q.y+ny*(q.r+12);var vn=b.vx*nx+b.vy*ny;b.vx-=2*vn*nx;b.vy-=2*vn*ny;b.vx+=nx*260;b.vy+=ny*260;if(q.fl<=0){S.add(100);K.sfx('hit');q.fl=.15}}});
        S.tg.forEach(function(q){if(q.on&&K.dist(b.x,b.y,q.x,q.y)<22){q.on=false;S.add(250);K.sfx('pickup');if(S.tg.every(function(t){return !t.on})){S.add(1000);S.C.pop('Toutes les cibles ! +1000');S.tg.forEach(function(t){t.on=true})}}})}
      var sp=Math.hypot(b.vx,b.vy);if(sp>1300){b.vx*=1300/sp;b.vy*=1300/sp}S.bu.forEach(function(q){q.fl-=dt});
      if(b.y>H+20){S.balls--;K.sfx('lose');if(S.balls<=0){S.end('Score final : <b>'+S.score+'</b>');return}S.C.pop('Bille perdue !','#e2361b');fball(S)}},
    mouse:function(S,t,x){if(t==='down'){if(x<W/2)S.mL=1;else S.mR=1}if(t==='up'){S.mL=0;S.mR=0}},
    draw:function(S,g){K.bg(g,'#1d1c24');g.beginPath();g.moveTo(300,40);g.lineTo(660,40);g.lineTo(660,380);g.lineTo(FR.x,FR.y-14);g.lineTo(FR.x,H);g.lineTo(FL.x,H);g.lineTo(FL.x,FL.y-14);g.lineTo(300,380);g.closePath();g.fillStyle='#2a3a5a';g.fill();g.strokeStyle=CR;g.lineWidth=4;g.stroke();
      S.bu.forEach(function(q){K.circ(g,q.x,q.y,q.r,q.fl>0?YEL:RED,CR,4);K.circ(g,q.x,q.y,q.r*.4,CR)});S.tg.forEach(function(q){K.box(g,q.x-14,q.y-14,28,28,q.on?GRN:'#3a3a4a',CR,2,4)});
      K.line(g,FL.x,FL.y,FL.x+Math.cos(S.la)*FLEN,FL.y+Math.sin(S.la)*FLEN,BLU,16);K.line(g,FR.x,FR.y,FR.x-Math.cos(S.ra)*FLEN,FR.y+Math.sin(S.ra)*FLEN,BLU,16);K.circ(g,S.b.x,S.b.y,12,'#d8d8e0',INK,2);K.circ(g,S.b.x-4,S.b.y-4,4,'#fff')}});
  function fball(S){S.b={x:K.rnd(380,580),y:70,vx:K.rnd(-120,120),vy:0}}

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

  /* ===== 91. CATAPULTE ===== */
  var CL=[[[640,380,3],[760,380,4]],[[600,420,2],[720,300,1],[840,420,3]],[[620,240,1],[700,420,4],[820,340,2],[900,420,1]]];
  function cload(S){S.blk=[];S.bal=[];CL[S.lv].forEach(function(t){for(var i=0;i<t[2];i++)S.blk.push({x:t[0]-30,y:t[1]+60-(i+1)*40+40,w:60,h:40});S.bal.push({x:t[0],y:t[1]+60-t[2]*40+40-30,on:true})});S.shots=5;S.p=null;S.drag=null}
  PP.mini({id:'mjcatapulte',intro:'Tire en arrière sur le lance-pierre et relâche pour viser les ballons rouges perchés sur les caisses. Les caisses cassent sous les tirs. 5 tirs par niveau, 3 niveaux.',keys:'Clic maintenu près du lance-pierre, tire en arrière, relâche',
    init:function(S){S.lv=0;cload(S)},
    hud:function(S){return '<span>Niveau <b>'+(S.lv+1)+' / 3</b></span><span>Tirs <b>'+S.shots+'</b></span><span>Ballons <b>'+S.bal.filter(function(b){return b.on}).length+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var p=S.p;if(!p)return;p.vy+=600*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.tr.push([p.x,p.y]);
      S.blk.forEach(function(b){if(!b.dead&&p.x>b.x-10&&p.x<b.x+b.w+10&&p.y>b.y-10&&p.y<b.y+b.h+10){b.dead=true;S.add(10);K.sfx('hit');K.burst(S,b.x+30,b.y+20,'#a87048',14);p.vx*=.55;p.vy*=.55}});S.blk=S.blk.filter(function(b){return !b.dead});
      S.bal.forEach(function(b){if(b.on){var sup=S.blk.some(function(k){return Math.abs(k.x+30-b.x)<30&&k.y>b.y});if(!sup&&b.y<470){b.y+=300*dt}if(K.dist(p.x,p.y,b.x,b.y)<30||b.y>=470){b.on=false;S.add(100);K.sfx('pickup');K.burst(S,b.x,b.y,RED,20)}}});
      if(p.y>500||p.x>W+40||p.x<-40){S.p=null;if(!S.bal.some(function(b){return b.on})){S.add(S.shots*50);S.lv++;K.sfx('win');if(S.lv>=3){S.win('Tous les ballons éclatés ! Score <b>'+S.score+'</b>');return}S.C.pop('Niveau réussi !');cload(S)}else if(S.shots<=0)S.end('Plus de tirs ! Score <b>'+S.score+'</b>')}},
    mouse:function(S,t,x,y){if(S.p)return;if(t==='down'&&K.dist(x,y,160,380)<90&&S.shots>0)S.drag=[x,y];if(t==='move'&&S.drag)S.drag=[x,y];if(t==='up'&&S.drag){var dx=160-S.drag[0],dy=380-S.drag[1],l=Math.min(130,Math.hypot(dx,dy));if(l>15){var a=Math.atan2(dy,dx);S.p={x:160,y:380,vx:Math.cos(a)*l*7,vy:Math.sin(a)*l*7,tr:[]};S.shots--;K.sfx('ui')}S.drag=null}},
    draw:function(S,g){K.bg(g,'#a9d6ef');K.box(g,0,470,W,70,'#6c9a4a');K.line(g,150,470,150,400,'#6a3a22',10);K.line(g,150,400,135,360,'#6a3a22',8);K.line(g,150,400,170,360,'#6a3a22',8);
      var px=160,py=380;if(S.drag){var dx=S.drag[0]-160,dy=S.drag[1]-380,l=Math.hypot(dx,dy),k=Math.min(1,130/Math.max(1,l));px=160+dx*k;py=380+dy*k;var a=Math.atan2(-dy,-dx),L=Math.min(130,l);for(var i=1;i<12;i++){var tt=i*.08,xx=160+Math.cos(a)*L*7*tt,yy=380+Math.sin(a)*L*7*tt+300*tt*tt;K.circ(g,xx,yy,3,'rgba(20,18,16,.4)')}}
      K.line(g,135,362,px,py,INK,3);K.line(g,170,362,px,py,INK,3);if(!S.p&&S.shots>0)K.circ(g,px,py,12,'#3a3630',INK,2);
      S.blk.forEach(function(b){K.box(g,b.x,b.y,b.w,b.h,'#c89a5a',INK,3,3);K.line(g,b.x+6,b.y+6,b.x+b.w-6,b.y+b.h-6,'#8a5a3a',2)});S.bal.forEach(function(b){if(!b.on)return;K.line(g,b.x,b.y+22,b.x,b.y+32,INK,2);g.beginPath();g.ellipse(b.x,b.y,18,22,0,0,6.283);g.fillStyle=RED;g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()});
      if(S.p){S.p.tr.forEach(function(q,i){if(i%3===0)K.circ(g,q[0],q[1],2,'rgba(20,18,16,.3)')});K.circ(g,S.p.x,S.p.y,12,'#3a3630',INK,2)}for(i=0;i<S.shots;i++)K.circ(g,40+i*28,40,10,'#3a3630',INK,2)}});

  /* ===== 92. REMPLIS LE VERRE ===== */
  function vnew(S){S.sh=K.ri(0,2);S.tgt=K.rnd(.45,.85);S.lev=0;S.flow=0;S.pour=false;S.wait=0}
  /* mjremplir retiré (v-tri) */
})();

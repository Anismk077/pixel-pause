/* Pixel Pause — Blocs : des pièces tombent, on les tourne et on remplit des lignes pour les faire disparaître.
   Jeu original du site : en plus des pièces de 4 carrés, il y a des petites pièces de 3 carrés, une réserve (C) et trois modes. */
(function(){
  'use strict';
  var sfx=PP.sfx,ag=PP.ag,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',W=960,H=540,COLS=10,ROWS=20,CS=25,GX=355,GY=20,S;
  var SH={I:{n:4,c:[[0,1],[1,1],[2,1],[3,1]],col:'#36c5d6'},O:{n:2,c:[[0,0],[1,0],[0,1],[1,1]],col:'#f3c623'},T:{n:3,c:[[1,0],[0,1],[1,1],[2,1]],col:'#a45bd6'},
    S:{n:3,c:[[1,0],[2,0],[0,1],[1,1]],col:'#3fbf6a'},Z:{n:3,c:[[0,0],[1,0],[1,1],[2,1]],col:'#e2361b'},L:{n:3,c:[[2,0],[0,1],[1,1],[2,1]],col:'#ff8a3d'},J:{n:3,c:[[0,0],[0,1],[1,1],[2,1]],col:'#3f6fe0'},
    B:{n:3,c:[[0,1],[1,1],[2,1]],col:'#f1ece2'},C:{n:2,c:[[0,0],[0,1],[1,1]],col:'#ff7ab8'}};
  function rnd(){return S&&S.rnd?S.rnd():Math.random()}
  function seeded(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function bag(){var a=['I','O','T','S','Z','L','J',rnd()<.5?'B':'C'];for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function piece(k){var s=SH[k];return {k:k,n:s.n,c:s.c.map(function(p){return [p[0],p[1]]}),x:Math.floor((COLS-s.n)/2),y:k==='I'?-1:0}}
  function fits(c,x,y){for(var i=0;i<c.length;i++){var cx=x+c[i][0],cy=y+c[i][1];if(cx<0||cx>=COLS||cy>=ROWS)return false;if(cy>=0&&S.g[cy][cx])return false}return true}
  function rot(c,n,dir){return c.map(function(p){return dir>0?[n-1-p[1],p[0]]:[p[1],n-1-p[0]]})}
  function take(){while(S.q.length<5)S.q=S.q.concat(bag());return S.q.shift()}
  function spawn(C,k){S.cur=piece(k||take());S.lock=0;S.resets=0;S.dropT=0;S.canHold=!k?true:S.canHold;if(!fits(S.cur.c,S.cur.x,S.cur.y)){end(C,false)}}
  function fresh(C){S={mode:C.mode||'marathon',g:[],q:[],cur:null,hold:null,canHold:true,score:0,lines:0,level:1,dropT:0,lock:0,resets:0,das:0,dir:0,clr:null,clrT:0,time:0,left:C.mode==='chrono'?120:0,over:false,fx:[],combo:-1,on:C.mode==='online',pend:0,sent:0,ps:{},cd:0,stT:0,rd:0,wait:C.mode==='online'};
    for(var r=0;r<ROWS;r++){S.g.push(new Array(COLS).fill(0))}}
  function end(C,won){if(S.over)return;S.over=true;C.stop();var t,msg;
    if(S.on){sfx.play('lose');C.shake(10);sendSt(C);var left=alive().length;C.over('Éliminé !','Ta grille est pleine. Tu as envoyé <b>'+S.sent+'</b> lignes aux autres.'+(left>1?'<br>Attends la fin de la manche : '+left+' joueurs encore en vie.':''),false);C.running=true;return}
    if(S.mode==='sprint'){if(won){var sec=Math.round(S.time*10)/10,nb=C.best('sprint',sec,true);sfx.play('win');C.win();t='30 lignes !';msg='Temps : <b>'+sec.toFixed(1)+' s</b>'+(nb?'<br><b>Nouveau record !</b>':'<br>Record : '+C.best('sprint')+' s')}else{sfx.play('lose');t='Perdu';msg='Tu avais fait <b>'+S.lines+'</b> lignes sur 30.'}}
    else{var key=S.mode==='chrono'?'chrono':'pts',nb2=C.best(key,S.score);sfx.play(nb2&&S.score?'win':'lose');if(S.score>=5000)C.win();t=S.mode==='chrono'&&won?'Temps écoulé !':'Partie terminée';msg='<b>'+S.score+'</b> points · '+S.lines+' lignes · niveau '+S.level+(nb2&&S.score?'<br><b>Nouveau record !</b>':'<br>Record : '+(C.best(key)||0))}
    setTimeout(function(){C.over(t,msg,'Rejouer')},500)}
  function move(dx){if(!S.cur||S.clr)return false;if(fits(S.cur.c,S.cur.x+dx,S.cur.y)){S.cur.x+=dx;touch();return true}return false}
  function touch(){if(S.lock>0&&S.resets<14){S.lock=.0001;S.resets++}}
  function turn(dir){if(!S.cur||S.clr||S.cur.k==='O')return;var c=rot(S.cur.c,S.cur.n,dir),ks=[[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[-1,-1],[1,-1],[0,-2]];
    for(var i=0;i<ks.length;i++)if(fits(c,S.cur.x+ks[i][0],S.cur.y+ks[i][1])){S.cur.c=c;S.cur.x+=ks[i][0];S.cur.y+=ks[i][1];touch();sfx.play('tick');return}}
  function ghostY(){var y=S.cur.y;while(fits(S.cur.c,S.cur.x,y+1))y++;return y}
  function place(C){var cur=S.cur,out=false;cur.c.forEach(function(p){var y=cur.y+p[1];if(y<0)out=true;else S.g[y][cur.x+p[0]]=SH[cur.k].col});S.cur=null;
    if(out){end(C,false);return}
    var full=[];for(var r=0;r<ROWS;r++)if(S.g[r].every(function(v){return v}))full.push(r);
    if(full.length){S.clr=full;S.clrT=.22;S.combo++;var pts=[0,100,300,500,800][full.length]*S.level+S.combo*50*S.level;S.score+=pts;if(S.on)attack(C,full.length);sfx.play(full.length>=4?'win':'pickup');C.pop(full.length>=4?'QUATRE LIGNES !':full.length===3?'TRIPLE':full.length===2?'DOUBLE':'+'+pts,full.length>=3?YEL:CR,full.length>=4?'54px':'34px');if(full.length>=4)C.shake(8);
      full.forEach(function(r2){for(var c=0;c<COLS;c++)for(var k=0;k<2;k++)S.fx.push({x:GX+c*CS+CS/2,y:GY+r2*CS+CS/2,vx:(Math.random()-.5)*300,vy:-Math.random()*220,t:.6,col:S.g[r2][c]})})}
    else{S.combo=-1;sfx.play('hit');if(S.on&&S.pend&&!garbage(C))return;spawn(C)}}
  function hard(C){if(!S.cur||S.clr)return;var gy=ghostY();S.score+=(gy-S.cur.y)*2;S.cur.y=gy;C.shake(3);place(C)}
  function hold(C){if(!S.cur||S.clr||!S.canHold)return;var k=S.cur.k,h=S.hold;S.hold=k;S.canHold=false;sfx.play('ui');if(h)spawn(C,h);else{spawn(C);S.canHold=false}}
  function speed(){return Math.max(.045,.8*Math.pow(.83,S.level-1))}
  function cell(g,x,y,col,a){g.globalAlpha=a==null?1:a;g.fillStyle=col;g.fillRect(x+1,y+1,CS-2,CS-2);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+1,y+1,CS-2,4);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+1,y+CS-5,CS-2,4);g.globalAlpha=1}
  function mini(g,k,cx,cy,sc){if(!k)return;var s=SH[k],mnx=9,mxx=-9,mny=9,mxy=-9;s.c.forEach(function(p){mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mny=Math.min(mny,p[1]);mxy=Math.max(mxy,p[1])});var w=(mxx-mnx+1)*sc,h=(mxy-mny+1)*sc;
    s.c.forEach(function(p){var x=cx-w/2+(p[0]-mnx)*sc,y=cy-h/2+(p[1]-mny)*sc;g.fillStyle=s.col;g.fillRect(x+1,y+1,sc-2,sc-2);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+1,y+1,sc-2,3)})}
  function panel(g,x,y,w,h,t){g.fillStyle='#1f1d22';ag.rr(g,x,y,w,h,10);g.fill();g.strokeStyle='#3a3840';g.lineWidth=2;g.stroke();ag.mono(g,t,x+w/2,y+16,11,'rgba(241,236,226,.6)')}
  /* ---------- En ligne : chacun sa grille, les lignes effacées montent chez un adversaire ---------- */
  var GREY='#77727e',PAL=['#36c5d6','#f3c623','#a45bd6','#3fbf6a','#e2361b','#ff8a3d','#3f6fe0','#f1ece2','#ff7ab8',GREY],HS=null;
  function alive(){return Object.keys(S.ps).filter(function(id){return !S.ps[id].dead})}
  /* 2 lignes = 1 envoyée, 3 = 2, 4 = 4, et les enchaînements en ajoutent ; on annule d'abord ce qu'on doit recevoir */
  function attack(C,n){var a=[0,0,1,2,4][n]+(S.combo>=2?Math.floor(S.combo/2):0);if(S.g.every(function(r){return r.every(function(v){return v})||r.every(function(v){return !v})})){a+=4;C.pop('GRILLE VIDE !',YEL,'48px')}
    var c=Math.min(a,S.pend);S.pend-=c;a-=c;if(c)C.pop('Bloqué : '+c,'#9fe3a8','28px');
    if(a>0){S.sent+=a;C.net.send({t:'bl-atk',rd:S.rd,n:a});C.pop(a+' ligne'+(a>1?'s':'')+' envoyée'+(a>1?'s':'')+' !',RED,'36px')}}
  /* les lignes reçues montent par le bas, avec un seul trou (au même endroit pour un même envoi) */
  function garbage(C){var n=Math.min(S.pend,8),hole=Math.floor(rnd2()*COLS);S.pend-=n;
    for(var i=0;i<n;i++){if(S.g[0].some(function(v){return v})){end(C,false);return false}S.g.shift();var row=new Array(COLS).fill(GREY);row[hole]=0;S.g.push(row);if(rnd2()<.3)hole=Math.floor(rnd2()*COLS)}
    C.shake(5);sfx.play('hit');return true}
  function rnd2(){return Math.random()}
  function enc(){var g=S.g.map(function(r){return r.slice()});if(S.cur&&!S.over)S.cur.c.forEach(function(p){var y=S.cur.y+p[1];if(y>=0&&y<ROWS)g[y][S.cur.x+p[0]]=SH[S.cur.k].col});
    return g.map(function(r){return r.map(function(v){var i=PAL.indexOf(v);return v?String.fromCharCode(97+(i<0?9:i)):'.'}).join('')}).join('')}
  function sendSt(C){if(!S.rd)return;S.stT=0;C.net.send({t:'bl-st',rd:S.rd,g:enc(),sc:S.score,ln:S.lines,se:S.sent,dead:S.over?1:0})}
  function names(){var o={};PP.net.players.forEach(function(p){o[p.id]=p.name});return o}
  /* l'hôte lance la manche : même suite de pièces pour tout le monde */
  function launch(C){var ids=PP.net.players.map(function(p){return p.id}),rd=Date.now(),ps={},nm=names();ids.forEach(function(id){ps[id]={n:nm[id]||'?',g:'',sc:0,ln:0,se:0,dead:0}});
    HS={rd:rd,ps:ps,out:[],t:0,ended:false};C.net.all({t:'bl-go',rd:rd,seed:Math.floor(Math.random()*1e9),ps:ps})}
  function hostEnd(C){if(!HS||HS.ended)return;HS.ended=true;var al=Object.keys(HS.ps).filter(function(id){return !HS.ps[id].dead});
    var rank=al.concat(HS.out.slice().reverse()).map(function(id){var q=HS.ps[id];return {id:id,n:q.n,sc:q.sc,ln:q.ln,se:q.se}});C.net.all({t:'bl-end',rd:HS.rd,rank:rank})}
  function hostTick(C,dt){if(!HS||HS.ended||!C.net.isHost)return;HS.t+=dt;
    var here={};C.net.players.forEach(function(p){here[p.id]=1});Object.keys(HS.ps).forEach(function(id){if(!here[id]&&!HS.ps[id].dead){HS.ps[id].dead=1;HS.out.push(id)}});
    var n=Object.keys(HS.ps).length,al=Object.keys(HS.ps).filter(function(id){return !HS.ps[id].dead}).length;
    if(HS.t>.3){HS.t=0;C.net.broadcast({t:'bl-all',rd:HS.rd,ps:HS.ps});S.ps=HS.ps}
    if((n>=2&&al<=1)||al===0)hostEnd(C)}
  function onlineSetup(C){
    C.listen(function(m,from){var me=C.net.me.id,isH=C.net.isHost;
      if(isH&&HS&&m.rd===HS.rd&&!HS.ended){
        if(m.t==='bl-st'&&HS.ps[from]){var q=HS.ps[from];q.g=m.g;q.sc=m.sc;q.ln=m.ln;q.se=m.se;if(m.dead&&!q.dead){q.dead=1;HS.out.push(from)}}
        if(m.t==='bl-atk'&&HS.ps[from]){var tg=Object.keys(HS.ps).filter(function(id){return id!==from&&!HS.ps[id].dead});
          if(tg.length){var t=tg[Math.floor(Math.random()*tg.length)];C.net.to(t,{t:'bl-hit',rd:HS.rd,n:m.n,by:HS.ps[from].n})}}}
      if(isH&&m.t==='bl-again'&&(!HS||HS.ended))launch(C);
      if(m.t==='bl-go'){fresh(C);S.rnd=seeded(m.seed);S.rd=m.rd;S.ps=m.ps;S.wait=false;S.cd=3;S.cdN=4;C.go()}
      if(m.t==='bl-all'&&!isH&&m.rd===S.rd)S.ps=m.ps;
      if(m.t==='bl-hit'&&m.rd===S.rd&&!S.over){S.pend=Math.min(20,S.pend+m.n);sfx.play('lose');C.pop(m.by+' t\'envoie '+m.n+' ligne'+(m.n>1?'s':''),RED,'30px')}
      if(m.t==='bl-end'&&m.rd===S.rd){S.over=true;S.wait=true;C.stop();var first=m.rank[0],win=first&&first.id===me;if(win){C.win();sfx.play('win')}
        var html=m.rank.map(function(r,i){var b=r.id===me;return (i?'':'🏆 ')+(i+1)+'. '+(b?'<b>':'')+PP.esc(r.n)+(b?'</b>':'')+' · '+r.ln+' lignes · '+r.se+' envoyées'}).join('<br>');
        C.over(win?'Tu gagnes !':(first?PP.esc(first.n)+' gagne':'Manche finie'),html,'Rejouer',again)}});
    function again(){if(C.net.isHost)launch(C);else{C.net.send({t:'bl-again'});PP.$('blocs-msg').innerHTML+='<br><i>Nouvelle manche demandée…</i>'}}
    C.over('Blocs · en ligne','Chacun joue sur sa grille avec les mêmes pièces. Efface 2 lignes ou plus d\'un coup pour en <b>envoyer</b> chez un adversaire : elles montent par le bas de sa grille.<br>Le dernier encore en vie gagne. Tout le monde peut lancer la manche.','Lancer',again)}
  function onlineStep(C,dt){hostTick(C,dt);if(!S.rd)return;S.stT+=dt;if(S.stT>.25)sendSt(C);
    if(S.cd>0){S.cd-=dt;var n=Math.ceil(S.cd);if(n!==S.cdN){S.cdN=n;if(n>0){C.pop(String(n),null,'110px');sfx.play('tick')}else{C.pop('GO !','#e2361b','110px');sfx.play('go');spawn(C)}}return true}
    /* la vitesse monte aussi avec le temps, pour qu'une manche finisse toujours */
    S.level=Math.max(S.level,1+Math.floor(S.time/30));return false}
  function drawOpp(g){var me=PP.net.me.id,ids=Object.keys(S.ps).filter(function(id){return id!==me});if(!ids.length){ag.mono(g,'En attente des autres…',860,270,12,'rgba(241,236,226,.6)');return}
    var n=ids.length,cs=n<=1?11:n<=4?8:5,cols=n<=1?1:n<=4?2:3,bw=COLS*cs,bh=ROWS*cs,x0=775,y0=26,gx=(175-cols*bw)/(cols+1);
    ids.forEach(function(id,i){var q=S.ps[id],cx=x0+gx+(i%cols)*(bw+gx),cy=y0+Math.floor(i/cols)*(bh+34);
      ag.mono(g,String(q.n).slice(0,cs>6?12:7),cx+bw/2,cy,10,q.dead?'rgba(241,236,226,.35)':CR);
      g.fillStyle='#0d0c10';g.fillRect(cx-2,cy+8,bw+4,bh+4);g.strokeStyle='#3a3840';g.lineWidth=1;g.strokeRect(cx-2,cy+8,bw+4,bh+4);
      var s=q.g||'';for(var k=0;k<s.length;k++){var ch=s.charCodeAt(k)-97;if(ch>=0&&ch<10){g.fillStyle=PAL[ch];g.fillRect(cx+(k%COLS)*cs,cy+10+Math.floor(k/COLS)*cs,cs-1,cs-1)}}
      if(q.dead){g.fillStyle='rgba(13,12,16,.7)';g.fillRect(cx-2,cy+8,bw+4,bh+4);ag.txt(g,'K.O.',cx+bw/2,cy+10+bh/2,cs*2.4,RED)}
      ag.mono(g,(q.ln||0)+' lignes',cx+bw/2,cy+bh+22,9,'rgba(241,236,226,.55)')})}

  PP._blocs=function(){return S};
  PP.arcade({id:'blocs',
    setup:function(C){fresh(C);HS=null;if(C.mode==='online'){onlineSetup(C)}C.keysText('<kbd>←</kbd><kbd>→</kbd> ou <kbd>Q</kbd><kbd>D</kbd> déplacer · <kbd>↑</kbd> ou <kbd>Z</kbd> tourner · <kbd>↓</kbd> ou <kbd>S</kbd> descendre · <kbd>Espace</kbd> poser d\'un coup · <kbd>C</kbd> mettre en réserve');
      if(C.mode!=='online')C.over('Blocs',S.mode==='sprint'?'Fais 30 lignes le plus vite possible.':S.mode==='chrono'?'2 minutes pour marquer un maximum de points.':'Remplis des lignes entières pour les effacer. Ça accélère tous les 10 lignes. Plusieurs lignes d\'un coup et les enchaînements rapportent beaucoup plus.','Jouer')},
    start:function(C){fresh(C);spawn(C)},
    key:function(C,k,d){if(!d||!C.running||S.over)return;if(k==='ArrowUp'||k==='KeyW'||k==='KeyX')turn(1);else if(k==='KeyE'||k==='ControlLeft')turn(-1);else if(k==='Space')hard(C);else if(k==='KeyC'||k==='ShiftLeft')hold(C)},
    step:function(C,dt){if(S.on&&onlineStep(C,dt))return;if(S.over)return;var k=C.keys;S.time+=dt;
      S.fx=S.fx.filter(function(f){f.t-=dt;f.vy+=700*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;return f.t>0});
      if(S.mode==='chrono'){S.left-=dt;if(S.left<=0){S.left=0;end(C,true);return}}
      if(S.clr){S.clrT-=dt;if(S.clrT<=0){S.clr.forEach(function(r){S.g.splice(r,1);S.g.unshift(new Array(COLS).fill(0))});S.lines+=S.clr.length;S.clr=null;S.level=1+Math.floor(S.lines/10);if(S.mode==='sprint'&&S.lines>=30){end(C,true);return}if(S.on&&S.pend&&!garbage(C))return;spawn(C)}}
      else if(S.cur){
        var dir=((k.ArrowRight||k.KeyD)?1:0)-((k.ArrowLeft||k.KeyA)?1:0);
        if(dir!==S.dir){S.dir=dir;if(dir){if(move(dir))sfx.play('tick');S.das=.17}}else if(dir){S.das-=dt;while(S.das<=0){S.das+=.035;if(!move(dir))break}}
        var soft=k.ArrowDown||k.KeyS,iv=soft?Math.min(.04,speed()):speed();S.dropT+=dt;
        while(S.dropT>=iv&&S.cur){S.dropT-=iv;if(fits(S.cur.c,S.cur.x,S.cur.y+1)){S.cur.y++;if(soft)S.score++;S.lock=0}else{S.dropT=0;break}}
        if(S.cur&&!fits(S.cur.c,S.cur.x,S.cur.y+1)){S.lock+=dt;if(S.lock>.45||(soft&&S.lock>.12))place(C)}else if(S.cur)S.lock=0}
      if(S.on){C.hud('<span>Lignes <b>'+S.lines+'</b></span><span>Envoyées <b>'+S.sent+'</b></span><span>Vitesse <b>'+S.level+'</b></span>'+(S.pend?'<span style="color:#e2361b">À recevoir <b>'+S.pend+'</b></span>':''));return}
      C.hud('<span>Points <b>'+S.score+'</b></span><span>Lignes <b>'+S.lines+(S.mode==='sprint'?' / 30':'')+'</b></span><span>'+(S.mode==='chrono'?'Reste <b>'+Math.ceil(S.left)+' s</b>':S.mode==='sprint'?'Temps <b>'+S.time.toFixed(1)+' s</b>':'Niveau <b>'+S.level+'</b>')+'</span>')},
    draw:function(C){var g=C.g;if(!S)fresh(C);g.fillStyle='#17161a';g.fillRect(0,0,W,H);
      /* plateau */
      g.fillStyle='#0d0c10';ag.rr(g,GX-8,GY-8,COLS*CS+16,ROWS*CS+16,10);g.fill();g.strokeStyle='#3a3840';g.lineWidth=3;g.stroke();
      g.strokeStyle='rgba(241,236,226,.05)';g.lineWidth=1;g.beginPath();for(var c=1;c<COLS;c++){g.moveTo(GX+c*CS+.5,GY);g.lineTo(GX+c*CS+.5,GY+ROWS*CS)}for(var r=1;r<ROWS;r++){g.moveTo(GX,GY+r*CS+.5);g.lineTo(GX+COLS*CS,GY+r*CS+.5)}g.stroke();
      for(r=0;r<ROWS;r++)for(c=0;c<COLS;c++)if(S.g[r][c]){var fl=S.clr&&S.clr.indexOf(r)>=0;cell(g,GX+c*CS,GY+r*CS,fl?'#ffffff':S.g[r][c],fl?Math.max(0,S.clrT/.22):1)}
      if(S.cur&&!S.over){var gy=ghostY(),col=SH[S.cur.k].col;S.cur.c.forEach(function(p){var y=gy+p[1];if(y>=0){g.strokeStyle=col;g.globalAlpha=.45;g.lineWidth=2;g.strokeRect(GX+(S.cur.x+p[0])*CS+3,GY+y*CS+3,CS-6,CS-6);g.globalAlpha=1}});
        S.cur.c.forEach(function(p){var y=S.cur.y+p[1];if(y>=0)cell(g,GX+(S.cur.x+p[0])*CS,GY+y*CS,col)})}
      S.fx.forEach(function(f){g.globalAlpha=Math.min(1,f.t*2);g.fillStyle=f.col;g.fillRect(f.x-4,f.y-4,8,8)});g.globalAlpha=1;
      /* réserve à gauche, suivantes à droite */
      panel(g,205,20,130,110,'RÉSERVE (C)');g.globalAlpha=S.canHold?1:.35;mini(g,S.hold,270,82,22);g.globalAlpha=1;
      panel(g,625,20,130,290,'À VENIR');for(var i=0;i<3;i++)mini(g,S.q[i],690,82+i*84,i?18:22);
      panel(g,205,150,130,214,'SCORE');ag.txt(g,String(S.score),270,200,S.score>99999?26:34,CR);ag.mono(g,'LIGNES',270,240,11,'rgba(241,236,226,.6)');ag.txt(g,String(S.lines),270,268,28,YEL);ag.mono(g,S.mode==='chrono'?'TEMPS':S.mode==='sprint'?'CHRONO':'NIVEAU',270,306,11,'rgba(241,236,226,.6)');
      ag.txt(g,S.mode==='chrono'?String(Math.ceil(S.left)):S.mode==='sprint'?S.time.toFixed(0):String(S.level),270,334,28,S.mode==='chrono'&&S.left<15?RED:CR);
      if(S.combo>0){ag.mono(g,'ENCHAÎNEMENT x'+(S.combo+1),690,340,12,YEL)}
      if(S.on){if(S.pend){var ph=Math.min(ROWS,S.pend)*CS;g.fillStyle=RED;g.fillRect(GX-16,GY+ROWS*CS-ph,6,ph)}drawOpp(g);return}
      ag.mono(g,'RECORD',690,470,11,'rgba(241,236,226,.6)');var b=C.best(S.mode==='sprint'?'sprint':S.mode==='chrono'?'chrono':'pts');ag.txt(g,b?(S.mode==='sprint'?b+' s':String(b)):'—',690,498,24,CR)}
  });
})();

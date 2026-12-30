/* Pixel Pause — Blocs v2 : le jeu de blocs qui tombent, version complète.
   7 pièces de 4 carrés tirées par sacs de 7, rotation avec « coups de pied » contre les murs, réserve, 5 pièces à venir,
   pièce fantôme, T-spins, dos-à-dos, enchaînements, grille nette, niveaux de vitesse, animations de lignes.
   Modes : Marathon, Sprint (30 lignes), 2 minutes, et En ligne (les lignes effacées montent chez les autres). */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,W=960,H=540,COLS=10,ROWS=20,HID=2,TOT=ROWS+HID,CS=25,GX=355,GY=20,S,
    INK='#141210',CR='#f1ece2',PAPER='#ece5d8',CARD='#f8f4ec',RED='#e2361b',YEL='#f3c623',WELL='#211f1c',GREY='#8a8580',
    DAS=.15,ARR=.033,LOCK=.5,RESETS=15,CLR=.36;
  /* formes de départ (pièce posée à plat, pointe en haut) ; la rotation tourne la boîte n×n */
  var SH={I:{n:4,c:[[0,1],[1,1],[2,1],[3,1]],col:'#2fb7c9'},O:{n:2,c:[[0,0],[1,0],[0,1],[1,1]],col:'#f3c623'},T:{n:3,c:[[1,0],[0,1],[1,1],[2,1]],col:'#9a5bd6'},
    S:{n:3,c:[[1,0],[2,0],[0,1],[1,1]],col:'#3fae5a'},Z:{n:3,c:[[0,0],[1,0],[1,1],[2,1]],col:'#e2361b'},L:{n:3,c:[[2,0],[0,1],[1,1],[2,1]],col:'#f08a1c'},J:{n:3,c:[[0,0],[0,1],[1,1],[2,1]],col:'#3a6ad8'}};
  var KEYS7=['I','O','T','S','Z','L','J'];
  /* décalages essayés quand une rotation bute (x vers la droite, y vers le haut, comme dans les tables d'origine) */
  var KJ={'0>1':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'1>0':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'1>2':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'2>1':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
    '2>3':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'3>2':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'3>0':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'0>3':[[0,0],[1,0],[1,1],[0,-2],[1,-2]]};
  var KI={'0>1':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'1>0':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'1>2':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],'2>1':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
    '2>3':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'3>2':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'3>0':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'0>3':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]};
  var K180=[[0,0],[0,1],[1,0],[-1,0],[0,-1]];

  /* ---------- petits sons propres au jeu (respectent le bouton muet et le volume du site) ---------- */
  var AC=null,MG=null;
  function ac(){if(sfx.muted)return null;if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.connect(AC.destination)}catch(e){AC=null}}
    if(AC){MG.gain.value=.22*((PP.settings&&PP.settings.vol!=null?PP.settings.vol:80)/80);if(AC.state==='suspended')try{AC.resume()}catch(e){}}return AC}
  function tn(type,f0,f1,dur,vol,dl){var a=ac();if(!a)return;var t=a.currentTime+(dl||0),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(MG);o.start(t);o.stop(t+dur+.02)}
  var snd={
    move:function(){tn('square',520,520,.025,.07)},
    rot:function(){tn('square',760,980,.04,.08)},
    soft:function(){tn('triangle',300,300,.02,.05)},
    lock:function(){tn('triangle',180,90,.08,.35);tn('square',120,60,.05,.08)},
    hard:function(){tn('triangle',220,60,.12,.5);tn('sawtooth',90,45,.1,.15)},
    hold:function(){tn('sine',400,800,.08,.18);tn('sine',800,500,.08,.12,.06)},
    line:function(n,b2b){var base=[0,523,587,659,784][n]||523;for(var i=0;i<n+1;i++)tn('square',base*Math.pow(1.26,i),base*Math.pow(1.26,i),.09,.16,i*.055);if(b2b)tn('square',base*2,base*2.5,.18,.12,(n+1)*.055)},
    tspin:function(){tn('sawtooth',300,900,.16,.16);tn('square',900,1400,.12,.12,.1)},
    level:function(){[523,659,784,1046,1318].forEach(function(f,i){tn('square',f,f,.1,.15,i*.07)})},
    over:function(){[392,330,262,196].forEach(function(f,i){tn('triangle',f,f*.97,.28,.3,i*.16)})},
    warn:function(){tn('square',220,220,.06,.08)}
  };

  /* ---------- règles ---------- */
  function rnd(){return S&&S.rnd?S.rnd():Math.random()}
  function seeded(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function bag(){var a=KEYS7.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function take(){while(S.q.length<7)S.q=S.q.concat(bag());return S.q.shift()}
  function piece(k){var s=SH[k];return {k:k,n:s.n,r:0,c:s.c.map(function(p){return [p[0],p[1]]}),x:Math.floor((COLS-s.n)/2),y:HID-1}}
  function fits(c,x,y){for(var i=0;i<c.length;i++){var cx=x+c[i][0],cy=y+c[i][1];if(cx<0||cx>=COLS||cy>=TOT)return false;if(cy>=0&&S.g[cy][cx])return false}return true}
  function solid(x,y){return x<0||x>=COLS||y>=TOT||(y>=0&&!!S.g[y][x])}
  function rotC(c,n,dir){return c.map(function(p){return dir>0?[n-1-p[1],p[0]]:[p[1],n-1-p[0]]})}
  function speed(){var L=Math.min(S.level,20);return Math.max(1/120,Math.pow(.8-(L-1)*.007,L-1))}
  function fresh(C){S={mode:C.mode||'marathon',g:[],q:[],cur:null,hold:null,canHold:true,score:0,shown:0,lines:0,level:1,dropT:0,lock:0,resets:0,low:0,
      das:0,dir:0,last:0,clr:null,time:0,left:C.mode==='chrono'?120:0,over:false,goT:0,fx:[],trails:[],flash:[],labels:[],banner:null,bump:0,bv:0,off:null,offT:0,
      combo:-1,b2b:false,lastRot:false,lastKick:0,pieces:0,danger:false,dangT:0,
      on:C.mode==='online',pend:0,sent:0,ps:{},cd:0,stT:0,rd:0,wait:C.mode==='online'};
    for(var r=0;r<TOT;r++)S.g.push(new Array(COLS).fill(0))}
  function spawn(C,k,fromHold){S.cur=piece(k||take());S.lock=0;S.resets=0;S.dropT=0;S.lastRot=false;if(!fromHold)S.canHold=true;
    if(!fits(S.cur.c,S.cur.x,S.cur.y)){S.cur=null;end(C,false);return}
    if(fits(S.cur.c,S.cur.x,S.cur.y+1))S.cur.y++;S.low=S.cur.y}
  function move(dx,quiet){if(!S.cur||S.clr)return false;if(fits(S.cur.c,S.cur.x+dx,S.cur.y)){S.cur.x+=dx;S.lastRot=false;touch();if(!quiet)snd.move();return true}return false}
  function touch(){if(S.lock>0&&S.resets<RESETS){S.lock=0;S.resets++}}
  function turn(dir){if(!S.cur||S.clr||S.cur.k==='O')return;var cur=S.cur,to=(cur.r+(dir===2?2:dir>0?1:3))%4,c=dir===2?rotC(rotC(cur.c,cur.n,1),cur.n,1):rotC(cur.c,cur.n,dir),
      ks=dir===2?K180:(cur.k==='I'?KI:KJ)[cur.r+'>'+to];
    for(var i=0;i<ks.length;i++){var dx=ks[i][0],dy=-ks[i][1];if(fits(c,cur.x+dx,cur.y+dy)){cur.c=c;cur.x+=dx;cur.y+=dy;cur.r=to;S.lastRot=true;S.lastKick=i;touch();snd.rot();
      if(cur.y>S.low){S.low=cur.y;S.resets=0}return}}}
  function ghostY(){var y=S.cur.y;while(fits(S.cur.c,S.cur.x,y+1))y++;return y}
  /* T-spin : la dernière action est une rotation et 3 des 4 coins autour du centre du T sont pris */
  function tspin(){var p=S.cur;if(p.k!=='T'||!S.lastRot)return 0;var x=p.x,y=p.y,cn=[[0,0],[2,0],[2,2],[0,2]].map(function(q){return solid(x+q[0],y+q[1])}),n=cn.filter(Boolean).length;if(n<3)return 0;
    var front={0:[0,1],1:[1,2],2:[2,3],3:[3,0]}[p.r];return (cn[front[0]]&&cn[front[1]])||S.lastKick===4?2:1}
  function place(C){var cur=S.cur,ts=tspin(),allHid=true;
    cur.c.forEach(function(p){var y=cur.y+p[1],x=cur.x+p[0];if(y>=HID)allHid=false;if(y>=0){S.g[y][x]=SH[cur.k].col;S.flash.push({x:x,y:y,t:.18})}});
    S.cur=null;S.pieces++;
    if(allHid){end(C,false);return}
    var full=[];for(var r=0;r<TOT;r++)if(S.g[r].every(function(v){return v}))full.push(r);
    var n=full.length,lv=S.level,pts=0,name='',diff=false;
    if(ts===2){pts=[400,800,1200,1600][n];name='T-SPIN';diff=n>0}
    else if(ts===1){pts=[100,200,400,400][n];name='T-SPIN MINI';diff=n>0}
    else{pts=[0,100,300,500,800][n];diff=n===4}
    var b2b=diff&&S.b2b;if(b2b)pts=Math.floor(pts*1.5);
    if(n){S.combo++;if(!diff)S.b2b=false;else S.b2b=true}else S.combo=-1;
    pts=pts*lv+(S.combo>0?50*S.combo*lv:0);
    var pc=n&&S.g.every(function(row,i){return full.indexOf(i)>=0||row.every(function(v){return !v})});if(pc){pts+=[0,800,1200,1800,2000][n]*lv}
    S.score+=pts;
    var lines=['','SIMPLE','DOUBLE','TRIPLE','QUATRE LIGNES'][n];
    if(name||n){var main=name?(name+(n?' '+lines:'')):lines;label(main,ts?'#9a5bd6':n>=4?RED:INK,n>=4||ts===2?1.25:1);if(b2b)label('DOS À DOS',RED,.8);if(S.combo>0)label('COMBO '+S.combo,INK,.8);if(pts)label('+'+pts,'#6b665e',.7)}
    if(pc){C.pop('GRILLE NETTE !',YEL,'56px');C.shake(10)}else if(n>=4||(ts===2&&n)){C.pop(name?main0(name,lines):'QUATRE LIGNES !',n>=4?YEL:'#c9a8f0',n>=4?'58px':'46px');C.shake(n>=4?9:6)}
    if(ts)snd.tspin();
    if(S.on&&n)attack(C,n,ts===2,b2b,pc);
    if(n){S.clr={rows:full,t:0};snd.line(n,b2b);
      full.forEach(function(r2){for(var c=0;c<COLS;c++)for(var k=0;k<2;k++)S.fx.push({x:GX+c*CS+CS/2,y:GY+(r2-HID)*CS+CS/2,vx:(Math.random()-.5)*360,vy:-80-Math.random()*260,t:.5+Math.random()*.35,s:4+Math.random()*5,col:S.g[r2][c]})})}
    else{snd.lock();if(S.on&&S.pend&&!garbage(C))return;spawn(C)}}
  function main0(a,b){return a+' '+b+' !'}
  function label(t,col,sz){S.labels.unshift({t:t,col:col,sz:sz||1,a:0});if(S.labels.length>3)S.labels.length=3}
  function hard(C){if(!S.cur||S.clr)return;var gy=ghostY(),d=gy-S.cur.y,cur=S.cur;
    if(d>0){var xs={};cur.c.forEach(function(p){var x=cur.x+p[0],y=cur.y+p[1];if(xs[x]==null||y<xs[x])xs[x]=y});Object.keys(xs).forEach(function(x){S.trails.push({x:+x,y0:Math.max(HID,xs[x]),y1:gy+maxY(cur,+x),col:SH[cur.k].col,t:.22})});S.lastRot=false}
    S.score+=d*2;cur.y=gy;S.bv+=Math.min(9,3+d*.35);snd.hard();place(C)}
  function maxY(cur,x){var m=0;cur.c.forEach(function(p){if(cur.x+p[0]===x)m=Math.max(m,p[1])});return m}
  function hold(C){if(!S.cur||S.clr||!S.canHold)return;var k=S.cur.k,h=S.hold;S.hold=k;S.canHold=false;snd.hold();spawn(C,h||null,true)}
  function clearDone(C){var rows=S.clr.rows,n=rows.length;S.clr=null;
    var below=[];for(var r=0;r<TOT;r++)below[r]=rows.filter(function(x){return x>r}).length;
    var keep=[];for(r=0;r<TOT;r++)if(rows.indexOf(r)<0)keep.push(r);
    var ng=[],off=[];for(r=0;r<n;r++){ng.push(new Array(COLS).fill(0));off.push(0)}keep.forEach(function(o){ng.push(S.g[o]);off.push(-below[o]*CS)});
    S.g=ng;S.off=off;S.offT=1;S.lines+=n;
    var nl=S.on?S.level:Math.min(20,1+Math.floor(S.lines/10));if(nl>S.level){S.level=nl;S.banner={t:0,txt:'NIVEAU '+nl};snd.level()}
    if(S.mode==='sprint'&&S.lines>=30){end(C,true);return}
    if(S.on&&S.pend&&!garbage(C))return;spawn(C)}
  function end(C,won){if(S.over)return;S.over=true;S.goT=0;S.cur=null;C.stop();C.running=true;
    var lost=!won;if(lost){snd.over();C.shake(8)}
    if(S.on){sendSt(C);var left=alive().length,me0=S;setTimeout(function(){if(S!==me0||S.wait)return;C.over('Éliminé !','Ta grille est pleine. Tu as envoyé <b>'+S.sent+'</b> lignes aux autres.'+(left>1?'<br>Attends la fin de la manche : '+left+' joueurs encore en vie.':''),false);if(left>1&&PP.regarde)PP.regarde('blocs',function(){return S===me0&&!S.wait?alive():[]})},700);return}
    var t,msg,coin=Math.floor(S.lines/10);
    if(S.mode==='sprint'){if(won){var sec=Math.round(S.time*10)/10,nb=C.best('sprint',sec,true);sfx.play('win');C.win();t='30 lignes !';msg='Temps : <b>'+sec.toFixed(1)+' s</b> · '+S.pieces+' pièces posées'+(nb?'<br><b>Nouveau record !</b>':'<br>Record : '+C.best('sprint')+' s')}else{t='Perdu';msg='Tu avais fait <b>'+S.lines+'</b> lignes sur 30.'}}
    else{var key=S.mode==='chrono'?'chrono':'pts',nb2=C.best(key,S.score);if(nb2&&S.score)sfx.play('win');if(S.score>=5000)C.win();t=S.mode==='chrono'&&won?'Temps écoulé !':'Partie terminée';
      msg='<b>'+S.score.toLocaleString('fr-FR')+'</b> points · '+S.lines+' lignes · niveau '+S.level+(nb2&&S.score?'<br><b>Nouveau record !</b>':'<br>Record : '+(C.best(key)||0).toLocaleString('fr-FR'))}
    if(coin>0){try{if(PP.zg&&PP.zg.earn)PP.zg.earn(Math.min(coin,15),'lignes à Blocs',true)}catch(e){}msg+='<br>+'+Math.min(coin,15)+' zgegcoins'}
    var me=S;setTimeout(function(){if(S!==me)return;C.stop();C.over(t,msg,'Rejouer')},won?500:1100)}

  /* ---------- En ligne : chacun sa grille, les lignes effacées montent chez un adversaire ---------- */
  var PAL=KEYS7.map(function(k){return SH[k].col}).concat([GREY]),HS=null;
  function alive(){return Object.keys(S.ps).filter(function(id){return !S.ps[id].dead})}
  /* 2 lignes = 1 envoyée, 3 = 2, 4 = 4 ; T-spin = 2 par ligne ; dos-à-dos +1 ; enchaînements ; grille nette +4. On annule d'abord ce qu'on doit recevoir */
  function attack(C,n,ts,b2b,pc){var a=ts?2*n:[0,0,1,2,4][n];if(b2b)a++;a+=[0,0,1,1,2,2,3,3,4,4,4,5][Math.min(11,Math.max(0,S.combo))];if(pc){a+=4}
    var c=Math.min(a,S.pend);S.pend-=c;a-=c;if(c)label('BLOQUÉ '+c,'#3fae5a',.8);
    if(a>0){S.sent+=a;C.net.send({t:'bl-atk',rd:S.rd,n:a});label(a+' ENVOYÉE'+(a>1?'S':''),RED,.9)}}
  /* les lignes reçues montent par le bas, avec un seul trou (qui se décale parfois) */
  function garbage(C){var n=Math.min(S.pend,8),hole=Math.floor(Math.random()*COLS);S.pend-=n;
    for(var i=0;i<n;i++){if(S.g[0].some(function(v){return v})){end(C,false);return false}S.g.shift();var row=new Array(COLS).fill(GREY);row[hole]=0;S.g.push(row);if(Math.random()<.3)hole=Math.floor(Math.random()*COLS)}
    C.shake(5);S.bv-=4;sfx.play('hit');return true}
  function enc(){var g=S.g.slice(HID).map(function(r){return r.slice()});if(S.cur&&!S.over)S.cur.c.forEach(function(p){var y=S.cur.y+p[1]-HID;if(y>=0&&y<ROWS)g[y][S.cur.x+p[0]]=SH[S.cur.k].col});
    return g.map(function(r){return r.map(function(v){var i=PAL.indexOf(v);return v?String.fromCharCode(97+(i<0?7:i)):'.'}).join('')}).join('')}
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
      if(m.t==='bl-hit'&&m.rd===S.rd&&!S.over){S.pend=Math.min(20,S.pend+m.n);sfx.play('lose');label(String(m.by).slice(0,10).toUpperCase()+' +'+m.n,RED,.8)}
      if(m.t==='bl-end'&&m.rd===S.rd){S.over=true;S.wait=true;C.stop();var first=m.rank[0],win=first&&first.id===me;if(win){C.win();sfx.play('win')}
        var html=m.rank.map(function(r,i){var b=r.id===me;return (i?'':'🏆 ')+(i+1)+'. '+(b?'<b>':'')+PP.esc(r.n)+(b?'</b>':'')+' · '+r.ln+' lignes · '+r.se+' envoyées'}).join('<br>');
        C.over(win?'Tu gagnes !':(first?PP.esc(first.n)+' gagne':'Manche finie'),html,'Rejouer',again)}});
    function again(){if(C.net.isHost)launch(C);else{C.net.send({t:'bl-again'});PP.$('blocs-msg').innerHTML+='<br><i>Nouvelle manche demandée…</i>'}}
    C.over('Blocs · en ligne','Chacun joue sur sa grille avec les mêmes pièces. Efface 2 lignes ou plus d\'un coup pour en <b>envoyer</b> chez un adversaire : elles montent par le bas de sa grille.<br>Le dernier encore en vie gagne. Tout le monde peut lancer la manche.','Lancer',again)}
  function onlineStep(C,dt){hostTick(C,dt);if(!S.rd)return false;S.stT+=dt;if(S.stT>.25)sendSt(C);
    if(S.cd>0){S.cd-=dt;var n=Math.ceil(S.cd);if(n!==S.cdN){S.cdN=n;if(n>0){C.pop(String(n),null,'110px');sfx.play('tick')}else{C.pop('GO !','#e2361b','110px');sfx.play('go');spawn(C)}}return true}
    /* la vitesse monte aussi avec le temps, pour qu'une manche finisse toujours */
    var nl=Math.min(15,1+Math.floor(S.time/30));if(nl>S.level){S.level=nl;S.banner={t:0,txt:'VITESSE '+nl}}return false}

  /* ---------- dessin ---------- */
  var BG=null;
  function paper(){if(BG)return BG;BG=document.createElement('canvas');BG.width=W;BG.height=H;var g=BG.getContext('2d');g.fillStyle=PAPER;g.fillRect(0,0,W,H);
    g.fillStyle='rgba(20,18,16,.07)';for(var y=10;y<H;y+=20)for(var x=10;x<W;x+=20)g.fillRect(x,y,2,2);return BG}
  function cell(g,x,y,s,col,a){g.globalAlpha=a==null?1:a;var b=Math.max(2,Math.round(s*.13));g.fillStyle=col;g.fillRect(x+1,y+1,s-2,s-2);
    g.fillStyle='rgba(255,255,255,.34)';g.fillRect(x+1,y+1,s-2,b);g.fillRect(x+1,y+1,b,s-2);
    g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+1,y+s-1-b,s-2,b);g.fillRect(x+s-1-b,y+1+b,b,s-2-b);
    g.fillStyle='rgba(255,255,255,.14)';g.fillRect(x+b+2,y+b+2,Math.max(2,s*.22),Math.max(2,s*.22));g.globalAlpha=1}
  function mini(g,k,cx,cy,sc,a){if(!k)return;var s=SH[k],mnx=9,mxx=-9,mny=9,mxy=-9;s.c.forEach(function(p){mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mny=Math.min(mny,p[1]);mxy=Math.max(mxy,p[1])});var w=(mxx-mnx+1)*sc,h=(mxy-mny+1)*sc;
    s.c.forEach(function(p){var x=cx-w/2+(p[0]-mnx)*sc,y=cy-h/2+(p[1]-mny)*sc;g.globalAlpha=a==null?1:a;g.fillStyle=INK;g.fillRect(x-1,y-1,sc+2,sc+2);cell(g,x,y,sc,s.col,a)});g.globalAlpha=1}
  function card(g,x,y,w,h,t){g.fillStyle=INK;g.fillRect(x+5,y+5,w,h);g.fillStyle=CARD;g.fillRect(x,y,w,h);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(x+1.5,y+1.5,w-3,h-3);
    if(t){g.font='700 11px "IBM Plex Mono", monospace';var tw=g.measureText(t).width+14;g.fillStyle=INK;g.fillRect(x,y,tw,20);ag.mono(g,t,x+7,y+10.5,11,CR,'left')}}
  function lbl(g,t,x,y){ag.mono(g,t,x,y,10,'#6b665e','left')}
  function fmtT(s){s=Math.max(0,s);var m=Math.floor(s/60),r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(1)}
  function ease(t){return 1-Math.pow(1-t,3)}

  function drawBoard(g,C,dt){var bx=GX,by=GY,bw=COLS*CS,bh=ROWS*CS,dang=S.danger&&!S.over;
    /* cadre : ombre rouge franche, bord d'encre */
    g.fillStyle=dang&&Math.sin(S.time*10)>0?'#b02812':RED;g.fillRect(bx-6+9,by-6+9,bw+12,bh+12);
    g.fillStyle=INK;g.fillRect(bx-6,by-6,bw+12,bh+12);g.fillStyle=WELL;g.fillRect(bx,by,bw,bh);
    g.fillStyle='rgba(241,236,226,.07)';for(var c=1;c<COLS;c++)for(var r=1;r<ROWS;r++)g.fillRect(bx+c*CS-1,by+r*CS-1,2,2);
    if(dang){g.fillStyle='rgba(226,54,27,'+(.12+.08*Math.sin(S.time*8))+')';g.fillRect(bx,by,bw,CS*4)}
    g.save();g.beginPath();g.rect(bx,by,bw,bh);g.clip();
    /* traînées de la chute directe */
    S.trails.forEach(function(t){var a=t.t/.22;g.globalAlpha=.35*a;g.fillStyle=t.col;var y0=by+(t.y0-HID)*CS,y1=by+(t.y1-HID+1)*CS;g.fillRect(bx+t.x*CS+4,y0,CS-8,y1-y0);g.globalAlpha=1});
    /* grille posée */
    var ofk=S.off&&S.offT>0?ease(1-S.offT):1;
    for(r=HID;r<TOT;r++){var row=S.g[r],cl=S.clr&&S.clr.rows.indexOf(r)>=0,oy=S.off&&S.offT>0?S.off[r]*(1-ofk):0;
      for(c=0;c<COLS;c++){var v=row[c];if(!v)continue;var x=bx+c*CS,y=by+(r-HID)*CS+oy;
        if(S.over&&S.goT>0){var k=Math.min(1,S.goT*2.2-(TOT-1-r)*.045);if(k>0){cell(g,x,y,CS,GREY);g.fillStyle='rgba(33,31,28,'+(k*.35)+')';g.fillRect(x,y,CS,CS);if(k<1)cell(g,x,y,CS,v,1-k);continue}}
        if(cl){var p=S.clr.t/CLR;if(p<.3){cell(g,x,y,CS,v);g.fillStyle='rgba(255,255,255,'+(.4+p*2)+')';g.fillRect(x+1,y+1,CS-2,CS-2)}
          else{var q=(p-.3)/.7,d=Math.abs(c-4.5)/5,sk=Math.max(0,Math.min(1,q*1.8-d*.8)),s=CS*(1-sk);if(s>1){g.fillStyle='#fffdf6';g.fillRect(x+(CS-s)/2,y+(CS-s)/2,s,s)}}}
        else cell(g,x,y,CS,v)}}
    /* éclair blanc sur les carrés qui viennent d'être posés */
    S.flash.forEach(function(f){if(f.y<HID)return;g.fillStyle='rgba(255,253,246,'+(f.t/.18*.7)+')';g.fillRect(bx+f.x*CS+1,by+(f.y-HID)*CS+1,CS-2,CS-2)});
    if(S.clr){var p2=S.clr.t/CLR;S.clr.rows.forEach(function(r){var y=by+(r-HID)*CS+CS/2,w=bw*Math.min(1,p2*2.2);g.fillStyle='rgba(255,253,246,'+(1-p2)+')';g.fillRect(bx+bw/2-w/2,y-2,w,4)})}
    /* fantôme + pièce */
    if(S.cur&&!S.over){var cur=S.cur,col=SH[cur.k].col,gy=ghostY();
      if(gy!==cur.y)cur.c.forEach(function(p){var y=gy+p[1];if(y<HID)return;var x=bx+(cur.x+p[0])*CS,yy=by+(y-HID)*CS;g.globalAlpha=.16;g.fillStyle=col;g.fillRect(x+1,yy+1,CS-2,CS-2);g.globalAlpha=.75;g.strokeStyle=col;g.lineWidth=2;g.strokeRect(x+3,yy+3,CS-6,CS-6);g.globalAlpha=1});
      var lk=!fits(cur.c,cur.x,cur.y+1)?Math.min(1,S.lock/LOCK):0;
      cur.c.forEach(function(p){var y=cur.y+p[1];if(y<HID)return;var x=bx+(cur.x+p[0])*CS,yy=by+(y-HID)*CS;cell(g,x,yy,CS,col);if(lk){g.fillStyle='rgba(20,18,16,'+(lk*.28)+')';g.fillRect(x+1,yy+1,CS-2,CS-2)}})}
    g.restore();
    /* annonce de niveau sur la grille */
    if(S.banner){var bt=S.banner.t,ba=bt<.15?bt/.15:bt>1.1?Math.max(0,1-(bt-1.1)/.3):1,bwid=bw*ease(Math.min(1,bt/.2));g.globalAlpha=ba;g.fillStyle=INK;g.fillRect(bx+bw/2-bwid/2,by+bh*.38,bwid,54);g.fillStyle=YEL;g.fillRect(bx+bw/2-bwid/2,by+bh*.38+50,bwid,4);
      ag.txt(g,S.banner.txt,bx+bw/2,by+bh*.38+27,30,CR);g.globalAlpha=1}
    /* barre des lignes à recevoir (en ligne) */
    if(S.on&&S.pend){var ph=Math.min(ROWS,S.pend)*CS;g.fillStyle=INK;g.fillRect(bx-17,by-1,9,bh+2);g.fillStyle=Math.sin(S.time*12)>0?RED:'#ff6a4a';g.fillRect(bx-15,by+bh-ph,5,ph)}
    /* morceaux qui volent */
    S.fx.forEach(function(f){g.globalAlpha=Math.min(1,f.t*2.5);g.fillStyle=INK;g.fillRect(f.x-f.s/2-1,f.y-f.s/2-1,f.s+2,f.s+2);g.fillStyle=f.col;g.fillRect(f.x-f.s/2,f.y-f.s/2,f.s,f.s)});g.globalAlpha=1}

  function drawSide(g,C){var on=S.on;
    /* réserve */
    card(g,180,20,150,104,'RÉSERVE');mini(g,S.hold,255,78,22,S.canHold?1:.3);
    /* annonces (T-SPIN, DOUBLE, COMBO…) */
    var y=152;S.labels.forEach(function(l,i){var a=Math.min(1,l.a*6),fade=l.a>1.6?Math.max(0,1-(l.a-1.6)/.5):1,dx=(1-ease(Math.min(1,l.a*5)))*-30,sz=Math.round((i?18:26)*l.sz);
      g.globalAlpha=a*fade*(i?.75:1);ag.txt(g,l.t,330+dx,y,sz,l.col,'right');g.globalAlpha=1;y+=sz+8});
    /* score et compteurs */
    var sy=250;card(g,180,sy,150,270,on?'MANCHE':'SCORE');
    if(on){lbl(g,'LIGNES',194,sy+38);ag.txt(g,String(S.lines),194,sy+66,32,INK,'left');lbl(g,'ENVOYÉES',194,sy+102);ag.txt(g,String(S.sent),194,sy+130,32,RED,'left');
      lbl(g,'VITESSE',194,sy+166);ag.txt(g,String(S.level),194,sy+194,32,INK,'left');lbl(g,'TEMPS',194,sy+230);ag.txt(g,fmtT(S.time),194,sy+252,22,INK,'left');return}
    var sc=Math.round(S.shown);ag.txt(g,sc.toLocaleString('fr-FR'),316,sy+52,sc>999999?24:sc>99999?28:34,INK,'right');
    g.fillStyle=INK;g.fillRect(194,sy+78,122,2);
    if(S.mode==='sprint'){lbl(g,'LIGNES',194,sy+98);ag.txt(g,S.lines+' / 30',194,sy+124,28,INK,'left');lbl(g,'CHRONO',194,sy+158);ag.txt(g,fmtT(S.time),194,sy+184,28,INK,'left')}
    else if(S.mode==='chrono'){lbl(g,'LIGNES',194,sy+98);ag.txt(g,String(S.lines),194,sy+124,28,INK,'left');lbl(g,'RESTE',194,sy+158);ag.txt(g,fmtT(S.left),194,sy+184,28,S.left<15?RED:INK,'left')}
    else{lbl(g,'LIGNES',194,sy+98);ag.txt(g,String(S.lines),194,sy+124,28,INK,'left');lbl(g,'TEMPS',194,sy+158);ag.txt(g,fmtT(S.time),194,sy+184,28,INK,'left')}
    /* niveau et progression vers le suivant */
    lbl(g,'NIVEAU',194,sy+218);ag.txt(g,String(S.level),316,sy+218,22,RED,'right');var pr=S.mode==='sprint'?Math.min(1,S.lines/30):(S.lines%10)/10;
    g.fillStyle=INK;g.fillRect(194,sy+236,122,12);g.fillStyle=YEL;g.fillRect(196,sy+238,118*pr,8)}

  function drawNext(g,C){card(g,630,20,120,S.on?250:330,'SUIVANTES');var n=S.on?3:5;
    for(var i=0;i<n;i++){var k=S.q[i];if(!k)continue;var cy=i?92+i*56:72;if(i===1)g.fillStyle=INK,g.fillRect(650,108,80,2);mini(g,k,690,cy+(i?14:0),i?15:21)}
    if(S.on){drawOpp(g);return}
    card(g,630,372,120,148,'RECORD');var key=S.mode==='sprint'?'sprint':S.mode==='chrono'?'chrono':'pts',b=C.best(key);
    ag.txt(g,b?(S.mode==='sprint'?b+' s':Number(b).toLocaleString('fr-FR')):'—',690,420,b&&String(b).length>6?22:26,INK);
    lbl(g,'POSÉES',644,462);ag.txt(g,String(S.pieces),736,462,18,INK,'right');
    lbl(g,'PAR SEC.',644,490);ag.txt(g,S.time>1?(S.pieces/S.time).toFixed(2):'0.00',736,490,18,INK,'right')}

  function drawOpp(g){var me=PP.net.me.id,ids=Object.keys(S.ps).filter(function(id){return id!==me});if(!ids.length){ag.mono(g,'En attente des autres…',860,270,12,INK);return}
    var n=ids.length,cs=n<=1?11:n<=4?8:5,cols=n<=1?1:n<=4?2:3,bw=COLS*cs,bh=ROWS*cs,x0=770,y0=26,gx=(185-cols*bw)/(cols+1);
    ids.forEach(function(id,i){var q=S.ps[id],cx=x0+gx+(i%cols)*(bw+gx),cy=y0+Math.floor(i/cols)*(bh+34);
      ag.mono(g,String(q.n).slice(0,cs>6?12:7),cx+bw/2,cy,10,q.dead?'rgba(20,18,16,.35)':INK);
      g.fillStyle=INK;g.fillRect(cx-3,cy+7,bw+6,bh+6);g.fillStyle=WELL;g.fillRect(cx-1,cy+9,bw+2,bh+2);
      var s=q.g||'';for(var k=0;k<s.length;k++){var ch=s.charCodeAt(k)-97;if(ch>=0&&ch<PAL.length){g.fillStyle=PAL[ch];g.fillRect(cx+(k%COLS)*cs,cy+10+Math.floor(k/COLS)*cs,cs-1,cs-1)}}
      if(q.dead){g.fillStyle='rgba(33,31,28,.75)';g.fillRect(cx-1,cy+9,bw+2,bh+2);ag.txt(g,'K.O.',cx+bw/2,cy+10+bh/2,cs*2.4,RED)}
      ag.mono(g,(q.ln||0)+' lignes',cx+bw/2,cy+bh+22,9,'#6b665e')})}

  /* ---------- tactile : glisser pour bouger, toucher pour tourner, glisser vite vers le bas pour poser ---------- */
  function touchSetup(C){var cv=C.cv;if(cv._blT)return;cv._blT=1;cv.style.touchAction='none';var st=null;
    function pos(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H,t:performance.now()}}
    cv.addEventListener('pointerdown',function(e){if(PP.cur()!=='blocs'||e.pointerType==='mouse'||!S||!S.cur)return;var p=pos(e);st={x0:p.x,y0:p.y,x:p.x,y:p.y,t:p.t,moved:false,soft:0};e.preventDefault()});
    cv.addEventListener('pointermove',function(e){if(!st||!S||!S.cur||!C.running)return;var p=pos(e),dx=p.x-st.x;
      while(Math.abs(dx)>=CS*.9){var d=dx>0?1:-1;move(d);st.x+=d*CS*.9;dx=p.x-st.x;st.moved=true}
      var dy=p.y-st.y;if(dy>CS*.9){st.y=p.y;st.moved=true;if(fits(S.cur.c,S.cur.x,S.cur.y+1)){S.cur.y++;S.score++;S.lastRot=false}}});
    cv.addEventListener('pointerup',function(e){if(!st||!S||!C.running){st=null;return}var p=pos(e),dt=p.t-st.t,dy=p.y-st.y0,dx=p.x-st.x0;
      if(dy>60&&dt<260&&Math.abs(dy)>Math.abs(dx)*1.4)hard(C);else if(dy<-50&&dt<300)hold(C);else if(!st.moved&&dt<300)turn(p.x<GX+COLS*CS/2-60?-1:1);st=null});
    cv.addEventListener('pointercancel',function(){st=null})}

  PP._blocs=function(){return S};
  PP.arcade({id:'blocs',
    setup:function(C){fresh(C);HS=null;touchSetup(C);if(C.mode==='online'){onlineSetup(C)}
      C.keysText('<kbd>←</kbd><kbd>→</kbd> ou <kbd>Q</kbd><kbd>D</kbd> déplacer · <kbd>↑</kbd> ou <kbd>Z</kbd> tourner · <kbd>Ctrl</kbd> ou <kbd>E</kbd> tourner dans l\'autre sens · <kbd>R</kbd> demi-tour · <kbd>↓</kbd> ou <kbd>S</kbd> descendre · <kbd>Espace</kbd> poser d\'un coup · <kbd>C</kbd> ou <kbd>Maj</kbd> réserve · au doigt : glisser, toucher pour tourner, glisser vite vers le bas pour poser');
      if(C.mode!=='online')C.over('Blocs',S.mode==='sprint'?'Fais 30 lignes le plus vite possible.':S.mode==='chrono'?'2 minutes pour marquer un maximum de points.':'Remplis des lignes entières pour les effacer. Ça accélère tous les 10 lignes.<br>Plusieurs lignes d\'un coup, les T-spins (tourner le T pour le glisser dans un trou) et les enchaînements rapportent beaucoup plus. 1 zgegcoin toutes les 10 lignes.','Jouer')},
    start:function(C){fresh(C);spawn(C)},
    key:function(C,k,d){if(!S)return;
      var hz=k==='ArrowLeft'||k==='KeyA'?-1:k==='ArrowRight'||k==='KeyD'?1:0;if(hz&&d)S.last=hz;
      if(!d||!C.running||S.over||!S.cur&&!S.clr)return;
      if(hz){S.dir=hz;S.das=DAS;move(hz)}
      else if(k==='ArrowUp'||k==='KeyW'||k==='KeyX')turn(1);
      else if(k==='ControlLeft'||k==='ControlRight'||k==='KeyE')turn(-1);
      else if(k==='KeyR')turn(2);
      else if(k==='Space')hard(C);
      else if(k==='KeyC'||k==='ShiftLeft'||k==='ShiftRight')hold(C)},
    step:function(C,dt){if(!S)return;
      /* effets, même après la fin */
      S.fx=S.fx.filter(function(f){f.t-=dt;f.vy+=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;return f.t>0});
      S.trails=S.trails.filter(function(t){t.t-=dt;return t.t>0});S.flash=S.flash.filter(function(f){f.t-=dt;return f.t>0});
      S.labels.forEach(function(l){l.a+=dt});S.labels=S.labels.filter(function(l){return l.a<2.1});
      if(S.banner){S.banner.t+=dt;if(S.banner.t>1.4)S.banner=null}
      S.bv+=(-S.bump*260-S.bv*16)*dt;S.bump+=S.bv*dt;if(S.offT>0)S.offT=Math.max(0,S.offT-dt/.13);
      S.shown+=(S.score-S.shown)*Math.min(1,dt*10);if(Math.abs(S.score-S.shown)<1)S.shown=S.score;
      if(S.over){S.goT+=dt;if(S.on&&!S.wait){hostTick(C,dt);S.stT+=dt;if(S.stT>.5)sendSt(C)}return}
      if(S.on&&onlineStep(C,dt))return;if(S.on&&S.wait)return;
      var k=C.keys;S.time+=dt;
      if(S.mode==='chrono'){S.left-=dt;if(S.left<=0){S.left=0;end(C,true);return}}
      var top=false;for(var r=HID;r<HID+5;r++)if(S.g[r].some(function(v){return v}))top=true;if(top&&!S.danger)snd.warn();S.danger=top;
      if(S.clr){S.clr.t+=dt;if(S.clr.t>=CLR)clearDone(C);return}
      if(!S.cur)return;
      /* déplacement tenu : attente puis répétition rapide ; la dernière flèche pressée gagne */
      var L=k.ArrowLeft||k.KeyA,R=k.ArrowRight||k.KeyD,dir=L&&R?S.last:L?-1:R?1:0;
      if(dir!==S.dir){S.dir=dir;if(dir){move(dir);S.das=DAS}}
      else if(dir){S.das-=dt;if(S.das<=0){var n=0;while(S.das<=0&&n<COLS){S.das+=ARR;if(!move(dir,true))break;n++}if(n)snd.move()}}
      var soft=k.ArrowDown||k.KeyS,g0=speed(),iv=soft?Math.min(g0/20,.03):g0;S.dropT+=dt;
      while(S.dropT>=iv&&S.cur){S.dropT-=iv;if(fits(S.cur.c,S.cur.x,S.cur.y+1)){S.cur.y++;S.lastRot=false;if(soft){S.score++;if(Math.random()<.5)snd.soft()}if(S.cur.y>S.low){S.low=S.cur.y;S.resets=0;S.lock=0}}else{S.dropT=0;break}}
      if(S.cur&&!fits(S.cur.c,S.cur.x,S.cur.y+1)){S.lock+=dt;if(S.lock>=LOCK||S.resets>=RESETS&&S.lock>.05){S.bv+=2;place(C)}}else if(S.cur)S.lock=0},
    draw:function(C,dt){var g=C.g;if(!S)fresh(C);g.drawImage(paper(),0,0,W,H);
      g.save();g.translate(0,S.bump);drawBoard(g,C,dt);g.restore();
      drawSide(g,C);drawNext(g,C);
      C.hud(S.on?'<span>Lignes <b>'+S.lines+'</b></span><span>Envoyées <b>'+S.sent+'</b></span>'+(S.pend?'<span style="color:#e2361b">À recevoir <b>'+S.pend+'</b></span>':''):
        '<span>Points <b>'+S.score.toLocaleString('fr-FR')+'</b></span><span>Lignes <b>'+S.lines+(S.mode==='sprint'?' / 30':'')+'</b></span><span>Niveau <b>'+S.level+'</b></span>')}
  });
})();

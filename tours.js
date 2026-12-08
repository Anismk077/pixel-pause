/* Pixel Pause — Guerre des Tours : duel de cartes en temps réel, jeu original.
   v2 (décembre 2026) : écran d'accueil en paysage, 5 modes (1 contre 1, 2 contre 2 avec un allié, Touchdown,
   Triple énergie, Mort subite), 3 decks à composer, raretés (commune, rare, épique, légendaire) et 4 légendaires
   avec leur animation d'arrivée. Jouable à la souris, au doigt (glisser une carte sur le terrain), au clavier et à la manette. */
(function(){
  'use strict';
  var sfx=PP.sfx,ag=PP.ag,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3a8cff',PUR='#b072e0',GOLD='#ffd23f',W=960,H=540;
  var RX=480,LANES=[140,340],TOPY=46,BOTY=434,EZ=[66,894];
  var RAR={c:{n:'Commune',col:'#9aa3ad'},r:{n:'Rare',col:'#ff8a1e'},e:{n:'Épique',col:'#b072e0'},l:{n:'Légendaire',col:GOLD}};
  var CARDS={
    pix:{n:'Pixels',c:2,cnt:3,hp:70,dmg:22,cd:.7,sp:78,r:9,rng:6,rar:'c',d:'3 petits rapides'},
    cos:{n:'Costaud',c:4,cnt:1,hp:640,dmg:70,cd:1.1,sp:42,r:16,rng:8,rar:'r',d:'Encaisse les coups'},
    tir:{n:'Tireuse',c:3,cnt:1,hp:150,dmg:48,cd:1,sp:50,r:11,rng:120,rar:'c',d:'Tire de loin, touche les volants'},
    bel:{n:'Bélier',c:4,cnt:1,hp:330,dmg:150,cd:1.4,sp:88,r:13,rng:8,bld:1,rar:'r',d:'Fonce sur les tours'},
    mag:{n:'Mage',c:4,cnt:1,hp:190,dmg:62,cd:1.4,sp:46,r:12,rng:105,spl:42,rar:'e',d:'Dégâts de zone'},
    col:{n:'Colosse',c:5,cnt:1,hp:1500,dmg:95,cd:1.5,sp:30,r:20,rng:10,bld:1,rar:'e',d:'Énorme, vise les tours'},
    met:{n:'Météore',c:3,spell:1,dmg:210,spl:62,rar:'r',d:'Explose où tu veux'},
    can:{n:'Canon',c:3,cnt:1,hp:420,dmg:55,cd:.9,sp:0,r:15,rng:140,life:28,build:1,rar:'c',d:'Défense fixe, 28 s'},
    frm:{n:'Fourmis',c:3,cnt:6,hp:30,dmg:13,cd:.6,sp:84,r:6,rng:5,rar:'c',d:'6 minuscules, très rapides'},
    lan:{n:'Lancier',c:3,cnt:1,hp:320,dmg:64,cd:1,sp:54,r:12,rng:30,rar:'c',d:'Frappe d\'un peu plus loin'},
    gue:{n:'Guetteur',c:4,cnt:1,hp:120,dmg:118,cd:2,sp:40,r:11,rng:190,rar:'e',d:'Tire de très loin, fragile'},
    soi:{n:'Soigneuse',c:4,cnt:1,hp:230,dmg:18,cd:1.2,sp:46,r:12,rng:90,heal:42,rar:'r',d:'Soigne les alliés autour'},
    bom:{n:'Bombe roulante',c:3,cnt:1,hp:150,dmg:230,cd:1,sp:96,r:11,rng:4,spl:58,boom:1,rar:'r',d:'Fonce et explose'},
    mur:{n:'Barricade',c:2,cnt:1,hp:900,dmg:0,cd:9,sp:0,r:17,rng:0,life:30,build:1,rar:'c',d:'Bloque le passage, 30 s'},
    gel:{n:'Gel',c:3,spell:1,dmg:0,spl:80,fz:3.5,rar:'e',d:'Fige les ennemis 3,5 s'},
    ecl:{n:'Éclair',c:5,spell:1,dmg:300,spl:95,bolt:3,rar:'e',d:'Frappe les 3 plus costauds'},
    /* v2 : les légendaires */
    dra:{n:'Dragonne',c:5,cnt:1,hp:860,dmg:76,cd:1.4,sp:52,r:16,rng:70,spl:38,fly:1,rar:'l',d:'Vole au-dessus de la rivière, souffle du feu en zone. Seuls les tireurs, les tours et les sorts la touchent'},
    spe:{n:'Spectre',c:3,cnt:1,hp:300,dmg:150,cd:1.1,sp:66,r:12,rng:8,ghost:1,rar:'l',d:'Invisible : ni les tours ni les troupes ne le voient, sauf juste après un coup'},
    rei:{n:'Reine des orages',c:5,cnt:1,hp:620,dmg:74,cd:1.3,sp:44,r:14,rng:125,chain:3,rar:'l',d:'Son éclair rebondit sur 3 ennemis'},
    nec:{n:'Nécromancienne',c:5,cnt:1,hp:560,dmg:44,cd:1.2,sp:42,r:14,rng:105,summon:1,rar:'l',d:'Relève 3 osselets toutes les 7 s'},
    osl:{n:'Osselet',token:1,c:0,cnt:1,hp:70,dmg:34,cd:1,sp:82,r:8,rng:5,rar:'c',d:''}
  };
  var ALL=Object.keys(CARDS).filter(function(k){return !CARDS[k].token}),EMO=['Bien joué !','Haha !','Aïe…','GG'];
  var MODES={
    v1:{n:'1 contre 1',s:'1v1',d:'Le duel classique : 3 minutes, énergie ×2 à la dernière minute, puis prolongation.'},
    v2:{n:'2 contre 2',s:'2v2',d:'Toi et un allié contre deux adversaires. Les tours sont partagées, chacun a ses cartes.'},
    td:{n:'Touchdown',s:'TD',d:'Pas de tours : amène une troupe dans l\'en-but adverse. 3 touchdowns pour gagner.'},
    x3:{n:'Triple énergie',s:'×3',d:'L\'énergie remonte 3 fois plus vite. Ça va très vite.'},
    ms:{n:'Mort subite',s:'MS',d:'La première tour détruite gagne la partie.'}
  };
  var ARENAS=[{n:'Prairie',t:0,g:'#5aa34a',p:'rgba(232,214,160,.5)',w:'#3a8cd8'},{n:'Forge',t:300,g:'#7d8a4a',p:'rgba(214,170,120,.55)',w:'#d8642a'},{n:'Glacier',t:700,g:'#8fb7c4',p:'rgba(240,248,255,.6)',w:'#2a6fb8'},{n:'Volcan',t:1200,g:'#6a4a3a',p:'rgba(255,170,90,.4)',w:'#ff5a1e'},{n:'Ciel',t:2000,g:'#7a9ad8',p:'rgba(255,255,255,.55)',w:'#ffd23f'}];
  function trophies(){return PP.store('ag-tours-tro')||0}
  function arenaOf(t){var a=0;ARENAS.forEach(function(x,i){if(t>=x.t)a=i});return a}

  /* ---------- decks : 3 emplacements de 8 cartes ---------- */
  function defDecks(){var old=null;try{old=JSON.parse(localStorage.getItem('pp-tours-deck'))}catch(e){}
    var d0=old&&old.length>=7&&old.every(function(k){return !!CARDS[k]})?old.slice(0,8):['pix','cos','tir','bel','mag','met','can','spe'];
    return {cur:0,d:[d0,['frm','lan','gue','soi','bom','mur','gel','dra'],['col','rei','nec','cos','tir','pix','met','ecl']]}}
  function decks(){var D=null;try{D=JSON.parse(localStorage.getItem('pp-tours-decks'))}catch(e){}if(!D||!Array.isArray(D.d)||D.d.length!==3)D=defDecks();
    D.d=D.d.map(function(d,i){d=(Array.isArray(d)?d:[]).filter(function(k){return ALL.indexOf(k)>=0});d=d.filter(function(k,j){return d.indexOf(k)===j}).slice(0,8);ALL.forEach(function(k){if(d.length<8&&d.indexOf(k)<0)d.push(k)});return d});
    D.cur=Math.max(0,Math.min(2,D.cur|0));return D}
  function saveDecks(D){try{localStorage.setItem('pp-tours-decks',JSON.stringify(D))}catch(e){}}
  function myDeck(){var D=decks();return D.d[D.cur].slice()}
  function avgCost(d){return d.reduce(function(s,k){return s+CARDS[k].c},0)/d.length}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function aiDeck(){for(var i=0;i<40;i++){var d=shuffle(ALL.slice()).slice(0,8),tr=d.filter(function(k){return CARDS[k].sp>0}).length,lg=d.filter(function(k){return CARDS[k].rar==='l'}).length;if(tr>=4&&lg<=2)return d}return ALL.slice(0,8)}
  var VAR=PP.store('ag-tours-var')||'v1';if(!MODES[VAR])VAR='v1';

  /* ---------- état de la partie ---------- */
  var PT=[0,1,0,1],S,LV={easy:{think:2.6,thr:9,dumb:.4},mid:{think:1.6,thr:7,dumb:.12},hard:{think:1.05,thr:6,dumb:0}};
  function mkTower(team,king,x,y,K){var hp=(king?2400:1300)*K;return {tw:1,team:team,king:king,x:x,y:y,r:king?30:24,hp:hp,max:hp,rng:king?165:150,dmg:king?62:50,cd:0,alive:true,awake:!king,lane:y<240?0:1,c:{}}}
  var RDECK=null,LOC=null;
  function me(){return LOC?1:0}
  function fresh(C){var duel=C.mode==='duel',md=VAR;if(duel&&md==='v2')md='v1';var n=md==='v2'?4:2,K=n===4?1.3:1;
    var dk=[shuffle(myDeck()),shuffle(duel&&RDECK?RDECK.slice():aiDeck()),shuffle(aiDeck()),shuffle(aiDeck())].slice(0,n);
    S={md:md,np:n,t:180,over:false,sd:md==='ms',u:[],fx:[],tw:md==='td'?[]:[mkTower(0,0,190,140,K),mkTower(0,0,190,340,K),mkTower(0,1,105,240,K),mkTower(1,0,770,140,K),mkTower(1,0,770,340,K),mkTower(1,1,855,240,K)],
      e:dk.map(function(){return md==='x3'?7:5}),hand:dk.map(function(d){return d.splice(0,4)}),deck:dk,cnt:dk.map(function(){return {}}),last:dk.map(function(){return null}),
      sel:-1,ai:{1:{t:2.5},2:{t:1.8},3:{t:3}},L:LV[C.mode]||LV.mid,duel:duel,mx:0,my:0,tt:0,warn:0,em:[],sc:[0,0],ar:arenaOf(trophies()),ban:null,kc:{x:300,y:240,on:false},drag:false,x2:false}}
  function crowns(team){return S.md==='td'?S.sc[team]:S.tw.filter(function(t){return t.team!==team&&!t.alive}).length}
  function say(team,txt){if(!S)return;S.em=S.em.filter(function(e){return e.team!==team});S.em.push({team:team,txt:txt,t:2.6})}
  function mkUnit(team,id,x,y,up,dep){var c=CARDS[id],K=up?1.35:1;return {team:team,id:id,c:c,up:up,dm:K,x:x,y:Math.max(TOPY+8,Math.min(BOTY-8,y)),hp:c.hp*K,max:c.hp*K,cd:.6,r:c.r,lane:y<240?0:1,alive:true,bridge:false,an:Math.random()*6,hit:0,dep:dep==null?.7:dep,dep0:dep==null?.7:dep,st:7,rev:0}}
  function spawn(team,id,x,y,up){var c=CARDS[id],K=up?1.35:1;
    if(c.spell){S.fx.push({k:'met',x:x,y:y,t:id==='met'?.7:.25,t0:id==='met'?.7:.25,team:team,id:id,K:K});return}
    var leg=c.rar==='l';
    for(var i=0;i<c.cnt;i++){var a=i/c.cnt*6.283,ox=c.cnt>1?Math.cos(a)*14:0,oy=c.cnt>1?Math.sin(a)*14:0;S.u.push(mkUnit(team,id,x+ox,y+oy,up,leg?1.1:.7))}
    S.fx.push({k:'ring',x:x,y:y,t:.35,c:team?RED:BLU});
    if(leg){S.fx.push({k:'leg',x:x,y:y,t:1.4,team:team});for(var s=0;s<26;s++){var an=Math.random()*6.283,v=80+Math.random()*180;S.fx.push({k:'p',x:x,y:y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-60,t:.6+Math.random()*.6,c:s%3?GOLD:'#fff'})}
      S.ban={txt:c.n.toUpperCase(),team:team,t:2.4};sfx.play('boost');setTimeout(function(){sfx.play('win')},180)}}
  function play(p,idx,x,y){var team=PT[p],id=S.hand[p][idx],c=CARDS[id];if(!c||S.e[p]<c.c)return false;
    if(!c.spell){x=team?Math.max(505,Math.min(890,x)):Math.max(70,Math.min(455,x))}else x=Math.max(46,Math.min(914,x));y=Math.max(TOPY+10,Math.min(BOTY-10,y));
    /* surcharge : chaque 3e fois qu'on joue la même carte, elle sort renforcée (+35 % de vie et de dégâts) */
    var n=S.cnt[p][id]=(S.cnt[p][id]||0)+1,up=n%3===0;if(up&&(p===0||S.duel)){S.warn=1.2;S.wtxt='SURCHARGE : '+c.n+' renforcé !';S.wok=1;S.wteam=p}
    S.e[p]-=c.c;spawn(team,id,x,y,up);S.last[p]={id:id,t:2.5,x:x,y:y};S.deck[p].push(id);S.hand[p][idx]=S.deck[p].shift();if(p===0||S.duel)sfx.play('pickup');return true}
  function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
  function hidden(o){return o.c&&o.c.ghost&&!(o.rev>0)}
  function canHit(u,o){if(hidden(o))return false;if(o.c&&o.c.fly&&!(u.tw||u.c.rng>40||u.c.fly))return false;return true}
  function hurt(C,t,d){if(!t.alive)return;t.hp-=d;t.hit=.12;if(t.tw&&t.king)t.awake=true;
    if(S.dn&&d>=40)S.dn.push({x:t.x+(Math.random()-.5)*10,y:t.y-(t.r||10)-6,v:Math.round(d),t:.7});
    if(t.hp<=0){t.alive=false;t.hp=0;for(var i=0;i<(t.tw?30:8);i++)S.fx.push({k:'p',x:t.x,y:t.y,vx:(Math.random()-.5)*(t.tw?280:140),vy:(Math.random()-.5)*(t.tw?280:140),t:.5+Math.random()*.4,c:t.tw?'#8a8e96':(t.team?RED:BLU)});
      if(t.tw){if(!S.duel)say(1,t.team?EMO[2]:EMO[1]);sfx.play(t.team?'win':'lose');C.shake(t.king?12:7);S.tw.forEach(function(k){if(k.team===t.team&&k.king)k.awake=true});C.pop(t.king?'DONJON DÉTRUIT !':'TOUR DÉTRUITE !',t.team?YEL:RED,'50px');
        S.fx.push({k:'crown',x:t.x,y:t.y,t:1.2,team:1-t.team});
        if(t.king)finish(C,t.team===1?1:-1);else if(S.sd)finish(C,t.team===1?1:-1)}}}
  function blast(C,team,x,y,rad,dmg){S.u.forEach(function(u){if(u.alive&&u.team!==team&&u.dep<=0&&Math.hypot(u.x-x,u.y-y)<rad+u.r)hurt(C,u,dmg)});S.tw.forEach(function(t){if(t.alive&&t.team!==team&&Math.hypot(t.x-x,t.y-y)<rad+t.r)hurt(C,t,dmg*.35)})}
  function target(u){var best=null,bd=1e9,sight=Math.max(u.c.rng+30,125);
    S.u.forEach(function(o){if(!o.alive||o.team===u.team||o.dep>0)return;if(u.c.bld&&!o.c.build)return;if(!canHit(u,o))return;var d=dist(u,o);if(d<sight&&d<bd){bd=d;best=o}});
    if(best)return best;
    if(S.md==='td')return {zone:1,x:u.team?EZ[0]-30:EZ[1]+30,y:LANES[u.lane],r:0};
    var foes=S.tw.filter(function(t){return t.alive&&t.team!==u.team}),side=foes.filter(function(t){return !t.king&&t.lane===u.lane})[0];
    return side||foes.filter(function(t){return t.king})[0]||foes[0]||null}
  function touchdown(C,team){if(S.over)return;S.sc[team]++;C.pop('TOUCHDOWN !',team?RED:YEL,'64px');C.shake(9);sfx.play(team===PT[me()]?'win':'lose');
    for(var i=0;i<40;i++)S.fx.push({k:'p',x:team?EZ[0]:EZ[1],y:TOPY+Math.random()*(BOTY-TOPY),vx:(team?1:-1)*Math.random()*260,vy:(Math.random()-.5)*200,t:.6+Math.random()*.6,c:i%2?GOLD:(team?RED:BLU)});
    S.u.forEach(function(u){if(u.alive)S.fx.push({k:'ring',x:u.x,y:u.y,t:.35,c:'#fff'})});S.u=[];
    if(S.sc[team]>=3||S.sd)finish(C,team?-1:1)}
  function stepUnit(C,u,dt){u.hit=Math.max(0,u.hit-dt);if(u.dep>0){u.dep-=dt;if(u.dep<=0&&u.c.rar==='l')C.shake(4);return}if(u.fz>0){u.fz-=dt;return}u.cd-=dt;u.an+=dt*8;if(u.rev>0)u.rev-=dt;
    if(u.c.build){u.hp-=u.max/u.c.life*dt;if(u.hp<=0){u.alive=false;return}if(!u.c.dmg)return}
    if(u.c.heal){u.ht=(u.ht||1)-dt;if(u.ht<=0){u.ht=1.5;var did=false;S.u.forEach(function(o){if(o.alive&&o.team===u.team&&o!==u&&!o.c.build&&o.hp<o.max&&dist(o,u)<78){o.hp=Math.min(o.max,o.hp+u.c.heal*u.dm);did=true}});if(did)S.fx.push({k:'ring',x:u.x,y:u.y,t:.35,c:'#3fe09a'})}}
    if(u.c.summon){u.st-=dt;if(u.st<=0){u.st=7;for(var s=0;s<3;s++){var a=s*2.09+.5;S.u.push(mkUnit(u.team,'osl',u.x+Math.cos(a)*22,u.y+Math.sin(a)*22,u.up,.45))}S.fx.push({k:'ring',x:u.x,y:u.y,t:.35,c:'#7dff9a'});S.fx.push({k:'ring',x:u.x,y:u.y+4,t:.3,c:'#3a2a4a'})}}
    var T=target(u);u.tg=T&&!T.zone?T:null;if(!T)return;var d=dist(u,T),reach=u.c.rng+T.r+u.r;
    if(S.md==='td'&&!u.c.build&&(u.team?u.x<=EZ[0]:u.x>=EZ[1])){touchdown(C,u.team);return}
    if(!T.zone&&d<=reach&&u.c.boom){blast(C,u.team,u.x,u.y,u.c.spl,u.c.dmg*u.dm);S.fx.push({k:'boom',x:u.x,y:u.y,t:.4,r:u.c.spl});C.shake(5);sfx.play('hit');u.alive=false;return}
    if(!T.zone&&d<=reach){if(u.cd<=0){u.cd=u.c.cd;u.at=.15;if(u.c.ghost)u.rev=.9;
        if(u.c.chain){var hit=[T],cur=T;hurt(C,T,u.c.dmg*u.dm);var pts=[[u.x,u.y-u.r],[T.x,T.y]];for(var k=1;k<u.c.chain;k++){var nx=null,nd=95;S.u.concat(S.tw).forEach(function(o){if(!o.alive||o.team===u.team||hit.indexOf(o)>=0||hidden(o)||o.dep>0)return;var dd=dist(o,cur);if(dd<nd){nd=dd;nx=o}});if(!nx)break;hit.push(nx);hurt(C,nx,u.c.dmg*u.dm*.7);pts.push([nx.x,nx.y]);cur=nx}S.fx.push({k:'zap',pts:pts,t:.22});if(u.team===PT[me()])sfx.play('tick');return}
        if(u.c.rng>40&&!u.c.fly)S.fx.push({k:'shot',x:u.x,y:u.y,x2:T.x,y2:T.y,t:.14,c:u.id==='mag'?PUR:u.id==='nec'?'#7dff9a':YEL});
        if(u.c.fly)S.fx.push({k:'fire',x:u.x,y:u.y-18,x2:T.x,y2:T.y,t:.3});
        if(u.c.spl){blast(C,u.team,T.x,T.y,u.c.spl,u.c.dmg*u.dm);S.fx.push({k:'ring',x:T.x,y:T.y,t:.25,c:u.c.fly?'#ff8a1e':PUR})}else hurt(C,T,u.c.dmg*u.dm);if(u.team===PT[me()]&&Math.random()<.25)sfx.play('tick')}return}
    if(!u.c.sp)return;
    var ax=T.x,ay=T.y,ly=LANES[u.lane];
    /* la rivière ne se traverse que par le pont de sa voie (sauf en volant) */
    if(!u.c.fly){var ls=u.x<RX?-1:1,ts=T.x<RX?-1:1;
      if(ls!==ts){var ex=RX+ls*26;if(!u.bridge&&Math.hypot(u.x-ex,u.y-ly)>9){ax=ex;ay=ly}else{u.bridge=true;ax=RX-ls*30;ay=ly}}else u.bridge=false}
    var dx=ax-u.x,dy=ay-u.y,l=Math.hypot(dx,dy)||1,sp=u.c.sp*dt;u.x+=dx/l*sp;u.y+=dy/l*sp;u.dir=dx>0?1:-1;
    if(!u.c.fly&&!u.bridge&&Math.abs(u.x-RX)<20&&Math.abs(u.y-ly)>26)u.x=RX+(u.x<RX?-1:1)*20}
  function stepTower(C,t,dt){t.hit=Math.max(0,(t.hit||0)-dt);if(t.fz>0){t.fz-=dt;return}if(!t.alive||!t.awake)return;t.cd-=dt;if(t.cd>0)return;var best=null,bd=t.rng;
    S.u.forEach(function(u){if(u.alive&&u.team!==t.team&&u.dep<=0&&canHit(t,u)){var d=dist(t,u)-u.r;if(d<bd){bd=d;best=u}}});
    if(best){t.cd=.8;hurt(C,best,t.dmg);S.fx.push({k:'shot',x:t.x,y:t.y-18,x2:best.x,y2:best.y,t:.14,c:'#fff'})}}

  /* ---------- ordinateur (adversaires et allié) : même énergie que toi, réfléchit plus ou moins vite ----------
     Toute la logique est écrite du point de vue du camp rouge (à droite) ; fx() retourne le terrain pour le camp bleu. */
  function ai(C,p,dt){var A=S.ai[p],L=p===2?LV.mid:S.L,T=PT[p];A.t-=dt;if(A.t>0)return;A.t=L.think*(.7+Math.random()*.6)*(S.np===4?1.25:1);
    function fx(x){return T?x:W-x}
    var hand=S.hand[p],e=S.e[p],ok=function(id){var i=hand.indexOf(id);return i>=0&&CARDS[id].c<=e?i:-1};
    function put(i,x,y){return play(p,i,fx(x),y)}
    if(Math.random()<L.dumb){var r=Math.floor(Math.random()*4),c=CARDS[hand[r]];if(c&&c.c<=e&&e>=8)put(r,700+Math.random()*150,LANES[Math.floor(Math.random()*2)]+(Math.random()-.5)*40);return}
    var foes=S.u.filter(function(u){return u.alive&&u.team!==T&&!hidden(u)}),thr=foes.filter(function(u){return fx(u.x)>420});
    var mi=ok('met');if(mi>=0&&L.dumb<.3){var bestN=0,bp=null;foes.forEach(function(u){var n=foes.filter(function(o){return Math.hypot(o.x-u.x,o.y-u.y)<60}).length;if(n>bestN){bestN=n;bp=u}});
      if(bestN>=3){play(p,mi,bp.x,bp.y);return}var low=S.tw.filter(function(t){return t.team!==T&&t.alive&&t.hp<80})[0];if(low){play(p,mi,low.x,low.y);return}}
    var gi=ok('gel');if(gi>=0&&thr.length>=3&&L.dumb<.3){var g0=thr[0];play(p,gi,g0.x,g0.y);return}
    var ei=ok('ecl');if(ei>=0&&L.dumb<.3){var fat=foes.filter(function(u){return u.hp>550})[0];if(fat){play(p,ei,fat.x,fat.y);return}}
    if(thr.length){var big=thr.slice().sort(function(a,b){return b.max-a.max})[0],ly=LANES[big.lane],bx=fx(big.x),air=big.c.fly,
        pref=air?['tir','rei','gue','mag','dra','nec','can']:thr.length>=3?['mag','rei','frm','can','dra','cos','pix','lan','tir','mur']:big.c.bld?['can','mur','spe','pix','frm','cos','lan','tir','mag']:['cos','spe','lan','can','tir','gue','rei','mag','nec','pix','frm','bom','mur','soi'];
      for(var k=0;k<pref.length;k++){var i=ok(pref[k]);if(i>=0){var bd=CARDS[pref[k]].build;put(i,bd?(pref[k]==='mur'?Math.min(740,bx+70):700):Math.min(760,Math.max(520,bx+90)),ly+(Math.random()-.5)*30);return}}
      for(var z=0;z<4;z++){var cz=CARDS[hand[z]];if(cz&&cz.sp>0&&cz.c<=e){put(z,Math.min(760,Math.max(520,bx+90)),ly);return}}return}
    if(e<L.thr)return;
    var lane=Math.floor(Math.random()*2);if(L.dumb===0){var t0=S.tw.filter(function(t){return t.team!==T&&!t.king&&t.alive});if(t0.length===2)lane=t0[0].hp<t0[1].hp?t0[0].lane:t0[1].lane;else if(t0.length===1)lane=1-t0[0].lane}
    if(S.np===4&&p>=2)lane=1-lane;
    var mine=S.u.filter(function(u){return u.alive&&u.team===T&&u.lane===lane&&!u.c.build}),front=mine.filter(function(u){return u.c.hp>500}).length;
    var order=front?['tir','gue','mag','soi','rei','nec','frm','pix','bom','lan','spe','dra','bel','cos','col']:S.md==='td'?['spe','bom','pix','frm','bel','dra','lan','cos','col','rei','nec','tir','mag','gue','soi']:['col','cos','dra','bel','rei','nec','lan','spe','bom','pix','frm','tir','gue','mag','soi'];
    for(var q=0;q<order.length;q++){var j=ok(order[q]);if(j>=0){put(j,front?800+Math.random()*60:840+Math.random()*40,LANES[lane]+(Math.random()-.5)*30);return}}}

  function finish(C,res){if(S.over)return;S.over=true;S.sel=-1;C.stop();var c0=crowns(0),c1=crowns(1),M=MODES[S.md];
    if(c0>0&&S.md!=='td')PP.store('ag-tours-cr',(PP.store('ag-tours-cr')||0)+c0);if(res>0){C.win();sfx.play('win')}else if(res<0)sfx.play('lose');
    var cr=function(n,col){var h='';for(var i=0;i<3;i++)h+='<span style="display:inline-block;width:26px;height:20px;margin:0 2px;vertical-align:middle;background:'+(i<n?col:'rgba(241,236,226,.18)')+';clip-path:polygon(0 100%,0 20%,25% 55%,50% 0,75% 55%,100% 20%,100% 100%)"></span>';return h};
    var lab=S.md==='td'?'Touchdowns':'Tours détruites',menu='<br><button type="button" class="ghost" data-tw="menu" style="margin-top:10px;color:#f1ece2;border-color:#f1ece2;background:transparent">Changer de mode ou de deck</button>';
    if(S.duel){setTimeout(function(){C.over(res>0?'J1 gagne !':res<0?'J2 gagne !':'Égalité',M.n+'<br>'+cr(c0,BLU)+' <b>'+c0+' – '+c1+'</b> '+cr(c1,RED)+'<br>'+lab+' : J1 contre J2'+menu,'Revanche')},1300);return}
    var dT=0;if(res>0)dT={easy:18,mid:30,hard:40}[C.mode]||30;else if(res<0)dT=-15;var t0=trophies(),t1=Math.max(0,t0+dT),a0=arenaOf(t0),a1=arenaOf(t1);PP.store('ag-tours-tro',t1);
    setTimeout(function(){C.over(res>0?'Victoire !':res<0?'Défaite…':'Égalité',M.n+(S.np===4?' · avec ton allié':'')+'<br>'+cr(c0,BLU)+' <b style="font-size:22px">'+c0+' – '+c1+'</b> '+cr(c1,RED)+'<br>'+lab+' : toi contre l\'ordi'+
      '<br>Trophées : <b>'+t1+'</b> ('+(dT>=0?'+':'')+dT+')'+(a1>a0?'<br><b style="color:'+GOLD+'">Nouvelle arène : '+ARENAS[a1].n+' !</b>':'')+menu,'Rejouer')},1300)}

  /* ---------- dessin des troupes (v2.1 : formes plus nettes, dégradés doux, visages) ---------- */
  var TC=[{l:'#8cc2ff',m:'#3a8cff',d:'#1d4f99'},{l:'#ff9a80',m:'#e2361b',d:'#8a1d0c'}],OL='rgba(20,18,16,.9)';
  function grad(g,r,l,m,d){var gr=g.createRadialGradient(-r*.35,-r*.45,r*.1,0,0,r*1.15);gr.addColorStop(0,l);gr.addColorStop(.55,m);gr.addColorStop(1,d);return gr}
  function ball(g,x,y,r,P){g.save();g.translate(x,y);g.fillStyle=grad(g,r,P.l,P.m,P.d);g.beginPath();g.arc(0,0,r,0,7);g.fill();g.lineWidth=Math.max(1.5,r*.14);g.strokeStyle=OL;g.stroke();g.restore()}
  function rbox(g,x,y,w,h,rad,P){g.save();var gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,P.l);gr.addColorStop(.5,P.m);gr.addColorStop(1,P.d);g.fillStyle=gr;ag.rr(g,x,y,w,h,rad);g.fill();g.lineWidth=2;g.strokeStyle=OL;g.stroke();g.restore()}
  function eyes(g,x,y,s,f,angry){g.fillStyle='#fff';[-1,1].forEach(function(k){g.beginPath();g.ellipse(x+k*s*1.05+f*s*.35,y,s*.62,s*.78,0,0,7);g.fill()});
    g.fillStyle=INK;[-1,1].forEach(function(k){g.beginPath();g.arc(x+k*s*1.05+f*s*.6,y+s*.1,s*.36,0,7);g.fill()});
    if(angry){g.strokeStyle=INK;g.lineWidth=Math.max(1.2,s*.35);g.lineCap='round';[-1,1].forEach(function(k){g.beginPath();g.moveTo(x+k*s*1.6+f*s*.35,y-s*1.05);g.lineTo(x+k*s*.35+f*s*.35,y-s*.65);g.stroke()});g.lineCap='butt'}}
  var GREY={l:'#e9e6df',m:'#a9a59c',d:'#5e5a54'},WOOD={l:'#d9a66b',m:'#9a6a3a',d:'#5a3a1c'},STEEL={l:'#f4f6f8',m:'#b8bec6',d:'#6a7078'},DARK={l:'#6a6470',m:'#3a3540',d:'#17141a'};
  function unit(g,u,x,y,team,id,sc,face){var c=CARDS[id],r=(c.r||13)*(sc||1),P=TC[team?1:0],col=P.m,f=face||(team?-1:1),tt=S?S.tt:0,an=u?u.an||0:0;
    g.save();g.translate(x,y);
    if(c.rar==='l'&&u){var pu=.5+.5*Math.sin(tt*4+an);var ag2=g.createRadialGradient(0,r*.8,0,0,r*.8,r*1.7);ag2.addColorStop(0,'rgba(255,214,90,'+(.35+pu*.25)+')');ag2.addColorStop(1,'rgba(255,214,90,0)');g.fillStyle=ag2;g.beginPath();g.ellipse(0,r*.8,r*1.7,r*.75,0,0,7);g.fill()}
    if(!c.spell){var sh=g.createRadialGradient(0,r*.85+(c.fly?16:0),0,0,r*.85+(c.fly?16:0),r);sh.addColorStop(0,'rgba(0,0,0,.32)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.beginPath();g.ellipse(0,r*.85+(c.fly?16:0),r,r*.42,0,0,7);g.fill()}
    if(c.fly)g.translate(0,-16+Math.sin(tt*3+an)*2.5);
    g.lineJoin='round';g.lineWidth=2;g.strokeStyle=OL;
    if(id==='pix'){rbox(g,-r,-r,r*2,r*2,r*.45,P);g.fillStyle='rgba(255,255,255,.25)';ag.rr(g,-r*.7,-r*.8,r*.9,r*.35,r*.15);g.fill();eyes(g,0,-r*.05,r*.3,f)}
    else if(id==='cos'){ball(g,0,0,r,P);g.fillStyle=grad(g,r,STEEL.l,STEEL.m,STEEL.d);g.beginPath();g.arc(0,-r*.05,r*1.02,Math.PI*1.05,Math.PI*1.95);g.closePath();g.fill();g.stroke();eyes(g,0,r*.12,r*.2,f,1);
      g.save();g.translate(f*r*.85,r*.15);g.fillStyle=grad(g,r*.6,STEEL.l,STEEL.m,STEEL.d);g.beginPath();g.ellipse(0,0,r*.38,r*.72,0,0,7);g.fill();g.stroke();g.fillStyle=col;g.beginPath();g.arc(0,0,r*.17,0,7);g.fill();g.restore()}
    else if(id==='tir'){g.strokeStyle=WOOD.d;g.lineWidth=Math.max(2,r*.2);g.lineCap='round';g.beginPath();g.arc(f*r*.55,0,r*1.05,-1.15,1.15,f<0);g.stroke();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1;g.beginPath();var bx=f*r*.55+Math.cos(1.15)*r*1.05*f;g.moveTo(bx,-Math.sin(1.15)*r*1.05);g.lineTo(bx,Math.sin(1.15)*r*1.05);g.stroke();g.lineCap='butt';
      ball(g,0,0,r,P);g.fillStyle=P.d;g.beginPath();g.moveTo(-r*.95,-r*.25);g.quadraticCurveTo(0,-r*1.75,r*.95,-r*.25);g.quadraticCurveTo(0,-r*.7,-r*.95,-r*.25);g.fill();g.strokeStyle=OL;g.lineWidth=1.5;g.stroke();eyes(g,0,r*.05,r*.22,f)}
    else if(id==='bel'){rbox(g,-r*1.25,-r*.7,r*2.5,r*1.4,r*.55,WOOD);g.fillStyle=col;g.fillRect(-r*.35,-r*.7,r*.4,r*1.4);g.strokeStyle=OL;g.lineWidth=1.5;g.strokeRect(-r*.35,-r*.7,r*.4,r*1.4);
      g.save();g.translate(f*r*1.15,0);g.fillStyle=grad(g,r*.7,STEEL.l,STEEL.m,STEEL.d);g.beginPath();g.arc(0,0,r*.62,0,7);g.fill();g.stroke();g.fillStyle='#f2ead8';[-1,1].forEach(function(s){g.beginPath();g.moveTo(-f*r*.1,s*r*.35);g.quadraticCurveTo(f*r*.9,s*r*1.15,f*r*.25,s*r*.95);g.quadraticCurveTo(f*r*.25,s*r*.6,-f*r*.1,s*r*.35);g.fill();g.stroke()});g.restore()}
    else if(id==='mag'){ball(g,0,r*.1,r,P);eyes(g,0,r*.2,r*.22,f);var hg=g.createLinearGradient(0,-r*2.2,0,-r*.2);hg.addColorStop(0,'#c79bff');hg.addColorStop(1,'#5b2ea6');g.fillStyle=hg;g.beginPath();g.moveTo(-r*1.15,-r*.25);g.quadraticCurveTo(-r*.2,-r*.9,r*.15,-r*2.2);g.quadraticCurveTo(r*.35,-r*.9,r*1.15,-r*.25);g.closePath();g.fill();g.stroke();
      g.fillStyle=GOLD;g.beginPath();g.arc(r*.05,-r*1.05,r*.17,0,7);g.fill();var og=g.createRadialGradient(f*r*1.05,r*.3,0,f*r*1.05,r*.3,r*.5);og.addColorStop(0,'#fff6c0');og.addColorStop(.5,'#ffd23f');og.addColorStop(1,'rgba(255,210,63,0)');g.fillStyle=og;g.beginPath();g.arc(f*r*1.05,r*.3,r*.5,0,7);g.fill()}
    else if(id==='col'){rbox(g,-r,-r*.95,r*2,r*1.9,r*.45,GREY);g.fillStyle='rgba(0,0,0,.15)';g.beginPath();g.arc(-r*.45,r*.45,r*.18,0,7);g.arc(r*.5,-r*.55,r*.12,0,7);g.fill();
      rbox(g,-r*.7,-r*.1,r*1.4,r*.6,r*.15,P);g.fillStyle='#ffe28a';g.shadowColor='#ffd23f';g.shadowBlur=6;[-1,1].forEach(function(k){g.fillRect(k*r*.38+f*r*.12-r*.13,-r*.55,r*.26,r*.16)});g.shadowBlur=0;
      [-1,1].forEach(function(k){ball(g,k*r*1.05,r*.25,r*.38,GREY)})}
    else if(id==='can'){rbox(g,-r,-r*.55,r*2,r*1.45,r*.3,WOOD);g.fillStyle=col;g.fillRect(-r,r*.45,r*2,r*.3);g.strokeStyle=OL;g.lineWidth=1.5;g.strokeRect(-r,r*.45,r*2,r*.3);
      g.save();g.translate(0,-r*.15);if(u&&u.tg)g.rotate(Math.atan2(u.tg.y-y,u.tg.x-x));else if(f<0)g.rotate(Math.PI);var cg=g.createLinearGradient(0,-r*.35,0,r*.35);cg.addColorStop(0,'#7a808a');cg.addColorStop(.4,'#3a3e46');cg.addColorStop(1,'#16181c');g.fillStyle=cg;ag.rr(g,0,-r*.33,r*1.65,r*.66,r*.12);g.fill();g.lineWidth=2;g.strokeStyle=OL;g.stroke();g.fillStyle='#2a2c30';g.fillRect(r*1.45,-r*.4,r*.25,r*.8);g.restore();
      ball(g,0,-r*.15,r*.55,{l:'#9aa0aa',m:'#4a4e56',d:'#1a1c20'})}
    else if(id==='frm'){g.strokeStyle=P.d;g.lineWidth=1.5;for(var lg=-1;lg<=1;lg++){g.beginPath();g.moveTo(lg*r*.4,-r*.3);g.lineTo(lg*r*.7,-r*1.05);g.moveTo(lg*r*.4,r*.3);g.lineTo(lg*r*.7,r*1.05);g.stroke()}
      ball(g,-f*r*.75,0,r*.75,{l:P.m,m:P.d,d:'#120e0c'});ball(g,0,0,r*.5,{l:P.m,m:P.d,d:'#120e0c'});ball(g,f*r*.7,0,r*.55,P);g.strokeStyle=OL;g.lineWidth=1.2;g.beginPath();g.moveTo(f*r*.9,-r*.35);g.lineTo(f*r*1.35,-r*.9);g.moveTo(f*r*.9,r*.35);g.lineTo(f*r*1.35,r*.9);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(f*r*.95,-r*.12,r*.16,0,7);g.fill()}
    else if(id==='lan'){g.strokeStyle=WOOD.d;g.lineWidth=Math.max(2,r*.2);g.lineCap='round';g.beginPath();g.moveTo(-f*r*.9,r*.45);g.lineTo(f*r*2.3,-r*.25);g.stroke();g.lineCap='butt';g.fillStyle=grad(g,r*.5,STEEL.l,STEEL.m,STEEL.d);g.beginPath();g.moveTo(f*r*3,-r*.4);g.lineTo(f*r*2.2,-r*.62);g.lineTo(f*r*2.3,-r*.05);g.closePath();g.fill();g.lineWidth=1.5;g.strokeStyle=OL;g.stroke();
      ball(g,0,0,r,P);g.fillStyle=grad(g,r,STEEL.l,STEEL.m,STEEL.d);g.beginPath();g.arc(0,-r*.1,r*1.02,Math.PI*1.1,Math.PI*1.9);g.closePath();g.fill();g.stroke();g.fillStyle=RED;g.beginPath();g.moveTo(0,-r*1.1);g.quadraticCurveTo(-f*r*.9,-r*1.6,-f*r*1.1,-r*.9);g.quadraticCurveTo(-f*r*.5,-r*1.1,0,-r*1.1);g.fill();eyes(g,0,r*.12,r*.2,f)}
    else if(id==='gue'){g.fillStyle='#2a2c30';ag.rr(g,f>0?r*.2:-r*2.3,-r*.05,r*2.1,r*.3,r*.1);g.fill();g.strokeStyle=OL;g.lineWidth=1.5;g.stroke();g.fillStyle='#4a4e56';g.fillRect(f>0?r*.9:-r*1.4,-r*.32,r*.5,r*.28);
      ball(g,0,0,r,P);g.fillStyle=DARK.m;g.beginPath();g.arc(0,-r*.12,r*1.03,Math.PI,0);g.lineTo(f*r*1.5,-r*.12);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(f*r*.35,r*.15,r*.26,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(f*r*.45,r*.18,r*.13,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(-f*r*.55,r*.12);g.lineTo(-f*r*.15,r*.12);g.stroke()}
    else if(id==='soi'){var hl=g.createRadialGradient(0,-r*1.2,0,0,-r*1.2,r*.6);g.strokeStyle='rgba(255,226,120,.95)';g.lineWidth=2.5;g.beginPath();g.ellipse(0,-r*1.15,r*.6,r*.2,0,0,7);g.stroke();
      ball(g,0,0,r,{l:'#ffffff',m:'#f2ede2',d:'#b9b2a4'});g.strokeStyle=col;g.lineWidth=r*.22;g.beginPath();g.arc(0,0,r*.86,.3,2.84);g.stroke();g.fillStyle='#3fbf6a';ag.rr(g,-r*.17,-r*.62,r*.34,r*.9,r*.06);g.fill();ag.rr(g,-r*.45,-r*.34,r*.9,r*.34,r*.06);g.fill()}
    else if(id==='bom'){ball(g,0,0,r,DARK);g.strokeStyle=col;g.lineWidth=r*.28;g.beginPath();g.arc(0,0,r*.72,-.4,.4);g.arc(0,0,r*.72,Math.PI-.4,Math.PI+.4);g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-r*.35,-r*.45,r*.28,r*.16,-.6,0,7);g.fill();
      g.strokeStyle='#c9b48a';g.lineWidth=2;g.beginPath();g.moveTo(0,-r);g.quadraticCurveTo(r*.6,-r*1.55,r*.25,-r*1.85);g.stroke();var sp=.6+.4*Math.sin(tt*25);g.fillStyle='rgba(255,210,63,'+sp+')';g.beginPath();g.arc(r*.25,-r*1.9,r*.32*sp+1,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(r*.25,-r*1.9,r*.12,0,7);g.fill()}
    else if(id==='mur'){rbox(g,-r*.75,-r*1.45,r*1.5,r*2.9,r*.2,GREY);g.strokeStyle='rgba(20,18,16,.35)';g.lineWidth=1.2;for(var br=0;br<5;br++){var by=-r*1.45+br*r*.58;g.beginPath();g.moveTo(-r*.75,by);g.lineTo(r*.75,by);g.moveTo((br%2?-r*.2:r*.25),by);g.lineTo((br%2?-r*.2:r*.25),by+r*.58);g.stroke()}
      g.fillStyle=col;g.beginPath();g.moveTo(-r*.45,-r*.5);g.lineTo(r*.45,-r*.5);g.lineTo(r*.45,r*.5);g.lineTo(0,r*.25);g.lineTo(-r*.45,r*.5);g.closePath();g.fill();g.strokeStyle=OL;g.lineWidth=1.5;g.stroke()}
    else if(id==='gel'){g.strokeStyle='#e8f7ff';g.lineCap='round';var ig=g.createRadialGradient(0,0,0,0,0,r*1.1);ig.addColorStop(0,'#ffffff');ig.addColorStop(.6,'#9fd8ff');ig.addColorStop(1,'#3a8cd8');g.fillStyle=ig;g.beginPath();for(var q=0;q<12;q++){var aa=q/12*6.283,rr=q%2?r*.55:r*1.05;g.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}g.closePath();g.fill();g.lineWidth=1.5;g.strokeStyle=OL;g.stroke();
      g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,r*.1);for(var q2=0;q2<3;q2++){var a2=q2*1.047;g.beginPath();g.moveTo(Math.cos(a2)*r*.7,Math.sin(a2)*r*.7);g.lineTo(-Math.cos(a2)*r*.7,-Math.sin(a2)*r*.7);g.stroke()}g.lineCap='butt'}
    else if(id==='ecl'){var lg2=g.createLinearGradient(0,-r*1.2,0,r*1.2);lg2.addColorStop(0,'#fff6b0');lg2.addColorStop(.5,'#ffd23f');lg2.addColorStop(1,'#ff9a1e');g.fillStyle=lg2;g.beginPath();g.moveTo(r*.35,-r*1.25);g.lineTo(-r*.7,r*.12);g.lineTo(-r*.05,r*.12);g.lineTo(-r*.4,r*1.25);g.lineTo(r*.8,-r*.25);g.lineTo(r*.12,-r*.25);g.closePath();g.fill();g.lineWidth=1.8;g.strokeStyle=OL;g.stroke()}
    else if(id==='dra'){var fl=Math.sin(tt*10+an);g.fillStyle=P.d;[-1,1].forEach(function(s){g.beginPath();g.moveTo(-r*.1,s*r*.15);g.quadraticCurveTo(-r*.6,s*r*(1.9+fl*.3),-r*1.1,s*r*(1.45+fl*.35));g.quadraticCurveTo(-r*.5,s*r*.9,r*.35,s*r*(1+fl*.2));g.closePath();g.fill();g.lineWidth=1.5;g.strokeStyle=OL;g.stroke()});
      g.fillStyle=grad(g,r,P.l,P.m,P.d);g.beginPath();g.moveTo(-f*r*.95,0);g.quadraticCurveTo(-f*r*1.9,-r*.1,-f*r*1.75,r*.35);g.quadraticCurveTo(-f*r*1.3,r*.15,-f*r*.9,r*.2);g.fill();g.stroke();g.beginPath();g.ellipse(0,0,r*1.05,r*.68,0,0,7);g.fill();g.stroke();
      g.fillStyle='#ffe7a0';g.beginPath();g.ellipse(f*r*.1,r*.25,r*.6,r*.28,0,0,7);g.fill();ball(g,f*r*1,-r*.25,r*.5,P);g.fillStyle='#ffe7a0';[-1,1].forEach(function(s){g.beginPath();g.moveTo(f*r*.85+s*r*.15,-r*.6);g.lineTo(f*r*.7+s*r*.25,-r*1.05);g.lineTo(f*r*1+s*r*.12,-r*.65);g.fill()});
      g.fillStyle=GOLD;g.beginPath();g.ellipse(f*r*1.15,-r*.33,r*.14,r*.12,0,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(f*r*1.2,-r*.33,r*.06,0,7);g.fill()}
    else if(id==='spe'){var wv=tt*6;var sg=g.createLinearGradient(0,-r*1.2,0,r);sg.addColorStop(0,'#ffffff');sg.addColorStop(1,team?'#ffb3a6':'#a9cfff');g.fillStyle=sg;g.beginPath();g.arc(0,-r*.2,r,Math.PI,0);for(var s2=0;s2<=6;s2++){var xx=r-s2*r/3;g.lineTo(xx,r*.85+Math.sin(wv+s2*1.3)*r*.16)}g.closePath();g.fill();g.lineWidth=1.8;g.strokeStyle=OL;g.stroke();
      g.fillStyle=INK;g.beginPath();g.ellipse(f*r*.15-r*.3,-r*.25,r*.16,r*.24,0,0,7);g.ellipse(f*r*.15+r*.3,-r*.25,r*.16,r*.24,0,0,7);g.fill();g.beginPath();g.ellipse(f*r*.15,r*.2,r*.14,r*.1,0,0,7);g.fill()}
    else if(id==='rei'){g.strokeStyle=WOOD.d;g.lineWidth=Math.max(2,r*.18);g.lineCap='round';g.beginPath();g.moveTo(f*r*.95,r*.95);g.lineTo(f*r*1.25,-r*1.1);g.stroke();g.lineCap='butt';var bg=g.createRadialGradient(f*r*1.27,-r*1.25,0,f*r*1.27,-r*1.25,r*.55);bg.addColorStop(0,'#ffffff');bg.addColorStop(.5,'#9fdcff');bg.addColorStop(1,'rgba(90,170,255,0)');g.fillStyle=bg;g.beginPath();g.arc(f*r*1.27,-r*1.25,r*.55,0,7);g.fill();
      ball(g,0,0,r,P);g.fillStyle='#f4e2c0';g.beginPath();g.arc(0,r*.05,r*.62,0,7);g.fill();eyes(g,0,r*.05,r*.18,f);var cgr=g.createLinearGradient(0,-r*1.5,0,-r*.7);cgr.addColorStop(0,'#fff3a8');cgr.addColorStop(1,'#d9a400');g.fillStyle=cgr;g.beginPath();g.moveTo(-r*.7,-r*.65);g.lineTo(-r*.72,-r*1.3);g.lineTo(-r*.35,-r*.98);g.lineTo(0,-r*1.5);g.lineTo(r*.35,-r*.98);g.lineTo(r*.72,-r*1.3);g.lineTo(r*.7,-r*.65);g.closePath();g.fill();g.lineWidth=1.5;g.strokeStyle=OL;g.stroke()}
    else if(id==='nec'){var ng=g.createLinearGradient(0,-r*1.6,0,r);ng.addColorStop(0,'#5a4670');ng.addColorStop(1,'#1e1628');g.fillStyle=ng;g.beginPath();g.moveTo(0,-r*1.65);g.quadraticCurveTo(r*.5,-r*.6,r*1.1,r);g.lineTo(-r*1.1,r);g.quadraticCurveTo(-r*.5,-r*.6,0,-r*1.65);g.closePath();g.fill();g.lineWidth=1.8;g.strokeStyle=OL;g.stroke();
      g.fillStyle=col;g.fillRect(-r*1.02,r*.62,r*2.04,r*.38);g.fillStyle='#ece5d4';g.beginPath();g.arc(0,-r*.35,r*.42,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(-r*.16,-r*.38,r*.1,0,7);g.arc(r*.16,-r*.38,r*.1,0,7);g.fill();
      var og2=g.createRadialGradient(f*r*1.1,0,0,f*r*1.1,0,r*.55);og2.addColorStop(0,'#eaffef');og2.addColorStop(.45,'rgba(125,255,154,'+(.7+.3*Math.sin(tt*5))+')');og2.addColorStop(1,'rgba(125,255,154,0)');g.fillStyle=og2;g.beginPath();g.arc(f*r*1.1,0,r*.55,0,7);g.fill()}
    else if(id==='osl'){ball(g,0,-r*.25,r*.78,{l:'#ffffff',m:'#e6dfcf',d:'#a59c88'});g.fillStyle=INK;g.beginPath();g.arc(-r*.28+f*r*.1,-r*.32,r*.16,0,7);g.arc(r*.28+f*r*.1,-r*.32,r*.16,0,7);g.fill();g.fillStyle=col;ag.rr(g,-r*.55,r*.45,r*1.1,r*.42,r*.12);g.fill()}
    else{var mg=g.createRadialGradient(-r*.3,-r*.3,0,0,0,r*1.1);mg.addColorStop(0,'#fff3b0');mg.addColorStop(.35,'#ffb52a');mg.addColorStop(.8,'#e2521b');mg.addColorStop(1,'#8a1d0c');g.fillStyle=mg;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.lineWidth=1.8;g.strokeStyle=OL;g.stroke();
      g.fillStyle='rgba(120,40,10,.45)';g.beginPath();g.arc(r*.3,r*.25,r*.22,0,7);g.arc(-r*.35,r*.35,r*.14,0,7);g.fill()}
    if(u&&u.up){g.strokeStyle=YEL;g.lineWidth=2;g.setLineDash([4,4]);g.beginPath();g.arc(0,0,r+6,0,7);g.stroke();g.setLineDash([])}
    if(u&&u.fz>0){g.fillStyle='rgba(180,228,255,.55)';g.beginPath();g.arc(0,0,r+3,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke()}
    if(u&&u.hit>0){g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.globalCompositeOperation='source-over'}
    g.restore()}
  /* images des cartes pour l'écran d'accueil (dessinées une fois) */
  var ART={};
  function art(id){if(ART[id])return ART[id];var cv=document.createElement('canvas');cv.width=cv.height=120;var g=cv.getContext('2d'),c=CARDS[id];g.translate(60,66);var sc=c.spell?2.2:Math.min(2.6,30/c.r);if(c.cnt>2){unit(g,null,-18,10,0,id,sc*.75);unit(g,null,18,10,0,id,sc*.75);unit(g,null,0,-14,0,id,sc*.75)}else unit(g,null,0,0,0,id,sc);ART[id]=cv.toDataURL();return ART[id]}
  function bar(g,x,y,w,v,team){g.fillStyle='rgba(20,18,16,.8)';ag.rr(g,x-w/2-1.5,y-1.5,w+3,7,3.5);g.fill();var P=TC[team?1:0],gr=g.createLinearGradient(0,y,0,y+4);gr.addColorStop(0,P.l);gr.addColorStop(1,P.m);g.fillStyle=gr;if(v>0){ag.rr(g,x-w/2,y,Math.max(3,w*v),4,2);g.fill()}}
  /* tours : pierre taillée, toit et drapeau aux couleurs du camp */
  function tower(g,t){var x=t.x,y=t.y,r=t.r,P=TC[t.team?1:0],tt=S&&S.tt||0;
    if(!t.alive){g.fillStyle='rgba(20,18,16,.35)';g.beginPath();g.ellipse(x,y+r*.6,r*1.2,r*.55,0,0,7);g.fill();var rb=[[-.7,.2,.5],[.1,.35,.45],[.55,.05,.4],[-.2,-.15,.38],[.35,-.35,.3]];rb.forEach(function(b){ball(g,x+b[0]*r,y+b[1]*r,b[2]*r,GREY)});g.fillStyle='rgba(60,55,50,.5)';g.beginPath();g.arc(x,y,r*.25,0,7);g.fill();return}
    var sh=g.createRadialGradient(x,y+r*.95,0,x,y+r*.95,r*1.3);sh.addColorStop(0,'rgba(0,0,0,.35)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.beginPath();g.ellipse(x,y+r*.95,r*1.3,r*.5,0,0,7);g.fill();
    var sg=g.createLinearGradient(x-r,0,x+r,0);sg.addColorStop(0,t.hit>0?'#ffffff':'#d6d0c4');sg.addColorStop(.55,t.hit>0?'#ffffff':'#b3ac9f');sg.addColorStop(1,t.hit>0?'#ffffff':'#7f786c');g.fillStyle=sg;g.strokeStyle=OL;g.lineWidth=2.5;ag.rr(g,x-r,y-r*.7,r*2,r*1.75,r*.22);g.fill();g.stroke();
    g.strokeStyle='rgba(20,18,16,.22)';g.lineWidth=1;for(var row=0;row<3;row++){var yy=y-r*.15+row*r*.38;g.beginPath();g.moveTo(x-r+2,yy);g.lineTo(x+r-2,yy);g.stroke();for(var cc=0;cc<3;cc++){var xx=x-r+(cc+(row%2?.5:.0)+.5)*r*.66;if(xx<x+r-3){g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,yy+r*.38);g.stroke()}}}
    g.fillStyle='#a49d90';for(var b=0;b<4;b++){var bx=x-r+b*(r*2)/4+r*.06;ag.rr(g,bx,y-r*1.02,r*.38,r*.36,2);g.fill();g.strokeStyle=OL;g.lineWidth=1.5;g.stroke()}
    var pg=g.createLinearGradient(0,y-r*.6,0,y+r*.3);pg.addColorStop(0,P.l);pg.addColorStop(1,P.d);g.fillStyle=pg;ag.rr(g,x-r*.58,y-r*.55,r*1.16,r*.95,r*.18);g.fill();g.lineWidth=2;g.strokeStyle=OL;g.stroke();
    if(t.king){var cg=g.createLinearGradient(0,y-r*.45,0,y+r*.2);cg.addColorStop(0,'#fff3a8');cg.addColorStop(1,'#d9a400');g.fillStyle=cg;g.beginPath();g.moveTo(x-r*.42,y+r*.22);g.lineTo(x-r*.42,y-r*.25);g.lineTo(x-r*.2,y-r*.05);g.lineTo(x,y-r*.42);g.lineTo(x+r*.2,y-r*.05);g.lineTo(x+r*.42,y-r*.25);g.lineTo(x+r*.42,y+r*.22);g.closePath();g.fill();g.lineWidth=1.5;g.stroke();if(!t.awake){g.globalAlpha=.6+.4*Math.sin(tt*2);ag.mono(g,'z z',x+r*.7,y-r*1.35,11,CR);g.globalAlpha=1}}
    else{g.fillStyle='#141210';ag.rr(g,x-r*.16,y-r*.38,r*.32,r*.5,r*.16);g.fill();g.fillStyle=P.l;g.beginPath();g.arc(x,y-r*.22,r*.08,0,7);g.fill()}
    /* drapeau */
    var fx=x+(t.team?-r*.75:r*.75),fy=y-r*1.05,wv=Math.sin(tt*5+x)*2;g.strokeStyle='#3a3530';g.lineWidth=2;g.beginPath();g.moveTo(fx,fy);g.lineTo(fx,fy-r*.95);g.stroke();g.fillStyle=P.m;g.beginPath();g.moveTo(fx,fy-r*.95);g.quadraticCurveTo(fx+(t.team?-1:1)*r*.3,fy-r*.95+wv,fx+(t.team?-1:1)*r*.6,fy-r*.8+wv);g.lineTo(fx,fy-r*.6);g.closePath();g.fill();g.lineWidth=1.2;g.strokeStyle=OL;g.stroke();
    bar(g,x,y+r*1.12,r*2.1,t.hp/t.max,t.team);ag.mono(g,String(Math.ceil(t.hp)),x,y+r*1.12+14,10,CR)}
  /* terrain : dessiné une fois par arène et par mode dans une image (net et rapide), l'eau bouge par-dessus */
  var FC={};
  function rnd(seed){var s=seed;return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}}
  function fieldImg(ar,md){var key=ar+md;if(FC[key])return FC[key];var K=2,cv=document.createElement('canvas');cv.width=W*K;cv.height=H*K;var g=cv.getContext('2d');g.scale(K,K);var A=ARENAS[ar]||ARENAS[0],R=rnd(7+ar*31);
    var FX=40,FY=TOPY-10,FW=W-80,FH=BOTY-TOPY+20;
    /* fond autour : herbe sombre et arbres */
    g.fillStyle='#17181c';g.fillRect(0,0,W,H);var og=g.createLinearGradient(0,0,0,H);og.addColorStop(0,'rgba(0,0,0,.55)');og.addColorStop(.15,'rgba(0,0,0,0)');g.fillStyle=A.g;g.globalAlpha=.45;g.fillRect(0,0,W,H);g.globalAlpha=1;g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,W,H);
    for(var i=0;i<34;i++){var side=i%2,tx=side?W-18+R()*14-7:18+R()*14-7,ty=FY+R()*FH,tr=10+R()*8;var tg=g.createRadialGradient(tx-tr*.3,ty-tr*.3,1,tx,ty,tr);tg.addColorStop(0,'rgba(140,200,110,.95)');tg.addColorStop(1,'rgba(30,70,35,.95)');g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(tx+3,ty+4,tr,0,7);g.fill();g.fillStyle=tg;g.beginPath();g.arc(tx,ty,tr,0,7);g.fill()}
    /* pelouse */
    g.save();ag.rr(g,FX,FY,FW,FH,14);g.clip();g.fillStyle=A.g;g.fillRect(FX,FY,FW,FH);
    for(var s=0;s<16;s++){g.fillStyle=s%2?'rgba(255,255,255,.045)':'rgba(0,0,0,.035)';g.fillRect(FX+s*FW/16,FY,FW/16,FH)}
    for(var b=0;b<260;b++){var gx=FX+R()*FW,gy=FY+R()*FH;g.fillStyle=R()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.07)';g.fillRect(gx,gy,2,3)}
    for(var fl=0;fl<26;fl++){var fx2=FX+20+R()*(FW-40),fy2=FY+12+R()*(FH-24);if(Math.abs(fy2-LANES[0])<26||Math.abs(fy2-LANES[1])<26||Math.abs(fx2-RX)<40)continue;g.fillStyle=['#fff7d6','#ffd23f','#ff9ab0'][fl%3];g.beginPath();g.arc(fx2,fy2,1.6,0,7);g.fill()}
    /* moitiés de terrain : léger voile aux couleurs du camp près des bases */
    var hb=g.createLinearGradient(FX,0,RX,0);hb.addColorStop(0,'rgba(58,140,255,.16)');hb.addColorStop(1,'rgba(58,140,255,0)');g.fillStyle=hb;g.fillRect(FX,FY,RX-FX,FH);var hr=g.createLinearGradient(W-FX,0,RX,0);hr.addColorStop(0,'rgba(226,54,27,.16)');hr.addColorStop(1,'rgba(226,54,27,0)');g.fillStyle=hr;g.fillRect(RX,FY,W-FX-RX,FH);
    if(md==='td'){[[FX,BLU],[EZ[1],RED]].forEach(function(z){g.fillStyle=z[1];g.globalAlpha=.28;g.fillRect(z[0],FY,EZ[0]-FX,FH);g.globalAlpha=.5;g.fillStyle='#fff';for(var k=0;k<14;k++){g.beginPath();g.moveTo(z[0],FY+k*34);g.lineTo(z[0]+26,FY+k*34+17);g.lineTo(z[0]+26,FY+k*34+30);g.lineTo(z[0],FY+k*34+13);g.closePath();g.fill()}g.globalAlpha=1;g.fillStyle='#fff';g.fillRect(z[0]===FX?EZ[0]-2:EZ[1],FY,2,FH)})}
    /* chemins */
    function path(x,y,w,h){g.fillStyle='rgba(0,0,0,.18)';ag.rr(g,x,y+2,w,h,Math.min(w,h)/2);g.fill();g.fillStyle=A.p;ag.rr(g,x,y,w,h,Math.min(w,h)/2);g.fill();g.strokeStyle='rgba(60,40,20,.25)';g.lineWidth=1.5;g.stroke()}
    var lx0=md==='td'?EZ[0]:96,lx1=md==='td'?EZ[1]:864;LANES.forEach(function(ly){path(lx0,ly-13,lx1-lx0,26)});if(md!=='td'){path(93,LANES[0]-13,26,LANES[1]-LANES[0]+26);path(W-119,LANES[0]-13,26,LANES[1]-LANES[0]+26)}
    for(var p=0;p<70;p++){var ln=LANES[p%2],px=lx0+10+R()*(lx1-lx0-20),py=ln-9+R()*18;g.fillStyle='rgba(90,70,40,.25)';g.beginPath();g.arc(px,py,1+R()*1.4,0,7);g.fill()}
    /* socles des tours */
    if(md!=='td')[[190,140,26],[190,340,26],[105,240,33],[770,140,26],[770,340,26],[855,240,33]].forEach(function(o){g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.arc(o[0],o[1]+3,o[2]+9,0,7);g.fill();g.fillStyle='#9b958a';g.beginPath();g.arc(o[0],o[1],o[2]+8,0,7);g.fill();g.strokeStyle='rgba(20,18,16,.35)';g.lineWidth=1.5;g.stroke();g.strokeStyle='rgba(255,255,255,.25)';g.setLineDash([6,5]);g.beginPath();g.arc(o[0],o[1],o[2]+4,0,7);g.stroke();g.setLineDash([])});
    /* rivière et berges */
    g.fillStyle='rgba(60,45,30,.55)';g.fillRect(RX-25,FY,50,FH);var wg=g.createLinearGradient(RX-21,0,RX+21,0);wg.addColorStop(0,'rgba(0,0,0,.25)');wg.addColorStop(.2,A.w);wg.addColorStop(.8,A.w);wg.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=A.w;g.fillRect(RX-21,FY,42,FH);g.fillStyle=wg;g.fillRect(RX-21,FY,42,FH);
    for(var st=0;st<24;st++){var sy=FY+R()*FH,sx=R()<.5?RX-23:RX+23;g.fillStyle='#8f897c';g.beginPath();g.ellipse(sx,sy,3+R()*2.5,2+R()*1.5,0,0,7);g.fill()}
    /* ponts */
    LANES.forEach(function(ly){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(RX-30,ly-25,60,56);var bg=g.createLinearGradient(RX-30,0,RX+30,0);bg.addColorStop(0,'#7a5230');bg.addColorStop(.5,'#b07c48');bg.addColorStop(1,'#7a5230');g.fillStyle=bg;g.fillRect(RX-30,ly-27,60,54);
      g.strokeStyle='rgba(40,25,10,.55)';g.lineWidth=1.2;for(var k=1;k<6;k++){g.beginPath();g.moveTo(RX-30+k*10,ly-27);g.lineTo(RX-30+k*10,ly+27);g.stroke()}
      g.fillStyle='#5a3a1c';g.fillRect(RX-31,ly-30,62,6);g.fillRect(RX-31,ly+24,62,6);g.strokeStyle=OL;g.lineWidth=1.5;g.strokeRect(RX-31,ly-30,62,6);g.strokeRect(RX-31,ly+24,62,6);g.strokeRect(RX-30,ly-27,60,54)});
    g.restore();
    /* bord du terrain */
    g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=2;ag.rr(g,FX+3,FY+3,FW-6,FH-6,12);g.stroke();g.strokeStyle=INK;g.lineWidth=4;ag.rr(g,FX,FY,FW,FH,14);g.stroke();
    var vg=g.createLinearGradient(0,0,0,40);vg.addColorStop(0,'rgba(10,10,14,.9)');vg.addColorStop(1,'rgba(10,10,14,0)');g.fillStyle=vg;g.fillRect(0,0,W,40);
    FC[key]=cv;return cv}
  function field(g,ar,md,tt){g.drawImage(fieldImg(ar,md),0,0,W,H);var FY=TOPY-10,FH=BOTY-TOPY+20;
    g.save();g.beginPath();g.rect(RX-21,FY,42,FH);LANES.forEach(function(ly){g.rect(RX+21,ly-31,-42,62)});g.clip('evenodd');g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1.5;g.lineCap='round';
    for(var w=0;w<14;w++){var yy=FY+((w*31+tt*22)%FH),xx=RX-12+((w*7)%22);g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+3,yy+4,xx+7,yy);g.stroke()}g.restore();g.lineCap='butt'}
  /* ---------- barre du bas : énergie, cartes, emotes ---------- */
  var CX=96,CW=104,CG=10,CY=450,CH=74;
  var EB={x:846,y:452,w:52,h:36};
  function emoAt(x,y){for(var i=0;i<4;i++){var ex=EB.x+(i%2)*(EB.w+4),ey=EB.y+Math.floor(i/2)*(EB.h+4);if(x>=ex&&x<=ex+EB.w&&y>=ey&&y<=ey+EB.h)return i}return -1}
  function cardAt(x,y){if(y<CY-10||y>CY+CH+4)return -1;for(var i=0;i<4;i++){var cx=CX+i*(CW+CG);if(x>=cx&&x<=cx+CW)return i}return -1}

  /* ---------- écran d'accueil (HTML dans la scène du jeu : souris, doigt et manette) ---------- */
  var CT=null,LB=null,TAB='play',PICK=null;
  function css(){if(document.getElementById('tw-css'))return;var st=document.createElement('style');st.id='tw-css';st.textContent=
    '.tw-lobby{position:absolute;inset:1.2%;z-index:8;container-type:size;background:radial-gradient(120% 90% at 50% 0%,#2c3f6e 0%,#16192a 60%,#0e0f17 100%);border:3px solid #141210;overflow:hidden;color:#f1ece2;font-family:var(--mono)}'+
    '.tw-lobby[hidden]{display:none}.tw-in{--k:calc(100cqw / 940);position:absolute;inset:0;display:grid;grid-template-columns:calc(var(--k)*120) 1fr;grid-template-rows:calc(var(--k)*58) 1fr}'+
    '.tw-lobby button{font-family:var(--mono);cursor:pointer;color:inherit}'+
    '.tw-top{grid-column:1/3;display:flex;align-items:center;gap:calc(var(--k)*18);padding:0 calc(var(--k)*16);background:rgba(0,0,0,.35);border-bottom:calc(var(--k)*3) solid #141210}'+
    '.tw-top .tw-logo{font:400 calc(var(--k)*28)/1 var(--display,Anton,Impact,sans-serif);letter-spacing:.02em;text-transform:uppercase;color:#ffd23f;text-shadow:0 calc(var(--k)*3) 0 #141210}'+
    '.tw-chip{display:flex;align-items:center;gap:calc(var(--k)*7);background:#141210;border:calc(var(--k)*2) solid rgba(241,236,226,.25);padding:calc(var(--k)*5) calc(var(--k)*11);font-size:calc(var(--k)*14);font-weight:700}'+
    '.tw-chip i{display:inline-block;width:calc(var(--k)*18);height:calc(var(--k)*16);background:#ffd23f;clip-path:polygon(0 100%,0 20%,25% 55%,50% 0,75% 55%,100% 20%,100% 100%)}.tw-chip i.tro{clip-path:polygon(10% 0,90% 0,85% 45%,60% 60%,60% 80%,80% 80%,80% 100%,20% 100%,20% 80%,40% 80%,40% 60%,15% 45%)}'+
    '.tw-sp{flex:1}'+
    '.tw-nav{display:flex;flex-direction:column;gap:calc(var(--k)*8);padding:calc(var(--k)*12) calc(var(--k)*10);background:rgba(0,0,0,.28);border-right:calc(var(--k)*3) solid #141210}'+
    '.tw-nav button{border:calc(var(--k)*3) solid #141210;background:#2e3550;padding:calc(var(--k)*12) calc(var(--k)*4);font-size:calc(var(--k)*14);font-weight:800;text-transform:uppercase;box-shadow:0 calc(var(--k)*4) 0 #141210}'+
    '.tw-nav button.on{background:#ffd23f;color:#141210}.tw-nav small{display:block;font-size:calc(var(--k)*10);font-weight:600;opacity:.75;text-transform:none;margin-top:calc(var(--k)*3)}'+
    '.tw-pane{position:relative;overflow:hidden;padding:calc(var(--k)*14)}.tw-pane[hidden]{display:none}'+
    '.tw-play{display:grid;grid-template-columns:1.25fr 1fr;gap:calc(var(--k)*16);height:100%;box-sizing:border-box}'+
    '.tw-arena{position:relative;border:calc(var(--k)*3) solid #141210;background:#141210;display:flex;flex-direction:column}'+
    '.tw-arena img{width:100%;display:block;aspect-ratio:16/9;object-fit:cover;opacity:.9}'+
    '.tw-arena .tw-an{position:absolute;left:0;right:0;top:calc(var(--k)*8);text-align:center;font:400 calc(var(--k)*24)/1 var(--display,Anton,Impact,sans-serif);text-transform:uppercase;text-shadow:0 calc(var(--k)*3) 0 #141210}'+
    '.tw-arena .tw-an small{display:block;font:700 calc(var(--k)*11) var(--mono);opacity:.85;margin-top:calc(var(--k)*3)}'+
    '.tw-modebtn{margin:calc(var(--k)*10) calc(var(--k)*10) 0;display:flex;align-items:center;gap:calc(var(--k)*12);background:#2e3550;border:calc(var(--k)*3) solid #f1ece2;padding:calc(var(--k)*8) calc(var(--k)*12);text-align:left}'+
    '.tw-modebtn b{font:400 calc(var(--k)*22)/1 var(--display,Anton,Impact,sans-serif);text-transform:uppercase}.tw-modebtn .tw-md{font-size:calc(var(--k)*11);opacity:.8;display:block;margin-top:calc(var(--k)*3)}'+
    '.tw-mi{flex:none;display:grid;place-items:center;width:calc(var(--k)*50);height:calc(var(--k)*50);background:#ffd23f;color:#141210;font:400 calc(var(--k)*20)/1 var(--display,Anton,Impact,sans-serif);border:calc(var(--k)*3) solid #141210}'+
    '.tw-go{margin:calc(var(--k)*10);flex:1;min-height:calc(var(--k)*64);background:linear-gradient(#ffe066,#f3b623);color:#141210!important;border:calc(var(--k)*4) solid #141210;box-shadow:0 calc(var(--k)*6) 0 #141210;font:400 calc(var(--k)*40)/1 var(--display,Anton,Impact,sans-serif)!important;text-transform:uppercase;letter-spacing:.04em;animation:twPulse 1.6s ease-in-out infinite}'+
    '.tw-go:active{transform:translateY(calc(var(--k)*4));box-shadow:0 calc(var(--k)*2) 0 #141210}'+
    '@keyframes twPulse{50%{filter:brightness(1.12)}}'+
    '.tw-side{display:flex;flex-direction:column;gap:calc(var(--k)*10);min-height:0}'+
    '.tw-h{font-size:calc(var(--k)*12);font-weight:800;text-transform:uppercase;letter-spacing:.06em;opacity:.8;display:flex;align-items:center;gap:calc(var(--k)*8)}'+
    '.tw-diff{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--k)*6)}.tw-diff button{border:calc(var(--k)*2) solid rgba(241,236,226,.4);background:transparent;padding:calc(var(--k)*8) 0;font-size:calc(var(--k)*12);font-weight:800}.tw-diff button.on{background:#f1ece2;color:#141210;border-color:#f1ece2}'+
    '.tw-slots{display:flex;gap:calc(var(--k)*6)}.tw-slots button{flex:1;border:calc(var(--k)*2) solid rgba(241,236,226,.4);background:transparent;padding:calc(var(--k)*6) 0;font-size:calc(var(--k)*12);font-weight:800}.tw-slots button.on{background:#3a8cff;border-color:#f1ece2}'+
    '.tw-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--k)*7)}'+
    '.tw-card{position:relative;aspect-ratio:5/6;border:calc(var(--k)*3) solid var(--rc,#9aa3ad);background:linear-gradient(#3a4466,#232842);padding:0;overflow:hidden;box-shadow:0 calc(var(--k)*3) 0 #141210;isolation:isolate}'+
    '.tw-card img{position:absolute;inset:4% 6% 22%;width:88%;height:74%;object-fit:contain;z-index:1}'+
    '.tw-card .tw-cn{position:absolute;left:0;right:0;bottom:0;z-index:2;background:rgba(20,18,16,.85);font-size:calc(var(--k)*10);font-weight:800;padding:calc(var(--k)*3) 0;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '.tw-card .tw-cc{position:absolute;left:calc(var(--k)*3);top:calc(var(--k)*3);z-index:3;width:calc(var(--k)*24);height:calc(var(--k)*24);border-radius:50%;background:#b072e0;border:calc(var(--k)*2) solid #141210;display:grid;place-items:center;font:400 calc(var(--k)*15)/1 var(--display,Anton,Impact,sans-serif);color:#fff}'+
    '.tw-card.r-r{--rc:#ff8a1e}.tw-card.r-e{--rc:#b072e0;background:linear-gradient(#4a3270,#24183a)}'+
    '.tw-card.r-l{--rc:transparent;background:linear-gradient(#5a4a1a,#201a10)}'+
    '.tw-card.r-l::before{content:"";position:absolute;inset:-50%;z-index:-1;background:conic-gradient(from 0deg,#ffd23f,#ff6a3d,#c86bff,#3fd0ff,#7dff9a,#ffd23f);animation:twSpin 3s linear infinite}'+
    '.tw-card.r-l::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,transparent 60%);background-size:300% 100%;animation:twShine 2.6s ease-in-out infinite}'+
    '.tw-card.r-l .tw-in2{position:absolute;inset:calc(var(--k)*3);z-index:0;background:linear-gradient(#5a4a1a,#201a10)}'+
    '@keyframes twSpin{to{transform:rotate(1turn)}}@keyframes twShine{0%{background-position:120% 0}60%,100%{background-position:-120% 0}}'+
    '.tw-card.sel{outline:calc(var(--k)*4) solid #ffd23f;outline-offset:calc(var(--k)*2);transform:translateY(calc(var(--k)*-4))}'+
    '.tw-card.dim{opacity:.45}'+
    '.tw-small .tw-card .tw-cn{display:none}.tw-small .tw-card .tw-cc{width:calc(var(--k)*18);height:calc(var(--k)*18);font-size:calc(var(--k)*11)}'+
    '.tw-avg{font-size:calc(var(--k)*12);opacity:.85}.tw-avg b{color:#d9b8f5}'+
    '.tw-modes{position:absolute;inset:0;z-index:5;background:rgba(14,15,23,.96);padding:calc(var(--k)*18);display:flex;flex-direction:column;gap:calc(var(--k)*12)}.tw-modes[hidden]{display:none}'+
    '.tw-modes h4{margin:0;font:400 calc(var(--k)*30)/1 var(--display,Anton,Impact,sans-serif);text-transform:uppercase;color:#ffd23f}'+
    '.tw-mg{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(var(--k)*12);flex:1}'+
    '.tw-mg button{display:flex;flex-direction:column;align-items:flex-start;gap:calc(var(--k)*8);border:calc(var(--k)*3) solid #141210;background:linear-gradient(#34406a,#1f2540);padding:calc(var(--k)*14);text-align:left;box-shadow:0 calc(var(--k)*5) 0 #141210}'+
    '.tw-mg button.on{background:linear-gradient(#5a4ab0,#2e2370);outline:calc(var(--k)*3) solid #ffd23f}'+
    '.tw-mg button b{font:400 calc(var(--k)*24)/1 var(--display,Anton,Impact,sans-serif);text-transform:uppercase}.tw-mg button span{font-size:calc(var(--k)*12);line-height:1.35;opacity:.85}'+
    '.tw-mg .tw-mi{width:calc(var(--k)*58);height:calc(var(--k)*58);font-size:calc(var(--k)*24)}'+
    '.tw-back{align-self:flex-start;border:calc(var(--k)*2) solid #f1ece2;background:transparent;padding:calc(var(--k)*8) calc(var(--k)*14);font-size:calc(var(--k)*13);font-weight:800}'+
    '.tw-deck{display:grid;grid-template-columns:calc(var(--k)*380) 1fr;gap:calc(var(--k)*16);height:100%;box-sizing:border-box}'+
    '.tw-deck .tw-card{aspect-ratio:1/1.02}.tw-deck .tw-col{display:flex;flex-direction:column;gap:calc(var(--k)*9);min-height:0}'+
    '.tw-coll{overflow-y:auto;min-height:0;padding:calc(var(--k)*6) calc(var(--k)*4) calc(var(--k)*10);grid-template-columns:repeat(5,1fr);align-content:start}'+
    '.tw-info{border:calc(var(--k)*2) solid rgba(241,236,226,.3);background:rgba(0,0,0,.3);padding:calc(var(--k)*8) calc(var(--k)*10);font-size:calc(var(--k)*12);line-height:1.4;min-height:calc(var(--k)*64)}'+
    '.tw-info b{font:400 calc(var(--k)*18)/1.1 var(--display,Anton,Impact,sans-serif);text-transform:uppercase}.tw-info .tw-rar{font-weight:800;margin-left:calc(var(--k)*6)}.tw-info .tw-st{opacity:.8}'+
    '.tw-help{font-size:calc(var(--k)*13);line-height:1.5;overflow-y:auto;height:100%;box-sizing:border-box;padding-right:calc(var(--k)*8)}.tw-help h5{margin:calc(var(--k)*8) 0 calc(var(--k)*2);font:400 calc(var(--k)*18)/1.1 var(--display,Anton,Impact,sans-serif);text-transform:uppercase;color:#ffd23f}.tw-help p{margin:0 0 calc(var(--k)*4)}'+
    '.tw-help kbd{font:700 calc(var(--k)*11) var(--mono);border:1px solid rgba(241,236,226,.5);padding:0 calc(var(--k)*4)}'+
    '.tw-ally{font-size:calc(var(--k)*11);opacity:.8}';
    document.head.appendChild(st)}
  function cardHtml(id,cls){var c=CARDS[id];return '<button type="button" class="tw-card r-'+c.rar+(cls?' '+cls:'')+'" data-twc="'+id+'" title="'+c.n+' · '+c.c+' énergie">'+(c.rar==='l'?'<span class="tw-in2"></span>':'')+'<img src="'+art(id)+'" alt=""><i class="tw-cc">'+c.c+'</i><span class="tw-cn">'+c.n+'</span></button>'}
  function arenaImg(md){var cv=document.createElement('canvas');cv.width=480;cv.height=270;var g=cv.getContext('2d');g.scale(.5,.5);var s0=S;S=null;field(g,arenaOf(trophies()),md,0);if(md!=='td'){[[190,140,0,0],[190,340,0,0],[105,240,0,1],[770,140,1,0],[770,340,1,0],[855,240,1,1]].forEach(function(a){tower(g,mkTower(a[2],a[3],a[0],a[1],1))})}
    S={tt:0};unit(g,null,330,150,0,'cos',1.3);unit(g,null,300,330,0,'tir',1.3);unit(g,null,640,330,1,'dra',1.3);unit(g,null,620,150,1,'pix',1.3);S=s0;return cv.toDataURL()}
  function info(id){if(!id||!CARDS[id])return '<span style="opacity:.7">Touche une carte pour voir ce qu\'elle fait.</span>';var c=CARDS[id],R=RAR[c.rar];
    var st=c.spell?(c.dmg?'Dégâts '+c.dmg+' · ':'')+'zone '+c.spl:'Vie '+c.hp+(c.dmg?' · dégâts '+c.dmg:'')+(c.cnt>1?' · ×'+c.cnt:'')+(c.rng>40?' · portée '+c.rng:' · corps à corps')+(c.fly?' · vole':'');
    return '<b>'+c.n+'</b><span class="tw-rar" style="color:'+R.col+'">'+R.n+'</span> · '+c.c+' énergie<br>'+c.d+'<br><span class="tw-st">'+st+'</span>'}
  function lobbyHtml(){var D=decks(),d=D.d[D.cur],M=MODES[VAR],t=trophies(),A=ARENAS[arenaOf(t)],on=PP.net&&PP.net.inRoom&&PP.net.inRoom()&&CT&&CT.mode==='online',guest=on&&!PP.net.isHost;
    var dif=[['easy','Facile'],['mid','Moyen'],['hard','Difficile'],['online','En ligne']].map(function(m){return '<button type="button" data-twd="'+m[0]+'" class="'+(CT&&CT.mode===m[0]?'on':'')+'">'+m[1]+'</button>'}).join('');
    var slots=[0,1,2].map(function(i){return '<button type="button" data-tws="'+i+'" class="'+(i===D.cur?'on':'')+'">Deck '+(i+1)+'</button>'}).join('');
    var h='<div class="tw-in"><div class="tw-top"><span class="tw-logo">Guerre des Tours</span><span class="tw-chip"><i class="tro"></i>'+t+'</span><span class="tw-chip">Arène · '+A.n+'</span><span class="tw-sp"></span><span class="tw-chip" title="Tours détruites en tout"><i></i>'+(PP.store('ag-tours-cr')||0)+'</span></div>'+
      '<nav class="tw-nav"><button type="button" data-twt="play" class="'+(TAB==='play'?'on':'')+'">Combat<small>modes</small></button><button type="button" data-twt="deck" class="'+(TAB==='deck'?'on':'')+'">Decks<small>tes cartes</small></button><button type="button" data-twt="help" class="'+(TAB==='help'?'on':'')+'">Règles<small>commandes</small></button></nav>';
    h+='<section class="tw-pane" '+(TAB==='play'?'':'hidden')+'><div class="tw-play"><div class="tw-arena"><img src="'+arenaImg(VAR)+'" alt=""><div class="tw-an">'+A.n+'<small>'+(on?(guest?'En ligne · l\'hôte choisit le mode':'En ligne · un contre un'):'Contre l\'ordinateur')+'</small></div>'+
      '<button type="button" class="tw-modebtn" data-twm="open"'+(guest?' disabled':'')+'><span class="tw-mi">'+M.s+'</span><span><b>'+M.n+' ›</b><span class="tw-md">'+M.d+'</span></span></button>'+
      '<button type="button" class="tw-go" data-twgo="1">'+(guest?'Prêt':'Combat')+'</button></div>'+
      '<div class="tw-side"><div class="tw-h">Adversaire</div><div class="tw-diff">'+dif+'</div>'+(VAR==='v2'&&!on?'<div class="tw-ally">En 2 contre 2, ton allié est joué par l\'ordi (niveau moyen).</div>':'')+
      '<div class="tw-h">Ton deck <span class="tw-avg">coût moyen <b>'+avgCost(d).toFixed(1).replace('.',',')+'</b></span></div><div class="tw-slots">'+slots+'</div><div class="tw-grid tw-small">'+d.map(function(k){return cardHtml(k)}).join('')+'</div>'+
      '<button type="button" class="tw-back" data-twt="deck">Modifier le deck</button></div></div>'+
      '<div class="tw-modes" hidden><h4>Choisis ton mode</h4><div class="tw-mg">'+Object.keys(MODES).map(function(k){var m=MODES[k];return '<button type="button" data-twm="'+k+'" class="'+(k===VAR?'on':'')+'"><span class="tw-mi">'+m.s+'</span><b>'+m.n+'</b><span>'+m.d+(k==='v2'&&on?' (contre l\'ordi seulement)':'')+'</span></button>'}).join('')+'</div><button type="button" class="tw-back" data-twm="close">Retour</button></div></section>';
    var rest=ALL.filter(function(k){return d.indexOf(k)<0}).sort(function(a,b){var o='lerc';return o.indexOf(CARDS[a].rar)-o.indexOf(CARDS[b].rar)||CARDS[a].c-CARDS[b].c});
    h+='<section class="tw-pane" '+(TAB==='deck'?'':'hidden')+'><div class="tw-deck"><div class="tw-col"><div class="tw-slots">'+slots+'</div><div class="tw-h">Deck '+(D.cur+1)+' <span class="tw-avg">coût moyen <b>'+avgCost(d).toFixed(1).replace('.',',')+'</b></span></div>'+
      '<div class="tw-grid">'+d.map(function(k){return cardHtml(k,(PICK===k?'sel':'')+' in-deck')}).join('')+'</div><div class="tw-info">'+info(PICK)+(PICK?'<br><i style="color:'+GOLD+'">'+(d.indexOf(PICK)>=0?'Touche une carte de la collection pour l\'échanger.':'Touche une carte de ton deck pour la remplacer.')+'</i>':'')+'</div>'+
      '<button type="button" class="tw-back" data-twt="play">← Retour au combat</button></div>'+
      '<div class="tw-col"><div class="tw-h">Collection · '+ALL.length+' cartes</div><div class="tw-grid tw-coll">'+rest.map(function(k){return cardHtml(k,PICK===k?'sel':'')}).join('')+'</div></div></div></section>';
    h+='<section class="tw-pane" '+(TAB==='help'?'':'hidden')+'><div class="tw-help">'+
      '<h5>But du jeu</h5><p>Détruis le <b>donjon</b> adverse (la grande tour du fond), ou plus de tours que l\'adversaire avant la fin des 3 minutes. Ton énergie remonte toute seule, chaque carte en coûte. Chaque <b>3e fois</b> que tu joues la même carte, elle sort en <b>surcharge</b> (+35 %).</p>'+
      '<h5>Les modes</h5>'+Object.keys(MODES).map(function(k){return '<p><b>'+MODES[k].n+'</b> : '+MODES[k].d+'</p>'}).join('')+
      '<h5>Raretés</h5><p>Communes (gris), rares (orange), épiques (violet) et <b style="color:'+GOLD+'">légendaires</b> : Dragonne, Spectre, Reine des orages et Nécromancienne. Une légendaire arrive avec une colonne de lumière et son nom à l\'écran.</p>'+
      '<h5>Commandes</h5><p><b>Doigt ou souris</b> : glisse une carte sur le terrain, ou touche une carte puis touche le terrain.</p>'+
      '<p><b>Clavier</b> : <kbd>1</kbd> à <kbd>4</kbd> choisir une carte, flèches ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> déplacer le viseur, <kbd>Espace</kbd> ou <kbd>Entrée</kbd> poser, <kbd>E</kbd> annuler.</p>'+
      '<p><b>Manette</b> : LB / RB changer de carte, stick gauche viseur, A poser, B annuler, Y emote.</p></div></section></div>';
    return h}
  function lobby(show){var C=CT;if(!C)return;var st=C.cv.parentNode;css();if(!LB||!st.contains(LB)){LB=document.createElement('div');LB.className='tw-lobby';LB.id='tw-lobby';st.appendChild(LB);
      LB.addEventListener('click',onLobby)}
    if(show===false){LB.hidden=true;return}LB.innerHTML=lobbyHtml();LB.hidden=false;C.hide()}
  function onLobby(e){var b=e.target.closest('button');if(!b||!LB.contains(b)||b.disabled)return;var C=CT,ds=b.dataset;e.preventDefault();
    /* téléphone : le premier appui dans l'accueil passe en plein écran (et en paysage) */
    if(document.body.classList.contains('pp-touch')&&window.PP_fs&&!ds.twgo){var stg=C.cv.parentNode;if(!PP_fs.isOn(stg))try{PP_fs.toggle(stg)}catch(x){}}
    if(ds.twgo){var D=decks();if(PP.net&&PP.net.inRoom()&&C.mode==='online'&&!PP.net.isHost)PP.net.send({t:'tw-deck',g:'tours',d:D.d[D.cur]});sfx.play('go');lobby(false);var sb=PP.$('tours-start');if(sb&&!sb.hidden)sb.click();else C.over('Guerre des Tours · en ligne','L\'hôte lance la partie.<br><button type="button" class="ghost" data-tw="menu">← Accueil</button>',false);return}
    if(ds.twt){TAB=ds.twt;PICK=null;sfx.play('ui');lobby(true);return}
    if(ds.twm){var pn=LB.querySelector('.tw-modes');if(ds.twm==='open'){pn.hidden=false;sfx.play('ui');return}if(ds.twm==='close'){pn.hidden=true;return}VAR=ds.twm;PP.store('ag-tours-var',VAR);sfx.play('pickup');if(S&&!C.running)fresh(C);lobby(true);return}
    if(ds.twd){var mb=document.querySelector('#v-tours .ag-modes .mode[data-m="'+ds.twd+'"]');sfx.play('ui');if(mb)mb.click();return}
    if(ds.tws){var D2=decks();D2.cur=+ds.tws;saveDecks(D2);PICK=null;sfx.play('tick');if(S&&!C.running)fresh(C);lobby(true);return}
    if(ds.twc){if(TAB!=='deck'){TAB='deck';PICK=ds.twc;lobby(true);return}var D3=decks(),dk=D3.d[D3.cur],k=ds.twc,inD=dk.indexOf(k)>=0;
      if(PICK&&PICK!==k){var pIn=dk.indexOf(PICK)>=0;if(pIn!==inD){var a=inD?k:PICK,n=inD?PICK:k;dk[dk.indexOf(a)]=n;saveDecks(D3);PICK=null;sfx.play('pickup');if(S&&!C.running)fresh(C);lobby(true);return}}
      PICK=PICK===k?null:k;sfx.play('tick');lobby(true)}}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tw="menu"]');if(!b||!CT||PP.cur()!=='tours')return;e.preventDefault();CT.stop();lobby(true)});
  /* en plein écran sur téléphone : on tourne en paysage */
  document.addEventListener('pp-fs',function(e){var st=e.detail;if(!st||!st.closest||!st.closest('#v-tours'))return;try{var o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(function(){})}catch(x){}st.classList.add('rot-hint')});

  /* ---------- commandes du joueur (local ou invité en ligne) ---------- */
  function sideOk(team,c,x){return c.spell||(team?x>RX+22:x<RX-22)}
  function tryPlace(U,x,y){var p=me(),team=PT[p];if(U.sel<0||y>BOTY+6||y<TOPY-6)return false;var id=S.hand[p][U.sel],c=CARDS[id];
    if(S.e[p]<c.c){U.warn=1;U.wok=0;U.wteam=p;U.wtxt='Pas assez d\'énergie';sfx.play('lose');return false}
    if(!sideOk(team,c,x)){U.warn=1;U.wok=0;U.wteam=p;U.wtxt='Pose tes troupes de ton côté ('+(team?'à droite':'à gauche')+' de la rivière)';sfx.play('lose');return false}
    if(LOC){PP.net.send({t:'tw-play',g:'tours',i:U.sel,x:x,y:y});U.sel=-1;return true}
    if(play(0,U.sel,x,y)){U.sel=-1;return true}return false}
  function ptr(C,t,x,y){var U=LOC||S,p=me();U.mx=x;U.my=y;if(t==='move'){if(U.kc)U.kc.on=false;return}
    if(!C.running||S.over)return;
    if(t==='up'){if(U.drag){U.drag=false;if(y<BOTY+6&&cardAt(x,y)<0)tryPlace(U,x,y)}return}
    if(t!=='down')return;
    var em=emoAt(x,y);if(em>=0){if(LOC)PP.net.send({t:'tw-emo',g:'tours',i:em});else{say(0,EMO[em]);if(!S.duel&&Math.random()<.5)setTimeout(function(){if(S&&!S.over)say(1,EMO[Math.floor(Math.random()*4)])},900)}sfx.play('ui');return}
    var ci=cardAt(x,y);if(ci>=0){U.sel=U.sel===ci&&!U.drag?-1:ci;U.drag=U.sel>=0;sfx.play('tick');return}
    tryPlace(U,x,y)}
  function keyIn(C,code){var U=LOC||S,p=me(),team=PT[p];if(!C.running||!S||S.over)return;var m=/^(Digit|Numpad)([1-4])$/.exec(code);
    if(m){var i=+m[2]-1;U.sel=U.sel===i?-1:i;sfx.play('tick');return}
    if(code==='Escape'||code==='KeyE'){U.sel=-1;return}
    if(code==='KeyC'||code==='ShiftLeft'||code==='ShiftRight'){var dir=code==='KeyC'?-1:1;U.sel=U.sel<0?(dir>0?0:3):(U.sel+dir+4)%4;if(!U.kc.on){U.kc.on=true;U.kc.x=team?660:300;U.kc.y=240}sfx.play('tick');return}
    if(code==='KeyR'||code==='KeyF'){var em=Math.floor(Math.random()*4);if(LOC)PP.net.send({t:'tw-emo',g:'tours',i:em});else say(0,EMO[em]);sfx.play('ui');return}
    if(code==='Space'||code==='Enter'||code==='NumpadEnter'){if(U.sel<0){U.sel=0;if(!U.kc.on){U.kc.on=true;U.kc.x=team?660:300;U.kc.y=240}sfx.play('tick');return}if(!U.kc.on){U.kc.on=true;U.kc.x=team?660:300;U.kc.y=240;return}tryPlace(U,U.kc.x,U.kc.y)}}
  function moveCursor(C,U,dt){var K=C.keys,dx=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA||K.KeyQ?1:0),dy=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW||K.KeyZ?1:0);
    if(!dx&&!dy)return;var team=PT[me()];if(!U.kc.on){U.kc.on=true;U.kc.x=team?660:300;U.kc.y=240}U.kc.x=Math.max(50,Math.min(910,U.kc.x+dx*330*dt));U.kc.y=Math.max(TOPY,Math.min(BOTY,U.kc.y+dy*330*dt))}

  PP.arcade({id:'tours',
    duo:{j1:{},j2:{},raw:1,sides:['camp bleu, à gauche','camp rouge, à droite'],skip:['ai','L','dn'],
      local:function(C,code){if(LOC)keyIn(C,code)},
      get:function(){var o={};for(var k in S)if(k!=='L'&&k!=='ai'&&k!=='dn'&&k!=='kc')o[k]=S[k];o.u=S.u.map(function(u){var c={};for(var k in u)if(k!=='c'&&k!=='tg')c[k]=u[k];if(u.tg)c.tg={x:u.tg.x,y:u.tg.y};return c});o.tw=S.tw.map(function(t){var c={};for(var k in t)if(k!=='c')c[k]=t[k];return c});return o},
      set:function(s){s.u.forEach(function(u){u.c=CARDS[u.id]});s.tw.forEach(function(t){t.c={}});s.kc=S&&S.kc||{x:660,y:240,on:false};S=s}},duoSolo:'mid',
    setup:function(C){CT=C;LOC=null;RDECK=null;if(C.mode==='online'&&PP.net.inRoom()){if(!PP.net.isHost){LOC={sel:-1,mx:0,my:0,warn:0,kc:{x:660,y:240,on:false},drag:false};PP.net.send({t:'tw-deck',g:'tours',d:myDeck()})}
        C.listen(function(m,from){if(m.g!=='tours'||!PP.net.isHost)return;var p2=PP.net.players[1];if(!p2||from!==p2.id)return;
          if(m.t==='tw-deck'&&Array.isArray(m.d)&&m.d.length>=7)RDECK=m.d.filter(function(k){return ALL.indexOf(k)>=0}).slice(0,8);
          if(!S||!S.duel||S.over||!C.running)return;
          if(m.t==='tw-play'){var i=m.i|0,id=S.hand[1][i],c=CARDS[id];if(!c||S.e[1]<c.c)return;if(!c.spell&&m.x<RX+22)return;play(1,i,+m.x,+m.y)}
          if(m.t==='tw-emo')say(1,EMO[m.i|0]||EMO[0])})}
      fresh(C);C.keysText('Glisse une carte sur ton côté du terrain (ou touche la carte puis le terrain) · <kbd>1</kbd>–<kbd>4</kbd> et flèches + <kbd>Espace</kbd> au clavier · manette : LB/RB carte, A poser');
      lobby(true)},
    start:function(C){fresh(C);lobby(false)},
    close:function(){if(LB)LB.hidden=true},
    key:function(C,code,down){if(!down||LOC)return;keyIn(C,code)},
    mouse:function(C,t,x,y){ptr(C,t,x,y)},
    step:function(C,dt){try{stepIn(C,dt)}catch(e){console.error(e)}},
    draw:function(C,dt){try{drawIn(C,dt)}catch(e){console.error(e)}}
  });
  function stepIn(C,dt){S.tt+=dt;S.warn=Math.max(0,S.warn-dt);S.em.forEach(function(e){e.t-=dt});S.em=S.em.filter(function(e){return e.t>0});if(S.ban){S.ban.t-=dt;if(S.ban.t<=0)S.ban=null}
      S.last.forEach(function(l){if(l)l.t-=dt});if(!S.dn)S.dn=[];S.dn.forEach(function(n){n.t-=dt;n.y-=dt*30});S.dn=S.dn.filter(function(n){return n.t>0});
      var x2=S.md==='x3'?3:(S.t<60||S.sd&&S.md!=='ms')?2:1;if(S.md==='x3'&&(S.t<60||S.sd))x2=3;if(x2>1&&!S.x2&&S.md!=='x3'){S.x2=true;C.pop('ÉNERGIE ×2',PUR,'54px');sfx.play('boost')}
      var rate=x2/2.4;for(var p=0;p<S.np;p++)S.e[p]=Math.min(10,S.e[p]+dt*rate);
      if(!S.duel)ai(C,1,dt);if(S.np===4){ai(C,2,dt);ai(C,3,dt)}
      S.u.forEach(function(u){if(u.alive)stepUnit(C,u,dt)});S.tw.forEach(function(t){stepTower(C,t,dt)});
      /* les troupes ne se marchent pas dessus (les volants passent au-dessus) */
      for(var i=0;i<S.u.length;i++)for(var j=i+1;j<S.u.length;j++){var a=S.u[i],b=S.u[j];if(!a.alive||!b.alive||!!a.c.fly!==!!b.c.fly)continue;var dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r-2;if(d<m&&d>0){var pp=(m-d)/2,nx=dx/d,ny=dy/d;if(a.c.sp){a.x-=nx*pp;a.y-=ny*pp}if(b.c.sp){b.x+=nx*pp;b.y+=ny*pp}}}
      S.u.forEach(function(u){u.y=Math.max(TOPY+6,Math.min(BOTY-6,u.y))});S.u=S.u.filter(function(u){return u.alive});
      S.fx.forEach(function(f){f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt}if(f.k==='met'&&f.t<=0&&!f.done){f.done=1;var c=CARDS[f.id],K=f.K||1;
          if(c.fz){var rad=c.spl*(K>1?1.2:1);S.u.forEach(function(u){if(u.alive&&u.team!==f.team&&Math.hypot(u.x-f.x,u.y-f.y)<rad+u.r)u.fz=c.fz*K});S.tw.forEach(function(t){if(t.alive&&t.team!==f.team&&Math.hypot(t.x-f.x,t.y-f.y)<rad+t.r)t.fz=c.fz*K*.6});S.fx.push({k:'boom',x:f.x,y:f.y,t:.5,r:rad,ice:1});sfx.play('ui')}
          else if(c.bolt){var cand=S.u.filter(function(u){return u.alive&&u.team!==f.team&&Math.hypot(u.x-f.x,u.y-f.y)<c.spl+u.r}).concat(S.tw.filter(function(t){return t.alive&&t.team!==f.team&&Math.hypot(t.x-f.x,t.y-f.y)<c.spl+t.r}));cand.sort(function(a,b){return b.hp-a.hp});cand.slice(0,c.bolt).forEach(function(o){S.fx.push({k:'shot',x:o.x+(Math.random()-.5)*40,y:o.y-240,x2:o.x,y2:o.y,t:.22,c:YEL});hurt(C,o,c.dmg*K*(o.tw?.4:1))});S.fx.push({k:'ring',x:f.x,y:f.y,t:.35,c:YEL});C.shake(5);sfx.play('hit')}
          else{blast(C,f.team,f.x,f.y,c.spl,c.dmg*K);S.fx.push({k:'boom',x:f.x,y:f.y,t:.4,r:c.spl});C.shake(6);sfx.play('hit')}}});S.fx=S.fx.filter(function(f){return f.t>0});
      if(S.over)return;S.t-=dt;
      if(S.t<=0){var c0=crowns(0),c1=crowns(1);if(!S.sd||S.md==='ms'&&!S.ot){if(c0!==c1)finish(C,c0>c1?1:-1);else if(S.md==='ms'){var h0=0,h1=0;S.tw.forEach(function(t){if(t.team)h1+=t.hp/t.max;else h0+=t.hp/t.max});finish(C,Math.abs(h0-h1)<.02?0:h0>h1?1:-1)}else{S.sd=true;S.ot=true;S.t=60;C.pop(S.md==='td'?'PROLONGATION : PROCHAIN TOUCHDOWN !':'PROLONGATION !',YEL,'50px');sfx.play('go')}}
        else{var g0=0,g1=0;S.tw.forEach(function(t){if(t.team)g1+=t.hp/t.max;else g0+=t.hp/t.max});finish(C,S.md==='td'||Math.abs(g0-g1)<.02?0:g0>g1?1:-1)}}
      var tm=Math.max(0,Math.ceil(S.t)),lab=S.md==='td'?'Touchdowns ':'Tours détruites ';C.hud('<span>'+MODES[S.md].n+'</span><span>'+(S.ot?'Prolongation':'Temps')+' <b>'+Math.floor(tm/60)+':'+('0'+tm%60).slice(-2)+'</b></span><span>'+lab+(S.duel?'J1 ':'')+'<b>'+crowns(0)+' – '+crowns(1)+'</b>'+(S.duel?' J2':'')+'</span>')}
  function drawIn(C,dt){var g=C.g;if(!S)fresh(C);if(C.running&&LB&&!LB.hidden)LB.hidden=true;var ME=me(),TM=PT[ME],U=LOC||S,SEL=U.sel;if(!U.kc)U.kc={x:300,y:240,on:false};
      if(C.running&&!S.over)moveCursor(C,U,dt||0);var KC=U.kc.on,MX=KC?U.kc.x:U.mx,MY=KC?U.kc.y:U.my;
      field(g,S.ar,S.md,S.tt);
      /* zone où tu peux poser */
      if(SEL>=0&&C.running){var c=CARDS[S.hand[ME][SEL]];if(c){g.fillStyle='rgba(243,198,35,.13)';if(c.spell)g.fillRect(40,TOPY-10,W-80,BOTY-TOPY+20);else if(TM)g.fillRect(RX+20,TOPY-10,W-RX-60,BOTY-TOPY+20);else g.fillRect(40,TOPY-10,RX-60,BOTY-TOPY+20);
        if(MY>TOPY-6&&MY<BOTY+6){var ok=sideOk(TM,c,MX);g.globalAlpha=.6;if(c.spell){g.strokeStyle=ok?YEL:RED;g.lineWidth=3;g.setLineDash([7,6]);g.beginPath();g.arc(MX,MY,c.spl,0,7);g.stroke();g.setLineDash([])}else{unit(g,null,MX,MY,TM,S.hand[ME][SEL]);if(c.rng>40){g.strokeStyle='rgba(241,236,226,.6)';g.lineWidth=2;g.setLineDash([5,6]);g.beginPath();g.arc(MX,MY,c.rng,0,7);g.stroke();g.setLineDash([])}if(!ok){g.strokeStyle=RED;g.lineWidth=5;g.beginPath();g.moveTo(MX-14,MY-14);g.lineTo(MX+14,MY+14);g.moveTo(MX+14,MY-14);g.lineTo(MX-14,MY+14);g.stroke()}}g.globalAlpha=1}}}
      if(KC&&C.running){g.strokeStyle=YEL;g.lineWidth=3;g.beginPath();g.arc(MX,MY,14,0,7);g.moveTo(MX-22,MY);g.lineTo(MX-8,MY);g.moveTo(MX+8,MY);g.lineTo(MX+22,MY);g.moveTo(MX,MY-22);g.lineTo(MX,MY-8);g.moveTo(MX,MY+8);g.lineTo(MX,MY+22);g.stroke()}
      S.tw.forEach(function(t){tower(g,t);if(t.alive&&t.fz>0){g.fillStyle='rgba(159,216,255,.5)';ag.rr(g,t.x-t.r-3,t.y-t.r-3,t.r*2+6,t.r*2+6,6);g.fill()}});
      /* légendaire : colonne de lumière sous la troupe qui arrive */
      S.fx.forEach(function(f){if(f.k!=='leg')return;var q=1-f.t/1.4,al=Math.min(1,f.t*2);var gr=g.createLinearGradient(0,0,0,f.y);gr.addColorStop(0,'rgba(255,210,63,0)');gr.addColorStop(1,'rgba(255,230,140,'+(.75*al)+')');g.fillStyle=gr;var bw=34*(1-q*.6);g.fillRect(f.x-bw,0,bw*2,f.y);
        for(var k=0;k<3;k++){var rq=(q*1.4+k*.22)%1;g.strokeStyle='rgba(255,210,63,'+((1-rq)*al)+')';g.lineWidth=4;g.beginPath();g.ellipse(f.x,f.y+6,20+rq*90,(20+rq*90)*.42,0,0,7);g.stroke()}});
      S.u.slice().sort(function(a,b){return (a.c.fly?1e4:0)+a.y-((b.c.fly?1e4:0)+b.y)}).forEach(function(u){var bob=u.c.sp&&u.cd<u.c.cd-.2?Math.sin(u.an)*1.5:0,al=1,sc=1,yy=0;
        if(u.dep>0){var q=u.dep/(u.dep0||.7);al=1-q*.7;yy=-q*q*90;sc=1+q*.4}if(hidden(u))al*=u.team===TM?.45:.13;
        g.globalAlpha=al;if(sc!==1){g.save();g.translate(u.x,u.y+yy);g.scale(sc,sc);g.translate(-u.x,-u.y);unit(g,u,u.x,u.y,u.team,u.id,1,u.dir);g.restore()}else unit(g,u,u.x,u.y+bob,u.team,u.id,1,u.dir);g.globalAlpha=1;
        if(u.dep<=0&&u.hp<u.max&&!(hidden(u)&&u.team!==TM))bar(g,u.x,u.y-u.r-11-(u.c.fly?14:0),Math.max(20,u.r*2),u.hp/u.max,u.team)});
      S.fx.forEach(function(f){if(f.k==='shot'){g.strokeStyle=f.c;g.globalAlpha=Math.min(1,f.t/.14);g.lineWidth=3;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.x2,f.y2);g.stroke();g.globalAlpha=1}
        else if(f.k==='ring'){g.strokeStyle=f.c;g.globalAlpha=Math.max(0,f.t/.35);g.lineWidth=3;g.beginPath();g.arc(f.x,f.y,Math.max(1,(1-f.t/.35)*34+6),0,7);g.stroke();g.globalAlpha=1}
        else if(f.k==='p'){g.fillStyle=f.c;g.globalAlpha=Math.min(1,f.t*2);g.fillRect(f.x,f.y,5,5);g.globalAlpha=1}
        else if(f.k==='zap'){g.strokeStyle='#bfe6ff';g.globalAlpha=Math.min(1,f.t/.12);g.lineWidth=3;g.beginPath();f.pts.forEach(function(pt,i){if(!i){g.moveTo(pt[0],pt[1]);return}var p0=f.pts[i-1];for(var s=1;s<=4;s++){var k=s/4;g.lineTo(p0[0]+(pt[0]-p0[0])*k+(s<4?(Math.random()-.5)*14:0),p0[1]+(pt[1]-p0[1])*k+(s<4?(Math.random()-.5)*14:0))}});g.stroke();g.strokeStyle='#fff';g.lineWidth=1;g.stroke();g.globalAlpha=1}
        else if(f.k==='fire'){var q2=1-f.t/.3;g.fillStyle='rgba(255,138,30,'+(1-q2)*.85+')';for(var s3=0;s3<5;s3++){var kk=Math.min(1,q2*1.6)*(s3+1)/5;g.beginPath();g.arc(f.x+(f.x2-f.x)*kk,f.y+(f.y2-f.y)*kk,4+s3*2.2,0,7);g.fill()}}
        else if(f.k==='crown'){var q3=1-f.t/1.2;g.globalAlpha=Math.min(1,f.t*2);g.fillStyle=f.team?RED:YEL;var cy=f.y-30-q3*60,cx=f.x;g.beginPath();g.moveTo(cx-18,cy+12);g.lineTo(cx-18,cy-8);g.lineTo(cx-9,cy+2);g.lineTo(cx,cy-12);g.lineTo(cx+9,cy+2);g.lineTo(cx+18,cy-8);g.lineTo(cx+18,cy+12);g.closePath();g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.globalAlpha=1}
        else if(f.k==='met'&&f.id!=='met'){g.strokeStyle=f.id==='gel'?'#9fd8ff':YEL;g.lineWidth=3;g.setLineDash([6,6]);g.beginPath();g.arc(f.x,f.y,CARDS[f.id].spl,0,7);g.stroke();g.setLineDash([])}
        else if(f.k==='met'){var k=1-f.t/.7;g.fillStyle='rgba(20,18,16,.3)';g.beginPath();g.ellipse(f.x,f.y,30*k+6,12*k+3,0,0,7);g.fill();g.fillStyle='#ff8a1e';g.beginPath();g.arc(f.x+(1-k)*120,f.y-(1-k)*260,13,0,7);g.fill();g.fillStyle=YEL;g.beginPath();g.arc(f.x+(1-k)*120-3,f.y-(1-k)*260-3,6,0,7);g.fill()}
        else if(f.k==='boom'&&f.ice){var qi=1-f.t/.5;g.fillStyle='rgba(159,216,255,'+(1-qi)*.6+')';g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill();g.strokeStyle='#fff';g.globalAlpha=1-qi;g.lineWidth=3;g.beginPath();g.arc(f.x,f.y,Math.max(1,f.r*(.6+qi*.4)),0,7);g.stroke();g.globalAlpha=1}
        else if(f.k==='boom'){var q=1-f.t/.4;g.fillStyle='rgba(255,138,30,'+(1-q)*.8+')';g.beginPath();g.arc(f.x,f.y,Math.max(1,f.r*(.4+q*.7)),0,7);g.fill();g.strokeStyle=YEL;g.globalAlpha=1-q;g.lineWidth=4;g.beginPath();g.arc(f.x,f.y,Math.max(1,f.r*(.5+q*.7)),0,7);g.stroke();g.globalAlpha=1}});
      (S.dn||[]).forEach(function(n){g.globalAlpha=Math.min(1,n.t*2.5);ag.mono(g,String(n.v),n.x,n.y,12,'#fff');g.globalAlpha=1});
      /* 2 contre 2 : la dernière carte jouée par chacun */
      if(S.np===4)S.last.forEach(function(l,p){if(!l||l.t<=0)return;g.globalAlpha=Math.min(1,l.t);var nm=p===0?'TOI':p===2?'ALLIÉ':'ORDI '+(p===1?1:2);ag.mono(g,nm+' · '+CARDS[l.id].n.toUpperCase(),l.x,l.y-34,10,PT[p]?'#ffb3a6':'#a9cfff');g.globalAlpha=1});
      /* bandeau du haut : temps, score */
      var tm=Math.max(0,Math.ceil(S.t)),hot=S.ot||S.t<60||S.md==='x3';g.fillStyle=hot?RED:INK;ag.rr(g,W/2-62,6,124,28,6);g.fill();ag.mono(g,(S.ot?'PROL. ':'')+Math.floor(tm/60)+':'+('0'+tm%60).slice(-2)+(S.md==='x3'?' ×3':S.t<60||S.ot?' ×2':''),W/2,20,13,CR);
      ag.mono(g,MODES[S.md].n.toUpperCase(),W/2,42,9,'rgba(241,236,226,.75)');
      var sc0=crowns(0),sc1=crowns(1);[[0,180],[1,780]].forEach(function(z){var n=z[0]?sc1:sc0;for(var i=0;i<3;i++){var cx=z[1]-24+i*24,cy=20,col=i<n?(z[0]?RED:YEL):'rgba(241,236,226,.2)';g.fillStyle=col;g.beginPath();g.moveTo(cx-9,cy+7);g.lineTo(cx-9,cy-5);g.lineTo(cx-4,cy+1);g.lineTo(cx,cy-8);g.lineTo(cx+4,cy+1);g.lineTo(cx+9,cy-5);g.lineTo(cx+9,cy+7);g.closePath();g.fill()}});
      if(S.duel||LOC){var pl=PP.net.players;ag.mono(g,TM?String(pl[0]?pl[0].name:'J1').toUpperCase():'TOI',70,20,12,BLU);ag.mono(g,TM?'TOI':String(pl[1]?pl[1].name:'J2').toUpperCase(),720,20,12,RED,'right')}else{ag.mono(g,S.np===4?'TOI + ALLIÉ':'TOI',80,20,12,BLU);ag.mono(g,S.np===4?'ORDI ×2':'ORDI',720,20,12,RED,'right')}
      /* bas : énergie et cartes */
      g.fillStyle=INK;g.fillRect(0,444,W,96);var e=S.e[ME];
      var nx=S.deck[ME][0];ag.mono(g,'SUIVANTE',46,458,9,'rgba(241,236,226,.7)');if(nx){g.fillStyle='#2e3550';ag.rr(g,16,468,60,60,7);g.fill();g.strokeStyle=RAR[CARDS[nx].rar].col;g.lineWidth=2.5;g.stroke();unit(g,null,46,498,TM,nx,CARDS[nx].r>16?.6:.75)}
      for(var ci=0;ci<4;ci++){var id=S.hand[ME][ci],cc=CARDS[id];if(!cc)continue;var x=CX+ci*(CW+CG),sel=SEL===ci,can=e>=cc.c,y=CY-(sel?10:0),rc=RAR[cc.rar].col;
        g.fillStyle='rgba(0,0,0,.4)';ag.rr(g,x+3,CY+4,CW,CH,8);g.fill();
        if(cc.rar==='l'){var hue=(S.tt*120)%360;g.fillStyle='hsl('+hue+',90%,60%)';ag.rr(g,x-3,y-3,CW+6,CH+6,10);g.fill()}
        g.fillStyle=can?(cc.rar==='l'?'#3a2f12':cc.rar==='e'?'#3a2856':'#2e3550'):'#3a3a40';ag.rr(g,x,y,CW,CH,8);g.fill();g.strokeStyle=sel?YEL:rc;g.lineWidth=sel?4:3;g.stroke();
        g.save();ag.rr(g,x,y,CW,CH,8);g.clip();g.globalAlpha=can?1:.5;unit(g,null,x+CW/2,y+32,TM,id,cc.r>16?.75:cc.spell?1.1:1.1);
        if(cc.rar==='l'){var sh=((S.tt*.5)%1.6-.3)*CW*1.6;var gr=g.createLinearGradient(x+sh-30,y,x+sh+30,y+CH);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x,y,CW,CH)}
        g.restore();
        g.fillStyle='rgba(20,18,16,.8)';g.fillRect(x+2,y+CH-17,CW-4,15);ag.mono(g,cc.n.toUpperCase(),x+CW/2,y+CH-9,cc.n.length>11?8:10,can?CR:'#9a948a');
        var pn=(S.cnt[ME][id]||0)%3;for(var pp=0;pp<2;pp++){g.fillStyle=pp<pn?YEL:'rgba(241,236,226,.25)';g.beginPath();g.arc(x+CW-26+pp*11,y+11,4,0,7);g.fill()}if(pn===2){g.strokeStyle=YEL;g.lineWidth=3;g.setLineDash([5,4]);ag.rr(g,x+3,y+3,CW-6,CH-6,6);g.stroke();g.setLineDash([])}
        g.fillStyle=PUR;g.beginPath();g.arc(x+14,y+14,12,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();ag.txt(g,String(cc.c),x+14,y+15,17,'#fff');
        if(!can){var need=cc.c-e;g.fillStyle='rgba(176,114,224,.35)';g.fillRect(x+2,y+2+(CH-4)*(1-Math.min(1,e/cc.c)),CW-4,(CH-4)*Math.min(1,e/cc.c))}}
      /* jauge d'énergie sous les cartes */
      var ex0=CX,ew=4*CW+3*CG,ey=CY+CH+4;g.fillStyle='#2a2630';ag.rr(g,ex0,ey,ew,10,5);g.fill();var gg=g.createLinearGradient(ex0,0,ex0+ew,0);gg.addColorStop(0,'#d36bff');gg.addColorStop(1,'#8a3fd0');g.fillStyle=gg;ag.rr(g,ex0,ey,Math.max(10,ew*e/10),10,5);g.fill();
      g.strokeStyle='rgba(20,18,16,.8)';g.lineWidth=2;for(var s=1;s<10;s++){g.beginPath();g.moveTo(ex0+ew*s/10,ey);g.lineTo(ex0+ew*s/10,ey+10);g.stroke()}
      g.fillStyle=PUR;g.beginPath();g.arc(ex0+ew+20,ey-14,17,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();ag.txt(g,String(Math.floor(e)),ex0+ew+20,ey-13,22,'#fff');
      /* infos de la carte choisie ou de l'allié */
      var ix=596;if(SEL>=0&&S.hand[ME][SEL]){var sc2=CARDS[S.hand[ME][SEL]];ag.mono(g,sc2.n.toUpperCase(),ix,462,12,RAR[sc2.rar].col,'left');ag.mono(g,RAR[sc2.rar].n,ix,478,10,'rgba(241,236,226,.6)','left');
        g.font='600 10px "IBM Plex Mono", monospace';var words=sc2.d.split(' '),line='',ly=496;g.fillStyle=CR;g.textAlign='left';words.forEach(function(w){if(g.measureText(line+w).width>236){g.fillText(line,ix,ly);ly+=13;line=''}line+=w+' '});if(ly<536)g.fillText(line,ix,ly)}
      else if(S.np===4){ag.mono(g,'ALLIÉ',ix,462,11,'#a9cfff','left');g.fillStyle='#2a2630';ag.rr(g,ix,474,200,8,4);g.fill();g.fillStyle=PUR;ag.rr(g,ix,474,200*S.e[2]/10,8,4);g.fill();var la=S.last[2];ag.mono(g,la?'a joué : '+CARDS[la.id].n:'prépare son attaque',ix,498,10,CR,'left')}
      else ag.mono(g,KC?'A / Espace : poser · LB RB : carte':'Glisse une carte sur le terrain',ix,490,10,'rgba(241,236,226,.55)','left');
      for(var eb=0;eb<4;eb++){var ebx=EB.x+(eb%2)*(EB.w+4),eby=EB.y+Math.floor(eb/2)*(EB.h+4);g.fillStyle='#2e2a30';ag.rr(g,ebx,eby,EB.w,EB.h,6);g.fill();g.strokeStyle='rgba(241,236,226,.4)';g.lineWidth=1.5;g.stroke();ag.mono(g,['BRAVO','HAHA','AÏE','GG'][eb],ebx+EB.w/2,eby+EB.h/2,9,CR)}
      S.em.forEach(function(e){var k=S.tw.filter(function(t){return t.team===e.team&&t.king})[0]||{x:e.team?880:80,y:240},bx=k.x+(e.team?-10:10),by=k.y-62;g.globalAlpha=Math.min(1,e.t*2);g.font='700 13px "IBM Plex Mono", monospace';var tw2=g.measureText(e.txt).width+18;bx=Math.max(48+tw2/2,Math.min(W-48-tw2/2,bx));g.fillStyle='#fbf8f1';ag.rr(g,bx-tw2/2,by-14,tw2,28,8);g.fill();g.strokeStyle=INK;g.lineWidth=2.5;g.stroke();g.beginPath();g.moveTo(bx-6,by+14);g.lineTo(bx,by+23);g.lineTo(bx+6,by+14);g.closePath();g.fill();ag.mono(g,e.txt,bx,by,13,e.team?RED:BLU);g.globalAlpha=1});
      /* bandeau « LÉGENDAIRE » */
      if(S.ban){var bt=S.ban.t,inq=Math.min(1,(2.4-bt)*4),outq=Math.min(1,bt*3),al2=Math.min(inq,outq),by2=118,bxo=(1-inq)*(S.ban.team?260:-260);g.globalAlpha=al2;
        g.fillStyle='rgba(20,18,16,.82)';g.beginPath();g.moveTo(W/2-250+bxo,by2-30);g.lineTo(W/2+270+bxo,by2-30);g.lineTo(W/2+250+bxo,by2+30);g.lineTo(W/2-270+bxo,by2+30);g.closePath();g.fill();
        var lg=g.createLinearGradient(W/2-260,0,W/2+260,0),hh=(S.tt*200)%360;lg.addColorStop(0,'hsl('+hh+',90%,60%)');lg.addColorStop(.5,GOLD);lg.addColorStop(1,'hsl('+((hh+180)%360)+',90%,60%)');g.strokeStyle=lg;g.lineWidth=4;g.stroke();
        ag.mono(g,'★ LÉGENDAIRE ★',W/2+bxo,by2-14,12,GOLD);ag.txt(g,S.ban.txt,W/2+bxo,by2+10,30,S.ban.team?'#ffb3a6':'#cfe3ff');g.globalAlpha=1}
      if(LOC&&LOC.warn>0){LOC.warn=Math.max(0,LOC.warn-1/60);g.globalAlpha=Math.min(1,LOC.warn*2);g.fillStyle=RED;ag.rr(g,W/2-230,400,460,28,6);g.fill();ag.mono(g,LOC.wtxt,W/2,414,12,'#fff');g.globalAlpha=1}
      else if(S.warn>0&&(!S.duel&&!LOC||(S.wteam==null?0:S.wteam)===ME)){g.globalAlpha=Math.min(1,S.warn*2);g.fillStyle=S.wok?'#b8860b':RED;ag.rr(g,W/2-230,400,460,28,6);g.fill();ag.mono(g,S.wtxt,W/2,414,12,'#fff');g.globalAlpha=1}}
})();

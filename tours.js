/* Pixel Pause — Guerre des Tours : duel de cartes en temps réel, jeu original.
   v3 (décembre 2026) : tout en 3D et en paysage. Ce fichier contient les règles, les bots, l'accueil et les commandes ;
   tours-persos.js contient les personnages et leurs animations, tours3d.js dessine l'arène, les effets et les émotes.
   Solo contre l'ordi, 1 contre 1 et 2 contre 2 entre amis dans un salon (bots à la place des absents). */
(function(){
  'use strict';
  var sfx=PP.sfx,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3a8cff',PUR='#b072e0',GOLD='#ffd23f',W=960,H=540,R3=window.TW3;
  var RX=480,LANES=[140,340],TOPY=46,BOTY=434,EZ=[66,894];
  var RAR={c:{n:'Commune',col:'#b9c2cc'},r:{n:'Rare',col:'#ff9a3a'},e:{n:'Épique',col:'#c98bff'},l:{n:'Légendaire',col:GOLD}};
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
  /* wu : moment où le coup porte (calé sur l'animation), vs : vitesse du projectile */
  var WU={pix:.2,cos:.2,osl:.2,lan:.21,tir:.25,mag:.26,soi:.26,nec:.26,rei:.26,gue:.19,can:.18,bel:.2,frm:.15,col:.31,dra:.32,spe:.2},VS={tir:560,gue:1500,mag:400,soi:420,nec:380,can:560,gar:640,cap:520};
  var ALL=Object.keys(CARDS).filter(function(k){return !CARDS[k].token});
  var MODES={
    v1:{n:'1 contre 1',s:'1v1',d:'Le duel classique : 3 minutes, énergie ×2 à la dernière minute, puis prolongation.'},
    v2:{n:'2 contre 2',s:'2v2',d:'Deux équipes de deux, tours partagées. Joue avec tes potes ou des bots.'},
    td:{n:'Touchdown',s:'TD',d:'Pas de tours : amène une troupe dans l\'en-but adverse. 3 touchdowns pour gagner.'},
    x3:{n:'Triple énergie',s:'×3',d:'L\'énergie remonte 3 fois plus vite. Ça va très vite.'},
    ms:{n:'Mort subite',s:'MS',d:'La première tour détruite gagne la partie.'}
  };
  var ARENAS=[{n:'Prairie',t:0},{n:'Forge',t:300},{n:'Glacier',t:700},{n:'Volcan',t:1200},{n:'Ciel',t:2000}];
  var BOTS=['Bot Pépin','Bot Zoé','Bot Moka','Bot Rita'];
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

  var ENS=PP.store('ag-tours-ens')?1:0;/* en 2 contre 2 dans un salon : les 2 premiers joueurs ensemble ou face à face */

  /* ---------- état de la partie ---------- */
  var PT=[0,1,0,1],S,LV={easy:{think:2.6,thr:9,dumb:.4},mid:{think:1.6,thr:7,dumb:.12},hard:{think:1.05,thr:6,dumb:0}};
  function mkTower(team,king,x,y,K){var hp=(king?2400:1300)*K;return {tw:1,team:team,king:king,x:x,y:y,r:king?30:24,hp:hp,max:hp,rng:king?165:150,dmg:king?62:50,cd:0,alive:true,awake:!king,lane:y<240?0:1,ac:0,c:{}}}
  var RD={},LOC=null;/* RD : decks reçus des invités ; LOC : état local de l'invité */
  function inNet(){return !!(PP.net&&PP.net.inRoom&&PP.net.inRoom())}
  function slot(){return inNet()?PP.net.slot(PP.net.me.id):0}
  function me(){if(!LOC||!S)return 0;var i=slot(),p=S.pm&&S.pm[i];return p==null||i>=S.hum?0:p}
  function spect(){return !!(LOC&&S&&slot()>=S.hum)}
  function fresh(C){var net=!!C.duo&&inNet(),md=VAR,n=md==='v2'?4:2,K=n===4?1.3:1,pl=net?PP.net.players:[],hum=net?Math.max(1,Math.min(n,pl.length)):1,pm=n===4&&ENS&&net?[0,2,1,3]:[0,1,2,3],dk=[],nm=[],bot=[],i;
    for(i=0;i<n;i++){dk.push(aiDeck());nm.push(BOTS[i]);bot.push(1)}
    for(i=0;i<hum;i++){var p=pm[i];bot[p]=0;nm[p]=net?pl[i].name:'Toi';dk[p]=i===0?myDeck():(RD[pl[i].id]||aiDeck()).slice()}
    dk.forEach(shuffle);
    S={id0:Math.floor(Math.random()*1e9),md:md,np:n,hum:hum,pm:pm,nm:nm,bot:bot,t:180,over:false,sd:md==='ms',u:[],fx:[],uid:0,fid:0,tw:md==='td'?[]:[mkTower(0,0,190,140,K),mkTower(0,0,190,340,K),mkTower(0,1,105,240,K),mkTower(1,0,770,140,K),mkTower(1,0,770,340,K),mkTower(1,1,855,240,K)],
      e:dk.map(function(){return md==='x3'?7:5}),hand:dk.map(function(d){return d.splice(0,4)}),deck:dk,cnt:dk.map(function(){return {}}),last:dk.map(function(){return null}),pend:[],
      sel:-1,ai:{0:{t:2},1:{t:2.5},2:{t:1.8},3:{t:3}},L:LV[C.mode]||LV.mid,duel:hum>1,mx:0,my:0,tt:0,warn:0,em:[],emn:0,sc:[0,0],ar:arenaOf(trophies()),ban:null,kc:{x:300,y:240,on:false},drag:false,x2:false,win:0}}
  function crowns(team){return S.md==='td'?S.sc[team]:S.tw.filter(function(t){return t.team!==team&&!t.alive}).length}
  function say(p,i){if(!S)return;S.em=S.em.filter(function(e){return e.p!==p});S.em.push({p:p,i:i,n:++S.emn,t:3});sfx.play(['join','lose','hit','kill','go','ui','pickup','boost','count','crash'][i]||'ui')}
  function botSay(team,list,pr,delay){if(!S)return;var g=S.id0;S.bot.forEach(function(b,p){if(b&&PT[p]===team&&Math.random()<pr)setTimeout(function(){if(S&&S.id0===g)say(p,list[Math.floor(Math.random()*list.length)])},(delay||300)+Math.random()*900)})}
  function fx(o){o.i=++S.fid;o.t0=o.t;S.fx.push(o);return o}
  function mkUnit(team,id,x,y,up,dep){var c=CARDS[id],K=up?1.35:1;return {k:++S.uid,team:team,id:id,c:c,up:up,dm:K,x:x,y:Math.max(TOPY+8,Math.min(BOTY-8,y)),hp:c.hp*K,max:c.hp*K,cd:.45,r:c.r,lane:y<240?0:1,alive:true,bridge:false,ac:0,dep:dep==null?.7:dep,dep0:dep==null?.7:dep,st:7,rev:0}}
  function spawn(team,id,x,y,up){var c=CARDS[id],K=up?1.35:1;
    if(c.spell){fx({k:'met',x:x,y:y,t:id==='met'?.7:id==='ecl'?.4:.25,team:team,id:id,K:K});return}
    var leg=c.rar==='l';
    for(var i=0;i<c.cnt;i++){var a=i/c.cnt*6.283,ox=c.cnt>1?Math.cos(a)*14:0,oy=c.cnt>1?Math.sin(a)*14:0;S.u.push(mkUnit(team,id,x+ox,y+oy,up,(leg?1.1:.7)+(c.cnt>1?i*.05:0)))}
    if(leg){fx({k:'leg',x:x,y:y,t:1.4,team:team});S.ban={txt:c.n.toUpperCase(),id:id,team:team,t:2.4};sfx.play('boost');setTimeout(function(){sfx.play('win')},180)}}
  function play(p,idx,x,y){var team=PT[p],id=S.hand[p][idx],c=CARDS[id];if(!c||S.e[p]<c.c)return false;
    if(!c.spell){x=team?Math.max(505,Math.min(890,x)):Math.max(70,Math.min(455,x))}else x=Math.max(46,Math.min(914,x));y=Math.max(TOPY+10,Math.min(BOTY-10,y));
    if(!c.spell)S.tw.forEach(function(t){if(!t.alive)return;var dx=x-t.x,dy=y-t.y,d=Math.hypot(dx,dy),m=t.r+c.r+4;if(d<m){if(d<1){dx=team?-1:1;dy=0;d=1}x=t.x+dx/d*m;y=t.y+dy/d*m}});
    /* surcharge : chaque 3e fois qu'on joue la même carte, elle sort renforcée (+35 % de vie et de dégâts) */
    var n=S.cnt[p][id]=(S.cnt[p][id]||0)+1,up=n%3===0;if(up&&!S.bot[p]){S.warn=1.4;S.wtxt='SURCHARGE : '+c.n+' renforcé !';S.wok=1;S.wp=p}
    S.e[p]-=c.c;spawn(team,id,x,y,up);S.last[p]={id:id,t:2.5};S.deck[p].push(id);S.hand[p][idx]=S.deck[p].shift();if(!S.bot[p])sfx.play('pickup');return true}
  function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
  function hidden(o){return o.c&&o.c.ghost&&!(o.rev>0)}
  function canHit(u,o){if(hidden(o))return false;if(o.c&&o.c.fly&&!(u.tw||u.c.rng>40||u.c.fly))return false;return true}
  function hurt(C,t,d){if(!t.alive)return;t.hp-=d;if(t.tw&&t.king)t.awake=true;
    if(t.hp<=0){t.alive=false;t.hp=0;
      if(t.tw){sfx.play('crash');botSay(t.team,[1,8,2],.6);botSay(1-t.team,[0,7,3,4],.5);S.tw.forEach(function(k){if(k.team===t.team&&k.king)k.awake=true});C.pop(t.king?'DONJON DÉTRUIT !':'TOUR DÉTRUITE !',t.team?YEL:RED,'50px');S.foc={x:t.x,y:t.y};
        if(t.king)finish(C,t.team===1?1:-1);else if(S.sd)finish(C,t.team===1?1:-1)}
      else if(t.c.rar==='l'||t.id==='col')sfx.play('kill')}}
  function blast(C,team,x,y,rad,dmg){S.u.forEach(function(u){if(u.alive&&u.team!==team&&u.dep<=0&&Math.hypot(u.x-x,u.y-y)<rad+u.r)hurt(C,u,dmg)});S.tw.forEach(function(t){if(t.alive&&t.team!==team&&Math.hypot(t.x-x,t.y-y)<rad+t.r)hurt(C,t,dmg*.35)})}
  function target(u){var best=null,bd=1e9,sight=Math.max(u.c.rng+30,125);
    S.u.forEach(function(o){if(!o.alive||o.team===u.team||o.dep>0)return;if(u.c.bld&&!o.c.build)return;if(!canHit(u,o))return;var d=dist(u,o);if(d<sight&&d<bd){bd=d;best=o}});
    if(best)return best;
    if(S.md==='td')return {zone:1,x:u.team?EZ[0]-30:EZ[1]+30,y:LANES[u.lane],r:0};
    var foes=S.tw.filter(function(t){return t.alive&&t.team!==u.team}),side=foes.filter(function(t){return !t.king&&t.lane===u.lane})[0];
    return side||foes.filter(function(t){return t.king})[0]||foes[0]||null}
  function touchdown(C,team,x,y){if(S.over)return;S.sc[team]++;C.pop('TOUCHDOWN !',team?RED:YEL,'64px');sfx.play('win');fx({k:'td',x:team?EZ[0]:EZ[1],y:y||240,t:1,team:team});botSay(team,[7,0,4],.7);botSay(1-team,[1,8],.6);
    S.u=[];S.pend=[];S.clr=.3;if(S.sc[team]>=3||S.sd)finish(C,team?-1:1)}

  /* ---------- coups : l'élan d'abord, puis l'impact ou le projectile (calés sur les animations) ---------- */
  function strike(C,u,T){u.ac++;S.pend.push({t:u.tw?.19:WU[u.id]||.2,a:'hit',u:u,T:T})}
  function land(C,q){var u=q.u,T=q.T,c=u.c,dm=u.tw?u.dmg:c.dmg*u.dm;
    if(q.a==='hit'){if(!u.alive||u.fz>0)return;var w=u.tw?(u.king?'cap':'gar'):u.id;
      if(c.ghost)u.rev=.9;
      if(c.chain){if(!T.alive)return;var hit=[T],cur=T,pts=[[u.x,u.y],[T.x,T.y]];hurt(C,T,dm);for(var k=1;k<c.chain;k++){var nx=null,nd=95;S.u.concat(S.tw).forEach(function(o){if(!o.alive||o.team===u.team||hit.indexOf(o)>=0||hidden(o)||o.dep>0)return;var dd=dist(o,cur);if(dd<nd){nd=dd;nx=o}});if(!nx)break;hit.push(nx);hurt(C,nx,dm*.7);pts.push([nx.x,nx.y]);cur=nx}fx({k:'zap',x:u.x,y:u.y,pts:pts,t:.25});sfx.play('shoot');return}
      if(c.fly){fx({k:'splash',x:T.x,y:T.y,t:.25,r:c.spl,c:'#ff8a1e'});blast(C,u.team,T.x,T.y,c.spl,dm);return}
      if(VS[w]){var d=Math.max(.09,dist(u,T)/VS[w]);S.pend.push({t:d,a:'arrive',u:u,T:T,f:fx({k:'shot',x:u.x,y:u.y,x2:T.x,y2:T.y,h:T.c&&T.c.fly?1:0,t:d+.12,d:d,w:w,team:u.team})});S.fx[S.fx.length-1].t0=d;if(w==='gue'||w==='can'||w==='cap')sfx.play('shoot');return}
      if(!T.alive||dist(u,T)>c.rng+T.r+u.r+26)return;hurt(C,T,dm);fx({k:'slash',x:(u.x+T.x)/2,y:(u.y+T.y)/2,t:.12});if(u.id==='col'){fx({k:'splash',x:T.x,y:T.y,t:.25,r:44,c:'#fff3d8'});sfx.play('crash')}else if(Math.random()<.3)sfx.play('tick')}
    else{if(c.spl){fx({k:'splash',x:T.x,y:T.y,t:.25,r:c.spl,c:PUR});blast(C,u.team,T.x,T.y,c.spl,dm)}else if(T.alive)hurt(C,T,dm)}}
  function stepUnit(C,u,dt){if(u.dep>0){u.dep-=dt;return}if(u.fz>0){u.fz-=dt;return}u.cd-=dt;if(u.rev>0)u.rev-=dt;
    if(u.c.build){u.hp-=u.max/u.c.life*dt;if(u.hp<=0){u.alive=false;return}if(!u.c.dmg)return}
    if(u.c.heal){u.ht=(u.ht||1)-dt;if(u.ht<=0){u.ht=1.5;var did=false;S.u.forEach(function(o){if(o.alive&&o.team===u.team&&o!==u&&!o.c.build&&o.hp<o.max&&dist(o,u)<78){o.hp=Math.min(o.max,o.hp+u.c.heal*u.dm);did=true}});if(did)fx({k:'heal',x:u.x,y:u.y,t:.35})}}
    if(u.c.summon){u.st-=dt;if(u.st<=0){u.st=7;u.ac++;u.cd=Math.max(u.cd,.7);for(var s=0;s<3;s++){var a=s*2.09+.5,n=mkUnit(u.team,'osl',u.x+Math.cos(a)*24,u.y+Math.sin(a)*24,u.up,.6);S.u.push(n);fx({k:'soul',x:n.x,y:n.y,t:.35})}}}
    var T=target(u);u.tg=T&&!T.zone?T:null;if(!T)return;var d=dist(u,T),reach=u.c.rng+T.r+u.r;
    if(S.md==='td'&&!u.c.build&&(u.team?u.x<=EZ[0]:u.x>=EZ[1])){touchdown(C,u.team,u.x,u.y);return}
    if(!T.zone&&d<=reach&&u.c.boom){blast(C,u.team,u.x,u.y,u.c.spl,u.c.dmg*u.dm);fx({k:'boom',x:u.x,y:u.y,t:.4,r:u.c.spl});sfx.play('crash');u.alive=false;return}
    if(!T.zone&&d<=reach){u.mv=0;if(u.cd<=0){u.cd=u.c.cd;strike(C,u,T)}return}
    if(!u.c.sp)return;
    var ax=T.x,ay=T.y,ly=LANES[u.lane];
    /* la rivière ne se traverse que par le pont de sa voie (sauf en volant) */
    if(!u.c.fly){var ls=u.x<RX?-1:1,ts=T.x<RX?-1:1;
      if(ls!==ts){var ex=RX+ls*30,by=Math.max(ly-13,Math.min(ly+13,u.y));if(!u.bridge&&Math.hypot(u.x-ex,u.y-by)>9){ax=ex;ay=by}else{u.bridge=true;ax=RX-ls*36;ay=by}}else if(Math.abs(u.x-RX)>34)u.bridge=false;else if(u.bridge){ax=u.x+ls*30;ay=u.y}}
    var dx=ax-u.x,dy=ay-u.y,l=Math.hypot(dx,dy)||1,sp=u.c.sp*dt;dx/=l;dy/=l;
    /* on contourne les tours au lieu de passer au travers */
    if(!u.c.fly)S.tw.forEach(function(t){if(!t.alive||t===T)return;var ox=t.x-u.x,oy=t.y-u.y,dd=Math.hypot(ox,oy),m=t.r+u.r+3;if(dd<m+16&&ox*dx+oy*dy>0){var sd=ox*dy-oy*dx>=0?1:-1,tx=-oy/dd*sd,ty=ox/dd*sd,w=Math.max(0,Math.min(1,(m+16-dd)/16));dx=dx*(1-w)+tx*w;dy=dy*(1-w)+ty*w;var q=Math.hypot(dx,dy)||1;dx/=q;dy/=q}if(dd<m&&dd>0){u.x-=ox/dd*(m-dd);u.y-=oy/dd*(m-dd)}});
    u.x+=dx*sp;u.y+=dy*sp;
    if(!u.c.fly&&!u.bridge&&Math.abs(u.x-RX)<26&&Math.abs(u.y-ly)>24)u.x=RX+(u.x<RX?-1:1)*26}
  function stepTower(C,t,dt){if(t.fz>0){t.fz-=dt;return}if(!t.alive||!t.awake)return;t.cd-=dt;var best=null,bd=t.rng;
    S.u.forEach(function(u){if(u.alive&&u.team!==t.team&&u.dep<=0&&canHit(t,u)){var d=dist(t,u)-u.r;if(d<bd){bd=d;best=u}}});t.tg=best;
    if(best&&t.cd<=0){t.cd=.8;strike(C,t,best)}}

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

  function finish(C,res){if(S.over)return;S.over=true;S.sel=-1;S.win=res>0?1:res<0?2:0;var c0=crowns(0),c1=crowns(1),M=MODES[S.md],g=S.id0;
    if(res)botSay(res>0?0:1,[7,4,0],.8,700);
    var cr=function(n,col){var h='';for(var i=0;i<3;i++)h+='<i class="tw-cr'+(i<n?' on':'')+'" style="--c:'+col+'"></i>';return h},score='<div class="tw-score">'+cr(c0,BLU)+' <b>'+c0+' – '+c1+'</b> '+cr(c1,RED)+'</div>';
    var menu='<br><button type="button" class="ghost tw-menu" data-tw="menu">Changer de mode ou de deck</button>',nt=!!C.duo,dly=res?2600:1500;
    if(c0>0&&S.md!=='td')PP.store('ag-tours-cr',(PP.store('ag-tours-cr')||0)+c0);if(res>0){C.win();sfx.play('win')}else if(res<0)sfx.play(S.duel?'win':'lose');
    function end(fn){setTimeout(function(){if(!S||S.id0!==g||PP.cur()!=='tours')return;C.stop();fn()},dly)}
    if(S.duel){var tn=function(t){return S.nm.filter(function(n,p){return PT[p]===t}).map(PP.esc).join(' et ')};
      if(S.np===2&&res&&PP.soiree&&PP.soiree.add)try{PP.soiree.add(res>0?[S.nm[0],S.nm[1]]:[S.nm[1],S.nm[0]])}catch(e){}
      end(function(){C.over(res?tn(res>0?0:1)+(S.np===4?' gagnent !':' gagne !'):'Égalité',M.n+score+menu,'Revanche')});return}
    var dT=0;if(res>0)dT={easy:18,mid:30,hard:40}[C.mode]||30;else if(res<0)dT=-15;var t0=trophies(),t1=Math.max(0,t0+dT),a0=arenaOf(t0),a1=arenaOf(t1);PP.store('ag-tours-tro',t1);
    end(function(){C.over(res>0?'Victoire !':res<0?'Défaite…':'Égalité',M.n+(S.np===4?' · avec ton allié':'')+score+'Trophées : <b>'+t1+'</b> ('+(dT>=0?'+':'')+(t1-t0)+')'+(a1>a0?'<br><b style="color:'+GOLD+'">Nouvelle arène : '+ARENAS[a1].n+' !</b>':'')+menu,'Rejouer')})}

  /* ==================== STYLE ==================== */
  var CT=null,LB=null,HD=null,OV=null,TAB='play',PICK=null,EMOPEN=false,VT=0;
  function css(){if(document.getElementById('tw-css'))return;var st=document.createElement('style');st.id='tw-css';st.textContent=`
#v-tours .stage.wide{max-width:min(1240px,calc((100vh - 150px)*1.7778));min-width:min(100%,640px);background:#86c4ee}
#v-tours .stage>canvas:first-child{touch-action:none;width:100%;height:auto;aspect-ratio:16/9}
#v-tours .overlay{z-index:9}
.tw-ov{position:absolute;inset:0;width:100%!important;height:100%!important;pointer-events:none;z-index:2}
.tw-box{position:absolute;inset:0;container-type:size;overflow:hidden;color:#f1ece2;font-family:var(--mono);-webkit-user-select:none;user-select:none}
#v-tours .ag-who{bottom:auto;top:10px}.tw-hud{z-index:3;pointer-events:none}.tw-lobby{z-index:8}.tw-box[hidden]{display:none}
.tw-in{--k:calc(100cqw / 960);position:absolute;inset:0;font-size:calc(var(--k)*13)}
.tw-box button{font-family:var(--mono);cursor:pointer;color:inherit;margin:0}
.tw-d{font-family:var(--display,Anton,Impact,sans-serif);font-weight:400;text-transform:uppercase;line-height:1;letter-spacing:.02em}
.tw-cr{display:inline-block;width:1.5em;height:1.15em;margin:0 .1em;vertical-align:-.15em;background:rgba(241,236,226,.25);clip-path:polygon(0 100%,0 20%,25% 55%,50% 0,75% 55%,100% 20%,100% 100%)}.tw-cr.on{background:var(--c)}
.tw-score{margin:8px 0;font-size:20px}.tw-score b{font-size:26px;margin:0 6px}.tw-menu{margin-top:12px!important;color:#f1ece2!important;border-color:#f1ece2!important;background:transparent!important}
/* cartes */
.tw-card{--rc:#b9c2cc;--r1:#5c86b8;--r2:#25395c;position:relative;display:block;aspect-ratio:21/22;border:calc(var(--k)*2.5) solid #141210;border-radius:calc(var(--k)*9);padding:0;overflow:hidden;isolation:isolate;background:var(--rc);box-shadow:0 calc(var(--k)*4) 0 #141210}
.tw-card::before{content:"";position:absolute;inset:calc(var(--k)*3);border-radius:calc(var(--k)*5);z-index:0;background:radial-gradient(75% 65% at 50% 38%,#ffffff70,transparent 70%),repeating-conic-gradient(from 0deg at 50% 45%,#ffffff14 0 10deg,transparent 10deg 20deg),linear-gradient(var(--r1),var(--r2))}
.tw-card img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%;z-index:1;pointer-events:none;-webkit-user-drag:none}
.tw-card .tw-cn{position:absolute;left:0;right:0;bottom:0;z-index:2;background:linear-gradient(transparent,#141210e0 45%);color:#fff;font:800 calc(var(--k)*9.5)/1 var(--mono);padding:calc(var(--k)*9) calc(var(--k)*2) calc(var(--k)*5);text-align:center;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tw-cc{position:absolute;left:calc(var(--k)*-1);top:calc(var(--k)*-1);z-index:4;width:calc(var(--k)*27);height:calc(var(--k)*29);display:grid;place-items:center;font:400 calc(var(--k)*17)/1 var(--display,Anton,Impact,sans-serif);color:#fff;font-style:normal}
.tw-cc::before,.tw-cc::after{content:"";position:absolute;inset:0;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:#141210;z-index:-2}.tw-cc::after{inset:calc(var(--k)*2.6);background:linear-gradient(160deg,#e9a6ff,#a33df0 55%,#6d1fb8);z-index:-1}
.tw-card.r-r{--rc:#ff9a3a;--r1:#d98a3e;--r2:#6a3413}.tw-card.r-e{--rc:#c98bff;--r1:#8a5fd8;--r2:#331a66}
.tw-card.r-l{--rc:#ffd23f;--r1:#e8b33a;--r2:#6a2f78}.tw-card.r-l .tw-leg{position:absolute;inset:-60%;z-index:-1;background:conic-gradient(#ffd23f,#ff6a3d,#c86bff,#3fd0ff,#7dff9a,#ffd23f);animation:twSpin 3.5s linear infinite}
.tw-card.r-l::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(115deg,transparent 35%,#ffffff80 48%,transparent 60%);background-size:300% 100%;animation:twShine 3.2s ease-in-out infinite}
@keyframes twSpin{to{transform:rotate(1turn)}}@keyframes twShine{0%{background-position:120% 0}55%,100%{background-position:-120% 0}}
.tw-lobby .tw-card{transition:transform .12s}.tw-lobby .tw-card:hover{transform:translateY(calc(var(--k)*-3))}.tw-card.sel{outline:calc(var(--k)*3.5) solid #ffd23f;outline-offset:calc(var(--k)*1.5);transform:translateY(calc(var(--k)*-4))}
/* accueil */
.tw-lobby .tw-in{background:linear-gradient(90deg,#0e122000 45%,#0e1220b0 75%),linear-gradient(#0e1220b8,#0e122000 17%,#0e122000 72%,#0e1220a0)}
.tw-top{position:absolute;left:calc(var(--k)*16);right:calc(var(--k)*16);top:calc(var(--k)*12);height:calc(var(--k)*36);display:flex;align-items:center;gap:calc(var(--k)*10)}
.tw-logo{font-size:calc(var(--k)*31);color:#ffd23f;text-shadow:calc(var(--k)*3) calc(var(--k)*3) 0 #141210,calc(var(--k)*-1) calc(var(--k)*-1) 0 #141210,calc(var(--k)*1) calc(var(--k)*-1) 0 #141210,calc(var(--k)*-1) calc(var(--k)*1) 0 #141210;margin-right:calc(var(--k)*6)}
.tw-chip{display:flex;align-items:center;gap:calc(var(--k)*6);height:calc(var(--k)*27);background:#141210d9;border-radius:calc(var(--k)*6);padding:0 calc(var(--k)*10);font-size:calc(var(--k)*12.5);font-weight:700;white-space:nowrap}.tw-chip i{width:calc(var(--k)*17);height:calc(var(--k)*15);background:#ffd23f;clip-path:polygon(0 100%,0 20%,25% 55%,50% 0,75% 55%,100% 20%,100% 100%)}.tw-chip i.tro{clip-path:polygon(10% 0,90% 0,85% 45%,60% 60%,60% 80%,80% 80%,80% 100%,20% 100%,20% 80%,40% 80%,40% 60%,15% 45%)}
.tw-nav{display:flex;gap:calc(var(--k)*6);margin-left:auto}.tw-nav button,.tw-btn{border:calc(var(--k)*2.5) solid #141210;border-radius:calc(var(--k)*8);background:#f1ece2;color:#141210!important;font-weight:800;font-size:calc(var(--k)*12.5);padding:calc(var(--k)*7) calc(var(--k)*13);box-shadow:0 calc(var(--k)*3) 0 #141210}.tw-nav button.on,.tw-btn.on{background:#ffd23f}.tw-btn:active,.tw-nav button:active{transform:translateY(calc(var(--k)*2));box-shadow:0 calc(var(--k)*1) 0 #141210}
.tw-pane[hidden]{display:none}
.tw-side{position:absolute;right:calc(var(--k)*16);top:calc(var(--k)*62);bottom:calc(var(--k)*16);width:calc(var(--k)*344);display:flex;flex-direction:column;gap:calc(var(--k)*8);background:#141a2ce8;border:calc(var(--k)*3) solid #141210;border-radius:calc(var(--k)*14);padding:calc(var(--k)*13);box-sizing:border-box;box-shadow:0 calc(var(--k)*5) 0 #141210}
.tw-h{font-size:calc(var(--k)*11.5);font-weight:800;display:flex;align-items:center;justify-content:space-between;color:#b9c4de}.tw-h b{color:#e0b8ff}
.tw-row{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:calc(var(--k)*5)}.tw-row button{border:0;border-radius:calc(var(--k)*7);background:#2b3553;padding:calc(var(--k)*8) calc(var(--k)*2);font-size:calc(var(--k)*11.5);font-weight:800}.tw-row button.on{background:#3a8cff;box-shadow:inset 0 0 0 calc(var(--k)*2) #ffffffb0}
.tw-modeb{display:flex;align-items:center;gap:calc(var(--k)*11);border:0;border-radius:calc(var(--k)*9);background:#2b3553;padding:calc(var(--k)*8);text-align:left}.tw-modeb:hover{background:#36426a}.tw-modeb:disabled{opacity:.75;cursor:default}
.tw-mi{flex:none;display:grid;place-items:center;width:calc(var(--k)*46);height:calc(var(--k)*46);border-radius:calc(var(--k)*8);background:#ffd23f;color:#141210;font-size:calc(var(--k)*19)}.tw-modeb b{display:block;font-size:calc(var(--k)*19)}.tw-modeb small{display:block;font:500 calc(var(--k)*10.5)/1.35 var(--mono);color:#c3cce0;margin-top:calc(var(--k)*4)}
.tw-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--k)*7)}.tw-side .tw-card .tw-cn{display:none}.tw-side .tw-grid{flex:none;width:86%;margin:0 auto}
.tw-go{position:absolute;left:calc(var(--k)*150);bottom:calc(var(--k)*22);width:calc(var(--k)*290);height:calc(var(--k)*68);border:calc(var(--k)*4) solid #141210;border-radius:calc(var(--k)*14);background:linear-gradient(#ffe885,#ffd23f 45%,#f5a91f);color:#141210!important;font-size:calc(var(--k)*38)!important;box-shadow:0 calc(var(--k)*6) 0 #141210,inset 0 calc(var(--k)*3) 0 #ffffffa0;font-family:var(--display,Anton,Impact,sans-serif)!important;animation:twPulse 1.7s ease-in-out infinite}.tw-go:active{transform:translateY(calc(var(--k)*4));box-shadow:0 calc(var(--k)*2) 0 #141210}@keyframes twPulse{50%{filter:brightness(1.1)}}
.tw-teams{display:grid;grid-template-columns:1fr auto 1fr;gap:calc(var(--k)*8);align-items:center;font-size:calc(var(--k)*11.5);font-weight:700}.tw-teams div{border-radius:calc(var(--k)*7);padding:calc(var(--k)*6) calc(var(--k)*9);background:#1f4c9c;line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tw-teams div:last-child{background:#a02a18}
.tw-full{position:absolute;inset:calc(var(--k)*60) calc(var(--k)*16) calc(var(--k)*16);background:#141a2cf5;border:calc(var(--k)*3) solid #141210;border-radius:calc(var(--k)*14);padding:calc(var(--k)*14);box-sizing:border-box;box-shadow:0 calc(var(--k)*5) 0 #141210;overflow:hidden}
.tw-deck{display:grid;grid-template-columns:calc(var(--k)*330) calc(var(--k)*200) 1fr;gap:calc(var(--k)*16);height:100%}.tw-col{display:flex;flex-direction:column;gap:calc(var(--k)*9);min-height:0;min-width:0}
.tw-coll{overflow-y:auto;min-height:0;grid-template-columns:repeat(4,1fr);align-content:start;padding:calc(var(--k)*5) calc(var(--k)*6) calc(var(--k)*10) calc(var(--k)*4);scrollbar-width:thin;scrollbar-color:#5b6a94 transparent}
.tw-view{position:relative;flex:1;min-height:0;border-radius:calc(var(--k)*10);background:radial-gradient(70% 50% at 50% 55%,#6e8fd0,#26345c);overflow:hidden}.tw-view canvas{position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:contain}
.tw-info{font-size:calc(var(--k)*11);line-height:1.45;min-height:calc(var(--k)*118)}.tw-info b.tw-d{font-size:calc(var(--k)*20);display:block;margin-bottom:calc(var(--k)*3)}.tw-info em{font-style:normal;color:#b9c4de}
.tw-modes{display:flex;flex-direction:column;gap:calc(var(--k)*14)}.tw-modes h4{margin:0;font-size:calc(var(--k)*28);color:#ffd23f}.tw-mg{display:grid;grid-template-columns:repeat(5,1fr);gap:calc(var(--k)*10);flex:1}.tw-mg button{display:flex;flex-direction:column;align-items:flex-start;gap:calc(var(--k)*9);border:0;border-radius:calc(var(--k)*11);background:#2b3553;padding:calc(var(--k)*14);text-align:left}.tw-mg button:hover{background:#36426a}.tw-mg button.on{background:#3a5fc0;box-shadow:inset 0 0 0 calc(var(--k)*3) #ffd23f}.tw-mg b{font-size:calc(var(--k)*21)}.tw-mg span.t{font-size:calc(var(--k)*11.5);line-height:1.45;color:#dfe5f2}.tw-mg .tw-mi{width:calc(var(--k)*58);height:calc(var(--k)*58);font-size:calc(var(--k)*24)}
.tw-help{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--k)*24);font-size:calc(var(--k)*12);line-height:1.5;overflow-y:auto;height:100%}.tw-help h5{margin:0 0 calc(var(--k)*4);font-size:calc(var(--k)*18);color:#ffd23f}.tw-help p{margin:0 0 calc(var(--k)*9)}.tw-box kbd{font:700 calc(var(--k)*11) var(--mono);border:1px solid #f1ece280;border-radius:3px;padding:0 calc(var(--k)*4);color:inherit;background:transparent}
/* en jeu */
.tw-bar{position:absolute;left:50%;top:0;transform:translateX(-50%);display:flex;align-items:stretch;filter:drop-shadow(0 calc(var(--k)*3) 0 #14121090)}.tw-pl{display:flex;align-items:center;gap:calc(var(--k)*9);height:calc(var(--k)*32);padding:0 calc(var(--k)*13);background:linear-gradient(#4d97ff,#2563cc);font-weight:800;font-size:calc(var(--k)*12);max-width:calc(var(--k)*230)}.tw-pl span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tw-pl.l{border-radius:0 0 0 calc(var(--k)*10)}.tw-pl.r{background:linear-gradient(#ff6a52,#c42f1b);border-radius:0 0 calc(var(--k)*10) 0;flex-direction:row-reverse}.tw-pl b{font-size:calc(var(--k)*21);display:flex;align-items:center;gap:calc(var(--k)*5)}
.tw-tm{min-width:calc(var(--k)*92);background:#141210;border-radius:0 0 calc(var(--k)*10) calc(var(--k)*10);height:calc(var(--k)*44);display:flex;flex-direction:column;align-items:center;justify-content:center}.tw-tm small{font-size:calc(var(--k)*9);font-weight:700;color:#b9c4de;margin-top:calc(var(--k)*2)}.tw-tm b{font-size:calc(var(--k)*23)}.tw-tm.hot b{color:#ff7a5c}
.tw-tray{position:absolute;left:calc(var(--k)*214);bottom:0;width:calc(var(--k)*532);height:calc(var(--k)*112);background:linear-gradient(#2b3553,#1a2138);border:calc(var(--k)*3) solid #141210;border-bottom:0;border-radius:calc(var(--k)*16) calc(var(--k)*16) 0 0;box-shadow:inset 0 calc(var(--k)*3) 0 #ffffff26;box-sizing:border-box}
.tw-hc{position:absolute;width:calc(var(--k)*84);height:calc(var(--k)*88);bottom:calc(var(--k)*28);transition:transform .14s}.tw-hc .tw-card{width:100%;height:100%;aspect-ratio:auto;box-sizing:border-box}.tw-hc .tw-card.no{filter:grayscale(.85) brightness(.62)}.tw-hc.on{transform:translateY(calc(var(--k)*-13)) scale(1.07)}.tw-hc.on .tw-card{border-color:#ffd23f}.tw-hc.new{animation:twDeal .28s ease-out}@keyframes twDeal{0%{transform:translate(calc(var(--k)*-120),calc(var(--k)*30)) scale(.5)}}
.tw-wait{position:absolute;inset:0;z-index:3;background:#0c1020b0;transform-origin:50% 0;border-radius:calc(var(--k)*7)}.tw-pips{position:absolute;right:calc(var(--k)*5);top:calc(var(--k)*6);z-index:4;display:flex;gap:calc(var(--k)*3)}.tw-pips i{width:calc(var(--k)*8);height:calc(var(--k)*8);border-radius:50%;border:calc(var(--k)*1.5) solid #141210;background:#ffffff50}.tw-pips i.on{background:#ffd23f}.tw-hc.up .tw-card{box-shadow:0 0 calc(var(--k)*12) calc(var(--k)*2) #ffd23f}
.tw-nx{position:absolute;left:calc(var(--k)*13);bottom:calc(var(--k)*31);width:calc(var(--k)*46);text-align:center;font-size:calc(var(--k)*9);font-weight:700;color:#b9c4de}.tw-nx .tw-card{margin-top:calc(var(--k)*4);pointer-events:none}.tw-nx .tw-cn,.tw-nx .tw-cc{display:none}
.tw-en{position:absolute;left:calc(var(--k)*66);bottom:calc(var(--k)*7);width:calc(var(--k)*396);height:calc(var(--k)*14);border-radius:calc(var(--k)*7);background:#0b0e1a;border:calc(var(--k)*2) solid #141210;overflow:hidden}.tw-en i{position:absolute;inset:0;transform-origin:0 50%;background:linear-gradient(#f0b8ff,#b44df5 45%,#7a24c8)}.tw-en::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - var(--k)*1.5),#141210c0 calc(10% - var(--k)*1.5) 10%)}.tw-en.full i{animation:twPulse .5s infinite}
.tw-eb{position:absolute;top:auto;left:calc(var(--k)*36);bottom:calc(var(--k)*-1);width:calc(var(--k)*31);height:calc(var(--k)*33);z-index:4;font-size:calc(var(--k)*19)}
.tw-emb{position:absolute;right:calc(var(--k)*11);bottom:calc(var(--k)*36);width:calc(var(--k)*52);height:calc(var(--k)*52);border-radius:50%;background:#fffaf0;border:calc(var(--k)*3) solid #141210;box-shadow:0 calc(var(--k)*3) 0 #141210;overflow:hidden}.tw-emb img{width:100%;height:100%;display:block}.tw-emt{position:absolute;right:calc(var(--k)*11);bottom:calc(var(--k)*10);width:calc(var(--k)*52);text-align:center;font-size:calc(var(--k)*9.5);font-weight:700;color:#b9c4de}
.tw-emp{position:absolute;right:calc(var(--k)*16);bottom:calc(var(--k)*120);width:calc(var(--k)*362);display:grid;grid-template-columns:repeat(5,1fr);gap:calc(var(--k)*6);padding:calc(var(--k)*9);background:#141a2cf0;border:calc(var(--k)*3) solid #141210;border-radius:calc(var(--k)*14)}.tw-emp[hidden]{display:none}.tw-emp div{height:calc(var(--k)*74);border-radius:calc(var(--k)*10);background:#fffaf0;color:#141210;text-align:center;font-size:calc(var(--k)*8.5);font-weight:800;overflow:hidden}.tw-emp img{display:block;width:calc(var(--k)*58);height:calc(var(--k)*58);margin:0 auto;object-fit:cover}
.tw-tip{position:absolute;left:calc(var(--k)*12);bottom:calc(var(--k)*12);width:calc(var(--k)*186);font-size:calc(var(--k)*10.5);line-height:1.4;background:#141a2cd9;border-radius:calc(var(--k)*9);padding:calc(var(--k)*8) calc(var(--k)*10);box-sizing:border-box}.tw-tip:empty{display:none}.tw-tip b{font-size:calc(var(--k)*16);display:block}
.tw-al{position:absolute;right:calc(var(--k)*12);bottom:calc(var(--k)*12);width:calc(var(--k)*184);font-size:calc(var(--k)*10.5);background:#141a2cd9;border-radius:calc(var(--k)*9);padding:calc(var(--k)*8) calc(var(--k)*10);box-sizing:border-box}.tw-al:empty{display:none}.tw-al u{display:block;height:calc(var(--k)*8);border-radius:9px;background:#0b0e1a;margin:calc(var(--k)*5) 0;overflow:hidden}.tw-al u i{display:block;height:100%;background:#b44df5}
.tw-msg{position:absolute;left:50%;bottom:calc(var(--k)*126);transform:translateX(-50%);padding:calc(var(--k)*7) calc(var(--k)*15);border-radius:calc(var(--k)*8);background:#e2361b;color:#fff;font-weight:800;font-size:calc(var(--k)*12.5);white-space:nowrap}.tw-msg.ok{background:#c98a00}.tw-msg[hidden],.tw-ban[hidden]{display:none}
.tw-ban{position:absolute;left:50%;top:calc(var(--k)*48);width:calc(var(--k)*330);height:calc(var(--k)*52);margin-left:calc(var(--k)*-165);background:linear-gradient(90deg,#141210e6,#5a2c86e6 60%,#141210e6);border-top:calc(var(--k)*3) solid #ffd23f;border-bottom:calc(var(--k)*3) solid #ffd23f;transform:skewX(-12deg);animation:twBan 2.4s both}.tw-ban>*{position:absolute;transform:skewX(12deg)}.tw-ban img{height:calc(var(--k)*82);left:calc(var(--k)*10);bottom:0}.tw-ban small{left:calc(var(--k)*110);top:calc(var(--k)*6);color:#ffd23f;font-weight:800;font-size:calc(var(--k)*10)}.tw-ban b{left:calc(var(--k)*110);top:calc(var(--k)*20);font-size:calc(var(--k)*22);white-space:nowrap}@keyframes twBan{0%{transform:translateX(-160%) skewX(-12deg)}12%,85%{transform:skewX(-12deg)}100%{transform:translateX(160%) skewX(-12deg)}}
@media (prefers-reduced-motion:reduce){.tw-go,.tw-card.r-l .tw-leg,.tw-card.r-l::after{animation:none}}
/* téléphone tenu debout : le jeu se tourne tout seul en paysage */
@media (orientation:portrait){.pp-touch #v-tours .stage.fs-on{left:50%!important;top:50%!important;width:min(100vh,177.78vw)!important;width:min(100dvh,177.78vw)!important;transform:translate(-50%,-50%) rotate(90deg)!important}.pp-touch #v-tours .stage.fs-on .fs-tools{position:absolute!important;top:8px!important}}`;
    document.head.appendChild(st)}

  /* ==================== ACCUEIL ==================== */
  function artTag(k){return '<img data-art="'+k+'" src="'+((k.charAt(0)==='e'&&k!=='ecl'?R3.emoArt(+k.slice(1)):R3.art(k))||'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==')+'" alt="" draggable="false">'}
  function cardIn(id){var c=CARDS[id];return (c.rar==='l'?'<span class="tw-leg"></span>':'')+artTag(id)+'<i class="tw-cc">'+c.c+'</i><span class="tw-cn">'+c.n+'</span>'}
  function cardHtml(id,cls){var c=CARDS[id];return '<button type="button" class="tw-card r-'+c.rar+(cls?' '+cls:'')+'" data-twc="'+id+'" title="'+c.n+' · '+c.c+' énergie">'+cardIn(id)+'</button>'}
  function info(id){var c=CARDS[id],R=RAR[c.rar],st=c.spell?(c.dmg?'Dégâts '+c.dmg+' · ':'')+'zone '+c.spl:'Vie '+c.hp+(c.dmg?' · dégâts '+c.dmg:'')+(c.cnt>1?' · ×'+c.cnt:'')+(c.rng>40?' · portée '+c.rng:' · corps à corps')+(c.fly?' · vole':'');
    return '<b class="tw-d">'+c.n+'</b><span style="color:'+R.col+';font-weight:800">'+R.n+'</span> · '+c.c+' énergie<br>'+c.d+'<br><em>'+st+'</em>'}
  function avgT(d){return avgCost(d).toFixed(1).replace('.',',')}
  function lobbyHtml(){var D=decks(),d=D.d[D.cur],M=MODES[VAR],t=trophies(),A=ARENAS[arenaOf(t)],on=!!(CT.duo&&inNet()),guest=on&&!PP.net.isHost,h;
    var slots='<div class="tw-row">'+[0,1,2].map(function(i){return '<button type="button" data-tws="'+i+'" class="'+(i===D.cur?'on':'')+'">Deck '+(i+1)+'</button>'}).join('')+'</div>';
    h='<div class="tw-in"><div class="tw-top"><span class="tw-logo tw-d">Guerre des Tours</span><span class="tw-chip"><i class="tro"></i>'+t+'</span><span class="tw-chip">'+A.n+'</span><span class="tw-chip" title="Tours détruites en tout"><i></i>'+(PP.store('ag-tours-cr')||0)+'</span><nav class="tw-nav">'+
      [['play','Combat'],['deck','Mes cartes'],['help','Règles']].map(function(n){return '<button type="button" data-twt="'+n[0]+'" class="'+(TAB===n[0]?'on':'')+'">'+n[1]+'</button>'}).join('')+'</nav></div>';
    if(TAB==='play'){var top;
      if(on){var pl=PP.net.players,np=VAR==='v2'?4:2,pm=np===4&&ENS?[0,2,1,3]:[0,1,2,3],nm=BOTS.slice();pl.slice(0,np).forEach(function(p,i){nm[pm[i]]=p.name});var sd=function(k){return '<div>'+[k,k+2].slice(0,np/2).map(function(p){return PP.esc(nm[p])}).join('<br>')+'</div>'};
        top='<div class="tw-h">Salon · '+pl.length+' joueur'+(pl.length>1?'s':'')+'</div><div class="tw-teams">'+sd(0)+'<span class="tw-d">VS</span>'+sd(1)+'</div>'+(np===4&&!guest?'<div class="tw-row"><button type="button" data-twe="0" class="'+(ENS?'':'on')+'">Face à face</button><button type="button" data-twe="1" class="'+(ENS?'on':'')+'">Même équipe</button></div>':'')}
      else top='<div class="tw-h">Adversaire</div><div class="tw-row">'+[['easy','Facile'],['mid','Moyen'],['hard','Difficile'],['online','Entre amis']].map(function(m){return '<button type="button" data-twd="'+m[0]+'" class="'+(CT.mode===m[0]?'on':'')+'">'+m[1]+'</button>'}).join('')+'</div>';
      h+='<section class="tw-side">'+top+'<button type="button" class="tw-modeb" data-twm="open"'+(guest?' disabled':'')+'><span class="tw-mi tw-d">'+M.s+'</span><span><b class="tw-d">'+(guest?'Mode choisi par l\'hôte':M.n)+'</b><small>'+(guest?'L\'hôte lance la partie quand tout le monde est prêt.':M.d)+'</small></span></button>'+
        '<div class="tw-h"><span>Ton deck</span><span>coût moyen <b>'+avgT(d)+'</b></span></div>'+slots+'<div class="tw-grid">'+d.map(function(k){return cardHtml(k)}).join('')+'</div></section><button type="button" class="tw-go" data-twgo="1">'+(guest?'PRÊT':'COMBAT')+'</button>'}
    else if(TAB==='modes')h+='<section class="tw-full tw-modes"><h4 class="tw-d">Choisis ton mode</h4><div class="tw-mg">'+Object.keys(MODES).map(function(k){var m=MODES[k];return '<button type="button" data-twm="'+k+'" class="'+(k===VAR?'on':'')+'"><span class="tw-mi tw-d">'+m.s+'</span><b class="tw-d">'+m.n+'</b><span class="t">'+m.d+'</span></button>'}).join('')+'</div><div><button type="button" class="tw-btn" data-twt="play">Retour</button></div></section>';
    else if(TAB==='deck'){var sh=PICK||d[0],rest=ALL.filter(function(k){return d.indexOf(k)<0}).sort(function(a,b){var o='lerc';return o.indexOf(CARDS[a].rar)-o.indexOf(CARDS[b].rar)||CARDS[a].c-CARDS[b].c});
      h+='<section class="tw-full"><div class="tw-deck"><div class="tw-col">'+slots+'<div class="tw-h"><span>Tes 8 cartes</span><span>coût moyen <b>'+avgT(d)+'</b></span></div><div class="tw-grid">'+d.map(function(k){return cardHtml(k,PICK===k?'sel':'')}).join('')+'</div></div>'+
        '<div class="tw-col"><div class="tw-view"><canvas width="360" height="400" data-view="'+sh+'"></canvas></div><div class="tw-info">'+info(sh)+'<br><span style="color:'+GOLD+'">'+(PICK?(d.indexOf(PICK)>=0?'Touche une carte de la collection pour l\'échanger.':'Touche une carte de ton deck pour la remplacer.'):'Touche une carte pour la voir en action.')+'</span></div></div>'+
        '<div class="tw-col"><div class="tw-h"><span>Collection</span><span>'+ALL.length+' cartes</span></div><div class="tw-grid tw-coll">'+rest.map(function(k){return cardHtml(k,PICK===k?'sel':'')}).join('')+'</div></div></div></section>'}
    else h+='<section class="tw-full"><div class="tw-help"><div><h5 class="tw-d">But du jeu</h5><p>Détruis le <b>donjon</b> adverse, ou plus de tours que l\'adversaire avant la fin des 3 minutes. Ton énergie remonte toute seule et chaque carte en coûte.</p><p>Chaque <b>3e fois</b> que tu joues la même carte, elle sort en <b>surcharge</b> : 35 % de vie et de dégâts en plus.</p><p>Une carte <b style="color:'+GOLD+'">légendaire</b> arrive dans une colonne de lumière.</p><h5 class="tw-d">Entre amis</h5><p>Crée un salon : 1 contre 1, ou 2 contre 2 jusqu\'à 4 joueurs, face à face ou dans la même équipe. Des bots prennent les places vides.</p></div>'+
      '<div><h5 class="tw-d">Commandes</h5><p><b>Souris ou doigt</b> : glisse une carte sur ton côté du terrain, ou touche la carte puis le terrain.</p><p><b>Clavier</b> : <kbd>1</kbd> à <kbd>4</kbd> choisir une carte, flèches ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> déplacer le viseur, <kbd>Espace</kbd> poser, <kbd>E</kbd> annuler, <kbd>T</kbd> ouvrir les émotes.</p><p><b>Manette</b> : LB et RB changer de carte, stick gauche viseur, A poser, B annuler, Y émote.</p><h5 class="tw-d">Modes</h5>'+Object.keys(MODES).map(function(k){return '<p><b>'+MODES[k].n+'</b> : '+MODES[k].d+'</p>'}).join('')+'</div></div></section>';
    return h+'</div>'}
  function build(C){css();var st=C.cv.parentNode;if(!LB||!st.contains(LB)){OV=document.createElement('canvas');OV.className='tw-ov';st.appendChild(OV);HD=document.createElement('div');HD.className='tw-box tw-hud';HD.hidden=true;st.appendChild(HD);LB=document.createElement('div');LB.className='tw-box tw-lobby';LB.id='tw-lobby';LB.hidden=true;st.appendChild(LB);LB.addEventListener('click',onLobby)}}
  function lobby(show){var C=CT;if(!C)return;build(C);if(show===false){LB.hidden=true;LB.innerHTML='';return}var sc=LB.querySelector('.tw-coll'),y=sc?sc.scrollTop:0;LB.innerHTML=lobbyHtml();LB.hidden=false;HD.hidden=true;EMOPEN=false;C.hide();sc=LB.querySelector('.tw-coll');if(sc)sc.scrollTop=y}
  function goFs(C){var stg=C.cv.parentNode;if(document.body.classList.contains('pp-touch')&&window.PP_fs&&!PP_fs.isOn(stg))try{PP_fs.toggle(stg)}catch(x){}}
  function sendDeck(){if(inNet()&&!PP.net.isHost)PP.net.send({t:'tw-deck',g:'tours',d:myDeck()})}
  function onLobby(e){var b=e.target.closest('button');if(!b||!LB.contains(b)||b.disabled)return;var C=CT,ds=b.dataset,D=decks();e.preventDefault();goFs(C);
    if(ds.twgo){sfx.play('go');sendDeck();lobby(false);var sb=PP.$('tours-start');if(C.duo&&!PP.net.isHost){PP.net.send({t:'ag-req',g:'tours'});C.over('Guerre des Tours · en ligne','Tu es prêt. La partie démarre dès que l\'hôte est là.<br><button type="button" class="ghost tw-menu" data-tw="menu">Retour à l\'accueil</button>',false);return}if(sb)sb.click();return}
    if(ds.twt){TAB=ds.twt;PICK=null;sfx.play('ui');lobby(true);return}
    if(ds.twe!=null){ENS=+ds.twe;PP.store('ag-tours-ens',ENS);sfx.play('tick');lobby(true);return}
    if(ds.twm){sfx.play('ui');if(ds.twm==='open')TAB='modes';else{VAR=ds.twm;PP.store('ag-tours-var',VAR);TAB='play';fresh(C)}lobby(true);return}
    if(ds.twd){var mb=document.querySelector('#v-tours .ag-modes .mode[data-m="'+ds.twd+'"]');sfx.play('ui');if(mb)mb.click();return}
    if(ds.tws){D.cur=+ds.tws;saveDecks(D);PICK=null;sfx.play('tick');sendDeck();lobby(true);return}
    if(ds.twc){if(TAB!=='deck'){TAB='deck';PICK=ds.twc;VT=0;lobby(true);return}var dk=D.d[D.cur],k=ds.twc,inD=dk.indexOf(k)>=0;
      if(PICK&&PICK!==k){var pIn=dk.indexOf(PICK)>=0;if(pIn!==inD){var a=inD?k:PICK,n=inD?PICK:k;dk[dk.indexOf(a)]=n;saveDecks(D);PICK=null;sfx.play('pickup');sendDeck();lobby(true);return}}
      PICK=PICK===k?null:k;VT=0;sfx.play('tick');lobby(true)}}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tw="menu"]');if(!b||!CT||PP.cur()!=='tours')return;e.preventDefault();CT.stop();TAB='play';fresh(CT);lobby(true)});
  document.addEventListener('pp-fs',function(e){var st=e.detail;if(!st||!st.closest||!st.closest('#v-tours'))return;try{var o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(function(){})}catch(x){}});

  /* ==================== INTERFACE EN JEU ==================== */
  var CX=280,CW=84,CG=9,CY=424,CH=88,EB={x:680,y:448,w:62,h:64},EP={x:582,y:236,w:362,h:184};
  function emoAt(x,y){if(!EMOPEN||x<EP.x||x>EP.x+EP.w||y<EP.y||y>EP.y+EP.h)return -1;var c=Math.floor((x-EP.x)/EP.w*5),r=Math.floor((y-EP.y)/EP.h*2);return Math.max(0,Math.min(9,r*5+c))}
  function cardAt(x,y){if(y<CY-14)return -1;for(var i=0;i<4;i++){var cx=CX+i*(CW+CG);if(x>=cx-4&&x<=cx+CW+4)return i}return -1}
  function overUI(x,y){return y>426&&x>210&&x<750}
  function hudInit(){HD.innerHTML='<div class="tw-in"><div class="tw-bar"><div class="tw-pl l"><span></span><b class="tw-d"></b></div><div class="tw-tm"><b class="tw-d"></b><small></small></div><div class="tw-pl r"><span></span><b class="tw-d"></b></div></div><div class="tw-ban" hidden></div><div class="tw-msg" hidden></div><div class="tw-tip"></div><div class="tw-al"></div><div class="tw-tray"><div class="tw-nx">Après<div class="tw-card"></div></div>'+
      [0,1,2,3].map(function(i){return '<div class="tw-hc" style="left:calc(var(--k)*'+(CX-214-3+i*(CW+CG))+')"><div class="tw-card"></div></div>'}).join('')+'<div class="tw-en"><i></i></div><i class="tw-cc tw-eb"><span></span></i><div class="tw-emb">'+artTag('e0')+'</div><div class="tw-emt">Émotes</div></div><div class="tw-emp" hidden>'+R3.EMO.map(function(e,i){return '<div>'+artTag('e'+i)+e.n+'</div>'}).join('')+'</div></div>';
    var q=function(s){return HD.querySelector(s)},Q=function(s){return [].slice.call(HD.querySelectorAll(s))};HD.E={nl:q('.l span'),nr:q('.r span'),cl:q('.l b'),cr:q('.r b'),tm:q('.tw-tm'),tb:q('.tw-tm b'),ts:q('.tw-tm small'),ban:q('.tw-ban'),msg:q('.tw-msg'),tip:q('.tw-tip'),al:q('.tw-al'),nx:q('.tw-nx .tw-card'),hc:Q('.tw-hc'),en:q('.tw-en'),ei:q('.tw-en i'),eb:q('.tw-eb span'),emp:q('.tw-emp'),tray:q('.tw-tray')}}
  function put(e,h){if(e._h!==h){e._h=h;e.innerHTML=h}}
  function hud(U){if(!HD.E)hudInit();var E=HD.E,p=me(),tm=Math.max(0,Math.ceil(S.t)),sp=spect(),e=S.e[p],i;
    function nm(t){return S.nm.filter(function(n,q){return PT[q]===t}).map(PP.esc).join(' · ')}put(E.nl,nm(0));put(E.nr,nm(1));function cr(t,c){return '<i class="tw-cr on" style="--c:#ffd23f"></i>'+crowns(t)}put(E.cl,cr(0));put(E.cr,cr(1));
    put(E.tb,Math.floor(tm/60)+':'+('0'+tm%60).slice(-2));put(E.ts,S.ot?'Prolongation':S.x2?'Énergie ×2':MODES[S.md].n);E.tm.classList.toggle('hot',S.t<=10||S.ot===true);E.tray.style.display=sp?'none':'';
    var K=S.ban?S.ban.txt+S.id0+(S.ban.team):'';if(E.ban._k!==K){E.ban._k=K;E.ban.hidden=!K;if(K)E.ban.innerHTML=artTag(S.ban.id)+'<small>Carte légendaire</small><b class="tw-d" style="color:'+(S.ban.team?'#ffb3a6':'#cfe3ff')+'">'+S.ban.txt+'</b>'}
    var w=LOC&&LOC.warn>0?LOC:S.warn>0&&(S.wp==null?0:S.wp)===p?S:null;E.msg.hidden=!w;if(w){put(E.msg,w.wtxt);E.msg.classList.toggle('ok',!!w.wok)}
    if(sp){put(E.tip,'Tu regardes le match.');return}
    for(i=0;i<4;i++){var id=S.hand[p][i],c=CARDS[id],n=E.hc[i],cd=n.firstChild,k=id;if(!c)continue;if(n._id!==k){var old=n._id;n._id=k;cd.className='tw-card r-'+c.rar;cd.innerHTML=cardIn(id)+'<span class="tw-wait"></span><span class="tw-pips"><i></i><i></i></span>';if(old){n.classList.remove('new');void n.offsetWidth;n.classList.add('new')}}
      var can=e>=c.c,pn=(S.cnt[p][id]||0)%3;cd.classList.toggle('no',!can);n.classList.toggle('on',U.sel===i);n.classList.toggle('up',pn===2&&can);var wt=cd.querySelector('.tw-wait');wt.style.transform='scaleY('+(can?0:Math.max(0,1-e/c.c)).toFixed(3)+')';var pi=cd.querySelectorAll('.tw-pips i');pi[0].classList.toggle('on',pn>0);pi[1].classList.toggle('on',pn>1)}
    var nx=S.deck[p][0];if(E.nx._id!==nx&&CARDS[nx]){E.nx._id=nx;E.nx.className='tw-card r-'+CARDS[nx].rar;E.nx.innerHTML=cardIn(nx)}
    E.ei.style.transform='scaleX('+(e/10).toFixed(3)+')';E.en.classList.toggle('full',e>=9.95);put(E.eb,String(Math.floor(e+.001)));E.emp.hidden=!EMOPEN;
    var s=U.sel>=0&&CARDS[S.hand[p][U.sel]];put(E.tip,s?'<b class="tw-d" style="color:'+RAR[s.rar].col+'">'+s.n+'</b>'+s.d:'');
    if(S.np===4&&!EMOPEN){var a=(p+2)%4,la=S.last[a];put(E.al,'<b>'+PP.esc(S.nm[a])+'</b><u><i style="width:'+Math.round(S.e[a]*10)+'%"></i></u>'+(la&&la.t>0?'a joué : '+CARDS[la.id].n:'prépare son attaque'))}else put(E.al,'')}
  /* barres de vie, chiffres et décors d'émotes : une toile 2D par-dessus la 3D */
  function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
  function bar(g,x,y,w,h,v,team,gold){g.fillStyle=INK;rr(g,x-w/2-1.8,y-1.8,w+3.6,h+3.6,(h+3.6)/2);g.fill();g.fillStyle='#ffffff30';rr(g,x-w/2,y,w,h,h/2);g.fill();if(v<=0)return;g.fillStyle=team?'#ff5a3c':'#43a0ff';rr(g,x-w/2,y,Math.max(h,w*v),h,h/2);g.fill();g.fillStyle='#ffffff66';rr(g,x-w/2+1,y+.6,Math.max(h,w*v)-2,h*.35,h*.2);g.fill();if(gold){g.strokeStyle=GOLD;g.lineWidth=1.4;rr(g,x-w/2-1.8,y-1.8,w+3.6,h+3.6,(h+3.6)/2);g.stroke()}}
  var HT={col:2.9,dra:3.4,mag:2.6,rei:2.8,nec:2.9,cos:2.35,pix:1.7,frm:.95,osl:1.65,bom:1.65,can:1.5,mur:1.75,bel:1.75,spe:2.3};
  function overlay(list,play){var dpr=Math.min(2,window.devicePixelRatio||1),k=Math.max(1,Math.min(2.5,(OV.clientWidth||W)*dpr/W)),w=Math.round(W*k),h=Math.round(H*k);if(OV.width!==w){OV.width=w;OV.height=h}var g=OV.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(k,0,0,k,0,0);if(!play)return;var TM=PT[me()],q;
    var act=R3.state().act;S.u.forEach(function(u){if(u.dep>0||u.hp>=u.max-.5&&!u.up||(hidden(u)&&u.team!==TM))return;var a=act[u.k],x=a?a.x:u.x,y=a?a.y:u.y;q=R3.project(x,y,(HT[u.id]||2.15)*(u.up?1.15:1));bar(g,q[0],q[1]-4,Math.max(22,Math.min(46,16+u.max/30)),4,u.hp/u.max,u.team,u.up)});
    g.textAlign='center';g.textBaseline='middle';
    S.tw.forEach(function(t){if(!t.alive)return;q=R3.project(t.x,t.y+t.r+15,0);bar(g,q[0],q[1],t.king?66:52,7,t.hp/t.max,t.team);g.font='800 9.5px "IBM Plex Mono", monospace';g.lineWidth=3;g.strokeStyle=INK;g.strokeText(Math.ceil(t.hp),q[0],q[1]+4);g.fillStyle='#fff';g.fillText(Math.ceil(t.hp),q[0],q[1]+4);
      if(t.king&&!t.awake){q=R3.project(t.x,t.y,3.6);var z=(S.tt*.6)%1;for(var i=0;i<2;i++){var u=(z+i*.5)%1;g.globalAlpha=Math.sin(u*Math.PI);g.font='400 '+(10+u*9)+'px Anton, Impact, sans-serif';g.lineWidth=3;g.strokeText('Z',q[0]+14+u*14,q[1]+10-u*24);g.fillText('Z',q[0]+14+u*14,q[1]+10-u*24)}g.globalAlpha=1}});
    R3.nums().forEach(function(n){q=R3.proj3(n.x,n.y,n.z);var s=1+Math.max(0,n.t-.65)*4;g.globalAlpha=Math.min(1,n.t*3);g.font='400 '+Math.round((n.v>150?21:n.v>70?17:14)*s)+'px Anton, Impact, sans-serif';g.lineWidth=4;g.strokeStyle=INK;g.lineJoin='round';g.strokeText(n.v,q[0],q[1]);g.fillStyle=n.c;g.fillText(n.v,q[0],q[1])});g.globalAlpha=1;
    var sl=R3.slots();list.forEach(function(e){var s=sl[e.p];if(!s)return;R3.emoFx(g,e.i,s.t,s.x,s.y,s.k);if(S.np===4||S.duel){g.font='700 10px "IBM Plex Mono", monospace';var n=S.nm[e.p],tw=g.measureText(n).width+12;g.fillStyle=e.team?'#c42f1b':'#2563cc';rr(g,e.x-tw/2,e.y-72,tw,15,5);g.fill();g.fillStyle='#fff';g.fillText(n,e.x,e.y-64)}})}

  /* ---------- commandes du joueur (local ou invité en ligne) ---------- */
  function sideOk(team,c,x){return c.spell||(team?x>RX+22:x<RX-22)}
  function warn(U,t){U.warn=1.1;U.wok=0;U.wp=me();U.wtxt=t;sfx.play('lose')}
  function tryPlace(U,x,y){var p=me(),team=PT[p];if(spect()||U.sel<0||y>BOTY+22||y<TOPY-26||x<20||x>940)return false;y=Math.max(TOPY,Math.min(BOTY,y));var id=S.hand[p][U.sel],c=CARDS[id];
    if(S.e[p]<c.c){warn(U,'Pas assez d\'énergie');return false}
    if(!sideOk(team,c,x)){warn(U,'Pose tes troupes de ton côté ('+(team?'à droite':'à gauche')+' de la rivière)');return false}
    if(LOC){PP.net.send({t:'tw-play',g:'tours',i:U.sel,id:id,x:x,y:y});U.sel=-1;return true}
    if(play(0,U.sel,x,y)){U.sel=-1;return true}return false}
  function emote(i){if(spect())return;var n=Date.now();if(n-(emote.t||0)<1200)return;emote.t=n;EMOPEN=false;if(LOC)PP.net.send({t:'tw-emo',g:'tours',i:i});else{say(0,i);botSay(1,[0,2,7,9,6],.55,900)}}
  /* téléphone tenu debout : la scène est tournée de 90°, on tourne aussi le doigt */
  function turned(C){return document.body.classList.contains('pp-touch')&&C.cv.parentNode.classList.contains('fs-on')&&matchMedia('(orientation:portrait)').matches}
  function ptr(C,t,x,y,e){if(e&&turned(C)){var r=C.cv.getBoundingClientRect();x=(e.clientY-r.top)/r.height*W;y=(r.right-e.clientX)/r.width*H}
    var U=LOC||S,f=R3.pick(x,y);U.px=x;U.py=y;U.mx=f[0];U.my=f[1];if(t==='move'){if(U.kc)U.kc.on=false;return}
    if(!C.running||S.over)return;
    if(t==='up'){if(U.drag){U.drag=false;if(!overUI(x,y))tryPlace(U,f[0],f[1])}return}
    if(t!=='down')return;
    var em=emoAt(x,y);if(em>=0){emote(em);return}
    if(!spect()&&x>=EB.x&&x<=EB.x+EB.w&&y>=EB.y){EMOPEN=!EMOPEN;sfx.play('ui');return}EMOPEN=false;
    var ci=spect()?-1:cardAt(x,y);if(ci>=0){U.sel=U.sel===ci&&!U.drag?-1:ci;U.drag=U.sel>=0;sfx.play('tick');return}
    if(!overUI(x,y))tryPlace(U,f[0],f[1])}
  function kcOn(U){if(!U.kc.on){U.kc.on=true;U.kc.x=PT[me()]?660:300;U.kc.y=240;return true}}
  function keyIn(C,code){var U=LOC||S;if(!C.running||!S||S.over||spect())return;var m=/^(Digit|Numpad)([0-9])$/.exec(code);
    if(m){var i=+m[2];if(EMOPEN){emote(i===0?9:i-1);return}if(i<1||i>4)return;i--;U.sel=U.sel===i?-1:i;if(U.sel>=0)kcOn(U);sfx.play('tick');return}
    if(code==='KeyT'){EMOPEN=!EMOPEN;sfx.play('ui');return}
    if(code==='Escape'||code==='KeyE'){U.sel=-1;EMOPEN=false;return}
    if(code==='KeyC'||code==='ShiftLeft'||code==='ShiftRight'){var dir=code==='KeyC'?-1:1;U.sel=U.sel<0?(dir>0?0:3):(U.sel+dir+4)%4;kcOn(U);sfx.play('tick');return}
    if(code==='KeyR'||code==='KeyF'){emote(Math.floor(Math.random()*10));return}
    if(code==='Space'||code==='Enter'||code==='NumpadEnter'){if(U.sel<0){U.sel=0;kcOn(U);sfx.play('tick');return}if(kcOn(U))return;tryPlace(U,U.kc.x,U.kc.y)}}
  function moveCursor(C,U,dt){var K=C.keys,dx=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA||K.KeyQ?1:0),dy=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW||K.KeyZ?1:0);
    if(!dx&&!dy)return;kcOn(U);U.kc.x=Math.max(50,Math.min(910,U.kc.x+dx*330*dt));U.kc.y=Math.max(TOPY,Math.min(BOTY,U.kc.y+dy*330*dt))}

  /* ---------- envoi de la partie aux invités : seulement ce qui sert à l'affichage ---------- */
  var SK={L:1,ai:1,kc:1,pend:1,drag:1,sel:1,mx:1,my:1,px:1,py:1};
  function r1(v){return Math.round(v*10)/10}
  function pack(){var o={};for(var k in S)if(!SK[k])o[k]=S[k];
    o.u=S.u.map(function(u){var c={k:u.k,team:u.team,id:u.id,x:r1(u.x),y:r1(u.y),hp:r1(u.hp),max:u.max,ac:u.ac,alive:u.alive};if(u.up)c.up=1;if(u.dep>0){c.dep=u.dep;c.dep0=u.dep0}if(u.fz>0)c.fz=u.fz;if(u.rev>0)c.rev=u.rev;if(u.tg)c.tg={x:r1(u.tg.x),y:r1(u.tg.y)};return c});
    o.tw=S.tw.map(function(t){var c={};for(var k in t)if(k!=='c'&&k!=='tg')c[k]=t[k];if(t.tg)c.tg={x:r1(t.tg.x),y:r1(t.tg.y)};return c});o.fx=S.fx.map(function(f){return f});return o}

  PP.arcade({id:'tours',three:true,
    duo:{j1:{},j2:{},raw:1,sides:['camp bleu, à gauche','camp rouge, à droite'],local:function(C,code){if(LOC)keyIn(C,code)},get:pack,
      set:function(s){s.u.forEach(function(u){u.c=CARDS[u.id]});s.tw.forEach(function(t){t.c={}});s.kc=S&&S.kc||{x:660,y:240,on:false};S=s}},duoSolo:'mid',
    setup:function(C){CT=C;LOC=null;RD={};R3=window.TW3;var net=C.mode==='online'&&inNet();
      if(net){if(!PP.net.isHost){LOC={sel:-1,mx:0,my:0,warn:0,kc:{x:660,y:240,on:false},drag:false}}
        C.listen(function(m,from){if(m&&m.t==='players'){if(LB&&!LB.hidden&&TAB==='play')lobby(true);return}if(m.g!=='tours'||!PP.net.isHost)return;var i=PP.net.slot(from);if(i<1)return;
          if(m.t==='tw-deck'&&Array.isArray(m.d)){var d=m.d.filter(function(k,j){return ALL.indexOf(k)>=0&&m.d.indexOf(k)===j});if(d.length===8)RD[from]=d;return}
          if(!S||S.over||!C.running||i>=S.hum)return;var p=S.pm[i];
          if(m.t==='tw-play'){var n=m.i|0,id=S.hand[p][n],c=CARDS[id],x=+m.x,y=+m.y;if(!c||m.id&&m.id!==id||!isFinite(x)||!isFinite(y)||!sideOk(PT[p],c,x))return;play(p,n,x,y)}
          if(m.t==='tw-emo'){var q=m.i|0;if(q>=0&&q<10)say(p,q)}})}
      fresh(C);C.keysText('Glisse une carte sur ton côté du terrain (ou touche la carte puis le terrain) · <kbd>1</kbd>–<kbd>4</kbd> et flèches + <kbd>Espace</kbd> au clavier · <kbd>T</kbd> émotes · manette : LB/RB carte, A poser');
      if(!R3){C.over('Guerre des Tours','Ce jeu a besoin de la 3D, et ton navigateur ne la propose pas. Essaie avec un autre navigateur ou active l\'accélération graphique.',false);return}
      try{R3.init(C,CARDS)}catch(e){console.error(e);R3=null;C.over('Guerre des Tours','Ce jeu a besoin de la 3D, et ton navigateur ne la propose pas. Essaie avec un autre navigateur ou active l\'accélération graphique.',false);return}
      TAB='play';setTimeout(function(){if(CT===C&&PP.cur()==='tours'){sendDeck();if(!C.running)lobby(true)}},0);lobby(true)},
    start:function(C){fresh(C);lobby(false)},
    close:function(){if(LB){LB.hidden=true;HD.hidden=true}},
    key:function(C,code,down){if(!down||LOC)return;keyIn(C,code)},
    mouse:function(C,t,x,y,e){if(R3&&S)ptr(C,t,x,y,e)},
    step:function(C,dt){try{stepIn(C,dt)}catch(e){console.error(e)}},
    draw:function(C,dt){if(R3)try{drawIn(C,dt)}catch(e){console.error(e)}}
  });
  function stepIn(C,dt){S.tt+=dt;S.warn=Math.max(0,S.warn-dt);S.em.forEach(function(e){e.t-=dt});S.em=S.em.filter(function(e){return e.t>0});if(S.ban){S.ban.t-=dt;if(S.ban.t<=0)S.ban=null}S.clr=Math.max(0,(S.clr||0)-dt);
      S.fx.forEach(function(f){f.t-=dt;if(f.k==='met'&&f.t<=0&&!f.done){f.done=1;var c=CARDS[f.id],K=f.K||1;
          if(c.fz){var rad=c.spl*(K>1?1.2:1);S.u.forEach(function(u){if(u.alive&&u.team!==f.team&&Math.hypot(u.x-f.x,u.y-f.y)<rad+u.r)u.fz=c.fz*K});S.tw.forEach(function(t){if(t.alive&&t.team!==f.team&&Math.hypot(t.x-f.x,t.y-f.y)<rad+t.r)t.fz=c.fz*K*.6});fx({k:'boom',x:f.x,y:f.y,t:.5,r:rad,ice:1});sfx.play('ui')}
          else if(c.bolt){var cand=S.u.filter(function(u){return u.alive&&u.team!==f.team&&Math.hypot(u.x-f.x,u.y-f.y)<c.spl+u.r}).concat(S.tw.filter(function(t){return t.alive&&t.team!==f.team&&Math.hypot(t.x-f.x,t.y-f.y)<c.spl+t.r}));cand.sort(function(a,b){return b.hp-a.hp});if(!cand.length)fx({k:'bolt',x:f.x,y:f.y,t:.22});cand.slice(0,c.bolt).forEach(function(o){fx({k:'bolt',x:o.x,y:o.y,t:.22});hurt(C,o,c.dmg*K*(o.tw?.4:1))});sfx.play('crash')}
          else{blast(C,f.team,f.x,f.y,c.spl,c.dmg*K);fx({k:'boom',x:f.x,y:f.y,t:.4,r:c.spl});sfx.play('crash')}}});S.fx=S.fx.filter(function(f){return f.t>0});
      if(S.over)return;
      S.last.forEach(function(l){if(l)l.t-=dt});
      var x2=S.md==='x3'?3:(S.t<60||S.sd&&S.md!=='ms')?2:1;if(x2>1&&!S.x2&&S.md!=='x3'){S.x2=true;C.pop('ÉNERGIE ×2',PUR,'54px');sfx.play('boost')}
      var rate=x2/2.4,p;for(p=0;p<S.np;p++)S.e[p]=Math.min(10,S.e[p]+dt*rate);
      for(p=0;p<S.np;p++)if(S.bot[p])ai(C,p,dt);
      S.u.slice().forEach(function(u){if(u.alive&&!S.over)stepUnit(C,u,dt)});S.tw.forEach(function(t){stepTower(C,t,dt)});
      var due=[];S.pend=S.pend.filter(function(q){q.t-=dt;if(q.f){q.f.x2=q.T.x;q.f.y2=q.T.y}if(q.t<=0){due.push(q);return false}return true});due.forEach(function(q){if(!S.over)land(C,q)});
      /* les troupes ne se marchent pas dessus (les volants passent au-dessus) */
      for(var i=0;i<S.u.length;i++)for(var j=i+1;j<S.u.length;j++){var a=S.u[i],b=S.u[j];if(!a.alive||!b.alive||!!a.c.fly!==!!b.c.fly)continue;var dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=(a.r+b.r)*1.12;if(d<m&&d>0){var pp=(m-d)/2,nx=dx/d,ny=dy/d;if(a.c.sp){a.x-=nx*pp;a.y-=ny*pp}if(b.c.sp){b.x+=nx*pp;b.y+=ny*pp}}}
      S.u.forEach(function(u){u.y=Math.max(TOPY+6,Math.min(BOTY-6,u.y))});S.u=S.u.filter(function(u){return u.alive});
      if(S.over)return;S.t-=dt;
      if(S.t<=0){var c0=crowns(0),c1=crowns(1);if(!S.sd||S.md==='ms'&&!S.ot){if(c0!==c1)finish(C,c0>c1?1:-1);else if(S.md==='ms'){var h0=0,h1=0;S.tw.forEach(function(t){if(t.team)h1+=t.hp/t.max;else h0+=t.hp/t.max});finish(C,Math.abs(h0-h1)<.02?0:h0>h1?1:-1)}else{S.sd=true;S.ot=true;S.t=60;C.pop(S.md==='td'?'PROLONGATION : PROCHAIN TOUCHDOWN !':'PROLONGATION !',YEL,'50px');sfx.play('go')}}
        else{var g0=0,g1=0;S.tw.forEach(function(t){if(t.team)g1+=t.hp/t.max;else g0+=t.hp/t.max});finish(C,S.md==='td'||Math.abs(g0-g1)<.02?0:g0>g1?1:-1)}}}
  function drawIn(C,dt){if(!S)fresh(C);var lob=LB&&!LB.hidden;if(C.running&&lob){lobby(false);lob=false}var play=!lob&&(C.running||S.tt>0||!!S.over||!C.ovShown),ME=me(),TM=PT[ME],U=LOC||S,o={lobby:lob,team:TM,guest:!!LOC,spect:spect(),win:S.win,clear:S.clr>0,focus:S.over&&S.win&&S.foc?S.foc:null};if(!U.kc)U.kc={x:300,y:240,on:false};if(LOC&&LOC.warn>0)LOC.warn-=dt;
      if(C.running&&!S.over)moveCursor(C,U,dt||0);
      if(lob){var D=decks();o.deck=D.d[D.cur];var v=LB.querySelector('canvas[data-view]');if(v){VT+=dt;R3.view(v,v.dataset.view,VT)}}
      else{if(U.sel>=0&&C.running&&!S.over&&!spect()){var id=S.hand[ME][U.sel],c=CARDS[id],K=U.kc.on,x=K?U.kc.x:U.mx,y=K?U.kc.y:U.my,on=K||(!overUI(U.px,U.py)&&y>TOPY-26&&y<BOTY+22&&x>20&&x<940);if(c)o.ghost={id:id,team:TM,spell:c.spell,x:x,y:Math.max(TOPY,Math.min(BOTY,y)),n:c.cnt||1,r:c.spell?c.spl:c.rng>40?c.rng:0,ok:sideOk(TM,c,x)&&S.e[ME]>=c.c,on:on}}
        o.emo=S.em.map(function(e){var t=PT[e.p];return {p:e.p,i:e.i,n:e.n,t:e.t,team:t,x:t?846:114,y:e.p>1?292:142}})}
      R3.frame(S,o,Math.min(.05,dt||0));overlay(o.emo||[],!lob);if(HD){HD.hidden=lob||!C.running&&!S.over&&!S.id0;if(!HD.hidden)hud(U)}}
  if(/^(localhost|127\.)/.test(location.hostname))window.TWDBG={get S(){return S},get C(){return CT},CARDS:CARDS,play:play,spawn:spawn,say:say,step:stepIn,fresh:fresh,lobby:lobby,setVar:function(v){VAR=v}};
})();

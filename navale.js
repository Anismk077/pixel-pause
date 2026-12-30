/* Pixel Pause — Bataille navale (v2 : refaite de zéro)
   - écran d'accueil qui explique le jeu, de 2 à 4 joueurs (contre des ordis ou entre potes du salon) ;
   - un vrai océan animé et de vrais navires dessinés (vedette, frégate, destroyer, cuirassé, porte-avions…) ;
   - flotte libre : un budget de cases à répartir comme on veut (un grand navire ou plein de petits),
     avec les boutons Tourner, Hasard, Annuler, Vider et Prêt ;
   - chaque tir est un obus qui vole : gerbe d'eau et trou dans la mer si c'est raté, explosion et navire en feu si c'est touché,
     visibles aussi quand c'est l'ordi ou un pote qui te tire dessus ;
   - en solo, 3 niveaux d'ordi : Facile, Normal et Difficile (il raisonne sur ce qu'il voit, il ne triche jamais). */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff',GRN='#3fe09a';
  var S=null,CN=null,tok=0,SIZES=[10,12,14,16],LET='ABCDEFGHIJKLMNOP',PCOL=[RED,YEL,BLU,GRN],
    BUDGET={10:20,12:28,14:36,16:44},MAXL={10:6,12:7,14:8,16:8},FLY=700,
    DIFF=[['easy','Facile','Tire un peu au hasard'],['normal','Normal','Finit les navires touchés'],['hard','Difficile','Calcule où tu caches ta flotte']],
    NAMES=['','Vedette','Patrouilleur','Frégate','Destroyer','Croiseur','Cuirassé','Porte-avions','Porte-avions'];
  function now(){return performance.now()}
  function touch(){return document.body.classList.contains('pp-touch')}
  function optN(){var n=PP.store('nv-n');return SIZES.indexOf(n)>=0?n:10}
  function optP(){var p=PP.store('nv-p');return p>=2&&p<=4?p:2}
  function optD(){var d=PP.text('nv-d');return d==='easy'||d==='hard'?d:'normal'}
  function grid0(N,v){var b=[];for(var i=0;i<N;i++){b.push([]);for(var j=0;j<N;j++)b[i].push(v||0)}return b}
  function cellsOf(s){var c=[];for(var k=0;k<s.len;k++)c.push([s.x+(s.h?k:0),s.y+(s.h?0:k)]);return c}
  function used(list){return list.reduce(function(a,s){return a+s.len},0)}
  /* un navire ne déborde pas et ne touche aucun autre, même en diagonale */
  function fits(N,occ,s){var c=cellsOf(s);for(var i=0;i<c.length;i++){var x=c[i][0],y=c[i][1];if(x<0||y<0||x>=N||y>=N)return false;for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){var a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<N&&b<N&&occ[a][b])return false}}return true}
  function occOf(N,list,skip){var o=grid0(N);list.forEach(function(s,i){if(i!==skip)cellsOf(s).forEach(function(c){o[c[0]][c[1]]=i+1})});return o}
  /* flotte au hasard : des navires de tailles variées qui remplissent tout le budget */
  function randomLay(N,B){var M=MAXL[N];
    for(var t=0;t<400;t++){var lens=[],rem=B;while(rem>0){var top=Math.min(M,rem),L;do{L=1+(Math.random()*top|0)}while(L===1&&rem>1&&Math.random()<.6);lens.push(L);rem-=L}
      lens.sort(function(a,b){return b-a});var list=[],ok=true;
      for(var i=0;i<lens.length&&ok;i++){var s={len:lens[i],x:0,y:0,h:true},o=occOf(N,list),done=false;
        for(var k=0;k<300&&!done;k++){s.h=Math.random()<.5;s.x=Math.random()*(s.h?N-s.len+1:N)|0;s.y=Math.random()*(s.h?N:N-s.len+1)|0;if(fits(N,o,s))done=true}
        if(done)list.push(s);else ok=false}
      if(ok)return list}
    return null}
  function board(N,B,list){var F={N:N,B:B,b:grid0(N),ships:[],shots:grid0(N),hits:0,real:true,last:null,wrecks:[]};list.forEach(function(s,i){var c=cellsOf(s);c.forEach(function(q){F.b[q[0]][q[1]]=i+1});F.ships.push({len:s.len,cells:c,hits:0})});return F}
  function view(N,B){return {N:N,B:B,b:grid0(N),ships:[],shots:grid0(N),hits:0,real:false,last:null,wrecks:[]}}
  function shootAt(F,x,y){var id=F.b[x][y];F.shots[x][y]=id?2:1;if(!id)return {hit:false,sunk:null,len:0};var sh=F.ships[id-1];sh.hits++;return {hit:true,sunk:sh.hits===sh.len?sh.cells:null,len:sh.len}}
  function allSunk(F){return F.ships.every(function(s){return s.hits===s.len})}
  function markSunk(F,cells){var N=F.N;cells.forEach(function(q){for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){var a=q[0]+dx,b=q[1]+dy;if(a>=0&&b>=0&&a<N&&b<N&&!F.shots[a][b])F.shots[a][b]=3}});cells.forEach(function(q){F.shots[q[0]][q[1]]=4})}
  function shipOfCells(c){var xs=c.map(function(q){return q[0]}),ys=c.map(function(q){return q[1]}),x=Math.min.apply(null,xs),y=Math.min.apply(null,ys),h=c.length>1&&ys[0]===ys[1];return {x:x,y:y,len:c.length,h:c.length===1?true:h}}
  function left(F){return F.B-F.hits}
  function aliveN(){return S.P.filter(function(p){return p.alive}).length}
  function nextAlive(i){var n=S.P.length;for(var k=1;k<=n;k++){var j=(i+k)%n;if(S.P[j].alive)return j}return i}
  function opps(i){var r=[];S.P.forEach(function(p,j){if(j!==i&&p.alive)r.push(j)});return r}
  function fixTgt(){var o=opps(S.me);if(o.indexOf(S.tgt)<0)S.tgt=o.length?o[0]:S.tgt}
  function K(to,x,y){return to+':'+x+':'+y}

  function fresh(C,N,names,me,ids){tok++;var B=BUDGET[N];
    S={N:N,B:B,P:names.map(function(n,i){return {name:n,bot:C.mode==='solo'&&i!==me,alive:true,F:view(N,B),id:ids?ids[i]:null,out:0}}),me:me,turn:0,tgt:me===0?1:0,ph:'pre',count:0,hitsDone:0,msg:'',
      hover:null,pl:[],hist:[],drag:null,sel:-1,pick:3,ori:true,bad:null,ready:{},deaths:0,busy:false,g:null,solo:C.mode==='solo',diff:optD(),fx:[],pend:{},alert:null,mx:-1,my:-1}}
  function saveLay(){try{PP.text('nv2-lay-'+S.N,JSON.stringify(S.pl.map(function(s){return [s.len,s.x,s.y,s.h?1:0]})))}catch(e){}}
  function loadLay(N){try{var a=JSON.parse(PP.text('nv2-lay-'+N)||'null');if(!a||!a.length)return null;var list=a.map(function(q){return {len:q[0]|0,x:q[1]|0,y:q[2]|0,h:!!q[3]}});
      if(used(list)!==BUDGET[N]||list.some(function(s){return s.len<1||s.len>MAXL[N]}))return null;for(var i=0;i<list.length;i++)if(!fits(N,occOf(N,list,i),list[i]))return null;return list}catch(e){return null}}
  function initPlace(C){var saved=loadLay(S.N);S.pl=saved||[];S.hist=[];S.ph='place';S.sel=-1;S.drag=null;S.pick=Math.min(3,MAXL[S.N]);S.ori=true;
    S.msg=saved?'Ta dernière flotte est remise en place':'Choisis un navire, puis touche la mer';
    C.keysText('Choisis un navire au chantier puis touche la mer pour le poser · glisse un navire pour le déplacer (hors de la mer = supprimé) · touche-le pour le tourner (<kbd>R</kbd>) · <kbd>Retour</kbd> annule')}

  /* ---------- écrans de départ et de fin ---------- */
  function chip(k,v,on,t,sub){return '<button type="button" data-nv-'+k+'="'+v+'" style="font:700 12px \'IBM Plex Mono\',monospace;padding:7px 12px;margin:3px;border-radius:999px;border:1.5px solid '+(on?YEL:'rgba(241,236,226,.4)')+';cursor:pointer;background:'+(on?YEL:'rgba(255,255,255,.04)')+';color:'+(on?INK:CR)+'">'+t+(sub?'<small style="display:block;font-weight:400;font-size:10px;opacity:.75">'+sub+'</small>':'')+'</button>'}
  function row(label,inner){return '<div style="margin-top:8px"><small style="opacity:.7;display:block;margin-bottom:2px;letter-spacing:.08em;text-transform:uppercase;font-size:10px">'+label+'</small>'+inner+'</div>'}
  function steps(){var B=BUDGET[optN()],st=[['⚓','1 · Construis ta flotte','Tu as '+B+' cases à répartir : un énorme cuirassé ou plein de petites vedettes. Les navires ne se touchent pas.'],
      ['🎯','2 · Tirez chacun votre tour','Vise une case de la mer ennemie. Touché : tu rejoues. Raté : la main passe.'],['🔥','3 · Coule tout','Un navire coule quand toutes ses cases brûlent. Le dernier avec un navire à flot gagne.']];
    return '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:2px 0 4px">'+st.map(function(s){return '<div style="flex:1 1 150px;max-width:210px;text-align:left;background:rgba(63,169,255,.08);border:1px solid rgba(63,169,255,.3);border-radius:10px;padding:8px 10px"><div style="font-size:18px;line-height:1">'+s[0]+'</div><b style="display:block;color:'+CR+';margin:3px 0 2px;font-size:12px">'+s[1]+'</b><span style="font-size:11px;line-height:1.35;display:block">'+s[2]+'</span></div>'}).join('')+'</div>'}
  function opts(solo){var n=optN(),p=optP(),d=optD(),h='';
    if(solo){h+=row('Joueurs',[2,3,4].map(function(v){return chip('p',v,v===p,v+' joueurs',v===2?'toi + 1 ordi':'toi + '+(v-1)+' ordis')}).join(''));
      h+=row('Niveau des ordis',DIFF.map(function(q){return chip('d',q[0],q[0]===d,q[1],q[2])}).join(''))}
    return h+row('Taille de la mer',SIZES.map(function(v){return chip('n',v,v===n,v+'×'+v,BUDGET[v]+' cases de flotte')}).join(''))}
  function intro(C){S.reov=function(){intro(C)};
    if(C.mode==='solo'){C.over('Bataille navale',steps()+opts(true),'Construire ma flotte',function(){startSolo(C)});return}
    var pl=C.net.players||[];
    if(!C.net.isHost){C.over('Bataille navale',steps()+'<br>De 2 à 4 joueurs du salon. Le chef choisit la taille de la mer et lance la partie, puis chacun construit sa flotte.',false);C.net.relay({t:'nv-hi'});return}
    C.over('Bataille navale',steps()+'<div style="margin-top:6px">'+Math.min(4,pl.length)+' joueur'+(pl.length>1?'s':'')+' dans le salon'+(pl.length>4?' (les 4 premiers jouent)':'')+'. À ton tour, tu choisis la flotte que tu vises.</div>'+opts(false),'Lancer la partie',function(){hostLaunch(C)})}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-nv-n],[data-nv-p],[data-nv-d]');if(!b||!CN||!S||PP.cur()!=='navale')return;e.preventDefault();
    if(b.dataset.nvN)PP.store('nv-n',+b.dataset.nvN);if(b.dataset.nvP)PP.store('nv-p',+b.dataset.nvP);if(b.dataset.nvD)PP.text('nv-d',b.dataset.nvD);sfx.play('ui');if(S.reov)S.reov()});
  function startSolo(C){var p=optP(),names=['Toi'],bn=['Amiral Bot','Capitaine Ordi','Corsaire 3000'];for(var i=1;i<p;i++)names.push(bn[i-1]);fresh(C,optN(),names,0,null);initPlace(C);C.go()}
  function hostLaunch(C){var pl=C.net.players||[];if(pl.length<2){PP.toast('Il faut au moins 2 joueurs dans le salon','warn');return}
    var cfg={t:'nv-cfg',v:2,g:Math.random().toString(36).slice(2,9),n:optN(),ids:pl.slice(0,4).map(function(p){return p.id})};
    fromCfg(C,cfg);C.net.relay(cfg);initPlace(C);C.go()}
  function fromCfg(C,cfg){var pl=C.net.players||[],names=cfg.ids.map(function(id,i){var p=pl.filter(function(q){return q.id===id})[0];return p&&p.name?String(p.name).slice(0,14):'Joueur '+(i+1)});
    fresh(C,cfg.n,names,cfg.ids.indexOf(C.net.me.id),cfg.ids);S.g=cfg.g;S.cfg=cfg;S.ids=cfg.ids}
  function onCfg(C,d){C.stop();fromCfg(C,d);
    if(S.me<0){S.ph='spect';C.over('Bataille navale','Une partie est lancée entre les 4 premiers du salon. Attends la prochaine !',false);return}
    S.reov=null;C.over('Bataille navale',steps()+S.P.length+' joueurs · mer '+S.N+'×'+S.N+' · '+S.B+' cases de flotte chacun.<br>Construis ta flotte, puis appuie sur Prêt.','Construire ma flotte',function(){initPlace(C);C.go()})}
  function finish(C,w){S.ph='over';tok++;var n=S.P.length,mp=S.P[S.me],rank=mp.alive?1:n-mp.out+1,won=w===S.me,rec='';
    sfx.play(won?'win':'lose');
    var acc=S.count?Math.round(S.hitsDone/S.count*100):0;
    if(won){C.win();if(S.solo){var key='tirs2-'+S.N+'-'+n+'-'+S.diff,nb=C.best(key,S.count,true);rec=nb?'<br><b>Nouveau record</b> pour ce réglage !':'<br>Record : <b>'+C.best(key)+'</b> tirs'}}
    var order=S.P.map(function(p,i){return i}).sort(function(a,b){var A=S.P[a],B=S.P[b];return (A.alive?1e3:A.out)<(B.alive?1e3:B.out)?1:-1});
    var tab=n>2?'<br>'+order.map(function(i,k){return (k+1)+'. '+(i===S.me?'<b>Toi</b>':PP.esc(S.P[i].name))}).join(' · '):'';
    var title=won?'Victoire, amiral !':n>2?'Tu finis '+(rank===1?'1er':rank+'e')+' sur '+n:'Ta flotte est coulée';
    var msg='Tirs : <b>'+S.count+'</b> · précision '+acc+' %'+rec+tab;
    setTimeout(function(){if(PP.cur()!=='navale'||S.ph!=='over')return;C.stop();
      if(S.solo){S.reov=function(){C.over(title,msg+opts(true),'Rejouer',function(){startSolo(C)})};S.reov()}
      else if(C.net.isHost){S.reov=function(){C.over(title,msg+opts(false),'Revanche',function(){hostLaunch(C)})};S.reov()}
      else C.over(title,msg+'<br>Le chef relance la revanche.',false)},1600)}

  /* ---------- tirs : l'obus vole, puis on montre le résultat ---------- */
  function resolveLocal(f,to,x,y){var F=S.P[to].F,r;if(F.shots[x][y]&&F.shots[x][y]!==3)r={hit:false,sunk:null,dup:true,len:0};else r=shootAt(F,x,y);
    return {f:f,to:to,x:x,y:y,hit:r.hit,sunk:r.sunk,len:r.len,dup:!!r.dup,dead:!!(r.sunk&&allSunk(F))}}
  function land(C,r){if(r.dup)return apply(C,r);var t=tok,k=K(r.to,r.x,r.y),a=S.fx.filter(function(q){return q.k==='shell'&&q.key===k&&!q.done})[0];
    if(!a){a={k:'shell',key:k,f:r.f,to:r.to,x:r.x,y:r.y,t0:now(),dur:FLY};S.fx.push(a);sfx.play('shoot')}
    S.pend[k]=1;a.r=r;setTimeout(function(){if(t!==tok||!S)return;a.done=true;delete S.pend[k];impact(C,r);apply(C,r)},Math.max(0,a.t0+a.dur-now()))}
  function impact(C,r){var t=now(),seed=Math.random()*1000,big=!!r.sunk;
    S.fx.push({k:r.hit?'boom':'splash',to:r.to,x:r.x,y:r.y,t0:t,dur:r.hit?(big?1600:1150):950,big:big,seed:seed,parts:parts(big?22:14)});
    if(r.hit){sfx.play(big?'kill':'hit');if(big)setTimeout(function(){sfx.play('crash')},120);if(r.f===S.me||r.to===S.me)C.shake(big?10:5)}else sfx.play('tick')}
  function parts(n){var a=[];for(var i=0;i<n;i++)a.push({a:Math.random()*Math.PI*2,s:.5+Math.random(),r:.06+Math.random()*.08,c:Math.random()});return a}
  function apply(C,r){if(!S||S.ph!=='play'&&S.ph!=='wait')return;var p=S.P[r.to],sh=S.P[r.f],F=p&&p.F;if(!F||!sh)return;
    if(!r.dup&&!F.real&&!(F.shots[r.x][r.y]&&F.shots[r.x][r.y]!==3))F.shots[r.x][r.y]=r.hit?2:1;
    if(!r.dup){F.last=[r.x,r.y];if(r.hit)F.hits++}
    if(r.sunk&&!r.dup){markSunk(F,r.sunk);F.wrecks.push(shipOfCells(r.sunk))}
    var nmS=NAMES[r.len]||'navire';
    if(r.f===S.me){S.busy=false;if(r.hit&&!r.dup){S.hitsDone++;if(r.sunk){S.msg=nmS+' ennemi coulé ! Rejoue';C.pop('COULÉ !',RED)}else S.msg='Touché ! Rejoue'}else S.msg='Dans l\'eau… la main passe'}
    else if(r.to===S.me){if(r.hit){S.msg=sh.name+(r.sunk?' a coulé ton '+nmS.toLowerCase():' a touché ton '+nmS.toLowerCase());S.alert={t0:now(),txt:r.sunk?'TON '+nmS.toUpperCase()+' A COULÉ':'TON '+nmS.toUpperCase()+' EST EN FEU !',col:RED}}else S.msg=sh.name+' a tiré dans l\'eau'}
    else S.msg=sh.name+' → '+p.name+(r.sunk?' : coulé !':r.hit?' : touché':' : dans l\'eau');
    if(r.dead&&p.alive){p.alive=false;p.out=++S.deaths;if(r.to===S.me){if(aliveN()>1)S.msg='Ta flotte est coulée : tu regardes la fin'}else C.pop((p.name+' coulé').toUpperCase(),YEL)}
    if(aliveN()<=1){var w=-1;S.P.forEach(function(q,i){if(q.alive)w=i});return finish(C,w)}
    if(S.solo&&!S.P[S.me].alive)return finish(C,-1);
    if(!(r.hit&&!r.dup&&sh.alive))S.turn=nextAlive(r.f);
    fixTgt();
    if(S.solo&&S.P[S.turn].bot)botLater(C)}
  function fire(C,x,y){var to=S.tgt;S.count++;S.busy=true;S.msg='Obus en vol…';
    if(S.solo){land(C,resolveLocal(S.me,to,x,y));return}
    S.fx.push({k:'shell',key:K(to,x,y),f:S.me,to:to,x:x,y:y,t0:now(),dur:FLY});sfx.play('shoot');
    C.net.relay({t:'nv-shot',g:S.g,f:S.me,to:to,x:x,y:y})}

  /* ---------- les ordis : ils ne voient que ce que tout le monde voit (tirs ratés, touchés, coulés) ---------- */
  function hasHit(F){for(var x=0;x<F.N;x++)for(var y=0;y<F.N;y++)if(F.shots[x][y]===2)return true;return false}
  function freeList(F){var a=[];for(var x=0;x<F.N;x++)for(var y=0;y<F.N;y++)if(!F.shots[x][y])a.push({x:x,y:y});return a}
  function pickR(a){return a[Math.random()*a.length|0]}
  /* cases forcément vides : en diagonale d'un touché (les navires ne se touchent pas) */
  function emptyMap(F){var N=F.N,E=grid0(N,0);for(var x=0;x<N;x++)for(var y=0;y<N;y++){if(F.shots[x][y])E[x][y]=1;if(F.shots[x][y]===2)[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(d){var a=x+d[0],b=y+d[1];if(a>=0&&b>=0&&a<N&&b<N)E[a][b]=1})}return E}
  function clusters(F){var N=F.N,seen=grid0(N),out=[];for(var x=0;x<N;x++)for(var y=0;y<N;y++)if(F.shots[x][y]===2&&!seen[x][y]){var st=[[x,y]],c=[];seen[x][y]=1;
      while(st.length){var q=st.pop();c.push(q);[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var a=q[0]+d[0],b=q[1]+d[1];if(a>=0&&b>=0&&a<N&&b<N&&!seen[a][b]&&F.shots[a][b]===2){seen[a][b]=1;st.push([a,b])}})}out.push(c)}return out}
  function adj(F,c){var N=F.N,o=[];c.forEach(function(q){[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var a=q[0]+d[0],b=q[1]+d[1];if(a>=0&&b>=0&&a<N&&b<N&&!F.shots[a][b])o.push({x:a,y:b})})});return o}
  function hardTarget(F,c){var N=F.N,E=emptyMap(F),Mx=Math.min(MAXL[N],left(F)+c.length),cand=[],inC={};c.forEach(function(q){inC[q[0]+','+q[1]]=1});
    var dirs=c.length>1?(c[0][0]===c[1][0]?[[0,1]]:[[1,0]]):[[1,0],[0,1]];
    dirs.forEach(function(d){var h=d[0]===1;for(var L=c.length+1;L<=Mx;L++){
        var mn=Math.min.apply(null,c.map(function(q){return h?q[0]:q[1]})),mx=Math.max.apply(null,c.map(function(q){return h?q[0]:q[1]})),fix=h?c[0][1]:c[0][0];
        for(var st=mx-L+1;st<=mn;st++){var ok=true,cells=[];for(var k=0;k<L&&ok;k++){var v=st+k,x=h?v:fix,y=h?fix:v;if(v<0||v>=N){ok=false;break}if(inC[x+','+y])continue;if(E[x][y])ok=false;else cells.push(x+','+y)}
          if(ok)cells.forEach(function(s){var i=cand.map(function(q){return q.s}).indexOf(s);if(i<0)cand.push({s:s,w:1});else cand[i].w++})}}});
    if(!cand.length)return null;var m=Math.max.apply(null,cand.map(function(q){return q.w})),best=cand.filter(function(q){return q.w===m}),b=pickR(best).s.split(',');return {x:+b[0],y:+b[1]}}
  function hardHunt(F){var N=F.N,E=emptyMap(F),Mx=Math.min(MAXL[N],left(F)),D=grid0(N);
    for(var L=1;L<=Mx;L++){var w=L===1?.35:1;for(var hh=0;hh<2;hh++){if(L===1&&hh)break;var h=!hh;
      for(var x=0;x<=(h?N-L:N-1);x++)for(var y=0;y<=(h?N-1:N-L);y++){var ok=true;for(var k=0;k<L&&ok;k++)if(E[h?x+k:x][h?y:y+k])ok=false;if(ok)for(k=0;k<L;k++)D[h?x+k:x][h?y:y+k]+=w}}}
    var m=0,a=[];for(x=0;x<N;x++)for(y=0;y<N;y++)if(!F.shots[x][y]){if(D[x][y]>m+1e-9){m=D[x][y];a=[{x:x,y:y}]}else if(Math.abs(D[x][y]-m)<1e-9)a.push({x:x,y:y})}
    return a.length?pickR(a):pickR(freeList(F))}
  function normalShot(F){var N=F.N,out=[];for(var x=0;x<N;x++)for(var y=0;y<N;y++)if(F.shots[x][y]===2)[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var a=x+d[0],b=y+d[1];if(a<0||b<0||a>=N||b>=N||F.shots[a][b])return;
      var bx=x-d[0],by=y-d[1],line=bx>=0&&by>=0&&bx<N&&by<N&&F.shots[bx][by]===2;out.push({x:a,y:b,s:line?2:1})});
    if(out.length){var m=Math.max.apply(null,out.map(function(q){return q.s}));return pickR(out.filter(function(q){return q.s===m}))}
    var c=freeList(F).filter(function(q){return (q.x+q.y)%2===0});return c.length?pickR(c):pickR(freeList(F))}
  function easyShot(F){var a=hasHit(F)&&Math.random()<.45?adj(F,clusters(F)[0]||[]):[];return a.length?pickR(a):pickR(freeList(F))}
  function botShot(i){var tg=opps(i);if(!tg.length)return null;var d=S.diff,j;
    var hot=tg.filter(function(q){return hasHit(S.P[q].F)});
    if(d==='easy')j=pickR(tg);else if(hot.length)j=pickR(hot);else if(d==='hard'){var m=Math.min.apply(null,tg.map(function(q){return left(S.P[q].F)}));j=pickR(tg.filter(function(q){return left(S.P[q].F)===m}))}else j=pickR(tg);
    var F=S.P[j].F,c;
    if(d==='easy')c=easyShot(F);else if(d==='normal')c=normalShot(F);
    else{var cl=clusters(F);c=cl.length?hardTarget(F,cl[0]):null;if(!c)c=cl.length?pickR(adj(F,cl[0]))||hardHunt(F):hardHunt(F)}
    return c?{j:j,x:c.x,y:c.y}:null}
  function botLater(C){var t=tok;setTimeout(function(){if(t!==tok||!S||S.ph!=='play'||PP.cur()!=='navale')return;var i=S.turn;if(!S.P[i].bot)return;
    var s=botShot(i);if(!s)return;land(C,resolveLocal(i,s.j,s.x,s.y))},S.P.length>2?650:800)}
  function checkAll(C){if(S.ph!=='wait')return;for(var i=0;i<S.P.length;i++)if(S.P[i].alive&&!S.ready[i])return;
    S.ph='play';if(aliveN()<=1){var w=-1;S.P.forEach(function(q,i){if(q.alive)w=i});finish(C,w);return}S.turn=S.P[0].alive?0:nextAlive(0);fixTgt();sfx.play('go');S.msg=S.turn===S.me?'À toi de tirer':'C\'est '+S.P[S.turn].name+' qui commence';C.pop('FEU !',RED,'90px')}
  function dropGone(C){if(!S||S.solo||!S.ids||(S.ph!=='play'&&S.ph!=='wait'&&S.ph!=='place'))return;var ids=(C.net.players||[]).map(function(p){return p.id}),ch=false;
    S.P.forEach(function(p,i){if(p.alive&&p.id&&ids.indexOf(p.id)<0&&i!==S.me){p.alive=false;p.out=++S.deaths;ch=true;S.msg=p.name+' a quitté la partie'}});if(!ch)return;
    if(S.ph==='place')return;
    if(aliveN()<=1){var w=-1;S.P.forEach(function(q,i){if(q.alive)w=i});finish(C,w);return}
    if(!S.P[S.turn].alive)S.turn=nextAlive(S.turn);if(S.busy&&!S.P[S.tgt].alive)S.busy=false;fixTgt();checkAll(C)}
  function ready(C){var u=used(S.pl);if(u!==S.B){S.msg=u<S.B?'Il te reste '+(S.B-u)+' case'+(S.B-u>1?'s':'')+' à placer (ou Hasard)':'Trop de cases';sfx.play('tick');S.bad={btn:'ok',t:now()};return}
    saveLay();S.P[S.me].F=board(S.N,S.B,S.pl);S.drag=null;S.sel=-1;
    C.keysText('Touche une case de la mer ennemie pour tirer · en haut, choisis la flotte visée · touché = tu rejoues');
    if(S.solo){S.P.forEach(function(p,i){if(i!==S.me)p.F=board(S.N,S.B,randomLay(S.N,S.B))});S.ph='play';S.turn=S.me;fixTgt();sfx.play('go');S.msg='À toi de tirer : touche la mer ennemie';C.pop('FEU !',RED,'90px');return}
    S.ph='wait';S.ready[S.me]=1;sfx.play('ui');C.net.relay({t:'nv-ready',g:S.g,f:S.me});S.msg='En attente des autres…';checkAll(C)}

  /* ---------- disposition (paysage 960×540, ou vertical sur téléphone en hauteur) ---------- */
  function fit(C){var P=touch()&&innerHeight>innerWidth*1.1,W=P?540:960,H=P?Math.max(860,Math.min(1100,Math.round(540*(innerHeight-72)/Math.max(1,innerWidth)))):540;
    if(C.W!==W||C.H!==H){C.W=W;C.H=H;C.cv.width=W;C.cv.height=H}}
  var BTN=[['rot','⟳','TOURNER'],['rnd','⚄','HASARD'],['undo','↶','ANNULER'],['clr','✕','VIDER'],['ok','✓','PRÊT']];
  function layout(C){var W=C.W,H=C.H,P=H>W,N=S.N,L={P:P};
    if(S.ph==='place'){var cs,bx,bw;
      if(P){cs=Math.floor(430/N);L.g={x:Math.round((540-cs*N)/2),y:84,cs:cs};var py=84+cs*N+18;L.btnY=H-84;L.panel={x:24,y:py,w:492,h:L.btnY-py-10};bx=24;bw=492;L.title=[270,28];L.msgY=58}
      else{cs=Math.floor(440/N);L.g={x:56,y:72,cs:cs};L.panel={x:530,y:96,w:404,h:330};L.btnY=448;bx=530;bw=404;L.title=[732,34];L.msgY=70}
      var gap=8,bwi=(bw-gap*4)/5;L.btns=BTN.map(function(b,i){return {id:b[0],ic:b[1],t:b[2],x:bx+i*(bwi+gap),y:L.btnY,w:bwi,h:64}});
      L.items=pickItems(L);return L}
    var opp=S.P.map(function(p,i){return i}).filter(function(i){return i!==S.me});
    if(P){var ct=Math.floor(470/N);L.t={x:50,y:96,cs:ct};L.tabs={x:20,y:12,w:500,h:56};var bY=96+ct*N+30;L.ban=[270,bY];L.msgP=[270,bY+32];
      var my=bY+84,av=Math.min(300,H-my-14),cm=Math.max(8,Math.floor(av/N));L.m={x:34,y:my,cs:cm};L.list={x:34+cm*N+22,y:my-6,w:520-(34+cm*N+22),rh:30}}
    else{L.m={x:30,y:150,cs:Math.floor(300/N)};L.t={x:524,y:100,cs:Math.floor(400/N)};L.tabs={x:500,y:16,w:444,h:56};L.ban=[180,44];L.msgP=[180,84];L.list={x:350,y:160,w:150,rh:28};L.msgB=[524+L.t.cs*N/2,524]}
    var k=opp.length,gw=8,tw=(L.tabs.w-gw*(k-1))/k;L.tabL=opp.map(function(i,j){return {i:i,x:L.tabs.x+j*(tw+gw),y:L.tabs.y,w:tw,h:L.tabs.h}});return L}
  /* le chantier naval : un navire de chaque taille, à poser autant de fois que le budget le permet */
  function pickItems(L){var D=L.panel,M=MAXL[S.N],pc=L.P?22:M>6?24:30,x=D.x,y=D.y+(L.P?62:70),out=[],rh=pc+(L.P?24:M>6?28:30);
    for(var len=1;len<=M;len++){var w=Math.max(len*pc,84)+12;if(x+w>D.x+D.w){x=D.x;y+=rh+8}out.push({len:len,x:x,y:y,w:w,h:rh,pc:pc});x+=w+8}return out}
  function inR(r,x,y){return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h}

  /* ---------- placement à la main ---------- */
  function snapHist(){S.hist.push(JSON.stringify(S.pl));if(S.hist.length>60)S.hist.shift()}
  function placed(){var u=used(S.pl),r=S.B-u;S.msg=r>0?'Encore '+r+' case'+(r>1?'s':'')+' à placer':'Flotte complète : appuie sur Prêt !';if(S.pick>r)S.pick=r>0?Math.min(r,MAXL[S.N]):S.pick}
  function rotate(i){var s=S.pl[i],nh=!s.h,o=occOf(S.N,S.pl,i);if(s.len===1){S.msg='Une vedette n\'a pas de sens !';return}
    for(var k=0;k<s.len;k++){var c={len:s.len,h:nh,x:nh?s.x-k:s.x,y:nh?s.y:s.y-k};if(fits(S.N,o,c)){snapHist();s.x=c.x;s.y=c.y;s.h=nh;sfx.play('ui');S.msg=NAMES[s.len]+' tourné';return}}
    S.bad={i:i,t:now()};sfx.play('tick');S.msg='Pas la place pour le tourner ici'}
  /* pose un navire neuf de taille len sur la case (cx,cy) : on décale un peu s'il dépasse */
  function bestSpot(len,h,cx,cy,k0,skip){var N=S.N,o=occOf(N,S.pl,skip==null?-1:skip),tries=[k0];for(var k=0;k<len;k++)if(k!==k0)tries.push(k);
    for(var i=0;i<tries.length;i++){var c={len:len,h:h,x:h?cx-tries[i]:cx,y:h?cy:cy-tries[i]};if(fits(N,o,c))return c}return {len:len,h:h,x:h?cx-k0:cx,y:h?cy:cy-k0,bad:true}}
  function canAfford(len,skip){return used(S.pl)-(skip!=null&&skip>=0?S.pl[skip].len:0)+len<=S.B}
  function addShip(c){if(!canAfford(c.len)){S.msg='Budget dépassé : il reste '+(S.B-used(S.pl))+' case(s)';sfx.play('tick');return false}
    snapHist();S.pl.push({len:c.len,x:c.x,y:c.y,h:c.h});S.sel=S.pl.length-1;sfx.play('pickup');placed();return true}
  function snap(L){var D=S.drag,G=L.g,N=S.N,cx=Math.floor((D.px-G.x)/G.cs),cy=Math.floor((D.py-G.y)/G.cs);
    D.inGrid=cx>=0&&cy>=0&&cx<N&&cy<N;if(!D.inGrid){D.ok=false;return}
    var c=bestSpot(D.len,D.h,cx,cy,Math.min(D.k,D.len-1),D.from==='grid'?D.i:null);D.cand=c;D.ok=!c.bad&&(D.from==='grid'||canAfford(D.len))}
  function button(C,id){S.bad=null;
    if(id==='rot'){if(S.sel>=0&&S.pl[S.sel])rotate(S.sel);else{S.ori=!S.ori;sfx.play('ui');S.msg='Nouveaux navires : '+(S.ori?'à l\'horizontale':'à la verticale')}}
    if(id==='rnd'){var l=randomLay(S.N,S.B);if(l){snapHist();S.pl=l;S.sel=-1;sfx.play('pickup');S.msg='Flotte placée au hasard : '+l.length+' navires'}}
    if(id==='undo'){if(S.hist.length){S.pl=JSON.parse(S.hist.pop());S.sel=-1;sfx.play('ui');S.msg='Dernière action annulée'}else{sfx.play('tick');S.msg='Rien à annuler'}}
    if(id==='clr'){if(S.pl.length){snapHist();S.pl=[];S.sel=-1;sfx.play('ui');S.msg='Mer vidée : reconstruis ta flotte'}}
    if(id==='ok')ready(C)}
  function placeMouse(C,L,t,x,y){var G=L.g,N=S.N,D=S.drag,gx=Math.floor((x-G.x)/G.cs),gy=Math.floor((y-G.y)/G.cs),inG=gx>=0&&gy>=0&&gx<N&&gy<N;
    S.hover=inG?[gx,gy]:null;
    if(t==='down'){
      var b=L.btns.filter(function(q){return inR(q,x,y)})[0];if(b){button(C,b.id);return}
      var it=L.items.filter(function(q){return inR(q,x,y)})[0];
      if(it){if(!canAfford(it.len)){S.msg='Pas assez de cases pour un '+NAMES[it.len].toLowerCase();sfx.play('tick');return}
        S.pick=it.len;S.sel=-1;sfx.play('ui');S.drag={len:it.len,k:0,h:S.ori,from:'new',sx:x,sy:y,px:x,py:y,moved:false};S.msg=NAMES[it.len]+' : touche la mer pour le poser';return}
      if(inG){var id=occOf(N,S.pl)[gx][gy];
        if(id){var s=S.pl[id-1];S.sel=id-1;S.drag={i:id-1,len:s.len,k:s.h?gx-s.x:gy-s.y,h:s.h,from:'grid',sx:x,sy:y,px:x,py:y,moved:false};snap(L);return}
        if(S.pick>0){if(!canAfford(S.pick)){S.msg=used(S.pl)>=S.B?'Flotte complète : appuie sur Prêt !':'Choisis un navire plus petit';sfx.play('tick');return}
          var c=bestSpot(S.pick,S.ori,gx,gy,0);if(c.bad){S.bad={cell:[gx,gy],t:now()};sfx.play('tick');S.msg='Pas la place ici : les navires ne se touchent pas';return}addShip(c);return}}
      S.sel=-1;return}
    if(!D)return;
    if(t==='move'){D.px=x;D.py=y;if(Math.hypot(x-D.sx,y-D.sy)>8)D.moved=true;snap(L);return}
    if(t==='up'){S.drag=null;
      if(!D.moved){if(D.from==='grid')rotate(D.i);return}
      if(D.from==='new'){if(D.ok)addShip(D.cand);else if(D.inGrid){S.bad={cell:S.hover,t:now()};sfx.play('tick');S.msg='Pas la place ici : les navires ne se touchent pas'}return}
      var sp=S.pl[D.i];
      if(D.ok){snapHist();sp.x=D.cand.x;sp.y=D.cand.y;sp.h=D.h;sfx.play('pickup');S.msg=NAMES[sp.len]+' déplacé'}
      else if(!D.inGrid){snapHist();S.pl.splice(D.i,1);S.sel=-1;sfx.play('tick');placed();S.msg=NAMES[sp.len]+' retiré · '+S.msg}
      else{S.bad={i:D.i,t:now()};sfx.play('tick');S.msg='Les navires ne doivent pas se toucher'}}}

  /* ================= dessin ================= */
  /* l'océan : dégradé profond + vagues qui bougent */
  function ocean(g,W,H,T){var bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0b3554');bg.addColorStop(.55,'#082a45');bg.addColorStop(1,'#051a2e');g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.lineWidth=1.5;for(var r=0;r<Math.ceil(H/26)+1;r++){var y0=r*26+8,ph=r*1.7;g.strokeStyle='rgba(140,200,255,'+(.05+.03*Math.sin(r*.9+T*.6))+')';g.beginPath();
      for(var x=-20;x<=W+20;x+=16){var y=y0+Math.sin(x*.022+T*(.9+(r%3)*.15)+ph)*4+Math.sin(x*.07-T*1.3+r)*1.5;if(x<=-20)g.moveTo(x,y);else g.lineTo(x,y)}g.stroke()}
    for(var i=0;i<26;i++){var fx=(i*97.3+T*14*(1+i%3*.3))%(W+40)-20,fy=(i*53.7)%H,a=.08+.08*Math.sin(T*2+i);g.fillStyle='rgba(220,240,255,'+a+')';g.fillRect(fx,fy,6+(i%4)*3,1.5)}}
  function hullPath(g,a,b,bow){g.beginPath();g.moveTo(-a,-b*.8);g.lineTo(a-bow,-b);g.quadraticCurveTo(a-bow*.2,-b*.85,a,0);g.quadraticCurveTo(a-bow*.2,b*.85,a-bow,b);g.lineTo(-a,b*.8);g.quadraticCurveTo(-a-b*.45,0,-a,-b*.8);g.closePath()}
  function turret(g,x,b,dir,col){var r=Math.max(2,b*.42);g.fillStyle=col;g.beginPath();g.arc(x,0,r,0,7);g.fill();g.strokeStyle=col;g.lineWidth=Math.max(1.2,b*.16);g.lineCap='round';g.beginPath();g.moveTo(x,-r*.35);g.lineTo(x+dir*r*2.3,-r*.35);g.moveTo(x,r*.35);g.lineTo(x+dir*r*2.3,r*.35);g.stroke();g.lineCap='butt'}
  /* un navire vu du dessus, sur len cases ; h = horizontal (proue vers la droite), sinon vertical (proue vers le bas) */
  function drawShip(g,x,y,len,h,cs,o){o=o||{};var Lp=len*cs,cx=x+(h?Lp:cs)/2,cy=y+(h?cs:Lp)/2,T=o.T||0;
    g.save();g.translate(cx,cy+(o.bob?Math.sin(T*1.6+x*.05+y*.03)*cs*.025:0));if(!h)g.rotate(Math.PI/2);if(o.sunk)g.rotate(.06);g.globalAlpha=o.alpha==null?1:o.alpha;
    var a=Lp/2-cs*.07,b=cs*(len===1?.27:len===2?.31:.35),bow=Math.min(cs*.95,Lp*.3),col=o.col||'#7d8893',deck=o.deck||'#a7b1ba',dark=o.dark||'#414a53';
    if(o.wake){var wl=cs*(.35+.08*Math.sin(T*3+x));g.fillStyle='rgba(235,248,255,.22)';g.beginPath();g.moveTo(-a+b*.1,-b*.75);g.lineTo(-a-wl,-b*1.25);g.lineTo(-a-wl*.6,0);g.lineTo(-a-wl,b*1.25);g.lineTo(-a+b*.1,b*.75);g.closePath();g.fill();
      g.strokeStyle='rgba(235,248,255,.35)';g.lineWidth=1.2;g.beginPath();g.moveTo(a,0);g.quadraticCurveTo(a-bow*.6,-b*1.4,a-bow*1.2,-b*1.35);g.moveTo(a,0);g.quadraticCurveTo(a-bow*.6,b*1.4,a-bow*1.2,b*1.35);g.stroke()}
    g.fillStyle='rgba(0,0,0,.28)';g.save();g.translate(cs*.05,cs*.07);hullPath(g,a,b,bow);g.fill();g.restore();
    var gr=g.createLinearGradient(0,-b,0,b);gr.addColorStop(0,dark);gr.addColorStop(.25,col);gr.addColorStop(.75,col);gr.addColorStop(1,dark);g.fillStyle=gr;hullPath(g,a,b,bow);g.fill();
    g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.stroke();
    if(len>=7){/* porte-avions : pont plat, piste et îlot */
      g.fillStyle='#525b64';hullPath(g,a*.94,b*.84,bow*.9);g.fill();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=Math.max(1,cs*.04);g.setLineDash([cs*.25,cs*.18]);g.beginPath();g.moveTo(-a*.85,0);g.lineTo(a*.7,0);g.stroke();g.setLineDash([]);
      g.strokeStyle=YEL;g.lineWidth=Math.max(1,cs*.03);g.beginPath();g.moveTo(-a*.6,b*.5);g.lineTo(a*.1,-b*.55);g.stroke();
      g.fillStyle=deck;g.fillRect(a*.05,-b*.95,cs*.9,b*.45);g.fillStyle=dark;g.fillRect(a*.05+cs*.25,-b*.9,cs*.25,b*.3);
      for(var p=0;p<3;p++){g.fillStyle='#c9ced3';var px=-a*.6+p*cs*.8;g.beginPath();g.moveTo(px+cs*.22,0+b*.35);g.lineTo(px-cs*.1,b*.15);g.lineTo(px-cs*.1,b*.55);g.closePath();g.fill()}}
    else{g.fillStyle=deck;hullPath(g,a*.86,b*.58,bow*.8);g.fill();
      if(len===1){g.fillStyle=dark;PP.ag.rr(g,-cs*.18,-b*.42,cs*.26,b*.84,cs*.06);g.fill();g.fillStyle='rgba(150,210,255,.8)';g.fillRect(cs*.04,-b*.3,cs*.04,b*.6)}
      else if(len===2){g.fillStyle=dark;PP.ag.rr(g,-a*.45,-b*.5,cs*.5,b,cs*.08);g.fill();g.fillStyle='rgba(150,210,255,.8)';g.fillRect(-a*.45+cs*.42,-b*.38,cs*.05,b*.76);turret(g,a*.45,b*.7,1,dark)}
      else{var bx=-a*.08;g.fillStyle=dark;PP.ag.rr(g,bx-cs*.32,-b*.62,cs*.64,b*1.24,cs*.08);g.fill();g.fillStyle=deck;PP.ag.rr(g,bx-cs*.18,-b*.4,cs*.36,b*.8,cs*.06);g.fill();
        g.fillStyle='rgba(150,210,255,.85)';g.fillRect(bx+cs*.14,-b*.32,cs*.05,b*.64);
        g.fillStyle='#2b2f34';g.beginPath();g.ellipse(bx-cs*.55,0,cs*.16,b*.34,0,0,7);g.fill();if(!o.sunk&&o.smoke){for(var sm=0;sm<3;sm++){var lf=(T*.5+sm/3+x*.01)%1;g.fillStyle='rgba(200,200,205,'+(.25*(1-lf))+')';g.beginPath();g.arc(bx-cs*.55-lf*cs*.9,-lf*cs*.2,cs*(.08+lf*.16),0,7);g.fill()}}
        turret(g,a*.48,b,1,dark);if(len>=5)turret(g,a*.48-cs*.62,b,1,dark);turret(g,-a*.62,b,-1,dark);if(len>=6)turret(g,-a*.62+cs*.62,b,-1,dark);
        if(len>=4){g.strokeStyle=dark;g.lineWidth=1.2;g.beginPath();g.moveTo(bx,-b*.7);g.lineTo(bx,b*.7);g.stroke();g.fillStyle='#d1d6db';g.beginPath();g.arc(bx,0,Math.max(1.5,cs*.07),0,7);g.fill()}}}
    if(o.tint){g.fillStyle=o.tint;hullPath(g,a,b,bow);g.fill()}
    if(o.ring){g.strokeStyle=o.ring;g.lineWidth=3;hullPath(g,a+2,b+2,bow);g.stroke()}
    g.restore()}
  /* flammes et fumée sur une case touchée (dessinées sans particules : juste le temps) */
  function flames(g,cx,cy,cs,T,seed,soft){var k,s=soft?.6:1;
    for(k=0;k<3;k++){var lf=(T*.45+seed*.13+k/3)%1;g.fillStyle='rgba(40,38,40,'+(.5*(1-lf)*s)+')';g.beginPath();g.arc(cx+Math.sin(seed+k*2+T)*cs*.12+lf*cs*.35,cy-cs*.1-lf*cs*1.05,cs*(.14+lf*.3),0,7);g.fill()}
    if(soft&&((seed|0)%2))return;
    g.save();g.globalCompositeOperation='lighter';
    for(k=0;k<3;k++){var ph=T*9+seed+k*2.1,fh=cs*(.46+.14*Math.sin(ph))*(soft?.6:1),fw=cs*(.15+.04*Math.sin(ph*1.3)),fx=cx+(k-1)*cs*.13,fy=cy+cs*.08;
      var gr=g.createRadialGradient(fx,fy,1,fx,fy-fh*.4,fh);gr.addColorStop(0,'rgba(255,240,150,.95)');gr.addColorStop(.45,'rgba(255,140,30,.75)');gr.addColorStop(1,'rgba(200,40,10,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(fx-fw,fy);g.quadraticCurveTo(fx-fw*.9,fy-fh*.5,fx,fy-fh);g.quadraticCurveTo(fx+fw*.9,fy-fh*.5,fx+fw,fy);g.closePath();g.fill()}
    g.restore()}
  function hole(g,cx,cy,cs,T,seed){var gr=g.createRadialGradient(cx,cy,0,cx,cy,cs*.32);gr.addColorStop(0,'rgba(1,10,20,.95)');gr.addColorStop(.6,'rgba(3,30,52,.7)');gr.addColorStop(1,'rgba(3,30,52,0)');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,cs*.32,0,7);g.fill();
    g.strokeStyle='rgba(210,235,255,.45)';g.lineWidth=Math.max(1,cs*.05);g.beginPath();g.arc(cx,cy,cs*.2,0,7);g.stroke();
    var lf=((T*.55+seed*.07)%1);g.strokeStyle='rgba(210,235,255,'+(.3*(1-lf))+')';g.lineWidth=1;g.beginPath();g.arc(cx,cy,cs*(.22+lf*.25),0,7);g.stroke()}
  function sea(g,ox,oy,cs,N,labels,glow,T){var S2=N*cs;
    if(glow){g.save();g.shadowColor=glow;g.shadowBlur=18+6*Math.sin(T*4);g.strokeStyle=glow;g.lineWidth=3;PP.ag.rr(g,ox-5,oy-5,S2+10,S2+10,10);g.stroke();g.restore()}
    g.fillStyle='rgba(16,86,138,.42)';PP.ag.rr(g,ox-3,oy-3,S2+6,S2+6,8);g.fill();
    var gr=g.createLinearGradient(ox,oy,ox+S2,oy+S2);gr.addColorStop(0,'rgba(120,200,255,.08)');gr.addColorStop(.5,'rgba(120,200,255,0)');gr.addColorStop(1,'rgba(120,200,255,.06)');g.fillStyle=gr;g.fillRect(ox,oy,S2,S2);
    g.strokeStyle='rgba(170,220,255,.16)';g.lineWidth=1;g.beginPath();for(var i=0;i<=N;i++){g.moveTo(ox+i*cs+.5,oy);g.lineTo(ox+i*cs+.5,oy+S2);g.moveTo(ox,oy+i*cs+.5);g.lineTo(ox+S2,oy+i*cs+.5)}g.stroke();
    g.strokeStyle='rgba(170,220,255,.45)';g.lineWidth=1.5;PP.ag.rr(g,ox-3,oy-3,S2+6,S2+6,8);g.stroke();
    if(labels&&cs>=16){var fs=Math.max(8,Math.min(12,cs*.4));for(i=0;i<N;i++){ag.mono(g,LET[i],ox+i*cs+cs/2,oy-12,fs,'rgba(200,230,255,.55)');ag.mono(g,(i+1)+'',ox-15,oy+i*cs+cs/2,fs,'rgba(200,230,255,.55)')}}}
  function hidden(to,x,y){return S.pend[K(to,x,y)]}
  /* tous les tirs reçus par une flotte : trous dans l'eau, cases en feu, épaves */
  function marks(g,pi,F,ox,oy,cs,T,own){var N=S.N,x,y;
    if(!own)F.wrecks.forEach(function(w){drawShip(g,ox+w.x*cs,oy+w.y*cs,w.len,w.h,cs,{sunk:true,col:'#5a463c',deck:'#6e5a4e',dark:'#2c221d',alpha:.85,T:T})});
    for(x=0;x<N;x++)for(y=0;y<N;y++){var v=F.shots[x][y];if(!v||hidden(pi,x,y))continue;var cx=ox+x*cs+cs/2,cy=oy+y*cs+cs/2,seed=x*7.31+y*3.17;
      if(v===1)hole(g,cx,cy,cs,T,seed);
      else if(v===3){g.fillStyle='rgba(200,230,255,.18)';g.beginPath();g.arc(cx,cy,Math.max(1.5,cs*.07),0,7);g.fill()}
      else{var gr=g.createRadialGradient(cx,cy,0,cx,cy,cs*.45);gr.addColorStop(0,'rgba(20,12,8,.85)');gr.addColorStop(1,'rgba(20,12,8,0)');g.fillStyle=gr;g.fillRect(cx-cs/2,cy-cs/2,cs,cs);
        var gl=g.createRadialGradient(cx,cy,0,cx,cy,cs*.5);gl.addColorStop(0,'rgba(255,120,30,'+(v===2?.35:.18)+')');gl.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=gl;g.fillRect(cx-cs/2,cy-cs/2,cs,cs);
        if(v===2&&!own){g.save();g.translate(cx,cy);g.rotate(seed);g.fillStyle='#3a3d42';g.fillRect(-cs*.2,-cs*.07,cs*.4,cs*.14);g.fillRect(-cs*.05,-cs*.18,cs*.12,cs*.3);g.restore()}}}
    for(x=0;x<N;x++)for(y=0;y<N;y++){v=F.shots[x][y];if((v===2||v===4)&&!hidden(pi,x,y))flames(g,ox+x*cs+cs/2,oy+y*cs+cs/2,cs,T,x*7.31+y*3.17,v===4)}
    if(F.last&&!hidden(pi,F.last[0],F.last[1])){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.5;g.strokeRect(ox+F.last[0]*cs+1.5,oy+F.last[1]*cs+1.5,cs-3,cs-3)}}
  function reticle(g,cx,cy,cs,T,col){var r=cs*.42;g.save();g.translate(cx,cy);g.rotate(T*1.2);g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.arc(0,0,r,0,7);g.stroke();
    for(var i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(r-4,0);g.lineTo(r+5,0);g.stroke()}g.restore();g.fillStyle=col;g.beginPath();g.arc(cx,cy,2,0,7);g.fill()}
  function button3(g,b,on,hot,hl){var grd=g.createLinearGradient(0,b.y,0,b.y+b.h);
    if(hl){grd.addColorStop(0,'#ffd84a');grd.addColorStop(1,'#e0a90c')}else{grd.addColorStop(0,on?'rgba(40,110,170,.95)':'rgba(30,60,90,.7)');grd.addColorStop(1,on?'rgba(18,64,110,.95)':'rgba(16,34,54,.7)')}
    g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=10;g.shadowOffsetY=3;g.fillStyle=grd;PP.ag.rr(g,b.x,b.y,b.w,b.h,12);g.fill();g.restore();
    g.strokeStyle=hl?'#fff2b0':hot?'rgba(200,235,255,.9)':'rgba(170,220,255,.35)';g.lineWidth=hot?2.5:1.5;PP.ag.rr(g,b.x+.5,b.y+.5,b.w-1,b.h-1,12);g.stroke();
    var c=hl?INK:on?CR:'rgba(241,236,226,.4)';ag.txt(g,b.ic,b.x+b.w/2,b.y+b.h*.38,Math.min(24,b.h*.38),c,'center','700 '+Math.min(22,b.h*.36)+'px system-ui, sans-serif');ag.mono(g,b.t,b.x+b.w/2,b.y+b.h*.76,Math.min(12,b.w/7.2),c)}
  function boardOf(L,i){if(S.ph==='place')return null;if(i===S.me)return L.m;if(i===S.tgt)return L.t;return null}
  /* effets : obus en vol, gerbes d'eau, explosions */
  function drawFx(C,g,L,T){var tn=now();S.fx=S.fx.filter(function(f){return tn-f.t0<f.dur+(f.k==='shell'?4000:0)});
    S.fx.forEach(function(f){var Bd=boardOf(L,f.to);if(!Bd)return;var cs=Bd.cs,ex=Bd.x+f.x*cs+cs/2,ey=Bd.y+f.y*cs+cs/2,e=Math.min(1,(tn-f.t0)/f.dur);
      if(f.k==='shell'){if(f.done)return;var sb=boardOf(L,f.f),sx,sy;if(sb){sx=sb.x+S.N*sb.cs/2;sy=sb.y+S.N*sb.cs/2}else{var tb=L.tabL&&L.tabL.filter(function(q){return q.i===f.f})[0];if(tb){sx=tb.x+tb.w/2;sy=tb.y+tb.h}else{sx=ex;sy=-40}}
        var hgt=Math.min(Math.max(90,Math.hypot(ex-sx,ey-sy)*.35),Math.max(40,Math.min(sy,ey)-20)),px=sx+(ex-sx)*e,py=sy+(ey-sy)*e-hgt*4*e*(1-e),e2=Math.max(0,e-.04),qx=sx+(ex-sx)*e2,qy=sy+(ey-sy)*e2-hgt*4*e2*(1-e2);
        g.strokeStyle='rgba(255,90,60,'+(.6*(1-e)+.3)+')';g.lineWidth=2;g.beginPath();g.arc(ex,ey,cs*(.25+.5*(1-e)),0,7);g.stroke();
        for(var tr=1;tr<=5;tr++){var et=Math.max(0,e-tr*.025),tx=sx+(ex-sx)*et,ty=sy+(ey-sy)*et-hgt*4*et*(1-et);g.fillStyle='rgba(255,'+(180-tr*25)+',60,'+(.5-tr*.08)+')';g.beginPath();g.arc(tx,ty,4-tr*.5,0,7);g.fill()}
        g.save();g.translate(px,py);g.rotate(Math.atan2(py-qy,px-qx));g.fillStyle='#1d2125';g.beginPath();g.ellipse(0,0,8,4,0,0,7);g.fill();g.fillStyle='#c9a24a';g.fillRect(-6,-3.5,3,7);g.restore();return}
      if(f.k==='splash'){for(var r=0;r<2;r++){var er=Math.max(0,e-r*.18)/(1-r*.18);if(er<=0)continue;g.strokeStyle='rgba(220,240,255,'+(.8*(1-er))+')';g.lineWidth=2.5-r;g.beginPath();g.arc(ex,ey,cs*(.18+1.1*er),0,7);g.stroke()}
        f.parts.forEach(function(p){var dx=Math.cos(p.a)*cs*.55*e*p.s,up=(2.4*p.s*e-2.6*e*e)*cs;g.fillStyle='rgba(230,245,255,'+(1-e)+')';g.beginPath();g.arc(ex+dx,ey-up,cs*p.r*(1-e*.4),0,7);g.fill()});
        if(e<.35){g.fillStyle='rgba(230,245,255,'+(.7*(1-e/.35))+')';g.beginPath();g.ellipse(ex,ey-cs*.4*e/.35,cs*.18,cs*.55*e/.35+2,0,0,7);g.fill()}return}
      var k=f.big?1.7:1;
      if(e<.25){g.fillStyle='rgba(255,250,220,'+(1-e/.25)+')';g.beginPath();g.arc(ex,ey,cs*(.5+2.2*e/.25)*k,0,7);g.fill()}
      g.save();g.globalCompositeOperation='lighter';var fr=cs*(.35+1.1*Math.sqrt(e))*k,gb=g.createRadialGradient(ex,ey,0,ex,ey,fr);gb.addColorStop(0,'rgba(255,240,170,'+(1-e)+')');gb.addColorStop(.4,'rgba(255,130,30,'+(.85*(1-e))+')');gb.addColorStop(1,'rgba(180,30,10,0)');
      g.fillStyle=gb;g.beginPath();g.arc(ex,ey,fr,0,7);g.fill();g.restore();
      f.parts.forEach(function(p){var d=cs*(.4+2*p.s*e)*k,qx2=ex+Math.cos(p.a)*d,qy2=ey+Math.sin(p.a)*d+cs*1.6*e*e;g.fillStyle=p.c<.5?'rgba(255,'+(150+p.c*200|0)+',40,'+(1-e)+')':'rgba(60,55,50,'+(1-e)+')';g.fillRect(qx2-2,qy2-2,4*(1-e*.5)+1,4*(1-e*.5)+1)});
      for(var sm=0;sm<4;sm++){var se=Math.max(0,e-.15);g.fillStyle='rgba(55,52,50,'+(.45*(1-e))+')';g.beginPath();g.arc(ex+(sm-1.5)*cs*.3*k,ey-cs*(.2+1.2*se)*k,cs*(.25+.5*se)*k,0,7);g.fill()}})}
  function drawPlace(C,g,L,T){var G=L.g,N=S.N,D=S.drag,cs=G.cs,u=used(S.pl),rem=S.B-u;
    ag.txt(g,'CONSTRUIS TA FLOTTE',L.title[0],L.title[1],L.P?30:34,CR);ag.mono(g,S.msg||'',L.title[0],L.msgY,12,YEL);
    sea(g,G.x,G.y,cs,N,true,null,T);
    S.pl.forEach(function(s,i){if(D&&D.from==='grid'&&D.moved&&D.i===i)return;var bad=S.bad&&S.bad.i===i&&now()-S.bad.t<450;
      drawShip(g,G.x+s.x*cs,G.y+s.y*cs,s.len,s.h,cs,{T:T,bob:true,smoke:true,ring:bad?RED:S.sel===i?YEL:null})});
    /* aperçu là où le navire va se poser */
    var ghost=null;if(D&&D.moved&&D.inGrid&&D.cand)ghost={c:D.cand,ok:D.ok};
    else if(!D&&S.hover&&S.pick>0&&!occOf(N,S.pl)[S.hover[0]][S.hover[1]]&&!touch()){var c=bestSpot(S.pick,S.ori,S.hover[0],S.hover[1],0);ghost={c:c,ok:!c.bad&&canAfford(S.pick)}}
    if(ghost){var gc=ghost.c;cellsOf(gc).forEach(function(q){if(q[0]>=0&&q[1]>=0&&q[0]<N&&q[1]<N){g.fillStyle=ghost.ok?'rgba(63,224,154,.22)':'rgba(226,54,27,.3)';g.fillRect(G.x+q[0]*cs+1,G.y+q[1]*cs+1,cs-2,cs-2)}});
      drawShip(g,G.x+gc.x*cs,G.y+gc.y*cs,gc.len,gc.h,cs,{alpha:.55,tint:ghost.ok?'rgba(63,224,154,.35)':'rgba(226,54,27,.45)'})}
    if(S.bad&&S.bad.cell&&now()-S.bad.t<450){g.strokeStyle=RED;g.lineWidth=3;g.strokeRect(G.x+S.bad.cell[0]*cs,G.y+S.bad.cell[1]*cs,cs,cs)}
    /* panneau : budget + chantier naval */
    var Pn=L.panel;g.fillStyle='rgba(5,25,42,.6)';PP.ag.rr(g,Pn.x,Pn.y-6,Pn.w,Pn.h+6,12);g.fill();g.strokeStyle='rgba(170,220,255,.2)';g.lineWidth=1;g.stroke();
    ag.mono(g,'BUDGET DE LA FLOTTE',Pn.x+12,Pn.y+12,11,'rgba(200,230,255,.65)','left');ag.mono(g,u+' / '+S.B+' cases',Pn.x+Pn.w-12,Pn.y+12,13,rem===0?GRN:CR,'right');
    var sw=(Pn.w-24)/S.B;for(var i=0;i<S.B;i++){g.fillStyle=i<u?(rem===0?GRN:YEL):'rgba(170,220,255,.15)';g.fillRect(Pn.x+12+i*sw,Pn.y+26,Math.max(1,sw-2),10)}
    ag.mono(g,'CHANTIER NAVAL · '+(S.ori?'horizontal →':'vertical ↓'),Pn.x+12,Pn.y+54,11,'rgba(200,230,255,.65)','left');ag.mono(g,S.pl.length+' navire'+(S.pl.length>1?'s':''),Pn.x+Pn.w-12,Pn.y+54,11,'rgba(200,230,255,.65)','right');
    L.items.forEach(function(it){var ok=canAfford(it.len),on=S.pick===it.len&&ok,hot=inR(it,S.mx,S.my);g.fillStyle=on?'rgba(243,198,35,.16)':hot&&ok?'rgba(170,220,255,.1)':'rgba(170,220,255,.04)';PP.ag.rr(g,it.x,it.y,it.w,it.h,8);g.fill();
      g.strokeStyle=on?YEL:'rgba(170,220,255,'+(ok?.3:.12)+')';g.lineWidth=on?2:1;g.stroke();
      drawShip(g,it.x+(it.w-it.len*it.pc)/2,it.y+4,it.len,true,it.pc,{alpha:ok?1:.3,T:T});
      ag.mono(g,NAMES[it.len]+' · '+it.len,it.x+it.w/2,it.y+it.h-10,9.5,ok?(on?YEL:CR):'rgba(241,236,226,.3)')});
    if(D&&D.moved&&!(D.inGrid&&D.cand)){var pc=cs;drawShip(g,D.px-(D.h?D.k*pc+pc/2:pc/2),D.py-(D.h?pc/2:D.k*pc+pc/2),D.len,D.h,pc,{alpha:.8,T:T})}
    L.btns.forEach(function(b){var on=b.id==='undo'?S.hist.length>0:b.id==='clr'?S.pl.length>0:true,hl=b.id==='ok'&&rem===0;
      if(S.bad&&S.bad.btn===b.id&&now()-S.bad.t<450)on=false;button3(g,b,on,inR(b,S.mx,S.my),hl)})}
  function drawPlay(C,g,L,T){var N=S.N,me=S.P[S.me],Tg=S.P[S.tgt],myTurn=S.ph==='play'&&S.turn===S.me&&me.alive&&!S.busy;
    L.tabL.forEach(function(tb){var p=S.P[tb.i],on=tb.i===S.tgt,hot=inR(tb,S.mx,S.my)&&p.alive;g.fillStyle=on?'rgba(243,198,35,.95)':p.alive?(hot?'rgba(170,220,255,.18)':'rgba(10,40,66,.8)'):'rgba(0,0,0,.35)';PP.ag.rr(g,tb.x,tb.y,tb.w,tb.h,10);g.fill();
      g.strokeStyle=on?'#fff2b0':'rgba(170,220,255,.3)';g.lineWidth=1.5;g.stroke();
      var col=on?INK:p.alive?CR:'rgba(241,236,226,.35)',nmx=p.name.length>12?p.name.slice(0,11)+'…':p.name;
      g.fillStyle=PCOL[tb.i%4];g.beginPath();g.arc(tb.x+14,tb.y+tb.h*.34,5,0,7);g.fill();
      ag.mono(g,nmx,tb.x+tb.w/2+6,tb.y+tb.h*.34,Math.min(14,tb.w/9),col);
      if(p.alive){var bw=tb.w-28,fr=left(p.F)/p.F.B;g.fillStyle=on?'rgba(20,18,16,.25)':'rgba(170,220,255,.15)';g.fillRect(tb.x+14,tb.y+tb.h*.62,bw,6);g.fillStyle=on?INK:fr>.5?GRN:fr>.25?YEL:RED;g.fillRect(tb.x+14,tb.y+tb.h*.62,bw*fr,6);
        ag.mono(g,left(p.F)+' cases à flot',tb.x+tb.w/2,tb.y+tb.h*.86,9.5,col)}else ag.mono(g,'COULÉ',tb.x+tb.w/2,tb.y+tb.h*.72,12,col);
      if(S.ph==='play'&&S.turn===tb.i){g.fillStyle=RED;g.beginPath();g.arc(tb.x+tb.w-10,tb.y+10,4+Math.sin(T*6),0,7);g.fill()}});
    /* la mer ennemie */
    var Tt=L.t;sea(g,Tt.x,Tt.y,Tt.cs,N,true,myTurn&&Tg&&Tg.alive?'rgba(243,198,35,.85)':null,T);
    if(Tg){marks(g,S.tgt,Tg.F,Tt.x,Tt.y,Tt.cs,T,false);
      if(!Tg.alive||S.ph==='wait'){g.fillStyle='rgba(4,18,32,.6)';g.fillRect(Tt.x-3,Tt.y-3,N*Tt.cs+6,N*Tt.cs+6);ag.txt(g,!Tg.alive?'FLOTTE COULÉE':'EN ATTENTE…',Tt.x+N*Tt.cs/2,Tt.y+N*Tt.cs/2,Math.min(44,N*Tt.cs/7),'rgba(241,236,226,.85)')}
      if(myTurn&&Tg.alive&&S.hover&&!Tg.F.shots[S.hover[0]][S.hover[1]]&&!touch())reticle(g,Tt.x+S.hover[0]*Tt.cs+Tt.cs/2,Tt.y+S.hover[1]*Tt.cs+Tt.cs/2,Tt.cs,T,YEL)}
    /* ma flotte */
    var M=L.m,mc=M.cs;ag.mono(g,'TA FLOTTE · '+left(me.F)+'/'+S.B+' cases à flot',M.x+N*mc/2,M.y-(mc>=16?30:14),12,me.alive?CR:'rgba(241,236,226,.4)');
    sea(g,M.x,M.y,mc,N,true,null,T);
    var myF=me.F;S.pl.forEach(function(s){var c=cellsOf(s),sunk=myF.real&&c.every(function(q){return myF.shots[q[0]][q[1]]===4&&!hidden(S.me,q[0],q[1])});
      drawShip(g,M.x+s.x*mc,M.y+s.y*mc,s.len,s.h,mc,sunk?{sunk:true,col:'#5a463c',deck:'#6e5a4e',dark:'#2c221d',alpha:.75,T:T}:{T:T,bob:true,wake:mc>=14,smoke:true})});
    marks(g,S.me,myF,M.x,M.y,mc,T,true);
    if(S.alert){var ea=(now()-S.alert.t0)/1900;if(ea>=1)S.alert=null;else{var al=ea<.1?ea/.1:ea>.75?(1-ea)/.25:1,ax=M.x+N*mc/2,ay=M.y+N*mc/2;g.globalAlpha=al;g.fillStyle='rgba(140,20,10,.88)';PP.ag.rr(g,ax-Math.min(170,N*mc/2+20),ay-24,Math.min(340,N*mc+40),48,10);g.fill();g.strokeStyle='#ffb199';g.lineWidth=2;g.stroke();ag.txt(g,S.alert.txt,ax,ay+1,Math.min(24,N*mc/12),'#fff');g.globalAlpha=1}}
    var bt,bc;if(S.ph==='wait'){bt='EN ATTENTE';bc='rgba(241,236,226,.7)'}else if(myTurn){bt='À TOI DE TIRER';bc=YEL}else if(!me.alive){bt='TU REGARDES';bc='rgba(241,236,226,.6)'}else if(S.busy||S.turn===S.me){bt='FEU !';bc=RED}else{bt='TOUR DE '+S.P[S.turn].name.toUpperCase().slice(0,14);bc='rgba(241,236,226,.75)'}
    ag.txt(g,bt,L.ban[0],L.ban[1],L.P?30:34,bc);ag.mono(g,S.msg||'',L.msgP[0],L.msgP[1],12,'rgba(241,236,226,.9)');
    var Li=L.list;S.P.forEach(function(p,i){var y=Li.y+i*Li.rh+Li.rh/2,col=p.alive?CR:'rgba(241,236,226,.35)';
      if(S.ph==='play'&&S.turn===i){g.fillStyle='rgba(243,198,35,.15)';PP.ag.rr(g,Li.x-4,y-Li.rh/2+2,Li.w+8,Li.rh-4,6);g.fill()}
      g.fillStyle=PCOL[i%4];g.globalAlpha=p.alive?1:.35;g.beginPath();g.arc(Li.x+6,y,5,0,7);g.fill();g.globalAlpha=1;
      ag.mono(g,(i===S.me?'Toi':p.name).slice(0,12),Li.x+18,y,12,col,'left');
      ag.mono(g,S.ph==='wait'?(S.ready[i]?'prêt':'place…'):p.alive?left(p.F)+'':'coulé',Li.x+Li.w,y,12,col,'right')})}

  PP.arcade({id:'navale',
    setup:function(C){CN=C;tok++;S={ph:'pre',P:[],N:optN(),me:0,solo:C.mode==='solo',fx:[],pend:{}};C.stop();
      var m=document.getElementById('navale-msg');if(m)m.style.maxWidth='min(680px,96%)';
      if(C.mode==='online')C.listen(function(m){if(!S)return;if(m.t==='players'){dropGone(C);return}if(m.t!=='rel'||!m.d||!/^nv-/.test(m.d.t||''))return;var d=m.d;
        if(d.t==='nv-hi'){if(C.net.isHost&&S.cfg&&(S.ph==='place'||S.ph==='wait'))C.net.relay(S.cfg);return}
        if(d.t==='nv-cfg'){if(d.v!==2){PP.toast('Un joueur a une ancienne version du jeu : rechargez la page','warn');return}if(S.g!==d.g&&d.ids)onCfg(C,d);return}
        if(d.g!==S.g)return;
        if(d.t==='nv-ready'){S.ready[d.f]=1;checkAll(C);return}
        if(d.t==='nv-shot'){if(d.to!==S.me||!S.P[S.me].F.real)return;if(d.f!==S.me&&!S.fx.some(function(q){return q.key===K(d.to,d.x,d.y)&&!q.done}))S.fx.push({k:'shell',key:K(d.to,d.x,d.y),f:d.f,to:d.to,x:d.x,y:d.y,t0:now(),dur:FLY});
          var res=resolveLocal(d.f,S.me,d.x,d.y);res.t='nv-res';res.g=S.g;C.net.relay(res);land(C,res);return}
        if(d.t==='nv-res'&&d.to!==S.me)land(C,d)});
      C.keysText('Construis ta flotte comme tu veux · tirs animés · de 2 à 4 joueurs, contre les ordis ou entre potes');
      intro(C)},
    start:function(C){if(C.mode==='solo')startSolo(C)},
    close:function(){tok++},
    key:function(C,code,down){if(!down||!S||S.ph!=='place')return;
      if(code==='KeyR'){if(S.drag){S.drag.h=!S.drag.h;snap(layout(C))}else button(C,'rot')}
      else if(code==='Backspace')button(C,'undo');
      else if(code==='Delete'&&S.sel>=0&&S.pl[S.sel]){snapHist();S.pl.splice(S.sel,1);S.sel=-1;sfx.play('tick');placed()}
      else if(/^Digit[1-8]$/.test(code)){var n=+code.slice(5);if(n<=MAXL[S.N]){S.pick=n;S.sel=-1;sfx.play('ui');S.msg=NAMES[n]+' ('+n+' case'+(n>1?'s':'')+') choisi'}}},
    mouse:function(C,t,x,y){if(!S||!C.running||!S.P.length)return;var L=layout(C);S.mx=x;S.my=y;
      if(S.ph==='place')return placeMouse(C,L,t,x,y);
      if(S.ph!=='play'&&S.ph!=='wait')return;
      var T=L.t,N=S.N,gx=Math.floor((x-T.x)/T.cs),gy=Math.floor((y-T.y)/T.cs);S.hover=gx>=0&&gy>=0&&gx<N&&gy<N?[gx,gy]:null;
      if(t!=='down')return;
      var tb=L.tabL.filter(function(q){return inR(q,x,y)})[0];if(tb){if(S.P[tb.i].alive&&S.tgt!==tb.i){S.tgt=tb.i;sfx.play('ui')}return}
      if(S.ph!=='play'||!S.hover||S.turn!==S.me||S.busy||!S.P[S.me].alive)return;
      var P=S.P[S.tgt];if(!P||!P.alive||S.tgt===S.me||P.F.shots[gx][gy])return;fire(C,gx,gy)},
    step:function(C){if(!S||!S.P.length)return;if(S.ph==='place'){C.hud('<span>Flotte <b>'+used(S.pl)+'/'+S.B+'</b> cases</span><span>Navires <b>'+S.pl.length+'</b></span><span>'+PP.esc(S.msg||'')+'</span>')}
      else C.hud('<span>Tirs <b>'+S.count+'</b></span><span>Touchés <b>'+S.hitsDone+'</b></span>'+(S.solo?'<span>Ordis : <b>'+DIFF.filter(function(q){return q[0]===S.diff})[0][1]+'</b></span>':'')+'<span>'+PP.esc(S.msg||'')+'</span>')},
    draw:function(C){fit(C);var g=C.g,W=C.W,H=C.H,T=now()/1000;ocean(g,W,H,T);
      if(!S)return;
      if(!S.P.length||S.ph==='pre'||S.ph==='spect'){/* décor d'accueil : quelques navires qui croisent */
        var cs=Math.round(Math.min(W,H)/12);[[5,.15,.22,1],[3,.62,.18,-1],[7,.3,.7,1],[2,.75,.62,-1],[4,.08,.5,1]].forEach(function(q,i){var sp=18*q[3],xx=((q[1]*W+T*sp)%(W+q[0]*cs*2)+W+q[0]*cs*2)%(W+q[0]*cs*2)-q[0]*cs;
          g.save();if(q[3]<0){g.translate(W,0);g.scale(-1,1);xx=W-xx-q[0]*cs}drawShip(g,xx,q[2]*H,q[0],true,cs,{T:T,bob:true,wake:true,smoke:true,alpha:.9});g.restore()});return}
      var L=layout(C);if(S.ph==='place')drawPlace(C,g,L,T);else{drawPlay(C,g,L,T);drawFx(C,g,L,T)}}});
})();

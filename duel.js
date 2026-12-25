/* Pixel Pause — « Duel de zgeg » : en salon (vrais joueurs uniquement, jamais contre les bots), chacun mise
   des zgegcoins ; le prochain joueur qui gagne une partie rafle tout le pot.
   Le chef du salon fait l'arbitre : il reçoit les propositions, les « je relève » et la première victoire.
   Chaque joueur débite / crédite son propre solde (PP.store('zg')) d'après ce que dit le chef.
   Affiche aussi le solde de zgegcoins de chaque joueur du salon (accueil, salon, casino). */
(function(){
  'use strict';
  var net=PP.net,esc=PP.esc,$=PP.$;if(!net||!PP.zg)return;
  var STAKES=[10,25,50,100,250];
  function coins(){return Math.max(0,Math.round(PP.store('zg')))}
  function setCoins(v){PP.store('zg',Math.max(0,Math.round(v)));PP.zg.refresh()}

  /* ---------- soldes des joueurs du salon ---------- */
  var BAL={}; /* id réseau → zgegcoins */
  function myId(){return net.me&&net.me.id}
  function sendBal(){if(!net.inRoom())return;net.send({t:'zd-bal',z:coins()})}
  function players(){return (net.players||[]).filter(function(p){return p&&p.id})}

  /* ---------- le duel (copie locale de l'état du chef) ---------- */
  var D=null,H=null,ESC=null; /* D : état reçu ; H : état tenu par le chef ; ESC : ma mise bloquée */
  try{ESC=JSON.parse(PP.text('zd-esc'))||null}catch(e){}
  /* une mise restée bloquée d'une session précédente (page rechargée, salon quitté) est rendue */
  if(ESC){setTimeout(function(){if(!net.inRoom()&&ESC){setCoins(coins()+ESC.s);PP.toast('Duel de zgeg annulé : ta mise de '+ESC.s+' zgegcoins t\'est rendue','ok');ESC=null;PP.text('zd-esc','')}},8000)}
  function keepEsc(){PP.text('zd-esc',ESC?JSON.stringify(ESC):'')}
  function hostPush(){if(!H)return;var m={t:'zd-st',d:H};net.all(m)}
  function hostBals(){net.all({t:'zd-bals',m:BAL})}
  function gname(g){var e=document.querySelector('.row-game[data-go="'+g+'"] .rg-name');return e?e.textContent:''}
  function pname(id){var p=players().filter(function(x){return x.id===id})[0];return p?p.name||'?':'?'}

  net.on(function(m,from){
    if(!m||typeof m.t!=='string'||m.t.indexOf('zd-')!==0)return;
    if(net.isHost){
      if(m.t==='zd-bal'){BAL[from]=Math.max(0,Math.round(+m.z||0));hostBals();if(H&&(H.st==='open'||H.st==='live'))hostPush()}
      if(m.t==='zd-prop'&&(!H||H.st==='done'||H.st==='cancel')){var s=Math.round(+m.s);if(STAKES.indexOf(s)<0)return;
        H={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),s:s,by:from,acc:[],st:'open',g:typeof m.g==='string'?m.g.slice(0,20):''};hostPush()}
      if(m.t==='zd-acc'&&H&&H.id===m.id&&H.st!=='done'&&H.st!=='cancel'&&H.acc.indexOf(from)<0){H.acc.push(from);if(H.acc.length>=2)H.st='live';hostPush()}
      if(m.t==='zd-cancel'&&H&&H.id===m.id&&(from===H.by||from==='host')&&H.st!=='done'){H.st='cancel';hostPush()}
      if(m.t==='zd-win'&&H&&H.id===m.id&&H.st==='live'&&H.acc.indexOf(from)>=0){H.st='done';H.win=from;H.pot=H.s*H.acc.length;hostPush()}
      if(m.t==='zd-hello'){hostBals();if(H)net.to(from,{t:'zd-st',d:H})}
    }
    if(m.t==='zd-bals'){BAL=m.m||{};paint()}
    if(m.t==='zd-st'){got(m.d)}
  });
  function got(d){var old=D;D=d;var me=myId();
    /* v2 : on libère la mise AVANT de créditer : créditer relance l'envoi du solde, et chez le chef la réponse
       revenait tout de suite ici avec ESC encore rempli (mise rendue en boucle, message répété sans fin) */
    if(ESC&&ESC.id===d.id&&(d.st==='done'||d.st==='cancel')){var E=ESC;ESC=null;keepEsc();
      if(d.st==='done'){if(d.win===me){setCoins(coins()+d.pot);PP.toast('Duel de zgeg gagné : +'+d.pot+' zgegcoins !','ok');try{PP.sfx&&PP.sfx.play('win')}catch(e){}}else PP.toast(pname(d.win)+' remporte le duel de zgeg ('+d.pot+' zgegcoins)','warn');sendBal()}
      else{setCoins(coins()+E.s);PP.toast('Duel de zgeg annulé : mise rendue','ok');sendBal()}}
    /* un nouveau duel proposé : on ouvre le panneau pour que chacun puisse relever */
    if(d.st==='open'&&(!old||old.id!==d.id)&&d.by!==me){open=true;try{PP.sfx&&PP.sfx.play('ui')}catch(e){}}
    if(d.st==='open'&&d.by===me&&!ESC&&(!old||old.id!==d.id))accept();
    paint()}
  function accept(){if(!D||ESC||D.st==='done'||D.st==='cancel')return;if(PP.zg.libre()<D.s){PP.toast('Pas assez de zgegcoins à miser (ceux que tu as achetés ne se misent pas)','warn');return}
    ESC={id:D.id,s:D.s};keepEsc();setCoins(coins()-D.s);net.send({t:'zd-acc',id:D.id});sendBal();paint()}
  /* une victoire pendant un duel en cours : on la signale au chef (le premier arrivé gagne) */
  var oStat=PP.stat;PP.stat=function(g,f){var r=oStat.apply(this,arguments);if(f==='win'&&D&&D.st==='live'&&ESC&&ESC.id===D.id&&net.inRoom())net.send({t:'zd-win',id:D.id});return r};

  /* ---------- interface : bouton doré flottant + panneau ---------- */
  var open=false,stake=25;
  var root=document.createElement('div');root.className='zd';root.innerHTML='<button type="button" class="zd-btn" id="zd-btn"></button><div class="zd-pan" id="zd-pan" hidden></div>';document.body.appendChild(root);
  $('zd-btn').onclick=function(){open=!open;paint()};
  var CASINO={bj:1,poker:1,roue:1,rr:1};
  function paint(){var inR=net.inRoom(),ps=players(),cur=PP.cur&&PP.cur(),me=myId();
    /* pastille du solde (accueil + casino) */
    pills(cur);
    var show=inR&&ps.length>=2&&!document.body.classList.contains('auth-open');root.hidden=!show;if(!show)return;
    var b=$('zd-btn');b.innerHTML='<span class="zd-c">Z</span>Duel de zgeg'+(D&&D.st==='open'&&!ESC?' <i>!</i>':D&&D.st==='live'?' <i>'+(D.s*D.acc.length)+'</i>':'');b.classList.toggle('live',!!(D&&D.st==='live'));
    var p=$('zd-pan');p.hidden=!open;if(!open)return;
    var h='<div class="zd-h"><b>Duel de zgeg</b><button type="button" class="zd-x" data-zd="x">×</button></div>'+
      '<p class="zd-rule">Entre vrais joueurs du salon seulement. Chacun mise la même somme ; le premier qui gagne une partie rafle tout le pot.</p>'+
      '<ul class="zd-pl">'+ps.map(function(x){var z=BAL[x.id],inD=D&&(D.st==='open'||D.st==='live')&&D.acc.indexOf(x.id)>=0;return '<li'+(x.id===me?' class="me"':'')+'><span>'+esc(x.name||'?')+(x.id===me?' (toi)':'')+'</span>'+(inD?'<em>mise</em>':'')+'<b>'+(z==null?'…':z.toLocaleString('fr-FR'))+'</b></li>'}).join('')+'</ul>';
    if(D&&(D.st==='open'||D.st==='live')){var mine=ESC&&ESC.id===D.id,g=gname(D.g);
      h+='<div class="zd-cur"><p><b>'+esc(pname(D.by))+'</b> a lancé un duel : <b>'+D.s+' zgegcoins</b> chacun'+(g?' (sur '+esc(g)+')':'')+'.</p><p>Pot : <b class="zd-pot">'+(D.s*D.acc.length)+'</b> · '+D.acc.length+' joueur'+(D.acc.length>1?'s':'')+' dedans'+(D.st==='live'?' · <b>en jeu</b> : la prochaine victoire l\'emporte':' · il faut au moins 2 joueurs')+'</p>'+
        (mine?'<p class="zd-ok">Ta mise est bloquée. Bonne chance !</p>':'<button type="button" class="zd-go" data-zd="acc"'+(PP.zg.libre()<D.s?' disabled':'')+'>Je relève ('+D.s+')</button>'+(PP.zg.libre()<D.s?'<small>Pas assez de zgegcoins.</small>':''))+
        ((D.by===me||net.isHost)?'<button type="button" class="zd-cancel" data-zd="cancel">Annuler et rendre les mises</button>':'')+'</div>'}
    else{h+=(D&&D.st==='done'?'<p class="zd-last">Dernier duel : <b>'+esc(pname(D.win))+'</b> a gagné '+D.pot+' zgegcoins.</p>':'')+
      '<div class="zd-new"><p>Ta mise :</p><div class="zd-st">'+STAKES.map(function(s){return '<button type="button" data-st="'+s+'" class="'+(s===stake?'on':'')+'"'+(PP.zg.libre()<s?' disabled':'')+'>'+s+'</button>'}).join('')+'</div>'+
      '<button type="button" class="zd-go" data-zd="prop"'+(PP.zg.libre()<stake?' disabled':'')+'>Lancer un duel de zgeg</button><small>Tu peux miser '+PP.zg.libre().toLocaleString('fr-FR')+' zgegcoins.</small></div>'}
    p.innerHTML=h;
    p.querySelectorAll('[data-st]').forEach(function(x){x.onclick=function(){stake=+x.dataset.st;paint()}});
    p.querySelectorAll('[data-zd]').forEach(function(x){x.onclick=function(){var a=x.dataset.zd;
      if(a==='x'){open=false;paint()}
      if(a==='acc')accept();
      if(a==='cancel'&&D)net.send({t:'zd-cancel',id:D.id});
      if(a==='prop'){if(PP.zg.libre()<stake)return;var g=PP.cur();net.send({t:'zd-prop',s:stake,g:document.getElementById('v-'+g)&&!/^(menu|room|join|perso|friends|account|settings|classement|admin)$/.test(g)?g:''})}}})}

  /* pastille dorée avec son solde : sur l'accueil (sous le titre) et au-dessus de la table du casino */
  function pills(cur){var z=coins().toLocaleString('fr-FR');
    var mast=document.querySelector('#v-menu .mast');if(mast){var a=document.getElementById('zd-home');if(!a){a=document.createElement('button');a.type='button';a.id='zd-home';a.className='zd-pill';a.dataset.go='classement';mast.parentNode.insertBefore(a,mast.nextSibling)}
      var rm='';if(net.inRoom()){rm=players().filter(function(x){return x.id!==myId()}).map(function(x){return '<span>'+esc(x.name||'?')+' <b>'+(BAL[x.id]==null?'…':BAL[x.id].toLocaleString('fr-FR'))+'</b></span>'}).join('')}
      a.innerHTML='<span class="zd-c">Z</span><span>Tes zgegcoins <b>'+z+'</b></span>'+(rm?'<span class="zd-sep">Salon :</span>'+rm:'')+'<span class="zd-more">Classement →</span>'}
    Object.keys(CASINO).forEach(function(id){var v=document.getElementById('v-'+id);if(!v)return;var a=v.querySelector('.zd-cpill');if(!a){a=document.createElement('div');a.className='zd-pill zd-cpill';var h2=v.querySelector('h2');if(h2)h2.parentNode.insertBefore(a,h2.nextSibling);else v.insertBefore(a,v.firstChild)}
      var rm='';if(net.inRoom())rm=players().filter(function(x){return x.id!==myId()}).map(function(x){return '<span>'+esc(x.name||'?')+' <b>'+(BAL[x.id]==null?'…':BAL[x.id].toLocaleString('fr-FR'))+'</b></span>'}).join('');
      a.innerHTML='<span class="zd-c">Z</span><span>Tes zgegcoins <b>'+z+'</b></span>'+(rm?'<span class="zd-sep">À la table :</span>'+rm:'')})}

  /* mises à jour : changement de solde, de vue, de joueurs du salon */
  var lastZ=-1,lastRoom=false,lastN=0;
  document.addEventListener('pp-zg',function(){paint();sendBal()});
  document.addEventListener('pp-go',function(){setTimeout(paint,80)});
  setInterval(function(){var z=coins(),r=net.inRoom(),n=players().length;
    if(r&&(!lastRoom||n!==lastN)){sendBal();if(!net.isHost)net.send({t:'zd-hello'})}
    if(!r&&lastRoom){BAL={};D=null;H=null;open=false}
    if(z!==lastZ||r!==lastRoom||n!==lastN){lastZ=z;lastRoom=r;lastN=n;if(r)sendBal();paint()}},1500);
  /* le chef garde aussi son propre solde dans la liste */
  setInterval(function(){if(net.inRoom()&&net.isHost){var z=coins();if(BAL.host!==z){BAL.host=z;hostBals()}
    /* un joueur parti avant la fin : il reste dans le pot, mais s'il ne reste plus qu'un joueur, on annule */
    if(H&&(H.st==='open'||H.st==='live')){var ids=players().map(function(p){return p.id}),still=H.acc.filter(function(i){return ids.indexOf(i)>=0});if(H.acc.length>=2&&still.length<2){H.st='cancel';hostPush()}}}},2000);
  PP.zduel={accept:accept,state:function(){return D}};
  paint();
})();

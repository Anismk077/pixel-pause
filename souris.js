/* Pixel Pause : jouer à la souris ensemble.
   En salon, dans les jeux qui se jouent à la souris sur le même plateau (ou la même grille pour tous), on voit en direct
   la souris de chaque pote : sa couleur, son pseudo, ses clics, ses points qui montent. Un bouton permet d'envoyer une réaction.
   Position envoyée en pour cent de l'image du jeu : tout le monde voit le même endroit, quelle que soit la taille de l'écran. */
(function(){
  'use strict';
  var net=PP.net;if(!net)return;
  /* pas ici : les jeux où montrer sa souris donnerait la réponse ou le jeu caché (quiz, pierre feuille ciseaux, poker, bataille navale),
     et Dans le mille, qui a déjà la sienne */
  var LISTE={};('c4 memory mines wire reflex debouche potion pool '+
    'mjmorpion mjothello mjpoints mjcible mjtaupe mjecho mjinter mjtaquin mjpigeon mjcouleur mjsudoku mjmot mjcrepes mjtri mjbouclier mjinondation '+
    'mjballons mjjongle mjaiguillage mjburger mjmouches mjtuiles mjsolitaire mjyams mjmotsmeles mjcomptebon mjantiaerien mjserveur mjpompiers mjglouton mjlaser').split(' ').forEach(function(i){LISTE[i]=1});
  var COL=['#e2361b','#2f7fe0','#1f9d5a','#c98a00','#8a4bd8','#d6458c','#0d8f98','#5b6270'];
  var R={},couche=null,jeu=null,raf=0,av=0,dernier=0,mis=null;
  function id(){var v=PP.cur();return LISTE[v]&&net.inRoom()&&(net.players||[]).length>1?v:null}
  function toile(v){return document.getElementById(v+'-cv')}
  function enJeu(v){var o=document.getElementById(v+'-ov');return !o||o.hidden}
  /* dans un duel, seuls ceux qui jouent montrent leur souris */
  function joue(v,p){var s=PP.mini&&PP.mini.places?PP.mini.places(v):null;if(!s&&document.querySelector('#v-memory .ag-modes .mode.on[data-m="v1"]')&&v==='memory')s=net.players.slice(0,2).map(function(q){return q.id});return !s||s.indexOf(p)>=0}

  /* ---------- envoyer la mienne ---------- */
  function envoie(e,clic){
    var v=id();if(!v||!enJeu(v)||!joue(v,net.me.id))return;
    var cv=toile(v);if(!cv||!cv.offsetWidth)return;var t=performance.now();
    if(!clic&&t-dernier<(net.relais?120:45))return;if(!clic&&net.charge&&net.charge()>60000)return;
    var r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,dedans=x>=0&&x<=1&&y>=0&&y<=1;
    if(!dedans){if(mis){mis=null;net.relay({t:'sr',g:v,o:1})}return}
    dernier=t;mis=1;net.relay({t:'sr',g:v,x:Math.round(x*1000),y:Math.round(y*1000),c:clic?1:0,d:e.pointerType==='touch'?1:0});
  }
  /* Réflexes : mon pseudo suit aussi ma souris, et une souris qui ne bouge pas reste visible chez les autres */
  var MOI={reflex:1},moi=null,ici=null;
  function maSouris(){var v=id();
    if(!v||!MOI[v]||!ici||ici.pointerType==='touch'||!enJeu(v)||!joue(v,net.me.id)||!pose(v)){if(moi){moi.remove();moi=null}return}
    var r=toile(v).getBoundingClientRect(),x=(ici.clientX-r.left)/r.width,y=(ici.clientY-r.top)/r.height;
    if(!moi){moi=document.createElement('div');moi.className='sr moi';moi.innerHTML='<b></b>'}
    if(moi.parentNode!==couche)couche.appendChild(moi);
    var n=nom(net.me.id);if(moi.lastChild.textContent!==n)moi.lastChild.textContent=n;moi.style.setProperty('--sr',COL[Math.max(0,net.slot(net.me.id))%COL.length]);
    bord(moi,x,y);moi.style.opacity=x>=0&&x<=1&&y>=0&&y<=1?1:0;moi.style.transform='translate3d('+(x*r.width).toFixed(1)+'px,'+(y*r.height).toFixed(1)+'px,0)'}
  /* près d'un bord, le pseudo passe de l'autre côté pour rester lisible */
  function bord(e,x,y){e.classList.toggle('g',x>.86);e.classList.toggle('h',y>.9)}
  window.addEventListener('pointermove',function(e){ici={clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType};maSouris()},{passive:true});
  setInterval(function(){var v=id();if(moi||v&&MOI[v])maSouris();if(v&&MOI[v]&&ici&&ici.pointerType!=='touch'&&performance.now()-dernier>1400)envoie(ici)},300);
  window.addEventListener('pointermove',function(e){envoie(e)},{passive:true});
  window.addEventListener('pointerdown',function(e){envoie(e,true)},{passive:true,capture:true});

  /* ---------- montrer celles des autres ---------- */
  function pose(v){
    var cv=toile(v),st=cv&&cv.parentNode;if(!st)return null;
    if(!couche){couche=document.createElement('div');couche.className='sr-c';couche.setAttribute('aria-hidden','true')}
    if(couche.parentNode!==st)st.appendChild(couche);
    var a=cv.getBoundingClientRect(),b=st.getBoundingClientRect(),k=[a.left-b.left-st.clientLeft,a.top-b.top-st.clientTop,a.width,a.height].map(Math.round).join('px ')+'px';
    if(couche._k!==k){couche._k=k;var q=k.split(' ');couche.style.left=q[0];couche.style.top=q[1];couche.style.width=q[2];couche.style.height=q[3];couche._w=a.width;couche._h=a.height}
    return couche}
  function nom(p){var q=(net.players||[]).filter(function(x){return x.id===p})[0];return q?q.name:''}
  function cree(p){
    var e=document.createElement('div');e.className='sr';e.style.setProperty('--sr',COL[Math.max(0,net.slot(p))%COL.length]);
    e.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2.5l15.5 9.2-6.9 1.7-3.6 6.4z"/></svg><b></b>';e.lastChild.textContent=nom(p);
    return {e:e,x:0,y:0,tx:0,ty:0,t:0,neuf:true}}
  function range(){Object.keys(R).forEach(function(p){R[p].e.remove()});R={};cancelAnimationFrame(raf);raf=0}
  function tour(t){
    raf=0;var v=id();if(!v||v!==jeu){range();return}
    if(!pose(v))return;var dt=Math.min(.1,(t-av)/1000||.016);av=t;var k=1-Math.exp(-dt*18),ouvert=enJeu(v),reste=0;
    Object.keys(R).forEach(function(p){var c=R[p],vieux=t-c.t;if(!nom(p)||vieux>25000){c.e.remove();delete R[p];return}
      reste++;c.x+=(c.tx-c.x)*k;c.y+=(c.ty-c.y)*k;c.e.style.transform='translate3d('+(c.x*couche._w).toFixed(1)+'px,'+(c.y*couche._h).toFixed(1)+'px,0)';bord(c.e,c.x,c.y);
      var o=!ouvert||c.hors?0:c.doigt&&vieux>900?0:vieux>4000?.35:1;if(c.o!==o){c.o=o;c.e.style.opacity=o}});
    if(reste)raf=requestAnimationFrame(tour)}
  function bulle(c,cls,txt){var d=document.createElement('i');d.className=cls;if(txt)d.textContent=txt;c.e.appendChild(d);setTimeout(function(){d.remove()},900)}
  net.on(function(m){
    if(!m||m.t!=='rel'||!m.d)return;var d=m.d,v=id();if(!v||m.from===net.me.id)return;
    if(d.t==='emo'&&d.g===v&&BT[v]){PP.agEmotes.onMsg(BT[v],m);return}
    if(d.t!=='sr'||d.g!==v||!joue(v,m.from))return;
    if(jeu!==v){range();jeu=v}
    if(!pose(v))return;var c=R[m.from];if(d.o){if(c)c.hors=true;return}
    if(!c){c=R[m.from]=cree(m.from);couche.appendChild(c.e)}
    c.tx=d.x/1000;c.ty=d.y/1000;if(c.neuf||c.hors||c.doigt&&performance.now()-c.t>900){c.x=c.tx;c.y=c.ty;c.neuf=false}c.hors=false;c.doigt=!!d.d;c.t=performance.now();c.e.classList.toggle('doigt',c.doigt);
    if(d.c){c.x=c.tx;c.y=c.ty;bulle(c,'sr-o')}
    if(!raf){av=performance.now();raf=requestAnimationFrame(tour)}});

  /* ---------- réactions : même bouton que dans Quiz et Dessine et devine ---------- */
  var BT={};
  function bouton(){
    Object.keys(BT).forEach(function(k){if(k!==id())PP.agEmotes.toggle(BT[k],false)});
    var v=id();if(!v||!PP.agEmotes)return;var cv=toile(v);if(!cv)return;
    if(!BT[v]){BT[v]={id:v,cv:cv,net:net};PP.agEmotes.attach(BT[v]);
      /* dans la barre sous l'image, pour ne rien cacher du plateau */
      var z=document.createElement('div'),bar=document.querySelector('#v-'+v+' .stage-bar')||cv.parentNode;z.className='sr-b';bar.insertBefore(z,bar.firstChild);z.appendChild(BT[v].emoBtn);z.appendChild(BT[v].emoGrid)}
    PP.agEmotes.toggle(BT[v],true)}
  document.addEventListener('pp-go',function(){mis=null;if(PP.cur()!==jeu){range();jeu=null}setTimeout(bouton,0)});
  net.on(function(m){if(m&&/^(players|closed|kicked|migrated)$/.test(m.t))setTimeout(bouton,0)});

  /* points gagnés par un pote : ils montent à côté de sa souris */
  PP.souris={plus:function(p,n){var c=R[p];if(c&&n>0&&!c.hors)bulle(c,'sr-p','+'+n)},liste:LISTE};
})();

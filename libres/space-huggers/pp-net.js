/* Pixel Pause : Space Huggers en coop dans un salon (jusqu'à 4).
   - l'hôte choisit le niveau : tout le monde génère exactement le même (même graine) ;
   - chacun envoie son soldat 15 fois par seconde (position, vitesse, touches) : les autres le voient courir,
     tirer et lancer ses grenades chez eux ;
   - l'hôte envoie la position des ennemis proches et ceux qui sont morts ; un invité qui tue un ennemi le dit
     à l'hôte. Le niveau se termine chez l'hôte et tout le monde passe au suivant ensemble. */
(function(){
  var W=window.parent,N=null;
  try{if(W!==window&&W.PP&&W.PP.net&&W.PP.net.inRoom()&&W.PP.cur()==='shuggers')N=W.PP.net}catch(e){}
  if(!N)return;
  var hote=!!N.isHost,moi=N.me.id;
  window.ppOnline=true;window.ppInvite=!hote;
  function envoyer(d){try{N.relay(d)}catch(e){}}

  /* ---------- même niveau pour tout le monde ---------- */
  function graine(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  var nl0=nextLevel,ennemis=[],seedCourant=-1;     // -1 : niveau pas encore reçu de l'hôte
  nextLevel=function(ordre){
    if(!(ordre&&typeof ordre==='object'&&ordre.seed!=null))ordre=null;   // resetGame passe un nombre : ce n'est pas un ordre de l'hôte
    if(!hote&&!ordre&&level>0)return;               // un invité attend l'hôte pour changer de niveau
    var seed=ordre?ordre.seed:(Math.random()*1e9|0);
    var cible=ordre?ordre.level:level+1,meme=cible===level&&level>0;   // on refait le niveau en cours : ni vies, ni pièces en plus
    var vies=playerLives,pont=window.PPB;
    level=cible-1;
    var mr=Math.random;Math.random=graine(seed);if(meme)window.PPB=null;
    try{nl0()}finally{Math.random=mr;window.PPB=pont}
    if(meme)playerLives=vies;
    seedCourant=seed;
    ennemis=engineObjects.filter(function(o){return o instanceof Enemy});
    ennemis.forEach(function(e,i){e.ppI=i});
    fantomes={};mortsHote={};
    if(hote)envoyer({t:'sh-lvl',seed:seed,level:level});
  };

  /* ---------- les soldats des autres ---------- */
  var fantomes={},index={},prochain=1;
  function idx(id){if(!index[id]){index[id]=prochain;prochain=prochain%3+1}return index[id]}
  function couleur(a,al){return a?new Color(a[0],a[1],a[2],al==null?1:al):new Color}
  function creerFantome(id,e){
    var i=idx(id),g=new Player(vec2(e.x,e.y),i);++playerLives;
    g.ppRemote=1;g.ppPeer=id;g.ppIn=e.i||[];g.ppCible=vec2(e.x,e.y);fantomes[id]=g;return g}
  var maj0=Player.prototype.update,dmg0=Player.prototype.damage;
  Player.prototype.damage=function(){if(this.ppRemote)return 0;return dmg0.apply(this,arguments)};
  Player.prototype.update=function(){
    if(!this.ppRemote)return maj0.apply(this,arguments);
    if(this.isDead()){Character.prototype.update.call(this);return}
    var r=this.ppIn||[];
    this.climbingWall=0;
    if(this.moveInput.x&&!this.velocity.x&&this.velocity.y<0){this.velocity.y*=.8;this.climbingWall=1}
    this.moveInput.x=r[0]||0;this.moveInput.y=r[1]||0;
    this.holdingJump=!!r[2];
    if(!this.holdingJump)this.pressedJumpTimer.unset();else if(!this.wasHoldingJump||this.climbingWall)this.pressedJumpTimer.set(.3);
    this.wasHoldingJump=this.holdingJump;
    this.holdingShoot=!!r[3];this.pressingThrow=!!r[4];this.pressedDodge=!!r[5];
    if(this.ppSkin){this.color=couleur(this.ppSkin.c,this.ppSkin.a);this.eyeColor=couleur(this.ppSkin.eye);
      if(this.ppSkin.fx==='arc')this.color=(new Color).setHSLA(time*.25%1,1,.55)}
    Character.prototype.update.call(this);
    if(this.ppCible){var d=this.ppCible.subtract(this.pos);if(d.length()>4)this.pos=this.ppCible.copy();else this.pos=this.pos.add(d.scale(.25))}
  };

  /* ---------- ennemis : l'hôte fait foi ---------- */
  var mortsHote={},nouveauxMorts=[],silence=false;
  var kill0=Enemy.prototype.kill;
  Enemy.prototype.kill=function(){
    var mort=!this.isDead()&&this.team===team_enemy,r=kill0.apply(this,arguments);   // l'équipe est remise à zéro par la mort : on la lit avant
    if(mort&&this.ppI!=null&&!silence){
      if(hote){nouveauxMorts.push(this.ppI)}else envoyer({t:'sh-k',l:level,i:this.ppI})}
    return r};
  function tuer(i){var e=ennemis[i];if(e&&!e.isDead()){silence=true;try{e.kill()}finally{silence=false}}}

  /* ---------- envois réguliers ---------- */
  var tick=0;
  setInterval(function(){
    if(paused||typeof level==='undefined'||!level)return;
    tick++;
    var p=players[0];
    if(p&&!p.ppRemote){
      var sk=null;try{sk=W.PP.shSkins.couleurs()}catch(e){}
      envoyer({t:'sh-p',l:level,x:+p.pos.x.toFixed(2),y:+p.pos.y.toFixed(2),vx:+p.velocity.x.toFixed(3),vy:+p.velocity.y.toFixed(3),
        i:[p.moveInput.x,p.moveInput.y,p.holdingJump?1:0,p.holdingShoot?1:0,p.pressingThrow?1:0,p.pressedDodge?1:0],d:p.isDead()?1:0,k:tick%15===1?sk:undefined});
    }
    if(hote&&tick%2===0){
      var proches=[],joueurs=players.filter(function(q){return q&&!q.isDead()});
      ennemis.forEach(function(e,i){if(e.isDead()||e.destroyed)return;
        if(joueurs.some(function(q){return abs(q.pos.x-e.pos.x)<34&&abs(q.pos.y-e.pos.y)<22}))
          proches.push([i,Math.round(e.pos.x*100),Math.round(e.pos.y*100),Math.round(e.velocity.x*1000),Math.round(e.velocity.y*1000)])});
      var m=nouveauxMorts;nouveauxMorts=[];
      if(tick%30===0)ennemis.forEach(function(e,i){if(e.isDead()&&m.indexOf(i)<0)m.push(i)});
      envoyer({t:'sh-e',l:level,a:proches,m:m});
    }
  },66);

  /* ---------- réception ---------- */
  var stop=N.on(function(msg,from){
    if(!msg||msg.t!=='rel'||!msg.d)return;var d=msg.d,qui=msg.from;
    if(qui===moi)return;
    if(d.t==='sh-hello'&&hote){envoyer({t:'sh-lvl',seed:seedCourant,level:level});return}
    if(d.t==='sh-lvl'&&!hote&&qui==='host'){recu=true;if(d.level!==level||d.seed!==seedCourant)nextLevel({seed:d.seed,level:d.level});return}
    if(d.l!==level)return;
    if(d.t==='sh-p'){
      var g=fantomes[qui];
      if(!g||g.destroyed||(g.isDead()&&!d.d)){if(d.d)return;g=creerFantome(qui,d)}
      g.ppIn=d.i;g.ppCible=vec2(d.x,d.y);g.velocity=vec2(d.vx,d.vy);if(d.k)g.ppSkin=d.k;
      if(d.d&&!g.isDead())Character.prototype.kill.call(g);
      return}
    if(d.t==='sh-k'&&hote){tuer(d.i);return}
    if(d.t==='sh-e'&&!hote){
      (d.m||[]).forEach(tuer);
      (d.a||[]).forEach(function(a){var e=ennemis[a[0]];if(!e||e.isDead())return;var c=vec2(a[1]/100,a[2]/100),df=c.subtract(e.pos);
        e.pos=df.length()>3?c:e.pos.add(df.scale(.5));e.velocity=vec2(a[3]/1000,a[4]/1000)});
    }
  });
  window.addEventListener('pagehide',function(){try{stop()}catch(e){}});
  /* un joueur qui part : son soldat disparaît */
  setInterval(function(){var ids=N.players.map(function(p){return p.id});Object.keys(fantomes).forEach(function(id){if(ids.indexOf(id)<0){try{fantomes[id].destroy()}catch(e){}players[fantomes[id].playerIndex]=undefined;delete fantomes[id]}})},2000);
  /* un invité demande le niveau en cours jusqu'à ce que l'hôte réponde */
  var recu=false;if(!hote)(function demander(){if(recu)return;envoyer({t:'sh-hello'});setTimeout(demander,1200)})();
  /* le premier niveau a souvent été généré avant ce fichier (image des tuiles déjà en cache) : l'hôte le refait avec une graine
     partagée, et le redit toutes les 3 s pour qu'un invité qui a raté le message se recale */
  if(hote){if(typeof level!=='undefined'&&level>0&&seedCourant<0)nextLevel({seed:Math.random()*1e9|0,level:level});
    setInterval(function(){if(seedCourant>=0)envoyer({t:'sh-lvl',seed:seedCourant,level:level})},3000)}
  window.ppNet={hote:hote,nb:function(){return N.players.length},ennemis:function(){return ennemis}};
})();

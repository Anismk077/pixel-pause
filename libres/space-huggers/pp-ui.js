/* Pixel Pause : Space Huggers aux couleurs du site.
   - menu de départ (Jouer, Skins), jeu en pause tant qu'on n'a pas lancé ;
   - barre d'infos propre (niveau, vies, ennemis, grenades) à la place du texte dessiné dans le jeu ;
   - écran de fin de partie ; skins achetés en zgegcoins (PP.shSkins, dans le site). */
(function(){
  var S=null;try{S=window.parent!==window&&window.parent.PP&&window.parent.PP.shSkins}catch(e){}
  var $=function(id){return document.getElementById(id)};
  window.ppUI={enJeu:false,ennemis:0};
  /* ---------- skin ---------- */
  var skin={id:'classique',c:[1,1,1],eye:[1,0,0]};
  function chargerSkin(){try{if(S)skin=S.couleurs()}catch(e){}}
  chargerSkin();
  function appliquer(p){
    var k=skin,a=k.a==null?1:k.a;
    p.color=new Color(k.c[0],k.c[1],k.c[2],a);p.eyeColor=new Color(k.eye[0],k.eye[1],k.eye[2],1);
    p.extraAdditiveColor=k.glow?new Color(k.glow[0],k.glow[1],k.glow[2],0):new Color(0,0,0,0);p.ppSkin=k.id;
  }
  var maj0=Player.prototype.update;
  Player.prototype.update=function(){
    if(this.playerIndex===0&&!this.ppRemote){
      if(this.ppSkin!==skin.id)appliquer(this);
      if(skin.fx==='arc')this.color=(new Color).setHSLA(time*.25%1,1,.55);
      if(skin.fx==='lave'){var v=.5+.5*Math.sin(time*6);this.extraAdditiveColor=new Color(.25*v,.08*v,0,0)}
    }
    return maj0.apply(this,arguments);
  };
  /* ---------- menu ---------- */
  function ouvrirMenu(){paused=1;$('pp-menu').hidden=false;$('pp-fin').hidden=true;$('pp-jouer').focus()}
  function jouer(){$('pp-menu').hidden=true;$('pp-skins').hidden=true;paused=0;ppUI.enJeu=true;try{window.focus()}catch(e){}}
  function rendreSkins(){
    var box=$('pp-skins-liste');if(!S){box.innerHTML='<p>Les skins s\'achètent quand le jeu est ouvert dans Pixel Pause.</p>';return}
    var eq=S.equipped(),c=S.coins();$('pp-coins').textContent=c.toLocaleString('fr-FR');
    box.innerHTML=S.list.map(function(s){var k=S.couleurs(s.id),own=S.owns(s.id),p=S.prix(s);
      var rgb=function(a){return 'rgb('+a.map(function(v){return Math.round(Math.min(1,v)*255)}).join(',')+')'};
      var bg=s.fx==='arc'?'linear-gradient(90deg,#e2361b,#e8b923,#2ecc71,#3a6ad8)':rgb(k.c);
      var btn=eq===s.id?'<button disabled>Équipé ✓</button>':own?'<button data-eq="'+s.id+'">Équiper</button>':'<button class="achat" data-buy="'+s.id+'"'+(c<p?' disabled':'')+'>'+(c<p?'Il faut ':'Acheter · ')+p.toLocaleString('fr-FR')+'</button>';
      return '<div class="pp-sk r-'+s.r+(eq===s.id?' on':'')+'"><i style="background:'+bg+';opacity:'+(k.a?.55:1)+'"><b style="background:'+rgb(k.eye)+'"></b></i><strong>'+s.n+'</strong><small>'+s.d+'</small>'+btn+'</div>'}).join('');
    box.querySelectorAll('[data-eq]').forEach(function(b){b.onclick=function(){S.equip(b.dataset.eq);chargerSkin();rendreSkins()}});
    box.querySelectorAll('[data-buy]').forEach(function(b){b.onclick=function(){if(S.buy(b.dataset.buy)){chargerSkin()}rendreSkins()}});
  }
  /* ---------- barre d'infos et fin de partie ---------- */
  var finEnvoyee=false;
  setInterval(function(){
    if(typeof level==='undefined')return;
    $('hud-niv').textContent=level;$('hud-vies').textContent=Math.max(0,playerLives);$('hud-enn').textContent=ppUI.ennemis;
    var p=players&&players[0];$('hud-gre').textContent=p?Math.max(0,p.grenadeCount|0):0;
    var tousMorts=window.ppOnline?!!(players[0]&&players[0].isDead()):players.length&&players.every(function(q){return !q||q.isDead()});
    var fini=tousMorts&&playerLives<=0&&ppUI.enJeu;
    if(fini&&$('pp-fin').hidden){$('pp-fin-niv').textContent=level;$('pp-fin').hidden=false;
      if(window.ppInvite){$('pp-rejouer').hidden=true;$('pp-fin-skins').hidden=true;$('pp-fin-txt').textContent='Tu reviens au prochain niveau, quand tes potes l\'auront fini.'}
      if(!finEnvoyee&&window.PPB){finEnvoyee=true;PPB.end({level:level})}}
    if(!fini&&!$('pp-fin').hidden&&!tousMorts){$('pp-fin').hidden=true;finEnvoyee=false}
  },200);
  function init(){
    $('pp-jouer').onclick=jouer;
    $('pp-btn-skins').onclick=function(){$('pp-skins').hidden=false;rendreSkins()};
    $('pp-skins-fermer').onclick=function(){$('pp-skins').hidden=true;$('pp-jouer').focus()};
    $('pp-rejouer').onclick=function(){$('pp-fin').hidden=true;finEnvoyee=false;resetGame();paused=0};
    $('pp-fin-skins').onclick=function(){$('pp-fin').hidden=true;resetGame();ouvrirMenu();$('pp-skins').hidden=false;rendreSkins()};
    ouvrirMenu();
    if(window.ppOnline){$('pp-coop').hidden=false;$('pp-coop').textContent='Coop en ligne · '+(window.ppNet?ppNet.nb():2)+' joueurs'+(window.ppInvite?' · l\'hôte choisit les niveaux':'')}
    /* manette : A sur le menu = Jouer */
    (function boucle(){var g=(navigator.getGamepads?navigator.getGamepads():[])[0];
      if(g&&g.buttons[0]&&g.buttons[0].pressed){if(!$('pp-menu').hidden&&$('pp-skins').hidden)jouer();else if(!$('pp-fin').hidden)$('pp-rejouer').click()}
      requestAnimationFrame(boucle)})();
    document.addEventListener('keydown',function(e){if((e.key==='Enter')&&!$('pp-menu').hidden&&$('pp-skins').hidden){e.preventDefault();jouer()}},true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

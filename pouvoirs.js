/* Pixel Pause — pouvoirs d'admin dans les jeux (v1, 25/12/2026, demandé par Anis).
   Chaque jeu demande « ce pouvoir est-il allumé ? » avec PP.pouv.on('fps','god') et enregistre ses boutons avec
   PP.pouv.act('fps',{pieces:function(){…}}). Rien ne marche tant que admin.js n'a pas appelé setAdmin(true), ce qu'il fait
   quand Firestore a confirmé que le compte est admin. Les réglages sont gardés dans le profil (adm-pouv).
   Une partie jouée avec un pouvoir n'est envoyée dans aucun classement : records, scores de la semaine et victoires
   sont ignorés jusqu'à ce qu'on quitte le jeu.
   À charger après scores.js, classement.js et duel.js (il passe devant leur PP.store, PP.score et PP.stat), avant les jeux. */
PP.pouv=(function(){
  'use strict';
  var esc=PP.esc,V={admin:false};
  /* t : interrupteurs [clé, nom, explication] ; a : boutons à effet immédiat [clé, nom] */
  var L={
    fps:{t:[['armes','Toutes les armes','Les 19 armes dans ton inventaire (molette ou touches 1 à 9)'],['max','Armes améliorées à fond','3 étoiles sur chaque arme'],['mun','Munitions infinies','Plus besoin de recharger'],['god','Invincible','Zombies, explosions et zone ne te font rien'],['one','Un coup suffit','Chaque touche tue, même un boss']],
      a:[['pieces','+10 000 pièces'],['bois','Toutes les boissons'],['tuer','Tuer tous les zombies'],['vague','Vague suivante'],['portes','Ouvrir toutes les portes']]},
    tours:{t:[['max','Cartes au niveau max','Toutes tes cartes jouent au niveau 5 (à la prochaine partie)'],['nrj','Énergie infinie','La barre reste à 10'],['god','Tours invincibles','Tes tours ne perdent plus de vie']],a:[['gagner','Gagner la partie']]},
    garde:{t:[['or','Or et gemmes infinis','Invoque et améliore sans compter'],['god','Impossible de perdre','Le chemin ne déborde jamais et les boss n\'ont plus de chrono'],['fort','Dégâts ×10','Pour toutes tes unités']],a:[['mythe','Invoquer un mythique'],['tuer','Tuer tous les slimes'],['vague','Vague suivante']]},
    surv:{t:[['god','Invincible','Créatures, noyade et faim ne te tuent plus'],['faim','Jamais faim ni soif','Et endurance pleine'],['craft','Tout fabriquer gratuitement','Outils, armes et bâtiments']],a:[['sac','Remplir le sac'],['outils','Toutes les armes et tous les outils'],['jour','Passer au matin'],['nuit','Passer à la nuit']]},
    volt:{t:[['god','Invincible','Les zombies ne te blessent plus'],['mun','Munitions infinies','Plus besoin de recharger'],['one','Un coup suffit','Chaque touche tue']],a:[['tuer','Tuer tous les zombies']]},
    arena:{t:[['god','Invincible',''],['armes','Toutes les armes','Change avec la molette'],['mun','Munitions infinies','Plus besoin de recharger'],['one','Un coup suffit','Chaque touche élimine']],a:[]},
    kart:{t:[['turbo','Turbo permanent',''],['objet','Objets infinis','Un triple turbo revient dès que tu utilises ton objet'],['god','Intouchable','Boules, huile et pièges ne te font rien']],a:[]},
    run:{t:[['god','Invincible','Tu casses les obstacles au lieu de tomber'],['ecl','Éclair toujours prêt','']],a:[]},
    snake:{t:[['god','Traverse tout','Murs, rochers et serpents']],a:[['grand','Grandir de 5']]},
    snakeio:{t:[['god','Invincible','Tu traverses les autres et le bord te retient'],['vite','Accélérer sans maigrir','']],a:[['grand','+200 de taille']]},
    mjtraversee:{t:[['god','Vies infinies','Voitures, trains et lave ne te font rien']],a:[]},
    mjbuche:{t:[['god','Aucun raté','Un couteau mal lancé te revient']],a:[]},
    mjbouclier:{t:[['god','Maisons indestructibles','']],a:[]},
    pool:{t:[['god','Coups illimités','Dans les niveaux et les mini-jeux en solo']],a:[]},
    maze:{t:[['god','Invincible','Pièges et monstres ne te font rien'],['carte','Carte complète','Tout le labyrinthe sur la petite carte']],a:[['sortie','Aller à la sortie'],['cle','Trouver les clés']]},
    saut:{t:[['god','Étoile permanente','Invincible, et tu cours plus vite'],['vies','Vies infinies','Même en tombant dans un trou']],a:[['monde','Monde suivant'],['feu','Pouvoir du feu']]},
    baton:{t:[['god','Invincible',''],['jauge','Tourniquet à volonté','La jauge reste pleine'],['one','Un coup suffit','Même contre les boss']],a:[['suite','Bagarre suivante'],['arme','Maillet géant'],['vies','3 vies de plus']]},
    bitume:{t:[['god','Invincible','Toi et ta voiture'],['police','La police te laisse tranquille','Sauf en mode Chaos']],a:[['argent','+10 000 $'],['voiture','Faire apparaître une voiture de sport']]},
    plane:{t:[['god','Invincible','Balles et relief'],['boost','Boost infini','']],a:[]},
    escalade:{t:[['god','Endurance infinie','Tes mains ne lâchent jamais'],['corde','Corde sans limite','Elle te rattrape à chaque chute']],a:[]},
    bj:{t:[],a:[['jetons','+10 000 jetons gratuits']]},poker:{t:[],a:[['jetons','+10 000 jetons gratuits']]},roue:{t:[],a:[['jetons','+10 000 jetons gratuits']]},rr:{t:[],a:[['jetons','+10 000 jetons gratuits']]}
  };
  var VIT=[[.25,'×0,25'],[.5,'×0,5'],[1,'Normal'],[2,'×2'],[3,'×3']],VIES=['vies','Vies infinies',''],PTS=['pts','+100 points'],GAGNER=['gagner','Gagner la partie'];
  var set=null,F={},used={},btn=null,pan=null,openFor='';

  function load(){if(set)return set;try{set=JSON.parse(PP.text('adm-pouv'))}catch(e){}if(!set||typeof set!=='object')set={};return set}
  function save(){PP.text('adm-pouv',JSON.stringify(set))}
  function st(id){var s=load();return s[id]||{}}
  function room(){var n=PP.net;return !!(n&&n.inRoom&&n.inRoom())}
  /* Réflexes, Course de frappe, Potions, Débouche moi et Memory n'ont pas de pouvoirs : ni bouton éclair, ni vitesse (demande d'Anis, 30/12/2026) */
  var SANS={reflex:1,typing:1,potion:1,debouche:1,memory:1};
  function arcade(id){return !SANS[id]&&!!(PP.arcade&&PP.arcade.defs&&PP.arcade.defs[id])}

  /* ---------- ce que les jeux appellent ---------- */
  V.on=function(id,k){if(!V.admin||!st(id)[k])return false;used[id]=1;return true};
  /* vitesse du jeu (moteur arcade) ; dans un salon tout le monde doit aller à la même vitesse */
  V.vit=function(id){if(!V.admin||SANS[id])return 1;var v=+st(id)._v||1;if(v===1||room())return 1;used[id]=1;return v};
  V.act=function(id,o){F[id]=Object.assign(F[id]||{},o)};
  /* mini-jeux : mini.js dit ce que le jeu sait faire */
  V.mini=function(id,o,acts){var l=L[id]||(L[id]={t:[],a:[]});function add(t,x){if(t.indexOf(x)<0)t.push(x)}if(o.vies)add(l.t,VIES);if(o.pts)add(l.a,PTS);if(o.gagner)add(l.a,GAGNER);if(acts)V.act(id,acts)};
  /* une partie sauvegardée qui avait utilisé un pouvoir reste marquée quand on la reprend */
  V.mark=function(id){used[id]=1};
  /* cette partie a-t-elle été jouée avec un pouvoir ? */
  V.triche=function(id){return !!used[id||PP.cur()]};

  /* ---------- pour la page Admin ---------- */
  V.has=function(id){return !!L[id]||arcade(id)};
  V.list=function(id){var l=L[id]||{t:[],a:[]};return {t:l.t,a:l.a,v:arcade(id)}};
  V.get=function(id,k){return !!st(id)[k]};
  V.count=function(id){var s=st(id),l=V.list(id),n=l.t.filter(function(t){return s[t[0]]}).length;return n+(l.v&&s._v&&s._v!==1?1:0)};
  V.set=function(id,k,v){load();var s=set[id]||(set[id]={});if(v)s[k]=v;else delete s[k];if(!Object.keys(s).length)delete set[id];save();paint()};
  V.setAll=function(id,on){V.list(id).t.forEach(function(t){V.set(id,t[0],on?1:0)});if(!on)V.set(id,'_v',0)};
  V.off=function(){set={};save();paint()};
  V.setAdmin=function(on){V.admin=!!on;if(!on)close();paint()};
  document.addEventListener('pp-profile',function(){set=null});

  /* ---------- classements : on ne garde rien d'une partie avec pouvoirs ---------- */
  function skip(k){return used[PP.cur()]&&PP.lb&&PP.lb.idx[k]}
  var oStore=PP.store,oScore=PP.score,oStat=PP.stat;
  PP.store=function(k,v){if(v!==undefined&&skip(k))return;return oStore.apply(this,arguments)};
  if(oScore)PP.score=function(k){if(skip(k))return;return oScore.apply(this,arguments)};
  PP.stat=function(g,f){if(f==='win'&&used[g])return;return oStat.apply(this,arguments)};

  /* ---------- bouton et panneau dans le jeu ---------- */
  function html(id){var l=V.list(id),s=st(id),sp=+s._v||1,h='<div class="pvr-h"><b>Pouvoirs</b><button type="button" class="pvr-x" data-px aria-label="Fermer">×</button></div>';
    h+=l.t.map(function(t){return '<label class="pvr-t"><input type="checkbox" data-pt="'+t[0]+'"'+(s[t[0]]?' checked':'')+'><span><b>'+esc(t[1])+'</b>'+(t[2]?'<small>'+esc(t[2])+'</small>':'')+'</span></label>'}).join('');
    if(l.v)h+='<div class="pvr-v"><b>Vitesse du jeu</b>'+(room()?'<small>Seulement en solo : dans un salon, tout le monde joue à la même vitesse.</small>':'<div>'+VIT.map(function(v){return '<button type="button" data-pv="'+v[0]+'" class="'+(sp===v[0]?'on':'')+'" aria-pressed="'+(sp===v[0])+'">'+v[1]+'</button>'}).join('')+'</div>')+'</div>';
    if(l.a.length)h+='<div class="pvr-a">'+l.a.map(function(a){return '<button type="button" data-pa="'+a[0]+'">'+esc(a[1])+'</button>'}).join('')+'</div>';
    return h+'<p class="pvr-n">Avec un pouvoir, la partie ne compte pas dans les classements.'+(matchMedia('(hover:hover)').matches?' F2 ouvre et ferme ce menu.':'')+'</p>'}
  function wire(el,id){
    el.querySelectorAll('[data-pt]').forEach(function(c){c.onchange=function(){V.set(id,c.dataset.pt,c.checked?1:0)}});
    el.querySelectorAll('[data-pv]').forEach(function(b){b.onclick=function(){V.set(id,'_v',+b.dataset.pv===1?0:+b.dataset.pv);el.querySelectorAll('[data-pv]').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}});
    el.querySelectorAll('[data-pa]').forEach(function(b){b.onclick=function(){run(id,b.dataset.pa)}})}
  /* une action rend un texte d'erreur si elle n'a pas pu se faire */
  function run(id,k){var f=F[id]&&F[id][k],r=f?f():'Lance d\'abord une partie';if(typeof r==='string'){PP.toast(r,'warn');return}used[id]=1;var a=V.list(id).a.filter(function(x){return x[0]===k})[0];PP.toast(a?a[1]:'Fait','ok');paint()}
  V.html=html;V.wire=wire;V.run=run;
  function stage(id){var v=document.getElementById('v-'+id);return v&&v.querySelector('.stage')}
  function paint(){var id=PP.cur&&PP.cur(),s=V.admin&&id&&V.has(id)&&stage(id);
    if(!s){if(btn)btn.hidden=true;close();return}
    if(!btn){btn=document.createElement('button');btn.type='button';btn.className='pvr-btn';btn.title='Pouvoirs admin (F2)';btn.setAttribute('aria-label','Pouvoirs admin');
      btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg><i></i>';btn.onclick=function(e){e.stopPropagation();toggle();if(e.detail)btn.blur()};shield(btn)}
    if(btn.parentNode!==s)s.appendChild(btn);btn.hidden=false;var n=V.count(id);btn.classList.toggle('on',n>0);btn.lastChild.textContent=n||'';
    if(pan&&openFor!==id)close()}
  /* les clics et touches du panneau ne doivent pas arriver au jeu derrière */
  function shield(el){['pointerdown','mousedown','touchstart','wheel','keydown','keyup','dblclick'].forEach(function(t){el.addEventListener(t,function(e){if(e.key==='F2')return;e.stopPropagation()},{passive:true})})}
  function close(){if(pan){pan.remove();pan=null;openFor=''}}
  function toggle(){if(pan){close();return}var id=PP.cur(),s=V.admin&&V.has(id)&&stage(id);if(!s)return;
    if(document.pointerLockElement)try{document.exitPointerLock()}catch(e){}
    openFor=id;pan=document.createElement('div');pan.className='pvr';pan.setAttribute('role','dialog');pan.setAttribute('aria-label','Pouvoirs admin');pan.innerHTML=html(id);wire(pan,id);shield(pan);
    /* après un clic, on rend le clavier au jeu */
    pan.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('[data-px]')){close();return}if(e.detail)setTimeout(function(){var a=document.activeElement;if(pan&&pan.contains(a))a.blur()},0)});
    s.appendChild(pan)}
  V.toggle=toggle;
  document.addEventListener('keydown',function(e){if(e.key!=='F2'||!V.admin||!V.has(PP.cur()))return;e.preventDefault();if(!e.repeat)toggle()},true);
  /* on quitte un jeu : la partie suivante compte de nouveau (sauf si un pouvoir est encore allumé) */
  document.addEventListener('pp-go',function(){used={};close();setTimeout(paint,0)});
  return V;
})();

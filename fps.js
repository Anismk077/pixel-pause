/* Pixel Pause — Bunker 3D (three.js)
   Modes : Zombies (solo, vagues) et Battle royale (solo contre des bots, ou en ligne façon serveur :
   les bots complètent la partie, les joueurs qui arrivent prennent part à la manche, un joueur AFK est joué par un bot).
   4 armes, recharge, visée, munitions, soins, pièces, skins, 3 cartes, mini-carte, chat en ligne. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var $=PP.$,esc=PP.esc,sfx=PP.sfx,net=PP.net,mp=PP.mp,cv=$('fps-cv'),T=function(s){return PP.t?PP.t(s):s};
  /* v104 : plafonds plus hauts (5,4 m au lieu de 4) et zones plus petites (10 cases au lieu de 13) : moins de marche entre les portes */
  var ZO=PP.zone,D3=PP.D3,LEG=!!window.PP_LEGER;
  var S=4,WH=5.4,ZS=11,EYE=1.65,W=0,H=0,G=null,OPEN=[];

  /* ---------- Données ---------- */
  /* sight : hauteur du viseur (visée propre au centre) · grip/hg : où se posent la main droite et la main gauche · tier : couleur dans la barre d'armes */
  var GUNS={
    pistol  :{n:'Pistolet',dmg:30,rate:.26,mag:12,res:Infinity,spread:.012,auto:false,rel:1.1,pel:1,zoom:55,kick:.035,sight:.094,grip:[0,-.1,.03],hg:null,tier:0},
    magnum  :{n:'Magnum',dmg:75,rate:.48,mag:6,res:36,spread:.008,auto:false,rel:1.9,pel:1,zoom:50,kick:.11,sight:.1,grip:[0,-.1,.04],hg:null,tier:2,price:650},
    smg     :{n:'Mitraillette',dmg:18,rate:.068,mag:32,res:128,spread:.027,auto:true,rel:1.4,pel:1,zoom:54,kick:.013,sight:.098,grip:[0,-.09,.02],hg:[0,-.035,-.24],tier:1,price:500},
    rifle   :{n:'Fusil d\'assaut',dmg:25,rate:.1,mag:30,res:90,spread:.021,auto:true,rel:1.7,pel:1,zoom:46,kick:.02,sight:.1,grip:[0,-.09,.04],hg:[0,-.015,-.42],tier:1,price:900},
    shotgun :{n:'Fusil à pompe',dmg:16,rate:.75,mag:6,res:24,spread:.075,auto:false,rel:2.2,pel:9,zoom:58,kick:.09,sight:.072,grip:[0,-.1,.08],hg:[0,-.04,-.46],tier:1,price:1000},
    sniper  :{n:'Sniper',dmg:130,rate:1.15,mag:5,res:15,spread:.07,auto:false,rel:2.4,pel:1,zoom:18,kick:.12,sight:.13,grip:[0,-.09,.05],hg:[0,-.025,-.5],tier:2,price:1400},
    lmg     :{n:'Mitrailleuse',dmg:27,rate:.085,mag:80,res:160,spread:.034,auto:true,rel:3.2,pel:1,zoom:50,kick:.02,sight:.11,grip:[0,-.09,.05],hg:[0,-.04,-.5],tier:3,price:1700},
    launcher:{n:'Lance-grenades',dmg:220,rate:.95,mag:4,res:12,spread:.004,auto:false,rel:2.6,pel:1,zoom:54,kick:.15,sight:.125,grip:[0,-.1,.06],hg:[0,-.06,-.36],tier:3,boom:true,price:2200},
    minigun :{n:'Minigun',dmg:22,rate:.045,mag:150,res:300,spread:.04,auto:true,rel:4,pel:1,zoom:58,kick:.009,sight:.13,grip:[0,-.12,.1],hg:[0,-.08,-.3],tier:4,spin:true,price:3500},
    ray     :{n:'Pistolet à rayons',dmg:160,rate:.32,mag:20,res:80,spread:.004,auto:false,rel:2,pel:1,zoom:50,kick:.05,sight:.115,grip:[0,-.1,.04],hg:null,tier:4,beam:true,price:4000},
    /* v29 : deux nouvelles armes (modèle de base réutilisé, couleur à elles) */
    dmr     :{n:'Fusil tactique',dmg:58,rate:.2,mag:15,res:60,spread:.009,auto:false,rel:1.8,pel:1,zoom:36,kick:.05,sight:.1,grip:[0,-.09,.04],hg:[0,-.015,-.42],tier:2,price:1800,model:'rifle',col:0x3a4a5e},
    pdw     :{n:'Sulfateuse',dmg:20,rate:.056,mag:42,res:168,spread:.026,auto:true,rel:1.5,pel:1,zoom:52,kick:.014,sight:.098,grip:[0,-.09,.02],hg:[0,-.035,-.24],tier:2,price:1900,model:'smg',col:0x5a3a6e}
  },ORDER=['pistol','magnum','smg','rifle','shotgun','sniper','lmg','launcher','minigun','ray','dmr','pdw','rocket','revolver','carbine','hunter','autoshot','bullpup','tesla'],MAXSLOT=4,DEPS=[];
  /* v32 : lance-roquettes (roquette droite et rapide, grosse explosion) */
  GUNS.rocket={n:'Lance-roquettes',dmg:420,rate:1.4,mag:1,res:8,spread:.002,auto:false,rel:2.4,pel:1,zoom:48,kick:.2,sight:.125,grip:[0,-.1,.06],hg:[0,-.06,-.36],tier:4,boom:true,price:4500,model:'launcher',col:0x4a5a3a,rad:7,rk:1};
  /* v101 : pistolet laser du coffre secret : tir continu, dégâts du sniper amélioré niveau 3, gardé 3 vagues */
  GUNS.laser={n:'Pistolet laser',dmg:286,rate:.09,mag:999,res:Infinity,spread:.002,auto:true,rel:.8,pel:1,zoom:50,kick:.004,sight:.115,grip:[0,-.1,.04],hg:null,tier:4,beam:true,model:'ray',col:0xe2361b};
  /* v77 : six armes de plus */
  GUNS.revolver={n:'Revolver doré',dmg:95,rate:.55,mag:6,res:42,spread:.007,auto:false,rel:2,pel:1,zoom:50,kick:.12,sight:.1,grip:[0,-.1,.04],hg:null,tier:1,price:800,model:'magnum',col:0xc9a24a};
  GUNS.carbine={n:'Carabine',dmg:34,rate:.12,mag:25,res:100,spread:.016,auto:true,rel:1.6,pel:1,zoom:44,kick:.022,sight:.1,grip:[0,-.09,.04],hg:[0,-.015,-.42],tier:1,price:1100,model:'rifle',col:0x8a6a42};
  GUNS.hunter={n:'Fusil de chasse',dmg:95,rate:.55,mag:8,res:32,spread:.05,auto:false,rel:2.1,pel:1,zoom:28,kick:.09,sight:.13,grip:[0,-.09,.05],hg:[0,-.025,-.5],tier:2,price:1600,model:'sniper',col:0x4a5a32};
  GUNS.autoshot={n:'Pompe automatique',dmg:13,rate:.26,mag:10,res:40,spread:.085,auto:true,rel:2.4,pel:8,zoom:58,kick:.07,sight:.072,grip:[0,-.1,.08],hg:[0,-.04,-.46],tier:2,price:2400,model:'shotgun',col:0x7a2a22};
  GUNS.bullpup={n:'Fusil bullpup',dmg:31,rate:.08,mag:36,res:144,spread:.018,auto:true,rel:1.9,pel:1,zoom:44,kick:.018,sight:.1,grip:[0,-.09,.04],hg:[0,-.015,-.42],tier:3,price:2600,model:'rifle',col:0x2f3a2a};
  GUNS.tesla={n:'Fusil Tesla',dmg:42,rate:.11,mag:40,res:160,spread:.006,auto:true,rel:2.2,pel:1,zoom:50,kick:.02,sight:.115,grip:[0,-.1,.04],hg:null,tier:4,beam:true,price:4200,model:'ray',col:0x3fa9ff};
  /* v29 : boissons (stations dans la carte, 5000 chacune) et amélioration des armes à l'armurerie */
  var PK={speed:{n:'Turbo-Cola',d:'Tu cours 25 % plus vite',col:0x2fb8ff},reload:{n:'Main Leste',d:'Recharges 2× plus rapides',col:0x3fbf6a},dmg:{n:'Rage Rouge',d:'+50 % de dégâts',col:0xe2361b},hp:{n:'Carapace',d:'Vie max 200',col:0xf3c623},rate:{n:'Tir Éclair',d:'Cadence +30 %',col:0xa46cf0}},PK_ORDER=['speed','reload','dmg','hp','rate'],PK_PRICE=5000,PK_MAX=4,PERKS=[];
  /* v91 : 4 boissons max par joueur, chaque boisson bue rend les autres 1,5× plus chères */
  function pkN(){return P&&P.perks?Object.keys(P.perks).length:0}
  function pkPrice(){return Math.round(cost(PK_PRICE*Math.pow(1.5,pkN())))}
  function perkSignTxt(id){return P&&P.perks&&P.perks[id]?'DÉJÀ BUE':pkN()>=PK_MAX?'MAX 4':'E · '+pkPrice().toLocaleString('fr-FR')}
  function perkSigns(){PERKS.forEach(function(p){if(!p.g)return;var t=perkSignTxt(p.id);if(p.signT===t)return;if(p.sign){p.g.remove(p.sign);p.sign.material.map.dispose();p.sign.material.dispose()}var sg=label([PK[p.id].n.toUpperCase(),t],'#'+new THREE.Color(PK[p.id].col).getHexString());sg.position.set(0,3.25,0);sg.scale.set(2.1,.82,1);sg.raycast=function(){};p.g.add(sg);p.sign=sg;p.signT=t})}
  var UPB=['','+40 % de dégâts, chargeur +30 %, recharge plus rapide','balles perforantes : elles traversent un zombie','balles incendiaires dorées : les zombies brûlent'],UPC=['','BLEU','VIOLET','OR'];
  var UP_PRICE=[2500,5000,8000],UP_COL=[0,0x3a6ad8,0xa46cf0,0xe8b531];
  /* pouvoirs d'admin (pouvoirs.js) */
  function pv(k){return !!PP.pouv&&PP.pouv.on('fps',k)}
  /* à chaque image : armes, améliorations et munitions des pouvoirs allumés */
  function pvStep(){if(!PP.pouv||!PP.pouv.admin||!P||!P.guns||LOBBY||dead)return;var ch=false;
    MAXSLOT=pv('armes')?ORDER.length:4;
    if(MAXSLOT>4)ORDER.forEach(function(k){if(P.guns[k])return;P.guns[k]={mag:magOf(k),res:GUNS[k].mag*6};if(P.inv.indexOf(k)<0)P.inv.push(k);ch=true});
    if(pv('max')){P.up=P.up||{};P.inv.forEach(function(k){if(k==='laser'||P.up[k]===3)return;P.up[k]=3;P.guns[k].mag=magOf(k);ch=true;if(k===P.gun)setViewGun()})}
    if(pv('mun')){var a=P.guns[P.gun];if(a&&a.res!==Infinity){a.res=Infinity;a.mag=magOf(P.gun);P.rel=0;ch=true}}
    if(ch)hud()}
  function upLv(t){return (P&&P.up&&P.up[t])||0}
  function magOf(t){return Math.round(GUNS[t].mag*(1+.3*upLv(t)))}
  function maxHp(){return P&&P.perks&&P.perks.hp?200:100}
  function autoRun(){return !(PP.settings&&PP.settings.autorun===false)}
  /* difficulté : vie, dégâts et vitesse des zombies, nombre par vague, pièces de départ, précision des bots */
  var DIFF={easy:{n:'Facile',d:'Zombies plus lents et fragiles',hp:.7,dmg:.6,sp:.9,cnt:.8,pts:800,bot:.6},normal:{n:'Normal',d:'L\'expérience prévue',hp:1,dmg:1,sp:1,cnt:1,pts:500,bot:1},
    hard:{n:'Difficile',d:'Plus nombreux, plus costauds',hp:1.35,dmg:1.3,sp:1.08,cnt:1.2,pts:400,bot:1.3},night:{n:'Cauchemar',d:'Bonne chance',hp:1.8,dmg:1.7,sp:1.18,cnt:1.45,pts:300,bot:1.6}};
  var diff=(function(){try{return localStorage.getItem(PP.key('fps-diff'))}catch(e){return null}})()||'normal';if(!DIFF[diff])diff='normal';function D(){return DIFF[diff]}
  var ZT={
    walker :{n:'Rôdeur',hp:60,sp:2.3,dmg:12,col:0x6f8f4e,sc:1},
    runner :{n:'Coureur',hp:35,sp:4.6,dmg:8,col:0xa0563c,sc:.9},
    crawler:{n:'Rampant',hp:45,sp:2.7,dmg:9,col:0x6f8f4e,sc:.95},
    tank   :{n:'Mastodonte',hp:340,sp:1.5,dmg:30,col:0x3f5a36,sc:1.55},
    spitter:{n:'Cracheur',hp:55,sp:2,dmg:10,col:0x7a4fa0,sc:1},
    exploder:{n:'Kamikaze',hp:50,sp:3.5,dmg:0,col:0xd86a1c,sc:1},
    brute  :{n:'Brute',hp:1500,sp:1.9,dmg:42,col:0x3a3030,sc:1.95},
    /* v29 : nouveaux zombies */
    armored:{n:'Blindé',hp:190,sp:2.1,dmg:16,col:0x4a5260,sc:1.08},
    ghoul  :{n:'Goule',hp:40,sp:5.8,dmg:7,col:0x8a8a9a,sc:.86},
    /* v104 : sept zombies de couleur, chacun avec son pouvoir */
    toxic  :{n:'Toxique',hp:70,sp:2.2,dmg:10,col:0x7fd43a,sc:1,d:'vert : laisse des flaques acides, nuage toxique en mourant'},
    shocker:{n:'Électrique',hp:70,sp:2.6,dmg:12,col:0xf3d22a,sc:1,d:'jaune : t\'électrocute à distance et te ralentit'},
    siren  :{n:'Hurleuse',hp:60,sp:2.5,dmg:9,col:0xf06aa8,sc:.96,d:'rose : son cri enrage les zombies autour'},
    stone  :{n:'Pierre',hp:420,sp:1.6,dmg:26,col:0x8d8d88,sc:1.32,d:'gris : carapace de pierre, frappe le sol'},
    shadow :{n:'Ombre',hp:60,sp:3.2,dmg:14,col:0x18161c,sc:1,d:'noir : presque invisible de loin, se téléporte'},
    leaper :{n:'Bondisseur',hp:50,sp:3.6,dmg:12,col:0xc43d2a,sc:.94,d:'rouge : saute sur toi de loin'},
    giant  :{n:'Géant',hp:2400,sp:1.7,dmg:45,col:0x5e6a48,sc:2.25,d:'énorme : lance des rochers, fait trembler le sol'},
    spiderling:{n:'Araignée',hp:26,sp:5.2,dmg:6,col:0x2a2228,sc:1}
  };
  var ZR={walker:.55,runner:.5,crawler:.8,tank:.95,spitter:.6,exploder:.62,brute:1.25,armored:.6,ghoul:.5,toxic:.55,shocker:.55,siren:.52,stone:.85,shadow:.52,leaper:.5,giant:1.35,spiderling:.45};
  /* points gagnés quand on tue chaque sorte de zombie (tir dans la tête : +40) */
  var ZPTS={brute:500,giant:650,stone:150,tank:120,armored:90};
  /* v114 : 38 variantes (60 espèces avec les boss). Chacune garde le corps et le comportement de sa base,
     avec sa couleur, un accessoire et un trait : feu, glace, vampire, régénère, se divise, explose, bouclier, aura de vitesse ou de soin, blindé, spectre, invocateur, berserk */
  var ZV=[
    ['pompier','Pompier brûlé','walker',0xd8641c,1,90,2.4,13,3,['fire'],'helmet',0xc42a1a,'Ses coups te mettent le feu.','Venu éteindre l\'incendie du centre-ville. Il brûle encore.'],
    ['gele','Gelé','walker',0x9fd8ff,1,80,2.1,11,4,['ice'],'ice',0xbfe8ff,'Ses coups te gèlent et te ralentissent.','Resté trois jours dans la chambre froide du supermarché.'],
    ['vampire','Vampire','runner',0x7a1020,1,45,4.7,9,5,['vampire'],'horns',0x2a0a0a,'Se soigne en te mordant.','Il ne sort que la nuit. Ici, il fait toujours nuit.'],
    ['regen','Régénérant','walker',0x4ad884,1,85,2.3,12,4,['regen'],'glow',0x6aff9a,'Se soigne tout seul si tu arrêtes de tirer.','Ses plaies se referment à vue d\'œil. Ne lui laisse pas de répit.'],
    ['scindeur','Scindeur','walker',0xb07ad0,1.05,90,2.2,12,5,['split'],'spikes',0x6a3a8a,'Se divise en deux larves en mourant.','On l\'a coupé en deux une fois. Il en est ressorti deux.'],
    ['larve','Larve','crawler',0xd8c8a0,.62,18,3.6,5,5,[],'',0,'Minuscule, rampe vite, arrive en nombre.','Ce qui sort des Scindeurs et des Nécromanciens.'],
    ['bombe','Bombe ambulante','runner',0xff9a2a,1,45,4.2,8,6,['bomb'],'tank',0x3a3a3a,'Explose quand il meurt : tue-le de loin.','Il porte une bouteille de gaz sur le dos. Elle est pleine.'],
    ['emeute','Anti-émeute','walker',0x2a3a5a,1.05,110,2.1,14,6,['shield'],'shield',0x1a1a22,'Bouclier devant lui : vise la tête ou prends-le de côté.','La police du centre-ville. Le bouclier a survécu, pas l\'agent.'],
    ['tambour','Tambour','walker',0xffb03a,1,80,2.4,10,7,['haste'],'drum',0xc42a1a,'Accélère les zombies autour de lui.','La fanfare du village joue encore. Le rythme les rend fous.'],
    ['infirmier','Infirmier','walker',0xf0f0f0,1,75,2.3,9,7,['heal'],'cross',0xe2361b,'Soigne les zombies autour de lui : tue-le en premier.','Il soigne toujours ses patients. Ils ne sont plus humains.'],
    ['chevalier','Chevalier','armored',0xb8b8c8,1.08,240,1.9,20,8,['armor'],'helmet',0x9a9aa8,'Armure complète : vise la tête.','Il est sorti du musée en armure. Les balles glissent dessus.'],
    ['spectre','Spectre','shadow',0xc8e0ff,1,60,3,13,8,['ghost'],'',0,'Transparent : un tir sur trois le traverse.','Une silhouette pâle qui flotte entre les murs.'],
    ['necro','Nécromancien','walker',0x3a2a5a,1.05,110,2,10,9,['summon'],'hood',0x1a1222,'Fait sortir des larves du sol.','L\'élève du Nécromant. Il a appris le principal.'],
    ['berserk','Berserker','runner',0xc4281a,1.05,70,4.4,12,6,['berserk'],'horns',0xe8e0d0,'Enragé quand il est blessé : plus vite, plus fort.','Plus tu le blesses, plus il est en colère.'],
    ['ouvrier','Ouvrier','walker',0xe0a030,1.05,120,2.2,13,3,['armor'],'helmet',0xffd23b,'Casque de chantier : il encaisse plus.','Le chantier de la Métropole ne s\'est jamais arrêté.'],
    ['chirurgien','Chirurgien','ghoul',0x9ac8b8,1,40,5.6,7,6,['fire'],'mask',0xe8f0f0,'Ses coups te font saigner.','Le bloc opératoire de l\'hôpital. Il opère encore, à sa façon.'],
    ['marathon','Marathonien','runner',0x3a8ad8,.95,30,6.2,7,4,[],'band',0xe2361b,'Le plus rapide des coureurs.','Le dossard 42. Il n\'a jamais franchi la ligne.'],
    ['gros','Gros Bill','tank',0x8a9a5a,1.1,300,1.4,28,7,['split','split'],'',0,'Libère trois larves en mourant.','Il a mangé tout ce qu\'il trouvait. Vraiment tout.'],
    ['cracheufeu','Cracheur de feu','spitter',0xff6a1a,1,60,2,10,6,['fire','bomb'],'glow',0xff8a2a,'Te brûle et explose en mourant.','Il a avalé l\'essence de la station-service.'],
    ['crachegel','Cracheur de glace','spitter',0x7ac8ff,1,60,2,10,7,['ice'],'ice',0xbfe8ff,'Ses coups te gèlent.','Sa bave gèle en touchant le sol.'],
    ['kamigel','Kamikaze gelé','exploder',0x9fd8ff,1,50,3.5,0,7,['ice'],'ice',0xbfe8ff,'Explose et te gèle.','Une bombe de glace qui court.'],
    ['megabombe','Mégabombe','exploder',0xffd23b,1.25,95,3,0,10,['bomb'],'tank',0x3a3a3a,'Double explosion : recule loin.','Deux fois plus de gaz. Deux fois plus de bruit.'],
    ['garde','Garde d\'élite','armored',0x2a2a30,1.08,210,2.2,17,9,['shield'],'shield',0x3a3a44,'Bouclier et gilet : vise la tête.','La garde rapprochée du bunker.'],
    ['sergent','Sergent','armored',0x5a6a3a,1.1,220,2.2,18,9,['haste'],'helmet',0x3a4a2a,'Donne des ordres : les zombies autour accélèrent.','Il crie encore ses ordres. Les morts obéissent.'],
    ['alpha','Goule alpha','ghoul',0xe8e8f0,1.1,70,6,10,9,['haste','berserk'],'horns',0x2a2a30,'Mène la meute et la rend plus rapide.','La première goule. Les autres la suivent partout.'],
    ['goulepale','Goule pâle','ghoul',0xf0f0ff,1,40,5.6,7,8,['ghost'],'',0,'Transparente et très rapide.','On la voit seulement quand elle mord.'],
    ['toxgeant','Toxique géant','toxic',0x5ab82a,1.3,190,1.8,16,10,['regen'],'glow',0x7aff3a,'Énorme, laisse de l\'acide et se régénère.','Il a grandi dans les égouts. Beaucoup grandi.'],
    ['toxeclat','Toxique éclaté','toxic',0x9cff4a,1,70,2.3,10,8,['split'],'glow',0x9cff4a,'Se divise en larves en mourant.','Il éclate comme un fruit trop mûr.'],
    ['survolte','Survolté','shocker',0xffe84a,1,80,3,13,9,['berserk'],'glow',0xfff27a,'Électrique et enragé quand il est blessé.','Le courant monte quand il a mal.'],
    ['electroblinde','Électro-blindé','shocker',0x8a8a40,1.08,180,2.3,14,11,['armor'],'helmet',0x5a5a2a,'Électrique et blindé : vise la tête.','Un technicien d\'EDF dans sa tenue de sécurité.'],
    ['pleureuse','Pleureuse','siren',0xa8c8f0,1,70,2.4,8,9,['heal'],'hood',0x3a3a5a,'Ses larmes soignent les zombies autour.','Elle pleure sans arrêt. Ses larmes referment les plaies des morts.'],
    ['banshee','Banshee','siren',0xe8d0ff,1,60,2.6,9,10,['ghost'],'hood',0xd8c8f0,'Transparente, son cri enrage la zone.','Une voix sans corps qui hante le manoir.'],
    ['granit','Granit','stone',0x6a6a70,1.1,480,1.5,28,12,['regen'],'',0,'Carapace qui se répare toute seule.','Plus dur que la pierre. Et il se répare.'],
    ['lave','Lave','stone',0xd84a1a,1.05,420,1.7,26,12,['fire'],'glow',0xff6a1a,'Carapace brûlante : ses coups te mettent le feu.','Il est sorti de la chaufferie du bunker en fusion.'],
    ['ombrevamp','Ombre vampire','shadow',0x4a0a1a,1,65,3.3,13,10,['vampire'],'',0,'Invisible de loin, se soigne en mordant.','Une ombre qui a soif.'],
    ['ombredouble','Ombre double','shadow',0x2a2a3a,1,60,3.2,12,11,['split'],'',0,'Se divise en deux quand elle meurt.','Tu en tues une, il en reste deux.'],
    ['sautgel','Sauteur gelé','leaper',0x9fd8ff,.95,55,3.6,12,9,['ice'],'ice',0xbfe8ff,'Saute sur toi et te gèle.','Tombé dans le fleuve gelé. Il saute toujours aussi loin.'],
    ['sautbombe','Sauteur explosif','leaper',0xff7a2a,.95,50,3.6,10,11,['bomb'],'tank',0x3a3a3a,'Saute sur toi et explose en mourant.','Il porte une bombe et il sait sauter. Mauvaise combinaison.']
  ];
  var VB={};ZV.forEach(function(v){ZT[v[0]]={n:v[1],base:v[2],col:v[3],rs:v[4],sc:v[4]*(ZT[v[2]].sc||1),hp:v[5],sp:v[6],dmg:v[7],w:v[8],tr:v[9],acc:v[10],ac:v[11],a:v[12],l:v[13]};ZR[v[0]]=ZR[v[2]];if(v[5]>=150)ZPTS[v[0]]=Math.round(v[5]/2);(VB[v[2]]=VB[v[2]]||[]).push(v[0])});
  function hasTr(e,t){return !!(e.tr&&e.tr.indexOf(t)>=0)}
  var CH_SKINS=[{n:'Commando',c:0x56643a,p:0},{n:'Urbain',c:0x3a3f4a,p:0},{n:'Désert',c:0xb89a6a,p:30},{n:'Neige',c:0xe6ebf0,p:60},{n:'Néon',c:0xe2361b,p:120},{n:'Or',c:0xd4a32a,p:250}];
  var GUN_SKINS=[{n:'Acier',c:0x2b2b30,p:0},{n:'Sable',c:0x9c8659,p:0},{n:'Camo',c:0x4f5d33,p:40},{n:'Rouge',c:0xc22d16,p:80},{n:'Glace',c:0x9fd0e6,p:120},{n:'Or',c:0xd4a32a,p:200}];
  var MAPS={bunker:'Bunker',entrepot:'Entrepôt',village:'Village',ville:'Centre-ville'};
  /* v113 : cartes propres aux modes : le Manoir pour l'Histoire, la Métropole (4 × 4 zones) pour la Zone mouvante. Les Vagues gardent les 4 cartes ci-dessus */
  var XDESC={manoir:'Une vieille maison remplie de zombies. Fouille les pièces, trouve les clés, rétablis le courant, récupère les pièces de la voiture et fuis.',metropole:'Une immense ville de nuit, 16 quartiers à traverser en suivant la zone.'};
  var XMAPS={manoir:'Manoir abandonné',metropole:'Métropole'},STYLEOF={metropole:'ville'},ZN=3,MAPK='bunker';function mapName(k){return MAPS[k]||XMAPS[k]||''}
  var skins=(function(){try{var s=JSON.parse(localStorage.getItem(PP.key('fps-skins')));if(s&&s.owned)return s}catch(e){}return {owned:['c0','c1','g0','g1'],ch:0,gun:0}})();
  function saveSkins(){try{localStorage.setItem(PP.key('fps-skins'),JSON.stringify(skins))}catch(e){}}
  function coins(v){if(v===undefined)return PP.store('fps-coins');PP.store('fps-coins',v)}

  /* ---------- Sons du Bunker (WebAudio) : tirs par arme avec écho de la salle, recharges, pas,
     voix des zombies placées à gauche ou à droite selon d'où ils viennent, explosions, achats, portes ---------- */
  var A=(function(){
    var ctx=null,out=null,verb=null,wet=null,nb=null;
    function ok(){
      if(sfx.muted)return false;
      if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.connect(ctx.destination);
        verb=ctx.createConvolver();var len=Math.floor(ctx.sampleRate*1.5),ir=ctx.createBuffer(2,len,ctx.sampleRate);for(var c=0;c<2;c++){var d=ir.getChannelData(c);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.4)}verb.buffer=ir;wet=ctx.createGain();verb.connect(wet);wet.connect(out);
        nb=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);var nd=nb.getChannelData(0);for(var j=0;j<nd.length;j++)nd[j]=Math.random()*2-1}catch(e){ctx=null}}
      if(!ctx)return false;if(ctx.state==='suspended')ctx.resume();
      out.gain.value=.5*((PP.settings&&PP.settings.vol!=null?PP.settings.vol:80)/80);wet.gain.value=world0==='village'||world0==='ville'?.07:.26;return true}
    function dest(pan,vol,rv){var g=ctx.createGain();g.gain.value=vol;var p=ctx.createStereoPanner?ctx.createStereoPanner():null;if(p){p.pan.value=Math.max(-1,Math.min(1,pan||0));g.connect(p);p.connect(out);if(rv)p.connect(verb)}else{g.connect(out);if(rv)g.connect(verb)}return g}
    function nz(t,dur,vol,type,f,q,to,att,f2){var s=ctx.createBufferSource();s.buffer=nb;var fl=ctx.createBiquadFilter();fl.type=type||'lowpass';fl.frequency.setValueAtTime(f||1000,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);if(q)fl.Q.value=q;var g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+(att||.002));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(to);s.start(t,Math.random()*1.4);s.stop(t+dur+.05)}
    function os(t,type,f0,f1,dur,vol,to,att){var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+(att||.003));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(to);o.start(t);o.stop(t+dur+.05);return o}
    function T(){return ctx.currentTime}
    function place(x,z,maxD){if(!P)return {pan:0,v:1,d:0};var dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)||1,pan=(dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))/d;return {pan:pan*.85,v:Math.pow(Math.max(0,1-d/(maxD||34)),1.4),d:d}}
    var SH={pistol:{c:[.8,3200,.06],b:[180,60,.12,.65],t:[.28,.22,900]},magnum:{c:[1,2300,.1],b:[110,38,.24,1],t:[.6,.45,650]},smg:{c:[.65,3800,.045],b:[210,80,.07,.45],t:[.18,.16,1100]},
      rifle:{c:[.85,2800,.06],b:[150,50,.13,.8],t:[.34,.3,850]},shotgun:{c:[1,1700,.13],b:[85,32,.3,1],t:[.6,.5,560]},sniper:{c:[1,3000,.11],b:[105,28,.32,1],t:[1,.5,650]},
      lmg:{c:[.85,2500,.07],b:[130,45,.15,.9],t:[.36,.32,780]},minigun:{c:[.55,3400,.04],b:[170,70,.06,.5],t:[.14,.16,1000]},ray:{c:[.2,4000,.03],b:[900,120,.3,.35],t:[.4,.15,2000]},launcher:{c:[.35,900,.1],b:[70,30,.25,.9],t:[.3,.2,480]}};
    function voice(x,z,f0,f1,dur,vol,rough){var pl=place(x,z,36);if(pl.v<=.01)return;var t=T(),g=dest(pl.pan,vol*pl.v,true),f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=650+Math.random()*200;f.Q.value=3;f.connect(g);
      var f2=ctx.createBiquadFilter();f2.type='bandpass';f2.frequency.value=1150+Math.random()*300;f2.Q.value=5;f2.connect(g);
      var o=ctx.createOscillator(),env=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(.9,t+.08);env.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(env);env.connect(f);env.connect(f2);o.start(t);o.stop(t+dur+.05);var l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5+Math.random()*4;lg.gain.value=f0*(rough||.08);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur+.05);
      nz(t,dur*.9,.35,'bandpass',900,1.2,g,.1)}
    return {
      shot:function(k){if(!ok())return;var p=SH[k]||SH.pistol,t=T(),d=dest(0,1,true);nz(t,p.c[2],p.c[0],'bandpass',p.c[1],.8,d);nz(t,p.b[2],p.b[3]*.8,'lowpass',420,0,d);os(t,'sine',p.b[0],p.b[1],p.b[2],p.b[3],d);nz(t+.008,p.t[0],p.t[1],'lowpass',p.t[2],0,d,.012);os(t+.03,'square',2400,1900,.018,.04,d);
        if(k==='shotgun'){nz(t+.42,.05,.4,'bandpass',1500,1,d);nz(t+.55,.06,.45,'bandpass',1100,1,d)}if(k==='sniper'){nz(t+.5,.05,.35,'bandpass',2200,1,d);nz(t+.68,.05,.35,'bandpass',1600,1,d)}if(k==='launcher')os(t,'sine',240,90,.2,.4,d);if(k==='ray'){os(t,'square',2200,220,.32,.14,d);os(t,'sawtooth',1400,300,.25,.12,d)}},
      dry:function(){if(!ok())return;var t=T(),d=dest(0,.6);nz(t,.03,.6,'bandpass',3500,2,d);os(t,'square',1500,1200,.02,.08,d)},
      rel:function(n){if(!ok())return;var t=T(),d=dest(.15,.7);if(n===0)nz(t,.14,.18,'bandpass',2000,.8,d,.03);else if(n===1){nz(t,.03,.55,'bandpass',3000,2,d);os(t,'square',900,700,.04,.08,d)}else if(n===2){nz(t,.06,.8,'lowpass',1300,0,d);nz(t+.03,.025,.5,'bandpass',3200,2,d)}else if(n===3){nz(t,.035,.6,'bandpass',2600,2,d);nz(t+.07,.035,.6,'bandpass',1900,2,d)}else nz(t,.045,.45,'bandpass',1800,1.5,d)},
      draw:function(){if(!ok())return;var t=T(),d=dest(.1,.5);nz(t,.12,.2,'bandpass',1600,.7,d,.04);nz(t+.1,.03,.4,'bandpass',2800,2,d)},
      hit:function(h){if(!ok())return;var t=T(),d=dest(0,.55);nz(t,.07,.6,'lowpass',650,0,d);if(h)os(t,'sine',2300,2100,.07,.18,d)},
      kill:function(h){if(!ok())return;var t=T(),d=dest(0,.6);nz(t,.16,.7,'lowpass',320,0,d);os(t,'sine',140,60,.15,.4,d);if(h){nz(t,.09,.6,'bandpass',1300,1.2,d);os(t+.02,'sine',1760,1760,.12,.16,d)}},
      zdie:function(e){if(!ok())return;voice(e.x,e.z,(e.type==='brute'?70:e.type==='runner'?170:110),(e.type==='brute'?35:55),e.type==='brute'?1.4:.7,.55,.12)},
      groan:function(e){if(!ok())return;var ty=e.type;if(ty==='exploder'){var pl=place(e.x,e.z,30);if(pl.v>.01){var d=dest(pl.pan,.35*pl.v,true);nz(T(),.9,.5,'highpass',3200,0,d,.2)}return}
        var b={walker:[95,75,1.1],runner:[175,120,.55],crawler:[125,90,.9],tank:[70,52,1.4],spitter:[135,90,1],brute:[55,45,1.8],toxic:[110,70,1.2],shocker:[150,110,.8],siren:[320,240,.9],stone:[60,45,1.5],shadow:[200,90,1.2],leaper:[190,140,.5],giant:[45,32,2.1],spiderling:[600,400,.25]}[ty]||[95,75,1];if(ZT[ty]&&ZT[ty].boss)b=[50,30,2];voice(e.x,e.z,b[0]*(.9+Math.random()*.2),b[1],b[2],ty==='brute'||ty==='giant'||(ZT[ty]&&ZT[ty].boss)?.9:.42,ty==='spitter'||ty==='shocker'?.25:ty==='siren'?.04:.09)},
      roar:function(e){if(!ok())return;voice(e.x,e.z,65,40,1.6,1.2,.15);var pl=place(e.x,e.z,40);var d=dest(pl.pan,pl.v,true);nz(T(),1.4,.6,'lowpass',500,0,d,.1)},
      swipe:function(e){if(!ok())return;var pl=place(e.x,e.z,12),d=dest(pl.pan,.5*pl.v);nz(T(),.2,.6,'bandpass',700,1.5,d,.05,2600)},
      fuse:function(e){if(!ok())return;var pl=place(e.x,e.z,20),d=dest(pl.pan,.6*Math.max(.3,pl.v)),t=T();for(var i=0;i<5;i++)os(t+i*.13*(1-i*.12),'sine',1300+i*120,0,.06,.4,d);nz(t,.7,.3,'highpass',2500,0,d,.1)},
      zap:function(dist){if(!ok())return;var v=Math.max(.15,1-dist/50),t=T(),d=dest(0,v*.7,true);os(t,'sine',600,80,.35,.5,d);nz(t,.3,.4,'bandpass',2600,1,d,.005,600)},
      tick:function(f){if(!ok())return;var d=dest(0,.5);os(T(),'square',f||880,f||880,.12,.25,d)},
      boom:function(dist){if(!ok())return;var v=Math.max(.15,1-dist/60),t=T(),d=dest(0,v,true);os(t,'sine',70,24,1.1,1,d);nz(t,1.3,.9,'lowpass',700,0,d,.005,120);nz(t,.35,.6,'lowpass',3200,0,d);nz(t+.05,1.6,.25,'lowpass',260,0,d,.2)},
      hurt:function(){if(!ok())return;var t=T(),d=dest(0,.7);nz(t,.2,.8,'lowpass',220,0,d);os(t,'sine',95,48,.25,.5,d);if(P&&P.hp<35){os(t+.25,'sine',60,50,.12,.5,d);os(t+.5,'sine',60,50,.12,.4,d)}},
      armor:function(){if(!ok())return;var t=T(),d=dest(0,.45);os(t,'triangle',1450,1250,.14,.25,d);nz(t,.06,.3,'highpass',4200,0,d)},
      pick:function(){if(!ok())return;var t=T(),d=dest(0,.4);nz(t,.05,.4,'bandpass',2200,1.5,d);os(t+.03,'sine',880,880,.08,.25,d);os(t+.09,'sine',1320,1320,.1,.22,d)},
      coin:function(){if(!ok())return;var t=T(),d=dest(0,.4);os(t,'sine',1568,1568,.07,.3,d);os(t+.07,'sine',2093,2093,.22,.3,d)},
      gulp:function(){if(!ok())return;var t=T(),d=dest(0,.5,false);nz(t,.05,.5,'bandpass',2200,3,d);for(var i=0;i<4;i++){os(t+.35+i*.2,'sine',300,110,.13,.32,d);nz(t+.35+i*.2,.09,.18,'lowpass',420,1,d)}os(t+1.3,'triangle',520,1040,.25,.18,d)},
      buy:function(){if(!ok())return;var t=T(),d=dest(0,.5,true);nz(t,.06,.5,'bandpass',2600,2,d);[1318,1760,2637].forEach(function(f,i){os(t+.05+i*.06,'sine',f,f,.35,.22,d)})},
      deny:function(){if(!ok())return;var t=T(),d=dest(0,.45);os(t,'square',140,130,.22,.25,d);os(t+.25,'square',120,110,.22,.25,d)},
      door:function(){if(!ok())return;var t=T(),d=dest(0,.7,true);os(t,'sawtooth',48,85,1,.18,d,.1);nz(t,1,.5,'lowpass',320,0,d,.1);nz(t+.9,.14,.8,'bandpass',900,1.2,d);os(t+.9,'sine',120,60,.2,.4,d)},
      slide:function(){if(!ok())return;var t=T(),d=dest(0,.55);nz(t,.55,.5,'bandpass',1400,.9,d,.02,500)},
      step:function(spd,st){if(!ok())return;var t=T(),d=dest((Math.random()-.5)*.2,.12+Math.min(.12,spd*.012));if(st==='village')nz(t,.09,.6,'bandpass',1800+Math.random()*600,.9,d,.005);else{nz(t,.06,.7,'lowpass',500+Math.random()*250,0,d);nz(t,.03,.3,'bandpass',3200,2,d)}},
      jump:function(){if(!ok())return;var d=dest(0,.25);nz(T(),.1,.4,'lowpass',600,0,d)},
      land:function(){if(!ok())return;var d=dest(0,.5);nz(T(),.13,.7,'lowpass',260,0,d)},
      wave:function(){if(!ok())return;var t=T(),d=dest(0,.35,true);os(t,'triangle',110,104,1.8,.6,d,.35);os(t,'triangle',164.8,156,1.8,.45,d,.35);os(t+.9,'triangle',82,78,1.4,.4,d,.2)},
      ui:function(){sfx.play('ui')}
    };
  })();

  /* ---------- Cartes ---------- */
  function rng(seed){return function(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
  function genMap(style,seed){
    var R=rng(seed||1),g=[],w,h,x,y;
    function fill(c){g=[];for(y=0;y<h;y++){g.push([]);for(x=0;x<w;x++)g[y].push(c)}}
    function rect(x0,y0,x1,y1,c){for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++)if(g[yy]&&g[yy][xx]!==undefined)g[yy][xx]=c}
    if(style==='bunker'){
      w=h=27;fill('#');var rooms=[];
      for(var ry=0;ry<3;ry++)for(var rx=0;rx<3;rx++){var rw=4+Math.floor(R()*3),rh=4+Math.floor(R()*3),ox=1+rx*9+Math.floor(R()*(8-rw)),oy=1+ry*9+Math.floor(R()*(8-rh));rect(ox,oy,ox+rw-1,oy+rh-1,'.');rooms.push({cx:ox+(rw>>1),cy:oy+(rh>>1),x:ox,y:oy,w:rw,h:rh})}
      function cor(a,b){var x0=a.cx,y0=a.cy;while(x0!==b.cx){rect(x0,y0,x0,y0+1,'.');x0+=x0<b.cx?1:-1}while(y0!==b.cy){rect(x0,y0,x0+1,y0,'.');y0+=y0<b.cy?1:-1}}
      for(var i=0;i<9;i++){if(i%3<2)cor(rooms[i],rooms[i+1]);if(i<6)cor(rooms[i],rooms[i+3])}
      cor(rooms[0],rooms[4]);cor(rooms[8],rooms[4]);
      rooms.forEach(function(r){if(R()<.7){var cx=r.x+1+Math.floor(R()*(r.w-2)),cy=r.y+1+Math.floor(R()*(r.h-2));if(cx!==r.cx&&cy!==r.cy)g[cy][cx]='c'}});
    }else if(style==='entrepot'){
      w=h=28;fill('.');rect(0,0,w-1,0,'#');rect(0,h-1,w-1,h-1,'#');rect(0,0,0,h-1,'#');rect(w-1,0,w-1,h-1,'#');
      for(var sy=4;sy<h-3;sy+=5)for(var sx=3;sx<w-3;sx++){if((sx-3)%8<5)g[sy][sx]='c'}
      for(var k=0;k<18;k++){var px=2+Math.floor(R()*(w-4)),py=2+Math.floor(R()*(h-4));if(g[py][px]==='.'&&g[py-1][px]!=='c'&&g[py+1][px]!=='c')g[py][px]=R()<.25?'#':'c'}
    }else{
      w=h=36;fill('.');rect(0,0,w-1,0,'#');rect(0,h-1,w-1,h-1,'#');rect(0,0,0,h-1,'#');rect(w-1,0,w-1,h-1,'#');
      var houses=[];
      for(var t=0;t<60&&houses.length<9;t++){
        var hw=4+Math.floor(R()*3),hh=4+Math.floor(R()*3),hx=2+Math.floor(R()*(w-hw-4)),hy=2+Math.floor(R()*(h-hh-4));
        if(houses.some(function(o){return hx<o.x+o.w+2&&hx+hw+2>o.x&&hy<o.y+o.h+2&&hy+hh+2>o.y}))continue;
        houses.push({x:hx,y:hy,w:hw,h:hh});
        rect(hx,hy,hx+hw-1,hy,'#');rect(hx,hy+hh-1,hx+hw-1,hy+hh-1,'#');rect(hx,hy,hx,hy+hh-1,'#');rect(hx+hw-1,hy,hx+hw-1,hy+hh-1,'#');
        g[hy+hh-1][hx+(hw>>1)]='.';g[hy+(hh>>1)][R()<.5?hx:hx+hw-1]='.';
        if(R()<.6)g[hy+1][hx+1]='c';
      }
      for(var tr=0;tr<45;tr++){var tx=1+Math.floor(R()*(w-2)),ty=1+Math.floor(R()*(h-2));if(g[ty][tx]==='.'&&!houses.some(function(o){return tx>=o.x-1&&tx<=o.x+o.w&&ty>=o.y-1&&ty<=o.y+o.h}))g[ty][tx]='t'}
      for(var cr=0;cr<10;cr++){var qx=2+Math.floor(R()*(w-4)),qy=2+Math.floor(R()*(h-4));if(g[qy][qx]==='.')g[qy][qx]='c'}
    }
    // garde seulement la zone accessible
    var start=null;for(y=1;y<h-1&&!start;y++)for(x=1;x<w-1;x++)if(g[y][x]==='.'){start=[x,y];break}
    var seen={},q=[start];seen[start]=1;
    while(q.length){var c=q.pop();[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var nx=c[0]+d[0],ny=c[1]+d[1];if(g[ny]&&g[ny][nx]==='.'&&!seen[nx+','+ny]){seen[nx+','+ny]=1;q.push([nx,ny])}})}
    var open=[];for(y=0;y<h;y++)for(x=0;x<w;x++)if(g[y][x]==='.'){if(seen[x+','+y])open.push([x,y]);else g[y][x]='#'}
    return {w:w,h:h,g:g,open:open,style:style};
  }
  /* Zombies : grande carte en 3×3 zones séparées par des portes payantes (on commence dans une seule zone) */
  var ZNAMES={bunker:['Sas d\'entrée','Dortoir','Salle radio','Infirmerie','Réserve','Générateur','Labo','Cantine','Poste de garde'],
    entrepot:['Quai de chargement','Allée A','Allée B','Chambre froide','Bureaux','Atelier','Zone de tri','Garage','Mezzanine'],
    village:['Place du village','Verger','Ferme','Cimetière','Église','Moulin','Lavoir','Lisière','École'],
    ville:['Carrefour','Supermarché','Station-service','Commissariat','Hôpital','Parking','Métro','Parc','Chantier'],
    manoir:['Hall d\'entrée','Grand salon','Salle à manger','Cuisine','Bibliothèque','Galerie des portraits','Chambres','Crypte','Garage du manoir'],
    metropole:['Périphérique','Station-service','Supermarché','Carrefour','Parking','Commissariat','Gare','Place centrale','Métro','Hôpital','Chantier','Parc','Quartier chinois','Stade','Port','Pont du fleuve']};
  function genZoneMap(style,seed){if(LOBBY)return lobbyGrid();
    var R=rng(seed||1),N=MAPK==='metropole'?4:3,Z=ZS,w=N*Z+1,h=w,g=[],zg=[],x,y,k,i,CH=null;ZN=N;
    /* cartes des modes : les zones s'enchaînent en serpent (une seule route du début à la fin) */
    if(XMAPS[MAPK]){CH=[];for(var r0=0;r0<N;r0++)for(var c0=0;c0<N;c0++)CH.push(r0*N+(r0%2?N-1-c0:c0))}
    for(y=0;y<h;y++){g.push([]);zg.push([]);for(x=0;x<w;x++){var wall=x%Z===0||y%Z===0;g[y].push(wall?'#':'.');zg[y].push(wall?-1:Math.floor(y/Z)*N+Math.floor(x/Z))}}
    function set(xx,yy,c){if(g[yy]&&g[yy][xx]!==undefined&&zg[yy][xx]>=0)g[yy][xx]=c}
    for(k=0;k<N*N;k++){
      var x0=(k%N)*Z+1,y0=Math.floor(k/N)*Z+1,x1=x0+Z-2,y1=y0+Z-2;
      if(MAPK==='manoir'){
        /* pièce du manoir : une cloison avec une ouverture, des meubles contre les murs, parfois deux piliers */
        var vert=R()<.5,off=3+Math.floor(R()*(Z-7)),gap=1+Math.floor(R()*(Z-5));
        if(R()<.8)for(var t2=0;t2<Z-1;t2++){if(t2===gap||t2===gap+1)continue;if(vert)set(x0+off,y0+t2,'#');else set(x0+t2,y0+off,'#')}
        if(R()<.4){set(x0+2,y0+2,'#');set(x1-2,y1-2,'#')}
        for(var fu=0;fu<6;fu++){var ex=R()<.5,fx=ex?(R()<.5?x0:x1):x0+1+Math.floor(R()*(Z-3)),fy=ex?y0+1+Math.floor(R()*(Z-3)):(R()<.5?y0:y1);if(g[fy][fx]==='.')set(fx,fy,'c')}
      }else if(style==='bunker'){
        for(var p=0;p<3;p++){var px=x0+2+Math.floor(R()*(Z-6)),py=y0+2+Math.floor(R()*(Z-6));set(px,py,'#');set(px+1,py,'#');set(px,py+1,'#');set(px+1,py+1,'#')}
        if(R()<.7){var vx=x0+3+Math.floor(R()*(Z-8)),vy=y0+2+Math.floor(R()*3);for(var t=0;t<5;t++)set(vx,vy+t,'#')}
        for(var c=0;c<4;c++)set(x0+1+Math.floor(R()*(Z-3)),y0+1+Math.floor(R()*(Z-3)),'c');
      }else if(style==='entrepot'){
        var off=Math.floor(R()*3);for(var sy=y0+2;sy<=y1-2;sy+=3){for(var sx=x0+2;sx<=x1-2;sx++)if((sx-x0+off)%6<4)set(sx,sy,'c')}
        if(R()<.5)set(x0+1+Math.floor(R()*(Z-3)),y0+1,'#');
      }else if(style==='ville'){
        /* v63 : Centre-ville. Chaque quartier a un immeuble qu'on peut traverser (deux entrées), des voitures dans la rue et quelques arbres */
        if(R()<.85){var bw2=4+Math.floor(R()*3),bh2=4+Math.floor(R()*2),bx2=x0+2+Math.floor(R()*(Z-bw2-4)),by2=y0+2+Math.floor(R()*(Z-bh2-4)),ix2,iy2;
          for(ix2=bx2;ix2<bx2+bw2;ix2++){set(ix2,by2,'#');set(ix2,by2+bh2-1,'#')}for(iy2=by2;iy2<by2+bh2;iy2++){set(bx2,iy2,'#');set(bx2+bw2-1,iy2,'#')}
          set(bx2+(bw2>>1),by2+bh2-1,'.');set(bx2+(bw2>>1)-1,by2+bh2-1,'.');set(R()<.5?bx2:bx2+bw2-1,by2+(bh2>>1),'.');set(bx2+(bw2>>1),by2,R()<.5?'.':'#');
          if(R()<.7)set(bx2+1,by2+1,'c')}
        for(var cr2=0;cr2<3;cr2++){var qx2=x0+1+Math.floor(R()*(Z-3)),qy2=y0+1+Math.floor(R()*(Z-3));if(g[qy2][qx2]==='.')set(qx2,qy2,'c')}
        for(var tr2=0;tr2<3;tr2++){var tx2=x0+1+Math.floor(R()*(Z-3)),ty2=y0+1+Math.floor(R()*(Z-3));if(g[ty2][tx2]==='.')set(tx2,ty2,'t')}
      }else{
        if(R()<.75){var hw=4+Math.floor(R()*2),hh=4,hx=x0+1+Math.floor(R()*(Z-hw-3)),hy=y0+1+Math.floor(R()*(Z-hh-3));
          for(var ix=hx;ix<hx+hw;ix++){set(ix,hy,'#');set(ix,hy+hh-1,'#')}for(var iy=hy;iy<hy+hh;iy++){set(hx,iy,'#');set(hx+hw-1,iy,'#')}
          set(hx+(hw>>1),hy+hh-1,'.');set(hx,hy+(hh>>1),'.')}
        for(var tr=0;tr<7;tr++){var tx=x0+Math.floor(R()*(Z-1)),ty=y0+Math.floor(R()*(Z-1));if(g[ty][tx]==='.')set(tx,ty,'t')}
        for(var cr=0;cr<2;cr++){var qx=x0+1+Math.floor(R()*(Z-3)),qy=y0+1+Math.floor(R()*(Z-3));if(g[qy][qx]==='.')set(qx,qy,'c')}
      }
    }
    var edges=[];for(k=0;k<N*N;k++){if(k%N<N-1)edges.push([k,k+1]);if(k<N*(N-1))edges.push([k,k+N])}
    if(CH){edges=[];for(i=0;i<CH.length-1;i++)edges.push(CH[i]<CH[i+1]?[CH[i],CH[i+1]]:[CH[i+1],CH[i]])}
    for(i=edges.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),tmp=edges[i];edges[i]=edges[j];edges[j]=tmp}
    var par=[];for(k=0;k<N*N;k++)par[k]=k;
    function root(a){while(par[a]!==a)a=par[a]=par[par[a]];return a}
    var doors=[];
    edges.forEach(function(e){
      var ra=root(e[0]),rb=root(e[1]),tree=ra!==rb;if(tree)par[ra]=rb;else if(R()>.35)return;
      var a=e[0],b=e[1],cells,d,mid=(Z>>1)-1;
      if(b===a+1){var X=(a%N+1)*Z,yb=Math.floor(a/N)*Z+mid+Math.floor(R()*2);cells=[[X,yb],[X,yb+1]];for(d=1;d<=2;d++){g[yb][X-d]=g[yb+1][X-d]='.';g[yb][X+d]=g[yb+1][X+d]='.'}}
      else{var Y=(Math.floor(a/N)+1)*Z,xb=(a%N)*Z+mid+Math.floor(R()*2);cells=[[xb,Y],[xb+1,Y]];for(d=1;d<=2;d++){g[Y-d][xb]=g[Y-d][xb+1]='.';g[Y+d][xb]=g[Y+d][xb+1]='.'}}
      cells.forEach(function(cc){g[cc[1]][cc[0]]='D'});
      doors.push({a:a,b:b,cells:cells,open:false,alongX:b!==a+1});
    });
    var start=CH?CH[0]:Math.floor(R()*N*N),depth={},qq=[start];depth[start]=0;
    while(qq.length){var zz=qq.shift();doors.forEach(function(d){var o=d.a===zz?d.b:d.b===zz?d.a:-1;if(o>=0&&depth[o]===undefined){depth[o]=depth[zz]+1;qq.push(o)}})}
    doors.forEach(function(d,n){d.id=n;var dd=Math.max(depth[d.a]||0,depth[d.b]||0);d.cost=dd<=1?1500:dd===2?2500:3750});
    // tout ce qui n'est pas atteignable (portes ouvertes) devient du mur
    var seen=new Uint8Array(w*h),st=null;for(y=0;y<h&&!st;y++)for(x=0;x<w;x++)if(zg[y][x]===start&&g[y][x]==='.'){st=[x,y];break}
    var q=[st];seen[st[0]+st[1]*w]=1;
    while(q.length){var cc=q.pop();[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){var nx=cc[0]+o[0],ny=cc[1]+o[1];if(nx<0||ny<0||nx>=w||ny>=h)return;var ch=g[ny][nx];if((ch==='.'||ch==='D')&&!seen[nx+ny*w]){seen[nx+ny*w]=1;q.push([nx,ny])}})}
    for(y=0;y<h;y++)for(x=0;x<w;x++)if(g[y][x]==='.'&&!seen[x+y*w])g[y][x]='#';
    // stands d'armes : un dans la zone de départ, un (plus fourni) dans la zone la plus lointaine
    /* v113 : l'armurerie est toujours adossée à un mur (râtelier contre le mur, comptoir vers la salle) : on ne voit plus son dos noir */
    function standWall(z){var x0=(z%N)*Z+1,y0=Math.floor(z/N)*Z+1,c=[];
      for(var yy=y0;yy<y0+Z-1;yy++)for(var xx=x0;xx<x0+Z-1;xx++){if(g[yy][xx]!=='.')continue;
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){if(g[yy+d[1]][xx+d[0]]!=='#')return;var fx=xx-d[0],fy=yy-d[1],ok=true;
          /* devant et sur les côtés : libre */
          [[fx,fy],[xx+d[1],yy+d[0]],[xx-d[1],yy-d[0]],[fx+d[1],fy+d[0]],[fx-d[1],fy-d[0]]].forEach(function(q){var v=g[q[1]]&&g[q[1]][q[0]];if(v!=='.')ok=false});
          if(ok&&doors.some(function(dd){return dd.cells.some(function(cc){return Math.abs(cc[0]-xx)+Math.abs(cc[1]-yy)<4})}))ok=false;
          if(ok)c.push([xx,yy,d[0],d[1]])})}
      if(!c.length)return null;var p=c[Math.floor(R()*c.length)];g[p[1]][p[0]]='S';return p}
    function standIn(z){var sw=standWall(z);if(sw)return sw;for(var t=0;t<300;t++){var sx=(z%N)*Z+3+Math.floor(R()*(Z-6)),sy=Math.floor(z/N)*Z+3+Math.floor(R()*(Z-6)),ok=true;
      if(g[sy][sx]!=='.')continue;
      for(var oy=-1;oy<=1&&ok;oy++)for(var ox=-1;ox<=1;ox++){var q2=g[sy+oy][sx+ox];if(q2==='#'||q2==='D'||q2==='S')ok=false}
      if(ok&&doors.some(function(d){return d.cells.some(function(c){return Math.abs(c[0]-sx)+Math.abs(c[1]-sy)<4})}))ok=false;
      if(ok){for(var cy=-1;cy<=1;cy++)for(var cx2=-1;cx2<=1;cx2++)g[sy+cy][sx+cx2]='.';g[sy][sx]='S';return [sx,sy]}}
      /* v111 : la carte est plus petite, le tirage au hasard échouait parfois (zone de départ sans armurerie). On parcourt toute la zone, puis on force une place près du centre. */
      var x0=(z%N)*Z,y0=Math.floor(z/N)*Z,best=null,bd=1e9,cxm=x0+Z/2,cym=y0+Z/2;
      for(var yy=y0+2;yy<y0+Z-2;yy++)for(var xx=x0+2;xx<x0+Z-2;xx++){if(g[yy][xx]!=='.')continue;var bad=false;for(var o2=-1;o2<=1&&!bad;o2++)for(var o3=-1;o3<=1;o3++){var q3=g[yy+o2][xx+o3];if(q3==='#'||q3==='D'||q3==='S')bad=true}
        if(bad||doors.some(function(d){return d.cells.some(function(c){return Math.abs(c[0]-xx)+Math.abs(c[1]-yy)<3})}))continue;var dd=Math.abs(xx-cxm)+Math.abs(yy-cym);if(dd<bd){bd=dd;best=[xx,yy]}}
      if(!best){var fx=Math.round(cxm),fy=Math.round(cym);for(var r2=0;r2<4&&!best;r2++)for(var oy2=-r2;oy2<=r2&&!best;oy2++)for(var ox2=-r2;ox2<=r2;ox2++){var tx2=fx+ox2,ty2=fy+oy2;if(tx2>x0+1&&tx2<x0+Z-2&&ty2>y0+1&&ty2<y0+Z-2&&g[ty2][tx2]!=='D'&&g[ty2][tx2]!=='S'&&!doors.some(function(d){return d.cells.some(function(c){return Math.abs(c[0]-tx2)+Math.abs(c[1]-ty2)<2})})){best=[tx2,ty2];break}}}
      if(best){for(var cy3=-1;cy3<=1;cy3++)for(var cx3=-1;cx3<=1;cx3++)if(g[best[1]+cy3][best[0]+cx3]!=='D')g[best[1]+cy3][best[0]+cx3]='.';g[best[1]][best[0]]='S';return best}
      return null}
    var far=start;Object.keys(depth).forEach(function(z){if(depth[z]>depth[far])far=+z});
    /* 4 armureries : la simple au départ, deux « avancées » dans des zones du milieu, la « lourde » au plus loin */
    var stands=[],s1=standIn(start),s2=far!==start?standIn(far):null;
    if(s1)stands.push({cx:s1[0],cy:s1[1],zone:start,tier:0,wx:s1[2]||0,wz:s1[3]||0});if(s2)stands.push({cx:s2[0],cy:s2[1],zone:far,tier:2,wx:s2[2]||0,wz:s2[3]||0});
    var mids=[];for(k=0;k<N*N;k++)if(k!==start&&k!==far)mids.push(k);for(i=mids.length-1;i>0;i--){var j3=Math.floor(R()*(i+1)),t3=mids[i];mids[i]=mids[j3];mids[j3]=t3}
    mids.slice(0,2).forEach(function(z){var sm=standIn(z);if(sm)stands.push({cx:sm[0],cy:sm[1],zone:z,tier:1,wx:sm[2]||0,wz:sm[3]||0})});
    /* v29 : stations de boissons, une par sorte, dans des zones différentes */
    var perks=[],pzs=[];for(k=0;k<N*N;k++)pzs.push(k);for(i=pzs.length-1;i>0;i--){var j4=Math.floor(R()*(i+1)),t4=pzs[i];pzs[i]=pzs[j4];pzs[j4]=t4}
    /* v32 : plus de distributeurs, les boissons apparaissent toutes seules sur la carte (voir spawnPerk) */
    var NS=ZNAMES[MAPK]||ZNAMES[style],names=NS.slice(0,N*N);for(i=names.length-1;i>0;i--){var j2=Math.floor(R()*(i+1)),t2=names[i];names[i]=names[j2];names[j2]=t2}
    var first=names.indexOf(NS[0]);names[first]=names[start];names[start]=NS[0];
    if(CH)CH.forEach(function(z,ix){names[z]=NS[ix]});
    var open=[];for(y=0;y<h;y++)for(x=0;x<w;x++)if(g[y][x]==='.')open.push([x,y]);
    return {w:w,h:h,g:g,open:open,style:style,zg:zg,doors:doors,start:start,stands:stands,names:names,perks:perks};
  }
  var ZG=null,DOORS=[],STANDS=[],UNL={},ZNAME=[],ALLOPEN=[];
  function zoneOf(x,z){var r=ZG&&ZG[Math.floor(z/S)];return r?r[Math.floor(x/S)]:-1}
  function refreshOpen(){if(!ZG){OPEN=ALLOPEN;return}OPEN=ALLOPEN.filter(function(c){return UNL[ZG[c[1]][c[0]]]})}
  function cellAt(x,z){var r=G[Math.floor(z/S)];return r?(r[Math.floor(x/S)]||'#'):'#'}
  /* collisions fines : les objets (caisses, arbres, tombes, barils…) bloquent à leur vraie taille, pas toute la case */
  var COL={},COLCELL={};
  function colKey(x,z){return Math.floor(x/S)+Math.floor(z/S)*1000}
  function addCol(x0,z0,x1,z1,soft){for(var cz=Math.floor(z0/S);cz<=Math.floor(z1/S);cz++)for(var cx=Math.floor(x0/S);cx<=Math.floor(x1/S);cx++){var k=cx+cz*1000;(COL[k]=COL[k]||[]).push([x0,z0,x1,z1])}if(soft)COLCELL[colKey((x0+x1)/2,(z0+z1)/2)]=1}
  function colHit(x,z){var l=COL[colKey(x,z)];if(!l)return false;for(var i=0;i<l.length;i++){var b=l[i];if(x>b[0]&&x<b[2]&&z>b[1]&&z<b[3])return true}return false}
  function solid(x,z){var c=cellAt(x,z);if(c==='.')return colHit(x,z);if((c==='c'||c==='t'||c==='S')&&COLCELL[colKey(x,z)])return colHit(x,z);return true}
  function freeAt(x,z,r){return !(solid(x-r,z-r)||solid(x+r,z-r)||solid(x-r,z+r)||solid(x+r,z+r)||solid(x,z)||solid(x-r,z)||solid(x+r,z)||solid(x,z-r)||solid(x,z+r))}
  /* si une entité se retrouve coincée dans un objet (apparition, recul), elle peut en sortir, mais jamais entrer dans un mur */
  function moveEnt(e,dx,dz,r){var stuck=!freeAt(e.x,e.z,r);function ok(x,z){return freeAt(x,z,r)||(stuck&&cellAt(x,z)!=='#'&&cellAt(x,z)!=='D'&&!solid(x,z))}if(ok(e.x+dx,e.z))e.x+=dx;if(ok(e.x,e.z+dz))e.z+=dz}
  function los(ax,az,bx,bz){var d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.5);for(var i=1;i<n;i++){var t=i/n,c=cellAt(ax+(bx-ax)*t,az+(bz-az)*t);if(c==='#'||c==='t'||c==='D')return false}return true}
  function cellC(c){return {x:(c[0]+.5)*S,z:(c[1]+.5)*S}}
  /* champ de distances (BFS) vers une case, pour que zombies et bots trouvent leur chemin */
  var fields={};
  function field(x,z){
    var cx=Math.floor(x/S),cz=Math.floor(z/S),k=cx+','+cz,f=fields[k],now=performance.now();
    if(f&&now-f.t<600)return f.d;
    var d=new Int16Array(W*H).fill(-1),q=[cx+cz*W],h=0;if(G[cz]&&G[cz][cx]==='.')d[q[0]]=0;else return d;
    while(h<q.length){var i=q[h++],ix=i%W,iz=(i/W)|0,v=d[i]+1;
      if(ix>0&&G[iz][ix-1]==='.'&&d[i-1]<0){d[i-1]=v;q.push(i-1)}
      if(ix<W-1&&G[iz][ix+1]==='.'&&d[i+1]<0){d[i+1]=v;q.push(i+1)}
      if(iz>0&&G[iz-1][ix]==='.'&&d[i-W]<0){d[i-W]=v;q.push(i-W)}
      if(iz<H-1&&G[iz+1][ix]==='.'&&d[i+W]<0){d[i+W]=v;q.push(i+W)}}
    fields[k]={t:now,d:d};var ks=Object.keys(fields);if(ks.length>40)delete fields[ks[0]];
    return d;
  }
  function pathDir(e,tx,tz){
    if(los(e.x,e.z,tx,tz)&&Math.hypot(tx-e.x,tz-e.z)<S*3)return Math.atan2(tx-e.x,tz-e.z);
    var d=field(tx,tz),cx=Math.floor(e.x/S),cz=Math.floor(e.z/S),best=null,bv=d[cx+cz*W];if(bv<0)bv=1e4;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){var nx=cx+o[0],nz=cz+o[1];if(nx<0||nz<0||nx>=W||nz>=H)return;var v=d[nx+nz*W];if(v>=0&&v<bv){bv=v;best=[nx,nz]}});
    if(!best)return Math.atan2(tx-e.x,tz-e.z);
    return Math.atan2((best[0]+.5)*S-e.x,(best[1]+.5)*S-e.z);
  }

  /* ---------- Zone Morte à plusieurs (coop dans un salon) ----------
     L'hôte fait tourner les zombies, les vagues et les objets ; chacun gère son perso, ses armes et ses pièces.
     À 0 PV on tombe : un pote a 30 s pour te relever (E à côté de toi). Sinon tu regardes les autres et tu reviens à la vague suivante. */
  /* v64 : un pote dont on ne reçoit plus rien depuis 5 s (onglet caché, connexion coupée) ne compte plus comme « debout » */
  function fresh5(r){return r&&r.seen&&performance.now()-r.seen<5000}
  function zTarget(e){var best=null,bd=1e9;if(P&&!dead&&!P.down){bd=Math.hypot(P.x-e.x,P.z-e.z);best={x:P.x,z:P.z,me:1}}
    if(coop)Object.keys(remotes).forEach(function(k){var r=remotes[k];if(r.al!==1||r.x==null||!fresh5(r))return;var d=Math.hypot(r.x-e.x,r.z-e.z);if(d<bd){bd=d;best={x:r.x,z:r.z,id:k}}});
    return best||{x:P?P.x:0,z:P?P.z:0,none:1}}
  function avOf(id){var pl=net.players.filter(function(q){return q.id===id})[0];return pl&&pl.av||null}
  /* v105 : barre de vie au-dessus de la tête des coéquipiers */
  function hpSprite(r){var c=document.createElement('canvas');c.width=128;c.height=20;var t=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,sizeAttenuation:false}));s.scale.set(.34,.053,1);s.position.y=2.4;s.center.set(.5,1.1);s.renderOrder=5;s.raycast=function(){};r.hpS={c:c,t:t,s:s,k:-1};hpDraw(r);return s}
  function hpDraw(r){var H=r.hpS;if(!H)return;var mh=r.mh||100,f=Math.max(0,Math.min(1,(r.hp==null?mh:r.hp)/mh)),k=Math.round(f*40)+(r.al===2?100:0);if(k===H.k)return;H.k=k;var g=H.c.getContext('2d');g.clearRect(0,0,128,20);g.fillStyle='#141210';g.fillRect(0,0,128,20);g.fillStyle='rgba(241,236,226,.18)';g.fillRect(3,4,122,12);g.fillStyle=r.al===2?'#e2361b':f>.5?'#6fdc4a':f>.25?'#f3c623':'#e2361b';g.fillRect(3,4,122*f,12);if(r.al===2){g.fillStyle='#fff';g.font='700 13px IBM Plex Mono, monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('À TERRE',64,10)}H.t.needsUpdate=true}
  function tagSprite(t){/* v114 : étiquette compacte à taille fixe à l'écran (avant : énorme de près et cachait la vue) */var c=document.createElement('canvas');c.width=256;c.height=48;var g=c.getContext('2d');g.font='700 24px IBM Plex Mono, monospace';var w=Math.min(250,g.measureText(t).width+28),x0=(256-w)/2;g.fillStyle='rgba(20,18,16,.86)';g.fillRect(x0,6,w,36);g.fillStyle='#e2361b';g.fillRect(x0,6,5,36);g.fillStyle='#f1ece2';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128+3,25);var tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;var s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true,sizeAttenuation:false}));s.scale.set(.66,.124,1);s.position.y=2.4;s.center.set(.5,.05);s.renderOrder=5;s.raycast=function(){};s.userData.tag=1;return s}
  /* v25 : changer le nom affiché (ex. « absent ») sans reconstruire tout le perso (ça faisait saccader) */
  function retag(r){var old=null;r.m.children.forEach(function(c){if(c.userData&&c.userData.tag)old=c});if(old){r.m.remove(old);if(old.material.map)old.material.map.dispose();old.material.dispose()}r.m.add(tagSprite(r.n||'?'));r.tagN=r.n}
  function coopModel(r){if(r.m)scene.remove(r.m);var av=avOf(r.id),m=null;
    if(PP.perso&&PP.perso.build)try{m=PP.perso.build(av)}catch(e){m=null}
    if(!m)m=human(CH_SKINS[r.sk||0].c,0xe0b48f,{gun:true,helmet:true});
    r.gunShown=null;
    m.add(tagSprite(r.n||'?'));m.add(hpSprite(r));r.m=m;r.tagN=r.n;m.userData.ent=r;r.kind='p';scene.add(m);r.skShown=r.sk}
  /* tomber, se faire relever */
  /* pose des autres joueurs : arme dans la main, visée, accroupi, glissade, course */
  function coopPose(r,dt,mv,pt){var p=r.m.userData.parts;if(!p||!p.knees)return;
    if(r.gunShown!==(r.w||'pistol')){if(r.gunM&&r.gunM.parent)r.gunM.parent.remove(r.gunM);var gm=buildGun(r.w||'pistol',0x2a2724);gm.rotation.x=-Math.PI/2;gm.position.set(0,-.32,-.03);gm.scale.setScalar(1);gm.traverse(function(o){o.raycast=function(){}});p.elbows[1].add(gm);r.gunM=gm;r.gunShown=r.w||'pistol'}
    var k=Math.min(1,dt*14),cr=r.sl?0:(r.cr||0),aim=!!r.am;r.pz=r.pz||{};var Z=r.pz;function to(n,v){Z[n]=(Z[n]==null?v:Z[n]+(v-Z[n])*k);return Z[n]}
    /* bras : visée = arme à hauteur des yeux, sinon arme tenue devant, canon un peu vers le bas */
    var up=aim?Math.PI/2+pt*.9:1.05+pt*.4;
    p.arms[1].rotation.x=to('a1',up);p.arms[1].rotation.z=to('a1z',aim?.12:.05);p.elbows[1].rotation.x=to('e1',aim?0:.35);
    p.arms[0].rotation.x=to('a0',up-.05);p.arms[0].rotation.z=to('a0z',aim?.55:.45);p.elbows[0].rotation.x=to('e0',aim?.35:.6);
    /* jambes : glissade, accroupi, course */
    var th,kn,ry,lean;
    if(r.sl){th=1.25;kn=-.25;ry=-.5;lean=.55}
    else{th=cr*1.05;kn=-cr*1.9;ry=-cr*.38;lean=-cr*.15}
    if(mv&&!r.sl){var s=Math.sin(r.anim||0);p.legs[0].rotation.x=th+s*.55*(1-cr*.5);p.legs[1].rotation.x=th-s*.55*(1-cr*.5);p.knees[0].rotation.x=kn-Math.max(0,-s)*.8;p.knees[1].rotation.x=kn-Math.max(0,s)*.8;ry+=Math.abs(Math.cos(r.anim||0))*.03}
    else{p.legs[0].rotation.x=to('l0',th);p.legs[1].rotation.x=to('l1',th);p.knees[0].rotation.x=to('k0',kn);p.knees[1].rotation.x=to('k1',kn)}
    p.root.position.y=to('ry',ry);p.root.rotation.x=to('lean',lean);
    if(r.fireT>0&&r.gunM)r.gunM.position.z=.05;else if(r.gunM)r.gunM.position.z=-.02;
    p.elbows[0].rotation.z=p.elbows[1].rotation.z=0;if(p.torso)p.torso.rotation.y=0;
  }
  function goDown(by){if(P.down||dead)return;P.down=true;P.downS=performance.now();P.downT=30;P.dcs=0;P.hp=0;aiming=false;mouseDown=false;P.rel=0;sfx.play('lose');addFeed((net.me.name||'Toi')+' est à terre');setPrompt('');sendAcc=0;sendState(1)}
  function stepDown(dt){P.downT-=dt;var s=Math.ceil(P.downT);if(s!==P.dcs){P.dcs=s;center('À TERRE · '+s+' S · UN POTE PEUT TE RELEVER (E)')}
    P.vx=P.vz=0;if(P.downT<=0){P.down=false;dead=true;P.spect=true;center('TU REGARDES TES POTES · TU REVIENS À LA PROCHAINE VAGUE');setTimeout(function(){if(dead&&P.spect)center('')},3500);sendAcc=0;sendState(1)}}
  function reviveStep(){
    if(dead||P.down)return false;var tgt=null,td=2.4;
    Object.keys(remotes).forEach(function(k){var r=remotes[k];if(r.al!==2)return;var d=Math.hypot(r.x-P.x,r.z-P.z);if(d<td){td=d;tgt=k}});
    if(!tgt){revId=null;revT=0;return false}
    var r=remotes[tgt];if(keys.E){keys.E=false;if(revId!==tgt){revId=tgt;revT=0}}
    if(revId===tgt){revT+=stepDt;/* v64 : en secondes réelles, pareil sur tous les PC */var pc=Math.min(100,Math.round(revT/2.5*100));setPrompt('<span>Tu relèves <b>'+esc(r.n||'?')+'</b>…</span><em>'+pc+' %</em>');
      if(revT>=2.5){net.to(tgt,{t:'zc-revive',by:net.me.name||'?'});addPts(100);addFeed('Tu as relevé '+(r.n||'?'));sfx.play('win');revId=null;revT=0}}
    else setPrompt('<kbd>E</kbd><span>Relever <b>'+esc(r.n||'?')+'</b></span>');
    return true;
  }
  function respawn(){var mate=null;Object.keys(remotes).forEach(function(k){var r=remotes[k];if(!mate&&r.al===1)mate=r});
    dead=false;P.spect=false;P.down=false;P.hp=maxHp();deathFxOff();var s=mate?{x:mate.x+(Math.random()-.5),z:mate.z+(Math.random()-.5)}:spawnFar(0);if(!solid(s.x,s.z)){P.x=s.x;P.z=s.z}
    var pa=P.guns.pistol;if(pa)pa.mag=12;center('DE RETOUR !');setTimeout(function(){if(UI.centerFr==='DE RETOUR !')center('')},1500);sfx.play('go');sendAcc=0;sendState(1);hud()}
  /* chaque image : nouvelle vague = les spectateurs reviennent ; l'hôte vérifie si toute l'équipe est tombée */
  var overAcc=0;
  function coopTick(dt){
    if(wave>lastWaveSeen){var was=lastWaveSeen;lastWaveSeen=wave;if(was>0&&dead&&P.spect)respawn()}
    if(!auth||overSent)return;overAcc-=dt;if(overAcc>0)return;overAcc=.5;
    var up=!dead&&!P.down;Object.keys(remotes).forEach(function(k){if(remotes[k].al===1&&fresh5(remotes[k]))up=true});
    if(!up&&wave>0){overSent=true;var msg={t:'zc-over',w:wave};net.broadcast(msg);coopEnd(msg)}
  }
  function coopEnd(m){if(!running)return;var best=PP.store('fps-zombie'),better=kills>best,_wk=PP.score&&PP.score('fps-zombie',kills),gain=Math.floor(P.earned/50);if(gain)coins(coins()+gain);if(better){PP.store('fps-zombie',kills);PP.refreshHi()}setPrompt('');
    showEnd('Toute l\'équipe est tombée','Vague '+m.w+'. Tu as eu '+kills+' zombie'+(kills>1?'s':'')+'. +'+gain+' pièces pour les skins.'+(better?' Nouveau record !':' Record : '+best+'.')+(net.isHost?' Clique sur Rejouer pour relancer tout le salon.':' Le chef peut relancer une partie.'));
    if(!net.isHost)$('fps-start').hidden=true}
  /* l'hôte envoie la partie : au départ, et à chaque joueur qui arrive en cours de route */
  function coopStart(to){if(!coop||!auth||!P)return;if(LOBBY){if(to)net.to(to,{t:'zc-lobby'});else net.broadcast({t:'zc-lobby'});return}
    var msg={t:'zc-start',zm:ZMODE,map:mapId,seed:gameSeed,diff:diff,w:wave,doors:DOORS.map(function(d,i){return d.open?i:-1}).filter(function(i){return i>=0}),items:items.map(function(it){return [it.id,it.type,+it.x.toFixed(2),+it.z.toFixed(2)]}),cd:cdT>0?+cdT.toFixed(1):0,rr:cdRoll&&cdT>3.2?1:0,st:STANDS.map(function(s){return s.tier||0}),ch:SECRET&&SECRET.open?1:0,dp:defsMsg(),pk:PERKS.map(perkMsg),hx:+P.x.toFixed(1),hz:+P.z.toFixed(1)};
    if(to)net.to(to,msg);else net.broadcast(msg)}
  function coopJoin(m){
    if(!init())return;resetIntro();introBusy=false;mode='zombie';coop=true;online=true;auth=false;overSent=false;lobbyClear();LOBBY=false;ZMODE=ZMODES[m.zm]?m.zm:'waves';runSaved=false;mapId=m.map;if(DIFF[m.diff])diff=m.diff;
    Object.keys(remotes).forEach(function(k){if(remotes[k].m&&scene)scene.remove(remotes[k].m);remotes[k].m=null});
    reset(m.seed);modeInit();items.slice().forEach(function(it){removeItem(it.id)});m.items.forEach(function(a){addItem(a[1],a[2],a[3],a[0])});
    m.doors.forEach(function(i){openDoor(DOORS[i],true)});/* v64 : niveau des armureries et défenses déjà posées */(m.st||[]).forEach(function(t,i){if(t>0&&STANDS[i])setStandTier(STANDS[i],t)});if(m.ch)openChest(false,'Un pote');(m.dp||[]).forEach(function(a){try{netDeploy(a)}catch(e){}});(m.pk||[]).forEach(function(a){try{perkFromMsg(a)}catch(e){}});wave=m.w;lastWaveSeen=wave;waveLeft=0;P.pts=D().pts;
    var a=Math.random()*6.28;if(!solid(m.hx+Math.cos(a)*1.5,m.hz+Math.sin(a)*1.5)){P.x=m.hx+Math.cos(a)*1.5;P.z=m.hz+Math.sin(a)*1.5}
    $('fps-ov').hidden=true;UI.chat.hidden=false;UI.log.innerHTML='';sys('Appuie sur Entrée pour écrire à ton équipe');running=true;paused=false;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);lock();mobFull(true);
    cdT=m.cd||0;cdRoll=m.rr?1:0;cdShown=-1;center(m.cd?'':'TU REJOINS LA PARTIE');setTimeout(function(){if(UI.centerFr==='TU REJOINS LA PARTIE')center('')},1800);sfx.play('go');hud();
    addFeed('Vague '+(wave||1)+' · '+mapName(mapId));
  }
  /* zombies chez les invités : on suit ce que dit l'hôte */
  function applyZ(m){if(LOBBY)return;if(m.md)modeApply(m.md);
    var seen={},now=performance.now();
    m.z.forEach(function(s){seen[s[0]]=1;var e=null;for(var i=0;i<ents.length;i++)if(ents[i].kind==='z'&&ents[i].id===s[0]){e=ents[i];break}
      if(!e){var ty=s[1],vk=0;if(!ZT[ty])return;if(ZT[ty].base){vk=ty;ty=ZT[ty].base}var zb=!!ZT[ty].boss,mm=zombieModel(vk||ty,s[0]);mm.position.set(s[2],zb?0:-1.9,s[3]);fitCeil(mm);scene.add(mm);e={kind:'z',id:s[0],type:ty,vk:vk||undefined,tr:vk?ZT[vk].tr:undefined,x:s[2],z:s[3],y:0,yaw:s[4],hp:1,max:1,m:mm,r:zb?ZT[ty].r:(ZR[ty]||.55)*Math.max(1,mm.userData.szv||1),alive:true,hit:0,rise:zb?1:(s[7]<1?s[7]:0),cd:0};mm.userData.ent=e;ents.push(e);if(s[7]<1)dust(s[2],s[3])}
      e.tx=s[2];e.tz=s[3];e.tyaw=s[4];e.mvN=!!s[5];if(s[8]!=null)e.hpF=s[8];if(s[9]&&!e.boss){e.boss=s[9];if(!ZT[e.type].boss)e.m.scale.multiplyScalar(1.25)}
      var na=s[10]||0;if(na!==(e.actN||0)){e.actN=na;if(na){setAct(e,na,ACTD[na]||1)}}e.untarget=na==='under';e.ty=s[11]||0;e.sh=s[12]||0;if(s[6]&&!(e.atkN)){e.atk=.45;A.swipe(e)}e.atkN=!!s[6];e.seenT=now});
    ents.forEach(function(e){if(e.kind==='z'&&e.alive&&!seen[e.id]){if(e.lastMine&&now-e.lastMine<1500)bstKill(e.vk||e.type);if(hasTr(e,'bomb'))explode(e.x,1,e.z,3.6,0,'',false,false);e.alive=false;e.dieT=4.5;startDeath(e);A.zdie(e);if(e.type==='exploder'){var ex=e.x,ez=e.z;explode(ex,1,ez,4.2,0,'',false,false)}}});
    if(m.w!==wave){var nw=m.w;wave=nw;if(nw>0){A.wave();PP.toast('Vague '+nw,'warn')}hud()}
    waveLeft=m.wl;if(!m.z.length&&!m.wl&&m.wt>0&&wave){var tt=Math.ceil(m.wt);if(tt!==P.wcd){P.wcd=tt;center('VAGUE '+(wave+1)+' DANS '+tt)}}else if(P.wcd){P.wcd=0;if(/^VAGUE/.test(UI.centerFr))center('')}
  }
  function stepZGuest(dt){
    ents.forEach(function(e){if(e.kind!=='z'||!e.alive||!e.m)return;
      if(e.rise<1){e.x=e.tx;e.z=e.tz;e.yaw=e.tyaw||e.yaw;e.m.position.x=e.x;e.m.position.z=e.z;e.m.rotation.y=e.yaw+Math.PI;zAnim(e,dt,false);return}
      var k=Math.min(1,dt*13);e.x+=(e.tx-e.x)*k;e.z+=(e.tz-e.z)*k;e.yaw=angLerp(e.yaw,e.tyaw||e.yaw,k);e.y=(e.y||0)+((e.ty||0)-(e.y||0))*k;e.shield=e.sh;
      e.m.position.set(e.x,e.y,e.z);e.m.rotation.y=e.yaw+Math.PI;zAnim(e,dt,e.mvN);
      var hot=e.hit>0?0x661111:0;if(e.hot!==hot){e.hot=hot;hitFlash(e.m,hot)}
      e.groanT=(e.groanT===undefined?1+Math.random()*4:e.groanT)-dt;if(e.groanT<=0){e.groanT=3+Math.random()*6;var d=Math.hypot(P.x-e.x,P.z-e.z);if(d<34)A.groan(e,d)}});
  }
  net.on(function(m,from){
    if(PP.cur()!=='fps')return;
    if(m.t==='zc-perk'&&coop&&!auth){try{perkFromMsg(m.p)}catch(e){}return}
    if(m.t==='zc-lobby'&&!net.isHost&&net.inRoom()){if(!(LOBBY&&running))enterLobby(true);return}
    if(m.t==='zc-start'&&!net.isHost&&net.inRoom()){if(coop&&running&&!dead&&m.seed===gameSeed)return;try{coopJoin(m)}catch(e){console.error('zc-start',e)}return}
    if(!coop)return;
    if(m.t==='zc-win'&&!auth){modeWin();return}
    if(m.t==='zc-obj'&&auth){if(MST&&MST.k==='story'&&m.i===MST.i){if(m.p!=null&&MST.o==='car')carPick(m.p);else if(MST.o!=='clear'&&MST.o!=='boss')objDone()}return}
    if(m.t==='rel'&&m.d){var d=m.d;
      if(d.g==='zstand'){var ss=STANDS[d.i];if(ss&&(ss.tier||0)<d.t){setStandTier(ss,d.t);addFeed((d.n||'Un pote')+' a amélioré une armurerie');if(shopOpen&&shopStand===ss)shopRefresh()}}
      if(d.g==='zchest'){openChest(false,d.n);return}
      if(d.g==='zbar'&&running){DEPS.forEach(function(q){if(q.id&&q.id===d.id&&q.k==='barrier'){q.hp=Math.min(q.hp,+d.hp||0);if(q.hp<=0)q.t=0}});return}
      if(d.g==='zdep'&&running){netDeploy([d.k,d.x,d.z,d.y,null,d.o||m.from||from||'',null,d.id||'',d.n||''],d.n);addFeed((d.n||'Un pote')+' a posé : '+(DEFN[d.k]||'une défense'))}
      if(d.g==='zpw'&&PWD[d.k]){pwOn(d.k,d.n||'Un pote');return}
      if(d.g==='zdoor'){var dr=DOORS[d.i];if(dr&&!dr.open){openDoor(dr,true);addFeed((d.n||'Un pote')+' a ouvert une porte')}}
      return}
    if(net.isHost){
      if(m.t==='zc-drop'&&running&&GUNS[m.ty]){addItem(m.ty,+m.x,+m.z);return}
      if(m.t==='zc-hello'){if(running&&P)coopStart(from);return}
      if(m.t==='zc-hit'){var e=null;for(var i=0;i<ents.length;i++)if(ents[i].kind==='z'&&ents[i].id===m.id){e=ents[i];break}
        if(e&&e.alive){var pl=net.players.filter(function(q){return q.id===from})[0];var rr=remotes[from];damageEnt(e,m.d,pl?pl.name:'?',false,!!m.h,m.x!=null?{x:+m.x,z:+m.z}:rr&&rr.x!=null?{x:rr.x,z:rr.z}:null);if(!e.alive)net.to(from,{t:'zc-kill',h:m.h,ty:e.vk||e.type})}return}
    }else{
      if(m.t==='zc-s'&&running){applyZ(m);return}
      if(m.t==='zc-fx'&&running){try{fxRun(m.k,m.o)}catch(er){console.error('zc-fx',er)}return}
      if(m.t==='zc-item'&&running){addItem(m.ty,m.x,m.z,m.i);return}
      if(m.t==='zc-kill'){kills++;A.kill(!!m.h);lastKill=performance.now();if(m.h)addFeed('Tir dans la tête !');addPts(ZT[m.ty]&&ZT[m.ty].boss?2000:(ZPTS[m.ty]||50)+(m.h?40:0));hud();return}
      if(m.t==='zc-over'){coopEnd(m);return}
    }
    if(m.t==='zc-give'&&running){gotItem(m);return}
    if(m.t==='zc-dmg'&&running&&!dead){hurt(m.d,m.by,m.x,m.z);if(m.fe)zHitFx(m.fe,m.by);return}
    if(m.t==='zc-revive'&&P&&P.down){P.down=false;P.hp=40;P.dcs=0;center('RELEVÉ PAR '+String(m.by||'').toUpperCase());setTimeout(function(){if(/^RELEVÉ/.test(UI.centerFr))center('')},1500);sfx.play('win');sendAcc=0;sendState(1);hud();return}
  });
  /* ---------- Rendu ---------- */
  var BL=[],BLi=0,BOOMG=null,SPKG=null,R3=null,scene,cam,vscene,vcam,world,ray=new THREE.Raycaster(),solidMeshes=[],targets=[],viewGun=null,muzzle,muzzleL;
  function tex(w,h,fn,rep){var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep)t.repeat.set(rep[0],rep[1]);return t}
  function noise(g,w,h,base,amt,n){g.fillStyle=base;g.fillRect(0,0,w,h);for(var i=0;i<n;i++){var v=Math.random()*amt|0;g.fillStyle='rgba('+(Math.random()<.5?'0,0,0':'255,255,255')+','+(v/255)+')';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3)}}
  var TX={};
  function textures(){
    if(TX.ok)return;TX.ok=1;
    /* textures v2 (512 px) : panneaux de béton avec joints, boulons, coulures et bande de danger ; dalles de sol avec joints et fissures ;
       tôle ondulée ; béton ciré avec joints de dilatation ; briques ombrées ; herbe variée avec terre ; plafond en dalles */
    function grime(g,w,h,n,a){for(var i=0;i<n;i++){var x=Math.random()*w,y=Math.random()*h,r=8+Math.random()*40,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(20,16,12,'+(a*Math.random())+')');gr.addColorStop(1,'rgba(20,16,12,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}}
    function drips(g,w,h,n,y0){for(var i=0;i<n;i++){var x=Math.random()*w,l=20+Math.random()*120,gr=g.createLinearGradient(0,y0,0,y0+l);gr.addColorStop(0,'rgba(30,24,18,.35)');gr.addColorStop(1,'rgba(30,24,18,0)');g.fillStyle=gr;g.fillRect(x,y0,1.5+Math.random()*3,l)}}
    TX.concrete=tex(512,512,function(g,w,h){noise(g,w,h,'#85827b',34,9000);grime(g,w,h,40,.25);
      g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,h/2-2,w,4);g.fillRect(w/2-2,0,4,h/2);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(0,h/2+2,w,2);
      for(var bx=0;bx<4;bx++)for(var by=0;by<2;by++){var x=[18,w/2-18,w/2+18,w-18][bx],y=[18,h/2-18][by];g.fillStyle='#4a4844';g.beginPath();g.arc(x,y,5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(x-1.5,y-1.5,2,0,7);g.fill()}
      drips(g,w,h,22,h/2+4);drips(g,w,h,14,8);
      g.fillStyle='#2a2826';g.fillRect(0,h-78,w,6);for(var i=-40;i<w;i+=56){g.fillStyle='#d8a520';g.beginPath();g.moveTo(i,h-72);g.lineTo(i+28,h-72);g.lineTo(i+64,h-24);g.lineTo(i+36,h-24);g.fill();g.fillStyle='#1b1a18';g.beginPath();g.moveTo(i+28,h-72);g.lineTo(i+56,h-72);g.lineTo(i+92,h-24);g.lineTo(i+64,h-24);g.fill()}
      g.fillStyle='rgba(0,0,0,.25)';for(var s=0;s<260;s++)g.fillRect(Math.random()*w,h-72+Math.random()*48,2+Math.random()*4,1+Math.random()*2);
      var gb=g.createLinearGradient(0,h-24,0,h);gb.addColorStop(0,'#3a3834');gb.addColorStop(1,'#1e1d1b');g.fillStyle=gb;g.fillRect(0,h-24,w,24)});
    /* v63 : façade du Centre-ville : enduit, fenêtre avec volets et rebord, soubassement en pierre */
    TX.facade=tex(512,512,function(g,w,h){noise(g,w,h,'#d8cfc0',22,7000);grime(g,w,h,18,.18);
      g.fillStyle='#8a8276';g.fillRect(0,h-90,w,90);for(var sx=0;sx<w;sx+=64){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(sx,h-90,3,90)}g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,h-92,w,4);g.fillRect(0,h-46,w,2);
      var wx=w/2-80,wy=86,ww=160,wh=200;g.fillStyle='#5a5248';g.fillRect(wx-12,wy-12,ww+24,wh+24);
      var gl=g.createLinearGradient(wx,wy,wx+ww,wy+wh);gl.addColorStop(0,'#3a4c62');gl.addColorStop(.5,'#6d86a2');gl.addColorStop(1,'#26323f');g.fillStyle=gl;g.fillRect(wx,wy,ww,wh);
      g.fillStyle='#e9e3d6';g.fillRect(wx+ww/2-4,wy,8,wh);g.fillRect(wx,wy+wh/2-4,ww,8);g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.moveTo(wx+10,wy+10);g.lineTo(wx+50,wy+10);g.lineTo(wx+10,wy+60);g.fill();
      g.fillStyle='#3f5a46';g.fillRect(wx-58,wy-6,44,wh+12);g.fillRect(wx+ww+14,wy-6,44,wh+12);g.fillStyle='rgba(0,0,0,.3)';for(var sl=0;sl<wh;sl+=14){g.fillRect(wx-56,wy+sl,40,3);g.fillRect(wx+ww+16,wy+sl,40,3)}
      g.fillStyle='#b9b0a0';g.fillRect(wx-20,wy+wh+12,ww+40,14);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(wx-20,wy+wh+26,ww+40,6);drips(g,w,h,10,wy+wh+30)});
    TX.bfloor=tex(512,512,function(g,w,h){noise(g,w,h,'#45433f',26,8000);grime(g,w,h,30,.3);
      for(var ty=0;ty<2;ty++)for(var tx2=0;tx2<2;tx2++){var o=Math.random()*14-7;g.fillStyle='rgba('+(o>0?'255,255,255':'0,0,0')+','+Math.abs(o)/120+')';g.fillRect(tx2*w/2,ty*h/2,w/2,h/2)}
      g.fillStyle='#1c1b19';g.fillRect(0,0,w,4);g.fillRect(0,h/2-2,w,4);g.fillRect(0,0,4,h);g.fillRect(w/2-2,0,4,h);
      g.strokeStyle='rgba(15,14,12,.55)';g.lineWidth=1.3;for(var c=0;c<5;c++){var x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(var s=0;s<7;s++){x+=(Math.random()-.5)*40;y+=(Math.random()-.5)*40;g.lineTo(x,y)}g.stroke()}
      for(var p=0;p<3;p++){var px=Math.random()*w,py=Math.random()*h,gr=g.createRadialGradient(px,py,0,px,py,40+Math.random()*40);gr.addColorStop(0,'rgba(8,8,10,.45)');gr.addColorStop(1,'rgba(8,8,10,0)');g.fillStyle=gr;g.fillRect(px-80,py-80,160,160)}});
    TX.metal=tex(512,512,function(g,w,h){g.fillStyle='#55697a';g.fillRect(0,0,w,h);for(var i=0;i<w;i+=24){var gr=g.createLinearGradient(i,0,i+24,0);gr.addColorStop(0,'#3e4f5d');gr.addColorStop(.5,'#6a8194');gr.addColorStop(1,'#3e4f5d');g.fillStyle=gr;g.fillRect(i,0,24,h)}
      noise(g,w,h,'rgba(0,0,0,0)',26,4000);grime(g,w,h,30,.3);g.fillStyle='rgba(150,70,30,.35)';for(var r=0;r<40;r++)g.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*10,6+Math.random()*30);
      g.fillStyle='#1f2830';g.fillRect(0,h/2-3,w,6);for(var b=12;b<w;b+=48){g.fillStyle='#8a9aa8';g.beginPath();g.arc(b,h/2,3,0,7);g.fill()}
      g.fillStyle='#c94a1c';g.fillRect(0,h-34,w,34);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,h-34,w,3);drips(g,w,h,16,h-34)});
    /* v79 : Centre-ville refait : façade d'immeuble à deux étages (vitrine en bas, fenêtres en haut, corniche), asphalte, trottoirs */
    TX.tower=tex(512,1024,function(g,w,h){noise(g,w,h,'#ece6dc',16,9000);grime(g,w,h,14,.12);
      g.fillStyle='#d6cfc2';g.fillRect(0,0,w,34);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,34,w,6);g.fillStyle='#f6f2ea';g.fillRect(0,22,w,6);
      for(var fl=0;fl<2;fl++){var y0=90+fl*250;for(var k=0;k<2;k++){var wx=60+k*232,ww=160,wh=170;
        g.fillStyle='#bdb4a6';g.fillRect(wx-10,y0-10,ww+20,wh+20);var gl=g.createLinearGradient(wx,y0,wx+ww,y0+wh);gl.addColorStop(0,'#2e4058');gl.addColorStop(.55,'#7d97b4');gl.addColorStop(1,'#1f2a38');g.fillStyle=gl;g.fillRect(wx,y0,ww,wh);
        g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(wx+8,y0+8);g.lineTo(wx+60,y0+8);g.lineTo(wx+8,y0+80);g.fill();
        g.fillStyle='#e9e3d6';g.fillRect(wx+ww/2-3,y0,6,wh);g.fillRect(wx,y0+wh*.38,ww,6);
        g.fillStyle='#c9c0b0';g.fillRect(wx-16,y0+wh+10,ww+32,12);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(wx-16,y0+wh+22,ww+32,5);
        if(Math.random()<.5){g.fillStyle='#2b2b2e';for(var b=0;b<9;b++)g.fillRect(wx-6+b*(ww+12)/8,y0+wh+26,3,26);g.fillRect(wx-8,y0+wh+26,ww+16,4)}}
        g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y0+wh+60,w,4)}
      /* rez-de-chaussée : vitrine, auvent rayé, porte */
      var sy=640;g.fillStyle='#5a544c';g.fillRect(0,sy,w,h-sy);
      var st=g.createLinearGradient(0,sy+90,0,h-40);st.addColorStop(0,'#3a4a5a');st.addColorStop(1,'#1a2129');g.fillStyle=st;g.fillRect(24,sy+90,300,h-sy-130);
      g.fillStyle='rgba(255,236,190,.35)';for(var i=0;i<4;i++)g.fillRect(40+i*72,sy+120,50,8+Math.random()*30);
      g.fillStyle='#2c2a27';g.fillRect(350,sy+80,130,h-sy-80);g.fillStyle='#4a4540';g.fillRect(360,sy+92,110,h-sy-104);g.fillStyle='#d8b36a';g.fillRect(450,sy+190,8,8);
      for(var a=0;a<10;a++){g.fillStyle=a%2?'#f1ece2':'#c2402a';g.beginPath();g.moveTo(10+a*33,sy+30);g.lineTo(43+a*33,sy+30);g.lineTo(46+a*33,sy+80);g.lineTo(7+a*33,sy+80);g.fill()}
      g.fillStyle='rgba(0,0,0,.3)';g.fillRect(8,sy+80,334,6);g.fillStyle='#1d1c1a';g.fillRect(0,h-26,w,26);drips(g,w,h,8,sy-30)});
    TX.asphalt=tex(512,512,function(g,w,h){noise(g,w,h,'#4a494c',30,14000);grime(g,w,h,26,.22);
      g.strokeStyle='rgba(18,18,20,.6)';g.lineWidth=1.4;for(var c=0;c<6;c++){var x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(var s=0;s<8;s++){x+=(Math.random()-.5)*50;y+=(Math.random()-.5)*50;g.lineTo(x,y)}g.stroke()}
      for(var p=0;p<5;p++){g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*40,10+Math.random()*20,Math.random()*3,0,7);g.fill()}});
    TX.walk=tex(256,256,function(g,w,h){noise(g,w,h,'#a9a49c',18,3000);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,h/2-1,w,2);g.fillRect(w/2-1,0,2,h);g.fillRect(0,0,w,2);g.fillRect(0,0,2,h)});
    TX.wfloor=tex(512,512,function(g,w,h){noise(g,w,h,'#8d8a82',20,7000);grime(g,w,h,36,.28);g.fillStyle='rgba(30,28,24,.6)';g.fillRect(0,0,w,3);g.fillRect(0,0,3,h);
      g.fillStyle='#d8a520';g.fillRect(0,250,w,12);g.fillStyle='rgba(0,0,0,.25)';for(var s=0;s<200;s++)g.fillRect(Math.random()*w,250+Math.random()*12,2+Math.random()*5,1+Math.random()*2);
      for(var t=0;t<6;t++){var x=Math.random()*w,y=Math.random()*h;g.strokeStyle='rgba(20,18,14,.18)';g.lineWidth=6;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*300,y+(Math.random()-.5)*60);g.stroke()}});
    TX.brick=tex(512,512,function(g,w,h){g.fillStyle='#b8ac9a';g.fillRect(0,0,w,h);var bh=32,bw=64;
      for(var y=0;y<h;y+=bh)for(var x=-(y/bh%2)*bw/2;x<w;x+=bw){var base=['#8e3b26','#a3472d','#7d3320','#9a4a33','#86402c'][Math.random()*5|0];g.fillStyle=base;g.fillRect(x+3,y+3,bw-6,bh-6);var gr=g.createLinearGradient(0,y+3,0,y+bh-3);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(x+3,y+3,bw-6,bh-6);
        for(var k=0;k<10;k++){g.fillStyle='rgba(0,0,0,'+(Math.random()*.2)+')';g.fillRect(x+3+Math.random()*(bw-8),y+3+Math.random()*(bh-8),2,2)}}
      grime(g,w,h,26,.3);drips(g,w,h,14,0);var gb=g.createLinearGradient(0,h-60,0,h);gb.addColorStop(0,'rgba(40,50,25,0)');gb.addColorStop(1,'rgba(40,50,25,.5)');g.fillStyle=gb;g.fillRect(0,h-60,w,60)});
    TX.grass=tex(512,512,function(g,w,h){noise(g,w,h,'#4f7a32',40,14000);for(var p=0;p<14;p++){var x=Math.random()*w,y=Math.random()*h,r=20+Math.random()*50,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,Math.random()<.4?'rgba(110,85,50,.55)':'rgba(90,130,50,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
      for(var i=0;i<2400;i++){g.fillStyle=Math.random()<.5?'rgba(30,60,15,.55)':'rgba(120,160,70,.4)';g.fillRect(Math.random()*w,Math.random()*h,1,3+Math.random()*4)}
      for(var f=0;f<30;f++){g.fillStyle=['#e8d040','#f1ece2','#c94a8a'][f%3];g.fillRect(Math.random()*w,Math.random()*h,2,2)}});
    TX.ceil=tex(512,512,function(g,w,h){noise(g,w,h,'#3a3a3c',16,5000);g.fillStyle='#232325';for(var i=0;i<=w;i+=128){g.fillRect(i-2,0,4,h);g.fillRect(0,i-2,w,4)}grime(g,w,h,20,.25);g.fillStyle='#fff6d8';g.fillRect(w/2-70,h/2-10,140,20);g.fillStyle='rgba(255,246,216,.15)';g.fillRect(w/2-90,h/2-24,180,48)});
    TX.ao=tex(64,64,function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(.45,'rgba(0,0,0,.2)');gr.addColorStop(1,'rgba(0,0,0,0)');g.clearRect(0,0,w,h);g.fillStyle=gr;g.fillRect(0,0,w,h)});TX.ao.wrapS=TX.ao.wrapT=THREE.ClampToEdgeWrapping;
    TX.blob=tex(64,64,function(g,w,h){var gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(.6,'rgba(0,0,0,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');g.clearRect(0,0,w,h);g.fillStyle=gr;g.fillRect(0,0,w,h)});TX.blob.wrapS=TX.blob.wrapT=THREE.ClampToEdgeWrapping;
    TX.crate=tex(128,128,function(g,w,h){g.fillStyle='#8a5f33';g.fillRect(0,0,w,h);for(var y=0;y<h;y+=16){g.fillStyle=y%32?'#7a522a':'#946839';g.fillRect(0,y,w,14)}g.strokeStyle='#4c3218';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);g.beginPath();g.moveTo(8,8);g.lineTo(w-8,h-8);g.stroke()});
    TX.med=tex(64,64,function(g,w,h){g.fillStyle='#f2efe6';g.fillRect(0,0,w,h);g.fillStyle='#e2361b';g.fillRect(24,10,16,44);g.fillRect(10,24,44,16)});
    TX.shutter=tex(256,256,function(g,w,h){g.fillStyle='#6d7278';g.fillRect(0,0,w,h);for(var y=0;y<h;y+=16){g.fillStyle='#5a5f66';g.fillRect(0,y,w,6);g.fillStyle='#8a9098';g.fillRect(0,y+6,w,2)}noise(g,w,h,'rgba(0,0,0,0)',26,900);for(var i=-h;i<w;i+=40){g.fillStyle='#d8a520';g.beginPath();g.moveTo(i,h-34);g.lineTo(i+20,h-34);g.lineTo(i+44,h);g.lineTo(i+24,h);g.fill();g.fillStyle='#141210';g.beginPath();g.moveTo(i+20,h-34);g.lineTo(i+40,h-34);g.lineTo(i+64,h);g.lineTo(i+44,h);g.fill()}g.fillStyle='rgba(120,40,20,.35)';for(var r=0;r<30;r++)g.fillRect(Math.random()*w,Math.random()*h*.8,2+Math.random()*6,6+Math.random()*30)});
    TX.planks=tex(256,256,function(g,w,h){g.fillStyle='#2a1c10';g.fillRect(0,0,w,h);for(var y=0;y<h;y+=42){g.fillStyle=['#7a5432','#6b4a2c','#8a6038'][(y/42)%3|0];g.fillRect(4,y+3,w-8,34);g.fillStyle='rgba(0,0,0,.25)';for(var k=0;k<6;k++)g.fillRect(Math.random()*w,y+6+Math.random()*26,40+Math.random()*60,1);g.fillStyle='#2b2b2e';g.fillRect(18,y+14,8,8);g.fillRect(w-26,y+14,8,8)}g.save();g.translate(w/2,h/2);g.rotate(.5);g.fillStyle='#5e4028';g.fillRect(-w,-16,w*2,32);g.restore()});
    TX.shop=tex(256,256,function(g,w,h){g.fillStyle='#3a2a1c';g.fillRect(0,0,w,h);for(var x=0;x<w;x+=32){g.fillStyle=x%64?'#4a3524':'#55402c';g.fillRect(x,0,30,h)}g.fillStyle='#e2361b';g.fillRect(0,70,w,70);g.fillStyle='#f1ece2';g.font='400 46px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ARMES',w/2,106);g.fillStyle='#d4a32a';g.fillRect(0,64,w,6);g.fillRect(0,140,w,6)});
    /* v113 : Manoir : papier peint damassé au-dessus d'un lambris en bois, parquet à chevrons usé */
    TX.wallpaper=tex(512,512,function(g,w,h){g.fillStyle='#4a1e22';g.fillRect(0,0,w,h);
      for(var y=0;y<h*.62;y+=64)for(var x=((y/64)%2)*32;x<w;x+=64){g.fillStyle='rgba(120,60,48,.55)';g.beginPath();g.moveTo(x+32,y+6);g.quadraticCurveTo(x+58,y+32,x+32,y+58);g.quadraticCurveTo(x+6,y+32,x+32,y+6);g.fill();g.fillStyle='rgba(200,150,90,.35)';g.fillRect(x+30,y+20,4,24);g.fillRect(x+22,y+30,20,4)}
      for(var v=0;v<w;v+=128){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(v,0,2,h*.62)}
      g.fillStyle='#2a1a10';g.fillRect(0,h*.62,w,h*.38);for(var px=0;px<w;px+=128){g.fillStyle='#3a2414';g.fillRect(px+10,h*.66,108,h*.3);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(px+10,h*.66,108,4);g.fillStyle='rgba(255,220,160,.08)';g.fillRect(px+10,h*.96-4,108,4)}
      g.fillStyle='#c89a4a';g.fillRect(0,h*.62-6,w,6);g.fillStyle='#1a0f08';g.fillRect(0,h-14,w,14);
      grime(g,w,h,40,.35);drips(g,w,h,10,0);for(var t=0;t<5;t++){var tx=Math.random()*w,ty=Math.random()*h*.5;g.fillStyle='rgba(230,210,170,.22)';g.beginPath();g.moveTo(tx,ty);g.lineTo(tx+30+Math.random()*40,ty+8);g.lineTo(tx+10,ty+50+Math.random()*40);g.fill()}});
    TX.parquet=tex(512,512,function(g,w,h){g.fillStyle='#2a1a0e';g.fillRect(0,0,w,h);var cols=['#6a4428','#5e3c22','#734a2c','#553620','#7a5030'];
      for(var y=-64;y<h+64;y+=32)for(var x=0;x<w;x+=64){var o=(x/64)%2;g.save();g.translate(x+32,y+16);g.rotate(o?Math.PI/4:-Math.PI/4);g.fillStyle=cols[(Math.random()*cols.length)|0];g.fillRect(-30,-7,60,14);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-30,5,60,2);g.restore()}
      grime(g,w,h,34,.4);for(var sc=0;sc<40;sc++){g.strokeStyle='rgba(255,230,190,.07)';g.lineWidth=1;g.beginPath();var sx=Math.random()*w,sy=Math.random()*h;g.moveTo(sx,sy);g.lineTo(sx+(Math.random()-.5)*80,sy+(Math.random()-.5)*20);g.stroke()}});
    if(ZO)ZO.textures(TX);
    TX.ammo=tex(64,64,function(g,w,h){g.fillStyle='#3f5a2c';g.fillRect(0,0,w,h);g.fillStyle='#d8a520';for(var i=0;i<4;i++)g.fillRect(10+i*12,14,7,30);g.fillStyle='#141210';g.fillRect(0,50,w,14)});
  }
  function init(){
    if(R3)return true;
    if(!window.THREE){PP.toast('La 3D (three.js) n\'a pas pu se charger','warn');return false}
    R3=new THREE.WebGLRenderer({canvas:cv,antialias:true});R3.setSize(cv.width,cv.height,false);R3.autoClear=false;R3.toneMapping=THREE.NoToneMapping;setTimeout(function(){fitRes(true)},0);
    cam=new THREE.PerspectiveCamera(75,cv.width/cv.height,.05,400);cam.rotation.order='YXZ';
    vscene=new THREE.Scene();vcam=new THREE.PerspectiveCamera(60,cv.width/cv.height,.01,10);
    D3.reflets(R3,vscene,.55);vscene.add(new THREE.HemisphereLight(0xffffff,0x8a8090,1.7));var vl=new THREE.DirectionalLight(0xfff4e4,2.3);vl.position.set(1,2,1);vscene.add(vl);var vl2=new THREE.DirectionalLight(0xbfd4ff,.6);vl2.position.set(-1,.5,-1);vscene.add(vl2);
    muzzleL=new THREE.PointLight(0xffc060,0,12);
    textures();buildUI();
    return true;
  }
  function lam(o){return new THREE.MeshLambertMaterial(o)}
  function buildWorld(style,seed){
    COL={};COLCELL={};MAPK=style;style=STYLEOF[style]||style;
    var M=mode==='zombie'?genZoneMap(style,seed):genMap(style,seed);G=M.g;W=M.w;H=M.h;ALLOPEN=M.open;fields={};
    ZG=M.zg||null;DOORS=M.doors||[];STANDS=M.stands||[];PERKS=[];DEPS.forEach(dropDep);DEPS=[];ZNAME=M.names||[];UNL={};if(ZG)UNL[M.start]=1;refreshOpen();world0=style;
    scene=new THREE.Scene();solidMeshes=[];
    var OUT=style==='village'||style==='ville',CITY=style==='ville';
    var MAN=MAPK==='manoir',NEO=MAPK==='metropole',VIL=style==='village',sky=MAN?0x2a1a1c:NEO?0x27305f:CITY?0xf3dcc2:VIL?0xd3e8f4:style==='entrepot'?0x6d8296:0x7d7f84,LUM=[],PROPS=[],LOIN=!LEG||1;
    scene.background=OUT?null:new THREE.Color(sky);scene.fog=new THREE.Fog(sky,MAN?24:NEO?34:OUT?60:30,MAN?110:NEO?170:OUT?260:150);
    if(OUT)D3.ciel(scene,NEO?{haut:0x0b1030,bas:0x3a3a78,soleil:[30,30,-20],nuages:-1,lueur:0x202050}:CITY?{haut:0x4f8fdc,bas:0xf3dcc2,soleil:[30,34,20]}:{haut:0x3a8fe8,bas:sky,soleil:[30,60,20]});
    scene.add(new THREE.HemisphereLight(NEO?0x8f9cff:MAN?0xffeadb:CITY?0xf4ecff:OUT?0xe4f1ff:style==='entrepot'?0xe0ecff:0xf4efe6,NEO?0x3a3460:MAN?0x7a5040:CITY?0xa08c7c:OUT?0x93a06a:0x86807a,NEO?1.7:MAN?1.25:CITY?2.6:OUT?2.1:style==='entrepot'?1.3:1.05));
    var sun=new THREE.DirectionalLight(NEO?0x9fb0ff:CITY?0xffdcb0:OUT?0xffefd2:0xfff6e8,NEO?.9:OUT?2.7:.7);sun.position.set(30,60,20);scene.add(sun);
    /* v56 : vraies ombres au soleil dans le village (murs, arbres, zombies) — v63 : et au Centre-ville */
    var SH=OUT&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);R3.shadowMap.enabled=SH;R3.shadowMap.type=THREE.PCFSoftShadowMap;if(SH){sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);var shc=sun.shadow.camera;shc.left=shc.bottom=-(Math.max(W,H)*S)/2-4;shc.right=shc.top=(Math.max(W,H)*S)/2+4;shc.near=1;shc.far=200;sun.shadow.bias=-.0006;sun.position.set(W*S/2+30,70,H*S/2+20);sun.target.position.set(W*S/2,0,H*S/2);scene.add(sun.target)}
    scene.add(muzzleL);/* v73 : lumières d'explosion fixes (ajouter/enlever une lumière recompilait tous les matériaux : gros freeze) */BL=[0,1,2].map(function(){var l=new THREE.PointLight(0xffa040,0,16);scene.add(l);return l});
    if(CITY&&!TX.murB)TX.murB=PP.murs.mat('brique2',0xcf8a68).map;var wallT=MAN?TX.wallpaper:CITY?TX.murB:style==='bunker'?TX.concrete:style==='entrepot'?TX.metal:TX.muret,floorT=MAN?TX.parquet:style==='bunker'?TX.bfloor:CITY?TX.asphalt:style==='entrepot'?TX.wfloor:TX.grass;
    var walls=[],crates=[],trees=[];
    for(var z=0;z<H;z++)for(var x=0;x<W;x++){var c=G[z][x];if(c==='#')walls.push([x,z]);else if(c==='c')crates.push([x,z]);else if(c==='t')trees.push([x,z])}
    function sol(f){if(f===0xffffff)f=null;if(VIL){var c=f||0x86b94a,g=D3.genre(c);return ZO.matSol(c,g==='herbe'||g==='sable'?g:'dalle')}
      if(CITY){var q=new THREE.Color(NEO?0x8a8ea8:0x9a9a9e);if(f)q.lerp(new THREE.Color(f),.28);return ZO.matSol(q.getHex(),'lisse',{r:NEO?.5:.95})}
      if(MAN){var w=new THREE.Color(0xa8825e);if(f)w.multiply(new THREE.Color(f));return ZO.matSol(w.getHex(),f===0x80808a||f===0xa0a0a8||f===0xd8d8d0?'dalle':'bois')}return null}
    var m4=new THREE.Matrix4();
    /* v79 : au Centre-ville, les murs entre quartiers restent bas (briques), les bâtiments deviennent de vrais immeubles */
    var bwalls=[];var maisons=[];if(VIL&&ZG){maisons=walls.filter(function(p){return p[0]%ZS!==0&&p[1]%ZS!==0});walls=walls.filter(function(p){return p[0]%ZS===0||p[1]%ZS===0})}
    if(CITY&&ZG){bwalls=walls.filter(function(p){return p[0]%ZS!==0&&p[1]%ZS!==0});walls=walls.filter(function(p){return p[0]%ZS===0||p[1]%ZS===0})}
    function inst(geo,mat,list,y,yoff){var im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach(function(p,i){m4.makeTranslation((p[0]+.5)*S,y,(p[1]+.5)*S);if(yoff)m4.multiply(new THREE.Matrix4().makeRotationY(yoff(i)));im.setMatrixAt(i,m4)});if(OUT)im.castShadow=true;scene.add(im);solidMeshes.push(im);return im}
    var wgeo=new THREE.BoxGeometry(S,WH,S);if(CITY)PP.murs.uv(wgeo,S,WH,S,2,2);var wim=walls.length?inst(wgeo,lam({map:wallT}),walls,WH/2):null;if(wim&&OUT){wim.castShadow=true;wim.receiveShadow=true}
    /* v56 : chaperon en pierre sur les murs du village, pour des contours nets */
    if(walls.length&&OUT){var cap=inst(new THREE.BoxGeometry(S+.16,.22,S+.16),lam({color:CITY?0xd8cfc0:0xd9cdb6}),walls,WH+.11);cap.castShadow=true;var cap2=inst(new THREE.BoxGeometry(S+.04,.06,S+.04),lam({color:0x9a8c78}),walls,WH-.03)}
    if(maisons.length){var mai=inst(new THREE.BoxGeometry(S,WH-.6,S),lam({map:TX.colombage}),maisons,(WH-.6)/2);mai.castShadow=mai.receiveShadow=true;inst(new THREE.BoxGeometry(S+.5,.28,S+.5),lam({color:0xc8553a}),maisons,WH-.46);inst(new THREE.BoxGeometry(S+.1,.2,S+.1),lam({color:0xa8432e}),maisons,WH-.22)}
    if(bwalls.length){var BH=13,bim=inst(new THREE.BoxGeometry(S,BH,S),lam({color:0xffffff}),bwalls,BH/2);bim.visible=false;
      var comp={},cid=0,PAL=NEO?[0xb0b8e0,0xd0a8c8,0xa0b8d8,0xd8c0a8,0xa8d0c0,0xc8c8e8,0xc0a8c8,0xa0b0d0]:[0xfff0d8,0xffc8b0,0xd0e0f0,0xffe0a0,0xd8ecc8,0xffffff,0xf8c0a8,0xd0dcf0],bk=function(x,z){return x+','+z},bset={};bwalls.forEach(function(p){bset[bk(p[0],p[1])]=1});
      bwalls.forEach(function(p){var k0=bk(p[0],p[1]);if(comp[k0]!=null)return;var q=[p],cc=cid++;comp[k0]=cc;while(q.length){var t=q.pop();[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){var kk=bk(t[0]+o[0],t[1]+o[1]);if(bset[kk]&&comp[kk]==null){comp[kk]=cc;q.push([t[0]+o[0],t[1]+o[1]])}})}});
      var IMM=ZO.immeubles(scene,bwalls.map(function(p){var k=comp[bk(p[0],p[1])];return [(p[0]+.5)*S,(p[1]+.5)*S,k,PAL[(k*5+3)%PAL.length]]}),S,BH,{nuit:NEO}),fb=ZO.faces(G,W,H,S,function(x,z){return bset[bk(x,z)]});
      inst(new THREE.BoxGeometry(S+.3,.34,S+.3),lam({color:NEO?0x8a88a8:0xf0e6d6}),bwalls,4.3).visible=true;ZO.stores(scene,fb.filter(function(q){return (q[5]*5+q[6]*3)%7<5&&(q[5]+q[6])%2===0}),3.55);
      inst(new THREE.BoxGeometry(S+.34,.4,S+.34),lam({color:NEO?0x6a6888:0xe6dccb}),bwalls,BH+.1);
      var acs=bwalls.filter(function(p){return (p[0]*7+p[1]*13)%9===0});if(acs.length)inst(new THREE.BoxGeometry(1.4,.9,1.1),lam({color:0x9a9890}),acs,BH+.79);
      var swl=[];for(var z2=1;z2<H-1;z2++)for(var x2=1;x2<W-1;x2++){if(G[z2][x2]==='#')continue;if(bset[bk(x2+1,z2)]||bset[bk(x2-1,z2)]||bset[bk(x2,z2+1)]||bset[bk(x2,z2-1)])swl.push([x2,z2])}
      if(swl.length){var swm=new THREE.InstancedMesh(new THREE.BoxGeometry(S,.1,S),lam({map:TX.walk}),swl.length);swl.forEach(function(p,i){m4.makeTranslation((p[0]+.5)*S,.05,(p[1]+.5)*S);swm.setMatrixAt(i,m4)});swm.receiveShadow=true;scene.add(swm)}
      if(NEO)neonCity(bwalls,bset,swl,BH,bk,LUM)}
    if(ZG){
      /* chaque zone a son ambiance : murs teintés, sol à elle, objets propres (lits, générateurs, tombes…) et son nom au mur */
      var tc=new THREE.Color();
      if(wim){walls.forEach(function(p,i){var zn=-1;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(function(o){var r=ZG[p[1]+o[1]];var v=r?r[p[0]+o[0]]:-1;if(v>=0){zn=v;return true}return false});var th=zn>=0?TH[ZNAME[zn]]:null;tc.setHex(th?th.w:0xffffff);wim.setColorAt(i,tc)});wim.instanceColor.needsUpdate=true}
      for(var zi=0;zi<ZN*ZN;zi++){var th2=TH[ZNAME[zi]]||{},zx0=(zi%ZN)*ZS+1,zy0=Math.floor(zi/ZN)*ZS+1,ZI=ZS-1,ft2=floorT.clone();ft2.needsUpdate=true;ft2.repeat.set(ZI/(OUT?2:1),ZI/(OUT?2:1));
        var zf=new THREE.Mesh(new THREE.PlaneGeometry(ZI*S,ZI*S),sol(th2.f)||lam({map:ft2,color:th2.f||0xffffff}));zf.rotation.x=-Math.PI/2;zf.position.set((zx0+ZI/2)*S,.012,(zy0+ZI/2)*S);zf.receiveShadow=true;scene.add(zf);
        if(G[zy0-1]&&G[zy0-1][zx0+2]==='#'&&G[zy0-1][zx0+3]==='#'&&ZNAME[zi])zoneSign(ZNAME[zi],th2.w||0xffffff,(zx0+3)*S,zy0*S+.03)}
      var bx3=new THREE.Box3();BLOBG=BLOBG||new THREE.PlaneGeometry(1,1);BLOBM=BLOBM||new THREE.MeshBasicMaterial({map:TX.blob,transparent:true,depthWrite:false});
      crates.forEach(function(p){var zn=ZG[p[1]][p[0]],th3=TH[ZNAME[zn]]||{},pr=prop(th3.p||'crate',p[0]*7+p[1]*13);pr.position.set((p[0]+.5)*S,0,(p[1]+.5)*S);scene.add(pr);PROPS.push(pr);pr.updateMatrixWorld(true);bx3.setFromObject(pr);addCol(bx3.min.x+.05,bx3.min.z+.05,bx3.max.x-.05,bx3.max.z-.05,true);var bw=bx3.max.x-bx3.min.x+1.2,bd=bx3.max.z-bx3.min.z+1.2,sh=new THREE.Mesh(BLOBG,BLOBM);sh.rotation.x=-Math.PI/2;sh.scale.set(bw,bd,1);sh.position.set((bx3.min.x+bx3.max.x)/2,.024,(bx3.min.z+bx3.max.z)/2);sh.renderOrder=1;scene.add(sh)});
    }else if(crates.length)inst(new THREE.BoxGeometry(S*.8,1.7,S*.8),lam({map:TX.crate}),crates,.85,function(i){return (i%4)*.2});
    if(trees.length){inst(new THREE.CylinderGeometry(.35,.45,3,8),lam({color:0x5b3b22}),trees,1.5).visible=false;var tr0=trees.filter(function(p){return !CITY&&(p[0]*3+p[1]*7)%3===0}),tr1=trees.filter(function(p){return tr0.indexOf(p)<0}),trp=function(p){return [(p[0]+.5)*S,(p[1]+.5)*S,2.1+((p[0]*5+p[1]*11)%7)*.08]};if(tr0.length)D3.plante(scene,'sapin',tr0.map(trp),{loin:LEG?2:1,nv:LEG?1:2});if(tr1.length)D3.plante(scene,'arbre',tr1.map(trp),{loin:LEG?2:1,nv:LEG?1:3});trees.forEach(function(p){var tx=(p[0]+.5)*S,tz=(p[1]+.5)*S;addCol(tx-.55,tz-.55,tx+.55,tz+.55,true)})}
    var ft=floorT.clone();ft.needsUpdate=true;ft.repeat.set(W/(OUT?2:1),H/(OUT?2:1));
    var floor=new THREE.Mesh(new THREE.PlaneGeometry(W*S,H*S),sol(null)||lam({map:ft}));floor.receiveShadow=true;floor.rotation.x=-Math.PI/2;floor.position.set(W*S/2,0,H*S/2);scene.add(floor);solidMeshes.push(floor);
    if(!OUT){var ct=TX.ceil.clone();ct.needsUpdate=true;ct.repeat.set(W/2,H/2);var ceil=new THREE.Mesh(new THREE.PlaneGeometry(W*S,H*S),lam({map:ct,color:MAN?0x9a7a62:0xffffff}));ceil.rotation.x=Math.PI/2;ceil.position.set(W*S/2,WH,H*S/2);scene.add(ceil)}
    else{var hill=new THREE.Mesh(new THREE.PlaneGeometry(600,600),CITY?lam({color:NEO?0x4a4c68:0x9a948c}):ZO.matSol(0x7fb048,'herbe'));hill.rotation.x=-Math.PI/2;hill.position.set(W*S/2,-.02,H*S/2);scene.add(hill)}
    decorate(style,seed,LUM);habille(style,walls,LUM);
    DOORS.forEach(buildDoor);STANDS.forEach(buildStand);SECRET=null;/* v105 : coffre secret retiré */
    ZO.fond(scene,PROPS);STANDS.forEach(function(s){if(s.x!=null)LUM.push({x:s.x,z:s.z,r:8,c:STHEX[s.tier||0]||0xffc890,i:.7})});
    if(LUM.length&&(!OUT||NEO)){ZO.cuire(G,W,H,S,LUM);ZO.eclaireTout(scene)}else ZO.eteint();
    world={style:style,seed:seed};drawMiniBase();
  }
  /* socles, corniches, poutres et décor autour de la carte */
  function habille(style,walls,LUM){var MAN=MAPK==='manoir',NEO=MAPK==='metropole',CITY=style==='ville',i,l=[],r=rng(5),f=ZO.faces(G,W,H,S,CITY||style==='village'?function(x,z){return !ZG||x%ZS===0||z%ZS===0}:null);
    if(MAN)ZO.relief(scene,f,S,WH,{bandes:[[1.5,.05,.75,lam({map:TX.lambris})],[.12,.1,1.54,lam({color:0xa8744a})],[.3,.12,WH-.15,lam({color:0xf0e2c8})],[.1,.07,WH-.36,lam({color:0xd8b070})]]});
    else if(style==='bunker')ZO.relief(scene,f,S,WH,{bandes:[[.4,.07,.2,lam({color:0x6a6e74})],[.34,.14,WH-.17,lam({color:0xb4b0a8})]],piliers:lam({color:0xc8c4ba}),pas:3,pl:.6});
    else if(style==='entrepot')ZO.relief(scene,f,S,WH,{bandes:[[.26,.1,.13,lam({color:0xf2c230})],[.24,.12,WH-.12,lam({color:0x4f7fb0})]],piliers:lam({color:0x4f7fb0}),pas:2,pl:.34,pe:.2});
    else if(CITY)ZO.relief(scene,f,S,WH,{bandes:[[.7,.07,.35,lam({color:NEO?0x9a98b8:0xd8cfc0})]],piliers:lam({color:NEO?0x9a98b8:0xe0d6c6}),pas:3,pl:.7});
    if(style==='bunker'){for(i=1;i<H;i+=3)l.push([W*S/2,WH-.24,(i+.5+1.5)*S,0]);ZO.pose(scene,new THREE.BoxGeometry(W*S,.48,.5),lam({color:0xa4a098}),l)}
    if(MAN){for(i=1;i<H;i+=2)l.push([W*S/2,WH-.17,i*S,0]);ZO.pose(scene,new THREE.BoxGeometry(W*S,.34,.3),lam({color:0x7a4a2c}),l)}
    if(style==='village'){var a=[],b=[],c=W*S/2,R0=W*S*.62;for(i=0;i<(LEG?40:90);i++){var t=i/(LEG?40:90)*6.283,d=R0+r()*34,x=c+Math.cos(t)*d*1.12,z=H*S/2+Math.sin(t)*d*1.12;if(x>-6&&x<W*S+6&&z>-6&&z<H*S+6)continue;(r()<.5?a:b).push([x,z,3.2+r()*2.4,-.2])}if(a.length)D3.plante(scene,'arbre',a,{loin:2,nv:2});if(b.length)D3.plante(scene,'sapin',b,{loin:2,nv:1});
      /* au pied des murs : buissons et fleurs */var bu=[],fl=[];f.forEach(function(q){if(r()<.22)bu.push([q[0]+Math.sin(q[2])*.35+(r()-.5)*2*Math.cos(q[2]),q[1]+Math.cos(q[2])*.35+(r()-.5)*2*Math.sin(q[2]),.7+r()*.5]);else if(r()<.2)fl.push([q[0]+Math.sin(q[2])*.5,q[1]+Math.cos(q[2])*.5,1+r()*.4])});if(bu.length)D3.plante(scene,'buisson',bu,{loin:2,nv:1});if(fl.length)D3.plante(scene,'fleurs',fl,{loin:2,nv:LEG?1:3})}
    if(CITY){/* la ville continue derrière les murs */var g={},F=PP.murs,hs=[16,24,32],L=W*S,n=Math.ceil((L+40)/13),kd=['classique','brique','moderne','verre'],cl=NEO?[0x9aa4d0,0xb890b8,0x8aa0d0,0x7a90c8]:[0xfff0dc,0xffd0b8,0xe6eef6,0xbfe0f4];for(i=0;i<4;i++)for(var j=0;j<n;j++){var u=-20+j*13+6,v=-13-r()*5,h=Math.floor(r()*3),k=Math.floor(r()*4),q=i===0?[u,v]:i===1?[u,L-v]:i===2?[v,u]:[L-v,u];(g[h+'|'+k]=g[h+'|'+k]||[]).push([q[0],hs[h]/2,q[1],0,1,1,1,cl[(j+i*2)%4]])}
      Object.keys(g).forEach(function(q){var z=q.split('|'),h=hs[+z[0]],ge=new THREE.BoxGeometry(12,h,12);F.uv(ge,12,h,12,12,16);var k=kd[+z[1]];ZO.pose(scene,ge,ZO.facadeLoin(k,NEO),g[q],{r:false})})}}
  /* porte payante : rideau métallique (ou barricade en bois au village) + prix au-dessus */
  /* v105 : panneaux au style du site : papier crème, encre noire, bande de couleur, bords nets */
  function label(lines,col){
    var c=document.createElement('canvas');c.width=512;c.height=200;var g=c.getContext('2d');
    g.fillStyle='#141210';g.fillRect(10,26,496,168);g.fillStyle='#f1ece2';g.fillRect(4,20,492,162);g.fillStyle=col||'#e2361b';g.fillRect(4,20,492,16);
    g.strokeStyle='#141210';g.lineWidth=6;g.strokeRect(4,20,492,162);
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#141210';g.font='700 30px "IBM Plex Mono", monospace';g.fillText(lines[0],250,70);
    g.font='400 62px Anton, Impact, sans-serif';g.fillText(lines[1],250,132);
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,.94,1);return sp;
  }
  function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  function doorLabel(cost,to){
    var c=document.createElement('canvas');c.width=512;c.height=256;var g=c.getContext('2d');
    g.fillStyle='#141210';g.fillRect(14,18,490,232);g.fillStyle='#f1ece2';g.fillRect(6,10,490,232);g.strokeStyle='#141210';g.lineWidth=6;g.strokeRect(6,10,490,232);
    g.fillStyle='#e2361b';g.fillRect(6,10,490,56);g.textAlign='left';g.textBaseline='middle';g.fillStyle='#fff';g.font='700 30px "IBM Plex Mono", monospace';g.fillText(T('PORTE FERMÉE'),28,40);
    g.fillStyle='#fff';g.fillRect(410,20,60,40);g.fillStyle='#e2361b';g.textAlign='center';g.font='700 28px "IBM Plex Mono", monospace';g.fillText('E',440,41);
    var lockd=cost==null,txt=lockd?'OBJECTIF':cost.toLocaleString('fr-FR');g.font=lockd?'400 70px Anton, Impact, sans-serif':'400 92px Anton, Impact, sans-serif';var tw=g.measureText(txt).width,cx=lockd?256:262+22;
    if(!lockd){g.fillStyle='#d4a32a';g.beginPath();g.arc(cx-tw/2-34,128,26,0,7);g.fill();g.strokeStyle='#141210';g.lineWidth=5;g.stroke()}
    g.fillStyle='#141210';g.fillText(txt,cx,130);
    g.fillStyle='#141210';g.fillRect(6,192,490,50);g.fillStyle='#f1ece2';g.font='700 28px "IBM Plex Mono", monospace';g.fillText('→ '+String(to).toUpperCase(),251,218);
    /* v113 : panneau à plat fixé sur le rideau (avant : sprite qui tournait vers la caméra et rentrait dans le mur vu de côté) */var sp=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,fog:false}));sp.scale.set(2.3,1.15,1);sp.userData.base=2.45;return sp;
  }
  function buildDoor(d){
    var cx=((d.cells[0][0]+d.cells[1][0])/2+.5)*S,cz=((d.cells[0][1]+d.cells[1][1])/2+.5)*S,grp=new THREE.Group();grp.position.set(cx,0,cz);
    /* le rideau occupe toute l'épaisseur du mur : l'étiquette est posée devant, sans être coupée par les murs voisins */
    var wide=S*2,dep=S*.94,vil=world0==='village'||MAPK==='manoir',m=new THREE.Mesh(new THREE.BoxGeometry(d.alongX?wide:dep,WH,d.alongX?dep:wide),lam({map:vil?TX.planks:TX.shutter}));m.position.y=WH/2;grp.add(m);
    var fr=lam({color:vil?0x3b2a1a:0x26282c});[-1,1].forEach(function(s){var post=new THREE.Mesh(new THREE.BoxGeometry(d.alongX?.3:S+.1,WH,d.alongX?S+.1:.3),fr);post.position.set(d.alongX?s*wide/2:0,WH/2,d.alongX?0:s*wide/2);grp.add(post)});
    d.lamps=[];[-1,1].forEach(function(s){var lamp=new THREE.Mesh(new THREE.BoxGeometry(d.alongX?wide*.8:.12,.14,d.alongX?.12:wide*.8),new THREE.MeshBasicMaterial({color:0xd4a32a}));d.lamps.push(lamp.material);lamp.position.set(d.alongX?0:s*(S/2+.06),WH-.25,d.alongX?s*(S/2+.06):0);grp.add(lamp)});
    var other=ZNAME[UNL[d.a]?d.b:d.a]||'Zone';
    d.lbls=[-1,1].map(function(s){var sp=doorLabel(ZMODE==='waves'?d.cost:null,other);sp.position.set(d.alongX?0:s*(S*.47+.05),2.45,d.alongX?s*(S*.47+.05):0);sp.rotation.y=d.alongX?(s>0?0:Math.PI):(s>0?Math.PI/2:-Math.PI/2);grp.add(sp);return sp});
    d.m=m;d.g=grp;d.cx=cx;d.cz=cz;d.to=other;scene.add(grp);solidMeshes.push(m);
  }
  /* v101 : code secret à 4 chiffres sur une feuille collée à un mur (n'importe où, même dans une salle fermée)
     et coffre dans la salle de départ qui donne le pistolet laser. Tout vient de la graine de la carte : même code et mêmes places pour tout le salon */
  var SECRET=null,codeOpen=false,codeTyped='';
  function wallSpots(R,filter){var c=[];ALLOPEN.forEach(function(q){var x=q[0],z=q[1];if(!G[z]||G[z][x]!=='.'||!filter(x,z))return;for(var oy=-1;oy<=1;oy++)for(var ox=-1;ox<=1;ox++){var r=G[z+oy],v=r&&r[x+ox];if(v==='D'||v==='S')return}
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var r=G[z+d[1]];if(r&&r[x+d[0]]==='#')c.push([x,z,d[0],d[1]])})});c.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3]});
    for(var i=c.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=c[i];c[i]=c[j];c[j]=t}return c}
  function buildSecret(M,seed){var R=rng(((seed||1)*7919+12345)>>>0),code='';for(var i=0;i<4;i++)code+=Math.floor(R()*10);
    var st=M.start,ns=wallSpots(R,function(x,z){return true}),cs=wallSpots(R,function(x,z){return ZG[z]&&ZG[z][x]===st});SECRET={code:code,open:false};
    /* la feuille */
    var n=ns[0];if(n){var nx=(n[0]+.5)*S+n[2]*(S/2-.02),nz=(n[1]+.5)*S+n[3]*(S/2-.02),pt=tex(128,160,function(g,w,h){g.fillStyle='#f4eedc';g.fillRect(0,0,w,h);g.fillStyle='rgba(120,90,40,.15)';for(var k=0;k<6;k++)g.fillRect(0,20+k*24,w,2);
        g.fillStyle='#c0392b';g.beginPath();g.arc(w/2,10,6,0,7);g.fill();g.fillStyle='#2a2420';g.font='italic 18px Georgia,serif';g.textAlign='center';g.fillText('coffre :',w/2,52);g.font='bold 40px "Courier New",monospace';g.fillText(code,w/2,104);g.font='14px Georgia,serif';g.fillText('— salle de départ',w/2,140)});
      var pm=new THREE.Mesh(new THREE.PlaneGeometry(.34,.43),new THREE.MeshLambertMaterial({map:pt,side:THREE.DoubleSide}));pm.position.set(nx-n[2]*.01,1.55,nz-n[3]*.01);pm.lookAt(nx-n[2]*5,1.55,nz-n[3]*5);pm.rotation.z+=(R()-.5)*.25;pm.raycast=function(){};scene.add(pm);SECRET.note={x:nx,z:nz}}
    /* le coffre */
    for(var k=0;k<cs.length;k++){var c=cs[k],cx=(c[0]+.5)*S+c[2]*(S/2-.55),cz=(c[1]+.5)*S+c[3]*(S/2-.55),ex=c[2]?.4:.65,ez=c[3]?.4:.65;
      if(colHit(cx-ex,cz-ez)||colHit(cx+ex,cz-ez)||colHit(cx-ex,cz+ez)||colHit(cx+ex,cz+ez)||colHit(cx,cz))continue;
      var g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=Math.atan2(-c[2],-c[3]);var wood=lam({map:TX.planks||null,color:0x8a5a2e}),iron=new THREE.MeshStandardMaterial({color:0x3a3a40,roughness:.4,metalness:.7}),gold=new THREE.MeshStandardMaterial({color:0xe8b531,roughness:.3,metalness:.8});
      var base=new THREE.Mesh(new THREE.BoxGeometry(1.2,.6,.7),wood);base.position.y=.3;g.add(base);[-.5,.5].forEach(function(x){var b=new THREE.Mesh(new THREE.BoxGeometry(.07,.62,.72),iron);b.position.set(x,.3,0);g.add(b)});
      var lid=new THREE.Group();lid.position.set(0,.6,-.35);g.add(lid);var lt=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.2,12,1,false,0,Math.PI),wood);lt.rotation.z=Math.PI/2;lt.rotation.y=Math.PI/2;lt.position.z=.35;lt.scale.set(1,1,.6);lid.add(lt);
      [-.5,.5].forEach(function(x){var b=new THREE.Mesh(new THREE.TorusGeometry(.35,.035,6,12,Math.PI),iron);b.rotation.y=Math.PI/2;b.position.set(x,0,.35);b.scale.set(1,.6,1);lid.add(b)});
      var lk=new THREE.Mesh(new THREE.BoxGeometry(.2,.24,.06),gold);lk.position.set(0,.5,.37);g.add(lk);var pad=new THREE.Mesh(new THREE.PlaneGeometry(.14,.1),new THREE.MeshBasicMaterial({color:0x3fe09a}));pad.position.set(0,.53,.405);g.add(pad);SECRET.pad=pad;
      var glow=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:pwGlow(),color:0xe2361b,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));glow.rotation.x=-Math.PI/2;glow.position.y=.05;g.add(glow);
      g.traverse(function(o){o.raycast=function(){}});scene.add(g);addCol(cx-ex,cz-ez,cx+ex,cz+ez);SECRET.g=g;SECRET.lid=lid;SECRET.glow=glow;SECRET.x=cx-c[2]*1.1;SECRET.z=cz-c[3]*1.1;break}}
  function codeUI(show){if(!UI.code&&cv.parentNode){UI.code=document.createElement('div');UI.code.className='fps-code';cv.parentNode.appendChild(UI.code);
      UI.code.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(b)codeKey(b.dataset.k)})}
    if(!UI.code)return;UI.code.hidden=!show;if(!show)return;var d='';for(var i=0;i<4;i++)d+='<b>'+(codeTyped[i]||'')+'</b>';
    UI.code.innerHTML='<div class="fc-box"><p>Coffre verrouillé · tape le code à 4 chiffres</p><div class="fc-dig">'+d+'</div><div class="fc-pad">'+[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(function(k){return '<button type="button" data-k="'+k+'">'+k+'</button>'}).join('')+'</div><p class="fc-h">Le code est écrit sur une feuille collée à un mur, quelque part sur la carte · Échap pour fermer</p></div>'}
  function openCode(){if(!SECRET||SECRET.open)return;codeOpen=true;shopOpen=true;codeTyped='';keys={};mouseDown=false;aiming=false;setPrompt('');unlock();codeUI(true)}
  function closeCode(){codeOpen=false;shopOpen=false;codeUI(false);keys={};lock()}
  function codeKey(k){if(!codeOpen)return;k=String(k);if(k==='⌫'||k==='Backspace'){codeTyped=codeTyped.slice(0,-1);codeUI(true);return}if(k==='Escape'){closeCode();return}
    if(/^[0-9]$/.test(k)&&codeTyped.length<4){codeTyped+=k;A.tick&&A.tick(880);codeUI(true)}
    if((k==='OK'||k==='Enter'||codeTyped.length===4)&&codeTyped.length===4){if(codeTyped===SECRET.code){closeCode();openChest(true)}else{A.deny();codeTyped='';codeUI(true);var bx=UI.code.querySelector('.fc-box');if(bx){bx.classList.remove('shake');void bx.offsetWidth;bx.classList.add('shake')}}}}
  function openChest(mine,by){if(!SECRET||SECRET.open)return;SECRET.open=true;SECRET.anim=0;if(SECRET.pad)SECRET.pad.material.color.setHex(0xe2361b);
    if(mine){if(coop)net.relay({g:'zchest',n:net.me.name});A.buy();P.guns.laser={mag:999,res:Infinity};if(P.inv.indexOf('laser')<0)P.inv.push('laser');P.laserW=wave;P.gun=null;switchGun('laser');center('PISTOLET LASER');setTimeout(function(){if(UI.centerFr==='PISTOLET LASER')center('')},1800);addFeed('Pistolet laser : tir continu, il disparaît dans 3 vagues')}
    else addFeed((by||'Un pote')+' a ouvert le coffre secret')}
  function secretStep(dt){if(!SECRET||!SECRET.g)return;if(SECRET.open&&SECRET.anim<1){SECRET.anim=Math.min(1,SECRET.anim+dt*1.5);SECRET.lid.rotation.x=-SECRET.anim*1.9;SECRET.glow.material.opacity=Math.sin(SECRET.anim*Math.PI)*.9}
    if(P&&P.guns&&P.guns.laser&&wave>=(P.laserW||0)+3){delete P.guns.laser;P.inv=P.inv.filter(function(k){return k!=='laser'});if(P.gun==='laser'){P.gun=null;switchGun(P.inv[0]||'pistol')}addFeed('Le pistolet laser a disparu');hud()}}
  function buildStand(s){
    var x=(s.cx+.5)*S,z=(s.cy+.5)*S,g=new THREE.Group();g.position.set(x,0,z);if(s.wx||s.wz)g.rotation.y=Math.atan2(-s.wx,-s.wz);s.x=x;s.z=z;addCol(x-S*.46,z-S*.46,x+S*.46,z+S*.46,true);
    /* v105 : armurerie refaite : établi en acier avec plaque « ARMURERIE », bande de danger, râtelier d'armes et lampe */
    if(!TX.shop2)TX.shop2=tex(256,256,function(q,w,h){q.fillStyle='#2e3136';q.fillRect(0,0,w,h);q.fillStyle='#262a2e';for(var y=0;y<h;y+=32)q.fillRect(0,y,w,2);q.fillStyle='#e8b520';q.fillRect(0,h-34,w,34);q.fillStyle='#141210';for(var i=-h;i<w+h;i+=28){q.beginPath();q.moveTo(i,h-34);q.lineTo(i+14,h-34);q.lineTo(i-20,h);q.lineTo(i-34,h);q.fill()}
      q.fillStyle='#f1ece2';q.fillRect(26,74,204,70);q.strokeStyle='#141210';q.lineWidth=5;q.strokeRect(26,74,204,70);q.fillStyle='#e2361b';q.fillRect(26,74,204,12);q.fillStyle='#141210';q.font='400 40px Anton, Impact, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('ARMURERIE',128,118);
      q.fillStyle='#8a8e96';[[10,10],[w-16,10],[10,h-48],[w-16,h-48]].forEach(function(p){q.fillRect(p[0],p[1],6,6)})});
    var counter=new THREE.Mesh(new THREE.BoxGeometry(S*.82,1.05,S*.82),new THREE.MeshStandardMaterial({map:TX.shop2,roughness:.55,metalness:.35}));counter.position.y=.525;g.add(counter);s.counter=counter;
    var rk=new THREE.Group();g.add(rk);var stl=new THREE.MeshStandardMaterial({color:0x1d1f24,roughness:.5,metalness:.5});[-1,1].forEach(function(sx){var po=new THREE.Mesh(new THREE.BoxGeometry(.1,1.6,.1),stl);po.position.set(sx*S*.38,1.9,-S*.36);rk.add(po)});
    var bar=new THREE.Mesh(new THREE.BoxGeometry(S*.84,.12,.14),stl);bar.position.set(0,2.72,-S*.36);rk.add(bar);var peg=new THREE.Mesh(new THREE.BoxGeometry(S*.72,1.2,.04),new THREE.MeshStandardMaterial({color:0x3a3f48,roughness:.8,metalness:.2}));peg.position.set(0,1.95,-S*.38);rk.add(peg);
    var lampM=new THREE.MeshBasicMaterial({color:0xfff0c8});var lmp=new THREE.Mesh(new THREE.BoxGeometry(S*.7,.04,.08),lampM);lmp.position.set(0,2.64,-S*.3);rk.add(lmp);s.lampM=lampM;rk.traverse(function(o){if(o.isMesh)o.castShadow=true});
    var top=new THREE.Mesh(new THREE.BoxGeometry(S*.9,.1,S*.9),lam({color:0x5a3a22}));top.position.y=1.1;g.add(top);s.top=top;
    
    var sign=label([STN[s.tier].toUpperCase(),'E · ACHETER'],STCOL[s.tier]);sign.position.y=3.25;sign.scale.set(2.6,1.02,1);g.add(sign);s.sign=sign;
    var pl=new THREE.PointLight(0xffb070,1.4,11);pl.position.y=2.6;g.add(pl);s.pl=pl;
    scene.add(g);solidMeshes.push(counter);s.g=g;ZO.fondDans(g,[counter,s.top]);styleStand(s);s.pulse=0;
  }
  /* v100 : une armurerie améliorée change de look, comme les armes : violette (niveau 2) puis dorée (niveau 3),
     comptoir et plateau teintés, bandeau lumineux, anneau qui tourne, étoiles au-dessus et armes exposées à la couleur du niveau */
  var STC=[0xffb070,0xa46cf0,0xe8b531,0x3fe0ff];
  function styleStand(s){var t=s.tier||0,g=s.g;if(!g)return;if(s.deco){g.remove(s.deco);s.deco.traverse(function(o){if(o.geometry)o.geometry.dispose()})}var d=new THREE.Group();g.add(d);s.deco=d;s.big=t>=2;s.ring=s.glow=null;
    s.counter.material.color.setHex([0xffffff,0xd2c0ff,0xffe6a0,0xc0f4ff][t]);s.top.material.color.setHex([0x5a3a22,0x4a2f7a,0xb08a2a,0x1f6a80][t]);if(s.pl){s.pl.color.setHex(STC[t]);s.pl.intensity=1.4+t*.5}
    (t>=2?['minigun','ray','launcher']:t===1?['sniper','lmg','rifle']:['pistol','smg','rifle']).forEach(function(ty,i){var gm=buildGun(ty,t?STHEX[t]:0x2b2b30);upDeco(gm,t);gm.scale.setScalar(1.45);gm.rotation.set(0,Math.PI/2,0);gm.position.set(0,1.55+i*.36,-S*.33);d.add(gm)});
    var gm2=buildGun(t>=2?'rocket':t===1?'dmr':'shotgun',t?STHEX[t]:0x2b2b30);upDeco(gm2,t);gm2.scale.setScalar(1.4);gm2.rotation.set(Math.PI/2,0,.5);gm2.position.set(.3,1.13,.2);d.add(gm2);if(s.lampM)s.lampM.color.setHex(t?STHEX[t]:0xfff0c8);
    ZO.fondDans(d,[]);s.pulse=1;if(!t)return;var col=STHEX[t],em=new THREE.MeshBasicMaterial({color:col});
    [[0,.08,S*.42,S*.84,.06,.06],[0,.08,-S*.42,S*.84,.06,.06],[S*.42,.08,0,.06,.06,S*.84],[-S*.42,.08,0,.06,.06,S*.84],[0,1.06,S*.42,S*.84,.05,.05],[0,1.06,-S*.42,S*.84,.05,.05],[S*.42,1.06,0,.05,.05,S*.84],[-S*.42,1.06,0,.05,.05,S*.84]].forEach(function(b){var m=new THREE.Mesh(new THREE.BoxGeometry(b[3],b[4],b[5]),em);m.position.set(b[0],b[1],b[2]);d.add(m)});
    var ring=new THREE.Mesh(new THREE.TorusGeometry(1.15,.04,8,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85}));ring.rotation.x=Math.PI/2;ring.position.y=1.75;d.add(ring);s.ring=ring;
    /* v114 : étoiles du niveau sur une seule plaque nette au-dessus du panneau (avant : un panneau crème par étoile, qui se chevauchaient) */
    var sc0=document.createElement('canvas'),n0=t+1;sc0.width=64+n0*72;sc0.height=96;var sg0=sc0.getContext('2d');sg0.fillStyle='#141210';sg0.fillRect(0,0,sc0.width,96);sg0.fillStyle='#'+new THREE.Color(col).getHexString();sg0.fillRect(0,0,sc0.width,8);sg0.font='400 64px Anton, Impact, sans-serif';sg0.textAlign='center';sg0.textBaseline='middle';for(var k=0;k<n0;k++)sg0.fillText('★',32+36+k*72,56);
    var st=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(sc0),depthWrite:false,fog:false}));st.scale.set(.36*sc0.width/96,.36,1);st.position.set(0,4.05,0);d.add(st)
    var glow=new THREE.Mesh(new THREE.PlaneGeometry(S*1.3,S*1.3),new THREE.MeshBasicMaterial({map:pwGlow(),color:col,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));glow.rotation.x=-Math.PI/2;glow.position.y=.04;d.add(glow);s.glow=glow;
    d.traverse(function(o){o.raycast=function(){}})}
  /* v29 : distributeur de boisson (5000) */
  /* v84 : les boissons sont dans un distributeur collé contre un mur, aux couleurs du pouvoir */
  function perkSpot(taken){var cand=[];OPEN.forEach(function(c){var x=c[0],z=c[1];if(!G[z]||G[z][x]!=='.')return;var zn=zoneOf((x+.5)*S,(z+.5)*S);if(taken[zn])return;
      for(var oy=-1;oy<=1;oy++)for(var ox=-1;ox<=1;ox++){var r=G[z+oy],q=r&&r[x+ox];if(q==='D'||q==='S')return}
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var r=G[z+d[1]];if(r&&r[x+d[0]]==='#')cand.push([x,z,d[0],d[1]])})});
    for(var i=cand.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=cand[i];cand[i]=cand[j];cand[j]=t}
    for(var k=0;k<cand.length;k++){var c=cand[k],dx=c[2],dz=c[3],cx=(c[0]+.5)*S,cz=(c[1]+.5)*S,mx=cx+dx*(S/2-.42),mz=cz+dz*(S/2-.42),ex=dx?.4:.68,ez=dz?.4:.68,fx=mx-dx*1.15,fz=mz-dz*1.15;
      if(colHit(mx-ex,mz-ez)||colHit(mx+ex,mz-ez)||colHit(mx-ex,mz+ez)||colHit(mx+ex,mz+ez)||colHit(mx,mz)||!freeAt(fx,fz,.45))continue;
      if(P&&Math.hypot(fx-P.x,fz-P.z)<9)continue;
      if(PERKS.some(function(q){return Math.hypot(q.x-fx,q.z-fz)<16}))continue;
      return {x:fx,z:fz,mx:mx,mz:mz,dx:dx,dz:dz,ex:ex,ez:ez}}
    return null}
  var PKTX={};
  function perkTex(id){if(PKTX[id])return PKTX[id];var d=PK[id],col='#'+new THREE.Color(d.col).getHexString();
    return PKTX[id]={sign:tex(256,64,function(g,w,h){g.fillStyle='#141210';g.fillRect(0,0,w,h);g.fillStyle=col;g.fillRect(4,4,w-8,h-8);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(4,4,w-8,(h-8)/2);
        g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 30px Anton, Impact, sans-serif';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=6;g.fillText(d.n.toUpperCase(),w/2,h/2+2)}),
      side:tex(64,256,function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,col);gr.addColorStop(1,'#141210');g.fillStyle=gr;g.fillRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.rotate(-Math.PI/2);g.fillStyle='rgba(255,255,255,.85)';g.font='bold 26px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(d.n.toUpperCase(),0,0);g.restore()})}}
  function perkCol(p,on){if(p.mx==null)return;var b=[p.mx-p.ex,p.mz-p.ez,p.mx+p.ex,p.mz+p.ez];
    if(on){addCol(b[0],b[1],b[2],b[3]);return}
    for(var k in COL){COL[k]=COL[k].filter(function(q){return !(q[0]===b[0]&&q[1]===b[1]&&q[2]===b[2]&&q[3]===b[3])})}}
  function buildPerk(p){
    var d=PK[p.id],col='#'+new THREE.Color(d.col).getHexString(),T=perkTex(p.id),g=new THREE.Group();
    var M=function(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.25},o||{}))},body=M(d.col),dark=M(0x18171a,{roughness:.6}),chrome=M(0xd8d8de,{roughness:.25,metalness:.8});
    function B(w,h,dd,m,x,y,z){var b=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),m);b.position.set(x,y,z);g.add(b);return b}
    var mx=p.mx!=null?p.mx:p.x,mz=p.mx!=null?p.mz:p.z;g.position.set(mx,0,mz);if(p.mx!=null)g.rotation.y=Math.atan2(-p.dx,-p.dz);
    B(1.3,2.25,.78,body,0,1.2,0);
    B(.06,2.25,.82,dark,-.66,1.2,0);B(.06,2.25,.82,dark,.66,1.2,0);B(1.38,.1,.86,dark,0,.06,0);
    var sm=new THREE.MeshStandardMaterial({map:T.sign,emissive:0xffffff,emissiveMap:T.sign,emissiveIntensity:.9,roughness:.4});var sg=B(1.36,.42,.86,[dark,dark,dark,dark,sm,dark],0,2.54,0);
    var sdm=new THREE.MeshStandardMaterial({map:T.side,roughness:.5});B(.005,1.6,.6,sdm,-.695,1.25,0).material=sdm;B(.005,1.6,.6,sdm,.695,1.25,0).rotation.y=Math.PI;
    // vitrine éclairée avec des bouteilles alignées
    B(.86,1.34,.04,M(0x0d0d10),-.18,1.42,.37);
    var inner=new THREE.Mesh(new THREE.PlaneGeometry(.78,1.26),new THREE.MeshBasicMaterial({color:new THREE.Color(d.col).lerp(new THREE.Color(0xffffff),.55)}));inner.position.set(-.18,1.42,.392);g.add(inner);
    var bm=new THREE.MeshStandardMaterial({color:d.col,emissive:d.col,emissiveIntensity:.45,roughness:.2,metalness:.1}),capM=M(0xece6da,{roughness:.4});
    for(var r=0;r<3;r++){B(.78,.025,.06,chrome,-.18,1.0+r*.4,.41);for(var c=0;c<4;c++){var bx=-.45+c*.18,by=1.02+r*.4;var bt=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.2,10),bm);bt.position.set(bx,by+.11,.43);g.add(bt);var nk=new THREE.Mesh(new THREE.CylinderGeometry(.018,.04,.07,8),bm);nk.position.set(bx,by+.245,.43);g.add(nk);var cp=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.03,8),capM);cp.position.set(bx,by+.29,.43);g.add(cp)}}
    var glass=new THREE.Mesh(new THREE.PlaneGeometry(.86,1.34),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.16,roughness:.05,metalness:.6,depthWrite:false}));glass.position.set(-.18,1.42,.5);g.add(glass);
    B(.9,.04,.12,chrome,-.18,.73,.42);B(.9,.04,.12,chrome,-.18,2.11,.42);
    // panneau à droite : écran prix, boutons, fente à pièces
    B(.32,1.34,.04,dark,.45,1.42,.4);
    var scr=new THREE.Mesh(new THREE.PlaneGeometry(.24,.12),new THREE.MeshBasicMaterial({color:0x7cff9a}));scr.position.set(.45,1.92,.425);g.add(scr);
    for(var bi=0;bi<6;bi++){var bb=B(.07,.07,.03,new THREE.MeshStandardMaterial({color:d.col,emissive:d.col,emissiveIntensity:.8}),.4+(bi%2)*.1,1.7-Math.floor(bi/2)*.12,.43)}
    B(.08,.14,.03,chrome,.45,1.22,.43);B(.02,.09,.035,dark,.45,1.22,.44);
    // trappe où tombe la bouteille
    B(1.0,.32,.06,dark,-.06,.42,.38);B(.94,.06,.1,chrome,-.06,.6,.42);
    // halo au sol qui pulse
    var glow=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.6),new THREE.MeshBasicMaterial({map:pwGlow(),color:d.col,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending}));glow.rotation.x=-Math.PI/2;glow.position.set(0,.03,.9);g.add(glow);p.glow=glow;
    var sign=label([d.n.toUpperCase(),perkSignTxt(p.id)],col);sign.position.set(0,3.25,0);sign.scale.set(2.1,.82,1);g.add(sign);p.sign=sign;p.signT=perkSignTxt(p.id);
    g.traverse(function(o){o.raycast=function(){}});scene.add(g);p.g=g;ZO.fondDans(g,[p.glow,p.sign]);perkCol(p,true);
  }
  /* v104 : animation de boisson refaite. Main droite qui sort la bouteille, pouce de la main gauche qui fait sauter la capsule,
     on lève la tête pour boire (la vue suit), le liquide descend par gorgées, puis on jette la bouteille et l'arme revient. */
  var drinkG=null,DRK=2.1;
  function drinkModel(colHex){if(drinkG){vscene.remove(drinkG);disposeObj(drinkG)}var g=new THREE.Group(),c=new THREE.Color(colHex),U={};g.userData=U;
    var gl=new THREE.MeshStandardMaterial({color:c.clone().lerp(new THREE.Color(0xffffff),.35),transparent:true,opacity:.42,roughness:.04,metalness:.2,depthWrite:false}),liq=new THREE.MeshStandardMaterial({color:colHex,emissive:colHex,emissiveIntensity:.35,roughness:.25}),
      glove=new THREE.MeshStandardMaterial({color:0x2a2724,roughness:.85}),sl=new THREE.MeshStandardMaterial({color:0x4a5442,roughness:.9}),paper=new THREE.MeshStandardMaterial({color:0xf1ece2,roughness:.7}),ink=new THREE.MeshStandardMaterial({color:colHex,roughness:.5}),metal=new THREE.MeshStandardMaterial({color:0xd0c8b8,metalness:.7,roughness:.3});
    /* main droite + bouteille */
    var R=new THREE.Group();g.add(R);U.R=R;var bot=new THREE.Group();R.add(bot);U.bot=bot;
    var body=new THREE.Mesh(new THREE.CylinderGeometry(.034,.036,.13,18),gl);bot.add(body);
    var lq=new THREE.Mesh(new THREE.CylinderGeometry(.03,.032,.12,18),liq);bot.add(lq);U.liq=lq;
    var foam=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.006,18),new THREE.MeshStandardMaterial({color:0xfff8ec,roughness:.9}));bot.add(foam);U.foam=foam;
    var sh=new THREE.Mesh(new THREE.CylinderGeometry(.022,.034,.03,18),gl);sh.position.y=.08;bot.add(sh);
    var nk=new THREE.Mesh(new THREE.CylinderGeometry(.013,.016,.04,14),gl);nk.position.y=.113;bot.add(nk);
    var lip=new THREE.Mesh(new THREE.TorusGeometry(.014,.003,6,14),gl);lip.rotation.x=Math.PI/2;lip.position.y=.133;bot.add(lip);
    var lb=new THREE.Mesh(new THREE.CylinderGeometry(.0368,.0368,.055,18,1,true),paper);lb.position.y=-.01;bot.add(lb);
    var st=new THREE.Mesh(new THREE.CylinderGeometry(.0372,.0372,.014,18,1,true),ink);st.position.y=-.012;bot.add(st);
    var cap=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.014,12),metal);cap.position.y=.138;bot.add(cap);U.cap=cap;
    var palm=new THREE.Mesh(new THREE.BoxGeometry(.026,.07,.056),glove);palm.position.set(.048,-.015,0);R.add(palm);
    for(var f=0;f<4;f++){var fg=new THREE.Mesh(new THREE.BoxGeometry(.052,.015,.015),glove);fg.position.set(.022,.012-f*.018,.036);R.add(fg)}
    var th=new THREE.Mesh(new THREE.BoxGeometry(.015,.045,.015),glove);th.position.set(.022,.01,-.036);th.rotation.x=.3;R.add(th);
    var arm=new THREE.Mesh(new THREE.CylinderGeometry(.042,.052,.6,10),sl);arm.geometry.translate(0,-.3,0);g.add(arm);U.arm=arm;
    /* main gauche qui débouche */
    var L=new THREE.Group();g.add(L);U.L=L;var lp=new THREE.Mesh(new THREE.BoxGeometry(.03,.07,.06),glove);L.add(lp);var lt=new THREE.Mesh(new THREE.BoxGeometry(.016,.05,.016),glove);lt.position.set(.02,.045,0);L.add(lt);U.thumb=lt;
    var la=new THREE.Mesh(new THREE.CylinderGeometry(.042,.052,.6,10),sl);la.geometry.translate(0,-.3,0);g.add(la);U.larm=la;
    /* capsule qui s'envole (dans le repère de la vue) */
    var fc=new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.014,12),metal);fc.visible=false;g.add(fc);U.fcap=fc;
    g.scale.setScalar(.7);g.visible=false;vscene.add(g);drinkG=g;return g}
  function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function eob(x){x=Math.max(0,Math.min(1,x));var c=1.5;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}
  function lerpK(a,b,k){return a+(b-a)*k}
  var AV=new THREE.Vector3(),AV2=new THREE.Vector3(0,-1,0);
  function armTo(m,h,ex,ey,ez){m.position.set(h.x+.035*Math.sign(ex),h.y-.03,h.z+.02);AV.set(ex-m.position.x,ey-m.position.y,ez-m.position.z).normalize();m.quaternion.setFromUnitVectors(AV2,AV)}
  function drinkStep(){var g=drinkG;if(!g)return;var U=g.userData,u=(performance.now()-P.drinkS)/(DRK*1000);if(u>=1){P.drink=0;g.visible=false;P.drawT=1;P.dTilt=0;return}g.visible=true;
    /* étapes : sortir (0-.16) · décapsuler (.16-.32) · porter à la bouche (.32-.42) · boire (.42-.76) · baisser (.76-.86) · jeter (.86-1) */
    var a=eob(u/.16),b=ease((u-.32)/.1),dn=ease((u-.76)/.1),tw=ease((u-.86)/.14),gu=Math.max(0,Math.min(1,(u-.42)/.34));
    var x=lerpK(.3,.08,a),y=lerpK(-.55,-.16,a),z=lerpK(-.36,-.3,a),rx=0,ry=0,rz=lerpK(.5,.12,a);
    x=lerpK(x,.02,b);y=lerpK(y,-.06,b);z=lerpK(z,-.27,b);rx+=1.7*b;rz=lerpK(rz,.05,b);
    if(gu>0&&gu<1){var sip=Math.sin(gu*Math.PI*6);rx+=gu*.35+Math.max(0,sip)*.06;y+=Math.max(0,sip)*.004}
    x=lerpK(x,.1,dn);y=lerpK(y,-.2,dn);z=lerpK(z,-.3,dn);rx=lerpK(rx,.2,dn);
    if(tw>0){x+=tw*.35;y-=tw*.5;rz-=tw*2.4;rx+=tw*1.2}
    U.R.position.set(x,y,z);U.R.rotation.set(rx,ry,rz);
    /* main gauche : arrive sous la bouteille, le pouce pousse la capsule, puis repart */
    var lin=ease((u-.12)/.08),lout=ease((u-.32)/.08),fl=ease((u-.24)/.05);U.L.visible=lin>0&&lout<1;
    U.L.position.set(lerpK(-.3,x-.045,lin)-lout*.25,lerpK(-.5,y+.05,lin)-lout*.3,z+.01);U.L.rotation.set(0,0,-.4+lin*.4);U.thumb.rotation.z=-fl*1.2;U.thumb.position.y=.045+fl*.012;
    var pop=u>=.27;U.cap.visible=!pop;
    if(pop&&!P.dCap){P.dCap=1;try{A.gulp()}catch(e){}U.fcap.visible=true;U.fv={x:.25,y:.55,z:-.05,px:x,py:y+.1,pz:z,r:0}}
    if(U.fv&&U.fcap.visible){var t2=(u-.27)*DRK;U.fcap.position.set(U.fv.px+U.fv.x*t2,U.fv.py+U.fv.y*t2-1.6*t2*t2,U.fv.pz+U.fv.z*t2);U.fcap.rotation.set(t2*14,0,t2*9);if(t2>.8)U.fcap.visible=false}
    /* avant-bras : partent du bas de l'écran vers chaque main, sans tourner avec la bouteille */
    armTo(U.arm,U.R.position,.32,-.62,.05);armTo(U.larm,U.L.position,-.32,-.62,.05);U.larm.visible=U.L.visible;
    var lv=Math.max(.03,1-gu);U.liq.scale.y=lv;U.liq.position.y=-.06*(1-lv);U.foam.position.y=-.06+.12*lv;U.foam.visible=lv>.05;
    /* la vue suit : on lève un peu la tête en buvant, on la redescend après */
    P.dTilt=(b*(1-dn))*(.16+gu*.1);
    if(!P.drinkFx&&u>.74){P.drinkFx=1;drinkFlash(P.drinkC)}}
  function drinkFlash(col){var host=cv&&cv.parentNode;if(!host)return;if(!UI.dfx){UI.dfx=document.createElement('div');UI.dfx.className='fps-drinkfx';host.appendChild(UI.dfx)}
    UI.dfx.style.setProperty('--c','#'+new THREE.Color(col).getHexString());UI.dfx.classList.remove('on');void UI.dfx.offsetWidth;UI.dfx.classList.add('on');setTimeout(function(){UI.dfx.classList.remove('on')},180)}
  var TH={
    "Sas d'entrée":{w:0xffffff,f:0xffffff,p:'crate'},'Dortoir':{w:0x9fb4d8,f:0x9aa6c0,p:'bed'},'Salle radio':{w:0x9ad4a8,f:0x8a9a8a,p:'rack'},'Infirmerie':{w:0xf6f2ea,f:0xf0f4f6,p:'medbed'},
    'Réserve':{w:0xd0b080,f:0xb09a78,p:'crate'},'Générateur':{w:0xffd060,f:0xa89a60,p:'gen'},'Labo':{w:0x8ae0e8,f:0xa8c4d0,p:'tank'},'Cantine':{w:0xeab494,f:0xd0a088,p:'table'},'Poste de garde':{w:0xa4a488,f:0x8a8a70,p:'sandbag'},
    'Quai de chargement':{w:0xffffff,f:0xffffff,p:'pallet'},'Allée A':{w:0xffa070,f:0xe8d8c8,p:'shelf'},'Allée B':{w:0x7aa8ff,f:0xd0d8e8,p:'shelf'},'Chambre froide':{w:0xc8ecff,f:0xe8f6ff,p:'ice'},'Bureaux':{w:0xe8dcc8,f:0xb8a488,p:'desk'},'Atelier':{w:0xb8b8b8,f:0x9a8a7a,p:'bench'},'Zone de tri':{w:0xa0e090,f:0xd8e8c8,p:'pallet'},'Garage':{w:0x9a9aaa,f:0x707078,p:'car'},'Mezzanine':{w:0xd8a8e8,f:0xe0d0e8,p:'shelf'},
    'Carrefour':{w:0xffffff,f:0xffffff,p:'car'},'Supermarché':{w:0xf0d8c0,f:0xe8e2d4,p:'shelf'},'Station-service':{w:0xf0c878,f:0xd0c8b8,p:'car'},'Commissariat':{w:0xa8bce0,f:0xc0c8d8,p:'desk'},'Hôpital':{w:0xf6f2ea,f:0xf0f4f6,p:'medbed'},
    'Parking':{w:0xa8a8b0,f:0xa0a0aa,p:'car'},'Métro':{w:0xe0e478,f:0xc8c8b8,p:'bench'},'Parc':{w:0xc0d0a8,f:0x9ab080,p:'log'},'Chantier':{w:0xf0b868,f:0xd0b898,p:'pallet'},
    'Place du village':{w:0xffffff,f:0xffffff,p:'crate'},'Verger':{w:0xe0c090,f:0x80b048,p:'hay'},'Ferme':{w:0xd89a68,f:0xb09060,p:'hay'},'Cimetière':{w:0xa0a0a0,f:0x5a6a48,p:'grave'},'Église':{w:0xf0e8d8,f:0xb0aca0,p:'pew'},'Moulin':{w:0xe0d0a8,f:0xc0b080,p:'sack'},'Lavoir':{w:0xa8c8d8,f:0x7a9ab0,p:'well'},'Lisière':{w:0xb0a080,f:0x4a7030,p:'log'},'École':{w:0xf0d488,f:0xc0a070,p:'desk'},
    "Hall d'entrée":{w:0xc86a70,f:0xffffff,p:'statue'},'Grand salon':{w:0x5f9a84,f:0xffffff,p:'sofa'},'Salle à manger':{w:0xd8a050,f:0xf0e0c8,p:'table'},'Cuisine':{w:0xe4ecdc,f:0xd8d8d0,p:'stove'},'Bibliothèque':{w:0x5f8ab8,f:0xd0b898,p:'bookcase'},
    'Galerie des portraits':{w:0xb86050,f:0xffffff,p:'statue'},'Chambres':{w:0x9a8ad0,f:0xe0d0c0,p:'wardrobe'},'Grenier':{w:0xc8a888,f:0xc0a080,p:'crate'},'Crypte':{w:0xa8aebc,f:0x80808a,p:'coffin'},'Garage du manoir':{w:0xc0c4cc,f:0xa0a0a8,p:'crate'},
    'Périphérique':{w:0xd0d0d0,f:0xffffff,p:'car'},'Gare':{w:0xe0c8a8,f:0xd8d0c0,p:'bench'},'Place centrale':{w:0xf0e0c0,f:0xe8e0d0,p:'bench'},'Quartier chinois':{w:0xf0a090,f:0xe0c8b8,p:'crate'},'Stade':{w:0xa8d0a0,f:0x9ab88a,p:'bench'},'Port':{w:0xa0b8d0,f:0xb0b8c0,p:'pallet'},'Pont du fleuve':{w:0xc0c0b8,f:0xc8c8c0,p:'car'}
  };
  /* détails des cartes : néons au plafond (certains clignotent), tuyaux le long des murs, barils, affiches,
     taches au sol et papiers ; poutres et lampes suspendues à l'entrepôt ; lampadaires, rochers et buissons au village */
  var flickMat=null,DTX={};
  function portraitTex(k){var key='pt'+k;if(DTX[key])return DTX[key];return DTX[key]=tex(128,160,function(g,w,h){var bg=['#3a2a1a','#1a2a2a','#2a1a2a','#2a2a1a'][k];g.fillStyle=bg;g.fillRect(0,0,w,h);var gr=g.createRadialGradient(64,70,10,64,80,90);gr.addColorStop(0,'rgba(255,220,170,.25)');gr.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle=['#1a1410','#2a1c14','#101418','#30241a'][k];g.beginPath();g.ellipse(64,150,46,40,0,Math.PI,0);g.fill();g.fillStyle='#c8a888';g.beginPath();g.ellipse(64,72,22,28,0,0,7);g.fill();g.fillStyle=['#2a1a10','#6a4a2a','#1a1a1a','#8a8a80'][k];g.beginPath();g.ellipse(64,52,24,14,0,Math.PI,0);g.fill();
    g.fillStyle='#1a1008';g.fillRect(54,70,5,3);g.fillRect(69,70,5,3);if(k===2){g.fillStyle='#e2361b';g.fillRect(54,70,5,3);g.fillRect(69,70,5,3)}g.strokeStyle='rgba(255,240,200,.12)';for(var i=0;i<20;i++){g.beginPath();var x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*30,y+(Math.random()-.5)*30);g.stroke()}})}
  function rugTex(){if(DTX.rug)return DTX.rug;return DTX.rug=tex(256,176,function(g,w,h){g.fillStyle='#5a1418';g.fillRect(0,0,w,h);g.strokeStyle='#c89a4a';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);g.lineWidth=2;g.strokeRect(22,22,w-44,h-44);g.fillStyle='#2a3a5a';g.beginPath();g.moveTo(w/2,30);g.lineTo(w-50,h/2);g.lineTo(w/2,h-30);g.lineTo(50,h/2);g.closePath();g.fill();g.fillStyle='#c89a4a';g.beginPath();g.arc(w/2,h/2,14,0,7);g.fill();for(var i=0;i<900;i++){g.fillStyle='rgba(0,0,0,'+Math.random()*.2+')';g.fillRect(Math.random()*w,Math.random()*h,2,2)}})}
  function posterTex(kind){if(DTX[kind])return DTX[kind];return DTX[kind]=tex(128,170,function(g,w,h){
    if(kind===0){g.fillStyle='#d8a520';g.fillRect(0,0,w,h);g.fillStyle='#141210';g.beginPath();g.moveTo(w/2,22);g.lineTo(w-18,100);g.lineTo(18,100);g.closePath();g.fill();g.fillStyle='#d8a520';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText('!',w/2,92);g.fillStyle='#141210';g.font='bold 22px sans-serif';g.fillText('DANGER',w/2,140)}
    else if(kind===1){g.fillStyle='#1f7a3a';g.fillRect(0,0,w,h);g.fillStyle='#f1ece2';g.font='bold 24px sans-serif';g.textAlign='center';g.fillText('SORTIE',w/2,50);g.beginPath();g.moveTo(30,100);g.lineTo(80,100);g.lineTo(80,80);g.lineTo(105,112);g.lineTo(80,144);g.lineTo(80,124);g.lineTo(30,124);g.closePath();g.fill()}
    else{g.fillStyle='#f1ece2';g.fillRect(0,0,w,h);g.strokeStyle='#e2361b';g.lineWidth=12;g.beginPath();g.arc(w/2,72,42,0,7);g.stroke();g.beginPath();g.moveTo(w/2-30,42);g.lineTo(w/2+30,102);g.stroke();g.fillStyle='#141210';g.font='bold 18px sans-serif';g.textAlign='center';g.fillText('ACCÈS',w/2,140);g.fillText('INTERDIT',w/2,160)}
    for(var i=0;i<300;i++){g.fillStyle='rgba(0,0,0,'+(Math.random()*.12)+')';g.fillRect(Math.random()*w,Math.random()*h,2,2)}})}
  /* v102 : Métropole de nuit : fenêtres allumées, enseignes néon, lampadaires, flaques — pour ne plus la confondre avec le Centre-ville */
  var NEONS=[['HÔTEL','#ff3b6b'],['BAR','#3bf0ff'],['PHARMACIE','#3bff7a'],['24/7','#ffd23b'],['CINÉ','#ff3bd8'],['RAMEN','#ff5a2a'],['MOTEL','#3b9bff'],['KARAOKÉ','#c43bff'],['TABAC','#ff3b3b'],['ARCADE','#3bffd2'],['PIZZA','#ffa83b'],['CLUB','#ff3bb0']];
  function neonTex(t,col,vert){var c=document.createElement('canvas'),W2=vert?128:512,H2=vert?512:144;c.width=W2;c.height=H2;var g=c.getContext('2d');g.fillStyle='#0c0c14';g.fillRect(0,0,W2,H2);g.strokeStyle=col;g.lineWidth=6;g.shadowColor=col;g.shadowBlur=14;g.strokeRect(10,10,W2-20,H2-20);
    g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';if(vert){var L2=t.length,fs=Math.min(90,440/L2);g.font='400 '+fs+'px Anton, Impact, sans-serif';for(var i=0;i<L2;i++)g.fillText(t[i],W2/2,36+fs*.5+i*(440/L2))}else{g.font='400 '+Math.min(96,900/t.length)+'px Anton, Impact, sans-serif';g.fillText(t,W2/2,H2/2+4)}
    g.shadowBlur=0;g.fillStyle='rgba(255,255,255,.75)';g.font=g.font;var t2=new THREE.CanvasTexture(c);t2.colorSpace=THREE.SRGBColorSpace;return t2}
  function litTex(r){return tex(512,1024,function(g,w,h){g.clearRect(0,0,w,h);var C=['#ffd890','#fff0c8','#ffc070','#9fd8ff','#ffe0a8'];
    for(var fl=0;fl<2;fl++){var y0=90+fl*250;for(var k=0;k<2;k++){if(r()<.45)continue;var wx=60+k*232,ww=160,wh=170,cc=C[Math.floor(r()*C.length)];g.fillStyle=cc;g.globalAlpha=.55+r()*.4;g.fillRect(wx,y0,ww,wh);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(wx+ww/2-3,y0,6,wh);g.fillRect(wx,y0+wh*.38,ww,6);if(r()<.5){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(wx+10+r()*60,y0+wh*.45,30+r()*30,wh*.55)}}}
    var sy=640;if(r()<.8){g.fillStyle=C[Math.floor(r()*C.length)];g.globalAlpha=.42;g.fillRect(24,sy+90,300,60);g.globalAlpha=.2;g.fillRect(24,sy+150,300,h-sy-190);g.globalAlpha=1;g.fillStyle='#000';for(var i=0;i<4;i++){g.fillRect(24+i*75,sy+90,5,h-sy-130);g.fillRect(24,sy+150+i*50,300,4)}}})}
  function neonCity(bwalls,bset,swl,BH,bk,LUM){var r=rng(77),m4=new THREE.Matrix4(),i,k;
    /* enseignes néon sur les façades côté rue (à plat ou en drapeau) */
    var D4=[[1,0],[-1,0],[0,1],[0,-1]],n=0,used={};
    bwalls.forEach(function(p){D4.forEach(function(o,di){var nx=p[0]+o[0],nz=p[1]+o[1];if(bset[bk(nx,nz)]||!G[nz]||G[nz][nx]==null||G[nz][nx]==='#')return;var h=(p[0]*31+p[1]*17+di*7)%3;if(h!==0||used[bk(p[0],p[1])])return;used[bk(p[0],p[1])]=1;
      var nn=NEONS[(n++)%NEONS.length],vert=n%3===0,mt=new THREE.MeshBasicMaterial({map:neonTex(nn[0],nn[1],vert),fog:true}),pl=new THREE.Mesh(new THREE.PlaneGeometry(vert?.9:2.9,vert?3.4:.82),mt),cx=(p[0]+.5)*S,cz=(p[1]+.5)*S,ry=Math.atan2(o[0],o[1]);
      if(vert){pl.position.set(cx+o[0]*(S/2+.6)+(o[1]?S*.36:0),7.6,cz+o[1]*(S/2+.6)+(o[0]?S*.36:0));pl.rotation.y=ry+Math.PI/2;var pl2=pl.clone();pl2.rotation.y+=Math.PI;scene.add(pl2);var br=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.2),lam({color:0x202024}));br.position.set(pl.position.x-o[0]*.5,9.2,pl.position.z-o[1]*.5);br.rotation.y=ry;scene.add(br)}
      else{pl.position.set(cx+o[0]*(S/2+.05),5.75,cz+o[1]*(S/2+.05));pl.rotation.y=ry}scene.add(pl);LUM.push({x:cx+o[0]*(S/2+1),z:cz+o[1]*(S/2+1),r:9,c:nn[1],i:.95})})});
    /* lampadaires au bord des trottoirs + flaque de lumière orange au sol */
    var lamps=swl.filter(function(p){return (p[0]*13+p[1]*7)%11===0}),poleG=new THREE.CylinderGeometry(.07,.1,4.6,6),poleM=lam({color:0x2a2c34}),headM=new THREE.MeshBasicMaterial({color:0xffd9a0});
    var pc=document.createElement('canvas');pc.width=pc.height=128;var pg=pc.getContext('2d'),pr=pg.createRadialGradient(64,64,0,64,64,64);pr.addColorStop(0,'rgba(255,170,80,.55)');pr.addColorStop(.6,'rgba(255,150,60,.18)');pr.addColorStop(1,'rgba(255,140,60,0)');pg.fillStyle=pr;pg.fillRect(0,0,128,128);
    var poolM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(pc),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),poolG=new THREE.PlaneGeometry(7,7);
    lamps.forEach(function(p){LUM.push({x:(p[0]+.5)*S,z:(p[1]+.5)*S,r:14,c:0xffb468,i:1.25})});
    if(lamps.length){var pim=new THREE.InstancedMesh(poleG,poleM,lamps.length),him=new THREE.InstancedMesh(new THREE.BoxGeometry(.7,.14,.32),headM,lamps.length),qim=new THREE.InstancedMesh(poolG,poolM,lamps.length),rq=new THREE.Matrix4().makeRotationX(-Math.PI/2);
      lamps.forEach(function(p,j){var x=(p[0]+.5)*S,z=(p[1]+.5)*S;m4.makeTranslation(x,2.3,z);pim.setMatrixAt(j,m4);m4.makeTranslation(x,4.62,z);him.setMatrixAt(j,m4);m4.makeTranslation(x,.03,z).multiply(rq);qim.setMatrixAt(j,m4)});qim.renderOrder=1;scene.add(pim,him,qim);
      lamps.forEach(function(p){var x=(p[0]+.5)*S,z=(p[1]+.5)*S;addCol(x-.15,z-.15,x+.15,z+.15,true)})}
    /* asphalte mouillé : flaques sombres qui reflètent les néons */
    var qc=document.createElement('canvas');qc.width=256;qc.height=128;var qg=qc.getContext('2d');qg.fillStyle='rgba(14,18,34,.85)';qg.beginPath();qg.ellipse(128,64,124,60,0,0,7);qg.fill();qg.save();qg.clip();['#ff3b6b','#3bf0ff','#ffd23b','#c43bff'].forEach(function(c,j){qg.fillStyle=c;qg.globalAlpha=.28;qg.fillRect(30+j*52,20,14,90)});qg.restore();
    var qm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(qc),transparent:true,depthWrite:false}),pud=[];for(var z=1;z<H-1;z++)for(var x=1;x<W-1;x++){if(G[z][x]!=='.'&&G[z][x]!==' ')continue;if(((x*29+z*41)%17)===0)pud.push([x,z])}
    if(pud.length){var qi=new THREE.InstancedMesh(new THREE.PlaneGeometry(3,1.5),qm,pud.length),rq2=new THREE.Matrix4();pud.forEach(function(p,j){m4.makeTranslation((p[0]+.5)*S,.035,(p[1]+.5)*S).multiply(rq2.makeRotationX(-Math.PI/2)).multiply(new THREE.Matrix4().makeRotationZ((p[0]+p[1])%3));qi.setMatrixAt(j,m4)});qi.renderOrder=1;scene.add(qi)}
    }
  function decorate(style,seed,LUM){
    var R=rng((seed||1)+99),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),pos=new THREE.Vector3(),eu=new THREE.Euler();
    function build(geo,mat,list,solid){if(!list.length)return null;var im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach(function(p,i){eu.set(p[3]||0,p[4]||0,p[5]||0);q.setFromEuler(eu);pos.set(p[0],p[1],p[2]);var s=p[6]||1;sc.set(s,p[7]||s,s);m4.compose(pos,q,sc);im.setMatrixAt(i,m4)});scene.add(im);if(solid)solidMeshes.push(im);return im}
    function open(x,z){return G[z]&&G[z][x]==='.'}function wall(x,z){return G[z]&&G[z][x]==='#'}
    var L={frame:[],sconce:[],flame:[],web:[],rug:[],chand:[],ao:[],lamp:[],flick:[],pipeH:[],pipeV:[],valve:[],b0:[],b1:[],b2:[],blood:[],oil:[],paper:[],p0:[],p1:[],p2:[],beam:[],shade:[],bulb:[],post:[],rock:[],bush:[],flower:[],tuft:[],stripe:[],cone:[]},HALF=Math.PI/2;
    for(var z=1;z<H-1;z++)for(var x=1;x<W-1;x++){
      if(!open(x,z))continue;var cx=(x+.5)*S,cz=(z+.5)*S;
      var nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(o){return wall(x+o[0],z+o[1])});
      if(MAPK==='manoir'){
        /* v113 : manoir : tableaux, appliques à bougies, tapis, toiles d'araignée, sang */
        nb.forEach(function(o){L.ao.push([cx+o[0]*(S/2-.55),cz+o[1]*(S/2-.55),o[0]===1?-Math.PI/2:o[0]===-1?Math.PI/2:o[1]===1?Math.PI:0]);var ry=o[0]===1?-HALF:o[0]===-1?HALF:o[1]===1?Math.PI:0;
          if(R()<.13)L.frame.push([cx+o[0]*(S/2-.06),2.55,cz+o[1]*(S/2-.06),0,ry,0,Math.floor(R()*4)]);
          else if(R()<.1){L.sconce.push([cx+o[0]*(S/2-.12),2.3,cz+o[1]*(S/2-.12),0,ry,0]);L.flame.push([cx+o[0]*(S/2-.2),2.55,cz+o[1]*(S/2-.2)])}
          if(R()<.06)L.web.push([cx+o[0]*(S/2-.3),WH-.35,cz+o[1]*(S/2-.3),0,ry+Math.PI/4,0])});
        if(!nb.length&&(x*3+z*5)%11===0)L.rug.push([cx,.018,cz,-HALF,0,(x+z)%2?0:HALF]);
        if(!nb.length&&(x*7+z*13)%10===0)L.chand.push([cx,WH-.9,cz]);
        if(R()<.04)L.paper.push([cx+(R()-.5)*S*.7,.025,cz+(R()-.5)*S*.7,-HALF,0,R()*6]);
      }else if(style!=='village'&&style!=='ville'){
        if(style==='bunker'&&x%3===1&&z%3===1)(R()<.18?L.flick:L.lamp).push([cx,WH-.04,cz,0,R()<.5?0:HALF,0]);
        nb.forEach(function(o){L.ao.push([cx+o[0]*(S/2-.55),cz+o[1]*(S/2-.55),o[0]===1?-Math.PI/2:o[0]===-1?Math.PI/2:o[1]===1?Math.PI:0])});
        nb.forEach(function(o){var fx=cx+o[0]*(S/2-.2),fz=cz+o[1]*(S/2-.2),ry=o[0]===1?-HALF:o[0]===-1?HALF:o[1]===1?Math.PI:0;
          if(style==='bunker'&&R()<.45){L.pipeH.push([fx,WH-.65,fz,o[0]?HALF:0,0,o[0]?0:HALF]);if(R()<.4)L.pipeH.push([fx,WH-.95,fz,o[0]?HALF:0,0,o[0]?0:HALF,.8])}
          if(R()<.07)L.pipeV.push([fx,WH/2,fz]);
          if(R()<.05)L.valve.push([cx+o[0]*(S/2-.08),1.4,cz+o[1]*(S/2-.08),0,ry,0]);
          if(R()<.06)L['p'+Math.floor(R()*3)].push([cx+o[0]*(S/2-.02),1.9,cz+o[1]*(S/2-.02),0,ry,0]);
          if(R()<.08)L['b'+Math.floor(R()*3)].push([cx+o[0]*(S/2-.75)+(R()-.5),.55,cz+o[1]*(S/2-.75)+(R()-.5),0,R()*6,0])});
        if(R()<.05)L.paper.push([cx+(R()-.5)*S*.7,.025,cz+(R()-.5)*S*.7,-HALF,0,R()*6]);
      }else{
        nb.forEach(function(o){L.ao.push([cx+o[0]*(S/2-.55),cz+o[1]*(S/2-.55),o[0]===1?-Math.PI/2:o[0]===-1?Math.PI/2:o[1]===1?Math.PI:0])});
        if(style==='ville'){
          /* v63 : rue du Centre-ville : marquages au sol, papiers, plots, lampadaires, barils, affiches sur les murs */
          if(!nb.length&&z%7===3&&x%2===0)L.stripe.push([cx,.021,cz,-HALF,0,0]);
          if(!nb.length&&x%7===3&&z%2===0)L.stripe.push([cx,.021,cz,-HALF,0,HALF]);
          if(R()<.07)L.paper.push([cx+(R()-.5)*S*.7,.025,cz+(R()-.5)*S*.7,-HALF,0,R()*6]);
          if(nb.length&&R()<.05)L.cone.push([cx+nb[0][0]*(S/2-.6)+(R()-.5),.35,cz+nb[0][1]*(S/2-.6)+(R()-.5)]);
          if(!nb.length&&(x*5+z*3)%13===0){L.post.push([cx+S*.4,1.6,cz+S*.4]);L.bulb.push([cx+S*.4,3.25,cz+S*.4])}
          if(nb.length&&R()<.06)L['b'+Math.floor(R()*3)].push([cx+nb[0][0]*(S/2-.75),.55,cz+nb[0][1]*(S/2-.75),0,R()*6,0]);
          nb.forEach(function(o){if(R()<.05)L['p'+Math.floor(R()*3)].push([cx+o[0]*(S/2-.02),1.9,cz+o[1]*(S/2-.02),0,o[0]===1?-HALF:o[0]===-1?HALF:o[1]===1?Math.PI:0,0])});
          if(R()<.03)L.bush.push([cx+(R()-.5)*S*.6,.35,cz+(R()-.5)*S*.6,0,R()*6,0,.6+R()*.4,.6]);
        }else{
        if(R()<.03)L.rock.push([cx+(R()-.5)*S*.6,.2,cz+(R()-.5)*S*.6,R(),R()*6,0,.5+R()*.7,.35+R()*.3]);
        if(R()<.06)L.bush.push([cx+(R()-.5)*S*.6,.35,cz+(R()-.5)*S*.6,0,R()*6,0,.7+R()*.5,.6]);
        for(var gt=0;gt<5;gt++){var gx=cx+(R()-.5)*S*.9,gz=cz+(R()-.5)*S*.9;for(var bl2=0;bl2<3;bl2++)L.tuft.push([gx+(R()-.5)*.18,.1,gz+(R()-.5)*.18,(R()-.5)*.5,R()*6,(R()-.5)*.5,.7+R()*.6])}
        if(R()<.05)for(var fl=0;fl<4;fl++)L.flower.push([cx+(R()-.5)*2,.12,cz+(R()-.5)*2,0,0,0,1]);
        if(!nb.length&&(x*5+z*3)%17===0){L.post.push([cx+S*.4,1.6,cz+S*.4]);L.bulb.push([cx+S*.4,3.25,cz+S*.4])}
        if(nb.length&&R()<.05)L['b'+Math.floor(R()*3)].push([cx+nb[0][0]*(S/2-.75),.55,cz+nb[0][1]*(S/2-.75),0,R()*6,0]);
        }
      }
      if(R()<.035)(style==='entrepot'&&R()<.6?L.oil:L.blood).push([cx+(R()-.5)*S*.6,.022+R()*.004,cz+(R()-.5)*S*.6,-HALF,0,R()*6,.5+R()*1.1]);
    }
    if(style==='entrepot'){for(var bz=2;bz<H-1;bz+=4){L.beam.push([W*S/2,WH-.25,(bz+.5)*S]);for(var bx=2;bx<W-1;bx+=5)if(open(bx,bz)){L.shade.push([(bx+.5)*S,WH-.75,(bz+.5)*S]);L.bulb.push([(bx+.5)*S,WH-.92,(bz+.5)*S])}}}
    var NEO0=MAPK==='metropole';L.lamp.forEach(function(p){LUM.push({x:p[0],z:p[2],r:12,c:0xffe3b4,i:.78})});L.flick.forEach(function(p){LUM.push({x:p[0],z:p[2],r:9,c:0xffeccb,i:.3})});
    if(style==='entrepot')L.bulb.forEach(function(p){LUM.push({x:p[0],z:p[2],r:16,c:0xfff0d8,i:.75})});
    L.chand.forEach(function(p){LUM.push({x:p[0],z:p[2],r:15,c:0xffddb4,i:1})});L.flame.forEach(function(p){LUM.push({x:p[0],z:p[2],r:8,c:0xffb878,i:.75})});
    if(NEO0)L.bulb.forEach(function(p){LUM.push({x:p[0],z:p[2],r:11,c:0xffb870,i:1})});
    /* ombre douce au pied des murs */
    if(L.ao.length){var aoIm=new THREE.InstancedMesh(new THREE.PlaneGeometry(S,1.1),new THREE.MeshBasicMaterial({map:TX.ao,transparent:true,depthWrite:false}),L.ao.length),mxA=new THREE.Matrix4(),ryA=new THREE.Matrix4(),rxA=new THREE.Matrix4().makeRotationX(-Math.PI/2);L.ao.forEach(function(a,i){ryA.makeRotationY(a[2]);mxA.makeTranslation(a[0],.026,a[1]).multiply(ryA).multiply(rxA);aoIm.setMatrixAt(i,mxA)});aoIm.renderOrder=1;scene.add(aoIm)}
    /* v56 : touffes d'herbe dans le village */
    if(L.tuft.length)D3.plante(scene,'touffe',L.tuft.filter(function(p,i){return i%(LEG?9:3)===0}).map(function(p){return [p[0],p[2],1+p[6]*.5]}),{loin:2,nv:LEG?1:3});
    var metal=lam({color:0x8fa0b0}),rust=lam({color:0xc0603a});
    if(MAPK==='manoir'){[0,1,2,3].forEach(function(k){var fl=L.frame.filter(function(f){return f[6]===k});if(!fl.length)return;build(new THREE.BoxGeometry(1.3,1.6,.08),lam({color:0x8a6a2a}),fl.map(function(f){return f.slice(0,6)}));build(new THREE.PlaneGeometry(1.06,1.36),new THREE.MeshLambertMaterial({map:portraitTex(k)}),fl.map(function(f){return [f[0]-Math.sin(f[4])*.05,f[1],f[2]-Math.cos(f[4])*.05,0,f[4],0]}))});
      build(new THREE.BoxGeometry(.3,.5,.12),lam({color:0x6a4a1a}),L.sconce);build(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:0xffc060}),L.flame);
      build(new THREE.PlaneGeometry(1.2,1.2),new THREE.MeshBasicMaterial({color:0xd8d4cc,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}),L.web);
      build(new THREE.PlaneGeometry(3.2,2.2),new THREE.MeshLambertMaterial({map:TX.tapis}),L.rug);
      build(new THREE.TorusGeometry(.6,.05,6,16),lam({color:0x6a4a1a}),L.chand.map(function(c){return [c[0],c[1],c[2],Math.PI/2,0,0]}));build(new THREE.CylinderGeometry(.03,.03,.9,6),lam({color:0x2a1a0e}),L.chand.map(function(c){return [c[0],c[1]+.45,c[2]]}));
      build(new THREE.SphereGeometry(.08,8,6),new THREE.MeshBasicMaterial({color:0xffc870}),[].concat.apply([],L.chand.map(function(c){return [0,1,2,3,4,5].map(function(i){return [c[0]+Math.cos(i)*.6,c[1]+.18,c[2]+Math.sin(i)*.6]})})))}
    build(new THREE.BoxGeometry(1.1,.06,.28),new THREE.MeshBasicMaterial({color:0xfff2c8}),L.lamp);
    flickMat=new THREE.MeshBasicMaterial({color:0xfff2c8});build(new THREE.BoxGeometry(1.1,.06,.28),flickMat,L.flick);
    build(new THREE.CylinderGeometry(.09,.09,S,10),metal,L.pipeH);build(new THREE.CylinderGeometry(.11,.11,WH,10),rust,L.pipeV);
    build(new THREE.TorusGeometry(.16,.035,6,14),lam({color:0xc22d16}),L.valve);
    [0x9a2a1a,0x2a4a8a,0x3a6a2a].forEach(function(c,i){build(D3.fut(.4,.4,1.1,20,.05),lam({color:[0xd8452e,0x3f74c8,0x4f9a48][i]}),L['b'+i],true);build(new THREE.TorusGeometry(.405,.022,6,24),lam({color:[0xa8301e,0x2f5698,0x3a7436][i]}),[].concat.apply([],L['b'+i].map(function(p){return [-.19,.19].map(function(d){return [p[0],p[1]+d,p[2],HALF,0,0]})})));L['b'+i].forEach(function(p){addCol(p[0]-.4,p[2]-.4,p[0]+.4,p[2]+.4)})});
    build(new THREE.PlaneGeometry(1.7,1.7),lam({map:TX.sang,transparent:true,depthWrite:false}),L.blood);
    build(new THREE.CircleGeometry(.6,16),new THREE.MeshBasicMaterial({color:0x0c0c0e,transparent:true,opacity:.55,depthWrite:false}),L.oil);
    build(new THREE.PlaneGeometry(.3,.4),lam({color:0xf4f0e6}),L.paper);
    [0,1,2].forEach(function(k){build(new THREE.PlaneGeometry(1.1,1.45),new THREE.MeshLambertMaterial({map:posterTex(k)}),L['p'+k])});
    build(new THREE.BoxGeometry(W*S,.35,.35),lam({color:0x4f86c0}),L.beam);build(new THREE.ConeGeometry(.45,.35,12,1,true),lam({color:0x2a2c30,side:THREE.DoubleSide}),L.shade);
    build(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:0xffe2a0}),L.bulb);build(new THREE.CylinderGeometry(.07,.09,3.2,8),lam({color:0x26282c}),L.post);
    if(L.rock.length)D3.plante(scene,'rocher',L.rock.map(function(p){return [p[0],p[2],p[6]*1.5]}),{loin:2});if(L.bush.length)D3.plante(scene,'buisson',L.bush.map(function(p){return [p[0],p[2],p[6]*1.1]}),{loin:2});
    if(L.flower.length)D3.plante(scene,'fleurs',L.flower.filter(function(p,i){return i%4===0}).map(function(p){return [p[0],p[2],1.2]}),{loin:2,nv:LEG?1:4});
    build(new THREE.PlaneGeometry(1.6,.22),new THREE.MeshBasicMaterial({color:0xe8d27a,transparent:true,opacity:.85,depthWrite:false}),L.stripe);
    if(L.cone.length){build(new THREE.ConeGeometry(.26,.7,12),lam({color:0xff6a1a}),L.cone);build(new THREE.CylinderGeometry(.17,.2,.1,12),lam({color:0xf1ece2}),L.cone.map(function(c){return [c[0],c[1]+.02,c[2]]}));L.cone.forEach(function(c){addCol(c[0]-.25,c[2]-.25,c[0]+.25,c[2]+.25)})}
  }
  function zoneSign(name,col,x,z){var c=document.createElement('canvas');c.width=512;c.height=128;var g=c.getContext('2d');g.fillStyle='#141210';g.fillRect(0,0,512,128);g.fillStyle='#'+new THREE.Color(col).multiplyScalar(.85).getHexString();g.fillRect(0,0,512,14);g.fillRect(0,114,512,14);g.fillStyle='#f1ece2';g.font='400 64px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(name.toUpperCase(),256,68);
    var m=new THREE.Mesh(new THREE.PlaneGeometry(S*1.15,S*.2875),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,Math.min(3.9,WH-.9),z+.2);var fo=new THREE.Mesh(new THREE.BoxGeometry(S*1.15+.12,S*.2875+.12,.2),lam({color:0x3a3a42}));fo.position.set(x,m.position.y,z+.09);scene.add(m,fo)}
  /* objets de décor posés sur les cases « caisse » : ils bloquent comme une caisse, mais changent selon la zone */
  var PM={};function pm(c,o){var k=c+(o?JSON.stringify(o):'');return PM[k]||(PM[k]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})))}
  function prop(kind,seed){
    var g=new THREE.Group(),r=rng(seed+3);
    function B(w,h,d,c,x,y,z,o){var m=new THREE.Mesh(D3.bloc(w,h,d),typeof c==='number'?pm(c,o):c);m.position.set(x,y,z);g.add(m);solidMeshes.push(m);return m}
    function C(r1,r2,h,c,x,y,z,rx,o){var m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,14),typeof c==='number'?pm(c,o):c);m.position.set(x,y,z);if(rx)m.rotation.x=rx;g.add(m);solidMeshes.push(m);return m}
    if(kind==='bed'){[0,1].forEach(function(l){var y=l*1.25;B(1.1,.12,2.3,0x4a4f58,0,.45+y,0);B(1,.2,2.1,0x6a7fa8,0,.62+y,0);B(.8,.12,.4,0xe8e4da,0,.78+y,-.8);B(1,.08,1.2,0x3d4f7a,0,.76+y,.4)});[[-.5,-1.1],[.5,-1.1],[-.5,1.1],[.5,1.1]].forEach(function(p){B(.08,2.1,.08,0x3a3f48,p[0],1.05,p[1])})}
    else if(kind==='rack'){B(1.2,2.3,.9,0x22262c,0,1.15,0);for(var i=0;i<14;i++)B(.06,.04,.02,i%3?0x3cff6e:0xff3b3b,-.45+(i%7)*.15,.5+Math.floor(i/7)*1.1,-.46,{emissive:i%3?0x1a8a3a:0x8a1a1a});B(.9,.5,.06,0x0a1a12,0,1.6,-.46,{emissive:0x0f3a20})}
    else if(kind==='medbed'){B(1,.5,2.1,0xd8dce0,0,.4,0);B(.95,.16,2,0xf4f4f0,0,.72,0);B(.8,.14,.4,0xffffff,0,.86,-.75);C(.03,.03,1.9,0x9aa0a8,.7,.95,-.9);B(.18,.3,.08,0xc8e0f0,.7,1.75,-.9);B(.4,.4,.02,0xe2361b,0,1.1,1.06)}
    else if(kind==='gen'){B(2,1.3,1.3,0xd8a520,0,.65,0);B(2.02,.15,1.32,0x141210,0,.9,0);B(.5,.5,1.32,0x3a3a3a,-.7,.4,0);C(.12,.12,.9,0x555555,.6,1.6,0);B(.12,.12,.12,0xff3b3b,-.6,1.36,0,{emissive:0xaa1010})}
    else if(kind==='tank'){B(1.3,.35,1.3,0x3a4048,0,.17,0);C(.55,.55,1.8,0x8ae0e8,0,1.25,0,0,{transparent:true,opacity:.35,emissive:0x115566});var sp=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),pm(0x6fd16a,{emissive:0x2a8a2a}));sp.position.set(0,1.2,0);g.add(sp);B(1.3,.2,1.3,0x3a4048,0,2.2,0)}
    else if(kind==='table'){B(2.4,.1,1.1,0xb08a60,0,.8,0);[[-1,-.45],[1,-.45],[-1,.45],[1,.45]].forEach(function(p){B(.08,.8,.08,0x5a4a3a,p[0],.4,p[1])});B(2.4,.08,.35,0x8a6a48,0,.45,-.85);B(2.4,.08,.35,0x8a6a48,0,.45,.85);B(.3,.12,.3,0xe8e4da,-.5,.9,0);B(.3,.12,.3,0xe8e4da,.6,.9,.1)}
    else if(kind==='sandbag'){for(var row=0;row<3;row++)for(var sb=0;sb<4-row;sb++){var s=B(.7,.3,.45,0x9a8a60,(sb-(3-row)/2)*.68,.15+row*.29,0);s.rotation.z=(r()-.5)*.1}}
    else if(kind==='pallet'){B(1.6,.15,1.4,0x9a7a50,0,.08,0);var nb=1+Math.floor(r()*3);for(var bx=0;bx<nb;bx++)B(1.4,.55,1.2,bx%2?0xb08a5a:0xa07a4a,0,.43+bx*.56,0)}
    else if(kind==='shelf'){[-1,1].forEach(function(sx){B(.08,2.4,.9,0x2f6fb0,sx*1.1,1.2,0)});for(var sh=0;sh<3;sh++){B(2.3,.06,.9,0xd8a520,0,.3+sh*.85,0);for(var bb=0;bb<3;bb++)if(r()<.75)B(.5,.45,.6,[0xb08a5a,0x6a8ab0,0xc05030][Math.floor(r()*3)],-.75+bb*.75,.56+sh*.85,0)}}
    else if(kind==='ice'){B(1.6,1.6,1.6,0xdff2ff,0,.8,0,{emissive:0x203040});B(.7,.5,.7,0xffffff,.3,1.85,.2,{transparent:true,opacity:.7})}
    else if(kind==='desk'){B(1.6,.08,.8,0x8a6a48,0,.78,0);B(.08,.78,.75,0x5a4a3a,-.75,.39,0);B(.08,.78,.75,0x5a4a3a,.75,.39,0);B(.6,.4,.05,0x141414,0,1.05,-.2,{emissive:0x0a2030});B(.5,.06,.5,0x2a2a2a,0,.45,.6);B(.5,.5,.06,0x2a2a2a,0,.72,.85)}
    else if(kind==='bench'){B(2.2,.12,1,0x6a5a4a,0,.9,0);B(2.1,.85,.9,0x4a4f58,0,.43,0);B(.3,.25,.3,0x3a3f48,.8,1.08,0);B(.5,.3,.3,0xe2361b,-.6,1.11,.1)}
    else if(kind==='car'){var cc=[0xc22d16,0x2f6fb0,0x3a6a3a,0xd8a520][Math.floor(r()*4)];B(1.7,.7,3.2,cc,0,.65,0);B(1.5,.6,1.6,cc,0,1.3,.2);B(1.45,.5,1.55,0x1a2a3a,0,1.32,.2,{emissive:0x050a10});[[-.85,-1.05],[.85,-1.05],[-.85,1.05],[.85,1.05]].forEach(function(p){var w=C(.33,.33,.25,0x141414,p[0],.33,p[1]);w.rotation.z=Math.PI/2})}
    else if(kind==='hay'){var h1=C(.7,.7,1.3,0xd8b850,0,.7,0);h1.rotation.z=Math.PI/2;if(r()<.6){var h2=C(.7,.7,1.3,0xc8a840,0,1.95,0);h2.rotation.z=Math.PI/2}}
    else if(kind==='grave'){B(.8,1.1,.2,0x8a8a8a,0,.55,0);var top=C(.4,.4,.2,0x8a8a8a,0,1.1,0,Math.PI/2);B(1,.12,1.8,0x4a3a2a,0,.06,.8);if(r()<.5){B(.1,.7,.1,0x6a6a6a,.9,.35,-.5);B(.45,.1,.1,0x6a6a6a,.9,.55,-.5)}}
    /* v113 : meubles du manoir */
    else if(kind==='sofa'){var vel=0x6a1c22;B(2.2,.45,.9,vel,0,.32,0);B(2.2,.7,.22,vel,0,.85,-.38);B(.22,.55,.9,vel,-1.05,.62,0);B(.22,.55,.9,vel,1.05,.62,0);B(.9,.14,.7,0x7a2228,-.48,.62,.05);B(.9,.14,.7,0x7a2228,.48,.62,.05);[[-1,-.35],[1,-.35],[-1,.35],[1,.35]].forEach(function(p){B(.1,.12,.1,0x2a1a10,p[0],.06,p[1])});B(.6,.4,.6,0x3a2414,0,.2,1.05);B(.08,.24,.08,0xe8e0c8,0,.52,1.05,{emissive:0x332a10})}
    else if(kind==='bookcase'){B(2,2.6,.5,0x3a2414,0,1.3,0);for(var sh=0;sh<5;sh++){B(1.84,.05,.44,0x2a1a0e,0,.25+sh*.55,.02);for(var bk=0;bk<11;bk++){var bh=.32+r()*.14;B(.13,bh,.32,[0x6a1c22,0x1c3a5a,0x2a4a22,0x8a6a2a,0x4a2a4a][(bk+sh)%5],-.82+bk*.165,.28+sh*.55+bh/2,.05)}}}
    else if(kind==='stove'){B(1.3,.95,.8,0x2a2a2c,0,.48,0);B(1.3,.06,.8,0x5a5a5e,0,.98,0);[[-.3,-.18],[.3,-.18],[-.3,.18],[.3,.18]].forEach(function(p){C(.15,.15,.03,0x141414,p[0],1.02,p[1])});B(.9,.5,.04,0x111111,0,.48,.41);C(.2,.18,.28,0x6a6a70,.3,1.16,-.15);B(.5,1.8,.1,0x3a3a3c,0,2.1,-.35)}
    else if(kind==='wardrobe'){B(1.5,2.3,.7,0x4a2c18,0,1.15,0);B(.7,2.1,.04,0x5a3820,-.37,1.15,.36);B(.7,2.1,.04,0x5a3820,.37,1.15,.36);B(.05,.2,.05,0xc89a4a,-.05,1.2,.4);B(.05,.2,.05,0xc89a4a,.05,1.2,.4);B(1.6,.12,.8,0x3a2210,0,2.36,0)}
    else if(kind==='coffin'){var cw=pm(0x3a2414);var cg=new THREE.Shape();cg.moveTo(-.3,-1.1);cg.lineTo(.3,-1.1);cg.lineTo(.45,.5);cg.lineTo(.3,1.1);cg.lineTo(-.3,1.1);cg.lineTo(-.45,.5);cg.closePath();var cm=new THREE.Mesh(new THREE.ExtrudeGeometry(cg,{depth:.55,bevelEnabled:false}),cw);cm.rotation.x=-Math.PI/2;g.add(cm);solidMeshes.push(cm);B(.06,.04,.7,0xc89a4a,0,.57,.3);B(.4,.04,.06,0xc89a4a,0,.57,.45);B(.9,.5,2.4,0x6a6a70,0,-.24,0)}
    else if(kind==='statue'){C(.5,.6,1,0x8a8a88,0,.5,0);C(.28,.34,1.1,0xb8b4aa,0,1.55,0);var hd=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),pm(0xc0bcb2));hd.position.y=2.3;g.add(hd);solidMeshes.push(hd);B(.9,.12,.18,0xb8b4aa,0,1.95,0)}
    else if(kind==='pew'){B(2.4,.1,.5,0x6a4a2a,0,.5,0);B(2.4,.7,.08,0x6a4a2a,0,.85,.25);B(.08,.5,.5,0x4a3220,-1.15,.25,0);B(.08,.5,.5,0x4a3220,1.15,.25,0)}
    else if(kind==='sack'){[[0,0],[.55,.2],[-.45,.3]].forEach(function(p,i){var s=new THREE.Mesh(new THREE.SphereGeometry(.42,10,8),pm(0xd8c8a0));s.scale.set(1,.75+i*.05,1.2);s.position.set(p[0],.32,p[1]);g.add(s);solidMeshes.push(s)})}
    else if(kind==='well'){C(.9,.95,.8,0x8a8a88,0,.4,0);C(.75,.75,.82,0x2a4a5a,0,.42,0);B(.12,1.8,.12,0x5a3a22,-.85,1.2,0);B(.12,1.8,.12,0x5a3a22,.85,1.2,0);var rf=B(2.1,.1,1.1,0x7a3a22,0,2.15,0);rf.rotation.z=0}
    else if(kind==='log'){for(var lg=0;lg<3;lg++){var l=C(.3,.3,2.2,0x6a4a2a,(lg-1)*.62,.3,0);l.rotation.z=Math.PI/2;l.rotation.y=Math.PI/2}var l2=C(.3,.3,2.2,0x5a3a22,0,.82,0);l2.rotation.z=Math.PI/2;l2.rotation.y=Math.PI/2}
    else{var m=new THREE.Mesh(D3.bloc(S*.8,1.7,S*.8,.05),PM.crate||(PM.crate=lam({map:TX.crate})));m.position.y=.85;m.rotation.y=Math.floor(r()*4)*.2;g.add(m);solidMeshes.push(m)}
    g.rotation.y=Math.floor(r()*4)*Math.PI/2;return g;
  }
  var world0='bunker',VS=.6,STN=['Armurerie','Armurerie avancée','Armurerie lourde','Armurerie d\'élite'],STCOL=['#e2361b','#a46cf0','#e8b531','#3fe0ff'],STHEX=[0,0xa46cf0,0xe8b531,0x3fe0ff];
  /* v103 : l'amélioration N d'une arme demande une armurerie de niveau N (avancée = 1, lourde = 2, d'élite = 3) */
  function upLock(t){var lv=upLv(t||P.gun);return lv<3&&shopStand&&(shopStand.tier||0)<lv+1?lv+1:0}
  function standUnl(t){return t===0?'Sniper, Mitrailleuse, Fusil tactique · amélioration 1 des armes':t===1?'Minigun, Pistolet à rayons, Lance-roquettes, Lance-grenades · amélioration 2 des armes':'Amélioration 3 des armes (niveau max)'}

  /* ---------- Modèles ---------- */
  function box(w,h,d,col,map){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(map?{map:map}:{color:col}))}
  function human(body,skin,opts){
    opts=opts||{};var g=new THREE.Group(),sc=opts.sc||1;
    var legs=[box(.26,.85,.28,0x2c2a26),box(.26,.85,.28,0x2c2a26)];legs.forEach(function(l,i){l.geometry.translate(0,-.42,0);l.position.set(i?.16:-.16,.9,0);g.add(l)});
    var torso=box(.62,.75,.36,body);torso.position.y=1.3;g.add(torso);
    var head=box(.4,.4,.4,skin);head.position.y=1.9;head.userData.head=true;g.add(head);
    if(opts.helmet){var hm=box(.46,.16,.46,body);hm.position.y=2.12;g.add(hm)}
    var arms=[box(.2,.7,.22,body),box(.2,.7,.22,body)];arms.forEach(function(a,i){a.geometry.translate(0,-.33,0);a.position.set(i?.42:-.42,1.62,0);g.add(a)});
    if(opts.zombie){arms[0].rotation.x=arms[1].rotation.x=-Math.PI/2.3}
    if(opts.gun){var gun=box(.1,.14,.7,0x1c1c1e);gun.position.set(.42,1.25,-.38);g.add(gun);arms[1].rotation.x=-1.3;arms[0].rotation.x=-1.1;arms[0].rotation.z=-.5}
    if(opts.eyes){var e1=new THREE.Mesh(new THREE.BoxGeometry(.08,.06,.02),new THREE.MeshBasicMaterial({color:opts.eyes}));e1.position.set(-.09,1.95,-.21);var e2=e1.clone();e2.position.x=.09;g.add(e1);g.add(e2)}
    g.scale.setScalar(sc);g.userData.parts={legs:legs,arms:arms,head:head,torso:torso};
    return g;
  }
  /* ---------- Soldat des joueurs en ligne : casque, gilet, brassard d'équipe, fusil, pseudo ---------- */
  function soldier(team,name,skinTone){
    var tc=new THREE.Color(team),dk=tc.clone().multiplyScalar(.45),g=new THREE.Group(),root=new THREE.Group();g.add(root);
    function L(c){return new THREE.MeshLambertMaterial({color:c})}
    var pants=L(0x3a3a34),boot=L(0x1a1714),shirt=L(tc.clone().multiplyScalar(.75).getHex()),vest=L(dk.getHex()),skin=L(skinTone||0xd9a77c),glove=L(0x232220),helm=L(dk.getHex()),band=new THREE.MeshBasicMaterial({color:team}),black=L(0x141414),strap=L(0x2a2620);
    function m(geo,mat,x,y,z,par){var o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;(par||root).add(o);return o}
    var legs=[-.14,.14].map(function(x){var l=new THREE.Group();l.position.set(x,.95,0);root.add(l);m(new THREE.CapsuleGeometry(.12,.36,3,8),pants,0,-.24,0,l);var kn=m(new THREE.BoxGeometry(.2,.14,.08),black,0,-.47,-.1,l);m(new THREE.CapsuleGeometry(.1,.3,3,8),pants,0,-.62,0,l);m(new THREE.BoxGeometry(.18,.14,.32),boot,0,-.88,-.05,l);return l});
    var torso=new THREE.Group();torso.position.y=1;root.add(torso);
    var body=m(new THREE.CapsuleGeometry(.26,.42,4,12),shirt,0,.38,0,torso);body.scale.set(1.12,1,.75);
    var v=m(new THREE.BoxGeometry(.56,.5,.4),vest,0,.42,0,torso);
    [-.14,0,.14].forEach(function(x){m(new THREE.BoxGeometry(.11,.13,.06),strap,x,.3,-.22,torso)});
    m(new THREE.BoxGeometry(.58,.06,.42),strap,0,.12,0,torso);
    var neck=m(new THREE.CylinderGeometry(.08,.09,.12,8),skin,0,.75,0,torso);
    var head=m(new THREE.SphereGeometry(.2,16,12),skin,0,.95,0,torso);head.scale.set(.95,1.05,1);head.userData.head=true;
    var hm=m(new THREE.SphereGeometry(.235,16,10,0,Math.PI*2,0,Math.PI/2),helm,0,1.0,0,torso);hm.scale.set(1,.85,1.05);m(new THREE.TorusGeometry(.235,.025,6,20),helm,0,1.0,0,torso).rotation.x=Math.PI/2;
    var gog=m(new THREE.BoxGeometry(.34,.08,.06),new THREE.MeshLambertMaterial({color:0x222a33,emissive:0x0a1a2a}),0,1.0,-.19,torso);
    var arms=[-.36,.36].map(function(x,i){var a=new THREE.Group();a.position.set(x,.7,0);torso.add(a);m(new THREE.CapsuleGeometry(.085,.26,3,8),shirt,0,-.18,0,a);var bd=m(new THREE.CylinderGeometry(.095,.095,.07,10),band,0,-.1,0,a);m(new THREE.CapsuleGeometry(.075,.24,3,8),shirt,0,-.46,0,a);m(new THREE.SphereGeometry(.08,8,6),glove,0,-.64,0,a);return a});
    arms[1].rotation.x=-1.25;arms[0].rotation.x=-1.05;arms[0].rotation.z=-.55;
    /* fusil tenu à deux mains */
    var gun=new THREE.Group();gun.position.set(.18,.5,-.42);torso.add(gun);
    m(new THREE.BoxGeometry(.08,.13,.6),black,0,0,0,gun);m(new THREE.CylinderGeometry(.025,.025,.35,8),L(0x2a2a2a),0,.02,-.45,gun).rotation.x=Math.PI/2;m(new THREE.BoxGeometry(.06,.18,.08),black,0,-.14,.05,gun);m(new THREE.BoxGeometry(.07,.1,.22),strap,0,-.02,.36,gun);m(new THREE.BoxGeometry(.05,.06,.14),L(0x111111),0,.1,-.05,gun);
    /* pseudo au-dessus de la tête, à la couleur de l'équipe */
    var c=document.createElement('canvas');c.width=256;c.height=64;var cx=c.getContext('2d');cx.fillStyle='rgba(20,18,16,.8)';cx.fillRect(0,8,256,48);cx.fillStyle='#'+tc.getHexString();cx.fillRect(0,8,10,48);cx.font='700 30px "IBM Plex Mono", monospace';cx.fillStyle='#fff';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(String(name||'').slice(0,12),133,33);
    var tag=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));tag.scale.set(1.3,.32,1);tag.position.y=2.55;tag.renderOrder=5;g.add(tag);
    g.userData.parts={legs:legs,arms:[],head:head,torso:torso};
    return g;
  }
  /* ---------- Zombies : modèle et animations ---------- */
  /* zombies plus réalistes : peau marbrée et veinée, vêtements sales et déchirés, genoux et coudes articulés,
     mains à doigts griffus, visage creusé (orbites, arcade, nez, dents), côtes apparentes chez certains */
  var KITZ=false,ZGEO=null,ZTX=null,BLOBG=null,BLOBM=null,ZOUT=null;
  function zTex(){if(ZTX)return ZTX;ZTX={};
    ZTX.skin=tex(256,256,function(g,w,h){g.fillStyle='#d8d8d0';g.fillRect(0,0,w,h);for(var i=0;i<900;i++){var r=4+Math.random()*22;g.fillStyle='rgba('+(Math.random()<.5?'60,70,50':'120,130,100')+','+(Math.random()*.12)+')';g.beginPath();g.arc(Math.random()*w,Math.random()*h,r,0,7);g.fill()}
      g.strokeStyle='rgba(60,40,70,.35)';g.lineWidth=1.2;for(var v=0;v<26;v++){var x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(var s=0;s<6;s++){x+=(Math.random()-.5)*26;y+=Math.random()*20;g.lineTo(x,y)}g.stroke()}
      for(var b=0;b<14;b++){g.fillStyle='rgba(90,10,10,'+(.25+Math.random()*.4)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,3+Math.random()*12,2+Math.random()*6,Math.random()*3,0,7);g.fill()}
      for(var d=0;d<8;d++){g.fillStyle='rgba(40,50,30,.35)';g.beginPath();g.arc(Math.random()*w,Math.random()*h,8+Math.random()*14,0,7);g.fill()}});
    ZTX.cloth=tex(256,256,function(g,w,h){g.fillStyle='#cfcac0';g.fillRect(0,0,w,h);for(var y=0;y<h;y+=3){g.fillStyle='rgba(0,0,0,'+(Math.random()*.06)+')';g.fillRect(0,y,w,1)}for(var x=0;x<w;x+=3){g.fillStyle='rgba(255,255,255,'+(Math.random()*.05)+')';g.fillRect(x,0,1,h)}
      var gr=g.createLinearGradient(0,h*.5,0,h);gr.addColorStop(0,'rgba(60,45,30,0)');gr.addColorStop(1,'rgba(60,45,30,.45)');g.fillStyle=gr;g.fillRect(0,0,w,h);
      for(var s=0;s<12;s++){g.fillStyle='rgba('+(Math.random()<.6?'100,15,15':'50,40,25')+','+(.3+Math.random()*.4)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,6+Math.random()*26,4+Math.random()*16,Math.random()*3,0,7);g.fill()}
      g.fillStyle='rgba(20,15,12,.85)';for(var t=0;t<7;t++){var tx=Math.random()*w,ty=Math.random()*h;g.beginPath();g.moveTo(tx,ty);g.lineTo(tx+8+Math.random()*14,ty+3);g.lineTo(tx+4,ty+10+Math.random()*12);g.closePath();g.fill()}});
    return ZTX}
  /* v104 : chaque zombie a sa couleur de peau (vert, jaune, rose, gris, noir…), sa taille et ses détails, tirés au sort à partir de son numéro :
     tous les joueurs d'un salon voient exactement le même zombie */
  var ZEYE={spitter:0xc070ff,toxic:0x9cff4a,shocker:0xfff27a,siren:0xff70c0,stone:0xffa030,shadow:0xffffff,leaper:0xff3010,giant:0xffd040,ghoul:0x9fd8ff};
  var SKINP=[0x9aa88a,0x8fb070,0xc8c078,0xd8a0b0,0xa8a8a8,0x6a6a70,0x4a4550,0xa8b098,0xb8a888,0x7a9a6a];
  function zombieModel(type,seed){
    var VV=ZT[type];if(VV&&VV.base){var vm=zombieModel(VV.base,seed);try{zVar(vm,VV,seed)}catch(er){}vm.userData.zt=type;return vm}
    if(ZT[type]&&ZT[type].boss)return bossModel(type,seed);if(type==='spiderling')return spiderModel(seed);
    var R=seed!=null?rng(((seed+1)*7919+31)>>>0):Math.random;
    var T={toxic:{shirt:0x4a5a2a,skin:0x8fc24a,pants:0x3a4028,sc:1},shocker:{shirt:0x3a3a40,skin:0xd8c450,pants:0x2a2a30,sc:1},siren:{shirt:0x6a2a4a,skin:0xe8a8c8,pants:0x3a2a38,sc:.96},stone:{shirt:0x5a5a58,skin:0x9a9a94,pants:0x4a4a48,sc:1.32},shadow:{shirt:0x0e0c10,skin:0x24202a,pants:0x0e0c10,sc:1},leaper:{shirt:0x5a2a20,skin:0xc8705a,pants:0x3a2a28,sc:.94},giant:{shirt:0x5a4a38,skin:0x7a8a60,pants:0x3a3428,sc:2.25},walker:{shirt:0x6a7a58,skin:0x9aa88a,pants:0x4a4a58,sc:1},runner:{shirt:0x8a4a3a,skin:0xa8b098,pants:0x3a3a48,sc:.92},tank:{shirt:0x4a5040,skin:0x7a8a68,pants:0x33333a,sc:1.55},spitter:{shirt:0x6a4a7a,skin:0xa8a8c0,pants:0x3a3848,sc:1},crawler:{shirt:0x5a6a58,skin:0x98a88a,pants:0x4a4a58,sc:.95},exploder:{shirt:0x6a4c2a,skin:0xb0a088,pants:0x3a342e,sc:1},brute:{shirt:0x6a5a4a,skin:0x8a9a78,pants:0x3a3a42,sc:1.95},armored:{shirt:0x3a4250,skin:0x8a9a80,pants:0x2a2e36,sc:1.08},ghoul:{shirt:0x2a2a30,skin:0xb8bccc,pants:0x2a2a30,sc:.86}}[type]||{shirt:0x6a7a58,skin:0x9aa88a,pants:0x4a4a58,sc:1};
    var tx=zTex(),armM=null;
    var base=/^(walker|runner|crawler|tank|armored|spitter|exploder)$/.test(type),skc=new THREE.Color(base&&R()<.75?SKINP[Math.floor(R()*SKINP.length)]:T.skin);skc.offsetHSL((R()-.5)*.08,(R()-.5)*.1,(R()-.5)*.08);
    var shc=new THREE.Color(T.shirt);shc.offsetHSL((R()-.5)*.08,(R()-.5)*.15,(R()-.5)*.1);
    /* v2027 : un seul corps sculpté (zombie3d.js), les pouvoirs s'ajoutent par-dessus */
    var big=type==='tank'||type==='brute'||type==='stone'||type==='giant',zv=type==='siren'?2:Math.floor(R()*4),g=PP.mort({g:big?1:0,fin:/^(runner|ghoul|leaper|shadow)$/.test(type)?1:0,v:zv,h:zv,skin:skc,shirt:shc,pants:T.pants,eye:ZEYE[type]||(R()<.25?0xffd040:0xff4020)});
    var PZ=g.userData.parts,root=PZ.root,torso=PZ.torso,head=PZ.head,jaw=PZ.jaw,elbows=PZ.elbows,peauZ=g.userData.mat,ajouts=[];PP.mort.prepare();
    function mesh(geo,mat,x,y,z,par){var m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);(par||root).add(m);ajouts.push(m);return m}
    if(type==='exploder'){var bm=new THREE.MeshLambertMaterial({color:0xff7a1a,emissive:0xff4a00,emissiveIntensity:.8,map:tx.skin});var bl=mesh(new THREE.SphereGeometry(.3,16,12),bm,0,.28,-.14,torso);bl.scale.set(1.05,.95,.9);for(var vb=0;vb<7;vb++)mesh(new THREE.SphereGeometry(.05+R()*.05,8,6),bm,(R()-.5)*.42,.08+R()*.45,-.3+R()*.05,torso);g.userData.glow=bm}
    if(type==='brute'){var met=new THREE.MeshLambertMaterial({color:0x5a5f66});[-1,1].forEach(function(s){var pl=mesh(new THREE.BoxGeometry(.36,.12,.42),met,s*.5,.8,0,torso);pl.rotation.z=s*.35;for(var sp=0;sp<3;sp++){var spk=mesh(new THREE.ConeGeometry(.04,.16,5),met,s*(.42+sp*.08),.9,(sp-1)*.12,torso);spk.rotation.z=-s*.5}});mesh(new THREE.TorusGeometry(.3,.05,6,16),met,0,.62,0,torso).rotation.x=Math.PI/2}
    if(type==='spitter'){var belly=mesh(new THREE.SphereGeometry(.34,16,12),new THREE.MeshLambertMaterial({color:0x7a5a9a,map:tx.skin}),0,.25,-.12,torso);belly.scale.set(1,.9,.9);mesh(new THREE.SphereGeometry(.08,8,6),new THREE.MeshBasicMaterial({color:0xb05cff}),0,.3,-.43,torso)}
    /* v29 : le Blindé porte un gilet et un casque (vise le visage !), la Goule est pâle et lumineuse */
    if(type==='armored'){armM=new THREE.MeshLambertMaterial({color:0x4f5866});mesh(new THREE.BoxGeometry(.52,.46,.42),armM,0,.42,0,torso);mesh(new THREE.BoxGeometry(.18,.14,.05),new THREE.MeshLambertMaterial({color:0xd8c040}),.1,.5,-.22,torso);[-1,1].forEach(function(s){mesh(new THREE.BoxGeometry(.2,.1,.3),armM,s*.33,.72,0,torso)})}
    if(type==='ghoul'){peauZ.emissive.setHex(0x141a2c)}
    /* v104 : détails des zombies de couleur */
    if(type==='toxic'){var tg=new THREE.MeshLambertMaterial({color:0x9cff4a,emissive:0x4cff1a,emissiveIntensity:.9});for(var pu=0;pu<10;pu++)mesh(new THREE.SphereGeometry(.035+R()*.05,8,6),tg,(R()-.5)*.44,.08+R()*.62,(R()<.6?-1:1)*(.17+R()*.04),torso);g.userData.pulse=tg;
      var can=mesh(new THREE.CylinderGeometry(.09,.09,.26,10),new THREE.MeshLambertMaterial({color:0xd8c020}),.0,.42,.24,torso);can.rotation.z=.2;mesh(new THREE.BoxGeometry(.1,.1,.02),new THREE.MeshBasicMaterial({color:0x141210}),.0,.44,.335,torso)}
    if(type==='shocker'){var mt=new THREE.MeshLambertMaterial({color:0x3a3f48}),el=new THREE.MeshBasicMaterial({color:0xfff27a});var col=mesh(new THREE.TorusGeometry(.12,.035,6,16),mt,0,.79,0,torso);col.rotation.x=Math.PI/2;
      [-1,1].forEach(function(s2){mesh(new THREE.CylinderGeometry(.045,.045,.3,8),mt,s2*.15,.5,.21,torso);for(var cc=0;cc<3;cc++)mesh(new THREE.TorusGeometry(.05,.012,5,10),el,s2*.15,.4+cc*.08,.21,torso).rotation.x=Math.PI/2;mesh(new THREE.SphereGeometry(.05,8,6),el,s2*.15,.68,.21,torso)});g.userData.spark=el;peauZ.emissive.setHex(0x1c1800)}
    if(type==='stone'){var rk=new THREE.MeshLambertMaterial({color:0x7a7a74,flatShading:true});[[.24,.7,.04,.17],[-.24,.72,.04,.16],[0,.52,.2,.21],[0,.28,.19,.17],[.16,.14,-.19,.12],[-.13,.56,-.21,.13],[.2,.4,-.17,.1]].forEach(function(q){var r0=mesh(new THREE.DodecahedronGeometry(q[3]),rk,q[0],q[1],q[2],torso);r0.rotation.set(R()*3,R()*3,0)});g.userData.rk=rk}
    if(type==='shadow'){var fm=[peauZ];peauZ.transparent=true;g.userData.fade=fm;var wisp=new THREE.MeshBasicMaterial({color:0x2a2238,transparent:true,opacity:.45,depthWrite:false});for(var wi=0;wi<6;wi++)mesh(new THREE.SphereGeometry(.12+R()*.1,8,6),wisp,(R()-.5)*.5,R()*.8,(R()-.5)*.4,torso);fm.push(wisp);g.userData.wisp=wisp}
    if(type==='giant'){var belt=new THREE.MeshLambertMaterial({color:0x4a3020});mesh(new THREE.BoxGeometry(.62,.12,.48),belt,0,.08,0,torso);mesh(new THREE.BoxGeometry(.5,.36,.06),new THREE.MeshLambertMaterial({color:0x6a5a3a,map:tx.cloth}),0,-.1,-.24,torso)}
    if(armM){mesh(doux(.4,.17,.39),armM,0,.24,.01,head);mesh(doux(.4,.03,.12),armM,0,.165,-.21,head);[-1,1].forEach(function(s){mesh(doux(.05,.16,.2),armM,s*.195,.1,.05,head)})}
    if(type==='siren')jaw.scale.set(1.15,1,1.4);
    if(type==='stone'){var hp2=mesh(new THREE.DodecahedronGeometry(.14),g.userData.rk,.05,.24,.02,head);hp2.rotation.set(1,2,0)}
    if(type==='giant'){var rock=mesh(new THREE.DodecahedronGeometry(.2),new THREE.MeshLambertMaterial({color:0x7a7066,flatShading:true}),0,-.5,-.06,elbows[1]);rock.visible=false;g.userData.rock=rock}
    BLOBG=BLOBG||new THREE.PlaneGeometry(1,1);BLOBM=BLOBM||new THREE.MeshBasicMaterial({map:TX.blob,transparent:true,depthWrite:false});var blob=new THREE.Mesh(BLOBG,BLOBM);blob.rotation.x=-Math.PI/2;blob.scale.set(big?1.9:1.3,big?1.9:1.3,1);blob.position.y=.03;blob.renderOrder=1;g.add(blob);g.userData.blob=blob;
    /* de loin : moins de triangles, et les petits ajouts sont cachés */
    var det=[],main=[g.userData.peau];ajouts.forEach(function(o){if(o===g.userData.rock){o.castShadow=true;return}var gp=o.geometry.parameters||{};if((gp.radius||0)>=.06||(gp.width||0)>=.14||(gp.height||0)>=.2){o.castShadow=true;main.push(o)}else det.push(o)});
    g.userData.det=det;g.userData.main=main;g.userData.lod=0;
    var szv=base?(.86+R()*.32):(.95+R()*.1);if(base&&R()<.06)szv*=.8;g.scale.setScalar(T.sc*szv);g.userData.szv=szv;
    g.userData.zt=type;if(!KITZ)ZO.eclaire(g.userData.mat);
    return g;
  }
  /* v114 : habillage des variantes : teinte, taille, accessoire, spectre transparent */
  function zVar(g,V,seed){var R=rng(((seed||1)+3)*911),tx=zTex(),col=new THREE.Color(V.col),P0=g.userData.parts||{},hd=P0.head,to=P0.torso;
    var cl=g.userData.coul,mz=g.userData.mat;if(cl){cl.skin.lerp(col,.5);cl.shirt.lerp(col,.6);cl.pants.lerp(col,.35);if(hasTr({tr:V.tr},'ghost')){mz.transparent=true;mz.opacity=.42;mz.depthWrite=false}}
    if(V.rs&&V.rs!==1){g.scale.multiplyScalar(V.rs);g.userData.szv=(g.userData.szv||1)*V.rs}
    var ac=V.ac||0x222222,am=new THREE.MeshLambertMaterial({color:ac}),gm=new THREE.MeshBasicMaterial({color:ac});function add(geo,mat,x,y,z,par){if(!par)return null;var m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);par.add(m);return m}
    var a=V.acc;
    if(a==='helmet'){add(doux(.4,.17,.4),am,0,.235,0,hd);add(doux(.07,.05,.38),am,0,.335,0,hd);add(doux(.44,.03,.5),am,0,.15,-.03,hd)}
    else if(a==='horns'){[-1,1].forEach(function(s){var h=add(new THREE.ConeGeometry(.045,.22,6),am,s*.12,.3,0,hd);if(h)h.rotation.z=-s*.5})}
    else if(a==='hood'){add(doux(.4,.08,.37),am,0,.3,.01,hd);add(doux(.4,.44,.08),am,0,.1,.19,hd);[-1,1].forEach(function(s){add(doux(.05,.42,.3),am,s*.2,.1,.05,hd)})}
    else if(a==='mask'){add(new THREE.BoxGeometry(.2,.13,.04),am,0,.02,-.19,hd)}
    else if(a==='band'){add(doux(.37,.05,.35),am,0,.2,0,hd)}
    else if(a==='ice'){for(var i=0;i<5;i++){var c=add(new THREE.ConeGeometry(.04,.18+R()*.12,4),gm,(R()-.5)*.4,.55+R()*.2,.05+R()*.12,to);if(c)c.rotation.set((R()-.5)*.8,0,(R()-.5)*.8)}}
    else if(a==='glow'){for(var j=0;j<4;j++)add(new THREE.SphereGeometry(.05+R()*.03,8,6),gm,(R()-.5)*.4,.2+R()*.5,-.2,to)}
    else if(a==='spikes'){for(var k=0;k<5;k++){var sp=add(new THREE.ConeGeometry(.04,.16,5),am,(R()-.5)*.3,.25+k*.1,.2,to);if(sp)sp.rotation.x=Math.PI/2}}
    else if(a==='tank'){add(new THREE.CylinderGeometry(.1,.1,.46,10),new THREE.MeshLambertMaterial({color:0xe2361b}),.08,.45,.26,to);add(new THREE.CylinderGeometry(.03,.03,.08,6),am,.08,.72,.26,to)}
    else if(a==='shield'){var sh=add(new THREE.BoxGeometry(.56,.86,.05),new THREE.MeshLambertMaterial({color:0x1a1e26,transparent:true,opacity:.85}),0,.3,-.42,to);add(new THREE.BoxGeometry(.5,.08,.055),new THREE.MeshLambertMaterial({color:0xf1ece2}),0,.5,-.44,to)}
    else if(a==='drum'){var dr=add(new THREE.CylinderGeometry(.2,.2,.18,14),new THREE.MeshLambertMaterial({color:0xf1ece2}),0,.18,-.28,to);if(dr)dr.rotation.x=Math.PI/2;add(new THREE.CylinderGeometry(.205,.205,.04,14),am,0,.18,-.28,to).rotation.x=Math.PI/2}
    else if(a==='cross'){add(new THREE.BoxGeometry(.06,.2,.03),am,0,.52,-.2,to);add(new THREE.BoxGeometry(.2,.06,.03),am,0,.52,-.2,to)}
  }
  /* animations des zombies : démarche boiteuse propre à chacun, coureurs penchés bras en arrière, rampants au sol,
     attaque en deux temps (armé puis griffe), recul quand on les touche, kamikaze qui gonfle avant d'exploser */
  /* v78 : animations des zombies plus vivantes : mouvements lissés (plus de saccades), le corps tourne en douceur,
     trébuchements, tics de la tête, et au repos ils se balancent bras ballants au lieu de rester figés */
  var ZJ=[['root','rotation','x'],['root','rotation','z'],['root','position','y'],['torso','rotation','y'],['head','rotation','x'],['head','rotation','z'],['head','rotation','y']];
  function zAnim(e,dt,mv){var ud0=e.m.userData;if(ud0.boss){bossAnim(e,dt,mv);return}if(ud0.spider){spiderAnim(e,dt,mv);return}var p=ud0.parts;if(!p||!p.root){zAnim0(e,dt,mv);return}
    var ty0=e.m.rotation.y;if(e.ryaw==null)e.ryaw=ty0;var dy=ty0-e.ryaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));e.ryaw+=dy*Math.min(1,dt*(e.type==='runner'?10:6));e.m.rotation.y=e.ryaw;
    var env=e.type!=='crawler';if(env)zSens(p);var lim=[].concat(p.legs||[],p.arms||[],p.knees||[],p.elbows||[]),prev=lim.map(function(o){return [o.rotation.x,o.rotation.z]}),pj=ZJ.map(function(j){var o=p[j[0]];return o?o[j[1]][j[2]]:0});
    zAnim0(e,dt,mv);
    var now=performance.now()/1000,ty=e.type||'walker';
    if(ty!=='crawler'&&!(e.rise<1)){
      /* trébuche de temps en temps */
      e.lurchCd=(e.lurchCd==null?2+Math.random()*6:e.lurchCd)-dt;if(mv&&e.lurchCd<=0&&ty!=='runner'){e.lurch=.7;e.lurchCd=4+Math.random()*7}
      if(e.lurch>0){e.lurch-=dt;var lk=Math.sin((.7-e.lurch)/.7*Math.PI);p.root.rotation.x+=lk*.35;p.head.rotation.x+=lk*.4;if(p.arms[0]){p.arms[0].rotation.x-=lk*.7;p.arms[1].rotation.x-=lk*.5;p.arms[0].rotation.z-=lk*.3;p.arms[1].rotation.z+=lk*.3}}
      /* tic nerveux de la tête */
      e.ticCd=(e.ticCd==null?Math.random()*5:e.ticCd)-dt;if(e.ticCd<=0){e.tic=.25;e.ticCd=2+Math.random()*5;e.ticS=Math.random()<.5?-1:1}
      if(e.tic>0){e.tic-=dt;p.head.rotation.z+=Math.sin(e.tic*40)*.25*e.ticS;p.head.rotation.y=e.ticS*.35*Math.sin(Math.max(0,e.tic)/.25*Math.PI)}else p.head.rotation.y=0;
      /* au repos : bras ballants qui se balancent */
      if(!mv&&!(e.atk>0)&&p.arms[0]){var sw=Math.sin(now*1.7+(e.x||0));p.arms[0].rotation.x=-.35+sw*.12;p.arms[1].rotation.x=-.25-sw*.1;if(p.elbows){p.elbows[0].rotation.x=-.25;p.elbows[1].rotation.x=-.35}p.root.rotation.x=.2+Math.sin(now*.9+(e.z||0))*.05;p.root.rotation.z+=Math.sin(now*.7+(e.x||0))*.06}
    }
    var k=Math.min(1,dt*(ty==='runner'||e.charge>0?22:14));if(e.atk>0)k=Math.min(1,dt*26);
    lim.forEach(function(o,i){o.rotation.x=prev[i][0]+(o.rotation.x-prev[i][0])*k;o.rotation.z=prev[i][1]+(o.rotation.z-prev[i][1])*k});
    ZJ.forEach(function(j,i){var o=p[j[0]];if(o)o[j[1]][j[2]]=pj[i]+(o[j[1]][j[2]]-pj[i])*k});
    zActAnim(e,dt,p);if(env)zSens(p)}
  function zSens(p){p.root.rotation.x*=-1;p.head.rotation.x*=-1;p.jaw.rotation.x*=-1;p.arms.forEach(function(a){a.rotation.x*=-1});p.elbows.forEach(function(a){a.rotation.x*=-1})}
  function zAnim0(e,dt,mv){
    var p=e.m.userData.parts,ty=e.type||'walker',fast=ZFAST[ty]||1;
    if(!e.pers)zPers(e);var PS=e.pers;fast*=PS.gait;if(e.rage>0)fast*=1.35;
    if(e.charge>0)fast*=2.2;
    e.anim=(e.anim||Math.random()*6)+dt*(mv?7*fast:1.5);var s=Math.sin(e.anim),c=Math.cos(e.anim),now=performance.now()/1000;
    var atk=e.atk>0?1-e.atk/.45:0;e.atk=Math.max(0,(e.atk||0)-dt);
    var wind=atk<.45?atk/.45:1,swipe=atk<.45?0:(atk-.45)/.55;
    e.flinch=Math.max(0,(e.flinch||0)-dt);
    if(ty==='crawler'){
      p.root.rotation.x=-1.25+e.flinch*.5;p.root.position.y=.2+(mv?Math.abs(s)*.04:0);p.root.position.z=.85;
      p.legs[0].rotation.x=.3+(mv?s*.15:0);p.legs[1].rotation.x=.5-(mv?s*.12:0);
      p.arms[0].rotation.x=mv?2.6+s*.45:2.7;p.arms[1].rotation.x=mv?2.6-s*.45:2.7;p.arms[0].rotation.z=-.25;p.arms[1].rotation.z=.25;
      if(atk){p.arms[0].rotation.x=3.1-swipe*1.1;p.arms[1].rotation.x=3-swipe*1}
      p.head.rotation.x=1.4;p.head.rotation.z=Math.sin(now*2+e.x)*.25;p.jaw.rotation.x=.2+Math.abs(Math.sin(now*6))*.4;
    }else{
      var amp=(ty==='runner'||ty==='shadow'||ty==='leaper'?.95:.7)*PS.stride*(PS.shuffle?.6:1),lA=amp*(1-e.limp*(e.side>0?1:0)),lB=amp*(1-e.limp*(e.side<0?1:0));
      p.legs[0].rotation.x=mv?s*lA:0;p.legs[1].rotation.x=mv?-s*lB:0;
      p.root.position.y=mv?Math.abs(c)*.05-e.limp*.04*Math.max(0,s*e.side):0;
      if(ty==='runner'||ty==='shadow'){p.arms[0].rotation.x=mv?.5-s*1.1:-1.2;p.arms[1].rotation.x=mv?.5+s*1.1:-1.2}
      else if(ty==='leaper'){p.arms[0].rotation.x=mv?-.4-s*.9:-.6;p.arms[1].rotation.x=mv?-.4+s*.9:-.6}
      else if(PS.arm===2){p.arms[0].rotation.x=.12+s*.38;p.arms[1].rotation.x=.12-s*.38}
      else if(PS.arm===3){var fl=Math.sin(now*9+(e.x||0));p.arms[0].rotation.x=-1.25+fl*.55;p.arms[1].rotation.x=-1.25-fl*.55}
      else if(PS.arm===4){p.arms[0].rotation.x=-1.3+s*.2;p.arms[1].rotation.x=.15+Math.sin(e.anim*.5)*.25}
      else{var reach=e.armUp?-1.5:-1.15;p.arms[0].rotation.x=reach+s*.22;p.arms[1].rotation.x=(e.armUp?-1.45:-.5)-s*.18}
      if(atk){p.arms[0].rotation.x=-2.7+wind*-.2+swipe*2.6;p.arms[1].rotation.x=-2.5+swipe*2.1}
      p.arms[0].rotation.z=-.12+Math.sin(now*2+1)*.08-(PS.arm===3?.35:0);p.arms[1].rotation.z=.12-Math.sin(now*2)*.08+(PS.arm===3||PS.arm===4?.3:0);
      var lean=(ZLEAN[ty]!=null?ZLEAN[ty]:.12)+PS.lean;if(e.charge>0)lean=.55;
      p.root.rotation.x=lean+wind*.15-swipe*.25-e.flinch*1.6;p.root.rotation.z=Math.sin(e.anim*.5)*(ty==='tank'||ty==='brute'?.05:.09)+e.limp*.18*e.side;
      p.head.rotation.z=Math.sin(now*1.3+(e.x||0))*.3+e.limp*.2+PS.tilt;p.head.rotation.x=atk?.35:-.1;p.jaw.rotation.x=.15+Math.abs(Math.sin(now*PS.jaw+(e.z||0)))*.35+(atk?.4:0);
      if(ty==='leaper'){p.root.position.y-=.16;}
    }
    /* genoux qui plient au pas, coudes qui se tendent pour griffer, buste qui tourne avec la marche */
    if(p.knees){var kA,kB,kk=(ty==='runner'||ty==='shadow'?1.35:ty==='brute'||ty==='tank'||ty==='stone'||ty==='giant'?.7:ty==='leaper'?1.5:.95)*(PS.shuffle?.6:1);
      if(ty==='crawler'){kA=-.25;kB=-.5-(mv?Math.abs(s)*.3:0)}else{kA=mv?-(.1+Math.max(0,c)*kk):-.08;kB=mv?-(.1+Math.max(0,-c)*kk):-.08;if(ty==='leaper'){kA-=.5;kB-=.5;p.legs[0].rotation.x+=.35;p.legs[1].rotation.x+=.35}}
      p.knees[0].rotation.x=kA;p.knees[1].rotation.x=kB}
    if(p.elbows){var eA,eB,tw=Math.sin(now*11+(e.x||0))*.05;
      if(ty==='runner'&&mv){eA=-1.35;eB=-1.35}else if(ty==='crawler'){eA=-.4+(mv?s*.4:0);eB=-.4-(mv?s*.4:0)}else{eA=(e.armUp?-.25:-.55)+tw;eB=(e.armUp?-.35:-.85)-tw}
      if(atk){var cock=-1.5*(1-swipe);eA=cock;eB=cock*.85}
      p.elbows[0].rotation.x=eA;p.elbows[1].rotation.x=eB}
    if(ty!=='crawler'&&p.torso){p.torso.rotation.y=mv?s*.14:Math.sin(now*.8+(e.z||0))*.05;p.torso.position.y=1+(mv?0:Math.sin(now*1.6+(e.x||0))*.012)}
    if(ty==='exploder'&&e.m.userData.glow){var fu=e.fuse>0?1-e.fuse/.7:0,pul=.6+Math.sin(now*(fu?30:6))*.4;e.m.userData.glow.emissiveIntensity=pul+fu*2;p.body.scale.set(1+fu*.35,1+fu*.25,1+fu*.4)}
    if(e.kbx||e.kbz){p.root.rotation.z+=(e.kbx||0)*.05}
    /* v113 : vraie sortie de terre : la terre se soulève, une main perce, puis le corps s'arrache du sol en se débattant */
    if(e.rise!==undefined&&e.rise<1){if(!e._rfx){e._rfx=1;riseFx(e.x,e.z,1)}var rk=e.rise;e.rise=Math.min(1,e.rise+dt*.62);var ry=rk<.3?-1.95+(rk/.3)*.55:-1.4+Math.pow((rk-.3)/.7,.55)*1.4;e.m.position.y=ry;
      var shake=(1-rk)*(rk<.3?.04:.1);e.m.rotation.z=Math.sin(now*17+(e.id||0))*shake;
      if(rk<.3){p.arms[0].rotation.x=-3.05+Math.sin(now*11)*.35;p.arms[1].rotation.x=-1.2}else{p.arms[0].rotation.x=-2.6+Math.sin(now*9)*.4;p.arms[1].rotation.x=-2.6-Math.sin(now*9+1)*.4}
      if(Math.random()<dt*7*(1-rk))puff(e.x+(Math.random()-.5)*.9,.05,e.z+(Math.random()-.5)*.9,Math.random()<.5?0x4a3a2a:0x2e251c,1,.7,.8);if(e.rise>=1)e.m.rotation.z=0}
  }
  function animWalk(e,dt,moving){var p=e.m.userData.parts;e.anim=(e.anim||0)+dt*(moving?9:0);var s=Math.sin(e.anim)*.6*(moving?1:0);p.legs[0].rotation.x=s;p.legs[1].rotation.x=-s;if(e.kind==='z'){p.arms[0].rotation.x=-1.35+s*.2;p.arms[1].rotation.x=-1.35-s*.2}}
  /* Armes détaillées : canon vers -z, poignée vers l'origine */
  /* petite boîte aux bords arrondis (pièces d'arme) */
  function doux(w,h,d){var m=Math.min(w,h,d);if(LEG||m<.009)return new THREE.BoxGeometry(w,h,d);return D3.bloc(w*10,h*10,d*10,Math.max(.012,Math.min(.14,m*2.2))).scale(.1,.1,.1)}
  /* mains sculptées, à la peau et à la manche du perso */
  var MAINS={};
  function main3(k,peau,man){var id=k+peau+man+(LEG?'l':'');if(MAINS[id])return MAINS[id];var a=D3.rvb(peau),c=D3.rvb(man),cf=D3.mel(c,[0,0,0],.3),o=[],P,i,y,K=a;
    /* une barre à bords arrondis entre deux points (les mains sont en blocs, comme le perso) */
    function bd(A,B,r){var v=new THREE.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]),l=v.length(),q=PPBlocs.bloc(0,r*2,r*2,l+r*1.5,0,0,0,{r:r*.32}),M=new THREE.Matrix4(),g=new THREE.BufferGeometry(),n=24,co=new Float32Array(72),h;
      M.lookAt(new THREE.Vector3(),v,new THREE.Vector3(0,1,0));M.setPosition((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2);for(h=0;h<n;h++)for(var e=0;e<3;e++)co[h*3+e]=K[e]*(.9+.1*q.a[h]);
      g.setAttribute('position',new THREE.BufferAttribute(q.p,3));g.setAttribute('normal',new THREE.BufferAttribute(q.n,3));g.setAttribute('color',new THREE.BufferAttribute(co,3));g.setIndex(new THREE.BufferAttribute(q.i,1));g.applyMatrix4(M);o.push(g)}
    function f(p,r){for(var i=1;i<p.length;i++)bd(p[i-1],p[i],r*(1-i*.02)*.92)}
    if(k==='d'){for(i=1;i<4;i++){y=.032-i*.024;f([[.03,y,.02],[.042,y,-.022],[.03,y-.001,-.056],[-.006,y-.002,-.062],[-.033,y-.001,-.044],[-.035,y,-.022]],.0128)}
      f([[.03,.03,.02],[.042,.036,-.02],[.038,.04,-.056],[.02,.038,-.082],[.004,.036,-.084]],.0122);f([[.03,.02,.055],[.004,.05,.05],[-.03,.054,.022],[-.04,.05,-.012]],.0158);
      bd([.03,.016,.02],[.028,-.036,.028],.0235);bd([.02,.018,.055],[.024,-.026,.06],.024);P=[[.026,0,.07],[.045,-.034,.135],[.24,-.42,.86]]}
    else if(k==='g'){for(i=0;i<4;i++){y=-.036+i*.0235;f([[-.006,-.062,y],[.032,-.058,y],[.053,-.03,y-.001],[.05,.002,y-.002],[.038,.02,y-.002]],.0126)}f([[-.022,-.062,.03],[-.05,-.04,.014],[-.056,-.006,-.008],[-.05,.018,-.02]],.0152);
      bd([.002,-.066,-.026],[.0,-.068,.034],.021);P=[[-.008,-.072,.045],[-.045,-.108,.1],[-.42,-.5,.76]]}
    else{for(i=0;i<4;i++){y=.03-i*.024;f([[-.03,y,.018],[-.036,y,-.03],[-.012,y-.003,-.07],[.03,y-.005,-.078],[.064,y-.004,-.064]],.0128)}f([[-.026,.03,.045],[-.034,.062,.02],[-.032,.07,-.03]],.0152);bd([-.034,.018,.018],[-.034,-.036,.024],.022);P=[[-.034,-.008,.04],[-.06,-.04,.1],[-.42,-.45,.79]]}
    var L=Math.hypot(P[2][0],P[2][1],P[2][2]),d=P[2].map(function(v){return v/L}),w=P[1],at=function(t){return [w[0]+d[0]*t,w[1]+d[1]*t,w[2]+d[2]*t]},x0=at(.07),x1=at(.5);
    bd(P[0],w,.029);bd(w,x0,.0255);
    K=cf;bd(at(.035),at(.05),.049);K=c;bd(at(.07),x1,.044);
    var nv=0,ni=0,g=new THREE.BufferGeometry();o.forEach(function(q){nv+=24;ni+=q.index.count});var I=new Uint16Array(ni),d0=0,i0=0;['position','normal','color'].forEach(function(N){var A=new Float32Array(nv*3);o.forEach(function(q,t){A.set(q.attributes[N].array,t*72)});g.setAttribute(N,new THREE.BufferAttribute(A,3))});
    o.forEach(function(q){for(var t=0;t<q.index.count;t++)I[i0++]=q.index.array[t]+d0;d0+=24});g.setIndex(new THREE.BufferAttribute(I,1));g.userData.keep=1;g.dispose=function(){};return MAINS[id]=g}
  function buildGun(type,col){
    if(GUNS[type]&&GUNS[type].model){if(col==null||col===0x2b2b30||col===0x2a2724)col=GUNS[type].col;type=GUNS[type].model}
    /* chaque famille d'arme a sa couleur d'origine ; les couleurs achetées passent devant */
    var neuf=col===0x2b2b30||col===0x2a2724||col==null,OR={rifle:0x66734c,shotgun:0x9a5a32,sniper:0x7d8a5a,smg:0x49566b,lmg:0xa08a60,launcher:0x5f7048,minigun:0x59657a,pistol:0x3f4550,magnum:0x8a5230}[type];if(neuf&&OR)col=OR;
    var g=new THREE.Group(),body=new THREE.MeshStandardMaterial({color:new THREE.Color(col).offsetHSL(0,0,neuf?0:.08),roughness:.5,metalness:.15}),steel=new THREE.MeshStandardMaterial({color:0x6a717d,roughness:.34,metalness:.62}),bright=new THREE.MeshStandardMaterial({color:0xc2c8d2,roughness:.24,metalness:.7}),grip=new THREE.MeshStandardMaterial({color:0x2c2b31,roughness:.8});
    function box(w,h,d,x,y,z,mat,rx){var q=new THREE.Mesh(doux(w,h,d),mat);q.position.set(x,y,z);if(rx)q.rotation.x=rx;g.add(q);return q}
    function cyl(r1,r2,len,x,y,z,mat,seg){var q=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,seg&&seg<12?seg:22),mat);q.rotation.x=Math.PI/2;q.position.set(x,y,z);g.add(q);return q}
    function guard(z,y,r){var t=new THREE.Mesh(new THREE.TorusGeometry(r||.045,.008,6,14,Math.PI),steel);t.rotation.set(0,Math.PI/2,Math.PI);t.position.set(0,y,z);g.add(t);box(.012,.03,.01,0,y-.005,z-.005,steel)}
    /* v29 : viseur holographique fin (cadre, verre teinté, réticule), au lieu d'un gros bloc */
    function holo(y,z){var n0=g.children.length;holo2(y,z);g.children.slice(n0).forEach(function(c){c.userData.holo=1})}
    function holo2(y,z){var fr=new THREE.MeshStandardMaterial({color:0x1c1d20,roughness:.5,metalness:.3}),w=.072,hh=.052;box(.034,.016,.1,0,y-hh/2-.014,z,steel);box(.006,hh,.03,-w/2,y,z,fr);box(.006,hh,.03,w/2,y,z,fr);box(w+.006,.008,.04,0,y+hh/2,z,fr);box(w,.006,.03,0,y-hh/2,z,fr);
      var gl=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshBasicMaterial({color:0x8fd4ff,transparent:true,opacity:.16,depthWrite:false}));gl.position.set(0,y,z+.005);g.add(gl);
      var rd=new THREE.Mesh(new THREE.RingGeometry(.006,.009,16),new THREE.MeshBasicMaterial({color:0xff3b1f,transparent:true,opacity:.9,depthWrite:false}));rd.position.set(0,y,z);g.add(rd)}
    /* détails : vis, panneaux et rail cranté */
    function vis(x,y,z){var q=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.004,10),bright);q.rotation.z=Math.PI/2;q.position.set(x,y,z);g.add(q)}
    function flancs(l,y,z0,z1){[-l,l].forEach(function(x){vis(x,y,z0);vis(x,y,z1);box(.004,.026,Math.abs(z1-z0)*.55,x,y,(z0+z1)/2,grip)})}
    function rail(y,z0,z1){box(.034,.016,Math.abs(z1-z0),0,y,(z0+z1)/2,grip);var n=LEG?0:Math.floor(Math.abs(z1-z0)/.03);for(var i=0;i<n;i++)box(.036,.006,.014,0,y+.01,Math.min(z0,z1)+.015+i*.03,steel)}
    if(type==='pistol'){
      var slide=box(.068,.07,.36,0,.045,-.12,steel);for(var i=0;i<5;i++)slide.add((function(z){var q=new THREE.Mesh(new THREE.BoxGeometry(.07,.05,.006),bright);q.position.set(0,.005,.14+z*.012);return q})(i));g.userData.slide=slide;
      g.userData.mag=box(.046,.13,.06,0,-.17,.035,bright,.22);
      box(.06,.05,.27,0,-.005,-.1,body);cyl(.014,.014,.06,0,.04,-.32,bright,10);
      box(.058,.17,.085,0,-.1,.02,grip,.22);box(.062,.12,.006,0,-.1,.065,body,.22);
      guard(-.07,-.035);box(.012,.02,.01,0,.088,-.27,steel);box(.04,.018,.012,0,.088,.04,steel);
    }else if(type==='rifle'){
      box(.08,.1,.38,0,.02,-.12,body);box(.075,.09,.3,0,.02,-.45,steel);for(var v=0;v<4;v++)box(.08,.02,.03,0,.035,-.36-v*.06,grip);
      cyl(.017,.017,.26,0,.03,-.71,bright);cyl(.025,.025,.06,0,.03,-.84,steel);
      var mag=box(.05,.17,.08,0,-.1,-.2,steel,.18);mag.add((function(){var q=new THREE.Mesh(new THREE.BoxGeometry(.05,.06,.08),steel);q.position.set(0,-.1,.03);q.rotation.x=.27;return q})());g.userData.mag=mag;
      box(.055,.15,.07,0,-.09,.04,grip,.3);guard(-.08,-.04);
      box(.07,.08,.26,0,0,.21,body);box(.07,.13,.05,0,-.02,.33,body);box(.045,.035,.2,0,.052,.14,steel);rail(.076,.05,-.58);flancs(.041,.02,.04,-.28);
      g.userData.slide=box(.02,.03,.05,.045,.045,-.05,bright);holo(.1,-.15);
    }else if(type==='shotgun'){
      cyl(.028,.028,.78,0,.035,-.5,steel);cyl(.022,.022,.6,0,-.015,-.43,steel);
      var pump=box(.075,.07,.22,0,-.015,-.46,body);for(var r=0;r<5;r++)box(.078,.072,.012,0,-.015,-.39-r*.035,grip);g.userData.pump=pump;
      box(.085,.11,.24,0,.01,-.04,steel);box(.06,.15,.07,0,-.1,.08,grip,.3);guard(.0,-.05);
      box(.07,.09,.3,0,-.02,.26,body,-.1);flancs(.044,.02,.05,-.13);box(.075,.15,.06,0,-.05,.41,grip);box(.012,.016,.012,0,.07,-.86,bright);
    }else if(type==='magnum'){
      box(.064,.085,.2,0,.035,-.06,steel);cyl(.024,.024,.32,0,.05,-.31,bright);box(.03,.026,.32,0,.078,-.31,steel);
      var drum=cyl(.047,.047,.095,0,.03,-.045,bright,12);for(var f=0;f<6;f++){var fl=new THREE.Mesh(new THREE.BoxGeometry(.012,.096,.012),steel);fl.position.set(Math.cos(f)*.046,0,Math.sin(f)*.046);drum.add(fl)}g.userData.drum=drum;
      box(.05,.075,.13,0,-.018,.03,steel);box(.052,.17,.085,0,-.085,.055,body,.38);guard(-.02,-.035);box(.016,.045,.03,0,.085,.07,steel,-.4);
      box(.01,.03,.012,0,.1,-.46,bright);box(.036,.02,.014,0,.094,.03,steel);
    }else if(type==='smg'){
      box(.075,.1,.32,0,.02,-.1,body);box(.062,.075,.16,0,.02,-.34,steel);for(var sv=0;sv<4;sv++)box(.064,.012,.02,0,.06,-.29-sv*.035,grip);cyl(.015,.015,.1,0,.025,-.47,bright);
      g.userData.mag=box(.042,.2,.06,0,-.15,-.13,steel,.05);box(.05,.14,.065,0,-.09,.03,grip,.25);guard(-.04,-.035);
      box(.016,.016,.32,.025,.0,.2,steel);box(.016,.016,.32,-.025,.0,.2,steel);box(.07,.09,.025,0,-.03,.35,grip);rail(.077,.04,-.24);flancs(.039,.02,.03,-.2);
      holo(.098,-.06);box(.01,.03,.01,0,.085,-.38,bright);g.userData.slide=box(.016,.02,.04,.042,.05,-.02,bright);
    }else if(type==='lmg'){
      box(.1,.13,.42,0,.02,-.1,body);cyl(.023,.023,.6,0,.03,-.6,bright);var hs=box(.075,.055,.4,0,.075,-.46,steel);for(var ho=0;ho<6;ho++){var hole2=new THREE.Mesh(new THREE.BoxGeometry(.077,.02,.025),grip);hole2.position.set(0,0,-.16+ho*.065);hs.add(hole2)}
      g.userData.mag=box(.1,.13,.14,.07,-.09,-.12,new THREE.MeshStandardMaterial({color:0x4f5d33,roughness:.7}));box(.09,.02,.05,.04,.02,-.12,new THREE.MeshStandardMaterial({color:0xc9a030,metalness:.6,roughness:.4}));
      box(.03,.05,.16,0,.13,-.16,grip);box(.06,.15,.075,0,-.09,.06,grip,.3);guard(-.02,-.045);box(.08,.12,.28,0,-.01,.27,body);box(.08,.17,.05,0,-.04,.42,grip);flancs(.052,.03,.08,-.28);rail(.09,.1,-.1);
      holo(.11,.02);box(.01,.045,.01,0,.09,-.86,bright);g.userData.slide=box(.02,.025,.05,.055,.04,-.02,bright);
      [-1,1].forEach(function(s){var leg=box(.012,.22,.012,s*.04,-.1,-.78,steel);leg.rotation.z=s*.25});
    }else if(type==='launcher'){
      cyl(.052,.052,.5,0,.03,-.32,body);cyl(.06,.06,.06,0,.03,-.58,steel);box(.09,.12,.2,0,.0,-.02,steel);
      g.userData.mag=cyl(.085,.085,.16,0,-.02,-.1,steel,10);box(.052,.15,.07,0,-.1,.08,grip,.3);guard(.02,-.05);
      box(.045,.12,.05,0,-.08,-.38,grip,-.12);box(.065,.1,.26,0,-.01,.26,body);box(.055,.08,.12,0,0,.1,steel);box(.07,.15,.04,0,-.04,.4,grip);
      box(.04,.06,.015,0,.115,-.12,bright);box(.012,.04,.012,0,.105,-.52,bright);box(.03,.02,.06,.05,.06,-.1,bright);
    }else if(type==='minigun'){
      box(.13,.15,.34,0,0,-.02,body);flancs(.067,.02,.12,-.15);box(.1,.1,.12,0,0,.2,steel);
      var spin=new THREE.Group();spin.position.set(0,0,-.2);g.add(spin);
      for(var b6=0;b6<6;b6++){var a6=b6/6*Math.PI*2,br=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.62,10),bright);br.rotation.x=Math.PI/2;br.position.set(Math.cos(a6)*.045,Math.sin(a6)*.045,-.3);spin.add(br)}
      [-.08,-.4,-.58].forEach(function(z){var rg=new THREE.Mesh(new THREE.CylinderGeometry(.068,.068,.035,16),steel);rg.rotation.x=Math.PI/2;rg.position.set(0,0,z);spin.add(rg)});g.userData.spin=spin;
      g.userData.mag=box(.12,.16,.16,.1,-.1,0,new THREE.MeshStandardMaterial({color:0x4f5d33,roughness:.7}));
      box(.035,.08,.26,0,.13,-.04,grip);box(.06,.17,.07,0,-.13,.1,grip,.2);box(.045,.12,.05,0,-.1,-.3,grip);box(.03,.03,.04,0,.1,-.16,bright);
    }else if(type==='ray'){
      var glow=new THREE.MeshStandardMaterial({color:0x7dff6a,emissive:0x3cff3c,emissiveIntensity:1.2,roughness:.3}),chrome=new THREE.MeshStandardMaterial({color:0xc8ccd4,roughness:.25,metalness:.7}),red=new THREE.MeshStandardMaterial({color:0xc22d16,roughness:.45});
      var bod=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),red);bod.scale.set(.9,1,1.5);bod.position.set(0,.03,-.06);g.add(bod);
      cyl(.025,.035,.24,0,.04,-.27,chrome);[-.18,-.25,-.32].forEach(function(z){var t=new THREE.Mesh(new THREE.TorusGeometry(.045,.012,8,20),glow);t.position.set(0,.04,z);g.add(t)});
      var tip=new THREE.Mesh(new THREE.SphereGeometry(.03,12,8),glow);tip.position.set(0,.04,-.4);g.add(tip);g.userData.tip=tip;
      box(.05,.15,.075,0,-.1,.05,grip,.3);guard(-.02,-.04);var fin=box(.012,.07,.1,0,.12,.0,chrome);fin.rotation.x=-.3;box(.012,.035,.012,0,.1,-.34,chrome);
      g.userData.mag=cyl(.03,.03,.1,0,-.05,-.12,glow,10);
    }else{
      cyl(.02,.024,.68,0,.04,-.72,steel);cyl(.03,.03,.08,0,.04,-1.07,steel);
      flancs(.039,.02,-.08,-.32);box(.075,.09,.34,0,.02,-.2,body);box(.065,.08,.26,0,.015,-.45,body);
      cyl(.04,.04,.32,0,.13,-.2,steel);cyl(.052,.04,.07,0,.13,-.39,steel);cyl(.046,.04,.06,0,.13,-.02,steel);
      var lens=new THREE.Mesh(new THREE.CircleGeometry(.042,16),new THREE.MeshStandardMaterial({color:0x2a6aa0,emissive:0x0a2040,roughness:.1,metalness:.5}));lens.position.set(0,.13,-.43);lens.rotation.y=Math.PI;g.add(lens);
      box(.02,.05,.02,0,.08,-.26,steel);box(.02,.05,.02,0,.08,-.13,steel);
      var boltG=new THREE.Group();boltG.position.set(.03,.05,-.02);g.add(boltG);var bolt=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,.07),bright);bolt.position.set(.02,0,0);bolt.rotation.y=-.6;boltG.add(bolt);var knob=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),bright);knob.position.set(.045,0,.02);boltG.add(knob);g.userData.bolt=boltG;
      g.userData.mag=box(.05,.09,.09,0,-.06,-.2,steel);box(.055,.14,.07,0,-.09,.05,grip,.25);guard(-.05,-.04);
      box(.07,.1,.34,0,-.02,.26,body,-.08);box(.06,.05,.14,0,.045,.22,body);box(.068,.07,.18,0,.01,.03,body);box(.072,.16,.04,0,-.05,.44,grip);
      [-1,1].forEach(function(s){var leg=box(.012,.012,.22,s*.025,-.02,-.72,steel);leg.rotation.y=s*.05});
    }
    ['slide','mag','pump','bolt'].forEach(function(k){var o=g.userData[k];if(o){o.userData.p0=o.position.clone();o.userData.r0=o.rotation.clone()}});
    g.traverse(function(o){if(o.isMesh)o.castShadow=true});
    return g;
  }
  function gunModel(type,col){return buildGun(type,col)}

  /* ---------- v104 : visée façon Call of Duty ----------
     Chaque arme a son propre organe de visée en 3D : guidons à points lumineux pour les pistolets, point rouge,
     holographique, lunette x3 à chevron, lunette x4, anneau fantôme pour le pompe, hausse à lamelles pour les lanceurs,
     anneau à énergie pour les armes spéciales. En visant, l'arme vient se caler pour que le réticule soit pile au centre. */
  var OPTIC={pistol:'iron',magnum:'iron',revolver:'iron',smg:'reflex',pdw:'reflexg',rifle:'holo',carbine:'reflex',bullpup:'acog',lmg:'acog',minigun:'holo',
    shotgun:'bead',autoshot:'ghost',sniper:'sniper',hunter:'scope',dmr:'scope',launcher:'leaf',rocket:'leaf',ray:'energy',laser:'energy',tesla:'energy'};
  var OPTN={iron:'Guidon',reflex:'Point rouge',reflexg:'Point vert',holo:'Holographique',acog:'Lunette x3',scope:'Lunette x4',sniper:'Lunette x8',bead:'Guidon perle',ghost:'Anneau fantôme',leaf:'Hausse à lamelles',energy:'Viseur à énergie'};
  var RETT={};
  /* flamme au bout du canon : une étoile à pointes, au lieu d'un carré plein */
  var FLAM=null;function flamme(){if(FLAM)return FLAM;var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d'),i;function et(R,r,n,col){g.fillStyle=col;g.beginPath();for(i=0;i<n*2;i++){var a=i/n*Math.PI,l=i%2?r:R*(i%4?.68:1);g.lineTo(64+Math.cos(a)*l,64+Math.sin(a)*l)}g.fill()}
    et(62,20,8,'rgba(255,255,255,.55)');et(46,17,8,'rgba(255,255,255,.95)');FLAM=new THREE.CanvasTexture(c);FLAM.colorSpace=THREE.SRGBColorSpace;return FLAM}
  function retTex(k){if(RETT[k])return RETT[k];var c=document.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d'),m=128;g.lineCap='round';
    function dot(r,col){g.fillStyle=col;g.beginPath();g.arc(m,m,r,0,7);g.fill()}
    if(k==='reflex'||k==='reflexg'){var col=k==='reflex'?'#ff3b1f':'#5dff4a';g.shadowColor=col;g.shadowBlur=14;dot(36,col);g.shadowBlur=0;dot(15,'#fff2e8')}
    else if(k==='holo'){var hc='#ff4a26';g.shadowColor=hc;g.shadowBlur=8;g.strokeStyle=hc;g.lineWidth=9;g.beginPath();g.arc(m,m,74,0,7);g.stroke();g.lineWidth=7;[[0,-1],[0,1],[-1,0],[1,0]].forEach(function(d){g.beginPath();g.moveTo(m+d[0]*70,m+d[1]*70);g.lineTo(m+d[0]*92,m+d[1]*92);g.stroke()});dot(8,hc)}
    else if(k==='acog'){var ac='#ff7a1a';g.strokeStyle='#111';g.lineWidth=4;g.beginPath();g.moveTo(m,m+14);g.lineTo(m,m+120);g.stroke();for(var i=1;i<5;i++){g.beginPath();g.moveTo(m-14+i*2,m+18+i*22);g.lineTo(m+14-i*2,m+18+i*22);g.stroke()}
      g.shadowColor=ac;g.shadowBlur=8;g.fillStyle=ac;g.beginPath();g.moveTo(m,m-2);g.lineTo(m-34,m+42);g.lineTo(m-22,m+42);g.lineTo(m,m+14);g.lineTo(m+22,m+42);g.lineTo(m+34,m+42);g.closePath();g.fill()}
    else if(k==='scope'){g.strokeStyle='#0c0c0c';g.lineWidth=12;[[-1,0],[1,0],[0,-1],[0,1]].forEach(function(d){g.beginPath();g.moveTo(m+d[0]*128,m+d[1]*128);g.lineTo(m+d[0]*56,m+d[1]*56);g.stroke()});g.lineWidth=3;g.beginPath();g.moveTo(m-56,m);g.lineTo(m+56,m);g.moveTo(m,m-56);g.lineTo(m,m+56);g.stroke();for(var j=-3;j<=3;j++)if(j){dot(0,'#000');g.fillStyle='#0c0c0c';g.beginPath();g.arc(m+j*15,m,3.4,0,7);g.arc(m,m+j*15,3.4,0,7);g.fill()}}
    else if(k==='energy'){var ec='#3fe0ff';g.shadowColor=ec;g.shadowBlur=10;g.strokeStyle=ec;g.lineWidth=5;for(var a=0;a<4;a++){g.beginPath();g.arc(m,m,60,a*Math.PI/2+.25,a*Math.PI/2+Math.PI/2-.25);g.stroke()}g.lineWidth=4;[[0,-1],[0,1],[-1,0],[1,0]].forEach(function(d){g.beginPath();g.moveTo(m+d[0]*20,m+d[1]*20);g.lineTo(m+d[0]*38,m+d[1]*38);g.stroke()});dot(5,'#e8fdff')}
    var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;RETT[k]=t;return t}
  /* v107 : vraie vue dans la lunette (bord de lentille, reflet, réticule gravé, point rouge central) */
  function scopeSvg(k){if(k!=='sniper'&&k!=='scope')return '';var o='',L=function(x1,y1,x2,y2,w,c){o+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(c||'#0b0b0b')+'" stroke-width="'+w+'"/>'};
    if(k==='sniper'){[[0,-1],[0,1],[-1,0],[1,0]].forEach(function(d){L(d[0]*100,d[1]*100,d[0]*34,d[1]*34,5)});L(-34,0,34,0,.55);L(0,-34,0,34,.55);
      for(var i=-3;i<=3;i++)if(i){o+='<circle cx="'+i*10+'" cy="0" r="1.25" fill="#0b0b0b"/><circle cx="0" cy="'+i*10+'" r="1.25" fill="#0b0b0b"/>'}
      [14,22,30].forEach(function(y,j){L(-3+j*.6,y,3-j*.6,y,.5)});o+='<text x="5" y="-4" font-size="3.4" font-family="IBM Plex Mono,monospace" fill="#0b0b0b">x8</text>'}
    else{[[0,-1],[0,1],[-1,0],[1,0]].forEach(function(d){L(d[0]*100,d[1]*100,d[0]*26,d[1]*26,4.2)});L(-26,0,-2.4,0,.7);L(2.4,0,26,0,.7);L(0,-26,0,-2.4,.7);L(0,2.4,0,26,.7);
      for(var j=-2;j<=2;j++)if(j){L(j*10,-1.6,j*10,1.6,.6);L(-1.6,j*10,1.6,j*10,.6)}o+='<text x="5" y="-4" font-size="3.4" font-family="IBM Plex Mono,monospace" fill="#0b0b0b">x4</text>'}
    o+='<circle cx="0" cy="0" r="'+(k==='sniper'?1.1:1.4)+'" fill="#ff2a12"/>';
    return '<div class="sc-lens"><svg viewBox="-100 -100 200 200" aria-hidden="true">'+o+'</svg><i class="sc-glare"></i></div>'}
  /* fabrique l'organe de visée sur l'arme (repère de l'arme) ; renvoie le centre de visée {y,z} et la distance à l'œil */
  function addOptic(gun,gt,GD){var k=OPTIC[gt]||'iron',fr=new THREE.MeshStandardMaterial({color:0x1c1d20,roughness:.5,metalness:.35}),mt=new THREE.MeshStandardMaterial({color:0x2e3034,roughness:.4,metalness:.5}),O=new THREE.Group();
    if(k!=='iron'&&k!=='bead'&&k!=='ghost'&&k!=='leaf'&&k!=='sniper')gun.children.forEach(function(c){if(c.userData.holo)c.visible=false});
    var bb=new THREE.Box3();gun.children.forEach(function(c){if(c.visible)bb.expandByObject(c)});var top=bb.max.y,zc=Math.max(bb.min.z+.12,Math.min(bb.max.z-.08,(GD.grip?GD.grip[2]:0)-.16));
    function bx(w,h,d,x,y,z,m){var q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||fr);q.position.set(x,y,z);O.add(q);return q}
    function ret(w,h,tk,z,y,op){var q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:retTex(tk),transparent:true,opacity:op||1,depthWrite:false}));q.position.set(0,y,z);q.renderOrder=5;O.add(q);return q}
    function glass(w,h,z,y,col,op){var q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col||0x9fd8ff,transparent:true,opacity:op||.12,depthWrite:false}));q.position.set(0,y,z);O.add(q);return q}
    var r={y:GD.sight,z:zc,ed:0,k:k};
    if(k==='iron'){var gl=new THREE.MeshBasicMaterial({color:gt==='revolver'?0xffd24a:0x7dff6a});[[0,GD.sight+.004,-.27],[-.012,GD.sight+.004,.04],[.012,GD.sight+.004,.04]].forEach(function(p){var d=new THREE.Mesh(new THREE.SphereGeometry(.0045,8,6),gl);d.position.set(p[0],p[1],p[2]);gun.add(d)});r.y=GD.sight+.004;r.z=0;r.ed=.47;return r}
    if(k==='bead'||k==='sniper'){r.z=0;r.ed=.47;r.y=GD.sight+(k==='bead'?.006:0);return r}
    if(k==='ghost'){var gr=new THREE.Mesh(new THREE.TorusGeometry(.026,.006,8,22),mt);gr.position.set(0,top+.03,zc+.2);O.add(gr);bx(.012,.03,.016,0,top+.008,zc+.2,mt);var fp=new THREE.Mesh(new THREE.SphereGeometry(.006,8,6),new THREE.MeshBasicMaterial({color:0xff7a1a}));fp.position.set(0,top+.03,zc-.3);O.add(fp);bx(.008,.03,.01,0,top+.012,zc-.3,mt);gun.add(O);r.y=top+.03;r.z=zc+.2;r.ed=.2;return r}
    if(k==='leaf'){var cy=top+.05;bx(.006,.07,.006,-.045,top+.035,zc+.05);bx(.006,.07,.006,.045,top+.035,zc+.05);[0,1,2].forEach(function(i){bx(.09,.004,.004,0,top+.03+i*.02,zc+.05,new THREE.MeshBasicMaterial({color:i===1?0xe2361b:0xe8e0cc}))});bx(.004,.03,.004,0,top+.03,zc-.25,mt);gun.add(O);r.y=top+.05;r.z=zc+.05;r.ed=.24;return r}
    if(k==='reflex'||k==='reflexg'){var cy2=top+.034;bx(.03,.012,.07,0,top+.006,zc,mt);bx(.04,.006,.02,0,top+.014,zc+.012);
      /* v109 : fenêtre ronde (plus de vitre carrée), cadre complet et fin, placé plus loin de l'œil pour rentrer en entier à l'écran */
      var hood=new THREE.Mesh(new THREE.TorusGeometry(.027,.0032,10,40),fr);hood.position.set(0,cy2,zc-.01);O.add(hood);
      var lip=new THREE.Mesh(new THREE.TorusGeometry(.0245,.0012,6,40),mt);lip.position.set(0,cy2,zc-.012);O.add(lip);
      bx(.012,cy2-top-.02,.014,-.016,(top+cy2)/2-.012,zc-.01,fr).rotation.z=.35;bx(.012,cy2-top-.02,.014,.016,(top+cy2)/2-.012,zc-.01,fr).rotation.z=-.35;
      var gw=new THREE.Mesh(new THREE.CircleGeometry(.0245,36),new THREE.MeshBasicMaterial({color:k==='reflex'?0xffc2a8:0xc8ffc0,transparent:true,opacity:.07,depthWrite:false}));gw.position.set(0,cy2,zc-.008);O.add(gw);
      ret(.042,.042,k,zc-.006,cy2);gun.add(O);r.y=cy2;r.z=zc;r.ed=.26;return r}
    if(k==='holo'){var cy3=top+.044;bx(.05,.016,.13,0,top+.008,zc,mt);bx(.008,.058,.05,-.04,cy3,zc-.02);bx(.008,.058,.05,.04,cy3,zc-.02);bx(.088,.01,.06,0,cy3+.031,zc-.02);bx(.084,.016,.04,0,cy3-.03,zc+.03);bx(.03,.03,.04,.028,top+.024,zc+.05,mt);
      glass(.072,.056,zc-.03,cy3,0x9fd8ff,.1);ret(.05,.05,'holo',zc-.028,cy3);gun.add(O);r.y=cy3;r.z=zc+.03;r.ed=.21;return r}
    if(k==='energy'){var cy4=top+.046,em=new THREE.MeshBasicMaterial({color:0x3fe0ff});var ri=new THREE.Mesh(new THREE.TorusGeometry(.036,.005,8,30),em);ri.position.set(0,cy4,zc);O.add(ri);bx(.012,.04,.02,0,top+.02,zc,mt);ret(.06,.06,'energy',zc+.002,cy4,.95);gun.add(O);r.y=cy4;r.z=zc;r.ed=.2;return r}
    if(k==='acog'||k==='scope'){var L=k==='acog'?.15:.3,R0=k==='acog'?.024:.021,cy5=top+(k==='acog'?.05:.048);
      var tube=new THREE.Mesh(new THREE.CylinderGeometry(R0,R0,L,20,1,true),new THREE.MeshStandardMaterial({color:0x1c1d20,roughness:.5,metalness:.35,side:THREE.DoubleSide}));tube.rotation.x=Math.PI/2;tube.position.set(0,cy5,zc);O.add(tube);
      var bell=new THREE.Mesh(new THREE.CylinderGeometry(R0*1.45,R0,.05,20,1,true),tube.material);bell.rotation.x=Math.PI/2;bell.position.set(0,cy5,zc-L/2-.02);O.add(bell);
      var eye=new THREE.Mesh(new THREE.CylinderGeometry(R0*1.25,R0*1.25,.04,20,1,true),tube.material);eye.rotation.x=Math.PI/2;eye.position.set(0,cy5,zc+L/2);O.add(eye);
      [-.3,.3].forEach(function(f){bx(.03,cy5-top,.024,0,(top+cy5)/2-.004,zc+f*L,mt)});if(k==='scope'){var tur=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.022,12),mt);tur.position.set(0,cy5+R0+.008,zc);O.add(tur);var tu2=tur.clone();tu2.rotation.z=Math.PI/2;tu2.position.set(R0+.008,cy5,zc);O.add(tu2)}
      glass(R0*2.4,R0*2.4,zc-L/2-.04,cy5,0x6ab4ff,.08);var lens=new THREE.Mesh(new THREE.CircleGeometry(R0*1.2,24),new THREE.MeshBasicMaterial({map:retTex(k==='acog'?'acog':'scope'),transparent:true,depthWrite:false}));lens.position.set(0,cy5,zc+L/2+.019);lens.renderOrder=5;O.add(lens);
      var tint=new THREE.Mesh(new THREE.CircleGeometry(R0*1.2,24),new THREE.MeshBasicMaterial({color:0x2a4a6a,transparent:true,opacity:.05,depthWrite:false}));tint.position.set(0,cy5,zc+L/2+.018);O.add(tint);
      gun.add(O);r.y=cy5;r.z=zc+L/2+.02;r.ed=k==='acog'?.1:.1;return r}
    return r}
  /* ---------- v105 : chaque amélioration change vraiment le look de l'arme ----------
     ★ : bandes lumineuses bleues · ★★ : bandes violettes, anneaux d'énergie au canon, viseur lumineux · ★★★ : arme dorée,
     lignes d'énergie qui pulsent. La flamme du canon et la traînée des balles prennent la couleur du niveau. */
  var UPGL=[0xffd27a,0x5aa8ff,0xb77cff,0xffc83a];
  function upDeco(gun,lv){if(!lv)return;var col=UPGL[lv],bb=new THREE.Box3().setFromObject(gun),sz=new THREE.Vector3(),c=new THREE.Vector3();bb.getSize(sz);bb.getCenter(c);var glow=[],L=sz.z*.34;
    function strip(x,y,z,w,h,d){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.95}));m.position.set(x,y,z);gun.add(m);glow.push(m.material);return m}
    [-1,1].forEach(function(sd){strip(c.x+sd*(sz.x/2+.002),c.y+sz.y*.08,c.z-sz.z*.12,.006,.012,L);if(lv>=2)strip(c.x+sd*(sz.x/2+.002),c.y-sz.y*.12,c.z-sz.z*.08,.006,.008,L*.6)});
    if(lv>=2){for(var i=0;i<3;i++){var r=new THREE.Mesh(new THREE.TorusGeometry(.034+i*.002,.006,6,18),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9}));r.position.set(c.x,c.y+sz.y*.2,bb.min.z+.06+i*.05);gun.add(r);glow.push(r.material)}strip(c.x,bb.max.y+.004,c.z,.012,.004,L*.8)}
    if(lv>=3){gun.traverse(function(o){if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial&&glow.indexOf(o.material)<0){var mc=o.material.color,lum=mc.r+mc.g+mc.b;o.material=o.material.clone();if(lum<.9){o.material.color.setHex(0x2a2218);o.material.metalness=.7;o.material.roughness=.3}else{o.material.color.setHex(0xd8a632);o.material.metalness=.85;o.material.roughness=.22}}})}
    gun.userData.upGlow=glow;gun.userData.upLv=lv}
  function upPulse(gun){var gl=gun&&gun.userData.upGlow;if(!gl)return;var t=performance.now()/1000,lv=gun.userData.upLv;gl.forEach(function(m,i){m.opacity=lv>=3?.55+.45*Math.abs(Math.sin(t*3+i*.7)):.85+.15*Math.sin(t*2+i)})}
  /* ---------- v105 : armes en 3D dans l'armurerie et l'inventaire (rendu une fois, gardé en mémoire) ---------- */
  var THR=null,THS=null,THC=null,THUMB={};
  function gunThumb(t,lv){lv=lv||0;var key=t+'|'+lv+'|'+(skins.gun||0);if(THUMB[key])return THUMB[key];try{
    if(!THR){THR=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});THR.setPixelRatio(1);THR.setSize(360,150);THR.outputColorSpace=THREE.SRGBColorSpace;THS=new THREE.Scene();THS.add(new THREE.HemisphereLight(0xfff6e8,0x40382c,1.6));var dl=new THREE.DirectionalLight(0xffffff,1.6);dl.position.set(2,3,4);THS.add(dl);var dl2=new THREE.DirectionalLight(0xffe2c0,.7);dl2.position.set(-3,1,-2);THS.add(dl2);THC=new THREE.OrthographicCamera(-1,1,1,-1,.01,20)}
    if(t==='__init')return '';
    var g=gunModel(t,lv?UP_COL[lv]:GUN_SKINS[skins.gun].c);upDeco(g,lv);var holder=new THREE.Group();holder.add(g);g.rotation.y=-Math.PI/2;holder.rotation.set(.12,0,-.04);THS.add(holder);holder.updateMatrixWorld(true);
    var bb=new THREE.Box3().setFromObject(holder),sz=new THREE.Vector3(),c=new THREE.Vector3();bb.getSize(sz);bb.getCenter(c);var asp=360/150,hw=Math.max(sz.x/2,sz.y/2*asp)*1.12,hh=hw/asp;
    THC.left=-hw;THC.right=hw;THC.top=hh;THC.bottom=-hh;THC.position.set(c.x,c.y,c.z+5);THC.lookAt(c);THC.updateProjectionMatrix();THR.setClearColor(0,0);THR.clear();THR.render(THS,THC);var url=THR.domElement.toDataURL('image/png');THS.remove(holder);disposeObj(holder);THUMB[key]=url;return url}catch(e){return ''}}
  /* v107 : l'équipement aussi en 3D dans l'armurerie (vrais modèles : tourelle, drone, barbelés, barrière, gilets, caisse, trousse, mine) */
  function eqBuild(id,g){var M=function(c,o){return SMt(c,o)},B=function(w,h,d,x,y,z,m){var q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);g.add(q);return q},C=function(rt,rb,h,x,y,z,m,seg){var q=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||16),m);q.position.set(x,y,z);g.add(q);return q};
    if(id==='turret'){turretModel(g);return 1}if(id==='drone'){droneModel(g);return 1}if(id==='wire'){wireModel(g);return 1}if(id==='barrier'){barrierModel(g);return 1}
    if(id==='ammo'){ammoModel(g);return 1}
    if(id==='vest1'||id==='vest2'){var hv=id==='vest2',cl=M(hv?0x2b2e33:0x5b6644,{roughness:.9,metalness:0}),pl=M(hv?0x1c1e22:0x4a5236,{roughness:.7,metalness:.1}),st=M(0x141210,{roughness:.8,metalness:0});
      B(.9,1.05,.22,0,.6,0,cl);B(.26,.32,.2,-.3,1.24,0,cl);B(.26,.32,.2,.3,1.24,0,cl);B(.7,.6,.08,0,.62,.14,pl);[-.25,0,.25].forEach(function(x){B(.2,.24,.1,x,.32,.17,pl)});B(.92,.06,.26,0,.95,0,st);B(.92,.06,.26,0,.2,0,st);
      if(hv){B(.4,.4,.06,-.47,.6,0,pl).rotation.y=1.3;B(.4,.4,.06,.47,.6,0,pl).rotation.y=-1.3;B(.66,.07,.1,0,.82,.19,M(0xe2361b,{roughness:.6,metalness:.1}))}return 1}
    if(id==='heal'){medkitModel(g);return 1}
    if(id==='fast'){var mg=M(0x1d1f24,{roughness:.5,metalness:.5}),tp=M(0xe8b531,{roughness:.8,metalness:0});var a=B(.22,.9,.12,-.12,.45,0,mg);a.rotation.z=.12;var b2=B(.22,.9,.12,.12,.45,0,mg);b2.rotation.z=-.12;B(.52,.16,.16,0,.45,0,tp);C(.04,.04,.12,-.08,.96,0,M(0xc8913a,{roughness:.3,metalness:.8}),8);return 1}
    if(id==='mine'){mineModel(g);return 1}
    return 0}
  var EQ3={ammo:1,vest1:1,vest2:1,heal:1,fast:1,turret:1,wire:1,mine:1,barrier:1,drone:1};
  function eqThumb(id){var key='eq|'+id;if(THUMB[key]!=null)return THUMB[key];try{gunThumb('__init',0);var g=new THREE.Group();if(!eqBuild(id,g)){THUMB[key]='';return ''}var holder=new THREE.Group();holder.add(g);g.rotation.y=-.65;holder.rotation.set(.38,0,0);THS.add(holder);holder.updateMatrixWorld(true);
    var bb=new THREE.Box3().setFromObject(holder),sz=new THREE.Vector3(),c=new THREE.Vector3();bb.getSize(sz);bb.getCenter(c);var asp=360/150,hw=Math.max(sz.x/2,sz.y/2*asp)*1.15,hh=hw/asp;
    THC.left=-hw;THC.right=hw;THC.top=hh;THC.bottom=-hh;THC.position.set(c.x,c.y,c.z+8);THC.lookAt(c);THC.near=.01;THC.far=30;THC.updateProjectionMatrix();THR.setClearColor(0,0);THR.clear();THR.render(THS,THC);var url=THR.domElement.toDataURL('image/png');THS.remove(holder);disposeObj(holder);THUMB[key]=url;return url}catch(e){THUMB[key]='';return ''}}
  function eqImg(id,cls,fb){var u=eqThumb(id);return u?'<img class="'+(cls||'gimg')+'" src="'+u+'" alt="">':fb}
  function gunImg(t,lv,cls){var u=gunThumb(t,lv);return u?'<img class="'+(cls||'gimg')+'" src="'+u+'" alt="">':'<svg viewBox="0 0 64 24"><path d="'+(ICON[t]||'')+'"/></svg>'}
  /* v107 : l'amélioration se voit tout de suite : l'arme tourne dans les mains avec un éclair de la couleur du niveau */
  function upShow(l){P.upFx=1;var c='#'+(UPGL[l]||0xffd27a).toString(16).padStart(6,'0');flashScreen(c);center('NIVEAU '+l+' · '+UPC[l]);setTimeout(function(){if(/^NIVEAU/.test(UI.centerFr))center('')},2200);PP.toast(GUNS[P.gun].n+' niveau '+l+' : '+UPB[l],'ok')}
  function setViewGun(){
    while(vscene.children.length>3)vscene.remove(vscene.children[3]);
    var gg=new THREE.Group(),gun=gunModel(P.gun,upLv(P.gun)?UP_COL[upLv(P.gun)]:GUN_SKINS[skins.gun].c),GD=GUNS[P.gun];upDeco(gun,upLv(P.gun));gg.add(gun);gg.userData.gun=gun;
    /* mains sculptées : la droite sur la poignée, la gauche sous le garde-main ou autour de la droite */
    var PA=PP.perso?PP.perso.get():null,hx=function(c){return typeof c==='string'?parseInt(c.slice(1),16):c},tc=hx(PA?PA.topCol:CH_SKINS[skins.ch].c),pc=hx(PA?PA.skin:0xc98f68),hm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72});
    var rh=new THREE.Mesh(main3('d',pc,tc),hm);rh.position.set(GD.grip[0],GD.grip[1],GD.grip[2]);gg.add(rh);
    var hg=GD.hg||[GD.grip[0]-.03,GD.grip[1]-.03,GD.grip[2]-.004],lh=new THREE.Mesh(main3(GD.hg?'g':'p',pc,tc),hm);lh.position.set(hg[0],hg[1],hg[2]);gg.add(lh);
    gg.userData.lh=lh;gg.userData.lh0=lh.position.clone();
    var bb=new THREE.Box3().setFromObject(gun),mz=bb.min.z-.02;
    var fl=new THREE.Mesh(new THREE.PlaneGeometry(.46,.46),new THREE.MeshBasicMaterial({color:UPGL[upLv(P.gun)]||0xffd27a,map:flamme(),transparent:true,opacity:0,depthWrite:false}));
    fl.position.set(0,.03,mz);gg.add(fl);muzzle=fl;var fl2=new THREE.Mesh(new THREE.PlaneGeometry(.4,.26),fl.material);fl2.position.copy(fl.position);fl2.rotation.y=Math.PI/2;gg.add(fl2);var core=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0xfff6d0,transparent:true,opacity:0}));core.position.copy(fl.position);gg.add(core);gg.userData.core=core;
    gg.userData.ads=addOptic(gun,P.gun,GD);
    gg.scale.setScalar(VS);viewGun=gg;vscene.add(gg);
  }
  /* v108 : objets à ramasser remodélisés : vraie trousse (bords arrondis, poignée, fermetures, croix en relief), caisse de munitions militaire, pièce gravée */
  var RBG={};function rboxG(w,h,d,r){var k=[w,h,d,r].join('|');if(RBG[k])return RBG[k];var bv=Math.min(r,d/2-.001),sh=new THREE.Shape(),x=-w/2+bv,y=-h/2+bv,W=w-2*bv,H=h-2*bv,rr=Math.min(r,W/2,H/2);
    sh.moveTo(x+rr,y);sh.lineTo(x+W-rr,y);sh.quadraticCurveTo(x+W,y,x+W,y+rr);sh.lineTo(x+W,y+H-rr);sh.quadraticCurveTo(x+W,y+H,x+W-rr,y+H);sh.lineTo(x+rr,y+H);sh.quadraticCurveTo(x,y+H,x,y+H-rr);sh.lineTo(x,y+rr);sh.quadraticCurveTo(x,y,x+rr,y);
    var g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.001,d-2*bv),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:3,curveSegments:6});g.translate(0,0,-(d-2*bv)/2);g.computeVertexNormals();g.userData.keep=1;RBG[k]=g;return g}
  function rbox(w,h,d,r,m,x,y,z,par){var q=new THREE.Mesh(rboxG(w,h,d,r),m);q.position.set(x||0,y||0,z||0);if(par)par.add(q);return q}
  function stencilTex(txt,col,bg){var k='st|'+txt+col;if(RETT[k])return RETT[k];var c=document.createElement('canvas');c.width=256;c.height=64;var g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,256,64)}g.fillStyle=col;g.font='700 34px "IBM Plex Mono",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,128,34);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;RETT[k]=t;return t}
  function medkitModel(g,blue){var body=SMt(blue?0x2f7fe0:0xefe9dd,{roughness:.55,metalness:.05}),seam=SMt(0x2b2a28,{roughness:.6,metalness:.2}),red=SMt(blue?0xf4f1ea:0xd72a17,{roughness:.45,metalness:.05}),met=SMt(0xb9bcc2,{roughness:.3,metalness:.85}),blk=SMt(0x1a1a1c,{roughness:.7,metalness:.1});
    rbox(.62,.42,.3,.07,body,0,0,0,g);rbox(.635,.035,.315,.015,seam,0,.07,0,g);
    [1,-1].forEach(function(sd){rbox(.24,.075,.03,.012,red,0,-.03,sd*.15,g);rbox(.075,.24,.03,.012,red,0,-.03,sd*.15,g);
      [-.19,.19].forEach(function(x){rbox(.06,.07,.025,.01,met,x,.07,sd*.16,g)})});
    rbox(.14,.045,.03,.012,red,0,.212,0,g).rotation.x=-Math.PI/2;rbox(.045,.14,.03,.012,red,0,.212,0,g).rotation.x=-Math.PI/2;
    var hd=new THREE.Mesh(new THREE.TorusGeometry(.1,.022,8,18,Math.PI),blk);hd.position.y=.22;g.add(hd);[-.1,.1].forEach(function(x){rbox(.05,.03,.06,.01,blk,x,.225,0,g)});
    [[-.27,-.19],[.27,-.19]].forEach(function(p){[-.12,.12].forEach(function(z){var f=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),blk);f.position.set(p[0],p[1],z);g.add(f)})});return g}
  function ammoModel(g,blue){var ol=SMt(blue?0x2f6fd0:0x4f5a37,{roughness:.75,metalness:.25}),dk=SMt(blue?0x1d4a96:0x353d24,{roughness:.7,metalness:.3}),met=SMt(0x8d9096,{roughness:.35,metalness:.85}),br=SMt(0xd2a03a,{roughness:.28,metalness:.9}),cu=SMt(0xb8642e,{roughness:.3,metalness:.85});
    rbox(.62,.34,.3,.03,ol,0,-.02,0,g);rbox(.64,.07,.32,.025,dk,0,.17,0,g);[-.07,.05].forEach(function(y){rbox(.63,.02,.31,.008,dk,0,y,0,g)});
    var hd=new THREE.Mesh(new THREE.TorusGeometry(.09,.014,6,14,Math.PI),met);hd.rotation.x=-Math.PI/2;hd.position.set(0,.21,.03);g.add(hd);rbox(.05,.09,.05,.01,met,.33,.12,0,g);
    [1,-1].forEach(function(sd){var lb=new THREE.Mesh(new THREE.PlaneGeometry(.46,.11),new THREE.MeshBasicMaterial({map:stencilTex(blue?'MAX':'CAL. 7.62',blue?'#ffffff':'#e8c33a'),transparent:true,depthWrite:false}));lb.position.set(0,-.04,sd*.152);if(sd<0)lb.rotation.y=Math.PI;g.add(lb)});
    for(var i=0;i<5;i++){var cs=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.13,10),br);cs.position.set(-.12+i*.06,.27,-.06);g.add(cs);var tp=new THREE.Mesh(new THREE.ConeGeometry(.022,.06,10),cu);tp.position.set(-.12+i*.06,.365,-.06);g.add(tp)}
    rbox(.32,.02,.05,.005,met,0,.215,-.06,g);return g}
  function coinModel(g){var gold=SMt(0xf0c030,{roughness:.25,metalness:.9,emissive:0x4a3000}),face=new THREE.MeshStandardMaterial({map:coinTex(),roughness:.3,metalness:.8,emissive:0x3a2600,emissiveMap:coinTex()});
    var c=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.06,28),[gold,face,face]);c.rotation.x=Math.PI/2;g.add(c);var rim=new THREE.Mesh(new THREE.TorusGeometry(.27,.025,8,32),gold);g.add(rim);return g}
  var CTX0=null;function coinTex(){if(CTX0)return CTX0;var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d');g.fillStyle='#e8b531';g.fillRect(0,0,128,128);g.strokeStyle='#9a6e10';g.lineWidth=5;g.beginPath();g.arc(64,64,52,0,7);g.stroke();g.fillStyle='#9a6e10';g.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=i%2?16:38;g.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}g.closePath();g.fill();g.fillStyle='#ffe58a';g.beginPath();for(var j=0;j<10;j++){var a2=-Math.PI/2+j*Math.PI/5,r2=j%2?12:31;g.lineTo(62+Math.cos(a2)*r2,62+Math.sin(a2)*r2)}g.closePath();g.fill();CTX0=new THREE.CanvasTexture(c);CTX0.colorSpace=THREE.SRGBColorSpace;return CTX0}
  function mineModel(g){var gr=SMt(0x46522f,{roughness:.8,metalness:.15}),dk=SMt(0x2c3122,{roughness:.75,metalness:.2}),met=SMt(0x8d9096,{roughness:.35,metalness:.85});
    var mb=new THREE.Mesh(new THREE.CylinderGeometry(.3,.36,.11,28),gr);mb.position.y=.055;g.add(mb);var rim=new THREE.Mesh(new THREE.TorusGeometry(.3,.022,8,28),dk);rim.rotation.x=Math.PI/2;rim.position.y=.11;g.add(rim);
    var pl=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,.05,24),dk);pl.position.y=.135;g.add(pl);for(var i=0;i<6;i++){var rb=new THREE.Mesh(new THREE.BoxGeometry(.3,.012,.02),met);rb.position.y=.162;rb.rotation.y=i*Math.PI/6;g.add(rb)}
    var pin=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.06,10),met);pin.position.set(.22,.13,0);g.add(pin);var led=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),new THREE.MeshBasicMaterial({color:0xff3b1f}));led.position.set(0,.19,0);g.add(led);g.userData.led=led;return g}
  function pickupMesh(type){
    if(PWD[type])return pwMesh(type);var g=new THREE.Group();
    if(type==='med'){medkitModel(g);g.scale.setScalar(1.15)}
    else if(type==='ammo'){ammoModel(g);g.scale.setScalar(1.15)}
    else if(type==='coin'){coinModel(g)}
    else{var gm=gunModel(type,GUN_SKINS[0].c);gm.scale.setScalar(1.6);g.add(gm);var ring=new THREE.Mesh(new THREE.TorusGeometry(.7,.04,6,24),new THREE.MeshBasicMaterial({color:0xe2361b}));ring.rotation.x=Math.PI/2;ring.position.y=-.55;g.add(ring)}
    return g;
  }

  /* ---------- État ---------- */
  var pk={},mode='zombie',mapId='bunker',P=null,ents=[],items=[],shots=[],running=false,paused=false,raf=0,last=0,keys={},mouseDown=false,aiming=false,wave=0,waveT=0,kills=0,zone=null,feed=[],stats={},lastInput=0,online=false,auth=true,remotes={},round=null,dead=false,deadMsg='',chatOpen=false,bigMap=false,itemSeq=0;
  var shopOpen=false,near=null,waveLeft=0,spawnT=0,booms=[],nades=[];
  function newPlayer(sp){return {x:sp.x,z:sp.z,y:0,vy:0,yaw:Math.random()*6.28,pitch:0,hp:100,ar:0,pts:500,earned:0,guns:{pistol:{mag:12,res:Infinity}},inv:['pistol'],gun:'pistol',prev:'pistol',cd:0,rel:0,kick:0,bob:0,afk:false,shotN:0,lastHurt:0,by:'',slide:0,slideCd:0,crouch:0,aimT:0,fastRel:false,perks:{},up:{}}}
  /* v80 : loots spéciaux (10 % de chance quand un zombie meurt) : MUNITION MAX, BRASS BRASS AU MAX, SOLDE, TSAR BOMBA, INSTA KILL, FULL HEAL */
  var PW={x2:0,sale:0,tsar:0,insta:0},PWK=['xmax','x2','sale','tsar','insta','fheal'],
    PWD={xmax:{n:'MUNITION MAX',c:'#3fa9ff'},x2:{n:'BRASS BRASS AU MAX',c:'#3fa9ff',t:30},sale:{n:'SOLDE',c:'#3fe09a',t:30},tsar:{n:'TSAR BOMBA',c:'#ff8a3d',t:30},insta:{n:'INSTA KILL',c:'#e2361b',t:15},fheal:{n:'FULL HEAL',c:'#3fa9ff'}};
  function pwOn(k,from){var d=PWD[k];if(!d||!P)return;A.buy();addFeed((from?from+' a pris ':'')+d.n);center(d.n);setTimeout(function(){if(UI.centerFr===d.n)center('')},1600);
    if(k==='xmax'){Object.keys(P.guns).forEach(function(g){var a=P.guns[g];if(!a||!GUNS[g])return;a.mag=magOf(g);if(a.res!==Infinity)a.res=Math.max(a.res,Math.round((isFinite(GUNS[g].res)?GUNS[g].res:GUNS[g].mag*4)*1.5))})}
    else if(k==='fheal'){if(!dead&&!P.down)P.hp=maxHp()}
    else{PW[k]=d.t;if(k==='tsar'||k==='insta')pwZ()}
    hud();pwHud(true)}
  function pwZ(){if(coop&&!auth)return;ents.forEach(function(e){if(!e.alive||e.kind!=='z')return;if(PW.tsar>0&&!e.tsar){e.tsar=1;e.hp=Math.max(1,Math.ceil(e.hp/2))}if(PW.insta>0&&!e.boss)e.hp=Math.min(e.hp,1)})}
  var pwT=0;function pwStep(dt){var any=false;Object.keys(PW).forEach(function(k){if(PW[k]>0){PW[k]=Math.max(0,PW[k]-dt);any=true;if(PW[k]===0)addFeed(PWD[k].n+' terminé')}});if(PW.tsar>0||PW.insta>0)pwZ();pwT-=dt;if(pwT<=0||!any&&UI.pw&&!UI.pw.hidden){pwT=.2;pwHud()}}
  function pwHud(){if(!cv.parentNode)return;if(!UI.pw){UI.pw=document.createElement('div');UI.pw.className='fx-pw';cv.parentNode.appendChild(UI.pw)}
    /* v109 : les lignes ne sont plus recréées à chaque image (c'est ce qui faisait clignoter) : on met juste à jour le chiffre et la barre */
    var ks=Object.keys(PW).filter(function(k){return PW[k]>0}),sig=ks.join(',');UI.pw.hidden=!ks.length;
    if(UI.pw._k!==sig){UI.pw._k=sig;UI.pw.innerHTML=ks.map(function(k){var d=PWD[k];return '<div class="pw-r" data-k="'+k+'" style="--c:'+d.c+'"><i>'+pwIco(k)+'</i><span>'+d.n+'<small>actif</small></span><b>0</b><em><u></u></em></div>'}).join('')}
    ks.forEach(function(k){var r=UI.pw.querySelector('[data-k="'+k+'"]');if(!r)return;var d=PWD[k],n=Math.ceil(PW[k]),b=r.children[2];if(b._n!==n){b._n=n;b.textContent=n}r.lastChild.firstChild.style.transform='scaleX('+Math.max(0,Math.min(1,PW[k]/d.t)).toFixed(3)+')';r.classList.toggle('end',PW[k]<5)})}
  function pwIco(k){return {x2:'×2',sale:'%',tsar:'☢',insta:'☠',xmax:'▮',fheal:'✚'}[k]||'★'}
  function pwTex(k){var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d');
    if(k==='sale'){g.fillStyle='#e2361b';g.beginPath();for(var i=0;i<24;i++){var a=i/24*Math.PI*2,r=i%2?54:62;g.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}g.fill();g.fillStyle='#fff';g.font='bold 40px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('-50%',64,66)}
    else if(k==='x2'){g.fillStyle='#2f7fe0';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.strokeStyle='#bfe0ff';g.lineWidth=7;g.beginPath();g.arc(64,64,48,0,7);g.stroke();g.fillStyle='#fff';g.font='bold 44px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('x2',64,67)}
    else if(k==='tsar'){g.fillStyle='#f3c623';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle='#141210';for(var j=0;j<3;j++){var a0=j*Math.PI*2/3-Math.PI/2-.5;g.beginPath();g.moveTo(64,64);g.arc(64,64,52,a0,a0+1);g.fill()}g.fillStyle='#f3c623';g.beginPath();g.arc(64,64,13,0,7);g.fill();g.fillStyle='#141210';g.beginPath();g.arc(64,64,8,0,7);g.fill()}
    var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
  var PWG=null;function pwGlow(){if(PWG)return PWG;var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.4,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);PWG=new THREE.CanvasTexture(c);return PWG}
  function pwMesh(k){var g=new THREE.Group(),blue=lam({color:0x2f7fe0,emissive:0x0a2a66}),wh=lam({color:0xf4f1ea,emissive:0x333333}),d=PWD[k],col=new THREE.Color(d.c);
    if(k==='xmax'){ammoModel(g,1);g.scale.setScalar(1.2)}
    else if(k==='fheal'){medkitModel(g,1);g.scale.setScalar(1.2)}
    else if(k==='insta'){var sk=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),wh);sk.scale.set(1,1.05,1);g.add(sk);var jaw=new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.26),wh);jaw.position.set(0,-.26,-.06);g.add(jaw);var dk=new THREE.MeshBasicMaterial({color:0x141210});[-1,1].forEach(function(s){var ey=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8),dk);ey.position.set(s*.11,.02,-.24);ey.scale.z=.5;g.add(ey)});var ns=new THREE.Mesh(new THREE.ConeGeometry(.04,.08,3),dk);ns.position.set(0,-.1,-.27);ns.rotation.x=Math.PI;g.add(ns);for(var t2=0;t2<4;t2++){var th=new THREE.Mesh(new THREE.BoxGeometry(.04,.06,.02),dk);th.position.set(-.09+t2*.06,-.24,-.19);g.add(th)}}
    else if(k==='tsar'){var bm=lam({color:0x3c4a2e,emissive:0x111508});var body=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.6,16),bm);body.rotation.z=Math.PI/2;g.add(body);var nose=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),bm);nose.position.x=.3;g.add(nose);var tail=new THREE.Mesh(new THREE.ConeGeometry(.2,.25,16),bm);tail.rotation.z=Math.PI/2;tail.position.x=-.42;g.add(tail);
      [0,1,2,3].forEach(function(i){var f=new THREE.Mesh(new THREE.BoxGeometry(.18,.02,.34),lam({color:0x2a3320}));f.position.x=-.48;f.rotation.x=i*Math.PI/2;g.add(f)});var lb=new THREE.Mesh(new THREE.CircleGeometry(.15,20),new THREE.MeshBasicMaterial({map:pwTex('tsar')}));lb.position.set(0,0,-.205);lb.rotation.y=Math.PI;g.add(lb);var lb2=lb.clone();lb2.position.z=.205;lb2.rotation.y=0;g.add(lb2)}
    else{var sp=new THREE.Mesh(k==='x2'?new THREE.CylinderGeometry(.32,.32,.07,24):new THREE.PlaneGeometry(.75,.75),k==='x2'?[lam({color:0x2f7fe0,emissive:0x0a2a66}),new THREE.MeshBasicMaterial({map:pwTex('x2')}),new THREE.MeshBasicMaterial({map:pwTex('x2')})]:new THREE.MeshBasicMaterial({map:pwTex('sale'),transparent:true,side:THREE.DoubleSide}));if(k==='x2')sp.rotation.x=Math.PI/2;g.add(sp)}
    var gl=new THREE.Sprite(new THREE.SpriteMaterial({map:pwGlow(),color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));gl.scale.set(1.8,1.8,1);g.add(gl);
    var beam=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,8,8,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.25,depthWrite:false,blending:THREE.AdditiveBlending}));beam.position.y=3.6;g.add(beam);g.userData.pw=1;return g}
  function cost(n){return PW.sale>0?Math.round(n/1.5):n}
  function addPts(n,x,z){if(mode!=='zombie'||!P)return;if(n>0&&PW.x2>0)n*=2;P.pts+=n;if(n>0)P.earned+=n;popPts(n);hud()}
  function spawnFar(minD){var s,n=0;do{s=cellC(PP.pick(OPEN));n++}while(P&&Math.hypot(s.x-P.x,s.z-P.z)<minD&&n<60);return {x:s.x+(Math.random()-.5),z:s.z+(Math.random()-.5)}}
  function addItem(type,x,z,id){var m=pickupMesh(type);m.position.set(x,.7,z);scene.add(m);var it={id:id!=null?id:itemSeq++,type:type,x:x,z:z,m:m};if(PWD[type])it.ttl=30;items.push(it);if(coop&&auth&&id==null&&running)net.broadcast({t:'zc-item',i:it.id,ty:type,x:+x.toFixed(2),z:+z.toFixed(2)});return it}
  function removeItem(id){for(var i=items.length-1;i>=0;i--)if(items[i].id===id){scene.remove(items[i].m);items.splice(i,1)}}

  /* v97 : vie des zombies +5 % par vague (100 % à la vague 1, 105 % à la 2…) ; chaque boss a 5× la vie et 2× la vitesse du précédent (vitesse plafonnée sous le sprint du joueur) */
  var BOSSW=10;function zHpMul(){return 1+Math.max(0,wave-1)*.05}
  /* v104 : un modèle trop grand pour le plafond est réduit (avant, les grosses brutes et le boss passaient à travers) */
  function fitCeil(m){if(!m||world0==='village'||world0==='ville')return;var bb=new THREE.Box3().setFromObject(m),h=bb.max.y-Math.max(0,bb.min.y);if(h>WH-.3)m.scale.multiplyScalar((WH-.3)/h)}
  function addZombie(type,mult,pos){
    if(VB[type]&&!LOBBY){var lv=ZMODE==='story'&&MST?3+(MST.i||0)*2:wave,cand=VB[type].filter(function(k){return ZT[k].w<=lv&&k!=='larve'});if(cand.length&&Math.random()<Math.min(.5,.08+lv*.03))type=PP.pick(cand)}
    var V=ZT[type]&&ZT[type].base?ZT[type]:null,VK=V?type:null;if(V)type=V.base;
    var t=ZT[type],s=pos||spawnFar(14),id=zid++,m=zombieModel(VK||type,id);
    m.position.set(s.x,t.boss?0:-1.9,s.z);fitCeil(m);scene.add(m);dust(s.x,s.z);
    mult*=D().hp;var e={kind:'z',type:type,x:s.x,z:s.z,y:0,yaw:0,hp:t.hp*mult,max:t.hp*mult,sp:t.sp*(.9+Math.random()*.25)*D().sp,dmg:t.dmg*D().dmg,cd:0,spit:2+Math.random()*2,m:m,r:t.boss?t.r:(ZR[type]||.55)*Math.max(1,(m.userData.szv||1)),alive:true,hit:0,rise:t.boss?1:0};
    if(V){e.vk=VK;e.tr=V.tr;e.hp=e.max=V.hp*mult;e.sp=V.sp*(.9+Math.random()*.25)*D().sp;e.dmg=V.dmg*D().dmg}
    e.id=id;m.userData.ent=e;ents.push(e);return e;
  }
  /* un gros zombie coincé dans un coin : on le recentre sur la case libre la plus proche au lieu de le téléporter ailleurs */
  function unstick(e){var cx=Math.floor(e.x/S),cz=Math.floor(e.z/S),best=null,bd=1e9;for(var oz=-1;oz<=1;oz++)for(var ox=-1;ox<=1;ox++){var x=(cx+ox+.5)*S,z=(cz+oz+.5)*S;if(G[cz+oz]&&G[cz+oz][cx+ox]==='.'&&freeAt(x,z,Math.min(e.r,1.6))){var dd=Math.hypot(x-e.x,z-e.z);if(dd<bd){bd=dd;best={x:x,z:z}}}}if(best){e.x=best.x;e.z=best.z}}
  var BOTN=['Rex','Nova','Kilo','Vega','Orion','Bravo','Lynx','Jinx','Zed','Moka','Tango','Echo'];
  function addBot(i,x,z){
    var sk=CH_SKINS[i%CH_SKINS.length].c,m=human(sk,0xe0b48f,{gun:true,helmet:true});m.position.set(x,0,z);scene.add(m);
    var e={kind:'b',i:i,name:'Bot '+BOTN[i%BOTN.length],x:x,z:z,yaw:Math.random()*6.28,hp:100,m:m,r:.4,alive:true,cd:1+Math.random(),wander:0,goal:null,strafe:1,hit:0,flash:0,tx:x,tz:z};
    m.userData.ent=e;ents.push(e);return e;
  }
  function remoteModel(r){if(coop){coopModel(r);return}if(r.m)scene.remove(r.m);r.m=online?soldier(teamOf(r.id)?0x3f8cff:0xff4a32,r.n,[0xd9a77c,0xb07850,0x7a4a2a,0xf0c8a0][(r.sk||0)%4]):human(CH_SKINS[r.sk||0].c,0xe0b48f,{gun:true,helmet:true});r.tagN=r.n;r.m.userData.ent=r;r.kind='p';scene.add(r.m);r.skShown=r.sk}

  function reset(seed){bigMap=false;HA={};UI.coinN=null;if(UI.bm)UI.bm.hidden=true;if(invOpen){invOpen=false;if(UI.inv)UI.inv.hidden=true}PW.x2=PW.sale=PW.tsar=PW.insta=0;if(UI.pw)UI.pw.hidden=true;
    if(!init())return false;
    var sd=seed||((Math.random()*1e9)|0);gameSeed=sd;itemSeq=0;zid=0;buildWorld(mapId,sd);
    try{clearFx();deathFxOff()}catch(e){}ents=[];items=[];shots=[];feed=[];kills=0;wave=0;waveT=2;dead=false;deadMsg='';zone=null;stats={hits:0,shots:0};
    Object.keys(remotes).forEach(function(k){remotes[k].m=null});
    P=newPlayer(spawnFar(0));setViewGun();
    var R=rng((seed||1)+7);
    waveLeft=0;shopOpen=false;codeOpen=false;if(UI.code)UI.code.hidden=true;if(UI.shop)UI.shop.hidden=true;nades=[];booms=[];openingDoors=[];if(UI.prompt)setPrompt('');
    if(mode==='zombie'){for(var i=0;i<3;i++){var c=cellC(OPEN[Math.floor(R()*OPEN.length)]);addItem(i<1?'med':i<2?'ammo':'coin',c.x,c.z)}}
    if(mode==='br'){
      var loot=['rifle','shotgun','sniper','rifle','shotgun','ammo','ammo','ammo','ammo','med','med','med','coin','coin','coin','coin','coin','sniper','ammo','med'];
      loot.forEach(function(t,j){var c=cellC(OPEN[Math.floor(R()*OPEN.length)]);addItem(t,c.x+(R()-.5)*2,c.z+(R()-.5)*2,j)});itemSeq=100;
      var zc=cellC(OPEN[Math.floor(R()*OPEN.length)]);zone={x:zc.x,z:zc.z,r:Math.hypot(W,H)*S*.6,target:Math.hypot(W,H)*S*.6,t:25,stage:0};/* plus de zone du tout */zone.x=W*S/2;zone.z=H*S/2;zone.r=zone.target=1e6;zone.t=1e9;
    }
    lastInput=performance.now();hud();return true;
  }

  /* ---------- Interface (HUD sur l'image) ---------- */
  var UI={};
  function buildUI(){
    var st=cv.parentNode,d=document.createElement('div');d.className='fx-ui';d.innerHTML=
      '<div class="fx-cross" id="fx-cross"><i></i><i></i><i></i><i></i><b></b></div><div class="fx-hitm" id="fx-hitm"></div><div class="fx-scope" id="fx-scope"></div><div class="fx-hurt" id="fx-hurt"></div><div class="fx-slidefx" id="fx-slidefx"></div>'+
      '<canvas class="fx-mini" id="fx-mini" width="180" height="180"></canvas><div class="fx-feed" id="fx-feed"></div><div class="fx-top" id="fx-top"></div><div class="fx-center" id="fx-center"></div><div class="fx-prompt" id="fx-prompt"></div>'+
      '<div class="fx-hp"><div class="fx-bar fx-arm" id="fx-armw"><span>ARMURE</span><b id="fx-ar">0</b><i><em id="fx-arbar"></em></i></div><div class="fx-bar"><span>VIE</span><b id="fx-hp">100</b><i><em id="fx-hpbar"></em></i></div></div>'+
      '<div class="fx-ammo"><b id="fx-ammo">12 / ∞</b><span id="fx-gname">Pistolet</span></div><div class="fx-slots" id="fx-slots"></div><div class="fx-coins" id="fx-coins"></div><div class="fx-pops" id="fx-pops"></div><div class="fx-shop" id="fx-shop" hidden></div>'+
      '<div class="fx-chat" id="fx-chat" hidden><div class="fx-log" id="fx-log"></div><input id="fx-in" maxlength="80" placeholder="Message, Entrée pour envoyer" hidden></div>';
    st.appendChild(d);['cross','hitm','scope','hurt','mini','feed','top','center','hp','hpbar','gname','ammo','slots','coins','chat','log','in','ar','arbar','armw','prompt','pops','shop','slidefx'].forEach(function(k){UI[k]=$('fx-'+k)});
    function slotPick(e){var b=e.target.closest('[data-slot]');if(!b||!P||!running)return;e.preventDefault();e.stopPropagation();switchGun(P.inv[+b.dataset.slot])}
    UI.slots.addEventListener('click',slotPick);UI.slots.addEventListener('touchstart',slotPick,{passive:false});
    UI.shop.addEventListener('click',shopClick);UI.shop.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});var zf=document.createElement('div');zf.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity .3s;box-shadow:inset 0 0 120px 40px rgba(255,60,30,.9);background:rgba(255,60,30,.12)';st.appendChild(zf);UI.zoneFx=zf;var dd=document.createElement('div');dd.style.cssText='position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .5s';dd.innerHTML='<i style="position:absolute;left:-60px;top:-150px;width:120px;height:26px;border-radius:50%/100% 100% 0 0;border-top:6px solid rgba(255,40,20,.9);filter:drop-shadow(0 0 6px rgba(255,40,20,.8))"></i>';st.appendChild(dd);UI.dmgDir=dd;
    UI.mctx=UI.mini.getContext('2d');
    UI.in.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'){var t=UI.in.value.trim();if(t){chatAdd(net.me.name||'Moi',t,true);net.relay({g:'fchat',n:net.me.name,t:t})}UI.in.value='';closeChat()}if(e.key==='Escape')closeChat()});UI.in.addEventListener('blur',function(){setTimeout(function(){if(chatOpen&&document.activeElement!==UI.in){chatOpen=false;UI.in.hidden=true}},80)});
  }
  function openChat(){if(!online)return;chatOpen=true;UI.in.hidden=false;keys={};mouseDown=false;unlock();setTimeout(function(){UI.in.focus()},0)}
  function closeChat(){chatOpen=false;UI.in.hidden=true;UI.in.blur();lock()}
  function chatAdd(n,t,me){var l=document.createElement('div');l.className=me?'me':'';l.innerHTML='<b>'+esc(n)+'</b> '+esc(t);UI.log.appendChild(l);while(UI.log.children.length>7)UI.log.removeChild(UI.log.firstChild);sfx.play('ui')}
  function sys(t){var l=document.createElement('div');l.className='sys';l.textContent=t;if(UI.log){UI.log.appendChild(l);while(UI.log.children.length>7)UI.log.removeChild(UI.log.firstChild)}}
  function addFeed(t){feed.unshift({t:t,ttl:5});if(feed.length>5)feed.pop();renderFeed()}
  function renderFeed(){UI.feed.innerHTML=feed.map(function(f){return '<div>'+esc(f.t)+'</div>'}).join('')}
  /* v76 : panneau d'équipe dans l'image : zombies tués + vie de chaque coéquipier */
  /* v81 : barres de vie au-dessus des zombies (réglage « afficher la vie des ennemis ») et barre du boss */
  var ZHB=null;function zBars(){if(!scene||!cam)return;if(!ZHB){ZHB={g:new THREE.PlaneGeometry(.9,.1),f:new THREE.PlaneGeometry(.86,.06),bg:new THREE.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.7,depthWrite:false}),m:[0x6fdc4a,0xf3c623,0xe2361b].map(function(c){return new THREE.MeshBasicMaterial({color:c,depthWrite:false})})}}
    var show=mode==='zombie'&&!(PP.settings&&PP.settings.zHp===false),rv=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion),fw=cam.getWorldDirection(new THREE.Vector3()),boss=null;
    ents.forEach(function(e){if(e.kind!=='z')return;var fr=e.hpF!=null?e.hpF:e.hp/(e.max||1);if(e.alive&&e.boss)boss={n:e.boss,f:fr};
      var vis=show&&e.alive&&e.m&&!e.boss&&fr<.999&&fr>0&&(e.rise==null||e.rise>=1);
      if(!vis){if(e.hb){e.hb.b.visible=e.hb.f.visible=false;if(!e.alive){scene.remove(e.hb.b);scene.remove(e.hb.f);e.hb=null}}return}
      if(!e.hb){e.hb={b:new THREE.Mesh(ZHB.g,ZHB.bg),f:new THREE.Mesh(ZHB.f,ZHB.m[0])};e.hb.b.renderOrder=e.hb.f.renderOrder=6;scene.add(e.hb.b);scene.add(e.hb.f)}
      var y=(e.m.scale.y||1)*2.15+.25;e.hb.b.visible=e.hb.f.visible=true;e.hb.b.position.set(e.x,y,e.z);e.hb.b.quaternion.copy(cam.quaternion);
      e.hb.f.material=ZHB.m[fr>.5?0:fr>.25?1:2];e.hb.f.scale.x=Math.max(.02,fr);e.hb.f.position.set(e.x,y,e.z).addScaledVector(rv,-(1-fr)*.43).addScaledVector(fw,-.01);e.hb.f.quaternion.copy(cam.quaternion)});
    if(!UI.boss&&cv.parentNode){UI.boss=document.createElement('div');UI.boss.className='fx-boss';cv.parentNode.appendChild(UI.boss)}
    if(UI.boss){UI.boss.hidden=!boss;if(boss){var bh='<b>'+esc(boss.n)+'</b><i><i style="width:'+(boss.f*100).toFixed(1)+'%"></i></i>';if(UI.boss._h!==bh){UI.boss._h=bh;UI.boss.innerHTML=bh}}}}
  var matesT=0;function matesHud(dt){if(!P||!cv.parentNode)return;matesT-=dt;if(matesT>0)return;matesT=.25;
    if(!UI.mates){UI.mates=document.createElement('div');UI.mates.className='fx-mates';cv.parentNode.appendChild(UI.mates)}
    if(mode!=='zombie'||!coop||!Object.keys(remotes).length){UI.mates.hidden=true;return}UI.mates.hidden=false;
    function row(n,hp,mh,al,k,me){var st=al===0?'MORT':al===2?'À TERRE':'',pc=al===0?0:Math.max(0,Math.min(100,hp/(mh||100)*100)),col=al===2?'#f3c623':pc<30?'#e2361b':'#6fdc4a';
      return '<div class="fm-r'+(me?' me':'')+(al!==1?' off':'')+'"><span class="fm-n">'+esc(String(n).slice(0,14))+'</span><span class="fm-k">☠ '+(k||0)+'</span><i class="fm-b"><i style="width:'+pc+'%;background:'+col+'"></i></i>'+(st?'<em>'+st+'</em>':'')+'</div>'}
    /* v113 : en haut, seulement les coéquipiers (ta vie est déjà en bas) */var h='<div class="fm-t">Équipe</div>';
    if(coop)Object.keys(remotes).forEach(function(id){var r=remotes[id];if(!r||r.hp==null)return;h+=row(r.n,r.hp,r.mh,r.al,r.kz,false)});
    if(UI.mates._h!==h){UI.mates._h=h;UI.mates.innerHTML=h;if(HA.k!=null&&HA.k!==kills){var kb=UI.mates.querySelector('.fm-t b');if(kb)kb.classList.add('kb')}HA.k=kills}}
  /* v113 : compteur de kills à côté des pièces */
  function kChip(){if(!UI.kc&&UI.ui0){UI.kc=document.createElement('div');UI.kc.className='fx-kc';UI.kc.innerHTML='<i></i><span></span><small>tués</small>';UI.ui0.appendChild(UI.kc)}if(!UI.kc)return;var cl=UI.coins?UI.coins.textContent.length:0;if(cl!==UI.kc._cl||!UI.kc._cw){var cw=UI.coins.offsetWidth;UI.kc._cl=cl;UI.kc._cw=cw;UI.kc.style.setProperty('--cw',(cw+6)+'px')}var sp=UI.kc.children[1];if(sp.textContent!==String(kills)){if(sp.textContent!==''){UI.kc.classList.remove('kb');void UI.kc.offsetWidth;UI.kc.classList.add('kb')}sp.textContent=kills}}
  function hud(){
    if(!P||!UI.hp)return;
    var g=GUNS[P.gun],a=P.guns[P.gun];
    UI.hp.textContent=Math.max(0,Math.ceil(P.hp));UI.hpbar.style.width=Math.max(0,P.hp/maxHp()*100)+'%';UI.hpbar.parentNode.parentNode.classList.toggle('low',P.hp<30);
    UI.ar.textContent=Math.ceil(P.ar);UI.arbar.style.width=Math.min(100,P.ar)+'%';UI.armw.classList.toggle('off',P.ar<=0);
    if(!UI.perks&&cv.parentNode){UI.perks=document.createElement('div');UI.perks.className='fps-perks';cv.parentNode.appendChild(UI.perks)}
    if(UI.perks){var ph=(P.perks?PK_ORDER.filter(function(k){return P.perks[k]}):[]).map(function(k){return '<i style="--c:#'+new THREE.Color(PK[k].col).getHexString()+'" title="'+PK[k].n+'">'+PK[k].n.charAt(0)+'</i>'}).join('')+(function(){var sel=defSel(),h=['turret','wire','mine'].map(function(k){var c=P.kit&&P.kit[k];return c>0?'<i class="def'+(k===sel?' on':'')+'" style="--c:'+(k===sel?'#6fdc4a':'#d8d0c0')+'" title="'+DEFN[k]+'">'+DEFN[k].charAt(0)+'<sup>'+c+'</sup></i>':''}).join('');return h?h+'<i class="defkeys" style="--c:#e8e2d4" title="F poser · V changer">F/V</i>':''})();if(UI.perks._h!==ph){UI.perks._h=ph;UI.perks.innerHTML=ph}}
    UI.gname.textContent=g.n+(P.rel>0?' · recharge':'');UI.ammo.innerHTML='<i class="'+(a.mag<=Math.ceil(g.mag*.25)?'low':'')+'">'+a.mag+'</i><small>'+(a.res===Infinity?'∞':a.res)+'</small>';
    /* v105 (Zone Morte) : barre d'armes avec les armes en 3D, étoiles d'amélioration ; reconstruite seulement quand elle change */
    var ZMH=mode==='zombie',skey=P.inv.join(',')+'|'+P.gun+'|'+P.inv.map(upLv).join('')+'|'+ZMH;if(UI.ui0==null){UI.ui0=UI.slots.closest('.fx-ui')}if(UI.ui0){UI.ui0.classList.toggle('zm',ZMH);UI.ui0.classList.toggle('zlb',LOBBY)}
    if(UI.slotKey!==skey){UI.slotKey=skey;
    var sl=P.inv.map(function(k,i){var gg=GUNS[k],aa=P.guns[k],lv=upLv(k);return '<button type="button" class="fx-slot t'+gg.tier+(k===P.gun?' on':'')+(lv?' up'+lv:'')+'" data-slot="'+i+'" title="'+gg.n+'"><kbd>'+(i+1)+'</kbd>'+(ZMH?gunImg(k,lv,'simg'):'<svg viewBox="0 0 64 24" aria-hidden="true"><path d="'+ICON[k]+'"/></svg>')+(lv?'<em class="stars">'+'★★★'.slice(0,lv)+'</em>':'')+'<small>'+gg.n+'</small></button>'}).join('');
    for(var e2=P.inv.length;e2<MAXSLOT;e2++)sl+='<span class="fx-slot empty"><kbd>'+(e2+1)+'</kbd></span>';
    UI.slots.innerHTML=sl}
    if(mode==='zombie'){if(!UI.coinN){UI.coins.innerHTML='<i></i><span></span>';UI.coinN=UI.coins.lastChild;UI.coinV=P.pts;UI.coinN.textContent=P.pts.toLocaleString('fr-FR')}}else{UI.coinN=null;UI.coins.innerHTML='<i></i>'+coins()}
    hudAnim();
    $('fps-hp').textContent=Math.max(0,Math.ceil(P.hp));
    if(mode==='zombie'){var zl=ents.filter(function(e){return e.alive}).length+waveLeft;$('fps-l1').innerHTML='Zombies <b>'+kills+'</b>';$('fps-l2').innerHTML='Vague <b>'+wave+'</b>';if(UI._tw!==wave){UI._tw=wave;UI._tt=0}UI._tt=Math.max(UI._tt||0,zl);var wpc=UI._tt?Math.round((1-zl/UI._tt)*100):0;var th='<b>'+(wave||'–')+'</b><span>VAGUE</span><small>'+(zl?zl+' zombie'+(zl>1?'s':'')+' restant'+(zl>1?'s':''):'prochaine vague…')+' · '+esc(ZNAME[zoneOf(P.x,P.z)]||'')+'</small><i class="mbar r"><em style="width:'+wpc+'%"></em></i>';var mtp=modeTop();if(mtp)th=mtp;if(UI.top._h!==th){UI.top._h=th;UI.top.innerHTML=th}kChip()}
    else{var al=aliveCount();$('fps-l1').innerHTML='Frags <b>'+kills+'</b>';$('fps-l2').innerHTML='En vie <b>'+al+'</b>';UI.top.textContent=online?('2V2 · ROUGE '+TSC[0]+' – '+TSC[1]+' BLEU · TU ES '+(myTeam()?'BLEU':'ROUGE')+(teamSize(1)?'':' · EN ATTENTE D\'UN 2E JOUEUR')):(al+' EN VIE · '+kills+' FRAG'+(kills>1?'S':''))}
    var best=mode==='br'?PP.store('fps-br'):PP.store('fps-zombie');$('fps-best').textContent=mode==='br'?(best?'Top '+best:'—'):best;
  }
  /* v110 : interface animée : vie (traînée des dégâts, soin), pièces qui défilent, munitions, arme choisie, vague */
  function bump(el,c){if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}
  var HA={};function hudAnim(){if(!P||!UI.hpbar)return;var hpw=Math.max(0,P.hp/maxHp()*100),bw=UI.hpbar.parentNode.parentNode;
    if(!UI.hpg){UI.hpg=document.createElement('s');UI.hpg.className='fx-ghost';UI.hpbar.parentNode.insertBefore(UI.hpg,UI.hpbar)}
    if(HA.hp!=null&&P.hp<HA.hp-.5){bump(bw,'hit');UI.hpg.style.transitionDelay='.35s'}else if(HA.hp!=null&&P.hp>HA.hp+.5){bump(bw,'heal');UI.hpg.style.transitionDelay='0s'}
    if(HA.hp!==P.hp){HA.hp=P.hp;UI.hpg.style.width=hpw+'%'}
    if(HA.ar!=null&&P.ar<HA.ar-.5)bump(UI.armw,'hit');else if(HA.ar!=null&&P.ar>HA.ar+.5)bump(UI.armw,'heal');HA.ar=P.ar;
    if(UI.coinN&&HA.pts!==P.pts){if(HA.pts!=null)bump(UI.coins,P.pts>HA.pts?'gain':'spend');HA.pts=P.pts}
    var a=P.guns[P.gun];if(a){var ak=P.gun+'|'+a.mag;if(HA.am!==ak){var pr=HA.am&&HA.am.split('|');if(pr&&pr[0]===P.gun&&+pr[1]>a.mag)bump(UI.ammo,'shot');else if(pr&&pr[0]===P.gun&&+pr[1]<a.mag)bump(UI.ammo,'refill');HA.am=ak}}
    if(HA.gun!==P.gun){if(HA.gun!=null){bump(UI.ammo,'swap');var on=UI.slots.querySelector('.fx-slot.on');bump(on,'sw')}HA.gun=P.gun}
    UI.ammo.classList.toggle('rel',P.rel>0);
    if(mode==='zombie'&&HA.wave!==wave){if(HA.wave!=null)bump(UI.top,'nw');HA.wave=wave}}
  function coinTick(dt){if(!UI.coinN||UI.coinV==null||!P)return;if(UI.coinV===P.pts)return;var d=P.pts-UI.coinV,st=Math.max(1,Math.abs(d)*Math.min(1,dt*9));UI.coinV=Math.abs(d)<=st?P.pts:UI.coinV+Math.sign(d)*st;UI.coinN.textContent=Math.round(UI.coinV).toLocaleString('fr-FR')}
  function center(t){UI.center.textContent=UI.centerFr=t||'';UI.center.style.display=t?'block':'none'}
  var ICON={pistol:'M14 6h36v6H32l-1 2h-6l-4 8h-7l4-8h-4z',magnum:'M10 7h12l3-2h8v2h21v4H33l-2 3h-6l-4 8h-7l4-8h-4z',smg:'M8 8h8v3h4V6h30v4h6v3H40v4h-5l-1-4h-6v9h-5v-9h-3l-3 7h-6l3-7h-4z',
    rifle:'M2 9h12l6-2h14V5h6v2h22v3H44v3H34v10h-5V13h-6l-3 7h-6l2-7H2z',shotgun:'M2 10h14l8-3h38v3H26v4h-8l-3 7H9l3-7H2z',sniper:'M2 10h12l8-2h12V5h14v3h16v2H34v4h-7l-3 7h-6l3-7H2z',
    lmg:'M4 9h12l6-3h26v4h14v3H44v3h-6v6h-8v-6h-4l-3 6h-6l3-6h-4l-1-3H4z',minigun:'M6 6h22v3h30v2H28v2h30v2H28v3H20v4h-6v-4H6z',ray:'M10 8a6 6 0 0 1 12 0h4v-2h3v2h3v-2h3v2h3v-2h3v2h4a2 2 0 0 1 0 6H22l-3 9h-7l3-9h-1a6 6 0 0 1-4-6z',launcher:'M4 9h10l4-2h6V4h14v3h22v6H38v3h-4v5h-7v-5h-6l-3 6h-6l3-6H4z'};
  ICON.dmr=ICON.rifle;ICON.laser=ICON.ray;ICON.pdw=ICON.smg;ICON.rocket=ICON.launcher;ICON.revolver=ICON.magnum;ICON.carbine=ICON.rifle;ICON.hunter=ICON.sniper;ICON.autoshot=ICON.shotgun;ICON.bullpup=ICON.rifle;ICON.tesla=ICON.ray;
  function popPts(n){if(!UI.pops)return;var s=document.createElement('span');s.textContent=(n>0?'+':'')+n;s.className=n<0?'neg':'';UI.pops.appendChild(s);setTimeout(function(){s.remove()},950)}
  var promptTxt='';function setPrompt(t){if(t===promptTxt)return;promptTxt=t;UI.prompt.innerHTML=t||'';UI.prompt.classList.toggle('on',!!t)}

  /* ---------- Mini-carte ---------- */
  var miniBase=null;
  /* v105 : carte refaite au style du site : papier, encre noire, rouge. Murs à l'encre, sol papier pour les zones ouvertes,
     zones fermées grisées et hachurées avec leur nom, portes en rouge avec leur prix, armureries et boissons bien lisibles.
     M ouvre une grande carte entière avec sa légende (avant elle était coupée et illisible). */
  var hatch=null;
  function hatchPat(g){if(!hatch){var p=document.createElement('canvas');p.width=p.height=12;var q=p.getContext('2d');q.strokeStyle='rgba(20,18,16,.16)';q.lineWidth=1.5;q.beginPath();q.moveTo(-2,14);q.lineTo(14,-2);q.stroke();hatch=p}return g.createPattern(hatch,'repeat')}
  function lockIcon(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=2.2;g.beginPath();g.arc(0,-4,4.5,Math.PI,0);g.stroke();g.fillRect(-7,-4,14,11);g.restore()}
  var MK=16;
  function zoneAt(x,z){return ZG&&ZG[z]?ZG[z][x]:-1}
  function drawMiniBase(){
    var k=MK,c=document.createElement('canvas');c.width=W*k;c.height=H*k;var g=c.getContext('2d'),INK='#141210',PAPER='#fbf8f2';
    g.fillStyle=INK;g.fillRect(0,0,c.width,c.height);
    for(var z=0;z<H;z++)for(var x=0;x<W;x++){var ch=G[z][x];if(ch==='#')continue;var zn=zoneAt(x,z),lk=ZG&&zn>=0&&!UNL[zn];g.fillStyle=lk?'#d9d2c3':PAPER;g.fillRect(x*k,z*k,k,k)}
    if(ZG){g.fillStyle=hatchPat(g);for(z=0;z<H;z++)for(x=0;x<W;x++){var zn2=zoneAt(x,z);if(G[z][x]!=='#'&&zn2>=0&&!UNL[zn2])g.fillRect(x*k,z*k,k,k)}}
    /* obstacles */
    for(z=1;z<H-1;z++)for(x=1;x<W-1;x++){var c2=G[z][x];
      if(c2==='c'){g.fillStyle='#b9b0a0';g.fillRect(x*k+3,z*k+3,k-6,k-6);g.strokeStyle=INK;g.lineWidth=1.5;g.strokeRect(x*k+3,z*k+3,k-6,k-6)}
      else if(c2==='t'){g.fillStyle='rgba(106,122,74,.45)';g.beginPath();g.arc(x*k+k/2,z*k+k/2,k*.34,0,7);g.fill()}}
    /* boissons et armureries */
    PERKS.forEach(function(p){if(perkGone(p))return;var px=p.x/S*k,pz=p.z/S*k;g.fillStyle='#'+new THREE.Color(PK[p.id].col).getHexString();g.beginPath();g.arc(px,pz,k*.42,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()});
    STANDS.forEach(function(s){var px=(s.cx+.5)*k,pz=(s.cy+.5)*k,w=k*1.1;g.fillStyle=INK;g.fillRect(px-w/2,pz-w/2,w,w);g.strokeStyle=STCOL[s.tier||0];g.lineWidth=2.5;g.strokeRect(px-w/2+1.5,pz-w/2+1.5,w-3,w-3);g.fillStyle='#f1ece2';g.font='700 '+(k*.8|0)+'px "IBM Plex Mono", monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('$',px,pz+1)});
    /* noms des zones */
    if(ZG)for(var zj=0;zj<ZN*ZN;zj++){var X0=((zj%ZN)*ZS+1)*k,Y0=(Math.floor(zj/ZN)*ZS+1)*k,WW=(ZS-1)*k,nm=(ZNAME[zj]||'').toUpperCase();
      if(UNL[zj]){g.font='400 '+(k*.95|0)+'px Anton, Impact, sans-serif';var tw=g.measureText(nm).width;g.fillStyle=INK;g.fillRect(X0+3,Y0+3,tw+10,k*1.2);g.fillStyle='#f1ece2';g.textAlign='left';g.textBaseline='middle';g.fillText(nm,X0+8,Y0+3+k*.62)}
      else{g.textAlign='center';g.textBaseline='middle';lockIcon(g,X0+WW/2,Y0+WW/2-k*.5,1.3,'rgba(20,18,16,.55)');g.fillStyle='rgba(20,18,16,.6)';g.font='400 '+(k*.95|0)+'px Anton, Impact, sans-serif';g.fillText(nm,X0+WW/2,Y0+WW/2+k*.7)}}
    /* portes fermées : barre rouge + prix */
    DOORS.forEach(function(d){if(d.open)return;d.cells.forEach(function(q){g.fillStyle='#e2361b';g.fillRect(q[0]*k,q[1]*k,k,k)});var px=d.cx/S*k,pz=d.cz/S*k,txt=String(cost(d.cost));g.font='700 '+(k*.7|0)+'px "IBM Plex Mono", monospace';var tw=g.measureText(txt).width+8,h=k*.95;
      g.fillStyle=INK;g.fillRect(px-tw/2,pz-h/2,tw,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,px,pz+1)});
    miniBase=c;if(bigMap)bigMapDraw(true)}
  function mapDyn(g,cx,cz,sc,big){var now=performance.now(),INK='#141210';
    var IC={med:'#ffffff',ammo:'#9fe36a',coin:'#f0c030'};
    items.forEach(function(it){var x=(it.x-cx)*sc,y=(it.z-cz)*sc;g.fillStyle=IC[it.type]||'#ff7a1a';g.strokeStyle=INK;g.lineWidth=1;g.beginPath();g.arc(x,y,big?3:2.2,0,7);g.fill();g.stroke()});
    DEPS.forEach(function(d){if(d.k==='drone')return;var x=(d.x-cx)*sc,y=(d.z-cz)*sc;g.fillStyle='#6fdc4a';g.strokeStyle=INK;g.lineWidth=1.2;g.fillRect(x-2.5,y-2.5,5,5);g.strokeRect(x-2.5,y-2.5,5,5)});
    ents.forEach(function(e){if(!e.alive||e.kind!=='z')return;var dd=Math.hypot(e.x-P.x,e.z-P.z);if(!big&&dd>40)return;var x=(e.x-cx)*sc,y=(e.z-cz)*sc,r=e.boss?6:(e.type==='brute'||e.type==='giant'?4:2.8)*(big?1.1:1);
      g.fillStyle='#e2361b';g.strokeStyle=INK;g.lineWidth=1.2;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();if(e.boss){g.strokeStyle='#e2361b';g.lineWidth=1.5;g.beginPath();g.arc(x,y,r+3+Math.sin(now/150)*1.5,0,7);g.stroke()}});
    Object.keys(remotes).forEach(function(k){var r=remotes[k];if(!r.al||r.x==null)return;var x=(r.x-cx)*sc,y=(r.z-cz)*sc;g.fillStyle='#3f8cff';g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.arc(x,y,big?5:4,0,7);g.fill();g.stroke();
      if(big){g.font='700 11px "IBM Plex Mono", monospace';var nm=String(r.n||'');var tw=g.measureText(nm).width+8;g.fillStyle=INK;g.fillRect(x-tw/2,y-20,tw,14);g.fillStyle='#f1ece2';g.textAlign='center';g.textBaseline='middle';g.fillText(nm,x,y-13)}});
    g.save();g.translate((P.x-cx)*sc,(P.z-cz)*sc);g.rotate(-P.yaw);var ar=big?1.4:1.1;
    g.fillStyle='rgba(226,54,27,.14)';g.beginPath();g.moveTo(0,0);g.arc(0,0,big?40:34,-Math.PI/2-.5,-Math.PI/2+.5);g.closePath();g.fill();
    g.fillStyle='#e2361b';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(0,-8*ar);g.lineTo(6*ar,6*ar);g.lineTo(0,3*ar);g.lineTo(-6*ar,6*ar);g.closePath();g.fill();g.stroke();g.restore()}
  function drawMini(){
    if(!miniBase)return;var g=UI.mctx,sz=180,c=UI.mini;if(c.width!==sz){c.width=c.height=sz}c.classList.remove('big');c.style.visibility=bigMap?'hidden':'';
    if(bigMap){bigMapDraw();return}if(!UI.bm||!UI.bm.hidden)bigMapShow(false);
    var range=58,sc=sz/range,cx=P.x,cz=P.z;
    g.save();g.fillStyle='#141210';g.fillRect(0,0,sz,sz);g.translate(sz/2,sz/2);g.imageSmoothingEnabled=true;
    g.drawImage(miniBase,(-cx)*sc,(-cz)*sc,W*S*sc,H*S*sc);mapDyn(g,cx,cz,sc,false);g.restore();
    var zn=ZG?zoneAt(Math.floor(P.x/S),Math.floor(P.z/S)):-1,nm=zn>=0?(ZNAME[zn]||''):String(mapName(mapId));g.font='700 10px "IBM Plex Mono", monospace';var tw=Math.min(sz-8,g.measureText(nm.toUpperCase()).width+10);g.fillStyle='#141210';g.fillRect(0,sz-16,tw,16);g.fillStyle='#f1ece2';g.textAlign='left';g.textBaseline='middle';g.fillText(nm.toUpperCase(),5,sz-8)}
  function bigMapShow(on){if(!UI.bm){if(!on)return;var d=document.createElement('div');d.className='fx-bigmap';d.innerHTML='<div class="bm-card"><div class="bm-head"><small>Zone Morte · carte</small><b></b><kbd>M</kbd></div><canvas></canvas><div class="bm-leg"><span><i class="me"></i>Toi</span><span><i class="mate"></i>Potes</span><span><i class="zb"></i>Zombies</span><span><i class="st">$</i>Armurerie</span><span><i class="pk"></i>Boisson</span><span><i class="dr"></i>Porte · prix</span><span><i class="lk"></i>Zone fermée</span></div></div>';cv.parentNode.appendChild(d);UI.bm=d;UI.bmc=d.querySelector('canvas');UI.bmx=UI.bmc.getContext('2d')}
    UI.bm.hidden=!on;if(on)UI.bm.querySelector('.bm-head b').textContent=String(mapName(mapId)).toUpperCase()}
  function bigMapDraw(){if(!miniBase||!P)return;bigMapShow(true);var c=UI.bmc,g=UI.bmx,w=miniBase.width,h=miniBase.height;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    g.drawImage(miniBase,0,0);var sc=MK/S;g.save();mapDyn(g,0,0,sc,true);g.restore()}

  /* ---------- Tir ---------- */
  function fwd(){return new THREE.Vector3(-Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),-Math.cos(P.yaw)*Math.cos(P.pitch))}
  function targetList(){var l=[];ents.forEach(function(e){if(e.alive&&e.m&&!e.untarget)l.push(e.m)});Object.keys(remotes).forEach(function(k){var r=remotes[k];if(r.al&&r.m)l.push(r.m)});return l}
  function fire(){if(P&&P.drink)return;if(LOBBY){lobbyFire();return}
    if(dead||P.down||P.rel>0||P.cd>0)return;if(online&&round&&performance.now()-round.t0<3000)return;var g=GUNS[P.gun],a=P.guns[P.gun];
    if(a.mag<=0){A.dry();reload();P.cd=.3;return}
    var since=performance.now()-(P.lastShot||0);if(!pv('mun'))a.mag--;P.cd=g.rate*(P.perks&&P.perks.rate?.77:1);P.kick=Math.min(.25,P.kick+g.kick*(1-P.aimT*.35));P.shotN++;stats.shots++;A.shot(GUNS[P.gun].model||P.gun);if(P.gun!=='shotgun'&&P.gun!=='sniper'&&P.gun!=='launcher'&&P.gun!=='magnum')casing();shakeT=Math.max(shakeT,g.kick*1.2*(1-(P.aimT||0)*.8));
    P.fireT=1;if(P.gun==='shotgun')P.pumpT=1.6;if(P.gun==='sniper')P.boltT=1.6;P.drumT=1;/* v26 : recul qui remonte l'arme, puis elle redescend toute seule quand on arrête de tirer */var rk=g.kick*(P.aimT>.5?.12:.22)*(P.crouch>.5?.75:1);P.pitch=Math.min(1.45,P.pitch+rk);P.rec=Math.min(.3,(P.rec||0)+rk*.85);P.yaw+=(Math.random()-.5)*rk*.3;P.lastShot=performance.now();smoke();
    if(g.boom){var fd0=fwd(),o0=new THREE.Vector3(P.x+fd0.x*.8,EYE+P.y-.15+fd0.y*.8,P.z+fd0.z*.8);launchNade(o0,fd0);muzzle.material.opacity=1;muzzleL.intensity=3;muzzleL.position.set(P.x,EYE+P.y,P.z);if(a.mag===0&&a.res>0)setTimeout(function(){if(P&&P.guns[P.gun]===a&&a.mag===0)reload()},250);hud();return}
    muzzle.scale.setScalar(.8+Math.random()*.9);muzzle.rotation.z=Math.random()*6;muzzle.material.opacity=1;if(viewGun&&viewGun.userData.core)viewGun.userData.core.material.opacity=1;muzzleL.intensity=3;muzzleL.position.set(P.x,EYE+P.y,P.z);
    var ads=P.aimT>.6,tl=targetList(),hitAny=false,trEnd=null,spr=g.spread*(ads?({sniper:.02,scope:.05,acog:.1,bead:.6,ghost:.5}[OPTIC[P.gun]]||.16):1)*(since>350&&g.pel===1?(ads?.15:.55):1)*(isMoving()?1.4:1)*(P.y>0?1.6:1);
    var origin=new THREE.Vector3(P.x,EYE+P.y,P.z);
    for(var i=0;i<g.pel;i++){
      var dir=fwd();dir.x+=(Math.random()-.5)*spr*2;dir.y+=(Math.random()-.5)*spr*2;dir.z+=(Math.random()-.5)*spr*2;dir.normalize();
      ray.set(origin,dir);ray.far=200;
      var hs=ray.intersectObjects(tl,true),hw=ray.intersectObjects(solidMeshes,false),wd=hw.length?hw[0].distance:1e9;
      if(hs.length&&hs[0].distance<wd){
        var o=hs[0].object,head=!!headOf(o);while(o&&!o.userData.ent)o=o.parent;if(!o)continue;
        var ent=o.userData.ent,ulv2=mode==='zombie'?upLv(P.gun):0,dmg=g.dmg*(1+.4*upLv(P.gun))*(P.perks&&P.perks.dmg?1.5:1)*(head?2:1)*(g.pel>1?Math.max(.4,1-hs[0].distance/30):1);hitAny=true;hitEnt(ent,dmg,head);trEnd=hs[0].point;
        blood(hs[0].point,head);if(ulv2>=3)burnAdd(ent,dmg);
        /* v107 : niveau 2+ = balles perforantes, la balle traverse et touche le zombie suivant */
        if(ulv2>=2){for(var hj=1;hj<hs.length;hj++){if(hs[hj].distance>=wd)break;var o2=hs[hj].object;while(o2&&!o2.userData.ent)o2=o2.parent;if(!o2||o2.userData.ent===ent)continue;var e2=o2.userData.ent;if(e2.alive===false)continue;hitEnt(e2,dmg*.65,false);blood(hs[hj].point,false);if(ulv2>=3)burnAdd(e2,dmg*.65);trEnd=hs[hj].point;break}}
      }else if(hw.length){spark(hw[0].point,0xd8c8a0);hole(hw[0]);if(!trEnd)trEnd=hw[0].point}
    }
    if(g.beam){var fd2=fwd(),bEnd=trEnd||origin.clone().addScaledVector(fd2,80),bSt=new THREE.Vector3(P.x+Math.cos(P.yaw)*.18+fd2.x*.7,EYE+P.y-.12+fd2.y*.7-(P.crouch||0)*.75,P.z-Math.sin(P.yaw)*.18+fd2.z*.7);beam(bSt,bEnd);if(trEnd)explode(bEnd.x,Math.max(.3,bEnd.y),bEnd.z,2.4,85,net.me.name||'Toi',true,true,0x7dff6a)}
    var ulv=upLv(P.gun);if((online||ulv)&&g.pel===1){var fd=fwd(),ta=new THREE.Vector3(P.x+Math.cos(P.yaw)*.22+fd.x*.6,EYE+P.y-.18+fd.y*.6,P.z-Math.sin(P.yaw)*.22+fd.z*.6),tb=trEnd||origin.clone().addScaledVector(fd,60);if(ulv)ctracer(ta,tb,UPGL[ulv]);else tracer(ta,tb)}
    if(hitAny){stats.hits++;UI.hitm.classList.remove('on','kill');void UI.hitm.offsetWidth;UI.hitm.classList.add('on');if(lastKill&&performance.now()-lastKill<60)UI.hitm.classList.add('kill')}
    if(a.mag===0&&a.res>0)setTimeout(function(){if(P&&P.guns[P.gun]===a&&a.mag===0)reload()},250);
    hud();
  }
  /* équipes en ligne : rouge contre bleu (alternance dans l'ordre du salon), pas de tir ami */
  var TSC=[0,0],fpsRoom=null,coop=false,zid=0,lastWaveSeen=0,gameSeed=0,revT=0,revId=null,overSent=false,zAcc=0;
  net.on(function(m){if(m.t==='migrating'){fpsRoom=null;online=false;if(running&&PP.cur()==='fps'){running=false;cancelAnimationFrame(raf);unlock()}}});
  function teamOf(id){var i=net.slot(id);return i<0?0:i%2}
  function myTeam(){return teamOf(net.me.id)}
  function teamAlive(t){var n=0;if(!dead&&myTeam()===t)n++;Object.keys(remotes).forEach(function(k){if(remotes[k].al&&teamOf(k)===t)n++});return n}
  function teamSize(t){return net.players.filter(function(p,i){return i%2===t}).length}
  /* v107 : niveau 3 = balles incendiaires (brûlure dorée quelques secondes) */
  var BURN=[];function burnAdd(e,d){if(!e||e.kind!=='z')return;var f=BURN.find(function(b){return b.e===e});var dps=Math.max(6,d*.18);if(f){f.t=2.6;f.d=Math.max(f.d,dps)}else BURN.push({e:e,t:2.6,d:dps,k:0})}
  /* v113 : terre retournée à l'endroit où un zombie sort du sol (s'efface en quelques secondes) */
  var RFX=[],RFXT=null;function riseFx(x,z,k){if(!scene)return;if(!RFXT)RFXT=tex(128,128,function(g,w,h){var gr=g.createRadialGradient(64,64,6,64,64,62);gr.addColorStop(0,'rgba(24,18,12,1)');gr.addColorStop(.55,'rgba(58,44,30,.95)');gr.addColorStop(.8,'rgba(70,54,36,.5)');gr.addColorStop(1,'rgba(70,54,36,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
      g.strokeStyle='rgba(16,12,8,.9)';g.lineWidth=3;for(var i=0;i<7;i++){var a=i/7*6.28+.3;g.beginPath();g.moveTo(64+Math.cos(a)*14,64+Math.sin(a)*14);g.lineTo(64+Math.cos(a+.2)*34,64+Math.sin(a+.2)*34);g.lineTo(64+Math.cos(a-.1)*52,64+Math.sin(a-.1)*52);g.stroke()}});
    var m=new THREE.Mesh(new THREE.PlaneGeometry(2.4*k,2.4*k),new THREE.MeshBasicMaterial({map:RFXT,transparent:true,depthWrite:false,opacity:0}));m.rotation.x=-Math.PI/2;m.rotation.z=Math.random()*6;m.position.set(x,.03,z);scene.add(m);
    var mound=new THREE.Mesh(new THREE.DodecahedronGeometry(.5*k,0),new THREE.MeshLambertMaterial({color:0x3a2c1e,transparent:true,opacity:1}));mound.scale.set(1.3,.35,1.3);mound.position.set(x,-.25,z);scene.add(mound);
    RFX.push({m:m,mo:mound,t:0});puff(x,.1,z,0x4a3a2a,10,1.4,1.2);puff(x,.1,z,0x2a2018,6,1,1)}
  function riseFxStep(dt){for(var i=RFX.length-1;i>=0;i--){var r=RFX[i];r.t+=dt;r.m.material.opacity=r.t<.2?r.t/.2:r.t<4?1:Math.max(0,1-(r.t-4)/1.5);r.mo.position.y=Math.min(.02,-.25+r.t*.6);r.mo.material.opacity=r.t<3?1:Math.max(0,1-(r.t-3));
      if(r.t>5.5||r.m.parent!==scene){scene&&scene.remove(r.m);scene&&scene.remove(r.mo);r.m.geometry.dispose();r.m.material.dispose();r.mo.geometry.dispose();r.mo.material.dispose();RFX.splice(i,1)}}}
  function burnStep(dt){for(var i=BURN.length-1;i>=0;i--){var b=BURN[i];b.t-=dt;b.k-=dt;if(b.t<=0||!b.e.alive){BURN.splice(i,1);continue}if(b.k<=0){b.k=.4;hitEnt(b.e,b.d*.4,false);if(b.e.m)puff(b.e.x,1+Math.random()*.8,b.e.z,Math.random()<.5?0xffc83a:0xff6a1a,3,1.4,1.1)}}}
  function hitEnt(e,dmg,head){
    if(e.kind==='p'&&online&&(coop||teamOf(e.id)===myTeam())){sfx.play('tick');return}
    if(e.kind==='p'){net.relay({g:'fbhit',to:e.id,d:dmg,by:net.me.name,x:+P.x.toFixed(1),z:+P.z.toFixed(1),h:head?1:0});sfx.play(head?'kill':'hit');e.flash=.12;return}
    if(e.kind==='b'&&online&&!auth){net.send({t:'fb-hit',b:e.i,d:dmg,by:net.me.name});sfx.play('hit');return}
    if(e.kind==='z'&&coop&&!auth){if(!e.alive)return;if(pv('one'))dmg=1e6;net.send({t:'zc-hit',id:e.id,d:dmg,h:head?1:0,x:+P.x.toFixed(1),z:+P.z.toFixed(1)});e.hit=.15;e.lastMine=performance.now();A.hit(head);addPts(10);return}
    damageEnt(e,dmg,net.me.name||'Toi',true,head);
  }
  var lastKill=0;
  function damageEnt(e,dmg,by,mine,head,src){
    if(!e.alive)return;if(!(dmg>0))return;if(e.untarget)return;if(mine&&pv('one')){dmg=e.hp=1;e.shield=0;e.tr=null;head=true}if(e.type==='armored'&&!head)dmg*=.45;if(e.type==='stone'&&!head)dmg*=.4;if(e.boss&&e.shield>0)dmg*=.4;if(e.tr){if(hasTr(e,'ghost')&&Math.random()<.33)return;if(hasTr(e,'armor')&&!head)dmg*=.55;if(hasTr(e,'shield')&&!head){var shx=src&&src.x!=null?src.x:P?P.x:e.x,shz=src&&src.z!=null?src.z:P?P.z:e.z;if(Math.cos(Math.atan2(shx-e.x,shz-e.z)-e.yaw)>.35){dmg*=.2;if(Math.random()<.4)puff(e.x,1.3,e.z,0xd8d8e0,3,2,.6)}}e.calm=0}if(!isFinite(e.hp))e.hp=0;e.hp-=dmg;e.hit=.15;e.flinch=Math.min(.45,.18+dmg/250)*(e.type==='brute'||e.type==='giant'||e.type==='stone'?.25:1)*(e.boss?0:1);
    if(e.kind==='z'&&P&&e.type!=='brute'&&e.type!=='tank'&&e.type!=='giant'&&e.type!=='stone'&&!e.boss){/* v64 : recul calculé depuis le joueur qui a tiré (avant : toujours depuis le chef) */var sx=src&&src.x!=null?src.x:P.x,sz=src&&src.z!=null?src.z:P.z,ka=Math.atan2(e.x-sx,e.z-sz),kf=Math.min(6,dmg/12);e.kbx=(e.kbx||0)+Math.sin(ka)*kf;e.kbz=(e.kbz||0)+Math.cos(ka)*kf}
    if(e.kind==='z'&&mine)addPts(10);
    if(e.hp<=0){e.alive=false;e.headshot=!!head;
      if(mine){kills++;A.kill(head);lastKill=performance.now();if(head)addFeed('Tir dans la tête !');if(e.kind==='z')addPts(e.boss?2000:(ZPTS[e.vk]||ZPTS[e.type]||50)+(head?40:0))}
      if(e.kind==='z'){if(mine)bstKill(e.vk||e.type);if(e.tr)try{zTrDeath(e)}catch(er){}try{modeKill(e)}catch(er){}}
      if(e.kind==='z'){try{zDeathFx(e)}catch(er){}if(e.boss)bossDeath(e)}
      if(e.kind==='z'){var r=Math.random();if(e.type==='brute'||e.type==='giant'||e.boss){addItem('coin',e.x,e.z);addItem('ammo',e.x+1,e.z);addItem('med',e.x-1,e.z)}else if(r<.3)addItem('coin',e.x,e.z);else if(r<.39)addItem('ammo',e.x,e.z);else if(r<.435)addItem('med',e.x,e.z);/* v80 : munitions et soins -10 %, et 7 % de chance d'un loot spécial (v102) */if(Math.random()<.07)addItem(PP.pick(PWK),e.x+.7,e.z+.4)}
      if(e.type==='exploder'){var ex=e.x,ez=e.z;setTimeout(function(){explode(ex,1,ez,4.2,110,'un kamikaze',true)},60)}
      if(e.kind==='b'){var t=by+' a éliminé '+e.name;addFeed(t);if(online&&auth)net.broadcast({t:'fb-feed',txt:t})}
      e.dieT=e.kind==='z'?4.5:1.2;if(e.kind==='z'){startDeath(e);A.zdie(e)}
    }else if(mine)A.hit(head);
    hud();
  }
  var sparks=[],shakeT=0,holes=[],smokes=[];
  function blood(p,head){for(var i=0;i<(head?22:9);i++){var m=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.06),new THREE.MeshBasicMaterial({color:i%3?0x8a0c0c:0xc41a1a}));m.position.copy(p);scene.add(m);sparks.push({m:m,v:new THREE.Vector3((Math.random()-.5)*(head?6:3.5),Math.random()*(head?5:3),(Math.random()-.5)*(head?6:3.5)),t:.6})}}
  function hole(h){if(!h.face)return;var n=h.face.normal.clone();var m=new THREE.Mesh(new THREE.CircleGeometry(.05,8),new THREE.MeshBasicMaterial({color:0x1a1612,transparent:true,opacity:.85,depthWrite:false}));m.position.copy(h.point).addScaledVector(n,.01);m.lookAt(h.point.clone().add(n));scene.add(m);holes.push(m);if(holes.length>60)scene.remove(holes.shift())}
  function smoke(){var d=fwd();var m=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:0xcfcfcf,transparent:true,opacity:.35,depthWrite:false}));m.position.set(P.x+d.x*1.1+Math.cos(P.yaw)*.15,EYE+P.y+d.y*1.1-.12,P.z+d.z*1.1-Math.sin(P.yaw)*.15);scene.add(m);smokes.push({m:m,t:.7})}
  function startDeath(e){if(e.m&&e.m.userData.blob)e.m.userData.blob.visible=false;
    var a=Math.atan2(e.x-P.x,e.z-P.z);e.fx=Math.sin(a);e.fz=Math.cos(a);e.roll=(Math.random()-.5)*.6;
    /* le corps tombe là où il y a de la place, jamais à travers un mur */
    var len=2.2*(e.m.scale.x||1);[0,Math.PI/2,-Math.PI/2,Math.PI,Math.PI/4,-Math.PI/4].some(function(o){var fx=Math.sin(a+o),fz=Math.cos(a+o);for(var s=.5;s<=len;s+=.5)if(solid(e.x+fx*s,e.z+fz*s))return false;e.fx=fx;e.fz=fz;return true});
    if(e.headshot&&e.m.userData.parts){e.m.userData.parts.head.visible=false;blood(new THREE.Vector3(e.x,1.8*(e.m.scale.y||1),e.z),true)}
    var pool=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0x3a0303,transparent:true,opacity:.8,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.position.set(e.x+e.fx*1.1,.03,e.z+e.fz*1.1);pool.scale.setScalar(.01);scene.add(pool);e.pool=pool;
  }
  function stepDeath(e,dt){
    var tt=4.5-e.dieT,p=e.m.userData.parts,sc=e.m.scale.x;
    if(ZT[e.type]&&ZT[e.type].boss){bossDie(e,dt,tt);if(e.pool)e.pool.scale.setScalar(Math.max(.01,Math.min(1,tt/1.8)*2.2));return}
    if(e.type==='crawler'){if(p){p.arms[0].rotation.x=2.9;p.arms[1].rotation.x=2.4;p.head.rotation.x=1.1;p.jaw.rotation.x=.6;p.root.position.y=.12}if(tt>3.6)e.m.position.y-=dt*.4;if(e.pool){e.pool.scale.setScalar(Math.max(.01,Math.min(1,tt/1.8)*sc));if(tt>3.6)e.pool.material.opacity=Math.max(0,.85-(tt-3.6)*.9)}return}
    if(tt<.28){var k=tt/.28;if(p){p.legs[0].rotation.x=-k*.9;p.legs[1].rotation.x=-k*.7;p.arms[0].rotation.x=-1.4-k*1.2;p.arms[1].rotation.x=-1.2-k*1.4;p.root.rotation.x=k*.3}e.m.position.y=-k*.35*sc;e.m.position.x=e.x+e.fx*k*.25;e.m.position.z=e.z+e.fz*k*.25}
    else if(tt<1){var u=(tt-.28)/.72,eu=u*u;e.m.rotation.x=-eu*1.52;e.m.rotation.z=e.roll*eu;e.m.position.y=-.35*sc*(1-eu)+.05;e.m.position.x=e.x+e.fx*(.25+eu*.3);e.m.position.z=e.z+e.fz*(.25+eu*.3);if(p){p.arms[0].rotation.x=-2.6+Math.sin(tt*14)*.5;p.arms[1].rotation.x=-2.6-Math.sin(tt*14)*.5;p.root.rotation.x=.3-eu*.3;if(p.jaw)p.jaw.rotation.x=.7}}
    else if(tt<1.3){if(!e.dusted){e.dusted=1;dust(e.x+e.fx*1.2,e.z+e.fz*1.2);shakeT=Math.max(shakeT,.05)}e.m.rotation.x=-1.52+Math.sin((tt-1)/.3*Math.PI)*.12;if(p){p.arms[0].rotation.x=-2.9;p.arms[1].rotation.x=-2.2;p.legs[0].rotation.x=-.2;p.legs[1].rotation.x=.15}}
    else if(tt>3.6){e.m.position.y-=dt*.6}
    /* le corps se détend en tombant : genoux et coudes reviennent presque droits, bras écartés, buste aligné */
    if(p&&p.knees){var rl=Math.min(1,dt*8);p.knees[0].rotation.x+=(-.12-p.knees[0].rotation.x)*rl;p.knees[1].rotation.x+=(-.28-p.knees[1].rotation.x)*rl;p.elbows[0].rotation.x+=(.25-p.elbows[0].rotation.x)*rl;p.elbows[1].rotation.x+=(.5-p.elbows[1].rotation.x)*rl;
      if(tt>.28){p.arms[0].rotation.z+=(-.9-p.arms[0].rotation.z)*rl;p.arms[1].rotation.z+=(.7-p.arms[1].rotation.z)*rl}p.torso.rotation.y*=1-rl;p.root.position.y*=1-rl;p.head.rotation.z+=(.5-p.head.rotation.z)*rl}
    if(e.pool){var ps=Math.min(1,tt/1.8)*(1.1*sc);e.pool.scale.setScalar(Math.max(.01,ps));if(tt>3.6)e.pool.material.opacity=Math.max(0,.85-(tt-3.6)*.9)}
  }
  function dust(x,z){for(var i=0;i<10;i++){var m=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.14),new THREE.MeshLambertMaterial({color:0x6a5a48}));m.position.set(x+(Math.random()-.5),.2,z+(Math.random()-.5));scene.add(m);sparks.push({m:m,v:new THREE.Vector3((Math.random()-.5)*3,2+Math.random()*3,(Math.random()-.5)*3),t:.7})}}
  function casing(){var m=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.08),new THREE.MeshBasicMaterial({color:0xd4a32a}));var rx=Math.cos(P.yaw),rz=-Math.sin(P.yaw);m.position.set(P.x+rx*.25-Math.sin(P.yaw)*.4,EYE+P.y-.15,P.z+rz*.25-Math.cos(P.yaw)*.4);scene.add(m);sparks.push({m:m,v:new THREE.Vector3(rx*2.5+(Math.random()-.5),2.2+Math.random(),rz*2.5+(Math.random()-.5)),t:.6})}
  function spark(p,col){for(var i=0;i<5;i++){var m=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.05),new THREE.MeshBasicMaterial({color:col}));m.position.copy(p);scene.add(m);sparks.push({m:m,v:new THREE.Vector3((Math.random()-.5)*4,Math.random()*3,(Math.random()-.5)*4),t:.35})}}
  /* grenades du lance-grenades : arc, rebond léger, explosion au contact */
  function launchNade(o,d){var G0=GUNS[P.gun]||GUNS.launcher,rk=!!G0.rk,m=new THREE.Mesh(rk?new THREE.CylinderGeometry(.06,.09,.5,8):new THREE.SphereGeometry(.09,10,8),new THREE.MeshLambertMaterial({color:rk?0xd8d0c0:0x4f5d33,emissive:rk?0x552200:0x221a00}));m.position.copy(o);if(rk)m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());scene.add(m);
    nades.push({m:m,v:rk?d.clone().multiplyScalar(48):d.clone().multiplyScalar(26).add(new THREE.Vector3(0,2.2,0)),t:3,rk:rk,r:G0.rad||4.6,dmg:G0.dmg*(1+.4*upLv(P.gun))*(P.perks&&P.perks.dmg?1.5:1)})}
  function stepNades(dt){
    nades.forEach(function(n){n.t-=dt;if(!n.rk)n.v.y-=12*dt;var p=n.m.position,np=p.clone().addScaledVector(n.v,dt),hitZ=false;
      ents.forEach(function(e){if(e.alive&&e.kind!=='p'&&Math.hypot(e.x-np.x,e.z-np.z)<e.r+.35&&np.y<2.2*(e.m?e.m.scale.y:1))hitZ=true});
      if(hitZ||np.y<=.08||solid(np.x,np.z)||n.t<=0){explode(p.x,Math.max(.3,p.y),p.z,n.r||4.6,n.dmg||GUNS.launcher.dmg,net.me.name||'Toi',true,true);n.t=-1;return}
      p.copy(np);if(!n.rk)n.m.rotation.x+=dt*12;if(Math.random()<.5){var s=new THREE.Mesh(new THREE.SphereGeometry(.06,6,4),new THREE.MeshBasicMaterial({color:0xbbbbbb,transparent:true,opacity:.4,depthWrite:false}));s.position.copy(p);scene.add(s);smokes.push({m:s,t:.5})}});
    nades=nades.filter(function(n){if(n.t<0){scene.remove(n.m);return false}return true});
  }
  function beam(a,b){var d=new THREE.Vector3().subVectors(b,a),len=d.length(),m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,len,8,1,true),new THREE.MeshBasicMaterial({color:0x9dff7a,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());scene.add(m);tracers.push({m:m,t:.16})}
  function explode(x,y,z,r,dmg,by,mine,fromPlayer,col){
    if(!scene)return;if(col)A.zap(Math.hypot(x-(P?P.x:x),z-(P?P.z:z)));else A.boom(Math.hypot(x-(P?P.x:x),z-(P?P.z:z)));
    var f=new THREE.Mesh(BOOMG||(BOOMG=new THREE.SphereGeometry(1,16,12)),new THREE.MeshBasicMaterial({color:col||0xffb040,transparent:true,opacity:.95,depthWrite:false}));f.position.set(x,y,z);scene.add(f);booms.push({m:f,t:.45,r:r,col:col});
    var L=BL.length?BL[BLi++%BL.length]:null;if(L){L.color.setHex(col||0xffa040);L.distance=r*4;L.intensity=6;L.position.set(x,y+.5,z);booms.push({l:L,t:.3,keep:1})}
    if(!SPKG){SPKG=new THREE.BoxGeometry(.1,.1,.1);SPKG.userData.keep=1}for(var i=0;i<22;i++){var m=new THREE.Mesh(SPKG,new THREE.MeshBasicMaterial({color:i%3?0x2a2622:0xff8a30}));m.position.set(x,y,z);scene.add(m);sparks.push({m:m,v:new THREE.Vector3((Math.random()-.5)*12,Math.random()*9,(Math.random()-.5)*12),t:.8})}
    dust(x,z);if(coop&&auth&&!fromPlayer&&dmg>0)Object.keys(remotes).forEach(function(k){var rr=remotes[k],dr=Math.hypot(rr.x-x,rr.z-z);if(rr.al===1&&dr<r)net.to(k,{t:'zc-dmg',d:Math.round(dmg*(1-dr/r)*.6),by:by})});if(P){var dp=Math.hypot(P.x-x,P.z-z);shakeT=Math.max(shakeT,Math.max(0,.5-dp/30));if(dp<r&&!dead&&dmg>0&&!P.down)hurt(Math.round((fromPlayer?.35:1)*dmg*(1-dp/r)*.6),by,x,z)}
    ents.forEach(function(e){if(!e.alive||e.kind==='p')return;var d=Math.hypot(e.x-x,e.z-z);if(d<r){var dd=dmg*(1-d/r*.7);if(e.kind==='b'&&online&&!auth)return;if(e.kind==='z'&&coop&&!auth){if(mine&&dd>0)net.send({t:'zc-hit',id:e.id,d:dd,h:0,x:+x.toFixed(1),z:+z.toFixed(1)});return}damageEnt(e,dd,by,!!mine,false,{x:x,z:z});var a=Math.atan2(e.x-x,e.z-z);e.kbx=(e.kbx||0)+Math.sin(a)*8;e.kbz=(e.kbz||0)+Math.cos(a)*8}});
  }
  function stepBooms(dt){booms.forEach(function(b){b.t-=dt;if(b.m){var k=1-b.t/.45;b.m.scale.setScalar(.3+k*b.r*.9);b.m.material.opacity=Math.max(0,b.t/.45);b.m.material.color.setHex(b.col?(k<.4?b.col:0x2a6a2a):k<.4?0xffd070:0x8a6a50)}if(b.l)b.l.intensity=Math.max(0,b.t*20)});booms=booms.filter(function(b){if(b.t<=0){if(b.keep){b.l.intensity=0}else{scene.remove(b.m||b.l);if(b.m&&b.m.material)b.m.material.dispose()}return false}return true})}
  function reload(){if(P.drink)return;var g=GUNS[P.gun],a=P.guns[P.gun];if(P.rel>0||a.mag>=magOf(P.gun)||a.res<=0)return;P.rel=g.rel*(P.fastRel?.6:1)*(P.perks&&P.perks.reload?.5:1)*(mode==='zombie'&&upLv(P.gun)?.82:1);P.relMax=P.rel;P.relSnd=0;aiming=false;A.rel(0);hud()}
  function finishReload(){var g=GUNS[P.gun],a=P.guns[P.gun],need=magOf(P.gun)-a.mag,take=a.res===Infinity?need:Math.min(need,a.res);a.mag+=take;if(a.res!==Infinity)a.res-=take;hud()}
  function switchGun(k){if(P.drink||!k||!P.guns[k]||k===P.gun||dead)return;P.prev=P.gun;P.gun=k;P.rel=0;P.cd=.35;aiming=false;P.drawT=1;setViewGun();hud();A.draw()}
  function cycle(d){var own=P.inv;var i=own.indexOf(P.gun);switchGun(own[(i+d+own.length)%own.length])}
  /* ajoute une arme : 4 emplacements max, sinon elle remplace l'arme en main (jamais le dernier pistolet) */
  function giveGun(t,full){var g=GUNS[t];if(P.guns[t]){P.guns[t].res+=full?g.mag*4:g.mag*2;return}
    if(P.inv.length>=MAXSLOT){var out=P.gun;delete P.guns[out];P.inv[P.inv.indexOf(out)]=t;addFeed(GUNS[out].n+' remplacé')}else P.inv.push(t);
    P.guns[t]={mag:g.mag,res:g.mag*(full?4:2)};P.gun=null;switchGun(t)}
  /* v29 : G pose l'arme en main par terre (un pote peut la ramasser) */

  /* ---------- v104 : inventaire (Tab, ou onglet Inventaire de l'armurerie) ----------
     Ranger ses armes (l'ordre = les touches 1 à 4), jeter une arme, garder des trousses de soin et des caisses de munitions
     pour plus tard (H = se soigner), et donner soins, munitions ou défenses à un coéquipier du salon. */
  var BAGMAX={med:3,ammo:3},invOpen=false,invTo=null;
  function bag(){P.bag=P.bag||{med:0,ammo:0};return P.bag}
  function useMed(){if(!P||dead||P.down)return;var b=bag();if(!b.med){A.deny();PP.toast('Pas de trousse de soin','warn');return}if(P.hp>=maxHp()){A.deny();PP.toast('Tu as déjà toute ta vie','warn');return}b.med--;P.hp=Math.min(maxHp(),P.hp+50);A.pick();flashScreen('#3fbf6a');addFeed('Trousse utilisée · +50 vie');hud();invRefresh()}
  function useAmmo(){if(!P||dead)return;var b=bag();if(!b.ammo){A.deny();return}b.ammo--;P.inv.forEach(function(k){var a=P.guns[k];if(a&&a.res!==Infinity)a.res+=magOf(k)*3});A.pick();addFeed('Caisse de munitions ouverte');hud();invRefresh()}
  function mates(){var l=[];if(!coop||!online)return l;Object.keys(remotes).forEach(function(k){var r=remotes[k];if(r&&r.n&&r.al!==0)l.push({id:k,n:r.n,d:P?Math.hypot((r.x||0)-P.x,(r.z||0)-P.z):0})});l.sort(function(a,b){return a.d-b.d});return l}
  function giveItem(k){var M=mates();if(!M.length){PP.toast('Personne à qui donner','warn');return}var to=invTo&&M.some(function(m){return m.id===invTo})?invTo:M[0].id,who=M.filter(function(m){return m.id===to})[0];
    if(k==='med'||k==='ammo'){var b=bag();if(!b[k]){A.deny();return}b[k]--}else{P.kit=P.kit||{};if(!(P.kit[k]>0)){A.deny();return}P.kit[k]--}
    net.to(to,{t:'zc-give',k:k,n:1,by:net.me.name||'?'});A.buy();addFeed('Tu as donné '+INVN[k]+' à '+who.n);invRefresh()}
  var INVN={med:'une trousse de soin',ammo:'une caisse de munitions',turret:'une tourelle',wire:'des barbelés',mine:'une mine',drone:'un drone',barrier:'une barrière'};
  function gotItem(m){if(!P||!INVN[m.k])return;if(m.k==='med'||m.k==='ammo'){var b=bag();b[m.k]=Math.min(9,(b[m.k]||0)+(m.n||1))}else{P.kit=P.kit||{};P.kit[m.k]=(P.kit[m.k]||0)+(m.n||1)}A.pick();PP.toast(String(m.by||'Un pote')+' t\'a donné '+INVN[m.k],'ok');addFeed(String(m.by||'?')+' t\'a donné '+INVN[m.k]);hud();invRefresh()}
  function invMove(i,d){var j=i+d;if(j<0||j>=P.inv.length)return;var t=P.inv[i];P.inv[i]=P.inv[j];P.inv[j]=t;A.ui&&A.ui();hud();invRefresh()}
  function invSort(){var g=P.gun;P.inv.sort(function(a,b){return (GUNS[b].tier-GUNS[a].tier)||(GUNS[b].dmg*GUNS[b].pel/GUNS[b].rate-GUNS[a].dmg*GUNS[a].pel/GUNS[a].rate)});P.gun=g;hud();invRefresh()}
  function invDrop(k){if(k==='pistol'){A.deny();PP.toast('Le pistolet reste avec toi','warn');return}if(P.inv.length<=1)return;var cur=P.gun;if(cur!==k){P.gun=k}dropGun();if(cur!==k&&P.guns[cur])switchGun(cur);invRefresh()}
  function invBody(){var b=bag(),M=mates(),h='<div class="inv-cols"><section><h5>Armes <small>l\'ordre = touches 1 à '+MAXSLOT+'</small></h5><ol class="inv-guns">';
    P.inv.forEach(function(k,i){var g=GUNS[k],a=P.guns[k],lv=upLv(k);var u=upInfo(k);h+='<li class="t'+g.tier+(k===P.gun?' on':'')+' lv'+lv+'" style="--i:'+i+'"><kbd>'+(i+1)+'</kbd><span class="inv-ico g3">'+gunImg(k,lv)+'</span><span class="inv-n"><b>'+g.n+'</b><small>'+(a.res===Infinity?'∞':a.mag+' / '+a.res)+' · '+(OPTN[OPTIC[k]]||'')+'</small>'+upPips(lv)+'</span>'+
      (u.mx?'<span class="inv-upb max">★★★ MAX</span>':shopOpen?(u.lk?'<span class="inv-upb lock">🔒 '+STN[u.lk]+'</span>':'<button type="button" class="inv-upb u'+(lv+1)+(u.ok?'':' no')+'" data-inv="upg" data-k="'+k+'" title="'+esc(UPB[lv+1])+'">▲ Niv. '+(lv+1)+'<b>'+u.p.toLocaleString('fr-FR')+'</b></button>'):'<span class="inv-upb hint" title="'+esc(UPB[lv+1])+'">▲ Niv. '+(lv+1)+'<small>à l\'armurerie</small></span>')+
      '<span class="inv-act"><button type="button" data-inv="up" data-i="'+i+'"'+(i?'':' disabled')+' title="Monter">↑</button><button type="button" data-inv="dn" data-i="'+i+'"'+(i<P.inv.length-1?'':' disabled')+' title="Descendre">↓</button><button type="button" data-inv="drop" data-k="'+k+'"'+(k==='pistol'||P.inv.length<=1?' disabled':'')+'>Jeter</button></span></li>'});
    for(var e2=P.inv.length;e2<MAXSLOT;e2++)h+='<li class="empty"><kbd>'+(e2+1)+'</kbd><span class="inv-n"><small>emplacement libre</small></span></li>';
    h+='</ol><button type="button" class="inv-sort" data-inv="sort">Trier : les plus fortes d\'abord</button></section><section><h5>Sac</h5><ul class="inv-bag">';
    function row(k,n,cnt,max,use,ico){var sv='<svg viewBox="0 0 24 24"><path d="'+ico+'"/></svg>',ek=k==='med'?'heal':k,u3=EQ3[ek]&&eqThumb(ek);return '<li><span class="inv-ico '+(u3?'g3':'s')+'">'+(u3?'<img class="gimg" src="'+u3+'" alt="">':sv)+'</span><span class="inv-n"><b>'+n+'</b><small>× '+cnt+(max?' / '+max:'')+'</small></span><span class="inv-act">'+(use?'<button type="button" data-inv="'+use+'"'+(cnt?'':' disabled')+'>'+(use==='med'?'Utiliser <kbd>H</kbd>':'Ouvrir')+'</button>':'')+'<button type="button" data-inv="give" data-k="'+k+'"'+(cnt&&M.length?'':' disabled')+'>Donner</button></span></li>'}
    h+=row('med','Trousse de soin',b.med,BAGMAX.med,'med',XI.heal)+row('ammo','Caisse de munitions',b.ammo,BAGMAX.ammo,'ammo',XI.ammo);
    P.kit=P.kit||{};DEFK.forEach(function(k){if(P.kit[k]>0)h+=row(k,DEFN[k],P.kit[k],0,null,XI[k]||XI.turret)});
    h+='</ul><h5>Donner à</h5>';
    if(M.length){if(!invTo||!M.some(function(m){return m.id===invTo}))invTo=M[0].id;h+='<div class="inv-mates">'+M.map(function(m){return '<button type="button" data-inv="to" data-id="'+esc(m.id)+'" class="'+(m.id===invTo?'on':'')+'">'+esc(m.n)+'<small>'+Math.round(m.d)+' m</small></button>'}).join('')+'</div>'}
    else h+='<p class="inv-none">Joue en salon avec des potes pour leur donner des objets.</p>';
    return h+'</section></div>'}
  function invHtml(){return '<div class="inv"><div class="sh2-head"><div><small>Zone Morte</small><b>Inventaire</b></div><button type="button" class="sh2-x" data-inv="close">Fermer <kbd>Tab</kbd></button></div>'+invBody()+'</div>'}
  function invRefresh(){if(invOpen&&UI.inv)UI.inv.innerHTML=invHtml();if(shopOpen&&shopTab==='i'&&UI.shop)UI.shop.innerHTML=shopHtml()}
  function invToggle(on){if(on==null)on=!invOpen;if(on&&(!P||dead||shopOpen||mode!=='zombie'))return;invOpen=on;if(!UI.inv){UI.inv=document.createElement('div');UI.inv.className='fps-inv';cv.parentNode.appendChild(UI.inv);UI.inv.addEventListener('click',invClick);UI.inv.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true})}
    if(on){keys={};mouseDown=false;aiming=false;UI.inv.innerHTML=invHtml();UI.inv.hidden=false;A.ui&&A.ui();unlock()}else{UI.inv.hidden=true;keys={};lock()}}
  function invClick(e){var b=e.target.closest('[data-inv]');if(!b||!P)return;e.preventDefault();e.stopPropagation();var a=b.dataset.inv;
    if(a==='close'){invToggle(false);return}if(a==='up')invMove(+b.dataset.i,-1);else if(a==='dn')invMove(+b.dataset.i,1);else if(a==='drop')invDrop(b.dataset.k);else if(a==='sort')invSort();
    else if(a==='med')useMed();else if(a==='ammo')useAmmo();else if(a==='give')giveItem(b.dataset.k);else if(a==='to'){invTo=b.dataset.id;invRefresh()}else if(a==='upg'){var p0=P.pts;upgradeGun(b.dataset.k,b);if(P.pts<p0){invRefresh();var li=(shopOpen?UI.shop:UI.inv).querySelector('[data-inv="drop"][data-k="'+b.dataset.k+'"]');var row=li&&li.closest('li');if(row)row.classList.add('lvup')}}}
  function dropGun(){if(!P||dead||P.down||mode!=='zombie'||P.inv.length<=1||P.gun==='pistol'||P.gun==='laser')return;var t=P.gun,fd=fwd(),x=P.x+fd.x*1.6,z=P.z+fd.z*1.6;if(solid(x,z)){x=P.x;z=P.z}
    delete P.guns[t];P.inv.splice(P.inv.indexOf(t),1);if(P.up)delete P.up[t];P.gun=null;switchGun(P.inv[0]);P.dropT=performance.now();
    if(coop&&!auth)net.send({t:'zc-drop',ty:t,x:+x.toFixed(2),z:+z.toFixed(2)});else addItem(t,x,z);addFeed(GUNS[t].n+' posé par terre');A.pick()}
  /* v29 : emotes avec B (salut, danse, victoire, muscles) : ton perso apparaît en vue extérieure, et tes potes le voient */
  /* v60 : 8 emotes choisies dans une roue (B puis 1 à 8), animations de tout le corps, caméra qui tourne autour de toi */
  /* v104 : roue d'emotes. Maintiens B : la roue s'ouvre, bouge la souris vers une emote, relâche B pour la jouer.
     Molette (ou Q/D) pour changer de page, 1 à 8 pour choisir directement, relâcher au centre = annuler. 24 emotes. */
  var EMOTES=['Salut','Danse','Victoire','Muscles','Bravo','Robot','Dab','Fou rire',
    'Moulinet','Pompes','Salut militaire','Air guitare','Désespoir','Bof','Bras croisés','Sauts de joie',
    'Disco','Rebond','Méditation','Zombie','Coucou','Pouce','Révérence','Pas chassé'],emoteI=0,selfM=null,emoteMenu=false,WPG=8,emoPage=0;
  function emoteMenuToggle(on){emoteMenu=on;var m=UI.emo;if(!m){m=UI.emo=document.createElement('div');m.className='fx-wheel';cv.parentNode.appendChild(m)}
    if(on){emoSel=-1;emoAX=emoAY=0;emoOpenT=performance.now();if(lastEmo!=null)emoPage=Math.floor(lastEmo/WPG);emoRender();m.hidden=false;m.classList.remove('in');void m.offsetWidth;m.classList.add('in')}else m.hidden=true}
  function emoRender(){var m=UI.emo;if(!m)return;var np=Math.ceil(EMOTES.length/WPG),h='<div class="fw-ring">';
    for(var k=0;k<WPG;k++){var id=emoPage*WPG+k;if(id>=EMOTES.length)break;var a=k/WPG*Math.PI*2,x=Math.sin(a)*112,y=-Math.cos(a)*112;h+='<span class="fw-it" data-k="'+k+'" style="--x:'+x.toFixed(1)+'px;--y:'+y.toFixed(1)+'px;--i:'+k+'"><kbd>'+(k+1)+'</kbd>'+EMOTES[id]+'</span>'}
    h+='<i class="fw-arrow"></i><div class="fw-mid"><b>'+(emoSel>=0?EMOTES[emoSel]:'Emotes')+'</b><small>'+(emoSel>=0?'relâche B':'vise une emote')+'</small></div></div><div class="fw-pages">';
    for(var q=0;q<np;q++)h+='<em class="'+(q===emoPage?'on':'')+'">'+(q+1)+'</em>';
    m.innerHTML=h+'<small>molette ou Q / D : page · 1 à 8 · clic</small></div>';emoDraw()}
  function emoDraw(){if(!UI.emo)return;var ks=emoSel>=0&&Math.floor(emoSel/WPG)===emoPage?emoSel%WPG:-1;UI.emo.querySelectorAll('.fw-it').forEach(function(sp){sp.classList.toggle('on',+sp.dataset.k===ks)});
    var ar=UI.emo.querySelector('.fw-arrow');if(ar){ar.style.opacity=ks>=0?1:0;ar.style.transform='rotate('+(ks*360/WPG)+'deg)'}
    var mb=UI.emo.querySelector('.fw-mid b'),ms=UI.emo.querySelector('.fw-mid small');if(mb){mb.textContent=emoSel>=0?EMOTES[emoSel]:'Emotes';ms.textContent=emoSel>=0?'relâche B ou clic':'vise une emote'}}
  function emoPageGo(d){var np=Math.ceil(EMOTES.length/WPG);emoPage=(emoPage+d+np)%np;emoSel=-1;emoAX=emoAY=0;emoRender()}
  var emoSel=-1,emoAX=0,emoAY=0,emoOpenT=0,bDownT=0,lastEmo=null;
  function emoMove(dx,dy){emoAX+=dx;emoAY+=dy;var mg=Math.hypot(emoAX,emoAY);if(mg>90){emoAX*=90/mg;emoAY*=90/mg;mg=90}
    var n=-1;if(mg>28){var a=Math.atan2(emoAX,-emoAY),k=((Math.round(a/(Math.PI*2/WPG))%WPG)+WPG)%WPG,id=emoPage*WPG+k;if(id<EMOTES.length)n=id}if(n!==emoSel){emoSel=n;emoDraw();if(n>=0)try{sfx.play('tick')}catch(e){}}}
  function startEmote(id){if(!P||dead||P.down||shopOpen)return;if(id==null){if(P.emote){P.emote=null;return}emoteMenuToggle(!emoteMenu);return}if(id<0){emoteMenuToggle(false);return}lastEmo=id;
    emoteMenuToggle(false);if(selfM){if(selfM.parent)selfM.parent.remove(selfM);selfM=null}P.emote={id:id,t:0};aiming=false;sendAcc=0}/* v114 : plus de nom d'emote affiché au centre (inutile, demandé par Anis) */
  function emotePose(p,id,t){if(!p||!p.arms||!p.elbows)return;var k=Math.min(1,t*5),s=Math.sin(t*7),q={a0x:0,a1x:0,a0z:0,a1z:0,e0x:0,e1x:0,l0:0,l1:0,lz0:0,lz1:0,k0:0,k1:0,tx:0,ty:0,tz:0,hx:0,hy:0,hz:0,ry:0,rz:0,rx:0};
    if(id===0){q.a1z=2.55+Math.sin(t*10)*.28;q.e1x=.35;q.a0z=-.12;q.hz=-.12;q.tz=-.05}
    else if(id===1){var d=Math.sin(t*6),b=Math.abs(Math.sin(t*12));q.a0x=1.3+d*.8;q.a1x=1.3-d*.8;q.a0z=-.45;q.a1z=.45;q.e0x=1.0;q.e1x=1.0;q.ty=d*.45;q.rz=d*.12;q.ry=-b*.06;q.k0=.25+b*.25;q.k1=.25+b*.25;q.l0=-.1;q.l1=-.1;q.hz=-d*.18}
    else if(id===2){var j=Math.max(0,Math.sin(t*5.5)),pu=Math.sin(t*11)*.2;q.a0z=-2.75-pu;q.a1z=2.75+pu;q.ry=j*.38;q.k0=q.k1=(1-j)*.35;q.l0=q.l1=-(1-j)*.2;q.hx=-.25}
    else if(id===3){var f=.5+.5*Math.sin(t*4);q.a0z=-1.45;q.a1z=1.45;q.e0x=1.7+f*.5;q.e1x=1.7+f*.5;q.tx=-.12;q.k0=q.k1=.15;q.hx=-.1;q.ty=Math.sin(t*2)*.25}
    else if(id===4){var c=Math.abs(Math.sin(t*13));q.a0x=1.25;q.a1x=1.25;q.a0z=.18+c*.25;q.a1z=-.18-c*.25;q.e0x=.7;q.e1x=.7;q.hx=-.08;q.ry=Math.abs(Math.sin(t*6.5))*.03}
    else if(id===5){var st=Math.sin(t*3)>0?1:-1,st2=Math.sin(t*3+1)>0?1:-1;q.a0x=st>0?1.6:.2;q.a1x=st>0?.2:1.6;q.e0x=1.57;q.e1x=1.57;q.hy=st2*.5;q.ty=st*.2;q.l0=st>0?.35:0;q.l1=st>0?0:.35}
    else if(id===6){var dk=Math.min(1,(t%2.4)*6);q.a1z=2.35*dk;q.a1x=.4*dk;q.a0x=1.45*dk;q.a0z=.75*dk;q.e0x=2.2*dk;q.hx=.45*dk;q.hy=-.5*dk;q.tx=.12*dk}
    else if(id===8){var w=t*9;q.a0z=-1.6;q.a1z=1.6;q.a0x=Math.sin(w)*2.4;q.a1x=Math.sin(w+Math.PI)*2.4;q.ty=Math.sin(w)*.2;q.k0=q.k1=.2}
    else if(id===9){var pu2=.5+.5*Math.sin(t*5);q.rx=1.45;q.ry=.35-pu2*.18;q.a0x=-1.5+pu2*.5;q.a1x=-1.5+pu2*.5;q.e0x=pu2*1.4;q.e1x=pu2*1.4;q.hx=-.6}
    else if(id===10){q.a1z=1.25;q.a1x=.35;q.e1x=2.35;q.hx=-.05;q.a0z=-.05}
    else if(id===11){var st3=Math.sin(t*18)*.25,bb=Math.abs(Math.sin(t*4));q.a0x=1.1;q.a0z=-.3;q.e0x=1.2;q.a1x=.4+st3;q.a1z=.2;q.e1x=1.4;q.tx=.12+bb*.12;q.hx=bb*.4-.1;q.k0=q.k1=.25+bb*.15}
    else if(id===12){q.a1x=2.3;q.e1x=2.3;q.a1z=-.25;q.hx=.35;q.tx=.18;q.a0z=-.08;q.hy=Math.sin(t*3)*.12}
    else if(id===13){var sh2=Math.min(1,(t%2)*4)*(1-Math.max(0,(t%2)-1.2));q.a0z=-.55*sh2;q.a1z=.55*sh2;q.e0x=1.4*sh2;q.e1x=1.4*sh2;q.hz=.22*sh2;q.ry=.04*sh2}
    else if(id===14){q.a0x=1.2;q.a1x=1.2;q.a0z=.65;q.a1z=-.65;q.e0x=1.6;q.e1x=1.6;q.hx=-.15;q.hy=Math.sin(t*.8)*.4;q.l0=-.05}
    else if(id===15){var jj=Math.abs(Math.sin(t*5));q.a0z=-.3-jj*2.4;q.a1z=.3+jj*2.4;q.l0=0;q.l1=0;q.lz0=-jj*.35;q.lz1=jj*.35;q.ry=jj*.32;q.k0=q.k1=(1-jj)*.3}
    else if(id===16){var dp=Math.sin(t*4)>0;q.a1z=dp?2.6:.6;q.a1x=dp?.3:1.2;q.a0z=-.3;q.e0x=1.3;q.a0x=.5;q.ty=dp?-.3:.3;q.rz=dp?.08:-.08;q.hx=dp?-.3:.1;q.k0=dp?.3:0;q.k1=dp?0:.3}
    else if(id===17){var bo=Math.abs(Math.sin(t*7));q.ry=-bo*.12;q.k0=q.k1=bo*.55;q.l0=q.l1=-bo*.3;q.a0x=.6+bo*.4;q.a1x=.6+bo*.4;q.a0z=-.3;q.a1z=.3;q.e0x=q.e1x=1.2;q.hx=bo*.25-.1;q.ty=Math.sin(t*3.5)*.25}
    else if(id===18){q.ry=-.62;q.l0=1.45;q.l1=1.45;q.lz0=-.6;q.lz1=.6;q.k0=q.k1=2.4;q.a0x=.35;q.a1x=.35;q.a0z=-.35;q.a1z=.35;q.e0x=q.e1x=.6;q.hx=.15+Math.sin(t*1.2)*.04;q.ry+=Math.sin(t*1.2)*.02}
    else if(id===19){var zz=Math.sin(t*3);q.a0x=1.55+zz*.08;q.a1x=1.55-zz*.08;q.e0x=q.e1x=.1;q.hz=.35;q.hx=.2;q.tz=zz*.1;q.l0=zz>0?.3:0;q.l1=zz>0?0:.3;q.k0=q.k1=.15}
    else if(id===20){var wv=Math.sin(t*10)*.3;q.a0z=-2.5-wv;q.a1z=2.5+wv;q.e0x=q.e1x=.3;q.ty=Math.sin(t*2)*.15;q.ry=Math.abs(Math.sin(t*5))*.05}
    else if(id===21){q.a1x=1.1;q.a1z=.25;q.e1x=1.5;q.hx=-.05;q.ry=Math.abs(Math.sin(t*2))*.02}
    else if(id===22){var bw=Math.min(1,t*1.4)*(t>2.4?Math.max(0,1-(t-2.4)*2):1);q.tx=.85*bw;q.hx=.2*bw;q.a1x=1.1*bw;q.a1z=-.2*bw;q.e1x=1.5*bw;q.a0z=-1.2*bw;q.a0x=-.3*bw;q.l0=.4*bw;q.k0=.3*bw}
    else if(id===23){var sl=Math.sin(t*5),sd=Math.max(0,sl);q.l0=sd*.5;q.l1=-sd*.3;q.k1=sd*.4;q.a0z=-.5-sd*.4;q.a1z=.5+sd*.4;q.ty=sl*.35;q.hy=-sl*.3;q.rz=sl*.06}
    else{var lb=Math.abs(Math.sin(t*14));q.tx=.38+lb*.06;q.a0x=.55;q.a1x=.55;q.a0z=.15;q.a1z=-.15;q.e0x=1.35;q.e1x=1.35;q.hx=-.35+lb*.15;q.k0=q.k1=.2;q.ry=-lb*.03}
    p.arms[0].rotation.x=q.a0x*k;p.arms[1].rotation.x=q.a1x*k;p.arms[0].rotation.z=q.a0z*k;p.arms[1].rotation.z=q.a1z*k;p.elbows[0].rotation.x=q.e0x*k;p.elbows[1].rotation.x=q.e1x*k;p.elbows[0].rotation.z=0;p.elbows[1].rotation.z=0;
    if(p.legs){p.legs[0].rotation.x=q.l0*k;p.legs[1].rotation.x=q.l1*k;p.legs[0].rotation.z=q.lz0*k;p.legs[1].rotation.z=q.lz1*k}if(p.knees){p.knees[0].rotation.x=q.k0*k;p.knees[1].rotation.x=q.k1*k}
    if(p.torso)p.torso.rotation.set(q.tx*k,q.ty*k,q.tz*k);if(p.head)p.head.rotation.set(q.hx*k,q.hy*k,q.hz*k);if(p.root){p.root.position.y=q.ry*k;p.root.rotation.z=q.rz*k;p.root.rotation.x=q.rx*k}}  function hurt(d,by,sx,sz){
    if(dead||P.down||pv('god'))return;if(P.ar>0){var ab=Math.min(P.ar,d*.7);P.ar-=ab;d-=ab;if(ab>0)A.armor()}if(sx!=null&&UI.dmgDir){var a=Math.atan2(sx-P.x,sz-P.z),rel=a-(P.yaw+Math.PI);UI.dmgDir.style.transform='rotate('+(-rel)+'rad)';UI.dmgDir.style.transition='none';UI.dmgDir.style.opacity=1;void UI.dmgDir.offsetWidth;UI.dmgDir.style.transition='opacity 1.2s';UI.dmgDir.style.opacity=0}P.hp-=d;P.lastHurt=performance.now();shakeT=.25;P.by=by||P.by;UI.hurt.classList.remove('on');void UI.hurt.offsetWidth;UI.hurt.classList.add('on');A.hurt();
    if(P.hp<=0){P.hp=0;if(coop)goDown(by);else die(by)}hud();
  }
  function isMoving(){return keys.F||keys.B||keys.L||keys.R||pk.F||pk.B}

  /* ---------- Ramassage ---------- */
  function pickup(it){
    var t=it.type;
    if(PWD[t]){pwOn(t);if(coop)net.relay({g:'zpw',k:t,n:net.me.name})}
    else if(t==='med'){if(P.hp>=maxHp()){var bm2=bag();if(bm2.med>=BAGMAX.med)return false;bm2.med++;A.pick();addFeed('Trousse de soin rangée (H pour l\'utiliser)')}else{P.hp=Math.min(maxHp(),P.hp+45);A.pick();addFeed('+45 vie')}}
    else if(t==='ammo'){var ba=bag();if(mode==='zombie'&&ba.ammo<BAGMAX.ammo&&P.inv.every(function(k){var a=P.guns[k];return a.res===Infinity||a.res>=magOf(k)*2})){ba.ammo++;A.pick();addFeed('Caisse de munitions rangée (Tab)')}else{ORDER.forEach(function(k){var a=P.guns[k];if(a&&a.res!==Infinity)a.res+=GUNS[k].mag*2});A.pick();addFeed('Munitions')}}
    else if(t==='coin'){if(mode==='zombie'){addPts(50);A.coin()}else{coins(coins()+5);A.coin();addFeed('+5 pièces')}}
    else{var g=GUNS[t];giveGun(t,false);A.pick();addFeed(g.n+' ramassé')}
    if(online)net.relay({g:'fbloot',i:it.id});
    hud();return true;
  }

  /* ---------- Boucle ---------- */
  var stepDt=1/60;
  function step(dt){
    var now=performance.now();stepDt=dt;pvStep();
    // joueur
    if(!dead&&P.down)stepDown(dt);else if(!dead){
      var afk=online&&now-lastInput>45000;if(afk!==P.afk){P.afk=afk;if(afk)addFeed('Tu es AFK : un bot joue pour toi');else{keys={};mouseDown=false;addFeed('Tu reprends la main');center('');sendAcc=0}}
      if(P.afk)autopilot(dt);
      if(keys.TL||keys.TR||keys.TU||keys.TD){P.kTurn=Math.min(1,(P.kTurn||0)+dt*3);var ks=(aiming?.55:1)*(PP.settings.sens||100)/100*(.6+P.kTurn*.4);P.yaw+=((keys.TL?1:0)-(keys.TR?1:0))*3.5*ks*dt;P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch+((keys.TU?1:0)-(keys.TD?1:0))*2.3*ks*dt));lastInput=now}else P.kTurn=0;
      var crouchK=keys.C&&P.slide<=0,runK=!aiming&&!crouchK&&(keys.SH||(autoRun()&&(keys.F||pk.F)&&!(keys.B||pk.B))),sp=(runK?8.5:5.5)*(aiming?.6:1)*(crouchK?.5:1)*(P.perks&&P.perks.speed?1.25:1)*(P.shockT>0?.55:1)*(P.slowT>0?.5:1)*dt,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),mx=0,mz=0;
      var kF=keys.F||pk.F,kB=keys.B||pk.B,kL=keys.L||pk.L,kR=keys.R||pk.R;if(kF){mx+=fx;mz+=fz}if(kB){mx-=fx;mz-=fz}if(kL){mx+=fz;mz-=fx}if(kR){mx-=fz;mz+=fx}
      var ml=Math.hypot(mx,mz),frz=online&&round&&performance.now()-round.t0<3000,tvx=ml>0&&!frz?mx/ml*sp/dt:0,tvz=ml>0&&!frz?mz/ml*sp/dt:0,ac=Math.min(1,dt*(ml>0?14:18));P.vx=(P.vx||0)+(tvx-(P.vx||0))*ac;P.vz=(P.vz||0)+(tvz-(P.vz||0))*ac;var spd=Math.hypot(P.vx,P.vz);
      /* glissade : en courant, C ou Ctrl → on file au ras du sol, puis on reste accroupi tant que la touche est tenue */
      P.slideCd=Math.max(0,P.slideCd-dt);
      if(keys.CT&&P.slide<=0&&P.slideCd<=0&&P.y<=0&&spd>6&&!frz){P.slide=.8;P.sdx=P.vx/spd;P.sdz=P.vz/spd;P.sv=Math.max(12.5,spd*1.5);P.slideCd=1;A.slide()}keys.CT=false;
      if(P.slide>0){P.slide-=dt;P.sv=Math.max(3.5,P.sv-dt*12);if(ml>0){var bx=mx/ml,bz=mz/ml;P.sdx+=(bx-P.sdx)*dt*1.5;P.sdz+=(bz-P.sdz)*dt*1.5;var nl=Math.hypot(P.sdx,P.sdz)||1;P.sdx/=nl;P.sdz/=nl}P.vx=P.sdx*P.sv;P.vz=P.sdz*P.sv;spd=P.sv;if(keys.J){P.slide=0}}
      P.crouch+=((P.slide>0?1:keys.C?1:0)-P.crouch)*Math.min(1,dt*12);
      UI.slidefx.classList.toggle('on',P.slide>0);
      if(spd>.05){moveEnt(P,P.vx*dt,P.vz*dt,.4);if(P.slide<=0){var ob=P.bob;P.bob+=dt*(runK?13:9)*Math.min(1,spd/5.5)*(crouchK?.7:1);if(P.y<=0&&Math.floor(ob/Math.PI)!==Math.floor(P.bob/Math.PI))A.step(spd,world0)}}
      if(keys.J&&P.y<=0&&!frz){P.vy=P.crouch>.5&&P.slide<=0?3.8:5.2;keys.J=false;A.jump()}
      var wasAir=P.y>0,vyB=P.vy;P.vy-=14*dt;P.y=Math.max(0,P.y+P.vy*dt);if(P.y===0){P.vy=Math.max(0,P.vy);if(wasAir&&vyB<-3){A.land();P.landT=1}}
      P.aimT+=((aiming&&P.rel<=0?1:0)-P.aimT)*Math.min(1,dt*16);
      if(P.emote){P.emote.t+=dt;if(P.emote.t>9||isMoving()||mouseDown||keys.J)P.emote=null}
      if(LOBBY)lobbyInteract();else if(mode==='zombie')interact();
      P.cd-=dt;if(P.rel>0){P.rel-=dt;if(P.rel<=0){P.rel=0;finishReload()}}
      if(mouseDown&&GUNS[P.gun].auto&&!P.afk)fire();if(frz){var cd=3-Math.floor((performance.now()-round.t0)/1000);if(cd!==P.cdShown){P.cdShown=cd;center(cd>0?String(cd):'');if(cd>0)sfx.play('tick')}}else if(P.cdShown){P.cdShown=0;center('');sfx.play('go')}
      for(var i=items.length-1;i>=0;i--){var it=items[i];if(it.ttl!=null){it.ttl-=dt;it.m.visible=it.ttl>6||Math.floor(it.ttl*6)%2===0;if(it.ttl<=0){scene.remove(it.m);items.splice(i,1);continue}}it.m.rotation.y+=dt*2;it.m.position.y=.7+Math.sin(now/300+i)*.12;if(Math.hypot(it.x-P.x,it.z-P.z)<1.3&&!(GUNS[it.type]&&now-(P.dropT||0)<2500)&&pickup(it)){scene.remove(it.m);items.splice(i,1)}}
      if(zone&&!LOBBY&&!(MST&&MST.k==='push'&&MST.walked<2)&&Math.hypot(P.x-zone.x,P.z-zone.z)>zone.r&&!pv('god')){P.hp-=(MST&&MST.k==='push'?8:7)*dt;if(Math.random()<dt*2){UI.hurt.classList.remove('on');void UI.hurt.offsetWidth;UI.hurt.classList.add('on')}if(P.hp<=0)die('La zone');hud()}
      if(now-P.lastHurt>6000&&P.hp<100&&mode==='br'){P.hp=Math.min(100,P.hp+dt*2)}
    }else items.forEach(function(it,i){it.m.rotation.y+=dt*2});
    P.kick=Math.max(0,P.kick-dt*.9);if(P.rec>0&&performance.now()-(P.lastShot||0)>120){var rr=Math.min(P.rec,dt*(.5+P.rec*5));P.pitch-=rr;P.rec-=rr}
    // zombies
    if(LOBBY)lobbyStep(dt);else if(mode==='zombie'){if(coop&&!auth)stepZGuest(dt);else stepZombies(dt)}if(coop)coopTick(dt);
    if(mode==='br'){if(auth)stepBR(dt);else stepBRGuest(dt)}
    stepRemotes(dt);burnStep(dt);riseFxStep(dt);coinTick(dt);matesHud(dt);pwStep(dt);freeLookStep(dt);
    // morts : petite chute
    ents.forEach(function(e){if(!e.alive&&e.dieT>0&&e.kind==='z'&&e.fx!==undefined){e.dieT-=dt;stepDeath(e,dt);if(e.dieT<=0){scene.remove(e.m);if(e.pool)scene.remove(e.pool);e.m=null}return}if(!e.alive&&e.dieT>0){e.dieT-=dt;var tt=1.2-e.dieT;if(e.kind==='z'){if(!e.dusted&&tt>.4){e.dusted=1;dust(e.x,e.z)}e.m.rotation.x=-Math.min(Math.PI/2,tt*3.2);var pp=e.m.userData.parts;if(pp){pp.arms[0].rotation.x=-2.8+Math.sin(tt*12)*.4;pp.arms[1].rotation.x=-2.5-Math.sin(tt*12)*.4;pp.jaw.rotation.x=.6}e.m.position.y=-Math.max(0,tt-.7)*1.2}else{e.m.rotation.x=Math.min(Math.PI/2,tt*3)}e.m.position.y=e.kind==='z'?e.m.position.y:-Math.max(0,tt-.8);if(e.dieT<=0){scene.remove(e.m);e.m=null}}if(e.m&&e.hit>0){e.hit-=dt}});
    ents=ents.filter(function(e){return e.alive||e.m||(e.kind==='b'&&mode==='br')});
    // projectiles (cracheurs)
    shots.forEach(function(s){s.x+=s.vx*dt;s.z+=s.vz*dt;s.t-=dt;s.m.position.set(s.x,1.3,s.z);if(Math.hypot(s.x-P.x,s.z-P.z)<.8&&!dead&&!P.down){hurt(s.dmg,'un cracheur');s.t=0}if(coop&&auth&&s.t>0)Object.keys(remotes).forEach(function(k){var rr=remotes[k];if(rr.al===1&&Math.hypot(s.x-rr.x,s.z-rr.z)<.8){net.to(k,{t:'zc-dmg',d:s.dmg,by:'un cracheur'});s.t=0}});if(solid(s.x,s.z))s.t=0});
    shots=shots.filter(function(s){if(s.t<=0){scene.remove(s.m);return false}return true});
    smokes.forEach(function(s){s.t-=dt;s.m.position.y+=dt*.6;s.m.scale.multiplyScalar(1+dt*2.2);s.m.material.opacity=Math.max(0,s.t*.5)});smokes=smokes.filter(function(s){if(s.t<=0){scene.remove(s.m);return false}return true});
    tracers.forEach(function(s){s.t-=dt;s.m.material.opacity=Math.max(0,s.t/.09*.9)});tracers=tracers.filter(function(s){if(s.t<=0){scene.remove(s.m);s.m.geometry.dispose();return false}return true});
    sparks.forEach(function(s){s.t-=dt;s.v.y-=9*dt;s.m.position.addScaledVector(s.v,dt)});sparks=sparks.filter(function(s){if(s.t<=0){scene.remove(s.m);if(s.m.material&&s.m.material.dispose)s.m.material.dispose();if(s.m.geometry&&!s.m.geometry.userData.keep)s.m.geometry.dispose();return false}return true});
    feed.forEach(function(f){f.ttl-=dt});if(feed.length&&feed[feed.length-1].ttl<=0){feed.pop();renderFeed()}
    stepNades(dt);stepBooms(dt);stepDoors(dt);stepDeps(dt);stepFx(dt);if(P){if(P.shockT>0)P.shockT-=dt;if(P.slowT>0)P.slowT-=dt;if(P.burnT>0){P.burnT-=dt;P.bAcc=(P.bAcc||0)+dt;if(P.bAcc>=.5){P.bAcc=0;hurtMe(2,P.burnBy||'le feu');puff(P.x,1,P.z,0xff7a1a,3,2,.5)}}}
    if(mode==='zombie')secretStep(dt);
    /* v102 : la mitrailleuse garde 2154 munitions au maximum (chargeur + réserve) */
    if(P&&P.guns&&P.guns.lmg){var lg=P.guns.lmg;if(lg.mag+lg.res>2154)lg.res=Math.max(0,2154-lg.mag)}
    if(mode==='zombie'&&P&&P.pkW!==wave){P.pkW=wave;if(wave>0&&(!coop||auth))spawnPerk()}
    if(online)sendState(dt);
  }
  /* ---------- Portes payantes et armureries (mode zombies) ---------- */
  var openingDoors=[];
  function interact(){
    if(coop&&reviveStep())return;
    near=null;var best=1e9;
    DOORS.forEach(function(d){if(d.open)return;var dd=Math.hypot(d.cx-P.x,d.cz-P.z);if(dd<3.9&&dd<best){best=dd;near={door:d}}});
    STANDS.forEach(function(s){var dd=Math.hypot(s.x-P.x,s.z-P.z);if(dd<3.1&&dd<best){best=dd;near={stand:s}}});
    perkVis();if(invOpen&&(dead||P.down))invToggle(false);
    PERKS.forEach(function(p){if(p.x==null||perkGone(p))return;var dd=Math.hypot(p.x-P.x,p.z-P.z);if(dd<2.9&&dd<best){best=dd;near={perk:p}}});
    if(MST&&MST.o==='car'&&MST.car&&(MST.parts||0)>=3&&!MST.fon){var dcr=Math.hypot(MST.car.x-P.x,MST.car.z-P.z);if(dcr<4&&dcr<best){best=dcr;near={fuse:1,car:1}}}
    if(MST&&MST.o==='fuse'&&MST.ob&&!MST.fon){var dfz=Math.hypot(MST.ob.x-P.x,MST.ob.z-P.z);if(dfz<2.6&&dfz<best){best=dfz;near={fuse:1}}}
    if(SECRET&&SECRET.g&&!SECRET.open){var dc=Math.hypot(SECRET.x-P.x,SECRET.z-P.z);if(dc<2.4&&dc<best){best=dc;near={chest:1}}}
    if(!near)setPrompt('');
    else if(near.fuse)setPrompt('<kbd>E</kbd><span>Réparer <b>'+(near.car?'la voiture':'le disjoncteur')+'</b></span><em>reste à côté</em>');
    else if(near.chest)setPrompt('<kbd>E</kbd><span>Coffre verrouillé · <b>entrer le code</b></span>');
    else if(near.perk){var pkd=PK[near.perk.id],own=P.perks&&P.perks[near.perk.id];setPrompt(own?'<span><b>'+esc(pkd.n)+'</b> : déjà bue</span>':pkN()>=PK_MAX?'<span>Tu as déjà <b>4 boissons</b> (maximum)</span>':'<kbd>E</kbd><span>Boire <b>'+esc(pkd.n)+'</b> · '+esc(pkd.d)+'</span><em class="'+(P.pts>=pkPrice()?'':'no')+'">'+pkPrice()+'</em>')}
    else if(near.door&&ZMODE!=='waves')setPrompt('<span>Porte verrouillée · '+(ZMODE==='story'?'nettoie la zone pour l\'ouvrir':'la zone l\'ouvrira en passant')+'</span>');
    else if(near.door){var d=near.door,ok=P.pts>=cost(d.cost),to=ZNAME[UNL[d.a]?d.b:d.a];setPrompt('<kbd>E</kbd><span>Ouvrir vers <b>'+esc(to||'')+'</b></span><em class="'+(ok?'':'no')+'">'+cost(d.cost)+'</em>')}
    else setPrompt('<kbd>E</kbd><span>'+STN[near.stand.tier||0]+'</span><em>acheter</em>');
    if(keys.E&&near&&near.fuse){keys.E=false;MST.fon=1;sfx.play('ui');hud();return}
    if(keys.E){keys.E=false;use()}
  }
  function use(){if(!near||dead||P.down)return;if(near.chest){openCode();return}if(near.perk)buyPerk(near.perk);else if(near.door){if(ZMODE!=='waves'){A.deny();return}buyDoor(near.door)}else openShop(near.stand)}
  function buyPerk(p){var id=p.id,pk=PK[id];P.perks=P.perks||{};if(P.perks[id]||P.drink){A.deny();return}if(pkN()>=PK_MAX){A.deny();PP.toast('4 boissons maximum','warn');return}var pr=pkPrice();if(P.pts<pr){A.deny();PP.toast('Il te manque '+(pr-P.pts)+' pièces','warn');return}
    P.pts-=pr;popPts(-pr);P.perks[id]=1;A.buy();near=null;perkSigns();if(id==='hp')P.hp=200;aiming=false;mouseDown=false;P.rel=0;P.drink=1;P.drinkS=performance.now();P.drinkC=pk.col;P.drinkFx=0;P.dCap=0;drinkModel(pk.col);var up=pk.n.toUpperCase();setTimeout(function(){center(up);setTimeout(function(){if(UI.centerFr===up)center('')},1500)},1300);addFeed(pk.n+' : '+pk.d);hud()}
  function buyDoor(d){
    if(P.pts<cost(d.cost)){A.deny();PP.toast('Il te manque '+(d.cost-P.pts)+' pièces','warn');return}
    P.pts-=cost(d.cost);popPts(-cost(d.cost));if(coop)net.relay({g:'zdoor',i:DOORS.indexOf(d),n:net.me.name});openDoor(d);
  }
  function openDoor(d,remoteOpen){
    if(!d||d.open)return;d.open=true;A.door();
    var nz=UNL[d.a]?d.b:d.a,fresh=!UNL[nz];UNL[d.a]=UNL[d.b]=1;
    d.cells.forEach(function(c){G[c[1]][c[0]]='.';ALLOPEN.push(c)});refreshOpen();fields={};
    var si=solidMeshes.indexOf(d.m);if(si>=0)solidMeshes.splice(si,1);d.anim=0;openingDoors.push(d);d.lbls.forEach(function(l){d.g.remove(l)});
    if(fresh){var nm=ZNAME[nz]||'Nouvelle zone';addFeed('Nouvelle zone : '+nm);center(nm.toUpperCase());setTimeout(function(){if(UI.centerFr===nm.toUpperCase())center('')},1800);
      var cells=ALLOPEN.filter(function(c){return ZG[c[1]]&&ZG[c[1]][c[0]]===nz});
      if(cells.length&&(!coop||auth)){for(var i=0;i<2;i++){var c=cellC(PP.pick(cells));addItem(i?'ammo':(Math.random()<.5?'med':'coin'),c.x,c.z)}if(Math.random()<.55){var c2=cellC(PP.pick(cells));addItem(PP.pick(['smg','shotgun','rifle','magnum']),c2.x,c2.z)}}}
    drawMiniBase();hud();
  }
  function stepDoors(dt){
    STANDS.forEach(function(s2,i){if(s2.ring){s2.ring.rotation.z+=dt*1.2;s2.ring.position.y=1.75+Math.sin(performance.now()/500+i)*.08}if(s2.glow)s2.glow.material.opacity=.4+Math.sin(performance.now()/400+i)*.12;if(s2.pulse>0&&s2.g){s2.pulse=Math.max(0,s2.pulse-dt*1.5);var ps=1+Math.sin(s2.pulse*Math.PI)*.12;s2.g.scale.set(ps,ps,ps)}});perkSigns();PERKS.forEach(function(p,i){if(p.glow)p.glow.material.opacity=.35+Math.sin(performance.now()/350+i)*.15});
    var tn=performance.now()/1000;DOORS.forEach(function(d,i){if(d.open||!d.lbls)return;var nearD=P&&Math.hypot(d.cx-P.x,d.cz-P.z)<9,ok=P&&P.pts>=cost(d.cost);d.lbls.forEach(function(l){l.position.y=l.userData.base+Math.sin(tn*2+i)*.07;var s=nearD&&ok?1+Math.sin(tn*5)*.04:1;l.scale.set(2.3*s,1.15*s,1);l.material.opacity=ok?1:.82})});
    /* v105 : ouverture : les gyrophares clignotent, le rideau tremble, puis il s'enroule vers le haut dans un nuage de poussière, et les lampes passent au vert */
    openingDoors.forEach(function(d){d.anim+=dt;var t=d.anim,bl=Math.floor(t*8)%2;if(d.lamps)d.lamps.forEach(function(m){m.color.setHex(t<1.5?(bl?0xe2361b:0x3a1008):0x6fdc4a)});
      if(t<.35){d.m.position.x=(d.m.userData.x0==null?(d.m.userData.x0=d.m.position.x):d.m.userData.x0)+Math.sin(t*90)*.03;if(!d.dusted){d.dusted=1;dust(d.cx,d.cz);puff(d.cx,.3,d.cz,0x8a7a64,14,4,1.2);shakeT=Math.max(shakeT,P?Math.max(0,.25-Math.hypot(P.x-d.cx,P.z-d.cz)/40):0)}return}
      if(d.m.userData.x0!=null)d.m.position.x=d.m.userData.x0;var k=Math.min(1,(t-.35)/1.1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,sc=Math.max(.06,1-e*.94);d.m.scale.y=sc;d.m.position.y=WH-WH*sc/2;
      if(Math.random()<dt*14&&k<.9)puff(d.cx+(Math.random()-.5)*S,.15,d.cz+(Math.random()-.5)*S,0x8a7a64,1,1.5,.8);if(k>=1){d.done=1}});openingDoors=openingDoors.filter(function(d){return !d.done})}
  var SHOP_EXTRA=[{id:'ammo',n:'Munitions',d:'Remplit les réserves de toutes tes armes',p:400},{id:'vest1',n:'Gilet léger',d:'+50 d\'armure',p:350},{id:'vest2',n:'Gilet lourd',d:'Armure remplie à 100',p:750},{id:'heal',n:'Trousse de soin',d:'Vie au maximum',p:300},{id:'fast',n:'Mains rapides',d:'Recharges 40 % plus rapides',p:1500},
    {id:'turret',n:'Tourelle',d:'Double canon, tire seule 60 s · F pour la poser, V pour choisir',p:2000},{id:'wire',n:'Barbelés',d:'Ralentit et blesse les zombies · F pour poser, V pour choisir',p:800},{id:'mine',n:'Mine',d:'Explose quand un zombie passe · F pour poser, V pour choisir',p:600},{id:'barrier',n:'Barrière',d:'Sacs de sable et tôle : bloque les zombies jusqu\'à ce qu\'ils la cassent · F pour poser',p:1200},{id:'drone',n:'Drone de combat',d:'Tourne autour de toi et tire seul pendant 75 s · F pour le lancer',p:2500}];
  var shopStand=null,STAND_UP=[3000,6000,10000];
  function setStandTier(s,t){if(!s||(s.tier||0)>=t)return;s.tier=t;if(s.g){styleStand(s);if(s.sign)s.g.remove(s.sign);var sign=label([STN[t].toUpperCase(),'E · ACHETER'],STCOL[t]);sign.position.y=3.25;sign.scale.set(2.6,1.02,1);s.g.add(sign);s.sign=sign}try{drawMiniBase()}catch(e){}}
  /* v32 : défenses à poser (achetées à l'armurerie) : tourelle (5), barbelés (6), mine (7) */
  /* ---------- v104 : défenses refaites ----------
     Tourelle sur trépied qui se déplie, balaie la zone au laser, tire en alternant les canons, éjecte ses douilles et chauffe.
     Barbelés en spirale sur piquets, qui étincellent et s'usent. Barrière en sacs de sable et tôle qui bloque les zombies
     jusqu'à ce qu'ils la cassent. Drone de combat qui tourne autour de toi et tire tout seul.
     Chaque défense a un propriétaire : c'est lui qui calcule ses tirs (il gagne les points) ; s'il quitte la partie,
     le chef du salon reprend la main, donc plus de tourelle « morte » ni de drone fantôme. */
  function zDmg(e,dmg){if(!e||!e.alive)return;if(coop&&!auth)net.send({t:'zc-hit',id:e.id,d:dmg,h:0});else damageEnt(e,dmg,net.me.name||'Toi',true,false)}
  function SMt(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.45,metalness:.35},o||{}))}
  function addM(p,geo,mat,x,y,z){var m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);p.add(m);return m}
  function turretModel(g){var dk=SMt(0x1d1f24),gm=SMt(0x3a3f48),wh=SMt(0xe9e4da,{roughness:.6,metalness:.1}),rd=SMt(0xe2361b,{roughness:.5,metalness:.1}),olive=SMt(0x4a5236,{roughness:.8,metalness:.05}),
      heat=SMt(0x2a2c30,{emissive:0xff5a10,emissiveIntensity:0}),glow=new THREE.MeshBasicMaterial({color:0x6fdc4a}),U={side:0,flT:0,barrels:[],flash:[],legs:[],heat:0,heatM:heat,scan:0};
    /* trépied repliable */
    U.base=new THREE.Group();g.add(U.base);addM(U.base,new THREE.CylinderGeometry(.16,.2,.3,10),gm,0,.75,0);
    for(var i=0;i<3;i++){var lg=new THREE.Group();lg.position.set(0,.7,0);lg.rotation.y=i/3*Math.PI*2;U.base.add(lg);var arm=new THREE.Group();lg.add(arm);
      var l1=addM(arm,new THREE.BoxGeometry(.07,.95,.07),dk,0,-.45,0);var ft=addM(arm,new THREE.BoxGeometry(.16,.04,.2),gm,0,-.92,0);U.legs.push(arm)}
    var ring=addM(U.base,new THREE.TorusGeometry(.2,.02,6,20),glow,0,.92,0);ring.rotation.x=Math.PI/2;U.ring=ring;
    /* caisse de munitions avec bande */
    var box=addM(U.base,new THREE.BoxGeometry(.34,.24,.22),olive,.32,.2,.18);box.rotation.y=.4;addM(U.base,new THREE.BoxGeometry(.3,.03,.18),gm,.32,.33,.18).rotation.y=.4;
    /* tête */
    U.yaw=new THREE.Group();U.yaw.position.y=1.0;g.add(U.yaw);
    addM(U.yaw,new THREE.CylinderGeometry(.22,.24,.1,16),gm,0,0,0);
    U.pitch=new THREE.Group();U.pitch.position.set(0,.2,0);U.yaw.add(U.pitch);
    var body=addM(U.pitch,new THREE.BoxGeometry(.36,.26,.5),wh,0,0,.02);addM(U.pitch,new THREE.BoxGeometry(.37,.06,.51),rd,0,.1,.02);
    addM(U.pitch,new THREE.BoxGeometry(.38,.2,.12),dk,0,-.02,.29);
    /* bouclier blindé incliné */
    var sh=addM(U.pitch,new THREE.BoxGeometry(.7,.42,.04),gm,0,.02,-.26);sh.rotation.x=-.18;[-1,1].forEach(function(s){var w=addM(U.pitch,new THREE.BoxGeometry(.04,.42,.2),gm,s*.35,.02,-.18);w.rotation.y=s*.5});
    var slot=addM(U.pitch,new THREE.BoxGeometry(.3,.06,.05),dk,0,.12,-.28);
    [-.09,.09].forEach(function(o){var b=new THREE.Group();b.position.set(o,-.03,-.24);b.userData.z0=-.24;U.pitch.add(b);
      var br=addM(b,new THREE.CylinderGeometry(.03,.034,.6,10),heat,0,0,-.32);br.rotation.x=Math.PI/2;
      var sl=addM(b,new THREE.CylinderGeometry(.048,.048,.3,10,1,true),dk,0,0,-.18);sl.rotation.x=Math.PI/2;
      var mz=addM(b,new THREE.CylinderGeometry(.05,.04,.1,6),dk,0,0,-.65);mz.rotation.x=Math.PI/2;
      var fl=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:flashTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));fl.position.z=-.78;fl.visible=false;b.add(fl);
      var fl2=fl.clone();fl2.rotation.y=Math.PI/2;fl2.scale.set(1.6,.7,1);fl.add(fl2);U.flash.push(fl);U.barrels.push(b)});
    /* capteur + laser de visée */
    var cam2=addM(U.pitch,new THREE.BoxGeometry(.12,.09,.14),dk,.22,.17,-.1);U.eye=addM(U.pitch,new THREE.SphereGeometry(.035,10,8),new THREE.MeshBasicMaterial({color:0x6fdc4a}),.22,.17,-.18);
    var lz=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,1,4),new THREE.MeshBasicMaterial({color:0xff3b1f,transparent:true,opacity:.55,depthWrite:false}));lz.geometry.translate(0,.5,0);lz.rotation.x=-Math.PI/2;lz.position.set(.22,.17,-.2);U.pitch.add(lz);U.laser=lz;lz.raycast=function(){};
    var bg=new THREE.Mesh(new THREE.PlaneGeometry(.66,.08),new THREE.MeshBasicMaterial({color:0x141210,side:THREE.DoubleSide}));bg.position.y=1.9;g.add(bg);U.bar=new THREE.Mesh(new THREE.PlaneGeometry(.62,.05),new THREE.MeshBasicMaterial({color:0x6fdc4a,side:THREE.DoubleSide}));U.bar.position.set(0,1.9,.001);g.add(U.bar);U.bg=bg;
    g.traverse(function(o){if(o.isMesh&&!o.material.isMeshBasicMaterial)o.castShadow=true});return U}
  var FLT=null;function flashTex(){if(FLT)return FLT;FLT=tex(64,64,function(g,w,h){var gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,250,220,1)');gr.addColorStop(.3,'rgba(255,200,90,.9)');gr.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,240,200,.9)';for(var i=0;i<6;i++){g.save();g.translate(w/2,h/2);g.rotate(i/6*Math.PI*2);g.fillRect(-2,0,4,w*.48);g.restore()}});return FLT}
  function droneModel(g){var dk=SMt(0x1d1f24),wh=SMt(0xe9e4da,{roughness:.6,metalness:.1}),rd=SMt(0xe2361b,{roughness:.5,metalness:.1}),U={rot:[]};
    var body=addM(g,new THREE.BoxGeometry(.34,.12,.42),wh,0,0,0);addM(g,new THREE.BoxGeometry(.35,.03,.43),rd,0,.065,0);
    [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(s){var a=addM(g,new THREE.BoxGeometry(.04,.03,.38),dk,s[0]*.17,0,s[1]*.17);a.rotation.y=s[0]*s[1]*Math.PI/4;var m=addM(g,new THREE.CylinderGeometry(.035,.035,.06,8),dk,s[0]*.3,.03,s[1]*.3);
      var r=new THREE.Mesh(new THREE.CircleGeometry(.17,18),new THREE.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.set(s[0]*.3,.07,s[1]*.3);g.add(r);
      var bl=addM(g,new THREE.BoxGeometry(.32,.008,.03),dk,s[0]*.3,.072,s[1]*.3);U.rot.push(bl)});
    U.gun=new THREE.Group();U.gun.position.set(0,-.1,0);g.add(U.gun);addM(U.gun,new THREE.SphereGeometry(.07,10,8),dk,0,0,0);var b=addM(U.gun,new THREE.CylinderGeometry(.018,.018,.22,8),dk,0,0,-.11);b.rotation.x=Math.PI/2;
    U.eye=addM(g,new THREE.SphereGeometry(.03,8,6),new THREE.MeshBasicMaterial({color:0x6fdc4a}),0,0,-.22);
    g.traverse(function(o){if(o.isMesh&&!o.material.isMeshBasicMaterial)o.castShadow=true});return U}
  var HAZT=null;function hazTex(){if(HAZT)return HAZT;HAZT=tex(64,64,function(g,w,h){g.fillStyle='#141210';g.fillRect(0,0,w,h);g.fillStyle='#e8b520';for(var i=-w;i<w*2;i+=24){g.beginPath();g.moveTo(i,0);g.lineTo(i+12,0);g.lineTo(i+12-h,h);g.lineTo(i-h,h);g.fill()}});return HAZT}
  /* v57 : choisir la défense à poser (V) et la poser (F) */
  var DEFK=['turret','wire','mine','barrier','drone'],DEFN={turret:'Tourelle',wire:'Barbelés',mine:'Mine',barrier:'Barrière',drone:'Drone de combat'};
  function defSel(){if(!P)return null;P.kit=P.kit||{};var cur=P.defSel;if(cur&&P.kit[cur]>0)return cur;for(var i=0;i<DEFK.length;i++)if(P.kit[DEFK[i]]>0)return P.defSel=DEFK[i];return null}
  function defCycle(){if(!P)return;var wasG=!!ghost;P.kit=P.kit||{};var own=DEFK.filter(function(k){return P.kit[k]>0});if(!own.length){PP.toast('Pas de défense : achète-en à l\'armurerie','warn');return}var i=own.indexOf(P.defSel);P.defSel=own[(i+1)%own.length];addFeed('Défense choisie : '+DEFN[P.defSel]);if(wasG)ghostShow(P.defSel);hud()}
  function defPlace(){var k=defSel();if(!k){PP.toast('Pas de défense : achète-en à l\'armurerie','warn');return}if(k==='drone'){deploy('drone',P.x,P.z);return}ghostShow(k)}
  /* v75 : pose facile : maintiens F, un aperçu vert montre où ça va (là où tu regardes), relâche pour poser */
  var ghost=null,ghostK=null,ghostOk=false,ghostX=0,ghostZ=0;
  function snapYaw(y){return Math.round(y/(Math.PI/2))*(Math.PI/2)}
  function barBox(x,z,yaw){var a=Math.abs(Math.round(snapYaw(yaw)/(Math.PI/2)))%2,hw=a?.35:1.6,hd=a?1.6:.35;return [x-hw,z-hd,x+hw,z+hd]}
  function ghostShow(k){ghostHide();if(!scene||!P||dead||mode!=='zombie')return;ghostK=k;var g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0x6fdc4a,transparent:true,opacity:.45,depthWrite:false});g.userData.mat=m;
    if(k==='turret'){var a=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,1.4,6),m);a.position.y=.7;g.add(a);var r=new THREE.Mesh(new THREE.RingGeometry(17.6,18,64),m);r.rotation.x=-Math.PI/2;r.position.y=.06;g.add(r)}
    else if(k==='wire'){var w=new THREE.Mesh(new THREE.BoxGeometry(3.9,.9,.6),m);w.position.y=.45;g.add(w)}
    else if(k==='barrier'){var bw=new THREE.Mesh(new THREE.BoxGeometry(3.2,1.3,.7),m);bw.position.y=.65;g.add(bw)}
    else{var mn=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.14,14),m);mn.position.y=.07;g.add(mn);var r2=new THREE.Mesh(new THREE.RingGeometry(2.3,2.5,32),m);r2.rotation.x=-Math.PI/2;r2.position.y=.06;g.add(r2)}
    var dot=new THREE.Mesh(new THREE.RingGeometry(.5,.62,24),m);dot.rotation.x=-Math.PI/2;dot.position.y=.05;g.add(dot);g.traverse(function(o){o.raycast=function(){}});scene.add(g);ghost=g;ghostStep();addFeed(DEFN[k]+' : vise le sol, relâche F pour poser')}
  function ghostHide(){if(ghost){scene&&scene.remove(ghost);disposeObj(ghost);ghost=null}}
  function ghostStep(){if(!ghost||!P)return;if(dead||P.down||shopOpen){ghostHide();return}var cp=Math.cos(P.pitch),fy=Math.sin(P.pitch),eh=EYE+(P.y||0),d=fy<-.06?eh/(-fy)*cp:3.5;d=Math.max(1.4,Math.min(7,d));
    var x=P.x-Math.sin(P.yaw)*d,z=P.z-Math.cos(P.yaw)*d;ghostOk=!solid(x,z)&&los(P.x,P.z,x,z);
    if(ghostOk&&ghostK==='barrier'){var bb=barBox(x,z,P.yaw);ghostOk=[[bb[0],bb[1]],[bb[2],bb[1]],[bb[0],bb[3]],[bb[2],bb[3]]].every(function(c){return !solid(c[0],c[1])})&&!(P.x>bb[0]-.5&&P.x<bb[2]+.5&&P.z>bb[1]-.5&&P.z<bb[3]+.5)}
    ghostX=x;ghostZ=z;ghost.position.set(x,0,z);ghost.rotation.y=ghostK==='barrier'?snapYaw(P.yaw):P.yaw;ghost.userData.mat.color.setHex(ghostOk?0x6fdc4a:0xe2361b)}
  function ghostDrop(){if(!ghost)return;var k=ghostK,ok=ghostOk,x=ghostX,z=ghostZ;ghostHide();if(ok)deploy(k,x,z);else PP.toast('Pas de place ici : vise un endroit libre','warn')}
  var depSeq=0;
  function deploy(kind,px,pz){if(!P||dead||P.down||mode!=='zombie'||shopOpen)return;if(!(P.kit&&P.kit[kind]>0)){PP.toast('Achète-en d\'abord à l\'armurerie','warn');return}
    if(kind==='drone'&&DEPS.filter(function(d){return d.k==='drone'&&d.own===myId()}).length>=2){PP.toast('2 drones maximum à la fois','warn');return}
    var x=px!=null?px:P.x-Math.sin(P.yaw)*1.9,z=pz!=null?pz:P.z-Math.cos(P.yaw)*1.9;if(kind!=='drone'&&solid(x,z)){x=P.x;z=P.z}P.kit[kind]--;
    var yaw=kind==='barrier'?snapYaw(P.yaw):P.yaw,id=myId()+'-'+(++depSeq);
    placeDep(kind,x,z,yaw,true,null,net.me.name||'Toi',myId(),null,id);
    if(coop)net.relay({g:'zdep',k:kind,x:+x.toFixed(2),z:+z.toFixed(2),y:+yaw.toFixed(3),n:net.me.name||'?',o:myId(),id:id});
    A.pick();addFeed(({turret:'Tourelle posée (60 s)',wire:'Barbelés posés',mine:'Mine posée',barrier:'Barrière posée',drone:'Drone de combat lancé (75 s)'})[kind]);hud()}
  var DEPT={turret:60,wire:90,mine:600,barrier:240,drone:75},BARHP=700;
  function defsMsg(){return DEPS.filter(function(d){return d.t>0}).map(function(d){return [d.k,+d.x.toFixed(2),+d.z.toFixed(2),+(d.yaw||0).toFixed(3),+d.t.toFixed(1),d.own||'',d.hp!=null?Math.round(d.hp):null,d.id||'',d.by||'']})}
  function netDeploy(a,by){if(!a||DEFK.indexOf(a[0])<0||!isFinite(a[1])||!isFinite(a[2]))return;if(a[7]&&DEPS.some(function(d){return d.id===a[7]}))return;placeDep(a[0],+a[1],+a[2],+a[3]||0,false,+a[4]||null,by||a[8]||'',a[5]||'',a[6],a[7]||'')}
  /* v64 : libère la mémoire de la carte graphique quand une défense disparaît (la texture à bandes est partagée, on la garde) */
  function disposeObj(o){if(!o)return;o.traverse(function(c){if(c.geometry&&!c.geometry.userData.keep)c.geometry.dispose();if(c.material){(Array.isArray(c.material)?c.material:[c.material]).forEach(function(mt){if(mt.map===FLT||mt.map===HAZT){mt.map=null}mt.dispose()})}})}
  function colDel(b){for(var k in COL){COL[k]=COL[k].filter(function(q){return !(q[0]===b[0]&&q[1]===b[1]&&q[2]===b[2]&&q[3]===b[3])})}}
  function dropDep(d){if(d.col){colDel(d.col);d.col=null}if(d.m){scene&&scene.remove(d.m);disposeObj(d.m);d.m=null}if(d.ring){scene&&scene.remove(d.ring);disposeObj(d.ring);d.ring=null}}
  function wireModel(g){var st=SMt(0x8a8e96,{roughness:.35,metalness:.7}),wd=new THREE.MeshLambertMaterial({color:0x5a3a22}),U={};
    [-1.85,0,1.85].forEach(function(o,i){var p=addM(g,new THREE.BoxGeometry(.08,1.05,.08),wd,o,.5,0);p.rotation.z=(i-1)*.05;addM(g,new THREE.BoxGeometry(.5,.06,.06),wd,o,.12,0).rotation.y=.6;addM(g,new THREE.BoxGeometry(.5,.06,.06),wd,o,.12,0).rotation.y=-.6});
    /* spirale (concertina) sur toute la longueur */
    var pts=[];for(var i=0;i<=220;i++){var u=i/220,a=u*Math.PI*2*15;pts.push(new THREE.Vector3(-1.9+u*3.8,.5+Math.sin(a)*.42,Math.cos(a)*.42))}
    var tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),440,.012,4,false),st);g.add(tube);U.coil=tube;
    var top=[];for(var j=0;j<=20;j++)top.push(new THREE.Vector3(-1.9+j*.19,.98+Math.sin(j*1.7)*.02,0));g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(top),40,.008,4,false),st));
    for(var b=0;b<26;b++){var u2=b/26,a2=u2*Math.PI*2*15;var bx=addM(g,new THREE.BoxGeometry(.09,.012,.012),st,-1.9+u2*3.8,.5+Math.sin(a2)*.42,Math.cos(a2)*.42);bx.rotation.set(Math.random()*3,Math.random()*3,0)}
    return U}
  function barrierModel(g){var sand=new THREE.MeshLambertMaterial({color:0xb89a6a}),sand2=new THREE.MeshLambertMaterial({color:0xa3885a}),plate=SMt(0x5a6068,{roughness:.6,metalness:.5}),U={parts:[]};
    for(var r=0;r<3;r++)for(var c=0;c<6-(r%2);c++){var s=addM(g,new THREE.CapsuleGeometry(.14,.32,3,8),r%2?sand2:sand,-1.35+c*.54+(r%2)*.27,.15+r*.26,.12);s.rotation.z=Math.PI/2;s.scale.set(1,1,1.35);U.parts.push(s)}
    for(var p=0;p<3;p++){var pl=addM(g,new THREE.BoxGeometry(1.02,.62,.05),plate,-1.05+p*1.05,1.08,-.02);pl.rotation.z=(p-1)*.04;U.parts.push(pl);for(var bo=0;bo<2;bo++)addM(pl,new THREE.CylinderGeometry(.025,.025,.02,6),SMt(0x2a2c30),-.38+bo*.76,.22,-.035).rotation.x=Math.PI/2}
    var hz=new THREE.Mesh(new THREE.BoxGeometry(3.15,.08,.06),new THREE.MeshLambertMaterial({map:hazTex()}));hz.position.set(0,1.42,-.02);g.add(hz);U.parts.push(hz);
    var bg=new THREE.Mesh(new THREE.PlaneGeometry(.9,.08),new THREE.MeshBasicMaterial({color:0x141210,side:THREE.DoubleSide}));bg.position.y=1.85;g.add(bg);U.bar=new THREE.Mesh(new THREE.PlaneGeometry(.86,.05),new THREE.MeshBasicMaterial({color:0xe8b520,side:THREE.DoubleSide}));U.bar.position.set(0,1.85,.001);g.add(U.bar);U.bg=bg;
    g.traverse(function(o){if(o.isMesh&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true}});return U}
  function placeDep(kind,x,z,yaw,mine,tLeft,by,own,hp,id){if(!scene||DEFK.indexOf(kind)<0)return;
    var g=new THREE.Group(),head=null,tur=null,U=null;
    if(kind==='turret'){tur=turretModel(g);head=tur.yaw}
    else if(kind==='wire'){U=wireModel(g);g.rotation.y=yaw}
    else if(kind==='barrier'){U=barrierModel(g);g.rotation.y=yaw}
    else if(kind==='drone'){U=droneModel(g)}
    else{mineModel(g);head=g.userData.led}
    g.position.set(x,kind==='drone'?2.2:0,z);g.traverse(function(o){o.raycast=function(){}});scene.add(g);
    var d={k:kind,id:id||'',x:x,z:z,yaw:yaw,mine:!!mine,own:own||'',by:by||'',m:g,head:head,tur:tur,U:U,t:tLeft||DEPT[kind],cd:0,acc:0,born:tLeft?3:0,ph:Math.random()*6.28};DEPS.push(d);
    if(kind==='barrier'){d.hp=hp!=null?+hp:BARHP;d.col=barBox(x,z,yaw);addCol(d.col[0],d.col[1],d.col[2],d.col[3]);fields={};if(!tLeft){g.scale.set(1,.01,1);dust(x,z)}}
    if(kind==='wire'&&!tLeft){g.scale.set(.2,1,1)}
    if(kind==='turret'){var ring=new THREE.Mesh(new THREE.RingGeometry(17.6,18,64),new THREE.MeshBasicMaterial({color:0x6fdc4a,transparent:true,opacity:.55,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.05,z);scene.add(ring);d.ring=ring;if(tLeft){d.born=3;d.ring.material.opacity=0}}}
  /* qui calcule les tirs d'une défense : son propriétaire ; s'il n'est plus là (ou défense ancienne sans propriétaire), le chef */
  function depAuth(d){var me=myId();if(!coop)return true;if(d.own===me)return true;if(!auth)return false;return !d.own||!remotes[d.own]}
  function depDmg(d,e,dmg){if(!e||!e.alive||!depAuth(d))return;if(d.own===myId())zDmg(e,dmg);else damageEnt(e,dmg,d.by||'Une défense',false,false,{x:d.x,z:d.z})}
  function droneOwner(d){if(d.own===myId()||!coop)return P&&!dead?P:null;var r=remotes[d.own];return r&&r.al!==0&&r.x!=null?r:null}
  function shellFx(p,dir){var m=new THREE.Mesh(SHG||(SHG=new THREE.CylinderGeometry(.012,.012,.05,6)),new THREE.MeshStandardMaterial({color:0xc8a040,metalness:.8,roughness:.3}));SHG.userData.keep=1;m.position.copy(p);scene.add(m);sparks.push({m:m,v:new THREE.Vector3(Math.cos(dir)*1.6+(Math.random()-.5),1.8+Math.random(),-Math.sin(dir)*1.6+(Math.random()-.5)),t:.8})}
  var SHG=null,LZC=new THREE.Color(0xff3b1f);
  function ctracer(a,b,col){if(!scene)return;var l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:col,transparent:true,opacity:.95,depthWrite:false}));scene.add(l);tracers.push({m:l,t:.07})}
  function stepDeps(dt){if(!DEPS.length)return;var zs=ents.filter(function(e){return e.kind==='z'&&e.alive&&e.rise>=1&&!e.untarget}),now=performance.now()/1000;
    DEPS.forEach(function(d){d.t-=dt;
      if(d.k==='turret'){var U=d.tur;d.born+=dt;
        /* déploiement : le trépied se déplie, la tête monte, le laser s'allume */
        var up=Math.min(1,d.born/.9),eu=1-Math.pow(1-up,3);U.legs.forEach(function(l){l.rotation.x=-.05-.5*eu});U.base.position.y=-.35*(1-eu);U.yaw.position.y=1.0-.6*(1-eu);U.laser.visible=up>=1;
        if(d.ring){d.ring.material.opacity=Math.max(0,.55-d.born*.2);if(d.born>2.8){scene.remove(d.ring);disposeObj(d.ring);d.ring=null}}
        if(d.t<1.2){var dn=Math.max(0,d.t/1.2);U.pitch.rotation.x+=(.6-U.pitch.rotation.x)*Math.min(1,dt*3);U.laser.visible=false;U.eye.material.color.setHex(0x3a3a3a);if(Math.random()<dt*8)puff(d.x,1.1,d.z,0x3a3632,1,.8,1);d.m.position.y=-(1-dn)*.4;U.bar.quaternion.copy(cam.quaternion);U.bg.quaternion.copy(cam.quaternion);return}
        if(up<1)return;d.cd-=dt;var best=null,bd=18;zs.forEach(function(e){var dd=Math.hypot(e.x-d.x,e.z-d.z);if(dd<bd&&los(d.x,d.z,e.x,e.z)){bd=dd;best=e}});
        U.scan+=dt;var want=best?Math.atan2(-(best.x-d.x),-(best.z-d.z)):d.yaw+Math.sin(U.scan*.9)*1.1,dy=want-U.yaw.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));U.yaw.rotation.y+=dy*Math.min(1,dt*(best?12:2.2));
        var tp=best?Math.atan2(1.2-((best.m&&best.m.userData.h)?best.m.userData.h*.45:1.1),Math.max(1,bd))*-1:.04;U.pitch.rotation.x+=(tp-U.pitch.rotation.x)*Math.min(1,dt*8);
        U.laser.scale.y=best?bd:9;U.laser.material.opacity=best?.75:.35+Math.sin(now*6)*.15;
        if(best&&Math.abs(dy)<.22&&d.cd<=0){d.cd=.15*(U.heat>.85?1.6:1);U.heat=Math.min(1,U.heat+.045);depDmg(d,best,16);U.side=1-U.side;var bz=U.barrels[U.side];bz.position.z=bz.userData.z0+.1;var fl=U.flash[U.side];fl.visible=true;fl.rotation.z=Math.random()*3;fl.scale.setScalar(.8+Math.random()*.5);U.flT=.05;
          var mp=new THREE.Vector3();fl.getWorldPosition(mp);ctracer(mp,new THREE.Vector3(best.x+(Math.random()-.5)*.3,1+Math.random()*.6,best.z+(Math.random()-.5)*.3),0xffe2a0);shellFx(new THREE.Vector3(d.x,1.25,d.z),U.yaw.rotation.y+Math.PI/2);if(P&&Math.hypot(P.x-d.x,P.z-d.z)<22)sfx.play('shoot')}
        else U.heat=Math.max(0,U.heat-dt*.35);
        U.heatM.emissiveIntensity=Math.max(0,U.heat-.25)*1.4;
        U.barrels.forEach(function(b){b.position.z+=(b.userData.z0-b.position.z)*Math.min(1,dt*14)});if(U.flT>0){U.flT-=dt;if(U.flT<=0)U.flash.forEach(function(f){f.visible=false})}
        var fr=d.t/DEPT.turret;U.eye.material.color.setHex(fr>.5?0x6fdc4a:fr>.2?0xf3c623:0xe2361b);U.eye.visible=d.t>8||Math.floor(d.t*6)%2===0;U.bar.scale.x=Math.max(.02,fr);U.bar.material.color.copy(U.eye.material.color);if(U.ring)U.ring.material.color.copy(U.eye.material.color);U.bar.quaternion.copy(cam.quaternion);U.bg.quaternion.copy(cam.quaternion)}
      else if(d.k==='wire'){if(d.m.scale.x<1)d.m.scale.x=Math.min(1,d.m.scale.x+dt*3);d.acc+=dt;var hit=d.acc>=.5;if(hit)d.acc=0;var ca=Math.cos(d.yaw),sa=Math.sin(d.yaw),shk=0;
        zs.forEach(function(e){var dx=e.x-d.x,dz=e.z-d.z,lx=dx*ca-dz*sa,lz=dx*sa+dz*ca;if(Math.abs(lx)<2.1&&Math.abs(lz)<.9){e.slowT=.4;shk=1;if(hit){depDmg(d,e,9);d.t-=.5;if(Math.random()<.6)puff(e.x,.6,e.z,0xfff0b0,3,2.5,.5)}}});
        if(d.U&&d.U.coil){d.m.children.forEach(function(c){if(c===d.U.coil)c.position.y=shk?Math.sin(now*40)*.02:0});var wr=Math.max(.35,d.t/DEPT.wire);d.U.coil.material.color.setRGB(.54*wr+.25*(1-wr),.56*wr+.18*(1-wr),.59*wr+.12*(1-wr))}}
      else if(d.k==='barrier'){var Ub=d.U;if(d.m.scale.y<1){d.m.scale.y=Math.min(1,d.m.scale.y+dt*3)}
        if(depAuth(d)){var near2=0,bb=d.col;zs.forEach(function(e){if(bb&&e.x>bb[0]-e.r-.5&&e.x<bb[2]+e.r+.5&&e.z>bb[1]-e.r-.5&&e.z<bb[3]+e.r+.5){near2+=e.boss?4:(e.type==='brute'||e.type==='giant'||e.type==='stone'?2.5:1);e.atk=e.atk>0?e.atk:.45}});
          if(near2){d.hp-=near2*22*dt;d.hitT=(d.hitT||0)-dt;if(d.hitT<=0){d.hitT=.9;if(coop&&online)net.relay({g:'zbar',id:d.id,hp:Math.round(d.hp)});A.swipe({x:d.x,z:d.z});puff(d.x+(Math.random()-.5)*2.5,.8,d.z+(Math.random()-.5)*.6,0xb89a6a,4,2.5,.8)}}
          if(d.hp<=0){d.t=0;if(coop&&online)net.relay({g:'zbar',id:d.id,hp:0})}}
        var hf=Math.max(0,d.hp/BARHP);Ub.bar.scale.x=Math.max(.02,hf);Ub.bar.material.color.setHex(hf>.5?0xe8b520:hf>.25?0xff7a1a:0xe2361b);Ub.bar.quaternion.copy(cam.quaternion);Ub.bg.quaternion.copy(cam.quaternion);
        Ub.parts.forEach(function(p,i){p.visible=hf>(i%7)/9});if(d.t<=0){for(var q=0;q<10;q++)puff(d.x+(Math.random()-.5)*3,.6+Math.random(),d.z+(Math.random()-.5)*.8,q%2?0xb89a6a:0x5a6068,3,4,1);dust(d.x,d.z);A.boom(P?Math.hypot(P.x-d.x,P.z-d.z):40)}}
      else if(d.k==='drone'){var Ud=d.U,O=droneOwner(d);if(!O){d.t=Math.min(d.t,.0001);return}
        d.ph+=dt*.9;var hx=O.x+Math.cos(d.ph)*2.3,hz=O.z+Math.sin(d.ph)*2.3,hy=Math.min(WH-.8,2.7+Math.sin(now*2.2+d.ph)*.15)+(O.y||0);
        d.x+=(hx-d.x)*Math.min(1,dt*4);d.z+=(hz-d.z)*Math.min(1,dt*4);d.m.position.set(d.x,hy,d.z);Ud.rot.forEach(function(r,i){r.rotation.y+=dt*(40+i*3)});
        d.cd-=dt;var tg=null,td=14;zs.forEach(function(e){var dd=Math.hypot(e.x-d.x,e.z-d.z);if(dd<td&&los(d.x,d.z,e.x,e.z)){td=dd;tg=e}});
        var wy=tg?Math.atan2(-(tg.x-d.x),-(tg.z-d.z)):Math.atan2(-(d.x-O.x),-(d.z-O.z))+Math.PI/2,ddy=Math.atan2(Math.sin(wy-d.m.rotation.y),Math.cos(wy-d.m.rotation.y));d.m.rotation.y+=ddy*Math.min(1,dt*8);d.m.rotation.z=Math.sin(now*3+d.ph)*.08;d.m.rotation.x=tg?-.15:0;
        if(tg&&d.cd<=0&&Math.abs(ddy)<.4){d.cd=.28;depDmg(d,tg,11);var gp=new THREE.Vector3();Ud.gun.getWorldPosition(gp);ctracer(gp,new THREE.Vector3(tg.x,1.1,tg.z),0xff5a3a);puff(tg.x,1.1,tg.z,0xff5a3a,2,1.5,.5);if(P&&Math.hypot(P.x-d.x,P.z-d.z)<20)sfx.play('shoot')}
        Ud.eye.material.color.setHex(d.t>15?0x6fdc4a:Math.floor(d.t*5)%2?0xe2361b:0x141210);if(d.t<=0){puff(d.x,hy,d.z,0x3a3632,10,2,1)}}
      else{if(d.head)d.head.visible=Math.floor(performance.now()/300)%2===0;if(zs.some(function(e){return Math.hypot(e.x-d.x,e.z-d.z)<1.7})){explode(d.x,.4,d.z,5.5,coop&&!auth?0:280,d.mine?(net.me.name||'Toi'):(d.by||'Une mine'),d.mine,true);d.t=0}}});
    DEPS=DEPS.filter(function(d){if(d.t<=0){var hadCol=!!d.col;dropDep(d);if(hadCol)fields={};return false}return true})}
  /* un joueur quitte la partie : ses drones partent avec lui, ses tourelles/barrières restent et le chef reprend la main */
  function nearBar(e){return DEPS.some(function(d){var b=d.col;return b&&e.x>b[0]-2.2&&e.x<b[2]+2.2&&e.z>b[1]-2.2&&e.z<b[3]+2.2})}
  function depLeft(id,name){var n=0;DEPS.forEach(function(d){if(d.own!==id)return;if(d.k==='drone')d.t=0;else n++});if(n)addFeed('Les défenses de '+(name||'ton pote')+' restent en place')}
  /* v32 : les boissons apparaissent au hasard sur la carte (une par vague, 3 au maximum) : va dessus et achète-la avec E */
  function spawnPerk(){if(!P||mode!=='zombie'||PERKS.length>=PK_ORDER.length)return;var ids=PK_ORDER.filter(function(k){return !PERKS.some(function(p){return p.id===k})});if(!ids.length)return;
    /* v45 : jamais deux boissons dans la même salle (zone) */
    var taken={},s=null;PERKS.forEach(function(q){taken[zoneOf(q.x,q.z)]=1;if(q.mx!=null)taken[zoneOf(q.mx-q.dx*.5,q.mz-q.dz*.5)]=1});s=perkSpot(taken);if(!s)return;
    var id=PP.pick(ids),p={id:id,x:s.x,z:s.z,mx:s.mx,mz:s.mz,dx:s.dx,dz:s.dz,ex:s.ex,ez:s.ez};addPerkAt(p);if(coop&&auth&&online)net.broadcast({t:'zc-perk',p:perkMsg(p)})}
  /* v104 : le chef place les distributeurs et les envoie à tout le salon (mêmes places pour tous) */
  function perkMsg(p){return [p.id,p.x,p.z,p.mx,p.mz,p.dx,p.dz,p.ex,p.ez]}
  function addPerkAt(p){if(!PK[p.id]||PERKS.some(function(q){return q.id===p.id}))return;buildPerk(p);PERKS.push(p);addFeed(PK[p.id].n+' est apparue sur la carte');try{drawMiniBase()}catch(e){}}
  function perkFromMsg(a){addPerkAt({id:a[0],x:a[1],z:a[2],mx:a[3],mz:a[4],dx:a[5],dz:a[6],ex:a[7],ez:a[8]})}
  /* un distributeur déjà bu disparaît pour moi seulement (les autres le voient toujours) */
  function perkGone(p){return !!(P&&P.perks&&P.perks[p.id])}
  function perkVis(){var ch=false;PERKS.forEach(function(p){if(!p.g)return;var gone=perkGone(p)&&!P.drink;if(gone===!p.g.visible)return;ch=true;p.g.visible=!gone;perkCol(p,!gone);if(gone){puff(p.x,1.2,p.z,PK[p.id].col,16,3,1.3);dust(p.x,p.z)}});if(ch)try{drawMiniBase()}catch(e){}}
  function shopList(){var tr=shopStand?shopStand.tier||0:0;return tr>=2?['minigun','ray','tesla','rocket','launcher','lmg','bullpup','sniper','dmr']:tr===1?['sniper','hunter','lmg','autoshot','dmr','pdw','carbine','rifle','shotgun']:['magnum','revolver','smg','carbine','rifle','shotgun','pdw']}
  function bar(v){return '<i><em style="--w:'+Math.round(Math.max(.06,Math.min(1,v))*100)+'%"></em></i>'}
  var XI={ammo:'M5 4h3v3H5zM10 4h3v3h-3zM15 4h3v3h-3zM5 8h3v12H5zM10 8h3v12h-3zM15 8h3v12h-3z',vest1:'M8 2l-5 4v15h8v-6h2v6h8V6l-5-4-2 4h-4z',vest2:'M8 2l-6 4v16h9v-6h2v6h9V6l-6-4-2 4h-4zM7 9h10v3H7z',heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',fast:'M13 2L4 14h7l-2 8 9-12h-7z',turret:'M9 4h6v5h7v3h-7v2l4 7h-3l-3-5h-2l-3 5H5l4-7v-2H2V9h7z',wire:'M2 8l4 8 4-8 4 8 4-8 4 8M2 16l4-8 4 8 4-8 4 8 4-8M3 4v16M21 4v16',mine:'M12 5a2 2 0 0 1 2 2v2h3l4 6v3H3v-3l4-6h3V7a2 2 0 0 1 2-2z',barrier:'M2 20h20v-4H2zM3 15h8v-4H3zM13 15h8v-4h-8zM2 10h20V6H2z',drone:'M3 5h6v2H7v2h10V7h-2V5h6v2h-2v2h1v4h-4l-2 3h-4l-2-3H4V9h1V7H3z'};
  var TIERN=['Commune','Rare','Épique','Lourde','Légendaire'];
  /* v60 : nouvelle armurerie — onglets, liste à gauche, fiche détaillée à droite (comparaison avec l'arme en main), gros bouton d'achat */
  var shopTab='w',shopSel=null;
  function shopItems(tab){var full=P.inv.length>=MAXSLOT,L=[];
    if(tab==='w')P.inv.filter(function(t){return GUNS[t]&&t!=='laser'}).concat(shopList().filter(function(t){return !P.guns[t]})).forEach(function(t){var g=GUNS[t],own=!!P.guns[t],p=own?Math.round((g.price||500)/2):cost(g.price);var inf=own&&P.guns[t].res===Infinity;L.push({id:t,n:T(g.n),sub:own?T('Dans ton inventaire'):T(TIERN[g.tier]),tier:g.tier,p:p,ok:P.pts>=p&&!inf,own:own,gun:g,ico:ICON[t],vb:'0 0 64 24',act:own?T('Racheter des munitions'):T('Acheter'),note:!own&&full?T('Remplace l\'arme que tu as en main'):''})});
    else if(tab==='e')SHOP_EXTRA.forEach(function(x){var done=x.id==='fast'&&P.fastRel;L.push({id:x.id,n:T(x.n),sub:T(x.d),tier:-1,p:cost(x.p),ok:P.pts>=cost(x.p)&&!done,own:done,ico:XI[x.id],vb:'0 0 24 24',act:done?T('Déjà acquis'):T('Acheter'),cnt:P.kit&&P.kit[x.id]?P.kit[x.id]:0})});
    else{var stT=shopStand.tier||0;if(stT<3){var stP=cost(STAND_UP[stT]);L.push({id:'standup',n:T(STN[stT+1]),sub:T('Débloque ici')+' : '+standUnl(stT),tier:Math.min(4,stT+2),p:stP,ok:P.pts>=stP,ico:'M12 3l8 8h-5v10H9V11H4z',vb:'0 0 24 24',act:T('Améliorer l\'armurerie')})}
      P.inv.forEach(function(t){var u=upInfo(t);L.push({id:'up:'+t,upg:t,n:T(GUNS[t].n),sub:u.sub,tier:Math.min(4,u.lv+1),p:u.p,ok:u.ok,own:u.mx,ico:ICON[t]||'',vb:'0 0 64 24',act:u.act})})}
    return L}
  /* v110 : une amélioration par arme (plus seulement celle en main) */
  function upInfo(t){var lv=upLv(t),mx=lv>=3,lk=upLock(t),p=mx?0:cost(UP_PRICE[lv]);return {lv:lv,mx:mx,lk:lk,p:p,ok:!mx&&!lk&&P.pts>=p,sub:mx?T('Niveau maximum'):lk?'🔒 '+T('il faut une')+' '+T(STN[lk]):T('Niveau')+' '+(lv+1)+' : '+UPB[lv+1],act:mx?T('Niveau maximum'):lk?'🔒 '+T(STN[lk]):T('Améliorer')+' · '+T('niveau')+' '+(lv+1)}}
  function upPips(lv){return '<span class="up-pips l'+lv+'">'+[1,2,3].map(function(l){return '<i class="'+(l<=lv?'on u'+l:'')+'"></i>'}).join('')+'</span>'}
  function qChip(id,txt,p,ok,cls){return '<span class="sh2-q'+(ok?'':' no')+(cls?' '+cls:'')+'" data-qbuy="'+id+'" role="button">'+txt+(p!=null?' <b><i></i>'+p.toLocaleString('fr-FR')+'</b>':'')+'</span>'}
  function upgradeGun(t,b){if(!P.guns[t])return;var lv=upLv(t);if(lv>=3){A.deny();return}var lk=upLock(t);if(lk){A.deny();PP.toast('Améliore d\'abord l\'armurerie : '+STN[lk]+' (niveau '+lk+')','warn');return}var upp=cost(UP_PRICE[lv]);
    if(P.pts<upp){A.deny();if(b){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}return}
    P.pts-=upp;popPts(-upp);A.buy();P.up=P.up||{};P.up[t]=lv+1;var ga=P.guns[t];ga.mag=magOf(t);if(ga.res!==Infinity)ga.res=Math.max(ga.res,magOf(t)*4);gunThumb(t,Math.min(3,lv+2));
    if(t===P.gun){setViewGun();upShow(lv+1)}else{flashScreen('#'+(UPGL[lv+1]||0xffd27a).toString(16).padStart(6,'0'));PP.toast(GUNS[t].n+' niveau '+(lv+1)+' : '+UPB[lv+1],'ok')}hud()}
  function statRow(lbl,v,cur,fmt){var w=Math.max(.05,Math.min(1,v)),c=cur==null?null:Math.max(.05,Math.min(1,cur)),d=c==null?'':(v>cur+.01?'<em class="up">▲</em>':v<cur-.01?'<em class="dn">▼</em>':'');
    return '<div class="sh2-stat"><span>'+lbl+'</span><i>'+(c!=null?'<u style="--w:'+Math.round(c*100)+'%"></u>':'')+'<b style="--w:'+Math.round(w*100)+'%"></b></i><small>'+fmt+d+'</small></div>'}
  function shopHtml(){
    var L=shopItems(shopTab);if(!L.some(function(x){return x.id===shopSel}))shopSel=(shopTab==='u'&&L.some(function(x){return x.id==='up:'+P.gun})?'up:'+P.gun:(L.filter(function(x){return x.ok&&!(shopTab==='w'&&x.own)})[0]||L[0]||{}).id);var S0=L.filter(function(x){return x.id===shopSel})[0];
    var tier=Math.min(3,(shopStand.tier||0)+1),TB=[['w',T('Armes')],['e',T('Équipement')],['u',T('Améliorations')],['i',T('Inventaire')]];
    if(shopTab==='i'){return '<div class="sh2 t'+tier+'"><div class="sh2-head"><div><small>'+T('Zone Morte')+' · '+T('Armurerie')+'</small><b>'+T(STN[shopStand.tier||0])+'</b></div><span class="sh-pts sh2-pts"><i></i><span>'+P.pts.toLocaleString('fr-FR')+'</span></span><button type="button" class="sh2-x" data-buy="close">'+T('Fermer')+' <kbd>E</kbd></button></div><div class="sh2-tabs inv-tabs">'+TB.map(function(t){return '<button type="button" data-tab="'+t[0]+'" class="'+(t[0]===shopTab?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div><div class="inv">'+invBody()+'</div></div>'}
    var h='<div class="sh2 t'+tier+'"><div class="sh2-head"><div><small>'+T('Zone Morte')+' · '+T('Armurerie')+'</small><b>'+T(STN[shopStand.tier||0])+'</b></div><span class="sh-pts sh2-pts"><i></i><span>'+P.pts.toLocaleString('fr-FR')+'</span></span><button type="button" class="sh2-x" data-buy="close">'+T('Fermer')+' <kbd>E</kbd></button></div>';
    h+='<div class="sh2-body"><div class="sh2-left"><div class="sh2-tabs">'+TB.map(function(t){return '<button type="button" data-tab="'+t[0]+'" class="'+(t[0]===shopTab?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div><div class="sh2-list">';
    L.forEach(function(x,i){h+='<button type="button" data-sel="'+x.id+'" class="sh2-row r'+(x.tier+1)+(x.id===shopSel?' on':'')+(x.ok?'':' no')+(x.own?' own':'')+'" style="--i:'+i+'"><span class="sh2-ri'+(x.gun||x.upg||EQ3[x.id]?' g3':'')+'">'+(x.gun?gunImg(x.id,upLv(x.id)):x.upg?gunImg(x.upg,upLv(x.upg)):eqImg(x.id,'gimg','<svg viewBox="'+x.vb+'"><path d="'+x.ico+'"/></svg>'))+'</span><span class="sh2-rn"><b>'+x.n+'</b><small>'+(x.gun?x.sub:(x.cnt?'× '+x.cnt+' · ':'')+x.sub)+'</small>'+(x.gun&&x.own?upPips(upLv(x.id)):x.upg?upPips(upLv(x.upg)):'')+'</span><span class="sh2-qs">'+rowChips(x)+'</span></button>'});
    h+='</div></div><div class="sh2-right">';
    if(S0){var cg=GUNS[P.gun],g=S0.gun;
      h+='<div class="sh2-hero r'+(S0.tier+1)+'"><span class="sh2-rar">'+(S0.gun?S0.sub:shopTab==='e'?T('Équipement'):T('Amélioration'))+'</span>'+(S0.gun?gunImg(S0.id,upLv(S0.id),'gimg big'):S0.upg?'<div class="sh2-upcmp">'+gunImg(S0.upg,upLv(S0.upg),'gimg')+'<i>→</i>'+gunImg(S0.upg,Math.min(3,upLv(S0.upg)+1),'gimg nx')+'</div>':eqImg(S0.id,'gimg big','<svg viewBox="'+S0.vb+'"><path d="'+S0.ico+'"/></svg>'))+'</div><h4>'+S0.n+'</h4>';
      if(g){var dm=g.dmg*g.pel,cdm=cg?cg.dmg*cg.pel:null;h+='<div class="sh2-stats">'+statRow(T('Dégâts'),dm/130,cdm==null?null:cdm/130,Math.round(dm))+statRow(T('Cadence'),.1/g.rate,cg?.1/cg.rate:null,(1/g.rate).toFixed(1)+'/s')+statRow(T('Chargeur'),g.mag/80,cg?cg.mag/80:null,g.mag)+'</div><p class="sh2-cmp">'+T('Le trait rouge = ton arme en main')+' ('+T(cg?cg.n:'')+')</p>'}
      else if(S0.upg){var ul=upLv(S0.upg);h+='<p class="sh2-desc">'+S0.sub+'</p><div class="sh2-uptrack">'+[1,2,3].map(function(l){return '<span class="u'+l+(l<=ul?' ok':'')+(l===ul+1?' nx':'')+'"><b>'+(l<=ul?'✓ ':'')+'NIV. '+l+' · '+UPC[l]+'</b>'+UPB[l]+'</span>'}).join('')+'</div>'}
      else h+='<p class="sh2-desc">'+S0.sub+'</p>';
      if(S0.note)h+='<p class="sh2-note">'+S0.note+'</p>';
      h+='<button type="button" class="sh2-buy'+(S0.ok?'':' no')+'" data-buy="'+S0.id+'"><span>'+S0.act+'</span>'+(S0.own&&!S0.gun?'':'<b><i></i>'+S0.p.toLocaleString('fr-FR')+'</b>')+'</button>'+(S0.gun&&S0.own?(function(){var u=upInfo(S0.id);return '<button type="button" class="sh2-buy sh2-upb u'+(u.lv+1)+(u.ok?'':' no')+'" data-buy="up:'+S0.id+'"><span>'+(u.mx?'★★★ '+T('Niveau maximum'):u.lk?'🔒 '+T('Amélioration')+' : '+T(STN[u.lk]):'▲ '+T('Améliorer')+' · '+T('niveau')+' '+(u.lv+1))+'</span>'+(u.mx||u.lk?'':'<b><i></i>'+u.p.toLocaleString('fr-FR')+'</b>')+'</button>'})():'')+(!S0.ok&&!S0.own&&P.pts<S0.p?'<p class="sh2-miss">'+T('Il te manque')+' '+(S0.p-P.pts).toLocaleString('fr-FR')+'</p>':'');}
    h+='<p class="sh2-keys"><kbd>↑</kbd><kbd>↓</kbd> '+T('choisir')+' · <kbd>Entrée</kbd> '+T('acheter')+' · '+T('double-clic pour acheter vite')+'</p></div></div></div>';
    return h}
  function rowChips(x){if(x.gun){if(!x.own)return qChip(x.id,T('Acheter'),x.p,x.ok,'buy');var u=upInfo(x.id),inf=P.guns[x.id]&&P.guns[x.id].res===Infinity;return (inf?'':qChip(x.id,T('Munitions'),x.p,x.ok,'ammo'))+(u.mx?'<span class="sh2-q max">MAX</span>':u.lk?'<span class="sh2-q no lock">🔒</span>':qChip('up:'+x.id,'▲ '+T('Niv.')+' '+(u.lv+1),u.p,u.ok,'up u'+(u.lv+1)))}
    if(x.upg){var v=upInfo(x.upg);return v.mx?'<span class="sh2-q max">MAX</span>':v.lk?'<span class="sh2-q no lock">🔒 '+T(STN[v.lk])+'</span>':qChip(x.id,'▲ '+T('Améliorer'),v.p,v.ok,'up u'+(v.lv+1))}
    if(x.own)return '<span class="sh2-q max">✓</span>';return qChip(x.id,x.id==='standup'?T('Améliorer'):T('Acheter'),x.p,x.ok,'buy')}
  function shopMove(d){var L=shopItems(shopTab),i=L.map(function(x){return x.id}).indexOf(shopSel);i=Math.max(0,Math.min(L.length-1,i+d));shopSel=L[i]&&L[i].id;UI.shop.innerHTML=shopHtml();A.ui&&A.ui()}
  function shopHtmlOld(){
    var full=P.inv.length>=MAXSLOT,n=0;
    var h='<div class="sh-head t'+Math.min(3,(shopStand.tier||0)+1)+'"><div><small>'+T('Zone Morte')+'</small><b>'+T(STN[shopStand.tier||0])+'</b></div><span class="sh-pts"><i></i><span>'+P.pts.toLocaleString('fr-FR')+'</span></span><button type="button" class="sh-x" data-buy="close">'+T('Fermer · E')+'</button></div><p class="sh-sec">'+T('Armes')+'</p><div class="sh-grid">';
    shopList().forEach(function(t){var g=GUNS[t],own=!!P.guns[t],p=own?Math.round(g.price/2):cost(g.price),ok=P.pts>=p;
      h+='<button type="button" class="sh-card t'+g.tier+(ok?'':' no')+(own?' own':'')+'" data-buy="'+t+'" style="--i:'+(n++)+'"><span class="sh-rar">'+T(TIERN[g.tier])+'</span>'+(own?'<span class="sh-badge">'+T('Possédée')+'</span>':'')+
        '<div class="sh-ico"><svg viewBox="0 0 64 24"><path d="'+ICON[t]+'"/></svg></div><b>'+T(g.n)+'</b><span class="sh-st"><span>'+T('Dégâts')+'</span>'+bar(g.dmg*g.pel/130)+'<span>'+T('Cadence')+'</span>'+bar(.1/g.rate)+'<span>'+T('Chargeur')+'</span>'+bar(g.mag/80)+'</span>'+
        '<em class="sh-price">'+(own?T('Munitions')+' · ':'')+p.toLocaleString('fr-FR')+'</em>'+(!own&&full?'<small>'+T('remplace l\'arme en main')+'</small>':'')+'</button>'});
    h+='</div><p class="sh-sec">'+T('Équipement')+'</p><div class="sh-grid sh-extra">';
    SHOP_EXTRA.forEach(function(x){var done=x.id==='fast'&&P.fastRel,ok=P.pts>=cost(x.p)&&!done;h+='<button type="button" class="sh-card x'+(ok?'':' no')+(done?' own':'')+'" data-buy="'+x.id+'" style="--i:'+(n++)+'"><div class="sh-xi"><svg viewBox="0 0 24 24"><path d="'+XI[x.id]+'"/></svg></div><b>'+T(x.n)+'</b><span>'+T(x.d)+'</span><em class="sh-price">'+(done?T('acquis'):cost(x.p).toLocaleString('fr-FR'))+'</em></button>'});
    /* v32 : améliorer l'armurerie elle-même pour débloquer les armes du niveau au-dessus */
    var stT=shopStand.tier||0;if(stT<3){var stP=cost(STAND_UP[stT]),okS=P.pts>=stP;h+='</div><p class="sh-sec">'+T('Améliorer l\'armurerie')+'</p><div class="sh-grid sh-extra"><button type="button" class="sh-card x'+(okS?'':' no')+'" data-buy="standup" style="--i:'+(n++)+'"><div class="sh-xi"><svg viewBox="0 0 24 24"><path d="M12 3l8 8h-5v10H9V11H4z"/></svg></div><b>'+T(STN[stT+1])+'</b><span>'+T('Débloque ici')+' : '+standUnl(stT)+'</span><em class="sh-price">'+stP.toLocaleString('fr-FR')+'</em></button>'}
    var lv=upLv(P.gun),gu=GUNS[P.gun],mx=lv>=3,upp=mx?0:cost(UP_PRICE[lv]),lkU=upLock(),okU=!mx&&!lkU&&P.pts>=upp;
    h+='</div><p class="sh-sec">'+T('Améliorer l\'arme en main')+'</p><div class="sh-grid sh-extra"><button type="button" class="sh-card x'+(okU?'':' no')+(mx?' own':'')+'" data-buy="upgrade" style="--i:'+(n++)+'"><div class="sh-ico"><svg viewBox="0 0 64 24"><path d="'+(ICON[P.gun]||'')+'"/></svg></div><b>'+T(gu.n)+' '+'★★★'.slice(0,lv)+'</b><span>'+(mx?T('Niveau maximum'):lkU?'🔒 '+T('Verrouillé')+' : '+T('il faut une')+' '+T(STN[lkU])+' ('+T('niveau')+' '+lkU+')':T('Niveau')+' '+(lv+1)+' : '+UPB[lv+1])+'</span><em class="sh-price">'+(mx?'max':lkU?'🔒':upp.toLocaleString('fr-FR'))+'</em></button>';
    return h+'</div>';
  }
  function shopRefresh(id){UI.shop.classList.remove('enter');UI.shop.innerHTML=shopHtml();var c=id&&(UI.shop.querySelector('.sh2-buy[data-buy="'+id+'"]')||(function(){var q=UI.shop.querySelector('[data-qbuy="'+id+'"]');return q&&q.closest('.sh2-row')})());if(c){c.classList.add('bought');var st=document.createElement('span');st.className='sh-stamp';st.textContent=T('Acheté !');c.appendChild(st)}var pt=UI.shop.querySelector('.sh-pts');if(pt&&id){pt.classList.add('spent')}}
  function openShop(s){shopStand=s;shopOpen=true;keys={};mouseDown=false;aiming=false;setPrompt('');UI.shop.innerHTML=shopHtml();UI.shop.classList.remove('enter');void UI.shop.offsetWidth;UI.shop.classList.add('enter');UI.shop.hidden=false;A.ui();unlock()}
  function closeShop(){if(!shopOpen)return;shopOpen=false;UI.shop.hidden=true;keys={};lock();if(document.pointerLockElement!==cv&&matchMedia('(hover:hover)').matches)$('fps-lockhint').hidden=false}
  function shopClick(e){if(!P)return;if(e.target.closest('[data-inv]')){invClick(e);return}var qb=e.target.closest('[data-qbuy]'),s2=qb?null:e.target.closest('[data-tab],[data-sel]');
    if(s2){e.preventDefault();if(s2.dataset.tab){shopTab=s2.dataset.tab;shopSel=null;UI.shop.innerHTML=shopHtml();A.ui&&A.ui();return}
      var sid=s2.dataset.sel;if(sid===shopSel&&e.detail>=2){var bb=UI.shop.querySelector('.sh2-buy[data-buy="'+sid+'"]');if(bb)bb.click();return}if(sid!==shopSel){shopSel=sid;UI.shop.innerHTML=shopHtml();A.ui&&A.ui()}return}
    var b=qb||e.target.closest('[data-buy]');if(!b)return;e.preventDefault();var id=qb?qb.dataset.qbuy:b.dataset.buy;if(id==='close'){closeShop();return}
    if(id.indexOf('up:')===0){var ut=id.slice(3),p0=P.pts;upgradeGun(ut,b);if(P.pts<p0){shopRefresh(id);var hr=UI.shop.querySelector('.sh2-hero');if(hr&&(shopSel===id||shopSel===ut)){hr.classList.add('lvup')}}return}
    if(id==='standup'){var stT=shopStand.tier||0;if(stT>=3)return;var stP=cost(STAND_UP[stT]);if(P.pts<stP){A.deny();b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');return}
      P.pts-=stP;popPts(-stP);A.buy();setStandTier(shopStand,stT+1);if(coop)net.relay({g:'zstand',i:STANDS.indexOf(shopStand),t:stT+1,n:net.me.name});hud();shopRefresh();return}
    if(id==='upgrade'){var lv=upLv(P.gun);if(lv>=3){A.deny();return}var lkB=upLock();if(lkB){A.deny();PP.toast('Améliore d\'abord l\'armurerie : '+STN[lkB]+' (niveau '+lkB+')','warn');return}var upp=cost(UP_PRICE[lv]);if(P.pts<upp){A.deny();b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');return}
      P.pts-=upp;popPts(-upp);A.buy();P.up=P.up||{};P.up[P.gun]=lv+1;var ga=P.guns[P.gun];ga.mag=magOf(P.gun);if(ga.res!==Infinity)ga.res=Math.max(ga.res,magOf(P.gun)*4);setViewGun();upShow(lv+1);hud();shopRefresh(id);return}
    var g=GUNS[id],x=SHOP_EXTRA.filter(function(q){return q.id===id})[0],p=g?(P.guns[id]?Math.round(g.price/2):cost(g.price)):cost(x.p);
    if(x&&id==='fast'&&P.fastRel)return;
    if(P.pts<p){A.deny();b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');return}
    if(id==='heal'&&P.hp>=maxHp()){A.deny();return}if(id==='vest2'&&P.ar>=100){A.deny();return}
    P.pts-=p;popPts(-p);A.buy();
    if(g){if(P.guns[id])P.guns[id].res=Math.max(P.guns[id].res,g.mag*4);else giveGun(id,true)}
    else if(id==='ammo')P.inv.forEach(function(k){var a=P.guns[k];if(a.res!==Infinity)a.res=Math.max(a.res,GUNS[k].mag*4)});
    else if(id==='vest1')P.ar=Math.min(150,P.ar+50);else if(id==='vest2')P.ar=Math.max(P.ar,100);else if(id==='heal')P.hp=maxHp();else if(id==='fast')P.fastRel=true;else if(DEFK.indexOf(id)>=0){P.kit=P.kit||{};P.kit[id]=(P.kit[id]||0)+1}
    hud();shopRefresh(id);
  }
  /* ---------- v104 : boss de la semaine ----------
     Un nouveau boss chaque dimanche (minuit, heure du joueur, ou du chef en salon). Six boss qui ne se ressemblent pas :
     modèle, démarche, attaques et pouvoirs à eux. Il arrive aux vagues 10, 20, 30… et devient enragé sous la moitié de sa vie. */
  var BOSSK=['b_butcher','b_spider','b_mech','b_necro','b_hound'];/* v105 : le Ver des Profondeurs est retiré */
  ZT.b_butcher={n:'Le Boucher',hp:3200,sp:2.7,dmg:38,r:1.5,boss:1,d:'Fend avec son hachoir, t\'attrape avec son crochet, tourne comme une toupie quand il est enragé'};
  ZT.b_spider={n:'La Reine Araignée',hp:2800,sp:3.4,dmg:28,r:1.8,boss:1,d:'Crache des toiles qui ralentissent, pond des araignées, bondit sur toi'};
  ZT.b_mech={n:'Le Colosse de Fer',hp:3800,sp:2,dmg:42,r:1.6,boss:1,d:'Pluie de roquettes, mitrailleuse, piétinement. Vise son cœur lumineux'};
  ZT.b_necro={n:'Le Nécromancien',hp:2600,sp:2.4,dmg:24,r:1.1,boss:1,d:'Flotte, se téléporte, lance des crânes qui te suivent et relève les morts (bouclier tant qu\'ils vivent)'};
  ZT.b_hound={n:'Cerbère',hp:3000,sp:4.3,dmg:34,r:1.6,boss:1,d:'Chien à trois têtes : souffle de feu, bonds, traînée de flammes quand il est enragé'};
  ZT.b_worm={n:'Le Ver des Profondeurs',hp:3200,sp:3,dmg:40,r:1.4,boss:1,d:'Creuse sous le sol et jaillit sous tes pieds, crache de l\'acide'};
  var ACTD={scream:1.3,zap:.75,slam:1,throw:1.3,leap:.95,blink:.5,chop:.9,hook:.8,spin:2.6,web:.6,brood:1,pounce:.9,bite:.7,rockets:1.2,mg:1.5,stomp:1,cast:.8,raise:1.3,tele:.6,fire:1.6,howl:1.2,under:99,emerge:1.2,dive:.8,spit:.6};
  function weekIdx(){var d=new Date();d.setHours(12,0,0,0);var ref=new Date(2026,0,4,12);return Math.floor(Math.round((d-ref)/864e5)/7)}
  function weekBoss(o){var n=BOSSK.length,i=weekIdx()+(o||0);return BOSSK[((i%n)+n)%n]}
  function nextSunday(){var d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+((7-d.getDay())%7||7));return d}
  function SM(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.05},o||{}))}
  function bm(par,geo,mat,x,y,z,rx,ry,rz){var m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);if(rx||ry||rz)m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=true;par.add(m);return m}
  function grp(par,x,y,z){var g=new THREE.Group();g.position.set(x||0,y||0,z||0);par.add(g);return g}
  function bossModel(type,seed){var g=new THREE.Group(),root=grp(g),U={root:root};g.userData.boss=type;g.userData.B=U;
    var tx=zTex(),glowR=new THREE.MeshBasicMaterial({color:0xff3010}),CAP=function(r,l){return new THREE.CapsuleGeometry(r,l,4,12)},SPH=function(r){return new THREE.SphereGeometry(r,18,14)};
    if(type==='b_butcher'){var skin=new THREE.MeshLambertMaterial({color:0xc89a84,map:tx.skin}),apron=new THREE.MeshLambertMaterial({color:0xe8e0cc,map:tx.cloth}),pants=new THREE.MeshLambertMaterial({color:0x3a3430,map:tx.cloth}),sack=new THREE.MeshLambertMaterial({color:0xb89a6a,map:tx.cloth}),steel=SM(0xb8bcc4,{metalness:.8,roughness:.3}),wood=new THREE.MeshLambertMaterial({color:0x5a3a22}),blood=new THREE.MeshLambertMaterial({color:0x6a0a0a});
      U.legs=[];U.knees=[];[-.45,.45].forEach(function(x){var l=grp(root,x,1.35,0);bm(l,CAP(.3,.5),pants,0,-.35,0);var k=grp(l,0,-.72,0);bm(k,CAP(.26,.4),pants,0,-.3,0);bm(k,new THREE.BoxGeometry(.5,.25,.75),wood,0,-.62,-.12);U.legs.push(l);U.knees.push(k)});
      U.torso=grp(root,0,1.4,0);var belly=bm(U.torso,SPH(1),skin,0,.55,-.05);belly.scale.set(1.05,.95,.95);U.belly=belly;bm(U.torso,SPH(.85),skin,0,1.25,.05).scale.set(1.15,.85,.9);
      var ap=bm(U.torso,new THREE.BoxGeometry(1.5,1.7,.1),apron,0,.55,-.9);ap.rotation.x=.12;for(var i=0;i<6;i++)bm(U.torso,new THREE.CircleGeometry(.08+Math.random()*.14,10),blood,(Math.random()-.5)*1.2,.1+Math.random()*1.3,-.97).rotation.x=.12;
      [-1,1].forEach(function(s){bm(U.torso,new THREE.BoxGeometry(.08,1.2,.06),apron,s*.55,1.35,-.55).rotation.z=s*.35});
      U.head=grp(U.torso,0,1.95,-.15);var hd=bm(U.head,SPH(.42),sack,0,0,0);hd.scale.set(1,1.15,1);hd.userData.head=true;[-1,1].forEach(function(s){var ey=bm(U.head,SPH(.07),glowR,s*.15,.06,-.38);ey.userData.head=true});bm(U.head,new THREE.TorusGeometry(.33,.04,6,18),new THREE.MeshLambertMaterial({color:0x6a4a2a}),0,-.32,0,Math.PI/2);
      for(var st=0;st<5;st++)bm(U.head,new THREE.BoxGeometry(.03,.12,.02),new THREE.MeshBasicMaterial({color:0x2a1a10}),-.16+st*.08,-.2,-.4);
      U.arms=[];U.elbows=[];[-1,1].forEach(function(s,i){var a=grp(U.torso,s*1.05,1.55,0);bm(a,CAP(.24,.55),skin,0,-.42,0);var el=grp(a,0,-.9,0);bm(el,CAP(.22,.5),skin,0,-.36,0);var h=grp(el,0,-.78,0);bm(h,SPH(.22),skin,0,0,0);U.arms.push(a);U.elbows.push(el);
        if(s>0){var cl=grp(h,0,-.05,0);bm(cl,new THREE.BoxGeometry(.08,.55,.1),wood,0,0,0);var bl=bm(cl,new THREE.BoxGeometry(.06,.8,.9),steel,0,-.5,-.35);bm(cl,new THREE.BoxGeometry(.065,.3,.3),blood,0,-.7,-.55);U.cleaver=cl}
        else{var hk=grp(h,0,-.05,0);bm(hk,new THREE.TorusGeometry(.28,.05,6,14,Math.PI*1.4),steel,0,-.35,0,0,Math.PI/2);for(var c=0;c<4;c++)bm(hk,new THREE.TorusGeometry(.07,.02,5,8),steel,0,.1+c*.12,0,c%2?Math.PI/2:0);U.hook=hk}});
      g.userData.h=4.2}
    else if(type==='b_spider'){var chit=SM(0x1e1a24,{roughness:.45,metalness:.2}),leg=SM(0x2a2430,{roughness:.5}),hair=new THREE.MeshLambertMaterial({color:0x3a3040}),eyeM=new THREE.MeshBasicMaterial({color:0xff2a2a}),mark=new THREE.MeshBasicMaterial({color:0xe2361b}),fang=new THREE.MeshLambertMaterial({color:0xe8e0d0});
      U.body=grp(root,0,1.5,0);var ab=bm(U.body,SPH(1.15),chit,0,.25,1.35);ab.scale.set(1,.85,1.25);U.abd=ab;bm(U.body,new THREE.BoxGeometry(.25,.7,.05),mark,0,.42,1.35-1.45,-.9).visible=false;
      var hg=bm(U.body,new THREE.ConeGeometry(.28,.45,3),mark,0,.95,1.2,0,0,0);hg.rotation.x=-.4;var hg2=bm(U.body,new THREE.ConeGeometry(.28,.45,3),mark,0,.95,1.65);hg2.rotation.x=Math.PI-.4;
      var th=bm(U.body,SPH(.75),chit,0,0,-.2);th.scale.set(1.1,.7,1);U.head=grp(U.body,0,.05,-.95);var hd2=bm(U.head,SPH(.45),chit,0,0,0);hd2.scale.set(1,.8,1);
      for(var e=0;e<8;e++){var ey2=bm(U.head,SPH(e<2?.09:.055),eyeM,(e%4-1.5)*(e<4?.14:.2),e<4?.18:.06,-.36-(e<4?0:.03));ey2.userData.head=true}hd2.userData.head=true;
      U.fangs=[-1,1].map(function(s){var f=grp(U.head,s*.14,-.18,-.32);bm(f,new THREE.ConeGeometry(.06,.35,6),fang,0,-.15,0,Math.PI,0,0);return f});
      for(var hh=0;hh<16;hh++)bm(U.body,new THREE.ConeGeometry(.03,.25,4),hair,(Math.random()-.5)*1.4,.9+Math.random()*.3,.6+Math.random()*1.4,(Math.random()-.5),0,(Math.random()-.5));
      U.legs=[];for(var li=0;li<8;li++){var side=li<4?-1:1,k=li%4,lz=-.55+k*.42,hip=grp(U.body,side*.55,0,lz);hip.rotation.y=side*(-.5+k*.35)*-1;var up=grp(hip,0,0,0);up.rotation.z=side*.9;bm(up,new THREE.CylinderGeometry(.09,.12,1.6,8),leg,side*.8,0,0,0,0,Math.PI/2);
        var kn=grp(up,side*1.6,0,0);kn.rotation.z=-side*2.1;bm(kn,new THREE.CylinderGeometry(.05,.09,2,8),leg,side*1,0,0,0,0,Math.PI/2);bm(kn,SPH(.12),chit,0,0,0);U.legs.push({hip:hip,up:up,kn:kn,side:side,ph:(k%2?0:Math.PI)+(side>0?Math.PI:0)})}
      g.userData.h=2.6}
    else if(type==='b_mech'){var arm=SM(0x5a6470,{metalness:.65,roughness:.35}),dk=SM(0x24282e,{metalness:.5,roughness:.5}),yel=SM(0xe8b520,{metalness:.3,roughness:.5}),core=new THREE.MeshBasicMaterial({color:0x3fe0ff}),visor=new THREE.MeshBasicMaterial({color:0xff4a1a});
      U.legs=[];U.knees=[];[-1,1].forEach(function(s){var l=grp(root,s*.75,2.1,0);bm(l,new THREE.BoxGeometry(.6,1.1,.7),arm,0,-.5,0);bm(l,new THREE.CylinderGeometry(.08,.08,.9,8),yel,s*.38,-.5,.2);var k=grp(l,0,-1.05,0);bm(k,new THREE.BoxGeometry(.5,1,.55),dk,0,-.5,.08);bm(k,new THREE.BoxGeometry(.85,.2,1.2),arm,0,-1.02,-.15);bm(k,SPH(.25),dk,0,0,0);U.legs.push(l);U.knees.push(k)});
      U.torso=grp(root,0,2.2,0);bm(U.torso,new THREE.BoxGeometry(1.9,1.3,1.4),arm,0,.75,0);bm(U.torso,new THREE.BoxGeometry(2.1,.25,1.5),dk,0,.15,0);for(var sx=-1;sx<=1;sx+=2)for(var j=0;j<4;j++)bm(U.torso,new THREE.BoxGeometry(.5,.08,.02),yel,sx*.55,.25+j*.08,-.71).rotation.z=sx*.6;
      var cr=bm(U.torso,SPH(.28),core,0,.8,-.68);cr.userData.head=true;U.core=cr;bm(U.torso,new THREE.TorusGeometry(.32,.06,8,20),dk,0,.8,-.7);
      U.head=grp(U.torso,0,1.55,-.2);bm(U.head,new THREE.BoxGeometry(.7,.45,.6),arm,0,0,0);bm(U.head,new THREE.BoxGeometry(.55,.1,.05),visor,0,.03,-.31);
      U.pods=[-1,1].map(function(s){var p=grp(U.torso,s*1.15,1.45,.1);bm(p,new THREE.BoxGeometry(.7,.6,.8),dk,0,0,0);for(var r2=0;r2<2;r2++)for(var c2=0;c2<3;c2++)bm(p,new THREE.CylinderGeometry(.08,.08,.05,10),visor,-.2+c2*.2,-.12+r2*.24,-.41,Math.PI/2);return p});
      U.arms=[];U.elbows=[];[-1,1].forEach(function(s){var a=grp(U.torso,s*1.25,1.05,0);bm(a,SPH(.35),dk,0,0,0);bm(a,new THREE.BoxGeometry(.45,.9,.5),arm,0,-.5,0);var el=grp(a,0,-1,0);U.arms.push(a);U.elbows.push(el);
        if(s>0){var gun=grp(el,0,-.2,0);for(var b2=0;b2<6;b2++){var ang=b2/6*Math.PI*2;bm(gun,new THREE.CylinderGeometry(.06,.06,1.3,8),dk,Math.cos(ang)*.15,-.6,Math.sin(ang)*.15)}bm(gun,new THREE.CylinderGeometry(.26,.26,.4,12),arm,0,-.05,0);U.gat=gun}
        else{bm(el,new THREE.BoxGeometry(.55,.8,.55),arm,0,-.4,0);[-1,1].forEach(function(f){bm(el,new THREE.BoxGeometry(.12,.5,.25),yel,f*.18,-.95,-.05)})}});
      g.userData.h=4.6}
    else if(type==='b_necro'){var robe=new THREE.MeshLambertMaterial({color:0x2a1838,map:tx.cloth,side:THREE.DoubleSide}),bone=new THREE.MeshLambertMaterial({color:0xe8e0c8}),gold=SM(0xd8a020,{metalness:.8,roughness:.3}),gl=new THREE.MeshBasicMaterial({color:0x7dff6a}),pur=new THREE.MeshBasicMaterial({color:0xb05cff,transparent:true,opacity:.8});
      U.float=grp(root,0,.5,0);var rb=bm(U.float,new THREE.ConeGeometry(.95,2.4,14,1,true),robe,0,1.2,0);U.robe=rb;for(var t2=0;t2<10;t2++){var ta=t2/10*Math.PI*2;bm(U.float,new THREE.ConeGeometry(.18,.5,4),robe,Math.cos(ta)*.85,.05,Math.sin(ta)*.85,Math.PI)}
      U.torso=grp(U.float,0,2.2,0);bm(U.torso,SPH(.45),robe,0,0,0).scale.set(1.2,1,.9);var hood=bm(U.torso,new THREE.SphereGeometry(.42,16,10,0,Math.PI*2,0,Math.PI*.6),robe,0,.62,.05);
      U.head=grp(U.torso,0,.55,0);var sk=bm(U.head,SPH(.3),bone,0,0,0);sk.userData.head=true;[-1,1].forEach(function(s){var ey=bm(U.head,SPH(.065),gl,s*.11,.02,-.26);ey.userData.head=true});bm(U.head,new THREE.BoxGeometry(.22,.08,.1),bone,0,-.2,-.18);
      for(var cs=0;cs<7;cs++){var ca=cs/7*Math.PI*2;bm(U.head,new THREE.ConeGeometry(.05,.22,4),gold,Math.cos(ca)*.25,.3,Math.sin(ca)*.25)}bm(U.head,new THREE.TorusGeometry(.27,.035,6,18),gold,0,.22,0,Math.PI/2);
      U.arms=[];[-1,1].forEach(function(s){var a=grp(U.torso,s*.55,.2,0);bm(a,CAP(.11,.7),robe,0,-.45,0);var hnd=grp(a,0,-.95,0);for(var f=0;f<4;f++)bm(hnd,new THREE.CylinderGeometry(.015,.012,.2,5),bone,(f-1.5)*.04,-.1,0);U.arms.push(a);
        if(s>0){var stf=grp(hnd,0,0,0);bm(stf,new THREE.CylinderGeometry(.04,.05,3,8),new THREE.MeshLambertMaterial({color:0x3a2a1a}),0,.3,0);var orb=bm(stf,SPH(.18),gl,0,1.9,0);var cage=bm(stf,new THREE.TorusGeometry(.22,.025,6,14),gold,0,1.9,0);U.orb=orb;U.cage=cage;U.staff=stf}});
      U.runes=grp(root,0,.15,0);var rr2=bm(U.runes,new THREE.RingGeometry(1.5,1.65,40),pur,0,0,0,-Math.PI/2);rr2.castShadow=false;for(var rn=0;rn<8;rn++){var ra=rn/8*Math.PI*2;bm(U.runes,new THREE.BoxGeometry(.12,.02,.3),pur,Math.cos(ra)*1.95,0,Math.sin(ra)*1.95,0,-ra,0)}
      U.shield=bm(root,new THREE.SphereGeometry(1.9,24,16),new THREE.MeshBasicMaterial({color:0xb05cff,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide}),0,2,0);U.shield.visible=false;U.shield.castShadow=false;U.shield.raycast=function(){};
      g.userData.h=4}
    else if(type==='b_hound'){var fur=new THREE.MeshLambertMaterial({color:0x2a1e1a,map:tx.skin}),dark=new THREE.MeshLambertMaterial({color:0x140e0c}),fire=new THREE.MeshBasicMaterial({color:0xff7a1a}),eye=new THREE.MeshBasicMaterial({color:0xffb020}),tooth=new THREE.MeshLambertMaterial({color:0xe8e0d0}),spk=new THREE.MeshLambertMaterial({color:0x5a4a40});
      U.body=grp(root,0,1.65,0);var bd=bm(U.body,SPH(1),fur,0,0,0);bd.scale.set(.95,.85,1.75);var ch=bm(U.body,SPH(.85),fur,0,.15,-1.05);ch.scale.set(1.15,1,1);for(var sp2=0;sp2<7;sp2++)bm(U.body,new THREE.ConeGeometry(.1,.45,5),spk,0,.85-Math.abs(sp2-2)*.04,-1.1+sp2*.38,-.2);
      U.legs=[];[[-.6,-1.1],[.6,-1.1],[-.55,1.1],[.55,1.1]].forEach(function(q,i){var l=grp(U.body,q[0],-.3,q[1]);bm(l,CAP(.22,.6),fur,0,-.45,0);var k=grp(l,0,-.9,0);bm(k,CAP(.16,.5),fur,0,-.35,0);bm(k,new THREE.BoxGeometry(.38,.18,.5),dark,0,-.72,-.1);for(var cw=0;cw<3;cw++)bm(k,new THREE.ConeGeometry(.04,.15,4),tooth,(cw-1)*.11,-.75,-.38,-Math.PI/2);U.legs.push({l:l,k:k,ph:i===0||i===3?0:Math.PI})});
      U.heads=[];[-1,0,1].forEach(function(s){var n=grp(U.body,s*.6,.4,-1.55);n.rotation.y=-s*.35;bm(n,CAP(.28,.5),fur,0,.1,-.15,-.9);var h=grp(n,0,.35,-.55);var sk2=bm(h,new THREE.BoxGeometry(.5,.42,.55),fur,0,0,0);sk2.userData.head=true;bm(h,new THREE.BoxGeometry(.34,.24,.5),fur,0,-.05,-.45);[-1,1].forEach(function(e2){var ey3=bm(h,SPH(.06),eye,e2*.15,.1,-.28);ey3.userData.head=true;bm(h,new THREE.ConeGeometry(.08,.3,4),fur,e2*.17,.32,.05)});
        var jw=grp(h,0,-.18,-.2);bm(jw,new THREE.BoxGeometry(.3,.1,.5),dark,0,0,-.25);for(var t3=0;t3<4;t3++){bm(h,new THREE.ConeGeometry(.03,.12,4),tooth,(t3-1.5)*.07,-.2,-.68,Math.PI);bm(jw,new THREE.ConeGeometry(.03,.1,4),tooth,(t3-1.5)*.07,.08,-.45)}var fl=bm(h,new THREE.ConeGeometry(.2,1.4,8,1,true),new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}),0,-.08,-1.35,-Math.PI/2);fl.visible=false;fl.castShadow=false;fl.raycast=function(){};U.heads.push({n:n,h:h,jw:jw,fl:fl})});
      U.tail=grp(U.body,0,.3,1.7);var tp=U.tail;U.tailS=[];for(var ts=0;ts<5;ts++){var sg=grp(tp,0,0,.35);bm(sg,CAP(.12-ts*.015,.25),fur,0,0,0,Math.PI/2);U.tailS.push(sg);tp=sg}var tfl=bm(tp,SPH(.2),fire,0,0,.2);U.tfl=tfl;
      g.userData.h=3.2}
    else{/* b_worm */var flesh=new THREE.MeshLambertMaterial({color:0x8a5a4a,map:tx.skin}),plate=SM(0x4a3a30,{roughness:.6}),tooth2=new THREE.MeshLambertMaterial({color:0xf0e8d8}),throat=new THREE.MeshBasicMaterial({color:0xff5a2a}),dirt=new THREE.MeshLambertMaterial({color:0x5a4a38,flatShading:true});
      U.segs=[];for(var si=0;si<11;si++){var r3=1.05-si*.05,sg2=grp(root,0,1,si*.9);var bb=bm(sg2,SPH(r3),flesh,0,0,0);bb.scale.set(1,1,.85);bm(sg2,new THREE.TorusGeometry(r3*.98,.09,6,18),plate,0,0,0);for(var sp3=0;sp3<3;sp3++)bm(sg2,new THREE.ConeGeometry(.08,.35,4),plate,0,r3*.95,(sp3-1)*.2,0,0,0);U.segs.push(sg2)}
      var hd3=U.segs[0];hd3.children[0].userData.head=true;U.mouth=grp(hd3,0,0,-.75);bm(U.mouth,new THREE.CircleGeometry(.75,20),throat,0,0,.05,0,Math.PI,0);for(var mt2=0;mt2<14;mt2++){var ma=mt2/14*Math.PI*2,tt3=bm(U.mouth,new THREE.ConeGeometry(.07,.38,4),tooth2,Math.cos(ma)*.62,Math.sin(ma)*.62,0);tt3.rotation.set(Math.PI/2,0,0);tt3.lookAt(0,0,.4)}
      for(var mi=0;mi<U.mouth.children.length;mi++)U.mouth.children[mi].userData.head=true;
      U.mound=grp(g,0,0,0);for(var md=0;md<9;md++){var dm2=bm(U.mound,new THREE.DodecahedronGeometry(.4+Math.random()*.35),dirt,(Math.random()-.5)*1.6,.1,(Math.random()-.5)*1.6);dm2.scale.y=.5}U.mound.visible=false;U.mound.traverse(function(o){o.raycast=function(){}});
      g.userData.h=4.4}
    g.traverse(function(o){if(o.isMesh&&o.material&&o.material.isMeshBasicMaterial)o.castShadow=false});
    return g}
  /* bébés araignées de la Reine */
  function spiderModel(seed){var g=new THREE.Group(),root=grp(g),c=SM(0x2a2228,{roughness:.5}),ey=new THREE.MeshBasicMaterial({color:0xff3a2a}),U={root:root,legs:[]};g.userData.spider=1;g.userData.B=U;
    var ab=bm(root,new THREE.SphereGeometry(.32,12,10),c,0,.42,.3);ab.scale.set(1,.8,1.2);var th=bm(root,new THREE.SphereGeometry(.22,12,10),c,0,.36,-.12);th.userData.head=true;[-1,1].forEach(function(s){bm(root,new THREE.SphereGeometry(.04,6,5),ey,s*.07,.42,-.3).userData.head=true});bm(root,new THREE.BoxGeometry(.12,.2,.02),new THREE.MeshBasicMaterial({color:0xe2361b}),0,.62,.42,-.6);
    for(var i=0;i<8;i++){var side=i<4?-1:1,k=i%4,hip=grp(root,side*.15,.36,-.2+k*.13),up=grp(hip,0,0,0);hip.rotation.y=side*(-.5+k*.35)*-1;up.rotation.z=side*.7;bm(up,new THREE.CylinderGeometry(.025,.03,.4,5),c,side*.2,0,0,0,0,Math.PI/2);var kn=grp(up,side*.4,0,0);kn.rotation.z=-side*2;bm(kn,new THREE.CylinderGeometry(.015,.025,.5,5),c,side*.25,0,0,0,0,Math.PI/2);U.legs.push({hip:hip,up:up,kn:kn,side:side,ph:(k%2?0:Math.PI)+(side>0?Math.PI:0)})}
    g.scale.setScalar(1.25);return g}
  function legGait(U,t,amp,lift){U.legs.forEach(function(L){var s=Math.sin(t+L.ph),c=Math.cos(t+L.ph);L.hip.rotation.x=s*amp;L.up.rotation.z=L.side*(.9-Math.max(0,c)*lift)})}
  function spiderAnim(e,dt,mv){var U=e.m.userData.B;e.anim=(e.anim||Math.random()*6)+dt*(mv?16:2);legGait(U,e.anim,.35,.5);U.root.position.y=mv?Math.abs(Math.sin(e.anim*2))*.04:0;if(e.rise<1){if(!e._rfx){e._rfx=1;riseFx(e.x,e.z,1.3)}e.rise=Math.min(1,e.rise+dt*1.1);e.m.position.y=-.6*(1-e.rise)}}
  /* animations des boss */
  function bossAnim(e,dt,mv){var U=e.m.userData.B,ty=e.type,now=performance.now()/1000;if(!U)return;
    var ty0=e.m.rotation.y;if(e.ryaw==null)e.ryaw=ty0;var dy=ty0-e.ryaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));e.ryaw+=dy*Math.min(1,dt*(e.act==='spin'?30:4));e.m.rotation.y=e.ryaw;
    e.actT=(e.actT||0)+dt;var act=e.act,t=e.actT,u=act?Math.min(1,t/(ACTD[act]||1)):0;if(act&&act!=='under'&&t>(ACTD[act]||1)+.15&&!(coop&&!auth)){}
    var rage=(e.hpF!=null?e.hpF:e.hp/(e.max||1))<.5;
    e.anim=(e.anim||0)+dt*(mv?1:0)*(BSTEP[ty]||5);var s=Math.sin(e.anim),c=Math.cos(e.anim);
    if(ty==='b_butcher'){U.legs[0].rotation.x=mv?s*.45:0;U.legs[1].rotation.x=mv?-s*.45:0;U.knees[0].rotation.x=mv?-Math.max(0,c)*.6:0;U.knees[1].rotation.x=mv?-Math.max(0,-c)*.6:0;U.root.position.y=mv?Math.abs(c)*.08:0;U.root.rotation.z=mv?s*.06:0;U.belly.scale.y=.95+Math.abs(c)*.04*(mv?1:.3);
      U.arms[0].rotation.set(mv?-.3-s*.3:-.2,0,-.25);U.arms[1].rotation.set(mv?-.3+s*.3:-.4,0,.25);U.elbows[0].rotation.x=-.5;U.elbows[1].rotation.x=-.7;U.torso.rotation.set(.12,0,0);U.head.rotation.set(0,Math.sin(now*.7)*.2,0);
      if(act==='chop'){var w=u<.5?u/.5:1,f=u<.5?0:Math.min(1,(u-.5)/.15);U.arms[1].rotation.x=-3.0*w+f*2.8;U.arms[1].rotation.z=.1;U.elbows[1].rotation.x=-.2;U.torso.rotation.x=-.15*w+f*.45}
      else if(act==='hook'){var w2=u<.45?u/.45:1,f2=u<.45?0:Math.min(1,(u-.45)/.15);U.arms[0].rotation.x=-2.6*w2+f2*1.6;U.arms[0].rotation.z=-.5;U.torso.rotation.y=-.5*w2+f2*.9}
      else if(act==='spin'){U.torso.rotation.y=t*14;U.arms[0].rotation.set(0,0,-1.5);U.arms[1].rotation.set(0,0,1.5);U.elbows[0].rotation.x=U.elbows[1].rotation.x=0}
      if(rage)U.head.children[1].material.color.setHex(Math.sin(now*12)>0?0xff3010:0xffd040)}
    else if(ty==='b_spider'){legGait(U,e.anim,.32,.55);U.body.position.y=1.5+(mv?Math.abs(Math.sin(e.anim*2))*.06:Math.sin(now*2)*.03);U.abd.scale.set(1,.85,1.25);U.body.rotation.x=0;U.fangs[0].rotation.x=U.fangs[1].rotation.x=Math.sin(now*3)*.15;
      if(act==='web'){U.body.rotation.x=-.25*Math.sin(u*Math.PI);U.abd.scale.set(1+.15*Math.sin(u*Math.PI),.85,1.25)}
      else if(act==='brood'){var pu=1+Math.sin(t*14)*.08;U.abd.scale.set(pu,.85*pu,1.25*pu)}
      else if(act==='pounce'){if(u<.3){U.body.position.y-=.5*(u/.3)}else{U.legs.forEach(function(L){L.up.rotation.z=L.side*.3})}}
      else if(act==='bite'){var bk=Math.sin(u*Math.PI);U.body.rotation.x=.25*bk;U.fangs[0].rotation.x=U.fangs[1].rotation.x=.8*bk;U.legs[0].hip.rotation.x=U.legs[4].hip.rotation.x=-1*bk}}
    else if(ty==='b_mech'){U.legs[0].rotation.x=mv?s*.35:0;U.legs[1].rotation.x=mv?-s*.35:0;U.knees[0].rotation.x=mv?Math.max(0,-c)*.5:0;U.knees[1].rotation.x=mv?Math.max(0,c)*.5:0;U.root.position.y=mv?-Math.abs(s)*.12:0;U.torso.rotation.set(0,mv?s*.06:0,0);
      if(mv&&Math.abs(s)<.08&&!(e.stepD>0)){e.stepD=.3;if(P){var dp=Math.hypot(P.x-e.x,P.z-e.z);if(dp<25)shakeT=Math.max(shakeT,.08*(1-dp/25))}}if(e.stepD>0)e.stepD-=dt;
      U.arms[0].rotation.x=-.2;U.arms[1].rotation.x=-.3;U.core.material.color.setHex(rage?(Math.sin(now*10)>0?0xff3010:0xff9a20):0x3fe0ff);U.core.scale.setScalar(1+Math.sin(now*6)*.08);
      if(act==='rockets'){U.pods.forEach(function(p2,i){p2.rotation.x=-.6*Math.min(1,u*3)});}else U.pods.forEach(function(p2){p2.rotation.x*=.9});
      if(act==='mg'){U.arms[1].rotation.x=-1.5;U.gat.rotation.y+=dt*30}
      if(act==='stomp'){var up=u<.5?u/.5:1,dn=u<.5?0:Math.min(1,(u-.5)/.1);U.legs[0].rotation.x=-1.1*up+dn*1.1;U.knees[0].rotation.x=.9*up-dn*.9;U.root.position.y=.2*up}
      if(act==='bite'){U.arms[0].rotation.x=-1.8*Math.sin(u*Math.PI);U.torso.rotation.y=.4*Math.sin(u*Math.PI)}}
    else if(ty==='b_necro'){U.float.position.y=.5+Math.sin(now*1.6)*.2;U.runes.rotation.y+=dt*.8;U.robe.rotation.y=Math.sin(now*.9)*.1;U.orb.scale.setScalar(1+Math.sin(now*5)*.12);U.cage.rotation.x+=dt*2;U.cage.rotation.y+=dt*1.3;U.arms[0].rotation.set(-.3,0,-.2);U.arms[1].rotation.set(-.5,0,.15);U.torso.rotation.x=mv?.15:0;U.head.rotation.set(0,Math.sin(now*.6)*.3,0);
      U.shield.visible=e.shield>0;if(U.shield.visible){U.shield.material.opacity=.14+Math.sin(now*4)*.05;U.shield.rotation.y+=dt}
      if(act==='cast'){U.arms[1].rotation.x=-2.4*Math.sin(Math.min(1,u*1.6)*Math.PI/2);U.orb.scale.setScalar(1.6)}
      else if(act==='raise'){var ra2=Math.sin(Math.min(1,u*1.5)*Math.PI/2);U.arms[0].rotation.set(-2.6*ra2,0,-.5);U.arms[1].rotation.set(-2.6*ra2,0,.5);U.head.rotation.x=-.4*ra2}
      e.m.visible=!(act==='tele'&&Math.floor(t*20)%2===0)}
    else if(ty==='b_hound'){U.legs.forEach(function(L){var s2=Math.sin(e.anim+L.ph);L.l.rotation.x=mv?s2*.6:0;L.k.rotation.x=mv?-Math.max(0,Math.cos(e.anim+L.ph))*.8:0});U.body.position.y=1.65+(mv?Math.abs(Math.sin(e.anim))*.12:Math.sin(now*2.5)*.03);U.body.rotation.x=0;
      U.heads.forEach(function(H,i){H.h.rotation.set(Math.sin(now*2+i)*.15,Math.sin(now*1.3+i*2)*.2,0);H.jw.rotation.x=.15+Math.abs(Math.sin(now*4+i))*.2;H.fl.visible=false});
      U.tailS.forEach(function(sg,i){sg.rotation.y=Math.sin(now*3-i*.6)*.25;sg.rotation.x=-.15});U.tfl.scale.setScalar(1+Math.random()*.4);
      if(act==='fire'){U.heads.forEach(function(H){H.h.rotation.x=.25;H.jw.rotation.x=.7;H.fl.visible=u>.15&&u<.95;H.fl.scale.set(1+Math.random()*.2,1+Math.random()*.3,1)})}
      else if(act==='pounce'){if(u<.3)U.body.position.y-=.4*(u/.3);else{U.legs.forEach(function(L){L.l.rotation.x=L.ph?.8:-.8})}}
      else if(act==='bite'){var bk2=Math.sin(u*Math.PI);U.heads.forEach(function(H){H.n.position.z=-1.55-bk2*.5;H.jw.rotation.x=bk2*.9})}
      else if(act==='howl'){U.heads.forEach(function(H){H.h.rotation.x=-.7*Math.sin(u*Math.PI);H.jw.rotation.x=.6})}
      if(act!=='bite')U.heads.forEach(function(H){H.n.position.z+=(-1.55-H.n.position.z)*Math.min(1,dt*10)})}
    else if(ty==='b_worm'){var under=act==='under',em=act==='emerge'?u:act==='dive'?1-u:1;U.mound.visible=under||(act==='emerge'&&u<.4)||(act==='dive'&&u>.6);U.mound.rotation.y+=dt*2;U.mound.position.y=Math.sin(now*12)*.04;if(under&&Math.random()<dt*6)puff(e.x,.2,e.z,0x5a4a38,2,2,.8);
      U.segs.forEach(function(sg,i){sg.visible=!under;var k=i/(U.segs.length-1),arc=Math.sin((1-k)*Math.PI*.55),wig=Math.sin(now*3-i*.7)*.35*(mv?1:.4);sg.position.set(wig*k,(-1.2+(3.2*arc+.6))*em-(1-em)*2.5*(1-k)-(1-em)*1.2,i*.85-1.5);sg.rotation.set(-.5*(1-k)*em,0,0)});
      U.segs[0].rotation.x=act==='spit'?-.9:act==='bite'?.5:-.6;U.mouth.scale.setScalar(act==='spit'||act==='bite'?1.25:1+Math.sin(now*4)*.05)}
  }
  var BSTEP={b_butcher:4.5,b_spider:9,b_mech:3.6,b_necro:0,b_hound:9,b_worm:2};
  /* boss : décision des attaques (chez le chef ou en solo) */
  function bAct(e,k){setAct(e,k,ACTD[k]||1);e.actDone=0}
  function playersNear(x,z,r){var l=[];if(P&&!dead&&!P.down&&Math.hypot(P.x-x,P.z-z)<r)l.push({me:1,x:P.x,z:P.z});if(coop)Object.keys(remotes).forEach(function(k){var q=remotes[k];if(q.al===1&&q.x!=null&&Math.hypot(q.x-x,q.z-z)<r)l.push({id:k,x:q.x,z:q.z})});return l}
  function bossSpot(nearX,nearZ,minD,maxD){for(var i=0;i<60;i++){var c=PP.pick(OPEN);if(!c)break;var p=cellC(c),d=Math.hypot(p.x-nearX,p.z-nearZ);if(d>=minD&&d<=maxD&&freeAt(p.x,p.z,1.2))return p}return null}
  function stepBoss(e,dt){var T=zTarget(e),TX=T.x,TZ=T.z,d=Math.hypot(TX-e.x,TZ-e.z),a=pathDir(e,TX,TZ),see=los(e.x,e.z,TX,TZ),ty=e.type,rage=e.hp/(e.max||1)<.5,mv=true,spm=1,fx=function(o){o.x=+e.x.toFixed(2);o.z=+e.z.toFixed(2);zfx('boss',o)};
    if(rage&&!e.raged){e.raged=1;addFeed(ZT[ty].n+' est enragé !');A.roar(e);center('ENRAGÉ !');setTimeout(function(){if(UI.centerFr==='ENRAGÉ !')center('')},1200)}
    e.actT=(e.actT||0)+dt;var act=e.act,at=e.actT;if(act&&act!=='under'&&at>(ACTD[act]||1)){e.act=0;act=0}
    ['c1','c2','c3','c4'].forEach(function(k){e[k]=(e[k]==null?2+Math.random()*2:e[k])-dt});
    var tg=tgId(T),dmg=e.dmg;
    function once(at0){if(e.actDone||at<at0)return false;e.actDone=1;return true}
    if(ty==='b_butcher'){if(act==='chop'){mv=false;if(once(.5)&&!T.none&&d<e.r+2.4)zMelee(e,T,dmg,'le hachoir du Boucher')}
      else if(act==='hook'){mv=false;if(once(.4)&&!T.none&&see)fx({k:'hook',tg:tg,d:Math.round(15*D().dmg)})}
      else if(act==='spin'){spm=1.9;a=Math.atan2(TX-e.x,TZ-e.z);e.spinAcc=(e.spinAcc||0)+dt;if(e.spinAcc>.4){e.spinAcc=0;playersNear(e.x,e.z,3.6).forEach(function(q){zMelee(e,q,Math.round(dmg*.5),'la toupie du Boucher')})}}
      else if(d<e.r+2&&e.c1<=0&&!T.none){bAct(e,'chop');e.c1=1.4}
      else if(rage&&e.c3<=0&&d<14){bAct(e,'spin');e.c3=9}
      else if(e.c2<=0&&d>6&&d<20&&see&&!T.none){bAct(e,'hook');e.c2=rage?5:7}}
    else if(ty==='b_spider'){if(act==='web'){mv=false;if(once(.35)&&!T.none)fx({k:'lob',tx:+TX.toFixed(2),tz:+TZ.toFixed(2),tt:+Math.max(.6,Math.min(1.3,d/14)).toFixed(2),d:Math.round(8*D().dmg),area:2,col:0xf4f0e8,haz:{r:2.6,t:7,dps:0,c:'web',slow:1},by:'la toile de la Reine',y:2})}
      else if(act==='brood'){mv=false;if(once(.6)){for(var i=0;i<(rage?4:3);i++){var aa=Math.random()*6.28,px=e.x+Math.cos(aa)*2.4,pz=e.z+Math.sin(aa)*2.4;if(!freeAt(px,pz,.5)){px=e.x;pz=e.z}addZombie('spiderling',zHpMul(),{x:px,z:pz})}fx({k:'brood'})}}
      else if(act==='pounce'){bossLeap(e,dt,at,T,2.2,{r:3.6,d:Math.round(26*D().dmg),kb:9,by:'la Reine Araignée'});mv=false}
      else if(act==='bite'){mv=false;if(once(.35)&&!T.none&&d<e.r+2.6)zMelee(e,T,dmg,'la morsure de la Reine')}
      else if(d<e.r+1.8&&e.c1<=0&&!T.none){bAct(e,'bite');e.c1=1.2}
      else if(e.c4<=0){bAct(e,'brood');e.c4=rage?7:12}
      else if(e.c3<=0&&d>6&&d<14&&see&&!T.none){bossLeapStart(e,TX,TZ,d);bAct(e,'pounce');e.c3=7}
      else if(e.c2<=0&&d<22&&see&&!T.none){bAct(e,'web');e.c2=rage?3.5:5}
      if(d<5&&act!=='bite')a+=Math.PI*.5}
    else if(ty==='b_mech'){if(act==='rockets'){mv=false;if(once(.5)&&!T.none){for(var r=0;r<(rage?8:6);r++){var ox=(Math.random()-.5)*7,oz=(Math.random()-.5)*7;fx({k:'lob',y:4.2,tx:+(TX+ox).toFixed(2),tz:+(TZ+oz).toFixed(2),tt:+(1.4+r*.12).toFixed(2),d:Math.round(26*D().dmg),area:2.6,col:0xff8a30,warn:1,sz:.2,trail:0xbbbbbb,by:'une roquette du Colosse'})}}}
      else if(act==='mg'){mv=false;a=Math.atan2(TX-e.x,TZ-e.z);if(once(.3)&&!T.none)fx({k:'burst',tg:tg,n:10,d:Math.round(6*D().dmg),y:3})}
      else if(act==='stomp'){mv=false;if(once(.55))fx({k:'slam',r:5.8,d:Math.round(30*D().dmg),kb:11})}
      else if(act==='bite'){mv=false;if(once(.4)&&!T.none&&d<e.r+2.5)zMelee(e,T,dmg,'le poing du Colosse')}
      else if(d<4.2&&e.c1<=0){bAct(e,'stomp');e.c1=3.5}
      else if(d<e.r+2&&e.c4<=0&&!T.none){bAct(e,'bite');e.c4=1.6}
      else if(e.c2<=0&&d>7&&d<40&&!T.none){bAct(e,'rockets');e.c2=rage?6:9}
      else if(e.c3<=0&&d<28&&see&&!T.none){bAct(e,'mg');e.c3=rage?4:6}}
    else if(ty==='b_necro'){var mins=ents.filter(function(z){return z.alive&&z.summon===e.id}).length;e.shield=mins>0?1:0;
      if(act==='cast'){mv=false;if(once(.45)&&!T.none)for(var o2=0;o2<(rage?5:3);o2++)fx({k:'orb',tg:tg,d:Math.round(14*D().dmg),a:o2})}
      else if(act==='raise'){mv=false;if(once(.7)){var spots=[];for(var n2=0;n2<(rage?6:4);n2++){var aa2=n2/(rage?6:4)*6.28,px2=e.x+Math.cos(aa2)*3,pz2=e.z+Math.sin(aa2)*3;if(freeAt(px2,pz2,.55)){var mz=addZombie(PP.pick(['walker','walker','runner','toxic']),zHpMul()*.8,{x:px2,z:pz2});mz.summon=e.id;spots.push([+px2.toFixed(1),+pz2.toFixed(1)])}}fx({k:'raise',s:spots})}}
      else if(act==='tele'){mv=false;if(once(.3)){var sp=bossSpot(TX,TZ,10,20);if(sp){fx({k:'tele',x1:+sp.x.toFixed(2),z1:+sp.z.toFixed(2)});e.x=sp.x;e.z=sp.z}}}
      else if(d<5&&e.c1<=0){bAct(e,'tele');e.c1=6}
      else if(e.c3<=0&&mins<2){bAct(e,'raise');e.c3=rage?10:14}
      else if(e.c2<=0&&d<30&&see&&!T.none){bAct(e,'cast');e.c2=rage?3:4.5}
      if(d<9)a+=Math.PI;else if(d<14)mv=false}
    else if(ty==='b_hound'){if(act==='fire'){mv=false;a=Math.atan2(TX-e.x,TZ-e.z);if(once(.25))fx({k:'cone',yaw:+a.toFixed(3),len:9,ang:.42,t:1.25,dps:Math.round(26*D().dmg)})}
      else if(act==='pounce'){bossLeap(e,dt,at,T,2.4,{r:3.4,d:Math.round(24*D().dmg),kb:10,by:'Cerbère'});mv=false}
      else if(act==='bite'){mv=false;if(once(.3)&&!T.none&&d<e.r+2.6)zMelee(e,T,dmg,'les crocs de Cerbère')}
      else if(act==='howl'){mv=false;if(once(.5)){fx({k:'howl'});ents.forEach(function(z){if(z.kind==='z'&&z.alive&&!z.boss&&Math.hypot(z.x-e.x,z.z-e.z)<14)z.rage=6})}}
      else if(d<e.r+1.8&&e.c1<=0&&!T.none){bAct(e,'bite');e.c1=1}
      else if(e.c2<=0&&d<9&&see&&!T.none){bAct(e,'fire');e.c2=rage?4:6}
      else if(e.c3<=0&&d>5&&d<13&&see&&!T.none){bossLeapStart(e,TX,TZ,d);bAct(e,'pounce');e.c3=5}
      else if(e.c4<=0&&rage){bAct(e,'howl');e.c4=12}
      if(rage&&mv){e.trailT=(e.trailT||0)-dt;if(e.trailT<=0){e.trailT=.6;zfx('haz',{x:+e.x.toFixed(2),z:+e.z.toFixed(2),r:1.4,t:4,dps:12*D().dmg,c:'fire'})}}}
    else if(ty==='b_worm'){e.phT=(e.phT==null?8:e.phT)-dt;
      if(act==='under'){spm=2.2;e.untarget=1;if(e.phT<=0||(d<2.5&&!T.none)){if(!e.erupt&&!T.none){e.erupt={x:TX,z:TZ,t:1.1};fx({k:'warn',x1:+TX.toFixed(2),z1:+TZ.toFixed(2),r:4,t:1.1})}}
        if(e.erupt){mv=false;e.erupt.t-=dt;if(e.erupt.t<=0){var ex=e.erupt.x,ez=e.erupt.z;if(freeAt(ex,ez,e.r)){e.x=ex;e.z=ez}e.erupt=null;fx({k:'slam',r:4.2,d:Math.round(36*D().dmg),kb:12,col:0x8a6a48});e.untarget=0;bAct(e,'emerge');e.phT=rage?6:8}}}
      else if(act==='emerge'||act==='dive'){mv=false;if(act==='dive'&&at>=ACTD.dive-.05){setAct(e,'under',99);e.phT=rage?3.5:5}}
      else if(act==='spit'){mv=false;if(once(.3)&&!T.none)for(var w=0;w<(rage?3:1);w++)fx({k:'lob',y:3.4,tx:+(TX+(w?(Math.random()-.5)*5:0)).toFixed(2),tz:+(TZ+(w?(Math.random()-.5)*5:0)).toFixed(2),tt:+Math.max(.6,Math.min(1.4,d/13)).toFixed(2),d:Math.round(18*D().dmg),area:2,col:0x9cff4a,haz:{r:2,t:6,dps:10*D().dmg,c:'acid'},by:'l\'acide du Ver',trail:0x7cff3a})}
      else if(act==='bite'){mv=false;if(once(.3)&&!T.none&&d<e.r+2.8)zMelee(e,T,dmg,'la gueule du Ver')}
      else if(e.phT<=0){bAct(e,'dive')}
      else if(d<e.r+2&&e.c1<=0&&!T.none){bAct(e,'bite');e.c1=1.3}
      else if(e.c2<=0&&d<26&&see&&!T.none){bAct(e,'spit');e.c2=rage?2:2.8}
      if(act!=='under'){e.untarget=0;spm=.55}}
    var spd=e.sp*spm*(e.slowT>0?.6:1);if(e.slowT>0)e.slowT-=dt;
    if(mv&&d>e.r+1.2){var bx=e.x,bz=e.z;moveEnt(e,Math.sin(a)*spd*dt,Math.cos(a)*spd*dt,e.r);e.mvF=Math.hypot(e.x-bx,e.z-bz)>spd*dt*.2;
      e.stT=(e.stT||0)+dt;if(e.stT>3){if(e.sx0!==undefined&&Math.hypot(e.x-e.sx0,e.z-e.sz0)<1&&d>5)unstick(e);e.sx0=e.x;e.sz0=e.z;e.stT=0}}else e.mvF=false;
    if(act!=='spin'&&act!=='mg'&&act!=='fire')e.yaw=angLerp(e.yaw||0,Math.atan2(TX-e.x,TZ-e.z),Math.min(1,dt*(act?2:5)));else if(act!=='spin')e.yaw=a;
    e.m.position.set(e.x,e.y||0,e.z);e.m.rotation.y=e.yaw+Math.PI;bossAnim(e,dt,e.mvF);
    var hot=e.hit>0?0x661111:0;if(e.hot!==hot){e.hot=hot;hitFlash(e.m,hot)}}
  function bossLeapStart(e,TX,TZ,d){var la=Math.atan2(TX-e.x,TZ-e.z),ll=Math.max(0,d-1.5);e.leap={t:0,dur:.6,x0:e.x,z0:e.z,x1:e.x+Math.sin(la)*ll,z1:e.z+Math.cos(la)*ll}}
  function bossLeap(e,dt,at,T,h,sl){var L=e.leap;if(!L)return;if(at<.28)return;var u=Math.min(1,(at-.28)/L.dur);moveEnt(e,L.x0+(L.x1-L.x0)*u-e.x,L.z0+(L.z1-L.z0)*u-e.z,e.r);e.y=Math.sin(u*Math.PI)*Math.min(h,Math.max(0,WH-(e.m.userData.h||3)-.3));if(u>=1){e.y=0;e.leap=null;sl.x=+e.x.toFixed(2);sl.z=+e.z.toFixed(2);zfx('slam',sl)}}
  /* effets des boss vus par tout le salon */
  function bossFx(o){var me=myId(),dme=P?Math.hypot(P.x-o.x,P.z-o.z):99,k=o.k;
    if(k==='hook'){var tp=o.tg===me&&P?P:remotes[o.tg];if(!tp)return;var a=new THREE.Vector3(o.x,2.6,o.z),b=new THREE.Vector3(tp.x,1.3,tp.z),l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:0x9a9ea6}));scene.add(l);tracers.push({m:l,t:.5});A.swipe({x:o.x,z:o.z});
      if(o.tg===me&&P&&!dead&&!P.down){hurtMe(o.d,'le crochet du Boucher',o.x,o.z);var ka=Math.atan2(o.x-P.x,o.z-P.z),pl=Math.min(18,Math.hypot(o.x-P.x,o.z-P.z)*1.6);P.vx=(P.vx||0)+Math.sin(ka)*pl;P.vz=(P.vz||0)+Math.cos(ka)*pl;P.slowT=Math.max(P.slowT||0,1)}return}
    if(k==='lob'){fxLob(o);return}
    if(k==='slam'){fxRun('slam',{x:o.x,z:o.z,r:o.r,d:o.d,kb:o.kb,col:o.col,by:o.by||'un boss'});return}
    if(k==='brood'){puff(o.x,1.2,o.z,0x3a3040,16,4,1.2);A.fuse({x:o.x,z:o.z});return}
    if(k==='burst'){var tp2=o.tg===me&&P?P:remotes[o.tg];if(!tp2)return;var n=o.n||8;for(var i=0;i<n;i++)(function(i){setTimeout(function(){if(!scene||!running)return;var q=o.tg===me&&P?P:remotes[o.tg];if(!q)return;var a2=new THREE.Vector3(o.x,o.y||3,o.z),b2=new THREE.Vector3(q.x+(Math.random()-.5)*1.4,1+Math.random(),q.z+(Math.random()-.5)*1.4);tracer(a2,b2);if(Math.hypot(P.x-o.x,P.z-o.z)<45)sfx.play('shoot');if(o.tg===me&&P&&!dead&&los(o.x,o.z,P.x,P.z)&&Math.random()<.6)hurtMe(o.d,'la mitrailleuse du Colosse',o.x,o.z)},i*110)})(i);return}
    if(k==='orb'){var om=new THREE.Mesh(new THREE.SphereGeometry(.26,12,10),new THREE.MeshBasicMaterial({color:0x7dff6a}));var gl2=new THREE.Sprite(new THREE.SpriteMaterial({map:pwGlow(),color:0x7dff6a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));gl2.scale.set(1.4,1.4,1);om.add(gl2);scene.add(om);var ang=(o.a||0)*1.2-1.2;ZP.push({k:'orb',x:o.x+Math.cos(ang)*.8,y:3,z:o.z+Math.sin(ang)*.8,vx:Math.cos(ang)*3,vy:-.35,vz:Math.sin(ang)*3,t:6,d:o.d,by:'un crâne du Nécromancien',m:om,home:2.2,tgt:o.tg,hr:1,slow:1.2,trail:0x7dff6a});A.zap(dme);return}
    if(k==='raise'){(o.s||[]).forEach(function(p){puff(p[0],.3,p[1],0x7dff6a,10,2.5,1);ring(p[0],p[1],0xb05cff,.3,1.8,.8)});ring(o.x,o.z,0xb05cff,.5,5,1);A.roar({x:o.x,z:o.z});return}
    if(k==='tele'){puff(o.x,1.5,o.z,0xb05cff,18,3,1.4);puff(o.x1,1.5,o.z1,0xb05cff,18,3,1.4);ring(o.x1,o.z1,0xb05cff,.3,3,.6);return}
    if(k==='cone'){var cm=new THREE.Group();scene.add(cm);ZP.push({k:'cone',x:o.x,z:o.z,y:0,vx:0,vy:0,vz:0,t:o.t,d0:o.t,yaw:o.yaw,len:o.len,ang:o.ang,dps:o.dps,m:cm,acc:0});return}
    if(k==='howl'){ring(o.x,o.z,0xff7a1a,.5,14,1.1,1.6);A.roar({x:o.x,z:o.z});if(dme<14)shakeT=Math.max(shakeT,.3);return}
    if(k==='warn'){var wd=warnDisc(o.x1,o.z1,o.r,0x8a6a48);ZP.push({k:'timer',x:o.x1,y:0,z:o.z1,vx:0,vy:0,vz:0,t:o.t,m:wd});A.boom(60);return}
  }
  function fxLob(o){var mesh=null;if(o.col===0xff8a30){mesh=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,.6,8),new THREE.MeshLambertMaterial({color:0xd8d0c0,emissive:0x552200}))}
    lob({k:'lob',x:o.x,y:o.y||2.5,z:o.z,tx:o.tx,tz:o.tz,tt:o.tt,d:o.d,by:o.by,area:o.area,haz:o.haz,warn:o.warn,wcol:o.col===0xff8a30?0xe2361b:o.col,sz:o.sz||.28,trail:o.trail,spin:mesh?0:4},o.col,mesh)}
  /* matériau rouge quand on touche, sans perdre les couleurs lumineuses */
  function hitFlash(m,hot){m.traverse(function(o){var mt=o.material;if(o.isMesh&&mt&&mt.emissive){if(mt.userData.em0==null)mt.userData.em0=mt.emissive.getHex();mt.emissive.setHex(hot||mt.userData.em0)}})}
  function bossDeath(e){var nm=ZT[e.type].n.toUpperCase();center(nm+' EST VAINCU');setTimeout(function(){if(UI.centerFr===nm+' EST VAINCU')center('')},3000);PP.toast(ZT[e.type].n+' vaincu !','ok');A.roar(e);shakeT=.6;for(var i=0;i<4;i++)addItem('coin',e.x+(Math.random()-.5)*3,e.z+(Math.random()-.5)*3);addItem(PP.pick(PWK),e.x,e.z+1.2);try{PP.stat('fps','boss')}catch(er){}}
  function bossDie(e,dt,tt){var sc=Math.max(0,1-tt/2.6);e.m.position.y=-(1-sc)*1.5;e.m.rotation.z=(1-sc)*.6;if(Math.random()<dt*20)puff(e.x+(Math.random()-.5)*3,1+Math.random()*2,e.z+(Math.random()-.5)*3,Math.random()<.5?0x6a0a0a:0x3a3030,3,4,1.2);if(tt>2.6)e.m.visible=false}
  /* ---------- v104 : personnalité, pouvoirs et effets des zombies ----------
     Chaque zombie a sa démarche (vitesse, foulée, bras, tête penchée, zigzag, sprints) tirée de son numéro.
     Les attaques spéciales (flaques, éclairs, cris, coups au sol, rochers, sauts…) passent par zfx : le chef décide,
     tout le salon voit le même effet, et chaque joueur se retire lui-même ses dégâts quand l'effet le touche. */
  var ZFAST={runner:1.9,tank:.65,brute:.65,crawler:1.2,exploder:1.5,toxic:.9,shocker:1.1,siren:1,stone:.6,shadow:1.45,leaper:1.4,giant:.55},
    ZLEAN={runner:.45,tank:.22,brute:.22,exploder:.3,stone:.2,giant:.3,leaper:.55,shadow:.32,siren:.05};
  function zPers(e){var R=e.id!=null?rng(((e.id+3)*104729+7)>>>0):Math.random;
    e.pers={gait:.82+R()*.4,stride:.8+R()*.4,arm:Math.floor(R()*5),tilt:(R()-.5)*.5,lean:(R()-.5)*.18,weave:R()<.4?.25+R()*.45:0,wf:.6+R()*1.2,burst:R()<.3,jaw:4+R()*6,shuffle:R()<.25};
    e.limp=R()*.45;e.side=R()<.5?-1:1;e.armUp=e.pers.arm===1}
  function myId(){return (net.me&&net.me.id)||'me'}
  function setAct(e,k,dur){e.act=k;e.actT=0;e.actD=dur||1}
  /* pose par-dessus la marche pendant une attaque spéciale */
  function zActAnim(e,dt,p){var now=performance.now()/1000,ud=e.m.userData;
    if(ud.fade){var dc=cam?Math.hypot(e.x-cam.position.x,e.z-cam.position.z):0,op=e.alive?Math.max(.18,Math.min(1,1.6-dc/9)):1;if(e.act==='blink')op=Math.min(op,Math.abs(Math.cos(e.actT*6)));ud.fade.forEach(function(m){m.opacity=m===ud.wisp?op*.45:op;m.depthWrite=op>.95})}
    if(ud.pulse)ud.pulse.emissiveIntensity=.6+Math.sin(now*5+(e.x||0))*.4;
    if(ud.spark)ud.spark.color.setHex(Math.random()<.25?0xffffff:0xfff27a);
    if(!e.act||!p||!p.arms)return;e.actT=(e.actT||0)+dt;var t=e.actT,u=Math.min(1,t/(e.actD||1));if(t>(e.actD||1)+.1){e.act=0;if(ud.rock)ud.rock.visible=false;return}
    var A0=p.arms[0],A1=p.arms[1];
    if(e.act==='scream'){var k=Math.sin(Math.min(1,u*1.4)*Math.PI);p.head.rotation.x=-.7*k;if(p.jaw)p.jaw.rotation.x=.9*k;A0.rotation.z=-1.3*k;A1.rotation.z=1.3*k;A0.rotation.x=-.4*k;A1.rotation.x=-.4*k;p.root.rotation.x=-.15*k}
    else if(e.act==='zap'){var sh=Math.sin(t*60)*.08;A0.rotation.x=-1.9+sh;A1.rotation.x=-1.9-sh;A0.rotation.z=.25;A1.rotation.z=-.25;if(p.elbows){p.elbows[0].rotation.x=-.1;p.elbows[1].rotation.x=-.1}p.head.rotation.x=.15}
    else if(e.act==='slam'){var up=u<.55?u/.55:1,dn=u<.55?0:Math.min(1,(u-.55)/.12);A0.rotation.x=-3*up+dn*2.6;A1.rotation.x=-3*up+dn*2.6;p.root.rotation.x=-.25*up+dn*.7;if(p.knees){p.knees[0].rotation.x=-.3-dn*.5;p.knees[1].rotation.x=-.3-dn*.5}}
    else if(e.act==='throw'){if(ud.rock)ud.rock.visible=u<.62;var w=u<.62?u/.62:1,f=u<.62?0:Math.min(1,(u-.62)/.12);A1.rotation.x=-2.9*w+f*3.4;A1.rotation.z=.3;p.torso.rotation.y=.6*w-f*1.1;A0.rotation.x=-1.2+f*.4;p.root.rotation.x=-.1*w+f*.35}
    else if(e.act==='leap'){if(u<.33){var c2=u/.33;p.root.position.y-=.35*c2;A0.rotation.x=.6*c2;A1.rotation.x=.6*c2}else{A0.rotation.x=-2.4;A1.rotation.x=-2.4;p.legs[0].rotation.x=.9;p.legs[1].rotation.x=.6;if(p.knees){p.knees[0].rotation.x=-1.4;p.knees[1].rotation.x=-1.2}p.root.rotation.x=.5}}
  }
  /* effets partagés : flaques, nuages, éclairs, cris, onde de choc, téléportation, rochers, crachats */
  var HAZ=[],ZP=[],ZFXG={};
  function zfx(k,o){fxRun(k,o);if(coop&&auth&&online)net.broadcast({t:'zc-fx',k:k,o:o})}
  function hurtMe(d,by,x,z){if(!P||dead||P.down||!(d>0))return;hurt(Math.round(d),by,x,z)}
  function ring(x,z,col,r0,r1,dur,y){var m=new THREE.Mesh(new THREE.RingGeometry(.86,1,48),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,y||.06,z);m.scale.setScalar(r0);scene.add(m);ZP.push({k:'ring',m:m,t:dur,d0:dur,r0:r0,r1:r1})}
  function puff(x,y,z,col,n,sp,sz){for(var i=0;i<(n||8);i++){var m=new THREE.Mesh(SPKG||(SPKG=new THREE.BoxGeometry(.1,.1,.1)),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8,depthWrite:false}));SPKG.userData.keep=1;m.scale.setScalar((sz||1)*(1+Math.random()*2));m.position.set(x+(Math.random()-.5)*.6,y+Math.random()*.6,z+(Math.random()-.5)*.6);scene.add(m);sparks.push({m:m,v:new THREE.Vector3((Math.random()-.5)*(sp||3),Math.random()*(sp||3)*.6+.5,(Math.random()-.5)*(sp||3)),t:.7+Math.random()*.4})}}
  function bolt(a,b,col){var pts=[a.clone()],n=9;for(var i=1;i<n;i++){var p2=a.clone().lerp(b,i/n);p2.x+=(Math.random()-.5)*.55;p2.y+=(Math.random()-.5)*.55;p2.z+=(Math.random()-.5)*.55;pts.push(p2)}pts.push(b.clone());var l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:col||0xfff27a,transparent:true,opacity:1,depthWrite:false}));scene.add(l);tracers.push({m:l,t:.18});var l2=l.clone();l2.material=l.material.clone();l2.material.color.setHex(0xffffff);l2.position.y+=.03;scene.add(l2);tracers.push({m:l2,t:.1})}
  function hazMesh(c,r){var col={acid:0x7cff3a,toxic:0x9cff4a,fire:0xff7a1a,web:0xe8e4da,ice:0x9fe0ff,lava:0xff4a10}[c]||0x9cff4a,g=new THREE.Group(),d=new THREE.Mesh(new THREE.CircleGeometry(r,28),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:c==='web'?.35:.45,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.y=.035;g.add(d);
    var gl=new THREE.Mesh(new THREE.PlaneGeometry(r*2.6,r*2.6),new THREE.MeshBasicMaterial({map:pwGlow(),color:col,transparent:true,opacity:c==='web'?0:.5,depthWrite:false,blending:THREE.AdditiveBlending}));gl.rotation.x=-Math.PI/2;gl.position.y=.04;g.add(gl);
    if(c==='web'){var wm=new THREE.LineBasicMaterial({color:0xf4f0e8,transparent:true,opacity:.8});for(var s2=0;s2<8;s2++){var a2=s2/8*Math.PI*2;g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,.05,0),new THREE.Vector3(Math.cos(a2)*r,.05,Math.sin(a2)*r)]),wm))}for(var c3=1;c3<=3;c3++){var pts=[];for(var s3=0;s3<=16;s3++){var a3=s3/16*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a3)*r*c3/3.3,.05,Math.sin(a3)*r*c3/3.3))}g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wm))}}
    if(c==='toxic'){for(var i=0;i<7;i++){var cl=new THREE.Mesh(new THREE.SphereGeometry(r*.35,10,8),new THREE.MeshBasicMaterial({color:0x8aff3a,transparent:true,opacity:.22,depthWrite:false}));cl.position.set((Math.random()-.5)*r,.6+Math.random()*.9,(Math.random()-.5)*r);g.add(cl)}}
    g.userData.col=col;g.traverse(function(o){o.raycast=function(){}});return g}
  var HZN={acid:'une flaque acide',toxic:'un nuage toxique',fire:'le feu',web:'une toile',ice:'la glace',lava:'la lave'};
  function stepFx(dt){
    /* zones au sol : chacun se retire ses propres dégâts */
    for(var i=HAZ.length-1;i>=0;i--){var h=HAZ[i];h.t-=dt;h.m.children[0].material.opacity=Math.min(h.c==='web'?.35:.45,h.t*.5);if(h.m.children[1])h.m.children[1].material.opacity=Math.min(h.c==='web'?0:.5,h.t*.5)*(.75+Math.sin(performance.now()/200+i)*.25);
      if(h.c==='toxic')h.m.children.forEach(function(c,j){if(j>1){c.position.y+=dt*.15;c.rotation.y+=dt}});
      if(P&&!dead&&!P.down&&Math.hypot(P.x-h.x,P.z-h.z)<h.r&&P.y<1.2){if(h.slow)P.slowT=Math.max(P.slowT||0,.4);if(h.dps>0){h.acc=(h.acc||0)+dt;if(h.acc>=.5){h.acc=0;hurtMe(h.dps*.5,HZN[h.c]||'le poison',h.x,h.z)}}}
      if(h.t<=0){scene.remove(h.m);disposeObj(h.m);HAZ.splice(i,1)}}
    /* projectiles (rochers, crachats, boules) : tout le monde les voit, celui qu'ils touchent se retire les dégâts */
    for(var j=ZP.length-1;j>=0;j--){var q=ZP[j];q.t-=dt;
      if(q.k==='timer'){if(q.t<=0){scene.remove(q.m);disposeObj(q.m);ZP.splice(j,1)}continue}
      if(q.k==='cone'){q.acc+=dt;if(Math.random()<dt*40){var ca=q.yaw+(Math.random()-.5)*q.ang*1.6,cl=1+Math.random()*q.len;puff(q.x+Math.sin(ca)*cl*.35,1+Math.random()*.6,q.z+Math.cos(ca)*cl*.35,Math.random()<.5?0xff7a1a:0xffc23a,1,0,.9);var fm=sparks[sparks.length-1];if(fm)fm.v.set(Math.sin(ca)*q.len*1.3,Math.random()*1.5,Math.cos(ca)*q.len*1.3)}
        if(P&&!dead&&!P.down&&q.acc>=.25){q.acc=0;var cdx=P.x-q.x,cdz=P.z-q.z,cdl=Math.hypot(cdx,cdz),cdy=Math.atan2(cdx,cdz)-q.yaw;cdy=Math.atan2(Math.sin(cdy),Math.cos(cdy));if(cdl<q.len&&Math.abs(cdy)<q.ang&&los(q.x,q.z,P.x,P.z)){hurtMe(q.dps*.25,'le souffle de Cerbère',q.x,q.z);flashScreen('#ff7a1a')}}
        if(q.t<=0){scene.remove(q.m);ZP.splice(j,1)}continue}
      if(q.k==='ring'){var u=1-q.t/q.d0;q.m.scale.setScalar(q.r0+(q.r1-q.r0)*u);q.m.material.opacity=.85*(1-u);if(q.t<=0){scene.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();ZP.splice(j,1)}continue}
      if(q.home&&q.tgt){var tp=q.tgt===myId()?(P&&!dead?{x:P.x,z:P.z}:null):remotes[q.tgt];if(tp&&tp.x!=null){var dx=tp.x-q.x,dz=tp.z-q.z,dl=Math.hypot(dx,dz)||1,sp=Math.hypot(q.vx,q.vz);q.vx+=(dx/dl*sp-q.vx)*Math.min(1,dt*q.home);q.vz+=(dz/dl*sp-q.vz)*Math.min(1,dt*q.home)}}
      if(q.g)q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.m.position.set(q.x,q.y,q.z);if(q.spin)q.m.rotation.x+=dt*q.spin;
      if(q.trail&&Math.random()<.6)puff(q.x,q.y,q.z,q.trail,1,.4,.6);
      var hitMe=P&&!dead&&!P.down&&Math.hypot(P.x-q.x,P.z-q.z)<(q.hr||.8)&&q.y<EYE+P.y+.4&&q.y>P.y-.2,land=q.y<=.15||solid(q.x,q.z)||q.t<=0;
      if(hitMe&&!q.area){hurtMe(q.d,q.by,q.x,q.z);if(q.slow)P.slowT=Math.max(P.slowT||0,q.slow);land=true}
      if(land){if(q.area){var dm=P?Math.hypot(P.x-q.x,P.z-q.z):99;if(dm<q.area&&P.y<1.5)hurtMe(q.d*(1-dm/q.area*.5),q.by,q.x,q.z);shakeT=Math.max(shakeT,Math.max(0,.35-dm/40));dust(q.x,q.z);ring(q.x,q.z,q.col||0xd8c8a0,.4,q.area,.5);A.boom(dm)}
        if(q.haz)fxRun('haz',{x:+q.x.toFixed(2),z:+q.z.toFixed(2),r:q.haz.r,t:q.haz.t,dps:q.haz.dps,c:q.haz.c,slow:q.haz.slow},true);
        if(q.warn){scene.remove(q.warn);disposeObj(q.warn)}
        scene.remove(q.m);if(!q.keepGeo)disposeObj(q.m);ZP.splice(j,1)}}
  }
  function shotMesh(col,r,emi){return new THREE.Mesh(new THREE.SphereGeometry(r||.18,10,8),new THREE.MeshBasicMaterial({color:col}))}
  function warnDisc(x,z,r,col){var m=new THREE.Mesh(new THREE.RingGeometry(r*.9,r,40),new THREE.MeshBasicMaterial({color:col||0xe2361b,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,.05,z);var f=new THREE.Mesh(new THREE.CircleGeometry(r,40),new THREE.MeshBasicMaterial({color:col||0xe2361b,transparent:true,opacity:.18,depthWrite:false}));f.position.z=-.01;m.add(f);scene.add(m);return m}
  /* lancer en cloche de (x,y,z) vers (tx,tz) en tt secondes */
  function lob(o,col,mesh){var dx=o.tx-o.x,dz=o.tz-o.z,tt=o.tt||1,g=o.g!=null?o.g:14;var m=mesh||shotMesh(col,o.sz||.25);scene.add(m);var q={k:o.k,x:o.x,y:o.y||1.4,z:o.z,vx:dx/tt,vz:dz/tt,vy:((o.ty||0)-(o.y||1.4)+.5*g*tt*tt)/tt,g:g,t:tt+.3,d:o.d,by:o.by,m:m,area:o.area,col:col,spin:o.spin,haz:o.haz,trail:o.trail};if(o.warn)q.warn=warnDisc(o.tx,o.tz,o.area||1.5,o.wcol);ZP.push(q);return q}
  function fxRun(k,o,local){if(!scene||!o)return;var me=myId(),dme=P?Math.hypot(P.x-(o.x||0),P.z-(o.z||0)):99;
    if(k==='haz'){var m=hazMesh(o.c,o.r);m.position.set(o.x,0,o.z);scene.add(m);HAZ.push({x:o.x,z:o.z,r:o.r,t:o.t,dps:o.dps,c:o.c,slow:o.slow||o.c==='web',m:m});if(HAZ.length>40){var h0=HAZ.shift();scene.remove(h0.m);disposeObj(h0.m)}if(o.c==='toxic'){puff(o.x,.4,o.z,0x8aff3a,14,3,1.6);A.boom(dme)}return}
    if(k==='zap'){var a=new THREE.Vector3(o.x,1.6,o.z),tp=o.tg===me&&P?{x:P.x,z:P.z}:remotes[o.tg]||{x:o.tx,z:o.tz},b=new THREE.Vector3(tp.x,1.2,tp.z);bolt(a,b,0xfff27a);bolt(a,b,0x9fe8ff);A.zap(dme);if(o.tg===me){hurtMe(o.d,o.by||'un zombie électrique',o.x,o.z);P.shockT=1.6;shakeT=Math.max(shakeT,.25);flashScreen('#fff27a')}return}
    if(k==='scream'){ring(o.x,o.z,0xf06aa8,.5,12,.9,1.4);ring(o.x,o.z,0xf06aa8,.5,9,.7,.1);A.roar({x:o.x,z:o.z});if(dme<12){shakeT=Math.max(shakeT,.3*(1-dme/12));flashScreen('#f06aa8')}return}
    if(k==='slam'){ring(o.x,o.z,o.col||0xd8c8a0,.6,o.r,.55);dust(o.x,o.z);puff(o.x,.2,o.z,0x8a7a64,12,6);A.boom(dme);shakeT=Math.max(shakeT,Math.max(0,.6-dme/25));if(dme<o.r&&P&&P.y<1){hurtMe(o.d*(1-dme/o.r*.5),o.by||'une onde de choc',o.x,o.z);var ka=Math.atan2(P.x-o.x,P.z-o.z);P.vx=(P.vx||0)+Math.sin(ka)*(o.kb||8);P.vz=(P.vz||0)+Math.cos(ka)*(o.kb||8);P.vy=Math.max(P.vy||0,3.5);P.y=Math.max(P.y,.01)}return}
    if(k==='blink'){puff(o.x,.8,o.z,0x1a1622,14,2.5,1.4);puff(o.x1,.8,o.z1,0x1a1622,14,2.5,1.4);return}
    if(k==='rock'){var rm=new THREE.Mesh(new THREE.DodecahedronGeometry(.42),new THREE.MeshLambertMaterial({color:0x7a7066,flatShading:true}));lob({k:'rock',x:o.x,y:o.y,z:o.z,tx:o.tx,tz:o.tz,tt:o.tt,d:o.d,by:o.by||'un rocher',area:o.r||2.6,spin:6,warn:1},0x8a7a64,rm);return}
    if(k==='spit'){var sm=shotMesh(o.col||0x9b4dff,.18);scene.add(sm);var dx=o.tx-o.x,dz=o.tz-o.z,dl=Math.hypot(dx,dz)||1;ZP.push({k:'spit',x:o.x,y:1.3,z:o.z,vx:dx/dl*(o.sp||11),vy:0,vz:dz/dl*(o.sp||11),t:3,d:o.d,by:o.by||'un cracheur',m:sm,slow:o.slow,trail:o.trail,home:o.home,tgt:o.tg,hr:o.hr});return}
    if(k==='boss'){bossFx(o);return}
  }
  function flashScreen(col){var host=cv&&cv.parentNode;if(!host)return;if(!UI.dfx){UI.dfx=document.createElement('div');UI.dfx.className='fps-drinkfx';host.appendChild(UI.dfx)}UI.dfx.style.setProperty('--c',col);UI.dfx.classList.remove('on');void UI.dfx.offsetWidth;UI.dfx.classList.add('on');setTimeout(function(){UI.dfx.classList.remove('on')},180)}
  function clearFx(){HAZ.forEach(function(h){scene&&scene.remove(h.m)});ZP.forEach(function(q){scene&&scene.remove(q.m);if(q.warn&&scene)scene.remove(q.warn)});HAZ=[];ZP=[]}
  /* cible d'une attaque (soi-même ou un pote) → identifiant à envoyer */
  function tgId(T){return T.me?myId():T.id}
  /* frappe au corps à corps d'un zombie sur sa cible */
  /* v114 : traits des variantes (côté hôte) */
  function zTrait(e,dt,d){e.calm=(e.calm||0)+dt;e.trA=(e.trA||0)+dt;
    if(hasTr(e,'regen')&&e.calm>2&&e.hp<e.max){e.hp=Math.min(e.max,e.hp+e.max*.06*dt)}
    if(hasTr(e,'berserk')&&!e.bz&&e.hp<e.max*.4){e.bz=1;e.sp*=1.5;e.dmg*=1.3;e.rage=1e4;A.roar(e,d);puff(e.x,1.4,e.z,0xe2361b,8,3,.8)}
    if(e.trA>=.5){e.trA=0;var hs=hasTr(e,'haste'),hl=hasTr(e,'heal');
      if(hs||hl)ents.forEach(function(o){if(o===e||o.kind!=='z'||!o.alive||o.boss||Math.hypot(o.x-e.x,o.z-e.z)>7)return;if(hs)o.rage=Math.max(o.rage||0,.7);if(hl&&o.hp<o.max){o.hp=Math.min(o.max,o.hp+o.max*.05);if(Math.random()<.3)puff(o.x,1.6,o.z,0x6aff9a,2,1.5,.5)}});
      if(hasTr(e,'summon')&&d<26){e.smT=(e.smT||6)-.5;if(e.smT<=0&&(e.smN||0)<5){e.smT=8;e.smN=(e.smN||0)+1;var nz=0;ents.forEach(function(o){if(o.kind==='z'&&o.alive)nz++});if(nz<34){for(var q=0;q<2;q++){var a2=Math.random()*6.28,x=e.x+Math.sin(a2)*1.4,z=e.z+Math.cos(a2)*1.4;if(freeAt(x,z,.4))addZombie('larve',zHpMul(),{x:x,z:z})}puff(e.x,.3,e.z,0x6a3a8a,10,2.5,.7)}}}}}
  function zTrDeath(e){var auth2=!coop||auth,ex=e.x,ez=e.z,nm=ZT[e.vk]?ZT[e.vk].n:'';
    var ns=e.tr.filter(function(t){return t==='split'}).length;if(ns&&auth2){var n=ns>1?3:2;for(var i=0;i<n;i++){var a=i*6.283/n,x=ex+Math.sin(a)*.8,z=ez+Math.cos(a)*.8;addZombie('larve',zHpMul(),freeAt(x,z,.4)?{x:x,z:z}:{x:ex,z:ez})}}
    if(hasTr(e,'bomb')){var big=e.vk==='megabombe';setTimeout(function(){explode(ex,1,ez,big?5:3.6,big?120:70,nm,auth2)},80);if(big)setTimeout(function(){explode(ex,1,ez,4,80,nm,auth2)},650)}
    if(hasTr(e,'ice')&&e.type==='exploder'&&P&&Math.hypot(P.x-ex,P.z-ez)<5)zHitFx('i',nm)}
  function zMelee(e,T,dmg,by){if(T.none)return;var nm=by||ZT[e.vk||e.type].n,fe=hasTr(e,'fire')?'f':hasTr(e,'ice')?'i':0;if(hasTr(e,'vampire'))e.hp=Math.min(e.max,e.hp+dmg*2);if(T.me){hurt(dmg,nm,e.x,e.z);zHitFx(fe,nm)}else net.to(T.id,{t:'zc-dmg',d:dmg,by:nm,x:e.x,z:e.z,fe:fe})}
  function zHitFx(fe,nm){if(!P||!fe)return;if(fe==='f'){P.burnT=2.5;P.burnBy=nm}else{P.shockT=Math.max(P.shockT||0,1.8);P.iceT=1.8}}
  /* pouvoirs des zombies de couleur (chez le chef ou en solo). Renvoie un angle de marche forcé, 'stop' pour rester sur place, ou null */
  function zAbility(e,T,TX,TZ,d,dt,a){var ty=e.type,see=d<30&&los(e.x,e.z,TX,TZ);
    if(e.rage>0)e.rage-=dt;
    if(e.pers&&e.pers.burst&&!e.burstT&&d>6&&d<14&&Math.random()<dt*.15)e.burstT=1.1;if(e.burstT>0){e.burstT-=dt;if(e.burstT<=0)e.burstT=0}
    if(ty==='toxic'){e.puddleT=(e.puddleT==null?2+Math.random()*2:e.puddleT)-dt;if(e.puddleT<=0&&e.mvF){e.puddleT=3+Math.random()*2;zfx('haz',{x:+e.x.toFixed(2),z:+e.z.toFixed(2),r:1.3,t:7,dps:8*D().dmg,c:'acid'})}}
    else if(ty==='shocker'){e.zapCd=(e.zapCd==null?2:e.zapCd)-dt;if(e.zapP>0){e.zapP-=dt;if(e.zapP<=0&&!T.none&&see&&d<9.5)zfx('zap',{x:+e.x.toFixed(2),z:+e.z.toFixed(2),tx:+TX.toFixed(2),tz:+TZ.toFixed(2),tg:tgId(T),d:Math.round(13*D().dmg)});return 'stop'}
      if(e.zapCd<=0&&see&&d<8&&d>1.8&&!T.none){e.zapCd=4.5+Math.random()*1.5;e.zapP=.6;setAct(e,'zap',.75);return 'stop'}}
    else if(ty==='siren'){e.scrCd=(e.scrCd==null?3+Math.random()*3:e.scrCd)-dt;if(e.act==='scream')return 'stop';
      if(e.scrCd<=0&&d<16&&see){e.scrCd=8+Math.random()*3;setAct(e,'scream',1.3);zfx('scream',{x:+e.x.toFixed(2),z:+e.z.toFixed(2)});ents.forEach(function(z){if(z.kind==='z'&&z.alive&&z!==e&&Math.hypot(z.x-e.x,z.z-e.z)<10)z.rage=5});return 'stop'}
      if(d<6&&see)return a+Math.PI}
    else if(ty==='stone'||ty==='giant'){e.slamCd=(e.slamCd==null?2:e.slamCd)-dt;var big=ty==='giant';
      if(e.slamP>0){e.slamP-=dt;if(e.slamP<=0)zfx('slam',{x:+e.x.toFixed(2),z:+e.z.toFixed(2),r:big?5.5:4.2,d:Math.round((big?32:22)*D().dmg),kb:big?11:8,by:ZT[ty].n});return 'stop'}
      if(e.act==='slam'||e.act==='throw'){if(e.throwP>0){e.throwP-=dt;if(e.throwP<=0&&!T.none){var dd=Math.hypot(TX-e.x,TZ-e.z);zfx('rock',{x:+e.x.toFixed(2),y:3.6,z:+e.z.toFixed(2),tx:+(TX+(Math.random()-.5)*1.2).toFixed(2),tz:+(TZ+(Math.random()-.5)*1.2).toFixed(2),tt:+Math.max(.7,Math.min(1.5,dd/16)).toFixed(2),d:Math.round(30*D().dmg),r:2.8,by:'un rocher de géant'})}}return 'stop'}
      if(e.slamCd<=0&&d<(big?4.2:3.4)&&!T.none){e.slamCd=big?3.5:4;e.slamP=.6;setAct(e,'slam',1);return 'stop'}
      if(big){e.throwCd=(e.throwCd==null?3:e.throwCd)-dt;if(e.throwCd<=0&&d>8&&d<26&&see){e.throwCd=5+Math.random()*2;e.throwP=.85;setAct(e,'throw',1.3);return 'stop'}
        e.stepT=(e.stepT||0)-dt;if(e.stepT<=0){e.stepT=.6;if(P){var dp=Math.hypot(P.x-e.x,P.z-e.z);if(dp<22)shakeT=Math.max(shakeT,.07*(1-dp/22))}}}}
    else if(ty==='shadow'){e.blinkCd=(e.blinkCd==null?3+Math.random()*2:e.blinkCd)-dt;if(e.blinkCd<=0&&d>7&&d<26&&see){var ba=Math.atan2(TX-e.x,TZ-e.z),bl=Math.min(6,d-2.5),nx=e.x+Math.sin(ba)*bl,nz=e.z+Math.cos(ba)*bl;
        if(freeAt(nx,nz,e.r)&&los(e.x,e.z,nx,nz)){zfx('blink',{x:+e.x.toFixed(2),z:+e.z.toFixed(2),x1:+nx.toFixed(2),z1:+nz.toFixed(2)});e.x=nx;e.z=nz;setAct(e,'blink',.5);e.blinkCd=4.5+Math.random()*3}else e.blinkCd=1}}
    else if(ty==='leaper'){e.leapCd=(e.leapCd==null?2:e.leapCd)-dt;
      if(e.leap){var L=e.leap;L.t+=dt;if(L.t<.3)return 'stop';var u=Math.min(1,(L.t-.3)/L.dur);var nx2=L.x0+(L.x1-L.x0)*u,nz2=L.z0+(L.z1-L.z0)*u;moveEnt(e,nx2-e.x,nz2-e.z,e.r);e.y=Math.sin(u*Math.PI)*Math.min(2.4,WH-2.6);
        if(u>=1){e.y=0;e.leap=null;dust(e.x,e.z);if(!T.none&&Math.hypot(TX-e.x,TZ-e.z)<2)zMelee(e,T,Math.round(16*D().dmg),'un bondisseur')}return 'stop'}
      if(e.leapCd<=0&&d>4.5&&d<11&&see&&!T.none){e.leapCd=3.5+Math.random()*2;var la=Math.atan2(TX-e.x,TZ-e.z),ll=Math.max(0,d-1.2);e.leap={t:0,dur:.65,x0:e.x,z0:e.z,x1:e.x+Math.sin(la)*ll,z1:e.z+Math.cos(la)*ll};setAct(e,'leap',.95);return 'stop'}}
    if(e.pers&&e.pers.weave&&d>4&&!(e.charge>0))return a+Math.sin(performance.now()/1000*e.pers.wf+e.id)*e.pers.weave;
    return null}
  /* mort d'un zombie de couleur : effets en plus */
  function zDeathFx(e){if(e.type==='toxic')zfx('haz',{x:+e.x.toFixed(2),z:+e.z.toFixed(2),r:3.2,t:5,dps:14*D().dmg,c:'toxic'});if(e.type==='shocker'&&P){var dp=Math.hypot(P.x-e.x,P.z-e.z);bolt(new THREE.Vector3(e.x,1.5,e.z),new THREE.Vector3(e.x+(Math.random()-.5)*3,0,e.z+(Math.random()-.5)*3))}}
  function stepZombies(dt){
    var alive=0;
    ents.forEach(function(e){
      if(!e.alive||e.kind!=='z')return;alive++;
      if(e.boss){stepBoss(e,dt);return}
      var T=zTarget(e),TX=T.x,TZ=T.z,d=Math.hypot(TX-e.x,TZ-e.z),a=pathDir(e,TX,TZ),stopMove=false;
      if(e.type==='spitter'&&d<18&&los(e.x,e.z,TX,TZ)){e.spit-=dt;a=Math.atan2(TX-e.x,TZ-e.z);if(d<9)a+=Math.PI;
        if(e.spit<=0&&!T.none){e.spit=2.6;e.atk=.45;zfx('spit',{x:+e.x.toFixed(2),z:+e.z.toFixed(2),tx:+TX.toFixed(2),tz:+TZ.toFixed(2),d:Math.round(e.dmg),tg:tgId(T)})}}
      if(e.rise<1){e.yaw=Math.atan2(TX-e.x,TZ-e.z);e.m.position.x=e.x;e.m.position.z=e.z;e.m.rotation.y=e.yaw+Math.PI;zAnim(e,dt,false);return}
      e.groanT=(e.groanT===undefined?1+Math.random()*4:e.groanT)-dt;if(e.groanT<=0){e.groanT=3+Math.random()*6;if(d<34)A.groan(e,d)}
      if(e.kbx||e.kbz){moveEnt(e,e.kbx*dt,e.kbz*dt,e.r);var kd=Math.max(0,1-dt*7);e.kbx*=kd;e.kbz*=kd;if(Math.abs(e.kbx)+Math.abs(e.kbz)<.05)e.kbx=e.kbz=0}
      if(e.type==='brute'){e.chargeCd=(e.chargeCd===undefined?3:e.chargeCd)-dt;if(!(e.charge>0)&&e.chargeCd<=0&&d>5&&d<17&&los(e.x,e.z,TX,TZ)){e.charge=1.4;e.chargeCd=6+Math.random()*3;A.roar(e,d)}if(e.charge>0){e.charge-=dt;a=Math.atan2(TX-e.x,TZ-e.z)}
        e.stepT=(e.stepT||0)-dt;if(e.stepT<=0){e.stepT=e.charge>0?.22:.55;if(d<20)shakeT=Math.max(shakeT,.08*(1-d/20))}}
      if(e.type==='exploder'&&!T.none){if(!(e.fuse>0)&&d<2.4){e.fuse=.7;A.fuse(e)}if(e.fuse>0){e.fuse-=dt;if(e.fuse<=0){damageEnt(e,99999,'',false,false);return}}}
      if(e.tr&&!(e.rise<1))zTrait(e,dt,d);
      if(!(e.rise<1)){var ab=zAbility(e,T,TX,TZ,d,dt,a);if(ab==='stop')stopMove=true;else if(ab!=null)a=ab}if(!e.alive)return;
      if(e.slowT>0)e.slowT-=dt;var mv=(d>1.1||e.type==='spitter'||e.type==='siren')&&!(e.fuse>0)&&!stopMove,spd2=e.sp*(e.charge>0?2.7:1)*(e.slowT>0?.35:1)*(e.rage>0?1.45:1)*(e.burstT>0?1.8:1);
      e.mvF=mv;if(mv){moveEnt(e,Math.sin(a)*spd2*dt,Math.cos(a)*spd2*dt,e.r)}
      /* v29 : un zombie coincé (ou hors carte) est replacé, il ne reste plus « immortel » loin de tout */
      if(!isFinite(e.x)||!isFinite(e.z)){var s6=spawnFar(10);e.x=s6.x;e.z=s6.z}if(!isFinite(e.hp))e.hp=1;
      e.stT=(e.stT||0)+dt;if(e.stT>5){if(e.sx0!==undefined&&mv&&Math.hypot(e.x-e.sx0,e.z-e.sz0)<1.2&&d>4&&!nearBar(e)){if(e.r>=.85)unstick(e);else{var s5=spawnFar(10);e.x=s5.x;e.z=s5.z;dust(e.x,e.z)}}e.sx0=e.x;e.sz0=e.z;e.stT=0}
      if(!(e.act==='zap'&&e.actT>.4))e.yaw=Math.atan2(TX-e.x,TZ-e.z);
      if(d<1.5+e.r&&!T.none&&e.type!=='exploder'&&!stopMove){e.cd-=dt;if(e.cd<.45&&!e.atk&&e.cd>.4){e.atk=.45;A.swipe(e)}if(e.cd<=0){e.cd=e.type==='brute'||e.type==='giant'?1.3:.9;zMelee(e,T,e.dmg);e.atk=e.atk||.3;if(e.charge>0&&T.me){e.charge=0;P.vx=(P.vx||0)+Math.sin(e.yaw)*14;P.vz=(P.vz||0)+Math.cos(e.yaw)*14}}}
      e.m.position.set(e.x,e.y||0,e.z);e.m.rotation.y=e.yaw+Math.PI;zAnim(e,dt,mv);
      var hot=e.hit>0?0x661111:0;if(e.hot!==hot){e.hot=hot;hitFlash(e.m,hot)}
    });
    /* les zombies d'une vague arrivent petit à petit (24 en même temps au maximum) */
    if(ZMODE!=='waves')modeStep(dt,alive);else if(waveLeft>0){spawnT-=dt;if(spawnT<=0&&alive<24){spawnT=.35+Math.random()*.5;waveLeft--;addZombie(pickType(),zHpMul());hud()}}
    else if(!alive){waveT-=dt;if(waveT>0&&wave){var tt=Math.ceil(waveT);if(tt!==P.wcd){P.wcd=tt;center('VAGUE '+(wave+1)+' DANS '+tt)}}if(waveT<=0)nextWave()}
  }
  /* v104 : les zombies de couleur arrivent petit à petit : toxique (vague 3), bondisseur (4), électrique (5), hurleuse (6), ombre (7), pierre (8) */
  /* v113 : Histoire : surtout des petits zombies rapides (rampants, coureurs, goules, araignées), quelques gros de temps en temps */
  function storyType(){var r=Math.random(),i=MST?MST.i:0;if(r<.22)return 'crawler';if(r<.4)return 'runner';if(r<.5&&i>=1)return 'ghoul';if(r<.6&&i>=2)return 'spiderling';if(r<.66&&i>=3)return PP.pick(['toxic','leaper','shadow']);if(r<.7&&i>=4)return 'armored';return 'walker'}
  function pickType(){var r=Math.random(),r2=Math.random();
    if(wave>=3&&r2<.42){var c=[];if(wave>=3)c.push('toxic');if(wave>=4)c.push('leaper');if(wave>=5)c.push('shocker');if(wave>=6)c.push('siren');if(wave>=7)c.push('shadow');if(wave>=8&&Math.random()<.5)c.push('stone');if(Math.random()<Math.min(.55,.12+wave*.03))return PP.pick(c)}
    if(wave>=5&&r<.08)return 'ghoul';if(wave>=4&&r>.9)return 'armored';if(wave>=2&&r<.2)return 'runner';if(wave>=3&&r<.3)return 'crawler';if(wave>=4&&r<.39)return 'spitter';if(wave>=4&&r<.47)return 'exploder';if(wave>=6&&r<.53)return 'tank';return 'walker'}
  var BOSSN=['ALEXANDRE','LUGANIZER','PAPONI','LEAO.J'];
  function nextWave(){
    wave++;center('');P.wcd=0;var n=Math.min(80,Math.round((5+wave*3)*D().cnt));waveLeft=n;spawnT=.5;
    if(wave%5===0&&wave%BOSSW!==0){addZombie('brute',zHpMul());PP.toast('Une brute arrive !','warn')}
    if(wave>=8&&wave%4===0&&wave%BOSSW!==0){addZombie('giant',zHpMul());PP.toast('Un géant arrive !','warn');center('UN GÉANT ARRIVE');setTimeout(function(){if(UI.centerFr==='UN GÉANT ARRIVE')center('')},2000)}
    /* v81 : un boss toutes les 15 vagues : 2× plus de vie, lent, barre de vie et nom en haut de l'écran */
    if(wave%BOSSW===0){var bi=wave/BOSSW,bt=weekBoss(bi-1),bn=ZT[bt].n,bs=spawnFar(16),bz=addZombie(bt,(1+(wave-1)*.05)*Math.pow(1.8,bi-1),bs);bz.boss='BOSS DE LA SEMAINE · '+bn.toUpperCase();bz.sp=Math.min(6.5,bz.sp*Math.pow(1.15,bi-1));zPers(bz);A.roar(bz);shakeT=.5;PP.toast('Boss : '+bn+' · '+ZT[bt].d,'warn');center(bn.toUpperCase());setTimeout(function(){if(UI.centerFr===bn.toUpperCase())center('')},2800)}
    if(wave>1){var s=spawnFar(6);addItem(Math.random()<.5?'ammo':'med',s.x,s.z)}
    A.wave();PP.toast('Vague '+wave,'warn');hud();waveT=9;
  }

  /* ---------- Battle royale ---------- */
  function aliveCount(){var n=0;ents.forEach(function(e){if(e.kind==='b'&&e.alive)n++});if(!dead)n++;Object.keys(remotes).forEach(function(k){if(remotes[k].al)n++});return n}
  function stepZone(dt){
    zone.t-=dt;if(zone.t<=0){zone.stage++;zone.target=Math.max(5,zone.target*.62);zone.t=zone.stage<5?22:16;if(zone.stage===1||zone.target>5)PP.toast('La zone rétrécit','warn')}
    zone.r+=(zone.target-zone.r)*Math.min(1,dt*.35);
  }
  function stepBR(dt){
    stepZone(dt);
    var people=[];if(!dead)people.push({x:P.x,z:P.z,me:1,name:net.me.name||'Toi'});Object.keys(remotes).forEach(function(k){var r=remotes[k];if(r.al)people.push({x:r.x,z:r.z,id:k,name:r.n})});
    ents.forEach(function(b){
      if(b.kind!=='b'||!b.alive)return;
      if(Math.hypot(b.x-zone.x,b.z-zone.z)>zone.r){b.hp-=7*dt;if(b.hp<=0){damageEnt(b,1,'La zone',false);return}}
      var tgt=null,td=34;
      people.forEach(function(p){var d=Math.hypot(p.x-b.x,p.z-b.z);if(d<td&&los(b.x,b.z,p.x,p.z)){td=d;tgt=p}});
      ents.forEach(function(o){if(o===b||o.kind!=='b'||!o.alive)return;var d=Math.hypot(o.x-b.x,o.z-b.z);if(d<td*.8&&los(b.x,b.z,o.x,o.z)){td=d;tgt={x:o.x,z:o.z,bot:o,name:o.name}}});
      var mv=false;b.flash=Math.max(0,b.flash-dt);
      if(tgt){
        b.yaw=Math.atan2(tgt.x-b.x,tgt.z-b.z);b.wander-=dt;if(b.wander<=0){b.wander=.8+Math.random();b.strafe=-b.strafe}
        var sa=b.yaw+Math.PI/2*b.strafe,s2=td>12?2.6:1.8;moveEnt(b,Math.sin(sa)*s2*dt+(td>14?Math.sin(b.yaw)*2*dt:0),Math.cos(sa)*s2*dt+(td>14?Math.cos(b.yaw)*2*dt:0),b.r);mv=true;
        b.cd-=dt;if(b.cd<=0){b.cd=.55+Math.random()*.5;b.flash=.08;var chance=Math.max(.12,.62-td/45)*(online?1:Math.min(1.4,D().bot)),dm=(10+Math.random()*8)*(online?1:D().bot);
          if(Math.hypot(b.x-P.x,b.z-P.z)<30)sfx.play('shoot');
          if(Math.random()<chance){if(tgt.me)hurt(dm,b.name);else if(tgt.id)net.to(tgt.id,{t:'fb-dmg',d:dm,by:b.name});else if(tgt.bot)damageEnt(tgt.bot,dm,b.name,false,false,{x:b.x,z:b.z})}}
      }else{
        var out=Math.hypot(b.x-zone.x,b.z-zone.z)>zone.target*.8;
        if(!b.goal||out||Math.hypot(b.goal.x-b.x,b.goal.z-b.z)<2){var near=items.filter(function(it){return Math.hypot(it.x-b.x,it.z-b.z)<20})[0];b.goal=out?{x:zone.x,z:zone.z}:near?{x:near.x,z:near.z}:cellC(PP.pick(OPEN))}
        var a=pathDir(b,b.goal.x,b.goal.z);moveEnt(b,Math.sin(a)*3.4*dt,Math.cos(a)*3.4*dt,b.r);b.yaw=a;mv=true;
        for(var i=items.length-1;i>=0;i--){if(Math.hypot(items[i].x-b.x,items[i].z-b.z)<1.2){if(online)net.broadcast({t:'rel',from:'host',d:{g:'fbloot',i:items[i].id}});removeItem(items[i].id);b.goal=null;break}}
      }
      b.m.position.set(b.x,0,b.z);b.m.rotation.y=b.yaw+Math.PI;animWalk(b,dt,mv);
    });
    // fin de manche
    if(round&&round.phase==='play'&&performance.now()-round.t0>3000){
      if(online){var a0=teamAlive(0),a1=teamAlive(1);if(teamSize(0)&&teamSize(1)&&(a0===0||a1===0)){round.phase='end';var wt=a0>0?0:1;TSC[wt]++;var wn=wt?'Équipe bleue':'Équipe rouge';endRound(wn);net.broadcast({t:'fb-end',w:wn,sc:TSC,wt:wt})}return}
      var n=aliveCount();
      if(n<=1){round.phase='end';var w=!dead?(net.me.name||'Toi'):null;if(!w)Object.keys(remotes).forEach(function(k){if(remotes[k].al)w=remotes[k].n});if(!w)ents.forEach(function(e){if(e.kind==='b'&&e.alive)w=e.name});
        endRound(w||'Personne');if(online)net.broadcast({t:'fb-end',w:w||'Personne'})}
    }
  }
  function stepBRGuest(dt){
    if(zone){zone.r+=(zone.target-zone.r)*Math.min(1,dt*.35);zone.t-=dt}
    ents.forEach(function(b){if(b.kind!=='b')return;if(!b.alive)return;var dx=b.tx-b.x,dz=b.tz-b.z;b.x+=dx*Math.min(1,dt*10);b.z+=dz*Math.min(1,dt*10);b.m.position.set(b.x,0,b.z);b.m.rotation.y=b.yaw+Math.PI;animWalk(b,dt,Math.hypot(dx,dz)>.05)});
  }
  function angLerp(a,b,t){var d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*t}
  /* joueurs distants : interpolation entre les derniers états reçus (100 ms de retard), comme un vrai FPS */
  /* v107 : mouvements des potes bien plus fluides.
     Horloge de l'envoyeur recalée en douceur (plus de sauts), retard de lecture qui s'adapte à la qualité de la connexion,
     courbe lissée (Catmull-Rom) entre les positions reçues, vitesse lissée pour l'animation de marche. */
  function fbIn(r,d){r.buf=r.buf||[];var nw=performance.now(),tt=nw;
    if(r.lastIn){var gap=nw-r.lastIn;r.gap=r.gap==null?gap:r.gap*.9+gap*.1;r.ji=r.ji==null?0:r.ji*.92+Math.abs(gap-r.gap)*.08}r.lastIn=nw;
    if(d.ts){if(r.lts&&d.ts<=r.lts)return;r.lts=d.ts;/* paquet arrivé en retard après un plus récent : ignoré (avant il faisait reculer le perso) */
      var off=nw-d.ts;if(r.off==null)r.off=off;else if(off<r.off)r.off+=(off-r.off)*.2;else r.off+=(off-r.off)*.004;var dev=Math.max(0,off-r.off);r.jt=Math.max(dev,(r.jt||0)*.993);tt=d.ts+r.off}
    var L=r.buf[r.buf.length-1];if(L&&tt<=L.t)tt=L.t+1;
    if(L&&Math.hypot(d.x-L.x,d.z-L.z)>8){r.buf.length=0;r.snap=1}/* téléportation (réapparition) : pas de glissade à travers la carte */
    r.buf.push({t:tt,x:d.x,z:d.z,y:d.y||0,yw:d.yw,pt:d.pt||0});if(r.buf.length>40)r.buf.shift()}
  function cr(p0,p1,p2,p3,f){var f2=f*f,f3=f2*f;return .5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f2+(-p0+3*p1-3*p2+p3)*f3)}
  function stepRemotes(dt){
    var now=performance.now();
    Object.keys(remotes).forEach(function(k){var r=remotes[k];if(!r.m||r.skShown!==r.sk||(online&&!coop&&r.tagN!==r.n))remoteModel(r);else if(coop&&r.tagN!==r.n)retag(r);
      var px=r.x,pz=r.z,b=r.buf,pt=r.pt||0;
      var want=Math.max(80,Math.min(360,(r.gap||45)+(r.jt!=null?r.jt:(r.ji||0)*3)+30));r.dly=r.dly==null?want:r.dly+(want-r.dly)*Math.min(1,dt*(want>r.dly?4:.6));var rt=now-r.dly;
      if(b&&b.length){var i=b.length-1;while(i>0&&b[i-1].t>rt)i--;var A=b[i-1],B=b[i];
        if(A&&B&&B.t>rt){var f=Math.max(0,Math.min(1,(rt-A.t)/Math.max(1,B.t-A.t))),P0=b[i-2]||A,P3=b[i+1]||B;var nx=cr(P0.x,A.x,B.x,P3.x,f),nz=cr(P0.z,A.z,B.z,P3.z,f);r.ex=0;
          if(r.snap||r.x==null){r.x=nx;r.z=nz;r.snap=0}else{var cx=Math.min(1,dt*30);r.x+=(nx-r.x)*cx;r.z+=(nz-r.z)*cx}r.y=A.y+(B.y-A.y)*f;r.yaw=angLerp(r.yaw==null?A.yw:r.yaw,angLerp(A.yw,B.yw,f),Math.min(1,dt*24));pt=A.pt+(B.pt-A.pt)*f}
        else{var L=b[b.length-1],Q=b[b.length-2],ex=0,ez=0;if(Q&&L.t-Q.t>0){var ag=Math.max(0,Math.min(.1,(rt-L.t)/1000));ex=(L.x-Q.x)/(L.t-Q.t)*1000*ag;ez=(L.z-Q.z)/(L.t-Q.t)*1000*ag}if(b.length===1&&Math.hypot(L.x-r.x,L.z-r.z)>8){r.x=L.x;r.z=L.z}var ck=Math.min(1,dt*10);r.x+=(L.x+ex-r.x)*ck;r.z+=(L.z+ez-r.z)*ck;r.y=L.y;r.yaw=angLerp(r.yaw||0,L.yw,Math.min(1,dt*16));pt=L.pt}}
      else{r.x+=(r.tx-r.x)*Math.min(1,dt*12);r.z+=(r.tz-r.z)*Math.min(1,dt*12)}
      r.pt=(r.pt==null?pt:r.pt+(pt-r.pt)*Math.min(1,dt*18));pt=r.pt;var iv=Math.hypot(r.x-px,r.z-pz)/Math.max(dt,.001);r.spd=r.spd==null?iv:r.spd+(Math.min(iv,14)-r.spd)*Math.min(1,dt*8);var mv=r.spd;
      if(r.dieT>0&&!r.al){r.dieT-=dt;r.m.visible=true;var tt=1.1-r.dieT;r.m.rotation.set(-Math.min(Math.PI/2,tt*4),r.yaw,0);r.m.position.set(r.x,-Math.max(0,tt-.8)*.8,r.z);return}
      if(r.al===2){r.m.visible=true;r.m.rotation.set(-1.45,r.yaw,0);r.m.position.set(r.x,.25,r.z);return}
      r.m.visible=!!r.al;r.m.rotation.set(0,r.yaw,0);r.m.position.set(r.x,r.y||0,r.z);
      var pr=r.m.userData.parts;if(pr&&pr.torso&&online)pr.torso.rotation.x=Math.max(-.6,Math.min(.6,pt*(coop?.25:.55)));
      if(r.flash>0){r.flash-=dt;r.m.traverse(function(o){if(o.material&&o.material.emissive)o.material.emissive.setHex(r.flash>0?0x661008:0)})}
      if(r.fireT>0){r.fireT-=dt;if(!r.mf){r.mf=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.95}));r.m.add(r.mf)}r.mf.visible=true;r.mf.position.set(.18,1.5+pt*.3,-1.05);r.mf.scale.setScalar(.7+Math.random()*.8)}else if(r.mf)r.mf.visible=false;
      animWalk(r,dt,mv>.6);if(coop){coopPose(r,dt,mv>.6,pt);hpDraw(r);var dC=Math.hypot(r.m.position.x-cam.position.x,r.m.position.z-cam.position.z),op=Math.max(0,Math.min(1,(dC-1.8)/2));if(r.hpS){r.hpS.s.visible=r.al!==0&&op>0;r.hpS.s.material.opacity=op}r.m.children.forEach(function(c){if(c.userData&&c.userData.tag){c.visible=op>0;c.material.opacity=op}})}if(r.em){r.emT=(r.emT||0)+dt;emotePose(r.m.userData.parts,r.em-1,r.emT)}else if(r.emT){r.emT=0;var rp2=r.m.userData.parts;if(rp2){if(rp2.root){rp2.root.rotation.x=0;rp2.root.rotation.z=0;rp2.root.position.y=0}if(rp2.legs){rp2.legs[0].rotation.z=0;rp2.legs[1].rotation.z=0}}}
    });
  }
  /* traînées de balles : on voit d'où l'on te tire dessus */
  var tracers=[];
  function tracer(a,b){if(!scene)return;var geo=new THREE.BufferGeometry().setFromPoints([a,b]);var l=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffe2a0,transparent:true,opacity:.9,depthWrite:false}));scene.add(l);tracers.push({m:l,t:.09})}
  function remoteTracer(r){if(!r.m||!scene)return;var pt=r.pt||0,d=new THREE.Vector3(-Math.sin(r.yaw)*Math.cos(pt),Math.sin(pt),-Math.cos(r.yaw)*Math.cos(pt)),o=new THREE.Vector3(r.x+Math.cos(r.yaw)*.18+d.x*.9,EYE+(r.y||0)-.15+d.y*.9,r.z-Math.sin(r.yaw)*.18+d.z*.9);ray.set(o,d);ray.far=80;var hw=ray.intersectObjects(solidMeshes,false),end=hw.length?hw[0].point:o.clone().addScaledVector(d,80);if(P&&!dead){var me=new THREE.Vector3(P.x,EYE+P.y-.3,P.z),tm=me.clone().sub(o).dot(d);if(tm>0&&tm<o.distanceTo(end)){var cl=o.clone().addScaledVector(d,tm);if(cl.distanceTo(me)<1.6){sfx.play('tick')}}}tracer(o,end)}
  function autopilot(dt){
    var tgt=null,td=30;
    ents.forEach(function(e){if(!e.alive)return;var d=Math.hypot(e.x-P.x,e.z-P.z);if(d<td&&los(P.x,P.z,e.x,e.z)){td=d;tgt=e}});
    if(!coop)Object.keys(remotes).forEach(function(k){var r=remotes[k];if(!r.al)return;var d=Math.hypot(r.x-P.x,r.z-P.z);if(d<td&&los(P.x,P.z,r.x,r.z)){td=d;tgt=r}});
    keys.F=keys.B=keys.L=keys.R=false;
    if(tgt){P.yaw=Math.atan2(-(tgt.x-P.x),-(tgt.z-P.z));P.pitch=0;if(Math.random()<dt*2.5)fire()}
    else if(zone){var a=pathDir(P,zone.x,zone.z);if(Math.hypot(P.x-zone.x,P.z-zone.z)>zone.target*.6){P.yaw=Math.atan2(-Math.sin(a),-Math.cos(a));keys.F=true}}
  }
  function endRound(w,wt){
    if(online){if(wt==null)wt=w==='Équipe bleue'?1:0;var mine=wt===myTeam();if(mine)PP.stat('fps','win');sfx.play(mine?'win':'lose');center((mine?'MANCHE GAGNÉE ! ':'MANCHE PERDUE. ')+'ROUGE '+TSC[0]+' – '+TSC[1]+' BLEU · SUIVANTE DANS 5 S');addFeed(w+' gagne la manche');if(auth)setTimeout(function(){if(online&&auth&&PP.cur()==='fps')hostRound()},5000);hud();return}
    var me=net.me.name||'Toi',won=w===me&&!dead;if(won)PP.stat('fps','win');
    if(!dead||won){var place=won?1:aliveCount();var b=PP.store('fps-br');if(!b||place<b)PP.store('fps-br',place)}
    sfx.play(won?'win':'lose');
    if(online){center((won?'VICTOIRE ! ':w+' GAGNE LA MANCHE. ')+'NOUVELLE MANCHE DANS 8 S');addFeed(w+' gagne la manche');sys(w+' gagne la manche')}
    else showEnd(won?'Victoire royale !':'Partie finie',won?'Dernier debout, avec '+kills+' frag'+(kills>1?'s':'')+'.':w+' gagne. Tu as fait '+kills+' frag'+(kills>1?'s':'')+'.');
    if(online&&auth)setTimeout(function(){if(online&&auth&&PP.cur()==='fps')hostRound()},8000);
    hud();
  }
  function deathCam(){var o={x:0,y:0,z:0,p:0,r:0};if(!P)return o;if(P.down&&!dead){var u0=Math.min(1,(performance.now()-(P.downS||0))/600),e0=1-Math.pow(1-u0,3);o.y=-1.05*e0;o.r=.28*e0;return o}if(!dead)return o;
    var u=Math.min(1,(performance.now()-(P.deathS||0))/1150),f=u<.62?Math.pow(u/.62,2):1,b=u>.62?Math.sin((u-.62)/.38*Math.PI)*.12*(1-(u-.62)/.38):0;
    o.y=-(EYE-.28)*f+b;o.r=(P.deathSide||1)*1.35*Math.min(1,u*1.3);o.p=.35*f-.1*b;var fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);o.x=fx*.5*f;o.z=fz*.5*f;return o}
  function deathFx(by){var host=cv&&cv.parentNode;if(!host)return;if(!UI.death){UI.death=document.createElement('div');UI.death.className='fx-death';host.appendChild(UI.death)}UI.death.innerHTML='<b>'+(mode==='zombie'&&!online?'DÉVORÉ':'TU ES TOMBÉ')+'</b>'+(by?'<small>par '+esc(String(by))+'</small>':'');UI.death.classList.remove('on');void UI.death.offsetWidth;UI.death.classList.add('on');cv.classList.add('fx-dead')}
  function deathFxOff(){if(UI.death)UI.death.classList.remove('on');if(cv)cv.classList.remove('fx-dead')}
  function die(by){
    dead=true;aiming=false;mouseDown=false;P.hp=0;sfx.play('lose');P.deathS=performance.now();P.deathSide=Math.random()<.5?-1:1;try{deathFx(by)}catch(e){}
    if(online){net.relay({g:'fbdie',by:by||''});var t=(by?by+' a éliminé ':'Éliminé : ')+(net.me.name||'toi');addFeed(t);center('ÉLIMINÉ'+(by?' PAR '+String(by).toUpperCase():'')+' · TU REJOUES À LA PROCHAINE MANCHE');var pl=aliveCount();var b=PP.store('fps-br');if(!b||pl+1<b)PP.store('fps-br',pl+1);sendState(1)}
    else if(mode==='zombie'){var best=PP.store('fps-zombie'),better=kills>best,_wk=PP.score&&PP.score('fps-zombie',kills),gain=Math.floor(P.earned/50);if(gain)coins(coins()+gain);if(better){PP.store('fps-zombie',kills);PP.refreshHi()}setPrompt('');var P0=P;setTimeout(function(){if(P!==P0||!dead)return;deathFxOff();showEnd('Dévoré','Vague '+wave+', '+kills+' zombie'+(kills>1?'s':'')+', '+Object.keys(UNL).length+' zone'+(Object.keys(UNL).length>1?'s':'')+' ouverte'+(Object.keys(UNL).length>1?'s':'')+'. +'+gain+' pièces pour les skins.'+(better?' Nouveau record !':' Record : '+best+'.'))},2300)}
    else{var place=aliveCount()+1,bb=PP.store('fps-br');if(!bb||place<bb)PP.store('fps-br',place);showEnd('Éliminé','Par '+(by||'?')+'. Place : '+place+'e. '+kills+' frag'+(kills>1?'s':'')+'.')}
    hud();
  }
  function showEnd(t,m){if(UI.cd){UI.cd.hidden=true;UI.cd._built=0}var lb0=$('fps-lobby');if(lb0)lb0.hidden=true;if(mode==='zombie'&&!LOBBY){recordRun(false);var lbb=$('fps-lobby');if(!lbb){lbb=document.createElement('button');lbb.type='button';lbb.id='fps-lobby';lbb.className='ghost';lbb.textContent='Retour au lobby';$('fps-ov').querySelector('.row').appendChild(lbb);lbb.addEventListener('click',function(){enterLobby()})}lbb.hidden=coop&&!net.isHost}setTimeout(function(){try{document.dispatchEvent(new CustomEvent('pp-gameover',{detail:'fps'}))}catch(e){}},300);running=false;mobFull(false);cancelAnimationFrame(raf);unlock();$('fps-title').textContent=t;$('fps-msg').textContent=m;$('fps-start').textContent='Rejouer';$('fps-start').hidden=false;$('fps-online').hidden=mode!=='br';$('fps-ov').hidden=false;render()}

  /* ---------- Réseau (battle royale en ligne) ---------- */
  var sendAcc=0;
  function sendState(dt){
    sendAcc-=dt;if(sendAcc>0)return;sendAcc=.045;
    net.relay({g:'fb',ts:Math.round(performance.now()),x:+P.x.toFixed(2),z:+P.z.toFixed(2),y:+P.y.toFixed(2),yw:+P.yaw.toFixed(3),pt:+P.pitch.toFixed(2),hp:Math.ceil(P.hp),al:dead?0:(P.down?2:1),w:P.gun,c:+(P.crouch||0).toFixed(2),am:aiming?1:0,sl:P.slide>0?1:0,sk:skins.ch,em:P.emote?P.emote.id+1:0,afk:P.afk?1:0,n:net.me.name,sh:P.shotN,k:kills,mh:maxHp(),r:round?round.n:0});
    if(coop&&auth){zAcc-=.045;if(zAcc<=0){zAcc=.066;net.broadcast({t:'zc-s',md:modeMsg(),w:wave,wl:waveLeft,wt:+waveT.toFixed(1),z:ents.filter(function(e){return e.kind==='z'&&e.alive}).map(function(e){return [e.id,e.vk||e.type,+e.x.toFixed(2),+e.z.toFixed(2),+e.yaw.toFixed(2),e.mvF?1:0,e.atk>0?1:0,e.rise<1?+e.rise.toFixed(2):1,+Math.max(0,Math.min(1,e.hp/(e.max||1))).toFixed(3),e.boss||0,e.act||0,+(e.y||0).toFixed(2),e.shield>0?1:0]})})}}
    if(auth&&!coop){stateAcc-=.066;if(stateAcc<=0){stateAcc=.1;net.broadcast({t:'fb-s',r:round?round.n:0,z:[+zone.x.toFixed(1),+zone.z.toFixed(1),+zone.r.toFixed(1),+zone.target.toFixed(1),+zone.t.toFixed(1)],b:ents.filter(function(e){return e.kind==='b'}).map(function(e){return [e.i,+e.x.toFixed(2),+e.z.toFixed(2),+e.yaw.toFixed(2),Math.ceil(e.hp),e.alive?1:0,e.flash>0?1:0]})})}}
  }
  var stateAcc=0;
  function hostRound(){
    var seed=(Math.random()*1e9)|0,maps=Object.keys(MAPS);
    round={n:(round?round.n:0)+1,seed:seed,map:maps[(round?round.n:0)%3],phase:'play',t0:performance.now()};
    /* en salon entre potes : pas de bots dès qu'on est au moins 2 (quelques bots seulement si tu es seul) */
    var nb=0;
    var msg={t:'fb-round',n:round.n,seed:seed,map:round.map,nb:nb};
    net.broadcast(msg);startRound(msg);
  }
  function startRound(m){
    mapId=m.map;mode='br';round={n:m.n,seed:m.seed,map:m.map,phase:'play',t0:performance.now()};
    reset(m.seed);center('');
    var R=rng(m.seed+3),sl=Math.max(0,net.slot(net.me.id));
    for(var i=0;i<m.nb;i++){var c=cellC(OPEN[Math.floor(R()*OPEN.length)]);addBot(i,c.x,c.z)}
    var side=OPEN.slice().sort(function(a,b){return cellC(a).x-cellC(b).x}),q=Math.max(1,Math.floor(side.length*.22)),pool=myTeam()?side.slice(-q):side.slice(0,q);var sp=cellC(pool[Math.floor(rng(m.seed+11+sl*97)()*pool.length)]);P.x=sp.x;P.z=sp.z;
    Object.keys(remotes).forEach(function(k){var r=remotes[k];r.al=1;r.dieT=0;r.buf=[]});
    if(online){P.guns.rifle={mag:30,res:120};if(P.inv.indexOf('rifle')<0)P.inv.push('rifle');P.gun='rifle';P.vx=P.vz=0;P.cdShown=-1;setViewGun()}
    $('fps-ov').hidden=true;if(PP.cur()!=='fps'){running=false;hud();return}running=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);sfx.play('go');addFeed('Manche '+m.n+' · '+MAPS[m.map]);center('TU ES '+(myTeam()?'BLEU':'ROUGE')+' · ROUGE '+TSC[0]+' – '+TSC[1]+' BLEU');setTimeout(function(){if(round&&round.n===m.n&&round.phase==='play')center('')},2500);hud();
  }
  /* v64 : un dernier message d'un joueur déjà parti ne fait plus réapparaître un perso fantôme */
  var goneIds={};function forget(k){goneIds[k]=performance.now()}
  function remote(id,d){var r=remotes[id];if(!r&&goneIds[id]&&performance.now()-goneIds[id]<15000)return null;if(!r){r=remotes[id]={id:id,kind:'p',x:d.x,z:d.z,tx:d.x,tz:d.z,yaw:0,al:1,n:d.n||'?',sk:0,m:null};}return r}
  net.on(function(m,from){
    if(!online)return;
    if(m.t==='rel'&&m.d){var d=m.d,id=m.from;
      if(d.g==='fb'){if(round&&d.r!==round.n){if(remotes[id])remotes[id].al=0;return}var r=remote(id,d);if(!r)return;r.seen=performance.now();r.tx=d.x;r.tz=d.z;r.ty=d.y;r.tyaw=d.yw;fbIn(r,d);if(!d.al&&r.al){r.dieT=1.1}r.hp=d.hp;r.al=d.al;r.kz=d.k||0;r.mh=d.mh||100;r.cr=d.c||0;r.am=d.am;r.sl=d.sl;r.n=(d.n||'?')+(d.afk?(coop?' (absent)':' (bot)'):'');r.sk=d.sk||0;if((d.em||0)!==(r.em||0)){r.em=d.em||0;r.emT=0}if(d.sh!==r.sh){if(r.sh!==undefined){if(Math.hypot(r.x-P.x,r.z-P.z)<40)sfx.play('shoot');r.fireT=.08;remoteTracer(r)}r.sh=d.sh}r.w=d.w}
      if(d.g==='fbhit'&&d.to===net.me.id&&!dead){hurt(d.d,d.by,d.x,d.z)}
      if(d.g==='fbaway'){if(remotes[id]){remotes[id].al=0;remotes[id].dieT=0}return}
      if(d.g==='fbdie'){var who=(remotes[id]&&remotes[id].n)||'?';if(remotes[id]){if(remotes[id].al)remotes[id].dieT=1.1;remotes[id].al=0}addFeed((d.by?d.by+' a éliminé ':'')+who);if(d.by===net.me.name){kills++;sfx.play('kill');hud()}}
      if(d.g==='fbloot')removeItem(d.i);
      if(d.g==='fchat')chatAdd(d.n||'?',d.t,false);
      return}
    if(m.t==='fb-round'&&!net.isHost){startRound(m);return}
    if(m.t==='fb-end'&&!net.isHost&&round){round.phase='end';if(m.sc)TSC=m.sc;endRound(m.w,m.wt);return}
    if(m.t==='fb-feed'&&!net.isHost){addFeed(m.txt);return}
    if(m.t==='fb-dmg'&&!dead){hurt(m.d,m.by);return}
    if(m.t==='fb-s'&&!net.isHost&&round&&m.r===round.n){
      zone=zone||{};zone.x=m.z[0];zone.z=m.z[1];if(zone.r==null)zone.r=m.z[2];zone.r+=(m.z[2]-zone.r)*.5;zone.target=m.z[3];zone.t=m.z[4];
      m.b.forEach(function(s){var b=ents.filter(function(e){return e.kind==='b'&&e.i===s[0]})[0];if(!b)return;b.tx=s[1];b.tz=s[2];b.yaw=s[3];b.hp=s[4];if(b.alive&&!s[5]){b.alive=false;b.dieT=1.2}if(s[6]&&Math.hypot(b.x-P.x,b.z-P.z)<30)sfx.play('shoot')});
      return}
    if(net.isHost){
      if(m.t==='fb-hit'){var b=ents.filter(function(e){return e.kind==='b'&&e.i===m.b})[0];if(b&&b.alive){var was=b.alive;damageEnt(b,m.d,m.by,false);if(was&&!b.alive){var pid=from;net.to(pid,{t:'fb-kill'})}}return}
      if(m.t==='fb-hello'){if(round)net.to(from,{t:'fb-round',n:round.n,seed:round.seed,map:round.map,nb:ents.filter(function(e){return e.kind==='b'}).length});return}
      if(m.t==='players'&&running){var ids=m.players.map(function(p){return p.id});Object.keys(remotes).forEach(function(k){if(ids.indexOf(k)<0){depLeft(k,remotes[k].n);if(remotes[k].m)scene.remove(remotes[k].m);forget(k);delete remotes[k]}});return}
      if(m.t==='left'){if(remotes[m.id]){depLeft(m.id,remotes[m.id].n);if(remotes[m.id].m)scene.remove(remotes[m.id].m);sys((remotes[m.id].n||'Un joueur')+' est parti');forget(m.id);delete remotes[m.id]}return}
    }else{
      if(m.t==='fb-kill'){kills++;sfx.play('kill');hud();return}
      if(m.t==='players'){var ids2=m.players.map(function(p){return p.id});Object.keys(remotes).forEach(function(k){if(ids2.indexOf(k)<0){depLeft(k,remotes[k].n);if(remotes[k].m&&scene)scene.remove(remotes[k].m);forget(k);delete remotes[k]}});return}
      if(m.t==='closed'){online=false;running=false;cancelAnimationFrame(raf);showEnd('Partie terminée','L\'hôte a fermé le serveur. Clique sur « Partie en ligne » pour en trouver ou en créer un autre.')}
    }
  });
  net.on(function(m){if(m.t==='players'&&online&&net.isHost){var known=Object.keys(remotes);m.players.forEach(function(p){if(p.id!=='host'&&known.indexOf(p.id)<0&&!seenJoin[p.id]){seenJoin[p.id]=1;sys(p.name+' a rejoint la partie');if(running)net.to(p.id,{t:'launch',game:'fps'})}})}});
  var seenJoin={};
  /* Partie en ligne façon serveur : on rejoint le premier serveur de battle royale ouvert, sinon on en crée un */
  function goOnline(){
    var name=PP.myName()||('Joueur'+(100+Math.random()*900|0));PP.setName(name);
    var btn=$('fps-online');btn.disabled=true;btn.textContent='Recherche d\'un serveur…';
    if(PP.lobby)PP.lobby.refresh();
    setTimeout(function(){
      var l=[];
      function done(){btn.disabled=false;btn.textContent='Partie en ligne'}
      if(net.inRoom()&&!net.isHost){done();beginOnline();return}
      if(net.inRoom()&&net.isHost&&PP.setRoomGame){done();PP.setRoomGame('fps-br');beginOnline();return}
      if(l.length){
        net.join(l[0].code,name,function(err){done();if(err){PP.toast('Serveur plein ou fermé, on en crée un','warn');hostServer();return}PP.toast('Serveur '+l[0].code+' rejoint','ok');beginOnline()});
      }else hostServer();
      function hostServer(){net.host(name,function(err,code){done();if(err){PP.toast(err,'warn');return}if(PP.setRoomGame)PP.setRoomGame('fps-br');PP.toast('Salon '+code+' créé : donne ce code à tes potes (bouton salon en haut)','ok');beginOnline()})}
    },1600);
  }
  function beginOnline(){
    online=true;auth=net.isHost;mode='br';remotes={};TSC=[0,0];UI.chat.hidden=false;UI.log.innerHTML='';sys('Appuie sur T pour écrire dans le chat');lock();
    if(auth)hostRound();else{$('fps-title').textContent='Connexion au serveur';$('fps-msg').textContent='On attend la manche en cours.';$('fps-start').hidden=true;net.send({t:'fb-hello'})}
  }

  /* ---------- Rendu ---------- */
  var sway={x:0,y:0},mouseDX=0,mouseDY=0;
  /* zone visible : grand mur lumineux qui se resserre + cercle au sol + écran rouge quand on est dehors */
  var zoneW=null,zoneG=null;
  function drawZone(){
    if(!(mode==='zombie'&&MST&&MST.k==='push'&&!LOBBY)||!zone||zone.r==null){if(UI.zoneFx)UI.zoneFx.style.opacity=0;if(zoneW)zoneW.visible=zoneG.visible=false;return}
    if(!zoneW||zoneW.parent!==scene){var c=document.createElement('canvas');c.width=64;c.height=256;var g=c.getContext('2d'),gr=g.createLinearGradient(0,256,0,0);gr.addColorStop(0,'rgba(255,90,40,.85)');gr.addColorStop(.35,'rgba(255,60,30,.35)');gr.addColorStop(1,'rgba(255,40,20,0)');g.fillStyle=gr;g.fillRect(0,0,64,256);for(var y=0;y<256;y+=16){g.fillStyle='rgba(255,220,180,.18)';g.fillRect(0,y,64,3)}
      var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(24,1);
      zoneW=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,96,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));zoneW.renderOrder=3;scene.add(zoneW);
      zoneG=new THREE.Mesh(new THREE.RingGeometry(.985,1,128),new THREE.MeshBasicMaterial({color:0xff5030,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));zoneG.rotation.x=-Math.PI/2;scene.add(zoneG)}
    zoneW.visible=zoneG.visible=true;var r=Math.max(1,zone.r);zoneW.scale.set(r,9,r);zoneW.position.set(zone.x,4.5,zone.z);zoneW.material.map.offset.y-=.004;zoneW.material.map.offset.x+=.0006;zoneG.scale.set(r,r,1);zoneG.position.set(zone.x,.04,zone.z);
    var out=P&&Math.hypot(P.x-zone.x,P.z-zone.z)>zone.r;if(UI.zoneFx)UI.zoneFx.style.opacity=out?.55+Math.sin(performance.now()/180)*.15:0;
  }
  /* v64 : 0 = détaillé, 1 = loin (sans petits morceaux), 2 = très loin (en plus, pas d'ombre) */
  function zLod(){if(!cam)return;var zs=[];for(var i=0;i<ents.length;i++){var e=ents[i];if(e.kind==='z'&&e.m&&e.m.userData.det)zs.push(e)}
    var many=zs.length>14,d1=many?9:15,d2=many?18:28,cx=cam.position.x,cz=cam.position.z;
    zs.forEach(function(e){var u=e.m.userData,d=Math.hypot(e.x-cx,e.z-cz),lv=d>d2?2:d>d1?1:0;if(lv===u.lod)return;
      if((lv>0)!==(u.lod>0))u.det.forEach(function(o){o.visible=lv===0});
      if((lv>1)!==(u.lod>1))u.main.forEach(function(o){o.castShadow=lv<2});u.lod=lv;if(u.detail)u.detail(lv)})}

  /* v105 : point faible : la tête du zombie que tu vises s'allume en rouge, pour viser la tête plus facilement */
  /* objet « tête » touché : la pièce marquée tête, ou n'importe quelle pièce du groupe tête du zombie (mâchoire, yeux, cheveux…) */
  function headOf(o){var q=o;while(q){if(q.userData.head)return q;var par=q.parent;if(par&&par.userData&&par.userData.parts&&par.userData.parts.head===q)return q;if(q.userData.ent)break;q=par}
    var m=o;while(m&&!m.userData.ent)m=m.parent;var hp=m&&m.userData.parts&&m.userData.parts.head;if(hp){var r=o;while(r&&r!==m){if(r===hp)return hp;r=r.parent}}return null}
  var HL=null,hlT=0,hlRay=new THREE.Raycaster(),hlV=new THREE.Vector2(0,0);
  function aimHead(dt){if(!cam||!P||dead||mode!=='zombie'){if(HL&&HL.parent)HL.parent.remove(HL);return}hlT-=dt;if(hlT>0)return;hlT=.05;
    if(!HL){HL=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xff2a14,transparent:true,opacity:.32,depthWrite:false}));HL.raycast=function(){};HL.renderOrder=3}
    var tl=[];ents.forEach(function(e){if(e.alive&&e.kind==='z'&&e.m&&!e.untarget&&Math.hypot(e.x-P.x,e.z-P.z)<70)tl.push(e.m)});var hit=null;
    if(tl.length){hlRay.setFromCamera(hlV,cam);hlRay.far=80;var hs=hlRay.intersectObjects(tl,true);if(hs.length){var o=hs[0].object,ho=o!==HL?headOf(o):null;if(ho){var hw=hlRay.intersectObjects(solidMeshes,false);if(!hw.length||hw[0].distance>hs[0].distance)hit=ho}}}
    if(!hit){if(HL.parent)HL.parent.remove(HL);return}
    var sk=hit.userData.head&&hit.geometry?hit:null;if(!sk)hit.traverse(function(q){if(!sk&&q.userData.head&&q.geometry)sk=q});if(!sk&&hit.geometry)sk=hit;if(!sk){if(HL.parent)HL.parent.remove(HL);return}
    if(HL.parent!==sk){if(HL.parent)HL.parent.remove(HL);if(!sk.geometry.boundingSphere)sk.geometry.computeBoundingSphere();var bs=sk.geometry.boundingSphere;HL.position.copy(bs.center);HL.scale.setScalar(bs.radius*1.12);sk.add(HL)}
    HL.material.opacity=.2+Math.sin(performance.now()/90)*.06}
  function render(){ghostStep();try{aimHead(.016)}catch(er){}zBars();
    if(!R3||!scene||!P)return;
    try{zLod()}catch(e){}
    if(flickMat){var fk=performance.now()%2600;flickMat.color.setScalar(fk<120||(fk>300&&fk<360)||Math.random()<.02?.12:1)}
    var aT=P.aimT||0,bob=Math.sin(P.bob)*.05*(1-aT*.7),fov=PP.settings.fov+(GUNS[P.gun].zoom-PP.settings.fov)*aT+(P.slide>0?8:0);
    cam.fov+=(pfov(fov)-cam.fov)*.25;cam.updateProjectionMatrix();
    P.landT=Math.max(0,(P.landT||0)-.016*5);P.roll=(P.roll||0)+(((P.slide>0)?-.07:0)-(P.roll||0))*.15;
    shakeT=Math.max(0,shakeT-.016);var sk=shakeT*.25;/* v105 : vraie chute quand on meurt : on tombe sur le côté, la vue rebondit au sol et bascule */
    var DA=deathCam();cam.position.set(P.x+(Math.random()-.5)*sk+DA.x,EYE-(P.crouch||0)*.75+P.y+(dead||P.down?DA.y:bob)-P.landT*.08+(Math.random()-.5)*sk,P.z+DA.z);cam.rotation.set(P.pitch+P.kick*.5+(P.dTilt||0)+DA.p,P.yaw,DA.r+P.roll+(Math.random()-.5)*sk*.3);
    if(dead&&online&&performance.now()-(P.deathS||0)>1800){var mate=null;Object.keys(remotes).forEach(function(k){var r=remotes[k];if(!mate&&r.al===1&&r.m&&(coop||teamOf(k)===myTeam()))mate=r});if(mate){cam.position.set(mate.x+Math.sin(mate.yaw)*3.2,2.9,mate.z+Math.cos(mate.yaw)*3.2);cam.lookAt(mate.x,1.6,mate.z);UI.top.textContent='TU REGARDES '+String(mate.n).toUpperCase()+(coop?' · TU REVIENS À LA PROCHAINE VAGUE':' · ROUGE '+TSC[0]+' – '+TSC[1]+' BLEU')}}
    if(P.emote&&!dead){if(!selfM){try{selfM=PP.perso.build(PP.perso.get())}catch(e){selfM=human(CH_SKINS[skins.ch].c,0xe0b48f,{gun:false})}}if(selfM.parent!==scene)scene.add(selfM);selfM.visible=true;selfM.position.set(P.x,P.y,P.z);selfM.rotation.set(0,P.yaw,0);emotePose(selfM.userData.parts,P.emote.id,P.emote.t);var oa=P.yaw+Math.sin(P.emote.t*.45)*.7,od=3.6-Math.min(.5,P.emote.t*.1);for(var cd=.6;cd<=od;cd+=.2){if(solid(P.x-Math.sin(oa)*cd,P.z-Math.cos(oa)*cd)){od=Math.max(.9,cd-.45);break}}cam.position.set(P.x-Math.sin(oa)*od,1.75+P.y,P.z-Math.cos(oa)*od);cam.lookAt(P.x,1.1+P.y,P.z)}else if(selfM)selfM.visible=false;
    drawZone();
    R3.clear();R3.render(scene,cam);
    var OPk=OPTIC[P.gun],sc=(OPk==='sniper'&&aT>.85&&fov<30)||(OPk==='scope'&&aT>.93);UI.scope.classList.toggle('on',!!sc);if(UI.scope.dataset.k!==OPk){UI.scope.dataset.k=OPk||'';UI.scope.classList.add('v2');UI.scope.innerHTML=scopeSvg(OPk)}UI.cross.style.opacity=dead?0:Math.max(0,1-aT*2.2);if(!UI.ads&&UI.cross.parentNode){UI.ads=document.createElement('div');UI.ads.className='fps-adsdot';UI.cross.parentNode.appendChild(UI.ads)}if(UI.ads)UI.ads.style.opacity=0;
    if(viewGun)viewGun.visible=!P.drink;if(P.drink&&!dead){drinkStep();R3.clearDepth();R3.render(vscene,vcam)}else if(drinkG&&drinkG.visible){drinkG.visible=false;P.drink=0}
    if(viewGun)upPulse(viewGun.userData.gun);
    if(viewGun&&!sc&&!dead&&!P.emote&&!P.drink){
      /* visée : l'arme glisse au centre, le viseur pile sur la ligne de tir */
      var GDv=GUNS[P.gun],AD=viewGun.userData.ads||{},hx=.15,hy=-.115,hz=-.36,adY=AD.ed?-AD.y*VS:-GDv.sight*VS-.036,adZ=AD.ed?-AD.ed-AD.z*VS:-.47,ax=hx+(0-hx)*aT,ay=hy+(adY-hy)*aT,az=hz+(adZ-hz)*aT,mvA=1-aT*.92;
      P.drawT=Math.max(0,(P.drawT||0)-.016*4);
      viewGun.position.set(ax+Math.cos(P.bob*.5)*.012*mvA,ay+Math.abs(Math.sin(P.bob*.5))*.015*mvA-P.drawT*.25-(P.slide>0?.03:0)-P.landT*.03,az+P.kick*.6*(1-aT*.5));
      sway.x+=(-mouseDX*.0006*mvA-sway.x)*.15;sway.y+=(mouseDY*.0006*mvA-sway.y)*.15;mouseDX*=.6;mouseDY*=.6;
      var rp=P.rel>0?1-P.rel/(P.relMax||GUNS[P.gun].rel):0,rs=Math.sin(rp*Math.PI);
      viewGun.position.x+=sway.x;viewGun.position.y+=sway.y;
      var G=viewGun.userData.gun,ud=G?G.userData:{};
      P.fireT=Math.max(0,(P.fireT||0)-.016*8);P.pumpT=Math.max(0,(P.pumpT||0)-.016*3);P.boltT=Math.max(0,(P.boltT||0)-.016*2.4);
      function reset(o){if(o){o.position.copy(o.userData.p0);o.rotation.copy(o.userData.r0);o.visible=true}}
      ['slide','mag','pump','bolt'].forEach(function(k){reset(ud[k])});
      if(ud.slide)ud.slide.position.z+=P.fireT*.06;
      if(ud.pump&&P.pumpT>0&&P.pumpT<1.4){var pk=Math.sin((1.4-P.pumpT)/1.4*Math.PI);ud.pump.position.z+=pk*.14}
      if(ud.bolt&&P.boltT>0&&P.boltT<1.4){var bk=(1.4-P.boltT)/1.4;ud.bolt.rotation.z=Math.sin(Math.min(1,bk*2)*Math.PI/2)*1.2*(bk<.5?1:Math.max(0,1-(bk-.5)*2)*1);ud.bolt.position.z+=Math.sin(bk*Math.PI)*.07}
      var rot=[P.kick*1.2,sway.x*2,0],dy=0,dz=0;
      if(P.rel>0){var R0=rp;
        if(R0<.22){var a1=R0/.22;rot[0]-=a1*.25;rot[2]+=a1*.6;dy-=a1*.02}
        else if(R0<.78){rot[0]-=.25;rot[2]+=.6;dy-=.02;
          if(P.gun==='shotgun'){var sh=(R0-.22)/.56*4;dy+=Math.abs(Math.sin(sh*Math.PI))*.03;if(Math.floor(sh)!==P.relSnd){P.relSnd=Math.floor(sh);A.rel(4)}}
          else if(ud.mag){var mm=(R0-.22)/.56;if(mm<.45){ud.mag.position.y-=mm/.45*.35;if(P.relSnd===0&&mm>.1){P.relSnd=1;A.rel(1)}}else{var mi=(mm-.45)/.55;ud.mag.position.y-=(1-mi)*.35;if(P.relSnd===1&&mi>.9){P.relSnd=2;A.rel(2)}}}
          else if(ud.drum&&P.relSnd===0){P.relSnd=1;A.rel(1)}}
        else{var a3=(R0-.78)/.22,e3=1-Math.pow(1-a3,3);rot[0]-=.25*(1-e3);rot[2]+=.6*(1-e3);dy-=.02*(1-e3);
          if(ud.slide)ud.slide.position.z+=Math.sin(a3*Math.PI)*.07;if(ud.pump)ud.pump.position.z+=Math.sin(a3*Math.PI)*.14;if(ud.bolt){ud.bolt.rotation.z=Math.sin(a3*Math.PI)*1.2;ud.bolt.position.z+=Math.sin(a3*Math.PI)*.07}
          if(P.relSnd<3&&a3>.4){P.relSnd=3;A.rel(3)}}}
      /* main gauche qui va chercher le chargeur pendant la recharge */
      var LH=viewGun.userData.lh;if(LH){LH.position.copy(viewGun.userData.lh0);if(P.rel>0&&ud.mag&&GUNS[P.gun].hg){var w0=rp<.15?rp/.15:rp>.85?(1-rp)/.15:1,mp=ud.mag.position;LH.position.x+=(mp.x-.02-LH.position.x)*w0;LH.position.y+=(mp.y-.08-LH.position.y)*w0;LH.position.z+=(mp.z+.03-LH.position.z)*w0}}
      if(ud.drum){P.drumT=Math.max(0,(P.drumT||0)-.016*4);ud.drum.rotation.y=(P.shotN||0)*1.047-P.drumT*1.047}
      if(ud.spin){P.spinV=(P.spinV||0)+((mouseDown?1:0)-(P.spinV||0))*.08;ud.spin.rotation.z+=P.spinV*.75}
      if(ud.tip)ud.tip.scale.setScalar(1+Math.sin(performance.now()/120)*.15+P.fireT*.8);
      rot[2]+=P.slide>0?.35*(1-aT):0;rot[0]-=P.drawT*.6;if(P.upFx>0){P.upFx=Math.max(0,P.upFx-.016*.75);var uu=Math.sin((1-P.upFx)*Math.PI);rot[2]-=uu*.95;rot[1]+=uu*.55;rot[0]+=uu*.15;dy+=uu*.05;dz-=uu*.06}if(AD.ed){rot[0]*=1-aT*.55;rot[1]*=1-aT*.8;rot[2]*=1-aT*.85}
      viewGun.position.y+=dy;viewGun.position.z+=dz;viewGun.rotation.set(rot[0],rot[1],rot[2]);
      if(viewGun.userData.core)viewGun.userData.core.material.opacity*=.45;
      var spr=1+P.kick*3.5+(isMoving()?.35:0)+(P.y>0?.5:0)+(keys.SH&&isMoving()?.4:0)-(P.crouch>.5&&P.slide<=0?.2:0);UI.cross.style.setProperty('--g',(4+spr*6).toFixed(1)+'px');UI.cross.style.transform='translate(-50%,-50%)';
      R3.clearDepth();R3.render(vscene,vcam);
    }
    muzzle&&(muzzle.material.opacity*=.5);muzzleL.intensity*=.5;
    drawMini();
  }
  function mobFull(on){if(!touchUI)return;var st=cv.parentNode;if(st.classList.contains('ft-full')!==!!on){st.classList.toggle('ft-full',!!on);document.body.classList.toggle('ft-lock',!!on);setTimeout(function(){fitRes(true)},80)}}
  function loop(t){var raw=last?Math.min(.3,(t-last)/1000):0,dt=Math.min(.05,raw);last=t;if(running){mobFull(true);if(++resN%90===0)fitRes();
      /* à la souris, le jeu ne tourne que si la souris est bien capturée : sinon il attend un clic dans l'image (la souris ne peut plus « sortir » en pleine partie) */
      var hold=DESK&&!window.PP_NOHOLD&&!online&&!shopOpen&&!invOpen&&!lbOpen&&!chatOpen&&!dead&&document.pointerLockElement!==cv&&!FL.inn;if(hold!==lastHold){lastHold=hold;$('fps-lockhint').hidden=!hold||paused;if(hold){keys={};mouseDown=false}}
      if(cdT>0){if(!hold&&!paused)stepCountdown(raw)}
      else if((!paused||online)&&!shopOpen&&!(invOpen&&!online)&&!hold){/* v64 : PC lent : on fait plusieurs petits pas au lieu de ralentir tout le jeu */var rem=Math.min(.2,raw),n=0;if(!(rem>1e-4))step(dt);else while(rem>1e-4&&n<4&&running){var st=Math.min(.05,rem);step(st);rem-=st;n++}}if(running)render();raf=requestAnimationFrame(loop)}}

  /* v64 : onglet caché pendant une partie en ligne : le navigateur arrête l'affichage, mais on continue à faire avancer
     la partie (chef : zombies et vagues ; invité : dégâts, chute, envoi de sa position), environ une fois par seconde */
  var bgLast=0;
  setInterval(function(){
    if(!document.hidden||!running||!online||!P||PP.cur()!=='fps'){bgLast=0;return}
    var now=performance.now(),el=bgLast?Math.min(1,(now-bgLast)/1000):0;bgLast=now;last=0;
    if(cdT>0){stepCountdown(el);return}
    var n=0;while(el>1e-4&&n<20&&running){var st=Math.min(.05,el);try{step(st)}catch(e){console.error(e);break}el-=st;n++}
  },200);
  /* ---------- Entrées ---------- */
  /* la moindre touche, clic ou mouvement de souris sur la page te sort du mode AFK */
  ['keydown','mousedown','mousemove','touchstart','wheel'].forEach(function(ev){document.addEventListener(ev,function(){if(PP.cur()==='fps')lastInput=performance.now()},{passive:true,capture:true})});
  /* touches : déplacement par position physique (ZQSD en AZERTY = WASD en QWERTY), armes avec 1–4 sans Maj
     (en AZERTY sur Mac, la touche 1 donne « & » : on lit donc la touche physique), X arme suivante, A/Q arme précédente */
  /* touches : lues par position physique (e.code), donc ZQSD en AZERTY = WASD en QWERTY ; elles se changent dans Paramètres */
  var BIND_DEF={fwd:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',sprint:'ShiftLeft',slide:'KeyC',reload:'KeyR',use:'KeyE',next:'KeyX',prev:'KeyQ',map:'KeyM'};
  function B(){var b=PP.settings&&PP.settings.binds||{};return Object.assign({},BIND_DEF,b)}
  function action(e){var b=B(),c=e.code||'';for(var a in b)if(b[a]===c)return a;
    /* v76 : les flèches tournent la caméra (jouable au pavé tactile sans la souris) */
    if(c==='ShiftRight'&&b.sprint==='ShiftLeft')return 'sprint';if((c==='ControlLeft'||c==='ControlRight')&&b.slide==='KeyC')return 'slide';
    if(b.map==='KeyM'&&(e.key||'').toLowerCase()==='m')return 'map';return null}
  var MV={fwd:'F',back:'B',left:'L',right:'R'};
  function fireKey(e){return (e.key||'').toLowerCase()==='a'&&e.code!=='KeyA'&&B().left!==e.code}
  document.addEventListener('keydown',function(e){
    if(PP.cur()!=='fps')return;/* v75 : un chat resté ouvert sans le curseur dedans bloquait tous les déplacements */if(chatOpen){if(document.activeElement===UI.in)return;closeChat()}if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
    var k=e.key.length===1?e.key.toLowerCase():e.key,c=e.code||'',ac=action(e);lastInput=performance.now();
    if(!running)return;
    /* v73 : la souris se recapture avec n'importe quelle touche de jeu, plus besoin de tirer */if(document.pointerLockElement!==cv&&!paused&&!shopOpen&&!invOpen&&!emoteMenu&&k!=="Escape")lock();
    if(codeOpen){e.preventDefault();codeKey(/^Digit|^Numpad[0-9]/.test(c)?c.slice(-1):k);return}
    if(shopOpen&&UI.shop&&UI.shop.hidden)shopOpen=false;
    if(lbOpen){if(k==='Escape'||ac==='use'){e.preventDefault();lbClose();lock()}return}
    if(invOpen){if(k==='Escape'||k==='Tab'){e.preventDefault();invToggle(false)}else if(c==='KeyH'&&!e.repeat)useMed();return}
    if(shopOpen){if(ac==='use'||k==='Escape'){e.preventDefault();closeShop()}else if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();shopMove(k==='ArrowDown'?1:-1)}else if(k==='Enter'){e.preventDefault();var bb=UI.shop.querySelector('.sh2-buy');if(bb)bb.click()}else if(k==='Tab'){e.preventDefault();shopTab={w:'e',e:'u',u:'w'}[shopTab];shopSel=null;UI.shop.innerHTML=shopHtml()}return}
    /* v84 : la touche A (clavier AZERTY) tire aussi */if(fireKey(e)){e.preventDefault();if(!e.repeat&&!dead&&!emoteMenu){mouseDown=true;fire()}return}
    var TK={ArrowLeft:'TL',ArrowRight:'TR',ArrowUp:'TU',ArrowDown:'TD'}[c];if(TK&&!ac){keys[TK]=true;e.preventDefault()}
    if(MV[ac]){keys[MV[ac]]=true;e.preventDefault()}
    if(ac==='sprint')keys.SH=true;if(ac==='jump'){keys.J=true;e.preventDefault()}
    if(ac==='slide'){if(!e.repeat)keys.CT=true;keys.C=true;e.preventDefault()}
    if(ac==='reload')reload();if(ac==='use'&&!e.repeat)keys.E=true;
    /* v64 : les touches fixes (G, B, F, V, 1 à 9) ne marchent que si tu ne leur as pas donné une autre action dans les réglages */
    var free=!ac;
    if(free&&c==='KeyG'&&!e.repeat)dropGun();if(free&&c==='KeyB'&&!e.repeat){bDownT=performance.now();if(P&&P.emote)P.emote=null;else if(!emoteMenu)emoteMenuToggle(true)}
    if(LOBBY&&!lbOpen&&!emoteMenu&&!chatOpen){var dgL=/^(Digit|Numpad)([1-8])$/.exec(c);if(dgL){e.preventDefault();startEmote(+dgL[2]-1);lbEmoBar();return}}
    if(emoteMenu){var dgE=/^(Digit|Numpad)([1-8])$/.exec(c);if(dgE){e.preventDefault();var di=emoPage*WPG+(+dgE[2]-1);if(di<EMOTES.length)startEmote(di);return}if(c==='KeyQ'||c==='KeyA'||c==='ArrowLeft'){e.preventDefault();emoPageGo(-1);return}if(c==='KeyD'||c==='ArrowRight'){e.preventDefault();emoPageGo(1);return}if(k==='Escape'){emoteMenuToggle(false);return}if(k==='Enter'){e.preventDefault();startEmote(emoSel);return}}
    var dg=free&&/^(Digit|Numpad)([1-9])$/.exec(c);if(dg){var si=+dg[2]-1;if(P&&P.inv[si])switchGun(P.inv[si]);e.preventDefault()}
    if(free&&c==='KeyF'&&!e.repeat){e.preventDefault();defPlace()}if(free&&c==='KeyV'&&!e.repeat){e.preventDefault();defCycle()}
    if(ac==='next'&&!e.repeat&&P)cycle(1);if(ac==='prev'&&!e.repeat&&P&&P.prev&&P.guns[P.prev])switchGun(P.prev);
    if(k==='Tab'){e.preventDefault();if(P&&mode==='zombie'&&!e.repeat)invToggle();else if(P)cycle(1)}
    if(free&&c==='KeyH'&&!e.repeat&&mode==='zombie')useMed();
    if(ac==='map'&&!e.repeat)bigMap=!bigMap;
    /* v64 : le chat marche aussi en Zone Morte en équipe */if(k==='Enter'&&online){e.preventDefault();openChat()}
  });
  document.addEventListener('keyup',function(e){if(fireKey(e)){mouseDown=false;return}var ac=action(e);var TK={ArrowLeft:'TL',ArrowRight:'TR',ArrowUp:'TU',ArrowDown:'TD'}[e.code];if(TK)keys[TK]=false;if(e.code==='KeyF'&&!ac&&ghost&&PP.cur()==='fps')ghostDrop();if(e.code==='KeyB'&&emoteMenu&&PP.cur()==='fps'){if(emoSel>=0)startEmote(emoSel);else if(performance.now()-bDownT>260)emoteMenuToggle(false)}if(MV[ac])keys[MV[ac]]=false;if(ac==='sprint')keys.SH=false;if(ac==='slide')keys.C=false});
  PP.fpsBinds={def:BIND_DEF,get:B};
  window.addEventListener('blur',function(){keys={};mouseDown=false;ghostHide()});
  cv.addEventListener('mousedown',function(e){
    lastInput=performance.now();if(!running)return;if(invOpen||shopOpen||lbOpen)return;
    if(document.pointerLockElement!==cv){lock();paused=false;$('fps-lockhint').hidden=true;return}
    if(emoteMenu&&e.button===0){startEmote(emoSel);return}
    if(e.button===0){mouseDown=true;fire()}if(e.button===2){if(P.rel<=0&&!dead)aiming=true}
  });
  document.addEventListener('mouseup',function(e){if(e.button===0)mouseDown=false;if(e.button===2)aiming=false});
  cv.addEventListener('contextmenu',function(e){e.preventDefault()});
  cv.addEventListener('wheel',function(e){if(!running)return;e.preventDefault();if(emoteMenu){emoPageGo(e.deltaY>0?1:-1);return}cycle(e.deltaY>0?1:-1)},{passive:false});
  document.addEventListener('mousemove',function(e){var lk=document.pointerLockElement===cv;if(invOpen||shopOpen||lbOpen){mouseDX=mouseDY=0;return}if(!lk){if(!freeLook(e))return}else if(!P||dead)return;if(emoteMenu){emoMove(e.movementX,e.movementY);return}mouseDX+=e.movementX;mouseDY+=e.movementY;lastInput=performance.now();var s=(aiming?(cam.fov/75)*.0026:.0026)*PP.settings.sens/100;P.yaw-=e.movementX*s;P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch-e.movementY*s*(PP.settings.invY?-1:1)))});
  document.addEventListener('pointerlockchange',function(){if(PP.cur()!=='fps'||!running)return;var l=document.pointerLockElement===cv;$('fps-lockhint').hidden=l||chatOpen;if(!l&&!online&&!chatOpen&&!shopOpen&&!invOpen&&!lbOpen){paused=true;PP.pause(true)}if(l)paused=false;if(shopOpen||invOpen)$('fps-lockhint').hidden=true});
  document.addEventListener('pointerlockerror',function(){lastHold=null});
  document.addEventListener('pp-resume',function(){if(PP.cur()!=='fps'||!running)return;lock();paused=false;lastHold=null});
  /* image nette : le rendu suit la vraie taille de l'écran (plein écran compris) au lieu d'être étiré depuis 960 × 540 */
  function fitRes(force){if(!R3)return;var w=cv.clientWidth||960,q=PP.settings.q,dpr=window.devicePixelRatio||1,pr=q==='haute'?Math.min(2,dpr):q==='basse'?.75:Math.min(1.5,dpr),W2=Math.min(2560,Math.max(480,Math.round(w*pr))),
    /* v66 : téléphone en hauteur : l'image 3D prend tout l'écran en vertical (avant : bande 16:9 au milieu) */
    port=touchUI&&cv.parentNode.classList.contains('ft-full')&&innerHeight>innerWidth*1.1,asp=port?innerWidth/innerHeight:16/9,H2=Math.round(W2/asp);
    var cur=R3.getSize(new THREE.Vector2());if(!force&&Math.abs(cur.x-W2)<8&&Math.abs(cur.y-H2)<8)return;cv.width=W2;cv.height=H2;R3.setPixelRatio(1);R3.setSize(W2,H2,false);
    PORTK=port?Math.min(16/9/asp,1.55):1;if(cam){cam.aspect=W2/H2;cam.updateProjectionMatrix()}if(vcam){vcam.aspect=W2/H2;vcam.fov=pfov(60);vcam.updateProjectionMatrix()}}
  var PORTK=1;function pfov(f){return PORTK===1?f:2*Math.atan(Math.tan(f*Math.PI/360)*PORTK)*180/Math.PI}
  document.addEventListener('pp-settings',function(){fitRes(true)});window.addEventListener('resize',function(){setTimeout(fitRes,60)});document.addEventListener('pp-fs',function(){setTimeout(fitRes,120)});
  var resN=0,DESK=matchMedia('(hover:hover) and (pointer:fine)').matches,lastHold=null;
  function lock(){if(!cv.requestPointerLock||!DESK||document.pointerLockElement===cv)return;
    try{var r=cv.requestPointerLock();if(r&&r.catch)r.catch(function(){lastHold=null})}catch(e){lastHold=null}}
  /* un clic n'importe où sur l'image (même sur le message « clique pour reprendre ») recapture la souris */
  cv.parentNode.addEventListener('mousedown',function(e){if(PP.cur()!=='fps'||!running||shopOpen||invOpen||chatOpen||e.target===cv)return;if(e.target.closest('button,input,.fx-shop'))return;if(document.pointerLockElement!==cv){e.preventDefault();lock();paused=false}});
  function unlock(){if(document.pointerLockElement===cv&&document.exitPointerLock)document.exitPointerLock()}
  /* v82 : pavé tactile : si le navigateur perd le verrouillage de la souris, la caméra suit quand même le curseur
     au-dessus de l'image (et tourne toute seule quand le curseur touche le bord) ; le moindre clic ou touche reverrouille */
  var FL={x:null,y:null,edge:0,inn:false};document.addEventListener('mouseleave',function(){FL.inn=false;FL.edge=0});
  function freeLook(e){if(PP.cur()!=='fps'||!running||!P||dead||paused||shopOpen||invOpen||lbOpen||chatOpen||emoteMenu||!DESK)return false;var r=cv.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){FL.edge=0;FL.inn=false;return false}FL.inn=true;
    var ex=(e.clientX-r.left)/r.width;FL.edge=ex<.06?1:ex>.94?-1:0;return true}
  function freeLookStep(dt){if(!FL.edge||document.pointerLockElement===cv||!P||dead||paused||shopOpen||chatOpen)return;P.yaw+=FL.edge*2.4*dt*(PP.settings.sens||100)/100}
  // tactile : joystick à gauche, on vise en glissant à droite, gros bouton TIR + 3 petits boutons
  var touchUI=null,joy=null,look=null;
  function buildTouch(){
    if(touchUI||!matchMedia('(hover:none)').matches)return;var st=cv.parentNode;touchUI=document.createElement('div');touchUI.className='fps-touch';
    touchUI.innerHTML='<div class="ft-joy"><i></i></div><button type="button" class="ft-fire" data-t="fire">TIR</button><button type="button" class="ft-b ft-aim" data-t="aim">◎</button><button type="button" class="ft-b ft-jump" data-t="jump">⤒</button><button type="button" class="ft-b ft-rel" data-t="rel">R</button><button type="button" class="ft-b ft-quit" data-t="quit">✕</button><button type="button" class="ft-b ft-use" data-t="use">E</button><button type="button" class="ft-b ft-sw" data-t="sw">⇄</button><button type="button" class="ft-b ft-slide" data-t="slide">▼</button><div class="ft-rot">Tourne ton téléphone pour jouer en grand</div>';
    st.appendChild(touchUI);joy=touchUI.querySelector('.ft-joy');
    touchUI.querySelectorAll('[data-t]').forEach(function(b){
      b.addEventListener('touchstart',function(e){e.preventDefault();e.stopPropagation();lastInput=performance.now();var t=b.dataset.t;b.classList.add('on');
        if(t==='fire'){mouseDown=true;fire();var id=e.changedTouches[0].identifier,lx=e.changedTouches[0].clientX,ly=e.changedTouches[0].clientY;b._lk={id:id,x:lx,y:ly}}
        if(t==='quit'){mobFull(false);PP.go('menu');return}if(t==='aim')aiming=!aiming;if(t==='jump')keys.J=true;if(t==='rel')reload();if(t==='use'){if(shopOpen)closeShop();else if(LOBBY){if(lbOpen){lbClose();lock()}else keys.E=true}else if(mode==='zombie')use()}if(t==='sw'&&P)cycle(1);if(t==='slide'){keys.CT=true;keys.C=true}},{passive:false});
      b.addEventListener('touchmove',function(e){var l=b._lk;if(!l||!P)return;for(var i=0;i<e.changedTouches.length;i++){var c=e.changedTouches[i];if(c.identifier!==l.id)continue;var k=(aiming?.0035:.007)*PP.settings.sens/100;P.yaw-=(c.clientX-l.x)*k;P.pitch=Math.max(-1.4,Math.min(1.4,P.pitch-(c.clientY-l.y)*k));l.x=c.clientX;l.y=c.clientY}e.preventDefault()},{passive:false});
      var up=function(e){b.classList.remove('on');if(b.dataset.t==='fire'){mouseDown=false;b._lk=null}if(b.dataset.t==='slide')keys.C=false};b.addEventListener('touchend',up);b.addEventListener('touchcancel',up)});
  }
  function joyAt(x,y){var r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),m=r.width/2;if(d>m){dx*=m/d;dy*=m/d}joy.firstChild.style.transform='translate('+dx+'px,'+dy+'px)';var nx=dx/m,ny=dy/m;keys.F=ny<-.3;keys.B=ny>.3;keys.L=nx<-.3;keys.R=nx>.3;keys.SH=Math.hypot(nx,ny)>.92}
  cv.parentNode.addEventListener('touchstart',function(e){if(PP.cur()!=='fps'||!running)return;lastInput=performance.now();for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(e.target.closest&&e.target.closest('button'))continue;var r=cv.getBoundingClientRect();
      if(joy&&t.clientX<r.left+r.width*.45&&!joy._id){joy._id=t.identifier+1;joyAt(t.clientX,t.clientY)}else if(!look)look={id:t.identifier,x:t.clientX,y:t.clientY}}e.preventDefault()},{passive:false});
  cv.parentNode.addEventListener('touchmove',function(e){if(PP.cur()!=='fps'||!running)return;for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];
      if(joy&&joy._id===t.identifier+1)joyAt(t.clientX,t.clientY);else if(look&&look.id===t.identifier&&P){var k=(aiming?.0035:.007)*PP.settings.sens/100;P.yaw-=(t.clientX-look.x)*k;P.pitch=Math.max(-1.4,Math.min(1.4,P.pitch-(t.clientY-look.y)*k));look.x=t.clientX;look.y=t.clientY}}e.preventDefault()},{passive:false});
  function tEnd(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(joy&&joy._id===t.identifier+1){joy._id=0;joy.firstChild.style.transform='';keys.F=keys.B=keys.L=keys.R=keys.SH=false}if(look&&look.id===t.identifier)look=null}}
  cv.parentNode.addEventListener('touchend',tEnd);cv.parentNode.addEventListener('touchcancel',tEnd);
  pk=PP.held('fps-pad',{},function(k){lastInput=performance.now();if(k==='S'){mouseDown=true;fire()}if(k==='A')aiming=!aiming;if(k==='W')reload()},function(k){if(k==='S')mouseDown=false});

  /* ---------- Menus ---------- */
  var ZINTRO='<span class="zi-tag">Survis aux vagues. Gagne des pièces. Ouvre la carte.</span><span class="zi-grid">'+[['ZQSD','Bouger'],['Clic D','Viser'],['C','Glisser'],['E','Armurerie, portes'],['1-4','Armes'],['Tab','Inventaire'],['M','Carte'],['B','Émotes']].map(function(k){return '<span><kbd>'+k[0]+'</kbd>'+k[1]+'</span>'}).join('')+'</span><span class="zi-boss">Un nouveau boss toutes les '+BOSSW+' vagues</span>';
  var DESC={zombie:'Une carte au hasard en 9 zones. Tue des zombies pour gagner des pièces, ouvre les portes pour agrandir la carte, et achète armes, gilets et munitions à l\'armurerie (E). Glisse en courant avec C ou Ctrl. Armes : 1 à 4, X ou A pour changer.',br:'Toi contre 9 bots sur la carte choisie. Ramasse des armes et sois le dernier debout. Pour jouer avec tes potes, clique sur « Partie en ligne » : ça crée un salon privé, tu leur donnes le code, et c\'est du 2v2 rouge contre bleu, sans bots, manche après manche.'};
  function menu(){
    resetIntro();cdT=0;
    $('fps-title').textContent=mode==='zombie'?'Zombies':'Battle royale';if(mode==='zombie'){$('fps-msg').className='fps-zintro';$('fps-msg').innerHTML=ZINTRO}else{$('fps-msg').className='';$('fps-msg').textContent=DESC[mode]}$('fps-start').textContent=mode==='zombie'?T('Jouer'):T('Jouer contre les bots');$('fps-start').hidden=false;$('fps-online').hidden=mode!=='br';$('fps-ov').hidden=false;
    $('fps-modes').querySelectorAll('.mode').forEach(function(x){x.classList.toggle('on',x.dataset.m===mode)});
    $('fps-maps').querySelectorAll('.mode').forEach(function(x){x.classList.toggle('on',x.dataset.map===mapId)});
    if(reset())render();
  }
  $('fps-modes').addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b||running||introBusy)return;mode=b.dataset.m;menu()});
  $('fps-maps').addEventListener('click',function(e){var b=e.target.closest('[data-map]');if(!b||running||online)return;mapId=b.dataset.map;menu()});
  $('fps-online').addEventListener('click',function(){mode='br';goOnline()});
  function start(){
    mode='zombie';if(!LOBBY&&!introBusy&&!running){if(quick())return;enterLobby();return}
    if(introBusy||!init())return;if(coop&&!net.isHost)return;introBusy=true;online=coop;mobFull(true);auth=true;overSent=false;if(UI.chat){UI.chat.hidden=!coop;if(coop){UI.log.innerHTML='';sys('Appuie sur Entrée pour écrire à ton équipe')}}
    /* 1. tirage de la carte (roulette) */
    var row=$('fps-ov').querySelector('.row'),msg=$('fps-msg'),maps=Object.keys(MAPS),target=PP.pick(maps),steps=12+Math.floor(Math.random()*3),i0=Math.floor(Math.random()*maps.length),n=0;
    row.hidden=true;$('fps-skins').hidden=true;$('fps-title').textContent='Tirage de la carte';msg.className='fps-roll';
    (function spin(){if(!introBusy)return;var m=maps[(i0+n)%maps.length];msg.textContent=MAPS[m];
      if(n>=steps&&m===target){msg.classList.add('done');A.buy();mapId=m;reset();render();setTimeout(pickDiff,700);return}
      A.tick(420+n*30);n++;setTimeout(spin,45+n*n*1.5)})();
  }
  /* 2. choix de la difficulté */
  var introBusy=false,cdT=0,cdShown=0,cdRoll=0;
  function pickDiff(){
    if(!introBusy)return;var ov=$('fps-ov'),box=$('fps-diff');
    if(!box){box=document.createElement('div');box.id='fps-diff';box.className='fps-diff';ov.appendChild(box);box.addEventListener('click',function(e){var b=e.target.closest('[data-d]');if(!b||!introBusy)return;diff=b.dataset.d;try{localStorage.setItem(PP.key('fps-diff'),diff)}catch(e2){}box.hidden=true;begin()})}
    $('fps-title').textContent=mapName(mapId);$('fps-msg').className='';$('fps-msg').textContent='Choisis la difficulté';
    box.innerHTML=Object.keys(DIFF).map(function(k){var d=DIFF[k];return '<button type="button" class="mode'+(k===diff?' on':'')+'" data-d="'+k+'"><b>'+d.n+'</b><span>'+d.d+'</span></button>'}).join('')+(function(){var wb=ZT[weekBoss()],ns=nextSunday();return '<p class="fps-wboss"><small>Un nouveau boss toutes les '+BOSSW+' vagues · toutes difficultés</small><b>Vague '+BOSSW+' : '+wb.n+'</b><span>'+wb.d.replace(/\.?$/,'.')+' Puis '+ZT[weekBoss(1)].n+' à la vague '+(BOSSW*2)+', '+ZT[weekBoss(2)].n+' à la '+(BOSSW*3)+'…</span><em>La rotation change le dimanche '+ns.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})+'</em></p>'})();box.hidden=false;
  }
  /* 3. décompte de 3 secondes, puis la partie commence */
  var LASTRUN=null;
  /* v64 : « Recommencer » relance la même carte et la même difficulté, sans roulette */
  function quick(){if(!LASTRUN||mode!=='zombie'||introBusy||running||!init())return false;if(coop&&!net.isHost)return false;
    introBusy=true;online=coop;mobFull(true);auth=true;overSent=false;if(UI.chat){UI.chat.hidden=!coop;if(coop){UI.log.innerHTML='';sys('Appuie sur Entrée pour écrire à ton équipe')}}
    $('fps-skins').hidden=true;mapId=LASTRUN.map;if(DIFF[LASTRUN.diff])diff=LASTRUN.diff;LOBBY=false;lobbyClear();if(LASTRUN.zm)ZMODE=LASTRUN.zm;runSaved=false;reset();modeInit();render();begin();return true}
  /* v107 : miniatures 3D préparées en tâche de fond → l'inventaire et l'armurerie s'ouvrent sans à-coup */
  function thumbWarm(){if(mode!=='zombie')return;var q=[];Object.keys(GUNS).forEach(function(k){q.push([k,0])});if(P&&P.inv)P.inv.forEach(function(k){var l=P.up&&P.up[k]||0;if(l)q.unshift([k,l]);if(l<3)q.push([k,l+1])});
    var ric=window.requestIdleCallback||function(f){return setTimeout(function(){f({timeRemaining:function(){return 8}})},120)};
    (function nx(){if(!q.length)return;ric(function(dl){while(q.length&&dl.timeRemaining()>6){var it=q.shift();gunThumb(it[0],it[1])}setTimeout(nx,60)},{timeout:1500})})()}
  function begin(){setTimeout(thumbWarm,2500);
    introBusy=false;if(mode==='zombie')LASTRUN={map:mapId,diff:diff,zm:ZMODE};var ov=$('fps-ov');ov.querySelector('.row').hidden=false;
    if(mode==='br'){round={n:1,seed:0,map:mapId,phase:'play',t0:performance.now()};for(var i=0;i<9;i++){var s=spawnFar(14);addBot(i,s.x,s.z)}}
    if(mode==='zombie')P.pts=D().pts;
    ov.hidden=true;running=true;paused=false;last=0;lastHold=null;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);lock();center('');
    cdT=3.2+(cdRoll&&mode==='zombie'?1.6:0);cdShown=-1;waveT=2.5;hud();
    if(coop&&auth){lastWaveSeen=0;Object.keys(remotes).forEach(function(k){if(remotes[k].m)scene.remove(remotes[k].m);remotes[k].m=null});coopStart()}
  }
  /* v113 : compte à rebours refait : carte avec le mode, la carte (tirage animé si « Au hasard »), la difficulté, puis 3 · 2 · 1 dans un anneau qui se vide, puis GO */
  function cdUI(){if(!UI.cd&&cv.parentNode){UI.cd=document.createElement('div');UI.cd.className='fx-cd';cv.parentNode.appendChild(UI.cd)}return UI.cd}
  function stepCountdown(dt){cdT-=dt;var el=cdUI();if(!el){cdT=0;return}
    if(mode!=='zombie'){var cs0=Math.max(0,Math.ceil(cdT-.2));if(cs0!==cdShown){cdShown=cs0;if(cs0>0){center(String(cs0));A.tick(660)}else{A.tick(1320);center('GO !');setTimeout(function(){if(UI.centerFr==='GO !')center('')},700)}}return}
    var M=ZMODES[ZMODE]||ZMODES.waves,mk=Object.keys(MAPS),roll=cdT>3.2,cs=Math.max(0,Math.ceil(cdT-.2)),key=roll?'r':cs;
    if(!el._built){el._built=1;el.innerHTML='<div class="cd-card"><div class="cd-band"></div><small class="cd-mode"></small><div class="cd-map"><b></b></div><div class="cd-sub"></div><div class="cd-num"><svg viewBox="0 0 120 120"><circle class="cd-bg" cx="60" cy="60" r="52"/><circle class="cd-fg" cx="60" cy="60" r="52"/></svg><b></b></div></div>'}
    el.hidden=false;el.style.setProperty('--c',M.c);var q=function(c){return el.querySelector(c)};
    if(cdShown===-1){el.classList.remove('out','go');el.classList.add('in');q('.cd-mode').textContent='Zone Morte · '+M.n;q('.cd-sub').innerHTML='<span>'+esc(D().n)+'</span>'+(ZNAME[zoneOf(P.x,P.z)]?'<span>'+esc(ZNAME[zoneOf(P.x,P.z)])+'</span>':'')}
    if(roll){/* tirage : les noms défilent de plus en plus lentement puis se posent sur la vraie carte */
      var left=cdT-3.2,step=.05+(1.6-left)*.12;el._rt=(el._rt||0)-dt;if(el._rt<=0||cdShown===-1){el._rt=step;el._ri=((el._ri||0)+1)%mk.length;var nm=left<.25?mapName(mapId):MAPS[mk[el._ri]];q('.cd-map b').textContent=nm.toUpperCase();q('.cd-map').classList.remove('tk');void q('.cd-map').offsetWidth;q('.cd-map').classList.add('tk');A.tick(left<.25?990:520)}
      q('.cd-map').classList.toggle('rolling',left>=.25);q('.cd-num').classList.add('wait');q('.cd-num b').textContent='?';cdShown='r';return}
    if(cdShown==='r'||cdShown===-1){q('.cd-map').classList.remove('rolling');q('.cd-map b').textContent=mapName(mapId).toUpperCase();q('.cd-num').classList.remove('wait');if(cdShown==='r'){q('.cd-map').classList.add('lock');sfx.play('ui')}}
    var fr=Math.max(0,Math.min(1,(cdT-.2)-(cs-1)));q('.cd-fg').style.strokeDashoffset=(327*(1-fr)).toFixed(1);
    if(key!==cdShown){cdShown=key;var nb=q('.cd-num b');nb.textContent=cs>0?String(cs):'GO';q('.cd-num').classList.remove('pop');void nb.offsetWidth;q('.cd-num').classList.add('pop');
      if(cs>0)A.tick(660);else{A.tick(1320);el.classList.add('go');setTimeout(function(){el.classList.add('out');setTimeout(function(){if(cdT<=0){el.hidden=true;el.classList.remove('in','out','go');el._built=0}},450)},550)}}}
  function resetIntro(){introBusy=false;var b=$('fps-diff');if(b)b.hidden=true;var r=$('fps-ov').querySelector('.row');if(r)r.hidden=false;$('fps-msg').className=''}
  $('fps-start').addEventListener('click',start);
  // skins
  function skinsHtml(){
    var c=coins();
    function row(list,pre,cur){return list.map(function(s,i){var id=pre+i,own=skins.owned.indexOf(id)>=0||!s.p;return '<button type="button" class="sk'+(cur===i?' on':'')+'" data-sk="'+id+'"><i style="background:#'+('00000'+s.c.toString(16)).slice(-6)+'"></i><b>'+esc(s.n)+'</b><small>'+(cur===i?'équipé':own?'à toi':s.p+' pièces')+'</small></button>'}).join('')}
    return '<div class="sk-head"><b>Skins</b><span>'+c+' pièces</span></div><p class="sk-l">Tenue (tes bras, et ce que voient les autres en ligne)</p><div class="sk-row">'+row(CH_SKINS,'c',skins.ch)+'</div><p class="sk-l">Arme</p><div class="sk-row">'+row(GUN_SKINS,'g',skins.gun)+'</div><p class="sk-l muted">Gagne des pièces en ramassant celles des zombies et du battle royale.</p><button type="button" class="ghost" id="fps-skins-close">Fermer</button>';
  }
  function openSkins(){var p=$('fps-skins');p.innerHTML=skinsHtml();p.hidden=false;$('fps-skins-close').onclick=function(){p.hidden=true}}
  $('fps-skins-btn').addEventListener('click',openSkins);
  $('fps-skins').addEventListener('click',function(e){
    var b=e.target.closest('[data-sk]');if(!b)return;var id=b.dataset.sk,list=id[0]==='c'?CH_SKINS:GUN_SKINS,i=+id.slice(1),s=list[i],own=skins.owned.indexOf(id)>=0||!s.p;
    if(!own){if(coins()<s.p){PP.toast('Il te manque '+(s.p-coins())+' pièces','warn');return}coins(coins()-s.p);skins.owned.push(id);sfx.play('win');PP.toast(s.n+' débloqué','ok')}
    if(id[0]==='c')skins.ch=i;else skins.gun=i;saveSkins();if(P&&vscene)setViewGun();openSkins();
  });

  /* ===================== v112 : LOBBY, MODES DE JEU, BESTIAIRE, HISTORIQUE =====================
     Le lobby est une vraie salle 3D (on y marche, on voit ses potes en salon). Trois portails :
     Vagues infinies (le mode de base), Histoire (nettoyer zone par zone jusqu'à la sortie),
     Zone mouvante (une zone sûre avance à travers la carte, il faut la suivre).
     Des cages montrent les zombies déjà tués, une borne ouvre le bestiaire, un tableau l'historique. */
  var LOBBY=false,ZMODE='waves',MST=null,runSaved=false,lbOpen=false,LBX=null;
  var ZMODES={
    waves:{n:'Vagues infinies',c:'#e2361b',h:0xe2361b,t:'Le mode de base',d:'Des vagues sans fin, de plus en plus dures. Ouvre des portes avec tes pièces, améliore tes armes et tiens le plus longtemps possible.'},
    story:{n:'Histoire',c:'#3a6ad8',h:0x3a6ad8,t:'Trouve la sortie',d:'Traverse la carte zone par zone. Nettoie chaque zone pour que la porte suivante s\'ouvre, affronte le boss de la dernière zone et rejoins la sortie.'},
    push:{n:'Zone mouvante',c:'#3fae4a',h:0x3fae4a,t:'Suis la zone',d:'Un cercle sûr avance tout seul à travers la carte. Reste dedans en avançant avec lui, au milieu des zombies. Dehors, tu perds de la vie.'}
  };
  var ZLORE={
    walker:{a:'Lent mais jamais seul. Mord fort au corps à corps.',l:'Les premiers infectés de la zone. Ils errent en groupe et suivent le bruit des tirs.'},
    runner:{a:'Très rapide, peu de vie.',l:'Infectés pendant leur fuite, ils n\'ont jamais arrêté de courir.'},
    crawler:{a:'Rampe au sol, difficile à viser.',l:'Coupés en deux par les barbelés de l\'armée, ils avancent quand même.'},
    tank:{a:'Beaucoup de vie, frappe très fort.',l:'D\'anciens déménageurs du quai de chargement. Personne ne sait ce qu\'ils mangent.'},
    spitter:{a:'Crache de l\'acide de loin, recule si tu approches.',l:'Leur gorge a muté en poche d\'acide. Ils visent toujours la tête.'},
    exploder:{a:'Explose à ton contact (et quand il meurt).',l:'Gonflés de gaz. Tire-leur dessus de loin, jamais à bout portant.'},
    brute:{a:'Charge en ligne droite, fait trembler le sol.',l:'Le résultat d\'une expérience ratée dans le bunker. Il arrive toutes les 5 vagues.'},
    armored:{a:'Gilet pare-balles : vise la tête.',l:'D\'anciens gardes du bunker. Leur gilet arrête encore la moitié des balles.'},
    ghoul:{a:'Le plus rapide de tous, attaque en meute.',l:'Pâles et silencieuses. On les entend seulement quand il est trop tard.'},
    toxic:{a:'Laisse des flaques acides, nuage toxique en mourant.',l:'Ils viennent des égouts du centre-ville. L\'air autour d\'eux brûle.'},
    shocker:{a:'T\'électrocute à distance et te ralentit.',l:'Tombés dans le poste électrique. Le courant ne les a jamais quittés.'},
    siren:{a:'Son cri enrage les zombies autour.',l:'Une ancienne chanteuse du village. Son cri réveille toute la zone.'},
    stone:{a:'Carapace de pierre, frappe le sol. Vise la tête.',l:'Couverts de béton durci après l\'effondrement du métro.'},
    shadow:{a:'Presque invisible de loin, se téléporte.',l:'On ne les voit que dans le flash des tirs.'},
    leaper:{a:'Saute sur toi de loin.',l:'Leurs jambes ont doublé de taille. Ils attaquent depuis les toits.'},
    giant:{a:'Lance des rochers, fait trembler le sol.',l:'Trois mètres de haut. L\'armée l\'appelle « la montagne ».'},
    spiderling:{a:'Minuscule et très rapide, arrive en nombre.',l:'Les petits de la Reine Araignée. Il y en a toujours un de plus.'},
    b_butcher:{l:'L\'ancien boucher du village. Il n\'a jamais posé son hachoir.'},
    b_spider:{l:'Elle a fait son nid dans le métro. Tout ce qui y entre finit dans sa toile.'},
    b_mech:{l:'Un robot de l\'armée repris par l\'infection. Son cœur brille encore.'},
    b_necro:{l:'Il commande les morts. Tant qu\'ils vivent, rien ne l\'atteint.'},
    b_hound:{l:'Le chien de garde du bunker. Il ne lâche jamais une piste.'}
  };
  var BSTK=['walker','runner','crawler','ghoul','spitter','exploder','armored','tank','toxic','shocker','siren','stone','shadow','leaper','spiderling'].concat(ZV.map(function(v){return v[0]}),['brute','giant']);ZV.forEach(function(v){ZLORE[v[0]]={a:v[12],l:v[13]}});
  var BST=null;function bst(){if(!BST){try{BST=JSON.parse(localStorage.getItem(PP.key('fps-bst'))||'null')}catch(e){}BST=BST||{};BST.k=BST.k||{};BST.runs=BST.runs||[];BST.g=BST.g||0;BST.best=BST.best||{};BST.tk=BST.tk||0}return BST}
  function bstSave(){try{localStorage.setItem(PP.key('fps-bst'),JSON.stringify(bst()))}catch(e){}}
  function bstKill(t){if(LOBBY||!ZT[t])return;var b=bst();b.k[t]=(b.k[t]||0)+1;b.tk++;if(!bstKill.tm)bstKill.tm=setTimeout(function(){bstKill.tm=0;bstSave()},1500)}
  function recordRun(win){if(runSaved||LOBBY||mode!=='zombie'||!P)return;runSaved=true;try{if(kills>0){if(!PP.store('st-fps-kills')){var k0=0;(bst().runs||[]).forEach(function(r){k0+=+r.k||0});if(k0)PP.store('st-fps-kills',k0)}PP.stat('fps','kills',kills)}}catch(e){}var b=bst();b.g++;
    b.runs.unshift({m:ZMODE,map:mapId,d:diff,w:wave,k:kills,win:win?1:0,st:MST&&MST.zs?Math.min(MST.zs.length,(MST.i||0)+1):0,n:MST&&MST.zs?MST.zs.length:0,pc:MST&&MST.k==='push'?Math.round((MST.prog||0)*100):0,ts:Date.now()});b.runs=b.runs.slice(0,15);
    var c=b.best[ZMODE]||{};if(ZMODE==='waves'&&(!c.w||wave>c.w))c.w=wave;if(!c.k||kills>c.k)c.k=kills;if(win)c.win=(c.win||0)+1;c.n=(c.n||0)+1;b.best[ZMODE]=c;bstSave()}

  /* --- la salle : un seul grand espace (le reste de la grille est plein) --- */
  var LBR={x0:1,x1:13,y0:1,y1:11};
  function lobbyGrid(){ZN=3;var Z=ZS,N=3,w=N*Z+1,h=w,g=[],zg=[],x,y;for(y=0;y<h;y++){g.push([]);zg.push([]);for(x=0;x<w;x++){var inR=x>=LBR.x0&&x<=LBR.x1&&y>=LBR.y0&&y<=LBR.y1;g[y].push(inR?'.':'#');zg[y].push(inR?0:-1)}}
    var open=[];for(y=0;y<h;y++)for(x=0;x<w;x++)if(g[y][x]==='.')open.push([x,y]);
    return {w:w,h:h,g:g,open:open,style:'bunker',zg:zg,doors:[],start:0,stands:[],names:['Lobby','Lobby','Lobby','Lobby','Lobby','Lobby','Lobby','Lobby','Lobby'],perks:[]}}
  function stripeTex(col,dark){return tex(64,256,function(g,w,h){g.fillStyle=dark;g.fillRect(0,0,w,h);g.fillStyle=col;for(var y=-64;y<h+64;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y-24);g.lineTo(w,y-12);g.lineTo(0,y+12);g.closePath();g.fill()}})}
  function zFit(m,hgt){var bb=new THREE.Box3().setFromObject(m),sz=new THREE.Vector3();bb.getSize(sz);var k=sz.y>0?hgt/sz.y:1;m.scale.multiplyScalar(k);return k}
  function lobbyBuild(){var g=new THREE.Group(),SM=function(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.25},o||{}))},B=function(w,h,d,x,y,z,m,par){var q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);(par||g).add(q);return q};
    var X0=LBR.x0*S,X1=(LBR.x1+1)*S,Z0=LBR.y0*S,Z1=(LBR.y1+1)*S,CX=(X0+X1)/2;LBX={g:g,portals:[],cages:[],spots:[],t:0};
    var steel=SM(0x5d6675,{metalness:.25,roughness:.45}),dark=SM(0x34343c,{roughness:.8,metalness:0}),paper=SM(0xf1ece2,{roughness:.8,metalness:0}),hz=new THREE.MeshLambertMaterial({map:TX.hazard||null,color:TX.hazard?0xffffff:0xe8b531});
    /* sol : bandes de marquage vers chaque portail */
    var fl=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0-1,Z1-Z0-1),ZO.matSol(0x8d95a2,'dalle'));fl.rotation.x=-Math.PI/2;fl.position.set(CX,.015,(Z0+Z1)/2);g.add(fl);
    /* 1. les trois portails (v113 : refaits, nom gravé sur le linteau, plus de panneau qui flotte) */
    ['waves','story','push'].forEach(function(k,i){var M=ZMODES[k],px=CX+(i-1)*15,pz=Z0+.6,pg=new THREE.Group();pg.position.set(px,0,pz);g.add(pg);
      var glow=new THREE.MeshBasicMaterial({color:M.h}),blk=SM(0x3d4350,{metalness:.2,roughness:.5});
      /* marche et socle */
      B(9.4,.3,3.2,0,.15,1.2,steel,pg);B(9.8,.08,3.5,0,.04,1.25,dark,pg);B(9.4,.05,.12,0,.31,2.78,glow,pg);
      /* piliers épais avec rainure lumineuse */
      [-1,1].forEach(function(sd){var x=sd*3.75;B(1.1,4.5,1.3,x,2.55,0,blk,pg);B(.14,3.9,.06,x-sd*.34,2.5,.66,glow,pg);B(1.3,.3,1.5,x,.45,0,steel,pg);B(1.3,.22,1.5,x,4.72,0,steel,pg);
        for(var r=0;r<5;r++)B(.12,.12,.06,x+sd*.25,1+r*.8,.66,steel,pg)});
      /* linteau : plaque crème, bande de couleur, nom du mode */
      B(8.6,1.05,1.3,0,4.6,0,blk,pg);
      var lt=tex(1024,128,function(c,w,h){c.fillStyle='#f1ece2';c.fillRect(0,0,w,h);c.fillStyle=M.c;c.fillRect(0,0,w,18);c.fillStyle='#141210';c.fillRect(0,h-8,w,8);c.font='400 74px Anton,Impact,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(M.n.toUpperCase(),w/2,72);c.font='700 20px "IBM Plex Mono",monospace';c.textAlign='left';c.fillText('0'+(i+1),18,72);c.textAlign='right';c.fillText('MODE',w-18,72)});
      var lp=new THREE.Mesh(new THREE.PlaneGeometry(7.4,.92),new THREE.MeshBasicMaterial({map:lt,toneMapped:false}));lp.position.set(0,4.6,.66);pg.add(lp);
      /* passage : fond noir, icône du mode, voile animé */
      var core=new THREE.Mesh(new THREE.PlaneGeometry(6.4,3.95),new THREE.MeshBasicMaterial({color:0x07080a}));core.position.set(0,2.07,-.3);pg.add(core);
      var ic=tex(512,320,function(c,w,h){c.clearRect(0,0,w,h);c.strokeStyle=M.c;c.fillStyle=M.c;c.lineWidth=14;c.lineJoin='miter';var cx=w/2,cy=140;
        if(k==='waves'){for(var q=0;q<3;q++){c.beginPath();for(var xx=60;xx<=w-60;xx+=8){var yy=cy-50+q*50+Math.sin((xx/w)*Math.PI*4)*18;if(xx===60)c.moveTo(xx,yy);else c.lineTo(xx,yy)}c.stroke()}}
        else if(k==='story'){c.strokeRect(cx-70,cy-95,140,190);c.fillRect(cx+38,cy,16,16);c.beginPath();c.moveTo(cx+120,cy);c.lineTo(cx+200,cy);c.moveTo(cx+170,cy-30);c.lineTo(cx+200,cy);c.lineTo(cx+170,cy+30);c.stroke()}
        else{c.beginPath();c.arc(cx,cy,95,0,Math.PI*2);c.stroke();c.beginPath();c.arc(cx,cy,40,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(cx+110,cy);c.lineTo(cx+200,cy);c.moveTo(cx+170,cy-30);c.lineTo(cx+200,cy);c.lineTo(cx+170,cy+30);c.stroke()}
        c.font='700 30px "IBM Plex Mono",monospace';c.textAlign='center';c.fillStyle='#f1ece2';c.fillText('APPUIE SUR E',cx,h-28)});
      var icm=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.62),new THREE.MeshBasicMaterial({map:ic,transparent:true,toneMapped:false}));icm.position.set(0,2.1,-.25);pg.add(icm);
      var st=stripeTex(M.c,'#000000');st.repeat.set(1,1.4);var pan=new THREE.Mesh(new THREE.PlaneGeometry(6.4,3.95),new THREE.MeshBasicMaterial({map:st,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}));pan.position.set(0,2.07,-.2);pg.add(pan);
      /* sol : chemin lumineux et flèches */
      var mk=new THREE.Mesh(new THREE.PlaneGeometry(3.4,6),new THREE.MeshBasicMaterial({color:M.h,transparent:true,opacity:.16}));mk.rotation.x=-Math.PI/2;mk.position.set(0,.035,6);pg.add(mk);
      [-1.75,1.75].forEach(function(x){B(.1,.03,6,x,.04,6,glow,pg)});
      for(var a=0;a<3;a++){var ar=new THREE.Mesh(new THREE.ConeGeometry(.55,.9,3),glow);ar.rotation.set(-Math.PI/2,0,0);ar.scale.set(1,1,.08);ar.position.set(0,.05,7.6-a*1.6);pg.add(ar)}
      addCol(px-4.4,pz-.8,px-3.1,pz+.8);addCol(px+3.1,pz-.8,px+4.4,pz+.8);addCol(px-3.1,pz-.8,px+3.1,pz+.2);
      LBX.portals.push({k:k,x:px,z:pz+3.2,st:st,pan:pan,ic:icm});LBX.spots.push({kind:'portal',k:k,x:px,z:pz+3.4,r:3.8})});
    /* 2. les cages : zombies déjà tués (les autres restent dans l'ombre) */
    var b=bst(),cagePos=[];for(var c=0;c<6;c++)cagePos.push({x:X0+2.4,z:Z0+11+c*5.4,ry:Math.PI/2});for(var c2=0;c2<6;c2++)cagePos.push({x:X1-2.4,z:Z0+11+c2*5.4,ry:-Math.PI/2});
    var kinds=BSTK.slice().sort(function(a,c){return (b.k[c]||0)-(b.k[a]||0)}).slice(0,7).concat(BOSSK.slice(0,5));
    kinds.forEach(function(t,i){var p=cagePos[i];if(!p)return;lobbyCage(g,p,t,!!b.k[t],SM,B,steel,dark)});
    /* 3. borne du bestiaire et tableau de l'historique */
    function kiosk(x,z,ttl,sub,col,kind){var kg=new THREE.Group();kg.position.set(x,0,z);g.add(kg);B(1.6,1.1,1.2,0,.55,0,steel,kg);B(1.3,1.9,.25,0,1.9,-.35,dark,kg).rotation.x=-.18;
      var scr=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.5),new THREE.MeshBasicMaterial({map:kioskTex(kind),toneMapped:false}));scr.position.set(0,1.92,-.2);scr.rotation.x=-.18;kg.add(scr);
      var lb=label([sub,ttl],col);lb.scale.set(3,1.18,1);lb.position.set(0,3.6,0);kg.add(lb);addCol(x-.9,z-.8,x+.9,z+.7);LBX.spots.push({kind:kind,x:x,z:z+1.2,r:2.6})}
    kiosk(CX-8,Z0+24,'BESTIAIRE','ZOMBIES',' #e2361b'.trim(),'best');kiosk(CX+8,Z0+24,'HISTORIQUE','TES PARTIES','#141210','hist');
    /* 4. enseigne centrale */
    var bt=tex(1024,256,function(c,w,h){c.fillStyle='#141210';c.fillRect(0,0,w,h);c.fillStyle='#f1ece2';c.fillRect(10,10,w-20,h-20);c.fillStyle='#e2361b';c.fillRect(10,10,w-20,26);c.fillStyle='#141210';c.textAlign='center';c.font='700 30px "IBM Plex Mono",monospace';c.fillText('PIXEL PAUSE · ABRI N°7',w/2,86);c.font='400 120px Anton,Impact,sans-serif';c.fillText('ZONE MORTE',w/2,212)});
    var big=new THREE.Mesh(new THREE.PlaneGeometry(8,2),new THREE.MeshBasicMaterial({map:bt,toneMapped:false}));big.position.set(CX,3.4,Z1-.62);big.rotation.y=Math.PI;g.add(big);B(8.3,.14,.3,CX,2.33,Z1-.7,steel);
    g.add(new THREE.HemisphereLight(0xfff2e0,0x34302c,.85));LBX.portals.forEach(function(p){var pl=new THREE.PointLight(ZMODES[p.k].h,9,18,1);pl.position.set(p.x,4,p.z+2.5);g.add(pl)});for(var l=0;l<4;l++){var lp=new THREE.PointLight(l%2?0xffd8a8:0xfff2e0,7,28,1);lp.position.set(X0+8+l*((X1-X0-16)/3),5,(Z0+Z1)/2);g.add(lp)}
    scene.add(g)}
  function kioskTex(kind){return tex(256,320,function(c,w,h){c.fillStyle='#f1ece2';c.fillRect(0,0,w,h);c.fillStyle=kind==='best'?'#e2361b':'#141210';c.fillRect(0,0,w,46);c.fillStyle='#fff';c.font='700 22px "IBM Plex Mono",monospace';c.textAlign='center';c.fillText(kind==='best'?'BESTIAIRE':'HISTORIQUE',w/2,31);
    var b=bst();c.fillStyle='#141210';c.textAlign='left';c.font='400 54px Anton,Impact,sans-serif';
    if(kind==='best'){var seen=BSTK.concat(BOSSK).filter(function(t){return b.k[t]}).length;c.fillText(seen+' / '+(BSTK.length+BOSSK.length),22,130);c.font='700 18px "IBM Plex Mono",monospace';c.fillText('espèces découvertes',22,160);c.font='400 46px Anton,Impact,sans-serif';c.fillText((b.tk||0).toLocaleString('fr-FR'),22,236);c.font='700 18px "IBM Plex Mono",monospace';c.fillText('zombies tués',22,262)}
    else{c.fillText(String(b.g||0),22,130);c.font='700 18px "IBM Plex Mono",monospace';c.fillText('parties jouées',22,160);var bw=(b.best.waves||{}).w||0;c.font='400 46px Anton,Impact,sans-serif';c.fillText(String(bw),22,236);c.font='700 18px "IBM Plex Mono",monospace';c.fillText('meilleure vague',22,262)}
    c.fillStyle='#141210';c.fillRect(0,h-34,w,34);c.fillStyle='#f1ece2';c.font='700 16px "IBM Plex Mono",monospace';c.textAlign='center';c.fillText('APPUIE SUR E',w/2,h-12)})}
  /* v113 : vraies cages fermées (barreaux sur les 4 côtés, toit, porte cadenassée), à la taille du zombie, zombie tourné vers la salle */
  function lobbyCage(g,p,t,seen,SM,B,steel,dark){var boss=!!ZT[t].boss,W2=boss?4.4:3.1,Hh=boss?3.85:2.95,y0=.32,cg=new THREE.Group();cg.position.set(p.x,0,p.z);cg.rotation.y=p.ry;g.add(cg);
    var bar=SM(0x8d9096,{metalness:.85,roughness:.3}),post=SM(0x1c1d21,{metalness:.6,roughness:.4}),acc=seen?(boss?0xe8b531:0xe2361b):0x3a3631,accM=new THREE.MeshBasicMaterial({color:acc});
    B(W2+.4,y0,W2+.4,0,y0/2,0,steel,cg);B(W2+.5,.06,W2+.5,0,.03,0,dark,cg);B(W2+.42,.05,.08,0,y0+.01,W2/2+.17,accM,cg);
    B(W2+.4,.22,W2+.4,0,y0+Hh+.11,0,steel,cg);B(W2+.42,.06,.08,0,y0+Hh+.02,W2/2+.17,accM,cg);
    var h=W2/2;[[-h,-h],[h,-h],[-h,h],[h,h]].forEach(function(c){B(.16,Hh,.16,c[0],y0+Hh/2,c[1],post,cg)});
    var bg=new THREE.CylinderGeometry(.03,.03,Hh,6),n=Math.round(W2/.26);
    for(var sd=0;sd<4;sd++)for(var q=1;q<n;q++){var o=-h+q*(W2/n),b1=new THREE.Mesh(bg,bar);if(sd<2)b1.position.set(o,y0+Hh/2,sd?h:-h);else b1.position.set(sd===2?-h:h,y0+Hh/2,o);cg.add(b1)}
    [y0+.12,y0+Hh*.55].forEach(function(yy){B(W2,.06,.05,0,yy,h,post,cg);B(W2,.06,.05,0,yy,-h,post,cg);B(.05,.06,W2,h,yy,0,post,cg);B(.05,.06,W2,-h,yy,0,post,cg)});
    /* porte (côté salle = +z local) avec charnières et cadenas */
    var dw=boss?1.8:1.4;B(.07,Hh-.05,.07,-dw/2,y0+Hh/2,h+.04,post,cg);B(.07,Hh-.05,.07,dw/2,y0+Hh/2,h+.04,post,cg);B(dw,.07,.07,0,y0+Hh-.05,h+.04,post,cg);
    B(.22,.26,.1,dw/2-.12,y0+Hh*.45,h+.1,SM(0xc89a2a,{metalness:.8,roughness:.3}),cg);var sh=new THREE.Mesh(new THREE.TorusGeometry(.07,.02,6,10,Math.PI),bar);sh.position.set(dw/2-.12,y0+Hh*.45+.13,h+.1);cg.add(sh);
    /* lampe sous le toit */
    var lamp=new THREE.Mesh(new THREE.BoxGeometry(.7,.06,.22),new THREE.MeshBasicMaterial({color:seen?0xfff0d0:0x2a2a2a}));lamp.position.set(0,y0+Hh-.05,0);cg.add(lamp);
    var holder=new THREE.Group();holder.position.y=y0;cg.add(holder);var zm=null;
    try{zm=zombieModel(t,7);var bb=new THREE.Box3().setFromObject(zm),sz=new THREE.Vector3();bb.getSize(sz);var k=Math.min((Hh*.86)/Math.max(.01,sz.y),(W2*.78)/Math.max(.01,sz.x,sz.z));zm.scale.multiplyScalar(k);
      bb.setFromObject(zm);zm.position.y=-bb.min.y;zm.rotation.y=Math.PI;var piv=new THREE.Group();piv.add(zm);holder.add(piv);
      if(!seen)zm.traverse(function(o){if(o.isMesh){o.material=new THREE.MeshBasicMaterial({color:0x0b0b0c})}else if(o.isSprite)o.visible=false});zm.userData.cage=1}catch(e){}
    /* plaque avec le nom, fixée sur le toit, côté salle */
    var nk=bst().k[t]||0,pt=tex(512,128,function(c,w,hh){c.fillStyle='#141210';c.fillRect(0,0,w,hh);c.fillStyle='#f1ece2';c.fillRect(6,6,w-12,hh-12);c.fillStyle=seen?(boss?'#e8b531':'#e2361b'):'#3a3631';c.fillRect(6,6,w-12,16);c.fillStyle='#141210';c.textAlign='center';
      c.font='700 20px "IBM Plex Mono",monospace';c.fillText(seen?(boss?'BOSS':'ZOMBIE')+' · '+nk+' TUÉ'+(nk>1?'S':''):'INCONNU',w/2,48);c.font='400 50px Anton,Impact,sans-serif';c.fillText(seen?ZT[t].n.toUpperCase():'???',w/2,102)});
    var pl=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:pt,toneMapped:false}));pl.position.set(0,y0+Hh+.52,h+.2);cg.add(pl);B(2.26,.6,.06,0,y0+Hh+.52,h+.15,post,cg);
    var wx=p.x,wz=p.z,hw=(W2+.4)/2;addCol(wx-hw,wz-hw,wx+hw,wz+hw);LBX.cages.push({m:zm,piv:zm&&zm.parent,ph:Math.random()*6,t:t,hit:0,hx:0,hz:0})}
  /* v113 : au lobby on peut tirer sur les zombies en cage : pas de dégâts, mais ils encaissent (recul, sang) */
  function lobbyFire(){if(!LBX||lbOpen||dead||P.rel>0||P.cd>0)return;var g=GUNS[P.gun],a=P.guns[P.gun];if(!g||!a)return;
    P.cd=g.rate;P.kick=Math.min(.25,P.kick+g.kick);P.fireT=1;A.shot(g.model||P.gun);muzzle.scale.setScalar(.8+Math.random()*.9);muzzle.rotation.z=Math.random()*6;muzzle.material.opacity=1;muzzleL.intensity=3;muzzleL.position.set(P.x,EYE+P.y,P.z);
    P.pitch=Math.min(1.45,P.pitch+g.kick*.2);
    var tl=[];LBX.cages.forEach(function(c){if(c.m)tl.push(c.m)});var origin=new THREE.Vector3(P.x,EYE+P.y,P.z),dir=fwd();ray.set(origin,dir);ray.far=120;ray.camera=cam;
    var hs=ray.intersectObjects(tl,true),hw=ray.intersectObjects([LBX.g].concat(solidMeshes),true).filter(function(h){var o=h.object;while(o){if(o.userData&&o.userData.cage)return false;o=o.parent}return true}),wd=hw.length?hw[0].distance:1e9;
    if(hs.length&&hs[0].distance<wd+.3){var o=hs[0].object;while(o&&!o.userData.cage)o=o.parent;var c=LBX.cages.find(function(cc){return cc.m===o});if(c){c.hit=1;blood(hs[0].point,false);A.hit(false);UI.hitm.classList.remove('on','kill');void UI.hitm.offsetWidth;UI.hitm.classList.add('on')}}
    else if(hw.length){spark(hw[0].point,0xd8c8a0)}
    hud()}
  /* v113 : au lobby, les touches 1 à 8 lancent directement une emote (barre en bas de l'écran) */
  function lbEmoBar(){if(!cv.parentNode)return;if(!UI.lbe){UI.lbe=document.createElement('div');UI.lbe.className='fx-lbemo';cv.parentNode.appendChild(UI.lbe);UI.lbe.addEventListener('click',function(e){var b=e.target.closest('[data-em]');if(b)startEmote(+b.dataset.em)})}
    UI.lbe.hidden=!LOBBY;if(!LOBBY)return;var cur=P&&P.emote?P.emote.id:-1,h='<span class="fl-t">Emotes</span>';for(var i=0;i<8;i++)h+='<button type="button" data-em="'+i+'" class="'+(cur===i?'on':'')+'"><kbd>'+(i+1)+'</kbd>'+esc(EMOTES[i])+'</button>';h+='<span class="fl-m"><kbd>B</kbd> toutes les emotes</span>';if(UI.lbe._h!==h){UI.lbe._h=h;UI.lbe.innerHTML=h}}
  function lobbyClear(){if(UI.lbe)UI.lbe.hidden=true;if(LBX){feed.length=0;renderFeed()}if(LBX&&LBX.g&&scene)scene.remove(LBX.g);LBX=null;lbClose();if(UI.ui0)UI.ui0.classList.remove('zlb')}
  function lobbyStep(dt){if(!LBX)return;LBX.t+=dt;if((LBX.eb=(LBX.eb||0)-dt)<=0){LBX.eb=.25;lbEmoBar()}LBX.portals.forEach(function(p,i){p.st.offset.y-=dt*.5;p.pan.material.opacity=.18+Math.sin(LBX.t*2+i)*.08;p.ic.position.y=2.1+Math.sin(LBX.t*1.5+i)*.06});
    LBX.cages.forEach(function(c){if(!c.m||!c.piv)return;c.hit=Math.max(0,c.hit-dt*3.2);var hk=c.hit*c.hit;c.piv.rotation.y=Math.sin(LBX.t*.6+c.ph)*.35+Math.sin(c.hit*30)*hk*.25;c.piv.rotation.x=-hk*.45;c.piv.position.z=-hk*.35;c.piv.position.y=Math.abs(Math.sin(LBX.t*1.6+c.ph))*.04;var pp=c.m.userData.parts;if(pp&&pp.arms){pp.arms[0].rotation.x=-1.3+Math.sin(LBX.t*2+c.ph)*.25;pp.arms[1].rotation.x=-1.3-Math.sin(LBX.t*2+c.ph)*.25}});
    }
  function lobbyInteract(){var best=null,bd=1e9;if(!LBX||lbOpen){if(!lbOpen)setPrompt('');return}LBX.spots.forEach(function(s){var d=Math.hypot(s.x-P.x,s.z-P.z);if(d<s.r&&d<bd){bd=d;best=s}});
    if(!best){setPrompt('');keys.E=false;return}
    if(best.kind==='portal'){var M=ZMODES[best.k];setPrompt('<kbd>E</kbd><span>'+(coop&&!auth?'Voir':'Entrer')+' : <b>'+esc(M.n)+'</b></span>')}else setPrompt('<kbd>E</kbd><span>Ouvrir <b>'+(best.kind==='best'?'le bestiaire':'l\'historique')+'</b></span>');
    if(keys.E){keys.E=false;if(best.kind==='portal')lbPanel('mode',best.k);else lbPanel(best.kind)}}
  function enterLobby(fromNet){if(!init())return;if(UI.cd){UI.cd.hidden=true;UI.cd._built=0}resetIntro();introBusy=false;mode='zombie';LOBBY=true;ZMODE='waves';MST=null;runSaved=false;cancelAnimationFrame(raf);running=false;
    if(net.inRoom()){coop=true;online=true;auth=net.isHost}else{coop=false;online=false;auth=true}
    if(UI.chat){UI.chat.hidden=!coop;if(coop){UI.log.innerHTML='';sys('Lobby : le chef choisit un mode. Entrée pour écrire.')}}
    mapId='bunker';lobbyClear();reset(4242);items.slice().forEach(function(it){removeItem(it.id)});lobbyBuild();ZO.eclaireTout(LBX.g);
    P.x=(LBR.x0+LBR.x1+1)*S/2+(Math.random()-.5)*8;P.z=LBR.y0*S+34;P.yaw=0;P.pitch=0;P.pts=0;P.hp=100;
    if(!UI.ui0&&UI.slots)UI.ui0=UI.slots.closest('.fx-ui');if(UI.ui0)UI.ui0.classList.add('zlb');
    $('fps-ov').hidden=true;$('fps-skins').hidden=true;cdT=0;paused=false;last=0;running=true;lastHold=null;raf=requestAnimationFrame(loop);lock();mobFull(true);center('');
    addFeed(coop?(auth?'Lobby : choisis un mode, tout le salon te suivra':'Lobby : le chef choisit le mode'):'Lobby : avance vers un portail pour choisir un mode');hud();
    if(coop&&auth&&!fromNet)net.broadcast({t:'zc-lobby'})}
  /* --- panneaux (mode, bestiaire, historique) --- */
  var lbSel={map:'rand',d:null};
  function lbClose(){lbOpen=false;if(UI.lb)UI.lb.hidden=true;keys={}}
  function lbPanel(kind,arg){if(!UI.lb){UI.lb=document.createElement('div');UI.lb.className='fps-lbp';cv.parentNode.appendChild(UI.lb);UI.lb.addEventListener('click',lbClick);UI.lb.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true})}
    lbOpen=true;keys={};mouseDown=false;UI.lb.dataset.k=kind;UI.lb.dataset.a=arg||'';UI.lb.innerHTML=lbHtml(kind,arg);UI.lb.hidden=false;A.ui&&A.ui();unlock();setPrompt('')}
  function lbHtml(kind,arg){var b=bst(),h='<div class="lbp-in '+kind+'">';
    function head(sm,big,col){return '<div class="lbp-head" style="--c:'+(col||'#e2361b')+'"><div><small>'+sm+'</small><b>'+big+'</b></div><button type="button" class="lbp-x" data-lb="close">Fermer <kbd>E</kbd></button></div>'}
    if(kind==='mode'){var M=ZMODES[arg],guest=coop&&!auth,bm=b.best[arg]||{};lbSel.d=lbSel.d||diff;
      h+=head('Zone Morte · '+esc(M.t),esc(M.n),M.c)+'<div class="lbp-body"><p class="lbp-desc">'+esc(M.d)+'</p>';
      h+='<div class="lbp-rec"><span><b>'+(bm.n||0)+'</b>parties</span><span><b>'+(arg==='waves'?(bm.w||0):(bm.win||0))+'</b>'+(arg==='waves'?'meilleure vague':'victoires')+'</span><span><b>'+(bm.k||0)+'</b>record de kills</span></div>';
      if(arg==='waves')h+='<h5>Carte</h5><div class="lbp-opts">'+[['rand','Au hasard']].concat(Object.keys(MAPS).map(function(k){return [k,MAPS[k]]})).map(function(o){return '<button type="button" data-lb="map" data-v="'+o[0]+'" class="'+(lbSel.map===o[0]?'on':'')+'"'+(guest?' disabled':'')+'>'+esc(o[1])+'</button>'}).join('')+'</div>';
      else{var XK=arg==='story'?'manoir':'metropole';h+='<div class="lbp-map"><small>Carte de ce mode</small><b>'+esc(XMAPS[XK])+'</b><p>'+esc(XDESC[XK])+'</p></div>'}
      h+='<h5>Difficulté</h5><div class="lbp-opts diff">'+Object.keys(DIFF).map(function(k){return '<button type="button" data-lb="diff" data-v="'+k+'" class="'+(lbSel.d===k?'on':'')+'"'+(guest?' disabled':'')+'><b>'+esc(DIFF[k].n)+'</b><small>'+esc(DIFF[k].d)+'</small></button>'}).join('')+'</div>';
      h+=guest?'<p class="lbp-wait">Le chef du salon choisit le mode et lance la partie. Tu seras emmené avec lui.</p>':'<button type="button" class="lbp-go" data-lb="go" data-v="'+arg+'" style="--c:'+M.c+'">'+(coop?'Lancer pour tout le salon':'Lancer la partie')+' <i>→</i></button>';
      h+='</div>'}
    else if(kind==='best'){var all=BSTK.concat(BOSSK),seen=all.filter(function(t){return b.k[t]}).length;
      h+=head('Zone Morte · '+seen+' / '+all.length+' découverts','Bestiaire')+'<div class="lbp-body"><div class="lbp-grid">';
      all.forEach(function(t,i){var z=ZT[t],n=b.k[t]||0,L=ZLORE[t]||{},boss=!!z.boss,im=zThumb(t);
        h+='<div class="bz'+(n?'':' lock')+(boss?' boss':'')+'" style="--i:'+i+'"><span class="bz-im">'+(im?'<img src="'+im+'" alt="">':'')+'</span><div class="bz-t"><small>'+(boss?'Boss':'Zombie')+(n?' · '+n+' tué'+(n>1?'s':''):'')+'</small><b>'+(n?esc(z.n):'???')+'</b>'+(n?'<p><em>Capacité</em>'+esc(L.a||z.d||'')+'</p><p><em>Histoire</em>'+esc(L.l||'')+'</p><p class="bz-st"><span>Vie '+z.hp+'</span><span>Dégâts '+z.dmg+'</span><span>Vitesse '+z.sp+'</span></p>':'<p>Tue-en un pour le découvrir.</p>')+'</div></div>'});
      h+='</div></div>'}
    else{var tot=b.tk||0;h+=head('Zone Morte · tes parties','Historique','#141210')+'<div class="lbp-body"><div class="lbp-rec"><span><b>'+(b.g||0)+'</b>parties</span><span><b>'+tot.toLocaleString('fr-FR')+'</b>zombies tués</span><span><b>'+((b.best.waves||{}).w||0)+'</b>meilleure vague</span><span><b>'+(((b.best.story||{}).win||0)+((b.best.push||{}).win||0))+'</b>victoires</span></div>';
      h+=b.runs.length?'<ol class="lbp-runs">'+b.runs.map(function(r){var M=ZMODES[r.m]||ZMODES.waves,dt=new Date(r.ts);return '<li style="--c:'+M.c+'"><b>'+esc(M.n)+'</b><span>'+esc(MAPS[r.map]||r.map)+' · '+esc((DIFF[r.d]||{}).n||'')+'</span><em>'+(r.m==='waves'?'Vague '+r.w:r.m==='story'?(r.win?'Sortie trouvée':'Zone '+r.st+' / '+r.n):(r.win?'Zone suivie jusqu\'au bout':r.pc+' % du trajet'))+'</em><i>'+r.k+' kills</i><small>'+(r.win?'<u>VICTOIRE</u> ':'')+dt.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' '+dt.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+'</small></li>'}).join('')+'</ol>':'<p class="lbp-desc">Aucune partie pour l\'instant. Choisis un portail !</p>';
      h+='</div>'}
    return h+'</div>'}
  function lbClick(e){var b=e.target.closest('[data-lb]');if(!b)return;e.preventDefault();var a=b.dataset.lb;if(a==='close'){lbClose();lock();return}
    if(a==='map'){lbSel.map=b.dataset.v;UI.lb.innerHTML=lbHtml('mode',UI.lb.dataset.a);A.ui&&A.ui();return}
    if(a==='diff'){lbSel.d=b.dataset.v;UI.lb.innerHTML=lbHtml('mode',UI.lb.dataset.a);A.ui&&A.ui();return}
    if(a==='go'){launchMode(b.dataset.v,lbSel.map,lbSel.d||diff)}}
  var THZ={};function zThumb(t){if(THZ[t]!=null)return THZ[t];try{gunThumb('__init',0);THR.setSize(200,240);var g=zombieModel(t,7);var holder=new THREE.Group();holder.add(g);/* v114 : le modèle regarde vers -z, on le tourne face à la caméra (avant : vu de dos) */g.rotation.y=Math.PI-.45;THS.add(holder);holder.updateMatrixWorld(true);
    var bb=new THREE.Box3().setFromObject(holder),sz=new THREE.Vector3(),c=new THREE.Vector3();bb.getSize(sz);bb.getCenter(c);var asp=200/240,hh=Math.max(sz.y/2,sz.x/2/asp)*1.08,hw=hh*asp;
    THC.left=-hw;THC.right=hw;THC.top=hh;THC.bottom=-hh;THC.position.set(c.x,c.y,c.z+12);THC.lookAt(c);THC.near=.01;THC.far=40;THC.updateProjectionMatrix();THR.setClearColor(0,0);THR.clear();THR.render(THS,THC);THZ[t]=THR.domElement.toDataURL('image/png');THS.remove(holder);holder.traverse(function(o){if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose()});THR.setSize(360,150)}catch(e){THZ[t]='';try{THR.setSize(360,150)}catch(e2){}}return THZ[t]}
  function launchMode(m,mp,df){if(coop&&!auth)return;if(!ZMODES[m])m='waves';lbClose();lobbyClear();LOBBY=false;ZMODE=m;if(m==='story'||m==='push'){cdRoll=0;mapId=m==='story'?'manoir':'metropole'}else{cdRoll=mp==='rand'||!MAPS[mp]?1:0;mapId=cdRoll?PP.pick(Object.keys(MAPS)):mp}if(DIFF[df]){diff=df;try{localStorage.setItem(PP.key('fps-diff'),diff)}catch(e){}}
    introBusy=true;online=coop;auth=true;overSent=false;runSaved=false;reset();modeInit();render();begin()}
  /* --- modes Histoire et Zone mouvante --- */
  function zCenter(z){var cx=(z%ZN)*ZS+ZS/2,cy=Math.floor(z/ZN)*ZS+ZS/2,best=null,bd=1e9;ALLOPEN.forEach(function(c){if(ZG[c[1]][c[0]]!==z)return;var d=Math.abs(c[0]+.5-cx)+Math.abs(c[1]+.5-cy);if(d<bd){bd=d;best=c}});return best?cellC(best):{x:cx*S,z:cy*S}}
  function modePath(){var st=+Object.keys(UNL)[0],prev={},dist={},q=[st];dist[st]=0;
    while(q.length){var z=q.shift();DOORS.forEach(function(d){var o=d.a===z?d.b:d.b===z?d.a:-1;if(o>=0&&dist[o]==null){dist[o]=dist[z]+1;prev[o]={z:z,d:d};q.push(o)}})}
    var far=st;Object.keys(dist).forEach(function(k){if(dist[k]>dist[far])far=+k});var zs=[far],ds=[];while(zs[0]!==st&&prev[zs[0]]){var p=prev[zs[0]];ds.unshift(p.d);zs.unshift(p.z)}return {zs:zs,ds:ds}}
  function needN(i){return Math.max(6,Math.round((MAPK==='manoir'?6+i*2:7+i*4)*D().cnt))}
  function modeInit(){MST=null;if(LOBBY||ZMODE==='waves'||!ZG)return;var pa=modePath();
    if(ZMODE==='story'){MST={k:'story',zs:pa.zs,ds:pa.ds,i:0,got:0,need:needN(0),exitOn:false,boss:false};objSetup(0);
      var lz=pa.zs[pa.zs.length-1],ld=pa.ds[pa.ds.length-1],bc=null,bd=-1;ALLOPEN.forEach(function(c){if(ZG[c[1]][c[0]]!==lz)return;var w=cellC(c);if(!freeAt(w.x,w.z,1.2))return;var d=ld?Math.hypot(w.x-ld.cx,w.z-ld.cz):Math.random();if(d>bd){bd=d;bc=w}});MST.exit=bc||zCenter(lz);if(!objList())exitBuild()}
    else{var pts=[{x:P.x,z:P.z}],stop=[0];pa.ds.forEach(function(d,j){pts.push({x:d.cx,z:d.cz,door:d});pts.push(zCenter(pa.zs[j+1]));stop.push(pts.length-1)});
      MST={k:'push',zs:pa.zs,ds:pa.ds,pts:pts,stop:stop,seg:0,x:pts[0].x,z:pts[0].z,r:11,hold:6,holdMax:6,prog:0,len:0,done:0,fin:0,i:0};var L=0;for(var j=1;j<pts.length;j++)L+=Math.hypot(pts[j].x-pts[j-1].x,pts[j].z-pts[j-1].z);MST.len=L;MST.walked=0;
      zone={x:MST.x,z:MST.z,r:MST.r,target:MST.r,t:1e9,stage:0}}
    wave=1;hud()}
  function exitBuild(){if(!MST||!MST.exit)return;var e=MST.exit,g=new THREE.Group();g.position.set(e.x,0,e.z);var st=new THREE.MeshStandardMaterial({color:0x2a2c31,metalness:.6,roughness:.4});
    [-1.6,1.6].forEach(function(x){var p=new THREE.Mesh(new THREE.BoxGeometry(.5,4.2,.5),st);p.position.set(x,2.1,0);g.add(p)});var tp=new THREE.Mesh(new THREE.BoxGeometry(3.7,.5,.5),st);tp.position.y=4.2;g.add(tp);
    var pad=new THREE.Mesh(new THREE.CircleGeometry(2.2,32),new THREE.MeshBasicMaterial({color:0xe2361b,transparent:true,opacity:.35}));pad.rotation.x=-Math.PI/2;pad.position.y=.04;g.add(pad);
    var lamp=new THREE.Mesh(new THREE.BoxGeometry(3.2,.18,.2),new THREE.MeshBasicMaterial({color:0xe2361b}));lamp.position.set(0,3.9,.3);g.add(lamp);
    var lb=label(['SORTIE','VERROUILLÉE'],'#e2361b');lb.scale.set(3.4,1.33,1);lb.position.y=5.6;g.add(lb);scene.add(g);MST.eg={g:g,pad:pad,lamp:lamp,lb:lb}}
  function exitOpen(){if(!MST||!MST.eg||MST.eg.on)return;MST.eg.on=1;MST.eg.pad.material.color.setHex(0x3fae4a);MST.eg.lamp.material.color.setHex(0x3fae4a);MST.eg.g.remove(MST.eg.lb);var lb=label(['ZONE MORTE','SORTIE'],'#3fae4a');lb.scale.set(3.4,1.33,1);lb.position.y=5.6;MST.eg.g.add(lb);MST.eg.lb=lb}
  function spawnInZone(z,minD){var cs=ALLOPEN.filter(function(c){return ZG[c[1]][c[0]]===z});for(var n=0;n<40&&cs.length;n++){var w=cellC(PP.pick(cs));if(freeAt(w.x,w.z,.6)&&nearestPlayerD(w.x,w.z)>=minD)return {x:w.x+(Math.random()-.5),z:w.z+(Math.random()-.5)}}return spawnFar(minD)}
  function nearestPlayerD(x,z){var d=P&&!dead?Math.hypot(P.x-x,P.z-z):1e9;Object.keys(remotes).forEach(function(k){var r=remotes[k];if(r&&r.al===1)d=Math.min(d,Math.hypot(r.x-x,r.z-z))});return d}
  /* v113 : objectifs du mode Histoire : nettoyer, trouver une clé, réparer le courant, tenir une pièce, puis le boss et la sortie */
  var OBJ_MANOIR=['clear','key','clear','fuse','key','hold','part','boss','car'];
  var OBJT={clear:{t:'NETTOIE',d:'tue les zombies de la pièce'},key:{t:'TROUVE LA CLÉ',d:'une clé brille quelque part dans la pièce'},fuse:{t:'RÉTABLIS LE COURANT',d:'trouve le disjoncteur et appuie sur E'},hold:{t:'TIENS BON',d:'survis dans la pièce'},boss:{t:'LE MAÎTRE DES LIEUX',d:'tue le boss de la crypte'},part:{t:'PIÈCE DE VOITURE',d:'trouve la batterie de la voiture'},car:{t:'FUIS EN VOITURE',d:'trouve la roue et l\'essence, puis répare la voiture'}};
  var CARP=[{k:'bat',n:'la batterie'},{k:'wheel',n:'la roue'},{k:'fuel',n:'le bidon d\'essence'}];
  function objList(){return MAPK==='manoir'?OBJ_MANOIR:null}
  function objClear(){if(MST&&MST.ob&&MST.ob.g&&scene)scene.remove(MST.ob.g);if(MST)MST.ob=null;if(MST&&MST.cps){MST.cps.forEach(function(c){if(c&&c.g)scene.remove(c.g)});MST.cps=null}}
  function objSpot(z,wallSide){var d0=MST.ds[MST.i-1],ox=d0?d0.cx:P.x,oz=d0?d0.cz:P.z,best=null,bd=-1;
    ALLOPEN.forEach(function(c){if(ZG[c[1]][c[0]]!==z||G[c[1]][c[0]]!=='.')return;var w=cellC(c);if(wallSide){var hasW=[[1,0],[-1,0],[0,1],[0,-1]].some(function(o){var r=G[c[1]+o[1]];if(r&&r[c[0]+o[0]]==='#'){w.wx=o[0];w.wz=o[1];return true}return false});if(!hasW)return}
      var d=Math.hypot(w.x-ox,w.z-oz)+((c[0]*7+c[1]*13)%5)*.01;if(d>bd){bd=d;best=w}});return best||zCenter(z)}
  function objSetup(i){if(!MST||MST.k!=='story')return;objClear();var L=objList(),o=L?L[Math.min(i,L.length-1)]:'clear';if(i>=MST.zs.length-1&&!L)o='boss';MST.o=o;MST.op=0;MST.fon=0;MST.ht=30;MST.sent=0;var z=MST.zs[Math.min(i,MST.zs.length-1)];
    if(o==='key'){var sp=objSpot(z,false),g=new THREE.Group();g.position.set(sp.x,0,sp.z);var gold=new THREE.MeshStandardMaterial({color:0xe8b531,metalness:.8,roughness:.25,emissive:0x5a3a00});
      var kg=new THREE.Group();kg.position.y=1.2;g.add(kg);var ring=new THREE.Mesh(new THREE.TorusGeometry(.16,.045,8,18),gold);ring.position.y=.22;kg.add(ring);var sh=new THREE.Mesh(new THREE.BoxGeometry(.06,.5,.06),gold);sh.position.y=-.1;kg.add(sh);[0,1].forEach(function(k){var t=new THREE.Mesh(new THREE.BoxGeometry(.14,.06,.06),gold);t.position.set(.08,-.25+k*.12,0);kg.add(t)});
      var beam=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,WH,16,1,true),new THREE.MeshBasicMaterial({color:0xe8b531,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=WH/2;g.add(beam);
      var pl=new THREE.PointLight(0xffc040,6,9,1.4);pl.position.y=1.4;g.add(pl);scene.add(g);MST.ob={g:g,k:kg,x:sp.x,z:sp.z}}
    else if(o==='fuse'){var sf=objSpot(z,true),g2=new THREE.Group(),fx=sf.x+(sf.wx||0)*(S/2-.25),fz=sf.z+(sf.wz||0)*(S/2-.25);g2.position.set(fx,0,fz);g2.rotation.y=Math.atan2(-(sf.wx||0),-(sf.wz||0));
      var box=new THREE.Mesh(new THREE.BoxGeometry(.9,1.2,.3),new THREE.MeshStandardMaterial({color:0x3a3c40,metalness:.6,roughness:.4}));box.position.y=1.5;g2.add(box);var hz=new THREE.Mesh(new THREE.PlaneGeometry(.8,.18),new THREE.MeshBasicMaterial({color:0xe8b531}));hz.position.set(0,2.0,.16);g2.add(hz);
      var lv=new THREE.Mesh(new THREE.BoxGeometry(.08,.45,.08),new THREE.MeshStandardMaterial({color:0xe2361b}));lv.position.set(.25,1.45,.22);lv.rotation.x=.6;g2.add(lv);var led=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:0xe2361b}));led.position.set(-.25,1.75,.17);g2.add(led);
      var spk=new THREE.PointLight(0xe2361b,4,7,1.4);spk.position.set(0,1.8,.6);g2.add(spk);var lb=label(['DISJONCTEUR','E · RÉPARER'],'#e8b531');lb.scale.set(2.2,.86,1);lb.position.set(0,2.9,.4);g2.add(lb);scene.add(g2);MST.ob={g:g2,lv:lv,led:led,pl:spk,x:fx-(sf.wx||0)*.9,z:fz-(sf.wz||0)*.9}}
    else if(o==='part'){var spp=objSpot(z,false);MST.ob=carPart(0,spp.x,spp.z)}
    else if(o==='boss'&&objList()){if(auth||!coop){var bt=weekBoss(0),bz=addZombie(bt,1.1,spawnInZone(z,10));bz.boss='BOSS · '+ZT[bt].n.toUpperCase();zPers(bz);MST.bossZ=bz;A.roar(bz);PP.toast('Le maître des lieux : '+ZT[bt].n,'warn')}}
    else if(o==='car'){MST.parts=Math.max(MST.parts||0,1);MST.pk=MST.pk||0;var cs=objSpot(z,true),cg=new THREE.Group(),cx=cs.x-(cs.wx||0)*.2,cz2=cs.z-(cs.wz||0)*.2;cg.position.set(cx,0,cz2);cg.rotation.y=Math.atan2(cs.wx||0,cs.wz||0)+Math.PI/2;var car=prop('car',7);cg.add(car);
      var hood=new THREE.Mesh(new THREE.BoxGeometry(1.6,.06,1.1),new THREE.MeshLambertMaterial({color:0x8a2a1a}));hood.position.set(1.6,1.6,0);hood.rotation.z=-1.1;cg.add(hood);var lb2=label(['VOITURE EN PANNE','RÉPARE ET FUIS'],'#3fae4a');lb2.scale.set(2.6,1.02,1);lb2.position.y=3.3;cg.add(lb2);
      var cpl=new THREE.PointLight(0x3fae4a,5,10,1.4);cpl.position.y=2.4;cg.add(cpl);scene.add(cg);MST.car={g:cg,x:cx,z:cz2,lb:lb2};addCol(cx-1.2,cz2-1.2,cx+1.2,cz2+1.2);
      var d0=MST.ds[i-1],cells=ALLOPEN.filter(function(c){return ZG[c[1]][c[0]]===z&&G[c[1]][c[0]]==='.'}).map(cellC).filter(function(w){return Math.hypot(w.x-cx,w.z-cz2)>6&&(!d0||Math.hypot(w.x-d0.cx,w.z-d0.cz)>6)});
      MST.cps=[1,2].map(function(k,j){var w=cells.length?cells[Math.floor((j*.5+.2)*cells.length)%cells.length]:{x:cx+3,z:cz2+3};return carPart(k,w.x,w.z)})}
    if(o==='clear'||o==='boss'){MST.got=0;MST.need=needN(i)}else{MST.got=0;MST.need=1}}
  function carPick(j){if(!MST||!MST.cps||!MST.cps[j]||!MST.cps[j].g.parent)return;scene.remove(MST.cps[j].g);MST.pk=(MST.pk||0)|(1<<j);MST.parts=1+((MST.pk&1)?1:0)+((MST.pk&2)?1:0);sfx.play('ui');var nm=CARP[MST.cps[j].part].n;center(nm.toUpperCase()+' · '+MST.parts+' / 3');setTimeout(function(){if(/ \/ 3$/.test(UI.centerFr))center('')},1600);if(MST.parts>=3)addFeed('Toutes les pièces : répare la voiture (E)');hud()}
  /* pièces de la voiture : batterie, roue, bidon d'essence (objets qui tournent avec un halo vert) */
  function carPart(k,x,z){var g=new THREE.Group();g.position.set(x,0,z);var kg=new THREE.Group();kg.position.y=1;g.add(kg);var M=function(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.3},o||{}))};
    if(k===0){var b=new THREE.Mesh(new THREE.BoxGeometry(.5,.32,.3),M(0x1a1a1c));kg.add(b);[[-.14,0xe2361b],[.14,0x222222]].forEach(function(t){var q=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.08,8),M(t[1]));q.position.set(t[0],.2,0);kg.add(q)});var st=new THREE.Mesh(new THREE.BoxGeometry(.5,.06,.31),M(0x3fae4a));st.position.y=.1;kg.add(st)}
    else if(k===1){var ti=new THREE.Mesh(new THREE.TorusGeometry(.3,.12,10,20),M(0x161616,{roughness:.9}));kg.add(ti);var rim=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.14,14),M(0xb8bcc4,{metalness:.8}));rim.rotation.x=Math.PI/2;kg.add(rim)}
    else{var jc=new THREE.Mesh(new THREE.BoxGeometry(.4,.5,.18),M(0xc22d16));kg.add(jc);var hd=new THREE.Mesh(new THREE.TorusGeometry(.09,.03,6,12,Math.PI),M(0x2a2a2a));hd.position.y=.3;kg.add(hd);var sp=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.16,8),M(0xd8a520));sp.position.set(.14,.3,0);sp.rotation.z=-.5;kg.add(sp)}
    var beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,WH,16,1,true),new THREE.MeshBasicMaterial({color:0x3fae4a,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=WH/2;g.add(beam);
    var pl=new THREE.PointLight(0x6fdc4a,5,8,1.4);pl.position.y=1.2;g.add(pl);scene.add(g);return {g:g,k:kg,x:x,z:z,part:k}}
  function objDone(){if(!MST||MST.k!=='story')return;if(MST.o==='car'){if(!MST.won){if(coop&&auth)net.broadcast({t:'zc-win'});modeWin()}return}if(MST.i>=MST.ds.length)return;var o=MST.o;if(o==='part')MST.parts=Math.max(MST.parts||0,1);objClear();var d=MST.ds[MST.i];if(!d.open){if(coop&&auth)net.relay({g:'zdoor',i:DOORS.indexOf(d),n:'Objectif'});openDoor(d)}
    MST.i++;wave=1+MST.i*2;objSetup(MST.i);var msg=o==='part'?'BATTERIE TROUVÉE · PORTE OUVERTE':o==='boss'?'BOSS ABATTU · LE GARAGE EST OUVERT':o==='key'?'CLÉ TROUVÉE · PORTE OUVERTE':o==='fuse'?'COURANT RÉTABLI · PORTE OUVERTE':o==='hold'?'TU AS TENU · PORTE OUVERTE':'PIÈCE NETTOYÉE · PORTE OUVERTE';center(msg);A.wave();
    setTimeout(function(){if(UI.centerFr===msg)center('')},2200);var nx=OBJT[MST.o];addFeed((ZNAME[MST.zs[MST.i]]||'Pièce suivante')+' : '+nx.d);hud()}
  function objStep(dt,cz){if(!MST||MST.exitOn)return;var o=MST.o,ob=MST.ob,t=performance.now()/1000;
    if(o==='car'){if(MST.cps)MST.cps.forEach(function(c,j){if(!c||!c.g.parent)return;c.k.rotation.y+=dt*2;c.k.position.y=1+Math.sin(t*2.5+j)*.1;if(!dead&&!P.down&&Math.hypot(c.x-P.x,c.z-P.z)<1.7){carPick(j);if(coop&&!auth)net.send({t:'zc-obj',i:MST.i,p:j})}});
      var C=MST.car;if(C&&(MST.parts||0)>=3){var dc=Math.hypot(C.x-P.x,C.z-P.z);if(MST.fon&&!dead&&!P.down&&dc<4){MST.op=Math.min(1,MST.op+dt/7);if(Math.random()<dt*6)spark(new THREE.Vector3(C.x,1.4,C.z),0xffd040)}if(MST.op>=1){if(coop&&!auth){if(!MST.sent){MST.sent=1;net.send({t:'zc-obj',i:MST.i})}}else objDone()}}
      if(Math.floor(t*4)!==MST.hk){MST.hk=Math.floor(t*4);hud()}return}
    if((o==='key'||o==='part')&&ob){ob.k.rotation.y+=dt*2.2;ob.k.position.y=1.2+Math.sin(t*2.5)*.12;var dk=Math.hypot(ob.x-P.x,ob.z-P.z);if(!dead&&!P.down&&dk<1.7){sfx.play('ui');if(coop&&!auth){net.send({t:'zc-obj',i:MST.i});objClear()}else objDone()}}
    else if(o==='fuse'&&ob){ob.pl.intensity=MST.fon?2+Math.random()*3:3+Math.sin(t*8)*2;var df=Math.hypot(ob.x-P.x,ob.z-P.z),near=MST.fon&&!dead&&!P.down&&df<3.2;
      if(near){MST.op=Math.min(1,MST.op+dt/6);if(Math.random()<dt*6)spark(new THREE.Vector3(ob.g.position.x,1.6,ob.g.position.z),0xffd040)}else if(MST.fon)MST.op=Math.max(0,MST.op-dt*.05);
      ob.lv.rotation.x=.6-MST.op*1.2;if(MST.op>=1){ob.led.material.color.setHex(0x3fae4a);ob.pl.color.setHex(0x3fae4a);if(coop&&!auth){if(!MST.sent){MST.sent=1;net.send({t:'zc-obj',i:MST.i})}}else objDone()}
      if(Math.floor(t*4)!==MST.hk){MST.hk=Math.floor(t*4);hud()}}
    else if(o==='hold'&&(auth||!coop)){var inZ=zoneOf(P.x,P.z)===cz&&!dead;Object.keys(remotes).forEach(function(k){var r=remotes[k];if(r&&r.al===1&&zoneOf(r.x,r.z)===cz)inZ=true});if(inZ)MST.ht-=dt;MST.op=1-Math.max(0,MST.ht)/30;if(MST.ht<=0)objDone();if(Math.floor(t*4)!==MST.hk){MST.hk=Math.floor(t*4);hud()}}}
  function modeKill(e){if(!MST||LOBBY||(coop&&!auth))return;if(MST.k==='story'&&objList()&&MST.o==='boss'){if(e===MST.bossZ)objDone();return}if(MST.k==='story'&&!MST.exitOn){if(MST.o&&MST.o!=='clear'&&MST.o!=='boss')return;MST.got++;
      if(MST.got>=MST.need&&(MST.i<MST.zs.length-1||!MST.bossAlive)){if(MST.i<MST.ds.length){objDone()}
        else{MST.exitOn=true;exitOpen();center('LA SORTIE EST OUVERTE');A.wave();setTimeout(function(){if(/^LA SORTIE/.test(UI.centerFr))center('')},2400);addFeed('La sortie est ouverte : rejoins-la !')}}hud()}}
  function modeStep(dt,alive){if(!MST)return;var now=performance.now();MST.spT=(MST.spT||0)-dt;
    if(MST.k==='story'){var cz=MST.zs[Math.min(MST.i,MST.zs.length-1)],last=MST.i>=MST.zs.length-1;
      if(last&&!MST.boss&&!objList()){MST.boss=true;var bt=weekBoss(0),bz=addZombie(bt,1.1,spawnInZone(cz,12));bz.boss='BOSS · '+ZT[bt].n.toUpperCase();zPers(bz);A.roar(bz);shakeT=.5;MST.bossZ=bz;center(ZT[bt].n.toUpperCase());PP.toast('Boss : '+ZT[bt].n,'warn')}
      MST.bossAlive=!!(MST.bossZ&&MST.bossZ.alive);if(last&&!objList()&&!MST.bossAlive&&MST.got>=MST.need&&!MST.exitOn){MST.exitOn=true;exitOpen();center('LA SORTIE EST OUVERTE');hud()}
      objStep(dt,cz);var cap=Math.min(30,(objList()?10+MST.i*2:6+MST.i*3)+(MST.o==='hold'?8:0));if(!MST.exitOn&&alive<cap&&MST.spT<=0){MST.spT=(MST.o==='hold'?.35:objList()?.5:.7)+Math.random()*.5;addZombie(objList()?storyType():pickType(),zHpMul(),spawnInZone(cz,8))}
      if(MST.exitOn){var ex=MST.exit,win=(!dead&&!P.down&&Math.hypot(P.x-ex.x,P.z-ex.z)<2.6);Object.keys(remotes).forEach(function(k){var r=remotes[k];if(r.al===1&&Math.hypot(r.x-ex.x,r.z-ex.z)<2.6)win=true});if(win){if(coop)net.broadcast({t:'zc-win'});modeWin()}}}
    else{var M=MST;if(M.fin){M.fin-=dt;if(M.fin<=0){if(coop)net.broadcast({t:'zc-win'});modeWin();return}}
      else if(M.hold>0){M.hold-=dt}else{var tg=M.pts[M.seg+1];if(!tg){M.fin=20;M.holdMax=20;center('TENEZ 20 SECONDES !');A.wave()}else{var dx=tg.x-M.x,dz=tg.z-M.z,dl=Math.hypot(dx,dz),v=(MAPK==='metropole'?1.7:1.25)*dt;if(tg.door&&!tg.door.open&&dl<12){if(coop)net.relay({g:'zdoor',i:DOORS.indexOf(tg.door),n:'La zone'});openDoor(tg.door)}
        if(dl<=v){M.x=tg.x;M.z=tg.z;M.seg++;M.walked+=dl;if(M.stop.indexOf(M.seg)>=0){M.i=M.stop.indexOf(M.seg);M.hold=MAPK==='metropole'?7:10;M.holdMax=M.hold;wave=1+M.i*2;center('LA ZONE S\'ARRÊTE : TENEZ !');A.wave();setTimeout(function(){if(/^LA ZONE/.test(UI.centerFr))center('')},2000)}}else{M.x+=dx/dl*v;M.z+=dz/dl*v;M.walked+=v}}}
      M.prog=Math.min(1,M.walked/Math.max(1,M.len));zone.x=M.x;zone.z=M.z;zone.r=zone.target=M.r;
      var cap2=Math.min(26,9+M.i*3);if(alive<cap2&&M.spT<=0){M.spT=.55+Math.random()*.5;var sp=null;for(var n=0;n<14&&!sp;n++){var a=Math.random()*6.283,dd=M.r+3+Math.random()*8,x=M.x+Math.sin(a)*dd,z=M.z+Math.cos(a)*dd,zz=zoneOf(x,z);if(zz>=0&&UNL[zz]&&freeAt(x,z,.6))sp={x:x,z:z}}addZombie(pickType(),zHpMul(),sp||spawnFar(10))}
      if(Math.floor(now/400)!==M.hk){M.hk=Math.floor(now/400);hud()}}}
  function modeMsg(){if(!MST)return null;return MST.k==='story'?[1,MST.i,MST.got,MST.need,MST.exitOn?1:0,+(MST.op||0).toFixed(2),MST.pk||0]:[2,+MST.x.toFixed(2),+MST.z.toFixed(2),MST.r,+(MST.prog||0).toFixed(3),+(MST.hold>0?MST.hold:MST.fin||0).toFixed(1),MST.fin?1:0,MST.i]}
  function modeApply(a){if(!MST||!a)return;if(a[0]===1){var ch=a[1]!==MST.i||a[2]!==MST.got||a[4]!==(MST.exitOn?1:0)||Math.abs((a[5]||0)-(MST.op||0))>.04;if(MST.o!=='fuse'||!MST.fon)MST.op=a[5]||0;if(MST.o==='hold')MST.ht=30*(1-MST.op);if(MST.o==='car'&&a[6]!=null){[0,1].forEach(function(j){if((a[6]>>j)&1)carPick(j)})}if(a[1]!==MST.i){while(MST.i<a[1]){MST.i++;objSetup(MST.i)}}MST.i=a[1];MST.got=a[2];MST.need=a[3];if(a[4]&&!MST.exitOn){MST.exitOn=true;exitOpen()}if(ch)hud()}
    else{MST.x=a[1];MST.z=a[2];MST.r=a[3];MST.prog=a[4];MST.walked=a[4]*(MST.len||1);MST.hold=a[6]?0:a[5];MST.fin=a[6]?a[5]:0;MST.i=a[7];zone=zone||{};zone.x=a[1];zone.z=a[2];zone.r=zone.target=a[3];zone.t=1e9;var hk=Math.floor(performance.now()/400);if(hk!==MST.hk){MST.hk=hk;hud()}}}
  function modeWin(){if(!running||MST&&MST.won)return;if(MST)MST.won=1;recordRun(true);var gain=Math.floor(P.earned/50)+(ZMODE==='story'?40:30);coins(coins()+gain);sfx.play('win');setPrompt('');
    var best=PP.store('fps-zombie');if(kills>best){PP.store('fps-zombie',kills);PP.refreshHi()}
    showEnd(ZMODE==='story'?(MAPK==='manoir'?'Tu t\'es enfui !':'Tu es sorti !'):'Zone suivie jusqu\'au bout !',(coop?'L\'équipe a gagné. ':'')+kills+' zombie'+(kills>1?'s':'')+' tué'+(kills>1?'s':'')+'. +'+gain+' pièces pour les skins.')}
  function modeTop(){if(LOBBY)return '<b>⌂</b><span>LOBBY</span><small>'+(coop&&!auth?'le chef choisit le mode':'avance vers un portail')+'</small>';if(!MST)return null;
    if(MST.k==='story'&&MST.o&&MST.o!=='clear'&&MST.o!=='boss'&&!MST.exitOn){var OT=OBJT[MST.o];return '<b>'+(MST.i+1)+'</b><span>'+esc(OT.t)+' · '+esc(ZNAME[MST.zs[MST.i]]||'').toUpperCase()+'</span><small>'+esc(MST.o==='car'?((MST.parts||0)<3?'pièces : '+(MST.parts||0)+' / 3 · trouve la roue et l\'essence':MST.fon?'réparation en cours, reste près de la voiture':'appuie sur E près de la voiture'):MST.o==='boss'?'tue le boss de la crypte':MST.o==='hold'?'tiens encore '+Math.ceil(MST.ht||0)+' s dans la pièce':MST.o==='fuse'&&MST.fon?'réparation en cours, reste près du boîtier':OT.d)+'</small><i class="mbar"><em style="width:'+Math.round((MST.o==='car'&&(MST.parts||0)<3?(MST.parts||0)/3:MST.o==='boss'?(MST.bossZ&&MST.bossZ.max?1-Math.max(0,MST.bossZ.hp)/MST.bossZ.max:0):(MST.op||0))*100)+'%"></em></i>'}
    if(MST.k==='story')return '<b>'+(Math.min(MST.i,MST.zs.length-1)+1)+'</b><span>ZONE / '+MST.zs.length+'</span><small>'+(MST.exitOn?'la sortie est ouverte : rejoins-la':(MST.i>=MST.zs.length-1&&MST.bossAlive?'tue le boss · ':'')+'encore '+Math.max(0,MST.need-MST.got)+' zombie'+(MST.need-MST.got>1?'s':'')+' à tuer ici')+'</small><i class="mbar"><em style="width:'+(MST.exitOn?100:Math.min(100,MST.got/MST.need*100))+'%"></em></i>';
    var pc=Math.round((MST.prog||0)*100),hd=MST.fin>0?Math.ceil(MST.fin):MST.hold>0?Math.ceil(MST.hold):0;return '<b>'+pc+'%</b><span>ZONE MOUVANTE</span><small>'+(MST.fin>0?'tenez encore '+hd+' s':hd?'la zone repart dans '+hd+' s':'reste dans le cercle et suis-le')+'</small><i class="mbar g"><em style="width:'+pc+'%"></em></i>'}
  /* v95 : les armes et les zombies de Zone Morte sont aussi utilisés par Voltige */
  PP.fpsKit={GUNS:GUNS,ZT:ZT,gun:function(t){return buildGun(t,GUNS[t]&&GUNS[t].col!=null?GUNS[t].col:0x2b2b30)},
    /* Fight Arena : mêmes viseurs et mêmes icônes d'armes que Zone Morte */optic:function(gun,t){return addOptic(gun,t,GUNS[t])},icon:function(t){return ICON[t]||(GUNS[t]&&ICON[GUNS[t].model])||ICON.pistol},opticName:function(t){return OPTN[OPTIC[t]||'iron']},
    zombie:function(t){if(!TX.blob)TX.blob=tex(64,64,function(g,w,h){var gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});KITZ=true;ZO.eteint();try{return zombieModel(t)}finally{KITZ=false}},
    anim:function(e,dt,mv){zAnim(e,dt,mv)}};
  PP._fps=function(){return {reload:reload,fire:fire,P:P,ents:ents,zone:zone,items:items,remotes:remotes,round:round,online:online,setMode:function(m){mode=m},doors:DOORS,stands:STANDS,perks:function(){return PERKS},buyPerk:function(p){buyPerk(p)},addZ:function(t){addZombie(t,1)},use:use,interact:interact,give:giveGun,keys:keys,explode:explode,addZombie:addZombie,mapId:mapId,unl:UNL,setAim:function(v){aiming=v},paused:function(){return paused},dbg:function(){return {waveT:waveT,wave:wave,waveLeft:waveLeft,mode:mode,cdT:cdT,shopOpen:shopOpen,running:running}}}};
  /* v104 : Échap ferme l'inventaire ou l'armurerie au lieu de mettre le jeu en pause */
  try{PP.pauseGuard&&PP.pauseGuard('fps',function(){return !(invOpen||shopOpen||lbOpen)})}catch(e){}
  PP._fps=function(){return {genZ:genZoneMap,vg:function(){return viewGun},fbIn:fbIn,remote:remote,stepRemotes:stepRemotes,remotes:remotes,P:P,doorsL:function(){return DOORS},ents:ents,explode:explode,addItem:addItem,wave:function(n){wave=n;nextWave()},pw:PW,deps:function(){return DEPS},ghost:function(){return ghost},add:addZombie,cam:cam,shop:openShop,stands:STANDS,spawnPerk:spawnPerk,perks:function(){return PERKS},buyPerk:buyPerk,standTier:setStandTier,secret:function(){return SECRET},give:function(t){giveGun(t,true);switchGun(t)},aim:function(v){aiming=!!v},emote:function(i){P.emote=null;startEmote(i)},inv:function(v){invToggle(v)},deploy:deploy,die:function(b){die(b)},doors:DOORS,free:function(x,z){return freeAt(x,z,.5)&&!solid(x,z)},hl:function(){return HL&&HL.parent?HL.parent.uuid:0},shopTab:function(t){shopTab=t},fire:fire,lobby:enterLobby,lbPanel:lbPanel,launch:launchMode,mst:function(){return MST},st:function(){return {LOBBY:LOBBY,ZMODE:ZMODE,lbOpen:lbOpen,running:running,dead:dead,mode:mode}},bst:bst,win:modeWin,objDone:function(){objDone()},zt:ZT,bstk:BSTK,dmg:damageEnt,zm:zombieModel,cm:function(r){coopModel(r);return r}}};
  function pvZ(){return !P||!running||LOBBY||dead?'Lance d\'abord une partie':mode!=='zombie'?'Seulement contre les zombies':''}
  function pvKill(){ents.slice().forEach(function(e){if(e.kind==='z'&&e.alive){if(coop&&!auth)net.send({t:'zc-hit',id:e.id,d:1e6,h:1});else{e.untarget=false;e.hp=1;e.shield=0;e.tr=null;damageEnt(e,1e6,net.me.name||'Toi',true,true)}}})}
  if(PP.pouv)PP.pouv.act('fps',{
    pieces:function(){var r=pvZ();if(r)return r;P.pts+=10000;popPts(10000);hud()},
    bois:function(){var r=pvZ();if(r)return r;P.perks=P.perks||{};PK_ORDER.forEach(function(k){P.perks[k]=1});P.hp=maxHp();perkSigns();hud()},
    tuer:function(){var r=pvZ();if(r)return r;pvKill()},
    vague:function(){var r=pvZ();if(r)return r;if(coop&&!auth)return 'Seul le chef du salon peut changer de vague';if(ZMODE!=='waves')return 'Seulement dans le mode par vagues';waveLeft=0;pvKill();waveT=0;hud()},
    portes:function(){var r=pvZ();if(r)return r;if(!DOORS.length)return 'Pas de porte sur cette carte';DOORS.forEach(function(d,i){if(d.open)return;if(coop)net.relay({g:'zdoor',i:i,n:net.me.name});openDoor(d)})}});
  PP.games.fps={
    restart:function(){return quick()},
    open:function(){if(!init())return;buildTouch();$('fps-lockhint').hidden=true;$('fps-skins').hidden=true;
      /* nouveau salon = score remis à zéro */if(net.inRoom()&&fpsRoom!==net.code){fpsRoom=net.code;online=false;running=false;cancelAnimationFrame(raf);round=null;TSC=[0,0];kills=0;Object.keys(remotes).forEach(function(k){if(remotes[k].m&&scene)scene.remove(remotes[k].m)});remotes={}}
      /* dans un salon : Zone Morte en équipe (le chef lance, les autres rejoignent) */
      if(net.inRoom()){mode='zombie';$('fps-maps').hidden=true;$('fps-modes').hidden=true;
        if(running&&coop)return;coop=true;online=true;auth=net.isHost;UI.chat.hidden=false;
        /* v112 : tout le salon arrive dans le lobby */enterLobby();if(!auth)net.send({t:'zc-hello'});return}
      coop=false;
      if(online&&net.inRoom()){if(auth&&round&&round.phase==='end'){hostRound();return}if(round&&!running){$('fps-ov').hidden=true;running=true;last=0;raf=requestAnimationFrame(loop);$('fps-lockhint').hidden=false;sendState(1);addFeed('De retour dans la partie')}return}
      online=false;UI.chat.hidden=true;
      if(false&&mp.lobby('fps','2v2 en ligne')){$('fps-maps').hidden=true;$('fps-online').hidden=true;mode='br';reset();render();if(!net.isHost)net.send({t:'fb-hello'});online=true;auth=net.isHost;UI.chat.hidden=false;return}
      $('fps-maps').hidden=true;$('fps-modes').hidden=true;mode='zombie';if(running&&!LOBBY&&!dead)return;enterLobby()},
    close:function(){resetIntro();cdT=0;if(online&&net.inRoom())net.relay({g:'fbaway'});mobFull(false);if(running){running=false;cancelAnimationFrame(raf)}unlock();keys={};mouseDown=false;aiming=false}
  };
})();

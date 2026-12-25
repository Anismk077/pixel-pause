/* Pixel Pause — les skins propres à chaque jeu, vendus dans la boutique de l'écran d'aventure (aventure.js).
   PP.avSkins(id) → {n:'Garage',l:[{id,n,p,c,…}]} : le premier est gratuit. Le jeu lit S.skin :
   v, v2 = couleurs du modèle ; m = métal ; o = tenue du perso (appliquée par M3.perso). */
(function(){
  'use strict';
  function it(id,n,p,c,x){x=x||{};x.id=id;x.n=n;x.p=p;x.c=c;if(p&&!x.o)x.v=parseInt(c.slice(1),16);return x}
  function tenue(id,n,p,c,o){return it(id,n,p,c,{o:o})}
  var MOI=it('0','Mon perso',0,'#c9b89a');
  /* tenues par famille de jeux */
  var SPORT={n:'Vestiaire',l:[MOI,
    tenue('rouge','Maillot rouge',50,'#e2361b',{top:'maillot',topCol:'#e2361b',motif:'numero',veste:'aucune',botType:'short',botCol:'#f1ece2',acc:'aucun'}),
    tenue('bleu','Équipe bleue',90,'#3a6ad8',{top:'maillot',topCol:'#3a6ad8',motif:'bande',veste:'aucune',botType:'short',botCol:'#17120e',acc:'bandana',accCol:'#3a6ad8'}),
    tenue('coach','Le coach',160,'#3f7a3a',{top:'polo',topCol:'#f1ece2',motif:'uni',veste:'coupevent',vesteCol:'#3f7a3a',botType:'jogging',botCol:'#17120e',acc:'casquette',accCol:'#3f7a3a'}),
    tenue('champ','Champion',380,'#d4a32a',{top:'maillot',topCol:'#d4a32a',motif:'etoile',veste:'aucune',botType:'short',botCol:'#17120e',acc:'couronne',accCol:'#d4a32a',cou:'chaine'}),
    tenue('vague','Équipe de la plage',210,'#1f6f6a',{top:'debardeur',topCol:'#1f6f6a',topCol2:'#f1ece2',motif:'ocean',veste:'aucune',botType:'bermuda',botCol:'#f1ece2',acc:'bob',accCol:'#f1ece2',lunettes:'soleil',cou:'hawai'}),
    tenue('neon','Équipe néon',300,'#7c46c8',{top:'maillot',topCol:'#7c46c8',topCol2:'#3fe0ff',motif:'synthwave',veste:'aucune',botType:'short',botCol:'#17120e',acc:'aucun',lunettes:'visiere',shoe:'led'}),
    tenue('feu','En feu',520,'#e2361b',{top:'maillot',topCol:'#e2361b',topCol2:'#f3c623',motif:'lave',veste:'aucune',botType:'short',botCol:'#17120e',hair:'feu',acc:'aucun',aura:'flammes'})]};
  var NEIGE={n:'Vestiaire d\'hiver',l:[MOI,
    tenue('rouge','Doudoune rouge',50,'#e2361b',{veste:'doudoune',vesteCol:'#e2361b',botType:'cargo',botCol:'#17120e',acc:'bonnet',accCol:'#f1ece2',cou:'echarpe'}),
    tenue('bleu','Pro de la glisse',120,'#3a6ad8',{veste:'coupevent',vesteCol:'#3a6ad8',botType:'cargo',botCol:'#4a4a52',acc:'casque',accCol:'#f1ece2',lunettes:'ski',glassCol:'#d4a32a'}),
    tenue('or','Combinaison dorée',350,'#d4a32a',{veste:'doudoune',vesteCol:'#d4a32a',botType:'jogging',botCol:'#17120e',acc:'casque',accCol:'#d4a32a',lunettes:'ski',glassCol:'#17120e'}),
    tenue('lutin','Lutin',200,'#3f7a3a',{top:'sweat',topCol:'#3f7a3a',topCol2:'#f1ece2',motif:'uni',veste:'aucune',botType:'jogging',botCol:'#d0241a',acc:'noel',cou:'cloche',shoe:'bottes'}),
    tenue('aurore','Aurore',300,'#7c46c8',{veste:'doudoune',vesteCol:'#7c46c8',botType:'cargo',botCol:'#1c2a4a',acc:'bonnet',accCol:'#3fe0ff',lunettes:'ski',glassCol:'#e86aa8',cou:'echarpe'}),
    tenue('glace','Prince des glaces',560,'#9fe0ff',{top:'kimono',topCol:'#bfe4f4',topCol2:'#3a6ad8',motif:'uni',veste:'aucune',botType:'jogging',botCol:'#f1ece2',acc:'cristal',back:'cape',accCol:'#3a6ad8',aura:'neige'})]};
  var METIER={n:'Vestiaire',l:[MOI,
    tenue('bleu','Bleu de travail',50,'#3b5f8f',{top:'tshirt',topCol:'#f1ece2',motif:'uni',veste:'jean',vesteCol:'#3a6ad8',botType:'jean',botCol:'#3b5f8f',acc:'casquette',accCol:'#3a6ad8'}),
    tenue('vert','Fermier',110,'#3f7a3a',{top:'chemise',topCol:'#3f7a3a',motif:'carreaux',veste:'aucune',botType:'cargo',botCol:'#6a5236',acc:'chapeau',accCol:'#6a5236'}),
    tenue('chic','Grande classe',300,'#17120e',{top:'chemise',topCol:'#f1ece2',motif:'uni',veste:'blazer',vesteCol:'#17120e',botType:'jean',botCol:'#17120e',acc:'aucun',cou:'noeud'}),
    tenue('cowboy','Au ranch',170,'#c9a27a',{top:'chemise',topCol:'#c9a27a',topCol2:'#6a5236',motif:'carreaux',veste:'gilet',vesteCol:'#6a5236',botType:'jean',botCol:'#2a3a5a',shoe:'bottes',acc:'cowboy',accCol:'#6a5236'}),
    tenue('livreur','Livreur en rollers',240,'#f08a1c',{top:'polo',topCol:'#f08a1c',motif:'uni',veste:'aucune',botType:'short',botCol:'#17120e',shoe:'rollers',shoeCol:'#f08a1c',acc:'casquette',accCol:'#f08a1c',back:'sac'}),
    tenue('robot','Technicien',450,'#4a4a52',{top:'combi',topCol:'#4a4a52',topCol2:'#3fe09a',motif:'uni',veste:'aucune',botType:'cargo',botCol:'#4a4a52',shoe:'led',acc:'casque',accCol:'#17120e',lunettes:'visiere'})]};
  var AVENTURE={n:'Coffre à tenues',l:[MOI,
    tenue('explo','Explorateur',50,'#6a5236',{top:'chemise',topCol:'#6a5236',motif:'uni',veste:'aucune',botType:'cargo',botCol:'#56643a',acc:'chapeau',accCol:'#6a5236',back:'sac'}),
    tenue('ninja','Ninja',150,'#17120e',{top:'colroule',topCol:'#17120e',motif:'uni',veste:'aucune',botType:'jogging',botCol:'#17120e',acc:'masque',accCol:'#e2361b',back:'katana'}),
    tenue('heros','Super-héros',260,'#e2361b',{top:'longues',topCol:'#e2361b',motif:'eclair',veste:'aucune',botType:'jogging',botCol:'#2a3a5a',back:'cape',acc:'aucun'}),
    tenue('ange','Petit ange',420,'#f1ece2',{top:'sweat',topCol:'#f1ece2',motif:'uni',veste:'aucune',botType:'jogging',botCol:'#f1ece2',back:'ailes',acc:'aureole'}),
    tenue('pirate','Pirate',220,'#8a2a1e',{top:'chemise',topCol:'#f1ece2',topCol2:'#8a2a1e',motif:'raye',veste:'blazer',vesteCol:'#8a2a1e',botType:'cargo',botCol:'#17120e',shoe:'bottes',acc:'pirate',accCol:'#17120e'}),
    tenue('cosmo','Cosmonaute',360,'#f1ece2',{top:'combi',topCol:'#f1ece2',topCol2:'#e2361b',motif:'uni',veste:'aucune',botType:'cargo',botCol:'#f1ece2',shoe:'bottes',shoeCol:'#f1ece2',acc:'astronaute',accCol:'#e2361b',back:'aucun'}),
    tenue('samou','Samouraï',480,'#17120e',{top:'kimono',topCol:'#8a2a1e',topCol2:'#17120e',motif:'uni',veste:'aucune',botType:'large',botCol:'#17120e',acc:'samourai',accCol:'#8a1f1a',back:'katana'}),
    tenue('dragon','Chevalier dragon',800,'#d4a32a',{top:'armure',topCol:'#4a4a52',topCol2:'#d4a32a',motif:'uni',veste:'aucune',botType:'jogging',botCol:'#4a4a52',shoe:'bottes',shoeCol:'#9a968e',acc:'aucun',back:'dragon',accCol:'#8a2a1e'})]};
  var FETE={n:'Loge',l:[MOI,
    tenue('disco','Disco',60,'#7c46c8',{top:'chemise',topCol:'#7c46c8',motif:'etoile',veste:'aucune',botType:'large',botCol:'#f1ece2',hair:'afro',acc:'aucun',lunettes:'soleil'}),
    tenue('rock','Rockeur',150,'#17120e',{top:'tshirt',topCol:'#17120e',motif:'flamme',veste:'cuir',vesteCol:'#17120e',botType:'jean',botCol:'#17120e',hair:'crete',back:'guitare',acc:'aucun'}),
    tenue('star','La star',350,'#d4a32a',{top:'chemise',topCol:'#17120e',motif:'uni',veste:'blazer',vesteCol:'#d4a32a',botType:'jean',botCol:'#17120e',acc:'aucun',lunettes:'aviateur',cou:'chaine'}),
    tenue('retro','Borne d\'arcade',210,'#3a6ad8',{top:'tshirt',topCol:'#1c2a4a',topCol2:'#3a6ad8',motif:'pixels',veste:'aucune',botType:'jean',botCol:'#4a4a52',shoe:'led',acc:'casquergb',lunettes:'pixel'}),
    tenue('lapin','Lapin chanceux',280,'#e86aa8',{top:'sweat',topCol:'#e86aa8',motif:'coeur',veste:'aucune',botType:'jogging',botCol:'#f1ece2',acc:'lapin',back:'nounours'}),
    tenue('magie','Magicien',460,'#3a2a7a',{top:'chemise',topCol:'#f1ece2',motif:'uni',veste:'blazer',vesteCol:'#3a2a7a',botType:'jean',botCol:'#17120e',acc:'hautdeforme',cou:'noeud',back:'etoilee',accCol:'#3a2a7a',aura:'etincelles'})]};
  function col(n,first,c,l){return {n:n,l:[it('0',first,0,c)].concat(l)}}
  /* une famille = une seule garde-robe : une tenue achetée dans un jeu sert dans tous les jeux de la même famille */
  [[SPORT,'Tenues de sport'],[NEIGE,'Tenues d\'hiver'],[METIER,'Tenues de travail'],[AVENTURE,'Tenues d\'aventure'],[FETE,'Tenues de fête']].forEach(function(x){x[0].f=x[1]});
  var S={
    mjpompiers:col('Garage','Camion rouge','#e2361b',[it('jaune','Camion jaune',50,'#f3a81c'),it('bleu','Camion bleu nuit',120,'#2f4fa8'),it('vert','Camion menthe',200,'#2fae7c'),it('rose','Camion bonbon',260,'#f0609a'),it('noir','Camion furtif',320,'#2b2826'),it('or','Camion en or',700,'#d9a520',{m:.65})]),
    mjserveur:METIER,
    mjbille:col('Sac de billes','Bille d\'acier','#dfe6ee',[it('rubis','Rubis',40,'#d42a3a'),it('ocean','Océan',90,'#2f8fe0'),it('jade','Jade',150,'#2fae7c'),it('nuit','Bille de nuit',240,'#2a2440'),it('ambre','Ambre',300,'#e8842a'),it('perle','Perle rose',420,'#f0b8cc'),it('or','Bille en or',600,'#e9b923')]),
    mjbarbouille:col('Pots de peinture','Bleu','#3fa9ff',[it('violet','Violet',40,'#8a4be0'),it('rose','Rose bonbon',90,'#ff6fb0'),it('orange','Orange',150,'#ff8a1f'),it('turq','Turquoise',220,'#1fc8c0'),it('menthe','Menthe',280,'#3fe09a'),it('soleil','Soleil',340,'#ffc91f'),it('noir','Encre noire',400,'#3a3632')]),
    mjgrenouille:col('La mare','Rainette','#4fb54a',[it('bleu','Dendrobate bleue',60,'#2f7fe0'),it('rouge','Grenouille tomate',120,'#e0482a'),it('violet','Grenouille violette',200,'#8a55d8'),it('neige','Grenouille des neiges',300,'#dfe8ec'),it('nuit','Grenouille de minuit',420,'#2a2a5a'),it('or','Grenouille en or',650,'#e0ac20')]),
    mjsurf:col('Surf shop','Planche jaune','#f3c623',[it('rouge','Lave',50,'#e2361b',{v2:0xf3c623}),it('bleu','Lagon',100,'#1fa8d8',{v2:0xf1ece2}),it('vert','Palmier',180,'#2fae5c',{v2:0xf3c623}),it('noir','Requin noir',300,'#23202a',{v2:0x3fe0ff}),it('rose','Coucher de soleil',420,'#ff6f91',{v2:0xffc23a}),it('neon','Vague néon',560,'#7c46c8',{v2:0x3fe0ff}),it('or','Planche en or',800,'#e0ac20',{v2:0xfff2b0})]),
    m3chamboule:col('Panier de balles','Balle classique','#f1ece2',[it('rouge','Balle rouge',40,'#e2361b',{v2:0xf1ece2}),it('tennis','Balle fluo',90,'#c8e83a',{v2:0xf1ece2}),it('basket','Balle orange',150,'#e87a2a',{v2:0x141210}),it('nuit','Boulet noir',260,'#2b2826',{v2:0xf3c623}),it('neige','Boule de neige',340,'#eaf4fa',{v2:0x9fd0ea}),it('or','Balle en or',600,'#e0ac20',{v2:0xfff2b0})]),
    m3nuages:AVENTURE,
    m3boxe:col('Salle de boxe','Sac rouge','#e2361b',[it('bleu','Sac bleu',50,'#2f6fd0'),it('vert','Sac vert',110,'#2f9a5c'),it('noir','Sac noir pro',220,'#2b2826'),it('rose','Sac rose',300,'#f0609a'),it('nuit','Sac cosmique',440,'#4a2a8a'),it('or','Sac de champion',650,'#d9a520')]),
    m3ricochets:col('Sac de galets','Galet gris','#4a4640',[it('blanc','Galet blanc',40,'#e8e2d6'),it('brique','Tuile cassée',90,'#b5533c'),it('jade','Jade',170,'#2fae7c'),it('ame','Améthyste',280,'#8a55d8'),it('rubis','Rubis brut',400,'#c8203a'),it('or','Pépite',650,'#e0ac20',{m:.6})]),
    m3trampoline:SPORT,m3dalles:AVENTURE,
    m3prisonniers:SPORT,m3petanque:SPORT,m3volley:SPORT,m3sprint:SPORT,m3jongles:SPORT,m3plongeon:SPORT,m3flechettes:SPORT,m3marteau:FETE,m3danse:FETE,m3pinata:FETE,mjequilibre:FETE,
    m3slalom:NEIGE,m3patinoire:NEIGE,m3curling:NEIGE,m3poules:METIER,m3tondeuse:METIER,m3livreur:METIER,m3pieces:AVENTURE,m3soleil:AVENTURE,m3sol:AVENTURE,m3tour:AVENTURE,m3cambriole:AVENTURE,m3parachute:AVENTURE};
  PP.avSkins=function(id){return S[id]||null};
  /* tous les jeux qui ont le même vestiaire que « id » (lui compris) */
  PP.avSkins.freres=function(id){return S[id]?Object.keys(S).filter(function(k){return S[k]===S[id]}):[id]};
  PP.avSkins.jeux=function(){return Object.keys(S)};
})();

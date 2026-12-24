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
    tenue('champ','Champion',380,'#d4a32a',{top:'maillot',topCol:'#d4a32a',motif:'etoile',veste:'aucune',botType:'short',botCol:'#17120e',acc:'couronne',accCol:'#d4a32a',cou:'chaine'})]};
  var NEIGE={n:'Vestiaire d\'hiver',l:[MOI,
    tenue('rouge','Doudoune rouge',50,'#e2361b',{veste:'doudoune',vesteCol:'#e2361b',botType:'cargo',botCol:'#17120e',acc:'bonnet',accCol:'#f1ece2',cou:'echarpe'}),
    tenue('bleu','Pro de la glisse',120,'#3a6ad8',{veste:'coupevent',vesteCol:'#3a6ad8',botType:'cargo',botCol:'#4a4a52',acc:'casque',accCol:'#f1ece2',lunettes:'ski',glassCol:'#d4a32a'}),
    tenue('or','Combinaison dorée',350,'#d4a32a',{veste:'doudoune',vesteCol:'#d4a32a',botType:'jogging',botCol:'#17120e',acc:'casque',accCol:'#d4a32a',lunettes:'ski',glassCol:'#17120e'})]};
  var METIER={n:'Vestiaire',l:[MOI,
    tenue('bleu','Bleu de travail',50,'#3b5f8f',{top:'tshirt',topCol:'#f1ece2',motif:'uni',veste:'jean',vesteCol:'#3a6ad8',botType:'jean',botCol:'#3b5f8f',acc:'casquette',accCol:'#3a6ad8'}),
    tenue('vert','Fermier',110,'#3f7a3a',{top:'chemise',topCol:'#3f7a3a',motif:'carreaux',veste:'aucune',botType:'cargo',botCol:'#6a5236',acc:'chapeau',accCol:'#6a5236'}),
    tenue('chic','Grande classe',300,'#17120e',{top:'chemise',topCol:'#f1ece2',motif:'uni',veste:'blazer',vesteCol:'#17120e',botType:'jean',botCol:'#17120e',acc:'aucun',cou:'noeud'})]};
  var AVENTURE={n:'Coffre à tenues',l:[MOI,
    tenue('explo','Explorateur',50,'#6a5236',{top:'chemise',topCol:'#6a5236',motif:'uni',veste:'aucune',botType:'cargo',botCol:'#56643a',acc:'chapeau',accCol:'#6a5236',back:'sac'}),
    tenue('ninja','Ninja',150,'#17120e',{top:'colroule',topCol:'#17120e',motif:'uni',veste:'aucune',botType:'jogging',botCol:'#17120e',acc:'masque',accCol:'#e2361b',back:'katana'}),
    tenue('heros','Super-héros',260,'#e2361b',{top:'longues',topCol:'#e2361b',motif:'eclair',veste:'aucune',botType:'jogging',botCol:'#2a3a5a',back:'cape',acc:'aucun'}),
    tenue('ange','Petit ange',420,'#f1ece2',{top:'sweat',topCol:'#f1ece2',motif:'uni',veste:'aucune',botType:'jogging',botCol:'#f1ece2',back:'ailes',acc:'aureole'})]};
  var FETE={n:'Loge',l:[MOI,
    tenue('disco','Disco',60,'#7c46c8',{top:'chemise',topCol:'#7c46c8',motif:'etoile',veste:'aucune',botType:'large',botCol:'#f1ece2',hair:'afro',acc:'aucun',lunettes:'soleil'}),
    tenue('rock','Rockeur',150,'#17120e',{top:'tshirt',topCol:'#17120e',motif:'flamme',veste:'cuir',vesteCol:'#17120e',botType:'jean',botCol:'#17120e',hair:'crete',back:'guitare',acc:'aucun'}),
    tenue('star','La star',350,'#d4a32a',{top:'chemise',topCol:'#17120e',motif:'uni',veste:'blazer',vesteCol:'#d4a32a',botType:'jean',botCol:'#17120e',acc:'aucun',lunettes:'aviateur',cou:'chaine'})]};
  function col(n,first,c,l){return {n:n,l:[it('0',first,0,c)].concat(l)}}
  var S={
    mjpompiers:col('Garage','Camion rouge','#e2361b',[it('jaune','Camion jaune',50,'#f3a81c'),it('bleu','Camion bleu nuit',120,'#2f4fa8'),it('vert','Camion menthe',200,'#2fae7c'),it('noir','Camion furtif',320,'#2b2826'),it('or','Camion en or',700,'#d9a520',{m:.65})]),
    mjserveur:METIER,
    mjbille:col('Sac de billes','Bille d\'acier','#dfe6ee',[it('rubis','Rubis',40,'#d42a3a'),it('ocean','Océan',90,'#2f8fe0'),it('jade','Jade',150,'#2fae7c'),it('nuit','Bille de nuit',240,'#2a2440'),it('or','Bille en or',600,'#e9b923')]),
    mjbarbouille:col('Pots de peinture','Bleu','#3fa9ff',[it('violet','Violet',40,'#8a4be0'),it('rose','Rose bonbon',90,'#ff6fb0'),it('orange','Orange',150,'#ff8a1f'),it('turq','Turquoise',220,'#1fc8c0'),it('noir','Encre noire',400,'#3a3632')]),
    mjgrenouille:col('La mare','Rainette','#4fb54a',[it('bleu','Dendrobate bleue',60,'#2f7fe0'),it('rouge','Grenouille tomate',120,'#e0482a'),it('violet','Grenouille violette',200,'#8a55d8'),it('neige','Grenouille des neiges',300,'#dfe8ec'),it('or','Grenouille en or',650,'#e0ac20')]),
    mjsurf:col('Surf shop','Planche jaune','#f3c623',[it('rouge','Lave',50,'#e2361b',{v2:0xf3c623}),it('bleu','Lagon',100,'#1fa8d8',{v2:0xf1ece2}),it('vert','Palmier',180,'#2fae5c',{v2:0xf3c623}),it('noir','Requin noir',300,'#23202a',{v2:0x3fe0ff}),it('rose','Coucher de soleil',420,'#ff6f91',{v2:0xffc23a}),it('or','Planche en or',800,'#e0ac20',{v2:0xfff2b0})]),
    m3chamboule:col('Panier de balles','Balle classique','#f1ece2',[it('rouge','Balle rouge',40,'#e2361b',{v2:0xf1ece2}),it('tennis','Balle fluo',90,'#c8e83a',{v2:0xf1ece2}),it('basket','Balle orange',150,'#e87a2a',{v2:0x141210}),it('nuit','Boulet noir',260,'#2b2826',{v2:0xf3c623}),it('or','Balle en or',600,'#e0ac20',{v2:0xfff2b0})]),
    m3nuages:AVENTURE,
    m3boxe:col('Salle de boxe','Sac rouge','#e2361b',[it('bleu','Sac bleu',50,'#2f6fd0'),it('vert','Sac vert',110,'#2f9a5c'),it('noir','Sac noir pro',220,'#2b2826'),it('rose','Sac rose',300,'#f0609a'),it('or','Sac de champion',650,'#d9a520')]),
    m3ricochets:col('Sac de galets','Galet gris','#4a4640',[it('blanc','Galet blanc',40,'#e8e2d6'),it('brique','Tuile cassée',90,'#b5533c'),it('jade','Jade',170,'#2fae7c'),it('ame','Améthyste',280,'#8a55d8'),it('or','Pépite',650,'#e0ac20',{m:.6})]),
    m3trampoline:SPORT,m3dalles:AVENTURE,
    m3prisonniers:SPORT,m3petanque:SPORT,m3volley:SPORT,m3sprint:SPORT,m3jongles:SPORT,m3plongeon:SPORT,m3flechettes:SPORT,m3marteau:FETE,m3danse:FETE,m3pinata:FETE,mjequilibre:FETE,
    m3slalom:NEIGE,m3patinoire:NEIGE,m3curling:NEIGE,m3poules:METIER,m3tondeuse:METIER,m3livreur:METIER,m3pieces:AVENTURE,m3soleil:AVENTURE,m3sol:AVENTURE,m3tour:AVENTURE,m3cambriole:AVENTURE,m3parachute:AVENTURE};
  PP.avSkins=function(id){return S[id]||null};
})();

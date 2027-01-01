/* Pixel Pause — ton perso : un personnage 3D à personnaliser en détail
   (forme de tête, yeux, sourcils, expression, cheveux, haut, veste, bas, chaussures, lunettes, bijoux, accessoires),
   gardé dans ton compte (sauvegarde immédiate), affiché dans les salons, sur l'accueil, sur ton compte et dans les jeux 3D.
   v4 : modèle refait (plus de détails, mains avec pouce, nez, paupières), beaucoup plus d'options, couleur libre partout. */
/* v9 : corps et visage redessinés (épaules, mâchoire, iris détaillés, joues posées sur la peau, plis des tissus), contour d'épaisseur
   régulière, pièces fusionnées par articulation (3 à 4 fois moins d'objets à dessiner), reflets et ombres sur la scène, marche, repos et
   animations refaits. Les articles de la boutique (vêtements, auras, compagnons, animations) sont dans garderobe.js (PP.garde0).
   v8 : vêtements refaits (torse mieux formé, chaque haut/veste est une couche ajustée, détails cousus sur le tissu au lieu de boîtes : poches, boutons, fermetures, revers ; semelles découpées, lacets dessinés) et dreads refaits.
   v7 : cheveux refaits : une coque lisse par coiffure qui suit le crâne, ligne des cheveux nette (frange en pointes, raie, nuque), reflet, cheveux longs qui tombent vraiment ; mèches et queues = tubes effilés.
   v6 : finitions plus propres : bras et jambes fuselés (plus de tubes), vraies mains avec doigts, dessus des cheveux qui épouse le crâne, mèches douces, trait de cils, contours seulement sur les grandes formes (moins de traits parasites, un peu plus léger à afficher). */
PP.perso=(function(){
  'use strict';
  var G0=PP.garde0||{items:{},noms:{},acc:{},back:{},lun:{},cou:{},top:{},shoe:{},hair:{},motif:{},danse:{},chapeaux:[]};
  var $=PP.$,esc=PP.esc,T_=function(s){return PP.t?PP.t(s):s};
  /* palettes communes */
  var CLOTH=['#17120e','#f1ece2','#ffffff','#e2361b','#8a2a1e','#f08a1c','#d4a32a','#f3e27a','#3f7a3a','#56643a','#9cc36a','#1f6f6a','#4aa3b8','#2f4f86','#3a6ad8','#1c2a4a','#7c46c8','#e86aa8','#f4b6c8','#6a5236','#c9a27a','#4a4a52','#9a968e'];
  var OPT={
    skin:['#fbe8d8','#f6dcc4','#eec3a0','#e4b48e','#d9a07a','#c98d63','#b97a52','#a3673f','#8d5634','#734328','#5e3820','#432817'],
    headShape:['rond','ovale','carre','long','coeur','large'],
    nose:['petit','rond','pointu','large','retrousse'],
    marks:['aucune','rousseur','grain','cicatrice','pansement','peinture','joues'],
    eyeShape:['rond','amande','grands','fins','tombants','manga'],
    eyes:['#3a2616','#17120e','#6b4423','#a07a3a','#2f6fd0','#7ab4e8','#3f7a3a','#6a8a5a','#5a5a66','#9aa3ad','#7c46c8','#c0392b','#d4a32a','#4aa3b8'],
    brows:['normaux','epais','fins','arques','droits','aucun'],
    expr:['calme','joyeux','colere','triste','surpris','malin','fatigue','determine'],
    hair:['rase','degrade','court','meche','boucle','long','queue','tresses','afro','crete','chignon','mulet','undercut','pics','dreads','carre','frange','couettes','vagues','bouclong','banane','chauve'],
    beard:['aucune','moustache','courte','bouc','longue','collier'],
    mouth:['sourire','grand','dents','neutre','moue','o','langue'],
    motif:['uni','raye','logo','eclair','flamme','coeur','damier','etoile','camo','numero','smiley','carreaux','bande'],
    botType:['jean','jogging','short','cargo','large','bermuda','jupe'],
    back:['aucun','sac','cape','ailes','guitare','skate','jetpack','katana'],
    hairCol:['#17120e','#2b1b12','#3a2416','#6e4322','#8a4a22','#b8834a','#e6cf96','#f3e8c8','#a8a29a','#e2361b','#f08a1c','#3a6ad8','#4aa3b8','#3f7a3a','#7c46c8','#e86aa8'],
    top:['tshirt','longues','sweat','veste','debardeur','polo','chemise','colroule','maillot'],
    topCol:CLOTH,topCol2:CLOTH,
    veste:['aucune','bomber','teddy','doudoune','gilet','jean','cuir','blazer','coupevent'],
    vesteCol:CLOTH,
    botCol:['#17120e','#2a3a5a','#3b5f8f','#8fb0d8','#4a4a52','#9a968e','#6a5236','#c9a27a','#56643a','#c9c1b2','#f1ece2','#8a2a1e','#e2361b','#7c46c8','#e86aa8'],
    shoe:['baskets','montantes','running','bottes','sandales','mocassins'],
    shoeCol:CLOTH,shoeCol2:['#f4f1ea','#17120e','#e2361b','#d4a32a','#3a6ad8','#3f7a3a','#e86aa8','#6a5236'],
    acc:['aucun','casquette','bonnet','chapeau','beret','bob','bandana','casque','couronne','masque','cornes','aureole','oreilles','lunettes'],
    accCol:CLOTH,
    lunettes:['aucune','rondes','carrees','soleil','aviateur','ski'],
    glassCol:['#17120e','#d4a32a','#9a968e','#e2361b','#3a6ad8','#f1ece2','#e86aa8'],
    cou:['aucun','chaine','echarpe','perles','noeud','cravate','boucles']
  };
  /* à part : les robots des jeux tirent leur tenue au hasard dans OPT, ils n'ont ni aura ni compagnon */
  var OPT2={aura:['aucune'],ami:['aucun'],danse:['coucou','victoire','applaudir']};
  function liste(k){return OPT[k]||OPT2[k]||[]}
  /* v5 : vêtements de la boutique (achetés en zgegcoins, voir shop.js) : options en plus, verrouillées tant qu'on ne les a pas achetées.
     Achats : PP.text('garde-robe') = {o:['motif:or',…]} → sauvegardé sur le compte comme le reste. */
  var PREMIUM={
    'motif:or':{n:'Paillettes d\'or',p:250,d:'Un haut qui brille de partout'},
    'motif:galaxie':{n:'Galaxie',p:300,d:'Nébuleuse violette et étoiles'},
    'motif:tigre':{n:'Tigre',p:200,d:'Rayures de fauve'},
    'motif:arcenciel':{n:'Arc-en-ciel',p:200,d:'Toutes les couleurs en bandes'},
    'motif:graffiti':{n:'Graffiti',p:250,d:'Taches et coulures de bombe'},
    'motif:zgeg':{n:'Logo zgegcoin',p:400,d:'La pièce dorée du site en grand'},
    'acc:hautdeforme':{n:'Haut-de-forme',p:450,d:'Chapeau de magicien avec ruban'},
    'acc:viking':{n:'Casque viking',p:600,d:'Métal et cornes'},
    'acc:sombrero':{n:'Sombrero',p:500,d:'Très, très large'},
    'back:bouclier':{n:'Bouclier',p:700,d:'Bouclier rond dans le dos'},
    'back:ailesor':{n:'Ailes d\'or',p:1500,d:'Les ailes, version dorée'}};
  Object.keys(G0.items).forEach(function(id){PREMIUM[id]=G0.items[id]});
  Object.keys(PREMIUM).forEach(function(id){var kv=id.split(':'),it=PREMIUM[id];it.k=kv[0];it.v=kv[1];it.id=id;it.r=it.r||(it.p<300?'c':it.p<700?'e':it.p<1500?'l':'m');if(liste(kv[0]).indexOf(kv[1])<0)liste(kv[0]).push(kv[1])});
  function gardeData(){var o=null;try{o=JSON.parse(PP.text('garde-robe'))}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];o.o=o.o.filter(function(id){return PREMIUM[id]});if(!Array.isArray(o.c))o.c=[];return o}
  function isPrem(k,v){return !!PREMIUM[k+':'+v]}
  function owns(k,v){return !isPrem(k,v)||gardeData().o.indexOf(k+':'+v)>=0}
  function zgCoins(){return Math.max(0,Math.round(+(PP.zg?PP.zg.coins():PP.store('zg'))||0))}
  function ecrisGarde(o){PP.text('garde-robe',JSON.stringify({o:o.o,c:o.c}));if(PP.cloud&&PP.cloud.saveSoon)PP.cloud.saveSoon();try{document.dispatchEvent(new CustomEvent('pp-shop'))}catch(e){}}
  function nb(n){return n.toLocaleString('fr-FR')}
  /* offres du jour : 4 articles à −30 %, les mêmes pour tout le monde, qui changent à minuit */
  function jour(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
  function offres(){var l=Object.keys(PREMIUM).filter(function(id){return !PREMIUM[id].don}).sort(),x=jour(),out=[];while(out.length<4&&l.length){x=(x*1103515245+12345)%2147483648;out.push(l.splice(Math.floor(x/2147483648*l.length),1)[0])}return out}
  function prix(id){var it=PREMIUM[id];if(!it)return 0;return offres().indexOf(id)>=0?Math.round(it.p*.07)*10:it.p}
  function paye(p){var c=zgCoins();if(c<p){PP.toast('Pas assez de zgegcoins ('+nb(c)+' / '+nb(p)+')','warn');return false}PP.store('zg',c-p);try{PP.zg&&PP.zg.refresh()}catch(e){}return true}
  /* achat d'un ou plusieurs articles : retire les zgegcoins, les ajoute à la garde-robe ; wear=true les met tout de suite sur le perso */
  function buyCloth(id,wear){return buyLot([id],wear)}
  function prixLot(ids,rem){var o=gardeData().o,t=0;ids.forEach(function(id){if(PREMIUM[id]&&o.indexOf(id)<0)t+=prix(id)});return Math.round(t*(1-(rem||0))/10)*10}
  function buyLot(ids,wear,rem,nom){ids=ids.filter(function(id){return PREMIUM[id]});var o=gardeData(),neufs=ids.filter(function(id){return o.o.indexOf(id)<0});if(!neufs.length)return true;
    if(neufs.some(function(id){return PREMIUM[id].don}))return false;
    var p=prixLot(ids,rem);if(!paye(p))return false;o.o=o.o.concat(neufs);ecrisGarde(o);
    if(wear){var a=get();ids.forEach(function(id){a[PREMIUM[id].k]=PREMIUM[id].v});set(a)}
    PP.toast((nom||(neufs.length>1?neufs.length+' articles':PREMIUM[neufs[0]].n))+' : acheté (−'+nb(p)+' zgegcoins)','ok');try{PP.sfx&&PP.sfx.play('win')}catch(e){}return true}
  /* collection : des cadeaux quand la garde-robe grandit */
  var PALIERS=[{n:5,z:150},{n:12,z:400},{n:25,z:1000},{n:45,id:'aura:legende'}];
  function offert(id){return !!PREMIUM[id].don}
  function collection(){var o=gardeData();return {n:o.o.filter(function(id){return !offert(id)}).length,tot:Object.keys(PREMIUM).filter(function(id){return !offert(id)}).length,
    paliers:PALIERS.filter(function(p){return !p.id||PREMIUM[p.id]}).map(function(p){return {n:p.n,z:p.z,id:p.id,pris:o.c.indexOf(p.n)>=0}})}}
  function cadeau(n){var c=collection(),p=c.paliers.filter(function(x){return x.n===n})[0];if(!p||p.pris||c.n<n)return false;var o=gardeData();o.c.push(n);if(p.id&&o.o.indexOf(p.id)<0)o.o.push(p.id);ecrisGarde(o);
    if(p.z){PP.store('zg',zgCoins()+p.z);try{PP.zg&&PP.zg.refresh()}catch(e){}}PP.toast('Cadeau de collection : '+(p.z?nb(p.z)+' zgegcoins':PREMIUM[p.id].n)+' !','ok');try{PP.sfx&&PP.sfx.play('win')}catch(e){}return true}
  var NAMES={rase:'Rasé',court:'Court',meche:'Mèche',long:'Long',afro:'Afro',crete:'Crête',chignon:'Chignon',tshirt:'T-shirt',sweat:'Sweat à capuche',veste:'Veste ouverte',debardeur:'Débardeur',
    aucun:'Aucun',lunettes:'Lunettes',casquette:'Casquette',bandana:'Bandana',casque:'Casque audio',couronne:'Couronne',masque:'Masque',
    degrade:'Dégradé',boucle:'Bouclé',queue:'Queue de cheval',tresses:'Tresses',aucune:'Aucune',moustache:'Moustache',courte:'Barbe courte',bouc:'Bouc',longue:'Barbe longue',collier:'Collier',
    sourire:'Sourire',grand:'Grand sourire',dents:'Dents',neutre:'Neutre',moue:'En coin',o:'Surpris',langue:'Langue',uni:'Uni',raye:'Rayé',logo:'Logo PP',eclair:'Éclair',flamme:'Flammes',coeur:'Cœur',
    damier:'Damier',etoile:'Étoile',camo:'Camouflage',numero:'Numéro',smiley:'Smiley',carreaux:'Carreaux',bande:'Bande',
    jean:'Jean',jogging:'Jogging',short:'Short',cargo:'Cargo',large:'Large',bermuda:'Bermuda',jupe:'Jupe',
    sac:'Sac à dos',cape:'Cape',ailes:'Ailes',guitare:'Guitare',skate:'Skate',jetpack:'Jetpack',katana:'Katana',
    rond:'Rond',ovale:'Ovale',carre:'Carré',
    petit:'Petit',pointu:'Pointu',retrousse:'Retroussé',
    rousseur:'Taches de rousseur',grain:'Grain de beauté',cicatrice:'Cicatrice',pansement:'Pansement',peinture:'Peinture de guerre',joues:'Joues roses',
    amande:'Amande',grands:'Grands',fins:'Plissés',tombants:'Tombants',manga:'Manga',
    normaux:'Normaux',epais:'Épais',arques:'Arqués',droits:'Droits',
    calme:'Calme',joyeux:'Joyeux',colere:'En colère',triste:'Triste',surpris:'Surpris',malin:'Malin',fatigue:'Fatigué',determine:'Déterminé',
    mulet:'Mulet',undercut:'Undercut',pics:'Piques',dreads:'Dreads',frange:'Frange',couettes:'Couettes',chauve:'Chauve',
    longues:'Manches longues',polo:'Polo',chemise:'Chemise',colroule:'Col roulé',maillot:'Maillot',
    bomber:'Bomber',doudoune:'Doudoune',cuir:'Cuir',blazer:'Blazer',coupevent:'Coupe-vent',
    baskets:'Baskets',montantes:'Montantes',running:'Running',bottes:'Bottes',sandales:'Sandales',mocassins:'Mocassins',
    bonnet:'Bonnet',chapeau:'Chapeau',beret:'Béret',bob:'Bob',cornes:'Cornes',aureole:'Auréole',oreilles:'Oreilles de chat',
    rondes:'Rondes',carrees:'Carrées',soleil:'Soleil',aviateur:'Aviateur',ski:'Masque de ski',
    or:'Paillettes d\'or',galaxie:'Galaxie',tigre:'Tigre',arcenciel:'Arc-en-ciel',graffiti:'Graffiti',zgeg:'Logo zgegcoin',hautdeforme:'Haut-de-forme',viking:'Casque viking',sombrero:'Sombrero',bouclier:'Bouclier',ailesor:'Ailes d\'or',
    chaine:'Chaîne',echarpe:'Écharpe',perles:'Perles',noeud:'Nœud pap',cravate:'Cravate',boucles:'Boucles d\'oreilles'};
  Object.assign(NAMES,{vagues:'Ondulés longs',bouclong:'Bouclés longs',banane:'Banane',teddy:'Teddy',gilet:'Doudoune sans manches',coucou:'Coucou',victoire:'Victoire',applaudir:'Applaudir'},G0.noms);
  /* un même mot peut avoir deux sens selon la rangée */
  var NK={'headShape:coeur':'Cœur','brows:fins':'Fins','hair:carre':'Carré plongeant','veste:jean':'Veste en jean','acc:lunettes':'Lunettes (ancien)'};Object.keys(PREMIUM).forEach(function(id){NK[id]=PREMIUM[id].n});
  function nm(k,v){return NK[k+':'+v]||NAMES[v]||v}
  var DEF={skin:'#d9a07a',headShape:'rond',nose:'petit',marks:'aucune',eyeShape:'rond',eyes:'#3a2616',brows:'normaux',expr:'calme',
    hair:'court',hairCol:'#17120e',beard:'aucune',mouth:'sourire',
    top:'sweat',topCol:'#e2361b',topCol2:'#f1ece2',motif:'uni',veste:'aucune',vesteCol:'#2f4f86',
    botType:'jean',botCol:'#2a3a5a',shoe:'baskets',shoeCol:'#f1ece2',shoeCol2:'#f4f1ea',
    acc:'aucun',accCol:'#17120e',lunettes:'aucune',glassCol:'#17120e',cou:'aucun',back:'aucun',aura:'aucune',ami:'aucun',danse:'coucou'};
  /* motif imprimé sur le haut (texture dessinée) ; c2 = couleur secondaire du haut */
  var texCache={};
  function topTex(T,col,motif,c2,det,hd){var k=(hd?'H':'')+col+motif+(c2||'')+(det?JSON.stringify(det):'');if(texCache[k])return texCache[k];var c=document.createElement('canvas');var ech=hd?2:1;c.width=512*ech;c.height=256*ech;var g=c.getContext('2d');g.scale(ech,ech);
    var base=new T.Color(col),lum=base.r*.3+base.g*.55+base.b*.15,ink=lum>.55?'#17120e':'#f1ece2',sec=c2&&c2!==col?c2:ink;g.fillStyle=col;g.fillRect(0,0,512,256);
    /* tissu : petit grain */
    for(var i=0;i<900;i++){g.fillStyle='rgba('+(lum>.5?'0,0,0':'255,255,255')+','+(Math.random()*.05)+')';g.fillRect(Math.random()*512,Math.random()*256,2,2)}
    /* l'avant du torse est au milieu de la texture (u = 0,5), le haut de la poitrine vers le haut */
    var cx=256,cy=86;g.fillStyle=ink;g.strokeStyle=ink;
    if(motif==='raye'){g.fillStyle=sec;g.globalAlpha=.85;for(var y=30;y<256;y+=34)g.fillRect(0,y,512,12);g.globalAlpha=1}
    else if(motif==='logo'){g.strokeStyle=g.fillStyle=sec;g.beginPath();g.arc(cx,cy,30,0,7);g.lineWidth=6;g.stroke();g.font='bold 30px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('PP',cx,cy+2)}
    else if(motif==='eclair'){g.fillStyle='#f3c623';g.beginPath();g.moveTo(cx+8,cy-44);g.lineTo(cx-22,cy+6);g.lineTo(cx-2,cy+6);g.lineTo(cx-12,cy+46);g.lineTo(cx+24,cy-8);g.lineTo(cx+4,cy-8);g.closePath();g.fill();g.lineWidth=3;g.strokeStyle='#17120e';g.stroke()}
    else if(motif==='flamme'){var cols=['#e2361b','#f08a1c','#f3c623'];cols.forEach(function(cc,j){g.fillStyle=cc;g.beginPath();g.moveTo(0,256);for(var x=0;x<=512;x+=32){g.quadraticCurveTo(x+16,256-(120-j*30)-Math.sin(x*.07+j)*24,x+32,256-(40-j*10))}g.lineTo(512,256);g.closePath();g.fill()})}
    else if(motif==='coeur'){g.fillStyle=c2&&c2!==col?c2:'#e2361b';g.beginPath();g.moveTo(cx,cy+34);g.bezierCurveTo(cx-60,cy-6,cx-28,cy-48,cx,cy-18);g.bezierCurveTo(cx+28,cy-48,cx+60,cy-6,cx,cy+34);g.fill()}
    else if(motif==='damier'){g.fillStyle=sec;for(var dy=0;dy<256;dy+=32)for(var dx=0;dx<512;dx+=32)if(((dx+dy)/32)%2===0)g.fillRect(dx,dy,32,32)}
    else if(motif==='etoile'){g.fillStyle=c2&&c2!==col?c2:'#f3c623';g.beginPath();for(var s=0;s<10;s++){var r=s%2?18:42,an=-Math.PI/2+s*Math.PI/5;g.lineTo(cx+Math.cos(an)*r,cy+8+Math.sin(an)*r)}g.closePath();g.fill();g.lineWidth=3;g.strokeStyle='#17120e';g.stroke()}
    else if(motif==='camo'){var cc2=[new T.Color(col).multiplyScalar(.7).getStyle(),new T.Color(col).lerp(new T.Color('#17120e'),.5).getStyle(),new T.Color(col).lerp(new T.Color('#c9b48a'),.35).getStyle()];for(var q=0;q<70;q++){g.fillStyle=cc2[q%3];g.beginPath();g.ellipse(Math.random()*512,Math.random()*256,14+Math.random()*30,8+Math.random()*16,Math.random()*3,0,7);g.fill()}}
    else if(motif==='numero'){g.fillStyle=sec;g.font='bold 92px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';var nb=String(7+(col.charCodeAt(2)%3)*3);g.fillText(nb,cx,cy+30);g.fillText(nb,0,cy+30);g.fillText(nb,512,cy+30)}
    else if(motif==='smiley'){g.fillStyle='#f3c623';g.beginPath();g.arc(cx,cy+6,38,0,7);g.fill();g.lineWidth=4;g.strokeStyle='#17120e';g.stroke();g.fillStyle='#17120e';g.fillRect(cx-16,cy-8,7,14);g.fillRect(cx+9,cy-8,7,14);g.beginPath();g.arc(cx,cy+10,22,.2,Math.PI-.2);g.stroke()}
    else if(motif==='carreaux'){g.globalAlpha=.42;g.fillStyle=sec;for(var px=0;px<512;px+=48)g.fillRect(px,0,18,256);for(var py=0;py<256;py+=48)g.fillRect(0,py,512,18);g.globalAlpha=.25;g.fillStyle='#17120e';for(var px2=0;px2<512;px2+=48)g.fillRect(px2+30,0,3,256);for(var py2=0;py2<256;py2+=48)g.fillRect(0,py2+30,512,3);g.globalAlpha=1}
    else if(motif==='or'){var go=g.createLinearGradient(0,0,512,256);go.addColorStop(0,'#b8861a');go.addColorStop(.35,'#f3d36a');go.addColorStop(.6,'#c9971f');go.addColorStop(1,'#f6e08a');g.fillStyle=go;g.fillRect(0,0,512,256);
      for(var oi=0;oi<700;oi++){g.fillStyle=Math.random()<.5?'rgba(255,250,220,'+(.4+Math.random()*.6)+')':'rgba(120,80,10,'+(.2+Math.random()*.4)+')';var os=1+Math.random()*3;g.beginPath();g.arc(Math.random()*512,Math.random()*256,os,0,7);g.fill()}}
    else if(motif==='galaxie'){var gg=g.createRadialGradient(cx,cy,10,cx,cy,300);gg.addColorStop(0,'#7c46c8');gg.addColorStop(.45,'#2a1658');gg.addColorStop(1,'#0c0a1e');g.fillStyle=gg;g.fillRect(0,0,512,256);
      ['rgba(232,106,168,.35)','rgba(74,163,184,.3)'].forEach(function(cc,j){g.fillStyle=cc;for(var q=0;q<10;q++){g.beginPath();g.ellipse(60+Math.random()*400,40+Math.random()*180,30+Math.random()*60,12+Math.random()*20,Math.random()*3,0,7);g.fill()}});
      for(var si=0;si<160;si++){g.fillStyle='rgba(255,255,255,'+(.4+Math.random()*.6)+')';var ss=Math.random()<.1?2.4:1;g.fillRect(Math.random()*512,Math.random()*256,ss,ss)}}
    else if(motif==='tigre'){g.fillStyle='#f08a1c';g.fillRect(0,0,512,256);g.fillStyle='#17120e';for(var tx=0;tx<512;tx+=38){g.beginPath();var ty=Math.random()*40;g.moveTo(tx,ty);g.quadraticCurveTo(tx+18+Math.random()*10,ty+60,tx+4,ty+120+Math.random()*60);g.lineTo(tx+14,ty+120);g.quadraticCurveTo(tx+28,ty+60,tx+10,ty);g.closePath();g.fill();
        g.beginPath();g.moveTo(tx+20,256);g.quadraticCurveTo(tx+34,200,tx+22,150+Math.random()*30);g.lineTo(tx+30,190);g.closePath();g.fill()}}
    else if(motif==='arcenciel'){['#e2361b','#f08a1c','#f3c623','#3f7a3a','#3a6ad8','#7c46c8'].forEach(function(cc,j){g.fillStyle=cc;g.fillRect(0,j*43,512,43)})}
    else if(motif==='graffiti'){['#e2361b','#3a6ad8','#f3c623','#e86aa8','#3f7a3a','#17120e'].forEach(function(cc){g.fillStyle=cc;for(var q=0;q<4;q++){var gx=Math.random()*512,gy=20+Math.random()*180,gr2=14+Math.random()*26;g.beginPath();g.arc(gx,gy,gr2,0,7);g.fill();
        for(var d=0;d<3;d++){var dx2=gx+(Math.random()-.5)*gr2*1.4;g.fillRect(dx2-2,gy,5,gr2+20+Math.random()*50);g.beginPath();g.arc(dx2+.5,gy+gr2+20+Math.random()*40,4,0,7);g.fill()}}})}
    else if(motif==='zgeg'){g.fillStyle='#e8b923';g.beginPath();g.arc(cx,cy+8,52,0,7);g.fill();g.lineWidth=6;g.strokeStyle='#17120e';g.stroke();g.beginPath();g.arc(cx,cy+8,40,0,7);g.lineWidth=3;g.stroke();
      g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(cx-20,cy-12);g.lineTo(cx+20,cy-12);g.lineTo(cx-20,cy+28);g.lineTo(cx+20,cy+28);g.stroke()}
    else if(G0.motif[motif])G0.motif[motif](g,cx,cy,col,sec);
    else if(motif==='bande'){g.fillStyle=sec;g.fillRect(0,cy-14,512,30);g.fillStyle=ink;g.globalAlpha=.25;g.fillRect(0,cy+16,512,4);g.globalAlpha=1}
    if(det)paintDet(T,g,det,col,c2,ink);
    plis(g);
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=T.RepeatWrapping;texCache[k]=t;return t}
  /* v9 : ombres douces et plis du tissu : sous les bras, à la taille, sur les côtés */
  function plis(g){var i,j,w=[[96,236,120,206,170,214],[160,246,186,222,232,232],[416,236,392,206,342,214],[352,246,326,222,280,232],[112,120,132,150,158,160],[400,120,380,150,354,160],[40,240,20,214,-20,220],[472,240,492,214,532,220]];
    [128,384].forEach(function(x){var gr=g.createLinearGradient(x-56,0,x+56,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.2)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-56,20,112,236)});
    var gb=g.createLinearGradient(0,176,0,256);gb.addColorStop(0,'rgba(0,0,0,0)');gb.addColorStop(1,'rgba(0,0,0,.16)');g.fillStyle=gb;g.fillRect(0,176,512,80);
    g.lineCap='round';w.forEach(function(p){for(j=0;j<4;j++){g.strokeStyle='rgba(0,0,0,.035)';g.lineWidth=14-j*4;g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[2],p[3],p[4],p[5]);g.stroke()}g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=4;g.beginPath();g.moveTo(p[0],p[1]+8);g.quadraticCurveTo(p[2],p[3]+8,p[4],p[5]+8);g.stroke()});g.lineCap='butt'}
  /* v8 : détails cousus directement sur le tissu (poches, fermetures, boutons, coutures, côtes) : plus de petites boîtes qui flottent.
     Repère de la texture d'un vêtement : x = tour du corps (256 = devant), y = hauteur (det.y0 en bas → det.y1 en haut). */
  function paintDet(T,g,d,col,c2,ink){var W=512,H=256,Y=function(y){return (1-(y-d.y0)/(d.y1-d.y0))*H},cx=256,dk=new T.Color(col).multiplyScalar(.7).getStyle(),lt=new T.Color(col).lerp(new T.Color('#ffffff'),.25).getStyle(),
      lum=new T.Color(col),L=lum.r*.3+lum.g*.55+lum.b*.15,st=L>.45?'rgba(0,0,0,.35)':'rgba(255,255,255,.4)';
    function stitch(x1,y1,x2,y2,c){g.save();g.strokeStyle=c||st;g.lineWidth=1.6;g.setLineDash([5,4]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore()}
    function rib(y1,y2,c){g.fillStyle=c||dk;g.fillRect(0,y1,W,y2-y1);g.fillStyle='rgba(0,0,0,.18)';for(var x=0;x<W;x+=6)g.fillRect(x,y1,2,y2-y1)}
    function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
    var k=d.kind;
    /* matières */
    if(k==='jean'){for(var i=-256;i<W+256;i+=5){g.strokeStyle='rgba(255,255,255,'+(.04+Math.random()*.05)+')';g.lineWidth=1.5;g.beginPath();g.moveTo(i,0);g.lineTo(i+256,H);g.stroke()}}
    if(k==='cuir'){var gl=g.createLinearGradient(0,0,W,0);gl.addColorStop(.3,'rgba(255,255,255,0)');gl.addColorStop(.42,'rgba(255,255,255,.1)');gl.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(0,0,W,H)}
    if(k==='doudoune'){(d.q||[]).forEach(function(y){var r=Y(y);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,r-2,W,4);var gr=g.createLinearGradient(0,r-24,0,r);gr.addColorStop(0,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=gr;g.fillRect(0,r-24,W,22)})}
    /* coutures de côté */
    if(d.side){[128,384].forEach(function(x){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x-1,0,2,H)})}
    /* bas : ourlet piqué ou côtes */
    if(d.hem==='stitch'){stitch(0,H-10,W,H-10)}else if(d.hem==='rib'){rib(H-16,H)}
    /* poche kangourou du sweat */
    if(d.pocket==='kangou'&&d.motif){var t1=Y(.3),b1=Y(.1);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=4;g.beginPath();g.moveTo(cx-78,b1);g.lineTo(cx-60,t1);g.lineTo(cx+60,t1);g.lineTo(cx+78,b1);g.closePath();g.stroke();g.fillStyle='rgba(0,0,0,.1)';g.fill()}
    else if(d.pocket==='kangou'){var t0=Y(.3),b0=Y(.1);g.fillStyle=dk;g.beginPath();g.moveTo(cx-78,b0);g.lineTo(cx-60,t0);g.lineTo(cx+60,t0);g.lineTo(cx+78,b0);g.closePath();g.fill();g.fillStyle=col;g.beginPath();g.moveTo(cx-72,b0-3);g.lineTo(cx-56,t0+4);g.lineTo(cx+56,t0+4);g.lineTo(cx+72,b0-3);g.closePath();g.fill();
      stitch(cx-66,b0-6,cx-52,t0+8);stitch(cx+66,b0-6,cx+52,t0+8);stitch(cx-52,t0+8,cx+52,t0+8)}
    /* patte de boutonnage (polo : courte, chemise : jusqu'en bas) + boutons */
    if(d.placket){var pt=Y(d.y1-.03),pb=Y(d.placket);g.fillStyle=dk;g.fillRect(cx-9,pt,18,pb-pt);g.fillStyle=col;g.fillRect(cx-7,pt,14,pb-pt);stitch(cx-7,pt,cx-7,pb);stitch(cx+7,pt,cx+7,pb);
      var nb=d.btn||3;for(var b=0;b<nb;b++){var by=pt+12+b*(pb-pt-20)/(Math.max(1,nb-1));g.fillStyle=d.btnCol||'#f4f1ea';g.beginPath();g.arc(cx,by,4.2,0,7);g.fill();g.fillStyle='rgba(0,0,0,.35)';g.fillRect(cx-1.6,by-.6,1.2,1.2);g.fillRect(cx+.4,by-.6,1.2,1.2)}}
    /* poche de poitrine */
    if(d.chest){var px=cx+(d.chest>0?38:-38),py=Y(.53);g.fillStyle=dk;rr(px-17,py,34,32,4);g.fill();g.fillStyle=col;rr(px-15,py+2,30,28,3);g.fill();stitch(px-15,py+8,px+15,py+8)}
    /* poches à rabat de la veste en jean */
    if(d.flaps){[-1,1].forEach(function(s){var px=s<0?d.flaps:W-d.flaps,py=Y(.55);g.fillStyle=dk;rr(px-22,py,44,40,3);g.fill();stitch(px-20,py+3,px+20,py+3);stitch(px-20,py+38,px+20,py+38);g.fillStyle=dk;g.beginPath();g.moveTo(px-24,py-2);g.lineTo(px+24,py-2);g.lineTo(px+24,py+14);g.lineTo(px,py+22);g.lineTo(px-24,py+14);g.closePath();g.fill();
      g.fillStyle='#c9a24a';g.beginPath();g.arc(px,py+14,3.5,0,7);g.fill()})}
    /* fermeture éclair au milieu */
    if(d.zip){var zt=Y(d.y1-.01),zb=Y(d.y0);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(cx-5,zt,10,zb-zt);g.fillStyle='#b9b4aa';for(var zy=zt;zy<zb;zy+=4)g.fillRect(cx-3,zy,6,2)}
    /* fermeture asymétrique du perfecto */
    if(d.zipA){g.strokeStyle='#c9c6c0';g.lineWidth=4;g.setLineDash([3,2]);g.beginPath();g.moveTo(d.zipA,Y(.72));g.lineTo(d.zipA-10,Y(.4));g.lineTo(d.zipA-4,Y(d.y0));g.stroke();g.setLineDash([])}
    /* revers dessinés le long des bords d'une veste ouverte */
    if(d.lapel){[0,1].forEach(function(e){var X=function(x){return e?W-x:x};g.fillStyle=dk;g.beginPath();g.moveTo(X(0),Y(d.y1));g.lineTo(X(52),Y(d.y1));g.lineTo(X(46),Y(.64));g.lineTo(X(30),Y(.6));g.lineTo(X(8),Y(.3));g.lineTo(X(0),Y(.28));g.closePath();g.fill();
      g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.beginPath();g.moveTo(X(52),Y(d.y1));g.lineTo(X(46),Y(.64));g.lineTo(X(30),Y(.6));g.lineTo(X(8),Y(.3));g.stroke()})}
    /* bande de couleur (coupe-vent) */
    if(d.band){g.fillStyle=d.band;g.fillRect(0,Y(.5),W,Y(.36)-Y(.5));g.fillStyle='rgba(0,0,0,.15)';g.fillRect(0,Y(.5),W,2);g.fillRect(0,Y(.36)-2,W,2)}
    if(d.lettre){g.font='bold 58px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#f4f1ea';g.strokeText('P',cx+44,Y(.5));g.fillStyle=d.lettre;g.fillText('P',cx+44,Y(.5));[H-17,H-9].forEach(function(y){g.fillStyle=d.lettre;g.fillRect(0,y,W,4)})}
    /* côtés et col en V du maillot */
    if(d.jersey){g.fillStyle=d.jersey;[128,384].forEach(function(x){g.fillRect(x-14,0,28,H)});g.beginPath();g.moveTo(cx-34,0);g.lineTo(cx,Y(.6));g.lineTo(cx+34,0);g.lineTo(cx+22,0);g.lineTo(cx,Y(.64));g.lineTo(cx-22,0);g.closePath();g.fill()}
    /* côtes verticales (col roulé) */
    if(d.ribbed){for(var x2=0;x2<W;x2+=7){g.fillStyle='rgba(0,0,0,.09)';g.fillRect(x2,0,3,H)}}
    /* boutons de veste (blazer) */
    if(d.blazer){[Y(.28),Y(.17)].forEach(function(by){g.fillStyle='#17120e';g.beginPath();g.arc(d.blazer,by,5,0,7);g.fill()});var py2=Y(.2);[d.blazer+50,W-d.blazer-50].forEach(function(px){g.fillStyle=dk;g.fillRect(px-24,py2,48,5)})}
  }
  /* jambes de pantalon : tissu + bandes, coutures, poches (texture pleine, pas répétée) */
  function fix(a){a=Object.assign({},a||{});
    /* anciens persos : les lunettes étaient un accessoire de tête */
    if(a.acc==='lunettes'&&!a.lunettes){a.lunettes='rondes';a.glassCol=a.accCol||DEF.glassCol;a.acc='aucun'}
    a=Object.assign({},DEF,a);Object.keys(OPT).concat(Object.keys(OPT2)).forEach(function(k){if(liste(k).indexOf(a[k])<0&&!/^#[0-9a-f]{6}$/i.test(a[k]))a[k]=DEF[k]});return a}
  function get(){try{var s=JSON.parse(localStorage.getItem(PP.key('perso')));if(s)return fix(s)}catch(e){}return fix()}
  function set(a){a=fix(a);try{localStorage.setItem(PP.key('perso'),JSON.stringify(a))}catch(e){}if(PP.net&&PP.net.setAvatar)PP.net.setAvatar(a);try{document.dispatchEvent(new CustomEvent('pp-perso',{detail:a}))}catch(e){}if(PP.cloud&&PP.cloud.saveSoon)PP.cloud.saveSoon()}
  /* un perso au hasard mais qui tient debout (pas d'accessoire partout) */
  function random(R){R=R||Math.random;function p(k){var l=OPT[k].filter(function(v){return owns(k,v)});return l[Math.floor(R()*l.length)]}var a={};Object.keys(OPT).forEach(function(k){a[k]=p(k)});
    if(R()<.55)a.acc='aucun';if(a.acc==='lunettes')a.acc='aucun';if(R()<.7)a.lunettes='aucune';if(R()<.6)a.cou='aucun';if(R()<.55)a.veste='aucune';if(R()<.6)a.marks='aucune';if(R()<.75)a.back='aucun';
    if(R()<.5)a.beard='aucune';if(R()<.4)a.motif='uni';if(R()<.5)a.expr='calme';if(R()<.4)a.brows='normaux';if(a.hair==='chauve'&&R()<.6)a.hair='court';
    /* cheveux plutôt naturels la plupart du temps */
    if(R()<.7)a.hairCol=OPT.hairCol[Math.floor(R()*8)];return fix(a)}

  /* ---------- Modèle 3D (v10) : sculpté par perso-corps.js et perso-visage.js, assemblé ici ----------
     Tout ce qui a une couleur unie devient UN seul maillage articulé (couleur, brillance, métal et lumière par sommet).
     À part : le visage (peint), le haut quand il a un motif, les pièces animées, transparentes ou texturées. */
  var PC=window.PPCorps;if(PC)PC.apporte(window.PP_LEGER);
  function liseré(sh){/* un filet de lumière sur les bords, comme dans un vrai jeu : le perso se détache du décor */
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','{float ppb=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);outgoingLight+=diffuseColor.rgb*ppb*ppb*ppb*(.55+.45*normal.y)*.55;}\n#include <opaque_fragment>')}
  /* Les tissus : trame, coutures, surpiqûres, poches… dessinés d'après l'endroit du vêtement (repère de sculpture, vR.xyz) et sa matière (vR.w, voir MT dans perso-corps.js).
     ppH = relief, ppK = teinte. Rien ne coûte un triangle de plus, et le dessin suit les plis. */
  var TISSU='varying vec4 vR;varying vec3 vRn;float ppH=0.,ppK=1.,ppS=0.,ppR=0.;'+
    'float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}'+
    /* trait : couture en creux à la distance d, avec sa surpiqûre à côté (long = position le long du trait) */
    'void trait(float d,float lg,float px,float piq){d=abs(d);float w=.0034;ppK*=1.-.42*(1.-smoothstep(w*.4,w+px,d));ppH-=.5*(1.-smoothstep(0.,w*2.,d));if(piq>0.){float q=1.-smoothstep(.0011,.0022+px*.7,abs(d-.0105));ppS=max(ppS,q*piq*(1.-.55*smoothstep(.002,.006,px))*smoothstep(.25,.4,abs(fract(lg*62.)-.5)*2.));}}'+
    'float boite(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}'+
    'void tissu(){vec3 p=vR.xyz;float e=floor(vR.w+.5),lieu=floor(e/20.);e-=lieu*20.;if(e<.5)return;float px=length(fwidth(p))*.7,ax=abs(p.x);vec3 n=normalize(vRn);'+
    'float bx=(ax-.19)*.8134+(p.y-1.31)*-.5817;bool br=ax>.19&&lieu<1.5&&bx>.0;vec2 q=br?vec2(atan(p.z,(ax-.19)*.5817+(p.y-1.31)*.8134+.0001)*.07,bx):abs(n.y)>.75?p.xz:vec2(abs(n.x)>abs(n.z)?p.z:p.x,p.y);'+
    'float fin=1.-smoothstep(.0012,.0042,px);'+
    'if(e<1.5){ppH+=fin*.10*sin(q.x*1500.)*sin(q.y*1100.);ppK*=1.+(vn(q*60.)-.5)*.05;}'+
    'else if(e<2.5){float c=sin(q.x*560.);ppH+=fin*.28*c;ppK*=1.+fin*.07*c+(vn(q*45.)-.5)*.07;}'+
    'else if(e<3.5){ppH+=fin*.08*(sin(q.x*1300.)+sin(q.y*1300.));ppK*=1.+(vn(q*vec2(20.,90.))-.5)*.05;}'+
    'else if(e<4.5){float d=sin((q.x+q.y*1.6)*620.);ppH+=fin*.22*d;ppK*=1.+fin*.12*d+(vn(q*vec2(190.,24.))-.5)*.26*(1.-smoothstep(.004,.012,px))+(vn(q*13.)-.5)*.16;}'+
    'else if(e<5.5){float g=vn(q*150.)+.5*vn(q*330.);ppH+=(1.-smoothstep(.002,.007,px))*.2*g;ppR+=(g-.75)*.1;ppK*=.95+g*.07;}'+
    'else if(e<6.5){vec2 c=abs(fract(q*52.)-.5);float g=1.-smoothstep(.02,.07,.5-max(c.x,c.y));ppH+=fin*.12*g;ppK*=1.-fin*.08*g;}'+
    'else if(e<7.5){float d=sin((q.x-q.y)*760.);ppH+=fin*.15*d;ppK*=1.+fin*.055*d+(vn(q*30.)-.5)*.08;}'+
    'else if(e<8.5){ppK*=1.+(vn(q*170.)-.5)*.2*(1.-smoothstep(.003,.009,px))+(vn(q*40.)-.5)*.08;ppH+=.15*vn(q*200.);}'+
    'else if(e<9.5){float a=atan(p.x,p.z-.02);float m=vn(vec2(a*34.,p.y*7.))+.6*vn(vec2(a*78.,p.y*12.));ppH+=(1.-smoothstep(.004,.014,px))*.5*m;ppK*=.84+.2*m;ppR+=(.8-m)*.12;}'+
    'else if(e<10.5){ppK*=1.-.12*step(.5,fract(p.y*95.))*step(.012,p.y);}'+
    'else if(e<11.5){ppR+=(vn(p.xy*90.+p.z*60.)-.5)*.06;}'+
    /* haut du corps : emmanchure, côté, épaule, ourlet de manche */
    'if(lieu>.5&&lieu<1.5){float corps=1.-step(.03,bx)*step(.19,ax);if(ax>.12&&p.y>1.14)trait(bx-.012,p.y,px,0.);if(corps>.5&&ax>.1&&p.y<1.19)trait(p.z-.004,p.y,px,e>3.5&&e<5.5?.8:0.);'+
      'if(p.y>1.3&&ax<.19&&ax>.075)trait(p.z-.012,ax,px,0.);if(e>3.5&&e<4.5){if(p.z<-.02&&ax<.17)trait(p.y-1.225,ax,px,.9);if(p.z>.02&&corps>.5)trait(p.y-1.25,ax,px,.9);if(corps>.5&&p.z<0.&&p.y<1.12&&p.y>.86)trait(ax-.105+(p.y-1.12)*.12,p.y,px,.8);}'+
      'if(e>4.5&&e<5.5&&p.z<-.02){float d=boite(vec2(ax-.115,p.y-1.0)*mat2(.94,-.34,.34,.94),vec2(.042,.004),.004);if(ax<.17)trait(d-.004,p.x,px,0.);}}'+
    /* pantalon : côté, entrejambe, poches devant et derrière, braguette, passants */
    'if(lieu>1.5){float ext=step(.101,ax);bool jean=e<4.5&&e>3.5;float sp=jean?1.:0.;if(p.y<.8)trait(ext>.5&&abs(n.x)>.35?p.z:abs(n.x)>.5?p.z-.004:1.,p.y,px,ext*sp);'+
      'if(p.z<0.&&p.y>.62){float d=(length((vec2(ax-.186,p.y-.862))/vec2(.088,.105))-1.)*.09;if(p.y<.862&&ax<.186)trait(d,p.x+p.y,px,sp);if(p.y>.75)trait(p.x,p.y,px,0.);if(p.y>.735&&p.x>-.0)trait((length((vec2(p.x+.006,p.y-.785))/vec2(.036,.05))-1.)*.036+(p.y>.785?1.-smoothstep(0.,.0001,p.y-.785):0.)*0.,p.y,px,sp*step(p.y,.785));if(p.y>.785)trait(p.x-.03,p.y,px,sp);}'+
      'else if(p.y>.6){vec2 c=vec2(ax-.087,p.y-.735);c.x*=1.+c.y*1.2;float d=max(boite(c,vec2(.05,.055),.012),dot(vec2(abs(c.x),-c.y),vec2(.35,.94))-.06);trait(d,p.x+p.y,px,sp);if(d<0.&&d>-.03&&jean)trait(c.y-.03+abs(c.x)*.25,p.x,px,sp*.8);if(jean)trait(p.y-.822+ax*.22,p.x,px,sp);if(p.y>.76)trait(p.x,p.y,px,sp*.6);}'+
      'if(p.y>.835){trait(p.y-.838,p.x+p.z,px,sp);}'+
      /* jean : usé sur les cuisses, les genoux et l'ourlet */'if(jean){float u=smoothstep(-.02,-.075,p.z)*smoothstep(.36,.5,p.y)*(1.-smoothstep(.6,.74,p.y))+smoothstep(-.02,-.07,p.z)*(1.-smoothstep(.03,.09,abs(p.y-.42)))*.7;ppK*=1.+u*.34*(.75+.5*vn(p.xy*55.));ppK*=1.+.3*smoothstep(.05,.0,abs(p.z))*0.;}}}';
  /* le dessin des tissus est très lourd à préparer pour la carte graphique (écran figé ou blanc) : réservé à la qualité Haute */
  function habille(sh){if(((PP.settings||{}).q)!=='haute')return liseré(sh);
    sh.vertexShader='attribute vec4 rep;varying vec4 vR;varying vec3 vRn;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=rep;vRn=normal;');
    sh.fragmentShader=TISSU+'\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ntissu();{vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.3,.55,.15));c*=ppK;vec3 fil=l>.42?c*.55:mix(c*2.4+.05,vec3(.86,.62,.28),(floor(vR.w/20.)>1.5&&mod(vR.w,20.)>3.5&&mod(vR.w,20.)<4.5)?.75:.1);diffuseColor.rgb=mix(c,fil,ppS*.6);}')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+ppR,.04,1.);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float h=(ppH+ppS*.6)*.0021;vec2 dh=clamp(vec2(dFdx(h),dFdy(h)),-.004,.004);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 g=sign(de)*(dh.x*r1+dh.y*r2);normal=normalize(abs(de)*normal-g);}');
    liseré(sh)}
  function matCorps(T,o){var m=new T.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:1,metalness:1},o||{}));m.onBeforeCompile=function(sh){
      sh.vertexShader='attribute vec3 mat;varying vec3 vMat;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMat=mat;');
      sh.fragmentShader='varying vec3 vMat;\n'+sh.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*vMat.y;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vMat.z;');habille(sh);
      sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*vMat.x;')};
    m.customProgramCacheKey=function(){return ((PP.settings||{}).q==='haute')?'pp-corps2':'pp-corps3'};return m}
  function matPeau(T,map,r){var m=new T.MeshStandardMaterial({map:map,vertexColors:true,roughness:r});m.onBeforeCompile=habille;m.customProgramCacheKey=function(){return ((PP.settings||{}).q==='haute')?'pp-peau2':'pp-peau3'};return m}
  /* reçoit des pièces, rend une géométrie */
  function Lot(){this.l=[];this.nv=0;this.ni=0}
  Lot.prototype.piece=function(m,col,r,me,gl){this.l.push({m:m,c:col,r:r==null?.8:r,k:me||0,g:gl||0});this.nv+=m.p.length/3;this.ni+=m.i.length};
  Lot.prototype.geo=function(T,peau){var nv=this.nv,P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),M=peau===2?null:new Float32Array(nv*3),U=peau===2?new Float32Array(nv*2):null,RP=new Float32Array(nv*4),si=peau?new Uint16Array(nv*4):null,sw=peau?new Float32Array(nv*4):null,I=nv>65535?new Uint32Array(this.ni):new Uint16Array(this.ni),v=0,ii=0;
    this.l.forEach(function(x){var m=x.m,n=m.p.length/3,i,c=x.c,ro=m.o||m.p,et=m.et||0;for(i=0;i<n;i++){RP[(v+i)*4]=ro[i*3];RP[(v+i)*4+1]=ro[i*3+1];RP[(v+i)*4+2]=ro[i*3+2];RP[(v+i)*4+3]=et}P.set(m.p,v*3);N.set(m.n,v*3);if(U)U.set(m.uv,v*2);
      for(i=0;i<n;i++){var a=m.a?m.a[i]:1,j=(v+i)*3,b=1-(1-a)*.86;/* ombres un peu chaudes */C[j]=c.r*(a+(b-a)*.6);C[j+1]=c.g*a;C[j+2]=c.b*a;if(M){M[j]=x.r;M[j+1]=x.k;M[j+2]=x.g}
        if(si){if(m.w)for(var q=0;q<4;q++){si[(v+i)*4+q]=m.w[i*8+q*2];sw[(v+i)*4+q]=m.w[i*8+q*2+1]}else{si[(v+i)*4]=m.os;sw[(v+i)*4]=1}}}
      for(i=0;i<m.i.length;i++)I[ii++]=m.i[i]+v;v+=n});
    var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('rep',new T.BufferAttribute(RP,4));if(M)g.setAttribute('mat',new T.BufferAttribute(M,3));if(U)g.setAttribute('uv',new T.BufferAttribute(U,2));
    if(si){g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4))}g.setIndex(new T.BufferAttribute(I,1));g.boundingSphere=null;return g};
  /* un maillage three.js (accessoires) → une pièce, dans le repère inv */
  function enPiece(T,o,inv,os){var M=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),e=M.elements,k=new T.Matrix3().getNormalMatrix(M).elements,g=o.geometry;if(!g.attributes.normal)g.computeVertexNormals();
    if(o.material.flatShading&&g.index){g=g.toNonIndexed();g.computeVertexNormals()}
    var p=g.attributes.position,n=g.attributes.normal,c=p.count,dx=o.material.side===2,t=dx?2:1,P=new Float32Array(c*3*t),N=new Float32Array(c*3*t),src=g.index?g.index.array:null,ni=src?src.length:c,I=new Uint32Array(ni*t),i,neg=M.determinant()<0;
    for(i=0;i<c;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=n.getX(i),b=n.getY(i),d=n.getZ(i),A=k[0]*a+k[3]*b+k[6]*d,B=k[1]*a+k[4]*b+k[7]*d,D=k[2]*a+k[5]*b+k[8]*d,l=Math.sqrt(A*A+B*B+D*D)||1,j=i*3;
      P[j]=e[0]*x+e[4]*y+e[8]*z+e[12];P[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];N[j]=A/l;N[j+1]=B/l;N[j+2]=D/l;
      if(dx){var q=(c+i)*3;P[q]=P[j];P[q+1]=P[j+1];P[q+2]=P[j+2];N[q]=-N[j];N[q+1]=-N[j+1];N[q+2]=-N[j+2]}}
    for(i=0;i<ni;i++)I[i]=src?src[i]:i;if(neg)for(i=0;i+2<ni;i+=3){x=I[i];I[i]=I[i+1];I[i+1]=x}
    if(dx)for(i=0;i+2<ni;i+=3){I[ni+i]=I[i+1]+c;I[ni+i+1]=I[i]+c;I[ni+i+2]=I[i+2]+c}
    return {p:P,n:N,i:I,os:os}}
  function unie(m){return m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!m.map&&!m.transparent&&!m.userData.vit}
  /* range(g, os connus, lot) : les pièces unies partent dans le lot (si leur articulation est un os), sinon une seule pièce par articulation */
  function range(T,g,os,lot){g.updateMatrixWorld(true);var par=new Map(),jette=[],inv=new T.Matrix4(),mat=null,garde=[];
    g.traverse(function(o){if(!o.isMesh||o.isSkinnedMesh||o.userData.garde)return;
      if(!unie(o.material)||o.userData.seul){garde.push(o);return}
      var b=o.parent;while(b&&b!==g&&os.indexOf(b)<0&&!b.userData.os)b=b.parent;b=b||g;var k=os.indexOf(b),m=o.material,gl=m.emissive&&(m.emissive.r||m.emissive.g||m.emissive.b)?m.emissiveIntensity:0;
      if(k>=0&&lot){inv.identity();lot.piece(enPiece(T,o,inv,k),m.color,m.roughness,m.metalness,gl)}
      else{var L=par.get(b);if(!L)par.set(b,L=new Lot());inv.copy(b.matrixWorld).invert();L.piece(enPiece(T,o,inv,0),m.color,m.roughness,m.metalness,gl)}jette.push(o)});
    jette.forEach(function(o){if(o.parent)o.parent.remove(o)});
    par.forEach(function(L,b){mat=mat||matCorps(T);var me=new T.Mesh(L.geo(T,0),mat);me.castShadow=true;b.add(me)})}

  /* teintes de peau : sous les lumières des jeux, les très claires viraient au blanc et les très foncées au noir */
  function teint(h){var n=parseInt(h.slice(1),16),c=[n>>16,n>>8&255,n&255],l=(c[0]*.3+c[1]*.55+c[2]*.15)/255,k=Math.max(0,(l-.68)/.3),d=Math.max(0,(.34-l)/.24);return '#'+c.map(function(v,i){v=v*(1-k*[.02,.13,.24][i])+d*[34,20,13][i];return ('0'+Math.round(Math.max(0,Math.min(255,v))).toString(16)).slice(-2)}).join('')}
  var visages={},vis0=[];
  function planche(T,a,hd){var N=hd?512:256,k=N+[a.skin,a.eyeShape,a.eyes,a.brows,a.expr,a.mouth,a.marks,a.hairCol].join();if(visages[k])return visages[k];
    var t=new T.CanvasTexture(PC.visage(a,N));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;visages[k]=t;vis0.push(k);if(vis0.length>60){visages[vis0[0]].dispose();delete visages[vis0.shift()]}return t}
  /* motifs qui couvrent aussi les manches */
  var PARTOUT=['raye','damier','camo','carreaux','or','galaxie','tigre','arcenciel','graffiti','lave','ocean','synthwave','leopard','fleurs','pixels','hologramme','circuit'];
  var LEURRE={};
  function leurres(T){if(LEURRE.t)return LEURRE;LEURRE.t=new T.SphereGeometry(.215,10,8);LEURRE.b=new T.CylinderGeometry(.2,.19,.56,8);LEURRE.j=new T.CylinderGeometry(.09,.08,.46,6);LEURRE.m=new T.MeshBasicMaterial({visible:false});return LEURRE}
  /* o.hd : le modèle le plus fin (accueil, boutique, cabine d'essayage) ; o.ami : avec le compagnon à côté */
  function build(a,o){
    a=fix(a);if(a.hair==='feu')a.hairCol='#ff5a14';a.skin=teint(a.skin);o=o||{};var T=window.THREE,hd=!!o.hd,q=hd?'h':window.PP_LEGER?'l':'n';if(!T||!PC)return null;
    var D=PC.N,g=new T.Group(),root=new T.Group(),lot=new Lot(),lotM=new Lot(),i;g.add(root);
    /* ===== os ===== */
    function os(par,x,y,z){var b=new T.Bone();b.position.set(x,y,z);par.add(b);return b}
    var torso=os(root,0,D.ty,0),arms=[-1,1].map(function(s){var b=os(torso,s*D.sx,D.sy-D.ty,0);b.rotation.z=s*D.th;return b}),elbows=arms.map(function(b){return os(b,0,-D.l1,0)}),
      legs=[-1,1].map(function(s){return os(root,s*D.hx,D.hy,0)}),knees=legs.map(function(b){return os(b,0,D.ky-D.hy,0)}),head=os(torso,0,D.head-D.ty,0),hands=elbows.map(function(b){return os(b,0,-D.l2,0)}),
      OS=[torso].concat(arms,elbows,legs,knees,[head],hands),H=new T.Group(),TX=new T.Group();
    H.position.y=D.hc;H.scale.set(1.3*D.kx,1.3*D.kt,1.3*D.kz);head.add(H);TX.position.y=-.03;TX.scale.set(.82*D.kb,.8,.84);torso.add(TX);g.updateMatrixWorld(true);
    var sk=new T.Skeleton(OS);
    /* ===== couleurs ===== */
    var CC={};function K(c){return c&&c.isColor?c:CC[c]||(CC[c]=new T.Color(c))}
    function shade(c,k){return new T.Color(c).multiplyScalar(k)}
    function clair(c,k){return new T.Color(c).lerp(new T.Color(0xffffff),k)}
    function lumOf(c){var x=new T.Color(c);return x.r*.3+x.g*.55+x.b*.15}
    function ton(c,k){/* même couleur, un ton à côté : plus clair si elle est très sombre */return lumOf(c)<.03?clair(c,(1-k)*.22):shade(c,k)}
    var bc=a.topCol2===a.botCol?'#f1ece2':a.topCol2,co={skin:K(a.skin),top:K(a.topCol),topD:ton(a.topCol,.66),topM:ton(a.topCol,.86),topL:clair(a.topCol,.22),top2:K(a.topCol2),top2D:ton(a.topCol2,.8),clair:K(bc),
      ves:K(a.vesteCol),vesD:ton(a.vesteCol,.62),vesL:clair(a.vesteCol,.14),bot:K(a.botCol),botD:ton(a.botCol,.6),botL:clair(a.botCol,.3),shoe:K(a.shoeCol),shoeD:ton(a.shoeCol,.72),shoe2:K(a.shoeCol2),fonce:K('#2a1c14'),
      lacet:lumOf(a.shoeCol)>.45?K('#d9d3c6'):K('#f4f1ea'),marque:Math.abs(lumOf(a.shoeCol)-lumOf(a.topCol))>.12?K(a.topCol):K(lumOf(a.shoeCol)>.4?'#17120e':'#f4f1ea'),chaus:K('#f1ece2'),nacre:K('#f6f1e6'),zip:K('#c9c6c0'),hair:K(a.hairCol),
      lisere:function(c){return c.r*.3+c.g*.55+c.b*.15>.4?K('#17120e'):K('#f4f1ea')},contre:function(c){return c.r*.3+c.g*.55+c.b*.15<.06?K('#8a2a1e'):K('#17120e')},
      rase:new T.Color(a.skin).lerp(new T.Color(a.hairCol),.62),elas:Math.abs(lumOf(a.hairCol)-lumOf(a.accCol))>.03?K(a.accCol):K('#e2361b')};
    function add(p,c,r,me,gl){lot.piece(p,K(c),r,me,gl)}
    /* ===== vêtements ===== */
    var jk=a.veste!=='aucune',jOpen=a.veste==='cuir'||a.veste==='blazer'||a.veste==='jean'||a.veste==='gilet',motif=a.motif!=='uni',nu=0;
    var A={q:q,co:co,add:add,nu:function(){if(!A.couvert)nu=1},
      haut:function(cle,p,k){if(A.couvert){/* sous une veste : juste le tronc, sans manches */p=Object.assign({},p,{m:0,sous:1,enc:p.enc||.09,e:Math.min(p.e,.008),bl:0});cle+='_s'}
        if(k===2){add(PC.haut(q,cle,p),co.top2,.85);return}
        if(motif){var tt=PARTOUT.indexOf(a.motif)>=0?2:1;lotM.piece(PC.haut(q,cle+'u'+tt,Object.assign({uv:tt},p)),K('#ffffff'),.8)}else add(PC.haut(q,cle,p),co.top,.88)},
      veste:function(cle,p,cm){var r=a.veste==='cuir'?.34:a.veste==='doudoune'||a.veste==='gilet'?.42:.82;if(cm){/* teddy : manches d'une autre couleur */add(PC.haut(q,cle+'c',Object.assign({},p,{m:0})),co.ves,r);add(PC.haut(q,cle,Object.assign({},p,{e:p.e-.006,bl:0})),cm,.5)}else add(PC.haut(q,cle,p),co.ves,r)},
      dessous:function(){A.couvert=a.veste!=='gilet';var ad=A.add;if(A.couvert)A.add=function(p,c,r,m){/* col et devant du haut restent visibles, pas ses poignets */if(p.pg)return;ad(p,c,r,m)};(PC.habits[a.top]||PC.habits.tshirt)(q,A);A.add=ad;A.couvert=false}};
    if(jk)(PC.vestes[a.veste]||PC.vestes.bomber)(q,A);else if(PC.speciaux[a.top])PC.speciaux[a.top](q,A,{a:a});else(PC.habits[a.top]||PC.habits.tshirt)(q,A);
    if(nu)add(PC.brasNus(q),co.skin,.6);
    (PC.pantalons[a.botType]||PC.pantalons.jean)(q,A);
    add(PC.cou(q),co.skin,.6);add(PC.main(q,-1),co.skin,.6);add(PC.main(q,1),co.skin,.6);
    /* ===== accessoires : mêmes repères qu'avant (crâne de rayon .205, buste de 0 à .77), agrandis ici ===== */
    function M(c,r,m){return new T.MeshStandardMaterial({color:c,roughness:r==null?.75:r,metalness:m?(hd?Math.min(1,m*1.25):m*.6):0})}
    function m(geo,mat,x,y,z,par){var o=new T.Mesh(geo,mat);o.position.set(x||0,y||0,z||0);o.castShadow=true;(par||root).add(o);return o}
    function no(o){return o}
    var acc=M(a.accCol,.5,.05),gold=M(0xd9ab2e,.25,.7),silver=M(0xc9c6c0,.25,.8),white=M(0xffffff,.3),dark=M(0x141210,.6),glass=M(a.glassCol,.3,.2);
    var BP=[[-.02,.21],[.1,.21],[.3,.214],[.46,.224],[.58,.226],[.66,.2],[.72,.15],[.77,.1]];
    function BODY(y){if(y<=BP[0][0])return BP[0][1];for(var i=1;i<BP.length;i++)if(y<=BP[i][0]){var p=BP[i-1],q=BP[i],t=(y-p[0])/(q[0]-p[0]);return p[1]+(q[1]-p[1])*t}return BP[BP.length-1][1]}
    var ep=jk?.03:a.top==='sweat'?.025:.008;
    var X={T:T,a:a,hd:hd,q:q,m:m,no:no,M:M,shade:shade,co:co,add:add,torso:TX,H:H,root:root,g:g,skin:M(a.skin,.6),gold:gold,silver:silver,acc:acc,white:white,dark:dark,ZS:.9,BODY:BODY,anims:[],
      zAt:function(x,y,off){var r=BODY(y)+(off||0)+ep;return -r*.9*Math.sqrt(Math.max(0,1-(x/r)*(x/r)))},
      lueur:function(c,k){var x=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k==null?.8:k,roughness:.4});return x},
      vit:function(x){x.userData.vit=1;return x},
      os:function(par,x,y,z){var q=new T.Group();q.userData.os=1;q.position.set(x||0,y||0,z||0);par.add(q);return q}};
    function semelle(th){var s=new T.Shape();s.moveTo(0,.12);s.bezierCurveTo(.075,.12,.082,.05,.08,-.04);s.bezierCurveTo(.078,-.13,.06,-.2,0,-.205);s.bezierCurveTo(-.06,-.2,-.078,-.13,-.08,-.04);s.bezierCurveTo(-.082,.05,-.075,.12,0,.12);
      var x=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,curveSegments:14});x.rotateX(Math.PI/2);return x}
    /* chaussures : les spéciales de la boutique gardent leur repère d'avant (sol à −.5 sous le genou) */
    if(G0.shoe[a.shoe])knees.forEach(function(k,i){var f=new T.Group(),e=1.12*D.kp;f.scale.setScalar(e);f.position.set(0,-D.ky+.5*e,0);f.rotation.y=(i?-1:1)*.16;k.add(f);G0.shoe[a.shoe](X,f,semelle);if(a.shoe==='led')f.position.y+=.012});
    if(a.shoe==='led')PC.chaussures(q,'montantes',add,Object.assign({},co,{shoe2:K(a.shoeCol2==='#f4f1ea'?'#3fe0ff':a.shoeCol2),glow:.9}));
    if(!G0.shoe[a.shoe])PC.chaussures(q,a.shoe,add,co);
    X.cape=PC.cape(X);
    /* ===== tête ===== */
    var hat=['casquette','bonnet','chapeau','bob','beret','hautdeforme','viking','sombrero'].concat(G0.chapeaux).indexOf(a.acc)>=0;
    var tm=PC.tete(q,a.headShape,a.nose),fy=PC.D.head+PC.D.hc,devant=tm.dv;
    if(!devant){/* l'avant de la tête reçoit le dessin du visage, le reste est uni */var dv=[],ar=[],J=tm.i,Pp=tm.o,Nn=tm.n;for(i=0;i<J.length;i+=3){var av=1;for(var j=0;j<3;j++){var w=J[i+j]*3;if(Pp[w+2]>-.075||Nn[w+2]>-.2||Pp[w+1]-fy<-.285||Pp[w+1]-fy>.24)av=0}(av?dv:ar).push(J[i],J[i+1],J[i+2])}
      function sous(L){var V={},n=0,p=[],o=[],no=[],w=[],al=[],ix=L.map(function(k){if(V[k]==null){V[k]=n++;p.push(tm.p[k*3],tm.p[k*3+1],tm.p[k*3+2]);o.push(Pp[k*3],Pp[k*3+1],Pp[k*3+2]);no.push(Nn[k*3],Nn[k*3+1],Nn[k*3+2]);for(var u=0;u<8;u++)w.push(tm.w[k*8+u]);al.push(tm.a[k])}return V[k]});return {et:11,o:new Float32Array(o),p:new Float32Array(p),n:new Float32Array(no),w:w,a:new Float32Array(al),i:new Uint32Array(ix)}}
      devant=tm.dv=sous(dv);tm.ar=sous(ar);var uv=devant.uv=new Float32Array(devant.p.length/3*2);for(i=0;i<uv.length/2;i++){uv[i*2]=(.5-devant.o[i*3]/PC.LARG)*.5;uv[i*2+1]=1-(.47-(devant.o[i*3+1]-fy)/PC.LARG)*.5}}
    add(tm.ar,co.skin,.6);
    PC.cheveux(q,a.hair,hat,add,co);PC.barbe(q,a.beard,a.headShape,add,co);
    if(a.hair==='feu'&&!hat&&G0.hair.feu)G0.hair.feu(X);
    /* ===== sur la tête ===== */
    var ac=a.acc;if(ac==='lunettes'&&a.lunettes==='aucune')a.lunettes='rondes';
    if(G0.acc[ac])G0.acc[ac](X);else if(PC.coiffe&&PC.coiffe[ac])PC.coiffe[ac](q,add,K(a.accCol),co,X);
    var gl=a.lunettes;if(G0.lun[gl])G0.lun[gl](X,glass);else if(gl!=='aucune')PC.lunettes(gl,X,glass);
    var cu=a.cou;if(G0.cou[cu])G0.cou[cu](X);else if(cu!=='aucun')PC.auCou(cu,X,q,add);
    if(G0.back[a.back])G0.back[a.back](X,acc);else if(a.back!=='aucun')PC.auDos(a.back,X,q,add);
    range(T,g,OS,lot);
    /* ===== assemblage ===== */
    var mc=matCorps(T),corps=new T.SkinnedMesh(lot.geo(T,1),mc),eyes=new T.Group();head.add(eyes);
    function peau(me){me.castShadow=me.receiveShadow=true;me.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),1.7);me.boundingBox=new T.Box3(new T.Vector3(-1.2,0,-1.2),new T.Vector3(1.2,2.6,1.2));me.raycast=function(){};me.userData.perso=1;g.add(me);me.bind(sk,new T.Matrix4());return me}
    peau(corps);
    if(lotM.nv){var or=a.motif==='or'||a.motif==='hologramme';peau(new T.SkinnedMesh(lotM.geo(T,2),matPeau(T,topTex(T,a.topCol,a.motif,a.topCol2,null,hd),or?.32:.86)))}
    var tv=planche(T,a,hd).clone(),lf=new Lot();lf.piece(devant,K('#ffffff'),.6);var face=new T.SkinnedMesh(lf.geo(T,2),matPeau(T,tv,.6));peau(face);face.castShadow=false;tv.needsUpdate=true;
    face.onBeforeRender=function(){var f=eyes.scale.y<.55?1:eyes.rotation.y>.1?2:eyes.rotation.y<-.1?3:0;tv.offset.set((f%2)*.5,-(f>>1)*.5)};
    /* cibles invisibles pour les tirs (tête, buste, jambes) : bien plus rapide que viser la vraie peau */
    var le=leurres(T);[[le.t,head,D.hc],[le.b,torso,.24],[le.j,legs[0],-.2],[le.j,legs[1],-.2],[le.j,knees[0],-.2],[le.j,knees[1],-.2]].forEach(function(x){var c=new T.Mesh(x[0],le.m);c.position.y=x[2];c.userData.garde=c.userData.leurre=1;x[1].add(c)});
    /* pose de repos */
    arms.forEach(function(b,i){b.rotation.z=(i?1:-1)*.16});
    if(a.aura!=='aucune'&&G0.aura)G0.aura(X,a.aura);
    if(o.ami&&a.ami!=='aucun'&&G0.ami){var ag=new T.Group();g.add(ag);X.amiG=ag;G0.ami(X,a.ami,ag);range(T,ag,[]);g.userData.ami=ag}
    g.userData.anims=X.anims;g.userData.leger=true;g.userData.matiere=mc;
    g.userData.parts={legs:legs,arms:arms,knees:knees,elbows:elbows,hands:hands,torso:torso,head:head,root:root,eyes:eyes,regards:null};
    return g;
  }
  var blobTex=null;
  function blob(T){if(blobTex)return blobTex;var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),gr=x.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(20,18,16,.42)');gr.addColorStop(1,'rgba(20,18,16,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);blobTex=new T.CanvasTexture(c);return blobTex}
  /* reflets : une petite pièce lumineuse photographiée une fois par moteur de rendu */
  function faitReflets(R){var T=window.THREE,sc=new T.Scene(),ge=new T.SphereGeometry(10,32,16),p=ge.attributes.position,c=[],i;for(i=0;i<p.count;i++){var y=p.getY(i)/10,k=y>0?.2+.22*y:.2+.1*y;c.push(k*1.02,k,k*.95)}ge.setAttribute('color',new T.Float32BufferAttribute(c,3));sc.add(new T.Mesh(ge,new T.MeshBasicMaterial({vertexColors:true,side:1})));
      [[5,5,-6,4,3,7],[-7,3,-3,2,5,3.5],[0,9,0,5,5,3],[6,2,6,2,5,4],[-5,1,7,3,3,2]].forEach(function(b){var o=new T.Mesh(new T.PlaneGeometry(b[3],b[4]),new T.MeshBasicMaterial({color:new T.Color(b[5],b[5]*.97,b[5]*.92),side:2}));o.position.set(b[0],b[1],b[2]);o.lookAt(0,0,0);sc.add(o)});
      var pm=new T.PMREMGenerator(R),t=pm.fromScene(sc,.03).texture;pm.dispose();return t}
  function reflets(T,R,scene){try{return !!PP_REFLETS(R,'perso',faitReflets,scene)}catch(e){return false}}
  /* lumières : avec o.R, reflets et ombres portées en plus ; la caméra regarde le perso depuis +z */
  function lights(T,scene,R,ombre){var ok=R&&reflets(T,R,scene);
    scene.add(new T.HemisphereLight(0xffffff,0x9a8a74,ok?.42:1.35));var d=new T.DirectionalLight(0xfff0d8,ok?1.55:1.7);d.position.set(2.2,4.2,3.6);scene.add(d);var b=new T.DirectionalLight(0xc8dcff,ok?1.2:.8);b.position.set(-3,2.5,-2.5);scene.add(b);var f=new T.DirectionalLight(0xffffff,.35);f.position.set(0,1,5);scene.add(f);
    if(ok&&ombre){R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;d.castShadow=true;d.target.position.set(0,1.1,0);scene.add(d.target);var q=d.shadow;q.mapSize.set(1024,1024);q.camera.left=q.camera.bottom=-1.5;q.camera.right=q.camera.top=1.5;q.camera.near=1;q.camera.far=11;q.bias=-.0006;q.normalBias=.012;q.radius=4}return d}

  /* ---------- Animations ----------
     v9 : au repos le perso passe d'un pied sur l'autre, ses bras sont souples, son regard bouge ; la marche a de vrais genoux.
     st.em = animation en cours (coucou, victoire, danse…), st.emT = secondes écoulées, st.emD = durée. */
  var DANSE=Object.assign({
    victoire:{d:2.2,f:function(p,s,k){var h=Math.abs(Math.sin(s*7))*k;p.arms[0].rotation.z=-2.65*k+Math.sin(s*14)*.12*k;p.arms[1].rotation.z=2.65*k-Math.sin(s*14)*.12*k;p.elbows.forEach(function(e){e.rotation.x=.35*k});p.root.position.y=h*.16;p.knees.forEach(function(q){q.rotation.x=-(1-h)*.45*k});p.legs.forEach(function(q){q.rotation.x=(1-h)*.24*k});p.head.rotation.x=-.18*k}},
    applaudir:{d:2.4,f:function(p,s,k){var c=(.5+.5*Math.sin(s*17))*k;[0,1].forEach(function(i){var g=i?1:-1;p.arms[i].rotation.x=1.05*k;p.arms[i].rotation.z=g*(.1+.1*c);p.elbows[i].rotation.x=.75*k;p.elbows[i].rotation.z=-g*(.62-.3*c)*k});p.head.rotation.x=.06*Math.sin(s*8)*k;p.root.position.y=Math.abs(Math.sin(s*8.5))*.02*k}}
  },G0.danse||{});
  function animate(md,t,st){
    var p=md.userData.parts,s=t/1000,i;
    var br=Math.sin(s*2.2),ba=Math.sin(s*.9),R0=p.root;p.torso.position.y=PC.N.ty+br*.006;p.torso.scale.set(1+br*.006,1,1+br*.009);
    p.torso.rotation.z=ba*.018;p.torso.rotation.y=0;
    p.head.rotation.y=Math.sin(s*.55)*.28+(st.look||0);p.head.rotation.x=Math.sin(s*.8)*.05;p.head.rotation.z=-ba*.03+Math.sin(s*.37)*.03;
    /* clignement doux, parfois double ; petits sauts du regard */
    var bt=s%4.3,bl=1;[0,.26].forEach(function(o,k){if(k&&Math.floor(s/4.3)%3)return;var u=(bt-o)/.15;if(u>0&&u<1)bl=Math.min(bl,1-.88*Math.sin(u*Math.PI))});p.eyes.scale.y=bl;p.eyes.position.y=(1-bl)*.012;
    if(p.regards){var sg=Math.floor(s/1.7),rx=Math.sin(sg*12.9)*.5,ry=Math.sin(sg*7.3)*.3;p.regards.forEach(function(e){if(!e)return;e.rotation.y+=(rx*.26-e.rotation.y)*.3;e.rotation.x+=(ry*.2-e.rotation.x)*.3})}
    var wv=st.wave>0?Math.min(1,st.wave/.3,(st.waveT-st.wave)/.25):0;wv=wv*wv*(3-2*wv);
    p.arms[0].rotation.z=-.17-Math.sin(s*2.2)*.02-ba*.02;p.arms[0].rotation.x=.04+Math.sin(s*1.1)*.04;p.arms[0].rotation.y=0;
    var up=wv*2.45;p.arms[1].rotation.z=.17+Math.sin(s*2.2)*.02-ba*.02+up;p.arms[1].rotation.x=.04-Math.sin(s*1.1+.6)*.03-wv*.2;p.arms[1].rotation.y=0;
    p.elbows[1].rotation.z=wv*(.35+Math.sin(s*13)*.45);p.elbows[0].rotation.z=0;
    /* saut : il plie les genoux, décolle en repliant les jambes, puis amortit à l'atterrissage */
    var ry2=0,th=0,kn=0,au=0;st.air=0;
    if(st.jump>0){var u=1-st.jump;
      if(u<.18){var c=u/.18;ry2=-.07*c;th=.45*c;kn=-.95*c;au=-.35*c}
      else if(u<.8){var k=(u-.18)/.62,h=Math.sin(k*Math.PI);ry2=h*.24;th=.4*h+.1;kn=-.8*h-.2;au=-1.5*h;st.air=h}
      else{var c2=1-(u-.8)/.2;ry2=-.06*c2;th=.4*c2;kn=-.85*c2;au=-.2*c2}}
    R0.position.y=ry2;p.legs.forEach(function(l){l.rotation.x=th;l.rotation.z=0});p.knees.forEach(function(k){k.rotation.x=kn});
    if(st.jump>0){p.arms[0].rotation.x=au;if(!(wv>0))p.arms[1].rotation.x=au;p.elbows.forEach(function(e){e.rotation.x=.16+Math.abs(au)*.35})}else p.elbows.forEach(function(e,i){e.rotation.x=(i&&wv>0)?.16*(1-wv):.16+br*.015});
    if(st.walk){var f=s*8;for(i=0;i<2;i++){var a=f+i*Math.PI,sw=Math.sin(a);p.legs[i].rotation.x=sw*.52+.06;p.knees[i].rotation.x=-.12-Math.max(0,Math.cos(a))*.85;if(!(i&&wv>0)){p.arms[i].rotation.x=-sw*.55;p.elbows[i].rotation.x=.45+Math.max(0,-sw)*.4}}
      R0.position.y=Math.abs(Math.cos(f))*.035-.012;p.torso.rotation.y=Math.sin(f)*.1;p.torso.rotation.z=Math.cos(f)*.02;p.head.rotation.y-=Math.sin(f)*.08}
    /* animation choisie */
    var D=st.em&&DANSE[st.em];if(D){var q=Math.max(0,Math.min(1,st.emT/.22,(st.emD-st.emT)/.25));q=q*q*(3-2*q);D.f(p,st.emT,q,st.emT/st.emD);st.emOn=1}
    else if(st.emOn){st.emOn=0;R0.rotation.set(0,0,0);R0.position.x=R0.position.z=0;p.elbows.forEach(function(e){e.rotation.y=0});p.arms.forEach(function(e){e.rotation.y=0})}
    var A=md.userData.anims;if(A)for(i=0;i<A.length;i++)A[i](s,st)
  }
  function stage(cv,opt){
    opt=opt||{};var T=window.THREE;if(!T||!cv)return null;
    var R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){return null}
    R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.94;R.outputColorSpace=T.SRGBColorSpace;
    var scene=new T.Scene(),cam=new T.PerspectiveCamera(opt.fov||28,1,.1,50);var key=lights(T,scene,R,true);
    var sh=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshBasicMaterial({map:blob(T),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.003;scene.add(sh);
    var att=0,tard=0,md=null,baseYaw=opt.yaw==null?Math.PI+.35:opt.yaw,yaw=baseYaw,drag=null,elan=0,cur=null,st={wave:0,waveT:1.6,jump:0,look:0,walk:false,em:null,emT:0,emD:0},last=0,lookT=0,raf=0,alive=true,w0=0,h0=0,r0=0,fin=9,lent=0,vus=0,nextWave=2.5;
    function setA(a){if(md){scene.remove(md);md.traverse(function(o){if(o.geometry)o.geometry.dispose()})}cur=fix(a||get());if(PC&&!PC.pret&&!tard){/* ses pièces arrivent : on l'attend, un instant */md=null;if(!att){att=1;PC.attend.then(function(){tard=1;if(alive&&!md)setA(cur)})}return}md=build(cur,{hd:true,ami:opt.ami!==false&&!opt.bust});scene.add(md);md.rotation.y=yaw}
    /* joue une animation ; sans nom, celle que porte le perso */
    function joue(id){id=id||(cur&&cur.danse)||'coucou';if(id==='coucou'||!DANSE[id]){st.em=null;st.wave=st.waveT}else{st.wave=0;st.em=id;st.emT=0;st.emD=DANSE[id].d}}
    setA(opt.perso);
    /* cadrage : en pied, ou zoom sur le visage (focus 'head') avec un glissement doux */
    var focus=opt.bust?'head':'body',cf=null;
    function fitFor(f){var x=f==='head'?{y:1.72,z:2.45,l:1.68}:f==='feet'?{y:.5,z:3.0,l:.42}:{y:1.12,z:5.7,l:1.12};if(cam.aspect<.6)x.z*=1.15;return x}
    function size(){var w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return false;var dp=window.devicePixelRatio||1,q=Math.min(fin,Math.max(2,Math.min(3,dp*1.5)));
      /* toujours plus fin que l'écran (au moins 2 points par pixel), sinon les contours bavent ; fin baisse seulement si l'appareil ne suit pas */
      if(w!==w0||h!==h0||q!==r0){w0=w;h0=h;r0=q;R.setPixelRatio(q);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!cf)cf=fitFor(focus)}return true}
    function frame(dt){var t=fitFor(focus),k=Math.min(1,dt*5);['y','z','l'].forEach(function(n){cf[n]+=(t[n]-cf[n])*k});cam.position.set(0,cf.y+.12,cf.z);cam.lookAt(0,cf.l,0)}
    function loop(t){if(!alive)return;if(!cv.isConnected){dispose();return}raf=requestAnimationFrame(loop);
      /* v2 fluidité : on ne dessine pas quand le perso est hors de l'écran (défilement de l'accueil, autre page) */
      if(!vis||document.hidden||document.documentElement.classList.contains('vt'))return;
      var ecart=t-last;if(ecart>0&&ecart<200){vus++;if(ecart>26)lent++;if(vus>=90){if(lent>45&&key.castShadow){key.castShadow=false}else if(lent>45&&r0>1){fin=Math.max(1,Math.min(window.devicePixelRatio||1,2),r0-.5);if(fin>=r0)fin=r0}vus=lent=0}}
      if(!md)return;var dt=Math.min(.05,(t-last)/1000||0);st.look+=(lookT-st.look)*Math.min(1,dt*7);last=t;if(!size())return;
      if(!drag){if(Math.abs(elan)>.05){yaw+=elan*dt;elan*=Math.pow(.04,dt)}else if(opt.spin)yaw+=dt*.35;else{var vise=baseYaw+Math.sin(t/4000)*.25;while(vise-yaw>Math.PI)yaw+=Math.PI*2;while(vise-yaw<-Math.PI)yaw-=Math.PI*2;yaw+=(vise-yaw)*Math.min(1,dt*2.2)}}
      if(opt.autoWave){nextWave-=dt;if(nextWave<=0){if(!st.em)joue();nextWave=7+Math.random()*5}}
      if(st.em){st.emT+=dt;if(st.emT>=st.emD)st.em=null}if(st.wave>0)st.wave=Math.max(0,st.wave-dt);if(st.jump>0)st.jump=Math.max(0,st.jump-dt*1.6);
      frame(dt);st.walk=!!opt.walk;md.rotation.y=yaw;animate(md,t,st);var ai=st.air||0;sh.scale.setScalar(1-ai*.35);sh.material.opacity=1-ai*.45;R.render(scene,cam)}
    var vis=true;if(window.IntersectionObserver){vis=false;try{new IntersectionObserver(function(es){es.forEach(function(e){vis=e.isIntersecting;if(vis)last=performance.now()})}).observe(cv)}catch(e){vis=true}}
    raf=requestAnimationFrame(loop);
    cv.style.touchAction='pan-y';
    cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:yaw,moved:false};elan=0});
    window.addEventListener('pointermove',function(e){if(!drag||!alive)return;var dx=e.clientX-drag.x;if(Math.abs(dx)>4)drag.moved=true;if(opt.drag!==false){var ny=drag.y+dx*.012,ta=performance.now();elan=elan*.6+(ny-yaw)/Math.max(.008,(ta-(drag.t||ta-16))/1000)*.4;drag.t=ta;yaw=ny}});
    window.addEventListener('pointerup',function(){if(!drag)return;var mv=drag.moved;if(!mv||performance.now()-(drag.t||0)>90)elan=0;elan=Math.max(-9,Math.min(9,elan));drag=null;if(!mv){if(opt.onClick)opt.onClick();else joue()}});
    window.addEventListener('pointercancel',function(){drag=null});
    function dispose(){alive=false;cancelAnimationFrame(raf);try{R.dispose();/* rend la place à la carte graphique (16 affichages 3D au maximum) */if(!cv.isConnected)R.forceContextLoss()}catch(e){}}
    var api={set:setA,play:joue,wave:function(){joue('coucou')},jump:function(){st.jump=1},focus:function(f){focus=f||'body'},turn:function(y){baseYaw=y},look:function(x){lookT=x},dispose:dispose,opt:opt};
    if(opt.hello)setTimeout(function(){api.wave()},500);
    return api;
  }

  /* ---------- Portrait (listes de joueurs, amis, salons) : rendu du modèle 3D, mis en cache ---------- */
  var pr=null,cache={};
  function portrait3d(a,size){
    var T=window.THREE;if(!T)return null;
    try{if(!pr){var c=document.createElement('canvas');c.width=c.height=512;var R=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.94;R.outputColorSpace=T.SRGBColorSpace;R.setSize(512,512,false);
      var sc=new T.Scene();lights(T,sc,R,true);var cm=new T.PerspectiveCamera(24,1,.1,20);cm.position.set(.2,1.86,1.72);cm.lookAt(0,1.735,0);pr={R:R,sc:sc,cm:cm,c:c}}
    }catch(e){pr=false}
    if(!pr)return null;
    var md=build(a);md.rotation.y=Math.PI+.18;pr.sc.add(md);pr.R.setClearColor(0xe8e1d3,1);pr.R.render(pr.sc,pr.cm);pr.sc.remove(md);
    md.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});
    var out=document.createElement('canvas');var n=Math.min(512,size*3);out.width=out.height=n;
    /* réduction par moitiés : plus net qu'un seul grand saut */
    var src=pr.c,m=512;while(m/2>=n){m/=2;var e=document.createElement('canvas');e.width=e.height=m;e.getContext('2d').drawImage(src,0,0,m,m);src=e}
    var g=out.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,n,n);return out;
  }
  function portrait2d(a,size){
    var c=document.createElement('canvas');c.width=c.height=size*2;var g=c.getContext('2d'),s=size*2/64;g.scale(s,s);
    g.fillStyle='#e8e1d3';g.fillRect(0,0,64,64);g.fillStyle=a.topCol;g.beginPath();g.moveTo(8,64);g.quadraticCurveTo(10,44,32,42);g.quadraticCurveTo(54,44,56,64);g.fill();
    g.fillStyle=a.skin;g.fillRect(28,36,8,8);g.beginPath();g.ellipse(32,28,13,15,0,0,7);g.fill();g.fillStyle=a.hairCol;if(a.hair!=='rase'){g.beginPath();g.ellipse(32,19,14,8,0,Math.PI,0);g.fill()}
    g.fillStyle=a.eyes;g.fillRect(26,27,3,3);g.fillRect(35,27,3,3);return c;
  }
  function portrait(a,size){a=fix(a);size=size||64;return portrait3d(a,size)||portrait2d(a,size)}
  /* pour les jeux : rend tout de suite un canvas avec un dessin simple, remplacé par le vrai portrait dès que le navigateur a du temps */
  function portraitLent(a,size){a=fix(a);size=size||64;var n=Math.min(512,size*3),c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(portrait2d(a,size),0,0,n,n);file.push({c:c,a:a,s:size});prevoir();return c}
  /* les portraits se dessinent un par un quand le navigateur a du temps : une liste de 150 joueurs ne bloque plus la page.
     En attendant, l'image est vide ; elle demande son portrait en se chargeant (PP_portrait). */
  var VIDE='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',faire={},num=0,file=[],tour=0,pat=0;
  function dessine(){tour=0;var t0=performance.now();
    while(file.length&&performance.now()-t0<7){var im=file.shift();if(im.c){try{var pl=portrait3d(im.a,im.s);if(pl)im.c.getContext('2d').drawImage(pl,0,0,im.c.width,im.c.height)}catch(e){}continue}var j=faire[im.dataset.pp];if(!j)continue;if(!cache[j.k]){try{cache[j.k]=portrait(j.a,j.s).toDataURL()}catch(e){continue}}im.src=cache[j.k];im.classList.add('pp-la')}
    if(file.length)prevoir()}
  function prevoir(){if(tour)return;tour=1;if(PC&&!PC.pret&&!pat){pat=1;PC.attend.then(function(){tour=0;if(file.length)prevoir()});return}if(window.requestIdleCallback)requestIdleCallback(dessine,{timeout:250});else setTimeout(dessine,30)}
  window.PP_portrait=function(im){im.onload=null;file.push(im);prevoir()};
  var ids={};
  function portraitImg(a,size,cls){a=fix(a);size=size||64;var k=JSON.stringify(a)+size,ok=cache[k];
    if(!ok&&!ids[k]){ids[k]=++num;faire[num]={a:a,s:size,k:k}}
    return '<img class="'+(cls||'perso-pic')+'" alt="" src="'+(ok||VIDE)+'"'+(ok?'':' data-pp="'+ids[k]+'" onload="PP_portrait(this)"')+' width="'+size+'" height="'+size+'">'}


  /* ---------- Éditeur (page « Mon perso » et création de compte) : chaque choix est sauvegardé tout de suite ---------- */
  var GROUPS=[
    {id:'visage',n:'Visage',f:'head',rows:[['skin','Peau',1],['headShape','Forme de la tête'],['nose','Nez'],['mouth','Bouche'],['beard','Barbe'],['marks','Détails du visage']]},
    {id:'yeux',n:'Yeux',f:'head',rows:[['eyeShape','Forme des yeux'],['eyes','Couleur des yeux',1],['brows','Sourcils'],['expr','Expression']]},
    {id:'cheveux',n:'Cheveux',f:'head',rows:[['hair','Coiffure'],['hairCol','Couleur (cheveux, sourcils, barbe)',1]]},
    {id:'haut',n:'Haut',f:'body',rows:[['top','Haut'],['motif','Motif'],['topCol','Couleur',1],['topCol2','Deuxième couleur (col, motif, détails)',1]]},
    {id:'veste',n:'Veste',f:'body',rows:[['veste','Veste'],['vesteCol','Couleur de la veste',1]]},
    {id:'bas',n:'Bas',f:'body',rows:[['botType','Bas'],['botCol','Couleur',1]]},
    {id:'pieds',n:'Chaussures',f:'feet',rows:[['shoe','Chaussures'],['shoeCol','Couleur',1],['shoeCol2','Semelle et détails',1]]},
    {id:'acc',n:'Accessoires',f:'body',rows:[['acc','Sur la tête'],['lunettes','Lunettes'],['glassCol','Monture',1],['cou','Cou et bijoux'],['back','Dans le dos'],['accCol','Couleur des accessoires',1]]},
    {id:'magie',n:'Effets',f:'body',rows:[['aura','Aura'],['ami','Compagnon'],['danse','Animation']]}
  ];
  var HIDE={acc:['lunettes']};
  function editor(box,o){
    o=o||{};var cur=get(),tab=o.tab||'visage',st=null,hist=[];
    function grp(){return GROUPS.filter(function(x){return x.id===tab})[0]||GROUPS[0]}
    function row(k,label,isCol){var list=liste(k).filter(function(v){return !(HIDE[k]&&HIDE[k].indexOf(v)>=0)}),custom=isCol&&list.indexOf(cur[k])<0;
      return '<div class="ps-row"><span class="lbl">'+esc(T_(label))+'</span><div class="ps-opts'+(isCol?' cols':'')+'">'+list.map(function(v){return isCol?'<button type="button" class="ps-sw'+(cur[k]===v?' on':'')+'" data-k="'+k+'" data-v="'+v+'" style="--c:'+v+'" aria-label="'+v+'"></button>':(isPrem(k,v)&&!owns(k,v)?'<button type="button" class="ps-opt ps-lock'+(prev&&prev.k===k&&prev.v===v?' on':'')+'" data-lk="'+k+'" data-v="'+v+'" title="'+esc(T_('Vêtement de la boutique'))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'+esc(T_(nm(k,v)))+' <i>'+(PREMIUM[k+':'+v].don?esc(T_('Collection')):prix(k+':'+v).toLocaleString('fr-FR'))+'</i></button>':'<button type="button" class="ps-opt'+(isPrem(k,v)?' ps-own':'')+(cur[k]===v?' on':'')+'" data-k="'+k+'" data-v="'+v+'">'+esc(T_(nm(k,v)))+'</button>')}).join('')+
        (isCol?'<label class="ps-sw ps-pick'+(custom?' on':'')+'" title="'+esc(T_('Couleur libre'))+'" style="--c:'+(custom?cur[k]:'transparent')+'"><input type="color" data-pick="'+k+'" value="'+(/^#[0-9a-f]{6}$/i.test(cur[k])?cur[k]:'#888888')+'"><span>+</span></label>':'')+'</div></div>'}
    var prev=null;
    function buyBar(){if(!prev)return '';var it=PREMIUM[prev.k+':'+prev.v],px=prix(it.id),c=zgCoins(),ok=c>=px;if(it.don)return '<div class="ps-buy" role="status"><div><b>'+esc(T_(it.n))+'</b><span>'+esc(T_('Cadeau de collection, à gagner dans la boutique'))+'</span></div><button type="button" class="ghost" data-nobuy>'+esc(T_('Annuler'))+'</button><a href="#boutique" data-go="boutique" class="ps-shoplink">'+esc(T_('Toute la boutique'))+' →</a></div>';
      return '<div class="ps-buy" role="status"><div><b>'+esc(T_(it.n))+'</b><span>'+esc(T_('Aperçu · vêtement de la boutique'))+'</span></div><button type="button" class="primary" data-buyc'+(ok?'':' disabled')+'>'+(ok?esc(T_('Acheter'))+' · ':esc(T_('Il faut'))+' ')+px.toLocaleString('fr-FR')+' zgeg</button><button type="button" class="ghost" data-nobuy>'+esc(T_('Annuler'))+'</button><a href="#boutique" data-go="boutique" class="ps-shoplink">'+esc(T_('Toute la boutique'))+' →</a></div>'}
    function panel(){return grp().rows.map(function(r){return row(r[0],r[1],r[2])}).join('')+buyBar()}
    function unprev(){if(!prev)return;prev=null;if(st)st.set(cur)}
    box.innerHTML='<div class="perso-wrap ps2'+(o.compact?' compact':'')+'"><div class="perso-stage"><canvas class="perso-cv" aria-label="'+esc(T_('Aperçu de ton perso'))+'"></canvas>'+
      '<div class="ps-zoom"><button type="button" data-zoom="head">'+esc(T_('Visage'))+'</button><button type="button" data-zoom="body">'+esc(T_('En pied'))+'</button><button type="button" data-zoom="back">'+esc(T_('Dos'))+'</button></div>'+
      '<p class="muted ps-hint">'+esc(T_('Glisse pour le faire tourner, clique pour un coucou'))+'</p></div>'+
      '<div class="perso-edit"><div class="ps-tabs">'+GROUPS.map(function(g){return '<button type="button" data-tab="'+g.id+'" class="'+(g.id===tab?'on':'')+'">'+esc(T_(g.n))+'</button>'}).join('')+'</div><div class="ps-panel">'+panel()+'</div>'+
      '<div class="row ps-actions"><button type="button" class="ghost" data-rand>'+esc(T_('Au hasard'))+'</button><button type="button" class="ghost" data-undo disabled>'+esc(T_('Annuler'))+'</button>'+(o.doneLabel?'<button type="button" class="primary" data-done>'+esc(T_(o.doneLabel))+'</button>':'')+'<span class="ps-saved" data-saved>'+esc(T_('Sauvegardé'))+' ✓</span></div></div></div>';
    st=stage(box.querySelector('.perso-cv'),{perso:cur,hello:true,ami:true});
    function montre(k,v){if(!st)return;if(k==='danse'){st.play(v);zoom('body')}else if(k==='back')zoom('back');else if(k==='shoe')zoom('feet');else if(k==='acc'||k==='lunettes'||k==='hair')zoom('head');else if(k==='aura'||k==='ami'||k==='top'||k==='motif')zoom('body')}
    function zoom(f){if(!st)return;st.focus(f==='back'?'body':f);st.turn(f==='back'?.15:Math.PI+.35);box.querySelectorAll('[data-zoom]').forEach(function(b){b.classList.toggle('on',b.dataset.zoom===f)})}
    zoom(grp().f);
    function saved(){var s=box.querySelector('[data-saved]');if(s){s.classList.remove('flash');void s.offsetWidth;s.classList.add('flash')}}
    function push(){hist.push(JSON.stringify(cur));if(hist.length>40)hist.shift();box.querySelector('[data-undo]').disabled=false}
    function apply(jump){set(cur);if(st){st.set(cur);if(jump)st.jump()}saved()}
    function refresh(){box.querySelector('.ps-panel').innerHTML=panel();bind()}
    var pickT=0;
    function bind(){
      box.querySelectorAll('[data-lk]').forEach(function(b){b.onclick=function(){prev={k:b.dataset.lk,v:b.dataset.v};var pa=Object.assign({},cur);pa[prev.k]=prev.v;if(st){st.set(pa);if(prev.k!=='danse')st.jump()}montre(prev.k,prev.v);refresh();var bb=box.querySelector('.ps-buy');if(bb&&bb.scrollIntoView)bb.scrollIntoView({block:'nearest',behavior:'smooth'})}});
      var bc=box.querySelector('[data-buyc]');if(bc)bc.onclick=function(){if(!prev)return;var p2=prev;if(buyCloth(p2.k+':'+p2.v,false)){push();cur[p2.k]=p2.v;prev=null;apply(true);refresh()}};
      var nb=box.querySelector('[data-nobuy]');if(nb)nb.onclick=function(){unprev();refresh()};
      box.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var k=b.dataset.k;if(prev){prev=null;if(cur[k]===b.dataset.v){if(st)st.set(cur);refresh();return}}if(cur[k]===b.dataset.v)return;push();cur[k]=b.dataset.v;box.querySelectorAll('[data-k="'+k+'"]').forEach(function(x){x.classList.toggle('on',x===b)});var pk=box.querySelector('[data-pick="'+k+'"]');if(pk){pk.parentNode.classList.remove('on');pk.parentNode.style.setProperty('--c','transparent')}
        montre(k,b.dataset.v);apply(k==='top'||k==='veste'||k==='acc'||k==='expr');var ob=box.querySelector('.ps-buy');if(ob){ob.remove();box.querySelectorAll('.ps-lock.on').forEach(function(x){x.classList.remove('on')})}}});
      box.querySelectorAll('[data-pick]').forEach(function(inp){var k=inp.dataset.pick,first=true;inp.oninput=function(){if(first){push();first=false}cur[k]=inp.value.toLowerCase();var lb=inp.parentNode;lb.classList.add('on');lb.style.setProperty('--c',cur[k]);box.querySelectorAll('[data-k="'+k+'"]').forEach(function(x){x.classList.remove('on')});clearTimeout(pickT);pickT=setTimeout(function(){apply(false)},120)};inp.onchange=function(){first=true}})}
    box.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){tab=b.dataset.tab;unprev();box.querySelectorAll('[data-tab]').forEach(function(x){x.classList.toggle('on',x===b)});refresh();zoom(grp().f)}});
    box.querySelectorAll('[data-zoom]').forEach(function(b){b.onclick=function(){zoom(b.dataset.zoom)}});
    box.querySelector('[data-rand]').onclick=function(){prev=null;push();cur=random();apply(true);refresh()};
    box.querySelector('[data-undo]').onclick=function(){var p=hist.pop();if(!p)return;cur=fix(JSON.parse(p));apply(false);refresh();this.disabled=!hist.length};
    var dn=box.querySelector('[data-done]');if(dn)dn.onclick=function(){set(cur);if(o.onDone)o.onDone(cur)};
    bind();return {stage:st};
  }
  function render(){var box=$('perso-box');if(!box)return;editor(box,{doneLabel:'Terminé',onDone:function(){PP.sfx.play('win');PP.go(PP.cloud&&PP.cloud.user?'account':'menu')}})}
  PP.games.perso={open:render};
  /* images de la boutique : le perso entier ou un détail, avec la tenue demandée (rendues une fois, gardées en mémoire) */
  var vg=null,vgc={};
  var CAD={hat:[.4,1.98,2.4,1.82],head:[.4,1.86,1.85,1.745],back:[0,1.45,4.2,1.25],body:[0,1.4,2.8,1.28],feet:[.9,.55,1.6,.13],full:[0,1.25,5.6,1.08],ami:[0,.6,2.5,.3],face:[.2,1.82,1.5,1.735]};
  function vignette(a,vue,o){o=o||{};a=fix(a);var k=vue+JSON.stringify(a)+(o.em||'');if(vgc[k]!==undefined)return vgc[k];var T=window.THREE;if(!T)return '';
    try{if(!vg){var R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(480,400,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.94;R.outputColorSpace=T.SRGBColorSpace;var sc=new T.Scene();lights(T,sc,R,true);vg={R:R,sc:sc,cam:new T.PerspectiveCamera(26,1.2,.1,30)}}
      var md=build(a,{hd:true,ami:vue==='ami'}),c=CAD[vue]||CAD.body;
      if(vue==='ami'){md.userData.parts.root.visible=false;if(md.userData.ami){var vo=md.userData.ami.userData.vol;md.userData.ami.position.set(0,vo?.13-vo:0,0);if(vo)md.userData.ami.children.forEach(function(c){if(c.isMesh)c.visible=false})}}
      var st={wave:0,waveT:1.6,jump:0,look:0};if(o.em&&DANSE[o.em]){st.em=o.em;st.emD=DANSE[o.em].d;st.emT=st.emD*(DANSE[o.em].v||.4)}else if(o.em)st.wave=.8;animate(md,900,st);if(md.userData.parts.regards)md.userData.parts.regards.forEach(function(e){e.rotation.set(0,0,0)});if(!o.em&&vue!=='full')md.userData.parts.head.rotation.set(0,0,0);
      md.rotation.y=vue==='back'?.4:vue==='feet'?Math.PI+.5:Math.PI+.3;vg.sc.add(md);vg.cam.position.set(c[0],c[1],c[2]);vg.cam.lookAt(0,c[3],0);vg.R.render(vg.sc,vg.cam);vgc[k]=vg.R.domElement.toDataURL('image/webp',.9);vg.sc.remove(md);md.traverse(function(x){if(x.geometry)x.geometry.dispose()})}catch(e){console.error(e);vgc[k]=''}return vgc[k]}
  /* n'importe quel objet 3D en image (arcs, raquettes, balles de la boutique) : cadré tout seul, un peu de côté */
  function photo(obj,o){o=o||{};if(!vg)vignette(get(),'face');if(!vg)return '';var T=window.THREE;try{obj.rotation.set(o.rx||0,o.ry||0,o.rz||0);vg.sc.add(obj);obj.updateMatrixWorld(true);
      var bx=new T.Box3().setFromObject(obj),c=bx.getCenter(new T.Vector3()),t=bx.getSize(new T.Vector3()),d=Math.max(t.y,t.x/1.2)/2/Math.tan(13*Math.PI/180)*(o.marge||1.12)+t.z/2;
      vg.cam.position.set(c.x,c.y+d*.06,c.z+d);vg.cam.lookAt(c);var env=vg.sc.children.filter(function(x){return x.isMesh&&x!==obj&&x.visible});env.forEach(function(x){x.visible=false});vg.R.render(vg.sc,vg.cam);env.forEach(function(x){x.visible=true});
      var u=vg.R.domElement.toDataURL('image/webp',.9);vg.sc.remove(obj);obj.traverse(function(x){if(x.geometry)x.geometry.dispose()});return u}catch(e){console.error(e);vg.sc.remove(obj);return ''}}
  if(PP.net&&PP.net.setAvatar)PP.net.setAvatar(get());
  return {lights:lights,reflets:reflets,habille:habille,premium:PREMIUM,owns:owns,isPremium:isPrem,buyCloth:buyCloth,buyLot:buyLot,prix:prix,prixLot:prixLot,offres:offres,collection:collection,cadeau:cadeau,tenues:G0.tenues||[],liste:liste,vignette:vignette,photo:photo,garde:function(){return gardeData().o.slice()},get:get,set:set,fix:fix,random:random,build:build,portrait:portrait,portraitLent:portraitLent,img:portraitImg,stage:stage,editor:editor,animate:animate,DEF:DEF,OPT:OPT,names:nm};
})();

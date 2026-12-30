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
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texCache[k]=t;return t}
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
  function legTex(T,col,bt,c2){var k='leg'+col+bt+c2;if(texCache[k])return texCache[k];var c=document.createElement('canvas');c.width=256;c.height=256;var g=c.getContext('2d'),b=new T.Color(col),L=b.r*.3+b.g*.55+b.b*.15;g.fillStyle=col;g.fillRect(0,0,256,256);
    var jean=bt==='jean'||bt==='large';
    if(jean){for(var i=-256;i<512;i+=4){g.strokeStyle='rgba(255,255,255,'+(.04+Math.random()*.06)+')';g.lineWidth=1.2;g.beginPath();g.moveTo(i,0);g.lineTo(i+256,256);g.stroke()}
      /* délavé au milieu de la cuisse et au genou */
      [[64,.5],[192,.5]].forEach(function(p){var gr=g.createRadialGradient(p[0],128,4,p[0],128,60);gr.addColorStop(0,'rgba(255,255,255,.13)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256)})}
    else for(var y=0;y<256;y+=3){g.fillStyle='rgba('+(L>.5?'0,0,0':'255,255,255')+','+(.03+Math.random()*.03)+')';g.fillRect(0,y,256,1)}
    /* coutures extérieures (u = .25 et .75 = côtés de la jambe) */
    [64,192].forEach(function(x){if(bt==='jogging'){g.fillStyle=c2;g.fillRect(x-7,0,14,256);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x-7,0,2,256);g.fillRect(x+5,0,2,256)}
      else{g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x-1,0,2,256);if(jean){g.save();g.strokeStyle='rgba(214,170,90,.7)';g.lineWidth=1.4;g.setLineDash([4,3]);g.beginPath();g.moveTo(x+4,0);g.lineTo(x+4,256);g.stroke();g.restore()}}
      if(bt==='cargo'){var dk=new T.Color(col).multiplyScalar(.72).getStyle();g.fillStyle=dk;g.fillRect(x-22,96,44,62);g.fillStyle=col;g.fillRect(x-20,104,40,52);g.fillStyle=dk;g.fillRect(x-23,94,46,16);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-23,108,46,2)}});
    /* plis derrière le genou et vers la cheville, intérieur de jambe plus sombre */
    [18,40,206,226,242].forEach(function(y,q){for(var j=0;j<3;j++){g.strokeStyle='rgba(0,0,0,.05)';g.lineWidth=11-j*4;g.beginPath();g.moveTo(q%2?0:40,y);g.bezierCurveTo(80,y+14,170,y-12,q%2?210:256,y+6);g.stroke()}});
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texCache[k]=t;return t}
  /* dessus de chaussure : lacets, languette, bande sur le côté, bout renforcé (u = .75 devant, v = 1 en haut) */
  function shoeTex(T,col,c2,kind){var k='sh'+col+c2+kind;if(texCache[k])return texCache[k];var c=document.createElement('canvas');c.width=256;c.height=128;var g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,256,128);
    var dk=new T.Color(col).multiplyScalar(.72).getStyle();
    /* le devant de la chaussure est au bord de la texture (u = 0 = 1) : on dessine deux fois, décalé */
    [192].forEach(function(fx){
    if(kind==='baskets'||kind==='montantes'||kind==='running'){
      /* bout et contrefort */
      g.fillStyle=c2;g.fillRect(0,104,256,24);g.beginPath();g.ellipse(fx,118,44,22,0,0,7);g.fill();
      /* bande sur les côtés */
      if(1){g.fillStyle=c2;g.save();g.translate(80,70);g.rotate(-.22);g.fillRect(-40,-6,80,11);g.restore();g.save();g.translate(176,70);g.rotate(.22);g.fillRect(-40,-6,80,11);g.restore()}
      /* languette + lacets */
      g.fillStyle=dk;g.beginPath();g.moveTo(fx-16,8);g.lineTo(fx+16,8);g.lineTo(fx+20,74);g.lineTo(fx-20,74);g.closePath();g.fill();
      var lc=new T.Color(col).r*.3+new T.Color(col).g*.55+new T.Color(col).b*.15>.6?'#17120e':'#f4f1ea';g.strokeStyle=lc;g.lineWidth=3;g.lineCap='round';
      for(var i=0;i<5;i++){var y=16+i*12;g.beginPath();g.moveTo(fx-17,y);g.lineTo(fx+17,y+9);g.stroke();g.beginPath();g.moveTo(fx+17,y);g.lineTo(fx-17,y+9);g.stroke()}
      g.fillStyle='rgba(0,0,0,.35)';for(var j=0;j<6;j++){g.beginPath();g.arc(fx-20,14+j*11,2,0,7);g.fill();g.beginPath();g.arc(fx+20,14+j*11,2,0,7);g.fill()}
      if(kind==='running'){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(var r=0;r<3;r++){g.beginPath();g.moveTo(40,44+r*12);g.lineTo(216,44+r*12);g.stroke()}}}
    else if(kind==='mocassins'){g.strokeStyle=dk;g.lineWidth=3;g.beginPath();g.ellipse(fx,40,34,30,0,0,7);g.stroke();g.save();g.strokeStyle='rgba(255,255,255,.35)';g.setLineDash([3,3]);g.lineWidth=1.5;g.beginPath();g.ellipse(fx,40,38,34,0,0,7);g.stroke();g.restore();g.fillStyle=dk;g.fillRect(fx-30,74,60,7)}
    else if(kind==='bottes'){g.fillStyle=dk;g.fillRect(0,96,256,32);g.save();g.strokeStyle='rgba(255,255,255,.3)';g.setLineDash([3,3]);g.lineWidth=1.5;g.beginPath();g.moveTo(0,94);g.lineTo(256,94);g.stroke();g.restore()}
    });
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texCache[k]=t;return t}
  /* iris : cerne sombre, dégradé, stries, pupille et deux reflets */
  function irisTex(T,col){var k='iris'+col;if(texCache[k])return texCache[k];var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d'),b=new T.Color(col),L=b.r*.3+b.g*.55+b.b*.15,hs=b.getHSL({}),cl=new T.Color().setHSL(hs.h,Math.min(1,hs.s*1.15),Math.min(.72,hs.l+.22)).getStyle(),fo=b.clone().multiplyScalar(.4).getStyle();
    g.fillStyle='#17110d';g.fillRect(0,0,128,128);var gr=g.createLinearGradient(0,14,0,118);gr.addColorStop(0,fo);gr.addColorStop(.42,col);gr.addColorStop(1,cl);g.fillStyle=gr;g.beginPath();g.arc(64,64,55,0,7);g.fill();
    for(var i=0;i<46;i++){var an=i/46*Math.PI*2;g.strokeStyle=i%2?'rgba(255,255,255,.13)':'rgba(0,0,0,.16)';g.lineWidth=1.6;g.beginPath();g.moveTo(64+Math.cos(an)*26,64+Math.sin(an)*26);g.lineTo(64+Math.cos(an)*52,64+Math.sin(an)*52);g.stroke()}
    g.fillStyle='#0d0a09';g.beginPath();g.arc(64,64,27,0,7);g.fill();g.fillStyle='rgba(255,255,255,.96)';g.beginPath();g.ellipse(46,42,14,17,-.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.65)';g.beginPath();g.arc(83,87,8,0,7);g.fill();
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texCache[k]=t;return t}
  var joueTex=null;function jouesTex(T){if(joueTex)return joueTex;var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return joueTex=new T.CanvasTexture(c)}
  function hairTex(T,col){var k='h'+col;if(texCache[k])return texCache[k];var c=document.createElement('canvas');c.width=256;c.height=256;var g=c.getContext('2d'),b=new T.Color(col);g.fillStyle=col;g.fillRect(0,0,256,256);
    for(var i=0;i<260;i++){var x=Math.random()*256,lt=Math.random()<.5,a=.04+Math.random()*.08;g.strokeStyle=lt?'rgba(255,255,255,'+a+')':'rgba(0,0,0,'+(a*1.4)+')';g.lineWidth=1+Math.random()*2;g.beginPath();g.moveTo(x,0);var w=(Math.random()-.5)*14;g.bezierCurveTo(x+w,80,x-w,170,x+w*.5,256);g.stroke()}
    var gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.3,'rgba(255,255,255,.16)');gr.addColorStop(.42,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;texCache[k]=t;return t}
  /* tissus : maille (pulls, t-shirts), jean (sergé en diagonale) */
  function fabTex(T,col,kind){var k='f'+kind+col;if(texCache[k])return texCache[k];var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d'),b=new T.Color(col),lum=b.r*.3+b.g*.55+b.b*.15;g.fillStyle=col;g.fillRect(0,0,128,128);
    if(kind==='jean'){for(var i=-128;i<256;i+=4){g.strokeStyle='rgba(255,255,255,'+(.05+Math.random()*.05)+')';g.lineWidth=1.2;g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke()}for(var j=0;j<300;j++){g.fillStyle='rgba(255,255,255,'+(Math.random()*.06)+')';g.fillRect(Math.random()*128,Math.random()*128,2,1)}}
    else{for(var y=0;y<128;y+=3){g.fillStyle='rgba('+(lum>.5?'0,0,0':'255,255,255')+','+(.04+Math.random()*.03)+')';g.fillRect(0,y,128,1)}for(var j2=0;j2<400;j2++){g.fillStyle='rgba('+(lum>.5?'0,0,0':'255,255,255')+','+(Math.random()*.05)+')';g.fillRect(Math.random()*128,Math.random()*128,1,1)}}
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);texCache[k]=t;return t}
  /* v9 : range le modèle fini. Toutes les pièces d'une même articulation et d'une même matière deviennent un seul objet (beaucoup moins de
     travail pour la carte graphique), et le contour noir façon dessin animé est calculé au passage : même épaisseur partout.
     Restent séparés : les articulations, les pièces marquées userData.os (elles bougent) et les matières transparentes. */
  var OUT=null,TRAIT=.0062;
  function cleMat(m){return [m.type,m.color?m.color.getHexString():'',m.roughness,m.metalness,m.side,m.vertexColors,m.map?m.map.uuid:'',m.emissive?m.emissive.getHexString()+m.emissiveIntensity:'',m.flatShading].join('|')}
  function soude(geo){/* faces à angles vifs : une seule direction par coin, sinon le contour s'ouvre aux arêtes */
    var p=geo.attributes.position,n=geo.attributes.normal,H={},K=[],out=new Float32Array(p.count*3),i,k;for(i=0;i<p.count;i++){k=Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);K.push(k);var h=H[k]||(H[k]=[0,0,0]);h[0]+=n.getX(i);h[1]+=n.getY(i);h[2]+=n.getZ(i)}
    for(i=0;i<p.count;i++){var q=H[K[i]],l=Math.hypot(q[0],q[1],q[2])||1;out[i*3]=q[0]/l;out[i*3+1]=q[1]/l;out[i*3+2]=q[2]/l}return out}
  /* version téléphone (lg) : les matières unies d'une même articulation deviennent UNE matière, la couleur passe dans les sommets,
     et le contour noir y est cousu à l'envers. Un perso passe de 52 ordres de dessin à une vingtaine. */
  function uni(m){return m.type==='MeshStandardMaterial'&&!m.map&&m.side!==T2&&!m.vertexColors&&!(m.emissive&&m.emissive.getHex()&&m.emissiveIntensity)&&!m.flatShading&&!m.normalMap&&!m.envMap}
  var T2=2,NOIR=null;
  function matUni(T,m){var ro=m.roughness<.45?.35:.7,me=m.metalness>.3?.45:0;return {k:'uni'+ro+me,f:function(){var x=new T.MeshStandardMaterial({roughness:ro,metalness:me,vertexColors:true});return x}}}
  function range(T,g,os,lg){
    var mats={};
    if(!OUT)OUT=new T.MeshBasicMaterial({color:0x17120e,side:T.BackSide});
    g.updateMatrixWorld(true);var est=new Set(os),lots=new Map(),garde=[],inv=new T.Matrix4(),m4=new T.Matrix4(),nm=new T.Matrix3();
    function os_(o){while(o&&!est.has(o)&&!(o.userData&&o.userData.os))o=o.parent;return o||g}
    function lot(b,mat,cle,trait){var L=lots.get(b);if(!L)lots.set(b,L={});return L[cle]||(L[cle]={m:mat,l:[],nv:0,ni:0,trait:trait})}
    function ajoute(L,o,M,trait,col){var geo=o.geometry,nv=geo.attributes.position.count,ni=geo.index?geo.index.count:nv;L.l.push({g:geo,M:M,trait:trait,col:col});L.nv+=nv;L.ni+=ni}
    g.traverse(function(o){if(o===g)return;if(!o.isMesh){if(!o.isGroup)garde.push(o);else if(o.userData.os&&!est.has(o)){est.add(o);os.push(o);var pb=os_(o.parent);if(pb!==o.parent)garde.push(o)}return}
      if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();
      if(o.material.transparent||o.material.isShaderMaterial||o.userData.seul){garde.push(o);return}
      var b=os_(o.parent);inv.copy(b.matrixWorld).invert();var M=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);
      if(lg&&uni(o.material)){var mu=matUni(T,o.material),mt=mats[mu.k]||(mats[mu.k]=mu.f());ajoute(lot(b,mt,mu.k),o,M,0,o.material.color)}
      else ajoute(lot(b,o.material,cleMat(o.material)),o,M);
      if(o.userData.noOut||o.material.side===T.DoubleSide)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
      var e=M.elements,ech=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10]));if(o.geometry.boundingSphere.radius*ech<.035)return;
      if(lg){var mn=matUni(T,{roughness:1,metalness:0});ajoute(lot(b,mats[mn.k]||(mats[mn.k]=mn.f()),mn.k),o,M,1,NOIR||(NOIR=new T.Color(0x120e0a)))}
      else ajoute(lot(b,OUT,'trait',1),o,M,1)});
    garde.forEach(function(o){var b=os_(o.parent);if(o.parent!==b)b.attach(o)});
    os.forEach(function(b){for(var i=b.children.length-1;i>=0;i--){var c=b.children[i];if(!est.has(c)&&!c.userData.os&&garde.indexOf(c)<0)b.remove(c)}});
    lots.forEach(function(L,b){var gm=null;Object.keys(L).forEach(function(cle){var q=L[cle],P=new Float32Array(q.nv*3),N=q.trait?null:new Float32Array(q.nv*3),U=q.m.map?new Float32Array(q.nv*2):null,C=q.m.vertexColors?new Float32Array(q.nv*3):null,I=q.nv>65535?new Uint32Array(q.ni):new Uint16Array(q.ni),v=0,ii=0;
      var plein=0;if(!q.trait&&lg){q.l.sort(function(x,y){return (x.trait||0)-(y.trait||0)});q.l.forEach(function(x){if(!x.trait)plein+=x.g.index?x.g.index.count:x.g.attributes.position.count})}
      q.l.forEach(function(x){var ge=x.g,p=ge.attributes.position,na=x.trait&&/Box|Cylinder|Cone|Extrude|hedron/.test(ge.type)?soude(ge):null,n=ge.attributes.normal,u=ge.attributes.uv,c=ge.attributes.color,e=x.M.elements;nm.getNormalMatrix(x.M);var k=nm.elements,i;
        for(i=0;i<p.count;i++){var px=p.getX(i),py=p.getY(i),pz=p.getZ(i),nx=na?na[i*3]:n.getX(i),ny=na?na[i*3+1]:n.getY(i),nz=na?na[i*3+2]:n.getZ(i),
            X=e[0]*px+e[4]*py+e[8]*pz+e[12],Y=e[1]*px+e[5]*py+e[9]*pz+e[13],Z=e[2]*px+e[6]*py+e[10]*pz+e[14],A=k[0]*nx+k[3]*ny+k[6]*nz,B=k[1]*nx+k[4]*ny+k[7]*nz,D=k[2]*nx+k[5]*ny+k[8]*nz,l=Math.sqrt(A*A+B*B+D*D)||1,j=(v+i)*3;
          if(x.trait){P[j]=X+A/l*TRAIT;P[j+1]=Y+B/l*TRAIT;P[j+2]=Z+D/l*TRAIT}else{P[j]=X;P[j+1]=Y;P[j+2]=Z}if(N){N[j]=A/l;N[j+1]=B/l;N[j+2]=D/l}
          if(U&&u){U[(v+i)*2]=u.getX(i);U[(v+i)*2+1]=u.getY(i)}if(C&&x.col){C[j]=x.col.r;C[j+1]=x.col.g;C[j+2]=x.col.b}else if(C){C[j]=c?c.getX(i):1;C[j+1]=c?c.getY(i):1;C[j+2]=c?c.getZ(i):1}}
        var i0=ii;if(ge.index){var a=ge.index.array;for(i=0;i<a.length;i++)I[ii++]=a[i]+v}else for(i=0;i<p.count;i++)I[ii++]=v+i;v+=p.count;
        /* contour cousu dans la matière : faces retournées */if(x.trait&&!q.trait)for(i=i0;i+2<ii;i+=3){var tm=I[i];I[i]=I[i+1];I[i+1]=tm}});
      var G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));if(N)G.setAttribute('normal',new T.BufferAttribute(N,3));else G.setAttribute('normal',new T.BufferAttribute(new Float32Array(q.nv*3),3));if(U)G.setAttribute('uv',new T.BufferAttribute(U,2));if(C)G.setAttribute('color',new T.BufferAttribute(C,3));G.setIndex(new T.BufferAttribute(I,1));
      var me=new T.Mesh(G,q.m);me.castShadow=!q.trait;me.receiveShadow=!q.trait;if(q.trait){me.userData.noOut=true;me.raycast=function(){}}
      if(lg){G.computeBoundingSphere();/* les yeux et les petits détails ne font pas d'ombre visible */if(!plein||G.boundingSphere.radius<.075){me.userData.petit=G.boundingSphere.radius<.075;/* même si le jeu met castShadow partout */muet(me)}
        /* le contour n'est jamais dans l'ombre portée (il assombrirait le perso) */if(plein&&plein<q.ni){me.onBeforeShadow=function(){G.setDrawRange(0,plein)};me.onAfterShadow=function(){G.setDrawRange(0,Infinity)}}}
      b.add(me);
      /* une seule pièce par articulation fait l'ombre : la plus grande */
      if(lg&&!me.userData.petit){if(gm&&gm.geometry.boundingSphere.radius>=G.boundingSphere.radius)muet(me);else{if(gm)muet(gm);gm=me}}})});
    if(lg)garde.forEach(function(o){if(!o.isMesh)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius<.1){o.userData.petit=true;muet(o)}})}
  function muet(o){Object.defineProperty(o,'castShadow',{configurable:true,enumerable:true,get:function(){return false},set:function(){}})}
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

  /* ---------- Modèle 3D ---------- */
  /* téléphone, tablette et console, pendant les jeux : mêmes formes avec deux à trois fois moins de facettes (55 000 triangles par perso,
     c'était trop quand dix persos courent en même temps). L'accueil, la boutique et la cabine d'essayage gardent le modèle complet (o.hd). */
  var TL=null;
  function leger(T){if(TL)return TL;TL=Object.create(T);
    function d(n,f){Object.defineProperty(TL,n,{value:function(){var a=[].slice.call(arguments);f(a);var G=T[n];return new (Function.prototype.bind.apply(G,[null].concat(a)))()}})}
    function r(a,i,def,min,k){var v=a[i]==null?def:a[i];while(a.length<i)a.push(undefined);if(v>min)a[i]=Math.max(min,Math.round(v*(k||.5)))}
    d('LatheGeometry',function(a){r(a,1,12,10,.45)});d('SphereGeometry',function(a){r(a,1,32,8,.45);r(a,2,16,6,.5)});
    d('CylinderGeometry',function(a){r(a,3,32,8,.5)});d('ConeGeometry',function(a){r(a,2,32,8,.5)});
    d('TorusGeometry',function(a){r(a,2,12,5,.5);r(a,3,48,12,.5)});d('TubeGeometry',function(a){r(a,1,64,6,.5);r(a,3,8,5,.6)});
    d('CapsuleGeometry',function(a){r(a,2,4,3,.6);r(a,3,8,8,.5)});d('CircleGeometry',function(a){r(a,1,32,10,.5)});
    d('ExtrudeGeometry',function(a){var o=Object.assign({},a[1]);o.curveSegments=Math.max(4,Math.round((o.curveSegments||12)*.5));if(o.bevelEnabled!==false)o.bevelSegments=1;a[1]=o});
    return TL}
  /* o.hd : textures plus fines et vrais métaux (scènes avec reflets) ; o.ami : avec le compagnon à côté */
  function build(a,o){
    a=fix(a);if(a.hair==='feu')a.hairCol='#ff5a14';o=o||{};var T=window.THREE,hd=!!o.hd,lg=!hd&&!!window.PP_LEGER;if(!T)return null;if(lg)T=leger(T);
    var g=new T.Group(),root=new T.Group();g.add(root);
    function M(c,r,m){return new T.MeshStandardMaterial({color:c,roughness:r==null?.75:r,metalness:m?(hd?Math.min(1,m*1.25):m*.6):0})}
    function shade(c,k){return new T.Color(c).multiplyScalar(k)}
    function lumOf(c){var x=new T.Color(c);return x.r*.3+x.g*.55+x.b*.15}
    var skin=M(a.skin,.55),skinD=M(shade(a.skin,.82),.6),
      top=new T.MeshStandardMaterial({map:fabTex(T,a.topCol,'knit'),roughness:.88}),topD=M(shade(a.topCol,.72),.85),top2=M(a.topCol2,.8),
      bot=new T.MeshStandardMaterial({map:fabTex(T,a.botCol,a.botType==='jean'||a.botType==='large'?'jean':'knit'),roughness:.85}),botD=M(shade(a.botCol,.6),.8),
      shoe=M(a.shoeCol,.45),sole=M(a.shoeCol2,.6),
      hair=new T.MeshStandardMaterial({color:a.hairCol,roughness:.55}),acc=M(a.accCol,.35,.1),gold=M(0xd9ab2e,.25,.7),silver=M(0xc9c6c0,.25,.8),
      white=M(0xffffff,.3),dark=new T.MeshBasicMaterial({color:0x141210}),iris=M(a.eyes,.3),lip=M(shade(a.skin,.62),.6),glass=M(a.glassCol,.3,.3);
    var jk=a.veste!=='aucune',vc=a.vesteCol,
      vest=a.veste==='jean'?new T.MeshStandardMaterial({map:fabTex(T,vc,'jean'),roughness:.8}):a.veste==='cuir'?M(vc,.32,.15):a.veste==='doudoune'?M(vc,.42,.05):new T.MeshStandardMaterial({map:fabTex(T,vc,'knit'),roughness:.8}),
      vestD=M(shade(vc,.68),.8);
    var jOpen=a.veste==='cuir'||a.veste==='blazer'||a.veste==='jean',cover=jk&&!jOpen;
    var shell=a.top==='debardeur'||a.top==='tshirt'||a.top==='polo'||a.top==='maillot';
    function m(geo,mat,x,y,z,par){var o=new T.Mesh(geo,mat);o.position.set(x||0,y||0,z||0);o.castShadow=true;(par||root).add(o);return o}
    function lathe(pts,mat,par,y,sz,ph0,ph){var o=m(new T.LatheGeometry(pts.map(function(p){return new T.Vector2(p[0],p[1])}),28,ph0||0,ph||Math.PI*2),mat,0,y||0,0,par);o.scale.z=sz||.72;if(ph)o.material.side=2;return o}
    function no(o){o.userData.noOut=true;return o}
    /* v6 : membre fuselé (plus large en haut qu'en bas, bouts arrondis) au lieu d'un tube droit */
    var limbC={};
    function limbGeo(r1,r2,len,pli){var k=r1.toFixed(3)+r2.toFixed(3)+len.toFixed(3)+(pli||0);if(limbC[k])return limbC[k];var pts=[],i,an;
      for(i=0;i<=4;i++){an=-Math.PI/2+i/4*Math.PI/2;pts.push(new T.Vector2(Math.cos(an)*r2+1e-4,-len/2+Math.sin(an)*r2))}
      var NP=pli?16:7;for(i=1;i<NP;i++){var uu=i/NP;pts.push(new T.Vector2(r2+(r1-r2)*uu+(pli===2?.0048*Math.sin(uu*26)*Math.pow(1-uu,1.6)+.0022*Math.sin(uu*17):pli?.0024*Math.sin(uu*19):Math.sin(uu*Math.PI)*.004),-len/2+len*uu))}
      for(i=0;i<=4;i++){an=i/4*Math.PI/2;pts.push(new T.Vector2(Math.cos(an)*r1+1e-4,len/2+Math.sin(an)*r1))}
      return limbC[k]=new T.LatheGeometry(pts,20)}
    function limb(r1,r2,len,mat,x,y,z,par,pli){return m(limbGeo(r1,r2,len,pli),mat,x,y,z,par)}

    /* ===== v8 : silhouette du torse (rayon en x selon la hauteur ; profondeur = 74 %) ; chaque vêtement est une couche ajustée sur cette forme ===== */
    var BP=[[-.02,.198],[.06,.204],[.16,.2],[.26,.206],[.36,.222],[.46,.24],[.54,.252],[.6,.254],[.645,.242],[.685,.212],[.72,.17],[.748,.128],[.77,.09]];
    function BODY(y){if(y<=BP[0][0])return BP[0][1];for(var i=1;i<BP.length;i++)if(y<=BP[i][0]){var p=BP[i-1],q=BP[i],t=(y-p[0])/(q[0]-p[0]);t=t*t*(3-2*t);return p[1]+(q[1]-p[1])*t}return BP[BP.length-1][1]}
    var ZS=.74;
    function garGeo(off,y0,y1,ph0,ph,puff){var pts=[],N=20;for(var i=0;i<=N;i++){var y=y0+(y1-y0)*i/N,r=BODY(y)+off;if(puff)r+=puff.a*Math.pow(Math.abs(Math.sin((y-y0)/(y1-y0)*Math.PI*puff.n)),.5);pts.push(new T.Vector2(r,y))}
      return new T.LatheGeometry(pts,30,ph0||0,ph||Math.PI*2)}
    function gar(off,y0,y1,mat,ph0,ph,puff){var o=m(garGeo(off,y0,y1,ph0,ph,puff),mat,0,0,0,torso);o.scale.z=ZS;if(ph){o.material.side=2}return o}
    function zAt(x,y,off){var r=BODY(y)+off;return -r*ZS*Math.sqrt(Math.max(0,1-(x/r)*(x/r)))}
    /* pièce plate posée sur la poitrine (revers, col) : ses points suivent la courbe du corps */
    function onChest(poly,off,mat){var v2=poly.map(function(p){return new T.Vector2(p[0],p[1])}),tri=T.ShapeUtils.triangulateShape(v2,[]),pos=[],idx=[];
      poly.forEach(function(p){pos.push(p[0],p[1],zAt(p[0],p[1],off)-.004)});tri.forEach(function(f){idx.push(f[0],f[1],f[2])});
      var g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(pos,3));g2.setIndex(idx);g2.computeVertexNormals();var mm=mat.clone();mm.side=2;return no(m(g2,mm,0,0,0,torso))}
    function ring(y,off,tube,mat,sc){var r=BODY(y)+off,o=m(new T.TorusGeometry(r,tube,6,32),mat,0,y,0,torso);o.rotation.x=Math.PI/2;o.scale.set(1,ZS,sc||1);return o}
    /* col rabattu : un cône autour du cou, ouvert devant */
    function collar(yT,rT,yB,rB,gap,mat){var o=m(new T.LatheGeometry([new T.Vector2(rB,yB),new T.Vector2((rB+rT)/2+.006,(yB+yT)/2),new T.Vector2(rT,yT)],32,Math.PI+gap,Math.PI*2-gap*2),mat.clone(),0,0,0,torso);o.material.side=2;o.scale.z=.82;return o}
    function edge(phi,y0,y1,off,mat){var pts=[];for(var i=0;i<=10;i++){var y=y0+(y1-y0)*i/10,r=BODY(y)+off;pts.push(new T.Vector3(Math.sin(phi)*r,y,Math.cos(phi)*r*ZS))}return m(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.009,6,false),mat,0,0,0,torso)}

    var X={T:T,a:a,hd:hd,m:m,no:no,M:M,shade:shade,limb:limb,lathe:lathe,torso:null,H:null,root:root,g:g,legs:null,knees:null,skin:skin,sole:sole,shoe:shoe,gold:gold,silver:silver,acc:acc,white:white,dark:dark,hair:hair,top:top,top2:top2,topD:topD,gar:gar,ring:ring,collar:collar,onChest:onChest,zAt:zAt,BODY:BODY,edge:edge,ZS:ZS,shoeTex:shoeTex,anims:[],
      lueur:function(c,k){return new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k==null?.8:k,roughness:.4})},
      os:function(par,x,y,z){var q=new T.Group();q.userData.os=1;q.position.set(x||0,y||0,z||0);par.add(q);return q}};
    /* ===== jambes ===== */
    var bt=a.botType,stripeC=a.topCol2===a.botCol?'#f1ece2':a.topCol2,sock=M(0xf1ece2,.8),
      legM=new T.MeshStandardMaterial({map:legTex(T,a.botCol,bt,stripeC),roughness:.85});
    var thighR=bt==='large'?.118:bt==='jupe'?.08:.105,shinR=bt==='large'?.112:.092;
    var knees=[],legs=[-.115,.115].map(function(x,i){var l=new T.Group();l.position.set(x,.93,0);root.add(l);
      limb(thighR,thighR*.84,.34,bt==='jupe'?skin:legM,0,-.22,0,l,bt==='jupe'?0:1);
      var k=new T.Group();k.position.y=-.42;l.add(k);knees.push(k);
      if(bt==='short'){no(m(new T.CylinderGeometry(thighR*.84+.006,thighR*.84+.01,.035,20),botD,0,.01,0,k));limb(.078,.058,.32,skin,0,-.17,0,k);m(new T.CylinderGeometry(.064,.068,.07,14),sock,0,-.35,0,k)}
      else if(bt==='bermuda'){limb(.094,.088,.06,legM,0,-.02,0,k);no(m(new T.CylinderGeometry(.094,.098,.03,20),botD,0,-.075,0,k));limb(.074,.058,.2,skin,0,-.23,0,k);m(new T.CylinderGeometry(.064,.068,.07,14),sock,0,-.35,0,k)}
      else if(bt==='jupe'){limb(.078,.058,.32,skin,0,-.17,0,k);m(new T.CylinderGeometry(.064,.068,.1,14),sock,0,-.34,0,k)}
      else{var r2=bt==='large'?shinR:bt==='jogging'?shinR*.74:shinR*.84;limb(shinR,r2,.32,legM,0,-.17,0,k,2);
        var tall=a.shoe==='montantes'||a.shoe==='bottes';if(tall){}else if(bt==='jogging')no(m(new T.CylinderGeometry(r2+.004,r2+.002,.05,18),botD,0,-.34,0,k));
        else if(bt==='jean'||bt==='cargo')no(m(new T.CylinderGeometry(r2+.008,r2+.009,.032,18),botD,0,-.33,0,k));
        else if(bt==='large'){var hm=no(m(new T.CylinderGeometry(r2+.004,r2+.02,.04,18,1,true),botD,0,-.345,0,k));hm.material=botD.clone();hm.material.side=2}}
      shoes(k);
      return l});
    /* ===== chaussures : semelle découpée (forme du pied, bords arrondis) + dessus avec lacets dessinés ===== */
    var soleShape=null;function soleGeo(th){var s=new T.Shape();s.moveTo(0,.12);s.bezierCurveTo(.075,.12,.082,.05,.08,-.04);s.bezierCurveTo(.078,-.13,.06,-.2,0,-.205);s.bezierCurveTo(-.06,-.2,-.078,-.13,-.08,-.04);s.bezierCurveTo(-.082,.05,-.075,.12,0,.12);
      var g2=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,curveSegments:14});g2.rotateX(Math.PI/2);return g2}
    function shoes(k){if(G0.shoe[a.shoe]){G0.shoe[a.shoe](X,k,soleGeo);return}var sh=a.shoe,run=sh==='running',low=sh==='mocassins';
      var upM=new T.MeshStandardMaterial({map:shoeTex(T,a.shoeCol,a.shoeCol2,sh),roughness:sh==='bottes'||low?.4:.6});
      var so=m(soleGeo(run?.042:sh==='bottes'?.038:.03),sole,0,-.447,-.0,k);
      if(sh==='sandales'){var ft=m(new T.SphereGeometry(.08,16,10,0,Math.PI*2,0,Math.PI*.55),skin,0,-.452,-.04,k);ft.scale.set(.92,.62,1.7);
        [0,1].forEach(function(j){var st=no(m(new T.TorusGeometry(.078,.014,8,18,Math.PI),M(a.shoeCol,.45),0,-.452,-.02-j*.075,k));st.scale.set(1,.75,1)});
        for(var t=0;t<5;t++)no(m(new T.SphereGeometry(.015,8,6),skin,(t-2)*.026,-.447,-.175+Math.abs(t-2)*.008,k));return}
      var up=m(new T.SphereGeometry(.1,28,16,0,Math.PI*2,0,Math.PI*.55),upM,0,-.452,-.045,k);up.scale.set(.86,low?.5:run?.62:.7,1.55);
      if(sh==='montantes'||sh==='bottes'){var hgt=sh==='bottes'?.2:.11,sf=m(new T.CylinderGeometry(.092,.098,hgt,20,1,true),new T.MeshStandardMaterial({color:a.shoeCol,roughness:sh==='bottes'?.4:.6,side:2}),0,-.41+hgt/2,.01,k);
        no(m(new T.TorusGeometry(.093,.012,8,22),sh==='bottes'?M(shade(a.shoeCol,.7),.5):sole,0,-.41+hgt,.01,k)).rotation.x=Math.PI/2;
        if(sh==='montantes')[-1,1].forEach(function(s){no(m(new T.CircleGeometry(.024,16),sole,s*.1,-.36,.02,k)).rotation.y=s*Math.PI/2})}
      if(low){no(m(new T.BoxGeometry(.05,.012,.014),gold,0,-.4,-.13,k)).rotation.x=-.5}}

    /* ===== bassin, torse ===== */
    var torso=new T.Group();torso.position.y=1;root.add(torso);X.torso=torso;X.legs=legs;X.knees=knees;
    no(lathe([[0,-.055],[.1,-.068],[.17,-.055],[.2,-.02],[.205,.1]],bot,torso,0,ZS));
    if(bt==='jupe'){var sk2=new T.LatheGeometry([[.3,-.45],[.296,-.4],[.27,-.25],[.235,-.05],[.212,.08]].map(function(p){return new T.Vector2(p[0],p[1])}),64),sp=sk2.attributes.position,vv=new T.Vector3();
      /* plis : le bord ondule un peu plus vers le bas */
      for(var pi2=0;pi2<sp.count;pi2++){vv.fromBufferAttribute(sp,pi2);var an=Math.atan2(vv.x,vv.z),dep=Math.max(0,(.08-vv.y)/.53);var f=1+.045*dep*Math.sin(an*14);sp.setXYZ(pi2,vv.x*f,vv.y,vv.z*f)}sk2.computeVertexNormals();
      var skm=m(sk2,new T.MeshStandardMaterial({map:fabTex(T,a.botCol,'knit'),roughness:.85,side:2}),0,0,0,torso);skm.scale.z=.8}
    var TT=a.top,c2c=a.topCol2,tex=function(col,motif,det){return new T.MeshStandardMaterial({map:topTex(T,col,motif,c2c,det,hd),roughness:motif==='or'?.35:motif==='hologramme'?.25:.86,metalness:hd&&(motif==='or'||motif==='hologramme')?.55:0})};
    var DET={tshirt:{side:1,hem:'stitch'},longues:{side:1,hem:'rib'},sweat:{hem:'rib',pocket:'kangou'},debardeur:{hem:'stitch'},polo:{placket:.56,btn:2,hem:'stitch',side:1},
      chemise:{placket:.06,btn:6,chest:1,hem:'stitch',side:1},colroule:{ribbed:1,hem:'rib'},maillot:{jersey:c2c,hem:'stitch'},veste:{}}[TT]||{};
    DET.motif=a.motif!=='uni'&&a.motif!=='logo'?1:0;DET.y0=.03;DET.y1=TT==='debardeur'?.66:.765;
    var printed=tex(a.topCol,a.motif,DET);
    if(TT==='veste'){/* sweat zippé ouvert : t-shirt dessous (avec le motif), deux pans, bords piqués, capuche */
      gar(.008,.03,.765,tex(c2c,a.motif,{y0:.03,y1:.765,hem:'stitch'}));
      if(!cover){var gp=.34,vm=tex(a.topCol,'uni',{y0:.03,y1:.765,hem:'rib',side:1});gar(.02,.03,.765,vm,Math.PI+gp,Math.PI*2-gp*2);[-1,1].forEach(function(s){edge(Math.PI+s*gp,.03,.72,.02,M(shade(a.topCol,.75),.7))});
        var hd0=m(new T.TorusGeometry(.13,.045,10,24,Math.PI*1.25),M(a.topCol,.85),0,.745,.035,torso);hd0.rotation.set(Math.PI/2.2,0,-Math.PI*.125+Math.PI);hd0.scale.set(1,1,.8)}}
    else{gar(.008,.03,DET.y1,printed);
      if(TT==='debardeur'){gar(0,.6,.77,skin);[-1,1].forEach(function(s){var x=s*.125,zf=-zAt(x,.6,.012),yt=.745,pts=[];for(var i=0;i<=10;i++){var an=i/10*Math.PI;pts.push(new T.Vector3(x,.6+(yt-.6)*Math.sin(an),-Math.cos(an)*zf))}
          var stp=m(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.018,6,false),printed,0,0,0,torso);stp.scale.x=1})}}
    /* ourlet du bas (petit bourrelet net) et col */
    if(!cover)ring(.035,.012,.012,topD);
    if(!cover){if(TT==='tshirt'||TT==='longues'||TT==='maillot'||TT==='veste')ring(.76,.006,.014,TT==='maillot'?top2:topD);
      if(TT==='sweat'){var hood=m(new T.TorusGeometry(.15,.05,12,28),top,0,.745,.055,torso);hood.rotation.x=Math.PI/2.3;hood.scale.set(1,1,.82);
        var hin=m(new T.SphereGeometry(.145,18,10,0,Math.PI*2,0,Math.PI/2),topD,0,.765,.1,torso);hin.scale.set(1,.5,.7);hin.rotation.x=-.5;
        [-1,1].forEach(function(s){no(m(new T.CylinderGeometry(.007,.007,.15,6),M(a.topCol2,.5),s*.045,.62,zAt(s*.045,.62,.008)-.006,torso));no(m(new T.CylinderGeometry(.011,.009,.022,8),M(0xb9b4aa,.3,.6),s*.045,.535,zAt(s*.045,.54,.008)-.006,torso))})}
      if(TT==='polo'||TT==='chemise'){var cm=TT==='polo'?top2:topD;collar(.81,.084,.745,.15,.22,cm)}
      if(TT==='colroule'){var crm=tex(a.topCol,'uni',{y0:0,y1:1,ribbed:1});collar(.87,.084,.745,.13,.001,crm);var fo=m(new T.TorusGeometry(.088,.022,10,28),crm,0,.86,0,torso);fo.rotation.x=Math.PI/2;fo.scale.set(1,.82,1)}
      if(TT==='debardeur')ring(.6,.009,.01,topD)}
    /* ===== veste par-dessus ===== */
    if(jk){var vc=a.vesteCol,vk=a.veste,teddy=vk==='teddy',gilet=vk==='gilet',lettre=teddy;if(teddy)vk='bomber';if(gilet)vk='doudoune';var off=vk==='doudoune'?.045:.03,y0=.0,y1=.77,q=[.15,.29,.43,.57],gp2=jOpen?.42:0,
        vdet={y0:y0,y1:y1,kind:vk,side:!jOpen,zip:!jOpen,hem:vk==='bomber'?'rib':'',band:vk==='coupevent'?a.topCol2:'',q:vk==='doudoune'?q:null,flaps:vk==='jean'?34:0,lapel:vk==='blazer'||vk==='cuir',zipA:vk==='cuir'?60:0,blazer:vk==='blazer'?26:0,lettre:lettre?a.topCol2:''};
      var vm2=new T.MeshStandardMaterial({map:topTex(T,vc,'uni',null,vdet,hd),roughness:vk==='cuir'?.35:vk==='doudoune'?.45:.8,metalness:vk==='cuir'?.1:0});
      if(vk==='doudoune'){gar(off,y0,y1,vm2,0,0,{a:.016,n:5})}
      else if(jOpen){gar(off,y0,y1,vm2,Math.PI+gp2,Math.PI*2-gp2*2);[-1,1].forEach(function(s){edge(Math.PI+s*gp2,y0+.01,.72,off,vestD)})}
      else gar(off,y0,y1,vm2);
      ring(.012,off+.004,vk==='bomber'?.022:.014,vestD);
      /* cols et revers */
      if(jOpen)collar(.815,.09,.735,.175,.5,M(shade(vc,vk==='cuir'?.85:.8),vk==='cuir'?.35:.75));
      if(vk==='bomber'){var cb=m(new T.CylinderGeometry(.1,.112,.06,24,1,true),vestD,0,.77,0,torso);cb.scale.z=.85;cb.material=vestD.clone();cb.material.side=2;
        if(!teddy)no(m(new T.BoxGeometry(.05,.06,.01),M(a.topCol2,.6),.27,.48,-.07,torso)).rotation.y=-1.1}
      if(vk==='doudoune'){var dc=m(new T.CylinderGeometry(.1,.125,.1,24,1,true),vm2,0,.79,0,torso);dc.scale.z=.85;dc.material=vm2.clone();dc.material.side=2}
      if(vk==='coupevent'){var hd3=m(new T.TorusGeometry(.15,.048,10,24),M(vc,.6),0,.76,.07,torso);hd3.rotation.x=Math.PI/2.3;hd3.scale.set(1,1,.8)}
      if(!jOpen)no(m(new T.BoxGeometry(.016,.032,.008),silver,0,.7,zAt(0,.7,off)-.006,torso))}
    if(G0.top[TT]&&!cover&&G0.top[TT].torse)G0.top[TT].torse(X);
    m(new T.CylinderGeometry(.064,.078,.14,20),skin,0,.79,0,torso);

    /* ===== tête : un groupe « head » (animé par les jeux) et dedans la forme du visage ===== */
    var head=new T.Group();head.position.set(0,1.0,0);torso.add(head);
    var H=new T.Group();head.add(H);X.H=H;X.head=head;H.position.y=.024;
    var HS={rond:[1,1,1],ovale:[.94,1.07,.98],carre:[1.04,.98,1],long:[.9,1.13,.96],coeur:[1.06,1.01,.97],large:[1.09,.96,1.03]}[a.headShape]||[1,1,1];H.scale.set(HS[0]*1.14,HS[1]*1.14,HS[2]*1.14);
    /* v9 : le bas du visage s'affine vers le menton, les pommettes et le menton avancent un peu */
    var JW={carre:.02,large:.05,coeur:.2,ovale:.13,long:.1}[a.headShape]||.09;
    function machoire(geo){var p=geo.attributes.position,i;for(i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),R0=.205,d=Math.max(0,-y/R0-.12),f=1-JW*d*d*1.6,av=z<0?1:0;
        p.setX(i,x*f);p.setZ(i,z*(z>0?1-.1*d:1)-av*.012*Math.exp(-Math.pow((y+.165)/.05,2))*Math.exp(-Math.pow(x/.06,2)))}geo.computeVertexNormals();return geo}
    var skG=new T.SphereGeometry(.205,48,36);machoire(skG);(function(){/* couture lisse à l'arrière */var n=skG.attributes.normal,W=skG.parameters.widthSegments+1,HS=skG.parameters.heightSegments+1;for(var i=0;i<HS;i++){var u=i*W,v=u+W-1,x=n.getX(u)+n.getX(v),y=n.getY(u)+n.getY(v),z=n.getZ(u)+n.getZ(v),l=Math.hypot(x,y,z)||1;n.setXYZ(u,x/l,y/l,z/l);n.setXYZ(v,x/l,y/l,z/l)}})();
    var sk=m(skG,skin,0,0,0,H);sk.scale.set(.96,1.04,1);
    /* surface du visage : profondeur z au point (x,y), et pastille ou trait souple posés dessus */
    function peau(x,y){return -.205*Math.sqrt(Math.max(.02,1-Math.pow(x/.197,2)-Math.pow(y/.213,2)))}
    function pastille(mat,x,y,rx,ry){var ge=new T.RingGeometry(.0001,1,24,5),p=ge.attributes.position,i;for(i=0;i<p.count;i++){var X1=x+p.getX(i)*rx,Y1=y+p.getY(i)*(ry||rx);p.setXYZ(i,X1,Y1,peau(X1,Y1)-.0025)}ge.computeVertexNormals();mat.side=2;return no(m(ge,mat,0,0,0,H))}
    function trait(pts,r,mat,ap){var cv=new T.CatmullRomCurve3(pts.map(function(p){return new T.Vector3(p[0],p[1],peau(p[0],p[1])-(p[2]||.002))})),N=18,RS=8,ge=new T.TubeGeometry(cv,N,1,RS,false),p=ge.attributes.position,c=new T.Vector3(),v=new T.Vector3();
      for(var i=0;i<=N;i++){var u=i/N,rr=r*(ap===1?Math.pow(Math.sin(Math.PI*(.12+.76*u)),.7):ap===2?1-.65*u:1);cv.getPointAt(u,c);for(var j=0;j<=RS;j++){var k=i*(RS+1)+j;v.fromBufferAttribute(p,k).sub(c).multiplyScalar(rr);v.z*=.6;v.add(c);p.setXYZ(k,v.x,v.y,v.z)}}ge.computeVertexNormals();return no(m(ge,mat,0,0,0,H))}
    if(a.headShape==='carre'){var jw=no(m(new T.SphereGeometry(.18,24,14),skin,0,-.075,-.012,H));jw.scale.set(1.06,.62,1)}
        if(['long','carre','frange','dreads'].indexOf(a.hair)<0)[-1,1].forEach(function(s){var e=m(new T.SphereGeometry(.045,18,14),skin,s*.2,-.008,.012,H);e.scale.set(.42,.98,.72);e.rotation.y=s*.35;var pv=no(m(new T.TorusGeometry(.024,.0075,8,18,Math.PI*1.45),skin,s*.212,.002,.004,H));pv.rotation.set(0,s*(Math.PI/2+.3),-s*.5);pv.scale.set(1,1.15,1);no(m(new T.SphereGeometry(.018,10,8),skinD,s*.21,-.004,.004,H)).scale.set(.35,.9,.6)});
    /* yeux : blanc, iris, pupille, reflet, paupière ; forme et expression */
    var es=a.eyeShape,ex=a.expr,ES={rond:[1,1.15],amande:[1.12,.82],grands:[1.25,1.35],fins:[1.05,.6],tombants:[1.05,1],manga:[1.3,1.55]}[es]||[1,1.15],
      lid={fatigue:.6,colere:.32,determine:.28,joyeux:.18,malin:.1}[ex]||0,lidSq=es==='fins'?.42:es==='amande'?.15:0;
    var eyes=new T.Group();H.add(eyes);
    var irisM=new T.MeshStandardMaterial({map:irisTex(T,a.eyes),roughness:.6,emissive:0xffffff,emissiveIntensity:.1});irisM.emissiveMap=irisM.map;
    var regards=[];
    [-1,1].forEach(function(s){var eg=X.os(eyes);eg.position.set(s*.074,.01,-.1795);eg.rotation.y=-s*.3;eg.scale.setScalar(.95);
      var w=no(m(new T.SphereGeometry(.041,24,18),white,0,0,0,eg));w.scale.set(ES[0],ES[1],.55);
      /* iris : une calotte bombée avec sa texture (cerne, dégradé, pupille, reflets) ; petit os à part pour que le regard bouge */
      var og=X.os(eg,0,-.001,0);regards.push(og);var cal=new T.SphereGeometry(.0425,24,12,0,Math.PI*2,0,.66);cal.rotateX(-Math.PI/2);var cp=cal.attributes.position,cu=cal.attributes.uv,rm=Math.sin(.66)*.0425;for(var iu=0;iu<cp.count;iu++)cu.setXY(iu,.5-cp.getX(iu)/rm*.5,.5+cp.getY(iu)/rm*.5);
      var ir=no(m(cal,irisM,0,0,0,og)),ik=ex==='surpris'?.8:1;ir.scale.set((.5+ES[0]*.5)*ik,(.4+ES[1]*.6)*ik,.56);
      /* trait de cils du haut, plus épais au milieu, et petit trait du bas */
      var ci=[];for(var q=0;q<=10;q++){var an=Math.PI*(.06+.88*q/10);ci.push(new T.Vector3(Math.cos(an)*.0425*ES[0],Math.sin(an)*.042*ES[1],-.0045-.012*Math.sin(an)*(1-Math.abs(Math.cos(an))*.6)))}
      var cc=new T.CatmullRomCurve3(ci),cg=new T.TubeGeometry(cc,20,1,7,false),cq=cg.attributes.position,cv1=new T.Vector3(),cv2=new T.Vector3();for(var i3=0;i3<=20;i3++){cc.getPointAt(i3/20,cv1);var ep=.0062*(.4+.6*Math.sin(Math.PI*i3/20))*(es==='manga'?1.35:1);for(var j3=0;j3<=7;j3++){var k3=i3*8+j3;cv2.fromBufferAttribute(cq,k3).sub(cv1).multiplyScalar(ep).add(cv1);cq.setXYZ(k3,cv2.x,cv2.y,cv2.z)}}cg.computeVertexNormals();no(m(cg,dark,0,0,0,eg));
      if(es==='manga'||es==='amande'||es==='grands')for(var q4=0;q4<(es==='manga'?3:2);q4++){var ls=no(m(new T.ConeGeometry(.0034,.02,6),dark,s*(.036+q4*.005)*ES[0],(.026-q4*.012)*ES[1],-.006,eg));ls.rotation.z=-s*(.75+q4*.32)}
      /* paupière : demi-sphère de peau qui descend selon l'expression, avec un pli léger au-dessus */
      var cl2=Math.min(.85,lid+lidSq+(ex==='malin'&&s>0?.3:0)+(ex==='surpris'||es==='manga'?.04:.15));
      var ld=no(m(new T.SphereGeometry(.0445,22,12,0,Math.PI*2,0,Math.PI*(.12+cl2*.5)),skin,0,0,0,eg));ld.scale.set(ES[0]*1.06,ES[1]*1.06,.7);
      if(es==='tombants'){var tl=no(m(new T.CapsuleGeometry(.0045,.022,4,8),skinD,s*.034,.02,-.012,eg));tl.rotation.z=Math.PI/2-s*.6}
      /* sourcil : un trait souple posé sur le front, effilé vers la tempe */
      var bw=a.brows;if(bw!=='aucun'){var th={epais:.0165,fins:.0058,normaux:.0105,arques:.0092,droits:.0112}[bw]||.0105,hy0=.076+(ex==='surpris'?.022:ex==='joyeux'?.008:0)+(ES[1]-1.15)*.035,
        rz={colere:-.026,determine:-.015,triste:.022,surpris:.004,malin:s>0?.014:-.012,fatigue:.01}[ex]||0,arc=bw==='arques'?.02:bw==='droits'?.002:.011;
        trait([[s*.034,hy0-.002+rz],[s*.066,hy0+arc+rz*.25],[s*.096,hy0+arc*.75-rz*.4],[s*.122,hy0-.008-rz*.7]],th,hair,2)}});
    /* nez */
    var ns=a.nose;
    if(ns==='pointu'){var nc=m(new T.ConeGeometry(.022,.06,10),skin,0,-.028,-.215,H);nc.rotation.x=-Math.PI/2.4}
    else if(ns==='large'){m(new T.SphereGeometry(.03,12,10),skin,0,-.035,-.2,H).scale.set(1.35,.95,1);[-1,1].forEach(function(s){no(m(new T.SphereGeometry(.009,6,5),skinD,s*.016,-.048,-.215,H))})}
    else if(ns==='rond'){m(new T.SphereGeometry(.032,14,10),skin,0,-.035,-.205,H)}
    else if(ns==='retrousse'){var nr=m(new T.SphereGeometry(.024,12,10),skin,0,-.025,-.205,H);nr.scale.set(1,1,1.1);no(m(new T.SphereGeometry(.007,6,5),skinD,-.008,-.04,-.214,H));no(m(new T.SphereGeometry(.007,6,5),skinD,.008,-.04,-.214,H))}
    else m(new T.SphereGeometry(.024,12,10),skin,0,-.03,-.2,H).scale.set(1,1.1,1);
    /* joues roses (plus fortes avec « joues ») */
    [-1,1].forEach(function(s){pastille(new T.MeshBasicMaterial({map:jouesTex(T),color:0xe25a5a,transparent:true,opacity:a.marks==='joues'?.75:.36,depthWrite:false}),s*.112,-.05,.05,.038).renderOrder=1});
    /* marques sur le visage */
    var mk=a.marks;
    function decal(mat,x,y,r){var q=1-(x/.197)*(x/.197)-(y/.213)*(y/.213),z=-.205*Math.sqrt(Math.max(0,q))-.003,d=no(m(new T.CircleGeometry(r,10),mat,x,y,z,H));d.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(x/.0388,y/.0454,z/.042).normalize());return d}
    if(mk==='rousseur'){var fm=new T.MeshBasicMaterial({color:shade(a.skin,.62)});[[-.1,-.03],[-.12,-.05],[-.085,-.055],[-.135,-.03],[.1,-.03],[.12,-.05],[.085,-.055],[.135,-.03],[-.03,-.015],[.03,-.015]].forEach(function(p){decal(fm,p[0],p[1],.0055)})}
    else if(mk==='grain'){decal(new T.MeshBasicMaterial({color:0x3a2616}),.07,-.085,.008)}
    else if(mk==='cicatrice'){var sc=no(m(new T.BoxGeometry(.006,.09,.006),M(shade(a.skin,.7),.8),.09,.03,-.178,H));sc.rotation.z=.35;sc.rotation.y=-.4;[0,1,2].forEach(function(i){var st4=no(m(new T.BoxGeometry(.022,.004,.006),M(shade(a.skin,.7),.8),.094-i*.008+.01,.06-i*.03,-.18,H));st4.rotation.z=.35;st4.rotation.y=-.4})}
    else if(mk==='pansement'){var pn=m(new T.BoxGeometry(.06,.022,.01),M(0xe8c8a0,.8),-.1,-.06,-.168,H);pn.rotation.y=.5;pn.rotation.z=.3;no(m(new T.BoxGeometry(.012,.012,.004),M(0xd2a878,.8),-.1,-.06,-.174,H)).rotation.y=.5}
    else if(mk==='peinture'){var pm=M(a.accCol,.6);[-1,1].forEach(function(s){for(var i2=0;i2<2;i2++){var pw=no(m(new T.BoxGeometry(.05,.008,.006),pm,s*.1,-.025-i2*.018,-.172+Math.abs(s)*.004,H));pw.rotation.y=s*.45}})}
    /* bouche */
    var mt=a.mouth,mouthG=new T.Group();mouthG.position.set(0,-.078,-.19);H.add(mouthG);if(ex==='triste')mouthG.rotation.z=Math.PI*.0;
    if(mt==='neutre'){var mn=m(new T.CapsuleGeometry(.006,.04,4,8),lip,0,0,0,mouthG);mn.rotation.z=Math.PI/2}
    else if(mt==='grand'){var mg=m(new T.SphereGeometry(.036,16,10,0,Math.PI*2,Math.PI/2,Math.PI/2),M(0x5a1a14,.6),0,.008,0,mouthG);mg.scale.set(1.1,.85,.4);no(m(new T.BoxGeometry(.05,.012,.01),white,0,.002,-.012,mouthG))}
    else if(mt==='dents'){var md2=m(new T.SphereGeometry(.036,16,10,0,Math.PI*2,Math.PI/2,Math.PI/2),M(0x5a1a14,.6),0,.008,0,mouthG);md2.scale.set(1.15,.7,.4);no(m(new T.BoxGeometry(.066,.016,.012),white,0,0,-.012,mouthG));no(m(new T.BoxGeometry(.04,.01,.01),white,0,-.016,-.01,mouthG))}
    else if(mt==='moue'){var mm=m(new T.TorusGeometry(.03,.007,6,14,Math.PI*.6),lip,.01,.006,0,mouthG);mm.rotation.z=Math.PI*1.2}
    else if(mt==='o'){var mo2=m(new T.TorusGeometry(.016,.008,8,16),M(0x5a1a14,.6),0,-.004,0,mouthG);mo2.scale.y=1.25;var mi=m(new T.CircleGeometry(.014,14),M(0x3a0e0a,.7),0,-.004,.002,mouthG);mi.rotation.y=Math.PI;mi.scale.y=1.25}
    else{if(ex==='triste')trait([[-.034,-.1],[-.018,-.084],[.018,-.084],[.034,-.1]],.0068,lip,1);else trait([[-.043,-.07],[-.022,-.09],[.022,-.09],[.043,-.07]],.0068,lip,1);
      if(mt==='langue'){var tg=m(new T.SphereGeometry(.018,10,8),M(0xe2617a,.5),.008,-.03,-.005,mouthG);tg.scale.set(1,1.3,.6)}}
    /* barbe */
    var bd=a.beard,beardM=M(a.hairCol,.9);
    if(bd==='moustache'||bd==='collier'){[-1,1].forEach(function(s){var mu=m(new T.CapsuleGeometry(.012,.04,4,8),beardM,s*.026,-.055,-.198,H);mu.rotation.z=Math.PI/2+s*.35})}
    if(bd==='courte'||bd==='longue'){var st=M(new T.Color(a.hairCol).lerp(new T.Color(a.skin),bd==='courte'?.35:0),.95),ch=m(new T.SphereGeometry(.213,24,14,Math.PI*.15,Math.PI*1.7,Math.PI*.6,Math.PI*.26),st,0,0,.004,H);machoire(ch.geometry);ch.scale.set(.97,1.05,1.02);ch.rotation.x=-.32;ch.rotation.y=Math.PI;ch.material.side=2;
      if(bd==='longue'){var lb=m(new T.CapsuleGeometry(.07,.12,6,12),beardM,0,-.2,-.12,H);lb.scale.set(1.25,1,.7);lb.rotation.x=-.35}}
    else if(bd==='bouc'||bd==='collier'){var bc=m(new T.SphereGeometry(.03,12,10),beardM,0,-.15,-.17,H);bc.scale.set(1,1.3,.8);
      if(bd==='collier'){var cl3=m(new T.SphereGeometry(.213,24,8,Math.PI*.15,Math.PI*1.7,Math.PI*.7,Math.PI*.12),beardM,0,0,.004,H);cl3.scale.set(.97,1.05,1.02);cl3.rotation.x=-.32;cl3.rotation.y=Math.PI;cl3.material.side=2}}
    /* ===== cheveux v7 : une coque lisse qui suit le crâne, avec une vraie ligne d'implantation
       (frange en pointes nettes, raie, nuque), dégradé de couleur et reflet ; mèches = tubes effilés courbés ===== */
    var hz=a.hair,hat=['casquette','bonnet','chapeau','bob','beret','hautdeforme','viking','sombrero'].concat(G0.chapeaux).indexOf(a.acc)>=0;
    var HC=new T.Color(a.hairCol),HL=HC.clone().lerp(new T.Color(0xfff4dc),lumOf(a.hairCol)<.15?.28:.32),HD=HC.clone().multiplyScalar(.62),SK=new T.Color(a.skin);
    var hairV=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0});
    function sst(e0,e1,x){var t=Math.max(0,Math.min(1,(x-e0)/(e1-e0)));return t*t*(3-2*t)}
    /* hauteur de la ligne des cheveux (en unités du crâne, -1..1) selon l'angle autour de la tête (0 = devant) */
    function hline(az,P){var A=Math.abs(az),fw=P.fw,y;
      if(A<fw)y=P.f;else if(A<fw+.55)y=P.f+(P.s-P.f)*sst(fw,fw+.55,A);else if(A<(P.bs||2.25))y=P.s;else y=P.s+(P.b-P.s)*sst(P.bs||2.25,Math.PI,A);
      var wf=1-sst(fw-.05,fw+.35,A);
      if(P.tilt)y-=P.tilt*wf*Math.max(-1,Math.min(1,az/fw));
      if(P.part)y+=P.part*Math.exp(-Math.pow((az-(P.po||0))/.1,2));
      if(P.nb)y-=P.ab*(1-wf)*Math.pow(.5+.5*Math.cos(az*P.nb),3);
      if(P.n){var sp=2*fw/P.n,ph=(az+fw)/sp;y-=P.amp*wf*Math.pow(.5+.5*Math.cos((ph-.5)*Math.PI*2),P.pw||2)}
      return y}
    var shellC={};
    function shellGeo(P,fade){var key=JSON.stringify(P)+a.hairCol+(fade?a.skin:'');if(shellC[key])return shellC[key];
      /* grille faite sur mesure : chaque colonne descend du sommet jusqu'à la ligne des cheveux exacte → bord lisse, pas d'escalier ;
         les 2 dernières rangées rentrent sous la coque pour un bord épais et propre */
      var NA=92,NS=17,RIM=2,verts=[],cols=[],idx=[],c=new T.Color();
      /* P.long : sous l'équateur, les cheveux tombent tout droit (cheveux longs, carré) au lieu de suivre le crâne */
      for(var i=0;i<=NA;i++){var uu=i/NA*2-1,az=Math.PI*(uu<0?-1:1)*Math.pow(Math.abs(uu),1.45),yh=hline(az,P),thH=P.long?(yh>=0?Math.acos(Math.min(.97,yh)):Math.PI/2-yh):Math.acos(Math.max(-.97,Math.min(.97,yh)));
        for(var j=0;j<=NS+RIM;j++){var t=Math.min(1,j/NS),th0=thH*t,dy=th0<=Math.PI/2?Math.cos(th0):-(th0-Math.PI/2)*.5,up=Math.max(0,dy),
            th=P.t+(P.top||0)*up*up;if(P.bump)th+=P.bump*(Math.sin(az*7+dy*5)*.5+Math.sin(az*4-dy*9)*.5)*Math.min(1,t*3);if(P.curl)th+=P.curl*(.5+.5*Math.sin(az*10)*Math.sin(th0*12))*Math.min(1,t*4);
          /* la coque s'affine près du bord (sans marche), et le bord rentre vers le crâne */
          th*=.4+.6*Math.min(1,(1-t)*3.5+.0);var r=1+th;if(j>NS){var k=(j-NS)/RIM;r=1+th*(1-k)+(-.02)*k;th0=thH+.03*k}
          var sx,y;if(th0<=Math.PI/2){sx=Math.sin(th0)*r;y=Math.cos(th0)*r}else{var dd=th0-Math.PI/2;sx=r*(1+dd*(P.flare||.08))*(j>NS?1-.04*(j-NS)/RIM:1);y=-dd}
          verts.push(Math.sin(az)*sx,y,-Math.cos(az)*sx);
          var sh=sst(-.6,.9,y),hb=Math.exp(-Math.pow((y-(P.hy||.6))/.09,2))*(.35+.65*Math.max(0,Math.cos(az*.8)));
          c.copy(HD).lerp(HC,.35+.65*sh).lerp(HL,hb*.75);if(j>NS)c.lerp(HD,.5);if(fade)c.lerp(SK,.5*(1-sst(fade-.15,fade+.1,y)));cols.push(c.r,c.g,c.b)}}
      var W=NS+RIM+1;for(var i2=0;i2<NA;i2++)for(var j2=0;j2<NS+RIM;j2++){var p0=i2*W+j2,p1=p0+W,p2=p0+1,p3=p1+1;idx.push(p0,p1,p2,p2,p1,p3)}
      var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();
      return shellC[key]=g}
    function hshell(P,fade){if(hat){P=Object.assign({},P);P.t=Math.min(P.t,.035);P.top=0;P.bump=0}var o=m(shellGeo(P,fade),hairV,0,0,0,H);o.scale.set(.205*.96,.205*1.04,.205);return o}
    /* tube effilé le long d'une courbe (queue de cheval, mèches, piques) : r0 à la racine, r1 au bout */
    var hairM=new T.MeshStandardMaterial({color:a.hairCol,roughness:.5});
    function strand(pts,r0,r1,mat,flat,band){var cv=new T.CatmullRomCurve3(pts.map(function(p){return new T.Vector3(p[0],p[1],p[2])})),N=band?44:18,g=new T.TubeGeometry(cv,N,1,band?7:10,false),pos=g.attributes.position,v=new T.Vector3(),c=new T.Vector3(),cols=new Float32Array(pos.count*3),cc=new T.Color();
      for(var i=0;i<=N;i++){var u=i/N,r=r0+(r1-r0)*Math.pow(u,1.3);if(u<.12)r*=.8+.2*u/.12;if(band)r*=1+.12*Math.cos(u*Math.PI*16);cv.getPointAt(u,c);var RS=band?7:10;for(var j=0;j<=RS;j++){var k=i*(RS+1)+j;v.fromBufferAttribute(pos,k).sub(c).multiplyScalar(r);if(flat)v.x*=flat;v.add(c);pos.setXYZ(k,v.x,v.y,v.z);
        cc.copy(HC).lerp(HD,.15+.35*u).lerp(HL,.4*Math.exp(-Math.pow((u-.25)/.12,2)));if(band)cc.lerp(HD,.35*Math.pow(.5+.5*Math.cos(u*Math.PI*16),3));cols[k*3]=cc.r;cols[k*3+1]=cc.g;cols[k*3+2]=cc.b}}
      g.setAttribute('color',new T.BufferAttribute(cols,3));g.computeVertexNormals();var o=m(g,mat||hairV,0,0,0,H);
      if(band){o.userData.noOut=true;return o}var cap0=no(m(new T.SphereGeometry(r0*.8,10,8),hairM,pts[0][0],pts[0][1],pts[0][2],H));if(flat)cap0.scale.x=flat;return o}
    /* masse de cheveux qui tombe (cheveux longs, mulet, carré) : une plaque épaisse courbée autour de la tête, bas en pointes */
    function curtain(azc,arc,y0,len,R0,thick,nTips){var g=new T.BoxGeometry(1,1,1,28,14,2),pos=g.attributes.position,v=new T.Vector3(),cols=new Float32Array(pos.count*3),cc=new T.Color();
      for(var i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);var bx=v.x,vv=.5-v.y,bz=v.z,az=azc+bx*arc,edge=1-Math.pow(Math.abs(bx*2),4),
          tip=nTips?Math.pow(.5+.5*Math.cos((bx+.5)*nTips*Math.PI*2),2):0,L=len*(1-.12*tip)*(.9+.1*edge),y=y0-vv*L,
          rr=R0*(1+.08*Math.sin(vv*Math.PI*.8))+(bz+.5)*thick*(1-.65*vv)*Math.max(.25,edge);
        pos.setXYZ(i,-Math.sin(az)*rr,y,-Math.cos(az)*rr);cc.copy(HC).lerp(HD,.2+.45*vv).lerp(HL,.35*Math.exp(-Math.pow((vv-.12)/.1,2)));cols[i*3]=cc.r;cols[i*3+1]=cc.g;cols[i*3+2]=cc.b}
      g.setAttribute('color',new T.BufferAttribute(cols,3));g.computeVertexNormals();return m(g,hairV,0,0,0,H)}
    var COURT={f:.5,fw:.78,s:.02,b:-.72,t:.075,top:.09,n:6,amp:.1,hy:.62};
    X.hshell=hshell;X.strand=strand;X.hat=hat;X.HC=HC;X.COURT=COURT;
    if(G0.hair[hz])G0.hair[hz](X);
    else if(hz==='vagues'){hshell({long:1,f:.56,fw:.62,s:-1.3,b:-1.9,t:.1,top:.08,part:.14,po:-.3,hy:.6,flare:.2,curl:.055,nb:9,ab:.14});if(!hat)[-1,1].forEach(function(s){strand([[s*.12,.13,-.17],[s*.2,.04,-.15],[s*.215,-.08,-.12],[s*.25,-.18,-.1],[s*.225,-.27,-.09]],.03,.006)})}
    else if(hz==='bouclong'){hshell({long:1,f:.5,fw:.7,s:-.95,b:-1.35,t:.2,top:.08,curl:.09,bump:.03,hy:.66,flare:.16});for(var bq=0;bq<13;bq++){var ba=1+bq/12*(Math.PI*2-2),bl2=.03+((bq*31)%7)*.008;m(new T.TorusGeometry(.03,.017,8,14),hairM,Math.sin(ba)*.245,-.2-bl2,-Math.cos(ba)*.245,H).rotation.set(.6,ba,.4)}}
    else if(hz==='banane'){hshell({f:.58,fw:.8,s:.12,b:-.72,t:.03,top:0,hy:2},.9);hshell({f:.56,fw:.9,s:.42,b:.1,t:.12,top:.1,hy:.7});if(!hat)for(var bn2=-2;bn2<=2;bn2++)strand([[bn2*.046,.13,-.165],[bn2*.052,.19,-.215],[bn2*.047,.245,-.15],[bn2*.036,.235,-.04],[bn2*.025,.19,.05]],.044,.014)}
    else if(hz==='chauve'){var shine=no(m(new T.SphereGeometry(.03,10,8),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.25,depthWrite:false}),-.05,.17,-.09,H));shine.scale.set(1.4,.6,1)}
    else if(hz==='rase')hshell({f:.58,fw:.8,s:.12,b:-.72,t:.02,top:0,hy:2},.9);
    else if(hz==='degrade'){hshell({f:.58,fw:.8,s:.12,b:-.72,t:.016,top:0,hy:2},.9);hshell({f:.5,fw:.8,s:.42,b:.25,t:.09,top:.1,n:6,amp:.07,hy:.66})}
    else if(hz==='court')hshell(COURT);
    else if(hz==='meche')hshell({f:.5,fw:.85,s:.02,b:-.72,t:.09,top:.1,n:3,amp:.06,pw:1,tilt:.3,part:.12,po:.62,hy:.62});
    else if(hz==='boucle'){hshell({f:.5,fw:.8,s:.05,b:-.72,t:.12,top:.1,curl:.065,n:7,amp:.08,hy:.7});if(!hat)for(var q2=0;q2<7;q2++){var u2=q2/6-.5,ca=u2*1.4;m(new T.SphereGeometry(.036,12,10),hairM,Math.sin(ca)*.2,.1-Math.abs(u2)*.06,-Math.cos(ca)*.2+.012,H)}}
    else if(hz==='long')hshell({long:1,f:.56,fw:.62,s:-1.55,b:-2.2,t:.08,top:.07,part:.14,po:.25,hy:.6,flare:.14,nb:9,ab:.12});
    else if(hz==='carre')hshell({long:1,f:.36,fw:.8,s:-.75,b:-.85,t:.1,top:.06,n:10,amp:.035,hy:.62,flare:.12});
    else if(hz==='frange')hshell({long:1,f:.38,fw:.8,s:-1.2,b:-1.5,t:.09,top:.06,n:9,amp:.04,hy:.62,flare:.12,nb:8,ab:.1});
    else if(hz==='queue'){hshell({f:.56,fw:.72,s:.0,b:-.72,t:.045,top:.04,part:0,hy:.6});
      strand([[0,.08,.2],[0,.02,.255],[0,-.1,.265],[0,-.24,.24],[0,-.34,.21]],.066,.02);m(new T.TorusGeometry(.04,.013,8,18),acc,0,.075,.205,H).rotation.x=1.3}
    else if(hz==='tresses'){hshell({f:.56,fw:.72,s:.0,b:-.72,t:.045,top:.04,part:.12,hy:.6});
      [-1,1].forEach(function(s){for(var q3=0;q3<7;q3++){var bz2=m(new T.SphereGeometry(.034-q3*.002,14,10),hairM,s*(.165+q3*.004),-.03-q3*.048,.07-q3*.004,H);bz2.scale.set(1,1.25,.9);bz2.rotation.z=(q3%2?.35:-.35)*s}m(new T.SphereGeometry(.02,8,6),acc,s*.19,-.37,.045,H)})}
    else if(hz==='afro')hshell({f:.5,fw:.8,s:-.1,b:-.72,t:.4,top:.02,bump:.03,curl:.05,hy:.75});
    else if(hz==='crete'){hshell({f:.58,fw:.8,s:.12,b:-.72,t:.018,top:0,hy:2},.9);if(!hat)for(var i=0;i<6;i++){var zz=-.13+i*.06;strand([[0,.17+(i===0?-.02:0),zz],[0,.27-Math.abs(i-2)*.012,zz+.03],[0,.32-Math.abs(i-2)*.02,zz+.08]],.045,.006,null,.45)}}
    else if(hz==='chignon'){hshell({f:.56,fw:.72,s:.0,b:-.72,t:.045,top:.04,part:.1,po:-.3,hy:.6});var bun=m(new T.SphereGeometry(.08,20,14),hairM,0,.19,.13,H);bun.scale.set(1,.9,1);m(new T.TorusGeometry(.05,.013,8,16),acc,0,.15,.105,H).rotation.x=1}
    else if(hz==='mulet')hshell({long:1,f:.5,fw:.78,s:-.2,b:-1.1,bs:2.1,t:.075,top:.09,n:5,amp:.13,hy:.62,flare:.1,nb:7,ab:.15});
    else if(hz==='undercut'){hshell({f:.58,fw:.8,s:.12,b:-.72,t:.016,top:0,hy:2},.9);hshell({f:.6,fw:.95,s:.5,b:.3,t:.17,top:.12,tilt:-.1,hy:.7});
      }
    else if(hz==='pics'){hshell(COURT);if(!hat)for(var pi=0;pi<9;pi++){var an=pi/9*Math.PI*2,rr=pi%3?.12:.06,bx3=Math.sin(an)*rr,bz3=Math.cos(an)*rr+.02;strand([[bx3*.8,.16,bz3*.8],[bx3*1.1,.24,bz3*1.1],[bx3*1.4,.29,bz3*1.35]],.045,.004)}}
    else if(hz==='dreads'){hshell({f:.54,fw:.75,s:-.15,b:-.75,t:.06,top:.05,curl:.025,hy:.6});
      /* v8 : locks qui partent du crâne (2 rangées décalées, pas de trous), suivent la tête puis tombent ; anneaux pour l'effet tressé */
      var DR=[];for(var row=0;row<2;row++)[-1,1].forEach(function(sg){for(var di=0;di<8;di++){var tt=(di+(row?.5:0)+(sg>0?.25:0))/8;if(tt>1)continue;DR.push([sg*(.95+tt*(Math.PI-.95)),row])}});
      DR.forEach(function(d,k){var a2=d[0],row=d[1],ry=row?.02:.1,rr=Math.sqrt(Math.max(.01,.205*.205-ry*ry))+.012,ln=.3+((k*37)%9)*.012+(Math.abs(a2)>2?.05:0),
          sx=Math.sin(a2),cz=-Math.cos(a2);
        strand([[sx*rr*.97,ry,cz*rr*.97],[sx*(rr+.03),ry-.07,cz*(rr+.03)],[sx*.245,-.12,cz*.245],[sx*.26,-.12-ln*.6,cz*.26],[sx*.265,-.12-ln,cz*.265]],.027,.02,null,null,1)})}
    else if(hz==='couettes'){hshell({f:.52,fw:.78,s:.0,b:-.72,t:.06,top:.06,n:6,amp:.1,hy:.62});[-1,1].forEach(function(s){strand([[s*.19,.07,.06],[s*.28,.04,.07],[s*.33,-.06,.08],[s*.32,-.2,.07]],.05,.01);m(new T.TorusGeometry(.03,.012,8,14),acc,s*.2,.07,.06,H).rotation.y=Math.PI/2})}
    else hshell(COURT);
    /* accessoires de tête */
    var ac=a.acc;
    if(ac==='lunettes'&&a.lunettes==='aucune')a.lunettes='rondes';
    if(G0.acc[ac])G0.acc[ac](X);
    else if(ac==='casquette'){var cq=m(new T.SphereGeometry(.225,26,14,0,Math.PI*2,0,Math.PI/2.15),acc,0,.035,.01,H);cq.scale.set(1,.95,1.04);
      var vz=m(new T.CylinderGeometry(.17,.17,.018,24,1,false,Math.PI/2,Math.PI),acc,0,.07,-.1,H);vz.scale.set(1,1,1.15);vz.rotation.x=-.14;m(new T.SphereGeometry(.02,8,6),acc,0,.25,0,H)}
    else if(ac==='bonnet'){var bn=m(new T.SphereGeometry(.228,26,16,0,Math.PI*2,0,Math.PI/1.9),acc,0,.04,.01,H);bn.scale.set(1,1.08,1.04);var fold=m(new T.CylinderGeometry(.232,.232,.07,26,1,true),M(shade(a.accCol,.8),.8),0,.055,.01,H);fold.scale.z=1.04;fold.material.side=2;m(new T.SphereGeometry(.055,12,10),M(a.topCol2,.95),0,.29,.01,H)}
    else if(ac==='chapeau'){var brim=m(new T.CylinderGeometry(.33,.33,.015,30),acc,0,.12,.01,H);var crn=m(new T.CylinderGeometry(.18,.21,.17,26),acc,0,.2,.01,H);no(m(new T.CylinderGeometry(.212,.212,.04,26,1,true),M(0x17120e,.6),0,.14,.01,H)).material.side=2;crn.scale.z=.95;brim.rotation.x=-.06}
    else if(ac==='beret'){var be=m(new T.SphereGeometry(.22,24,12),acc,.03,.17,.02,H);be.scale.set(1.08,.32,1.05);be.rotation.z=-.25;m(new T.CylinderGeometry(.008,.008,.04,6),acc,.03,.25,.02,H)}
    else if(ac==='bob'){m(new T.CylinderGeometry(.19,.24,.14,26,1,false),acc,0,.18,.01,H);var bb=m(new T.CylinderGeometry(.24,.3,.06,28,1,true),acc,0,.09,.01,H);bb.material.side=2;m(new T.CircleGeometry(.19,24),acc,0,.25,.01,H).rotation.x=-Math.PI/2}
    else if(ac==='bandana'){var bdn=m(new T.CylinderGeometry(.212,.212,.055,26,1,true),acc,0,.085,.01,H);bdn.scale.z=1.04;bdn.material.side=2;[-1,1].forEach(function(s){var tl2=m(new T.BoxGeometry(.05,.13,.012),acc,s*.035,.02,.23,H);tl2.rotation.z=s*.35;tl2.rotation.x=.3})}
    else if(ac==='casque'){m(new T.TorusGeometry(.225,.022,8,30,Math.PI),acc,0,.03,0,H);[-1,1].forEach(function(s){var cup=m(new T.CylinderGeometry(.075,.075,.05,20),acc,s*.215,-.01,0,H);cup.rotation.z=Math.PI/2;m(new T.CylinderGeometry(.06,.06,.052,20),M(0x2a241e,.6),s*.218,-.01,0,H).rotation.z=Math.PI/2})}
    else if(ac==='couronne'){var band2=m(new T.CylinderGeometry(.15,.155,.07,22,1,true),gold,0,.22,0,H);band2.material.side=2;for(var j=0;j<6;j++){var a6=j/6*Math.PI*2;m(new T.ConeGeometry(.028,.09,6),gold,Math.cos(a6)*.15,.3,Math.sin(a6)*.15,H);m(new T.SphereGeometry(.014,8,6),gold,Math.cos(a6)*.15,.35,Math.sin(a6)*.15,H)}m(new T.SphereGeometry(.024,10,8),M(0xe2361b,.2,.2),0,.22,-.155,H)}
    else if(ac==='masque'){[-1,1].forEach(function(s){var rg2=m(new T.TorusGeometry(.056,.017,10,22),acc,s*.074,.016,-.188,H);rg2.scale.set(1.1,.92,.45);rg2.rotation.y=s*.18;
        var tip=m(new T.ConeGeometry(.022,.05,8),acc,s*.13,.03,-.165,H);tip.rotation.z=-s*Math.PI/2.4;tip.scale.z=.5});
      m(new T.BoxGeometry(.05,.022,.02),acc,0,.022,-.205,H);var el2=m(new T.CylinderGeometry(.208,.208,.022,28,1,true,Math.PI*.3,Math.PI*1.4),acc,0,.02,.005,H);el2.material.side=2}
    else if(ac==='cornes'){[-1,1].forEach(function(s){var hn=m(new T.ConeGeometry(.035,.13,10),acc,s*.11,.22,-.02,H);hn.rotation.z=-s*.45})}
    else if(ac==='aureole'){var au2=no(m(new T.TorusGeometry(.15,.018,8,30),new T.MeshBasicMaterial({color:0xf3d36a}),0,.34,0,H));au2.rotation.x=Math.PI/2}
    else if(ac==='hautdeforme'){var hb=m(new T.CylinderGeometry(.29,.29,.016,30),acc,0,.13,.01,H);hb.rotation.x=-.05;m(new T.CylinderGeometry(.17,.18,.32,26),acc,0,.3,.01,H);no(m(new T.CylinderGeometry(.182,.182,.05,26,1,true),M(0xe2361b,.5),0,.17,.01,H)).material.side=2;m(new T.CircleGeometry(.17,24),acc,0,.461,.01,H).rotation.x=-Math.PI/2}
    else if(ac==='viking'){var vh=m(new T.SphereGeometry(.235,26,14,0,Math.PI*2,0,Math.PI/2.05),silver,0,.04,.01,H);vh.scale.set(1,1.02,1.04);var vbd=m(new T.CylinderGeometry(.238,.238,.05,26,1,true),M(0x8a6a3a,.6,.3),0,.05,.01,H);vbd.material.side=2;vbd.scale.z=1.04;
      m(new T.BoxGeometry(.04,.2,.02),silver,0,.15,-.23,H);var horn=M(0xf1e6c8,.5);[-1,1].forEach(function(s){var h1=m(new T.ConeGeometry(.045,.2,12),horn,s*.27,.2,0,H);h1.rotation.z=-s*1.1;var h2=m(new T.ConeGeometry(.025,.1,10),horn,s*.33,.31,0,H);h2.rotation.z=-s*.25})}
    else if(ac==='sombrero'){var sb=m(new T.CylinderGeometry(.5,.5,.02,34),acc,0,.12,.01,H);var sr=m(new T.TorusGeometry(.5,.025,8,40),acc,0,.135,.01,H);sr.rotation.x=Math.PI/2;m(new T.CylinderGeometry(.1,.2,.3,26),acc,0,.28,.01,H);var stp=m(new T.SphereGeometry(.1,18,10,0,Math.PI*2,0,Math.PI/2),acc,0,.43,.01,H);stp.scale.y=.5;no(m(new T.CylinderGeometry(.17,.17,.05,26,1,true),M(0xe2361b,.5),0,.17,.01,H)).material.side=2;sb.rotation.x=-.04}
    else if(ac==='oreilles'){[-1,1].forEach(function(s){var oe=m(new T.ConeGeometry(.06,.11,4),acc,s*.12,.23,0,H);oe.rotation.z=-s*.35;oe.scale.z=.5;var oi=no(m(new T.ConeGeometry(.035,.07,4),M(0xf4b6c8,.6),s*.12,.225,-.02,H));oi.rotation.z=-s*.35;oi.scale.z=.4})}
    /* lunettes */
    var gl=a.lunettes;
    if(G0.lun[gl])G0.lun[gl](X,glass);
    else if(gl!=='aucune'){var lensM=gl==='soleil'||gl==='aviateur'?M(0x1a1c22,.15,.4):new T.MeshStandardMaterial({color:0x9fc4e8,transparent:true,opacity:.28,roughness:.1});
      if(gl==='ski'){var sk2=m(new T.CylinderGeometry(.215,.215,.085,28,1,true,Math.PI*.55,Math.PI*.9),new T.MeshStandardMaterial({color:0xf08a1c,roughness:.1,metalness:.5,transparent:true,opacity:.72}),0,.03,-.005,H);sk2.material.side=2;var str2=m(new T.CylinderGeometry(.212,.212,.04,28,1,true),glass,0,.03,.005,H);str2.material.side=2}
      else{[-1,1].forEach(function(s){var x=s*.072,y=.015,z=-.218;
          if(gl==='carrees'){[[0,.034,.09,.012],[0,-.034,.09,.012],[.045,0,.012,.08],[-.045,0,.012,.08]].forEach(function(b){no(m(new T.BoxGeometry(b[2],b[3],.012),glass,x+b[0],y+b[1],z,H))});var ln=no(m(new T.PlaneGeometry(.085,.064),lensM,x,y,z+.002,H));ln.rotation.y=Math.PI}
          else{var rr2=gl==='aviateur'?.044:.04,fr=m(new T.TorusGeometry(rr2,.008,8,22),gl==='aviateur'?gold:glass,x,y,z,H);if(gl==='aviateur')fr.scale.set(1,1.05,1);var ln2=no(m(new T.CircleGeometry(rr2-.002,22),lensM,x,y,z+.001,H));ln2.rotation.y=Math.PI;if(gl==='aviateur'){ln2.scale.set(1,1.05,1);ln2.position.y-=.004}}
          no(m(new T.BoxGeometry(.012,.012,.2),gl==='aviateur'?gold:glass,s*.115,.02,-.115,H))});
        no(m(new T.BoxGeometry(.05,.01,.01),gl==='aviateur'?gold:glass,0,gl==='aviateur'?.035:.022,-.218,H))}}
    /* cou : bijoux, écharpe, cravate */
    var cu=a.cou;
    if(G0.cou[cu])G0.cou[cu](X);
    else if(cu==='chaine'){var chn2=m(new T.TorusGeometry(.105,.009,6,26),gold,0,.73,-.02,torso);chn2.rotation.x=Math.PI/2.4;m(new T.CylinderGeometry(.022,.022,.008,12),gold,0,.62,-.19,torso).rotation.x=Math.PI/2}
    else if(cu==='perles'){for(var pp=0;pp<16;pp++){var an2=pp/16*Math.PI*2;m(new T.SphereGeometry(.014,8,6),M(0xf6f1e6,.2,.1),Math.sin(an2)*.1,.735-(Math.cos(an2)<0?-Math.cos(an2)*.04:0),Math.cos(an2)*.08-.01,torso)}}
    else if(cu==='echarpe'){var ec=m(new T.TorusGeometry(.1,.045,10,22),acc,0,.78,0,torso);ec.rotation.x=Math.PI/2;var ee=m(new T.BoxGeometry(.08,.3,.03),acc,.06,.6,-.2,torso);ee.rotation.z=.08;no(m(new T.BoxGeometry(.08,.02,.032),M(shade(a.accCol,.7),.8),.065,.47,-.2,torso))}
    else if(cu==='noeud'){[-1,1].forEach(function(s){var nb2=m(new T.ConeGeometry(.03,.05,4),acc,s*.025,.72,-.16,torso);nb2.rotation.z=s*Math.PI/2;nb2.scale.z=.5});m(new T.SphereGeometry(.013,8,6),acc,0,.72,-.165,torso)}
    else if(cu==='cravate'){m(new T.BoxGeometry(.04,.035,.02),acc,0,.71,-.15,torso);var tie=m(new T.CylinderGeometry(.035,.022,.32,4),acc,0,.53,-.196,torso);tie.rotation.y=Math.PI/4;tie.scale.z=.35;tie.rotation.x=-.06}
    else if(cu==='boucles'){[-1,1].forEach(function(s){m(new T.TorusGeometry(.016,.004,6,14),gold,s*.2,-.05,-.005,H).rotation.y=Math.PI/2})}

    /* ===== bras ===== */
    var jm=jk&&a.veste!=='gilet',TP=!jm&&G0.top[TT]||null,shortSl=!jm&&(TT==='tshirt'||TT==='polo'||TT==='maillot'),bare=!jm&&TT==='debardeur',slM=!jm?(TP&&TP.manche?TP.manche(X):top):a.veste==='teddy'?M(a.topCol2,.45):new T.MeshStandardMaterial({map:fabTex(T,a.vesteCol,a.veste==='jean'?'jean':'knit'),color:0xffffff,roughness:a.veste==='cuir'?.35:.8}),slR=jm?(a.veste==='doudoune'?.096:.088):.081;
    if(jm&&(a.veste==='cuir'||a.veste==='doudoune'))slM=M(a.vesteCol,a.veste==='cuir'?.35:.45,a.veste==='cuir'?.1:0);
    /* haut du bras : l'épaule s'arrondit et se fond dans la manche, sans boule ni raccord */
    function epaule(r1,r2,bas,mat,par){var p=[[1e-4,.062],[r1*.42,.056],[r1*.74,.038],[r1*.94,.008],[r1*1.02,-.032],[r1,-.08]],n=9,i;for(i=1;i<=n;i++){var u=i/n;p.push([r1+(r2-r1)*u+(bas<-.2?.0026*Math.sin(u*15):0),-.08+(bas+.08)*u])}if(bas<-.2)p.push([r2*.7,bas-r2*.55],[1e-4,bas-r2*.8]);p.reverse();return m(new T.LatheGeometry(p.map(function(q){return new T.Vector2(q[0],q[1])}),22),mat,0,0,0,par)}
    var elbows=[],hands=[],arms=[-1,1].map(function(s){
      var sh=m(new T.SphereGeometry(jm?.1:.09,20,14),bare?skin:slM,s*.232,.607,0,torso);sh.scale.set(.94,.82,.86);sh.userData.noOut=true;
      var ar=new T.Group();ar.position.set(s*.277,.6,0);ar.rotation.z=s*.07;torso.add(ar);
      if(shortSl||bare){limb(.072,.06,.26,skin,0,-.19,0,ar);if(shortSl){epaule(.088,.087,-.125,top,ar);no(m(new T.TorusGeometry(.082,.01,8,20),TT==='tshirt'?topD:top2,0,-.135,0,ar)).rotation.x=Math.PI/2}}
      else epaule(slR*1.05,slR*.9,-.33,slM,ar);
      if(bare)epaule(.078,.06,-.32,skin,ar);
      if(jm&&a.veste==='doudoune'){var dr2=m(new T.TorusGeometry(.094,.016,8,20),slM,0,-.16,0,ar);dr2.rotation.x=Math.PI/2}
      var el=new T.Group();el.position.y=-.33;ar.add(el);elbows.push(el);
      if(!(shortSl||bare))limb(slR*.9-.002,slR*.78,.22,slM,0,-.13,0,el,2);else limb(.06,.046,.22,skin,0,-.13,0,el);
      if(!(shortSl||bare)){var cuffM=jm?vestD:TP?TP.poignet?TP.poignet(X):topD:TT==='chemise'?white:topD;no(m(new T.CylinderGeometry(slR*.8+.005,slR*.8+.005,jk&&a.veste==='bomber'?.05:.035,16),cuffM,0,-.25,0,el))}
      if(jm&&a.veste==='doudoune'){var dr3=m(new T.TorusGeometry(.086,.015,8,20),slM,0,-.1,0,el);dr3.rotation.x=Math.PI/2}
      if(TP&&TP.bras)TP.bras(X,ar,el,s);
      var hn0=new T.Group();hn0.position.set(0,-.3,-.004);el.add(hn0);hands.push(hn0);m(new T.SphereGeometry(.066,18,14),skin,0,0,0,hn0).scale.set(.66,.95,1);
      /* v6 : quatre doigts un peu repliés + pouce, au lieu d'une boule */
      for(var fi=0;fi<4;fi++){var fz=-.033+fi*.022,fg=no(m(new T.CapsuleGeometry(.0148,.042-Math.abs(fi-1.5)*.007,4,10),skin,0,0,0,hn0));fg.position.set(s*.006,-.07+Math.abs(fi-1.5)*.005,fz*1.15);fg.rotation.set(0,0,s*.14)}
      var th3=no(m(new T.CapsuleGeometry(.014,.034,4,10),skin,0,0,0,hn0));th3.position.set(-s*.025,-.01,-.055);th3.rotation.set(-.6,0,s*.5);
      return ar});
    /* ===== dans le dos ===== */
    var bk2=a.back,bkM=M(a.accCol,.7);
    /* aile de plumes : trois rangées de plumes effilées sur un os qui bat doucement */
    function aile(s,mat,y,k){var wg=X.os(torso,s*.07,y,.2);wg.scale.setScalar(k||1);
      var ax=.27,ay=.24,os1=m(new T.CapsuleGeometry(.028,.33,6,12),mat,s*ax/2,ay/2,0,wg);os1.rotation.z=-s*Math.atan2(ax,ay);
      [[11,.5,.05,0],[9,.33,.046,-.02],[8,.19,.04,-.036]].forEach(function(r){for(var f=0;f<r[0];f++){var u=f/(r[0]-1),L=r[1]*(.55+.45*Math.sin(Math.PI*(.12+.62*u))),an=-1.62+u*1.95,cx=Math.cos(an),cy=Math.sin(an),fe=m(new T.SphereGeometry(1,12,10),mat,s*(ax*u+cx*L*.48),ay*u+cy*L*.48,r[3]-f*.0012,wg);
        fe.scale.set(r[2],L*.54,.013);fe.rotation.z=Math.atan2(cy,s*cx)-Math.PI/2}});
      wg.rotation.y=-s*.35;X.anims.push(function(t){wg.rotation.y=-s*(.35+Math.sin(t*2.1)*.16);wg.rotation.z=s*Math.sin(t*2.1)*.05})}
    /* cape : un vrai drapé qui ondule */
    X.cape=function(mat){var ge=new T.PlaneGeometry(1,1,22,16),p=ge.attributes.position,b0=[],i;for(i=0;i<p.count;i++)b0.push(p.getX(i)*2,.5-p.getY(i));
      function pose(t){for(i=0;i<p.count;i++){var u=b0[i*2],v=b0[i*2+1],w=.2+v*.17,pl=Math.sin(u*9+v*1.5)*.026*v,on=Math.sin(t*1.9-v*3.2+u*1.3)*.05*v*v;p.setXYZ(i,Math.sin(u*1.25)*w*1.12,.7-v*1.1+Math.abs(u)*.03,.13-.09*Math.pow(Math.abs(u),3)+Math.cos(u*1.25)*w*.52+pl+v*v*.13+on)}p.needsUpdate=true}
      pose(0);ge.computeVertexNormals();var c=mat.clone();c.side=2;var o=m(ge,c,0,0,0,torso);o.userData.seul=true;o.userData.noOut=true;X.anims.push(function(t){pose(t);ge.computeVertexNormals()});
      var br=m(new T.TorusGeometry(.135,.022,8,22,Math.PI),gold,0,.735,.01,torso);br.rotation.x=Math.PI/2;br.scale.y=.8;[-1,1].forEach(function(s){m(new T.SphereGeometry(.026,14,10),gold,s*.13,.728,-.03,torso)})};
    if(G0.back[bk2])G0.back[bk2](X,bkM);
    else if(bk2==='sac'){m(new T.BoxGeometry(.34,.4,.16),bkM,0,.42,.2,torso);m(new T.BoxGeometry(.28,.14,.06),M(shade(a.accCol,.75),.7),0,.32,.29,torso);[-1,1].forEach(function(s){var sp4=m(new T.BoxGeometry(.04,.42,.03),M(shade(a.accCol,.6),.7),s*.12,.45,-.02,torso);sp4.rotation.x=.1;sp4.scale.z=6})}
    else if(bk2==='cape')X.cape(bkM);
    else if(bk2==='ailes'){var wm=M(0xf8f6f0,.6);[-1,1].forEach(function(s){aile(s,wm,.5)})}
    else if(bk2==='ailesor'){var wg2=M(0xe8b923,.25,.75);[-1,1].forEach(function(s){aile(s,wg2,.52,1.12)})}
    else if(bk2==='bouclier'){var shg=new T.Group();shg.position.set(0,.42,.21);torso.add(shg);var sd2=m(new T.CylinderGeometry(.27,.27,.035,30),bkM,0,0,0,shg);sd2.rotation.x=Math.PI/2;var srm=m(new T.TorusGeometry(.27,.02,8,34),silver,0,0,0,shg);
      m(new T.SphereGeometry(.07,16,10),silver,0,0,.02,shg).scale.z=.6;[0,Math.PI/2].forEach(function(r){var sx=m(new T.BoxGeometry(.5,.04,.01),M(shade(a.accCol,.6),.6),0,0,.02,shg);sx.rotation.z=r})}
    else if(bk2==='guitare'){var gt=new T.Group();gt.position.set(0,.4,.22);gt.rotation.z=.6;torso.add(gt);var gb=m(new T.CylinderGeometry(.15,.15,.07,22),bkM,0,-.12,0,gt);gb.rotation.x=Math.PI/2;var gb2=m(new T.CylinderGeometry(.11,.11,.07,22),bkM,0,.05,0,gt);gb2.rotation.x=Math.PI/2;
      m(new T.BoxGeometry(.045,.42,.03),M(0x6a4a2a,.6),0,.32,0,gt);m(new T.BoxGeometry(.07,.1,.035),M(0x2a1a10,.6),0,.56,0,gt);no(m(new T.CylinderGeometry(.04,.04,.072,16),dark,0,-.05,0,gt)).rotation.x=Math.PI/2;
      var gs=m(new T.BoxGeometry(.035,.7,.02),M(0x2a241e,.7),0,.1,-.1,gt);gs.rotation.x=.0;gs.position.set(.0,.12,-.08)}
    else if(bk2==='skate'){var skg=new T.Group();skg.position.set(0,.4,.2);skg.rotation.x=.08;torso.add(skg);var dk=m(new T.BoxGeometry(.2,.7,.025),bkM,0,0,0,skg);[-1,1].forEach(function(e){m(new T.CylinderGeometry(.1,.1,.025,14,1,false,0,Math.PI),bkM,0,e*.35,0,skg).rotation.set(Math.PI/2,0,e>0?0:Math.PI);[-1,1].forEach(function(s){var wh=m(new T.CylinderGeometry(.03,.03,.03,12),M(0xf3e27a,.5),s*.07,e*.24,.04,skg);wh.rotation.z=Math.PI/2})})}
    else if(bk2==='jetpack'){[-1,1].forEach(function(s){m(new T.CylinderGeometry(.075,.075,.34,16),silver,s*.085,.42,.2,torso);m(new T.ConeGeometry(.075,.09,16),M(0xe2361b,.4),s*.085,.63,.2,torso);m(new T.CylinderGeometry(.05,.065,.07,14),M(0x2a241e,.5),s*.085,.22,.2,torso)});m(new T.BoxGeometry(.1,.2,.1),bkM,0,.45,.17,torso)}
    else if(bk2==='katana'){var kg=new T.Group();kg.position.set(0,.4,.19);kg.rotation.z=-.7;torso.add(kg);m(new T.CylinderGeometry(.025,.022,.72,10),bkM,0,0,0,kg);m(new T.CylinderGeometry(.022,.022,.22,10),M(0x2a241e,.8),0,.47,0,kg);m(new T.CylinderGeometry(.05,.05,.015,14),gold,0,.36,0,kg)}
    range(T,g,[root,torso,head,H,eyes].concat(legs,knees,arms,elbows,hands),lg);
    if(a.aura!=='aucune'&&G0.aura)G0.aura(X,a.aura);
    if(o.ami&&a.ami!=='aucun'&&G0.ami){var ag=new T.Group();g.add(ag);X.amiG=ag;G0.ami(X,a.ami,ag);range(T,ag,[]);g.userData.ami=ag}
    g.userData.anims=X.anims;if(lg)g.userData.leger=true;
    g.userData.parts={legs:legs,arms:arms,knees:knees,elbows:elbows,hands:hands,torso:torso,head:head,root:root,eyes:eyes,regards:regards};
    return g;
  }
  var blobTex=null;
  function blob(T){if(blobTex)return blobTex;var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),gr=x.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(20,18,16,.42)');gr.addColorStop(1,'rgba(20,18,16,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);blobTex=new T.CanvasTexture(c);return blobTex}
  /* reflets : une petite pièce lumineuse photographiée une fois par moteur de rendu */
  function reflets(T,R,scene){if(R._ppRef===undefined){R._ppRef=null;try{var sc=new T.Scene(),ge=new T.SphereGeometry(10,32,16),p=ge.attributes.position,c=[],i;for(i=0;i<p.count;i++){var y=p.getY(i)/10,k=y>0?.2+.22*y:.2+.1*y;c.push(k*1.02,k,k*.95)}ge.setAttribute('color',new T.Float32BufferAttribute(c,3));sc.add(new T.Mesh(ge,new T.MeshBasicMaterial({vertexColors:true,side:1})));
      [[5,5,-6,4,3,7],[-7,3,-3,2,5,3.5],[0,9,0,5,5,3],[6,2,6,2,5,4],[-5,1,7,3,3,2]].forEach(function(b){var o=new T.Mesh(new T.PlaneGeometry(b[3],b[4]),new T.MeshBasicMaterial({color:new T.Color(b[5],b[5]*.97,b[5]*.92),side:2}));o.position.set(b[0],b[1],b[2]);o.lookAt(0,0,0);sc.add(o)});
      var pm=new T.PMREMGenerator(R);R._ppRef=pm.fromScene(sc,.03).texture;pm.dispose()}catch(e){}}if(R._ppRef)scene.environment=R._ppRef;return !!R._ppRef}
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
    var br=Math.sin(s*2.2),ba=Math.sin(s*.9),R0=p.root;p.torso.position.y=1+br*.007;p.torso.scale.set(1+br*.006,1,1+br*.009);
    p.torso.rotation.z=ba*.018;p.torso.rotation.y=0;
    p.head.rotation.y=Math.sin(s*.55)*.28+(st.look||0);p.head.rotation.x=Math.sin(s*.8)*.05;p.head.rotation.z=-ba*.03+Math.sin(s*.37)*.03;
    /* clignement doux, parfois double ; petits sauts du regard */
    var bt=s%4.3,bl=1;[0,.26].forEach(function(o,k){if(k&&Math.floor(s/4.3)%3)return;var u=(bt-o)/.15;if(u>0&&u<1)bl=Math.min(bl,1-.88*Math.sin(u*Math.PI))});p.eyes.scale.y=bl;p.eyes.position.y=(1-bl)*.012;
    if(p.regards){var sg=Math.floor(s/1.7),rx=Math.sin(sg*12.9)*.5,ry=Math.sin(sg*7.3)*.3;p.regards.forEach(function(e){if(!e)return;e.rotation.y+=(rx*.26-e.rotation.y)*.3;e.rotation.x+=(ry*.2-e.rotation.x)*.3})}
    var wv=st.wave>0?Math.min(1,st.wave/.3,(st.waveT-st.wave)/.25):0;wv=wv*wv*(3-2*wv);
    p.arms[0].rotation.z=-.1-Math.sin(s*2.2)*.02-ba*.02;p.arms[0].rotation.x=.04+Math.sin(s*1.1)*.04;p.arms[0].rotation.y=0;
    var up=wv*2.45;p.arms[1].rotation.z=.1+Math.sin(s*2.2)*.02-ba*.02+up;p.arms[1].rotation.x=.04-Math.sin(s*1.1+.6)*.03-wv*.2;p.arms[1].rotation.y=0;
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
    var md=null,baseYaw=opt.yaw==null?Math.PI+.35:opt.yaw,yaw=baseYaw,drag=null,elan=0,cur=null,st={wave:0,waveT:1.6,jump:0,look:0,walk:false,em:null,emT:0,emD:0},last=0,lookT=0,raf=0,alive=true,w0=0,h0=0,r0=0,fin=9,lent=0,vus=0,nextWave=2.5;
    function setA(a){if(md){scene.remove(md);md.traverse(function(o){if(o.geometry)o.geometry.dispose()})}cur=fix(a||get());md=build(cur,{hd:true,ami:opt.ami!==false&&!opt.bust});scene.add(md);md.rotation.y=yaw}
    /* joue une animation ; sans nom, celle que porte le perso */
    function joue(id){id=id||(cur&&cur.danse)||'coucou';if(id==='coucou'||!DANSE[id]){st.em=null;st.wave=st.waveT}else{st.wave=0;st.em=id;st.emT=0;st.emD=DANSE[id].d}}
    setA(opt.perso);
    /* cadrage : en pied, ou zoom sur le visage (focus 'head') avec un glissement doux */
    var focus=opt.bust?'head':'body',cf=null;
    function fitFor(f){var x=f==='head'?{y:2.1,z:3.1,l:1.98}:f==='feet'?{y:.6,z:3.4,l:.55}:{y:1.3,z:6.3,l:1.32};if(cam.aspect<.6)x.z*=1.15;return x}
    function size(){var w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return false;var dp=window.devicePixelRatio||1,q=Math.min(fin,Math.max(2,Math.min(3,dp*1.5)));
      /* toujours plus fin que l'écran (au moins 2 points par pixel), sinon les contours bavent ; fin baisse seulement si l'appareil ne suit pas */
      if(w!==w0||h!==h0||q!==r0){w0=w;h0=h;r0=q;R.setPixelRatio(q);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!cf)cf=fitFor(focus)}return true}
    function frame(dt){var t=fitFor(focus),k=Math.min(1,dt*5);['y','z','l'].forEach(function(n){cf[n]+=(t[n]-cf[n])*k});cam.position.set(0,cf.y+.12,cf.z);cam.lookAt(0,cf.l,0)}
    function loop(t){if(!alive)return;if(!cv.isConnected){dispose();return}raf=requestAnimationFrame(loop);
      /* v2 fluidité : on ne dessine pas quand le perso est hors de l'écran (défilement de l'accueil, autre page) */
      if(!vis||document.hidden||document.documentElement.classList.contains('vt'))return;
      var ecart=t-last;if(ecart>0&&ecart<200){vus++;if(ecart>26)lent++;if(vus>=90){if(lent>45&&key.castShadow){key.castShadow=false}else if(lent>45&&r0>1){fin=Math.max(1,Math.min(window.devicePixelRatio||1,2),r0-.5);if(fin>=r0)fin=r0}vus=lent=0}}
      var dt=Math.min(.05,(t-last)/1000||0);st.look+=(lookT-st.look)*Math.min(1,dt*7);last=t;if(!size())return;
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
      var sc=new T.Scene();lights(T,sc,R,true);var cm=new T.PerspectiveCamera(24,1,.1,20);cm.position.set(.25,2.12,1.72);cm.lookAt(0,1.93,0);pr={R:R,sc:sc,cm:cm,c:c}}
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
  var VIDE='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',faire={},num=0,file=[],tour=0;
  function dessine(){tour=0;var t0=performance.now();
    while(file.length&&performance.now()-t0<7){var im=file.shift();if(im.c){try{var pl=portrait3d(im.a,im.s);if(pl)im.c.getContext('2d').drawImage(pl,0,0,im.c.width,im.c.height)}catch(e){}continue}var j=faire[im.dataset.pp];if(!j)continue;if(!cache[j.k]){try{cache[j.k]=portrait(j.a,j.s).toDataURL()}catch(e){continue}}im.src=cache[j.k];im.classList.add('pp-la')}
    if(file.length)prevoir()}
  function prevoir(){if(tour)return;tour=1;if(window.requestIdleCallback)requestIdleCallback(dessine,{timeout:250});else setTimeout(dessine,30)}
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
  var CAD={hat:[.4,2.24,2.95,2.14],head:[.45,2.12,2.15,2.0],back:[0,1.5,4.3,1.3],body:[0,1.45,2.9,1.36],feet:[.9,.55,1.7,.16],full:[0,1.4,6.1,1.17],ami:[0,.6,2.5,.3],face:[.2,2.08,1.6,1.98]};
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
  return {premium:PREMIUM,owns:owns,isPremium:isPrem,buyCloth:buyCloth,buyLot:buyLot,prix:prix,prixLot:prixLot,offres:offres,collection:collection,cadeau:cadeau,tenues:G0.tenues||[],liste:liste,vignette:vignette,photo:photo,garde:function(){return gardeData().o.slice()},get:get,set:set,fix:fix,random:random,build:build,portrait:portrait,portraitLent:portraitLent,img:portraitImg,stage:stage,editor:editor,animate:animate,DEF:DEF,OPT:OPT,names:nm};
})();

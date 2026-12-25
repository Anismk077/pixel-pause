/* Pixel Pause — ton perso : un personnage 3D à personnaliser en détail
   (forme de tête, yeux, sourcils, expression, cheveux, haut, veste, bas, chaussures, lunettes, bijoux, accessoires),
   gardé dans ton compte (sauvegarde immédiate), affiché dans les salons, sur l'accueil, sur ton compte et dans les jeux 3D.
   v4 : modèle refait (plus de détails, mains avec pouce, nez, paupières), beaucoup plus d'options, couleur libre partout. */
/* v8 : vêtements refaits (torse mieux formé, chaque haut/veste est une couche ajustée, détails cousus sur le tissu au lieu de boîtes : poches, boutons, fermetures, revers ; semelles découpées, lacets dessinés) et dreads refaits.
   v7 : cheveux refaits : une coque lisse par coiffure qui suit le crâne, ligne des cheveux nette (frange en pointes, raie, nuque), reflet, cheveux longs qui tombent vraiment ; mèches et queues = tubes effilés.
   v6 : finitions plus propres : bras et jambes fuselés (plus de tubes), vraies mains avec doigts, dessus des cheveux qui épouse le crâne, mèches douces, trait de cils, contours seulement sur les grandes formes (moins de traits parasites, un peu plus léger à afficher). */
PP.perso=(function(){
  'use strict';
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
    hair:['rase','degrade','court','meche','boucle','long','queue','tresses','afro','crete','chignon','mulet','undercut','pics','dreads','carre','frange','couettes','chauve'],
    beard:['aucune','moustache','courte','bouc','longue','collier'],
    mouth:['sourire','grand','dents','neutre','moue','o','langue'],
    motif:['uni','raye','logo','eclair','flamme','coeur','damier','etoile','camo','numero','smiley','carreaux','bande'],
    botType:['jean','jogging','short','cargo','large','bermuda','jupe'],
    back:['aucun','sac','cape','ailes','guitare','skate','jetpack','katana'],
    hairCol:['#17120e','#2b1b12','#3a2416','#6e4322','#8a4a22','#b8834a','#e6cf96','#f3e8c8','#a8a29a','#e2361b','#f08a1c','#3a6ad8','#4aa3b8','#3f7a3a','#7c46c8','#e86aa8'],
    top:['tshirt','longues','sweat','veste','debardeur','polo','chemise','colroule','maillot'],
    topCol:CLOTH,topCol2:CLOTH,
    veste:['aucune','bomber','doudoune','jean','cuir','blazer','coupevent'],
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
  Object.keys(PREMIUM).forEach(function(id){var kv=id.split(':');PREMIUM[id].k=kv[0];PREMIUM[id].v=kv[1];PREMIUM[id].id=id;if(OPT[kv[0]].indexOf(kv[1])<0)OPT[kv[0]].push(kv[1])});
  function gardeData(){var o=null;try{o=JSON.parse(PP.text('garde-robe'))}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];o.o=o.o.filter(function(id){return PREMIUM[id]});return o}
  function isPrem(k,v){return !!PREMIUM[k+':'+v]}
  function owns(k,v){return !isPrem(k,v)||gardeData().o.indexOf(k+':'+v)>=0}
  function zgCoins(){return Math.max(0,Math.round(+(PP.zg?PP.zg.coins():PP.store('zg'))||0))}
  /* achat d'un vêtement : retire les zgegcoins, l'ajoute à la garde-robe ; wear=true le met tout de suite sur le perso */
  function buyCloth(id,wear){var it=PREMIUM[id];if(!it)return false;var o=gardeData();if(o.o.indexOf(id)>=0)return true;var c=zgCoins();
    if(c<it.p){PP.toast('Pas assez de zgegcoins ('+c.toLocaleString('fr-FR')+' / '+it.p.toLocaleString('fr-FR')+')','warn');return false}
    PP.store('zg',c-it.p);try{PP.zg&&PP.zg.refresh()}catch(e){}o.o.push(id);PP.text('garde-robe',JSON.stringify({o:o.o}));
    if(wear){var a=get();a[it.k]=it.v;set(a)}else if(PP.cloud&&PP.cloud.saveSoon)PP.cloud.saveSoon();
    PP.toast(it.n+' acheté'+(wear?' et porté':'')+' (−'+it.p.toLocaleString('fr-FR')+' zgegcoins)','ok');try{PP.sfx&&PP.sfx.play('win')}catch(e){}
    try{document.dispatchEvent(new CustomEvent('pp-shop'))}catch(e){}return true}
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
  /* un même mot peut avoir deux sens selon la rangée */
  var NK={'headShape:coeur':'Cœur','brows:fins':'Fins','hair:carre':'Carré plongeant','veste:jean':'Veste en jean','acc:lunettes':'Lunettes (ancien)'};
  function nm(k,v){return NK[k+':'+v]||NAMES[v]||v}
  var DEF={skin:'#d9a07a',headShape:'rond',nose:'petit',marks:'aucune',eyeShape:'rond',eyes:'#3a2616',brows:'normaux',expr:'calme',
    hair:'court',hairCol:'#17120e',beard:'aucune',mouth:'sourire',
    top:'sweat',topCol:'#e2361b',topCol2:'#f1ece2',motif:'uni',veste:'aucune',vesteCol:'#2f4f86',
    botType:'jean',botCol:'#2a3a5a',shoe:'baskets',shoeCol:'#f1ece2',shoeCol2:'#f4f1ea',
    acc:'aucun',accCol:'#17120e',lunettes:'aucune',glassCol:'#17120e',cou:'aucun',back:'aucun'};
  /* motif imprimé sur le haut (texture dessinée) ; c2 = couleur secondaire du haut */
  var texCache={};
  function topTex(T,col,motif,c2,det){var k=col+motif+(c2||'')+(det?JSON.stringify(det):'');if(texCache[k])return texCache[k];var c=document.createElement('canvas');c.width=512;c.height=256;var g=c.getContext('2d');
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
    else if(motif==='bande'){g.fillStyle=sec;g.fillRect(0,cy-14,512,30);g.fillStyle=ink;g.globalAlpha=.25;g.fillRect(0,cy+16,512,4);g.globalAlpha=1}
    if(det)paintDet(T,g,det,col,c2,ink);
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texCache[k]=t;return t}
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
    if(d.pocket==='kangou'){var t0=Y(.3),b0=Y(.1);g.fillStyle=dk;g.beginPath();g.moveTo(cx-78,b0);g.lineTo(cx-60,t0);g.lineTo(cx+60,t0);g.lineTo(cx+78,b0);g.closePath();g.fill();g.fillStyle=col;g.beginPath();g.moveTo(cx-72,b0-3);g.lineTo(cx-56,t0+4);g.lineTo(cx+56,t0+4);g.lineTo(cx+72,b0-3);g.closePath();g.fill();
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
  function hairTex(T,col){var k='h'+col;if(texCache[k])return texCache[k];var c=document.createElement('canvas');c.width=256;c.height=256;var g=c.getContext('2d'),b=new T.Color(col);g.fillStyle=col;g.fillRect(0,0,256,256);
    for(var i=0;i<260;i++){var x=Math.random()*256,lt=Math.random()<.5,a=.04+Math.random()*.08;g.strokeStyle=lt?'rgba(255,255,255,'+a+')':'rgba(0,0,0,'+(a*1.4)+')';g.lineWidth=1+Math.random()*2;g.beginPath();g.moveTo(x,0);var w=(Math.random()-.5)*14;g.bezierCurveTo(x+w,80,x-w,170,x+w*.5,256);g.stroke()}
    var gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.3,'rgba(255,255,255,.16)');gr.addColorStop(.42,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;texCache[k]=t;return t}
  /* tissus : maille (pulls, t-shirts), jean (sergé en diagonale) */
  function fabTex(T,col,kind){var k='f'+kind+col;if(texCache[k])return texCache[k];var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d'),b=new T.Color(col),lum=b.r*.3+b.g*.55+b.b*.15;g.fillStyle=col;g.fillRect(0,0,128,128);
    if(kind==='jean'){for(var i=-128;i<256;i+=4){g.strokeStyle='rgba(255,255,255,'+(.05+Math.random()*.05)+')';g.lineWidth=1.2;g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke()}for(var j=0;j<300;j++){g.fillStyle='rgba(255,255,255,'+(Math.random()*.06)+')';g.fillRect(Math.random()*128,Math.random()*128,2,1)}}
    else{for(var y=0;y<128;y+=3){g.fillStyle='rgba('+(lum>.5?'0,0,0':'255,255,255')+','+(.04+Math.random()*.03)+')';g.fillRect(0,y,128,1)}for(var j2=0;j2<400;j2++){g.fillStyle='rgba('+(lum>.5?'0,0,0':'255,255,255')+','+(Math.random()*.05)+')';g.fillRect(Math.random()*128,Math.random()*128,1,1)}}
    var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);texCache[k]=t;return t}
  /* contour noir façon dessin animé : une copie un peu plus grosse, vue de dos */
  var OUT=null;
  function outline(T,root){if(!OUT)OUT=new T.MeshBasicMaterial({color:0x17120e,side:T.BackSide});var list=[];
    root.traverse(function(o){if(o.isMesh&&!o.userData.noOut&&!(o.material&&(o.material.transparent||o.material.side===T.DoubleSide)))list.push(o)});
    list.forEach(function(o){var gm=o.geometry;if(!gm.boundingSphere)gm.computeBoundingSphere();var r=gm.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z);if(r<.06)return;
      var c=new T.Mesh(gm,OUT);c.scale.setScalar(1+.01/Math.max(.05,gm.boundingSphere.radius));c.position.copy(gm.boundingSphere.center).multiplyScalar(-(c.scale.x-1));c.userData.noOut=true;c.raycast=function(){};o.add(c)})}
  function fix(a){a=Object.assign({},a||{});
    /* anciens persos : les lunettes étaient un accessoire de tête */
    if(a.acc==='lunettes'&&!a.lunettes){a.lunettes='rondes';a.glassCol=a.accCol||DEF.glassCol;a.acc='aucun'}
    a=Object.assign({},DEF,a);Object.keys(OPT).forEach(function(k){if(OPT[k].indexOf(a[k])<0&&!/^#[0-9a-f]{6}$/i.test(a[k]))a[k]=DEF[k]});return a}
  function get(){try{var s=JSON.parse(localStorage.getItem(PP.key('perso')));if(s)return fix(s)}catch(e){}return fix()}
  function set(a){a=fix(a);try{localStorage.setItem(PP.key('perso'),JSON.stringify(a))}catch(e){}if(PP.net&&PP.net.setAvatar)PP.net.setAvatar(a);try{document.dispatchEvent(new CustomEvent('pp-perso',{detail:a}))}catch(e){}if(PP.cloud&&PP.cloud.saveSoon)PP.cloud.saveSoon()}
  /* un perso au hasard mais qui tient debout (pas d'accessoire partout) */
  function random(R){R=R||Math.random;function p(k){var l=OPT[k].filter(function(v){return owns(k,v)});return l[Math.floor(R()*l.length)]}var a={};Object.keys(OPT).forEach(function(k){a[k]=p(k)});
    if(R()<.55)a.acc='aucun';if(a.acc==='lunettes')a.acc='aucun';if(R()<.7)a.lunettes='aucune';if(R()<.6)a.cou='aucun';if(R()<.55)a.veste='aucune';if(R()<.6)a.marks='aucune';if(R()<.75)a.back='aucun';
    if(R()<.5)a.beard='aucune';if(R()<.4)a.motif='uni';if(R()<.5)a.expr='calme';if(R()<.4)a.brows='normaux';if(a.hair==='chauve'&&R()<.6)a.hair='court';
    /* cheveux plutôt naturels la plupart du temps */
    if(R()<.7)a.hairCol=OPT.hairCol[Math.floor(R()*8)];return fix(a)}

  /* ---------- Modèle 3D ---------- */
  function build(a){
    a=fix(a);var T=window.THREE;if(!T)return null;
    var g=new T.Group(),root=new T.Group();g.add(root);
    function M(c,r,m){return new T.MeshStandardMaterial({color:c,roughness:r==null?.75:r,metalness:m||0})}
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
    function limbGeo(r1,r2,len){var k=r1.toFixed(3)+r2.toFixed(3)+len.toFixed(3);if(limbC[k])return limbC[k];var pts=[],i,an;
      for(i=0;i<=4;i++){an=-Math.PI/2+i/4*Math.PI/2;pts.push(new T.Vector2(Math.cos(an)*r2+1e-4,-len/2+Math.sin(an)*r2))}
      for(i=1;i<=5;i++){var uu=i/6;pts.push(new T.Vector2(r2+(r1-r2)*uu,-len/2+len*uu))}
      for(i=0;i<=4;i++){an=i/4*Math.PI/2;pts.push(new T.Vector2(Math.cos(an)*r1+1e-4,len/2+Math.sin(an)*r1))}
      return limbC[k]=new T.LatheGeometry(pts,18)}
    function limb(r1,r2,len,mat,x,y,z,par){return m(limbGeo(r1,r2,len),mat,x,y,z,par)}

    /* ===== v8 : silhouette du torse (rayon en x selon la hauteur ; profondeur = 74 %) ; chaque vêtement est une couche ajustée sur cette forme ===== */
    var BP=[[-.02,.198],[.06,.204],[.16,.2],[.26,.206],[.36,.222],[.46,.238],[.54,.245],[.6,.244],[.645,.232],[.685,.206],[.72,.172],[.748,.132],[.77,.09]];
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

    /* ===== jambes ===== */
    var bt=a.botType,stripeC=a.topCol2===a.botCol?'#f1ece2':a.topCol2,sock=M(0xf1ece2,.8),
      legM=new T.MeshStandardMaterial({map:legTex(T,a.botCol,bt,stripeC),roughness:.85});
    var thighR=bt==='large'?.118:bt==='jupe'?.08:.105,shinR=bt==='large'?.112:.092;
    var knees=[],legs=[-.115,.115].map(function(x,i){var l=new T.Group();l.position.set(x,.93,0);root.add(l);
      limb(thighR,thighR*.84,.34,bt==='jupe'?skin:legM,0,-.22,0,l);
      var k=new T.Group();k.position.y=-.42;l.add(k);knees.push(k);
      if(bt==='short'){no(m(new T.CylinderGeometry(thighR*.84+.006,thighR*.84+.01,.035,20),botD,0,.01,0,k));limb(.078,.058,.32,skin,0,-.17,0,k);m(new T.CylinderGeometry(.064,.068,.07,14),sock,0,-.35,0,k)}
      else if(bt==='bermuda'){limb(.094,.088,.06,legM,0,-.02,0,k);no(m(new T.CylinderGeometry(.094,.098,.03,20),botD,0,-.075,0,k));limb(.074,.058,.2,skin,0,-.23,0,k);m(new T.CylinderGeometry(.064,.068,.07,14),sock,0,-.35,0,k)}
      else if(bt==='jupe'){limb(.078,.058,.32,skin,0,-.17,0,k);m(new T.CylinderGeometry(.064,.068,.1,14),sock,0,-.34,0,k)}
      else{var r2=bt==='large'?shinR:bt==='jogging'?shinR*.74:shinR*.84;limb(shinR,r2,.32,legM,0,-.17,0,k);
        var tall=a.shoe==='montantes'||a.shoe==='bottes';if(tall){}else if(bt==='jogging')no(m(new T.CylinderGeometry(r2+.004,r2+.002,.05,18),botD,0,-.34,0,k));
        else if(bt==='jean'||bt==='cargo')no(m(new T.CylinderGeometry(r2+.008,r2+.009,.032,18),botD,0,-.33,0,k));
        else if(bt==='large'){var hm=no(m(new T.CylinderGeometry(r2+.004,r2+.02,.04,18,1,true),botD,0,-.345,0,k));hm.material=botD.clone();hm.material.side=2}}
      shoes(k);
      return l});
    /* ===== chaussures : semelle découpée (forme du pied, bords arrondis) + dessus avec lacets dessinés ===== */
    var soleShape=null;function soleGeo(th){var s=new T.Shape();s.moveTo(0,.12);s.bezierCurveTo(.075,.12,.082,.05,.08,-.04);s.bezierCurveTo(.078,-.13,.06,-.2,0,-.205);s.bezierCurveTo(-.06,-.2,-.078,-.13,-.08,-.04);s.bezierCurveTo(-.082,.05,-.075,.12,0,.12);
      var g2=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,curveSegments:14});g2.rotateX(Math.PI/2);return g2}
    function shoes(k){var sh=a.shoe,run=sh==='running',low=sh==='mocassins';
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
    var torso=new T.Group();torso.position.y=1;root.add(torso);
    no(lathe([[0,-.055],[.1,-.068],[.17,-.055],[.2,-.02],[.205,.1]],bot,torso,0,ZS));
    if(bt==='jupe'){var sk2=new T.LatheGeometry([[.3,-.45],[.296,-.4],[.27,-.25],[.235,-.05],[.212,.08]].map(function(p){return new T.Vector2(p[0],p[1])}),64),sp=sk2.attributes.position,vv=new T.Vector3();
      /* plis : le bord ondule un peu plus vers le bas */
      for(var pi2=0;pi2<sp.count;pi2++){vv.fromBufferAttribute(sp,pi2);var an=Math.atan2(vv.x,vv.z),dep=Math.max(0,(.08-vv.y)/.53);var f=1+.045*dep*Math.sin(an*14);sp.setXYZ(pi2,vv.x*f,vv.y,vv.z*f)}sk2.computeVertexNormals();
      var skm=m(sk2,new T.MeshStandardMaterial({map:fabTex(T,a.botCol,'knit'),roughness:.85,side:2}),0,0,0,torso);skm.scale.z=.8}
    var TT=a.top,c2c=a.topCol2,tex=function(col,motif,det){return new T.MeshStandardMaterial({map:topTex(T,col,motif,c2c,det),roughness:.86})};
    var DET={tshirt:{side:1,hem:'stitch'},longues:{side:1,hem:'rib'},sweat:{hem:'rib',pocket:'kangou'},debardeur:{hem:'stitch'},polo:{placket:.56,btn:2,hem:'stitch',side:1},
      chemise:{placket:.06,btn:6,chest:1,hem:'stitch',side:1},colroule:{ribbed:1,hem:'rib'},maillot:{jersey:c2c,hem:'stitch'},veste:{}}[TT]||{};
    DET.y0=.03;DET.y1=TT==='debardeur'?.66:.765;
    var printed=tex(a.topCol,a.motif,DET);
    var jk=a.veste!=='aucune',jOpen=a.veste==='cuir'||a.veste==='blazer'||a.veste==='jean',cover=jk&&!jOpen;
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
    if(jk){var vc=a.vesteCol,vk=a.veste,off=vk==='doudoune'?.045:.03,y0=.0,y1=.77,q=[.15,.29,.43,.57],gp2=jOpen?.42:0,
        vdet={y0:y0,y1:y1,kind:vk,side:!jOpen,zip:!jOpen,hem:vk==='bomber'?'rib':'',band:vk==='coupevent'?a.topCol2:'',q:vk==='doudoune'?q:null,flaps:vk==='jean'?34:0,lapel:vk==='blazer'||vk==='cuir',zipA:vk==='cuir'?60:0,blazer:vk==='blazer'?26:0};
      var vm2=new T.MeshStandardMaterial({map:topTex(T,vc,'uni',null,vdet),roughness:vk==='cuir'?.35:vk==='doudoune'?.45:.8,metalness:vk==='cuir'?.1:0});
      if(vk==='doudoune'){gar(off,y0,y1,vm2,0,0,{a:.016,n:5})}
      else if(jOpen){gar(off,y0,y1,vm2,Math.PI+gp2,Math.PI*2-gp2*2);[-1,1].forEach(function(s){edge(Math.PI+s*gp2,y0+.01,.72,off,vestD)})}
      else gar(off,y0,y1,vm2);
      ring(.012,off+.004,vk==='bomber'?.022:.014,vestD);
      /* cols et revers */
      if(jOpen)collar(.815,.09,.735,.175,.5,M(shade(vc,vk==='cuir'?.85:.8),vk==='cuir'?.35:.75));
      if(vk==='bomber'){var cb=m(new T.CylinderGeometry(.1,.112,.06,24,1,true),vestD,0,.77,0,torso);cb.scale.z=.85;cb.material=vestD.clone();cb.material.side=2;
        no(m(new T.BoxGeometry(.05,.06,.01),M(a.topCol2,.6),.27,.48,-.07,torso)).rotation.y=-1.1}
      if(vk==='doudoune'){var dc=m(new T.CylinderGeometry(.1,.125,.1,24,1,true),vm2,0,.79,0,torso);dc.scale.z=.85;dc.material=vm2.clone();dc.material.side=2}
      if(vk==='coupevent'){var hd3=m(new T.TorusGeometry(.15,.048,10,24),M(vc,.6),0,.76,.07,torso);hd3.rotation.x=Math.PI/2.3;hd3.scale.set(1,1,.8)}
      if(!jOpen)no(m(new T.BoxGeometry(.016,.032,.008),silver,0,.7,zAt(0,.7,off)-.006,torso))}
    m(new T.CylinderGeometry(.068,.075,.12,14),skin,0,.79,0,torso);

    /* ===== tête : un groupe « head » (animé par les jeux) et dedans la forme du visage ===== */
    var head=new T.Group();head.position.set(0,1.0,0);torso.add(head);
    var H=new T.Group();head.add(H);
    var HS={rond:[1,1,1],ovale:[.94,1.07,.98],carre:[1.04,.98,1],long:[.9,1.13,.96],coeur:[1.06,1.01,.97],large:[1.09,.96,1.03]}[a.headShape]||[1,1,1];H.scale.set(HS[0],HS[1],HS[2]);
    var sk=m(new T.SphereGeometry(.205,32,24),skin,0,0,0,H);sk.scale.set(.96,1.04,1);
    if(a.headShape==='carre'){var jw=no(m(new T.SphereGeometry(.18,24,14),skin,0,-.075,-.012,H));jw.scale.set(1.06,.62,1)}
        if(['long','carre','frange','dreads'].indexOf(a.hair)<0)[-1,1].forEach(function(s){var e=m(new T.SphereGeometry(.045,14,10),skin,s*.195,-.005,.01,H);e.scale.set(.45,.9,.7);no(m(new T.SphereGeometry(.022,8,6),skinD,s*.205,-.005,.006,H)).scale.set(.35,.7,.5)});
    /* yeux : blanc, iris, pupille, reflet, paupière ; forme et expression */
    var es=a.eyeShape,ex=a.expr,ES={rond:[1,1.15],amande:[1.12,.82],grands:[1.25,1.35],fins:[1.05,.6],tombants:[1.05,1],manga:[1.3,1.55]}[es]||[1,1.15],
      lid={fatigue:.6,colere:.32,determine:.28,joyeux:.18,malin:.1}[ex]||0,lidSq=es==='fins'?.42:es==='amande'?.15:0;
    var eyes=new T.Group();H.add(eyes);
    [-1,1].forEach(function(s){var eg=new T.Group();eg.position.set(s*.072,.015,-.175);eyes.add(eg);
      var w=m(new T.SphereGeometry(.036,18,14),white,0,0,0,eg);w.scale.set(ES[0],ES[1],.55);
      var ir=m(new T.SphereGeometry(.022,16,12),iris,0,-.002,-.018,eg);ir.scale.set(ES[0]*.98,ES[1]*.92,.5);
      if(ex==='surpris')ir.scale.multiplyScalar(.8);
      m(new T.SphereGeometry(.011,10,8),dark,0,-.002,-.025,eg).scale.set(ES[0],ES[1]*.95,1);
      no(m(new T.TorusGeometry(.036,.0055,6,16,Math.PI*.78),dark,0,.002,-.008,eg)).rotation.z=Math.PI*.11;eg.children[eg.children.length-1].scale.set(ES[0]*1.02,ES[1]*1.02,1);
      var hl=new T.MeshBasicMaterial({color:0xffffff});m(new T.SphereGeometry(.006,8,6),hl,.008,.009,-.03,eg);
      if(es==='manga'){m(new T.SphereGeometry(.0035,6,5),hl,-.007,-.01,-.03,eg);for(var q=0;q<3;q++){var ls=no(m(new T.BoxGeometry(.004,.016,.004),dark,s*(.022+q*.008),.036+q*.004-q*q*.004,-.01,eg));ls.rotation.z=-s*(.5+q*.3)}}
      /* paupière : demi-sphère de peau qui descend selon l'expression */
      var cl2=Math.min(.85,lid+lidSq+(ex==='malin'&&s>0?.3:0));
      if(cl2>0){var ld=no(m(new T.SphereGeometry(.039,16,10,0,Math.PI*2,0,Math.PI*(.12+cl2*.5)),skin,0,0,0,eg));ld.scale.set(ES[0]*1.1,ES[1]*1.08,.98)}
      if(es==='tombants'){var tl=no(m(new T.BoxGeometry(.03,.008,.01),skinD,s*.024,.028,-.012,eg));tl.rotation.z=-s*.5}
      /* sourcil */
      var bw=a.brows;if(bw!=='aucun'){var th={epais:.017,fins:.006,normaux:.01,arques:.009,droits:.011}[bw]||.01;
        var br=m(new T.CapsuleGeometry(th,.05,4,8),hair,s*.074,.07+(ex==='surpris'?.022:ex==='joyeux'?.008:0)+(ES[1]-1.15)*.03,-.185,H);
        var rz={colere:.38,determine:.22,triste:-.35,surpris:-.08,malin:s>0?-.25:.2,fatigue:-.12}[ex]||0;br.rotation.z=Math.PI/2+s*.12+s*rz+(bw==='arques'?s*-.25:0)+(bw==='droits'?-s*.12:0);
        if(bw==='arques'){br.position.y+=.006}if(bw==='epais')br.scale.set(1,1.1,1.2)}});
    /* nez */
    var ns=a.nose;
    if(ns==='pointu'){var nc=m(new T.ConeGeometry(.022,.06,10),skin,0,-.028,-.215,H);nc.rotation.x=-Math.PI/2.4}
    else if(ns==='large'){m(new T.SphereGeometry(.03,12,10),skin,0,-.035,-.2,H).scale.set(1.35,.95,1);[-1,1].forEach(function(s){no(m(new T.SphereGeometry(.009,6,5),skinD,s*.016,-.048,-.215,H))})}
    else if(ns==='rond'){m(new T.SphereGeometry(.032,14,10),skin,0,-.035,-.205,H)}
    else if(ns==='retrousse'){var nr=m(new T.SphereGeometry(.024,12,10),skin,0,-.025,-.205,H);nr.scale.set(1,1,1.1);no(m(new T.SphereGeometry(.007,6,5),skinD,-.008,-.04,-.214,H));no(m(new T.SphereGeometry(.007,6,5),skinD,.008,-.04,-.214,H))}
    else m(new T.SphereGeometry(.024,12,10),skin,0,-.03,-.2,H).scale.set(1,1.1,1);
    /* joues roses (plus fortes avec « joues ») */
    var blush=new T.MeshBasicMaterial({color:0xe86a6a,transparent:true,opacity:a.marks==='joues'?.55:.28,depthWrite:false});[-1,1].forEach(function(s){var b=m(new T.CircleGeometry(a.marks==='joues'?.034:.028,16),blush,s*.118,-.045,-.178,H);b.rotation.y=Math.PI+s*.5});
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
    else{var mo=m(new T.TorusGeometry(.034,.008,6,14,Math.PI),lip,0,0,0,mouthG);mo.rotation.z=Math.PI;if(ex==='triste'){mo.rotation.z=0;mo.position.y=-.022}
      if(mt==='langue'){var tg=m(new T.SphereGeometry(.018,10,8),M(0xe2617a,.5),.008,-.03,-.005,mouthG);tg.scale.set(1,1.3,.6)}}
    /* barbe */
    var bd=a.beard,beardM=M(a.hairCol,.9);
    if(bd==='moustache'||bd==='collier'){[-1,1].forEach(function(s){var mu=m(new T.CapsuleGeometry(.012,.04,4,8),beardM,s*.026,-.055,-.198,H);mu.rotation.z=Math.PI/2+s*.35})}
    if(bd==='courte'||bd==='longue'){var st=M(new T.Color(a.hairCol).lerp(new T.Color(a.skin),bd==='courte'?.35:0),.95),ch=m(new T.SphereGeometry(.213,24,14,Math.PI*.15,Math.PI*1.7,Math.PI*.6,Math.PI*.26),st,0,0,.004,H);ch.scale.set(.97,1.05,1.02);ch.rotation.x=-.32;ch.rotation.y=Math.PI;ch.material.side=2;
      if(bd==='longue'){var lb=m(new T.CapsuleGeometry(.07,.12,6,12),beardM,0,-.2,-.12,H);lb.scale.set(1.25,1,.7);lb.rotation.x=-.35}}
    else if(bd==='bouc'||bd==='collier'){var bc=m(new T.SphereGeometry(.03,12,10),beardM,0,-.15,-.17,H);bc.scale.set(1,1.3,.8);
      if(bd==='collier'){var cl3=m(new T.SphereGeometry(.213,24,8,Math.PI*.15,Math.PI*1.7,Math.PI*.7,Math.PI*.12),beardM,0,0,.004,H);cl3.scale.set(.97,1.05,1.02);cl3.rotation.x=-.32;cl3.rotation.y=Math.PI;cl3.material.side=2}}
    /* ===== cheveux v7 : une coque lisse qui suit le crâne, avec une vraie ligne d'implantation
       (frange en pointes nettes, raie, nuque), dégradé de couleur et reflet ; mèches = tubes effilés courbés ===== */
    var hz=a.hair,hat=['casquette','bonnet','chapeau','bob','beret','hautdeforme','viking','sombrero'].indexOf(a.acc)>=0;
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
    if(hz==='chauve'){var shine=no(m(new T.SphereGeometry(.03,10,8),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.25,depthWrite:false}),-.05,.17,-.09,H));shine.scale.set(1.4,.6,1)}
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
    if(ac==='casquette'){var cq=m(new T.SphereGeometry(.225,26,14,0,Math.PI*2,0,Math.PI/2.15),acc,0,.035,.01,H);cq.scale.set(1,.95,1.04);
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
    if(gl!=='aucune'){var lensM=gl==='soleil'||gl==='aviateur'?M(0x1a1c22,.15,.4):new T.MeshStandardMaterial({color:0x9fc4e8,transparent:true,opacity:.28,roughness:.1});
      if(gl==='ski'){var sk2=m(new T.CylinderGeometry(.215,.215,.085,28,1,true,Math.PI*.55,Math.PI*.9),new T.MeshStandardMaterial({color:0xf08a1c,roughness:.1,metalness:.5,transparent:true,opacity:.72}),0,.03,-.005,H);sk2.material.side=2;var str2=m(new T.CylinderGeometry(.212,.212,.04,28,1,true),glass,0,.03,.005,H);str2.material.side=2}
      else{[-1,1].forEach(function(s){var x=s*.072,y=.015,z=-.218;
          if(gl==='carrees'){[[0,.034,.09,.012],[0,-.034,.09,.012],[.045,0,.012,.08],[-.045,0,.012,.08]].forEach(function(b){no(m(new T.BoxGeometry(b[2],b[3],.012),glass,x+b[0],y+b[1],z,H))});var ln=no(m(new T.PlaneGeometry(.085,.064),lensM,x,y,z+.002,H));ln.rotation.y=Math.PI}
          else{var rr2=gl==='aviateur'?.044:.04,fr=m(new T.TorusGeometry(rr2,.008,8,22),gl==='aviateur'?gold:glass,x,y,z,H);if(gl==='aviateur')fr.scale.set(1,1.05,1);var ln2=no(m(new T.CircleGeometry(rr2-.002,22),lensM,x,y,z+.001,H));ln2.rotation.y=Math.PI;if(gl==='aviateur'){ln2.scale.set(1,1.05,1);ln2.position.y-=.004}}
          no(m(new T.BoxGeometry(.012,.012,.2),gl==='aviateur'?gold:glass,s*.115,.02,-.115,H))});
        no(m(new T.BoxGeometry(.05,.01,.01),gl==='aviateur'?gold:glass,0,gl==='aviateur'?.035:.022,-.218,H))}}
    /* cou : bijoux, écharpe, cravate */
    var cu=a.cou;
    if(cu==='chaine'){var chn2=m(new T.TorusGeometry(.105,.009,6,26),gold,0,.73,-.02,torso);chn2.rotation.x=Math.PI/2.4;m(new T.CylinderGeometry(.022,.022,.008,12),gold,0,.62,-.19,torso).rotation.x=Math.PI/2}
    else if(cu==='perles'){for(var pp=0;pp<16;pp++){var an2=pp/16*Math.PI*2;m(new T.SphereGeometry(.014,8,6),M(0xf6f1e6,.2,.1),Math.sin(an2)*.1,.735-(Math.cos(an2)<0?-Math.cos(an2)*.04:0),Math.cos(an2)*.08-.01,torso)}}
    else if(cu==='echarpe'){var ec=m(new T.TorusGeometry(.1,.045,10,22),acc,0,.78,0,torso);ec.rotation.x=Math.PI/2;var ee=m(new T.BoxGeometry(.08,.3,.03),acc,.06,.6,-.2,torso);ee.rotation.z=.08;no(m(new T.BoxGeometry(.08,.02,.032),M(shade(a.accCol,.7),.8),.065,.47,-.2,torso))}
    else if(cu==='noeud'){[-1,1].forEach(function(s){var nb2=m(new T.ConeGeometry(.03,.05,4),acc,s*.025,.72,-.16,torso);nb2.rotation.z=s*Math.PI/2;nb2.scale.z=.5});m(new T.SphereGeometry(.013,8,6),acc,0,.72,-.165,torso)}
    else if(cu==='cravate'){m(new T.BoxGeometry(.04,.035,.02),acc,0,.71,-.15,torso);var tie=m(new T.CylinderGeometry(.035,.022,.32,4),acc,0,.53,-.196,torso);tie.rotation.y=Math.PI/4;tie.scale.z=.35;tie.rotation.x=-.06}
    else if(cu==='boucles'){[-1,1].forEach(function(s){m(new T.TorusGeometry(.016,.004,6,14),gold,s*.2,-.05,-.005,H).rotation.y=Math.PI/2})}

    /* ===== bras ===== */
    var shortSl=!jk&&(TT==='tshirt'||TT==='polo'||TT==='maillot'),bare=!jk&&TT==='debardeur',slM=jk?new T.MeshStandardMaterial({map:fabTex(T,a.vesteCol,a.veste==='jean'?'jean':'knit'),color:0xffffff,roughness:a.veste==='cuir'?.35:.8}):top,slR=jk?(a.veste==='doudoune'?.096:.088):.08;
    if(jk&&(a.veste==='cuir'||a.veste==='doudoune'))slM=M(a.vesteCol,a.veste==='cuir'?.35:.45,a.veste==='cuir'?.1:0);
    var elbows=[],hands=[],arms=[-1,1].map(function(s){
      var sh=m(new T.SphereGeometry(jk?.094:.084,18,12),bare?skin:jk?slM:top,s*.255,.6,0,torso);sh.scale.set(1,.82,.85);sh.userData.noOut=true;
      var ar=new T.Group();ar.position.set(s*.29,.6,0);ar.rotation.z=s*.07;torso.add(ar);
      if(shortSl||bare){limb(.072,.06,.26,skin,0,-.19,0,ar);if(shortSl){limb(.085,.081,.07,top,0,-.06,0,ar);no(m(new T.TorusGeometry(.082,.01,8,20),TT==='tshirt'?topD:top2,0,-.135,0,ar)).rotation.x=Math.PI/2}}
      else limb(slR,slR*.9,.26,slM,0,-.19,0,ar);
      if(a.veste==='doudoune'){var dr2=m(new T.TorusGeometry(.094,.016,8,20),slM,0,-.16,0,ar);dr2.rotation.x=Math.PI/2}
      var el=new T.Group();el.position.y=-.33;ar.add(el);elbows.push(el);
      if(!(shortSl||bare))limb(slR*.9-.004,slR*.8,.22,slM,0,-.13,0,el);else limb(.06,.046,.22,skin,0,-.13,0,el);
      if(!(shortSl||bare)){var cuffM=jk?vestD:TT==='chemise'?white:topD;no(m(new T.CylinderGeometry(slR*.8+.005,slR*.8+.005,jk&&a.veste==='bomber'?.05:.035,16),cuffM,0,-.25,0,el))}
      if(a.veste==='doudoune'){var dr3=m(new T.TorusGeometry(.086,.015,8,20),slM,0,-.1,0,el);dr3.rotation.x=Math.PI/2}
      var hd=new T.Group();hd.position.set(0,-.3,-.004);el.add(hd);hands.push(hd);m(new T.SphereGeometry(.066,16,12),skin,0,0,0,hd).scale.set(.66,.95,1);
      /* v6 : quatre doigts un peu repliés + pouce, au lieu d'une boule */
      for(var fi=0;fi<4;fi++){var fz=-.033+fi*.022,fg=no(m(new T.CapsuleGeometry(.0135,.042-Math.abs(fi-1.5)*.007,3,8),skin,0,0,0,hd));fg.position.set(s*.006,-.07+Math.abs(fi-1.5)*.005,fz*1.15);fg.rotation.set(0,0,s*.14)}
      var th3=no(m(new T.CapsuleGeometry(.014,.034,3,8),skin,0,0,0,hd));th3.position.set(-s*.025,-.01,-.055);th3.rotation.set(-.6,0,s*.5);
      return ar});
    /* ===== dans le dos ===== */
    var bk2=a.back,bkM=M(a.accCol,.7);
    if(bk2==='sac'){m(new T.BoxGeometry(.34,.4,.16),bkM,0,.42,.2,torso);m(new T.BoxGeometry(.28,.14,.06),M(shade(a.accCol,.75),.7),0,.32,.29,torso);[-1,1].forEach(function(s){var sp4=m(new T.BoxGeometry(.04,.42,.03),M(shade(a.accCol,.6),.7),s*.12,.45,-.02,torso);sp4.rotation.x=.1;sp4.scale.z=6})}
    else if(bk2==='cape'){var cp2=m(new T.CylinderGeometry(.26,.42,.95,20,1,true,-Math.PI*.42,Math.PI*.84),bkM,0,.22,.04,torso);cp2.material.side=2;cp2.scale.z=.55;m(new T.TorusGeometry(.14,.025,6,16,Math.PI),gold,0,.7,.02,torso).rotation.x=Math.PI/2}
    else if(bk2==='ailes'){var wm=M(0xf8f6f0,.6);[-1,1].forEach(function(s){var wg=new T.Group();wg.position.set(s*.1,.5,.18);wg.rotation.y=s*.5;torso.add(wg);for(var f=0;f<4;f++){var fe=m(new T.SphereGeometry(.12,12,8),wm,s*(.12+f*.07),.08-f*.06,0,wg);fe.scale.set(1.2,.45-f*.05,.12)}wg.userData.wing=s})}
    else if(bk2==='ailesor'){var wg2=M(0xe8b923,.25,.75);[-1,1].forEach(function(s){var wg=new T.Group();wg.position.set(s*.1,.52,.18);wg.rotation.y=s*.5;torso.add(wg);for(var f=0;f<5;f++){var fe=m(new T.SphereGeometry(.13,12,8),wg2,s*(.13+f*.08),.12-f*.07,0,wg);fe.scale.set(1.3,.48-f*.05,.12)}wg.userData.wing=s})}
    else if(bk2==='bouclier'){var shg=new T.Group();shg.position.set(0,.42,.21);torso.add(shg);var sd2=m(new T.CylinderGeometry(.27,.27,.035,30),bkM,0,0,0,shg);sd2.rotation.x=Math.PI/2;var srm=m(new T.TorusGeometry(.27,.02,8,34),silver,0,0,0,shg);
      m(new T.SphereGeometry(.07,16,10),silver,0,0,.02,shg).scale.z=.6;[0,Math.PI/2].forEach(function(r){var sx=m(new T.BoxGeometry(.5,.04,.01),M(shade(a.accCol,.6),.6),0,0,.02,shg);sx.rotation.z=r})}
    else if(bk2==='guitare'){var gt=new T.Group();gt.position.set(0,.4,.22);gt.rotation.z=.6;torso.add(gt);var gb=m(new T.CylinderGeometry(.15,.15,.07,22),bkM,0,-.12,0,gt);gb.rotation.x=Math.PI/2;var gb2=m(new T.CylinderGeometry(.11,.11,.07,22),bkM,0,.05,0,gt);gb2.rotation.x=Math.PI/2;
      m(new T.BoxGeometry(.045,.42,.03),M(0x6a4a2a,.6),0,.32,0,gt);m(new T.BoxGeometry(.07,.1,.035),M(0x2a1a10,.6),0,.56,0,gt);no(m(new T.CylinderGeometry(.04,.04,.072,16),dark,0,-.05,0,gt)).rotation.x=Math.PI/2;
      var gs=m(new T.BoxGeometry(.035,.7,.02),M(0x2a241e,.7),0,.1,-.1,gt);gs.rotation.x=.0;gs.position.set(.0,.12,-.08)}
    else if(bk2==='skate'){var skg=new T.Group();skg.position.set(0,.4,.2);skg.rotation.x=.08;torso.add(skg);var dk=m(new T.BoxGeometry(.2,.7,.025),bkM,0,0,0,skg);[-1,1].forEach(function(e){m(new T.CylinderGeometry(.1,.1,.025,14,1,false,0,Math.PI),bkM,0,e*.35,0,skg).rotation.set(Math.PI/2,0,e>0?0:Math.PI);[-1,1].forEach(function(s){var wh=m(new T.CylinderGeometry(.03,.03,.03,12),M(0xf3e27a,.5),s*.07,e*.24,.04,skg);wh.rotation.z=Math.PI/2})})}
    else if(bk2==='jetpack'){[-1,1].forEach(function(s){m(new T.CylinderGeometry(.075,.075,.34,16),silver,s*.085,.42,.2,torso);m(new T.ConeGeometry(.075,.09,16),M(0xe2361b,.4),s*.085,.63,.2,torso);m(new T.CylinderGeometry(.05,.065,.07,14),M(0x2a241e,.5),s*.085,.22,.2,torso)});m(new T.BoxGeometry(.1,.2,.1),bkM,0,.45,.17,torso)}
    else if(bk2==='katana'){var kg=new T.Group();kg.position.set(0,.4,.19);kg.rotation.z=-.7;torso.add(kg);m(new T.CylinderGeometry(.025,.022,.72,10),bkM,0,0,0,kg);m(new T.CylinderGeometry(.022,.022,.22,10),M(0x2a241e,.8),0,.47,0,kg);m(new T.CylinderGeometry(.05,.05,.015,14),gold,0,.36,0,kg)}
    outline(T,root);
    g.userData.parts={legs:legs,arms:arms,knees:knees,elbows:elbows,hands:hands,torso:torso,head:head,root:root,eyes:eyes};
    return g;
  }
  var blobTex=null;
  function blob(T){if(blobTex)return blobTex;var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),gr=x.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(20,18,16,.42)');gr.addColorStop(1,'rgba(20,18,16,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);blobTex=new T.CanvasTexture(c);return blobTex}
  function lights(T,scene){scene.add(new T.HemisphereLight(0xffffff,0x9a8a74,1.35));var d=new T.DirectionalLight(0xfff0d8,1.7);d.position.set(2.5,4,3.5);scene.add(d);var b=new T.DirectionalLight(0xc8dcff,.8);b.position.set(-3,2.5,-2.5);scene.add(b);var f=new T.DirectionalLight(0xffffff,.35);f.position.set(0,1,5);scene.add(f)}
  /* anime un perso : respiration, regard, clignement, coucou, saut */
  function animate(md,t,st){
    var p=md.userData.parts,s=t/1000;
    var br=Math.sin(s*2.2);p.torso.position.y=1+br*.008;p.torso.scale.set(1+br*.006,1,1+br*.006);
    p.head.rotation.y=Math.sin(s*.55)*.28+(st.look||0);p.head.rotation.x=Math.sin(s*.8)*.05;
    var bl=(s%3.8)<.12?.15:1;p.eyes.scale.y=bl;p.eyes.position.y=(1-bl)*.012;
    var wv=st.wave>0?Math.min(1,st.wave/.3,(st.waveT-st.wave)/.25):0;wv=wv*wv*(3-2*wv);
    p.arms[0].rotation.z=-.07-Math.sin(s*2.2)*.02;p.arms[0].rotation.x=Math.sin(s*1.1)*.04;
    var up=wv*2.55;p.arms[1].rotation.z=.07+Math.sin(s*2.2)*.02+up;p.arms[1].rotation.x=-wv*.25;
    p.elbows[1].rotation.z=wv*(.35+Math.sin(s*14)*.45);p.elbows[0].rotation.z=0;
    /* saut : il plie les genoux, décolle en repliant les jambes, puis amortit à l'atterrissage */
    var ry=0,th=0,kn=0,au=0;st.air=0;
    if(st.jump>0){var u=1-st.jump;
      if(u<.18){var c=u/.18;ry=-.07*c;th=.45*c;kn=-.95*c;au=-.35*c}
      else if(u<.8){var k=(u-.18)/.62,h=Math.sin(k*Math.PI);ry=h*.24;th=.4*h+.1;kn=-.8*h-.2;au=-1.5*h;st.air=h}
      else{var c2=1-(u-.8)/.2;ry=-.06*c2;th=.4*c2;kn=-.85*c2;au=-.2*c2}}
    p.root.position.y=ry;p.legs.forEach(function(l){l.rotation.x=th});p.knees.forEach(function(k){k.rotation.x=kn});
    if(st.jump>0){p.arms[0].rotation.x=au;if(!(wv>0))p.arms[1].rotation.x=au;p.elbows.forEach(function(e){e.rotation.x=au*.35})}else p.elbows.forEach(function(e){e.rotation.x=0})
    if(st.walk){var w=Math.sin(s*7);p.legs[0].rotation.x=w*.45;p.legs[1].rotation.x=-w*.45;p.knees[0].rotation.x=Math.max(0,-w)*.6;p.knees[1].rotation.x=Math.max(0,w)*.6;p.arms[0].rotation.x=-w*.4;if(!(wv>0))p.arms[1].rotation.x=w*.4;p.root.position.y=Math.abs(Math.cos(s*7))*.03}
  }
  function stage(cv,opt){
    opt=opt||{};var T=window.THREE;if(!T||!cv)return null;
    var R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){return null}
    R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.outputColorSpace=T.SRGBColorSpace;
    var scene=new T.Scene(),cam=new T.PerspectiveCamera(opt.fov||28,1,.1,50);lights(T,scene);
    var sh=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshBasicMaterial({map:blob(T),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.003;scene.add(sh);
    var md=null,baseYaw=opt.yaw==null?Math.PI+.35:opt.yaw,yaw=baseYaw,drag=null,st={wave:0,waveT:1.6,jump:0,look:0,walk:false},last=0,lookT=0,raf=0,alive=true,w0=0,h0=0,r0=0,fin=9,lent=0,vus=0,nextWave=2.5;
    function setA(a){if(md){scene.remove(md)}md=build(a||get());scene.add(md);md.rotation.y=yaw}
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
      var ecart=t-last;if(ecart>0&&ecart<200){vus++;if(ecart>26)lent++;if(vus>=90){if(lent>45&&r0>1){fin=Math.max(1,Math.min(window.devicePixelRatio||1,2),r0-.5);if(fin>=r0)fin=r0}vus=lent=0}}
      var dt=Math.min(.05,(t-last)/1000||0);st.look+=(lookT-st.look)*Math.min(1,dt*7);last=t;if(!size())return;
      if(!drag){if(opt.spin)yaw+=dt*.35;else yaw+=(baseYaw+Math.sin(t/4000)*.25-yaw)*Math.min(1,dt*1.5)}
      if(opt.autoWave){nextWave-=dt;if(nextWave<=0){st.wave=st.waveT;nextWave=7+Math.random()*5}}
      if(st.wave>0)st.wave=Math.max(0,st.wave-dt);if(st.jump>0)st.jump=Math.max(0,st.jump-dt*1.6);
      frame(dt);st.walk=!!opt.walk;md.rotation.y=yaw;animate(md,t,st);var ai=st.air||0;sh.scale.setScalar(1-ai*.35);sh.material.opacity=1-ai*.45;R.render(scene,cam)}
    var vis=true;if(window.IntersectionObserver){vis=false;try{new IntersectionObserver(function(es){es.forEach(function(e){vis=e.isIntersecting;if(vis)last=performance.now()})}).observe(cv)}catch(e){vis=true}}
    raf=requestAnimationFrame(loop);
    cv.style.touchAction='pan-y';
    cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:yaw,moved:false}});
    window.addEventListener('pointermove',function(e){if(!drag||!alive)return;var dx=e.clientX-drag.x;if(Math.abs(dx)>4)drag.moved=true;if(opt.drag!==false)yaw=drag.y+dx*.012});
    window.addEventListener('pointerup',function(){if(!drag)return;var mv=drag.moved;drag=null;if(!mv){if(opt.onClick)opt.onClick();else api.wave()}});
    function dispose(){alive=false;cancelAnimationFrame(raf);try{R.dispose()}catch(e){}}
    var api={set:setA,wave:function(){st.wave=st.waveT},jump:function(){st.jump=1},focus:function(f){focus=f||'body'},turn:function(y){baseYaw=y},look:function(x){lookT=x},dispose:dispose,opt:opt};
    if(opt.hello)setTimeout(function(){api.wave()},500);
    return api;
  }

  /* ---------- Portrait (listes de joueurs, amis, salons) : rendu du modèle 3D, mis en cache ---------- */
  var pr=null,cache={};
  function portrait3d(a,size){
    var T=window.THREE;if(!T)return null;
    try{if(!pr){var c=document.createElement('canvas');c.width=c.height=512;var R=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;R.outputColorSpace=T.SRGBColorSpace;R.setSize(512,512,false);
      var sc=new T.Scene();lights(T,sc);var cm=new T.PerspectiveCamera(24,1,.1,20);cm.position.set(.25,1.98+.12,1.55);cm.lookAt(0,1.9,0);pr={R:R,sc:sc,cm:cm,c:c}}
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
  /* les portraits se dessinent un par un quand le navigateur a du temps : une liste de 150 joueurs ne bloque plus la page.
     En attendant, l'image est vide ; elle demande son portrait en se chargeant (PP_portrait). */
  var VIDE='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',faire={},num=0,file=[],tour=0;
  function dessine(){tour=0;var t0=performance.now();
    while(file.length&&performance.now()-t0<7){var im=file.shift(),j=faire[im.dataset.pp];if(!j)continue;if(!cache[j.k]){try{cache[j.k]=portrait(j.a,j.s).toDataURL()}catch(e){continue}}im.src=cache[j.k];im.classList.add('pp-la')}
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
    {id:'acc',n:'Accessoires',f:'body',rows:[['acc','Sur la tête'],['lunettes','Lunettes'],['glassCol','Monture',1],['cou','Cou et bijoux'],['back','Dans le dos'],['accCol','Couleur des accessoires',1]]}
  ];
  var HIDE={acc:['lunettes']};
  function editor(box,o){
    o=o||{};var cur=get(),tab=o.tab||'visage',st=null,hist=[];
    function grp(){return GROUPS.filter(function(x){return x.id===tab})[0]||GROUPS[0]}
    function row(k,label,isCol){var list=OPT[k].filter(function(v){return !(HIDE[k]&&HIDE[k].indexOf(v)>=0)}),custom=isCol&&list.indexOf(cur[k])<0;
      return '<div class="ps-row"><span class="lbl">'+esc(T_(label))+'</span><div class="ps-opts'+(isCol?' cols':'')+'">'+list.map(function(v){return isCol?'<button type="button" class="ps-sw'+(cur[k]===v?' on':'')+'" data-k="'+k+'" data-v="'+v+'" style="--c:'+v+'" aria-label="'+v+'"></button>':(isPrem(k,v)&&!owns(k,v)?'<button type="button" class="ps-opt ps-lock'+(prev&&prev.k===k&&prev.v===v?' on':'')+'" data-lk="'+k+'" data-v="'+v+'" title="'+esc(T_('Vêtement de la boutique'))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'+esc(T_(nm(k,v)))+' <i>'+PREMIUM[k+':'+v].p.toLocaleString('fr-FR')+'</i></button>':'<button type="button" class="ps-opt'+(isPrem(k,v)?' ps-own':'')+(cur[k]===v?' on':'')+'" data-k="'+k+'" data-v="'+v+'">'+esc(T_(nm(k,v)))+'</button>')}).join('')+
        (isCol?'<label class="ps-sw ps-pick'+(custom?' on':'')+'" title="'+esc(T_('Couleur libre'))+'" style="--c:'+(custom?cur[k]:'transparent')+'"><input type="color" data-pick="'+k+'" value="'+(/^#[0-9a-f]{6}$/i.test(cur[k])?cur[k]:'#888888')+'"><span>+</span></label>':'')+'</div></div>'}
    var prev=null;
    function buyBar(){if(!prev)return '';var it=PREMIUM[prev.k+':'+prev.v],c=zgCoins(),ok=c>=it.p;
      return '<div class="ps-buy" role="status"><div><b>'+esc(T_(it.n))+'</b><span>'+esc(T_('Aperçu · vêtement de la boutique'))+'</span></div><button type="button" class="primary" data-buyc'+(ok?'':' disabled')+'>'+(ok?esc(T_('Acheter'))+' · ':esc(T_('Il faut'))+' ')+it.p.toLocaleString('fr-FR')+' zgeg</button><button type="button" class="ghost" data-nobuy>'+esc(T_('Annuler'))+'</button><a href="#boutique" data-go="boutique" class="ps-shoplink">'+esc(T_('Toute la boutique'))+' →</a></div>'}
    function panel(){return grp().rows.map(function(r){return row(r[0],r[1],r[2])}).join('')+buyBar()}
    function unprev(){if(!prev)return;prev=null;if(st)st.set(cur)}
    box.innerHTML='<div class="perso-wrap ps2'+(o.compact?' compact':'')+'"><div class="perso-stage"><canvas class="perso-cv" aria-label="'+esc(T_('Aperçu de ton perso'))+'"></canvas>'+
      '<div class="ps-zoom"><button type="button" data-zoom="head">'+esc(T_('Visage'))+'</button><button type="button" data-zoom="body">'+esc(T_('En pied'))+'</button><button type="button" data-zoom="back">'+esc(T_('Dos'))+'</button></div>'+
      '<p class="muted ps-hint">'+esc(T_('Glisse pour le faire tourner, clique pour un coucou'))+'</p></div>'+
      '<div class="perso-edit"><div class="ps-tabs">'+GROUPS.map(function(g){return '<button type="button" data-tab="'+g.id+'" class="'+(g.id===tab?'on':'')+'">'+esc(T_(g.n))+'</button>'}).join('')+'</div><div class="ps-panel">'+panel()+'</div>'+
      '<div class="row ps-actions"><button type="button" class="ghost" data-rand>'+esc(T_('Au hasard'))+'</button><button type="button" class="ghost" data-undo disabled>'+esc(T_('Annuler'))+'</button>'+(o.doneLabel?'<button type="button" class="primary" data-done>'+esc(T_(o.doneLabel))+'</button>':'')+'<span class="ps-saved" data-saved>'+esc(T_('Sauvegardé'))+' ✓</span></div></div></div>';
    st=stage(box.querySelector('.perso-cv'),{perso:cur,hello:true});
    function zoom(f){if(!st)return;st.focus(f==='back'?'body':f);st.turn(f==='back'?.15:Math.PI+.35);box.querySelectorAll('[data-zoom]').forEach(function(b){b.classList.toggle('on',b.dataset.zoom===f)})}
    zoom(grp().f);
    function saved(){var s=box.querySelector('[data-saved]');if(s){s.classList.remove('flash');void s.offsetWidth;s.classList.add('flash')}}
    function push(){hist.push(JSON.stringify(cur));if(hist.length>40)hist.shift();box.querySelector('[data-undo]').disabled=false}
    function apply(jump){set(cur);if(st){st.set(cur);if(jump)st.jump()}saved()}
    function refresh(){box.querySelector('.ps-panel').innerHTML=panel();bind()}
    var pickT=0;
    function bind(){
      box.querySelectorAll('[data-lk]').forEach(function(b){b.onclick=function(){prev={k:b.dataset.lk,v:b.dataset.v};var pa=Object.assign({},cur);pa[prev.k]=prev.v;if(st){st.set(pa);st.jump()}if(prev.k==='back')zoom('back');refresh();var bb=box.querySelector('.ps-buy');if(bb&&bb.scrollIntoView)bb.scrollIntoView({block:'nearest',behavior:'smooth'})}});
      var bc=box.querySelector('[data-buyc]');if(bc)bc.onclick=function(){if(!prev)return;var p2=prev;if(buyCloth(p2.k+':'+p2.v,false)){push();cur[p2.k]=p2.v;prev=null;apply(true);refresh()}};
      var nb=box.querySelector('[data-nobuy]');if(nb)nb.onclick=function(){unprev();refresh()};
      box.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){var k=b.dataset.k;if(prev){prev=null;if(cur[k]===b.dataset.v){if(st)st.set(cur);refresh();return}}if(cur[k]===b.dataset.v)return;push();cur[k]=b.dataset.v;box.querySelectorAll('[data-k="'+k+'"]').forEach(function(x){x.classList.toggle('on',x===b)});var pk=box.querySelector('[data-pick="'+k+'"]');if(pk){pk.parentNode.classList.remove('on');pk.parentNode.style.setProperty('--c','transparent')}
        if(k==='back')zoom('back');else if(k==='shoe')zoom('feet');apply(k==='top'||k==='veste'||k==='acc'||k==='expr');var ob=box.querySelector('.ps-buy');if(ob){ob.remove();box.querySelectorAll('.ps-lock.on').forEach(function(x){x.classList.remove('on')})}}});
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
  if(PP.net&&PP.net.setAvatar)PP.net.setAvatar(get());
  return {premium:PREMIUM,owns:owns,isPremium:isPrem,buyCloth:buyCloth,garde:function(){return gardeData().o.slice()},get:get,set:set,fix:fix,random:random,build:build,portrait:portrait,img:portraitImg,stage:stage,editor:editor,animate:animate,DEF:DEF,OPT:OPT,names:nm};
})();

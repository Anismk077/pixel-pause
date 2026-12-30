/* Pixel Pause — le parcours de niveaux, commun à tous les jeux (30/12/2026).
   Un chemin qui traverse des mondes dessinés, un rond par niveau, et ton perso qui marche jusqu'au niveau choisi.

   PP.parcours.ouvre(el, o) dessine l'écran complet dans el (il remplace son contenu). o :
     id      : identifiant du jeu (pour faire avancer le perso quand un niveau vient d'être fini)
     mondes  : [{n:'Forêt', c:'#1f9d5a', t:'ce qu'on y trouve', s:'foret'}, …]  s = décor : foret ville desert neige mer volcan nuit champi bonbon chateau fete usine
     pm      : niveaux par monde (6 si absent), aussi grand que voulu
     etoiles : '3213…', un chiffre de 1 à 3 par niveau fini ; le niveau en cours est donc etoiles.length
     niveau  : function(n){ return {n:'nom', but:'objectif', e:['1 étoile si…','2…','3…'], boss:true} }  (n commence à 0 ; e et boss facultatifs, plus:'…' = une ligne en jaune sous l'objectif)
     jouer   : function(n){…}          appelé avec un niveau ouvert
     retour  : function(){…}           bouton « ← Menu »
     apercu  : function(canvas,n,t){…} facultatif : l'image du niveau, toile de 480 × 270, t = secondes depuis le choix (appelé à chaque image si vif:true)
     ico     : facultatif : svg montré à la place de l'aperçu pour les niveaux boss, et sur leur rond
     haut    : facultatif : html ajouté sous le titre (des onglets de difficulté par exemple), à gérer par le jeu
     sel     : facultatif : niveau choisi à l'ouverture
   Renvoie {choisir(n), monde(i)}.

   PP.parcours.bande({mondes, pm, etoiles, gagne:true}) renvoie le html d'un petit bout de chemin (menu, fin de niveau).
   gagne:true fait sauter le perso du niveau qu'on vient de finir (n) au suivant. */
PP.parcours=(function(){
  'use strict';
  var H=364,PAS=142,G=100,INK='#141210',CR='#f1ece2',avant={},num=0,courant=null;
  var ETO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.700.9-4.900 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.400 9.500l6.700-.9z"/></svg>',
    CAD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.500v11h-13V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z"/></svg>',
    JOU='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
    COU='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18V7l5 4 4-7 4 7 5-4v11z"/></svg>';
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function rgb(c){c=c.replace('#','');if(c.length===3)c=c.replace(/./g,'$&$&');return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)})}
  function mix(a,b,k){a=rgb(a);b=rgb(b);return '#'+a.map(function(v,i){return ('0'+Math.round(v+(b[i]-v)*k).toString(16)).slice(-2)}).join('')}
  function rng(s){return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function f(v){return Math.round(v*10)/10}
  function calme(){return !!window.PP_LEGER||matchMedia('(prefers-reduced-motion:reduce)').matches}
  function moi(n,cls){try{return PP.perso.img(PP.perso.get(),n,cls||'')}catch(e){return ''}}

  /* ---------- le chemin ---------- */
  function large(pm){return pm*PAS+G}
  function point(n,pm){var w=Math.floor(n/pm),i=n%pm;return [w*large(pm)+G+i*PAS+PAS*.35,222+Math.sin(n*1.27+w*.9)*58]}
  /* la courbe entre le niveau n-1 et le niveau n : 4 points de Bézier */
  function bez(n,pm){var a=point(n-1,pm),b=point(n,pm),p=n>1?point(n-2,pm):a,q=point(n+1,pm);return [a,[a[0]+(b[0]-p[0])/6,a[1]+(b[1]-p[1])/6],[b[0]-(q[0]-a[0])/6,b[1]-(q[1]-a[1])/6],b]}
  function sur(z,t){var u=1-t;return [0,1].map(function(k){return u*u*u*z[0][k]+3*u*u*t*z[1][k]+3*u*t*t*z[2][k]+t*t*t*z[3][k]})}
  function trace(z,x0){return 'M'+f(z[0][0]-x0)+' '+f(z[0][1])+'C'+[z[1],z[2],z[3]].map(function(p){return f(p[0]-x0)+' '+f(p[1])}).join(' ')}

  /* ---------- le décor : des formes simples dans la couleur du monde. D foncé, E très foncé, L clair, C crème ---------- */
  function po(c,d){return '<path fill="'+c+'" d="'+d+'"/>'}
  function ro(c,x,y,r){return '<circle fill="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'}
  function re(c,x,y,w,h,q){return '<rect fill="'+c+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(q?' rx="'+q+'"':'')+'/>'}
  var O={
    arbre:[62,78,function(k){return re(k.E,-5,-24,10,24,3)+ro(k.D,0,-48,28)+ro(k.L,-9,-56,10)}],
    sapin:[52,88,function(k){return re(k.E,-4,-14,8,14)+po(k.D,'M-26-12L0-52 26-12zM-21-34L0-70 21-34zM-15-56L0-86 15-56z')+po(k.L,'M-15-56L0-86 0-56zM-21-34L-8-56 -4-34z')}],
    buisson:[60,30,function(k){return po(k.D,'M-28 0a14 14 0 0 1 8-24 18 18 0 0 1 32-4 15 15 0 0 1 16 28z')+ro(k.L,-8,-20,5)}],
    fleurs:[44,26,function(k){return [[-14,-6],[2,-15],[15,-4]].map(function(p){return re(k.E,p[0]-1,p[1],2,10)+ro(k.C,p[0],p[1],6)+ro(k.E,p[0],p[1],2.4)}).join('')}],
    maison:[72,74,function(k){return re(k.D,-28,-40,56,40)+po(k.E,'M-36-38L0-70 36-38z')+re(k.C,-18,-29,12,12,2)+re(k.C,6,-24,13,24,2)}],
    tour:[52,118,function(k){var s=re(k.D,-22,-108,44,108,2)+re(k.E,8,-108,14,108,2)+re(k.E,-2,-118,4,12);for(var i=0;i<5;i++)s+=re(i%2?k.C:k.L,-15,-99+i*19,8,10)+re(i%3?k.L:k.C,-3,-99+i*19,8,10);return s}],
    lampad:[26,76,function(k){return re(k.E,-3,-66,6,66)+po(k.E,'M-3-66h20v5h-20z')+ro(k.C,17,-57,7)}],
    cactus:[56,72,function(k){return '<path d="M0-4V-60M0-24H-19V-42M0-32H19V-52" fill="none" stroke="'+k.D+'" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3-14V-58" stroke="'+k.L+'" stroke-width="3" stroke-linecap="round"/>'}],
    dune:[120,30,function(k){return po(k.L,'M-60 0Q-20-34 8-26 34-18 60 0z')+po(k.D,'M8-26Q34-18 60 0H10Q22-12 8-26z')}],
    rocher:[56,36,function(k){return po(k.D,'M-26 0L-18-24 2-34 22-20 28 0z')+po(k.L,'M-18-24L2-34 4-16-10-10z')}],
    mont:[128,104,function(k){return po(k.D,'M-62 0L-4-100 62 0z')+po(k.E,'M-4-100L62 0H14z')+po(k.C,'M-4-100L-25-64-14-70-6-58 4-70 17-64z')}],
    igloo:[72,40,function(k){return po(k.C,'M-32 0a32 34 0 0 1 64 0z')+po(k.E,'M-9 0v-11a9 9 0 0 1 18 0V0z')+'<path d="M-29-13H29M-20-25H20" stroke="'+k.L+'" stroke-width="2.500"/>'}],
    bonhomme:[44,68,function(k){return ro(k.C,0,-17,18)+ro(k.C,0,-43,13)+ro(k.E,-4,-46,2)+ro(k.E,4,-46,2)+re(k.E,-10,-64,20,9)+re(k.E,-15,-56,30,4)}],
    vague:[92,18,function(k){return '<path class="prc-vg" d="M-44-4q11-13 22 0t22 0 22 0 22 0" fill="none" stroke="'+k.L+'" stroke-width="6" stroke-linecap="round"/>'}],
    bateau:[70,76,function(k){return '<g class="prc-bat">'+re(k.E,-2,-70,4,54)+po(k.C,'M4-68L30-24H4z')+po(k.L,'M-4-58L-22-24H-4z')+po(k.E,'M-34-18H34L24 0H-24z')+'</g>'}],
    ile:[92,84,function(k){return po(k.C,'M-44 0Q0-26 44 0z')+'<path d="M2-12Q-4-40 10-62" fill="none" stroke="'+k.E+'" stroke-width="7" stroke-linecap="round"/>'+po(k.D,'M10-62Q-10-82-26-60-8-68 10-60zM10-62Q24-84 42-60 24-68 10-60zM10-62Q-2-54-6-36-14-60 8-66zM10-62Q28-54 28-36 34-62 12-66z')}],
    volcan:[132,96,function(k){return '<g class="prc-fum">'+ro(k.L,-3,-92,10)+ro(k.L,9,-104,7)+'</g>'+po(k.D,'M-64 0L-19-76H19L64 0z')+po(k.E,'M19-76L64 0H22L6-76z')+po(k.C,'M-19-76H19L13-52 5-64-2-40-9-62-14-56z')}],
    cristal:[52,66,function(k){return po(k.L,'M-6 0L-20-20-10-58 4-22z')+po(k.D,'M-6 0L4-22 12-50 24-16 12 0z')+po(k.C,'M-10-58L-14-20-20-20z')}],
    etoile:[34,34,function(k){return '<path class="prc-sci" fill="'+k.C+'" d="M0-32Q2-18 15-16 2-14 0 0-2-14-15-16-2-18 0-32z"/>'}],
    planete:[88,60,function(k){return ro(k.D,0,-30,24)+'<path d="M-19-44Q0-34 22-40M-23-27Q0-18 23-26" stroke="'+k.L+'" stroke-width="4" fill="none"/><ellipse cx="0" cy="-30" rx="40" ry="9" transform="rotate(-16 0 -30)" fill="none" stroke="'+k.C+'" stroke-width="4" stroke-dasharray="98 60"/>'}],
    fusee:[36,80,function(k){return '<g class="prc-bat">'+po(k.C,'M-6-4L0 8 6-4z')+po(k.E,'M-12-28L-20-4H20L12-28z')+po(k.C,'M-12-8V-46Q-10-68 0-76 10-68 12-46V-8z')+ro(k.D,0,-44,6)+'</g>'}],
    champi:[64,62,function(k){return po(k.C,'M-9-28H9L12 0H-12z')+po(k.D,'M-32-26a32 32 0 0 1 64 0z')+ro(k.C,-14,-38,5)+ro(k.C,4,-47,6)+ro(k.C,18,-34,4)}],
    sucette:[46,82,function(k){return re(k.C,-3,-44,6,44)+ro(k.D,0,-58,23)+'<path d="M0-58a6 6 0 0 1 12 0 13 13 0 0 1-25 0 18 18 0 0 1 32-10" fill="none" stroke="'+k.C+'" stroke-width="4" stroke-linecap="round"/>'}],
    gateau:[70,60,function(k){return re(k.D,-30,-30,60,30,4)+po(k.C,'M-32-32a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v8a8 8 0 0 1-16 0 8 8 0 0 1-16 0 8 8 0 0 1-16 0 8 8 0 0 1-16 0z')+ro(k.E,0,-47,7)}],
    chateau:[92,104,function(k){return re(k.D,-26,-52,52,52)+re(k.E,-40,-70,22,70)+re(k.E,18,-70,22,70)+po(k.D,'M-44-68L-29-94-14-68zM14-68L29-94 44-68z')+po(k.C,'M-9 0v-20a9 9 0 0 1 18 0V0z')+'<path class="prc-dra" fill="'+k.C+'" d="M-29-104l18 6-18 6z"/>'+re(k.E,-30,-104,2.500,14)}],
    mur:[76,34,function(k){return re(k.D,-36,-24,72,24)+po(k.D,'M-36-34h14v12h-14zM-7-34H7v12H-7zM22-34h14v12H22z')+re(k.E,-26,-14,14,6)+re(k.E,6,-10,14,6)}],
    roue:[96,112,function(k){var s=po(k.E,'M-4-58L-30 0H-21L0-44 21 0H30L4-58z'),i,a;for(i=0;i<4;i++){a=i*Math.PI/4;s+='<path d="M'+f(Math.cos(a)*38)+' '+f(-60+Math.sin(a)*38)+'L'+f(-Math.cos(a)*38)+' '+f(-60-Math.sin(a)*38)+'" stroke="'+k.L+'" stroke-width="2.500"/>'}s+='<circle cx="0" cy="-60" r="38" fill="none" stroke="'+k.D+'" stroke-width="6"/>';for(i=0;i<8;i++){a=i*Math.PI/4;s+=ro(i%2?k.C:k.E,f(Math.cos(a)*38),f(-60+Math.sin(a)*38),7)}return s+ro(k.C,0,-60,6)}],
    chapiteau:[88,84,function(k){return po(k.C,'M-36-36H36V0H-36z')+po(k.D,'M-36-36h14V0h-14zM-7-36H7V0H-7zM22-36h14V0H22z')+po(k.D,'M-42-34Q-14-46 0-76 14-46 42-34z')+po(k.C,'M-14-34Q-4-50 0-76 4-50 14-34z')+'<path class="prc-dra" fill="'+k.E+'" d="M0-84l16 5-16 5z"/>'+re(k.E,-1.2,-84,2.4,10)}],
    ballons:[46,86,function(k){return '<g class="prc-bat"><path d="M0 0L-11-44M0 0L12-50M0 0L0-62" stroke="'+k.E+'" stroke-width="2"/>'+ro(k.C,-11,-54,11)+ro(k.L,12,-60,11)+ro(k.D,0,-73,12)+'</g>'}],
    cheminee:[90,104,function(k){return '<g class="prc-fum">'+ro(k.L,18,-98,8)+ro(k.L,28,-108,6)+'</g>'+re(k.E,10,-88,16,88,2)+re(k.C,10,-80,16,7)+po(k.D,'M-40 0V-46L-22-58V-46L-4-58V-46L14-58V0z')+re(k.C,-32,-32,10,12,2)+re(k.C,-14,-32,10,12,2)+re(k.E,-26,-14,14,14,2)}],
    engren:[58,60,function(k){var s='',i;for(i=0;i<8;i++)s+='<rect fill="'+k.D+'" x="-6" y="-28" width="12" height="12" rx="2" transform="translate(0 -28) rotate('+i*45+')"/>';return s+ro(k.D,0,-28,20)+ro(k.L,0,-28,8)}],
    caisse:[52,40,function(k){return re(k.D,-22,-36,44,36,3)+'<path d="M-18-32H18V-4H-18zM-18-32L18-4M18-32L-18-4" fill="none" stroke="'+k.E+'" stroke-width="4"/>'}],
    nuage:[96,40,function(k){return '<g class="prc-nua">'+po(k.C,'M-40 0a14 14 0 0 1 2-28 22 22 0 0 1 40-6 17 17 0 0 1 28 10A13 13 0 0 1 36 0z')+'</g>'}]
  };
  var DE={foret:['arbre','sapin','arbre','buisson','fleurs','buisson'],ville:['tour','maison','tour','lampad','arbre','maison'],desert:['cactus','dune','rocher','cactus','dune'],neige:['mont','sapin','igloo','sapin','bonhomme'],mer:['vague','ile','bateau','vague','vague','rocher'],
    volcan:['volcan','rocher','cristal','rocher'],nuit:['etoile','planete','etoile','fusee','etoile','cristal'],champi:['champi','arbre','champi','buisson','fleurs'],bonbon:['sucette','gateau','sucette','fleurs'],chateau:['chateau','mur','sapin','lampad','mur'],fete:['roue','ballons','chapiteau','lampad','ballons'],usine:['cheminee','engren','caisse','lampad','engren']},ORD=['foret','ville','desert','neige','mer','volcan','nuit','champi','bonbon','chateau','fete','usine'];
  /* un monde : le sol, les formes posées loin du chemin, puis le morceau de route */
  function sol(o,w){var pm=o.pm,L=large(pm),x0=w*L,M=o.mondes[w%o.mondes.length],a=o.etoiles.length,ferme=a<w*pm,c=ferme?mix(mix(M.c,'#8d857a',.8),CR,.12):M.c,q=rng(w*977+13),i,k={D:mix(c,INK,.3),E:mix(c,INK,.58),L:mix(c,'#ffffff',.3),C:ferme?mix(CR,c,.35):CR};
    var bord=w?'M0-2C-46 50 34 95 -8 160S-44 270 4 310 -14 350-6 '+(H+2):'M0-2V'+(H+2),s='<path fill="'+c+'" d="'+bord+'H'+(L+(w===o.nw-1?900:60))+'V-2z"/>',P=[];
    for(i=0;i<L/170;i++){var x=q()*L,y=60+q()*(H-40),r=70+q()*110;s+='<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(Math.min(r,x+10))+'" ry="'+f(r*.42)+'" fill="'+(i%2?mix(c,INK,.07):mix(c,'#ffffff',.08))+'"/>'}
    for(i=Math.max(1,w*pm-1);i<=Math.min(o.nb-1,(w+1)*pm);i++){var z=bez(i,pm);for(var t=0;t<=1;t+=.1){var p=sur(z,t);P.push([p[0]-x0,p[1]])}}if(!w)P.push([point(0,pm)[0],point(0,pm)[1]]);
    var l=DE[M.s]||DE[ORD[w%ORD.length]],pose=[],n=0;
    for(i=0;i<L*.55&&pose.length<L/44;i++){var nom=q()<.06?'nuage':l[n%l.length],S=O[nom],e=.8+q()*.5,ww=S[0]*e/2,hh=S[1]*e,X=ww+18+q()*(L-ww*2-30),Y=Math.max(hh+6,84)+q()*(H-12-Math.max(hh+6,84));
      if(Y-hh<62&&X<430)continue;if(P.some(function(p){return p[0]>X-ww-40&&p[0]<X+ww+40&&p[1]>Y-hh-44&&p[1]<Y+38}))continue;if(pose.some(function(p){return Math.abs(p.x-X)<(p.w+ww)*.92&&Y-hh<p.y+4&&p.y-p.h<Y+4}))continue;
      pose.push({x:X,y:Y,w:ww,h:hh,e:e,o:S,i:pose.length});n++}
    pose.sort(function(a,b){return a.y-b.y}).forEach(function(p){s+='<g transform="translate('+f(p.x)+' '+f(p.y)+') scale('+f(p.e)+')" style="--i:'+p.i+'">'+(p.o!==O.nuage&&p.o!==O.vague&&p.o!==O.etoile?'<ellipse cx="0" cy="0" rx="'+f(p.o[0]*.46)+'" ry="5" fill="'+mix(c,INK,.2)+'"/>':'')+p.o[2](k)+'</g>'});
    /* la route : déjà faite (claire, trait jaune) ou à faire (pointillés) */
    var fait='',reste='',tout='';for(i=Math.max(1,w*pm);i<Math.min(o.nb,(w+1)*pm);i++){var d=trace(bez(i,pm),x0);tout+=d;if(i<=a)fait+=d;else reste+=d}
    if(!w){var b=point(0,pm),dep='M-20 '+f(b[1]+30)+'Q'+f(b[0]*.5)+' '+f(b[1]+34)+' '+f(b[0])+' '+f(b[1]);tout+=dep;fait+=dep}
    s+='<g fill="none" stroke-linecap="round"><path d="'+tout+'" stroke="'+k.E+'" stroke-width="40" transform="translate(0 6)"/><path d="'+tout+'" stroke="'+k.E+'" stroke-width="40"/>'+(reste?'<path d="'+reste+'" stroke="'+mix(c,INK,.4)+'" stroke-width="30"/><path d="'+reste+'" stroke="'+mix(c,CR,.55)+'" stroke-width="5" stroke-dasharray="1 17"/>':'')+(fait?'<path d="'+fait+'" stroke="'+CR+'" stroke-width="30"/><path d="'+fait+'" stroke="#f3c623" stroke-width="8"/>':'')+'</g>';
    return '<svg class="prc-sol" width="'+L+'" height="'+H+'" viewBox="0 0 '+L+' '+H+'" aria-hidden="true">'+s+'</svg>'}

  function somme(o,w){var t=0;for(var i=w*o.pm;i<(w+1)*o.pm;i++)t+=+(o.etoiles.charAt(i)||0);return t}
  function total(o){return o.etoiles.split('').reduce(function(a,b){return a+ +b},0)}
  function trois(s){return '<span class="prc-e">'+[1,2,3].map(function(e){return '<u class="'+(e<=s?'ok':'')+'">'+ETO+'</u>'}).join('')+'</span>'}

  /* ---------- l'écran complet ---------- */
  function ouvre(el,o){
    o=Object.assign({pm:6,etoiles:'',mondes:[]},o);o.nw=o.mondes.length;o.nb=o.nw*o.pm;o.etoiles=o.etoiles.slice(0,o.nb);
    var pm=o.pm,L=large(pm),a=o.etoiles.length,ici=Math.min(o.nb-1,a),sel=o.sel==null?ici:o.sel,moi0=++num,vieux=avant[o.id],pos=sel,peints={},vu=-1,h;avant[o.id]=a;
    h='<div class="av-h prc-h">'+(o.retour?'<button type="button" class="av-back" data-pc="retour">← Menu</button>':'')+'<h3>Parcours</h3><span class="prc-tt">'+ETO+'<b>'+total(o)+'</b> / '+o.nb*3+'</span></div>'+(o.haut||'')+'<div class="prc-f" aria-live="polite"></div>'+
      '<div class="prc-wb"'+(o.nw<2?' hidden':'')+'><button type="button" class="prc-wf g" data-pc="wg" aria-label="Mondes précédents" hidden>'+JOU+'</button><div class="prc-ws" role="tablist" aria-label="Mondes">'+o.mondes.map(function(m,w){var ou=a>=w*pm;return '<button type="button" role="tab" data-pc="w:'+w+'" style="--c:'+m.c+'" class="'+(ou?somme(o,w)===pm*3?'or':'':'off')+'"><b>'+(w+1)+'</b><span>'+esc(m.n)+'</span><small>'+(ou?somme(o,w)+' / '+pm*3+' ★':CAD+'Bloqué')+'</small></button>'}).join('')+'</div><button type="button" class="prc-wf d" data-pc="wd" aria-label="Mondes suivants" hidden>'+JOU+'</button></div>'+
      '<div class="prc-c"><div class="prc-d" tabindex="-1"><div class="prc-t" style="width:'+L*o.nw+'px;min-width:100%;height:'+H+'px">'+o.mondes.map(function(m,w){var ou=a>=w*pm,s='<div class="prc-m'+(ou?'':' off')+'" data-w="'+w+'" style="left:'+w*L+'px;width:'+L+'px;--c:'+m.c+'"><div class="prc-n0"><b>'+esc(m.n)+'</b><span>'+(ou?esc(m.t||''):'Finis le monde '+w+' pour ouvrir ces niveaux')+'</span></div>';
          for(var i=0;i<pm;i++){var n=w*pm+i,p=point(n,pm),e=+(o.etoiles.charAt(n)||0),V=o.niveau(n),op=n<=a;s+='<button type="button" class="prc-n'+(op?'':' off')+(e?' ok':'')+(n===a?' ici':'')+(V.boss?' boss':'')+'" data-pc="n:'+n+'" style="left:'+f(p[0]-w*L)+'px;top:'+f(p[1])+'px" aria-label="Niveau '+(n+1)+', '+esc(V.n)+(op?e?', '+e+' étoile'+(e>1?'s':''):'':', bloqué')+'"><b>'+(V.boss&&!e?o.ico||COU:n+1)+'</b>'+(e?trois(e):op?'<em>Joue ici</em>':'<s>'+CAD+'</s>')+'</button>'}
          return s+'</div>'}).join('')+'<div class="prc-moi" aria-hidden="true"><span>'+moi(56)+'</span></div></div></div>'+
        '<button type="button" class="prc-fl g" data-pc="g" aria-label="Avant">'+JOU+'</button><button type="button" class="prc-fl d" data-pc="d" aria-label="Après">'+JOU+'</button></div>';
    el.innerHTML='<div class="prc">'+h+'</div>';
    var R=el.firstChild,D=R.querySelector('.prc-d'),Q=R.querySelector('.prc-moi'),F=R.querySelector('.prc-f'),anim=0,glisse=null;
    function ouvert(n){return n<=a&&n<o.nb}
    function place(p){Q.style.transform='translate('+f(p[0])+'px,'+f(p[1])+'px)'}
    /* on ne dessine que les mondes proches de ce qu'on regarde */
    function voir(){var x=D.scrollLeft,l=D.clientWidth;for(var w=Math.max(0,Math.floor((x-l*.6)/L));w<=Math.min(o.nw-1,Math.floor((x+l*1.6)/L));w++)if(!peints[w]){peints[w]=1;R.querySelector('.prc-m[data-w="'+w+'"]').insertAdjacentHTML('afterbegin',sol(o,w))}
      var m=Math.max(0,Math.min(o.nw-1,Math.floor((x+l*.45)/L)));if(m!==vu){vu=m;R.querySelectorAll('.prc-ws button').forEach(function(b,i){b.setAttribute('aria-selected',i===m)});var t=R.querySelector('.prc-ws'),b=t.children[m];if(t.scrollWidth>t.clientWidth)t.scrollTo({left:b.offsetLeft-t.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})}
      R.querySelector('.prc-fl.g').hidden=x<8;R.querySelector('.prc-fl.d').hidden=x>L*o.nw-l-8}
    /* les flèches de la rangée des mondes : là seulement s'il y a plus de mondes que de place, éteintes au bout */
    var T=R.querySelector('.prc-ws'),FG=R.querySelector('.prc-wf.g'),FD=R.querySelector('.prc-wf.d');
    function fleches(){var a=FG.hidden,long=T.scrollWidth>T.clientWidth+4||!a&&T.scrollWidth>T.parentNode.clientWidth+4;FG.hidden=FD.hidden=!long;if(!long)return;FG.disabled=T.scrollLeft<4;FD.disabled=T.scrollLeft>T.scrollWidth-T.clientWidth-4}
    function rangee(s){var u=T.children[0].offsetWidth+8,n=Math.max(1,Math.floor((T.clientWidth+8)/u));T.scrollTo({left:(Math.round(T.scrollLeft/u)+s*n)*u,behavior:calme()?'auto':'smooth'})}
    T.addEventListener('scroll',fleches,{passive:true});if(window.ResizeObserver)new ResizeObserver(fleches).observe(T.parentNode);fleches();
    function vers(x,vite){x=Math.max(0,Math.min(L*o.nw-D.clientWidth,x));D.scrollTo({left:x,behavior:vite||calme()?'auto':'smooth'});if(vite)voir()}
    /* si un monde tient dans la fenêtre on le montre en entier, sinon on centre le niveau */
    function centre(n,vite){var l=D.clientWidth;vers(L<=l+30?Math.floor(n/pm)*L-(n<pm?0:(l-L)/2):point(n,pm)[0]-l/2,vite)}
    /* le perso marche le long de la route */
    function marche(de,a2,fin){cancelAnimationFrame(anim);pos=a2;if(de===a2||calme()){place(point(a2,pm));if(fin)fin();return}
      var nb=Math.abs(a2-de),du=Math.min(1500,380+nb*230),t0=0,s=a2>de?1:-1;Q.classList.add('va');Q.classList.toggle('ar',s<0);
      (function pas(t){if(moi0!==num||!Q.isConnected)return;if(!t0)t0=t;var u=Math.min(1,(t-t0)/du),k=(u<.5?2*u*u:1-2*(1-u)*(1-u))*nb,i=Math.min(nb-1,Math.floor(k)),r=k-i,p=s>0?sur(bez(de+i+1,pm),r):sur(bez(de-i,pm),1-r);place(p);if(u<1)anim=requestAnimationFrame(pas);else{Q.classList.remove('va');if(fin)fin()}})(performance.now())}
    function fiche(n){var V=o.niveau(n),e=+(o.etoiles.charAt(n)||0),op=ouvert(n),M=o.mondes[Math.floor(n/pm)],et=V.e||[];
      F.style.setProperty('--c',op?M.c:'#8d857a');F.innerHTML='<div class="prc-v">'+(V.boss&&o.ico?'<span class="prc-bo">'+o.ico+'</span>':o.apercu?'<canvas width="480" height="270" aria-hidden="true"></canvas>':'<span class="prc-bo num">'+(n+1)+'</span>')+(op?'':'<span class="prc-ca">'+CAD+'</span>')+'</div><div class="prc-x"><small>'+(op?e?'Déjà réussi':'À jouer maintenant':'Bloqué')+'</small><b>Niveau '+(n+1)+'</b><i><span>'+esc(V.n)+'</span>'+(op?V.but?'<br><span>'+esc(V.but)+'</span>'+(V.plus?'<br><span class="prc-p">'+esc(V.plus)+'</span>':''):'':'<br><span>Finis le niveau '+n+' pour l\'ouvrir</span>')+'</i></div>'+
        (et.length?'<ul class="prc-o">'+et.map(function(x,i){return '<li class="'+(i<e?'ok':'')+'"><span>'+ETO.repeat(i+1)+'</span><em>'+esc(x)+'</em></li>'}).join('')+'</ul>':trois(e))+'<button type="button" class="av-big prc-j" data-pc="jouer"'+(op?'':' disabled')+'>'+(op?JOU:CAD)+'<span>'+(op?e?'Rejouer':'Jouer':'Bloqué')+'</span></button>';
      F.classList.toggle('off',!op);F.classList.remove('in');void F.offsetWidth;F.classList.add('in');image(n)}
    function image(n){var c=F.querySelector('canvas');if(!c)return;var t0=0,moiN=n,fige=calme()||!o.vif||!ouvert(n);function d(t){try{o.apercu(c,moiN,t)}catch(e){if(window.console)console.error(e)}}
      if(fige){d(.8);return}(function b(t){if(!c.isConnected||moi0!==num)return;if(!t0)t0=t;var r=c.getBoundingClientRect();if(r.width&&r.bottom>0&&r.top<innerHeight)d(Math.max(0,t-t0)/1000);if(r.width)requestAnimationFrame(b)})(performance.now())}
    function choisir(n,vite){n=Math.max(0,Math.min(o.nb-1,n));sel=n;R.querySelectorAll('.prc-n.sel').forEach(function(b){b.classList.remove('sel')});R.querySelector('[data-pc="n:'+n+'"]').classList.add('sel');fiche(n);centre(n,vite);if(ouvert(n)&&!vite)marche(pos,n)}
    function son(){try{PP.sfx.play('ui')}catch(e){}}
    R.addEventListener('click',function(e){var b=e.target.closest('[data-pc]');if(!b||b.disabled)return;e.stopPropagation();if(glisse&&glisse.fait){glisse=null;return}var p=b.dataset.pc.split(':');son();
      if(p[0]==='retour')o.retour();else if(p[0]==='wg')rangee(-1);else if(p[0]==='wd')rangee(1);else if(p[0]==='jouer'){if(ouvert(sel))o.jouer(sel)}else if(p[0]==='g')vers(D.scrollLeft-D.clientWidth*.7);else if(p[0]==='d')vers(D.scrollLeft+D.clientWidth*.7);
      else if(p[0]==='w'){var w=+p[1];if(a>=w*pm&&a<(w+1)*pm)centre(ici);else vers(w*L-20)}
      else if(p[0]==='n'){var n=+p[1];if(n===sel&&ouvert(n))o.jouer(n);else choisir(n)}});
    /* à la souris, on attrape la carte et on la fait glisser */
    D.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;glisse={x:e.clientX,s:D.scrollLeft}});
    D.addEventListener('pointermove',function(e){if(!glisse||glisse.fini||!(e.buttons&1))return;var d=e.clientX-glisse.x;if(!glisse.fait&&Math.abs(d)<6)return;if(!glisse.fait){glisse.fait=1;D.classList.add('tire');try{D.setPointerCapture(e.pointerId)}catch(x){}}D.scrollLeft=glisse.s-d});
    function lache(){if(!glisse)return;D.classList.remove('tire');glisse.fini=1;var g=glisse;setTimeout(function(){if(glisse===g)glisse=null},0)}D.addEventListener('pointerup',lache);D.addEventListener('pointercancel',lache);
    D.addEventListener('dragstart',function(e){e.preventDefault()});D.addEventListener('scroll',voir,{passive:true});
    if(window.ResizeObserver){var ro2=new ResizeObserver(function(){if(R.isConnected)voir();else ro2.disconnect()});ro2.observe(D)}
    /* un niveau vient d'être fini : le perso part de l'ancien et avance jusqu'au nouveau */
    var part=vieux!=null&&vieux<a&&sel===ici?Math.min(vieux,ici):sel;pos=ouvert(part)?part:ici;place(point(pos,pm));choisir(sel,true);voir();if(pos!==sel&&ouvert(sel))setTimeout(function(){if(moi0===num&&R.isConnected)marche(pos,sel)},420);
    courant={choisir:choisir,monde:function(w){vers(w*L-20)}};return courant}

  /* ---------- un petit bout de chemin, pour le menu et la fin d'un niveau ---------- */
  function bande(o){var pm=o.pm||6,nb=o.mondes.length*pm,s=o.etoiles||'',a=Math.min(nb-1,o.n!=null?o.n+(o.gagne&&o.n<nb-1?1:0):s.length),de=o.gagne?o.n:a,nv=Math.min(6,pm),base=Math.floor((o.gagne?de:a)/pm)*pm,h='';
    if(pm>nv)base=Math.max(base,Math.min(base+pm-nv,(o.gagne?de:a)-2));if(a>=base+nv)base=a-nv+1;
    for(var i=0;i<nv;i++){var n=base+i,e=+(s.charAt(n)||0),M=o.mondes[Math.floor(n/pm)];h+='<i class="'+(e?'ok':n===s.length?'ici':'off')+((n+1)%pm?'':' boss')+(o.gagne&&n===de?' neuf':'')+'" style="--c:'+M.c+'"><b>'+(n+1)+'</b><em>'+(e?'★'.repeat(e):'')+'</em></i>'}
    return '<span class="prc-b'+(o.gagne&&a!==de?' va':'')+'" style="--n:'+nv+';--de:'+(de-base)+';--a:'+(a-base)+'"><span class="prc-bl"><u style="width:'+Math.max(0,Math.min(100,(Math.min(s.length,base+nv-1)-base)/(nv-1)*100))+'%"></u></span>'+h+'<span class="prc-bm" aria-hidden="true">'+moi(40)+'</span></span>'}

  return {ouvre:ouvre,bande:bande,decors:ORD}
})();

/* Pixel Pause — Guerre des Tours : collection et coffres (v1, 24/12/2026).
   Toutes les cartes sont jouables dès le départ. Les coffres donnent des exemplaires de cartes : avec assez d'exemplaires,
   une carte monte de niveau (+5 % de vie et de dégâts par niveau, contre l'ordi seulement) ; au niveau 5 elle devient dorée.
   Entre amis les niveaux ne comptent pas, seule l'apparence dorée se voit.
   Les coffres se paient en zgegcoins (gagnés en jouant) ; un coffre en bois est offert chaque jour.
   Sauvegarde : PP.text('ag-tours-col') = {c:{carte:exemplaires}, l:{carte:niveau}, f:jour du dernier coffre offert, n:coffres ouverts}. */
(function(){
  'use strict';
  var MAX=5,BONUS=.05,CARDS={},ALL=[];
  /* exemplaires demandés pour passer aux niveaux 2, 3, 4 et 5 */
  var NEED={c:[3,6,10,16],r:[2,4,7,11],e:[2,3,5,7],l:[1,2,3,4]};
  /* n cartes tirées, p chances par carte en %, x exemplaires par carte, g rareté garantie au moins une fois */
  var CH=[
    {n:'Coffre en bois',price:40,draws:3,p:{c:70,r:23,e:6,l:1},x:{c:[1,3],r:[1,2],e:[1,1],l:[1,1]},g:null},
    {n:'Coffre d\'acier',price:110,draws:4,p:{c:46,r:35,e:16,l:3},x:{c:[2,4],r:[1,3],e:[1,2],l:[1,1]},g:'r'},
    {n:'Coffre royal',price:260,draws:5,p:{c:22,r:38,e:29,l:11},x:{c:[3,6],r:[2,4],e:[1,3],l:[1,2]},g:'e'}
  ];
  var OR='crel';
  function load(){var o=null;try{o=JSON.parse(PP.text('ag-tours-col')||'null')}catch(e){}if(!o||typeof o!=='object')o={};['c','l'].forEach(function(k){if(!o[k]||typeof o[k]!=='object')o[k]={}});o.n=+o.n||0;return o}
  function save(o){PP.text('ag-tours-col',JSON.stringify(o))}
  function level(id,o){o=o||load();return Math.max(1,Math.min(MAX,(+o.l[id]||1)|0))}
  function copies(id,o){return Math.max(0,((o||load()).c[id]|0))}
  function need(id,lv){return lv>=MAX?0:NEED[CARDS[id].rar][lv-1]}
  function full(id,o){var l=level(id,o),n=0;for(;l<MAX;l++)n+=need(id,l);return copies(id,o)>=n}
  function state(id,o){o=o||load();var l=level(id,o),n=need(id,l),c=copies(id,o);return {lv:l,c:c,need:n,max:l>=MAX,ready:l<MAX&&c>=n}}
  function up(id){var o=load(),s=state(id,o);if(!s.ready)return false;o.c[id]=s.c-s.need;o.l[id]=s.lv+1;save(o);return s.lv+1}
  function coins(){return Math.max(0,Math.round(+(PP.zg?PP.zg.coins():PP.store('zg'))||0))}
  function day(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
  function free(){return load().f!==day()}
  function done(){var o=load();return ALL.every(function(k){return full(k,o)})}
  function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
  function draw(k,o){var C=CH[k],out=[],ok=false;for(var i=0;i<C.draws;i++){var r=Math.random()*100,q='c',s=0,j;for(j=0;j<4;j++){s+=C.p[OR[j]];if(r<s){q=OR[j];break}}
      if(C.g&&i===C.draws-1&&!ok&&OR.indexOf(q)<OR.indexOf(C.g))q=C.g;if(C.g&&OR.indexOf(q)>=OR.indexOf(C.g))ok=true;
      /* jamais une carte déjà complète ; si toute une rareté est complète, on passe à la plus proche */
      var pool=function(x){var l=ALL.filter(function(id){return CARDS[id].rar===x&&!full(id,o)}),f=l.filter(function(id){return !out.some(function(e){return e.id===id})});return f.length?f:l},P=pool(q),b=OR.indexOf(q);
      for(j=1;!P.length&&j<4;j++){if(OR[b+j])P=pool(OR[b+j]);if(!P.length&&OR[b-j])P=pool(OR[b-j])}
      if(!P.length)break;var id=P[Math.floor(Math.random()*P.length)],x=C.x[CARDS[id].rar],n=rnd(x[0],x[1]),old=out.filter(function(e){return e.id===id})[0];o.c[id]=(o.c[id]|0)+n;if(old)old.n+=n;else out.push({id:id,n:n})}
    return out.sort(function(a,b){return OR.indexOf(CARDS[a.id].rar)-OR.indexOf(CARDS[b.id].rar)})}
  /* le contenu est rangé dans la collection dès l'achat : fermer la page pendant l'animation ne fait rien perdre */
  function open(k,gift){var o=load();if(done())return null;if(gift){if(k!==0||!free())return null;o.f=day()}else{var c=coins(),p=CH[k].price;if(c<p)return null;PP.store('zg',c-p);if(PP.zg)PP.zg.refresh()}
    var l=draw(k,o);o.n++;save(o);return l}
  window.TWC={init:function(c,a){CARDS=c;ALL=a},CH:CH,OR:OR,MAX:MAX,load:load,state:state,up:up,coins:coins,free:free,done:done,open:open,
    gold:function(id){return level(id)>=MAX},bonus:function(l){return 1+BONUS*(l-1)},
    levels:function(){var o=load(),r={};ALL.forEach(function(k){r[k]=level(k,o)});return r},golds:function(){var o=load();return ALL.filter(function(k){return level(k,o)>=MAX})},
    ready:function(){var o=load();return ALL.some(function(k){return state(k,o).ready})}};
})();

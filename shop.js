/* Pixel Pause — la Boutique centrale (v1).
   Une seule page qui regroupe les boutiques de tous les jeux + le vestiaire du perso.
   Même monnaie (zgegcoins, PP.store('zg')) et même inventaire que dans les jeux : chaque rayon lit et écrit
   exactement la sauvegarde du jeu (kt-skins, ft-shoes, ar-bows, tennis-shop, bk-save, esc-gear, garde-robe).
   Ce qu'on achète ici se retrouve dans le jeu, et inversement. Tout est sauvegardé sur le compte comme le reste. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc;
  function coins(){return Math.max(0,Math.round(+(PP.zg?PP.zg.coins():PP.store('zg'))||0))}
  function pay(p){var c=coins();if(c<p){PP.toast('Pas assez de zgegcoins ('+c.toLocaleString('fr-FR')+' / '+p.toLocaleString('fr-FR')+')','warn');return false}PP.store('zg',c-p);try{PP.zg&&PP.zg.refresh()}catch(e){}return true}
  function ok(msg){PP.toast(msg,'ok');try{PP.sfx&&PP.sfx.play('win')}catch(e){}}
  function J(k){var o=null;try{o=JSON.parse(PP.text(k)||'null')}catch(e){}return o&&typeof o==='object'?o:{}}
  function fmt(n){return n.toLocaleString('fr-FR')}
  function hex(c){return '#'+('000000'+(c>>>0).toString(16)).slice(-6)}
  var COIN='<svg class="zg-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8.5 8h7l-7 8h7"/></svg>';

  /* ---------- petites icônes dessinées (quand le jeu n'a pas de vignette) ---------- */
  function svgBow(b){var w=hex(b.wood),s=hex(b.str),f=hex(b.fl||0xe2361b);return '<svg viewBox="0 0 64 64"><path d="M20 6c22 8 22 44 0 52" fill="none" stroke="'+w+'" stroke-width="6" stroke-linecap="round"/><path d="M20 6v52" stroke="'+s+'" stroke-width="1.6"/><path d="M14 32h40" stroke="#141210" stroke-width="2.5"/><path d="M54 32l-7-4v8z" fill="#141210"/><path d="M14 32l-5-4M14 32l-5 4" stroke="'+f+'" stroke-width="3"/></svg>'}
  function svgRacket(r){var f=hex(r.f),s=hex(r.s);return '<svg viewBox="0 0 64 64"><ellipse cx="26" cy="24" rx="17" ry="20" fill="'+s+'" fill-opacity=".35" stroke="'+f+'" stroke-width="5" transform="rotate(-35 26 24)"/><path d="M14 22l24 4M18 14l18 22M26 10l2 28" stroke="'+s+'" stroke-width="1" opacity=".8"/><path d="M38 38l16 16" stroke="'+f+'" stroke-width="7" stroke-linecap="round"/><path d="M47 47l7 7" stroke="#141210" stroke-width="7" stroke-linecap="round"/></svg>'}
  function svgBall(c,tr){var col=hex(c);return '<svg viewBox="0 0 64 64">'+(tr?'<path d="M6 46c10-2 16-6 20-10" stroke="'+col+'" stroke-width="6" stroke-linecap="round" opacity=".35"/>':'')+'<circle cx="36" cy="28" r="17" fill="'+col+'" stroke="#141210" stroke-width="2.5"/><path d="M22 19c8 4 8 14 0 18M50 19c-8 4-8 14 0 18" fill="none" stroke="#fff" stroke-width="2.5"/></svg>'}
  function svgKart(c){var col=hex(c);return '<svg viewBox="0 0 64 64"><path d="M8 40l6-12h22l8 6h12v6z" fill="'+col+'" stroke="#141210" stroke-width="2.5" stroke-linejoin="round"/><circle cx="18" cy="42" r="6" fill="#141210"/><circle cx="48" cy="42" r="6" fill="#141210"/><circle cx="26" cy="22" r="5" fill="#f1ece2" stroke="#141210" stroke-width="2"/></svg>'}
  function svgShoe(c){var col=hex(c);return '<svg viewBox="0 0 64 64"><path d="M8 40V24h14l6 8 22 3c6 1 8 4 8 9H8z" fill="'+col+'" stroke="#141210" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 44h50" stroke="#141210" stroke-width="4"/><path d="M14 48v4M24 48v4M36 48v4M48 48v4" stroke="#141210" stroke-width="3"/></svg>'}
  function cloth(it){var ic={motif:'<path d="M20 10l-12 8 5 9 5-3v28h28V24l5 3 5-9-12-8c-2 5-6 7-12 7s-10-2-12-7z" fill="#f1ece2" stroke="#141210" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="34" r="8" fill="var(--zgc,#e8b923)" stroke="#141210" stroke-width="2"/>',
    acc:'<path d="M14 44h36" stroke="#141210" stroke-width="5" stroke-linecap="round"/><path d="M20 44c0-14 4-28 12-28s12 14 12 28z" fill="var(--zgc,#2a282e)" stroke="#141210" stroke-width="2.5"/><path d="M21 38h22" stroke="#e2361b" stroke-width="4"/>',
    back:'<path d="M32 16l14 6v12c0 9-6 15-14 18-8-3-14-9-14-18V22z" fill="var(--zgc,#e8b923)" stroke="#141210" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 22v26M22 32h20" stroke="#141210" stroke-width="2"/>'}[it.k];
    var c={'motif:or':'#e8b923','motif:galaxie':'#4a2a8a','motif:tigre':'#f08a1c','motif:arcenciel':'#3a6ad8','motif:graffiti':'#e86aa8','motif:zgeg':'#e8b923','acc:hautdeforme':'#2a282e','acc:viking':'#c9c6c0','acc:sombrero':'#c9a27a','back:bouclier':'#8a2a1e','back:ailesor':'#e8b923'}[it.id];
    return '<svg viewBox="0 0 64 64" style="--zgc:'+(c||'#e8b923')+'">'+ic+'</svg>'}
  /* vignette 3D : ton perso qui porte le vêtement (rendue une fois, gardée en cache) */
  var PT=null,PTH={};
  function persoThumb(it){var me=PP.perso.get(),k=it.id+'|'+JSON.stringify(me);if(PTH[k]!==undefined)return PTH[k];var T=window.THREE;if(!T)return '';
    try{if(!PT){var R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(240,200,false);R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
        var sc=new T.Scene();sc.add(new T.HemisphereLight(0xfff6e8,0x8a7a66,1.6));var d=new T.DirectionalLight(0xffffff,2.2);d.position.set(-2,4,-3);sc.add(d);var d2=new T.DirectionalLight(0xffffff,.8);d2.position.set(3,2,4);sc.add(d2);
        PT={R:R,sc:sc,cam:new T.PerspectiveCamera(26,1.2,.1,50)}}
      var a=Object.assign({},me);a[it.k]=it.v;if(it.k==='motif'&&a.veste!=='aucune')a.veste='aucune';var md=PP.perso.build(a);
      var back=it.k==='back',head=it.k==='acc';md.rotation.y=back?.35:Math.PI+.35;PT.sc.add(md);
      if(head){PT.cam.position.set(0,2.0,2.5);PT.cam.lookAt(0,1.86,0)}else if(back){PT.cam.position.set(0,1.45,3.7);PT.cam.lookAt(0,1.22,0)}else{PT.cam.position.set(0,1.45,2.9);PT.cam.lookAt(0,1.33,0)}
      PT.R.render(PT.sc,PT.cam);PTH[k]=PT.R.domElement.toDataURL('image/png');PT.sc.remove(md);md.traverse(function(o){if(o.geometry)o.geometry.dispose()})}catch(e){PTH[k]=''}return PTH[k]}
  function svgSoldat(k){var r=function(a,f){f=f||1;return 'rgb('+a.map(function(v){return Math.round(Math.min(1,v*f)*255)}).join(',')+')'},c=r(k.c),d=r(k.c,.7),e=r(k.eye);
    if(k.fx==='arc')c='url(#shg)';
    return '<svg viewBox="0 0 64 64"><defs><linearGradient id="shg" x1="0" x2="1"><stop offset="0" stop-color="#e2361b"/><stop offset=".33" stop-color="#e8b923"/><stop offset=".66" stop-color="#2ecc71"/><stop offset="1" stop-color="#3a6ad8"/></linearGradient></defs><g opacity="'+(k.a?.55:1)+'">'+
      '<rect x="20" y="30" width="24" height="20" rx="3" fill="'+c+'" stroke="#141210" stroke-width="2.5"/><rect x="22" y="50" width="7" height="8" fill="'+d+'" stroke="#141210" stroke-width="2"/><rect x="35" y="50" width="7" height="8" fill="'+d+'" stroke="#141210" stroke-width="2"/>'+
      '<rect x="18" y="10" width="28" height="22" rx="6" fill="'+c+'" stroke="#141210" stroke-width="2.5"/><rect x="28" y="17" width="16" height="8" rx="2" fill="'+e+'" stroke="#141210" stroke-width="2"/>'+
      '<rect x="40" y="36" width="18" height="6" fill="#141210"/></g></svg>'}
  function img(u){return u?'<img src="'+u+'" alt="" loading="lazy">':''}

  /* ---------- les rayons : chacun lit et écrit la sauvegarde de son jeu ----------
     item = {id, n, d, p (prix), r (rareté), own, on (équipé), icon(), lvl/max pour les améliorations} */
  var RAR={c:'Classique',e:'Épique',l:'Légendaire',m:'Mythique'};
  var SECTIONS=[
    {id:'vestiaire',tab:'Vestiaire',n:'Vestiaire',sub:'Vêtements pour ton perso',game:'perso',play:'Mon perso',img:'',
      ok:function(){return !!(PP.perso&&PP.perso.premium)},
      items:function(){var P=PP.perso,me=P.get(),out=[];Object.keys(P.premium).forEach(function(id){var it=P.premium[id];out.push({id:id,n:it.n,d:it.d,p:it.p,own:P.owns(it.k,it.v),on:me[it.k]===it.v,icon:function(){var u=persoThumb(it);return u?img(u):cloth(it)},cloth:it})});return out},
      buy:function(id){return PP.perso.buyCloth(id,true)},
      equip:function(id){var it=PP.perso.premium[id],a=PP.perso.get();a[it.k]=it.v;PP.perso.set(a)},
      unequip:function(id){var it=PP.perso.premium[id],a=PP.perso.get(),d=PP.perso.DEF;a[it.k]=d[it.k];PP.perso.set(a)}},
    {id:'kart',tab:'Pixel Kart',n:'Garage Pixel Kart',sub:'Skins de kart',game:'kart',play:'Jouer à Pixel Kart',img:'thumb-kart.jpg?v=10',
      ok:function(){return !!(PP.ktSkins&&PP.ktSkins.buy)},
      items:function(){var K=PP.ktSkins,eq=K.equipped();return K.list.filter(function(s){return s.r!=='m'||K.owns(s.id)}).map(function(s){return {id:s.id,n:s.n,d:s.d||'',p:K.price[s.r],r:s.r,own:K.owns(s.id),on:eq===s.id,icon:function(){var u='';try{u=PP.ktThumb?PP.ktThumb(s.id):''}catch(e){}return u?img(u):svgKart(s.c)}}})},
      buy:function(id){var K=PP.ktSkins;return K.buy(id)},equip:function(id){PP.ktSkins.equip(id)},unequip:function(){PP.ktSkins.equip('')}},
    {id:'foot',tab:'Foot 2v2',n:'Vestiaire Foot 2v2',sub:'Crampons',game:'foot',play:'Jouer au Foot 2v2',img:'thumb-foot.jpg?v=10',
      ok:function(){return !!(PP.ftShoes&&PP.ftShoes.buy)},
      items:function(){var F=PP.ftShoes,eq=F.equipped();return F.list.filter(function(s){return s.r!=='m'||F.owns(s.id)}).map(function(s){return {id:s.id,n:s.n,d:s.d||'',p:F.price[s.r],r:s.r,own:F.owns(s.id),on:eq===s.id,icon:function(){var u='';try{u=F.thumb(s.id)}catch(e){}return u?img(u):svgShoe(s.c)}}})},
      buy:function(id){return PP.ftShoes.buy(id)},equip:function(id){PP.ftShoes.equip(id)},unequip:function(){PP.ftShoes.equip('')}},
    {id:'arch',tab:'Tir à l\'arc',n:'Boutique d\'arcs',sub:'Tir à l\'arc 3D',game:'arch',play:'Jouer au Tir à l\'arc',img:'thumb-arch.jpg?v=10',
      ok:function(){return !!(PP.archBows&&PP.archBows.list)},
      items:function(){var o=bows(),eq=o.e||'';return PP.archBows.list.map(function(b){return {id:b.id||'_base',n:b.n,d:b.d,p:b.p,own:!b.id||o.o.indexOf(b.id)>=0,on:eq===b.id,icon:function(){return svgBow(b)}}})},
      buy:function(id){var b=PP.archBows.list.filter(function(x){return x.id===id})[0];if(!b||!pay(b.p))return false;var o=bows();if(o.o.indexOf(id)<0)o.o.push(id);o.e=id;PP.text('ar-bows',JSON.stringify({o:o.o,e:o.e}));ok(b.n+' acheté (−'+fmt(b.p)+' zgegcoins) et équipé !');return true},
      equip:function(id){var o=bows();o.e=id==='_base'?'':id;PP.text('ar-bows',JSON.stringify({o:o.o,e:o.e}))}},
    {id:'tennis',tab:'Tennis',n:'Boutique du parc',sub:'Tennis 3D · raquettes et balles',game:'tennis',play:'Jouer au Tennis',img:'thumb-tennis.jpg?v=10',
      ok:function(){return !!PP.tennisShop},
      items:function(){var S=PP.tennisShop,o=tshop(),out=[];
        S.rackets.forEach(function(r){out.push({id:'r-'+r.id,n:r.n,d:'Raquette',p:S.price[r.r]||0,r:r.r,own:r.id==='base'||o.o.indexOf('r-'+r.id)>=0,on:o.r===r.id,icon:function(){return svgRacket(r)}})});
        S.balls.forEach(function(b){out.push({id:'b-'+b.id,n:b.n,d:'Balle'+(b.tr?' avec traînée':''),p:S.price[b.r]||0,r:b.r,own:b.id==='base'||o.o.indexOf('b-'+b.id)>=0,on:o.b===b.id,icon:function(){return svgBall(b.c,b.tr)}})});return out},
      buy:function(id){var S=PP.tennisShop,L=id[0]==='r'?S.rackets:S.balls,it=L.filter(function(x){return x.id===id.slice(2)})[0];if(!it)return false;var p=S.price[it.r]||0;if(!pay(p))return false;var o=tshop();if(o.o.indexOf(id)<0)o.o.push(id);if(id[0]==='r')o.r=it.id;else o.b=it.id;PP.text('tennis-shop',JSON.stringify({o:o.o,r:o.r,b:o.b}));ok(it.n+' : achetée et équipée (−'+fmt(p)+' zgegcoins)');return true},
      equip:function(id){var o=tshop();if(id[0]==='r')o.r=id.slice(2);else o.b=id.slice(2);PP.text('tennis-shop',JSON.stringify({o:o.o,r:o.r,b:o.b}))}},
    {id:'hoops',tab:'Basket',n:'Boutique du ballon',sub:'Basket 3D · ballons et améliorations',game:'hoops',play:'Jouer au Basket 3D',img:'thumb-hoops.jpg?v=10',
      ok:function(){return !!PP.bkShop},
      items:function(){var B=PP.bkShop,o=bks(),out=[];
        B.balls.forEach(function(b){out.push({id:b.id,n:b.n,d:b.trail?'Ballon avec traînée':'Ballon',p:b.p,own:b.p===0||o.o.indexOf(b.id)>=0,on:o.e===b.id,icon:function(){var u='';try{u=B.icon(b.id)}catch(e){}return u?img(u):svgBall(0xe0661a)}})});
        B.ups.forEach(function(u){var l=Math.max(0,Math.min(3,+o.u[u.id]||0));out.push({id:'up-'+u.id,n:u.n,d:u.d,p:l<3?u.p[l]:0,lvl:l,max:3,icon:function(){return '<svg viewBox="0 0 64 64"><path d="M32 10l18 20H40v22H24V30H14z" fill="#e8b923" stroke="#141210" stroke-width="2.5" stroke-linejoin="round"/></svg>'}})});return out},
      buy:function(id){var B=PP.bkShop,o=bks();if(id.indexOf('up-')===0){var u=B.ups.filter(function(x){return 'up-'+x.id===id})[0],l=+o.u[u.id]||0;if(l>=3||!pay(u.p[l]))return false;o.u[u.id]=l+1;PP.text('bk-save',JSON.stringify(o));ok(u.n+' niveau '+(l+1)+' ! (−'+fmt(u.p[l])+' zgegcoins)');return true}
        var b=B.balls.filter(function(x){return x.id===id})[0];if(!b||!pay(b.p))return false;if(o.o.indexOf(id)<0)o.o.push(id);o.e=id;PP.text('bk-save',JSON.stringify(o));ok(b.n+' acheté et équipé ! (−'+fmt(b.p)+' zgegcoins)');return true},
      equip:function(id){var o=bks();o.e=id;PP.text('bk-save',JSON.stringify(o))}},
    {id:'shuggers',tab:'Space Huggers',n:'Armurerie Space Huggers',sub:'Skins de soldat',game:'shuggers',play:'Jouer à Space Huggers',img:'thumb-shuggers.jpg?v=10',
      ok:function(){return !!(PP.shSkins&&PP.shSkins.buy)},
      items:function(){var S=PP.shSkins,eq=S.equipped();return S.list.map(function(s){return {id:s.id,n:s.n,d:s.d,p:S.prix(s),r:s.r,own:S.owns(s.id),on:eq===s.id,icon:function(){var u=S.apercu(s.id);return u?'<img class="bq-pix" src="'+u+'" alt="">':svgSoldat(S.couleurs(s.id))}}})},
      buy:function(id){return PP.shSkins.buy(id)},equip:function(id){PP.shSkins.equip(id)}},
    {id:'escalade',tab:'Escalade',n:'Boutique du grimpeur',sub:'Escalade 3D · équipement',game:'escalade',play:'Jouer à l\'Escalade',img:'thumb-escalade.jpg?v=10',
      ok:function(){return !!(PP.escalade&&PP.escalade.GEAR)},
      items:function(){var g=PP.escalade.gear();return PP.escalade.GEAR.map(function(it){var l=g[it.k]|0;return {id:it.k,n:it.n,d:l<3?it.d[l]:'Niveau max : '+it.d[2],p:l<3?it.p[l]:0,lvl:l,max:3,icon:function(){return '<span class="bq-emo">'+it.ic+'</span>'}}})},
      buy:function(k){var it=PP.escalade.GEAR.filter(function(x){return x.k===k})[0],g=PP.escalade.gear(),l=g[k]|0;if(!it||l>=3||!pay(it.p[l]))return false;g[k]=l+1;PP.text('esc-gear',JSON.stringify(g));ok(it.n+' niveau '+(l+1)+' ! (−'+fmt(it.p[l])+' zgegcoins)');return true}}
  ];
  function bows(){var o=J('ar-bows');if(!Array.isArray(o.o))o.o=[];return o}
  function tshop(){var o=J('tennis-shop');if(!Array.isArray(o.o))o.o=[];if(!o.r)o.r='base';if(!o.b)o.b='base';return o}
  function bks(){var o=J('bk-save');if(!Array.isArray(o.o))o.o=[];if(!o.u||typeof o.u!=='object')o.u={};if(!o.e)o.e='b-base';return o}
  function secs(){return SECTIONS.filter(function(s){try{return s.ok()}catch(e){return false}})}
  function byId(id){return SECTIONS.filter(function(s){return s.id===id})[0]}

  /* ---------- la page ---------- */
  var view=document.createElement('section');view.className='view';view.id='v-boutique';
  view.innerHTML='<div class="bq-wrap"><div class="bq-head"><div><p class="bq-kick">Une seule boutique pour tous les jeux</p><h2 class="bq-title">La boutique<span>.</span></h2>'+
    '<p class="bq-lead">Tout ce qu\'on achète dans les jeux, réuni ici. Même porte-monnaie, même inventaire : ce que tu prends ici t\'attend dans le jeu, et inversement.</p></div>'+
    '<div class="cl-wallet bq-wallet"><div class="cl-bal">'+COIN+'<b id="bq-coins">0</b><span>zgegcoins</span></div><p class="cl-shop"><a href="#classement" data-go="classement">Comment en gagner →</a></p></div></div>'+
    '<nav class="bq-tabs" id="bq-tabs" aria-label="Rayons"></nav><div id="bq-body"></div></div>';
  (document.querySelector('main')||document.body).appendChild(view);

  var tab='tout',sure='',stg=null,tryOn=null;
  function card(S,it){var b;
    if(it.max){b=it.lvl>=it.max?'<button type="button" disabled>Au max</button>':'<button type="button" class="buy" data-s="'+S.id+'" data-ask="'+esc(it.id)+'"'+(coins()<it.p?' disabled':'')+'>'+(sure===S.id+'|'+it.id?'Confirmer · ':'Niveau '+(it.lvl+1)+' · ')+fmt(it.p)+'</button>'}
    else if(it.on)b=S.unequip?'<button type="button" class="eq on" data-s="'+S.id+'" data-off="'+esc(it.id)+'">'+(S.id==='vestiaire'?'Porté ✓':'Équipé ✓')+'</button>':'<button type="button" class="eq on" disabled>Équipé ✓</button>';
    else if(it.own)b='<button type="button" class="eq" data-s="'+S.id+'" data-eq="'+esc(it.id)+'">'+(S.id==='vestiaire'?'Porter':'Équiper')+'</button>';
    else{var c=coins(),cf=sure===S.id+'|'+it.id;b='<button type="button" class="buy'+(cf?' sure':'')+'" data-s="'+S.id+'" data-ask="'+esc(it.id)+'"'+(c<it.p?' disabled':'')+'>'+(cf?'Confirmer · ':c<it.p?'Il faut ':'Acheter · ')+fmt(it.p)+'</button>'}
    var tri=S.id==='vestiaire'&&!it.on?'<button type="button" class="bq-try'+(tryOn===it.id?' on':'')+'" data-try="'+esc(it.id)+'">'+(tryOn===it.id?'Retirer l\'essai':'Essayer')+'</button>':'';
    return '<article class="bq-it'+(it.on?' is-on':'')+(it.own&&!it.max?' is-own':'')+(it.r?' r-'+it.r:'')+'"><div class="bq-ic">'+icone(S,it)+'</div>'+
      (it.r?'<span class="bq-rar">'+RAR[it.r]+'</span>':it.max?'<span class="bq-rar">Amélioration</span>':'')+
      '<h4>'+esc(it.n)+'</h4><p>'+esc(it.d||'')+'</p>'+(it.max?'<div class="bq-lv">'+[0,1,2].map(function(j){return '<i'+(j<it.lvl?' class="on"':'')+'></i>'}).join('')+'</div>':'')+
      '<div class="bq-act">'+tri+b+'</div></article>'}
  /* les images 3D des articles se dessinent une par une après l'affichage de la page, au lieu de la bloquer */
  var IC={},icMoi='',att=[],enc=0;
  function icone(S,it){var k=S.id+'|'+it.id;if(IC[k]!=null)return IC[k];att.push({k:k,f:it.icon});return '<span data-ic="'+esc(k)+'"></span>'}
  function peins(){enc=0;var t0=performance.now();while(att.length&&performance.now()-t0<8){var a=att.shift();if(IC[a.k]==null)IC[a.k]=a.f();[].forEach.call(view.querySelectorAll('[data-ic]'),function(e){if(e.dataset.ic===a.k)e.outerHTML=IC[a.k]})}if(att.length)suite()}
  function suite(){if(enc||PP.cur()!=='boutique')return;enc=1;if(window.requestIdleCallback)requestIdleCallback(peins,{timeout:200});else setTimeout(peins,30)}
  function section(S){var L=S.items(),own=L.filter(function(x){return x.max?x.lvl>0:x.own&&x.p>0}).length,tot=L.filter(function(x){return x.max||x.p>0}).length;
    return '<section class="bq-sec" id="bq-'+S.id+'" data-sec="'+S.id+'"><header class="bq-sh">'+(S.img?'<img src="'+S.img+'" alt="" loading="lazy">':'<div class="bq-stage"><canvas id="bq-cv" aria-label="Ton perso"></canvas></div>')+
      '<div><h3>'+esc(S.n)+'</h3><p>'+esc(S.sub)+' · <b>'+own+' / '+tot+'</b> '+(L[0]&&L[0].max?'':'possédés')+'</p></div>'+
      '<button type="button" class="ghost mini bq-play" data-go="'+S.game+'">'+esc(S.play)+' →</button></header>'+
      '<div class="bq-grid">'+L.map(function(it){return card(S,it)}).join('')+'</div></section>'}
  function stick(){var t=$('bq-tabs'),h=document.querySelector('header');if(!t||!h)return;var cs=getComputedStyle(h);t.style.top=(cs.position==='sticky'||cs.position==='fixed')&&h.getBoundingClientRect().top<=0?h.offsetHeight+'px':'0px'}
  function render(){var list=secs();$('bq-coins').textContent=fmt(coins());
    $('bq-tabs').innerHTML='<button type="button" data-tab="tout" class="'+(tab==='tout'?'on':'')+'">Tout</button>'+list.map(function(S){return '<button type="button" data-tab="'+S.id+'" class="'+(tab===S.id?'on':'')+'">'+esc(S.tab)+'</button>'}).join('');
    var sc=window.scrollY,body=$('bq-body'),cv0=stg&&$('bq-cv');att=[];body.innerHTML=list.filter(function(S){return tab==='tout'||tab===S.id}).map(section).join('');
    /* le perso garde son canvas : le recréer à chaque clic coûtait une saccade */
    var cv1=$('bq-cv');if(cv0&&cv1)cv1.replaceWith(cv0);else if(cv1||!stg)mountStage();
    suite();stick();window.scrollTo(0,sc)}
  function mountStage(){var cv=$('bq-cv');if(stg){try{stg.dispose()}catch(e){}stg=null}if(!cv||!PP.perso||!PP.perso.stage)return;stg=PP.perso.stage(cv,{perso:preview(),hello:false,autoWave:true});if(stg)stg.focus('body')}
  function preview(){var a=PP.perso.get();if(tryOn&&PP.perso.premium[tryOn]){var it=PP.perso.premium[tryOn];a=Object.assign({},a);a[it.k]=it.v}return a}
  function refreshStage(jump){if(!stg)return;stg.set(preview());if(tryOn){var it=PP.perso.premium[tryOn];stg.turn(it&&it.k==='back'?.15:Math.PI+.35)}else stg.turn(Math.PI+.35);if(jump)stg.jump()}

  view.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||t.disabled||!view.contains(t))return;
    if(t.dataset.tab){tab=t.dataset.tab;sure='';render();var f=$('bq-tabs');if(f&&f.getBoundingClientRect().top<0)f.scrollIntoView({block:'start'});return}
    if(t.dataset.try){tryOn=tryOn===t.dataset.try?null:t.dataset.try;sure='';refreshStage(true);render();return}
    var S=byId(t.dataset.s);if(!S)return;
    if(t.dataset.ask){var id=t.dataset.ask;if(sure!==S.id+'|'+id){sure=S.id+'|'+id;render();return}sure='';if(S.buy(id)){if(S.id==='vestiaire'){tryOn=null}}render();refreshStage(true);return}
    if(t.dataset.eq){sure='';S.equip(t.dataset.eq);try{PP.sfx&&PP.sfx.play('pickup')}catch(_){}if(S.id==='vestiaire')tryOn=null;render();refreshStage(true);return}
    if(t.dataset.off){sure='';if(S.unequip)S.unequip(t.dataset.off);render();refreshStage(false)}});
  document.addEventListener('pp-zg',function(){if(PP.cur()==='boutique'){var b=$('bq-coins');if(b)b.textContent=fmt(coins())}});

  /* ---------- onglet « Boutique » dans la barre, juste après le Classement ---------- */
  var ICO='<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/></svg>';
  function nav(){var n=document.querySelector('header nav');if(!n||n.querySelector('[data-go="boutique"]'))return;
    var b=document.createElement('button');b.type='button';b.dataset.go='boutique';b.id='nav-shop';b.innerHTML=ICO+'<span class="nl">Boutique</span>';
    var after=n.querySelector('[data-go="classement"]')||n.querySelector('[data-go="menu"]');n.insertBefore(b,after?after.nextSibling:n.firstChild);document.body.classList.add('pp-shopnav')}
  nav();document.addEventListener('pp-navready',function(){setTimeout(nav,0)});setTimeout(nav,0);

  PP.games.boutique={open:function(){sure='';tryOn=null;var moi=JSON.stringify(PP.perso&&PP.perso.get());if(moi!==icMoi){IC={};icMoi=moi}render();if(stg)stg.set(preview())}};
  PP.shop={open:function(t){tab=t||'tout';PP.go('boutique')},sections:secs};
})();

/* Pixel Pause — la Boutique centrale (v2).
   Une seule page qui regroupe ce qui s'achète pour tous les jeux + le vestiaire du perso.
   Même monnaie (zgegcoins, PP.store('zg')) et même inventaire que dans les jeux : chaque rayon lit et écrit
   exactement la sauvegarde du jeu (kt-skins, ft-shoes, ar-bows, tennis-shop, bk-save, esc-gear, garde-robe).
   Les jeux n'ont plus de boutique à eux : on achète et on équipe ici, le jeu lit la sauvegarde. Tout est sauvegardé sur le compte comme le reste. */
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
  function mat(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.45},o||{}))}
  function piece(g,geo,m,x,y,z,rz){var o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);if(rz)o.rotation.z=rz;g.add(o);return o}
  function photo(f,o){if(!window.THREE||!PP.perso||!PP.perso.photo)return '';try{return img(PP.perso.photo(f(),o))}catch(e){console.error(e);return ''}}
  function icArc(b){return photo(function(){var A=PP.archBows,g=new THREE.Group(),a=A.mesh(b),f=A.fleche(b);a.rotation.y=Math.PI/2;f.rotation.y=Math.PI/2;f.position.set(.22,.02,.04);g.add(a);g.add(f);a.traverse(function(m){if(m.isLine)m.material.color.setHex(b.str)});return g},{ry:-.35,rz:-.5,marge:1.05})}
  function icRaquette(r){return photo(function(){var g=new THREE.Group(),c=mat(r.f,{emissive:r.em||0,emissiveIntensity:.8,roughness:.3}),s=mat(r.s),n=mat(0x17120e,{roughness:.8}),i;
    var h=piece(g,new THREE.TorusGeometry(.5,.052,10,44),c,0,.95);h.scale.y=1.28;
    for(i=-5;i<=5;i++){var u=i/6,l=Math.sqrt(1-u*u);piece(g,new THREE.BoxGeometry(.009,l*1.24,.009),s,u*.5,.95);piece(g,new THREE.BoxGeometry(l*.97,.009,.009),s,0,.95+u*.62)}
    [-1,1].forEach(function(k){piece(g,new THREE.CylinderGeometry(.035,.04,.5,8),c,k*.15,.2,0,-k*.62)});piece(g,new THREE.CylinderGeometry(.05,.05,.3,10),c,0,-.12);piece(g,new THREE.CylinderGeometry(.062,.07,.6,12),n,0,-.5);
    for(i=0;i<7;i++)piece(g,new THREE.TorusGeometry(.066,.009,6,16),mat(0x4a4a52),0,-.24-i*.085).rotation.set(Math.PI/2+.25,0,0);return g},{ry:-.35,rz:-.6,marge:1.04})}
  function icBalle(b){return photo(function(){var g=new THREE.Group(),m;if(b.rb){var c=document.createElement('canvas');c.width=128;c.height=8;var x=c.getContext('2d'),q=x.createLinearGradient(0,0,128,0);['#e2361b','#f3c623','#3fe09a','#3fa9ff','#b565ff','#e2361b'].forEach(function(k,i){q.addColorStop(i/5,k)});x.fillStyle=q;x.fillRect(0,0,128,8);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;m=mat(0xffffff,{map:t,roughness:.8})}
    else m=mat(b.c,{roughness:.85,emissive:b.em||0,emissiveIntensity:.7});piece(g,new THREE.SphereGeometry(.5,40,28),m);
    var p=[];for(var i=0;i<72;i++){var a=i/72*Math.PI*2;p.push(new THREE.Vector3(.75*Math.cos(a)+.25*Math.cos(3*a),.75*Math.sin(a)-.25*Math.sin(3*a),Math.sqrt(.75)*Math.sin(2*a)).multiplyScalar(.502))}
    piece(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,true),140,.016,6,true),mat(0xffffff));
    if(b.tr)for(i=1;i<5;i++)piece(g,new THREE.SphereGeometry(.42-i*.07,20,14),new THREE.MeshBasicMaterial({color:b.c,transparent:true,opacity:.42-i*.085,depthWrite:false}),-.24*i,-.13*i,-.3*i);return g},{ry:.35,rx:.3,marge:1.2})}
  function icClub(c){return photo(function(){var g=new THREE.Group();g.add(PP.golfClubs.mesh(c));return g},{ry:-.5,rz:-.55,marge:1.05})}
  function svgKart(c){var col=hex(c);return '<svg viewBox="0 0 64 64"><path d="M8 40l6-12h22l8 6h12v6z" fill="'+col+'" stroke="#141210" stroke-width="2.5" stroke-linejoin="round"/><circle cx="18" cy="42" r="6" fill="#141210"/><circle cx="48" cy="42" r="6" fill="#141210"/><circle cx="26" cy="22" r="5" fill="#f1ece2" stroke="#141210" stroke-width="2"/></svg>'}
  function svgShoe(c){var col=hex(c);return '<svg viewBox="0 0 64 64"><path d="M8 40V24h14l6 8 22 3c6 1 8 4 8 9H8z" fill="'+col+'" stroke="#141210" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 44h50" stroke="#141210" stroke-width="4"/><path d="M14 48v4M24 48v4M36 48v4M48 48v4" stroke="#141210" stroke-width="3"/></svg>'}
  /* vignette 3D : ton perso avec l'article, cadré sur ce qui change */
  var VUES={acc:'hat',lunettes:'head',hair:'head',back:'back',shoe:'feet',aura:'full',ami:'ami',danse:'full'};
  function persoThumb(it){return img(PP.perso.vignette(Object.assign({},PP.perso.get(),porte(it)),VUES[it.k]||'body',it.k==='danse'?{em:it.v}:null))}
  var GENRE={acc:'Chapeau',lunettes:'Lunettes',hair:'Cheveux',back:'Dos',shoe:'Chaussures',aura:'Aura',ami:'Compagnon',danse:'Animation',motif:'Motif',top:'Haut',cou:'Cou'};
  /* skins des mini-jeux : une petite forme par jeu, aux couleurs du skin */
  function forme(id,i){var c=i.c,d=i.v2!=null?hex(i.v2):'#f1ece2',g='<radialGradient id="bg'+id+i.id+'" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>',o='url(#bg'+id+i.id+')';
    var p={mjpompiers:'M8 44V24h28v-8h12l8 14v14z',mjgrenouille:'M12 42c0-14 8-20 20-20s20 6 20 20c0 6-40 6-40 0zM18 22a6 6 0 1 1 10-3M46 22a6 6 0 1 0-10-3',mjsurf:'M32 4c10 12 12 40 0 56-12-16-10-44 0-56z',m3boxe:'M22 10h20c4 12 4 34 0 46H22c-4-12-4-34 0-46z',m3ricochets:'M8 36c0-10 14-14 26-13s24 6 22 15-18 12-30 11S8 44 8 36z',mjbarbouille:'M14 20h36l-4 36H18z'}[id];
    var f=p?'<path d="'+p+'" fill="'+c+'"/><path d="'+p+'" fill="'+o+'"/>':'<circle cx="32" cy="32" r="22" fill="'+c+'"/><circle cx="32" cy="32" r="22" fill="'+o+'"/>',x='';
    if(id==='mjpompiers')x='<path d="M40 20h7l5 9H40z" fill="#cfe8f4"/><path d="M12 28h20M12 33h20" stroke="#f1ece2" stroke-width="2"/><circle cx="18" cy="46" r="6" fill="#17120e"/><circle cx="46" cy="46" r="6" fill="#17120e"/><path d="M38 12h6v4h-6z" fill="#3fa9ff"/>';
    if(id==='mjgrenouille')x='<circle cx="22" cy="18" r="6" fill="'+c+'"/><circle cx="42" cy="18" r="6" fill="'+c+'"/><circle cx="22" cy="17" r="3" fill="#17120e"/><circle cx="42" cy="17" r="3" fill="#17120e"/><path d="M22 35q10 6 20 0" fill="none" stroke="#17120e" stroke-width="2"/>';
    if(id==='mjsurf')x='<path d="M32 6v52" stroke="'+d+'" stroke-width="4"/><path d="M23 30h18" stroke="'+d+'" stroke-width="5"/>';
    if(id==='m3chamboule')x='<path d="M16 17c10 6 10 24 0 30M48 17c-10 6-10 24 0 30" fill="none" stroke="'+d+'" stroke-width="2.5"/>';
    if(id==='m3boxe')x='<path d="M26 10l6-8 6 8" fill="none" stroke="#6a645a" stroke-width="2"/><path d="M20 24h24M20 42h24" stroke="#f1ece2" stroke-width="2.5"/>';
    if(id==='mjbarbouille')x='<ellipse cx="32" cy="20" rx="18" ry="5" fill="#f1ece2"/><ellipse cx="32" cy="20" rx="14" ry="3.4" fill="'+c+'"/><path d="M18 20c0 14 5 8 5 18" stroke="'+c+'" stroke-width="5" fill="none"/>';
    return '<svg viewBox="0 0 64 64"><defs>'+g+'</defs>'+f+x+'</svg>'}
  function icMini(k,i){if(i.o)return img(PP.perso.vignette(Object.assign({},PP.perso.get(),i.o),'full'));if(k==='amb')return '<img class="bq-ph" src="'+PP_MINIATURE('m3volley')+'" alt="" style="filter:'+(i.f||'none')+'">';
    if(k==='cadre')return '<span class="av-sw bq-cadre" data-t="cadre" data-cadre="'+i.id+'" style="--cad:'+i.c+'"><img src="'+PP_MINIATURE('m3volley')+'" alt=""></span>';
    if(k==='fete'){var h='';for(var n=0;n<16;n++)h+='<text x="'+(6+(n*37)%54)+'" y="'+(12+(n*23)%50)+'" font-size="'+(9+n%3*3)+'" fill="'+i.c[n%i.c.length]+'" transform="rotate('+(n*31%50-25)+' '+(6+(n*37)%54)+' '+(12+(n*23)%50)+')">'+(i.t||'■')+'</text>';return '<svg viewBox="0 0 64 64">'+h+'</svg>'}
    if(i.id==='0'&&k!=='amb'&&i.n==='Mon perso')return img(PP.perso.vignette(PP.perso.get(),'full'));return forme(k.slice(2),i)}
  function svgSoldat(k){var r=function(a,f){f=f||1;return 'rgb('+a.map(function(v){return Math.round(Math.min(1,v*f)*255)}).join(',')+')'},c=r(k.c),d=r(k.c,.7),e=r(k.eye);
    if(k.fx==='arc')c='url(#shg)';
    return '<svg viewBox="0 0 64 64"><defs><linearGradient id="shg" x1="0" x2="1"><stop offset="0" stop-color="#e2361b"/><stop offset=".33" stop-color="#e8b923"/><stop offset=".66" stop-color="#2ecc71"/><stop offset="1" stop-color="#3a6ad8"/></linearGradient></defs><g opacity="'+(k.a?.55:1)+'">'+
      '<rect x="20" y="30" width="24" height="20" rx="3" fill="'+c+'" stroke="#141210" stroke-width="2.5"/><rect x="22" y="50" width="7" height="8" fill="'+d+'" stroke="#141210" stroke-width="2"/><rect x="35" y="50" width="7" height="8" fill="'+d+'" stroke="#141210" stroke-width="2"/>'+
      '<rect x="18" y="10" width="28" height="22" rx="6" fill="'+c+'" stroke="#141210" stroke-width="2.5"/><rect x="28" y="17" width="16" height="8" rx="2" fill="'+e+'" stroke="#141210" stroke-width="2"/>'+
      '<rect x="40" y="36" width="18" height="6" fill="#141210"/></g></svg>'}
  function img(u){return u?'<img src="'+u+'" alt="">':''}

  /* améliorations du basket : cible, panier de loin, main qui tient, saut */
  function ame(h){return '<svg viewBox="0 0 64 64" fill="none" stroke="#141210" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+h+'</svg>'}
  var AME={prec:ame('<circle cx="30" cy="34" r="22" fill="#fbf8f2"/><circle cx="30" cy="34" r="14" fill="#e2361b"/><circle cx="30" cy="34" r="6" fill="#fbf8f2"/><path d="M30 34L54 10M46 10h8v8"/>'),
    pow:ame('<path d="M44 14h14v18H44z" fill="#fbf8f2"/><path d="M42 32h12l-2 10h-8z" fill="#fbf8f2"/><path d="M40 32h16" stroke="#e2361b"/><path d="M10 52C14 20 30 10 44 26" stroke-dasharray="1 7"/><circle cx="10" cy="52" r="7" fill="#e8812a"/>'),
    grip:ame('<circle cx="34" cy="22" r="14" fill="#e8812a"/><path d="M20 22h28M34 8v28"/><path d="M10 34c4 0 7 6 12 8h22c4 0 4 6 0 6H30h18c5 0 9-6 10-9M10 54h30c6 0 12-4 16-10" fill="none"/>'),
    jump:ame('<path d="M14 56h36" stroke="#e2361b"/><path d="M22 48c2-6 16-6 20 0-1 4-19 4-20 0z" fill="#e8b923"/><path d="M32 36V10M22 20l10-10 10 10"/>')};

  /* ---------- les rayons : chacun lit et écrit la sauvegarde de son jeu ----------
     item = {id, n, d, p (prix), r (rareté), own, on (équipé), icon(), lvl/max pour les améliorations} */
  var RAR={c:'Classique',e:'Épique',l:'Légendaire',m:'Mythique'};
  var SECTIONS=[
    {id:'vestiaire',tab:'Vestiaire',n:'Vestiaire',sub:'Vêtements, effets et animations pour ton perso',game:'perso',play:'Mon perso',img:'',
      ok:function(){return !!(PP.perso&&PP.perso.premium)},
      items:function(){var P=PP.perso,me=P.get(),o=P.garde();return Object.keys(P.premium).map(function(id){var it=P.premium[id],p=P.prix(id);return {id:id,k:it.k,t:GENRE[it.k],n:it.n,d:it.d,p:p,p0:p<it.p?it.p:0,r:it.r,don:it.don,own:o.indexOf(id)>=0,on:me[it.k]===it.v&&o.indexOf(id)>=0,icon:function(){return persoThumb(it)}}})},
      equip:function(id){PP.perso.set(Object.assign({},PP.perso.get(),porte(PP.perso.premium[id])))},
      unequip:function(id){var it=PP.perso.premium[id],a=PP.perso.get();a[it.k]=PP.perso.DEF[it.k];PP.perso.set(a)}},
    {id:'mini',tab:'Mini-jeux',n:'Mini-jeux',sub:'Tenues, ambiances, cadres et fêtes de victoire',img:'mini/t/m3volley.jpg?v=10',
      ok:function(){return !!PP.avShop},
      items:function(ray){var A=PP.avShop,out=[];A.rayons().forEach(function(r){if(ray&&r.id!==ray)return;r.l.forEach(function(g){var w=A.worn(g.k,g.l);g.l.forEach(function(i){
        out.push({id:g.k+'>'+i.id,n:i.n,d:ray?'':r.n,t:g.k==='amb'||g.k==='cadre'||g.k==='fete'?g.n:'',p:i.p,r:!i.p?'':i.p<200?'c':i.p<400?'e':'l',own:A.owns(g.k,i),on:w===i.id,icon:function(){return icMini(g.k,i)}})})})});return out},
      buy:function(id){var x=miniIt(id);return !!x&&PP.avShop.buy(x.k,x.i)},equip:function(id){var x=miniIt(id);if(x)PP.avShop.equip(x.k,x.i)}},
    {id:'kart',tab:'Pixel Kart',n:'Garage Pixel Kart',sub:'Skins de kart',game:'kart',play:'Jouer à Pixel Kart',img:'thumb-kart.jpg?v=61',
      ok:function(){return !!(PP.ktSkins&&PP.ktSkins.buy)},
      items:function(){var K=PP.ktSkins,eq=K.equipped();return K.list.filter(function(s){return s.r!=='m'||K.owns(s.id)}).map(function(s){return {id:s.id,n:s.n,d:s.d||'',p:K.price[s.r],r:s.r,own:K.owns(s.id),on:eq===s.id,icon:function(){var u='';try{u=PP.ktThumb?PP.ktThumb(s.id):''}catch(e){}return u?img(u):svgKart(s.c)}}})},
      buy:function(id){var K=PP.ktSkins;return K.buy(id)},equip:function(id){PP.ktSkins.equip(id)},unequip:function(){PP.ktSkins.equip('')}},
    {id:'foot',tab:'Foot 2v2',n:'Vestiaire Foot 2v2',sub:'Crampons',game:'foot',play:'Jouer au Foot 2v2',img:'thumb-foot.jpg?v=60',
      ok:function(){return !!(PP.ftShoes&&PP.ftShoes.buy)},
      items:function(){var F=PP.ftShoes,eq=F.equipped();return F.list.filter(function(s){return s.r!=='m'||F.owns(s.id)}).map(function(s){return {id:s.id,n:s.n,d:s.d||'',p:F.price[s.r],r:s.r,own:F.owns(s.id),on:eq===s.id,icon:function(){var u='';try{u=F.thumb(s.id)}catch(e){}return u?img(u):svgShoe(s.c)}}})},
      buy:function(id){return PP.ftShoes.buy(id)},equip:function(id){PP.ftShoes.equip(id)},unequip:function(){PP.ftShoes.equip('')}},
    {id:'arch',tab:'Tir à l\'arc',n:'Boutique d\'arcs',sub:'Tir à l\'arc 3D',game:'arch',play:'Jouer au Tir à l\'arc',img:'thumb-arch.jpg?v=60',
      ok:function(){return !!(PP.archBows&&PP.archBows.list)},
      items:function(){var o=bows(),eq=o.e||'';return PP.archBows.list.map(function(b){return {id:b.id||'_base',n:b.n,d:b.d,p:b.p,r:!b.p?'':b.p<500?'c':b.p<1500?'e':'l',own:!b.id||o.o.indexOf(b.id)>=0,on:eq===b.id,icon:function(){return icArc(b)}}})},
      buy:function(id){var b=PP.archBows.list.filter(function(x){return x.id===id})[0];if(!b||!pay(b.p))return false;var o=bows();if(o.o.indexOf(id)<0)o.o.push(id);o.e=id;PP.text('ar-bows',JSON.stringify({o:o.o,e:o.e}));ok(b.n+' acheté (−'+fmt(b.p)+' zgegcoins) et équipé !');return true},
      equip:function(id){var o=bows();o.e=id==='_base'?'':id;PP.text('ar-bows',JSON.stringify({o:o.o,e:o.e}))}},
    {id:'golf',tab:'Mini-golf',n:'Clubs de golf',sub:'Mini-golf 3D · clubs',game:'golf',play:'Jouer au Mini-golf',img:'thumb-golf.jpg?v=60',
      ok:function(){return !!(PP.golfClubs&&PP.golfClubs.list)},
      items:function(){var o=clubs(),eq=o.e||'';return PP.golfClubs.list.map(function(b){return {id:b.id||'_base',n:b.n,d:b.d,p:b.p,r:!b.p?'':b.p<500?'c':b.p<1500?'e':'l',own:!b.id||o.o.indexOf(b.id)>=0,on:eq===b.id,icon:function(){return icClub(b)}}})},
      buy:function(id){var b=PP.golfClubs.list.filter(function(x){return x.id===id})[0];if(!b||!pay(b.p))return false;var o=clubs();if(o.o.indexOf(id)<0)o.o.push(id);PP.text('gf-clubs',JSON.stringify({o:o.o,e:id}));ok(b.n+' acheté (−'+fmt(b.p)+' zgegcoins) et équipé !');return true},
      equip:function(id){var o=clubs();PP.text('gf-clubs',JSON.stringify({o:o.o,e:id==='_base'?'':id}))}},
    /* apparaît quand debouche.js expose ses voitures (PP.dbGarage) */
    {id:'debouche',tab:'Débouche-moi',n:'Garage Débouche-moi',sub:'Voitures',game:'debouche',play:'Jouer à Débouche-moi',img:'thumb-debouche.jpg?v=14',
      ok:function(){return !!(PP.dbGarage&&PP.dbGarage.list)},
      items:function(){var G=PP.dbGarage,eq=G.equipped();return G.list.map(function(c){return {id:c.id,n:c.n,d:c.d||'',p:c.p||0,r:!c.p?'':c.p<300?'c':c.p<800?'e':'l',own:!c.p||G.owns(c.id),on:eq===c.id,icon:function(){return G.icon(c.id)}}})},
      buy:function(id){return PP.dbGarage.buy(id)},equip:function(id){PP.dbGarage.equip(id)}},
    {id:'tennis',tab:'Tennis',n:'Boutique du parc',sub:'Tennis 3D · raquettes et balles',game:'tennis',play:'Jouer au Tennis',img:'thumb-tennis.jpg?v=60',
      ok:function(){return !!PP.tennisShop},
      items:function(){var S=PP.tennisShop,o=tshop(),out=[];
        S.rackets.forEach(function(r){out.push({id:'r-'+r.id,n:r.n,d:'Raquette',p:S.price[r.r]||0,r:r.r,own:r.id==='base'||o.o.indexOf('r-'+r.id)>=0,on:o.r===r.id,icon:function(){return icRaquette(r)}})});
        S.balls.forEach(function(b){out.push({id:'b-'+b.id,n:b.n,d:'Balle'+(b.tr?' avec traînée':''),p:S.price[b.r]||0,r:b.r,own:b.id==='base'||o.o.indexOf('b-'+b.id)>=0,on:o.b===b.id,icon:function(){return icBalle(b)}})});return out},
      buy:function(id){var S=PP.tennisShop,L=id[0]==='r'?S.rackets:S.balls,it=L.filter(function(x){return x.id===id.slice(2)})[0];if(!it)return false;var p=S.price[it.r]||0;if(!pay(p))return false;var o=tshop();if(o.o.indexOf(id)<0)o.o.push(id);if(id[0]==='r')o.r=it.id;else o.b=it.id;PP.text('tennis-shop',JSON.stringify({o:o.o,r:o.r,b:o.b}));ok(it.n+' : achetée et équipée (−'+fmt(p)+' zgegcoins)');return true},
      equip:function(id){var o=tshop();if(id[0]==='r')o.r=id.slice(2);else o.b=id.slice(2);PP.text('tennis-shop',JSON.stringify({o:o.o,r:o.r,b:o.b}))}},
    {id:'hoops',tab:'Basket',n:'Boutique du ballon',sub:'Basket 3D · ballons et améliorations',game:'hoops',play:'Jouer au Basket 3D',img:'thumb-hoops.jpg?v=60',
      ok:function(){return !!PP.bkShop},
      items:function(){var B=PP.bkShop,o=bks(),out=[];
        B.balls.forEach(function(b){out.push({id:b.id,n:b.n,d:b.trail?'Ballon avec traînée':'Ballon',p:b.p,r:!b.p?'':b.p<400?'c':b.p<1000?'e':'l',own:b.p===0||o.o.indexOf(b.id)>=0,on:o.e===b.id,icon:function(){var u='';try{u=B.icon(b.id)}catch(e){}return img(u)}})});
        B.ups.forEach(function(u){var l=Math.max(0,Math.min(3,+o.u[u.id]||0));out.push({id:'up-'+u.id,n:u.n,d:u.d,p:l<3?u.p[l]:0,lvl:l,max:3,icon:function(){return AME[u.id]||AME.jump}})});return out},
      buy:function(id){var B=PP.bkShop,o=bks();if(id.indexOf('up-')===0){var u=B.ups.filter(function(x){return 'up-'+x.id===id})[0],l=+o.u[u.id]||0;if(l>=3||!pay(u.p[l]))return false;o.u[u.id]=l+1;PP.text('bk-save',JSON.stringify(o));ok(u.n+' niveau '+(l+1)+' ! (−'+fmt(u.p[l])+' zgegcoins)');return true}
        var b=B.balls.filter(function(x){return x.id===id})[0];if(!b||!pay(b.p))return false;if(o.o.indexOf(id)<0)o.o.push(id);o.e=id;PP.text('bk-save',JSON.stringify(o));ok(b.n+' acheté et équipé ! (−'+fmt(b.p)+' zgegcoins)');return true},
      equip:function(id){var o=bks();o.e=id;PP.text('bk-save',JSON.stringify(o))}},
    {id:'shuggers',tab:'Space Huggers',n:'Armurerie Space Huggers',sub:'Skins de soldat',game:'shuggers',play:'Jouer à Space Huggers',img:'thumb-shuggers.jpg?v=10',
      ok:function(){return !!(PP.shSkins&&PP.shSkins.buy)},
      items:function(){var S=PP.shSkins,eq=S.equipped();return S.list.map(function(s){return {id:s.id,n:s.n,d:s.d,p:S.prix(s),r:s.r,own:S.owns(s.id),on:eq===s.id,icon:function(){var u=S.apercu(s.id);return u?'<img class="bq-pix" src="'+u+'" alt="">':svgSoldat(S.couleurs(s.id))}}})},
      buy:function(id){return PP.shSkins.buy(id)},equip:function(id){PP.shSkins.equip(id)}},
    {id:'escalade',tab:'Escalade',n:'Boutique du grimpeur',sub:'Escalade 3D · équipement',game:'escalade',play:'Jouer à l\'Escalade',img:'thumb-escalade.jpg?v=60',
      ok:function(){return !!(PP.escalade&&PP.escalade.GEAR)},
      items:function(){var g=PP.escalade.gear();return PP.escalade.GEAR.map(function(it){var l=g[it.k]|0;return {id:it.k,n:it.n,d:l<3?it.d[l]:'Niveau max : '+it.d[2],p:l<3?it.p[l]:0,lvl:l,max:3,icon:function(){return '<span class="bq-emo">'+it.ic+'</span>'}}})},
      buy:function(k){var it=PP.escalade.GEAR.filter(function(x){return x.k===k})[0],g=PP.escalade.gear(),l=g[k]|0;if(!it||l>=3||!pay(it.p[l]))return false;g[k]=l+1;PP.text('esc-gear',JSON.stringify(g));ok(it.n+' niveau '+(l+1)+' ! (−'+fmt(it.p[l])+' zgegcoins)');return true}}
  ];
  function miniIt(id){var p=id.split('>'),x=null;PP.avShop.rayons().forEach(function(r){r.l.forEach(function(g){if(g.k===p[0])g.l.forEach(function(i){if(i.id===p[1])x={k:p[0],i:i}})})});return x}
  function bows(){var o=J('ar-bows');if(!Array.isArray(o.o))o.o=[];return o}
  function clubs(){var o=J('gf-clubs');if(!Array.isArray(o.o))o.o=[];return o}
  function tshop(){var o=J('tennis-shop');if(!Array.isArray(o.o))o.o=[];if(!o.r)o.r='base';if(!o.b)o.b='base';return o}
  function bks(){var o=J('bk-save');if(!Array.isArray(o.o))o.o=[];if(!o.u||typeof o.u!=='object')o.u={};if(!o.e)o.e='b-base';return o}
  function secs(){return SECTIONS.filter(function(s){try{return s.ok()}catch(e){return false}})}
  function byId(id){return SECTIONS.filter(function(s){return s.id===id})[0]}

  /* ---------- la page ----------
     Trois morceaux : la cabine (ton perso en grand, avec ce que tu essaies), le rayon ouvert à côté, et la suite en dessous.
     Un clic ne redessine que les cartes qui changent : rien ne saute, le perso continue de bouger. */
  var view=document.createElement('section');view.className='view';view.id='v-boutique';
  view.innerHTML='<div class="bq-wrap"><div class="bq-head"><div><h2 class="bq-title">La boutique<span>.</span></h2>'+
    '<p class="bq-lead">Tout ce qui s\'achète pour les jeux, au même endroit. Essaie ce que tu veux, c\'est gratuit : tu ne paies que ce que tu gardes.</p></div>'+
    '<div class="cl-wallet bq-wallet"><div class="cl-bal">'+COIN+'<b id="bq-coins">0</b><span>zgegcoins</span></div><p class="cl-shop"><a href="#classement" data-go="classement">Comment en gagner →</a><br><a href="#soutien" data-go="soutien">En recevoir en soutenant le jeu →</a></p></div></div>'+
    '<nav class="bq-tabs" id="bq-tabs" aria-label="Rayons"></nav>'+
    '<div class="bq-lay" id="bq-lay"><aside class="bq-cab" aria-label="Cabine d\'essayage"><div class="bq-stage"><canvas id="bq-cv" aria-label="Ton perso"></canvas>'+
      '<div class="bq-vues"><button type="button" data-vue="body" class="on">En pied</button><button type="button" data-vue="head">Visage</button><button type="button" data-vue="back">Dos</button><button type="button" data-anim title="Jouer son animation" aria-label="Jouer son animation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg></button></div></div>'+
      '<div class="bq-pan" id="bq-pan" aria-live="polite"></div></aside><div id="bq-body"></div></div><div id="bq-suite"></div></div>';
  (document.querySelector('main')||document.body).appendChild(view);

  var tab='tout',filtre='tout',rayon='partout',sure='',sureT=0,stg=null,vue='body';
  /* ce qu'on essaie : essai = réglages posés par-dessus le perso, lot = la tenue complète dont ils viennent (elle donne droit à la remise) */
  var essai={},lot=null,REM=.2;
  function P(){return PP.perso}
  function porte(it){var o={};o[it.k]=it.v;if(it.k==='motif'||it.k==='top')o.veste='aucune';if(it.k==='hair')o.acc='aucun';return o}
  function preview(){return Object.assign({},P().get(),essai)}
  function essaye(id){var it=P().premium[id];return !!it&&essai[it.k]===it.v}
  function panier(){return Object.keys(essai).map(function(k){return P().premium[k+':'+essai[k]]}).filter(Boolean)}
  function lotDe(t){return Object.keys(t.av).map(function(k){return P().premium[k+':'+t.av[k]]}).filter(Boolean).map(function(it){return it.id})}
  function tenue(id){return P().tenues.filter(function(t){return t.id===id})[0]}
  function total(){var ids=panier().map(function(i){return i.id}),t=lot&&tenue(lot);if(!t)return {p:P().prixLot(ids,0),av:P().prixLot(ids,0)};var L=lotDe(t),r=ids.filter(function(i){return L.indexOf(i)<0});
    return {p:P().prixLot(L,REM)+P().prixLot(r,0),av:P().prixLot(ids,0)}}
  function essayer(id){var it=P().premium[id];if(!it)return;
    if(essaye(id)){delete essai[it.k];if(it.k==='motif'||it.k==='top'){if(!lot)delete essai.veste}}else Object.assign(essai,porte(it));
    if(lot&&lotDe(tenue(lot)).some(function(i){return !essaye(i)}))lot=null;
    if(!panier().length)essai={};montre(it.k,it.v)}
  function vider(){essai={};lot=null}
  function cadre(f){vue=f;if(stg){stg.focus(f==='head'||f==='feet'?f:'body');stg.turn(f==='back'?.2:Math.PI+.35)}[].forEach.call(view.querySelectorAll('[data-vue]'),function(b){b.classList.toggle('on',b.dataset.vue===f)})}
  function montre(k,v){if(stg)stg.set(preview());cadre(k==='back'?'back':k==='acc'||k==='lunettes'||k==='hair'?'head':k==='shoe'?'feet':'body');if(stg&&k==='danse'&&v&&essai.danse===v)stg.play(v)}

  /* boutons d'achat : premier clic « Confirmer », deuxième clic on paie ; sans deuxième clic, le bouton revient tout seul */
  function achat(cle,p,mot,attr){var c=coins(),cf=sure===cle;return '<button type="button" class="buy'+(cf?' sure':'')+'" data-ask="'+esc(cle)+'"'+(attr||'')+(c<p?' disabled':'')+'>'+(cf?'Confirmer':c<p?'Il manque '+fmt(p-c):mot)+(c<p&&!cf?'':' <span class="bq-px">'+COIN+fmt(p)+'</span>')+'</button>'}
  function demande(cle){clearTimeout(sureT);if(sure===cle){sure='';return true}sure=cle;sureT=setTimeout(function(){sure='';maj()},4500);maj();return false}

  /* ---------- cartes ---------- */
  var HT={};
  function pose(cle,h){HT[cle]=h;return ouvre(h)}
  /* l'image d'une carte est notée ⟦clé⟧ : dessinée si on l'a déjà, sinon une place vide que l'observateur remplira */
  function ouvre(h){return h.replace(/⟦(.*?)⟧/g,function(_,k){return IC[k]!=null?IC[k]:'<span data-ic="'+esc(k)+'"></span>'})}
  function card(S,it){var cle=S.id+'|'+it.id,b,ves=S.id==='vestiaire',ess=ves&&essaye(it.id),tag='';
    FI[cle]=it.icon;
    if(it.max){b=it.lvl>=it.max?'<button type="button" disabled>Au max</button>':achat(cle,it.p,'Niveau '+(it.lvl+1))}
    else if(it.on)b=S.unequip&&it.p?'<button type="button" class="eq on" data-off="'+esc(cle)+'">'+(ves?'Porté':'Équipé')+' ✓</button>':'<button type="button" class="eq on" disabled>'+(ves?'Porté':'Équipé')+' ✓</button>';
    else if(it.own)b='<button type="button" class="eq" data-eq="'+esc(cle)+'">'+(ves?'Porter':'Équiper')+'</button>';
    else if(it.don)b='<button type="button" disabled>Cadeau de collection</button>';
    else b=achat(cle,it.p,'Acheter');
    if(it.p0&&!it.own)tag='<span class="bq-tag promo">−30 %</span>';else if(it.own&&!it.on&&it.p&&!it.max)tag='<span class="bq-tag moi">À toi</span>';
    var im='⟦'+cle+'⟧';
    return '<article class="bq-it'+(it.on?' is-on':'')+(ess?' is-try':'')+(it.r?' r-'+it.r:'')+'" data-c="'+esc(cle)+'">'+
      (ves&&!it.on?'<button type="button" class="bq-ic" data-try="'+esc(it.id)+'" aria-pressed="'+ess+'" aria-label="Essayer : '+esc(it.n)+'">'+im+'<span class="bq-ess">'+(ess?'Essayé ✓':'Essayer')+'</span></button>':'<div class="bq-ic">'+im+'</div>')+tag+
      '<div class="bq-tx"><span class="bq-rar">'+(it.max?'Amélioration':it.r?RAR[it.r]:it.p?'':'Offert')+(it.t?' · '+esc(it.t):'')+'</span><h4>'+esc(it.n)+'</h4><p>'+esc(it.d||'')+'</p></div>'+
      (it.max?'<div class="bq-lv">'+[0,1,2].map(function(j){return '<i'+(j<it.lvl?' class="on"':'')+'></i>'}).join('')+'</div>':'')+
      '<div class="bq-act">'+(it.p0&&!it.own?'<s>'+fmt(it.p0)+'</s>':'')+b+'</div></article>'}
  function carteTenue(t){var cle='tenue|'+t.id,L=lotDe(t),reste=L.filter(function(i){var it=P().premium[i];return !P().owns(it.k,it.v)}),p=P().prixLot(L,REM),av=P().prixLot(L,0),ess=lot===t.id,me=P().get(),on=!Object.keys(t.av).some(function(k){return me[k]!==t.av[k]});
    FI[cle]=function(){return img(P().vignette(Object.assign({},P().get(),t.av),'full'))};
    return '<article class="bq-te'+(ess?' is-try':'')+(on?' is-on':'')+'" data-c="'+cle+'"><button type="button" class="bq-ic" data-lot="'+t.id+'" aria-pressed="'+ess+'" aria-label="Essayer la tenue : '+esc(t.n)+'">⟦'+cle+'⟧<span class="bq-ess">'+(ess?'Essayé ✓':'Essayer')+'</span></button>'+(reste.length?'<span class="bq-tag promo">−20 %</span>':'<span class="bq-tag moi">À toi</span>')+
      '<div class="bq-tx"><h4>'+esc(t.n)+'</h4><p>'+esc(t.d)+'</p><p class="bq-dedans">'+L.map(function(i){var it=P().premium[i],o=P().owns(it.k,it.v);return '<span'+(o?' class="ok"':'')+'>'+esc(it.n)+'</span>'}).join('')+'</p></div>'+
      '<div class="bq-act">'+(reste.length?'<s>'+fmt(av)+'</s>'+achat(cle,p,'Tout prendre'):on?'<button type="button" class="eq on" disabled>Portée ✓</button>':'<button type="button" class="eq" data-met="'+t.id+'">Porter</button>')+'</div></article>'}

  /* les images 3D se dessinent une par une, seulement quand leur carte approche de l'écran */
  var IC={},FI={},icMoi='',att=[],enc=0,oeil=null;
  function guette(){var l=view.querySelectorAll('[data-ic]:not([data-vu])');if(!window.IntersectionObserver){[].forEach.call(l,function(e){e.dataset.vu=1;att.push(e)});suite();return}
    if(!oeil)oeil=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){oeil.unobserve(x.target);att.push(x.target)}});suite()},{rootMargin:'260px 0px'});
    [].forEach.call(l,function(e){e.dataset.vu=1;oeil.observe(e)})}
  function peins(){enc=0;var t0=performance.now();while(att.length&&performance.now()-t0<9){var e=att.shift(),k=e.dataset.ic;if(!e.isConnected)continue;if(IC[k]==null){try{IC[k]=FI[k]()}catch(x){console.error(x);IC[k]=''}}e.outerHTML=IC[k]}if(att.length)suite()}
  function suite(){if(enc||!att.length||PP.cur()!=='boutique')return;enc=1;if(window.requestIdleCallback)requestIdleCallback(peins,{timeout:90});else setTimeout(peins,24)}

  /* ---------- morceaux de page ---------- */
  function compte(S,L){var own=L.filter(function(x){return x.max?x.lvl>0:x.own&&x.p>0}).length,tot=L.filter(function(x){return x.max||(x.p>0&&!x.don)}).length;return '<b>'+own+' / '+tot+'</b>'+(L[0]&&L[0].max?'':' à toi')}
  function grille(S,L){return '<div class="bq-grid">'+L.map(function(it){return pose(S.id+'|'+it.id,card(S,it))}).join('')+'</div>'}
  /* tri : les pièces fortes d'abord dans les aperçus, du moins cher au plus cher dans un rayon ouvert */
  function apercu(L,n){var l=L.filter(function(x){return !x.on&&!x.own&&x.p});if(l.length<n)l=l.concat(L.filter(function(x){return l.indexOf(x)<0}));return l.slice().sort(function(a,b){return b.p-a.p}).slice(0,n)}
  function range(L){return L.map(function(x,i){return [x.max?1:0,L[0].id.slice(0,2)==='r-'&&x.id[0]==='b'?1:0,x.p,i,x]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3]}).map(function(x){return x[4]})}
  function section(S,n){var L=S.items(),l=n?apercu(L,n):range(L);
    return '<section class="bq-sec" data-sec="'+S.id+'"><div class="bq-sh">'+(S.img&&!n?'<img src="'+S.img+'" alt="" loading="lazy">':'')+
      '<div><h3>'+esc(S.n)+'</h3><p>'+esc(S.sub)+' · <span data-nb="'+S.id+'">'+compte(S,L)+'</span></p></div>'+
      (n?'<button type="button" class="ghost mini bq-play" data-tab="'+S.id+'">Voir les '+L.length+' →</button>':S.game?'<button type="button" class="ghost mini bq-play" data-go="'+S.game+'">'+esc(S.play)+' →</button>':'')+'</div>'+grille(S,l)+'</section>'}
  function collec(){var c=P().collection(),nb=c.paliers.length,av=0;c.paliers.some(function(p,i){var d=i?c.paliers[i-1].n:0;if(c.n>=p.n){av=i+1;return false}av=i+(c.n-d)/(p.n-d);return true});
    return '<div class="bq-col-t"><b>Ta collection</b><span>'+c.n+' vêtement'+(c.n>1?'s':'')+' sur '+c.tot+'</span></div><div class="bq-col-b"><i style="width:'+av/nb*100+'%"></i>'+
      c.paliers.map(function(p,i){var ok=c.n>=p.n,gain=p.z?COIN+fmt(p.z):esc(P().premium[p.id].n);return '<span class="bq-pal'+(p.pris?' pris':ok?' ok':'')+'" style="left:'+(i+1)/nb*100+'%">'+(ok&&!p.pris?'<button type="button" data-cad="'+p.n+'">Ouvrir : '+gain+'</button>':'<em>'+gain+'</em>')+'<small>'+(p.pris?'reçu':p.n+' pièces')+'</small></span>'}).join('')+'</div>'}
  function reste(){var d=new Date(),m=1440-d.getHours()*60-d.getMinutes();return m>=60?Math.floor(m/60)+' h '+('0'+m%60).slice(-2):m+' min'}
  var FILTRES=[['tout','Tout'],['tenues','Tenues complètes'],['acc','Chapeaux',['acc']],['haut','Hauts et motifs',['top','motif']],['back','Dos',['back']],['lunettes','Lunettes',['lunettes']],['cou','Cou',['cou']],['shoe','Chaussures',['shoe']],['hair','Cheveux',['hair']],['aura','Auras',['aura']],['ami','Compagnons',['ami']],['danse','Animations',['danse']],['moi','À moi']];
  function vestiaire(S){var L=S.items().sort(function(a,b){return (a.don?1:0)-(b.don?1:0)||a.p-b.p}),f=FILTRES.filter(function(x){return x[0]===filtre})[0]||FILTRES[0];
    var l=f[2]?L.filter(function(x){return f[2].indexOf(x.k)>=0}):f[0]==='moi'?L.filter(function(x){return x.own}):L;
    return '<div class="bq-colec" id="bq-colec">'+collec()+'</div><div class="bq-fil" role="group" aria-label="Trier le vestiaire">'+FILTRES.map(function(x){return '<button type="button" data-fil="'+x[0]+'" class="'+(x===f?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>'+
      (f[0]==='tenues'?'<div class="bq-tgrid">'+tenues()+'</div>':l.length?grille(S,l):'<p class="bq-vide">Rien ici pour l\'instant. Essaie une tenue à gauche, elle est gratuite tant que tu ne l\'achètes pas.</p>')}
  function tenues(){return P().tenues.map(function(t){return pose('tenue|'+t.id,carteTenue(t))}).join('')}
  function une(S){var of=P().offres(),L=S.items().filter(function(x){return of.indexOf(x.id)>=0});
    return '<section class="bq-sec"><div class="bq-sh"><div><h3>Offres du jour</h3><p>Moins chers jusqu\'à minuit, encore <span id="bq-reste">'+reste()+'</span></p></div></div><div class="bq-grid bq-offres">'+L.map(function(it){return pose(S.id+'|'+it.id,card(S,it))}).join('')+'</div></section>'+
      '<section class="bq-sec"><div class="bq-sh"><div><h3>Tenues complètes</h3><p>Des pieds à la tête, moins cher que pièce par pièce</p></div></div><div class="bq-tgrid">'+tenues()+'</div></section>'}
  function mini(S){var R=PP.avShop.rayons(),r=R.filter(function(x){return x.id===rayon})[0]||R[0],L=S.items(r.id);
    return '<section class="bq-sec" data-sec="mini"><div class="bq-sh"><img src="'+(r.id==='partout'?S.img:PP_MINIATURE(r.id))+'" alt="" loading="lazy"><div><h3>'+esc(r.n)+'</h3><p>'+esc(r.d)+'</p></div>'+(r.id==='partout'?'':'<button type="button" class="ghost mini bq-play" data-go="'+r.id+'">Jouer à '+esc(r.jeu)+' →</button>')+'</div>'+
      '<div class="bq-fil">'+R.map(function(x){return '<button type="button" data-ray="'+x.id+'" class="'+(x===r?'on':'')+'">'+esc(x.n)+'</button>'}).join('')+'</div>'+grille(S,L)+'</section>'}

  function panneau(){var l=panier(),h;if(!l.length){h='<h3>Ta cabine</h3><p>Touche une image pour l\'essayer sur ton perso. Tu peux en mettre plusieurs à la fois.</p><button type="button" class="ghost mini" data-go="perso">Changer mon perso →</button>'}
    else{var t=total(),t0=lot&&tenue(lot),aPayer=l.filter(function(i){return !P().owns(i.k,i.v)});
      h='<h3>'+(t0?esc(t0.n):l.length>1?l.length+' articles essayés':esc(l[0].n))+'</h3><ul>'+l.map(function(i){var o=P().owns(i.k,i.v);return '<li><span>'+esc(i.n)+'</span><i>'+(o?'à toi':i.don?'cadeau':fmt(P().prix(i.id)))+'</i><button type="button" data-ote="'+esc(i.id)+'" aria-label="Enlever '+esc(i.n)+'">×</button></li>'}).join('')+'</ul>'+
        '<div class="bq-tot">'+(aPayer.some(function(i){return i.don})?'<p>L\'aura Légende se gagne avec la collection.</p>':aPayer.length?(t.av>t.p?'<s>'+fmt(t.av)+'</s>':'')+achat('panier|',t.p,aPayer.length>1?'Tout acheter':'Acheter'):'<button type="button" class="buy" data-porte>Porter</button>')+'<button type="button" class="ghost" data-vide>Tout enlever</button></div>'}
    return h}

  function stick(){var h=document.querySelector('body>header')||document.querySelector('header');if(!h)return;var cs=getComputedStyle(h);view.firstChild.style.setProperty('--bq-top',((cs.position==='sticky'||cs.position==='fixed')&&h.getBoundingClientRect().top<=0&&h.getBoundingClientRect().bottom<innerHeight/2?h.offsetHeight:0)+'px')}
  function render(){var list=secs(),V=byId('vestiaire'),cab=(tab==='tout'||tab==='vestiaire')&&V.ok();HT={};
    $('bq-coins').textContent=fmt(coins());
    $('bq-tabs').innerHTML='<button type="button" data-tab="tout" class="'+(tab==='tout'?'on':'')+'">À la une</button>'+list.map(function(S){return '<button type="button" data-tab="'+S.id+'" class="'+(tab===S.id?'on':'')+'">'+esc(S.tab)+'</button>'}).join('');
    $('bq-lay').classList.toggle('seul',!cab);att=[];
    $('bq-body').innerHTML=tab==='tout'?(V.ok()?une(V):''):tab==='vestiaire'?vestiaire(V):tab==='mini'?mini(byId('mini')):section(byId(tab)||V);
    $('bq-suite').innerHTML=tab==='tout'?(V.ok()?'<div class="bq-colec" id="bq-colec">'+collec()+'</div>':'')+list.map(function(S){return section(S,6)}).join(''):'';
    if(cab){$('bq-pan').innerHTML=panneau();if(!stg)scene()}
    guette();stick()}
  /* après un clic : on ne remplace que ce qui a changé */
  function maj(){$('bq-coins').textContent=fmt(coins());var seen={},cs=view.querySelectorAll('[data-c]'),its={};
    [].forEach.call(cs,function(e){var c=e.dataset.c,p=c.indexOf('|'),s=c.slice(0,p),id=c.slice(p+1),h;
      if(s==='tenue')h=carteTenue(tenue(id));else{var S=byId(s);if(!its[s]){its[s]={};S.items(s==='mini'&&tab==='mini'?rayon:null).forEach(function(i){its[s][i.id]=i})}var it=its[s][id];if(!it)return;h=card(S,it)}
      if(h===HT[c]&&!seen[c])return;HT[c]=h;seen[c]=1;var foc=e.contains(document.activeElement),t=document.createElement('div');t.innerHTML=ouvre(h);var n=t.firstChild;e.replaceWith(n);if(foc){var b=n.querySelector('.buy,.eq,button');if(b)b.focus({preventScroll:true})}});
    [].forEach.call(view.querySelectorAll('[data-nb]'),function(e){var S=byId(e.dataset.nb);e.innerHTML=compte(S,S.items())});
    var c=$('bq-colec');if(c)c.innerHTML=collec();$('bq-pan').innerHTML=panneau();guette()}
  function scene(){if(!P()||!P().stage)return;stg=P().stage($('bq-cv'),{perso:preview(),hello:false,autoWave:true});cadre('body')}
  function fini(){vider();if(stg){stg.set(P().get());stg.play('victoire')}cadre('body');maj()}
  function mets(o){P().set(Object.assign({},P().get(),o))}
  function sonne(n){try{PP.sfx&&PP.sfx.play(n)}catch(_){}}

  function acheter(cle){var p=cle.indexOf('|'),s=cle.slice(0,p),id=cle.slice(p+1);
    if(s==='panier'){var t=total(),o=Object.assign({},essai),ids=panier().map(function(i){return i.id});if(coins()<t.p)return;
      if(lot){var T=tenue(lot),L=lotDe(T);if(!P().buyLot(L,false,REM,T.n))return;ids=ids.filter(function(i){return L.indexOf(i)<0})}
      if(ids.length&&!P().buyLot(ids,false))return maj();mets(o);fini();return}
    if(s==='tenue'){var q=tenue(id);if(P().buyLot(lotDe(q),false,REM,q.n)){mets(q.av);fini()}return}
    if(s==='vestiaire'){var it=P().premium[id];if(P().buyLot([id],false)){mets(porte(it));delete essai[it.k];if(lot)lot=null;if(!panier().length)essai={};if(stg)stg.set(preview());montre(it.k,it.v);if(stg&&it.k==='danse')stg.play(it.v);maj()}return}
    var S=byId(s);if(S&&S.buy(id))maj()}

  view.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||t.disabled)return;var d=t.dataset;
    if(d.tab){tab=d.tab;sure='';render();var f=$('bq-tabs'),b=f.querySelector('.on');if(b&&b.scrollIntoView)f.scrollTo({left:b.offsetLeft-f.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});if(f.getBoundingClientRect().top<0||t.closest('#bq-suite'))window.scrollTo({top:window.scrollY+f.getBoundingClientRect().top-(parseFloat(view.firstChild.style.getPropertyValue('--bq-top'))||0)-8});return}
    if(d.fil||d.ray){var x=t.parentNode.scrollLeft;if(d.fil)filtre=d.fil;else rayon=d.ray;sure='';render();var n=view.querySelector('.bq-fil');if(n)n.scrollLeft=x;return}
    if(d.vue)return cadre(d.vue);
    if(d.anim!=null){if(stg)stg.play();return}
    if(d.try||d.ote){sure='';essayer(d.try||d.ote);sonne('ui');maj();return}
    if(d.lot){sure='';if(lot===d.lot)vider();else{essai=Object.assign({},tenue(d.lot).av);lot=d.lot}montre('top');if(stg&&lot)stg.play(essai.danse);sonne('ui');maj();return}
    if(d.vide!=null){sure='';vider();montre('top');maj();return}
    if(d.porte!=null){mets(essai);sonne('pickup');fini();return}
    if(d.met){mets(tenue(d.met).av);sonne('pickup');fini();return}
    if(d.cad){if(P().cadeau(+d.cad)){if(stg)stg.play('victoire');maj()}return}
    if(d.ask){if(demande(d.ask))acheter(d.ask);return}
    var c=d.eq||d.off;if(!c)return;var p=c.indexOf('|'),S=byId(c.slice(0,p)),id=c.slice(p+1);if(!S)return;sure='';
    if(d.eq){S.equip(id);sonne('pickup')}else if(S.unequip)S.unequip(id);
    if(S.id==='vestiaire'){var it=P().premium[id];delete essai[it.k];if(!panier().length)vider();montre(it.k);if(d.eq&&it.k==='danse'&&stg)stg.play(it.v)}
    maj()});
  document.addEventListener('pp-zg',function(){if(PP.cur()==='boutique'){var b=$('bq-coins');if(b)b.textContent=fmt(coins())}});
  setInterval(function(){var r=PP.cur()==='boutique'&&$('bq-reste');if(r)r.textContent=reste()},30000);
  window.addEventListener('resize',function(){if(PP.cur()==='boutique')stick()});

  /* ---------- onglet « Boutique » dans la barre, juste après le Classement ---------- */
  var ICO='<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/></svg>';
  function nav(){var n=document.querySelector('header nav');if(!n||n.querySelector('[data-go="boutique"]'))return;
    var b=document.createElement('button');b.type='button';b.dataset.go='boutique';b.id='nav-shop';b.innerHTML=ICO+'<span class="nl">Boutique</span>';
    var after=n.querySelector('[data-go="classement"]')||n.querySelector('[data-go="menu"]');n.insertBefore(b,after?after.nextSibling:n.firstChild);document.body.classList.add('pp-shopnav')}
  nav();document.addEventListener('pp-navready',function(){setTimeout(nav,0)});setTimeout(nav,0);

  PP.games.boutique={open:function(){sure='';vider();var moi=JSON.stringify(P()&&P().get());if(moi!==icMoi){Object.keys(IC).forEach(function(k){if(/^(vestiaire|tenue|mini)\|/.test(k))delete IC[k]});icMoi=moi}render();if(stg){stg.set(preview());cadre('body')}}};
  PP.shop={open:function(t){tab=t||'tout';PP.go('boutique')},sections:secs};
})();

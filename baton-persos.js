/* Pixel Pause — Coup de Bâton, les personnages (31/12/2026) : le joueur (avec les couleurs de son perso), les voyous et les boss.
   Chaque personnage est dessiné deux fois par le même code : d'abord en ombre un peu plus grosse (un seul contour propre autour de tout le corps), puis en couleurs.
   Repère d'un personnage : (0,0) = sous ses pieds, il regarde à droite, il mesure environ 128 de haut. */
window.PP_BATON_P=(function(){
  'use strict';
  var TAU=6.2832,INK='#1d1620',M=0,FL='',TE=0,X=window.PP_BATON,cl=X.cl,G=null;
  var mem={};
  function mix(a,b,k){var c=a+b+k;if(mem[c])return mem[c];function p(h){var n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255]}var u=p(a),v=p(b);return mem[c]='#'+u.map(function(x,i){return ('0'+Math.round(x+(v[i]-x)*k).toString(16)).slice(-2)}).join('')}
  function fon(c,k){return mix(c,'#1a1030',k)}function cla(c,k){return mix(c,'#ffffff',k)}
  /* ---------- le crayon : M = 1, le contour ; M = 2, les couleurs ---------- */
  /* un coup reçu : un voyou devient blanc un instant ; un boss, plus grand et tapé sans arrêt, s'éclaircit seulement */
  function te(c){return FL||(TE&&c.charAt(0)==='#'&&c.length===7?mix(c,'#ffffff',.38):c)}
  function fin(c){if(M===1){G.fillStyle=G.strokeStyle=INK;G.lineWidth=5.5;G.lineJoin='round';G.stroke();G.fill()}else{G.fillStyle=te(c);G.fill()}}
  function C(x,y,r,c){G.beginPath();G.arc(x,y,r,0,TAU);fin(c)}
  function E(x,y,a,b,c,r){G.beginPath();G.ellipse(x,y,a,b,r||0,0,TAU);fin(c)}
  function P(l,c){G.beginPath();for(var i=0;i<l.length;i+=2)G.lineTo(l[i],l[i+1]);G.closePath();fin(c)}
  function R(x,y,w,h,r,c){r=Math.min(r,w/2,h/2);G.beginPath();G.moveTo(x+r,y);G.arcTo(x+w,y,x+w,y+h,r);G.arcTo(x+w,y+h,x,y+h,r);G.arcTo(x,y+h,x,y,r);G.arcTo(x,y,x+w,y,r);G.closePath();fin(c)}
  /* courbe fermée : [x,y, puis cx,cy,x,y …] */
  function Q(l,c){G.beginPath();G.moveTo(l[0],l[1]);for(var i=2;i<l.length;i+=4)G.quadraticCurveTo(l[i],l[i+1],l[i+2],l[i+3]);G.closePath();fin(c)}
  function L(l,w,c){G.beginPath();G.moveTo(l[0],l[1]);for(var i=2;i<l.length;i+=2)G.lineTo(l[i],l[i+1]);G.lineCap='round';G.lineJoin='round';if(M===1){G.strokeStyle=INK;G.lineWidth=w+5.5}else{G.strokeStyle=te(c);G.lineWidth=w}G.stroke()}
  function A(x,y,r,a,b,w,c){if(M===1)return;G.beginPath();G.arc(x,y,r,a,b);G.lineCap='round';G.strokeStyle=te(c);G.lineWidth=w;G.stroke()}
  function d2(){return M===2&&!FL} /* les détails : seulement en couleurs */
  /* un membre en deux morceaux, avec son ombre et un trait sombre qui le détache du corps */
  function membre(l,w1,w2,c1,c2,sep){if(M===2&&sep&&!FL){L(l,w1+3.5,fon(c1,.42))}L([l[0],l[1],l[2],l[3]],w1,c1);L([l[2],l[3],l[4],l[5]],w2,c2);if(d2()){G.globalAlpha=.3;L([l[0]-w1*.2,l[1]+1,l[2]-w1*.22,l[3]],w1*.34,fon(c1,.6));L([l[2]-w2*.2,l[3],l[4]-w2*.22,l[5]-1],w2*.34,fon(c2,.6));G.globalAlpha=1}}

  /* ================= les armes : tenues en (0,0), pointées vers la droite ================= */
  function arme(k,t){var i;
    if(k==='baton'){L([-18,0,66,0],7.5,'#9a6636');if(d2()){L([-16,-1.800,64,-1.800],2,'#cf9a5e');L([-8,0,8,0],8.500,'#5a3a28');[-6,-1,4].forEach(function(x){L([x,-3.500,x+2,3.500],1.500,'#8a6248')});L([30,-1,34,1],2,'#744a24');L([50,1,55,0],2,'#744a24')}}
    else if(k==='batte'){Q([-12,-4, 10,-4,28,-6, 56,-10,68,-8, 77,0,68,8, 56,10,28,6, 10,4,-12,4, -17,0,-12,-4],'#d9a766');if(d2()){G.globalAlpha=.35;Q([-10,1, 28,3,66,3, 72,8,64,7.500, 30,7,-10,4],'#7a4a1c');G.globalAlpha=1;L([-11,0,7,0],8,'#c23a2c');[[40,-7,40,-15],[52,-8,55,-17],[62,-7,69,-14],[46,8,47,16],[60,8,65,15]].forEach(function(q){L(q,2.600,'#c8d0dc')})}}
    else if(k==='barre'){L([-16,0,68,0],7,'#7d8794');if(d2()){L([-14,-2,66,-2],2,'#cfd8e2');for(i=0;i<9;i++)L([14+i*6,-3,17+i*6,3],1.300,'#59626e');L([-9,0,7,0],8,'#2c3038')}}
    else if(k==='poele'){L([-14,0,34,0],7,'#3a3f49');E(53,0,21,17,'#2b2f38');if(d2()){E(53,-1,16.500,12.500,'#474d59');A(50,-3,11,3.600,5,2.400,'#8d96a6')}}
    else if(k==='pain'){Q([-14,-5, 30,-13,74,-5, 82,0,74,5, 30,12,-14,5, -20,0,-14,-5],'#dd9a45');if(d2()){Q([-12,2, 30,8,74,3, 60,10,30,9, 0,9,-12,4],'#b8752a');for(i=0;i<5;i++)L([4+i*14,-5,11+i*14,3],3.600,'#f8dca0')}}
    else if(k==='parapluie'){L([-16,0,84,0],4,'#e8e2d6');Q([12,0, 24,-17,74,-3, 78,0,74,3, 24,17,12,0],'#d8322a');if(d2()){Q([14,1, 30,12,74,2, 30,18,14,1],'#a3201c');L([18,-3,70,-1],1.600,'#ff8a7a')}A(-16,5,5,-1.600,2.600,4,'#8a5a32')}
    else if(k==='maillet'){L([-14,0,52,0],8,'#c98f4e');R(44,-27,32,54,8,'#ff5fa0');if(d2()){R(44,-27,32,11,6,'#ffd84a');R(44,16,32,11,6,'#ffd84a');G.globalAlpha=.4;R(49,-20,6,40,3,'#ffffff');G.globalAlpha=1}}
    else if(k==='neon'){L([-14,0,2,0],8,'#3a3f4b');if(d2()){G.globalAlpha=.28+.08*Math.sin(t*40);L([8,0,74,0],20,'#58f0ff');G.globalAlpha=1}L([8,0,74,0],7,'#8df6ff');if(d2())L([9,0,73,0],3,'#ffffff')}
    else if(k==='rame'){L([-28,0,64,0],6.500,'#a9703a');Q([58,-4, 76,-13,96,-8, 101,0,96,8, 76,13,58,4],'#c98d4c');if(d2()){L([66,0,94,0],2,'#8a5626');R(86,-8.500,9,17,3,'#e2463a')}}
    else if(k==='masse'){L([-20,0,72,0],8,'#a06a36');R(62,-25,30,50,5,'#69727f');if(d2()){R(62,-25,9,50,4,'#8d97a5');R(84,-25,8,50,4,'#4a515c');L([-14,0,6,0],9,'#2c3038')}}
    else if(k==='crochet'){L([0,0,26,0],8,'#5b6470');if(M===1){G.beginPath();G.arc(36,8,13,-2.200,1.900);G.strokeStyle=INK;G.lineWidth=11.500;G.lineCap='round';G.stroke()}else A(36,8,13,-2.200,1.900,6,'#d5dde6')}
    else if(k==='sceptre'){L([-24,0,62,0],6.500,'#7a5a34');C(70,0,13,'#7bd84a');if(d2()){C(66,-4,4,'#d8ffb0');P([58,-9,64,-17,70,-10,77,-17,81,-8],'#f0c23a')}}
    else if(k==='bouteille'){R(-4,-5,20,10,4,'#3fae5a');R(14,-2.500,9,5,2,'#6fd488')}}

  /* ================= la tête ================= */
  /* T = tenue : {p peau, c cheveux, co coiffure, ch chapeau, cc couleur du chapeau, v visage [..]} ; hu = humeur : '', 'fache', 'mal', 'ko', 'joie' */
  function cheveuxDos(T,t){var c=T.c,k=T.co,w=Math.sin(t*5)*2;if(k===4)Q([-15,-8, -24,14,-16+w,30, -4,34,2,22, 6,0,0,-14],c);else if(k===5){Q([-12,-8, -30,-10,-31+w,14, -26,20,-22,12, -20,-2,-10,0],c);if(d2())C(-15,-6,3.500,'#e8433a')}else if(k===10){C(-17,4+w*.5,8,c);C(-19,14+w,6,c)}else if(k===8)C(-10,-17,9,c);else if(k===6)C(-2,-5,24,c);else if(k===3){C(-13,-4,10,c);C(-12,7,7,c)}}
  function cheveux(T,t){var c=T.c,k=T.co,o=cla(c,.22);if(k===0){if(d2()){G.globalAlpha=.5;Q([-15,-1, -17,-19,3,-18, 15,-16,14,-7, 2,-13,-9,-5, -10,2,-15,-1],c);G.globalAlpha=1}return}
    if(k===6){Q([-16,2, -26,-24,2,-27, 26,-24,18,-4, 10,-14,-4,-10, -9,-2,-16,2],c);return}
    if(k===7){Q([-13,-8, -16,-20,-8,-31, 0,-36,12,-29, 20,-22,14,-11, 2,-17,-13,-8],c);if(d2())L([-4,-26,8,-24],2,o);return}
    if(k===9){P([-16,0,-22,-14,-14,-13,-14,-27,-4,-19,3,-30,8,-18,18,-24,16,-7,4,-12,-8,-7],c);return}
    if(k===3){[[-13,-5,9],[-8,-15,9],[2,-18,9],[11,-13,7.500]].forEach(function(q){C(q[0],q[1],q[2],c)});if(d2())A(2,-19,5,3.600,5.200,2,o);return}
    if(k===2){Q([-16,3, -20,-22,2,-22, 20,-22,18,-3, 12,-12,2,-11, -8,-9,-9,1, -12,5,-16,3],c);if(d2()){L([2,-19,13,-12],2,o)}return}
    Q([-16,3, -20,-21,2,-21, 18,-20,16,-7, 8,-13,-3,-11, -9,-8,-10,1, -13,5,-16,3],c);if(d2())A(1,-6,13,4,5.200,2,o)}
  function visage(T,hu,t,s){if(!d2())return;var v=T.v||[],bl=(t*1.300+s)%3.700<.12,sombre=fon(T.p,.75);
    if(hu==='ko'){[[3,-3],[11,-3]].forEach(function(q){L([q[0]-3,q[1]-3,q[0]+3,q[1]+3],2.600,INK);L([q[0]+3,q[1]-3,q[0]-3,q[1]+3],2.600,INK)});E(8,8,4,3,'#7a2430');return}
    if(hu==='mal'){L([1,-6,6,-3,1,0],2.600,INK);L([15,-6,10,-3,15,0],2.600,INK);E(9,8,4.500,4,'#7a2430');return}
    var f=hu==='fache';
    if(v.indexOf('masque')<0){E(4,-3,4.200,f?4:5,'#ffffff');E(12,-3,3.400,f?3.700:4.700,'#ffffff');if(bl){E(4,-3,4.500,5.200,T.p);E(12,-3,3.800,5,T.p);L([1,-2,7,-2],2,sombre);L([10,-2,15,-2],2,sombre)}else{C(5.500,-2.500,2.300,INK);C(13,-2.500,2,INK);C(6.200,-3.500,.8,'#fff');C(13.600,-3.500,.7,'#fff')}}
    if(f){L([-1,-11,8,-7],3.200,fon(T.c,.35));L([17,-10,10.500,-7],3.200,fon(T.c,.35))}else{L([0,-10.500,7.500,-11],2.700,fon(T.c,.2));L([10.500,-11,15.500,-10],2.500,fon(T.c,.2))}
    if(v.indexOf('nez')>=0)C(15.500,2,5.500,'#e8322a');else Q([12,0, 19,2,15,5, 12,6,11,4],fon(T.p,.17));
    if(hu==='joie'){Q([2,6, 8,8,14,5.500, 13,14,7,13, 3,12,2,6],'#7a2430');L([4,7.500,12,7],2,'#fff')}else if(f){R(3,7,11,5,2,'#fff');L([4,9.500,13,9.500],1.200,INK);L([7,7.500,7,11.500],1,INK);L([10.500,7.500,10.500,11.500],1,INK)}else L([5,9,12,8.500],2.300,fon(T.p,.6));
    if(v.indexOf('joue')>=0){G.globalAlpha=.35;C(1,5,3.500,'#ff5a5a');G.globalAlpha=1}
    if(v.indexOf('balafre')>=0){L([-1,-9,4,5],1.800,'#b5564a')}
    if(v.indexOf('barbe')>=0)Q([-13,2, -14,18,4,21, 17,20,15,8, 8,4,4,6, -6,10,-13,2],T.c);if(v.indexOf('barbe')>=0)L([6,11,12,10.500],2.400,'#7a2430');
    if(v.indexOf('mous')>=0)Q([2,7, 7,3,15,5, 20,8,17,10, 10,7,4,11, 0,11,2,7],T.c);
    if(v.indexOf('lunettes')>=0){R(-1,-7.500,10,8,3,'#20242e');R(10,-7.500,8,8,3,'#20242e');L([-12,-6,0,-5],2,'#20242e');L([1,-5.500,4,-6],1.600,'#8fd0ff');L([12,-5.500,14,-6],1.600,'#8fd0ff')}
    if(v.indexOf('cernes')>=0){G.globalAlpha=.4;L([1,3,7,3],2,'#4a7a5a');G.globalAlpha=1}
    if(v.indexOf('maq')>=0){G.globalAlpha=.9;E(4,-3,6,8.500,'#4ab0e8');E(4,-3,4.200,5,'#fff');C(5.500,-2.500,2.300,INK);Q([0,6, 8,13,17,5, 13,17,6,16, 1,14,0,6],'#e8322a');L([3,9.500,14,9],2,'#fff');G.globalAlpha=1}}
  function chapeau(T,t){var k=T.ch,c=T.cc||'#e2361b',o=fon(c,.32),cl1=cla(c,.25),w=Math.sin(t*9)*3;
    if(k==='bandana'){/* le bandeau du joueur, avec deux pans qui flottent */Q([-14,-8, -26,-8+w,-34,0+w*1.500, -30,4,-27,3+w, -20,-2,-13,-3],o);Q([-14,-6, -24,0,-29,12+w, -24,14,-21,9, -17,2,-12,-3],c);Q([-16,-9, 2,-16,17.500,-10, 18,-6,17.500,-4, 2,-10,-16,-2, -17,-6,-16,-9],c);if(d2())L([-12,-9,3,-12.500,15,-9.500],1.800,cl1)}
    else if(k==='casquette'){Q([-16,-4, -19,-24,2,-24, 18,-23,17,-7, 2,-12,-16,-4],c);Q([12,-11, 28,-12,30,-5, 22,-4,11,-6],o);if(d2()){A(1,-6,15,4,5,2.400,cl1);C(1,-23,2,o)}}
    else if(k==='envers'){Q([-16,-5, -19,-24,2,-24, 18,-23,17,-8, 2,-12,-16,-5],c);Q([-14,-7, -28,-6,-29,0, -20,2,-13,-2],o);if(d2())A(1,-6,15,4,5,2.400,cl1)}
    else if(k==='capuche'){Q([-13,16, -25,-4,-13,-20, 4,-32,17,-17, 21,-11,17,-7, 6,-16,-5,-9, -11,2,-4,17],c);if(d2()){L([-16,-12,-8,-20],2.400,cl1)}}
    else if(k==='casque'){Q([-18,-5, -19,-28,2,-28, 21,-27,20,-7],c);R(-20,-9,46,5.500,2.700,o);if(d2()){R(-3,-28,8,20,3,cl1);A(1,-6,16,3.700,4.300,2.400,'#fff')}}
    else if(k==='bonnet'){C(-1,-29,6.500,cla(c,.7));Q([-16,-4, -18,-28,1,-27, 19,-27,17,-6],c);R(-18,-11,37,9,4,cla(c,.6));if(d2())for(var i=0;i<6;i++)L([-13+i*5.600,-9,-13+i*5.600,-4],1.300,c)}
    else if(k==='bandeau'){Q([-16,-10, 2,-17,17,-11, 18,-7,17,-5, 2,-11,-16,-3],c);if(d2())L([-10,-10,12,-10.500],1.700,'#fff')}
    else if(k==='cagoule'){Q([-12,17, -21,2,-16,-12, -6,-24,8,-20, 20,-14,18,2, 17,14,6,18],c);if(M===2){R(-3,-9,22,10,5,T.p);if(d2()){E(4,-4,4,3.600,'#fff');E(12.500,-4,3.300,3.400,'#fff');C(5.500,-3.700,2.100,INK);C(13.500,-3.700,1.900,INK);L([-2,-10,8,-7.500],2.500,o);L([19,-10,11,-7.500],2.500,o)}}Q([-14,-8, -26,-10+w,-32,-1+w, -26,1,-12,-3],o)}
    else if(k==='marin'){Q([-16,-8, -20,-22,0,-22, 20,-22,17,-10],'#f4f1ea');R(-18,-13,37,8,3,'#28427a');C(1,-23,4.500,'#e2463a')}
    else if(k==='kepi'){Q([-17,-6, -22,-26,2,-27, 24,-27,18,-8],c);Q([10,-10, 25,-10,26,-3, 18,-4,8,-6],'#1a1c26');R(-17,-12,36,5,2,'#f0c23a');if(d2()){C(4,-19,4.500,'#f0c23a');C(4,-19,2,o)}}
    else if(k==='tricorne'){Q([-27,-9, -22,-30,2,-27, 24,-31,31,-9, 16,-15,2,-13, -14,-15,-27,-9],c);if(d2()){L([-24,-11,-12,-15,2,-15,16,-16,28,-11],2.600,'#f0c23a');C(3,-21,4.500,'#f4f1ea');C(1.500,-21.500,1.200,c);C(4.700,-21.500,1.200,c)}}
    else if(k==='clown'){[[-15,-3,10],[-17,-14,10],[13,-20,8]].forEach(function(q){C(q[0],q[1],q[2],'#ff7a1a')});P([-7,-17,2,-42,12,-17],c);if(d2()){C(1,-23,3,'#fff');C(4,-31,2.400,'#fff')}C(2,-43,4.500,'#ffd84a')}
    else if(k==='couronne'){P([-14,-11,-17,-29,-7,-21,1,-33,9,-21,18,-29,15,-11],'#f0c23a');if(d2()){R(-14,-14,29,4,2,'#c98a14');C(1,-18,2.800,'#e2463a');C(-8,-17,2,'#4ab0e8');C(10,-17,2,'#4ab0e8')}}
    else if(k==='soudeur'){Q([-15,-6, -17,-26,3,-26, 24,-25,23,-6, 23,12,10,18, 0,17,-2,8],'#4a5260');if(d2()){R(4,-11,17,11,3,'#ff9a2a');R(6,-9,13,4,2,'#ffe08a');L([-10,-18,-2,-23],2.400,'#7d8794')}}
    else if(k==='cretes'){for(i=0;i<5;i++)P([-13+i*6,-15-(i===1||i===2||i===3?2:0),-13+i*6.200,-36+Math.abs(i-2)*4+Math.sin(t*7+i),-5+i*6,-16],c)}}
  function tete(T,hu,t,s){var p=T.p;
    if(T.r==='robot'){R(-17,-19,37,35,7,'#8d99aa');L([0,-19,0,-29],3,'#5b6470');C(0,-31,4,(t*3|0)%2?'#ff4a3a':'#ffb0a0');if(d2()){R(-17,-19,37,9,6,'#b4bfcd');R(-1,-8,19,10,4,'#1d2430');if(hu==='ko')L([4,-3,14,-3],2,'#ff4a3a');else{C(5,-3,3.200,'#ff4a3a');C(13,-3,3,'#ff4a3a');C(5.800,-4,1,'#fff')}for(var i=0;i<4;i++)L([1+i*4.600,8,1+i*4.600,12],2.200,'#1d2430');C(-11,-13,2,'#5b6470')}return}
    if(T.r==='yeti'){[[-14,-10,9],[-8,-19,9],[4,-22,9],[14,-16,8],[-15,4,9],[-8,13,9],[4,16,9]].forEach(function(q){C(q[0],q[1],q[2],'#e6eefa')});P([-11,-19,-19,-35,-3,-23],'#c9b48a');P([12,-20,21,-34,17,-14],'#c9b48a');C(1,-2,16,'#e6eefa');if(M===2){E(8,1,11.500,13,'#7fa3d8');visage({p:'#7fa3d8',c:'#4a6aa0',v:[]},hu||'fache',t,s);if(d2()&&hu!=='ko'){P([5,11,7,16,9,11],'#fff');P([11,11,13,15,14.500,11],'#fff')}}return}
    if(T.r==='rat'){C(-9,-16,9,'#8b7f86');C(8,-18,8,'#8b7f86');if(d2()){C(-9,-16,5,'#e0a0a8');C(8,-18,4.500,'#e0a0a8')}Q([-15,-4, -14,-19,2,-18, 14,-18,27,3, 29,8,22,9, 2,17,-10,12, -16,6,-15,-4],'#8b7f86');if(d2()){C(27,4.500,3.500,'#e08a94');if(hu==='ko'){L([4,-7,10,-1],2.500,INK);L([10,-7,4,-1],2.500,INK)}else{E(7,-4,4,4.500,'#ffe84a');C(8.500,-3.500,2,INK);L([1,-11,11,-8],2.800,'#4a4048')}P([17,9,18,15,20.500,9],'#fff');[[0],[3]].forEach(function(q){L([20,5+q[0],33,3+q[0]*2],1.200,'#d8ccd2')})}chapeau(T,t);return}
    cheveuxDos(T,t);
    Q([-14,-4, -14,-18,2,-18, 17,-18,17,-2, 18,13,7,17, -8,18,-13,7, -15,2,-14,-4],p);
    if(M===2){C(-7,1,4.200,p);if(d2()){G.globalAlpha=.22;Q([-14,-2, -13,14,7,17, -9,20,-13,7],fon(p,.8));G.globalAlpha=1;A(-7,1,2.200,1.500,4.800,1.600,fon(p,.35))}}
    var cache=/casquette|envers|bonnet|casque|kepi|tricorne|marin|capuche|cagoule|soudeur|clown/.test(T.ch||'');if(T.co!=null&&!cache)cheveux(T,t);else if(cache&&T.co!=null&&!/capuche|cagoule|soudeur|clown/.test(T.ch)&&M===2)Q([-15,-7, -17,6,-11,9, -7,4,-9,-7],T.c);
    if(T.ch!=='cagoule'&&T.ch!=='soudeur')visage(T,hu,t,s);if(T.ch)chapeau(T,t);if(T.v&&T.v.indexOf('masque')>=0&&d2()){Q([-12,2, 4,0,18,1, 19,12,8,17, -6,18,-12,6],T.cc||'#2a2a33');E(4,-3,4.200,4.200,'#fff');E(12,-3,3.400,4,'#fff');C(5.500,-2.500,2.200,INK);C(13,-2.500,2,INK)}}

  /* ================= le corps ================= */
  /* pose q : la ka = jambe avant (cuisse, genou), lb kb = arrière ; aa ae = bras avant (épaule, coude), ba be = arrière ; le = buste penché ; b = angle de l'arme ; dy = accroupi
     T : + h haut, m manches (0 nu, 1 court, 2 long), b bas, sh short, s chaussures, to motif du haut, la largeur, ve ventre, arme */
  function corps(q,T,o){var t=o.t,la=T.la||1,U=21.500,V=21.500,hyA=Math.cos(q.la)*U+Math.cos(q.la-q.ka)*V,hyB=Math.cos(q.lb)*U+Math.cos(q.lb-q.kb)*V,hy=-(q.air?40:Math.max(hyA,hyB))-5.500+(q.dy||0);
    var ju=T.jupe,sx=Math.sin(q.le)*37,sy=hy-Math.cos(q.le)*37,hx=sx+Math.sin(q.le)*12+3,ty=sy-17+(q.te||0);
    function jambe(x,a,k,ar){var kx=x+Math.sin(a)*U,ky=hy+Math.cos(a)*U,fx=kx+Math.sin(a-k)*V,fy=ky+Math.cos(a-k)*V,b=ar?fon(T.b,.26):T.b,p=ar?fon(T.p,.22):T.p,w=1+(la-1)*.6,an=q.air?.35:Math.max(-.5,Math.min(.9,(a-k)*-.9+(fy<-8?.35:0)));
      membre([x,hy,kx,ky,fx,fy],14.500*w,11.500*w,b,T.sh?p:b,!ar);
      G.save();G.translate(fx,fy);G.rotate(an);var s=ar?fon(T.s,.25):T.s;if(T.r==='yeti'){E(4,2,13,7,ar?'#b8c6de':'#dfe8f6')}else if(T.r==='robot'){R(-9,-4,25,10,3,ar?'#5b6470':'#7d8794')}else{Q([-7.500,-5, 0,-8,5,-5, 17,-4,16.500,4, 16,6,12,6, 0,6,-7,6, -9.500,2,-7.500,-5],s);if(d2()){Q([-7.500,3, 4,3.500,16.500,3, 16.500,6.500,12,6.500, 0,6.500,-7,6.500],T.r3||'#f4f1ea');if(!ar)L([2,-4,7,-2],1.600,cla(s,.5))}if(T.patin){for(var i=0;i<4;i++)C(-5+i*6,9,3,'#ffd84a')}}G.restore()}
    function bras(a,e,ar,main){var x=sx*.9+(ar?-7:5)*la,y=sy+7,ux=x+Math.sin(a)*18*(T.lb||1),uy=y+Math.cos(a)*18*(T.lb||1),mx=ux+Math.sin(a+e)*17*(T.lb||1),my=uy+Math.cos(a+e)*17*(T.lb||1),h=ar?fon(T.h,.26):T.h,p=ar?fon(T.p,.2):T.p,w=1+(la-1)*.7;
      membre([x,y,ux,uy,mx,my],11.500*w,9.500*w,T.m===0?p:h,T.m===2?h:p,!ar);if(T.m===1&&d2())L([ux-Math.sin(a)*3,uy-Math.cos(a)*3,ux,uy],11.500*w,h);if(T.m===2&&d2())L([mx-Math.sin(a+e)*4,my-Math.cos(a+e)*4,mx-Math.sin(a+e)*3,my-Math.cos(a+e)*3],10*w,fon(T.h,.3));
      if(main)main(mx,my);var c=T.gant?(ar?fon(T.gant,.2):T.gant):p;C(mx,my,6.800*w*(T.r==='robot'?1.250:1),c);if(d2()&&!ar)A(mx,my,4,.3,2,1.600,fon(c,.35));return [mx,my]}
    function tient(k,b){return function(x,y){G.save();G.translate(x,y);G.rotate(b);arme(k,t);G.restore()}}
    var deux=q.deux;
    if(T.cape){Q([sx-6,sy+4, -30-Math.sin(t*4)*5,hy-10,-30-Math.sin(t*4)*8,hy+30, -10,hy+36,2,hy+10],T.cape)}
    if(T.queue)L([-8,hy,-26,hy+14+Math.sin(t*5)*3,-40,hy+4+Math.sin(t*5+1)*6],5,'#d08a94');
    bras(q.ba,q.be,1,T.arme2?tient(T.arme2,q.b2||0):0);
    if(T.r==='robot')L([0,hy+2,0,hy-8],13,'#4a5260');
    jambe(-5*la,q.lb,q.kb,1);jambe(5*la,q.la,q.ka,0);
    /* le buste */
    G.save();G.translate(0,hy);G.rotate(q.le);var ve=T.ve||0,h=T.h;
    if(T.to==='manteau')Q([-13*la,-8, -17*la,18,-15*la,26, 0,30,14*la,24, 15*la,8,12*la,-8],fon(h,.12));
    if(T.r==='yeti'){[[-17,-30,11],[-19,-16,11],[-17,-2,11],[17,-30,10],[20,-16,11],[17,-2,11]].forEach(function(z){C(z[0]*1.050,z[1],z[2],'#cfdcf0')});Q([-20,4, -26,-20,-16,-38, 0,-46,16,-38, 28,-20,20,4, 0,12,-20,4],'#e6eefa');if(d2()){Q([-2,2, 0,-32,10,-32, 22,-18,16,2, 6,6,-2,2],'#f6faff');for(var i=0;i<4;i++)L([-12+i*2,-28+i*8,-8+i*2,-23+i*8],2.200,'#b8c9e4')}}
    else if(T.r==='robot'){R(-20,-39,41,42,8,'#7d8794');if(d2()){R(-20,-39,41,12,7,'#a9b5c4');C(2,-14,9.500,'#2b303a');C(2,-14,6.500,mix('#ff8a2a','#ffe08a',.5+.5*Math.sin(t*6)));for(i=0;i<3;i++)C(-13+i*2,-32+i*0+i*7,1.700,'#4a5260');R(11,-24,6,16,2,'#e8b52a')}}
    else{Q([-11*la,3, -13*la-ve*.3,-16,-15.500*la,-31, -14*la,-39,-5*la,-39, 6*la,-40,13*la,-36, 15*la,-28,13*la+ve,-13, 13*la+ve*.8,0,11*la,4, 0,6,-11*la,3],h);
      if(d2()){G.save();G.clip();G.globalAlpha=.24;Q([-20*la,8, -13*la,-16,-20*la,-44, -10*la,-42,-6*la,-38, -9*la,-16,-3*la,8],fon(h,.85));G.globalAlpha=1;motif(T,la,ve,t);G.restore();
        R(-11.500*la,-1.500,23.500*la+ve*.4,6,2.500,T.ce||fon(T.b,.35));R(5*la+ve*.3,-1.500,6,6,1.500,'#e6c25a')}}
    G.restore();
    if(T.col)L([sx-8,sy+5,sx+9,sy+5],8,T.col);if(M===2&&T.r!=='robot'&&T.r!=='yeti')L([sx+1,sy+3,hx-1,ty+10],10,fon(T.p,.14));
    G.save();G.translate(hx,ty);G.rotate((q.to||0)+q.le*.35);var tt=T.gt||1.080;G.scale(tt,tt);tete(T,o.hu||'',t,o.s||0);G.restore();
    if(T.bouc&&!o.gc){G.save();G.translate(sx+24,sy+26);G.rotate(-.06+q.le*.5);R(-7,-34,16,70,7,'#7f8c9c');if(d2()){R(-4,-31,5,64,3,'#a9b5c4');R(-7,-6,16,12,2,'#e8b52a');for(i=0;i<3;i++)P([-7+i*6,6,-3+i*6,-6,0+i*6,-6,-4+i*6,6],'#2b303a')}G.restore()}
    var mn=bras(q.aa,q.ae,0,T.arme&&q.b!=null?tient(T.arme,q.b):q.bout?tient('bouteille',-1.200):0);
    if(deux&&M===2&&!FL)C(mn[0]+Math.cos(q.b||0)*-9,mn[1]+Math.sin(q.b||0)*-9,6,T.gant||fon(T.p,.1));
    return mn}
  function motif(T,la,ve,t){var k=T.to,h=T.h,c=T.a||'#ffffff',i;
    if(k==='tee'){if(T.v0!==0)Q([-4,-41, 3,-30,11,-41],T.p);A(3.500,-41,8,.2,2.900,2.200,fon(h,.25));if(T.logo)C(4,-22,6,T.logo)}
    else if(k==='sweat'){L([1,-38,2,-26],1.800,'#f4f1ea');L([8,-38,8,-27],1.800,'#f4f1ea');R(-6,-14,21*la,11,4,fon(h,.18));L([-12*la,-37,0,-34,12*la,-37],5,fon(h,.22))}
    else if(k==='debardeur'){R(-20*la,-46,11*la,20,5,T.p);R(10*la,-46,12*la,16,5,T.p);Q([-7,-44, 3,-24,12,-44],T.p)}
    else if(k==='gilet'){R(-20*la,-27,42*la+ve,6,0,'#f4f1ea');R(-20*la,-14,42*la+ve,6,0,'#f4f1ea');P([1,-42,5,-20,9,-42],T.a||'#3a4a6a')}
    else if(k==='uni'){P([-1,-42,5,-29,11,-42],'#f4f1ea');P([4,-38,7,-38,8,-22,5.500,-18,3,-22],c);C(-7,-24,3.500,'#f0c23a');[[-10],[-2]].forEach(function(q){C(6,q[0],1.600,'#f0c23a')})}
    else if(k==='raye'){for(i=0;i<6;i++)R(-22*la,-38+i*8,46*la+ve,3.600,0,T.a||'#28427a')}
    else if(k==='veste'){Q([0,-42, 2,-20,4,8, 14,8,13*la,-4, 12,-20,9,-42],T.a||'#f4f1ea');L([0,-40,3,6],2,fon(h,.35));L([-12*la,-20,-5,-19],2,fon(h,.3))}
    else if(k==='costume'||k==='manteau'){Q([-2,-42, 2,-26,5,-15, 9,-26,13,-42],'#f4f1ea');P([3.500,-38,7.500,-38,8.500,-22,5.500,-17,3,-22],c);L([-4,-41,5,-15,14,-39],2.600,fon(h,.35));C(4,-8,1.800,fon(h,.5))}
    else if(k==='combi'){L([5,-40,5,4],2,'#f4f1ea');R(-22*la,-24,44*la,8,0,c);R(-10,-37,9,6,2,fon(h,.25))}
    else if(k==='pois'){[[-9,-30],[3,-20],[-5,-10],[11,-31],[10,-8]].forEach(function(q,i){C(q[0],q[1],4.500,['#ffd84a','#4ab0e8','#7bd84a'][i%3])});for(i=0;i<5;i++)C(-9+i*6,-37,5,'#ffffff')}
    else if(k==='tablier'){R(-8,-34,24*la,40,3,'#7a5230');L([-8,-34,-10,-42],2.400,'#5a3a20');L([14,-34,10,-42],2.400,'#5a3a20')}
    else if(k==='gi'){L([-8,-42,8,-20,6,4],3,c);L([14,-42,4,-22],3,fon(c,.3))}
    else if(k==='haillon'){L([-10,-30,-2,-24],2.400,fon(h,.4));R(4,-18,9,9,1.500,fon(h,.25));L([4,-18,13,-9],1.300,'#f4f1ea')}}

  /* ================= les poses ================= */
  var CLE=['la','ka','lb','kb','aa','ae','ba','be','le','b','b2','dy','to','te'];
  function eo(t){t=1-cl(t,0,1);return 1-t*t*t}
  function base(){return {la:.24,ka:.34,lb:-.26,kb:.22,aa:.75,ae:1.150,ba:.35,be:1.300,le:.05,b:null,b2:null,dy:0,to:0,te:0}}
  function courir(q,m,v){var s=Math.sin(m),c=Math.cos(m);v=v||1;q.la=s*.66*v;q.ka=.2+Math.max(0,c)*1.050*v;q.lb=-s*.66*v;q.kb=.2+Math.max(0,-c)*1.050*v;q.le=.1*v;q.ba=-s*.55;q.be=.75;q.te=Math.abs(c)*1.200}
  function poseHeros(h,t){var q=base(),p=h.ph/(X.DUR[h.st]||1),s,b=Math.sin(t*3.600+h.i);
    q.aa=.55;q.ae=.95;q.b=-1.050;
    if(h.st==='repos'){q.le=.05+b*.012;q.aa=.6+b*.04;q.ba=.2-b*.05;q.be=1.150;q.dy=b*.7+.7;q.b=-1.050+b*.04;q.ka=.42;q.la=.3}
    else if(h.st==='marche'){courir(q,h.ma);q.aa=.6+Math.sin(h.ma)*.24;q.b=-.95+Math.sin(h.ma*2)*.06}
    else if(h.st==='a1'){s=eo((p-.18)/.34);q.aa=2.900-s*1.700;q.ae=.5-s*.4;q.b=-2.500+s*3.250;q.le=-.12+s*.4;q.la=.3+s*.35;q.ka=.35+s*.2;q.lb=-.4;q.ba=-.4+s*-.5}
    else if(h.st==='a2'){s=eo((p-.18)/.34);q.aa=.7+s*1.700;q.ae=.1;q.b=1.050-s*2.700;q.le=.26-s*.18;q.la=.55;q.ka=.6;q.lb=-.42;q.ba=.6-s*1.200}
    else if(h.st==='a3'){s=eo((p-.15)/.3);q.aa=.2+s*1.340;q.ae=1.500-s*1.480;q.b=-.12+s*.12;q.le=-.05+s*.38;q.la=.3+s*.5;q.ka=.4+s*.35;q.lb=-.3-s*.35;q.ba=-.2-s*.9}
    else if(h.st==='a4'||h.st==='fort'){s=eo((p-.3)/.26);q.aa=3.250-s*2.150;q.ae=.15;q.b=-2.950+s*3.800;q.le=-.28+s*.72;q.la=.2+s*.62;q.ka=.3+s*.6;q.lb=-.35-s*.35;q.ba=2.900-s*2;q.be=.2;q.deux=1}
    else if(h.st==='charge'){s=cl(h.cg/.32,0,1);q.aa=2.900;q.ae=.35;q.b=-2.700+Math.sin(t*46)*.05*s;q.le=-.2;q.la=.42;q.ka=.7;q.lb=-.42;q.kb=.45;q.ba=2.600;q.be=.4;q.deux=1}
    else if(h.st==='as'){s=eo((p-.1)/.4);q.air=1;q.aa=3-s*1.900;q.b=-2.600+s*3.300;q.ae=.2;q.le=-.1+s*.5;q.la=.95;q.ka=1.700;q.lb=-.25;q.kb=1.150;q.ba=-.7}
    else if(h.st==='el'){q.aa=1.500;q.ae=.05;q.b=0;q.le=.55;q.la=1.050;q.ka=.75;q.lb=-.95;q.kb=.15;q.ba=-1.200;q.be=.3}
    else if(h.st==='tour'){q.aa=1.570;q.ae=0;q.b=0;q.ba=-1.570;q.be=0;q.la=.35;q.lb=-.35;q.le=0}
    else if(h.st==='esq'){q.air=1;q.la=1.500;q.ka=2.300;q.lb=1.150;q.kb=2.300;q.le=.75;q.aa=.9;q.ae=1.500;q.ba=.8;q.b=.3}
    else if(h.st==='mal'){q.le=-.38;q.aa=-.35;q.ae=.7;q.ba=-.7;q.b=.6;q.la=.45;q.lb=-.15;q.to=-.25}
    else if(h.st==='saut'){var u=cl(h.vz==null?0:h.vz/455,-1,1);q.air=1;q.la=.95;q.ka=1.550+u*.2;q.lb=-.3;q.kb=.8-u*.3;q.aa=1.300+u*.5;q.ba=-.9;q.be=.5;q.b=-1.250;q.le=.12}
    else if(h.st==='sol'||h.st==='ko'){q.air=1;q.la=.35;q.ka=.3;q.lb=-.1;q.kb=.45;q.aa=1.900;q.ae=.3;q.ba=-1.300;q.le=0;q.b=.4;if(h.ko&&h.rel>0){q.aa=1.200}}
    else if(h.st==='leve'){q.la=1;q.ka=1.700;q.lb=-.3;q.kb=1.500;q.le=.5;q.aa=.7;q.b=.6}
    else if(h.st==='joie'){s=Math.abs(Math.sin(t*6+h.i));q.aa=2.900;q.ae=.1;q.b=-1.570+Math.sin(t*6)*.2;q.ba=2.700;q.be=.2;q.dy=-s*0;q.la=.3;q.lb=-.3;q.ka=.3+s*.3;q.kb=.3+s*.3}
    return q}
  function poseVoyou(e,t){var T=e.T,q=base(),st=e.st,p=e.ph,s,b=Math.sin(t*3.200+e.s),ar=(T.arme||.5),w=!!TEN[e.k]&&!!TEN[e.k].arme;
    if(w)q.b=-1.150;q.aa=.85+b*.05;q.ae=1.500;q.ba=.55-b*.05;q.be=1.700;q.dy=b*.6+.6;
    if(st==='marche'||st==='meche'){courir(q,e.ma,st==='meche'?1.200:.9);q.aa=.7+Math.sin(e.ma)*.3;q.ae=1.300;if(st==='meche'){q.aa=2.400;q.ae=.4}}
    else if(st==='arme'||st==='elan'){s=eo(st==='elan'?p*1.500:p/ar*1.700);q.le=-.05-s*.24;q.la=.42;q.ka=.45;q.lb=-.42;q.aa=w||T.gros?.8+s*2.100:.8-s*1.500;q.ae=w||T.gros?.4:1.900;q.ba=.9;q.be=1.400;if(w)q.b=-1.150-s*1.650;if(T.gros&&!w){q.ba=2.700*s;q.be=.4}if(T.sp==='jette'){q.aa=2.700*s;q.ae=.7;q.bout=1}if(st==='elan'){q.le=.42*s;q.aa=-.8;q.ba=-.6;q.la=.9;q.ka=1.100}q.dy=s*3}
    else if(st==='poing'){s=eo(p/.09);q.aa=s*1.570;q.ae=1.900*(1-s);q.le=.24*s;q.la=.55;q.ka=.5;q.lb=-.5;q.ba=.4;q.be=1.900}
    else if(st==='poing2'){s=eo(p/.09);q.ba=s*1.570;q.be=1.900*(1-s);q.aa=.3;q.ae=2;q.le=.28*s;q.la=.5;q.lb=-.5}
    else if(st==='pied'){s=eo(p/.1);q.la=1.550*s;q.ka=.9*(1-s);q.lb=-.1;q.le=-.3*s;q.aa=.2;q.ba=-.7}
    else if(st==='swing'||st==='toupie'){s=eo(p/.16);q.aa=2.900-s*1.700;q.ae=.15;q.b=-2.800+s*3.500;q.le=-.29+s*.6;q.la=.4+s*.35;q.ka=.6;q.lb=-.6;q.ba=.2;if(st==='toupie'){q.aa=1.570;q.b=0;q.le=.05}}
    else if(st==='slam'){s=eo(p/.14);q.aa=2.900-s*1.900;q.ae=.2;q.ba=2.800-s*1.900;q.be=.2;q.le=-.2+s*.62;q.la=.5;q.ka=.35+s*.6;q.lb=-.5;q.kb=.4+s*.4;if(w)q.b=-2.600+s*3.300}
    else if(st==='jette'){s=eo(p/.14);q.aa=2.800-s*1.900;q.ae=.4-s*.4;q.le=-.15+s*.42;q.la=.5;q.lb=-.45;q.ba=-.4;if(w)q.b=-2+s*2}
    else if(st==='mal'){q.le=-.34;q.aa=-.4;q.ae=.7;q.ba=-.9;q.be=.6;q.la=.4;q.lb=-.12;q.to=-.3;if(w)q.b=.5}
    else if(st==='sonne'){q.le=Math.sin(t*5)*.12+.12;q.aa=.1;q.ae=.2;q.ba=-.1;q.be=.2;q.to=Math.sin(t*5+1)*.2;q.ka=.7;q.kb=.6;q.la=.4;if(w)q.b=1.100}
    else if(st==='sol'){q.air=1;q.la=.4;q.ka=.4;q.lb=-.05;q.kb=.5;q.aa=2.100;q.ae=.2;q.ba=-1.500;q.be=.3;q.le=0;if(w)q.b=.4}
    else if(st==='leve'){q.la=1;q.ka=1.700;q.lb=-.3;q.kb=1.500;q.le=.5;q.aa=.7;if(w)q.b=.6}
    else if(st==='crie'||st==='joie'){s=Math.sin(t*30)*.04;q.aa=2.350+s;q.ae=.55;q.ba=2.350-s;q.be=.55;q.le=-.16;q.la=.42;q.lb=-.42;q.to=-.15;if(w)q.b=-1.570}
    else if(st==='bond'){q.air=1;q.la=1;q.ka=1.700;q.lb=.3;q.kb=1.500;q.aa=2.800;q.ae=.2;q.ba=2.600;q.be=.2;q.le=.1;if(w)q.b=-1.570}
    else if(st==='fonce'){courir(q,e.ma,1.250);q.le=.55;q.aa=1.100;q.ae=1.600;q.ba=-1;if(w)q.b=-.2}
    else if(st==='flamme'||st==='souffle'){q.aa=1.450;q.ae=.1;q.ba=1.300;q.be=.2;q.le=.16;q.la=.5;q.lb=-.5;q.to=.1;if(w)q.b=0}
    return q}
  /* une pose se fond dans la suivante, sans saut */
  function fond(e,q,dt,vif){var P=e._p;if(!P){e._p=Object.assign({},q);return e._p}var k=1-Math.exp(-dt*(vif?46:19));CLE.forEach(function(n){if(q[n]==null)P[n]=null;else if(P[n]==null)P[n]=q[n];else P[n]+=(q[n]-P[n])*k});P.air=q.air;P.deux=q.deux;P.bout=q.bout;return P}

  /* ================= les tenues ================= */
  var PEAU=['#e8b48a','#c98a5e','#f0c4a0','#8f5a3a','#d9a074','#6e452e'],CHV=['#2a1c16','#5a3a22','#8a5a2a','#1a1418','#c98a3a'];
  var TEN={
    voyou:{to:'sweat',m:2,b:'#39435e',s:'#e8e4da',hs:['#4a6fb8','#7a8a4a','#a8524a','#5a6474','#8a5a9a'],chs:['envers','bonnet',0,'capuche'],ccs:['#d8453a','#2f8f6a','#e0a030']},
    batte:{to:'veste',m:2,b:'#2f3444',s:'#5a3a28',hs:['#7a4a30','#3f4a5e','#6a2f3a'],a:'#e8e0d0',chs:['envers',0,'bandeau'],ccs:['#e0a030','#d8453a'],arme:'batte'},
    rapide:{to:'combi',m:2,b:'#23303f',s:'#ffffff',hs:['#22b07a','#e8622a','#3a7ae0'],a:'#f4f1ea',chs:['bandeau'],ccs:['#ffd84a','#ff5a4a'],bh:1},
    lanceur:{to:'tee',m:1,b:'#4a4038',s:'#7a4a2a',hs:['#d8a02a','#5aa06a','#b85a7a'],chs:['capuche','casquette'],ccs:['#5a6a3a','#8a4a2a','#3a4a6a']},
    bouclier:{to:'gilet',m:2,b:'#3a4a6a',s:'#5a4030',hs:['#ff9a1a','#e8d020'],a:'#3a4a6a',chs:['casque'],ccs:['#ffd02a','#f4f1ea','#e2463a'],bouc:1},
    costaud:{to:'debardeur',m:0,b:'#3f4658',s:'#3a2a24',hs:['#c8453a','#e8e4da','#3a3f4c'],chs:[0,'bandeau'],ccs:['#e2463a'],la:1.180,ve:7,v:['barbe'],co:0},
    matelot:{to:'raye',m:2,b:'#28427a',s:'#2a2a33',hs:['#f4f1ea'],a:'#3a5aa0',chs:['marin'],v:['mous'],arme:'rame'},
    petard:{to:'pois',m:2,b:'#7a3ab0',s:'#e2463a',hs:['#ff6aa0','#4ab0e8'],chs:['clown'],ccs:['#3a7ae0','#22b07a'],p:'#f8ece4',v:['maq','nez'],gant:'#ffffff'},
    luge:{to:'combi',m:2,b:'#2a3a6a',s:'#4a5260',hs:['#e2463a','#3aa0e0','#8a4ae0'],a:'#ffd84a',chs:['bonnet'],ccs:['#e2463a','#3a7ae0','#22a06a'],v:['lunettes'],gant:'#2b303a',col:'#ffd84a'},
    soudeur:{to:'tablier',m:2,b:'#3a4250',s:'#3a2a24',hs:['#5a7090','#6a6458'],chs:['soudeur'],gant:'#c98a3a',la:1.080},
    ninja:{to:'gi',m:2,b:'#23202e',s:'#23202e',hs:['#332e44','#2a3a3a','#4a2430'],a:'#e2463a',chs:['cagoule'],memeC:1,ce:'#e2463a',r3:'#4a4458'},
    /* boss */
    momo:{to:'debardeur',m:0,h:'#f4f1ea',b:'#39435e',s:'#2a2a33',la:1.340,ve:17,co:0,p:'#e8b48a',c:'#3a2418',v:['mous','joue'],ce:'#6a3a1e',gt:1.020},
    fusee:{to:'combi',m:2,h:'#e2361b',b:'#23202e',s:'#ffffff',a:'#ffd84a',ch:'casque',cc:'#ffd84a',c:'#1a1418',p:'#8f5a3a',v:['lunettes'],patin:1,la:1.050},
    ctrl:{to:'uni',m:2,h:'#2c4a86',b:'#1f2f55',s:'#1a1c26',a:'#c8322a',ch:'kepi',cc:'#2c4a86',co:1,c:'#5a5a62',p:'#f0c4a0',v:['mous','lunettes'],la:1.140,ve:5},
    chef:{to:'gilet',m:1,h:'#ff8a1a',b:'#5a4632',s:'#6a4a2a',a:'#3a4a6a',ch:'casque',cc:'#f4f1ea',co:1,c:'#6a3a1e',p:'#d9a074',v:['barbe'],la:1.300,ve:10,gant:'#d8b070',arme:'masse'},
    harpon:{to:'manteau',m:2,h:'#7a1f2a',b:'#2a2a33',s:'#2a1a14',a:'#1a1418',ch:'tricorne',cc:'#2a2030',co:4,c:'#1a1418',p:'#d9a074',v:['barbe','balafre'],la:1.200,arme:'crochet'},
    zozo:{to:'pois',m:2,h:'#ffd84a',b:'#e2361b',s:'#3a7ae0',ch:'clown',cc:'#8a3ae0',p:'#f8ece4',c:'#ff7a1a',v:['maq','nez'],la:1.120,ve:12,gant:'#ffffff',gt:1.160},
    yeti:{r:'yeti',m:2,h:'#dfe8f6',b:'#dfe8f6',s:'#dfe8f6',p:'#7fa3d8',c:'#4a6aa0',la:1.440,gant:'#7fa3d8',lb:1.220,gt:1.050},
    rats:{r:'rat',to:'manteau',m:2,h:'#4a5a3a',b:'#3a3040',s:'#5a4a40',a:'#7bd84a',ch:'couronne',p:'#8b7f86',c:'#5a4a50',la:1.100,ve:6,cape:'#6a2a5a',queue:1,arme:'sceptre',gant:'#c88a94'},
    meca:{r:'robot',m:2,h:'#8d99aa',b:'#69727f',s:'#4a5260',p:'#a9b5c4',c:'#333',la:1.300,gant:'#ffb02a',lb:1.150},
    boss:{to:'costume',m:2,h:'#2a2433',b:'#231e2c',s:'#0f0d14',a:'#e2361b',co:null,ch:'cretes',cc:'#e2361b',c:'#2a1c16',p:'#c98a5e',v:['lunettes','balafre'],la:1.260,cape:'#8a1a1a',ce:'#e6c25a',gant:'#1a1720'}
  };
  function tenue(e){if(e._t)return e._t;var K=TEN[e.k]||TEN.voyou,s=e.s||0,T={},k;for(k in K)T[k]=K[k];function un(l,d){return l[(s>>d)%l.length]}
    if(!T.p)T.p=un(PEAU,1);if(!T.c)T.c=un(CHV,2);if(T.hs)T.h=un(T.hs,3);if(T.chs)T.ch=un(T.chs,4)||null;if(T.ccs)T.cc=un(T.ccs,5);if(T.memeC)T.cc=T.h;if(T.ch==='capuche'&&T.to==='sweat')T.cc=T.h;if(T.co===undefined)T.co=un([1,2,1,3,9],6);if(!T.v)T.v=s%5===0?['balafre']:s%7===0?['mous']:[];return e._t=T}
  var CJ=['#e2361b','#2f7fe0','#1f9d5a','#e0a000'];
  /* al = [peau, cheveux, haut, bas, chaussures, coiffure] comme dans Saute-Pixel */
  function tenueJ(al,i){return {p:al[0],c:al[1],h:al[2],b:al[3],s:al[4],co:al[5]==null?1:al[5],to:'tee',m:1,ch:'bandana',cc:CJ[i%4],gant:'#f4f1ea',logo:null,r3:cla(al[4],.6)}}

  /* ================= les bêtes ================= */
  function chien(e,t){var c=['#8a5a34','#3a3440','#c8a070'][e.s%3],o=fon(c,.28),m=e.ma*1.300,air=e.st==='bond',st=e.st,s=Math.sin(m),ko=e.ko||st==='sol',ar=st==='arme',dy=ar?5:st==='marche'?Math.abs(Math.cos(m))*-3:0;
    [[-19,-s,1],[13,s,1],[-15,s,0],[17,-s,0]].forEach(function(q){var a=air?(q[0]<0?-.9:.9):ko?.6:st==='marche'||st==='fonce'?q[1]*.75:ar?.35:.05,x=q[0],y=-23+dy,kx=x+Math.sin(a)*11,ky=y+Math.cos(a)*11,fx=kx+Math.sin(a*.4)*11,fy=Math.min(-3,ky+Math.cos(a*.4)*11);membre([x,y,kx,ky,fx,fy],8.500,6,q[2]?o:c,q[2]?o:c);E(fx+2.500,fy+1,5.500,3.600,q[2]?o:c)});
    L([-24,-32+dy,-34,-42+dy+Math.sin(t*14)*5],5.500,c);
    Q([-26,-26+dy, -28,-42+dy,-10,-40+dy, 8,-39+dy,20,-43+dy, 30,-36+dy,24,-24+dy, 8,-15+dy,-6,-19+dy, -22,-15+dy,-26,-26+dy],c);if(d2()){G.globalAlpha=.3;Q([-24,-24+dy, 0,-18+dy,24,-26+dy, 6,-12+dy,-6,-17+dy, -20,-14+dy,-24,-24+dy],'#1a1030');G.globalAlpha=1}
    L([17,-38+dy,24,-32+dy],6,'#d8322a');G.save();G.translate(29,-47+dy+(ar?4:0));G.rotate(ar?.2:air?-.2:0);P([-10,-7,-11,-21,-1,-12],o);Q([-11,-3, -10,-15,2,-13, 12,-12,14,-4, 25,-4,24,4, 14,10,2,9, -10,8,-11,-3],c);P([3,-11,6,-22,11,-9],c);if(d2()){C(24,-1.500,3.200,INK);if(ko){L([3,-6,9,0],2.200,INK);L([9,-6,3,0],2.200,INK)}else{E(7,-4,3.200,3.600,'#fff');C(8,-3.800,1.800,INK);L([2,-9,11,-6.500],2.400,INK)}if(ar||air||st==='marche'){Q([10,4, 18,6,23,4, 18,11,11,8],'#7a2430');P([13,4.500,14.500,8,16,4.800],'#fff');P([19,4.500,20,7.500,21.500,4.500],'#fff')}}G.restore()}
  function rat(e,t){var c=['#7a7078','#5a5460','#8a7a6a'][e.s%3],m=e.ma*1.500,s=Math.sin(m),ko=e.ko||e.st==='sol';L([-15,-9,-28,-7+Math.sin(t*8)*3,-37,-12+Math.sin(t*8+1)*4],3.200,'#d08a94');[[-9,s],[9,-s],[-5,-s],[13,s]].forEach(function(q){L([q[0],-7,q[0]+q[1]*5,-2],4,fon(c,.2))});Q([-18,-9, -14,-26,4,-22, 17,-22,29,-8, 30,-4,24,-4, 4,-2,-12,-3, -19,-3,-18,-9],c);C(9,-22,5.500,c);if(d2()){C(9,-22,3,'#e0a0a8');C(28,-6.500,2.600,'#e08a94');if(ko){L([14,-15,19,-10],1.800,INK);L([19,-15,14,-10],1.800,INK)}else{C(17,-13,2.800,'#ff4a3a');C(17.800,-13.600,1,'#fff')}P([22,-4,23,0,25,-4],'#fff')}}

  /* ================= un personnage à sa place ================= */
  /* deux passages : contour puis couleurs. fl = tout blanc (il vient de prendre un coup), en = lueur dorée d'un voyou d'élite */
  function deux(f,fl){M=1;FL='';f();M=2;FL=fl&&fl!==2?'#ffffff':'';TE=fl===2;f();FL='';TE=0;M=0;G.globalAlpha=1}
  function heros(g,h,T,t,dt,k){G=g;var st=h.st,P=fond(h,poseHeros(h,t),dt,/^(a|fort|el|esq|tour)/.test(st)),sq=h.sq||0,ro=0,sx=h.f*k;
    g.save();if(h.sol>0||h.ko){var vol=h.z>6;g.translate(0,vol?-26*k:-13*k);ro=vol?-1.050:-1.500}if(st==='esq'){g.translate(0,-38*k);ro=h.ph/X.DUR.esq*TAU*.98}
    if(st==='tour'){var c=Math.cos(h.ph*27);sx=k*(Math.abs(c)<.3?(c<0?-.3:.3):c)}g.scale(sx*(1+sq*.16),k*(1-sq*.16));if(ro)g.rotate(ro);if(h.sol>0||h.ko)g.translate(0,58);if(st==='esq')g.translate(-6,62);
    T.arme=X.ARMES[h.arme||0].id;if(h.st==='ko')T.arme=null;deux(function(){corps(P,T,{t:t,hu:h.ko?'ko':h.sol>0||st==='mal'?'mal':/^(a|fort|el|tour|charge)/.test(st)?'fache':st==='joie'?'joie':'',s:h.i})},h.fl>0);g.restore()}
  function voyou(g,e,t,dt,k){G=g;var T=e.T,st=e.st,gr=k*(T.gros||1),sq=e.sq||0,bas=T.bas,ro=0;g.save();
    if((e.sol>0||e.ko)){var vol=e.z>6;g.translate(0,(vol?-24:bas?-6:-13)*gr);ro=vol?-.95:bas?2.600:-1.500;if(vol)ro-=Math.min(2,Math.abs(e.vx||0)/420)}
    var sx=e.f*gr;if(st==='toupie'){var c=Math.cos(e.ph*24);sx=gr*(Math.abs(c)<.3?.3:c)}g.scale(sx*(1+sq*.14),gr*(1-sq*.14));if(ro){g.rotate(ro);g.translate(0,bas?20:58)}
    if(e.gel>0)g.translate(Math.sin(t*60),0);
    if(bas)deux(function(){(e.k==='rat'?rat:chien)(e,t)},e.fl>0);else{var P=fond(e,poseVoyou(e,t),dt,/^(poing|pied|swing|slam|jette)/.test(st)),U=tenue(e),hu=e.ko||st==='sonne'?'ko':e.sol>0||st==='mal'?'mal':st==='arme'||st==='crie'||st==='elan'||T.boss?'fache':'';deux(function(){corps(P,U,{t:t,hu:hu,s:e.s%7,gc:e.gc>0||e.ko||e.sol>0})},e.fl>0&&(T.boss?2:1))}
    g.restore()}
  /* juste la tête, pour les cartouches en haut de l'écran */
  function portrait(g,T,x,y,k,hu,t){G=g;g.save();g.translate(x,y);g.scale(k,k);deux(function(){tete(T,hu||'',t||0,0)});g.restore()}
  function armeSeule(g,id,x,y,k,a,t){G=g;g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);g.translate(-28,0);deux(function(){arme(id,t||0)});g.restore()}
  /* dessine n'importe quoi avec le même contour propre : f reçoit les formes */
  var F={C:C,E:E,P:P,R:R,Q:Q,L:L,A:A,det:d2,al:function(v){if(M===2)G.globalAlpha=v}};
  function trait(g,f,fl){G=g;deux(function(){f(F)},fl)}
  return {heros:heros,voyou:voyou,portrait:portrait,arme:armeSeule,trait:trait,tenue:tenue,tenueJ:tenueJ,TEN:TEN,CJ:CJ,mix:mix,fon:fon,cla:cla,INK:INK}
})();

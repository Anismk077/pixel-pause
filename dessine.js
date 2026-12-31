/* Pixel Pause — Dessine et devine.
   Salon : Classique (un dessine, les autres devinent), Mot secret (chacun dessine le mot d'un autre), Téléphone dessiné (phrase, dessin, phrase, dessin…).
   Un seul écran : le dessinateur tient l'appareil, les autres devinent à voix haute. Solo : le robot dessine, à toi de deviner.
   Base commune : soirees.js. Mots : draw-words.js. Dessins du robot : dessine-robot.js. */
(function(){
  'use strict';
  var esc=PP.esc,net=PP.net,sfx=PP.sfx,F=PP_FETE,DW=window.DRAW_WORDS,ROB=window.DESSINS_ROBOT,W=800,H=600,CFG=['easy','mid','hard','exp'],NB=10,TR=[40,34,28,24];
  var LV=[['facile','Facile',1],['moyen','Moyen',1.3],['difficile','Difficile',1.6]];
  function norm(s){return (s||'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/^(le|la|les|un|une|des|l|the|a|an)\s+|^l'/,'').replace(/[^a-z0-9]/g,'')}
  function lev(a,b){if(a===b)return 0;var m=a.length,n=b.length;if(!m)return n;if(!n)return m;var p=[],i,j;for(j=0;j<=n;j++)p[j]=j;
    for(i=1;i<=m;i++){var prev=p[0];p[0]=i;for(j=1;j<=n;j++){var t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}return p[n]}
  /* bonne réponse : identique, ou une faute de frappe sur un mot assez long, ou un pluriel ; en français ou dans la langue du site */
  function trad(w){var t=PP.t?PP.t(w):w;return t||w}
  function deux(w,f){return f(w)||trad(w)!==w&&f(trad(w))}
  function juste(g,w){var a=norm(g);return !!a&&!!deux(w,function(x){var b=norm(x);return a===b||a===b+'s'||a+'s'===b||b.length>=6&&lev(a,b)<=1})}
  function proche(g,w){var a=norm(g);return !!a&&!!deux(w,function(x){var b=norm(x);return b.length>=4&&lev(a,b)<=2})}
  function hasard(l){return PP.pick(DW[l||PP.pick(['facile','moyen','difficile'])])}

  /* ================= la feuille : une liste de gestes {i,t:'l'|'f'|'x',c,w,p}, la même chez tout le monde ================= */
  var cv=document.createElement('canvas'),g;cv.width=W;cv.height=H;g=cv.getContext('2d',{willReadFrequently:true});
  var D={ops:[],col:'#141210',w:10,outil:'l',cur:null,cle:null,peut:false,env:[],n:0,tete:Math.random().toString(36).slice(2,6)},IM={},anim=0;
  function blanc(){g.fillStyle='#fffdf6';g.fillRect(0,0,W,H)}
  function vide(){D.ops=[];D.cur=null;D.env=[];cancelAnimationFrame(anim);anim=0;blanc()}
  function trait(c,w,p,de){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[de],p[de+1]);if(p.length<=de+2)g.lineTo(p[de]+.1,p[de+1]);for(var i=de+2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
  function remplit(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;var im=g.getImageData(0,0,W,H),d=new Uint32Array(im.data.buffer),b=im.data,k=(y*W+x)*4,r=b[k],v=b[k+1],u=b[k+2],n=parseInt(c.slice(1),16),R=n>>16,V=n>>8&255,U=n&255,vu=new Uint8Array(W*H),pile=[y*W+x],neuf=(255<<24|U<<16|V<<8|R)>>>0;
    if(Math.abs(r-R)+Math.abs(v-V)+Math.abs(u-U)<12)return;function ok(q){var z=q*4;return !vu[q]&&Math.abs(b[z]-r)+Math.abs(b[z+1]-v)+Math.abs(b[z+2]-u)<110}
    while(pile.length){var q=pile.pop();if(vu[q])continue;var l=q%W,b0=q-l,a=l,z=l;while(a>0&&ok(b0+a-1))a--;while(z<W-1&&ok(b0+z+1))z++;for(var i=a;i<=z;i++){var o=b0+i;vu[o]=1;if(o>=W&&ok(o-W)&&(i===a||!ok(o-W-1)))pile.push(o-W);if(o<W*(H-1)&&ok(o+W)&&(i===a||!ok(o+W-1)))pile.push(o+W)}}
    /* on déborde d'un pixel pour ne pas laisser de liseré blanc autour */
    for(i=0;i<W*H;i++)if(vu[i]||(i%W&&vu[i-1])||(i%W<W-1&&vu[i+1])||(i>=W&&vu[i-W])||(i<W*(H-1)&&vu[i+W]))d[i]=neuf;g.putImageData(im,0,0)}
  function pose(o){if(o.t==='x')blanc();else if(o.t==='f')remplit(o.p[0],o.p[1],o.c);else trait(o.c,o.w,o.p,0)}
  function refait(){blanc();var k=0;D.ops.forEach(function(o,i){if(o.t==='x')k=i});D.ops.slice(k).forEach(pose)}
  function recoitGeste(d){if(d.t==='dw-u'){D.ops=D.ops.filter(function(o){return o.i!==d.i});refait();return}if(d.t==='dw-all'){D.ops=d.ops||[];refait();return}
    var o=d.o;if(!o||!o.p||o.p.length>4000)return;var a=D.ops.filter(function(q){return q.i===o.i})[0];if(a&&a.t==='l'){var n=a.p.length;a.p=a.p.concat(o.p);trait(a.c,a.w,a.p,n-2);return}D.ops.push(o);pose(o)}
  function envoie(o){if(D.direct)net.relay({t:'dw-o',o:o})}
  function pos(e){var r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.left)/r.width*W),Math.round((e.clientY-r.top)/r.height*H)]}
  function ajoute(o){o.i=D.tete+(++D.n);D.ops.push(o);pose(o);envoie(o);return o}
  cv.addEventListener('pointerdown',function(e){if(!D.peut||e.button)return;e.preventDefault();var p=pos(e);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(D.outil==='f'){ajoute({t:'f',c:D.col,p:p});return}try{cv.setPointerCapture(e.pointerId)}catch(x){}D.cur=ajoute({t:'l',c:D.outil==='g'?'#fffdf6':D.col,w:D.outil==='g'?Math.max(24,D.w*2):D.w,p:p});D.env=[];D.doigt=e.pointerId;D.te=performance.now()});
  cv.addEventListener('pointermove',function(e){var o=D.cur;if(!o||e.pointerId!==D.doigt)return;e.preventDefault();(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(function(x){var p=pos(x),n=o.p.length;if(Math.abs(p[0]-o.p[n-2])+Math.abs(p[1]-o.p[n-1])<3||n>3900)return;o.p.push(p[0],p[1]);D.env.push(p[0],p[1]);trait(o.c,o.w,o.p,n-2)});if(performance.now()-D.te>60)pousse()});
  function pousse(){if(D.cur&&D.env.length)envoie({i:D.cur.i,t:'l',c:D.cur.c,w:D.cur.w,p:D.env});D.env=[];D.te=performance.now()}
  function leve(e){if(D.cur&&e.pointerId===D.doigt){pousse();D.cur=null}}cv.addEventListener('pointerup',leve);cv.addEventListener('pointercancel',leve);cv.style.touchAction='none';
  function photo(){var c=document.createElement('canvas');c.width=480;c.height=360;c.getContext('2d').drawImage(cv,0,0,480,360);return c.toDataURL('image/jpeg',.72)}

  /* le robot trace un dessin, petit à petit : gestes préparés une fois, puis dévoilés selon le temps */
  var CO={k:'#141210',r:'#e2361b',o:'#ff8a3d',j:'#f3c623',v:'#2f8a3a',b:'#3fa9ff',m:'#7a4e28',g:'#9a9a9a',p:'#ff7eb6',u:'#b072e0',w:'#ffffff'};
  function gestes(txt){var c='#141210',w=7,l=[];txt.split(';').forEach(function(s){var a=s.trim().split(/\s+/),k=a[0],n=a.slice(1).filter(function(x){return x!=='Z'}).map(function(x){return x*10}),p=[],i;if(CO[k]&&!n.length){c=CO[k];return}if(k==='W'){w=n[0]/10;return}
      if(k==='F'){l.push({t:'f',c:c,p:n});return}
      if(k==='C'||k==='E'){var rx=n[2],ry=k==='C'?n[2]:n[3],d=k==='E'&&n.length>4?n[4]/10:0,f=k==='E'&&n.length>4?n[5]/10:360,m=Math.max(14,Math.round((f-d)/9));for(i=0;i<=m;i++){var t=(d+(f-d)*i/m)*Math.PI/180;p.push(n[0]+Math.cos(t)*rx,n[1]+Math.sin(t)*ry)}}
      else{if(k==='R')n=[n[0],n[1],n[0]+n[2],n[1],n[0]+n[2],n[1]+n[3],n[0],n[1]+n[3],n[0],n[1]];if(a[a.length-1]==='Z')n=n.concat(n.slice(0,2));for(i=0;i<n.length-2;i+=2){var e=Math.max(1,Math.round(Math.hypot(n[i+2]-n[i],n[i+3]-n[i+1])/18));for(var j=0;j<e;j++)p.push(n[i]+(n[i+2]-n[i])*j/e,n[i+1]+(n[i+3]-n[i+1])*j/e)}p.push(n[n.length-2],n[n.length-1])}
      l.push({t:'l',c:c,w:w,p:p})});return l}
  function long(o){return o.t==='f'?14:o.p.length/2+3}
  function robot(txt,duree,debut,fini){cancelAnimationFrame(anim);blanc();var l=gestes(txt),tot=l.reduce(function(s,o){return s+long(o)},0),k=0,av=0,fait=0,t0=performance.now()-debut;
    (function f(){if(!cv.isConnected){anim=0;return}var but=tot*Math.min(1,(performance.now()-t0)/duree);while(k<l.length){var o=l[k],n=long(o);if(fait+n<=but){if(o.t==='f')pose(o);else trait(o.c,o.w,o.p,Math.max(0,av));fait+=n;k++;av=0;continue}if(o.t==='l'){var q=Math.min(o.p.length,Math.floor(but-fait)*2);if(q>av+2){trait(o.c,o.w,o.p.slice(0,q),av);av=q-2}}break}
      if(k<l.length)anim=requestAnimationFrame(f);else{anim=0;if(fini)fini()}})()}

  /* ================= les parties (chef) ================= */
  function lance(A,J,R){var G=A.G;vide();J.forEach(function(j){j.pts=0});G.log=[];G.R={s:R.s,t:R.t};G.IM={};IM={};G.nf=0;
    if(A.ctx==='solo'){G.m='robot';G.d=R.dif;G.k=-1;G.bon=0;var s=Object.keys(ROB.simple),f=Object.keys(ROB.fin);G.l=PP.shuffle(R.dif===0?s:R.dif===1?PP.shuffle(s).slice(0,4).concat(PP.shuffle(f).slice(0,6)):f).slice(0,NB);tourRobot(A);return}
    G.m=A.ctx==='seul'?'classique':R.m;
    if(G.m==='classique'){G.ri=-1;suivant(A)}else if(G.m==='secret'){G.mots={};A.phase('ecrit',50,function(){croquis(A)})}else{G.ch=J.map(function(){return []});G.e=0;etape(A)}}
  function ici(G){return G.J.filter(function(j){return !j.parti})}
  function dit(G,o){G.log.push(o);if(G.log.length>40)G.log.shift()}
  function trouve(G,id){return G.J.filter(function(j){return j.id===id})[0]}
  function image(G,k,src){if(!/^data:image\/jpeg;base64,/.test(src||'')||src.length>160000)return;G.IM[k]=src;IM[k]=src;if(A.ctx==='salon')net.broadcast({t:'rel',from:'host',d:{t:'dw-im',k:k,s:src}})}

  /* --- classique, en salon ou sur un seul écran --- */
  function suivant(A){var G=A.G,n=G.J.length*G.R.t;do G.ri++;while(G.ri<n&&G.J[G.ri%G.J.length].parti);if(G.ri>=n||ici(G).length<2){finClasse(A);return}
    G.de=G.J[G.ri%G.J.length].id;G.mot=null;G.ok={};G.log=[];G.choix=LV.map(function(l){return hasard(l[0])});G.nf++;G.feuille='c'+G.nf;
    if(A.ctx==='seul')A.phase('passe');else A.phase('choix',15,function(){prend(A,1)})}
  function prend(A,i){var G=A.G;G.mot=G.choix[i];G.lv=i;var m=trad(G.mot),montre={},l=[],k;for(k=0;k<m.length;k++)if(/[a-zà-ÿ0-9]/i.test(m[k]))l.push(k);G.vus=montre;G.max=Math.floor(l.length/3);
    G.trou=function(){return m.split('').map(function(c,i){return montre[i]||l.indexOf(i)<0?c:'_'}).join('')};A.phase('dessin',G.R.s,function(){devoile(A)});
    var cl=G.cle,n=0;(function indice(){PP.apres(function(){if(A.G!==G||G.cle!==cl||n>=G.max)return;var r=l.filter(function(i){return !montre[i]});montre[PP.pick(r)]=1;n++;A.diffuse();indice()},G.R.s*1000*(n?.55/Math.max(1,G.max):.4))})()}
  function gagneMot(A,j){var G=A.G,r=Math.max(0,G.butoir-PP.temps())/1000/G.R.s,p=Math.round((100+300*r+(Object.keys(G.ok).length?0:50))*LV[G.lv][2]);G.ok[j.id]=p;j.pts+=p;var d=trouve(G,G.de);d.pts+=Math.round(60*LV[G.lv][2]);dit(G,{n:j.n,k:'ok',m:'+'+p})}
  function devoile(A){A.phase('mot',A.ctx==='seul'?0:6,function(){suivant(A)})}
  function classe(A,t){return A.G.J.slice().sort(function(a,b){return b.pts-a.pts}).map(function(j){return {id:j.id,n:j.n,k:j.pts,t:j.pts+' pts'}})}
  function finPts(A,h){var r=classe(A),m=r[0].k,w=m?r.filter(function(x){return x.k===m}):[];A.finit(w.length===1?'<span translate="no">'+esc(w[0].n)+'</span> <span>gagne !</span>':'Égalité !','',r,w.length<r.length?w.map(function(x){return x.id}):[],h)}
  function finClasse(A){finPts(A,'')}

  /* --- mot secret --- */
  function croquis(A){var G=A.G,ids=G.J.map(function(j){return j.id}),p,n=0;ids.forEach(function(i){if(!G.mots[i])G.mots[i]=hasard()});do p=PP.shuffle(ids);while(p.some(function(x,i){return x===ids[i]})&&++n<300);
    G.pour={};ids.forEach(function(id,i){G.pour[id]=p[i]});G.nf++;G.feuille='s'+G.nf;G.fini={};A.phase('croquis',G.R.s+20,function(){ramasse(A,function(){G.gi=-1;G.ordre=PP.shuffle(ids.filter(function(i){return G.IM['s:'+i]}));expo(A)})})}
  /* les dessins pas encore envoyés arrivent pendant ces deux secondes */
  function ramasse(A,puis){A.G.apres=puis;A.phase('ramasse',2.5,puis)}
  function expo(A){var G=A.G;G.gi++;if(G.gi>=G.ordre.length){if(G.ordre.length<2){finPts(A,'');return}G.vx={};A.phase('votes',30,function(){finSecret(A)});return}G.dv={};A.phase('expo',40,function(){verite(A)})}
  function verite(A){var G=A.G,d=G.ordre[G.gi],a=G.pour[d],m=G.mots[a],R=[],b=0;G.J.forEach(function(j){if(j.id===d)return;var x=G.dv[j.id]||{},t=j.id!==a&&juste(x.m,m),q=j.id!==a&&x.q===a;if(t){j.pts+=300;trouve(G,d).pts+=100}if(q)j.pts+=200;else if(j.id!==a&&!j.parti)b++;R.push({n:j.n,m:x.m||'',q:x.q?trouve(G,x.q).n:'',t:t,o:q,a:j.id===a})});trouve(G,a).pts+=50*b;G.res={l:R,b:b,a:trouve(G,a).n,m:m};A.phase('verite',10,function(){expo(A)})}
  function finSecret(A){var G=A.G,n={},b=null;Object.keys(G.vx).forEach(function(i){var k=G.vx[i];n[k]=(n[k]||0)+1});Object.keys(n).forEach(function(k){trouve(G,k).pts+=150*n[k];if(!b||n[k]>n[b])b=k});finPts(A,b?'<div class="dw-prix"><img alt="" src="'+G.IM['s:'+b]+'"><span>Plus beau dessin : <b translate="no">'+esc(trouve(G,b).n)+'</b></span></div>':'')}

  /* --- téléphone dessiné --- */
  function etapes(G){return Math.min(G.J.length,8)}
  function carnet(G,i){return ((i-G.e)%G.J.length+G.J.length)%G.J.length}
  function etape(A){var G=A.G;if(G.e>=etapes(G)){G.a=0;G.b=0;livre(A);return}G.fini={};G.nf++;G.feuille='t'+G.nf;
    if(G.e%2)A.phase('tdessin',G.R.s,function(){ramasse(A,function(){boucle(A)})});else A.phase('tecrit',G.e?45:50,function(){boucle(A)})}
  function boucle(A){var G=A.G;G.ch.forEach(function(c,k){if(c.length<=G.e){var i=(k+G.e)%G.J.length;c.push({n:G.J[i].n,m:G.e%2?null:G.e?'…':hasard(),im:G.e%2?'vide':null})}});G.e++;etape(A)}
  function rend(A,i,o){var G=A.G,c=G.ch[carnet(G,i)];if(c.length>G.e){if(o.m)c[G.e].m=o.m;return}o.n=G.J[i].n;c[G.e]=o;G.fini[G.J[i].id]=1}
  function livre(A){A.phase('livre',9,function(){tourne(A)})}
  function tourne(A){var G=A.G;if(G.b<G.ch[G.a].length-1)G.b++;else if(G.a<G.ch.length-1){G.a++;G.b=0}else{A.finit('L\'album est complet','Quel carnet a le plus déraillé ?',[],[],'');return}livre(A)}

  /* --- le robot dessine (solo) --- */
  function tourRobot(A){var G=A.G;G.k++;if(G.k>=NB){finRobot(A);return}G.mot=G.l[G.k];G.txt=ROB.simple[G.mot]||ROB.fin[G.mot];G.essais=[];G.gain=0;var m=trad(G.mot),montre={},l=[],i;for(i=0;i<m.length;i++)if(/[a-zà-ÿ0-9]/i.test(m[i]))l.push(i);
    G.trou=function(){return G.d===3?'':m.split('').map(function(c,i){return montre[i]||l.indexOf(i)<0?c:'_'}).join('')};G.nf++;G.feuille='r'+G.nf;var s=TR[G.d];A.phase('robot',s,function(){A.phase('rfin')});
    var cl=G.cle,n=0,max=[3,2,1,0][G.d];(function ind(){if(n>=max)return;PP.apres(function(){if(A.G!==G||G.cle!==cl)return;montre[PP.pick(l.filter(function(i){return !montre[i]}))]=1;n++;A.diffuse();ind()},s*1000*(n?.2:.35))})()}
  function cle(d){return 'ag-draw-robot-'+CFG[d]}
  function finRobot(A){var G=A.G,p=G.J[0].pts,av=PP.store(cle(G.d));if(p>av)PP.store(cle(G.d),p);if(G.bon>=7)PP.stat('draw','win');A.finit(G.bon+' dessins trouvés sur '+NB,'',[],[],'<div class="imp-pt"><b>'+p+'</b><span>points sur 100</span></div><p>'+(p>av?'Nouveau record !':'Ton record : '+av)+'</p>')}

  /* ================= actions des joueurs ================= */
  function recoit(G,id,a){var loc=A.ctx==='seul',k=a[0],j=trouve(G,id),i=G.J.indexOf(j),chef=A.ctx!=='salon'||id==='host',ph=G.ph,tous=function(o){return ici(G).every(function(x){return o[x.id]})};
    if(k==='passer'&&chef&&/livre|mot|verite|rfin/.test(ph)){if(ph==='livre')tourne(A);else if(ph==='mot')suivant(A);else if(ph==='verite')expo(A);else tourRobot(A);return}
    if(ph==='robot'&&k==='rep'){if(juste(a[1],G.mot)){var r=Math.max(0,G.butoir-PP.temps())/G.duree;G.gain=Math.max(3,Math.ceil(10*Math.min(1,r*1.35)));G.J[0].pts+=G.gain;G.bon++;A.phase('rfin')}else{G.essais.push(a[1].slice(0,30)+(proche(a[1],G.mot)?'|1':''));A.diffuse();sfx.play('tick')}return}
    if(ph==='robot'&&k==='saute'){A.phase('rfin');return}
    if(loc){if(ph==='passe'&&k==='voir')A.phase('choix');else if(ph==='choix'&&k==='c')prend(A,+a[1]);else if(ph==='dessin'&&k==='par'){var q=trouve(G,a[1]);if(q&&q.id!==G.de){gagneMot(A,q);devoile(A)}}else if(ph==='dessin'&&k==='rate')devoile(A);return}
    if(!j||j.parti)return;
    if(ph==='choix'&&k==='c'&&id===G.de&&G.choix[+a[1]])prend(A,+a[1]);
    else if(ph==='dessin'&&k==='rep'){var m=String(a[1]).slice(0,40);if(id===G.de||G.ok[id]){dit(G,{n:j.n,k:'msg',m:juste(m,G.mot)?'…':m,ini:1})}else if(juste(m,G.mot)){gagneMot(A,j);if(ici(G).every(function(x){return x.id===G.de||G.ok[x.id]})){devoile(A);return}}else dit(G,{n:j.n,k:proche(m,G.mot)?'chaud':'msg',m:m,id:id});A.diffuse()}
    else if(ph==='dessin'&&k==='saute'&&id===G.de)devoile(A);
    else if(ph==='ecrit'&&k==='rep'){G.mots[id]=String(a[1]).slice(0,40);A.diffuse();if(tous(G.mots))A.vite(1.5,function(){croquis(A)})}
    else if(k==='img'&&/croquis|tdessin|ramasse/.test(ph)){if(G.m==='secret'){if(!G.IM['s:'+id])image(G,'s:'+id,a[1])}else if(G.e%2&&i>=0){var kk='t:'+carnet(G,i)+':'+G.e;if(!G.IM[kk]){image(G,kk,a[1]);rend(A,i,{im:G.IM[kk]?kk:'vide'})}}G.fini[id]=1;A.diffuse();if(ph!=='ramasse'&&tous(G.fini)){if(G.m==='secret')A.vite(1,function(){G.gi=-1;G.ordre=PP.shuffle(G.J.map(function(x){return x.id}).filter(function(x){return G.IM['s:'+x]}));expo(A)});else A.vite(1,function(){boucle(A)})}}
    else if(ph==='tecrit'&&k==='rep'){rend(A,i,{m:String(a[1]).slice(0,60)});A.diffuse();if(tous(G.fini))A.vite(1.5,function(){boucle(A)})}
    else if(ph==='expo'&&id!==G.ordre[G.gi]&&(k==='rep'||k==='q')){var x=G.dv[id]=G.dv[id]||{};if(k==='rep')x.m=String(a[1]).slice(0,40);else x.q=a[1];A.diffuse();if(ici(G).every(function(y){return y.id===G.ordre[G.gi]||G.dv[y.id]&&G.dv[y.id].m&&G.dv[y.id].q}))A.vite(1.2,function(){verite(A)})}
    else if(ph==='votes'&&k==='v'&&a[1]!==id&&G.ordre.indexOf(a[1])>=0){G.vx[id]=a[1];A.diffuse();if(tous(G.vx))A.vite(1.2,function(){finSecret(A)})}}
  function part(G){if(G.m==='classique'&&ici(G).length<2){finClasse(A);return}if(G.m==='classique'&&/choix|dessin/.test(G.ph)&&trouve(G,G.de).parti){suivant(A);return}A.diffuse()}

  /* ================= ce que voit chacun ================= */
  function vue(G,id){var loc=A.ctx==='seul',j=trouve(G,id),i=G.J.indexOf(j),ph=G.ph,E={m:G.m,fe:G.feuille,la:!!j,J:G.J.map(function(x){return {id:x.id,n:x.n,pts:x.pts,parti:!!x.parti,ok:!!(ph==='ecrit'?G.mots[x.id]:/croquis|tecrit|tdessin/.test(ph)?G.fini[x.id]:ph==='expo'?x.id===G.ordre[G.gi]||G.dv[x.id]&&G.dv[x.id].m&&G.dv[x.id].q:ph==='votes'?G.vx[x.id]:G.ok&&G.ok[x.id])}})};
    if(G.m==='robot'){E.titre='Dessin '+Math.min(NB,G.k+1)+' / '+NB;E.info=G.J[0].pts+' pts';E.txt=G.txt;E.trou=G.trou();E.es=G.essais.slice(-6);if(ph==='rfin'){E.mot=G.mot;E.gain=G.gain;E.der=G.k>=NB-1;E.son=G.gain?'win':'lose'}return E}
    if(G.m==='classique'){E.titre='Dessin '+(G.ri+1)+' / '+G.J.length*G.R.t;E.de=G.de;E.dn=trouve(G,G.de).n;E.mien=loc||id===G.de;E.log=G.log.filter(function(o){return o.k!=='chaud'||true}).map(function(o){return o.k==='chaud'&&o.id!==id?{n:o.n,k:'msg',m:o.m}:o.ini&&!(E.mien||G.ok[id])?{n:o.n,k:'cache'}:o});if(ph==='choix'&&E.mien)E.choix=G.choix;if(ph==='dessin'){E.trou=G.trou();E.lv=G.lv;if(E.mien||G.ok[id])E.mot=G.mot}if(ph==='mot'){E.mot=G.mot;E.ok=G.ok}return E}
    if(G.m==='secret'){E.titre=ph==='expo'||ph==='verite'?'Dessin '+(G.gi+1)+' / '+G.ordre.length:'Mot secret';if(ph==='ecrit')E.mot=G.mots[id];if(ph==='croquis'){E.mot=j?G.mots[G.pour[id]]:'';E.fini=!!G.fini[id]}if(ph==='expo'||ph==='verite'){var d=G.ordre[G.gi];E.im='s:'+d;E.dn=trouve(G,d).n;E.mien=d===id;E.dv=G.dv[id];E.qui=G.J.filter(function(x){return x.id!==d&&x.id!==id}).map(function(x){return {id:x.id,n:x.n}})}if(ph==='verite')E.res=G.res;if(ph==='votes'){E.l=G.ordre;E.v=G.vx[id]}return E}
    E.titre='Téléphone dessiné';if(ph==='livre'){E.titre='Carnet '+(G.a+1)+' / '+G.ch.length;E.l=G.ch[G.a].slice(0,G.b+1);E.pn=G.J[G.a].n;E.der=G.a===G.ch.length-1&&G.b===G.ch[G.a].length-1;return E}
    E.info='Étape '+Math.min(G.e+1,etapes(G))+' / '+etapes(G);E.e=G.e;E.fini=!!(G.fini&&G.fini[id]);if(j){var c=G.ch[carnet(G,i)];E.av=G.e?c[G.e-1]:null;if(ph==='tecrit'&&c[G.e])E.mot=c[G.e].m}return E}

  /* ================= l'affichage ================= */
  var COUL=['#141210','#ffffff','#9a9a9a','#7a4e28','#e2361b','#ff8a3d','#f3c623','#2f8a3a','#3fe09a','#3fa9ff','#1c3fa8','#b072e0','#ff7eb6','#ffcfa3'],TAI=[5,10,20,40];
  var IT={l:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.500-5L16 4.500 19.500 8 8 19.500zM17.500 3L21 6.500 20 7.500 16.500 4z"/></svg>',f:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3l9 9-8 8-9-8zM4.500 12h13L10 5.500zM20 14c1.500 2.500 2.300 3.500 2.300 4.800a2.300 2.300 0 0 1-4.600 0c0-1.300.800-2.300 2.300-4.800z"/></svg>',g:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3l7 7-9 9H7l-4-4zM12 21h10v-2H14z"/></svg>'};
  function feuille(cls){return '<div class="dw-fe '+(cls||'')+'" data-garde="f"></div>'}
  function outils(fini){return '<div class="dw-ou"><div class="dw-pa">'+COUL.map(function(c){return '<button type="button" data-a="x:col:'+c+'" style="background:'+c+'" aria-label="Couleur" aria-pressed="'+(D.col===c)+'"></button>'}).join('')+'</div><div class="dw-li">'+[['l','Crayon'],['f','Remplir'],['g','Gomme']].map(function(x){return '<button type="button" data-a="x:outil:'+x[0]+'" title="'+x[1]+'" aria-label="'+x[1]+'" aria-pressed="'+(D.outil===x[0])+'">'+IT[x[0]]+'</button>'}).join('')+'<i></i>'+TAI.map(function(t){return '<button type="button" data-a="x:w:'+t+'" aria-label="Taille du trait" aria-pressed="'+(D.w===t)+'"><s style="width:'+Math.max(4,t*.55)+'px;height:'+Math.max(4,t*.55)+'px"></s></button>'}).join('')+'<i></i><button type="button" class="tx" data-a="x:undo">Annuler</button><button type="button" class="tx" data-a="x:clr">Tout effacer</button>'+(fini?'<button type="button" class="fe-go" data-a="x:fini">J\'ai fini</button>':'')+'</div></div>'}
  function tabl(E){return F.jetons(E.J.slice().sort(function(a,b){return b.pts-a.pts}).map(function(j){return {id:j.id,n:j.n,c:(j.id===E.de?'ici':j.ok?'ok':'')+(j.parti?' out':''),t:j.pts+' pts'}}),null,'p')}
  function prets(E){return '<div>'+F.jetons(E.J.filter(function(j){return !j.parti}).map(function(j){return {id:j.id,n:j.n,c:j.ok?'ok':''}}),null,'p')+'</div>'}
  function trous(t){return '<span class="dw-tr" translate="no">'+esc(t||'').replace(/_/g,'<i></i>').replace(/ /g,'<u></u>')+'</span>'}
  function fil(E){return '<div class="dw-log fe-def">'+E.log.slice(-14).reverse().map(function(o){var n='<b translate="no">'+esc(o.n)+'</b> ';return o.k==='ok'?'<div class="ok">'+n+'<span>a trouvé !</span> <em>'+o.m+'</em></div>':o.k==='chaud'?'<div class="ch"><q translate="no">'+esc(o.m)+'</q> <span>tu chauffes !</span></div>':o.k==='cache'?'<div>'+n+'<span>connaît le mot et bavarde</span></div>':'<div>'+n+'<span translate="no">'+esc(o.m)+'</span></div>'}).join('')+'</div>'}
  function saisie(ph,champ,val){return '<form class="fe-f" data-f="rep"><input data-champ="'+champ+'" maxlength="60" autocomplete="off" placeholder="'+ph+'"'+(val!=null?' data-reste="1" value="'+esc(val)+'"':'')+'><button type="submit" class="fe-go">Envoyer</button></form>'}
  function im(k,cls){return IM[k]?'<img class="dw-im '+(cls||'')+'" alt="Dessin" src="'+IM[k]+'">':'<div class="dw-im vide">Feuille blanche</div>'}
  function peint(E){var loc=E.ctx==='seul',ph=E.ph,h;
    if(E.m==='robot'){var fini=ph==='rfin';h='<div class="dw">'+feuille()+'<div class="dw-co"><div>'+(fini?'<h3 class="'+(E.gain?'fe-oui':'fe-non')+'">'+(E.gain?'Trouvé ! +'+E.gain:'Temps écoulé')+'</h3><div class="fe-mot petit"><small>C\'était</small><b>'+esc(E.mot)+'</b></div>':'<p>Le robot dessine. Qu\'est-ce que c\'est ?</p>'+(E.trou?trous(E.trou):'')+'<div class="dw-es">'+E.es.map(function(t){var c=t.split('|');return '<q class="'+(c[1]?'ch':'')+'" translate="no">'+esc(c[0])+'</q>'}).join('')+'</div>')+'</div>'+(fini?'<button type="button" class="fe-go" data-a="passer">'+(E.der?'Voir mon score':'Dessin suivant')+'</button>':saisie('Ta réponse','rep')+'<button type="button" class="fe-lk" data-a="saute">Je passe</button>')+'</div></div>';return h}
    if(E.m==='classique'){
      if(ph==='passe')return '<div class="fe-c"><p>Passe l\'écran à</p><div class="fe-qui">'+F.tete(E.dn)+'<b translate="no">'+esc(E.dn)+'</b></div><p>Tu vas dessiner. Personne ne regarde le mot !</p><button type="button" class="fe-go" data-a="voir">Choisir mon mot</button>'+tabl(E)+'</div>';
      if(ph==='choix')return '<div class="fe-c">'+(E.choix?'<h3>Choisis ton mot</h3><div class="dw-ch">'+E.choix.map(function(w,i){return '<button type="button" data-a="c:'+i+'" class="n'+i+'"><small>'+LV[i][1]+'</small><b>'+esc(w)+'</b><em>points × '+String(LV[i][2]).replace('.',',')+'</em></button>'}).join('')+'</div>':'<div class="fe-qui">'+F.tete(E.dn)+'<b translate="no">'+esc(E.dn)+'</b></div><p class="fe-att">choisit un mot à dessiner</p>')+tabl(E)+'</div>';
      if(ph==='dessin'){if(E.mien)return '<div class="dw moi"><div class="dw-hm"><small>Dessine</small><b>'+esc(E.mot)+'</b></div>'+feuille('peut')+'<div class="dw-co">'+outils()+(loc?'<div class="dw-qt"><p>Qui a trouvé ?</p>'+F.jetons(E.J.filter(function(j){return j.id!==E.de}),'par','g')+'<button type="button" class="fe-lk" data-a="rate">Personne n\'a trouvé</button></div>':fil(E)+'<button type="button" class="fe-lk" data-a="saute">Passer mon tour</button>')+'</div></div>';
        return '<div class="dw"><div class="dw-hm">'+(E.mot?'<small>Le mot</small><b>'+esc(E.mot)+'</b>':'<small translate="no">'+esc(E.dn)+'</small>'+trous(E.trou))+'</div>'+feuille()+'<div class="dw-co">'+(E.la?saisie('Ta réponse','rep'):'')+fil(E)+'<div>'+tabl(E)+'</div></div></div>'}
      return '<div class="dw"><div class="dw-hm"></div>'+feuille()+'<div class="dw-co mi"><div class="fe-mot petit"><small>C\'était</small><b>'+esc(E.mot||'…')+'</b></div>'+(Object.keys(E.ok).length?'':'<p>Personne n\'a trouvé.</p>')+tabl(E)+(E.chef?'<button type="button" class="fe-go" data-a="passer">Continuer</button>':'')+'</div></div>'}
    if(ph==='ramasse')return '<div class="fe-c"><h3>On ramasse les dessins</h3></div>';
    if(!E.la&&/ecrit|croquis|tdessin/.test(ph))return '<div class="fe-c"><p>La partie a commencé sans toi, tu joues à la prochaine.</p>'+prets(E)+'</div>';
    if(E.m==='secret'){
      if(ph==='ecrit')return '<div class="fe-c"><h3>Écris un mot secret</h3><p>Quelqu\'un d\'autre devra le dessiner, sans savoir que ça vient de toi.</p>'+saisie('Ton mot secret','mot',E.mot||'')+'<button type="button" class="fe-lk" data-a="x:idee">Donne-moi une idée</button>'+(E.mot?'<p class="fe-oui">C\'est envoyé, tu peux encore le changer.</p>':'')+prets(E)+'</div>';
      if(ph==='croquis')return dessineSeul(E,E.mot);
      if(ph==='expo'){var x=E.dv||{};return '<div class="dw">'+'<div class="dw-hm"><small>Dessiné par</small><b translate="no">'+esc(E.dn)+'</b></div>'+im(E.im)+'<div class="dw-co">'+(E.mien||!E.la?'<p class="fe-att">'+(E.mien?'C\'est ton dessin, les autres devinent.':'Les joueurs devinent.')+'</p>':'<h4>Quel est le mot ?</h4>'+saisie('Ta réponse','dev',x.m||'')+(x.m?'<p class="fe-oui" translate="no">« '+esc(x.m)+' »</p>':'')+'<h4>Qui l\'a écrit ?</h4>'+F.jetons(E.qui.map(function(j){return {id:j.id,n:j.n,c:x.q===j.id?'sel':''}}),'q','g'))+prets(E)+'</div></div>'}
      if(ph==='verite')return '<div class="dw"><div class="dw-hm"></div>'+im(E.im)+'<div class="dw-co mi"><div class="fe-mot petit"><small>Le mot</small><b>'+esc(E.res.m)+'</b><small>écrit par <b class="in" translate="no">'+esc(E.res.a)+'</b></small></div><div class="dw-rs">'+E.res.l.map(function(r){return '<div>'+F.tete(r.n)+'<b translate="no">'+esc(r.n)+'</b>'+(r.a?'<span>a écrit le mot</span>':'<q class="'+(r.t?'ok':'')+'" translate="no">'+esc(r.m||'…')+'</q><q class="'+(r.o?'ok':'')+'" translate="no">'+esc(r.q||'?')+'</q>')+'</div>'}).join('')+'</div>'+(E.chef?'<button type="button" class="fe-go" data-a="passer">Continuer</button>':'')+'</div></div>';
      if(ph==='votes')return '<div class="fe-c large"><h3>Vote pour le plus beau dessin</h3><div class="dw-ga">'+E.l.map(function(id){var j=E.J.filter(function(q){return q.id===id})[0];return '<button type="button" data-a="v:'+id+'"'+(id===E.moi||!E.la?' disabled':'')+' aria-pressed="'+(E.v===id)+'">'+im('s:'+id)+'<b translate="no">'+esc(j.n)+'</b></button>'}).join('')+'</div>'+prets(E)+'</div>'}
    if(ph==='tecrit')return '<div class="fe-c">'+(E.av?'<h3>Décris ce dessin</h3>'+(E.av.im?im(E.av.im):''):'<h3>Écris une phrase à dessiner</h3><p>Plus elle est bizarre, plus l\'album sera drôle.</p>')+saisie(E.av?'Je vois…':'Un chat qui fait du ski','ph',E.fini?E.mot:'')+(E.av?'':'<button type="button" class="fe-lk" data-a="x:idee">Donne-moi une idée</button>')+(E.fini?'<p class="fe-oui">C\'est envoyé, tu peux encore changer.</p>':'')+prets(E)+'</div>';
    if(ph==='tdessin')return dessineSeul(E,E.av&&E.av.m);
    if(ph==='livre')return '<div class="fe-c"><p>Le carnet de <b translate="no">'+esc(E.pn)+'</b></p><div class="dw-al">'+E.l.map(function(o,i){return '<div class="'+(i%2?'im':'tx')+(i===E.l.length-1?' der':'')+'"><small>'+F.tete(o.n)+'<b translate="no">'+esc(o.n)+'</b> '+(i%2?'dessine':i?'voit':'écrit')+'</small>'+(o.im?im(o.im):'<p>'+esc(o.m)+'</p>')+'</div>'}).join('')+'</div>'+(E.chef?'<button type="button" class="fe-go" data-a="passer">'+(E.der?'Terminer':'Suite')+'</button>':'')+'</div>';
    return ''}
  function dessineSeul(E,mot){return '<div class="dw moi"><div class="dw-hm"><small>Dessine</small><b>'+esc(mot||'…')+'</b></div>'+feuille('peut')+'<div class="dw-co">'+outils(1)+'<p class="fe-oui">'+(E.fini?'Ton dessin est envoyé.':'')+'</p>'+prets(E)+'</div></div>'}
  function rendsImage(){if(D.rendu===D.cle)return;D.rendu=D.cle;D.peut=false;D.cur=null;A.agit(['img',photo()])}
  function apres(E,A,neuf){if(!neuf)return;
    if(E.ph==='ramasse'&&D.solo&&D.cle===D.soloCle&&E.la)rendsImage();
    if(E.fe!==D.cle){D.cle=E.fe;vide()}var s=/croquis|tdessin/.test(E.ph)&&E.la;D.solo=s;if(s)D.soloCle=E.fe;
    D.direct=E.ctx==='salon'&&E.ph==='dessin';D.peut=s&&!E.fini||E.ph==='dessin'&&!!E.mien;D.de=E.ph==='dessin'?E.de:null;if(D.peut){if(E.ph!==D.ph)D.outil='l'}D.ph=E.ph;
    var f=A.box.querySelector('.dw-fe');if(f){f.appendChild(cv);if(E.m==='robot')robot(E.txt,E.ph==='rfin'?600:E.duree*.72,E.ph==='rfin'?0:E.duree-E.reste)}
    var al=A.box.querySelector('.dw-al .der');if(al&&E.l.length>1)al.scrollIntoView({block:'center',behavior:'smooth'});
    var i=A.box.querySelector('.fe-f input');if(i&&!matchMedia('(pointer:coarse)').matches)i.focus({preventScroll:true})}
  function touche(p,b,A){
    if(p[0]==='undo'){var o=D.ops[D.ops.length-1];if(!D.peut||!o)return;D.ops.pop();refait();if(D.direct)net.relay({t:'dw-u',i:o.i});return}
    if(p[0]==='clr'){if(D.peut&&D.ops.length)ajoute({t:'x',p:[0,0]});return}
    if(p[0]==='fini'){rendsImage();b.disabled=true;sfx.play('ui');return}
    if(p[0]==='idee'){var i=A.box.querySelector('.fe-f input');i.value=trad(hasard(A.E.m==='chaine'?'difficile':null));i.focus();return}
    if(p[0]==='col'){D.col=p[1];if(D.outil==='g')D.outil='l'}else if(p[0]==='w')D.w=+p[1];else D.outil=p[1];
    A.box.querySelectorAll('.dw-ou [aria-pressed]').forEach(function(e){var q=e.dataset.a.split(':');e.setAttribute('aria-pressed',String(q[1]==='col'?D.col===q[2]:q[1]==='w'?D.w===+q[2]:D.outil===q[2]))})}

  /* ================= le menu ================= */
  function film(d){d.appendChild(cv);D.cle='menu';var l=PP.shuffle(Object.keys(ROB.simple).concat(Object.keys(ROB.fin))),k=0;(function f(){if(!cv.isConnected||A.ou!=='menu')return;var w=l[k++%l.length];robot(ROB.simple[w]||ROB.fin[w],matchMedia('(prefers-reduced-motion:reduce)').matches?1:4200,0,function(){setTimeout(f,1600)})})()}
  var V=document.getElementById('v-draw');[].slice.call(V.children).forEach(function(e){if(e.tagName!=='H2'&&!e.classList.contains('back'))e.remove()});
  var A=PP_FETE({id:'draw',px:'dw',c:'#7a3fb0',titre:'Dessine et devine',small:'De 1 à 12 joueurs',intro:'Un crayon, un mot, et des amis qui ne comprennent rien à ton dessin.',demo:'',film:film,
    cartes:[{k:'salon',b:'Jouer à plusieurs',n:'Chacun son écran',d:'En salon : Classique, Mot secret ou Téléphone dessiné'},{k:'seul',n:'Un seul écran',d:'2 à 12 joueurs, le dessinateur tient l\'appareil'},{k:'solo',n:'Le robot dessine',d:'Seul : trouve 10 dessins le plus vite possible',x:function(){var b=Math.max.apply(0,CFG.map(function(_,i){return PP.store(cle(i))}));return b?'Record : '+b+' pts':''}}],
    regle:'<p><b>Classique</b> : chacun son tour choisit un mot et le dessine. Plus tu trouves vite, plus tu marques, et les mots difficiles rapportent plus. <b>Mot secret</b> : tu dessines le mot d\'un autre, puis il faut deviner le mot et qui l\'a écrit.</p><p><b>Téléphone dessiné</b> : une phrase, un dessin de la phrase, une description du dessin, et ainsi de suite. À la fin, on regarde l\'album ensemble.</p>',
    opts:[{k:'dif',l:'Difficulté',d:0,si:function(c){return c==='solo'},cartes:1,v:[[0,'Facile','Dessins simples, 3 lettres offertes'],[1,'Moyen','Dessins variés, 2 lettres offertes'],[2,'Difficile','Moins de temps, 1 lettre offerte'],[3,'Expert','Très vite, et sans le nombre de lettres']]},
      {k:'m',l:'Partie',d:'classique',si:function(c){return c==='salon'},cartes:1,v:[['classique','Classique','Un dessine, les autres devinent'],['secret','Mot secret','Dessine le mot d\'un autre, puis devine qui l\'a écrit'],['chaine','Téléphone dessiné','Phrase, dessin, phrase, dessin… puis l\'album']]},
      {k:'t',l:'Tours chacun',d:1,si:function(c,R){return c==='seul'||c==='salon'&&R.m==='classique'},v:[[1,'1'],[2,'2'],[3,'3']]},{k:'s',l:'Temps',d:80,si:function(c){return c!=='solo'},v:[[50,'50 s'],[80,'80 s'],[120,'2 min']]}],
    min:function(c,R){return c==='solo'?1:c==='seul'||R.m==='classique'?2:3},lance:lance,vue:vue,recoit:recoit,peint:peint,part:part,apres:apres,touche:touche,vide:function(){vide();D.peut=false;D.solo=false;D.cle=null},
    rel:function(d,from){if(d.t==='dw-im'){if(from==='host')IM[d.k]=d.s;return}if(d.t==='dw-all'){if(from==='host')recoitGeste(d);return}if((d.t==='dw-o'||d.t==='dw-u')&&D.de&&from===D.de&&from!==net.me.id)recoitGeste(d)},
    rattrape:function(id,A){Object.keys(A.G.IM).forEach(function(k){net.to(id,{t:'rel',from:'host',d:{t:'dw-im',k:k,s:A.G.IM[k]}})});if(A.G.ph==='dessin')net.to(id,{t:'rel',from:'host',d:{t:'dw-all',ops:D.ops}})}});
  PP_FETE.gestes=gestes;
})();

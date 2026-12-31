/* Pixel Pause — Taquin (refait le 31/12/2026). Déroulé, panneau et salon : logique.js ; menu et parcours : grilles.js.
   Un plateau s : w × h cases, p[i] = tuile de la case i (0 = le trou), but[t] = la case où va la tuile t (but[0] : celle du trou), fx[i] = case fixe.
   Réglages r : k = coups de mélange, img (0 : numéros ; sinon une image des jeux du site), nu (image sans numéros), esc (rangement en escargot),
   ruban (pas de trou : on fait tourner une ligne ou une colonne), fix (tuiles fixes), cmax, tmax. */
(function(){
  'use strict';
  var X=PP_LOGIQUE,T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,cl=U.cl,ID='mjtaquin',PM=12;
  var DIF=T.dif([{t:'Une petite grille de 3 × 3',g:3,cle:'facile'},{t:'Le classique : 4 × 4, de 1 à 15',g:4,cle:'solo'},{t:'5 × 5, de 1 à 24',g:5,cle:'dur'},{t:'6 × 6, de 1 à 35',g:6,cle:'exp'}]);
  var IMG=['geo','kart','saut','tours','time','hoops','plane','golf','run','debouche','marz','party','hexgl','arch','volt','draw'],CH={};
  function image(k){var a=CH[k];if(!a){a=CH[k]=new Image();a.src=PP_MINIATURE(k)}return a.complete&&a.naturalWidth?a:null}
  var WO=[{n:'Le salon',c:'#b8690c',s:'ville',t:'Glisse les tuiles pour remettre les nombres dans l\'ordre',k:'x'},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : des grilles plus grandes et plus longues',k:'grand'},
    {n:'La galerie',c:'#a5404f',s:'chateau',t:'Nouveau : une image à reconstituer',k:'img'},
    {n:'Le désert',c:'#8a5a3c',s:'desert',t:'Nouveau : des tuiles vissées qui ne bougent pas',k:'fix'},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : tes coups sont comptés',k:'cmax'},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : les images n\'ont plus de numéros',k:'nu'},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : le temps est compté',k:'temps'},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : range les nombres en escargot',k:'esc'},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : plus de trou, fais tourner les lignes',k:'ruban'},
    {n:'Le château',c:'#6b5637',s:'nuit',t:'Tout ce que tu as appris, en plus grand',k:''}],NB=WO.length*PM;
  var REG={x:'Glisse les tuiles vers le trou et range-les dans l\'ordre',grand:'Commence par finir la première ligne, puis la suivante',img:'Reconstitue l\'image, les petits numéros t\'aident',fix:'Les tuiles vissées sont déjà à leur place',cmax:'Tes coups sont comptés, réfléchis avant de glisser',nu:'Plus de numéros : regarde bien le modèle',temps:'Range tout avant la fin du temps',esc:'Range les nombres en tournant vers le milieu',ruban:'Fais glisser une ligne ou une colonne, ce qui sort revient de l\'autre côté'},
    NOM={x:'Les nombres',grand:'La grande grille',img:'L\'image',fix:'Tuiles vissées',cmax:'Coups comptés',nu:'Sans numéros',temps:'Contre la montre',esc:'L\'escargot',ruban:'Les rubans'};

  /* ---------- le plateau ---------- */
  function escargot(w,h){var l=[],a=0,b=w-1,c=0,d=h-1,i;while(a<=b&&c<=d){for(i=a;i<=b;i++)l.push(c*w+i);c++;for(i=c;i<=d;i++)l.push(i*w+b);b--;if(c<=d){for(i=b;i>=a;i--)l.push(d*w+i);d--}if(a<=b){for(i=d;i>=c;i--)l.push(i*w+a);a++}}return l}
  function bords(s,i){var l=[],x=i%s.w,y=(i/s.w)|0;[[-1,0],[1,0],[0,-1],[0,1]].forEach(function(d){var a=x+d[0],b=y+d[1];if(a>=0&&b>=0&&a<s.w&&b<s.h&&!s.fx[b*s.w+a])l.push(b*s.w+a)});return l}
  function neuf(r,rnd){rnd=rnd||Math.random;var w=r.w,h=r.h,N=w*h,s=X.plateau(r,{w:w,h:h,N:N,tu:[],but:[],fx:[],coups:0,a:[],vies:9}),i,l=r.esc?escargot(w,h):null,der=-1,tr,vu,plan=[];
    for(i=0;i<N;i++){s.fx.push(0);s.tu.push(0)}
    if(r.ruban){for(i=0;i<N;i++){s.tu[i]=i+1;s.but[i+1]=i}for(i=0;i<r.k;i++){var m;do{m=[rnd()<.5?0:1,0,rnd()<.5?1:-1];m[1]=Math.floor(rnd()*(m[0]?w:h))}while(der>=0&&plan.length&&m[0]===plan[plan.length-1][0]&&m[1]===plan[plan.length-1][1]);der=0;tourne(s,m[0],m[1],m[2]);plan.push(m)}s.sol=plan.reverse().map(function(m){return [m[0],m[1],-m[2]]})}
    else{for(i=0;i<N;i++)s.but[(i+1)%N]=l?l[i]:i;
      /* tuiles vissées : chaque case libre doit garder un carré de 2 × 2 cases libres autour d'elle */
      var g=0,nf=r.fix||0;while(nf>0&&g++<200){i=Math.floor(rnd()*N);if(s.fx[i]||i===s.but[0])continue;s.fx[i]=1;if(passe(s))nf--;else s.fx[i]=0}
      for(i=0;i<N;i++)s.tu[s.but[i]]=i;tr=s.but[0];vu={};plan=[tr];vu[s.tu.join()]=0;
      for(i=0;i<r.k||i<r.k*3&&bien(s)>s.N*.45;i++){l=bords(s,tr).filter(function(q){return q!==der});if(!l.length)l=bords(s,tr);var q=l[Math.floor(rnd()*l.length)];s.tu[tr]=s.tu[q];s.tu[q]=0;der=tr;tr=q;plan.push(tr);var c=s.tu.join();if(vu[c]!=null)plan.length=vu[c]+1;vu[c]=plan.length-1}
      s.sol=plan.reverse().slice(1);s.k0=s.sol.length}
    for(i=0;i<=N;i++)s.a.push(null);s.tu.forEach(function(t,i){if(t)s.a[t]={x:i%w,y:(i/w)|0}});s.dep=s.tu.slice();s.sel=0;return s}
  function passe(s){var ok=[],i,x,y,n=0;for(y=0;y<s.h-1;y++)for(x=0;x<s.w-1;x++){var l=[y*s.w+x,y*s.w+x+1,(y+1)*s.w+x,(y+1)*s.w+x+1];if(l.every(function(q){return !s.fx[q]}))l.forEach(function(q){ok[q]=1})}for(i=0;i<s.N;i++)if(!s.fx[i]){n++;if(!ok[i])return false}var vu={},p=[s.but[0]],c=0;vu[p[0]]=1;while(p.length){i=p.pop();c++;bords(s,i).forEach(function(q){if(!vu[q]){vu[q]=1;p.push(q)}})}return c===n}
  function bien(s){var n=0;for(var t=1;t<s.but.length;t++)if(s.tu[s.but[t]]===t&&!s.fx[s.but[t]])n++;return n}
  function total(s){return s.but.length-1-s.fx.reduce(function(a,b){return a+b},0)}
  function tourne(s,ax,k,d){var n=ax?s.h:s.w,l=[],i;for(i=0;i<n;i++)l.push(ax?i*s.w+k:k*s.w+i);var v=l.map(function(q){return s.tu[q]});l.forEach(function(q,i){s.tu[q]=v[(i-d+n)%n]});return l}
  function fini(p,s){if(bien(s)>=total(s)){X.finit(s,true);s.tf=0}else if(s.r.cmax&&s.coups>=s.r.cmax)X.finit(s,false,'coups')}
  /* toucher une tuile dans l'alignement du trou pousse toute la file */
  function pousse(p,s,i){if(s.fini||s.fx[i])return false;var z=s.tu.indexOf(0),x=i%s.w,y=(i/s.w)|0,a=z%s.w,b=(z/s.w)|0,d;if(i===z||x!==a&&y!==b)return false;d=x===a?(y>b?s.w:-s.w):(x>a?1:-1);var l=[],q=z;while(q!==i){q+=d;if(s.fx[q])return false;l.push(q)}
    l.forEach(function(q){s.tu[z]=s.tu[q];s.tu[q]=0;z=q;s.coups++});if(!s.bot)Q.son(240+Math.random()*50,170,.05,.16,'triangle');fini(p,s);if(s.fini&&s.ok&&!s.bot)T.bruit(p,'or');return true}
  function ruban(p,s,ax,k,d){if(s.fini)return;tourne(s,ax,k,d).forEach(function(q){var t=s.tu[q],a=s.a[t],x=q%s.w,y=(q/s.w)|0;if(ax&&Math.abs(a.y-y)>1.5){a.fy=a.y;a.y=y-d}else if(!ax&&Math.abs(a.x-x)>1.5){a.fx=a.x;a.x=x-d}});s.coups++;if(!s.bot)Q.son(260+Math.random()*50,200,.06,.14,'triangle');fini(p,s);if(s.fini&&s.ok&&!s.bot)T.bruit(p,'or')}

  /* « Le compte juste » : on cherche des mélanges dont on connaît le nombre exact de coups (parcours en largeur depuis la fin) */
  function juste(d,n,rnd){var w=3,h=3,k=Math.min(16,[2,4,6,8][d]+n),s=neuf({w:w,h:h,k:0,cmax:99},rnd),deb=s.tu.slice(),vu={},couche=[[deb,s.but[0]]],av={},i;vu[deb.join('')]=1;
    for(i=0;i<k&&couche.length;i++){var nx=[];couche.forEach(function(e){bords(s,e[1]).forEach(function(q){var p=e[0].slice();p[e[1]]=p[q];p[q]=0;var c=p.join('');if(vu[c])return;vu[c]=1;av[c]=e[1];nx.push([p,q])})});couche=nx}
    var e=couche[Math.floor(rnd()*couche.length)];s=neuf({w:w,h:h,k:0,cmax:k},rnd);s.tu=e[0].slice();s.tu.forEach(function(t,i){if(t)s.a[t]={x:i%w,y:(i/w)|0}});s.dep=s.tu.slice();s.sol=[];var p=e[0].slice(),z=e[1];for(i=0;i<k;i++){var c=av[p.join('')];s.sol.push(c);p[z]=p[c];p[c]=0;z=c}return s}

  /* ---------- dessin ---------- */
  function cadre(s,z){var cs=Math.floor(Math.min((z.w-28)/s.w,(z.h-28)/s.h,150));return {cs:cs,x:z.x+(z.w-cs*s.w)/2,y:z.y+(z.h-cs*s.h)/2}}
  function morceau(g,im,s,i,x,y,w){var k=Math.min(im.naturalWidth/s.w,im.naturalHeight/s.h),ox=(im.naturalWidth-k*s.w)/2,oy=(im.naturalHeight-k*s.h)/2;g.drawImage(im,ox+(i%s.w)*k,oy+((i/s.w)|0)*k,k,k,x,y,w,w)}
  var RUB=['#d93a20','#f28c3a','#e0b400','#2c9a5c','#2f7fe0','#8a4bd8'];
  function dessine(g,s,z,p,o){var K=cadre(s,z),c=K.cs,i,t,im=s.r.img?image(s.r.img):null,m=Math.max(5,c*.09),e=o.petit?.6:Math.max(1.200,c*.022),fin=s.fini&&s.ok?cl((s.tf||0)/.35):0;
    box(g,K.x-m,K.y-m,c*s.w+2*m,c*s.h+2*m,o.petit?5:12,'#1b1815');if(!o.petit)box(g,K.x-m*.4,K.y-m*.4,c*s.w+m*.8,c*s.h+m*.8,7,'#332c25');
    /* en escargot, la place de chaque nombre est écrite au fond et un trait montre le chemin */
    if(s.r.esc&&!o.petit){g.strokeStyle='rgba(243,190,20,.35)';g.lineWidth=c*.08;g.lineJoin='round';g.beginPath();for(t=1;t<=s.N;t++){i=s.but[t%s.N];g.lineTo(K.x+(i%s.w+.5)*c,K.y+(((i/s.w)|0)+.5)*c)}g.stroke();for(t=1;t<s.N;t++){i=s.but[t];big(g,t,K.x+(i%s.w+.5)*c,K.y+(((i/s.w)|0)+.5)*c,c*.3,'rgba(255,255,255,.4)')}}
    g.save();g.beginPath();g.rect(K.x-1,K.y-1,c*s.w+2,c*s.h+2);g.clip();
    for(t=1;t<s.a.length;t++){var a=s.a[t],bt=s.but[t],q=s.tu[bt]===t;if(!a)continue;carreau(t,a.x,a.y,bt,q);if(a.fx!=null)carreau(t,a.fx,a.y,bt,q);if(a.fy!=null)carreau(t,a.x,a.fy,bt,q)}
    if(im&&!s.r.ruban&&fin){g.globalAlpha=fin;i=s.but[0];morceau(g,im,s,i,K.x+i%s.w*c,K.y+((i/s.w)|0)*c,c);g.globalAlpha=1}
    if(fin&&fin<1){g.fillStyle='rgba(255,255,255,'+(.5*(1-fin))+')';g.fillRect(K.x,K.y,c*s.w,c*s.h)}g.restore();
    if(s.kb&&s.r.ruban&&!o.petit&&!s.fini){g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(K.x+s.sel%s.w*c+3,K.y+((s.sel/s.w)|0)*c+3,c-6,c-6)}
    function carreau(t,ax,ay,bt,q){var x=K.x+ax*c+e,y=K.y+ay*c+e,w=c-2*e,vis=s.fx[bt],gr=Math.max(2,c*.05),cx=x+w/2,cy=y+w/2;
      if(im){if(fin){x-=e*fin;y-=e*fin;w+=2*e*fin}morceau(g,im,s,bt,x,y,w);if(!o.petit&&fin<1){g.globalAlpha=1-fin;g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x,y,w,2);g.fillStyle='rgba(20,18,16,.4)';g.fillRect(x,y+w-3,w,3);if(!s.r.nu){var u=c*.3;box(g,x+3,y+3,u,u*.85,5,q?'rgba(31,143,82,.92)':'rgba(20,18,16,.78)');big(g,t,x+3+u/2,y+3+u*.42,u*.62,'#fff',u-4)}g.globalAlpha=1}}
      else{var col=s.r.ruban?RUB[((bt/s.w)|0)%6]:q?'#2f9d5f':'#f1e4c8',tx=s.r.ruban?'#fff':q?'#fff':'#3b2c1c';if(vis){col='#8d8375';tx='#fff'}if(o.petit){g.fillStyle=col;g.fillRect(x,y,w,w)}else{box(g,x,y,w,w,c*.1,Q.nuance(col,-.32));box(g,x,y,w,w-gr,c*.1,col);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+c*.1,y+2,w-c*.2,Math.max(1.500,c*.025))}
        if(c>17)big(g,t,cx,cy-gr/2,c*(t>9?.44:.52),tx)}
      if(vis&&!o.petit)[[.13,.13],[.87,.13],[.13,.87],[.87,.87]].forEach(function(v){var a=x+w*v[0],b=y+w*v[1];U.circ(g,a,b,c*.055,'#3a342c');g.strokeStyle='#d8d0c1';g.lineWidth=1.500;g.beginPath();g.moveTo(a-c*.03,b-c*.03);g.lineTo(a+c*.03,b+c*.03);g.stroke()})}}

  var MO={pan:226,sansV:function(){return true},bravo:'Rangé !',
    pas:function(s,dt){if(s.fini){s.t+=dt;s.tf=(s.tf||0)+dt}var k=1-Math.pow(.00000008,dt);for(var i=0;i<s.N;i++){var a=s.a[s.tu[i]];if(!s.tu[i]||!a)continue;var x=i%s.w,y=(i/s.w)|0,dx=(x-a.x)*k,dy=(y-a.y)*k;a.x+=dx;a.y+=dy;if(a.fx!=null){a.fx+=dx;if(Math.abs(a.x-x)<.02)a.fx=null}if(a.fy!=null){a.fy+=dy;if(Math.abs(a.y-y)<.02)a.fy=null}if(Math.abs(a.x-x)<.004)a.x=x;if(Math.abs(a.y-y)<.004)a.y=y}},
    bot:function(s,dt,p){var b=s.bot;s.bt=(s.bt==null?b.s:s.bt)-dt;if(s.bt>0)return;s.bt=b.s*(.6+p.rnd()*.8);var m=s.sol[s.io=s.io||0];if(m==null)return;s.io++;if(s.r.ruban)ruban(p,s,m[0],m[1],m[2]);else pousse(p,s,m)},
    prog:function(s){if(s.fini&&s.ok)return 1;if(s.bot&&s.sol.length)return Math.min(.98,(s.io||0)/s.sol.length);
      /* distance totale qui reste, comparée à celle du départ : on voit avancer même avant la première tuile bien placée */
      function dist(p){var n=0;p.forEach(function(t,i){if(t){var b=s.but[t];n+=Math.abs(b%s.w-i%s.w)+Math.abs(((b/s.w)|0)-((i/s.w)|0))}});return n}if(s.d0==null)s.d0=dist(s.dep)||1;return Math.min(.98,Math.max(0,1-dist(s.tu)/s.d0))},
    dessine:dessine,
    infos:function(s,p){if(p.suite&&s.r.cmax&&p.juste)return [['Coups',s.r.cmax-s.coups,s.r.cmax-s.coups<2],['Record',p.rec||'—']];var l=[];if(s.r.tmax){var x=s.r.tmax-s.t;l.push(['Reste',Q.duree(Math.max(0,Math.ceil(x))),x<16])}else l.push(['Temps',Q.duree(s.t)]);if(s.r.cmax)l.push(['Coups',s.r.cmax-s.coups,s.r.cmax-s.coups<8]);else l.push(['Coups',s.coups]);if(!p.suite)l.push(['Bien placées',bien(s)+' / '+total(s)]);return l},
    tete:function(s){return bien(s)+' / '+total(s)},
    outils:function(s,p){if(p.to.length>1||p.salon)return null;return {co:1,cv:1,h:50,hv:60,l:[{k:'r',t:'Recommencer',non:!s.coups}]}},
    outil:function(p,s){s.tu=s.dep.slice();if(s.r.cmax)s.coups=0;PP.sfx.play('ui')},
    modele:function(g,s,z,p,v){if(!s.r.img||!z)return;var im=image(s.r.img);if(!im||z.h<80)return;var w=Math.min(z.w,(z.h-30)*s.w/s.h),h=w*s.h/s.w;if(h>z.h-30){h=z.h-30;w=h*s.w/s.h}var x=z.x+(z.w-w)/2;box(g,z.x,z.y,z.w,h+34,12,'#1b1815');lab(g,'Modèle',z.x+z.w/2,z.y+14,15,'#bdb4a5');var c=(w-10)/s.w;for(var i=0;i<s.N;i++)morceau(g,im,s,i,x+5+i%s.w*c,z.y+27+((i/s.w)|0)*c,c+.5)},
    geste:function(p,s,t,x,y,z,e){var K=cadre(s,z),a=Math.floor((x-K.x)/K.cs),b=Math.floor((y-K.y)/K.cs),ok=a>=0&&b>=0&&a<s.w&&b<s.h;if(t==='down'){s.kb=0;s.g0=ok?{x:x,y:y,a:a,b:b}:null;if(ok&&!s.r.ruban&&X.libre(p,s)&&!pousse(p,s,b*s.w+a)&&s.tu[b*s.w+a])Q.son(150,120,.05,.06,'square');return}
      if(!s.g0||!s.r.ruban)return;if(t==='move'&&X.libre(p,s)){var dx=x-s.g0.x,dy=y-s.g0.y,c=K.cs*.6;if(Math.abs(dx)>c&&Math.abs(dx)>Math.abs(dy)&&s.g0.ax!==1){s.g0.ax=0;ruban(p,s,0,s.g0.b,dx>0?1:-1);s.g0.x+=dx>0?K.cs:-K.cs}else if(Math.abs(dy)>c&&Math.abs(dy)>=Math.abs(dx)&&s.g0.ax!==0){s.g0.ax=1;ruban(p,s,1,s.g0.a,dy>0?1:-1);s.g0.y+=dy>0?K.cs:-K.cs}}if(t==='up')s.g0=null},
    cle:function(p,s,c){if(!X.libre(p,s))return;var d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[c];if(!d){if(c==='KeyS'||c==='KeyZ'||c==='KeyW')d=[0,c==='KeyS'?-1:1];else if(c==='KeyQ'||c==='KeyA'||c==='KeyD')d=[c==='KeyD'?-1:1,0];else return;if(s.r.ruban){ruban(p,s,d[0]?0:1,d[0]?(s.sel/s.w)|0:s.sel%s.w,-(d[0]||d[1]));s.kb=1;return}}
      if(s.r.ruban){s.kb=1;s.sel=((((s.sel/s.w)|0)-d[1]+s.h)%s.h)*s.w+(s.sel%s.w-d[0]+s.w)%s.w;return}
      var z=s.tu.indexOf(0),x=z%s.w+d[0],y=((z/s.w)|0)+d[1];if(x>=0&&y>=0&&x<s.w&&y<s.h)pousse(p,s,y*s.w+x)}};

  /* ---------- niveaux ---------- */
  /* nombre de coups d'une bonne solution de chaque niveau : outils/logique/mesure.js les recalcule */
  var MES=[6,10,14,18,23,10,20,28,30,23,36,26,12,12,20,21,23,8,25,20,35,31,39,28,18,14,18,14,23,18,42,30,36,24,34,24,19,21,27,26,34,24,27,29,31,31,34,30,12,13,18,37,24,22,27,24,38,26,33,32,34,22,35,35,23,35,45,38,20,42,47,47,37,34,44,34,32,32,29,55,54,56,45,46,23,23,23,43,25,31,24,24,42,30,36,41,2,2,3,20,5,28,6,6,52,8,9,44,37,17,32,5,31,27,64,32,8,57,62,49];
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],L={i:n,w:w,c:M.c},j=i<5?i:i-1,d=n/(NB-1),r;
    if(X.boss(i)){var z=i===11?1:0;r=w<2&&!z?{w:3,h:3,k:12+w*6}:w<5?{w:z?4:3,h:3,k:20+w*4+z*6}:{w:4,h:z?4:3,k:34+w*3+z*8};if(w>1&&z)r.img=IMG[(w*5+3)%IMG.length];L.boss=1;L.rob=Q.ROB[w];L.r=r;L.bot={s:1};var kk=Math.round(Math.max(36-10*d,(MES[n]||r.k*.6)*(3-1.3*d)));L.tot=kk;L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Range tout avant le robot';L.cr='t';L.s2=Math.round(kk*.8/5)*5;L.s3=Math.round(kk*.58/5)*5;L.e=['Gagne le duel','Gagne en '+Q.duree(L.s2)+' au plus','Gagne en '+Q.duree(L.s3)+' au plus'];return L}
    var k=M.k;if(!k)k=['grand','esc','nu','ruban','fix','temps','esc','ruban','nu','grand'][j];else if(w>1&&(i===3||i===8))k=WO[1+(w*3+i)%(w-1)].k;L.t=k;
    var t=d*7+j*.35;/* la taille monte avec les mondes et dans chaque monde */
    var ta=t<1.6?[3,3]:t<3.4?[4,3]:t<6.4?[4,4]:t<9.2?[5,4]:[5,5];r={w:ta[0],h:ta[1]};r.k=r.w*r.h<10?6+j*4+w*6:Math.round(r.w*r.h*(1.500+d*2+j*.12));
    if(k==='img'||k==='nu'||(k==='temps'||k==='cmax')&&j%3===2){r.img=IMG[(n*7)%IMG.length];if(k==='nu')r.nu=1}
    if(k==='nu'&&r.w*r.h>16){r.w=4;r.h=4}
    if(k==='fix'){if(r.w<4)r.w=4;if(r.h<4&&j>3)r.h=4;r.fix=1+Math.floor(j/4)}
    if(k==='cmax'){r.w=j<4?3:4;r.h=j<8?3:4;r.k=8+j*3+w}
    if(k==='esc'){r.w=j<4?3:4;r.h=j<7?3:4;r.k=Math.round(16+j*4+d*10);r.esc=1}
    if(k==='ruban'){r.w=j<5?3:4;r.h=j<8?3:4;r.k=2+Math.floor(j*.8)+(w>8?1:0);r.ruban=1}
    var m=MES[n]||r.k*.6;if(k==='cmax')r.cmax=Math.ceil(m*(2.7-d*.6))+6;if(k==='temps')r.tmax=Math.ceil(m*(3.3-d*.6)/10)*10+20;
    L.r=r;L.n=NOM[k];var q=r.w+' × '+r.h;L.but=k==='cmax'?'Range la grille en '+r.cmax+' coups':k==='temps'?'Range la grille en '+Q.duree(r.tmax):k==='img'||k==='nu'?'Reconstitue l\'image de '+q:k==='ruban'?'Remets les rubans de '+q:'Range la grille de '+q;
    if(k==='temps'){L.cr='t';L.s2=Math.round(r.tmax*.78/5)*5;L.s3=Math.round(r.tmax*.58/5)*5;L.e=['Finis le niveau','Finis en '+Q.duree(L.s2)+' au plus','Finis en '+Q.duree(L.s3)+' au plus']}
    else{L.cr='c';L.s3=Math.ceil(m*(k==='ruban'?2:1.9))+4;L.s2=Math.ceil(m*(k==='ruban'?3.2:3))+8;if(r.cmax){L.s2=Math.min(L.s2,r.cmax-2);L.s3=Math.min(L.s3,L.s2-2)}L.e=['Finis le niveau','Finis en '+L.s2+' coups au plus','Finis en '+L.s3+' coups au plus']}return L}

  /* ---------- les parties ---------- */
  var MI={ruban:['Les rubans','#7a3fb0'],esc:['L\'escargot','#1c7f96'],juste:['Le compte juste','#3f7fae'],vite:['Puzzles éclair','#a5301c']},film={},A;
  function best(k){return PP.store('ag-mjtaquin-'+k)}
  function rs(k){var v=best(k);return v?X.temps(v):''}
  function pic(){return IMG[Math.floor(Math.random()*IMG.length)]}
  function vite(d,n,rnd){return neuf({w:d>1&&n%2?4:3,h:3,k:[5,8,12,16][d]+n,img:n%3===2?pic():0},rnd)}
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],s,z,rnd=Math.random,sd;function B(s,b){if(!live)s.bot=b||{s:.34};return s}
    if(q==='niveau'){sd=x.i*977+29;s=neuf(x.r,PP_REFLEX.rng(sd));if(x.boss){z=neuf(x.r,PP_REFLEX.rng(sd));z.bot={s:x.tot/z.sol.length};z.nom=x.rob;return X.mk(MO,{regle:'La même grille pour vous deux, le premier qui la range gagne'},[B(s,{s:.6}),z])}return X.mk(MO,{regle:REG[x.t]},[B(s,x.r.ruban?{s:.8}:null)])}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];return X.mk(MO,{c:M.c},[B(neuf({w:film.i%2?4:5,h:film.i%2?4:3,k:46,img:film.i%2?0:pic()},rnd),{s:.36})])}
    if(q==='mini'){var o={c:MI[x][1],titre:MI[x][0]};
      if(x==='juste')return X.mk(MO,Object.assign(o,{regle:'Range la grille avec exactement le bon nombre de coups',juste:1,vies:3,v0:3,unite:'réussie',unites:'réussies',rec:best('juste-'+D.id)||'',suite:function(p){return juste(d,p.score,Math.random)}}),[B(juste(d,live?0:3,rnd),{s:.7})]);
      if(x==='vite')return X.mk(MO,Object.assign(o,{regle:'Un maximum de petites grilles en 2 minutes',tmax:120,unite:'grille',unites:'grilles',rec:best('vite-'+D.id)||'',suite:function(p){return vite(d,p.score,Math.random)}}),[B(vite(d,2,rnd),{s:.45})]);
      var r=x==='esc'?{w:[3,4,4,5][d],h:[3,3,4,4][d],k:[40,90,160,240][d],esc:1}:{w:[3,3,4,4][d],h:[3,3,3,4][d],k:[4,7,9,14][d],ruban:1};return X.mk(MO,Object.assign(o,{regle:REG[x],rec:rs(x+'-'+D.id)}),[B(neuf(r,rnd),{s:x==='ruban'?.7:.3})])}
    var c=WO[Math.floor(Math.random()*WO.length)].c,n=D.g;
    if(x==='nombres'||x==='image')return X.mk(MO,{c:c,titre:x==='image'?'L\'image':'Les nombres',regle:x==='image'?REG.img:REG.x,rec:rs(x==='image'?'image-'+D.id:D.cle)},[neuf({w:n,h:n,k:n*n*n*4,img:x==='image'?pic():0})]);
    sd=Math.floor(Math.random()*1e9);var g=x==='bot'?{w:[3,3,4,4][d],h:[3,3,3,4][d],k:[24,34,60,95][d]}:{w:[3,3,4,4][d],h:[3,3,3,4][d],k:[24,40,70,110][d]};s=neuf(g,PP_REFLEX.rng(sd));z=neuf(g,PP_REFLEX.rng(sd));if(x==='bot'){z.nom=Q.BOT[d];z.bot={s:[70,60,85,105][d]/Math.max(8,z.sol.length)}}
    return X.mk(MO,{c:x==='bot'?D.c:c,duo:x==='duo'?1:0,titre:x==='bot'?Q.BOT[d]:'2 joueurs',regle:'La même grille pour vous deux, le premier qui la range gagne'},[s,z])}
  function bilan(C,p,q,k){var d=A.diff(),D=DIF[d],s=p.to[0],r,v;
    if(k==='duo')return {t:'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[p.to[0].coups,'joueur 1'],[p.to[1].coups,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot'){v=T.victoire(C,k,D,d,p.ok,'Taquin');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[s.coups,'coups joués'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    if(p.suite){r=X.record(C,k+'-'+D.id,p.score,false,String);if(p.score)Q.gagne(Math.min(12,p.score),MI[k][0]);return {t:p.score+' '+(p.score>1?p.unites:p.unite)+' !',h:r.h,ok:r.nb,v:p.score>=5}}
    v=Math.max(1,Math.round(s.t));r=X.record(C,k==='nombres'?D.cle:k+'-'+D.id,v,true,X.temps);Q.gagne([2,5,9,14][d],'grille rangée au Taquin');return {t:'Rangé !',h:Q.stats([[X.temps(v),'temps'],[s.coups,'coups joués']])+r.h,ok:true,v:true}}
  function ic(h){return '<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var ICO={nombres:ic('<rect x="4" y="2" width="11" height="11" rx="1.800"/><rect x="17" y="2" width="11" height="11" rx="1.800"/><rect x="4" y="15" width="11" height="11" rx="1.800"/><g class="tq"><rect x="17" y="15" width="11" height="11" rx="1.800"/></g>'),image:ic('<path fill-rule="evenodd" d="M2 3h28v22H2zM5 6v16h22V6z"/><path d="M6.500 21l6-8 4.500 5.500 3-3.500 5.500 6z"/><g class="l" style="--i:1"><circle cx="21.500" cy="10.500" r="2.300"/></g>')};
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  function sal(m){var R=m.R,g={w:[3,4,4,5][R.d],h:[3,3,4,4][R.d],k:[30,70,130,200][R.d]},p,rnd=PP_REFLEX.rng(m.g);
    if(R.m==='serie'){p=X.mk(MO,{regle:'Le plus de petites grilles en 90 secondes gagne la manche',tmax:90,unite:'grille',unites:'grilles',suite:function(p){return neuf({w:3,h:3,k:[5,8,12,16][R.d]+p.score},PP_REFLEX.rng(m.g+p.score+1))}},[neuf({w:3,h:3,k:[5,8,12,16][R.d]},rnd)]);p.score2=1;return p}
    if(R.m==='image')g.img=IMG[m.g%IMG.length];if(R.m==='rubans')g={w:[3,3,4,4][R.d],h:[3,3,3,4][R.d],k:[4,6,8,12][R.d],ruban:1};return X.mk(MO,{regle:'Le premier qui range la grille gagne la manche'},[neuf(g,rnd)])}
  A=X.jeu({id:ID,nom:'Taquin',px:'tq',M:MO,dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:60,avanceN:40,
    cartes:[{k:'nombres',n:'Les nombres',d:'Dans l\'ordre, contre le temps',ico:ICO.nombres},{k:'image',n:'L\'image',d:'Une image d\'un jeu du site à refaire',ico:ICO.image},{k:'bot',n:'Contre le robot',d:'La même grille, le plus rapide gagne',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun sa grille',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,D=DIF[d],r=rs(D.cle),i=rs('image-'+D.id);return {nombres:r?'Record : '+r:'',image:i?'Record : '+i:'',bot:T.vic(C,'bot',D)||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'ruban',n:MI.ruban[0],d:'Pas de trou, fais tourner les lignes'},{k:'esc',n:MI.esc[0],d:'Range les nombres en tournant'},{k:'juste',n:MI.juste[0],d:'Pas un coup de trop, 3 cœurs'},{k:'vite',n:MI.vite[0],d:'Un maximum de grilles en 2 minutes'}],
    rec:function(C,k){var v=best(k+'-'+DIF[A?A.diff():0].id);return v?'Record : '+(k==='juste'||k==='vite'?v:X.temps(v)):'Pas encore joué'},
    regle:'<p>Une case est vide. Touche une tuile de la même ligne ou de la même colonne que le trou : elle glisse, et pousse les autres avec elle. Remets les nombres dans l\'ordre, ou reconstitue l\'image.</p><p>L\'astuce : finis la première ligne, puis n\'y touche plus. Passe à la suivante, et garde le coin du bas pour la fin.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Taquin. On joue de 2 à 8, chacun la même grille, en même temps.</p>',
    fait:fait,bilan:bilan,stats:function(p){var s=p.to[0],L=p.L;return L.cr==='t'?[[Q.duree(s.t),'temps'],[Q.duree(L.s3),'pour 3 étoiles']]:[[s.coups,'coups joués'],[L.s3,'pour 3 étoiles']]},
    touches:function(p){return p.to[0].r.ruban?'Glisse une ligne ou une colonne · clavier : flèches pour choisir, <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> pour faire tourner':p.duo?'Joueur 1 : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> · joueur 2 : les flèches · au doigt : chacun sa grille':'Clic ou doigt sur une tuile, ou les flèches'},
    salon:{titre:'Taquin entre potes',modes:{course:['La course','Les nombres dans l\'ordre, le premier qui finit gagne',SV+'<path class="a" d="M4 6h44v8H4z"/><path class="c" d="M4 20h30v8H4z"/></svg>'],image:['L\'image','La course, avec une image à refaire',SV+'<path class="c" d="M10 3h44v28H10z"/><path class="b" d="M14 28l12-14 9 10 6-6 9 10z"/></svg>'],rubans:['Les rubans','Pas de trou, on fait tourner les lignes',SV+'<path class="a" d="M4 4h50v7H4z"/><path class="b d" d="M10 14h50v7H10z"/><path class="c" d="M4 24h50v7H4z"/></svg>'],serie:['Puzzles éclair','Le plus de petites grilles en 90 secondes',SV+'<path class="a" d="M6 9h14v14H6z"/><path class="b" d="M25 9h14v14H25z"/><path class="c" d="M44 9h14v14H44z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'d',l:'Grille',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'course',N:3,d:0}},
    sm:X.salon(MO,{fait:sal,score:function(R){return R.m==='serie'}})});
  Object.assign(PP[ID],{neuf:neuf,juste:juste,pousse:pousse,bien:bien,total:total,bords:bords});
})();

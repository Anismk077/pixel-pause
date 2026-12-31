/* Pixel Pause — Inondation (refait le 31/12/2026). Ta flaque part d'un coin : tu choisis une couleur, et elle avale les cases voisines de cette couleur.
   Menu, salon et fins de partie : malin.js. Nombre de coups d'une bonne solution pour chaque niveau : inonde-niveaux.js.
   Une grille s = {co, li, K couleurs, g : couleur de chaque case (-1 = trou), z : 0 libre, sinon le numéro du joueur, gl : case gelée, et : étoile}.
   Règles r : trou, mil (départ au milieu), et (atteindre les étoiles), gl (cases gelées), rep (une couleur jouée se repose), deux (deux flaques), nuit, joker (cases arc-en-ciel), terr (nombre de joueurs : la bataille de territoire) */
(function(){
  'use strict';
  var M=PP_MALIN,T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,A;
  var COL=['#e2361b','#f3c623','#2f7fe0','#2fae63','#9a5bd6','#f08a1c','#38b8cc','#e06aa6'],JOK=9;
  var DIF=T.dif([{t:'Petites grilles, 4 couleurs, beaucoup de coups'},{t:'Grilles moyennes, 5 couleurs'},{t:'Grandes grilles, 6 couleurs, peu de coups en trop'},{t:'Très grandes grilles, presque aucun coup en trop'}]);
  var WO=[{n:'Le jardin',c:'#2c8f56',s:'foret',t:'Remplis toute la grille d\'une seule couleur',r:{}},
    {n:'Les îles',c:'#1c7f96',s:'mer',t:'Nouveau : la grille a des trous',r:{trou:1}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : ta flaque part du milieu',r:{mil:1}},
    {n:'La chasse',c:'#5e8f2c',s:'champi',t:'Nouveau : atteins toutes les étoiles, pas besoin de tout remplir',r:{et:3}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : une case gelée fond d\'abord, et s\'avale ensuite',r:{gl:1}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : une couleur jouée se repose pendant 2 coups',r:{rep:2}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : deux flaques grandissent en même temps',r:{deux:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tu ne vois que les cases près de ta flaque',r:{nuit:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : les cases arc-en-ciel vont avec toutes les couleurs',r:{joker:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Toutes les règles mélangées',r:null}];
  var FIN=[{trou:1,gl:1},{deux:1,nuit:1},{et:4,rep:2},{mil:1,trou:1,joker:1},{gl:1,et:3},{rep:2,mil:1},{nuit:1,trou:1},{deux:1,gl:1}];
  var REG={x:'Choisis une couleur, ta flaque avale les cases voisines de cette couleur',trou:'Contourne les trous et remplis tout le reste',mil:'Ta flaque part du milieu et grandit de tous les côtés',et:'Atteins toutes les étoiles, pas besoin de tout remplir',gl:'Une case gelée fond la première fois, puis s\'avale la fois d\'après',rep:'Une couleur que tu joues se repose pendant 2 coups',deux:'Tes deux flaques prennent la même couleur en même temps',nuit:'Tu ne vois que les cases près de ta flaque',joker:'Les cases arc-en-ciel sont avalées par toutes les couleurs',terr:'Chacun sa flaque, chacun son tour : la plus grande gagne'};
  var NOM={x:'La flaque',trou:'Les trous',mil:'Au milieu',et:'Les étoiles',gl:'Les cases gelées',rep:'Au repos',deux:'Deux flaques',nuit:'Dans le noir',joker:'Arc-en-ciel'},ORD=['et','deux','rep','gl','nuit','joker','mil','trou'];
  function cleR(r){return ORD.filter(function(k){return r[k]})[0]||'x'}

  /* ---------- la grille ---------- */
  function vois(s,i){var v=s.vo[i];if(v)return v;var x=i%s.co,y=Math.floor(i/s.co);v=[];if(x)v.push(i-1);if(x<s.co-1)v.push(i+1);if(y)v.push(i-s.co);if(y<s.li-1)v.push(i+s.co);return s.vo[i]=v.filter(function(j){return s.g[j]>=0})}
  /* la flaque du joueur p prend la couleur c. z et gl sont modifiés ; renvoie les cases avalées, dans l'ordre de la vague */
  function etend(s,z,gl,p,c){var l=[],av=[],i,k,fo=[],d=[];for(i=0;i<z.length;i++)if(z[i]===p){l.push(i);d.push(0)}for(k=0;k<l.length;k++){var v=vois(s,l[k]);for(i=0;i<v.length;i++){var j=v[i];if(z[j]||s.g[j]!==c&&s.g[j]!==JOK)continue;if(gl[j]){if(fo.indexOf(j)<0)fo.push(j);continue}z[j]=p;l.push(j);d.push(d[k]+1);av.push([j,d[k]+1])}}fo.forEach(function(j){gl[j]=0});av.fond=fo;return av}
  /* combien de changements de couleur, au moins, jusqu'à chaque case */
  function loin(s,z,gl){var n=z.length,D=new Array(n).fill(99),a=[],b=[],i,c=0;for(i=0;i<n;i++)if(z[i]){D[i]=0;a.push(i)}
    while(a.length){c++;b=[];a.forEach(function(i){vois(s,i).forEach(function(j){if(D[j]<99)return;var f=[j];D[j]=c+(gl[j]?1:0);while(f.length){var q=f.pop();b.push(q);vois(s,q).forEach(function(w){if(D[w]===99&&s.g[w]===s.g[j]&&!gl[w]&&!gl[j]){D[w]=c;f.push(w)}})}})});a=b}return D}
  function gagneeZ(s,z){for(var i=0;i<z.length;i++)if(s.r.et?s.et[i]&&!z[i]:s.g[i]>=0&&!z[i])return false;return true}
  /* une bonne suite de coups : on garde à chaque tour les L meilleures positions */
  function solution(s,L){var P=[{z:s.z.slice(),gl:s.gl.slice(),l:[],c:s.c,rp:s.rp.slice()}],t,vu={};if(gagneeZ(s,s.z))return [];
    for(t=0;t<60;t++){var N=[];for(var a=0;a<P.length;a++){var q=P[a];for(var c=0;c<s.K;c++){if(c===q.c||q.rp.indexOf(c)>=0)continue;var z=q.z.slice(),gl=q.gl.slice(),av=etend(s,z,gl,1,c);if(!av.length&&!av.fond.length)continue;var e={z:z,gl:gl,l:q.l.concat(c),c:c,rp:s.r.rep?[c].concat(q.rp).slice(0,s.r.rep):[]};if(gagneeZ(s,z))return e.l;
          var k=z.join('')+c;if(vu[k])continue;vu[k]=1;if(s.r.et){var D=loin(s,z,gl),v=0;s.et.forEach(function(o,i){if(o&&!z[i])v-=D[i]*3+2});e.v=v}else{v=0;for(var i=0;i<z.length;i++)if(z[i]){v+=1;var w=vois(s,i);for(var j=0;j<w.length;j++)if(!z[w[j]]){v+=.35;break}}e.v=v}N.push(e)}}
      if(!N.length)return null;N.sort(function(x,y){return y.v-x.v});P=N.slice(0,L)}return null}

  function grille(s){var r=s.r,rd=s.rd,i,k,n,ess=0;do{s.co=r.co;s.li=r.li||r.co;s.K=r.K;n=s.co*s.li;s.g=[];s.z=[];s.gl=[];s.et=[];s.vo=[];s.rp=[];
      for(i=0;i<n;i++){/* une case sur quatre copie une voisine : de vraies taches de couleur */var x=i%s.co,y=Math.floor(i/s.co),c=Math.floor(rd()*s.K);if(rd()<.3){if(x&&rd()<.5)c=s.g[i-1];else if(y)c=s.g[i-s.co]}s.g.push(c<0?0:c);s.z.push(0);s.gl.push(0);s.et.push(0)}
      var dep=r.mil?[Math.floor(s.li/2)*s.co+Math.floor(s.co/2)]:[0];if(r.deux)dep=[0,n-1];if(r.terr)dep=[0,n-1,s.co-1,n-s.co].slice(0,r.terr);
      if(r.trou||r.troue){k=Math.round(n*(.08+rd()*.08));var ble=dep.concat([0,n-1,s.co-1,n-s.co]);while(k>0){i=Math.floor(rd()*n);var j=n-1-i;if(ble.indexOf(i)<0&&ble.indexOf(j)<0&&s.g[i]>=0){s.g[i]=-1;s.g[j]=-1;k-=2}else k-=.2}}
      if(r.terr){for(k=1;k<dep.length;k++)while(dep.slice(0,k).some(function(q){return s.g[q]===s.g[dep[k]]}))s.g[dep[k]]=(s.g[dep[k]]+1)%s.K}
      if(r.joker)for(k=Math.max(2,Math.round(n*.06));k>0;k--){i=Math.floor(rd()*n);if(dep.indexOf(i)<0&&s.g[i]>=0)s.g[i]=JOK}
      if(r.gl)for(k=Math.round(n*.14);k>0;k--){i=Math.floor(rd()*n);if(dep.indexOf(i)<0&&s.g[i]>=0&&s.g[i]!==JOK)s.gl[i]=1}
      var tout=pleine(s,dep[0])}while(!tout&&++ess<60);
    s.dep=dep;if(r.deux)s.g[dep[1]]=s.g[dep[0]];s.c=s.g[dep[0]];dep.forEach(function(q,k){s.z[q]=r.terr?k+1:1});
    if(r.terr){s.cs=dep.map(function(q){return s.g[q]});dep.forEach(function(q,k){etend(s,s.z,s.gl,k+1,s.cs[k])});for(i=0;i<n;i++)if(s.z[i])s.g[i]=s.cs[s.z[i]-1];s.tour=r.prem||0;s.nt=0;compte(s)}
    else{etend(s,s.z,s.gl,1,s.c);for(i=0;i<n;i++)if(s.z[i])s.g[i]=s.c;
      if(r.et){var D=loin(s,s.z,s.gl),l=[];for(i=0;i<n;i++)if(s.g[i]>=0&&D[i]>=3)l.push(i);l=U.mel(rd,l);var pr=[];l.forEach(function(q){if(pr.length<r.et&&pr.every(function(w){return Math.abs(w%s.co-q%s.co)+Math.abs(Math.floor(w/s.co)-Math.floor(q/s.co))>s.co*.45}))pr.push(q)});pr.forEach(function(q){s.et[q]=1});if(!pr.length)s.et[n-1]=1}
      s.par=r.par||(solution(s,r.vite?6:18)||new Array(30)).length;s.max=s.par+(r.marge==null?3:r.marge)}
    s.g0=s.g.slice();s.z0=s.z.slice();s.gl0=s.gl.slice();s.n=0;s.vieux=s.g.slice();s.an=s.g.map(function(){return 1});s.ne=0;s.att=0;s.rec=0;s.kc=0;s.plan=null;s.gain=0}
  /* toutes les cases se touchent */
  function pleine(s,d){var l=[d],v={},k;v[d]=1;for(k=0;k<l.length;k++)vois(s,l[k]).forEach(function(j){if(!v[j]){v[j]=1;l.push(j)}});return l.length===s.g.filter(function(c){return c>=0}).length}
  function compte(s){s.sc=s.dep.map(function(q,k){var n=0;s.z.forEach(function(z){if(z===k+1)n++});return n})}
  function peut(s,c){if(c<0||c>=s.K)return false;if(s.r.terr)return s.cs.indexOf(c)<0;return c!==s.c&&s.rp.indexOf(c)<0}
  function verse(s,p,c){var i,n=s.g.length,ol=s.g.slice(),av=etend(s,s.z,s.gl,p,c);for(i=0;i<n;i++)if(s.z[i]===p&&s.g[i]!==c){s.vieux[i]=ol[i];s.g[i]=c;s.an[i]=0}av.forEach(function(q){s.an[q[0]]=-q[1]*.07;s.vieux[q[0]]=ol[q[0]]});s.gain=av.length;s.bruit('eau');return av}
  function joue(s,c){if(s.att||s.rec||s.ne<.2)return;if(!peut(s,c)){if(s.rp.indexOf(c)>=0){s.bruit('casse');s.dit('Cette couleur se repose')}return}
    if(s.r.terr){joueT(s,c);return}
    var av=verse(s,1,c);s.rp=s.r.rep?[c].concat(s.rp).slice(0,s.r.rep):[];s.c=c;s.n++;s.nt=(s.nt||0)+1;s.cases=(s.cases||0)+av.length;
    if(gagneeZ(s,s.z)){s.att=.9;s.bruit('bonus');if(!s.r.but)s.dit(s.r.et?'Étoiles atteintes !':'Grille remplie !',CO.Y);return}
    if(s.n>=s.max){s.err++;if(s.r.vies)s.vies--;s.rec=1;s.bruit('rate');if(!s.r.vies||s.vies>0)s.dit('Plus de coups !','#ff7a5c')}}
  function refait(s){s.g=s.g0.slice();s.z=s.z0.slice();s.gl=s.gl0.slice();s.c=s.g[s.dep[0]];s.rp=[];s.n=0;s.plan=null;s.vieux=s.g.slice();s.an=s.g.map(function(){return 1})}

  /* ---------- la bataille de territoire ---------- */
  function joueT(s,c){if(s.hist!=null)s.hist+=s.tour+''+c;var av=verse(s,s.tour+1,c);s.cs[s.tour]=c;s.nt++;s.vain=av.length?0:(s.vain||0)+1;compte(s);
    var tot=s.g.filter(function(q){return q>=0}).length,pris=s.sc.reduce(function(a,b){return a+b},0),m=Math.max.apply(null,s.sc);
    if(pris>=tot||s.sc.length<3&&m>tot/2||s.vain>s.sc.length*3||s.nt>160){s.att=1;var l=s.sc.filter(function(q){return q===m});s.ga=l.length>1?-1:s.sc.indexOf(m);return}
    for(var i=0;i<s.sc.length;i++){s.tour=(s.tour+1)%s.sc.length;if(!s.part||!s.part[s.tour])break}s.tt=0;if(s.bots&&s.bots[s.tour])s.bots[s.tour].t=null}
  /* f de 0 à 1 : la force. Il compte les cases gagnées, et ce qu'il laisse à l'autre */
  function choixT(s,f){var p=s.tour+1,best=-1e9,b=0,c;for(c=0;c<s.K;c++){if(!peut(s,c))continue;var z=s.z.slice(),gl=s.gl.slice(),v=etend(s,z,gl,p,c).length;if(f>.35){var m=0;for(var d=0;d<s.K;d++)if(d!==c)m=Math.max(m,etend(s,z.slice(),gl.slice(),p,d).length);v+=m*.75}
      if(f>.6&&s.sc.length<3){var o=0,q=3-p;for(d=0;d<s.K;d++)if(d!==c&&d!==s.cs[q-1])o=Math.max(o,etend(s,z.slice(),gl.slice(),q,d).length);v-=o*.6}v+=(Math.random()-.5)*(1-f)*14;if(v>best){best=v;b=c}}return b}

  function neuf(r){var s={r:Object.assign({co:7,K:4},r),pts:0};s.rd=T.hasard(s.r.g*53+11);s.bruit=s.dit=function(){};grille(s);return s}
  function pas(s,dt,p){var i;s.ne+=dt;for(i=0;i<s.an.length;i++)if(s.an[i]<1)s.an[i]=Math.min(1,s.an[i]+dt*3.4);
    if(p&&p.salon&&s.r.terr&&!s.att){var q=p.inp[s.tour];if(q&&q.n===s.nt&&peut(s,q.c))joueT(s,q.c);else if((s.tt||0)>s.r.sec)joueT(s,choixT(s,.5));else s.tt=(s.tt||0)+dt;return}
    if(s.att>0){if((s.att-=dt)<=0){s.att=0;if(s.r.terr){s.fini=1;s.ok=s.ga===0;return}s.pts++;s.dern=s.n;if(!s.r.but||s.pts<s.r.but)grille(s)}return}
    if(s.rec>0&&(s.rec-=dt)<=0){s.rec=0;if(!s.r.vies||s.vies>0)refait(s)}
    if(s.r.terr){s.tt=(s.tt||0)+dt;var b=s.bots&&s.bots[s.tour];if(b&&s.ne>.8){if(b.t==null)b.t=b.p*(.7+Math.random()*.6);if((b.t-=dt)<=0)joue(s,choixT(s,b.f))}}}
  function robot(s,dt){if(s.att||s.rec||s.ne<.5||s.r.terr)return;var b=s.bot;b.t=(b.t==null?b.p:b.t)-dt;if(b.t>0)return;b.t=b.p*(.7+Math.random()*.6);if(!s.plan)s.plan=(solution(s,b.l||4)||[]).slice();if(s.plan.length)joue(s,s.plan.shift());else refait(s)}

  /* ---------- dessin ---------- */
  function place(s,R,nu){var pal=!nu&&!s.bot,L,k=s.K,z,i;if(R.v){var ph=pal?(k>6?170:112):0;L=M.cadre({x:R.x,y:R.y+(s.sc?58:0),w:R.w,h:R.h-ph-(s.sc?58:0)-(pal&&!s.sc?34:0)},s.co,s.li,{m:14});if(pal){var pr=k>6?Math.ceil(k/2):k;z=Math.min(84,(R.w-28-(pr-1)*8)/pr);L.p=[];for(i=0;i<k;i++)L.p.push({c:i,x:R.x+(R.w-pr*(z+8)+8)/2+(i%pr)*(z+8),y:R.y+R.h-ph+8+Math.floor(i/pr)*(z+6),w:z,h:z})}return L}
    var gr=R.w>640;L=M.cadre(R,s.co,s.li,{m:14,d:pal?gr?210:92:0});if(pal){var co=gr?2:1,li=Math.ceil(k/co);z=gr?82:Math.min(66,(R.h-30)/k-8);L.p=[];var x0=R.x+R.w-(gr?202:82),y0=gr?R.y+R.h-li*(z+10)-22:R.y+(R.h-li*(z+8))/2;for(i=0;i<k;i++)L.p.push({c:i,x:x0+(i%co)*(z+10),y:y0+Math.floor(i/co)*(z+(gr?10:8)),w:z,h:z})}return L}
  function signe(g,c,x,y,z){/* un petit dessin par couleur, pour ne pas dépendre des couleurs */g.fillStyle='rgba(20,18,16,.26)';g.beginPath();var r=z*.17,i;
    if(c===0)g.arc(x,y,r,0,7);else if(c===1){g.moveTo(x,y-r*1.15);g.lineTo(x+r*1.1,y+r*.8);g.lineTo(x-r*1.1,y+r*.8)}else if(c===2)g.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);else if(c===3){g.moveTo(x,y-r*1.2);g.lineTo(x+r*1.2,y);g.lineTo(x,y+r*1.2);g.lineTo(x-r*1.2,y)}
    else if(c===4){g.rect(x-r*1.1,y-r*.35,r*2.2,r*.7);g.rect(x-r*.35,y-r*1.1,r*.7,r*2.2)}else if(c===5){g.rect(x-r*1.1,y-r*.9,r*2.2,r*.65);g.rect(x-r*1.1,y+r*.25,r*2.2,r*.65)}else if(c===6){for(i=0;i<6;i++)g.lineTo(x+Math.cos(i*Math.PI/3)*r*1.15,y+Math.sin(i*Math.PI/3)*r*1.15)}else{g.arc(x,y,r*1.15,0,7);g.moveTo(x+r*.55,y);g.arc(x,y,r*.55,0,7,true)}g.fill()}
  function arc(g,x,y,z){var n=6,i;for(i=0;i<n;i++){g.fillStyle=COL[[0,5,1,3,2,4][i]];g.fillRect(x+z*i/n,y,z/n+.6,z)}}
  function peint(g,s,R,p,nu){var L=place(s,R,nu),cs=L.cs,i,x,y,z=s.z,n=s.g.length,e=cl(s.ne/.4),te=(p.h||0),D=null;
    if(s.sc&&!nu)scores(g,s,R,L,p);
    box(g,L.x-9,L.y-5,L.w+18,L.h+18,14,'rgba(20,18,16,.3)');box(g,L.x-9,L.y-9,L.w+18,L.h+18,14,'#1b1815');
    if(s.r.nuit&&!s.att)D=pres(s);
    for(i=0;i<n;i++){if(s.g[i]<0)continue;x=L.x+i%s.co*cs;y=L.y+Math.floor(i/s.co)*cs;var a=s.an[i],own=z[i],c=a<=0?s.vieux[i]:s.g[i],mg=1.2,o=1;
      if(e<1){o=cl(e*2.4-(i%s.co+Math.floor(i/s.co))/(s.co+s.li)*1.4);if(o<=0)continue}
      if(D&&D[i]>2){box(g,x+1.2,y+1.2,cs-2.4,cs-2.4,cs*.16,D[i]===3?'#3a355c':'#262340');continue}
      if(own&&a>.99){/* la flaque : d'un seul tenant */g.fillStyle=COL[c];g.fillRect(x-.3,y-.3,cs+.6,cs+.6)}
      else{var k=a>0&&a<1?.6+.4*U.bo(a):1,w=(cs-2*mg)*k*o;if(c===JOK){g.save();U.rr(g,x+cs/2-w/2,y+cs/2-w/2,w,w,cs*.16);g.clip();arc(g,x+cs/2-w/2,y+cs/2-w/2,w);g.restore()}else{if(own){g.fillStyle=COL[s.vieux[i]]||COL[c];g.fillRect(x+mg,y+mg,cs-2*mg,cs-2*mg)}box(g,x+cs/2-w/2,y+cs/2-w/2,w,w,cs*.16,COL[c]);if(!own||a<1)signe(g,c,x+cs/2,y+cs/2,cs)}}
      if(s.gl[i]){g.fillStyle='rgba(225,243,255,.62)';U.rr(g,x+1.5,y+1.5,cs-3,cs-3,cs*.16);g.fill();g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,cs*.05);g.lineCap='round';g.beginPath();for(var q=0;q<3;q++){var an=q*Math.PI/3+.52,l=cs*.27;g.moveTo(x+cs/2-Math.cos(an)*l,y+cs/2-Math.sin(an)*l);g.lineTo(x+cs/2+Math.cos(an)*l,y+cs/2+Math.sin(an)*l)}g.stroke()}}
    /* reflets et bord de la flaque */
    for(i=0;i<n;i++){if(!z[i])continue;x=L.x+i%s.co*cs;y=L.y+Math.floor(i/s.co)*cs;if(s.an[i]>.99){g.strokeStyle='rgba(255,255,255,.24)';g.lineWidth=Math.max(1.5,cs*.06);g.lineCap='round';var ph=Math.sin(te*1.6+i%s.co*.9+Math.floor(i/s.co)*.6)*cs*.08;if((i*7+Math.floor(i/s.co)*3)%3===0){g.beginPath();g.moveTo(x+cs*.22,y+cs*.5+ph);g.quadraticCurveTo(x+cs*.36,y+cs*.36+ph,x+cs*.5,y+cs*.5+ph);g.quadraticCurveTo(x+cs*.64,y+cs*.64+ph,x+cs*.78,y+cs*.5+ph);g.stroke()}}}
    g.lineCap='round';[['#141210',Math.max(3,cs*.16)],['#fff',Math.max(1.6,cs*.075)]].forEach(function(b){g.strokeStyle=b[0];g.lineWidth=b[1];g.beginPath();for(i=0;i<n;i++){if(!z[i])continue;var X=i%s.co,Y=Math.floor(i/s.co);x=L.x+X*cs;y=L.y+Y*cs;if(X===0||z[i-1]!==z[i]){g.moveTo(x,y);g.lineTo(x,y+cs)}if(X===s.co-1||z[i+1]!==z[i]){g.moveTo(x+cs,y);g.lineTo(x+cs,y+cs)}if(Y===0||z[i-s.co]!==z[i]){g.moveTo(x,y);g.lineTo(x+cs,y)}if(Y===s.li-1||z[i+s.co]!==z[i]){g.moveTo(x,y+cs);g.lineTo(x+cs,y+cs)}}g.stroke()});
    if(s.r.et)for(i=0;i<n;i++)if(s.et[i]){x=L.x+(i%s.co+.5)*cs;y=L.y+(Math.floor(i/s.co)+.5)*cs;var zz=cs*(z[i]?.36:.44+Math.sin(te*4+i)*.04);circ(g,x,y,cs*.46,z[i]?'rgba(20,18,16,.35)':'#141210');Q.etoile(g,x,y,zz*.95,z[i]?'#fff':CO.Y)}
    if(s.sc)s.dep.forEach(function(q,k){x=L.x+(q%s.co+.5)*cs;y=L.y+(Math.floor(q/s.co)+.5)*cs;circ(g,x,y,cs*.36,'#fff');big(g,k+1,x,y,cs*.46,'#141210')});
    (L.p||[]).forEach(function(b){var ok=peut(s,b.c),re=s.rp.indexOf(b.c)>=0,vi=s.vise===b.c&&ok&&!s.sc||s.sc&&s.vise===b.c&&ok&&aMoi(s,p);g.globalAlpha=ok&&(!s.sc||aMoi(s,p))?1:.32;box(g,b.x,b.y+4,b.w,b.h,14,'rgba(20,18,16,.5)');box(g,b.x-(vi?3:0),b.y-(vi?3:0),b.w+(vi?6:0),b.h+(vi?6:0),14,'#fff');box(g,b.x+4,b.y+4,b.w-8,b.h-8,11,COL[b.c]);signe(g,b.c,b.x+b.w/2,b.y+b.h/2,b.w*1.2);if(s.kb&&s.kc===b.c){g.strokeStyle='#141210';g.lineWidth=5;U.rr(g,b.x+7,b.y+7,b.w-14,b.h-14,8);g.stroke()}g.globalAlpha=1;if(re){var t=s.rp.indexOf(b.c),d=s.r.rep-t;circ(g,b.x+b.w-12,b.y+12,14,'#141210');lab(g,d,b.x+b.w-12,b.y+13,17,'#fff')}});
    if(L.p&&!s.sc){var re=Math.max(0,s.max-s.n);if(R.v)lab(g,re+' coup'+(re>1?'s':'')+' restant'+(re>1?'s':''),R.x+R.w/2,L.p[0].y-24,20,'#fff');else if(R.w>640){var X0=L.p[0].x+87;lab(g,'Coups restants',X0,R.y+52,19,'rgba(255,255,255,.88)');big(g,re,X0,R.y+104,72,re<3?'#ffd9cf':'#fff')}}}
  /* à quelle distance de la flaque, en cases */
  function pres(s){var D=s.z.map(function(z){return z?0:9}),l=[],i,k;for(i=0;i<D.length;i++)if(!D[i])l.push(i);for(k=0;k<l.length;k++)vois(s,l[k]).forEach(function(j){if(D[j]>D[l[k]]+1){D[j]=D[l[k]]+1;if(D[j]<5)l.push(j)}});return D}
  function aMoi(s,p){if(s.att)return false;if(p.salon)return s.tour===p.moi&&!(p.envoi&&p.envoi.n===s.nt);return !(s.bots&&s.bots[s.tour])}
  function scores(g,s,R,L,p){var n=s.sc.length,i,tot=s.g.filter(function(c){return c>=0}).length;
    if(R.v){var w=(R.w-24-(n-1)*8)/n;for(i=0;i<n;i++)carte(R.x+12+i*(w+8),R.y+10,w,54,i)}else{var h=n>2?100:120,lx=Math.max(R.x+14,L.x-24-Math.min(190,L.x-R.x-40)),lw=Math.min(190,L.x-R.x-40);for(i=0;i<n;i++)carte(lx,R.y+24+i*(h+10),lw,h,i)}
    function carte(x,y,w,h,i){var on=s.tour===i&&!s.att,pe=h<70;g.globalAlpha=s.part&&s.part[i]?.4:1;if(on)box(g,x-4,y-4,w+8,h+8,15,'#fff');box(g,x,y,w,h,12,'#1b1815');box(g,x,y,9,h,4,COL[s.cs[i]]);var nm=p.salon&&p.ids[i]===net.me.id?'Toi':s.noms[i];
      if(pe){lab(g,(i+1)+'. '+nm,x+18,y+h/2+1,n>2?14:17,'#fff','left',w-68);big(g,s.sc[i],x+w-10,y+h/2,24,COL[s.cs[i]],50,'right')}else{lab(g,(i+1)+'. '+nm,x+22,y+24,18,'#fff','left',w-34);big(g,s.sc[i],x+22,y+h*.56,n>2?32:42,COL[s.cs[i]],w-40,'left');box(g,x+22,y+h-18,w-36,8,4,'#3a342c');box(g,x+22,y+h-18,Math.max(8,(w-36)*cl(s.sc[i]/tot)),8,4,COL[s.cs[i]])}g.globalAlpha=1}}
  function tete(g,p,W){var s=p.to[0],m=aMoi(s,p),j=s.tour,nm=s.noms[j],hum=!s.bots||!s.bots[j];T.haut(p,g,W,s.att||s.fini?['Fini !','#3a342c','#fff']:[p.salon||s.bots?m||p.salon&&j===p.moi?'À toi de jouer':W<700||p.salon?'Au tour de '+nm:nm+' réfléchit':'Au tour de '+nm,COL[s.cs[j]],s.cs[j]===1?CO.K:'#fff'],s.r.sec&&p.salon&&!s.att?Math.max(0,Math.ceil(s.r.sec-(s.tt||0)))+' s':'')}
  function seul(r,noms,bots){r=Object.assign({},r,{terr:noms.length});return {r:r,terr:{noms:noms,bots:bots.some(Boolean)?bots.map(function(b){return b&&Object.assign({},b)}):null}}}

  /* ---------- niveaux ---------- */
  var PAR=window.PP_INONDE||[];
  var niveau=M.niveaux({mondes:WO,niveau:function(L){var w=L.w,i=L.i,d=L.d,r=Object.assign({},WO[w].r||FIN[(i%12)%FIN.length]),k;if(w>1&&WO[w].r&&L.k%4===3)Object.assign(r,WO[1+(i*5+w)%(w-1)].r);r.g=i*89+7;
    if(L.boss){r={g:r.g,co:9+(w>4?2:0),K:6,troue:w%3===1?1:0};L.r=r;L.regle=REG.terr;L.but='Prends plus de cases que le robot';L.bot={p:1,f:Math.min(1,.05+d*.8+L.z*.12)};L.seul=function(n,b){return seul(r,n,b)};var N=r.co*r.co;L.t2=Math.round(N*.08);L.t3=Math.round(N*.2);L.e=['Gagne le duel','Gagne avec '+L.t2+' cases d\'avance','Gagne avec '+L.t3+' cases d\'avance'];return}
    r.co=w===0?5+Math.floor(L.k/3):Math.min(14,7+Math.floor(w*.5)+Math.floor(L.k/3));r.K=w===0?(L.k<4?3:4):Math.min(7,4+Math.floor((w+L.k*.4)/3.2));if(r.et)r.co=Math.max(9,r.co);r.but=1;r.par=PAR[i]||0;var s=null;if(!r.par){s=neuf(r);r.par=s.par}var mg=Math.max(2,Math.round(r.par*(.42-d*.22)));r.marge=mg;r.vies=3;L.r=r;
    k=cleR(r);L.n=NOM[k];L.regle=REG[k];L.max=r.par+mg;L.p3=r.par+(r.par>9?1:0);L.p2=Math.min(L.max-1,r.par+Math.ceil(mg/2)+(r.par>9?1:0));if(L.p2<=L.p3)L.p2=L.p3+1;L.but=(r.et?'Atteins les étoiles en ':'Remplis tout en ')+L.max+' coups';L.e=['Finis la grille, tu as 3 essais','Finis en '+L.p2+' coups au plus','Finis en '+L.p3+' coups au plus']}});
  function etoiles(p){var L=p.L,s=p.to[0];if(L.boss)return p.av>=L.t3?3:p.av>=L.t2?2:1;var n=s.dern||s.n;return n<=L.p3?3:n<=L.p2?2:1}

  var TA=[{co:7,K:4,marge:4},{co:9,K:5,marge:3},{co:11,K:6,marge:3},{co:13,K:6,marge:2}],TT=[{co:9,K:6},{co:11,K:6},{co:11,K:7},{co:13,K:7}];
  function chrono(x,cle,c,t,regle){return {t:t,c:c,cle:cle,regle:regle,v:5,r:function(){return Object.assign({tmax:120},x)}}}
  function ig(h){return M.svg(h)}
  var IC={suite:ig('<path d="M2 20h28v7H2z"/><path class="t" d="M16 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>')};
  function sg(l){var c={a:'a',b:'b',c:'c'};return M.SV+l.map(function(q,i){return q.split('').map(function(k,j){return k==='.'?'':'<rect class="'+c[k]+'" x="'+(10+j*9)+'" y="'+(1+i*8)+'" width="8.500" height="7.500" rx="1"/>'}).join('')}).join('')+'</svg>'}
  A=M.jeu({id:'mjinondation',nom:'Inondation',px:'in',dif:DIF,pm:12,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,u:['grille','grilles'],avance:20,avanceN:15,
    neuf:neuf,pas:pas,apresS:function(s,dt){for(var i=0;i<s.an.length;i++)if(s.an[i]<1)s.an[i]=Math.min(1,s.an[i]+dt*3.4)},peint:peint,robot:robot,humain:{p:.75,f:.8},tete:tete,
    regles:function(di){return Object.assign({},TA[di])},etoiles:etoiles,
    centre:function(s,p){return p.L?s.n+' / '+s.max+' coups':null},reste:function(p){return ''},perdu:function(){return 'Plus de coups'},
    demo:function(w){return Object.assign({co:12,li:9,K:6,vite:1},WO[w].r||FIN[1],{nuit:0})},
    cartes:[{k:'suite',n:'À la suite',d:'Des grilles sans jamais rater',ico:IC.suite},{k:'chrono',n:'2 minutes',d:'Un maximum de grilles',ico:M.CHR},{k:'bot',n:'Contre le robot',d:'La plus grande flaque gagne',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son tour',ico:Q.ICO.duo}],
    minis:[{k:'etoiles',n:'Les étoiles',d:'Atteins-les toutes, sans tout remplir'},{k:'deux',n:'Deux flaques',d:'Elles prennent la même couleur ensemble'},{k:'gel',n:'Les cases gelées',d:'Il faut les toucher deux fois'},{k:'nuit',n:'Dans le noir',d:'Tu ne vois que près de ta flaque'}],
    modes:{suite:{t:'À la suite',cle:'solo',regle:'Enchaîne les grilles, une seule ratée et c\'est fini',v:4,r:function(){return {vies:1}}},chrono:chrono({},'chrono',null,'2 minutes','Remplis un maximum de grilles en 2 minutes'),
      bot:{regle:REG.terr,r:function(){return null},seul:function(r,n,b){return seul(terrR(),n,b)},bot:function(di){return {p:.9,f:[.1,.45,.72,1][di]}}},duo:{regle:REG.terr,r:function(){return null},seul:function(r,n,b){return seul(terrR(),n,b)}},
      etoiles:chrono({et:3},'etoiles','#5e8f2c','Les étoiles','Atteins les étoiles, un maximum de grilles en 2 minutes'),deux:chrono({deux:1},'deux','#a5301c','Deux flaques','Deux flaques à la fois, un maximum de grilles en 2 minutes'),gel:chrono({gl:1},'gel','#3f7fae','Les cases gelées','Une case gelée se touche deux fois. 2 minutes, un maximum de grilles'),nuit:chrono({nuit:1},'nuit','#3a3472','Dans le noir','Tu ne vois que près de ta flaque. 2 minutes, un maximum de grilles')},
    bilanS:function(s){return [[s.nt||0,'coups joués'],[s.cases||0,'cases avalées']]},coins:function(s,p){return s.sc?Math.floor(s.sc[0]/12):s.pts*2},
    stats:function(p){var s=p.to[0],L=p.L;return L.boss?[[s.sc[0]+' – '+s.sc[1],'cases'],[s.nt,'coups joués']]:[[s.dern||s.n,'coups'],[L.p3,'pour 3 étoiles']]},rate:function(p){return p.L.boss?'Le robot a pris plus de cases':'Regarde quelle couleur ouvre le plus de chemin'},
    touches:function(p){return 'Clic ou doigt sur une couleur, ou directement sur une case · clavier : <kbd>1</kbd> à <kbd>'+p.to[0].K+'</kbd>, ou les flèches et <kbd>Espace</kbd>'},
    souris:function(s,t,x,y,R,p){if(s.r.terr&&!aMoi(s,p))return;var L=place(s,R,0),c=-1,co=Math.floor((x-L.x)/L.cs),l=Math.floor((y-L.y)/L.cs);if(co>=0&&l>=0&&co<s.co&&l<s.li){var i=l*s.co+co;c=s.g[i];if(s.r.nuit&&pres(s)[i]>2)c=-1}(L.p||[]).forEach(function(b){if(M.dans(b,x,y,4))c=b.c});if(c>7)c=-1;if(t==='move'){s.vise=c;return}if(t!=='down'||c<0)return;s.kb=0;agit(s,c,p)},
    touche:function(s,a,p){if(s.r.terr&&!aMoi(s,p))return;var m=/^n(\d)$/.exec(a),d={l:-1,u:-1,r:1,d:1}[a];if(m){if(+m[1]<=s.K)agit(s,+m[1]-1,p);return}s.kb=1;if(d){s.kc=(s.kc+d+s.K)%s.K;s.vise=s.kc}else agit(s,s.kc,p)},
    regle:'<p>Ta flaque part d\'un coin. Choisis une couleur : toute la flaque prend cette couleur, et les cases voisines de la même couleur sont avalées. Remplis la grille avant de ne plus avoir de coups.</p><p>Ne prends pas toujours la couleur la plus présente : va d\'abord vers le coin opposé pour ouvrir le chemin.</p><p>Contre le robot ou un pote, chacun a sa flaque et joue à son tour. On ne peut pas prendre la couleur de l\'autre.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Inondation. Territoire de 2 à 4, courses de 2 à 8.</p>',
    salon:{titre:'Inondation entre potes',modes:{terr:['Territoire','Chacun sa flaque, chacun son tour, de 2 à 4 joueurs',sg(['aaa.c','aa.cc','a.ccc','..ccc'])],course:['Course','2 minutes, le plus de grilles remplies gagne',sg(['aab.c','abbcc','bccab','caabb'])],etoiles:['Les étoiles','2 minutes, atteins les étoiles le plus vite',sg(['a.b.a','.aba.','b.a.b','.bab.'])],nuit:['Dans le noir','2 minutes, tu ne vois que près de ta flaque',sg(['cc...','ccc..','cc...','.....'])]},reg:{m:'terr',N:3,d:0}},
    salonR:function(R){return {regle:R.m==='etoiles'?REG.et:R.m==='nuit'?REG.nuit:REG.x,r:Object.assign({tmax:120},R.m==='etoiles'?{et:3}:R.m==='nuit'?{nuit:1}:null)}},
    entree:function(C,p){return p.loc.map(function(){return p.envoi||{}})},
    /* en salon : le territoire se joue sur la même grille, tenue par le chef ; les courses, chacun chez soi */
    smPlus:function(sm){var F=sm.fait,PR=sm.propre,cur='';
      Object.defineProperty(sm,'chef',{get:function(){return cur==='terr'}});Object.defineProperty(sm,'max',{get:function(){return (net.isHost&&A?A.reg.m:cur)==='terr'?4:8}});
      sm.fait=function(m,moi){cur=m.R.m;if(cur!=='terr')return F(m,moi);var n=m.ids.length,r=Object.assign({},TT[m.R.d],{g:m.g,prem:m.g%n,sec:20}),p=PP.mjinondation.mk({regle:REG.terr,noms:m.noms},[seul(r,m.ids.map(function(i){return m.noms[i]}),[])]);p.to[0].part=[];p.to[0].hist='';return p};
      sm.propre=function(i){return cur==='terr'?{c:i.c|0,n:i.n==null?-1:i.n|0}:PR(i)};
      sm.photo=function(p){var s=p.to[0];return {h:s.hist,t:s.tour,s:Math.round((s.tt||0)*10)/10,q:s.part.map(function(x){return x?1:0})}};
      sm.lit=function(p,e){var s=p.to[0],k;s.part=e.q||[];for(k=s.nt;k<e.h.length/2;k++){s.tour=+e.h[k*2];joueT(s,+e.h[k*2+1])}s.tour=e.t;s.tt=e.s};
      sm.lisse=function(p,dt){var s=p.to[0],i;s.ne+=dt;s.tt=(s.tt||0)+dt;for(i=0;i<s.an.length;i++)if(s.an[i]<1)s.an[i]=Math.min(1,s.an[i]+dt*3.4)};
      sm.part=function(p,k){var s=p.to[0];s.part[k]=1;for(var i=0;i<s.sc.length&&s.part[s.tour];i++)s.tour=(s.tour+1)%s.sc.length};
      sm.classe=function(p){var s=p.to[0],l=p.ids.map(function(i,k){return {id:i,v:s.part[k]?-1:s.sc[k]}}).sort(function(a,b){return b.v-a.v}),q=l.length>2?3:1;return l.map(function(x){var k=l.filter(function(y){return y.v>x.v}).length;return {id:x.id,pt:Math.max(0,q-k)}})}}});
  function terrR(){return Object.assign({prem:0},TT[A?A.diff():0])}
  function agit(s,c,p){if(p.salon&&s.r.terr){if(peut(s,c))p.envoi={c:c,n:s.nt};else s.bruit('casse');return}joue(s,c)}
  PP.mjinondation.solution=solution;PP.mjinondation.joue=joue;PP.mjinondation.neuf=neuf;PP.mjinondation.choixT=choixT;PP.mjinondation.agit=agit;PP.mjinondation.aMoi=aMoi;PP.mjinondation.place=place;
})();

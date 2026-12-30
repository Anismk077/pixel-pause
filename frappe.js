/* Pixel Pause — Course de frappe (refaite le 30/12/2026), avec la même interface que Réflexes (classes rx-* de reflex.css).
   Textes : frappe-textes.js. Dessins : frappe-dessin.js. Trois moteurs :
   - route : on tape un texte, la voiture avance (course contre 3 voitures, contre la montre, chrono 60 s, sans faute, fantôme à 2, salon) ;
   - mots : une épreuve courte par manche (touches éclair, mot éclair, mot rouge, de mémoire, à l'envers, code, mèche) ;
   - pluie : des mots tombent en parachute, on les tape avant le sol.
   Façons de jouer : parcours de 120 niveaux (12 circuits de 10, table NIV, le 10e est un duel), partie rapide en 4 difficultés, 8 épreuves, salon.
   En salon le chef choisit et envoie les textes, chacun mesure son temps chez lui (une connexion lente ne fait pas perdre). */
(function(){
  'use strict';var setTimeout=PP.apres; /* s'arrête pendant la pause d'un salon */
  var T=PP_FRAPPE_T,D=PP_FRAPPE_D,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,bo=U.bo,eo=U.eo,$=PP.$,esc=PP.esc,net=PP.net,ID='typing',W=960,H=540,nd=T.nd;
  var DIF=[{id:'facile',n:'Facile',d:.08,c:'#1f9d5a',t:'Des mots courts, sans majuscules',bots:[13,19,26]},{id:'solo',n:'Normal',d:.4,c:'#2b6fb8',t:'De vraies phrases, avec majuscules et ponctuation',bots:[28,42,58]},{id:'dur',n:'Difficile',d:.7,c:'#b8690c',t:'Chiffres, signes et adversaires rapides',bots:[45,62,78]},{id:'extreme',n:'Extrême',d:1,c:'#c42a12',t:'Une faute te renvoie au début du mot',bots:[66,84,102]}];
  var CJ=['#e2361b','#2f7fe0','#1f9d5a','#c98a00','#8a4bd8','#d6458c','#0d8f98','#5b6270'],BN=['Turbo','Flash','Nitro'],DN=['ville','plage','foret','desert','neige','nuit','champi','bonbon','fete','volcan','chateau','lune'];
  var EP={
    lettres:{n:'Touches éclair',c:'#2b6fb8',r:'Appuie sur la touche qui s\'allume',u:['série','séries']},
    eclair:{n:'Mot éclair',c:'#c42a12',r:'Tape le mot avant la fin du temps',u:['mot','mots']},
    couleur:{n:'Le mot rouge',c:'#3a352e',r:'Tape seulement le mot écrit en rouge',u:['mot','mots']},
    memoire:{n:'De mémoire',c:'#8a4bd8',r:'Retiens le mot : il disparaît, puis tu le tapes',u:['mot','mots']},
    envers:{n:'À l\'envers',c:'#0d8f98',r:'Tape le mot en partant de la fin',u:['mot','mots']},
    code:{n:'Le code',c:'#1f7a4a',r:'Recopie le code du coffre',u:['code','codes']},
    meche:{n:'La mèche',c:'#b8560c',r:'Chaque mot tapé rallonge la mèche de la bombe',u:['mot','mots']},
    faute:{n:'Sans faute',c:'#d6458c',r:'Roule le plus loin possible : une seule faute et c\'est fini',u:['lettre','lettres']}};
  var ORD=['lettres','eclair','couleur','memoire','envers','code','meche','faute'],SAL=['course','eclair','couleur','memoire','envers','code'];
  /* les 10 niveaux de chaque circuit : jamais deux fois la même suite */
  var NIV=['course lettres temps eclair pluie faute couleur chrono rival duel','course couleur chrono lettres poursuite pluie eclair faute temps duel','memoire course temps meche pluie rival eclair brume faute duel','course envers poursuite couleur chrono memoire pluie dur lettres duel',
    'code temps brume eclair faute mix pluie envers course duel','course code rival meche chrono memoire poursuite pluie mix duel','brume couleur course lettres faute envers temps dur averse duel','poursuite mix chrono eclair pluie code rival memoire faute duel',
    'course meche brume lettres dur averse envers temps mix duel','meche poursuite code course chrono couleur averse faute rival duel','dur memoire temps mix brume pluie code poursuite chrono duel','course averse envers faute meche rival mix dur poursuite duel'].map(function(l){return l.split(' ')}),PM=10,NB=NIV.length*PM,SEC=40;
  var ROB=['Bidule','Zinzin','Ressort','Turbine','Boulon','Cobalt','Fusible','Pixel-X','Méga-Bit','Titan','Ultra-Bit','Le Patron'];
  var S=null,CC=null,diff=Math.max(0,Math.min(3,+PP.store('ty-dif')||0)),panneau='menu',HO=null,REG={N:5,d:1,off:{}},demo=null,derniere=null,inp=null;
  function sfx(n){PP.sfx.play(n)}
  function fr(v){return (+v).toLocaleString('fr-FR')}
  function tactile(){return document.body.classList.contains('pp-touch')||matchMedia('(pointer:coarse)').matches}
  function de(q,a){return a[Math.floor(q()*a.length)]}
  function nomE(k){return k==='course'?'La course':EP[k].n}
  function coulE(k){return k==='course'?'#e2361b':EP[k].c}

  /* petit bruit de touche mécanique : jamais deux fois exactement le même */
  var ac=null,bu=null;
  function clic(faux){if(PP.sfx.muted||PP.settings.vol<=0)return;try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();var n=Math.floor(ac.sampleRate*.035);bu=ac.createBuffer(1,n,ac.sampleRate);var d=bu.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}
      if(ac.state==='suspended')ac.resume();var t=ac.currentTime,v=PP.settings.vol/80,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=bu;s.playbackRate.value=.85+Math.random()*.35;f.type='bandpass';f.frequency.value=faux?420:1700+Math.random()*700;f.Q.value=.8;g.gain.value=(faux?.6:.34)*v;s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t);
      var o=ac.createOscillator(),h=ac.createGain();o.type=faux?'sawtooth':'sine';o.frequency.setValueAtTime(faux?150:210,t);o.frequency.exponentialRampToValueAtTime(faux?70:90,t+.05);h.gain.setValueAtTime((faux?.12:.16)*v,t);h.gain.exponentialRampToValueAtTime(.001,t+(faux?.13:.06));o.connect(h);h.connect(ac.destination);o.start(t);o.stop(t+.15)}catch(e){}}

  /* ---------- textes ---------- */
  function phrases(q,n,k){var l=U.mel(q,T.P[n]);return l.slice(0,k).join(' ')}
  function lot(d){return d<.3?T.M[0]:d<.6?T.M[0].concat(T.M[1]):d<.9?T.M[1]:T.M[1].concat(T.M[2])}
  function suite(q,d,n){var l=lot(d),a=[],w;for(var i=0;i<n;i++){do w=de(q,l);while(w===a[i-1]);if(d>=.65){if(q()<.2)w=w[0].toUpperCase()+w.slice(1);if(q()<.12)w+=de(q,[',','.','!','?']);if(d>=.95&&q()<.1)w=String(10+Math.floor(q()*990))}a.push(w)}return a.join(' ')}
  var SEQ=T.en?['qwertyuiop','asdfghjkl','zxcvbnm']:['azertyuiop','qsdfghjklm','wxcvbn'];
  /* une manche d'épreuve : w = ce qu'on montre, txt = ce qu'il faut taper, lim = le temps */
  function mot(k,q,d,av){var o={k:k,d:d},w,i,cps=1.5+4.6*d,x=1;
    if(k==='lettres'){var l=(d<.3?'qsdfghjk'+SEQ[1]:SEQ.join('')).split('');w='';for(i=0;i<5;i++){var c;do c=de(q,l);while(c===w[i-1]);w+=c}o.w=o.txt=w;x=.95}
    else if(k==='code'){w='';var n=d<.3?4:d<.7?5:7;for(i=0;i<n;i++)w+=d>=.7&&i===2?'-':d>=.5&&(i===0||i===3)?de(q,'ABCDEFGHJKLMNPRSTUVXYZ'.split('')):String(Math.floor(q()*10));o.w=o.txt=w;x=1.45}
    else{var p=lot(k==='memoire'||k==='envers'?d*.8:d);do w=de(q,p);while(w===av||w.length<3||k==='envers'&&w.length>9);o.w=o.txt=w;
      if(k==='envers'){o.txt=w.split('').reverse().join('');x=1.6}
      if(k==='memoire'){o.vu=Math.max(.75,.65+w.length*(.16-.07*d));x=1.25}
      if(k==='couleur'){var pr={},m=[],h;pr[nd(w)[0]]=1;while(m.length<(d<.5?2:3)){h=de(q,p);if(h.length>2&&h!==w&&!pr[nd(h)[0]]){pr[nd(h)[0]]=1;m.push(h)}}var cc=U.mel(q,['#2f7fe0','#1f9d5a','#8a4bd8','#c98a00']);o.l=U.mel(q,[{w:w,r:1}].concat(m.map(function(a,j){return {w:a,c:cc[j]}})));x=1.1}}
    o.lim=Math.round((1.15+o.txt.length/cps*x+(k==='couleur'?.6:0))*100)/100;return o}

  /* ---------- niveaux du parcours ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,k=NIV[w][i],b=10+w*2.9+i*.15,L={w:w,i:i,k:k,t:k,d:.04+w*.083+i*.005,dec:DN[w],c:D.DEC[DN[w]].c,p:w<3?0:w<8?1:2,np:2,bn:null},VI=['Garde au moins une vie','Garde 2 vies','Garde tes 3 vies'],PR=['Gagne avec 90 % de précision','Gagne avec 96 % de précision'];
    if(k==='course'||k==='brume'||k==='dur'){var v=k==='course'?b:b*.88;L.t='course';L.bots=[v*.78,v*.95,v*1.12];L.e=['Finis sur le podium','Arrive premier','1er avec 96 % de précision'];
      L.n=k==='course'?'La course':k==='brume'?'Le brouillard':'Retour au mot';L.r=k==='course'?'Tape le texte, ta voiture avance à chaque lettre':k==='brume'?'Tu ne vois que les prochaines lettres du texte':'Une faute te renvoie au début du mot';L.but='Contre 3 voitures';L.plus=k==='course'?'':L.r;if(k==='brume')L.brume=11-(w>>2);if(k==='dur')L.dur=1}
    else if(k==='temps'){L.n='Contre la montre';L.v=b;L.r='Arrive au bout du texte avant la fin du temps';L.but='Arrive avant la fin du temps';L.e=['Arrive à temps','Garde un peu de temps','Garde un tiers du temps']}
    else if(k==='chrono'){L.n='Chrono';L.v=Math.round(b*1.15);L.r=SEC+' secondes pour taper le plus de mots possible';L.but=SEC+' secondes, un maximum de mots';L.e=[.7,.85,1].map(function(q){return Math.round(L.v*q)+' mots/min'})}
    else if(k==='faute'){L.n='Sans faute';L.obj=30+w*5;L.r='Une seule faute et c\'est fini';L.but='Va le plus loin possible sans te tromper';L.e=[.5,.75,1].map(function(q){return Math.round(L.obj*q)+' lettres sans faute'})}
    else if(k==='poursuite'){L.n='La poursuite';L.bots=[b*.92];L.r='Une voiture te court après, ne te fais pas rattraper';L.but='Arrive au bout sans te faire rattraper';L.e=['Échappe-toi','Garde 12 lettres d\'avance','Garde 25 lettres d\'avance']}
    else if(k==='rival'){L.n='Petit duel';L.t='duel';L.rob='Puce';L.bots=[b*1.05];L.np=1;L.r='Tape le texte avant le robot';L.but='Une phrase, arrive avant le robot';L.e=['Arrive avant le robot'].concat(PR)}
    else if(k==='duel'){L.boss=1;L.rob=ROB[w];L.n='Duel : '+ROB[w];L.bots=[b*1.2];L.r='Tape le texte avant le robot';L.but='Arrive avant le robot';L.e=['Arrive avant le robot'].concat(PR)}
    else if(k==='pluie'||k==='averse'){var a=k==='averse';L.t='pluie';L.n=a?'L\'averse':'Pluie de mots';L.N=a?16+w:11+w;L.vit=(20+w*3.3)*(a?1.12:1);L.sp=(2.9-w*.125)*(a?.62:1);if(a)L.d*=.35;L.r=a?'Plein de petits mots, tape-les avant le sol':'Tape les mots avant qu\'ils touchent le sol';L.but=L.N+' mots, 3 vies';L.plus=a?'Des mots courts, mais il en tombe beaucoup':'';L.e=VI}
    else if(k==='meche'){L.t='mots';L.n=EP[k].n;L.N=8+(w>>1);L.but='Tape '+L.N+' mots avant que ça explose';L.e=['Tape tous les mots','Garde un tiers de la mèche','Garde les deux tiers de la mèche']}
    else if(k==='mix'){L.t='mots';L.n='Le mélange';L.k=null;L.ks=['eclair','couleur','envers','memoire','code'].slice(0,3+(w>5)*2);L.N=9;L.but='9 manches, 3 vies';L.plus='L\'épreuve change à chaque manche';L.e=VI}
    else{L.t='mots';L.n=EP[k].n;L.N=8;L.but='8 manches, 3 vies';L.e=VI}
    return L}
  /* une étoile par caractère : la liste s'allonge avec le parcours, les anciennes étoiles restent à leur place */
  function etoiles(){var s=PP.text('ty-p');return /^[1-3]*$/.test(s)?s.slice(0,NB):''}
  function total(){var t=0;etoiles().split('').forEach(function(x){t+=+x});return t}

  /* ---------- une partie ---------- */
  function partie(o){var s={live:o.live!==false,ph:'carte',ct:3,dep:1,t:0,at:0,tn:0,last:performance.now(),i:0,err:0,just:0,combo:0,maxc:0,bad:0,tk:[],rat:{},parts:[],mo:[],log:[],vies:3,n:0,q:PP_REFLEX.rng((Math.random()*1e9)|0),km:0,dec:'ville',iris:[480,300]};for(var k in o)s[k]=o[k];
    if(s.mot==='route'){s.casse=s.txt!==s.txt.toLowerCase();s.cars=s.cars||[{me:1,n:'Toi',c:CO.R}];s.cars.forEach(function(c,j){c.i=c.i||0;c.d=c.i;c.v=0;c.num=c.num||j+1;c.ph=j*1.7})}
    if(s.mot==='mots'&&!s.salon)nouvelle(s);
    if(s.mot==='pluie'){s.drops=[];s.tirs=[];s.pts=0;s.det=0;s.niv=1;s.nx=.2;s.cx=480;s.cv=0;s.casse=false}
    return s}
  function ph(s,p){s.ph=p;s.t=0}
  function nouvelle(s,o){s.n++;if(s.ks){if(!s.sac||!s.sac.length)s.sac=U.mel(s.q,s.ks);s.k=s.sac[0]===s.kp&&s.sac.length>1?s.sac.splice(1,1)[0]:s.sac.shift();s.kp=s.k}var d=s.fixe?s.d:Math.min(1.35,s.d+(s.n-1)*.03);s.o=o||mot(s.k,s.q,s.live?d:s.d,s.o&&s.o.w);s.i=0;s.tk=[];s.fautes=0;s.casse=s.o.txt!==s.o.txt.toLowerCase();if(s.k==='meche'&&s.banque==null)s.banque=s.bmax=9}
  function bruit(s,n){if(s.live)sfx(n)}
  function secoue(s,k){if(s.live&&CC)CC.shake(k)}
  function eclats(s,x,y,c,n){if(window.PP_LEGER)n=n>>1;for(var i=0;i<n;i++){var a=Math.random()*6.283,v=140+Math.random()*420;s.parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:1,c:c,s:3+Math.random()*5,k:Math.random()*6})}}
  function dit(s,m,x,y,c,z){s.mo.push({s:m,x:x,y:y,t:1.1,c:c,z:z||28})}
  function moi(s){return s.cars[0]}
  function temps(s){return s.t+(s.ph==='jeu'&&s.live?Math.min(.25,Math.max(0,(performance.now()-s.last)/1000)):0)}
  function mpm(s,t){t=t||temps(s);return t>.6?Math.round(s.i/5/(t/60)):0}
  function prec(s){return s.just+s.err?Math.floor(100*s.just/(s.just+s.err)):100}
  function rang(s){var a=1,m=moi(s);s.cars.forEach(function(c){if(!c.me&&(c.fini!=null?m.fini==null||c.fini<m.fini:m.fini==null&&c.i>m.i))a++});return a}

  /* la bonne touche ? Une lettre sans son accent compte, un chiffre de la rangée du haut aussi (même sans Maj) */
  function egal(s,ch,w,code){return ch===w||nd(ch)===nd(w)||!s.casse&&nd(ch).toLowerCase()===nd(w).toLowerCase()||w==='\''&&/[’‘]/.test(ch)||/\d/.test(w)&&code==='Digit'+w}
  /* une touche tapée. e : l'évènement du clavier, s'il y en a un */
  function tape(s,ch,code,e){if(s.ph!=='jeu'||s.fini)return;
    if(s.mot==='pluie')return tapePluie(s,ch,code);
    if(s.mot==='mots'&&s.o.vu&&temps(s)<s.o.vu)return;
    var txt=s.mot==='mots'?s.o.txt:s.txt,w=txt[s.i];if(w==null)return;
    if(egal(s,ch,w,code)){s.tk[s.i]=s.at;s.i++;s.just++;s.combo++;s.maxc=Math.max(s.maxc,s.combo);if(s.live)clic();if(s.combo%50===0||s.combo===25)dit(s,s.combo+' sans faute',480,s.mot==='mots'?450:118,CO.Y,26);
      if(s.mot==='route'){moi(s).i=s.i;(s.hist=s.hist||[]).push(temps(s));if(s.salon)envoie(s);if(s.i>=txt.length){if(s.sans){s.txt+=' '+suite(s.q,s.d,60)}else arrive(s)}else if(s.obj&&s.i>=s.obj){eclats(s,480,190,CO.Y,40);stop(s,'SANS FAUTE !',s.i+' lettres sans faute',1)}else if(s.sans&&txt.length-s.i<60)s.txt+=' '+suite(s.q,s.d,60)}
      else{if(s.salon)envoie(s);if(s.i>=txt.length)reussi(s)}return}
    s.err++;s.combo=0;s.bad=.28;s.fautes=(s.fautes||0)+1;s.rat[w]=(s.rat[w]||0)+1;if(s.live)clic(1);
    if(s.but==='faute'){accident(s);return}
    if(ch!==w&&nd(ch).toLowerCase()===nd(w).toLowerCase())dit(s,ch===ch.toUpperCase()&&e&&e.getModifierState&&e.getModifierState('CapsLock')?'Verrouillage majuscule activé':w===w.toUpperCase()?'Avec la majuscule':'Sans majuscule',480,s.mot==='mots'?450:118,CO.Y,24);
    if(s.k==='meche')s.banque-=.6;
    if(s.dur&&s.mot==='route'){var a=s.i;while(a>0&&txt[a-1]!==' ')a--;if(a<s.i){s.i=a;moi(s).i=a;s.hist.length=Math.min(s.hist.length,a);if(s.salon)envoie(s)}}}
  function arrive(s){var m=moi(s);s.temps=temps(s);m.fini=s.temps;s.mpm=mpm(s,s.temps);s.fini=1;
    if(s.salon){envoie(s,1);bruit(s,'pickup');return}
    s.place=rang(s);if(s.but==='poursuite'){s.ecart=Math.max(0,Math.floor(s.txt.length-s.cars[1].i));s.place=1}var ok=s.but==='temps'||s.but==='duo'||s.place===1;eclats(s,480,190,ok?CO.Y:CO.P,40);bruit(s,ok?'pickup':'hit');s.res={a:s.but==='poursuite'?'ÉCHAPPÉ !':s.but==='temps'?'ARRIVÉ !':s.but==='duo'?'ARRIVÉ !':s.place===1?'PREMIER !':s.place+(T.en?['','st','nd','rd'][s.place]||'th':'e'),b:s.mpm+' mots/min',ok:ok};ph(s,'fin');s.dur1=1.7}
  function accident(s){s.fini=1;s.temps=temps(s);s.mpm=mpm(s,s.temps);s.res={a:'FAUTE !',b:s.i+' lettres sans faute',ok:0};s.tete=1;bruit(s,'crash');secoue(s,12);eclats(s,330,280,'#5b6270',30);ph(s,'fin');s.dur1=1.9}
  function stop(s,a,b,ok){s.fini=1;s.temps=s.t;s.mpm=mpm(s,Math.max(1,s.t));s.res={a:a,b:b,ok:ok};bruit(s,ok?'pickup':'lose');ph(s,'fin');s.dur1=1.7}
  function reussi(s){var t=temps(s)-(s.o.vu||0);s.fini=0;if(s.salon){s.fini=1;s.temps=t;envoie(s,1);bruit(s,'pickup');eclats(s,480,280,'#fff',26);return}
    s.log.push({ok:1,v:Math.round(s.o.txt.length/5/(Math.max(.2,t)/60))});bruit(s,'pickup');eclats(s,480,280,'#fff',window.PP_LEGER?8:22);if(s.k==='meche')s.banque=Math.min(s.bmax,s.banque+Math.max(.8,(1.2+s.o.txt.length*.42)*(1-s.n*.018)*(1.25-s.d*.5)));s.res={ok:1};ph(s,'entre');s.dur1=.4}
  function rate(s){s.log.push({ok:0,v:0});s.vies--;bruit(s,'hurt');secoue(s,8);s.res={ok:0};ph(s,'entre');s.dur1=1.35}

  /* ---------- temps qui passe ---------- */
  function ressort(c,but,dt,k){k=k||6;var n=Math.max(1,Math.ceil(dt/.02)),h=dt/n;for(var i=0;i<n;i++){c.v+=(k*k*(but-c.d)-2*k*c.v)*h;c.d+=c.v*h}}
  function pas(s,dt){s.t+=dt;s.at+=dt;s.tn=s.at;var i,p;for(i=s.parts.length-1;i>=0;i--){p=s.parts[i];p.t-=dt*1.5;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=700*dt;if(p.t<=0)s.parts.splice(i,1)}
    for(i=s.mo.length-1;i>=0;i--){p=s.mo[i];p.t-=dt;p.y-=34*dt;if(p.t<=0)s.mo.splice(i,1)}
    s.bad=Math.max(0,s.bad-dt);
    if(s.ph==='carte'){if(s.dep){var r=3-Math.floor(s.t);if(r!==s.cd&&r>0){s.cd=r;bruit(s,'count')}}if(s.t>=s.ct){ph(s,'jeu');if(s.dep||s.salon)bruit(s,'go')}}
    if(s.mot==='route')pasRoute(s,dt);else if(s.mot==='pluie')pasPluie(s,dt);else if(s.ph==='jeu')pasMots(s,dt);
    if(s.ph==='entre'&&s.t>=s.dur1){if(s.vies<=0||s.N&&s.n>=s.N){ph(s,'fini');if(s.fin)s.fin(s)}else{var av=s.ks?Object.assign({},s,{vieux:null}):0;nouvelle(s);if(s.ks){s.titre=EP[s.k].n;s.regle=EP[s.k].r;s.c=EP[s.k].c;s.dep=0;s.vieux=av;s.ct=s.vus&&s.vus[s.k]?1:1.9;(s.vus=s.vus||{})[s.k]=1;ph(s,'carte')}else ph(s,'jeu')}}
    if(s.ph==='fin'&&s.t>=s.dur1){ph(s,'fini');if(s.fin)s.fin(s)}}
  function pasRoute(s,dt){var m=moi(s),j=s.ph==='jeu',N=s.txt.length;s.cars.forEach(function(c){
      if(c.wpm&&j){c.i+=c.wpm*5/60*(1+.3*Math.sin(s.t*1.1+c.ph)+.18*Math.sin(s.t*2.7+c.ph*3))*dt;if(c.i>=N&&c.fini==null){c.fini=s.t;bruit(s,'hit')}}
      if(c.fan&&j){while(c.k<c.fan.length&&c.fan[c.k]<=s.t)c.k++;c.i=c.k;if(c.k>=c.fan.length&&c.fini==null)c.fini=s.t}
      var but=c.i;if(c.fini!=null)but=N+(c.me?5:4);if(c.me&&s.tete){c.v*=Math.exp(-dt*3);c.d+=c.v*dt}else ressort(c,but,dt,c.wpm&&c.fini==null?9:5.5);c.roue=(c.roue||0)+c.v*dt*4.6});
    if(!j||s.salon)return;
    if(s.but==='poursuite'&&!s.fini&&s.cars[1].i>=m.i+.5){s.cars[1].wpm=0;s.fini=1;s.temps=s.t;s.mpm=mpm(s,Math.max(1,s.t));s.res={a:'RATTRAPÉ !',b:'Il roulait plus vite que toi',ok:0};bruit(s,'crash');secoue(s,10);ph(s,'fin');s.dur1=1.9;return}
    if(s.but==='chrono'&&s.t>=(s.sec||60)){s.i&&eclats(s,480,190,CO.Y,40);stop(s,'TERMINÉ !',s.mpm+'',1);s.mpm=Math.round(s.i/5*60/(s.sec||60));s.res.b=s.mpm+' mots/min'}
    if(s.but==='temps'&&s.t>=s.lim)stop(s,'TROP TARD !','Plus de temps',0);
    if((s.but==='course'||s.but==='duel')&&!s.fini){var tous=s.cars.every(function(c){return c.me||c.fini!=null});if(tous){s.att=s.att==null?15:s.att-dt;if(s.att<=0){s.place=s.cars.length;stop(s,'DERNIER','Les autres sont déjà arrivés',0)}}}}
  function pasMots(s,dt){if(s.live&&s.salon){return}var o=s.o,t=s.t-(o.vu||0);
    if(s.k==='meche'){s.banque-=dt;if(s.banque<=0){s.vies=0;s.banque=0;s.log.push({ok:0,v:0});bruit(s,'crash');secoue(s,16);eclats(s,150,170,'#f07a1a',50);s.res={ok:0};ph(s,'entre');s.dur1=1.5}return}
    if(t>o.lim)rate(s)}

  /* ---------- pluie de mots ---------- */
  var PL=[{v:24,sp:2.8},{v:34,sp:2.2},{v:44,sp:1.8},{v:56,sp:1.45}];
  function pz(){return tactile()?30:25}
  function tombe(s){var l=lot(s.d),w,k,z=pz(),x=0,wd;for(k=0;k<14;k++){w=de(s.q,l);if(!s.drops.some(function(d){return nd(d.w[0])===nd(w[0])}))break}wd=w.length*z*.6+30;
    for(k=0;k<9;k++){x=24+s.q()*(W-48-wd);if(s.drops.every(function(d){return d.y>150||x+wd<d.x-14||x>d.x+d.wd+14}))break}
    s.drops.push({w:w,x:x,y:30,wd:wd,i:0,vy:s.v*(.88+s.q()*.24),a:s.q()*6,c:de(s.q,CJ.slice(0,7)),t:0})}
  function tapePluie(s,ch,code){var T0=s.tgt;if(!T0){T0=s.drops.filter(function(d){return !d.mort&&egal(s,ch,d.w[0],code)}).sort(function(a,b){return b.y-a.y})[0];if(T0){s.tgt=T0;T0.i=0}}
    if(!T0||!egal(s,ch,T0.w[T0.i],code)){s.err++;s.combo=0;s.bad=.28;if(T0){T0.bad=.28;s.rat[T0.w[T0.i]]=(s.rat[T0.w[T0.i]]||0)+1}if(s.live)clic(1);return}
    T0.i++;s.just++;s.i++;s.combo++;s.maxc=Math.max(s.maxc,s.combo);if(s.live)clic();s.tirs.push({x:s.cx+30,y:438,d:T0,t:0});
    if(T0.i>=T0.w.length){T0.mort=.0001;s.tgt=null;s.det++;var m=1+Math.min(4,Math.floor(s.combo/20)),p=T0.w.length*10*m;s.pts+=p;dit(s,'+'+p,T0.x+T0.wd/2,T0.y,CO.Y,26);bruit(s,'pickup');
      if(s.N&&s.det>=s.N){stop(s,'CIEL DÉGAGÉ !',s.det+' mots',1);eclats(s,480,200,CO.Y,40)}
      else if(!s.N&&s.det%8===0){s.niv++;s.v*=1.09;s.sp*=.92;dit(s,'Niveau '+s.niv,480,230,'#fff',44);bruit(s,'boost')}}}
  function pasPluie(s,dt){var but=s.tgt?s.tgt.x+s.tgt.wd/2-30:null,a=0;if(but!=null)a=(Math.max(50,Math.min(910,but))-s.cx)*90-s.cv*19;else a=-s.cv*8;s.cv+=a*Math.min(dt,.03);s.cx+=s.cv*Math.min(dt,.03);s.roue=(s.roue||0)+s.cv*dt*.1;
    s.tirs=s.tirs.filter(function(r){r.t+=dt*7;return r.t<1});
    if(s.ph==='jeu'){s.nx-=dt;if(s.nx<=0&&(!s.N||s.det+s.drops.length<s.N+2)){tombe(s);s.nx=s.sp*(.8+s.q()*.4)}else if(!s.drops.length)s.nx=Math.min(s.nx,.35)}
    s.drops.forEach(function(d){d.t+=dt;d.bad=Math.max(0,(d.bad||0)-dt);if(d.mort){d.mort+=dt;return}if(s.ph!=='jeu')return;d.y+=d.vy*dt;if(d.y>428){d.mort=.5;if(s.tgt===d)s.tgt=null;s.vies--;s.combo=0;bruit(s,'hurt');secoue(s,9);eclats(s,d.x+d.wd/2,440,CO.R,24);if(s.vies<=0){stop(s,'PLUS DE VIES !',s.det+' mots',0)}}});
    s.drops=s.drops.filter(function(d){return !(d.mort>.4)})}

  /* ---------- dessin ---------- */
  function coeur(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();g.moveTo(0,s*.95);g.bezierCurveTo(-s*1.7,-s*.1,-s*.8,-s*1.3,0,-s*.45);g.bezierCurveTo(s*.8,-s*1.3,s*1.7,-s*.1,0,s*.95);g.fill();g.restore()}
  function haut(s,g){g.fillStyle=CO.K;g.fillRect(0,0,W,56);var i,x;
    if(s.salon)lab(g,'Manche '+s.sn+' / '+s.sN,W-14,29,17,CO.P,'right');
    if(s.mot==='route'){var t=s.ph==='jeu'?s.t:s.temps||0,v=s.ph==='carte'?0:s.mpm!=null&&s.fini?s.mpm:mpm(s,Math.max(.01,t));s.vv=s.vv==null?0:s.vv+(v-s.vv)*.14;big(g,Math.round(s.vv),74,28,36,CO.P,null,'right');lab(g,'mots/min',82,30,15,'#bdb4a5','left');
      if(s.sans){big(g,s.but==='chrono'?Math.ceil(Math.max(0,(s.sec||60)-(s.ph==='jeu'?s.t:s.ph==='carte'?0:s.sec||60))):s.i,480,28,38,s.but==='chrono'&&s.ph==='jeu'&&s.t>(s.sec||60)-10?CO.Y:CO.P);lab(g,s.but==='chrono'?'secondes':s.obj?'lettres sur '+s.obj:'lettres',s.but==='chrono'?512:480+22+String(s.i).length*9,30,15,'#bdb4a5','left')}
      else{var a=s.salon?210:240,b=s.salon?770:720,N=s.txt.length;box(g,a,25,b-a,6,3,'#3a342c');for(i=0;i<6;i++){g.fillStyle=i%2?'#141210':'#fff';g.fillRect(b+4+(i%2)*5,17+Math.floor(i/2)*7,5,7);g.fillStyle=i%2?'#fff':'#141210';g.fillRect(b+9-(i%2)*5,17+Math.floor(i/2)*7,5,7)}
        s.cars.slice().reverse().forEach(function(c){var p=a+(b-a)*cl(c.d/N);if(c.me)box(g,a,25,Math.max(6,p-a),6,3,c.c);circ(g,p,28,c.me?11:8,'#fff');circ(g,p,28,c.me?8.5:6,c.c)})}
      if(s.but==='temps'){var r=Math.max(0,s.lim-(s.ph==='carte'?0:s.ph==='jeu'?s.t:s.temps));big(g,r.toFixed(1),W-34,28,34,r<5?CO.Y:CO.P,null,'right');lab(g,'s',W-28,31,15,'#bdb4a5','left')}
      else if(s.but==='poursuite'){i=Math.max(0,Math.floor(moi(s).i-s.cars[1].i));big(g,i,W-150,28,34,i<8?CO.Y:CO.P,null,'right');lab(g,'lettres d\'avance',W-142,31,15,'#bdb4a5','left')}
      else if(!s.sans&&!s.salon&&s.cars.length>1){i=s.place||rang(s);big(g,i,W-62,28,38,i===1?CO.Y:CO.P,null,'right');lab(g,(T.en?['','st','nd','rd'][i]||'th':i===1?'er':'e')+' / '+s.cars.length,W-56,32,15,'#bdb4a5','left')}
      else if(s.sans){lab(g,prec(s)+' % de précision',W-18,30,16,CO.P,'right')}
      return}
    if(s.mot==='pluie'){big(g,s.N?Math.max(0,s.N-s.det):fr(s.pts),18,28,34,CO.P,null,'left');g.font='400 34px Anton';lab(g,s.N?'mots à taper':'points',26+String(s.N?Math.max(0,s.N-s.det):fr(s.pts)).length*17,31,15,'#bdb4a5','left');
      if(!s.N)lab(g,'Niveau '+s.niv,480,29,18,CO.P);if(s.combo>=20)lab(g,'Points x'+(1+Math.min(4,Math.floor(s.combo/20))),620,29,17,CO.Y)}
    else if(!s.salon){lab(g,EP[s.k].n,16,29,18,CO.P,'left',220);if(s.N){var e=Math.min(30,360/s.N);for(i=0;i<s.N;i++){x=480+(i-(s.N-1)/2)*e;var l=s.log[i];if(!l)circ(g,x,28,i===s.log.length?7:5,i===s.log.length?CO.P:'#4a443c');else if(l.ok)circ(g,x,28,9,'#3fe09a');else{g.strokeStyle='#ff6a4a';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x-6,22);g.lineTo(x+6,34);g.moveTo(x+6,22);g.lineTo(x-6,34);g.stroke()}}}
      else{i=s.log.filter(function(x){return x.ok}).length;big(g,i,474,28,36,CO.P,null,'right');lab(g,EP[s.k].u[i>1?1:0],482,31,16,'#bdb4a5','left')}}
    else lab(g,nomE(s.k),16,29,18,CO.P,'left',220);
    if(!s.salon&&s.k!=='meche')for(i=0;i<3;i++)coeur(g,W-26-i*32,28,10,i<s.vies?CO.R:'#3a342c')}

  function peintRoute(s,g,dt){var m=moi(s),PX=46,N=s.txt.length,x=m.d*PX,nb=s.cars.length,y1=D.Y1,vit=cl(Math.abs(m.v)/11),mx=250+vit*90;s.mx=s.mx==null?mx:s.mx+(mx-s.mx)*Math.min(1,dt*1.6);
    D.decor(g,s.dec,x,s.at);var h=Math.min(34,102/nb),e=nb<=2?1:nb<=4?.86:.66,h0=nb===1?256:nb===2?238:226,hh=nb<=2?42:h;D.pistes(g,s.dec,x,h0,hh,nb);
    var dep=s.mx+62-x,fi=s.mx+62+N*PX-x;D.damier(g,dep,221,109);D.portique(g,dep-40,'DÉPART','#1f9d5a');if(!s.sans){D.damier(g,fi,221,109);D.portique(g,fi-40,'ARRIVÉE',CO.R)}
    var l=s.cars.map(function(c,j){var r=(c.d-m.d)*PX,A=r>0?W-110-s.mx:s.mx-62;return {c:c,x:c.me?s.mx:s.mx+A*Math.tanh(r/A),y:h0+(j+1)*hh-(nb<=2?10:4)}});
    l.forEach(function(a){var c=a.c;D.voiture(g,a.x,a.y,e,c.c,{roue:c.roue,v:cl(Math.abs(c.v)/9),ac:cl((c.v-(c.pv||0))*.6),num:nb>4?'':c.num,fan:!!c.fan,flamme:c.me&&s.combo>=25&&s.ph==='jeu'?cl((s.combo-15)/60):0,tete:c.me&&s.tete?Math.min(3.05,s.t*7):0},s.at+c.ph);c.pv=(c.pv||0)+(c.v-(c.pv||0))*Math.min(1,dt*5)});
    if(nb>1)l.forEach(function(a){var av=a.x<W-190,z=nb>4?11:13;D.pilule(g,a.c.n,a.x+(av?1:-1)*56*e,a.y-(nb>4?8:16*e),a.c.c,z,av?1:-1)});
    if(s.tete){g.globalAlpha=.7;for(var i=0;i<6;i++){var z=(s.at*1.1+i/6)%1;circ(g,s.mx+z*30,270-z*70,9+z*18,'rgba(60,56,52,'+(.5*(1-z))+')')}g.globalAlpha=1}
    if(s.att!=null&&s.ph==='jeu'){box(g,340,120,280,44,8,CO.K);lab(g,'Dépêche-toi : '+Math.ceil(s.att)+' s',480,143,21,CO.Y)}
    D.texte(g,s,dt,s.at,{y:y1,z:tactile()&&s.live?46:s.txt.length>130&&!s.sans?33:36,c:s.combo>=25?CO.Y:CO.R})}

  function fondE(g,c,t){g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.05)';var dx=(t*14)%120;for(var i=-6;i<12;i++){g.beginPath();g.moveTo(i*120+dx,H);g.lineTo(i*120+dx+60,H);g.lineTo(i*120+dx+330,0);g.lineTo(i*120+dx+270,0);g.fill()}}
  function etat(s,j){/* j : numéro de la lettre à taper. renvoie [enfoncement, couleur, couleur du texte] */
    if(j<s.i){var u=s.at-(s.tk[j]||0);return [u<.16?1:.55,'#3fe09a','#0f3d26',u]}
    if(j===s.i&&s.ph==='jeu')return [s.bad>0?.4:0,s.bad>0?CO.R:CO.Y,s.bad>0?'#fff':CO.K,0];return [0,'#fff',CO.K,0]}
  function peintMots(s,g){var o=s.o,k=s.k,t=s.t,n=o.w.length,i,x,e,arr=s.ph==='jeu'?t:9,part=s.ph==='entre'&&s.res.ok?cl(t/s.dur1):0,mt=s.ph==='entre'&&!s.res.ok,br=s.bad>0?Math.sin(s.at*70)*7*cl(s.bad/.28):0,cy=k==='meche'?330:285;fondE(g,EP[k].c,s.at);
    g.save();g.translate(br,0);
    if(k==='lettres'){var kz=70,ouv=o.txt[s.i];SEQ.forEach(function(r,l){for(i=0;i<r.length;i++){var ch=r[i],a=s.ph==='jeu'&&ch===ouv,dn=-1;for(var j=Math.max(0,s.i-2);j<s.i;j++)if(o.txt[j]===ch)dn=s.at-s.tk[j];x=480+(i-(SEQ[0].length-1)/2)*(kz+8)+l*18-14;var y=206+l*(kz+12);
          if(a)ring(g,x,y,kz*.62+Math.sin(s.at*9)*5,'rgba(243,198,35,.55)',8);D.touche(g,ch.toUpperCase(),x,y,kz,dn>=0&&dn<.18?1:0,a?s.bad>0?CO.R:CO.Y:mt&&ch===ouv?'#ff8a70':dn>=0&&dn<.35?'#3fe09a':'#fff',a||dn>=0&&dn<.35?CO.K:'#6a6358',40)}});
      for(i=0;i<n;i++)circ(g,480+(i-(n-1)/2)*30,112,i<s.i?9:6,i<s.i?'#3fe09a':'rgba(255,255,255,.45)')}
    else if(k==='couleur'){var L=o.l,hh=L.length>3?84:100;L.forEach(function(q,l){var y=300+(l-(L.length-1)/2)*(hh+10),z=52,w=q.w.length*z*.6+70,a=bo((arr-l*.05)/.3),dx=Math.sin(s.at*1.4+l*2)*(20+o.d*60);if(mt&&!q.r)a*=1-cl(t/.2);if(part)a*=q.r?1+part*.2:1-part;if(a<=0)return;g.save();g.translate(480+dx,y);g.scale(a,a);if(part&&q.r)g.globalAlpha=1-part;box(g,-w/2,-hh/2+6,w,hh,12,'rgba(0,0,0,.3)');box(g,-w/2,-hh/2,w,hh,12,'#fff');
          for(var j=0;j<q.w.length;j++){var x0=(j-(q.w.length-1)/2)*z*.6,ok=q.r&&j<s.i;if(q.r&&(ok||s.i&&j===s.i)&&s.ph!=='carte'){box(g,x0-z*.28,hh/2-20,z*.56,6,3,ok?'#1f9d5a':'#d8d0c1')}D.lettre(g,q.w[j],x0,ok?-3:0,z,q.r?ok?'#1f9d5a':CO.R:q.c)}g.restore()})}
    else{var z=Math.min(n<6?118:100,(W-80)/n-9),cach=o.vu&&t>=o.vu&&s.ph==='jeu',env=k==='envers';
      if(k==='memoire'&&s.ph==='jeu')lab(g,cach?'À toi !':'Retiens bien…',480,150,28,'#fff');
      if(env){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=7;g.lineCap='round';g.lineJoin='round';var fx=480-Math.sin(s.at*3)*12;g.beginPath();g.moveTo(fx+60,150);g.lineTo(fx-60,150);g.moveTo(fx-36,128);g.lineTo(fx-60,150);g.lineTo(fx-36,172);g.stroke()}
      if(k==='code'){box(g,480-n*(z+9)/2-26,cy-z/2-34,n*(z+9)+52,z+72,18,'rgba(0,0,0,.28)')}
      for(i=0;i<n;i++){var j=env?n-1-i:i,q=etat(s,j),a=bo((arr-i*.035)/.28);if(s.ph==='jeu'&&o.vu&&!cach&&j>=s.i)q=[0,'#fff',CO.K,0];if(a<=0)continue;x=480+(i-(n-1)/2)*(z+9);var y=cy-(q[3]&&q[3]<.2?Math.sin(q[3]/.2*3.14)*-4:0)-part*part*(180+i*20);g.save();g.globalAlpha=1-part;g.translate(x,y);g.scale(a,a);if(mt&&j>=s.i)q=[0,'#ffb9a8','#8a1f0e'];var ch=o.w[i];if(cach&&j>=s.i)ch=j===s.i?'?':'';if(s.live&&s.ph==='carte')ch='';D.touche(g,ch,0,0,z,q[0],q[1],q[2]);g.restore()}
      if(k==='meche'){var f=cl(s.banque/s.bmax),X0=196,X1=196+640*f,bx=134;g.strokeStyle='#3a1c06';g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(X0,140);g.lineTo(X0+640,140);g.globalAlpha=.25;g.stroke();g.globalAlpha=1;g.strokeStyle='#e9d9b5';g.lineWidth=9;g.beginPath();g.moveTo(X0-20,140);g.lineTo(X1,140);g.stroke();
        if(s.banque>0){for(i=0;i<9;i++){var an=i*.7+s.at*13,rr=10+((i*7+s.at*60)%16);g.strokeStyle=i%2?CO.Y:'#fff';g.lineWidth=3.5;g.beginPath();g.moveTo(X1+Math.cos(an)*5,140+Math.sin(an)*5);g.lineTo(X1+Math.cos(an)*rr,140+Math.sin(an)*rr);g.stroke()}circ(g,X1,140,8,'#fff');var pu=1+(f<.35?Math.sin(s.at*18)*.06:0);circ(g,bx,146,46*pu,CO.K);circ(g,bx-15,130,10,'rgba(255,255,255,.3)');box(g,bx+30,126,24,28,5,'#4a443c');big(g,Math.ceil(s.banque),bx,148,38,f<.35?CO.Y:'#fff')}
        else{var bb=cl(t/.5);circ(g,bx+40,150,60+eo(bb)*900,'rgba(255,226,138,'+(1-bb)+')')}}}
    g.restore();
    if(s.ph==='jeu'&&k!=='meche'){var li=s.salon?s.lim:o.lim,u=cl(1-Math.max(0,t-(o.vu||0))/li);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,56,W,8);g.fillStyle=u<.3?CO.Y:'#fff';g.fillRect(0,56,W*u,8)}
    if(mt)bande(g,cl(t/.2)*(1-cl((t-s.dur1+.16)/.16)),CO.K,k==='meche'?'BOUM !':'TROP LENT !',k==='meche'?'La mèche est finie':'C\'était : '+o.w,CO.P)}

  function peintPluie(s,g){var z=pz();g.fillStyle=D.DEC[s.dec].h;g.fillRect(0,0,W,300);g.save();g.translate(0,214);D.decor(g,s.dec,300,s.at,326);g.restore();
    s.drops.forEach(function(d){if(d.mort&&d.mort>=.4)return;var x=d.x+Math.sin(d.t*1.6+d.a)*5,y=d.y+20,c=x+d.wd/2,tg=d===s.tgt,k=d.mort?cl(d.mort/.35):0,h=z*1.62,a=Math.sin(d.t*1.6+d.a)*.05;g.save();g.translate(c,y);g.rotate(a);if(k){g.globalAlpha=1-k;g.scale(1+k*.35,1+k*.35)}
      g.strokeStyle='rgba(20,18,16,.55)';g.lineWidth=1.6;var pr=Math.min(46,d.wd*.42);g.beginPath();g.moveTo(-pr,-h/2-24);g.lineTo(-d.wd*.28,-h/2);g.moveTo(pr,-h/2-24);g.lineTo(d.wd*.28,-h/2);g.stroke();g.fillStyle=d.c;g.beginPath();g.moveTo(-pr,-h/2-22);g.quadraticCurveTo(-pr,-h/2-22-pr*.95,0,-h/2-22-pr*.95);g.quadraticCurveTo(pr,-h/2-22-pr*.95,pr,-h/2-22);g.quadraticCurveTo(pr*.66,-h/2-30,pr*.33,-h/2-22);g.quadraticCurveTo(0,-h/2-30,-pr*.33,-h/2-22);g.quadraticCurveTo(-pr*.66,-h/2-30,-pr,-h/2-22);g.fill();
      var b=d.bad>0?Math.sin(s.at*70)*4:0;box(g,-d.wd/2+b,-h/2+4,d.wd,h,9,'rgba(20,18,16,.3)');box(g,-d.wd/2+b,-h/2,d.wd,h,9,tg?CO.Y:d.y>330?'#ffd3c8':'#fff');for(var i=0;i<d.w.length;i++)D.lettre(g,d.w[i],(i-(d.w.length-1)/2)*z*.6+b,i<d.i&&tg?-2:0,z,(tg||d.mort)&&i<d.i?'#1b8a4e':CO.K);g.restore()});
    s.tirs.forEach(function(r){var tx=r.d.x+r.d.wd/2,ty=r.d.y+30,a=cl(r.t),b=cl(r.t-.35);g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(r.x+(tx-r.x)*a,r.y+(ty-r.y)*a);g.lineTo(r.x+(tx-r.x)*b,r.y+(ty-r.y)*b);g.stroke()});
    g.save();g.translate(s.cx+30,452);var q=s.tgt?Math.atan2(s.tgt.x+s.tgt.wd/2-s.cx-30,440-s.tgt.y):0;g.rotate(Math.max(-1,Math.min(1,q)));box(g,-7,-42,14,40,4,CO.K);g.restore();D.voiture(g,s.cx+30,498,1.05,CO.R,{roue:s.roue,v:0,num:1},s.at);
    if(s.ph==='jeu'&&!s.tgt&&s.t<7&&s.drops.length&&s.live)D.pilule(g,'',-200,0,CO.K),box(g,250,506,460,28,7,'rgba(20,18,16,.8)'),lab(g,'Tape la première lettre d\'un mot pour le viser',480,520.5,16,'#fff')}

  function bande(g,k,c,a,b,ca){if(k<=0)return;var y=H-104*eo(k);g.fillStyle=c;g.fillRect(0,y,W,110);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,y,W,3);big(g,a,34,y+53,58,ca||CO.P,600,'left');if(b)lab(g,b,W-34,y+54,24,'rgba(255,255,255,.92)','right',330)}
  function corps(s,g,dt){if(s.mot==='route')peintRoute(s,g,dt);else if(s.mot==='pluie')peintPluie(s,g);else peintMots(s,g)}
  function peint(s,g,dt){dt=dt||0;g.globalAlpha=1;if(!s){g.fillStyle='#e9e1d1';g.fillRect(0,0,W,H);return}
    if(s.ph==='carte'&&s.t<.38){if(s.vieux){g.save();corps(s.vieux,g,0);g.restore()}else{g.fillStyle=CO.K;g.fillRect(0,0,W,H)}}
    else if(s.ph!=='carte'){g.save();corps(s,g,dt);g.restore();
      s.parts.forEach(function(p){g.globalAlpha=cl(p.t*1.4);g.save();g.translate(p.x,p.y);g.rotate(p.k+p.t*7);g.fillStyle=p.c;g.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2);g.restore()});
      s.mo.forEach(function(m){g.globalAlpha=cl(m.t*2.4);g.font='700 '+m.z+'px "Inter Tight", system-ui, sans-serif';var w=g.measureText(m.s).width+26;U.at(g,m.x,m.y,bo((1.1-m.t)/.2),function(){box(g,-w/2,-m.z*.8,w,m.z*1.6,8,CO.K);lab(g,m.s,0,0,m.z,m.c)})});g.globalAlpha=1;
      if(s.ph==='fin'&&s.res&&s.live)bande(g,cl(s.t/.22),s.res.ok?'#1f7a4a':CO.K,s.res.a,s.res.b,'#fff');
      if(s.salon)salonDessus(s,g)}
    if(s.ph==='carte')carte(s,g,cl(s.t/.38));else if(s.ph==='jeu'&&s.t<.34&&(s.mot!=='mots'||s.n<=1)&&s.live){g.save();g.translate(0,-H*eo(s.t/.34));carte(s,g,1);g.restore()}
    haut(s,g)}
  function carte(s,g,k){g.save();if(k<1){g.beginPath();g.arc(s.iris[0],s.iris[1],eo(k)*1150,0,6.29);g.clip()}fondE(g,s.c,s.t*4);var p=s.ph==='carte'?s.t:s.ct,a=bo((p-.12)/.3);
    g.globalAlpha=cl(p/.25);big(g,s.titre.toUpperCase(),480,(s.dep?150:240)+(1-a)*50,s.dep?84:112,'#fff',860);g.globalAlpha=cl((p-.18)/.25);lab(g,s.regle,480,(s.dep?226:345)+(1-a)*20,s.dep?31:34,'#fff','center',880);
    if(s.dep){var n=3-Math.floor(Math.min(2.99,p)),f=p%1,z=1+.55*(1-eo(f/.28));g.globalAlpha=1;circ(g,480,385,98,'rgba(0,0,0,.2)');g.beginPath();g.arc(480,385,98,-Math.PI/2,-Math.PI/2+6.283*(1-Math.min(1,p/3)));g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.stroke();g.globalAlpha=cl(f/.1);U.at(g,480,385,z,function(){big(g,n,0,0,128,'#fff')})}
    else{g.globalAlpha=1;box(g,330,470,300,8,4,'rgba(0,0,0,.22)');box(g,330,470,Math.max(8,300*cl(1-p/s.ct)),8,4,'#fff')}
    g.globalAlpha=1;g.restore()}
  /* salon : l'avancée de chacun pendant les épreuves, l'attente, puis les trois premiers */
  function salonDessus(s,g){if(s.mot==='mots'&&s.ph==='jeu'){var l=s.cars,w=Math.min(210,(W-40)/l.length),x0=480-w*l.length/2;l.forEach(function(c,i){var x=x0+i*w+5,p=cl(c.d/s.o.txt.length);box(g,x,466,w-10,44,8,'rgba(0,0,0,.32)');box(g,x,466,Math.max(10,(w-10)*(c.fini!=null?1:p)),44,8,c.c);lab(g,c.n,x+(w-10)/2,488.500,16,'#fff','center',w-26)})}
    if(s.ph==='jeu'&&s.fini)bande(g,cl((s.t-s.tf)/.22),CJ[net.slot(net.me.id)%8]||CO.K,s.mot==='route'?'ARRIVÉ !':'TROUVÉ !','On attend les autres','#fff');
    if(s.ph==='bilan'){var r=s.res,k=cl(s.t/.22);if(!r.l.length){bande(g,k,CO.K,'PERSONNE !','Aucune arrivée sur cette manche',CO.P);return}var me=r.l[0]===net.me.id;bande(g,k,couleur(r.l[0]),me?'TU GAGNES !':nomDe(s,r.l[0])+' GAGNE !','','#fff');if(k>=1)r.l.slice(0,3).forEach(function(i,n){var a=eo((s.t-.2-n*.1)/.25);g.globalAlpha=a;lab(g,(n+1)+'. '+nomDe(s,i),W-190+(1-a)*40,H-83+n*31,19,'#fff','right',240);lab(g,(r.r[i]/1000).toFixed(2).replace('.',',')+' s',W-94+(1-a)*40,H-83+n*31,19,'#fff','right');lab(g,'+'+(3-n),W-34+(1-a)*40,H-83+n*31,19,'#fff','right');g.globalAlpha=1})}}
  function couleur(id){return CJ[Math.max(0,net.slot(id))%CJ.length]}
  function nomDe(s,id){return s.noms&&s.noms[id]||(net.players||[]).filter(function(p){return p.id===id}).map(function(p){return p.name})[0]||'?'}

  /* ---------- lancer, finir ---------- */
  function lance(C,mk,f){C.cv.parentNode.querySelectorAll('.av-fete').forEach(function(e){e.remove()});panneau='jeu';stopDemo();vue(C).classList.remove('av-on');sansRegle(C);retour(C,true);S=partie(mk());S.fin=f;S.relance=function(){lance(C,mk,f)};cadre(C);touches(C);C.go();
    var st=C.cv.parentNode;st.classList.remove('rx-in');void st.offsetWidth;st.classList.add('rx-in');clavier();if(document.activeElement&&document.activeElement.blur&&document.activeElement!==inp)document.activeElement.blur();
    try{st.scrollIntoView({block:tactile()?'start':'nearest',behavior:tactile()?'auto':'smooth'})}catch(e){}}
  function touches(C){C.keysText(S&&S.mot==='pluie'?tactile()?'Tape la première lettre d\'un mot, ou touche-le, pour le viser':'Tape un mot pour le viser · <kbd>Retour arrière</kbd> pour en changer':'Tape au clavier · une lettre sans son accent compte aussi')}
  function cadre(C){try{var l=PP.avShop.rayons()[0].l[1],id=PP.avShop.worn('cadre',l.l),i=l.l.filter(function(x){return x.id===id})[0],st=C.cv.parentNode;st.dataset.cadre=id;st.style.setProperty('--cad',i.c)}catch(e){}}
  /* téléphone : un champ sous le jeu ouvre le clavier (il faut l'ouvrir pendant le toucher, sinon le navigateur refuse) */
  function clavier(){if(!inp||!tactile())return;inp.value='';inp._v='';try{inp.focus({preventScroll:true})}catch(e){}}
  function champ(C){if(inp)return;inp=document.createElement('input');inp.className='ty-mob';inp.type='text';inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('autocapitalize','off');inp.setAttribute('autocorrect','off');inp.placeholder='Touche ici pour ouvrir le clavier';inp.setAttribute('aria-label','Clavier');var st=C.cv.parentNode;st.parentNode.insertBefore(inp,st.nextSibling);
    inp.addEventListener('input',function(){var v=inp.value,a=inp._v||'',p=0;while(p<a.length&&v[p]===a[p])p++;var n=v.length>a.length?v.slice(p):'';if(v.length<a.length&&S&&S.mot==='pluie')lache();for(var i=0;i<n.length;i++)if(S&&C.running)tape(S,n[i],'',null);inp._v=v;if(v.length>40){inp.value='';inp._v=''}});
    C.cv.addEventListener('click',function(){if(C.running)clavier()})}
  function lache(){if(S.tgt){S.tgt.i=0;S.tgt=null}}
  function barres(l){var m=Math.max.apply(null,l.map(function(x){return x.v}).concat([1]));return '<span class="rx-bar">'+l.slice(-20).map(function(x,i){return '<i class="'+(x.ok?'':'ko')+'" style="--h:'+(x.ok?Math.max(14,Math.round(x.v/m*100)):100)+'%;--c:'+(x.v>=m*.85?'#3fe09a':x.v>=m*.65?'#f3c623':'#ff9a5a')+';animation-delay:'+(i*.04).toFixed(2)+'s"><b>'+(x.ok?x.v:'×')+'</b></i>'}).join('')+'</span>'}
  /* la vitesse, morceau par morceau */
  function courbe(s){var h=s.hist||[],n=Math.min(12,Math.floor(h.length/6)),l=[],a=0;if(n<3)return '';for(var i=1;i<=n;i++){var b=Math.floor(h.length*i/n)-1,t=h[b]-(i>1?h[a]:0),c=b-(i>1?a:-1);l.push({ok:1,v:Math.max(1,Math.round(c/5/(Math.max(.05,t)/60)))});a=b}return barres(l)}
  function stats(l){return '<span class="rx-st">'+l.map(function(x){return '<span><b>'+x[0]+'</b><small>'+x[1]+'</small></span>'}).join('')+'</span>'}
  function dures(s){var l=Object.keys(s.rat).sort(function(a,b){return s.rat[b]-s.rat[a]}).slice(0,3);return l.length?'<small class="ty-rat"><span>Touches à travailler :</span> '+l.map(function(c){return '<kbd translate="no">'+(c===' '?'␣':esc(c))+'</kbd>'}).join(' ')+'</small>':''}
  function etl(n){return '<span class="av-st">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'" style="animation-delay:'+i*.18+'s">★</i>'}).join('')+'</span>'}
  function liens(a){return '<span class="av-lk">'+(a||[]).concat([['menu','Menu du jeu']]).map(function(x){return '<button type="button" class="mm-link" data-fr="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</span>'}
  function rec(nb,n,v,u){return nb?'<b class="rx-rec">Nouveau record en '+n+' !</b>':'<small>Record en '+n+' : '+(v?fr(v)+(u||''):'—')+'</small>'}
  function fete(C){var st=C.cv.parentNode,b=document.createElement('div'),c=[CO.R,CO.Y,CO.B,CO.G,CO.V];b.className='av-fete';for(var i=0;i<40;i++){var e=document.createElement('i');e.className='c';e.style.cssText='left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*.7).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;background:'+c[i%5];b.appendChild(e)}st.appendChild(b);setTimeout(function(){b.remove()},3200)}
  function gagne(n,w){try{PP.zg.earn(n,w,true)}catch(e){}}
  function ecran(C,t,h,b,cb,ok){C.stop();if(inp)inp.blur();C.over(t,h,b,cb);if(tactile())try{C.cv.parentNode.scrollIntoView({block:'start',behavior:'smooth'})}catch(e){}if(ok){fete(C);sfx('win')}else sfx('lose')}

  function route(o){return function(){var q=PP_REFLEX.rng((Math.random()*1e9)|0),s={mot:'route',but:o.but,titre:o.titre,regle:o.regle,c:o.c,dec:o.dec||de(q,DN),d:o.d,dur:o.dur,brume:o.brume,obj:o.obj,sec:o.sec||60};
    if(o.sans){s.sans=1;s.txt=suite(q,o.d,60)}else s.txt=o.txt||phrases(q,o.p,o.np);
    if(o.bots)s.cars=[{me:1,n:'Toi',c:CO.R}].concat(o.bots.map(function(w,i){return {n:o.bn?o.bn[i]:BN[i],c:o.bn?'#5b6270':CJ[i+1],wpm:w*(.95+q()*.1)}}));if(o.but==='poursuite'&&s.cars){s.cars[1].i=-17;s.cars[1].c='#23304a'}if(o.v)s.lim=Math.round(s.txt.length/5/o.v*60);return s}}
  function jouerNiveau(C,n){var L=niveau(n),mk;
    if(L.t==='mots')mk=function(){var E=L.ks?null:EP[L.k];return {mot:'mots',k:L.k||L.ks[0],ks:L.ks,titre:E?E.n:L.n,regle:E?E.r:'L\'épreuve change à chaque manche',c:E?E.c:L.c,d:L.d,N:L.N,fixe:1}};
    else if(L.t==='pluie')mk=function(){return {mot:'pluie',titre:L.n,regle:L.r,c:L.c,dec:L.dec,d:L.d,N:L.N,v:L.vit,sp:L.sp}};
    else mk=route({but:L.t,titre:L.n,regle:L.r,c:L.c,dec:L.dec,d:L.d,p:L.p,np:L.np,bots:L.bots,bn:L.rob?[L.rob]:L.t==='poursuite'?['Le chasseur']:null,v:L.t==='temps'?L.v:0,sans:L.t==='chrono'||L.t==='faute',obj:L.obj,sec:SEC,dur:L.dur,brume:L.brume});
    lance(C,mk,function(s){var st=note(L,s),a=prec(s),h='';
      var p=etoiles(),neuf=st&&n===p.length;if(st&&(neuf||st>+p.charAt(n))){PP.text('ty-p',neuf?p+st:p.slice(0,n)+st+p.slice(n+1));C.best('et',total())}
      if(neuf)gagne(3+(L.w>>1)+(L.boss?10:0),'niveau réussi à Course de frappe');if(st&&L.boss)C.win();if(s.mot==='route'&&s.res.ok&&s.mpm&&L.t!=='faute')C.best('wpm',s.mpm);
      h=(st?PP.parcours.bande({mondes:PMON,pm:PM,etoiles:etoiles(),n:n,gagne:true}):'')+etl(st)+(s.mot==='route'?stats([L.t==='faute'?[s.i,'lettres']:[s.mpm,'mots/min'],[a+' %','précision'],[s.maxc,'meilleure série']]):L.t==='mots'?barres(s.log):stats([[s.det,'mots'],[a+' %','précision'],[s.vies,'vies']]))+'<small class="ty-but">'+(st===3?'<span>Parfait, tu ne peux pas faire mieux</span>':'<span>'+(st?'Pour 3 étoiles :':'Pour réussir :')+'</span> <span>'+L.e[st?2:0]+'</span>')+'</small>'+dures(s);
      var fin=n===NB-1,suiv=st&&!fin;ecran(C,st?(fin&&neuf?'Parcours terminé !':L.t==='duel'?'Tu bats '+L.rob+' !':'Niveau '+(n+1)+' réussi !'):'Niveau '+(n+1)+' raté',h+liens([['niveaux','Voir le parcours']].concat(suiv?[['encore','Rejouer']]:[])),suiv?'Niveau suivant':'Réessayer',function(){jouerNiveau(C,suiv?n+1:n)},st>0)})}
  /* combien d'étoiles pour cette partie */
  function note(L,s){var a=prec(s),r;
    if(L.t==='course')return s.res.a==='DERNIER'?0:s.place===1?a>=96?3:2:s.place<4?1:0;
    if(L.t==='duel')return s.place===1?a>=96?3:a>=90?2:1:0;
    if(L.t==='temps'){if(!s.res.ok)return 0;r=1-s.temps/s.lim;return r>=1/3?3:r>=.15?2:1}
    if(L.t==='chrono'){r=s.mpm;return r>=L.v?3:r>=Math.round(L.v*.85)?2:r>=Math.round(L.v*.7)?1:0}
    if(L.t==='faute'){r=s.i;return r>=L.obj?3:r>=Math.round(L.obj*.75)?2:r>=Math.round(L.obj*.5)?1:0}
    if(L.t==='poursuite'){if(!s.res.ok)return 0;r=s.ecart;return r>=25?3:r>=12?2:1}
    if(L.k==='meche'){if(s.vies<=0)return 0;r=s.banque/s.bmax;return r>=2/3?3:r>=1/3?2:1}
    return s.mot==='pluie'?s.res.ok?s.vies:0:Math.max(0,s.vies)}
  function cleC(){return diff===1?'wpm':'solo-'+diff}
  function rapide(C,m){var F=DIF[diff],k=diff,re=function(){rapide(C,m)};
    if(m==='course')lance(C,route({but:'course',titre:'La course',regle:k===3?'Tape le texte. Une faute te renvoie au début du mot':'Tape le texte, ta voiture avance à chaque lettre',c:F.c,d:F.d,p:[0,1,2,2][k],np:2,bots:F.bots,dur:k===3}),function(s){var ok=s.place===1,v=s.res.a!=='DERNIER',nb=v&&C.best(cleC(),s.mpm);if(v&&k!==1)C.best('wpm',s.mpm);if(ok)C.win();if(nb)gagne(3+k*2,'record à Course de frappe');
      ecran(C,ok?'Premier !':'Arrivé '+s.place+'e',courbe(s)+stats([[s.mpm,'mots/min'],[prec(s)+' %','précision'],[s.maxc,'meilleure série']])+rec(nb,F.n,C.best(cleC()),' mots/min')+dures(s)+liens(),'Rejouer',re,ok||nb)});
    if(m==='chrono')lance(C,route({but:'chrono',sans:1,titre:'Chrono',regle:k===3?'60 secondes. Une faute te renvoie au début du mot':'60 secondes pour taper le plus de mots possible',c:F.c,d:F.d,dur:k===3}),function(s){var nb=s.mpm>0&&C.best('chrono-'+k,s.mpm);if(s.mpm)C.best('wpm',s.mpm);if(nb)gagne(3+k*2,'record à Course de frappe');
      ecran(C,s.mpm+' mots/min',courbe(s)+stats([[s.txt.slice(0,s.i).split(' ').length-(s.i?0:1),'mots tapés'],[prec(s)+' %','précision'],[s.maxc,'meilleure série']])+rec(nb,F.n,C.best('chrono-'+k),' mots/min')+dures(s)+liens(),'Rejouer',re,s.mpm>0)});
    if(m==='pluie')lance(C,function(){return {mot:'pluie',titre:'Pluie de mots',regle:'Tape les mots avant qu\'ils touchent le sol',c:F.c,dec:DN[Math.floor(Math.random()*DN.length)],d:F.d,v:PL[k].v,sp:PL[k].sp}},function(s){var nb=s.pts>0&&C.best('pluie-'+k,s.pts);if(s.niv>=5)C.win();if(nb)gagne(3+k*2,'record à Course de frappe');
      ecran(C,fr(s.pts)+' points',stats([[s.det,'mots'],[s.niv,'niveau'],[prec(s)+' %','précision'],[s.maxc,'meilleure série']])+rec(nb,F.n,C.best('pluie-'+k),' points')+dures(s)+liens(),'Rejouer',re,!!nb)});
    if(m==='duo')duo(C,{pts:[0,0],n:1})}
  function epreuve(C,k){var F=DIF[diff],E=EP[k],cle='e-'+k+'-'+F.id;
    lance(C,k==='faute'?route({but:'faute',sans:1,titre:E.n,regle:E.r,c:E.c,d:F.d}):function(){return {mot:'mots',k:k,titre:E.n,regle:E.r,c:E.c,d:F.d}},function(s){var v=k==='faute'?s.i:s.log.filter(function(x){return x.ok}).length,nb=v>0&&C.best(cle,v);if(nb)gagne(2+diff,'record à '+E.n);
      ecran(C,v+' '+E.u[v>1?1:0],(k==='faute'?courbe(s)+(s.mpm?stats([[s.mpm,'mots/min']]):''):barres(s.log))+rec(nb,F.n,C.best(cle),'')+dures(s)+liens(),'Rejouer',function(){epreuve(C,k)},!!nb)})}
  /* 2 joueurs : le même texte chacun son tour, le deuxième court contre le fantôme du premier */
  function duo(C,M){var F=DIF[diff],txt=phrases(Math.random,[0,1,2,2][diff],diff?1:2),o=M.n%2?[0,1]:[1,0],dec=DN[(M.n-1)%DN.length],R={},score=function(){return 'J1 <b class="rx-gd">'+M.pts[0]+'</b> – <b class="rx-gd">'+M.pts[1]+'</b> J2'};
    function tour(k){var p=o[k];lance(C,function(){var s=route({but:'duo',txt:txt,titre:'J'+(p+1)+', à toi !',regle:k?'Bats le fantôme de J'+(o[0]+1):'Tape le texte le plus vite possible',c:CJ[p],dec:dec,d:F.d,dur:diff===3})();s.cars=[{me:1,n:'J'+(p+1),c:CJ[p],num:p+1}];if(k)s.cars.push({n:'J'+(o[0]+1),c:CJ[o[0]],num:o[0]+1,fan:R[o[0]].h,k:0});return s},function(s){R[p]={v:s.mpm,a:prec(s),h:s.hist.slice(),p:Math.round(s.mpm*prec(s)/100)};
        if(!k){ecran(C,'J'+(p+1)+' : '+s.mpm+' mots/min',stats([[R[p].a+' %','précision'],[R[p].p,'points']])+'<small>Passe le clavier : le même texte, contre le fantôme</small>'+liens(),'J'+(o[1]+1)+', à toi !',function(){tour(1)},true);return}
        var w=R[0].p===R[1].p?-1:R[0].p>R[1].p?0:1;if(w>=0)M.pts[w]++;var g=M.pts[0]>1?0:M.pts[1]>1?1:-1,h=score()+stats([[R[0].p,'points de J1'],[R[1].p,'points de J2']])+'<small>Points : la vitesse, moins les fautes. Premier à 2 manches</small>'+liens();
        if(g>=0)ecran(C,'J'+(g+1)+' gagne !',h,'Revanche',function(){duo(C,{pts:[0,0],n:1})},true);else ecran(C,w<0?'Égalité !':'Manche pour J'+(w+1),h,'Manche suivante',function(){duo(C,{pts:M.pts,n:M.n+1})},true)})}
    tour(0)}

  /* ---------- menu ---------- */
  function vue(){return $('v-'+ID)}
  function pan(C){var v=vue(),p=v.querySelector('.av.rx:not(.rx-bas)');if(!p){p=document.createElement('section');p.className='av rx';v.insertBefore(p,v.querySelector('.ag-modes'));p.addEventListener('click',function(e){var b=e.target.closest('[data-fr]');if(b&&!b.disabled)agit(C,b.dataset.fr)});
      p.addEventListener('pointerover',function(e){var c=e.target.closest('.rx-j');if(c&&e.pointerType==='mouse'&&c!==survol)anime(c)});p.addEventListener('pointerleave',function(){anime(null)})}return p}
  function sansRegle(){var e=vue().querySelector('.rx-bas');if(e)e.hidden=true}
  function regle(h){var v=vue(),e=v.querySelector('.rx-bas');if(!e){e=document.createElement('div');e.className='av rx rx-bas'}e.innerHTML=h;e.hidden=false;function place(){if(v.lastElementChild!==e)v.appendChild(e)}place();setTimeout(place,60);setTimeout(place,1500)}
  function ouvre(C){sansRegle();C.stop();C.hide();S=null;if(inp)inp.blur();if(window.PP_fs&&PP_fs.isOn(C.cv.parentNode))PP_fs.toggle(C.cv.parentNode);retour(C,false);vue().classList.add('av-on','av-solo')}
  function retour(C,on){var v=vue(),b=v.querySelector('.av-ret');if(!b){b=document.createElement('button');b.type='button';b.className='av-back av-ret';b.dataset.fr='menu';b.textContent='← Menu du jeu';v.insertBefore(b,$(ID+'-hud'))}b.hidden=!on}
  var ICO={
    course:'<svg class="ic-car" viewBox="0 0 32 28" aria-hidden="true"><g class="l"><path d="M1 9h6M0 14h4M2 19h4"/></g><g class="b"><path d="M5 20v-4.500q0-1.500 1.500-1.700l4-.6 3-4.700q.7-1 2-1h5q1.300 0 2 1l3 4.500 3 .8q1.500.4 1.500 2V20z"/><path class="n" d="M12.500 13l2.200-3.400h2.300V13zm6 0V9.600h1.800L22.500 13z"/></g><g class="r"><circle cx="11" cy="20.500" r="3.600"/><path d="M11 18.300v4.400M8.800 20.500h4.400"/></g><g class="r"><circle cx="24" cy="20.500" r="3.600"/><path d="M24 18.300v4.400M21.800 20.500h4.400"/></g></svg>',
    chrono:'<svg class="ic-chr" viewBox="0 0 32 28" aria-hidden="true"><g class="t"><rect x="14" y="0" width="4" height="4" rx="1"/><circle cx="16" cy="15.500" r="11"/><circle class="n" cx="16" cy="15.500" r="8"/><path class="a" d="M16 15.500V9.300"/><circle cx="16" cy="15.500" r="1.600"/></g></svg>',
    pluie:'<svg class="ic-plu" viewBox="0 0 32 28" aria-hidden="true"><g><path d="M2 6a5 5 0 0 1 10 0z"/><path class="f" d="M2.500 6L4 11M11.500 6L10 11"/><rect x="2.500" y="10.500" width="9" height="5.500" rx="1.300"/></g><g><path d="M18 6a6 6 0 0 1 12 0z"/><path class="f" d="M18.500 6l2 5M29.500 6l-2 5"/><rect x="18" y="10.500" width="12" height="5.500" rx="1.300"/></g><g><path d="M11 6a5 5 0 0 1 10 0z"/><path class="f" d="M11.500 6l1.500 5M20.500 6L19 11"/><rect x="11.500" y="10.500" width="9" height="5.500" rx="1.300"/></g></svg>',
    duo:'<svg class="ic-duo" viewBox="0 0 32 28" aria-hidden="true"><g><circle cx="9.500" cy="9" r="4.200"/><path d="M3.500 26v-5a6 6 0 0 1 12 0v5z"/></g><g><circle cx="22.500" cy="9" r="4.200"/><path d="M16.500 26v-5a6 6 0 0 1 12 0v5z"/></g></svg>',
    bot:'<svg class="ic-bot" viewBox="0 0 32 28" aria-hidden="true"><g class="t"><path d="M15 2h2v4h-2z"/><circle class="a" cx="16" cy="2.400" r="2"/><rect x="5" y="5.500" width="22" height="18" rx="3"/><g class="y"><rect class="n" x="10" y="10" width="4" height="5" rx="1"/><rect class="n" x="18" y="10" width="4" height="5" rx="1"/></g><rect class="n b" x="11" y="18" width="10" height="2.400" rx="1"/></g></svg>'};
  function carteM(k,n,d){return '<button type="button" class="av-c rx-m" data-fr="r:'+k+'"><span class="av-i">'+ICO[k]+'</span><span class="av-n">'+n+'</span><span class="av-d">'+d+'</span><span class="av-x" data-x="'+k+'"></span></button>'}
  function recs(C){function r(k,u){var v=C.best(k);return v?'Record '+fr(v)+u:''}return {course:r(cleC(),' mots/min'),chrono:r('chrono-'+diff,' mots/min'),pluie:r('pluie-'+diff,' points'),duo:''}}
  function menu(C){ouvre(C);panneau='menu';var p=etoiles(),n=Math.min(NB-1,p.length),L=niveau(n),R=recs(C),h;
    h='<div class="av-hero rx-hero"><div class="rx-demo"><canvas width="960" height="540" aria-hidden="true"></canvas></div><div class="av-gt"><small>Parcours · '+D.DEC[L.dec].n+'</small><b>Niveau '+(n+1)+'</b><i><span>'+esc(L.n)+'</span> · <span>'+esc(L.but)+'</span></i>'+PP.parcours.bande({mondes:PMON,pm:PM,etoiles:p})+'<div class="av-pg"><em>'+p.length+' / '+NB+' niveaux · '+total()+' ★</em></div><div class="av-hb"><button type="button" class="av-big" data-fr="n:'+n+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span>'+(p.length?'Continuer':'Commencer')+'</span></button><button type="button" class="av-line" data-fr="niveaux">Voir le parcours</button></div></div></div>';
    h+='<section class="av-sec rx-sec"><h3>Partie rapide</h3><div class="rx-dif" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+DIF.map(function(F,i){return '<button type="button" role="radio" aria-checked="'+(i===diff)+'" data-fr="d:'+i+'">'+F.n+'</button>'}).join('')+'</div><p class="rx-dt" aria-live="polite"><span>'+DIF[diff].t+'</span></p>'+
      '<div class="av-g rx-rap">'+carteM('course','La course','Contre 3 voitures')+carteM('chrono','Chrono','60 secondes, un maximum de mots')+carteM('pluie','Pluie de mots','Tape-les avant qu\'ils touchent le sol')+carteM('duo','2 joueurs','Chacun son tour, contre le fantôme')+'</div></section>';
    h+='<section class="av-sec rx-sec"><h3>Les 8 épreuves</h3><div class="rx-g">'+ORD.map(function(k,i){return '<button type="button" class="rx-j" data-fr="e:'+k+'" data-g="'+k+'" style="--i:'+i+'"><canvas width="480" height="270" aria-hidden="true"></canvas><b>'+EP[k].n+'</b><small></small></button>'}).join('')+'</div></section>';
    pan(C).innerHTML=h;
    regle('<section class="av-sec av-how rx-sec"><h3>Comment jouer</h3><div><p>Tape le texte affiché : chaque lettre juste fait avancer ta voiture. Une mauvaise touche te bloque jusqu\'à ce que tu tapes la bonne. Une lettre sans son accent compte aussi.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Course de frappe. Vous tapez tous le même texte et vous voyez les voitures des autres avancer en direct.</p></div></section>');
    teinte(C);var x=recs(C);pan(C).querySelectorAll('[data-x]').forEach(function(e){e.textContent=x[e.dataset.x]});pan(C).querySelectorAll('.rx-j').forEach(function(b){tuile(C,b)});lanceDemo(C)}
  function teinte(C){var p=pan(C);p.style.setProperty('--rx',DIF[diff].c);p.style.setProperty('--k',diff)}
  function change(C,i){if(i===diff)return;var av=diff;diff=i;PP.store('ty-dif',i);var p=pan(C),R=recs(C);teinte(C);p.querySelectorAll('.rx-dif button').forEach(function(b,k){b.setAttribute('aria-checked',k===i)});
    p.querySelector('.rx-dt').innerHTML='<span class="'+(i>av?'dr':'ga')+'">'+DIF[i].t+'</span>';
    p.querySelectorAll('[data-x]').forEach(function(e){if(e.textContent!==R[e.dataset.x]){e.textContent=R[e.dataset.x];e.classList.remove('rx-chg');void e.offsetWidth;e.classList.add('rx-chg')}});
    p.querySelectorAll('.rx-j').forEach(function(b,k){b.classList.remove('rx-tour');void b.offsetWidth;b.style.setProperty('--i',k%4+(k>>2));b.classList.add('rx-tour');setTimeout(function(){if(b.isConnected&&diff===i)tuile(C,b)},170+(k%4+(k>>2))*45)})}
  /* petites images : le vrai jeu, joué par un robot */
  function apercu(k,d,dec,gr){var o={live:false,ph:'jeu',d:d,dec:dec||'ville',q:PP_REFLEX.rng(gr||7),rob:4+d*5};
    if(k==='pluie'){o.mot='pluie';o.v=36;o.sp=1.3}
    else if(/^(course|temps|faute|chrono|duel|poursuite)$/.test(k)){o.mot='route';o.but=k;o.txt=k==='faute'?suite(o.q,d,60):phrases(o.q,d<.3?0:1,2);if(k==='faute'||k==='chrono')o.sans=1;if(k==='duel'||k==='poursuite')o.cars=[{me:1,n:'Toi',c:CO.R},{n:k==='duel'?'Robot':'Le chasseur',c:k==='duel'?'#5b6270':'#23304a',wpm:o.rob*(k==='duel'?12:10),i:k==='duel'?0:-15}];o.lim=99;if(k==='course')o.cars=[{me:1,n:'Toi',c:CO.R}].concat([.8,.95,1.08].map(function(f,i){return {n:BN[i],c:CJ[i+1],wpm:o.rob*12*f}}))}
    else{o.mot='mots';o.k=k}
    return partie(o)}
  function robot(s,dt){if(s.ph!=='jeu')return;s.rt=(s.rt==null?.35:s.rt)-dt;if(s.rt>0)return;s.rt=(.7+Math.random()*.6)/s.rob;
    if(s.mot==='pluie'){var d=s.tgt||s.drops.filter(function(x){return !x.mort&&x.y>90}).sort(function(a,b){return b.y-a.y})[0];if(d)tape(s,d.w[s.tgt?d.i:0],'',null);return}
    if(s.o&&s.o.vu&&s.t<s.o.vu+.2)return;var t=s.mot==='mots'?s.o.txt:s.txt;if(t[s.i])tape(s,t[s.i],'',null)}
  function toile(c){return c._g||(c._g=c.getContext('2d'))}
  function dansTuile(c,s,dt){var x=toile(c);x.save();x.setTransform(.558,0,0,.558,-27.8,-31.2);peint(s,x,dt);x.restore();x.setTransform(1,0,0,1,0,0)}
  function avance(s,t){for(var i=0;i<t*30;i++){robot(s,1/30);pas(s,1/30);if(s.ph==='entre'&&s.t>.05&&i>t*30-14)break}return s}
  function tuile(C,b){var k=b.dataset.g,F=DIF[diff],s=apercu(k,Math.max(.2,F.d),b.dataset.dec,(b.dataset.dec?11:3)+(ORD.indexOf(k)+1)*17),sm=b.querySelector('small');if(!b.dataset.dec&&sm){var r=C.best('e-'+k+'-'+F.id);sm.textContent=r?'Record '+r+' '+EP[k].u[r>1?1:0]:'Pas encore de record'}
    if(s.mot==='mots'){pas(s,.6+(s.o.vu||0));for(var i=0;i<Math.min(3,s.o.txt.length-2);i++)tape(s,s.o.txt[i],'',null);pas(s,.3);s.mo=[];s.parts=[]}else{avance(s,k==='pluie'?4.6:3.2);if(s.mot==='route')pas(s,.02)}dansTuile(b.querySelector('canvas'),s,.4)}
  var survol=null,sr=0;
  function anime(b){if(b&&b.classList.contains('fixe'))b=null;cancelAnimationFrame(sr);if(survol&&survol.isConnected&&CC)tuile(CC,survol);survol=b;if(!b)return;var s=null,l=0;(function f(t){if(survol!==b||!b.isConnected||panneau!=='menu'&&panneau!=='niveaux')return;var dt=l?Math.min(.05,(t-l)/1000):0;l=t;if(!s||s.ph==='fini'||s.mot==='route'&&s.t>9)s=apercu(b.dataset.g,DIF[diff].d,b.dataset.dec,1+Math.floor(Math.random()*1e6));robot(s,dt);pas(s,dt);if(s.ph!=='fini')dansTuile(b.querySelector('canvas'),s,dt);sr=requestAnimationFrame(f)})(performance.now())}
  var dr=0;
  function stopDemo(){cancelAnimationFrame(dr);cancelAnimationFrame(sr);dr=0;demo=null;survol=null}
  function lanceDemo(C){stopDemo();var c=pan(C).querySelector('.rx-demo canvas');if(!c)return;var g=toile(c),calme=matchMedia('(prefers-reduced-motion:reduce)').matches,n=0,w=Math.min(DN.length-1,Math.floor(etoiles().length/PM)),SU=['course','eclair','course','pluie','course','envers'],l=0,age=0;
    function neuf(){var k=SU[n%SU.length];demo=apercu(k,.3,DN[(w+n)%DN.length],1+Math.floor(Math.random()*1e6));demo.k0=k;n++;age=0;if(calme)avance(demo,3)}neuf();
    (function f(t){if(!demo||!c.isConnected||PP.cur()!==ID)return;var dt=l?Math.min(.05,(t-l)/1000):0;l=t;var r=c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){age+=dt;robot(demo,dt);pas(demo,dt);if(demo.ph==='fini'||age>(demo.k0==='course'?16:9))neuf();peint(demo,g,dt||.4);if(age<.35){g.fillStyle='rgba(20,18,16,'+(1-age/.35)+')';g.fillRect(0,0,W,H)}}if(calme)return;dr=requestAnimationFrame(f)})(performance.now())}

  /* ---------- niveaux : le parcours commun à tous les jeux (parcours.js) ---------- */
  var DECO={plage:'mer',lune:'nuit',nuit:'usine'},PMON=DN.map(function(w,i){var E=D.DEC[w];return {n:E.n,c:E.c,s:DECO[w]||w,t:['Des mots courts, sans majuscules','Une voiture te court après','La bombe et le brouillard','Des phrases avec majuscules','Le code et le grand mélange','Des adversaires plus rapides','La première averse','Des phrases plus longues','Des chiffres et des signes','La bombe revient, en plus rapide','Une faute coûte cher','Tout mélangé, très vite'][i]}});
  function carteN(C,sel){ouvre(C);stopDemo();panneau='niveaux';PP.parcours.ouvre(pan(C),{id:ID,mondes:PMON,pm:PM,etoiles:etoiles(),ico:ICO.bot,vif:true,apercu:apercuN,sel:sel,jouer:function(n){jouerNiveau(C,n)},retour:function(){menu(C)},
      niveau:niveau});
    window.scrollTo(0,0)}
  function apercuN(c,n,t){var L=niveau(n),s=c._s,dt=Math.max(0,Math.min(.05,t-(c._t||0)));c._t=t;if(!s||s.ph==='fini'||s.mot==='route'&&s.t>9)s=c._s=apercu(L.ks?L.ks[Math.floor(t/3)%L.ks.length]:L.t==='mots'?L.k:L.t,Math.max(.2,L.d),L.dec,11+n*17+Math.floor(t*10));if(L.brume)s.brume=L.brume;if(dt){robot(s,dt);pas(s,dt)}else avance(s,1);if(s.ph!=='fini')dansTuile(c,s,dt||.4)}
  function agit(C,a){var p=a.split(':');if(p[0]!=='rg')sfx('ui');if(a==='menu'){if(net.inRoom()&&C.mode==='online'){attente(C);return}menu(C);if(tactile())window.scrollTo(0,0)}else if(a==='regl')attente(C);else if(a==='niveaux')carteN(C);else if(a==='encore'&&S&&S.relance)S.relance();else if(p[0]==='n')jouerNiveau(C,+p[1]);else if(p[0]==='d')change(C,+p[1]);else if(p[0]==='r')rapide(C,p[1]);else if(p[0]==='e')epreuve(C,p[1])}
  document.addEventListener('click',function(e){if(PP.cur()!==ID||!CC)return;var b=e.target.closest('[data-fr]');if(!b||b.closest('.av.rx'))return;e.preventDefault();var p=b.dataset.fr.split(':');
    if(p[0]==='rg'){if(!net.isHost)return;sfx('ui');if(p[1]==='N')REG.N=+p[2];if(p[1]==='d')REG.d=+p[2];if(p[1]==='j'){if(REG.off[p[2]])delete REG.off[p[2]];else if(Object.keys(REG.off).length<SAL.length-1)REG.off[p[2]]=1;else PP.toast('Garde au moins une épreuve','warn')}peintReg();envoieReg();return}
    agit(CC,b.dataset.fr)});

  /* ---------- salon ---------- */
  function reglages(){function r(k,l,v){return '<span class="rx-rg"><em>'+l+'</em><span>'+v.map(function(x){return '<button type="button" data-fr="rg:'+k+':'+x[0]+'" aria-pressed="'+(REG[k]===x[0])+'">'+x[1]+'</button>'}).join('')+'</span></span>'}
    return r('N','Manches',[[3,'3'],[5,'5'],[10,'10'],[15,'15']])+r('d','Difficulté',DIF.map(function(F,i){return [i,F.n]}))+'<span class="rx-rg jx"><em>Épreuves</em><span>'+SAL.map(function(k){return '<button type="button" style="--c:'+coulE(k)+'" data-fr="rg:j:'+k+'" aria-pressed="'+!REG.off[k]+'">'+nomE(k)+'</button>'}).join('')+'</span></span>'}
  function regInvite(m){if(!m)return '';var off=m.off||[];return '<span class="rx-rg"><em>Partie</em><span class="rx-dit">'+m.N+' manches · '+DIF[m.d].n+'</span></span><span class="rx-rg jx"><em>Épreuves</em><span>'+SAL.map(function(k){return '<button type="button" disabled style="--c:'+coulE(k)+'" aria-pressed="'+(off.indexOf(k)<0)+'">'+nomE(k)+'</button>'}).join('')+'</span></span>'}
  function envoieReg(){net.broadcast({t:'fr-set',N:REG.N,d:REG.d,off:Object.keys(REG.off)})}
  function peintReg(){var e=vue().querySelector('.rx-regs');if(e)e.innerHTML=reglages()}
  function salon(C){var v=vue();sansRegle();stopDemo();S=null;HO=null;panneau='salon';v.classList.remove('av-on','av-solo');retour(C,false);cadre(C);C.keysText('Tout le salon tape le même texte · le premier marque 3 points, le deuxième 2, le troisième 1');
    C.listen(function(m,from){recoit(C,m,from)});attente(C);if(net.isHost)envoieReg();else net.send({t:'fr-q'})}
  function attente(C,t,h){C.stop();if(inp)inp.blur();C.over(t||'Course de frappe entre potes',(h||'Vous tapez tous le même texte et vous voyez les autres avancer en direct. Le premier marque 3 points, le deuxième 2, le troisième 1.')+(net.isHost?t?'<span class="av-lk"><button type="button" class="mm-link" data-fr="regl">Changer les réglages</button></span>':'<span class="rx-regs">'+reglages()+'</span>':t?'<i class="rx-att">Le chef du salon lance la suite</i>':'<span class="rx-regs rx-set">'+regInvite(C._set)+'</span><i class="rx-att">Le chef du salon va lancer la partie</i>'),net.isHost?(t?'Rejouer':'Lancer la partie'):false,net.isHost?function(){hote(C)}:null)}
  function hote(C){HO={n:0,N:REG.N,d:REG.d,l:SAL.filter(function(x){return !REG.off[x]}),pts:{},noms:{},vu:{},der:'',sac:[],q:PP_REFLEX.rng((Math.random()*1e9)|0),dej:{}};hoteManche(C)}
  function hoteManche(C){var h=HO,k;h.n++;if(!h.sac.length)h.sac=U.mel(h.q,h.l);k=h.sac[0]===h.der&&h.sac.length>1?h.sac.splice(1,1)[0]:h.sac.shift();net.players.forEach(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name});
    var F=DIF[h.d],m={t:'fr-r',n:h.n,N:h.N,k:k,d:h.d,pts:h.pts,noms:h.noms,dep:h.n===1?1:0,ct:h.n===1?3:h.vu[k]?1.8:2.8,dec:de(h.q,DN)},lg;h.vu[k]=1;h.der=k;
    if(k==='course'){var x;do x=phrases(h.q,[0,1,2,2][h.d],h.d?1:2);while(h.dej[x]&&Object.keys(h.dej).length<9);h.dej[x]=1;m.txt=x;lg=x.length;m.lim=Math.min(150,lg/5/7*60)}else{var o=mot(k,h.q,F.d);m.o=o;lg=o.txt.length;m.lim=Math.round((o.lim*1.6+2.5)*10)/10}
    h.r={};h.w={};h.prog={};h.ids=net.players.map(function(p){return p.id});h.un=0;h.lim=m.lim+((m.o&&m.o.vu)||0);h.gr=k==='course'?0:3.5;h.min=lg*.03*1000;h.ph='r';h.t0=PP.temps()+m.ct*1000;net.all(m)}
  function hotePas(C){var h=HO;if(!h||!net.isHost)return;var now=PP.temps();
    if(h.ph==='r'){if(h.sale&&!(now-h.env<90)){h.sale=0;h.env=now;net.all({t:'fr-all',n:h.n,p:h.prog})}
      var ici=h.ids.filter(function(i){return net.slot(i)>=0}),tous=ici.length&&ici.every(function(i){return h.r[i]!=null}),e=(now-h.t0)/1000;
      if(tous||h.un&&(now-h.un)/1000>(h.gr||Math.max(12,(h.un-h.t0)/1000*.7))||e>h.lim+1.5){var l=Object.keys(h.r).sort(function(a,b){return h.r[a]-h.r[b]});l.forEach(function(i,n){if(n<3)h.pts[i]=(h.pts[i]||0)+3-n});h.ph='w';h.t1=now+3000;net.all({t:'fr-res',n:h.n,l:l,r:h.r,w:h.w,pts:h.pts})}return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.N){hoteManche(C);return}h.ph='fin';var pts={};net.players.forEach(function(p){pts[p.id]=h.pts[p.id]||0});net.all({t:'fr-fin',pts:pts,noms:h.noms})}}
  function envoie(s,fini){if(fini){s.tf=s.t;net.send({t:'fr-h',n:s.sn,ms:Math.max(1,Math.round(s.temps*1000)),w:s.mpm||Math.round(s.o.txt.length/5/(Math.max(.2,s.temps)/60))});return}var now=performance.now();if(now-(s.env||0)>110){s.env=now;s.attend=0;net.send({t:'fr-p',n:s.sn,i:s.i})}else s.attend=1}
  function lignes(s){var m=s.cars&&s.cars[0],l=(net.players||[]).map(function(p,i){var c=(s.cars||[]).filter(function(x){return x.id===p.id})[0]||{id:p.id,i:0,d:0,v:0,ph:i*1.7};c.n=p.name;c.c=couleur(p.id);c.num=i+1;c.me=p.id===net.me.id?1:0;return c});
    l.sort(function(a,b){return b.me-a.me});s.cars=l.length&&l[0].me?l:[m||{me:1,n:'Toi',c:CO.R,i:0,d:0,v:0,ph:0}].concat(l)}
  function recoit(C,m,from){if(!m)return;var h=HO;
    if(net.isHost&&h&&h.ph==='r'&&m.n===h.n&&h.ids.indexOf(from)>=0){if(m.t==='fr-p'&&h.r[from]==null){h.prog[from]=Math.max(0,+m.i||0);h.sale=1}
      if(m.t==='fr-h'&&h.r[from]==null&&+m.ms>=h.min){h.r[from]=+m.ms;h.w[from]=Math.min(400,+m.w||0);h.prog[from]=9999;h.sale=1;if(!h.un)h.un=PP.temps()}}
    if(m.t==='migrated'||m.t==='closed'||m.t==='kicked'){HO=null;setTimeout(function(){if(PP.cur()===ID){C.mode=net.inRoom()?'online':'solo';C.d.setup(C);C.loop()}},60);return}
    if(m.t==='players'){if(net.isHost)envoieReg();if(S&&S.salon)lignes(S);return}
    if(m.t==='fr-q'){if(net.isHost)envoieReg();return}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='fr-set'&&!net.isHost&&DIF[m.d]){C._set=m;var e=vue().querySelector('.rx-set');if(e)e.innerHTML=regInvite(m);return}
    if(m.t==='fr-r'&&(m.k==='course'||EP[m.k])){var v=S&&S.salon&&C.running?S:null,mx=v&&v.meil||{};panneau='jeu';
      S=partie({salon:1,mot:m.k==='course'?'route':'mots',but:'salon',k:m.k,txt:m.txt,o:m.o,titre:nomE(m.k),regle:m.k==='course'?'Tape le texte, le premier arrivé gagne':EP[m.k].r,c:m.k==='course'?couleur(net.me.id):EP[m.k].c,dec:D.DEC[m.dec]?m.dec:'ville',d:DIF[m.d]?DIF[m.d].d:.4,dur:m.k==='course'&&m.d===3,dep:m.dep||!v?1:0,ct:m.ct,lim:m.lim});
      if(!m.dep&&!v)S.dep=0;S.sn=m.n;S.sN=m.N;S.noms=m.noms;S.pts=m.pts;S.meil=mx;S.cars=[];lignes(S);if(m.o){S.n=1;S.casse=m.o.txt!==m.o.txt.toLowerCase()}if(v){v.vieux=null;S.vieux=v}touches(C);if(!C.running||m.dep)C.go();clavier();return}
    if(!S||!S.salon||m.n!=null&&m.n!==S.sn)return;
    if(m.t==='fr-all'){S.cars.forEach(function(c){if(c.me||m.p[c.id]==null)return;var N=(S.o?S.o.txt:S.txt).length;c.i=Math.min(N,m.p[c.id]);if(m.p[c.id]>N&&c.fini==null){c.fini=S.t;if(S.ph==='jeu')sfx('hit')}})}
    if(m.t==='fr-res'){S.res={l:m.l||[],r:m.r||{}};S.pts=m.pts;S.fini=1;Object.keys(m.w||{}).forEach(function(i){if(S.mot==='route')S.meil[i]=Math.max(S.meil[i]||0,m.w[i])});S.temps=S.temps||S.t;if(S.mpm==null)S.mpm=mpm(S,S.t);if(S.mot==='route'&&m.r[net.me.id]!=null)C.best('wpm',m.w[net.me.id]);var g=S.res.l[0];ph(S,'bilan');if(g){eclats(S,480,H-60,couleur(g),50);sfx(g===net.me.id?'win':'hit')}else sfx('tick')}
    if(m.t==='fr-fin'){var l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),me=net.me.id,ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]],ga=l[0]===me&&l.length>1&&!ega,ml=S.meil||{};
      if(ga)C.win();if(net.isHost){HO=null;var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&l.length>1&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      S=null;panneau='salon';attente(C,l.length<2?'Partie finie':ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l[0]]+' gagne la partie !',l.length<2?'<b>'+(m.pts[me]||0)+'</b> points':PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:m.pts[i]+' point'+(m.pts[i]>1?'s':'')+(ml[i]?'<small>'+ml[i]+' mots/min</small>':'')}})));if(ga)fete(C);sfx(ga?'win':'hit')}}

  /* ---------- branchement ---------- */
  PP.arcade({id:ID,
    setup:function(C){CC=C;champ(C);C.hud('');HO=null;if(PP.games[ID])PP.games[ID].restart=function(){if(!derniere)return false;derniere();return true};
      if(C.mode==='online'&&net.inRoom()){salon(C);return}C.mode='solo';C.over('Course de frappe','','Jouer',function(){menu(C)});menu(C)},
    start:function(){},
    close:function(C){derniere=S&&S.relance?S.relance:null;stopDemo();S=null;HO=null;panneau='';sansRegle();if(inp)inp.blur();retour(C,false)},
    mouse:function(C,t,x,y){if(t!=='down'||!C.running||!S||S.mot!=='pluie'||S.ph!=='jeu')return;var d=S.drops.filter(function(d){return !d.mort&&x>d.x-10&&x<d.x+d.wd+10&&Math.abs(y-d.y-10)<55})[0];if(d&&d!==S.tgt){lache();d.i=0;S.tgt=d}},
    key:function(C,k,down,e){if(!down||!C.running||!S||e&&(e.ctrlKey&&!e.altKey||e.metaKey))return;if(k==='Backspace'){if(S.mot==='pluie')lache();e.preventDefault&&e.preventDefault();return}var ch=e&&e.key;if(!ch||ch.length!==1)return;if(/['\/ ]/.test(ch))e.preventDefault();tape(S,ch,k,e)},
    step:function(C){if(!S)return;var n=performance.now(),dt=Math.min(.25,Math.max(0,(n-S.last)/1000)),s=S;s.last=n;if(s.salon){if(s.attend&&!s.fini)envoie(s);if(s.mot==='mots')s.cars.forEach(function(c){if(c.me)c.i=s.i;ressort(c,c.i,dt,14)})}C._dt=dt;pas(s,dt);if(HO)hotePas(C)},
    draw:function(C,dt){if(panneau==='menu'||panneau==='niveaux')return;peint(S,C.g,dt)}});
  PP.frappe={jouer:function(n){jouerNiveau(CC,n)},etat:function(){return S},hote:function(){return HO},apercu:apercu,peint:peint,pas:pas,robot:robot,tape:tape,niveau:niveau,mot:mot,note:note,DN:DN};
})();

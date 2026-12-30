/* Pixel Pause — jeux arcade, lot 3 : Course de frappe, Quiz, Memory, Démineur, Pong néon */
(function(){
  'use strict';
  var sfx=PP.sfx,ag=PP.ag,esc=PP.esc,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff',GRN='#3fe09a';

  /* ================= COURSE DE FRAPPE =================
     v2 (déc. 2026) : plus de boutons au-dessus du jeu. Au lancement, un menu dans l'écran du jeu :
     Contre l'ordi (course contre 3 voitures), Chrono (60 s), Pluie de mots (survie), 2 joueurs (chacun son tour,
     le 2e court contre le fantôme du 1er), puis 4 difficultés. En salon, le mode « online » se lance tout seul :
     tout le salon tape la même phrase. Visuel : piste qui défile, feu de départ, étincelles, combo, confettis. */
  (function(){
    /* textes tapables sur tous les claviers : pas d'accent circonflexe ni de caractère spécial,
       et une lettre sans accent est acceptée à la place d'une lettre accentuée (e pour é, a pour à…) */
    function nd(s){try{return String(s).normalize('NFD').replace(/[̀-ͯ]/g,'')}catch(e){return s}}
    function clean(t){return t.replace(/[âäêëîïôöûü]/g,function(c){return nd(c)}).replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[’‘]/g,'\'').replace(/[«»“”]/g,'"').replace(/[–—]/g,'-').replace(/…/g,'...').replace(/ | /g,' ').replace(/ +/g,' ')}
    var PH=[
      ['le chat dort sur le canape du salon','il fait beau ce matin en ville','on joue au foot dans la cour','ma soeur mange une pomme verte','le bus passe devant la gare','je lis un livre dans mon lit','le chien court vite dans le parc','nous allons a la plage demain','papa fait des crepes le dimanche','la lune brille dans le ciel noir','mon ami a un velo tout neuf','le train part dans dix minutes'],
      ['Le renard brun saute par-dessus le chien paresseux qui dort au soleil.','Un petit café en terrasse, et la journée commence enfin du bon pied.','Les vacances arrivent vite quand on prépare déjà la prochaine sortie entre potes.','Il pleut sur Paris mais la tour Eiffel brille toujours le soir.','Ne remets jamais à demain ce que tu peux jouer aujourd\'hui.','Le train de nuit file à travers les montagnes sous un ciel étoilé.','Mon chat préfère dormir sur le clavier plutôt que dans son panier.','On a mangé une pizza géante et on a regardé un film jusqu\'à minuit.','La mer était calme et les bateaux rentraient lentement au port.','Celui qui tape le plus vite gagne une glace à la vanille.','Le gardien a plongé du mauvais côté et le ballon est entré.','Au marché, les tomates rouges sentaient bon le soleil du sud.','Un robot poli dit toujours bonjour avant de passer l\'aspirateur.','Le vélo grince un peu mais il roule encore très bien en ville.','Trois zombies dansent la salsa au milieu du bunker abandonné.'],
      ['Le 14 juillet, 3 feux d\'artifice ont illuminé le ciel de Marseille !','Attention : le TGV de 18h42 partira du quai B, voiture 7.','Combien de pizzas faut-il pour 12 joueurs affamés ? Au moins 5.','En 1998, la France a gagné la Coupe du monde 3 à 0 contre le Brésil.','Mot de passe trop simple ? Ajoute des chiffres, des MAJUSCULES et des signes !','Le robot R2 a parcouru 250 mètres en 4 minutes, record battu.','Rendez-vous samedi à 15h30 devant le cinéma, salle 4, rang F.','Le serveur Debian redémarre : patiente 30 secondes, puis reconnecte-toi.','Quatre-vingt-dix-neuf zombies ? Facile : il reste 2 grenades et 1 pizza.','Au marathon de Paris, Lina a couru 42 km en 3 h 15 min, bravo !']];
    /* site dans une autre langue que le français : phrases et mots anglais (en salon, c'est le chef qui envoie le texte) */
    var ENG=PP.lang&&PP.lang!=='fr';
    if(ENG)PH=[
      ['the cat sleeps on the sofa','it is a sunny day in town','we play soccer in the yard','my sister eats a green apple','the bus stops near the station','i read a book in my bed','the dog runs fast in the park','we go to the beach tomorrow','dad makes pancakes on sunday','the moon shines in the dark sky','my friend has a brand new bike','the train leaves in ten minutes'],
      ['The quick brown fox jumps over the lazy dog sleeping in the sun.','A small coffee on the terrace, and the day finally starts off right.','Holidays come fast when you are already planning the next trip with friends.','It is raining in London but the lights on the bridge still shine at night.','Never put off until tomorrow what you can play today.','The night train crosses the mountains under a sky full of stars.','My cat would rather sleep on the keyboard than in its basket.','We ate a giant pizza and watched a movie until midnight.','The sea was calm and the boats were slowly coming back to the harbor.','Whoever types the fastest wins a vanilla ice cream.','The goalkeeper dived the wrong way and the ball went in.','A polite robot always says hello before it starts to vacuum.','The bike squeaks a little but it still rides very well in town.','Three zombies are dancing the salsa inside the abandoned bunker.'],
      ['On July 4, 3 fireworks shows lit up the sky over Chicago!','Warning: the 6:42 train will leave from platform B, car 7.','How many pizzas do you need for 12 hungry players? At least 5.','In 1969, Apollo 11 landed on the Moon after a 4 day trip.','Password too simple? Add numbers, CAPITAL letters and symbols!','The R2 robot covered 250 meters in 4 minutes, a new record.','Meet me on Saturday at 3:30 in front of the cinema, room 4, row F.','The Debian server is restarting: wait 30 seconds, then log in again.','Ninety-nine zombies? Easy: we still have 2 grenades and 1 pizza.','At the Boston marathon, Lina ran 26 miles in 3 h 15 min, well done!']];
    PH=PH.map(function(l){return l.map(clean)});
    var W=[
      'chat chien pain lait mer ciel vent nuit jour jeu but pomme lune sol main pied bus train ami rire vite bleu rouge vert noir blanc porte table livre sac velo route parc foot roi lion loup ours rat fil sel riz eau feu kiwi miel nez dos cou bras jupe gant lit four tapis'.split(' '),
      'maison voiture jardin musique cuisine école soleil nuage montagne rivière manette clavier écran souris console joueur victoire équipe ballon stade tennis basket guitare piano bateau avion fusée planète étoile dragon château chevalier trésor pirate vacances chocolat fromage cerise'.split(' '),
      'ordinateur bibliothèque champignon extraordinaire hélicoptère développeur imprimante téléphone parapluie gymnastique cybersécurité serveur réseau navigateur algorithme dinosaure kangourou crocodile astronaute spectaculaire vertigineux incroyable mystérieux électricité aventurier marmelade trampoline'.split(' ')];
    if(ENG)W=[
      'cat dog bread milk sea sky wind night day game goal apple moon sun hand foot bus train friend laugh fast blue red green black white door table book bag bike road park ball king lion wolf bear rat wire salt rice water fire kiwi honey nose back neck arm skirt glove bed four rug'.split(' '),
      'house garden music kitchen school cloud mountain river gamepad keyboard screen mouse console player victory team balloon stadium tennis basket guitar piano boat plane rocket planet star dragon castle knight treasure pirate holiday chocolate cheese cherry window summer winter forest'.split(' '),
      'computer library mushroom extraordinary helicopter developer printer telephone umbrella gymnastics cybersecurity server network browser algorithm dinosaur kangaroo crocodile astronaut spectacular breathtaking incredible mysterious electricity adventurer marmalade trampoline butterfly refrigerator championship'.split(' ')];
    W=W.map(function(l){return l.map(clean)});
    if(ENG&&window.PP_LANGUE)PP_LANGUE.libre(PH.concat(W).map(function(l){return l.concat(l.join(' ').split(' '))}));
    function rnd(a){return a[Math.random()*a.length|0]}
    function pickTxt(d){return rnd(PH[Math.min(2,d==null?1:d)])}
    function wordPool(d){return d<=0?W[0]:d===1?W[0].concat(W[1]):d===2?W[1].concat(W[2]):W[2].concat(W[1])}
    function fancy(w,d){if(d<2)return w;if(Math.random()<.22)w=w[0].toUpperCase()+w.slice(1);if(Math.random()<.14)w+=rnd([',','.','!','?',' :']);if(d>2&&Math.random()<.12)w=String(10+Math.random()*990|0);return w}
    function chronoTxt(d){var p=wordPool(d),a=[];for(var i=0;i<90;i++)a.push(fancy(rnd(p),d));return a.join(' ')}
    var INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff',GRN='#3fe09a';
    var CARS=['#e2361b','#3fa9ff','#3fe09a','#f3c623','#b072e0','#ff8a3d','#f1ece2','#2fa3a3'];
    var DN=['Facile','Normal','Difficile','Extrême'];
    var BOTS=[[16,22,28],[28,42,58],[45,62,78],[66,84,102]],BOTN=['Turbo','Flash','Nitro'];
    var PL=[{v:26,sp:2.7,life:3},{v:36,sp:2.15,life:3},{v:46,sp:1.8,life:3},{v:58,sp:1.45,life:3}];
    var S,DIF=+(PP.store('ty-dif')||1)||1,picked=false;if(DIF<0||DIF>3)DIF=1;
    function eq(ch,want){return ch===want||nd(ch)===nd(want)||(want==='\''&&(ch==='’'||ch==='‘'))}

    /* ---------- état d'une course (tous les modes à phrase) ---------- */
    function newRace(txt,bots){S.txt=txt;S.i=0;S.err=0;S.t0=0;S.done=false;S.cd=3.4;S.lastCd=5;S.goT=0;S.bad=0;S.shake=0;S.lay=null;S.ended=false;S.endT=0;S.fin=[];S.prog={};S.myW=0;S.combo=0;S.bestCombo=0;S.fx=[];S.scroll=0;S.left=0;S.rec=[];
      S.racers=[{n:S.meName||'Toi',p:0,me:true,c:CARS[0],w:0}];
      if(bots)BOTS[DIF].forEach(function(w,k){S.racers.push({n:BOTN[k],p:0,wpm:w*(.92+Math.random()*.16),c:CARS[k+1],w:0,f:1,ft:0})})}
    /* salon : une voiture par joueur, toujours la même couleur et la même ligne pour tout le monde. On garde le même objet
       d'une image à l'autre pour que la voiture glisse au lieu de sauter. */
    function onlineCars(C){var me=S.racers[0],myId=C.net.me.id,L=S.lanes=S.lanes||{};
      C.net.players.forEach(function(p,i){if(p.id===myId){me.c=CARS[i%8];L[myId]=me;me.o=i;return}var r=L[p.id]=L[p.id]||{id:p.id,n:p.name,p:0,w:0,dp:0};r.c=CARS[i%8];r.o=i});
      Object.keys(S.prog).forEach(function(id){var r=L[id],q=S.prog[id];if(!r||id===myId)return;r.n=q.n;r.p=Math.max(r.p,q.p||0);r.w=q.w||0});
      S.racers=[me].concat(Object.keys(L).filter(function(id){return id!==myId&&C.net.players.some(function(p){return p.id===id})}).map(function(id){return L[id]}).sort(function(a,b){return a.o-b.o}))}
    function el(){return S.t0?(performance.now()-S.t0)/1000:0}
    function wpm(){var t=el()/60;return t>0.005?Math.round(S.i/5/t):0}
    function acc(){return Math.round(100*S.i/Math.max(1,S.i+S.err))}
    function launch(C){var t=pickTxt(1);S.rd=(S.rd||0)+1;C.net.all({t:'ty-go',txt:t,rd:S.rd})}
    function resHtml(fin,meN){var md=['🥇','🥈','🥉'];return '<div style="text-align:left;display:inline-block;min-width:240px">'+fin.map(function(f,i){var me=f.n===meN;return '<div style="padding:3px 0;'+(me?'font-weight:700':'')+'">'+(f.w!=null?(md[i]||(i+1)+'.'):'⏳')+' '+PP.esc(f.n)+(me?' (toi)':'')+' · '+(f.w!=null?'<b>'+f.w+'</b> mots/min':Math.round(f.p*100)+' %')+'</div>'}).join('')+'</div>'}
    function stars(w){var n=w>=70?3:w>=45?2:w>=25?1:0;return '<span style="font-size:26px;letter-spacing:4px">'+'★★★'.slice(0,n)+'<span style="opacity:.25">'+'★★★'.slice(n)+'</span></span>'}
    function grade(w){return w>=90?'Doigts de feu':w>=70?'Pro du clavier':w>=45?'Rapide':w>=25?'Bien parti':'Continue de t\'entraîner'}
    function confetti(n,x,y){for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,v=120+Math.random()*320;S.fx.push({k:'c',x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-200,l:1.6+Math.random(),c:rnd(CARS),r:Math.random()*6,s:4+Math.random()*4})}}
    function floatTxt(t,x,y,c){S.fx.push({k:'t',t:t,x:x,y:y,vx:0,vy:-60,l:1.1,c:c||YEL})}

    /* ---------- menu dans l'écran du jeu ---------- */
    var css=document.createElement('style');css.textContent='#v-typing .ag-modes{display:none!important}#typing-msg .mm-menu{max-width:700px}'+
      '.ty-dots{display:flex;gap:4px;margin-top:6px}.ty-dots i{width:10px;height:10px;border:2px solid #141210;border-radius:50%;display:block}.ty-dots i.on{background:#e2361b}';
    document.head.appendChild(css);
    var MAIN=[['@solo','Contre l\'ordi','Course contre 3 voitures'],['@chrono','Chrono','60 secondes, un max de mots'],['@pluie','Pluie de mots','Tape les mots avant qu\'ils tombent'],['@duel','2 joueurs','Chacun son tour, même clavier']];
    var DD={solo:['Phrases courtes, voitures lentes','Les phrases classiques','Majuscules, chiffres, voitures rapides','Voitures fusées, une faute = retour au début du mot'],
      chrono:['Petits mots simples','Mots de tous les jours','Mots longs, majuscules, ponctuation','Une faute = retour au début du mot'],
      pluie:['Mots courts, ils tombent lentement','Ça accélère vite','Mots longs, pluie serrée','Un déluge de mots très longs'],
      duel:['Phrases courtes','Phrases classiques','Majuscules et chiffres','Une faute = retour au début du mot']};
    var MT={solo:'Contre l\'ordi',chrono:'Chrono 60 s',pluie:'Pluie de mots',duel:'2 joueurs'};
    function dots(n){var s='<span class="ty-dots">';for(var i=0;i<4;i++)s+='<i'+(i<=n?' class="on"':'')+'></i>';return s+'</span>'}
    function menu(C,step){step=step||'';picked=false;C.stop();if(S){S.ph='menu';S.tok=(S.tok||0)+1}
      var items=step?DD[step].map(function(t,i){return [step+':'+i,DN[i],t+dots(i)]}):MAIN;
      C.over(step?MT[step]:'Course de frappe',step?'Choisis la difficulté':'Choisis ton mode de jeu',false);
      var box=PP.$('typing-msg');box.innerHTML=(step?'Choisis la difficulté':'Choisis ton mode de jeu')+'<span class="mm-menu">'+items.map(function(b){return '<button type="button" class="mm-b'+(step&&+b[0].split(':')[1]===DIF?' ty-last':'')+'" data-m="'+b[0]+'"><b>'+b[1]+'</b><i>'+b[2]+'</i></button>'}).join('')+'</span>'+(step?'<button type="button" class="mm-link ty-back">← Retour</button>':'');
      box.querySelectorAll('.mm-b').forEach(function(b){b.addEventListener('click',function(){var m=b.dataset.m;sfx.play('ui');if(m[0]==='@')menu(C,m.slice(1));else{var p=m.split(':');pick(C,p[0],+p[1])}})});
      var bk=box.querySelector('.ty-back');if(bk)bk.addEventListener('click',function(){menu(C)});
      var f=box.querySelector('.ty-last')||box.querySelector('.mm-b');if(f)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},30)}
    function pick(C,m,d){DIF=d;PP.store('ty-dif',d);picked=true;
      document.querySelectorAll('#v-typing .ag-modes .mode').forEach(function(x){x.classList.toggle('on',x.dataset.m===m)});
      C.mode=m;C.running=false;C.d.setup(C);C.loop();if(m!=='duel'){C.d.start(C);C.go()}}
    function ov(C,t,msg,btn,cb){C.over(t,msg+'<br><button type="button" class="mm-link ty-tomenu">← Changer de mode</button>',btn,cb);
      var b=PP.$('typing-msg').querySelector('.ty-tomenu');if(b)b.addEventListener('click',function(){menu(C)})}
    document.addEventListener('pp-go',function(e){if(e.detail!=='typing')picked=false});
    function recKey(C){return C.mode==='solo'&&DIF===1?'wpm':C.mode+'-'+DIF}

    /* ---------- fins de partie ---------- */
    function finish(C){S.done=true;var w=wpm(),a=acc();S.myW=w;S.racers[0].p=1;sfx.play('win');confetti(70,480,200);
      if(C.mode==='online'){C.net.send({t:'ty-done',w:w,a:a});C.pop(w+' MOTS/MIN','#3fe09a','56px');return}
      if(C.mode==='duel')return duelDone(C,w,a);
      var place=1+S.racers.filter(function(r){return !r.me&&r.p>=1}).length;if(place===1)C.win();var nb=C.best(recKey(C),w);if(recKey(C)!=='wpm')C.best('wpm',w);C.stop();
      ov(C,place===1?'1er ! 🏆':place+'e',stars(w)+'<br><b>'+w+'</b> mots/min · précision '+a+' % · meilleur combo '+S.bestCombo+'<br>'+grade(w)+' · '+DN[DIF]+(nb?' · <b style="color:#3fe09a">nouveau record !</b>':''),'Nouvelle course')}
    function chronoEnd(C){S.done=true;C.stop();var w=Math.round(S.i/5/(60/60)),a=acc();S.myW=w;sfx.play('win');confetti(60,480,160);
      var nb=C.best(recKey(C),w);C.best('wpm',w);
      ov(C,'Temps écoulé !',stars(w)+'<br><b>'+w+'</b> mots/min · '+S.words+' mots justes · précision '+a+' %<br>'+grade(w)+' · '+DN[DIF]+(nb?' · <b style="color:#3fe09a">nouveau record !</b>':'')+'<br>Record : <b>'+(C.best(recKey(C))||w)+'</b> mots/min','Rejouer')}
    function pluieEnd(C){S.done=true;C.stop();sfx.play('lose');C.shake(10);var nb=C.best(recKey(C),S.score);
      ov(C,'Plus de vies !','<b>'+S.score+'</b> points · '+S.words+' mots détruits · niveau '+S.lvl+(nb?' · <b style="color:#3fe09a">nouveau record !</b>':'')+'<br>Record '+DN[DIF]+' : <b>'+(C.best(recKey(C))||S.score)+'</b> points','Rejouer')}
    function endOnline(C){if(S.ended)return;S.ended=true;var fin=S.fin.slice();
      C.net.players.forEach(function(p){if(!fin.some(function(f){return f.id===p.id})){var q=S.prog[p.id];fin.push({id:p.id,n:p.name,p:q?q.p:0})}});
      C.net.all({t:'ty-end',fin:fin,rd:S.rd})}

    /* ---------- 2 joueurs : même phrase, chacun son tour, le 2e court contre le fantôme du 1er ---------- */
    function duelNew(){S.du={sc:[0,0],rd:1,res:[],ghost:null}}
    function duelRound(C){var D=S.du;D.txt=pickTxt(DIF);D.res=[];D.ghost=null;D.order=D.rd%2?[0,1]:[1,0];D.k=0;
      ov(C,'Manche '+D.rd,'<b>J1 '+D.sc[0]+' – '+D.sc[1]+' J2</b> · le premier à 2 manches gagne.<br>Les deux tapent la même phrase, chacun son tour. Le plus rapide gagne la manche (les fautes coûtent des points).','J'+(D.order[0]+1)+', à toi !',function(){duelTurn(C)})}
    function duelTurn(C){var D=S.du,p=D.order[D.k];S.meName='J'+(p+1);newRace(D.txt,false);S.racers[0].c=CARS[p?1:0];
      if(D.ghost){var q=D.order[0];S.racers.push({n:'J'+(q+1)+' 👻',p:0,c:CARS[q?1:0],w:D.res[q].w,ghost:D.ghost,gh:true})}
      C.go()}
    function duelDone(C,w,a){var D=S.du,p=D.order[D.k],pts=Math.round(w*a/100);D.res[p]={w:w,a:a,pts:pts};C.stop();
      if(D.k===0){D.ghost=S.rec.slice();D.k=1;var o=D.order[1];
        ov(C,'J'+(p+1)+' : '+w+' mots/min','Précision '+a+' % · <b>'+pts+'</b> points.<br>Passe le clavier à J'+(o+1)+' : tu cours contre le fantôme de J'+(p+1)+' !','J'+(o+1)+', à toi !',function(){duelTurn(C)});return}
      var r=D.res,win=r[0].pts===r[1].pts?-1:r[0].pts>r[1].pts?0:1;if(win>=0)D.sc[win]++;
      var tab='J1 : <b>'+r[0].pts+'</b> pts ('+r[0].w+' mots/min, '+r[0].a+' %)<br>J2 : <b>'+r[1].pts+'</b> pts ('+r[1].w+' mots/min, '+r[1].a+' %)';
      C.best('wpm',Math.max(r[0].w,r[1].w));
      if(D.sc[0]>=2||D.sc[1]>=2){var wn=D.sc[0]>=2?1:2;confetti(120,480,200);ov(C,'J'+wn+' gagne le match ! 🏆',tab+'<br>Score final : <b>'+D.sc[0]+' – '+D.sc[1]+'</b>','Revanche',function(){duelNew();duelRound(C)});return}
      D.rd++;ov(C,win<0?'Égalité !':'J'+(win+1)+' gagne la manche',tab+'<br>Score : <b>J1 '+D.sc[0]+' – '+D.sc[1]+' J2</b>','Manche suivante',function(){duelRound(C)})}

    /* ---------- pluie de mots ---------- */
    function pluieNew(){var P=PL[DIF];S.ph='pluie';S.drops=[];S.tgt=null;S.score=0;S.words=0;S.lvl=1;S.life=P.life;S.v=P.v;S.sp=P.sp;S.nextT=.4;S.err=0;S.hits=0;S.fx=[];S.combo=0;S.bestCombo=0;S.done=false;S.cd=3.4;S.lastCd=5;S.goT=0;S.t0=0;S.flash=0;S.shake=0;S.stars=S.stars||mkStars()}
    function mkStars(){var a=[];for(var i=0;i<70;i++)a.push([Math.random()*960,Math.random()*380,Math.random()*1.6+.4,Math.random()*6]);return a}
    function spawn(C){var g=C.g,w=fancy(rnd(wordPool(DIF)),DIF===3?2:0).replace(/ :$/,'');g.font='700 22px "IBM Plex Mono", monospace';var tw=g.measureText(w).width+28,x=20+Math.random()*(920-tw);
      for(var t=0;t<6;t++){var ok=S.drops.every(function(d){return d.y>70||x+tw<d.x-10||x>d.x+d.wd+10});if(ok)break;x=20+Math.random()*(920-tw)}
      S.drops.push({w:w,x:x,y:-30,wd:tw,i:0,vy:S.v*(.85+Math.random()*.3),wob:Math.random()*6,c:rnd(CARS)})}
    function pluieKey(C,ch){var T=S.tgt;
      if(!T){var cand=S.drops.filter(function(d){return !d.dead&&eq(ch,d.w[0])}).sort(function(a,b){return b.y-a.y});T=cand[0];if(T){S.tgt=T;T.i=0}}
      if(T&&eq(ch,T.w[T.i])){T.i++;S.hits++;S.combo++;if(S.combo>S.bestCombo)S.bestCombo=S.combo;sfx.play('tick');sparks(T.x+14+T.i*13.2,T.y,GRN,3);
        if(T.i>=T.w.length){T.dead=true;S.tgt=null;S.words++;var mult=1+Math.floor(S.combo/15),pts=T.w.length*10*mult;S.score+=pts;floatTxt('+'+pts+(mult>1?' x'+mult:''),T.x+T.wd/2,T.y-10,mult>1?YEL:GRN);boom(T);sfx.play('pickup');
          if(S.words%8===0){S.lvl++;S.v*=1.09;S.sp*=.92;floatTxt('NIVEAU '+S.lvl,480,250,YEL);sfx.play('win')}}}
      else{S.err++;S.combo=0;S.bad=.25;sfx.play('lose')}}
    function boom(d){var cx=d.x+d.wd/2,cy=d.y;for(var i=0;i<26;i++){var a=Math.random()*Math.PI*2,v=60+Math.random()*260;S.fx.push({k:'p',x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.7+Math.random()*.4,c:i%3?d.c:YEL,s:3+Math.random()*3})}}
    function sparks(x,y,c,n){for(var i=0;i<n;i++){var a=-Math.PI/2+(Math.random()-.5)*2.2,v=60+Math.random()*120;S.fx.push({k:'p',x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.35+Math.random()*.25,c:c,s:2+Math.random()*2})}}

    PP._ty=function(){return S};
    PP.arcade({id:'typing',
      setup:function(C){var keepStars=S&&S.stars;S={racers:[],txt:'',i:0,rd:0,fx:[],stars:keepStars,ph:'race',meName:'Toi'};newRace(pickTxt(DIF),false);S.cd=0;
        var room=C.mode==='online'&&C.net.inRoom();
        if(!picked&&!room){if(C.mode==='online')C.mode='solo';menu(C);return}
        C.keysText('Tape simplement au clavier · une lettre sans accent marche aussi · sur téléphone, touche la zone sous le jeu');
        if(C.mode==='online'){S.wait=true;S.meName=C.net.me.name||'Toi';C.listen(function(m,from){var H=C.net.isHost;
          if(H&&m.t==='ty-p'){var pl=C.net.players.filter(function(p){return p.id===from})[0];if(pl&&!S.ended){S.prog[from]={n:pl.name,p:m.p,w:m.w||0};C.net.broadcast({t:'ty-all',prog:S.prog,fin:S.fin})}}
          if(H&&m.t==='ty-done'){var pl2=C.net.players.filter(function(p){return p.id===from})[0];if(pl2&&!S.ended&&!S.fin.some(function(f){return f.id===from})){S.fin.push({id:from,n:pl2.name,w:m.w,a:m.a});S.prog[from]={n:pl2.name,p:1,w:m.w};if(!S.endT)S.endT=performance.now();C.net.broadcast({t:'ty-all',prog:S.prog,fin:S.fin})}}
          if(H&&m.t==='ty-again'&&(S.ended||S.wait))launch(C);
          if(m.t==='ty-go'){var rd=m.rd;newRace(m.txt,false);S.rd=rd;S.wait=false;S.lanes={};
            /* toutes les voitures sont sur la ligne dès le départ, même celles qui n'ont encore rien tapé */
            C.net.players.forEach(function(p){S.prog[p.id]={n:p.name,p:0,w:0}});S.racers[0].n=C.net.me.name||'Toi';onlineCars(C);C.hide();C.running=true;C.loop()}
          if(m.t==='ty-all'&&!H){S.prog=m.prog||{};S.fin=m.fin||[];if(S.fin.length&&!S.endT)S.endT=performance.now()}
          if(m.t==='ty-end'){S.ended=true;S.wait=true;C.stop();var meN=C.net.me.name,first=m.fin[0]&&m.fin[0].w!=null?m.fin[0]:null;
            if(first&&first.n===meN){C.win();sfx.play('win')}if(S.myW)C.best('wpm',S.myW);
            ov(C,first?(first.n===meN?'Tu gagnes ! 🏆':first.n+' gagne'):'Course finie',resHtml(m.fin,meN),'Rejouer',function(){if(C.net.isHost)launch(C);else{C.net.send({t:'ty-again'});PP.$('typing-msg').innerHTML+='<br><i>Nouvelle course demandée…</i>'}})}});
          ov(C,'Course de frappe · salon','Tout le salon tape la même phrase. Chaque lettre juste fait avancer ta voiture.<br>Tout le monde peut lancer ou relancer la course.','Lancer',function(){if(C.net.isHost)launch(C);else{C.net.send({t:'ty-again'});PP.$('typing-msg').innerHTML+='<br><i>Départ demandé…</i>'}});return}
        if(C.mode==='duel'){duelNew();duelRound(C);return}
        if(C.mode==='pluie'){pluieNew();S.cd=0;ov(C,'Pluie de mots · '+DN[DIF],'Des mots tombent du ciel : tape-les avant qu\'ils touchent le sol. Tu as '+PL[DIF].life+' vies.<br>Record : <b>'+(C.best(recKey(C))||'—')+'</b> points','Partez !');return}
        if(C.mode==='chrono'){ov(C,'Chrono 60 s · '+DN[DIF],'Tape un maximum de mots en 60 secondes.'+(DIF===3?' Une faute te renvoie au début du mot !':'')+'<br>Record : <b>'+(C.best(recKey(C))||'—')+'</b> mots/min','Partez !');return}
        ov(C,'Contre l\'ordi · '+DN[DIF],'Tape la phrase le plus vite possible : chaque lettre juste fait avancer ta voiture. Une mauvaise lettre te bloque.'+(DIF===3?' En Extrême, une faute te renvoie au début du mot !':'')+'<br>Record : <b>'+(C.best(recKey(C))||'—')+'</b> mots/min','Partez !')},
      start:function(C){S.meName='Toi';
        if(C.mode==='pluie')return pluieNew();
        if(C.mode==='duel'){duelNew();S.du.txt=pickTxt(DIF);S.du.order=[0,1];S.du.k=0;return duelTurn(C)}
        if(C.mode==='chrono'){newRace(chronoTxt(DIF),false);S.ph='chrono';S.words=0;return}
        S.ph='race';newRace(pickTxt(DIF),true)},
      key:function(C,k,d,e){if(!d||!C.running||S.done||S.cd>0)return;
        if(S.ph==='pluie'&&k==='Backspace'){if(S.tgt){S.tgt.i=0;S.tgt=null}return}
        var ch=e.key;if(!ch||ch.length!==1)return;e.preventDefault();
        if(S.ph==='pluie')return pluieKey(C,ch);
        var want=S.txt[S.i];
        if(eq(ch,want)){S.i++;S.combo++;if(S.combo>S.bestCombo)S.bestCombo=S.combo;sfx.play('tick');
          var P=S.pos&&S.pos[S.i-1];if(P&&S.box)sparks(P[0]+P[2]/2,S.box.ty+P[1]-S.scroll-8,S.combo>=30?YEL:GRN,S.combo>=30?4:2);
          if(S.combo===25||S.combo===50||S.combo%100===0){floatTxt('🔥 '+S.combo+' sans faute',S.box?S.box.x+S.box.w-120:800,S.box?S.box.y+8:300,YEL);sfx.play('pickup')}
          if(S.ph==='chrono'&&(want===' '||S.i>=S.txt.length))S.words++;
          if(C.mode==='online')C.net.send({t:'ty-p',p:S.i/S.txt.length,w:wpm()});
          if(S.i>=S.txt.length){if(S.ph==='chrono'){S.txt+=' '+chronoTxt(DIF);S.lay=null}else finish(C)}}
        else{S.err++;S.combo=0;S.bad=.3;S.shake=.18;sfx.play('lose');
          if(DIF===3&&C.mode!=='online'){var ws=S.i;while(ws>0&&S.txt[ws-1]!==' ')ws--;if(ws<S.i){S.i=ws;floatTxt('Retour au début du mot !',S.box?S.box.x+S.box.w/2:480,S.box?S.box.y+10:300,RED);if(C.mode==='online')C.net.send({t:'ty-p',p:S.i/S.txt.length,w:wpm()})}}}},
      step:function(C,dt){
        if(S.cd>0){S.cd-=dt;var n=Math.ceil(S.cd);if(n!==S.lastCd&&n>0&&n<=3){S.lastCd=n;sfx.play('tick')}if(S.cd<=0){S.cd=0;S.t0=performance.now();S.goT=.8;sfx.play('go')}}
        if(S.ph==='pluie'){if(!S.t0)return;
          S.nextT-=dt;if(S.nextT<=0){spawn(C);S.nextT=S.sp*(.8+Math.random()*.4)}
          S.drops.forEach(function(d){if(d.dead)return;d.y+=d.vy*dt*(d===S.tgt?.85:1);if(d.y>478){d.dead=true;if(S.tgt===d)S.tgt=null;S.life--;S.combo=0;S.flash=.4;S.shake=.3;C.shake(8);sfx.play('lose');
            for(var i=0;i<14;i++)S.fx.push({k:'p',x:d.x+d.wd/2,y:480,vx:(Math.random()-.5)*300,vy:-Math.random()*200,l:.6,c:RED,s:3})}});
          S.drops=S.drops.filter(function(d){return !d.dead});
          if(S.life<=0&&!S.done)pluieEnd(C);
          C.hud('<span>Score <b>'+S.score+'</b></span><span>Niveau <b>'+S.lvl+'</b></span><span>Vies <b>'+'❤'.repeat(Math.max(0,S.life))+'</b></span><span>Combo <b>'+S.combo+'</b></span>');return}
        var me=S.racers[0];me.p=S.i/Math.max(1,S.txt.length);me.w=S.done?S.myW:wpm();
        if(S.t0&&!S.done&&S.ph!=='chrono')S.rec.push([el(),me.p]);
        if(S.ph==='chrono'&&S.t0&&!S.done){S.left=Math.max(0,60-el());if(S.left<=0)chronoEnd(C)}
        if(C.mode==='solo'&&S.t0){S.racers.forEach(function(r){if(r.me||r.p>=1)return;r.ft-=dt;if(r.ft<=0){var z=Math.random();r.f=z<.08?.15:.65+Math.random()*.7;r.ft=z<.08?.35:.5+Math.random()*1.1}
          var was=r.p;r.p=Math.min(1,r.p+r.wpm*5/60*r.f*dt/S.txt.length);r.w=Math.round(r.wpm*r.f);if(was<1&&r.p>=1){confetti(16,880,40);sfx.play('pickup')}})}
        S.racers.forEach(function(r){if(r.gh&&S.t0){var t=el(),G=r.ghost,j=0;while(j<G.length-1&&G[j+1][0]<=t)j++;r.p=G.length?(t>=G[G.length-1][0]?1:G[j][1]):0}});
        if(C.mode==='online'){onlineCars(C);
          if(C.net.isHost&&!S.ended&&!S.wait){var pl=C.net.players,all=pl.length&&pl.every(function(p){return S.fin.some(function(f){return f.id===p.id})});
            if(all||(S.endT&&performance.now()-S.endT>20000))endOnline(C)}}
        S.racers.forEach(function(r){r.dp=r.dp==null?r.p:r.dp+(r.p-r.dp)*Math.min(1,dt*8)});
        
        S.cam=(S.cam||0)+(S.t0&&!S.done?40+me.w*5:0)*dt;
        C.hud(S.ph==='chrono'?'<span>Temps <b>'+Math.ceil(S.left||60)+'</b> s</span><span>Vitesse <b>'+me.w+'</b> mots/min</span><span>Mots <b>'+(S.words||0)+'</b></span><span>Précision <b>'+acc()+'</b> %</span>'
          :(C.mode==='duel'&&S.du?'<span><b>J1 '+S.du.sc[0]+' – '+S.du.sc[1]+' J2</b></span><span>Manche <b>'+S.du.rd+'</b></span>':'')+'<span>Vitesse <b>'+me.w+'</b> mots/min</span><span>Précision <b>'+acc()+'</b> %</span><span>Combo <b>'+S.combo+'</b></span>')},
      draw:function(C,dt){var g=C.g,T=performance.now()/1000;dt=dt||0;
        /* effets et minuteries visuelles : aussi derrière l'écran de fin, pour que rien ne reste figé */
        S.bad=Math.max(0,(S.bad||0)-dt);S.shake=Math.max(0,(S.shake||0)-dt);S.flash=Math.max(0,(S.flash||0)-dt);S.goT=Math.max(0,(S.goT||0)-dt);stepFx(dt);
        if(S.ph==='menu'||!S.racers.length){drawMenuBg(g,T);return}
        if(S.ph==='pluie'){drawPluie(C,g,T);drawFx(g);drawLight(g);return}
        var bg=g.createLinearGradient(0,0,0,540);bg.addColorStop(0,'#1d1916');bg.addColorStop(1,'#0e0c0a');g.fillStyle=bg;g.fillRect(0,0,960,540);
        var sh=S.shake>0?Math.sin(T*90)*4*S.shake/.18:0;g.save();g.translate(sh,0);
        var by;if(S.ph==='chrono')by=drawChrono(g,T);else by=drawTrack(C,g,T);
        drawText(g,T,40,by,880,540-by-16,S.ph==='chrono'?3:0);
        g.restore();drawFx(g);drawLight(g);
        if(C.mode==='online'&&S.done&&!S.ended){g.fillStyle='rgba(15,13,11,.82)';ag.rr(g,290,80,380,72,14);g.fill();ag.mono(g,'Arrivé ! '+S.myW+' mots/min',480,104,18,GRN);
          var tot=C.net.players.length,dn=S.fin.length,left=S.endT?Math.max(0,20-Math.floor((performance.now()-S.endT)/1000)):20;ag.mono(g,'En attente des autres · '+dn+'/'+tot+' · fin dans '+left+' s',480,132,12,CR)}}});

    /* ---------- dessin ---------- */
    function stepFx(dt){if(!S.fx)return;S.fx.forEach(function(p){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k!=='t')p.vy+=(p.k==='c'?420:500)*dt;if(p.k==='c'){p.vx*=.99;p.r+=dt*8}});S.fx=S.fx.filter(function(p){return p.l>0})}
    function drawFx(g){(S.fx||[]).forEach(function(p){g.globalAlpha=Math.max(0,Math.min(1,p.l*2));
      if(p.k==='t'){ag.txt(g,p.t,p.x,p.y,26,p.c)}
      else if(p.k==='c'){g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore()}
      else{g.fillStyle=p.c;g.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}});g.globalAlpha=1}
    /* feu de départ : 3 lampes rouges qui s'allument, puis tout passe au vert */
    function drawLight(g){if(!(S.cd>0)&&!(S.goT>0))return;var on=S.cd>0?Math.min(3,4-Math.ceil(S.cd)):3,go=!(S.cd>0);
      if(S.cd>0){g.fillStyle='rgba(10,9,8,.45)';g.fillRect(0,0,960,540)}
      var x=480-105,y=150,a=go?Math.min(1,S.goT/.3):1;g.globalAlpha=a;g.fillStyle='#141210';ag.rr(g,x,y,210,84,18);g.fill();g.strokeStyle='#3a342e';g.lineWidth=4;ag.rr(g,x,y,210,84,18);g.stroke();
      for(var i=0;i<3;i++){var lit=go||i<on,c=go?GRN:RED;g.fillStyle=lit?c:'#2a2420';g.beginPath();g.arc(x+45+i*60,y+42,24,0,7);g.fill();
        if(lit){g.save();g.shadowColor=c;g.shadowBlur=28;g.beginPath();g.arc(x+45+i*60,y+42,18,0,7);g.fill();g.restore();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x+38+i*60,y+34,6,0,7);g.fill()}}
      if(go)ag.txt(g,'GO !',480,y+130,70,GRN);else ag.mono(g,'Prépare tes doigts…',480,y+120,16,CR);g.globalAlpha=1}
    function drawMenuBg(g,T){var bg=g.createLinearGradient(0,0,0,540);bg.addColorStop(0,'#1d1916');bg.addColorStop(1,'#0e0c0a');g.fillStyle=bg;g.fillRect(0,0,960,540);
      g.font='700 22px "IBM Plex Mono", monospace';g.textAlign='center';g.textBaseline='middle';var L='azertyuiopqsdfghjklmwxcvbn';
      for(var i=0;i<26;i++){var x=(i*97+T*30*(1+i%3))%1040-40,y=(i*61)%540;g.fillStyle='rgba(241,236,226,'+(.05+.05*(i%3))+')';g.fillText(L[i],x,y)}}
    function car(g,r,i,cx,cy,s,T,mv){g.save();g.translate(cx,cy+(mv?Math.sin(T*30+i)*.7:0));g.scale(s,s);if(r.gh)g.globalAlpha=.45;
      if(mv){g.fillStyle='rgba(241,236,226,.2)';for(var l=0;l<3;l++)g.fillRect(-50-l*12-(T*140%12),-8+l*7,18,2);
        for(var q=0;q<3;q++){var ph=(T*3+q/3+i*.37)%1;g.fillStyle='rgba(200,190,175,'+(.35*(1-ph))+')';g.beginPath();g.arc(-32-ph*30,6-ph*8,3+ph*6,0,7);g.fill()}}
      g.fillStyle='rgba(0,0,0,.35)';ag.rr(g,-28,6,58,9,4);g.fill();
      var bd=g.createLinearGradient(0,-12,0,10);bd.addColorStop(0,'rgba(255,255,255,.25)');bd.addColorStop(1,'rgba(0,0,0,.35)');
      g.fillStyle=r.c;ag.rr(g,-28,-8,56,18,7);g.fill();g.fillStyle=bd;ag.rr(g,-28,-8,56,18,7);g.fill();
      g.fillStyle=r.c;ag.rr(g,-14,-17,26,12,6);g.fill();g.fillStyle='rgba(170,220,255,.8)';ag.rr(g,-9,-15,17,8,3);g.fill();
      g.fillStyle='#fff8';g.fillRect(-24,-5,48,2);g.fillStyle='#ffe58a';g.fillRect(25,-4,3,4);g.fillStyle='#ff4a3a';g.fillRect(-28,-4,3,4);
      if(r.me&&mv){g.save();g.shadowColor='#ffe58a';g.shadowBlur=14;g.fillStyle='rgba(255,229,138,.25)';g.beginPath();g.moveTo(28,-4);g.lineTo(70,-14);g.lineTo(70,8);g.closePath();g.fill();g.restore()}
      var rot=mv?T*20:0;[-15,15].forEach(function(wx){g.fillStyle='#111';g.beginPath();g.arc(wx,10,6,0,7);g.fill();g.strokeStyle='#888';g.lineWidth=1.6;g.beginPath();g.moveTo(wx+Math.cos(rot)*4,10+Math.sin(rot)*4);g.lineTo(wx-Math.cos(rot)*4,10-Math.sin(rot)*4);g.stroke()});
      g.restore()}
    function drawTrack(C,g,T){var n=Math.max(1,S.racers.length),top=16,H=Math.min(232,Math.max(120,n*58)),lh=H/n,X0=150,X1=880,cam=S.cam||0;
      /* décor qui défile : immeubles au loin */
      g.save();ag.rr(g,18,top-8,924,H+16,14);g.clip();
      g.fillStyle='#24201c';g.fillRect(18,top-8,924,H+16);
      for(var b=0;b<26;b++){var bw=40+(b*37)%50,bh=20+(b*53)%60,bx=((b*61-cam*.25)%1100+1100)%1100-80;g.fillStyle='rgba(60,52,44,.5)';g.fillRect(bx,top-8,bw,bh)}
      S.racers.forEach(function(r,i){var y=top+i*lh,cy=y+lh/2;
        g.fillStyle=i%2?'#2f2c28':'#35312c';g.fillRect(24,y+2,912,lh-4);
        g.fillStyle='rgba(241,236,226,.28)';for(var x=-((cam)%40);x<960;x+=40)g.fillRect(x,y+lh-3,20,2);
        if(r.me){g.fillStyle='rgba(226,54,27,.10)';g.fillRect(24,y+2,912,lh-4)}
        /* étiquette */
        g.fillStyle=r.me?'rgba(226,54,27,.4)':'rgba(0,0,0,.35)';ag.rr(g,30,y+6,112,lh-12,8);g.fill();g.fillStyle=r.c;g.fillRect(30,y+6,4,lh-12);
        ag.mono(g,String(r.n).slice(0,11),40,cy-(lh>36?8:0),12,r.me?'#fff':CR,'left');if(lh>36)ag.mono(g,(r.w||0)+' mpm',40,cy+9,10,'rgba(241,236,226,.6)','left');
        /* ligne d'arrivée */
        for(var q=0;q<Math.ceil(lh/8);q++){g.fillStyle=q%2?'#f1ece2':'#141210';g.fillRect(X1,y+q*8,8,Math.min(8,lh-q*8));g.fillStyle=q%2?'#141210':'#f1ece2';g.fillRect(X1+8,y+q*8,8,Math.min(8,lh-q*8))}
        g.fillStyle='rgba(241,236,226,.5)';g.fillRect(X0-2,y+5,3,lh-10);
        var s=Math.min(1.1,(lh-8)/34),cx=X0+18+(r.dp||0)*(X1-X0-34),mv=S.t0&&!S.done&&r.p<1&&(r.p>0||r.me)&&C.running;
        car(g,r,i,cx,cy,s,T,mv);
        if(r.p>=1){var wave=Math.sin(T*8+i);ag.txt(g,'🏁',X1+40,cy+wave*2,20,CR)}});
      g.restore();
      g.strokeStyle='#141210';g.lineWidth=3;ag.rr(g,18,top-8,924,H+16,14);g.stroke();
      /* barre de progression + compteur */
      var me=S.racers[0],py=top+H+24;g.fillStyle='#24201c';ag.rr(g,40,py,700,10,5);g.fill();
      var pg=g.createLinearGradient(40,0,740,0);pg.addColorStop(0,RED);pg.addColorStop(1,YEL);g.fillStyle=pg;ag.rr(g,40,py,Math.max(10,700*me.p),10,5);g.fill();
      ag.mono(g,Math.round(me.p*100)+' %',750,py+5,12,CR,'left');
      gauge(g,880,py+24,22,me.w||0,140);
      return py+44}
    function gauge(g,cx,cy,R,v,max){var a0=Math.PI*.85,a1=Math.PI*2.15,f=Math.min(1,v/max);g.lineCap='round';
      g.strokeStyle='#2b2723';g.lineWidth=R*.22;g.beginPath();g.arc(cx,cy,R,a0,a1);g.stroke();
      var gr=g.createLinearGradient(cx-R,0,cx+R,0);gr.addColorStop(0,GRN);gr.addColorStop(.6,YEL);gr.addColorStop(1,RED);g.strokeStyle=gr;g.beginPath();g.arc(cx,cy,R,a0,a0+(a1-a0)*f);g.stroke();g.lineCap='butt';
      var na=a0+(a1-a0)*f;g.strokeStyle=CR;g.lineWidth=Math.max(2,R*.06);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(na)*R*.8,cy+Math.sin(na)*R*.8);g.stroke();g.fillStyle=CR;g.beginPath();g.arc(cx,cy,R*.1,0,7);g.fill();
      ag.mono(g,String(v),cx,cy+R*.5,Math.max(10,R*.32),CR)}
    function drawChrono(g,T){var left=S.t0?S.left:60,me=S.racers[0],f=left/60;
      /* route en perspective qui défile */
      g.save();ag.rr(g,18,10,924,236,14);g.clip();var sky=g.createLinearGradient(0,10,0,246);sky.addColorStop(0,'#2a2018');sky.addColorStop(1,'#141110');g.fillStyle=sky;g.fillRect(18,10,924,236);
      g.fillStyle='#24201c';g.beginPath();g.moveTo(430,120);g.lineTo(530,120);g.lineTo(940,246);g.lineTo(20,246);g.closePath();g.fill();
      var cam=S.cam||0;for(var k=0;k<10;k++){var z=((k*.1+cam*.0025)%1),y=120+z*z*126,w=2+z*z*14,h=2+z*z*14;g.fillStyle='rgba(241,236,226,'+(.2+.6*z)+')';g.fillRect(480-w/2,y,w,h)}
      g.restore();g.strokeStyle='#141210';g.lineWidth=3;ag.rr(g,18,10,924,236,14);g.stroke();
      gauge(g,250,140,80,me.w||0,140);ag.mono(g,'mots/min',250,212,12,'rgba(241,236,226,.6)');
      /* minuteur */
      var cx=710,cy=128;g.strokeStyle='#2b2723';g.lineWidth=14;g.beginPath();g.arc(cx,cy,74,0,7);g.stroke();
      g.strokeStyle=left<10?(Math.sin(T*12)>0?RED:YEL):left<20?YEL:GRN;g.lineCap='round';g.beginPath();g.arc(cx,cy,74,-Math.PI/2,-Math.PI/2+Math.PI*2*f);g.stroke();g.lineCap='butt';
      ag.txt(g,String(Math.ceil(left)),cx,cy-4,left<10?64+Math.sin(T*12)*4:60,left<10?RED:CR);ag.mono(g,'secondes',cx,cy+38,12,'rgba(241,236,226,.6)');
      ag.txt(g,String(S.words||0),480,70,44,YEL);ag.mono(g,'mots justes',480,100,12,'rgba(241,236,226,.6)');
      return 262}
    function drawText(g,T,bx,by,bw,bh,maxLines){var fs=S.ph==='chrono'?26:(S.txt.length>90?22:25),x0=bx+28,maxW=bw-56,LH=fs*1.65;
      S.box={x:bx,y:by,w:bw,h:bh,ty:0};
      g.fillStyle='#f1ece2';ag.rr(g,bx,by,bw,bh,14);g.fill();g.strokeStyle=S.bad>0?RED:(S.combo>=30?YEL:'#141210');g.lineWidth=S.combo>=30?4:3;ag.rr(g,bx,by,bw,bh,14);g.stroke();
      g.font='500 '+fs+'px "IBM Plex Mono", monospace';g.textAlign='left';g.textBaseline='alphabetic';
      if(S.lay!==S.txt){S.lay=S.txt;S.pos=[];var cx=x0,cy=0,words=S.txt.split(' '),idx=0;words.forEach(function(wd,wi){var ww=g.measureText(wd).width;if(cx+ww>x0+maxW&&cx>x0){cx=x0;cy+=LH}for(var q=0;q<wd.length;q++){var cw=g.measureText(wd[q]).width;S.pos[idx++]=[cx,cy,cw];cx+=cw}if(wi<words.length-1){var sw=g.measureText(' ').width;S.pos[idx++]=[cx,cy,sw];cx+=sw}});S.lines=Math.round(cy/LH)+1}
      var vis=maxLines||S.lines,ty0;
      if(maxLines){ty0=by+(bh-(maxLines-1)*LH)/2+fs*.35;var cur=S.pos[Math.min(S.i,S.pos.length-1)],tgt=cur?Math.max(0,cur[1]-LH):0;S.scroll+=(tgt-S.scroll)*.18}
      else{ty0=by+(bh-(S.lines-1)*LH)/2+fs*.35;S.scroll=0}
      S.box.ty=ty0;
      g.save();ag.rr(g,bx+3,by+3,bw-6,bh-6,12);g.clip();g.translate(0,-S.scroll);
      var ws=S.i,we=S.i;while(ws>0&&S.txt[ws-1]!==' ')ws--;while(we<S.txt.length&&S.txt[we]!==' ')we++;
      if(S.pos[ws]&&S.pos[we-1]&&S.t0&&!S.done){var a=S.pos[ws],b=S.pos[we-1];if(a[1]===b[1]){g.fillStyle='rgba(243,198,35,.3)';ag.rr(g,a[0]-4,ty0+a[1]-fs*.95,b[0]+b[2]-a[0]+8,fs*1.35,6);g.fill()}}
      g.font='500 '+fs+'px "IBM Plex Mono", monospace';g.textAlign='left';g.textBaseline='alphabetic';
      var lo=S.scroll-LH,hi=S.scroll+bh+LH;
      for(var i=0;i<S.txt.length;i++){var ch=S.txt[i],P=S.pos[i];if(!P||P[1]<lo||P[1]>hi)continue;var y=ty0+P[1];
        if(i<S.i)g.fillStyle='#2f9e5c';
        else if(i===S.i&&!S.done){var bl=(T*2%1)<.6||S.bad>0;g.fillStyle=S.bad>0?RED:'#141210';if(bl)g.fillRect(P[0],y+5,Math.max(P[2],12),4);if(S.bad>0){g.fillStyle='rgba(226,54,27,.18)';g.fillRect(P[0]-1,y-fs*.9,Math.max(P[2],12)+2,fs*1.2)}g.fillStyle=S.bad>0?RED:'#141210';
          if(S.t0){g.save();g.translate(P[0],y);var k=1+.08*Math.sin(T*10);g.scale(k,k);g.fillText(ch===' '?'·':ch,0,0);g.restore();continue}}
        else g.fillStyle='rgba(20,18,16,.38)';
        g.fillText(ch===' '&&i===S.i?'·':ch,P[0],y)}
      g.restore();
      if(S.combo>=10&&S.t0&&!S.done){var cc=S.combo>=30?YEL:GRN;g.fillStyle='#141210';ag.rr(g,bx+bw-128,by-14,116,26,13);g.fill();ag.mono(g,'COMBO '+S.combo,bx+bw-70,by-1,12,cc)}}
    function drawPluie(C,g,T){var sh=S.shake>0?Math.sin(T*80)*6*S.shake/.3:0;g.save();g.translate(sh,0);
      var sky=g.createLinearGradient(0,0,0,540);sky.addColorStop(0,'#0b0d1c');sky.addColorStop(.7,'#1e1630');sky.addColorStop(1,'#2a1a20');g.fillStyle=sky;g.fillRect(-10,0,980,540);
      (S.stars||[]).forEach(function(s){g.fillStyle='rgba(241,236,226,'+(.3+.3*Math.sin(T*2+s[3]))+')';g.fillRect(s[0],s[1],s[2],s[2])});
      /* ville */
      for(var b=0;b<18;b++){var bw=44+(b*29)%40,bh=50+(b*47)%110,bx=b*56-10;g.fillStyle='#16121c';g.fillRect(bx,480-bh,bw,bh);
        for(var wy=480-bh+10;wy<470;wy+=16)for(var wx=bx+6;wx<bx+bw-8;wx+=12){if(((wx*7+wy*3+b)%5)<2){g.fillStyle='rgba(243,198,35,.35)';g.fillRect(wx,wy,5,7)}}}
      g.fillStyle='#2b2723';g.fillRect(-10,480,980,60);g.fillStyle=S.flash>0?'rgba(226,54,27,'+(S.flash*1.5)+')':'#3a8a4a';g.fillRect(-10,478,980,4);
      /* mots qui tombent */
      g.font='700 22px "IBM Plex Mono", monospace';g.textBaseline='middle';g.textAlign='left';
      S.drops.forEach(function(d){var x=d.x+Math.sin(T*1.5+d.wob)*4,y=d.y,tg=d===S.tgt,danger=y>380;
        g.strokeStyle='rgba(120,170,255,.25)';g.lineWidth=2;g.beginPath();g.moveTo(x+d.wd/2,y-16);g.lineTo(x+d.wd/2,y-40);g.stroke();
        if(tg){g.save();g.shadowColor=YEL;g.shadowBlur=18}
        g.fillStyle=tg?'#fff7dc':danger?'#ffd9d0':'#f1ece2';ag.rr(g,x,y-16,d.wd,32,16);g.fill();if(tg)g.restore();
        g.strokeStyle=tg?YEL:danger?RED:d.c;g.lineWidth=3;ag.rr(g,x,y-16,d.wd,32,16);g.stroke();
        var cx=x+14;for(var i=0;i<d.w.length;i++){g.fillStyle=i<d.i&&tg?'#2f9e5c':INK;g.fillText(d.w[i],cx,y+1);cx+=g.measureText(d.w[i]).width}});
      /* vies et score */
      for(var l=0;l<PL[DIF].life;l++)ag.txt(g,l<S.life?'❤':'♡',30+l*30,26,24,l<S.life?RED:'rgba(241,236,226,.35)');
      ag.mono(g,'NIVEAU '+S.lvl,480,24,14,YEL);ag.txt(g,String(S.score),930,28,32,CR,'right');
      if(S.combo>=10)ag.mono(g,'COMBO '+S.combo+(S.combo>=15?' · x'+(1+Math.floor(S.combo/15)):''),930,56,12,YEL,'right');
      if(S.tgt){ag.mono(g,'Retour arrière pour changer de mot',480,512,11,'rgba(241,236,226,.45)')}
      else if(S.t0&&S.drops.length)ag.mono(g,'Tape la première lettre d\'un mot pour le viser',480,512,11,'rgba(241,236,226,.45)');
      if(S.bad>0){g.fillStyle='rgba(226,54,27,'+(S.bad*.6)+')';g.fillRect(-10,500,980,40)}
      g.restore()}
  })();

  /* ================= EMOTES EN JEU (Quiz, Dessine et devine…) =================
     Bouton « 😀 » dans le coin du jeu : une grille d'emotes s'ouvre, un clic l'envoie à tout le salon.
     Chacun voit l'emote monter sur l'écran avec le pseudo de celui qui l'a envoyée. */
  PP.agEmotes=(function(){
    var LIST=['😂','🤣','😮','😎','🔥','👏','😭','🤔','😡','🥶','💀','🎉','👀','🤯','🙏','😴','🤡','🫡','❤️','💩','🐐','🧠','🍀','⚡',
      'GG','Trop facile','Aïe !','Chanceux !','Allez !','Hein ?!','Bien vu','Raté !'];
    function show(st,e,name){if(!st)return;var d=document.createElement('div');d.className='ag-emo'+(e.length>2?' txt':'');d.style.left=(12+Math.random()*70)+'%';
      d.innerHTML='<b>'+esc(e)+'</b>'+(name?'<span>'+esc(name)+'</span>':'');st.appendChild(d);setTimeout(function(){d.remove()},2600)}
    function attach(C){var st=C.cv.parentNode,last=0;if(st.querySelector('.ag-emo-btn'))return;
      var btn=document.createElement('button');btn.type='button';btn.className='ag-emo-btn';btn.title='Emotes';btn.innerHTML='😀<span>Emotes</span>';
      var grid=document.createElement('div');grid.className='ag-emo-grid';grid.hidden=true;
      LIST.forEach(function(e,i){var b=document.createElement('button');b.type='button';b.textContent=e;if(e.length>2)b.className='txt';
        b.onclick=function(ev){ev.stopPropagation();var now=Date.now();if(now-last<700)return;last=now;grid.hidden=true;var nm=C.net.inRoom()?C.net.me.name:'';show(st,e,nm);sfx.play('ui');
          if(C.net.inRoom())C.net.relay({t:'emo',g:C.id,e:i,n:nm})};grid.appendChild(b)});
      btn.onclick=function(ev){ev.stopPropagation();grid.hidden=!grid.hidden};
      ['pointerdown','mousedown','touchstart'].forEach(function(t){btn.addEventListener(t,function(e){e.stopPropagation()});grid.addEventListener(t,function(e){e.stopPropagation()})});
      st.appendChild(btn);st.appendChild(grid);C.emoBtn=btn;C.emoGrid=grid}
    /* à appeler depuis C.listen : renvoie true si le message était une emote */
    function onMsg(C,m){if(m.t==='rel'&&m.d&&m.d.t==='emo'&&m.d.g===C.id){var e=LIST[m.d.e];if(e)show(C.cv.parentNode,e,m.d.n);return true}return false}
    function toggle(C,on){if(C.emoBtn)C.emoBtn.hidden=!on;if(C.emoGrid&&!on)C.emoGrid.hidden=true}
    return {attach:attach,onMsg:onMsg,show:show,toggle:toggle,LIST:LIST};
  })();

  /* ================= QUIZ =================
     Les questions sont dans quiz-data.js (window.QUIZ_THEMES), rangées par thème.
     Avant la partie on choisit un ou plusieurs thèmes, le nombre de questions et le chrono.
     « Défi du jour » : 10 questions tirées au sort avec la date, les mêmes pour tout le monde ce jour-là.
     En salon, l'hôte envoie le texte des questions (pas un numéro) : tout le monde voit exactement la même chose. */
  (function(){
    var TH=window.QUIZ_THEMES||[],S,CFGK='qz-cfg2';
    var NB=[10,20,30],TIMES=[[10,'Rapide'],[15,'Normal'],[20,'Tranquille']];
    function week(){var d=new Date(),j=new Date(d.getFullYear(),0,1);return Math.floor(((d-j)/864e5+j.getDay())/7)+d.getFullYear()*53}
    function weekTheme(){return TH.length?TH[week()%TH.length].id:null}
    function today(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
    function rng(seed){var s=seed>>>0;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
    function loadCfg(){var c=null;try{c=JSON.parse(localStorage.getItem(PP.key(CFGK)))}catch(e){}c=c||{};
      if(!Array.isArray(c.th))c.th=['cg'];c.th=c.th.filter(function(id){return id==='day'||TH.some(function(t){return t.id===id})});if(!c.th.length)c.th=['cg'];
      if(NB.indexOf(c.nb)<0)c.nb=10;if(!TIMES.some(function(t){return t[0]===c.t}))c.t=15;return c}
    function saveCfg(){try{localStorage.setItem(PP.key(CFGK),JSON.stringify(S.cfg))}catch(e){}}
    function themeOf(id){for(var i=0;i<TH.length;i++)if(TH[i].id===id)return TH[i];return null}
    function daily(){return S.cfg.th.indexOf('day')>=0}
    /* construit la liste des questions de la partie : [{q:[texte,bonne,m1,m2,m3],th:id}] */
    function build(){var pool=[],cfg=S.cfg;
      if(daily()){var r=rng(today()*7919);TH.forEach(function(t){t.q.forEach(function(q){pool.push({q:q,th:t.id})})});
        for(var i=pool.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),x=pool[i];pool[i]=pool[j];pool[j]=x}return pool.slice(0,10)}
      cfg.th.forEach(function(id){var t=themeOf(id);if(t)t.q.forEach(function(q){pool.push({q:q,th:id})})});
      /* on évite de reposer les questions vues récemment (mémoire des 200 dernières) */
      var seen={};try{(JSON.parse(localStorage.getItem(PP.key('qz-seen')))||[]).forEach(function(k){seen[k]=1})}catch(e){}
      pool=PP.shuffle(pool);var fresh=pool.filter(function(p){return !seen[p.q[0]]}),old=pool.filter(function(p){return seen[p.q[0]]});
      return fresh.concat(old).slice(0,cfg.nb)}
    function remember(list){try{var a=JSON.parse(localStorage.getItem(PP.key('qz-seen')))||[];list.forEach(function(p){a.push(p.q[0])});localStorage.setItem(PP.key('qz-seen'),JSON.stringify(a.slice(-200)))}catch(e){}}
    function nQ(){return daily()?10:S.cfg.nb}
    function cfgLabel(c){if(c.th.indexOf('day')>=0)return '📅 Défi du jour · 10 questions';return c.th.map(function(id){var t=themeOf(id);return t?t.ic+' '+t.n:''}).join(', ')+' · '+c.nb+' questions · '+c.t+' s'}

    /* --- panneau de choix des thèmes, dans l'écran d'accueil du jeu --- */
    function picker(C,editable){var ov=document.getElementById('quiz-ov'),box=ov.querySelector('.qz-pick');
      if(!box){box=document.createElement('div');box.className='qz-pick';ov.insertBefore(box,document.getElementById('quiz-start'))}
      box.hidden=false;ov.scrollTop=0;var c=S.cfg,wk=weekTheme(),day=daily();
      if(!editable){box.innerHTML='<div class="qz-ro">'+esc(S.hostCfg?cfgLabel(S.hostCfg):'L\'hôte choisit les thèmes…')+'</div>';return}
      var h='<div class="qz-ths"><button type="button" class="qz-th qz-day'+(day?' on':'')+'" data-th="day"><i>📅</i><b>Défi du jour</b><small>les mêmes pour tous</small></button>';
      h+='<button type="button" class="qz-th qz-all'+(!day&&c.th.length===TH.length?' on':'')+'" data-th="all"><i>🎲</i><b>Tout mélanger</b><small>'+TH.reduce(function(a,t){return a+t.q.length},0)+' questions</small></button>';
      TH.forEach(function(t){h+='<button type="button" class="qz-th'+(!day&&c.th.indexOf(t.id)>=0?' on':'')+'" data-th="'+t.id+'"><i>'+t.ic+'</i><b>'+esc(t.n)+'</b><small>'+t.q.length+' questions'+(t.id===wk?' · ★ de la semaine':'')+'</small></button>'});
      h+='</div><div class="qz-opts'+(day?' off':'')+'"><span>Questions</span>'+NB.map(function(n){return '<button type="button" data-nb="'+n+'" class="'+(c.nb===n?'on':'')+'">'+n+'</button>'}).join('')+
        '<span>Chrono</span>'+TIMES.map(function(t){return '<button type="button" data-t="'+t[0]+'" class="'+(c.t===t[0]?'on':'')+'">'+t[1]+' · '+t[0]+' s</button>'}).join('')+'</div>';
      box.innerHTML=h;
      box.querySelectorAll('[data-th]').forEach(function(b){b.onclick=function(){var id=b.dataset.th;sfx.play('ui');
        if(id==='day')c.th=['day'];else if(id==='all')c.th=TH.map(function(t){return t.id});
        else{c.th=c.th.filter(function(x){return x!=='day'});var k=c.th.indexOf(id);if(k>=0){if(c.th.length>1)c.th.splice(k,1)}else c.th.push(id)}
        saveCfg();picker(C,true);intro(C)}});
      box.querySelectorAll('[data-nb]').forEach(function(b){b.onclick=function(){c.nb=+b.dataset.nb;sfx.play('ui');saveCfg();picker(C,true);intro(C)}});
      box.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){c.t=+b.dataset.t;sfx.play('ui');saveCfg();picker(C,true);intro(C)}});
      if(C.mode==='online'&&C.net.isHost)C.net.relay({t:'qz-cfg',c:c})}
    function hidePicker(){var b=document.querySelector('#quiz-ov .qz-pick');if(b)b.hidden=true}
    function intro(C){var m=document.getElementById('quiz-msg');if(!m)return;var c=S.cfg;
      if(C.mode==='online'){m.innerHTML=C.net.isHost?'Choisis les thèmes pour tout le salon, puis lance.':'Tout le salon répond aux mêmes questions. L\'hôte va lancer la partie.';return}
      var rec=daily()?(+PP.store('ag-quiz-day-'+today())||0):(C.best('pts')||0);
      m.innerHTML=(daily()?'Le défi change chaque jour : compare ton score avec tes amis.':'Choisis un ou plusieurs thèmes. Plus tu réponds vite, plus tu marques.')+'<br>'+(daily()?'Ton meilleur score du jour':'Record')+' : <b>'+(rec||'—')+'</b>'}

    function ask(item,order,T){S.cur=item;S.q=item.q;S.th=themeOf(item.th);S.order=order;S.T=T;S.t=T;S.ans=null;S.reveal=false;S.phase='q';S.cnt=0;S.okN=null}
    function reveal(C){S.reveal=true;S.phase='r';var ok=S.ans!=null&&S.order[S.ans]===0;var pts=ok?Math.round(500+500*S.left/S.T):0;
      if(ok){S.streak++;if(S.streak>=3)pts+=100*Math.min(5,S.streak-2)}else S.streak=0;
      C.pop(ok?'+'+pts:'RATÉ',ok?'#3fe09a':'#ff8a6a');S.score+=pts;if(ok)S.good++;sfx.play(ok?'win':'lose');S.gain=pts}
    function endSolo(C){C.stop();remember(S.list);var N=S.list.length,nb;
      if(daily()){var k='ag-quiz-day-'+today(),b=+PP.store(k)||0;nb=S.score>b;if(nb)PP.store(k,S.score)}else nb=C.best('pts',S.score);
      if(S.good>=Math.ceil(N*.8))C.win();
      C.over(daily()?'Défi du jour terminé':'Fin du quiz','<b>'+S.good+' / '+N+'</b> bonnes réponses · '+S.score+' points'+(S.bestStreak>=3?' · série de '+S.bestStreak:'')+(nb?' · nouveau record !':''),'Rejouer');picker(C,true)}

    PP.arcade({id:'quiz',
      setup:function(C){S={score:0,good:0,n:0,list:[],phase:'idle',tot:{},cfg:loadCfg(),streak:0,bestStreak:0};
        PP.agEmotes.attach(C);PP.agEmotes.toggle(C,C.mode==='online'&&C.net.inRoom());
        C.keysText('Clique la bonne réponse ou tape <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> · plus tu réponds vite, plus tu marques · 3 bonnes réponses d\'affilée = bonus');
        if(C.mode==='online'){C.listen(function(m,from){
            if(PP.agEmotes.onMsg(C,m))return;
            if(m.t==='rel'&&m.d&&m.d.t==='qz-cfg'&&!C.net.isHost){S.hostCfg=m.d.c;if(!C.running)picker(C,false);return}
            if(C.net.isHost&&m.t==='qz-a'&&S.answers&&S.answers[from]==null){S.answers[from]=m;C.net.all({t:'qz-n',k:Object.keys(S.answers).length,of:C.net.players.length})}
            if(m.t==='qz-n'){S.cnt=m.k;S.of=m.of}
            if(m.t==='qz-q'){C.hide();hidePicker();C.running=true;S.n=m.n;S.N=m.N;ask({q:m.q,th:m.th},m.o,m.T||15)}
            if(m.t==='qz-r'){S.left=0;S.reveal=true;S.phase='r';S.tot=m.tot;S.okN=m.ok||[];var ok=S.ans!=null&&S.order[S.ans]===0;sfx.play(ok?'win':'lose');if(ok)C.pop('BIEN VU','#3fe09a')}
            if(m.t==='qz-end'){C.stop();S.phase='idle';var arr=Object.keys(m.tot).map(function(k){return [k,m.tot[k]]}).sort(function(a,b){return b[1]-a[1]});if(arr[0]&&arr[0][0]===C.net.me.name)C.win();
              C.over('Classement',arr.map(function(a,i){return (i===0?'🏆 ':(i+1)+'. ')+esc(a[0])+' — '+a[1]}).join('<br>'),C.net.isHost?'Rejouer':false,C.net.isHost?function(){hostGo(C)}:null);picker(C,C.net.isHost)}});
          C.over('Quiz','',C.net.isHost?'Lancer':false,C.net.isHost?function(){hostGo(C)}:null);intro(C);picker(C,C.net.isHost);return}
        C.over('Quiz','','Jouer');intro(C);picker(C,true)},
      start:function(C){hidePicker();S.score=0;S.good=0;S.n=0;S.streak=0;S.bestStreak=0;S.list=build();S.N=S.list.length;if(!S.list.length){C.stop();return}ask(S.list[0],PP.shuffle([0,1,2,3]),S.cfg.t)},
      key:function(C,k,d){if(!d||!C.running||S.phase!=='q')return;var m={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Numpad1:0,Numpad2:1,Numpad3:2,Numpad4:3}[k];if(m!=null)choose(C,m)},
      mouse:function(C,t,x,y){if(t!=='down'||!C.running||S.phase!=='q')return;for(var i=0;i<4;i++){var b=box(i);if(x>b[0]&&x<b[0]+b[2]&&y>b[1]&&y<b[1]+b[3])choose(C,i)}},
      step:function(C,dt){if(S.phase==='q'){S.t-=dt;if(S.t<=0){S.left=0;if(C.mode!=='online')reveal(C)}}
        S.bestStreak=Math.max(S.bestStreak||0,S.streak||0);
        if(S.phase==='r'&&C.mode!=='online'){S.rt=(S.rt||0)+dt;if(S.rt>2.2){S.rt=0;S.n++;if(S.n>=S.list.length){endSolo(C);return}ask(S.list[S.n],PP.shuffle([0,1,2,3]),S.cfg.t)}}
        C.hud('<span>Question <b>'+Math.min(S.N||nQ(),S.n+1)+' / '+(S.N||nQ())+'</b></span>'+(S.th?'<span>'+S.th.ic+' <b>'+esc(S.th.n)+'</b></span>':'')+(C.mode==='online'?'':'<span>Score <b>'+S.score+'</b></span>'+(S.streak>=2?'<span>Série <b>'+S.streak+'</b></span>':'')))},
      draw:function(C){var g=C.g;g.fillStyle='#1d1a30';g.fillRect(0,0,960,540);if(S.q==null||S.phase==='idle'){ag.txt(g,'QUIZ',480,270,120,'rgba(241,236,226,.12)');return}
        var q=S.q;g.fillStyle=CR;PP.ag.rr(g,60,40,840,130,10);g.fill();
        if(S.th){var lab=S.th.ic+' '+S.th.n.toUpperCase();g.font='700 13px "IBM Plex Mono", monospace';var lw=g.measureText(lab).width+30;g.fillStyle=INK;PP.ag.rr(g,76,26,lw,28,6);g.fill();ag.mono(g,lab,76+lw/2,40,13,YEL)}
        g.font='700 26px "Inter Tight", sans-serif';g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';wrap(g,q[0],480,108,780,32);
        var tw=840*Math.max(0,S.t)/S.T;g.fillStyle=S.t<4?RED:YEL;g.fillRect(60,180,tw,8);
        var cols=['#e2361b','#3fa9ff','#f3c623','#3fe09a'];for(var i=0;i<4;i++){var b=box(i),ok=S.order[i]===0,sel=S.ans===i;g.globalAlpha=S.reveal&&!ok&&!sel?.35:1;g.fillStyle=S.reveal?(ok?'#3fe09a':sel?'#7a2016':cols[i]):cols[i];PP.ag.rr(g,b[0],b[1],b[2],b[3],10);g.fill();if(sel&&!S.reveal){g.strokeStyle='#fff';g.lineWidth=5;g.stroke()}
          ag.mono(g,(i+1)+'',b[0]+28,b[1]+b[3]/2,22,INK);var tx=q[1+S.order[i]],fs=tx.length>26?17:tx.length>20?19:22;g.font='700 '+fs+'px "Inter Tight", sans-serif';g.fillStyle=S.reveal&&sel&&!ok?CR:INK;g.textAlign='left';g.fillText(tx,b[0]+56,b[1]+b[3]/2,b[2]-70);g.globalAlpha=1}
        if(S.reveal&&C.mode!=='online')ag.txt(g,S.gain?'+'+S.gain:'Raté',480,505,34,S.gain?GRN:'#ff8a6a');
        if(C.mode==='online'&&S.phase==='q'&&S.of)ag.mono(g,S.cnt+' / '+S.of+' ont répondu',480,512,14,'rgba(241,236,226,.7)');
        if(S.reveal&&C.mode==='online'&&S.tot){var arr=Object.keys(S.tot).map(function(k){return [k,S.tot[k]]}).sort(function(a,b){return b[1]-a[1]}).slice(0,5);
          ag.mono(g,arr.map(function(a,i){return (i+1)+'. '+a[0]+' '+a[1]}).join('   '),480,500,14,CR);
          if(S.okN)ag.mono(g,S.okN.length?'Bonne réponse : '+S.okN.slice(0,6).join(', '):'Personne n\'a trouvé !',480,524,12,S.okN.length?GRN:'#ff8a6a')}}});
    function box(i){return [60+(i%2)*425,210+Math.floor(i/2)*140,415,120]}
    function wrap(g,t,x,y,mw,lh){var w=t.split(' '),lines=[],l='';w.forEach(function(s){var tt=l?l+' '+s:s;if(g.measureText(tt).width>mw){lines.push(l);l=s}else l=tt});lines.push(l);lines.forEach(function(s,i){g.fillText(s,x,y+(i-(lines.length-1)/2)*lh)})}
    function choose(C,i){if(S.ans!=null)return;S.ans=i;S.left=Math.max(0,S.t);sfx.play('ui');if(C.mode==='online'){C.net.send({t:'qz-a',i:i,ok:S.order[i]===0,left:S.left})}else reveal(C)}
    function hostGo(C){S.tot={};S.streaks={};C.net.players.forEach(function(p){S.tot[p.name]=0});S.list=build();var N=S.list.length,T=daily()?15:S.cfg.t,n=0,tok=S.tok=(S.tok||0)+1;remember(S.list);
      function one(){if(tok!==S.tok||PP.cur()!=='quiz')return;if(n>=N){C.net.all({t:'qz-end',tot:S.tot});return}S.answers={};var it=S.list[n];
        C.net.all({t:'qz-q',n:n,N:N,q:it.q,th:it.th,o:PP.shuffle([0,1,2,3]),T:T});
        setTimeout(function(){if(tok!==S.tok)return;var okN=[];C.net.players.forEach(function(p){var a=S.answers[p.id];if(S.tot[p.name]==null)S.tot[p.name]=0;
            if(a&&a.ok){var st=S.streaks[p.id]=(S.streaks[p.id]||0)+1;S.tot[p.name]+=Math.round(500+500*Math.min(T,a.left)/T)+(st>=3?100*Math.min(5,st-2):0);okN.push(p.name)}else S.streaks[p.id]=0});
          C.net.all({t:'qz-r',tot:S.tot,ok:okN});n++;setTimeout(one,3000)},T*1000+400)}
      one()}
  })();

  /* ================= MEMORY =================
     v2 (déc. 2026) : vrai retournement de carte, distribution animée, 4 difficultés en solo,
     contre l'ordi (moyen / fort), 2 joueurs sur le même écran, 1v1 en ligne (salon) et course en ligne.
     Clavier / manette : flèches (ou ZQSD) pour choisir une carte, Espace ou Entrée pour la retourner. */
  (function(){
    var S,W=960,H=540,
      SYM=['🍒','🍋','🍇','🍉','🥑','🍩','🍕','🌮','⚽','🏀','🎸','🎮','🚀','🚗','⛵','🐱','🐶','🦊','🐸','🐙','🦄','🌵','🌈','⭐','🔥','💎','🎲','👑','🍄','🎁'],
      SC=['#e2361b','#f3c623','#b072e0','#3fe09a','#6aa84f','#f39a1a','#e2361b','#d4a32a','#f1ece2','#f39a1a','#d4a32a','#3fa9ff','#3fa9ff','#e2361b','#3fa9ff','#f3c623','#d4a32a','#f39a1a','#3fe09a','#e06ab0','#b072e0','#3fe09a','#3fa9ff','#f3c623','#f39a1a','#3fa9ff','#f1ece2','#f3c623','#e2361b','#e06ab0'],
      EMO='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif',
      PC=[RED,BLU],SEL='#ffd23f',
      LV={facile:{n:'Facile',p:8,c:4,r:4,peek:2.2,rk:'coups-facile'},solo:{n:'Normal',p:12,c:6,r:4,rk:'coups'},dur:{n:'Difficile',p:18,c:6,r:6,rk:'coups-dur'},extreme:{n:'Extrême',p:24,c:8,r:6,swap:1,rk:'coups-extreme'},
        vs:{n:'Duel',p:15,c:6,r:5}},
      AI={ordi:{n:'moyen',keep:.6,forget:.14,slow:.75},ordidur:{n:'fort',keep:.97,forget:.02,slow:.55}};
    function vs(C){return C.mode==='duel'||C.mode==='v1'||!!AI[C.mode]}
    function lvl(C){return vs(C)?LV.vs:(LV[C.mode]||LV.solo)}
    function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
    function shuf(a,r){for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
    function lay(){var L=S.L,w=Math.min(920/L.c,468/L.r*1.15),h=w/1.15;S.cw=w;S.ch=h;S.gx=W/2-L.c*w/2;S.gy=10+(468-L.r*h)/2}
    function pos(k){var c=S.L.c;return [S.gx+(k%c+.5)*S.cw,S.gy+(Math.floor(k/c)+.5)*S.ch]}
    function at(x,y){if(!S.cards)return -1;for(var i=0;i<S.cards.length;i++){var c=S.cards[i],p=pos(c.k);if(Math.abs(x-p[0])<S.cw/2-3&&Math.abs(y-p[1])<S.ch/2-3)return i}return -1}
    function cardAt(k){for(var i=0;i<S.cards.length;i++)if(S.cards[i].k===k)return S.cards[i];return null}
    /* nouvelle donne ; anim=true : les cartes arrivent une par une depuis le bas */
    function deal(C,seed,first,anim){var L=S.L=lvl(C),r=rng(seed==null?Math.random()*1e9:seed),ids=shuf(SYM.map(function(_,i){return i}),r).slice(0,L.p),d=[];
      ids.forEach(function(v){d.push(v,v)});d=shuf(d,r);lay();
      S.cards=d.map(function(v,k){var p=pos(k);return {v:v,k:k,up:false,done:false,f:0,by:-1,x:p[0],y:p[1],pulse:0,wob:0,wobD:0,dl:k*.022+(k%L.c)*.01}});
      S.open=[];S.moves=0;S.miss=0;S.combo=0;S.best=0;S.time=0;S.pairs=[0,0];S.turn=first||0;S.lock=0;S.sel=Math.min(S.sel||0,d.length-1);S.fx=S.fx||[];S.tok=(S.tok||0)+1;
      S.mem={};S.aiT=1;S.plan=-1;S.dealT=anim?0:9;S.phase=anim?'deal':'idle';S.peekT=0}
    function myTurn(C){if(C.mode==='v1')return S.turn===S.me;if(AI[C.mode])return S.turn===0;return true}
    function nm(C,i){if(C.mode==='v1')return S.names[i]||('J'+(i+1));if(AI[C.mode])return i?'Ordi':'Toi';return 'J'+(i+1)}
    function burst(x,y,col,n,big){for(var i=0;i<n;i++){var a=Math.random()*6.283,v=(big?180:90)+Math.random()*(big?380:200);S.fx.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(big?160:60),t:1,c:Math.random()<.35?CR:col,s:3+Math.random()*4,r:Math.random()*6,vr:(Math.random()-.5)*14})}}
    function see(C,c){if(!AI[C.mode]||c.done)return;if(Math.random()<AI[C.mode].keep)S.mem[c.k]=c.v}
    /* retourne la carte i ; remote : coup reçu du réseau ou joué par l'ordi */
    function flip(C,i,remote){var c=S.cards[i];if(!c||!C.running||S.phase!=='play')return;
      if(S.lock>0){if(!remote)return;S.lock=0;settle(C)}
      if(c.up||c.done||S.open.length>=2)return;if(!remote&&!myTurn(C))return;
      c.up=true;S.open.push(c);S.sel=c.k;sfx.play('ui');see(C,c);
      if(C.mode==='v1'&&!remote)C.net.relay({t:'mm-f',k:c.k,rd:S.rd});
      if(S.open.length<2)return;
      S.moves++;var a=S.open[0],b=S.open[1];
      if(a.v===b.v){a.done=b.done=true;a.by=b.by=vs(C)?S.turn:-1;S.open=[];S.pairs[S.turn]++;S.combo++;S.best=Math.max(S.best,S.combo);S.miss=0;delete S.mem[a.k];delete S.mem[b.k];
        setTimeout(function(){a.pulse=b.pulse=1;var col=vs(C)?PC[S.turn]:SC[a.v];[a,b].forEach(function(q){var p=pos(q.k);burst(p[0],p[1],col,16)})},230);
        sfx.play('win');C.pop(S.combo>=2&&!vs(C)?'COMBO ×'+S.combo:'PAIRE !',vs(C)?PC[S.turn]:'#3fe09a','48px');
        if(S.cards.every(function(q){return q.done})){S.phase='end';var tk=S.tok;setTimeout(function(){if(tk!==S.tok)return;for(var n=0;n<6;n++)burst(120+Math.random()*720,100+Math.random()*260,[RED,BLU,YEL,GRN][n%4],22,1);sfx.play('go')},450);setTimeout(function(){if(tk===S.tok&&PP.cur()==='memory')end(C)},1300)}}
      else{S.lock=vs(C)?1.05:.9;S.miss++;S.combo=0;a.wobD=b.wobD=.32}}
    /* fin d'un essai raté : les cartes se recachent, on change de joueur, et en Extrême deux cartes bougent */
    function settle(C){S.open.forEach(function(c){c.up=false});S.open=[];
      if(vs(C)){S.turn=1-S.turn;if(AI[C.mode]){var f=AI[C.mode].forget;Object.keys(S.mem).forEach(function(k){if(Math.random()<f)delete S.mem[k]})}S.aiT=AI[C.mode]?AI[C.mode].slow+.25:0;S.plan=-1}
      if(S.L.swap&&S.miss>=2){var hid=S.cards.filter(function(c){return !c.done&&!c.up});if(hid.length>=4){shuf(hid,Math.random);var a=hid[0],b=hid[1],t=a.k;a.k=b.k;b.k=t;S.miss=0;C.pop('MÉLANGE !',YEL,'44px');sfx.play('tick')}}}
    /* l'ordi : il se souvient de ce qu'il a vu (plus ou moins bien selon le niveau) */
    function aiPick(C){var hid=S.cards.filter(function(c){return !c.done&&!c.up}),mem=S.mem,known=function(c){return mem[c.k]===c.v};
      if(!hid.length)return null;var unk=hid.filter(function(c){return !known(c)}),rnd=function(l){return l[Math.floor(Math.random()*l.length)]};
      if(S.open.length===0){var by={};for(var i=0;i<hid.length;i++){var c=hid[i];if(!known(c))continue;if(by[c.v]){S.plan=hid.indexOf(c)>=0?c.k:-1;return by[c.v]}by[c.v]=c}
        return rnd(unk.length?unk:hid)}
      var o=S.open[0];if(S.plan>=0){var p=cardAt(S.plan);S.plan=-1;if(p&&!p.done&&!p.up&&p.v===o.v)return p}
      var m=hid.filter(function(c){return known(c)&&c.v===o.v})[0];if(m)return m;
      unk=unk.filter(function(c){return c!==o});return rnd(unk.length?unk:hid)}
    function v1Start(C){if(!C.net.isHost){C.net.relay({t:'mm-ask'});var m=PP.$('memory-msg');if(m)m.innerHTML+='<br><i>Demande envoyée à l\'hôte…</i>';return}
      if(C.net.players.length<2){PP.toast('Il faut un 2e joueur dans le salon','warn');return}
      var o={t:'mm-new',rd:Date.now(),seed:Math.floor(Math.random()*1e9),first:S.nextFirst||0};S.nextFirst=1-(S.nextFirst||0);C.net.relay(o);v1Go(C,o)}
    function v1Go(C,o){if(o.rd<=(S.rd||0))return;S.rd=o.rd;S.names=C.net.players.slice(0,2).map(function(p){return p.name});deal(C,o.seed,o.first,true);C.go()}
    function v1Names(){return S.names.map(function(n){return PP.esc(n)})}
    /* v2.1 : plus de boutons de mode au-dessus du jeu ; on choisit tout dans un menu, dans l'écran du jeu */
    var picked=false,css=document.createElement('style');
    css.textContent='#v-memory .ag-modes{display:none!important}'+
      '.mm-menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;max-width:640px;margin:18px auto 6px;text-align:left}'+
      '.mm-b{display:block;width:100%;background:#f9f6ef;color:#141210;border:2px solid #141210;padding:12px 14px;cursor:pointer;box-shadow:4px 4px 0 #141210;transition:transform .12s,box-shadow .12s;text-align:left;font:inherit}'+
      '.mm-b:hover,.mm-b:focus-visible,.mm-b.gp-focus{transform:translate(-2px,-2px);box-shadow:6px 6px 0 #e2361b;outline:none}'+
      '.mm-b b{display:block;font:400 22px/1.1 Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.02em}'+
      '.mm-b i{display:block;font:normal 12px/1.35 "IBM Plex Mono",monospace;color:#6b655c;margin-top:4px}'+
      '.mm-link{background:none;border:0;color:inherit;opacity:.8;font:600 13px "IBM Plex Mono",monospace;text-decoration:underline;cursor:pointer;margin-top:10px;padding:6px}.mm-link:hover{opacity:1}';
    document.head.appendChild(css);
    var MENU={'':['Memory','Choisis ton mode de jeu',[['@solo','Solo','4 difficultés, le moins de coups'],['@ordi','Contre l\'ordi','Chacun son tour'],['duel','2 joueurs','Sur le même écran'],['v1','1v1 en ligne','Contre un pote du salon'],['online','En ligne','Tout le salon en même temps']]],
      solo:['Solo','Choisis la difficulté',[['facile','Facile','8 paires, un aperçu au début'],['solo','Normal','12 paires'],['dur','Difficile','18 paires'],['extreme','Extrême','24 paires, les cartes bougent']]],
      ordi:['Contre l\'ordi','Choisis ton adversaire',[['ordi','Ordi moyen','Il oublie souvent'],['ordidur','Ordi fort','Il retient presque tout']]]};
    function menu(C,step){step=step||'';picked=false;C.stop();if(S){S.phase='idle';S.tok=(S.tok||0)+1}var M=MENU[step];
      C.over(M[0],M[1]+'<span class="mm-menu">'+M[2].map(function(b){return '<button type="button" class="mm-b" data-m="'+b[0]+'"><b>'+b[1]+'</b><i>'+b[2]+'</i></button>'}).join('')+'</span>'+(step?'<button type="button" class="mm-link mm-tomenu">← Retour</button>':''),false);
      var box=PP.$('memory-msg');box.querySelectorAll('.mm-b').forEach(function(b){b.addEventListener('click',function(){var m=b.dataset.m;if(m[0]==='@')menu(C,m.slice(1));else pick(C,m)})});bindBack(C);
      var f=box.querySelector('.mm-b');if(f)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},30)}
    function bindBack(C){var box=PP.$('memory-msg');if(box)box.querySelectorAll('.mm-tomenu').forEach(function(b){b.addEventListener('click',function(){menu(C)})})}
    /* menu = bouton caché du mode (garde la vérification du salon), puis départ direct pour les modes hors ligne */
    function pick(C,m){var b=document.querySelector('#v-memory .ag-modes .mode[data-m="'+m+'"]');if(!b)return;picked=true;b.click();
      if(m!=='v1'&&m!=='online'&&C.mode===m){var st=PP.$('memory-start');if(st&&!st.hidden)st.click()}}
    function ov(C,t,msg,btn,cb){C.over(t,msg+'<br><button type="button" class="mm-link mm-tomenu">← Changer de mode</button>',btn,cb);bindBack(C)}
    PP.arcade({id:'memory',
      race:{prep:function(C,seed){deal(C,seed,0,true)}},
      setup:function(C){var keep=S&&S.sel;S={sel:keep||0,fx:[],names:['J1','J2'],me:0};deal(C,null,0,false);
        if(!picked&&!C._rgo&&!(C.net.inRoom()&&(C.mode==='online'||C.mode==='v1'))){if(C.mode==='online'||C.mode==='v1')C.mode='facile';menu(C);return}
        C.keysText('Souris ou doigt : touche une carte · Clavier ou manette : <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> puis <kbd>Espace</kbd>');
        var L=S.L,net=C.net;
        if(C.mode==='v1'){
          if(!net.inRoom()){ov(C,'Memory · 1v1 en ligne','Pour jouer contre un pote, crée ou rejoins d\'abord un salon. Les 2 premiers du salon jouent, les autres regardent.','Aller au salon',function(){PP.go('room')});return}
          S.me=net.slot(net.me.id);S.names=net.players.slice(0,2).map(function(p){return p.name});
          C.listen(function(m){
            if(m.t==='players'){if(S.phase!=='idle'&&S.phase!=='end'&&(m.players||[]).length<2){C.stop();S.phase='idle';C.over('Partie arrêtée','Ton adversaire a quitté le salon.','OK',function(){C.d.setup(C);C.loop()})}return}
            if(m.t!=='rel')return;var d=m.d||{};
            if(d.t==='mm-new')v1Go(C,d);
            else if(d.t==='mm-f'&&d.rd===S.rd)flip(C,S.cards.map(function(c){return c.k}).indexOf(d.k),true);
            else if(d.t==='mm-ask'&&net.isHost&&S.phase!=='play'&&S.phase!=='deal')v1Start(C)});
          var nmz=v1Names(),me=S.me,txt=me>1?'Tu regardes le match : seuls les 2 premiers du salon jouent.':(net.players.length<2?'En attente d\'un 2e joueur dans le salon…':'Tu joues contre <b>'+nmz[1-me]+'</b>.');
          ov(C,'Memory · 1v1 en ligne',L.p+' paires, chacun son tour. Une paire trouvée = tu rejoues.<br>'+txt+'<br>'+(net.isHost?'Lance quand ton adversaire est prêt.':'L\'hôte lance la partie.'),me>1?false:net.isHost?'Lancer':'Je suis prêt',function(){v1Start(C)});return}
        if(AI[C.mode]){ov(C,'Memory · contre l\'ordi',L.p+' paires, chacun son tour. Une paire trouvée = tu rejoues.<br>Ordi <b>'+AI[C.mode].n+'</b> : '+(C.mode==='ordi'?'il oublie souvent ce qu\'il a vu.':'il retient presque tout, ne lui laisse rien voir !'),'Jouer');return}
        if(C.mode==='duel'){ov(C,'Memory · 2 joueurs','J1 contre J2 sur le même écran, '+L.p+' paires. Chacun son tour : une paire trouvée = tu rejoues.','Jouer');return}
        var rec=C.best(L.rk);
        ov(C,'Memory · '+L.n,L.p+' paires à retrouver, le moins de coups possible.'+(L.peek?' Tu vois toutes les cartes 2 secondes au début.':'')+(L.swap?' Piège : après 2 erreurs de suite, deux cartes cachées échangent leur place !':'')+'<br>Record : <b>'+(rec||'—')+'</b> coups','Jouer')},
      start:function(C){deal(C,null,0,true)},
      close:function(){picked=false},
      mouse:function(C,t,x,y){if(t==='move'){S.hov=at(x,y);if(S.hov>=0)S.kb=false;return}if(t!=='down')return;var i=at(x,y);if(i>=0){S.kb=false;flip(C,i)}},
      key:function(C,k,down,e){if(!down||(e&&e.repeat))return;var dir={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[k];
        if(dir){move(dir);S.hold={k:k,d:dir,t:.38};return}
        if((k==='Space'||k==='Enter'||k==='NumpadEnter')&&C.running){if(!S.kb){S.kb=true;return}var c=cardAt(S.sel);if(c)flip(C,S.cards.indexOf(c))}},
      step:function(C,dt){
        if(S.hold){if(!C.keys[S.hold.k])S.hold=null;else{S.hold.t-=dt;if(S.hold.t<=0){S.hold.t=.11;move(S.hold.d)}}}
        if(S.phase==='deal'){S.dealT+=dt;if(S.dealT>S.cards.length*.022+S.L.c*.01+.45){if(S.L.peek&&!vs(C)){S.phase='peek';S.peekT=S.L.peek;S.cards.forEach(function(c){c.up=true});sfx.play('tick')}else S.phase='play'}}
        else if(S.phase==='peek'){S.peekT-=dt;if(S.peekT<=0){S.cards.forEach(function(c){c.up=false});S.phase='play'}}
        else if(S.phase==='play'){S.time+=dt;
          if(S.lock>0){S.lock-=dt;if(S.lock<=0)settle(C)}
          else if(AI[C.mode]&&S.turn===1&&S.open.length<2){S.aiT-=dt;if(S.aiT<=0){var c=aiPick(C);if(c)flip(C,S.cards.indexOf(c),true);S.aiT=AI[C.mode].slow}}}
        var L=S.L,h;
        if(vs(C)){var nz=[nm(C,0),nm(C,1)].map(function(n){return PP.esc(n)});h=[0,1].map(function(i){return '<span'+(S.turn===i&&S.phase==='play'?' style="background:'+PC[i]+';color:#fff"':'')+'>'+nz[i]+' <b>'+S.pairs[i]+'</b></span>'}).join('')+'<span>Reste <b>'+(L.p-S.pairs[0]-S.pairs[1])+'</b></span>'}
        else h='<span>Coups <b>'+S.moves+'</b></span><span>Paires <b>'+S.pairs[0]+' / '+L.p+'</b></span><span>Temps <b>'+Math.floor(S.time)+' s</b></span><span>'+L.n+'</span>';
        C.hud(h)},
      draw:function(C,dt){var g=C.g;dt=dt||0;
        var bg=g.createRadialGradient(W/2,H/2,80,W/2,H/2,620);bg.addColorStop(0,'#2f6844');bg.addColorStop(1,'#16301f');g.fillStyle=bg;g.fillRect(0,0,W,H);
        g.strokeStyle='rgba(255,255,255,.035)';g.lineWidth=1;for(var i=-H;i<W;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+H,H);g.stroke()}
        if(!S.cards)return;var L=S.L,w=S.cw-Math.max(8,S.cw*.08),h=S.ch-Math.max(8,S.ch*.08),now=performance.now()/1000;
        S.cards.forEach(function(c,ci){var tg=c.up||c.done?1:0;c.f+=(tg-c.f)*Math.min(1,dt*11);if(Math.abs(tg-c.f)<.002)c.f=tg;
          var p=pos(c.k);c.x+=(p[0]-c.x)*Math.min(1,dt*7);c.y+=(p[1]-c.y)*Math.min(1,dt*7);
          if(c.pulse>0)c.pulse=Math.max(0,c.pulse-dt*1.6);if(c.wobD>0){c.wobD-=dt;if(c.wobD<=0)c.wob=1}else if(c.wob>0)c.wob=Math.max(0,c.wob-dt*2.4);
          var x=c.x,y=c.y,sc=1,rot=0,al=1;
          if(S.phase==='deal'){var e=Math.max(0,Math.min(1,(S.dealT-c.dl)/.38));if(e<1){if(e<=0)return;var k2=1+2.2*Math.pow(e-1,3)+1.2*Math.pow(e-1,2);x=W/2+(x-W/2)*k2;y=H+80+(y-H-80)*k2;rot=(1-e)*(ci%2?.5:-.5);sc=.6+.4*e}}
          var hov=(ci===S.hov&&!S.kb&&C.running&&!c.up&&!c.done&&myTurn(C))?1:0;
          drawCard(g,c,x+(c.wob?Math.sin(c.wob*28)*7*c.wob:0),y,w,h,sc,rot,hov,al,C)});
        if(S.kb&&C.running&&S.phase==='play'){var sc2=cardAt(S.sel);if(sc2){var pp=pos(sc2.k),k3=1+Math.sin(now*6)*.03;g.save();g.translate(pp[0],pp[1]);g.scale(k3,k3);g.strokeStyle=myTurn(C)?SEL:'rgba(255,210,63,.35)';g.lineWidth=4;g.shadowColor=SEL;g.shadowBlur=myTurn(C)?16:0;PP.ag.rr(g,-w/2-6,-h/2-6,w+12,h+12,12);g.stroke();g.restore()}}
        S.fx=S.fx.filter(function(f){f.t-=dt*.9;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=520*dt;f.vx*=1-dt*1.2;f.r+=f.vr*dt;if(f.t<=0)return false;g.globalAlpha=Math.min(1,f.t*1.5);g.fillStyle=f.c;g.save();g.translate(f.x,f.y);g.rotate(f.r);g.fillRect(-f.s/2,-f.s/2,f.s,f.s*.6);g.restore();return true});g.globalAlpha=1;
        if(S.phase==='peek'){ag.txt(g,'Mémorise !',W/2,H-24,30,YEL);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(W/2-120,H-6,240,3);g.fillStyle=YEL;g.fillRect(W/2-120,H-6,240*Math.max(0,S.peekT/L.peek),3)}
        else if(vs(C)&&C.running&&S.phase==='play'){var t=C.mode==='v1'?(S.me>1?'Au tour de '+nm(C,S.turn):myTurn(C)?'À toi !':'Au tour de '+nm(C,S.turn)):AI[C.mode]?(S.turn?'L\'ordi réfléchit…':'À toi !'):'Au tour de '+nm(C,S.turn);ag.mono(g,t,W/2,H-20,17,PC[S.turn])}
        else if(!vs(C)&&C.running&&S.phase==='play'){var pr=S.pairs[0]/L.p;g.fillStyle='rgba(0,0,0,.3)';PP.ag.rr(g,W/2-160,H-24,320,8,4);g.fill();g.fillStyle=GRN;if(pr>0){PP.ag.rr(g,W/2-160,H-24,Math.max(8,320*pr),8,4);g.fill()}if(S.combo>=2)ag.mono(g,'COMBO ×'+S.combo,W/2+250,H-20,15,YEL)}}});
    function drawCard(g,c,x,y,w,h,sc,rot,hov,al,C){var f=c.f,sx=Math.abs(Math.cos(f*Math.PI)),face=f>.5,lift=Math.sin(f*Math.PI)*12+hov*5+c.pulse*8,k=sc*(1+lift*.006+c.pulse*.08*Math.sin(c.pulse*Math.PI));
      g.save();g.translate(x,y-lift);g.rotate(rot);g.globalAlpha=al;
      g.fillStyle='rgba(0,0,0,'+(.28+lift*.012)+')';PP.ag.rr(g,-w/2*sx*k+3+lift*.4,-h/2*k+5+lift*.9,w*sx*k,h*k,10);g.fill();
      g.scale(Math.max(.03,sx)*k,k);var r=Math.min(12,w*.1);
      if(face){var bg=g.createLinearGradient(0,-h/2,0,h/2);bg.addColorStop(0,'#fffdf6');bg.addColorStop(1,'#ece3cf');g.fillStyle=bg;PP.ag.rr(g,-w/2,-h/2,w,h,r);g.fill();
        g.fillStyle=SC[c.v];g.globalAlpha=al*.18;g.beginPath();g.arc(0,0,Math.min(w,h)*.36,0,7);g.fill();g.globalAlpha=al*(c.done&&!c.pulse?.62:1);
        g.font=Math.round(Math.min(w*.62,h*.56))+'px '+EMO;g.textAlign='center';g.textBaseline='middle';g.fillStyle=INK;g.fillText(SYM[c.v],0,h*.04);g.globalAlpha=al;
        if(c.done){var col=c.by>=0?PC[c.by]:'#2fae6e';g.strokeStyle=col;g.lineWidth=4;PP.ag.rr(g,-w/2+2,-h/2+2,w-4,h-4,r-1);g.stroke();
          if(c.by>=0){g.fillStyle=col;g.beginPath();g.arc(w/2-12,-h/2+12,6,0,7);g.fill()}}
        else{g.strokeStyle='rgba(20,18,16,.18)';g.lineWidth=2;PP.ag.rr(g,-w/2+1,-h/2+1,w-2,h-2,r);g.stroke()}
        if(c.wob>0){g.strokeStyle='rgba(226,54,27,'+c.wob+')';g.lineWidth=5;PP.ag.rr(g,-w/2+2,-h/2+2,w-4,h-4,r);g.stroke()}}
      else{var bk=g.createLinearGradient(-w/2,-h/2,w/2,h/2);bk.addColorStop(0,'#ef4a2c');bk.addColorStop(1,'#b8250f');g.fillStyle=bk;PP.ag.rr(g,-w/2,-h/2,w,h,r);g.fill();
        g.save();PP.ag.rr(g,-w/2+7,-h/2+7,w-14,h-14,Math.max(4,r-4));g.clip();g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=5;for(var i=-w-h;i<w+h;i+=14){g.beginPath();g.moveTo(i,-h/2);g.lineTo(i+h,h/2);g.stroke()}g.restore();
        g.strokeStyle='rgba(241,236,226,.7)';g.lineWidth=2;PP.ag.rr(g,-w/2+7,-h/2+7,w-14,h-14,Math.max(4,r-4));g.stroke();
        var cr=Math.min(w,h)*.2;g.fillStyle='#141210';g.beginPath();g.arc(0,0,cr,0,7);g.fill();g.strokeStyle=CR;g.lineWidth=2;g.stroke();ag.txt(g,'P',0,1,cr*1.3,CR)}
      if(sx<.98){g.fillStyle='rgba(0,0,0,'+((1-sx)*.35)+')';PP.ag.rr(g,-w/2,-h/2,w,h,r);g.fill()}
      g.restore()}
    function move(d){if(!S.cards)return;S.kb=true;var L=S.L,x=S.sel%L.c,y=Math.floor(S.sel/L.c);x=(x+d[0]+L.c)%L.c;y=(y+d[1]+L.r)%L.r;S.sel=y*L.c+x;sfx.play('tick')}
    function end(C){C.stop();S.phase='end';var L=S.L,t=Math.round(S.time);
      if(vs(C)){var a=S.pairs[0],b=S.pairs[1],nz=[nm(C,0),nm(C,1)].map(function(n){return PP.esc(n)}),w=a===b?-1:a>b?0:1;
        if((AI[C.mode]&&w===0)||(C.mode==='v1'&&w===S.me))C.win();
        if(AI[C.mode])sfx.play(w===0?'win':'lose');
        var ti=w<0?'Égalité':AI[C.mode]?(w===0?'Tu gagnes !':'L\'ordi gagne'):C.mode==='v1'&&S.me<2?(w===S.me?'Tu gagnes !':nz[w]+' gagne'):nz[w]+' gagne !';
        var msg=nz[0]+' <b>'+a+'</b> – <b>'+b+'</b> '+nz[1]+'<br>'+S.moves+' coups joués en '+t+' s';
        if(C.mode==='v1'){ov(C,ti,msg,S.me>1?false:C.net.isHost?'Revanche':'Je veux la revanche',function(){v1Start(C)});return}
        ov(C,ti,msg,'Rejouer');return}
      var nb=C.best(L.rk,S.moves,true),rec=C.best(L.rk),rt=S.moves/L.p,gr=rt<=1.3?['MÉMOIRE D\'ÉLÉPHANT','★★★','#3fe09a']:rt<=1.7?['EXCELLENTE MÉMOIRE','★★☆','#3fa9ff']:rt<=2.2?['PAS MAL','★☆☆','#f3c623']:['À RETRAVAILLER','☆☆☆','#f39a1a'];
      if(rt<=1.7)C.win();
      ov(C,'Bravo !','<b>'+S.moves+'</b> coups en '+t+' s · '+L.n+'<br><span style="color:'+gr[2]+';font-weight:700">'+gr[1]+' '+gr[0]+'</span>'+(S.best>=2?' · meilleur combo ×'+S.best:'')+'<br>'+(nb?'Nouveau record en '+L.n+' !':'Record : '+rec+' coups'),'Rejouer')}
  })();

  /* ================= DÉMINEUR ================= */
  (function(){
    var S,LV={easy:[12,8,12],mid:[16,10,26],hard:[20,11,45]};
    function cfg(C){return LV[C.mode]||LV.easy}
    function make(C,sx,sy){var L=cfg(C),w=L[0],h=L[1],m=L[2];S.g=[];for(var x=0;x<w;x++){S.g.push([]);for(var y=0;y<h;y++)S.g[x].push({m:false,n:0,o:false,f:false})}var placed=0;while(placed<m){var x2=Math.random()*w|0,y2=Math.random()*h|0;if(S.g[x2][y2].m||(Math.abs(x2-sx)<=1&&Math.abs(y2-sy)<=1))continue;S.g[x2][y2].m=true;placed++}
      for(x=0;x<w;x++)for(var y3=0;y3<h;y3++){var n=0;nb(x,y3,function(a,b){if(S.g[a][b].m)n++});S.g[x][y3].n=n}}
    function nb(x,y,fn){var L=S.L;for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){var a=x+dx,b=y+dy;if((dx||dy)&&a>=0&&b>=0&&a<L[0]&&b<L[1])fn(a,b)}}
    function open(C,x,y){var c=S.g[x][y];if(c.o||c.f)return;c.o=true;S.left--;if(c.m){S.boom=[x,y];lose(C);return}if(!c.n)nb(x,y,function(a,b){open(C,a,b)})}
    function lose(C){S.over=true;sfx.play('kill');C.shake(14);S.g.forEach(function(col){col.forEach(function(c){if(c.m)c.o=true})});C.stop();setTimeout(function(){C.over('BOUM !','Une mine… Retente ta chance.','Rejouer')},900)}
    function cs(){var L=S.L;return Math.min(Math.floor(900/L[0]),Math.floor(480/L[1]))}
    function org(){var L=S.L,c=cs();return [480-L[0]*c/2,24+(492-L[1]*c)/2]}
    PP.arcade({id:'mines',
      setup:function(C){S={L:cfg(C),g:null,over:false,t0:0,flags:0};S.left=S.L[0]*S.L[1]-S.L[2];C.keysText('Clic gauche : creuser · clic droit (ou appui long) : drapeau · le premier clic est toujours sûr');
        C.over('Démineur',S.L[2]+' mines cachées sur '+S.L[0]+'×'+S.L[1]+'. Les chiffres disent combien de mines touchent la case.<br>Record : <b>'+(C.best(C.mode)?C.best(C.mode)+' s':'—')+'</b>','Jouer');
        if(!S.ctx){C.cv.addEventListener('contextmenu',function(e){if(PP.cur()==='mines')e.preventDefault()})}},
      start:function(C){S.g=null;S.over=false;S.flags=0;S.left=S.L[0]*S.L[1]-S.L[2];S.t0=0},
      mouse:function(C,t,x,y,e){if(!C.running||S.over)return;var c=cs(),o=org(),gx=Math.floor((x-o[0])/c),gy=Math.floor((y-o[1])/c);if(gx<0||gy<0||gx>=S.L[0]||gy>=S.L[1])return;
        if(t==='down'){S.press={x:gx,y:gy,t:performance.now(),right:e.button===2};if(e.button===2)flag(gx,gy)}
        if(t==='up'&&S.press&&!S.press.right&&S.press.x===gx&&S.press.y===gy){if(performance.now()-S.press.t>450)flag(gx,gy);else{if(!S.g){make(C,gx,gy);S.t0=performance.now()}var cl=S.g[gx][gy];if(cl.o&&cl.n){var f=0;nb(gx,gy,function(a,b){if(S.g[a][b].f)f++});if(f===cl.n)nb(gx,gy,function(a,b){open(C,a,b)})}else open(C,gx,gy);sfx.play('tick');
          if(!S.over&&S.left<=0){S.over=true;var tt=Math.round((performance.now()-S.t0)/1000),nbr=C.best(C.mode,tt,true);C.win();sfx.play('win');C.stop();C.over('Déminé !','En <b>'+tt+' s</b>'+(nbr?' · nouveau record !':''),'Rejouer')}}S.press=null}},
      step:function(C){C.hud('<span>Mines <b>'+(S.L[2]-countF())+'</b></span><span>Temps <b>'+(S.t0?Math.round((performance.now()-S.t0)/1000):0)+' s</b></span>')},
      draw:function(C){var g=C.g;g.fillStyle='#24303a';g.fillRect(0,0,960,540);var c=cs(),o=org(),L=S.L,NC=['','#3fa9ff','#3fe09a','#e2361b','#b072e0','#d4a32a','#2fa3a3','#141210','#888'];
        for(var x=0;x<L[0];x++)for(var y=0;y<L[1];y++){var px=o[0]+x*c,py=o[1]+y*c,cl=S.g?S.g[x][y]:{o:false,f:false};
          if(cl.o){g.fillStyle=(x+y)%2?'#e9dfc8':'#f1e8d4';g.fillRect(px,py,c,c);if(cl.m){g.fillStyle=S.boom&&S.boom[0]===x&&S.boom[1]===y?RED:'rgba(0,0,0,.08)';g.fillRect(px,py,c,c);g.fillStyle=INK;g.beginPath();g.arc(px+c/2,py+c/2,c*.24,0,7);g.fill();for(var k=0;k<4;k++){g.save();g.translate(px+c/2,py+c/2);g.rotate(k*Math.PI/4);g.fillRect(-c*.36,-2,c*.72,4);g.restore()}}else if(cl.n)ag.txt(g,cl.n+'',px+c/2,py+c/2+2,c*.62,NC[cl.n])}
          else{g.fillStyle=(x+y)%2?'#6aa84f':'#78b65c';g.fillRect(px,py,c,c);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(px,py,c,3);if(cl.f){g.fillStyle='#fff';g.fillRect(px+c*.42,py+c*.2,3,c*.6);g.fillStyle=RED;g.beginPath();g.moveTo(px+c*.45,py+c*.2);g.lineTo(px+c*.78,py+c*.33);g.lineTo(px+c*.45,py+c*.46);g.fill()}}}}});
    function countF(){var n=0;if(S.g)S.g.forEach(function(col){col.forEach(function(c){if(c.f)n++})});return n}
    function flag(x,y){if(!S.g)return;var c=S.g[x][y];if(c.o)return;c.f=!c.f;sfx.play('ui')}
  })();

  /* ================= PONG NÉON ================= */
  (function(){
    var S,W=960,H=540,PH=96,WIN=7;
    function serve(dir){var a=(Math.random()-.5)*.8;S.b={x:W/2,y:H/2,vx:Math.cos(a)*380*dir,vy:Math.sin(a)*380,tr:[]};S.wait=.8}
    /* contre l'ordi, quel que soit son niveau */
    function bot(C){return C.mode==='solo'||C.mode==='facile'||C.mode==='dur'}
    PP.arcade({id:'pong',
      duo:{j1:{U:['KeyW','KeyZ'],D:['KeyS']},j2:{U:['ArrowUp'],D:['ArrowDown']},get:function(){return S},set:function(s){S=s}},
      setup:function(C){S={p:[H/2,H/2],sc:[0,0],fx:[],mouse:null};serve(1);C.keysText(bot(C)?'Souris ou <kbd>Z</kbd>/<kbd>S</kbd> (ou <kbd>W</kbd>/<kbd>S</kbd>) · premier à '+WIN:'J1 <kbd>Z</kbd>/<kbd>S</kbd> · J2 <kbd>↑</kbd>/<kbd>↓</kbd> · premier à '+WIN);
        C.over('Pong néon','La balle accélère à chaque renvoi. Tape-la avec le bord de la raquette pour l\'angler. Premier à '+WIN+'.','Jouer')},
      start:function(C){S.sc=[0,0];serve(1);S.wait=0},
      mouse:function(C,t,x,y){if(bot(C))S.mouse=y},
      step:function(C,dt){var k=C.keys,sp=520*dt;if(k.KeyW||k.KeyZ)S.p[0]-=sp;if(k.KeyS)S.p[0]+=sp;if(bot(C)&&S.mouse!=null&&!(k.KeyW||k.KeyZ||k.KeyS))S.p[0]+=(S.mouse-S.p[0])*Math.min(1,dt*16);
        if(C.mode==='duel'){if(k.ArrowUp)S.p[1]-=sp;if(k.ArrowDown)S.p[1]+=sp}else{/* ordi : vitesse, lecture de la trajectoire, erreur de placement */var LV=C.mode==='facile'?[.42,.7,75]:C.mode==='dur'?[.8,1,61]:[.58,.85,66],tgt=S.b.vx>0?S.b.y+(S.b.vy*((W-60-S.b.x)/Math.max(1,S.b.vx)))*(LV[1]):H/2;if(S.dir!==(S.b.vx>0)){S.dir=S.b.vx>0;S.err=(Math.random()*2-1)*LV[2]}if(S.b.vx>0)tgt+=S.err||0;tgt=Math.max(0,Math.min(H,Math.abs(((tgt%(2*H))+2*H)%(2*H)>H?2*H-(((tgt%(2*H))+2*H)%(2*H)):(((tgt%(2*H))+2*H)%(2*H)))));S.p[1]+=Math.max(-sp*LV[0],Math.min(sp*LV[0],tgt-S.p[1]))}
        S.p=S.p.map(function(y){return Math.max(PH/2,Math.min(H-PH/2,y))});
        if(S.wait>0){S.wait-=dt;return}var b=S.b;b.tr.push([b.x,b.y]);if(b.tr.length>14)b.tr.shift();b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<10){b.y=10;b.vy=Math.abs(b.vy);sfx.play('tick')}if(b.y>H-10){b.y=H-10;b.vy=-Math.abs(b.vy);sfx.play('tick')}
        [[40,0,1],[W-40,1,-1]].forEach(function(q){var px=q[0],i=q[1],dir=q[2];if((dir>0&&b.vx<0&&b.x<px+14&&b.x>px-10)||(dir<0&&b.vx>0&&b.x>px-14&&b.x<px+10)){if(Math.abs(b.y-S.p[i])<PH/2+10){var off=(b.y-S.p[i])/(PH/2),spd=Math.min(1100,Math.hypot(b.vx,b.vy)*1.07),a=off*1.0;b.vx=Math.cos(a)*spd*dir;b.vy=Math.sin(a)*spd;b.x=px+dir*14;sfx.play('hit');for(var f=0;f<14;f++)S.fx.push({x:b.x,y:b.y,vx:dir*Math.random()*300,vy:(Math.random()-.5)*300,t:1,c:i?BLU:RED})}}});
        if(b.x<-20||b.x>W+20){var w=b.x<0?1:0;S.sc[w]++;C.pop('POINT !',w?'#3fa9ff':'#e2361b','52px');C.shake(6);sfx.play(w===0||C.mode==='duel'?'win':'lose');if(S.sc[w]>=WIN){C.stop();if(bot(C)&&w===0)C.win();C.over(bot(C)?(w===0?'Victoire !':'Perdu'):(w===0?'J1':'J2')+' gagne !',S.sc[0]+' – '+S.sc[1],'Revanche');return}serve(w===0?1:-1)}
        S.fx=S.fx.filter(function(f){f.t-=dt*2;f.x+=f.vx*dt;f.y+=f.vy*dt;return f.t>0})},
      draw:function(C){var g=C.g;g.fillStyle='#07060d';g.fillRect(0,0,W,H);g.strokeStyle='rgba(241,236,226,.15)';g.setLineDash([10,14]);g.lineWidth=3;g.beginPath();g.moveTo(W/2,0);g.lineTo(W/2,H);g.stroke();g.setLineDash([]);
        ag.txt(g,S.sc[0]+'',W/2-90,80,90,'rgba(226,54,27,.5)');ag.txt(g,S.sc[1]+'',W/2+90,80,90,'rgba(63,169,255,.5)');
        g.shadowBlur=24;[[40,0,RED],[W-40,1,BLU]].forEach(function(q){g.shadowColor=q[2];g.fillStyle=q[2];PP.ag.rr(g,q[0]-8,S.p[q[1]]-PH/2,16,PH,8);g.fill()});
        var b=S.b;b.tr.forEach(function(p,i){g.globalAlpha=i/b.tr.length*.4;g.fillStyle='#fff';g.beginPath();g.arc(p[0],p[1],8*i/b.tr.length,0,7);g.fill()});g.globalAlpha=1;g.shadowColor='#fff';g.fillStyle='#fff';g.beginPath();g.arc(b.x,b.y,10,0,7);g.fill();g.shadowBlur=0;
        S.fx.forEach(function(f){g.globalAlpha=f.t;g.fillStyle=f.c;g.fillRect(f.x,f.y,4,4)});g.globalAlpha=1}});
  })();
})();

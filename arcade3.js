/* Pixel Pause — jeux arcade, lot 3 : Quiz, Démineur, Pong néon */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,esc=PP.esc,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff',GRN='#3fe09a';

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
        C.keysText('Clique la bonne réponse ou tape <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> · plus tu réponds vite, plus tu marques · 3 bonnes réponses d\'affilée = bonus');
        if(C.mode==='online'){C.listen(function(m,from){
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

  /* Memory : voir memory.js et memory-jeux.js. Ce style de menu sert encore à d'autres jeux (Débouche-moi…). */
  (function(){
    var css=document.createElement('style');
    css.textContent='.mm-menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;max-width:640px;margin:18px auto 6px;text-align:left}'+
      '.mm-b{display:block;width:100%;background:#f9f6ef;color:#141210;border:2px solid #141210;padding:12px 14px;cursor:pointer;box-shadow:4px 4px 0 #141210;transition:transform .12s,box-shadow .12s;text-align:left;font:inherit}'+
      '.mm-b:hover,.mm-b:focus-visible,.mm-b.gp-focus{transform:translate(-2px,-2px);box-shadow:6px 6px 0 #e2361b;outline:none}'+
      '.mm-b b{display:block;font:400 22px/1.1 Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.02em}'+
      '.mm-b i{display:block;font:normal 12px/1.35 "IBM Plex Mono",monospace;color:#6b655c;margin-top:4px}'+
      '.mm-link{background:none;border:0;color:inherit;opacity:.8;font:600 13px "IBM Plex Mono",monospace;text-decoration:underline;cursor:pointer;margin-top:10px;padding:6px}.mm-link:hover{opacity:1}';
    document.head.appendChild(css);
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

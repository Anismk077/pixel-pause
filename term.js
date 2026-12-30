/* Pixel Pause — Terminal : apprends les commandes Linux en jouant.
   Un faux terminal avec un vrai petit système de fichiers (rien ne touche ton ordi).
   Projets (v111) : 23 mini-tutos d'admin système et réseau (Apache, SSH, DNS, DHCP, Docker…), étape par étape.
   Histoire : 16 missions, de « pwd » à « chmod +x ». Chrono : 60 secondes, trouve la bonne commande le plus vite possible. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',GRN='#3fe09a',BLU='#6fb8ff',W=960,H=540,S;
  var HOME=['home','joueur'],TW=600,LH=19,ROWS=21,COLS=66;
  function D(o){return {d:o||{}}}
  function F(t,x){return {f:t||'',x:!!x}}
  function mkfs(){return D({
    home:D({joueur:D({
      documents:D({'notes.txt':F('Bienvenue sur le serveur pixel.\nPense a ranger ton dossier personnel.'),'liste.txt':F('pain\nlait\noeufs\ncafe')}),
      telechargements:D({'virus.sh':F('echo "je suis un virus"'),'photo.png':F('(une image)')}),
      vieux:D({'brouillon.txt':F('a jeter'),archives:D({'2019.txt':F('tres vieux')})}),
      'lance.sh':F('echo "Serveur demarre ! Bravo, admin."'),
      '.secret':F('Le code du serveur est dans /var/log/pixel.log\nCherche le mot cle avec grep.')})}),
    'var':D({log:D({'pixel.log':F('10:01 demarrage\n10:02 connexion de joueur\n10:03 cle = PIXEL-42\n10:04 sauvegarde ok\n10:05 erreur disque presque plein')})}),
    etc:D({hostname:F('pixel')})})}
  function parts(p){var a=p.charAt(0)==='/'?[]:(p.charAt(0)==='~'?HOME.slice():S.cwd.slice());if(p.charAt(0)==='~')p=p.slice(1);p.split('/').forEach(function(s){if(!s||s==='.')return;if(s==='..')a.pop();else a.push(s)});return a}
  function node(a){var n=S.fs;for(var i=0;i<a.length;i++){if(!n.d||!n.d[a[i]])return null;n=n.d[a[i]]}return n}
  function pstr(a){return '/'+a.join('/')}
  function show(a){var s=pstr(a),h=pstr(HOME);return s===h?'~':s.indexOf(h+'/')===0?'~'+s.slice(h.length):s}
  /* traduit la phrase entière avant de la couper en lignes */
  function TRD(t){t=String(t);return PP.t?PP.t(t):t}
  var ENG=!!PP.lang&&PP.lang!=='fr';
  /* phrases à trous : une version par langue */
  function FE(fr,en){return ENG?en:fr}
  function vd(x){return FE(' Tu voulais dire « '+x+' » ?',' Did you mean “'+x+'”?')}
  function out(t,col){var CO=S.mode==='tutos'?60:COLS;TRD(t).split('\n').forEach(function(l){if(!l.length){S.buf.push({t:'',c:col});return}while(l.length>CO){var k=l.lastIndexOf(' ',CO);if(k<20)k=CO;S.buf.push({t:l.slice(0,k),c:col});l=l.slice(k).replace(/^ /,'')}S.buf.push({t:l,c:col})});if(S.buf.length>400)S.buf.splice(0,S.buf.length-400)}
  function tokens(s){var r=[],cur='',q=null,has=false;for(var i=0;i<s.length;i++){var ch=s.charAt(i);if(q){if(ch===q)q=null;else cur+=ch}else if(ch==='"'||ch==="'"){q=ch;has=true}else if(ch===' '){if(cur.length||has){r.push(cur);cur='';has=false}}else cur+=ch}if(cur.length||has)r.push(cur);return r}
  var MAN={pwd:'pwd : affiche le dossier où tu es.',ls:'ls [-a] [-l] [dossier] : liste les fichiers. -a montre aussi les fichiers cachés (ceux qui commencent par un point).',cd:'cd dossier : change de dossier. « cd .. » remonte d\'un cran, « cd » tout seul revient chez toi.',cat:'cat fichier : affiche le contenu d\'un fichier.',mkdir:'mkdir nom : crée un dossier.',touch:'touch nom : crée un fichier vide.',rm:'rm fichier : supprime un fichier. « rm -r dossier » supprime un dossier et tout son contenu.',cp:'cp source destination : copie un fichier.',mv:'mv source destination : déplace ou renomme.',echo:'echo texte : affiche du texte. « echo texte > fichier » l\'écrit dans un fichier, « >> » l\'ajoute à la fin.',grep:'grep mot fichier : affiche les lignes du fichier qui contiennent le mot.',chmod:'chmod +x fichier : rend un fichier exécutable. On le lance ensuite avec ./fichier',head:'head fichier : affiche le début d\'un fichier.',tail:'tail fichier : affiche la fin d\'un fichier.',wc:'wc -l fichier : compte les lignes d\'un fichier.',whoami:'whoami : affiche ton nom d\'utilisateur.',clear:'clear : efface l\'écran.',history:'history : liste les commandes déjà tapées.',man:'man commande : explique une commande.',help:'help : liste les commandes.',indice:'indice : donne un indice pour la mission (coûte 10 secondes).'};
  function run(line){var X={cmd:'',args:[],line:line};out(prompt()+line,CR);line=line.trim();if(!line)return X;S.hist.push(line);S.hi=S.hist.length;S.ncmd++;
    var tk=tokens(line),red=null,ri=tk.indexOf('>>');if(ri<0)ri=tk.indexOf('>');if(ri>=0){red={ap:tk[ri]==='>>',to:tk[ri+1]};tk=tk.slice(0,ri)}
    var cmd=tk[0]||'',a=tk.slice(1),fl=a.filter(function(x){return x.charAt(0)==='-'&&x.length>1}).join(''),ar=a.filter(function(x){return !(x.charAt(0)==='-'&&x.length>1)});X.cmd=cmd;X.args=ar;X.fl=fl;
    function err(m){out(cmd+' : '+m,'#ff8a6b');X.err=1}
    function need(n){if(ar.length<n){err('il manque un argument. Essaie « man '+cmd+' »');return false}return true}
    function write(p,txt,ap){var pa=parts(p),nm=pa.pop(),par=node(pa);if(!par||!par.d||!nm){err('dossier introuvable');return false}if(par.d[nm]&&par.d[nm].d){err(nm+' est un dossier');return false}par.d[nm]=F(ap&&par.d[nm]?par.d[nm].f+(par.d[nm].f?'\n':'')+txt:txt,par.d[nm]&&par.d[nm].x);return true}
    if(cmd==='pwd')out(pstr(S.cwd));
    else if(cmd==='whoami')out('joueur');
    else if(cmd==='clear')S.buf=[];
    else if(cmd==='history')S.hist.forEach(function(h,i){out((i+1)+'  '+h)});
    else if(cmd==='help')out(FE('Commandes : ','Commands: ')+Object.keys(MAN).join(', ')+FE('\nTape « man commande » pour une explication.','\nType “man command” for an explanation.'),YEL);
    else if(cmd==='man'){if(need(1))out(MAN[ar[0]]||('pas de manuel pour '+ar[0]),YEL)}
    else if(cmd==='indice'||(ENG&&cmd==='hint')){if(S.mode==='story'&&MIS[S.mi])showHint();else out('Pas d\'indice ici.',YEL)}
    else if(cmd==='sudo')out('joueur n\'est pas dans le fichier sudoers. Bien tenté.','#ff8a6b');
    else if(cmd==='ls'){var p=ar[0]?parts(ar[0]):S.cwd,n=node(p);if(!n)err('dossier introuvable : '+ar[0]);else if(!n.d)out(ar[0]);else{var all=fl.indexOf('a')>=0,names=Object.keys(n.d).filter(function(k){return all||k.charAt(0)!=='.'}).sort();X.lsA=all;
        if(fl.indexOf('l')>=0)names.forEach(function(k){var c=n.d[k];out((c.d?'d':'-')+'rw'+(c.d||c.x?'x':'-')+'  joueur  '+(c.d?'    -':('     '+c.f.length).slice(-5))+'  '+k+(c.d?'/':''),c.d?BLU:c.x?GRN:CR)});
        else if(names.length)S.buf.push({t:'',segs:names.map(function(k){var c=n.d[k];return {t:k+(c.d?'/':''),c:c.d?BLU:c.x?GRN:CR}})});}}
    else if(cmd==='cd'){var p2=ar[0]?parts(ar[0]):HOME.slice(),n2=node(p2);if(!n2)err('dossier introuvable : '+ar[0]);else if(!n2.d)err(ar[0]+' n\'est pas un dossier');else S.cwd=p2}
    else if(cmd==='cat'||cmd==='head'||cmd==='tail'){if(need(1))ar.forEach(function(f){var n3=node(parts(f));if(!n3)err('fichier introuvable : '+f);else if(n3.d)err(f+' est un dossier');else{var ls=n3.f.split('\n');if(cmd==='head')ls=ls.slice(0,10);if(cmd==='tail')ls=ls.slice(-10);var txt=ls.join('\n');if(red){write(red.to,txt,red.ap)}else out(txt);X.read=pstr(parts(f))}})}
    else if(cmd==='wc'){if(need(1)){var n4=node(parts(ar[0]));if(!n4||n4.d)err('fichier introuvable : '+ar[0]);else out((n4.f?n4.f.split('\n').length:0)+' '+ar[0])}}
    else if(cmd==='mkdir'){if(need(1))ar.forEach(function(f){var pa=parts(f),nm=pa.pop(),par=node(pa);if(!par||!par.d)err('dossier introuvable');else if(par.d[nm])err(nm+' existe déjà');else par.d[nm]=D()})}
    else if(cmd==='touch'){if(need(1))ar.forEach(function(f){var pa=parts(f),nm=pa.pop(),par=node(pa);if(!par||!par.d)err('dossier introuvable');else if(!par.d[nm])par.d[nm]=F('')})}
    else if(cmd==='rm'){if(need(1))ar.forEach(function(f){var pa=parts(f),nm=pa.pop(),par=node(pa);if(!par||!par.d||!par.d[nm])err('introuvable : '+f);else if(par.d[nm].d&&!/r/i.test(fl))err(f+' est un dossier (utilise rm -r)');else if(pstr(S.cwd).indexOf(pstr(pa.concat([nm])))===0)err('tu es dedans, sors d\'abord du dossier');else delete par.d[nm]})}
    else if(cmd==='cp'||cmd==='mv'){if(need(2)){var sp=parts(ar[0]),sn=sp[sp.length-1],src=node(sp),dp=parts(ar[1]),dn=node(dp);
        if(!src)err('introuvable : '+ar[0]);else if(src.d&&cmd==='cp'&&!/r/i.test(fl))err(ar[0]+' est un dossier (utilise cp -r)');else{if(dn&&dn.d){dp.push(sn)}var nm2=dp.pop(),par2=node(dp);if(!par2||!par2.d)err('dossier introuvable');else{par2.d[nm2]=JSON.parse(JSON.stringify(src));if(cmd==='mv'){var spp=sp.slice(0,-1);delete node(spp).d[sn]}}}}}
    else if(cmd==='echo'){var txt2=a.join(' ');if(red){if(!red.to)err('il manque le nom du fichier après >');else write(red.to,txt2,red.ap)}else out(txt2)}
    else if(cmd==='grep'){if(need(2)){var n5=node(parts(ar[1]));if(!n5||n5.d)err('fichier introuvable : '+ar[1]);else{var ci=/i/.test(fl),w=ci?ar[0].toLowerCase():ar[0],hit=n5.f.split('\n').filter(function(l){return (ci?l.toLowerCase():l).indexOf(w)>=0});if(hit.length)out(hit.join('\n'),GRN);X.grep={w:ar[0],p:pstr(parts(ar[1])),n:hit.length}}}}
    else if(cmd==='chmod'){if(need(1)){var tgt=ar[ar.length-1],n6=node(parts(tgt));if(!n6||n6.d)err('fichier introuvable : '+tgt);else if(a.indexOf('+x')>=0||/7|5/.test(ar[0]))n6.x=true;else if(a.indexOf('-x')>=0)n6.x=false;else err('essaie : chmod +x '+tgt)}}
    else if(cmd.indexOf('./')===0){var n7=node(parts(cmd));if(!n7||n7.d)err('fichier introuvable');else if(!n7.x)err('permission non accordée (rends-le exécutable avec chmod +x)');else{var m=/^echo\s+"?([^"]*)"?/.exec(n7.f);out(m?m[1]:'(rien)',GRN);X.exec=pstr(parts(cmd))}}
    else{out(cmd+FE(' : commande introuvable. Tape « help » pour la liste.',': command not found. Type “help” for the list.'),'#ff8a6b');X.err=1}
    return X}
  function prompt(){if(S.mode==='tutos')return tprompt();return 'joueur@pixel:'+show(S.cwd)+'$ '}
  function at(p){return node(parts(p))}
  var MIS=[
    {s:['pwd'],t:'Tu viens d\'arriver sur le serveur. Affiche le dossier dans lequel tu te trouves.',h:'la commande s\'appelle pwd',ok:function(X){return X.cmd==='pwd'}},
    {s:['ls'],t:'Regarde ce qu\'il y a dans ce dossier.',h:'ls liste les fichiers',ok:function(X){return X.cmd==='ls'&&!X.err}},
    {s:['cd documents'],t:'Entre dans le dossier documents.',h:'cd documents',ok:function(){return pstr(S.cwd)==='/home/joueur/documents'}},
    {s:['cat notes.txt'],t:'Lis le fichier notes.txt.',h:'cat notes.txt',ok:function(X){return X.read==='/home/joueur/documents/notes.txt'}},
    {s:['cd ..'],t:'Reviens dans ton dossier personnel (un cran au-dessus).',h:'cd .. remonte d\'un dossier',ok:function(){return pstr(S.cwd)==='/home/joueur'}},
    {s:['mkdir projets'],t:'Crée un dossier qui s\'appelle projets.',h:'mkdir projets',ok:function(){var n=at('~/projets');return !!(n&&n.d)}},
    {s:['touch projets/todo.txt'],t:'Crée un fichier vide todo.txt dans le dossier projets.',h:'touch projets/todo.txt',ok:function(){var n=at('~/projets/todo.txt');return !!(n&&!n.d)}},
    {s:['echo site > projets/todo.txt'],t:'Écris le mot site dans projets/todo.txt, sans ouvrir d\'éditeur.',h:'echo site > projets/todo.txt',ok:function(){var n=at('~/projets/todo.txt');return !!(n&&!n.d&&/site/i.test(n.f))}},
    {s:['cp projets/todo.txt copie.txt'],t:'Fais une copie de projets/todo.txt qui s\'appelle copie.txt (dans ton dossier personnel).',h:'cp projets/todo.txt copie.txt',ok:function(){var n=at('~/copie.txt');return !!(n&&!n.d&&/site/i.test(n.f))}},
    {s:['mv copie.txt backup.txt'],t:'Renomme copie.txt en backup.txt.',h:'mv copie.txt backup.txt',ok:function(){return !at('~/copie.txt')&&!!at('~/backup.txt')}},
    {s:['ls -a'],t:'Il y a un fichier caché ici. Affiche aussi les fichiers cachés.',h:'ls -a',ok:function(X){return X.cmd==='ls'&&X.lsA}},
    {s:['cat .secret'],t:'Lis le fichier caché .secret.',h:'cat .secret',ok:function(X){return X.read==='/home/joueur/.secret'}},
    {s:['grep cle /var/log/pixel.log'],t:'Trouve la ligne qui contient le mot cle dans /var/log/pixel.log.',h:'grep cle /var/log/pixel.log',ok:function(X){return X.grep&&X.grep.p==='/var/log/pixel.log'&&X.grep.n>0&&/cle/i.test(X.grep.w)}},
    {s:['rm telechargements/virus.sh'],t:'Un virus traîne : supprime telechargements/virus.sh.',h:'rm telechargements/virus.sh',ok:function(){return !at('~/telechargements/virus.sh')&&!!at('~/telechargements')}},
    {s:['rm -r vieux'],t:'Supprime le dossier vieux et tout ce qu\'il contient.',h:'rm -r vieux',ok:function(){return !at('~/vieux')}},
    {s:['chmod +x lance.sh','./lance.sh'],t:'Dernière étape : rends lance.sh exécutable, puis lance-le.',h:'chmod +x lance.sh puis ./lance.sh',ok:function(X){return X.exec==='/home/joueur/lance.sh'}}];
  var QS=[['afficher le dossier courant',['pwd']],['lister les fichiers',['ls']],['lister aussi les fichiers cachés',['ls -a','ls -la','ls -al']],['remonter dans le dossier parent',['cd ..','cd ../']],['revenir dans ton dossier personnel',['cd','cd ~','cd ~/']],['créer le dossier test',['mkdir test']],['créer le fichier vide a.txt',['touch a.txt']],['afficher le contenu de a.txt',['cat a.txt']],['supprimer le fichier a.txt',['rm a.txt']],['supprimer le dossier vieux et son contenu',['rm -r vieux','rm -rf vieux','rm -fr vieux','rm -R vieux','rm -r vieux/','rm -rf vieux/']],['copier a.txt vers b.txt',['cp a.txt b.txt']],['renommer a.txt en b.txt',['mv a.txt b.txt']],['déplacer a.txt dans le dossier docs',['mv a.txt docs','mv a.txt docs/']],['chercher le mot erreur dans log.txt',['grep erreur log.txt']],['savoir quel utilisateur tu es',['whoami']],['effacer l\'écran',['clear']],['rendre run.sh exécutable',['chmod +x run.sh']],['lancer le script run.sh du dossier courant',['./run.sh']],['lire le manuel de ls',['man ls']],['compter les lignes de a.txt',['wc -l a.txt']],['afficher le début de a.txt',['head a.txt']],['afficher la fin de a.txt',['tail a.txt']],['écrire bonjour dans a.txt',['echo bonjour > a.txt']],['ajouter bonjour à la fin de a.txt',['echo bonjour >> a.txt']],['entrer dans le dossier docs',['cd docs','cd docs/']],['lister les fichiers avec les détails',['ls -l']]];
  /* v83 : bouton Indice — toutes les commandes de la mission, dans l'ordre (+10 s, une fois par mission) */
  function hintSteps(){var m=MIS[S.mi];if(!m)return [];var l=m.s.slice();if(S.mi>=5&&pstr(S.cwd)!==pstr(HOME))l.unshift('cd ~');return l}
  function showHint(){if(S.mode!=='story'||S.over||!MIS[S.mi]||(S.hintOpen&&S.hintM===S.mi))return;if(S.hintM!==S.mi){S.hintM=S.mi;S.pen+=10;PP.sfx.play('ui')}S.hintOpen=true;out(FE('Indice (+10 s) : tape ','Hint (+10 s): type ')+hintSteps().map(function(c,i){return (i+1)+') '+c}).join('   '),YEL)}
  function norm(s){return String(s).trim().replace(/["']/g,'').replace(/\s+/g,' ')}
  function nextQ(){var i;do{i=Math.floor(Math.random()*QS.length)}while(i===S.qi&&QS.length>1);S.qi=i}
  function fresh(C){S={mode:C.mode==='chrono'||C.mode==='tutos'?C.mode:'story',fs:mkfs(),cwd:HOME.slice(),buf:[],hist:[],hi:0,inp:'',mi:0,t:0,pen:0,ncmd:0,over:false,tt:0,score:0,time:60,qi:-1,flash:0};
    if(S.mode==='tutos'){tFresh();return}
    if(S.mode==='story'){out('Bienvenue sur le serveur pixel. Les missions sont à droite.',YEL);out('Tape « help » pour la liste des commandes, « indice » si tu bloques.',YEL);out('')}
    else{out('Chrono : tape la commande demandée à droite, puis Entrée.',YEL);out('');nextQ()}}
  function done(C){S.over=true;C.stop();sfx.play('win');var sec=Math.round(S.t+S.pen),nb=C.best('t',sec,true);C.win();C.pop('SERVEUR SAUVÉ !',GRN,'54px');
    setTimeout(function(){C.over('Mission accomplie','Les 16 missions en <b>'+sec+' s</b> et '+S.ncmd+' commandes'+(S.pen?' (dont '+S.pen+' s d\'indices)':'')+'.'+(nb?'<br><b>Nouveau record !</b>':'<br>Record : '+C.best('t')+' s')+'<br>Tu connais maintenant : pwd, ls, cd, cat, mkdir, touch, echo, cp, mv, grep, rm et chmod.','Rejouer')},900)}
  function enter(C){var line=S.inp;S.inp='';
    if(S.mode==='chrono'){out('$ '+line,CR);var q=QS[S.qi],good=q[1].some(function(a){return norm(a)===norm(line)});
      if(good){S.score++;S.flash=.3;S.fok=1;sfx.play('pickup');out('Correct !',GRN)}else{S.time=Math.max(0,S.time-3);S.flash=.3;S.fok=0;sfx.play('lose');out('Raté. Il fallait : '+q[1][0],'#ff8a6b')}nextQ();return}
    var X=run(line);if(S.over)return;var guard=0;
    while(MIS[S.mi]&&guard++<3){var okk=false;try{okk=MIS[S.mi].ok(X)}catch(e){}if(!okk)break;S.mi++;S.hintOpen=false;sfx.play('pickup');S.flash=.4;S.fok=1;out('Mission '+S.mi+'/'+MIS.length+' réussie.',GRN);X={cmd:'',args:[]};if(S.mi>=MIS.length){done(C);return}}
    if(X.err)sfx.play('tick')}
  function complete(){var m=/(\S*)$/.exec(S.inp),w=m?m[1]:'';if(S.inp.indexOf(' ')<0){var cs=Object.keys(MAN).filter(function(k){return k.indexOf(w)===0});if(cs.length===1)S.inp=cs[0]+' ';return}
    var sl=w.lastIndexOf('/'),dir=sl>=0?w.slice(0,sl+1):'',pre=sl>=0?w.slice(sl+1):w,n=node(parts(dir||'.'));if(!n||!n.d)return;var c=Object.keys(n.d).filter(function(k){return k.indexOf(pre)===0&&(pre.length||k.charAt(0)!=='.')});
    if(c.length===1)S.inp=S.inp.slice(0,S.inp.length-w.length)+dir+c[0]+(n.d[c[0]].d?'/':' ');else if(c.length>1){out(c.join('  '),'#9a968c')}}
  function wrap(g,txt,x,y,w,lh,col,size){g.font='500 '+size+'px "IBM Plex Mono", monospace';g.fillStyle=col;g.textAlign='left';g.textBaseline='middle';var line='',yy=y;TRD(txt).split(' ').forEach(function(wd){var t=line?line+' '+wd:wd;if(g.measureText(t).width>w&&line){g.fillText(line,x,yy);yy+=lh;line=wd}else line=t});if(line)g.fillText(line,x,yy);return yy+lh}
  /* ===================== v111 : PROJETS (mini-tutos étape par étape) ===================== */
  var TU=window.PP_TUTOS||[],TMAN=window.PP_TUTOS_MAN||{},LVC=['', '#3fbf6a',YEL,RED],LVN=['','Débutant','Intermédiaire','Avancé'],ORA='#ff8a6b';
  var KNOWN='sudo apt apt-get systemctl service nano vi vim cat ls cd pwd mkdir rm cp mv echo tee grep ip ping ss curl wget chmod chown chgrp adduser useradd usermod deluser userdel groupadd addgroup groups id su whoami exit logout passwd mariadb mysql php a2ensite a2dissite a2enmod apache2ctl apachectl ufw dhcpd ssh ssh-keygen ssh-copy-id sshd docker newgrp host dig nslookup named-checkconf named-checkzone rndc fail2ban-client openssl tar crontab journalctl df free uptime ps du tail head testparm smbpasswd smbclient ifdown ifup dhcp-lease-list mysql_secure_installation mariadb-secure-installation hostname man clear help indice history'.split(' ');
  function tSave(){var o={};try{o=JSON.parse(PP.text('term-tutos')||'{}')}catch(e){}return o}
  function tDone(id,st,sec){var o=tSave(),p=o[id];if(!p||st>p.s||(st===p.s&&sec<p.t))o[id]={s:st,t:sec};PP.text('term-tutos',JSON.stringify(o))}
  function nsh(s){s=String(s).trim().replace(/\s+/g,' ').replace(/[‘’`]/g,"'").replace(/[“”«»]/g,'"').replace(/'/g,'"');return s.replace(/^(sudo )?apt-get /,'$1apt ').replace(/ -y(?= |$)/g,'').replace(/^(sudo )?(systemctl \w+( --now)? [\w@-]+)\.service$/,'$1$2')}
  function loose(s){return nsh(s).replace(/ ?([(),;=<>{}\[\]]) ?/g,'$1')}
  function form(st,s){return st.sql?loose(s).toLowerCase():st.ed?loose(s):nsh(s)}
  function accepts(st,line){var f=form(st,line);if(st.c.some(function(c){return form(st,c)===f}))return true;return !!(st.ok&&(st.ok.test(f)||st.ok.test(nsh(line))))}
  function lev(a,b){var m=a.length,n=b.length,d=[],i,j;for(i=0;i<=m;i++)d[i]=[i];for(j=0;j<=n;j++)d[0][j]=j;for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
  function tprompt(){if(S.ed)return '';return S.pr||(S.u+'@'+S.h+':'+S.d+(S.u==='root'?'# ':'$ '))}
  function tFresh(){S.tu=-1;S.flt=0;S.buf=[];S.btns=[]}
  function tOpen(i){var T=TU[i];if(!T)return;S.tu=i;S.si=0;S.u='anis';S.h=T.h||'srv-debian';S.d='~';S.pr=null;S.ed=null;S.nerr=0;S.nh=0;S.hs={};S.t=0;S.buf=[];S.hist=[];S.hi=0;S.inp='';S.over=false;
    out(T.n.toUpperCase(),YEL);out(T.intro,'#d8d4ca');out('');out('Tape les commandes une par une. « indice » si tu bloques, « explique » pour relire le pourquoi, « menu » pour changer de projet.','#9a968c');out('')}
  function step(){return S.tu>=0?TU[S.tu].steps[S.si]:null}
  function tHint(){var st=step();if(!st||S.over)return;if(!S.hs[S.si]){S.hs[S.si]=1;S.nh++;sfx.play('ui')}out(FE('💡 Indice : '+(st.ed?'écris la ligne ':'tape ')+'« '+st.c[0]+' »','💡 Hint: '+(st.ed?'write the line ':'type ')+'“'+st.c[0]+'”'),YEL);if(S.ed){S.edMsg=FE('Indice : écris la ligne « '+st.c[0]+' »','Hint: write the line “'+st.c[0]+'”');S.edBad=null}}
  function sudoErr(cmd){if(/^apt/.test(cmd))return FE("E: Impossible d'ouvrir le fichier verrou /var/lib/dpkg/lock-frontend - open (13: Permission non accordée)\nE: Impossible d'obtenir le verrou de dpkg. Avez-vous les droits du superutilisateur ?","E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock, are you root?");
    if(/^systemctl/.test(cmd))return 'Failed to '+(cmd.split(' ')[1]||'run')+' '+(cmd.split(' ').pop())+'.service: Interactive authentication required.';
    if(/^(nano|vi|vim) /.test(cmd))return FE('[ Le fichier '+cmd.split(' ').pop()+' n\'est pas accessible en écriture ]','[ File '+cmd.split(' ').pop()+' is unwritable ]');
    return (cmd.split(' ')[0])+FE(' : Permission non accordée',': Permission denied')}
  function why(st,line){var f=nsh(line),fl=form(st,line),i,m;
    if(st.e)for(i=0;i<st.e.length;i++)if(st.e[i][0].test(f)||st.e[i][0].test(fl))return {m:st.e[i][1]};
    if(!st.ed&&!st.sql&&!/^sudo /.test(f)&&accepts(st,'sudo '+line))return {r:sudoErr(f),m:'Cette commande modifie le système : il faut les droits root. Ajoute sudo devant.'};
    if(st.sql&&!/;$/.test(f)&&accepts(st,line+';'))return {r:'    -> ',m:'Il manque le point-virgule final : MariaDB attend la suite de la requête.'};
    var exp=form(st,st.c[0]).split(' '),got=fl.split(' ');for(i=0;i<exp.length&&i<got.length;i++)if(exp[i]!==got[i])break;
    if(i===0){var w=got[0]||'',near=lev(w,exp[0])<=2&&w!==exp[0];
      if(st.ed)return {m:FE('Ce n\'est pas la ligne attendue.','This is not the expected line.')+(near?vd(exp[0]):'')+FE(' Relis la consigne à droite.',' Read the task on the right again.')};
      if(st.sql)return {r:'ERROR 1064 (42000): You have an error in your SQL syntax near \''+line.slice(0,24)+'\'',m:FE('Ce n\'est pas la requête attendue.','This is not the expected query.')+(near?vd(exp[0].toUpperCase()):'')};
      if(KNOWN.indexOf(w)<0)return {r:'bash: '+w+FE(' : commande introuvable',': command not found'),m:near?FE('Faute de frappe ? Tu voulais dire « '+exp[0]+' ».','A typo? Did you mean “'+exp[0]+'”?'):FE('Cette commande n\'existe pas ici. Tape « indice » si tu bloques.','This command does not exist here. Type “hint” if you are stuck.')};
      return {m:FE('Bonne commande, mauvais moment : ce n\'est pas « '+w+' » qu\'il faut pour cette étape.','Good command, wrong time: “'+w+'” is not what this step needs.')+(near?vd(exp[0]):'')}}
    if(i<exp.length&&i<got.length){var ok=got.slice(0,i).join(' '),nr=lev(got[i],exp[i])<=2;return {r:st.ed||st.sql?null:(/^sudo apt install/.test(f)&&i>=3?FE('E: Impossible de trouver le paquet ','E: Unable to locate package ')+got[i]:null),m:FE('Le début « '+ok+' » est bon, mais « '+got[i]+' » ne va pas.','The start “'+ok+'” is right, but “'+got[i]+'” is wrong.')+(nr?vd(exp[i]):'')}}
    if(got.length<exp.length)return {m:'C\'est le bon début, mais il manque la suite de la commande.'};
    return {m:'Il y a quelque chose en trop à la fin : « '+got.slice(exp.length).join(' ')+' ».'}}
  function tFinish(C){var T=TU[S.tu],sec=Math.round(S.t),st=S.nh===0&&S.nerr<=2?3:S.nh<=2&&S.nerr<=6?2:1,prev=tSave()[T.id];S.over=true;C.stop();sfx.play('win');tDone(T.id,st,sec);C.win();C.pop('PROJET RÉUSSI !',GRN,'54px');
    var n=Object.keys(tSave()).length,nx=TU[S.tu+1];
    setTimeout(function(){C.over(T.n,'<b>'+'★★★'.slice(0,st)+'☆☆☆'.slice(0,3-st)+'</b> · '+T.steps.length+' étapes en '+sec+' s, '+S.nerr+' erreur'+(S.nerr>1?'s':'')+', '+S.nh+' indice'+(S.nh>1?'s':'')+'.'+(prev&&prev.s>=st?'':'<br><b>Nouveau record !</b>')+'<br>Tu sais maintenant utiliser : '+T.fin+(T.note?'<br><small>'+T.note+'</small>':'')+'<br>Projets terminés : <b>'+n+' / '+TU.length+'</b>','Projet suivant',function(){var k=S.tu+1<TU.length?S.tu+1:-1;S.over=false;if(k<0)tFresh();else tOpen(k);C.go()})},900)}
  function tEnter(C){var line=S.inp;S.inp='';var st=step();if(!st)return;
    if(S.ed){if(!line.trim())return}else out(tprompt()+line,CR);
    var l=line.trim();if(!l)return;S.hist.push(l);S.hi=S.hist.length;S.ncmd++;
    if(accepts(st,l)){
      if(st.nano)S.ed={f:st.nano,lines:st.show&&st.show!=='(fichier vide)'?st.show.split('\n'):[]};
      if(st.ed&&S.ed)S.ed.lines.push(l);S.edMsg=null;
      if(st.save&&S.ed){var nl=S.ed.lines.length;out(FE('[ '+nl+' ligne'+(nl>1?'s':'')+' écrite'+(nl>1?'s':'')+' dans '+S.ed.f+' ]','[ Wrote '+nl+' line'+(nl>1?'s':'')+' to '+S.ed.f+' ]'),'#9a968c');S.ed=null}
      if(st.o)out(st.o);
      if(st.set){if(st.set.u)S.u=st.set.u;if(st.set.h)S.h=st.set.h;if(st.set.d)S.d=st.set.d}
      if('pr' in st)S.pr=st.pr;
      S.si++;S.flash=.35;S.fok=1;sfx.play('pickup');
      if(!st.ed||st.save)out('✔ Étape '+S.si+'/'+TU[S.tu].steps.length+' validée',GRN);
      if(S.si>=TU[S.tu].steps.length){tFinish(C);return}
      return}
    var lw=l.toLowerCase();
    if(lw==='indice'||lw==='hint'){tHint();return}
    if(lw==='explique'||lw==='pourquoi'||lw==='explain'||lw==='why'){out('ℹ '+(st.w||st.t),BLU);return}
    if(lw==='menu'||lw==='quitter'){tFresh();return}
    if(!S.ed){
      if(lw==='clear'){S.buf=[];return}
      if(lw==='help'||lw==='aide'){out('Pendant un projet : indice, explique, man commande, clear, history, menu.\nLa consigne est à droite. Tu peux taper apt-get ou apt, avec ou sans -y.',YEL);return}
      if(lw==='history'){S.hist.forEach(function(h,i){out((i+1)+'  '+h)});return}
      if(/^man /.test(lw)){var mk=lw.split(' ')[1];out(TMAN[mk]||(FE('Pas de page pour « '+mk+' » ici. Essaie man apt, man systemctl, man chmod…','No page for “'+mk+'” here. Try man apt, man systemctl, man chmod…')),YEL);return}
      if(!S.pr&&lw==='whoami'){out(S.u);return}
      if(!S.pr&&lw==='hostname'){out(S.h);return}
      if(!S.pr&&lw==='pwd'){out(S.d==='~'?'/home/'+S.u:S.d);return}}
    var r=why(st,l);S.nerr++;S.flash=.35;S.fok=0;sfx.play('tick');
    if(S.ed){S.edMsg=r.m;S.edBad=l;out('nano · ligne refusée : '+l,ORA)}else if(r.r)out(r.r,ORA);
    out('💡 '+r.m,YEL)}
  function tComplete(){var st=step();if(!st)return;var e=st.c[0],f=S.inp;if(e.indexOf(f)!==0||f===e)return;var rest=e.slice(f.length),sp=rest.indexOf(' ',rest.charAt(0)===' '?1:0);S.inp=f+(sp<0?rest:rest.slice(0,sp+1))}
  function hit(x,y){var b=null;(S.btns||[]).forEach(function(r){if(x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3])b=r});return b}
  function btn(g,x,y,w,h,label,fn,on,col){var hv=S.mx>=x&&S.mx<=x+w&&S.my>=y&&S.my<=y+h;g.fillStyle=on?INK:hv?'#fff':'#fbf8f1';ag.rr(g,x,y,w,h,6);g.fill();g.strokeStyle=col||INK;g.lineWidth=2;g.stroke();ag.mono(g,label,x+w/2,y+h/2+1,12,on?CR:INK);S.btns.push([x,y,w,h,fn])}
  function list(){return TU.map(function(t,i){return i}).filter(function(i){return !S.flt||TU[i].lv===S.flt})}
  function drawMenu(C){var g=C.g,sv=tSave(),nd=0,ns=0;S.btns=[];Object.keys(sv).forEach(function(k){nd++;ns+=sv[k].s});
    g.fillStyle=CR;g.fillRect(0,0,W,H);ag.txt(g,'PROJETS',20,40,38,INK,'left');ag.mono(g,TU.length+' MINI-TUTOS · '+nd+' TERMINÉS · ★ '+ns+' / '+TU.length*3,W-20,40,12,'rgba(20,18,16,.65)','right');
    g.fillStyle=INK;g.fillRect(20,64,W-40,3);g.fillStyle=RED;g.fillRect(20,64,Math.max(4,(W-40)*nd/TU.length),3);
    ['Tous','Débutant','Intermédiaire','Avancé'].forEach(function(l,i){btn(g,20+i*128,76,120,26,l.toUpperCase(),function(){S.flt=i},S.flt===i)});
    var L=list(),cw=224,ch=S.flt?84:62,gap=8,y0=112;L.forEach(function(ti,k){var T=TU[ti],x=20+(k%4)*(cw+gap),y=y0+Math.floor(k/4)*(ch+gap),hv=S.mx>=x&&S.mx<=x+cw&&S.my>=y&&S.my<=y+ch,p=sv[T.id];
      g.fillStyle=hv?'#fff':'#fbf8f1';ag.rr(g,x,y,cw,ch,6);g.fill();g.strokeStyle=INK;g.lineWidth=hv?3:2;g.stroke();g.fillStyle=LVC[T.lv];g.fillRect(x+2,y+2,7,ch-4);
      ag.mono(g,(ti<9?'0':'')+(ti+1)+' · '+T.cat.toUpperCase(),x+18,y+14,10,'rgba(20,18,16,.6)','left');
      var fz=18;g.font='400 '+fz+'px Anton, Impact, sans-serif';while(fz>12&&g.measureText(T.n).width>cw-28){fz--;g.font='400 '+fz+'px Anton, Impact, sans-serif'}ag.txt(g,T.n,x+18,y+35,fz,INK,'left');
      ag.mono(g,T.steps.length+' étapes',x+18,y+ch-12,10,'rgba(20,18,16,.55)','left');
      ag.mono(g,p?'★★★'.slice(0,p.s)+'☆☆☆'.slice(0,3-p.s):LVN[T.lv],x+cw-10,y+ch-12,p?13:10,p?'#c98a00':LVC[T.lv]==YEL?'#a8840c':LVC[T.lv],'right');
      var ti0=TRD(T.intro);if(S.flt)wrap(g,ti0.length>70?ti0.slice(0,68)+'…':ti0,x+18,y+52,cw-28,13,'rgba(20,18,16,.7)',10);
      S.btns.push([x,y,cw,ch,function(){tOpen(ti)}])});
    ag.mono(g,'Clique sur un projet · rien ne touche ton vrai ordi',W/2,H-10,10,'rgba(20,18,16,.5)')}
  function drawTerm(C,x0,y0,w0,h0,cols,title,pr){var g=C.g;g.fillStyle='rgba(0,0,0,.4)';ag.rr(g,x0+5,y0+6,w0,h0,10);g.fill();g.fillStyle='#0f1114';ag.rr(g,x0,y0,w0,h0,10);g.fill();g.strokeStyle=S.flash>0?(S.fok?GRN:RED):'#3a3d44';g.lineWidth=S.flash>0?3:2;g.stroke();
    g.save();ag.rr(g,x0,y0,w0,h0,10);g.clip();g.fillStyle='#2a2d33';g.fillRect(x0,y0,w0,26);g.restore();[RED,YEL,GRN].forEach(function(c,i){g.fillStyle=c;g.beginPath();g.arc(x0+18+i*18,y0+13,5.5,0,7);g.fill()});ag.mono(g,title,x0+w0/2,y0+13,12,'#b8b4aa');
    g.font='500 14px "IBM Plex Mono", monospace';g.textAlign='left';g.textBaseline='middle';var rows=Math.floor((h0-40)/LH);
    var full=pr+S.inp,inLines=[];for(var i=0;i<Math.max(1,full.length);i+=cols)inLines.push(full.slice(i,i+cols));if(full.length&&full.length%cols===0)inLines.push('');
    var vis=S.buf.slice(-(rows-inLines.length)),y=y0+44;
    vis.forEach(function(l){if(l.segs){var xx=x0+14;l.segs.forEach(function(s){if(xx+g.measureText(s.t).width>x0+w0-10){y+=LH;xx=x0+14}g.fillStyle=s.c;g.fillText(s.t,xx,y);xx+=g.measureText(s.t+'  ').width})}else{g.fillStyle=l.c||'#d8d4ca';g.fillText(l.t,x0+14,y)}y+=LH});
    if(!S.over)inLines.forEach(function(l,li){var px=x0+14;if(li===0){g.fillStyle=GRN;g.fillText(pr,px,y);g.fillStyle=CR;g.fillText(l.slice(pr.length),px+g.measureText(pr).width,y)}else{g.fillStyle=CR;g.fillText(l,px,y)}
      if(li===inLines.length-1&&Math.floor(S.tt*2)%2===0&&C.running){g.fillStyle=CR;g.fillRect(px+g.measureText(l).width+1,y-8,8,16)}y+=LH})}
  function drawNano(C,x0,y0,w0,h0){var g=C.g,E=S.ed;g.fillStyle='#0f1114';ag.rr(g,x0,y0,w0,h0,10);g.fill();g.strokeStyle=S.flash>0?(S.fok?GRN:RED):'#3a3d44';g.lineWidth=S.flash>0?3:2;g.stroke();
    g.fillStyle='#d8d4ca';g.fillRect(x0+2,y0+2,w0-4,22);g.font='600 13px "IBM Plex Mono", monospace';g.textBaseline='middle';g.fillStyle='#0f1114';g.textAlign='left';g.fillText('  GNU nano 7.2',x0+8,y0+13);g.textAlign='center';g.fillText(E.f,x0+w0/2,y0+13);
    g.font='500 14px "IBM Plex Mono", monospace';g.textAlign='left';var rows=Math.floor((h0-90)/LH),ls=E.lines.slice(-(rows-1)),y=y0+44;
    ls.forEach(function(l){g.fillStyle=/^\s*[#;]|^\/\//.test(l)?'#7f8a99':'#d8d4ca';g.fillText(l.slice(0,62),x0+12,y);y+=LH});
    g.fillStyle=CR;g.fillText(S.inp.slice(-60),x0+12,y);if(Math.floor(S.tt*2)%2===0&&C.running){g.fillRect(x0+12+g.measureText(S.inp.slice(-60)).width+1,y-8,8,16)}
    var by=y0+h0-50;if(S.edMsg){var ey=by-30-(S.edBad?18:0);g.fillStyle='rgba(243,198,35,.12)';g.fillRect(x0+8,ey-14,w0-16,S.edBad?54:40);if(S.edBad){g.fillStyle=ORA;g.font='500 12px "IBM Plex Mono", monospace';g.fillText('Ligne refusée : '+S.edBad.slice(0,50),x0+14,ey-2);ey+=18}var ms='💡 '+S.edMsg,ws=ms.split(' '),ln='',lines=[];g.font='500 12px "IBM Plex Mono", monospace';ws.forEach(function(w){var t=ln?ln+' '+w:w;if(g.measureText(t).width>w0-30&&ln){lines.push(ln);ln=w}else ln=t});lines.push(ln);g.fillStyle=YEL;lines.slice(0,2).forEach(function(t,i){g.fillText(t,x0+14,ey+i*16)})}
    g.font='600 12px "IBM Plex Mono", monospace';var kx=x0+12;[['^O','Écrire'],['^X','Quitter'],['↵','Valider'],[FE('indice','hint'),'Aide']].forEach(function(k,i){var x=kx;kx+=g.measureText(k[0]+k[1]).width+44;g.fillStyle='#d8d4ca';g.fillRect(x,by+14,g.measureText(k[0]).width+8,18);g.fillStyle='#0f1114';g.fillText(k[0],x+4,by+23);g.fillStyle='#d8d4ca';g.fillText(k[1],x+g.measureText(k[0]).width+14,by+23)})}
  function drawTuto(C){var g=C.g,T=TU[S.tu],st=step()||T.steps[T.steps.length-1];S.btns=[];g.fillStyle='#1b1a1d';g.fillRect(0,0,W,H);
    if(S.ed)drawNano(C,16,14,568,H-28);else drawTerm(C,16,14,568,H-28,61,S.u+'@'+S.h+' : '+T.n,tprompt());
    var px0=598,pw=346;g.fillStyle='#fbf8f1';ag.rr(g,px0,14,pw,H-28,10);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.fillStyle=LVC[T.lv];g.fillRect(px0+3,17,pw-6,6);
    ag.mono(g,T.cat.toUpperCase()+' · '+LVN[T.lv].toUpperCase(),px0+18,40,10,'rgba(20,18,16,.6)','left');
    var yy;ag.txt(g,T.n.toUpperCase(),px0+18,64,22,INK,'left');
    var n=T.steps.length,si=Math.min(S.si,n-1);ag.mono(g,'ÉTAPE '+(si+1)+' / '+n,px0+18,92,12,INK,'left');ag.mono(g,Math.round(S.t)+' s · '+S.nerr+' err.',px0+pw-18,92,11,'rgba(20,18,16,.55)','right');
    g.fillStyle='rgba(20,18,16,.14)';ag.rr(g,px0+18,104,pw-36,7,3);g.fill();g.fillStyle='#3fbf6a';ag.rr(g,px0+18,104,Math.max(7,(pw-36)*S.si/n),7,3);g.fill();
    yy=wrap(g,S.over?'Projet terminé !':st.t,px0+18,134,pw-36,20,INK,15);
    if(!S.over&&st.w){yy+=4;ag.mono(g,'POURQUOI ?',px0+18,yy,10,RED,'left');yy=wrap(g,st.w,px0+18,yy+18,pw-36,16,'rgba(20,18,16,.75)',12)}
    var by=H-104;if(!S.over&&C.running){if(S.hs[S.si]){g.fillStyle='#fff3c4';ag.rr(g,px0+18,by-46,pw-36,38,8);g.fill();g.strokeStyle=YEL;g.lineWidth=2;g.stroke();ag.mono(g,(st.c[0].length>40?st.c[0].slice(0,39)+'…':st.c[0]),px0+pw/2,by-27,st.c[0].length>34?10:12,INK)}
      btn(g,px0+18,by,pw-36,34,FE('💡 INDICE'+(S.hs[S.si]?'':' (la commande)'),'💡 HINT'+(S.hs[S.si]?'':' (the command)')),tHint,false,RED)}
    btn(g,px0+18,H-62,(pw-44)/2,30,'← PROJETS',function(){tFresh()});btn(g,px0+26+(pw-44)/2,H-62,(pw-44)/2,30,'RECOMMENCER',function(){tOpen(S.tu)})}
  /* ============================================================================ */
  PP._term={acc:accepts,why:why,S:function(){return S},open:function(i){tOpen(i)},menu:function(){tFresh()}};
  PP.arcade({id:'term',
    setup:function(C){fresh(C);C.keysText('Tape tes commandes au clavier puis <kbd>Entrée</kbd> · <kbd>Tab</kbd> complète · <kbd>↑</kbd> <kbd>↓</kbd> rappellent les commandes · rien ne touche ton vrai ordi');
      if(S.mode==='tutos'){var nd=Object.keys(tSave()).length;C.over('Terminal','<b>'+TU.length+' petits projets</b> pour apprendre l\'administration système et réseau : Apache, MariaDB, LAMP, SSH, pare-feu, DHCP, DNS, Docker, Bash…<br>Tu tapes les vraies commandes de Debian 12, le terminal vérifie chaque étape et t\'explique tes erreurs.<br>Projets terminés : <b>'+nd+' / '+TU.length+'</b>','Choisir un projet');return}
      C.over('Terminal',S.mode==='chrono'?'60 secondes : on te dit quoi faire, tu tapes la commande Linux. Une bonne réponse vaut 1 point, une erreur coûte 3 secondes.':'Tu es le nouvel admin du serveur pixel. <b>16 missions</b> pour apprendre les vraies commandes Linux : te déplacer, lire, créer, copier, chercher, supprimer.<br>C\'est un faux terminal : tu ne peux rien casser.<br>Record : <b>'+(C.best('t')?C.best('t')+' s':'—')+'</b>','Démarrer')},
    start:function(C){fresh(C)},
    mouse:function(C,t,x,y){S.mx=x;S.my=y;if(t!=='down'||!C.running)return;
      if(S.mode==='tutos'){var b=hit(x,y);if(b){sfx.play('ui');b[4]()}return}
      if(S.hb&&x>=S.hb[0]&&x<=S.hb[0]+S.hb[2]&&y>=S.hb[1]&&y<=S.hb[1]+S.hb[3])showHint()},
    key:function(C,code,down,e){if(!down||!C.running||S.over||!e)return;var k=e.key,TM=S.mode==='tutos';
      if(TM&&S.tu<0){if(k==='Escape')return;return}
      if((e.ctrlKey&&!e.altKey)||e.metaKey){if(k==='l'||k==='L'){S.buf=[];e.preventDefault()}if(TM&&S.ed&&(k==='x'||k==='X'||k==='o'||k==='O')){e.preventDefault();out('💡 Écris d\'abord la ligne demandée à droite, nano enregistrera tout seul.',YEL)}return}
      if(k==='Enter'){e.preventDefault();if(TM)tEnter(C);else enter(C)}
      else if(k==='Backspace'){e.preventDefault();S.inp=S.inp.slice(0,-1)}
      else if(k==='Tab'){e.preventDefault();if(TM)tComplete();else if(S.mode==='story')complete()}
      else if(k==='ArrowUp'){e.preventDefault();if(S.hi>0){S.hi--;S.inp=S.hist[S.hi]}}
      else if(k==='ArrowDown'){e.preventDefault();if(S.hi<S.hist.length-1){S.hi++;S.inp=S.hist[S.hi]}else{S.hi=S.hist.length;S.inp=''}}
      else if(k==='Escape'){S.inp=''}
      else if(k&&k.length===1){e.preventDefault();if(S.inp.length<220)S.inp+=k;if(Math.random()<.3)sfx.play('tick')}},
    step:function(C,dt){S.tt+=dt;S.flash=Math.max(0,S.flash-dt);
      if(S.mode==='tutos'){if(S.tu>=0&&!S.over)S.t+=dt;var T=TU[S.tu];C.hud(T?'<span>Projet <b>'+T.n+'</b></span><span>Étape <b>'+Math.min(T.steps.length,S.si+1)+' / '+T.steps.length+'</b></span><span>Erreurs <b>'+S.nerr+'</b></span>':'<span>Projets <b>'+Object.keys(tSave()).length+' / '+TU.length+'</b></span>');return}
      if(S.mode==='chrono'){S.time-=dt;if(S.time<=0&&!S.over){S.time=0;S.over=true;C.stop();sfx.play('lose');var nb=C.best('pts',S.score);if(S.score>=12)C.win();setTimeout(function(){C.over('Temps écoulé !','<b>'+S.score+'</b> commande'+(S.score>1?'s':'')+' trouvée'+(S.score>1?'s':'')+(nb&&S.score?'<br><b>Nouveau record !</b>':'<br>Record : '+(C.best('pts')||0)),'Rejouer')},500)}
        C.hud('<span>Temps <b>'+Math.ceil(S.time)+' s</b></span><span>Score <b>'+S.score+'</b></span>')}
      else{S.t+=dt;C.hud('<span>Mission <b>'+Math.min(MIS.length,S.mi+1)+' / '+MIS.length+'</b></span><span>Temps <b>'+Math.round(S.t+S.pen)+' s</b></span><span>Commandes tapées <b>'+S.ncmd+'</b></span>')}},
    draw:function(C){var g=C.g;if(!S)fresh(C);
      if(S.mode==='tutos'){if(S.tu<0)drawMenu(C);else drawTuto(C);return}
      g.fillStyle='#1b1a1d';g.fillRect(0,0,W,H);
      var x0=16,y0=14,w0=TW+24,h0=H-28;drawTerm(C,x0,y0,w0,h0,COLS,S.mode==='chrono'?'joueur@pixel : chrono':'joueur@pixel : '+show(S.cwd),S.mode==='chrono'?'$ ':prompt());
      /* panneau de droite : mission ou question */
      var px0=656,pw=288;g.fillStyle='#fbf8f1';ag.rr(g,px0,14,pw,H-28,10);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();
      if(S.mode==='chrono'){ag.txt(g,String(Math.ceil(S.time)),px0+pw/2,76,58,S.time<10?RED:INK);ag.mono(g,'SECONDES',px0+pw/2,112,11,'rgba(20,18,16,.6)');
        g.fillStyle=INK;g.fillRect(px0+18,134,pw-36,3);ag.mono(g,'QUELLE COMMANDE POUR…',px0+pw/2,160,11,'rgba(20,18,16,.6)');
        if(S.qi>=0)wrap(g,QS[S.qi][0]+' ?',px0+20,196,pw-40,26,INK,18);
        ag.txt(g,String(S.score),px0+pw/2,420,70,RED);ag.mono(g,'POINTS',px0+pw/2,466,11,'rgba(20,18,16,.6)')}
      else{var mi=Math.min(S.mi,MIS.length-1);ag.txt(g,'MISSION '+(mi+1),px0+20,46,28,INK,'left');ag.mono(g,(mi+1)+' / '+MIS.length,px0+pw-20,46,12,'rgba(20,18,16,.6)','right');
        g.fillStyle='rgba(20,18,16,.14)';ag.rr(g,px0+20,68,pw-40,8,4);g.fill();g.fillStyle='#3fbf6a';ag.rr(g,px0+20,68,Math.max(8,(pw-40)*S.mi/MIS.length),8,4);g.fill();
        var yy=wrap(g,S.over?'Toutes les missions sont finies !':MIS[mi].t,px0+20,108,pw-40,24,INK,16);
        S.hb=null;if(!S.over&&C.running){var by=Math.min(yy+4,H-226);
          if(!S.hintOpen){var hov=S.mx>=px0+20&&S.mx<=px0+pw-20&&S.my>=by&&S.my<=by+36;g.fillStyle=hov?'#f05a3e':RED;ag.rr(g,px0+20,by,pw-40,36,8);g.fill();ag.mono(g,'💡 INDICE'+(S.hintM===S.mi?'':'  (+10 s)'),px0+pw/2,by+18,14,CR);S.hb=[px0+20,by,pw-40,36]}
          else{var st=hintSteps(),bh=30+st.length*24;g.fillStyle='#fff3c4';ag.rr(g,px0+20,by,pw-40,bh,8);g.fill();g.strokeStyle=YEL;g.lineWidth=2;g.stroke();ag.mono(g,'TAPE, DANS L\'ORDRE :',px0+32,by+15,11,'rgba(20,18,16,.65)','left');
            st.forEach(function(c,i){ag.mono(g,(i+1)+'.  '+c,px0+32,by+38+i*24,13,INK,'left')})}}
        g.fillStyle='rgba(20,18,16,.08)';ag.rr(g,px0+16,H-178,pw-32,150,8);g.fill();ag.mono(g,'AIDE',px0+28,H-160,11,'rgba(20,18,16,.6)','left');
        FE(['help    liste des commandes','man ls  explique une commande','indice  les commandes (+10 s)','Tab     complète un nom','↑ ↓     commandes précédentes','clear   efface l\'écran'],['help    list of commands','man ls  explains a command','hint    the commands (+10 s)','Tab     completes a name','↑ ↓     previous commands','clear   clears the screen']).forEach(function(l,i){ag.mono(g,l,px0+28,H-138+i*19,11,INK,'left')})}}
  });
})();

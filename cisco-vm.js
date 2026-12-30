/* Pixel Pause — Cisco, partie Virtualisation : un hyperviseur simplifié (style VirtualBox / VMware Workstation).
   Créer des VM, choisir l'OS, les processeurs, la RAM, le disque, les cartes réseau (NAT, pont, interne, privé hôte),
   démarrer / arrêter, instantanés, et 9 missions de dépannage. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var ag=PP.ag,sfx=PP.sfx,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',GRN='#3fe09a',GRN2='#3fbf6a',BLU='#6fb8ff',ORA='#ff8a6b',W=960,H=540;
  var HOST={cpu:8,ram:16384,keep:2048,disk:500};
  var OS={deb:{n:'Debian 12',s:'debian',ram:1024,disk:10,cpu:1},ubu:{n:'Ubuntu Server 24.04',s:'ubuntu',ram:2048,disk:25,cpu:2},w11:{n:'Windows 11',s:'win11',ram:4096,disk:64,cpu:2,tpm:1},ws:{n:'Windows Server 2022',s:'winsrv',ram:2048,disk:32,cpu:1},pfs:{n:'pfSense 2.7',s:'pfsense',ram:1024,disk:8,cpu:1,nics:2}};
  var OSK=['deb','ubu','w11','ws','pfs'],NIC=[['nat','NAT'],['pont','Pont'],['int','Réseau interne'],['host','Privé hôte'],['none','Aucune']];
  function FE(fr,en){return PP.lang&&PP.lang!=='fr'?en:fr}
  function vm(o){var v={name:'vm',os:'deb',cpu:1,ram:1024,disk:10,part:0,used:0,nic:['nat','none'],iso:true,tpm:false,sb:false,inst:false,st:'off',p:0,log:[],broken:false,snap:null,upd:0,full:false};for(var k in o)v[k]=o[k];if(v.inst&&!v.part)v.part=v.disk;if(v.inst&&!v.used)v.used=Math.round(v.disk*.35);if(v.st==='run'&&!v.log.length)v.log=[['● '+v.name+FE(' : démarrée (',': running (')+OS[v.os].n+')',GRN]];return v}
  var MIS=[
   {id:'v1',n:'Ta première VM',lv:1,intro:'Crée une machine virtuelle Debian 12 pour un serveur de test : 2 processeurs, 2 Go de RAM, 20 Go de disque, carte réseau en NAT. Puis démarre-la pour lancer l\'installation.',fin:'Une VM = un ordinateur simulé : on lui donne une part du processeur, de la RAM et du disque de l\'hôte.',vms:[],
    obj:[{t:'Une VM Debian 12 existe',h:'Clique « + Nouvelle VM », puis choisis Debian 12 dans Système.',ok:function(V){return V.vms.some(function(v){return v.os==='deb'})}},
     {t:'2 processeurs et 2 Go de RAM (ou plus)',h:'Utilise les boutons + de Processeurs et Mémoire.',ok:function(V){return V.vms.some(function(v){return v.os==='deb'&&v.cpu>=2&&v.ram>=2048})}},
     {t:'Disque de 20 Go (ou plus), carte 1 en NAT',h:'Disque : bouton +. Carte réseau 1 : NAT (la VM sort sur Internet en passant par l\'hôte).',ok:function(V){return V.vms.some(function(v){return v.os==='deb'&&v.disk>=20&&v.nic[0]==='nat'})}},
     {t:'Debian est installée et démarrée',h:'ISO montée, puis ▶ Démarrer. L\'installation se lance toute seule.',ok:function(V){return V.vms.some(function(v){return v.os==='deb'&&v.inst&&v.st==='run'&&v.cpu>=2&&v.ram>=2048&&v.disk>=20})}}]},
   {id:'v2',n:'Windows 11 refuse',lv:1,intro:'Le stagiaire a créé une VM Windows 11 mais l\'installation affiche « Ce PC ne peut pas exécuter Windows 11 ». Démarre-la pour voir l\'erreur, puis corrige le matériel virtuel.',fin:'Windows 11 exige 4 Go de RAM, 64 Go de disque, 2 cœurs, une puce TPM 2.0 et le démarrage sécurisé (UEFI Secure Boot).',
    vms:[{name:'pc-w11',os:'w11',cpu:1,ram:2048,disk:32}],
    obj:[{t:'4 Go de RAM (minimum de Windows 11)',h:'Arrête la VM si besoin, puis Mémoire + jusqu\'à 4 Go.',ok:function(V){return V.g('pc-w11').ram>=4096}},
     {t:'2 processeurs et 64 Go de disque',h:'Processeurs : 2. Disque : 64 Go.',ok:function(V){var v=V.g('pc-w11');return v.cpu>=2&&v.disk>=64}},
     {t:'TPM 2.0 et démarrage sécurisé activés',h:'Coche TPM 2.0 et Démarrage sécurisé (Secure Boot).',ok:function(V){var v=V.g('pc-w11');return v.tpm&&v.sb}},
     {t:'Windows 11 est installé et démarré',h:'▶ Démarrer.',ok:function(V){var v=V.g('pc-w11');return v.inst&&v.st==='run'}}]},
   {id:'v3',n:'Le serveur invisible',lv:1,intro:'Le serveur web srv-web tourne, il a Internet, mais les collègues du réseau local ne peuvent pas ouvrir le site. Sa carte est en NAT : change le mode réseau pour qu\'il ait une IP du réseau de l\'entreprise.',fin:'NAT : la VM sort sur Internet mais reste cachée derrière l\'hôte. Pont (bridge) : la VM est branchée sur le vrai réseau, avec sa propre IP, visible de tous.',
    vms:[{name:'srv-web',os:'deb',cpu:2,ram:2048,disk:20,inst:true,st:'run'}],
    obj:[{t:'srv-web est en « accès par pont »',h:'Carte réseau 1 : Pont. On peut changer le mode réseau même VM allumée.',ok:function(V){return V.g('srv-web').nic[0]==='pont'}},
     {t:'srv-web est démarrée et joignable par les collègues',h:'Vérifie dans la console : « joignable depuis le réseau local : oui ».',ok:function(V){var v=V.g('srv-web');return v.st==='run'&&v.nic[0]==='pont'}}]},
   {id:'v4',n:'Laboratoire isolé',lv:2,intro:'Tu prépares un labo Active Directory : srv-ad et pc-test doivent se parler entre eux, mais SURTOUT pas sortir sur Internet ni toucher au réseau de l\'entreprise.',fin:'Réseau interne : un switch virtuel privé entre les VM, sans accès à l\'hôte ni à Internet. Idéal pour un labo.',
    vms:[{name:'srv-ad',os:'ws',cpu:2,ram:4096,disk:40,inst:true},{name:'pc-test',os:'w11',cpu:2,ram:4096,disk:64,tpm:true,sb:true,inst:true}],
    obj:[{t:'srv-ad est en « réseau interne »',h:'Sélectionne srv-ad → Carte 1 : Réseau interne.',ok:function(V){return V.g('srv-ad').nic[0]==='int'}},
     {t:'pc-test est en « réseau interne »',h:'Sélectionne pc-test → Carte 1 : Réseau interne.',ok:function(V){return V.g('pc-test').nic[0]==='int'}},
     {t:'Aucune des deux n\'a de 2e carte vers l\'extérieur',h:'Carte 2 : Aucune pour les deux.',ok:function(V){return ['srv-ad','pc-test'].every(function(n){var c=V.g(n).nic[1];return c==='none'||c==='int'})}},
     {t:'Les deux VM sont démarrées',h:'▶ Démarrer sur chacune.',ok:function(V){return V.g('srv-ad').st==='run'&&V.g('pc-test').st==='run'}}]},
   {id:'v5',n:'Aucun média de démarrage',lv:2,intro:'La VM srv-ubuntu affiche « FATAL: No bootable medium found! System halted. » au démarrage. Le disque est vide… Trouve ce qui manque et installe Ubuntu Server.',fin:'Une VM neuve a un disque vide : il faut un média d\'installation (fichier ISO) monté dans le lecteur virtuel, ou un démarrage réseau (PXE).',
    vms:[{name:'srv-ubuntu',os:'ubu',cpu:2,ram:2048,disk:25,iso:false}],
    obj:[{t:'L\'ISO d\'Ubuntu Server est montée',h:'Coche « ISO montée » (le lecteur virtuel reçoit ubuntu-24.04-live-server-amd64.iso).',ok:function(V){return V.g('srv-ubuntu').iso}},
     {t:'Ubuntu Server est installé et démarré',h:'▶ Démarrer avec l\'ISO montée.',ok:function(V){var v=V.g('srv-ubuntu');return v.inst&&v.st==='run'}}]},
   {id:'v6',n:'Hôte à court de mémoire',lv:2,intro:'L\'hôte a 16 Go de RAM (dont 2 Go gardés pour lui). srv-bdd (8 Go) refuse de démarrer. srv-web doit rester allumé et la base a vraiment besoin de ses 8 Go.',fin:'Les VM allumées se partagent la RAM physique de l\'hôte. On arrête ce qui ne sert pas plutôt que d\'étouffer les VM importantes.',
    vms:[{name:'srv-web',os:'deb',cpu:2,ram:4096,disk:20,inst:true,st:'run'},{name:'vm-test',os:'ubu',cpu:2,ram:6144,disk:25,inst:true,st:'run'},{name:'srv-bdd',os:'deb',cpu:4,ram:8192,disk:40,inst:true}],
    obj:[{t:'srv-bdd démarrée avec ses 8 Go',h:'Essaie de la démarrer : regarde le message, puis libère de la RAM.',ok:function(V){var v=V.g('srv-bdd');return v.st==='run'&&v.ram>=8192}},
     {t:'srv-web toujours démarrée',h:'Ne touche pas à srv-web.',ok:function(V){var v=V.g('srv-web');return v.st==='run'&&v.ram>=4096}},
     {t:'La VM de test inutile est arrêtée',h:'Sélectionne vm-test → ■ Arrêter.',ok:function(V){var v=V.g('vm-test');return !v||v.st==='off'}}]},
   {id:'v7',n:'Disque plein',lv:3,intro:'srv-logs plante : « No space left on device ». Son disque virtuel de 10 Go est plein. Agrandis-le à 30 Go, puis étends la partition dans la VM.',fin:'Agrandir un disque virtuel se fait VM éteinte. Ensuite, dans le système, il faut agrandir la partition et le système de fichiers (growpart + resize2fs).',
    vms:[{name:'srv-logs',os:'deb',cpu:1,ram:1024,disk:10,part:10,used:10,inst:true,st:'run',full:true}],
    obj:[{t:'Le disque virtuel fait 30 Go ou plus',h:'■ Arrêter la VM, puis Disque + jusqu\'à 30 Go.',ok:function(V){return V.g('srv-logs').disk>=30}},
     {t:'La partition est étendue',h:'▶ Démarrer, puis bouton « Étendre la partition » dans la console.',ok:function(V){return V.g('srv-logs').part>=30}},
     {t:'srv-logs fonctionne de nouveau',h:'La VM doit être démarrée avec de la place libre.',ok:function(V){var v=V.g('srv-logs');return v.st==='run'&&!v.full}}]},
   {id:'v8',n:'Mise à jour ratée',lv:3,intro:'Tu dois mettre à jour srv-prod, un serveur important. Les mises à jour du noyau peuvent mal se passer… Prends tes précautions AVANT de lancer la mise à jour.',fin:'Un instantané (snapshot) fige l\'état d\'une VM : en cas de problème, on revient en arrière en quelques secondes. Ce n\'est pas une vraie sauvegarde pour autant.',
    vms:[{name:'srv-prod',os:'deb',cpu:2,ram:4096,disk:40,inst:true,st:'run'}],upd:true,
    obj:[{t:'Un instantané existe avant la mise à jour',h:'📸 Instantané, AVANT de cliquer « Lancer la mise à jour ».',ok:function(V){var v=V.g('srv-prod');return !!v.snap&&!v.snap.broken}},
     {t:'La mise à jour a été lancée',h:'Bouton « Lancer la mise à jour » dans la console de srv-prod.',ok:function(V){return V.g('srv-prod').upd>0}},
     {t:'srv-prod refonctionne (instantané restauré)',h:'Arrête la VM, ↺ Restaurer l\'instantané, puis ▶ Démarrer.',ok:function(V){var v=V.g('srv-prod');return v.upd>0&&!v.broken&&v.st==='run'}}]},
   {id:'v9',n:'Pare-feu pfSense',lv:3,intro:'Crée une VM pfSense pour protéger le labo : carte 1 = WAN (vers l\'extérieur, en pont), carte 2 = LAN (réseau interne des VM du labo). 1 Go de RAM et 8 Go de disque suffisent.',fin:'Un pare-feu virtuel a toujours au moins 2 cartes : WAN côté extérieur, LAN côté réseau protégé. Les VM du labo prennent pfSense comme passerelle.',vms:[],
    obj:[{t:'Une VM pfSense existe',h:'+ Nouvelle VM → Système : pfSense.',ok:function(V){return V.vms.some(function(v){return v.os==='pfs'})}},
     {t:'Carte 1 en pont (WAN)',h:'Carte réseau 1 : Pont.',ok:function(V){return V.vms.some(function(v){return v.os==='pfs'&&v.nic[0]==='pont'})}},
     {t:'Carte 2 en réseau interne (LAN)',h:'Carte réseau 2 : Réseau interne.',ok:function(V){return V.vms.some(function(v){return v.os==='pfs'&&v.nic[1]==='int'})}},
     {t:'pfSense installé et démarré',h:'▶ Démarrer (ISO montée).',ok:function(V){return V.vms.some(function(v){return v.os==='pfs'&&v.inst&&v.st==='run'&&v.nic[0]==='pont'&&v.nic[1]==='int'})}}]}];
  var V,LVC=['','#3fbf6a',YEL,RED],LVN=['','Débutant','Intermédiaire','Avancé'];
  function log(v,t,c){v.log.push([PP.t?PP.t(String(t)):t,c||null]);if(v.log.length>40)v.log.shift()}
  function sel(){return V.vms[V.sel]||null}
  function ramUsed(ex){return V.vms.reduce(function(a,v){return a+(v!==ex&&(v.st==='run'||v.st==='boot')?v.ram:0)},0)}
  function go(i,S){var M=MIS[i];V={scr:'play',mi:i,M:M,vms:(M.vms||[]).map(function(o){return vm(JSON.parse(JSON.stringify(o)))}),sel:0,nh:0,t:0,ok:[],hs:{},over:false,n:0,msg:null,g:function(n){return V.vms.filter(function(v){return v.name===n})[0]||vm({name:n})}};S.V=V;
    V.vms.forEach(function(v){if(v.st!=='run')log(v,'○ '+v.name+FE(' : éteinte. ▶ Démarrer pour l\'allumer.',': off. Press ▶ START to turn it on.'),'#9a968c')});if(M.id==='v7'){var v=V.vms[0];log(v,'srv-logs rsyslogd: file /var/log/syslog: No space left on device',ORA);log(v,'df -h → /dev/sda1  10G  10G  0  100% /',ORA)}check()}
  function check(){var M=V.M;V.ok=M.obj.map(function(o,i){if(V.ok[i])return true;try{return !!o.ok(V)}catch(e){return false}})}
  function after(C,S){var b=V.ok.slice();check();if(V.ok.some(function(o,i){return o&&!b[i]}))sfx.play('pickup');if(V.ok.every(Boolean)&&!V.over)win(C,S)}
  function win(C,S){var M=V.M,st=V.nh===0?3:V.nh<=2?2:1,sec=Math.round(V.t),r0=PP.ciscoRank();V.over=true;C.stop();sfx.play('win');PP.ciscoSetProg(M.id,st,sec);C.win();C.pop('VM OK !',GRN,'54px');var r1=PP.ciscoRank();
    setTimeout(function(){var nx=V.mi+1<MIS.length;C.over(M.n,'<b>'+'★★★'.slice(0,st)+'☆☆☆'.slice(0,3-st)+'</b> · '+M.obj.length+' objectifs, '+V.nh+' indice'+(V.nh>1?'s':'')+'.<br>'+M.fin+'<br>Grade : <b>'+r1[0]+'</b>'+(r1[0]!==r0[0]?' 🎉 <b>Promotion !</b>':''),nx?'Mission suivante':'Missions',function(){V.over=false;if(nx)go(V.mi+1,S);else V.scr='menu';C.go()})},900)}
  /* ---------- actions ---------- */
  function start(v){if(v.st==='run'||v.st==='boot')return;var o=OS[v.os],free=HOST.ram-HOST.keep-ramUsed(v);
    if(v.ram>free){v.st='off';log(v,FE('✖ Impossible de démarrer « '+v.name+' » : pas assez de mémoire sur l\'hôte.','✖ Cannot start “'+v.name+'”: not enough memory on the host.'),ORA);log(v,FE('  Il reste '+(free/1024).toFixed(1)+' Go libres, la VM en demande '+(v.ram/1024)+' Go (VERR_NO_MEMORY).','  '+(free/1024).toFixed(1)+' GB free, the VM asks for '+(v.ram/1024)+' GB (VERR_NO_MEMORY).'),ORA);sfx.play('lose');return}
    if(!v.inst){if(!v.iso){v.st='err';log(v,'FATAL: No bootable medium found! System halted.',ORA);log(v,'💡 Le disque virtuel est vide : il faut monter une ISO d\'installation.',YEL);sfx.play('lose');return}
      var bad=[];if(v.ram<o.ram)bad.push('mémoire '+(v.ram/1024)+' Go < '+(o.ram/1024)+' Go');if(v.disk<o.disk)bad.push('disque '+v.disk+' Go < '+o.disk+' Go');if(v.cpu<o.cpu)bad.push(v.cpu+' processeur < '+o.cpu);if(o.tpm&&!v.tpm)bad.push('pas de puce TPM 2.0');if(o.tpm&&!v.sb)bad.push('démarrage sécurisé désactivé');if(o.nics&&v.nic.filter(function(n){return n!=='none'}).length<2)bad.push('il faut 2 cartes réseau (WAN + LAN)');
      if(bad.length){v.st='err';log(v,v.os==='w11'?'✖ Ce PC ne peut pas exécuter Windows 11':FE('✖ L\'installation de '+o.n+' a échoué','✖ Installing '+o.n+' failed'),ORA);bad.forEach(function(b){log(v,'   · '+b,ORA)});sfx.play('lose');return}
      v.st='boot';v.p=0;v.inst0=1;log(v,FE('▶ Démarrage sur ','▶ Booting from ')+o.s+FE('.iso — installation de ','.iso — installing ')+o.n+'…',BLU);return}
    if(v.broken){v.st='err';log(v,'Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)',ORA);log(v,'💡 Le système ne démarre plus. Un instantané pris avant la mise à jour te sauverait…',YEL);sfx.play('lose');return}
    v.st='boot';v.p=0;v.inst0=0;log(v,FE('▶ Démarrage de ','▶ Starting ')+v.name+'…',BLU)}
  function stop(v){if(v.st==='off')return;v.st='off';v.p=0;log(v,'■ '+v.name+FE(' : arrêtée.',': stopped.'),'#9a968c')}
  function hw(v){if(v.st==='run'||v.st==='boot'){V.msg='Arrête la VM avant de modifier son matériel.';sfx.play('lose');return false}if(v.st==='err')v.st='off';return true}
  function net(v,i){var m=v.nic[i],n=V.vms.indexOf(v)+10;if(PP.lang&&PP.lang!=='fr')return {nat:'10.0.2.15 · Internet: yes · reachable from the local network: no',pont:'192.168.1.'+(100+n)+' · Internet: yes · reachable from the local network: yes',int:'192.168.100.'+n+' · Internet: no · sees the VMs on the same internal network',host:'192.168.56.'+(100+n)+' · Internet: no · sees the host and the “host-only” VMs',none:'cable unplugged'}[m];return {nat:'10.0.2.15 · Internet : oui · joignable depuis le réseau local : non',pont:'192.168.1.'+(100+n)+' · Internet : oui · joignable depuis le réseau local : oui',int:'192.168.100.'+n+' · Internet : non · voit les VM du même réseau interne',host:'192.168.56.'+(100+n)+' · Internet : non · voit l\'hôte et les VM « privé hôte »',none:'câble débranché'}[m]}
  /* ---------- dessin ---------- */
  function btn(S,g,x,y,w,h,label,fn,on,col,fs,dis){var hv=!dis&&S.mx>=x&&S.mx<=x+w&&S.my>=y&&S.my<=y+h;g.fillStyle=on?INK:dis?'#e6dfd2':hv?'#fff':'#fbf8f1';ag.rr(g,x,y,w,h,5);g.fill();g.strokeStyle=dis?'rgba(20,18,16,.3)':(col||INK);g.lineWidth=on?2:1.5;g.stroke();ag.mono(g,label,x+w/2,y+h/2+1,fs||11,on?CR:dis?'rgba(20,18,16,.4)':INK);if(!dis)S.btns.push([x,y,w,h,fn,label])}
  function menu(C,S){var g=C.g,P=PP.ciscoProg(),r=PP.ciscoRank();S.btns=[];g.fillStyle=CR;g.fillRect(0,0,W,H);ag.txt(g,'CISCO · VIRTUALISATION',20,40,34,INK,'left');ag.mono(g,'GRADE : '+r[0].toUpperCase(),W-20,40,13,RED,'right');g.fillStyle=INK;g.fillRect(20,64,W-40,3);
    var cw=224,ch=104,gap=10;MIS.forEach(function(M,i){var x=20+(i%4)*(cw+gap),y=82+Math.floor(i/4)*(ch+gap),p=P[M.id],lock=i>0&&!P[MIS[i-1].id]&&!p,hv=!lock&&S.mx>=x&&S.mx<=x+cw&&S.my>=y&&S.my<=y+ch;
      g.fillStyle=lock?'#e6dfd2':hv?'#fff':'#fbf8f1';ag.rr(g,x,y,cw,ch,6);g.fill();g.strokeStyle=lock?'rgba(20,18,16,.35)':INK;g.lineWidth=hv?3:2;g.stroke();g.fillStyle=lock?'rgba(20,18,16,.25)':LVC[M.lv];g.fillRect(x+2,y+2,7,ch-4);
      ag.mono(g,'VM '+(i+1)+(lock?' · 🔒':''),x+18,y+14,10,'rgba(20,18,16,.6)','left');var fz=18;g.font='400 '+fz+'px Anton, Impact, sans-serif';while(fz>12&&g.measureText(M.n).width>cw-28){fz--;g.font='400 '+fz+'px Anton, Impact, sans-serif'}ag.txt(g,M.n,x+18,y+35,fz,lock?'rgba(20,18,16,.45)':INK,'left');PP.ciscoWrap(g,M.intro,x+18,y+56,cw-28,13,'rgba(20,18,16,'+(lock?'.4':'.7')+')',10,null,3);
      ag.mono(g,p?'★★★'.slice(0,p.s)+'☆☆☆'.slice(0,3-p.s):LVN[M.lv],x+cw-10,y+ch-10,p?13:10,p?'#c98a00':lock?'rgba(20,18,16,.4)':(M.lv===2?'#a8840c':LVC[M.lv]),'right');
      S.btns.push([x,y,cw,ch,function(){if(lock){PP.toast('Termine d\'abord la mission VM '+i,'warn');return}go(i,S)}])})}
  function row(g,x,y,label){ag.mono(g,label,x,y,10,'rgba(20,18,16,.6)','left')}
  function play(C,S){var g=C.g,M=V.M,v=sel();S.btns=[];g.fillStyle='#1b1a1d';g.fillRect(0,0,W,H);
    /* panneau mission */
    var px=14,pw=268;g.fillStyle='#fbf8f1';ag.rr(g,px,14,pw,H-28,10);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.fillStyle=LVC[M.lv];g.fillRect(px+3,17,pw-6,5);
    ag.mono(g,'VM '+(V.mi+1)+' · '+LVN[M.lv].toUpperCase(),px+12,34,9,'rgba(20,18,16,.6)','left');ag.txt(g,M.n.toUpperCase(),px+12,54,19,INK,'left');
    var y=PP.ciscoWrap(g,M.intro,px+12,78,pw-24,13,'rgba(20,18,16,.8)',10);y+=6;ag.mono(g,'OBJECTIFS '+V.ok.filter(Boolean).length+' / '+M.obj.length,px+12,y,10,RED,'left');y+=15;
    M.obj.forEach(function(o,i){var ok=V.ok[i];ag.mono(g,ok?'✓':'○',px+14,y,11,ok?GRN2:'rgba(20,18,16,.45)','left');y=PP.ciscoWrap(g,o.t,px+28,y,pw-40,12,ok?'rgba(20,18,16,.45)':INK,10,null,3)+2});
    if(!V.over)btn(S,g,px+10,H-84,pw-20,28,'💡 INDICE ('+V.nh+')',function(){var i=V.ok.indexOf(false);if(i<0)return;if(!V.hs[i]){V.hs[i]=1;V.nh++}V.msg='💡 '+(PP.t?PP.t(M.obj[i].h):M.obj[i].h);V.msgT=8},false,RED);
    btn(S,g,px+10,H-50,(pw-26)/2,26,'← MISSIONS',function(){V.scr='menu'},false,null,10);btn(S,g,px+16+(pw-26)/2,H-50,(pw-26)/2,26,'RECOMMENCER',function(){go(V.mi,S)},false,null,10);
    /* fenêtre de l'hyperviseur */
    var hx=296,hW=W-hx-14;g.fillStyle='#fbf8f1';ag.rr(g,hx,14,hW,H-28,10);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.save();ag.rr(g,hx,14,hW,30,10);g.clip();g.fillStyle=INK;g.fillRect(hx,14,hW,30);g.restore();
    var used=ramUsed(null);ag.mono(g,FE('HYPERVISEUR · hôte 8 cœurs · RAM ','HYPERVISOR · 8-core host · RAM ')+(used/1024).toFixed(1)+' / '+(HOST.ram-HOST.keep)/1024+FE(' Go utilisables',' GB usable'),hx+12,29,11,CR,'left');
    g.fillStyle='rgba(241,236,226,.2)';g.fillRect(hx+hW-150,24,136,10);g.fillStyle=used>(HOST.ram-HOST.keep)*.85?RED:GRN2;g.fillRect(hx+hW-150,24,136*Math.min(1,used/(HOST.ram-HOST.keep)),10);
    /* onglets des VM */
    var tx=hx+10,ty=52;V.vms.forEach(function(w,i){var lb=w.name,tw=Math.max(96,lb.length*8+30);var on=i===V.sel;btn(S,g,tx,ty,tw,26,'',function(){V.sel=i},on);g.fillStyle={run:GRN2,boot:YEL,err:RED,off:'#9a968c'}[w.st];g.beginPath();g.arc(tx+12,ty+13,4.5,0,7);g.fill();ag.mono(g,lb,tx+20+(tw-24)/2,ty+14,11,on?CR:INK);tx+=tw+6});
    if(V.vms.length<5)btn(S,g,tx,ty,110,26,'+ NOUVELLE VM',function(){V.n++;var w=vm({name:'vm-'+(V.vms.length+1),auto:1});V.vms.push(w);V.sel=V.vms.length-1;log(w,'Nouvelle VM créée. Choisis son système et son matériel, puis ▶ Démarrer.','#9a968c');sfx.play('ui');after(C,S)},false,RED);
    if(!v){PP.ciscoWrap(g,'Aucune machine virtuelle. Clique « + Nouvelle VM ».',hx+20,120,hW-40,16,'rgba(20,18,16,.6)',12);return}
    var x0=hx+14,y0=96,o=OS[v.os];
    row(g,x0,y0,'SYSTÈME');var cx=x0+90;OSK.forEach(function(k){var lb=OS[k].n.replace(' Server','').replace('Windows ','Win ').replace(' 2022',' Srv 22');var w=g.measureText?Math.max(70,lb.length*7.2+14):80;btn(S,g,cx,y0-11,w,22,lb,function(){if(!hw(v))return;if(v.inst&&v.os!==k){V.msg=FE('Ce disque contient déjà '+OS[v.os].n+'. Crée une nouvelle VM pour un autre système.','This disk already holds '+OS[v.os].n+'. Create a new VM for another system.');return}v.os=k;if(v.auto)v.name=OS[k].s+'-'+(V.vms.indexOf(v)+1);after(C,S)},v.os===k,null,10);cx+=w+5});
    function step(label,yy,val,dec,inc,x){row(g,x,yy,label);btn(S,g,x+90,yy-11,24,22,'−',dec);ag.mono(g,val,x+90+24+48,yy,12,INK);btn(S,g,x+90+120,yy-11,24,22,'+',inc)}
    var y1=y0+34;step('PROCESSEURS',y1,v.cpu+FE(' cœur',' core')+(v.cpu>1?'s':''),function(){if(hw(v)&&v.cpu>1){v.cpu--;after(C,S)}},function(){if(hw(v)&&v.cpu<8){v.cpu++;after(C,S)}},x0);
    step('MÉMOIRE',y1,(v.ram/1024)+' Go',function(){if(hw(v)&&v.ram>512){v.ram-=512;after(C,S)}},function(){if(hw(v)&&v.ram<12288){v.ram+=512;after(C,S)}},x0+310);
    var y2=y1+32;step('DISQUE',y2,v.disk+' Go',function(){if(!hw(v))return;if(v.inst){V.msg='On ne peut pas réduire un disque virtuel déjà utilisé (risque de perte de données).';return}if(v.disk>8){v.disk-=v.disk>32?8:2;after(C,S)}},function(){if(hw(v)&&v.disk<256){v.disk+=v.disk>=32?8:2;after(C,S)}},x0);
    row(g,x0+310,y2,'LECTEUR');btn(S,g,x0+400,y2-11,200,22,v.iso?'💿 '+o.s+FE('.iso montée','.iso mounted'):'vide (pas d\'ISO)',function(){v.iso=!v.iso;after(C,S)},v.iso,null,10);
    [0,1].forEach(function(i){var yy=y2+32+i*30;row(g,x0,yy,'CARTE '+(i+1));var cx2=x0+90;NIC.forEach(function(n){var w=n[1].length*7.2+16;btn(S,g,cx2,yy-11,w,22,n[1],function(){v.nic[i]=n[0];if(v.st==='run')log(v,FE('↺ Carte ','↺ Card ')+(i+1)+' → '+(PP.t?PP.t(n[1]):n[1])+' : '+net(v,i),BLU);after(C,S)},v.nic[i]===n[0],null,10);cx2+=w+5})});
    var y3=y2+96;row(g,x0,y3,'SÉCURITÉ');btn(S,g,x0+90,y3-11,110,22,(v.tpm?'☑':'☐')+' TPM 2.0',function(){if(hw(v)){v.tpm=!v.tpm;after(C,S)}},v.tpm,null,10);btn(S,g,x0+206,y3-11,170,22,(v.sb?'☑':'☐')+FE(' Démarrage sécurisé',' Secure Boot'),function(){if(hw(v)){v.sb=!v.sb;after(C,S)}},v.sb,null,10);
    ag.mono(g,FE('Conseillé : '+o.cpu+' cœur','Advised: '+o.cpu+' core')+(o.cpu>1?'s':'')+', '+o.ram/1024+FE(' Go, ',' GB, ')+o.disk+FE(' Go',' GB')+(o.tpm?', TPM+SB':'')+(o.nics?FE(', 2 cartes',', 2 cards'):''),x0+390,y3,9,'rgba(20,18,16,.55)','left');
    var y4=y3+32,run=v.st==='run'||v.st==='boot';btn(S,g,x0,y4-13,130,26,run?'■ ARRÊTER':'▶ DÉMARRER',function(){if(run)stop(v);else start(v);after(C,S)},false,run?RED:GRN2,12);
    btn(S,g,x0+138,y4-13,130,26,'📸 INSTANTANÉ',function(){v.snap={os:v.os,cpu:v.cpu,ram:v.ram,disk:v.disk,part:v.part,used:v.used,inst:v.inst,broken:v.broken,full:v.full};log(v,FE('📸 Instantané pris (','📸 Snapshot taken (')+new Date().toLocaleTimeString().slice(0,5)+').',BLU);sfx.play('ui');after(C,S)},false,null,11);
    btn(S,g,x0+276,y4-13,130,26,'↺ RESTAURER',function(){if(run){V.msg='Arrête la VM avant de restaurer l\'instantané.';return}var s=v.snap;['os','cpu','ram','disk','part','used','inst','broken','full'].forEach(function(k){v[k]=s[k]});v.st='off';log(v,'↺ Instantané restauré : la VM est revenue à son état d\'avant.',GRN);sfx.play('pickup');after(C,S)},false,null,11,!v.snap);
    btn(S,g,x0+414,y4-13,110,26,'🗑 SUPPRIMER',function(){if(run){V.msg='Arrête la VM avant de la supprimer.';return}V.vms.splice(V.sel,1);V.sel=Math.max(0,V.sel-1);after(C,S)},false,null,11);
    /* console de la VM */
    var cy=y4+22,ch=H-14-cy-10;g.fillStyle='#0f1114';ag.rr(g,x0,cy,hW-28,ch,8);g.fill();g.font='500 12px "IBM Plex Mono", monospace';g.textAlign='left';g.textBaseline='middle';
    var lines=[];if(v.st==='run'){v.nic.forEach(function(m,i){if(m!=='none'||i===0)lines.push(['carte '+(i+1)+' ('+NIC.filter(function(n){return n[0]===m})[0][1]+') : '+net(v,i),'#cfcbc1'])})}
    var L=v.log.slice(-(Math.floor((ch-16)/16)-lines.length-(V.msg?2:0))).concat(lines);L.forEach(function(l,i){g.fillStyle=l[1]||'#cfcbc1';g.fillText(String(l[0]).slice(0,80),x0+10,cy+14+i*16)});
    if(v.st==='boot'){var bw=hW-60;g.fillStyle='#2a2d33';g.fillRect(x0+10,cy+ch-22,bw,10);g.fillStyle=GRN2;g.fillRect(x0+10,cy+ch-22,bw*v.p,10)}
    if(V.msg){g.fillStyle='rgba(243,198,35,.14)';g.fillRect(x0+4,cy+ch-38,hW-36,34);PP.ciscoWrap(g,V.msg,x0+10,cy+ch-28,hW-50,14,YEL,11,null,2)}
    if(v.st==='run'&&v.part<v.disk&&v.os!=='w11'&&v.os!=='ws')btn(S,g,x0+hW-28-200,cy+8,190,24,'Étendre la partition',function(){log(v,'$ sudo growpart /dev/sda 1 && sudo resize2fs /dev/sda1','#e8e4da');log(v,'resize2fs: The filesystem on /dev/sda1 is now '+(v.disk*262144)+' (4k) blocks long.',GRN);v.part=v.disk;v.full=v.used>=v.part;log(v,'df -h → /dev/sda1  '+v.part+'G  '+v.used+'G  '+(v.part-v.used)+'G  '+Math.round(v.used/v.part*100)+'% /',GRN);sfx.play('pickup');after(C,S)},false,GRN2,11);
    if(v.st==='run'&&M.upd&&!v.upd)btn(S,g,x0+hW-28-200,cy+8,190,24,'Lancer la mise à jour',function(){v.upd=1;log(v,'$ sudo apt update && sudo apt full-upgrade','#e8e4da');log(v,'Paramétrage de linux-image-6.1.0-29-amd64 ...',null);v.st='boot';v.p=0;v.inst0=2;after(C,S)},false,RED,11)}
  window.PP_CISCO_VM={
    fresh:function(C,S){V={scr:'menu',vms:[],ok:[]};S.V=V},
    mouse:function(C,S,t,x,y){if(t!=='down'||!C.running)return;var b=null;S.btns.forEach(function(r){if(x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3])b=r});if(b){sfx.play('ui');V.msg=V.msgT>0?V.msg:null;b[4]()}},
    key:function(C,S,code,e){},
    step:function(C,S,dt){if(V.scr!=='play'){C.hud('<span>Grade <b>'+PP.ciscoRank()[0]+'</b></span>');return}if(!V.over)V.t+=dt;if(V.msgT>0){V.msgT-=dt;if(V.msgT<=0)V.msg=null}
      V.vms.forEach(function(v){if(v.st!=='boot')return;v.p+=dt/(v.inst0===1?3.2:v.inst0===2?2.2:1.4);if(v.p>=1){v.p=0;
        if(v.inst0===1){v.inst=true;v.part=v.disk;v.used=Math.max(2,Math.round(v.disk*.2));v.st='run';log(v,'✔ '+OS[v.os].n+FE(' est installé. Premier démarrage OK.',' is installed. First boot OK.'),GRN);sfx.play('pickup')}
        else if(v.inst0===2){v.broken=true;v.st='err';log(v,'Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)',ORA);log(v,'💡 La mise à jour a cassé le démarrage. Arrête la VM et restaure l\'instantané.',YEL);sfx.play('lose')}
        else{v.st='run';if(v.part&&v.used>=v.part){v.full=true;log(v,'⚠ Démarrée, mais le disque est plein à 100 % : les services plantent (No space left on device).',ORA)}else{v.full=false;log(v,'● '+v.name+' : démarrée ('+OS[v.os].n+').',GRN)}}
        after(C,S)}});
      C.hud('<span>VM <b>'+(V.mi+1)+' / '+MIS.length+'</b></span><span>Objectifs <b>'+V.ok.filter(Boolean).length+' / '+V.M.obj.length+'</b></span><span>Grade <b>'+PP.ciscoRank()[0]+'</b></span>')},
    draw:function(C,S){if(V.scr==='menu')menu(C,S);else play(C,S)},
    _V:function(){return V},_go:go};
})();

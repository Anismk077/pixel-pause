/* Pixel Pause — Cisco : l'interpréteur de commandes (IOS pour routeurs/switchs, VPCS pour les PC).
   Abréviations comme sur un vrai IOS (conf t, int g0/0, no shut, sh ip int br), « ? », « do », modes, erreurs « ^ ».
   cli(N, con, line) : N = réseau (PP_NET.Net), con = console d'un équipement {id, mode, ctx, out(t,c), pend}. */
(function(){
  'use strict';
  var X=window.PP_NET,ipn=X.ipn,nip=X.nip,mlen=X.mlen,lmask=X.lmask,sh=X.sh,ifn=X.ifn,phys=X.phys;
  var ORA='#ff8a6b',YEL='#f3c623',GRN='#3fe09a',DIM='#9a968c';
  var MODEN={U:'utilisateur (>)',P:'privilégié (#)',G:'configuration globale ((config)#)',I:'interface ((config-if)#)',V:'VLAN ((config-vlan)#)',R:'router rip ((config-router)#)',O:'router ospf ((config-router)#)',D:'pool DHCP ((dhcp-config)#)',L:'ligne ((config-line)#)'};
  var HOWTO={U:'tape « enable »',P:'tape « enable »',G:'tape « configure terminal » (ou « conf t »)',I:'entre dans l\'interface : « interface g0/0 » (en config)',V:'tape « vlan 10 » en config',R:'tape « router rip » en config',O:'tape « router ospf 1 » en config',D:'tape « ip dhcp pool NOM » en config',L:'tape « line vty 0 4 » ou « line console 0 » en config'};
  /* ---------- définitions : [modes, motif, action, aide, autorise « no »] ---------- */
  /* traduction au moment d'afficher : L(fr) ; phrases à trous : FE(fr, en) */
  function L10(x){return x&&window.PP&&PP.t?PP.t(x):x}
  function FE(fr,en){return window.PP&&PP.lang&&PP.lang!=='fr'?en:fr}
  var D=[];function def(m,p,f,h,n){D.push({m:m,p:p.split(' '),f:f,h:h||'',n:!!n})}
  function prompt(N,c){var d=N.dev[c.id];if(d.t==='pc')return d.id+'> ';var h=d.host;return h+({U:'>',P:'#',G:'(config)#',I:c.ctx.range?'(config-if-range)#':(c.ctx.ifs&&c.ctx.ifs[0]&&c.ctx.ifs[0].indexOf('.')>0?'(config-subif)#':'(config-if)#'),V:'(config-vlan)#',R:'(config-router)#',O:'(config-router)#',D:'(dhcp-config)#',L:'(config-line)#'}[c.mode])}
  function isR(N,c){return N.dev[c.id].t==='router'}
  function isS(N,c){return N.dev[c.id].t==='switch'}
  function chg(N){N.ver++}
  function parseIpMask(a,b){var ip=ipn(a),l=mlen(b);return ip==null?{err:'ip'}:l<0?{err:'mask'}:{ip:a,len:l}}
  /* ===== mode utilisateur / privilégié ===== */
  def('U','enable',function(N,c){var d=N.dev[c.id];if(d.secret||d.enpass){c.out('Password: ');c.pend={pw:1,f:function(v){if(v===(d.secret||d.enpass)){c.mode='P'}else c.out('% Access denied',ORA)}};return}c.mode='P'},'passer en mode privilégié');
  def('P','disable',function(N,c){c.mode='U'},'revenir en mode utilisateur');
  def('UP','exit',function(N,c){c.mode='U';c.out('\n'+N.dev[c.id].host+' con0 is now available\n\nPress RETURN to get started.',DIM)},'quitter la session');
  def('UP','logout',function(N,c){c.mode='U'},'quitter la session');
  def('P','configure terminal',function(N,c){c.out('Enter configuration commands, one per line.  End with CNTL/Z.');c.mode='G';c.ctx={}},'entrer en configuration globale');
  def('P','write memory',save,'enregistrer la configuration');def('P','write',save,'enregistrer la configuration');
  def('P','copy running-config startup-config',function(N,c){c.out('Destination filename [startup-config]? ');c.pend={f:function(){save(N,c)}}},'enregistrer la configuration');
  function save(N,c){c.out('Building configuration...\n[OK]');N.start[c.id]=N.snap(c.id);N.saved[c.id]=1}
  def('P','reload',function(N,c){if(N.snap(c.id)!==N.start[c.id])c.out('\nSystem configuration has been modified. Save? [yes/no]: no',DIM);c.out('Proceed with reload? [confirm]');c.pend={f:function(){N.restore(c.id,N.start[c.id]);c.mode='U';c.ctx={};c.out('\n*** Redémarrage… la configuration de démarrage (startup-config) est rechargée.\n\nPress RETURN to get started.',DIM)}}},'redémarrer');
  def('P','erase startup-config',function(N,c){c.out('Erasing the nvram filesystem will remove all configuration files! Continue? [confirm]\n[OK]');N.start[c.id]=N.blank[c.id]},'effacer la config de démarrage');
  def('UP','ping A',function(N,c,a){ping(N,c,a[0])},'tester la connexion');
  def('UP','traceroute A',function(N,c,a){trace(N,c,a[0])},'suivre le chemin');
  def('UP','show ip interface brief',showBrief,'résumé des interfaces');
  def('UP','show ip route',showRoute,'table de routage');
  def('UP','show version',function(N,c){var r=isR(N,c);c.out(r?'Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.1(4)M4, RELEASE SOFTWARE (fc1)\n'+N.dev[c.id].host+' uptime is 2 hours, 14 minutes\ncisco CISCO2911/K9 (revision 1.0) with 491520K/32768K bytes of memory.\n3 Gigabit Ethernet interfaces':'Cisco IOS Software, C2960 Software (C2960-LANBASEK9-M), Version 15.0(2)SE4, RELEASE SOFTWARE (fc1)\n'+N.dev[c.id].host+' uptime is 2 hours, 14 minutes\ncisco WS-C2960-24TT-L (PowerPC405) processor with 65536K bytes of memory.\n24 FastEthernet interfaces\n2 Gigabit Ethernet interfaces')},'version du système');
  def('P','show running-config',function(N,c){c.out(N.runCfg(c.id))},'configuration en cours');
  def('P','show startup-config',function(N,c){var cur=N.snap(c.id);N.restore(c.id,N.start[c.id]);var t=N.runCfg(c.id).replace('Building configuration...\n\nCurrent configuration','Using '+(1100+Math.floor(Math.random()*200))+' out of 262136 bytes\n! Startup configuration');N.restore(c.id,cur);c.out(t)},'configuration de démarrage');
  def('UP','show vlan brief',showVlan,'les VLAN');def('UP','show vlan',showVlan,'les VLAN');
  def('UP','show interfaces trunk',showTrunk,'les trunks');
  def('UP','show interfaces status',showStatus,'état des ports');
  def('UP','show ip ospf neighbor',showOspf,'voisins OSPF');
  def('UP','show ip protocols',showProto,'protocoles de routage');
  def('UP','show ip dhcp binding',showBind,'baux DHCP');
  def('UP','show cdp neighbors',showCdp,'équipements voisins');
  def('UP','show ip ssh',function(N,c){var d=N.dev[c.id];c.out(d.rsa?'SSH Enabled - version '+(d.sshv?'2.0':'1.99')+'\nAuthentication timeout: 120 secs; Authentication retries: 3':'SSH Disabled - version 1.99\n%Please create RSA keys to enable SSH (and of atleast 768 bits for SSH v2).')},'état de SSH');
  def('UP','show port-security',function(N,c){var d=N.dev[c.id];if(!d.ports){c.out('% Invalid input',ORA);return}var L=['Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action','---------------------------------------------------------------------'];Object.keys(d.ports).forEach(function(p){var P=d.ports[p];if(P.ps)L.push(pad(sh(p),13)+pad(String(P.ps.max||1),15)+pad(N.peer(c.id,p)?'1':'0',13)+pad('0',19)+(P.ps.viol||'shutdown').replace(/^./,function(x){return x.toUpperCase()}))});c.out(L.join('\n'))},'port-security');
  def('UP','show history',function(N,c){c.out((c.hist||[]).slice(-10).join('\n'))},'dernières commandes');
  def('P','clock set *',function(N,c){},'régler l\'heure');
  /* ===== configuration globale ===== */
  def('G','hostname A',function(N,c,a){N.dev[c.id].host=a[0].slice(0,30);chg(N)},'nom de l\'équipement');
  def('G','enable secret *',function(N,c,a,no){var d=N.dev[c.id];if(no){d.secret=null;return}var p=a[0].replace(/^[05] /,'');if(!p){inc(c);return}d.secret=p;chg(N)},'mot de passe privilégié chiffré',1);
  def('G','enable password *',function(N,c,a,no){var d=N.dev[c.id];if(no){d.enpass=null;return}if(!a[0]){inc(c);return}d.enpass=a[0];if(d.secret&&d.secret===a[0])c.out('The enable password you have chosen is the same as your enable secret.\nThis is not recommended.  Re-enter the enable password.',ORA);chg(N)},'mot de passe privilégié (en clair)',1);
  def('G','service password-encryption',function(N,c,a,no){N.dev[c.id].svcEnc=!no;chg(N)},'chiffrer les mots de passe',1);
  def('G','no ip domain-lookup',function(N,c){N.dev[c.id].nolookup=1;chg(N)},'pas de résolution DNS des fautes de frappe');
  def('G','ip domain-lookup',function(N,c){N.dev[c.id].nolookup=0;chg(N)},'');
  def('G','ip domain-name A',function(N,c,a,no){N.dev[c.id].domain=no?null:a[0];chg(N)},'nom de domaine',1);
  def('G','ip ssh version A',function(N,c,a,no){var d=N.dev[c.id];if(!no&&a[0]!=='2'&&a[0]!=='1'){bad(c,3);return}if(!no&&!d.rsa){c.out('Please create RSA keys to enable SSH (and of atleast 768 bits for SSH v2).',ORA);return}d.sshv=no?0:a[0]==='2';chg(N)},'version de SSH',1);
  def('G','crypto key generate rsa *',function(N,c,a){var d=N.dev[c.id];if(/^(Router|Switch)$/.test(d.host)){c.out('% Please define a hostname other than '+d.host+'.',ORA);return}if(!d.domain){c.out('% Please define a domain-name first.',ORA);return}
    var m=/modulus (\d+)/.exec(a[0]||'');function gen(b){b=+b||512;if(b<360||b>4096){c.out('% Invalid modulus size',ORA);return}c.out('% Generating '+b+' bit RSA keys, keys will be non-exportable...\n[OK] (elapsed time was 1 seconds)\n%SSH-5-ENABLED: SSH 1.99 has been enabled');d.rsa=b;chg(N)}
    c.out('The name for the keys will be: '+d.host+'.'+d.domain);if(m)gen(m[1]);else{c.out('Choose the size of the key modulus in the range of 360 to 4096 for your\n  General Purpose Keys. Choosing a key modulus greater than 512 may take\n  a few minutes.\n\nHow many bits in the modulus [512]: ');c.pend={f:gen}}},'créer les clés SSH');
  def('G','username A secret A',function(N,c,a){N.dev[c.id].users[a[0]]={s:a[1]};chg(N)},'compte local (mot de passe chiffré)');
  def('G','username A password A',function(N,c,a){N.dev[c.id].users[a[0]]={p:a[1]};chg(N)},'compte local');
  def('G','banner motd +',function(N,c,a){var t=a[0],dl=t.charAt(0),e=t.lastIndexOf(dl);N.dev[c.id].bann=e>0?t.slice(1,e):t.slice(1);chg(N)},'message d\'accueil');
  def('G','interface A',function(N,c,a){goIf(N,c,a[0])},'configurer une interface');
  def('G','interface range +',function(N,c,a){goRange(N,c,a[0])},'configurer plusieurs interfaces');
  def('G','vlan A',function(N,c,a,no){if(!isS(N,c)){bad(c,0);return}var ids=vlist(a[0]);if(!ids){bad(c,1);return}var d=N.dev[c.id];if(no){ids.forEach(function(v){if(v>1)delete d.vlans[v]});chg(N);return}ids.forEach(function(v){if(!d.vlans[v])d.vlans[v]='VLAN'+('000'+v).slice(-4)});c.mode='V';c.ctx={vl:ids};chg(N)},'créer un VLAN',1);
  def('G','ip default-gateway A',function(N,c,a,no){if(!isS(N,c)){bad(c,1);return}if(!no&&ipn(a[0])==null){bad(c,2);return}N.dev[c.id].gw=no?null:a[0];chg(N)},'passerelle du switch',1);
  def('G','ip route A A A',function(N,c,a,no){if(!isR(N,c)){bad(c,1);return}var l=mlen(a[1]);if(ipn(a[0])==null){bad(c,2);return}if(l<0){c.out('%Inconsistent address and mask',ORA);return}if(ipn(a[2])==null){c.out('% Invalid next hop address (it\'s this router)',ORA);return}
    if((ipn(a[0])&~lmask(l))>>>0){c.out('%Inconsistent address and mask',ORA);return}var d=N.dev[c.id];d.routes=d.routes.filter(function(r){return !(r.net===a[0]&&r.len===l&&(!no||r.nh===a[2]))});if(!no)d.routes.push({net:a[0],len:l,nh:a[2]});chg(N)},'route statique',1);
  def('G','router rip',function(N,c,a,no){if(!isR(N,c)){bad(c,0);return}var d=N.dev[c.id];if(no){d.rip=null;chg(N);return}if(!d.rip)d.rip={nets:[],v2:false,noauto:false,pass:[]};c.mode='R';chg(N)},'activer RIP',1);
  def('G','router ospf A',function(N,c,a,no){if(!isR(N,c)){bad(c,0);return}var d=N.dev[c.id];if(!/^\d+$/.test(a[0])){bad(c,2);return}if(no){d.ospf=null;chg(N);return}if(!d.ospf)d.ospf={pid:a[0],nets:[],pass:[]};c.mode='O';chg(N)},'activer OSPF',1);
  def('G','ip dhcp pool A',function(N,c,a,no){if(!isR(N,c)){bad(c,1);return}var d=N.dev[c.id];if(no){delete d.pools[a[0]];chg(N);return}if(!d.pools[a[0]])d.pools[a[0]]={};c.mode='D';c.ctx={pool:a[0]};chg(N)},'créer un pool DHCP',1);
  def('G','ip dhcp excluded-address A *',function(N,c,a,no){if(!isR(N,c)){bad(c,1);return}if(ipn(a[0])==null||(a[1]&&ipn(a[1])==null)){bad(c,3);return}var d=N.dev[c.id],e=[a[0],a[1]||null];d.excl=d.excl.filter(function(x){return !(x[0]===e[0]&&x[1]===e[1])});if(!no)d.excl.push(e);chg(N)},'adresses à ne pas distribuer',1);
  def('G','line A A *',function(N,c,a){var k=/^c/.test(a[0])?'con':/^v/.test(a[0])?'vty':null;if(!k){bad(c,1);return}c.mode='L';c.ctx={line:k}},'lignes console / vty');
  def('G','ip routing',function(){},'');
  /* ===== interface ===== */
  def('I','ip address A A',function(N,c,a,no){eachIf(N,c,function(d,n,o){
      if(d.t==='switch'&&n.indexOf('Vlan')!==0){bad(c,0);c.tip='Un port de switch est de niveau 2 : il n\'a pas d\'IP. L\'IP de gestion d\'un switch se met sur « interface vlan 1 ».';return false}
      if(no){o.ip=null;o.len=0;return}var r=parseIpMask(a[0],a[1]);if(r.err==='ip'){bad(c,2);return false}if(r.err==='mask'){c.out('Bad mask '+a[1]+' for address '+a[0],ORA);return false}
      var n0=ipn(a[0]),nt=(n0&lmask(r.len))>>>0,bc=(nt|(~lmask(r.len)>>>0))>>>0;if(r.len<31&&(n0===nt||n0===bc)){c.out('Bad mask /'+r.len+' for address '+a[0],ORA);return false}
      if(d.t==='router'&&n.indexOf('.')>0&&!o.enc){c.out('% Configuring IP routing on a LAN subinterface is only allowed if that\nsubinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q,\nor ISL vLAN.',ORA);c.tip='Sur une sous-interface, tape d\'abord « encapsulation dot1Q '+n.split('.')[1]+' ».';return false}
      var clash=null;N.l3(d.id).forEach(function(f){if(f.n!==n&&X.net(f.ip,Math.min(f.len,r.len))===X.net(a[0],Math.min(f.len,r.len)))clash=f.n});if(clash){c.out('% '+X.nip(nt)+' overlaps with '+clash,ORA);return false}
      o.ip=a[0];o.len=r.len})},'adresse IP',1);
  def('I','shutdown',function(N,c,a,no){eachIf(N,c,function(d,n,o){var was=!o.shut&&!o.err;o.shut=!no;if(no)o.err=false;if(d.t==='switch'&&n.indexOf('Vlan')!==0&&no&&c.ctx.range)return;
      var p=d.t==='pc'?n:phys(n),up=!no&&false;if(no){c.out('%LINK-5-CHANGED: Interface '+n+', changed state to '+(N.linkUp(d.id,p)||n.indexOf('Vlan')===0?'up':'down'),DIM);if(N.linkUp(d.id,p)||(n.indexOf('Vlan')===0&&N.vlanUp(d,+n.slice(4))))c.out('%LINEPROTO-5-UPDOWN: Line protocol on Interface '+n+', changed state to up',DIM)}else if(was)c.out('%LINK-5-CHANGED: Interface '+n+', changed state to administratively down',DIM)})},'éteindre (no shutdown = allumer)',1);
  def('I','description +',function(N,c,a,no){eachIf(N,c,function(d,n,o){o.desc=no?null:a[0]})},'description',1);
  def('I','encapsulation dot1q A',function(N,c,a,no){eachIf(N,c,function(d,n,o){if(d.t!=='router'||n.indexOf('.')<0){bad(c,0);c.tip='L\'encapsulation se règle sur une sous-interface de routeur, par exemple « interface g0/0.10 ».';return false}var v=+a[0];if(!(v>=1&&v<=4094)){bad(c,2);return false}o.enc=no?null:v})},'étiquette 802.1Q de la sous-interface',1);
  def('I','ip helper-address A',function(N,c,a,no){eachIf(N,c,function(d,n,o){if(d.t!=='router'){bad(c,0);return false}if(!no&&ipn(a[0])==null){bad(c,2);return false}o.helper=no?null:a[0]})},'relais DHCP',1);
  def('I','switchport mode A',function(N,c,a,no){var m='access'.indexOf(a[0].toLowerCase())===0?'access':'trunk'.indexOf(a[0].toLowerCase())===0?'trunk':null;eachPort(N,c,function(P,n){if(!m){bad(c,2);return false}P.mode=no?'access':m;P.amode=m==='access';if(m==='trunk'&&!no)c.ctx.tr=1})},'mode access ou trunk',1);
  def('I','switchport access vlan A',function(N,c,a,no){var v=+a[0];eachPort(N,c,function(P,n,d){if(no){P.vlan=1;return}if(!(v>=1&&v<=4094)){bad(c,3);return false}if(!d.vlans[v]){if(!c.ctx.vmade){c.out('% Access VLAN does not exist. Creating vlan '+v,DIM);c.ctx.vmade=1}d.vlans[v]='VLAN'+('000'+v).slice(-4)}P.vlan=v})},'VLAN du port',1);
  def('I','switchport trunk allowed vlan +',function(N,c,a,no){var t=a[0].replace(/\s+/g,' ').trim(),m=/^(add|remove|except|all|none)\s*(.*)$/i.exec(t),op=m?m[1].toLowerCase():'set',l=vlist(m?m[2]:t);eachPort(N,c,function(P){if(no||op==='all'){P.allowed=null;return}if(op==='none'){P.allowed=[];return}if(!l){bad(c,4);return false}var cur=P.allowed?P.allowed.slice():null;
      if(op==='add'){if(cur)l.forEach(function(v){if(cur.indexOf(v)<0)cur.push(v)});P.allowed=cur?cur.sort(function(x,y){return x-y}):null}else if(op==='remove'){cur=cur||range(1,4094);P.allowed=cur.filter(function(v){return l.indexOf(v)<0})}else P.allowed=l})},'VLAN autorisés sur le trunk',1);
  def('I','switchport trunk native vlan A',function(N,c,a,no){eachPort(N,c,function(P){P.native=no?1:(+a[0]||1)})},'VLAN natif',1);
  def('I','switchport nonegotiate',function(N,c){eachPort(N,c,function(){})},'désactiver DTP',1);
  def('I','switchport port-security',function(N,c,a,no){eachPort(N,c,function(P){if(no){P.ps=null;return}if(P.mode!=='access'||!P.amode){c.out('Command rejected: '+'FastEthernet'+' is a dynamic port.',ORA);c.tip='Le port-security ne marche que sur un port en « switchport mode access » explicite.';return false}P.ps=P.ps||{max:1,viol:'shutdown'}})},'sécurité de port',1);
  def('I','switchport port-security maximum A',function(N,c,a){eachPort(N,c,function(P){if(!P.ps){P.ps={max:1,viol:'shutdown',pending:1}}P.ps.max=+a[0]||1})},'nombre max d\'adresses MAC');
  def('I','switchport port-security violation A',function(N,c,a){var v=['shutdown','restrict','protect'].filter(function(x){return x.indexOf(a[0].toLowerCase())===0})[0];eachPort(N,c,function(P){if(!v){bad(c,3);return false}P.ps=P.ps||{max:1};P.ps.viol=v})},'action en cas de violation');
  def('I','switchport port-security mac-address sticky',function(N,c){eachPort(N,c,function(P){P.ps=P.ps||{max:1,viol:'shutdown'};P.ps.sticky=1})},'retenir les MAC');
  def('I','speed A',function(){},'vitesse');def('I','duplex A',function(){},'duplex');def('I','spanning-tree portfast',function(){},'portfast');
  /* ===== vlan ===== */
  def('V','name A',function(N,c,a){var d=N.dev[c.id];c.ctx.vl.forEach(function(v){d.vlans[v]=a[0].slice(0,32)});chg(N)},'nom du VLAN');
  /* ===== RIP ===== */
  def('R','version A',function(N,c,a,no){if(c.mode!=='R'){bad(c,0);return}var d=N.dev[c.id];if(!no&&a[0]!=='1'&&a[0]!=='2'){bad(c,1);return}d.rip.v2=!no&&a[0]==='2';chg(N)},'version de RIP',1);
  def('RO','network A *',function(N,c,a,no){var d=N.dev[c.id];if(ipn(a[0])==null){bad(c,1);return}
      if(c.mode==='R'){if(a[1]){bad(c,2);return}var cf=X.nip(X.net(a[0],X.classful(a[0])));d.rip.nets=d.rip.nets.filter(function(x){return x!==cf});if(!no)d.rip.nets.push(cf);chg(N);return}
      var m=/^(\S+)\s+area\s+(\d+)$/.exec(a[1]||'');if(!m||ipn(m[1])==null){inc(c);c.tip='En OSPF : « network ADRESSE MASQUE-GÉNÉRIQUE area 0 », par exemple network 192.168.1.0 0.0.0.255 area 0.';return}
      d.ospf.nets=d.ospf.nets.filter(function(x){return !(x.ip===a[0]&&x.w===m[1])});if(!no)d.ospf.nets.push({ip:a[0],w:m[1],a:+m[2]});chg(N)},'réseaux annoncés',1);
  def('R','auto-summary',function(N,c,a,no){N.dev[c.id].rip.noauto=!!no;chg(N)},'résumé automatique',1);
  def('RO','passive-interface A',function(N,c,a,no){var d=N.dev[c.id],n=ifn(a[0]),P=c.mode==='R'?d.rip:d.ospf;if(!n||!d.ifs[n]){bad(c,1);return}P.pass=(P.pass||[]).filter(function(x){return x!==n});if(!no)P.pass.push(n);chg(N)},'ne pas envoyer de mises à jour',1);
  def('O','router-id A',function(N,c,a,no){if(!no&&ipn(a[0])==null){bad(c,1);return}N.dev[c.id].ospf.rid=no?null:a[0];chg(N)},'identifiant du routeur',1);
  def('R','default-information originate',function(){},'');
  /* ===== DHCP ===== */
  def('D','network A *',function(N,c,a){var p=N.dev[c.id].pools[c.ctx.pool],l=a[1]?(a[1].charAt(0)==='/'?+a[1].slice(1):mlen(a[1])):X.classful(a[0]);if(ipn(a[0])==null||l<0||!(l>=0)){bad(c,1);return}p.net=X.nip(X.net(a[0],l));p.len=l;chg(N)},'réseau distribué');
  def('D','default-router A',function(N,c,a){if(ipn(a[0])==null){bad(c,1);return}N.dev[c.id].pools[c.ctx.pool].gw=a[0];chg(N)},'passerelle donnée aux clients');
  def('D','dns-server A',function(N,c,a){if(ipn(a[0])==null){bad(c,1);return}N.dev[c.id].pools[c.ctx.pool].dns=a[0];chg(N)},'DNS donné aux clients');
  def('D','domain-name A',function(N,c,a){N.dev[c.id].pools[c.ctx.pool].dom=a[0]},'domaine donné aux clients');
  def('D','lease *',function(){},'durée du bail');
  /* ===== lignes ===== */
  def('L','password A',function(N,c,a,no){N.dev[c.id].lines[c.ctx.line].pass=no?null:a[0];chg(N)},'mot de passe de la ligne',1);
  def('L','login *',function(N,c,a,no){var l=N.dev[c.id].lines[c.ctx.line];if(no){l.login=null;chg(N);return}if(a[0]&&'local'.indexOf(a[0])!==0){bad(c,1);return}l.login=a[0]?'local':(l.pass?'pass':(c.out('% Login disabled on line '+(c.ctx.line==='con'?'0':'1')+', until \'password\' is set',ORA),'pass'));chg(N)},'demander l\'authentification',1);
  def('L','transport input A',function(N,c,a){var v=['ssh','telnet','all','none'].filter(function(x){return x.indexOf(a[0].toLowerCase())===0})[0];if(!v){bad(c,2);return}N.dev[c.id].lines[c.ctx.line].tin=v;chg(N)},'protocoles autorisés');
  def('L','exec-timeout *',function(){},'déconnexion auto');def('L','logging synchronous',function(){},'messages propres');
  /* ===== communes aux modes de config ===== */
  def('GIVRODL','exit',function(N,c){c.mode=c.mode==='G'?'P':'G';c.ctx={}},'remonter d\'un niveau');
  def('GIVRODL','end',function(N,c){c.mode='P';c.ctx={}},'revenir en mode privilégié');
  def('IVRODL','interface A',function(N,c,a){goIf(N,c,a[0])},'passer à une autre interface');
  /* ---------- outils ---------- */
  function pad(s,n){s=String(s);while(s.length<n)s+=' ';return s}
  function range(a,b){var r=[];for(var i=a;i<=b;i++)r.push(i);return r}
  function vlist(s){if(!s||!/^[\d,\-\s]+$/.test(s))return null;var r=[];s.replace(/\s/g,'').split(',').forEach(function(p){if(!p)return;var m=/^(\d+)(?:-(\d+))?$/.exec(p);if(!m){r=null;return}if(r)range(+m[1],+(m[2]||m[1])).forEach(function(v){if(v>=1&&v<=4094&&r.indexOf(v)<0)r.push(v)})});return r&&r.length?r.sort(function(a,b){return a-b}):null}
  function bad(c,pos){c.err={pos:pos}}
  function inc(c){c.err={inc:1}}
  function goIf(N,c,s){var d=N.dev[c.id],n=ifn(s);if(!n){bad(c,1);return}
    if(d.t==='router'){var p=phys(n);if(!d.ifs[p]||n.indexOf('Vlan')===0){c.out('% Invalid input detected at \'^\' marker.',ORA);c.tip='Ce routeur a les interfaces g0/0, g0/1 et g0/2.';c.silent=1;return}if(!d.ifs[n]){d.ifs[n]={ip:null,len:0,shut:false,enc:null};chg(N)}}
    else{if(n.indexOf('Vlan')===0){var v=+n.slice(4);if(!d.svi[v]){d.svi[v]={ip:null,len:0,shut:true};chg(N)}}else if(!d.ports[n]){c.out('% Invalid input detected at \'^\' marker.',ORA);c.tip='Ce switch a les ports fa0/1 à fa0/24, g0/1 et g0/2.';c.silent=1;return}}
    c.mode='I';c.ctx={ifs:[n]}}
  function goRange(N,c,s){var d=N.dev[c.id],L=[];var ok=String(s).replace(/\s+/g,'').split(',').every(function(p){var m=/^([a-z]+)(\d+\/)(\d+)(?:-(\d+))?$/i.exec(p);if(!m)return false;var base=ifn(m[1]+m[2]+m[3]);if(!base)return false;var pre=base.replace(/\d+$/,'');for(var i=+m[3];i<=+(m[4]||m[3]);i++){var n=pre+i;if(d.t==='switch'?!d.ports[n]:!d.ifs[n])return false;L.push(n)}return true});
    if(!ok||!L.length){c.out('% Invalid input detected at \'^\' marker.',ORA);c.tip='Exemple : « interface range fa0/1 - 12 » ou « interface range fa0/3-24 ».';c.silent=1;return}c.mode='I';c.ctx={ifs:L,range:1}}
  function eachIf(N,c,fn){var d=N.dev[c.id],ok=true;c.ctx.ifs.forEach(function(n){if(!ok)return;var o=d.t==='router'?d.ifs[n]:n.indexOf('Vlan')===0?d.svi[+n.slice(4)]:d.ports[n];if(fn(d,n,o)===false)ok=false});chg(N)}
  function eachPort(N,c,fn){var d=N.dev[c.id];if(d.t!=='switch'||c.ctx.ifs.some(function(n){return n.indexOf('Vlan')===0})){bad(c,0);c.tip=d.t==='router'?'Les commandes « switchport » sont pour les switchs. Sur un routeur on utilise des sous-interfaces (g0/0.10 + encapsulation dot1Q 10).':'« switchport » se règle sur un port physique (fa0/1…), pas sur l\'interface vlan.';return}var ok=true;c.ctx.ifs.forEach(function(n){if(ok&&fn(d.ports[n],n,d)===false)ok=false});chg(N)}
  /* ---------- show ---------- */
  function st(N,d,n){if(d.t==='router'){var f=d.ifs[n],p=d.ifs[phys(n)];if(f.shut||p.shut)return ['administratively down','down'];return N.linkUp(d.id,phys(n))?['up','up']:['down','down']}
    if(n.indexOf('Vlan')===0){var s=d.svi[+n.slice(4)];if(s.shut)return ['administratively down','down'];return N.vlanUp(d,+n.slice(4))?['up','up']:['up','down']}var P=d.ports[n];if(P.shut)return ['administratively down','down'];if(P.err)return ['down','down'];return N.linkUp(d.id,n)?['up','up']:['down','down']}
  function showBrief(N,c){var d=N.dev[c.id],L=['Interface              IP-Address      OK? Method Status                Protocol'];
    var names=d.t==='router'?Object.keys(d.ifs).sort():Object.keys(d.ports).concat(Object.keys(d.svi).map(function(v){return 'Vlan'+v}));
    names.forEach(function(n){var o=d.t==='router'?d.ifs[n]:n.indexOf('Vlan')===0?d.svi[+n.slice(4)]:{},s=st(N,d,n);L.push(pad(n,23)+pad(o.ip||'unassigned',16)+pad(o.ip?'YES':'YES',4)+pad(o.ip?'manual':'unset',7)+pad(s[0],22)+s[1])});c.out(L.join('\n'))}
  function showVlan(N,c){var d=N.dev[c.id];if(d.t!=='switch'){bad(c,1);c.tip='Les VLAN se voient sur un switch.';return}var L=['VLAN Name                             Status    Ports','---- -------------------------------- --------- -------------------------------'];
    Object.keys(d.vlans).map(Number).sort(function(a,b){return a-b}).forEach(function(v){var ps=Object.keys(d.ports).filter(function(p){var P=d.ports[p];return P.mode==='access'&&P.vlan===v}).map(sh),first=ps.splice(0,4).join(', ');L.push(pad(v,5)+pad(d.vlans[v],33)+pad('active',10)+first);while(ps.length)L.push(pad('',48)+ps.splice(0,4).join(', '))});
    L.push('1002 fddi-default                     act/unsup','1003 token-ring-default               act/unsup','1004 fddinet-default                  act/unsup','1005 trnet-default                    act/unsup');c.out(L.join('\n'))}
  function showTrunk(N,c){var d=N.dev[c.id];if(d.t!=='switch'){bad(c,1);return}var T=Object.keys(d.ports).filter(function(p){return d.ports[p].mode==='trunk'&&N.linkUp(d.id,p)});if(!T.length){c.out('');return}
    var L=['Port        Mode             Encapsulation  Status        Native vlan'];T.forEach(function(p){L.push(pad(sh(p),12)+pad('on',17)+pad('802.1q',15)+pad('trunking',14)+d.ports[p].native)});L.push('','Port        Vlans allowed on trunk');T.forEach(function(p){var a=d.ports[p].allowed;L.push(pad(sh(p),12)+(a?a.join(','):'1-4094'))});
    L.push('','Port        Vlans allowed and active in management domain');T.forEach(function(p){var a=d.ports[p].allowed;L.push(pad(sh(p),12)+Object.keys(d.vlans).map(Number).filter(function(v){return !a||a.indexOf(v)>=0}).join(','))});c.out(L.join('\n'))}
  function showStatus(N,c){var d=N.dev[c.id];if(d.t!=='switch'){bad(c,1);return}var L=['Port      Name               Status       Vlan       Duplex  Speed Type'];Object.keys(d.ports).forEach(function(p){var P=d.ports[p],s=P.err?'err-disabled':P.shut?'disabled':N.linkUp(d.id,p)?'connected':'notconnect';L.push(pad(sh(p),10)+pad(P.desc||'',19)+pad(s,13)+pad(P.mode==='trunk'?'trunk':P.vlan,11)+pad('auto',8)+pad('auto',6)+(p.indexOf('Gig')===0?'10/100/1000BaseTX':'10/100BaseTX'))});c.out(L.join('\n'))}
  function rid(N,id){var d=N.dev[id];if(d.ospf&&d.ospf.rid)return d.ospf.rid;var b=0;N.l3(id).forEach(function(f){if(f.up&&ipn(f.ip)>b)b=ipn(f.ip)});return nip(b)}
  function showOspf(N,c){var d=N.dev[c.id];if(!d.ospf){c.out('');return}N.dyn();var nb=(N.ospfNb||{})[c.id]||[],L=['Neighbor ID     Pri   State           Dead Time   Address         Interface'];nb.forEach(function(e){L.push(pad(rid(N,e.d),16)+pad('1',6)+pad('FULL/DR',16)+pad('00:00:3'+Math.floor(Math.random()*9),12)+pad(e.ip,16)+e.ifn)});c.out(L.join('\n'))}
  function showProto(N,c){var d=N.dev[c.id],L=[];if(d.rip){L.push('Routing Protocol is "rip"','  Sending updates every 30 seconds','  Default version control: send version '+(d.rip.v2?'2, receive version 2':'1, receive any version'),'  Automatic network summarization is '+(d.rip.noauto?'not in effect':'in effect'),'  Routing for Networks:');d.rip.nets.forEach(function(n){L.push('    '+n)});(d.rip.pass||[]).forEach(function(p,i){if(!i)L.push('  Passive Interface(s):');L.push('    '+p)});L.push('  Distance: (default is 120)','')}
    if(d.ospf){L.push('Routing Protocol is "ospf '+d.ospf.pid+'"','  Router ID '+rid(N,c.id),'  Routing for Networks:');d.ospf.nets.forEach(function(n){L.push('    '+n.ip+' '+n.w+' area '+n.a)});L.push('  Distance: (default is 110)')}c.out(L.length?L.join('\n'):'')}
  function showBind(N,c){var d=N.dev[c.id];if(d.t!=='router'){bad(c,1);return}var L=['IP address       Client-ID/              Lease expiration        Type','                 Hardware address'];Object.keys(d.leases).forEach(function(m){L.push(pad(d.leases[m],17)+pad('01'+m.replace(/\./g,''),24)+pad('Nov 30 2026 09:00 AM',24)+'Automatic')});c.out(L.join('\n'))}
  function showCdp(N,c){var L=['Capability Codes: R - Router, S - Switch, H - Host','Device ID    Local Intrfce   Holdtme    Capability   Platform     Port ID'];N.links.forEach(function(k){var me=k[0]===c.id?0:k[2]===c.id?2:-1;if(me<0)return;var o=N.dev[k[2-me]];if(o.t==='pc'||!N.linkUp(c.id,k[me+1]))return;L.push(pad(o.host,13)+pad(sh(k[me+1]),16)+pad('16'+Math.floor(Math.random()*9),11)+pad(o.t==='router'?'R':'S I',13)+pad(o.t==='router'?'C2900':'2960',13)+sh(k[3-me]))});c.out(L.join('\n'))}
  function showRoute(N,c){var d=N.dev[c.id];if(d.t!=='router'){c.out(d.gw?'Default gateway is '+d.gw:'Default gateway is not set');return}var T=N.table(c.id),L=['Codes: L - local, C - connected, S - static, R - RIP, O - OSPF','       * - candidate default','',T.some(function(r){return r.len===0})?'Gateway of last resort is '+T.filter(function(r){return r.len===0})[0].nh+' to network 0.0.0.0':'Gateway of last resort is not set',''];
    T.sort(function(a,b){return a.net-b.net||a.len-b.len}).forEach(function(r){var p=nip(r.net)+'/'+r.len;if(r.c==='C'){L.push('C        '+p+' is directly connected, '+r.ifn);var f=N.l3(c.id).filter(function(x){return x.n===r.ifn})[0];if(f)L.push('L        '+f.ip+'/32 is directly connected, '+r.ifn)}
      else if(r.c==='S'||r.c==='S*')L.push(pad(r.c,9)+p+' [1/0] via '+r.nh);else L.push(pad(r.c,9)+p+' ['+r.ad+'/'+r.m+'] via '+r.nh+', 00:00:'+(10+Math.floor(Math.random()*40))+', '+r.ifn)});c.out(L.join('\n'))}
  /* ---------- ping / traceroute ---------- */
  function ping(N,c,dst){if(ipn(dst)==null){c.out('% Unrecognized host or address, or protocol not running.',ORA);if(!N.dev[c.id].nolookup&&/^[a-z]/i.test(dst))c.out('Translating "'+dst+'"...domain server (255.255.255.255)\n% Unknown command or computer name, or unable to find computer address',ORA);return}
    var r=N.ping(c.id,dst),k=c.id+'>'+dst,first=!N.arp[k];N.arp[k]=1;c.lastPing={dst:dst,ok:r.ok};
    var s=r.ok?(first&&r.go.hops.length>1?'.!!!!':'!!!!!'):(r.go&&r.go.fail==='noroute'&&r.go.at!==c.id?'U.U.U':'.....'),n=s.split('!').length-1;
    c.out('Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to '+dst+', timeout is 2 seconds:');c.out(s,r.ok?GRN:ORA);c.out('Success rate is '+n*20+' percent ('+n+'/5)'+(n?', round-trip min/avg/max = 1/'+(r.go.hops.length)+'/'+(r.go.hops.length+2)+' ms':''));return r}
  function trace(N,c,dst){if(ipn(dst)==null){c.out('% Unrecognized host or address.',ORA);return}var r=N.ping(c.id,dst),hops=(r.go&&r.go.hops)||[c.id];c.out('Type escape sequence to abort.\nTracing the route to '+dst+'\n');
    hops.slice(1).forEach(function(h,i){var ip=h===hops[hops.length-1]&&r.go.ok?dst:entry(N,hops[i],h);c.out('  '+(i+1)+' '+ip+' '+(i+1)+' msec '+(i+2)+' msec '+(i+1)+' msec')});if(!r.go||!r.go.ok)for(var i=hops.length;i<hops.length+3;i++)c.out('  '+i+'  *  *  *',ORA)}
  function entry(N,from,to){var ip='?';N.l3(to).forEach(function(f){N.domain(to,f.n).forEach(function(e){if(e.d===from)ip=f.ip})});return ip}
  /* ---------- analyse d'une ligne IOS ---------- */
  var IFK=/^(in|int|inte|inter|interf|interfa|interfac|interface|range|passive-interface|passive|passive-int|-|,)$/i;
  function toks(line){var t=line.trim().split(/\s+/).filter(Boolean),r=[];for(var i=0;i<t.length;i++){if(i>0&&IFK.test(r[r.length-1]||'')&&/^(g|gi|gig\w*|f|fa|fas\w*|vl|vla|vlan)$/i.test(t[i])&&/^\d/.test(t[i+1]||'')){r.push(t[i]+t[i+1]);i++}else r.push(t[i])}return r}
  function match(df,tk){var a=[],ex=0;for(var i=0,j=0;i<df.p.length;i++,j++){var p=df.p[i];if(p==='*'){a.push(tk.slice(j).join(' '));return {ok:1,a:a,ex:ex}}if(p==='+'){if(j>=tk.length)return {inc:1,pos:j};a.push(tk.slice(j).join(' '));return {ok:1,a:a,ex:ex}}
      if(j>=tk.length)return {inc:1,pos:j};if(p==='A'){a.push(tk[j]);continue}var w=tk[j].toLowerCase();if(p.indexOf(w)!==0)return {pos:j};if(p===w)ex++}
    if(j<tk.length)return {pos:j};return {ok:1,a:a,ex:ex}}
  function find(mode,tk,neg){var C=D.filter(function(d){return d.m.indexOf(mode)>=0&&(!neg||d.n)}),ok=[],best={pos:-1};
    C.forEach(function(d){var r=match(d,tk);if(r.ok)ok.push({d:d,r:r});else if(r.pos>best.pos||(r.pos===best.pos&&r.inc))best=r});
    if(ok.length>1){var lits={};ok.forEach(function(o){lits[o.d.p.filter(function(x){return x!=='A'&&x!=='*'&&x!=='+'}).slice(0,tk.length).join(' ')]=1});var mx=Math.max.apply(null,ok.map(function(o){return o.r.ex}));var top=ok.filter(function(o){return o.r.ex===mx});
      if(top.length>1&&Object.keys(lits).length>1){var lp=ok.map(function(o){return o.d.p.length});var m2=ok.filter(function(o){return o.d.p.length===Math.min.apply(null,lp)});if(m2.length===1)return {hit:m2[0]};return {amb:1}}return {hit:top[0]}}
    if(ok.length===1)return {hit:ok[0]};return {fail:best}}
  var TOPH={show:'afficher des informations',ip:'réglages IP',switchport:'réglages d\'un port de switch',enable:'mot de passe ou passage en mode privilégié',interface:'configurer une interface',router:'activer un protocole de routage',line:'lignes console / vty',username:'compte local',copy:'copier une configuration',write:'enregistrer la configuration',network:'réseaux concernés',crypto:'clés de chiffrement',service:'services du système',login:'authentification',transport:'protocoles autorisés',encapsulation:'étiquette 802.1Q'};
  function help(N,c,line){var pre=line.replace(/\?$/,''),tk=toks(pre),last=/\s$/.test(pre)||!pre?'':tk.pop()||'',seen={},L=[];var neg=tk[0]&&tk[0].toLowerCase()==='no';if(neg)tk.shift();
    D.forEach(function(d){if(d.m.indexOf(c.mode)<0)return;var ok=true;for(var i=0;i<tk.length;i++){var p=d.p[i];if(!p){ok=false;break}if(p==='A'||p==='*'||p==='+')continue;if(p.indexOf(tk[i].toLowerCase())!==0){ok=false;break}}if(!ok)return;var nx=d.p[tk.length];if(!nx){if(!seen['<cr>']){seen['<cr>']=1;L.push('  <cr>')}return}
      if(nx==='A'||nx==='*'||nx==='+'){if(!seen.WORD){seen.WORD=1;L.push('  WORD           '+L10('valeur à taper'))}return}if(nx.indexOf(last.toLowerCase())!==0||seen[nx])return;seen[nx]=1;L.push('  '+pad(nx,15)+L10(tk.length===0?(TOPH[nx]||d.h):d.p.length===tk.length+1?d.h:''))});
    if(!tk.length&&c.mode!=='U'&&c.mode!=='P'&&!seen.no)L.push('  '+pad('no',15)+L10('annuler une commande'));if(!tk.length&&c.mode!=='U'&&c.mode!=='P')L.push('  '+pad('do',15)+L10('lancer une commande du mode privilégié'));
    c.out(L.length?L.join('\n'):'% Unrecognized command',L.length?null:ORA)}
  function complete(N,c,inp){var m=/^(.*?)(\S*)$/.exec(inp),pre=m[1],w=m[2],tk=toks(pre),cand={};var mode=c.mode;if(tk[0]&&tk[0].toLowerCase()==='do'){tk.shift();mode='P'}if(tk[0]&&tk[0].toLowerCase()==='no')tk.shift();
    D.forEach(function(d){if(d.m.indexOf(mode)<0)return;for(var i=0;i<tk.length;i++){var p=d.p[i];if(!p)return;if(p==='A'||p==='*'||p==='+')continue;if(p.indexOf(tk[i].toLowerCase())!==0)return}var nx=d.p[tk.length];if(nx&&nx!=='A'&&nx!=='*'&&nx!=='+'&&nx.indexOf(w.toLowerCase())===0)cand[nx]=1});
    var k=Object.keys(cand);return k.length===1?pre+k[0]+' ':inp}
  function exec(N,c,line){var raw=line;line=line.replace(/\s+$/,'');var d=N.dev[c.id];c.err=null;c.tip=null;c.silent=0;c.inMode=0;
    if(/\?$/.test(line)){help(N,c,line);return}
    var tk=toks(line);if(!tk.length)return;var mode=c.mode,neg=false;
    if(tk[0].toLowerCase()==='do'&&'GIVRODL'.indexOf(mode)>=0){tk.shift();var m0=c.mode;c.mode='P';var ctx=c.ctx;exec(N,c,tk.join(' '));if(c.mode==='P'||c.mode==='U'){c.mode=m0;c.ctx=ctx}return}
    if(tk[0].toLowerCase()==='no'&&mode!=='U'&&mode!=='P'){neg=true;tk.shift();if(!tk.length){inc(c);report(N,c,line,[]);return}}
    var r=find(mode,tk,neg);
    if(r.amb){c.out('% Ambiguous command:  "'+line+'"',ORA);return}
    if(r.hit){r.hit.d.f(N,c,r.hit.r.a,neg);c.inMode=1;if(c.err)report(N,c,line,tk,neg);else if(c.tip)c.out('💡 '+c.tip,YEL);return}
    if('IVRODL'.indexOf(mode)>=0){var g=find('G',tk,neg);if(g.hit){c.mode='G';c.ctx={};g.hit.d.f(N,c,g.hit.r.a,neg);c.inMode=1;if(c.err)report(N,c,line,tk,neg);else if(c.tip)c.out('💡 '+c.tip,YEL);return}}
    c.err=r.fail.inc?{inc:1}:{pos:r.fail.pos};report(N,c,line,tk,neg)}
  function report(N,c,line,tk,neg){var e=c.err||{};if(c.silent){if(c.tip)c.out('💡 '+c.tip,YEL);return}
    if(e.inc)c.out('% Incomplete command.',ORA);
    else if(c.mode==='U'&&(e.pos||0)===0&&!neg){c.out('Translating "'+tk[0]+'"...domain server (255.255.255.255)\n% Unknown command or computer name, or unable to find computer address',ORA)}
    else{var p=(e.pos||0)+(neg?1:0),all=line.trim().split(/\s+/),col=prompt(N,c).length;for(var i=0;i<p&&i<all.length;i++)col+=all[i].length+1;c.out(new Array(col+1).join(' ')+'^',ORA);c.out('% Invalid input detected at \'^\' marker.',ORA)}
    /* conseil pédagogique : la commande existe-t-elle dans un autre mode ? */
    var dv0=N.dev[c.id];if(!c.tip&&dv0.t==='switch'&&/^(router|ip)$/.test((tk[0]||'').toLowerCase())&&/^(rip|ospf|route$|dhcp)/.test((tk[1]||'').toLowerCase()))c.tip='Ça, c\'est une commande de routeur. Un switch de niveau 2 ne route pas.';
    if(!c.tip&&tk.length&&!c.inMode){var hits=[];'UPGIVRODL'.split('').forEach(function(m){if(m===c.mode)return;var r=find(m,tk,neg);if(r.hit)hits.push(m)});
      var dv=N.dev[c.id];if(hits.length){var m=hits.indexOf('P')>=0&&c.mode==='U'?'P':hits[0];c.tip=FE('Cette commande se tape en mode ','This command is typed in this mode: ')+L10(MODEN[m])+FE('. Tu es en mode ','. You are in: ')+L10(MODEN[c.mode])+FE(' : ','. So, ')+L10(m==='P'&&c.mode==='U'?'tape « enable »':m==='P'?'tape « end » (ou mets « do » devant)':m==='G'&&c.mode==='P'?'tape « conf t »':m==='G'?'tape « exit » pour remonter':HOWTO[m])+'.'}
      else if(dv.t==='switch'&&/^(router|ip)$/.test((tk[0]||'').toLowerCase())&&/^(rip|ospf|route|dhcp)/.test((tk[1]||'').toLowerCase()))c.tip='Ça, c\'est une commande de routeur. Un switch de niveau 2 ne route pas.';
      else if(dv.t==='router'&&/^sw/i.test(tk[0]||''))c.tip='« switchport » est une commande de switch. Sur le routeur : sous-interfaces (interface g0/0.10 puis encapsulation dot1Q 10).'}
    if(c.tip)c.out('💡 '+c.tip,YEL)}
  /* ---------- PC (VPCS) ---------- */
  function pc(N,c,line){var d=N.dev[c.id],t=line.trim().split(/\s+/),k=(t[0]||'').toLowerCase();if(!k)return;
    function show(){c.out('\nNAME        : '+d.id+'[1]\nIP/MASK     : '+(d.ip?d.ip+'/'+d.len:'0.0.0.0/0')+'\nGATEWAY     : '+(d.gw||'0.0.0.0')+'\nDNS         : '+(d.dns||'')+(d.dhcp?'\nDHCP SERVER : '+d.dhcp:'')+'\nMAC         : '+d.mac.replace(/\./g,'').replace(/(..)(?=.)/g,'$1:')+'\nLPORT       : 20000\nRHOST:PORT  : 127.0.0.1:30000\nMTU         : 1500\n')}
    if(k==='?'||k==='help'){c.out('ip ARG ... [OPTION]   Configure l\'IP : ip 192.168.1.10/24 192.168.1.254\n                      ou ip 192.168.1.10 255.255.255.0 192.168.1.254\nip dhcp               Demande une adresse au serveur DHCP\nshow ip               Affiche la configuration IP\nping IP               Teste la connexion (5 paquets)\ntrace IP              Affiche le chemin jusqu\'à IP\nclear ip              Efface la configuration IP\nsave                  Enregistre la configuration');return}
    if(k==='ipconfig'){if(/renew/i.test(line)){k='ip';t=['ip','dhcp']}else{show();c.out('💡 Ici, les PC sont des VPCS : « show ip » affiche l\'IP, « ip dhcp » remplace ipconfig /renew.',YEL);return}}
    if(k==='show'||k==='sh'){if(!t[1]||/^ip/i.test(t[1])){show();return}c.out('Invalid arguments',ORA);return}
    if(k==='clear'&&/^ip/i.test(t[1]||'')){d.ip=null;d.len=0;d.gw=null;d.dhcp=false;N.ver++;c.out('IPv4 address/mask, gateway, DNS, and DHCP cleared');return}
    if(k==='save'){c.out('Saving startup configuration to startup.vpc\n.  done');return}
    if(k==='ip'){if((t[1]||'').toLowerCase()==='dhcp'){var r=N.dhcp(c.id);if(!r){c.out('DDD',ORA);c.out("Can't find dhcp server",ORA);c.lastDhcp=false;return}d.ip=r.ip;d.len=r.len;d.gw=r.gw;d.dns=r.dns;d.dhcp=r.srv;N.ver++;c.lastDhcp=true;c.out('DORA IP '+r.ip+'/'+r.len+' GW '+(r.gw||'0.0.0.0'),GRN);return}
      var a=t[1]||'',ip,len,gw;if(a.indexOf('/')>0){ip=a.split('/')[0];len=+a.split('/')[1];gw=t[2]}else{ip=a;len=t[2]?mlen(t[2]):24;gw=t[3]}
      if(ipn(ip)==null||!(len>=1&&len<=32)||(gw&&ipn(gw)==null)){c.out('Invalid address',ORA);c.out('💡 Exemple : « ip 192.168.1.10/24 192.168.1.254 » (adresse/masque puis passerelle).',YEL);return}
      if(gw&&!X.inNet(gw,X.net(ip,len),len)){c.out('Gateway '+gw+' is not in the same subnet',ORA);return}
      var dup=N.owner(ip);c.out('Checking for duplicate address...');if(dup&&dup.d!==c.id){c.out(ip+' is being used by '+N.dev[dup.d].host+', please change the IP address.',ORA);return}
      d.ip=ip;d.len=len;d.gw=gw||null;d.dhcp=false;N.ver++;c.out(d.id+' : '+ip+' '+nip(lmask(len))+(gw?' gateway '+gw:''));return}
    if(k==='ping'){var dst=t[1];if(ipn(dst)==null){c.out('Invalid address',ORA);return}if(!d.ip){c.out('No IP address configured. Use « ip » first.',ORA);return}var r2=N.ping(c.id,dst);c.lastPing={dst:dst,ok:r2.ok};
      if(r2.ok){var ttl=(N.owner(dst)&&N.dev[N.owner(dst).d].t==='router'?255:64)-(r2.go.hops.filter(function(h){return N.dev[h].t==='router'}).length-(N.dev[r2.go.hops[r2.go.hops.length-1]].t==='router'?1:0));for(var i=1;i<=5;i++)c.out('84 bytes from '+dst+' icmp_seq='+i+' ttl='+ttl+' time='+(0.3+Math.random()*1.4+r2.go.hops.length*.6).toFixed(3)+' ms',GRN);return}
      var f=r2.go&&r2.go.fail;if(f==='arp'&&r2.go.at===c.id||f==='badgw'||f==='nogw'){c.out('host ('+(f==='arp'?dst:d.gw||dst)+') not reachable',ORA);return}if(f==='arpgw'&&r2.go.at===c.id){c.out('host ('+d.gw+') not reachable',ORA);return}for(var j=1;j<=5;j++)c.out(dst+' icmp_seq='+j+' timeout',ORA);return}
    if(k==='trace'||k==='tracert'||k==='traceroute'){var dst2=t[1];if(ipn(dst2)==null){c.out('Invalid address',ORA);return}var r3=N.ping(c.id,dst2),hops=(r3.go&&r3.go.hops)||[c.id];c.out('trace to '+dst2+', 8 hops max, press Ctrl+C to stop');hops.slice(1).forEach(function(h,i){var ip=h===hops[hops.length-1]&&r3.go.ok?dst2:entry(N,hops[i],h);c.out(' '+(i+1)+'   '+ip+'   '+(1+i)+'.0'+i+'1 ms')});if(!r3.ok)c.out(' '+hops.length+'   *  *  *',ORA);return}
    if(k==='enable'||k==='conf'||k==='configure'||k==='interface'||k==='int'){c.out('Bad command: "'+line.trim()+'". Use ? for help.',ORA);c.out('💡 Ce PC n\'est pas un équipement Cisco. Clique sur un routeur ou un switch dans le schéma pour le configurer.',YEL);return}
    c.out('Bad command: "'+line.trim()+'". Use ? for help.',ORA)}
  window.PP_CLI={run:function(N,c,line){var d=N.dev[c.id];(c.hist=c.hist||[]).push(line);if(d.t==='pc')pc(N,c,line);else exec(N,c,line)},prompt:prompt,complete:function(N,c,inp){return N.dev[c.id].t==='pc'?inp:complete(N,c,inp)}};
})();

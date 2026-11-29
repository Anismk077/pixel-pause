/* Pixel Pause — Cisco : moteur de simulation réseau (pas de dessin ici).
   Routeurs (style Cisco 2911, IOS 15), switchs (style 2960) et PC (style VPCS de GNS3).
   Gère : interfaces, VLAN, trunks 802.1Q, sous-interfaces, routes statiques, RIPv2, OSPF, DHCP,
   ping / traceroute de bout en bout, show running-config, sauvegarde, sécurité (SSH, port-security). */
(function(){
  'use strict';
  /* ---------------- adresses IP ---------------- */
  function ipn(s){var m=/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(s||''));if(!m)return null;for(var i=1;i<5;i++)if(+m[i]>255)return null;return ((+m[1]<<24)>>>0)+(+m[2]<<16)+(+m[3]<<8)+(+m[4])}
  function nip(n){return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join('.')}
  function mlen(m){var n=ipn(m);if(n==null)return -1;var l=0;while(l<32&&(n>>>(31-l))&1)l++;return ((l===32?0xffffffff:(~(0xffffffff>>>l))>>>0)===n)?l:-1}
  function lmask(l){return l<=0?0:(l>=32?0xffffffff:(~(0xffffffff>>>l))>>>0)}
  function net(ip,len){return (ipn(ip)&lmask(len))>>>0}
  function inNet(ip,nt,len){return ((ipn(ip)&lmask(len))>>>0)===nt}
  function classful(ip){var a=ipn(ip)>>>24;return a<128?8:a<192?16:24}
  /* ---------------- noms d'interfaces ---------------- */
  var ABBR={GigabitEthernet:'Gi',FastEthernet:'Fa',Vlan:'Vl'};
  function sh(n){return n.replace(/^(GigabitEthernet|FastEthernet|Vlan)/,function(x){return ABBR[x]})}
  function ifn(s){s=String(s||'').toLowerCase().replace(/\s+/g,'');var m=/^(g|gi|gig|giga|gigab|gigabit|gigabite|gigabitethernet|gigabitethernet)(\d+\/\d+(\.\d+)?)$/.exec(s);if(m)return 'GigabitEthernet'+m[2];
    m=/^(f|fa|fas|fast|fastethernet|fastether|fastethe)(\d+\/\d+(\.\d+)?)$/.exec(s);if(m)return 'FastEthernet'+m[2];m=/^(vl|vla|vlan)(\d+)$/.exec(s);if(m)return 'Vlan'+m[2];m=/^(e|eth)(\d+)$/.exec(s);if(m)return 'eth'+m[2];return null}
  function phys(n){return n.split('.')[0]}
  /* ---------------- création des équipements ---------------- */
  var MACN=0;function mac(){MACN++;var h=('000000'+(0x4a1b00+MACN*7).toString(16)).slice(-6);return '0050.79'+h.slice(0,2)+'.'+h.slice(2)}
  function mkRouter(id){var d={id:id,t:'router',host:'Router',ifs:{},routes:[],rip:null,ospf:null,pools:{},excl:[],leases:{},users:{},lines:{con:{},vty:{}},bann:''};
    ['GigabitEthernet0/0','GigabitEthernet0/1','GigabitEthernet0/2'].forEach(function(n){d.ifs[n]={ip:null,len:0,shut:true,mac:mac()}});return d}
  function mkSwitch(id){var d={id:id,t:'switch',host:'Switch',ports:{},vlans:{1:'default'},svi:{1:{ip:null,len:0,shut:true}},gw:null,users:{},lines:{con:{},vty:{}},bann:''};
    for(var i=1;i<=24;i++)d.ports['FastEthernet0/'+i]={mode:'access',vlan:1,allowed:null,native:1,shut:false,ps:null};
    d.ports['GigabitEthernet0/1']={mode:'access',vlan:1,allowed:null,native:1,shut:false,ps:null};d.ports['GigabitEthernet0/2']={mode:'access',vlan:1,allowed:null,native:1,shut:false,ps:null};return d}
  function mkPC(id){return {id:id,t:'pc',host:id,ip:null,len:0,gw:null,dns:null,dhcp:false,mac:mac()}}
  /* ---------------- le réseau ---------------- */
  function Net(){this.dev={};this.links=[];this.ver=0;this.arp={};this.start={};this.blank={};this.saved={}}
  Net.prototype.add=function(t,id){var d=t==='router'?mkRouter(id):t==='switch'?mkSwitch(id):mkPC(id);this.dev[id]=d;return d};
  Net.prototype.link=function(a,pa,b,pb){this.links.push([a,pa,b,pb])};
  Net.prototype.peer=function(id,port){for(var i=0;i<this.links.length;i++){var L=this.links[i];if(L[0]===id&&L[1]===port)return {d:L[2],p:L[3]};if(L[2]===id&&L[3]===port)return {d:L[0],p:L[1]}}return null};
  /* une extrémité physique est-elle allumée ? */
  Net.prototype.portOn=function(id,port){var d=this.dev[id];if(!d)return false;if(d.t==='pc')return true;if(d.t==='router'){var f=d.ifs[port];return !!f&&!f.shut}var p=d.ports[port];return !!p&&!p.shut&&!p.err};
  Net.prototype.linkUp=function(id,port){var q=this.peer(id,port);return !!q&&this.portOn(id,port)&&this.portOn(q.d,q.p)};
  /* interfaces de niveau 3 : {d,n,ip,len,up} */
  Net.prototype.l3=function(id){var d=this.dev[id],me=this,r=[];if(!d)return r;
    if(d.t==='pc'){if(d.ip)r.push({d:id,n:'eth0',ip:d.ip,len:d.len,up:me.linkUp(id,'eth0')})}
    else if(d.t==='router')Object.keys(d.ifs).forEach(function(n){var f=d.ifs[n];if(!f.ip)return;var p=phys(n),pf=d.ifs[p];r.push({d:id,n:n,ip:f.ip,len:f.len,up:!f.shut&&!pf.shut&&me.linkUp(id,p)})});
    else Object.keys(d.svi).forEach(function(v){var s=d.svi[v];if(s.ip)r.push({d:id,n:'Vlan'+v,ip:s.ip,len:s.len,up:!s.shut&&!!d.vlans[v]&&me.vlanUp(d,+v)})});
    return r};
  Net.prototype.vlanUp=function(d,v){var me=this;return Object.keys(d.ports).some(function(p){var P=d.ports[p];return me.linkUp(d.id,p)&&(P.mode==='access'?P.vlan===v:me.allowed(P,v))})};
  Net.prototype.allowed=function(P,v){return !P.allowed||P.allowed.indexOf(v)>=0};
  /* domaine de diffusion : toutes les interfaces L3 qui reçoivent une trame envoyée par (id, interface L3) */
  Net.prototype.domain=function(id,n){var d=this.dev[id],me=this,out=[],seen={},Q=[];
    function send(dev,port,tag){if(!me.linkUp(dev,port))return;var q=me.peer(dev,port);if(q)Q.push([q.d,q.p,tag])}
    if(d.t==='pc')send(id,'eth0',null);
    else if(d.t==='router'){var f=d.ifs[n];send(id,phys(n),n.indexOf('.')>0?(f.enc||null):null)}
    else{var v=+n.replace('Vlan','');Q.push([id,null,v,true])}
    while(Q.length){var it=Q.shift(),D=me.dev[it[0]],port=it[1],tag=it[2];if(!D)continue;
      if(D.t==='pc'){if(tag==null&&D.ip)out.push({d:D.id,n:'eth0',ip:D.ip,len:D.len});continue}
      if(D.t==='router'){var F=D.ifs[port];if(!F||F.shut)continue;if(tag==null){if(F.ip)out.push({d:D.id,n:port,ip:F.ip,len:F.len})}
        else Object.keys(D.ifs).forEach(function(k){var S=D.ifs[k];if(k.indexOf(port+'.')===0&&S.enc===tag&&!S.shut&&S.ip)out.push({d:D.id,n:k,ip:S.ip,len:S.len})});continue}
      var vl;if(it[3])vl=tag;else{var P=D.ports[port];if(!P||P.shut||P.err)continue;if(P.mode==='access'){if(tag!=null)continue;vl=P.vlan}else{vl=tag==null?P.native:tag;if(!me.allowed(P,vl))continue}}
      if(!D.vlans[vl])continue;var key=D.id+'/'+vl;if(seen[key])continue;seen[key]=1;
      var sv=D.svi[vl];if(sv&&sv.ip&&!sv.shut&&!(D.id===id&&it[3]))out.push({d:D.id,n:'Vlan'+vl,ip:sv.ip,len:sv.len});
      Object.keys(D.ports).forEach(function(q){if(q===port)return;var Pq=D.ports[q];if(Pq.shut||Pq.err)return;if(Pq.mode==='access'){if(Pq.vlan===vl)send(D.id,q,null)}else if(me.allowed(Pq,vl))send(D.id,q,vl===Pq.native?null:vl)})}
    return out.filter(function(e){return !(e.d===id&&e.n===n)})};
  /* ---------------- routage ---------------- */
  Net.prototype.connected=function(id){return this.l3(id).filter(function(f){return f.up}).map(function(f){return {c:'C',net:net(f.ip,f.len),len:f.len,ifn:f.n,ad:0,m:0}})};
  Net.prototype.dyn=function(){if(this._dv===this.ver)return this._dyn;var me=this,R={},ids=Object.keys(this.dev).filter(function(k){return me.dev[k].t==='router'});
    ids.forEach(function(k){R[k]=[]});
    /* RIP : vecteur de distance */
    function ripOn(d,f){return d.rip&&d.rip.nets.some(function(n){return net(f.ip,classful(f.ip))===ipn(n)||net(f.ip,classful(n))===ipn(n)})}
    var tab={};ids.forEach(function(k){var d=me.dev[k];tab[k]={};if(!d.rip)return;me.l3(k).forEach(function(f){if(f.up&&ripOn(d,f))tab[k][net(f.ip,f.len)+'/'+f.len]={m:0}})});
    for(var it=0;it<16;it++){var ch=false;ids.forEach(function(k){var d=me.dev[k];if(!d.rip)return;me.l3(k).forEach(function(f){if(!f.up||!ripOn(d,f)||(d.rip.pass||[]).indexOf(f.n)>=0)return;
        me.domain(k,f.n).forEach(function(e){var N=me.dev[e.d];if(!N||N.t!=='router'||!N.rip)return;var ef=me.l3(e.d).filter(function(x){return x.n===e.n})[0];if(!ef||!ef.up||!ripOn(N,ef))return;if(net(ef.ip,ef.len)!==net(f.ip,f.len))return;
          Object.keys(tab[k]).forEach(function(key){var m=tab[k][key].m+1;if(m>15)return;var cur=tab[e.d][key];if(!cur||cur.m>m){tab[e.d][key]={m:m,nh:f.ip,ifn:e.n};ch=true}})})})});if(!ch)break}
    ids.forEach(function(k){Object.keys(tab[k]).forEach(function(key){var t=tab[k][key];if(!t.m)return;var a=key.split('/');R[k].push({c:'R',net:+a[0],len:+a[1],nh:t.nh,ifn:t.ifn,ad:120,m:t.m})})});
    /* OSPF : plus court chemin, coût 1 par lien */
    function ospfOn(d,f){return d.ospf&&d.ospf.nets.some(function(n){var w=ipn(n.w);return ((ipn(f.ip)&~w)>>>0)===((ipn(n.ip)&~w)>>>0)})?d.ospf.nets.filter(function(n){var w=ipn(n.w);return ((ipn(f.ip)&~w)>>>0)===((ipn(n.ip)&~w)>>>0)})[0].a:null}
    var nb={},nets={};ids.forEach(function(k){var d=me.dev[k];nb[k]=[];nets[k]=[];if(!d.ospf)return;me.l3(k).forEach(function(f){var a=ospfOn(d,f);if(!f.up||a==null)return;nets[k].push(f);if((d.ospf.pass||[]).indexOf(f.n)>=0)return;
      me.domain(k,f.n).forEach(function(e){var N=me.dev[e.d];if(!N||N.t!=='router'||!N.ospf||(N.ospf.pass||[]).indexOf(e.n)>=0)return;var ef=me.l3(e.d).filter(function(x){return x.n===e.n})[0];if(!ef||!ef.up||ospfOn(N,ef)!==a||ef.len!==f.len||net(ef.ip,ef.len)!==net(f.ip,f.len))return;nb[k].push({d:e.d,ip:ef.ip,ifn:f.n,a:a})})})});
    me.ospfNb=nb;
    ids.forEach(function(k){if(!me.dev[k].ospf)return;var dist={},first={},Q=[k];dist[k]=0;while(Q.length){var u=Q.shift();nb[u].forEach(function(e){if(dist[e.d]==null){dist[e.d]=dist[u]+1;first[e.d]=u===k?e:first[u];Q.push(e.d)}})}
      var have={};me.l3(k).forEach(function(f){if(f.up)have[net(f.ip,f.len)+'/'+f.len]=1});
      Object.keys(dist).forEach(function(o){if(o===k)return;nets[o].forEach(function(f){var key=net(f.ip,f.len)+'/'+f.len;if(have[key])return;var c=(dist[o])+1;var ex=R[k].filter(function(r){return r.c==='O'&&r.net===net(f.ip,f.len)&&r.len===f.len})[0];if(ex&&ex.m<=c)return;if(ex)R[k].splice(R[k].indexOf(ex),1);R[k].push({c:'O',net:net(f.ip,f.len),len:f.len,nh:first[o].ip,ifn:first[o].ifn,ad:110,m:c})})})});
    this._dv=this.ver;this._dyn=R;return R};
  Net.prototype.table=function(id){var d=this.dev[id],me=this;if(d.t!=='router')return [];var T=this.connected(id),con=T.slice();
    d.routes.forEach(function(r){var ok=con.some(function(c){return inNet(r.nh,c.net,c.len)});if(ok)T.push({c:r.len?'S':'S*',net:ipn(r.net),len:r.len,nh:r.nh,ad:1,m:0})});
    (this.dyn()[id]||[]).forEach(function(r){var ex=T.filter(function(x){return x.net===r.net&&x.len===r.len})[0];if(ex&&ex.ad<=r.ad)return;if(ex)T.splice(T.indexOf(ex),1);T.push(r)});
    return T};
  Net.prototype.lookup=function(id,dst){var T=this.table(id),b=null,n=ipn(dst);T.forEach(function(r){if(((n&lmask(r.len))>>>0)===r.net&&(!b||r.len>b.len))b=r});return b};
  /* ---------------- acheminement d'un paquet ---------------- */
  Net.prototype.owner=function(ip){var me=this,r=null;Object.keys(this.dev).forEach(function(k){me.l3(k).forEach(function(f){if(f.ip===ip&&f.up)r={d:k,n:f.n}})});return r};
  /* renvoie {ok, hops:[ids], fail:'raison', at:id} */
  Net.prototype.route=function(src,dst,srcIf){var me=this,cur=src,hops=[src],via=srcIf||null;
    for(var ttl=0;ttl<20;ttl++){var D=this.dev[cur],own=this.l3(cur).filter(function(f){return f.up});
      if(own.some(function(f){return f.ip===dst}))return {ok:true,hops:hops};
      var nh=null,out=null;
      if(D.t==='router'){var r=this.lookup(cur,dst);if(!r)return {ok:false,hops:hops,fail:'noroute',at:cur};if(r.c==='C'){nh=dst;out=r.ifn}else{nh=r.nh;var c=this.lookup(cur,nh);if(!c||c.c!=='C')return {ok:false,hops:hops,fail:'noroute',at:cur};out=c.ifn}}
      else{var f=via?own.filter(function(x){return x.n===via})[0]:own[0];if(!f)return {ok:false,hops:hops,fail:D.t==='pc'?'noip':'nosvi',at:cur};out=f.n;
        if(inNet(dst,net(f.ip,f.len),f.len))nh=dst;else{var gw=D.t==='pc'?D.gw:D.gw;if(!gw)return {ok:false,hops:hops,fail:'nogw',at:cur};if(!inNet(gw,net(f.ip,f.len),f.len))return {ok:false,hops:hops,fail:'badgw',at:cur};nh=gw}}
      via=null;var dom=this.domain(cur,out),e=dom.filter(function(x){return x.ip===nh})[0];
      if(!e)return {ok:false,hops:hops,fail:nh===dst?'arp':'arpgw',at:cur,nh:nh};
      var ED=this.dev[e.d],eup=this.l3(e.d).filter(function(x){return x.n===e.n&&x.up})[0];if(!eup)return {ok:false,hops:hops,fail:'arp',at:cur,nh:nh};
      if(nh===dst){hops.push(e.d);return {ok:true,hops:hops}}
      if(ED.t!=='router')return {ok:false,hops:hops,fail:'noroute',at:e.d};
      cur=e.d;hops.push(cur)}
    return {ok:false,hops:hops,fail:'ttl',at:cur}};
  /* ping complet : aller + retour. src = id d'équipement */
  Net.prototype.ping=function(src,dst){var D=this.dev[src],sip=null,srcIf=null;
    if(D.t==='pc')sip=D.ip;else if(D.t==='switch'){var s=this.l3(src).filter(function(f){return f.up})[0];sip=s&&s.ip;srcIf=s&&s.n}
    else{var r=this.lookup(src,dst);if(r){var o=r.c==='C'?r.ifn:(this.lookup(src,r.nh)||{}).ifn,f=this.l3(src).filter(function(x){return x.n===o})[0];sip=f&&f.ip}}
    if(!sip)return {ok:false,go:{ok:false,fail:D.t==='pc'?'noip':'noroute',hops:[src]}};
    var go=this.route(src,dst,srcIf);if(!go.ok)return {ok:false,go:go,sip:sip};
    var last=go.hops[go.hops.length-1],back=this.route(last,sip);return {ok:back.ok,go:go,back:back,sip:sip}};
  /* ---------------- DHCP ---------------- */
  Net.prototype.dhcp=function(pcId){var me=this,P=this.dev[pcId],tmp={d:pcId};var dom=[];
    var save={ip:P.ip,len:P.len};P.ip='0.0.0.0';P.len=0;dom=this.domain(pcId,'eth0');P.ip=save.ip;P.len=save.len;
    var res=null;dom.forEach(function(e){if(res)return;var R=me.dev[e.d];if(R.t!=='router')return;var f=R.ifs[e.n];if(!f||!f.ip)return;var gnet=net(f.ip,f.len);
      function from(S){var pool=null;Object.keys(S.pools).forEach(function(k){var p=S.pools[k];if(p.net&&ipn(p.net)===gnet&&p.len===f.len)pool=p});if(!pool)return null;
        var used={};Object.keys(S.leases).forEach(function(k){if(k!==P.mac)used[S.leases[k]]=1});Object.keys(me.dev).forEach(function(k){me.l3(k).forEach(function(x){if(x.d!==pcId)used[x.ip]=1})});
        var old=S.leases[P.mac];if(old&&inNet(old,gnet,f.len)&&!used[old])return {ip:old,len:f.len,gw:pool.gw||null,dns:pool.dns||null,srv:S.id};
        for(var n=gnet+1;n<gnet+Math.pow(2,32-f.len)-1;n++){var a=nip(n);if(used[a])continue;if(S.excl.some(function(x){return n>=ipn(x[0])&&n<=ipn(x[1]||x[0])}))continue;
          S.leases[P.mac]=a;return {ip:a,len:f.len,gw:pool.gw||null,dns:pool.dns||null,srv:S.id}}return null}
      res=from(R);if(!res&&f.helper){var o=me.owner(f.helper);if(o&&me.dev[o.d].t==='router'&&me.route(R.id,f.helper).ok)res=from(me.dev[o.d])}});
    return res};
  /* ---------------- configuration texte (show running-config) ---------------- */
  function wild(l){return nip((~lmask(l))>>>0)}
  Net.prototype.runCfg=function(id){var d=this.dev[id],L=['Building configuration...','','Current configuration : '+(1200+Math.floor(Math.random()*300))+' bytes','!','version 15.'+(d.t==='router'?'1':'0'),d.svcEnc?'service password-encryption':'no service password-encryption','!','hostname '+d.host,'!'];
    function pw(p){return d.svcEnc?'7 0822455D0A16':p}
    if(d.secret)L.push('enable secret 5 $1$mERr$hx5rVt7rPNoS4wqbXKX7m0');if(d.enpass)L.push('enable password '+pw(d.enpass));if(d.secret||d.enpass)L.push('!');
    if(d.t==='router'){if(d.excl.length){d.excl.forEach(function(x){L.push('ip dhcp excluded-address '+x[0]+(x[1]?' '+x[1]:''))});L.push('!')}
      Object.keys(d.pools).forEach(function(k){var p=d.pools[k];L.push('ip dhcp pool '+k);if(p.net)L.push(' network '+p.net+' '+nip(lmask(p.len)));if(p.gw)L.push(' default-router '+p.gw);if(p.dns)L.push(' dns-server '+p.dns);L.push('!')})}
    if(d.nolookup)L.push('no ip domain-lookup');if(d.domain)L.push('ip domain-name '+d.domain);if(d.sshv)L.push('ip ssh version 2');
    Object.keys(d.users).forEach(function(u){L.push('username '+u+' secret 5 $1$Kp3x$7Yd0Qq2kLwFz5uXrJcA0/.')});L.push('!');
    if(d.t==='router')Object.keys(d.ifs).sort().forEach(function(n){var f=d.ifs[n];L.push('interface '+n);if(f.desc)L.push(' description '+f.desc);if(f.enc)L.push(' encapsulation dot1Q '+f.enc);if(f.ip)L.push(' ip address '+f.ip+' '+nip(lmask(f.len)));else if(n.indexOf('.')<0)L.push(' no ip address');if(f.helper)L.push(' ip helper-address '+f.helper);if(f.shut)L.push(' shutdown');L.push('!')});
    if(d.t==='switch'){Object.keys(d.ports).forEach(function(n){var p=d.ports[n];L.push('interface '+n);if(p.desc)L.push(' description '+p.desc);if(p.mode==='trunk'){if(p.native!==1)L.push(' switchport trunk native vlan '+p.native);if(p.allowed)L.push(' switchport trunk allowed vlan '+p.allowed.join(','));L.push(' switchport mode trunk')}else{if(p.vlan!==1)L.push(' switchport access vlan '+p.vlan);if(p.amode)L.push(' switchport mode access')}
        if(p.ps){L.push(' switchport port-security');if(p.ps.max>1)L.push(' switchport port-security maximum '+p.ps.max);if(p.ps.viol&&p.ps.viol!=='shutdown')L.push(' switchport port-security violation '+p.ps.viol);if(p.ps.sticky)L.push(' switchport port-security mac-address sticky')}if(p.shut)L.push(' shutdown');L.push('!')});
      Object.keys(d.svi).forEach(function(v){var s=d.svi[v];L.push('interface Vlan'+v);if(s.ip)L.push(' ip address '+s.ip+' '+nip(lmask(s.len)));else L.push(' no ip address');if(s.shut)L.push(' shutdown');L.push('!')});if(d.gw)L.push('ip default-gateway '+d.gw)}
    if(d.rip){L.push('router rip');if(d.rip.v2)L.push(' version 2');(d.rip.pass||[]).forEach(function(p){L.push(' passive-interface '+p)});d.rip.nets.forEach(function(n){L.push(' network '+n)});if(d.rip.noauto)L.push(' no auto-summary');L.push('!')}
    if(d.ospf){L.push('router ospf '+d.ospf.pid);if(d.ospf.rid)L.push(' router-id '+d.ospf.rid);(d.ospf.pass||[]).forEach(function(p){L.push(' passive-interface '+p)});d.ospf.nets.forEach(function(n){L.push(' network '+n.ip+' '+n.w+' area '+n.a)});L.push('!')}
    if(d.t==='router')d.routes.forEach(function(r){L.push('ip route '+r.net+' '+nip(lmask(r.len))+' '+r.nh)});
    if(d.bann)L.push('banner motd ^C'+d.bann+'^C');
    ['con','vty'].forEach(function(k){var l=d.lines[k];L.push('!',k==='con'?'line con 0':'line vty 0 4');if(l.pass)L.push(' password '+pw(l.pass));if(l.login)L.push(l.login==='local'?' login local':' login');if(l.tin)L.push(' transport input '+l.tin)});
    L.push('!','end');return L.join('\n')};
  /* ---------------- copie d'état (sauvegarde / reload) ---------------- */
  var KEEP=['host','ifs','routes','rip','ospf','pools','excl','users','lines','bann','ports','vlans','svi','gw','secret','enpass','svcEnc','domain','rsa','sshv','nolookup'];
  Net.prototype.snap=function(id){var d=this.dev[id],o={};KEEP.forEach(function(k){if(d[k]!==undefined)o[k]=JSON.parse(JSON.stringify(d[k]))});return JSON.stringify(o)};
  Net.prototype.restore=function(id,s){var d=this.dev[id],o=JSON.parse(s);KEEP.forEach(function(k){if(k in o)d[k]=o[k];else if(d.t!=='pc'&&['rip','ospf','secret','enpass','svcEnc','domain','rsa','sshv','nolookup','gw'].indexOf(k)>=0)d[k]=null});this.ver++};
  window.PP_NET={Net:Net,ipn:ipn,nip:nip,mlen:mlen,lmask:lmask,net:net,inNet:inNet,ifn:ifn,sh:sh,phys:phys,wild:wild,classful:classful};
})();

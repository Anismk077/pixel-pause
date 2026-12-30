/* Pixel Pause — Cisco : jeu éducatif réseaux et virtualisation.
   Missions : un schéma cliquable, une console par équipement (IOS / VPCS), des objectifs vérifiés sur l'état réel du réseau.
   Virtualisation : un hyperviseur pour créer, régler et dépanner des VM (cisco-vm.js). Bac à sable : tout est permis. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,X=window.PP_NET,CLI=window.PP_CLI,MS=window.PP_CISCO_MISSIONS||[];
  var INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',GRN='#3fe09a',GRN2='#3fbf6a',BLU='#6fb8ff',ORA='#ff8a6b',DIM='#9a968c',W=960,H=540,S;
  var LVC=['','#3fbf6a',YEL,RED],LVN=['','Débutant','Intermédiaire','Avancé'],CW=640,COLS=86,LH=16;
  var RANKS=[['Stagiaire',0],['Technicien',8],['Admin réseau',20],['Ingénieur réseau',36],['Expert CCNA',55]];
  var SANDBOX={id:'libre',n:'Bac à sable',lv:0,intro:'Tout est permis : 2 routeurs, 2 switchs, 4 PC. Monte le réseau que tu veux.',
    dev:[['router','R1',.3,.12],['router','R2',.7,.12],['switch','SW1',.3,.5],['switch','SW2',.7,.5],['pc','PC1',.12,.88],['pc','PC2',.4,.88],['pc','PC3',.6,.88],['pc','PC4',.88,.88]],
    links:[['R1','g0/1','R2','g0/1'],['R1','g0/0','SW1','g0/1'],['R2','g0/0','SW2','g0/1'],['PC1','eth0','SW1','fa0/1'],['PC2','eth0','SW1','fa0/2'],['PC3','eth0','SW2','fa0/1'],['PC4','eth0','SW2','fa0/2']],obj:[]};
  function prog(){try{return JSON.parse(PP.text('cisco-prog')||'{}')}catch(e){return {}}}
  function setProg(id,s,t){var o=prog(),p=o[id];if(!p||s>p.s||(s===p.s&&t<p.t))o[id]={s:s,t:t};PP.text('cisco-prog',JSON.stringify(o));PP.store('ag-cisco-et',stars())}
  function stars(){var o=prog(),n=0;Object.keys(o).forEach(function(k){n+=o[k].s});return n}
  function rank(){var n=stars(),r=RANKS[0];RANKS.forEach(function(x){if(n>=x[1])r=x});return r}
  /* étoiles gagnées avant l'arrivée du classement */
  if(stars()>PP.store('ag-cisco-et'))PP.text('ag-cisco-et',stars());
  PP.ciscoRank=rank;PP.ciscoProg=prog;PP.ciscoSetProg=setProg;
  /* ---------------- chargement d'une mission ---------------- */
  function port(t,p){return t==='pc'?'eth0':X.ifn(p)}
  function mkCon(id){var c={id:id,mode:'U',ctx:{},buf:[],hist:[],hi:0,inp:'',more:null};c.out=function(t,col){(c.cap||(c.cap=[])).push([t==null?'':PP.t?PP.t(String(t)):String(t),col||null])};return c}
  function flush(c,limit){var L=[];(c.cap||[]).forEach(function(x){x[0].split('\n').forEach(function(l){L.push({t:l,c:x[1]})})});c.cap=[];var rows=[];L.forEach(function(l){var t=l.t;if(!t.length){rows.push({t:'',c:l.c});return}while(t.length>COLS){rows.push({t:t.slice(0,COLS),c:l.c});t=t.slice(COLS)}rows.push({t:t,c:l.c})});
    if(limit&&rows.length>limit){c.buf.push.apply(c.buf,rows.slice(0,limit));c.more=rows.slice(limit)}else c.buf.push.apply(c.buf,rows);if(c.buf.length>600)c.buf.splice(0,c.buf.length-600)}
  function load(M){var N=new X.Net(),tp={};M.dev.forEach(function(d){N.add(d[0],d[1]);tp[d[1]]=d[0]});M.links.forEach(function(l){N.link(l[0],port(tp[l[0]],l[1]),l[2],port(tp[l[2]],l[3]))});
    Object.keys(N.dev).forEach(function(id){if(N.dev[id].t!=='pc')N.blank[id]=N.snap(id)});
    Object.keys(M.init||{}).forEach(function(id){var c=mkCon(id);c.mode='P';CLI.run(N,c,'configure terminal');M.init[id].forEach(function(l){CLI.run(N,c,l)});CLI.run(N,c,'end');c.cap=[]});
    Object.keys(M.pcs||{}).forEach(function(id){var p=M.pcs[id],d=N.dev[id];d.ip=p[0];d.len=p[1];d.gw=p[2]||null});
    Object.keys(N.dev).forEach(function(id){if(N.dev[id].t!=='pc')N.start[id]=N.snap(id)});N.ver++;return N}
  function G(){var N=S.N;return {N:N,d:function(id){return N.dev[id]},
    pc:function(id,ip,len){var d=N.dev[id];return d.ip===ip&&d.len===len},
    ifIp:function(id,n,ip,len){var d=N.dev[id],o=d.t==='router'?d.ifs[n]:n.indexOf('Vlan')===0?d.svi[+n.slice(4)]:null;return !!o&&o.ip===ip&&o.len===len},
    ifUp:function(id,n){return N.l3(id).some(function(f){return f.n===n&&f.up})||(N.dev[id].t==='router'&&!!N.dev[id].ifs[n]&&!N.dev[id].ifs[n].shut&&!N.dev[id].ifs[X.phys(n)].shut&&N.linkUp(id,X.phys(n)))},
    pingOk:function(a,ip){return S.pings[a+'>'+ip]===true&&N.ping(a,ip).ok},pingKo:function(a,ip){return S.pings[a+'>'+ip]===false&&!N.ping(a,ip).ok},
    saved:function(id){return !!N.saved[id]&&N.snap(id)===N.start[id]},
    vlan:function(id,v,name){var d=N.dev[id];return !!d.vlans[v]&&(!name||d.vlans[v].toUpperCase()===name)},
    acc:function(id,p,v){var P=N.dev[id].ports[p];return P.mode==='access'&&P.vlan===v},
    trunk:function(id,p){return N.dev[id].ports[p].mode==='trunk'},
    allowed:function(id,p,L){var a=N.dev[id].ports[p].allowed;return !!a&&a.length===L.length&&L.every(function(v){return a.indexOf(v)>=0})},
    route:function(id,net,len,nh){return N.dev[id].routes.some(function(r){return r.net===net&&r.len===len&&r.nh===nh})},
    learned:function(id,net,len,c){return N.table(id).some(function(r){return r.c===c&&X.nip(r.net)===net&&r.len===len})},
    rip:function(id,nets){var d=N.dev[id];return !!d.rip&&d.rip.v2&&nets.every(function(n){return d.rip.nets.indexOf(n)>=0})},
    pool:function(id,net){var d=N.dev[id],r=null;Object.keys(d.pools).forEach(function(k){if(d.pools[k].net===net)r=d.pools[k]});return r}}}
  function check(){var M=S.M;if(!M||!M.obj)return;var g=G();S.ok=M.obj.map(function(o,i){if(S.ok&&S.ok[i])return true;try{return !!o.ok(g)}catch(e){return false}})}
  function open(i){var M=i==='libre'?SANDBOX:MS[i];S.mi=i;S.M=M;S.N=load(M);S.cons={};S.pings={};S.nh=0;S.t=0;S.over=false;S.scroll=0;S.ok=[];S.hs={};
    M.dev.forEach(function(d){var c=mkCon(d[1]);if(d[0]==='pc')c.mode='pc';S.cons[d[1]]=c;
      var en=PP.lang&&PP.lang!=='fr';c.out(d[0]==='pc'?(en?d[1]+' VPCS (PC simulator). Type “?” for help.':'VPCS de '+d[1]+' (simulateur de PC). Tape « ? » pour l\'aide.'):en?'Console of '+S.N.dev[d[1]].host+' ('+(d[0]==='router'?'Cisco 2911 router, IOS 15.1':'Cisco 2960 switch, IOS 15.0')+'). “enable” to start, “?” for help.':'Console de '+S.N.dev[d[1]].host+' ('+(d[0]==='router'?'routeur Cisco 2911, IOS 15.1':'switch Cisco 2960, IOS 15.0')+'). « enable » pour commencer, « ? » pour l\'aide.',DIM);if(d[0]!=='pc')c.out('');flush(c)});
    S.sel=(M.dev.filter(function(d){return (M.lock||[]).indexOf(d[1])<0})[0]||M.dev[0])[1];if(M.first)S.sel=M.first;check()}
  function con(){return S.cons[S.sel]}
  /* ---------------- saisie ---------------- */
  function enter(C){var c=con(),line=c.inp;c.inp='';S.scroll=0;var d=S.N.dev[c.id];
    if(c.pend){var p=c.pend;c.pend=null;c.buf.push({t:p.pw?'':line,c:CR});p.f(line.trim());flush(c);after(C);return}
    c.buf.push({t:CLI.prompt(S.N,c)+line,c:CR,pr:1});if(!line.trim()){return}
    if((S.M.lock||[]).indexOf(c.id)>=0&&d.t!=='pc'&&!/^(sh|show|ping|tr|en|exit|dis|\?)/i.test(line.trim())){c.out('Accès refusé : cet équipement appartient au fournisseur d\'accès. Tu peux juste regarder (show) et tester (ping).',ORA);flush(c);return}
    c.hist.push(line);c.hi=c.hist.length;if(c.hist.length>60)c.hist.shift();c.lastPing=null;
    try{CLI.run(S.N,c,line)}catch(e){c.out('% Erreur interne du simulateur : '+e.message,ORA)}
    if(c.lastPing)S.pings[c.id+'>'+c.lastPing.dst]=c.lastPing.ok;
    flush(c,d.t==='pc'?0:26);after(C)}
  function after(C){var before=S.ok.slice();check();var n=0;S.ok.forEach(function(o,i){if(o&&!before[i]){n++;S.flashObj=1.2;S.newObj=i}});if(n){sfx.play('pickup')}
    if(S.M.obj.length&&S.ok.every(Boolean)&&!S.over)win(C)}
  function win(C){if(S.race){var rs=Math.round(S.t)+S.nh*30;S.over=true;C.stop();C.pop('MISSION RÉUSSIE !',GRN,'54px');setTimeout(function(){C.over('Mission réussie','<b>'+rs+'</b> s'+(S.nh?' ('+S.nh+' indice'+(S.nh>1?'s':'')+', 30 s de pénalité chacun)':''),'Rejouer')},900);return}
    var M=S.M,st=S.nh===0?3:S.nh<=2?2:1,sec=Math.round(S.t),prev=prog()[M.id],r0=rank();S.over=true;C.stop();sfx.play('win');setProg(M.id,st,sec);C.win();C.pop('MISSION RÉUSSIE !',GRN,'54px');var r1=rank();
    setTimeout(function(){var nx=typeof S.mi==='number'&&S.mi+1<MS.length;C.over(M.n,'<b>'+'★★★'.slice(0,st)+'☆☆☆'.slice(0,3-st)+'</b> · '+M.obj.length+' objectifs en '+fmt(sec)+', '+S.nh+' indice'+(S.nh>1?'s':'')+'.'+(prev&&prev.s>=st?'':'<br><b>Nouveau record !</b>')+'<br>'+M.fin+'<br>Grade : <b>'+r1[0]+'</b>'+(r1[0]!==r0[0]?' 🎉 <b>Promotion !</b>':'')+' · ★ '+stars(),nx?'Mission suivante':'Missions',function(){S.over=false;if(nx)open(S.mi+1);else S.scr='menu';C.go()})},900)}
  function fmt(s){return s<60?s+' s':Math.floor(s/60)+' min '+(s%60<10?'0':'')+s%60}
  function hint(){if(S.over||!S.M.obj.length)return;var i=S.ok.indexOf(false);if(i<0)return;if(!S.hs[i]){S.hs[i]=1;S.nh++}var c=con();c.out((PP.lang&&PP.lang!=='fr'?'💡 Hint ('+(i+1)+'): ':'💡 Indice ('+(i+1)+') : ')+(PP.t?PP.t(S.M.obj[i].h):S.M.obj[i].h),YEL);flush(c);sfx.play('ui')}
  /* ---------------- dessin ---------------- */
  function btn(g,x,y,w,h,label,fn,on,col,fs){var hv=S.mx>=x&&S.mx<=x+w&&S.my>=y&&S.my<=y+h;g.fillStyle=on?INK:hv?'#fff':'#fbf8f1';ag.rr(g,x,y,w,h,6);g.fill();g.strokeStyle=col||INK;g.lineWidth=2;g.stroke();ag.mono(g,label,x+w/2,y+h/2+1,fs||12,on?CR:INK);S.btns.push([x,y,w,h,fn])}
  function wrap(g,txt,x,y,w,lh,col,size,font,maxL){g.font=(font||'500 ')+size+'px "IBM Plex Mono", monospace';g.fillStyle=col;g.textAlign='left';g.textBaseline='middle';var L=[],line='';txt=String(txt);if(PP.t)txt=PP.t(txt);txt.split(' ').forEach(function(wd){var t=line?line+' '+wd:wd;if(g.measureText(t).width>w&&line){L.push(line);line=wd}else line=t});if(line)L.push(line);
    if(maxL&&L.length>maxL){L=L.slice(0,maxL);var l=L[maxL-1];while(l.length&&g.measureText(l+'…').width>w)l=l.slice(0,-1);L[maxL-1]=l.replace(/[ ,.;:]+$/,'')+'…'}L.forEach(function(l,i){g.fillText(l,x,y+i*lh)});return y+L.length*lh}
  PP.ciscoWrap=wrap;
  function menu(C){var g=C.g,P=prog(),r=rank(),ns=stars();S.btns=[];g.fillStyle=CR;g.fillRect(0,0,W,H);
    ag.txt(g,'CISCO · MISSIONS RÉSEAU',20,40,34,INK,'left');ag.mono(g,'GRADE : '+r[0].toUpperCase()+' · ★ '+ns,W-20,32,13,RED,'right');
    var nx=RANKS.filter(function(x){return x[1]>ns})[0];ag.mono(g,nx?(PP.lang&&PP.lang!=='fr'?'Next rank: “'+PP.t(nx[0])+'” at ★ ':'Prochain grade « '+nx[0]+' » à ★ ')+nx[1]:'Grade maximum atteint !',W-20,50,10,'rgba(20,18,16,.6)','right');
    g.fillStyle=INK;g.fillRect(20,64,W-40,3);var nd=MS.filter(function(m){return P[m.id]}).length;g.fillStyle=RED;g.fillRect(20,64,Math.max(4,(W-40)*nd/MS.length),3);
    var cw=224,ch=88,gap=8,y0=80;MS.forEach(function(M,i){var x=20+(i%4)*(cw+gap),y=y0+Math.floor(i/4)*(ch+gap),p=P[M.id],lock=i>0&&!P[MS[i-1].id]&&!p,hv=!lock&&S.mx>=x&&S.mx<=x+cw&&S.my>=y&&S.my<=y+ch;
      g.fillStyle=lock?'#e6dfd2':hv?'#fff':'#fbf8f1';ag.rr(g,x,y,cw,ch,6);g.fill();g.strokeStyle=lock?'rgba(20,18,16,.35)':INK;g.lineWidth=hv?3:2;g.stroke();g.fillStyle=lock?'rgba(20,18,16,.25)':LVC[M.lv];g.fillRect(x+2,y+2,7,ch-4);
      ag.mono(g,'MISSION '+(i+1)+(lock?' · 🔒':''),x+18,y+14,10,'rgba(20,18,16,.6)','left');var fz=18;g.font='400 '+fz+'px Anton, Impact, sans-serif';while(fz>12&&g.measureText(M.n).width>cw-28){fz--;g.font='400 '+fz+'px Anton, Impact, sans-serif'}ag.txt(g,M.n,x+18,y+35,fz,lock?'rgba(20,18,16,.45)':INK,'left');
      wrap(g,M.intro,x+18,y+55,cw-28,13,'rgba(20,18,16,'+(lock?'.4':'.7')+')',10,null,2);
      ag.mono(g,p?'★★★'.slice(0,p.s)+'☆☆☆'.slice(0,3-p.s):LVN[M.lv],x+cw-10,y+ch-11,p?13:10,p?'#c98a00':lock?'rgba(20,18,16,.4)':(M.lv===2?'#a8840c':LVC[M.lv]),'right');
      S.btns.push([x,y,cw,ch,function(){if(lock){PP.toast('Termine d\'abord la mission '+i,'warn');return}open(i);S.scr='play'}])});
    ag.mono(g,'Les PC sont des VPCS · routeurs Cisco 2911 et switchs 2960 simulés · « ? » marche partout',W/2,H-10,10,'rgba(20,18,16,.5)')}
  function icon(g,t,x,y,sel,lock,lit){g.save();g.translate(x,y);g.lineWidth=2;var c=lock?'#6d6a64':INK;
    if(sel){g.strokeStyle=RED;g.lineWidth=3;g.beginPath();g.arc(0,0,22,0,7);g.stroke();g.lineWidth=2}
    if(t==='router'){g.fillStyle=c;g.beginPath();g.ellipse(0,3,15,8,0,0,7);g.fill();g.fillRect(-15,-4,30,7);g.beginPath();g.ellipse(0,-4,15,8,0,0,7);g.fillStyle=lock?'#8a867f':'#2b2a2e';g.fill();g.strokeStyle=CR;g.lineWidth=1.5;g.beginPath();g.moveTo(-8,-4);g.lineTo(8,-4);g.moveTo(0,-9);g.lineTo(0,1);g.stroke();
      g.fillStyle=CR;[[8,-4,1],[-8,-4,-1]].forEach(function(a){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[0]-3*a[2],a[1]-2.5);g.lineTo(a[0]-3*a[2],a[1]+2.5);g.fill()})}
    else if(t==='switch'){g.fillStyle=c;ag.rr(g,-17,-9,34,18,3);g.fill();g.strokeStyle=CR;g.lineWidth=1.5;[-4,3].forEach(function(yy,i){g.beginPath();g.moveTo(-9,yy);g.lineTo(9,yy);g.stroke();g.fillStyle=CR;var ax=i?-9:9,dir=i?-1:1;g.beginPath();g.moveTo(ax+dir*2,yy);g.lineTo(ax-dir*2,yy-3);g.lineTo(ax-dir*2,yy+3);g.fill()})}
    else{g.fillStyle=c;ag.rr(g,-13,-12,26,18,2);g.fill();g.fillStyle=lit?'#3fbf6a':'#5b5850';g.fillRect(-10,-9,20,12);g.fillStyle=c;g.fillRect(-3,6,6,4);g.fillRect(-9,9,18,3)}
    g.restore()}
  function drawMap(C,x0,y0,w,h){var g=C.g,N=S.N,M=S.M,pos={};g.fillStyle='#fbf8f1';g.fillRect(x0,y0,w,h);g.strokeStyle='rgba(20,18,16,.18)';g.lineWidth=1;g.strokeRect(x0+.5,y0+.5,w-1,h-1);
    M.dev.forEach(function(d){pos[d[1]]=[x0+24+d[2]*(w-48),y0+18+d[3]*(h-44)]});
    N.links.forEach(function(L){var a=pos[L[0]],b=pos[L[2]],up=N.linkUp(L[0],L[1]),tr=[0,2].some(function(k){var D=N.dev[L[k]];return D.t==='switch'&&D.ports[L[k+1]].mode==='trunk'});
      g.strokeStyle=up?GRN2:'rgba(226,54,27,.75)';g.lineWidth=tr?4:2;g.setLineDash(up?[]:[5,4]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([]);
      [[a,b,L[0],L[1]],[b,a,L[2],L[3]]].forEach(function(e){var dx=e[1][0]-e[0][0],dy=e[1][1]-e[0][1],l=Math.hypot(dx,dy)||1,px=e[0][0]+dx/l*25,py=e[0][1]+dy/l*25;g.fillStyle=N.portOn(e[2],e[3])?GRN2:RED;g.beginPath();g.arc(px,py,3,0,7);g.fill();
        if(N.dev[e[2]].t!=='pc'&&(L[0]===S.sel||L[2]===S.sel)){var tx=e[0][0]+dx/l*38,ty=e[0][1]+dy/l*38;g.font='600 9px "IBM Plex Mono", monospace';var s=X.sh(e[3]),tw=g.measureText(s).width;g.fillStyle='rgba(251,248,241,.9)';g.fillRect(tx-tw/2-2,ty-6,tw+4,11);ag.mono(g,s,tx,ty,9,'rgba(20,18,16,.75)')}})});
    S.devHit=[];M.dev.forEach(function(d){var p=pos[d[1]],D=N.dev[d[1]],lock=(M.lock||[]).indexOf(d[1])>=0,hv=Math.hypot(S.mx-p[0],S.my-p[1])<20;if(hv&&!lock){g.fillStyle='rgba(226,54,27,.1)';g.beginPath();g.arc(p[0],p[1],22,0,7);g.fill()}
      icon(g,d[0],p[0],p[1],S.sel===d[1],lock,d[0]==='pc'&&!!D.ip);var lb=d[0]==='pc'?d[1]:D.host;ag.mono(g,lb,p[0],p[1]+21,10,S.sel===d[1]?RED:INK);if(d[0]==='pc'&&D.ip)ag.mono(g,D.ip,p[0],p[1]+32,8,'rgba(20,18,16,.6)');S.devHit.push([p[0],p[1],d[1]])})}
  function drawCon(C,x0,y0,w0,h0){var g=C.g,c=con(),D=S.N.dev[c.id];g.fillStyle='rgba(0,0,0,.4)';ag.rr(g,x0+5,y0+6,w0,h0,10);g.fill();g.fillStyle='#0f1114';ag.rr(g,x0,y0,w0,h0,10);g.fill();g.strokeStyle=S.flash>0?GRN:'#3a3d44';g.lineWidth=2;g.stroke();
    g.save();ag.rr(g,x0,y0,w0,h0,10);g.clip();g.fillStyle='#2a2d33';g.fillRect(x0,y0,w0,26);g.restore();[RED,YEL,GRN].forEach(function(cl,i){g.fillStyle=cl;g.beginPath();g.arc(x0+18+i*18,y0+13,5.5,0,7);g.fill()});
    ag.mono(g,(D.t==='pc'?c.id+' · VPCS':D.host+' · console '+(D.t==='router'?'Cisco 2911':'Cisco 2960'))+' — clique un équipement pour changer',x0+w0/2+20,y0+13,11,'#b8b4aa');
    g.font='500 12px "IBM Plex Mono", monospace';g.textAlign='left';g.textBaseline='middle';var rows=Math.floor((h0-36)/LH),pr=c.pend?'':CLI.prompt(S.N,c),inp=c.pend&&c.pend.pw?'':c.inp,full=pr+inp,inL=[];for(var i=0;i<Math.max(1,full.length);i+=COLS)inL.push(full.slice(i,i+COLS));
    var all=c.buf.slice(),extra=c.more?1:inL.length,max=Math.max(0,all.length-(rows-extra)),off=Math.min(S.scroll,max),vis=all.slice(Math.max(0,all.length-(rows-extra)-off),all.length-off),y=y0+40;
    vis.forEach(function(l){g.fillStyle=l.pr?'#e8e4da':l.c||'#cfcbc1';g.fillText(l.t,x0+12,y);y+=LH});
    if(off>0){ag.mono(g,'▼ '+off+' lignes plus bas (molette / Page↓)',x0+w0-12,y0+h0-12,10,YEL,'right');return}
    if(c.more){g.fillStyle=INK;g.fillRect(x0+12,y-8,70,16);g.fillStyle=CR;g.fillText(' --More-- ',x0+12,y);ag.mono(g,'Espace = page suivante · Entrée = une ligne · q = stop',x0+w0-12,y,10,DIM,'right');return}
    if(!S.over)inL.forEach(function(l,li){if(li===0){g.fillStyle=GRN;g.fillText(pr,x0+12,y);g.fillStyle=CR;g.fillText(l.slice(pr.length),x0+12+g.measureText(pr).width,y)}else{g.fillStyle=CR;g.fillText(l,x0+12,y)}if(li===inL.length-1&&Math.floor(S.tt*2)%2===0&&C.running){g.fillRect(x0+12+g.measureText(l).width+1,y-7,7,14)}y+=LH})}
  function play(C){var g=C.g,M=S.M;S.btns=[];g.fillStyle='#1b1a1d';g.fillRect(0,0,W,H);drawCon(C,14,14,CW,H-28);
    var px=CW+26,pw=W-px-14;g.fillStyle='#fbf8f1';ag.rr(g,px,14,pw,H-28,10);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.fillStyle=M.lv?LVC[M.lv]:BLU;g.fillRect(px+3,17,pw-6,5);
    ag.mono(g,M.lv?'MISSION '+(S.mi+1)+' · '+LVN[M.lv].toUpperCase():'BAC À SABLE',px+12,34,9,'rgba(20,18,16,.6)','left');ag.mono(g,fmt(Math.round(S.t)),px+pw-12,34,9,'rgba(20,18,16,.6)','right');
    var fz=19;g.font='400 '+fz+'px Anton, Impact, sans-serif';while(fz>13&&g.measureText(M.n.toUpperCase()).width>pw-24){fz--;g.font='400 '+fz+'px Anton, Impact, sans-serif'}ag.txt(g,M.n.toUpperCase(),px+12,52,fz,INK,'left');
    drawMap(C,px+8,66,pw-16,168);
    var y=248;if(M.obj.length){var nd=S.ok.filter(Boolean).length;ag.mono(g,'OBJECTIFS '+nd+' / '+M.obj.length,px+12,y,10,RED,'left');y+=14;
      M.obj.forEach(function(o,i){var ok=S.ok[i],t=ok&&o.hide?o.hide:o.t,fl=S.flashObj>0&&S.newObj===i;if(fl){g.fillStyle='rgba(63,191,106,'+(S.flashObj/1.2*.35)+')';g.fillRect(px+6,y-7,pw-12,14)}
        ag.mono(g,ok?'✓':'○',px+14,y,11,ok?GRN2:'rgba(20,18,16,.45)','left');y=wrap(g,t,px+28,y,pw-40,12,ok?'rgba(20,18,16,.45)':INK,10,null,3)+1});}
    else{y=wrap(g,M.intro,px+12,y,pw-24,13,INK,10);y=wrap(g,'Idées : VLAN + trunk entre SW1 et SW2, router-on-a-stick, OSPF entre R1 et R2, DHCP sur R1… « show running-config » pour tout vérifier.',px+12,y+4,pw-24,13,'rgba(20,18,16,.65)',10)}
    var by=H-84;if(M.obj.length&&!S.over)btn(g,px+10,by,pw-20,28,'💡 INDICE ('+S.nh+')',hint,false,RED,11);
    btn(g,px+10,H-50,(pw-26)/2,26,S.race?'ABANDONNER':'← MISSIONS',function(){if(S.race){S.over=true;C.stop();C.over('Abandon','Tu as abandonné la mission.','Rejouer');return}S.scr='menu'},false,null,10);btn(g,px+16+(pw-26)/2,H-50,(pw-26)/2,26,'RECOMMENCER',function(){open(S.mi)},false,null,10)}
  /* ---------------- jeu ---------------- */
  function fresh(C){var m=C.mode;S={mode:m,scr:'menu',btns:[],tt:0,t:0,mx:0,my:0,flash:0,flashObj:0};if(m==='libre'){open('libre');S.scr='play'}if(m==='vm'&&window.PP_CISCO_VM)PP_CISCO_VM.fresh(C,S)}
  var wheelOn=false;
  PP.arcade({id:'cisco',
    setup:function(C){fresh(C);C.keysText('Tape au clavier puis <kbd>Entrée</kbd> · <kbd>?</kbd> aide IOS · <kbd>Tab</kbd> complète · <kbd>↑</kbd> <kbd>↓</kbd> historique · <kbd>Ctrl</kbd>+<kbd>Z</kbd> = end · clique un équipement pour ouvrir sa console');
      if(!wheelOn&&C.cv){wheelOn=true;C.cv.addEventListener('wheel',function(e){if(!S||S.scr!=='play'||S.mode==='vm')return;e.preventDefault();var c=con();if(!c)return;S.scroll=Math.max(0,Math.min(c.buf.length,S.scroll+(e.deltaY<0?3:-3)))},{passive:false})}
      var r=rank(),n=Object.keys(prog()).length;
      if(S.mode==='vm'){C.over('Virtualisation','Tu es l\'admin d\'un hyperviseur (16 Go de RAM, 8 cœurs). <b>9 missions</b> : créer des VM, choisir le bon mode réseau (NAT, pont, réseau interne), dépanner une VM qui ne démarre pas, gérer la mémoire, agrandir un disque, utiliser les instantanés.<br>Grade : <b>'+r[0]+'</b>','Commencer');return}
      if(S.mode==='libre'){C.over('Bac à sable','2 routeurs, 2 switchs et 4 PC déjà câblés, aucune consigne. Entraîne-toi sur ce que tu veux avec les vraies commandes Cisco.','Ouvrir le bac à sable');return}
      C.over('Cisco','<b>13 missions</b> pour apprendre les réseaux comme en BTS SIO : adresses IP, switch, routeur, VLAN, trunk, routage inter-VLAN, routes statiques, RIP, OSPF, DHCP, dépannage et sécurité.<br>Tu tapes les vraies commandes Cisco (abréviations comprises), le réseau réagit vraiment.<br>Grade : <b>'+r[0]+'</b> · ★ '+stars()+' · '+n+' missions terminées','Voir les missions')},
    start:function(C){fresh(C)},
    /* concours en salon : la même mission pour tout le monde (tirée au sort), indices = +30 s */
    race:{prep:function(C,seed){fresh(C);S.race=true;open(seed%MS.length);S.scr='play'}},
    mouse:function(C,t,x,y){if(!S)return;S.mx=x;S.my=y;if(S.mode==='vm'&&window.PP_CISCO_VM){PP_CISCO_VM.mouse(C,S,t,x,y);return}if(t!=='down'||!C.running)return;
      var b=null;S.btns.forEach(function(r){if(x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3])b=r});if(b){sfx.play('ui');b[4]();return}
      if(S.scr==='play'&&S.devHit)S.devHit.forEach(function(d){if(Math.hypot(x-d[0],y-d[1])<22){if((S.M.lock||[]).indexOf(d[2])>=0&&S.N.dev[d[2]].t==='pc'){PP.toast('Ce serveur appartient au fournisseur d\'accès','warn');return}S.sel=d[2];S.scroll=0;sfx.play('ui')}})},
    key:function(C,code,down,e){if(!down||!C.running||!e||!S)return;if(S.mode==='vm'&&window.PP_CISCO_VM){PP_CISCO_VM.key(C,S,code,e);return}if(S.scr!=='play'||S.over)return;var c=con(),k=e.key,D=S.N.dev[c.id];
      if(c.more){e.preventDefault();var R=26;if(k===' '){var nx=c.more.splice(0,R);c.buf.push.apply(c.buf,nx)}else if(k==='Enter'){c.buf.push(c.more.shift())}else{c.more=[]}if(!c.more.length)c.more=null;return}
      if(e.ctrlKey&&!e.altKey||e.metaKey){if((k==='z'||k==='Z')&&D.t!=='pc'&&'GIVRODL'.indexOf(c.mode)>=0){e.preventDefault();c.buf.push({t:CLI.prompt(S.N,c)+c.inp+'^Z',c:CR});c.inp='';c.mode='P';c.ctx={};}if(k==='c'||k==='C'){e.preventDefault();c.inp='';c.pend=null}if(k==='l'||k==='L'){e.preventDefault();c.buf=[]}return}
      if(k==='Enter'){e.preventDefault();enter(C)}
      else if(k==='Backspace'){e.preventDefault();c.inp=c.inp.slice(0,-1)}
      else if(k==='Tab'){e.preventDefault();c.inp=CLI.complete(S.N,c,c.inp)}
      else if(k==='ArrowUp'){e.preventDefault();if(c.hi>0){c.hi--;c.inp=c.hist[c.hi]}}
      else if(k==='ArrowDown'){e.preventDefault();if(c.hi<c.hist.length-1){c.hi++;c.inp=c.hist[c.hi]}else{c.hi=c.hist.length;c.inp=''}}
      else if(k==='PageUp'){e.preventDefault();S.scroll=Math.min(c.buf.length,S.scroll+20)}else if(k==='PageDown'){e.preventDefault();S.scroll=Math.max(0,S.scroll-20)}
      else if(k==='Escape'){c.inp=''}
      else if(k==='?'&&D.t!=='pc'&&!c.pend){e.preventDefault();c.buf.push({t:CLI.prompt(S.N,c)+c.inp+'?',c:CR,pr:1});CLI.run(S.N,c,c.inp+'?');c.hist.pop();flush(c,26);S.scroll=0}
      else if(k&&k.length===1){e.preventDefault();if(c.inp.length<200)c.inp+=k;S.scroll=0;if(Math.random()<.25)sfx.play('tick')}},
    step:function(C,dt){if(!S)return;S.tt+=dt;S.flash=Math.max(0,S.flash-dt);S.flashObj=Math.max(0,S.flashObj-dt);if(S.mode==='vm'&&window.PP_CISCO_VM){PP_CISCO_VM.step(C,S,dt);return}
      if(S.scr==='play'&&!S.over)S.t+=dt;var r=rank();C.hud(S.scr==='play'?'<span>'+(S.M.lv?'Mission <b>'+(S.mi+1)+' / '+MS.length+'</b>':'<b>Bac à sable</b>')+'</span><span>Objectifs <b>'+S.ok.filter(Boolean).length+' / '+S.M.obj.length+'</b></span><span>Grade <b>'+r[0]+'</b></span>':'<span>Grade <b>'+r[0]+'</b></span><span>★ <b>'+stars()+'</b></span>')},
    draw:function(C){var g=C.g;if(!S)fresh(C);if(S.mode==='vm'&&window.PP_CISCO_VM){PP_CISCO_VM.draw(C,S);return}if(S.scr==='menu')menu(C);else play(C)}
  });
  PP._cisco={S:function(){return S},open:open,G:G,run:function(id,l){S.sel=id;con().inp=l;enter({stop:function(){},win:function(){},pop:function(){},over:function(){}})}};
})();

/* Pixel Pause — Guerre des Tours : musique et bruitages (v1, 24/12/2026).
   Tout est fabriqué en direct par le navigateur (aucun fichier son) : une musique de combat qui accélère avec l'énergie ×2
   puis la mort subite, un bruitage par type d'attaque et une petite voix par personnage.
   Suit le réglage de volume et le bouton Son du site ; la musique se coupe à part (PP.store('ag-tours-mus') = 1). */
(function(){
  'use strict';
  var A=null,out,mus,fxg,nb,last={},live=0,MOFF=!!PP.store('ag-tours-mus'),song={k:'',step:0,at:0,lv:0};
  function on(){return !(PP.sfx&&PP.sfx.muted)}
  function vol(){return PP.settings&&PP.settings.vol!=null?PP.settings.vol/80:1}
  function ac(){if(A){if(A.state==='suspended')A.resume().catch(function(){});return A}
    if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return null;
    try{A=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}
    var c=A.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.connect(A.destination);out=A.createGain();out.connect(c);fxg=A.createGain();fxg.connect(out);mus=A.createGain();mus.gain.value=0;mus.connect(out);
    nb=A.createBuffer(1,A.sampleRate,A.sampleRate);var d=nb.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return A}
  function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
  /* note : f0 vers f1 ; bruit : filtre f0 vers f1 */
  function tone(dst,t,type,f0,f1,a,d,v,lp){var o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(18,f1),t+a+d);env(g,t,a,v,d);if(lp){var f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);f.connect(g)}else o.connect(g);g.connect(dst);o.start(t);o.stop(t+a+d+.03)}
  function noise(dst,t,type,f0,f1,q,a,d,v){var s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=nb;s.loop=true;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+a+d);f.Q.value=q;env(g,t,a,v,d);s.connect(f);f.connect(g);g.connect(dst);s.start(t,Math.random()*.8);s.stop(t+a+d+.03)}
  function r(a,b){return a+Math.random()*(b-a)}

  /* ---------- bruitages ---------- */
  var S={
    slash:function(g,t){noise(g,t,'bandpass',900,4200,1.4,.02,.1,.35);tone(g,t+.07,'triangle',r(1500,1900),1200,.002,.16,.12);tone(g,t+.07,'square',r(2500,3000),2300,.002,.07,.04)},
    punch:function(g,t){noise(g,t,'bandpass',500,1600,1,.02,.08,.25);tone(g,t+.06,'sine',190,55,.002,.14,.6)},
    heavy:function(g,t){tone(g,t,'sine',120,34,.004,.4,.9);noise(g,t,'lowpass',700,110,.6,.004,.35,.55)},
    bow:function(g,t){tone(g,t,'sawtooth',420,130,.002,.09,.2,1600);noise(g,t+.02,'bandpass',3200,1100,2,.01,.14,.22)},
    gun:function(g,t){noise(g,t,'highpass',900,500,.5,.001,.12,.55);tone(g,t,'sine',240,50,.001,.16,.6)},
    cannon:function(g,t){tone(g,t,'sine',150,32,.002,.42,1);noise(g,t,'lowpass',1500,120,.7,.002,.4,.6)},
    magic:function(g,t){[0,.045,.09].forEach(function(d,i){tone(g,t+d,'sine',[660,990,1320][i],[880,1320,1760][i],.01,.2,.16)});noise(g,t,'bandpass',2600,5200,4,.03,.2,.08)},
    leaf:function(g,t){tone(g,t,'triangle',880,1175,.01,.2,.16);tone(g,t+.07,'triangle',1318,1568,.01,.22,.12)},
    heal:function(g,t){[523,659,784,1046].forEach(function(f,i){tone(g,t+i*.05,'sine',f,f,.02,.35,.1)})},
    zap:function(g,t){for(var i=0;i<5;i++)tone(g,t+i*.03,'sawtooth',r(1400,2800),r(200,500),.001,.045,.16,5200);noise(g,t,'highpass',2600,1400,.5,.002,.22,.3)},
    bolt:function(g,t){S.zap(g,t);tone(g,t+.03,'sine',90,30,.005,.6,.9);noise(g,t+.02,'lowpass',2600,120,.5,.004,.7,.6)},
    fire:function(g,t){noise(g,t,'bandpass',500,1300,.8,.12,.45,.5);noise(g,t+.05,'lowpass',380,200,.6,.1,.5,.5)},
    boom:function(g,t){tone(g,t,'sine',130,28,.003,.6,1);noise(g,t,'lowpass',2200,90,.5,.003,.65,.85);noise(g,t+.05,'highpass',2400,1200,.5,.01,.25,.12)},
    ice:function(g,t){for(var i=0;i<8;i++)tone(g,t+i*.025,'sine',r(1800,4600),r(1500,3800),.002,.22,.08);noise(g,t,'highpass',3800,6500,.6,.01,.35,.22)},
    snow:function(g,t){noise(g,t,'bandpass',700,2200,1,.02,.12,.35);tone(g,t+.03,'sine',500,260,.004,.1,.15)},
    spring:function(g,t){tone(g,t,'triangle',180,720,.005,.18,.4);tone(g,t+.1,'triangle',620,300,.005,.16,.22)},
    clock:function(g,t){tone(g,t,'square',2100,1900,.001,.035,.12);tone(g,t+.12,'square',1500,1400,.001,.035,.12);tone(g,t,'sine',1046,1046,.004,.5,.16)},
    bite:function(g,t){noise(g,t,'bandpass',2400,1500,3,.002,.045,.25)},
    horn:function(g,t){[[146,0,.35],[146,.4,.18],[220,.62,.9]].forEach(function(n){[1,1.005,2].forEach(function(k,i){tone(g,t+n[1],'sawtooth',n[0]*k,n[0]*k,.05,n[2],i<2?.22:.08,1300)})})},
    land:function(g,t){tone(g,t,'sine',170,48,.002,.16,.5);noise(g,t,'lowpass',900,200,.6,.002,.12,.3)},
    legend:function(g,t){[293,440,587,880].forEach(function(f,i){tone(g,t+i*.07,'sawtooth',f,f,.02,.75,.13,2600)});noise(g,t,'bandpass',1000,6000,1,.35,.5,.16)},
    summon:function(g,t){tone(g,t,'sine',160,520,.12,.35,.3);tone(g,t+.04,'triangle',240,780,.12,.35,.14)},
    die:function(g,t){tone(g,t,'triangle',r(480,560),110,.004,.2,.25);noise(g,t+.05,'bandpass',1500,500,1,.004,.12,.2)},
    tower:function(g,t){S.boom(g,t);for(var i=0;i<9;i++){noise(g,t+.12+i*.085+r(0,.04),'lowpass',r(500,1100),130,.8,.002,r(.12,.25),.5*(1-i*.08))}},
    cheer:function(g,t){noise(g,t,'bandpass',700,1300,.7,.25,1.6,.32);noise(g,t+.1,'bandpass',1500,2000,1.2,.3,1.3,.16);for(var i=0;i<10;i++){var f=r(330,700);tone(g,t+r(0,.5),'sawtooth',f,f*r(1.1,1.4),.12,r(.3,.7),.022,1800)}},
    pick:function(g,t){noise(g,t,'bandpass',1800,3600,2,.004,.05,.28);tone(g,t,'triangle',620,820,.003,.06,.12)},
    place:function(g,t){noise(g,t,'bandpass',900,300,1,.004,.12,.35);tone(g,t,'triangle',330,520,.004,.1,.18)},
    no:function(g,t){tone(g,t,'square',190,150,.004,.13,.12,900);tone(g,t+.11,'square',150,120,.004,.16,.12,900)},
    x2:function(g,t){[440,554,659,880,1108].forEach(function(f,i){tone(g,t+i*.055,'square',f,f,.004,.2,.1,3200)})},
    chest:function(g,t){tone(g,t,'triangle',240,150,.003,.08,.4);noise(g,t,'bandpass',800,500,2,.003,.07,.4);tone(g,t+.13,'triangle',220,140,.003,.07,.35)},
    open:function(g,t){noise(g,t,'bandpass',500,5000,.8,.2,.5,.3);[392,523,659,784,1046,1318].forEach(function(f,i){tone(g,t+.05+i*.05,'triangle',f,f,.01,.6,.13)})},
    card:function(g,t){noise(g,t,'bandpass',900,3400,1.4,.03,.12,.35);tone(g,t+.06,'sine',880,1175,.005,.25,.18)},
    epic:function(g,t){S.card(g,t);[587,740,880,1174].forEach(function(f,i){tone(g,t+.07+i*.06,'triangle',f,f,.01,.4,.13)})},
    coin:function(g,t){tone(g,t,'square',988,988,.002,.07,.1);tone(g,t+.07,'square',1318,1318,.002,.3,.1)},
    level:function(g,t){[523,659,784,1046,1318,1568].forEach(function(f,i){tone(g,t+i*.06,'triangle',f,f*1.01,.006,.3,.15)});noise(g,t+.3,'highpass',5000,7000,.5,.02,.5,.1)},
    win:function(g,t){[[392,0,.16],[392,.17,.16],[392,.34,.16],[523,.51,.5],[466,.9,.2],[523,1.1,1.1]].forEach(function(n){[1,1.26,1.5].forEach(function(k,i){tone(g,t+n[1],'sawtooth',n[0]*k,n[0]*k,.012,n[2],i?.07:.12,2600)})});S.cheer(g,t+.4)},
    lose:function(g,t){[[294,0],[277,.35],[262,.7],[220,1.05]].forEach(function(n){tone(g,t+n[1],'sawtooth',n[0],n[0]*.985,.03,.5,.14,1100);tone(g,t+n[1],'sine',n[0]/2,n[0]/2,.03,.5,.2)})}
  };
  /* voix : deux formants qui glissent, hauteur et longueur propres à chaque personnage */
  var VO={pix:[430,.09,2],cos:[120,.2,1],tir:[330,.13,2],mag:[150,.18,2],bel:[210,.34,1],col:[62,.42,1],lan:[185,.13,2],gue:[165,.14,1],soi:[350,.17,2],bom:[290,.1,3],dra:[95,.5,1],spe:[240,.45,1],rei:[300,.24,2],nec:[205,.32,2],frm:[640,.05,3],res:[520,.07,3],yet:[84,.4,1],hor:[285,.14,3]};
  function voice(id,g,t){var v=VO[id];if(!v)return;for(var i=0;i<v[2];i++){var f=v[0]*r(.94,1.06)*(1+i*.16),d=v[1],t0=t+i*(d+.05),o=A.createOscillator(),e=A.createGain(),q=[[r(500,850),r(700,1000)],[r(1100,1500),r(1500,2300)]];o.type='sawtooth';o.frequency.setValueAtTime(f*1.12,t0);o.frequency.linearRampToValueAtTime(f*(id==='bel'?.9:.8),t0+d);env(e,t0,.02,.42,d);
      if(id==='bel'){var lf=A.createOscillator(),lg=A.createGain();lf.frequency.value=13;lg.gain.value=28;lf.connect(lg);lg.connect(o.frequency);lf.start(t0);lf.stop(t0+d+.1)}
      q.forEach(function(z,k){var b=A.createBiquadFilter();b.type='bandpass';b.Q.value=5;b.frequency.setValueAtTime(z[0],t0);b.frequency.linearRampToValueAtTime(z[1],t0+d);o.connect(b);b.connect(e)});e.connect(g);o.start(t0);o.stop(t0+d+.08)}}
  /* volume de chaque son, réglé pour qu'ils s'entendent tous au même niveau (les explosions un peu plus) */
  var NV={slash:4,punch:1.2,heavy:2,bow:8,gun:1.8,cannon:3.6,magic:3,leaf:3.2,heal:3.4,zap:3,bolt:1.6,fire:2.7,boom:2.2,ice:3.4,snow:6,spring:2.4,clock:2.3,bite:9,horn:1.9,land:2.7,legend:4.5,summon:1.3,die:4,tower:2,cheer:3,pick:8,place:5.3,no:2.7,x2:3.4,chest:1.5,open:1.6,card:4,epic:2.7,coin:4,level:1.8,win:3.6,lose:1.6,'v:pix':2.4,'v:cos':8,'v:tir':2.2,'v:mag':2.2,'v:bel':6,'v:col':6,'v:lan':2.7,'v:gue':8,'v:soi':2.7,'v:bom':2.4,'v:dra':6,'v:spe':6,'v:rei':1.7,'v:nec':2.4,'v:frm':2.7,'v:res':1.7,'v:yet':6,'v:hor':2.7};
  /* n : bruitage (ou « v:carte » pour une voix), pan -1 à 1, delay en secondes, v volume */
  function p(n,pan,delay,v){if(!on()||!ac()||A.state!=='running')return;var t=A.currentTime,due=t+(delay||0);if(last[n]&&Math.abs(due-last[n])<.06||live>26)return;last[n]=due;live++;setTimeout(function(){live--},500+(delay||0)*1000);
    var g=A.createGain();g.gain.value=(v==null?1:v)*.5*(NV[n]||1);var o=g;if(pan&&A.createStereoPanner){o=A.createStereoPanner();o.pan.value=Math.max(-.8,Math.min(.8,pan));g.connect(o)}o.connect(fxg);try{if(n.charAt(1)===':')voice(n.slice(2),g,due);else if(S[n])S[n](g,due)}catch(e){console.error(e)}setTimeout(function(){try{o.disconnect()}catch(e){}},4500+(delay||0)*1000)}

  /* ---------- musique : 8 mesures de 16 pas ; lv 0 accueil, 1 combat, 2 énergie ×2, 3 mort subite ---------- */
  function hz(n){return 440*Math.pow(2,(n-69)/12)}
  var CHO=[[50,53,57],[46,50,53],[41,45,48],[48,52,55],[50,53,57],[46,50,53],[43,46,50],[45,49,52]],
    MEL=['a...d.f.a...g.f.','f...d...f.g.f...','c...f.a.c...a.g.','g...e.g.c.......','a...d.f.h...g.f.','f.g.f.d.b...d...','d...g.b.d...c.b.','i...a...e.......'],
    NOT={a:69,b:70,c:72,d:74,e:76,f:77,g:79,h:81,i:73},ARP=[0,1,2,3,2,1,2,3],BPM=[88,116,128,142];
  function seq(st,t,lv){var bar=st>>4&7,s=st&15,c=CHO[bar],q=60/BPM[lv]/4,i;
    if(!lv){if(s===0)c.forEach(function(n){tone(mus,t,'triangle',hz(n+12),hz(n+12),.5,q*15,.075,900);tone(mus,t,'sawtooth',hz(n)*1.003,hz(n)*1.003,.6,q*15,.035,600)});if(s%2===0){var n0=c[ARP[s>>1]%3]+(ARP[s>>1]===3?36:24);tone(mus,t,'triangle',hz(n0),hz(n0),.005,.42,.075)}if(s===0||s===10)tone(mus,t,'sine',hz(c[0]-12),hz(c[0]-12),.02,q*6,.2);
      if(bar%2&&s%4===0){var m0=NOT[MEL[bar].charAt(s)];if(m0)tone(mus,t,'sine',hz(m0),hz(m0),.03,.6,.07)}return}
    /* percussions */
    var K=lv>2?'x..x..x.x..x..x.':lv>1?'x..x..x.x...x.x.':'x.....x.x.....x.',N='....x.......x..'+(bar===7?'x':'.');
    if(K.charAt(s)==='x'){tone(mus,t,'sine',135,42,.002,.2,.62);noise(mus,t,'lowpass',500,120,.5,.001,.05,.2)}
    if(N.charAt(s)==='x'||bar===7&&s>11){noise(mus,t,'bandpass',1900,1300,.7,.001,.13,.26);tone(mus,t,'triangle',230,150,.001,.09,.2)}
    if(s%(lv>1?1:2)===0)noise(mus,t,'highpass',7500,8500,.5,.001,s%4===2?.07:.03,s%4===2?.07:.04);
    if(s===0&&bar%4===0)noise(mus,t,'highpass',4200,6000,.4,.002,1.2,.1);
    /* basse qui galope */
    if(s%4!==1){var bn=c[0]-12+(s>=12&&s%2===0?12:0);tone(mus,t,'sawtooth',hz(bn),hz(bn),.004,q*(s%4?.8:1.5),.17,lv>1?620:480);tone(mus,t,'sine',hz(bn),hz(bn),.004,q*1.3,.2)}
    /* cordes et cuivres */
    if(s===0||s===8)c.forEach(function(n){[-.004,.004].forEach(function(d){tone(mus,t,'sawtooth',hz(n+12)*(1+d),hz(n+12)*(1+d),.05,q*7,.028,1500)})});
    if(lv>1&&s%2===0){var a=c[ARP[s>>1]%3]+(ARP[s>>1]===3?36:24);tone(mus,t,'square',hz(a),hz(a),.003,.1,.026,2600)}
    var m=NOT[MEL[bar].charAt(s)];if(m&&(st>>7)%2===0||m&&lv>1){if(lv>2&&bar%2)m+=0;tone(mus,t,'sawtooth',hz(m)*1.003,hz(m),.012,q*3,.075,2400);tone(mus,t,'square',hz(m-12),hz(m-12),.012,q*3,.045,1500)}}
  /* appelée à chaque image ; key change = le morceau repart du début ; key vide = silence */
  function music(key,lv){if(!A&&(MOFF||!on()||!key))return;if(!ac()||A.state!=='running')return;var t=A.currentTime,want=key&&!MOFF&&on()?(lv?.5:.62):0;out.gain.setTargetAtTime(on()?vol()*.9:0,t,.05);mus.gain.setTargetAtTime(want,t,want?.15:.25);
    if(song.k!==key||!key){song.k=key;song.step=0;song.at=t+.08}if(!want){song.at=t+.05;return}if(song.lv!==lv){song.lv=lv}if(song.at<t-.3)song.at=t+.03;
    while(song.at<t+.16){seq(song.step,song.at,lv);song.step++;song.at+=60/BPM[lv]/4}}
  document.addEventListener('pointerdown',function(){if(PP.cur&&PP.cur()==='tours')ac()},{passive:true});
  window.TWS={p:p,music:music,get off(){return MOFF},toggle:function(){MOFF=!MOFF;PP.store('ag-tours-mus',MOFF?1:0);return !MOFF},names:Object.keys(S),voices:Object.keys(VO),_dbg:function(){return {A:A,song:song}}};
})();

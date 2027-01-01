/* Pixel Pause — Pixel Kart : les sons (moteur, dérapage, turbos, objets, chocs, pluie), tous fabriqués ici, au volume du site.
   PP_KART_SON.tick(kart suivi, course, dt) à chaque image fait vivre le moteur ; les autres se lancent une fois. pan : -1 à gauche, 1 à droite. */
window.PP_KART_SON=(function(){
  'use strict';var X={},ac=null,G=null,BR=null,dis=null,mo=null;
  function muet(){return PP.sfx.muted||PP.settings.vol<=0}
  function pret(){if(muet())return false;try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();G=ac.createGain();var co=ac.createDynamicsCompressor();co.threshold.value=-14;co.ratio.value=8;G.connect(co);co.connect(ac.destination);var n=ac.sampleRate*2,b=BR=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
      dis=new Float32Array(257);for(i=0;i<257;i++){var x=i/128-1;dis[i]=Math.tanh(x*5)}}if(ac.state==='suspended')ac.resume();G.gain.value=PP.settings.vol/100;return true}catch(e){return false}}
  function sortie(pan,v){var g=ac.createGain();g.gain.value=v;if(pan&&ac.createStereoPanner){var p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(G)}else g.connect(G);return g}
  function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d)}
  /* du bruit filtré : pas, souffle, feu… */
  function souffle(f0,f1,d,v,o){if(!(v>.002)||!pret())return;o=o||{};var t=ac.currentTime+(o.de||0),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=BR;s.loop=true;f.type=o.t||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,o.a||.01,v,d);s.connect(f);f.connect(g);g.connect(sortie(o.pan,1));s.start(t,Math.random());s.stop(t+d+.05)}
  function note(f0,f1,d,v,o){if(!(v>.002)||!pret())return;o=o||{};var t=ac.currentTime+(o.de||0),s=ac.createOscillator(),g=ac.createGain(),b=s;s.type=o.t||'sine';s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+d);if(o.dur){b=ac.createWaveShaper();b.curve=dis;s.connect(b)}if(o.vib){var l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vib;lg.gain.value=f0*.13;l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+d)}env(g,t,o.a||.01,v,d);b.connect(g);g.connect(sortie(o.pan,1));s.start(t);s.stop(t+d+.05)}

  X.bip=function(){note(440,440,.16,.16,{t:'square'});note(880,880,.16,.06)};X.depart=function(){note(880,884,.5,.2,{t:'square'});note(1760,1764,.5,.07)};
  X.piece=function(n){var f=880*Math.pow(1.045,Math.min(12,n||0));note(f,f,.06,.09,{t:'triangle'});note(f*1.5,f*1.5,.16,.09,{t:'triangle',de:.05})};
  X.boite=function(v){souffle(5200,1600,.16,.2*v,{q:.7});[1180,1570,2090].forEach(function(f,i){note(f,f*.97,.14,.07*v,{t:'triangle',de:i*.03})})};
  X.recu=function(){[784,988,1319].forEach(function(f,i){note(f,f,.1,.1,{t:'square',de:i*.06})})};
  X.turbo=function(n){n=n||2;souffle(500,3200,.35+n*.12,.22,{q:.6});note(110,330,.3+n*.1,.16,{t:'sawtooth',dur:1})};
  X.etincelle=function(n){var f=[0,520,700,940][n]||520;note(f,f*1.5,.12,.1,{t:'square'})};
  X.saut=function(){note(240,620,.22,.13,{t:'triangle'});souffle(600,2000,.25,.1)};X.vrille=function(){note(500,1300,.3,.09,{t:'triangle'})};X.pose=function(){note(130,48,.14,.24);souffle(500,180,.14,.14)};
  X.huile=function(){note(420,120,.28,.14,{vib:17});souffle(900,250,.25,.12)};X.bouclier=function(){[523,784,1047].forEach(function(f,i){note(f,f*1.01,.4,.07,{de:i*.05})})};X.pare=function(){note(1500,700,.3,.13,{t:'triangle'});souffle(6000,2600,.2,.12)};
  X.etoile=function(){[523,659,784,1047,1319,1568].forEach(function(f,i){note(f,f,.14,.1,{t:'square',de:i*.07})})};
  X.fusee=function(v,pan){souffle(700,3600,.6,.26*v,{q:.8,pan:pan});note(190,520,.5,.1*v,{t:'sawtooth',pan:pan})};
  X.boum=function(v,pan){souffle(1400,70,.7,.55*v,{t:'lowpass',pan:pan});note(95,30,.6,.5*v,{pan:pan})};
  X.touche=function(v,pan){souffle(2600,600,.3,.2*v,{q:2,pan:pan});note(620,170,.5,.13*v,{t:'triangle',vib:14,pan:pan})};
  X.choc=function(v){v=Math.min(1,v||.4);note(140,55,.14,.3*v,{t:'triangle'});souffle(1100,300,.12,.3*v)};X.cone=function(){note(330,180,.1,.14,{t:'triangle'});souffle(900,500,.08,.12)};
  X.tonnerre=function(v){souffle(4200,500,.16,.35*v,{q:.4});souffle(420,50,1.6,.6*v,{t:'lowpass',de:.06})};
  X.alerte=function(v){note(1250,1250,.07,.07+.1*v,{t:'square'})};X.out=function(){note(300,130,.4,.1,{t:'square'})};
  X.tour=function(der){(der?[784,784,1047,1319]:[784,1047]).forEach(function(f,i){note(f,f,.13,.1,{t:'square',de:i*.09})})};
  X.arrive=function(ok){(ok?[523,659,784,1047,784,1047]:[440,392,330,262]).forEach(function(f,i){note(f,f,i===5?.5:.16,.12,{t:'square',de:i*(ok?.11:.16)})})};
  /* le moteur : deux notes graves qui montent avec la vitesse, et le crissement des pneus */
  function demarre(pl){var g=ac.createGain(),f=ac.createBiquadFilter(),a=ac.createOscillator(),b=ac.createOscillator(),c=ac.createOscillator(),gb=ac.createGain(),s=ac.createBufferSource(),sf=ac.createBiquadFilter(),sg=ac.createGain(),p=ac.createBufferSource(),pf=ac.createBiquadFilter(),pg=ac.createGain();g.gain.value=.0001;f.type='lowpass';f.frequency.value=500;f.Q.value=2;a.type='sawtooth';b.type='square';c.type='triangle';gb.gain.value=.45;a.connect(f);b.connect(gb);gb.connect(f);c.connect(f);f.connect(g);g.connect(G);
    s.buffer=BR;s.loop=true;sf.type='bandpass';sf.frequency.value=1900;sf.Q.value=5;sg.gain.value=.0001;s.connect(sf);sf.connect(sg);sg.connect(G);p.buffer=BR;p.loop=true;pf.type='highpass';pf.frequency.value=2400;pg.gain.value=pl?.05:.0001;p.connect(pf);pf.connect(pg);pg.connect(G);[a,b,c,s,p].forEach(function(o){o.start()});mo={g:g,f:f,a:a,b:b,c:c,sg:sg,sf:sf,pg:pg,l:[a,b,c,s,p],pl:pl,r:40}}
  X.coupe=function(){if(!mo)return;var m=mo;mo=null;try{[m.g,m.sg,m.pg].forEach(function(g){g.gain.setTargetAtTime(.0001,ac.currentTime,.06)});m.l.forEach(function(o){o.stop(ac.currentTime+.4)})}catch(e){}};
  X.tick=function(k,S,dt){if(!k||muet()||k.out){X.coupe();return}var pl=!!S.R.pluie;if(mo&&mo.pl!==pl)X.coupe();if(!mo){if(!pret())return;demarre(pl)}
    var t=ac.currentTime,v=Math.abs(k.v),gaz=k.c&&k.c.haut,r;if(S.t<0)r=gaz?78+Math.sin(t*40)*5:40;else{/* quatre vitesses : le son monte, retombe, remonte */var q=Math.min(3.999,v/10.2),n=Math.floor(q);r=46+n*13+(q-n)*(34+n*5)+(k.turbo>0?26:0)}
    mo.r+=(r-mo.r)*Math.min(1,dt*(S.t<0?7:12));mo.a.frequency.setTargetAtTime(mo.r,t,.02);mo.b.frequency.setTargetAtTime(mo.r*.5,t,.02);mo.c.frequency.setTargetAtTime(mo.r*2.01,t,.02);mo.f.frequency.setTargetAtTime(320+v*22+(gaz?260:0)+(k.turbo>0?900:0),t,.05);mo.g.gain.setTargetAtTime(S.fini?.03:.045+(gaz?.03:0)+(k.turbo>0?.02:0),t,.06);
    mo.sg.gain.setTargetAtTime(k.drift&&k.sol?.075:k.glisse>0?.04:k.tourne>0?.06:.0001,t,.04);mo.sf.frequency.setTargetAtTime(1500+v*16+(k.dn||0)*180,t,.05)};
  return X})();

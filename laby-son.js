/* Pixel Pause — Labyrinthe : les sons (pas, souffles, grognements, cris, cœur qui bat), tous fabriqués ici, au volume du site.
   PP_LABY_SON.tick(oui, peur, danger, th) à chaque image ; les autres se lancent une fois. pan : -1 à gauche, 1 à droite. */
window.PP_LABY_SON=(function(){
  'use strict';var X={},ac=null,G=null,BR=null,amb=null,bat=0,dis=null;
  function muet(){return PP.sfx.muted||PP.settings.vol<=0}
  function pret(){if(muet())return false;try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();G=ac.createGain();var co=ac.createDynamicsCompressor();co.threshold.value=-14;co.ratio.value=8;G.connect(co);co.connect(ac.destination);var n=ac.sampleRate*2,b=BR=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
      dis=new Float32Array(257);for(i=0;i<257;i++){var x=i/128-1;dis[i]=Math.tanh(x*5)}}if(ac.state==='suspended')ac.resume();G.gain.value=PP.settings.vol/100;return true}catch(e){return false}}
  function sortie(pan,v){var g=ac.createGain();g.gain.value=v;if(pan&&ac.createStereoPanner){var p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(G)}else g.connect(G);return g}
  function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d)}
  /* du bruit filtré : pas, souffle, feu… */
  function souffle(f0,f1,d,v,o){if(!pret())return;o=o||{};var t=ac.currentTime+(o.de||0),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=BR;s.loop=true;f.type=o.t||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,o.a||.01,v,d);s.connect(f);f.connect(g);g.connect(sortie(o.pan,1));s.start(t,Math.random());s.stop(t+d+.05)}
  function note(f0,f1,d,v,o){if(!pret())return;o=o||{};var t=ac.currentTime+(o.de||0),s=ac.createOscillator(),g=ac.createGain(),b=s;s.type=o.t||'sine';s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+d);if(o.dur){b=ac.createWaveShaper();b.curve=dis;s.connect(b)}if(o.vib){var l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vib;lg.gain.value=f0*.13;l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+d)}env(g,t,o.a||.01,v,d);b.connect(g);g.connect(sortie(o.pan,1));s.start(t);s.stop(t+d+.05)}
  var SOL=[[900,.05],[500,.035],[2200,.045],[800,.05],[1500,.06],[1100,.03],[700,.04],[320,.07],[1300,.04],[1700,.045]];
  X.pas=function(th,court){var s=SOL[th]||SOL[0];souffle(s[0]*(.9+Math.random()*.2),s[0]*.5,court?.1:.13,s[1]*(court?1.7:1)*2.2,{q:.8});note(105,52,.09,.05,{t:'sine'})};
  X.saut=function(){souffle(500,1100,.16,.07)};X.pose=function(){note(120,50,.12,.16);souffle(600,200,.12,.1)};
  X.piece=function(){note(988,990,.07,.1,{t:'triangle'});note(1319,1320,.2,.1,{t:'triangle',de:.06})};
  X.cle=function(){[659,880,1175,1760].forEach(function(f,i){note(f,f*1.003,.3,.1,{t:'triangle',de:i*.075})})};
  X.pile=function(){note(300,900,.16,.09,{t:'square'})};
  X.grille=function(pan){for(var i=0;i<7;i++)souffle(900,500,.1,.12,{q:5,de:i*.14,pan:pan});note(70,48,1.1,.15,{t:'sawtooth',pan:pan})};
  X.porte=function(){note(160,90,.9,.06,{t:'sawtooth',vib:7});souffle(300,1500,1.1,.07);[523,659,784].forEach(function(f,i){note(f,f,.5,.08,{t:'triangle',de:.25+i*.1})})};
  X.ferme=function(){note(95,60,.2,.25,{t:'square'});note(95,60,.2,.2,{t:'square',de:.16})};
  X.mal=function(q){if(q==='feu')souffle(700,2400,.5,.3,{q:.5});note(330,110,.24,.18,{t:'sawtooth'})};
  X.trou=function(){note(700,90,.5,.14,{t:'triangle'})};X.tele=function(){note(300,1900,.4,.12);note(310,2100,.5,.08,{t:'triangle',de:.05})};
  X.coeur=function(v){note(62,40,.14,.5*v);note(56,36,.16,.38*v,{de:.17})};
  X.grogne=function(t,v,pan){if(t==='fantome')note(420,250,1.3,.1*v,{vib:5,pan:pan,a:.3});else if(t==='ombre'){souffle(1800,500,1.2,.16*v,{q:4,pan:pan,a:.4});note(58,44,1.1,.2*v,{t:'sawtooth',pan:pan,a:.2})}else{note(92,55,.9,.24*v,{t:'sawtooth',vib:23,dur:1,pan:pan,a:.09});souffle(420,180,.8,.2*v,{q:2,pan:pan,a:.08})}};
  X.vu=function(pan){note(130,310,.5,.2,{t:'sawtooth',vib:19,dur:1,pan:pan});note(233,220,.9,.1,{t:'sawtooth',pan:pan});note(247,236,.9,.1,{t:'sawtooth'})};
  /* les petits bruits qui inquiètent */
  X.frisson=function(k,pan){if(k===0)for(var i=0;i<3;i++){note(88,46,.13,.34,{pan:pan,de:i*.42});souffle(260,120,.1,.16,{pan:pan,de:i*.42})}else if(k===1)note(210,330,1.5,.045,{t:'sawtooth',vib:9,pan:pan,a:.3});else if(k===2){for(i=0;i<5;i++)souffle(2600,3800,.16,.05,{q:7,pan:pan,de:i*.19})}else if(k===3){note(740,690,2.2,.035,{pan:pan,a:.6,vib:4});note(622,600,2.2,.03,{pan:pan,a:.6,de:.4})}else for(i=0;i<6;i++)souffle(300,160,.1,.1+.02*i,{pan:pan*(1-i/8),de:i*.3})};
  X.noir=function(){note(420,38,.9,.16,{t:'sawtooth'});souffle(3000,200,.5,.1)};
  /* le cri, avec le monstre au visage */
  X.cri=function(t){if(!pret())return;var f=t==='fantome'?620:t==='ombre'?300:210;note(f,f*2.6,.22,.34,{t:'sawtooth',dur:1,vib:34});note(f*2.5,f*1.1,1.05,.3,{t:'sawtooth',dur:1,vib:41,de:.14});note(f*3.77,f*1.7,1,.18,{t:'square',vib:29,de:.1});souffle(2400,700,1.1,.55,{q:.7});note(70,32,.9,.5)};
  /* le fond sonore */
  function coupe(){if(!amb)return;var a=amb;amb=null;try{a.g.gain.setTargetAtTime(.0001,ac.currentTime,.25);a.l.forEach(function(o){o.stop(ac.currentTime+1.2)})}catch(e){}}
  function fond(peur,th){if(!pret())return;var g=ac.createGain(),l=[];g.gain.value=.0001;g.connect(G);g.gain.setTargetAtTime(peur?.15:.06,ac.currentTime,1.6);
    (peur?[41.2,43.7,61.7]:[55,82.4]).forEach(function(f,i){var o=ac.createOscillator(),v=ac.createGain();o.type=i?'triangle':'sine';o.frequency.value=f;v.gain.value=i===2?.22:.5;o.connect(v);v.connect(g);o.start();l.push(o)});
    var s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();s.buffer=BR;s.loop=true;f.type='bandpass';f.Q.value=peur?3:.8;f.frequency.value=[220,900,620,160,180,300,260,240,520,200][th]||250;v.gain.value=th===1||th===2||th===8?.5:.3;lf.frequency.value=.11;lg.gain.value=f.frequency.value*.45;lf.connect(lg);lg.connect(f.frequency);s.connect(f);f.connect(v);v.connect(g);s.start();lf.start();l.push(s,lf);amb={g:g,l:l,k:(peur?'p':'n')+th}}
  X.tick=function(oui,peur,danger,th,dt){if(muet()&&amb)coupe();if(!oui){if(amb)coupe();return}var k=(peur?'p':'n')+th;if(!muet()&&(!amb||amb.k!==k)){coupe();fond(peur,th)}if(danger>0){bat-=dt;if(bat<=0){bat=1.25-danger*.72;X.coeur(.35+danger*.65)}}};
  X.fin=function(){coupe()};
  return X})();

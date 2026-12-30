/* Pixel Pause — Course de frappe : tout ce qui se dessine (30/12/2026).
   Image de 960 × 540. En haut 56 px pour le bandeau, puis la route (jusqu'à Y1), puis le panneau du texte.
   decor(g,nom,x,t) : 6 circuits qui défilent sur plusieurs plans. voiture(...), touche(...) : une touche de clavier, texte(...) : le texte à taper. */
window.PP_FRAPPE_D=(function(){
  'use strict';
  var U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,bo=U.bo,eo=U.eo,rr=U.rr,W=960,Y0=56,HZ=206,Y1=330,LEG=!!window.PP_LEGER,MONO='"IBM Plex Mono", ui-monospace, monospace';
  function ha(i,k){var x=Math.sin(i*127.1+(k||0)*311.7)*43758.5453;return x-Math.floor(x)}
  /* une rangée d'objets qui défile : f reçoit la position à l'écran et un numéro stable */
  function rang(d,pas,m,f){var i=Math.floor((d-m)/pas),n=i+Math.ceil((W+m*2)/pas)+1;for(;i<=n;i++)f(i*pas-d,i)}
  function tri(g,a,b,c,d,e,f,col){g.fillStyle=col;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineTo(e,f);g.closePath();g.fill()}
  function vagues(g,d,y,h,pas,col){g.fillStyle=col;g.beginPath();g.moveTo(-10,HZ+4);for(var x=-10;x<=W+10;x+=16)g.lineTo(x,y+Math.sin((x+d)/pas)*h+Math.sin((x+d)/pas*2.3+1)*h*.4);g.lineTo(W+10,HZ+4);g.fill()}
  function nuages(g,d,col){rang(d,300,120,function(x,i){var y=84+ha(i)*36,s=.7+ha(i,2)*.5;g.fillStyle=col;g.beginPath();g.arc(x,y,17*s,0,7);g.arc(x+22*s,y-9*s,20*s,0,7);g.arc(x+46*s,y,16*s,0,7);g.rect(x,y,46*s,16*s);g.fill()})}
  function sapin(g,x,y,h,c,n){tri(g,x-h*.3,y,x,y-h*.62,x+h*.3,y,c);tri(g,x-h*.24,y-h*.3,x,y-h*.84,x+h*.24,y-h*.3,c);tri(g,x-h*.17,y-h*.56,x,y-h,x+h*.17,y-h*.56,n||c)}
  function palmier(g,x,y,h,t){g.strokeStyle='#8a5a34';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4,y-h*.6,x+16,y-h);g.stroke();g.strokeStyle='#2c8f55';g.lineWidth=8;for(var k=0;k<5;k++){var a=-Math.PI+k*Math.PI/4+Math.sin(t*1.3+x*.01)*.05;g.beginPath();g.moveTo(x+16,y-h);g.quadraticCurveTo(x+16+Math.cos(a)*24,y-h+Math.sin(a)*24-8,x+16+Math.cos(a)*42,y-h+Math.sin(a)*22+12);g.stroke()}}
  var DEC={
    ville:{h:'#a8dcf0',n:'La ville',c:'#2b6fb8',sol:'#a9c79a',route:'#4a4a50',l:'#f1ece2',f:function(g,x,t){fond(g,'#a8dcf0','#e6f4ee');circ(g,790,104,26,'#ffe28a');nuages(g,x*.06+t*5,'#ffffff');
      rang(x*.14,74,90,function(p,i){var h=48+ha(i)*62;g.fillStyle='#a9c6d8';g.fillRect(p,HZ-h,66,h)});
      rang(x*.34,118,130,function(p,i){var h=44+ha(i,3)*58,w=84+ha(i,4)*24;g.fillStyle=['#e08a6a','#e9c46a','#7fb7a6','#d9d0c0','#8fa5cc'][Math.floor(ha(i,5)*5)];g.fillRect(p,HZ-h,w,h);g.fillStyle='rgba(20,18,16,.16)';g.fillRect(p,HZ-h,w,6);g.fillStyle='rgba(255,255,255,.62)';for(var a=0;a<4;a++)for(var b=0;b<3;b++)if(HZ-h+16+b*22<HZ-14)g.fillRect(p+11+a*(w-18)/4,HZ-h+16+b*22,11,12)})},
      bord:function(g,x){rang(x,250,40,function(p,i){if(i%2){circ(g,p,HZ-28,19,'#5aa05a');circ(g,p+13,HZ-18,14,'#4d9150');g.fillStyle='#7a5638';g.fillRect(p+1,HZ-14,6,20)}else{g.fillStyle='#3a3f48';g.fillRect(p,HZ-62,5,68);g.fillRect(p,HZ-62,28,5);box(g,p+18,HZ-60,17,7,3,'#ffe9a0')}})}},
    plage:{h:'#7fd0ee',n:'La plage',c:'#0d8f98',sol:'#f0d79a',route:'#5a5a60',l:'#fff6e0',f:function(g,x,t){fond(g,'#7fd0ee','#fff0cf');circ(g,700,112,32,'#fff1a8');nuages(g,x*.05+t*4,'rgba(255,255,255,.9)');g.fillStyle='#2ba3c4';g.fillRect(0,150,W,HZ-150);
      g.fillStyle='rgba(255,255,255,.55)';for(var k=0;k<4;k++)rang(x*(.08+k*.04)+t*(6+k*4),150,60,function(p,i){g.fillRect(p+ha(i,k)*70,158+k*12,34+k*8,2.5)});
      rang(x*.09+t*7,620,80,function(p){tri(g,p,152,p+22,108,p+22,152,'#fff');tri(g,p+26,152,p+26,116,p+44,152,'#e2361b');g.fillStyle='#8a5a34';g.beginPath();g.moveTo(p-6,154);g.lineTo(p+54,154);g.lineTo(p+42,165);g.lineTo(p+6,165);g.fill()})},
      bord:function(g,x,t){rang(x,310,60,function(p,i){if(i%2)palmier(g,p,HZ+6,82+ha(i)*18,t);else{g.fillStyle='#fff';g.fillRect(p-1.5,HZ-38,4,44);g.fillStyle=['#e2361b','#f3c623','#2f7fe0'][Math.abs(i)%3];g.beginPath();g.arc(p,HZ-30,30,Math.PI,0);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.moveTo(p,HZ-60);g.quadraticCurveTo(p-12,HZ-50,p-11,HZ-30);g.lineTo(p+11,HZ-30);g.quadraticCurveTo(p+12,HZ-50,p,HZ-60);g.fill()}})}},
    foret:{h:'#bfe6dc',n:'La forêt',c:'#1f9d5a',sol:'#8cc06a',route:'#54504a',l:'#f1ece2',f:function(g,x,t){fond(g,'#bfe6dc','#f2f6d8');nuages(g,x*.05+t*4,'rgba(255,255,255,.85)');vagues(g,x*.1,146,16,130,'#a8d3a0');vagues(g,x*.2,168,12,90,'#86bf80');rang(x*.34,46,40,function(p,i){sapin(g,p+ha(i)*20,HZ+4,52+ha(i,2)*34,'#4f9a62')})},
      bord:function(g,x){rang(x,170,60,function(p,i){if(i%4===0){g.fillStyle='#7a5638';g.fillRect(p-3,HZ-14,40,6);g.fillRect(p,HZ-22,5,28);g.fillRect(p+28,HZ-22,5,28)}else sapin(g,p+ha(i)*50,HZ+7,92+ha(i,3)*30,'#26774a','#318a57')})}},
    desert:{h:'#ffb27a',n:'Le désert',c:'#b8690c',sol:'#e6a765',route:'#5c4c44',l:'#ffe9c4',f:function(g,x,t){fond(g,'#ffb27a','#ffe6b0');circ(g,250,128,38,'#fff2c4');rang(x*.09,330,170,function(p,i){var h=54+ha(i)*36;g.fillStyle='#d98455';g.beginPath();g.moveTo(p,HZ);g.lineTo(p+24,HZ-h);g.lineTo(p+118+ha(i,2)*40,HZ-h);g.lineTo(p+172,HZ);g.fill();g.fillStyle='rgba(255,226,170,.35)';g.fillRect(p+20,HZ-h+12,108,6)});vagues(g,x*.24,178,9,110,'#dd9655');vagues(g,x*.4,190,6,70,'#e09f5c')},
      bord:function(g,x){rang(x,270,50,function(p,i){if(i%3===0){g.fillStyle='#b9764a';g.beginPath();g.ellipse(p,HZ+2,30,17,0,Math.PI,0);g.fill()}else{g.strokeStyle='#3f8a55';g.lineCap='round';g.lineWidth=13;g.beginPath();g.moveTo(p,HZ+2);g.lineTo(p,HZ-54);g.stroke();g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(p,HZ-18);g.lineTo(p-18,HZ-18);g.lineTo(p-18,HZ-36);g.moveTo(p,HZ-26);g.lineTo(p+17,HZ-26);g.lineTo(p+17,HZ-46);g.stroke()}})}},
    neige:{h:'#9cc4e4',n:'La montagne',c:'#5a74a8',sol:'#eef4f8',route:'#5b6470',l:'#ffffff',f:function(g,x,t){fond(g,'#9cc4e4','#e8f3f8');rang(x*.08,210,190,function(p,i){var h=74+ha(i)*34,y=HZ+4;tri(g,p,y,p+130,y-h,p+260,y,'#7f9cc0');tri(g,p+130-h*.42,y-h*.68,p+130,y-h,p+130+h*.42,y-h*.68,'#fff')});vagues(g,x*.22,182,10,100,'#d3e2ee');rang(x*.36,84,40,function(p,i){sapin(g,p+ha(i)*40,HZ+4,40+ha(i,2)*24,'#5d8b86','#eef6fa')})},
      bord:function(g,x,t){rang(x,230,60,function(p,i){sapin(g,p,HZ+8,82+ha(i)*26,'#3b706a','#fff')});if(!LEG){g.fillStyle='#fff';for(var k=0;k<46;k++){var y=(ha(k)*280+t*(32+ha(k,2)*36))%274,px=((ha(k,3)*W-x*.7-t*20)%W+W)%W;g.beginPath();g.arc(px,Y0+y,1.6+ha(k,4)*2,0,7);g.fill()}}}},
    nuit:{h:'#12122b',n:'La nuit',c:'#8a4bd8',sol:'#26244a',route:'#1b1a30',l:'#f3c623',f:function(g,x,t){fond(g,'#12122b','#3a2358');for(var k=0;k<40;k++){g.globalAlpha=.4+.5*Math.abs(Math.sin(t*1.4+k));g.fillStyle='#fff';g.fillRect(ha(k)*W,Y0+4+ha(k,2)*90,2,2)}g.globalAlpha=1;circ(g,770,100,22,'#f6eecb');circ(g,779,94,19,'#1c1836');
      rang(x*.12,64,90,function(p,i){var h=40+ha(i)*56;g.fillStyle='#221f45';g.fillRect(p,HZ-h,58,h)});
      rang(x*.32,104,120,function(p,i){var h=50+ha(i,3)*62,w=80,c=['#ff5fa2','#3fe0ff','#f3c623','#8a6bff'][Math.floor(ha(i,5)*4)];g.fillStyle='#17152f';g.fillRect(p,HZ-h,w,h);g.fillStyle=c;g.fillRect(p,HZ-h,w,3);g.globalAlpha=.75;for(var a=0;a<4;a++)for(var b=0;b<4;b++)if(ha(i*17+a,b+6)>.45&&HZ-h+14+b*18<HZ-10)g.fillRect(p+10+a*17,HZ-h+14+b*18,9,8);g.globalAlpha=1})},
      bord:function(g,x){rang(x,220,60,function(p,i){var c=i%2?'#3fe0ff':'#ff5fa2';g.fillStyle='#4a4678';g.fillRect(p,HZ-58,5,64);circ(g,p+2.5,HZ-60,22,i%2?'rgba(63,224,255,.16)':'rgba(255,95,162,.16)');circ(g,p+2.5,HZ-60,8,c)})}}};
  function fond(g,a,b){var k=g.createLinearGradient(0,Y0,0,HZ);k.addColorStop(0,a);k.addColorStop(1,b);g.fillStyle=k;g.fillRect(0,Y0,W,HZ-Y0+6)}
  function decor(g,n,x,t,bas){var D=DEC[n];bas=bas||Y1;D.f(g,x,t);g.fillStyle=D.sol;g.fillRect(0,HZ,W,bas-HZ);D.bord(g,x,t);g.fillStyle=D.sol;g.fillRect(0,HZ+6,W,8);
    g.fillStyle=D.route;g.fillRect(0,HZ+14,W,bas-HZ-14);g.fillStyle=D.l;g.fillRect(0,HZ+14,W,3)}
  /* pointillés entre les couloirs */
  function pistes(g,n,x,D0,h,nb){g.fillStyle=DEC[n].l;g.globalAlpha=.5;for(var k=1;k<nb;k++)rang(x,90,50,function(p){g.fillRect(p,D0+k*h-1,42,2.5)});g.globalAlpha=1}
  /* ligne à damier (départ, arrivée) */
  function damier(g,x,y,h){if(x<-40||x>W+10)return;for(var i=0;i<3;i++)for(var j=0;j*9<h;j++){g.fillStyle=(i+j)%2?'#141210':'#fff';g.fillRect(x+i*9,y+j*9,9,Math.min(9,h-j*9))}}
  function portique(g,x,txt,c){if(x<-140||x>W+140)return;g.fillStyle='#141210';g.fillRect(x-4,96,8,126);g.fillRect(x+96,96,8,126);box(g,x-14,84,128,34,5,c);lab(g,txt,x+50,102,18,'#fff','center',112)}

  /* une voiture, roues posées en y. o : roue (angle), v (0 à 1), flamme, fan (fantôme), fumee, tete (angle si accident) */
  function voiture(g,x,y,s,c,o,t){o=o||{};g.save();g.translate(x,y);g.scale(s,s);if(o.fan)g.globalAlpha*=.45;var k,v=o.v||0,b=v>.03?Math.sin(t*34+x)*.8:0;
    g.fillStyle='rgba(20,18,16,.24)';g.beginPath();g.ellipse(0,1,48,6,0,0,7);g.fill();if(o.tete){g.translate(0,-18);g.rotate(o.tete);g.translate(0,18)}
    if(o.flamme){var q=18+Math.sin(t*50)*6+o.flamme*14;tri(g,-44,-19,-46-q*1.5,-13,-44,-7,'#f07a1a');tri(g,-44,-17,-46-q*.8,-13,-44,-9,'#ffe28a')}
    g.save();g.translate(0,b);g.rotate(-(o.ac||0)*.07);
    g.fillStyle='rgba(20,18,16,.9)';box(g,-49,-37,14,5,2,'#141210');g.fillRect(-45,-34,4,9);
    g.fillStyle=c;g.beginPath();g.moveTo(-46,-9);g.lineTo(-46,-20);g.quadraticCurveTo(-45,-26,-37,-27);g.lineTo(-25,-28);g.quadraticCurveTo(-16,-42,-6,-42);g.lineTo(9,-42);g.quadraticCurveTo(18,-41,25,-28);g.lineTo(38,-25);g.quadraticCurveTo(48,-22,48,-12);g.lineTo(48,-9);g.quadraticCurveTo(47,-6,43,-6);g.lineTo(-42,-6);g.quadraticCurveTo(-46,-6,-46,-9);g.fill();
    g.fillStyle='rgba(20,18,16,.18)';g.beginPath();g.moveTo(-46,-13);g.lineTo(48,-13);g.lineTo(48,-9);g.quadraticCurveTo(47,-6,43,-6);g.lineTo(-42,-6);g.quadraticCurveTo(-46,-6,-46,-9);g.fill();
    g.fillStyle='#d8f0fa';g.beginPath();g.moveTo(-18,-28);g.quadraticCurveTo(-12,-37,-5,-37);g.lineTo(0,-37);g.lineTo(0,-28);g.fill();g.beginPath();g.moveTo(4,-37);g.lineTo(8,-37);g.quadraticCurveTo(14,-36,18,-28);g.lineTo(4,-28);g.fill();
    g.fillStyle='rgba(255,255,255,.85)';g.fillRect(-40,-22,79,3);circ(g,2,-18,7.5,'#fff');if(o.num)lab(g,o.num,2,-17.5,11,'#141210');
    box(g,43,-20,5,6,2,'#fff1a8');box(g,-47,-20,4,6,1.5,'#ff5a3a');g.restore();
    [-26,27].forEach(function(w){circ(g,w,-8,10,'#141210');circ(g,w,-8,5,'#d9d3c6');g.strokeStyle='#6a6358';g.lineWidth=1.8;g.beginPath();for(k=0;k<2;k++){var a=(o.roue||0)+k*Math.PI/2;g.moveTo(w+Math.cos(a)*5,-8+Math.sin(a)*5);g.lineTo(w-Math.cos(a)*5,-8-Math.sin(a)*5)}g.stroke()});
    if(v>.25&&!o.fan){g.strokeStyle='rgba(255,255,255,'+Math.min(.6,v*.6)+')';g.lineWidth=2.5;g.lineCap='round';g.beginPath();for(k=0;k<3;k++){var z=(t*3.2+k*.33)%1;g.moveTo(-58-z*40,-30+k*11);g.lineTo(-58-z*40-24*v,-30+k*11)}g.stroke()}
    g.restore()}
  /* cote : 1 = à droite de x, -1 = à gauche, sinon centrée */
  function pilule(g,n,x,y,c,z,cote){z=z||14;g.font='600 '+z+'px "Inter Tight", system-ui, sans-serif';n=String(n).slice(0,14);var w=g.measureText(n).width+16;if(cote)x+=cote*w/2;box(g,x-w/2,y-z*.82,w,z*1.64,6,c);lab(g,n,x,y+.5,z,'#fff')}

  /* une touche de clavier : k = 0 levée à 1 enfoncée */
  function touche(g,ch,x,y,s,k,c,ct,z){var e=s*.11,p=e*cl(k),q=s*.17;box(g,x-s/2,y-s/2+e*.7,s,s,q,c==='#fff'?'#c9bfae':'rgba(20,18,16,.32)');if(c!=='#fff'){rr(g,x-s/2,y-s/2+e*.7,s,s,q);g.fillStyle=c;g.globalAlpha*=.55;g.fill();g.globalAlpha/=.55}
    box(g,x-s/2,y-s/2-e*.3+p,s,s,q,c);if(ch)lettre(g,ch,x,y-e*.3+p,z||s*.6,ct||CO.K)}
  /* l'espace : une petite barre recourbée (le caractère n'existe pas dans toutes les polices) */
  function espace(g,x,y,z,c){g.strokeStyle=c;g.lineWidth=Math.max(2,z*.08);g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-z*.17,y+z*.12);g.lineTo(x-z*.17,y+z*.26);g.lineTo(x+z*.17,y+z*.26);g.lineTo(x+z*.17,y+z*.12);g.stroke()}
  function lettre(g,ch,x,y,z,c){if(ch===' ')return espace(g,x,y,z,c);g.font='600 '+z+'px '+MONO;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(ch,x,y+z*.33)}

  /* ---------- le texte à taper ---------- */
  function mise(s,z,larg){var k=s.txt.length+'|'+z;if(s.lay===k)return;s.lay=k;var cw=z*.6,max=Math.floor(larg/cw),pos=[],x=0,y=0,i=0;
    s.txt.split(' ').forEach(function(m){if(x+m.length>max&&x>0){x=0;y++}for(var q=0;q<m.length;q++)pos[i++]=[x++*cw,y];pos[i++]=[x++*cw,y]});s.pos=pos;s.lig=y+1;s.cw=cw;s.LH=z*1.42}
  /* s : txt, i (lettres justes), pos ; animations : s.cx, s.cy (curseur), s.sc (défilement), s.tk (moment de chaque lettre), s.bad */
  function texte(g,s,dt,t,o){var y0=o.y,h=540-y0,z=o.z||36,X=46;mise(s,z,W-X*2);var vis=Math.max(1,Math.min(s.lig,Math.floor((h-20)/s.LH))),P=s.pos[Math.min(s.i,s.txt.length)]||s.pos[s.pos.length-1],k=1-Math.exp(-dt*40);
    var tsc=Math.max(0,Math.min(s.lig-vis,P[1]-(vis>1?1:0)));if(s.sc==null){s.sc=tsc;s.cx=P[0];s.cy=P[1]}s.sc+=(tsc-s.sc)*(1-Math.exp(-dt*10));if(Math.abs(P[1]-s.cy)>.6&&Math.abs(P[0]-s.cx)>200){s.cx=P[0]-14;s.cy=P[1]}s.cx+=(P[0]-s.cx)*k;s.cy+=(P[1]-s.cy)*k;
    g.fillStyle=CO.P;g.fillRect(0,y0,W,h);g.fillStyle=o.c||CO.R;g.fillRect(0,y0,W,4);
    var Y=y0+4+(h-4-vis*s.LH)/2+s.LH/2,br=s.bad>0?Math.sin(t*70)*5*cl(s.bad/.28):0;g.save();g.beginPath();g.rect(0,y0+4,W,h-4);g.clip();
    /* le mot en cours, sur une plaque blanche */
    if(s.i<s.txt.length){var a=s.i,b=s.i;while(a>0&&s.txt[a-1]!==' ')a--;while(b<s.txt.length&&s.txt[b]!==' ')b++;if(b>a){var pa=s.pos[a],tx=pa[0],tw=(b-a)*s.cw;if(s.mx==null||s.my!==pa[1]){s.mx=tx;s.mw=tw;s.my=pa[1]}s.mx+=(tx-s.mx)*k*.7;s.mw+=(tw-s.mw)*k*.7;box(g,X+s.mx-9,Y+(pa[1]-s.sc)*s.LH-z*.66,s.mw+18,z*1.32,8,'#fff')}
      box(g,X+s.cx-2+br,Y+(s.cy-s.sc)*s.LH-z*.58,s.cw+4,z*1.16,6,s.bad>0?CO.R:s.cb||CO.K)}
    g.font='600 '+z+'px '+MONO;g.textAlign='left';g.textBaseline='alphabetic';
    var i0=Math.max(0,s.i-260);for(var i=i0;i<s.txt.length;i++){var p=s.pos[i],l=p[1]-s.sc;if(l<-.7)continue;if(l>vis-.3)break;var ch=s.txt[i],x=X+p[0],y=Y+l*s.LH+z*.33;if(ch===' '&&i!==s.i)continue;
      if(i<s.i){var u=cl((s.tn-(s.tk[i]||-9))/.2);g.fillStyle='#1b8a4e';g.fillText(ch,x,y-(1-u)*u*22)}
      else if(i===s.i){g.fillStyle='#fff';if(ch===' ')espace(g,x+br+s.cw/2,y-z*.33,z,'#fff');else g.fillText(ch,x+br,y)}else{g.fillStyle='#857b6c';g.fillText(ch,x,y)}}
    g.restore()}

  return {decor:decor,pistes:pistes,damier:damier,portique:portique,voiture:voiture,pilule:pilule,touche:touche,lettre:lettre,texte:texte,DEC:DEC,ha:ha,tri:tri,Y1:Y1,HZ:HZ,MONO:MONO};
})();

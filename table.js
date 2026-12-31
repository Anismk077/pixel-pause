/* Pixel Pause — ce que Mot mystère, Mots mêlés, Le compte est bon et Yams ont en commun (31/12/2026), par-dessus terrain.js et grilles.js :
   les boutons dessinés dans l'image, le fond avec ses grands signes, le chrono, la liste des joueurs d'un salon, les records par difficulté.
   Un jeu dessine ses boutons à chaque image avec bouton(p, g, clé, …) ; sous(p, x, y) dit ensuite quel bouton est touché. */
window.PP_TABLE=(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,cl=U.cl,net=PP.net,K='#141210',CR='#f1ece2',N='#1b1815';
  /* fond uni, avec de grands signes très clairs qui montent doucement */
  function fond(g,W,H,c,t,l){g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.07)';g.textAlign='center';g.textBaseline='middle';
    for(var i=0;i<11;i++){var z=60+i*47%90,k=(i*.231+t*(.007+i%4*.003))%1;g.font='400 '+z+'px Anton, Impact, sans-serif';g.save();g.translate((i*223+70)%(W+60)-30,H+z-k*(H+z*2));g.rotate((i%5-2)*.13);g.fillText(l[i%l.length],0,0);g.restore()}}
  /* o : c couleur, tc couleur du texte, z taille, off éteint, sel choisi, gros (Anton), r coins, ico(g,x,y) */
  function bouton(p,g,k,x,y,w,h,s,o){o=o||{};if(!p.nu&&!o.off)p.bt.push([k,x,y,w,h]);var dn=p.app===k&&p.h-p.appT<.13,hv=p.vu===k&&!o.off,r=o.r==null?10:o.r,c=o.c||CR,d=dn?4:0;
    if(!o.off&&!dn)box(g,x,y+4,w,h,r,'rgba(0,0,0,.3)');g.globalAlpha=o.off?.38:1;if(o.sel)box(g,x-4,y-4+d,w+8,h+8,r+4,'#fff');box(g,x,y+d,w,h,r,c);if(hv&&!dn)box(g,x,y+d,w,h,r,'rgba(255,255,255,.18)');
    if(o.ico)o.ico(g,x+w/2,y+h/2+d);if(s!=null&&s!=='')(o.gros?big:lab)(g,s,x+w/2,y+h/2+d+(o.gros?0:1),o.z||19,o.tc||K,o.gros?w-12:'center',o.gros?'center':w-14);g.globalAlpha=1}
  function sous(p,x,y,m){m=m||0;for(var i=p.bt.length-1;i>=0;i--){var b=p.bt[i];if(x>=b[1]-m&&x<=b[1]+b[3]+m&&y>=b[2]-m&&y<=b[2]+b[4]+m)return b[0]}return null}
  function appuie(p,k){p.app=k;p.appT=p.h}
  /* une ligne « il reste 12 s » : la barre sous le bandeau */
  function barre(p,g,W,k){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,56,W,8);g.fillStyle=k<.25?CO.R:CO.Y;g.fillRect(0,56,W*cl(k),8)}
  function tic(p,reste){var b=Math.ceil(reste);if(p.live&&p.ph==='jeu'&&b<=5&&b>0&&b!==p.bp)PP.sfx.play('tick');p.bp=b}
  function mots(p,s,c){T.dit(p,s,c)}
  /* un panneau sombre */
  function pan(g,x,y,w,h){box(g,x,y,w,h,14,N)}
  /* les joueurs d'un salon ; val(etat, id) → [texte, fini] ; en ligne au-dessus de la partie sur un téléphone vertical */
  function joueurs(p,g,x,y,w,h,val,ids){var l=(ids||p.ids||[]).slice(0,8),n=l.length,co=h<120?Math.min(4,n):n>4?2:1,li=Math.ceil(n/co),cw=(w-(co-1)*8)/co,ch=Math.min(44,(h-(li-1)*6)/li);
    l.forEach(function(id,i){var s=p.ps[id]||{},v=val(s,id),X=x+(i%co)*(cw+8),Y=y+Math.floor(i/co)*(ch+6),moi=id===net.me.id;g.globalAlpha=s.x?.4:1;box(g,X,Y,cw,ch,8,moi?'#3a342c':N);g.fillStyle=Q.couleur(id);g.fillRect(X,Y+6,5,ch-12);var z=Math.min(17,ch*.44);lab(g,nomDe(p,id),X+14,Y+ch/2+1,z,'#fff','left',cw-24-(v[0]===''?0:Math.min(74,cw*.42)));if(v[0]!=='')big(g,v[0],X+cw-9,Y+ch/2,Math.min(22,ch*.56),v[1]?CO.Y:'#fff',Math.min(66,cw*.4),'right');g.globalAlpha=1})}
  function nomDe(p,id){return p.noms&&p.noms[id]||'?'}
  /* « Facile » garde la clé d'avant, les autres ajoutent -mid, -hard, -exp */
  function cle(k,D){return D.id==='easy'?k:k+'-'+D.id}
  /* phrases de fin : pluriel */
  function pl(n,a,b){return n+' '+(n>1?b||a+'s':a)}
  function hal(g,s,x,y,z,c,al,mw){lab(g,s,x,y,z,c||'#d8d0c1',al,mw)}
  /* souris et clavier communs : d.clic(p, clé), d.tape(p, code, e) */
  function pointe(clic){return function(p,t,x,y,e){if(t==='move'){p.mx=x;p.my=y;p.vu=e.pointerType==='touch'?null:sous(p,x,y);return}if(t==='down'&&!e.button){var k=sous(p,x,y,e.pointerType==='touch'?3:0);if(k!=null){appuie(p,k);clic(p,k)}}}}
  return {fond:fond,bouton:bouton,sous:sous,appuie:appuie,barre:barre,tic:tic,dit:mots,pan:pan,joueurs:joueurs,nomDe:nomDe,cle:cle,pl:pl,hal:hal,pointe:pointe,K:K,CR:CR,N:N,
    DUO:['#e2361b','#2f7fe0','#1f9d5a','#c98a00']};
})();

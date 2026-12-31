/* Pixel Pause — ce que Envol, Serpents, Traversée, Bûche, Bouclier et Billard ont en commun (31/12/2026), par-dessus terrain.js :
   les records par difficulté, la fin d'une partie rapide, les têtes des persos et les autres joueurs d'un salon qu'on voit en transparence.

   PP_ACTION.scores(o) : o = {id, nom, dif, u: {clé: [un, plusieurs, petit = mieux]}}
     → cle(k,d), val(k,d), rec(k,d) (« 12 cheminées »), carte(k,d) (« Record : … »), note(C,k,d,v), fin(C,p,k,d,v,stats,v0) → l'écran de fin */
window.PP_ACTION=(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,lab=U.lab,box=U.box,net=PP.net;
  function dit(v,u){return v+' '+(v>1?u[1]:u[0])}
  function scores(o){
    function cle(k,d){return k+(d?'-'+o.dif[d].id:'')}
    function val(k,d){return PP.store('ag-'+o.id+'-'+cle(k,d))||0}
    function rec(k,d){var v=val(k,d);return v?dit(v,o.u[k]):''}
    return {cle:cle,val:val,rec:rec,carte:function(k,d){var r=rec(k,d);return r?'Record : '+r:''},mini:function(k,d){var r=rec(k,d);return r?'Record : '+r:'Pas encore joué'},
      fin:function(C,k,d,v,st,bien,rate){var nb=v>0&&!rate&&C.best(cle(k,d),v,!!o.u[k][2]);if(nb)Q.gagne(2+d*2,'record à '+o.nom);return {t:rate||dit(v,o.u[k])+' !',h:(st&&st.length?Q.stats(st):'')+Q.record(nb,rec(k,d)||'—'),ok:!!nb,v:!!bien}},
      /* fin d'un match contre un robot */
      match:function(C,k,d,p,st){var v=T.victoire(C,k,o.dif[d],d,p.ok,o.nom);return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats(st.concat([v])),b:'Revanche',ok:p.ok,v:p.ok}}}}

  /* ---------- les têtes ---------- */
  var F={},HAZ=[];
  function moi(){try{return PP.perso.get()}catch(e){return null}}
  function tete(a){if(!a||!PP.perso||!PP.perso.portraitLent)return null;var k=JSON.stringify(a);if(!(k in F))try{F[k]=PP.perso.portraitLent(a,72)}catch(e){F[k]=null}return F[k]}
  function hasard(i){if(HAZ[i])return HAZ[i];var O=PP.perso&&PP.perso.OPT,a={};if(!O)return null;Object.keys(O).forEach(function(k){a[k]=O[k][Math.floor(Math.random()*O[k].length)]});a.back='aucun';if(i%2)a.acc='aucun';return HAZ[i]=a}
  function duJoueur(id){if(id===net.me.id)return moi();var p=(net.players||[]).filter(function(q){return q.id===id})[0];return p&&p.av||hasard(Math.max(0,net.slot(id))+20)}
  function visage(g,a,x,y,r,bord){var f=tete(a);g.save();U.circ(g,x,y,r+2.5,bord||'#141210');U.circ(g,x,y,r,a&&a.skin||'#d9a07a');g.clip();if(f)g.drawImage(f,x-r*1.25,y-r*1.18,r*2.5,r*2.5);g.restore()}
  function nom(g,s,x,y,c,z){z=z||14;g.font='700 '+z+'px "Inter Tight", system-ui, sans-serif';var w=g.measureText(s).width+12;box(g,x-w/2,y-z*.72,w,z*1.44,6,c||'rgba(20,18,16,.8)');lab(g,s,x,y+1,z,'#fff')}

  /* ---------- les autres joueurs du salon, chacun jouant chez soi : u et y arrivent 4 fois par seconde, on glisse entre deux ---------- */
  function autres(p){return p.salon?Object.keys(p.ps||{}).filter(function(i){return i!==net.me.id}):[]}
  function glisse(p,dt,k){var G=p.gh=p.gh||{};autres(p).forEach(function(i){var s=p.ps[i],q=G[i];if(s.u==null)return;if(!q||Math.abs(q.u-s.u)>(k||900)){G[i]={u:s.u,y:s.y,vu:0,lu:s.u,ly:s.y,t:0};return}
      if(q.src!==s){if(q.src&&q.t>.05){q.vu=(s.u-q.lu)/q.t;q.vy=(s.y-q.ly)/q.t}q.src=s;q.lu=s.u;q.ly=s.y;q.t=0}q.t+=dt;var a=p.fixe?0:Math.min(q.t,.3),z=Math.min(1,dt*9);q.u+=(s.u+(q.vu||0)*a-q.u)*z;q.y+=(s.y-q.y)*z});return G}
  /* le classement en direct, à droite ou sous le bandeau : l = [[id, valeur, sorti]] */
  function tableau(g,p,W,H,l){if(!p.salon||l.length<2)return;l.sort(function(a,b){return (b[1]||0)-(a[1]||0)});var v=H>W,n=Math.min(l.length,v?4:8),i,w=v?(W-20)/n:168;for(i=0;i<n;i++){var e=l[i],x=v?10+i*w:W-w-10,y=v?T.HB+8:T.HB+10+i*31,nm=(p.ps[e[0]]||{}).n||PP.net.me.name||'Toi';g.globalAlpha=e[2]?.55:1;box(g,x,y,w-(v?6:0),28,7,e[0]===net.me.id?'rgba(20,18,16,.95)':'rgba(20,18,16,.72)');box(g,x+5,y+8,12,12,3,Q.couleur(e[0]));lab(g,nm,x+24,y+15,14,'#fff','left',w-(v?66:76));U.big(g,e[1]||0,x+w-(v?16:10),y+14,18,PP_REFLEX.c.Y,40,'right')}g.globalAlpha=1}
  function borne(v,a,b){v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):0}
  return {scores:scores,dit:dit,moi:moi,tete:tete,hasard:hasard,duJoueur:duJoueur,visage:visage,nom:nom,autres:autres,glisse:glisse,tableau:tableau,borne:borne};
})();

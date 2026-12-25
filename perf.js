/* Pixel Pause — fluidité automatique pour tous les jeux 3D.
   Chaque rendu 3D mesure ses images par seconde. Si l'appareil rame (moins de 38 i/s, 48 sur téléphone), la résolution du rendu baisse
   petit à petit (jusqu'à 50 %). Si ça va bien (plus de 56 i/s), elle remonte. Si ça rame encore à fond, les ombres
   sont coupées. En « Qualité : Haute » rien ne change, en « Basse » la résolution reste à 60 % sans ombres.
   Téléphone, tablette et console (PP_LEGER) : image de 1280 px de large au plus (en Auto), ombres recalculées une image sur deux,
   objets immobiles dessinés par lots (lots.js), persos allégés (perso.js). */
(function(){
  'use strict';
  window.PP_LEGER=/PixelPauseApp/.test(navigator.userAgent)||/[?&]lite=1/.test(location.search)||(navigator.maxTouchPoints>0&&!!window.matchMedia&&matchMedia('(pointer:coarse)').matches);
  if(!window.THREE||!THREE.WebGLRenderer)return;
  var MOB=window.PP_LEGER;
  function q(){return (window.PP&&PP.settings&&PP.settings.q)||'auto'}
  /* v-tri : rendu net en plein écran. Quand la toile est affichée bien plus grande que sa taille de rendu
     (un 960×540 étiré en plein écran, par exemple), la résolution monte pour suivre l'écran
     (plafond : 1920 px de large en Auto, 2560 en Haute). Revenu en petit, on reprend la résolution du jeu. */
  var V2=new THREE.Vector2();
  function fitRes(r,st){var cv=r.domElement;if(!cv||!cv.isConnected)return;var cw=cv.clientWidth;if(!cw)return;r.getSize(V2);if(!V2.x)return;
    if(st.gr==null){st.gr=r.getPixelRatio();st.fb=st.gr}
    var stretched=cw>V2.x*1.1,dpr=window.devicePixelRatio||1,cap=(q()==='haute'?2560:MOB?1280:1920)/V2.x;
    var want=stretched?Math.max(st.gr,Math.min(cap,Math.round(cw*dpr/V2.x*4)/4)):st.gr;
    /* sur téléphone la définition de départ est aussi plafonnée : l'œil ne voit pas la différence, la carte graphique si */
    if(MOB&&q()!=='haute')want=Math.min(want,Math.max(1,cap));
    if(Math.abs(want-st.fb)<.01)return;st.fb=want;st.base=want;st.set=want*st.scale;r.setPixelRatio(st.set)}
  function wrap(r){
    var orig=r.render,st={n:0,t0:performance.now(),last:0,scale:1,set:null,base:1,low:0,warm:1,bien:0};r.__pp=st;
    /* pas d'attente de vérification à chaque nouveau programme de dessin : c'était un à-coup à chaque nouvel objet */
    if(r.debug)r.debug.checkShaderErrors=false;
    function dessine(scene,cam){
      var L=window.PPLots,sm=r.shadowMap,om=MOB&&q()!=='haute'&&sm&&sm.enabled&&sm.autoUpdate&&!sm.needsUpdate&&scene&&scene.isScene;
      if(!L||!scene||!scene.isScene)return orig.call(r,scene,cam);
      L.avant(r,scene,cam,q()!=='haute'&&(MOB||st.lent));
      if(om){scene.__om=(scene.__om||0)+1;if(scene.__om>4&&scene.__om%2){sm.autoUpdate=false}}
      try{return orig.call(r,scene,cam)}finally{if(om)sm.autoUpdate=true;L.apres(scene)}
    }
    r.render=function(scene,cam){
      if(r.__ppSkip)return dessine(scene,cam);
      var now=performance.now();
      if(now-(st.fitT||0)>400){st.fitT=now;try{fitRes(r,st)}catch(e){}}
      /* plusieurs rendus dans la même image (écran partagé, arme en main) ne comptent qu'une fois */
      if(now-st.last>4){st.n++;st.last=now}
      var el=now-st.t0;
      if(el>(MOB?1200:2000)){
        var fps=st.n*1000/el,mode=q();st.n=0;st.t0=now;
        /* onglet caché ou chargement : on ignore cette mesure */
        if(el>4000||st.warm)st.warm=0;
        else{
          var pr=r.getPixelRatio();
          /* le jeu a lui-même changé la résolution (redimensionnement) : on repart de sa valeur */
          if(st.set===null||Math.abs(pr-st.set)>.01){st.base=pr;st.set=pr*st.scale;if(st.scale!==1)r.setPixelRatio(st.set)}
          var target=st.scale;
          if(mode==='basse')target=.6;
          else if(mode==='haute'||window.PP_FIXE)target=1;
          else if(fps<(MOB?48:38)){st.lent=true;if(st.monte)st.max=Math.max(.5,st.scale-.1);st.monte=0;st.bien=0;target=Math.max(.5,st.scale-(fps<30?.25:.15))}
          /* on ne remonte qu'après plusieurs bonnes mesures, et jamais au-dessus d'un niveau qui a déjà ramé : la netteté ne fait pas le yoyo */
          else if(fps>56&&++st.bien>=(MOB?5:1)&&st.scale<(st.max||1)){st.bien=0;st.monte=1;target=Math.min(st.max||1,st.scale+.1)}
          if(Math.abs(target-st.scale)>.001){st.scale=target;st.set=st.base*target;r.setPixelRatio(st.set)}
          if(mode!=='haute'&&!window.PP_FIXE&&r.shadowMap&&r.shadowMap.enabled&&(mode==='basse'||(fps<(MOB?34:24)&&st.scale<=.55))){
            st.low++;
            if(st.low>=2||mode==='basse'){r.shadowMap.enabled=false;if(scene&&scene.traverse)scene.traverse(function(o){if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){m.needsUpdate=true})})}
          }else st.low=0;
        }
      }
      return dessine(scene,cam);
    };
    return r;
  }
  /* three.js crée la méthode render dans le constructeur : on enveloppe donc chaque nouveau rendu */
  var Base=THREE.WebGLRenderer;
  function PPRenderer(o){return wrap(new Base(Object.assign({powerPreference:'high-performance'},o)))}
  PPRenderer.prototype=Base.prototype;
  try{THREE.WebGLRenderer=PPRenderer}catch(e){}
})();

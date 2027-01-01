/* Pixel Pause — fluidité automatique pour tous les jeux 3D.
   Chaque rendu 3D mesure ses images par seconde. Si l'appareil rame (moins de 38 i/s, 48 sur téléphone), la résolution du rendu baisse
   petit à petit (jusqu'à 50 %). Si ça va bien (plus de 56 i/s), elle remonte. Si ça rame encore à fond, les ombres
   sont recalculées moins souvent. En « Qualité : Haute » rien ne change, en « Basse » la résolution reste à 60 % sans ombres.
   Téléphone, tablette et console (PP_LEGER) : image de 1280 px de large au plus (en Auto), ombres recalculées une image sur deux,
   objets immobiles dessinés par lots (lots.js), persos allégés (perso.js). */
(function(){
  'use strict';
  window.PP_LEGER=/PixelPauseApp/.test(navigator.userAgent)||/[?&]lite=1/.test(location.search)||(navigator.maxTouchPoints>0&&!!window.matchMedia&&matchMedia('(pointer:coarse)').matches);
  if(!window.THREE||!THREE.WebGLRenderer)return;
  var MOB=window.PP_LEGER;
  /* après un arrêt de la carte graphique, on passe tout seul en qualité basse jusqu'à la fermeture de l'onglet */
  var SEC=0;try{SEC=+sessionStorage.getItem('pp-secours')||0}catch(e){}
  function q(){return SEC?'basse':(window.PP&&PP.settings&&PP.settings.q)||'auto'}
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
  /* ---------- Les à-coups ----------
     1. Un programme de dessin (la « recette » d'une matière) coûte de 50 à 300 ms à préparer. three.js le jette dès que plus aucun objet ne
        s'en sert : il était donc refait à chaque nouvelle partie et à chaque portrait. On les garde tous.
     2. La première image d'un décor attendait tous ses programmes, page figée. On les fait préparer à côté, et on dessine dès qu'ils sont prêts.
     3. Le navigateur n'accepte que 16 affichages 3D à la fois et coupe les plus vieux sans prévenir (jeu noir, perso disparu).
        On met nous-mêmes en veille les jeux quittés depuis longtemps ; ils se rallument quand on y retourne. */
  var TOUS=[],VIVANTS=MOB?1:3,ATTENTE=6000;
  function garde(r){var l=r.info&&r.info.programs;if(!l||l.length===r.__nbp)return;l.forEach(function(p){if(!p.__garde){p.__garde=1;p.usedTimes++}});r.__nbp=l.length}
  function pretes(r){var l=r.info.programs;for(var i=0;i<l.length;i++)if(l[i].isReady&&!l[i].isReady())return false;return true}
  /* vrai = le décor n'est pas encore prêt, on saute cette image */
  function prepare(r,st,scene,cam){
    if(!scene||!scene.isScene||!cam||!r.compile||r.getRenderTarget()||!r.domElement.isConnected)return false;
    var now=performance.now(),v=st.vu.get(scene),n=scene.children.length;
    if(!v||(n>=v.n+8&&now-v.t>1000)){
      var nb=r.info.programs.length;try{if(scene.matrixWorldAutoUpdate!==false)scene.updateMatrixWorld();r.compile(scene,cam)}catch(e){}
      garde(r);st.vu.set(scene,v={n:n,t:now,att:r.info.programs.length>nb})}
    if(!v.att)return false;
    if(now-v.t<ATTENTE&&!pretes(r))return true;
    v.att=false;return false}
  /* Reflets : une petite image fabriquée sur la carte graphique. Elle est perdue à chaque mise en veille : on sait la refaire, et la rendre à chaque décor. */
  window.PP_REFLETS=function(r,cle,fait,scene){var l=r.__refl||(r.__refl={}),e=l[cle];if(!e)e=l[cle]={fait:fait,tex:fait(r),sc:[]};
    if(scene&&e.tex){scene.environment=e.tex;if(!e.sc.some(function(w){return w.deref()===scene})){e.sc=e.sc.filter(function(w){return w.deref()});e.sc.push(window.WeakRef?new WeakRef(scene):{deref:function(){return scene}})}}return e.tex};
  function refaitReflets(r){for(var k in r.__refl||{})(function(e){var old=e.tex;try{e.tex=e.fait(r)}catch(x){return}e.sc.forEach(function(w){var s=w.deref();if(s&&s.environment===old)s.environment=e.tex})})(r.__refl[k])}
  /* ---------- Jamais d'écran blanc ----------
     Pendant la préparation : fond sombre et « Chargement… ». Si la carte graphique s'arrête, ou si la 3D est bloquée : un message clair et un bouton. */
  var EN=window.PP_LANG&&window.PP_LANG!=='fr',FOND="#17222e url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='60'%3E%3Ctext x='160' y='36' fill='%23e8eef4' font-family='sans-serif' font-size='18' text-anchor='middle'%3E"+(EN?'Loading':'Chargement')+"%E2%80%A6%3C/text%3E%3C/svg%3E\") center/auto no-repeat";
  function attend(r,oui){var c=r.domElement;if(oui===!!r.__att)return;r.__att=oui;if(!c.closest||!c.closest('.view'))return;if(oui){r.__bg=c.style.background;c.style.background=FOND}else c.style.background=r.__bg||''}
  function panneau(pere,titre,texte){if(!pere)return;var d=pere.querySelector(':scope>.pp-panne');if(d)return d;d=document.createElement('div');d.className='pp-panne';d.setAttribute('role','alert');
    d.style.cssText='position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center;background:#17222e;color:#fff;font:16px/1.45 system-ui,sans-serif;min-height:240px';
    var h=document.createElement('strong'),p=document.createElement('span'),b=document.createElement('button');h.style.fontSize='22px';h.textContent=titre;p.style.maxWidth='460px';p.textContent=texte;b.className='btn';b.textContent=EN?'Reload the game':'Relancer le jeu';b.onclick=function(){location.reload()};d.append(h,p,b);
    if(getComputedStyle(pere).position==='static')pere.style.position='relative';pere.appendChild(d);return d}
  function secours(){SEC++;try{sessionStorage.setItem('pp-secours',SEC)}catch(e){}}
  function coupe(r){var st=r.__pp;if(st.perdu)return;attend(r,true);secours();clearTimeout(st.pan);
    st.pan=setTimeout(function(){if(!r.getContext().isContextLost())return;var c=r.domElement;if(c.closest&&c.closest('.view.on'))r.__pan=panneau(c.parentElement,EN?'The 3D picture stopped':'L’image 3D s’est arrêtée',EN?'Your graphics card needed a break. The game will restart in a lighter mode.':'La carte graphique a décroché. Le jeu va repartir en mode plus léger.');else st.mort=1},2500)}
  function veille(){
    var l=TOUS.filter(function(r){var v=!r.__pp.perdu&&r.domElement.closest&&r.domElement.closest('.view');return v&&v.id!=='v-menu'}),n=l.length;
    l.sort(function(a,b){return a.__pp.last-b.__pp.last}).forEach(function(r){
      if(n<=VIVANTS||r.domElement.closest('.view.on'))return;
      try{var x=r.getContext().getExtension('WEBGL_lose_context');if(!x)return;r.__pp.perdu=x;x.loseContext();n--}catch(e){}})}
  document.addEventListener('pp-go',function(e){TOUS.forEach(function(r){if(r.__pp.perdu&&r.domElement.closest&&r.domElement.closest('.view.on'))r.__pp.reveil()});if(!veille.t)veille.t=setTimeout(function(){veille.t=0;veille()},1500)});
  function wrap(r){
    var orig=r.render,st={n:0,t0:performance.now(),last:0,scale:1,set:null,base:1,low:0,warm:1,bien:0,vu:new WeakMap(),perdu:null,ombre:0};r.__pp=st;TOUS.push(r);
    r.domElement.addEventListener('webglcontextrestored',function(){st.perdu=null;st.dem=0;st.vu=new WeakMap();st.warm=1;r.__nbp=-1;clearTimeout(st.pan);if(r.__pan){r.__pan.remove();r.__pan=null}if(r.shadowMap)r.shadowMap.needsUpdate=true;refaitReflets(r);if(st.sc)revient(st.sc,st.cam);else attend(r,false)});
    r.domElement.addEventListener('webglcontextlost',function(){coupe(r)});
    /* pas d'attente de vérification à chaque nouveau programme de dessin : c'était un à-coup à chaque nouvel objet */
    if(r.debug)r.debug.checkShaderErrors=false;
    function dessine(scene,cam){
      var L=window.PPLots,sm=r.shadowMap,om=(MOB||st.ombre)&&q()!=='haute'&&sm&&sm.enabled&&sm.autoUpdate&&!sm.needsUpdate&&scene&&scene.isScene;
      if(!L||!scene||!scene.isScene){orig.call(r,scene,cam);garde(r);return}
      L.avant(r,scene,cam,q()!=='haute'&&(MOB||st.lent));
      if(om){scene.__om=(scene.__om||0)+1;if(scene.__om>4&&scene.__om%(st.ombre?4:2)){sm.autoUpdate=false}}
      try{return orig.call(r,scene,cam)}finally{if(om)sm.autoUpdate=true;L.apres(scene);garde(r)}
    }
    /* un jeu en pause sur son écran d'accueil ne dessine qu'une fois : si cette image a été sautée, on la redemande */
    function revient(scene,cam){clearTimeout(st.enc);st.enc=setTimeout(function(){st.enc=0;if(!st.perdu)try{r.render(scene,cam)}catch(e){}},150)}
    st.reveil=function(){if(st.perdu&&!st.dem){st.dem=1;attend(r,true);try{st.perdu.restoreContext()}catch(e){}}};
    r.render=function(scene,cam){
      if(st.mort&&r.domElement.closest('.view.on')&&!r.__pan){st.mort=0;coupe(r)}
      if(st.perdu){attend(r,true);if(!st.dem){st.dem=1;var x=st.perdu;setTimeout(function(){try{x.restoreContext()}catch(e){}},0)}return}
      if(r.__ppSkip)return dessine(scene,cam);
      if(prepare(r,st,scene,cam)){st.warm=1;attend(r,true);revient(scene,cam);return}
      if(st.enc){clearTimeout(st.enc);st.enc=0}if(scene&&scene.isScene&&cam&&!r.getRenderTarget()){st.sc=scene;st.cam=cam}
      if(r.__att&&scene&&scene.isScene&&!r.getContext().isContextLost())attend(r,false);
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
          else if(fps>56&&++st.bien>=(MOB?5:3)&&st.scale<(st.max||1)){st.bien=0;st.monte=1;target=Math.min(st.max||1,st.scale+.1)}
          if(Math.abs(target-st.scale)>.001){st.scale=target;st.set=st.base*target;r.setPixelRatio(st.set)}
          if(mode!=='haute'&&!window.PP_FIXE&&r.shadowMap&&r.shadowMap.enabled&&(mode==='basse'||(!st.ombre&&fps<(MOB?34:24)&&st.scale<=.55))){
            st.low++;
            /* en Auto, on recalcule les ombres une image sur quatre : les couper obligeait à refaire toutes les matières, donc à figer le jeu */
            if(st.low>=2&&mode!=='basse')st.ombre=1;
            else if(mode==='basse'){r.shadowMap.enabled=false;if(scene&&scene.traverse)scene.traverse(function(o){if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){m.needsUpdate=true})})}
          }else st.low=0;
        }
      }
      return dessine(scene,cam);
    };
    return r;
  }
  /* three.js crée la méthode render dans le constructeur : on enveloppe donc chaque nouveau rendu */
  var Base=THREE.WebGLRenderer;
  function PPRenderer(o){var r;
    try{r=new Base(Object.assign({powerPreference:'high-performance'},o))}catch(e){
      /* refusé : on libère les autres jeux, et on redemande plus simplement */
      var V=VIVANTS;VIVANTS=0;try{veille()}catch(x){}VIVANTS=V;
      try{r=new Base(Object.assign({},o,{antialias:false,powerPreference:'default'}))}catch(x){
        setTimeout(function(){var v=document.querySelector('.view.on');if(!v||v.id==='v-menu')return;var c=o&&o.canvas&&o.canvas.closest&&o.canvas.closest('.view.on')?o.canvas.parentElement:v;
          panneau(c,EN?'3D is turned off in this browser':'La 3D est bloquée dans ce navigateur',EN?'Close the other tabs and reload. If it still fails, turn on hardware acceleration in the browser settings, then restart it.':'Ferme les autres onglets puis relance. Si ça ne suffit pas, active « l’accélération matérielle » dans les réglages du navigateur et redémarre-le.')},60);
        throw x}}
    return wrap(r)}
  PPRenderer.prototype=Base.prototype;
  try{THREE.WebGLRenderer=PPRenderer}catch(e){}
})();

/* Pixel Pause — manette (Gamepad API) : console AYN Thor, manette Xbox / PlayStation / Switch branchée sur PC ou téléphone.
   Deux façons de jouer :
   - dans les menus (accueil, salon, boutique, réglages, écrans « Jouer », pause…) : la croix ou le stick gauche déplacent un cadre jaune
     d'un bouton à l'autre, A valide, B revient en arrière, le stick droit fait défiler la page ;
   - pendant une partie : la manette appuie sur les touches du clavier que le jeu connaît déjà (flèches + ZQSD, Espace, E…),
     Start met en pause, le stick droit promène un curseur et la gâchette droite clique (pour les jeux à la souris).
   Select passe à la main du mode jeu au mode menu (utile pour atteindre un bouton pendant une partie en salon).
   À plusieurs manettes, dans les jeux à plusieurs sur le même écran, chaque manette prend un joueur (J1 ZQSD, J2 flèches, J3 IJKL, J4 pavé). */
(function(){
  'use strict';
  if(!navigator.getGamepads)return;

  /* ---------- Style : cadre de sélection et curseur ---------- */
  var css=document.createElement('style');
  css.textContent=
    '.gp-focus{outline:3px solid #ffd23f!important;outline-offset:3px!important;box-shadow:0 0 0 7px rgba(255,210,63,.28)!important;position:relative;z-index:5}'+
    '#gp-cursor{position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border:3px solid #ffd23f;border-radius:50%;box-shadow:0 0 0 2px #111118,0 0 12px rgba(255,210,63,.7);pointer-events:none;z-index:2147483646;display:none}'+
    '#gp-cursor::after{content:"";position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;background:#ffd23f;border-radius:50%}'+
    '#gp-cursor.on{display:block}#gp-cursor.down{transform:scale(.8);background:rgba(255,210,63,.35)}'+
    '#gp-mode{position:fixed;right:12px;bottom:12px;z-index:2147483645;font:600 12px/1.2 system-ui,sans-serif;background:#111118;color:#ffd23f;border:2px solid #ffd23f;border-radius:8px;padding:6px 9px;pointer-events:none;opacity:0;transition:opacity .25s}'+
    '#gp-mode.on{opacity:.92}';
  document.head.appendChild(css);
  var cursorEl=document.createElement('div');cursorEl.id='gp-cursor';
  var modeEl=document.createElement('div');modeEl.id='gp-mode';
  function addUi(){document.body.appendChild(cursorEl);document.body.appendChild(modeEl)}
  if(document.body)addUi();else document.addEventListener('DOMContentLoaded',addUi);

  function toast(m){try{if(window.PP&&PP.toast)PP.toast(m)}catch(e){}}
  var modeT=0;function showMode(t){modeEl.textContent=t;modeEl.classList.add('on');clearTimeout(modeT);modeT=setTimeout(function(){modeEl.classList.remove('on')},1800)}

  /* ---------- Outils ---------- */
  function vis(el){
    if(!el||!el.getClientRects||!el.getClientRects().length)return false;
    var r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;
    if(el.checkVisibility)return el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
    var s=getComputedStyle(el);return s.visibility!=='hidden'&&s.opacity!=='0';
  }
  var SEL='button,a[href],input:not([type=hidden]),select,textarea,summary,[data-go],[role=button],[tabindex]:not([tabindex="-1"]),.row-game';
  function usable(el){
    if(el.disabled||el.closest('[hidden],[inert],[aria-hidden="true"]'))return false;
    if(el.id==='gp-cursor'||el.id==='gp-mode')return false;
    return vis(el);
  }
  function cur(){try{return PP.cur()}catch(e){return ''}}
  function paused(){try{return PP.isPaused()}catch(e){return false}}

  /* ---------- Couches : plein écran, fenêtre par-dessus (boutique, amis…), page ---------- */
  /* v1.2 : layer() et inGame() sont lus 60 fois par seconde ; on garde la réponse 250 ms (elementFromPoint + getComputedStyle coûtent cher sur la Thor) */
  var cache={};
  function cached(k,fn){var t=performance.now(),c=cache[k];if(c&&t-c.t<250)return c.v;var v=fn();cache[k]={t:t,v:v};return v}
  function flush(){cache={};if(candC)candC.list=null}
  function layer(){return cached('layer',layerRaw)}
  /* un panneau ouvert dans la scène du jeu (lobby de Zone Morte, boutique, choix…) : la manette passe en mode menu dedans */
  var PANEL_SKIP='.fps-touch,.pad,.vpad,.fx-lbemo,.stage-bar,.fs-tools,.ag-lockhint,.overlay,.pause-ov';
  function stagePanel(st){
    var r=st.getBoundingClientRect(),A=r.width*r.height;if(A<1)return null;
    var bs=st.querySelectorAll('button,[role=button],[data-go],a[href]');
    for(var i=0;i<bs.length;i++){
      var b=bs[i];if(b.closest(PANEL_SKIP)||!usable(b))continue;
      /* on remonte jusqu'à la scène et on garde le plus grand bloc (sans couvrir toute la scène) */
      var best=null;
      for(var el=b.parentElement;el&&el!==st;el=el.parentElement){
        var q=el.getBoundingClientRect(),a=q.width*q.height;
        if(a>=A*.97)break;
        if(a>=A*.15&&getComputedStyle(el).pointerEvents!=='none')best=el;
      }
      if(best)return best;
    }
    return null;
  }
  function layerRaw(){
    var fs=document.querySelector('.stage.fs-on');
    var vw=innerWidth,vh=innerHeight;
    /* une fenêtre fixe qui couvre une bonne partie de l'écran = on reste dedans */
    var pts=[[.5,.5],[.5,.35],[.5,.65]];
    for(var i=0;i<pts.length;i++){
      var el=document.elementFromPoint(vw*pts[i][0],vh*pts[i][1]);
      for(;el&&el!==document.body&&el!==document.documentElement;el=el.parentElement){
        if(el===fs)break;
        if(el.classList&&(el.classList.contains('stage')||el.id==='gp-cursor'))break;
        var p=getComputedStyle(el).position;
        if(p==='fixed'){var r=el.getBoundingClientRect();if(r.width*r.height>vw*vh*.25&&el.querySelector(SEL))return el;break}
      }
    }
    var v=document.querySelector('.view.on'),st=v&&v.id!=='v-menu'&&stageOf(v),pn=st&&stagePanel(st);
    if(pn)return pn;
    if(fs)return fs;
    return null;
  }
  /* v1.3 : on ne cherche que dans la page ouverte, l'en-tête et le pied de page (avant : les 3 700 boutons de tous les jeux à chaque appui, très lent sur la Thor) */
  /* liste des boutons gardée 600 ms : sur l'accueil (180 jeux), la recalculer à chaque pas de la croix forçait une mise en page complète (Thor : 50-90 ms par pas) */
  var candC={root:undefined,t:0,list:null};
  function candidates(root){
    var t=performance.now();
    if(candC.list&&candC.root===root&&t-candC.t<600)return candC.list;
    candC={root:root,t:t,list:candidatesRaw(root)};return candC.list;
  }
  function candidatesRaw(root){
    var roots=root?[root]:[document.querySelector('header'),document.querySelector('.view.on'),document.querySelector('footer')].filter(Boolean);
    var all=[];roots.forEach(function(r){[].push.apply(all,r.querySelectorAll(SEL))});
    all=all.filter(usable);var set=new Set(all);
    /* on garde l'élément le plus large quand un bouton est dans un autre */
    return all.filter(function(el){var p=el.parentElement&&el.parentElement.closest(SEL);return !(p&&set.has(p))});
  }

  /* ---------- Mode jeu ou mode menu ---------- */
  var forceMenu=false;
  function stageOf(v){var s=v.querySelectorAll('.stage');for(var i=0;i<s.length;i++)if(vis(s[i]))return s[i];return null}
  function inGame(){
    if(forceMenu||paused())return false;
    return cached('game',inGameRaw);
  }
  function inGameRaw(){
    var v=document.querySelector('.view.on');if(!v||v.id==='v-menu')return false;
    var st=stageOf(v);if(!st)return false;
    var ov=st.querySelectorAll('.overlay,.pause-ov');for(var i=0;i<ov.length;i++)if(!ov[i].hidden&&vis(ov[i]))return false;
    if(layer()&&layer()!==st)return false;
    return true;
  }

  /* ---------- Navigation dans les menus ---------- */
  var focusEl=null,lastLayer=undefined;
  var lastFocusT=0;
  function setFocus(el){
    var now=performance.now(),quick=now-lastFocusT<300;lastFocusT=now;
    if(focusEl&&focusEl!==el)focusEl.classList.remove('gp-focus');
    focusEl=el;if(!el)return;
    el.classList.add('gp-focus');
    try{el.focus({preventScroll:true})}catch(e){}
    var r=el.getBoundingClientRect();
    /* croix maintenue : défilement immédiat (un défilement « doux » relancé 9 fois par seconde saccade sur la Thor) */
    if(r.top<70||r.bottom>innerHeight-10||r.left<0||r.right>innerWidth)try{el.scrollIntoView({block:'center',inline:'nearest',behavior:quick?'auto':'smooth'})}catch(e){el.scrollIntoView()}
  }
  function clearFocus(){if(focusEl)focusEl.classList.remove('gp-focus');focusEl=null}
  function bestStart(list,root){
    var pref=(root||document).querySelector('.view.on .overlay:not([hidden]) button[id$="-start"],.pause-ov:not([hidden]) [data-resume],.view.on .overlay:not([hidden]) .primary');
    if(pref&&list.indexOf(pref)>=0)return pref;
    var on=list.filter(function(el){var r=el.getBoundingClientRect();return r.bottom>60&&r.top<innerHeight});
    var src=on.length?on:list;
    src.sort(function(a,b){var ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();return (ra.top-rb.top)||(ra.left-rb.left)});
    /* on évite de démarrer sur la barre du haut si la page a autre chose */
    var main=src.filter(function(el){return !el.closest('header')});
    return main[0]||src[0]||null;
  }
  function ensureFocus(){
    var root=layer();
    var list=candidates(root);
    if(root!==lastLayer){lastLayer=root;if(focusEl&&list.indexOf(focusEl)<0)clearFocus()}
    if(focusEl&&(!focusEl.isConnected||list.indexOf(focusEl)<0||!usable(focusEl)))clearFocus();
    return list;
  }
  function move(dir){
    var list=ensureFocus();
    if(!focusEl){setFocus(bestStart(list,layer()));return}
    var a=focusEl.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2,best=null,bs=1e9;
    list.forEach(function(el){
      if(el===focusEl)return;
      var b=el.getBoundingClientRect(),bx=b.left+b.width/2,by=b.top+b.height/2,main,side;
      if(dir==='u'){if(b.bottom>a.top+4&&by>=ay)return;main=a.top-b.bottom;side=Math.abs(bx-ax)}
      else if(dir==='d'){if(b.top<a.bottom-4&&by<=ay)return;main=b.top-a.bottom;side=Math.abs(bx-ax)}
      else if(dir==='l'){if(b.right>a.left+4&&bx>=ax)return;main=a.left-b.right;side=Math.abs(by-ay)}
      else{if(b.left<a.right-4&&bx<=ax)return;main=b.left-a.right;side=Math.abs(by-ay)}
      /* recouvrement sur l'autre axe : bonus (même ligne / même colonne) */
      var overlap=(dir==='u'||dir==='d')?Math.min(a.right,b.right)-Math.max(a.left,b.left):Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
      var s=Math.max(main,0)+side*(overlap>0?.5:2.2)+(main<0?400:0);
      if(s<bs){bs=s;best=el}
    });
    if(best)setFocus(best);
    else if(dir==='u'||dir==='d')window.scrollBy({top:(dir==='d'?1:-1)*innerHeight*.4,behavior:'smooth'});
  }
  function isText(el){return el&&(el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&!/^(checkbox|radio|range|button|submit|color|file)$/i.test(el.type)))}
  function activate(){
    flush();var list=ensureFocus();
    if(!focusEl){
      /* premier appui : on montre le cadre ; sur un écran « Jouer » ou la pause, A lance tout de suite */
      var b0=bestStart(list,layer());setFocus(b0);
      if(!(b0&&b0.matches('.overlay button[id$="-start"],.overlay .primary,.pause-ov [data-resume]')))return;
    }
    var el=focusEl;
    if(isText(el)){el.focus();return}
    if(el.tagName==='SELECT'){el.focus();try{el.showPicker()}catch(e){}return}
    if(el.tagName==='INPUT'&&el.type==='range'){return}
    el.click();
  }
  function nudgeRange(el,d){
    var step=+el.step||1,min=el.min===''?0:+el.min,max=el.max===''?100:+el.max;
    if(!el.step||el.step==='any')step=(max-min)/20;
    var v=Math.min(max,Math.max(min,(+el.value||0)+d*step));el.value=v;
    el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function key1(type,code,key){try{document.dispatchEvent(new KeyboardEvent(type,{code:code,key:key,bubbles:true,cancelable:true}))}catch(e){}}
  function tap(code,key){key1('keydown',code,key);key1('keyup',code,key)}
  /* retourne true si quelque chose a été fait (sinon, dans l'appli, Retour met Pixel Pause en arrière-plan) */
  function back(){
    flush();var a=document.activeElement;
    if(isText(a)||(a&&a.tagName==='SELECT')){a.blur();return true}
    var root=layer();
    if(root&&!root.classList.contains('stage')){
      tap('Escape','Escape');
      /* si la fenêtre est toujours là, on cherche son bouton Fermer */
      setTimeout(function(){if(!document.contains(root)||!vis(root))return;
        var c=[].slice.call(root.querySelectorAll('button,[role=button]')).filter(usable).filter(function(b){return /^(×|✕|x|fermer|annuler|retour|close)$/i.test((b.textContent||b.getAttribute('aria-label')||'').trim())||/close|fermer/i.test(b.className+' '+(b.getAttribute('aria-label')||''))})[0];
        if(c)c.click()},90);
      return true;
    }
    if(paused()){resume();return true}
    var v=cur();
    if(v&&v!=='menu'){
      /* un bouton « Changer de mode » visible ramène au choix du mode avant de quitter le jeu */
      var vw=document.querySelector('.view.on'),chg=vw&&[].slice.call(vw.querySelectorAll('button[id$="-back"]')).filter(usable)[0];
      if(chg){chg.click();return true}
      var bk=vw&&[].slice.call(vw.querySelectorAll('.back [data-go]')).filter(usable)[0];
      if(bk)bk.click();else PP.go('menu');
      return true;
    }
    if(window.scrollY>200){window.scrollTo({top:0,behavior:'smooth'});return true}
    return false;
  }
  function resume(){var b=[].slice.call(document.querySelectorAll('.view.on .pause-ov [data-resume]')).filter(usable)[0];if(b)b.click();else try{PP.pause(false)}catch(e){}}

  /* ---------- Touches envoyées aux jeux ---------- */
  /* clavier AZERTY : la touche physique W donne « z », A donne « q »… les jeux lisent surtout e.code, certains e.key */
  var KEY={KeyW:'z',KeyA:'q',KeyS:'s',KeyD:'d',KeyQ:'a',KeyZ:'w',Space:' ',ShiftLeft:'Shift',ShiftRight:'Shift',Enter:'Enter',Escape:'Escape',Tab:'Tab',
    Numpad8:'8',Numpad4:'4',Numpad5:'5',Numpad6:'6',Numpad0:'0',NumpadAdd:'+'};
  function keyOf(code){if(KEY[code])return KEY[code];if(/^Key[A-Z]$/.test(code))return code.slice(3).toLowerCase();if(/^Digit\d$/.test(code))return code.slice(5);return code}
  var ARROWS={u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'},WASD={u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD'};
  var PLAYERS=[
    {mv:WASD,a:'Space',b:'KeyE'},
    {mv:ARROWS,a:'Enter',b:'KeyM'},
    {mv:{u:'KeyI',d:'KeyK',l:'KeyJ',r:'KeyL'},a:'KeyO',b:'KeyU'},
    {mv:{u:'Numpad8',d:'Numpad5',l:'Numpad4',r:'Numpad6'},a:'Numpad0',b:'NumpadAdd'}
  ];
  /* réglage par défaut : flèches ET ZQSD (marche dans presque tous les jeux), A = Espace, B = E, X = F, Y = R,
     LB = C, RB / clic du stick gauche = Maj, LT = Tab, RT = Entrée (ou clic quand le curseur est sorti) */
  var DEF={mv:[ARROWS,WASD],a:['Space'],b:['KeyE'],x:['KeyF'],y:['KeyR'],lb:['KeyC'],rb:['ShiftLeft'],l3:['ShiftLeft'],lt:['Tab'],rt:['Enter'],rs:'cursor'};
  var PROF={
    /* Zone Morte : stick droit = caméra (flèches), RT tire (touche A), LT vise, X recharge, Y arme suivante, croix : carte, sac, défenses */
    fps:{mv:[WASD],rsKeys:ARROWS,a:['Space'],b:['KeyE'],x:['KeyR'],y:['KeyX'],lb:['KeyC'],rb:['ShiftLeft'],l3:['KeyH'],rt:['#a'],lt:['@aim'],
      du:['KeyM'],dd:['Tab'],dl:['KeyV'],dr:['KeyF'],noDpadMove:true},
    /* Kart : RT accélère, LT freine, A accélère aussi, B objet, X / RB dérapage */
    kart:{mv:[ARROWS,WASD],a:['ArrowUp','KeyW'],b:['KeyE'],x:['Space'],y:['KeyR'],rb:['ShiftLeft'],lb:['ShiftLeft'],rt:['ArrowUp','KeyW'],lt:['ArrowDown','KeyS'],l3:['KeyC'],rs:'cursor'},
    /* Survie : B ouvrir / cueillir, X manger, Y soigner, LB construire, RB courir, LT sac, croix haut carte */
    surv:{mv:[WASD],a:['Space'],b:['KeyE'],x:['KeyF'],y:['KeyH'],lb:['KeyB'],rb:['ShiftLeft'],l3:['ShiftLeft'],lt:['Tab'],rt:['@lmb'],du:['KeyM'],dd:['KeyC'],noDpadMove:true,rs:'look'},
    /* Voltige : stick droit = caméra, RT tirer, LT ou B grappin, X recharger, Y arme suivante, LB glissade */
    volt:{mv:[WASD],a:['Space'],b:['KeyE'],x:['KeyR'],y:['@wheel'],lb:['KeyC'],rb:['ShiftLeft'],l3:['ShiftLeft'],rt:['@lmb'],lt:['@rmb'],rs:'look'},
    /* Mini-golf et Tir à l'arc 3D : B jouer, Y changer de vue, LB clubs / arcs */
    golf:{mv:[WASD],a:['Space'],b:['KeyE'],x:['KeyX'],y:['KeyV'],lb:['KeyB'],rb:['ShiftLeft'],rt:['Enter'],rs:'cursor'},
    arch:{mv:[WASD],a:['Space'],b:['KeyE'],lb:['KeyB'],rb:['ShiftLeft'],l3:['ShiftLeft'],rt:['Enter'],rs:'cursor'},
    /* Basket : A sauter, B passe (R), X tirer (J), Y contrer (F) */
    hoops:{mv:[WASD,ARROWS],a:['Space'],b:['KeyR'],x:['KeyJ'],y:['KeyF'],lb:['KeyE'],rt:['KeyJ'],rs:'look'},
    /* Coup de Bâton : A coup, B saut, X esquive, Y tour */
    baton:{mv:[ARROWS],a:['Space'],b:['KeyK'],x:['KeyL'],y:['KeyI'],rt:['Space'],rs:'cursor'},
    plane:{mv:[ARROWS],a:['Space'],rt:['Space'],rb:['ShiftLeft'],b:['ShiftLeft'],rs:'cursor'},
    /* Casino : A valide, B rester / suivre, X carte, Y double / relance */
    bj:{mv:[ARROWS],a:['Space'],b:['KeyS'],x:['KeyH'],y:['KeyD'],lb:['Digit2'],rb:['Digit4'],rs:'cursor'},
    poker:{mv:[ARROWS],a:['Space'],b:['KeyF'],x:['KeyC'],y:['KeyR'],lb:['KeyT'],rs:'cursor'},
    roue:{mv:[ARROWS],a:['Space'],rs:'cursor'},
    /* Memory : la croix ou le stick choisit la carte, A (ou RT) la retourne */
    memory:{mv:[ARROWS],a:['Space'],rs:'cursor'},
    /* Débouche moi : la croix choisit une voiture, A l'attrape (puis la croix la fait glisser), B annule, X indice, Y recommence, LB carte */
    debouche:{mv:[ARROWS],a:['Space'],b:['KeyU'],x:['KeyH'],y:['KeyR'],lb:['KeyM'],rb:['KeyP'],rs:'cursor'},
    rr:{mv:[ARROWS],a:['Space'],b:['KeyP'],x:['KeyB'],lb:['Digit1'],rb:['Digit2'],rs:'cursor'}
  };
  /* jeux en vue à la souris capturée : le stick droit tourne la caméra, RT = clic gauche, LT = clic droit */
  var LOOKDEF={mv:[WASD],a:['Space'],b:['KeyE'],x:['KeyR'],y:['@wheel'],lb:['KeyC'],rb:['ShiftLeft'],l3:['ShiftLeft'],rt:['@lmb'],lt:['@rmb'],rs:'look'};
  ['arena','escalade','maze','tennis'].forEach(function(id){if(!PROF[id])PROF[id]=LOOKDEF});
  /* aide affichée sur l'écran 2 */
  var HELP_DEF=[['Stick gauche / croix','Se déplacer (flèches et ZQSD)'],['A','Espace : action, saut'],['B','E : utiliser'],['X','F'],['Y','R'],['RB / L3','Maj'],['LB','C'],['LT','Tab'],['RT','Entrée, ou clic quand le curseur est sorti'],['Stick droit','Curseur (comme une souris)'],['R3','Ranger le curseur'],['Start','Pause'],['Select','Passer en mode menu']];
  var HELP={
    volt:[['Stick gauche','Bouger'],['Stick droit','Tourner la caméra'],['RT','Tirer'],['LT ou B','Grappin (maintenir)'],['A','Sauter, double saut'],['LB','Glissade'],['RB / L3','Sprint'],['X','Recharger'],['Y','Arme suivante'],['Start','Pause'],['Select','Mode menu']],
    fps:[['Stick gauche','Bouger'],['Stick droit','Tourner la caméra'],['RT','Tirer'],['LT','Viser'],['A','Sauter'],['B','Ouvrir, acheter, relever'],['X','Recharger'],['Y','Arme suivante'],['RB','Courir'],['L3','Trousse de soin'],['LB','Glisser'],['Croix ↑','Carte'],['Croix ↓','Sac'],['Croix →','Poser une défense'],['Croix ←','Changer de défense'],['Start','Pause'],['Select','Mode menu']],
    debouche:[['Croix / stick','Choisir une voiture, puis la faire glisser'],['A','Attraper / lâcher la voiture'],['B','Annuler'],['X','Indice'],['Y','Recommencer'],['LB','Niveaux'],['RB','Passer (contre la montre)'],['Start','Pause']],
    memory:[['Stick / croix','Choisir une carte'],['A','Retourner la carte'],['Stick droit + RT','Curseur et clic'],['Start','Pause']],
    kart:[['Stick / croix','Tourner'],['RT ou A','Accélérer'],['LT','Freiner, reculer'],['X, RB ou LB','Dérapage et turbo'],['B','Objet'],['Start','Pause']],
    surv:[['Stick gauche','Bouger'],['Stick droit','Tourner la caméra'],['RT','Frapper, couper, tirer'],['Croix','Carte (↑), fabriquer (↓)'],['A','Sauter'],['B','Ouvrir, cueillir, boire'],['X','Manger'],['Y','Se soigner'],['LB','Construire'],['RB / L3','Courir'],['LT','Sac'],['Start','Pause']],
    golf:[['Stick','Marcher'],['A','Tirer (maintenir), sauter'],['B','Jouer le trou'],['Y','Vue'],['LB','Clubs'],['X','Quitter le trou'],['Stick droit + RT','Viser au curseur']],
    arch:[['Stick','Marcher'],['A','Sauter'],['RB / L3','Courir'],['LB','Arcs'],['Stick droit + RT','Viser et tirer au curseur']],
    hoops:[['Stick','Bouger'],['A','Sauter'],['X ou RT','Tirer'],['B','Passe'],['Y','Contrer']],
    baton:[['Croix / stick','Bouger'],['A ou RT','Coup'],['B','Saut'],['X','Esquive'],['Y','Tour']],
    plane:[['Croix / stick','Piloter'],['A ou RT','Tirer'],['B ou RB','Turbo']],
    bj:[['A','Valider'],['X','Carte'],['B','Rester'],['Y','Doubler'],['LB / RB','Miser 25 / 500']],
    poker:[['A','Suite'],['X','Suivre'],['Y','Relancer'],['B','Se coucher'],['LB','Tapis']],
    roue:[['A','Lancer, freiner'],['Croix / stick','Choisir le jeton'],['Stick droit + RT','Poser le jeton']],
    rr:[['A','Commencer, tirer'],['X','Tourner le barillet'],['B','Passer'],['LB / RB','Miser 20 / 100']],
    tours:[['LB / RB','Carte précédente / suivante'],['Stick gauche / croix','Déplacer le viseur'],['A ou RT','Poser la carte'],['B','Annuler'],['X ou Y','Emote'],['Stick droit','Curseur (comme une souris)'],['Start','Pause']]
  };
  /* jeux à plusieurs sur le même écran : une manette par joueur dès qu'il y en a deux */
  var LOCAL={party:1,sumo:1,foot:1,kart:1};
  function splitPlayers(id,n){
    if(n<2)return false;if(LOCAL[id])return true;
    var m=document.querySelector('.view.on .mode.on');var k=m&&m.dataset.m||'';
    return /duel|^p[2-4]$|2j|local|versus/i.test(k);
  }

  var down={};/* touches tenues par la manette : code -> true */
  var mouse={x:innerWidth/2,y:innerHeight/2,on:false,t:0,btn:false,aim:false,target:null};
  function setKeys(want){
    Object.keys(down).forEach(function(c){if(!want[c]){delete down[c];release(c)}});
    Object.keys(want).forEach(function(c){if(!down[c]){down[c]=true;press(c)}});
  }
  function stageCanvas(){var v=document.querySelector('.view.on'),st=v&&stageOf(v);return st&&st.querySelector('canvas')}
  function press(c){
    if(c==='#a'){key1('keydown','','a');return}
    if(c==='@aim'){var cv=stageCanvas();if(cv)mev(cv,'mousedown',2);return}
    if(c==='@click'){mouseDown();return}
    if(c==='@lmb'||c==='@rmb'){lockBtn('down',c==='@rmb'?2:0);return}
    if(c==='@wheel'){withLock(function(cv){try{cv.dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true}))}catch(e){}});return}
    key1('keydown',c,keyOf(c));
  }
  function release(c){
    if(c==='#a'){key1('keyup','','a');return}
    if(c==='@aim'){var cv=stageCanvas();mev(cv||document,'mouseup',2);return}
    if(c==='@click'){mouseUp();return}
    if(c==='@lmb'||c==='@rmb'){lockBtn('up',c==='@rmb'?2:0);return}
    if(c==='@wheel')return;
    key1('keyup',c,keyOf(c));
  }
  function releaseAll(){setKeys({});if(mouse.btn)mouseUp()}

  /* ---------- Curseur virtuel (stick droit) ---------- */
  function under(){cursorEl.style.display='none';var el=document.elementFromPoint(mouse.x,mouse.y);cursorEl.style.display='';return el||document.body}
  function mev(el,type,button){
    var o={bubbles:true,cancelable:true,composed:true,view:window,clientX:mouse.x,clientY:mouse.y,screenX:mouse.x,screenY:mouse.y,button:button||0,buttons:mouse.btn?1:0};
    try{if(/^pointer/.test(type))el.dispatchEvent(new PointerEvent(type,Object.assign({pointerId:91,pointerType:'mouse',isPrimary:true},o)));else el.dispatchEvent(new MouseEvent(type,o))}catch(e){}
  }
  function mouseDown(){var el=under();mouse.target=el;mouse.btn=true;cursorEl.classList.add('down');mev(el,'pointerdown');mev(el,'mousedown')}
  function mouseUp(){var el=under();mouse.btn=false;cursorEl.classList.remove('down');mev(el,'pointerup');mev(el,'mouseup');if(mouse.target&&(el===mouse.target||mouse.target.contains(el)||el.contains(mouse.target)))mev(el,'click');mouse.target=null}
  function cursorMove(dx,dy,dt){
    if(!mouse.on){
      var cv=stageCanvas(),r=cv&&cv.getBoundingClientRect();
      if(r&&r.width){mouse.x=r.left+r.width/2;mouse.y=r.top+r.height/2}
      mouse.on=true;
    }
    mouse.t=performance.now();
    var sp=950*dt;mouse.x=Math.max(0,Math.min(innerWidth-1,mouse.x+dx*Math.abs(dx)*sp));mouse.y=Math.max(0,Math.min(innerHeight-1,mouse.y+dy*Math.abs(dy)*sp));
    cursorEl.style.left=mouse.x+'px';cursorEl.style.top=mouse.y+'px';cursorEl.classList.add('on');
    var el=under();mev(el,'pointermove');mev(el,'mousemove');
  }
  function cursorActive(){return mouse.on&&(mouse.btn||performance.now()-mouse.t<6000)}
  function hideCursor(){if(mouse.btn)mouseUp();mouse.on=false;cursorEl.classList.remove('on')}

  /* ---------- Plein écran automatique : dans l'appli Android (et sur les petits écrans), un jeu lancé à la manette prend tout l'écran.
     Une seule fois par visite du jeu : si on quitte le plein écran, on n'y est pas renvoyé. */
  var fsDone=false;
  function autoFs(){
    if(fsDone||!(window.PPApp||innerHeight<600)||!window.PP_fs)return;
    var v=document.querySelector('.view.on'),st=v&&stageOf(v);if(!st||!st.classList.contains('wide'))return;
    fsDone=true;if(!PP_fs.isOn(st))try{PP_fs.toggle(st)}catch(e){}flush();
  }
  /* dans l'appli, un jeu ouvert au doigt passe aussi en plein écran (sinon les panneaux du jeu dépassent sous la barre du bas) */
  document.addEventListener('pp-go',function(){fsDone=false;if(window.PPApp||/PixelPauseApp/.test(navigator.userAgent)){var n=0;(function tryFs(){autoFs();if(!fsDone&&++n<15)setTimeout(tryFs,300)})()}});

  /* ---------- Vue à la manette : on fait comme une souris capturée (pointer lock) ----------
     L'appli Android (WebView) et les téléphones n'ont pas de souris capturée : pendant qu'on envoie un mouvement du stick,
     document.pointerLockElement renvoie la scène du jeu, et le jeu tourne sa caméra comme avec la souris. */
  var fakeLock=null,keepLock=null;
  try{
    var plD=Object.getOwnPropertyDescriptor(Document.prototype,'pointerLockElement');
    if(plD&&plD.get&&plD.configurable)Object.defineProperty(Document.prototype,'pointerLockElement',{configurable:true,enumerable:plD.enumerable,get:function(){
      if(fakeLock)return fakeLock;if(keepLock&&keepLock.isConnected)return keepLock;return plD.get.call(this)}});
  }catch(e){}
  /* Dans l'appli Android, la WebView refuse la souris capturée : certains jeux (Survie) restaient alors en pause « clique pour reprendre ».
     On fait comme si la capture marchait (le stick droit envoie les mouvements de souris). */
  function plChange(){setTimeout(function(){try{document.dispatchEvent(new Event('pointerlockchange'))}catch(e){}},0)}
  if(window.PPApp&&window.Element&&Element.prototype.requestPointerLock){
    Element.prototype.requestPointerLock=function(){keepLock=this;plChange();return Promise.resolve()};
    Document.prototype.exitPointerLock=function(){if(!keepLock)return;keepLock=null;plChange()};
    document.addEventListener('pp-go',function(){if(keepLock){keepLock=null;plChange()}});
  }
  function gameCanvas(){
    var v=document.querySelector('.view.on'),st=v&&stageOf(v);if(!st)return null;
    var best=null,ba=0;[].forEach.call(st.querySelectorAll('canvas'),function(c){var r=c.getBoundingClientRect(),a=r.width*r.height;if(a>ba&&vis(c)){ba=a;best=c}});
    return best;
  }
  function withLock(fn){var cv=gameCanvas();if(!cv)return;fakeLock=cv;try{fn(cv)}finally{fakeLock=null}}
  function lookMove(dx,dy,dt){
    var sp=1100*dt;var mx=dx*Math.abs(dx)*sp,my=dy*Math.abs(dy)*sp;
    withLock(function(cv){var r=cv.getBoundingClientRect(),o={bubbles:true,cancelable:true,composed:true,view:window,clientX:r.left+r.width/2,clientY:r.top+r.height/2,movementX:mx,movementY:my};
      try{cv.dispatchEvent(new PointerEvent('pointermove',Object.assign({pointerId:92,pointerType:'mouse',isPrimary:true},o)))}catch(e){}
      try{cv.dispatchEvent(new MouseEvent('mousemove',o))}catch(e){}});
  }
  function lockBtn(t,button){
    withLock(function(cv){var r=cv.getBoundingClientRect(),o={bubbles:true,cancelable:true,composed:true,view:window,clientX:r.left+r.width/2,clientY:r.top+r.height/2,button:button,buttons:t==='down'?(button===2?2:1):0};
      try{cv.dispatchEvent(new PointerEvent('pointer'+t,Object.assign({pointerId:92,pointerType:'mouse',isPrimary:true},o)))}catch(e){}
      try{cv.dispatchEvent(new MouseEvent('mouse'+t,o))}catch(e){}});
  }

  /* la manette tactile (touch.js) s'en sert aussi pour les jeux à la première personne */
  if(window.PP)PP.souris={btn:lockBtn,
    bouge:function(mx,my){withLock(function(cv){try{cv.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,cancelable:true,view:window,movementX:mx,movementY:my}))}catch(e){}})},
    molette:function(){withLock(function(cv){try{cv.dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true}))}catch(e){}})}};

  /* ---------- Lecture des manettes ---------- */
  var prev={},seen={},rep={},padUi=false,lastT=performance.now(),wasGame=null;
  function btn(g,i){var b=g.buttons[i];return !!b&&(b.pressed||b.value>.5)}
  function readPad(g){
    var ax=g.axes||[],s={};
    var lx=ax[0]||0,ly=ax[1]||0,rx=ax[2]||0,ry=ax[3]||0;
    /* certains Android rangent le stick droit en 3/4 et les gâchettes en 2/5 (manettes non « standard ») */
    if(g.mapping!=='standard'&&ax.length>=6){rx=ax[3]||0;ry=ax[4]||0}
    function dz(v){return Math.abs(v)<.2?0:v}
    s.lx=dz(lx);s.ly=dz(ly);s.rx=dz(rx);s.ry=dz(ry);
    s.a=btn(g,0);s.b=btn(g,1);s.x=btn(g,2);s.y=btn(g,3);s.lb=btn(g,4);s.rb=btn(g,5);s.lt=btn(g,6);s.rt=btn(g,7);
    s.sel=btn(g,8);s.start=btn(g,9);s.l3=btn(g,10);s.r3=btn(g,11);
    s.du=btn(g,12);s.dd=btn(g,13);s.dl=btn(g,14);s.dr=btn(g,15);
    /* croix rapportée comme un axe sur certaines manettes Android */
    if(g.mapping!=='standard'&&ax.length>=8){var hx=ax[6]||0,hy=ax[7]||0;if(hx<-.5)s.dl=true;if(hx>.5)s.dr=true;if(hy<-.5)s.du=true;if(hy>.5)s.dd=true}
    s.u=s.du||s.ly<-.5;s.d=s.dd||s.ly>.5;s.l=s.dl||s.lx<-.5;s.r=s.dr||s.lx>.5;
    s.any=s.a||s.b||s.x||s.y||s.lb||s.rb||s.lt||s.rt||s.sel||s.start||s.l3||s.r3||s.du||s.dd||s.dl||s.dr||Math.abs(lx)>.5||Math.abs(ly)>.5||Math.abs(rx)>.5||Math.abs(ry)>.5;
    return s;
  }
  function edge(id,s,k){var p=prev[id]||{};return s[k]&&!p[k]}
  function repeatDir(id,s,now){
    /* croix / stick : un pas, puis ça défile si on maintient */
    var out=null;['u','d','l','r'].forEach(function(d){
      var key=id+d;
      if(s[d]){if(!rep[key]){rep[key]=now+380;out=d}else if(now>=rep[key]){rep[key]=now+110;out=d}}
      else rep[key]=0;
    });return out;
  }

  function poll(){
    var now=performance.now(),dt=Math.min(.05,(now-lastT)/1000);lastT=now;
    var list;try{list=navigator.getGamepads()}catch(e){return}
    var pads=[];for(var i=0;i<list.length;i++){var g=list[i];if(g&&g.connected)pads.push(g)}
    if(!pads.length){if(Object.keys(down).length)releaseAll();return}
    var states=pads.map(function(g){var s=readPad(g);if(s.any)seen[g.index]=true;return {g:g,s:s,id:g.index}});
    var active=states.filter(function(o){return seen[o.id]});
    if(!active.length)return;
    if(!padUi&&active.some(function(o){return o.s.any})){padUi=true;document.body.classList.add('pp-pad')}

    var game=inGame();
    if(game!==wasGame&&game)autoFs();
    if(game!==wasGame){releaseAll();if(wasGame!==null)showMode(game?'🎮 Mode jeu':'🎮 Mode menu');wasGame=game;if(game){clearFocus();if(document.activeElement&&document.activeElement!==document.body)try{document.activeElement.blur()}catch(e){}}}

    /* boutons communs aux deux modes */
    var any=null;
    active.forEach(function(o){
      if(edge(o.id,o.s,'sel'))toggleMode();
      if(edge(o.id,o.s,'start')){
        if(paused())resume();
        else if(game||cur()!=='menu')tap('Escape','Escape');
      }
    });

    if(game){
      var id=cur(),pr=PROF[id]||DEF,split=splitPlayers(id,active.length),want={};
      /* jeux libres (libres.js) : ils lisent eux-mêmes la manette, on n'envoie pas de touches en double */
      if(window.LIBRES&&LIBRES.some(function(l){return l.id===id})){setKeys({});states.forEach(function(o){prev[o.id]=o.s});return}
      var rsMoved=false;
      active.forEach(function(o,n){
        var s=o.s,dirs=pr.noDpadMove?{u:s.ly<-.5,d:s.ly>.5,l:s.lx<-.5,r:s.lx>.5}:{u:s.u,d:s.d,l:s.l,r:s.r};
        if(split&&n<4){
          var P=PLAYERS[n];['u','d','l','r'].forEach(function(d){if(dirs[d])want[P.mv[d]]=true});
          if(s.a)want[P.a]=true;if(s.b)want[P.b]=true;
          if(n>0)return;
        }else{
          (pr.mv||DEF.mv).forEach(function(m){['u','d','l','r'].forEach(function(d){if(dirs[d])want[m[d]]=true})});
          if(s.a)(pr.a||[]).forEach(function(c){want[c]=true});
          if(s.b)(pr.b||[]).forEach(function(c){want[c]=true});
        }
        ['x','y','lb','rb','l3','du','dd','dl','dr'].forEach(function(k){if(s[k]&&pr[k])pr[k].forEach(function(c){want[c]=true})});
        if(s.lt&&pr.lt)pr.lt.forEach(function(c){want[c]=true});
        /* stick droit : caméra (Zone Morte) ou curseur */
        if(pr.rsKeys){if(s.ry<-.45)want[pr.rsKeys.u]=true;if(s.ry>.45)want[pr.rsKeys.d]=true;if(s.rx<-.45)want[pr.rsKeys.l]=true;if(s.rx>.45)want[pr.rsKeys.r]=true}
        else if(pr.rs==='look'){if((s.rx||s.ry)&&n===0)lookMove(s.rx,s.ry,dt)}
        else if((s.rx||s.ry)&&n===0){cursorMove(s.rx,s.ry,dt);rsMoved=true}
        if(s.rt){if(!pr.rsKeys&&pr.rs!=='look'&&cursorActive()&&n===0)want['@click']=true;else (pr.rt||[]).forEach(function(c){want[c]=true})}
        if(s.r3&&n===0)hideCursor();
      });
      if(!rsMoved&&mouse.on&&!cursorActive())hideCursor();
      setKeys(want);
    }else{
      if(mouse.on)hideCursor();
      active.forEach(function(o){
        var s=o.s,d=repeatDir(o.id,s,now);
        if(d){
          var a=document.activeElement;
          if(focusEl&&focusEl.tagName==='INPUT'&&focusEl.type==='range'&&(d==='l'||d==='r'))nudgeRange(focusEl,d==='l'?-1:1);
          else{if(isText(a))a.blur();move(d)}
        }
        if(edge(o.id,o.s,'a'))activate();
        if(edge(o.id,o.s,'b'))back();
        /* LB / RB : passer d'un onglet ou d'un filtre à l'autre (gauche / droite) */
        if(edge(o.id,o.s,'lb'))move('l');if(edge(o.id,o.s,'rb'))move('r');
        /* stick droit : faire défiler la page (ou la fenêtre ouverte) */
        if(Math.abs(s.ry)>.25){var sc=scroller(focusEl||layer());var dy=s.ry*Math.abs(s.ry)*1400*dt;if(sc)sc.scrollTop+=dy;else window.scrollBy(0,dy)}
      });
    }
    states.forEach(function(o){prev[o.id]=o.s});
  }
  function scroller(el){for(;el&&el!==document.body&&el!==document.documentElement;el=el.parentElement){var s=getComputedStyle(el);if(/(auto|scroll)/.test(s.overflowY)&&el.scrollHeight>el.clientHeight+4)return el}return null}

  /* la page n'est pas gelée par la pause du jeu (requestAnimationFrame est bloqué pendant la pause) : on lit la manette 60 fois par seconde */
  setInterval(poll,16);

  window.addEventListener('gamepadconnected',function(e){
    var n=(e.gamepad&&e.gamepad.id||'Manette').replace(/\s*\(.*?\)\s*/g,' ').trim();
    toast('🎮 '+n+' connectée : croix pour choisir, A valider, B retour, Start pause, Select menu/jeu');
  });
  window.addEventListener('gamepaddisconnected',function(e){if(e.gamepad)delete seen[e.gamepad.index];releaseAll();toast('Manette débranchée')});
  window.addEventListener('blur',releaseAll);
  /* la souris ou le doigt reprennent la main : on cache le cadre et le curseur */
  document.addEventListener('pointerdown',function(e){if(e.isTrusted){clearFocus();hideCursor()}},true);
  document.addEventListener('mousemove',function(e){if(e.isTrusted&&(Math.abs(e.movementX)+Math.abs(e.movementY)>3)&&focusEl)clearFocus()},true);
  document.addEventListener('pp-go',function(){flush();clearFocus();releaseAll();forceMenu=false;wasGame=null});
  /* avec la manette en main, on cache les boutons tactiles par-dessus le jeu ; un doigt sur l'écran les fait revenir */
  css.textContent+='body.pp-pad .pad.pad-ov,body.pp-pad .vpad,body.pp-pad.pp-touch.fs-mode .view.on .pad.pad-ov{display:none!important}';
  document.addEventListener('pointerdown',function(e){if(e.isTrusted&&e.pointerType==='touch'){padUi=false;document.body.classList.remove('pp-pad')}},true);
  function toggleMode(){flush();forceMenu=!forceMenu;releaseAll();wasGame=null;showMode(forceMenu?'🎮 Mode menu (Select pour revenir au jeu)':'🎮 Retour au jeu')}
  /* ---------- Aides à l'écran en version manette ----------
     Dès qu'on joue à la manette (body.pp-pad), les touches affichées (<kbd>E</kbd>, « Appuie sur E », « E pour jouer »…)
     deviennent le bouton de la manette qui fait la même chose dans le jeu ouvert. Un doigt ou la souris remettent le clavier. */
  css.textContent+=
    '[data-gpk].gp-b{display:inline-flex!important;align-items:center;justify-content:center;min-width:1.75em;height:1.75em;padding:0 .4em!important;margin:0 .1em;border-radius:999px!important;border:0!important;box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)!important;font:800 .78em/1 system-ui,sans-serif!important;color:#fff!important;background:#3b3b46!important;vertical-align:middle;letter-spacing:0;text-transform:none}'+
    '[data-gpk].gp-b.gp-A{background:#2f9e55!important}[data-gpk].gp-b.gp-B{background:#d8432f!important}[data-gpk].gp-b.gp-X{background:#2f6ed8!important}[data-gpk].gp-b.gp-Y{background:#e0aa25!important;color:#141210!important}'+
    '[data-gpk].gp-b.gp-sh{border-radius:6px!important;background:#24242c!important}[data-gpk].gp-b.gp-st{border-radius:6px!important;background:#555562!important}'+
    '[data-gph]{display:none!important}';
  var TXT={'espace':'Space','space':'Space','entrée':'Enter','entree':'Enter','enter':'Enter','maj':'ShiftLeft','shift':'ShiftLeft','tab':'Tab','échap':'Escape','echap':'Escape','esc':'Escape','ctrl':'ControlLeft',
    '←':'ArrowLeft','→':'ArrowRight','↑':'ArrowUp','↓':'ArrowDown','clic':'@lmb','clic gauche':'@lmb','clic droit':'@rmb','molette':'@wheel'};
  /* la page affiche les touches AZERTY en français, QWERTY dans les autres langues (langue.js) */
  var AZ=PP.lang&&PP.lang!=='fr'?{}:{z:'KeyW',q:'KeyA',a:'KeyQ',w:'KeyZ'};
  function codeOfText(t){
    t=(t||'').trim();var l=t.toLowerCase();if(TXT[l])return TXT[l];
    if(/^[a-z]$/.test(l))return AZ[l]||('Key'+l.toUpperCase());
    if(/^\d$/.test(l))return 'Digit'+l;
    return null;
  }
  var ORDER=[['a','A'],['b','B'],['x','X'],['y','Y'],['rt','RT'],['lt','LT'],['rb','RB'],['lb','LB'],['l3','L3'],['du','Croix ↑'],['dd','Croix ↓'],['dl','Croix ←'],['dr','Croix →']];
  /* le bouton de la manette pour une touche du clavier, dans le jeu ouvert (null si aucun) */
  function padLabel(code,id){
    if(!code)return null;if(code==='Escape')return 'Start';
    var pr=PROF[id==null?cur():id]||DEF,ch=keyOf(code);
    for(var i=0;i<ORDER.length;i++){var L=pr[ORDER[i][0]];if(L&&(L.indexOf(code)>=0||L.indexOf('#'+ch)>=0))return ORDER[i][1]}
    if(pr.rs==='look'&&/^Arrow/.test(code)&&!(pr.mv||DEF.mv).some(function(m){return m.u===code||m.d===code||m.l===code||m.r===code}))return 'Stick D';
    if(pr.rsKeys&&[pr.rsKeys.u,pr.rsKeys.d,pr.rsKeys.l,pr.rsKeys.r].indexOf(code)>=0)return 'Stick D';
    if((pr.mv||DEF.mv).some(function(m){return m.u===code||m.d===code||m.l===code||m.r===code}))return 'Stick G';
    return null;
  }
  function btnClass(lb){return /^[ABXY]$/.test(lb)?'gp-'+lb:/^(Start|Select)$/.test(lb)?'gp-st':'gp-sh'}
  /* puces de touches : <kbd>, et les raccourcis de Survie (.sv-hk > i) */
  var KSEL='kbd,.sv-hk>i';
  var padOn=false,kbdT=0,txtOrig=new Map();
  var KQ=KSEL.replace(/,/g,':not([data-gpk]),')+':not([data-gpk])';
  /* roots : seulement les éléments ajoutés (sinon toute la page) : un HUD qui change à chaque image ne relit plus les 16 000 éléments du site */
  function convKbd(roots){
    var id=cur(),list=[];
    if(!roots)list=document.querySelectorAll(KQ);
    else roots.forEach(function(r){if(r.matches&&r.matches(KQ))list.push(r);if(r.firstElementChild)[].push.apply(list,r.querySelectorAll(KQ))});
    [].forEach.call(list,function(k){
      if(k.closest('#gp-mode,.gp-keep'))return;
      var t=k.textContent,lb=padLabel(codeOfText(t),id);
      k.setAttribute('data-gpk',t);if(!lb)return;
      k.textContent=lb;k.classList.add('gp-b',btnClass(lb));
      /* Z Q S D côte à côte → un seul « Stick G » */
      var pv=k.previousSibling;while(pv&&pv.nodeType===3&&!pv.textContent.trim())pv=pv.previousSibling;
      if(pv&&pv.nodeType===1&&pv.classList.contains('gp-b')&&pv.textContent===lb)k.setAttribute('data-gph','');
    });
  }
  var KEYTXT='([A-Z]|Espace|Entrée|Maj|Tab|Échap)';
  var RX=[new RegExp('(touche |[Aa]ppuie sur |[Aa]ppuyer sur )'+KEYTXT+'(?![\\wÀ-ÿ])','g'),new RegExp('(^|[\\s(·:—-])'+KEYTXT+'( pour | · )','g')];
  var RXM=/(^|[\s(·:—-])(clic droit|clic gauche|clic|molette)(?![\wÀ-ÿ])/gi;
  function convText(){
    var root=document.querySelector('.view.on')||document.body,id=cur();
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      if(txtOrig.has(n))return NodeFilter.FILTER_REJECT;
      var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|KBD|TEXTAREA)$/.test(p.nodeName)||(p.closest&&p.closest('input,[contenteditable]')))return NodeFilter.FILTER_REJECT;
      var v=n.nodeValue,ok=(/[A-Z]/.test(v)&&(RX[0].test(v)||RX[1].test(v)))||RXM.test(v);RX[0].lastIndex=RX[1].lastIndex=RXM.lastIndex=0;
      return ok?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
    var list=[];while(w.nextNode())list.push(w.currentNode);
    list.forEach(function(n){
      var o=n.nodeValue,v=o.replace(RX[0],function(m,a,k){var lb=padLabel(codeOfText(k),id);return lb?a+lb:m}).replace(RX[1],function(m,a,k,b){var lb=padLabel(codeOfText(k),id);return lb?a+lb+b:m})
        .replace(RXM,function(m,a,k){var lb=padLabel(TXT[k.toLowerCase()],id);return lb?a+lb:m});
      RX[0].lastIndex=RX[1].lastIndex=RXM.lastIndex=0;
      if(v!==o){txtOrig.set(n,o);n.nodeValue=v}
    });
  }
  function restoreAll(){
    [].forEach.call(document.querySelectorAll('[data-gpk]'),function(k){if(k.classList.contains('gp-b'))k.textContent=k.getAttribute('data-gpk');k.removeAttribute('data-gpk');k.removeAttribute('data-gph');k.classList.remove('gp-b','gp-A','gp-B','gp-X','gp-Y','gp-sh','gp-st')});
    txtOrig.forEach(function(o,n){if(n.isConnected)n.nodeValue=o});txtOrig.clear();
  }
  function refreshHints(){kbdT=0;if(!padOn)return;try{convKbd();convText()}catch(e){}}
  /* les puces sont converties tout de suite (avant l'affichage, pas de clignotement quand un jeu redessine son HUD), le texte 3 fois par seconde */
  function schedHints(recs){if(!padOn)return;var roots=[],txt=false;
    for(var i=0;i<recs.length;i++){var r=recs[i];
      if(r.type==='characterData'){var pe=r.target.parentNode;if(pe&&pe.nodeName!=='KBD')txt=true;continue}
      for(var j=0;j<r.addedNodes.length;j++){var n=r.addedNodes[j];if(n.nodeType===1){roots.push(n);txt=true}else if(n.nodeType===3&&n.parentNode&&n.parentNode.nodeName!=='KBD')txt=true}}
    if(roots.length)try{convKbd(roots)}catch(e){}
    if(txt&&!kbdT)kbdT=setTimeout(refreshHints,700)}
  var hintObs=new MutationObserver(schedHints);
  function setPadHints(on){
    if(on===padOn)return;padOn=on;
    if(on){hintObs.observe(document.body,{childList:true,subtree:true,characterData:true});setTimeout(refreshHints,0)}
    else{hintObs.disconnect();clearTimeout(kbdT);kbdT=0;restoreAll()}
  }
  function watchBody(){new MutationObserver(function(){setPadHints(document.body.classList.contains('pp-pad'))}).observe(document.body,{attributes:true,attributeFilter:['class']})}
  if(document.body)watchBody();else document.addEventListener('DOMContentLoaded',watchBody);
  /* changement de jeu : les mêmes touches peuvent aller sur d'autres boutons */
  document.addEventListener('pp-go',function(){if(padOn){restoreAll();setTimeout(refreshHints,50)}});

  window.PP_pad={label:function(code,id){return padOn?padLabel(code,id):null},back:back,toggleMode:toggleMode,help:function(id){return id==='menu'?null:(HELP[id]||HELP_DEF)},inGame:inGame,state:function(){return {focus:focusEl,down:Object.keys(down),cursor:mouse,forceMenu:forceMenu}}};
})();

/* Pixel Pause — comptes en ligne (Firebase).
   Connexion par identifiant ou mail + mot de passe, ou par Google. L'adresse mail est facultative : on peut l'ajouter après.
   Quand il y en a une, elle est à confirmer, et chaque nouvel appareil est validé par un lien envoyé dessus. Sauvegarde en ligne du profil (records, survie, perso, réglages),
   pseudo unique, amis, messages privés, présence (en ligne / dans un salon). */
window.PP_CLOUD_CFG=window.PP_CLOUD_CFG||{apiKey:'AIzaSyBM4-trHYAvg0bPShkUOhJAIt4lZWdo8Fc',authDomain:'pixel-pause.firebaseapp.com',projectId:'pixel-pause',storageBucket:'pixel-pause.firebasestorage.app',messagingSenderId:'928047436508',appId:'1:928047436508:web:b95eeb6701f520e7d2da19'};
(function(){
  'use strict';
  var C={ready:false,user:null,state:'off',listeners:[],friends:[],unread:{},verified:false,name:null};PP.cloud=C;
  function emit(){C.listeners.forEach(function(f){try{f(C)}catch(e){console.error(e)}})}
  C.on=function(f){C.listeners.push(f)};
  var readyCbs=[];C.whenReady=function(f){if(C.db)f(C.db);else readyCbs.push(f)};
  var cfg=window.PP_CLOUD_CFG;if(!cfg)return;
  var V='10.12.2',base='https://www.gstatic.com/firebasejs/'+V+'/';
  function load(src){return new Promise(function(ok,ko){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
  C.state='loading';
  function boot(){C.state='loading';load(base+'firebase-app-compat.js').then(function(){return Promise.all([load(base+'firebase-auth-compat.js'),load(base+'firebase-firestore-compat.js')])}).then(init).catch(function(){C.state='error';C.offline=true;C.err='Pas de réseau : tu joues hors ligne, tout sera ajouté à ton compte à la prochaine connexion';emit()})}
  boot();
  /* le réseau revient (console, téléphone) : on recharge les comptes et la synchro ajoute ce qui a été joué hors ligne */
  window.addEventListener('online',function(){if(C.offline&&!C.ready){C.offline=false;setTimeout(boot,1500)}});

  var auth,db,FV,pushT=null,lastSent='',holding=false,method=null;
  var HOME=location.origin+location.pathname;
  function noop(){}
  function dev(){var d=null;try{d=localStorage.getItem('pp-dev');if(!d){d=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('pp-dev',d)}}catch(e){d='x'}return d}
  function clean(n){return (n||'').replace(/[^\wÀ-ÿ .-]/g,'').replace(/\s+/g,' ').trim().slice(0,14)}
  function low(n){return clean(n).toLowerCase()}
  C.cleanName=clean;
  function av(){try{return PP.perso?JSON.parse(JSON.stringify(PP.perso.get())):null}catch(e){return null}}
  var ERR={'auth/email-already-in-use':'Un compte existe déjà avec ce mail. Connecte-toi.','auth/invalid-email':'Adresse mail invalide.','auth/weak-password':'Mot de passe trop faible.','auth/invalid-credential':'Mail ou mot de passe incorrect.','auth/invalid-login-credentials':'Mail ou mot de passe incorrect.','auth/wrong-password':'Mail ou mot de passe incorrect.','auth/user-not-found':'Mail ou mot de passe incorrect.','auth/too-many-requests':'Trop d\'essais. Attends quelques minutes puis réessaie.','auth/network-request-failed':'Pas de connexion Internet.','auth/popup-closed-by-user':'Fenêtre Google fermée.','auth/cancelled-popup-request':'Fenêtre Google fermée.','auth/popup-blocked':'Le navigateur a bloqué la fenêtre Google.','auth/user-disabled':'Ce compte est désactivé.','auth/requires-recent-login':'Reconnecte-toi puis recommence.','auth/invalid-action-code':'Lien expiré ou déjà utilisé.','auth/expired-action-code':'Lien expiré.','auth/missing-password':'Entre ton mot de passe.','permission-denied':'Action refusée par le serveur. Recharge la page puis réessaie.','unavailable':'Serveur injoignable, réessaie.','auth/provider-already-linked':'Ton compte a déjà un mot de passe.','auth/credential-already-in-use':'Ce mail est déjà utilisé par un autre compte.','auth/user-mismatch':'Choisis le même compte Google que celui connecté.'};
  /* ---------- Identifiant : Firebase ne connaît que des mails, donc « Léo K » devient leo-k@joueur.pixelpause.fr.
     Cette adresse n'existe pas : elle n'est jamais montrée et on n'y envoie jamais rien. ---------- */
  var IDDOM='@joueur.pixelpause.fr';
  function slug(n){return clean(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
  function faux(m){return !!m&&m.slice(-IDDOM.length)===IDDOM}
  function me(){return auth&&auth.currentUser||C.user}
  C.slug=slug;
  C.mail=function(){var u=me(),m=u&&u.email||'';return faux(m)?'':m};
  C.ident=function(){var u=me(),m=u&&u.email||'';return faux(m)?m.slice(0,-IDDOM.length):''};
  C.googleMail=function(){var u=me(),g=u&&u.providerData.filter(function(p){return p.providerId==='google.com'})[0];return g?(g.email||'Google'):''};
  /* identifiant (ou pseudo) → mail, gardé sur cet appareil : on peut continuer à taper son identifiant après avoir ajouté un mail */
  function ids(){try{return JSON.parse(localStorage.getItem('pp-ids'))||{}}catch(e){return {}}}
  function retiens(k,mail){k=slug(k);if(!k||!mail||faux(mail))return;var o=ids();o[k]=mail;try{localStorage.setItem('pp-ids',JSON.stringify(o))}catch(e){}}
  /* adresse ajoutée mais pas encore confirmée : {uid, email, id, t} */
  C.attente=function(){try{var a=JSON.parse(localStorage.getItem('pp-mail-att'));return a&&Date.now()-a.t<7*864e5&&(!C.user||a.uid===C.user.uid)?a:null}catch(e){return null}};
  /* la nouvelle adresse est en place */
  function confirme(u){var a=C.attente();if(a&&a.email.toLowerCase()===String(u.email).toLowerCase()){retiens(a.id,u.email);retiens(C.name,u.email);attend(null);passe=null;if(C.user&&C.local)push(true);return true}}
  function attend(o){try{if(o)localStorage.setItem('pp-mail-att',JSON.stringify(o));else localStorage.removeItem('pp-mail-att')}catch(e){}}
  C.msg=function(e){return ERR[e&&e.code]||(e&&e.message)||String(e)};
  function fail(m){return Promise.reject({message:m})}

  var sortie=false,rouv=null,passe=null;/* passe : mot de passe tapé pour ajouter l'adresse, gardé en mémoire seulement, jusqu'à la confirmation */
  function rouvre(){
    if(rouv)return rouv;var a=C.attente(),mp=passe;if(!a)return Promise.resolve(false);passe=null;holding=true;
    function rate(){holding=false;rouv=null;stopSocial();C.user=null;C.name=null;C.verified=false;C.state='ready';attend(null);if(a.id)retiens(a.id,a.email);
      C.prefill=a.email;C.relogin=true;C.note='Si tu viens de confirmer ton adresse, reconnecte-toi avec elle et ton mot de passe habituel.';
      /* sans ça, Firebase croit la session toujours ouverte et ne prévient pas de la reconnexion */
      return (auth.currentUser?auth.signOut():Promise.resolve()).catch(noop).then(function(){emit();return false})}
    rouv=!mp?Promise.resolve().then(rate):auth.signInWithEmailAndPassword(a.email,mp).then(function(r){holding=false;rouv=null;stopSocial();if(userUn){userUn();userUn=null}C.user=r.user;C.verified=!!r.user.emailVerified;proceed(r.user);return C.verified},rate);
    return rouv;
  }

  function init(){
    firebase.initializeApp(cfg);auth=firebase.auth();db=firebase.firestore();FV=firebase.firestore.FieldValue;C.ready=true;C.state='ready';C.db=db;C.FV=FV;readyCbs.forEach(function(f){try{f(db)}catch(e){console.error(e)}});readyCbs=[];
    try{auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(e){}
    try{auth.languageCode=(document.documentElement.lang||'fr').slice(0,2)}catch(e){}
    if(auth.isSignInWithEmailLink(location.href)){holding=true;finishLink()}
    auth.onAuthStateChanged(function(u){
      /* l'adresse vient d'être confirmée : Firebase ferme la session, on la rouvre avec la nouvelle adresse */
      if(!u&&C.user&&!sortie&&C.attente()){rouvre();return}
      if(!u&&holding&&rouv)return;
      C.user=u;
      if(!u){stopSocial();C.name=null;C.verified=false;if(C.state!=='need-device')C.state='ready';emit();return}
      if(holding)return;
      proceed(u);
    });
    emit();
  }

  /* ---------- Vérification d'un nouvel appareil : lien envoyé sur le mail ---------- */
  function askDevice(u){
    var em=u.email;
    try{localStorage.setItem('pp-2fa',JSON.stringify({uid:u.uid,email:em,t:Date.now()}))}catch(e){}
    return auth.sendSignInLinkToEmail(em,{url:HOME+'#account',handleCodeInApp:true}).then(function(){
      C.pendingEmail=em;C.state='need-device';return auth.signOut()}).then(emit).catch(function(e){C.state='ready';C.note=C.msg(e);auth.signOut();emit()});
  }
  function finishLink(){
    var p=null;try{p=JSON.parse(localStorage.getItem('pp-2fa'))}catch(e){}
    var url=location.href;try{history.replaceState(null,'',location.pathname+'#account')}catch(e){}
    if(!p||!p.email||Date.now()-p.t>3600e3){holding=false;C.state='ready';C.note='Ce lien doit être ouvert sur l\'appareil où tu as tapé ton mot de passe, dans l\'heure qui suit. Reconnecte-toi pour en recevoir un nouveau.';emit();return}
    auth.signInWithEmailLink(p.email,url).then(function(r){
      try{localStorage.removeItem('pp-2fa')}catch(e){}
      if(r.user.uid!==p.uid){holding=false;return auth.signOut()}
      return db.collection('users').doc(r.user.uid).set({devs:FV.arrayUnion(dev())},{merge:true}).then(function(){holding=false;C.note='';PP.toast&&PP.toast('Appareil confirmé','ok');proceed(r.user)});
    }).catch(function(e){holding=false;C.state='ready';C.note=C.msg(e);emit();try{auth.signOut()}catch(x){}});
  }

  /* ---------- Après connexion : appareil connu ? pseudo ? puis synchro ---------- */
  function proceed(u){
    C.state='checking';emit();
    var ref=db.collection('users').doc(u.uid);
    ref.get().then(function(doc){
      var data=doc.exists?doc.data():{},devs=data.devs||[];
      var viaGoogle=method==='google'||(method===null&&u.providerData.some(function(p){return p.providerId==='google.com'}));
      if(!viaGoogle&&!faux(u.email)&&devs.length&&devs.indexOf(dev())<0)return askDevice(u);
      method=null;
      if(devs.indexOf(dev())<0)ref.set({devs:FV.arrayUnion(dev())},{merge:true}).catch(noop);
      var fresh=u.emailVerified?Promise.resolve():u.reload().then(function(){if(auth.currentUser&&auth.currentUser.emailVerified)return auth.currentUser.getIdToken(true)}).catch(noop);
      return fresh.then(function(){if(!auth.currentUser)throw {parti:1};u=auth.currentUser;return db.collection('banned').doc(u.uid).get().then(function(b){if(b.exists){C.note='Ce compte a été banni du site.'+(b.data().why?' Raison : '+b.data().why:'');C.state='ready';throw {banned:1}}},function(){})}).then(function(){return db.collection('profiles').doc(u.uid).get()}).then(function(pd){
        if(!pd.exists||!pd.data().name){C.state='need-name';emit();return}
        C.name=pd.data().name;C.noReq=!!pd.data().noReq;C.verified=!!u.emailVerified;confirme(u);retiens(C.name,u.email);attach(u,data);
      });
    }).catch(function(e){if(e&&e.parti)return;if(e&&e.banned){auth.signOut();emit();return}C.state='error';C.err=C.msg(e);emit()});
  }
  function profiles(){try{return JSON.parse(localStorage.getItem('pp-profiles'))||[]}catch(e){return []}}
  function prefix(name){return 'pp-p-'+name+'-'}
  function snapshot(name){var p=prefix(name),d={};Object.keys(localStorage).forEach(function(k){if(k.indexOf(p)===0&&k.slice(p.length)!=='cloud-t')d[k.slice(p.length)]=localStorage.getItem(k)});return d}
  /* le compte en ligne utilise un profil de ce navigateur qui porte son pseudo */
  function attach(u,remote){
    var map={};try{map=JSON.parse(localStorage.getItem('pp-cloud-map'))||{}}catch(e){}
    var list=profiles(),name=map[u.uid];
    if(!name||!list.some(function(p){return p.n===name})){
      var n=C.name,i=2;while(list.some(function(p){return p.n.toLowerCase()===n.toLowerCase()&&p.uid&&p.uid!==u.uid}))n=C.name.slice(0,12)+i++;
      name=n;map[u.uid]=name;localStorage.setItem('pp-cloud-map',JSON.stringify(map));
      var ex=list.filter(function(p){return p.n.toLowerCase()===name.toLowerCase()})[0];
      if(ex){ex.uid=u.uid;name=ex.n;map[u.uid]=name;localStorage.setItem('pp-cloud-map',JSON.stringify(map))}else list.push({n:name,pin:null,t:Date.now(),uid:u.uid});
      localStorage.setItem('pp-profiles',JSON.stringify(list));
    }
    C.local=name;
    var lt=+localStorage.getItem(prefix(name)+'cloud-t')||0,wait=Promise.resolve();
    /* v2 synchro : on fusionne au lieu d'écraser, et on compare « différent » plutôt que « plus récent »
       (les horloges des téléphones et des PC ne sont jamais pareilles : avant, des favoris ajoutés sur un appareil pouvaient disparaître) */
    if(remote&&remote.d&&remote.t&&remote.t!==lt)merge(remote,name);
    else wait=push(true);
    wait.then(function(){
      if(PP.profile()!==name){localStorage.setItem('pp-profile',name);location.reload();return}
      C.state='sync';emit();schedule();listenUser();if(C.verified)startSocial();
    });
  }
  /* clés du profil changées sur cet appareil depuis le dernier envoi : elles gagnent sur la version en ligne */
  /* v3 (hors ligne) : les clés changées sont gardées dans ce navigateur avec leur valeur d'avant (pp-cloud-dirty-<profil>),
     même si on ferme l'appli ou si on joue sans réseau. À la synchro, les compteurs (parties, victoires, temps de jeu,
     zgegcoins, ennemis abattus…) s'additionnent : 3 parties jouées hors ligne s'ajoutent à celles du compte en ligne. */
  var userUn=null,dirtyName=null,dirty={};
  function dirtyKey(n){return 'pp-cloud-dirty-'+n}
  function loadDirty(n){try{return JSON.parse(localStorage.getItem(dirtyKey(n)))||{}}catch(e){return {}}}
  var dirtyT=0;function saveDirty(){clearTimeout(dirtyT);var n=dirtyName,d=dirty;dirtyT=setTimeout(function(){if(n)rawSet(dirtyKey(n),JSON.stringify(d))},400)}
  function useDirty(n){if(n===dirtyName)return;dirtyName=n;dirty=n?loadDirty(n):{}}
  function counter(k){return /^st-/.test(k)||/(^|-)(zg|coins|kills|parties|win|wins|play-time)$/.test(k)||k==='zg'||k==='play-time'}
  function num(v){return v!=null&&v!==''&&isFinite(+v)}
  useDirty(PP.profile&&PP.profile()||null);
  C._merge=function(r,n){return merge(r,n)};/* pour les tests */
  function merge(remote,name){
    useDirty(name);
    var p=prefix(name),changed=false,never=!(+localStorage.getItem(p+'cloud-t'));
    Object.keys(remote.d).forEach(function(k){var v=remote.d[k];
      if(Object.prototype.hasOwnProperty.call(dirty,k)){
        var loc=localStorage.getItem(p+k),base=dirty[k];
        /* compteur changé ici et en ligne : on ajoute ce qui a été fait ici depuis la dernière synchro */
        if(counter(k)&&num(v)&&(num(loc)||loc==null)){var nv=String(Math.max(0,(+v)+((+loc||0)-(+base||0))));if(nv!==loc){rawSet(p+k,nv);changed=true}dirty[k]=v;return}
        /* profil jamais synchronisé (créé hors ligne) : pour le reste (perso, réglages…), c'est le compte en ligne qui gagne */
        if(never){delete dirty[k];if(loc!==v){rawSet(p+k,v);changed=true}}
        return;
      }
      if(localStorage.getItem(p+k)!==v){rawSet(p+k,v);changed=true}});
    saveDirty();
    rawSet(p+'cloud-t',remote.t);
    if(changed)try{document.dispatchEvent(new CustomEvent('pp-profile'))}catch(e){}
    if(Object.keys(dirty).length)C.saveSoon();
    return changed;
  }
  /* écoute en direct de la sauvegarde : un favori ajouté sur le téléphone arrive tout seul sur le PC */
  function listenUser(){
    if(userUn){userUn();userUn=null}if(!C.user||!db)return;
    userUn=db.collection('users').doc(C.user.uid).onSnapshot(function(doc){
      if(doc.metadata&&doc.metadata.hasPendingWrites)return;
      var x=doc.data();if(!x||!x.d||!x.t||!C.local)return;
      var lt=+localStorage.getItem(prefix(C.local)+'cloud-t')||0;if(x.t===lt)return;
      merge(x,C.local);lastSent=JSON.stringify(snapshot(C.local));
    },noop);
  }
  function push(force){
    if(!C.user||!C.local)return Promise.resolve();var d=snapshot(C.local),js=JSON.stringify(d);if(!force&&js===lastSent)return Promise.resolve();lastSent=js;var t=Date.now(),sent=dirty;dirty={};saveDirty();
    var o={d:d,t:t,name:C.name,email:C.mail()},ref=db.collection('users').doc(C.user.uid);if(C.ident())o.id=C.ident();
    return ref.update(o).catch(function(e){if(e&&e.code==='not-found')return ref.set(o,{merge:true});throw e}).then(function(){localStorage.setItem(prefix(C.local)+'cloud-t',t);C.lastSync=t;if(C.state!=='checking')C.state='sync';emit()}).catch(function(e){lastSent='';Object.keys(sent).forEach(function(k){if(!(k in dirty))dirty[k]=sent[k]});saveDirty();C.state='error';C.err=C.msg(e);emit()});
  }
  /* sauvegarde immédiate : chaque changement du profil part en ligne (regroupé, au plus toutes les 3 s) */
  var soonT=null,lastPush=0;
  C.saveSoon=function(){if(!C.user||!C.local)return;clearTimeout(soonT);soonT=setTimeout(function(){lastPush=Date.now();push(false)},Math.max(800,3000-(Date.now()-lastPush)))};
  var oSet=Storage.prototype.setItem,oDel=Storage.prototype.removeItem,oGet=Storage.prototype.getItem;
  function rawSet(k,v){try{oSet.call(localStorage,k,v)}catch(e){}}
  /* toute clé du profil ouvert est notée, connecté ou non (hors ligne aussi) */
  function mark(st,k,old){try{var n=C.local||(PP.profile&&PP.profile());if(!n||st!==window.localStorage)return;var pre='pp-p-'+n+'-';k=String(k);if(k.indexOf(pre)!==0||/cloud-t$/.test(k))return;
    useDirty(n);var kk=k.slice(pre.length);if(!Object.prototype.hasOwnProperty.call(dirty,kk)){dirty[kk]=old;saveDirty()}if(C.local)C.saveSoon()}catch(e){}}
  try{Storage.prototype.setItem=function(k,v){var old=this===window.localStorage?oGet.call(this,k):null;oSet.call(this,k,v);if(old!==String(v))mark(this,k,old)};Storage.prototype.removeItem=function(k){var old=this===window.localStorage?oGet.call(this,k):null;oDel.call(this,k);if(old!=null)mark(this,k,old)}}catch(e){}
  document.addEventListener('pp-perso',function(){if(socialOn)setTimeout(presence,300)});
  window.addEventListener('pagehide',function(){push(false)});
  function schedule(){clearInterval(pushT);pushT=setInterval(function(){push(false);if(C.user&&document.visibilityState==='visible'&&(C.attente()||(!C.verified&&C.mail()))){var av1=!!C.attente();C.checkVerified().then(function(ok){if(ok&&!(av1&&C.attente())&&!rouv)PP.toast&&PP.toast('Adresse mail confirmée','ok')}).catch(noop)}},20000)}
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')push(false)});

  /* ---------- Actions du compte ---------- */
  function goodPass(p){return p&&p.length>=8&&/[a-zA-Z]/.test(p)&&/\d/.test(p)}
  C.goodPass=goodPass;
  var PRIS='Cet identifiant est déjà pris. Choisis-en un autre.';
  /* libre ou déjà pris ? (pendant qu'on tape) */
  C.free=function(name){var k=low(name);if(!db||!k)return Promise.reject({});return db.collection('usernames').doc(k).get().then(function(d){return !d.exists||!!(C.user&&d.data().uid===C.user.uid)})};
  /* un compte à identifiant garde le même pour se connecter, même s'il change de pseudo : le nouveau pseudo y renvoie (champ l) */
  function fichePseudo(u,name){var o={uid:u.uid,name:name};if(faux(u.email))o.l=u.email.slice(0,-IDDOM.length);return o}
  C.signup=function(name,email,pass){
    name=clean(name);if(slug(name).length<2)return fail('Choisis un identifiant d\'au moins 2 lettres ou chiffres.');
    var sans=!email;if(sans)email=slug(name)+IDDOM;
    if(!goodPass(pass))return fail('Mot de passe : 8 caractères minimum, avec au moins une lettre et un chiffre.');
    var key=name.toLowerCase(),u=null;holding=true;method='password';
    return db.collection('usernames').doc(key).get().then(function(d){if(d.exists)throw {message:PRIS};return auth.createUserWithEmailAndPassword(email,pass).catch(function(e){if(sans&&e&&e.code==='auth/email-already-in-use')throw {message:PRIS};throw e})})
      .then(function(r){u=r.user;return db.collection('usernames').doc(key).set({uid:u.uid,name:name}).catch(function(){return u.delete().then(function(){u=null;throw {message:PRIS}})})})
      .then(function(){return Promise.all([u.updateProfile({displayName:name}),db.collection('profiles').doc(u.uid).set({name:name,av:av(),seen:Date.now()}),db.collection('users').doc(u.uid).set({devs:[dev()]},{merge:true})])})
      .then(function(){if(!sans)return u.sendEmailVerification({url:HOME+'#account'}).catch(noop)})
      .then(function(){holding=false;method=null;if(PP.site&&PP.site.newAccount)PP.site.newAccount();try{PP.track&&PP.track.log&&PP.track.log('signup')}catch(e){}proceed(u)})
      .catch(function(e){holding=false;if(auth.currentUser)proceed(auth.currentUser);throw e});
  };
  function mauvais(e){return e&&/^auth\/(invalid-credential|invalid-login-credentials|wrong-password|user-not-found)$/.test(e.code)}
  /* id : une adresse mail, un identifiant, ou le pseudo actuel */
  C.login=function(id,pass){
    id=String(id||'').trim();method='password';C.note='';
    var k=slug(id),essais=id.indexOf('@')>0?[id]:[ids()[k],k&&k+IDDOM].filter(Boolean),fait={},cherche=id.indexOf('@')<0;
    function va(){
      var m=essais.shift();
      if(m){if(fait[m])return va();fait[m]=1;return auth.signInWithEmailAndPassword(m,pass).catch(function(e){if(!mauvais(e))throw e;return va()})}
      if(cherche){cherche=false;var c=low(id);return (c?db.collection('usernames').doc(c).get():Promise.resolve(null)).then(function(d){var l=d&&d.exists&&d.data().l;if(typeof l==='string'&&slug(l)===l&&l)essais.push(l+IDDOM)},noop).then(va)}
      return fail(id.indexOf('@')>0?'Mail ou mot de passe incorrect.':'Identifiant ou mot de passe incorrect. Si ton compte a une adresse mail, connecte-toi avec elle.');
    }
    return va().catch(function(e){method=null;throw e})};
  C.google=function(){method='google';C.note='';var p=new firebase.auth.GoogleAuthProvider();return auth.signInWithPopup(p).catch(function(e){if(e&&e.code==='auth/popup-blocked')return auth.signInWithRedirect(p);method=null;throw e})};
  /* oublié : par mail seulement. Un identifiant marche si cet appareil connaît son adresse */
  C.reset=function(id){id=String(id||'').trim();var email=id.indexOf('@')>0?id:ids()[slug(id)];
    if(!email||faux(email))return fail('Tape l\'adresse mail de ton compte. Sans adresse mail ni compte Google relié, le mot de passe ne peut pas être récupéré.');
    return auth.sendPasswordResetEmail(email,{url:HOME+'#account'})};
  /* mot de passe depuis la page Compte : changer (on redemande l'ancien), ou en ajouter un à un compte Google */
  C.hasPw=function(){var u=auth&&auth.currentUser;return !!(u&&u.providerData.some(function(p){return p.providerId==='password'}))};
  C.changePw=function(oldp,newp){var u=auth&&auth.currentUser;if(!u)return fail('Pas connecté');
    return prouve(u,oldp).then(function(){return u.updatePassword(newp)}).then(function(){if(passe)passe=newp})};
  C.addPw=function(newp){var u=auth&&auth.currentUser;if(!u)return fail('Pas connecté');var cred=function(){return firebase.auth.EmailAuthProvider.credential(u.email,newp)};
    return u.linkWithCredential(cred()).catch(function(e){if(!e||e.code!=='auth/requires-recent-login')throw e;
      return u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider()).then(function(){return u.linkWithCredential(cred())})})};
  /* redemande une preuve avant un changement sensible : le mot de passe, sinon la fenêtre Google */
  function prouve(u,pass){return C.hasPw()?u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,pass)).catch(function(e){throw mauvais(e)?{message:'Mot de passe actuel incorrect.'}:e}):u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider())}
  /* ajoute ou change l'adresse mail : elle ne remplace l'ancienne qu'après le clic sur le lien reçu */
  C.setMail=function(mail,pass){var u=auth&&auth.currentUser;if(!u)return fail('Pas connecté');mail=String(mail||'').trim();
    if(faux(mail.toLowerCase()))return fail('Adresse mail invalide.');
    if(mail.toLowerCase()===String(u.email).toLowerCase())return fail('C\'est déjà ton adresse.');
    return prouve(u,pass).then(function(){return u.verifyBeforeUpdateEmail(mail,{url:HOME+'#account'})})
      .then(function(){passe=pass||null;attend({uid:u.uid,email:mail,id:C.ident(),t:Date.now()});emit()},function(e){throw e&&e.code==='auth/email-already-in-use'?{message:'Cette adresse sert déjà à un autre compte.'}:e})};
  C.oublieMail=function(){attend(null);passe=null;emit()};
  C.linkGoogle=function(){var u=auth&&auth.currentUser;if(!u)return fail('Pas connecté');
    return u.linkWithPopup(new firebase.auth.GoogleAuthProvider()).catch(function(e){throw e&&(e.code==='auth/credential-already-in-use'||e.code==='auth/email-already-in-use')?{message:'Ce compte Google est déjà relié à un autre compte Pixel Pause.'}:e})
      .then(function(){return u.reload().then(function(){return u.getIdToken(true)}).catch(noop)}).then(function(){C.verified=!!u.emailVerified;emit();if(C.verified)startSocial();return C.googleMail()})};
  C.unlinkGoogle=function(){var u=auth&&auth.currentUser;if(!u)return fail('Pas connecté');if(!C.hasPw())return fail('Ajoute d\'abord un mot de passe, sinon tu ne pourrais plus te connecter.');
    return u.unlink('google.com').then(function(){emit()})};
  C.resendVerify=function(){var u=auth&&auth.currentUser;var at=C.attente();if(u&&at)return u.verifyBeforeUpdateEmail(at.email,{url:HOME+'#account'}).catch(function(e){throw e&&e.code==='auth/requires-recent-login'?{message:'Retape ton adresse et ton mot de passe pour renvoyer le mail.'}:e});if(u&&faux(u.email))return fail('Ajoute d\'abord une adresse mail.');return u?u.sendEmailVerification({url:HOME+'#account'}):fail('Pas connecté')};
  C.checkVerified=function(){var u=auth&&auth.currentUser;if(!u)return Promise.resolve(false);return u.reload().then(function(){return auth.currentUser.getIdToken(true)}).then(function(){C.verified=!!auth.currentUser.emailVerified;confirme(auth.currentUser);emit();if(C.verified)startSocial();return C.verified}).catch(function(e){if(rouv)return rouv;if(e&&e.code==='auth/user-token-expired'&&C.attente())return rouvre();throw e})};
  C.claimName=function(name){
    var u=auth&&auth.currentUser;if(!u)return fail('Pas connecté');name=clean(name);if(name.length<2)return fail('Choisis un pseudo d\'au moins 2 lettres.');var key=name.toLowerCase();
    return db.collection('usernames').doc(key).get().then(function(d){if(d.exists&&d.data().uid!==u.uid)throw {message:'Ce pseudo est déjà pris.'};if(!d.exists)return db.collection('usernames').doc(key).set(fichePseudo(u,name))})
      .then(function(){return db.collection('profiles').doc(u.uid).set({name:name,av:av(),seen:Date.now()},{merge:true})}).then(function(){return u.updateProfile({displayName:name}).catch(noop)}).then(function(){proceed(u)});
  };
  /* v58 : changer de pseudo — le nouveau doit être libre, l'ancien est libéré pour les autres */
  C.rename=function(name){var u=auth&&auth.currentUser;if(!u)return Promise.reject({message:'Pas connecté'});name=clean(name);if(name.length<2)return Promise.reject({message:'Choisis un pseudo d\'au moins 2 lettres.'});
    var key=name.toLowerCase(),old=String(C.name||'').toLowerCase();if(name===C.name)return Promise.resolve(name);
    return db.collection('usernames').doc(key).get().then(function(d){if(d.exists&&d.data().uid!==u.uid)throw {message:'Ce pseudo est déjà pris.'};if(!d.exists)return db.collection('usernames').doc(key).set(fichePseudo(u,name))})
      .then(function(){return db.collection('profiles').doc(u.uid).set({name:name},{merge:true})})
      .then(function(){if(old&&old!==key)return db.collection('usernames').doc(old).delete().catch(noop)})
      .then(function(){return u.updateProfile({displayName:name}).catch(noop)}).then(function(){C.name=name;retiens(name,u.email);emit();return name})};
  C.cancel=function(){C.state='ready';C.note='';C.pendingEmail=null;emit()};
  C.logout=function(){sortie=true;try{PP.track&&PP.track.log&&PP.track.log('logout')}catch(e){}stopSocial();if(userUn){userUn();userUn=null}var p=push(true);setTimeout(function(){p.then(function(){return auth.signOut()},function(){return auth.signOut()}).then(function(){localStorage.setItem('pp-profile','');location.hash='account';location.reload()})},200)};
  C.syncNow=function(){return push(true)};

  /* avis des joueurs : une note (1 à 5) par compte et par jeu, lisible par tous */
  C.rate=function(id,n){if(!db||!C.user)return;if(!C.verified){PP.toast&&PP.toast('Ajoute et confirme une adresse mail pour noter','warn');return}var o={};o['u:'+C.user.uid]=n;db.collection('ratings').doc(id).set(o,{merge:true}).catch(function(){})};
  C.ratings=function(cb){if(!db)return;db.collection('ratings').get().then(function(s){var d={};s.forEach(function(doc){d[doc.id]=doc.data()});cb(d)}).catch(function(){})};

  /* ---------- Présence : en ligne, dans quel salon ---------- */
  var presT=null,roomJ='null',avJ='';C.room=null;
  var PAGES={menu:1,room:1,join:1,perso:1,friends:1,account:1,settings:1,admin:1};
  function curGame(){var v=PP.cur&&PP.cur();return v&&!PAGES[v]?v:null}
  /* stats publiques (mini profil) : parties, victoires, temps de jeu, jeu préféré */
  function pubStats(){var pre=prefix(C.local||''),p=0,w=0,fav='',fm=0;Object.keys(localStorage).forEach(function(k){if(k.indexOf(pre+'st-')!==0)return;var m=/^st-(.+)-(parties|win)$/.exec(k.slice(pre.length));if(!m)return;var v=+localStorage.getItem(k)||0;if(m[2]==='parties'){p+=v;if(v>fm){fm=v;fav=m[1]}}else w+=v});
    var since=0;try{since=Date.parse(C.user.metadata.creationTime)||0}catch(e){}return {p:p,w:w,time:Math.round(+localStorage.getItem(pre+'play-time')||0),fav:fav,since:since}}
  C.status=function(){try{return localStorage.getItem('pp-status')||'on'}catch(e){return 'on'}};
  C.setStatus=function(s){try{localStorage.setItem('pp-status',s)}catch(e){}presence();emit()};
  /* état d'un joueur à partir de son profil : on, busy (occupé), game (en partie), off */
  C.statusOf=function(pr){if(!pr||!pr.seen||pr.seen<Date.now()-150000||pr.st==='off')return 'off';if(pr.st==='busy')return 'busy';if(pr.g)return 'game';return 'on'};
  C.setNoReq=function(v){C.noReq=!!v;if(C.user)return db.collection('profiles').doc(C.user.uid).set({name:C.name,noReq:!!v},{merge:true});return Promise.resolve()};
  function presence(){if(!C.user||!C.name||!C.verified)return;var a=av();avJ=JSON.stringify(a);db.collection('profiles').doc(C.user.uid).set({name:C.name,av:a,seen:Date.now(),room:C.room||null,st:C.status(),g:curGame(),stats:pubStats()},{merge:true}).catch(noop)}
  var gT=0;document.addEventListener('pp-go',function(){clearTimeout(gT);gT=setTimeout(function(){if(socialOn)presence()},1200)});
  C.setRoom=function(r){var j=JSON.stringify(r||null);if(j===roomJ)return;roomJ=j;C.room=r||null;presence()};
  setInterval(function(){if(socialOn&&JSON.stringify(av())!==avJ)presence()},5000);

  /* ---------- Amis ---------- */
  var socialOn=false,unsubs=[],fUn={},cUn={},seenReq={},reqInit=false,lastNote={},openUn=null;
  function fdoc(a,b){return db.collection('friends').doc(a).collection('list').doc(b)}
  function friend(uid){return C.friends.filter(function(f){return f.uid===uid})[0]}
  C.friend=friend;
  C.friendUids=function(){return C.friends.filter(function(f){return f.status==='friends'}).map(function(f){return f.uid})};
  C.online=function(f){return !!(f&&f.prof&&f.prof.seen>Date.now()-150000)};
  C.badge=function(){return Object.keys(C.unread).length+C.friends.filter(function(f){return f.status==='pending_in'}).length};
  function startSocial(){
    if(socialOn||!C.user||!C.verified)return;socialOn=true;
    presence();clearInterval(presT);presT=setInterval(presence,60000);
    unsubs.push(db.collection('banned').doc(C.user.uid).onSnapshot(function(d){if(d.exists){PP.toast&&PP.toast('Ce compte a été banni du site.','warn');setTimeout(C.logout,1500)}},noop));
    unsubs.push(db.collection('friends').doc(C.user.uid).collection('list').onSnapshot(function(s){
      var l=[];s.forEach(function(d){var x=d.data();x.uid=d.id;var old=friend(d.id);if(old)x.prof=old.prof;l.push(x)});
      l.forEach(function(f){if(f.status==='pending_in'&&!seenReq[f.uid]&&reqInit){PP.toast&&PP.toast(f.name+' veut être ton ami','ok');try{PP.sfx.play('join')}catch(e){}}if(f.status==='pending_in')seenReq[f.uid]=1});
      reqInit=true;C.friends=l;watch();emit();
    },function(e){console.warn('amis',e)}));
  }
  function stopSocial(){socialOn=false;clearInterval(presT);unsubs.forEach(function(f){f()});unsubs=[];Object.keys(fUn).forEach(function(k){fUn[k]()});Object.keys(cUn).forEach(function(k){cUn[k]()});fUn={};cUn={};C.friends=[];C.unread={};if(openUn)openUn();openUn=null}
  function lrKey(uid){return 'pp-lr-'+(C.user?C.user.uid:'')+'-'+uid}
  function watch(){
    var want={};C.friends.forEach(function(f){if(f.status==='friends')want[f.uid]=1});
    Object.keys(fUn).forEach(function(id){if(!want[id]){fUn[id]();delete fUn[id];if(cUn[id]){cUn[id]();delete cUn[id]}delete C.unread[id]}});
    Object.keys(want).forEach(function(id){
      if(fUn[id])return;
      fUn[id]=db.collection('profiles').doc(id).onSnapshot(function(d){var f=friend(id);if(f){f.prof=d.data()||{};emit()}},noop);
      var first=true;
      cUn[id]=chatCol(id).orderBy('t','desc').limit(1).onSnapshot(function(s){
        s.forEach(function(d){var m=d.data(),lr=+localStorage.getItem(lrKey(id))||0;
          if(m.from!==C.user.uid&&m.t>lr&&C.openChat!==id){C.unread[id]=1;
            if(!first&&lastNote[id]!==m.t){lastNote[id]=m.t;var f=friend(id);PP.toast&&PP.toast((f?(f.prof&&f.prof.name||f.name):'?')+' : '+String(m.text).slice(0,60),'ok');try{PP.sfx.play('ui')}catch(e){}}}
          else delete C.unread[id]});
        first=false;emit();
      },noop);
    });
  }
  /* v-amis : si le serveur refuse (jeton de connexion périmé, par ex. juste après avoir confirmé son mail),
     on recharge le jeton et on réessaie une fois avant d'afficher une erreur */
  function denied(e){return e&&e.code==='permission-denied'}
  function retry(fn){return fn().catch(function(e){if(!denied(e)||!auth.currentUser)throw e;var u=auth.currentUser;
    return u.reload().then(function(){return u.getIdToken(true)}).then(function(){C.verified=!!u.emailVerified;if(!C.verified)throw {message:'Confirme ton adresse mail (lien reçu par mail), puis réessaie.'};return fn()})})}
  C.retry=retry;
  function sendReq(o){
    var t=Date.now();
    function commit(){var b=db.batch();b.set(fdoc(C.user.uid,o.uid),{status:'pending_out',name:o.name,t:t});b.set(fdoc(o.uid,C.user.uid),{status:'pending_in',name:C.name,t:t});return b.commit()}
    /* une vieille fiche peut rester chez lui (demande d'avant) : on l'efface puis on recommence */
    return retry(commit).catch(function(e){if(!denied(e))throw e;return fdoc(o.uid,C.user.uid).delete().then(commit)})
      .then(function(){return o.name},function(e){console.warn('ami',e);throw {message:denied(e)?'Impossible d\'envoyer la demande à '+o.name+'. Recharge la page puis réessaie.':C.msg(e)}});
  }
  C.addFriend=function(name){
    if(!C.user||!C.verified)return fail('Ajoute et confirme une adresse mail d\'abord (page Compte).');
    var key=low(name);if(key.length<2)return fail('Entre le pseudo de ton ami.');
    return db.collection('usernames').doc(key).get().then(function(d){
      if(!d.exists)throw {message:'Aucun joueur avec ce pseudo.'};var o=d.data();
      if(o.uid===C.user.uid)throw {message:'C\'est ton propre pseudo !'};
      return db.collection('profiles').doc(o.uid).get().then(function(pd){var ex0=friend(o.uid);if(pd.exists&&pd.data().noReq&&!(ex0&&ex0.status==='pending_in'))throw {message:o.name+' n\'accepte pas les demandes d\'ami pour l\'instant.'};if(pd.exists&&pd.data().name)o.name=pd.data().name;return o})}).then(function(o){
      var ex=friend(o.uid);if(ex&&ex.status==='friends')throw {message:'Vous êtes déjà amis.'};
      if(ex&&ex.status==='pending_in')return C.accept(o.uid).then(function(){return o.name});
      if(ex&&ex.status==='pending_out')throw {message:'Demande déjà envoyée.'};
      return sendReq(o);
    });
  };
  C.addFriendUid=function(uid){return db.collection('profiles').doc(uid).get().then(function(d){if(!d.exists)throw {message:'Joueur introuvable.'};return C.addFriend(d.data().name)})};
  C.accept=function(uid){
    function commit(){var b=db.batch();b.update(fdoc(C.user.uid,uid),{status:'friends'});b.update(fdoc(uid,C.user.uid),{status:'friends'});return b.commit()}
    return retry(commit).catch(function(e){
      if(!denied(e))throw e;
      /* sa demande n'existe plus de son côté (annulée, ou fiches qui ne correspondent plus) :
         on enlève la demande périmée et on lui envoie une demande à notre tour */
      var f=friend(uid);
      return db.collection('profiles').doc(uid).get().then(function(pd){var o={uid:uid,name:(pd.exists&&pd.data().name)||(f&&f.name)||'?'};
        return fdoc(C.user.uid,uid).delete().then(function(){return sendReq(o)}).then(function(){throw {message:'Sa demande n\'était plus valable : on vient de lui renvoyer une demande. Dès qu\'il accepte, vous êtes amis.'}})});
    });
  };
  C.remove=function(uid){return retry(function(){var b=db.batch();b.delete(fdoc(C.user.uid,uid));b.delete(fdoc(uid,C.user.uid));return b.commit()})};

  /* ---------- Messages privés ---------- */
  function cid(uid){return [C.user.uid,uid].sort().join('_')}
  function chatCol(uid){return db.collection('chats').doc(cid(uid)).collection('msgs')}
  function markRead(uid){try{localStorage.setItem(lrKey(uid),Date.now())}catch(e){}if(C.unread[uid]){delete C.unread[uid];emit()}}
  C.openChatWith=function(uid,cb){C.closeChat();C.openChat=uid;markRead(uid);
    openUn=chatCol(uid).orderBy('t','desc').limit(60).onSnapshot(function(s){var l=[];s.forEach(function(d){l.push(d.data())});l.reverse();markRead(uid);cb(l)},function(e){cb(null,e)})};
  C.closeChat=function(){if(openUn)openUn();openUn=null;C.openChat=null};
  C.sendDM=function(uid,text,extra){if(!C.user||!C.verified)return fail('Pas connecté');text=String(text||'').trim().slice(0,500);if(!text)return Promise.resolve();
    var m={from:C.user.uid,text:text,t:Date.now()};if(extra)Object.keys(extra).forEach(function(k){m[k]=extra[k]});return retry(function(){return chatCol(uid).add(m)})};
})();

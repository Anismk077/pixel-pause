/* Pixel Pause — fenêtre de connexion et de création de compte (au milieu de l'écran, en étapes).
   Un identifiant et un mot de passe suffisent ; l'adresse mail est facultative et peut s'ajouter après (page Compte). */
(function(){
  'use strict';
  var esc=PP.esc,C=PP.cloud,MAILRE=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  var ov=null,step=null,fresh=false,ed=null,avant=null;
  function close(){if(!ov)return;ov.classList.add('out');var o=ov;ov=null;step=null;setTimeout(function(){o.remove()},220);document.documentElement.classList.remove('auth-open');if(ed&&ed.stage)ed.stage.dispose();ed=null;if(avant&&avant.isConnected)avant.focus({preventScroll:true});avant=null}
  function shell(inner){
    if(!ov){avant=document.activeElement;ov=document.createElement('div');ov.className='auth-ov';ov.innerHTML='<div class="auth-box" role="dialog" aria-modal="true" aria-labelledby="auth-t"><button type="button" class="auth-x" aria-label="Fermer">×</button><div class="auth-in"></div></div>';document.body.appendChild(ov);document.documentElement.classList.add('auth-open');
      ov.addEventListener('mousedown',function(e){if(e.target===ov&&step!=='perso'&&!rempli())close()});ov.querySelector('.auth-x').onclick=function(){if(step==='perso'&&fresh)done();else close()};
      ov.addEventListener('keydown',piege);
      if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock()}
    var box=ov.querySelector('.auth-box');box.classList.toggle('wide',step==='perso');box.scrollTop=0;
    var inn=ov.querySelector('.auth-in');inn.innerHTML=inner;inn.classList.remove('swap');void inn.offsetWidth;inn.classList.add('swap');return inn;
  }
  /* un clic à côté ne ferme pas une fenêtre où on a déjà tapé quelque chose */
  function rempli(){return [].some.call(ov.querySelectorAll('input'),function(i){return i.value&&i.value!==i.defaultValue})}
  function piege(e){if(e.key!=='Tab')return;var l=[].filter.call(ov.querySelectorAll('button,input,a[href]'),function(x){return !x.disabled&&x.offsetParent});if(!l.length)return;var a=l[0],z=l[l.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
  function titre(t,s){return '<h2 class="auth-t" id="auth-t">'+t+'</h2>'+(s?'<p class="auth-sub">'+s+'</p>':'')}
  function dots(n){return '<ol class="auth-steps">'+['Compte','Perso','C\'est parti'].map(function(s,i){return '<li class="'+(i<n?'ok':i===n?'on':'')+'"'+(i===n?' aria-current="step"':'')+'>'+s+'</li>'}).join('')+'</ol>'}
  function err(m,ok){var e=ov&&ov.querySelector('.auth-err');if(e){e.textContent=m||'';e.className='auth-err'+(ok?' ok':'')}}
  function occupe(b,t){if(t){b.dataset.t=b.textContent;b.textContent=t;b.disabled=true}else{b.disabled=false;if(b.dataset.t)b.textContent=b.dataset.t}}
  function champ(l,n,at,aide){return '<label class="auth-l"><span>'+l+'</span><input name="'+n+'" '+at+'>'+(aide||'')+'</label>'}
  function mdp(su){return '<div class="auth-l"><label for="auth-p">Mot de passe</label><span class="auth-pw"><input id="auth-p" name="p" type="password" autocomplete="'+(su?'new-password':'current-password')+'"'+(su?' aria-describedby="auth-pa"':'')+'><button type="button" class="auth-eye">Voir</button></span>'+(su?'<ul class="auth-r" id="auth-pa"><li>8 caractères</li><li>une lettre</li><li>un chiffre</li></ul>':'')+'</div>'}
  var G='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.500c0-1.600-.2-3.100-.4-4.500H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.500z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
  function google(inn){inn.querySelector('[data-g]').onclick=function(){var g=this;g.disabled=true;err('');ob('login');C.google().catch(function(e){ob(null);g.disabled=false;err(C.msg(e))})}}

  /* libre ou déjà pris : on vérifie pendant qu'on tape ; deja = le pseudo qu'on a déjà */
  function libre(inp,out,deja){
    var t=0,n=0,de=out.textContent,cl=out.className;
    function dit(m,c){out.textContent=m;out.className=cl+(c?' '+c:'')}
    inp.addEventListener('input',function(){clearTimeout(t);var k=++n,v=C.cleanName(inp.value);
      if(v.length<2||(deja&&v===deja))return dit(de);
      t=setTimeout(function(){C.free(v).then(function(ok){if(k===n)dit(ok?'C\'est libre':'Déjà pris',ok?'oui':'non')}).catch(function(){if(k===n)dit(de)})},350)});
    if(inp.value&&!deja)inp.dispatchEvent(new Event('input'));
  }

  function form(mode,garde){
    step=mode;var su=mode==='signup',note=C&&C.note,pre=garde||(!su&&C&&C.prefill)||'';
    var inn=shell((su?dots(0):'')+(su?titre('Crée ton compte','Un identifiant, un mot de passe, et c\'est bon.'):titre('Content de te revoir'))+
      (note?'<p class="auth-note" role="status">'+esc(note)+'</p>':'')+
      '<form class="auth-f" novalidate>'+
      (su?champ('Identifiant','n','maxlength="14" autocomplete="username" autocapitalize="none" spellcheck="false" aria-describedby="auth-na" value="'+esc(C.cleanName(pre.indexOf('@')<0&&pre||PP.profile()||''))+'"','<small class="auth-a" id="auth-na" aria-live="polite">C\'est aussi ton pseudo. Tes amis le verront.</small>')
        :champ('Identifiant ou adresse mail','m','autocomplete="username" autocapitalize="none" spellcheck="false" value="'+esc(pre)+'"'))+
      mdp(su)+
      (su?champ('Adresse mail <em>(facultatif)</em>','e','type="email" autocomplete="email"','<small class="auth-a">Pour retrouver ton mot de passe, et pour les amis et les messages. Tu peux l\'ajouter plus tard.</small>')
        :'<button type="button" class="linkbtn auth-forgot">Mot de passe oublié ?</button>')+
      '<p class="auth-err" role="alert"></p><button type="submit" class="primary auth-go">'+(su?'Créer mon compte':'Se connecter')+'</button></form>'+
      '<div class="auth-or"><span>ou</span></div><button type="button" class="auth-g" data-g>'+G+'<span>Continuer avec Google</span></button>'+
      '<p class="auth-sw"><span>'+(su?'Déjà un compte ?':'Pas encore de compte ?')+'</span> <button type="button" class="linkbtn" data-sw="'+(su?'login':'signup')+'">'+(su?'Se connecter':'Créer un compte')+'</button></p>');
    var f=inn.querySelector('form'),pw=f.p,un=su?f.n:f.m;
    if(note)C.note='';
    setTimeout(function(){(un.value?pw:un).focus()},60);
    inn.querySelector('.auth-eye').onclick=function(){var s=pw.type==='password';pw.type=s?'text':'password';this.textContent=s?'Cacher':'Voir'};
    if(su){libre(un,inn.querySelector('#auth-na'));
      var R=inn.querySelectorAll('.auth-r li');pw.oninput=function(){var v=pw.value;[v.length>=8,/[a-zA-Z]/.test(v),/\d/.test(v)].forEach(function(ok,i){R[i].className=ok?'ok':''})}}
    inn.querySelector('[data-sw]').onclick=function(){form(su?'login':'signup',un.value.trim())};
    var fg=inn.querySelector('.auth-forgot');if(fg)fg.onclick=function(){oubli(un.value.trim())};
    google(inn);
    f.addEventListener('input',function(){err('')});
    f.onsubmit=function(e){e.preventDefault();var p=pw.value,go=f.querySelector('.auth-go'),v=un.value.trim(),m=su?f.e.value.trim():'';
      function stop(i,t){err(t);i.focus()}
      if(su){
        if(v.indexOf('@')>=0)return stop(un,'Pas de @ dans l\'identifiant. Ton adresse mail se met plus bas.');
        if(C.slug(v).length<2)return stop(un,'Choisis un identifiant d\'au moins 2 lettres ou chiffres.');
        if(!C.goodPass(p))return stop(pw,'Mot de passe : 8 caractères minimum, avec au moins une lettre et un chiffre.');
        if(m&&!MAILRE.test(m))return stop(f.e,'Adresse mail invalide.');
      }else{if(!v)return stop(un,'Entre ton identifiant ou ton adresse mail.');if(!p)return stop(pw,'Entre ton mot de passe.')}
      err('');occupe(go,su?'Création du compte…':'Connexion…');ob(su?'perso':'login');C.prefill='';
      function rate(x){ob(null);fresh=false;occupe(go);err(C.msg(x))}
      if(su){fresh=true;C.signup(v,m,p).then(function(){PP.sfx.play('win')}).catch(rate)}else C.login(v,p).catch(rate);
    };
  }
  function oubli(v){
    step='oubli';var inn=shell(titre('Mot de passe oublié','Tape l\'adresse mail de ton compte : on t\'envoie un lien pour en choisir un nouveau.')+
      '<form class="auth-f" novalidate>'+champ('Adresse mail','m','type="email" autocomplete="email" value="'+esc(v&&v.indexOf('@')>0?v:'')+'"')+'<p class="auth-err" role="alert"></p><button type="submit" class="primary auth-go">Recevoir le lien</button></form>'+
      '<p class="auth-sec">Pas d\'adresse mail sur ton compte ? Si tu as relié Google, connecte-toi avec Google. Sinon, écris à Anis depuis la page Soutenir.</p><p class="auth-sw"><button type="button" class="linkbtn" data-back>Revenir à la connexion</button></p>');
    var f=inn.querySelector('form');setTimeout(function(){f.m.focus()},60);
    inn.querySelector('[data-back]').onclick=function(){form('login',v)};
    f.onsubmit=function(e){e.preventDefault();var m=f.m.value.trim(),go=f.querySelector('.auth-go');if(!MAILRE.test(m))return err('Adresse mail invalide.');occupe(go,'Envoi…');
      C.reset(m).then(function(){step='oubli-ok';shell(titre('Regarde tes mails')+'<p class="auth-sub">Si un compte existe avec <b>'+esc(m)+'</b>, le lien vient de partir. Regarde aussi dans les spams.</p><button type="button" class="primary auth-go" data-back>Revenir à la connexion</button>').querySelector('[data-back]').onclick=function(){form('login',m)}})
        .catch(function(x){occupe(go);err(C.msg(x))})};
  }
  function nameStep(){
    step='name';var inn=shell(dots(0)+titre('Choisis ton pseudo','C\'est lui que tes amis verront et taperont pour t\'ajouter.')+'<form class="auth-f" novalidate>'+champ('Pseudo','n','maxlength="14" autocomplete="nickname" value="'+esc(C.cleanName(C.user&&C.user.displayName||PP.profile()||''))+'"','<small class="auth-a" id="auth-na" aria-live="polite">2 à 14 caractères</small>')+'<p class="auth-err" role="alert"></p><button type="submit" class="primary auth-go">Valider</button></form><p class="auth-sw"><button type="button" class="linkbtn" data-out>Annuler et se déconnecter</button></p>');
    var f=inn.querySelector('form');libre(f.n,inn.querySelector('#auth-na'));setTimeout(function(){f.n.focus();f.n.select()},60);
    f.onsubmit=function(e){e.preventDefault();var go=f.querySelector('.auth-go');occupe(go,'Un instant…');err('');ob('perso');C.claimName(f.n.value).catch(function(e2){ob(null);occupe(go);err(C.msg(e2))})};
    inn.querySelector('[data-out]').onclick=function(){close();C.logout()};
  }
  function deviceStep(){
    step='device';shell(titre('Nouvel appareil')+'<p class="auth-sub">Pour protéger ton compte, on vient d\'envoyer un lien à <b>'+esc(C.pendingEmail||'')+'</b>.</p><ol class="auth-ol"><li>Ouvre ce mail sur cet appareil (regarde aussi les spams).</li><li>Clique sur le lien : la connexion se termine toute seule.</li></ol><p class="auth-sec">Le lien marche pendant une heure.</p><p class="auth-sw"><button type="button" class="linkbtn" data-back>Revenir à la connexion</button></p>');
    ov.querySelector('[data-back]').onclick=function(){C.cancel();form('login')};
  }
  function persoStep(){
    step='perso';var inn=shell(dots(1)+titre('Crée ton perso','C\'est lui qu\'on verra sur ton compte, dans les salons et dans les jeux 3D. Tu pourras le changer quand tu veux.')+'<div class="auth-ed"></div>');
    ed=PP.perso.editor(inn.querySelector('.auth-ed'),{compact:true,doneLabel:'C\'est parti !',onDone:done});
  }
  function done(){
    if(ed&&ed.stage)ed.stage.dispose();ed=null;
    step='done';var id=C&&C.ident(),m=C&&C.mail();
    var inn=shell(dots(2)+'<div class="auth-done"><canvas class="auth-cv"></canvas><h2 class="auth-t" id="auth-t"><span>Bienvenue</span> '+esc(C&&C.name||'')+'</h2>'+
      (m&&!C.verified?'<p class="auth-sub">On t\'a envoyé un mail à <b>'+esc(m)+'</b>. Clique sur le lien pour débloquer les amis et les messages.</p>'
        :id?'<p class="auth-sub">Ton compte est prêt. Retiens bien ton mot de passe : sans adresse mail, on ne pourra pas te le redonner.</p>'
        :'<p class="auth-sub">Ton compte est prêt et tout est sauvegardé en ligne.</p>')+
      '<div class="row"><button type="button" class="primary" data-play>Jouer</button><button type="button" class="ghost" data-acc>'+(id&&!C.googleMail()?'Ajouter une adresse mail':'Voir mon compte')+'</button></div></div>');
    var st=PP.perso.stage(inn.querySelector('.auth-cv'),{hello:true,autoWave:true});if(st)setTimeout(function(){st.jump()},300);
    fresh=false;
    var a=inn.querySelector('[data-acc]');if(id&&!C.googleMail())a.dataset.compte='mail';
    a.onclick=function(){close();if(!a.dataset.compte)PP.go('account')};inn.querySelector('[data-play]').onclick=function(){close();PP.go('menu')};
  }
  /* l'étape suivante survit au rechargement de la page qui suit la connexion */
  function ob(v){try{if(v===undefined)return sessionStorage.getItem('pp-onboard');if(v===null)sessionStorage.removeItem('pp-onboard');else sessionStorage.setItem('pp-onboard',v)}catch(e){}}
  function sync(){
    if(!C)return;
    if(C.state==='need-device'){deviceStep();return}
    if(C.state==='need-name'){if(step!=='name')nameStep();return}
    if(C.relogin){C.relogin=false;form('login');return}
    if(C.user&&C.name&&(C.state==='sync'||C.state==='error')){
      var o=ob();
      if(o==='perso'){ob(null);fresh=true;persoStep();return}
      if(o==='login'||(ov&&step==='login')){ob(null);close();PP.toast('Connecté : salut '+C.name+' !','ok');PP.sfx.play('win');if(PP.cur()!=='account')PP.go('account');return}
    }
    if(ov&&!C.user&&step==='login'&&C.note)form('login',ov.querySelector('[name=m]').value);
  }
  if(C&&C.on){var last='';C.on(function(){var s=C.state+'|'+(C.user&&C.user.uid)+'|'+C.name+'|'+(C.note||'')+'|'+!!C.relogin;if(s===last)return;last=s;sync()})}
  PP.auth={open:function(mode){if(!C||C.state==='off'){PP.toast('Comptes en ligne indisponibles','warn');return}if(C.offline&&!C.ready){PP.toast('Pas de connexion Internet.','warn');return}if(C.user&&C.name){PP.go('account');return}if(C.state==='need-name')return nameStep();if(C.state==='need-device')return deviceStep();fresh=false;form(mode==='login'?'login':'signup')},close:close,libre:libre};
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov&&step!=='perso')close()});
  document.addEventListener('click',function(e){var b=e.target.closest('[data-auth]');if(b&&!b.closest('#acc-box')){e.preventDefault();PP.auth.open(b.dataset.auth)}});
})();

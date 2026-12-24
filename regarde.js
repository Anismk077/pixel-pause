/* Pixel Pause : en salon, quand on a perdu (ou fini) avant les autres, on voit en direct l'écran de celui qui joue encore.
   Un jeu n'a qu'une chose à faire sur son écran d'attente :  PP.regarde('id du jeu', function(){return [ids des joueurs encore en jeu]})
   La liste est relue en continu ; quand elle est vide (ou quand l'écran d'attente se ferme), la vue se coupe toute seule.
   L'écran est envoyé en vidéo (WebCodecs) par la connexion du salon, ou en petites images si le navigateur ne sait pas faire.
   Celui qui joue n'envoie rien tant que personne ne le regarde. */
(function(){
  'use strict';
  var net=PP.net,$=PP.$,esc=PP.esc,VID=!!(window.VideoEncoder&&window.VideoFrame),LIT=!!window.VideoDecoder;
  function nom(id){var p=(net.players||[]).filter(function(q){return q.id===id})[0];return p?p.name:'?'}
  function scene(id){var v=$('v-'+id);return v&&v.querySelector('.stage')}
  function b64(u8){var s='',i=0;for(;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s)}
  function octets(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
  /* un message pour un joueur précis : tout passe par le chef */
  function envoyer(ids,d){if(net.isHost)porter(ids,d,net.me.id);else net.send({t:'rg',a:ids,d:d})}
  var SAUT={};
  function porter(ids,d,de){ids.forEach(function(id){
    if(id===net.me.id){recu(d,de);return}
    /* connexion saturée : on saute des images jusqu'à la prochaine image complète, le jeu passe avant */
    if(d.k==='v'){if(d.s==='key'&&net.charge(id)<200000)SAUT[id]=0;else if(net.charge(id)>200000&&!SAUT[id]){SAUT[id]=1;setTimeout(function(){porter([de],{k:'cle',g:d.g},id)},700)}if(SAUT[id])return}
    net.to(id,{t:'rg',f:de,d:d})})}
  net.on(function(m,from){if(!m||m.t!=='rg'||!m.d)return;
    if(net.isHost&&m.a){if(Array.isArray(m.a))porter(m.a.slice(0,16),m.d,from);return}
    if(m.f)recu(m.d,m.f)});
  function recu(d,de){if(d.k==='oui')spectateur(d,de);else if(d.k==='non')delete VUS[de];else if(d.k==='cle')E.cle=true;else if(R&&R.id===de&&d.g===R.g)image(d)}

  /* ---------- celui qui joue : il envoie son écran à ceux qui le regardent ---------- */
  var VUS={},E={enc:null,cfg:null,cle:true,t:0,n:0,w:0,h:0,mode:'',tk:0,busy:false,dernier:0},tampon=document.createElement('canvas'),tg=null,CODEC=null;
  function spectateur(d,de){if(d.g!==PP.cur())return;if(!VUS[de])E.cle=true;VUS[de]={g:d.g,vid:d.vid,lent:d.lent,t:performance.now()};oeil()}
  function vivants(){var now=performance.now();return Object.keys(VUS).filter(function(id){var v=VUS[id];if(now-v.t>4500||v.g!==PP.cur()||!net.inRoom()){delete VUS[id];return false}return true})}
  function oeil(){var l=vivants(),st=scene(PP.cur()),o=document.querySelector('.rg-oeil');if(!l.length||!st){if(o)o.remove();return}
    if(!o){o=document.createElement('div');o.className='rg-oeil'}if(o.parentNode!==st)st.appendChild(o);
    var t=l.length===1?nom(l[0])+' te regarde':l.length+' potes te regardent';if(o.textContent!==t)o.textContent=t}
  /* le meilleur codec que ce navigateur sait écrire */
  function choisir(w,h,cb){if(CODEC!==null){cb(CODEC);return}var L=['vp8','avc1.42001f'],i=0;
    (function suite(){if(i>=L.length){CODEC='';cb('');return}var c=L[i++],k={codec:c,width:w,height:h,bitrate:9e5,framerate:30};if(c!=='vp8')k.avc={format:'annexb'};
      VideoEncoder.isConfigSupported(k).then(function(r){if(r.supported){CODEC=c;cb(c)}else suite()},suite)})()}
  function fermer(){if(E.enc){try{E.enc.close()}catch(e){}E.enc=null}E.tk++}
  /* toutes les toiles visibles du jeu, l'une sur l'autre */
  function peindre(maxW,maxH){var st=scene(PP.cur());if(!st)return false;var doc=st,fr=st.querySelector('iframe');
    if(fr){try{doc=fr.contentDocument.body}catch(e){return false}if(!doc)return false}
    var L=[],i,l=doc.querySelectorAll('canvas');for(i=0;i<l.length;i++){var c=l[i];if(c.closest('.rg')||c.closest('.overlay')||!c.width||!c.height)continue;var r=c.getBoundingClientRect();if(r.width<8||r.height<8)continue;L.push([c,r])}
    if(!L.length)return false;var B=L[0];L.forEach(function(x){if(x[1].width*x[1].height>B[1].width*B[1].height)B=x});
    var b=B[1],k=Math.min(maxW/b.width,maxH/b.height),w=Math.round(b.width*k/2)*2,h=Math.round(b.height*k/2)*2;
    if(tampon.width!==w||tampon.height!==h){tampon.width=w;tampon.height=h;tg=null}if(!tg)tg=tampon.getContext('2d',{alpha:false});
    tg.fillStyle='#141210';tg.fillRect(0,0,w,h);
    L.forEach(function(x){var r=x[1];try{tg.drawImage(x[0],(r.left-b.left)*k,(r.top-b.top)*k,r.width*k,r.height*k)}catch(e){}});return true}
  function filmer(t){
    var ids=vivants();if(!ids.length){if(E.enc)fermer();return}
    var lent=net.relais||ids.some(function(i){return VUS[i].lent}),vid=VID&&CODEC!==''&&ids.every(function(i){return VUS[i].vid});
    if(t-E.t<1000/(vid?(lent?13:32):(lent?3.5:10)))return;
    if(E.busy||net.charge()>150000||(E.enc&&E.enc.encodeQueueSize>2))return;
    if(!peindre(vid?(lent?428:854):480,vid?(lent?240:480):270))return;E.t=t;
    var g=PP.cur();
    if(!vid){E.busy=true;tampon.toBlob(function(b){if(!b){E.busy=false;return}b.arrayBuffer().then(function(a){E.busy=false;envoyer(ids,{k:'v',g:g,s:'key',c:'jpg',b:b64(new Uint8Array(a))})})},'image/jpeg',lent?.4:.55);return}
    var w=tampon.width,h=tampon.height;
    if(!E.enc||E.w!==w||E.h!==h||E.lent!==lent){
      fermer();E.w=w;E.h=h;E.lent=lent;E.busy=true;var tk=E.tk;
      choisir(w,h,function(c){E.busy=false;if(tk!==E.tk||!c)return;
        try{var en=new VideoEncoder({output:function(ch,meta){var cs=meta&&meta.decoderConfig&&meta.decoderConfig.colorSpace;if(cs)E.cs=cs.toJSON?cs.toJSON():{primaries:cs.primaries,transfer:cs.transfer,matrix:cs.matrix,fullRange:cs.fullRange};var u=new Uint8Array(ch.byteLength);ch.copyTo(u);envoyer(vivants(),{k:'v',g:PP.cur(),s:ch.type,c:c,w:w,h:h,n:E.n++,ts:ch.timestamp,cs:ch.type==='key'?E.cs:undefined,b:b64(u)})},error:function(){if(E.enc===en){E.enc=null;CODEC=''}}});
          var k={codec:c,width:w,height:h,bitrate:lent?18e4:9e5,framerate:lent?12:30,latencyMode:'realtime'};if(c!=='vp8')k.avc={format:'annexb'};en.configure(k);E.enc=en;E.cle=true}catch(e){CODEC=''}});return}
    try{var f=new VideoFrame(tampon,{timestamp:Math.round(t*1000)}),cle=E.cle||t-E.dernier>4000;if(cle){E.cle=false;E.dernier=t}E.enc.encode(f,{keyFrame:cle});f.close()}catch(e){fermer();CODEC=''}}
  /* juste après le dessin du jeu, dans la même image (sinon une toile 3D est déjà vidée) */
  PP.apresImage=function(t){if(!cadre())filmer(t)};
  function cadre(){var st=net.inRoom()&&PP.cur()&&scene(PP.cur());return st&&st.querySelector('iframe[src]')}
  /* jeux dans un cadre : on suit leur propre horloge */
  var suivi=null;function suivre(){var f=Object.keys(VUS).length&&cadre(),w=f&&f.contentWindow;if(!w||suivi===w)return;suivi=w;
    (function tour(){if(!Object.keys(VUS).length||!f.isConnected||f.contentWindow!==w||!cadre()){suivi=null;return}try{filmer(performance.now());w.requestAnimationFrame(tour)}catch(e){suivi=null}})()}

  /* ---------- celui qui regarde ---------- */
  var R=null;
  /* sansEcran : le jeu n'a pas d'écran d'attente par-dessus (on est K.O. mais la partie continue) */
  PP.regarde=function(g,qui,sansEcran){
    if(!net.inRoom()||PP.cur()!==g||!scene(g))return;
    if(R&&R.g===g){R.qui=qui;R.sans=!!sansEcran;tic();return}
    arreter();R={g:g,qui:qui,sans:!!sansEcran,id:null,l:[],tm:0};R.tm=setInterval(tic,300);tic()};
  PP.regarde.stop=function(){arreter()};
  function arreter(){if(!R)return;var r=R;R=null;clearInterval(r.tm);if(r.id)envoyer([r.id],{k:'non',g:r.g});if(r.dec)try{r.dec.close()}catch(e){}if(r.el)r.el.remove();var st=scene(r.g);if(st)st.classList.remove('rg-on')}
  function tic(){
    if(!R)return;var st=scene(R.g),ov=st&&st.querySelector('.overlay');
    if(!net.inRoom()||PP.cur()!==R.g||!st||(!R.sans&&ov&&ov.hidden)){arreter();return}
    var l=[];try{l=R.qui()||[]}catch(e){}l=l.filter(function(id){return id!==net.me.id&&(net.players||[]).some(function(p){return p.id===id})});
    if(!l.length){arreter();return}R.l=l;
    if(l.indexOf(R.id)<0)suivreJoueur(l[0]);else barre();
    var now=performance.now();if(now-(R.on||0)>1400){R.on=now;envoyer([R.id],{k:'oui',g:R.g,vid:LIT&&!R.jpg,lent:!!net.relais})}
    if(R&&R.vu&&now-R.vu>5000){R.vu=0;st.classList.remove('rg-on')}}
  function suivreJoueur(id){if(R.id)envoyer([R.id],{k:'non',g:R.g});R.id=id;R.on=0;R.n=null;R.vu=0;if(R.dec){try{R.dec.close()}catch(e){}R.dec=null}
    var st=scene(R.g);st.classList.remove('rg-on');
    if(!R.el){var e=R.el=document.createElement('div');e.className='rg';e.innerHTML='<canvas></canvas><div class="rg-bar" role="status"><button type="button" data-rg="-1" aria-label="Joueur précédent">‹</button><span class="rg-nom"></span><button type="button" data-rg="1" aria-label="Joueur suivant">›</button></div>';
      e.addEventListener('click',function(x){var b=x.target.closest('[data-rg]');if(!b||!R||R.l.length<2)return;suivreJoueur(R.l[(R.l.indexOf(R.id)+(+b.dataset.rg)+R.l.length)%R.l.length]);tic()});
      R.cv=e.querySelector('canvas');R.cx=R.cv.getContext('2d');st.appendChild(e)}
    barre()}
  function barre(){var s=R.vu?'<i></i>En direct <b>'+esc(nom(R.id))+'</b>':'On va voir l\'écran de <b>'+esc(nom(R.id))+'</b>…',n=R.el.querySelector('.rg-nom');if(R.txt!==s){R.txt=s;n.innerHTML=s}R.el.classList.toggle('rg-plus',R.l.length>1)}
  function montrer(src,w,h){if(R.cv.width!==w||R.cv.height!==h){R.cv.width=w;R.cv.height=h}R.cx.drawImage(src,0,0,w,h);var neuf=!R.vu;R.vu=performance.now();if(neuf){scene(R.g).classList.add('rg-on');barre()}}
  function cle(){if(performance.now()-(R.dc||0)<500)return;R.dc=performance.now();envoyer([R.id],{k:'cle',g:R.g})}
  function image(d){var r=R;
    if(d.c==='jpg'){var im=new Image();im.onload=function(){if(R===r)montrer(im,im.naturalWidth,im.naturalHeight)};im.src='data:image/jpeg;base64,'+String(d.b).replace(/[^A-Za-z0-9+/=]/g,'');return}
    if(!LIT||!(d.w>0&&d.w<=1920&&d.h>0&&d.h<=1080))return;
    if(d.s!=='key'&&(!R.dec||R.n==null||d.n!==R.n+1)){R.n=null;cle();return}
    try{
      if(!R.dec||R.dk!==d.c+d.w+'x'+d.h||R.dec.state!=='configured'){if(R.dec&&R.dec.state!=='closed')R.dec.close();
        var de=R.dec=new VideoDecoder({output:function(f){if(R===r&&R.dec===de)montrer(f,f.displayWidth,f.displayHeight);f.close()},error:function(){if(R===r&&R.dec===de){R.dec=null;R.n=null;R.rate=(R.rate||0)+1;if(R.rate>2){R.jpg=true;R.on=0}else cle()}}});
        var cf={codec:d.c,codedWidth:d.w,codedHeight:d.h,optimizeForLatency:true};if(d.cs)cf.colorSpace=d.cs;de.configure(cf);R.dk=d.c+d.w+'x'+d.h}
      R.dec.decode(new EncodedVideoChunk({type:d.s,timestamp:d.ts,data:octets(d.b)}));R.n=d.n}
    catch(e){R.n=null;cle()}}
  setInterval(function(){oeil();suivre()},400);
  document.addEventListener('pp-go',function(){if(R&&R.g!==PP.cur())arreter();oeil()});

  /* Néon Rush : branché de l'extérieur, sur les messages de position de la course.
     Le jeu peut prendre le relais avec sa propre vue : PP.games.run.regarde = true */
  var C={};
  net.on(function(m){if(!m||m.t!=='rel'||!m.d||m.d.g!=='run')return;C[m.from]={dead:m.d.dead,t:performance.now()};
    if(R||m.d.dead||PP.cur()!=='run'||PP.games.run&&PP.games.run.regarde)return;var o=$('rn-ov'),t=$('rn-title');
    if(o&&!o.hidden&&t&&/^Crash/.test(t.textContent))PP.regarde('run',function(){var n=performance.now();return Object.keys(C).filter(function(id){return !C[id].dead&&n-C[id].t<3000})})});
})();

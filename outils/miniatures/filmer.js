/* node outils/miniatures/filmer.js [id…] [--sortie=dossier] [--s=10] [--ips=15] [--max=3 : pas plus de 3 s, pour un coup d’œil]
   Ouvre chaque jeu du site, le fait jouer par un robot (robots.js) et enregistre les images : <sortie>/<id>/0001.jpg…
   L'horloge du jeu est pilotée : la vidéo est fluide même si le rendu 3D est lent. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const site=path.join(__dirname,'../..'),M=process.env.MODULES||path.join(__dirname,'node_modules'),a=process.argv.slice(2),op=(n,d)=>{const x=a.find(s=>s.startsWith('--'+n+'='));return x?x.split('=').slice(1).join('='):d};
const out=op('sortie','/tmp/films'),SEC=+op('s',10),IPS=+op('ips',15),N=+op('n',3),ids=a.filter(s=>!s.startsWith('--'));
const ty={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm'};
/* Edelweiss : la montagne est rangée en ligne ; on la garde sur le disque d'une fois sur l'autre */
const cache=path.join(require('os').tmpdir(),'edelweiss-s3');
function s3(r){const u=r.request().url().split('?')[0],f=path.join(cache,u.split('/').pop());fs.mkdirSync(cache,{recursive:true});try{if(!fs.existsSync(f))require('child_process').execFileSync('curl',['-fsSL','-o',f,u]);return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}catch(e){return r.abort()}}
const srv=http.createServer((q,r)=>{let f=path.join(site,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}
  /* accès du robot aux variables internes de chaque jeu : R.f('kart','K') pour le fichier, R.q('S') pour le jeu ouvert */
  if(/tower-game.index\.html$/.test(f))d=Buffer.from(d.toString().replace('game=TowerGame(','window.__tg=game=TowerGame('));const nm=path.basename(f,'.js');if(f===path.join(site,nm+'.js'))d=Buffer.from(d.toString().replace("'use strict';","'use strict';(window.__Q=window.__Q||{})['"+nm+"']=function(q){return eval(q)};").replace(/setup:function\(C\)\{/g,'setup:function(C){window.__E=function(q){return eval(q)};'));
  if(f.endsWith('mini.js'))d=Buffer.concat([d,Buffer.from('\n;if(window.__mini)__mini();')]);
  r.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const b64=f=>fs.readFileSync(M+f).toString('base64');
const css=`html{scrollbar-gutter:auto!important;overflow:hidden!important}@font-face{font-family:Anton;src:url(data:font/woff;base64,${b64('/@fontsource/anton/files/anton-latin-400-normal.woff')})}@font-face{font-family:"IBM Plex Mono";font-weight:600;src:url(data:font/woff;base64,${b64('/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff')})}
.ag-who,.ag-lockhint,.toast,.pp-toast,.fs-btn,.st-bar,.stage-bar,#roombar,#cookie,.pp-fsbar{display:none!important}`;
srv.listen(0,async()=>{
  const u='http://localhost:'+srv.address().port+'/',b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const robots=['robots.js','robots-grands.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');let file=ids.slice();
  async function un(id){
    const c=await b.newContext({viewport:{width:960,height:540},locale:'fr-FR'}),p=await c.newPage(),log=[];
    p.on('pageerror',e=>log.push('ERR '+e.message.slice(0,160)));p.on('console',m=>{if(/^(ERR|BOT|LOG|décor)/.test(m.text()))log.push(m.text().slice(0,200))});
    await p.route(/^https?:\/\/(?!localhost)/,r=>/edelweiss-game\.s3/.test(r.request().url())?s3(r):/three(\.js|\.min|@)/.test(r.request().url())?r.fulfill({path:M+'/three/build/three.min.js'}):r.abort());
    await p.addInitScript({path:path.join(__dirname,'film-page.js')});
    await p.addInitScript(()=>{try{localStorage.setItem('pp-ob','1');localStorage.setItem('pp-seen','1')}catch(e){}});
    try{
      await p.goto(u,{waitUntil:'load',timeout:90000});await p.addStyleTag({content:css});await p.addScriptTag({content:robots});
      await p.evaluate(()=>{__accroche();const P=THREE.WebGLRenderer;});
      await p.waitForTimeout(400);
      const d=path.join(out,id);fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});
      await p.evaluate(id=>{document.querySelectorAll('.modal,.ob,.hub-ov').forEach(e=>e.remove());__R.id=id;if((ROBOTS[id]||{}).verrou){Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>__R.C&&__R.C.cv||document.querySelector('#v-'+id+' canvas')})}(ROBOTS[id]&&ROBOTS[id].avant||function(){})(__R);PP.go(id)},id);
      await p.waitForTimeout(1500);
      await p.evaluate(async id=>{const o=ROBOTS[id]||{};const v=document.getElementById('v-'+id),b=v.querySelector('[data-a^="m:'+(o.mode||'')+'"]')||v.querySelector('[data-a^="m:"]');if(b)b.click();else{const m=o.mode&&v.querySelector('.mode[data-m="'+o.mode+'"]');if(m)m.click()}await new Promise(r=>setTimeout(r,b?450:50));if(o.lancer)await o.lancer(__R);else{const s=document.getElementById(id+'-start'),ov=document.getElementById(id+'-ov');if(s&&s.offsetParent&&(!b||ov&&!ov.hidden))s.click()}},id);
      await p.waitForTimeout(+(await p.evaluate(id=>(ROBOTS[id]||{}).attente||60,id)));
      await p.evaluate(id=>{const o=ROBOTS[id]||{},R=__R;if(o.pret)o.pret(R);if(o.css){const y=document.createElement('style');y.textContent=o.css;document.head.appendChild(y)}if(o.sub){R.sub=document.getElementById(id+'-frame').contentWindow.__R;R.sub.virt()}R.virt();const v=document.getElementById('v-'+id),cv=R.C&&R.C.cv||v.querySelector('.stage canvas,canvas');R.el=o.el?document.querySelector(o.el):cv;const st=o.cadre?document.querySelector(o.cadre):(v.querySelector('.stage')||cv);for(let e=st;e&&e!==document.body;e=e.parentElement){e.style.setProperty('transform','none','important');e.style.setProperty('filter','none','important');e.style.setProperty('contain','none','important');e.style.setProperty('animation','none','important');e.style.setProperty('overflow','visible','important')}for(const [k,v] of Object.entries({position:'fixed',left:0,top:0,width:'960px',height:'540px',margin:0,'max-width':'none','max-height':'none','min-height':0,border:0,'z-index':999999,overflow:'hidden'}))st.style.setProperty(k,String(v),'important');for(let e=st.parentElement;e;e=e.parentElement)for(const q of ['will-change','perspective','content-visibility','backdrop-filter','translate','scale','rotate','zoom'])e.style.setProperty(q,q==='content-visibility'?'visible':q==='will-change'?'auto':q==='zoom'?'1':'none','important');for(let q=0;q<3;q++){const r=st.getBoundingClientRect();if(Math.abs(r.left)>.5||Math.abs(r.top)>.5){st.style.setProperty('left',(parseFloat(st.style.left)-r.left)+'px','important');st.style.setProperty('top',(parseFloat(st.style.top)-r.top)+'px','important')}}R.st=st;window.dispatchEvent(new Event('resize'));
        if(cv&&!(R.C&&R.C.cv)&&!R.W){R.W=960;R.H=540}
        R.bot=o.jeu||R.gen(R.defs&&R.defs[id]&&R.defs[id].keys&&(typeof R.defs[id].keys==='function'?R.defs[id].keys('solo'):R.defs[id].keys)||(document.getElementById(id+'-keys')||{}).textContent);
        /* pas de rendu 3D pour les images non gardées */
        const g=R.C&&R.C.R;if(g&&!g.__sk){g.__sk=1;const f=g.render;g.render=function(){if(R.skip())return;return f.apply(this,arguments)}}},id);
      const avance=+(await p.evaluate(id=>{const a=(ROBOTS[id]||{}).avance;return a==null?1.8:a},id));/* 3, 2, 1, GO */
      const sec=+op('max',0)||+(await p.evaluate(id=>(ROBOTS[id]||{}).s||0,id))||SEC,sub=Math.round(30/IPS);
      await p.evaluate(n=>{for(let i=0;i<n;i++){__R.tick();__R.adv(1000/30,false)}},Math.round(avance*30));
      const cdp=await c.newCDPSession(p);let k=0,fin=0;
      for(let i=0;i<sec*IPS;i++){
        const over=await p.evaluate(n=>{const st=__R.st,q=st&&st.getBoundingClientRect();if(q&&(Math.abs(q.left)>.5||Math.abs(q.top)>.5)){st.style.setProperty('left',(parseFloat(st.style.left)-q.left)+'px','important');st.style.setProperty('top',(parseFloat(st.style.top)-q.top)+'px','important')}for(let j=0;j<n;j++){__R.tick();__R.adv(1000/30,j===n-1)}const o=document.getElementById(__R.id+'-ov');return !(ROBOTS[__R.id]||{}).ov&&!!(o&&!o.hidden&&o.offsetParent)},sub);
        const s=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:92});
        fs.writeFileSync(path.join(d,String(++k).padStart(4,'0')+'.jpg'),Buffer.from(s.data,'base64'));
        if(over){fin++;if(fin>3)break}}
      const info=await p.evaluate(()=>{const S=__R.S;if(!S)return '';return Object.keys(S).filter(k=>typeof S[k]!=='function').map(k=>{const v=S[k];return k+(Array.isArray(v)?'['+v.length+(v[0]&&typeof v[0]==='object'?':'+Object.keys(v[0]).slice(0,12).join(','):':'+typeof v[0])+']':typeof v==='object'&&v?'{}':'='+String(v).slice(0,12))}).join(' ')});
      fs.writeFileSync(path.join(d,'info.txt'),k+' images'+(fin?' (fini)':'')+'\n'+log.join('\n')+'\n'+info);console.log(id,k,fin?'FINI':'',log.slice(0,2).join(' / '));
    }catch(e){console.log(id,'ECHEC',String(e.message).split('\n')[0])}
    await c.close()}
  await Promise.all([...Array(N)].map(async()=>{while(file.length)await un(file.shift())}));await b.close();srv.close()});

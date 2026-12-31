/* Miniatures et vidéos de Mot imposteur, Le plus probable et Dessine et devine : la scène animée de leur menu, en grand.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/soiree.js http://localhost:8123 /tmp/soiree */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');
  /* g : le hasard de départ, t : la seconde de l'image fixe, z : largeur de la page (plus petit = plus gros) */
  const F={imp:{g:9,t:3.2,z:640},prob:{g:5,t:3,z:640},draw:{g:3,t:4.4,z:640}};
  const b=await chromium.launch();
  for(const id of Object.keys(F)){const o=F[id],d=path.join(out,id);fs.mkdirSync(d,{recursive:true});
    const p=await (await b.newContext({locale:'fr-FR',viewport:{width:o.z,height:Math.round(o.z*9/16)},deviceScaleFactor:1})).newPage();
    await p.addInitScript(g=>{let a=g;Math.random=()=>{a=a*16807%2147483647;return a/2147483647}},o.g);
    await p.route(/^https?:\/\/(?!localhost)/,r=>/fonts\.g/.test(r.request().url())?r.continue():r.abort());await p.goto(url+'/');await p.waitForFunction(()=>window.PP&&PP.go&&document.readyState==='complete');await p.evaluate(()=>document.fonts.ready);
    await p.addStyleTag({content:'html,body{overflow:hidden!important;scrollbar-gutter:auto!important}.fe-demo{--fe:#2b6fb8;position:fixed!important;inset:0;z-index:99999;min-height:0!important}.toasts{display:none!important}.imp-film{padding:20px 26px!important;gap:22px 26px!important}.imp-fm>span:last-child{height:136px!important}.imp-fm .avatar{width:74px!important;height:64px!important}.imp-fm b{font-size:32px!important}.pr-film{padding:18px 40px!important;gap:20px!important}.pr-film .pr-q{min-height:118px!important}.pr-film .pr-q b{font-size:30px!important}.pr-film .fe-bs>div{grid-template-columns:130px 1fr auto!important}.pr-film .fe-bs i{height:24px!important}.pr-film .avatar{width:32px!important;height:28px!important}.pr-film .fe-bs{gap:8px!important}'});
    await p.evaluate(id=>{const R=DESSINS_ROBOT;[R.simple,R.fin].forEach(l=>Object.keys(l).forEach(k=>{if(k!=='papillon'&&k!=='maison')delete l[k]}));PP.go(id);document.body.appendChild(document.querySelector('#v-'+id+' .fe-demo'))},id);
    const t0=Date.now(),l=[];let fixe=false;while(Date.now()-t0<9000){const t=(Date.now()-t0)/1000;await p.screenshot({path:path.join(d,'v'+String(l.length).padStart(3,'0')+'.jpg'),quality:92,type:'jpeg'});l.push(t);if(!fixe&&t>=o.t){fixe=true;fs.copyFileSync(path.join(d,'v'+String(l.length-1).padStart(3,'0')+'.jpg'),path.join(d,'t.jpg'))}}
    execFileSync('ffmpeg',['-y','-v','error','-i',d+'/t.jpg','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-'+id+'.jpg']);
    execFileSync('ffmpeg',['-y','-v','error','-framerate',(l.length/9).toFixed(2),'-i',d+'/v%03d.jpg','-r','15','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-movflags','+faststart',racine+'/mini/v/'+id+'.mp4']);console.log(id,l.length)}
  await b.close()})();

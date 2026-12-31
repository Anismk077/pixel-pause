/* Miniature et vidéo de Saute-Pixel : le jeu se dessine lui-même, image par image, joué par son robot.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/saut.js http://localhost:8123 /tmp/saut */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,d]=process.argv.slice(2),racine=path.join(__dirname,'../..');fs.mkdirSync(d,{recursive:true});
  /* l'image fixe, puis les morceaux de la vidéo : [niveau, secondes à passer] */
  const T=[12,7],V=[[12,4.5],[37,5],[107,2.6]];
  const b=await chromium.launch(),p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>/fonts\.g/.test(r.request().url())?r.continue():r.abort());await p.goto(url+'/#saut');await p.waitForFunction(()=>window.PP&&PP.saut);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
  const im=await p.evaluate(([T,V])=>{let a=7;Math.random=()=>{a=a*16807%2147483647;return a/2147483647}; /* toujours le même film */
    const v=[];
    function image(l,h,f){const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d');x.setTransform(l/960,0,0,l/960,0,0);f.peint(x);return c.toDataURL('image/png')}
    function film(n,s){const f=PP.saut.film('niveau',n);for(let i=0;i<s*60;i++)f.pas(1/60);return f}
    const t=image(1280,720,film(...T));
    V.forEach(([n,s])=>{const f=film(n,s);for(let i=0;i<28;i++){for(let j=0;j<4;j++)f.pas(1/60);v.push(image(896,504,f))}});return {t,v}},[T,V]);
  const w=(n,x)=>fs.writeFileSync(path.join(d,n),Buffer.from(x.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((x,i)=>w('v'+String(i).padStart(3,'0')+'.png',x));
  execFileSync('ffmpeg',['-y','-v','error','-i',d+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-saut.jpg']);
  execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',d+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-movflags','+faststart',racine+'/mini/v/saut.mp4']);
  await b.close()})();

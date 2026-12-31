/* Miniatures et vidéos d'Interrupteurs, Inondation, Aiguillage, Câbles et Rythme : les jeux se dessinent eux-mêmes, image par image, joués par leurs robots.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/malin.js http://localhost:8123 /tmp/malin */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');
  /* l'image fixe : [quoi, clé, secondes à passer], puis les deux films */
  const F={mjinter:{g:5,t:['jeu','compte',.6],v:[['niveau',98,.6],['niveau',74,.6]]},mjinondation:{g:7,t:['menu',0,5],v:[['menu',0,2],['mini','etoiles',1]]},mjaiguillage:{g:8,t:['mini','express',9],v:[['menu',0,7],['mini','nuit',8]]},wire:{g:4,t:['niveau',46,6],v:[['niveau',8,1],['niveau',46,2]]},mjrythme:{g:6,t:['niveau',20,8],v:[['niveau',20,7],['niveau',26,6]]}};
  const b=await chromium.launch();
  await Promise.all(Object.keys(F).map(async id=>{const d=path.join(out,id);fs.mkdirSync(d,{recursive:true});
    const p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>/fonts\.g/.test(r.request().url())?r.continue():r.abort());await p.goto(url+'/#'+id);const pp=id;await p.waitForFunction(id=>window.PP&&PP[id],pp);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
    const im=await p.evaluate(([pp,o])=>{let a=o.g;Math.random=()=>{a=a*16807%2147483647;return a/2147483647}; /* toujours le même film */
      const G=PP[pp],v=[];
      function image(l,h,f){const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d');x.setTransform(l/960,0,0,l/960,0,0);f.peint(x);return c.toDataURL('image/png')}
      function avance(f,s){for(let i=0;i<s*60;i++)f.pas(1/60)}
      const f=G.film(o.t[0],o.t[1]);avance(f,o.t[2]);const t=image(1280,720,f);
      o.v.forEach(([q,x,s])=>{const f=G.film(q,x);avance(f,s);for(let i=0;i<40;i++){for(let j=0;j<4;j++)f.pas(1/60);v.push(image(896,504,f))}});
      return {t,v}},[pp,F[id]]);
    const w=(n,x)=>fs.writeFileSync(path.join(d,n),Buffer.from(x.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((x,i)=>w('v'+String(i).padStart(3,'0')+'.png',x));
    execFileSync('ffmpeg',['-y','-v','error','-i',d+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+(id==='wire'?'/thumb-':'/mini/t/')+id+'.jpg']);
    execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',d+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-movflags','+faststart',racine+'/mini/v/'+id+'.mp4'])}));
  await b.close()})();

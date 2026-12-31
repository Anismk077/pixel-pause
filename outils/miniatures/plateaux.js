/* Miniatures et vidéos de Morpion, Othello, Points et carrés, Solitaire et Bataille navale : les jeux se dessinent eux-mêmes, joués par leurs robots.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/plateaux.js http://localhost:8123 /tmp/plateaux [mjothello] */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
/* t : [film, sujet, secondes avant l'image] pour la miniature ; v : [film, sujet, secondes avant, nombre d'images] pour la vidéo ; m : le monde (la couleur du fond) */
const F={mjmorpion:{g:7,m:2,t:['mini','sup',7],v:[['mini','dis',0,26],['mini','gob',1,26],['mini','sup',4,28]]},mjothello:{g:3,m:1,t:['mini','bot',16],v:[['mini','bot',4,42],['mini','or',4,38]]},
  mjpoints:{g:9,m:8,t:['mini','or',16],v:[['mini','or',12,42],['mini','pi',12,38]]},mjsolitaire:{g:2,m:5,t:['mini','europe',5],v:[['mini','triangle',1,40],['menu',0,0,40]]},
  navale:{g:5,m:0,t:['menu',0,5.2],v:[['menu',0,0,44],['mini','casse',3,38]]}};
(async()=>{const [url,out,un]=process.argv.slice(2),racine=path.join(__dirname,'../..');const b=await chromium.launch();
  await Promise.all(Object.keys(F).filter(id=>!un||id===un).map(async id=>{const d=path.join(out,id);fs.mkdirSync(d,{recursive:true});
    const p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>/fonts\.g/.test(r.request().url())?r.continue():r.abort());await p.goto(url+'/#'+id);await p.waitForFunction(id=>window.PP&&PP[id],id);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1200);
    const im=await p.evaluate(([id,o])=>{let a=o.g;Math.random=()=>{a=a*16807%2147483647;return a/2147483647}; /* toujours le même film */
      const G=PP[id],v=[];function image(l,h,f){const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d');x.setTransform(l/960,0,0,l/960,0,0);f.peint(x);return c.toDataURL('image/png')}
      const M=(G.WO||G.R.mondes)[o.m];let f=G.film(o.t[0],o.t[1]);f.s.c=M.c;for(let i=0;i<o.t[2]*30;i++)f.pas(1/30);while(f.s.an)f.pas(1/30);f.s.der=-1;const t=image(1280,720,f);
      o.v.forEach(([q,x,av,n],k)=>{f=G.film(q,x);f.s.vit*=1.3;for(let i=0;i<av*30;i++)f.pas(1/30);for(let i=0;i<n;i++){f.pas(1/30);f.pas(1/30);v.push(image(896,504,f))}});return {t,v}},[id,F[id]]);
    const w=(n,x)=>fs.writeFileSync(path.join(d,n),Buffer.from(x.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((x,i)=>w('v'+String(i).padStart(3,'0')+'.png',x));
    execFileSync('ffmpeg',['-y','-v','error','-i',d+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+(id==='navale'?'/thumb-':'/mini/t/')+id+'.jpg']);
    execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',d+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-movflags','+faststart',racine+'/mini/v/'+id+'.mp4'])}));
  await b.close()})();

/* Miniature et vidéo de Defend Montreuil : le jeu se dessine lui-même, image par image, joué par ses robots.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/garde.js http://localhost:8123 /tmp/garde */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(),p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>/fonts\.g/.test(r.request().url())?r.continue():r.abort());await p.goto(url+'/#garde');await p.waitForFunction(()=>window.PP&&PP.gardeSim);await p.waitForTimeout(2500);
  const im=await p.evaluate(()=>{let a=7;Math.random=()=>{a=a*16807%2147483647;return a/2147483647}; /* toujours le même film */
    const Q=PP.gardeSim,v=[],L={v:false,W:960,H:540,ox:85,oy:-196,cs:79};
    function image(l,h,s){const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d');x.setTransform(l/960,0,0,l/960,0,0);s.peint(x);return c.toDataURL('image/png')}
    function film(th,av,n){const s=Q.film(th,L,11);for(let i=0;i<av*30;i++)s.pas(1/30);for(let i=0;i<n;i++){s.pas(1/30);s.pas(1/30);v.push(image(896,504,s))}return s}
    const s=film(0,15,44);film(6,17,40);const t=Q.film(0,L,24);const T=t.jeu.G.T;['cha','moi','har','toi'].forEach(u=>Q.place(T[0],u));Q.place(T[1],'chi');for(let i=0;i<17*30;i++)t.pas(1/30);return {t:image(1280,720,t),v}});
  const w=(n,d)=>fs.writeFileSync(path.join(out,n),Buffer.from(d.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((d,i)=>w('v'+String(i).padStart(3,'0')+'.png',d));await b.close();
  execFileSync('ffmpeg',['-y','-v','error','-i',out+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-garde.jpg']);
  execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',out+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-movflags','+faststart',racine+'/mini/v/garde.mp4'])})();

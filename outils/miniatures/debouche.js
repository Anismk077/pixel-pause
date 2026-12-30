/* Miniature et vidéo de Débouche moi : le jeu se dessine lui-même, image par image, joué par son robot.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/debouche.js http://localhost:8123 /tmp/debouche */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(),p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.goto(url+'/#debouche');await p.waitForTimeout(2500);
  const im=await p.evaluate(()=>{const Q=PP.debouche,v=[];
    function toile(l,h){const c=document.createElement('canvas');c.width=l;c.height=h;return c}
    /* cadre : x, y et largeur de la partie de l'image qu'on garde */
    function image(c,s,k){const x=c.getContext('2d'),e=c.width/k[2];x.setTransform(e,0,0,e,-k[0]*e,-k[1]*e);Q.peint(s,x);return c.toDataURL('image/png')}
    function film(m,lv,av,n,k){const s=Q.neufDemo(m,lv),c=toile(896,504);let i;for(i=0;i<av*30;i++)Q.pas(s,1/30);for(i=0;i<n;i++){Q.pas(s,1/30);Q.pas(s,1/30);v.push(image(c,s,k))}return s}
    const K=[140,58,856];film(2,40,1.3,72,K);
    const s=Q.neufDemo(3,63);for(let i=0;i<84;i++)Q.pas(s,1/30);return {t:image(toile(1280,720),s,K),v}});
  const w=(n,d)=>fs.writeFileSync(path.join(out,n),Buffer.from(d.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((d,i)=>w('v'+String(i).padStart(3,'0')+'.png',d));await b.close();
  execFileSync('ffmpeg',['-y','-v','error','-i',out+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-debouche.jpg']);
  execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',out+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','27','-movflags','+faststart',racine+'/mini/v/debouche.mp4'])})();

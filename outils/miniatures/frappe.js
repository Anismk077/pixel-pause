/* Miniature et vidéo de Course de frappe : le jeu se dessine lui-même, image par image, joué par son robot.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/frappe.js http://localhost:8123 /tmp/frappe */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(),p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.goto(url+'/#typing');await p.waitForTimeout(2500);
  const im=await p.evaluate(()=>{const F=PP.frappe,v=[];
    function toile(l,h){const c=document.createElement('canvas');c.width=l;c.height=h;return c}
    /* cadre : x, y et largeur de la partie de l'image qu'on garde */
    function image(c,s,k,dt){const x=c.getContext('2d'),e=c.width/k[2];x.setTransform(e,0,0,e,-k[0]*e,-k[1]*e);F.peint(s,x,dt);return c.toDataURL('image/png')}
    function partie(g,dec,av,n,k,l){const s=F.apercu(g,.4,dec,l);let i;s.rob=8.5;for(i=0;i<av*30;i++){F.robot(s,1/30);F.pas(s,1/30)}const c=toile(896,504);for(i=0;i<8;i++)image(c,s,k,.05);for(i=0;i<n;i++){F.robot(s,1/30);F.pas(s,1/30);F.robot(s,1/30);F.pas(s,1/30);v.push(image(c,s,k,1/15))}return s}
    const s=partie('course','ville',4,22,[70,66,800],5);partie('eclair','ville',.5,14,[130,90,700],9);partie('pluie','plage',5.2,20,[50,62,850],4);
    const m=F.apercu('course',.4,'ville',5);m.rob=8.5;for(let i=0;i<105;i++){F.robot(m,1/30);F.pas(m,1/30)}const c=toile(1280,720);for(let i=0;i<8;i++)image(c,m,[90,66,760],.05);
    return {t:image(c,m,[90,66,760],.05),v}});
  const w=(n,d)=>fs.writeFileSync(path.join(out,n),Buffer.from(d.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((d,i)=>w('v'+String(i).padStart(3,'0')+'.png',d));await b.close();
  execFileSync('ffmpeg',['-y','-v','error','-i',out+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-typing.jpg']);
  execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',out+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','27','-movflags','+faststart',racine+'/mini/v/typing.mp4'])})();

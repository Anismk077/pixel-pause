/* Miniature et vidéo de Memory : le jeu se dessine lui-même, image par image, joué par son robot.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/memory.js http://localhost:8123 /tmp/memory */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(),p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.goto(url+'/#memory');await p.waitForFunction(()=>window.PP&&PP.memory);await p.waitForTimeout(1500);
  const im=await p.evaluate(()=>{const Q=PP.memory,v=[];
    function toile(l,h){const c=document.createElement('canvas');c.width=l;c.height=h;return c}
    /* cadre : x, y et largeur de la partie de l'image qu'on garde */
    function image(c,s,k){const x=c.getContext('2d'),e=c.width/k[2];x.setTransform(e,0,0,e,-k[0]*e,-k[1]*e);Q.peint(s,x);return c.toDataURL('image/png')}
    function table(dec,g,n,z){const s=Q.demoTable({n},dec,z);s.ct=0;s.q=PP_REFLEX.rng(g);return s}
    function epreuve(k,g,t){const s=Q.partie({live:false,mot:'ep',g:[k],N:1e9,d:.3,q:PP_REFLEX.rng(g)});Q.manche(s);s.ph='jeu';s.t=t;s.cx=480;s.cy=320;return s}
    function film(s,av,n,k){let i;for(i=0;i<av*30;i++)Q.pasDemo(s,1/30);const c=toile(896,504);for(i=0;i<n;i++){Q.pasDemo(s,1/30);Q.pasDemo(s,1/30);v.push(image(c,s,k))}}
    film(table(1,5,6,[130,830,84,530]),3,30,[60,66,840]);film(epreuve('bonneteau',8,1.2),.1,18,[130,80,700]);film(epreuve('suite',11,.6),.2,16,[60,66,840]);
    /* la miniature : la première image où une paire vient d'être trouvée, avec d'autres cartes déjà ouvertes */
    const c=toile(1280,720);let s;for(let g=1;g<40;g++){s=table(0,g,6,[130,830,84,530]);let ok=0,f=0,a=0;for(let i=0;i<900;i++){Q.pasDemo(s,1/30);const E=s.P.E;if(E.f>f){f=E.f;a=i}if(f===3&&i===a+20){ok=1;break}if(s.ph!=='jeu')break}if(ok)break}
    return {t:image(c,s,[60,66,840]),v}});
  const w=(n,d)=>fs.writeFileSync(path.join(out,n),Buffer.from(d.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((d,i)=>w('v'+String(i).padStart(3,'0')+'.png',d));await b.close();
  execFileSync('ffmpeg',['-y','-v','error','-i',out+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-memory.jpg']);
  execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',out+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','27','-movflags','+faststart',racine+'/mini/v/memory.mp4'])})();

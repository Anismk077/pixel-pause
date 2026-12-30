/* Miniature et vidéo de Potions : le jeu se dessine lui-même, image par image, joué par son robot.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/potion.js http://localhost:8123 /tmp/potion */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(),p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.goto(url+'/#potion');await p.waitForTimeout(2500);
  const im=await p.evaluate(()=>{const Q=PP.potion,R=PP_POTION.E,v=[];
    function toile(l,h){const c=document.createElement('canvas');c.width=l;c.height=h;return c}
    /* cadre : x, y et largeur de la partie de l'image qu'on garde */
    function image(c,s,k){const x=c.getContext('2d'),e=c.width/k[2];x.setTransform(e,0,0,e,-k[0]*e,-k[1]*e);Q.peint(s,x);return c.toDataURL('image/png')}
    function range(dec,g){const s=Q.neufDemo(0);s.dec=dec;s.ct=0;s.q=PP_REFLEX.rng(g);s.bot.f=.62;return s}
    function epreuve(k,g){const s=Q.partie({live:false,mot:'ep',g:[k],N:1e9,d:.3,q:PP_REFLEX.rng(g)});Q.manche(s);s.ph='jeu';s.t=.35;s.cx=480;s.cy=320;return s}
    function film(s,av,n,k){let i;for(i=0;i<av*30;i++)Q.pasDemo(s,1/30);const c=toile(896,504);for(i=0;i<n;i++){Q.pasDemo(s,1/30);Q.pasDemo(s,1/30);v.push(image(c,s,k))}}
    film(range(0,5),2.2,28,[40,44,880]);film(epreuve('dose',8),.2,16,[130,70,700]);film(epreuve('bulles',11),.4,16,[40,40,880]);
    /* la miniature : la première image où une fiole se verse, avec la table bien mélangée */
    const s=range(0,5),c=toile(1280,720);for(let i=0;i<600;i++){Q.pasDemo(s,1/30);const a=s.P.an[0];if(i>50&&a&&a.t>.42&&a.t<.6&&s.P.pos[a.a].x>250&&s.P.pos[a.a].x<760)break}s.bot.n='';
    return {t:image(c,s,[40,44,880]),v}});
  const w=(n,d)=>fs.writeFileSync(path.join(out,n),Buffer.from(d.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((d,i)=>w('v'+String(i).padStart(3,'0')+'.png',d));await b.close();
  execFileSync('ffmpeg',['-y','-v','error','-i',out+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-potion.jpg']);
  execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',out+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','27','-movflags','+faststart',racine+'/mini/v/potion.mp4'])})();

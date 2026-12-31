/* Miniatures et vidéos de Blackjack, Poker, La Roue et Roulette russe : les jeux se dessinent eux-mêmes, image par image, joués par leurs robots.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/tables.js http://localhost:8123 /tmp/tables */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');
  /* l'image fixe : [quoi, clé, secondes à passer], puis les deux films */
  const F={bj:{c:'#1f6b47',g:5,t:['menu',0,1.5],v:[['menu',0,.2],['mini','joker',.5]]},poker:{c:'#8c2817',g:11,t:['menu',0,9],v:[['menu',0,6],['mini','ananas',5]]},roue:{c:'#332d66',g:4,t:['menu',0,3],v:[['menu',0,.5],['mini','frein',1]]},rr:{c:'#964825',g:9,t:['menu',0,4],v:[['menu',0,1],['menu',0,7]]}};
  const b=await chromium.launch();
  await Promise.all(Object.keys(F).map(async id=>{const d=path.join(out,id);fs.mkdirSync(d,{recursive:true});
    const p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>/fonts\.g/.test(r.request().url())?r.continue():r.abort());await p.goto(url+'/#'+id);const pp=id;await p.waitForFunction(id=>window.PP&&PP[id],pp);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
    const im=await p.evaluate(([pp,o])=>{let a=o.g;Math.random=()=>{a=a*16807%2147483647;return a/2147483647}; /* toujours le même film */
      const G=PP[pp],v=[];
      function image(l,h,f){const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d');x.setTransform(l/960,0,0,l/960,0,0);f.peint(x);return c.toDataURL('image/png')}
      function avance(f,s){for(let i=0;i<s*60;i++)f.pas(1/60)}
      const f=G.film(o.t[0],o.t[1]);f.p.c=o.c;avance(f,o.t[2]);const t=image(1280,720,f);
      o.v.forEach(([q,x,s])=>{const f=G.film(q,x);if(q==='menu')f.p.c=o.c;avance(f,s);for(let i=0;i<40;i++){for(let j=0;j<4;j++)f.pas(1/60);v.push(image(896,504,f))}});
      return {t,v}},[pp,F[id]]);
    const w=(n,x)=>fs.writeFileSync(path.join(d,n),Buffer.from(x.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((x,i)=>w('v'+String(i).padStart(3,'0')+'.png',x));
    execFileSync('ffmpeg',['-y','-v','error','-i',d+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-'+id+'.jpg']);
    execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',d+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-movflags','+faststart',racine+'/mini/v/'+id+'.mp4'])}));
  await b.close()})();

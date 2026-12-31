/* Miniatures et vidéos de Quatre en ligne et de Blocs : les jeux se dessinent eux-mêmes, image par image, joués par leurs robots.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/grilles.js http://localhost:8123 /tmp/grilles */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');
  const b=await chromium.launch();
  await Promise.all(['c4','blocs'].map(async id=>{const d=path.join(out,id);fs.mkdirSync(d,{recursive:true});
    const p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>/fonts\.g/.test(r.request().url())?r.continue():r.abort());await p.goto(url+'/#'+id);await p.waitForFunction(id=>window.PP&&PP[id],id);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
    const im=await p.evaluate(id=>{let a=id==='c4'?5:11;Math.random=()=>{a=a*16807%2147483647;return a/2147483647}; /* toujours le même film */
      const G=PP[id],v=[];
      function image(l,h,f){const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d');x.setTransform(l/960,0,0,l/960,0,0);f.peint(x);return c.toDataURL('image/png')}
      function film(q,x,av,n){const f=G.film(q,x);for(let i=0;i<av*30;i++)f.pas(1/30);for(let i=0;i<n;i++){f.pas(1/30);f.pas(1/30);if(id==='c4')f.pas(1/60);v.push(image(896,504,f))}}
      let t;
      if(id==='c4'){const M={live:false,c:'#2c8f56',cad:'#2563b8'},s=G.mkDuel({},[{n:'Toi'},{n:'Bidule',bot:1}],M),C=PP_C4;s.ph='jeu';/* la diagonale rouge gagne */['2','1','212','121','2121','21',''].forEach((l,c)=>[...l].forEach(q=>C.pose(s.P,c,+q)));s.ph='finit';s.t=.4;s.w=1;s.gagne=C.ligneDe(s.P,1);t=image(1280,720,{peint:g=>G.peint(s,g,960,540,1)});
        film('menu',0,0,42);film('mini','pop',2,38)}
      else{/* une grille bien remplie, avec quelques lignes grises */const f=G.film('niveau',40),s=f.p.s;s.but=null;s.bot.e=.2;for(let i=0;i<360&&!(s.pieces>12&&s.cur&&s.cur.y>9&&!s.clr&&!s.labels.length&&s.g.slice(14,16).flat().some(v=>v));i++)f.pas(1/30);t=image(1280,720,f);film('menu',0,3,40);film('mini','etoiles',0,40)}
      return {t,v}},id);
    const w=(n,x)=>fs.writeFileSync(path.join(d,n),Buffer.from(x.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((x,i)=>w('v'+String(i).padStart(3,'0')+'.png',x));
    execFileSync('ffmpeg',['-y','-v','error','-i',d+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-'+id+'.jpg']);
    execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',d+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-movflags','+faststart',racine+'/mini/v/'+id+'.mp4'])}));
  await b.close()})();

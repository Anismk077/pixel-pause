/* Miniature et vidéo de Coup de Bâton : le jeu se dessine lui-même, image par image, joué par son robot.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/baton.js http://localhost:8123 /tmp/baton */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,d]=process.argv.slice(2),racine=path.join(__dirname,'../..');fs.mkdirSync(d,{recursive:true});
  /* les morceaux de la vidéo : [niveau, secondes à passer] ; l'image fixe est une scène posée à la main */
  const V=[[57,5.2],[71,5],[119,6]];
  const b=await chromium.launch(),p=await (await b.newContext({locale:'fr-FR'})).newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>/fonts\.g/.test(r.request().url())?r.continue():r.abort());await p.goto(url+'/#baton');await p.waitForFunction(()=>window.PP&&PP.baton);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
  const im=await p.evaluate(V=>{let a=7;Math.random=()=>{a=a*16807%2147483647;return a/2147483647}; /* toujours le même film */
    const v=[];
    function image(l,h,f){const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d');x.setTransform(l/960,0,0,l/960,0,0);f.peint(x);return c.toDataURL('image/png')}
    function film(n,s){const f=PP.baton.film('niveau',n);for(let i=0;i<s*60;i++)f.pas(1/60);return f}
    /* deux joueurs contre le Yéti et sa bande */
    function scene(){const X=PP_BATON,D=PP_SAUT_D,S=X.neuf(X.plan({w:6,d:.4,k:'boss',g:3}),{n:2});S.camX=60;S.pr=[];const c=S.camX,[a,b]=S.hs,pose=(q,o)=>Object.assign(q,o,{inv:0});X.voyou(S,'boss',c+640,420,{boss:'yeti'});X.voyou(S,'luge',c+330,452);const [y,l]=S.en;
      pose(a,{x:c+455,y:462,f:1,st:'a4',ph:.27,ma:1,arme:6});pose(b,{x:c+560,y:392,z:84,f:1,st:'as',ph:.17});Object.assign(y,{f:-1,st:'crie',ph:.4,cd:9});Object.assign(l,{f:1,st:'sol',sol:1,z:46,vz:80,vx:-300,ph:.2});
      X.lache(S,c+300,500,'pizza');S.it[0].z=0;X.mot(S,c+560,460,96,'#ffd24a','VLAN !');X.etin(S,c+560,460,70,'#ffe27a',14);S.fx.forEach(q=>q.t=.12);S.pt.forEach(q=>{q.x+=q.vx*.09;q.z+=q.vz*.09});S.t=2.2;return {peint:x=>PP_BATON_D.peint(S,x,960,540,{tn:[D.moi(),D.J2].map((q,i)=>PP_BATON_P.tenueJ(q,i)),nu:1,zo:1.45,moi:0})}}
    const t=image(1280,720,scene());
    V.forEach(([n,s])=>{const f=film(n,s);for(let i=0;i<28;i++){for(let j=0;j<4;j++)f.pas(1/60);v.push(image(896,504,f))}});return {t,v}},V);
  const w=(n,x)=>fs.writeFileSync(path.join(d,n),Buffer.from(x.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((x,i)=>w('v'+String(i).padStart(3,'0')+'.png',x));
  execFileSync('ffmpeg',['-y','-v','error','-i',d+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-baton.jpg']);
  execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',d+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-movflags','+faststart',racine+'/mini/v/baton.mp4']);
  await b.close()})();

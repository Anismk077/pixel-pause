/* Miniature et petite vidéo de Pixel Kart, filmées dans le vrai jeu.
   Le site doit être servi en local : python3 -m http.server 8123
   node outils/miniatures/kart.js http://localhost:8123 /tmp/kart
   puis : ffmpeg -framerate 24 -i /tmp/kart/f%03d.jpg … mini/v/kart.mp4, et /tmp/kart/t*.jpg pour choisir thumb-kart.jpg */
const fs=require('fs'),{chromium}=require('playwright');
/* niveau du parcours, seconde de course, nombre d'images, et recul dans le peloton */
const PLANS=[[6,3,44],[60,4,44],[114,8,48]];
(async()=>{const [u='http://localhost:8123',out='/tmp/kart']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),un=+process.env.PLAN;
  await Promise.all(PLANS.map(async(pl,n)=>{const p=await b.newPage();await p.goto(u+'/index.html#kart',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PP&&PP.kart&&PP.perso);await p.waitForTimeout(1500);
    const l=await p.evaluate(([niv,s,nb,n])=>{const K=PP.kart,X=K.X,c=document.createElement('canvas');const R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true});R.setSize(640,360,false);R.setPixelRatio(1);R.shadowMap.enabled=true;R.outputColorSpace=THREE.SRGBColorSpace;const D=PP_KART_M(R);
      const S=X.neuf(Object.assign({},X.niveau(niv+1),{nb:8,mode:'course'})),rr=X.rng(40+n),col=[0xe2361b,0x2f7fe0,0xf3c623,0x1f9d5a,0x8a4bd8,0xff8a1e,0xf06fa8,0x2ec4c4];
      for(let i=0;i<8;i++)X.kart(S,{robot:1,hum:i===5,f:i===5?.9:.45,coul:col[(i+3)%8],av:PP.perso.random(rr)});const me=S.K[5];me.coul=col[0];S.ev=(e,k,a,b)=>D.ev(e,k,a,b);D.pose(S);
      while(S.t<s-.6)X.pas(S,1/60);const o=[];for(let i=0;i<nb+14;i++){for(let j=0;j<2;j++)X.pas(S,1/48);D.image(S,[{k:me}],1/24);if(i>=14)o.push(c.toDataURL('image/jpeg',.92).split(',')[1])}return o},[...pl,n]);
    const d=PLANS.slice(0,n).reduce((a,x)=>a+x[2],0);l.forEach((x,i)=>fs.writeFileSync(out+'/f'+String(d+i).padStart(3,'0')+'.jpg',Buffer.from(x,'base64')))}));await b.close()})().catch(e=>{console.error(e);process.exit(1)});

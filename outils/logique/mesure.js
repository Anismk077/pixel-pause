/* Mesure les 120 niveaux de Fusion et de Taquin, et range le résultat dans la ligne « var MES » de chaque jeu (seuils des étoiles, coups et temps donnés).
   Fusion : nombre médian de coups du robot (secondes pour un duel). Taquin : nombre de coups d'une très bonne solution.
   Les mélanges de Taquin dépendent des réglages du niveau : relancer après chaque changement de niveau() ou de neuf().
   python3 -m http.server 8123 à la racine du site, puis : node outils/logique/mesure.js http://localhost:8123 [fusion|taquin] */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const [url,seul]=process.argv.slice(2),racine=path.join(__dirname,'../..'),b=await chromium.launch(),p=await (await b.newContext()).newPage();
  await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.goto(url);await p.waitForFunction(()=>window.PP&&PP.mjtaquin);
  const range=(f,l)=>{const q=path.join(racine,f+'.js');fs.writeFileSync(q,fs.readFileSync(q,'utf8').replace(/var MES=\[.*?\];/,'var MES=['+l.join(',')+'];'))};
  if(seul!=='taquin'){const l=[];for(let n=0;n<120;n++){const r=await p.evaluate(n=>{const G=PP.mjfusion,L=G.niveau(n),t=[];let ko=0;
      for(let k=0;k<11;k++){const r=Object.assign({},L.r,{cmax:0,tmax:0}),s=G.neuf(r),q={rnd:Math.random,ev:[],fx:[],to:[s],live:false};s.p=q;s.bot=L.boss?L.bot:{s:1,p:1};let c=0;while(!s.fini&&c++<4000){if(L.boss){s.t+=1/30;s.bt=(s.bt==null?s.bot.s:s.bt);const x=s.bt;s.t+=x-1/30;s.bt=0;G.MO.bot(s,0,q)}else{s.bt=0;G.MO.bot(s,0,q)}}if(s.ok)t.push(L.boss?Math.round(s.t):s.coups);else ko++}
      t.sort((a,b)=>a-b);return {m:t.length?t[t.length>>1]:null,ko,but:L.but,k:L.t||'duel'}},n);l.push(r.m||0);console.log('fusion',n+1,r.k,r.but,r.m,r.ko?'échecs '+r.ko+'/11':'')}range('fusion',l)}
  if(seul!=='fusion'){const l=[];for(let n=0;n<120;n++){const r=await p.evaluate(n=>{const G=PP.mjtaquin,L=G.niveau(n),q=G.fait('niveau',L,true),s=q.to[0];if(s.r.ruban)return {m:s.sol.length,k:L.t};
      /* recherche en faisceau : distances de chaque tuile, et deux tuiles dans le bon rang mais à l'envers */
      const w=s.w,h=s.h,N=s.N,D=[];for(let t=1;t<N;t++)D[t]=[...Array(N).keys()].map(i=>Math.abs(i%w-s.but[t]%w)+Math.abs((i/w|0)-(s.but[t]/w|0)));
      const note=p=>{let a=0;for(let i=0;i<N;i++){const t=p[i];if(!t)continue;a+=D[t][i];const b=s.but[t];if((b/w|0)===(i/w|0))for(let j=i+1;j<((i/w|0)+1)*w;j++){const u=p[j];if(u&&(s.but[u]/w|0)===(i/w|0)&&s.but[u]<b)a+=2}if(b%w===i%w)for(let j=i+w;j<N;j+=w){const u=p[j];if(u&&s.but[u]%w===i%w&&s.but[u]<b)a+=2}}return a};
      let c=[{p:s.tu.slice(),z:s.tu.indexOf(0)}],vu=new Set([s.tu.join()]),k=0;const bo=[...Array(N).keys()].map(i=>G.bords(s,i));
      while(k<400){for(const e of c)if(note(e.p)===0)return {m:k,sol:s.sol.length,k:L.t||'duel',t:w+'x'+h};const x=[];for(const e of c)for(const i of bo[e.z]){const p=e.p.slice();p[e.z]=p[i];p[i]=0;const z=p.join();if(vu.has(z))continue;vu.add(z);x.push({p,z:i,n:note(p)})}x.sort((a,b)=>a.n-b.n);c=x.slice(0,N>16?1500:2500);k++;if(!c.length)break}return {m:s.sol.length,rate:1,k:L.t}},n);l.push(r.m);console.log('taquin',n+1,JSON.stringify(r))}range('taquin',l)}
  await b.close()})();

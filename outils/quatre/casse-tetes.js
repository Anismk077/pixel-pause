/* Fabrique c4-niveaux.js : des positions où les rouges gagnent en k coups exactement, avec un seul bon premier coup.
   Un processus par nombre de coups, 45 secondes chacun : node outils/quatre/casse-tetes.js */
global.window=global;require('../../c4-jeux.js');
const X=PP_C4,{fork}=require('child_process'),fs=require('fs'),path=require('path'),veut={1:30,2:60,3:60,4:30};
if(process.argv[2]){const k=+process.argv[2],fin=Date.now()+45000,vus={},l=[];let s=20261231+k*977;const q=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
  while(l.length<veut[k]&&Date.now()<fin){const P=X.neuf({}),n=(k<3?8:k===3?12:16)+2*Math.floor(q()*8);let m='',ok=true;
    for(let i=0;ok&&i<n;i++){const p=i%2+1,c=q()<.3?X.coups(P,p)[Math.floor(q()*X.coups(P,p).length)]:X.robot(P,p,.25,q);if(c==null||c<0){ok=false;break}X.pose(P,c,p);m+=c;if(X.gagnant(P,c,p))ok=false}
    if(!ok||vus[m])continue;vus[m]=1;if(X.force(P,1,k)<0||k>1&&X.force(P,1,k-1)>=0)continue;if(X.coups(P,1).filter(c=>X.tient(P,c,1,k)).length===1)l.push(m)}
  process.send(l)}
else Promise.all([1,2,3,4].map(k=>new Promise(f=>fork(__filename,[k]).on('message',l=>f(l.sort((a,b)=>a.length-b.length)))))).then(r=>{
  fs.writeFileSync(path.join(__dirname,'../../c4-niveaux.js'),'/* Fabriqué par outils/quatre/casse-tetes.js : les casse-têtes de Quatre en ligne, par nombre de coups. Chaque chiffre est une colonne, rouge puis jaune. */\nPP_C4.CT={'+r.map((l,i)=>i+1+':'+JSON.stringify(l)).join(',')+'};\n');console.log(r.map(l=>l.length).join(' '))});

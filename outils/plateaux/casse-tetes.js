/* Fabrique plateaux-niveaux.js : les casse-têtes de Morpion, Othello et Points et carrés, et les grilles de Solitaire.
   Un seul bon premier coup à chaque fois. Un processus par sorte, 40 secondes au plus : node outils/plateaux/casse-tetes.js */
global.window=global;const {fork}=require('child_process'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');
/* les règles sont dans les fichiers du jeu : on les lit sans page */
function regles(f){let d=null;global.PP_REFLEX={u:{mel:(q,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(q()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}},c:{}};global.PP_GRILLES={ICO:{}};require(R+'/plateaux.js');const V=global.PP_PLATEAU;global.PP_PLATEAU=Object.assign(x=>{d=x},V);['mo','ot','pc','so'].forEach(k=>PP_PLATEAU.CT[k]={});require(R+'/'+f);return d}
module.exports=regles;
const VEUT={mo:{a1:24,a2:60,a3:40,d1:16,d2:30,d3:40,g2:40},ot:{f3:20,f4:30,f5:30,f6:36,f7:36,f8:30},pc:{t5:20,t7:36,t9:36,t11:36,t13:30},so:{}},FI={mo:'morpion.js',ot:'othello.js',pc:'points.js',so:'solitaire.js'};
const hasard=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
if(require.main===module){if(process.argv[2]){const [,,J,k]=process.argv,d=regles(FI[J]),q=hasard(k.charCodeAt(0)*977+parseInt(k.slice(1))*31),fin=Date.now()+40000,l=[],vus={},K=parseInt(k.slice(1));
  while(l.length<VEUT[J][k]&&Date.now()<fin){let P,s=null;
    if(J==='mo'){P=d.neuf(k[0]==='a'?{co:5,n:4}:k[0]==='d'?{dis:3}:{gob:1},1);const n=2*(k[0]==='a'?3+Math.floor(q()*4):k[0]==='d'?2+Math.floor(q()*2):1+Math.floor(q()*2)),h=[];while(h.length<n&&!P.fin){const c=d.coups(P),m=q()<.35?c[Math.floor(q()*c.length)]:d.robot(P,.35,q);h.push(m);d.pose(P,m)}
      if(P.fin||P.tour!==1)continue;if(d.force(P,K)<0||K>1&&d.force(P,K-1)>=0)continue;if(d.coups(P).filter(m=>d.tient(P,m,K)).length!==1)continue;s=h.join('.')}
    else if(J==='ot'){P=d.neuf({co:K>6&&q()<.5?8:6,prem:K%2?2:1},1);while(!P.fin&&P.b.filter(v=>!v).length>K)d.pose(P,q()<.5?d.coups(P)[Math.floor(q()*d.coups(P).length)]:d.robot(P,.35,q));if(P.fin||P.tour!==1||P.b.filter(v=>!v).length!==K)continue;const c=d.coups(P);if(c.length<(K<4?2:3)||c.filter(m=>d.tient(P,m)).length!==1)continue;s=P.b.join('')}
    else{P=d.neuf(K<8?{co:3}:K<12?{co:4,li:3}:{co:4},1);while(!P.fin&&d.coups(P).length>K)d.pose(P,d.robot(P,q()<.3?0:.28,q));if(P.fin||P.tour!==1)continue;/* rien à prendre tout de suite, sinon c'est trop facile */const c=d.coups(P),b=c.filter(m=>d.tient(P,m));if(b.length!==1)continue;s=P.co+''+P.li+'/'+P.e.map(v=>v>2?1:v).join('')+'/'+P.b.join('')}
    if(!s||vus[s])continue;vus[s]=1;l.push(s)}
  process.send({J,k,l})}
else{const J=process.env.JEU?process.env.JEU.split(','):['mo','ot','pc'],T=[];J.forEach(j=>Object.keys(VEUT[j]).forEach(k=>T.push([j,k])));const sortie=path.join(R,'plateaux-niveaux.js');let O={};try{const w={};new Function('PP_PLATEAU',fs.readFileSync(sortie,'utf8'))(w);O=w.CT||{}}catch(e){}
  Promise.all(T.map(a=>new Promise(f=>fork(__filename,a).on('message',f)))).then(r=>{J.forEach(j=>O[j]={});r.forEach(x=>O[x.J][x.k]=x.l);fs.writeFileSync(sortie,'/* Fabriqué par outils/plateaux/casse-tetes.js : les casse-têtes de Morpion (mo), Othello (ot) et Points et carrés (pc), par sorte. */\nPP_PLATEAU.CT='+JSON.stringify(O)+';\n');console.log(r.map(x=>x.J+x.k+':'+x.l.length).join(' '))})}}

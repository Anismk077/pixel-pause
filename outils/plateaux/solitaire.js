/* Fabrique les plateaux de Solitaire (partie « so » de plateaux-niveaux.js) : on part de la dernière bille et on joue à l'envers, donc chaque plateau a une solution.
   On garde les plus durs (ceux qu'un joueur au hasard rate le plus). node outils/plateaux/solitaire.js, environ 40 secondes. */
global.window=global;let X=null;global.PP_SOLO=x=>X=x;require('./casse-tetes.js')('solitaire.js');
const fs=require('fs'),path=require('path'),sortie=path.join(__dirname,'../../plateaux-niveaux.js');let gr=20261231;const q=()=>{gr=gr+0x6D2B79F5|0;let t=Math.imul(gr^gr>>>15,1|gr);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296},pr=a=>a[Math.floor(q()*a.length)];
function envers(sh,n,o){const P=X.neuf({sh,diag:o.diag,trous:1});P.b=P.b.map(v=>v===9?9:0);const val=P.b.map((v,i)=>i).filter(i=>P.b[i]!==9),m=(P.co-1)/2,c0=o.centre?Math.round(m)*P.co+Math.round(m):pr(val);P.b[c0]=1;let or=o.or?c0:-1,sol=[];
  for(let k=1;k<n;k++){const l=[];for(const c of val)if(P.b[c]===1)for(let d=0;d<X.dirs(P);d++){const a=X.va(P,c,d,1),b=X.va(P,c,d,2);if(b>=0&&P.b[a]===0&&P.b[b]===0)l.push([c,a,b,d])}if(!l.length)return null;const [c,a,b,d]=pr(l),inv=[2,3,0,1,5,4,7,6][d];P.b[c]=0;P.b[a]=P.b[b]=1;if(or===c)or=b;sol.unshift(b*8+inv)}
  return {sh,diag:o.diag?1:0,b:val.map(i=>P.b[i]).join(''),cible:o.cible?c0:-1,or,sol}}
function reussite(L,N){let ok=0;for(let i=0;i<N;i++){const P=X.neuf({sh:L.sh,b:L.b,diag:L.diag,or:L.or<0?null:L.or}),pl=X.nb(P);let r=pl;for(;;){const c=X.coups(P);if(!c.length)break;X.saute(P,pr(c));r--}if(r===1&&P.or!==-2&&(L.cible<0||P.b[L.cible]===1))ok++}return ok/N}
const texte=L=>[L.sh,L.b,L.cible<0?'':L.cible,L.or<0?'':L.or,L.diag||'',L.sol.join('.')].join('|'),vus={};
/* dur : 0 = le plus facile du lot, 1 = le plus dur */
function choisit(sh,n,o,dur,N){const l=[];for(let i=0;i<(N||40)*6&&l.length<(N||40);i++){const L=envers(sh,n,o||{});if(L&&!vus[L.b]){L.r=reussite(L,60);l.push(L)}}l.sort((a,b)=>b.r-a.r);const L=l[Math.round((l.length-1)*dur)];if(!L)throw sh+n;vus[L.b]=1;return texte(L)}
/* un plateau plein : recherche en profondeur, avec un ordre de sauts tiré au sort à chaque essai */
function plein(sh,vides,ms){const fin=Date.now()+ms;for(let e=0;Date.now()<fin;e++){const v=vides[e%vides.length],P=X.neuf({sh,vide:v}),val=P.b.map((x,i)=>i).filter(i=>P.b[i]!==9),W=val.map((_,i)=>2**i),T=[];
    val.forEach((c,i)=>{for(let d=0;d<X.dirs(P);d++){const a=val.indexOf(X.va(P,c,d,1)),b=val.indexOf(X.va(P,c,d,2));if(a>=0&&b>=0)T.push([i,a,b,c*8+d,W[b]-W[i]-W[a]])}});T.sort(()=>q()-.5);
    const o=val.map(i=>P.b[i]),vus=new Set(),l=[];let k0=0;o.forEach((x,i)=>{if(x)k0+=W[i]});let reste=300000;
    const f=(k,n)=>{if(n===1)return true;if(vus.has(k)||--reste<0)return false;vus.add(k);for(const t of T)if(o[t[0]]&&o[t[1]]&&!o[t[2]]){o[t[0]]=o[t[1]]=0;o[t[2]]=1;l.push(t[3]);if(f(k+t[4],n-1))return true;l.pop();o[t[0]]=o[t[1]]=1;o[t[2]]=0;if(reste<0)return false}return false};
    if(f(k0,val.length-1))return [sh,val.map(i=>P.b[i]).join(''),'','','',l.join('.')].join('|')}return null}
/* l'européen plein est long à résoudre : cette solution a été trouvée une fois pour toutes (plein('e',[2,3,9,16],45000)) */
const EUROPE='e|0111111111111111111111111111111111111||||34.139.154.259.274.16.98.139.184.299.307.203.184.259.371.168.224.185.218.73.112.187.64.25.136.288.363.33.203.162.89.201.322.249.352';
const W=[[i=>i<4?'c4':'c5',i=>3+i*.45,{}],[()=>'p',i=>5+i*.55,{}],[i=>i<5?'t':'T',i=>5+i*.6,{}],[()=>'p',i=>6+i*.55,{cible:1}],[()=>'p',i=>9+i*.6,{}],[()=>'p',i=>7+i*.6,{or:1}],[()=>'c5',i=>8+i*.6,{diag:1}],[()=>'e',i=>10+i*.6,{}],[()=>'l',i=>11+i*.6,{}],null];
const niv=W.map((w,k)=>console.log('monde',k,process.uptime())||Array.from({length:12},(_,i)=>{if(i===5)return '';const m=['p','T','e','l','c5'][i%5],dur=.35+k*.05+i*.02;
  if(i===11)return k===2?plein('t',[0],4000):k===4||k===9?plein('p',[24],12000):k===7?EUROPE:choisit(w[0](11),[9,16,0,16,0,17,17,0,22][k],w[2],.7,24);
  if(!w)return choisit(m,Math.round(12+i*.55),m==='p'?{cible:1}:m==='e'?{or:1}:m==='c5'?{diag:1}:{},.95);return choisit(w[0](i),Math.round(w[1](i)),w[2],Math.min(1,dur))}));
const s=[[4,7],[7,10],[10,13],[13,16]].map(([a,b],k)=>Array.from({length:24},(_,i)=>choisit(['p','T','c5','e'][i%4],a+Math.round((b-a)*i/23),{},.3+k*.2,16)));
console.log('plateaux',process.uptime());const so={niv,s,croix:plein('p',[24],12000),triangle:plein('t',[0],4000),europe:niv[7][11]};
const w={};new Function('PP_PLATEAU',fs.readFileSync(sortie,'utf8'))(w);w.CT.so=so;fs.writeFileSync(sortie,'/* Fabriqué par outils/plateaux/ : les casse-têtes de Morpion (mo), Othello (ot), Points et carrés (pc) et les plateaux de Solitaire (so). */\nPP_PLATEAU.CT='+JSON.stringify(w.CT)+';\n');
console.log(JSON.stringify(so).length,(so.europe.match(/^e.([01]+)/)[1].match(/1/g)||[]).length);

/* Fabrique navale-niveaux.js : les grilles de « La flotte cachée » (Bataille navale). Les nombres au bord disent combien de cases de navire il y a dans la ligne ou la colonne ;
   on ajoute des indices jusqu'à ce qu'il n'y ait plus qu'une seule solution. node outils/plateaux/flottes.js, moins de 30 secondes.
   Une grille : taille|cases de navire (0 et 1)|indices donnés (numéros de case) */
const fs=require('fs'),path=require('path');let gr=20261231;const q=()=>{gr=gr+0x6D2B79F5|0;let t=Math.imul(gr^gr>>>15,1|gr);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296},pr=a=>a[Math.floor(q()*a.length)];
const FL={6:[3,2,2,1,1],7:[4,3,2,2,1],8:[4,3,3,2,2,1],9:[5,4,3,3,2,2,1]};
const cases=(n,l,x,y,h)=>Array.from({length:l},(_,k)=>(y+(h?0:k))*n+x+(h?k:0));
const autour=(n,cs)=>{const s=new Set();for(const c of cs){const x=c%n,y=c/n|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=x+i,b=y+j;if(a>=0&&b>=0&&a<n&&b<n)s.add(b*n+a)}}return [...s]};
const POS={};for(const n in FL)for(const l of new Set(FL[n])){const a=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const h of l>1?[1,0]:[1])if(h?x+l<=+n:y+l<=+n){const c=cases(+n,l,x,y,h);a.push([c,autour(+n,c)])}POS[n+'-'+l]=a}
function flotte(n){for(;;){const o=new Uint8Array(n*n),b=new Uint8Array(n*n);let ok=1;for(const l of FL[n]){const p=POS[n+'-'+l].filter(a=>a[0].every(c=>!o[c]));if(!p.length){ok=0;break}const a=pr(p);a[1].forEach(c=>o[c]=1);a[0].forEach(c=>b[c]=1)}if(ok)return b}}
/* cherche les solutions, deux au plus ; ind : {case: 0 ou 1} */
function resous(n,L,C,ind,max){const F=FL[n],o=new Uint8Array(n*n),b=new Uint8Array(n*n),l=L.slice(),c=C.slice(),sol=[];let N=0;const nav=Object.keys(ind).filter(i=>ind[i]).map(Number);
  (function f(k,i0){if(sol.length>=max||++N>400000)return;if(k===F.length){if(nav.every(i=>b[i]))sol.push(b.slice());return}const P=POS[n+'-'+F[k]];
    for(let i=F[k]===F[k-1]?i0:0;i<P.length;i++){const [cs,au]=P[i];let ok=1;for(const x of cs)if(o[x]||ind[x]===0){ok=0;break}if(!ok)continue;let j=0;for(;j<cs.length;j++){const x=cs[j];l[x/n|0]--;c[x%n]--;if(l[x/n|0]<0||c[x%n]<0){j++;ok=0;break}}
      if(ok){au.forEach(x=>o[x]++);cs.forEach(x=>b[x]=1);f(k+1,i+1);cs.forEach(x=>b[x]=0);au.forEach(x=>o[x]--)}while(j-->0){const x=cs[j];l[x/n|0]++;c[x%n]++}if(sol.length>=max)return}})(0,0);return N>400000?null:sol}
function grille(n,plus){for(;;){const b=flotte(n),L=Array(n).fill(0),C=Array(n).fill(0),ind={};b.forEach((v,i)=>{if(v){L[i/n|0]++;C[i%n]++}});let s,ok=0;
    for(let e=0;e<12;e++){s=resous(n,L,C,ind,2);if(!s)break;if(s.length<2){ok=1;break}const d=[];for(let i=0;i<n*n;i++)if(s[0][i]!==s[1][i])d.push(i);const i=pr(d);ind[i]=b[i]}
    if(!ok)continue;for(let e=0;e<plus;){const i=Math.floor(q()*n*n);if(ind[i]==null){ind[i]=b[i];e++}}return [n,b.join(''),Object.keys(ind).join('.')].join('|')}}
const J={k1:[6,3,30],k2:[7,2,30],k3:[8,1,34],k4:[9,0,24]},o={};for(const k in J){const [n,p,m]=J[k],l=Array.from({length:m},()=>grille(n,p)),nb=s=>s.split('|')[2].split('.').length;o[k]=l.sort((a,b)=>nb(b)-nb(a));console.log(k,process.uptime(),nb(l[0]),nb(l[m-1]))}
fs.writeFileSync(path.join(__dirname,'../../navale-niveaux.js'),'/* Fabriqué par outils/plateaux/flottes.js : les grilles de « La flotte cachée ». */\nwindow.PP_NAVALE='+JSON.stringify(o)+';\n');

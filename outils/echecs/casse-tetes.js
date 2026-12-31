/* Fabrique les casse-têtes d'Échecs (echecs-niveaux.js) : le robot joue contre lui-même avec des erreurs, et on garde
   les positions où un seul premier coup mène au mat en 1, 2 ou 3 coups.   node outils/echecs/casse-tetes.js > echecs-niveaux.js */
global.window=global;require('../../echecs-moteur.js');
const E=PP_ECHECS,gr=+process.argv[2]||7,VEUT={1:70,2:130,3:80};let s=gr*7919;function q(){s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const L={1:[],2:[],3:[]},vu=new Set();const pieces=P=>P.b.filter(x=>x).length;
function bons(P,n){const o=new Set();let m0=-1;for(const m of E.legaux(P))if(E.tient(P,m,n)){o.add(m&4095);if(m0<0)m0=m;if(o.size>1)return null}return o.size?m0:null}
const fin=()=>[1,2,3].every(k=>L[k].length>=VEUT[k]);
for(let g=0;g<4000&&!fin();g++){let P=E.neuf({},g+1),pris={};for(let i=0;i<6;i++){const l=E.coups(P);E.pose(P,l[Math.floor(q()*l.length)]);if(P.fin)break}
  while(!P.fin&&P.coups<130){E.pose(P,E.robot(P,.3+q()*.2,q,2500));if(P.fin||P.coups<12)continue;const mat=P.b.reduce((a,p)=>a+(p>0?E.VAL[p]:-E.VAL[-p]),0)*(P.tour===1?1:-1);if(mat>900)continue; /* une position déjà écrasante n'apprend rien */
    const R=P.tour===1?P:E.retourne(P),t=E.ecrit(R);if(vu.has(t))continue;const Z=E.lit(t);
    for(let n=1;n<4;n++){if(L[n].length>=VEUT[n])continue;if(n===3&&pieces(Z)>22)break;if(E.mat(Z,n)<0)continue;if(n>1&&E.mat(Z,n-1)>=0)break;if(pris[n])break;const m=bons(Z,n);if(m!==null){const u=Z.b[m>>6&63]?1:0;if(n===1&&u&&q()<.6)break;L[n].push([t,pieces(Z)+(u?0:4)+(E.echec((x=>{E.fais(x,m);return x})(E.copie(Z)),2)?0:9)]);vu.add(t);pris[n]=1}break}}
  if(g%20===0)process.stderr.write(g+' '+[1,2,3].map(k=>L[k].length)+'\n')}
const T=k=>L[k].sort((a,b)=>a[1]-b[1]).map(x=>x[0]);const d=T(2),o={a1:T(1),a2:d.slice(0,65),b2:d.slice(65),a3:T(3)};
console.log('/* Fabriqué par outils/echecs/casse-tetes.js : les positions de mat d\'Échecs, en 1 (a1), 2 (a2, b2) et 3 coups (a3). Les blancs, en bas, jouent. */\nPP_PLATEAU.CT.ch='+JSON.stringify(o)+';');

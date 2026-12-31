/* node outils/perso/pieces.js   → perso-pieces-m.bin (fines) et perso-pieces-l.bin (légères)
   À relancer dès qu'une forme change dans perso-corps.js, perso-visage.js ou perso-atours.js (puis changer C.V dans perso-corps.js).
   Sculpte toutes les pièces du perso très finement, puis les simplifie en gardant la forme, les plis et les articulations.
   Il faut : npm i three@0.160 meshoptimizer (MODULES=dossier node_modules) et playwright. */
const path=require('path'),fs=require('fs'),zlib=require('zlib'),{chromium}=require('playwright');
const S=path.join(__dirname,'../..'),M=process.env.MODULES||path.join(__dirname,'node_modules');
const liste=()=>{/* tenues qui, ensemble, font passer par toutes les pièces */
  const O=PP.perso.OPT,G=window.PPG||{},l=[{}],P=(k,v,plus)=>l.push(Object.assign({[k]:v},plus));
  const tous={};Object.keys(O).forEach(k=>tous[k]=O[k].slice());
  for(const k in tous)if(!/Col|^skin$|^eyes$/.test(k))tous[k].forEach(v=>P(k,v));
  O.headShape.forEach(h=>{O.nose.forEach(n=>P('headShape',h,{nose:n}));O.beard.forEach(b=>P('headShape',h,{beard:b}))});
  O.hair.forEach(h=>P('hair',h,{acc:'casquette'}));
  O.veste.forEach(v=>O.top.forEach(t=>{P('veste',v,{top:t});P('veste',v,{top:t,motif:'raye'});P('veste',v,{top:t,motif:'logo'})}));
  O.back.forEach(b=>P('back',b,{veste:'bomber'}));O.cou.forEach(b=>P('cou',b,{veste:'bomber'}));
  return l};
(async()=>{
  const {MeshoptSimplifier:Z,MeshoptEncoder:E}=await import(path.join(M,'meshoptimizer/index.js'));await Z.ready;await E.ready;
  const N=4,T={},garde='/tmp/perso-pieces.v8',v8=require('v8');/* --simplifie : reprend les sculptures déjà faites */
  if(process.argv[2]==='--simplifie')Object.assign(T,v8.deserialize(fs.readFileSync(garde)));else{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  await Promise.all([...Array(N)].map(async(_,k)=>{const p=await b.newPage();await p.setContent('<body></body>');await p.addScriptTag({path:M+'/three/build/three.min.js'});
    await p.evaluate(()=>{window.PP={$:s=>document.getElementById(s),esc:s=>s,key:k=>k,store:()=>0,text:()=>'',t:s=>s,toast(){},games:{}}});
    for(const f of ['garderobe.js','sculpte.js','perso-corps.js','perso-visage.js','perso-atours.js','perso.js'])await p.addScriptTag({path:S+'/'+f});
    /* d'abord la liste des pièces, à pas grossier ; puis chaque page en sculpte une partie finement */
    const r=await p.evaluate(({f,k,N})=>{const C=PPCorps,l=eval('('+f+')')();C.vide();C.brut=true;const vu={};C.PAS.h=[.09,.09,.09];
      C.trace=(c,m,d)=>{vu[c]=d};l.forEach(a=>PP.perso.build(a,{hd:true,ami:true}));
      const cles=Object.keys(vu).sort(),out=[];C.PAS.h=[.0095,.0075,.0055];C.vide();
      const b64=t=>{const u=new Uint8Array(t.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
      cles.forEach((c,i)=>{if(i%N!==k)return;const d=vu[c];let m;C.trace=(q,x)=>{m=x};C.outils.piece('h',c,()=>Object.assign({},d,{uv:null}));out.push([c,b64(m.p),b64(m.n),b64(m.a),b64(new Float32Array(m.w)),b64(m.i),d.g||0])});return out},{f:String(liste),k,N});
    r.forEach(x=>{const f=(s,A)=>{const u=Buffer.from(s,'base64');return new A(u.buffer.slice(u.byteOffset,u.byteOffset+u.length))};T[x[0]]={p:f(x[1],Float32Array),n:f(x[2],Float32Array),a:f(x[3],Float32Array),w:f(x[4],Float32Array),i:f(x[5],Uint32Array),g:x[6]}});await p.close()}));
  await b.close();fs.writeFileSync(garde,v8.serialize(T))}
  const cles=Object.keys(T).sort(),tot={m:0,l:0};let ko=[],tete;
  for(const L of ['m','l']){tete=[];const corps=[],deja=new Map();let pos=0;for(const c of cles){const t=T[c],nv=t.p.length/3,NB=16,K=5+NB,at=new Float32Array(nv*K),te=/^tete/.test(c),ch=/^chev|^ttemp|^tempes/.test(c);
    for(let i=0;i<nv;i++){at[i*K]=t.n[i*3];at[i*K+1]=t.n[i*3+1];at[i*K+2]=t.n[i*3+2];at[i*K+3]=t.a[i];
      for(let q=0;q<4;q++){const o=t.w[i*8+q*2],w=t.w[i*8+q*2+1];if(w>0&&o<NB){at[i*K+5+o]+=w;at[i*K+4]+=w*(1-w)}}}
    const pn=L==='m'?.0035:.006,pw=[pn,pn,pn,.005,.03].concat(Array(NB).fill(.008));
    const err=(L==='m'?.0017:.004)*(te?.7:ch?1.5:t.g===2?.8:1);
    let [ix]=Z.simplifyWithAttributes(t.i,t.p,3,at,K,pw,null,0,err,['ErrorAbsolute']);
    ix=new Uint32Array(ix);const [re,u]=E.reorderMesh(ix,true,true),V=[];re.forEach((x,i)=>{if(x!==0xffffffff)V[x]=i});
    /* points rangés « premier vu, premier servi », comme lis() dans perso-corps.js s'y attend */
    const ordre=[],nu={},I=[];for(const x of ix){const i=V[x];if(nu[i]==null){nu[i]=ordre.length;ordre.push(i)}I.push(nu[i])}
    const n=ordre.length,mn=[9,9,9];ordre.forEach(v=>{for(let k=0;k<3;k++)mn[k]=Math.min(mn[k],t.p[v*3+k])});const o=[];
    for(let k=0;k<3;k++){const lo=[],hi=[];let d=0;ordre.forEach(v=>{const q=Math.round((t.p[v*3+k]-mn[k])/.00005),e=q-d&65535;d=q;lo.push(e&255);hi.push(e>>8)});for(const x of lo)o.push(x);for(const x of hi)o.push(x)}
    const ox=[],oy=[],oa=[];ordre.forEach(v=>{let x=t.n[v*3],y=t.n[v*3+1],z=t.n[v*3+2],l=1/(Math.abs(x)+Math.abs(y)+Math.abs(z)||1);x*=l;y*=l;z*=l;if(z<0){const s=x;x=(1-Math.abs(y))*(s<0?-1:1);y=(1-Math.abs(s))*(y<0?-1:1)}ox.push(Math.round(x*127)+128);oy.push(Math.round(y*127)+128);oa.push(Math.min(255,Math.round(t.a[v]*200)))});for(const l of [ox,oy,oa])for(const x of l)o.push(x);
    let h=0;for(const i of I){const e=h-i;if(!e)h++;if(e>127){o.push(e&127|128,e>>7);if(e>>7>255)throw c}else o.push(e)}
    const B=Buffer.from(o),h1=L+B.toString('latin1');let at0=deja.get(h1);if(at0==null){deja.set(h1,at0=pos);pos+=B.length;corps.push(B)}
    tete.push([c,n,I.length,mn.map(x=>+x.toFixed(5)),at0]);tot[L]+=I.length/3}
    const j=Buffer.from(JSON.stringify({l:L,p:tete})),e=Buffer.from([j.length&255,j.length>>8&255,j.length>>16,0]),z=zlib.gzipSync(Buffer.concat([e,j,...corps]),{level:9});fs.writeFileSync(S+'/perso-pieces-'+L+'.bin',z);ko.push((z.length/1024).toFixed(0)+' Ko')}
  console.log(cles.length,'pièces ; triangles',tot,';',ko.join(' + '))})();

/* node outils/miniatures/rendre.js [id id…] [--sortie=dossier]  → miniatures 640×360 JPG.
   Il faut : npm i three@0.160.0 opentype.js@1.3.4 @fontsource/anton @fontsource/ibm-plex-mono (dossier donné par MODULES) et playwright. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ici=__dirname,site=path.join(ici,'../..'),M=process.env.MODULES||path.join(ici,'node_modules');
const args=process.argv.slice(2),so=(args.find(a=>a.startsWith('--sortie='))||'').slice(9),ids=args.filter(a=>!a.startsWith('--'));
const b64=f=>fs.readFileSync(f).toString('base64'),anton=b64(M+'/@fontsource/anton/files/anton-latin-400-normal.woff'),mono=b64(M+'/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const N=3;let file=ids.length?ids:null,errs=0;
  await Promise.all([...Array(N)].map(async()=>{
    const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
    await p.setContent(`<style>@font-face{font-family:Anton;src:url(data:font/woff;base64,${anton})}@font-face{font-family:"IBM Plex Mono";font-weight:600;src:url(data:font/woff;base64,${mono})}</style><body>`);
    await p.evaluate(async()=>{await document.fonts.load('20px Anton');await document.fonts.load('600 20px "IBM Plex Mono"')});
    await p.addScriptTag({path:M+'/three/build/three.min.js'});
    await p.addScriptTag({path:M+'/opentype.js/dist/opentype.min.js'});
    /* après opentype, qui laisse traîner un « PP » global */
    await p.evaluate(()=>{window.PP={$:s=>document.querySelector(s),esc:s=>s,key:k=>k,store:()=>0,text:()=>'',t:s=>s,toast(){},games:{}}});
    for(const f of ['garderobe.js','sculpte.js','perso-corps.js','perso-visage.js','perso-atours.js','perso.js'])await p.addScriptTag({path:site+'/'+f});
    await p.evaluate(b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);PPCorps.charge(u.buffer)},require('zlib').gunzipSync(fs.readFileSync(site+'/perso-pieces-m.bin')).toString('base64'));
    await p.addScriptTag({path:ici+'/studio.js'});
    for(const f of fs.readdirSync(ici).filter(f=>/^scenes-.*\.js$/.test(f)).sort())await p.addScriptTag({path:ici+'/'+f});
    await p.evaluate(f=>studioInit(f),anton);
    const tous=await p.evaluate(()=>Object.keys(JX));file=file||tous;
    while(file.length){const id=file.shift();try{
      const u=await p.evaluate(async id=>{const s=studioRender(id),i=new Image();i.src=s;await i.decode();const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,640,360);return c.toDataURL('image/jpeg',.88)},id);
      const mini=/^(mj|m3)/.test(id),out=so?path.join(so,id+'.jpg'):path.join(site,mini?'mini/t/'+id+'.jpg':'thumb-'+id+'.jpg');
      fs.writeFileSync(out,Buffer.from(u.split(',')[1],'base64'))}catch(e){errs++;console.log(id,String(e.message).split('\n').slice(0,3).join(' | '))}}
  }));
  await b.close();process.exitCode=errs?1:0;
})();

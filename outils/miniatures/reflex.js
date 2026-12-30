/* Miniature et vidéo de Réflexes : le jeu se dessine lui-même, image par image, avec quatre souris de joueurs.
   python3 -m http.server 8123 à la racine du site, puis : node outils/miniatures/reflex.js http://localhost:8123 /tmp/reflex */
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const [url,out]=process.argv.slice(2),racine=path.join(__dirname,'../..');fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(),p=await b.newPage();await p.goto(url+'/#reflex');await p.waitForTimeout(2500);
  const im=await p.evaluate(()=>{const X=PP_REFLEX,g0=['cible','taupe','intrus','fleche'],CO=['#e2361b','#2f7fe0','#1f9d5a','#8a4bd8'];
    function image(l,h,g,s,d,t,k,vit){const c=document.createElement('canvas');c.width=l;c.height=h;const x=c.getContext('2d'),e=l/860;x.setTransform(e,0,0,e,-50*e,-57*e);const o=X.manche(g,s,d),j=X.J[g];o.t0=.25;if(o.p&&g==='taupe')o.p.forEach((q,i)=>q.a=.1+i*.2);j.draw(x,o,t);
      const b=j.but(o,Math.max(t,.25));CO.forEach((c,i)=>{const a=i*1.65+.5,q=Math.max(0,1-Math.max(0,t-.3)*(vit||1.9)*(1-i*.16)),r=(b.r||50)*(.25+i*.32)+q*250,X0=b.x+Math.cos(a)*r,Y0=b.y+Math.sin(a)*r;x.save();x.translate(X0,Y0);x.scale(k,k);x.beginPath();x.moveTo(0,0);x.lineTo(20,12);x.lineTo(11,14);x.lineTo(6.5,22);x.closePath();x.strokeStyle='#fff';x.lineWidth=5;x.lineJoin='round';x.stroke();x.fillStyle=c;x.fill();x.restore()});return c.toDataURL('image/png')}
    const v=[];g0.forEach((g,n)=>{for(let i=0;i<12;i++)v.push(image(896,504,g,[21,12,8,9][n],.3,i/15*1.15,2.1,2.6))});return {t:image(1280,720,'cible',21,.12,.62,2.6,1.6),v}});
  const w=(n,d)=>fs.writeFileSync(path.join(out,n),Buffer.from(d.split(',')[1],'base64'));w('t.png',im.t);im.v.forEach((d,i)=>w('v'+String(i).padStart(3,'0')+'.png',d));await b.close();
  execFileSync('ffmpeg',['-y','-v','error','-i',out+'/t.png','-vf','scale=640:360:flags=lanczos','-q:v','3',racine+'/thumb-reflex.jpg']);
  execFileSync('ffmpeg',['-y','-v','error','-framerate','15','-i',out+'/v%03d.png','-vf','scale=448:252:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','27','-movflags','+faststart',racine+'/mini/v/reflex.mp4'])})();

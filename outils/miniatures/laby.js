/* Labyrinthe 3D : tout ce qui montre le jeu est filmé dans le vrai jeu, joué par son robot, avec le regard adouci.
   node outils/miniatures/laby.js http://localhost:8123 /tmp/laby [w0 … w9 m-pieces m-noir m-fuite m-memoire jeu]
   → mini/l/w*.mp4 et .jpg (le menu, un film par monde), mini/l/m-*.mp4 et .jpg (les mini-jeux), mini/v/maze.mp4 et thumb-maze.jpg (l'accueil, « jeu », à lancer après les autres).
   Le site doit tourner à l'adresse donnée ; il faut Playwright et ffmpeg. */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const U=process.argv[2]||'http://localhost:8123',S=process.argv[3]||'/tmp/laby',R=path.join(__dirname,'../..'),TOUT=['w0','w1','w2','w3','w4','w5','w6','w7','w8','w9','m-pieces','m-noir','m-fuite','m-memoire','jeu'],L=process.argv.length>4?process.argv.slice(4):TOUT;
/* th monde, N taille, s secondes, mon monstres, tr pièges, pc pièces, cle clés */
const F={w0:{th:0,s:7,mon:[['rodeur',2]],tr:{pics:3}},w1:{th:1,s:7,mon:[['rodeur',2]],tr:{trou:2}},w2:{th:2,s:7,mon:[['rodeur',2]],tr:{trou:1}},w3:{th:3,s:7,mon:[['rodeur',2]],tr:{feu:1,trou:2}},w4:{th:4,s:7,mon:[['rodeur',2]],tr:{tapis:2}},w5:{th:5,s:7,mon:[['fantome',2]],tr:{tele:1,trou:1}},w6:{th:6,s:7,mon:[['rodeur',2]],tr:{pics:2}},w7:{th:7,s:7,mon:[['rodeur',3]],nuit:1,pc:10},w8:{th:8,s:7,mon:[['rodeur',3]],nuit:1,pc:10},w9:{th:9,s:7,mon:[['rodeur',3]],nuit:1,pc:10},
  'm-pieces':{th:6,s:6,N:8,pc:40,b:.35,mon:[],tr:{},mini:1,cle:0},'m-noir':{th:0,s:6,N:8,pc:0,cle:0,mon:[['fantome',2]],tr:{},nuit:1,mini:1},'m-fuite':{th:7,s:6,N:10,pc:0,cle:0,mon:[['rodeur',3]],tr:{},nuit:1,mini:1,fuite:1},'m-memoire':{th:1,s:7,N:6,pc:0,cle:0,mon:[],tr:{},mini:1,carte:2.4}};
function film(src,out,t,q,max){execFileSync('ffmpeg',['-v','error','-y',...src,'-vf','scale='+t+':flags=lanczos,format=yuv420p','-an','-c:v','libx264','-preset','veryslow','-profile:v','high','-crf',String(q),'-maxrate',max+'k','-bufsize',max*2+'k','-movflags','+faststart',out])}
(async()=>{fs.mkdirSync(S,{recursive:true});const sc=L.filter(k=>k!=='jeu');
  if(sc.length){const {chromium}=require('playwright'),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERREUR',e.message));
    const l=['three.min','sculpte','perso-blocs','perso','decor3d','zombie3d','laby-moteur','laby-monde'].map(f=>'<script src="'+f+'.js"></script>').join('');
    await p.route('**/_laby.html',r=>r.fulfill({contentType:'text/html',body:'<body><script>window.PP={on(){},lobby:{},avatar:{},games:{},ui:{},ag:{},arcade:{},store:{get(k,d){return d},set(){}}}</script>'+l}));await p.goto(U+'/_laby.html');
    for(const k of sc){const f=F[k],D=path.join(S,k);fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D);await p.evaluate(t=>PP_LABY_PRET(t),f.th);await p.waitForLoadState('networkidle');await p.waitForTimeout(600);
      const r=await p.evaluate(f=>{const X=PP_LABY,H=1/30;if(!window.D){window.Re=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});Re.setSize(1280,720);window.D=PP_LABY_M(Re);D.cam.aspect=16/9}
        const K={th:f.th,N:f.N||9,f:'carre',b:f.b||.12,sal:f.carte?1:4,cle:f.cle==null?1:f.cle,pc:f.pc==null?22:f.pc,tr:f.tr,mon:f.mon,nuit:f.nuit,pile:1,vies:3};
        function neuve(g){let s=g;Math.random=()=>{s=(s*16807+11)%2147483647;return s/2147483647};const S=X.neuf(K,g);S.h=1;S.dieu=1;S.rb={tout:!!f.pc||f.pc==null,vif:4.6};return S}
        function un(S){X.robot(S,H);S.h+=H;X.pas(S,H);S.j.pile=1;const d=S.fini;S.pieces.forEach(c=>{if(c.pris&&c.pk>0);});return d}
        /* on joue beaucoup de parties sans les dessiner, et on garde le moment où il se passe le plus de choses */
        let best=null;const n=Math.round(f.s/H);
        for(let g=11;g<11+(f.carte?6:26);g++){const S=neuve(g*131+f.th*17);const pt=[];let ga=S.got,cl=S.reste;for(let i=0;i<1500;i++){const y=S.j.yaw,x0=S.j.x,z0=S.j.z;if(un(S))break;let v=0;if(S.got>ga){v+=14;ga=S.got}if(S.reste<cl){v+=25;cl=S.reste}let l=0;const dx=-Math.sin(S.j.yaw),dz=-Math.cos(S.j.yaw);while(l<14&&!X.plein(S,S.j.x+dx*l,S.j.z+dz*l))l+=1;v+=l*.05;const w=Math.abs(Math.atan2(Math.sin(S.j.yaw-y),Math.cos(S.j.yaw-y)));v-=w*9;if(Math.hypot(S.j.x-x0,S.j.z-z0)<.05)v-=1.2;if(S.j.y>.2)v+=1;
            S.mon.forEach(m=>{const ex=m.x-S.j.x,ez=m.z-S.j.z,e=Math.hypot(ex,ez),c=(ex*dx+ez*dz)/e;if(e<1.9)v-=6;else if(e<11&&c>.86&&X.voit(S,S.j.x,S.j.z,m.x,m.z))v+=e<7?3:1.6});pt.push(v)}
          let s=0;for(let i=0;i<pt.length;i++){s+=pt[i];if(i>=n)s-=pt[i-n];if(i>=n-1&&(!best||s>best.s)&&(!f.carte||i===n-1))best={s:s,g:g*131+f.th*17,i:i-n+1}}}
        if(!best)return {n:0};
        let S=neuve(best.g),y=[];for(let i=0;i<best.i+n+20;i++){y.push(S.j.yaw);un(S)}/* regard adouci */
        window.ya=y.map((v,i)=>{let a=0,b=0;for(let q=-16;q<=16;q++){const e=y[Math.max(0,Math.min(y.length-1,i+q))],w=Math.exp(-q*q/90);a+=w*(v+Math.atan2(Math.sin(e-v),Math.cos(e-v)));b+=w}return a/b});
        S=window.S=neuve(best.g);for(let i=0;i<best.i;i++)un(S);window.de=best.i;D.pose(S);window.un=un;
        if(f.fuite){/* la fuite : on court en regardant derrière soi */let m=[0];Object.keys(S.D).forEach(k=>{const c=k.split(',').map(Number),x=X.cw(c[0]),z=X.cw(c[1]);X.D4.forEach(d=>{let l=0;while(l<46&&!X.plein(S,x+d[0]*l,z+d[1]*l))l+=.5;if(l>m[0])m=[l,x,z,d]})});window.co=m;S.mon.forEach((o,i)=>{o.t=i===1?'ombre':'rodeur';o.et='chasse';o.v=4})}
        window.tuile=i=>{const j=S.j;if(f.fuite){const m=co,d=m[3],t=i*H,l=m[0]-1.2,q=6.2+Math.min(t*3.4,l-6.4);j.x=m[1]+d[0]*q;j.z=m[2]+d[1]*q;j.vx=3.4;j.yaw=Math.atan2(d[0],d[1])+Math.sin(t*1.7)*.05;j.pit=-.02;S.h+=H;S.mon.forEach((o,k)=>{const e=q-[3.6-t*.28,6.6-t*.3,8.8-t*.2][k];o.x=m[1]+d[0]*e+d[1]*[.25,-.6,.7][k];o.z=m[2]+d[1]*e+d[0]*[.25,-.6,.7][k];o.yaw=Math.atan2(-d[0],-d[1]);o.v=4.2})}
          else{if(!f.carte||i*H>f.carte)un(S)}
          const o=j.yaw,k=f.carte?Math.max(0,i-Math.round(f.carte/H)):i;if(!f.fuite)j.yaw=ya[de+k];D.image(S,H);j.yaw=o;
          const c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d');g.drawImage(Re.domElement,0,0);
          if(f.carte){/* la carte à retenir, qui disparaît au départ */const a=Math.max(0,Math.min(1,(f.carte-i*H)/.35+.01));if(a>0){const M=S.g.length,u=620/M;g.globalAlpha=a;g.fillStyle='rgba(15,18,24,.82)';g.fillRect(0,0,1280,720);g.translate(330,50);for(let x=0;x<M;x++)for(let z=0;z<M;z++){if(S.g[x][z]===0){g.fillStyle='#f1ece2';g.fillRect(x*u-.5,z*u-.5,u+1,u+1)}}const P=(c,k)=>{g.fillStyle=k;g.beginPath();g.arc((c[0]*2+1.5)*u,(c[1]*2+1.5)*u,u*.62,0,7);g.fill()},ch=X.chemin(S,S.s0,S.ex),e=Math.min(ch.length-1,i*H/f.carte*1.25*(ch.length-1));g.strokeStyle='#e2361b';g.lineWidth=u*.34;g.lineCap=g.lineJoin='round';g.beginPath();ch.forEach((c,q)=>{if(q>e+1)return;let x=c[0],z=c[1];if(q>e){const v=ch[q-1],t=e-q+1;x=v[0]+(x-v[0])*t;z=v[1]+(z-v[1])*t}g[q?'lineTo':'moveTo']((x*2+1.5)*u,(z*2+1.5)*u)});g.stroke();P(S.s0,'#2f7fe0');P(S.ex,'#1f9d5a')}}
          return c.toDataURL('image/jpeg',.94)};return {n:n,best:best}},f);
      if(!r.n){console.log(k,'rien trouvé');continue}
      for(let i=0;i<r.n;i++)fs.writeFileSync(path.join(D,String(i).padStart(3,'0')+'.jpg'),Buffer.from((await p.evaluate(i=>tuile(i),i)).split(',')[1],'base64'));
      const e=['-r','30','-i',path.join(D,'%03d.jpg')],o=path.join(R,'mini/l',k);if(f.mini)film(e,o+'.mp4','640:360',28,900);else film(e,o+'.mp4','960:540',27,1700);
      execFileSync('ffmpeg',['-v','error','-y','-i',path.join(D,(f.carte?'030':'000')+'.jpg'),'-vf','scale='+(f.mini?'640:360':'960:540')+':flags=lanczos','-q:v','4',o+'.jpg']);console.log(k,JSON.stringify(r.best),(fs.statSync(o+'.mp4').size/1024|0)+' ko')}
    await b.close()}
  if(L.includes('jeu')){/* l'accueil : des plans courts pris dans les films déjà faits */
    const T=path.join(S,'liste.txt'),pl=[['w1',0,2.2],['w6',1.5,2],['w3',1.5,1.8],['m-fuite',.6,2.4]].map(([k,a,d])=>{const o=path.join(S,'p-'+k+'.mp4');execFileSync('ffmpeg',['-v','error','-y','-r','30','-i',path.join(S,k,'%03d.jpg'),'-ss',String(a),'-t',String(d),'-vf','scale=896:504','-c:v','libx264','-crf','10',o]);return "file '"+o+"'"});fs.writeFileSync(T,pl.join('\n'));
    film(['-f','concat','-safe','0','-i',T],path.join(R,'mini/v/maze.mp4'),'448:252',29,520);execFileSync('ffmpeg',['-v','error','-y','-i',path.join(S,'m-fuite','075.jpg'),'-vf','scale=640:360:flags=lanczos,eq=brightness=.03:gamma=1.15','-q:v','3',path.join(R,'thumb-maze.jpg')])}})();

/* Pixel Pause — mini-jeux, lot 5 : cerveau et casse-têtes */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA;
  function inB(x,y,b){return x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]}
  function btn(g,b,txt,on,col){K.box(g,b[0],b[1],b[2],b[3],on?(col||INK):'#fff',INK,3,8);K.mono(g,txt,b[0]+b[2]/2,b[1]+b[3]/2,Math.min(22,b[3]*.45),on?CR:INK)}

  /* ===== 67. CODE SECRET ===== */
  var MC=[RED,YEL,GRN,BLU,PUR,ORA];
  function mnew(S){S.code=[0,0,0,0].map(function(){return K.ri(0,5)});S.rows=[];S.cur=[]}
  /* mjmastermind retiré (v-tri) */
  function mput(S,c){if(S.cur.length<4){S.cur.push(c);K.sfx('tick')}}
  function mok(S){if(S.cur.length<4)return;var b=0,w=0,a=S.code.slice(),g=S.cur.slice();for(var i=0;i<4;i++)if(g[i]===a[i]){b++;a[i]=g[i]=-1}for(i=0;i<4;i++)if(g[i]>=0){var j=a.indexOf(g[i]);if(j>=0){w++;a[j]=-1}}S.rows.push({g:S.cur,b:b,w:w});S.cur=[];
    if(b===4){S.add((11-S.rows.length)*10);K.sfx('win');S.C.pop('Trouvé en '+S.rows.length+' essais !');mnext(S)}else if(S.rows.length>=10){K.sfx('lose');S.show=true;setTimeout(function(){S.show=false;mnext(S)},1800)}else K.sfx('ui')}
  function mnext(S){S.n++;if(S.n>=3){S.end('Les 3 codes sont joués. Score <b>'+S.score+'</b>');return}mnew(S)}

  /* ===== 68. CHIFFRES FLASH ===== */
  function fshow(S){S.num='';for(var i=0;i<S.len;i++)S.num+=String(i?K.ri(0,9):K.ri(1,9));S.ph='show';S.tl=.8+S.len*.3;S.in=''}
  /* mjflash retiré (v-tri) */
  function finp(S,k){if(!k||S.ph!=='in')return;if(k==='⌫'){S.in=S.in.slice(0,-1);return}if(k==='OK'||S.in.length>=S.len){fcheck(S);return}S.in+=k;K.sfx('tick');if(S.in.length>=S.len)fcheck(S)}
  function fcheck(S){S.ok=S.in===S.num;S.ph='res';S.tl=1.2;if(S.ok){S.add(S.len);S.len++;K.sfx('pickup')}else{S.err++;K.sfx('hurt');if(S.err>=3){S.end('Record de chiffres retenus : <b>'+(S.len-1)+'</b> · score <b>'+S.score+'</b>')}}}

  /* ===== 69. ROTATION MENTALE ===== */
  function pnorm(c){var mx=Math.min.apply(null,c.map(function(p){return p[0]})),my=Math.min.apply(null,c.map(function(p){return p[1]}));return c.map(function(p){return [p[0]-mx,p[1]-my]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]})}
  function pkey(c){return pnorm(c).join(';')}
  function prot(c,k){for(var i=0;i<k;i++)c=c.map(function(p){return [-p[1],p[0]]});return pnorm(c)}
  function pmir(c){return pnorm(c.map(function(p){return [-p[0],p[1]]}))}
  function pshape(n){for(;;){var c=[[0,0]],has={'0,0':1};while(c.length<n){var b=K.pick(c),d=K.pick([[1,0],[-1,0],[0,1],[0,-1]]),q=[b[0]+d[0],b[1]+d[1]];if(!has[q]){has[q]=1;c.push(q)}}c=pnorm(c);var m=pmir(c),ok=true;for(var k=0;k<4;k++)if(pkey(prot(c,k))===pkey(m))ok=false;if(ok)return c}}
  function rnew(S){var n=Math.min(8,5+Math.floor(S.score/4)),c=pshape(n);S.base=c;var good=prot(c,K.ri(1,3)),opts=[{c:good,ok:true}];var mk=pmir(c);var used={};used[pkey(good)]=1;
    while(opts.length<4){var o=Math.random()<.75?prot(mk,K.ri(0,3)):prot(pshape(n),K.ri(0,3));if(!used[pkey(o)]){var same=false;for(var k=0;k<4;k++)if(pkey(prot(o,k))===pkey(c))same=true;if(!same){used[pkey(o)]=1;opts.push({c:o,ok:false})}}}S.opts=K.shuffle(opts)}
  function pdraw(g,c,x,y,s,col){var w=Math.max.apply(null,c.map(function(p){return p[0]}))+1,h=Math.max.apply(null,c.map(function(p){return p[1]}))+1;c.forEach(function(p){K.box(g,x-w*s/2+p[0]*s,y-h*s/2+p[1]*s,s,s,col,INK,2)})}
  /* mjrotation retiré (v-tri) */
  function rans(S,o){if(o.ok){S.add(1);K.sfx('pickup')}else{S.pen+=5;K.sfx('hurt');S.C.shake(4)}rnew(S)}

  /* ===== 70. COULEUR INTRUSE ===== */
  function inew(S){var n=Math.min(8,2+Math.floor((S.score+2)/3)),h=K.ri(0,359),s=K.ri(45,75),l=K.ri(40,60),d=Math.max(3,22-S.score*.8);S.n=n;S.odd=K.ri(0,n*n-1);S.c='hsl('+h+','+s+'%,'+l+'%)';S.c2='hsl('+h+','+s+'%,'+(l+(l>50?-d:d))+'%)'}
  /* mjintrus retiré (v-tri) */

  /* ===== 71. QUELLE HEURE ? ===== */
  function hfmt(h,m){return h+'h'+(m<10?'0':'')+m}
  function hnew(S){var h=K.ri(1,12),m=K.ri(0,11)*5;S.h=h;S.m=m;var ok=hfmt(h,m),o=[ok],c=[[(m/5)||12,h*5%60],[h,(m+30)%60],[h%12+1,m],[h,(m+10)%60],[(h+10)%12+1,m],[h,(m+55)%60]];K.shuffle(c).forEach(function(q){var s=hfmt(q[0],q[1]);if(o.length<4&&o.indexOf(s)<0)o.push(s)});S.opts=K.shuffle(o);S.ok=ok}
  /* mjheure retiré (v-tri) */
  function hans(S,o){if(o===S.ok){S.add(1);K.sfx('pickup')}else{S.pen+=5;K.sfx('hurt');S.C.pop('Il était '+S.ok,'#e2361b')}hnew(S)}

  /* ===== 72. DE 1 À 25 ===== */
  /* mjschulte retiré (v-tri) */

})();

/* Pixel Pause — la pâte à modeler : transforme des formes simples (boules, boudins, blocs) fondues entre elles en une seule surface lisse.
   Sert à sculpter le perso (perso-corps.js) : tête, cheveux, vêtements, chaussures. Une forme = une liste d'étapes :
     PPS.u(f,k)  ajoute f en la fondant sur une largeur k    PPS.moins(f,k)  creuse f    PPS.et(f,k)  ne garde que ce qui est dans f
   f(x,y,z) = distance à la surface (négative dedans). PPS.maille(étapes, boîte, pas) → {p, n, i} (points, directions, triangles). */
window.PPS=(function(){
  'use strict';
  var S={},sq=Math.sqrt,mi=Math.min,ma=Math.max,ab=Math.abs;
  S.u=function(f,k){return {o:0,f:f,k:k||0}};S.moins=function(f,k){return {o:1,f:f,k:k||0}};S.et=function(f,k){return {o:2,f:f,k:k||0}};
  /* ---------- formes ---------- */
  S.boule=function(cx,cy,cz,a,b,c){if(b==null)return function(x,y,z){x-=cx;y-=cy;z-=cz;return sq(x*x+y*y+z*z)-a};
    var A=1/(a*a),B=1/(b*b),C=1/(c*c),m=mi(a,b,c);return function(x,y,z){x-=cx;y-=cy;z-=cz;var q=x*x*A+y*y*B+z*z*C,k0=sq(q),k1=sq(x*x*A*A+y*y*B*B+z*z*C*C);return k1<1e-6?-m:k0*(k0-1)/k1}};
  /* boudin : de a à b, rayon r0 puis r1 ; sz < 1 l'aplatit d'avant en arrière */
  S.boudin=function(a,b,r0,r1){var ax=a[0],ay=a[1],az=a[2],dx=b[0]-ax,dy=b[1]-ay,dz=b[2]-az,l2=dx*dx+dy*dy+dz*dz||1e-9,L=1/l2,dr=r1-r0,rr=-dr,a2=l2-rr*rr;
    if(ab(dr)>.0005&&a2>0){/* cône à bouts ronds, exact : pas de bourrelets entre deux morceaux */var sr=rr>0?1:-1;return function(x,y,z){x-=ax;y-=ay;z-=az;var Y=x*dx+y*dy+z*dz,Z=Y-l2,u=x*l2-dx*Y,v=y*l2-dy*Y,w=z*l2-dz*Y,x2=u*u+v*v+w*w,y2=Y*Y*l2,z2=Z*Z*l2,k=sr*rr*rr*x2;
      if((Z<0?-1:1)*a2*z2>k)return sq(x2+z2)*L-r1;if((Y<0?-1:1)*a2*y2<k)return sq(x2+y2)*L-r0;return (sq(x2*a2*L)+Y*rr)*L-r0}}
    return function(x,y,z){x-=ax;y-=ay;z-=az;var t=(x*dx+y*dy+z*dz)*L;t=t<0?0:t>1?1:t;x-=dx*t;y-=dy*t;z-=dz*t;return sq(x*x+y*y+z*z)-r0-dr*t}};
  S.plat=function(f,cz,sz){return function(x,y,z){return f(x,y,cz+(z-cz)/sz)*sz}};
  S.bloc=function(cx,cy,cz,a,b,c,r){a-=r;b-=r;c-=r;return function(x,y,z){x=ab(x-cx)-a;y=ab(y-cy)-b;z=ab(z-cz)-c;var u=ma(x,0),v=ma(y,0),w=ma(z,0);return sq(u*u+v*v+w*w)+mi(ma(x,y,z),0)-r}};
  /* anneau couché (axe y), écrasé en z ; pente = penché vers l'avant */
  S.anneau=function(cx,cy,cz,R,r,sz,pente,h){sz=sz||1;pente=pente||0;h=h||0;var c=Math.cos(pente),s=Math.sin(pente);return function(x,y,z){x-=cx;y-=cy;z-=cz;var Y=y*c-z*s,Z=(y*s+z*c)/sz,q=sq(x*x+Z*Z)-R,w=ma(ab(Y)-h,0);return (sq(q*q+w*w)-r)*mi(1,sz)}};
  /* plan : garde le côté vers lequel pointe -n */
  S.plan=function(nx,ny,nz,d){var l=1/sq(nx*nx+ny*ny+nz*nz);nx*=l;ny*=l;nz*=l;d*=l;return function(x,y,z){return x*nx+y*ny+z*nz-d}};
  S.tourne=function(f,cx,cy,cz,rx,ry,rz){var a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),g=Math.sin(rz);
    return function(x,y,z){x-=cx;y-=cy;z-=cz;var t=x*e+y*g;y=-x*g+y*e;x=t;t=x*c-z*d;z=x*d+z*c;x=t;t=y*a+z*b;z=-y*b+z*a;y=t;return f(x,y,z)}};
  S.miroir=function(f){return function(x,y,z){return f(ab(x),y,z)}};
  /* mèche : suit une courbe (3 points ou plus), grosse au départ, pointue au bout ; p = [x,y,z,rayon] */
  S.meche=function(pts,plat){var q=[],i,j,n=pts.length-1,N=n*4;function cr(a,b,c,d,t){return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)}
    for(i=0;i<=N;i++){var u=i/N*n,k=mi(n-1,Math.floor(u)),t=u-k,P=pts[ma(0,k-1)],A=pts[k],B=pts[k+1],D=pts[mi(n,k+2)],o=[];for(j=0;j<4;j++)o.push(cr(P[j],A[j],B[j],D[j],t));o[3]=ma(.002,o[3]);q.push(o)}
    var F=[];for(i=0;i<N;i++)F.push(S.boudin(q[i],q[i+1],q[i][3],q[i+1][3]));
    var L=F.length;return function(x,y,z){var d=9;for(var i=0;i<L;i++){var e=F[i](x,y,z);if(e<d)d=e}return d}};
  /* ---------- mélange ---------- */
  function fond(ops,l,n,x,y,z){var d=9,i,o,e,h,k;for(i=0;i<n;i++){o=ops[l?l[i]:i];e=o.f(x,y,z);k=o.k;
      if(o.o===0){if(k){h=k-ab(d-e);d=mi(d,e);if(h>0)d-=h*h/(4*k)}else if(e<d)d=e}
      else{if(o.o===1)e=-e;if(k){h=k-ab(d-e);d=ma(d,e);if(h>0)d+=h*h/(4*k)}else if(e>d)d=e}}return d}
  S.champ=function(ops){return function(x,y,z){return fond(ops,null,ops.length,x,y,z)}};
  /* ---------- surface ---------- */
  var B=4,buf=new Float32Array(0),vid=new Int32Array(0);
  S.maille=function(ops,box,c){
    var x0=box[0],y0=box[1],z0=box[2],bx=Math.ceil((box[3]-x0)/c/B),by=Math.ceil((box[4]-y0)/c/B),bz=Math.ceil((box[5]-z0)/c/B),nx=bx*B+1,ny=by*B+1,nz=bz*B+1,N=nx*ny*nz,i,j,k,a,b,e,n=ops.length;
    if(buf.length<N){buf=new Float32Array(N);vid=new Int32Array(N)}buf.fill(9,0,N);vid.fill(-1,0,N);
    var hd=B*c*.5*1.7321,act=[],dv=new Float32Array(n);
    for(k=0;k<bz;k++)for(j=0;j<by;j++)for(i=0;i<bx;i++){var X=x0+(i+.5)*B*c,Y=y0+(j+.5)*B*c,Z=z0+(k+.5)*B*c,d=fond(ops,null,n,X,Y,Z);
      if(ab(d)>hd*1.35){/* tout dedans ou tout dehors */if(d<0)for(e=0;e<=B;e++)for(b=0;b<=B;b++)for(a=0;a<=B;a++)buf[((k*B+e)*ny+j*B+b)*nx+i*B+a]=-9;continue}
      var mu=9;for(a=0;a<n;a++){dv[a]=ops[a].f(X,Y,Z);if(ops[a].o===0&&dv[a]+ops[a].k<mu)mu=dv[a]+ops[a].k}
      var l=[];for(a=0;a<n;a++){var o=ops[a];if(o.o===0?dv[a]-o.k-hd*1.3<mu+hd*1.3:o.o===1?dv[a]<hd*1.3+o.k*1.5+.02:dv[a]>-hd*1.3-o.k*1.5-.02)l.push(a)}act.push([i,j,k,l])}
    act.forEach(function(q){var l=q[3],m=l.length;for(e=0;e<=B;e++)for(b=0;b<=B;b++)for(a=0;a<=B;a++)buf[((q[2]*B+e)*ny+q[1]*B+b)*nx+q[0]*B+a]=fond(ops,l,m,x0+(q[0]*B+a)*c,y0+(q[1]*B+b)*c,z0+(q[2]*B+e)*c)});
    var P=[],No=[],I=[],sx=nx,sy=nx*ny,co=[0,1,sx,sx+1,sy,sy+1,sy+sx,sy+sx+1],ed=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7],v=new Float32Array(8),h=c*.35;
    act.forEach(function(q){var l=q[3],m=l.length;for(e=0;e<B;e++)for(b=0;b<B;b++)for(a=0;a<B;a++){
        var gx=q[0]*B+a,gy=q[1]*B+b,gz=q[2]*B+e,g=(gz*ny+gy)*nx+gx,s=0,t;for(t=0;t<8;t++){v[t]=buf[g+co[t]];if(v[t]<0)s++}if(!s||s===8)continue;
        var ux=0,uy=0,uz=0,w=0;for(t=0;t<24;t+=2){var A=ed[t],C=ed[t+1],va=v[A],vb=v[C];if((va<0)===(vb<0))continue;var r=va/(va-vb);ux+=(A&1)+((C&1)-(A&1))*r;uy+=((A>>1)&1)+(((C>>1)&1)-((A>>1)&1))*r;uz+=(A>>2)+((C>>2)-(A>>2))*r;w++}
        var x=x0+(gx+ux/w)*c,y=y0+(gy+uy/w)*c,z=z0+(gz+uz/w)*c,dx,dy,dz,L,dd;
        dd=fond(ops,l,m,x,y,z);dx=fond(ops,l,m,x+h,y,z)-fond(ops,l,m,x-h,y,z);dy=fond(ops,l,m,x,y+h,z)-fond(ops,l,m,x,y-h,z);dz=fond(ops,l,m,x,y,z+h)-fond(ops,l,m,x,y,z-h);L=1/(sq(dx*dx+dy*dy+dz*dz)||1);dx*=L;dy*=L;dz*=L;
        dd=ma(-c*.5,mi(c*.5,dd));x-=dx*dd;y-=dy*dd;z-=dz*dd;vid[g]=P.length/3;P.push(x,y,z);No.push(dx,dy,dz)}});
    function face(a,b,c,d,s){if(a<0||b<0||c<0||d<0)return;if(s)I.push(a,b,c,a,c,d);else I.push(a,c,b,a,d,c)}
    act.forEach(function(q){for(e=0;e<B;e++)for(b=0;b<B;b++)for(a=0;a<B;a++){var gx=q[0]*B+a,gy=q[1]*B+b,gz=q[2]*B+e,g=(gz*ny+gy)*nx+gx,s=buf[g]<0;
        if(gy&&gz&&s!==(buf[g+1]<0))face(vid[g-sx-sy],vid[g-sy],vid[g],vid[g-sx],s);
        if(gx&&gz&&s!==(buf[g+sx]<0))face(vid[g-1-sy],vid[g-1],vid[g],vid[g-sy],s);
        if(gx&&gy&&s!==(buf[g+sy]<0))face(vid[g-1-sx],vid[g-sx],vid[g],vid[g-1],s)}});
    return {p:new Float32Array(P),n:new Float32Array(No),i:new Uint32Array(I)}};
  return S;
})();

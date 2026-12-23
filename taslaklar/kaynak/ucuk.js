/* Wild themes: the skeleton is allowed to break and the track itself becomes something else. */
const FIG=/*FIGUR*/,CLEF={d:FIG.clef.d,u:FIG.clef.u};
const TAU=Math.PI*2,rnd=(a,b=0)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
/* Static layers are painted once per card size. */
const layer=(o,key,w,h,fn)=>{const id=key+w+'x'+h,s=o.a._l??={};if(!s[id]){const v=document.createElement('canvas');v.width=w;v.height=h;fn(v.getContext('2d',{willReadFrequently:true}));s[id]=v}return s[id]};
/* Track as n evenly spaced points with unit tangents. */
const even=(P,n)=>{const q=P.map(p=>[p.x,p.t]),L=[0];for(let i=0;i<q.length;i++){const b=q[(i+1)%q.length];L.push(L[i]+Math.hypot(b[0]-q[i][0],b[1]-q[i][1]))}const T=L[q.length],E=[];let i=0;
 for(let k=0;k<n;k++){const d=k*T/n;while(L[i+1]<d)i++;const f=(d-L[i])/(L[i+1]-L[i]||1),a=q[i],b=q[(i+1)%q.length];E.push({x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,m:P[i].m,i})}
 E.forEach((e,k)=>{const a=E[(k+n-2)%n],b=E[(k+2)%n],l=Math.hypot(b.x-a.x,b.y-a.y)||1;e.tx=(b.x-a.x)/l;e.ty=(b.y-a.y)/l});E.len=T;return E};
const near=(E,x,y)=>{let d=1e9,e;for(const p of E){const q=(p.x-x)**2+(p.y-y)**2;if(q<d){d=q;e=p}}return[Math.sqrt(d),e]};
const pick=(l,v)=>l[Math.min(l.length-1,Math.floor(v*l.length))];

const THEMES={
/* Zandvoort: painted in thick, swirling strokes that flow along the track. */
zandvoort:{cls:'u-firca',title:'<b>Zandvoort</b>Circuit Park',flat:1,tilt:.8,box:[.14,.24,.72,.31],ground:'#13265a',
 full(o){const {g,W,H,P,t,c,a}=o,u=W/396,S=sunAt(c,W,H),sx=W*.56,sy=H*.115;
  if(a._w!==W){a._w=W;const E=even(P,260);a._E=E;a._s=[];const V=[[sx,sy,W*.24,1],[W*.12,H*.27,W*.15,-1],[W*.93,H*.33,W*.13,1]],st=6.6*u;
   for(let y=-8;y<H+8;y+=st)for(let x=-8;x<W+8;x+=st){const k=a._s.length,px=x+(rnd(k,1)-.5)*st*1.5,py=y+(rnd(k,2)-.5)*st*1.5,[d,e]=near(E,px,py);let vx=1.1+.2*Math.sin(py/30),vy=.55*Math.sin(px/46*u+py/60);
     const w=2.6*Math.exp(-d/(W*.1));const sg=Math.sign(e.tx||1);vx+=e.tx*sg*w;vy+=e.ty*sg*w;let vor=0;for(const [cx,cy,r,s] of V){const q=Math.hypot(px-cx,py-cy),m=4*Math.exp(-((q/r)**2));vor=Math.max(vor,m/4);vx+=-(py-cy)/(q||1)*m*s;vy+=(px-cx)/(q||1)*m*s}
     const sd=Math.hypot(px-sx,py-sy)/(W*.05),v=rnd(k,3);let col;
     if(sd<1.15)col=pick(['#fff3b0','#ffd84a','#ffc21f'],v);else if(sd<4.4&&(Math.floor(sd*1.5)%2||v<.25))col=pick(['#ffd84a','#f3b72e','#f7e58c','#e8963a'],v);
     else if(d<W*.055)col=pick(['#e9c46a','#d9a441','#f4dd9a','#c98a3a'],v);else if(d<W*.1)col=pick(['#7fae8e','#5a9a94','#c9c27a','#3f7f9a'],v);
     else if(py>H*.55)col=pick(['#13265a','#182f6d','#0f1f4c','#1d3a80'],v);else{const f=Math.max(0,1-py/(H*.55));col=pick(f>.45?['#2b63b8','#4f93d8','#8cc4e8','#1f4c9c','#dfeef2']:['#1d3f8f','#2b63b8','#3f7fc4','#17336f'],v)}
     a._s.push([px,py,Math.atan2(vy,vx),col,(9+8*rnd(k,4))*u,(2.6+2*rnd(k,5))*u,rnd(k,6)*TAU])}
   a._s.sort((p,q)=>rnd(p[0])-rnd(q[0]))}
  g.fillStyle='#13265a';g.fillRect(0,0,W,H);g.lineCap='round';
  for(const [x,y,an,col,l,w,ph] of a._s){const s=Math.sin(t/14+ph)*(t?3.2*u:0),cx=Math.cos(an),sy2=Math.sin(an),X=x+cx*s,Y=y+sy2*s;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(X-cx*l/2,Y-sy2*l/2);g.quadraticCurveTo(X-sy2*2,Y+cx*2,X+cx*l/2,Y+sy2*l/2);g.stroke()}
  g.lineJoin='round';for(const [w,col] of [[19,'#0f1f4c'],[13,'#c8460c']]){g.lineWidth=w*u;g.strokeStyle=col;g.beginPath();a._E.forEach((e,i)=>i?g.lineTo(e.x,e.y):g.moveTo(e.x,e.y));g.closePath();g.stroke()}
  a._E.forEach((e,i)=>{for(let k=0;k<3;k++){const v=(rnd(i,k)-.5)*9*u,x=e.x-e.ty*v,y=e.y+e.tx*v,l=(6+6*rnd(i,k+9))*u;g.strokeStyle=pick(['#ff7a1a','#ff9a3c','#f2661b','#ffc27a','#fff0d0'],rnd(i,k+5));g.lineWidth=3*u;g.beginPath();g.moveTo(x-e.tx*l/2,y-e.ty*l/2);g.lineTo(x+e.tx*l/2,y+e.ty*l/2);g.stroke()}});
  const f=g.createLinearGradient(0,0,W*.62,0);f.addColorStop(0,'rgba(15,31,76,.86)');f.addColorStop(.55,'rgba(15,31,76,.6)');f.addColorStop(1,'rgba(15,31,76,0)');g.fillStyle=f;g.fillRect(0,0,W*.62,H*.15)}},

/* Red Bull Ring: the lap's height profile is a waltz written on a stave shaped like the track. */
red_bull_ring:{cls:'u-nota',title:'<b>Red Bull Ring</b>Spielberg Valsi',flat:1,tilt:.92,box:[.12,.225,.8,.39],ground:'#f7f0e0',r1:'#c8102e',ink:'#1b1512',
 tune(E,mx){return Array.from({length:24},(_,i)=>{const v=E[Math.round((i+.5)*E.length/24)%E.length].m/mx;return[0,1,2,4,5,7,8,9,11,12][Math.round(v*9)]})},
 full(o){const {g,W,H,P,t,a,c}=o,u=W/396,gap=5.6*u,E=even(P,480),n=E.length,mx=Math.max(...P.map(p=>p.m));
  g.fillStyle='#f7f0e0';g.fillRect(0,0,W,H);for(let i=0;i<260;i++){g.fillStyle=`rgba(150,110,60,${.05+.07*rnd(i,7)})`;g.fillRect(rnd(i,1)*W,rnd(i,2)*H,1.4,1.4)}
  let ar=0;E.forEach((e,i)=>{const b=E[(i+1)%n];ar+=e.x*b.y-b.x*e.y});const up=ar>0?1:-1;
  const N=E.map((e,i)=>{let x=0,y=0;for(let k=-14;k<=14;k++){const q=E[(i+k+n)%n],w=1-Math.abs(k)/15;x+=q.ty*w;y-=q.tx*w}const l=Math.hypot(x,y)||1;return[x/l*up,y/l*up]});
  const at=(i,v)=>{i=(Math.round(i)%n+n)%n;return[E[i].x+N[i][0]*v,E[i].y+N[i][1]*v]};
  g.lineJoin='round';g.strokeStyle='#1b1512';g.lineWidth=1.1*u;for(let k=-2;k<=2;k++){g.beginPath();for(let i=0;i<n;i++){const q=at(i,k*gap);i?g.lineTo(...q):g.moveTo(...q)}g.closePath();g.stroke()}
  for(let b=0;b<8;b++){g.lineWidth=(b?1.4:3)*u;g.beginPath();g.moveTo(...at(b*n/8,-2*gap));g.lineTo(...at(b*n/8,2*gap));g.stroke()}
  const T=this.tune(E,mx),B=a._beat??-1;
  T.forEach((s,i)=>{const p=(i+.5)*n/24,v=(s-6)*gap/2,[x,y]=at(p,v),k=Math.round(p)%n,an=Math.atan2(N[k][1],N[k][0])+Math.PI/2,on=i===B;g.save();g.translate(x,y);g.rotate(an);g.fillStyle=g.strokeStyle=on?'#c8102e':'#1b1512';if(on)g.scale(1.5,1.5);
   if(s===0||s===12){g.lineWidth=1.1*u;g.beginPath();g.moveTo(-6*u,0);g.lineTo(6*u,0);g.stroke()}
   g.lineWidth=1.5*u;const d=s<6?1:-1;g.beginPath();g.moveTo(3.4*u*d,0);g.lineTo(3.4*u*d,-22*u*d);g.stroke();g.rotate(-.35);g.beginPath();g.ellipse(0,0,4.3*u,3.1*u,0,0,TAU);g.fill();g.restore()});
  const w=t?(t/360*n*.9)%n:B>=0?(B+.5)*n/24:null;if(w!=null){const [x,y]=at(w,4.6*gap);g.fillStyle='#c8102e';g.beginPath();g.arc(x,y,4.5*u,0,TAU);g.fill()}
  g.save();g.translate(W*.06,H*.335);const k=W*.15/CLEF.u;g.scale(k,-k);g.fillStyle='#1b1512';g.fill(new Path2D(CLEF.d));g.restore();
  const S=sunAt(c,W,H);sunDisc(g,S.x,S.y,S.r,S.dusk)},
 mount(a,c){const li=a.parentNode,b=document.createElement('button');b.className='play';b.textContent='Pisti dinle';li.append(b);let stop;
  b.onclick=()=>{if(stop){stop();return}const X=new AudioContext(),th=THEMES.red_bull_ring,z=c.pts.map(p=>p[2]),z0=Math.min(...z),P=c.pts.map(p=>({x:p[0],t:p[1],m:(p[2]-z0)/10})),T=th.tune(even(P,480),Math.max(...P.map(p=>p.m))),bt=.42,t0=X.currentTime+.08,semi=[0,2,4,5,7,9,11];
   const note=(step,when,len,vol,oct=0)=>{const hz=261.63*2**((semi[step%7]+12*Math.floor(step/7)+12*oct)/12);for(const [m,v] of [[1,1],[2,.32],[3,.12]]){const s=X.createOscillator(),e=X.createGain();s.frequency.value=hz*m;e.gain.setValueAtTime(0,when);e.gain.linearRampToValueAtTime(vol*v,when+.012);e.gain.exponentialRampToValueAtTime(.0008,when+len);s.connect(e).connect(X.destination);s.start(when);s.stop(when+len+.05)}};
   const ch=[[0,2,4],[5,0,2],[3,5,0],[4,6,1],[0,2,4],[5,0,2],[4,6,1],[0,2,4]];T.forEach((s,i)=>{const w=t0+i*bt,h=ch[i>>3?Math.floor(i/3):Math.floor(i/3)];note(s,w,.9,.17);i%3?[h[1],h[2]].forEach(q=>note(q,w,.3,.05)):note(h[0],w,.8,.15,-1)});note(7,t0+24*bt,2,.17);
   let on=true;const f=()=>{if(!on)return;const k=Math.floor((X.currentTime-t0)/bt);if(k>=25){stop();return}if(k!==a._beat){a._beat=k<24?k:23;a._draw(0)}requestAnimationFrame(f)};stop=()=>{on=false;stop=null;a._beat=-1;X.close();b.textContent='Pisti dinle';if(a.isConnected)a._draw(0)};b.textContent='Durdur';f()}}},

/* Barcelona: broken-tile mosaic; every tile is a Voronoi cell. */
catalunya:{cls:'u-mozaik',title:'<b>Barcelona</b>Circuit de Catalunya',flat:1,fit:1,tilt:1,box:[.08,.27,.84,.22],ground:'#10265c',ink:'#fff',
 full(o){const {g,W,H,P,t,c,a}=o,u=W/396,d=g.getTransform().a,S=sunAt(c,W,H),sx=S.x,sy=H*.125;
  const L=layer(o,'m',Math.round(W*d),Math.round(H*d),q=>{q.scale(d,d);q.fillStyle='#e9e2d2';q.fillRect(0,0,W,H);q.fillStyle='#081433';q.fillRect(0,H*.555,W,H);const hd=q.createLinearGradient(0,0,W*.55,0);hd.addColorStop(0,'#0d3a72');hd.addColorStop(.7,'#0d3a72');hd.addColorStop(1,'rgba(13,58,114,0)');q.fillStyle=hd;q.fillRect(0,0,W,H*.16);const E=even(P,220),s=17*u,nx=Math.ceil(W/s)+4,ny=Math.ceil(H/s)+4,seed=(i,j)=>[(i-2+.12+.76*rnd(i,j))*s,(j-2+.12+.76*rnd(j+50,i))*s];a._t=[];
   for(let i=1;i<nx;i++)for(let j=1;j<ny;j++){const [x,y]=seed(i,j);let G=[[x-s*2,y-s*2],[x+s*2,y-s*2],[x+s*2,y+s*2],[x-s*2,y+s*2]];
    for(let p=-2;p<=2;p++)for(let r=-2;r<=2;r++){if(!p&&!r)continue;const [X,Y]=seed(i+p,j+r),nx2=X-x,ny2=Y-y,m=(X*X+Y*Y-x*x-y*y)/2,f=v=>v[0]*nx2+v[1]*ny2-m,O=[];G.forEach((A,k)=>{const B=G[(k+1)%G.length],fa=f(A),fb=f(B);if(fa<=0)O.push(A);if(fa*fb<0){const z=fa/(fa-fb);O.push([A[0]+(B[0]-A[0])*z,A[1]+(B[1]-A[1])*z])}});G=O;if(!G.length)break}
    if(G.length<3)continue;const cx=G.reduce((v,p)=>v+p[0],0)/G.length,cy=G.reduce((v,p)=>v+p[1],0)/G.length,[D]=near(E,cx,cy),v=rnd(i*3,j*7),sd=Math.hypot(cx-sx,cy-sy)/(W*.075),sa=Math.atan2(cy-sy,cx-sx);let col;
    if(sd<1)col=pick(['#ffd21f','#ffb400','#ffe26b'],v);else if(sd<1.95&&Math.cos(sa*8)>-.1)col=pick(['#ff8a1f','#f2661b','#ffb400'],v);
    else if(cy>H*.555)col=v>.94?pick(['#1f8a9a','#e0a526','#c8341f'],rnd(i,j+3)):pick(['#10265c','#15317a','#0c1d49','#1a3c8f'],v);
    else if(cy<H*.16&&cx<W*.45)col=pick(['#1a56a3','#174f99','#1f5fb0'],v);else if(cy<H*.19&&D>W*.12)col=pick(['#1f63b5','#2f7fd0','#174f99','#256fc0'],v);
    else{const b=Math.floor(D/(W*.052));col=pick([['#f7f1df','#efe4c4','#fffaf0'],['#ffcf33','#f7b21b','#ffe07a'],['#ef7a1a','#e0561b','#f79a3c'],['#1d9a6c','#2cb882','#147a55'],['#16a0b4','#38bccb','#0f7f94'],['#1f63b5','#2f7fd0','#174f99']][Math.min(5,b)],v)}
    q.beginPath();G.forEach((p,k)=>{const X=cx+(p[0]-cx)*.89,Y=cy+(p[1]-cy)*.89;k?q.lineTo(X,Y):q.moveTo(X,Y)});q.closePath();q.fillStyle=col;q.fill();q.save();q.clip();const z=q.createLinearGradient(cx-s/2,cy-s/2,cx+s/2,cy+s/2);z.addColorStop(0,'rgba(255,255,255,.34)');z.addColorStop(.45,'rgba(255,255,255,0)');z.addColorStop(1,'rgba(0,0,0,.22)');q.fillStyle=z;q.fillRect(cx-s,cy-s,s*2,s*2);q.restore();a._t.push([cx,cy,v])}
   const n=Math.round(E.len/(12*u)),F=even(P,n);q.lineJoin='round';q.strokeStyle='#e9e2d2';q.lineWidth=17*u;q.beginPath();E.forEach((e,i)=>i?q.lineTo(e.x,e.y):q.moveTo(e.x,e.y));q.closePath();q.stroke();
   F.forEach((e,i)=>{q.save();q.translate(e.x,e.y);q.rotate(Math.atan2(e.ty,e.tx)+(rnd(i,2)-.5)*.16);const w=10.4*u,h=(12+2*rnd(i,4))*u;q.fillStyle=pick(['#aa151b','#c91d24','#8f1016','#d8323a'],rnd(i,1));q.fillRect(-w/2,-h/2,w,h);q.fillStyle='rgba(255,255,255,.35)';q.fillRect(-w/2+1.4*u,-h/2+1.4*u,w-2.8*u,2.2*u);q.restore()})});
  g.drawImage(L,0,0,W,H);if(t)for(const [x,y,v] of a._t){const b=(x+y*.6-t*9*u)%(W*1.6),k=Math.exp(-(((b+W*1.6)%(W*1.6)-W*.3)**2)/(900*u*u));if(k>.05&&v>.3){g.fillStyle=`rgba(255,255,255,${.6*k*v})`;g.beginPath();g.arc(x-3*u,y-3*u,3.4*u,0,TAU);g.fill()}}}},

/* Baku: a knotted carpet; the track is woven in as its medallion. */
baku:{cls:'u-hali',title:'<b>Baku</b><span>City Circuit</span>',flat:1,tilt:.8,box:[.2,.245,.6,.22],ground:'#6f1420',ink:'#f1e3c2',
 /* The name is woven into the knots, so weave again once the font is there. */
 mount(a){document.fonts.load('800 36px "Barlow Condensed"').then(()=>{if(!a.isConnected||a._f)return;a._f=1;a._l={};a._draw(0)})},
 full(o){const {g,W,H,P,t,c}=o,d=g.getTransform().a,N=132,cs=W/N,M=Math.ceil(H/cs);
  const L=layer(o,'h',Math.round(W*d),Math.round(H*d),q=>{const R='#8e1b2a',D='#1b2347',C='#eedfb9',O='#cf8f2e',Tq='#2b7a78',B='#2f4a8f',K='#1a1216';
   const lo=layer(o,'lo',N,M,z=>{const E=P.map(p=>[p.x/cs,p.t/cs]),line=(w,col)=>{z.strokeStyle=col;z.lineWidth=w;z.lineJoin='round';z.beginPath();E.forEach((e,i)=>i?z.lineTo(...e):z.moveTo(...e));z.closePath();z.stroke()};line(7,'#00f');line(3.6,'#f00');z.fillStyle='#0f0';z.textAlign='left';z.textBaseline='alphabetic';z.font=`800 ${Math.round(N*.27)}px "Barlow Condensed"`;z.fillText('BAKU',6,M*.7)}).getContext('2d').getImageData(0,0,N,M).data;
   const E=even(P,150).map(e=>[e.x/cs,e.y/cs]),y0=Math.round(M*.185),y1=Math.round(M*.535),S=sunAt(c,W,H),sx=S.x/cs,sy=M*.095;
   const buta=['....##..','...####.','..##..##','.##.##.#','.#.####.','##.#..#.','##.##.#.','.##..##.','..####..'],star=['....#....','.#..#..#.','..#####..','..##.##..','#####.###','..##.##..','..#####..','.#..#..#.','....#....'];
   const stamp=(m,i,j,x,y,f)=>{const r=m[j-y],k=f?m[0].length-1-(i-x):i-x;return r&&r[k]==='#'};
   const col=(i,j)=>{const k=(j*N+i)*4,on=lo[k+3]>120;if(on&&lo[k+1]>120)return C;
    if(j<y0-1){const s=Math.hypot(i-sx,j-sy),an=Math.atan2(j-sy,i-sx);if(s<6.6)return O;if(s<8)return D;if(s<12.5&&Math.cos(an*8)>.25)return O;return (i+j*3)%23===0||(i-j*3)%29===0&&i%2?B:D}
    if(j<=y1){const b=Math.min(i-1,N-2-i,j-y0,y1-j);if(b<0)return K;if(b<1)return C;if(b<2)return K;if(b<10){const al=(j-y0<10||y1-j<10)?i:j,p=((al%12)+12)%12-5.5,r=Math.abs(p)+Math.abs(b-5.5);return r<1.6?C:r<3?O:r<4.2?K:r<5.4?Tq:R}if(b<11)return K;if(b<13)return (i+j)%4<2?C:D;if(b<14)return K;
     if(on)return lo[k]>120?C:K;
     for(const [x,y,f] of [[17,y0+17,0],[N-25,y0+17,1],[17,y1-25,0],[N-25,y1-25,1]])if(stamp(buta,i,j,x,y,f))return O;
     let m=1e9;for(const e of E){const q=Math.max(Math.abs(e[0]-i),Math.abs(e[1]-j))*.62+(Math.abs(e[0]-i)+Math.abs(e[1]-j))*.38;if(q<m)m=q}const z=Math.floor((m-3.5)/2.4);
     return z<0?R:z===0?R:z===1?O:z===2?K:z===3?Tq:z===4?C:z===5?K:(i*2+j)%9===0&&j%3===0?O:B}
    if(j>=y1+1){const gx=(i+4)%26,gy=(j-y1+3)%22,odd=Math.floor((j-y1+3)/22)%2,x=(gx+odd*13)%26;return stamp(star,x,gy,8,6,0)?'#83202c':R==='x'?R:'#6f1420'}return K};
   q.scale(d,d);for(let j=0;j<M;j++)for(let i=0;i<N;i++){const v=.86+.2*rnd(i,j)+.05*Math.sin(j*1.7),k=rgb(col(i,j)).map(z=>Math.min(255,z*v));q.fillStyle=css(k);q.fillRect(i*cs,j*cs,cs+.4,cs+.4);q.fillStyle='rgba(0,0,0,.2)';q.fillRect(i*cs,(j+.78)*cs,cs,cs*.22);q.fillRect((i+.82)*cs,j*cs,cs*.18,cs);q.fillStyle='rgba(255,255,255,.09)';q.fillRect(i*cs,j*cs,cs*.5,cs*.4)}});
  if(!t){g.drawImage(L,0,0,W,H);return}/* a ripple, as if the carpet were shaken */
  for(let y=0;y<H;y+=3){const a=Math.min(1,t/30)*Math.sin(y/42-t/9)*4*(y/H);g.drawImage(L,0,y*d,L.width,3*d,a-5*(y/H),y,W+10*(y/H),3.4)}}},

/* Miami: an arcade cabinet; everything is drawn on 144 pixels and forced to a 16-colour palette. */
miami:{cls:'u-atari',flat:1,title:'<b>Miami</b>International Autodrome',tilt:.86,box:[.1,.2,.8,.36],ground:'#0d0221',ink:'#fff',
 podium(c,fin){const pt=[25,18,15];return[0,1,2].map(i=>{const t=c.top[i];return`<li class="row r${i}"><span>${i+1}.</span>${fin?pic(t,'#'+t.color):'<span class="pic q">?</span>'}<span>${fin?t.code:'---'}</span><span>${fin?pt[i]:0} PUAN</span></li>`}).join('')},
 full(o){const {g,W,H,P,t}=o,N=144,k=N/W,M=Math.round(H*k),v=layer(o,'p',N,M,()=>{}),q=v.getContext('2d'),hz=Math.round(M*.36),lo=Math.round(M*.555);q.setTransform(1,0,0,1,0,0);
  let G=q.createLinearGradient(0,0,0,hz);[[0,'#1b0a4a'],[.4,'#7a1fa2'],[.75,'#ff2e88'],[1,'#ffb03a']].forEach(s=>G.addColorStop(...s));q.fillStyle=G;q.fillRect(0,0,N,hz);
  const sx=N*.5,r=30;G=q.createLinearGradient(0,hz-r*1.35,0,hz);G.addColorStop(0,'#fff36b');G.addColorStop(1,'#ff5a3c');q.fillStyle=G;q.beginPath();q.arc(sx,hz-r*.38,r,0,TAU);q.fill();
  G=q.createLinearGradient(0,0,0,hz);[[0,'#1b0a4a'],[.4,'#7a1fa2'],[.75,'#ff2e88'],[1,'#ffb03a']].forEach(s=>G.addColorStop(...s));q.fillStyle=G;for(let i=0;i<5;i++)q.fillRect(0,hz-4-i*7,N,4-i*.7|0);
  G=q.createLinearGradient(0,hz,0,lo);G.addColorStop(0,'#19c6d1');G.addColorStop(1,'#1b0a4a');q.fillStyle=G;q.fillRect(0,hz,N,lo-hz);q.fillStyle='#fff36b';for(let i=0;i<17;i++){const y=hz+1+i*2,w=(20-i)*(.6+.8*rnd(i,Math.floor(t/12)));q.fillRect(sx-w/2+(rnd(i,3)-.5)*8|0,y,w|0,1)}
  q.fillStyle='#0d0221';q.fillRect(0,lo,N,M-lo);
  const palm=(x,y,s,f)=>{q.strokeStyle=q.fillStyle='#0d0221';q.lineWidth=2.6;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+f*2*s,y-20*s,x+f*8*s,y-34*s);q.stroke();const X=x+f*8*s,Y=y-34*s;for(let i=0;i<7;i++){const a=-Math.PI*.98+i*Math.PI*.32+Math.sin(t/20+i)*.04,l=15*s,ex=X+Math.cos(a)*l,ey=Y+Math.sin(a)*l*.6+5*s;q.beginPath();q.moveTo(X,Y);q.quadraticCurveTo(X+Math.cos(a)*l*.6,Y+Math.sin(a)*l*.7-3*s,ex,ey);q.quadraticCurveTo(X+Math.cos(a)*l*.5,Y+Math.sin(a)*l*.4+2*s,X,Y+2);q.fill()}};
  palm(5,lo+2,1.25,1);palm(N-6,lo+2,1.05,-1);palm(17,lo+2,.8,1);
  const n=P.length;P.map((p,i)=>[p,P[(i+1)%n]]).sort((a,b)=>(b[0].d+b[1].d)-(a[0].d+a[1].d)).forEach(([a,b])=>{q.fillStyle=q.strokeStyle='#c2186b';q.lineWidth=1;q.beginPath();q.moveTo(a.x*k,a.t*k);q.lineTo(b.x*k,b.t*k);q.lineTo(b.x*k,b.t*k+7);q.lineTo(a.x*k,a.t*k+7);q.fill();q.stroke();q.strokeStyle='#0d0221';q.lineWidth=6;q.beginPath();q.moveTo(a.x*k,a.t*k);q.lineTo(b.x*k,b.t*k);q.stroke()});
  q.strokeStyle='#fff';q.lineWidth=2.6;q.lineJoin='round';q.beginPath();P.forEach((p,i)=>i?q.lineTo(p.x*k,p.t*k):q.moveTo(p.x*k,p.t*k));q.closePath();q.stroke();
  const E=even(P,240),car=(s,col)=>{const e=E[Math.floor(((s%240)+240)%240)];q.fillStyle='#0d0221';q.fillRect(Math.round(e.x*k)-3,Math.round(e.y*k)-3,7,6);q.fillStyle=col;q.fillRect(Math.round(e.x*k)-2,Math.round(e.y*k)-2,5,4)};car(t*1.6+20,'#fff36b');car(t*1.55+6,'#19c6d1');
  const pal=['#0d0221','#1b0a4a','#3d1278','#7a1fa2','#c2186b','#ff2e88','#ff5a3c','#ffb03a','#fff36b','#ffffff','#19c6d1','#0e7c9e','#134074'].map(rgb),I=q.getImageData(0,0,N,M),D=I.data,by=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let y=0,i=0;y<M;y++)for(let x=0;x<N;x++,i+=4){const b=(by[(y&3)*4+(x&3)]-7.5)*3.4;let m=1e9,c0;for(const c of pal){const e=(c[0]-D[i]-b)**2+(c[1]-D[i+1]-b)**2+(c[2]-D[i+2]-b)**2;if(e<m){m=e;c0=c}}D[i]=c0[0];D[i+1]=c0[1];D[i+2]=c0[2];D[i+3]=255}
  q.putImageData(I,0,0);g.imageSmoothingEnabled=false;g.drawImage(v,0,0,W,H);g.imageSmoothingEnabled=true;
  g.fillStyle='rgba(0,0,0,.17)';for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1);const V=g.createRadialGradient(W/2,H*.45,W*.5,W/2,H*.45,W*1.05);V.addColorStop(0,'rgba(0,0,0,0)');V.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=V;g.fillRect(0,0,W,H)}},

/* Lusail: an atlas of the real sky above the track at the start; the track is the constellation in the middle. */
losail:{cls:'u-atlas',title:'<em lang="ar" dir="rtl">لوسيل</em><b>Lusail</b>International Circuit',flat:1,tilt:.9,box:[.19,.2,.62,.275],ground:'#0b1030',r1:'#e0b85a',ink:'#f4e6bf',
 /* name, right ascension (h), declination (deg), magnitude */
 stars:[['Vega',18.615,38.78,.03],['Altair',19.846,8.87,.77],['Deneb',20.69,45.28,1.25],['Aldebaran',4.599,16.51,.85],['Fomalhaut',22.961,-29.62,1.16],['Achernar',1.629,-57.24,.46],['Algol',3.136,40.96,2.1],['Hamal',2.12,23.46,2],['Alpheratz',.14,29.09,2.06],['Mirfak',3.405,49.86,1.8],['Enif',21.736,9.88,2.4],['Markab',23.079,15.21,2.5],['Scheat',23.063,28.08,2.4],['',.2206,15.18,2.8],['Diphda',.7265,-17.99,2],['Menkar',3.038,4.09,2.5],['Mirach',1.162,35.62,2.05],['Almach',2.065,42.33,2.1],['Schedar',.675,56.54,2.2],['',.153,59.15,2.3],['',.945,60.72,2.4],['',1.43,60.24,2.7],['',1.907,63.67,3.4],['Capella',5.278,46,.08],['Elnath',5.438,28.61,1.65],['Rigel',5.242,-8.2,.13],['Betelgeuse',5.919,7.41,.5],['Bellatrix',5.419,6.35,1.64],['',5.679,-1.94,1.7],['',5.604,-1.2,1.7],['',5.533,-.3,2.2],['Saiph',5.796,-9.67,2.1],['',.438,-42.3,2.4],['Sadr',20.37,40.26,2.2],['Alderamin',21.31,62.59,2.5],['',2.53,89.26,2],['',21.784,-16.13,2.9],['Sadalsuud',21.526,-5.57,2.9],['Nunki',18.921,-26.3,2.05],['Alnair',22.137,-46.96,1.7],['',20.427,-56.74,1.9]],
 full(o){const {g,W,H,P,t,c}=o,u=W/396,cx=W/2,cy=H*.338,R=W*.42,rad=Math.PI/180;g.fillStyle='#0b1030';g.fillRect(0,0,W,H);
  const G=g.createRadialGradient(cx,cy,0,cx,cy,R*1.3);G.addColorStop(0,'#34479c');G.addColorStop(.7,'#1a2560');G.addColorStop(1,'#0b1030');g.fillStyle=G;g.fillRect(0,0,W,H);
  const J=(new Date(c.at)-Date.UTC(2000,0,1,12))/864e5+t/360,ls=(280.46062+360.98564737*J+c.lng)%360,pr=(ra,de)=>{const h=(ls-ra*15)*rad,D=de*rad,F=c.lat*rad,al=Math.asin(Math.sin(F)*Math.sin(D)+Math.cos(F)*Math.cos(D)*Math.cos(h)),x=-Math.cos(D)*Math.sin(h),y=Math.sin(D)*Math.cos(F)-Math.cos(D)*Math.cos(h)*Math.sin(F),l=Math.hypot(x,y)||1,r=R*Math.tan((Math.PI/2-al)/2);return al>0&&[cx-x/l*r,cy-y/l*r,al/rad]};
  g.strokeStyle='rgba(224,184,90,.3)';g.lineWidth=.8*u;for(const al of [30,60]){g.beginPath();g.arc(cx,cy,R*Math.tan((90-al)/2*rad),0,TAU);g.stroke()}
  g.save();g.beginPath();g.arc(cx,cy,R,0,TAU);g.clip();for(let h=0;h<24;h+=2){g.beginPath();let on=0;for(let d=-60;d<=86;d+=4){const p=pr(h,d);if(!p){on=0;continue}on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=1}g.strokeStyle='rgba(150,170,240,.17)';g.stroke()}
  for(let i=0;i<170;i++){const p=pr(rnd(i,1)*24,Math.asin(rnd(i,2)*1.9-.92)/rad);if(p){g.fillStyle=`rgba(244,238,215,${.2+.4*rnd(i,3)})`;g.beginPath();g.arc(p[0],p[1],(.5+.6*rnd(i,4))*u,0,TAU);g.fill()}}
  g.restore();
  const E=even(P,360),sp=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<16;i++){const a=i*TAU/16-Math.PI/2,q=i%2?r*.42:i%4?r*.72:r*1.25;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()};
  g.font=`500 ${8.6*u}px "DM Sans"`;g.textAlign='center';for(const [n,ra,de,mg] of this.stars){const p=pr(ra,de);if(!p)continue;const r=(5.8-mg*1.25)*u;sp(p[0],p[1],Math.max(1.6*u,r),'#fff8e0');if(n&&p[2]>7&&near(E,p[0],p[1]+10*u)[0]>13*u){g.fillStyle='rgba(214,222,255,.92)';g.fillText(n,p[0],p[1]+r+10*u)}}
  /* ring with degree ticks */
  g.strokeStyle='#e0b85a';g.lineWidth=1.6*u;for(const k of [1,1.055]){g.beginPath();g.arc(cx,cy,R*k,0,TAU);g.stroke()}g.lineWidth=1*u;for(let i=0;i<72;i++){const a=i*TAU/72,k=i%6?1.03:1.055;g.beginPath();g.moveTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.lineTo(cx+Math.cos(a)*R*k,cy+Math.sin(a)*R*k);g.stroke()}
  /* the constellation: turning points become stars, lettered by how sharp they are */
  const n=E.length,cv=E.map((e,i)=>{const a=E[(i+n-7)%n],b=E[(i+7)%n];return Math.abs(a.tx*b.ty-a.ty*b.tx)+(a.tx*b.tx+a.ty*b.ty<0?1:0)}),pk=[];cv.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).forEach(([v,i])=>{if(v>.32&&pk.every(p=>Math.min(Math.abs(p-i),n-Math.abs(p-i))>9))pk.push(i)});
  g.strokeStyle='rgba(224,184,90,.38)';g.lineWidth=7*u;g.lineJoin='round';g.beginPath();E.forEach((e,i)=>i?g.lineTo(e.x,e.y):g.moveTo(e.x,e.y));g.closePath();g.stroke();
  const so=[...pk].sort((a,b)=>a-b);g.strokeStyle='#ffd978';g.lineWidth=1.8*u;g.beginPath();E.forEach((e,i)=>i?g.lineTo(e.x,e.y):g.moveTo(e.x,e.y));g.closePath();g.stroke();
  pk.forEach((i,k)=>{const e=E[i],r=Math.max(4,9-k*.45)*u;g.save();g.shadowColor='#ffd978';g.shadowBlur=10*u;sp(e.x,e.y,r,'#fff1c0');g.restore();if(k<8){const dx=e.x-cx,dy=e.y-cy,l=Math.hypot(dx,dy)||1;g.fillStyle='#ffd978';g.font=`italic 700 ${11*u}px "Newsreader",Georgia,serif`;g.fillText('αβγδεζηθ'[k],e.x+dx/l*14*u,e.y+dy/l*13*u+4*u)}})}}
};

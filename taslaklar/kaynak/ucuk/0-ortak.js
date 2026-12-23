/* Shared drawing kit. Everything below works on a 396-wide card. */
const kit=(o,n=400)=>{const u=o.W/396,g=o.g,h=o.H/u,E=even(o.P,n).map(e=>({...e,x:e.x/u,y:e.y/u}));E.len=E.reduce((s,e,i)=>s+Math.hypot(E[(i+1)%n].x-e.x,E[(i+1)%n].y-e.y),0);g.scale(u,u);return{o,g,h,E,n,t:o.t,c:o.c,pj:(x,y)=>{const p=o.pj(x,y);return{x:p.x/u,y:p.y/u}}}};
const paint=(K,key,fn)=>{const d=K.g.getTransform().a,L=layer(K.o,key,Math.round(396*d),Math.round(K.h*d),q=>{q.scale(d,d);fn(q)});K.g.drawImage(L,0,0,396,K.h)};
const trace=(g,E)=>{g.beginPath();E.forEach((e,i)=>i?g.lineTo(e.x,e.y):g.moveTo(e.x,e.y));g.closePath()};
const rope=(g,E,w,col,dash)=>{g.save();g.lineJoin=g.lineCap='round';g.lineWidth=w;g.strokeStyle=col;if(dash)g.setLineDash(dash);trace(g,E);g.stroke();g.restore()};
const lin=(g,x0,y0,x1,y1,s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach(([a,b])=>q.addColorStop(a,b));return q};
const rad=(g,x,y,r0,r1,s)=>{const q=g.createRadialGradient(x,y,r0,x,y,r1);s.forEach(([a,b])=>q.addColorStop(a,b));return q};
const svg=(g,d,fill,x=0,y=0,k=1,rot=0)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(k,Math.abs(k));g.fillStyle=fill;g.fill(new Path2D(d));g.restore()};
const fig=(g,n,x,y,w,fill,rot=0,flip=1)=>{const f=FIG[n],k=w/f.s;g.save();g.translate(x,y);g.rotate(rot);g.scale(k*flip,f.y?-k:k);g.translate(-f.s/2,f.y?-f.s*.38:-f.s/2);g.fillStyle=fill;for(const [d,e] of f.p)g.fill(new Path2D(d),e?'evenodd':'nonzero');g.restore()};
/* Sharpest places on the track, well apart. */
const peaks=(E,min,gap)=>{const n=E.length,v=E.map((e,i)=>{const a=E[(i+n-6)%n],b=E[(i+6)%n];return[Math.abs(a.tx*b.ty-a.ty*b.tx)+(a.tx*b.tx+a.ty*b.ty<0?1:0),i]}).sort((a,b)=>b[0]-a[0]),o=[];for(const [k,i] of v)if(k>min&&o.every(j=>Math.min(Math.abs(i-j),n-Math.abs(i-j))>gap))o.push(i);return o};
const outward=E=>{const cx=E.reduce((s,e)=>s+e.x,0)/E.length,cy=E.reduce((s,e)=>s+e.y,0)/E.length;return e=>{const s=(e.x-cx)*-e.ty+(e.y-cy)*e.tx>0?1:-1;return[-e.ty*s,e.tx*s]}};
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};

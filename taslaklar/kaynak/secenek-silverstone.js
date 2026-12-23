/* Five Silverstone ideas. Runs inside the wild theme set, so it can use its drawing kit. */
const circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()},poly=(g,p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};
const RWB=['#d8202f','#ffffff','#2450b8'];
Object.assign(THEMES,{

/* 1. Air display: the lap drawn in red, white and blue smoke over the old airfield. */
ss1:{cls:'s-hava',title:'<b>Silverstone</b>',sub:()=>'Eski savaş havaalanı, 5,891 km, 18 viraj',flat:1,fit:1,tilt:1,box:[.13,.19,.74,.2],ground:'#14284f',ink:'#fff',
 full(o){const K=kit(o,300),{g,h,E,n,t}=K,B=h*.545,S=h*.425;
  paint(K,'hava',q=>{q.fillStyle=lin(q,0,0,0,S,[[0,'#1d69bd'],[.6,'#63aee6'],[1,'#d8eefa']]);q.fillRect(0,0,396,S+2);
   const cloud=(x,y,k)=>{for(const [c,d] of [['rgba(120,160,205,.35)',5],['#fff',0]])for(const [a,b,r] of [[-34,0,15],[-14,-10,21],[12,-7,24],[36,1,16],[0,4,20]])circ(q,x+a*k,y+(b+d)*k,r*k,c);};q.globalAlpha=.9;cloud(66,S-26,.7);cloud(336,S-44,.8);cloud(214,104,.42);q.globalAlpha=1;
   q.fillStyle='#5f9a3c';q.fillRect(0,S,396,B-S);
   /* patchwork of fields running to a vanishing point */
   const ys=[S,S+8,S+19,S+35,S+58,B+10],vx=(k,y)=>198+(k-5)*78*(y-S+22)/80;for(let r=0;r<5;r++)for(let k=0;k<10;k++){poly(q,[[vx(k,ys[r]),ys[r]],[vx(k+1,ys[r]),ys[r]],[vx(k+1,ys[r+1]),ys[r+1]],[vx(k,ys[r+1]),ys[r+1]]],pick(['#5f9a3c','#7db04a','#4c8636','#a9bf55','#e3cf4e','#6da544'],rnd(r+2,k+1)));q.strokeStyle='#2f5a26';q.lineWidth=.5+r*.45;q.stroke()}
   /* wartime runways: a triangle of concrete */
   const R=[[96,S+14],[318,S+20],[190,B-3]];for(const [a,b] of [[0,1],[1,2],[2,0]]){const [p,z]=[R[a],R[b]],l=Math.hypot(z[0]-p[0],z[1]-p[1]),ux=(z[0]-p[0])/l*16,uy=(z[1]-p[1])/l*16;q.strokeStyle='#c9c7bf';q.lineWidth=9;q.beginPath();q.moveTo(p[0]-ux,p[1]-uy);q.lineTo(z[0]+ux,z[1]+uy);q.stroke();q.strokeStyle='#fff';q.lineWidth=1.1;q.setLineDash([7,6]);q.stroke();q.setLineDash([])}
   for(let i=0;i<26;i++){const x=rnd(i,4)*396,y=S+6+rnd(i,5)*34;circ(q,x,y,2+(y-S)*.07,'#2c5524')}
   /* hangars and the control tower */
   for(const [x,k] of [[36,1],[78,.82]]){q.fillStyle='#41574a';q.beginPath();q.ellipse(x,B-24,25*k,21*k,0,Math.PI,0);q.fill();q.fillStyle='#1e2b25';q.fillRect(x-14*k,B-24-12*k,28*k,12*k);q.strokeStyle='#6d8576';q.lineWidth=1.2;for(let j=-1;j<2;j++){q.beginPath();q.moveTo(x+j*9*k,B-24-12*k);q.lineTo(x+j*9*k,B-24);q.stroke()}}
   q.fillStyle='#f1ecdd';q.fillRect(318,B-56,52,38);q.fillStyle='#d5cdb8';q.fillRect(358,B-56,12,38);q.fillStyle='#f1ecdd';q.fillRect(328,B-73,32,18);q.fillStyle='#2b4a68';q.fillRect(330,B-70,28,9);for(let j=0;j<3;j++)q.fillRect(323+j*12,B-46,8,9);q.fillStyle='#24344a';q.fillRect(314,B-58,60,3);q.fillRect(325,B-75,38,3);
   q.fillStyle='#14284f';q.fillRect(0,B,396,h);q.fillStyle='#fff';q.fillRect(0,B,396,3);q.fillStyle='#d8202f';q.fillRect(0,B+3,396,3)});
  /* windsock */
  const w=Math.sin(t/7)*3;g.strokeStyle='#e9e9e9';g.lineWidth=2;g.beginPath();g.moveTo(292,B-18);g.lineTo(292,B-60);g.stroke();for(let j=0;j<4;j++)poly(g,[[292-j*7,B-60+j*1.2+w*j*.3],[285-j*7,B-59+j*1.2+w*(j+1)*.3],[285-j*7,B-50-j*.4+w*(j+1)*.3],[292-j*7,B-49-j*.4+w*j*.3]],j%2?'#fff':'#ff6a1f');
  /* smoke: fresh behind the jets, wide and thin where it is old */
  const head=t?Math.floor(t*1.6)%n:26;for(const pass of [0,1])for(let k=0;k<3;k++){g.fillStyle=pass?RWB[k]:css(mix(rgb(RWB[k]),[60,90,140],.35));for(let i=0;i<n;i++){const age=((head-i)%n+n)%n/n,e=E[i],r=2.7+age*1+rnd(i,k)*.7,d=(k-1)*(5.2+age*1);g.globalAlpha=pass?.92-age*.4:.3;g.beginPath();g.arc(e.x-e.ty*d+(rnd(i,k+3)-.5)*2*age,e.y+e.tx*d+(pass?0:2.6),r,0,TAU);g.fill()}}g.globalAlpha=1;
  const e=E[head],a=Math.atan2(e.ty,e.tx),jet=new Path2D('M13 0L5-1.8L1-2.2L-5-9L-8-9L-5.5-2.2L-9-2L-12-5H-14L-12.6 0L-14 5H-12L-9 2L-5.5 2.2L-8 9H-5L1 2.2L5 1.8Z');g.save();g.translate(e.x,e.y);g.rotate(a);for(const [x,y] of [[16,0],[0,-16],[0,16],[-16,-32],[-16,32]]){g.save();g.translate(x,y);g.scale(1.15,1.15);g.fillStyle='rgba(10,30,70,.25)';g.translate(1.5,3);g.fill(jet);g.translate(-1.5,-3);g.fillStyle='#d3121f';g.fill(jet);g.strokeStyle='#fff';g.lineWidth=1.1;g.beginPath();g.moveTo(-9,0);g.lineTo(7,0);g.stroke();g.restore()}g.restore()}},

/* 2. 13 May 1950: a worn programme cover from the first championship race. */
ss2:{cls:'s-1950',title:'<b>Silverstone</b>',sub:()=>'13 Mayıs 1950: ilk Dünya Şampiyonası yarışı',flat:1,fit:1,tilt:1,box:[.14,.2,.72,.21],ground:'#ecdfc0',ink:'#24382f',
 full(o){const K=kit(o,300),{g,h,E,n,t}=K,B=h*.545;
  paint(K,'1950',q=>{q.fillStyle='#ecdfc0';q.fillRect(0,0,396,h);q.fillStyle='#6f8f56';q.fillRect(0,0,396,B);for(let i=-3;i<12;i++)poly(q,[[i*52,0],[i*52+26,0],[i*52-94,B],[i*52-120,B]],'rgba(255,250,200,.1)');
   q.fillStyle='#ecdfc0';q.beginPath();q.moveTo(0,0);q.lineTo(172,0);q.lineTo(150,88);q.lineTo(0,88);q.fill();q.strokeStyle='#b8322a';q.lineWidth=3;q.beginPath();q.moveTo(178,-2);q.lineTo(155,93);q.lineTo(-2,93);q.stroke();
   for(let i=0;i<34;i++){const x=rnd(i,1)*396,y=100+rnd(i,2)*(B-150);if(E.every(e=>Math.hypot(e.x-x,e.y-y)>19)){circ(q,x+2,y+3,6,'rgba(30,50,25,.4)');circ(q,x,y,6,'#3f6240');circ(q,x-1.6,y-1.8,3,'#587d50')}}
   rope(q,E,17,'rgba(35,50,30,.35)');rope(q,E,14.5,'#f6ecd2');rope(q,E,11.5,'#55524b');rope(q,E,1,'rgba(246,236,210,.8)',[5,6]);
   /* straw bales on the outside of the corners */
   const out=outward(E);let last=-9;E.forEach((e,i)=>{const a=E[(i+n-7)%n],b=E[(i+7)%n];if(Math.abs(a.tx*b.ty-a.ty*b.tx)<.42||i-last<4)return;last=i;const [x,y]=out(e);q.save();q.translate(e.x+x*13,e.y+y*13);q.rotate(Math.atan2(e.ty,e.tx));q.fillStyle='rgba(30,40,20,.4)';q.fillRect(-4.6,-1.6,10,6);q.fillStyle='#e2b545';q.fillRect(-5,-3,10,6);q.strokeStyle='#9a6d1c';q.lineWidth=.9;q.strokeRect(-5,-3,10,6);q.beginPath();q.moveTo(-1.7,-3);q.lineTo(-1.7,3);q.moveTo(1.7,-3);q.lineTo(1.7,3);q.stroke();q.restore()});
   /* the crowd, in hats */
   const y0=B-42;q.fillStyle='#3a2f28';q.fillRect(0,y0,396,42);for(let r=0;r<4;r++)for(let i=0;i<41;i++){const x=i*10+(r%2)*5-4+rnd(i,r)*2,y=y0+8+r*10;circ(q,x,y,3.4,'#e6bd96');q.fillStyle=pick(['#24382f','#8d7a5b','#1f2f4f','#b8322a','#ecdfc0','#5b4a3a'],rnd(i,r+7));q.fillRect(x-5,y-2.6,10,1.6);q.fillRect(x-3,y-5.8,6,3.6);q.fillRect(x-4.4,y+3.4,8.8,6)}
   q.fillStyle='#f6ecd2';q.fillRect(0,y0-5,396,5);for(let i=0;i<25;i++)poly(q,[[i*16,y0-1],[i*16+16,y0-1],[i*16+8,y0+9]],['#b8322a','#f6ecd2','#1f3a6b'][i%3]);q.fillStyle='#b8322a';q.fillRect(0,B-2,396,4)});
  /* two reds in front, one green chasing */
  [[24,'#c0281f'],[9,'#c0281f'],[-10,'#1f4a34'],[130,'#c0281f'],[210,'#24508f']].forEach(([d,c],i)=>{const e=E[((Math.floor(d+t*1.1*(1-i*.012))%n)+n)%n];g.save();g.translate(e.x,e.y);g.rotate(Math.atan2(e.ty,e.tx));g.fillStyle='#1b1714';for(const x of [-6.5,5.5])for(const y of [-6.4,3.6])g.fillRect(x-2.6,y,5.2,2.8);g.fillStyle=c;g.strokeStyle='#2a1512';g.lineWidth=.7;g.beginPath();g.moveTo(11,-2);g.quadraticCurveTo(0,-5,-12,0);g.quadraticCurveTo(0,5,11,2);g.closePath();g.fill();g.stroke();circ(g,-3,0,2.1,'#f1d9b5');g.restore()});
  paint(K,'eskime',q=>{for(let i=0;i<900;i++){q.fillStyle=i%3?'rgba(90,60,20,.1)':'rgba(255,250,230,.2)';q.fillRect(rnd(i,1)*396,rnd(i,2)*h,1.4,1.4)}for(const [x,y,w,z] of [[0,h*.5,396,1],[197,0,1,h]]){q.fillStyle='rgba(255,250,235,.4)';q.fillRect(x,y,w,z);q.fillStyle='rgba(80,55,20,.2)';q.fillRect(x+(w===1),y+(z===1),w,z)}
   q.save();q.translate(330,h*.625);q.strokeStyle='rgba(110,65,20,.28)';q.lineWidth=3;q.beginPath();q.arc(0,0,33,.3,5.6);q.stroke();q.lineWidth=1;q.beginPath();q.arc(1,1,29,1,6);q.stroke();q.restore();q.fillStyle=rad(q,198,h/2,h*.35,h*.68,[[0,'rgba(100,65,20,0)'],[1,'rgba(100,65,20,.34)']]);q.fillRect(0,0,396,h)})}},

/* 3. Five o'clock tea: the lap poured in milk. */
ss3:{cls:'s-cay',title:'<b>Silverstone</b>',sub:()=>'Beş çayı, 52 tur, 5,891 km',flat:1,fit:1,tilt:1,box:[.31,.215,.38,.215],ground:'#fbf4e6',ink:'#3a2016',
 full(o){const K=kit(o,300),{g,h,E,n,t}=K,B=h*.545,X=198,Y=h*.322;
  paint(K,'cay',q=>{q.fillStyle='#fbf4e6';q.fillRect(0,0,396,h);for(let i=0;i<14;i++){q.fillStyle='rgba(74,126,178,.24)';q.fillRect(i*30,0,15,B);if(i*30<B)q.fillRect(0,i*30,396,Math.min(15,B-i*30))}
   q.fillStyle='rgba(251,244,230,.8)';q.fillRect(0,0,142,88);
   q.fillStyle=rad(q,X+6,Y+12,100,160,[[0,'rgba(50,40,60,.5)'],[1,'rgba(50,40,60,0)']]);q.fillRect(0,0,396,B);
   /* saucer with a painted rim */
   circ(q,X,Y,140,'#fffdf8');q.strokeStyle='#1d4f9c';q.lineWidth=3;q.beginPath();q.arc(X,Y,134,0,TAU);q.stroke();q.lineWidth=1;q.beginPath();q.arc(X,Y,118,0,TAU);q.stroke();for(let i=0;i<20;i++){const a=i*TAU/20;q.save();q.translate(X+126*Math.cos(a),Y+126*Math.sin(a));q.rotate(a+Math.PI/2);if(i%2)for(let k=0;k<5;k++){q.rotate(TAU/5);circ(q,0,-3.2,2.5,'#d8405a')}else{q.fillStyle='#3d7d55';q.beginPath();q.ellipse(-4,0,5,2.2,.4,0,TAU);q.ellipse(4,0,5,2.2,-.4,0,TAU);q.fill()}if(i%2)circ(q,0,0,1.8,'#ffd45c');q.restore()}
   /* handle, cup, tea */
   q.strokeStyle='#d9d2c4';q.lineWidth=17;q.beginPath();q.arc(X+111,Y+42,19,-1.9,2.5);q.stroke();q.strokeStyle='#fffdf8';q.lineWidth=13;q.stroke();circ(q,X+3,Y+6,112,'rgba(40,40,70,.28)');circ(q,X,Y,110,'#fffdf8');q.strokeStyle='#d4a53a';q.lineWidth=2.4;q.beginPath();q.arc(X,Y,108,0,TAU);q.stroke();circ(q,X,Y,101,'#e2d9c8');circ(q,X,Y+3,98,rad(q,X-20,Y-24,10,118,[[0,'#d98a3e'],[.6,'#b5602a'],[1,'#6f3216']]));
   /* biscuits and sugar */
   for(const [x,y] of [[44,B-34],[84,B-20]]){circ(q,x+2,y+5,31,'rgba(50,40,60,.3)');for(let k=0;k<28;k++)circ(q,x+29*Math.cos(k*TAU/28),y+29*Math.sin(k*TAU/28),3.4,'#c98a3f');circ(q,x,y,29.5,'#dda257');q.strokeStyle='#b97a32';q.lineWidth=1.2;q.beginPath();q.arc(x,y,23,0,TAU);q.stroke();for(let k=0;k<13;k++)circ(q,x+(k%5-2)*8,y+(Math.floor(k/5)-1)*10+(k%2)*3,1.4,'#a5661f')}
   for(const [x,y,r] of [[346,B-30,.3],[368,B-22,-.25]]){q.save();q.translate(x,y);q.rotate(r);q.fillStyle='rgba(50,40,60,.3)';q.fillRect(-9,-6,22,22);q.fillStyle='#fff';q.fillRect(-11,-11,22,22);q.fillStyle='#e6e1d8';q.fillRect(-11,7,22,4);for(let k=0;k<14;k++){q.fillStyle='#d8d2c6';q.fillRect(-9+rnd(k,1)*18,-9+rnd(k,2)*15,1.2,1.2)}q.restore()}
   q.fillStyle='#fbf4e6';q.fillRect(0,B,396,h);for(let i=0;i<20;i++){circ(q,10+i*20,B,10,'#fbf4e6');circ(q,10+i*20,B+1,3,'#8fb2d4')}});
  /* the milk: a feathered line that swirls while hovered */
  const F=t?E.map((e,i)=>{const w=Math.sin(i*.19+t/9)*1.5*Math.min(1,t/20);return{...e,x:e.x-e.ty*w,y:e.y+e.tx*w}}):E;g.save();g.beginPath();g.arc(X,Y+3,97,0,TAU);g.clip();g.globalAlpha=.32;rope(g,F,20,'#f0c48c');g.globalAlpha=1;rope(g,F,12.5,'#eebf88');rope(g,F,9.4,'#fff6e6');rope(g,F,1.4,'rgba(222,170,112,.7)');
  g.strokeStyle='rgba(255,240,215,.4)';g.lineWidth=2;for(const [r,a] of [[90,2.6],[84,5.6]]){g.beginPath();g.arc(X,Y+3,r,a+t/90,a+t/90+1);g.stroke()}g.restore();for(let i=0;i<7;i++)circ(g,X-78+rnd(i,1)*26,Y+38+rnd(i,2)*22,1.4+rnd(i,3)*2.2,'rgba(255,225,180,.55)');
  /* steam */
  g.lineCap='round';for(let k=0;k<3;k++)for(let j=0;j<16;j++){const p=(j/16+t/110)%1,x=X-36+k*36+Math.sin(p*8+k*2+t/16)*8,y=Y-46-p*110;circ(g,x,y,5+p*10,`rgba(255,255,255,${.13*Math.sin(p*Math.PI)*(t?1.5:1)})`)}}},

/* 4. English summer: the lap drawn with a finger on a misted window. */
ss4:{cls:'s-yagmur',title:'<b>Silverstone</b>',sub:()=>'İngiliz yazı: 5,891 km, yine yağmur',flat:1,fit:1,tilt:1,box:[.13,.19,.74,.245],ground:'#17252b',ink:'#fff',
 full(o){const K=kit(o,300),{g,h,E,n,t}=K,B=h*.56,d=g.getTransform().a;
  /* grandstand lights and umbrellas, out of focus */
  const view=layer(o,'manzara',Math.round(396*d),Math.round(h*d),q=>{q.scale(d,d);q.fillStyle=lin(q,0,0,0,h,[[0,'#1b2f3d'],[.3,'#3f5a63'],[.45,'#1f3a34'],[.6,'#12211f'],[1,'#0b1417']]);q.fillRect(0,0,396,h);q.filter=`blur(${3*d}px)`;q.fillStyle='#0f1d22';q.fillRect(0,h*.27,396,14);for(let i=0;i<9;i++)q.fillRect(i*48+4,h*.27,4,70);
   for(let i=0;i<30;i++)circ(q,rnd(i,1)*396,h*(.1+.15*rnd(i,2)),5+rnd(i,3)*11,css(rgb(pick(['#ffd98a','#fff2c9','#ffb04a','#9fd6ff'],rnd(i,4))),.75));for(let i=0;i<22;i++)circ(q,rnd(i,5)*396,h*(.3+.08*rnd(i,6)),4+rnd(i,7)*8,css(rgb(pick(['#ff4a3a','#ffd98a','#4ad0ff','#ff4a3a','#7dffb0'],rnd(i,8))),.85));
   for(let i=0;i<9;i++){const x=i*50-4+rnd(i,9)*14,y=h*(.47+.05*rnd(i,10)),r=30+rnd(i,11)*8;q.fillStyle=['#d8202f','#2450b8','#f2f2f2','#f0b429','#0f7a4a'][i%5];q.beginPath();q.arc(x,y,r,Math.PI,0);q.fill();q.fillRect(x-1,y,2,34);circ(q,x,y+22,11,'#15201f');q.fillRect(x-14,y+30,28,60)}q.filter='none'});
  g.drawImage(view,0,0,396,h);
  paint(K,'bugu',q=>{q.fillStyle=lin(q,0,0,0,h,[[0,'rgba(120,142,150,.5)'],[.2,'rgba(196,212,216,.66)'],[.5,'rgba(186,204,208,.62)'],[.62,'rgba(80,102,110,.55)'],[1,'rgba(20,34,40,.75)']]);q.fillRect(0,0,396,h);for(let i=0;i<1500;i++){q.fillStyle=`rgba(255,255,255,${.1+.2*rnd(i,3)})`;q.fillRect(rnd(i,1)*396,rnd(i,2)*h,1.1,1.1)}});
  /* wiped line and the drips under it */
  const low=E.filter((e,i)=>[4,9].every(k=>E[(i+k)%n].y<=e.y&&E[(i+n-k)%n].y<=e.y)).filter((e,i,a)=>!i||Math.abs(e.x-a[i-1].x)>9),drips=low.concat([38,97,171,226].map(i=>E[i])).map((e,i)=>({x:e.x+2*rnd(i,1),y:e.y+3,l:18+62*rnd(i,2)}));
  paint(K,'rim',q=>{rope(q,E,16,'rgba(255,255,255,.5)')});
  paint(K,'silinen',q=>{rope(q,E,13,'#000');q.lineCap='round';q.strokeStyle='#000';q.lineWidth=2.8;for(const p of drips){q.beginPath();q.moveTo(p.x,p.y);q.lineTo(p.x,p.y+p.l);q.stroke()}q.globalCompositeOperation='source-in';q.drawImage(view,0,0,396,h);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(6,18,24,.42)';q.fillRect(0,0,396,h)});
  const drop=(x,y,r)=>{g.fillStyle='rgba(16,32,40,.55)';g.beginPath();g.ellipse(x,y,r,r*1.25,0,0,TAU);g.fill();g.fillStyle='rgba(225,240,245,.55)';g.beginPath();g.ellipse(x,y+r*.55,r*.7,r*.42,0,0,TAU);g.fill();circ(g,x-r*.3,y-r*.5,r*.26,'#fff')};
  for(const [i,p] of drips.entries())drop(p.x,p.y+p.l+(t?(t*(.4+rnd(i,4)))%60:0),2.9);
  for(let i=0;i<95;i++)drop(rnd(i,11)*396,rnd(i,12)*h*.97,.9+rnd(i,13)**3*4);
  for(let i=0;i<13;i++){const x=rnd(i,21)*396,sp=2+3*rnd(i,22),y=(rnd(i,23)*h+t*sp)%(h+80)-40,L=t?46:26;g.fillStyle=lin(g,0,y-L,0,y,[[0,'rgba(20,38,46,0)'],[1,'rgba(20,38,46,.42)']]);g.fillRect(x-1.5,y-L,3,L);drop(x+Math.sin(y/19)*1.2,y,3.6)}}},

/* 5. Side A: the lap cut into a record. */
ss5:{cls:'s-plak',title:'<b>Silverstone</b>',sub:()=>'A yüzü, 52 tur, 5,891 km',flat:1,fit:1,tilt:1,box:[.265,.215,.49,.235],ground:'#f3e8cf',ink:'#14224f',
 full(o){const K=kit(o,300),{g,h,E,n,t}=K,B=h*.56,X=202,Y=h*.332,R=132;
  paint(K,'plak',q=>{q.fillStyle='#f3e8cf';q.fillRect(0,0,396,h);q.save();q.beginPath();q.rect(0,0,396,B);q.clip();for(let i=0;i<32;i+=2)poly(q,[[X,Y],[X+600*Math.cos(i*TAU/32),Y+600*Math.sin(i*TAU/32)],[X+600*Math.cos((i+1)*TAU/32),Y+600*Math.sin((i+1)*TAU/32)]],'#eadbb6');circ(q,X,Y,160,'#1d3c86');circ(q,X,Y,151,'#fffaf0');circ(q,X,Y,142,'#c8202f');q.restore();circ(q,X+3,Y+6,R+1,'rgba(20,10,20,.4)');
   circ(q,X,Y,R,'#141317');for(let r=44;r<R-3;r+=2.3){q.strokeStyle=`rgba(255,255,255,${.035+.05*rnd(r)})`;q.lineWidth=.8;q.beginPath();q.arc(X,Y,r,0,TAU);q.stroke()}
   q.fillStyle='#14224f';for(let i=0;i<3;i++){q.fillStyle=['#c8202f','#fffaf0','#1d3c86'][i];q.fillRect(0,B-9+i*4,396,4)}});
  /* light sheen stays, the record turns */
  g.save();g.beginPath();g.arc(X,Y,R,0,TAU);g.clip();for(const a of [-.95,2.19]){const s=g.createConicGradient(a-.3,X,Y);s.addColorStop(0,'rgba(255,255,255,0)');s.addColorStop(.048,'rgba(255,255,255,.26)');s.addColorStop(.096,'rgba(255,255,255,0)');g.fillStyle=s;g.fillRect(X-R,Y-R,2*R,2*R)}g.restore();
  g.save();g.translate(X,Y);g.rotate(t*.045);g.translate(-X,-Y);for(const [w,c] of [[24,'#1b1a20'],[22.6,'#3a3842'],[21,'#17161b'],[17.4,'#403e49'],[15.8,'#17161b'],[12.2,'#4a4854'],[10.4,'#0e0d11']])rope(g,E,w,c);
  g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=5*g.getTransform().a;circ(g,X,Y,31,'#1d3c86');g.restore();circ(g,X,Y,23,'#fffaf0');circ(g,X,Y,14.5,'#c8202f');circ(g,X,Y,3.4,'#f3e8cf');
  rope(g,E,6.6,'#f3e8cf');rope(g,E,2.2,'#c8202f');g.restore();
  /* tone arm */
  const s=t?Math.sin(t/5)*.004:0;g.save();g.translate(366,Y-46);g.rotate(s);g.lineCap='round';g.strokeStyle='rgba(20,10,20,.35)';g.lineWidth=7;g.beginPath();g.moveTo(4,6);g.lineTo(-4,118);g.lineTo(-44,152);g.stroke();g.strokeStyle=lin(g,-6,0,8,0,[[0,'#8d93a3'],[.5,'#fff'],[1,'#8d93a3']]);g.lineWidth=5.5;g.lineJoin='round';g.beginPath();g.moveTo(0,0);g.lineTo(-8,112);g.lineTo(-46,144);g.stroke();circ(g,0,0,17,'#c9cedb');circ(g,0,0,11,'#6d7385');circ(g,0,0,4,'#eef1f7');g.translate(-46,144);g.rotate(2.44);g.fillStyle='#14224f';g.fillRect(-4,-7,24,14);g.fillStyle='#c8202f';g.fillRect(12,-7,4,14);g.restore()}}
});

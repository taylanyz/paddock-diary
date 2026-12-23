/* Five Jeddah ideas. The lap is long and very narrow in the middle, so its lines stay thin. */
Object.assign(THEMES,{

/* 1. Red Sea coral glowing at night. */
j1:{cls:'j-mercan',title:'<b>Jeddah</b><small>Corniche Circuit</small>',sub:()=>'6,175 km, 27 viraj',flat:1,fit:1,tilt:1,box:[.07,.225,.86,.245],ground:'#0b0a30',ink:'#ffe9f2',
 full(o){const K=kit(o,420),{g,h,E,n,t}=K,out=outward(E);
  const tree=(q,x,y,a,l,w,d,c,s)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;line(q,[[x,y],[x2,y2]],w,c);if(!d){circ(q,x2,y2,w*.75,s);return}for(const k of d>2?[-.5,.1,.6]:[-.42,.42])tree(q,x2,y2,a+k+(rnd(x2,y2)-.5)*.3,l*.74,w*.74,d-1,c,s)};
  paint(K,'resif',q=>{q.fillStyle=lin(q,0,0,0,h,[[0,'#0d2a6e'],[.3,'#141a5c'],[.6,'#120f40'],[1,'#080620']]);q.fillRect(0,0,396,h);
   /* moonlit surface */for(let i=0;i<26;i++)ell(q,rnd(i,1)*396,4+rnd(i,2)*26,14+rnd(i,3)*26,1.1,'rgba(150,200,255,.16)');
   /* torch beam */q.fillStyle=rad(q,328,298,4,380,[[0,'rgba(140,220,255,.5)'],[.5,'rgba(90,130,255,.16)'],[1,'rgba(90,130,255,0)']]);q.beginPath();q.moveTo(329,299);q.lineTo(-40,40);q.lineTo(-40,330);q.closePath();q.fill();
   for(let i=0;i<120;i++)circ(q,rnd(i,4)*396,60+rnd(i,5)*280,.4+rnd(i,6)*1,'rgba(190,230,255,.4)');
   /* reef bed */
   path(q,`M0 316Q40 296 84 312T176 318T268 314T340 322T396 306V${h}H0Z`,'#1c1650');
   const C=[['#ff4f8b','#ffd0e0'],['#3cf0c0','#dcfff4'],['#ff9d3c','#fff0c0'],['#b06bff','#f0dcff'],['#46b6ff','#dff4ff']];
   for(const [x,y,l,k] of [[22,326,13,0],[62,328,10,2],[104,330,11,1],[150,332,8,3],[196,333,10,4],[242,331,9,0],[288,332,10,2],[384,326,9,3]]){q.save();q.shadowColor=C[k][0];q.shadowBlur=8;tree(q,x,y,-1.57,l,4.6,3,C[k][0],C[k][1]);q.restore()}
   path(q,`M0 330Q60 318 120 332T250 334T396 326V${h}H0Z`,'#110d38');
   for(const [x,y,r,c] of [[40,336,13,'#ff6fae'],[128,338,11,'#2fd8b0'],[222,339,12,'#ffb04a'],[356,336,12,'#8f7bff']]){path(q,`M${x-r} ${y}A${r} ${r*.9} 0 0 1 ${x+r} ${y}Z`,c);for(let i=0;i<4;i++)path(q,`M${x-r+4+i*2} ${y-2-i*2}q${r-6-i*1.5} ${-5} ${2*r-8-i*4} 0`,'','rgba(20,8,50,.4)',1.1)}
   /* the lap: living coral */
   q.save();q.shadowColor='#ff3d87';q.shadowBlur=20;rope(q,E,6,'#ff3d87');q.restore();
   walk(E,58).forEach((e,i)=>{const [x,y]=out(e),a=Math.atan2(y,x)+(rnd(i,3)-.5)*.8;tree(q,e.x,e.y,a,4+rnd(i,4)*4.5,2.7,rnd(i,5)>.45?2:1,'#ff5f9b','#ffe3ec')});
   rope(q,E,7.4,'#d6246c');rope(q,E,5.6,'#ff74a8');for(let i=0;i<n*2;i++){const e=E[i%n],d=(rnd(i,8)-.5)*4.4;circ(q,e.x-e.ty*d,e.y+e.tx*d,.8,i%3?'#ffd4e2':'#fff6c9')}
   /* diver with the torch */
   at(q,334,293,.9,-.35,q=>{line(q,[[8,4],[22,9]],7,'#0a0820');line(q,[[22,9],[34,6]],4,'#0a0820');line(q,[[22,9],[33,14]],4,'#0a0820');path(q,'M33 3L45 1L43 9Z','#2fd8b0');path(q,'M32 12L43 17L38 21Z','#2fd8b0');line(q,[[10,0],[20,3]],6,'#ffb03a');circ(q,3,1,5,'#0a0820');path(q,'M-2 -1L4 -3L4 2L-2 3Z','#8fe8ff');line(q,[[8,5],[-3,14],[-10,13]],3.4,'#0a0820');line(q,[[-13,13],[-8,13]],4,'#ffd23f')})});
  /* anemone fish and butterfly fish */
  const clown=(x,y,s)=>at(g,x,y,s,0,g=>{path(g,'M-10 0Q-4 -8 6 -5Q11 -2 11 0Q11 2 6 5Q-4 8 -10 0ZM-8 0L-16 -5Q-14 0 -16 5Z','#ff7a1c');path(g,'M3 -5.7Q6 0 3 5.7L.6 6Q3.4 0 .6 -6Z','#fff');path(g,'M-5 -4Q-3 0 -5 4L-7 2.6V-2.6Z','#fff');circ(g,7.6,-1,1.2,'#111')}),angel=(x,y,s)=>at(g,x,y,s,0,g=>{path(g,'M-8 0Q-6 -10 2 -10Q10 -5 12 0Q10 5 2 10Q-6 10 -8 0ZM-7 0L-13 -4V4Z','#ffd91f');line(g,[[1,-9],[1,9]],1.6,'#1b2a8a');line(g,[[7,-5],[7,5]],1.8,'#1b2a8a');circ(g,8.6,-1,1,'#111')});
  const m=t?t*.5:0;clown((64+m)%430-14,150+Math.sin(m*.05)*4,1);clown((44+m)%430-14,163+Math.sin(m*.05+1)*4,.7);angel(396-((132+m*.8)%430),266,-1);angel(396-((110+m*.8)%430),280,-.75);angel(396-((150+m*.8)%430),284,-.7);
  at(g,232,104+(t?Math.sin(t*.05)*4:0),1,0,g=>{path(g,'M-13 0C-13 -17 13 -17 13 0Q8 3.4 4.3 0Q0 3.4 -4.3 0Q-8 3.4 -13 0Z','rgba(175,150,255,.75)','rgba(235,225,255,.9)',1);for(let i=-2;i<3;i++){g.strokeStyle='rgba(205,190,255,.7)';g.lineWidth=1.2;g.beginPath();for(let k=0;k<=8;k++){const x=i*4.4+Math.sin(k*.8+i+t*.1)*2.2,y=1+k*3.4;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}});
  if(t)for(let j=0;j<40;j++){const e=E[(Math.floor(t*2)-j+n*9)%n];circ(g,e.x,e.y,3.4*(1-j/40),'rgba(255,250,210,.5)')}}},

/* 2. Roshan: a carved window of the old town, lit from inside. */
j2:{cls:'j-rosan',title:'<b>Jeddah</b><small>Corniche Circuit</small>',sub:()=>'6,175 km, 27 viraj',flat:1,fit:1,tilt:1,box:[.12,.265,.76,.2],ground:'#eadfc9',ink:'#3a2012',
 full(o){const K=kit(o,420),{g,h,E,n,t}=K,x0=20,x1=376,y0=134,y1=306,W1='#5a2c13',W2='#8a4a22',W3='#b4703a';
  paint(K,'duvar',q=>{q.fillStyle=lin(q,0,0,0,h,[[0,'#f3ead8'],[1,'#dfd0b4']]);q.fillRect(0,0,396,h);
   /* coral stone blocks */
   for(let r=0;r<24;r++){let x=-rnd(r,1)*40;for(let k=0;x<396;k++){const w=34+rnd(r,k+2)*34;q.fillStyle=pick(['rgba(255,252,240,.5)','rgba(196,172,132,.22)','rgba(170,140,100,.14)','rgba(255,255,255,.15)'],rnd(r,k+9));q.fillRect(x+1,r*27+1,w-2,25);x+=w}}
   for(let i=0;i<700;i++)circ(q,rnd(i,1)*396,rnd(i,2)*h,.4+rnd(i,3)*1.1,'rgba(120,90,55,.16)');
   /* glow behind the lattice */
   q.save();q.shadowColor='rgba(60,30,10,.55)';q.shadowBlur=16;q.shadowOffsetY=8;q.fillStyle=W1;q.fillRect(x0-8,y0-26,x1-x0+16,y1-y0+48);q.restore()});
  /* light inside; somebody walks past with a lamp */
  const lx=198+(t?Math.sin(t*.02)*130:0);g.fillStyle=rad(g,lx,222,10,240,[[0,'#ffe9a6'],[.35,'#ffb84a'],[.75,'#c4611d'],[1,'#7a3212']]);g.fillRect(x0,y0,x1-x0,y1-y0);
  paint(K,'kafes',q=>{q.save();q.beginPath();q.rect(x0,y0,x1-x0,y1-y0);q.clip();
   /* turned-wood lattice */
   const s=11;q.strokeStyle='#4a230f';q.lineWidth=2.3;for(let k=-20;k<60;k++){q.beginPath();q.moveTo(x0+k*s,y0);q.lineTo(x0+k*s+(y1-y0),y1);q.moveTo(x0+k*s,y1);q.lineTo(x0+k*s+(y1-y0),y0);q.stroke()}
   for(let r=0;r*s/2<y1-y0+s;r++)for(let k=0;k<36;k++){const x=x0+k*s+(r%2?s/2:0),y=y0+r*s/2;circ(q,x,y,2.6,'#6b3517');circ(q,x-.7,y-.8,1,'#a8642f')}q.restore();
   /* the lap: a carved channel that lets the light through */
   rope(q,E,21,'#3d1c0b');rope(q,E,18.5,W2);rope(q,E,15,W1);
   const f=(x,y,w,hh)=>{q.fillStyle=lin(q,0,y,0,y+hh,[[0,W3],[.5,W2],[1,W1]]);q.fillRect(x,y,w,hh)};
   /* frame, sill, brackets */
   f(x0-8,y0-7,x1-x0+16,9);f(x0-8,y1-2,x1-x0+16,9);for(const x of [x0-8,x1])f(x,y0,8,y1-y0);
   f(x0-14,y0-25,x1-x0+28,8);f(x0-14,y1+6,x1-x0+28,7);
   for(let i=0;i<24;i++){const x=x0-4+i*15.3;path(q,`M${x} ${y0-8}V${y0-13}Q${x+6} ${y0-20} ${x+12} ${y0-13}V${y0-8}Z`,'#ffbf5a',W2,1.4)}
   for(let i=0;i<12;i++){const x=x0+6+i*31.3;path(q,`M${x-7} ${y1+13}H${x+7}Q${x+6} ${y1+24} ${x} ${y1+27}Q${x-6} ${y1+24} ${x-7} ${y1+13}Z`,W2,'#4a230f',1);circ(q,x,y1+19,1.7,W3)}
   /* crest */
   let d=`M150 ${y0-25}`;for(let i=0;i<7;i++)d+=`Q${156+i*16} ${y0-25-(3-Math.abs(3-i))*4-19} ${166+i*16} ${y0-26-(i<3?(i+1)*4:i<6?(5-i)*4+0:0)}`;path(q,d+`V${y0-25}Z`,W2,'#4a230f',1.2);
   for(let i=0;i<5;i++)circ(q,176+i*16,y0-31-(2-Math.abs(2-i))*3,2,'#ffbf5a')});
  g.save();g.shadowColor='#ffcf6b';g.shadowBlur=14;rope(g,E,7,'#ffc65a');g.restore();rope(g,E,4.4,'#fff3c4');
  if(t)for(let j=0;j<46;j++){const e=E[(Math.floor(t*2)-j+n*9)%n];circ(g,e.x,e.y,3.6*(1-j/46),'rgba(255,255,255,.8)')}
  /* cat on the ledge */
  at(g,338,y0-25,.92,0,g=>{path(g,'M-9 0C-12 -12 -5 -17 -2 -19L-4 -27L0 -24H5L9 -27L8 -18C12 -12 10 -4 9 0Z','#1f1410');g.strokeStyle='#1f1410';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(8,-1);g.quadraticCurveTo(20,2+(t?Math.sin(t*.12)*3:0),18,12);g.stroke();circ(g,.4,-20.4,1,'#ffd23f');circ(g,5.2,-20.4,1,'#ffd23f')})}},

/* 3. Long exposure on the coast road. */
j3:{cls:'j-iz',title:'<b>JEDDAH</b><small>Corniche Circuit</small>',sub:()=>'6,175 km, 27 viraj',flat:1,fit:1,tilt:1,box:[.055,.29,.89,.235],ground:'#070818',ink:'#fff',
 full(o){const K=kit(o,600),{g,h,E,n,t}=K,Z=168,FX=196,out=outward(E);
  paint(K,'sahil',q=>{q.fillStyle=lin(q,0,0,0,Z,[[0,'#05061c'],[.55,'#1b1650'],[1,'#6a2a72']]);q.fillRect(0,0,396,Z);starry(q,80,120,7);
   /* skyline */
   const lit=(x,y,w,c)=>{for(let a=y+4;a<Z-3;a+=5)for(let b=x+2;b<x+w-2;b+=4)if(rnd(a,b)>.42){q.fillStyle=rnd(b,a)>.75?'#8fd8ff':c;q.fillRect(b,a,1.8,2.2)}};
   for(let i=0;i<26;i++){const x=i*16-4,H=12+rnd(i,3)*30*(Math.abs(x-FX)>34?1:.35);q.fillStyle=pick(['#17123c','#1f174a','#120e30'],rnd(i,5));q.fillRect(x,Z-H,17,H);lit(x,Z-H,17,'#ffcf7a')}
   path(q,`M62 ${Z}V${Z-66}L71 ${Z-78}L80 ${Z-66}V${Z}Z`,'#231a56');lit(62,Z-66,18,'#ffe0a0');line(q,[[71,Z-78],[71,Z-90]],1.2,'#5a49a0');
   path(q,`M300 ${Z}V${Z-52}Q314 ${Z-64} 318 ${Z-50}V${Z}Z`,'#231a56');lit(300,Z-50,18,'#ffe0a0');
   /* the mosque on the water */
   at(q,352,Z+3,.9,0,q=>{q.fillStyle='#f2ecff';q.fillRect(-21,-14,42,12);path(q,'M-13 -14Q-15 -31 0 -36Q15 -31 13 -14Z','#cfe3ff');line(q,[[0,-36],[0,-42]],1.2,'#ffd98a');for(const s of [-18,18])path(q,`M${s-4} -14Q${s-4} -20 ${s} -22Q${s+4} -20 ${s+4} -14Z`,'#e6ecff');path(q,'M24 -2V-46L26 -54L28 -46V-2Z','#f2ecff');for(let i=0;i<6;i++)path(q,`M${-18+i*6.4} -2V-8q2 -3 4 0V-2Z`,'#ffb95c');for(let i=0;i<8;i++)line(q,[[-20+i*6,-2],[-20+i*6,4]],1.3,'#b9b0dd')});
   /* sea with reflections */
   q.fillStyle=lin(q,0,Z,0,h,[[0,'#3b1f63'],[.1,'#17154a'],[.32,'#0b0c2c'],[1,'#060716']]);q.fillRect(0,Z,396,h);
   for(let i=0;i<260;i++){const x=rnd(i,1)*396,y=Z+2+rnd(i,2)**1.7*74,c=pick(['#ffcf7a','#8fd8ff','#ff7ac0','#ffffff'],rnd(i,3));q.globalAlpha=.55*(1-(y-Z)/84);ell(q,x,y,2+rnd(i,4)*9,.7,c)}q.globalAlpha=1;
   /* fountain mirror */q.fillStyle=lin(q,0,Z,0,Z+60,[[0,'rgba(215,235,255,.6)'],[1,'rgba(215,235,255,0)']]);for(let i=0;i<14;i++)ell(q,FX+(rnd(i,9)-.5)*7,Z+3+i*4,13-i*.6,1.1,`rgba(225,240,255,${.55-i*.036})`);
   /* road and trails */
   rope(q,E,17,'rgba(255,90,90,.1)');rope(q,E,9.4,'#14122a');
   q.lineCap='round';const tr=(d,w,c,b)=>{q.save();if(b){q.shadowColor=c;q.shadowBlur=b}q.strokeStyle=c;q.lineWidth=w;q.beginPath();E.forEach((e,i)=>{const [x,y]=out(e),k=d+Math.sin(i*.05+d*3)*.35;i?q.lineTo(e.x+x*0+(-e.ty)*k,e.y+e.tx*k):q.moveTo(e.x-e.ty*k,e.y+e.tx*k)});q.closePath();q.stroke();q.restore()};
   tr(-2,2.2,'#ff2a3c',14);tr(2,2.2,'#ffd9a0',14);tr(-3.3,.9,'#ff5c4a');tr(-2.2,1.1,'#ff2338');tr(-1.1,.8,'#ff8a5a');tr(1,.8,'#ffc46a');tr(2.1,1.2,'#fff6dd');tr(3.3,.8,'#a8dcff')});
  /* fountain */
  const T=58,s=t?Math.sin(t*.2)*1.5:0;glow(g,FX,Z-50,70,'rgba(190,220,255,.35)','rgba(190,220,255,0)');
  path(g,`M${FX-2.4} ${Z}L${FX-1.4} ${T+8}Q${FX} ${T-6} ${FX+4} ${T+3}Q${FX+19+s} ${T+22} ${FX+21+s} ${T+68}Q${FX+14} ${T+44} ${FX+7} ${T+38}L${FX+2.6} ${Z}Z`,lin(g,0,T,0,Z,[[0,'rgba(255,255,255,.95)'],[.6,'rgba(205,228,255,.8)'],[1,'#fff']]));
  for(let i=0;i<70;i++){const f=(rnd(i,2)+t*.012)%1,v=rnd(i,3);circ(g,FX+2+f*(8+v*24),T+2-Math.sin(f*2)*4+f*f*(72+v*26),.5+rnd(i,4)*1.1,`rgba(240,248,255,${.85-f*.7})`)}
  if(t)for(const [off,c,d] of [[0,'#fff',2],[n*.33,'#ffd9a0',2],[n*.6,'#fff',2],[n*.15,'#ff4a55',-2],[n*.8,'#ff4a55',-2]])for(let j=0;j<34;j++){const e=E[(Math.floor(t*4.4+off)-j+n*9)%n];g.globalAlpha=1-j/34;circ(g,e.x-e.ty*d,e.y+e.tx*d,2.1,c)}g.globalAlpha=1}},

/* 4. Al-Qatt Al-Asiri, the wall painting of the south. */
j4:{cls:'j-asir',title:'<b>Jeddah</b><small>Corniche Circuit</small>',sub:()=>'6,175 km, 27 viraj',flat:1,fit:1,tilt:1,box:[.085,.265,.83,.21],ground:'#f6efe2',ink:'#1d1a1a',
 full(o){const K=kit(o,420),{g,h,E,n,t}=K,R='#d4232e',Y='#f2b21d',G='#1f8a5b',B='#1f5fae',O='#ee7a1c',I='#1d1a1a',L='#f6efe2';
  paint(K,'katt',q=>{q.fillStyle=L;q.fillRect(0,0,396,h);for(let i=0;i<500;i++)circ(q,rnd(i,1)*396,rnd(i,2)*h,.5+rnd(i,3)*1.6,'rgba(160,120,70,.07)');
   const bar=(y,a,c)=>{q.fillStyle=c;q.fillRect(0,y,396,a)},tri=(y,a,w,c,up,off=0)=>{for(let x=-w+off;x<396+w;x+=w)poly(q,up?[[x,y+a],[x+w/2,y],[x+w,y+a]]:[[x,y],[x+w/2,y+a],[x+w,y]],typeof c==='string'?c:c[Math.round(x/w+9)%c.length])},comb=(y,a,w,c)=>{for(let x=0;x<396;x+=w)line(q,[[x,y],[x,y+a]],1.5,c)},dia=(y,a,w,cs)=>{for(let i=-1;i<396/w+1;i++){const x=i*w+w/2,c=cs[(i+cs.length)%cs.length];poly(q,[[x,y],[x+w/2,y+a/2],[x,y+a],[x-w/2,y+a/2]],I);poly(q,[[x,y+4],[x+w/2-4,y+a/2],[x,y+a-4],[x-w/2+4,y+a/2]],c);poly(q,[[x,y+a*.32],[x+w*.18,y+a/2],[x,y+a*.68],[x-w*.18,y+a/2]],L)}};
   /* upper frieze */
   bar(119,3,I);tri(122,14,18,[R,R,G,G],1);comb(122,14,18,'rgba(29,26,26,0)');bar(136,3,I);bar(139,4,Y);bar(143,2,I);
   /* lower frieze */
   bar(300,2,I);bar(302,4,G);bar(306,2,I);dia(308,27,30,[R,Y,B,O,G]);bar(335,2.4,I);
   /* little trees and combs in the field, the family marks of the painters */
   const tree=(x,y,s,c)=>{line(q,[[x,y],[x,y-26*s]],2*s,I);for(let k=0;k<4;k++)for(const d of [-1,1])line(q,[[x,y-(6+k*5.4)*s],[x+d*(9-k*1.6)*s,y-(11+k*5.4)*s]],1.7*s,I);for(let k=0;k<4;k++)for(const d of [-1,1])circ(q,x+d*(9-k*1.6)*s,y-(12+k*5.4)*s,1.7*s,c)};
   tree(40,196,1.05,R);tree(66,199,.8,G);tree(94,194,1,O);tree(300,292,1.05,B);tree(328,294,.8,R);tree(355,291,1,G);
   for(const [x,y,c] of [[134,166,B],[160,160,R],[186,168,Y],[222,288,Y],[248,284,R],[274,289,G]]){for(const [dx,dy] of [[0,-5],[5,0],[0,5],[-5,0]])circ(q,x+dx,y+dy,2.4,c);circ(q,x,y,2,I)}
   /* the lap on the plaster */
   rope(q,E,13.5,L);rope(q,E,10.5,I)});
  /* coloured fields that travel along the line */
  const C=[R,Y,G,O,B],sh=t*.35;g.lineCap='butt';for(let i=0;i<n;i++){const e=E[i],f=E[(i+1)%n],k=Math.floor(((i+n*9-sh)%n)/14);g.strokeStyle=C[k%5];g.lineWidth=5.6;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(f.x+f.tx*.5,f.y+f.ty*.5);g.stroke()}
  for(let i=0;i<30;i++){const e=E[Math.floor(i*14+sh+n)%n];line(g,[[e.x-e.ty*2.8,e.y+e.tx*2.8],[e.x+e.ty*2.8,e.y-e.tx*2.8]],1.7,I)}
  for(let i=0;i<30;i++){const e=E[Math.floor(i*14+7+sh+n)%n];circ(g,e.x,e.y,1.3,L)}}},

/* 5. Saudi coffee: the lap is the steam. */
j5:{cls:'j-kahve',title:'<b>Jeddah</b><small>Corniche Circuit</small>',sub:()=>'6,175 km, 27 viraj',flat:1,fit:1,tilt:1,box:[.07,.185,.86,.23],ground:'#2a0f0a',ink:'#fbeeda',
 full(o){const K=kit(o,420),{g,h,E,n,t}=K,TB=322,b=bb(E);
  paint(K,'meclis',q=>{q.fillStyle=lin(q,0,0,0,TB,[[0,'#3a130d'],[1,'#7c2a17']]);q.fillRect(0,0,396,h);glow(q,120,250,240,'rgba(255,160,70,.42)','rgba(255,140,60,0)');
   /* faint arches */
   for(let i=0;i<4;i++){const x=i*110-22;path(q,`M${x} ${TB}V170Q${x+4} 118 ${x+50} 92Q${x+96} 118 ${x+100} 170V${TB}`,'','rgba(255,190,110,.13)',2.4);path(q,`M${x+9} ${TB}V174Q${x+14} 128 ${x+50} 106Q${x+86} 128 ${x+91} 174V${TB}`,'rgba(30,6,4,.16)')}
   /* sadu cloth edge, then the table */
   q.fillStyle='#1d0a07';q.fillRect(0,TB,396,h);q.fillStyle='#a71f24';q.fillRect(0,TB-9,396,22);for(let x=0;x<396;x+=18){poly(q,[[x,TB+12],[x+9,TB-8],[x+18,TB+12]],'#1a1010');poly(q,[[x+5,TB+12],[x+9,TB+2],[x+13,TB+12]],'#fbeeda')}q.fillStyle='#e6a63a';q.fillRect(0,TB-10,396,2);q.fillRect(0,TB+12,396,2);
   /* dallah */
   at(q,306,TB-9,1.04,0,q=>{const gd=lin(q,-40,0,44,0,[[0,'#7a4a12'],[.25,'#f8d978'],[.45,'#d79b32'],[.7,'#fbe59a'],[1,'#8a5417']]);
    path(q,'M34 -20Q66 -30 54 -62Q48 -78 25 -70','','#8a5417',7);path(q,'M34 -20Q66 -30 54 -62Q48 -78 25 -70','','#e8b54c',3.4);
    path(q,'M-22 -57Q-40 -60 -62 -84Q-52 -86 -44 -80Q-34 -72 -18 -74Z',gd,'#6b3d0e',1);
    path(q,'M-27 0Q-46 -18 -34 -36Q-20 -48 -21 -62L-24 -76H24L21 -62Q20 -48 34 -36Q46 -18 27 0Z',gd,'#6b3d0e',1.2);
    path(q,'M-25 -76Q-20 -92 0 -96Q20 -92 25 -76Z',gd,'#6b3d0e',1.2);path(q,'M-4 -96Q-6 -104 0 -116Q6 -104 4 -96Z',gd,'#6b3d0e',1);
    for(const y of [-40,-62])path(q,`M${y===-40?-31:-21} ${y}Q0 ${y+6} ${y===-40?31:21} ${y}`,'','#7a4312',2);for(let i=-3;i<4;i++){path(q,`M${i*9-4} -34L${i*9} -26L${i*9+4} -34`,'','#7a4312',1.4)}for(let i=-4;i<5;i++)circ(q,i*7.4,-10,1.4,'#7a4312');ell(q,-14,-22,3.4,10,'rgba(255,255,235,.5)',.2)});
   /* dates */
   at(q,206,TB-7,.98,0,q=>{for(const [x,y,r] of [[-20,-13,.3],[-6,-15,-.3],[9,-14,.2],[22,-12,-.2],[-12,-22,.1],[3,-24,-.1],[16,-21,.3]]){ell(q,x,y,9,5.4,'#4a1c0c',r);ell(q,x-1,y-1.6,5.4,1.5,'rgba(230,140,80,.6)',r)}path(q,'M-37 -11H37Q32 3 16 4H-16Q-32 3 -37 -11Z','#f2e6cf');path(q,'M-34 -7H34','','#1f6a58',2);for(let i=-4;i<5;i++)path(q,`M${i*7-3} -1l3 -4l3 4z`,'#b3302a')});
   /* cups */
   for(const [x,s] of [[74,1.1],[128,.86]])at(q,x,TB-7,s,0,q=>{path(q,'M-19 -31Q-17 -6 -9 0H9Q17 -6 19 -31Z','#fbf3e2');ell(q,0,-31,19,4.6,'#e2d2b2');ell(q,0,-30.6,16.4,3.4,'#c98f2c');path(q,'M-18 -24Q0 -18 18 -24','','#1f6a58',1.8);for(let i=-2;i<3;i++)path(q,`M${i*6.4-2.6} -10q2.6 -9 5.2 0z`,'#b3302a');path(q,'M-10 -3H10','','#d7a13a',2)})});
  /* steam: rises from the cup into the lowest corner of the lap */
  const w=(e,i)=>({x:e.x+(t?Math.sin(i*.06+t*.07)*1.8:0),y:e.y+(t?Math.cos(i*.05+t*.06)*1.8:0)}),S=E.map(w),low=S.reduce((a,b)=>b.x<a.x?b:a);
  const wisp=(x,y,x2,y2,w,c,k)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+20+k,y-14,x2-22-k,y2+22,x2,y2);g.stroke()};
  g.save();g.shadowColor='rgba(255,235,205,.9)';g.shadowBlur=16;rope(g,S,5,'rgba(255,240,215,.5)');wisp(74,TB-42,low.x+8,low.y+8,5,'rgba(255,240,215,.45)',t?Math.sin(t*.06)*6:0);g.restore();
  rope(g,S,7.5,'rgba(255,244,226,.3)');rope(g,S,4.2,'#fff6e6');wisp(74,TB-42,low.x+8,low.y+8,2.6,'rgba(255,246,230,.8)',t?Math.sin(t*.06)*6:0);
  for(let i=0;i<9;i++){const e=S[Math.floor(rnd(i,3)*n)],[x,y]=outward(E)(e),s=9+rnd(i,4)*11;g.strokeStyle='rgba(255,240,215,.34)';g.lineWidth=2;g.beginPath();g.moveTo(e.x,e.y);g.bezierCurveTo(e.x+x*s,e.y+y*s,e.x+x*s+e.tx*s,e.y+y*s+e.ty*s,e.x+x*s*.5+e.tx*s*.9,e.y+y*s*.5+e.ty*s*.9);g.stroke()}}},
});

/* 6. The Asir wall as painted: stepped diamonds, pattern squares, star medallion (after the photo the user sent). */
THEMES.j6={cls:'j-katt',title:'<b>Jeddah</b><small>Corniche Circuit</small>',sub:()=>'6,175 km, 27 viraj',flat:1,fit:1,tilt:1,box:[.05,.166,.87,.24],ground:'#efe7dc',ink:'#1c1715',
 full(o){const K=kit(o,480),{g,h,E,n,t}=K,I='#1c1715',R='#b3241d',G='#2f6b2c',O='#d9731c',Y='#e3ad1e',B='#2b7fa8',W='#f4ede2',out=outward(E);
  const pg=(q,p,c)=>{poly(q,p,c);q.strokeStyle=I;q.lineWidth=.7;q.stroke()};
  /* painted square: twelve of the wall's patterns in a unit cell */
  const cell=(q,x,y,s,k)=>{q.save();q.translate(x,y);q.beginPath();q.rect(0,0,s,s);q.clip();q.fillStyle=W;q.fillRect(0,0,s,s);const m=s/2,T=(p,c)=>pg(q,p.map(([a,b])=>[a*s,b*s]),c),V=.5;
   switch(k%12){
   case 0:for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2){q.fillStyle=I;q.fillRect(i*s/4,j*s/4,s/4,s/4)}else{q.fillStyle=(i%2)?R:W;q.fillRect(i*s/4,j*s/4,s/4,s/4)}break;
   case 1:for(let i=0;i<8;i++){const a=i*TAU/8;pg(q,[[m,m],[m+Math.cos(a-.39)*s*.2,m+Math.sin(a-.39)*s*.2],[m+Math.cos(a)*s*.48,m+Math.sin(a)*s*.48],[m+Math.cos(a+.39)*s*.2,m+Math.sin(a+.39)*s*.2]],[R,Y][i%2])}circ(q,m,m,s*.1,I);break;
   case 2:T([[0,0],[1,0],[V,V]],G);T([[0,1],[1,1],[V,V]],G);T([[0,0],[0,1],[V,V]],Y);T([[1,0],[1,1],[V,V]],Y);T([[V,.3],[.7,V],[V,.7],[.3,V]],R);break;
   case 3:for(let i=0;i<5;i++){q.fillStyle=[R,W,I,Y,G][i];q.fillRect(i*s/5,0,s/5+.3,s)}for(let j=0;j<4;j++)T([[.4,j/4],[.6,j/4+.125],[.4,j/4+.25]],W);break;
   case 4:for(let i=3;i>=0;i--){const r=(i+1)/8;T([[V,V-r],[V+r,V],[V,V+r],[V-r,V]],[I,Y,R,G][i])}for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]])T([[a,b],[a?.66:.34,b],[a,b?.66:.34]],O);break;
   case 5:T([[0,0],[1,0],[V,V]],I);T([[0,1],[1,1],[V,V]],I);T([[.25,0],[.75,0],[V,.26]],O);T([[.25,1],[.75,1],[V,.74]],O);for(const a of [.1,.9])for(let j=1;j<5;j++)circ(q,a*s,j*s/5,s*.035,R);break;
   case 6:for(let j=0;j<4;j++){q.beginPath();for(let i=0;i<=8;i++)q.lineTo(i*s/8,(j*.27+.06+(i%2)*.13)*s);q.strokeStyle=[I,R,G,O][j];q.lineWidth=s*.075;q.stroke()}break;
   case 7:for(let i=0;i<5;i++)for(let j=0;j<5;j++){q.fillStyle=(i+j)%2?G:W;q.fillRect(i*s/5,j*s/5,s/5+.2,s/5+.2);if(!((i+j)%2))circ(q,(i+.5)*s/5,(j+.5)*s/5,s*.03,I)}break;
   case 8:T([[0,0],[V,0],[0,V]],B);T([[1,0],[1,V],[V,0]],O);T([[0,V],[V,1],[0,1]],O);T([[1,V],[1,1],[V,1]],B);T([[V,.16],[.84,V],[V,.84],[.16,V]],Y);T([[V,.33],[.67,V],[V,.67],[.33,V]],I);break;
   case 9:for(let j=0;j<4;j++){T([[0,j/4+.25],[V,j/4],[1,j/4+.25]],[I,Y,I,R][j])}break;
   case 10:for(let i=0;i<7;i++){q.fillStyle=i%2?W:I;q.fillRect(0,i*s/7,s,s/7+.2)}T([[.2,0],[.8,0],[V,V]],R);T([[.2,1],[.8,1],[V,V]],R);break;
   default:for(let i=-3;i<5;i++)line(q,[[i*s/4,0],[i*s/4+s,s]],s*.08,i%2?R:G);T([[0,0],[V,0],[0,V]],W);T([[1,1],[V,1],[1,V]],W);circ(q,s*.14,s*.14,s*.06,O);circ(q,s*.86,s*.86,s*.06,O)}
   q.restore();q.strokeStyle=I;q.lineWidth=1.3;q.strokeRect(x,y,s,s)};
  /* stack of dots that grows out of a tip */
  const tuft=(q,x,y,c,k=1)=>{for(const [a,b,r,z] of [[0,-3,1.5,I],[0,-6.6,1.4,c],[-2.7,-8.8,1.15,c],[2.7,-8.8,1.15,c],[0,-10.6,1.4,I],[-2.2,-13.4,1,c],[2.2,-13.4,1,c],[0,-15.6,1.2,c],[0,-18.4,.9,I]])circ(q,x+a*k,y+b*k,r*k,z)};
  const gem=(q,x,y,r,cs)=>{const D=(k,c)=>poly(q,[[x,y-k],[x+k,y],[x,y+k],[x-k,y]],c);D(r,I);D(r-1.6,cs[0]);D(r-6,I);D(r-7.2,cs[1]);D(r-10.4,I);D(r-11.4,W);
   /* 3 x 3 inner cloth of small lozenges */const s=(r-11.4)/3;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=x+(i-j)*s,b=y+(i+j)*s,c=i||j?(i&&j?cs[2]:cs[0]):I;poly(q,[[a,b-s*.86],[a+s*.86,b],[a,b+s*.86],[a-s*.86,b]],c);if(!(i||j))circ(q,a,b,s*.34,W)}
   /* comb and dots on the upper edges */for(const f of [-1,1])for(let i=1;i<9;i++){const k=i/9,a=x+f*r*k,b=y-r*(1-k);line(q,[[a,b],[a+f*1.3,b-2.1]],.8,I);if(i%2)circ(q,a+f*2.4,b-3.8,.85,cs[(i>>1)%3])}};
  paint(K,'duvar6',q=>{q.fillStyle=lin(q,0,0,396,h,[[0,'#f8f2e8'],[.5,'#efe6da'],[1,'#ddd0bf']]);q.fillRect(0,0,396,h);
   for(let i=0;i<90;i++)ell(q,rnd(i,1)*396,rnd(i,2)*h,24+rnd(i,3)*70,6+rnd(i,4)*22,i%2?'rgba(255,255,250,.16)':'rgba(150,120,90,.055)',rnd(i,5)*3);for(let i=0;i<1500;i++)circ(q,rnd(i,6)*396,rnd(i,7)*h,.3+rnd(i,8)*.8,i%2?'rgba(255,255,255,.35)':'rgba(110,85,60,.13)');
   /* medallion */
   const mx=84,my=142,mr=31;circ(q,mx,my,mr,I);circ(q,mx,my,mr-1.4,O);for(let i=0;i<32;i++){const a=i*TAU/32;poly(q,[[mx+Math.cos(a)*(mr-1.6),my+Math.sin(a)*(mr-1.6)],[mx+Math.cos(a+.16)*(mr-4.4),my+Math.sin(a+.16)*(mr-4.4)],[mx+Math.cos(a)*(mr-7.2),my+Math.sin(a)*(mr-7.2)]],i%2?W:I)}circ(q,mx,my,mr-7.6,I);circ(q,mx,my,mr-8.8,W);
   for(let i=0;i<8;i++){const a=i*TAU/8-TAU/4,L=i%2?15:21.5,p=[mx+Math.cos(a)*L,my+Math.sin(a)*L];for(const f of [-1,1])pg(q,[[mx,my],[mx+Math.cos(a+f*.39)*8.6,my+Math.sin(a+f*.39)*8.6],p],i%2?(f>0?Y:G):(f>0?R:I))}circ(q,mx,my,4,I);circ(q,mx,my,2.4,Y);for(let i=0;i<8;i++){const a=i*TAU/8+TAU/16-TAU/4;circ(q,mx+Math.cos(a)*17.4,my+Math.sin(a)*17.4,1,R)}
   /* painted panel, six squares and a braid */
   const px=278,py=203,cs=17.5;for(let i=0;i<4;i++){cell(q,px+i*cs,py,cs,[2,0,8,11][i]);cell(q,px+i*cs,py+cs+6,cs,[5,7,4,9][i])}q.fillStyle=I;q.fillRect(px-.6,py+cs,cs*4+1.2,6);for(let i=0;i<11;i++)path(q,`M${px+1+i*6.2} ${py+cs+1.2}l3 1.8l-3 1.8l2.6 0l3 -1.8l-3 -1.8z`,i%2?O:Y);for(const [a,b,f,z] of [[px,py,-1,-1],[px+cs*4,py,1,-1],[px,py+cs*2+6,-1,1],[px+cs*4,py+cs*2+6,1,1]]){line(q,[[a,b],[a+f*4,b+z*4]],1,I);circ(q,a+f*5.6,b+z*5.6,1.3,G);circ(q,a+f*8,b+z*3.4,.9,R);circ(q,a+f*3.4,b+z*8,.9,O)}
   /* the great frieze */
   const cy=287,r=25.6,C=[[G,Y,R],[Y,R,G],[O,G,R],[G,O,Y],[Y,G,R],[R,Y,G],[O,G,Y]],w=396/7;
   for(let i=0;i<=7;i++){const x=i*w;for(const [k,c] of [[13.5,I],[12.2,W],[9.6,I],[8.4,[R,O,G,Y][i%4]],[4.4,I],[3,W]])poly(q,[[x,cy-k],[x+k,cy],[x,cy+k],[x-k,cy]],c);tuft(q,x,cy-13,[O,R][i%2],.72);pg(q,[[x-14,cy+27],[x,cy+15],[x+14,cy+27]],[G,R][i%2]);pg(q,[[x-6,cy+27],[x,cy+21.6],[x+6,cy+27]],Y)}
   for(let i=0;i<7;i++){const x=(i+.5)*w;gem(q,x,cy,r,C[i]);if(near(E,x,cy-r-12)[0]>14)tuft(q,x,cy-r-1,[R,G,O][i%3],.94);else tuft(q,x,cy-r-1,O,.6)}
   const bar=(y,a,c)=>{q.fillStyle=c;q.fillRect(0,y,396,a)};bar(314,1.4,I);bar(315.4,2.6,R);bar(318,1.2,I);bar(319.2,2.4,G);bar(321.6,1.4,I);
   const s=26.4;for(let i=0;i<15;i++)cell(q,i*s,323,s,[2,1,9,0,8,6,4,10,7,5,3,1,11,2,8][i]);bar(349.4,1.6,I);bar(351,2,O);bar(353,1,I);
   /* the lap: plain red on a bare strip of plaster, so it stands apart from the patterns */
   rope(q,E,25,'rgba(246,240,230,.96)');trace(q,E);q.fillStyle=Y;q.fill();
   /* a few dots in the wide lobe only */q.save();trace(q,E);q.clip();for(let a=0;a<44;a++)for(let b=0;b<20;b++){const x=a*9+(b%2)*4.5,y=98+b*8;if(near(E,x,y)[0]>8.5)circ(q,x,y,1.5,b%2?I:G)}q.restore();
   rope(q,E,9.6,I);rope(q,E,6,'#c4261d')});
  /* white dashes run along it when it moves */
  g.save();g.lineDashOffset=-t*1.6;rope(g,E,1.5,'#fff3e0',[7,9]);g.restore();
  /* brush grain over the paint */
  paint(K,'firca6',q=>{for(let i=0;i<900;i++){const x=rnd(i,21)*396,y=96+rnd(i,22)*258;line(q,[[x,y],[x+(rnd(i,23)-.5)*7,y+(rnd(i,24)-.5)*3]],.5,i%2?'rgba(255,248,235,.2)':'rgba(40,20,10,.11)')}q.fillStyle=lin(q,0,0,396,240,[[0,'rgba(255,250,235,.12)'],[1,'rgba(90,60,30,.09)']]);q.fillRect(0,0,396,h)})}};

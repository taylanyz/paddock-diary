/* Five Portimão ideas. */
{const T='<b>Portimão</b><small>Autódromo do Algarve</small>',SUB=()=>'4,653 km, 15 viraj';
Object.assign(THEMES,{

/* 1. Sardines in a tin, nose to tail round the lap. */
p1:{cls:'p-sardalya',title:T,sub:SUB,flat:1,fit:1,tilt:1,box:[.135,.285,.73,.21],ground:'#ffcf3f',ink:'#17315f',
 full(o){const K=kit(o,600),{g,h,E,n,t}=K,x0=22,y0=136,w=352,hh=194;
  const rr=(q,x,y,a,b,r)=>{q.beginPath();q.roundRect(x,y,a,b,r)};
  paint(K,'kutu',q=>{q.fillStyle='#ffcf3f';q.fillRect(0,0,396,h);for(let i=0;i<30;i++){const a=i*TAU/30;if(i%2)poly(q,[[198,232],[198+Math.cos(a)*700,232+Math.sin(a)*700],[198+Math.cos(a+TAU/30)*700,232+Math.sin(a+TAU/30)*700]],'#ffc02a')}
   q.save();q.shadowColor='rgba(120,60,0,.5)';q.shadowBlur=14;q.shadowOffsetY=8;rr(q,x0,y0,w,hh,44);q.fillStyle=lin(q,x0,y0,x0+w,y0+hh,[[0,'#f4f7f9'],[.3,'#a9b4bd'],[.55,'#eef2f4'],[.8,'#8e9aa5'],[1,'#dfe5e9']]);q.fill();q.restore();
   rr(q,x0+6,y0+6,w-12,hh-12,39);q.fillStyle='#75828d';q.fill();rr(q,x0+10,y0+11,w-20,hh-22,35);q.fillStyle=rad(q,170,210,20,230,[[0,'#ffd873'],[.6,'#e9a02c'],[1,'#a95f12']]);q.fill();
   q.save();q.clip();for(let i=0;i<26;i++){const x=40+rnd(i,1)*316,y=y0+18+rnd(i,2)*(hh-36),r=2+rnd(i,3)*6;circ(q,x,y,r,'rgba(255,236,160,.35)');q.strokeStyle='rgba(255,250,215,.6)';q.lineWidth=.8;q.beginPath();q.arc(x,y,r,3.4,4.9);q.stroke()}q.restore();
   /* rolled-back lid with its key */
   q.save();q.shadowColor='rgba(90,40,0,.45)';q.shadowBlur=7;q.shadowOffsetY=5;rr(q,x0+16,y0-24,w-32,27,13);q.fillStyle=lin(q,0,y0-24,0,y0+3,[[0,'#1a4c98'],[.3,'#4d86d6'],[.55,'#1c4f9c'],[1,'#0d2d63']]);q.fill();q.restore();
   for(const [a,c] of [[38,'#d3202c'],[52,'#fff3cf'],[w-60,'#fff3cf'],[w-46,'#d3202c']]){q.fillStyle=c;q.fillRect(x0+a,y0-24,8,27)}
   q.font='400 15px "S Sardalya"';q.textAlign='center';q.fillStyle='#fff3cf';q.fillText('Sardinhas de Portimão',198,y0-5);
   for(const s of [0]){q.strokeStyle='#8794a0';q.lineWidth=4;q.beginPath();q.ellipse(x0+w+1,y0-11,9,13,0,0,TAU);q.stroke();q.strokeStyle='#eef3f6';q.lineWidth=1.3;q.stroke();line(q,[[x0+w-18,y0-11],[x0+w-8,y0-11]],4,'#8794a0')}
   /* lemon, olives, bay leaf */
   const lemon=(x,y,r)=>{circ(q,x,y,r,'#f5c811');circ(q,x,y,r*.86,'#fff6c2');for(let i=0;i<8;i++){const a=i*TAU/8;poly(q,[[x+Math.cos(a+.1)*r*.15,y+Math.sin(a+.1)*r*.15],[x+Math.cos(a+.12)*r*.76,y+Math.sin(a+.12)*r*.76],[x+Math.cos(a+.66)*r*.76,y+Math.sin(a+.66)*r*.76]],'#ffdf3a')}};lemon(66,176,19);
   at(q,331,302,1,-.5,q=>{path(q,'M-17 0Q0 -11 19 0Q0 11 -17 0Z','#3f7a35');line(q,[[-20,0],[16,0]],1,'#a9cf7a')});circ(q,78,303,6.4,'#3a2b45');circ(q,76,301,1.8,'#9d8cae');circ(q,93,308,5.6,'#4b3a55');circ(q,91,306,1.5,'#b2a3c0');
   path(q,'M198 176q5 -10 26 -12q4 4 -2 7q-14 7 -24 5z','#d3202c');line(q,[[222,165],[229,161]],2,'#3f7a35')});
  /* the shoal */
  const N=Math.round(E.len/27),L=E.len/N,ptAt=d=>{const f=((d%n)+n)%n,i=Math.floor(f),a=E[i],b=E[(i+1)%n],k=f-i;return[a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k]};
  const W=[1.3,4.4,6,6.3,5.3,3.4,1.4];for(let j=0;j<N;j++){const d0=(j+t*.02)*n/N,sp=[],q=(f,s)=>{const [x,y]=ptAt(d0+f*n/N*.97),[a,b]=ptAt(d0+f*n/N*.97+1.5),l=Math.hypot(a-x,b-y)||1,wv=t?Math.sin(t*.25+j*2+f*5)*.8:0;return[x-(b-y)/l*(s+wv),y+(a-x)/l*(s+wv)]};
   const up=[],dn=[],mid=[];for(let k=0;k<=6;k++){const f=.16+k/6*.84;up.push(q(f,-W[6-k]));dn.unshift(q(f,W[6-k]));mid.push(q(f,-.6))}
   g.save();g.shadowColor='rgba(90,45,0,.5)';g.shadowBlur=3;g.shadowOffsetY=1.5;poly(g,[q(.2,0),q(0,-5),q(.07,0),q(0,5)],'#4e6d86');poly(g,[...up,...dn],'#dfe8ee');g.restore();
   poly(g,[...up,...mid.slice().reverse()],'#2f5f8c');line(g,mid,1,'#7fb0d0');for(let k=1;k<5;k++)circ(g,...q(.3+k*.12,1.7),.6,'#6b8798');const e=q(.9,-.3);circ(g,...e,1.5,'#fff');circ(g,...e,.9,'#111');line(g,[q(.79,-3.6),q(.77,0),q(.79,3.6)],.8,'#5c7a90')}
  g.save();g.globalAlpha=.4;line(g,[[56,y0+20],[150,y0+16]],2.4,'#fff');g.restore()}},

/* 2. The rollercoaster: rails on a wooden trestle by the sea. */
p2:{cls:'p-tren',title:T,sub:SUB,flat:1,fit:1,tilt:.86,box:[.07,.335,.86,.185],ground:'#fbe3b0',ink:'#17466b',
 full(o){const K=kit(o,480),{g,h,E,n,t}=K,Z=182;
  const H=i=>{const a=i/n*TAU;return 19+13*Math.sin(a*5+.6)+7*Math.sin(a*9+2)},P=E.map((e,i)=>({...e,y:e.y-H(i),b:e.y,i}));
  paint(K,'sahil',q=>{q.fillStyle=lin(q,0,0,0,Z,[[0,'#1f86cf'],[.7,'#8fd3ee'],[1,'#e9f6ea']]);q.fillRect(0,0,396,Z);sunDisc(q,222,56,17);
   const cloud=(x,y,k)=>{for(const [a,b,r] of [[-26,0,10],[-10,-7,15],[10,-4,17],[28,1,11],[0,3,14]])circ(q,x+a*k,y+b*k,r*k,'rgba(255,255,255,.92)')};cloud(60,122,.8);cloud(338,140,.7);cloud(160,140,.45);
   q.fillStyle=lin(q,0,Z-20,0,Z+30,[[0,'#1678a8'],[1,'#35b9c4']]);q.fillRect(0,Z-20,396,44);for(let i=0;i<34;i++)line(q,[[rnd(i,1)*396,Z-17+rnd(i,2)*26],[rnd(i,1)*396+6+rnd(i,3)*9,Z-17+rnd(i,2)*26]],1,'rgba(255,255,255,.5)');
   /* golden cliffs and sea stacks */
   const cliff=(d,x,y0,y1)=>{path(q,d,lin(q,0,y0,0,y1,[[0,'#f3b04e'],[.4,'#e08a35'],[.75,'#c9672a'],[1,'#e8a45a']]));};
   cliff(`M0 ${Z+16}V${Z-38}Q26 ${Z-44} 50 ${Z-37}L58 ${Z-20}L70 ${Z-16}L78 ${Z+12}Z`,0,Z-42,Z+14);path(q,`M0 ${Z-38}Q26 ${Z-44} 50 ${Z-37}L49 ${Z-33}Q24 ${Z-38} 0 ${Z-33}Z`,'#6d9a3f');
   cliff(`M396 ${Z+16}V${Z-30}Q372 ${Z-37} 352 ${Z-29}L346 ${Z-8}L338 ${Z+12}Z`,0,Z-34,Z+14);path(q,`M396 ${Z-30}Q372 ${Z-37} 352 ${Z-29}L353 ${Z-25}Q374 ${Z-31} 396 ${Z-25}Z`,'#6d9a3f');
   cliff(`M92 ${Z+8}L95 ${Z-20}Q104 ${Z-28} 112 ${Z-19}L118 ${Z+8}H110Q108 ${Z-8} 102 ${Z-6}Q99 ${Z-4} 99 ${Z+8}Z`,0,Z-26,Z+8);cliff(`M318 ${Z+6}L321 ${Z-14}Q326 ${Z-20} 330 ${Z-13}L333 ${Z+6}Z`,0,Z-18,Z+8);
   path(q,`M0 ${Z+12}Q100 ${Z+2} 200 ${Z+10}T396 ${Z+8}V${h}H0Z`,lin(q,0,Z,0,h,[[0,'#fff2cf'],[.1,'#fbe3b0'],[1,'#f6d391']]));
   /* parasols */
   for(const [x,y,c] of [[32,Z+26,'#d3222e'],[366,Z+28,'#1f86cf'],[340,Z+20,'#f2b21d'],[62,Z+20,'#1f8a5b']]){ell(q,x+4,y+7,11,3,'rgba(150,95,40,.3)');for(let i=0;i<6;i++){path(q,`M${x} ${y-7}L${x-12+i*4} ${y}L${x-8+i*4} ${y}Z`,i%2?'#fff':c)}line(q,[[x,y-8],[x,y+7]],1.2,'#7b5a3a')}
   /* shadow */rope(q,E.map(e=>({x:e.x+9,y:e.y+4})),6,'rgba(150,95,40,.28)');
   /* trestle, far to near */
   const S=[...P].filter(p=>p.i%6===0).sort((a,b)=>a.b-b.b);for(const p of S){const r=P[(p.i+6)%n];line(q,[[p.x-1.5,p.b],[p.x,p.y]],1.9,'#b98a55');line(q,[[p.x-2.4,p.b],[p.x-.8,p.y]],1.1,'#fffaf0');line(q,[[p.x,p.b-1],[r.x,r.y+3]],.9,'rgba(255,250,238,.95)');line(q,[[p.x,(p.b+p.y)/2],[r.x,(r.b+r.y)/2]],.9,'rgba(214,180,130,1)')}
   /* rails */
   rope(q,P.map(p=>({x:p.x,y:p.y+2.2})),7.5,'#8d1720');for(let i=0;i<n;i+=3){const p=P[i];line(q,[[p.x-p.ty*4.4,p.y+p.tx*4.4],[p.x+p.ty*4.4,p.y-p.tx*4.4]],1.6,'#fff6e2')}
   for(const d of [-2.7,2.7])rope(q,P.map(p=>({x:p.x-p.ty*d,y:p.y+p.tx*d})),2.1,'#e02a36')});
  /* the train */
  const v=t*2.6+n*.8;for(let k=5;k>=0;k--){const i=Math.floor(v-k*8.5+n*20)%n,p=P[i],q=P[(i+3)%n];at(g,p.x,p.y-1,1,Math.atan2(q.y-p.y,q.x-p.x),g=>{const f=q.x<p.x?-1:1;g.scale(1,f);path(g,k?'M-6 -8H6V1H-6Z':'M-6 -8H4Q10 -5 10 1H-6Z',k%2?'#f2b21d':'#1f5fae','#17315f',.8);for(const x of [-2.6,2.6]){circ(g,x,-10.5,2.2,'#e6ad82');path(g,`M${x-2.2} -11a2.2 2.2 0 0 1 4.4 0z`,'#3a2216');line(g,[[x,-8],[x-1.6,-15]],1,'#e6ad82')}circ(g,-3.6,1.6,1.7,'#17315f');circ(g,3.6,1.6,1.7,'#17315f')})}
  for(let i=0;i<4;i++){const x=(130+i*29+t*.5)%430-12,y=104+i%3*9,f=Math.sin(t*.25+i)*2;path(g,`M${x-7} ${y-2-f}Q${x-3} ${y-4} ${x} ${y}Q${x+3} ${y-4} ${x+7} ${y-2-f}`,'','#fff',1.7)}}},

/* 3. Sea cave: the lap is the hole in its roof. */
p3:{cls:'p-magara',title:T,sub:SUB,flat:1,fit:1,tilt:1,box:[.12,.215,.76,.215],ground:'#4b1e10',ink:'#fff0d2',
 full(o){const K=kit(o,480),{g,h,E,n,t}=K,b=bb(E),cx=b.x+b.w/2;
  paint(K,'magara',q=>{q.fillStyle='#3d160c';q.fillRect(0,0,396,h);
   /* strata: the rings of the base poster, worn by water */
   const wob=(k)=>E.map((e,i)=>({x:e.x+Math.sin(i*.09+k*1.3)*k*.55,y:e.y+Math.cos(i*.07+k*2.1)*k*.55}));
   const C=['#ffd98a','#f7b04a','#f3c26b','#e48d33','#eda24a','#cf7029','#dc8537','#b95a22','#c66b2a','#9c4619','#aa521f','#823614','#8f4019','#6b2a10','#75310f','#552010'];
   for(let k=15;k>=0;k--){const W=13+k*k*.62+k*13;rope(q,wob(k),W+3,'rgba(60,18,4,.28)');rope(q,wob(k),W,C[k])}
   for(let i=0;i<1500;i++)circ(q,rnd(i,1)*396,rnd(i,2)*400,.4+rnd(i,3)*1.2,i%2?'rgba(255,225,160,.14)':'rgba(70,20,0,.16)');
   /* the cave closes to the dark at the corners */
   q.fillStyle=rad(q,cx,205,130,330,[[0,'rgba(45,12,5,0)'],[.7,'rgba(45,12,5,.55)'],[1,'rgba(45,12,5,.96)']]);q.fillRect(0,0,396,h);q.fillStyle=lin(q,0,0,0,110,[[0,'rgba(45,12,5,.8)'],[1,'rgba(45,12,5,0)']]);q.fillRect(0,0,396,110);
   /* two arches open to the sea */
   const Y=334;q.fillStyle=lin(q,0,276,0,Y,[[0,'rgba(75,30,16,0)'],[1,'#4b1e10']]);q.fillRect(0,276,396,Y-276);q.fillStyle='#4b1e10';q.fillRect(0,Y-1,396,h);
   for(const d of ['M18 334V306Q22 274 56 272Q90 275 94 306V334Z','M308 334V308Q312 280 344 278Q376 281 380 308V334Z']){path(q,d,lin(q,0,272,0,334,[[0,'#9fe0f5'],[.55,'#e6f8f2'],[.56,'#1f9fb8'],[1,'#2cc4c2']]),'#f0ad55',2.6)}
   /* water and beach */
   path(q,'M0 326Q40 319 96 324H306Q350 319 396 326V345H0Z',lin(q,0,319,0,345,[[0,'#3fd6cb'],[1,'#137f8e']]));path(q,'M92 334Q120 312 200 311T310 333Q250 345 196 345T92 334Z',lin(q,0,311,0,345,[[0,'#fff0bf'],[1,'#e9b566']]));q.strokeStyle='rgba(255,255,255,.85)';q.lineWidth=1.6;q.beginPath();q.moveTo(86,334);q.quadraticCurveTo(140,349,198,348);q.quadraticCurveTo(262,348,316,333);q.stroke();
   q.fillStyle=lin(q,0,338,0,362,[[0,'rgba(75,30,16,0)'],[1,'#4b1e10']]);q.fillRect(0,338,396,24)});
  /* sky through the hole */
  g.save();trace(g,E);g.clip();g.fillStyle=lin(g,0,b.y,0,b.y+b.h,[[0,'#1b86d6'],[1,'#a6e2f7']]);g.fillRect(b.x-4,b.y-4,b.w+8,b.h+8);sunDisc(g,b.x+b.w*.86,b.y+b.h*.56,13);for(let i=0;i<3;i++){const x=b.x+((i*120+30+t*.35)%(b.w+60))-30,y=b.y+b.h*(.76-.1*i);for(const [a,c,r] of [[-14,1,6],[-4,-3,9],[8,-1,8],[17,2,5]])circ(g,x+a,y+c,r,'rgba(255,255,255,.95)')}g.restore();
  rope(g,E,8,'#8a3f16');rope(g,E.map(e=>({x:e.x,y:e.y-1})),5.4,'#ffe2a0');rope(g,E,1.4,'#fffbe8');
  /* light falling to the sand */
  const s=t?Math.sin(t*.03)*8:0;g.save();g.globalCompositeOperation='screen';for(const [a,c,w0,w1,al] of [[-96,-62,36,66,.34],[-30,-14,46,58,.42],[52,34,40,70,.46],[104,74,22,40,.3]]){poly(g,[[cx+a-w0/2,b.y+b.h-14],[cx+a+w0/2,b.y+b.h-14],[cx+c+w1/2+s,330],[cx+c-w1/2+s,330]],lin(g,0,b.y+b.h-14,0,332,[[0,"rgba(255,236,170,0)"],[.3,`rgba(255,236,170,${al})`],[1,'rgba(255,236,170,.04)']]))}g.restore();
  /* people for scale */
  for(const [x,y,c] of [[176,322,'#d3222e'],[187,323,'#1f5fae'],[236,327,'#1f8a5b']]){line(g,[[x,y],[x,y+7]],2.6,c);line(g,[[x-1,y+7],[x-1.4,y+12]],1.2,'#6b3a20');line(g,[[x+1,y+7],[x+1.4,y+12]],1.2,'#6b3a20');circ(g,x,y-2.8,2,'#6b3a20');ell(g,x+6,y+12.5,6,1,'rgba(120,70,20,.35)')}
  const kx=52+(t?Math.sin(t*.03)*14:0);path(g,`M${kx-15} 330Q${kx} 338 ${kx+15} 330Q${kx} 333 ${kx-15} 330Z`,'#ff6a2a');line(g,[[kx,331],[kx,325]],3,'#17315f');circ(g,kx,322,2.1,'#6b3a20');line(g,[[kx-9,329],[kx+9,324]],1.1,'#fff')}},

/* 4. Azulejo panel. */
p4:{cls:'p-cini',title:T,sub:SUB,flat:1,fit:1,tilt:1,box:[.125,.3,.75,.205],ground:'#f3f6f8',ink:'#173f8f',
 full(o){const K=kit(o,480),{g,h,E,n,t}=K,B='#1b4aa0',M='#4f7fcb',L='#a9c4ea',P='#dbe7f6',S=36,SY=172;
  const brush=(q,pts,w,c)=>{line(q,pts,w,c)};
  const seams=q=>{for(let r=0;r<18;r++)for(let k=0;k<11;k++){const v=rnd(r,k);q.fillStyle=v>.5?`rgba(255,255,255,${(v-.5)*.22})`:`rgba(60,90,140,${(.5-v)*.1})`;q.fillRect(k*S,r*S,S,S);q.fillStyle='rgba(255,255,255,.5)';q.fillRect(k*S+1.2,r*S+1.2,S-2.4,1);q.fillStyle='rgba(40,60,100,.09)';q.fillRect(k*S+1,r*S+S-2,S-2,1)}q.strokeStyle='rgba(70,90,125,.42)';q.lineWidth=.9;for(let k=0;k<12;k++){q.beginPath();q.moveTo(k*S,0);q.lineTo(k*S,h);q.stroke()}for(let r=0;r<19;r++){q.beginPath();q.moveTo(0,r*S);q.lineTo(396,r*S);q.stroke()}};
  paint(K,'cini',q=>{q.fillStyle='#f3f6f8';q.fillRect(0,0,396,h);
   /* washed sky */
   for(let i=0;i<46;i++)ell(q,rnd(i,1)*396,96+rnd(i,2)*70,30+rnd(i,3)*50,3+rnd(i,4)*5,`rgba(120,160,215,${.05+rnd(i,5)*.07})`);
   /* sun with a face */
   at(q,64,140,1,0,q=>{for(let i=0;i<16;i++){q.save();q.rotate(i*TAU/16);path(q,i%2?'M-2.4 -16L0 -26L2.4 -16Z':'M-2 -16Q3 -21 -1 -28Q-6 -21 -2 -16Z',i%2?M:B);q.restore()}circ(q,0,0,15,B);circ(q,0,0,13.4,'#eaf1fa');q.lineWidth=1.2;path(q,'M-7 -3q2.4 -2.6 5 0M2 -3q2.4 -2.6 5 0M0 -2l-1.6 5h3M-5 6q5 4.4 10 0','',B,1.2);circ(q,-7.5,3,2,L);circ(q,7.5,3,2,L)});
   const puff=(x,y,k)=>{for(const [c,d] of [[M,0],['#f3f6f8',1.8]])for(const [a,b,r] of [[-18,0,8],[-6,-5,11],[8,-3,10],[20,1,7]])circ(q,x+a*k,y+(b+d)*k,(r-d*.5)*k,c);ell(q,x,y+6*k,24*k,2.6*k,L)};puff(330,146,.9);puff(140,122,.62);
   /* sea: rows of brushed waves behind the lap */
   for(let r=0;r<11;r++){const y=SY+r*14.6;q.fillStyle=`rgba(110,155,215,${.1+r*.012})`;q.fillRect(0,y,396,14.6);for(let k=-1;k<17;k++){const x=k*26+(r%2)*13;path(q,`M${x} ${y+7}Q${x+7} ${y-1} ${x+13} ${y+5}Q${x+19} ${y+10} ${x+26} ${y+7}`,'',r%2?'rgba(79,127,203,.42)':'rgba(120,160,215,.5)',1.5)}}
   /* the painted lap */
   rope(q,E,19,'#f3f6f8');rope(q,E,16,B);rope(q,E,12.6,'#f3f6f8');for(let i=0;i<n;i++){const e=E[i],f=E[(i+1)%n],a=.55+.45*Math.sin(i*.11+Math.sin(i*.037)*3);for(const [d,w,c,k] of [[0,9,'#3f72c4',.8*a+.2],[2.4,3.4,B,a],[-2.6,1.6,'#dbe7f6',1-a*.6]]){q.globalAlpha=k;q.strokeStyle=c;q.lineWidth=w;q.lineCap='butt';q.beginPath();q.moveTo(e.x-e.ty*d,e.y+e.tx*d);q.lineTo(f.x-f.ty*d+f.tx*.3,f.y+f.tx*d+f.ty*.3);q.stroke()}}q.globalAlpha=1;
   /* border strip and corner tiles below */
   q.fillStyle='#f3f6f8';q.fillRect(0,324,396,h);q.fillStyle=B;q.fillRect(0,324,396,2.4);q.fillRect(0,356,396,2.4);q.fillStyle='#f2c230';q.fillRect(0,327.6,396,2.2);q.fillRect(0,352.4,396,2.2);
   for(let k=0;k<12;k++){const x=k*36;path(q,`M${x} 341Q${x+9} 330 ${x+18} 341T${x+36} 341`,'',B,2.6);path(q,`M${x+9} 337q-5 7 0 12q5 -5 0 -12zM${x+27} 345q-5 -7 0 -12q5 5 0 12z`,M);circ(q,x+18,341,2.6,'#f2c230');circ(q,x,341,2,B)}
   for(let r=0;r<8;r++)for(let k=0;k<11;k++){const x=k*S+18,y=360+r*S+18;if((r+k)%2)continue;q.globalAlpha=.13;for(let a=0;a<4;a++){q.save();q.translate(x,y);q.rotate(a*TAU/4);path(q,'M0 -2Q-8 -10 0 -17Q8 -10 0 -2Z',M);q.restore()}q.globalAlpha=1}});
  /* caravel */
  const bo=t?Math.sin(t*.07):0;at(g,222,SY+1+bo*1.4,.98,bo*.025,g=>{line(g,[[-17,-12],[-17,-60]],2,B);line(g,[[9,-14],[9,-73]],2.2,B);line(g,[[31,-14],[31,-48]],1.6,B);
   const sail=(d,c)=>{path(g,d,'#f6f9fc',B,1.7);if(c)path(g,c,L)};sail('M-31 -53Q-17 -57 -4 -53Q0 -36 -4 -22Q-18 -27 -31 -22Q-26 -37 -31 -53Z','M-9 -53Q-4 -53 -4 -53Q0 -36 -4 -22L-10 -24Q-5 -38 -9 -53Z');sail('M-6 -66Q9 -71 25 -66Q30 -44 25 -26Q9 -32 -6 -26Q0 -45 -6 -66Z','M18 -67L25 -66Q30 -44 25 -26L17 -28Q23 -46 18 -67Z');sail('M24 -28L46 -54Q48 -36 41 -22Z');
   line(g,[[11,-59],[11,-37]],3,M);line(g,[[3,-49],[19,-49]],3,M);path(g,'M9 -73q9 -4 15 1q-7 0 -15 4z',B);path(g,'M-17 -60q8 -4 13 1q-6 0 -13 3z',B);
   path(g,'M-45 -21L-29 -13H20L26 -22H48Q46 -4 34 5H-30Q-42 -4 -45 -21Z',B);path(g,'M-39 -11Q0 -3 44 -13M-34 -4Q0 3 39 -5','',L,1.3);for(let i=0;i<6;i++)circ(g,-20+i*8,-7.4,1.3,'#f3f6f8')});
  g.lineCap='round';for(let r=0;r<2;r++){g.strokeStyle=r?M:B;g.lineWidth=1.8;g.beginPath();for(let x=150;x<=292;x+=3){const y=SY+3+r*5+Math.sin(x*.2+t*.1+r*2)*2;x===150?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}
  for(const [x,y,s] of [[340,190,1],[52,196,-.8]])at(g,x+(t?Math.sin(t*.04)*6:0),y+(t?Math.sin(t*.1)*3:0),s,-.12,g=>{path(g,'M-15 3Q-4 -12 13 -2L19 0L13 3Q0 7 -9 4L-18 9L-16 3L-21 -2Z',B);path(g,'M-4 -6Q-2 -14 -8 -15Q-9 -9 -10 -4Z',B);circ(g,11,-1,1,'#fff')});
  paint(K,'derz',seams)}},

/* 5. Calçada portuguesa: thousands of cut stones. */
p5:{cls:'p-tas',title:T,sub:SUB,flat:1,fit:1,tilt:1,box:[.09,.245,.82,.225],ground:'#ece4d6',ink:'#1f1f23',
 full(o){const K=kit(o,480),{g,h,E,n,t}=K,s=6.2;
  paint(K,'kaldirim',q=>{q.fillStyle='#a89c89';q.fillRect(0,0,396,h);
   const J=(a,b)=>[(a+(b%2?.5:0)+(rnd(a,b*3+1)-.5)*.34)*s,(b+(rnd(a*2+5,b)-.5)*.34)*s];
   for(let b=-1;b<h/s+1;b++)for(let a=-2;a<396/s+2;a++){const p=J(a,b),x=p[0]+s/2,y=p[1]+s/2,[d]=near(E,x,y);
    /* wave pattern fades out under the header and the title */
    const v=Math.sin((y+Math.sin(x*.052)*15)*.157)>0,k=smooth((y-70)/40)*smooth((372-y)/34);let c=d<7.2?[38,38,44]:d<11.6?[250,246,238]:mix([240,233,221],v?[178,169,156]:[246,241,231],k);const r=(rnd(a+3,b+7)-.5)*(d<7.2?22:20);c=c.map(z=>z+r);
    const m=.62,w=s-m*2,j=i=>(rnd(a*5+i,b*7+i)-.5)*1.3;poly(q,[[p[0]+m+j(1),p[1]+m+j(2)],[p[0]+m+w+j(3),p[1]+m+j(4)],[p[0]+m+w+j(5),p[1]+m+w+j(6)],[p[0]+m+j(7),p[1]+m+w+j(8)]],css(c));
    if(d<7.2&&rnd(a,b+40)>.45){q.fillStyle='rgba(215,225,245,.28)';q.fillRect(p[0]+2,p[1]+1.6,w*.55,1.1)}}
   for(const [a,b,c,d] of [[0,0,150,.62],[352,398,480,.72]]){q.fillStyle=lin(q,0,a||b,0,c,a?[[0,'rgba(236,228,214,0)'],[.35,`rgba(236,228,214,${d})`],[1,`rgba(236,228,214,${d})`]]:[[0,`rgba(236,228,214,${d})`],[.6,`rgba(236,228,214,${d})`],[1,'rgba(236,228,214,0)']]);q.fillRect(0,a,396,(a?h:c)-a)}
   /* carnation left on the kerb */
   at(q,322,318,1.02,-.42,q=>{q.save();q.shadowColor='rgba(40,25,10,.5)';q.shadowBlur=4;q.shadowOffsetX=3;q.shadowOffsetY=5;q.strokeStyle='#4f8a3e';q.lineWidth=2.8;q.lineCap='round';q.beginPath();q.moveTo(-88,5);q.quadraticCurveTo(-45,-5,0,0);q.stroke();path(q,'M-50 -2Q-61 -17 -78 -18Q-69 -5 -50 -2ZM-36 -2Q-42 13 -60 17Q-55 4 -36 -2Z','#5f9d49');path(q,'M-3 -6Q12 -9 15 -6V6Q12 9 -3 6Z','#4f8a3e');q.restore();
    for(const [r,c,m] of [[19,'#a80f1f',15],[15.5,'#d41c2c',13],[11.5,'#ee3440',11],[7.5,'#c81727',9],[4,'#f2545c',7]]){q.fillStyle=c;q.beginPath();for(let i=0;i<=m*4;i++){const a=i/(m*4)*TAU,k=r*(i%4===0?.8:i%2?1.03:.95);q.lineTo(24+Math.cos(a)*k,Math.sin(a)*k*.96)}q.closePath();q.fill()}})});
  /* palm shadow */
  const sw=t?Math.sin(t*.04)*.05:0;g.save();g.globalAlpha=.24;g.translate(-30,372);g.rotate(sw);const c='#2b2118';line(g,[[0,0],[62,-96],[88,-158]],9,c);for(const a of [-2.7,-2.1,-1.5,-.95,-.4,.2,.8])  {const x=88,y=-158,L=78,ex=x+Math.cos(a)*L,ey=y+Math.sin(a)*L*.8+14;path(g,`M${x} ${y}Q${x+Math.cos(a)*L*.5} ${y+Math.sin(a)*L*.6-16} ${ex} ${ey}Q${x+Math.cos(a)*L*.55} ${y+Math.sin(a)*L*.5+4} ${x} ${y}Z`,c)}g.restore();
  /* pigeon */
  const wx=(t*.7)%150,px=44+(wx<75?wx:150-wx)*.8,f=wx<75?1:-1,nod=t?Math.sin(t*.5)*1.8:0;at(g,px,314,f*.92,0,g=>{ell(g,3,15,15,3,'rgba(40,30,20,.28)');line(g,[[-1,8],[-1,14]],1.4,'#e0526a');line(g,[[4,8],[4,14]],1.4,'#e0526a');path(g,'M-22 3Q-10 -7 2 -8Q8 -9 9 -15Q13 -18 16 -14Q17 -6 13 2Q8 10 -3 9Q-14 8 -22 3Z','#8d97a8');path(g,`M8 -8Q${9+nod} -15 ${12+nod} -17Q${17+nod} -17 ${17+nod} -12Q17 -5 13 0Q9 -2 8 -8Z`,'#4f7d78');path(g,'M-16 2Q-6 -6 4 -3Q0 6 -9 6Z','#6b7587');line(g,[[-9,-1],[-6,5]],1.6,'#39414f');circ(g,14+nod,-13.6,1.1,'#ff9d3c');path(g,`M${17+nod} -13.4l4.6 1.5l-4.6 1.1z`,'#333')})}},
});
/* 6. The tile panel in full: ships, light, cliffs, compass, carved frame. */
THEMES.p6={cls:'p-cini',title:T,sub:SUB,flat:1,fit:1,tilt:1,box:[.115,.29,.77,.21],ground:'#f3f6f8',ink:'#173f8f',
 full(o){const K=kit(o,480),{g,h,E,n,t}=K,D='#12357c',B='#1b4aa0',M='#4f7fcb',L='#a9c4ea',P='#dbe7f6',W='#f5f8fa',Au='#f0bd2a',S=36,SY=160,x0=20,x1=376,y0=106,y1=322;
  const ship=(q,x,y,s,f=1)=>at(q,x,y,s*f,0,q=>{for(const [a,b,w] of [[-20,-62,2],[8,-78,2.3],[32,-54,1.7]])line(q,[[a,-12],[a,b]],w,D);
   /* rigging */q.strokeStyle=M;q.lineWidth=.6;for(const [a,b,c,e] of [[-20,-62,-40,-16],[-20,-62,8,-14],[8,-78,-20,-14],[8,-78,32,-14],[8,-78,48,-24],[32,-54,50,-24],[8,-78,-46,-22],[-6,-14,8,-60],[20,-14,8,-60]]){q.beginPath();q.moveTo(a,b);q.lineTo(c,e);q.stroke()}line(q,[[-44,-20],[-62,-34]],1.8,D);
   const sail=(d,sh,cl)=>{path(q,d,W,D,1.5);q.save();q.clip(new Path2D(d));path(q,sh,L);for(const v of cl)path(q,v,'',M,.8);q.restore()};
   sail('M-34 -56Q-20 -60 -6 -56Q-2 -40 -6 -25Q-20 -30 -34 -25Q-29 -40 -34 -56Z','M-12 -58H0V-22H-12Q-6 -40 -12 -58Z',['M-28 -57Q-24 -41 -28 -27','M-20 -58Q-16 -42 -20 -28']);
   sail('M-8 -70Q8 -75 25 -70Q30 -48 25 -28Q8 -34 -8 -28Q-2 -48 -8 -70Z','M17 -74H32V-26H17Q24 -48 17 -74Z',['M-1 -71Q5 -50 -1 -31','M19 -71Q25 -50 19 -31']);
   sail('M-2 -84Q8 -87 18 -84L21 -75Q8 -78 -5 -75Z','M13 -87H24V-74H13Z',[]);sail('M24 -29L50 -60Q53 -38 45 -23Z','M40 -50L54 -62V-20H42Q48 -36 40 -50Z',['M30 -30Q42 -40 48 -52']);sail('M-59 -32L-34 -40L-37 -20Z','M-44 -38H-30V-18H-40Z',[]);
   /* cross on the main sail */path(q,'M7 -64h5l-1 9l9 -1v5l-9 -1l1 9h-5l1 -9l-9 1v-5l9 1z',Au,B,1);
   for(const [a,b] of [[-20,-62],[8,-86],[32,-54]])path(q,`M${a} ${b}q7 -5 15 0q-7 1 -15 5z`,B);
   path(q,'M-50 -23L-40 -14Q0 -8 24 -14V-25H52L49 -13Q46 0 36 7H-32Q-45 -2 -50 -23Z',B,D,1.2);path(q,'M24 -25H52L51 -20H24Z',M);path(q,'M-44 -15Q0 -4 50 -16M-40 -8Q0 2 46 -8M-36 -1Q0 7 41 0','',L,1);for(let i=0;i<7;i++){q.fillStyle=W;q.fillRect(-24+i*8,-6.6,3.2,3);q.fillStyle=D;q.fillRect(-23.2+i*8,-5.8,1.6,1.6)}for(let i=0;i<4;i++){q.fillStyle=Au;q.fillRect(28+i*5.4,-18,2.8,3.4)}for(let i=0;i<4;i++){circ(q,-14+i*11,-13.6,1.7,D)}});
  const dolphin=(q,x,y,s,r)=>at(q,x,y,s,r,q=>{path(q,'M-22 6C-18 -10 0 -16 13 -7L22 -4Q19 -1 13 -1C6 2 -6 2 -13 8L-18 17L-20 9L-29 7Z',B,D,.9);path(q,'M12 -2C4 1 -7 1 -14 7Q-6 6 0 5Q8 3 12 -2Z',P);path(q,'M-4 -11Q-6 -20 -13 -21Q-10 -14 -12 -8Z',B);path(q,'M2 1Q0 8 -6 11Q-6 5 -4 1Z',B);circ(q,12,-5,1.1,W);path(q,'M-16 0Q-6 -10 6 -9','',L,1)});
  paint(K,'cini6',q=>{q.fillStyle=W;q.fillRect(0,0,396,h);
   /* pattern tiles under the title, outlined and washed */
   for(let r=0;r<9;r++)for(let k=0;k<11;k++){const x=k*S+18,y=360+r*S+18;q.save();q.globalAlpha=.2;q.translate(x,y);for(let a=0;a<4;a++){q.save();q.rotate(a*TAU/4);path(q,'M0 -3Q-8 -9 0 -17Q8 -9 0 -3Z',(r+k)%2?M:L,B,.8);path(q,'M18 -18Q8 -17 7 -7Q17 -8 18 -18Z',L,B,.8);circ(q,0,-10,1.4,W);q.restore()}circ(q,0,0,2.6,Au);q.restore()}
   q.fillStyle=lin(q,0,352,0,470,[[0,'rgba(245,248,250,.72)'],[.8,'rgba(245,248,250,.6)'],[1,'rgba(245,248,250,0)']]);q.fillRect(0,352,396,120);
   /* the picture */
   q.save();q.beginPath();q.rect(x0,y0,x1-x0,y1-y0);q.clip();q.fillStyle=lin(q,0,y0,0,SY,[[0,'#bcd2ef'],[1,'#f7fafc']]);q.fillRect(x0,y0,360,SY-y0);
   for(let i=0;i<60;i++){const x=rnd(i,1)*396,y=y0+rnd(i,2)*44;line(q,[[x,y],[x+16+rnd(i,3)*34,y+(rnd(i,4)-.5)*2]],1+rnd(i,5)*2,`rgba(79,127,203,${.06+rnd(i,6)*.12})`)}
   /* sun */at(q,318,137,.86,0,q=>{for(let i=0;i<20;i++){q.save();q.rotate(i*TAU/20);path(q,i%2?'M-2 -15L0 -25L2 -15Z':'M-2 -15Q3 -20 -1 -29Q-6 -20 -2 -15Z',i%2?Au:B);q.restore()}circ(q,0,0,14.6,D);circ(q,0,0,13.2,'#fdf3cf');path(q,'M-7 -3q2.4 -2.6 5 0M2 -3q2.4 -2.6 5 0M0 -2l-1.6 5h3M-5 6q5 4.4 10 0','',D,1.2)});
   const puff=(x,y,k)=>{for(const [c,e] of [[M,0],[W,1.6]])for(const [a,b,r] of [[-22,1,7],[-10,-5,11],[6,-4,10],[20,1,8]])circ(q,x+a*k,y+(b+e)*k,(r-e*.5)*k,c);path(q,`M${x-14*k} ${y-2*k}q${5*k} ${-7*k} ${11*k} ${-1*k}M${x+3*k} ${y}q${6*k} ${-7*k} ${12*k} 0`,'',L,1.3);ell(q,x,y+7*k,28*k,2.4*k,L)};puff(146,124,.62);puff(272,122,.5);
   for(const [x,y] of [[160,146],[171,141],[281,146],[268,151]])path(q,`M${x-6} ${y-2}Q${x-2} ${y-4} ${x} ${y}Q${x+3} ${y-4} ${x+7} ${y-3}`,'',D,1.2);
   /* cliffs with arches, lighthouse, white village */
   path(q,`M${x0} ${SY+4}V128Q40 120 60 126L72 134L80 142Q92 143 98 150L104 ${SY+4}H92Q91 151 84 151Q77 152 77 ${SY+4}Z`,L,D,1.4);for(const d of [`M${x0} 138Q46 131 70 138`,`M${x0} 147Q46 141 78 148`,`M${x0} 155Q46 149 74 156`])path(q,d,'',M,1);for(let i=0;i<26;i++){const x=24+rnd(i,71)*48,y=134+rnd(i,72)*24;line(q,[[x,y],[x-2,y+5]],.8,M)}
   path(q,`M112 ${SY+4}L114 147Q119 142 124 147L127 ${SY+4}Z`,L,D,1.2);
   path(q,'M45 127L46.6 117H53.4L55 127Z',W,D,1.1);path(q,'M45.6 123.6H54.4L54 120.4H46Z',B);q.fillStyle=Au;q.fillRect(47.4,112.6,5.2,4.4);q.strokeStyle=D;q.lineWidth=.9;q.strokeRect(47.4,112.6,5.2,4.4);path(q,'M46 112.8Q50 107.4 54 112.8Z',B,D,.8);
   for(const [x,w,a] of [[24,10,8],[33,8,6],[62,8,7]]){q.fillStyle=W;q.fillRect(x,126-a,w,a+2);q.strokeStyle=D;q.lineWidth=.8;q.strokeRect(x,126-a,w,a+2);path(q,`M${x-1} ${126-a}L${x+w/2} ${121-a}L${x+w+1} ${126-a}Z`,Au,D,.8);q.fillStyle=B;q.fillRect(x+w/2-1,126-a+3,2,3)}
   path(q,`M${x1} ${SY+4}V146Q356 140 344 149L336 ${SY+4}Z`,L,D,1.2);path(q,`M${x1} 153Q358 147 342 155`,'',M,1);
   /* sea: scale waves, darker to the front */
   q.fillStyle=lin(q,0,SY,0,y1,[[0,'#d5e3f5'],[1,'#9fbfe9']]);q.fillRect(x0,SY,360,y1-SY);for(let r=0;r<18;r++){const y=SY+4+r*9.4;for(let k=-1;k<21;k++){const x=k*20+(r%2)*10;q.globalAlpha=.25+r*.02;q.lineWidth=1.1;q.strokeStyle=B;for(const z of [9,5.6]){q.beginPath();q.arc(x,y+9,z,Math.PI,TAU);q.stroke()}if(rnd(r,k)>.7){q.globalAlpha=.8;line(q,[[x-5,y+1],[x,y-1.4],[x+5,y+1]],1.4,W)}}}q.globalAlpha=1;
   ship(q,142,SY+3,.3);ship(q,284,SY+4,.36,-1);
   /* compass rose */at(q,70,196,.8,0,q=>{circ(q,0,0,19,W);q.strokeStyle=D;q.lineWidth=1.3;for(const r of [19,15.6]){q.beginPath();q.arc(0,0,r,0,TAU);q.stroke()}for(let i=0;i<8;i++){const a=i*TAU/8,l=i%2?14:23;for(const f of [-1,1])poly(q,[[0,0],[Math.cos(a+f*.4)*6,Math.sin(a+f*.4)*6],[Math.cos(a)*l,Math.sin(a)*l]],f>0?(i%2?M:D):(i%2?W:Au))}});
   /* the lap */
   rope(q,E.map(e=>({x:e.x+1.5,y:e.y+3})),21,'rgba(18,53,124,.25)');rope(q,E,20.5,W);rope(q,E,17,D);rope(q,E,13.6,W);for(let i=0;i<n;i++){const e=E[i],f=E[(i+1)%n],a=.55+.45*Math.sin(i*.11+Math.sin(i*.037)*3);for(const [d,w,c,k] of [[0,10,'#3767ba',.78*a+.22],[2.8,3.6,D,a],[-2.8,1.8,P,1-a*.55]]){q.globalAlpha=k;q.strokeStyle=c;q.lineWidth=w;q.lineCap='butt';q.beginPath();q.moveTo(e.x-e.ty*d,e.y+e.tx*d);q.lineTo(f.x-f.ty*d+f.tx*.3,f.y+f.tx*d+f.ty*.3);q.stroke()}}q.globalAlpha=1;
   for(let i=0;i<n;i+=3){const e=E[i],k=(rnd(i,5)-.5)*4;line(q,[[e.x-e.ty*k,e.y+e.tx*k],[e.x-e.ty*k+e.tx*5,e.y+e.tx*k+e.ty*5]],.7,i%2?'rgba(245,248,250,.65)':'rgba(18,53,124,.4)')}q.restore();
   /* frame: laurel sides, scroll strips, corner rosettes */
   const strip=(y)=>{q.fillStyle=W;q.fillRect(0,y,396,20);for(const [a,w,c] of [[0,2,D],[2.8,1.5,Au],[15.7,1.5,Au],[18,2,D]]){q.fillStyle=c;q.fillRect(0,y+a,396,w)}for(let k=0;k<17;k++){const x=k*24-6,s=k%2?1:-1;path(q,`M${x} ${y+10}Q${x+6} ${y+10-s*7} ${x+12} ${y+10}T${x+24} ${y+10}`,'',B,1.7);path(q,`M${x+6} ${y+10-s*3.6}q-1 ${s*7} 6 ${s*6}q1 ${-s*5} -6 ${-s*6}Z`,M);path(q,`M${x+16} ${y+10+s*3}q5 ${-s*8} 7 ${-s*4}q0 ${s*4} -7 ${s*4}Z`,M);circ(q,x+12,y+10,1.7,Au)}};
   for(const [x,f] of [[0,1],[x1,-1]]){q.fillStyle=W;q.fillRect(x,y0,20,y1-y0);q.fillStyle=D;q.fillRect(f>0?18:x1,y0,2,y1-y0);q.fillStyle=Au;q.fillRect(f>0?15:x1+3.6,y0,1.4,y1-y0);const c=f>0?8:388;line(q,[[c,y0],[c,y1]],1.2,B);for(let y=y0+4;y<y1;y+=12){path(q,`M${c} ${y+9}q-8 -2 -6 -9q6 1 6 9zM${c} ${y+9}q8 -2 6 -9q-6 1 -6 9z`,(y/12|0)%2?B:M);circ(q,c,y+1,1.3,Au)}}
   strip(y0-16);strip(y1-1);for(const [x,y] of [[10,y0-6],[386,y1+9],[10,y1+9],[386,y0-6]]){q.fillStyle=W;q.fillRect(x-10,y-10,20,20);q.strokeStyle=D;q.lineWidth=1.6;q.strokeRect(x-9,y-9,18,18);for(let i=0;i<8;i++){q.save();q.translate(x,y);q.rotate(i*TAU/8);path(q,'M0 0Q-3 -5 0 -8Q3 -5 0 0Z',i%2?M:B);q.restore()}circ(q,x,y,2,Au)}});
  const bo=t?Math.sin(t*.07):0;at(g,214,SY+7+bo*1.3,1,bo*.022,g=>ship(g,0,0,.7));
  g.lineCap='round';for(let r=0;r<3;r++){g.strokeStyle=[D,W,B][r];g.lineWidth=[1.8,1.5,1.2][r];g.beginPath();for(let x=172;x<=258;x+=3){const y=SY+9+r*3+Math.sin(x*.22+t*.1+r*2)*1.8;x===172?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}
  const j=t?Math.sin(t*.06):0;dolphin(g,330,184-j*3,.62,-.12+j*.12);dolphin(g,354,193+j*2,.42,.02-j*.1);
  /* glaze, joints, hairline cracks and one chipped corner */
  paint(K,'derz6',q=>{for(let r=0;r<18;r++)for(let k=0;k<11;k++){const v=rnd(r,k);q.fillStyle=v>.5?`rgba(255,255,255,${(v-.5)*.2})`:`rgba(40,70,130,${(.5-v)*.13})`;q.fillRect(k*S,r*S,S,S);q.fillStyle='rgba(255,255,255,.55)';q.fillRect(k*S+1.2,r*S+1.2,S-2.4,1);q.fillRect(k*S+1.2,r*S+1.2,.9,S-2.4);q.fillStyle='rgba(30,50,100,.12)';q.fillRect(k*S+1,r*S+S-2,S-2,1.2)}q.strokeStyle='rgba(66,84,120,.5)';q.lineWidth=.9;for(let k=0;k<12;k++){q.beginPath();q.moveTo(k*S,0);q.lineTo(k*S,h);q.stroke()}for(let r=0;r<19;r++){q.beginPath();q.moveTo(0,r*S);q.lineTo(396,r*S);q.stroke()}
   for(let i=0;i<16;i++){let x=rnd(i,81)*396,y=rnd(i,82)*h,a=rnd(i,83)*6;const p=[[x,y]];for(let k=0;k<6;k++){a+=(rnd(i,k+90)-.5)*1.2;x+=Math.cos(a)*5;y+=Math.sin(a)*5;p.push([x,y])}line(q,p,.5,'rgba(60,75,110,.4)')}})}};

/* 7. The sea cave with everything in it. */
THEMES.p7={cls:'p-magara',title:T,sub:SUB,flat:1,fit:1,tilt:1,box:[.115,.2,.77,.21],ground:'#0a5a70',ink:'#fff6dc',
 full(o){const K=kit(o,480),{g,h,E,n,t}=K,b=bb(E),cx=b.x+b.w/2,Y=302,out=outward(E);
  const bird=(q,x,y,s,f,c)=>path(q,`M${x-7*s} ${y-2*s-f}Q${x-3*s} ${y-4*s} ${x} ${y}Q${x+3*s} ${y-4*s} ${x+7*s} ${y-2*s-f}`,'',c,1.5*s);
  paint(K,'magara7',q=>{q.fillStyle='#3d160c';q.fillRect(0,0,396,h);
   const wob=k=>E.map((e,i)=>({x:e.x+Math.sin(i*.09+k*1.3)*k*.6+Math.sin(i*.31+k)*k*.16,y:e.y+Math.cos(i*.07+k*2.1)*k*.6}));
   const C=['#ffe0a0','#f9ba58','#f6cb7c','#e9983c','#f0ab54','#d67a30','#e18f42','#c26628','#cd7834','#a75020','#b35c28','#8c3d18','#99481f','#742f12','#7e3816','#5b2410'];
   for(let k=15;k>=0;k--){const w=13+k*k*.62+k*13,P=wob(k);rope(q,P.map(e=>({x:e.x,y:e.y+2.4})),w+3,'rgba(60,18,4,.34)');rope(q,P,w,C[k]);rope(q,P,w-2.4,'rgba(255,238,190,.16)');rope(q,P,w-4.4,C[k]);if(k<11){rope(q,P,w-7-k*.5,'rgba(110,40,10,.18)');rope(q,P,w-8.4-k*.5,C[k])}}
   /* pits, pebbles in the sandstone, vertical water stains */
   for(let i=0;i<2600;i++){const x=rnd(i,1)*396,y=rnd(i,2)*310,r=.3+rnd(i,3)**3*2.2;circ(q,x+.5,y+.6,r,'rgba(255,232,175,.2)');circ(q,x,y,r,i%3?'rgba(70,22,2,.17)':'rgba(255,225,160,.16)')}
   for(let i=0;i<46;i++){const e=E[Math.floor(rnd(i,11)*n)],[a,c]=out(e),d=12+rnd(i,12)*14,l=18+rnd(i,13)*46;line(q,[[e.x+a*d,e.y+c*d],[e.x+a*(d+l),e.y+c*(d+l)]],1+rnd(i,14)*3,i%2?'rgba(90,32,8,.1)':'rgba(255,225,160,.1)')}
   for(let i=0;i<14;i++){let x=rnd(i,16)*396,y=96+rnd(i,17)*190,a=rnd(i,18)*6;if(near(E,x,y)[0]<24)continue;const p=[[x,y]];for(let k=0;k<8;k++){a+=(rnd(i,k+20)-.5)*1.3;x+=Math.cos(a)*6;y+=Math.sin(a)*6;p.push([x,y])}line(q,p.map(([x,y])=>[x+1,y+1]),.9,'rgba(255,226,165,.35)');line(q,p,1,'rgba(65,20,4,.5)')}
   q.fillStyle=rad(q,cx,190,120,320,[[0,'rgba(45,12,5,0)'],[.7,'rgba(45,12,5,.5)'],[1,'rgba(45,12,5,.95)']]);q.fillRect(0,0,396,h);q.fillStyle=lin(q,0,0,0,112,[[0,'rgba(45,12,5,.85)'],[1,'rgba(45,12,5,0)']]);q.fillRect(0,0,396,112);
   /* three mouths to the sea: rock thickness, sky, far stacks */
   const arch=(x,w,top)=>{const d=k=>`M${x-w-k} ${Y+8}V${top+26}C${x-w-k} ${top+6-k} ${x-w*.45} ${top-k} ${x} ${top-k}S${x+w+k} ${top+6-k} ${x+w+k} ${top+26}V${Y+8}Z`;path(q,d(9),'rgba(70,24,6,.5)');path(q,d(5),'#f3b25a');path(q,d(2.6),'#a4531f');q.save();q.clip(new Path2D(d(0)));q.fillStyle=lin(q,0,top,0,Y-10,[[0,'#6fc6ee'],[1,'#e9f8f0']]);q.fillRect(x-w-2,top-2,2*w+4,Y);q.fillStyle=lin(q,0,Y-13,0,Y+8,[[0,'#1686a8'],[1,'#33c7c6']]);q.fillRect(x-w-2,Y-13,2*w+4,24);path(q,`M${x-w} ${Y-10}V${Y-24}Q${x-w+9} ${Y-31} ${x-w+15} ${Y-22}L${x-w+18} ${Y-10}Z`,'#e39a48');path(q,`M${x+w*.45} ${Y-11}l2 -13q5 -5 9 0l3 13z`,'#d98a3c');for(let i=0;i<7;i++)line(q,[[x-w+rnd(i,x)*w*2,Y-9+i*2],[x-w+rnd(i,x)*w*2+7,Y-9+i*2]],.9,'rgba(255,255,255,.7)');q.restore()};
   arch(52,38,246);arch(346,36,250);
   /* beach */
   q.fillStyle=lin(q,0,Y,0,h,[[0,'#46d5cb'],[.07,'#1fa8b4'],[.25,'#0e7389'],[1,'#073f55']]);q.fillRect(0,Y,396,h);
   path(q,`M88 ${Y+9}Q100 ${Y-14} 150 ${Y-17}Q210 ${Y-22} 262 ${Y-16}Q304 ${Y-12} 314 ${Y+6}Q300 ${Y+31} 202 ${Y+33}Q104 ${Y+32} 88 ${Y+9}Z`,'rgba(190,245,230,.45)');
   path(q,`M98 ${Y+5}Q112 ${Y-14} 152 ${Y-17}Q210 ${Y-22} 260 ${Y-16}Q298 ${Y-11} 304 ${Y+4}Q288 ${Y+22} 202 ${Y+24}Q114 ${Y+23} 98 ${Y+5}Z`,lin(q,0,Y-20,0,Y+24,[[0,'#d9a35a'],[.35,'#ffe9b4'],[.8,'#f7d48b'],[1,'#d9a75c']]));
   for(let i=0;i<300;i++){const a=rnd(i,31)*6.3,r=Math.sqrt(rnd(i,32));circ(q,201+Math.cos(a)*r*94,Y+3+Math.sin(a)*r*17,.5,i%2?'rgba(140,85,30,.35)':'rgba(255,255,235,.7)')}for(let i=0;i<5;i++)path(q,`M${128+i*30} ${Y+9+i%2*5}q8 -3 16 0t16 0`,'','rgba(170,110,45,.35)',1);
   /* wall foot and rocks */for(const [x,y,s] of [[104,Y+3,1],[116,Y-3,.6],[300,Y+2,.9],[288,Y-5,.6]]){path(q,`M${x-11*s} ${y+4*s}Q${x-10*s} ${y-8*s} ${x} ${y-9*s}Q${x+11*s} ${y-7*s} ${x+12*s} ${y+4*s}Z`,'#8e431b');path(q,`M${x-7*s} ${y-3*s}Q${x-3*s} ${y-8*s} ${x+5*s} ${y-6*s}`,'','#f0b264',1.4)}
   /* clear water below: caustic net, sand and weed on the bottom */
   for(let r=0;r<17;r++)for(let k=-1;k<13;k++){const x=k*34+(r%2)*17+(rnd(r,k)-.5)*12,y=Y+34+r*17+(rnd(k,r)-.5)*7;q.globalAlpha=.2*(1-r/18);path(q,`M${x} ${y}q8 -8 17 -3q9 5 17 -1M${x+17} ${y-3}q-3 9 4 15`,'','#c9fff0',1.6)}q.globalAlpha=1;
   for(let i=0;i<9;i++)ell(q,rnd(i,51)*396,470+rnd(i,52)*110,20+rnd(i,53)*30,6+rnd(i,54)*8,'rgba(3,40,56,.32)');
   /* people, towels, parasols */
   const guy=(x,y,c,f)=>{ell(q,x+6,y+12,7,1.3,'rgba(120,70,20,.4)');line(q,[[x-1,y+5],[x-1.6,y+12]],1.5,'#8a4c28');line(q,[[x+1,y+5],[x+2,y+12]],1.5,'#8a4c28');line(q,[[x,y-1],[x,y+5]],3.4,c);line(q,[[x,y],[x+f*5,y-(f>0?4:-3)]],1.3,'#8a4c28');circ(q,x,y-4.4,2.4,'#8a4c28');path(q,`M${x-2.5} ${y-5}a2.5 2.5 0 0 1 5 0z`,'#2d1710')};
   const sh=(x,y,c)=>{ell(q,x+7,y+9,12,2.6,'rgba(120,70,20,.35)');line(q,[[x,y-9],[x+1,y+9]],1.3,'#fff3d8');for(let i=0;i<6;i++){const a=x-13+i*4.33;path(q,`M${x} ${y-13}Q${a+1} ${y-9} ${a} ${y-1}Q${a+2.2} ${y-3} ${a+4.33} ${y-1}Q${a+3} ${y-9} ${x} ${y-13}Z`,i%2?'#fff8e8':c)}};
   for(const [x,y,c] of [[150,Y+3,'#1f6fb8'],[250,Y+6,'#d3322e']]){poly(q,[[x+8,y+4],[x+24,y+2],[x+28,y+7],[x+11,y+9]],c);line(q,[[x+13,y+5],[x+16,y+8]],1.2,'#fff')}
   sh(150,Y-3,'#d3322e');sh(249,Y,'#1f8a5b');guy(190,Y-4,'#1f5fae',1);guy(200,Y-3,'#e8742a',-1);guy(224,Y+4,'#d3322e',1);
   /* grass and roots over the edge */
   for(let i=0;i<150;i++){const e=E[Math.floor(rnd(i,61)*n)],[a,c]=out(e);if(rnd(i,62)<.42)continue;const x=e.x+a*3,y=e.y+c*3,l=4+rnd(i,63)*8;path(q,`M${x} ${y}q${a*3+(rnd(i,64)-.5)*5} ${c*2+l*.4} ${a*2+(rnd(i,65)-.5)*6} ${l}`,'',pick(['#3f7a35','#6a9d3f','#2f5f2c','#8db04a'],rnd(i,66)),1.2)}});
  /* sky through the roof */
  g.save();trace(g,E);g.clip();g.fillStyle=lin(g,0,b.y,0,b.y+b.h,[[0,'#1277cc'],[.6,'#5cb8ec'],[1,'#bfeaf7']]);g.fillRect(b.x-4,b.y-4,b.w+8,b.h+8);sunDisc(g,b.x+b.w*.87,b.y+b.h*.56,13);for(let i=0;i<4;i++){const s=[1,.7,.85,.6][i],x=b.x+((i*92+34+t*.35)%(b.w+60))-30,y=b.y+b.h*[.78,.5,.88,.66][i];for(const [c,e] of [['rgba(150,195,225,.8)',2],['#fff',0]])for(const [a,q,r] of [[-14,1,6],[-4,-3,9],[8,-1,8],[17,2,5]])circ(g,x+a*s,y+(q+e)*s,r*s,c)}
  for(let i=0;i<3;i++)bird(g,b.x+b.w*(.36+i*.09)+(t?Math.sin(t*.03+i)*12:0),b.y+b.h*(.86-i*.05),.75,t?Math.sin(t*.3+i)*2:0,'#fff');g.restore();
  /* rock thickness, lit edge */
  rope(g,E.map(e=>({x:e.x,y:e.y+2})),9.5,'#74300f');rope(g,E,7.4,'#c4702c');rope(g,E.map(e=>({x:e.x,y:e.y-1})),5,'#ffe3a4');rope(g,E,1.5,'#fffdf0');
  paint(K,'ot7',q=>{for(let i=0;i<130;i++){const e=E[Math.floor(rnd(i,67)*n)],[a,c]=out(e);if(rnd(i,68)<.5||c<-.2)continue;const x=e.x-a*1.5,y=e.y-c*1.5-2,l=5+rnd(i,69)*10;path(q,`M${x} ${y}q${(rnd(i,70)-.5)*5} ${l*.5} ${(rnd(i,71)-.5)*6} ${l}`,'',pick(['#4d8a3a','#7fae45','#2f6a30'],rnd(i,72)),1.15);if(i%6===0)circ(q,x+(rnd(i,71)-.5)*6,y+l,1.3,'#ffd23f')}});
  /* light: soft shafts with dust */
  const s=t?Math.sin(t*.03)*8:0,y2=b.y+b.h+4;g.save();g.globalCompositeOperation='screen';for(const [a,c,w0,w1,al] of [[-100,-58,34,60,.3],[-52,-26,22,34,.24],[-12,2,40,56,.38],[50,40,36,62,.44],[98,78,18,34,.28]])poly(g,[[cx+a-w0/2,y2],[cx+a+w0/2,y2],[cx+c+w1/2+s,Y+12],[cx+c-w1/2+s,Y+12]],lin(g,0,y2,0,Y+14,[[0,'rgba(255,236,170,0)'],[.25,`rgba(255,236,170,${al})`],[1,'rgba(255,240,190,.08)']]));for(let i=0;i<40;i++){const f=(rnd(i,3)+t*.003)%1;circ(g,cx-90+rnd(i,4)*180+s*f,y2+f*(Y-y2),.5+rnd(i,5)*.8,`rgba(255,245,205,${.65*Math.sin(f*Math.PI)})`)}g.restore();
  /* foam, painted fishing boat, swimmer, kayak */
  const wv=t?Math.sin(t*.08):0;path(g,`M92 ${Y+9+wv}Q110 ${Y+27+wv} 202 ${Y+28+wv}Q294 ${Y+27+wv} 310 ${Y+8+wv}`,'','rgba(255,255,255,.92)',2);path(g,`M84 ${Y+14-wv}Q108 ${Y+35-wv} 202 ${Y+35-wv}Q300 ${Y+34-wv} 318 ${Y+12-wv}`,'','rgba(255,255,255,.45)',1.2);
  at(g,344+(t?Math.sin(t*.03)*4:0),Y+15+wv,1,wv*.03,g=>{ell(g,0,6,26,3.4,'rgba(3,50,66,.4)');path(g,'M-25 -7Q-22 5 -13 6H15Q26 3 30 -12Q20 -5 0 -5Q-16 -5 -25 -7Z','#1f6fb8','#12355f',.8);path(g,'M-24 -4Q-10 0 2 0Q20 -1 29 -9','','#ffd23f',2);path(g,'M-22 0Q-6 4 6 3Q18 3 26 -4','','#e0392f',1.6);circ(g,21,-3.6,2.1,'#fff');circ(g,21.6,-3.6,1,'#111');g.fillStyle='#fff6e2';g.fillRect(-13,-15,11,10);g.fillStyle='#1f6fb8';g.fillRect(-11,-12.6,7,4);line(g,[[4,-5],[4,-21]],1.2,'#7b4a26');path(g,'M4 -21l8 2.6l-8 2.6z','#e0392f')});
  const kx=48+(t?Math.sin(t*.025)*12:0);ell(g,kx,Y+18,19,2.4,'rgba(3,50,66,.35)');path(g,`M${kx-19} ${Y+13}Q${kx} ${Y+22} ${kx+19} ${Y+13}Q${kx} ${Y+16} ${kx-19} ${Y+13}Z`,'#ff7a2e');line(g,[[kx,Y+14],[kx,Y+7]],3.6,'#17315f');circ(g,kx,Y+3.6,2.5,'#8a4c28');line(g,[[kx-12,Y+13],[kx+12,Y+4]],1.2,'#fff');for(const [x,y,r] of [[kx-13.4,Y+13.6,-.3],[kx+13.4,Y+3.4,-.3]])ell(g,x,y,3,1.4,'#ffd23f',r);
  /* a small shoal in the clear water */
  for(let i=0;i<9;i++){const x=((250+i*13+(i%3)*5+t*.5)%440)-20,y=462+(i*19%34);at(g,x,y,.62,0,g=>{path(g,'M-9 0Q0 -6 10 0Q0 6 -9 0ZM-8 0L-14 -4V4Z','rgba(190,240,235,.5)')})}}};
}

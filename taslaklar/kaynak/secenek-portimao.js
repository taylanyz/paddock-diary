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
});}

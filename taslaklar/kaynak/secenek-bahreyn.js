/* Five Bahrain ideas. */
Object.assign(THEMES,{

/* 1. Tree of Life: the lap is its root under the sand. */
b1:{cls:'b-agac',title:'<b>Bahrain</b><small>International Circuit, Sakhir</small>',sub:()=>'5,412 km, 15 viraj',flat:1,fit:1,tilt:1,box:[.145,.235,.71,.3],ground:'#2c1218',ink:'#ffe9c4',
 full(o){const K=kit(o,400),{g,h,E,n,t}=K,G=132,out=outward(E),TX=214;
  paint(K,'agac',q=>{q.fillStyle=lin(q,0,0,0,G+8,[[0,'#170c33'],[.45,'#552357'],[.78,'#c9503f'],[1,'#ffb04d']]);q.fillRect(0,0,396,h);starry(q,70,96);
   glow(q,TX,G,130,'rgba(255,226,150,.75)','rgba(255,180,90,0)');circ(q,TX,G-10,31,'#ffe7a3');
   path(q,`M0 ${G-9}Q70 ${G-27} 150 ${G-6}T290 ${G-12}T396 ${G-20}V${G+30}H0Z`,'#a8452f');
   path(q,`M0 ${G+4}Q60 ${G-6} 130 ${G+1}Q200 ${G-10} 262 ${G+2}Q330 ${G+10} 396 ${G-4}V${h}H0Z`,lin(q,0,G,0,h,[[0,'#d98a45'],[.05,'#a65432'],[.2,'#6b2b26'],[.5,'#3c161b'],[1,'#250e15']]));
   /* strata and grains */
   for(let k=0;k<9;k++){q.strokeStyle=k%2?'rgba(255,190,110,.13)':'rgba(20,5,10,.25)';q.lineWidth=1.4+k*.2;q.beginPath();for(let x=0;x<=396;x+=12){const y=G+24+k*26+Math.sin(x*.017+k*1.7)*7;x?q.lineTo(x,y):q.moveTo(x,y)}q.stroke()}
   for(let i=0;i<420;i++){const y=G+8+rnd(i,3)**1.4*(h-G);circ(q,rnd(i,4)*396,y,.4+rnd(i,5)*1.1,i%3?'rgba(255,205,140,.22)':'rgba(15,3,8,.35)')}
   /* rootlets */
   const root=(x,y,a,l,w,d)=>{if(d<1||w<.35)return;const p=[[x,y]];for(let s=0;s<6;s++){a+=(rnd(x+s,y+d)-.5)*.75;x+=Math.cos(a)*l/6;y+=Math.sin(a)*l/6;if(y<G+9){y=G+9;a=-a}p.push([x,y])}line(q,p,w,'#c77f45');root(x,y,a-.45,l*.66,w*.6,d-1);root(x,y,a+.5,l*.6,w*.55,d-1)};
   walk(E,34).forEach((e,i)=>{const [nx,ny]=out(e),s=i%5===3||e.y>bb(E).y+bb(E).h-22&&ny>0?-1:1;root(e.x,e.y,Math.atan2(ny*s,nx*s)+(rnd(i,8)-.5),14+rnd(i,9)*17,2.3,3)});
   /* main roots down to the lap */
   const tops=[...E].filter(e=>e.y<bb(E).y+48);for(const [s,x] of [[-1,92],[0,190],[1,262]]){const e=tops.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);for(const [w,c] of [[8,'#5b2a1b'],[5.4,'#c98244']]){q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.beginPath();q.moveTo(TX+s*5,G-4);q.bezierCurveTo(TX+s*14,G+18,e.x-s*8,e.y-26,e.x,e.y);q.stroke()}}
   q.save();q.shadowColor='#ffb347';q.shadowBlur=22;rope(q,E,9,'#ffb347');q.restore();rope(q,E,13,'#4b2016');rope(q,E,10,'#c27a40');rope(q,E,6,'#ffc56b');rope(q,E,2.2,'#fff2c4');
   /* the tree: low, wide, many trunks */
   const tips=[],br=(x,y,a,l,w,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l*.82;q.strokeStyle='#2c1014';q.lineWidth=w;q.lineCap='round';q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+Math.cos(a-.3)*l*.5,y+Math.sin(a-.3)*l*.5,x2,y2);q.stroke();if(d<3)tips.push([x2,y2]);if(d)for(const s of [-.5,.05,.55])br(x2,y2,a+s+(rnd(x2,y2)-.5)*.3,l*.68,w*.62,d-1)};
   br(TX-5,G+1,-2.25,29,7,3);br(TX+4,G+1,-.95,29,7,3);br(TX,G+1,-1.6,31,7.5,3);
   tips.forEach(([x,y],i)=>{circ(q,x,y,4+rnd(i,1)*4.5,'#1f3a22')});tips.forEach(([x,y],i)=>{circ(q,x+1,y-2.5,2+rnd(i,2)*3.4,pick(['#3f6b31','#5c8a3a','#35592d'],rnd(i,6)))});tips.forEach(([x,y],i)=>{if(i%3===0)circ(q,x+2,y-4.5,1.5,'#d9c75c')})});
  if(t)for(let k=0;k<3;k++)for(let j=0;j<20;j++){const e=E[Math.floor(t*2.2+k*n/3-j*1.4+n*9)%n];circ(g,e.x,e.y,5*(1-j/20),`rgba(255,250,215,${(1-j/20)*.55})`)}
  for(let i=0;i<5;i++){const f=((t*.006+i*.21)%1),x=TX-34+i*19+Math.sin(f*9+i)*9;if(t)ell(g,x,94+f*36,2.2,1.1,'#8fb04a',f*8)}}},

/* 2. Pearl divers: the lap is the string, the diver hangs in the infield. */
b2:{cls:'b-inci',title:'<b>Bahrain</b><small>International Circuit, Sakhir</small>',sub:()=>'5,412 km, 15 viraj',flat:1,fit:1,tilt:1,box:[.13,.213,.74,.312],ground:'#062a3d',ink:'#fff3ea',
 full(o){const K=kit(o,480),{g,h,E,n,t}=K,S=112,b=bb(E),DX=b.x+b.w*.505;
  paint(K,'deniz',q=>{q.fillStyle=lin(q,0,0,0,S,[[0,'#2a1c55'],[.5,'#a2456f'],[1,'#ffb487']]);q.fillRect(0,0,396,S);starry(q,34,60,5);circ(q,64,S+2,24,'#ffe3b0');
   for(const [x,y,w] of [[30,104,70],[250,112,90],[330,98,60]])ell(q,x,y,w/2,2.2,'rgba(255,225,205,.4)');
   q.fillStyle=lin(q,0,S,0,h,[[0,'#2f9fae'],[.16,'#12738c'],[.45,'#0a4660'],[1,'#051f31']]);q.fillRect(0,S,396,h);
   for(let i=0;i<7;i++){const x=20+i*60;poly(q,[[x,S],[x+20,S],[x+20+(i-3)*22+26,395],[x+(i-3)*22-14,395]],lin(q,0,S,0,390,[[0,'rgba(190,245,235,.2)'],[1,'rgba(190,245,235,0)']]))}
   for(let i=0;i<26;i++){const x=52+(rnd(i,2)-.5)*(30+i*2);ell(q,x,S+2+i*.9,9-i*.25,.8,'rgba(255,232,190,.75)')}
   /* sea floor */
   path(q,`M0 334Q70 318 150 332T300 328T396 334V${h}H0Z`,lin(q,0,318,0,h,[[0,'#2c6f77'],[.16,'#124a5b'],[1,'#062636']]));
   for(let i=0;i<30;i++){const x=rnd(i,1)*396,hh=8+rnd(i,2)*20;q.strokeStyle=i%2?'#1f7f74':'#2a9a80';q.lineWidth=2;q.lineCap='round';q.beginPath();q.moveTo(x,340);q.quadraticCurveTo(x+(rnd(i,3)-.5)*14,340-hh/2,x+(rnd(i,4)-.5)*12,340-hh);if(x<50||x>330)q.stroke()}
   /* the string */
   rope(q,E,14,'rgba(3,24,38,.4)');rope(q,E,1.6,'#e9cfa3');
   walk(E,Math.round(E.len/10.6)).forEach((e,i)=>{const r=5.6;circ(q,e.x+1,e.y+1.8,r,'rgba(3,20,32,.55)');q.fillStyle=rad(q,e.x-1.8,e.y-2.1,.3,r*1.35,[[0,'#ffffff'],[.35,'#fdeee6'],[.68,i%3?'#e6c5c7':'#cfd6da'],[1,'#8d93a8']]);q.beginPath();q.arc(e.x,e.y,r,0,TAU);q.fill();circ(q,e.x-1.9,e.y-2.2,1.3,'#fff')});
   /* open oyster with the one big pearl, in the lower infield */
   at(q,b.x+b.w*.36,b.y+b.h*.93-4,.82,0,q=>{const fan=(s,c,l)=>{path(q,`M-30 0C-34 ${-22*s} -14 ${-34*s} 2 ${-33*s}C22 ${-33*s} 36 ${-18*s} 30 0Z`,c);for(let i=-3;i<4;i++)line(q,[[i*3,0],[i*8.4,-29*s+Math.abs(i)*3]],1,l)};fan(1,'#d9b7b9','rgba(120,80,105,.45)');path(q,'M-30 0C-26 13 26 13 30 0Q0 -9 -30 0Z','#7d6a72');ell(q,0,-1,25,5,'#f7dcd6');q.fillStyle=rad(q,-3,-8,.5,11,[[0,'#fff'],[.5,'#fbe8e2'],[1,'#b2a4b8']]);q.beginPath();q.arc(0,-5,8,0,TAU);q.fill()})});
  const bob=t?Math.sin(t*.07)*1.6:0,dy=t?Math.sin(t*.045)*5:0,y0=b.y+b.h*.3+dy;
  /* dhow */
  at(g,DX+8,S+bob,1,bob*.008,g=>{path(g,'M4 -8L4 -72','', '#3a1d1a',2.6);path(g,'M-34 -20Q4 -48 40 -78Q38 -36 20 -13Q-8 -14 -34 -20Z','#fff0d8');path(g,'M40 -78Q38 -36 20 -13L10 -13Q28 -42 40 -78Z','#e8c7a2');line(g,[[-37,-18],[43,-81]],2,'#3a1d1a');path(g,'M-46 -13Q-40 6 -26 7H30Q44 4 54 -18L46 -11Q0 -5 -46 -13Z','#4a231c');line(g,[[-44,-10],[0,-4],[48,-12]],1.4,'#e9a55a');for(const x of [-22,-8])at(g,x,-9,1,0,g=>{path(g,'M-4 2Q-5 -9 0 -9Q5 -9 4 2Z','#f3e3d0');circ(g,0,-12,2.9,'#8a4f35');path(g,'M-3 -12Q0 -17 3 -12Z','#c8202f')})});
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.3;for(let r=0;r<2;r++){g.beginPath();for(let x=0;x<=396;x+=6){const y=S+r*5+Math.sin(x*.11+t*.08+r*2)*1.2;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  /* rope and diver, head down */
  g.strokeStyle='#f1dcb8';g.lineWidth=1.1;g.beginPath();g.moveTo(DX-6,S+4);g.quadraticCurveTo(DX+8,(S+y0)/2,DX+1,y0+30);g.stroke();
  at(g,DX,y0,.98,0,g=>{const k=t?Math.sin(t*.25)*4:0,sk='#a8623f';line(g,[[0,14],[-4+k*.3,2],[-6+k,-13]],5,sk);line(g,[[2,14],[6-k*.3,2],[7-k,-14]],5,sk);line(g,[[0,13],[0,33]],8.4,sk);path(g,'M-5 9H6L5 19H-4Z','#f3ead9');line(g,[[2,31],[8,39],[3,48]],3.6,sk);line(g,[[-2,31],[-9,38],[-7,47]],3.6,sk);circ(g,0,41,4.6,sk);path(g,'M-4.6 42Q0 50 4.6 42Z','#1d1210');path(g,'M-13 46H-2L-4 55Q-8 58 -11 55Z','#caa063','#7a5528',1)});
  for(let i=0;i<9;i++){const f=((t*.008+i*.13)%1);circ(g,DX+9+Math.sin(i*3+f*6)*4,y0+34-f*(y0+20-S)*.9,1+i%3*.7,'rgba(225,250,250,.6)')}
  const fish=(x,y,s,c)=>at(g,x,y,s,0,g=>{path(g,'M-9 0Q0 -7 9 0Q0 7 -9 0ZM-7 0L-15 -5V5Z',c);circ(g,5,-1,1,'#062a3d')});for(let i=0;i<5;i++)fish(((24+i*15+t*.5)%430)-10,160+(i*17%31),i%2?.62:.5,'#ffc46b');for(let i=0;i<4;i++)fish(396-((18+i*14+t*.35)%430),204+(i*13%27),-.5,'#ff9b86')}},

/* 3. Dilmun stamp seal: the lap is cut into soft stone. */
b3:{cls:'b-muhur',title:'<b>Bahrain</b><small>International Circuit, Sakhir</small>',sub:()=>'5,412 km, 15 viraj',flat:1,fit:1,tilt:1,box:[.265,.255,.47,.2],ground:'#8c3f22',ink:'#fff1d8',
 full(o){const K=kit(o,400),{g,h,E,t}=K,X=198,Y=217,R=126,Z=126/148;
  const deer=(p,x,y,s,f)=>{const m=(a,b)=>[x+a*s*f,y+b*s];p.push([[m(-13,0),m(-4,-2),m(7,-3),m(12,-12)],4.6*s],[[m(12,-12),m(18,-10)],3*s],[[m(-12,1),m(-18,9),m(-15,17)],1.9*s],[[m(-9,2),m(-10,10),m(-5,17)],1.9*s],[[m(6,-1),m(12,6),m(9,13)],1.9*s],[[m(8,-1),m(18,3),m(20,10)],1.9*s],[[m(-14,-1),m(-18,-5)],1.6*s],[[m(11,-14),m(7,-21),m(-1,-25)],1.6*s],[[m(13,-14),m(11,-23),m(5,-29)],1.6*s])};
  const man=(p,x,y,s,f)=>{const m=(a,b)=>[x+a*s*f,y+b*s];p.push([[m(0,-17),m(0,-16.5)],7*s],[[m(0,-10),m(0,2)],6*s],[[m(-1,3),m(-4,16),m(-7,16)],2.6*s],[[m(2,3),m(4,16),m(7,16)],2.6*s],[[m(1,-9),m(8,-5),m(13,-11)],2*s],[[m(-1,-9),m(-8,-3)],2*s])};
  const palm=(p,x,y,s)=>{p.push([[[x,y],[x+1,y-24*s]],2.6*s]);for(const a of [-2.8,-2.25,-1.57,-.9,-.35])p.push([[[x+1,y-24*s],[x+1+Math.cos(a)*9*s,y-24*s+Math.sin(a)*9*s],[x+1+Math.cos(a)*15*s,y-24*s+Math.sin(a)*9*s+4*s]],1.9*s])};
  const cuts=o.a._cuts??=(()=>{const p=[];deer(p,X-44,Y-84,1.02,1);deer(p,X+46,Y-84,1.02,-1);palm(p,X,Y-66,1.35);man(p,X-46,Y+98,.95,1);man(p,X+46,Y+98,.95,-1);
   /* jar with two straws */p.push([[[X-7,Y+96],[X-9,Y+106],[X,Y+113],[X+9,Y+106],[X+7,Y+96],[X-7,Y+96]],2.4],[[[X-2,Y+95],[X-31,Y+83]],1.5],[[[X+2,Y+95],[X+31,Y+83]],1.5]);
   for(const s of [-1,1]){for(let i=0;i<8;i++){const a=i*TAU/8;p.push([[[X+s*124,Y+2],[X+s*124+Math.cos(a)*8,Y+2+Math.sin(a)*8]],1.8])}p.push([[[X+s*114,Y-36],[X+s*121,Y-29],[X+s*128,Y-36]],2.4])}return p.map(([q,w])=>[q.map(([x,y])=>[X+(x-X)*Z,Y+(y-Y)*Z]),w*.92])})();
  const all=(q,dx,dy,c,ww)=>{for(const [p,w] of cuts)line(q,p.map(([x,y])=>[x+dx,y+dy]),w+ww,c)};
  paint(K,'kil',q=>{q.fillStyle=lin(q,0,0,0,h,[[0,'#b9603a'],[.5,'#a24d2d'],[1,'#7b3520']]);q.fillRect(0,0,396,h);
   for(let i=0;i<2600;i++)circ(q,rnd(i,1)*396,rnd(i,2)*h,.4+rnd(i,3)*1.2,i%2?'rgba(255,200,150,.12)':'rgba(60,15,5,.14)');
   /* older impressions in the clay */
   for(const [x,y,r] of [[18,150,54],[388,300,58],[4,350,50],[366,470,46],[210,18,50]]){for(const [d,c] of [[-1.4,'rgba(60,14,4,.4)'],[1.4,'rgba(255,200,150,.35)']]){q.strokeStyle=c;q.lineWidth=2;for(const k of [1,.86,.4]){q.beginPath();q.arc(x+d,y+d,r*k,0,TAU);q.stroke()}for(let i=0;i<8;i++){const a=i*TAU/8;line(q,[[x+d+Math.cos(a)*r*.48,y+d+Math.sin(a)*r*.48],[x+d+Math.cos(a)*r*.76,y+d+Math.sin(a)*r*.76]],2,c)}}}
   q.save();q.shadowColor='rgba(45,8,0,.7)';q.shadowBlur=26;q.shadowOffsetY=12;circ(q,X,Y,R,'#d8c8a8');q.restore();
   q.save();q.beginPath();q.arc(X,Y,R,0,TAU);q.clip();q.fillStyle=rad(q,X-50,Y-66,10,270,[[0,'#f6ecd6'],[.5,'#dccbab'],[1,'#a48c69']]);q.fillRect(X-R,Y-R,2*R,2*R);
   for(let i=0;i<900;i++)circ(q,X+(rnd(i,5)-.5)*2*R,Y+(rnd(i,6)-.5)*2*R,rnd(i,7)*1.5,i%2?'rgba(255,255,245,.25)':'rgba(110,80,45,.16)');
   for(let i=0;i<7;i++){let x=X+(rnd(i,11)-.5)*240,y=Y+(rnd(i,12)-.5)*240,a=rnd(i,13)*6;const p=[[x,y]];for(let k=0;k<9;k++){a+=(rnd(i,k+20)-.5);x+=Math.cos(a)*8;y+=Math.sin(a)*8;p.push([x,y])}line(q,p,.7,'rgba(95,65,35,.35)')}
   path(q,`M${X+80} ${Y+R}L${X+88} ${Y+86}L${X+106} ${Y+82}L${X+R} ${Y+66}V${Y+R}Z`,'#8a4428');q.restore()});
  const a=-2.3+(t?t*.03:0),lx=Math.cos(a),ly=Math.sin(a);
  g.save();g.beginPath();g.arc(X,Y,R,0,TAU);g.clip();
  for(const r of [R-7,R-14]){for(const [k,c] of [[-1,'rgba(70,42,20,.8)'],[1,'rgba(255,252,238,.9)']]){g.strokeStyle=c;g.lineWidth=1.8;g.beginPath();g.arc(X-k*lx*.9,Y-k*ly*.9,r,0,TAU);g.stroke()}}
  all(g,-lx*1.2,-ly*1.2,'rgba(255,252,238,.95)',.6);all(g,lx*.9,ly*.9,'#4e2e17',.4);all(g,0,0,'#8d6c46',-.5);
  const sh=(d,w,c)=>rope(g,E.map(e=>({x:e.x+d*lx,y:e.y+d*ly})),w,c);sh(-1.9,12.5,'rgba(255,253,240,.95)');sh(1.1,12.5,'#3f2411');sh(0,10.4,'#7b5936');sh(-1.6,6.5,'#a5835a');
  g.restore();
  /* the clay left where the stone is chipped */
  }},

/* 4. First oil, 1932: an old advertisement; the lap is the oil. */
b4:{cls:'b-petrol',title:'<b>Bahrain</b><small>International Circuit, Sakhir</small>',sub:()=>'5,412 km, 15 viraj',flat:1,fit:1,tilt:1,box:[.13,.2,.74,.315],ground:'#f3b53c',ink:'#1c1310',
 full(o){const K=kit(o,400),{g,h,E,n,t}=K,b=bb(E),DX=b.x+b.w*.51,DY=b.y+b.h*.47,TOP=92,I='#1c1310';
  paint(K,'kuyu',q=>{q.fillStyle='#f7dfae';q.fillRect(0,0,396,h);for(let i=0;i<28;i++){const a=i*TAU/28;if(i%2)poly(q,[[DX,TOP],[DX+Math.cos(a)*700,TOP+Math.sin(a)*700],[DX+Math.cos(a+TAU/28)*700,TOP+Math.sin(a+TAU/28)*700]],'#f6c766')}
   path(q,`M0 186Q90 158 190 180T396 168V${h}H0Z`,'#e8793a');path(q,`M0 214Q120 184 230 206T396 196V${h}H0Z`,'#f3b53c');
   for(let i=0;i<9;i++)path(q,`M${-20+i*52} ${386+(i%3)*9}q22 -8 44 0`,'','rgba(176,95,28,.5)',1.6);
   /* splashes next to the lap */
   for(let i=0;i<26;i++){const e=E[Math.floor(rnd(i,3)*n)],[x,y]=outward(E)(e),d=13+rnd(i,4)*9;circ(q,e.x+x*d,e.y+y*d,1+rnd(i,5)*2.6,I)}
   rope(q,E.map(e=>({x:e.x+2.5,y:e.y+3.5})),17,'rgba(150,72,20,.55)');rope(q,E,16.5,I);
   /* sheen */
   q.lineCap='round';for(let i=0;i<n;i++){const e=E[i],f=E[(i+1)%n],v=Math.sin(i*.075);if(v<-.25)continue;q.globalAlpha=.85*(v+.25)/1.25;for(const [d,c] of [[-4.2,'#ff5e86'],[-2.5,'#ffc23d'],[-.8,'#35d0a8'],[.9,'#4a8cff']]){q.strokeStyle=c;q.lineWidth=1.5;q.beginPath();q.moveTo(e.x-e.ty*d,e.y+e.tx*d);q.lineTo(f.x-f.ty*d,f.y+f.tx*d);q.stroke()}}q.globalAlpha=1;
   /* derrick */
   const wd=y=>4+(y-TOP)/(DY-TOP)*22;for(const s of [-1,1])line(q,[[DX+s*4,TOP],[DX+s*26,DY]],3.4,'#7c2417');for(let k=0;k<6;k++){const y=TOP+(DY-TOP)*(k/6)**.85,z=TOP+(DY-TOP)*((k+1)/6)**.85;line(q,[[DX-wd(y),y],[DX+wd(y),y]],2,'#7c2417');line(q,[[DX-wd(y),y],[DX+wd(z),z]],1.4,'#a8361f');line(q,[[DX+wd(y),y],[DX-wd(z),z]],1.4,'#a8361f')}q.fillStyle='#7c2417';q.fillRect(DX-9,TOP-4,18,5);q.fillRect(DX-31,DY-2,62,5);
   /* camel, unimpressed */
   at(q,354,170,-.55,0,q=>path(q,'M-34 -2C-36 -20 -24 -24 -16 -25C-10 -44 4 -44 9 -25C18 -24 22 -30 24 -44C24 -52 30 -56 36 -55L46 -51L45 -46L35 -45C35 -30 32 -18 24 -13L25 14H21L18 -8L10 -7L11 14H7L3 -8H-14L-18 14H-22L-21 -6L-28 -5L-29 14H-33Z',I))});
  /* gusher */
  const F=(i,f)=>{const s=i%2?1:-1,v=.35+rnd(i,2)*.9;return[DX+s*v*46*f,TOP-10-Math.sin(Math.min(1,f)*Math.PI)*(18+rnd(i,3)*22)+f*f*46]};
  path(g,`M${DX-3.4} ${TOP}Q${DX-4} ${TOP-24} ${DX-15} ${TOP-31}Q${DX-6} ${TOP-33} ${DX-4} ${TOP-40}Q${DX} ${TOP-34} ${DX+4} ${TOP-41}Q${DX+5} ${TOP-33} ${DX+16} ${TOP-30}Q${DX+4} ${TOP-23} ${DX+3.4} ${TOP}Z`,I);
  for(let i=0;i<30;i++){const f=(rnd(i,7)+t*.016)%1,[x,y]=F(i,f);circ(g,x,y,(1-f*.6)*(1.4+rnd(i,8)*2.2),I)}
  if(t)for(let j=0;j<26;j++){const e=E[(Math.floor(t*1.8)-j+n*9)%n];circ(g,e.x-e.ty*-2,e.y+e.tx*-2,2.4*(1-j/26),'rgba(255,255,255,.75)')}}},

/* 5. Sparks: a lap at night drawn by the titanium under the cars. */
b5:{cls:'b-kivil',title:'<b>Sakhir</b><small>Bahrain International Circuit</small>',sub:()=>'5,412 km, 15 viraj',flat:1,fit:1,tilt:.66,box:[.09,.282,.82,.235],ground:'#0c0a14',ink:'#ffe6c9',
 full(o){const K=kit(o,500),{g,h,E,n,t}=K,Z=150;
  paint(K,'gece',q=>{q.fillStyle=lin(q,0,0,0,Z,[[0,'#05061a'],[.6,'#1b1744'],[1,'#7b3350']]);q.fillRect(0,0,396,Z+2);starry(q,90,140,3);
   q.fillStyle=lin(q,0,Z,0,h,[[0,'#6b3830'],[.12,'#3b2027'],[.4,'#1b111b'],[1,'#0b0912']]);q.fillRect(0,Z,396,h);
   path(q,`M0 ${Z+1}Q60 ${Z-13} 130 ${Z-2}T280 ${Z-5}T396 ${Z-10}V${Z+4}H0Z`,'#4a2433');
   /* tower */
   at(q,212,Z+2,1,0,q=>{path(q,'M-13 0L-10 -56H10L13 0Z','#d8b793');for(let k=0;k<8;k++){q.fillStyle=k%2?'#6b4034':'#ffd98a';q.fillRect(-10.5-(7-k)*0,-53+k*6.6,21,2.4)}path(q,'M-19 -56H19L15 -63H-15Z','#f1dcc0');path(q,'M-15 -63Q-8 -66 -5 -76Q-2 -67 0 -80Q2 -67 5 -76Q8 -66 15 -63Z','#fff4e2')});
   q.fillStyle='#d9c2ab';path(q,`M236 ${Z+2}V${Z-15}Q256 ${Z-25} 276 ${Z-15}Q296 ${Z-25} 316 ${Z-15}V${Z+2}Z`,'#c9a98c');for(let i=0;i<14;i++){q.fillStyle='#ffdf96';q.fillRect(240+i*5.4,Z-10,3,5)}
   for(const x of [26,54,86,128,166,344,372])at(q,x,Z+3,.5+rnd(x)*.25,0,q=>{line(q,[[0,0],[2,-30]],3,'#1a0d18');for(const a of [-2.9,-2.4,-1.8,-1.2,-.6,-.1])path(q,`M2 -30Q${2+Math.cos(a)*10} ${-34+Math.sin(a)*12} ${2+Math.cos(a)*17} ${-26+Math.sin(a)*9}`,'','#1a0d18',3)});
   /* light on the ground, then the asphalt */
   rope(q,E,46,'rgba(255,150,70,.05)');rope(q,E,30,'rgba(255,170,90,.08)');rope(q,E,17,'#2c2530');rope(q,E,14.4,'#15121b');
   q.save();q.shadowColor='#ff7a18';q.shadowBlur=16;rope(q,E,4.6,'#ff7a18');rope(q,E,4.6,'#ff7a18');q.restore();rope(q,E,2.4,'#ffd27a');rope(q,E,1,'#fff8e2');
   for(let i=0;i<620;i++){const e=E[Math.floor(rnd(i,1)*n)],a=Math.atan2(-e.ty,-e.tx)+(rnd(i,2)-.5)*1.1,d=4+rnd(i,3)**2*22,x=e.x+Math.cos(a)*d+(rnd(i,6)-.5)*7,y=e.y+Math.sin(a)*d*.8-rnd(i,4)**2*13,l=1+rnd(i,5)*4;q.globalAlpha=.9-d/34;line(q,[[x,y],[x+Math.cos(a)*l,y+Math.sin(a)*l]],.9,i%3?'#ff9a35':'#fff0bd')}q.globalAlpha=1;
   /* floodlights */
   for(const [x,y,s] of [[34,170,1],[362,170,1],[142,160,.75],[296,158,.75]]){line(q,[[x,y],[x,y-54*s]],2.2*s,'#93839a');q.fillStyle='#fff';q.fillRect(x-8*s,y-58*s,16*s,5*s);glow(q,x,y-55*s,40*s,'rgba(235,240,255,.75)','rgba(200,215,255,0)');line(q,[[x-24*s,y-55*s],[x+24*s,y-55*s]],.8,'rgba(255,255,255,.75)')}});
  const p=t?Math.floor(t*3.4):Math.round(n*.06);for(const off of t?[0,n*.36,n*.7]:[0]){const e=E[Math.floor(p+off)%n];glow(g,e.x,e.y,26,'rgba(255,225,160,.95)','rgba(255,120,20,0)');
   for(let i=0;i<70;i++){const s=(rnd(i,t?Math.floor(t/2)+off:4)),a=Math.atan2(-e.ty,-e.tx)+(rnd(i,9)-.5)*1,d=s*44;const x=e.x+Math.cos(a)*d,y=e.y+Math.sin(a)*d-Math.sin(s*Math.PI)*16*rnd(i,5);line(g,[[x,y],[x+Math.cos(a)*5,y+Math.sin(a)*5]],1.3,i%3?'#ffa63e':'#fffbe0')}
   at(g,e.x,e.y,1,Math.atan2(e.ty,e.tx),g=>{path(g,'M-9 -3.4H-6V-2H1L3 -4.2H5V-2L10 -.8V.8L5 2V4.2H3L1 2H-6V3.4H-9Z','#fff')})}}},
});

/* 6. The chosen seal, cut in full: figures are a mask, the light moves over it. */
THEMES.b6={cls:'b-muhur',title:'<b>Bahrain</b><small>International Circuit, Sakhir</small>',sub:()=>'5,412 km, 15 viraj',flat:1,fit:1,tilt:1,box:[.247,.245,.506,.211],ground:'#8c3f22',ink:'#fff1d8',
 full(o){const K=kit(o,400),{g,h,E,t}=K,X=198,Y=212,R=138,d=g.getTransform().a,PW=Math.round(396*d),PH=Math.round(h*d);
  const cut=(q,p,w=1)=>{q.globalCompositeOperation='destination-out';line(q,p,w,'#000');q.globalCompositeOperation='source-over'};
  const gazelle=(q,x,y,s,f)=>at(q,x,y,s*f,0,q=>{path(q,'M-17 -3C-10 -9 3 -8 9 -8C12 -12 13 -17 15 -21L19 -23L27 -18L26 -15L20 -14C19 -8 18 -2 13 1C5 4 -7 3 -14 4C-18 3 -20 0 -17 -3Z','#000');for(const p of [[[12,-1],[19,5],[16,13]],[[8,1],[11,9],[6,14]],[[-14,1],[-20,8],[-16,16]],[[-10,2],[-9,10],[-14,16]]])line(q,p,2.3,'#000');path(q,'M16 -21Q11 -32 0 -31M18 -22Q17 -34 7 -38','','#000',2);path(q,'M-17 -2Q-23 -4 -22 -9','','#000',1.8);line(q,[[15,-20],[10,-20]],1.8,'#000');for(let i=0;i<5;i++)cut(q,[[-9+i*4,-5],[-11+i*4,1]],.75);cut(q,[[20.4,-18.6],[20.5,-18.6]],1.5)});
  const man=(q,x,y,s,f,sit)=>at(q,x,y,s*f,0,q=>{path(q,'M-3.6 -31A4.4 4.4 0 1 1 4 -29L6.6 -27.4L3.6 -26L3 -21.6L-1.4 -23Z','#000');path(q,'M-7 -20H6L3 -8H-4Z','#000');
   if(sit){path(q,'M-5 -9L4 -9L13 -5L12 1L4 2L-6 1Z','#000');line(q,[[11,-2],[11,11],[15,11]],3,'#000');path(q,'M-8 2H4V11H1V5H-5V11H-8Z','#000');line(q,[[4,-18],[10,-13],[16,-17]],2.2,'#000');for(let i=0;i<3;i++)cut(q,[[-3+i*4.4,-8],[-1+i*4.4,1]],.8)}
   else{path(q,'M-4.4 -9H4L7 10H-8Z','#000');for(let i=0;i<4;i++)cut(q,[[-7,-4.6+i*4],[7,-4.6+i*4]],.9);line(q,[[-4,10],[-4,14],[-1,14]],2.4,'#000');line(q,[[3,10],[3,14],[6,14]],2.4,'#000');line(q,[[5,-18],[11,-13],[12,-20]],2.2,'#000');line(q,[[-6,-18],[-10,-11],[-6,-7]],2.2,'#000')}
   cut(q,[[1,-29.6],[1.1,-29.6]],1.3);cut(q,[[-3,-20],[1,-9]],.8)});
  const palm=(q,x,y,s)=>at(q,x,y,s,0,q=>{path(q,'M-2.4 0L-1.4 -30H1.4L2.4 0Z','#000');for(let i=0;i<8;i++)cut(q,[[-2.4,-3-i*3.4],[0,-1.6-i*3.4],[2.4,-3-i*3.4]],.7);for(const [a,b,c,e] of [[-8,-40,-17,-30],[8,-40,17,-30],[-9,-46,-17,-40],[9,-46,17,-40],[-4,-49,-9,-51],[4,-49,9,-51]])path(q,`M0 -30Q${a} ${b} ${c} ${e}`,'','#000',2.1);line(q,[[0,-30],[0,-50]],2,'#000');for(const s of [-1,1]){circ(q,s*4.6,-26,2.2,'#000');circ(q,s*3.4,-22.4,1.8,'#000')}line(q,[[-7,0],[7,0]],2,'#000')});
  const fish=(q,x,y,s,f)=>at(q,x,y,s*f,0,q=>{path(q,'M-9 0Q0 -7 10 0Q0 7 -9 0ZM-8 0L-14 -5V5Z','#000');for(const a of [-3,0,3])cut(q,[[a,-2.6],[a,2.6]],.7);cut(q,[[6.4,-.6],[6.5,-.6]],1.3)});
  const sunStar=(q,x,y,r)=>{for(let i=0;i<8;i++){const a=i*TAU/8;poly(q,[[x+Math.cos(a-.28)*r*.42,y+Math.sin(a-.28)*r*.42],[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a+.28)*r*.42,y+Math.sin(a+.28)*r*.42]],'#000')}q.globalCompositeOperation='destination-out';circ(q,x,y,r*.4,'#000');q.globalCompositeOperation='source-over';circ(q,x,y,r*.24,'#000')};
  /* everything that is cut into the stone, except the lap */
  const cuts=q=>{for(const [r,w] of [[R-5,1.8],[R-15,1.8]]){q.strokeStyle='#000';q.lineWidth=w;q.beginPath();q.arc(X,Y,r,0,TAU);q.stroke()}
   for(let i=0;i<96;i++){const a=i*TAU/96;line(q,[[X+Math.cos(a)*(R-7.6),Y+Math.sin(a)*(R-7.6)],[X+Math.cos(a+.035)*(R-12.4),Y+Math.sin(a+.035)*(R-12.4)]],1.25,'#000')}
   path(q,`M${X-13} ${Y-116}A13 13 0 0 0 ${X+13} ${Y-116}A15.5 15.5 0 0 1 ${X-13} ${Y-116}Z`,'#000');sunStar(q,X,Y-114,8);
   gazelle(q,X-45,Y-84,.98,1);gazelle(q,X+47,Y-84,.98,-1);palm(q,X+1,Y-14,.92);
   man(q,X+97,Y-31,.98,-1);line(q,[[X+83,Y-68],[X+83,Y-18]],1.7,'#000');path(q,`M${X+83} ${Y-76}l3.4 8h-6.8z`,'#000');
   /* snake on the left */q.strokeStyle='#000';q.lineWidth=2.8;q.lineCap='round';q.beginPath();for(let i=0;i<=40;i++){const y=Y-34+i*1.7,x=X-113+Math.sin(i*.45)*3.6;i?q.lineTo(x,y):q.moveTo(x,y)}q.stroke();ell(q,X-113,Y-37,3.4,4.4,'#000');cut(q,[[X-114,Y-38],[X-113.9,Y-38]],1);
   fish(q,X-54,Y+49,.82,1);fish(q,X-22,Y+49,.82,1);fish(q,X+10,Y+49,.82,1);sunStar(q,X+62,Y+40,7.5);
   /* two drinkers and the jar */man(q,X-41,Y+105,.86,1,1);man(q,X+41,Y+105,.86,-1,1);path(q,`M${X-5} ${Y+88}H${X+5}L${X+4} ${Y+92}Q${X+13} ${Y+98} ${X+9} ${Y+107}Q${X+6} ${Y+113} ${X} ${Y+113}Q${X-6} ${Y+113} ${X-9} ${Y+107}Q${X-13} ${Y+98} ${X-4} ${Y+92}Z`,'#000');for(const y of [97,102,107])cut(q,[[X-9,Y+y],[X+9,Y+y]],.8);for(const s of [-1,1])path(q,`M${X+s*2.4} ${Y+88}Q${X+s*10} ${Y+76} ${X+s*36} ${Y+77}`,'','#000',1.5);
   for(const s of [-1,1])for(const [a,b] of [[82,70],[90,60]]){q.lineWidth=1.3;q.strokeStyle='#000';q.beginPath();q.arc(X+s*a,Y+b+4,3.6,0,TAU);q.stroke();circ(q,X+s*a,Y+b+4,1.2,'#000')}};
  const mask=(key,c,lap)=>layer(o,'muhur'+key,PW,PH,q=>{q.scale(d,d);cuts(q);if(lap)rope(q,E,11.4,'#000');q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,396,h)});
  const put=(q,L,x=0,y=0)=>q.drawImage(L,x,y,396,h);
  const figs=mask('f','#5c2410',0),pale=mask('p','#ffc9a0',0);
  paint(K,'kil6',q=>{q.fillStyle=lin(q,0,0,0,h,[[0,'#bd653d'],[.5,'#a5502f'],[1,'#7b3520']]);q.fillRect(0,0,396,h);
   for(let i=0;i<60;i++)ell(q,rnd(i,31)*396,rnd(i,32)*h,20+rnd(i,33)*60,8+rnd(i,34)*20,i%2?'rgba(255,190,130,.05)':'rgba(70,18,5,.06)',rnd(i,35)*3);
   for(let i=0;i<3600;i++)circ(q,rnd(i,1)*396,rnd(i,2)*h,.3+rnd(i,3)**3*2,i%2?'rgba(255,205,155,.14)':'rgba(60,15,5,.17)');
   /* fine cracks of dried clay */
   for(let i=0;i<11;i++){let x=rnd(i,41)*396,y=rnd(i,42)*h,a=rnd(i,43)*6;const p=[[x,y]];for(let k=0;k<12;k++){a+=(rnd(i,k+50)-.5)*1.3;x+=Math.cos(a)*7;y+=Math.sin(a)*7;p.push([x,y])}line(q,p.map(([x,y])=>[x+.8,y+.8]),.9,'rgba(255,205,160,.3)');line(q,p,.9,'rgba(55,14,4,.5)')}
   /* the same seal pressed into the clay, again and again */
   for(const [x,y,s,r] of [[22,152,.43,-.5],[384,196,.4,.4],[12,322,.38,.9],[372,420,.5,-.3],[196,16,.32,.2],[28,500,.42,.5],[210,498,.36,-.8]]){q.save();q.translate(x,y);q.rotate(r);q.scale(s,s);q.fillStyle=rad(q,0,0,R*.6,R,[[0,'rgba(70,20,6,.16)'],[.92,'rgba(70,20,6,.3)'],[1,'rgba(70,20,6,.05)']]);q.beginPath();q.arc(0,0,R,0,TAU);q.fill();q.translate(-X,-Y);q.globalAlpha=.55;put(q,figs,1.6,2.2);q.globalAlpha=.42;put(q,pale,-1.2,-1.4);q.restore()}
   /* cord with carnelian, pearl and gold */
   const bead=(x,y,a,k)=>at(q,x,y,1,a,q=>{ell(q,1.5,3.4,k===1?5:7,4,'rgba(45,10,0,.4)');if(k===1){circ(q,0,0,5,'#e9ddd4');circ(q,-1.4,-1.6,1.8,'#fff')}else if(k===2){q.fillStyle=lin(q,0,-5,0,5,[[0,'#ffe9a0'],[.5,'#d79a2c'],[1,'#8a5414']]);q.fillRect(-2.4,-5,4.8,10)}else{q.fillStyle=lin(q,0,-5,0,5,[[0,'#ff9a6a'],[.4,'#d8391c'],[1,'#7c1408']]);q.beginPath();q.roundRect(-7,-4.6,14,9.2,4);q.fill();ell(q,-1.6,-2,3.4,1,'rgba(255,235,215,.75)')}});
   for(const [A,B,C] of [[[-12,262],[22,214],[70,226]],[[408,268],[372,300],[322,262]]]){path(q,`M${A}Q${B} ${C}`,'','rgba(45,10,0,.45)',3.4);path(q,`M${A}Q${B} ${C}`,'','#6b4a2c',1.8);const P=f=>[(1-f)**2*A[0]+2*f*(1-f)*B[0]+f*f*C[0],(1-f)**2*A[1]+2*f*(1-f)*B[1]+f*f*C[1]];for(let i=0;i<7;i++){const f=.1+i*.115,[x,y]=P(f),[u,v]=P(f+.02);bead(x,y,Math.atan2(v-y,u-x),[0,2,1,2,0,2,1][i])}}
   /* the stone */
   q.save();q.shadowColor='rgba(40,8,0,.75)';q.shadowBlur=22;q.shadowOffsetY=11;circ(q,X,Y,R,'#a48c69');q.restore();
   circ(q,X+1.4,Y+3,R,'#7c6445');q.save();q.beginPath();q.arc(X,Y,R-.6,0,TAU);q.clip();q.fillStyle=rad(q,X-50,Y-64,10,262,[[0,'#f8efdb'],[.45,'#e0d0b1'],[1,'#a68e6b']]);q.fillRect(X-R,Y-R,2*R,2*R);
   for(let i=0;i<50;i++)ell(q,X+(rnd(i,61)-.5)*2*R,Y+(rnd(i,62)-.5)*2*R,10+rnd(i,63)*34,4+rnd(i,64)*10,i%2?'rgba(255,252,238,.13)':'rgba(130,98,58,.09)',rnd(i,65)*3);
   for(let i=0;i<1700;i++)circ(q,X+(rnd(i,5)-.5)*2*R,Y+(rnd(i,6)-.5)*2*R,.3+rnd(i,7)**3*1.6,i%2?'rgba(255,255,245,.32)':'rgba(95,66,34,.24)');
   for(let i=0;i<9;i++){let x=X+(rnd(i,11)-.5)*230,y=Y+(rnd(i,12)-.5)*230,a=rnd(i,13)*6;const p=[[x,y]];for(let k=0;k<11;k++){a+=(rnd(i,k+20)-.5);x+=Math.cos(a)*7;y+=Math.sin(a)*7;p.push([x,y])}line(q,p.map(([x,y])=>[x+.7,y+.7]),.6,'rgba(255,255,240,.6)');line(q,p,.65,'rgba(85,56,28,.5)')}q.restore();
   q.strokeStyle='rgba(255,250,232,.8)';q.lineWidth=1.6;q.beginPath();q.arc(X,Y,R-1.4,2.7,5.2);q.stroke()});
  const a=-2.3+(t?t*.03:0),lx=Math.cos(a),ly=Math.sin(a),dark=mask('d','#3d2210',1),light=mask('l','#fffcee',1),floor=mask('z','#9a7850',1),
   T=layer(o,'muhurT',PW,PH,()=>{}),q=T.getContext('2d');
  /* the floor of the cuts, seen past the lit edge */
  q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,PW,PH);q.setTransform(d,0,0,d,0,0);put(q,floor,-lx*1.5,-ly*1.5);q.globalCompositeOperation='destination-in';put(q,dark);
  g.save();g.beginPath();g.arc(X,Y,R-.6,0,TAU);g.clip();put(g,light,-lx*1.25,-ly*1.25);put(g,dark);put(g,T);
  rope(g,E.map(e=>({x:e.x-lx*1.6,y:e.y-ly*1.6})),4.4,'rgba(200,168,120,.75)');
  g.fillStyle=lin(g,X+lx*R,Y+ly*R,X-lx*R,Y-ly*R,[[0,'rgba(255,250,225,.2)'],[.5,'rgba(255,250,225,0)'],[1,'rgba(60,30,8,.24)']]);g.fillRect(X-R,Y-R,2*R,2*R);g.restore();
  /* chips off the rim, clay showing through */
  for(const [b,w,z] of [[.62,.1,9],[2.5,.07,6],[5.75,.06,5]]){const p=[];for(let i=0;i<=8;i++){const c=b-w+i*w/4;p.push([X+Math.cos(c)*(R+1.5),Y+Math.sin(c)*(R+1.5)])}for(let i=8;i>=0;i--){const c=b-w+i*w/4,z1=z*Math.sin(i/8*Math.PI)*(.6+rnd(i,b)*.6);p.push([X+Math.cos(c)*(R-z1),Y+Math.sin(c)*(R-z1)])}poly(g,p,'#8f4729');line(g,p.slice(9),1.3,'#f3e6ca')}}};

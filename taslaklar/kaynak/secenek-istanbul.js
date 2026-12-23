/* Five views for the upper half of the Istanbul card; mahya and tiles stay as they are. */
const {circ,poly,box,at,nazar,finial,minare,pencere,kubbe,ayasofya,kizkulesi,galata,ucan,tuneyen,TEKIR,KARA,SMOKIN,BEYAZ,GRI,kulak,oturan,uyuyan,yuruyen,vapur,yali,deniz,bulut,uzak,uclar}=CIZIM;
const V={...THEMES.istanbul,box:[.1,.158,.8,.215]},PAN=.555;
Object.assign(THEMES,{

/* 1. Hagia Sophia by night, gulls lit from below, cats on the garden wall. */
iv1:{...V,full(o){const K=kit(o,190),{g,h,t,c}=K,pan=h*PAN,top=h*.165,p={wall:'#e0a183',shade:'#a9645f',lead:'#6f82a6',light:'#ffe49a',brick:'#c8695a',brick2:'#8f4550'};
  paint(K,'v1',q=>{q.fillStyle=lin(q,0,0,0,pan,[[0,'#0a1038'],[.45,'#34246e'],[.75,'#9a4a86'],[1,'#f09a72']]);q.fillRect(0,0,396,pan);stars(q,396,h*.32,c,60,'#fff');moon(q,232,52,17,c);bulut(q,96,h*.41,1.1,'rgba(255,190,190,.22)');bulut(q,318,h*.38,.9,'rgba(255,190,190,.2)');
   q.fillStyle=rad(q,198,pan-50,20,190,[[0,'rgba(255,200,130,.55)'],[1,'rgba(255,170,120,0)']]);q.fillRect(0,0,396,pan);uzak(q,pan-20,'#3a2a66','#ffd98a','#57397f');
   ayasofya(q,198,pan-16,.8,p);
   for(const [x,r] of [[62,17],[42,13],[82,12],[318,15],[340,18],[362,13]]){box(q,x-1.5,pan-30,3,20,'#2b1c30');for(let i=0;i<9;i++)circ(q,x+(rnd(i,x)-.5)*r*1.5,pan-35+(rnd(i,x+1)-.5)*r*1.3,r*.45,i%3?'#1f4a42':'#2c6350')}
   box(q,0,pan-13,396,14,'#6d5668');box(q,0,pan-16,396,4,'#a98a92');for(let i=0;i<26;i++){box(q,i*16+(i%2)*3,pan-8,14,1,'rgba(30,15,40,.4)');box(q,i*16,pan-12,1,12,'rgba(30,15,40,.35)')}});
  const dk={wall:'#141a44',shade:'#0c1032',lead:'#0c1032',light:'#ffd98a'};for(const x of [22,374])minare(g,x,pan,pan-top-9,9,dk);mahya(K,top);uclar(g,top);
  for(let i=0;i<5;i++){const a=t/38+i*1.26,x=198+Math.cos(a)*(64+i*8),y=pan-104+Math.sin(a)*11-i*2;ucan(g,x,y,.42,t?Math.sin(t/2.6+i)*6:i%2*5,Math.sin(a)>0?-1:1)}
  oturan(g,104,pan-15,.74,TEKIR,t,{arka:1});oturan(g,136,pan-15,.66,KARA,t+9,{arka:1,s:-1});uyuyan(g,292,pan-15,.72,BEYAZ,t);iznik(K,pan)}},

/* 2. The Maiden's Tower close up, a cat out fishing. */
iv2:{...V,full(o){const K=kit(o,190),{g,h,t,c}=K,pan=h*PAN,S=pan-52,top=h*.165,sil={wall:'#3a5b8c',shade:'#2c4877',lead:'#2c4877',light:'#ffd98a'};
  paint(K,'v2',q=>{q.fillStyle=lin(q,0,0,0,S,[[0,'#06122f'],[.5,'#0f3a63'],[.85,'#2f7f94'],[1,'#8fd0c0']]);q.fillRect(0,0,396,S+2);stars(q,396,h*.34,c,75,'#fff');moon(q,232,52,18,c);bulut(q,120,S-52,1,'rgba(200,240,240,.16)');uzak(q,S,'#234a73','#ffd98a','#2b5c80');
   ayasofya(q,86,S,.34,sil);galata(q,196,S,.42,sil);at(q,146,S,.3,()=>{minare(q,-46,0,110,7,sil);minare(q,46,0,110,7,sil);box(q,-34,-34,68,34,sil.wall);kubbe(q,-24,-34,14,sil);kubbe(q,24,-34,14,sil);kubbe(q,0,-44,27,sil)})});
  deniz(K,S,pan,'#2f7f94','#07264a','rgba(255,232,170,.6)',232);
  const x0=t?Math.sin(t/40)*3:0;g.fillStyle='rgba(255,235,190,.14)';g.beginPath();g.ellipse(296,pan-8,66,8,0,0,TAU);g.fill();g.fillStyle=rad(g,302,pan-50,10,95,[[0,'rgba(255,215,140,.4)'],[1,'rgba(255,215,140,0)']]);g.fillRect(200,pan-150,196,150);kizkulesi(g,292,pan-10,1.12,{wall:'#fdf1d6',shade:'#d9b98e',lead:'#51708f',light:'#ffc94d',rock:'#3a4a5c'},t);
  const dk={wall:'#0a1a3a',shade:'#06122b',lead:'#06122b',light:'#ffd98a'};for(const x of [22,374])minare(g,x,pan,pan-top-9,9,dk);mahya(K,top);uclar(g,top);
  /* rowing boat with a cat, a rod and a lantern */
  const bx=112+(t?Math.sin(t/30)*7:0),by=pan-9+Math.sin(t/12)*1.3;at(g,bx,by,1,()=>{g.fillStyle='rgba(255,210,120,.2)';g.beginPath();g.ellipse(2,7,40,4,0,0,TAU);g.fill();oturan(g,-6,-1,.72,TEKIR,t,{nazar:1});g.strokeStyle='#d9a05a';g.lineWidth=1.4;g.beginPath();g.moveTo(4,-8);g.lineTo(44,-34);g.stroke();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.6;g.beginPath();g.moveTo(44,-34);g.lineTo(46,4);g.stroke();circ(g,46,3+Math.sin(t/5),1.7,'#e30a17');g.fillStyle='#c8322b';g.beginPath();g.moveTo(-36,-9);g.quadraticCurveTo(0,-1,34,-11);g.quadraticCurveTo(27,6,14,7);g.lineTo(-20,7);g.quadraticCurveTo(-31,5,-36,-9);g.fill();g.strokeStyle='#fff1d6';g.lineWidth=2;g.beginPath();g.moveTo(-35,-7);g.quadraticCurveTo(0,2,33,-9);g.stroke();circ(g,-27,-17,9,'rgba(255,205,110,.3)');box(g,-29,-21,4.6,8,'#ffd77a');box(g,-30,-22.4,6.6,2,'#3a2a1a');nazar(g,24,-1.4,2.8)});
  ucan(g,178,pan-86,.6,t?Math.sin(t/3)*6:4,-1);ucan(g,222,pan-60,.42,t?Math.sin(t/2.7+2)*6:0,1);tuneyen(g,262,pan-16,.62,-1);iznik(K,pan)}},

/* 3. Rooftops of Galata at sunset: this is the cats' grandstand. */
iv3:{...V,full(o){const K=kit(o,190),{g,h,t,c}=K,pan=h*PAN,S=pan-60,top=h*.165,p={wall:'#c9667a',shade:'#9c4568',lead:'#6d3d72',light:'#ffe49a'};
  paint(K,'v3',q=>{q.fillStyle=lin(q,0,0,0,S,[[0,'#2a1a5e'],[.35,'#8a3478'],[.7,'#f0705a'],[1,'#ffc76a']]);q.fillRect(0,0,396,S+2);stars(q,396,h*.16,c,26,'#fff');circ(q,206,S-10,46,'rgba(255,240,170,.25)');circ(q,206,S-10,29,'#fff0a8');bulut(q,84,S-46,1.2,'rgba(255,210,150,.4)');bulut(q,300,S-68,1,'rgba(255,190,150,.35)');uzak(q,S,'#a64a70','#ffe49a','#c65d74');ayasofya(q,112,S+2,.5,p)});
  deniz(K,S,pan,'#ff9f62','#7a3f86','rgba(255,244,180,.75)',206);vapur(g,t?((250+t*.4)%470)-40:236,S+14,.3,t);
  paint(K,'v3b',q=>{galata(q,322,pan-14,.98,{wall:'#f0b98c',shade:'#b8705f',lead:'#5a3a70',light:'#ffe49a'});
   /* tiled roofs */
   const cati=(x0,x1,xm,y,c1,c2)=>{q.save();q.beginPath();q.moveTo(x0,pan+2);q.lineTo(xm-22,y);q.lineTo(xm+22,y);q.lineTo(x1,pan+2);q.clip();box(q,x0,y,x1-x0,pan,c1);for(let r=0;r<9;r++)for(let i=0;i<(x1-x0)/8+1;i++){q.fillStyle=pick([c1,c2,'#d97a4e'],rnd(r+x0,i));q.beginPath();q.arc(x0+i*8+(r%2)*4,y+r*6,4.4,0,Math.PI);q.fill();q.strokeStyle='rgba(70,15,30,.4)';q.lineWidth=.7;q.stroke()}q.restore();q.strokeStyle='#ffcf9a';q.lineWidth=3;q.beginPath();q.moveTo(xm-23,y);q.lineTo(xm+23,y);q.stroke()};
   cati(196,420,318,pan-21,'#b04a38','#c95f42');cati(-30,232,96,pan-32,'#c25539','#a8422f');for(const [x,y] of [[166,pan-16],[366,pan-20]]){box(q,x-7,y-18,14,24,'#e7b48e');box(q,x+1,y-18,6,24,'#b77a62');box(q,x-9,y-21,18,4,'#8f3f35')}q.strokeStyle='#4a2348';q.lineWidth=1.2;q.beginPath();q.moveTo(28,pan-16);q.lineTo(28,pan-48);q.moveTo(18,pan-45);q.lineTo(38,pan-45);q.moveTo(21,pan-39);q.lineTo(35,pan-39);q.stroke()});
  const dk={wall:'#43205a',shade:'#2f1546',lead:'#2f1546',light:'#ffe08a'};for(const x of [22,374])minare(g,x,pan,pan-top-9,9,dk);mahya(K,top);uclar(g,top);
  oturan(g,82,pan-32,.8,KARA,t,{arka:1,s:-1});oturan(g,108,pan-32,.86,TEKIR,t+12,{arka:1});yuruyen(g,250+(t?Math.sin(t/60)*14:0),pan-19,.62,GRI,t,t&&Math.cos(t/60)<0?-1:1);tuneyen(g,166,pan-37,.72,-1);ucan(g,212,pan-88,.55,t?Math.sin(t/3)*6:5,1);ucan(g,256,pan-104,.4,t?Math.sin(t/2.6+1)*6:0,-1);nazar(g,96,pan-14,7);iznik(K,pan)}},

/* 4. Down the Bosphorus on the ferry, the gulls want the simit. */
iv4:{...V,full(o){const K=kit(o,190),{g,h,t,c}=K,pan=h*PAN,S=pan-58,top=h*.165;
  paint(K,'v4',q=>{q.fillStyle=lin(q,0,0,0,S,[[0,'#1d2a6b'],[.4,'#5a4a9c'],[.72,'#e88a9a'],[1,'#ffd9a0']]);q.fillRect(0,0,396,S+2);stars(q,396,h*.2,c,34,'#fff');moon(q,232,50,16,c);bulut(q,150,S-60,1.1,'rgba(255,225,215,.35)');uzak(q,S,'#7d5a96','#ffe49a','#9a6ba0');
   /* bridge */
   q.strokeStyle='#5b3f86';q.lineWidth=3.4;q.beginPath();q.moveTo(0,S-17);q.quadraticCurveTo(198,S-25,396,S-17);q.stroke();for(const x of [84,312]){box(q,x-5,S-74,3.4,76,'#5b3f86');box(q,x+2,S-74,3.4,76,'#5b3f86');box(q,x-5,S-60,10,3,'#5b3f86');box(q,x-5,S-38,10,3,'#5b3f86');circ(q,x,S-76,1.6,'#ff5a4a')}const kb=(x)=>x<84?S-18-56*(x/84)**2:x>312?S-18-56*((396-x)/84)**2:S-24-50*((x-198)/114)**2;q.lineWidth=1.5;q.beginPath();for(let x=0;x<=396;x+=4)q.lineTo(x,kb(x));q.stroke();q.lineWidth=.6;for(let x=6;x<396;x+=7){q.beginPath();q.moveTo(x,kb(x));q.lineTo(x,S-19);q.stroke();circ(q,x,kb(x),1,x%2?'#ffd9f0':'#fff3c4')}
   /* waterside mansions */
   for(const [x,k,cc,n] of [[34,.86,'#c8463c',3],[64,.74,'#f0d9b0',2],[84,.92,'#5f93b0',3],[270,.8,'#f4b7a0',3],[298,.95,'#c8463c',2],[322,.86,'#f3e6c8',4]])yali(q,x,S+3,k,cc,n);box(q,0,S+2,396,2.4,'#6d5a78')});
  deniz(K,S+4,pan,'#c98aa8','#2b3f86','rgba(255,226,170,.7)',200);kizkulesi(g,72,pan-14,.6,{wall:'#fff1d9',shade:'#d8a98f',lead:'#5f6b9c',light:'#ffc94d',rock:'#5b4a70'},t);
  const dk={wall:'#1d1f55',shade:'#141540',lead:'#141540',light:'#ffd98a'};for(const x of [22,374])minare(g,x,pan,pan-top-9,9,dk);mahya(K,top);uclar(g,top);
  const vx=232+(t?Math.sin(t/50)*26:0),vy=pan-10+Math.sin(t/11)*1;vapur(g,vx,vy,.96,t);oturan(g,vx-28,vy-36,.46,TEKIR,t,{nazar:1});nazar(g,vx+59,vy-6,3.4);
  for(const [i,a,b,k] of [[0,-104,-30,.62],[1,-88,-62,.5],[2,-128,-52,.44],[3,84,-44,.54],[4,46,-72,.42]])ucan(g,vx+a+Math.sin(t/17+i*2)*8,vy+b+Math.cos(t/13+i)*5,k,t?Math.sin(t/2.5+i)*7:(i%3)*4-2,1);iznik(K,pan)}},

/* 5. From the window: a cat, a glass of tea and the whole city. */
iv5:{...V,full(o){const K=kit(o,190),{g,h,t,c}=K,pan=h*PAN,S=pan-50,top=h*.165,p={wall:'#d99a8a',shade:'#a0647a',lead:'#5f78a3',light:'#ffe49a',brick:'#bf6a68',brick2:'#8a4760'};
  paint(K,'v5',q=>{q.fillStyle=lin(q,0,0,0,S,[[0,'#101a4d'],[.45,'#3f3f94'],[.8,'#c0709a'],[1,'#ffbf8f']]);q.fillRect(0,0,396,S+2);stars(q,396,h*.28,c,50,'#fff');moon(q,232,52,17,c);bulut(q,270,S-58,1.1,'rgba(255,205,200,.28)');uzak(q,S,'#5d4488','#ffe49a','#77539a');ayasofya(q,130,S+3,.56,p)});
  deniz(K,S+2,pan,'#d58aa0','#27367a','rgba(255,226,170,.65)',214);kizkulesi(g,224,pan-22,.6,{wall:'#fff1d9',shade:'#d3a08f',lead:'#4f6796',light:'#ffc94d',rock:'#4a3f6b'},t);
  const dk={wall:'#1a1c50',shade:'#11123a',lead:'#11123a',light:'#ffd98a'};for(const x of [25,371])minare(g,x,pan,pan-top-9,8,dk);mahya(K,top,25,371);
  ucan(g,196,pan-92,.55,t?Math.sin(t/3)*6:5,1);ucan(g,286,pan-108,.42,t?Math.sin(t/2.6+1)*6:0,-1);
  /* frame, sill and what stands on it */
  paint(K,'v5b',q=>{for(const x of [0,384]){box(q,x,0,12,pan,'#1f6f7a');box(q,x?x:9,0,3,pan,'#2c8f98')}box(q,0,pan-15,396,16,'#1f6f7a');box(q,0,pan-17,396,4,'#54b5b5');
   /* tulips in a pot */
   poly(q,[[34,pan-36],[64,pan-36],[59,pan-15],[39,pan-15]],'#f6f4ec');box(q,32,pan-40,34,5,'#f6f4ec');q.save();q.translate(49,pan-20);q.scale(.34,.34);q.fillStyle='#0f57a8';q.fill(new Path2D(TULIP));q.restore();tulip(q,41,pan-62,.62,'#e2322b','#2ab77a',-.16);tulip(q,50,pan-69,.7,'#ff6a3c','#2ab77a');tulip(q,59,pan-61,.6,'#ffb12e','#2ab77a',.18);
   /* tea */
   const x=274,y=pan-17;q.fillStyle='#fffdf8';q.beginPath();q.ellipse(x,y,17,3.6,0,0,TAU);q.fill();q.strokeStyle='#d8202f';q.lineWidth=1.1;q.beginPath();q.ellipse(x,y-.4,14,2.6,0,0,TAU);q.stroke();q.save();q.translate(x,y);q.scale(.6,.6);const cam=new Path2D('M-14-52C-12-36-8-34-9-26C-10-20-14-16-11-6Q0-1 11-6C14-16 10-20 9-26C8-34 12-36 14-52Z');q.fillStyle='rgba(255,255,255,.35)';q.fill(cam);q.save();q.clip(cam);box(q,-20,-44,40,44,'#c43c12');box(q,-9,-52,3,50,'rgba(255,225,180,.6)');q.restore();q.strokeStyle='rgba(255,255,255,.95)';q.lineWidth=1.7;q.stroke(cam);q.restore()});
  for(let i=0;i<3;i++){const z=(i/3+t/90)%1;circ(g,274+Math.sin(z*7+i)*4,pan-50-z*26,2.4+z*4,`rgba(255,255,255,${.3*Math.sin(z*Math.PI)})`)}
  oturan(g,322,pan-15,1.08,TEKIR,t,{arka:1,nazar:1});uyuyan(g,120,pan-15,.82,SMOKIN,t);
  /* the evil eye in the corner of the window */
  const s=Math.sin(t/17)*.09*(t?1:0);g.save();g.translate(371,h*.285);g.rotate(s);g.strokeStyle='#d8202f';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-26);g.lineTo(0,36);g.stroke();nazar(g,0,0,4.4);nazar(g,0,18,12);g.strokeStyle='#d8202f';for(const a of [-4,-1.4,1.4,4]){g.beginPath();g.moveTo(0,32);g.lineTo(a,46);g.stroke()}g.restore();iznik(K,pan)}}
});

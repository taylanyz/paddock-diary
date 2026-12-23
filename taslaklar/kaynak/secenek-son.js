{const b=DATA.find(c=>c.id===BASE);DATA.splice(0,DATA.length,...OPT.map(([id])=>({...b,id})))}
const show0=show;show=k=>{show0(k);[...grid.children].forEach((li,i)=>li.insertAdjacentHTML('beforeend',`<p class="cap"><b>${OPT[i][1]}</b>${OPT[i][2]}</p>`))};
document.querySelector('h1').textContent=HEAD;NOTES.varsayilan[1]='Taslaklar ve şimdiki kart yan yana. Hareketi açıp kartların üzerine gel.';nav.querySelectorAll('[data-k],.gap').forEach(b=>b.remove());
Promise.all([...document.fonts].filter(f=>/^"?(S|U) /.test(f.family)).map(f=>f.load().catch(()=>0))).then(()=>show('varsayilan'));show('varsayilan');

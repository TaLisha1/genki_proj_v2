const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hira=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s/g,'');
const BR=/\[[^\]]*\]|\([^)]*\)/g;
const rn=s=>s.toLowerCase().replace(/ё/g,'е').replace(BR,' ').replace(/[^\p{L}\p{N}\s-]/gu,' ').replace(/\s+/g,' ').trim();
const variants=w=>[w.meaning,w.extra].filter(Boolean).join(';').replace(BR,' ').split(/[;\/,]/).map(rn).filter(Boolean);
const okRu=(w,a)=>{const u=rn(a);return u.length>=3&&variants(w).some(v=>v===u||v.includes(u))};
//DOM
async function loadData(){try{const r=await fetch('data/data.json',{cache:'no-cache'});if(!r.ok)throw 0;return await r.json()}catch(e){document.body.insertAdjacentHTML('afterbegin','<p class="err" style="padding:16px">Не удалось загрузить data/data.json. Открывайте сайт по ссылке GitHub Pages: из локального файла данные не загружаются.</p>');throw e}}
const lt=(D,n)=>{const l=D.lessons.find(x=>x.n===n);return l?`Урок ${n} — ${l.jp} (${l.en})`:`Урок ${n}`};
function chips(el,items,set,cb,single){
 el.innerHTML=items.map(([v,t],i)=>`<button type="button" class="chip${set.has(v)?' on':''}" data-i="${i}">${esc(t)}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const v=items[b.dataset.i][0];
  if(single){set.clear();set.add(v)}else set.has(v)?set.delete(v):set.add(v);cb()}}

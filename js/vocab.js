(async()=>{
const D=await loadData(),EX=['Суффикс','Фраза-шаблон'];
const S={les:new Set(D.lessons.map(l=>l.n)),pos:new Set(),m:new Set(['fw']),n:10};
const base=()=>D.vocab.filter(w=>!EX.includes(w.type)&&S.les.has(w.lesson));
const pool=()=>base().filter(w=>!S.pos.size||S.pos.has(w.pos));
const kanaOnly=w=>w.word.normalize('NFKC')===w.kana.normalize('NFKC');
const shuffle=a=>{a=[...a];for(let k=a.length-1;k>0;k--){const j=Math.random()*(k+1)|0;[a[k],a[j]]=[a[j],a[k]]}return a};
const mode=()=>[...S.m][0],nk=s=>s.normalize('NFKC').replace(/\s/g,'');
let deck=[],i=0,ok=0,errs=[];
function setup(){
 const cnt={};base().forEach(w=>cnt[w.pos]=(cnt[w.pos]||0)+1);[...S.pos].forEach(p=>{if(!cnt[p])S.pos.delete(p)});
 const max=pool().length;
 $('app').innerHTML=`<h2>Режим</h2><div id=cm class=chips></div><h2>Уроки</h2><div id=cl class=chips></div><h2>Части речи <small>(не выбрано — все)</small></h2><div id=cp class=chips></div><h2>Количество карточек</h2><input type=number id=n min=1 max="${max}" value="${Math.min(S.n,max)||''}"><div class=sm>Доступно слов: ${max}</div><p><button class="btn primary" id=go>Начать</button></p><p class=err id=msg></p>`;
 chips($('cm'),[['fw','Кандзи → чтение и перевод'],['rv','Перевод → кандзи']],S.m,setup,true);
 chips($('cl'),D.lessons.map(l=>[l.n,'Урок '+l.n]),S.les,setup);
 chips($('cp'),Object.keys(cnt).sort().map(p=>[p,`${p} (${cnt[p]})`]),S.pos,setup);
 $('n').oninput=e=>{S.n=+e.target.value};
 $('go').onclick=()=>{const m=pool().length,n=Math.min(Math.max(+$('n').value||0,1),m);if(!m){$('msg').textContent='Нет подходящих слов: измените уроки или части речи.';return}start(shuffle(pool()).slice(0,n))};
}
function start(list){deck=shuffle(list);i=0;ok=0;errs=[];card()}
function card(){
 const w=deck[i],fw=mode()==='fw',ko=kanaOnly(w);
 $('app').innerHTML=`<div class=sm>Карточка ${i+1} из ${deck.length}</div><div class=card><div class=w>${esc(fw?w.word:w.meaning)}</div><div class=meta>${esc([w.pos,w.hint].filter(Boolean).join(' · '))}${!fw&&w.extra?'<br>'+esc(w.extra):''}</div>
 <input id=a1 lang=ja autocomplete=off autocapitalize=off spellcheck=false placeholder="${fw?'Чтение хираганой':'Слово (кандзи / кана)'}" ${fw&&ko?`disabled value="${esc(w.kana)}"`:''}>
 ${fw?'<input id=a2 lang=ru autocomplete=off placeholder="Перевод на русский">':''}
 <p><button class="btn primary" id=chk>Проверить</button></p><div id=fb></div></div>`;
 const f=[...document.querySelectorAll('#app input:not([disabled])')];
 f.forEach((el,k)=>el.onkeydown=e=>{if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return;e.preventDefault();k<f.length-1?f[k+1].focus():check()});
 $('chk').onclick=check;f[0].focus();
}
function check(){
 const w=deck[i],fw=mode()==='fw',a1=$('a1').value,a2=fw?$('a2').value:'';
 const r1=fw?(kanaOnly(w)||hira(a1)===hira(w.kana)):nk(a1)===nk(w.word),r2=fw?okRu(w,a2):true;
 const good=r1&&r2;good?ok++:errs.push({w,a1,a2});
 document.querySelectorAll('#app input').forEach(e=>e.disabled=true);
 const mk=b=>b?'<span class=ok>✓</span>':'<span class=bad>✗</span>';
 $('fb').innerHTML=`<div class="${good?'ok':'bad'}">${good?'Верно':'Есть ошибки'}</div><div>${esc(w.word)}${kanaOnly(w)?'':' ['+esc(w.kana)+']'} — ${esc(w.meaning)}${w.extra?'; '+esc(w.extra):''}</div><div class=sm>${fw?`Чтение ${kanaOnly(w)?'—':mk(r1)} · Перевод ${mk(r2)}`:`Написание ${mk(r1)}`}</div>`;
 const b=$('chk');b.textContent=i+1<deck.length?'Дальше':'Результат';b.onclick=()=>{i++;i<deck.length?card():finish()};b.focus();
}
function finish(){
 $('app').innerHTML=`<h2>Результат: ${ok} из ${deck.length}</h2>`+(errs.length?'<h3>Ошибки</h3>'+errs.map(({w,a1,a2})=>`<div class=err-item><b>${esc(w.word)}</b> ${kanaOnly(w)?'':'['+esc(w.kana)+']'} — ${esc(w.meaning)}${w.hint?' ('+esc(w.hint)+')':''}<br><small>Ваш ответ: ${esc([a1,a2].filter(Boolean).join(' / ')||'—')}</small></div>`).join(''):'<p>Без ошибок!</p>')+`<p class=row>${errs.length?'<button class="btn primary" id=rep>Повторить ошибки</button>':''}<button class=btn id=ex>Выход</button></p>`;
 if($('rep'))$('rep').onclick=()=>start(errs.map(e=>e.w));
 $('ex').onclick=()=>location.href='index.html';
}
setup();
})();

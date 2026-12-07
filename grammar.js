(async()=>{
const D=await loadData(),S={les:new Set(),g:new Set(),w:new Set(),f:new Set()};
const FM=[['sent','Перевод отдельных предложений с русского на японский'],['texts','Перевод небольших текстов с русского на японский'],['situation','Составление японских предложений по описанной ситуации'],['gaps','Заполнение пропусков в японских предложениях'],['fix','Исправление грамматических и лексических ошибок']];
const DF={1:'начальная: короткие простые предложения, минимум слов',2:'базовая: простые предложения по образцам из уроков',3:'средняя: более свободное построение, 1–2 конструкции в предложении',4:'повышенная: несколько конструкций в предложении, мини-контексты',5:'высокая: связные мини-тексты, сочетание многих конструкций'};
const okG=x=>S.les.has(x.lesson)&&x.active!=='Нет'&&x.status!=='Не использовать';
const gAv=()=>D.grammar.filter(okG);
const wAv=()=>D.vocab.filter(x=>okG(x)&&($('nw').checked||x.status!=='Новое'));
$('app').innerHTML=`<h2>1. Уроки</h2><div id=cl class=chips></div><label class=chk><input type=checkbox id=nw> Включать слова со статусом «Новое»</label><div class=sm>Записи с отметкой «Активно? = Нет» в списки не попадают.</div>
<h2>2. Грамматика <span id=gc class=sm></span></h2><div class=row><button class=btn id=ga>Выбрать всё</button><button class=btn id=gn>Снять выбор</button></div><div id=gl class=list></div>
<h2>3. Лексика <span id=wc class=sm></span></h2><div class=row><button class=btn id=wa>Выбрать всё</button><button class=btn id=wn>Снять выбор</button></div><div id=wl class=list></div>
<h2>4. Настройка занятия</h2><label>Количество заданий (1–50)<input type=number id=num min=1 max=50 value=10></label><label>Сложность<select id=df>${Object.entries(DF).map(([k,v])=>`<option value=${k}>${k} — ${v.split(':')[0]}</option>`).join('')}</select></label><label>Тема занятия (необязательно)<input id=tp></label><div class=col>${FM.map(([k,t])=>`<label class=chk><input type=checkbox data-f=${k}> ${t}</label>`).join('')}</div>
<h2>5. Готовый промт</h2><div class=row><button class="btn primary" id=gen>Сформировать промт</button><button class=btn id=cp>Скопировать промт</button></div><p id=msg class=sm></p><textarea id=out rows=14 placeholder="Здесь появится промт. Его можно редактировать."></textarea>`;
const grp=(a,fn)=>{let c=null,h='';a.forEach(x=>{if(x.lesson!==c){c=x.lesson;h+=`<div class=lh>${esc(lt(D,c))}</div>`}h+=fn(x)});return h||'<div class=item><small>Выберите урок.</small></div>'};
const cnt=()=>{$('gc').textContent=`Выбрано: ${S.g.size} из ${gAv().length}`;$('wc').textContent=`Выбрано: ${S.w.size} из ${wAv().length}`};
function lists(){
 const ga=gAv(),wa=wAv();[...S.g].forEach(i=>{if(!ga.some(x=>x.id===i))S.g.delete(i)});[...S.w].forEach(i=>{if(!wa.some(x=>x.id===i))S.w.delete(i)});
 $('gl').innerHTML=grp(ga,x=>`<label class=item><input type=checkbox data-k=g data-id=${x.id} ${S.g.has(x.id)?'checked':''}><span><b>${esc(x.name)}</b> <small>${esc(x.meaning)}</small></span></label>`);
 $('wl').innerHTML=grp(wa,x=>`<label class=item><input type=checkbox data-k=w data-id=${x.id} ${S.w.has(x.id)?'checked':''}><span><b>${esc(x.word)}</b> ${esc(x.kana)} <small>${esc(x.meaning)}${x.hint?' ('+esc(x.hint)+')':''}${x.type&&x.type!=='Слово'?' · '+esc(x.type):''}${x.status==='Новое'?' · новое':''}</small></span></label>`);cnt()}
chips($('cl'),D.lessons.map(l=>[l.n,'Урок '+l.n]),S.les,lists);lists();
$('nw').onchange=lists;
$('app').addEventListener('change',e=>{const t=e.target;if(t.dataset.k){const s=S[t.dataset.k];t.checked?s.add(+t.dataset.id):s.delete(+t.dataset.id);cnt()}else if(t.dataset.f)t.checked?S.f.add(t.dataset.f):S.f.delete(t.dataset.f)});
const bulk=(s,a,on)=>{a.forEach(x=>on?s.add(x.id):s.delete(x.id));lists()};
$('ga').onclick=()=>bulk(S.g,gAv(),1);$('gn').onclick=()=>bulk(S.g,gAv(),0);$('wa').onclick=()=>bulk(S.w,wAv(),1);$('wn').onclick=()=>bulk(S.w,wAv(),0);
function build(){
 const G=D.grammar.filter(x=>S.g.has(x.id)),W=D.vocab.filter(x=>S.w.has(x.id)),n=+$('num').value,ls=[...S.les].sort((a,b)=>a-b);
 const fm=FM.filter(([k])=>S.f.has(k)).map(x=>x[1]),tp=$('tp').value.trim(),df=$('df').value,wi=new Set(W.map(x=>x.id));
 const ex=x=>x.example&&`   - Пример: ${x.example}${x.exampleRu?' — '+x.exampleRu:''}`;
 const gt=G.map((x,k)=>[`${k+1}. ${x.name} (Урок ${x.lesson})`,x.meaning&&`   - Значение / функция: ${x.meaning}`,x.form&&`   - Как образуется: ${x.form}`,ex(x),x.note&&`   - Заметка из базы: ${x.note}`].filter(Boolean).join('\n')).join('\n');
 const wt=W.map((x,k)=>[`${k+1}. ${x.word}${x.type&&x.type!=='Слово'?` [${x.type}]`:''} (Урок ${x.lesson})`,`   - Чтение: ${x.kana}`,x.pos&&`   - Часть речи: ${x.pos}`,`   - Основное значение: ${x.meaning}`,x.extra&&`   - Дополнительные значения: ${x.extra}`,x.hint&&`   - Уточнение: ${x.hint}`,x.rule&&`   - Правило употребления / образования: ${x.rule}`,x.restr&&`   - ОГРАНИЧЕНИЕ: ${x.restr}`,x.particle&&`   - Управление (частица): ${x.particle}`,ex(x),x.note&&`   - Заметка из базы: ${x.note}`].filter(Boolean).join('\n')).join('\n');
 const pr=D.rules.pairs.filter(p=>p.ids.some(i=>wi.has(i))),ty=[...new Set(W.map(x=>x.type).filter(t=>t&&t!=='Слово'))];
 const tpl=W.some(x=>['Суффикс','Фраза-шаблон'].includes(x.type));
 const known=x=>x.active!=='Нет'&&x.status!=='Новое'&&x.status!=='Не использовать'&&S.les.has(x.lesson);
 const bg=[D.grammar.filter(x=>known(x)&&!S.g.has(x.id)).map(x=>x.name),D.vocab.filter(x=>known(x)&&!S.w.has(x.id)&&x.type!=='Суффикс').map(x=>x.word)];
 const R=['Основной акцент делай на выбранной грамматике. Примерно 70–80% заданий должны тренировать выбранные конструкции.','Остальную изученную грамматику используй только при необходимости для естественного построения предложения.','Не используй неизвестную грамматику: только выбранные конструкции и грамматику выбранных уроков.','Активную лексику старайся использовать в разных контекстах. Не вставляй слова искусственно, если они не подходят по смыслу.','Не добавляй новые слова без необходимости. Если в выбранном материале недостаточно лексики для естественного задания, упрости задание.','Не считай новую грамматику и новые слова изученными: статусы в моей базе меняю только я.','Не давай подсказок до моей попытки ответить.','Выдавай только одно задание за раз. После моего ответа проверяй его и сразу разбирай ошибки, только потом переходи к следующему.','Проверяй грамматику, частицы, окончания, лексику и естественность формулировки.','Не считай допустимые альтернативные формулировки ошибками. Если ответ правильный, не придумывай ошибки.','Адаптируй задания по моим ошибкам, не выходя за пределы выбранной сложности.',`Нумеруй задания (Задание 1 из ${n} и т. д.). После последнего задания сформируй отчёт: сколько ответов полностью верно, с небольшими и с существенными ошибками, какие конструкции и слова вызвали трудности, что повторить. Затем выдай список ошибок таблицей с колонками: Дата | Тема занятия | Грамматика / слово | Тип ошибки | Мой вариант | Исправленный вариант | Комментарий / что повторить.`];
 if(tpl)R.splice(6,0,'«N» в записях означает подставляемое слово (числительное, название страны, имя и т. п.). В заданиях не пиши «N» и «...», только готовую форму. Суффиксы не употребляй отдельно от слова.');
 if(W.some(x=>x.restr))R.splice(6,0,'Строго соблюдай пометки «ОГРАНИЧЕНИЕ» у слов.');
 if(W.some(x=>x.status==='Новое'))R.splice(6,0,'Слова со статусом «Новое» в базе ещё только вводятся: используй их в простых контекстах.');
 const P=['# РОЛЬ\nТы — мой персональный преподаватель и тренажёр японского языка по учебнику Genki I. Ты проводишь интерактивное занятие строго по материалу, указанному ниже. Общайся со мной на русском языке; японский используй в самих заданиях и исправлениях.',
 `# ПАРАМЕТРЫ ЗАНЯТИЯ\n- Выбранные уроки: ${ls.map(l=>lt(D,l)).join('; ')}\n- Количество заданий: ${n}\n- Уровень сложности: ${df} — ${DF[df]}\n- Форматы упражнений:\n${fm.map(t=>'  • '+t).join('\n')}\n- Распределение по форматам: ${fm.length>1?'распредели задания между выбранными форматами примерно поровну и чередуй их':'все задания должны соответствовать единственному выбранному формату'}\n- Тема занятия: ${tp||'не задана — самостоятельно подбирай подходящие контексты в рамках выбранной грамматики и лексики'}`,
 `# АКТИВНАЯ ГРАММАТИКА (${G.length})\n`+(G.length?'Эти конструкции нужно тренировать в первую очередь. Каждая запись — отдельная конструкция или функция; не смешивай их между собой.\n\n'+gt:'Конструкции отдельно не выбраны. Тренируй грамматику выбранных уроков в целом, не выходя за её пределы.'),
 `# АКТИВНАЯ ЛЕКСИКА (${W.length})\n`+(W.length?'Используй именно эти слова (полный список, отмеченный мной):\n\n'+wt:'Конкретные слова не выбраны. Используй только самую простую лексику выбранных уроков и не вводи новые слова без необходимости.')];
 if(ty.length)P.push('# ТИПЫ ЗАПИСЕЙ\n'+ty.map(t=>`- ${t}: ${D.rules.types[t]||''}`).join('\n'));
 if(pr.length)P.push('# ПОХОЖИЕ ЗАПИСИ, КОТОРЫЕ НЕЛЬЗЯ ПУТАТЬ\n'+pr.map(p=>`- ${p.name}: ${p.diff}`).join('\n'));
 if(bg[0].length||bg[1].length)P.push('# УЖЕ ИЗУЧЕННОЕ (разрешено только как фон)\nЭтот материал можно использовать для естественности заданий, но не как главную цель. Ничего за его пределами не вводи.\n'+(bg[0].length?'- Грамматика: '+bg[0].join('; ')+'\n':'')+(bg[1].length?'- Слова: '+bg[1].join(', '):''));
 P.push('# ПРАВИЛА ПРОВЕДЕНИЯ ЗАНЯТИЯ\n'+R.map((r,k)=>`${k+1}. ${r}`).join('\n'),'# ПРАВИЛА ПРОВЕРКИ ОТВЕТОВ\nПосле каждого моего ответа показывай:\n1. Оценку: полностью верно / небольшие ошибки / существенные ошибки.\n2. Мой вариант.\n3. Исправленный японский вариант (если ответ верен — подтверди его).\n4. Перевод.\n5. Объяснение каждой ошибки.\nЗатем переходи к следующему заданию.','# НАЧАЛО ЗАНЯТИЯ\nПосле получения этого сообщения не пиши длинной теории и не пересказывай параметры. Сразу выдай Задание 1.');
 return P.join('\n\n')}
const msg=(t,c)=>{$('msg').textContent=t;$('msg').className=c||'sm'};
$('gen').onclick=()=>{const e=[],n=+$('num').value;
 if(!S.les.size)e.push('Выберите хотя бы один урок.');if(!S.g.size&&!S.w.size)e.push('Отметьте хотя бы одну конструкцию или слово.');
 if(!S.f.size)e.push('Выберите формат упражнений.');if(!Number.isInteger(n)||n<1||n>50)e.push('Количество заданий: целое число от 1 до 50.');
 if(e.length)return msg(e.join(' '),'err');$('out').value=build();msg(`Промт готов: грамматика — ${S.g.size}, слова — ${S.w.size}.`)};
$('cp').onclick=async()=>{const t=$('out');if(!t.value.trim())return msg('Сначала сформируйте промт.','err');
 let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){}
 if(!ok){t.select();try{ok=document.execCommand('copy')}catch(e){}}msg(ok?'Промт скопирован.':'Не удалось скопировать: текст выделен, нажмите Ctrl+C.',ok?'sm':'err')};
})();

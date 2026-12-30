'use strict';
/* продвинутая настройка: тест → функции → повторный тест */
const LONG={de:'Heute lerne ich neue Wörter. Die Übung dauert nur wenige Minuten. Mit jeder Zeile wird das Tippen ein bisschen leichter.',
fr:'Aujourd\'hui, j\'apprends de nouveaux mots. L\'exercice ne dure que quelques minutes. À chaque ligne, la frappe devient un peu plus facile.',
en:'Today I am learning new words. The exercise takes only a few minutes. With every line, typing gets a little easier.',
ru:'Сегодня я учу новые слова. Упражнение занимает всего несколько минут. С каждой строкой печатать становится немного легче.'};
function openAdv(){
  const p=S.profile;
  ui.ad={step:1,tab:0,first:null,last:null,p:p?Object.assign({},p,{goals:p.goals.slice()}):{native:'ru',target:'de',level:'A1',goals:['everyday','idiom'],cpm0:0,acc0:0}};
  go('adv');
}
function commitAdv(){
  fitWip(ui.ad.p);
  const d=ui.ad.p,lv=LEVELS.find(l=>l[0]===d.level)[2];
  if(!S.profile||S.profile.target!==d.target||S.startLevel!==lv){S.startLevel=lv;S.unlocked=lv;S.levelRounds=0;}
  S.profile=Object.assign({},d,{goals:d.goals.slice()});save();
}
const pill=(label,on,fn)=>h('button',{type:'button',class:'chip','aria-pressed':on?'true':'false',onclick:fn},label);
const pillRow=(title,opts,cur,fn)=>h('div',{class:'set'},h('div',{class:'t'},title),h('div',{class:'chips'},opts.map(o=>pill(o[1],cur===o[0],()=>{fn(o[0]);render();}))));
function langRows(){
  const d=ui.ad.p,langs=Object.keys(LANGS).map(k=>[k,langName(k)]);
  return [pillRow(T('Мой родной'),langs,d.native,v=>{d.native=v;if(d.target===v)d.target=v==='de'?'en':'de';}),
    pillRow(T('Хочу печатать'),langs.filter(l=>l[0]!==d.native),d.target,v=>{d.target=v;}),wipTag(d)].filter(Boolean);
}
function typeTest(done){
  const lang=ui.ad.p.target,log=[];
  const line=h('div',{class:'line long',id:'line'});
  const input=FIELD;
  const kb=S.settings.kb?buildKb(lang):null;ui.kb=kb;
  const typer=makeTyper({text:LONG[lang],lang,line,input,
    onGood:(ch,got)=>{log.push({t:performance.now()});kbFlash(got,true);},
    onBad:(ex,got)=>{log.push({bad:true});kbFlash(got,false);},
    onBack:kbBack,
    onDone:info=>done({cpm:info.ms>0?Math.round(info.chars/(info.ms/60000)):0,acc:Math.max(0,Math.round((1-info.errs/info.chars)*100)),log})});
  ui.typer=typer;
  setTimeout(()=>input.focus(),0);
  return [line,tapHint(),kb?kb.el:null];
}
function panel(){
  const tab=ui.ad.tab,d=ui.ad.p;
  if(tab===0)return langRows().concat([
    pillRow(T('Мой нынешний'),levelsFor(d).map(l=>[l[0],l[0]]),d.level,v=>{d.level=v;commitAdv();}),
    h('div',{class:'set'},h('div',{class:'t'},T('Цели')),h('div',{class:'chips'},goalsFor(d).map(g=>pill(CATS[g],d.goals.includes(g),()=>{
      d.goals=d.goals.includes(g)?d.goals.filter(x=>x!==g):d.goals.concat(g);if(!d.goals.length)d.goals=[g];commitAdv();render();}))))]);
  /* остальные вкладки берут те же блоки, что и «Настройки» */
  const box=h('div',null,viewSettings()),head=box.querySelectorAll('h3.grp')[tab],out=[];
  for(let n=head&&head.nextElementSibling;n&&!n.matches('h3.grp');n=n.nextElementSibling)if(!n.matches('.acts'))out.push(n);
  return out;
}
function viewAdv(){
  const a=ui.ad,tabs=[[T('Языки и цели'),T('Что учим, с какого языка и зачем.')],[T('Режим'),T('По памяти, слепой режим, охота за ошибками.')],[T('Ошибки'),T('Повторы и «контрольный выстрел».')],[T('Урок'),T('Сколько фраз и когда отдыхать.')],[T('Клавиатура'),T('Раскладка, система и подсказки клавиш.')],[T('Вид'),T('Цвета артиклей, таблица и прогресс.')]];
  if(a.step===1)return h('section',{class:'sec adv'},h('h2',null,T('Шаг 1 из 3. Разминка')),h('p',{class:'sub'},T('Выбери языки и напечатай текст, чтобы было с чем сравнить.')),langRows(),typeTest(r=>{a.first=r;commitAdv();a.step=2;render();}));
  if(a.step===2){commitAdv();return h('section',{class:'sec adv'},h('h2',null,T('Шаг 2 из 3. Настрой под себя')),h('p',{class:'sub'},T('Пройди по вкладкам: всё сохраняется сразу.')),
    h('div',{class:'chips advnav'},tabs.map((x,i)=>pill(x[0],a.tab===i,()=>{a.tab=i;render();}))),
    h('div',{class:'bubble',role:'note'},tabs[a.tab][1]),
    panel(),
    h('div',{class:'acts'},a.tab<tabs.length-1?h('button',{class:'btn ghost',onclick:()=>{a.tab++;render();}},T('Дальше')):null,
      h('button',{class:'btn',onclick:()=>{a.step=3;a.last=null;render();}},T('Проверить на тексте'))));}
  const res=h('div',null);
  const show=r=>{
    a.last=r;res.textContent='';
    const tile=(v,l)=>h('div',{class:'tile'},h('b',null,String(v)),h('span',null,l));
    const chart=speedChart(r.log);
    res.append(h('div',{class:'tiles'},tile(a.first.cpm+' → '+r.cpm,T('знаков в минуту')),tile(a.first.acc+'%'+' → '+r.acc+'%',T('точность'))),
      ...(chart?[chart]:[]),
      h('div',{class:'acts'},h('button',{class:'btn',onclick:()=>startRound('normal')},T('Продолжить тренировку')),
        h('button',{class:'btn ghost',onclick:()=>{a.step=2;a.tab=0;render();}},T('Перенастроить функции ввода'))));
    res.scrollIntoView({block:'nearest'});
  };
  return h('section',{class:'sec adv'},h('h2',null,T('Шаг 3 из 3. Проверяем настройки')),h('p',{class:'sub'},T('Тот же текст ещё раз.')),typeTest(show),res);
}

function toggle(key,t,d){
  const inp=h('input',{type:'checkbox',class:'sw',id:'set-'+key,'aria-labelledby':'lab-'+key});
  inp.checked=!!S.settings[key];
  inp.onchange=()=>{S.settings[key]=inp.checked;save();};
  return h('div',{class:'set'},h('div',null,h('div',{class:'t',id:'lab-'+key},t),h('div',{class:'d'},d)),inp);
}
let resetArmed=false;
function viewSettings(){
  const rep=h('input',{type:'range',min:'0',max:'5',step:'1',id:'set-repeat','aria-labelledby':'lab-repeat'});
  rep.value=S.settings.repeat;
  const repv=h('span',{style:'min-width:18px;text-align:right;font-weight:600'},String(S.settings.repeat));
  rep.oninput=()=>{S.settings.repeat=+rep.value;repv.textContent=rep.value;save();};
  const len=h('select',{id:'set-len','aria-labelledby':'lab-len',style:'width:auto'},[8,12,20].map(n=>h('option',{value:n,selected:n===S.settings.roundLen},n)));
  len.onchange=()=>{S.settings.roundLen=+len.value;save();};
  const clen=h('select',{id:'set-clen','aria-labelledby':'lab-clen',style:'width:auto'},[20,30,40].map(n=>h('option',{value:n,selected:n===S.settings.chaserLen},n)));
  clen.onchange=()=>{S.settings.chaserLen=+clen.value;save();};
  const lcap=h('select',{id:'set-lcap','aria-labelledby':'lab-lcap',style:'width:auto'},[30,40,50,60].map(n=>h('option',{value:n,selected:n===S.settings.lessonCap},n)));
  lcap.onchange=()=>{S.settings.lessonCap=+lcap.value;save();};
  const fat=h('select',{id:'set-fat','aria-labelledby':'lab-fat',style:'width:auto'},[10,15,20].map(n=>h('option',{value:n,selected:n===S.settings.fatigue},'+'+n+T(' п.п.'))));
  fat.onchange=()=>{S.settings.fatigue=+fat.value;save();};
  const nr=normRate();
  const normText=nr===null?T('Твоя норма ещё определяется: нужно минимум 2 урока от 8 фраз.'):T('Твоя норма сейчас: ')+Math.round(nr*100)+T('% фраз с опечатками.');
  const out=[
    h('h2',{style:'font-size:24px;font-weight:800;letter-spacing:-.02em'},T('Настройки')),
    h('p',{class:'sub',style:'color:var(--muted)'},T('Лёгкие настройки для удобной печати')),
    h('div',null,
      h('h3',{class:'grp'},T('Языки и цели')),
      h('div',{class:'acts'},h('button',{class:'btn',onclick:()=>go('setup')},T('Изменить языки и цели'))),
      h('h3',{class:'grp'},T('Режим тренировки')),
      toggle('memory',T('По памяти'),T('Фраза скрыта сразу, виден только перевод. Есть кнопка «Подсмотреть».')),
      toggle('blind',T('Слепой режим'),T('Слово исчезает через 3 секунды после появления. Печатаешь по памяти.')),
      toggle('chaser','Chaser mod',T('Сначала цикл новых фраз без повторов, потом погоня: фразы с опечатками возвращаются в случайном порядке, а чем больше опечаток, тем чаще. Повтор слова и «контрольный выстрел» в этом режиме не используются.')),
      h('div',{class:'set'},h('div',null,h('div',{class:'t',id:'lab-clen'},T('Фраз в цикле Chaser')),h('div',{class:'d'},T('Сколько фраз идёт подряд до погони. Не больше двух третей от максимума фраз в уроке.'))),clen),
      h('h3',{class:'grp'},T('Ошибки и повторы')),
      toggle('stopOnError',T('Остановка на опечатке'),T('Включено: курсор стоит, пока не набран верный символ. Выключено: сквозной ввод, опечатки отмечаются, но набор идёт дальше.')),
      toggle('caseCheck',T('Учитывать регистр'),T('Верная буква в неверном регистре подсвечивается жёлтым и не попадает в разбор ошибок. Выключено: регистр не проверяется.')),
      h('div',{class:'set'},h('div',null,h('div',{class:'t',id:'lab-repeat'},T('Повтор слова с ошибкой')),h('div',{class:'d'},T('Сколько раз подряд напечатать слово заново после ошибки, чтобы закрепить движения. 0 — без повторов.'))),h('div',{style:'display:flex;gap:10px;align-items:center'},rep,repv)),
      toggle('shot',T('«Контрольный выстрел»'),T('Слово с ошибкой внезапно возвращается позже в том же раунде, без предупреждения.')),
      h('h3',{class:'grp'},T('Урок и отдых')),
      h('div',{class:'set'},h('div',null,h('div',{class:'t',id:'lab-len'},T('Слов в уроке')),h('div',{class:'d'},T('В обычном режиме. В Chaser mod длину цикла задаёшь отдельно.'))),len),
      h('div',{class:'set'},h('div',null,h('div',{class:'t',id:'lab-lcap'},T('Максимум фраз в уроке')),h('div',{class:'d'},T('Когда набрано столько фраз (новые, повторы и возвраты), урок заканчивается, и тренажёр подводит итоги.'))),lcap),
      toggle('fatigueOn',T('Остановка при усталости'),T('Если в последних новых фразах (10, в коротком уроке 5) опечаток выше твоей нормы на выбранный порог, урок заканчивается. ')+normText),
      h('div',{class:'set'},h('div',null,h('div',{class:'t',id:'lab-fat'},T('Порог усталости')),h('div',{class:'d'},T('На сколько процентных пунктов доля фраз с опечатками должна превысить норму.'))),fat),
      h('h3',{class:'grp'},T('Клавиатура и набор')),
      h('div',{class:'set'},h('div',null,h('div',{class:'t'},T('Раскладка на устройстве')),h('div',{class:'d'},T('Выбери раскладку, которой печатаешь: экранная клавиатура покажет именно её.'))),h('div',{class:'chips'},[['auto',T('Как язык тренировки')],['de','Deutsch (QWERTZ)'],['en','English (US)'],['ru','Русская'],['fr','Français (AZERTY)']].map(o=>h('button',{type:'button',class:'chip','aria-pressed':(S.settings.layout||'auto')===o[0]?'true':'false',onclick:()=>{S.settings.layout=o[0];save();render();}},o[1])))),
      toggle('strict',T('Строгие спецсимволы'),T('Требовать ä, ö, ü, ß, ё и французские é, è, ç. Если выключить, достаточно букв без значков.')),
      toggle('kb',T('Клавиатура на экране'),T('Раскладка языка, который ты тренируешь. Нажатая клавиша подсвечивается зелёным, если всё верно, и оранжевым при опечатке.')),
      toggle('nexthint',T('Подсказка следующей клавиши'),T('На экранной клавиатуре слегка подсвечивается клавиша, которую нажать следующей. Пока фраза скрыта, подсказки нет.')),
      h('div',{class:'set'},h('div',null,h('div',{class:'t'},T('Система')),h('div',{class:'d'},T('Расположение знаков препинания на Mac и Windows может отличаться.'))),h('div',{class:'chips'},[['mac','Mac'],['win','Windows']].map(o=>h('button',{type:'button',class:'chip','aria-pressed':(isMac()?'mac':'win')===o[0]?'true':'false',onclick:()=>{S.settings.os=o[0];save();render();}},o[1])))),
      h('h3',{class:'grp'},T('Подсказки и вид')),
      h('div',{class:'set'},h('div',null,h('div',{class:'t'},T('Внешний вид')),h('div',{class:'d'},T('Системная тема повторяет настройку устройства.'))),h('div',{class:'chips'},[['light',T('Светлая')],['dark',T('Тёмная')],['system',T('Системная')]].map(o=>h('button',{type:'button',class:'chip','aria-pressed':(S.settings.theme||'system')===o[0]?'true':'false',onclick:()=>{S.settings.theme=o[0];save();render();}},o[1])))),
      toggle('colors',T('Цвета артиклей'),T('Окраска артиклей и склоняемых слов по роду.')),
      toggle('table',T('Таблица падежей'),T('Блок «Артикли по падежам» в уроке и словаре.')),
      toggle('dash',T('Панель прогресса'),T('Статистика и фраза дня на главной.'))
    ),
    h('div',{class:'acts'},
      h('button',{class:'btn ghost',id:'resetbtn',onclick:e=>{
        if(!resetArmed){resetArmed=true;e.target.textContent=T('Нажми ещё раз, чтобы стереть прогресс');setTimeout(()=>{resetArmed=false;const b=document.getElementById('resetbtn');if(b)b.textContent=T('Сбросить прогресс');},4000);}
        else{resetArmed=false;try{localStorage.removeItem(KEY);}catch(x){}S=defState();toast(T('Прогресс сброшен.'));go('home');}
      }},T('Сбросить прогресс')))
  ];
  return out;
}

'use strict';
/* настройка */
function newSetup(){
  const p=S.profile,st=S.settings;
  const extra={kb:st.kb,blind:st.blind,repeat:st.repeat||2,memory:!!st.memory};
  return p?Object.assign({step:1,native:p.native,target:p.target,level:p.level,goals:p.goals.slice(),free:'',test:null,preset:'keep'},extra)
          :Object.assign({step:0,native:'ru',target:'de',level:'A1',goals:['everyday','idiom'],free:'',test:null,preset:'std'},extra);
}
const PRESETS=[
  ['soft',T('Мягкий старт'),T('Короткий урок из 8 фраз, без повторов после ошибки. Заканчивается раньше при признаках усталости.'),{repeat:0,memory:false,shot:false,chaser:false,roundLen:8,lessonCap:30,fatigueOn:true,fatigue:10}],
  ['std',T('Обычный'),T('Урок из 12 фраз плюс возвраты ошибок. Число повторов выбираешь сам.'),{memory:false,repeat:2,shot:true,chaser:false,roundLen:12,lessonCap:50,fatigueOn:true,fatigue:15}],
  ['hard',T('Охота за ошибками'),T('Chaser mod: до 30 фраз подряд, потом погоня за опечатками. Не больше 50 фраз за урок.'),{repeat:0,shot:false,chaser:true,chaserLen:30,lessonCap:50,fatigueOn:true,fatigue:20}]
];
function setupToggle(id,t,d,get,set){
  const inp=h('input',{type:'checkbox',class:'sw',id:'ob-'+id,'aria-labelledby':'oblab-'+id});
  inp.checked=!!get();inp.onchange=()=>set(inp.checked);
  return h('div',{class:'set'},h('div',null,h('div',{class:'t',id:'oblab-'+id},t),h('div',{class:'d'},d)),inp);
}
function viewIntro(s){
  const pt=(n,t,d)=>h('div',{class:'feat'},h('h3',null,n+'  '+t),h('p',null,d));
  return [
    h('h2',{style:'margin-top:18px;font-size:24px;font-weight:800;letter-spacing:-.02em'},T('Как это работает')),
    h('p',{class:'sub',style:'color:var(--muted)'},T('Три минуты на настройку, и можно печатать.')),
    h('div',{class:'grid',style:'margin-top:20px'},
      pt('1.',T('Печатаешь целые фразы'),T('Слово и перевод на экране, ты набираешь фразу на изучаемом языке. Так запоминаются написание, артикли и умлауты.')),
      pt('2.',T('У урока есть конец'),T('Он заканчивается, когда новый материал введён, набран лимит фраз или опечаток стало заметно больше обычного. В конце статистика и шкала достижений.')),
      pt('3.',T('Ошибки возвращаются'),T('Фразы с опечатками приходят позже.'))
    ),
    h('p',{class:'sub',style:'color:var(--muted);margin-top:22px'},T('Дальше: языки и уровень, цели, стиль тренировки, короткая проверка скорости. Всё можно поменять потом в настройках.')),
    h('div',{class:'acts'},h('button',{class:'btn',id:'ob-go',onclick:()=>{s.step=1;render();}},T('Настроить')))
  ];
}
function viewPrefs(s){
  const kept=!!S.profile;
  const list=PRESETS.map(p=>[p[0],p[1],p[2]]);
  if(kept)list.push(['keep',T('Оставить как есть'),T('Сохранить текущие настройки тренировки без изменений.')]);
  const cards=h('div',{class:'pres',role:'group','aria-label':T('Стиль тренировки')},
    list.map(p=>h('button',{type:'button',class:'pre','aria-pressed':s.preset===p[0]?'true':'false',onclick:()=>{s.preset=p[0];render();}},
      h('b',null,p[1]),h('span',null,p[2]))));
  return [
    h('h2',{style:'margin-top:18px;font-size:22px;font-weight:800'},T('Как тебе удобнее печатать?')),
    h('p',{class:'sub',style:'color:var(--muted)'},T('Шаг 3 из 4. Выбери стиль тренировки. Любую мелочь можно поменять потом в настройках.')),
    cards,
    s.preset==='std'?h('div',{class:'set'},h('div',{class:'t'},T('Повторов после ошибки')),h('div',{class:'chips'},[0,1,2,3].map(k=>h('button',{type:'button',class:'chip','aria-pressed':s.repeat===k?'true':'false',onclick:()=>{s.repeat=k;render();}},String(k))))):null,
    s.preset==='hard'?h('div',{class:'set'},h('div',{class:'t'},T('Как показывать фразу')),h('div',{class:'chips'},[[false,T('Слепой режим (исчезает через 3 с)')],[true,T('По памяти (виден только перевод)')]].map(o=>h('button',{type:'button',class:'chip','aria-pressed':s.memory===o[0]?'true':'false',onclick:()=>{s.memory=o[0];render();}},o[1])))):null,
    h('div',null,
      setupToggle('kb',T('Клавиатура на экране'),T('Подсвечивает нажатую клавишу: зелёным, если верно, оранжевым при опечатке.'),()=>s.kb,v=>{s.kb=v;}),
      s.preset==='hard'?null:setupToggle('blind',T('Слепой режим'),T('Слово исчезает через 3 секунды, печатаешь по памяти. Лучше включать позже.'),()=>s.blind,v=>{s.blind=v;})
    ),
    h('div',{class:'acts'},
      h('button',{class:'btn ghost',onclick:()=>{s.step=2;render();}},T('Назад')),
      h('button',{class:'btn',id:'ob-next',onclick:()=>{
        const p=PRESETS.find(x=>x[0]===s.preset);
        if(p)Object.assign(S.settings,p[3]);
        S.settings.kb=s.kb;S.settings.blind=s.preset==='hard'?!s.memory:s.blind;
        if(s.preset==='std')S.settings.repeat=s.repeat;
        if(s.preset==='hard')S.settings.memory=s.memory;
        save();s.step=4;render();}},T('Дальше')))
  ];
}

function viewSetup(){
  const s=ui.setup;
  if(isWip(s)&&!WIP_LEVELS.includes(s.level))s.level='A1';
  const steps=h('div',{class:'steps'},[1,2,3,4].map(i=>h('span',{class:i<=s.step?'on':''})));
  const wrap=h('section',null,steps);
  wrap.append=(...k)=>Element.prototype.append.apply(wrap,k.filter(x=>x!=null&&x!==false));
  if(s.step===0){
    return viewIntro(s);
  }else if(s.step===1){
    const tl=Object.keys(LANGS).filter(k=>k!==s.native);
    wrap.append(
      h('h2',{style:'margin-top:18px;font-size:22px;font-weight:800'},T('Для начала несколько вопросов')),
      h('p',{class:'sub',style:'color:var(--muted)'},T('Шаг 1 из 4. Языки и уровень.')),
      h('div',{class:'two'},
        h('div',{class:'field'},h('label',{for:'s-native'},T('Мой родной язык')),
          h('select',{id:'s-native',onchange:e=>{s.native=e.target.value;if(s.target===s.native)s.target=Object.keys(LANGS).find(k=>k!==s.native);render();}},
            Object.keys(LANGS).map(k=>h('option',{value:k,selected:k===s.native},langName(k))))),
        h('div',{class:'field'},h('label',{for:'s-target'},T('Хочу печатать и учить')),
          h('select',{id:'s-target',onchange:e=>{s.target=e.target.value;render();}},
            tl.map(k=>h('option',{value:k,selected:k===s.target},langName(k)))))
      ),
      h('div',{class:'field'},h('label',{for:'s-level'},T('Мой нынешний уровень языка')),
        h('select',{id:'s-level',onchange:e=>{s.level=e.target.value;}},
          levelsFor(s).map(l=>h('option',{value:l[0],selected:l[0]===s.level},l[1])))),
      wipTag(s),
      h('div',{class:'acts'},h('button',{class:'btn',onclick:()=>{fitWip(s);s.step=2;render();}},T('Дальше')))
    );
  }else if(s.step===2){
    const chips=h('div',{class:'chips',role:'group','aria-label':T('Цели')},
      goalsFor(s).map(g=>h('button',{type:'button',class:'chip','aria-pressed':s.goals.includes(g)?'true':'false',onclick:()=>{
        s.goals=s.goals.includes(g)?s.goals.filter(x=>x!==g):s.goals.concat(g);render();}},CATS[g])));
    wrap.append(
      h('h2',{style:'margin-top:18px;font-size:22px;font-weight:800'},T('Зачем тебе язык?')),
      h('p',{class:'sub',style:'color:var(--muted)'},T('Шаг 2 из 4. От целей зависит, какие слова и выражения ты будешь печатать.')),
      chips,
      h('div',{class:'acts'},
        h('button',{class:'btn ghost',onclick:()=>{s.step=1;render();}},T('Назад')),
        h('button',{class:'btn',disabled:!s.goals.length&&!S.ai.length,onclick:()=>{s.step=3;render();}},T('Дальше')))
    );
  }else if(s.step===3){
    wrap.append(...viewPrefs(s));
  }else{
    const line=h('div',{class:'line',id:'line'});
    const input=FIELD;
    const res=h('div',{id:'testres'});
    const kb=S.settings.kb?buildKb(s.target):null;ui.kb=kb;
    wrap.append(
      h('h2',{style:'margin-top:18px;font-size:22px;font-weight:800'},T('Проверим скорость печати')),
      h('p',{class:'sub',style:'color:var(--muted)'},T('Шаг 4 из 4. Напечатай предложение. Это нужно, чтобы потом показать твой прогресс.')),
      line,tapHint(),kb?kb.el:null,res
    );
    const finish=(cpm,acc)=>{
      const p={native:s.native,target:s.target,level:s.level,goals:s.goals.slice(),cpm0:cpm||0,acc0:acc||0};
      const same=S.profile&&S.profile.target===s.target;
      S.profile=p;
      const lv=LEVELS.find(l=>l[0]===s.level)[2];
      if(!same||S.startLevel!==lv){S.startLevel=lv;S.unlocked=Math.max(lv,same?S.unlocked:lv);S.levelRounds=0;}
      save();startRound('normal');
    };
    const log=[];
    const typer=makeTyper({text:TESTS[s.target],lang:s.target,line,input,
      onGood:(ch,got)=>{log.push({t:performance.now()});kbFlash(got,true);},
      onBad:(ex,got)=>{log.push({bad:true});kbFlash(got,false);},
      onBack:kbBack,
      onDone:info=>{
        const cpm=info.ms>0?Math.round(info.chars/(info.ms/60000)):0;
        const acc=Math.max(0,Math.round((1-info.errs/info.chars)*100));
        res.textContent='';
        res.append(
          h('div',{class:'tiles'},
            h('div',{class:'tile'},h('div',{class:'n'},cpm),h('div',{class:'l'},T('знаков в минуту'))),
            h('div',{class:'tile'},h('div',{class:'n'},acc+'%'),h('div',{class:'l'},T('точность')))),
          speedChart(log),
          h('div',{class:'acts'},h('button',{class:'btn',onclick:()=>finish(cpm,acc/100)},T('Начать тренировку')))
        );
      }});
    ui.typer=typer;
    wrap.append(
      h('div',{class:'acts'},
        h('button',{class:'btn ghost',onclick:()=>{s.step=3;render();}},T('Назад')),
        h('button',{class:'btn ghost',onclick:()=>finish(0,0)},T('Пропустить тест')))
    );
    setTimeout(()=>input.focus(),0);
  }
  return wrap;
}

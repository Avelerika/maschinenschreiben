'use strict';
function dashboard(){
  if(!S.settings.dash)return null;
  const days=S.stats.days||{},get=i=>days[dayKey(i)]||{n:0,ok:0,ch:0,ms:0};
  let streak=0;for(let i=get(0).n?0:1;get(i).n;i++)streak++;
  const week=[6,5,4,3,2,1,0].map(get),sum=k=>week.reduce((a,d)=>a+d[k],0);
  const goal=S.settings.dayGoal||20,today=get(0).n;
  const pool=levelPool(),learned=pool.filter(it=>st(it).streak>=2).length;
  const max=Math.max(goal,...week.map(d=>d.n));
  const tile=(v,l)=>h('div',{class:'tile'},h('b',null,String(v)),h('span',null,l));
  const hard=pool.filter(it=>st(it).errs>0&&st(it).streak<2).sort((a,b)=>st(b).errs-st(a).errs).slice(0,5);
  let seed=0;for(const c of dayKey())seed=(seed*31+c.charCodeAt(0))>>>0;
  const pod=pool.length?pool[seed%pool.length]:null,p=S.profile;
  const phrase=it=>h('div',{class:'li'},h('span',{class:'a'},deText(textOf(it,p.target),p.target)),h('span',{class:'b'},textOf(it,p.native)));
  return h('section',{class:'sec'},
    h('h2',null,T('Твой прогресс')),
    h('div',{class:'tiles'},
      tile(streak,T('дней подряд')),tile(today+' / '+goal,T('фраз сегодня')),tile(learned,T('освоено на уровне')),
      tile(sum('n')?Math.round(sum('ok')/sum('n')*100)+'%':'—',T('без ошибок за 7 дней')),
      tile(sum('ms')?Math.round(sum('ch')/sum('ms')*60000):'—',T('зн/мин за 7 дней'))),
    today>=goal?h('p',{class:'status good'},T('Цель дня выполнена!')):null,
    h('div',{class:'week','aria-label':T('Фраз за последние 7 дней (справа сегодня)')},week.map((d,i)=>h('div',null,h('i',{style:'height:'+Math.round(d.n/max*80)+'px'}),h('span',null,String(d.n))))),
    h('p',{class:'sub'},T('Фраз за последние 7 дней (справа сегодня)')),
    h('div',{class:'chips'},h('span',null,T('Цель на день:')),[10,20,40].map(n=>h('button',{type:'button',class:'chip','aria-pressed':goal===n?'true':'false',onclick:()=>{S.settings.dayGoal=n;save();render();}},String(n)))),
    h('p',null,T('Уровень: ')+p.level+': '+learned+' / '+pool.length),
    h('div',{class:'bar'},h('i',{style:'width:'+(pool.length?learned/pool.length*100:0)+'%'})),
    pod?h('div',null,h('h3',{class:'grp'},T('Фраза дня')),phrase(pod)):null,
    hard.length?h('div',null,h('h3',{class:'grp'},T('Самые трудные фразы')),hard.map(phrase),h('button',{class:'btn ghost sm',style:'margin-top:10px',onclick:()=>startRound('errors')},T('Тренировать ошибки'))):null
  );
}

function viewHome(){
  const p=S.profile;
  const hero=h('section',{class:'hero'},
    h('h1',null,'Maschinenschreiben!'),
    h('p',null,LANG==='en'?'Your fingers learn the keys, your brain learns the words. Multitasking we deserve.':LANG==='de'?'Die Finger lernen Tasten, der Kopf lernt Wörter. Multitasking, das wir verdienen.':'Пальцы учат клавиши, голова — слова. Мультизадачность, которую мы заслужили.'),
    h('div',{class:'row'},
      p?h('button',{class:'btn',onclick:()=>startRound('normal')},T('Старт')):h('button',{class:'btn',onclick:()=>go('choose')},T('Начать')),
      p?h('button',{class:'btn ghost',onclick:()=>go('choose')},T('Настроить урок')):null,
      h('button',{class:'btn ghost',onclick:()=>p?go('dict'):go('setup')},T('Словарь')),
      !p||p.target==='de'?h('button',{class:'btn ghost',onclick:()=>go('game')},'Der? Die?! DAS?!'):null
    )
  );
  const out=[hero];
  if(p){
    out.push(wipTag(p),dashboard());
    out.push(h('section',{class:'sec'},
      h('div',{class:'cardline'},
        h('div',{class:'kv'},
          h('span',null,T('Печатаешь на '),h('b',null,LANGS[p.target])),
          h('span',null,T('Родной: '),h('b',null,LANGS[p.native])),
          h('span',null,T('Уровень: '),h('b',null,p.level)),
          S.settings.chaser?h('span',null,T('Режим: '),h('b',null,'Chaser mod')):null,
          h('span',null,T('Уроков: '),h('b',null,S.stats.rounds))
        ),
        p.cpm0?h('div',{class:'kv',style:'margin-top:6px'},h('span',null,T('Стартовая скорость: '),h('b',null,p.cpm0+T(' зн/мин'))),S.stats.bestCpm?h('span',null,T('Лучший раунд: '),h('b',null,S.stats.bestCpm+T(' зн/мин'))):null):null
      ),
      S.stats.totalErrs>0&&!(S.settings.dash&&levelPool().some(it=>st(it).errs>0&&st(it).streak<2))?h('div',{class:'acts',style:'margin-top:12px'},h('button',{class:'btn ghost sm',onclick:()=>startRound('errors')},T('Тренировать ошибки'))):null
    ));
  }
  const L=(ru,en,de)=>LANG==='en'?en:LANG==='de'?de:ru;
  const group=(title,cards)=>[h('h3',{class:'grp'},title),h('div',{class:'grid'},cards.map(c=>feat(L(...c[0]),L(...c[1]))))];
  out.push(h('section',{class:'sec'},
    h('h2',null,T('Чем займёмся?')),
    h('p',{class:'sub'},L("Коротко о том, как тут прокачиваются пальцы и голова","How your fingers and brain level up here","So leveln hier Finger und Kopf auf")),
    group(L("Прогрессия: от «ой» до «изи»","Progression: from “oops” to “easy”","Fortschritt: von „Ups“ zu „easy“"),[
      [["Уровни A0–C1","Levels A0–C1","Stufen A0–C1"],
       ["От «я тут впервые» до «спорю в комментариях на чужом языке». Дорос — переключай уровень.","From “first day here” to “arguing in the comments abroad”. Outgrown it? Switch levels.","Von „bin neu hier“ bis „streite in fremden Kommentarspalten“. Rausgewachsen? Stufe wechseln."]],
      [["Старое + новое","Old + new","Alt + neu"],
       ["Примерно пополам. Чем увереннее знаешь фразу, тем реже она приходит: вплоть до раза в 8 уроков.","Roughly half and half. The better you know a phrase, the rarer it shows up: down to once in 8 lessons.","Etwa halb und halb. Je sicherer ein Satz sitzt, desto seltener kommt er: bis nur noch alle 8 Lektionen."]],
      [["Ошибся? Отработаем","Missed? We drill it","Vertippt? Wird geübt"],
       ["Повторы слова (сколько скажешь), внезапный «контрольный выстрел» и отдельная тренировка ошибок. Они не уйдут от ответственности.","Repeats (you pick how many), a surprise “double tap” later and a separate mistake drill. No typo escapes justice.","Wiederholungen (so viele du willst), ein überraschender „Kontrollschuss“ und ein eigenes Fehlertraining. Kein Tippfehler entkommt."]],
      [["Видно, что растёшь","Proof you’re growing","Man sieht’s"],
       ["Серия дней, цель на день, график скорости после теста и ачивки вроде «This is fine».","Streaks, a daily goal, a speed chart after the test and achievements like “This is fine”.","Tagesserie, Tagesziel, Tempokurve nach dem Test und Erfolge wie „This is fine“."]]
    ]),
    group(L("Режимы: выбери свою боль","Modes: pick your poison","Modi: Such dir dein Leiden aus"),[
      [["Обычный","Classic","Klassisch"],
       ["Урок на 8, 12 или 20 фраз плюс работа над косяками. Классика, как бутерброд.","8, 12 or 20 phrases plus cleanup of your slip-ups. A classic, like toast.","8, 12 oder 20 Sätze plus Aufräumen deiner Patzer. Klassisch wie ein Butterbrot."]],
      [["Chaser mod","Chaser mod","Chaser mod"],
       ["Сначала новые фразы без повторов, потом погоня за теми, где были опечатки. Чем больше накосячено, тем настойчивее они возвращаются.","New phrases first, then a chase after the ones you fumbled. The more typos, the clingier they get.","Erst neue Sätze, dann die Jagd auf die vergeigten. Je mehr Fehler, desto anhänglicher."]],
      [["По памяти и слепой","From memory and blind","Aus dem Kopf und blind"],
       ["Фраза скрыта сразу или исчезает через 3 секунды. Есть «Подсмотреть», мы никому не скажем.","The phrase is hidden at once or vanishes after 3 seconds. There’s a peek button, we won’t tell.","Der Satz ist sofort weg oder verschwindet nach 3 Sekunden. Spicken geht, wir verraten nichts."]],
      [["Строго или на чилле","Strict or chill","Streng oder entspannt"],
       ["Остановка на опечатке: курсор стоит насмерть, пока не нажмёшь верную. Сквозной ввод: ошибся и летишь дальше.","Stop on typo: the cursor won’t budge until you get it right. Flow mode: typo, shrug, keep going.","Stopp bei Fehler: Der Cursor bleibt stur, bis es stimmt. Durchlauf: vertippt, egal, weiter."]]
    ]),
    group(L("Плюшки","Perks","Extras"),[
      [["Регистр под присмотром","Case patrol","Groß oder klein?"],
       ["Перепутал большую с маленькой — буква пожелтеет, но в разбор ошибок не попадёт. Жёлтая карточка, не красная.","Mixed up upper and lower case? The letter turns yellow but stays out of your mistake list. Yellow card, not red.","Groß und klein verwechselt? Der Buchstabe wird gelb, landet aber nicht bei den Fehlern. Gelbe Karte, keine rote."]],
      [["Цветные артикли","Colour-coded articles","Bunte Artikel"],
       ["Der синий, das зелёный, die розовый, множественное фиолетовое. Род видно, а не угадываешь.","Der is blue, das green, die pink, plural purple. See the gender, stop guessing.","Der blau, das grün, die pink, Plural lila. Genus sehen statt raten."]],
      [["Умная клавиатура","Smart keyboard","Schlaue Tastatur"],
       ["Раскладки DE, EN, RU и FR, Mac или Windows. Может тихонько подсказать следующую клавишу.","DE, EN, RU and FR layouts, Mac or Windows. Can quietly hint the next key.","DE-, EN-, RU- und FR-Layout, Mac oder Windows. Flüstert dir auf Wunsch die nächste Taste."]],
      [["Тысячи слов и фраз","Thousands of words and phrases","Tausende Wörter und Sätze"],
       ["По уровням и темам: от канцелярита до интернет-споров.","Sorted by level and topic: from office-speak to internet fights.","Nach Stufe und Thema: vom Amtsdeutsch bis zum Internetstreit."]],
      [["Знает, когда хватит","Knows when to stop","Weiß, wann Schluss ist"],
       ["Опечаток стало заметно больше твоей нормы? Урок сам закончится. Иди попей водички.","Way more typos than your usual? The lesson wraps itself up. Go drink some water.","Viel mehr Fehler als sonst? Die Lektion macht Feierabend. Trink mal ein Glas Wasser."]]
    ])
  ));
  return out;
}
function feat(t,d){return h('div',{class:'feat'},h('h3',null,t),h('p',null,d));}

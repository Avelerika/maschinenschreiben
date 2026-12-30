'use strict';
/* ---------- данные ---------- */
const LANGS={ru:'Русский',en:'English',de:'Deutsch',fr:'Français'};
/* язык в разработке: словарь есть только для этих уровней и части тем */
const WIP_LANGS=['fr'],WIP_LEVELS=['A0','A1'];
const isWip=p=>WIP_LANGS.includes(p.native)||WIP_LANGS.includes(p.target);
const langName=k=>LANGS[k]+(WIP_LANGS.includes(k)?' ('+T('в разработке')+')':'');
const wipTag=p=>isWip(p)?h('p',null,h('span',{class:'tag ai'},T('В разработке')),' ',T('Французский пока в разработке: доступны только уровни A0 и A1 и часть тем.')):null;
const levelsFor=p=>LEVELS.filter(l=>!isWip(p)||WIP_LEVELS.includes(l[0]));
const goalsFor=p=>isWip(p)?GOALS.filter(g=>BANK.some(it=>it.cat===g&&it[p.native]&&it[p.target])):GOALS;
function fitWip(p){
  if(!isWip(p))return;
  if(!WIP_LEVELS.includes(p.level))p.level='A1';
  if(!p.goals.some(g=>goalsFor(p).includes(g)))p.goals=p.goals.concat('everyday');
}
const CATS={everyday:T('Повседневное'),online:T('Интернет и споры'),work:T('Работа и переписка'),travel:T('Путешествия'),idiom:T('Фразеологизмы'),proverb:T('Пословицы'),tech:T('Технологии и код'),health:T('Здоровье'),law:T('Право и документы'),business:T('Бизнес и финансы'),media:T('Медиа, блоги и игры'),study:T('Языки, учёба и наука'),ai:T('От нейросети')};
const GOALS=['everyday','online','work','travel','idiom','proverb','tech','health','law','business','media','study'];
const LEVELS=[['A0',T('A0 — с нуля'),1],['A1',T('A1 — только начинаю'),1],['A2',T('A2 — базовый'),1],['B1',T('B1 — могу объясниться'),2],['B2',T('B2 — уверенно'),3],['C1',T('C1 и выше — свободно'),3]];
const TESTS={
  fr:'Aujourd\'hui, je m\'entraîne à taper vite et bien.',
  de:'Heute übe ich schnell und richtig zu tippen.',
  en:'Today I practice typing fast and accurately.',
  ru:'Сегодня я учусь печатать быстро и без ошибок.'
};
const ACCENTS='äöüßÄÖÜ';
const RELAX={'ä':'a','ö':'o','ü':'u','ß':'s','Ä':'A','Ö':'O','Ü':'U','ё':'е','Ё':'Е',
  'é':'e','è':'e','ê':'e','ë':'e','à':'a','â':'a','î':'i','ï':'i','ô':'o','ù':'u','û':'u','ç':'c',
  'É':'E','È':'E','Ê':'E','Ë':'E','À':'A','Â':'A','Î':'I','Ï':'I','Ô':'O','Ù':'U','Û':'U','Ç':'C'};

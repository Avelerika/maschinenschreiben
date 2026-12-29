'use strict';
/* ---------- данные ---------- */
const LANGS={ru:'Русский',en:'English',de:'Deutsch'};
const CATS={everyday:T('Повседневное'),online:T('Интернет и споры'),work:T('Работа и переписка'),travel:T('Путешествия'),idiom:T('Фразеологизмы'),proverb:T('Пословицы'),tech:T('Технологии и код'),health:T('Здоровье'),law:T('Право и документы'),business:T('Бизнес и финансы'),media:T('Медиа, блоги и игры'),study:T('Языки, учёба и наука'),ai:T('От нейросети')};
const GOALS=['everyday','online','work','travel','idiom','proverb','tech','health','law','business','media','study'];
const LEVELS=[['A0',T('A0 — с нуля'),1],['A1',T('A1 — только начинаю'),1],['A2',T('A2 — базовый'),1],['B1',T('B1 — могу объясниться'),2],['B2',T('B2 — уверенно'),3],['C1',T('C1 и выше — свободно'),3]];
const TESTS={
  de:'Heute übe ich schnell und richtig zu tippen.',
  en:'Today I practice typing fast and accurately.',
  ru:'Сегодня я учусь печатать быстро и без ошибок.'
};
const ACCENTS='äöüßÄÖÜ';
const RELAX={'ä':'a','ö':'o','ü':'u','ß':'s','Ä':'A','Ö':'O','Ü':'U','ё':'е','Ё':'Е'};

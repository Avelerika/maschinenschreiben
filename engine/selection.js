'use strict';
function st(it){
  const k=it.id+'|'+S.profile.target;
  return S.stats.items[k]||{seen:0,clean:0,errs:0,streak:0,lastRound:0};
}
function poolAll(){const p=S.profile;return BANK.concat(S.ai).filter(it=>it[p.native]&&it[p.target]);}
/* Строгий фильтр: только выбранные категории, без исключений. */
function byGoals(list){return list.filter(it=>it.cat==='ai'||S.profile.goals.includes(it.cat));}
/* по-русски печатаем только то, что набирается в русской раскладке */
const typable=it=>S.profile.target!=='ru'||!/[A-Za-z]/.test(it.ru);
function atLevel(list,l){return list.filter(it=>it.cat==='ai'||it.cefr===l||(l==='C1'&&it.cefr==='B2'));}
function levelPool(){return atLevel(byGoals(poolAll()).filter(typable),S.profile.level);}
/* если на уровне меньше n фраз, добираем из соседних уровней (сначала выше), но только из тех же категорий */
function goalPool(n){
  const all=byGoals(poolAll()).filter(typable),at=ORDER.indexOf(S.profile.level);
  let out=levelPool();
  const near=ORDER.slice(at+1).concat(ORDER.slice(0,at).reverse());
  for(const l of near){
    if(out.length>=n)break;
    const have=new Set(out.map(x=>x.id));
    out=out.concat(shuffle(all.filter(x=>x.cefr===l&&!have.has(x.id))).slice(0,n-out.length));
  }
  return out;
}
/* урок: половина повторения (интервалы по Лейтнеру), половина нового */
function lesson(n){
  const goal=goalPool(n);
  const r=S.stats.rounds+1,GAP=[1,1,2,4,8];
  const seen=goal.filter(it=>st(it).seen),fresh=goal.filter(it=>!st(it).seen);
  const due=it=>r-st(it).lastRound>=GAP[Math.min(st(it).streak,4)];
  const rank=it=>(due(it)?0:2)+(st(it).errs&&st(it).streak<2?0:1);
  const old=shuffle(seen.slice()).sort((a,b)=>rank(a)-rank(b)||st(a).lastRound-st(b).lastRound);
  const review=old.slice(0,Math.ceil(n/2));
  const start=seen.length?shuffle(fresh.slice()):shuffle(fresh.slice().sort((a,b)=>a.de.length-b.de.length).slice(0,n*4));
  let pick=review.concat(start.slice(0,n-review.length));
  if(pick.length<n)pick=pick.concat(old.slice(review.length,review.length+n-pick.length));
  return shuffle(pick);
}

/* ---------- раунд ---------- */
function weight(it){
  const s=st(it);let w=1;
  if(!s.seen)w=3;else if(s.errs>0&&s.streak===0)w=5;else if(s.streak>=2)w=0.25;
  if(s.lastRound===S.stats.rounds)w*=0.3;
  return w;
}
function wpick(list,n){
  const arr=list.map(it=>({it,w:weight(it)}));const out=[];
  while(out.length<n&&arr.length){
    const tot=arr.reduce((a,x)=>a+x.w,0);let r=Math.random()*tot,i=0;
    for(;i<arr.length;i++){r-=arr[i].w;if(r<=0)break;}
    if(i>=arr.length)i=arr.length-1;
    out.push(arr[i].it);arr.splice(i,1);
  }
  return out;
}
function pickRound(mode){
  const n=S.settings.roundLen;
  if(mode==='errors'){
    const c=poolAll().filter(it=>{const s=st(it);return s.errs>0&&s.streak<2;});
    return wpick(c,Math.min(n,c.length));
  }
  return lesson(n);
}
/* ---------- Chaser mod ---------- */
/* Цикл: сначала chaserLen новых фраз подряд, без повторов. Потом «погоня»: фразы, в которых были
   опечатки, возвращаются в случайном порядке. Вес фразы растёт с числом опечаток, но слабо, так что
   выдача остаётся в основном случайной. Фраза уходит из погони после одного чистого набора. */
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/* не больше 2/3 лимита урока на новые фразы, чтобы осталось место для погони */
function pickChaser(){return lesson(Math.min(S.settings.chaserLen,Math.floor(S.settings.lessonCap*2/3)));}
/* ---------- язык в разработке: только его уровни и темы ---------- */
const isWip=p=>WIP_LANGS.includes(p.native)||WIP_LANGS.includes(p.target);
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

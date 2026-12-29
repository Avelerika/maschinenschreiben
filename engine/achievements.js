'use strict';
const ACH=[
 {id:'first',t:T('Первый заход'),d:T('Пройден первый урок.'),ok:S=>S.stats.rounds>=1,prog:S=>[S.stats.rounds,1]},
 {id:'clean',t:T('Чистая работа'),d:T('Урок без единой ошибки (от 5 фраз).'),ok:S=>S.stats.perfect>=1,prog:S=>[S.stats.perfect,1]},
 {id:'oops',t:'Oops... I did it again',d:T('Накоплено 50 ошибок. Это нормально, отсюда все начинают.'),ok:S=>S.stats.totalErrs>=50,prog:S=>[S.stats.totalErrs,50]},
 {id:'vw',t:T('Быстрее только Volkswagen'),d:T('Скорость 250 знаков в минуту в одном уроке.'),ok:S=>S.stats.bestCpm>=250,prog:S=>[S.stats.bestCpm,250]},
 {id:'uml',t:'Umlaut-Meister',d:T('20 верно набранных ä, ö, ü, ß.'),ok:S=>S.stats.accents>=20,prog:S=>[S.stats.accents,20]},
 {id:'shot',t:T('Контрольный выстрел'),d:T('Три раза без ошибок в слове, которое возвращалось после промаха (обычный режим).'),ok:S=>S.stats.shotHits>=3,prog:S=>[S.stats.shotHits,3]},
 {id:'chaser',t:T('Охотник за опечатками'),d:T('Десять фраз закрыто в погоне Chaser mod.'),ok:S=>(S.stats.chased||0)>=10,prog:S=>[S.stats.chased||0,10]},
 {id:'five',t:T('Пять уроков'),d:T('Пройдено пять уроков.'),ok:S=>S.stats.rounds>=5,prog:S=>[S.stats.rounds,5]},
 {id:'m-fine',t:T('This is fine 🔥'),d:T('100 ошибок. Всё горит, но ты печатаешь дальше.'),ok:S=>(S.stats.totalErrs)>=100,prog:S=>[Math.min(S.stats.totalErrs,100),100]},
  {id:'m-umlaut',t:T('Повелитель точек'),d:T('100 верных умлаутов и ß.'),ok:S=>(S.stats.accents)>=100,prog:S=>[Math.min(S.stats.accents,100),100]},
  {id:'m-night',t:T('Сон для слабаков 🦉'),d:T('10 фраз между полуночью и пятью утра. А теперь спать.'),ok:S=>((S.stats.night||0))>=10,prog:S=>[Math.min((S.stats.night||0),10),10]},
  {id:'m-brr',t:T('Клавиатура делает бррр'),d:T('Урок со скоростью 180 знаков в минуту.'),ok:S=>(S.stats.bestCpm)>=180,prog:S=>[Math.min(S.stats.bestCpm,180),180]},
  {id:'m-stonks',t:T('Stonks 📈'),d:T('500 напечатанных фраз. График идёт вверх.'),ok:S=>(Object.values(S.stats.days||{}).reduce((a,d)=>a+d.n,0))>=500,prog:S=>[Math.min(Object.values(S.stats.days||{}).reduce((a,d)=>a+d.n,0),500),500]},
  {id:'m-again',t:T('Я опять здесь'),d:T('Занятия в 7 разных дней.'),ok:S=>(Object.values(S.stats.days||{}).length)>=7,prog:S=>[Math.min(Object.values(S.stats.days||{}).length,7),7]},
  {id:'m-sigma',t:T('Ни единой опечатки. Кто ты?'),d:T('10 уроков без ошибок.'),ok:S=>(S.stats.perfect)>=10,prog:S=>[Math.min(S.stats.perfect,10),10]},
  {id:'m-one',t:T('Ещё одна и спать'),d:T('100 фраз за один день.'),ok:S=>(Math.max(0,...Object.values(S.stats.days||{}).map(d=>d.n)))>=100,prog:S=>[Math.min(Math.max(0,...Object.values(S.stats.days||{}).map(d=>d.n)),100),100]},
  {id:'rest',t:T('Знать меру'),d:T('Урок остановлен из-за усталости: тренажёр вовремя посоветовал перерыв.'),ok:S=>(S.stats.rests||0)>=1,prog:S=>[S.stats.rests||0,1]}
];

'use strict';
const P=x=>Math.round(x*100)+'%';
const REASONS={
  done:m=>m.chaser?T('Новый материал введён, ошибки отработаны. Урок закончен.'):T('Все слова урока введены. Урок закончен.'),
  cap:()=>T('Достигнут лимит урока: ')+S.settings.lessonCap+T(' фраз. На сегодня хватит.'),
  fatigue:m=>T('Опечаток стало заметно больше обычного: ')+P(m.recent)+T(' фраз с ошибками против нормы ')+P(m.norm)+T('. Лучше сделать перерыв.'),
  manual:()=>T('Урок завершён досрочно.')
};
function miniBar(c,m){return h('div',{class:'bar',style:'width:90px;margin:0'},h('i',{style:'width:'+Math.min(100,Math.round(c/m*100))+'%'}));}
function viewSummary(){
  const m=ui.summary;
  const out=[
    h('h2',{style:'font-size:24px;font-weight:800;letter-spacing:-.02em'},T('Урок ')+m.lessonNo+(m.mode==='errors'?T(' · работа над ошибками'):'')+T(' завершён')),
    h('p',{class:'sub',style:'color:var(--muted);margin-top:4px'},(REASONS[m.reason]||REASONS.done)(m))
  ];
  out.push(h('div',{class:'tiles'},
    h('div',{class:'tile'},h('div',{class:'n'},Math.round(m.acc*100)+'%'),h('div',{class:'l'},T('новых фраз без ошибок'))),
    h('div',{class:'tile'},h('div',{class:'n'},m.cpm||'—'),h('div',{class:'l'},T('знаков в минуту'))),
    h('div',{class:'tile'},h('div',{class:'n'},m.typed),h('div',{class:'l'},pl(m.typed,[T('фраза в уроке'),T('фразы в уроке'),T('фраз в уроке')]))),
    h('div',{class:'tile'},h('div',{class:'n'},m.bad.length),h('div',{class:'l'},pl(m.bad.length,[T('фраза с ошибкой'),T('фразы с ошибками'),T('фраз с ошибками')])))
  ));
  if(m.mode!=='errors'){
    out.push(h('p',{class:'sub',style:'margin-top:10px;color:var(--muted)'},
      m.norm!==null?T('Фраз с опечатками: ')+P(m.rate)+T(', твоя норма: ')+P(m.norm)+'.'
      :T('Твоя норма пока определяется')+(m.needLessons?T(': нужно ещё ')+m.needLessons+' '+pl(m.needLessons,[T('урок'),T('урока'),T('уроков')])+T(' от 8 фраз.'):'.')));
  }
  if(m.chaser){
    if(!m.chaser.total)out.push(h('div',{class:'msg good'},T('Все новые фразы без единой ошибки, повторять нечего.')));
    else out.push(h('div',{class:'msg '+(m.chaser.left?'note':'good')},T('Погоня за ошибками: закрыто ')+m.chaser.cleared+T(' из ')+m.chaser.total+(m.chaser.left?T('. Оставшиеся (')+m.chaser.left+T(') можно добить в разделе «Разбор ошибок».'):'.')));
  }
  if(S.profile.cpm0&&m.cpm)out.push(h('p',{class:'sub',style:'margin-top:10px;color:var(--muted)'},T('Стартовая скорость была ')+S.profile.cpm0+T(' зн/мин')+(m.cpm>S.profile.cpm0?T(', сейчас на ')+(m.cpm-S.profile.cpm0)+T(' выше.'):'.')));
  if(m.note==='up')out.push(h('div',{class:'msg good'},T('Простые выражения даются легко, поэтому в набор добавлены чуть более сложные. '),h('button',{class:'btn ghost sm',style:'margin-left:6px',onclick:()=>{S.unlocked=Math.max(S.startLevel,S.unlocked-1);save();toast(T('Вернули прежнюю сложность.'));go('home');}},T('Вернуть проще'))));
  if(m.note==='down')out.push(h('div',{class:'msg note'},T('Было непросто, поэтому сложность чуть снижена. Вернёмся к ней, когда будет удобно.')));
  /* шкала достижений */
  const fill=h('i',{style:'width:'+Math.round(m.prevAch/ACH.length*100)+'%'});
  setTimeout(()=>{fill.style.width=Math.round(m.nowAch/ACH.length*100)+'%';},120);
  const next=ACH.filter(a=>!S.ach[a.id]&&a.prog).map(a=>({a,p:a.prog(S)})).sort((x,y)=>y.p[0]/y.p[1]-x.p[0]/x.p[1]).slice(0,3);
  out.push(h('div',{class:'cardline',style:'margin-top:16px'},
    h('div',{class:'top'},h('span',null,T('Шкала достижений')),h('span',null,m.nowAch+T(' из ')+ACH.length)),
    h('div',{class:'bar slow'},fill),
    m.fresh.length?h('div',{class:'chips'},m.fresh.map(t=>h('span',{class:'tag good'},T('Новое: ')+t))):null,
    next.length?h('div',{class:'list'},next.map(({a,p})=>h('div',{class:'li'},h('span',{class:'a'},a.t),h('span',{class:'b'},Math.min(p[0],p[1])+T(' из ')+p[1]),miniBar(p[0],p[1])))):null
  ));
  if(m.bad.length){
    out.push(h('div',{class:'lab',style:'margin-top:18px'},T('Фразы с ошибками')));
    out.push(h('div',{class:'list'},m.bad.map(x=>h('div',{class:'li'},
      h('span',{class:'a'},textOf(x.it,S.profile.target)),h('span',{class:'b'},textOf(x.it,S.profile.native)),
      h('span',{class:'tag bad'},x.errs+' '+pl(x.errs,[T('ошибка'),T('ошибки'),T('ошибок')]))))));
  }
  if(m.skipped&&m.skipped.length){
    out.push(h('div',{class:'lab',style:'margin-top:18px'},T('Пропущено')));
    out.push(h('div',{class:'list'},m.skipped.map(it=>h('div',{class:'li'},
      h('span',{class:'a'},textOf(it,S.profile.target)),h('span',{class:'b'},textOf(it,S.profile.native)),
      h('span',{class:'tag'},T('пропущено'))))));
  }
  const tired=m.reason==='fatigue';
  out.push(h('div',{class:'acts'},
    tired?h('button',{class:'btn',onclick:()=>go('home')},T('Отдохнуть')):h('button',{class:'btn',onclick:()=>startRound('normal')},T('Следующий урок')),
    h('button',{class:'btn ghost',onclick:()=>go('errors')},T('Разбор ошибок')),
    tired?h('button',{class:'btn ghost',onclick:()=>startRound('normal')},T('Всё равно новый урок')):h('button',{class:'btn ghost',onclick:()=>go('home')},T('На главную'))));
  return out;
}

/* словарь */
function statusTag(it){
  const s=st(it);
  if(!s.seen)return h('span',{class:'tag'},T('новое'));
  if(s.streak>=2)return h('span',{class:'tag good'},T('освоено'));
  if(s.errs>0)return h('span',{class:'tag bad'},T('ошибок: ')+s.errs);
  return h('span',{class:'tag'},T('в процессе'));
}

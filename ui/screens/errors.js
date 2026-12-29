'use strict';
/* ошибки */
function viewErrors(){
  if(!S.profile)return viewNoProfile();
  const p=S.profile;
  const bad=poolAll().map(it=>({it,s:st(it)})).filter(x=>x.s.errs>0).sort((a,b)=>b.s.errs-a.s.errs);
  const chars=Object.entries(S.stats.chars).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const out=[h('h2',{style:'font-size:24px;font-weight:800;letter-spacing:-.02em'},T('Разбор ошибок'))];
  const skipped=poolAll().filter(it=>st(it).skipped);
  if(!bad.length&&!chars.length&&!skipped.length){
    out.push(h('p',{class:'empty'},T('Пока ошибок нет. Пройди раунд, и здесь появится разбор.')));
    return out;
  }
  out.push(h('p',{class:'sub',style:'color:var(--muted)'},T('Всего ошибок: ')+S.stats.totalErrs));
  if(chars.length){
    out.push(h('div',{class:'lab',style:'margin-top:16px'},T('Чаще всего промахиваешься на символах')),
      h('div',{class:'chips'},chars.map(([ch,n])=>h('span',{class:'chip',style:'cursor:default'},(ch===' '?T('пробел'):ch)+' × '+n))));
  }
  if(bad.length){
    out.push(h('div',{class:'list'},bad.map(({it,s})=>h('div',{class:'li'},
      h('span',{class:'a'},textOf(it,p.target)),h('span',{class:'b'},textOf(it,p.native)),
      h('span',null,h('span',{class:'tag bad'},s.errs+' '+pl(s.errs,[T('ошибка'),T('ошибки'),T('ошибок')])),' ',s.streak>=2?h('span',{class:'tag good'},T('освоено')):null,' ',approxTag(it))))));
    out.push(h('div',{class:'acts'},h('button',{class:'btn',onclick:()=>startRound('errors')},T('Тренировать ошибки'))));
  }
  if(skipped.length){
    out.push(h('div',{class:'lab',style:'margin-top:18px'},T('Пропущено')),
      h('div',{class:'list'},skipped.map(it=>h('div',{class:'li'},
        h('span',{class:'a'},textOf(it,p.target)),h('span',{class:'b'},textOf(it,p.native)),
        h('span',{class:'tag'},T('пропущено'))))));
  }
  return out;
}

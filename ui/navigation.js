'use strict';
/* ---------- экраны ---------- */
function nav(){
  const items=[['train',T('Тренировка')],...(!S.profile||S.profile.target==='de'?[['game','Der? Die?! DAS?!']]:[]),['dict',T('Словарь')],['errors',T('Разбор ошибок')],['ach',T('Достижения')],['settings',T('Настройки')]];
  const cur=ui.view==='summary'?'train':ui.view;
  return h('nav',{class:'nav','aria-label':T('Разделы')},
    h('button',{class:'brand',onclick:()=>go('home')},'Maschinenschreiben!'),
    items.map(([k,t])=>h('button',{class:'lnk'+(cur===k?' on':''),onclick:()=>go(k==='train'?'home':k),'aria-current':cur===k?'page':null},t))
  );
}
function go(v){
  clearTimeout(ui.advT);clearTimeout(ui.blindT);
  ui.round=null;ui.cur=null;ui.typer=null;ui.art=null;
  if(v==='setup'){ui.setup=newSetup();}
  ui.view=v;render();window.scrollTo(0,0);
}

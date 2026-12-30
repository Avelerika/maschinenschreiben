'use strict';
/* ---------- отрисовка ---------- */
function applyTheme(){
  const t=S.settings.theme,el=document.documentElement;
  if(t==='light'||t==='dark'){el.dataset.theme=t;el.dataset.own='1';}
  else if(el.dataset.own){delete el.dataset.theme;delete el.dataset.own;}
}
/* подпись автора: только на главной */
function credit(){
  return h('p',{style:'margin-top:40px;text-align:center;font-size:11px;color:var(--muted)'},
    T('Автор идеи — Мышь (tg: '),h('a',{href:'https://t.me/Avelerika',target:'_blank',rel:'noopener',style:'color:inherit'},'@Avelerika'),T('), бюджет — пачка сыра, исполнитель — Claude Code'));
}
function render(){
  applyTheme();
  clearTimeout(ui.blindT);
  const root=document.getElementById('root');
  let body;
  switch(ui.view){
    case 'choose':body=viewChoose();break;
    case 'adv':body=viewAdv();break;
    case 'setup':body=viewSetup();break;
    case 'game':body=viewGame();break;
    case 'train':body=ui.round&&ui.cur?viewTrain():viewHome();break;
    case 'summary':body=viewSummary();break;
    case 'dict':body=viewDict();break;
    case 'errors':body=viewErrors();break;
    case 'ach':body=viewAch();break;
    case 'settings':body=viewSettings();break;
    default:body=viewHome();
  }
  root.textContent='';
  root.append(nav(),...(Array.isArray(body)?body:[body]).filter(Boolean));
  if(ui.view==='home')root.append(credit());
  /* фокус ставим синхронно внутри касания: иначе iOS не откроет клавиатуру */
  if(document.getElementById('line')&&ui.typer){document.body.classList.add('typing');FIELD.focus({preventScroll:true});}
  else{document.body.classList.remove('typing');FIELD.blur();}
  const art=document.getElementById('art-in');if(art)art.focus({preventScroll:true});
}

/* ---------- запуск ---------- */
render();
try{
}catch(e){}

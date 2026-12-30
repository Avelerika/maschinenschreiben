'use strict';
/* тренировка */
function armBlind(){
  clearTimeout(ui.blindT);
  const line=document.getElementById('line');
  if(line)line.classList.remove('blind');
  if(S.settings.memory){if(line)line.classList.add('blind');return;}
  if(S.settings.blind)ui.blindT=setTimeout(()=>{const l=document.getElementById('line');if(l)l.classList.add('blind');},3000);
}
function viewTrain(){
  const r=ui.round,c=ui.cur,p=S.profile;
  const done=r.results.length+(r.skipped?r.skipped.length:0);
  const line=h('div',{class:'line',id:'line'});
  const input=FIELD;
  const status=h('div',{class:'status',id:'status',role:'status'});
  const kb=S.settings.kb?buildKb(p.target):null;ui.kb=kb;
  const typer=makeTyper({text:c.text,lang:p.target,line,input,
    onGood:(ch,got)=>{if(c.phase==='first'&&ACCENTS.includes(ch))S.stats.accents++;kbFlash(got,true);},
    onBad:(ex,got)=>{line.classList.remove('shake');void line.offsetWidth;line.classList.add('shake');kbFlash(got,false);},
    onBack:kbBack,
    onDone});
  c.typer=typer;ui.typer=typer;
  const root=h('section',null,
    h('div',{class:'top'},
      h('span',null,roundLabel(r,done)),
      h('span',null,T('Набрано фраз: ')+r.typed+' · '+T('лимит ')+S.settings.lessonCap)
    ),
    h('div',{class:'bar'},h('i',{style:'width:'+barPct(r,done)+'%'})),
    h('div',{class:'prompt'},
      h('div',{class:'lab'},LANGS[p.native]+' → '+LANGS[p.target]),
      h('div',{class:'q'},deText(textOf(c.e.it,p.native),p.native)),
      approxTag(c.e.it),
      c.e.it.cat==='ai'?h('span',{class:'tag ai',style:'margin-top:6px'},T('ИИ')):null,
      c.e.chase?h('span',{class:'tag bad',style:'margin-top:6px'},T('повтор')):null
    ),
    line,status,tapHint(),
    isWip(p)?h('p',{style:'text-align:center'},h('span',{class:'tag ai'},T('В разработке'))):null,
    p.target==='de'?artTable():null,
    kb?kb.el:null,
    h('div',{class:'acts',onmousedown:e=>e.preventDefault()},
      S.settings.blind||S.settings.memory?h('button',{class:'btn ghost sm',onclick:()=>{const l=document.getElementById('line');l.classList.remove('blind');clearTimeout(ui.blindT);ui.blindT=setTimeout(()=>l.classList.add('blind'),1500);document.getElementById('typer').focus();}},T('Подсмотреть')):null,
      h('button',{class:'btn ghost sm',onclick:skipItem},T('Пропустить')),
      h('button',{class:'btn ghost sm',onclick:finishEarly},T('Завершить урок'))
    )
  );
  setTimeout(()=>{input.focus();armBlind();},0);
  return root;
}

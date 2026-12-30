'use strict';
/* ---------- игра «Der? Die?! DAS?!» ---------- */
/* Уровень 1: существительные A0–A1. Ошибка считается один раз на слово, в корзине верного артикля. */
const ART_LEVEL=['A0','A1'];
const ART_KEYS=[['m','Der'],['f','Die'],['n','Das'],['p','Die (Pl.)']];
Object.assign(I18N,{
'Уровень 1: существительные A0–A1. Впиши к слову артикль: der, die или das.':{en:'Level 1: A0–A1 nouns. Type the article for each word: der, die or das.',de:'Stufe 1: Nomen A0–A1. Tippe zu jedem Wort den Artikel: der, die oder das.'},
'Перевод:':{en:'Translation:',de:'Übersetzung:'},
'Это не артикль. Набери der, die или das и проверь раскладку.':{en:'That is not an article. Type der, die or das and check your keyboard layout.',de:'Das ist kein Artikel. Tippe der, die oder das und prüfe das Layout.'},
'Не тот артикль, попробуй ещё раз.':{en:'Wrong article, try again.',de:'Falscher Artikel, versuch es noch mal.'},
'Верно!':{en:'Correct!',de:'Richtig!'},
'Теперь правильно.':{en:'Now it is right.',de:'Jetzt stimmt es.'},
' Множественное число.':{en:' Plural.',de:' Plural.'},
'Ошибки по артиклям за всё время':{en:'Article mistakes, all time',de:'Artikelfehler insgesamt'},
'Ошибки по артиклям в раунде':{en:'Article mistakes in this round',de:'Artikelfehler in dieser Runde'},
'Раунд завершён':{en:'Round complete',de:'Runde beendet'},
'С первого раза: ':{en:'First try: ',de:'Beim ersten Versuch: '},
'Ещё раунд':{en:'Another round',de:'Noch eine Runde'}
});
const artLang=()=>S.settings.artLang||(S.profile&&S.profile.native==='en'?'en':'ru');
const artStats=()=>S.stats.art||(S.stats.art={items:{},by:{}});
const artFull=it=>it.art[0].toUpperCase()+it.art.slice(1)+' '+it.n;
function artNouns(){
  const out=new Map();
  const add=(n,art,g,ru,en)=>{const id=art+' '+n;if(!out.has(id))out.set(id,{id,n,art,g,ru,en});};
  BANK.forEach(it=>{
    if(!ART_LEVEL.includes(it.cefr))return;
    const m=String(it.de).match(/^(Der|Die|Das) ([A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]*)$/);
    if(!m)return;
    const art=m[1].toLowerCase();
    add(m[2],art,art==='der'?'m':art==='das'?'n':isPl(m[2])?'p':'f',it.ru,it.en);
  });
  window.MSB_PLURAL.split('\n').forEach(l=>{const [n,ru,en]=l.split('|');add(n,'die','p',ru,en);});
  return [...out.values()];
}
/* поровну из четырёх корзин; сначала слова с ошибками, потом новые, потом знакомые */
function artPick(n){
  const A=artStats(),all=shuffle(artNouns());
  const rank=it=>{const s=A.items[it.id];return !s?1:s.errs&&s.streak<2?0:2;};
  const groups=ART_KEYS.map(([g])=>all.filter(it=>it.g===g).sort((a,b)=>rank(a)-rank(b)));
  const out=[];
  while(out.length<n&&groups.some(x=>x.length))for(const x of shuffle(groups.slice()))if(x.length&&out.length<n)out.push(x.shift());
  return shuffle(out);
}
function artStart(){ui.art={queue:artPick(S.settings.roundLen),i:0,err:{},missed:[]};render();}
const artTiles=v=>h('div',{class:'tiles'},ART_KEYS.map(([g,l])=>h('div',{class:'tile'},h('b',{class:'g-'+g},String(v[g]||0)),h('span',null,l))));
function artLangChips(onPick){
  const box=h('div',{class:'chips art-lang',onmousedown:e=>e.preventDefault()},h('span',null,T('Перевод:')));
  const btns=['ru','en'].map(l=>h('button',{type:'button',class:'chip','aria-pressed':String(artLang()===l),onclick:()=>{
    S.settings.artLang=l;save();
    btns.forEach((b,i)=>b.setAttribute('aria-pressed',String(['ru','en'][i]===l)));
    if(onPick)onPick();
  }},l.toUpperCase()));
  box.append(...btns);
  return box;
}
function viewGame(){
  const a=ui.art;
  if(a&&a.i<a.queue.length)return artPlay(a);
  const title=h('h2',{style:'font-size:24px;font-weight:800'},a?T('Раунд завершён'):'Der? Die?! DAS?!');
  if(!a){
    const total={};ART_KEYS.forEach(([g])=>total[g]=(artStats().by[g]||[0,0])[1]);
    return h('section',null,title,
      h('p',null,T('Уровень 1: существительные A0–A1. Впиши к слову артикль: der, die или das.')),
      artLangChips(),
      h('h3',{class:'grp'},T('Ошибки по артиклям за всё время')),artTiles(total),
      h('div',{class:'acts'},h('button',{class:'btn',onclick:artStart},T('Старт'))));
  }
  return h('section',null,title,
    h('p',null,T('С первого раза: ')+(a.queue.length-a.missed.length)+T(' из ')+a.queue.length),
    h('h3',{class:'grp'},T('Ошибки по артиклям в раунде')),artTiles(a.err),
    a.missed.length?h('div',{class:'list'},a.missed.map(it=>h('div',{class:'li'},h('span',{class:'a g-'+it.g},artFull(it)),h('span',{class:'b'},it[artLang()])))):null,
    h('div',{class:'acts'},h('button',{class:'btn',onclick:artStart},T('Ещё раунд')),h('button',{class:'btn ghost',onclick:()=>go('home')},T('На главную'))));
}
function artPlay(a){
  const count=h('div',{class:'top'}),fill=h('i'),noun=h('div',{class:'art-noun',lang:'de'}),tr=h('div',{class:'art-tr'}),status=h('div',{class:'status art-status',role:'status'});
  const inp=h('input',{type:'text',id:'art-in',class:'art-in',autocomplete:'off',autocapitalize:'off',autocorrect:'off',spellcheck:'false','aria-label':'der, die, das'});
  let it,answered,locked;
  const say=(t,c)=>{status.textContent=t;status.className='status art-status '+(c||'');};
  const show=()=>{
    it=a.queue[a.i];answered=false;locked=false;
    count.textContent=T('Слово ')+(a.i+1)+T(' из ')+a.queue.length;
    fill.style.width=a.i/a.queue.length*100+'%';
    noun.textContent=it.n;noun.className='art-noun';tr.textContent=it[artLang()];inp.value='';say('');
  };
  /* все артикли из трёх букв: проверяем сразу после третьей */
  inp.oninput=()=>{
    if(locked){inp.value=it.art;return;}
    const v=inp.value.trim().toLowerCase();
    if(v.length<3)return;
    if(!/^(der|die|das)$/.test(v)){inp.value='';say(T('Это не артикль. Набери der, die или das и проверь раскладку.'),'note');return;}
    const ok=v===it.art;
    if(!answered){
      answered=true;
      const A=artStats(),s=A.items[it.id]||(A.items[it.id]={errs:0,streak:0}),b=A.by[it.g]||(A.by[it.g]=[0,0]);
      b[0]++;
      if(ok)s.streak++;else{s.errs++;s.streak=0;b[1]++;a.err[it.g]=(a.err[it.g]||0)+1;a.missed.push(it);}
      save();
    }
    if(!ok){inp.value='';say(T('Не тот артикль, попробуй ещё раз.'),'bad');return;}
    locked=true;
    noun.textContent=artFull(it);noun.className='art-noun g-'+it.g;
    const first=!a.missed.includes(it);
    say(T(first?'Верно!':'Теперь правильно.')+(it.g==='p'?T(' Множественное число.'):''),'good');
    ui.advT=setTimeout(()=>{a.i++;if(a.i<a.queue.length)show();else render();},1300);
  };
  show();
  return h('section',{class:'art-play'},count,h('div',{class:'bar'},fill),noun,tr,inp,status,artLangChips(()=>{tr.textContent=it[artLang()];}));
}

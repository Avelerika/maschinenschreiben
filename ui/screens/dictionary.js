'use strict';
function deText(text,lang){
  if(lang!=='de')return text;const ws=String(text).split(' '),c=artClasses(ws);
  return ws.map((w,i)=>h('span',{class:c[i]},(i?' ':'')+w));
}
function artTable(){
  if(!S.settings.table)return null;
  const row=(name,cells)=>h('tr',null,h('th',null,name),cells.map(([t,g])=>h('td',{class:'g-'+g},t)));
  const set=(c,d)=>[[d[0],'m'],[d[1],'n'],[d[2],'f'],[c,'p'],[d[3],'m'],[d[4],'n'],[d[5],'f']];
  return h('details',{class:'arts'},h('summary',null,T('Артикли по падежам')),h('div',{style:'overflow-x:auto'},h('table',null,
    h('tr',null,h('th',null,''),[['m','m'],['n','n'],['f','f'],['Pl.','p'],['m','m'],['n','n'],['f','f']].map(([t,g])=>h('th',{class:'g-'+g},t))),
    row('Nom.',set('die',['der','das','die','ein','ein','eine'])),
    row('Gen.',set('der',['des','des','der','eines','eines','einer'])),
    row('Dat.',set('den',['dem','dem','der','einem','einem','einer'])),
    row('Akk.',set('die',['den','das','die','einen','ein','eine'])))));
}

function viewDict(){
  if(!S.profile)return viewNoProfile();
  const p=S.profile;
  const all=byGoals(poolAll()).sort((a,b)=>ORDER.indexOf(a.cefr)-ORDER.indexOf(b.cefr)||a.cat.localeCompare(b.cat)||textOf(a,S.profile.target).replace(/^((der|die|das|to|a|an|the|le|la|les) |l')/i,'').localeCompare(textOf(b,S.profile.target).replace(/^((der|die|das|to|a|an|the|le|la|les) |l')/i,''),S.profile.target));
  const cats=['all'].concat(Array.from(new Set(all.map(x=>x.cat))));
  const q=ui.dictQ.trim().toLowerCase();
  const found=all.filter(it=>(ui.dictCat==='all'||it.cat===ui.dictCat)&&(!q||textOf(it,p.native).toLowerCase().includes(q)||textOf(it,p.target).toLowerCase().includes(q)));
  const rows=found.filter(it=>ui.dictLvl==='all'||it.cefr===ui.dictLvl);
  const nLvl=k=>k==='all'?found.length:found.filter(it=>it.cefr===k).length;
  const search=h('input',{type:'search',id:'dq',placeholder:T('Поиск по словарю'),'aria-label':T('Поиск по словарю'),value:ui.dictQ});
  search.oninput=()=>{ui.dictQ=search.value;const pos=search.selectionStart;render();const n=document.getElementById('dq');if(n){n.focus();n.setSelectionRange(pos,pos);}};
  const out=[
    wipTag(p),
    h('h2',{style:'font-size:24px;font-weight:800;letter-spacing:-.02em'},T('Словарь')),
    h('p',{class:'sub',style:'color:var(--muted)'},all.length+' '+pl(all.length,[T('слово или фраза'),T('слова и фразы'),T('слов и фраз')])+T(' в твоём наборе (')+LANGS[p.native]+' → '+LANGS[p.target]+')'),
    h('p',{class:'sub',style:'color:var(--muted);margin-top:4px'},T('Фразеологизмы и пословицы подобраны по смыслу, а не дословно.')),
    h('p',{class:'sub',style:'color:var(--muted);margin-top:4px'},T('Знак ≈ стоит у терминов, переведённых по ближайшему аналогу.')),
    h('div',{class:'field',style:'margin-top:12px'},search),
    h('div',{class:'chips'},['all'].concat(ORDER).map(k=>h('button',{type:'button',class:'chip','aria-pressed':ui.dictLvl===k?'true':'false',onclick:()=>{ui.dictLvl=k;render();}},(k==='all'?T('Все уровни'):k)+' · '+nLvl(k)))),
    h('div',{class:'chips'},cats.map(k=>h('button',{type:'button',class:'chip','aria-pressed':ui.dictCat===k?'true':'false',onclick:()=>{ui.dictCat=k;render();}},k==='all'?T('Всё'):CATS[k])))
  ];
  const row=it=>h('div',{class:'li'},
    h('span',{class:'a'},deText(textOf(it,p.target),p.target),' ',it.cat==='ai'?h('span',{class:'tag ai'},T('ИИ')):null),
    h('span',{class:'b'},deText(textOf(it,p.native),p.native)),
    h('span',null,h('span',{class:'tag'},it.cefr||T('ИИ')),' ',approxTag(it),' ',statusTag(it)));
  if(!rows.length)out.push(h('p',{class:'empty'},T('Ничего не найдено.')));
  else if(ui.dictLvl!=='all')out.push(h('div',{class:'list'},rows.slice(0,200).map(row)));
  else for(const l of ORDER){
    const g=rows.filter(it=>it.cefr===l);if(!g.length)continue;
    out.push(h('h3',{class:'grp'},l+' · '+g.length),h('div',{class:'list'},g.slice(0,40).map(row)));
    if(g.length>40)out.push(h('button',{type:'button',class:'btn ghost sm',style:'margin-top:10px',onclick:()=>{ui.dictLvl=l;render();}},T('Показать уровень ')+l));
  }
  if(p.target==='de'||p.native==='de')out.push(artTable());
  if(ui.dictLvl!=='all'&&rows.length>200)out.push(h('p',{class:'empty'},T('Показаны первые 200 из ')+rows.length+T('. Уточни поиск или выбери категорию.')));
  const box=aiBox(()=>({native:p.native,target:p.target,level:p.level,goals:p.goals}),()=>ui.aiText,v=>{ui.aiText=v;});
  if(box)out.push(box);
  return out;
}
function viewNoProfile(){
  return h('div',{class:'empty'},h('p',null,T('Сначала нужно пройти короткую настройку.')),h('div',{class:'acts'},h('button',{class:'btn',onclick:()=>go('setup')},T('Начать'))));
}

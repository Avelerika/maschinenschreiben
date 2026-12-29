'use strict';
/* достижения */
function viewAch(){
  const n=ACH.filter(a=>S.ach[a.id]).length;
  return [
    h('h2',{style:'font-size:24px;font-weight:800;letter-spacing:-.02em'},T('Достижения')),
    h('p',{class:'sub',style:'color:var(--muted)'},T('Открыто ')+n+T(' из ')+ACH.length),
    h('div',{class:'bar',style:'margin-top:12px'},h('i',{style:'width:'+Math.round(n/ACH.length*100)+'%'})),
    h('div',{class:'ach'},ACH.map(a=>{
      const got=!!S.ach[a.id];
      const p=a.prog?a.prog(S):null;
      return h('div',{class:'it'+(got?'':' off')},h('h3',null,a.t),h('p',null,a.d),
        (!got&&p)?h('div',{style:'margin-top:8px'},miniBar(p[0],p[1]).cloneNode(true),h('p',{style:'font-size:12px;margin-top:4px'},Math.min(p[0],p[1])+T(' из ')+p[1])):null);
    }))
  ];
}

/* настройки */
function viewChoose(){
  const card=(title,desc,fn)=>h('div',{class:'set'},h('div',null,h('div',{class:'t'},title),h('div',{class:'d'},desc)),h('button',{type:'button',class:'btn','aria-label':title,onclick:fn},'→'));
  return h('section',{class:'sec'},h('h2',null,T('Как настроим урок?')),
    card(T('Простая настройка'),T('Четыре коротких шага: языки, цели, стиль и проверка скорости.'),()=>go('setup')),
    card(T('Продвинутая настройка'),T('Все функции тренажёра: включай и отключай по своему вкусу.'),openAdv));
}
/* мини-график теста: скорость по знакам, провалы и опечатки */
function speedChart(log){
  const good=[],bad=new Set();
  log.forEach(x=>{if(x.bad)bad.add(good.length);else good.push(x.t);});
  const v=good.slice(1).map((t,i)=>{const from=Math.max(0,i-4);return (i+1-from)*60000/Math.max(1,t-good[from]);});
  if(v.length<3)return null;
  const avg=(v.length)*60000/Math.max(1,good[good.length-1]-good[0]),max=Math.max(...v,avg)*1.1;
  const X=i=>10+i*580/(v.length-1),Y=s=>130-s/max*115;
  let svg='<svg viewBox="0 0 600 140" width="100%" role="img">';
  svg+='<line x1="10" x2="590" y1="'+Y(avg)+'" y2="'+Y(avg)+'" stroke="currentColor" stroke-dasharray="4 5" opacity=".35"/>';
  svg+='<polyline fill="none" stroke="var(--gm)" stroke-width="3" stroke-linejoin="round" points="'+v.map((s,i)=>X(i)+','+Y(s)).join(' ')+'"/>';
  v.forEach((s,i)=>{if(s<avg*0.7)svg+='<circle cx="'+X(i)+'" cy="'+Y(s)+'" r="4" fill="#e8890c"/>';if(bad.has(i+1))svg+='<path d="M'+(X(i)-5)+' '+(Y(s)-5)+'l10 10m0-10l-10 10" stroke="#d92d20" stroke-width="3"/>';});
  const box=h('div',{class:'spd'});box.innerHTML=svg+'</svg>';
  return h('div',null,box,h('p',{class:'sub'},T('Синяя линия — скорость, пунктир — средняя, оранжевые точки — провалы, красные крестики — опечатки.')),h('p',{class:'sub'},T('Пик: ')+Math.round(Math.max(...v))+' · '+T('Минимум: ')+Math.round(Math.min(...v))+' · '+T('Опечатки: ')+bad.size));
}

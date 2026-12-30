'use strict';
const ui={kb:null,view:'home',setup:null,round:null,cur:null,typer:null,summary:null,dictQ:'',dictCat:'all',dictLvl:'all',aiText:'',aiState:'idle',aiMsg:'',blindT:0,advT:0,sample:null};

/* ---------- утилиты ---------- */
const pl=(n,f)=>{const m=Math.abs(n)%100,k=m%10;if(LANG!=='ru')return Math.abs(n)===1?f[0]:f[2];return (m>10&&m<20)?f[2]:(k===1?f[0]:(k>=2&&k<=4?f[1]:f[2]));};
function h(tag,props,...kids){
  const el=document.createElement(tag);
  if(props)for(const k of Object.keys(props)){
    const v=props[k];
    if(v==null||v===false)continue;
    if(k==='class')el.className=v;
    else if(k.slice(0,2)==='on')el[k]=v;
    else if(v===true)el.setAttribute(k,'');
    else el.setAttribute(k,v);
  }
  for(const kid of kids.flat(Infinity)){
    if(kid==null||kid===false)continue;
    el.append(kid.nodeType?kid:document.createTextNode(String(kid)));
  }
  return el;
}
function toast(msg){
  const box=document.getElementById('toastbox');
  const t=h('div',{class:'toast',role:'status'},msg);
  box.append(t);
  setTimeout(()=>t.remove(),3200);
}
const dots=n=>'●'.repeat(n)+'○'.repeat(3-n);
function textOf(it,lang){return it[lang]||'';}
/* пометка для терминов без точного соответствия между языками и правовыми системами */
function approxTag(it){return it.approx?h('span',{class:'tag',title:T('Переведено по ближайшему аналогу: в других странах значение может отличаться.')},T('≈ приблизительно')):null;}
/* пометка языка «в разработке» */
const langName=k=>LANGS[k]+(WIP_LANGS.includes(k)?' ('+T('в разработке')+')':'');
const wipTag=p=>isWip(p)?h('p',null,h('span',{class:'tag ai'},T('В разработке')),' ',T('Французский пока в разработке: доступны только уровни A0 и A1 и часть тем.')):null;

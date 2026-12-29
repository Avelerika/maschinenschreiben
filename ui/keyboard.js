'use strict';
/* ---------- экранная клавиатура ---------- */
/* Строка из одной буквы: нормальный символ, с Shift заглавная. Строка из двух символов: обычный и с Shift.
   Объект: служебная клавиша (id, подпись l, ширина w, g: пустое место для выравнивания). */
const KB={
 de:[
  ['^°','1!','2"','3§','4$','5%','6&','7/','8(','9)','0=','ß?','´`',{id:'back',l:'⌫',w:2}],
  [{id:'tab',l:'⇥',w:1.5},'q','w','e','r','t','z','u','i','o','p','ü','+*',{id:'g1',w:1.5,g:1}],
  [{id:'caps',l:'⇪',w:1.5},'a','s','d','f','g','h','j','k','l','ö','ä',"#'",{id:'enter',l:'↵',w:1.5}],
  [{id:'shiftL',l:'⇧',w:1.25},'<>','y','x','c','v','b','n','m',',;','.:','-_',{id:'shiftR',l:'⇧',w:2.75}],
  [{id:'g2',w:4.5,g:1},{id:'space',l:'',w:6},{id:'g3',w:4.5,g:1}]
 ],
 en:[
  ['`~','1!','2@','3#','4$','5%','6^','7&','8*','9(','0)','-_','=+',{id:'back',l:'⌫',w:2}],
  [{id:'tab',l:'⇥',w:1.5},'q','w','e','r','t','y','u','i','o','p','[{',']}',{k:'\\|',w:1.5}],
  [{id:'caps',l:'⇪',w:1.75},'a','s','d','f','g','h','j','k','l',';:',"'\"",{id:'enter',l:'↵',w:2.25}],
  [{id:'shiftL',l:'⇧',w:2.25},'z','x','c','v','b','n','m',',<','.>','/?',{id:'shiftR',l:'⇧',w:2.75}],
  [{id:'g2',w:4.5,g:1},{id:'space',l:'',w:6},{id:'g3',w:4.5,g:1}]
 ],
 ru:[
  ['ёЁ','1!','2"','3№','4;','5%','6:','7?','8*','9(','0)','-_','=+',{id:'back',l:'⌫',w:2}],
  [{id:'tab',l:'⇥',w:1.5},'й','ц','у','к','е','н','г','ш','щ','з','х','ъ',{k:'\\/',w:1.5}],
  [{id:'caps',l:'⇪',w:1.75},'ф','ы','в','а','п','р','о','л','д','ж','э',{id:'enter',l:'↵',w:2.25}],
  [{id:'shiftL',l:'⇧',w:2.25},'я','ч','с','м','и','т','ь','б','ю','.,',{id:'shiftR',l:'⇧',w:2.75}],
  [{id:'g2',w:4.5,g:1},{id:'space',l:'',w:6},{id:'g3',w:4.5,g:1}]
 ]
};
const BUMP={de:'fj',en:'fj',ru:'ао'};
KB.rumac=[
  ['][','1!','2"','3№','4%','5:','6,','7.','8;','9(','0)','-_','=+',{id:'back',l:'⌫',w:2}],
  KB.ru[1].slice(0,-1).concat([{k:'ёЁ',w:1.5}]),
  KB.ru[2],
  [{id:'shiftL',l:'⇧',w:2.25},'я','ч','с','м','и','т','ь','б','ю','/?',{id:'shiftR',l:'⇧',w:2.75}],
  KB.ru[4]
];
const isMac=()=>(S.settings.os||(/Mac|iPhone|iPad/.test(navigator.userAgent)?'mac':'win'))==='mac';
function buildKb(lang){
  const code=S.settings.layout&&S.settings.layout!=='auto'?S.settings.layout:lang;
  const rows=code==='ru'&&isMac()?KB.rumac:(KB[code]||KB.en);
  const map=new Map(),sp={};
  const root=h('div',{class:'kb','aria-hidden':'true',onmousedown:e=>e.preventDefault()});
  rows.forEach(row=>{
    const total=row.reduce((a,k)=>a+(k.w||1),0);
    let x=0;
    const r=h('div',{class:'r'});
    row.forEach(k=>{
      const w=k.w||1;
      const spec=typeof k==='string'?k:(k.k||null);
      let el;
      if(spec){
        const n=spec[0],sft=spec.length>1?spec[1]:spec[0].toUpperCase();
        const letter=spec.length===1;
        el=h('div',{class:'k'+((BUMP[code]||'').includes(n)?' bump':'')},letter?sft:n,letter?null:h('i',null,sft));
        const hand=(x+w/2)/total<0.5?'l':'r';
        map.set(n,{el,shift:false,hand});
        if(sft!==n)map.set(sft,{el,shift:true,hand});
      }else{
        el=h('div',{class:'k sp'+(k.g?' ghost':'')},k.l||'');
        sp[k.id]=el;
      }
      el.style.flexGrow=String(w);
      r.append(el);
      x+=w;
    });
    root.append(r);
  });
  if(sp.space)map.set(' ',{el:sp.space,shift:false,hand:'l'});
  if(lang==='de'&&code!=='de')root.append(h('div',{class:'kbtip'},isMac()?T('Умлауты на Mac: ⌥U, затем a, o, u — ä ö ü; ⌥S — ß.'):T('Умлауты в Windows: Alt + 0228 ä, 0246 ö, 0252 ü, 0223 ß (цифровой блок).')));
  return {el:root,map,sp,t:0};
}
function kbNext(ch){
  const kb=ui.kb;if(!kb)return;
  kb.el.querySelectorAll('.k.next').forEach(el=>el.classList.remove('next'));
  if(!S.settings.nexthint||ch==null)return;
  const e=kb.map.get(norm(ch));if(!e)return;
  e.el.classList.add('next');
  if(e.shift){const s=kb.sp[e.hand==='l'?'shiftR':'shiftL'];if(s)s.classList.add('next');}
}
function kbHit(el,cls){
  el.classList.remove('ok','bad','case','tap');void el.offsetWidth;el.classList.add(cls);
  clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove(cls),450);
}
function kbFlash(ch,ok){
  const kb=ui.kb;
  if(!kb||!kb.el.isConnected||ch==null)return;
  const e=kb.map.get(norm(ch));
  if(!e){
    if(!ok){kb.el.classList.add('miss');clearTimeout(kb.t);kb.t=setTimeout(()=>kb.el.classList.remove('miss'),450);}
    return;
  }
  const cls=ok==='case'?'case':ok?'ok':'bad';
  kbHit(e.el,cls);
  if(e.shift){const s=kb.sp[e.hand==='l'?'shiftR':'shiftL'];if(s)kbHit(s,cls);}
}
function kbBack(){
  const kb=ui.kb;
  if(kb&&kb.el.isConnected&&kb.sp.back)kbHit(kb.sp.back,'tap');
}

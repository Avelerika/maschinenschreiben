'use strict';
const norm=s=>String(s).normalize('NFC').replace(/[‘’‚ʼ′]/g,"'").replace(/[“”„«»″]/g,'"').replace(/[–—−‐‑]/g,'-').replace(/[\u00a0\u202f]/g,' ').replace(/…/g,'...');
function charOk(exp,got,lang){
  exp=norm(exp);got=norm(got);
  if(exp===got)return true;
  if(lang==='ru'&&((exp==='ё'&&got==='е')||(exp==='Ё'&&got==='Е')))return true;
  /* заглавные с диакритикой неудобно набирать на AZERTY: É можно ввести как E */
  if(lang==='fr'&&exp!==exp.toLowerCase()&&RELAX[exp]===got)return true;
  if(!S.settings.strict&&RELAX[exp]===got)return true;
  return false;
}

/* ---------- движок печати ---------- */
/* Одно поле ввода на всё приложение: клавиатура телефона не закрывается между фразами.
   FB — что уже прочитано из поля, FC — сколько символов набора дал каждый символ поля. */
const FIELD=h('input',{id:'typer',type:'text',class:'sr-in',autocomplete:'off',autocapitalize:'off',autocorrect:'off',spellcheck:'false',inputmode:'text',enterkeyhint:'next','aria-label':T('Печатай здесь')});
let FB='',FC=[];
document.body.append(FIELD);
const feed=e=>{if(ui.typer)ui.typer.handle(e);};
FIELD.addEventListener('input',feed);
FIELD.addEventListener('compositionend',feed);
FIELD.addEventListener('paste',e=>e.preventDefault());
FIELD.addEventListener('drop',e=>e.preventDefault());
FIELD.addEventListener('focus',()=>{document.body.classList.add('kbopen');if(matchMedia('(pointer:coarse)').matches)setTimeout(()=>{const l=document.getElementById('line');if(l)l.scrollIntoView({block:'center'});},350);});
FIELD.addEventListener('blur',()=>document.body.classList.remove('kbopen'));
/* клик мимо строки не должен «выключать» печать: первое же нажатие возвращает фокус в поле */
document.addEventListener('keydown',e=>{
  if(!ui.typer||!FIELD.isConnected||!document.getElementById('line'))return;
  const a=document.activeElement;
  if(a===FIELD||e.ctrlKey||e.metaKey)return;
  if(e.key.length!==1&&e.key!=='Backspace'&&e.key!=='Dead')return;
  if(a&&(a.matches('input,select,textarea')||(e.key===' '&&a.matches('button,summary,a'))))return;
  FIELD.focus({preventScroll:true});
});
const tapHint=()=>h('div',{class:'taphint',onclick:()=>FIELD.focus()},T('Нажми на фразу, чтобы открыть клавиатуру'));

/* верная буква в неверном регистре: не считается опечаткой */
function caseSlip(exp,got,lang){return !charOk(exp,got,lang)&&charOk(String(exp).toLowerCase(),String(got).toLowerCase(),lang)||!charOk(exp,got,lang)&&charOk(exp,String(got).toUpperCase(),lang);}
const sameLetter=(exp,got,lang)=>charOk(exp,got,lang)||caseSlip(exp,got,lang);
function makeTyper(o){
  const T={text:o.text,typed:'',errs:0,t0:null,locked:false,charErrs:{},spans:[],isSp:[]};
  function build(){
    o.line.textContent='';T.spans=[];T.isSp=[];
    const words=T.text.split(' ');
    const ac=o.lang==='de'?artClasses(words):[];
    let wrap=null;
    words.forEach((w,wi)=>{
      if(!wrap){wrap=document.createElement('span');wrap.className='w';o.line.append(wrap);}
      for(let i=0;i<w.length;i++){
        const s=document.createElement('span');s.textContent=w[i];s.dataset.g=ac[wi]||'';wrap.append(s);T.spans.push(s);T.isSp.push(false);
      }
      if(wi<words.length-1){
        const sp=document.createElement('span');sp.textContent=' ';T.spans.push(sp);T.isSp.push(true);
        /* французский: «va ?» переносится целиком */
        if(/^[?!:;]/.test(words[wi+1]))wrap.append(sp);else{o.line.append(sp);wrap=null;}
      }
    });
  }
  T.allOk=()=>{
    if(T.typed.length!==T.text.length)return false;
    for(let i=0;i<T.text.length;i++)if(!charOk(T.text[i],T.typed[i],o.lang))return false;
    return true;
  };
  T.paint=()=>{
    for(let i=0;i<T.spans.length;i++){
      let state;
      if(i<T.typed.length)state=charOk(T.text[i],T.typed[i],o.lang)?'ok':caseSlip(T.text[i],T.typed[i],o.lang)?(S.settings.caseCheck?'case':'ok'):'bad';
      else state=i===T.typed.length?(T.stuck?'bad cur':'pend cur'):'pend';
      T.spans[i].className='c '+(T.isSp[i]?'sp ':'')+state+' '+(T.spans[i].dataset.g||'');
    }
    kbNext(T.text[T.typed.length]);
  };
  T.reset=(text)=>{
    if(text!==undefined)T.text=text;
    T.text=T.text.replace(/…/g,'...');
    T.typed='';T.errs=0;T.t0=null;T.locked=false;T.charErrs={};T.stuck=false;T.missAt=-1;
    FIELD.value='';FB='';FC=[];build();T.paint();
  };
  const miss=i=>{T.errs++;T.charErrs[T.text[i]]=(T.charErrs[T.text[i]]||0)+1;};
  const bad=(want,ch)=>{o.onBad&&o.onBad(want,ch);};
  const good=(want,ch)=>{o.onGood&&o.onGood(want,ch);if(S.settings.caseCheck&&caseSlip(want,ch,o.lang))kbFlash(ch,'case');};
  /* один нажатый символ */
  T.press=ch=>{
    let i=T.typed.length;
    if(i>=T.text.length)return;
    if(T.t0===null)T.t0=performance.now();
    const want=T.text[i];
    if(S.settings.stopOnError){
      /* стоим на месте, пока не набран верный символ; ошибка на позиции считается один раз */
      if(sameLetter(want,ch,o.lang)){T.stuck=false;T.typed+=ch;good(want,ch);}
      else{if(T.missAt!==i){T.missAt=i;miss(i);}T.stuck=true;bad(want,ch);}
      return;
    }
    /* сквозной ввод */
    if(ch===' '&&want!==' '){
      miss(i);bad(want,ch);
      if(i>0&&T.text[i-1]===' ')return; /* лишний пробел не сдвигает текст */
      const sp=T.text.indexOf(' ',i); /* ранний пробел: переходим к следующему слову */
      T.typed+='\u00a4'.repeat((sp<0?T.text.length:sp)-i)+(sp<0?'':' ');
      return;
    }
    if(want===' '&&ch!==' '&&i+1<T.text.length&&sameLetter(T.text[i+1],ch,o.lang)){miss(i);T.typed+='\u00a4';i++;}
    if(sameLetter(T.text[i],ch,o.lang)){good(T.text[i],ch);}
    else{miss(i);bad(T.text[i],ch);}
    T.typed+=ch;
  };
  /* сравниваем поле с уже прочитанным: работает и во время composition (Gboard, SwiftKey) */
  T.handle=e=>{
    const v=norm(FIELD.value),old=FB;
    let p=0;while(p<v.length&&p<old.length&&v[p]===old[p])p++;
    const del=old.length-p;let ins=v.slice(p);
    if(!del&&!ins)return;
    if(e&&e.isComposing&&/^[¨´`^~˚]$/.test(ins))return; /* мёртвая клавиша: ждём букву */
    /* œ можно набрать как o, e: после o ждём вторую букву */
    if(o.lang==='fr'&&!del&&/^o$/i.test(ins)&&/œ/i.test(T.text[T.typed.length]||''))return;
    FB=v;
    if(T.locked)return;
    if(del){
      const n=FC.splice(p).reduce((a,b)=>a+b,0);
      T.stuck=false;
      if(del>0&&ins.length>1){
        /* автозамена переписала слово: эти клавиши не нажимались, берём только пробел или знак в конце */
        const tail=/[ .,!?;:]$/.test(ins)?ins.slice(-1):'';
        for(let k=0;k<ins.length-tail.length;k++)FC.push(k?0:n);
        ins=tail;
      }else if(n){T.typed=T.typed.slice(0,T.typed.length-n);o.onBack&&o.onBack();}
    }
    const chars=[...ins];
    for(let i=0;i<chars.length;i++){
      let ch=chars[i],pair=false;
      const want=T.text[T.typed.length]||'';
      if(o.lang==='fr'&&/œ/i.test(want)&&/o/i.test(ch)&&/e/i.test(chars[i+1]||'')){ch=ch==='O'?'Œ':'œ';pair=true;i++;}
      const before=T.typed.length;T.press(ch);FC.push(T.typed.length-before);if(pair)FC.push(0);
    }
    if(!(e&&e.isComposing)&&FIELD.selectionStart!==FIELD.value.length){try{FIELD.setSelectionRange(FIELD.value.length,FIELD.value.length);}catch(x){}}
    T.paint();
    if(T.typed.length>=T.text.length){
      T.locked=true;
      o.onDone&&o.onDone({errs:T.errs,ms:T.t0===null?0:performance.now()-T.t0,chars:T.text.length,charErrs:T.charErrs});
    }
  };
  o.line.addEventListener('click',()=>{FIELD.blur();FIELD.focus();});
  T.reset(o.text);
  return T;
}

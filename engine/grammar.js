'use strict';
/* цвет артиклей: m синий, n зелёный, f розовый, p (мн. число) фиолетовый */
const PL=new Set(["auswirkungen", "bedingungen", "bemühungen", "daten", "einstellungen", "geschäftsbedingungen", "grafikeinstellungen", "informationen", "inhalte", "klammern", "kosten", "nachweise", "nebenkosten", "nutzdaten", "nutzungsbedingungen", "reaktionen", "rechte", "schritte", "schulden", "systemanforderungen", "waren", "werte", "wörter", "änderungen"]),PREP=/^(der|des|den|dem|für|von|zur|zum|zu|mit|bei|auf|in|im|an|am|nach|vor|aus|über|ohne|gegen|um|und|oder)$/i;
let NOUNS=null;
const clean=w=>w.replace(/[^A-Za-zÄÖÜäöüß-]/g,'');
function headOf(ws){let k=ws.findIndex((w,i)=>i>0&&PREP.test(w));return clean(ws[(k<0?ws.length:k)-1]||'');}
function isPl(n){return PL.has(n.toLowerCase())||/(ungen|ionen|heiten|keiten|täten)$/.test(n);}
function nouns(){
  if(NOUNS)return NOUNS;NOUNS=new Map();
  BANK.forEach(it=>{const ws=String(it.de||'').split(' '),a=ws[0].toLowerCase();
    if(ws.length<2||!/^(der|die|das)$/.test(a))return;const n=headOf(ws.slice(1));
    if(/^[A-ZÄÖÜ]/.test(n)&&!NOUNS.has(n))NOUNS.set(n,a==='der'?'m':a==='das'?'n':isPl(n)?'p':'f');});
  return NOUNS;
}
const FORMS={der:'mfp',die:'fp',das:'n',den:'mp',dem:'mn',des:'mn',ein:'mn',eine:'f',einen:'m',einem:'mn',einer:'f',eines:'mn'};
function artClasses(words){
  if(!S.settings.colors)return [];
  const out=words.map(()=>'');
  words.forEach((w,i)=>{
    const a=clean(w).toLowerCase();
    const dm=a.match(/^(?:ein|kein|mein|dein|sein|ihr|unser|euer|eur|dies|jed|welch|jen)(e|en|em|er|es)?$/);
    const ok=Object.prototype.hasOwnProperty.call(FORMS,a)?FORMS[a]:dm&&({e:'fp',en:'mp',em:'mn',er:'mfp',es:'mn'}[dm[1]]||'mn');
    if(!ok)return;
    for(let j=i+1;j<words.length&&j<i+4;j++){
      const n=clean(words[j]);if(!/^[A-ZÄÖÜ]/.test(n))continue;
      const m=nouns();let g=m.get(n),cut=false;
      if(!g){for(const s of ['es','s','n','en'])if(n.endsWith(s)&&m.get(n.slice(0,-s.length))){g=m.get(n.slice(0,-s.length));cut=s;break;}}
      if(isPl(n))g='p';
      if(!g)break;
      if(a==='den'&&(cut==='n'||cut==='en'))g='p';
      if(!ok.includes(g)){if((a==='die'||a==='den')&&ok.includes('p'))g='p';else break;}
      for(let k=i;k<j;k++)if(k===i||/^[a-zäöü]+(e|er|es|en|em)[,]?$/.test(words[k]))out[k]='g-'+g;
      return;
    }
    if(a==='das')out[i]='g-n';
  });
  return out;
}

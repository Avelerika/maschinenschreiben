'use strict';
const BANK=[];

BANK.push(...(window.MSB_WORDS||[]));
/* B2: Nomen-Verb-Verbindungen и учебная лексика. Строка: de|ru|en */
const addB2=(pre,cat,extra,text)=>text.split('\n').forEach((l,i)=>{const [de,ru,en]=l.split('|');BANK.push({id:pre+i,de,ru,en,cat,cefr:'B2',lvl:3,...extra});});
window.MSB_B2.forEach(g=>addB2(g.pre,g.cat,g.extra,g.text));BANK.forEach(it=>{if(NVV_LEVEL[it.id])it.cefr=NVV_LEVEL[it.id];});
// одна и та же пара «слово — перевод» остаётся в словаре один раз
{const seen=new Set();for(let i=0;i<BANK.length;){const k=(BANK[i].de+'|'+BANK[i].ru).toLowerCase();if(seen.has(k))BANK.splice(i,1);else{seen.add(k);i++;}}}
// французский подключается по id
BANK.forEach(it=>{const fr=(window.MSB_FR||{})[it.id];if(fr)it.fr=fr;});
// уровень CEFR: у импортированных записей из файла, у старых выводится из lvl
const ORDER=['A0','A1','A2','B1','B2','C1'];
BANK.forEach(it=>{if(!it.cefr)it.cefr=['A2','B1','B2'][it.lvl-1];});

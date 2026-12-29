'use strict';
/* ---------- нейросеть ---------- */
function aiErr(code){
  switch(code){
    case 'not_granted':return 'Доступ к Claude не разрешён. Тренажёр работает и без него.';
    case 'rate_limited':return 'Слишком много запросов. Попробуй чуть позже.';
    case 'sampling_disabled':return 'Для этого аккаунта Claude здесь недоступен.';
    case 'session_expired':return 'Нужно войти заново.';
    case 'refused':return 'Запрос не удалось выполнить. Переформулируй цели.';
    case 'invalid_json':return 'Ответ пришёл в неожиданном формате. Попробуй ещё раз.';
    case 'cancelled':return '';
    default:return 'Не получилось получить слова. Попробуй ещё раз.';
  }
}
function validAi(arr,native,target){
  if(!Array.isArray(arr))return [];
  const seen=new Set(S.ai.map(x=>x[target]).filter(Boolean));
  const out=[];
  for(const x of arr){
    if(!x||typeof x.native!=='string'||typeof x.target!=='string')continue;
    const a=x.native.trim().replace(/\s+/g,' '),b=x.target.trim().replace(/\s+/g,' ');
    if(a.length<2||b.length<2||a.length>70||b.length>70)continue;
    if(/[\n\r\t<>]/.test(a+b))continue;
    const key=b.toLowerCase();
    if(seen.has(b)||out.some(o=>o[target].toLowerCase()===key))continue;
    let lvl=parseInt(x.level,10);if(!(lvl>=1&&lvl<=3))lvl=2;
    const id='ai-'+Date.now().toString(36)+'-'+out.length;
    const item={id,cat:'ai',lvl};item[native]=a;item[target]=b;out.push(item);
    if(out.length>=12)break;
  }
  return out;
}
function aiBox(){return null;}

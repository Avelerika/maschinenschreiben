'use strict';
/* статистика по дням и панель на главной */
const dayKey=(back=0)=>{const d=new Date();d.setDate(d.getDate()-back);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
function track(chars,ms,clean){
  const days=S.stats.days||(S.stats.days={}),d=days[dayKey()]||(days[dayKey()]={n:0,ok:0,ch:0,ms:0});
  d.n++;if(clean)d.ok++;if(new Date().getHours()<5)S.stats.night=(S.stats.night||0)+1;if(ms>500){d.ch+=chars;d.ms+=ms;}
}

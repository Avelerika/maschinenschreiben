'use strict';
/* ---------- состояние ---------- */
const KEY='msb-beta-1';
/* телефон: сенсорный экран с узкой стороной меньше 600px (планшеты не считаются) */
const PHONE=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;
function defState(){return{
  profile:null,
  settings:{theme:'system',repeat:2,shot:true,blind:false,strict:true,stopOnError:false,caseCheck:true,hints:true,kb:!PHONE,auto:true,colors:true,table:true,dash:true,roundLen:12,chaser:false,chaserLen:30,memory:false,lessonCap:50,fatigueOn:true,fatigue:15},
  unlocked:1,startLevel:1,levelRounds:0,
  stats:{items:{},chars:{},totalErrs:0,rounds:0,bestCpm:0,perfect:0,accents:0,shotHits:0,chased:0,rests:0,hist:[]},
  ai:[],ach:{},v2:1,v3:1,v4:1,kbPhone:1
};}
function loadState(){
  const d=defState();
  try{
    const raw=localStorage.getItem(KEY);
    if(raw){
      const o=JSON.parse(raw);
      d.profile=o.profile||null;
      if(d.profile&&!o.v2){d.profile.goals=Array.from(new Set((d.profile.goals||[]).concat(['idiom','proverb'])));}
      if(d.profile&&!o.v4){d.profile.goals=Array.from(new Set((d.profile.goals||[]).concat(['online'])));}
      d.v4=1;
      if(d.profile&&!o.v3){d.profile.goals=Array.from(new Set((d.profile.goals||[]).concat(['tech','health','law','business','media','study'])));}
      Object.assign(d.settings,o.settings||{});
      /* на телефоне один раз выключаем клавиатуру и тем, у кого прогресс уже сохранён */
      if(PHONE&&!o.kbPhone)d.settings.kb=false;
      d.unlocked=o.unlocked||1; d.startLevel=o.startLevel||1; d.levelRounds=o.levelRounds||0;
      Object.assign(d.stats,o.stats||{});
      d.ai=Array.isArray(o.ai)?o.ai:[]; d.ach=o.ach||{}; d.v2=1;
    }
  }catch(e){}
  return d;
}
let S=loadState();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}

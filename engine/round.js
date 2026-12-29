'use strict';
function chaseWeight(e){return 1+(e.w-1)*0.5;}
function advanceChaser(c){
  const r=ui.round,id=c.e.it.id;
  if(c.e.chase){
    r.draws++;
    const ent=r.pool.get(id);
    if(c.errsFirst===0){r.pool.delete(id);r.chaseCleared++;S.stats.chased=(S.stats.chased||0)+1;}
    else if(ent)ent.w+=c.errsFirst;
  }else if(c.errsFirst>0){
    r.pool.set(id,{it:c.e.it,w:c.errsFirst});
  }
  const why=lessonStop(r);if(why){r.reason=why;return finishRound();}
  if(r.queue.length)return startItem();
  if(!r.pool.size||(r.phase==='chase'&&r.draws>=r.maxDraws))return finishRound();
  if(r.phase==='new'){r.phase='chase';r.chaseTotal=r.pool.size;r.maxDraws=r.pool.size*3;}
  const ents=[...r.pool.values()];
  const cand=ents.length>1?ents.filter(e=>e.it.id!==r.lastChase):ents;
  const tot=cand.reduce((a,e)=>a+chaseWeight(e),0);
  let x=Math.random()*tot,pick=cand[cand.length-1];
  for(const e of cand){x-=chaseWeight(e);if(x<=0){pick=e;break;}}
  r.lastChase=pick.it.id;
  r.queue.push({it:pick.it,chase:true});
  startItem();
}
function roundLabel(r,done){
  if(r.chaser){
    if(r.phase==='chase')return T('Chaser mod · погоня за ошибками, осталось ')+r.pool.size;
    return T('Chaser mod · новое ')+Math.min(done+1,r.total)+T(' из ')+r.total;
  }
  return (r.mode==='errors'?T('Работа над ошибками · '):'')+T('Слово ')+Math.min(done+1,r.total)+T(' из ')+r.total;
}
function barPct(r,done){
  if(r.chaser&&r.phase==='chase')return Math.round((r.chaseTotal-r.pool.size)/Math.max(1,r.chaseTotal)*100);
  return Math.round(done/r.total*100);
}

function startRound(mode){
  if(!S.profile){ui.view='setup';ui.setup=newSetup();render();return;}
  const chaser=mode==='normal'&&!!S.settings.chaser;
  const items=chaser?pickChaser():pickRound(mode);
  if(!items.length){toast(mode==='errors'?T('Ошибок для повторения пока нет.'):T('Не нашлось слов для раунда.'));return;}
  ui.round={mode,queue:items.map(it=>({it,shot:false})),total:items.length,results:[],shotsDone:0,
    chaser,phase:'new',pool:new Map(),chaseTotal:0,chaseCleared:0,draws:0,maxDraws:0,lastChase:null,typed:0,reason:null};
  ui.view='train';
  startItem();
}
function startItem(){
  const e=ui.round.queue[0];
  ui.cur={e,text:textOf(e.it,S.profile.target),phase:'first',repeatsLeft:0,scheduleShot:false,errsFirst:0,msg:'',cls:''};
  render();
}
function recordFirst(c,info){
  const s=st(c.e.it);const r=ui.round;
  S.stats.items[c.e.it.id+'|'+S.profile.target]=s;
  delete s.skipped; /* напечатал — из «пропущенных» убираем */
  r.typed++;
  if(c.e.chase){
    if(info.errs===0){s.streak++;}else{s.streak=0;s.errs+=info.errs;}
    S.stats.totalErrs+=info.errs;
  }else if(c.e.shot){
    if(info.errs===0){s.streak++;S.stats.shotHits++;}else{s.streak=0;s.errs+=info.errs;}
    S.stats.totalErrs+=info.errs;
    r.shotsDone++;
  }else{
    s.seen++;s.lastRound=S.stats.rounds+1;
    track(c.text.length,c.typer&&c.typer.t0?performance.now()-c.typer.t0:0,info.errs===0);
    if(info.errs===0){s.clean++;s.streak++;}else{s.streak=0;s.errs+=info.errs;}
    S.stats.totalErrs+=info.errs;
    r.results.push({it:c.e.it,errs:info.errs,ms:info.ms,chars:info.chars});
    if(info.errs>0&&S.settings.shot&&!r.chaser)c.scheduleShot=true;
  }
  for(const ch of Object.keys(info.charErrs))S.stats.chars[ch]=(S.stats.chars[ch]||0)+info.charErrs[ch];
  save();
}
function setStatus(text,cls){
  const el=document.getElementById('status');
  if(el){el.textContent=text;el.className='status '+(cls||'');}
}
function resetForRepeat(){
  const c=ui.cur;
  c.typer.reset();
  if(S.settings.blind||S.settings.memory)armBlind();
  setStatus(T('Повтор: осталось ')+c.repeatsLeft+' '+pl(c.repeatsLeft,[T('раз'),T('раза'),T('раз')])+'.','note');
  document.getElementById('typer').focus();
}
function onDone(info){
  const c=ui.cur;
  const line=document.getElementById('line');
  if(line)line.classList.remove('blind');
  if(c.phase==='first'){
    c.errsFirst=info.errs;
    recordFirst(c,info);
    if(c.e.chase){
      setStatus(info.errs===0?T('Закрыто: фраза без ошибок.'):info.errs+' '+pl(info.errs,[T('ошибка'),T('ошибки'),T('ошибок')])+T('. Фраза вернётся ещё раз.'),info.errs===0?'good':'bad');
      ui.advT=setTimeout(advance,info.errs===0?600:1000);return;
    }
    if(c.e.shot){
      setStatus(info.errs===0?T('Контрольный выстрел: попал.'):T('Контрольный выстрел: мимо, слово вернётся позже.'),info.errs===0?'good':'bad');
      ui.advT=setTimeout(advance,900);return;
    }
    if(info.errs>0&&S.settings.repeat>0&&!ui.round.chaser){
      c.phase='repeat';c.repeatsLeft=S.settings.repeat;
      setStatus(info.errs+' '+pl(info.errs,[T('ошибка'),T('ошибки'),T('ошибок')])+T('. Напечатай ещё ')+c.repeatsLeft+' '+pl(c.repeatsLeft,[T('раз'),T('раза'),T('раз')])+'.','bad');
      ui.advT=setTimeout(resetForRepeat,900);return;
    }
    const tail=ui.round.chaser&&info.errs>0?T(' Фраза вернётся в повторе.'):'';
    setStatus(info.errs===0?T('Без ошибок.'):info.errs+' '+pl(info.errs,[T('ошибка'),T('ошибки'),T('ошибок')])+'.'+tail,info.errs===0?'good':'bad');
    ui.advT=setTimeout(advance,info.errs===0?450:900);
  }else{
    /* ошибки на повторах тоже попадают в разбор ошибок */
    if(info.errs>0){
      const s=st(c.e.it);s.errs+=info.errs;s.streak=0;S.stats.totalErrs+=info.errs;
      for(const ch of Object.keys(info.charErrs))S.stats.chars[ch]=(S.stats.chars[ch]||0)+info.charErrs[ch];
      save();
    }
    c.repeatsLeft--;
    if(c.repeatsLeft>0){setStatus(info.errs===0?T('Верно.'):info.errs+' '+pl(info.errs,[T('ошибка'),T('ошибки'),T('ошибок')])+'.',info.errs===0?'good':'bad');ui.advT=setTimeout(resetForRepeat,450);}
    else{setStatus(T('Закрепили.'),'good');ui.advT=setTimeout(advance,450);}
  }
}
function advance(){
  const r=ui.round,c=ui.cur;
  r.queue.shift();
  if(r.chaser)return advanceChaser(c);
  /* выстрел только если впереди есть хотя бы две фразы; иначе фраза придёт в следующем уроке */
  if(c.scheduleShot&&r.queue.length>=2){
    const pos=Math.min(r.queue.length,3+Math.floor(Math.random()*3));
    r.queue.splice(pos,0,{it:c.e.it,shot:true});
  }
  const why=lessonStop(r);if(why){r.reason=why;return finishRound();}
  if(!r.queue.length)return finishRound();
  startItem();
}
function skipItem(){
  const c=ui.cur;if(!c||c.typer.locked)return;
  clearTimeout(ui.advT);
  c.typer.locked=true;
  /* пропуск — не ошибка. Если фраза уже напечатана и идут повторы, просто идём дальше */
  if(c.phase==='first'){
    c.errsFirst=null; /* погоня Chaser mod не считает такую фразу побеждённой */
    if(!c.e.chase&&!c.e.shot){
      const r=ui.round,s=st(c.e.it);
      S.stats.items[c.e.it.id+'|'+S.profile.target]=s;
      s.seen++;s.lastRound=S.stats.rounds+1;s.streak=0;s.skipped=true;
      r.typed++;(r.skipped||(r.skipped=[])).push(c.e.it);
      save();
    }
  }
  advance();
}
/* ---------- урок: начало и конец ---------- */
/* Урок заканчивается, когда: введён весь материал (reason done), набрано lessonCap фраз (cap),
   доля фраз с опечатками среди последних новых фраз (окно fatigueWin) превысила личную норму на порог (fatigue),
   или нажато «Завершить» (manual). Норма считается по последним 5 урокам от 8 фраз, без уроков,
   остановленных по усталости. */
function normRate(){
  const hs=(S.stats.hist||[]).slice(-5);
  if(hs.length<2)return null;
  const n=hs.reduce((a,x)=>a+x.n,0),b=hs.reduce((a,x)=>a+x.bad,0);
  return n?b/n:null;
}
/* окно усталости: в коротком уроке оно меньше, иначе проверка не успевает сработать */
function fatigueWin(){return S.settings.roundLen<10?5:10;}
function lessonStop(r){
  if(r.typed>=S.settings.lessonCap)return 'cap';
  if(S.settings.fatigueOn&&r.mode!=='errors'){
    const norm=normRate();
    if(norm!==null){
      const n=fatigueWin(),w=r.results.slice(-n);
      if(w.length>=n){
        const rate=w.filter(x=>x.errs>0).length/w.length;
        if(rate>=norm+S.settings.fatigue/100)return 'fatigue';
      }
    }
  }
  return null;
}
function finishEarly(){
  const r=ui.round;
  clearTimeout(ui.advT);
  if(!r||!r.results.length){go('home');return;}
  r.reason='manual';
  finishRound();
}
function finishRound(){
  const r=ui.round;
  const reason=r.reason||'done';
  const res=r.results;
  const clean=res.filter(x=>x.errs===0).length;
  const acc=res.length?clean/res.length:1;
  const badN=res.length-clean;
  const rate=res.length?badN/res.length:0;
  const win=res.slice(-fatigueWin());
  const recent=win.length?win.filter(x=>x.errs>0).length/win.length:0;
  const norm=normRate();
  let chars=0,ms=0;
  for(const x of res){if(x.ms>0){chars+=x.chars;ms+=x.ms;}}
  const cpm=ms>0?Math.round(chars/(ms/60000)):0;
  const prevAch=ACH.filter(a=>S.ach[a.id]).length;
  S.stats.rounds++;S.levelRounds++;
  if(reason==='fatigue')S.stats.rests=(S.stats.rests||0)+1;
  if(r.mode!=='errors'&&reason!=='fatigue'&&res.length>=8){S.stats.hist.push({n:res.length,bad:badN});S.stats.hist=S.stats.hist.slice(-10);}
  if(cpm>S.stats.bestCpm)S.stats.bestCpm=cpm;
  if(acc===1&&res.length>=5)S.stats.perfect++;
  let note='';
  if(S.settings.auto&&r.mode!=='errors'){
  }
  const fresh=[];
  for(const a of ACH){if(!S.ach[a.id]&&a.ok(S)){S.ach[a.id]=Date.now();fresh.push(a.t);}}
  const nowAch=ACH.filter(a=>S.ach[a.id]).length;
  save();
  ui.summary={acc,cpm,note,fresh,mode:r.mode,bad:res.filter(x=>x.errs>0).sort((a,b)=>b.errs-a.errs),total:res.length,shots:r.shotsDone,skipped:r.skipped||[],
    chaser:r.chaser?{total:r.chaseTotal,cleared:r.chaseCleared,left:r.pool.size}:null,
    reason,typed:r.typed,rate,recent,norm,lessonNo:S.stats.rounds,prevAch,nowAch,needLessons:Math.max(0,2-S.stats.hist.length)};
  ui.view='summary';ui.round=null;ui.cur=null;ui.typer=null;
  render();
  if(fresh.length)toast(T('Достижение: ')+fresh.join(', '));
}

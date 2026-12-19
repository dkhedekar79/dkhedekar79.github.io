'use strict';
/* ---------- TODAY: exact plan for one day ---------- */
const hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const toMin=s=>{const p=s.split(':');return +p[0]*60+ +p[1]};
const GYM_SPLIT={2:{0:'Upper',3:'Lower'},3:{0:'Push',2:'Pull',5:'Legs'},4:{0:'Push',1:'Pull',3:'Legs',5:'Upper'},5:{0:'Push',1:'Pull',2:'Legs',4:'Upper',5:'Lower'},6:{0:'Push',1:'Pull',2:'Legs',3:'Push',4:'Pull',5:'Legs'}};
const HEAVY=['Squat','Deadlift','Romanian Deadlift','Leg Press','Barbell Row'];
function dowOf(k){return(pd(k).getDay()+6)%7}
function periodOf(k){return REV_PERIODS.find(p=>k>=p[1]&&k<=p[2])||null}
function sessionCounts(k){
  const p=periodOf(k),dow=dowOf(k),n=p?p[0]:'';
  if(n==='Exams')return 2;
  if(n==='Christmas holidays')return[3,3,3,3,3,2,0][dow];
  if(n==='February half term')return[3,3,3,3,3,3,0][dow];
  if(n==='Easter holidays')return[4,4,4,4,4,0,0][dow];
  if(n==='January to mid-February'||!p)return[1,1,1,1,0,2,2][dow];
  const unit=weekTarget(weekStart(k))*60/8,w=[1,1,1,1,0,2,2][dow];
  return w?Math.max(1,Math.round(w*unit/75)):0;
}
function phaseText(k){
  if(k<'2027-02-15')return'Learn it from the spec, then do 10 exam questions on it. Put every mistake in the error log.';
  if(k<'2027-03-29')return'Exam questions on it, about a minute a mark, marked strictly against the mark scheme.';
  return'Timed past paper section or full paper. Mark it, then redo every lost mark tomorrow.';
}
function recentSubMin(id,k){const since=addDays(k,-6);let m=0;allDays().forEach(([d,v])=>{if(d>=since&&d<k)(v.study||[]).forEach(x=>{if(x.sub===id)m+=+x.min||0})});return m}
function pickSubjects(k,n,only){
  const dn=diffDays('2026-01-01',k),used=[],out=[];
  const pool=core.subjects.filter(s=>!only||only.indexOf(s.name)>=0);
  for(let i=0;i<n&&pool.length;i++){
    let best=null;
    pool.forEach(s=>{
      if(used.indexOf(s.id)>=0&&used.length<pool.length)return;
      const st=subStats(s),gap=st.grade==null?1:Math.max(0,s.target-st.grade);
      const sc=st.red*1.1+st.amb*.3+gap*2.2-recentSubMin(s.id,k)/60*.9+((dn+pool.indexOf(s))%pool.length)*.05;
      if(!best||sc>best.sc)best={s,sc};
    });
    if(!best)break;
    used.push(best.s.id);
    const tops=best.s.topics.filter(t=>t.s===0).concat(best.s.topics.filter(t=>t.s===1)),top=tops.length?tops[(dn+i)%tops.length]:null;
    out.push({s:best.s,topic:top});
  }
  return out;
}
function lift(n,first){
  const sets=(typeof lastSets==='function'?lastSets(n):[]).filter(x=>+x.r>0),nset=first?4:3,heavy=HEAVY.indexOf(n)>=0;
  if(!sets.length)return{today:nset+' sets of 8 to 10. First time: pick a weight you can lift for 10 clean reps.',last:'No history yet'};
  const w=Math.max(...sets.map(x=>+x.w||0)),reps=sets.map(x=>+x.r),min=Math.min(...reps);
  const last=(w?w+' kg':'bodyweight')+': '+reps.join(', ');
  if(!w)return{today:nset+' sets, aim for '+(min+1)+' reps each',last};
  if(min>=10){const nw=w+(heavy?5:2.5);return{today:nset+' × 8 to 10 at '+nw+' kg',last}}
  return{today:nset+' sets at '+w+' kg, aim for '+Math.min(10,min+1)+' reps each',last};
}
function dayPlan(k){
  const dow=dowOf(k),p=periodOf(k),exam=p&&p[0]==='Exams',papers=EXAMS.filter(e=>e[0]===k),items=[],hab=n=>core.habits.find(h=>h.name===n);
  const day=dayOf(k),H=day.habits||[],hol=!!p&&p[0]!=='January to mid-February'&&p[0]!=='Late February to March'&&p[0]!=='April to 7 May',freeDay=dow>=5||hol,
    gymType=exam?null:(GYM_SPLIT[core.settings.gymTarget]||GYM_SPLIT[4])[dow]||null,gymDone=allWorkouts().some(w=>w.date===k);
  let n=sessionCounts(k),subs=null;
  if(exam){
    const next=EXAMS.filter(e=>e[0]>k&&!papers.some(x=>x[2]===e[2]));const names=[];
    next.some(e=>{if(names.indexOf(e[2])<0)names.push(e[2]);return names.length>=2});
    subs=pickSubjects(k,n,names.length?names:null);
  }else subs=pickSubjects(k,n);
  const logged={};(day.study||[]).forEach(x=>{logged[x.sub]=(logged[x.sub]||0)+(+x.min||0)});
  const blocks=subs.map(b=>{const l=logged[b.s.id]||0,done=l>=40;if(done)logged[b.s.id]=l-75;return{b,done}});
  let cur=freeDay?toMin('09:30'):toMin('17:30');
  const hb=(name,fallback)=>{const h=hab(name);return h?{act:'habit',attrs:'data-id="'+h.id+'" data-d="'+k+'"',done:H.indexOf(h.id)>=0}:fallback||{act:'',attrs:'',done:false}};
  if(papers.length){papers.forEach(e=>items.push({s:toMin(e[1]==='AM'?'09:00':'13:30'),d:null,ic:'pen',col:'#ff7a8a',title:e[2]+' exam',sub:e[3]+'. '+e[1]+' paper.',act:'',attrs:'',done:daysTo(k)<0}));
    if(papers.every(e=>e[1]==='AM'))cur=toMin('14:30');else cur=toMin('09:30')}
  const fc=hb('20 min flashcards');
  items.push({s:(papers.length&&papers.every(e=>e[1]==='AM')?toMin('08:20'):freeDay?cur-20:toMin('07:10')),d:20,ic:'repeat',col:'#7be3a6',title:'Flashcards, all subjects',sub:'20 minutes of Anki or similar. Do the due cards first.',act:fc.act,attrs:fc.attrs,done:fc.done});
  if(papers.length&&papers.every(e=>e[1]==='PM'))cur=toMin('09:30');
  let gymAt=null;
  if(gymType&&!freeDay)gymAt=toMin('16:00');
  blocks.forEach((x,i)=>{
    if(i===2&&freeDay){if(gymType&&gymAt==null){gymAt=cur+30;cur=gymAt+75+30}else cur+=60}
    const st=subStats(x.b.s),tp=x.b.topic?x.b.topic.t:'past-paper questions, weakest paper first';
    items.push({s:cur,d:75,ic:'book',col:subCol(x.b.s.id),title:x.b.s.name+': '+tp,sub:'10 min recall from memory, 45 min work, 15 to 20 min mark and log mistakes. '+(exam?'Revise for the next paper only. ':phaseText(k)),act:'revision',attrs:'',done:x.done,kind:'rev',m:75});
    cur+=75+15;
  });
  if(gymType&&gymAt==null){gymAt=freeDay?toMin('12:45'):toMin('16:00')}
  if(gymType)items.push({s:gymAt,d:75,ic:'dumb',col:'#63d5f5',title:gymType+' day',sub:TEMPLATES[gymType].length+' exercises. Full routine on the right.',act:'todayGym',attrs:'data-v="'+gymType+'"',done:gymDone,kind:'gym'});
  if(!exam&&[0,2,5].indexOf(dow)>=0){const py=hb('Worked on Pythe');items.push({s:Math.max(cur,toMin('15:00')),d:45,ic:'rocket',col:'#ffa76a',title:'Pythe',sub:'45 minutes. Pick one thing that moves users or revenue and finish it.',act:py.act,attrs:py.attrs,done:py.done})}
  const rd=hb('Read 30 min');items.push({s:toMin('21:00'),d:30,ic:'book',col:'#f5d77a',title:'Read 30 minutes',sub:(core.books.find(b=>b.status==='reading')||{title:'A book from your list'}).title,act:rd.act,attrs:rd.attrs,done:rd.done||(+day.read>=30)});
  if(dow===6)items.push({s:toMin('20:15'),d:15,ic:'check',col:'#f59bd0',title:'Weekly review',sub:'What went well, what to fix, next week\'s focus.',act:'review',attrs:'',done:core.reviews.some(r=>r.week===weekStart(k))});
  const pl=hb('Planned tomorrow');items.push({s:toMin('21:40'),d:5,ic:'calendar',col:'#a9b8ff',title:'Plan tomorrow',sub:'Write tomorrow\'s sessions and kit.',act:pl.act,attrs:pl.attrs,done:pl.done});
  const bd=hb('In bed by 22:30');items.push({s:toMin('22:30'),d:null,ic:'moon',col:'#c8aef5',title:'In bed by 22:30',sub:core.settings.sleepTarget+' hours of sleep is the target.',act:bd.act,attrs:bd.attrs,done:bd.done});
  items.sort((a,b)=>a.s-b.s);
  return{items,gymType,gymDone,period:p,exam,papers,planned:blocks.length*75};
}
function gymCard(pl,k){
  const t=pl.gymType;
  if(!t){
    let nx=null;for(let i=1;i<=7&&!nx;i++){const kk=addDays(k,i),ty=(GYM_SPLIT[core.settings.gymTarget]||GYM_SPLIT[4])[dowOf(kk)];if(ty&&!(periodOf(kk)&&periodOf(kk)[0]==='Exams'))nx={ty,k:kk}}
    return card('c5',head('dumb','#63d5f5','Gym','<span class="badge mu">Rest day</span>')+'<div class="empty">'+(pl.exam?'Exam season. Walk or stretch for 20 minutes.':'No lifting today. A 20 minute walk or some mobility is plenty.')+(nx?'<br><b style="color:#fff;font-weight:500">Next: '+nx.ty+' on '+fmtD(nx.k,{weekday:'long'})+'</b>':'')+'</div>');
  }
  const ex=TEMPLATES[t];
  return card('c5',head('dumb','#63d5f5',t+' day',(pl.gymDone?'<span class="badge">Logged</span>':'')+btn('todayGym','Log it','data-v="'+t+'"','sm'))
   +'<div class="sub" style="margin:-.3em 0 .5em">Warm up 5 minutes, then rest 2 minutes after heavy sets and 90 seconds after the rest. Stop each set with 1 or 2 reps left.</div>'
   +'<div class="scroll"><div class="rows">'+ex.map((n,i)=>{const l=lift(n,i===0);return '<div class="row" style="cursor:default"><span class="ic2" style="background:'+(GCOL[EXG[n]]||'#8fa6ff')+'">'+(i+1)+'</span><span class="tx"><b>'+esc(n)+'</b><span>'+esc(l.today)+'</span></span><span class="rt" style="font-size:.74em;color:var(--mute);height:auto;background:none;text-align:right;max-width:9em;white-space:normal">Last: '+esc(l.last)+'</span></div>'}).join('')+'</div></div>');
}
function vToday(){
  const off=ui.todayOff||0,k=addDays(today(),off),pl=dayPlan(k),t0=today(),now=off===0?new Date().getHours()*60+new Date().getMinutes():-1;
  const done=pl.items.filter(i=>i.done).length,pct=Math.round(done/pl.items.length*100),logged=revMin(k);
  let curIdx=-1;if(now>=0)pl.items.forEach((i,ix)=>{if(i.s<=now)curIdx=ix});
  const rows=pl.items.map((i,ix)=>{const end=i.d?hhmm(i.s+i.d):'';
    return '<button class="ti '+(i.done?'done':'')+(ix===curIdx&&!i.done?' now':'')+'" style="--c:'+i.col+'" '+(i.act?'data-act="'+i.act+'" '+i.attrs:'')+'><span class="tm"><b>'+hhmm(i.s)+'</b>'+(end?'to '+end:'')+'</span><span class="chi" style="--c:'+i.col+'">'+ico(i.ic)+'</span><span class="tx"><b>'+esc(i.title)+'</b><span>'+esc(i.sub)+'</span></span><span class="st">'+(i.done?ico('check'):'')+'</span></button>'}).join('');
  const dueRoad=ROAD.filter(r=>!core.road[r[0]]&&daysTo(r[1])<=10).sort((a,b)=>a[1]<b[1]?-1:1).slice(0,4);
  const dueComp=core.comps.filter(c=>c.deadline&&c.status!=='submitted'&&c.status!=='result'&&c.status!=='skipped'&&daysTo(c.deadline)>=0&&daysTo(c.deadline)<=14).slice(0,3);
  const due='<div class="rows">'+dueRoad.map(r=>chkRow({act:'roadCheck',id:r[0],t:r[3],done:false,sm:TRACKS[r[2]][0],d:dueLabel(r[1])})).join('')+dueComp.map(c=>'<button class="row" data-act="compEdit" data-id="'+c.id+'"><span class="ic2" style="background:#f5d77a">'+esc(c.type[0])+'</span><span class="tx"><b>'+esc(c.name)+'</b><span>'+esc(c.status)+'</span></span>'+dueBadge(c.deadline)+'</button>').join('')+'</div>';
  const dueEmpty=!dueRoad.length&&!dueComp.length;
  const bar='<div class="bar-top"><div><h1>'+(off===0?'Today':fmtD(k,{weekday:'long'}))+'</h1><p>'+fmtD(k,{weekday:'long',day:'numeric',month:'long'})+(pl.period?' · '+pl.period[0]:'')+'</p></div><div class="sp"><div class="tstat"><b>'+hm(logged)+'</b> of '+hm(pl.planned)+' revision</div><div class="tstat"><b>'+done+'/'+pl.items.length+'</b> done</div>'+'<div class="seg"><button data-act="todayNav" data-v="-1">'+ico('left')+'</button><button data-act="todayNav" data-v="0" class="'+(off===0?'on':'')+'">Today</button><button data-act="todayNav" data-v="1">'+ico('right')+'</button></div></div></div>';
  return page('auto minmax(0,1fr) minmax(0,1fr)',bar
   +'<section class="card c7" style="grid-row:2/4"><div class="ch"><span class="chi" style="--c:#ff7a8a">'+ico('bolt')+'</span><h3>Your day, hour by hour</h3><span class="sp2"></span><div class="bar" style="width:8em"><i style="width:'+pct+'%"></i></div><span class="badge pu">'+pct+'%</span></div><div class="scroll"><div class="tl">'+rows+'</div></div></section>'
   +gymCard(pl,k)
   +card('c5',head('flag','#ffa76a','Due soon',btn('tabGo','Plans','data-v="plans"','ghost sm'))+'<div class="scroll">'+(dueEmpty?empty('Nothing due in the next 10 days.'):due)+'</div>'));
}

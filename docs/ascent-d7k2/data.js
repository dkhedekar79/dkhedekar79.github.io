'use strict';
/* ---------- reference data ---------- */
const EX=[['Bench Press','Chest'],['Incline Smith Chest Press','Chest'],['Pec Deck','Chest'],['Incline Dumbbell Press','Chest'],['Dips','Chest'],['Push Ups','Chest'],['Cable Fly','Chest'],
['Deadlift','Back'],['Barbell Row','Back'],['Pull Ups','Back'],['Lat Pulldown','Back'],['Seated Cable Row','Back'],
['Overhead Press','Shoulders'],['Shoulder Press','Shoulders'],['Cable Lateral Raise','Shoulders'],['Lateral Raise','Shoulders'],['Face Pull','Shoulders'],['Rear Delt Fly','Shoulders'],
['Squat','Legs'],['Romanian Deadlift','Legs'],['Leg Press','Legs'],['Lunges','Legs'],['Leg Curl','Legs'],['Leg Extension','Legs'],['Hamstring Curl','Legs'],['Adductor Machine','Legs'],['Calf Raise','Legs'],['Hip Thrust','Legs'],
['Barbell Curl','Arms'],['Cable Bicep Curl','Arms'],['Tricep Overhead Extension','Arms'],['Hammer Curl','Arms'],['Tricep Pushdown','Arms'],['Skull Crusher','Arms'],
['Plank','Core'],['Hanging Leg Raise','Core'],['Cable Crunch','Core']];
const EXG=Object.fromEntries(EX);
const GROUPS=['Chest','Back','Shoulders','Legs','Arms','Core'];
const GCOL={Chest:'#c8aef5',Back:'#63d5f5',Shoulders:'#f5d77a',Legs:'#7be3a6',Arms:'#f59bd0',Core:'#ffa76a',Other:'#8fa6ff'};
const TEMPLATES={Push:['Shoulder Press','Incline Smith Chest Press','Pec Deck','Cable Lateral Raise','Tricep Pushdown','Tricep Overhead Extension'],
Pull:['Lat Pulldown','Seated Cable Row','Cable Bicep Curl'],
Legs:['Leg Press','Leg Extension','Hamstring Curl','Adductor Machine'],
'Chest & Back':['Incline Smith Chest Press','Pec Deck','Lat Pulldown','Seated Cable Row'],
'Shoulders & Arms':['Shoulder Press','Cable Lateral Raise','Tricep Pushdown','Tricep Overhead Extension','Cable Bicep Curl']};
const WTYPES=['Push','Pull','Legs','Chest & Back','Shoulders & Arms','Cardio','Sport','Other'];
const WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const STAGES=['Brainstorm','Outline','Draft 1','Draft 2','Polished','Reviewed'];
const BODYWEIGHT_EX=new Set(['Pull Ups','Dips','Push Ups','Plank','Hanging Leg Raise']);

/* ---------- defaults ---------- */
function defaults(){
  const id=uid;
  return{v:2,touched:false,
    settings:{name:'Daiwik',start:'2026-09-01',gcseStart:'2027-05-11',gcseEnd:'2027-06-18',results:'2027-08-19',oxford:'2028-10-15',harvard:'2028-11-01',lse:'2029-01-14',
      sleepTarget:8,gymTarget:5,studyWeek:10,readYear:8,tmua:7.5,tara:7,sat:1520},
    subjects:SUBJECTS.map(([name,board,tp])=>({id:id(),name,board,target:9,pred:null,mocks:[],topics:tp.map(t=>({id:id(),t,s:0}))})),
    habits:[{id:'h1',name:'20 min flashcards'},{id:'h2',name:'Revision sessions done'},{id:'h3',name:'Trained or moved'},{id:'h4',name:'Read 30 min'},{id:'h5',name:'Worked on Pythe'},{id:'h6',name:'In bed by 22:30'},{id:'h7',name:'Planned tomorrow'}],
    books:[['Economics: The User\'s Guide','Ha-Joon Chang','Economics',352,'Y11 start. Introduces the schools of thought.'],['The Undercover Economist','Tim Harford','Economics',272,'Y11 start. Economic intuition in everyday markets.'],['Freakonomics','Levitt and Dubner','Economics',320,'Y11. Read it to critique the causal claims.'],['Good Economics for Hard Times','Banerjee and Duflo','Economics',432,'Summer 2027. Migration, trade and growth with evidence.'],['Thinking, Fast and Slow','Daniel Kahneman','Psychology',499,'Summer 2027. Behavioural economics and management.'],['The Power of Creative Destruction','Aghion, Antonin and Bunel','Economics',0,'Y12. Innovation and growth, ties to Pythe.'],['Capitalism and Freedom','Milton Friedman','Economics',0,'Y12. Read it to argue against.'],['Power and Progress','Acemoglu and Johnson','Economics',0,'Y12. Who gains from technology?'],['The Innovator\'s Dilemma','Clayton Christensen','Business',0,'Y12. The management half of E&M.'],['Mostly Harmless Econometrics','Angrist and Pischke','Maths',0,'Y12 stretch. First chapters to design the research project.']].map(([title,author,cat,pages,notes])=>({id:id(),title,author,cat,pages,status:'to-read',read:0,rating:0,done:'',notes})),
    courses:[['CORE Econ, The Economy','CORE Econ (free online)','Jan to Feb 2027. Units 1 to 6.'],['Financial Markets','Yale, Robert Shiller (Coursera)','Summer 2027. Free to audit.'],['Principles of Microeconomics 14.01','MIT OpenCourseWare','Y12 autumn. Problem sets double as TMUA practice.'],['Development economics','Marginal Revolution University','Y12. Short videos for interview topics.'],['CS50 or a Python data course','Harvard CS50','Optional. Supports the research project.']].map(([name,provider,notes])=>({id:id(),name,provider,status:'not-started',progress:0,hours:0,notes})),
    comps:[
      {name:'Yale Young Global Scholars (YYGS)',type:'Programme',deadline:'2027-01-06',status:'idea',notes:'Regular deadline. Age 16 to 18 by 18 Jul 2027. Aid up to 100%.',result:''},
      {name:'UKMT Intermediate Maths Challenge',type:'Olympiad',deadline:'2027-01-27',status:'prepping',notes:'Top scorers are invited to the Olympiad rounds.',result:''},
      {name:'UKMT Olympiad rounds',type:'Olympiad',deadline:'2027-03-18',status:'idea',notes:'Invitation only, based on IMC result.',result:''},
      {name:'Minds Underground essay competition',type:'Essay',deadline:'2027-04-03',status:'idea',notes:'Entry fee £10.',result:''},
      {name:'John Locke Institute essay 2027',type:'Essay',deadline:'2027-05-31',status:'idea',notes:'2,000 words. Register by about 31 Mar. Projected from 2026.',result:''},
      {name:'RES Young Economist of the Year 2027',type:'Essay',deadline:'2027-06-29',status:'idea',notes:'1,000-word blog. Free. Projected from 2026. No AI tools.',result:''},
      {name:'Marshall Society essay 2027',type:'Essay',deadline:'2027-08-30',status:'idea',notes:'1,500 words. Cambridge. Projected from 2026.',result:''},
      {name:'UKMT Senior Maths Challenge',type:'Olympiad',deadline:'2027-10-06',status:'idea',notes:'Year 12. Strong score leads to BMO1. Projected from 2026.',result:''},
      {name:'FCDO Next Generation Economics',type:'Essay',deadline:'',status:'idea',notes:'Under 16 category. 2027 dates not announced.',result:''},
      {name:"King's Entrepreneurship essay",type:'Essay',deadline:'',status:'idea',notes:'2027 dates not announced.',result:''}
    ].map(c=>({id:id(),...c})),
    pythe:{metrics:[],milestones:['Product live (MVP shipped)','10 pilot users','100 weekly active users','First paying customer (even £1)','£1,000 revenue','Outside validation: pilot, competition or press','A pricing or product decision made from data'].map(t=>({id:id(),t,done:''})),repo:'Abhiram-745/Pythe-v2'},
    extras:[],tests:[],
    writing:{ps:{stage:0,count:0,notes:''},ca:{stage:0,count:0,notes:''},sup:{stage:0,count:0,notes:''}},
    road:{},checklist:[],
    goals:[['Hit 9s across all 10 GCSEs','Academics','2027-06-18',0],['Finish all GCSE content','Academics','2027-02-12',0],['Win Gold in the UKMT Intermediate Maths Challenge','Supercurriculars','2027-01-27',0],['Pythe: 10 pilot users','Pythe','2027-03-31',0],['Pythe: 100 weekly active users','Pythe','2027-12-31',0],['SAT 1520 or higher','Admissions','2028-05-06',0],['Publish the research project','Supercurriculars','2028-02-29',0],['Train 4 times a week for 12 weeks','Gym','2027-03-04',0],['Average 8 hours of sleep on school nights','Health','2027-06-18',0]].map(([title,cat,due,progress])=>({id:id(),title,cat,due,progress,done:false,notes:''})),
    bodyweight:[],reviews:[]};
}
const weekTarget=ws=>{const p=REV_PERIODS.find(x=>ws>=x[1]&&ws<=x[2]);return p&&p[3]?p[3]:core.settings.studyWeek};
const tgOf=id=>TG[id]||(id.indexOf('ap')===0?['planb']:['all']);
function appItems(){
  const o=ROAD.filter(t=>t[2]==='app'||t[2]==='test').map(t=>({id:t[0],t:t[3],due:t[1],est:t[5]==='proj',hard:t[5]==='hard',done:!!core.road[t[0]],src:'road',tg:tgOf(t[0]),d:t[4]}));
  core.checklist.forEach(c=>o.push({id:c.id,t:c.t,due:c.due,est:c.est,done:c.done,src:'custom',tg:[c.tgt||'all'],d:''}));
  return o.sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1);
}

/* ---------- store ---------- */
let core=defaults(),months={},real=null,demo=false,loaded=false,dbc=null,ready=false,syncState='local';
const dirty=new Set();let flushTimer=null,writing=false;
const mkey=k=>'m'+k.slice(0,7);
function getMonth(k){const id=mkey(k);return months[id]||(months[id]={days:{},workouts:[]})}
function dayOf(k){const m=months[mkey(k)];return(m&&m.days&&m.days[k])||{}}
function editDay(k){const m=getMonth(k);if(!m.days)m.days={};return m.days[k]||(m.days[k]={})}
function allWorkouts(){const o=[];for(const id in months)(months[id].workouts||[]).forEach(w=>o.push(w));return o.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0)}
function mergeCore(d){const b=defaults();const o={...b,...d};o.settings={...b.settings,...(d.settings||{})};o.pythe={...b.pythe,...(d.pythe||{})};o.writing={...b.writing,...(d.writing||{})};return o}
function lsSet(id,o){try{localStorage.setItem('ascent:'+id,JSON.stringify(o))}catch(e){}}
function setSync(s){syncState=s;const el=$('#sync');if(el){el.dataset.s=s;el.lastChild.textContent={synced:'Saved',saving:'Saving',local:'This device only',error:'Sync problem'}[s]||''}}
function persist(id){
  if(demo)return;
  if(id==='core')core.touched=true;
  lsSet(id,id==='core'?core:months[id]);dirty.add(id);setSync(dbc?'saving':'local');
  clearTimeout(flushTimer);flushTimer=setTimeout(flush,600);render();
}
async function flush(){
  if(!dbc||!ready||writing||!dirty.size)return;
  writing=true;
  for(const id of Array.from(dirty)){
    dirty.delete(id);
    try{await dbc.collection('life').doc(id).set(JSON.parse(JSON.stringify(id==='core'?core:months[id])))}
    catch(e){dirty.add(id);setSync('error');writing=false;return}
  }
  writing=false;setSync(dirty.size?'saving':'synced');if(dirty.size)flushTimer=setTimeout(flush,600);
}
function loadLocal(){
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||k.indexOf('ascent:')!==0)continue;const id=k.slice(7),d=JSON.parse(localStorage.getItem(k));if(id==='core')core=mergeCore(d);else if(/^m\d{4}-\d{2}$/.test(id))months[id]=d}}catch(e){}
}
async function initDb(){
  const finish=()=>{if(!loaded){loaded=true;maybeDemo();render()}};
  let db=null;try{if(typeof claude!=='undefined')db=await claude.use('db')}catch(e){}
  if(!db){setSync('local');finish();return}
  dbc=db;setSync('saving');
  const timer=setTimeout(()=>{if(!ready)setSync('local');finish()},9000);
  try{
    db.collection('life').onSnapshot(snap=>{
      let changed=false;
      snap.docs.forEach(d=>{
        const id=d.id;if(dirty.has(id))return;
        const data=JSON.parse(JSON.stringify(d.data()));
        const cur=id==='core'?core:months[id];
        if(JSON.stringify(cur)===JSON.stringify(id==='core'?mergeCore(data):data))return;
        if(id==='core')core=mergeCore(data);else if(/^m\d{4}-\d{2}$/.test(id))months[id]=data;
        lsSet(id,id==='core'?core:months[id]);changed=true;
      });
      if(!(snap.metadata&&snap.metadata.fromCache)){ready=true;clearTimeout(timer);setSync(dirty.size?'saving':'synced');flush()}
      if(!loaded){loaded=true;maybeDemo();render()}else if(changed&&!demo&&$('#modal').hidden)render();
    },()=>{setSync('local');finish()});
  }catch(e){setSync('local');finish()}
}
function hasRealData(){return core.touched||Object.keys(months).some(k=>Object.keys(months[k].days||{}).length||(months[k].workouts||[]).length)}
function maybeDemo(){if(!demo&&!hasRealData())enterDemo()}
function enterDemo(){real={core,months};const d=genDemo();core=d.core;months=d.months;demo=true}
function exitDemo(){if(!demo)return;core=real.core;months=real.months;real=null;demo=false}

/* ---------- derived ---------- */
function sleepHrs(d){
  if(!d||!d.bed||!d.wake)return null;
  const b=d.bed.split(':').map(Number),w=d.wake.split(':').map(Number);let a=b[0]*60+b[1],c=w[0]*60+w[1];if(c<=a)c+=1440;return(c-a)/60;
}
const studyMin=d=>sum((d.study||[]).map(x=>x.min));
const revMin=k=>studyMin(dayOf(k));
const weekRev=ws=>sum(Array.from({length:7},(_,i)=>revMin(addDays(ws,i))))/60;
function allDays(){const o=[];for(const id in months){const m=months[id].days||{};for(const k in m)o.push([k,m[k]])}return o.sort((a,b)=>a[0]<b[0]?-1:1)}
function streak(pred){let k=today(),n=0;if(!pred(k))k=addDays(k,-1);while(pred(k)){n++;k=addDays(k,-1);if(n>2000)break}return n}
const dayScore=k=>{const d=dayOf(k);let s=0;if(studyMin(d)>0)s++;if((d.read||0)>0)s++;if((d.pythe||0)>0)s++;if(sleepHrs(d)!=null)s++;if(allWorkouts().some(w=>w.date===k))s++;return s};
const e1=(w,r)=>w>0?w*(1+r/30):r;
function exStats(){
  const by={};
  allWorkouts().forEach(w=>(w.ex||[]).forEach(e=>{
    const o=by[e.n]||(by[e.n]={n:e.n,g:EXG[e.n]||'Other',pts:[],best:0,bestSet:null,bestDate:'',bw:true,vol:0,sets:0});
    let top=0;
    (e.sets||[]).forEach(s=>{const m=e1(+s.w||0,+s.r||0);if(+s.w>0)o.bw=false;o.vol+=(+s.w||0)*(+s.r||0);o.sets++;if(m>top)top=m;if(m>o.best){o.best=m;o.bestSet=s;o.bestDate=w.date}});
    if(top>0)o.pts.push([w.date,top]);
  }));
  return by;
}
function prEvents(){
  const best={},out=[];
  allWorkouts().forEach(w=>(w.ex||[]).forEach(e=>{let top=0,ts=null;(e.sets||[]).forEach(s=>{const m=e1(+s.w||0,+s.r||0);if(m>top){top=m;ts=s}});
    if(top>0){if(best[e.n]==null){best[e.n]=top}else if(top>best[e.n]+0.01){out.push({date:w.date,n:e.n,s:ts,v:top});best[e.n]=top}}}));
  return out;
}
const sessionsInWeek=ws=>allWorkouts().filter(w=>w.date>=ws&&w.date<addDays(ws,7)).length;
function weeklyGymStreak(){
  const t=weekStart(today()),tg=core.settings.gymTarget;let ws=t,n=0;
  if(sessionsInWeek(ws)<tg)ws=addDays(ws,-7);
  while(sessionsInWeek(ws)>=tg){n++;ws=addDays(ws,-7);if(n>500)break}
  return n;
}
function subStats(s){
  const m=(s.mocks||[]).slice().sort((a,b)=>a.date<b.date?-1:1),last=m[m.length-1];
  const since=addDays(today(),-29);let rev=0;
  allDays().forEach(([k,d])=>{if(k>=since)(d.study||[]).forEach(x=>{if(x.sub===s.id)rev+=+x.min||0})});
  const t=s.topics||[];
  return{mocks:m,last,grade:last?last.grade:null,rev,red:t.filter(x=>x.s===0).length,amb:t.filter(x=>x.s===1).length,grn:t.filter(x=>x.s===2).length};
}
function timeSplit(days){
  const set=new Set(lastN(days));let st=0,rd=0,py=0,gy=0;
  allDays().forEach(([k,d])=>{if(set.has(k)){st+=studyMin(d);rd+=+d.read||0;py+=+d.pythe||0}});
  allWorkouts().forEach(w=>{if(set.has(w.date))gy+=+w.dur||0});
  return[{label:'Revision',v:st,color:'#c8aef5'},{label:'Gym',v:gy,color:'#63d5f5'},{label:'Pythe',v:py,color:'#f5d77a'},{label:'Reading',v:rd,color:'#7be3a6'}];
}
function readiness(){
  const s=core.settings,ax=[];
  const mk=core.subjects.map(x=>({g:subStats(x).grade,t:x.target||9})).filter(x=>x.g!=null);
  ax.push({label:'Grades',v:mk.length?avg(mk.map(x=>x.g/x.t))*100:0});
  const tt=['TMUA','TARA','SAT'].map(t=>{const sc=core.tests.filter(x=>x.type===t);if(!sc.length)return null;const b=Math.max(...sc.map(x=>x.score));return b/(s[t.toLowerCase()]||1)}).filter(x=>x!=null);
  ax.push({label:'Test prep',v:tt.length?avg(tt)*100:0});
  ax.push({label:'Reading',v:core.books.filter(b=>b.status==='finished').length/(s.readYear||1)*100});
  const cs=core.comps.filter(c=>c.status!=='skipped');ax.push({label:'Competitions',v:cs.length?cs.filter(c=>c.status==='submitted'||c.status==='result').length/cs.length*100:0});
  ax.push({label:'Pythe',v:core.pythe.milestones.length?core.pythe.milestones.filter(m=>m.done).length/core.pythe.milestones.length*100:0});
  ax.push({label:'Writing',v:avg(Object.values(core.writing).map(w=>w.stage/5))*100});
  const g28=allWorkouts().filter(w=>w.date>=addDays(today(),-27)).length;ax.push({label:'Fitness',v:g28/((s.gymTarget||1)*4)*100});
  const sl=lastN(14).map(k=>sleepHrs(dayOf(k))).filter(x=>x!=null);ax.push({label:'Sleep',v:sl.length?avg(sl)/(s.sleepTarget||8)*100:0});
  return ax;
}
function upcoming(){
  const s=core.settings,o=[{t:'GCSE exams begin',d:s.gcseStart,c:'#c8aef5',g:'GCSE'}];
  core.comps.forEach(c=>{if(c.deadline&&c.status!=='skipped'&&c.status!=='submitted'&&c.status!=='result')o.push({t:c.name,d:c.deadline,c:'#f5d77a',g:c.type})});
  o.push({t:'Oxford UCAS deadline',d:s.oxford,c:'#7be3a6',g:'UCAS'},{t:'Harvard REA deadline',d:s.harvard,c:'#f59bd0',g:'Harvard'});
  return o.filter(x=>x.d&&daysTo(x.d)>=0).sort((a,b)=>a.d<b.d?-1:1);
}

/* ---------- demo data (clearly labelled, never saved) ---------- */
function genDemo(){
  const R=rng(7),c=defaults(),t=today(),m={};
  const sub=c.subjects,mockD=[-58,-30,-9];
  sub.forEach((s,i)=>{s.mocks=mockD.map((o,j)=>{const pct=Math.round(58+i*1.5+j*8+R()*8);const g=pct>=88?9:pct>=80?8:pct>=72?7:pct>=64?6:5;return{id:uid(),date:addDays(t,o),label:['Autumn mock','Paper 1','Paper 2'][j],grade:g,pct}});
    s.topics=['Core theory','Past paper errors','Key formulae','Exam technique'].map((x,j)=>({id:uid(),t:x,s:(i+j)%3}))});
  c.books[0].status='finished';c.books[0].done=addDays(t,-24);c.books[0].read=499;c.books[0].rating=5;c.books[1].status='reading';c.books[1].read=140;c.books[2].status='finished';c.books[2].done=addDays(t,-6);c.books[2].read=320;c.books[2].rating=4;
  c.courses[0].status='in-progress';c.courses[0].progress=45;c.courses[0].hours=8;
  c.comps[1].status='prepping';c.comps[0].status='prepping';
  c.pythe.metrics=[0,0,3,5,9,14,18,25,31,38].map((u,i)=>({id:uid(),date:addDays(t,-(9-i)*7),users:u,revenue:i>8?12:0,note:''}));
  c.pythe.milestones[0].done=addDays(t,-70);c.pythe.milestones[1].done=addDays(t,-35);
  c.extras=[{id:uid(),name:'School maths mentoring',role:'Mentor',cat:'Volunteering',hours:24,start:addDays(t,-90),notes:''},{id:uid(),name:'Economics society',role:'Founder',cat:'Leadership',hours:18,start:addDays(t,-60),notes:''}];
  c.tests=[{id:uid(),type:'TMUA',date:addDays(t,-40),score:4.6,max:9,notes:'First paper'},{id:uid(),type:'TMUA',date:addDays(t,-12),score:5.4,max:9,notes:''},{id:uid(),type:'SAT',date:addDays(t,-20),score:1380,max:1600,notes:''}];
  c.writing.ps.stage=1;c.writing.ps.count=900;['l1','r1','p1','ge1','p2'].forEach(k=>{c.road[k]=true});
  c.goals.forEach((g,i)=>{g.progress=[35,45,60,38,12,26,70,55,64][i]||0});
  let bw=62.4;
  for(let i=70;i>=0;i--){
    const k=addDays(t,-i),wd=(pd(k).getDay()+6)%7,mo=getMonth2(m,k),day=mo.days[k]={};
    const bed=22.2+R()*1.2,hrs=7+R()*1.7,wake=(bed+hrs)%24,fh=n=>pad(Math.floor(n))+':'+pad(Math.floor((n%1)*60));
    day.bed=fh(bed);day.wake=fh(wake);day.q=Math.round(3+R()*2);day.mood=Math.round(3+R()*2);day.energy=Math.round(3+R()*2);
    const school=wd<5,n=school?(R()<.85?2:1):(R()<.6?2:0);
    day.study=[];for(let j=0;j<n;j++){const s=sub[Math.floor(R()*sub.length)];day.study.push({id:uid(),sub:s.id,min:Math.round((25+R()*70)/5)*5,type:['Notes','Past paper','Flashcards','Past paper'][Math.floor(R()*4)]})}
    if(R()<.7)day.read=Math.round((15+R()*35)/5)*5;
    if(school&&R()<.7)day.pythe=Math.round((30+R()*70)/5)*5;
    day.habits=c.habits.filter(()=>R()<.62).map(h=>h.id);
    if(i%7===0){bw+=R()*.5-.15;c.bodyweight.push({id:uid(),date:k,kg:r1(bw)})}
    const wk=[0,2,4,6].indexOf(wd);
    if(wk>=0&&R()<.88){
      const ty=['Push','Pull','Legs','Shoulders & Arms'][wk],prog=(70-i)*.14,base={'Shoulder Press':25,'Incline Smith Chest Press':40,'Pec Deck':45,'Cable Lateral Raise':7.5,'Tricep Overhead Extension':22.5,'Seated Cable Row':45,'Cable Bicep Curl':20,'Leg Extension':45,'Hamstring Curl':35,'Adductor Machine':50,'Bench Press':47.5,'Overhead Press':30,'Incline Dumbbell Press':20,'Deadlift':80,'Barbell Row':45,'Squat':65,'Romanian Deadlift':60,'Leg Press':110,'Barbell Curl':25,'Lat Pulldown':45,'Pull Ups':0,'Lateral Raise':8,'Tricep Pushdown':25,'Face Pull':20,'Leg Curl':35,'Calf Raise':50};
      mo.workouts.push({id:uid(),date:k,name:ty+' day',type:ty,dur:50+Math.round(R()*30),rpe:7,notes:'',ex:TEMPLATES[ty].map(n=>({n,sets:[0,1,2].map(()=>({w:base[n]===0?0:Math.round((base[n]+prog*(base[n]/60))/2.5)*2.5,r:Math.round(6+R()*4)}))}))});
    }
  }
  return{core:c,months:m};
}
function getMonth2(m,k){const id=mkey(k);return m[id]||(m[id]={days:{},workouts:[]})}

/* ---------- forms ---------- */
const ratingOpts=[1,2,3,4,5].map(n=>[n,n+' of 5']);
function crud(get,title,fields,defs,after){return(id,pre)=>{const L=get(),it=id?L.find(x=>x.id===id):null;
  openForm({title:(it?'Edit ':'Add ')+title,fields,values:it||{...defs,...(pre||{})},onSave:v=>{if(it)Object.assign(it,v);else L.push({id:uid(),...v});if(after)after(it||L[L.length-1]);persist('core')},onDelete:it?()=>{L.splice(L.indexOf(it),1);persist('core')}:null})}}
const fBook=crud(()=>core.books,'book',[{name:'title',label:'Title',req:1,full:1},{name:'author',label:'Author'},{name:'cat',label:'Category',type:'select',options:['Economics','Maths','Finance','Business','History and politics','Psychology','Philosophy','Fiction','Other']},{name:'pages',label:'Pages',type:'number'},{name:'status',label:'Status',type:'select',options:[['to-read','To read'],['reading','Reading now'],['finished','Finished']]},{name:'read',label:'Pages read',type:'number'},{name:'rating',label:'Rating',type:'select',options:[[0,'Not rated'],...ratingOpts]},{name:'done',label:'Date finished',type:'date'},{name:'notes',label:'Notes and takeaways',type:'textarea'}],{title:'',author:'',cat:'Economics',pages:300,status:'to-read',read:0,rating:0,done:'',notes:''},b=>{b.rating=+b.rating;b.pages=+b.pages||0;b.read=+b.read||0;if(b.status==='finished'){b.read=b.pages;if(!b.done)b.done=today()}});
const fCourse=crud(()=>core.courses,'course',[{name:'name',label:'Course',req:1,full:1},{name:'provider',label:'Provider'},{name:'status',label:'Status',type:'select',options:[['not-started','Not started'],['in-progress','In progress'],['completed','Completed']]},{name:'progress',label:'Progress',type:'range',suffix:'%'},{name:'hours',label:'Hours spent',type:'number',step:.5},{name:'notes',label:'Notes',type:'textarea'}],{name:'',provider:'',status:'in-progress',progress:0,hours:0,notes:''},c=>{c.progress=+c.progress;c.hours=+c.hours||0;if(c.progress>=100)c.status='completed'});
const fComp=crud(()=>core.comps,'competition',[{name:'name',label:'Name',req:1,full:1},{name:'type',label:'Type',type:'select',options:['Programme','Olympiad','Essay','Competition','Summer school','Other']},{name:'deadline',label:'Deadline',type:'date'},{name:'status',label:'Status',type:'select',options:['idea','prepping','submitted','result','skipped']},{name:'result',label:'Result',ph:'Gold, Distinction, shortlisted'},{name:'notes',label:'Notes',type:'textarea'}],{name:'',type:'Essay',deadline:'',status:'idea',result:'',notes:''});
const fMetric=crud(()=>core.pythe.metrics,'Pythe numbers',[{name:'date',label:'Date',type:'date',req:1},{name:'users',label:'Users',type:'number',min:0},{name:'revenue',label:'Revenue (£)',type:'number',step:.01,min:0},{name:'note',label:'What changed',type:'textarea'}],{date:today(),users:0,revenue:0,note:''},m=>{m.users=+m.users||0;m.revenue=+m.revenue||0});
const fExtra=crud(()=>core.extras,'activity',[{name:'name',label:'Activity',req:1,full:1},{name:'role',label:'Role'},{name:'cat',label:'Type',type:'select',options:['Leadership','Volunteering','Sport','Music','Club','Work','Other']},{name:'hours',label:'Total hours',type:'number'},{name:'start',label:'Started',type:'date'},{name:'notes',label:'Notes',type:'textarea'}],{name:'',role:'',cat:'Club',hours:0,start:today(),notes:''},e=>{e.hours=+e.hours||0});
const fTest=crud(()=>core.tests,'test score',[{name:'type',label:'Test',type:'select',options:['TMUA','TARA','SAT','Other']},{name:'date',label:'Date',type:'date',req:1},{name:'score',label:'Score',type:'number',step:.1,req:1},{name:'max',label:'Out of (blank uses 9, or 1600 for SAT)',type:'number'},{name:'notes',label:'Paper or notes',type:'textarea'}],{type:'TMUA',date:today(),score:null,max:null,notes:''});
const fGoal=crud(()=>core.goals,'goal',[{name:'title',label:'Goal',req:1,full:1},{name:'cat',label:'Area',type:'select',options:['Academics','Supercurriculars','Admissions','Pythe','Gym','Health','Other']},{name:'due',label:'Due',type:'date'},{name:'progress',label:'Progress',type:'range',suffix:'%',full:1},{name:'notes',label:'Notes',type:'textarea'}],{title:'',cat:'Academics',due:'',progress:0,notes:''},g=>{g.progress=+g.progress;g.done=g.progress>=100});
const fSubject=crud(()=>core.subjects,'subject',[{name:'name',label:'Subject',req:1,full:1},{name:'target',label:'Target grade',type:'number',min:1,max:9},{name:'pred',label:'Predicted grade',type:'number',min:1,max:9}],{name:'',target:9,pred:null,mocks:[],topics:[]},s=>{if(!s.mocks)s.mocks=[];if(!s.topics)s.topics=[]});
function fCheck(id){const it=id&&core.checklist.find(x=>x.id===id);openForm({title:it?'Edit step':'Add step',fields:[{name:'t',label:'Step',req:1,full:1},{name:'tgt',label:'For',type:'select',options:[['oxford','Oxford'],['lse','LSE'],['harvard','Harvard'],['all','All']]},{name:'due',label:'Date',type:'date'},{name:'est',label:'Date is',type:'select',options:[['true','An estimate'],['false','Confirmed']]}],values:it?{...it,est:String(!!it.est)}:{t:'',tgt:ui.admF&&ui.admF!=='all'?ui.admF:'oxford',due:'',est:'true'},onSave:v=>{v.est=v.est==='true';if(it)Object.assign(it,v);else core.checklist.push({id:uid(),done:false,...v});persist('core')},onDelete:it?()=>{core.checklist.splice(core.checklist.indexOf(it),1);persist('core')}:null})}
function fMock(id,subId){let s=core.subjects.find(x=>x.id===subId)||core.subjects.find(x=>x.id===ui.selSub)||core.subjects[0],m=null;
  if(id){core.subjects.forEach(x=>{const f=x.mocks.find(y=>y.id===id);if(f){m=f;s=x}})}
  if(!s){return}
  openForm({title:m?'Edit mock':'Log mock result',fields:[{name:'sub',label:'Subject',type:'select',options:core.subjects.map(x=>[x.id,x.name])},{name:'date',label:'Date',type:'date',req:1},{name:'label',label:'Paper or mock',ph:'Paper 1, Autumn mock'},{name:'grade',label:'Grade (1 to 9)',type:'number',min:1,max:9,req:1},{name:'pct',label:'Mark (%)',type:'number',min:0,max:100}],values:m?{...m,sub:s.id}:{sub:s.id,date:today(),label:'',grade:null,pct:null},
    onSave:v=>{const tgt=core.subjects.find(x=>x.id===v.sub),rec={id:m?m.id:uid(),date:v.date,label:v.label,grade:v.grade,pct:v.pct};if(m)s.mocks.splice(s.mocks.indexOf(m),1);tgt.mocks.push(rec);ui.selSub=tgt.id;persist('core')},onDelete:m?()=>{s.mocks.splice(s.mocks.indexOf(m),1);persist('core')}:null})}
function fTopics(subId){const s=core.subjects.find(x=>x.id===subId);openForm({title:'Add topics to '+s.name,note:'One topic per line. New topics start as weak.',fields:[{name:'t',label:'Topics',type:'textarea'}],values:{},onSave:v=>{String(v.t||'').split('\n').map(x=>x.trim()).filter(Boolean).forEach(x=>s.topics.push({id:uid(),t:x,s:0}));persist('core')}})}
function fRevision(id,date){let hit=null;if(id)allDays().forEach(([k,d])=>(d.study||[]).forEach(x=>{if(x.id===id)hit={x,k}}));
  openForm({title:hit?'Edit revision session':'Log revision',fields:[{name:'sub',label:'Subject',type:'select',options:[...core.subjects.map(s=>[s.id,s.name]),['other','Other']]},{name:'date',label:'Date',type:'date',req:1},{name:'min',label:'Minutes',type:'number',min:1,req:1},{name:'type',label:'How',type:'select',options:['Notes','Past paper','Flashcards','Teaching it back','Questions','Reading','Other']}],values:hit?{sub:hit.x.sub,date:hit.k,min:hit.x.min,type:hit.x.type}:{sub:ui.selSub||(core.subjects[0]&&core.subjects[0].id),date:date||today(),min:45,type:'Past paper'},
    onSave:v=>{if(hit){const d=dayOf(hit.k);d.study.splice(d.study.indexOf(hit.x),1);persist(mkey(hit.k))}const d=editDay(v.date);(d.study||(d.study=[])).push({id:hit?hit.x.id:uid(),sub:v.sub,min:+v.min,type:v.type});persist(mkey(v.date))},onDelete:hit?()=>{const d=dayOf(hit.k);d.study.splice(d.study.indexOf(hit.x),1);persist(mkey(hit.k))}:null})}
function fCheckin(date){date=date||today();const d=dayOf(date);
  openForm({title:'Daily check-in',note:'Log sleep against the morning you woke up.',fields:[{name:'date',label:'Date',type:'date',req:1},{name:'q',label:'Sleep quality',type:'select',options:[['','–'],...ratingOpts]},{name:'bed',label:'Went to bed',type:'time'},{name:'wake',label:'Woke up',type:'time'},{name:'mood',label:'Mood',type:'select',options:[['','–'],...ratingOpts]},{name:'energy',label:'Energy',type:'select',options:[['','–'],...ratingOpts]},{name:'read',label:'Reading (minutes)',type:'number',min:0},{name:'pythe',label:'Pythe (minutes)',type:'number',min:0},{name:'note',label:'Note for today',type:'textarea'}],values:{date,q:d.q||'',bed:d.bed||'',wake:d.wake||'',mood:d.mood||'',energy:d.energy||'',read:d.read||'',pythe:d.pythe||'',note:d.note||''},
    onSave:v=>{const e=editDay(v.date);['bed','wake','note'].forEach(k=>{if(v[k])e[k]=v[k];else delete e[k]});['q','mood','energy'].forEach(k=>{if(v[k]!=='')e[k]=+v[k];else delete e[k]});['read','pythe'].forEach(k=>{if(v[k]!=null&&v[k]!=='')e[k]=+v[k];else delete e[k]});persist(mkey(v.date))}})}
function fBody(){openForm({title:'Log bodyweight',fields:[{name:'date',label:'Date',type:'date',req:1},{name:'kg',label:'Weight (kg)',type:'number',step:.1,req:1}],values:{date:today(),kg:(core.bodyweight.slice().sort((a,b)=>a.date<b.date?-1:1).pop()||{}).kg||''},onSave:v=>{const e=core.bodyweight.find(x=>x.date===v.date);if(e)e.kg=v.kg;else core.bodyweight.push({id:uid(),date:v.date,kg:v.kg});persist('core')}})}
function fReview(){const ws=weekStart(today());openForm({title:'Weekly review',note:'Five minutes on Sunday keeps the next week honest.',fields:[{name:'wins',label:'Wins this week',type:'textarea'},{name:'fix',label:'What slipped and why',type:'textarea'},{name:'focus',label:'Top focus for next week',type:'textarea'}],values:{},onSave:v=>{core.reviews.push({id:uid(),week:ws,...v});persist('core')}})}
function fHabits(){openForm({title:'Edit habits',note:'One habit per line. Renaming keeps history if you keep the order.',fields:[{name:'t',label:'Habits',type:'textarea'}],values:{t:core.habits.map(h=>h.name).join('\n')},onSave:v=>{const L=String(v.t||'').split('\n').map(x=>x.trim()).filter(Boolean);core.habits=L.map((n,i)=>({id:(core.habits[i]&&core.habits[i].id)||('h'+uid()),name:n}));persist('core')}})}
function fWrite(k,unit){const w=core.writing[k];openForm({title:'Update writing',fields:[{name:'count',label:'Current '+unit,type:'number',min:0},{name:'notes',label:'Notes and next step',type:'textarea'}],values:w,onSave:v=>{w.count=+v.count||0;w.notes=v.notes||'';persist('core')}})}
function fSettings(){const s=core.settings;openForm({title:'Settings and backup',fields:[{name:'name',label:'Name'},{name:'gymTarget',label:'Gym sessions per week',type:'number'},{name:'studyWeek',label:'Revision hours per week',type:'number'},{name:'sleepTarget',label:'Sleep target (hours)',type:'number',step:.5},{name:'readYear',label:'Books per year',type:'number'},{name:'gcseStart',label:'GCSE exams begin',type:'date'},{name:'gcseEnd',label:'GCSE exams end',type:'date'},{name:'oxford',label:'Oxford UCAS deadline',type:'date'},{name:'harvard',label:'Harvard REA deadline',type:'date'},{name:'lse',label:'UCAS main deadline (LSE)',type:'date'},{name:'tmua',label:'TMUA aim',type:'number',step:.1},{name:'tara',label:'TARA aim',type:'number',step:.1},{name:'sat',label:'SAT aim',type:'number'},{name:'restore',label:'Restore from backup: paste JSON here (replaces everything)',type:'textarea'}],values:s,
  note:'Backup: use the Copy backup button first.',onSave:v=>{if(v.restore&&v.restore.trim()){try{const d=JSON.parse(v.restore);if(d.core){core=mergeCore(d.core);months=d.months||{};persist('core');Object.keys(months).forEach(persist);return}}catch(e){}}
    Object.keys(v).forEach(k=>{if(k!=='restore'&&v[k]!==null&&v[k]!=='')s[k]=v[k]});persist('core')}});
  const a=$('#mform .acts');if(a){const b=document.createElement('button');b.type='button';b.className='btn ghost sp1';b.textContent='Copy backup';b.onclick=()=>{try{navigator.clipboard.writeText(JSON.stringify({core,months})).then(()=>{b.textContent='Copied'},()=>{b.textContent='Copy blocked'})}catch(e){b.textContent='Copy blocked'}};a.prepend(b)}}

/* workout editor */
let wd=null;
function lastSets(n){const W=allWorkouts();for(let i=W.length-1;i>=0;i--){const e=(W[i].ex||[]).find(x=>x.n===n);if(e&&e.sets.length)return e.sets.map(s=>({w:s.w,r:s.r}))}return[{w:'',r:''},{w:'',r:''},{w:'',r:''}]}
function openWorkout(id){const f=id&&allWorkouts().find(w=>w.id===id);wd=f?JSON.parse(JSON.stringify(f)):{id:null,date:today(),name:'',type:'Push',dur:60,rpe:7,notes:'',ex:[]};drawWorkout()}
function drawWorkout(){
  const known=Array.from(new Set([...EX.map(e=>e[0]),...Object.keys(exStats())]));
  openModal('<h2>'+(wd.id?'Edit workout':'Log workout')+'</h2><p class="note">Weights default to what you lifted last time. Leave weight at 0 for bodyweight moves.</p><datalist id="exl">'+known.map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist>'
  +'<div class="fg"><label class="fld"><span>Date</span><input type="date" data-w="date" value="'+wd.date+'"></label><label class="fld"><span>Name</span><input data-w="name" value="'+esc(wd.name)+'" placeholder="Push day"></label><label class="fld"><span>Type</span><select data-w="type">'+WTYPES.map(x=>'<option'+(x===wd.type?' selected':'')+'>'+x+'</option>').join('')+'</select></label><label class="fld"><span>Minutes</span><input type="number" data-w="dur" value="'+(wd.dur||'')+'"></label></div>'
  +'<div class="sp mt"><span class="sub">Start from</span>'+Object.keys(TEMPLATES).map(k=>'<button type="button" class="btn ghost sm" data-act="wTemplate" data-v="'+k+'">'+k+'</button>').join('')+'</div>'
  +wd.ex.map((e,i)=>'<div class="exb"><div class="hd"><input list="exl" data-w="ex.'+i+'.n" value="'+esc(e.n)+'" placeholder="Exercise" aria-label="Exercise name"><button type="button" class="xbtn" data-act="wDelEx" data-v="'+i+'" aria-label="Remove exercise">×</button></div>'+e.sets.map((s,j)=>'<div class="setrow"><span>'+(j+1)+'</span><input type="number" step="0.5" min="0" inputmode="decimal" placeholder="kg" data-w="ex.'+i+'.sets.'+j+'.w" value="'+esc(s.w)+'" aria-label="Weight"><input type="number" min="0" inputmode="numeric" placeholder="reps" data-w="ex.'+i+'.sets.'+j+'.r" value="'+esc(s.r)+'" aria-label="Reps"><button type="button" class="xbtn" data-act="wDelSet" data-v="'+i+'.'+j+'" aria-label="Remove set">×</button></div>').join('')+'<button type="button" class="btn ghost sm mt" data-act="wAddSet" data-v="'+i+'">+ Set</button></div>').join('')
  +'<div class="sp mt"><button type="button" class="btn ghost sm" data-act="wAddEx">+ Exercise</button></div><label class="fld mt"><span>Notes</span><textarea data-w="notes">'+esc(wd.notes)+'</textarea></label>'
  +'<div class="acts">'+(wd.id?'<button type="button" class="btn danger sp1" data-act="wDelete">Delete</button>':'')+'<button type="button" class="btn ghost" data-act="closeModal">Cancel</button><button type="button" class="btn" data-act="wSave">Save workout</button></div>','wide');
}
function wSet(path,val){const p=path.split('.');let o=wd;for(let i=0;i<p.length-1;i++)o=o[p[i]];o[p[p.length-1]]=val}
function wSave(){
  wd.ex=wd.ex.map(e=>({n:String(e.n||'').trim(),sets:e.sets.filter(s=>+s.r>0).map(s=>({w:+s.w||0,r:+s.r}))})).filter(e=>e.n&&e.sets.length);
  if(!wd.ex.length&&wd.type!=='Cardio'&&wd.type!=='Sport'){const b=$('#modal .note');if(b){b.textContent='Add at least one exercise with reps, or choose Cardio or Sport.';b.style.color='var(--or)'}return}
  wd.dur=+wd.dur||0;if(!wd.name)wd.name=wd.type;
  const oldId=wd.id;let oldKey=null;
  if(oldId)for(const k in months){const i=(months[k].workouts||[]).findIndex(w=>w.id===oldId);if(i>=0){months[k].workouts.splice(i,1);oldKey=k}}
  wd.id=oldId||uid();getMonth(wd.date).workouts.push(wd);
  closeModal();const nk=mkey(wd.date);if(oldKey&&oldKey!==nk)persist(oldKey);persist(nk);wd=null;
}
function wDelete(){const id=wd.id;for(const k in months){const i=(months[k].workouts||[]).findIndex(w=>w.id===id);if(i>=0){months[k].workouts.splice(i,1);closeModal();wd=null;persist(k);return}}}

function logMenu(){openModal('<h2>Log something</h2><p class="note">Everything saves to your account.</p><div class="logmenu">'+[['revision','Revision session','Subject, minutes, how'],['workout','Workout','Sets, reps, weights'],['checkin','Daily check-in','Sleep, mood, reading, Pythe'],['bodyweight','Bodyweight','Weigh-in'],['mockAdd','Mock or paper result','Grade and mark'],['metricAdd','Pythe numbers','Users and revenue'],['testAdd','Test score','TMUA, TARA, SAT'],['goalAdd','New goal','With a due date']].map(x=>'<button data-act="'+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></button>').join('')+'</div>')}

/* ---------- actions ---------- */
const FREE=new Set(['gymView','museSync','museSetup','todayNav','tab','tabGo','ovRange','splitR','calNav','selSub','subTab','selExGo','sub','admTest','admF','planSub','roadHide','closeModal','exitDemo','startFresh','keepDemo']);
const acts={
  museSync:()=>museSync(true),museSetup:()=>copyText(museSetup(),ok=>{const e=$('#museok2');if(e)e.textContent=ok?'Copied. Paste it into Muse.':'Could not copy. Select the text in your browser and copy it.'}),
  todayNav:a=>{const v=+a.dataset.v;ui.todayOff=v===0?0:(ui.todayOff||0)+v;render()},
  todayGym:a=>{closeModal();openWorkout();acts.wTemplate({dataset:{v:a.dataset.v}})},
  tab:a=>{location.hash=a.dataset.v},tabGo:a=>{location.hash=a.dataset.v},
  ovRange:a=>{ui.ovRange=+a.dataset.v;render()},splitR:a=>{ui.split=+a.dataset.v;render()},
  calNav:a=>{const w=a.dataset.w,p=ui[w].split('-').map(Number),d=new Date(p[0],p[1]-1+ +a.dataset.v,1);ui[w]=d.getFullYear()+'-'+pad(d.getMonth()+1);render()},
  selSub:a=>{ui.selSub=a.dataset.id;render()},selExGo:a=>{ui.selEx=a.dataset.v;ui.gymView='ov';location.hash='gym';render()},gymView:a=>{ui.gymView=a.dataset.v;render()},
  sub:a=>{ui.sub[a.dataset.g]=a.dataset.v;render()},admTest:a=>{ui.admTest=a.dataset.v;render()},admF:a=>{ui.admF=ui.admF===a.dataset.v?'all':a.dataset.v;render()},
  closeModal:()=>{closeModal();wd=null},
  exitDemo:()=>{openModal('<h2>Start with your own data?</h2><p class="note">The example numbers disappear and every chart starts empty. Your subjects, goals, books, deadlines and checklist stay.</p><div class="acts"><button class="btn ghost" data-act="keepDemo">Keep exploring</button><button class="btn" data-act="startFresh">Start fresh</button></div>')},
  keepDemo:()=>closeModal(),startFresh:()=>{closeModal();exitDemo();render()},
  log:()=>logMenu(),settings:()=>fSettings(),
  revision:()=>{closeModal();fRevision()},revEdit:a=>fRevision(a.dataset.id,a.dataset.d),
  workout:()=>{closeModal();openWorkout()},workoutEdit:a=>openWorkout(a.dataset.id),
  checkin:()=>{closeModal();fCheckin()},bodyweight:()=>{closeModal();fBody()},
  mockAdd:a=>{closeModal();fMock(null,a.dataset.id)},mockEdit:a=>fMock(a.dataset.id,a.dataset.s),
  metricAdd:()=>{closeModal();fMetric()},metricEdit:a=>fMetric(a.dataset.id),
  testAdd:a=>{closeModal();fTest(null,a.dataset.v?{type:a.dataset.v}:null)},testEdit:a=>fTest(a.dataset.id),
  goalAdd:()=>{closeModal();fGoal()},goalEdit:a=>fGoal(a.dataset.id),
  bookAdd:()=>fBook(),bookEdit:a=>fBook(a.dataset.id),courseAdd:()=>fCourse(),courseEdit:a=>fCourse(a.dataset.id),
  compAdd:()=>fComp(),compEdit:a=>fComp(a.dataset.id),extraAdd:()=>fExtra(),extraEdit:a=>fExtra(a.dataset.id),
  subAdd:()=>fSubject(),subEdit:a=>fSubject(a.dataset.id),topicsAdd:a=>fTopics(a.dataset.id),
  topic:a=>{const s=core.subjects.find(x=>x.id===a.dataset.s),t=s.topics.find(x=>x.id===a.dataset.id);t.s=(t.s+1)%3;persist('core')},
  topicDel:a=>{const s=core.subjects.find(x=>x.id===a.dataset.s);s.topics=s.topics.filter(x=>x.id!==a.dataset.id);persist('core')},
  milestone:a=>{const m=core.pythe.milestones.find(x=>x.id===a.dataset.id);m.done=m.done?'':today();persist('core')},
  milestoneAdd:()=>openForm({title:'Add milestone',fields:[{name:'t',label:'Milestone',req:1,full:1}],values:{},onSave:v=>{core.pythe.milestones.push({id:uid(),t:v.t,done:''});persist('core')}}),
  check:a=>{if(a.dataset.src==='road'){core.road[a.dataset.id]=!core.road[a.dataset.id]}else{const c=core.checklist.find(x=>x.id===a.dataset.id);c.done=!c.done}persist('core')},roadCheck:a=>{core.road[a.dataset.id]=!core.road[a.dataset.id];persist('core')},planSub:a=>{ui.plan=a.dataset.v;render()},roadHide:()=>{ui.roadHide=!ui.roadHide;render()},subTab:a=>{ui.subTab=a.dataset.v;render()},checkEdit:a=>fCheck(a.dataset.id),checkAdd:()=>fCheck(),
  stage:a=>{const w=core.writing[a.dataset.k],v=+a.dataset.v+1;w.stage=w.stage===v?v-1:v;persist('core')},writeEdit:a=>fWrite(a.dataset.v,a.dataset.u),
  habit:a=>{const d=editDay(a.dataset.d),h=d.habits||(d.habits=[]),i=h.indexOf(a.dataset.id);if(i<0)h.push(a.dataset.id);else h.splice(i,1);persist(mkey(a.dataset.d))},
  habitEdit:()=>fHabits(),review:()=>fReview(),
  wTemplate:a=>{wd.ex=TEMPLATES[a.dataset.v].map(n=>({n,sets:lastSets(n)}));if(!wd.name)wd.name=a.dataset.v+' day';wd.type=Object.keys(TEMPLATES).includes(a.dataset.v)&&WTYPES.includes(a.dataset.v)?a.dataset.v:wd.type;drawWorkout()},
  wAddEx:()=>{wd.ex.push({n:'',sets:[{w:'',r:''},{w:'',r:''},{w:'',r:''}]});drawWorkout()},
  wDelEx:a=>{wd.ex.splice(+a.dataset.v,1);drawWorkout()},
  wAddSet:a=>{const e=wd.ex[+a.dataset.v],l=e.sets[e.sets.length-1]||{w:'',r:''};e.sets.push({w:l.w,r:l.r});drawWorkout()},
  wDelSet:a=>{const p=a.dataset.v.split('.');wd.ex[+p[0]].sets.splice(+p[1],1);drawWorkout()},
  wSave:()=>wSave(),wDelete:()=>wDelete()
};
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');if(!a)return;
  const act=a.dataset.act;if(!acts[act])return;
  if(demo&&!FREE.has(act)){e.preventDefault();acts.exitDemo();return}
  acts[act](a,e);
});
document.addEventListener('input',e=>{const p=e.target.getAttribute&&e.target.getAttribute('data-w');if(p&&wd)wSet(p,e.target.type==='number'?e.target.value:e.target.value)});
document.addEventListener('change',e=>{const c=e.target.getAttribute&&e.target.getAttribute('data-change');if(c==='selEx'){ui.selEx=e.target.value;render()}else if(c==='roadF'){ui.roadF=e.target.value;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden){closeModal();wd=null}});


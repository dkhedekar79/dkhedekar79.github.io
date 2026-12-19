'use strict';
const ui={tab:'today',todayOff:0,sub:{growth:'reading'},ovRange:30,split:30,calOv:today().slice(0,7),calGym:today().slice(0,7),selSub:null,subTab:'mocks',selEx:null,gymView:'ov',admTest:'TMUA',admF:'all',plan:'road',roadF:'all',roadHide:true};
const TABS=[['today','Today','bolt','#ff7a8a'],['overview','Overview','grid','#a9b8ff'],['academics','Academics','cap','#c8aef5'],['gym','Gym','dumb','#63d5f5'],['growth','Growth','rocket','#f5d77a'],['admissions','Admissions','flag','#f59bd0'],['life','Life','heart','#7be3a6'],['plans','Plans','map','#ffa76a']];
const card=(c,i)=>'<section class="card '+c+'">'+i+'</section>';
const head=(ic,col,t,r)=>'<div class="ch"><span class="chi" style="--c:'+col+'">'+ico(ic)+'</span><h3>'+t+'</h3><span class="sp2"></span>'+(r||'')+'</div>';
const seg=(act,opts,cur,extra)=>'<div class="seg">'+opts.map(o=>'<button data-act="'+act+'" data-v="'+o[0]+'" '+(extra||'')+' class="'+(String(o[0])===String(cur)?'on':'')+'">'+o[1]+'</button>').join('')+'</div>';
const badge=(t,k)=>'<span class="badge '+(k||'')+'">'+t+'</span>';
const btn=(act,label,attrs,cls,ic)=>'<button class="btn '+(cls||'')+'" data-act="'+act+'" '+(attrs||'')+'>'+(ic?ico(ic):'')+label+'</button>';
const addBtn=(act,label,attrs)=>btn(act,label,attrs,'sm',null);
const delta=(c,p)=>{if(p==null||p===0)return c>0?badge('new','pu'):'';const d=(c-p)/p*100;return badge((d>=0?'↗ ':'↘ ')+Math.abs(d).toFixed(1)+'%',d>=0?'':'dn')};
const empty=(m,b)=>'<div class="empty">'+m+(b?b:'')+'</div>';
const dueBadge=(d,done)=>{if(done)return badge('Done','mu');if(!d)return badge('TBA','mu');const n=daysTo(d);return badge(n<0?'Passed':n===0?'Today':n+' days',n<0?'mu':n<=14?'or':n<=60?'ye':'pu')};
const subName=id=>{const s=core.subjects.find(x=>x.id===id);return s?s.name:'Other'};
const subCol=id=>{const i=core.subjects.findIndex(x=>x.id===id);return i<0?'#8fa6ff':COLORS[i%COLORS.length]};
const testMax=t=>t.max||(t.type==='SAT'?1600:9);
const page=(rows,inner)=>'<div class="page" style="grid-template-rows:'+(demo?'auto ':'')+rows+'">'+(demo?'<div class="banner"><span><b>Example data.</b> Every number here is made up so you can see how the charts work. Nothing is saved.</span>'+btn('exitDemo','Start with my own data')+'</div>':'')+inner+'</div>';
const tile=(ic,col,t,v,sm,n,spark)=>'<div class="tile"><span class="chi" style="--c:'+col+'">'+ico(ic)+'</span><div><div class="t">'+t+'</div><div class="v">'+v+(sm?'<small>'+sm+'</small>':'')+'</div><div class="n">'+n+'</div></div>'+(spark?'<span class="sk">'+spark+'</span>':'')+'</div>';
const calNav=w=>{const p=ui[w].split('-').map(Number),nm=new Date(p[0],p[1]-1,1).toLocaleDateString('en-GB',{month:'short',year:'numeric'});return '<div class="calnav"><button data-act="calNav" data-w="'+w+'" data-v="-1" aria-label="Previous month">'+ico('left')+'</button><span class="nm">'+nm+'</span><button data-act="calNav" data-w="'+w+'" data-v="1" aria-label="Next month">'+ico('right')+'</button></div>'};
const chkRow=(o)=>'<button class="chk '+(o.done?'on':'')+'" data-act="'+o.act+'" data-id="'+o.id+'"'+(o.src?' data-src="'+o.src+'"':'')+'><span class="bx">'+ico('check')+'</span><span class="t">'+esc(o.t)+(o.sm?'<small>'+o.sm+'</small>':'')+'</span><span class="d">'+(o.d||'')+'</span></button>';
function habitList(k){const on=dayOf(k).habits||[];return '<div class="rows">'+core.habits.map(h=>chkRow({act:'habit',id:h.id,t:h.name,done:on.includes(h.id)}).replace('data-act="habit"','data-act="habit" data-d="'+k+'"')).join('')+'</div>'}
function goalRows(list,n){
  const g=list.filter(x=>!x.done).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1).slice(0,n);
  if(!g.length)return empty('No open goals.',btn('goalAdd','Add a goal','','sm'));
  return '<div class="rows">'+g.map(x=>'<button class="row" data-act="goalEdit" data-id="'+x.id+'" style="display:block"><div style="display:flex;justify-content:space-between;gap:.5em;align-items:center;font-size:.9em"><b style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(x.title)+'</b>'+dueBadge(x.due)+'</div><div class="bar" style="margin:.45em 0 .25em"><i style="width:'+x.progress+'%"></i></div><div class="sub" style="display:flex;justify-content:space-between;font-size:.74em"><span>'+esc(x.cat)+'</span><span>'+x.progress+'%</span></div></button>').join('')+'</div>';
}
function weeksSvg(w,h){
  const s=core.settings,start=weekStart(s.start),end=s.oxford,total=Math.max(1,Math.ceil(diffDays(start,end)/7)),now=Math.floor(diffDays(start,today())/7);
  let best=null;for(let cols=8;cols<=70;cols++){const rows=Math.ceil(total/cols),sp=Math.min(w/(cols+.5),h/rows);if(!best||sp>best.sp)best={cols,rows,sp}}
  const cols=best.cols,rows=best.rows,sp=best.sp,ox=(w-(cols+.5)*sp)/2,oy=(h-rows*sp)/2,ph=[[s.gcseEnd,'#c8aef5'],['2027-09-01','#7be3a6'],['2028-07-15','#f5d77a'],['9999','#f59bd0']];
  let g='<svg class="chart" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img">';
  for(let i=0;i<total;i++){
    const wk=addDays(start,i*7),c=(ph.find(p=>wk<=p[0])||ph[3])[1],x=ox+(i%cols)*sp+(Math.floor(i/cols)%2?sp/2:0)+sp/2,y=oy+Math.floor(i/cols)*sp+sp/2;
    g+=i===now?'<circle cx="'+x+'" cy="'+y+'" r="'+sp*.46+'" fill="#000" stroke="#fff" stroke-width="2"/>':'<circle cx="'+x+'" cy="'+y+'" r="'+sp*.32+'" fill="'+c+'" opacity="'+(i<now?.95:.25)+'" data-tip="Week of '+fmtD(wk)+'"/>';
  }
  return g+'</svg>';
}

/* ---------- OVERVIEW ---------- */
function vOverview(){
  const s=core.settings,t=today(),wk=weekStart(t),R=ui.ovRange,days=lastN(R),prev=lastN(R,addDays(t,-R));
  const revH=days.map(k=>r1(revMin(k)/60)),slp=days.map(k=>{const h=sleepHrs(dayOf(k));return h==null?null:r1(h)});
  const tot=sum(revH),ptot=sum(prev.map(k=>revMin(k)/60)),sa=avg(slp.filter(x=>x!=null)),ps=avg(prev.map(k=>sleepHrs(dayOf(k))).filter(x=>x!=null));
  const labels=days.map(k=>R<=7?WD[(pd(k).getDay()+6)%7]:fmtD(k)),xe=R<=7?1:R<=30?5:15;
  const gDays=daysTo(s.gcseStart),wRev=weekRev(wk),wT=weekTarget(wk),gs=sessionsInWeek(wk),gst=weeklyGymStreak();
  const last7=lastN(7),sl7=avg(last7.map(k=>sleepHrs(dayOf(k))).filter(x=>x!=null));
  const mt=core.pythe.metrics.slice().sort((a,b)=>a.date<b.date?-1:1),pl=mt[mt.length-1];
  const act=allDays().filter(([k])=>k.slice(0,7)===ui.calOv&&dayScore(k)>0).length;
  const rd=readiness(),rscore=Math.round(avg(rd.map(x=>x.v)));
  const nexts=ROAD.filter(r=>!core.road[r[0]]).sort((a,b)=>a[1]<b[1]?-1:1).slice(0,10);
  const bars=weekBarsData();
  return page('auto minmax(0,1.3fr) minmax(0,1fr)',
   '<div class="tiles">'
   +tile('cap','#c8aef5','GCSEs start in',Math.max(0,gDays),'days',gDays>0?fmtDY(s.gcseStart):'Exam season is on')
   +tile('clock','#a9b8ff','Revision this week',r1(wRev),'h of '+wT,'Target changes with the plan',sparkline(last7.map(k=>revMin(k)/60),'#c8aef5'))
   +tile('dumb','#63d5f5','Gym this week',gs,'/'+s.gymTarget,gst?gst+' week streak':'Start a streak')
   +tile('moon','#f5d77a','Sleep, 7 day average',sl7==null?'–':r1(sl7),'h','Target '+s.sleepTarget+'h',sparkline(last7.map(k=>sleepHrs(dayOf(k))),'#f5d77a'))
   +tile('rocket','#7be3a6','Pythe users',pl?pl.users:0,'',pl?'£'+fmtInt(pl.revenue||0)+' revenue':'None logged yet',sparkline(mt.map(m=>m.users),'#7be3a6'))
   +'</div>'
   +card('c5',head('pulse','#c8aef5','Effort and recovery',seg('ovRange',[[7,'Week'],[30,'Month'],[90,'Quarter']],R))
     +'<div class="sp" style="gap:2.2em;margin-bottom:.5em;align-items:flex-end"><div><div class="big m">'+r1(tot)+'<span class="u">h revision</span>'+delta(tot,ptot)+'</div></div><div><div class="big m">'+(sa==null?'–':r1(sa))+'<span class="u">h sleep</span>'+(sa!=null&&ps?delta(sa,ps):'')+'</div></div></div>'
     +cb((w,h)=>lineChart({id:'ov',w,h,series:[{name:'Revision',color:'#c8aef5',vals:revH},{name:'Sleep',color:'#f5d77a',vals:slp}],labels,xEvery:xe,fmt:v=>v+'h',hatch:true}))
     +'<div class="legend"><span><i style="background:#c8aef5"></i>Revision hours a day</span><span><i style="background:#f5d77a"></i>Sleep hours a night</span></div>')
   +card('c3',head('calendar','#f59bd0','Activity',calNav('calOv'))+calendar(ui.calOv,k=>{const d=dayOf(k),sc=dayScore(k);return{l:Math.min(4,sc),tip:fmtD(k,{weekday:'short',day:'numeric',month:'short'})+'\n'+(sc?[revMin(k)?'Revision '+hm(revMin(k)):'',d.read?'Reading '+d.read+'m':'',d.pythe?'Pythe '+d.pythe+'m':'',allWorkouts().some(w=>w.date===k)?'Workout':'',sleepHrs(d)!=null?'Sleep '+r1(sleepHrs(d))+'h':''].filter(Boolean).join('\n'):'Nothing logged')}})+'<div class="calfoot"><span><b>'+act+'</b>active days this month</span></div>')
   +card('c4',head('clock','#ffa76a','This week',badge(r1(wRev)+'h of '+wT+'h','pu'))
     +'<div class="sp" style="gap:1.4em;margin-bottom:.3em"><div class="sub">Gym <b style="color:#fff;font-weight:500">'+gs+'</b></div><div class="sub">Reading <b style="color:#fff;font-weight:500">'+hm(sum(Array.from({length:7},(_,i)=>dayOf(addDays(wk,i)).read||0)))+'</b></div><div class="sub">Pythe <b style="color:#fff;font-weight:500">'+hm(sum(Array.from({length:7},(_,i)=>dayOf(addDays(wk,i)).pythe||0)))+'</b></div></div>'
     +cb((w,h)=>barChart({id:'wk',w,h,items:bars,fmt:v=>v+'h',target:r1(wT/7),targetLabel:'daily pace'})))
   +card('c3',head('target','#c8aef5','Readiness',badge(rscore+'%','pu'))+cb((w,h)=>radar(rd,w,h)))
   +card('c3',head('clock','#63d5f5','Where time goes',seg('splitR',[[7,'7d'],[30,'30d']],ui.split))+cb((w,h)=>bubbles(timeSplit(ui.split),null,w,h))+'<div class="legend"><span><i style="background:#c8aef5"></i>Revision</span><span><i style="background:#63d5f5"></i>Gym</span><span><i style="background:#f5d77a"></i>Pythe</span><span><i style="background:#7be3a6"></i>Reading</span></div>')
   +card('c3',head('check','#7be3a6','Do next',btn('tabGo','Plan','data-v="plans"','ghost sm'))+'<div class="scroll"><div class="rows">'+nexts.map(r=>chkRow({act:'roadCheck',id:r[0],t:r[3],done:false,sm:TRACKS[r[2]][0],d:dueLabel(r[1])})).join('')+'</div></div>')
   +card('c3',head('flame','#ffa76a','Today',btn('checkin','Check-in','','ghost sm'))+'<div class="scroll">'+habitList(t)+'</div>'));
}
function weekBarsData(){const wk=weekStart(today());return Array.from({length:7},(_,i)=>{const k=addDays(wk,i),v=r1(revMin(k)/60);return{label:WD[i],v,hl:k===today(),tip:fmtD(k,{weekday:'long',day:'numeric',month:'short'})+'\nRevision: '+hm(revMin(k))}})}

/* ---------- ACADEMICS ---------- */
function vAcademics(){
  const s=core.settings,t=today(),dleft=daysTo(s.gcseStart),total=Math.max(1,diffDays(s.start,s.gcseStart)),el=clamp(diffDays(s.start,t),0,total);
  const ws0=weekStart(t),weeks=Array.from({length:10},(_,i)=>addDays(ws0,-(9-i)*7)),wT=weekTarget(ws0);
  const bars=weeks.map((w,i)=>({label:fmtD(w),v:r1(weekRev(w)),hl:i===9,tip:'Week of '+fmtD(w)+'\n'+r1(weekRev(w))+'h revision'}));
  const avgW=avg(bars.map(b=>b.v)),stats=core.subjects.map(x=>({s:x,st:subStats(x)}));
  const graded=stats.filter(x=>x.st.grade!=null),avgG=graded.length?avg(graded.map(x=>x.st.grade)):null,atT=graded.filter(x=>x.st.grade>=x.s.target).length;
  if(!ui.selSub||!core.subjects.find(x=>x.id===ui.selSub))ui.selSub=core.subjects[0]&&core.subjects[0].id;
  const sel=core.subjects.find(x=>x.id===ui.selSub);
  const exams=EXAMS.filter(e=>e[0]>=t);
  const cards=stats.map(({s:x,st},i)=>{const col=COLORS[i%COLORS.length];
    return '<button class="sc '+(x.id===ui.selSub?'sel':'')+'" style="--c:'+col+'" data-act="selSub" data-id="'+x.id+'"><div class="nm"><b><span class="pill-ic" style="background:'+col+';margin-right:.45em"></span>'+esc(x.name)+'</b><span class="sub" style="font-size:.9em">'+esc(x.board||'')+'</span></div><div class="sp" style="justify-content:space-between;flex-wrap:nowrap"><div class="gr">'+(st.grade==null?'–':st.grade)+'<small>mock</small></div>'+sparkline(st.mocks.map(m=>m.pct),col,Math.round(S(62)),Math.round(S(26)))+'</div><div class="bar"><i style="width:'+(st.grade?clamp(st.grade/x.target*100,0,100):0)+'%;background:'+col+'"></i></div><div class="rag"><i style="background:var(--rd)"></i>'+st.red+'<i style="background:var(--ye);margin-left:.4em"></i>'+st.amb+'<i style="background:var(--gr);margin-left:.4em"></i>'+st.grn+'<span style="margin-left:auto">'+hm(st.rev)+'</span></div></button>'}).join('');
  let detail='';
  if(sel){
    const st=subStats(sel),col=subCol(sel.id),mk=st.mocks,tab=ui.subTab;
    let body='';
    if(tab==='mocks')body='<div class="sub" style="margin-bottom:.3em">Latest '+(st.last?'grade '+st.last.grade+(st.last.pct!=null?', '+st.last.pct+'%':''):'none yet')+'. Target '+sel.target+'.</div>'+cb((w,h)=>lineChart({id:'mk',w,h,series:[{name:'Mock %',color:col,vals:mk.map(m=>m.pct)}],labels:mk.map(m=>fmtD(m.date)),max:100,fmt:v=>v+'%',msg:'Log a mock to chart it',hatch:true,xEvery:Math.max(1,Math.ceil(mk.length/5))}))+(mk.length?'<div class="scroll" style="flex:none;max-height:7.2em;margin-top:.5em"><div class="rows">'+mk.slice().reverse().map(m=>'<button class="row" data-act="mockEdit" data-id="'+m.id+'" data-s="'+sel.id+'"><span class="ic2" style="background:'+col+'">'+(m.grade==null?'–':m.grade)+'</span><span class="tx"><b>'+esc(m.label||'Mock')+'</b><span>'+fmtDY(m.date)+'</span></span><span class="rt">'+(m.pct==null?'–':m.pct+'%')+'</span></button>').join('')+'</div></div>':'');
    else if(tab==='topics')body='<div class="scroll">'+(sel.topics.length?'<div class="rows">'+sel.topics.map(x=>'<div style="display:flex;gap:.4em"><button class="topic" data-act="topic" data-s="'+sel.id+'" data-id="'+x.id+'"><span class="st s'+x.s+'"></span><span style="flex:1">'+esc(x.t)+'</span><span class="sub" style="font-size:.8em">'+['Weak','Getting there','Secure'][x.s]+'</span></button><button class="xbtn" data-act="topicDel" data-s="'+sel.id+'" data-id="'+x.id+'" aria-label="Remove topic" style="align-self:center">'+ico('x')+'</button></div>').join('')+'</div>':empty('Add the spec topics to track confidence.'))+'</div>';
    else{const ss=[];allDays().forEach(([k,d])=>(d.study||[]).forEach(x=>{if(x.sub===sel.id)ss.push({k,x})}));ss.reverse();body='<div class="scroll">'+(ss.length?'<div class="rows">'+ss.slice(0,20).map(({k,x})=>'<button class="row" data-act="revEdit" data-id="'+x.id+'" data-d="'+k+'"><span class="tx"><b>'+fmtD(k,{weekday:'short',day:'numeric',month:'short'})+'</b><span>'+esc(x.type||'Revision')+'</span></span><span class="rt">'+hm(x.min)+'</span></button>').join('')+'</div>':empty('No sessions yet.'))+'</div>';}
    detail=card('c4',head('book',col,esc(sel.name),addBtn(tab==='topics'?'topicsAdd':tab==='sessions'?'revision':'mockAdd',tab==='topics'?'+ Topics':tab==='sessions'?'+ Log':'+ Mock','data-id="'+sel.id+'"')+'<button class="xbtn" data-act="subEdit" data-id="'+sel.id+'" aria-label="Edit subject">'+ico('pen')+'</button>')+'<div style="margin-bottom:.6em;display:flex">'+seg('subTab',[['mocks','Mocks'],['topics','Topics'],['sessions','Sessions']],tab)+'</div>'+body);
  }
  return page('minmax(0,1fr) minmax(0,1.75fr)',
   card('c3',head('clock','#c8aef5','GCSE countdown')+'<div class="sp" style="justify-content:space-between;flex-wrap:nowrap"><div><div class="big" style="font-size:3.6em">'+Math.max(0,dleft)+'</div><div class="lbl">days to the first paper</div></div>'+ring(el/total*100,{size:Math.round(S(92)),sw:Math.round(S(9)),sub:'year gone',color:'#f5d77a'})+'</div><div class="mini" style="margin-top:auto;display:grid;grid-template-columns:1fr auto;gap:.15em .6em;font-size:.8em;color:var(--mute)"><span>Exams</span><b style="color:#fff;font-weight:500">11 May to 18 Jun 2027</b><span>Contingency day</span><b style="color:#fff;font-weight:500">23 Jun 2027</b><span>Results day</span><b style="color:#fff;font-weight:500">19 Aug 2027</b></div>')
   +card('c5',head('trend','#a9b8ff','Weekly revision',badge('Target '+wT+'h this week','pu'))+'<div class="sp" style="gap:1.6em;margin-bottom:.4em"><div class="big m">'+r1(weekRev(ws0))+'<span class="u">h this week</span></div><div class="big m">'+(avgW==null?0:r1(avgW))+'<span class="u">h average</span></div>'+btn('revision','Log revision','','ghost sm','plus')+'</div>'+cb((w,h)=>barChart({id:'ac',w,h,items:bars,fmt:v=>v+'h',target:wT,targetLabel:'target '+wT+'h'})))
   +card('c4',head('calendar','#ffa76a','Next papers',badge(exams.length+' to go','mu'))+'<div class="scroll"><div class="rows">'+exams.map((e,i)=>{const sid=(core.subjects.find(x=>x.name===e[2])||{}).id,col=sid?subCol(sid):'#8fa6ff',n=daysTo(e[0]);return '<div class="row" style="'+(i===0?'border-color:'+col:'')+'"><span class="ic2" style="background:'+col+';flex-direction:column;line-height:1"><span style="display:block;text-align:center"><b style="font-size:1.15em">'+pd(e[0]).getDate()+'</b><br><span style="font-size:.7em;font-weight:500">'+fmtD(e[0],{month:'short'})+'</span></span></span><span class="tx"><b>'+esc(e[2])+'</b><span>'+esc(e[3])+' · '+e[1]+'</span></span><span class="rt">'+n+'d</span></div>'}).join('')+'</div></div>')
   +card('c8',head('cap','#c8aef5','Subjects',addBtn('mockAdd','+ Mock')+btn('subAdd','Subject','','ghost sm'))+'<div class="sub" style="margin:-.3em 0 .6em">Working at grades 7 to 8 after the December 2026 mocks. Target 9 in all 10. '+(avgG==null?'No mock grades logged yet.':'Average logged mock '+r1(avgG)+', '+atT+' at target.')+'</div><div class="subgrid">'+cards+'</div>')
   +detail);
}

/* ---------- GYM ---------- */
function vGym(){
  if(ui.gymView==='lifts')return vLifts();
  const s=core.settings,t=today(),ws=weekStart(t),W=allWorkouts(),st=exStats(),exNames=Object.keys(st).sort();
  const wkv=w=>sum((w.ex||[]).map(e=>sum((e.sets||[]).map(x=>(+x.w||0)*(+x.r||0)))));
  const weeks=Array.from({length:12},(_,i)=>addDays(ws,-(11-i)*7));
  const vol=weeks.map(w=>r1(sum(W.filter(x=>x.date>=w&&x.date<addDays(w,7)).map(wkv))/1000));
  const bw=core.bodyweight.slice().sort((a,b)=>a.date<b.date?-1:1),bl=bw[bw.length-1],b30=bw.filter(x=>x.date<=addDays(t,-28)).pop()||bw[0];
  const thisVol=r1(sum(W.filter(x=>x.date>=ws).map(wkv))/1000),gst=weeklyGymStreak(),gs=sessionsInWeek(ws);
  const grp={};W.filter(x=>x.date>=addDays(t,-29)).forEach(w=>(w.ex||[]).forEach(e=>{const g=EXG[e.n]||'Other';grp[g]=(grp[g]||0)+(e.sets||[]).length}));
  const grpItems=Object.keys(grp).map(g=>({label:g,v:grp[g],color:GCOL[g]})).sort((a,b)=>b.v-a.v);
  if(!ui.selEx||!st[ui.selEx]){const f=Object.values(st).sort((a,b)=>b.pts.length-a.pts.length)[0];ui.selEx=f?f.n:null}
  const ex=ui.selEx&&st[ui.selEx],recentPR=prEvents().filter(p=>p.date>=addDays(t,-30)).length;
  const pr=Object.values(st).filter(x=>x.best>0).sort((a,b)=>b.best-a.best).slice(0,12);
  const recent=W.slice().reverse().slice(0,10),tc={Chest:'pu',Back:'cy',Shoulders:'ye',Legs:'',Arms:'pk',Core:'or'};
  return page('auto minmax(0,1.2fr) minmax(0,1fr)',
   '<div class="tiles">'
   +tile('dumb','#63d5f5','Sessions this week',gs,'/'+s.gymTarget,'Target '+s.gymTarget+' a week')
   +tile('flame','#ffa76a','Week streak',gst,'wks','Weeks hitting target')
   +tile('trend','#c8aef5','Volume this week',thisVol,'t','Sets × reps × kg')
   +tile('heart','#7be3a6','Bodyweight',bl?bl.kg:'–',bl?'kg':'',bl&&b30&&b30!==bl?(bl.kg-b30.kg>=0?'+':'')+r1(bl.kg-b30.kg)+'kg over 4 weeks':'Log to track')
   +tile('award','#f5d77a','Total sessions',W.length,'',recentPR?recentPR+' new PRs in 30 days':'PRs appear as you lift')
   +'</div>'
   +card('c5',head('trend','#c8aef5','Training volume',btn('workout','Log workout','','sm','plus'))+cb((w,h)=>lineChart({id:'gv',w,h,series:[{name:'Volume',color:'#c8aef5',vals:vol}],labels:weeks.map(w=>fmtD(w)),xEvery:2,fmt:v=>v+'t',hatch:true,msg:'Log workouts to chart volume'})))
   +card('c3',head('calendar','#63d5f5','Sessions',calNav('calGym'))+calendar(ui.calGym,k=>{const w=W.filter(x=>x.date===k);return{l:w.length?4:0,tip:fmtD(k,{weekday:'short',day:'numeric',month:'short'})+'\n'+(w.length?w.map(x=>x.name||x.type).join(', '):'Rest')}})+'<div class="calfoot"><span><b>'+W.filter(x=>x.date.slice(0,7)===ui.calGym).length+'</b>sessions this month</span></div>')
   +card('c4',head('bolt','#f5d77a','Lift progress','<select data-change="selEx" style="background:#101013;color:#fff;border:1px solid var(--line);padding:.4em .8em;border-radius:999px;font-size:.82em;max-width:11em">'+(exNames.length?exNames.map(n=>'<option '+(n===ui.selEx?'selected':'')+'>'+esc(n)+'</option>').join(''):'<option>No lifts yet</option>')+'</select>')
     +(ex?'<div class="big m" style="margin-bottom:.3em">'+(ex.bw?ex.best:Math.round(ex.best))+'<span class="u">'+(ex.bw?'best reps':'kg est. 1RM')+'</span>'+badge('Best '+fmtD(ex.bestDate),'pu')+'</div>'+cb((w,h)=>lineChart({id:'lp',w,h,series:[{name:ex.bw?'Best set reps':'Est. 1RM',color:GCOL[ex.g],vals:ex.pts.map(p=>Math.round(p[1]*10)/10)}],labels:ex.pts.map(p=>fmtD(p[0])),xEvery:Math.max(1,Math.ceil(ex.pts.length/5)),fmt:v=>v+(ex.bw?'':'kg'),hatch:true})):empty('Log a workout to see progress.')))
   +card('c3',head('award','#c8aef5','PR board',btn('gymView','Every lift','data-v="lifts"','ghost sm'))+(pr.length?'<div class="scroll"><div class="rows">'+pr.map(x=>'<button class="row" data-act="selExGo" data-v="'+esc(x.n)+'"><span class="ic2" style="background:'+GCOL[x.g]+'">'+esc(x.n[0])+'</span><span class="tx"><b>'+esc(x.n)+'</b><span><span class="tag '+(tc[x.g]||'bl')+'">'+x.g+'</span>'+(x.bw?x.bestSet.r+' reps':(+x.bestSet.w)+'kg × '+x.bestSet.r)+'</span></span><span class="rt">'+(x.bw?x.best:Math.round(x.best))+'</span></button>').join('')+'</div></div>':empty('PRs show once you log lifts.',btn('workout','Log a workout','','sm'))))
   +card('c3',head('pulse','#63d5f5','Muscle split',badge('30 days','mu'))+(grpItems.length?cb((w,h)=>bubbles(grpItems.slice(0,4),v=>v+' sets',w,h))+'<div class="legend">'+grpItems.map(g=>'<span><i style="background:'+g.color+'"></i>'+g.label+' '+g.v+'</span>').join('')+'</div>':empty('Log workouts to see your split.')))
   +card('c3',head('heart','#7be3a6','Bodyweight',btn('bodyweight','Log','','sm','plus'))+cb((w,h)=>lineChart({id:'bw',w,h,series:[{name:'Weight',color:'#7be3a6',vals:bw.slice(-16).map(x=>x.kg)}],labels:bw.slice(-16).map(x=>fmtD(x.date)),xEvery:Math.max(1,Math.ceil(Math.min(16,bw.length)/4)),min:bw.length?Math.floor(Math.min(...bw.map(x=>x.kg))-2):0,max:bw.length?Math.ceil(Math.max(...bw.map(x=>x.kg))+2):100,msg:'Log your weight to track it'})))
   +card('c3',head('list','#f59bd0','Recent workouts')+(recent.length?'<div class="scroll"><div class="rows">'+recent.map(w=>'<button class="row" data-act="workoutEdit" data-id="'+w.id+'"><span class="ic2" style="background:#c8aef5">'+esc((w.type||'W')[0])+'</span><span class="tx"><b>'+esc(w.name||w.type)+'</b><span>'+fmtD(w.date)+' · '+(w.dur||0)+' min</span></span><span class="rt">'+r1(wkv(w)/1000)+'t</span></button>').join('')+'</div></div>':empty('No workouts yet.',btn('workout','Log your first','','sm'))))
  );
}

function vLifts(){
  const st=exStats(),order=[];Object.keys(TEMPLATES).forEach(k=>TEMPLATES[k].forEach(n=>{if(order.indexOf(n)<0)order.push(n)}));Object.keys(st).forEach(n=>{if(order.indexOf(n)<0)order.push(n)});
  const cells=order.map(n=>{const o=st[n],g=EXG[n]||'Other',col=GCOL[g],pts=o?o.pts:[],bw=o?o.bw:false,last=pts.length?pts[pts.length-1][1]:null,first=pts.length?pts[0][1]:null,ls=typeof lastSets==='function'?lastSets(n).filter(x=>+x.r>0):[];
    const ch=pts.length>1&&first?(last-first)/first*100:null,show=v=>bw?Math.round(v):(Math.round(v*10)/10);
    return '<button class="lc" style="--c:'+col+'" data-act="selExGo" data-v="'+esc(n)+'"><div class="nm"><b><span class="pill-ic" style="background:'+col+';margin-right:.45em"></span>'+esc(n)+'</b>'+(ch==null?'':badge((ch>=0?'+':'')+ch.toFixed(0)+'%',ch>=0?'':'dn'))+'</div><div class="sp" style="justify-content:space-between;flex-wrap:nowrap"><div class="gr">'+(o?show(o.best):'–')+'<small>'+(bw?'reps':'kg e1RM')+'</small></div><span class="sub" style="font-size:.74em;text-align:right">'+pts.length+' session'+(pts.length===1?'':'s')+'</span></div>'+(pts.length>1?cb((w,h)=>sparkline(pts.map(p=>p[1]),col,w,h)):'<div class="sub" style="flex:1;font-size:.76em;display:flex;align-items:center">'+(pts.length?'One session logged':'Not logged yet')+'</div>')+'<div class="sub" style="font-size:.74em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(ls.length?'Last: '+(+ls[0].w?ls.map(x=>x.w).filter((x,i,a)=>a.indexOf(x)===i).join('/')+' kg × ':'')+ls.map(x=>x.r).join(', '):'Log it to start tracking')+'</div></button>'}).join('');
  return page('auto minmax(0,1fr)','<div class="bar-top"><div><h1>Every lift</h1><p>Estimated one rep max for each exercise, session by session</p></div><div class="sp">'+btn('workout','Log workout','','sm','plus')+btn('gymView','Back to gym','data-v="ov"','ghost sm','left')+'</div></div>'+card('c12','<div class="scroll"><div class="lifts">'+cells+'</div></div>'));
}

/* ---------- GROWTH ---------- */
function vGrowth(){
  const sub=ui.sub.growth,tabs=[['reading','Reading'],['courses','Courses'],['comps','Competitions'],['pythe','Pythe'],['extras','Activities']];
  const bar='<div class="bar-top"><div><h1>Growth</h1><p>Supercurriculars and extracurriculars</p></div>'+seg('sub',tabs,sub,'data-g="growth"')+'</div>';
  const m={reading:[gReading,'auto minmax(0,.8fr) minmax(0,1.4fr)'],courses:[gCourses,'auto minmax(0,1fr)'],comps:[gComps,'auto minmax(0,1fr)'],pythe:[gPythe,'auto minmax(0,1fr) minmax(0,1fr)'],extras:[gExtras,'auto minmax(0,1fr)']}[sub]||[gReading,'auto minmax(0,.8fr) minmax(0,1.4fr)'];
  return page(m[1],bar+m[0]());
}
function gReading(){
  const B=core.books,fin=B.filter(b=>b.status==='finished'),yr=new Date().getFullYear(),thisY=fin.filter(b=>(b.done||'').slice(0,4)===String(yr)).length,pages=sum(fin.map(b=>b.pages)),target=core.settings.readYear;
  const col=(st,title)=>{const l=B.filter(b=>b.status===st);return '<div><h4><span>'+title+'</span><span>'+l.length+'</span></h4><div class="scroll"><div class="rows">'+(l.map((b,i)=>'<button class="row" data-act="bookEdit" data-id="'+b.id+'"><span class="cover" style="background:'+COLORS[(b.title.length+i)%COLORS.length]+'">'+esc(b.title[0])+'</span><span class="tx"><b>'+esc(b.title)+'</b><span>'+esc(b.author||'')+(b.rating?' · '+'★'.repeat(b.rating):'')+'</span>'+(st==='reading'&&b.pages?'<div class="bar" style="margin-top:.4em;width:100%"><i style="width:'+clamp(b.read/b.pages*100,0,100)+'%"></i></div>':'')+'</span></button>').join('')||'<div class="empty" style="padding:.8em">Empty</div>')+'</div></div></div>'};
  const days=lastN(30);
  return card('c4',head('book','#c8aef5','Reading goal',badge(yr,'mu'))+'<div class="sp" style="justify-content:space-between;flex-wrap:nowrap"><div><div class="big">'+thisY+'<span class="u">/'+target+' books</span></div><div class="lbl">Finished this year. All time '+fin.length+', '+fmtInt(pages)+' pages.</div></div>'+ring(thisY/target*100,{size:Math.round(S(88)),sw:Math.round(S(9)),color:'#7be3a6'})+'</div>')
   +card('c8',head('pulse','#7be3a6','Daily reading',badge('30 days','mu'))+cb((w,h)=>barChart({id:'rd',w,h,items:days.map(k=>({label:pd(k).getDate()+'',v:dayOf(k).read||0,hl:k===today(),tip:fmtD(k)+'\n'+(dayOf(k).read||0)+' min'})),target:30,targetLabel:'30 min',fmt:v=>v+'m'})))
   +card('c12',head('book','#f5d77a','Bookshelf',addBtn('bookAdd','+ Add book'))+'<div class="kan">'+col('reading','Reading now')+col('to-read','To read')+col('finished','Finished')+'</div>');
}
function gCourses(){
  const C=core.courses;
  return card('c4',head('bulb','#63d5f5','Learning')+'<div class="big">'+C.filter(c=>c.status==='completed').length+'<span class="u">completed</span></div><div class="lbl">'+C.filter(c=>c.status==='in-progress').length+' in progress · '+sum(C.map(c=>c.hours))+' hours logged. Only take a course you will use in an essay, the research project or your statement.</div><div class="mt">'+btn('courseAdd','Add course','','sm','plus')+'</div>')
   +card('c8',head('list','#63d5f5','Courses and MOOCs')+'<div class="scroll">'+(C.length?'<div class="rows">'+C.map((c,i)=>'<button class="row" data-act="courseEdit" data-id="'+c.id+'"><span class="ic2" style="background:'+COLORS[i%COLORS.length]+'">'+esc(c.name[0])+'</span><span class="tx"><b>'+esc(c.name)+'</b><span>'+esc(c.provider||'')+' · '+c.hours+'h'+(c.notes?' · '+esc(c.notes):'')+'</span><div class="bar" style="margin-top:.4em"><i style="width:'+c.progress+'%"></i></div></span><span class="rt">'+c.progress+'%</span></button>').join('')+'</div>':empty('Add a course to start.'))+'</div>');
}
function gComps(){
  const L=core.comps.slice().sort((a,b)=>(a.deadline||'9')<(b.deadline||'9')?-1:1),done=core.comps.filter(c=>c.status==='submitted'||c.status==='result').length;
  const sc={idea:'mu',prepping:'ye',submitted:'cy',result:'',skipped:'mu'};
  return card('c4',head('trophy','#f5d77a','Pipeline')+'<div class="big">'+done+'<span class="u">/'+core.comps.filter(c=>c.status!=='skipped').length+' entered</span></div><div class="lbl">Competitions, programmes and olympiads. 2027 entries are practice; 2028 results are the ones that count.</div><div class="legend mt">'+['idea','prepping','submitted','result'].map(x=>'<span>'+x+' '+core.comps.filter(c=>c.status===x).length+'</span>').join('')+'</div><div class="mt">'+btn('compAdd','Add','','sm','plus')+'</div>')
   +card('c8',head('calendar','#f5d77a','Deadlines')+'<div class="scroll"><div class="rows">'+L.map(c=>'<button class="row" data-act="compEdit" data-id="'+c.id+'"><span class="ic2" style="background:'+({Programme:'#f5d77a',Olympiad:'#63d5f5',Essay:'#c8aef5'}[c.type]||'#7be3a6')+'">'+esc(c.type[0])+'</span><span class="tx"><b>'+esc(c.name)+'</b><span><span class="tag '+(sc[c.status]||'mu')+'">'+c.status+'</span>'+esc(c.deadline?fmtDY(c.deadline):'Date to be announced')+(c.result?' · '+esc(c.result):'')+'</span></span>'+dueBadge(c.deadline,c.status==='submitted'||c.status==='result')+'</button>').join('')+'</div></div>');
}
function gPythe(){
  const P=core.pythe,M=P.metrics.slice().sort((a,b)=>a.date<b.date?-1:1),last=M[M.length-1],ms=P.milestones,done=ms.filter(m=>m.done).length,nextM=ms.find(m=>!m.done);
  const wkP=Array.from({length:10},(_,i)=>{const w=addDays(weekStart(today()),-(9-i)*7);return{label:fmtD(w),v:r1(sum(Array.from({length:7},(_,j)=>dayOf(addDays(w,j)).pythe||0))/60),hl:i===9}});
  const mx=niceMax(Math.max(10,...M.map(m=>m.users))),mr=niceMax(Math.max(10,...M.map(m=>m.revenue||0)));
  return card('c4',head('rocket','#ffa76a','Pythe',badge('AI team startup','pu'))+'<div class="two"><div><div class="big">'+(last?last.users:0)+'</div><div class="lbl">users</div></div><div><div class="big">£'+fmtInt(last?last.revenue||0:0)+'</div><div class="lbl">revenue</div></div></div><div class="lbl" style="margin-top:.8em">'+(nextM?'Next milestone: '+esc(nextM.t):'All milestones reached')+'</div><div class="sp mt">'+btn('metricAdd','Log numbers','','sm','plus')+(P.repo?'<a class="btn ghost sm" href="https://github.com/'+esc(P.repo)+'" target="_blank" rel="noopener">Repo</a>':'')+'</div>')
   +card('c8',head('trend','#ffa76a','Growth',badge('users and revenue','mu'))+cb((w,h)=>lineChart({id:'py',w,h,series:[{name:'Users',color:'#c8aef5',vals:M.map(m=>m.users)},{name:'Revenue (£, scaled)',color:'#f5d77a',vals:M.map(m=>(m.revenue||0)/mr*mx)}],labels:M.map(m=>fmtD(m.date)),max:mx,xEvery:Math.max(1,Math.ceil(M.length/8)),msg:'Log users and revenue to chart growth',hatch:true}))+'<div class="legend"><span><i style="background:#c8aef5"></i>Users</span><span><i style="background:#f5d77a"></i>Revenue, scaled to the same axis</span></div>')
   +card('c5',head('check','#7be3a6','Milestones',badge(done+'/'+ms.length,'pu')+'<button class="xbtn" data-act="milestoneAdd" aria-label="Add milestone">'+ico('plus')+'</button>')+'<div class="scroll"><div class="rows">'+ms.map(m=>chkRow({act:'milestone',id:m.id,t:m.t,done:!!m.done,d:m.done?fmtD(m.done):''})).join('')+'</div></div>')
   +card('c4',head('clock','#f5d77a','Hours on Pythe',badge('10 weeks','mu'))+cb((w,h)=>barChart({id:'pyh',w,h,items:wkP,fmt:v=>v+'h'})))
   +card('c3',head('list','#63d5f5','Numbers log')+(M.length?'<div class="scroll"><div class="rows">'+M.slice().reverse().map(m=>'<button class="row" data-act="metricEdit" data-id="'+m.id+'"><span class="tx"><b>'+fmtD(m.date)+'</b><span>£'+fmtInt(m.revenue||0)+'</span></span><span class="rt">'+m.users+'</span></button>').join('')+'</div></div>':empty('No entries yet.')));
}
function gExtras(){
  const E=core.extras,hrs=sum(E.map(e=>e.hours));
  return card('c4',head('users','#f59bd0','Activities')+'<div class="big">'+hrs+'<span class="u">hours</span></div><div class="lbl">'+E.length+' activities beyond Pythe. Keep it to four or five deep commitments.</div><div class="mt">'+btn('extraAdd','Add activity','','sm','plus')+'</div>')
   +card('c8',head('list','#f59bd0','Leadership, volunteering and clubs')+'<div class="scroll">'+(E.length?'<div class="rows">'+E.map((e,i)=>'<button class="row" data-act="extraEdit" data-id="'+e.id+'"><span class="ic2" style="background:'+COLORS[i%COLORS.length]+'">'+esc(e.name[0])+'</span><span class="tx"><b>'+esc(e.name)+'</b><span><span class="tag pu">'+esc(e.cat)+'</span>'+esc(e.role||'')+(e.start?' · since '+fmtD(e.start):'')+'</span></span><span class="rt">'+e.hours+'h</span></button>').join('')+'</div>':empty('Add clubs, roles, volunteering, sport or work. The plan suggests starting the school economics society in Sept 2027.',btn('extraAdd','Add activity','','sm')))+'</div>');
}

/* ---------- ADMISSIONS ---------- */
const TARGETS=[['oxford','Oxford','Economics and Management','A*AA with Maths. TARA test, then interview.','#c8aef5'],['lse','LSE','BSc Economics','A*AA with A* Maths. TMUA mandatory.','#f5d77a'],['harvard','Harvard','Economics','Need-blind, full aid. SAT, Common App, REA 1 Nov.','#f59bd0']];
function vAdmissions(){
  const s=core.settings,t=today(),flt=ui.admF||'all',items=appItems();
  const phases=[['2026-09-01','2027-06-30','Now to Jun 2027','GCSEs, IMC, Pythe traction'],['2027-07-01','2027-09-30','Jul to Sep 2027','Summer build, A-levels start'],['2027-10-01','2028-03-31','Oct 2027 to Mar 2028','TMUA and TARA foundations, SAT in March'],['2028-04-01','2028-08-31','Apr to Aug 2028','SAT retake, essays, statement drafts'],['2028-09-01','2028-10-31','Sep to Oct 2028','Sit tests, submit UCAS'],['2028-11-01','2029-06-30','Nov 2028 onward','Harvard REA, interviews, Plan B']];
  const tgt=TARGETS.map(([id,name,course,req,col])=>{const l=items.filter(c=>c.tg.indexOf(id)>=0),d=l.filter(c=>c.done).length,dl=id==='oxford'?s.oxford:id==='harvard'?s.harvard:s.lse;
    return '<button class="sc" style="--c:'+col+';grid-column:span 4;'+(flt===id?'border-color:'+col:'')+'" data-act="admF" data-v="'+id+'"><div class="nm"><b><span class="pill-ic" style="background:'+col+';margin-right:.5em"></span>'+name+'</b>'+dueBadge(dl)+'</div><div style="font-size:1.25em;font-weight:500;letter-spacing:-.02em">'+course+'</div><div class="sub" style="font-size:.78em">'+req+'</div><div class="bar" style="margin-top:auto"><i style="width:'+(l.length?d/l.length*100:0)+'%;background:'+col+'"></i></div><div class="sub" style="font-size:.74em">'+d+' of '+l.length+' steps · '+(id==='lse'?'UCAS ~'+fmtD(dl)+' 2029':fmtDY(dl))+'</div></button>'}).join('');
  const list=items.filter(c=>flt==='all'||c.tg.indexOf(flt)>=0);
  const T=ui.admTest,ts=core.tests.filter(x=>x.type===T).sort((a,b)=>a.date<b.date?-1:1),tg=s[T.toLowerCase()],best=ts.length?Math.max(...ts.map(x=>x.score)):null;
  const wr=[['ps','UCAS personal statement','Three questions, 4,000 characters. Check the 2028 format.','chars'],['ca','Harvard Common App essay','650 words maximum','words'],['sup','Harvard supplements','Short answers','words']];
  const wrHtml=wr.map(([k,name,note,unit])=>{const w=core.writing[k];return '<div class="row" style="display:block;cursor:default"><div class="sp" style="justify-content:space-between;flex-wrap:nowrap"><b style="font-weight:500;font-size:.92em">'+name+'</b><button class="btn ghost sm" data-act="writeEdit" data-v="'+k+'" data-u="'+unit+'">Edit</button></div><div class="sub" style="font-size:.74em;margin:.1em 0 .5em">'+note+(w.count?' · '+fmtInt(w.count)+' '+unit:'')+'</div><div class="stage">'+STAGES.map((n,i)=>'<button data-act="stage" data-k="'+k+'" data-v="'+i+'" class="'+(i<w.stage?'on':'')+(i===w.stage?' cur':'')+'">'+n+'</button>').join('')+'</div></div>'}).join('');
  return page('auto auto minmax(0,1fr)',
   tgt
   +card('c12','<div class="ch" style="margin-bottom:.4em"><span class="chi" style="--c:#f59bd0">'+ico('map')+'</span><h3>Roadmap to October 2028</h3></div><div class="phase">'+phases.map(p=>{const now=t>=p[0]&&t<=p[1],past=t>p[1];return '<div class="'+(now?'now':past?'past':'')+'"><span class="tag '+(now?'pu':'mu')+'">'+(now?'You are here':past?'Done':'Next')+'</span><b>'+p[2]+'</b><span class="s">'+p[3]+'</span></div>'}).join('')+'</div>')
   +card('c4',head('flag','#f59bd0','Application steps',addBtn('checkAdd','+ Step'))+'<div style="margin-bottom:.5em;display:flex">'+seg('admF',[['all','All'],['oxford','Oxford'],['lse','LSE'],['harvard','Harvard']],flt)+'</div><div class="scroll"><div class="rows">'+list.map(c=>'<div style="display:flex;gap:.3em">'+chkRow({act:'check',id:c.id,src:c.src,t:c.t,done:c.done,sm:c.tg.map(x=>x==='planb'?'Plan B':x).join(', '),d:c.due?(c.est?'est. ':'')+fmtD(c.due,{day:'numeric',month:'short',year:'2-digit'}):''})+(c.src==='custom'?'<button class="xbtn" data-act="checkEdit" data-id="'+c.id+'" aria-label="Edit step" style="align-self:center">'+ico('pen')+'</button>':'')+'</div>').join('')+'</div></div>')
   +card('c4',head('target','#c8aef5','Test scores',seg('admTest',['TMUA','TARA','SAT'].map(x=>[x,x]),T))+'<div class="sp" style="justify-content:space-between;margin-bottom:.3em"><div class="big m">'+(best==null?'–':best)+'<span class="u">best · aim '+(tg||'')+'</span></div>'+btn('testAdd','Log','data-v="'+T+'"','sm','plus')+'</div>'+cb((w,h)=>lineChart({id:'ts',w,h,series:[{name:T,color:T==='SAT'?'#f59bd0':T==='TARA'?'#63d5f5':'#c8aef5',vals:ts.map(x=>x.score)}],labels:ts.map(x=>fmtD(x.date)),max:T==='SAT'?1600:9,min:T==='SAT'?800:0,target:tg,targetLabel:'aim '+tg,msg:'Log practice papers and real sittings',hatch:true,xEvery:Math.max(1,Math.ceil(ts.length/5))}))+(ts.length?'<div class="scroll" style="flex:none;max-height:5.6em;margin-top:.4em"><div class="rows">'+ts.slice().reverse().map(x=>'<button class="row" data-act="testEdit" data-id="'+x.id+'"><span class="tx"><b>'+fmtDY(x.date)+'</b><span>'+esc(x.notes||'Practice')+'</span></span><span class="rt">'+x.score+'/'+testMax(x)+'</span></button>').join('')+'</div></div>':''))
   +card('c4',head('pen','#7be3a6','Writing')+'<div class="scroll"><div class="rows">'+wrHtml+'</div></div>'));
}

/* ---------- LIFE ---------- */
function vLife(){
  const s=core.settings,t=today(),n14=lastN(14),sl=n14.map(k=>sleepHrs(dayOf(k)));
  const s7=avg(lastN(7).map(k=>sleepHrs(dayOf(k))).filter(x=>x!=null)),s30=avg(lastN(30).map(k=>sleepHrs(dayOf(k))).filter(x=>x!=null));
  const beds=lastN(30).map(k=>dayOf(k).bed).filter(Boolean).map(b=>{const[h,m]=b.split(':').map(Number);return((h<12?h+24:h)*60+m)});
  const sd=beds.length>2?Math.sqrt(avg(beds.map(x=>Math.pow(x-avg(beds),2)))):null;
  const dbt=sum(lastN(7).map(k=>{const h=sleepHrs(dayOf(k));return h==null?0:Math.max(0,s.sleepTarget-h)}));
  const bars=n14.map((k,i)=>({label:WD[(pd(k).getDay()+6)%7][0],v:sl[i]==null?0:r1(sl[i]),hl:k===t,color:sl[i]!=null&&sl[i]<s.sleepTarget-1?'#ffa76a':null,tip:fmtD(k,{weekday:'short',day:'numeric',month:'short'})+'\n'+(sl[i]==null?'Not logged':r1(sl[i])+'h')}));
  const n30=lastN(30),mood=n30.map(k=>dayOf(k).mood||null),en=n30.map(k=>dayOf(k).energy||null);
  const hcols=14,hd=lastN(hcols),gt='grid-template-columns:8.5em repeat('+hcols+',1fr) 5.2em';
  const hrow=core.habits.map(h=>{const c=hd.map(k=>(dayOf(k).habits||[]).includes(h.id)),pct=Math.round(c.filter(Boolean).length/hcols*100),stk=streak(k=>(dayOf(k).habits||[]).includes(h.id));
    return '<div class="hab" style="'+gt+'"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(h.name)+'</span>'+hd.map((k,i)=>'<button class="hc '+(c[i]?'on':'')+(k===t?' now':'')+'" data-act="habit" data-d="'+k+'" data-id="'+h.id+'" data-tip="'+fmtD(k,{weekday:'short',day:'numeric',month:'short'})+'" aria-label="'+esc(h.name)+' '+k+'"></button>').join('')+'<span class="sub" style="text-align:right;font-size:.9em">'+pct+'% · '+stk+'d</span></div>'}).join('');
  const notes=allDays().filter(([,d])=>d.note).reverse().slice(0,3),revs=core.reviews.slice().reverse().slice(0,2);
  const st=(v,u,l)=>'<div><div class="big m">'+v+'<span class="u">'+u+'</span></div><div class="lbl">'+l+'</div></div>';
  return page('minmax(0,1fr) minmax(0,1fr)',
   card('c7',head('moon','#f5d77a','Sleep',badge('14 nights','mu')+btn('checkin','Check-in','','sm','plus'))+'<div class="sp" style="gap:2em;margin-bottom:.3em">'+st(s7==null?'–':r1(s7),'h','7 night average')+st(s30==null?'–':r1(s30),'h','30 night average')+st(sd==null?'–':Math.round(sd),'min','Bedtime spread')+st(r1(dbt),'h','Sleep debt, 7 days')+'</div>'+cb((w,h)=>barChart({id:'sl',w,h,items:bars,max:12,target:s.sleepTarget,targetLabel:s.sleepTarget+'h target',fmt:v=>v+'h'})))
   +card('c5',head('heart','#f59bd0','Mood and energy',badge('30 days','mu'))+cb((w,h)=>lineChart({id:'me',w,h,series:[{name:'Mood',color:'#f59bd0',vals:mood},{name:'Energy',color:'#63d5f5',vals:en}],labels:n30.map(k=>fmtD(k)),xEvery:6,max:5,ticks:5,min:0,msg:'Log mood and energy in a check-in'}))+'<div class="legend"><span><i style="background:#f59bd0"></i>Mood</span><span><i style="background:#63d5f5"></i>Energy</span></div>')
   +card('c6',head('repeat','#7be3a6','Habits',btn('habitEdit','Edit','','ghost sm'))+'<div class="scroll"><div style="display:grid;gap:.55em"><div class="hab" style="'+gt+';color:var(--dim);font-size:.72em"><span></span>'+hd.map(k=>'<span style="text-align:center">'+WD[(pd(k).getDay()+6)%7][0]+'</span>').join('')+'<span style="text-align:right">rate · streak</span></div>'+hrow+'</div></div>')
   +card('c3',head('target','#c8aef5','Open goals',btn('goalAdd','+','','ghost sm'))+'<div class="scroll">'+goalRows(core.goals,8)+'</div>')
   +card('c3',head('pen','#ffa76a','Notes and reviews',btn('review','Review','','ghost sm'))+'<div class="scroll">'+((notes.length||revs.length)?'<div class="rows">'+revs.map(r=>'<div class="row" style="display:block;font-size:.84em"><div class="sub" style="font-size:.85em">Review, week of '+fmtD(r.week)+'</div><div><b style="font-weight:500">Wins</b> '+esc(r.wins)+'</div><div><b style="font-weight:500">Fix</b> '+esc(r.fix)+'</div><div><b style="font-weight:500">Focus</b> '+esc(r.focus)+'</div></div>').join('')+notes.map(([k,d])=>'<div class="row" style="display:block;font-size:.84em"><div class="sub" style="font-size:.85em">'+fmtD(k,{weekday:'short',day:'numeric',month:'short'})+'</div><div>'+esc(d.note)+'</div></div>').join('')+'</div>':empty('Add a note in a check-in, or do a weekly review on Sunday.'))+'</div>'));
}

/* ---------- PLANS ---------- */
const PLAN_LINKS={road:'https://claude.ai/artifact/C2BMQa5agXJzJLSFsfLtc4',rev:'https://claude.ai/artifact/MUsPQqCP9CNj97RbGYdYZ4',sup:'https://claude.ai/artifact/ThVbCbGQPuKKRN2W1ZkHfJ',planb:'https://claude.ai/artifact/XE65MFmyuBnrPobj6fF4Ev'};
function vPlans(){
  const sub=ui.plan,tabs=[['road','Road to 2028'],['rev','GCSE revision'],['sup','Supercurriculars'],['planb','Plan B']];
  const bar='<div class="bar-top"><div><h1>Plans</h1><p>The four plans, with progress you can tick off</p></div><div class="sp">'+seg('planSub',tabs,sub)+'</div></div>';
  return page('auto minmax(0,1fr)',bar+({road:pRoad,rev:pRev,sup:pSup,planb:pPlanB}[sub]||pRoad)());
}
function pRoad(){
  const t=today(),tm=new Date(t+'T12:00:00').getTime();
  let ph=ROAD_PHASES[0];for(let i=0;i<ROAD_PHASES.length;i++){const a=new Date(ROAD_PHASES[i][0]+'T12:00:00').getTime(),b=new Date(ROAD_PHASES[i][1]+'T12:00:00').getTime();if(tm>=a&&tm<=b){ph=ROAD_PHASES[i];break}if(tm>b)ph=ROAD_PHASES[Math.min(i+1,ROAD_PHASES.length-1)]}
  const done=ROAD.filter(r=>core.road[r[0]]).length,pct=Math.round(done/ROAD.length*100);
  let list=ROAD.filter(r=>(ui.roadF==='all'||r[2]===ui.roadF)&&!(ui.roadHide&&core.road[r[0]])).sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0);
  let out='',cur='';
  list.forEach(r=>{const over=daysTo(r[1])<0&&!core.road[r[0]],key=over?'overdue':r[1].slice(0,7);if(key!==cur){cur=key;out+='<div class="sub" style="padding:.7em 0 .25em;text-transform:uppercase;letter-spacing:.08em;font-size:.72em;'+(over?'color:var(--rd)':'')+'">'+(over?'Overdue':pd(key+'-01').toLocaleDateString('en-GB',{month:'long',year:'numeric'}))+'</div>'}
    const n=daysTo(r[1]);out+=chkRow({act:'roadCheck',id:r[0],t:r[3],done:!!core.road[r[0]],sm:'<span class="pill-ic" style="background:'+TRACKS[r[2]][1]+';width:.55em;height:.55em;margin-right:.35em"></span>'+TRACKS[r[2]][0]+(r[5]==='hard'?' · fixed deadline':r[5]==='proj'?' · projected date':'')+(r[4]?' · '+esc(r[4]):''),d:fmtD(r[1],{day:'numeric',month:'short',year:'2-digit'})+'<br>'+(core.road[r[0]]?'done':n<0?(-n)+'d late':n+'d')});
  });
  return card('c4',head('map','#ffa76a','You are here',badge(pct+'% of steps done','pu'))+'<div style="font-size:1.25em;font-weight:500;letter-spacing:-.02em">'+esc(ph[2])+'</div><div class="sub" style="margin:.2em 0">'+fmtD(ph[0],{day:'numeric',month:'short',year:'numeric'})+' to '+fmtD(ph[1],{day:'numeric',month:'short',year:'numeric'})+'</div><p style="margin:.3em 0;font-size:.86em;color:#cfcfd8">'+esc(ph[3])+'</p><p style="margin:.2em 0 .5em;font-size:.82em;color:var(--mute)">'+esc(ph[4])+'</p>'+cb((w,h)=>weeksSvg(w,h))+'<div class="legend"><span><i style="background:#c8aef5"></i>GCSE year</span><span><i style="background:#7be3a6"></i>Summer</span><span><i style="background:#f5d77a"></i>Year 12</span><span><i style="background:#f59bd0"></i>Application</span></div>')
   +card('c8',head('list','#ffa76a','Timeline','<select data-change="roadF" style="background:#101013;color:#fff;border:1px solid var(--line);padding:.4em .8em;border-radius:999px;font-size:.82em"><option value="all">All tracks</option>'+Object.keys(TRACKS).map(k=>'<option value="'+k+'"'+(ui.roadF===k?' selected':'')+'>'+TRACKS[k][0]+'</option>').join('')+'</select><div class="seg"><button data-act="roadHide" class="'+(ui.roadHide?'on':'')+'">Hide done</button></div>')+'<div class="scroll"><div class="rows">'+(out||empty('Nothing here.'))+'</div></div>');
}
function pRev(){
  const t=today();
  return card('c5',head('clock','#c8aef5','Plan and weekly hours')+'<div class="scroll plan"><p><b>Where he is:</b> working at grades 7 to 8 in 10 GCSEs after the mocks ending 8 Dec 2026. <b>Target:</b> 9 in every subject, aiming for near full marks. All papers assumed Higher tier.</p><p><b>How it gets from 7s to 9s:</b> finish all content by mid-February, then switch almost entirely to exam questions, track every mistake in an error log per subject, and build hours up gradually.</p><h4>Hours by period</h4><table><tr><th>Period</th><th>Hours a week</th></tr>'+REV_PERIODS.map(p=>{const now=t>=p[1]&&t<=p[2];return '<tr class="'+(now?'now':'')+'"><td><b>'+p[0]+'</b>'+fmtD(p[1])+' to '+fmtD(p[2])+'<br><span style="color:var(--mute)">'+p[4]+'</span></td><td class="num">'+(p[3]?'About '+p[3]:'Varies')+'</td></tr>'}).join('')+'</table><h4>Routine</h4><ul>'+ROUTINE.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>')
   +card('c7',head('target','#c8aef5','Phases and how to get a 9')+'<div class="scroll plan"><table>'+REV_PHASES.map(p=>'<tr><td style="width:9em"><b>'+p[0]+'</b>'+p[1]+'</td><td>'+esc(p[2])+'</td></tr>').join('')+'</table><h4>What separates a 9 from a 7 or 8</h4><table><tr><th>Subject</th><th>The gap</th><th>What to do</th></tr>'+NINE.map(n=>'<tr><td style="width:9em"><b>'+esc(n[0])+'</b></td><td>'+esc(n[1])+'</td><td>'+esc(n[2])+'</td></tr>').join('')+'</table><p style="color:var(--mute)">The exam timetable and countdown are on the Academics tab. Revision hours there follow this plan\'s weekly targets.</p></div>');
}
function pSup(){
  const L=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
  return card('c4',head('star','#f5d77a','The story and what counts')+'<div class="scroll plan"><p>Build one coherent story: <b>an economist who builds things</b>. Depth in economics (reading, essays, one research project) plus Pythe as proof you can apply ideas. Nothing here should cost a 9.</p><h4>What each university rewards</h4><table>'+WHAT_UNI.map(u=>'<tr><td style="width:6em"><b>'+u[0]+'</b></td><td>'+esc(u[1])+' <span style="color:var(--mute)">'+esc(u[2])+'</span></td></tr>').join('')+'</table><h4>Top 1% playbook</h4><table>'+PLAYBOOK.map(u=>'<tr><td style="width:8em"><b>'+esc(u[0])+'</b></td><td>'+esc(u[1])+'</td></tr>').join('')+'</table></div>')
   +card('c4',head('pen','#f59bd0','Essays and tests')+'<div class="scroll plan"><h4>Essay competitions</h4><table>'+ESSAYS.map(u=>'<tr><td style="width:7.5em"><b>'+esc(u[0])+'</b>'+esc(u[1])+'</td><td>'+esc(u[2])+'</td></tr>').join('')+'</table><p>Pick one theme (AI, productivity, labour markets), use real data with one chart, take the strongest counter-argument seriously, and write every word yourself. Enter in 2027 for practice and 2028 for real.</p><h4>Admissions tests</h4><table>'+TESTS_INFO.map(u=>'<tr><td style="width:6em"><b>'+u[0]+'</b>'+u[1]+'</td><td>'+esc(u[2])+'</td></tr>').join('')+'</table></div>')
   +card('c4',head('bulb','#63d5f5','Research and Pythe')+'<div class="scroll plan"><h4>Research project ideas (pick one)</h4><table>'+RESEARCH.map(u=>'<tr><td>'+esc(u[0])+'<br><span style="color:var(--mute)">Data: '+esc(u[1])+'</span></td></tr>').join('')+'</table><p>Start in summer 2027, publish by Feb 2028 on SSRN or a personal site, 3,000 to 4,000 words. It can double as an EPQ.</p><h4>By October 2028, be able to state</h4>'+L(['A real user number with retention, honestly measured','One decision you made from data (pivot, price change, dropped feature)','Your own role, separate from your co-founder','One external validation: pilot customer, competition or press','One written reflection linking Pythe to economics'])+'<h4>Framing</h4><p>UCAS statement: one or two sentences, an economics question Pythe raised. Common App: 150 characters, role plus numbers. Harvard essays: a story about learning, not a success list.</p></div>');
}
function pPlanB(){
  return card('c7',head('bank','#7be3a6','Ranked shortlist')+'<div class="scroll"><div class="rows">'+APPS.map((a,i)=>'<div class="row" style="align-items:flex-start"><span class="ic2" style="background:'+COLORS[i%COLORS.length]+'">'+(i+1)+'</span><span class="tx"><b style="white-space:normal">'+esc(a[0])+' <span style="color:var(--mute);font-weight:400">'+esc(a[1])+'</span></b><span style="display:block">'+esc(a[2])+' · '+esc(a[3])+'</span><span style="display:block;color:#cfcfd8">'+esc(a[5])+'</span></span><span class="rt" style="height:auto;padding:.4em .6em;font-size:.8em;text-align:center">'+esc(a[4])+'</span></div>').join('')+'</div><p class="sub" style="margin:.6em 0 0">* Goldman figure is a third-party estimate. Check each employer page in summer 2028 because windows change every year.</p></div>')
   +card('c5',head('shield','#7be3a6','How it fits with Plan A')+'<div class="scroll plan"><ul>'+APP_FAQ.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><h4>Timeline</h4><table><tr><td><b>Now to Jun 2027</b></td><td>GCSE Maths 7+ (J.P. Morgan needs 6). Choose A-levels incl. Maths.</td></tr><tr><td><b>Year 12</b></td><td>Insight weeks and work experience at the banks and Bank of England.</td></tr><tr><td><b>Summer 2028</b></td><td>Register interest, draft motivation answers.</td></tr><tr><td><b>Sep to Dec 2028</b></td><td>Submit 2 to 3 applications. Online tests and video interviews.</td></tr><tr><td><b>Jan to Mar 2029</b></td><td>Assessment centres. Oxford decision in January.</td></tr><tr><td><b>Spring 2029</b></td><td>Compare offers by your UCAS reply date and Harvard\'s 1 May.</td></tr></table></div>');
}

/* ---------- render + boot ---------- */
const VIEWS={muse:vMuse,today:vToday,overview:vOverview,academics:vAcademics,gym:vGym,growth:vGrowth,admissions:vAdmissions,life:vLife,plans:vPlans};
function render(){
  const v=$('#view');
  $$('.tab').forEach(t=>{if(t.dataset.v===ui.tab)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')});
  if(!loaded){v.innerHTML='<div class="load"><div style="text-align:center"><div class="spin"></div>Loading your dashboard</div></div>';return}
  CBS={};cbN=0;
  v.innerHTML=VIEWS[ui.tab]();
  const n=$('#who');if(n)n.textContent=core.settings.name;const av=$('#av');if(av)av.textContent=(core.settings.name||'D')[0].toUpperCase();
  mountCharts();
}
function route(){const h=location.hash.slice(1);ui.tab=VIEWS[h]?h:'today';render()}
window.addEventListener('hashchange',route);
document.addEventListener('DOMContentLoaded',()=>{
  $('#tabs').innerHTML=TABS.map(t=>'<button class="tab" data-act="tab" data-v="'+t[0]+'" style="--c:'+t[3]+'">'+ico(t[2])+t[1]+'</button>').join('');
  loadLocal();route();initDb().then(()=>museSync());setInterval(museSync,180000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)museSync()});
});

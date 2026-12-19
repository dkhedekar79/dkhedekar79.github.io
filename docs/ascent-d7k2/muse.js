'use strict';
/* ---------- MUSE: shared file that the Muse agent writes and the dash reads ---------- */
const MUSE={feed:[],updated:'',status:'idle',applied:0,pending:0,msg:''};
const MUSE_REPO='dkhedekar79/dkhedekar79.github.io',MUSE_FILE='docs/ascent-d7k2/muse.json';
function museSubject(n){const q=String(n||'').toLowerCase();const s=core.subjects.find(x=>x.name.toLowerCase()===q)||core.subjects.find(x=>q&&x.name.toLowerCase().indexOf(q)>=0);return s?s.id:'other'}
function museApply(o){
  const d=o.date||today(),num=x=>x==null||x===''?null:+x;
  switch(o.op){
    case'revision':{const e=editDay(d);(e.study||(e.study=[])).push({id:uid(),sub:museSubject(o.subject),min:+o.min||0,type:o.type||'Revision'});persist(mkey(d));return'Logged '+(+o.min||0)+' min of '+(o.subject||'revision')}
    case'workout':{const w={id:uid(),date:d,name:o.name||(o.type||'Workout'),type:o.type||'Push',dur:+o.dur||60,rpe:+o.rpe||7,notes:o.notes||'',ex:(o.exercises||[]).map(x=>({n:x.name,sets:(x.sets||[]).map(s=>({w:String(s[0]),r:String(s[1])}))}))};getMonth(d).workouts.push(w);persist(mkey(d));return'Logged workout: '+w.name}
    case'mock':{const s=core.subjects.find(x=>x.id===museSubject(o.subject));if(!s)return'';s.mocks.push({id:uid(),date:d,label:o.label||'Mock',grade:num(o.grade),pct:num(o.pct)});persist('core');return'Logged '+s.name+' result'}
    case'bodyweight':{const e=core.bodyweight.find(x=>x.date===d);if(e)e.kg=+o.kg;else core.bodyweight.push({date:d,kg:+o.kg});persist('core');return'Logged weight '+o.kg+' kg'}
    case'habit':{const h=core.habits.find(x=>x.name.toLowerCase()===String(o.habit||'').toLowerCase());if(!h)return'';const e=editDay(d),a=e.habits||(e.habits=[]);if(a.indexOf(h.id)<0)a.push(h.id);persist(mkey(d));return'Ticked: '+h.name}
    case'road':{if(!ROAD.some(r=>r[0]===o.id))return'';core.road[o.id]=o.done!==false;persist('core');return'Marked plan step '+(o.done!==false?'done':'not done')}
    case'checkin':{const e=editDay(d);['bed','wake','note'].forEach(k=>{if(o[k])e[k]=o[k]});['mood','energy','q','read','pythe'].forEach(k=>{if(o[k]!=null&&o[k]!=='')e[k]=+o[k]});persist(mkey(d));return'Added check-in for '+fmtD(d)}
    case'metric':{core.pythe.metrics.push({id:uid(),date:d,users:+o.users||0,revenue:+o.revenue||0});persist('core');return'Logged Pythe numbers'}
    case'goal':{const g=core.goals.find(x=>x.title.toLowerCase()===String(o.title||'').toLowerCase());if(!g)return'';g.progress=clamp(+o.progress||0,0,100);if(g.progress>=100)g.done=true;persist('core');return'Updated goal: '+g.title}
  }
  return'';
}
async function museSync(manual){
  if(location.protocol!=='https:'&&location.protocol!=='http:'){MUSE.status='none';return}
  try{
    const r=await fetch('muse.json?t='+Date.now(),{cache:'no-store'});
    if(!r.ok){MUSE.status='none';MUSE.msg='';if(manual)render();return}
    const j=await r.json(),ops=Array.isArray(j.ops)?j.ops:[];
    core.muse=core.muse||{applied:[]};const done=new Set(core.muse.applied),fresh=ops.filter(o=>o&&o.id&&!done.has(o.id));
    let n=0;
    if(fresh.length&&loaded){
      if(demo)exitDemo();
      fresh.forEach(o=>{let t='';try{t=museApply(o)}catch(e){}done.add(o.id);if(t)n++});
      core.muse.applied=Array.from(done).slice(-600);persist('core');
    }
    MUSE.feed=(Array.isArray(j.feed)?j.feed:[]).slice().sort((a,b)=>String(b.at)<String(a.at)?-1:1).slice(0,40);
    MUSE.updated=j.updated||'';MUSE.status='ok';MUSE.applied=(MUSE.applied||0)+n;MUSE.msg=n?n+' new update'+(n>1?'s':'')+' added':'';
    if(manual||n)render();else if(ui.tab==='muse')render();
  }catch(e){MUSE.status='error';if(manual)render()}
}
function copyText(t,done){
  const ok=()=>done&&done(true),fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let r=false;try{r=document.execCommand('copy')}catch(e){}a.remove();done&&done(r)};
  try{navigator.clipboard.writeText(t).then(ok,fb)}catch(e){fb()}
}
function museSetup(){
  const subs=core.subjects.map(s=>s.name).join(', '),hab=core.habits.map(h=>h.name).join(' | ');
  return 'You are Muse, my assistant for Daiwik\'s study dashboard ("Ascent").\n\nThe dashboard is a static website in the GitHub repo '+MUSE_REPO+', folder docs/ascent-d7k2/. You talk to it by editing ONE file: '+MUSE_FILE+'. The dashboard re-reads that file whenever it is opened and every few minutes. Never edit any other file in that folder.\n\nFILE FORMAT (valid JSON, keep every existing entry, never reuse an id):\n{\n "version": 1,\n "updated": "2026-12-19T10:30:00Z",\n "feed": [ {"id":"f1","at":"2026-12-19T10:30:00Z","kind":"done","text":"Booked the maths tutor for Tuesday"} ],\n "ops": [ {"id":"o1","op":"revision","date":"2026-12-19","subject":"Maths","min":60,"type":"Past paper"} ]\n}\n\n"feed" is what Daiwik reads in the dashboard\'s Muse page. kind is "done", "note" or "alert". Keep text to one plain sentence.\n"ops" change the dashboard numbers. Each op needs a unique id (never reuse one) and is applied once. Supported ops:\n- revision: date, subject, min, type\n- workout: date, name, type (Push/Pull/Legs/Chest & Back/Shoulders & Arms/Cardio/Sport), dur, exercises:[{"name":"Bench Press","sets":[[60,8],[60,8]]}]  (sets are [kg, reps])\n- mock: date, subject, label, grade, pct\n- bodyweight: date, kg\n- habit: date, habit (exact name)\n- road: id (a Road to 2028 step id), done true/false\n- checkin: date, bed, wake, mood 1-5, energy 1-5, note, read (minutes), pythe (minutes)\n- metric: date, users, revenue (Pythe numbers)\n- goal: title (exact), progress 0-100\n\nRULES: add entries at the end, keep the file under 300 ops by deleting only the oldest ones, commit with a clear message, and only log things I have actually told you or that you have really done. Subjects are: '+subs+'. Habits are: '+hab+'.\n\nWhenever I tell you I did something (revision, a workout, a result) or you finish a task for me, record it in the file as above.';
}
function vMuse(){
  const st=MUSE.status,pill=st==='ok'?'<span class="badge">Connected</span>':st==='error'?'<span class="badge dn">Could not read file</span>':st==='none'?'<span class="badge mu">Not set up yet</span>':'<span class="badge mu">Checking</span>';
  const bar='<div class="bar-top"><div><h1>Muse</h1><p>Updates Muse has added to your dashboard</p></div><div class="sp">'+pill+(MUSE.msg?'<span class="badge pu">'+MUSE.msg+'</span>':'')+btn('museSync','Check now','','ghost sm','repeat')+'</div></div>';
  const feed=MUSE.feed.length?'<div class="rows">'+MUSE.feed.map(f=>{const k=f.kind==='alert'?['bolt','#ffa76a']:f.kind==='note'?['pen','#a9b8ff']:['check','#7be3a6'];let t='';try{t=new Date(f.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){}return '<div class="row" style="cursor:default"><span class="ic2" style="background:'+k[1]+'">'+ico(k[0])+'</span><span class="tx"><b style="white-space:normal">'+esc(f.text)+'</b><span>'+esc(t)+'</span></span></div>'}).join('')+'</div>':empty(st==='ok'?'Muse has not added anything yet.':'Nothing yet. Set up Muse with the message on the right and its updates will show here.');
  return page('auto minmax(0,1fr)',bar
   +card('c8',head('pulse','#7be3a6','From Muse',MUSE.updated?'<span class="sub" style="font-size:.78em">Updated '+esc(new Date(MUSE.updated).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))+'</span>':'')+'<div class="scroll">'+feed+'</div>')
   +card('c4',head('gear','#a9b8ff','Set up Muse')+'<div class="scroll"><ol class="sub" style="margin:0 0 .8em;padding-left:1.2em;line-height:1.5"><li>Give Muse access to the GitHub repo <b style="color:#fff;font-weight:500">'+MUSE_REPO+'</b>.</li><li>Copy the setup message and paste it into Muse once.</li><li>Tell Muse what you did, or what it should log. It shows here and updates your charts.</li></ol><button class="btn sm" data-act="museSetup">Copy setup message</button><div class="sub" id="museok2" style="margin-top:.5em;font-size:.8em"></div><p class="sub" style="font-size:.76em;margin-top:.8em">This works on the GitHub Pages copy of the dashboard. The private artifact link does not read this file.</p></div>'));
}

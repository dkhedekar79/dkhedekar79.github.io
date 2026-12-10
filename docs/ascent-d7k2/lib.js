'use strict';
/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dkey(new Date());
const pd=k=>{const p=k.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const addDays=(k,n)=>{const d=pd(k);d.setDate(d.getDate()+n);return dkey(d)};
const diffDays=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const fmtD=(k,o)=>k?pd(k).toLocaleDateString('en-GB',o||{day:'numeric',month:'short'}):'';
const fmtDY=k=>k?pd(k).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'TBA';
const r1=v=>Math.round(v*10)/10;
const sum=a=>a.reduce((s,x)=>s+(+x||0),0);
const avg=a=>a.length?sum(a)/a.length:null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmtInt=n=>Math.round(n).toLocaleString('en-GB');
const weekStart=k=>{const d=pd(k);d.setDate(d.getDate()-((d.getDay()+6)%7));return dkey(d)};
const lastN=(n,end)=>{end=end||today();return Array.from({length:n},(_,i)=>addDays(end,-(n-1-i)))};
const daysTo=k=>diffDays(today(),k);
const dueLabel=k=>{if(!k)return 'TBA';const d=daysTo(k);return d<0?'Passed':d===0?'Today':d+'d'};
const COLORS=['#c8aef5','#f5d77a','#7be3a6','#63d5f5','#f59bd0','#ffa76a','#8fa6ff','#d6e87a','#b6f0ff','#ffc2e0'];
const niceMax=v=>{if(v<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(v)));const n=v/p;return(n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p};
const hm=min=>{min=Math.round(min);const h=Math.floor(min/60),m=min%60;return h?h+'h'+(m?' '+m+'m':''):m+'m'};
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let FS=1;const S=n=>n*FS;
const calcFS=()=>{FS=(parseFloat(getComputedStyle(document.documentElement).fontSize)||15)/15};

/* ---------- icons ---------- */
const IC={
grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
cap:'<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
dumb:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
rocket:'<path d="M12 15l-3-3a22 22 0 0 1 2-4 13 13 0 0 1 11-6c0 3-1 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1 5 0 5 0M12 15v5s3-.6 4-2c1-1.6 0-5 0-5"/><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2"/>',
flag:'<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
map:'<path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z"/><path d="M8 2v16M16 6v16"/>',
calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
flame:'<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/>',
target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
trend:'<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
check:'<path d="M20 6 9 17l-5-5"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
bolt:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
bank:'<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7z"/>',
star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
bulb:'<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
pulse:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
left:'<path d="m15 18-6-6 6-6"/>',
right:'<path d="m9 18 6-6-6-6"/>',
globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',
x:'<path d="M18 6 6 18M6 6l12 12"/>',
award:'<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5 17 22l-5-3-5 3 1.5-8.5"/>',
dollar:'<path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
repeat:'<path d="m17 1 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'
};
const ico=(n,cls)=>'<svg class="ic '+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>';

/* ---------- tooltip ---------- */
const tipEl=document.createElement('div');tipEl.id='tip';document.body.appendChild(tipEl);
document.addEventListener('mousemove',e=>{
  const t=e.target.closest&&e.target.closest('[data-tip]');
  if(!t){tipEl.style.opacity=0;return}
  tipEl.textContent=t.getAttribute('data-tip');tipEl.style.opacity=1;
  const w=tipEl.offsetWidth,h=tipEl.offsetHeight;
  tipEl.style.left=Math.max(8,Math.min(e.clientX+14,innerWidth-w-8))+'px';
  tipEl.style.top=Math.max(8,Math.min(e.clientY+16,innerHeight-h-8))+'px';
});
document.addEventListener('mouseleave',()=>{tipEl.style.opacity=0});

/* ---------- sized chart boxes: charts are drawn to the exact pixel size of their container ---------- */
let CBS={},cbN=0;
const cb=(fn,cls)=>{const id='c'+(++cbN);CBS[id]=fn;return'<div class="cb '+(cls||'')+'" data-cb="'+id+'"></div>'};
function mountCharts(){
  calcFS();
  $$('.cb').forEach(el=>{
    const fn=CBS[el.dataset.cb];if(!fn)return;
    const w=Math.floor(el.clientWidth),h=Math.floor(el.clientHeight);
    if(w<40||h<40)return;
    try{el.innerHTML=fn(w,h)}catch(e){el.innerHTML=''}
  });
}
let rzT=null;window.addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(mountCharts,120)});

/* ---------- charts (SVG strings) ---------- */
function smoothPath(p){
  if(!p.length)return'';
  if(p.length<2)return'M'+p[0][0]+','+p[0][1];
  const n=p.length,dx=[],m=[],t=[];
  for(let i=0;i<n-1;i++){dx[i]=p[i+1][0]-p[i][0];m[i]=(p[i+1][1]-p[i][1])/(dx[i]||1)}
  t[0]=m[0];t[n-1]=m[n-2];
  for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:(m[i-1]+m[i])/2;
  for(let i=0;i<n-1;i++){if(m[i]===0){t[i]=0;t[i+1]=0}else{const a=t[i]/m[i],b=t[i+1]/m[i],s=a*a+b*b;if(s>9){const k=3/Math.sqrt(s);t[i]=k*a*m[i];t[i+1]=k*b*m[i]}}}
  let d='M'+p[0][0]+','+p[0][1];
  for(let i=0;i<n-1;i++){const h=dx[i]/3;d+=' C'+(p[i][0]+h)+','+(p[i][1]+t[i]*h)+' '+(p[i+1][0]-h)+','+(p[i+1][1]-t[i+1]*h)+' '+p[i+1][0]+','+p[i+1][1]}
  return d;
}
const T_=(x,y,t,a,sz,cls,extra)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'start')+'" font-size="'+sz+'" class="'+(cls||'ax')+'" '+(extra||'')+'>'+esc(t)+'</text>';
function lineChart(o){
  const{series,labels,w,h,ticks=4,fmt=v=>v,xEvery=1,target,min=0,hatch=false,msg,id}=o;
  const L=S(38),R=S(14),T=S(12),B=S(26),iw=w-L-R,ih=h-T-B,n=labels.length;
  const all=series.flatMap(s=>s.vals.filter(v=>v!=null));
  const mx=o.max!=null?o.max:niceMax(Math.max(0,...all,target||0));
  const X=i=>L+(n<=1?iw/2:i*iw/(n-1)),Y=v=>T+ih-((v-min)/((mx-min)||1))*ih;
  let s='<svg class="chart" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img"><defs>';
  series.forEach((se,i)=>{s+='<linearGradient id="lg'+i+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+se.color+'" stop-opacity=".34"/><stop offset="1" stop-color="'+se.color+'" stop-opacity="0"/></linearGradient>'});
  s+='<pattern id="ht'+id+'" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(60)"><line x1="0" y1="0" x2="0" y2="4" stroke="#c8aef5" stroke-opacity=".5" stroke-width="1.4"/></pattern></defs>';
  for(let i=0;i<=ticks;i++){const v=min+(mx-min)*i/ticks,y=Y(v);s+='<line x1="'+L+'" x2="'+(w-R)+'" y1="'+y+'" y2="'+y+'" class="grid"/>'+T_(L-S(9),y+S(4),fmt(r1(v)),'end',S(11))}
  labels.forEach((lb,i)=>{if(i%xEvery===0)s+=T_(X(i),h-S(6),lb,'middle',S(11))});
  if(target!=null)s+='<line x1="'+L+'" x2="'+(w-R)+'" y1="'+Y(target)+'" y2="'+Y(target)+'" class="tgt"/>'+T_(w-R,Y(target)-S(6),o.targetLabel||'target','end',S(11),'tgtx');
  if(!all.length)s+=T_(w/2,h/2,msg||'Nothing logged yet','middle',S(13));
  series.forEach((se,si)=>{
    const pts=[];se.vals.forEach((v,i)=>{if(v!=null)pts.push([X(i),Y(v)])});
    if(!pts.length)return;
    const path=smoothPath(pts),base=Y(min);
    if(pts.length>1){const area=path+' L'+pts[pts.length-1][0]+','+base+' L'+pts[0][0]+','+base+' Z';s+='<path d="'+area+'" fill="url(#lg'+si+id+')"/>';if(hatch&&si===0)s+='<path d="'+area+'" fill="url(#ht'+id+')" opacity=".5"/>'}
    s+='<path d="'+path+'" fill="none" stroke="'+se.color+'" stroke-width="'+S(2.4)+'" stroke-linecap="round"/>';
    const lp=pts[pts.length-1];
    s+='<circle cx="'+lp[0]+'" cy="'+lp[1]+'" r="'+S(9)+'" fill="'+se.color+'" opacity=".16"/><circle cx="'+lp[0]+'" cy="'+lp[1]+'" r="'+S(4.5)+'" fill="#0b0b0d" stroke="'+se.color+'" stroke-width="'+S(2.4)+'"/>';
  });
  const cw=n<=1?iw:iw/(n-1);
  for(let i=0;i<n;i++){
    const tip=labels[i]+'\n'+series.map(se=>se.name+': '+(se.vals[i]==null?'–':fmt(r1(se.vals[i])))).join('\n');
    s+='<g class="col" data-tip="'+esc(tip)+'"><rect class="hit" x="'+(X(i)-cw/2)+'" y="'+T+'" width="'+cw+'" height="'+ih+'"/><line class="vl" x1="'+X(i)+'" x2="'+X(i)+'" y1="'+T+'" y2="'+(T+ih)+'"/>';
    series.forEach(se=>{if(se.vals[i]!=null)s+='<circle class="dot" cx="'+X(i)+'" cy="'+Y(se.vals[i])+'" r="'+S(4.5)+'" fill="'+se.color+'"/>'});
    s+='</g>';
  }
  return s+'</svg>';
}
function barChart(o){
  const{items,w,h,color='#c8aef5',hlColor='#f5d77a',fmt=v=>v,target,id=''}=o;
  const T=S(32),B=S(24),ih=h-T-B,n=items.length,bw=w/n,barW=Math.min(bw*.72,S(70));
  const mx=o.max!=null?o.max:niceMax(Math.max(...items.map(i=>i.v),target||0,1));
  let s='<svg class="chart" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img"><defs><pattern id="hb'+id+'" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(55)"><line x1="0" y1="0" x2="0" y2="5" stroke="#3a3a42" stroke-width="1.5"/></pattern></defs>';
  items.forEach((it,i)=>{
    const x=i*bw+(bw-barW)/2,fh=clamp(it.v/mx,0,1)*ih,rx=Math.min(S(14),barW/2),col=it.color||(it.hl?hlColor:color);
    s+='<g class="barg" data-tip="'+esc(it.tip||(it.label+': '+fmt(it.v)))+'"><rect x="'+x+'" y="'+T+'" width="'+barW+'" height="'+ih+'" rx="'+rx+'" fill="#1d1d22"/><rect x="'+x+'" y="'+(T+ih*.55)+'" width="'+barW+'" height="'+ih*.45+'" rx="'+rx+'" fill="url(#hb'+id+')" opacity=".7"/>';
    if(it.v>0)s+='<rect class="fillb" x="'+x+'" y="'+(T+ih-fh)+'" width="'+barW+'" height="'+fh+'" rx="'+rx+'" fill="'+col+'"/>';
    if(it.v>0&&(it.hl||o.badgeAll)){const bh=S(22),bwid=S(42),by=Math.max(2,T+ih-fh-bh-S(6));s+='<rect x="'+(x+barW/2-bwid/2)+'" y="'+by+'" width="'+bwid+'" height="'+bh+'" rx="'+bh/2+'" fill="#fff"/>'+T_(x+barW/2,by+bh*.7,fmt(it.v),'middle',S(12),'','font-weight="600" fill="#0b0b0d"')}
    s+=T_(x+barW/2,h-S(6),it.label,'middle',S(11))+'</g>';
  });
  if(target!=null){const y=T+ih-clamp(target/mx,0,1)*ih;s+='<line x1="0" x2="'+w+'" y1="'+y+'" y2="'+y+'" class="tgt"/>'+T_(w-2,y-S(5),o.targetLabel||'target','end',S(11),'tgtx')}
  return s+'</svg>';
}
function ring(pct,o){
  o=o||{};const size=o.size||96,sw=o.sw||10,r=(size-sw)/2,c=2*Math.PI*r,p=clamp(pct,0,100)/100,col=o.color||'#c8aef5';
  return '<svg viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'" role="img" aria-label="'+esc(o.aria||'progress')+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="#26262c" stroke-width="'+sw+'"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-dasharray="'+c*p+' '+c+'" transform="rotate(-90 '+size/2+' '+size/2+')"/><text x="50%" y="'+(o.sub?'47%':'53%')+'" text-anchor="middle" fill="#f4f4f6" font-size="'+(o.fs||size*.24)+'" font-weight="500" font-family="Outfit,sans-serif">'+esc(o.text!=null?o.text:Math.round(pct)+'%')+'</text>'+(o.sub?'<text x="50%" y="66%" text-anchor="middle" fill="#9494a0" font-size="'+size*.11+'" font-family="Outfit,sans-serif">'+esc(o.sub)+'</text>':'')+'</svg>';
}
function sparkline(vals,color,w,h){
  w=w||Math.round(S(96));h=h||Math.round(S(34));const v=vals.filter(x=>x!=null);
  if(v.length<2)return '<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><line x1="0" x2="'+w+'" y1="'+(h-4)+'" y2="'+(h-4)+'" stroke="#2a2a31" stroke-dasharray="3 4"/></svg>';
  const mx=Math.max(...v),mn=Math.min(...v),sp=(mx-mn)||1,pts=v.map((x,i)=>[2+i*(w-6)/(v.length-1),h-4-((x-mn)/sp)*(h-10)]),lp=pts[pts.length-1];
  return '<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-hidden="true"><path d="'+smoothPath(pts)+'" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round"/><circle cx="'+lp[0]+'" cy="'+lp[1]+'" r="3.2" fill="'+color+'"/></svg>';
}
function bubbles(items,fmt,w,h){
  fmt=fmt||hm;
  const live=items.filter(i=>i.v>0).sort((a,b)=>b.v-a.v).slice(0,4);
  const open='<svg class="chart" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img">';
  if(!live.length)return open+T_(w/2,h/2,'Nothing logged yet','middle',S(13))+'</svg>';
  const mx=live[0].v,tot=sum(items.map(i=>i.v))||1,R=Math.min(h*.4,w*.26),anchors=[[.3,.56],[.58,.26],[.66,.7],[.9,.4]];
  let s=open+'<defs><pattern id="bh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#fff" stroke-opacity=".25" stroke-width="1.5"/></pattern></defs>';
  live.forEach((it,i)=>{
    const r=Math.max(S(20),R*Math.sqrt(it.v/mx)),a=anchors[i],cx=clamp(a[0]*w,r+2,w-r-2),cy=clamp(a[1]*h,r+2,h-r-2),pc=Math.round(it.v/tot*100),big=r>S(38);
    s+='<g data-tip="'+esc(it.label+': '+fmt(it.v))+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+it.color+'" fill-opacity=".95"/>'+(i===2?'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#bh)"/>':'')
      +T_(cx,cy+(big?0:S(4)),pc+'%','middle',big?r*.42:r*.5,'','font-weight="500" fill="#14101b"')+(big?T_(cx,cy+r*.36,it.label,'middle',S(11.5),'','fill="#14101b" opacity=".75"'):'')+'</g>';
  });
  return s+'</svg>';
}
function radar(axes,w,h){
  const cx=w/2,cy=h/2,R=Math.max(20,Math.min(w/2-S(58),h/2-S(22))),n=axes.length;
  const P=(i,k)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[cx+Math.cos(a)*R*k,cy+Math.sin(a)*R*k]};
  let s='<svg class="chart" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img">';
  [.25,.5,.75,1].forEach(k=>{s+='<polygon points="'+axes.map((_,i)=>P(i,k).join(',')).join(' ')+'" fill="none" stroke="rgba(255,255,255,.08)"/>'});
  axes.forEach((a,i)=>{const p=P(i,1),q=P(i,1.2);s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0]+'" y2="'+p[1]+'" stroke="rgba(255,255,255,.06)"/>'+T_(q[0],q[1]+S(4),a.label,q[0]<cx-8?'end':q[0]>cx+8?'start':'middle',S(11.5),'','fill="#a8a8b4"')});
  s+='<polygon points="'+axes.map((a,i)=>P(i,clamp(a.v,0,100)/100).join(',')).join(' ')+'" fill="rgba(200,174,245,.28)" stroke="#c8aef5" stroke-width="2.2" stroke-linejoin="round"/>';
  axes.forEach((a,i)=>{const p=P(i,clamp(a.v,0,100)/100);s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+S(5)+'" fill="#f5d77a" data-tip="'+esc(a.label+': '+Math.round(a.v)+'%')+'"/>'});
  return s+'</svg>';
}
function calendar(ym,fn){
  const p=ym.split('-').map(Number),lead=(new Date(p[0],p[1]-1,1).getDay()+6)%7,dim=new Date(p[0],p[1],0).getDate(),t=today();
  let h='<div class="cal">'+['M','T','W','T','F','S','S'].map(x=>'<i class="dow">'+x+'</i>').join('');
  for(let i=0;i<lead;i++)h+='<i></i>';
  for(let d=1;d<=dim;d++){const k=ym+'-'+pad(d),r=fn(k);h+='<b class="cd l'+(r.l||0)+(k>t?' fut':'')+(k===t?' now':'')+'" data-tip="'+esc(r.tip||fmtD(k))+'">'+d+'</b>'}
  return h+'</div>';
}
function hbars(items,fmt){
  const mx=Math.max(...items.map(i=>i.v),0.0001);
  return items.map(i=>'<div class="hb"><span>'+esc(i.label)+'</span><span class="bar"><i style="width:'+(i.v/mx*100)+'%;background:'+(i.color||'var(--pu)')+'"></i></span><b>'+esc(fmt?fmt(i.v):i.v)+'</b></div>').join('');
}

/* ---------- modal + generic forms ---------- */
function openModal(html,cls){
  const m=$('#modal');m.innerHTML='<div class="scrim" data-act="closeModal"></div><div class="sheet '+(cls||'')+'" role="dialog" aria-modal="true">'+html+'</div>';
  m.hidden=false;const f=$('input:not([type=hidden]),select,textarea',m);if(f&&!/Mobi/.test(navigator.userAgent))f.focus();
}
function closeModal(){const m=$('#modal');m.hidden=true;m.innerHTML=''}
function fieldHtml(f,v){
  const val=v[f.name]!=null?v[f.name]:(f.value!=null?f.value:'');
  const id='f_'+f.name,full=f.full||f.type==='textarea'?' full':'';
  let c;
  if(f.type==='select')c='<select id="'+id+'" name="'+f.name+'">'+f.options.map(o=>{const ov=Array.isArray(o)?o[0]:o,ol=Array.isArray(o)?o[1]:o;return'<option value="'+esc(ov)+'"'+(String(ov)===String(val)?' selected':'')+'>'+esc(ol)+'</option>'}).join('')+'</select>';
  else if(f.type==='textarea')c='<textarea id="'+id+'" name="'+f.name+'" placeholder="'+esc(f.ph||'')+'">'+esc(val)+'</textarea>';
  else if(f.type==='range')c='<input id="'+id+'" type="range" name="'+f.name+'" min="'+(f.min||0)+'" max="'+(f.max||100)+'" step="'+(f.step||1)+'" value="'+esc(val||0)+'" oninput="this.nextElementSibling.textContent=this.value'+(f.suffix?"+'"+f.suffix+"'":'')+'"><em style="font-style:normal;color:#e8e8ee">'+esc(val||0)+(f.suffix||'')+'</em>';
  else c='<input id="'+id+'" type="'+(f.type||'text')+'" name="'+f.name+'" value="'+esc(val)+'"'+(f.step?' step="'+f.step+'"':'')+(f.min!=null?' min="'+f.min+'"':'')+(f.max!=null?' max="'+f.max+'"':'')+(f.req?' required':'')+(f.ph?' placeholder="'+esc(f.ph)+'"':'')+(f.list?' list="'+f.list+'"':'')+'>';
  return'<label class="fld'+full+'"><span>'+esc(f.label)+'</span>'+c+'</label>';
}
function openForm(o){
  const v=o.values||{};
  openModal('<h2>'+esc(o.title)+'</h2>'+(o.note?'<p class="note">'+esc(o.note)+'</p>':'<p class="note"></p>')+'<form id="mform"><div class="fg">'+o.fields.map(f=>fieldHtml(f,v)).join('')+'</div><div class="acts">'+(o.onDelete?'<button type="button" class="btn danger sp1" id="mdel">Delete</button>':'')+'<button type="button" class="btn ghost" data-act="closeModal">Cancel</button><button class="btn" type="submit">'+esc(o.submit||'Save')+'</button></div></form>');
  const form=$('#mform');
  form.addEventListener('submit',e=>{
    e.preventDefault();const out={};
    o.fields.forEach(f=>{const el=form.elements[f.name];if(!el)return;let x=el.value;if(f.type==='number'||f.type==='range')x=x===''?null:+x;out[f.name]=x});
    closeModal();o.onSave(out);
  });
  const d=$('#mdel');if(d)d.addEventListener('click',()=>{closeModal();o.onDelete()});
}

'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Storage may be unavailable in private/restricted browsers; preferences must not stop the calendar.
const readPreference = key => {try{return localStorage.getItem(key);}catch{return null;}};
const savePreference = (key,value) => {try{localStorage.setItem(key,value);}catch{}};
// One stroke style for navigation, actions and event metadata; no external icon dependency.
const ICON_PATHS={
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  refresh:'<path d="M20 7v5h-5M4 17v-5h5M5.5 7a7.5 7.5 0 0 1 12.4-2L20 8M4 16l2.1 3A7.5 7.5 0 0 0 18.5 17"/>',
  theme:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.7 4.7l1.6 1.6M17.7 17.7l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.7 19.3l1.6-1.6M17.7 6.3l1.6-1.6"/>',
  moon:'<path d="M20.2 14.6A8.2 8.2 0 0 1 9.4 3.8a8.2 8.2 0 1 0 10.8 10.8Z"/>',
  left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
  clock:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  person:'<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  filter:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="var(--surface)"/><circle cx="15" cy="17" r="2" fill="var(--surface)"/>',
  table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  density:'<path d="M4 5h16M4 10h16M4 15h16M4 20h16"/>',
  alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 17h.01"/>',
  external:'<path d="M14 3h7v7M21 3l-11 11M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>',
  edit:'<path d="m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15l-1 5Z"/>',
  phone:'<path d="m5 3 4 1 1 5-3 2a14 14 0 0 0 6 6l2-3 5 1 1 4c-1 5-9 1-13-3S0 4 5 3Z"/>',
  note:'<path d="M5 4h14v11l-5 5H5Z"/><path d="M14 20v-5h5M8.5 9h7M8.5 13h3.5"/>',
  calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M12 13v4M10 15h4"/>',
  // 날씨(기상청 단기예보의 하늘 상태·강수 형태). 같은 선 굵기의 단색 아이콘.
  'wx-clear':'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  'wx-cloudy':'<path d="M5.4 9.5A3 3 0 1 1 10.8 7M8 2.5V3.6M2.5 8h1.1M4.1 4.1l.8.8M11.9 4.1l-.8.8"/><path d="M9.5 20a3.5 3.5 0 0 1-.5-6.96 4.8 4.8 0 0 1 9.2 1.2A3 3 0 0 1 18 20Z"/>',
  'wx-overcast':'<path d="M7.5 18.5a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.5 1.3A3.4 3.4 0 0 1 17 18.5Z"/>',
  'wx-rain':'<path d="M7.5 15.0a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.5 1.3A3.4 3.4 0 0 1 17 15.0Z"/><path d="m8.5 18-1 3M12.5 18l-1 3M16.5 18l-1 3"/>',
  'wx-shower':'<path d="M7.5 15.0a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.5 1.3A3.4 3.4 0 0 1 17 15.0Z"/><path d="m8.5 18-1 3M12.5 18l-1 3M16.5 18l-1 3"/>',
  'wx-sleet':'<path d="M7.5 15.0a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.5 1.3A3.4 3.4 0 0 1 17 15.0Z"/><path d="m8.5 18-1 3M12 18.5h.01M12.5 21h.01M16.5 18l-1 3"/>',
  'wx-snow':'<path d="M7.5 15.0a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.5 1.3A3.4 3.4 0 0 1 17 15.0Z"/><path d="M8 18.5h.01M12 18.5h.01M16 18.5h.01M10 21h.01M14 21h.01"/>'
};
const icon=name=>`<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name]||''}</svg>`;
let weekLayout=['table','time','list'].includes(readPreference('goseong-week-layout'))?readPreference('goseong-week-layout'):'';
let weekCompact=readPreference('goseong-week-compact')==='true';
const weekPresentation=()=>weekLayout||(compactScreen.matches?'list':'table');
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parseDate = s => new Date(s+'T12:00:00');
const seoulToday = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let todayKey = seoulToday(), today = parseDate(todayKey);
let cursor = new Date(today), selected = todayKey, view = 'month', data = {events:[],sources:[]}, status = null;
// data.events is always the union of sheet events (data.json) and events typed into the page (Firestore).
let sheetEvents = [], fsEvents = [];
const isOwn = e => e.source_id === 'firestore';
const mergeEvents = () => {data.events = [...sheetEvents, ...fsEvents];};
// Re-evaluate "today" (Asia/Seoul). If the user was still looking at the old today, follow the new date.
function refreshToday(){const key=seoulToday();if(key===todayKey)return false;const followed=selected===todayKey;todayKey=key;today=parseDate(key);if(followed){selected=key;cursor=new Date(today);}return true;}
// Display groups follow the order supplied by the office; these are UI group labels.
const TEAM_GROUPS = [
  {id:'education',label:'교육·장학',teams:['교육장','교육과장','장학행정','유초등교육(초등)','중등교육(중등)']},
  {id:'administration',label:'행정·학교지원',teams:['행정과장','총무팀','예산팀','재정팀','시설팀','학교지원팀']},
  {id:'support',label:'학생·학부모 지원',teams:['학습종합클리닉센터','보건교육','교육복지센터','Wee센터','특수교육지원센터','학부모지원센터']},
  {id:'personnel',label:'인사·교육지원',teams:['초등인사','중등인사','문화체육특수','인성생활','급식지원','초계종합교육센터']}
];
let activeGroup = '', dayKind = 'weekly';
const groupFor = e => e.kind==='monthly'?'monthly':(TEAM_GROUPS.find(g=>g.teams.includes(e.team))?.id||'other');
const weekStart = d => {const n=new Date(d);n.setDate(n.getDate()-((n.getDay()+6)%7));return n;};
const plus = (d,n) => {const r=new Date(d);r.setDate(r.getDate()+n);return r;};
const displayDate = d => d.toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'long'});
const kindLabel = e => e.kind==='monthly'?'월중행사':'주간업무';
// Tasks with several '- HH:MM, place' lines carry them as slots; render those line by line.
const slotsOf = e => (e.slots&&e.slots.length>1)?e.slots:null;
const slotText = s => s.time+(s.place?' '+s.place:'');
const startTime = e => {const m=/^(\d{1,2}):(\d{2})/.exec(e.time||slotsOf(e)?.[0]?.time||'');return m&&+m[1]<24?{hour:+m[1],time:m[1].padStart(2,'0')+':'+m[2]}:null;};
const LEADERS = ['교육장','교육과장','행정과장'];
const TEAMS = TEAM_GROUPS.flatMap(g=>g.teams);
const leaderIndex = team => {const i=LEADERS.indexOf(team);return i>=0?i:LEADERS.length;};
const teamOrder = team => {const l=LEADERS.indexOf(team);if(l>=0)return l;const t=TEAMS.indexOf(team);return t>=0?LEADERS.length+t:team?100:101;};
const eventLeaderRank = e => Math.min(...(e.members||[e]).map(x=>leaderIndex(x.team)));
const isLeaderEvent = e => eventLeaderRank(e) < LEADERS.length;
const sortMembers = list => [...list].sort((a,b)=>(a.kind==='monthly'?0:1)-(b.kind==='monthly'?0:1)||teamOrder(a.team)-teamOrder(b.team));
const leadMember = e => sortMembers(e.members||[e])[0];
const eventSortTime = e => {const times=(e.members||[e]).map(x=>startTime(x)?.time||x.time||'').filter(Boolean).sort();return times[0]||'';};
function compareDaily(a,b){
  const ra=eventLeaderRank(a),rb=eventLeaderRank(b);
  if(ra!==rb)return ra-rb;
  const ta=eventSortTime(a),tb=eventSortTime(b);
  if(!!ta!==!!tb)return ta?-1:1;
  if(ta!==tb)return ta.localeCompare(tb);
  if((a.kind==='monthly')!==(b.kind==='monthly'))return a.kind==='monthly'?-1:1;
  const oa=Math.min(...(a.members||[a]).map(x=>teamOrder(x.team))),ob=Math.min(...(b.members||[b]).map(x=>teamOrder(x.team)));
  if(oa!==ob)return oa-ob;
  return (a.title||'').localeCompare(b.title||'','ko');
}
// 담당자는 마우스를 올리지 않아도 보이도록 카드 맨 아래 줄에 둔다(길면 두 줄까지).
const ownerLine = owner => owner?`<span class="task-owner">${icon('person')}<span>${esc(owner)}</span></span>`:'';
// Direct-input events may carry endDate: they cover every day from date to endDate and are drawn as one bar per week row.
const isMulti = e => !!e.endDate && e.endDate > e.date;
const lastDay = e => isMulti(e) ? e.endDate : e.date;
const covers = (e,key) => e.date<=key && key<=lastDay(e);
const overlaps = (e,from,to) => e.date<=to && lastDay(e)>=from;
const daysBetween = (a,b) => Math.round((parseDate(b)-parseDate(a))/864e5);
const dayLabel = key => {const d=parseDate(key);return `${d.getMonth()+1}.${d.getDate()}(${'일월화수목금토'[d.getDay()]})`;};
const rangeText = e => isMulti(e)?`${dayLabel(e.date)} – ${dayLabel(e.endDate)}`:'';
// Bars in one row (a calendar week, or a team row of the week table) take the first lane that is free on their first visible day.
function laneBars(events,from,to){
  const bars=events.filter(e=>isMulti(e)&&overlaps(e,from,to)).map(e=>({e,start:e.date<from?from:e.date,end:lastDay(e)>to?to:lastDay(e)})).sort((a,b)=>a.start.localeCompare(b.start)||b.end.localeCompare(a.end)||a.e.title.localeCompare(b.e.title,'ko'));
  const ends=[];
  for(const b of bars){let lane=ends.findIndex(x=>x<b.start);if(lane<0)lane=ends.length;ends[lane]=b.end;b.lane=lane;b.span=daysBetween(b.start,b.end)+1;}
  return bars;
}
// 공휴일: NEIS 학사일정에서 관내 학교 과반이 '공휴일'로 둔 날. 학교장 재량휴업처럼 학교마다 다른 날은 뺀다.
let holidays = new Map();
function buildHolidays(src){
  const days=new Map();
  for(const e of src.events||[]){if(e.type!=='공휴일'||/재량|휴업/.test(e.title))continue;if(!days.has(e.date))days.set(e.date,{schools:new Set(),names:new Map()});const d=days.get(e.date);d.schools.add(e.school);d.names.set(e.title,(d.names.get(e.title)||0)+1);}
  return new Map([...days].filter(([,d])=>d.schools.size*2>(src.schools||[]).length).map(([key,d])=>[key,[...d.names].sort((a,b)=>b[1]-a[1])[0][0]]));
}
// 날씨: docs/weather.json (기상청 단기예보 · 고성군 간성읍, GitHub Actions가 동기화 때마다 갱신). 오늘부터 약 4일치만 있다.
// 지난 날짜에는 보이지 않고, 발표한 지 하루가 넘은 예보는 쓰지 않는다(동기화가 오래 멈춘 경우).
let weather = new Map(), weatherInfo = null;
const SKY_LABEL = {clear:'맑음',cloudy:'구름많음',overcast:'흐림',rain:'비',sleet:'비/눈',snow:'눈',shower:'소나기'};
const WET_SKY = ['rain','sleet','snow','shower'];
const WEATHER_MAX_AGE = 864e5;
function setWeather(src){
  if(!src||!Array.isArray(src.days))return;
  weatherInfo=src;
  weather=new Map(src.days.filter(d=>d&&/^\d{4}-\d{2}-\d{2}$/.test(d.date)&&SKY_LABEL[d.sky]).map(d=>[d.date,d]));
}
const weatherOf = key => key>=todayKey&&weatherInfo&&Date.now()-new Date(weatherInfo.base).getTime()<WEATHER_MAX_AGE?weather.get(key):undefined;
const degree = v => Number.isFinite(v)?`${Math.round(v)}°`:'';
const tempRange = w => [degree(w.tmin),degree(w.tmax)].filter(Boolean).join(' / ');
// "오전 흐림 · 오후 비"처럼 오전·오후가 다르면 나눠 적고, 같으면 한 번만 적는다.
const skyText = w => {const am=SKY_LABEL[w.am?.sky],pm=SKY_LABEL[w.pm?.sky];return am&&pm&&am!==pm?`오전 ${am} · 오후 ${pm}`:SKY_LABEL[w.sky];};
const rainText = w => Number.isFinite(w.pop)&&w.pop>0?`강수확률 ${Math.round(w.pop)}%`:'';
const weatherText = w => [skyText(w),degree(w.tmin)&&`최저 ${degree(w.tmin)}`,degree(w.tmax)&&`최고 ${degree(w.tmax)}`,rainText(w)].filter(Boolean).join(' · ');
const weatherIssued = () => {const m=/^\d{4}-(\d{2})-(\d{2})T(\d{2})/.exec(weatherInfo?.base||'');return m?`${+m[1]}.${+m[2]} ${+m[3]}시 발표`:'';};
// 달력 칸·요일 머리글에 넣는 짧은 표시: 아이콘 + 최저/최고. 자세한 내용은 title과 화면 낭독용 글자로 둔다.
// 좁은 달력 칸에서는 CSS가 최저(wx-low), 그다음 기온 전체(wx-temp)를 감춰 아이콘만 남긴다.
function weatherTag(key){
  const w=weatherOf(key);if(!w)return '';
  return `<span class="weather-tag${WET_SKY.includes(w.sky)?' is-wet':''}" title="${esc(weatherText(w))}">${icon('wx-'+w.sky)}${tempRange(w)?`<span class="wx-temp" aria-hidden="true">${degree(w.tmin)&&degree(w.tmax)?`<span class="wx-low">${degree(w.tmin)} / </span>`:''}${degree(w.tmax)||degree(w.tmin)}</span>`:''}<span class="sr-only">${esc(weatherText(w))}</span></span>`;
}
function renderDayWeather(){
  const box=$('#day-weather');if(!box)return;
  const w=weatherOf(selected);box.hidden=!w;
  box.innerHTML=w?`<span class="day-weather-main${WET_SKY.includes(w.sky)?' is-wet':''}">${icon('wx-'+w.sky)}<strong>${esc(skyText(w))}</strong>${tempRange(w)?`<span>${esc(tempRange(w))}</span>`:''}${rainText(w)?`<span>${esc(rainText(w))}</span>`:''}</span><small>${esc([weatherInfo.place,'기상청 단기예보',weatherIssued()].filter(Boolean).join(' · '))}</small>`:'';
}
const sameTitle = (a,b) => a.normalize('NFC').replace(/\s+/gu,'')===b.normalize('NFC').replace(/\s+/gu,'');
// The address keeps the view, the selected date and (관내 학교) the school or level, e.g. #week/2026-10-05 or #school/2026-10-03/7801234.
const VIEWS = ['month','week','school'];
function parseRoute(hash){
  let parts;
  try{parts=decodeURIComponent(String(hash||'').replace(/^#/,'')).split('/');}catch{return null;}
  const [v,d,extra]=parts;
  if(!VIEWS.includes(v))return null;
  return {view:v,date:/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&dateKey(parseDate(d))===d?d:'',extra:v==='school'&&extra?extra:''};
}
const routeHash = (v,date,extra) => '#'+[v,date,extra].filter(Boolean).join('/');
// Search results: matches across every loaded date, one entry per day (a multi-day event sits on its first day), untimed first.
function searchDays(events){
  const days=new Map();
  for(const e of events){if(!days.has(e.date))days.set(e.date,[]);days.get(e.date).push(e);}
  return [...days].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,list])=>[date,[...groupEvents(list.filter(e=>e.kind==='monthly')),...groupEvents(list.filter(e=>e.kind==='weekly'))].sort((a,b)=>(a.time||'').localeCompare(b.time||''))]);
}
const notice = (s,summary='동기화 상태 확인') => {$('#notice-body').textContent=s;$('#notice-summary').textContent=s?summary:'';$('#notice').hidden=!s;};
const sourceUrl = e => {const s=data.sources.find(s=>s.id===e.source_id);return s?`${s.url}?range=${encodeURIComponent("'"+e.tab.replaceAll("'","''")+"'!"+e.cell)}`:'#';};
function filterEvents(){const q=$('#search').value.trim().toLowerCase(),kind=$('#kind').value,team=$('#team').value;return data.events.filter(e=>(!activeGroup||groupFor(e)===activeGroup)&&(!kind||kind===e.kind)&&(!team||team===e.team)&&(!q||[e.title,e.description,e.owner,e.place,e.team,memoOf(e)].join(' ').toLowerCase().includes(q)));}
// Group only identical titles (ignoring whitespace) on the same date; retain every source.
const eventKey = e => JSON.stringify([e.date,e.title.normalize('NFC').replace(/\s+/gu,'').toLowerCase()]);
function groupEvents(events){
  const groups=new Map();
  for(const e of events){const key=eventKey(e);if(!groups.has(key))groups.set(key,{...e,members:[]});groups.get(key).members.push(e);}
  return [...groups.values()];
}
// --- 내 메모: 방문자가 일정에 붙이는 개인 메모. 서버로 보내지 않고 이 브라우저(localStorage)에만 둔다. ---
// 같은 날짜·같은 제목(공백 차이 제외)은 화면에서 한 일정으로 묶이므로 메모도 그 단위로 붙인다.
// 시트에서 행이 옮겨져도 따라가고, 제목이나 날짜가 바뀌면 떨어진다(직접 입력 일정을 이 브라우저에서 고칠 때는 옮겨 준다).
const MEMO_STORE = 'goseong-memos', MEMO_MAX = 1000;
function readStoredMemos(){try{const v=JSON.parse(localStorage.getItem(MEMO_STORE)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return null;}}
let memos = readStoredMemos()||{}, memoStorage = true;
const memoKey = e => eventKey(e);
const schoolMemoKey = g => 'school:'+eventKey(g);
const memoText = key => {const m=memos[key];return m&&typeof m.text==='string'?m.text:'';};
const hasMemos = () => {for(const k in memos)return true;return false;};
const memoOf = e => hasMemos()?memoText(memoKey(e)):'';
// Read-modify-write so another open tab's memos are kept. Returns false when the browser refuses storage;
// the memo then lives only in this page until it is closed.
function writeMemo(key,text,info={}){
  const next={...((memoStorage&&readStoredMemos())||memos)};
  text=String(text||'').trim().slice(0,MEMO_MAX);
  if(text)next[key]={text,date:info.date||'',title:info.title||'',at:Date.now()};else delete next[key];
  memos=next;
  try{localStorage.setItem(MEMO_STORE,JSON.stringify(next));memoStorage=true;}catch{memoStorage=false;}
  return memoStorage;
}
function moveMemo(from,to,info){const text=memoText(from);if(from===to||!text||memoText(to))return false;writeMemo(to,text,info);writeMemo(from,'');return true;}
// 목록과 표에서는 제목 뒤 작은 표시로, 오른쪽 날짜 패널에서는 내용까지 보여준다.
const memoMarkFor = key => {const t=hasMemos()?memoText(key):'';return t?`<span class="memo-mark" title="${esc('내 메모: '+(t.length>120?t.slice(0,119)+'…':t))}">${icon('note')}<span class="sr-only"> 내 메모 있음</span></span>`:'';};
const memoMark = e => hasMemos()?memoMarkFor(memoKey(e)):'';
const memoLine = key => {const t=hasMemos()?memoText(key):'';return t?`<span class="event-memo">${icon('note')}<span>${esc(t)}</span></span>`:'';};
// --- Google 캘린더에 추가: 값이 채워진 '일정 만들기' 화면을 여는 주소. Google 로그인·권한 연동 없이 동작하고, 저장은 사용자가 Google 화면에서 한다. ---
const GCAL_DETAILS_MAX = 600;
const compactDate = key => key.replaceAll('-','');
// 'HH:MM' 또는 'HH:MM~HH:MM'을 하루 안의 분으로 바꾼다. 종료 시각이 없거나 시작보다 이르면 1시간으로 본다.
const clockRange = t => {const m=/^(\d{1,2}):(\d{2})(?:\s*[~\-–]\s*(\d{1,2}):(\d{2}))?/.exec(t||'');if(!m||+m[1]>23||+m[2]>59)return null;const start=+m[1]*60+ +m[2],end=m[3]&&+m[3]<=24&&+m[4]<=59?+m[3]*60+ +m[4]:0;return {start,end:end>start?end:start+60};};
// 시간이 없으면 종일 일정(Google 형식: 종료일은 마지막 날의 다음 날), 시간·장소 줄이 여러 개면 첫 시각부터 마지막 줄 끝까지로 넣는다.
// 시각은 주소의 ctz=Asia/Seoul 기준이므로 보는 사람의 시간대와 관계없이 같은 시각으로 들어간다.
function gcalDates(e){
  const ranges=(slotsOf(e)?slotsOf(e).map(s=>s.time):[e.time||e.slots?.[0]?.time]).map(clockRange).filter(Boolean),last=lastDay(e);
  if(!ranges.length)return compactDate(e.date)+'/'+compactDate(dateKey(plus(parseDate(last),1)));
  const at=(key,minutes)=>{const [y,mo,d]=key.split('-').map(Number);return new Date(Date.UTC(y,mo-1,d,0,minutes)).toISOString().slice(0,19).replace(/[-:]/g,'');};
  return at(e.date,Math.min(...ranges.map(r=>r.start)))+'/'+at(last,Math.max(...ranges.map(r=>r.end)));
}
// 메모를 설명 앞쪽에 두어 긴 원문이 잘릴 때도 남게 한다. 같은 제목으로 묶인 일정은 원본마다 한 줄씩 적는다.
function gcalDetails(e,members=[e],memo=''){
  const squash=s=>String(s||'').replace(/\s+/g,''),lines=[];
  if(members.length>1)lines.push(...sortMembers(members).map(x=>[x.team||kindLabel(x),slotsOf(x)?slotsOf(x).map(slotText).join(' / '):[x.time,x.place].filter(Boolean).join(' '),x.owner].filter(Boolean).join(' · ')));
  else{
    if(e.team)lines.push('담당: '+e.team);
    if(e.owner)lines.push('담당자: '+e.owner);
    if(slotsOf(e))lines.push(...slotsOf(e).map(s=>'시간: '+slotText(s)));
  }
  if(memo)lines.push('내 메모: '+memo);
  if(members.length===1&&squash(e.description)&&squash(e.description)!==squash(e.title))lines.push('',e.description.trim());
  return lines.join('\n');
}
const gcalPlace = members => [...new Set(members.flatMap(x=>slotsOf(x)?slotsOf(x).map(s=>s.place):[x.place]).filter(Boolean))].join(', ');
function gcalUrl(e,details='',place='',link=''){
  const text=String(details||'').trim(),body=[text.length>GCAL_DETAILS_MAX?text.slice(0,GCAL_DETAILS_MAX-1)+'…':text,link].filter(Boolean).join('\n\n');
  const params={action:'TEMPLATE',text:e.title,dates:gcalDates(e),ctz:'Asia/Seoul',details:body,location:place};
  return 'https://calendar.google.com/calendar/render?'+Object.entries(params).filter(([,v])=>v).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
}
function monthItems(events,date){
  const daily=events.filter(e=>covers(e,date));
  return {monthly:groupEvents(daily.filter(e=>e.kind==='monthly')),weekly:groupEvents(daily.filter(e=>e.kind==='weekly'))};
}
// Time sits on the title line (Google style) so a chip is one or two lines; fitMonth() decides which and folds the rest into '+N건'.
function monthChip(e){
  const times=[...new Set(e.members.map(x=>x.time||''))],time=times.length===1?times[0]:'';
  return `<button class="event-chip month-event" data-event="${esc(e.id)}" data-merged="true" title="${esc([time,e.title].filter(Boolean).join(' '))}"><span class="month-event-title">${time?`<span class="month-event-time">${esc(time)}</span> `:''}${esc(e.title)}${memoMark(e)}</span></button>`;
}
const monthBar = b => `<button class="month-bar category-${groupFor(b.e)}${b.start>b.e.date?' cont-left':''}${b.end<lastDay(b.e)?' cont-right':''}" style="--span:${b.span};--lane:${b.lane}" data-event="${esc(b.e.id)}" title="${esc(rangeText(b.e)+' '+b.e.title)}">${b.e.time?`<span class="month-event-time">${esc(b.e.time)}</span>`:''}<span class="month-bar-title">${esc(b.e.title)}${memoMark(b.e)}</span></button>`;
// The preview opens on click (not hover) and sits outside the horizontally scrolling calendar so it is never clipped.
let monthPreviewAnchor = null, monthPreviewTimer = null;
function monthPreviewItems(date,kind){
  const items=monthItems(filterEvents(),date);
  return (kind?items[kind]:[...items.monthly,...items.weekly]).slice().sort(compareDaily);
}
function monthPreviewHTML(date,kind,items){
  const hasLeader=items.some(isLeaderEvent)&&items.some(e=>!isLeaderEvent(e));
  let splitDone=false;
  return `<div class="month-preview-heading"><strong>${esc(displayDate(parseDate(date)))}</strong><span>${kind==='monthly'?'월중행사':kind==='weekly'?'주간업무':'전체 일정'} ${items.length}건</span><button type="button" class="icon-button month-preview-close" data-close-preview aria-label="미리보기 닫기">${icon('close')}</button></div><div class="month-preview-list">${items.map(e=>{
    const members=sortMembers(e.members||[e]),lead=members[0],rank=eventLeaderRank(e),leader=rank<LEADERS.length;
    const divider=hasLeader&&!leader&&!splitDone?(splitDone=true,'<div class="day-section-label preview-section-label" role="separator"><span>부서별 일정 · 시간순</span></div>'):'';
    const teams=[...new Set(members.map(x=>x.team||kindLabel(x)).filter(Boolean))].join(' · ');
    const lines=[...new Set(members.map(x=>[x.team,rangeText(x),slotsOf(x)?slotsOf(x).map(slotText).join(' / '):[x.time,x.place].filter(Boolean).join(' · '),x.owner].filter(Boolean).join(' · ')).filter(Boolean))];
    return `${divider}<button type="button" class="month-preview-event category-${groupFor(lead)}${leader?' is-leader':''}${rank===0?' is-chief':''}" data-event="${esc(e.id)}" data-merged="true"><span class="badge category-badge">${esc(teams||kindLabel(e))}</span><strong>${esc(e.title)}${memoMark(e)}</strong>${lines.map(line=>`<span class="event-meta">${esc(line)}</span>`).join('')}</button>`;
  }).join('')}</div><p class="month-preview-hint">일정을 누르면 상세 내용을 확인할 수 있습니다.</p>`;
}
function hideMonthPreview(){
  clearTimeout(monthPreviewTimer);
  if(monthPreviewAnchor)monthPreviewAnchor.setAttribute('aria-expanded','false');
  monthPreviewAnchor=null;
  const box=$('#month-preview');if(box)box.hidden=true;
}
function showMonthPreview(anchor){
  clearTimeout(monthPreviewTimer);
  if(view!=='month'||monthPreviewAnchor===anchor||$('#detail').open||compactScreen.matches)return;
  const date=anchor.dataset.date,kind=anchor.dataset.monthPreview,items=monthPreviewItems(date,kind);
  if(!items.length)return;
  hideMonthPreview();
  let box=$('#month-preview');
  if(!box){box=document.createElement('section');box.id='month-preview';box.className='month-preview';box.setAttribute('role','region');document.body.append(box);}
  box.setAttribute('aria-label',displayDate(parseDate(date))+' 일정 미리보기');
  box.innerHTML=monthPreviewHTML(date,kind,items);box.hidden=false;
  monthPreviewAnchor=anchor;anchor.setAttribute('aria-expanded','true');
  positionMonthPreview();
}
function positionMonthPreview(){
  const anchor=monthPreviewAnchor,box=$('#month-preview');
  if(!anchor||!box||box.hidden)return;
  const r=anchor.getBoundingClientRect(),gap=8,margin=12;
  if(r.bottom<=0||r.top>=window.innerHeight||r.right<=0||r.left>=window.innerWidth){hideMonthPreview();return;}
  const width=box.offsetWidth,height=box.offsetHeight;
  box.style.left=Math.max(margin,Math.min(r.left,window.innerWidth-width-margin))+'px';
  const below=window.innerHeight-r.bottom-gap-margin,above=r.top-gap-margin;
  const top=height<=below||below>=above?r.bottom+gap:r.top-gap-height;
  box.style.top=Math.max(margin,Math.min(top,window.innerHeight-height-margin))+'px';
}
function deferHideMonthPreview(){
  clearTimeout(monthPreviewTimer);
  monthPreviewTimer=setTimeout(()=>{
    const box=$('#month-preview'),focused=document.activeElement;
    if(monthPreviewAnchor&&(monthPreviewAnchor.matches(':hover')||monthPreviewAnchor.contains(focused)||box?.matches(':hover')||box?.contains(focused)))return;
    hideMonthPreview();
  },180);
}
function renderMonth(events){
  $('#period-title').textContent=`${cursor.getFullYear()}년 ${cursor.getMonth()+1}월`;
  const first=new Date(cursor.getFullYear(),cursor.getMonth(),1),last=new Date(cursor.getFullYear(),cursor.getMonth()+1,0),start=plus(first,-first.getDay());
  const cells=Math.ceil((first.getDay()+last.getDate())/7)*7,monthly=events.filter(e=>e.kind==='monthly');
  const previewAttrs=kind=>`data-month-preview="${kind}" aria-controls="month-preview" aria-expanded="false"`;
  let html=`<div class="month-scroll" tabindex="0" role="region" aria-label="월간 달력"><div class="weekdays">${['일','월','화','수','목','금','토'].map(x=>`<span>${x}</span>`).join('')}</div><div class="month-grid" style="--weeks:${cells/7}">`,bars=[],lanes=0;
  for(let i=0;i<cells;i++){
    const d=plus(start,i),key=dateKey(d),items=monthItems(events,key),holiday=holidays.get(key);
    if(i%7===0){bars=laneBars(monthly,key,dateKey(plus(d,6)));lanes=bars.reduce((n,b)=>Math.max(n,b.lane+1),0);}
    // Multi-day events are bars; a sheet title that only repeats the holiday name stays in the lists but not in the cell.
    const chips=items.monthly.filter(e=>!isMulti(e)&&!(holiday&&sameTitle(e.title,holiday)));
    html+=`<div class="day${d.getMonth()!==cursor.getMonth()?' outside':''}${selected===key?' selected':''}${holiday?' holiday':''}" data-day="${key}"${lanes?` style="--lanes:${lanes}"`:''}><div class="day-head"><button class="day-number${key===todayKey?' today':''}" data-date="${key}" aria-pressed="${selected===key}" aria-label="${key}${holiday?' '+esc(holiday)+',':''} 월중행사 ${items.monthly.length}건, 주간업무 ${items.weekly.length}건">${d.getDate()}</button>${holiday?`<span class="holiday-name">${esc(holiday)}</span>`:''}${weatherTag(key)}</div><button type="button" class="day-add" data-add-date="${key}" aria-label="${key}에 일정 추가" title="이 날에 일정 추가">${icon('plus')}</button>${bars.filter(b=>b.start===key).map(monthBar).join('')}<div class="month-events">${chips.map(monthChip).join('')}<button class="more" data-date="${key}" data-day-kind="monthly" ${previewAttrs('monthly')} hidden></button></div><div class="month-day-footer">${items.weekly.length?`<button class="weekly-count" data-date="${key}" data-day-kind="weekly" ${previewAttrs('weekly')} aria-label="${key} 주간업무 ${items.weekly.length}건 보기"><span>주간업무</span><strong>${items.weekly.length}건</strong><span aria-hidden="true">${icon('right')}</span></button>`:''}</div></div>`;
  }
  $('#calendar').innerHTML=html+'</div></div>';
  return groupEvents(events.filter(e=>e.kind==='monthly'&&overlaps(e,dateKey(first),dateKey(last))));
}
// 월간 달력은 화면 높이에 맞춘다. 칸에 다 들어가지 않으면 제목을 한 줄로 줄이고, 그래도 넘치면 '+N건'으로 접는다.
const MORE_H = 18;
function fitMonth(){
  const panel=$('.calendar-panel');
  panel.style.setProperty('--fit-h',Math.max(520,Math.floor(innerHeight-panel.getBoundingClientRect().top-scrollY-16))+'px');
  const cells=view==='month'&&!$('#search').value.trim()?[...document.querySelectorAll('.month-grid .day')]:[];
  // Read and write in separate passes so the grid is laid out only a few times. Phones show dots instead (CSS), so nothing to fit.
  for(const c of cells){c.classList.remove('compact');c.querySelectorAll('.month-event').forEach(x=>x.hidden=false);c.querySelector('.more').hidden=true;}
  if(compactScreen.matches)return;
  const tight=cells.filter(c=>{const box=c.querySelector('.month-events');return box.scrollHeight>box.clientHeight+1;});
  tight.forEach(c=>c.classList.add('compact'));
  const plan=tight.map(c=>{
    const box=c.querySelector('.month-events'),chips=[...box.querySelectorAll('.month-event')],room=box.clientHeight,bottom=x=>x.offsetTop+x.offsetHeight-box.offsetTop;
    if(!chips.length||bottom(chips[chips.length-1])<=room)return null;
    const shown=chips.findIndex(x=>bottom(x)>room-MORE_H);
    return {c,chips,shown};
  });
  for(const p of plan){
    if(!p)continue;
    const more=p.c.querySelector('.more'),n=p.chips.length-p.shown;
    p.chips.slice(p.shown).forEach(x=>x.hidden=true);
    more.hidden=false;more.textContent=`+${n}건`;more.setAttribute('aria-label',`${p.c.dataset.day} 월중행사 ${n}건 더 보기`);
  }
}
let lastQuery = '';
function render(preserveScroll=false){hideMonthPreview();const monthScroll=preserveScroll?($('.month-scroll')?.scrollLeft||0):0;const previousScroll=preserveScroll&&$('.week-table-scroll')?{left:$('.week-table-scroll').scrollLeft,top:$('.week-table-scroll').scrollTop}:null;const listScroll=preserveScroll?($('.search-results')?.scrollTop??null):null;const q=$('#search').value.trim();$('.app').classList.toggle('is-week',view==='week');$('.app').classList.toggle('is-month',view==='month');$('.app').classList.toggle('is-school',view==='school');$('.app').classList.toggle('is-search',!!q);$('#search').placeholder=view==='school'?'행사명, 학교명 검색':'업무명, 담당자, 장소 검색';$('#day-eyebrow').textContent=view==='school'?'관내 학교':'일일 업무';document.querySelectorAll('[data-view]').forEach(b=>{const on=b.dataset.view===view;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});updateFilterToggle();const events=filterEvents();const month=dateKey(cursor).slice(0,7);let shown=[];
if(q){shown=view==='school'?renderSchoolSearch(q):renderSearch(events,q);}
else if(view==='month'){shown=renderMonth(events);}
else if(view==='week'){shown=renderWeek(events);}
else{shown=renderSchool();}
$('#result-count').textContent=q?`검색 결과 ${shown.length}건 · ${view==='school'?schoolScope()+' · ':activeGroup?([...TEAM_GROUPS,{id:'other',label:'기타 담당'},{id:'monthly',label:'월중행사'}].find(g=>g.id===activeGroup)?.label||'')+' · ':''}전체 기간`:view==='month'?`월중행사 ${shown.length}건 · 주간업무 ${groupEvents(events.filter(e=>e.kind==='weekly'&&overlaps(e,month+'-01',month+'-31'))).length}건 · 중복 제목 묶음`:view==='school'?`학사일정 ${shown.length}건 · ${schoolsShown().length}개교 · 같은 날짜·행사명 묶음`:`현재 기간 ${shown.length}건 · 검색 조건 적용`;renderDay(events);if($('.month-scroll'))$('.month-scroll').scrollLeft=monthScroll;if(previousScroll&&$('.week-table-scroll')){$('.week-table-scroll').scrollLeft=previousScroll.left;$('.week-table-scroll').scrollTop=previousScroll.top;}
// A new search opens at the first day from today; a refresh of the same search keeps the reading position.
const list=$('.search-results');if(list){if(listScroll!==null&&q===lastQuery)list.scrollTop=listScroll;else list.scrollTop=list.querySelector('.upcoming')?.offsetTop??list.scrollHeight;}
lastQuery=q;writeRoute();fitMonth();}
// 검색어가 있으면 달력 대신 전체 기간의 결과를 날짜별 목록으로 보여준다. 날짜를 누르면 검색을 닫고 그 날짜로 이동한다.
function searchList(days,q,item){
  const first=days.find(([date])=>date>=todayKey)?.[0];
  return `<div class="search-results" tabindex="0" role="region" aria-label="‘${esc(q)}’ 검색 결과">${days.map(([date,items])=>{const d=parseDate(date);return `<section class="search-day${date<todayKey?' past':''}${date===todayKey?' is-today':''}${date===first?' upcoming':''}${holidays.has(date)?' holiday':''}"><button type="button" class="search-date" data-goto="${esc(date)}" title="이 날짜로 이동"><strong>${d.getDate()}</strong><span>${d.getFullYear()!==today.getFullYear()?d.getFullYear()+'년 ':''}${d.getMonth()+1}월 · ${'일월화수목금토'[d.getDay()]}${holidays.has(date)?' · '+esc(holidays.get(date)):''}</span></button><div class="search-items">${items.map(item).join('')}</div></section>`;}).join('')||`<div class="empty"><strong>‘${esc(q)}’와 맞는 일정이 없습니다</strong>검색어나 구분·담당 선택을 바꿔 보세요.</div>`}</div>`;
}
function renderSearch(events,q){
  $('#period-title').textContent='검색 결과';
  const days=searchDays(events);
  $('#calendar').innerHTML=searchList(days,q,e=>{const members=e.members||[e],meta=[...new Set(members.map(x=>[x.team||kindLabel(x),slotsOf(x)?slotsOf(x).map(slotText).join(' / '):x.place,x.owner].filter(Boolean).join(' · ')))].join(' / ');return `<button class="search-item category-${groupFor(e)}" data-event="${esc(e.id)}" data-merged="true"><span class="search-time">${esc(isMulti(e)?rangeText(e):e.time||'시간 미정')}</span><span class="search-main"><strong>${esc(e.title)}${memoMark(e)}</strong>${meta?`<span class="event-meta">${esc(meta)}</span>`:''}</span></button>`;});
  return days.flatMap(([,items])=>items);
}

function renderWeek(events) {
  const start=weekStart(cursor), end=plus(start,6);
  $('#period-title').textContent=`${cursor.getFullYear()}년 ${start.getMonth()+1}.${start.getDate()} – ${end.getMonth()+1}.${end.getDate()}`;
  const days=Array.from({length:7},(_,i)=>plus(start,i)),from=dateKey(start),to=dateKey(end);
  const shown=events.filter(e=>overlaps(e,from,to));
  const allWeek=data.events.filter(e=>overlaps(e,from,to));
  const unknown=[...new Set(allWeek.filter(e=>e.kind==='weekly'&&groupFor(e)==='other').map(e=>e.team||'담당 미기재'))];
  // 월중행사 comes first so the office-wide events of the week sit right under the day headers.
  const groups=[{id:'monthly',label:'월중행사',teams:['월중행사']},...TEAM_GROUPS,...(unknown.length?[{id:'other',label:'기타 담당',teams:unknown}]:[])];
  const groupControls=`<div class="week-group-controls" role="group" aria-label="업무 묶음 필터"><button data-group="" aria-pressed="${!activeGroup}" class="${!activeGroup?'active':''}">전체 담당</button>${groups.map(g=>`<button data-group="${g.id}" aria-pressed="${activeGroup===g.id}" class="category-${g.id} ${activeGroup===g.id?'active':''}"><span class="category-dot"></span>${esc(g.label)}</button>`).join('')}</div>`;
  const layout=weekPresentation();
  const options=`<div class="week-options"><div class="week-layout" role="group" aria-label="주간 표시 방식">${[['table','table','표'],['time','clock','시간대'],['list','list','목록']].map(([value,glyph,label])=>`<button type="button" data-week-layout="${value}" aria-pressed="${layout===value}">${icon(glyph)}${label}</button>`).join('')}</div>${layout!=='list'?`<button type="button" class="density-toggle" data-week-density aria-label="촘촘히 보기" aria-pressed="${weekCompact}" title="일정 제목을 두 줄로 줄이고 장소는 상세 카드에서 확인합니다">${icon('density')}촘촘히</button>`:''}</div>`;
  const controls=`<div class="week-tools">${groupControls}${options}</div>`;
  if(layout==='list'){
    $('#calendar').innerHTML=controls+`<div class="week-guide"><span>날짜별 일정 <small>· 이번 주 ${shown.length}건</small></span><span>일정을 누르면 상세 보기</span></div>`+weekAgenda(shown,days);
    return shown;
  }
  if(layout==='time'){
    $('#calendar').innerHTML=controls+weekTimeGrid(shown,days);
    return shown;
  }
  let html='<div class="week-table-scroll'+(weekCompact?' is-compact':'')+'" tabindex="0" role="region" aria-label="담당별 주간업무 표, 가로 스크롤 가능"><table class="week-table"><caption class="sr-only">담당 분야별 주간업무, '+esc($('#period-title').textContent)+'</caption><thead><tr><th scope="col" class="team-column">담당 분야 <small>주간 업무 건수</small></th>';
  html+=weekHeadCells(days)+'</tr></thead>';
  // A row with no work this week is left out, unless that team is picked in the 담당 filter (so its cells can still take new work).
  let rowCount=0,hidden=0;const picked=$('#team').value;
  for(const g of groups){
    if(activeGroup&&activeGroup!==g.id)continue;
    if($('#kind').value && (g.id==='monthly')!==($('#kind').value==='monthly'))continue;
    const teams=g.teams.filter(t=>!$('#team').value||t===$('#team').value);
    if(!teams.length)continue;
    const groupEvents=shown.filter(e=>groupFor(e)===g.id);
    if(!groupEvents.length&&!picked){hidden+=teams.length;continue;}
    // 월중행사 is a single row, so its own header names it instead of a divider row.
    html+=`<tbody class="category-${g.id}">${g.id==='monthly'?'':`<tr class="group-divider"><th colspan="8" scope="rowgroup"><span><i class="category-dot"></i>${esc(g.label)}<small>${groupEvents.length}건</small></span></th></tr>`}`;
    for(const team of teams){
      const items=groupEvents.filter(e=>g.id==='monthly'||(e.team||'담당 미기재')===team);
      if(!items.length&&!picked){hidden++;continue;}
      rowCount++;
      // Multi-day work is one band laid over the days it covers; every cell of the row leaves room for the bands at the top.
      const bars=laneBars(items,from,to),lanes=bars.reduce((n,b)=>Math.max(n,b.lane+1),0);
      html+=`<tr class="team-row${LEADERS.includes(team)?' is-leader-row':''}${lanes?' has-spans':''}"${lanes?` style="--lanes:${lanes}"`:''}><th scope="row" class="team-column"><span class="team-name">${g.id==='monthly'?'<i class="category-dot"></i>':''}${esc(team)}</span><small>${items.length}건</small></th>`;
      html+=days.map(d=>{
        const key=dateKey(d),daily=items.filter(e=>!isMulti(e)&&e.date===key).sort(compareDaily),spans=bars.filter(b=>b.start===key);
        return `<td class="${key===todayKey?'is-today':''}">${spans.map(weekSpan).join('')}${daily.map(e=>`<button class="week-task" data-event="${esc(e.id)}" title="${esc(e.title)}">${!slotsOf(e)&&e.time?`<span class="task-time">${esc(e.time)}</span>`:''}<strong>${esc(e.title)}${memoMark(e)}</strong>${slotsOf(e)?`<span class="task-slots">${slotsOf(e).map(s=>`<span><b>${esc(s.time)}</b>${s.place?esc(s.place):''}</span>`).join('')}</span>`:(e.place?`<span class="task-place">${esc(e.place)}</span>`:'')}${ownerLine(e.owner)}</button>`).join('')||(bars.some(b=>b.start<=key&&key<=b.end)?'':'<span class="sr-only">등록된 업무 없음</span>')}<button type="button" class="cell-add" data-add-date="${key}" data-add-kind="${g.id==='monthly'?'monthly':'weekly'}" data-add-team="${g.id==='monthly'||team==='담당 미기재'?'':esc(team)}" aria-label="${key} ${esc(team)}에 일정 추가" title="이 칸에 일정 추가">${icon('plus')}</button></td>`;
      }).join('')+'</tr>';
    }
    html+='</tbody>';
  }
  const guide=`<div class="week-guide"><span>담당별 주간업무${hidden?` <small>· 업무 없는 행 ${hidden}개 숨김</small>`:''}</span><span>좌우로 이동 · 담당과 요일 고정</span></div>`;
  const filtered=$('#search').value.trim()||$('#kind').value||activeGroup;
  $('#calendar').innerHTML=controls+guide+(rowCount?html+'</table></div>':`<div class="empty">${filtered?'조건에 맞는 업무가 없습니다. 검색 또는 담당 필터를 변경해 주세요.':'이 주에 등록된 업무가 없습니다.'}</div>`);
  return shown;
}
const weekHeadCells = days => {const forecast=days.some(d=>weatherOf(dateKey(d)));return days.map(d=>{const key=dateKey(d),holiday=holidays.get(key);return `<th scope="col" class="${key===todayKey?'is-today':''}${holiday?' is-holiday':''}${forecast?' has-weather':''}"><button data-date="${key}" aria-pressed="${selected===key}"><span>${WEEKDAY[d.getDay()]}</span><strong>${d.getMonth()+1}.${d.getDate()}</strong>${key===todayKey?'<em>오늘</em>':''}${holiday?`<em class="holiday-tag">${esc(holiday)}</em>`:''}${weatherTag(key)}</button></th>`;}).join('');};
const currentWeekDay = days => days.some(d=>dateKey(d)===selected)?selected:dateKey(days[0]);
// One button per day with its count; the list view and the phone time view show only the chosen day.
const weekDayNav = (counts,days,current,label) => `<div class="agenda-nav" role="group" aria-label="${esc(label)}">${days.map(d=>{const key=dateKey(d),count=counts(key);return `<button type="button" data-date="${key}" aria-pressed="${key===current}" aria-label="${esc(displayDate(d))}, ${count}건" class="${key===todayKey?'is-today':''}${holidays.has(key)?' holiday':''}"><span>${WEEKDAY[d.getDay()]}</span><strong>${d.getDate()}</strong><small>${count}건</small></button>`;}).join('')}</div>`;
function weekAgenda(events,days){
  const current=currentWeekDay(days);
  const navigation=weekDayNav(key=>events.filter(e=>covers(e,key)).length,days,current,'주간 목록 날짜 선택');
  return navigation+`<div class="week-agenda">${days.filter(d=>dateKey(d)===current).map(d=>{
    const key=dateKey(d),holiday=holidays.get(key),items=events.filter(e=>covers(e,key)).sort(compareDaily);
    const hasLeader=items.some(isLeaderEvent)&&items.some(e=>!isLeaderEvent(e));
    let splitDone=false;
    return `<section class="agenda-day${key===todayKey?' is-today':''}${selected===key?' is-selected':''}${holiday?' holiday':''}"><div class="agenda-heading"><button type="button" data-date="${key}" aria-pressed="${selected===key}" aria-label="${esc(displayDate(d))} 선택"><strong>${d.getDate()}</strong><span>${d.getMonth()+1}월 ${WEEKDAY[d.getDay()]}요일${key===todayKey?' · 오늘':''}${holiday?' · '+esc(holiday):''}</span><small>${items.length}건${weatherTag(key)}</small></button><button type="button" class="agenda-add" data-add-date="${key}" aria-label="${key}에 일정 추가">${icon('plus')}</button></div><div class="agenda-items">${items.map(e=>{
      const rank=eventLeaderRank(e),leader=rank<LEADERS.length;
      const divider=hasLeader&&!leader&&!splitDone?(splitDone=true,'<div class="day-section-label agenda-section-label" role="separator"><span>부서별 일정 · 시간순</span></div>'):'';
      return `${divider}<button type="button" class="agenda-event category-${groupFor(e)}${leader?' is-leader':''}${rank===0?' is-chief':''}" data-event="${esc(e.id)}"><span class="agenda-time">${esc(e.time||'시간 미정').replace('~','<br>– ')}${isMulti(e)?'<small>여러 날</small>':''}</span><span class="agenda-main"><strong>${esc(e.title)}${memoMark(e)}</strong><span class="agenda-team"><i class="category-dot"></i>${esc(e.team||kindLabel(e))}</span>${isMulti(e)?`<span class="event-meta">${esc(rangeText(e))}</span>`:''}${slotsOf(e)?`<span class="agenda-slots">${slotsOf(e).map(slot=>`<span>${icon('clock')}${esc(slotText(slot))}</span>`).join('')}</span>`:e.place?`<span class="agenda-meta">${icon('pin')}${esc(e.place)}</span>`:''}${e.owner?`<span class="agenda-meta">${icon('person')}${esc(e.owner)}</span>`:''}</span>${icon('right')}</button>`;
    }).join('')||'<p class="agenda-empty">등록된 일정이 없습니다.</p>'}</div></section>`;
  }).join('')}</div>`;
}
const weekSpan = b => `<button class="week-span category-${groupFor(b.e)}${b.start>b.e.date?' cont-left':''}${b.end<lastDay(b.e)?' cont-right':''}" style="--span:${b.span};--lane:${b.lane}" data-event="${esc(b.e.id)}" title="${esc(rangeText(b.e)+' '+b.e.title)}">${b.e.time?`<span class="task-time">${esc(b.e.time)}</span>`:''}<strong>${esc(b.e.title)}${memoMark(b.e)}</strong></button>`;
// 시간대 보기: 요일 열 × 시작 시각 행. 시간이 없는 일정과 여러 날 일정은 맨 위 '종일·미정' 행에 둔다.
// 여러 담당 행에 같은 날·같은 시작 시각·같은 제목으로 적힌 일정은 한 칸으로 합치고 담당을 함께 적는다.
const hourLabel = h => h<12?`오전 ${h||12}시`:h===12?'낮 12시':`오후 ${h-12}시`;
function timeBlocks(events){
  const blocks=new Map();
  for(const e of events){
    if(isMulti(e))continue;
    const start=startTime(e),key=JSON.stringify([e.date,start?.time||'',e.title.normalize('NFC').replace(/\s+/gu,'').toLowerCase()]);
    if(!blocks.has(key))blocks.set(key,{date:e.date,start,members:[]});
    blocks.get(key).members.push(e);
  }
  // 월중행사를 대표로 두어 기관 전체 행사가 먼저 읽히게 한다.
  for(const b of blocks.values()){b.members.sort((x,y)=>(x.kind==='monthly'?0:1)-(y.kind==='monthly'?0:1)||teamOrder(x.team)-teamOrder(y.team));b.e=b.members[0];}
  return [...blocks.values()].sort((a,b)=>(a.start?.time||'').localeCompare(b.start?.time||'')||(a.e.kind==='monthly'?0:1)-(b.e.kind==='monthly'?0:1)||a.e.title.localeCompare(b.e.title,'ko'));
}
function timeTask(b){
  const e=b.e,teams=[...new Map(b.members.map(x=>[x.team||kindLabel(x),groupFor(x)])).entries()];
  const times=[...new Set(b.members.map(x=>x.time))],time=times.length===1&&e.time?e.time:b.start?.time||'';
  const shownTeams=teams.length>3?teams.slice(0,2):teams;
  return `<button class="week-task time-task category-${groupFor(e)}" data-event="${esc(e.id)}"${b.members.length>1?` data-members="${esc(b.members.map(x=>x.id).join(' '))}"`:''} title="${esc([time,e.title,teams.map(t=>t[0]).join(', ')].filter(Boolean).join(' · '))}">${!slotsOf(e)&&time?`<span class="task-time">${esc(time)}</span>`:''}<strong>${esc(e.title)}${memoMark(e)}</strong><span class="task-teams">${shownTeams.map(([team,group])=>`<span class="category-${group}"><i class="category-dot"></i>${esc(team)}</span>`).join('')}${teams.length>shownTeams.length?`<span>외 ${teams.length-shownTeams.length}</span>`:''}</span>${slotsOf(e)?`<span class="task-slots">${slotsOf(e).map(s=>`<span><b>${esc(s.time)}</b>${s.place?esc(s.place):''}</span>`).join('')}</span>`:(e.place?`<span class="task-place">${esc(e.place)}</span>`:'')}${ownerLine([...new Set(b.members.flatMap(x=>(x.owner||'').split(/\s*,\s*/)).filter(Boolean))].join(', '))}</button>`;
}
function weekTimeGrid(events,days){
  const phone=compactScreen.matches,current=currentWeekDay(days);
  const cols=phone?days.filter(d=>dateKey(d)===current):days,from=dateKey(cols[0]),to=dateKey(cols[cols.length-1]);
  const all=timeBlocks(events),multi=events.filter(isMulti);
  const nav=phone?weekDayNav(key=>all.filter(b=>b.date===key).length+multi.filter(e=>covers(e,key)).length,days,current,'시간대 보기 날짜 선택'):'';
  const merged=all.filter(b=>b.members.length>1).length;
  const guide=`<div class="week-guide"><span>시간대별 일정 <small>· 이번 주 ${all.length+multi.length}건${merged?` · 여러 담당에 같은 일정 ${merged}건 묶음`:''}</small></span><span>${phone?'날짜를 골라 하루씩 보기 · ':''}시작 시각 기준 · 일정을 누르면 상세 보기</span></div>`;
  if(!all.length&&!multi.length){
    const filtered=$('#search').value.trim()||$('#kind').value||$('#team').value||activeGroup;
    return guide+nav+`<div class="empty">${filtered?'조건에 맞는 업무가 없습니다. 검색 또는 담당 필터를 변경해 주세요.':'이 주에 등록된 업무가 없습니다.'}</div>`;
  }
  const blocks=all.filter(b=>from<=b.date&&b.date<=to),hours=all.filter(b=>b.start).map(b=>b.start.hour);
  const first=Math.min(9,...hours),last=Math.max(17,...hours);
  const cell=(key,items,spans,time,label)=>`<td class="${key===todayKey?'is-today':''}">${spans.map(weekSpan).join('')}${items.map(timeTask).join('')||(spans.length?'':'<span class="sr-only">일정 없음</span>')}<button type="button" class="cell-add" data-add-date="${key}"${time?` data-add-time="${time}"`:''} aria-label="${key} ${esc(label)}에 일정 추가" title="이 시간에 일정 추가">${icon('plus')}</button></td>`;
  const row=(cls,label,count,lanes,cells)=>`<tr class="team-row ${cls}${lanes?' has-spans':''}"${lanes?` style="--lanes:${lanes}"`:''}><th scope="row" class="team-column"><span class="team-name">${label}</span><small>${count}건</small></th>${cells}</tr>`;
  let body='';
  const bars=laneBars(multi,from,to),untimed=blocks.filter(b=>!b.start);
  if(bars.length||untimed.length){
    const lanes=bars.reduce((n,b)=>Math.max(n,b.lane+1),0);
    body+=row('time-untimed','종일·시간 미정',untimed.length+bars.length,lanes,cols.map(d=>{const key=dateKey(d);return cell(key,untimed.filter(b=>b.date===key),bars.filter(b=>b.start===key),'','시간 미정');}).join(''));
  }
  for(let h=first;h<=last;h++){
    const items=blocks.filter(b=>b.start&&b.start.hour===h),time=String(h).padStart(2,'0')+':00';
    body+=row(`time-hour${items.length?'':' is-empty'}${h===12?' is-noon':''}`,`<time>${hourLabel(h)}</time>`,items.length,0,cols.map(d=>{const key=dateKey(d);return cell(key,items.filter(b=>b.date===key),[],time,hourLabel(h));}).join(''));
  }
  return guide+nav+`<div class="week-table-scroll${weekCompact?' is-compact':''}" tabindex="0" role="region" aria-label="시간대별 주간 일정 표${phone?'':', 가로 스크롤 가능'}"><table class="week-table time-grid${phone?' single-day':''}"><caption class="sr-only">시간대별 주간 일정, ${esc($('#period-title').textContent)}</caption><thead><tr><th scope="col" class="team-column">시간대 <small>일정 건수</small></th>${weekHeadCells(cols)}</tr></thead><tbody>${body}</tbody></table></div>`;
}

// --- 관내 학교: docs/schools.json (NEIS 학사일정, GitHub Actions가 6시간마다 갱신) + 시간표는 NEIS에서 바로 읽음 ---
let schools = {schools:[],events:[]}, schoolLevel = '', schoolCode = '', schoolGroups = [], lastTimetable = null;
// Open-API key carried over from the earlier school_date project; the same key is used by build_schools.py.
const NEIS = {base:'https://open.neis.go.kr/hub', key:'0796f4152d8046ecb4c8265f88ba748b', office:'K10'};
const TIMETABLE_ENDPOINT = {elementary:'elsTimetable', middle:'misTimetable', high:'hisTimetable'};
const LEVELS = [{id:'elementary',label:'초등학교'},{id:'middle',label:'중학교'},{id:'high',label:'고등학교'}];
const timetableCache = new Map(), classChoice = new Map();
const WEEKDAY = ['일','월','화','수','목','금','토'];
const schoolById = code => schools.schools.find(s=>s.code===code);
const levelLabel = id => LEVELS.find(l=>l.id===id)?.label||'';
const typeClass = t => t==='공휴일'?'holiday':t==='휴업일'?'closed':'event';
const gradesText = g => g&&g.length?g.join('·')+'학년':'';
const shortDate = d => `${d.getMonth()+1}.${d.getDate()}`;
const LEVEL_MARK = {elementary:'초', middle:'중', high:'고'};
function schoolsShown(){return schools.schools.filter(s=>(!schoolLevel||s.level===schoolLevel)&&(!schoolCode||s.code===schoolCode));}
function filterSchoolEvents(){const q=$('#search').value.trim().toLowerCase(),codes=new Set(schoolsShown().map(s=>s.code));return schools.events.filter(e=>codes.has(e.school)&&(!q||[e.title,e.content,schoolById(e.school)?.name].join(' ').toLowerCase().includes(q)));}
// Same date and event name (ignoring whitespace) across schools become one entry, so 추석 shows once for every school.
function groupSchoolEvents(events){
  const groups=new Map();
  for(const e of events){const key=JSON.stringify([e.date,e.title.normalize('NFC').replace(/\s+/gu,'')]);if(!groups.has(key))groups.set(key,{key,date:e.date,title:e.title,type:e.type,members:[]});groups.get(key).members.push(e);}
  return [...groups.values()];
}
function schoolChip(g){
  const one=g.members.length===1?schoolById(g.members[0].school):null,grades=[...new Set(g.members.map(m=>gradesText(m.grades)).filter(Boolean))],grade=grades.length===1?grades[0]:'';
  const who=schoolCode?(grade||'전 학년'):one?one.short:`${g.members.length}개교`;
  const tail=!schoolCode&&grade?` <small>${esc(grade)}</small>`:'';
  return `<button class="school-event ${one?'level-'+one.level:'level-mixed'}${typeClass(g.type)!=='event'?' type-'+typeClass(g.type):''}" data-school-group="${esc(g.key)}" title="${esc(g.title)}"><span class="school-event-who">${esc(who)}</span><span class="school-event-title">${esc(g.title)}${tail}${memoMarkFor(schoolMemoKey(g))}</span></button>`;
}
// 공휴일·휴업일 are day-wide, so they sit under the date as tags rather than in the event list.
function schoolFlag(g){
  const n=!schoolCode&&g.members.length>1?`<small>${g.members.length}교</small>`:'';
  return `<button class="day-flag type-${typeClass(g.type)}" data-school-group="${esc(g.key)}" title="${esc(g.title)}">${esc(g.title)}${n}</button>`;
}
function renderSchool(){
  $('#period-title').textContent=`${cursor.getFullYear()}년 ${cursor.getMonth()+1}월`;
  if(!schools.schools.length){schoolGroups=[];$('#calendar').innerHTML='<div class="empty"><strong>학교 정보를 아직 불러오지 못했습니다</strong>동기화가 한 번 실행되면 관내 학교의 학사일정이 표시됩니다.</div>';return [];}
  const month=dateKey(cursor).slice(0,7),groups=groupSchoolEvents(filterSchoolEvents());schoolGroups=groups;
  const allActive=!schoolLevel&&!schoolCode;
  const school=schoolById(schoolCode);
  const segments=`<div class="school-segments" role="group" aria-label="학교급 선택"><button data-level="" aria-pressed="${allActive}" class="${allActive?'active':''}">전체 <small>${schools.schools.length}</small></button>${LEVELS.map(l=>{const on=schoolLevel===l.id&&!schoolCode;return `<button data-level="${l.id}" aria-pressed="${on}" class="level-${l.id} ${on?'active':''}"><span class="category-dot"></span>${l.label} <small>${schools.schools.filter(s=>s.level===l.id).length}</small></button>`;}).join('')}</div>`;
  const picker=`<label class="school-picker${school?' has-school level-'+school.level:''}"><select id="school-select" aria-label="학교 선택"><option value="">학교 선택 · 시간표 보기</option>${LEVELS.map(l=>`<optgroup label="${l.label}">${schools.schools.filter(s=>s.level===l.id).map(s=>`<option value="${s.code}"${s.code===schoolCode?' selected':''}>${esc(s.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  const controls=`<div class="school-bar">${segments}${picker}</div>`;
  const shown=schoolsShown().length,dayWide=g=>typeClass(g.type)!=='event'&&(!!schoolCode||new Set(g.members.map(m=>m.school)).size*2>shown);
  const meta=school?[school.tel&&`<span>${icon('phone')} ${esc(school.tel)}</span>`,school.address&&`<span>${esc(school.address)}</span>`,school.homepage&&`<a href="${esc(school.homepage)}" target="_blank" rel="noopener">홈페이지 ${icon('external')}</a>`].filter(Boolean).join(''):'';
  const info=school?`<div class="school-card level-${school.level}"><span class="school-card-mark" aria-hidden="true">${LEVEL_MARK[school.level]||'학'}</span><div class="school-card-body"><div class="school-card-title"><h3>${esc(school.name)}</h3><span class="badge">${esc([school.level_label,school.kind].filter(Boolean).join(' · '))}</span></div>${meta?`<div class="school-card-meta">${meta}</div>`:''}</div><button type="button" class="school-clear" data-level="">전체 학교 보기</button></div>`
    :'<div class="school-guide"><span>학교를 고르면 그 학교의 학사일정과 주간 시간표를 볼 수 있습니다. 같은 날 같은 행사는 하나로 묶어 학교 수를 표시합니다.</span><span class="school-legend"><span><i class="type-holiday"></i>공휴일</span><span><i class="type-closed"></i>휴업일</span></span></div>';
  const first=new Date(cursor.getFullYear(),cursor.getMonth(),1),start=plus(first,-first.getDay());
  const cells=Math.ceil((first.getDay()+new Date(cursor.getFullYear(),cursor.getMonth()+1,0).getDate())/7)*7;
  let html='<div class="month-scroll school-month" tabindex="0" role="region" aria-label="관내 학교 학사일정 달력"><div class="weekdays">'+WEEKDAY.map(x=>`<span>${x}</span>`).join('')+'</div><div class="month-grid">';
  for(let i=0;i<cells;i++){
    const d=plus(start,i),key=dateKey(d),items=groups.filter(g=>g.date===key),flags=items.filter(dayWide),plain=items.filter(g=>!dayWide(g));
    html+=`<div class="day ${d.getMonth()!==cursor.getMonth()?'outside':''} ${selected===key?'selected':''} ${flags.some(g=>typeClass(g.type)==='holiday')?'holiday':''}" data-day="${key}"><button class="day-number ${key===todayKey?'today':''}" data-date="${key}" aria-pressed="${selected===key}" aria-label="${key} 학사일정 ${items.length}건">${d.getDate()}</button>${flags.length?`<div class="day-flags">${flags.map(schoolFlag).join('')}</div>`:''}<div class="month-events">${plain.slice(0,3).map(schoolChip).join('')}</div><div class="month-day-footer">${plain.length>3?`<button class="more" data-date="${key}">+${plain.length-3}건 더 보기</button>`:''}</div></div>`;
  }
  html+='</div></div>';
  const timetable=school?`<section class="timetable-section"><div class="timetable-head"><h3>주간 시간표</h3><span id="timetable-week"></span></div><div id="timetable"></div></section>`:'';
  $('#calendar').innerHTML=controls+info+html+timetable;
  if(school)renderTimetable(school);
  return groups.filter(g=>g.date.startsWith(month));
}
function renderSchoolSearch(q){
  $('#period-title').textContent='검색 결과';
  const groups=groupSchoolEvents(filterSchoolEvents()).sort((a,b)=>a.date.localeCompare(b.date)),days=new Map();schoolGroups=groups;
  for(const g of groups){if(!days.has(g.date))days.set(g.date,[]);days.get(g.date).push(g);}
  $('#calendar').innerHTML=searchList([...days],q,g=>{const one=g.members.length===1?schoolById(g.members[0].school):null,where=!schoolCode&&g.members.length===schools.schools.length?'관내 전체 학교':g.members.map(m=>schoolById(m.school)?.short||m.school).join(' · ');return `<button class="search-item school-search-item ${one?'level-'+one.level:'level-mixed'}${typeClass(g.type)!=='event'?' type-'+typeClass(g.type):''}" data-school-group="${esc(g.key)}"><span class="search-time">${esc(g.type||'학사일정')}</span><span class="search-main"><strong>${esc(g.title)}${memoMarkFor(schoolMemoKey(g))}</strong><span class="event-meta">${esc(where)}</span></span></button>`;});
  return groups;
}
const schoolScope = () => schoolCode?schoolById(schoolCode)?.short:schoolLevel?levelLabel(schoolLevel):'관내 전체';
const setDayTitle = () => {$('#selected-title').innerHTML=esc(displayDate(parseDate(selected)))+(holidays.has(selected)?` <span class="holiday-tag">${esc(holidays.get(selected))}</span>`:'');renderDayWeather();};
function renderSchoolDay(){
  const groups=schoolGroups.filter(g=>g.date===selected),scope=schoolScope();
  $('#day-kind-controls').hidden=true;$('#day-kind-controls').innerHTML='';
  setDayTitle();
  $('#selected-count').textContent=`학사일정 · ${groups.length}건 · ${scope}`;
  $('#day-events').innerHTML=groups.map(g=>{
    const names=g.members.map(m=>schoolById(m.school)?.short||m.school),grades=[...new Set(g.members.map(m=>gradesText(m.grades)).filter(Boolean))];
    const where=!schoolCode&&g.members.length===schools.schools.length?'관내 전체 학교':names.join(' · ');
    return `<button class="day-event school-day-event type-${typeClass(g.type)}" data-school-group="${esc(g.key)}"><span class="badge school-badge">${esc(g.type||'학사일정')}</span><h3>${esc(g.title)}</h3><div class="event-meta">${esc(where)}${grades.length?'<br>'+esc(grades.join(' · ')):''}</div>${memoLine(schoolMemoKey(g))}</button>`;
  }).join('')||'<div class="empty">등록된 학사일정이 없습니다.</div>';
}
function showSchoolDetail(key,anchor=null){
  const rect=anchor?.getBoundingClientRect(),g=schoolGroups.find(x=>x.key===key);if(!g)return;
  $('#detail-kind').textContent=g.type||'학사일정';$('#detail-kind').className='badge school-badge type-'+typeClass(g.type);$('#detail-title').textContent=g.title;
  $('#detail-meta').innerHTML=[displayDate(parseDate(g.date)),`${g.members.length}개교`,'출처: NEIS 교육정보 개방 포털 학사일정'].map(v=>`<div>${esc(v)}</div>`).join('');
  $('#detail-body').hidden=true;$('#detail-source').hidden=true;$('#detail-related').hidden=false;
  $('#detail-related').innerHTML=g.members.map(m=>{const s=schoolById(m.school);return `<article class="related-event"><h3>${esc(s?.name||m.school)}</h3><p>${esc([m.type,gradesText(m.grades)||'전 학년',m.content].filter(Boolean).join(' · '))}</p>${s?.homepage?`<a href="${esc(s.homepage)}" target="_blank" rel="noopener">학교 홈페이지 ${icon('external')}</a>`:''}</article>`;}).join('');
  $('#detail-edit').hidden=true;$('#detail-delete').hidden=true;
  const where=!schoolCode&&g.members.length===schools.schools.length?'관내 전체 학교':[...new Set(g.members.map(m=>schoolById(m.school)?.short||m.school))].join(' · ');
  setDetailExtras(schoolMemoKey(g),{date:g.date,title:g.title},()=>gcalUrl({date:g.date,title:g.title},[[g.type||'학사일정',where].filter(Boolean).join(' · '),memoText(schoolMemoKey(g))&&'내 메모: '+memoText(schoolMemoKey(g))].filter(Boolean).join('\n'),'',pageLink('school',g.date)));
  openDetail(anchor,rect);
}
// One request per school and week (Mon–Sat, every class); the class is chosen on the page.
async function fetchTimetable(school,start){
  const endpoint=TIMETABLE_ENDPOINT[school.level];if(!endpoint)throw Error('이 학교 종류의 시간표는 NEIS에서 제공하지 않습니다.');
  const rows=[];
  for(let page=1;page<=5;page++){
    const url=new URL(`${NEIS.base}/${endpoint}`);
    Object.entries({KEY:NEIS.key,Type:'json',pIndex:page,pSize:1000,ATPT_OFCDC_SC_CODE:NEIS.office,SD_SCHUL_CODE:school.code,TI_FROM_YMD:dateKey(start).replaceAll('-',''),TI_TO_YMD:dateKey(plus(start,5)).replaceAll('-','')}).forEach(([k,v])=>url.searchParams.set(k,v));
    const r=await fetch(url);if(!r.ok)throw Error(`NEIS 응답 ${r.status}`);
    const p=await r.json(),code=p.RESULT?.CODE||p[endpoint]?.[0]?.head?.find(h=>h.RESULT)?.RESULT?.CODE;
    if(code==='INFO-200')break;
    if(code!=='INFO-000')throw Error(p.RESULT?.MESSAGE||`NEIS 응답 오류 ${code||'형식'}`);
    const got=p[endpoint]?.[1]?.row||[];rows.push(...got);if(got.length<1000)break;
  }
  // NEIS pads unused periods with empty rows and Saturdays with 토요휴업일; keep only real lessons.
  const lessons=rows.filter(r=>(r.ITRT_CNTNT||'').trim()&&r.ITRT_CNTNT.trim()!=='토요휴업일').map(r=>({date:`${r.ALL_TI_YMD.slice(0,4)}-${r.ALL_TI_YMD.slice(4,6)}-${r.ALL_TI_YMD.slice(6,8)}`,grade:String(r.GRADE||''),cls:String(r.CLASS_NM||''),dept:(r.DDDEP_NM||'').trim(),room:(r.CLRM_NM||'').trim(),period:Number(r.PERIO),subject:r.ITRT_CNTNT.trim()}));
  // Vocational practice-room rows carry no class name; attach them to the department's class when that is unambiguous.
  for(const r of lessons.filter(r=>!r.cls)){const c=[...new Set(lessons.filter(x=>x.cls&&x.grade===r.grade&&x.dept===r.dept).map(x=>x.cls))];if(c.length===1)r.cls=c[0];}
  return lessons;
}
async function renderTimetable(school){
  const start=weekStart(parseDate(selected)),key=`${school.code}:${dateKey(start)}`;
  $('#timetable-week').textContent=`${shortDate(start)} – ${shortDate(plus(start,4))} · 달력에서 날짜를 누르면 그 주로 이동`;
  if(!timetableCache.has(key)){$('#timetable').innerHTML='<div class="empty">NEIS에서 시간표를 불러오는 중입니다…</div>';timetableCache.set(key,fetchTimetable(school,start).catch(e=>{timetableCache.delete(key);throw e;}));}
  let rows;
  try{rows=await timetableCache.get(key);}
  catch(e){if(current())$('#timetable').innerHTML=`<div class="empty"><strong>시간표를 불러오지 못했습니다</strong>${esc(e.message||'NEIS 연결을 확인해 주세요.')}</div>`;return;}
  if(current())drawTimetable(school,start,rows);
  function current(){return view==='school'&&$('#timetable')&&schoolCode===school.code&&dateKey(weekStart(parseDate(selected)))===dateKey(start);}
}
function drawTimetable(school,start,rows){
  const box=$('#timetable');if(!box)return;lastTimetable={school,start,rows};
  if(!rows.length){box.innerHTML='<div class="empty"><strong>이 주의 시간표가 없습니다</strong>NEIS에 아직 등록되지 않았거나 방학·휴업 기간일 수 있습니다.</div>';return;}
  // A class is grade + class name + department (vocational schools reuse class names across departments).
  const classes=[...new Map(rows.map(r=>[`${r.grade}|${r.cls}|${r.dept}`,{id:`${r.grade}|${r.cls}|${r.dept}`,grade:r.grade,cls:r.cls,dept:r.dept,label:r.cls?`${r.grade}-${r.cls}`:`${r.grade}학년`}])).values()].sort((a,b)=>Number(a.grade)-Number(b.grade)||a.dept.localeCompare(b.dept,'ko')||(Number(a.cls)-Number(b.cls))||a.cls.localeCompare(b.cls,'ko'));
  let pick=classes.find(c=>c.id===classChoice.get(school.code))||classes[0];classChoice.set(school.code,pick.id);
  const mine=rows.filter(r=>r.grade===pick.grade&&r.cls===pick.cls&&r.dept===pick.dept);
  const days=Array.from({length:6},(_,i)=>plus(start,i)).filter((d,i)=>i<5||mine.some(r=>r.date===dateKey(d)));
  const periods=[...new Set(mine.map(r=>r.period))].sort((a,b)=>a-b);
  const chips=`<div class="week-group-controls class-controls" role="group" aria-label="학급 선택">${classes.map(c=>`<button data-class="${esc(c.id)}" aria-pressed="${c===pick}" class="${c===pick?'active':''}">${esc(c.label)}${c.dept?` <small>${esc(c.dept)}</small>`:''}</button>`).join('')}</div>`;
  const table=`<div class="timetable-scroll"><table class="timetable"><caption class="sr-only">${esc(school.name)} ${esc([pick.label,pick.dept].filter(Boolean).join(' '))} 주간 시간표</caption><thead><tr><th scope="col">교시</th>${days.map(d=>`<th scope="col" class="${dateKey(d)===todayKey?'is-today':''}">${WEEKDAY[d.getDay()]}<small>${shortDate(d)}</small></th>`).join('')}</tr></thead><tbody>${periods.map(p=>`<tr><th scope="row">${p}</th>${days.map(d=>`<td class="${dateKey(d)===todayKey?'is-today':''}">${mine.filter(r=>r.date===dateKey(d)&&r.period===p).map(r=>esc(r.subject)+(r.room&&r.room!==r.cls&&!/^\d+$/.test(r.room)?`<small>${esc(r.room)}</small>`:'')).join('<br>')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  box.innerHTML=chips+table;
}

// Picking a day lists its 주간업무, or its 월중행사 when the day has only those (the 구분 filter wins when set).
const kindFor = date => {if($('#kind').value)return $('#kind').value;const n=monthItems(filterEvents(),date);return !n.weekly.length&&n.monthly.length?'monthly':'weekly';};
function renderDay(events){
  if(view==='school')return renderSchoolDay();
  const daily=events.filter(e=>covers(e,selected)&&(view!=='month'||e.kind===dayKind)),items=(view==='month'?groupEvents(daily):daily.slice()).sort(compareDaily);
  const counts=monthItems(events,selected);
  $('#day-kind-controls').hidden=view!=='month';
  $('#day-kind-controls').innerHTML=view==='month'?['weekly','monthly'].map(kind=>`<button data-day-kind="${kind}" aria-pressed="${dayKind===kind}">${kind==='monthly'?'월중행사':'주간업무'} <strong>${counts[kind].length}</strong></button>`).join(''):'';
  setDayTitle();
  $('#selected-count').textContent=`${view==='month'?(dayKind==='weekly'?'주간업무':'월중행사'):(selected===todayKey?'오늘의 업무':'선택한 날의 업무')} · ${items.length}건${view==='month'&&items.length<daily.length?' · 중복 묶음':''}`;
  const hasLeader=items.some(isLeaderEvent)&&items.some(e=>!isLeaderEvent(e));
  let splitDone=false;
  $('#day-events').innerHTML=items.map(e=>{
    const members=sortMembers(e.members||[e]),lead=members[0],rank=eventLeaderRank(e),leader=rank<LEADERS.length;
    const divider=hasLeader&&!leader&&!splitDone?(splitDone=true,'<div class="day-section-label" role="separator"><span>부서별 일정 · 시간순</span></div>'):'';
    const values=fn=>[...new Set(members.map(fn).filter(Boolean))].join(' · ');
    const teams=values(x=>x.team||kindLabel(x)),ranges=values(rangeText),times=values(x=>x.time),places=values(x=>x.place),owners=values(x=>x.owner),pairLines=members.some(x=>slotsOf(x))?[...new Set(members.flatMap(x=>slotsOf(x)?slotsOf(x).map(slotText):[[x.time,x.place].filter(Boolean).join(' ')].filter(Boolean)))]:null;
    const meta=[ranges&&`<span>${esc(ranges)}</span>`,...(pairLines?pairLines.map(t=>`<span>${icon('clock')}${esc(t)}</span>`):[places&&`<span>${icon('pin')}${esc(places)}</span>`]),owners&&`<span>${icon('person')}${esc(owners)}</span>`,members.length>1&&`<span>원본 ${members.length}건 보기</span>`].filter(Boolean).join('');
    const showBadge=!(view==='month'&&e.kind==='monthly');
    const heading=(showBadge||(!pairLines&&times))?`<span class="event-heading">${showBadge?`<span class="badge ${e.kind} category-badge">${esc(teams)}</span>`:''}${!pairLines&&times?`<span class="event-time">${icon('clock')}${esc(times)}</span>`:''}</span>`:'';
    return `${divider}<button class="day-event category-${groupFor(lead)}${leader?' is-leader':''}${rank===0?' is-chief':''}" data-event="${esc(e.id)}" ${view==='month'?'data-merged="true"':''}>${heading}<h3>${esc(e.title)}</h3>${meta?`<span class="event-meta">${meta}</span>`:''}${memoLine(memoKey(e))}</button>`;
  }).join('')||'<div class="empty">등록된 일정이 없습니다.</div>';
}
const fmtTime=v=>v?new Date(v).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
const sourceStatus=s=>status?.sources?.[s.id]||null;
function renderSources(){$('#source-links').innerHTML=data.sources.map(s=>{const st=sourceStatus(s);return `<a class="source-link${st&&st.ok===false?' has-error':''}" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ${icon('external')}<small>${s.tabs.length}개 탭 · ${s.count}건 · 일정 최종 변경 ${esc(fmtTime(s.data_at)||'미상')}${st&&st.ok===false?' · <b>최근 수집 실패</b>':''}</small></a>`;}).join('')||'<div class="empty">등록된 시트가 없습니다.<br>sources.json에 시트 주소를 추가하세요.</div>';const problems=[...(status?.failures||[]),...data.sources.flatMap(s=>(s.warnings||[]).map(w=>s.label+' · '+w)),...(schools.errors||[]).map(w=>'학교 일정 · '+w),...(weatherInfo?.errors||[]).map(w=>'날씨 · '+w)];const weatherStatus=weatherInfo?`날씨(기상청 단기예보) · ${esc(weatherInfo.place||'')} · ${weather.size?esc(weatherIssued())+' · '+weather.size+'일치':'<b>읽지 못함</b>'} · 확인 ${esc(fmtTime(weatherInfo.checked_at))}`:'';$('#weather-status').hidden=!weatherStatus;$('#weather-status').innerHTML=weatherStatus;const schoolStatus=schools.checked_at?`관내 학교 학사일정(NEIS) · ${schools.schools.length}개교 · ${schools.events.length}건 · 확인 ${esc(fmtTime(schools.checked_at))} · 내용 변경 ${esc(fmtTime(schools.updated_at)||'미상')}${schools.errors?.length?` · <b>읽지 못한 학교 ${schools.errors.length}</b>`:''}`:'';$('#school-status').hidden=!schoolStatus;$('#school-status').innerHTML=schoolStatus;$('#registry-link').hidden=!data.registry_sheet;if(data.registry_sheet)$('#registry-link').href=data.registry_sheet;$('#sync-warnings').hidden=!problems.length;$('#sync-warnings').innerHTML=problems.length?`<details><summary>확인 사항 ${problems.length}건</summary><ul>${problems.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></details>`:'';$('#open-sources')?.classList.toggle('has-issue',!!problems.length);const checked=status?.checked_at,updated=data.updated_at;$('#sync-label').textContent=!data.sources.length?'연결된 시트가 없습니다':(checked?`마지막 동기화 ${fmtTime(checked)} · `:'')+`일정 최종 변경 ${fmtTime(updated)||'미상'}`+(fsEvents.length?` · 직접 입력 ${fsEvents.length}건`:'');}
const STALE_SYNC_HOURS = 48;
function staleHours(){if(!status?.checked_at)return 0;return (Date.now()-new Date(status.checked_at).getTime())/36e5;}
// Bound every request (including its JSON body), and share a refresh already in progress.
async function fetchJSON(path,stamp){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(`${path}?t=${stamp}`,{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw Error(`${path}: ${response.status}`);
    return await response.json();
  }finally{clearTimeout(timer);}
}
let pendingLoad=null;
function load(){
  if(refreshToday())render(true);
  if(pendingLoad)return pendingLoad;
  const button=$('#refresh');
  button.disabled=true;button.setAttribute('aria-busy','true');button.setAttribute('aria-label','새로고침 중');button.title='새로고침 중';
  pendingLoad=loadData().finally(()=>{
    pendingLoad=null;
    button.disabled=false;button.removeAttribute('aria-busy');button.setAttribute('aria-label','새로고침');button.title='새로고침';
  });
  return pendingLoad;
}
async function loadData(){
  try{
    const stamp=Date.now();
    const [next,nextStatus,live,nextSchools,nextWeather]=await Promise.all([
      fetchJSON('data.json',stamp),
      ...['status.json','version.json','schools.json','weather.json'].map(path=>fetchJSON(path,stamp).catch(()=>null))
    ]);
    const mine=new URL(document.querySelector('script[src*="app.js"]').src).searchParams.get('v');
    if(live&&live['app.js']&&mine&&live['app.js']!==mine){location.reload();return;}
    // Validate before replacing the last successful snapshot. Optional resources may fail independently.
    if(!next||!Array.isArray(next.events)||!Array.isArray(next.sources))throw Error('일정 데이터 형식 오류');
    data=next;sheetEvents=next.events;mergeEvents();
    if(nextStatus&&typeof nextStatus.checked_at==='string')status=nextStatus;
    if(nextSchools&&Array.isArray(nextSchools.schools)&&Array.isArray(nextSchools.events)){
      schools=nextSchools;holidays=buildHolidays(nextSchools);
    }
    setWeather(nextWeather);
    const old=$('#team').value;
    $('#team').innerHTML='<option value="">전체 담당</option>'+TEAM_GROUPS.map(g=>`<optgroup label="${esc(g.label)}">${g.teams.map(t=>`<option>${esc(t)}</option>`).join('')}</optgroup>`).join('')+[...new Set(data.events.map(e=>e.team).filter(t=>t&&!TEAM_GROUPS.some(g=>g.teams.includes(t))))].map(t=>`<option>${esc(t)}</option>`).join('');
    if([...$('#team').options].some(o=>o.value===old))$('#team').value=old;
    const hours=staleHours();
    notice(!data.sources.length?'아직 연결된 시트가 없습니다. sources.json에 업무계획 시트 주소를 등록하세요.':hours>STALE_SYNC_HOURS?`마지막 자동 확인은 ${fmtTime(status.checked_at)}입니다. 그 뒤 원본 시트에 생긴 변경은 아직 반영되지 않았을 수 있습니다.`:status&&status.ok===false?'일부 시트의 최근 수집에 실패했습니다. 해당 시트는 마지막 성공 데이터를 표시합니다. 자세한 내용은 연결된 계획표에서 확인하세요.':'',!data.sources.length?'연결된 계획표가 없습니다':hours>STALE_SYNC_HOURS?'자동 동기화가 지연되고 있습니다':'일부 계획표를 읽지 못했습니다');
    render(true);renderSources();
  }catch{
    notice('데이터를 불러오지 못했습니다. 기존에 불러온 일정은 유지됩니다. 네트워크 연결을 확인한 후 새로고침해 주세요.','일정을 불러오지 못했습니다');
    if(!data.updated_at)$('#sync-label').textContent='데이터를 불러오지 못했습니다';
  }
}
function showDetail(id,merged=false,anchor=null){const rect=anchor?.getBoundingClientRect();hideMonthPreview();const e=data.events.find(e=>e.id===id);if(!e)return;$('#detail-kind').textContent=kindLabel(e);$('#detail-kind').className='badge '+e.kind;$('#detail-title').textContent=e.title;$('#detail-meta').innerHTML=[displayDate(parseDate(e.date))+(isMulti(e)?' – '+displayDate(parseDate(e.endDate)):'')+(!slotsOf(e)&&e.time?' · '+e.time:''),...(slotsOf(e)?slotsOf(e).map(s=>'시간: '+slotText(s)):[]),e.team&&'담당 분야: '+e.team,!slotsOf(e)&&e.place&&'장소: '+e.place,e.owner&&'담당자: '+e.owner,isOwn(e)?'출처: 화면에서 직접 입력'+(e.updated_at?' · 마지막 수정 '+fmtTime(e.updated_at):''):'출처: '+e.tab+' · '+e.cell].filter(Boolean).map(v=>`<div>${esc(v)}</div>`).join('');const squash=s=>String(s||'').replace(/\s+/g,'');const body=squash(e.description)&&squash(e.description)!==squash(e.title)?e.description.trim():'';$('#detail-body').textContent=body;$('#detail-source').href=sourceUrl(e);const members=Array.isArray(merged)?merged.map(id=>data.events.find(x=>x.id===id)).filter(Boolean):merged?filterEvents().filter(x=>x.kind===e.kind&&eventKey(x)===eventKey(e)):[e];
const multiple=members.length>1;
$('#detail-related').hidden=!multiple;$('#detail-body').hidden=multiple||!body;$('#detail-source').hidden=multiple||isOwn(e);$('#detail-edit').hidden=$('#detail-delete').hidden=multiple||!isOwn(e);$('#detail-edit').dataset.id=$('#detail-delete').dataset.id=e.id;
if(multiple){
  const ordered=sortMembers(members);
  $('#detail-kind').textContent=[...new Set(ordered.map(kindLabel))].join(' · ');
  $('#detail-meta').textContent=displayDate(parseDate(e.date))+' · 같은 제목의 원본 '+ordered.length+'건';
  $('#detail-related').innerHTML=ordered.map(x=>`<article class="related-event"><h3>${esc(x.team||kindLabel(x))}</h3><p>${esc([rangeText(x),slotsOf(x)?slotsOf(x).map(slotText).join(' / '):x.time,slotsOf(x)?'':x.place,x.owner].filter(Boolean).join(' · '))}</p><pre>${esc(x.description||x.title)}</pre>${isOwn(x)?`<button type="button" data-edit="${esc(x.id)}">화면에서 직접 입력한 일정 · 수정 ${icon('edit')}</button>`:`<a href="${esc(sourceUrl(x))}" target="_blank" rel="noopener">${esc(x.tab)} · ${esc(x.cell)} 원문 보기 ${icon('external')}</a>`}</article>`).join('');
}else $('#detail-related').innerHTML='';
const lead=multiple?sortMembers(members)[0]:e;
setDetailExtras(memoKey(e),{date:e.date,title:e.title},()=>gcalUrl(lead,gcalDetails(lead,members,memoOf(e)),gcalPlace(members),pageLink('month',e.date)));
openDetail(anchor,rect);}
// 상세 보기는 누른 일정 옆에 뜨는 작은 카드다(구글 캘린더처럼 배경을 가리지 않음). 좁은 화면에서는 아래에서 올라오는 시트로 연다.
let detailAnchor = null;
// 상세 카드 아래쪽의 '내 메모'와 'Google 캘린더에 추가'. 메모는 입력하는 대로 저장하고, 캘린더 주소에도 바로 반영한다.
let memoTarget = null, memoDirty = false, detailLink = null;
const pageLink = (v,date) => {try{return location.origin&&location.origin!=='null'?location.origin+location.pathname+routeHash(v,date):'';}catch{return '';}};
function setDetailExtras(key,info,link){
  memoTarget={key,info};detailLink=link;
  const box=$('#memo-text');box.value=memoText(key);
  $('#memo-status').textContent='';$('#memo-clear').hidden=!box.value;$('#detail-gcal').href=link();
}
function commitMemo(){
  if(!memoTarget)return;
  const box=$('#memo-text'),ok=writeMemo(memoTarget.key,box.value,memoTarget.info);
  memoDirty=true;
  $('#memo-status').textContent=!box.value.trim()?'':ok?'이 브라우저에 저장했습니다':'이 브라우저가 저장을 막고 있어, 창을 닫으면 메모가 사라집니다';
  $('#memo-clear').hidden=!box.value;
  if(detailLink)$('#detail-gcal').href=detailLink();
}
function openDetail(anchor,rect){
  const box=$('#detail');if(box.open)box.close();
  detailAnchor=anchor&&!anchor.closest('#month-preview')?anchor:null;
  box.classList.toggle('sheet',compactScreen.matches||!rect);
  if(box.classList.contains('sheet')){box.style.left=box.style.top='';box.showModal();return;}
  box.show();placeDetail(rect);$('#detail-title').focus({preventScroll:true});
}
function placeDetail(rect){
  const box=$('#detail'),gap=8,m=12,w=box.offsetWidth,h=box.offsetHeight;let x,y;
  if(rect.right+gap+w<=innerWidth-m)x=rect.right+gap;
  else if(rect.left-gap-w>=m)x=rect.left-gap-w;
  if(x!==undefined)y=rect.top;
  else{x=rect.left;y=innerHeight-rect.bottom-gap-m>=h||rect.top<innerHeight-rect.bottom?rect.bottom+gap:rect.top-gap-h;}
  box.style.left=Math.max(m,Math.min(x,innerWidth-w-m))+'px';box.style.top=Math.max(m,Math.min(y,innerHeight-h-m))+'px';
}
function moveDetail(){
  const box=$('#detail');if(!box.open||box.classList.contains('sheet')||!detailAnchor?.isConnected)return;
  const r=detailAnchor.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)box.close();else placeDetail(r);
}
// Focus leaving both the trigger and the preview (keyboard users tabbing away) closes it; a mouse resting on either keeps it.
document.addEventListener('focusin',e=>{if(monthPreviewAnchor&&!e.target.closest('[data-month-preview],#month-preview'))hideMonthPreview();});
document.addEventListener('focusout',e=>{if(e.target.closest('[data-month-preview],#month-preview'))deferHideMonthPreview();});
// Phones get the compact month (dots and counts), a bottom sheet for details and the floating add button.
const compactScreen = window.matchMedia('(max-width:560px)');
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)&&!$('#sources').open&&!$('#editor').open){e.preventDefault();$('#search')?.focus();return;}if(e.key!=='Escape')return;if(monthPreviewAnchor){const anchor=monthPreviewAnchor;if($('#month-preview')?.contains(document.activeElement))anchor.focus({preventScroll:true});hideMonthPreview();return;}const box=$('#detail');if(box.open&&!box.classList.contains('sheet'))box.close();});
document.addEventListener('pointerdown',e=>{if(monthPreviewAnchor&&!e.target.closest('[data-month-preview],#month-preview'))hideMonthPreview();const box=$('#detail');if(box.open&&!box.classList.contains('sheet')&&!e.target.closest('#detail,#toast'))box.close();});
document.addEventListener('scroll',e=>{if(e.target.closest?.('#month-preview,#detail'))return;positionMonthPreview();moveDetail();},true);
let fitFrame = 0;
window.addEventListener('resize',()=>{hideMonthPreview();const box=$('#detail');if(box.open&&!box.classList.contains('sheet'))box.close();cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(fitMonth);});
// Closing the card returns focus to the event it came from, unless the click already moved focus somewhere else.
$('#detail').addEventListener('close',()=>{if(document.activeElement===document.body&&detailAnchor?.isConnected)detailAnchor.focus({preventScroll:true});});
// A changed memo shows up in the lists once the card closes; the card's anchor is found again in the redrawn list.
$('#detail').addEventListener('close',()=>{
  if(!memoDirty)return;memoDirty=false;
  const a=detailAnchor?.isConnected?detailAnchor:null,scope=a?.closest('#day-events')?'#day-events':'#calendar',attr=a?.dataset.event!==undefined?'event':'schoolGroup',id=a?.dataset[attr],focused=!!a&&document.activeElement===a;
  render(true);
  const again=id!==undefined?[...document.querySelectorAll(scope+' [data-'+(attr==='event'?'event':'school-group')+']')].find(x=>x.dataset[attr]===id):null;
  if(again){detailAnchor=again;if(focused)again.focus({preventScroll:true});}
});
$('#memo-text').addEventListener('input',commitMemo);
$('#memo-clear').onclick=()=>{
  const target=memoTarget,old=target?memoText(target.key):'';
  $('#memo-text').value='';commitMemo();$('#memo-text').focus();
  if(old)toast('메모를 지웠습니다.',()=>{writeMemo(target.key,old,target.info);if($('#detail').open&&memoTarget?.key===target.key){$('#memo-text').value=old;commitMemo();}else render(true);});
};
// Another tab of this browser changed a memo: show it here too (without touching a memo being typed).
window.addEventListener('storage',e=>{
  if(e.key!==MEMO_STORE)return;
  memos=readStoredMemos()||memos;
  if($('#detail').open&&memoTarget&&document.activeElement!==$('#memo-text')){$('#memo-text').value=memoText(memoTarget.key);$('#memo-clear').hidden=!$('#memo-text').value;if(detailLink)$('#detail-gcal').href=detailLink();}
  render(true);
});
// 주소와 화면 상태: 보기나 기간이 바뀌면 기록을 남기고(뒤로 가기), 같은 기간 안에서 날짜만 고르면 주소만 고친다.
let routeKey = '';
function applyRoute(){
  const r=parseRoute(location.hash)||{view:'month',date:todayKey,extra:''};
  view=r.view;if(r.date){selected=r.date;cursor=parseDate(r.date);}
  schoolLevel=LEVELS.some(l=>l.id===r.extra)?r.extra:'';schoolCode=schoolLevel?'':r.extra;activeGroup='';
}
function writeRoute(){
  const extra=view==='school'?schoolCode||schoolLevel:'',hash=routeHash(view,selected,extra),period=[view,view==='week'?dateKey(weekStart(cursor)):dateKey(cursor).slice(0,7),extra].join('|');
  if(location.hash!==hash)history[routeKey&&routeKey!==period?'pushState':'replaceState'](null,'',hash);
  routeKey=period;
}
window.addEventListener('popstate',()=>{applyRoute();render();});
document.addEventListener('click',e=>{const layout=e.target.closest('[data-week-layout]');if(layout){weekLayout=layout.dataset.weekLayout;savePreference('goseong-week-layout',weekLayout);render(true);$(`[data-week-layout="${weekLayout}"]`)?.focus({preventScroll:true});return;}const density=e.target.closest('[data-week-density]');if(density){weekCompact=!weekCompact;savePreference('goseong-week-compact',String(weekCompact));render(true);$('[data-week-density]')?.focus({preventScroll:true});return;}const ed=e.target.closest('[data-edit]');if(ed){$('#detail').close();openEditor(ed.dataset.edit);return;}const add=e.target.closest('[data-add-date]');if(add){selected=add.dataset.addDate;render(true);openEditor(null,{kind:add.dataset.addKind,team:add.dataset.addTeam,time:add.dataset.addTime});return;}if(e.target.closest('[data-close-preview]')){const anchor=monthPreviewAnchor;hideMonthPreview();anchor?.focus({preventScroll:true});return;}const trigger=e.target.closest('[data-month-preview]');if(trigger&&monthPreviewAnchor===trigger){hideMonthPreview();return;}const dayControl=e.target.closest('[data-day-kind]');if(dayControl){dayKind=dayControl.dataset.dayKind;if(dayControl.dataset.date)selected=dayControl.dataset.date;render(true);$('#day-events').scrollTop=0;if(dayControl.dataset.date){const again=trigger&&$(`[data-month-preview="${trigger.dataset.monthPreview}"][data-date="${trigger.dataset.date}"]`);if(again&&!compactScreen.matches){again.focus({preventScroll:true});showMonthPreview(again);}else{$('#selected-title').focus({preventScroll:true});if(window.matchMedia('(max-width:850px)').matches)$('.day-panel').scrollIntoView({behavior:'smooth',block:'start'});}}return;}const group=e.target.closest('[data-group]');if(group){activeGroup=group.dataset.group;$('#team').value='';$('#kind').value='';render();return;}const sg=e.target.closest('[data-school-group]');if(sg)return showSchoolDetail(sg.dataset.schoolGroup,sg);const go=e.target.closest('[data-goto]');if(go){$('#search').value='';selected=go.dataset.goto;cursor=parseDate(selected);dayKind=kindFor(selected);render();$('#selected-title').focus({preventScroll:true});return;}const lv=e.target.closest('[data-level]');if(lv){schoolLevel=lv.dataset.level;schoolCode='';render(true);return;}const cl=e.target.closest('[data-class]');if(cl&&lastTimetable){classChoice.set(lastTimetable.school.code,cl.dataset.class);drawTimetable(lastTimetable.school,lastTimetable.start,lastTimetable.rows);return;}const ev=e.target.closest('[data-event]');if(ev)return showDetail(ev.dataset.event,ev.dataset.members?ev.dataset.members.split(' '):ev.dataset.merged==='true',ev);const d=e.target.closest('[data-date]');if(d){selected=d.dataset.date;dayKind=kindFor(selected);render(true);return;}const cell=e.target.closest('.day[data-day]');if(cell&&!e.target.closest('button')){selected=cell.dataset.day;dayKind=kindFor(selected);render(true);return;}const v=e.target.closest('[data-view]');if(v){view=v.dataset.view;cursor=parseDate(selected);activeGroup='';dayKind=kindFor(selected);render();}});
document.addEventListener('change',e=>{if(e.target.id==='school-select'){schoolCode=e.target.value;schoolLevel='';render(true);}});
$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);
function move(n){if(view==='week')cursor=plus(cursor,n*7);else cursor=new Date(cursor.getFullYear(),cursor.getMonth()+n,1,12);selected=dateKey(cursor);render();}
$('#today').onclick=()=>{cursor=new Date(today);selected=todayKey;render();};$('#refresh').onclick=load;['search','kind','team'].forEach(id=>$('#'+id).addEventListener('input',()=>{if(id!=='search')activeGroup='';if(id==='kind')dayKind=$('#kind').value||'weekly';render();}));$('#search').addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.value){e.preventDefault();e.stopPropagation();e.target.value='';render();}});$('#open-sources').onclick=()=>$('#sources').showModal();document.querySelectorAll('dialog').forEach(d=>{d.querySelectorAll('.close-dialog').forEach(b=>b.onclick=()=>d.close());if(d.id==='editor')return;d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
function updateFilterToggle(){
  const group=activeGroup&&(TEAM_GROUPS.find(g=>g.id===activeGroup)?.label||(activeGroup==='monthly'?'월중행사':'기타 담당'));
  const choices=[$('#kind').value&&$('#kind').selectedOptions?.[0]?.textContent,$('#team').value,group].filter(Boolean);
  $('#filter-count').textContent=choices.length;$('#filter-count').hidden=!choices.length;
  $('#toggle-filters').title=choices.length?'적용된 필터: '+choices.join(' · '):'일정 구분과 담당 필터';
}
$('#toggle-filters').onclick=()=>{
  const open=$('#toggle-filters').getAttribute('aria-expanded')!=='true';
  $('.app').classList.toggle('filters-open',open);$('#toggle-filters').setAttribute('aria-expanded',open);fitMonth();
};
$('#sync-status').onclick=()=>$('#sources').showModal();
$('#notice-details').addEventListener('toggle',()=>{if($('#period-title').textContent)fitMonth();});
compactScreen.addEventListener('change',()=>{if(view==='week'&&!weekLayout)render(true);});
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
let syncBrandMotion=()=>{};
function theme(dark){
  document.body.classList.toggle('dark',dark);
  $('#gwe-bi').src='gwe_bi_3d'+(dark?'_white':'')+'.png';
  $('#theme').innerHTML=icon(dark?'sun':'moon');
  $('meta[name="theme-color"]')?.setAttribute('content',dark?'#0c1118':'#0f5ea8');
  const mp4=$('#brand-mp4'),vid=$('#brand-video');
  if(mp4&&vid?.currentSrc&&mp4.setAttribute){
    const want='gwe_symbol_3d'+(dark?'_dark':'')+'.mp4';
    if(mp4.getAttribute('src')!==want){mp4.setAttribute('src',want);if(/\.mp4(\?|$)/.test(vid.currentSrc)){const t=vid.currentTime||0;vid.load();vid.currentTime=t;syncBrandMotion();}}
  }
  savePreference('goseong-theme',dark?'dark':'light');
}
(()=>{
  const player=$('#brand-player'),lockup=$('#brand-lockup'),video=$('#brand-video'),toggle=$('#brand-switch');
  if(!player||!lockup||!video?.canPlayType||typeof CSS==='undefined'||!CSS.supports?.('clip-path','inset(0 0 0 22.5%)'))return;
  if(!video.canPlayType('video/webm')&&!video.canPlayType('video/mp4')){player.remove?.();return;}
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let wantsPlay=!reduced.matches,inView=true,failed=false;
  const canShow=()=>!failed&&inView&&!document.hidden;
  function label(){
    const paused=!!video.paused;
    toggle.dataset.paused=String(paused);
    toggle.title=paused?'로고 애니메이션 재생':'로고 애니메이션 일시정지';
    toggle.setAttribute('aria-label',toggle.title);
  }
  function ready(){
    if(failed)return;
    player.classList.toggle('is-mp4',/\.mp4(\?|$)/.test(video.currentSrc||''));
    lockup.classList.add('has-film');
    toggle.hidden=false;
    label();
  }
  syncBrandMotion=()=>{
    if(wantsPlay&&canShow()){
      video.play?.().catch(err=>{
        if(err?.name==='AbortError'||!canShow())return;
        wantsPlay=false;label();
      });
    }else video.pause?.();
  };
  video.muted=true;
  video.addEventListener('loadeddata',ready);
  video.addEventListener('playing',ready);
  video.addEventListener('pause',label);
  video.addEventListener('error',()=>{failed=true;lockup.classList.remove('has-film');player.remove?.();});
  toggle.onclick=()=>{wantsPlay=!!video.paused;syncBrandMotion();};
  reduced.addEventListener('change',()=>{wantsPlay=!reduced.matches;syncBrandMotion();if(!wantsPlay)video.currentTime=0;});
  if(typeof IntersectionObserver!=='undefined'){
    new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncBrandMotion();}).observe(lockup);
  }
  if(video.readyState>=2)ready();
  syncBrandMotion();
})();
$('#theme').onclick=()=>theme(!document.body.classList.contains('dark'));
const savedTheme=readPreference('goseong-theme');theme(savedTheme?savedTheme==='dark':!!window.matchMedia('(prefers-color-scheme:dark)').matches);applyRoute();render();load();
setInterval(()=>{if(!document.hidden)load();},300000);
document.addEventListener('visibilitychange',()=>{syncBrandMotion();if(!document.hidden)load();});
window.addEventListener('online',()=>{if(!document.hidden)load();});
// 저장·삭제 결과는 화면 아래 알림으로 알리고, 되돌릴 수 있으면 '실행 취소'를 붙인다. 마우스나 포커스가 머무는 동안은 닫지 않는다.
let toastTimer = 0;
const hideToastLater = ms => {clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('#toast').hidden=true;},ms);};
function toast(message,undo=null){
  const box=$('#toast');
  box.innerHTML=`<span>${esc(message)}</span>${undo?'<button type="button" class="toast-undo">실행 취소</button>':''}<button type="button" class="toast-close" aria-label="알림 닫기">${icon('close')}</button>`;
  box.hidden=false;box.querySelector('.toast-close').onclick=()=>{clearTimeout(toastTimer);box.hidden=true;};
  if(undo)box.querySelector('.toast-undo').onclick=async()=>{box.hidden=true;try{await undo();toast('실행 취소했습니다.');}catch(e){console.error('실행 취소 실패',e);toast('실행 취소하지 못했습니다. 네트워크 연결을 확인해 주세요.');}};
  hideToastLater(undo?8000:4000);
}
['mouseenter','focusin'].forEach(t=>$('#toast').addEventListener(t,()=>clearTimeout(toastTimer)));
['mouseleave','focusout'].forEach(t=>$('#toast').addEventListener(t,()=>hideToastLater(4000)));

// --- 직접 입력 일정: Firebase 프로젝트 goseong-calendar의 Firestore `events` 컬렉션 ---
// 로그인 없이 누구나 읽고 쓴다. 형식 검사는 firestore.rules가 맡고, 삭제는 deleted=true로 숨기기만 한다.
const FIREBASE = {apiKey:'AIzaSyAbx1GNaj7qpduIAGgA6M1CUsSrRZFY0zs', authDomain:'goseong-calendar.firebaseapp.com', projectId:'goseong-calendar', appId:'1:358512557737:web:1199a41cd8078fa75df3b8'};
const FIREBASE_CDN = 'https://www.gstatic.com/firebasejs/12.19.0';
let fb = null, fbError = '', editingId = null;
// A per-browser random id stored with each write, so a run of odd entries can be traced to one browser.
let sessionClientId='';
const clientId = () => {
  if(!sessionClientId){sessionClientId=readPreference('goseong-client')||Math.random().toString(16).slice(2,14);savePreference('goseong-client',sessionClientId);}
  return sessionClientId;
};
const fsEvent = (id,d) => ({id,date:d.date,endDate:typeof d.endDate==='string'&&d.endDate>d.date?d.endDate:'',title:d.title,description:d.description||'',tab:'직접 입력',cell:'',kind:d.kind,team:d.team||'',time:d.time||'',place:d.place||'',owner:d.owner||'',slots:[],source_id:'firestore',updated_at:d.updatedAt&&d.updatedAt.toDate?d.updatedAt.toDate().toISOString():''});
async function connectFirestore(){
  try{
    const [{initializeApp},f]=await Promise.all([import(`${FIREBASE_CDN}/firebase-app.js`),import(`${FIREBASE_CDN}/firebase-firestore.js`)]);
    const db=f.getFirestore(initializeApp(FIREBASE));fb={...f,db};
    f.onSnapshot(f.query(f.collection(db,'events'),f.where('deleted','==',false)),snap=>{
      fsEvents=snap.docs.map(d=>fsEvent(d.id,d.data())).filter(e=>typeof e.date==='string'&&typeof e.title==='string'&&e.title).sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
      mergeEvents();render(true);if(data.updated_at)renderSources();
    },err=>{fbError=err.message;console.error('Firestore 구독 실패',err);});
  }catch(e){fbError=e.message||'연결 실패';console.error('Firestore 연결 실패',e);}
}
const editor=$('#editor'), editorForm=$('#editor-form');
const showEditorError=msg=>{$('#editor-error').textContent=msg;$('#editor-error').hidden=!msg;};
const syncTeamField=()=>{$('#team-field').hidden=editorForm.elements.kind.value==='monthly';};
editorForm.elements.kind.addEventListener('change',syncTeamField);
// 종료일은 선택 사항이다. 비우거나 시작일과 같으면 하루 일정, 뒤 날짜면 여러 날 일정(달력에서 막대)으로 저장한다.
const syncEndDate=()=>{const f=editorForm.elements;f.endDate.min=f.date.value;$('#end-clear').hidden=!f.endDate.value;};
['date','endDate'].forEach(k=>editorForm.elements[k].addEventListener('input',syncEndDate));
$('#end-clear').onclick=()=>{editorForm.elements.endDate.value='';syncEndDate();};
const stamp=()=>({updatedAt:fb.serverTimestamp(),client:clientId()});
// Time is stored as 'HH:MM' or 'HH:MM~HH:MM', the same shape the sheet importer produces.
const parseTimeRange=t=>{const m=/^(\d{1,2}):(\d{2})(?:\s*[~\-–]\s*(\d{1,2}):(\d{2}))?$/.exec(t||'');if(!m)return ['',''];const p=(h,mm)=>h.padStart(2,'0')+':'+mm;return [p(m[1],m[2]),m[3]?p(m[3],m[4]):''];};
// Time pad: 7~20시 and 10-minute buttons apply to whichever of 시작/종료 is active. Values live in hidden inputs start/end as 'HH:MM'.
// (Native time pickers ignore step on desktop and show 오전/오후; long select lists truncate and are slow to scan.)
const HOURS=Array.from({length:14},(_,i)=>String(i+7).padStart(2,'0')), MINUTES=['00','10','20','30','40','50'];
let timeTarget='start';
function renderTimePad(){
  const f=editorForm.elements,start=f.start.value,end=f.end.value;
  if(!start)timeTarget='start';
  const cur=timeTarget==='start'?start:end,h=cur.slice(0,2),m=cur.slice(3);
  editorForm.querySelectorAll('[data-target]').forEach(b=>{const on=b.dataset.target===timeTarget;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);b.disabled=b.dataset.target==='end'&&!start;});
  $('[data-time-label="start"]').textContent=start||'미정';$('[data-time-label="end"]').textContent=end||'없음';
  // While choosing 종료, hours and minutes at or before 시작 cannot be pressed.
  const sh=timeTarget==='end'?start.slice(0,2):'',sm=timeTarget==='end'?start.slice(3):'';
  $('#time-hours').innerHTML=HOURS.map(x=>`<button type="button" data-hour="${x}" aria-pressed="${x===h}" class="${x===h?'active':''}"${sh&&(x<sh||(x===sh&&sm>='50'))?' disabled':''}>${Number(x)}시</button>`).join('');
  $('#time-minutes').innerHTML=MINUTES.map(x=>`<button type="button" data-minute="${x}" aria-pressed="${!!h&&x===m}" class="${h&&x===m?'active':''}"${!h||(sh&&h===sh&&x<=sm)?' disabled':''}>${x}분</button>`).join('')+`<button type="button" class="time-clear"${cur?'':' disabled'}>지우기</button>`;
}
editorForm.addEventListener('click',ev=>{
  const f=editorForm.elements,t=ev.target.closest('[data-target]'),hb=ev.target.closest('[data-hour]'),mb=ev.target.closest('[data-minute]'),cl=ev.target.closest('.time-clear');
  if(t)timeTarget=t.dataset.target;
  else if(hb){const k=timeTarget,x=hb.dataset.hour,s=f.start.value;let mm=f[k].value?f[k].value.slice(3):'00';if(k==='end'&&x===s.slice(0,2)&&mm<=s.slice(3))mm=String(Number(s.slice(3))+10).padStart(2,'0');f[k].value=x+':'+mm;}
  else if(mb){const k=timeTarget;if(f[k].value)f[k].value=f[k].value.slice(0,2)+':'+mb.dataset.minute;}
  else if(cl){if(timeTarget==='start')f.start.value='';f.end.value='';}
  else return;
  if(f.start.value&&f.end.value&&f.end.value<=f.start.value)f.end.value='';
  renderTimePad();
});
function openEditor(id=null,preset=null){
  if(!fb){alert('일정 저장소에 연결하지 못했습니다.'+(fbError?' ('+fbError+')':'')+' 네트워크 연결을 확인한 뒤 새로고침해 주세요.');return;}
  const e=id?data.events.find(x=>x.id===id&&isOwn(x)):null;if(id&&!e)return;
  editingId=e?e.id:null;
  $('#editor-eyebrow').textContent=e?'일정 수정':'일정 추가';$('#editor-title').textContent=e?e.title:'새 일정';
  const f=editorForm.elements;
  // 담당은 정해진 목록에서만 고른다(새 담당 이름은 만들 수 없음). 월중행사는 담당 없이 저장한다.
  if(f.team.options.length<=1)f.team.innerHTML='<option value="">담당 선택</option>'+TEAM_GROUPS.map(g=>`<optgroup label="${esc(g.label)}">${g.teams.map(t=>`<option>${esc(t)}</option>`).join('')}</optgroup>`).join('');
  f.date.value=e?e.date:selected;f.endDate.value=e?e.endDate:'';syncEndDate();f.kind.value=e?e.kind:(preset?.kind||$('#kind').value||(view==='month'?dayKind:'weekly'));
  f.title.value=e?e.title:'';f.team.value=e?e.team:(preset&&preset.team!==undefined?preset.team:($('#team').value||''));{const [s,en]=parseTimeRange(e?e.time:(preset?.time||''));f.start.value=s;f.end.value=en;}timeTarget='start';renderTimePad();f.place.value=e?e.place:'';f.owner.value=e?e.owner:'';f.description.value=e?e.description:'';
  if(!TEAMS.includes(f.team.value))f.team.value='';syncTeamField();
  $('#editor-delete').hidden=!e;showEditorError('');$('#editor-save').disabled=false;
  editor.showModal();f.title.focus();
}
editorForm.addEventListener('submit',async ev=>{
  ev.preventDefault();const f=editorForm.elements,v=k=>f[k].value.trim();
  const rec={date:v('date'),endDate:v('endDate')>v('date')?v('endDate'):'',kind:v('kind'),title:v('title'),team:v('kind')==='monthly'?'':v('team'),time:v('start')?(v('end')?v('start')+'~'+v('end'):v('start')):'',place:v('place'),owner:v('owner'),description:v('description')};
  const problem=!/^\d{4}-\d{2}-\d{2}$/.test(rec.date)?'날짜를 선택해 주세요.':v('endDate')&&v('endDate')<rec.date?'종료일은 시작일과 같거나 뒤여야 합니다.':rec.endDate&&daysBetween(rec.date,rec.endDate)>92?'종료일은 시작일부터 92일 안이어야 합니다.':!rec.title?'제목을 입력해 주세요.':rec.title.length>100?'제목은 100자 이내로 적어 주세요.':!['monthly','weekly'].includes(rec.kind)?'구분을 선택해 주세요.':rec.kind==='weekly'&&!TEAMS.includes(rec.team)?'담당을 목록에서 선택해 주세요.':!v('start')&&v('end')?'종료 시각만 있습니다. 시작 시각을 먼저 선택해 주세요.':v('end')&&v('end')<=v('start')?'종료 시각은 시작 시각보다 뒤여야 합니다.':'';
  if(problem){showEditorError(problem);return;}
  $('#editor-save').disabled=true;showEditorError('');
  try{
    // endDate is written only for multi-day events (and removed again when an edit makes it a one-day event).
    const {endDate,...base}=rec;
    if(editingId){
      const ref=fb.doc(fb.db,'events',editingId),before=data.events.find(x=>x.id===editingId&&isOwn(x));
      await fb.updateDoc(ref,{...base,endDate:endDate||fb.deleteField(),...stamp()});
      // 제목이나 날짜를 고치면 메모가 붙는 기준이 바뀌므로, 이 브라우저의 메모를 새 기준으로 옮긴다(실행 취소하면 되돌림).
      const moved=!!before&&moveMemo(memoKey(before),memoKey(rec),rec);
      toast('일정을 수정했습니다.',before&&(async()=>{await fb.updateDoc(ref,{date:before.date,endDate:before.endDate||fb.deleteField(),kind:before.kind,title:before.title,team:before.team,time:before.time,place:before.place,owner:before.owner,description:before.description,...stamp()});if(moved)moveMemo(memoKey(rec),memoKey(before),before);}));
    }else{
      const ref=await fb.addDoc(fb.collection(fb.db,'events'),{...base,...(endDate?{endDate}:{}),...stamp(),createdAt:fb.serverTimestamp(),deleted:false});
      toast('일정을 추가했습니다.',()=>fb.updateDoc(ref,{deleted:true,...stamp()}));
    }
    if(view==='school')view='month';
    selected=rec.date;cursor=parseDate(rec.date);if(view==='month')dayKind=rec.kind;
    editor.close();render();
  }catch(e){console.error('일정 저장 실패',e);showEditorError('저장하지 못했습니다. '+(e.code==='permission-denied'?'입력 내용이 저장 규칙에 맞지 않습니다. 날짜와 제목, 글자 수를 확인해 주세요.':'네트워크 연결을 확인한 뒤 다시 시도해 주세요.'));}
  finally{$('#editor-save').disabled=false;}
});
// Deleting only hides the event (deleted=true), so it happens at once and the notice offers to bring it back.
async function deleteEvent(id){
  const ref=fb.doc(fb.db,'events',id);
  await fb.updateDoc(ref,{deleted:true,...stamp()});
  toast('일정을 삭제했습니다.',()=>fb.updateDoc(ref,{deleted:false,...stamp()}));
}
$('#editor-delete').onclick=async()=>{
  if(!editingId)return;
  $('#editor-save').disabled=true;
  try{await deleteEvent(editingId);editor.close();}
  catch(e){console.error('일정 삭제 실패',e);showEditorError('삭제하지 못했습니다. 네트워크 연결을 확인한 뒤 다시 시도해 주세요.');}
  finally{$('#editor-save').disabled=false;}
};
$('#add-event').onclick=$('#fab').onclick=()=>openEditor();
$('#detail-edit').onclick=()=>{$('#detail').close();openEditor($('#detail-edit').dataset.id);};
$('#detail-delete').onclick=async()=>{$('#detail').close();try{await deleteEvent($('#detail-delete').dataset.id);}catch(e){console.error('일정 삭제 실패',e);toast('삭제하지 못했습니다. 네트워크 연결을 확인한 뒤 다시 시도해 주세요.');}};
connectFirestore();

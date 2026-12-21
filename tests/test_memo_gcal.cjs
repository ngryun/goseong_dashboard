const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('docs/app.js', 'utf8');
const pure = source.slice(0, source.indexOf('document.addEventListener('));

function load({blocked=false, stored=null}={}){
  const store = new Map(stored ? [['goseong-memos', stored]] : []);
  const controls = {search:{value:''}, kind:{value:''}, team:{value:''}};
  const context = vm.createContext({Intl, Date,
    document:{querySelector:selector=>controls[selector.slice(1)]},
    localStorage:{
      getItem(key){if(blocked)throw Error('Storage blocked');return store.has(key)?store.get(key):null;},
      setItem(key,value){if(blocked)throw Error('Storage blocked');store.set(key,String(value));}
    }});
  vm.runInContext(pure, context);
  return {run:code=>vm.runInContext(code,context), context, store, controls};
}
const query = url => Object.fromEntries(new URL(url).searchParams);

// --- 내 메모 ---
{
  const {run,context,store,controls} = load();
  context.a = {id:'a',date:'2026-10-13',kind:'weekly',team:'총무팀',title:'학교 방문 컨설팅'};
  context.b = {id:'b',date:'2026-10-13',kind:'monthly',title:'학교방문  컨설팅'};
  context.c = {id:'c',date:'2026-10-14',kind:'weekly',team:'총무팀',title:'학교 방문 컨설팅'};
  assert.equal(run('memoOf(a)'), '');
  assert.equal(run('memoMark(a)'), '', 'no mark without a memo');
  assert.equal(run('writeMemo(memoKey(a),"  차량 예약 <확인>  ",a)'), true);
  assert.equal(run('memoOf(a)'), '차량 예약 <확인>', 'memos are trimmed');
  assert.equal(run('memoOf(b)'), '차량 예약 <확인>', 'the same date and title (ignoring spaces) share one memo');
  assert.equal(run('memoOf(c)'), '', 'another date has its own memo');
  const saved = JSON.parse(store.get('goseong-memos'));
  assert.equal(Object.keys(saved).length, 1);
  assert.deepEqual([Object.values(saved)[0].date, Object.values(saved)[0].title], ['2026-10-13','학교 방문 컨설팅']);
  const mark = run('memoMark(a)');
  assert.ok(mark.includes('class="memo-mark"') && mark.includes('차량 예약 &lt;확인&gt;') && !mark.includes('<확인>'), 'escape memo text in the mark');
  assert.ok(run('memoLine(memoKey(a))').includes('차량 예약 &lt;확인&gt;'));
  assert.equal(run('memoLine(memoKey(c))'), '');

  // Search finds events by memo text.
  run('data.events=[a,b,c]');
  controls.search.value = '차량';
  assert.equal(run('filterEvents().map(e=>e.id).join()'), 'a,b');
  controls.search.value = '';

  // School events keep their own namespace.
  context.g = {date:'2026-10-13',title:'학교 방문 컨설팅'};
  assert.equal(run('memoText(schoolMemoKey(g))'), '');
  run('writeMemo(schoolMemoKey(g),"학사일정 메모",g)');
  assert.ok(run('memoMarkFor(schoolMemoKey(g))').includes('학사일정 메모'));
  assert.equal(run('memoOf(a)'), '차량 예약 <확인>');

  // Editing a direct-input event moves its memo; an existing memo at the new place is never overwritten.
  assert.equal(run('moveMemo(memoKey(a),memoKey(c),c)'), true);
  assert.equal(run('memoOf(a)'), '');
  assert.equal(run('memoOf(c)'), '차량 예약 <확인>');
  run('writeMemo(memoKey(a),"새 메모",a)');
  assert.equal(run('moveMemo(memoKey(a),memoKey(c),c)'), false);
  assert.equal(run('memoOf(a)'), '새 메모');
  assert.equal(run('moveMemo(memoKey(a),memoKey(a),a)'), false);

  // Length limit, and emptying removes the entry.
  run('writeMemo(memoKey(a),"가".repeat(1500),a)');
  assert.equal(run('memoOf(a).length'), 1000);
  run('writeMemo(memoKey(a),"   ",a)');
  assert.equal(run('memoOf(a)'), '');
  assert.ok(!Object.keys(JSON.parse(store.get('goseong-memos'))).includes(run('memoKey(a)')));

  // A memo written by another tab since this page loaded is kept (read-modify-write).
  const other = JSON.parse(store.get('goseong-memos'));
  other['["2026-11-01","다른탭"]'] = {text:'다른 탭 메모',date:'2026-11-01',title:'다른 탭',at:1};
  store.set('goseong-memos', JSON.stringify(other));
  run('writeMemo(memoKey(a),"다시 적음",a)');
  assert.equal(JSON.parse(store.get('goseong-memos'))['["2026-11-01","다른탭"]'].text, '다른 탭 메모');
  console.log('Memo storage, sharing by date and title, escaping, search and moving verified.');
}
{
  // Stored memos are read on load; broken or unexpected content never stops the calendar.
  const key = JSON.stringify(['2026-10-13','저장된일정']);
  const ok = load({stored:JSON.stringify({[key]:{text:'불러온 메모'}})});
  ok.context.e = {date:'2026-10-13',title:'저장된 일정'};
  assert.equal(ok.run('memoOf(e)'), '불러온 메모');
  for(const stored of ['{broken', '[1,2]', '"text"', 'null', JSON.stringify({[key]:'not an object'})]){
    const bad = load({stored});
    bad.context.e = {date:'2026-10-13',title:'저장된 일정'};
    assert.equal(bad.run('memoOf(e)'), '', `ignore stored value ${stored}`);
    assert.equal(bad.run('memoMark(e)'), '');
  }
  // Storage blocked: the memo is kept for this page and the caller is told it was not stored.
  const blocked = load({blocked:true});
  blocked.context.e = {date:'2026-10-13',title:'저장된 일정'};
  assert.equal(blocked.run('writeMemo(memoKey(e),"임시 메모",e)'), false);
  assert.equal(blocked.run('memoOf(e)'), '임시 메모');
  blocked.context.f = {date:'2026-10-14',title:'둘째 일정'};
  assert.equal(blocked.run('writeMemo(memoKey(f),"둘째",f)'), false);
  assert.equal(blocked.run('memoOf(e)'), '임시 메모', 'earlier in-page memos survive later writes');
  console.log('Stored memos load; broken or blocked storage is tolerated.');
}

// --- Google 캘린더에 추가 ---
{
  const {run,context} = load();
  const dates = e => {context.e = e;return run('gcalDates(e)');};
  assert.equal(dates({date:'2026-10-13',title:'종일'}), '20261013/20261014', 'no time: all-day, end is the next day');
  assert.equal(dates({date:'2026-12-31',title:'연말',time:''}), '20261231/20270101');
  assert.equal(dates({date:'2026-10-12',endDate:'2026-10-14',title:'여러 날'}), '20261012/20261015');
  assert.equal(dates({date:'2026-10-13',title:'시작만',time:'09:00'}), '20261013T090000/20261013T100000', 'start only: one hour');
  assert.equal(dates({date:'2026-10-13',title:'범위',time:'11:00~12:20'}), '20261013T110000/20261013T122000');
  assert.equal(dates({date:'2026-10-13',title:'한 자리 시',time:'9:30'}), '20261013T093000/20261013T103000');
  assert.equal(dates({date:'2026-10-13',title:'늦은 시작',time:'23:30'}), '20261013T233000/20261014T003000', 'an hour past midnight rolls into the next day');
  assert.equal(dates({date:'2026-10-13',title:'거꾸로',time:'14:00~13:00'}), '20261013T140000/20261013T150000', 'an end before the start falls back to one hour');
  assert.equal(dates({date:'2026-10-13',title:'글자',time:'오전 중'}), '20261013/20261014', 'unreadable time: all-day');
  assert.equal(dates({date:'2026-10-13',title:'잘못된 시각',time:'25:00'}), '20261013/20261014');
  assert.equal(dates({date:'2026-10-12',endDate:'2026-10-14',title:'여러 날 시간',time:'09:00~18:00'}), '20261012T090000/20261014T180000');
  assert.equal(dates({date:'2026-10-13',title:'순회',time:'10:00',slots:[{time:'10:00',place:'인흥초'},{time:'13:30',place:'도학초'}]}), '20261013T100000/20261013T143000', 'several time lines: first start to the end of the last');
  assert.equal(dates({date:'2026-10-13',title:'한 줄',time:'',slots:[{time:'09:00',place:'거진고'}]}), '20261013T090000/20261013T100000');

  context.e = {date:'2026-10-13',kind:'weekly',team:'총무팀',title:'회의 & 점검 #1',time:'09:00',place:'본청 회의실',owner:'홍길동',description:'회의 & 점검 #1\n- 09:00, 본청 회의실\n- 홍길동'};
  const url = run('gcalUrl(e,gcalDetails(e,[e],"자료 2부 출력"),gcalPlace([e]),"https://example.org/#month/2026-10-13")');
  assert.ok(url.startsWith('https://calendar.google.com/calendar/render?action=TEMPLATE&'));
  assert.ok(!/[ #\n]/.test(url.split('?')[1]) && url.includes('text=%ED%9A%8C%EC%9D%98%20%26%20%EC%A0%90%EA%B2%80%20%231'), 'values are percent-encoded');
  const q = query(url);
  assert.equal(q.text, '회의 & 점검 #1');
  assert.equal(q.dates, '20261013T090000/20261013T100000');
  assert.equal(q.ctz, 'Asia/Seoul');
  assert.equal(q.location, '본청 회의실');
  assert.equal(q.details, '담당: 총무팀\n담당자: 홍길동\n내 메모: 자료 2부 출력\n\n회의 & 점검 #1\n- 09:00, 본청 회의실\n- 홍길동\n\nhttps://example.org/#month/2026-10-13');

  // A description that only repeats the title is left out, and empty values add no parameters.
  context.e = {date:'2026-10-13',kind:'monthly',title:'개청 기념일',description:'개청  기념일'};
  const bare = run('gcalUrl(e,gcalDetails(e),gcalPlace([e]))');
  assert.deepEqual(Object.keys(query(bare)), ['action','text','dates','ctz']);

  // Long details are cut but the memo (placed first) and the link back survive.
  context.e = {date:'2026-10-13',kind:'weekly',team:'총무팀',title:'긴 설명',description:'가'.repeat(3000)};
  const long = query(run('gcalUrl(e,gcalDetails(e,[e],"꼭 챙기기"),"","https://example.org/")'));
  assert.ok(long.details.includes('내 메모: 꼭 챙기기') && long.details.endsWith('…\n\nhttps://example.org/'));
  assert.equal(long.details.length, 600 + '\n\nhttps://example.org/'.length);

  // Merged originals: one line per source, 월중행사 first, places joined without repeats.
  context.members = [
    {date:'2026-10-13',kind:'weekly',team:'총무팀',title:'합동 점검',time:'14:00',place:'간성초',owner:'김담당'},
    {date:'2026-10-13',kind:'monthly',title:'합동 점검',time:'10:00',place:'본청'},
    {date:'2026-10-13',kind:'weekly',team:'시설팀',title:'합동 점검',slots:[{time:'10:00',place:'간성초'},{time:'15:00',place:'거진초'}]}
  ];
  const merged = query(run('gcalUrl(sortMembers(members)[0],gcalDetails(sortMembers(members)[0],members,""),gcalPlace(members))'));
  assert.equal(merged.dates, '20261013T100000/20261013T110000', 'the 월중행사 entry decides the time');
  assert.equal(merged.details, '월중행사 · 10:00 본청\n총무팀 · 14:00 간성초 · 김담당\n시설팀 · 10:00 간성초 / 15:00 거진초');
  assert.equal(merged.location, '간성초, 본청, 거진초');
  console.log('Google Calendar links: all-day, timed, multi-day, several time lines, encoding and truncation verified.');
}

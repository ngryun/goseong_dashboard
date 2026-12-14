const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('docs/app.js','utf8');
const nodes={search:{value:''},kind:{value:''},team:{value:''},calendar:{innerHTML:''},'period-title':{textContent:''}};
const context=vm.createContext({Intl,Date,document:{querySelector:selector=>nodes[selector.slice(1)]}});
const run=code=>vm.runInContext(code,context);
run(source.slice(0,source.indexOf('document.addEventListener(')));
run('const compactScreen={matches:true};cursor=parseDate("2026-10-13");selected="2026-10-13";');
context.input=[
  {id:'span',date:'2026-10-12',endDate:'2026-10-14',kind:'monthly',title:'여러 날 행사',time:''},
  {id:'late',date:'2026-10-13',kind:'weekly',team:'총무팀',title:'오후 업무',time:'14:00',place:'회의실'},
  {id:'early',date:'2026-10-13',kind:'weekly',team:'총무팀',title:'<오전 업무>',time:'09:00',owner:'김담당',slots:[{time:'09:00',place:'간성초'},{time:'11:00',place:'거진초'}]},
  {id:'next',date:'2026-10-14',kind:'weekly',team:'총무팀',title:'다음 날 업무',time:'10:00'},
  {id:'outside',date:'2026-10-20',kind:'weekly',team:'총무팀',title:'다음 주 업무',time:'10:00'}
];
run('data.events=input;');
assert.equal(run('weekPresentation()'),'list','phones default to the date list');
assert.equal(run('renderWeek(filterEvents()).length'),4,'the weekly total counts each multi-day event once');
let html=nodes.calendar.innerHTML;
assert.equal((html.match(/class="agenda-day/g)||[]).length,1,'show the selected day, without forcing a long scroll');
assert.equal((html.match(/data-date=/g)||[]).length,8,'seven day choices plus the current day heading');
assert.ok(html.includes('여러 날 행사')&&html.includes('10.12(월) – 10.14(수)'));
assert.ok(html.includes('&lt;오전 업무&gt;')&&!html.includes('<오전 업무>'),'escape titles in the agenda');
assert.ok(html.includes('09:00 간성초')&&html.includes('11:00 거진초'),'retain all time/place pairs');
assert.ok(html.indexOf('data-event="early"')<html.indexOf('data-event="late"'),'events are ordered by time');
assert.ok(!html.includes('다음 날 업무')&&!html.includes('다음 주 업무'));
run('selected="2026-10-14";renderWeek(filterEvents());');
assert.ok(nodes.calendar.innerHTML.includes('여러 날 행사')&&nodes.calendar.innerHTML.includes('다음 날 업무'));
nodes.team.value='총무팀';
run('renderWeek(filterEvents());');
assert.ok(!nodes.calendar.innerHTML.includes('여러 날 행사'),'team filtering applies to both counts and list');
run('selected="2026-10-18";renderWeek(filterEvents());');
assert.ok(nodes.calendar.innerHTML.includes('등록된 일정이 없습니다.'));
assert.ok(nodes.calendar.innerHTML.includes('data-add-date="2026-10-18"'),'empty days still allow adding an event');
nodes.team.value='';
run('compactScreen.matches=false;');
assert.equal(run('weekPresentation()'),'table','desktop defaults to the team table');
run('weekCompact=true;renderWeek(filterEvents());');
html=nodes.calendar.innerHTML;
assert.ok(html.includes('week-table-scroll is-compact'));
assert.ok(html.includes('data-event="span"')&&html.includes('data-event="early"'),'compact density retains event detail links');
assert.ok(html.includes('간성초')&&html.includes('거진초'),'compact styling does not discard metadata');
assert.ok(/data-event="early"[^]*?<span class="task-owner"><svg[^]*?<\/svg><span>김담당<\/span><\/span><\/button>/.test(html),'the owner is shown on the card, not only on hover');
assert.ok(!html.slice(html.indexOf('data-event="late"'),html.indexOf('</button>',html.indexOf('data-event="late"'))).includes('task-owner'),'no empty owner line');
run('weekLayout="list";');
assert.equal(run('weekPresentation()'),'list','an explicit choice overrides the responsive default');
// 직접 입력 일정의 문서 ID는 누구나 정할 수 있으므로 담당별 표의 속성에서도 이스케이프한다.
context.input=[{id:'x"><img src=x onerror=alert(1)>',date:'2026-10-13',kind:'weekly',team:'총무팀',title:'업무',time:''}];
run('data.events=input;weekLayout="table";renderWeek(filterEvents());');
html=nodes.calendar.innerHTML;
assert.ok(html.includes('data-event="x&quot;&gt;&lt;img src=x onerror=alert(1)&gt;"')&&!html.includes('<img'),'escape event ids in the team table');
// 시간표: 숫자뿐인 교실 이름(학급 번호와 같은 정보)은 생략하고, 특별실 이름만 과목 아래에 적는다.
nodes.timetable={innerHTML:''};
context.lessons=[
  {date:'2026-10-12',grade:'1',cls:'1',dept:'',room:'3',period:1,subject:'국어'},
  {date:'2026-10-12',grade:'1',cls:'1',dept:'',room:'과학실',period:2,subject:'과학'}
];
run('drawTimetable({code:"7800001",name:"시험초"},parseDate("2026-10-12"),lessons);');
assert.ok(nodes.timetable.innerHTML.includes('과학<small>과학실</small>'),'named rooms are shown');
assert.ok(!nodes.timetable.innerHTML.includes('<small>3</small>'),'numeric room names are left out');

// 시간대 보기
context.input=[
  {id:'span',date:'2026-10-12',endDate:'2026-10-14',kind:'monthly',title:'여러 날 행사',time:''},
  {id:'m1',date:'2026-10-13',kind:'monthly',title:'통합교육이해 증진 연수',time:'15:00',place:'3층 대회의실',owner:'남궁연'},
  {id:'w1',date:'2026-10-13',kind:'weekly',team:'교육과장',title:'통합교육이해증진연수',time:'15:00',place:'대회의실',owner:'남궁연, 김교사'},
  {id:'w2',date:'2026-10-13',kind:'weekly',team:'문화체육특수',title:'통합교육이해 증진연수',time:'15:00~17:00'},
  {id:'later',date:'2026-10-13',kind:'weekly',team:'총무팀',title:'통합교육이해 증진 연수',time:'16:00'},
  {id:'early',date:'2026-10-13',kind:'weekly',team:'총무팀',title:'<새벽 점검>',time:'07:30'},
  {id:'none',date:'2026-10-14',kind:'weekly',team:'총무팀',title:'시간 미정 업무',time:''},
  {id:'eve',date:'2026-10-16',kind:'weekly',team:'총무팀',title:'저녁 행사',time:'19:00',slots:[{time:'19:00',place:'간성초'},{time:'20:00',place:'거진초'}]}
];
run('data.events=input;weekLayout="time";weekCompact=false;compactScreen.matches=false;selected="2026-10-13";cursor=parseDate(selected);');
assert.equal(run('weekPresentation()'),'time');
run('renderWeek(filterEvents());');
html=nodes.calendar.innerHTML;
assert.ok(html.includes('class="week-table time-grid"'),'desktop shows all seven days');
assert.ok(html.includes('data-week-layout="time" aria-pressed="true"')&&html.includes('data-week-density'),'time view has its button and the density toggle');
assert.equal((html.match(/<time>/g)||[]).length,13,'hours run from the earliest start (7시) to the latest (19시)');
assert.ok(html.includes('<time>오전 7시</time>')&&html.includes('<time>오후 7시</time>')&&html.includes('<time>낮 12시</time>'));
assert.ok(html.indexOf('종일·시간 미정')<html.indexOf('오전 7시'),'untimed and multi-day work sits above the hours');
assert.ok(html.includes('data-event="span"')&&html.includes('시간 미정 업무'));
const merged=html.match(/<button class="week-task time-task[^"]*" data-event="m1" data-members="([^"]+)"/);
assert.ok(merged,'the same event written under 월중행사 and two teams becomes one block led by 월중행사');
assert.deepEqual(merged[1].split(' ').sort(),['m1','w1','w2']);
assert.ok(!html.includes('data-event="w1"')&&!html.includes('data-event="w2"'));
assert.ok(html.includes('data-event="later"'),'a different start time stays a separate block');
const block=html.slice(html.indexOf('data-event="m1"'),html.indexOf('</button>',html.indexOf('data-event="m1"')));
assert.ok(block.includes('월중행사')&&block.includes('교육과장')&&block.includes('문화체육특수'),'every team of the merged block is named');
assert.ok(block.includes('<span>남궁연, 김교사</span>'),'merged blocks list each owner once');
assert.ok(block.includes('<span class="task-time">15:00</span>'),'mixed time strings fall back to the shared start');
assert.ok(html.includes('여러 담당에 같은 일정 1건 묶음'));
assert.ok(html.includes('&lt;새벽 점검&gt;')&&!html.includes('<새벽 점검>'),'escape titles in the time view');
assert.ok(html.includes('<b>19:00</b>간성초')&&html.includes('<b>20:00</b>거진초'),'slots stay line by line');
assert.ok(html.includes('data-add-date="2026-10-13" data-add-time="15:00"'),'each hour cell can add work at that hour');
nodes.team.value='총무팀';
run('renderWeek(filterEvents());');
html=nodes.calendar.innerHTML;
assert.ok(!html.includes('data-event="m1"')&&html.includes('data-event="later"'),'filters apply before blocks are formed');
nodes.team.value='';
run('compactScreen.matches=true;renderWeek(filterEvents());');
html=nodes.calendar.innerHTML;
assert.ok(html.includes('time-grid single-day'),'phones show one day at a time');
assert.equal((html.match(/<th scope="col" class="(?!team-column)/g)||[]).length,1,"one day column besides the hour column");
assert.ok(html.includes('aria-label="시간대 보기 날짜 선택"')&&html.includes('data-event="m1"')&&!html.includes('저녁 행사'));
assert.ok(html.includes('2026년 10월 13일 화요일, 4건')||/10월 13일[^"]*, 4건/.test(html),'day buttons count merged blocks and multi-day work');
run('selected="2026-10-16";renderWeek(filterEvents());');
assert.ok(nodes.calendar.innerHTML.includes('저녁 행사')&&!nodes.calendar.innerHTML.includes('data-event="m1"'));
run('selected="2026-10-18";renderWeek(filterEvents());');
assert.ok(nodes.calendar.innerHTML.includes('time-grid single-day'),'an empty day still shows the hours so work can be added');
nodes.search.value='없는 검색어';
run('renderWeek(filterEvents());');
assert.ok(nodes.calendar.innerHTML.includes('조건에 맞는 업무가 없습니다'));
nodes.search.value='';
// 월간 달력 오른쪽 패널: 주간업무가 기본, 그날 주간업무가 없고 월중행사만 있으면 월중행사, 구분 필터가 있으면 그것.
context.input=[
  {id:'a',date:'2026-10-01',kind:'monthly',title:'월례조회',time:'09:50'},
  {id:'b',date:'2026-10-01',kind:'weekly',team:'총무팀',title:'급식 워크숍',time:'10:00'},
  {id:'c',date:'2026-10-02',kind:'monthly',title:'사제동행',time:'09:00'},
  {id:'d',date:'2026-10-03',kind:'weekly',team:'총무팀',title:'체험',time:'08:30'}
];
run('data.events=input;activeGroup="";');
assert.equal(run('new Function("return dayKind")()'),'weekly','the side panel opens on 주간업무');
assert.equal(run('kindFor("2026-10-01")'),'weekly','a day with both kinds shows 주간업무 first');
assert.equal(run('kindFor("2026-10-02")'),'monthly','a day with only 월중행사 shows those');
assert.equal(run('kindFor("2026-10-03")'),'weekly');
assert.equal(run('kindFor("2026-10-04")'),'weekly','an empty day stays on 주간업무');
nodes.kind.value='monthly';
assert.equal(run('kindFor("2026-10-01")'),'monthly','the 구분 filter wins');
nodes.kind.value='';

// 일일 업무 패널(renderDay)과 주간 목록 보기(weekAgenda): 교육장 → 교육과장 → 행정과장 우선, 그다음 시간순(미정은 뒤).
Object.assign(nodes,{
  'day-kind-controls':{hidden:true,innerHTML:''},
  'selected-title':{innerHTML:''},
  'selected-count':{textContent:''},
  'day-events':{innerHTML:''},
  'day-weather':{hidden:true,innerHTML:''}
});
context.input=[
  {id:'d_untimed',date:'2026-10-13',kind:'weekly',team:'시설팀',title:'학교 시설 점검',time:''},
  {id:'d_early',date:'2026-10-13',kind:'weekly',team:'Wee센터',title:'아침 상담',time:'09:00'},
  {id:'d_admin',date:'2026-10-13',kind:'weekly',team:'행정과장',title:'예산 회의',time:'15:00'},
  {id:'d_edu',date:'2026-10-13',kind:'weekly',team:'교육과장',title:'장학 협의',time:'10:00'},
  {id:'d_chief',date:'2026-10-13',kind:'weekly',team:'교육장',title:'기관장 간담회',time:'14:00'}
];
run('data.events=input;view="month";dayKind="weekly";selected="2026-10-13";cursor=parseDate(selected);renderDay(filterEvents());');
const dayHtml=nodes['day-events'].innerHTML;
for(const [a,b] of [['d_chief','d_edu'],['d_edu','d_admin'],['d_admin','day-section-label'],['day-section-label','d_early'],['d_early','d_untimed']]){
  assert.ok(dayHtml.indexOf(a)<dayHtml.indexOf(b),`renderDay order: ${a} before ${b}`);
}
assert.ok(dayHtml.includes('class="day-event category-education is-leader is-chief" data-event="d_chief"'));
assert.ok(dayHtml.includes('<span class="event-heading"><span class="badge weekly category-badge">교육장</span><span class="event-time">'));
run('view="week";weekLayout="list";compactScreen.matches=false;renderWeek(filterEvents());');
const agendaHtml=nodes.calendar.innerHTML;
for(const [a,b] of [['d_chief','d_edu'],['d_edu','d_admin'],['d_admin','agenda-section-label'],['agenda-section-label','d_early'],['d_early','d_untimed']]){
  assert.ok(agendaHtml.indexOf(a)<agendaHtml.indexOf(b),`weekAgenda order: ${a} before ${b}`);
}
assert.ok(agendaHtml.includes('class="agenda-event category-education is-leader is-chief" data-event="d_chief"'));

console.log('Weekly responsive defaults, day selection, filters, ranges, metadata, escaping and compact-table content verified.');
console.log('Time view hours, untimed row, cross-team merging, filters, slots, hour presets and phone single-day verified.');

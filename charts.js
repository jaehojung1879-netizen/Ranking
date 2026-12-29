// Figures in 만원. Each list has its own population and reference period.
const charts = [
  {
    label:'집값', title:'강남 한 평 값이면 강동 몇 평?', period:'2025.12',
    scope:'서울 아파트 3.3㎡당 평균 매매가격 상위 9개 구',
    hint:'KB 시세 기준. 거래 가격이나 개별 단지의 호가와는 달라.',
    source:'KB부동산 월간 주택가격 동향 · 매일경제 보도',
    url:'https://academy.mk.co.kr/news/view.php?no=12655&year=2026',
    rows:[['강남구',12286.6],['서초구',11176.1],['송파구',9039],['용산구',8476.3],['성동구',7259.8],['마포구',6750],['양천구',6608.2],['광진구',6542.4],['강동구',6187.7]],
    question:'같은 돈이면 강남 소형 vs 강동 대형, 어디 살래?', next:3
  },
  {
    label:'연봉', title:'평균 급여 1위, 서울 밖 어디였을까?', period:'2023년 귀속',
    scope:'전국 시군구 원천징수지별 연말정산 평균 총급여 TOP 3',
    hint:'원천징수 회사 기준이야. 본사에 지점 직원이 합산될 수 있어. 주민 소득이나 계약 연봉 순위와는 달라.',
    source:'국세청 국세통계 · 조세플러스 보도',
    url:'https://joseplus.com/article/1065611147812662',
    rows:[['인천 동구',7014],['울산 북구',6458],['경기 이천시',6324]],
    question:'연봉이 올라도 출퇴근이 왕복 두 시간 늘면 갈래?', next:2
  },
  {
    label:'대학', title:'건동홍·국숭세, 등록금도 이 순서일까?', period:'2025학년도',
    scope:'선정한 서울 6개 대학의 한 학기 평균 등록금',
    hint:'본교 기준. 학과 구성에 따라 평균이 달라져. 장학금을 빼기 전 금액이며 전국 순위가 아니야.',
    source:'대학알리미 공시 · 베리타스알파 분석',
    url:'https://www.veritas-a.com/news/articleView.html?idxno=551920',
    rows:[['홍익대',441.8334],['건국대',437.4146],['동국대',422.9004],['숭실대',420.4114],['세종대',419.6119],['국민대',418.8462]],
    question:'등록금 차이보다 통학 시간 차이가 더 클까?', next:10
  },
  {
    label:'실거래', title:'강남·송파·강동, 84㎡ 한 채 차이는?', period:'2025.09 계약',
    scope:'서울 3개 구 전용 84㎡ 이상 85㎡ 미만 매매 중위가',
    hint:'해제 표시 거래 제외. 단지·층·준공연도 구성이 달라. 현재 호가가 아닌 과거 한 달 거래 기준이야.',
    source:'국토교통부 아파트 매매 실거래가 상세 자료',
    url:'https://www.data.go.kr/data/15126468/openapi.do',
    rows:[['강남구', 229000.0, 35], ['송파구', 182000.0, 121], ['강동구', 155000.0, 298]],
    question:'같은 면적이라면 어느 동네까지 가격 차이를 감수할래?', next:3
  }
]
data.push(['대학','🎓','합격한 두 학교, 최종 선택 기준은?',['전공','장학금','통학 시간','학교 인지도','취업 지원','캠퍼스 분위기'],'전액 장학금이 걸려도 1위는 그대로야?'])
// Source keys are academic years. Values count entrants by undergraduate school.
const lawSources = {
  2025:'https://www.lec.co.kr/news/articleView.html?idxno=749795',
  2026:'https://www.lec.co.kr/news/articleView.html?idxno=752189'
}
const lawSchools = [
  ['서울대',455,451], ['고려대',395,436], ['연세대',340,317],
  ['성균관대',149,172], ['이화여대',94,86], ['한양대',80,84], ['경찰대',91,80]
].map(([name,before,now])=>({name,before,now,change:now-before}))
const lawModes = {now:'2026 인원',change:'전년 대비 증감',before:'2025 인원'}
function lawRows(mode){
  return [...lawSchools].sort((x,y)=>y[mode]-x[mode])
}
function lawQuiz(){
  const options=lawSchools.map((r,k)=>({name:r.name,k})).sort((a,b)=>a.name.localeCompare(b.name,'ko'))
  panel(`<small>전국 25개 로스쿨 · 학부 7개교 비교</small>
    <h2>2025년에서 2026년, 어느 학교 출신이 가장 많이 늘었을까?</h2>
    <p>입학생 수의 증가 폭을 인원으로 비교해.</p>
    ${options.map(r=>`<button class=opt onclick="lawResult('change',${r.k})">${r.name}</button>`).join('')}
    <button class=cta onclick="lawResult()">바로 비교하기</button>`)
}
function signed(n){return (n>0?'+':'')+n+'명'}
function lawGap(a,b){
  const [x,y]=[lawSchools[a],lawSchools[b]]
  if(x===y)return '다른 학교를 골라 봐.'
  const gap=k=>Math.abs(x[k]-y[k])
  const lead=k=>x[k]===y[k]?'동수':(x[k]>y[k]?x:y).name+' '+gap(k)+'명 우위'
  return '2025　'+lead('before')+'<br>2026　'+lead('now')
}
function lawResult(mode='now',pick=-1,a=0,b=1){
  const rows=lawRows(mode), best=lawRows('change')[0], chosen=lawSchools[pick]
  const max=Math.max(...rows.map(r=>Math.abs(r[mode])))
  const select=(id,selected)=>`<select id="${id}" aria-label="${id==='left'?'첫 번째':'두 번째'} 학부" style="font:inherit;max-width:47%;padding:8px;border-radius:8px" onchange="document.querySelector('#gap').innerHTML=lawGap(document.querySelector('#left').value,document.querySelector('#right').value)">${lawSchools.map((r,k)=>`<option value="${k}" ${selected===k?'selected':''}>${r.name}</option>`).join('')}</select>`
  panel(`<small>전국 25개 로스쿨 · 학부 7개교 비교</small><h2>로스쿨 입학생 출신 대학</h2>
    <div class=note>${chosen?(chosen===best?'정답!':chosen.name+' 출신은 '+signed(chosen.change)+'.')+'<br>':''}
    2026년 인원은 서울대가 451명으로 1위. 가장 많이 늘어난 곳은 ${best.name}로 ${signed(best.change)}.</div>
    <div class=tabs>${Object.entries(lawModes).map(([k,label])=>`<button class="pill ${k===mode?'on':''}" aria-pressed="${k===mode}" onclick="lawResult('${k}',${pick},Number(document.querySelector('#left').value),Number(document.querySelector('#right').value))">${label}</button>`).join('')}</div>
    ${rows.map((r,k)=>`<div class="bar ${chosen===r?'picked':''}"><div class=row><b>${k+1}　${r.name}</b><span>${mode==='change'?signed(r.change):r[mode]+'명'}</span></div>
    <div style="width:${100*Math.abs(r[mode])/max}%;${r[mode]<0?'background:#83848b;margin-left:auto':''}"></div></div>`).join('')}
    <div class=note><b>두 학교 간격은 얼마나 달라졌을까?</b><div class=row style="margin:12px 0">${select('left',a)} vs ${select('right',b)}</div><div id=gap aria-live=polite>${lawGap(a,b)}</div></div>
    <p>학부 출신별 입학생 수야. 지원자 수와 학부 규모를 반영하지 않아 합격률로 해석할 수 없어.</p>
    <small>법률저널 연도별 집계 · 출신 대학 분류가 바뀌면 증감도 달라질 수 있어.</small>
    ${Object.entries(lawSources).map(([y,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${y}년 원문</a>`).join('　')}
    <button class=opt onclick="copyText(this,lawText('${mode}'))">지금 순위와 출처 복사</button>
    <button class=cta onclick="start(10)">두 학교에 붙었다면 뭘 보고 고를까?</button>`)
}
function lawText(mode){
  return ['로스쿨 입학생 출신 학부 7개교 · '+lawModes[mode],...lawRows(mode).map(r=>r.name+' '+(mode==='change'?signed(r.change):r[mode]+'명')),'입학생 수 기준, 합격률 아님 · 법률저널',...Object.values(lawSources)].join('\n')
}

function desk(){
  const apt=charts[3]
  const gap=apt.rows[0][1]-apt.rows[2][1]
  const stories=[
    ['대학','로스쿨 입학생, 서울대와 고려대 격차는?','60명 → 15명','2025–26','lawResult()'],
    ['연봉','평균 급여 1위 시군구는 어디일까?','연 7,014만 원','2023 귀속','reveal(1)'],
    ['등록금','건동홍·국숭세, 한 학기 등록금 차이','최대 약 23만 원','2025학년도','reveal(2)'],
    ['부동산','강남 한 평 값이면 강동은 몇 평?','평당가 비교','2025.12','reveal(0)']
  ]
  return `<div class="searchbox"><input type=search placeholder="지역, 학교, 관심 주제 검색" aria-label="순위 검색" oninput="lookup(this.value)"><div id=matches></div></div>
  <section class=lead><div class=copy><b>아파트 실거래가　/　2025. 09</b>
  <h1>같은 84㎡, 강남과 강동<br><em>${money(gap)}</em> 차이</h1>
  <p>서울 동남권 3개 구의 매매 중위가<br>국토교통부 · 해제 거래 제외</p>
  <button onclick="showChart(3)">내 예산으로 비교</button></div>
  <div class=towers>${apt.rows.map(([n,v,count])=>`<button onclick="showChart(3)" style="--h:${v/apt.rows[0][1]*66}%"><strong>${v/10000}억</strong><div class=tower></div><b>${n}</b><span>${count}건</span></button>`).join('')}</div></section>
  <div class=columns><section><h2>숫자로 보는 순위</h2>${stories.map(([label,title,value,date,action])=>`<button class=headline onclick="${action}"><span><small>${label}　·　${date}</small>${title}</span><b>${value}</b></button>`).join('')}</section>
  <section><h2>순위 맞히기</h2><div class=quiz><small>로스쿨　/　2025 → 2026</small><h3>입학생이 가장 많이 늘어난<br>출신 대학은?</h3>
  <p>비교 대상 7개교 중 1위를 골라보세요.</p><button class=cta onclick="lawQuiz()">도전하기</button></div></section></div>`
}
function reveal(j){
  const c=charts[j]
  const options=c.rows.map((r,k)=>k).sort(()=>0.5-Math.random())
  panel('<small>'+c.label+' · '+c.period+'</small><h2>'+c.title+'</h2><p>'+c.scope+'</p>어디가 1위일까?'+options.map(k=>'<button class=opt onclick="showChart('+j+','+k+')">'+c.rows[k][0]+'</button>').join('')+'<button class=cta onclick="showChart('+j+')">바로 순위 보기</button>')
}
function showChart(j,pick){
  const c=charts[j], first=c.rows[0][1]
  const answer=pick===undefined?'':pick===0?'정답! '+c.rows[0][0]+' 1위':c.rows[pick][0]+' · '+(pick+1)+'위'
  const fact=[
    '강남 1평 ≈ 강동 '+(first/c.rows.at(-1)[1]).toFixed(2)+'평',
    '전국 평균 4,332만 원보다 인천 동구가 '+(first-4332).toLocaleString('ko-KR')+'만 원 높았어.',
    '첫 학기 차이가 8학기 내내 같다면 홍익대와 국민대의 차이는 약 '+Math.round((first-c.rows.at(-1)[1])*8)+'만 원.'
    , '1위와 3위의 중위가 차이는 '+money(first-c.rows.at(-1)[1])+'.'
  ][j]
  panel('<small>'+c.period+' · '+c.label+'</small><h2>'+c.scope+'</h2><div class=note>'+(answer?'<b>'+answer+'</b><br>':'')+fact+'</div>'+
    c.rows.map(([name,v],k)=>'<div class="bar '+(pick===k?'picked':'')+'"><div class=row><b>'+(k+1)+'　'+name+(j===3?' · '+c.rows[k][2]+'건':'')+'</b><span>'+(j===3?money(v):j===2?Math.round(v*10000).toLocaleString('ko-KR')+'원':v.toLocaleString('ko-KR')+'만 원')+'</span></div><div style="width:'+100*v/first+'%"></div></div>').join('')+
    (j===3?budgetBox():'')+'<p>'+c.hint+'</p><a target="_blank" rel="noopener noreferrer" href="'+c.url+'">'+c.source+'</a><p>'+c.question+'</p><button class=opt onclick="copyText(this,chartText('+j+'))">순위와 질문 복사</button><button class=cta onclick="start('+c.next+')">'+data[c.next][2]+'</button><button class=opt onclick="reveal('+((j+1)%charts.length)+')">다음 순위 맞히기</button>')
}
function chartText(j){
  const c=charts[j]
  return [c.period+' '+c.scope,...c.rows.slice(0,3).map(([n,v],k)=>(k+1)+'위 '+n+' '+(j===2?Math.round(v*10000)+'원':v+'만 원')),c.question,c.url].join('\n')
}
home()

function money(v){
  return (Math.floor(v/10000)+'억 '+(v%10000?(v%10000).toLocaleString('ko-KR')+'만 ':'')+'원').replace(/^0억 /,'')
}
function differences(x){
  return charts[3].rows.map(([name,v])=>name+' · '+(x===v?'중위가와 같음':money(Math.abs(v-x))+(v>x?' 부족':' 여유'))).join('<br>')
}
function budgetBox(){
  return '<div class=note><label>내 예산과 중위가 비교 <b id="amount">15억 원</b><input type="range" min="5" max="65" step="0.5" value="15" oninput="adjust(this.value)"></label><div id="diff">'+differences(150000)+'</div></div>'
}
function adjust(x){
  document.querySelector('#amount').textContent=money(x*10000)
  document.querySelector('#diff').innerHTML=differences(x*10000)
}

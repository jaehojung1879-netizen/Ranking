const data=[
['음식','🍜','평생 딱 한 봉지, 내 라면은?','신라면|진라면 매운맛|너구리|안성탕면|삼양라면|열라면|짜파게티','면발과 국물 중 뭘 더 중요하게 봤어?'],
['음식','🍗','야식계의 진짜 1인자는?','치킨|족발|피자|떡볶이|라면|곱창','배달비까지 내가 낸다면 1위가 바뀔까?'],
['직장','💸','연봉 빼고, 이직을 결심할 조건은?','주 4일제|완전 재택|칼퇴 보장|좋은 상사|정년 보장|집에서 10분','연봉을 얼마나 더 주면 1위를 포기할 수 있어?'],
['생활','🏠','집값이 같다면 어디에 살래?','한강 뷰|직장 도보권|초역세권|대단지 신축|학군지|숲세권','10년 동안 못 이사한다면?'],
['취향','🎬','기억을 지우고 다시 볼 영화는?','기생충|인터스텔라|올드보이|어벤져스: 엔드게임|인셉션|반지의 제왕','결말을 알고 봐도 여전히 1위야?'],
['직장','🤯','월요일 아침, 제일 싫은 한마디는?','잠깐 회의합시다|주말에 보낸 메일 봤죠?|오늘 회식 어때요?|원래대로 하죠|일단 출력해 봐요|자유롭게 의견 주세요','누가 하느냐에 따라 다르게 들리는 말은?'],
['취향','✈️','공짜 항공권 한 장, 어디로 갈래?','뉴욕|도쿄|파리|런던|발리|시드니','숙박비까지 공짜라면?'],
['생활','🧹','평생 딱 하나만 안 해도 된다면?','설거지|빨래 개기|화장실 청소|분리수거|음식물 쓰레기 버리기|바닥 청소','가장 오래 걸리는 일과 가장 싫은 일이 같아?'],
['음식','🍕','피자에 딱 한 가지 토핑만 남긴다면?','페퍼로니|파인애플|불고기|고구마|새우|베이컨','내 돈으로 한 판을 다 먹어도 같은 선택이야?'],
['취향','🎤','노래방에서 절대 빠지면 안 되는 곡은?','응급실|가시|좋은 날|여행|질풍가도|붉은 노을','혼자 부를 때도 1위가 같아?']]
data.forEach(d=>d[3]=d[3].split('|'))
const m=document.querySelector('main')
let saved={},i,a,b,invited=null
try{for(const [key,v] of Object.entries(JSON.parse(localStorage.rankGak||'{}'))) if(data[key]?.[3] && validBallot(v,data[key][3].length)) saved[Number(key)]=v}catch{}
function home(cat='전체'){
  m.innerHTML=desk()+`<section id="topics"><div class=row><h2>내가 뽑는 TOP 3</h2><small>친구와 비교하기</small></div>
  <div class=tabs>${['전체','음식','직장','생활','취향','대학'].map(x=>`<button class="pill ${cat===x?'on':''}" onclick="filterTopic(this)">${x}</button>`).join('')}</div>
  <div class=choices>${data.map(([category,,title],j)=>`<button data-cat="${category}" onclick="start(${j})"><span>${category}</span>${title}${saved[j]?' ✓':''}</button>`).join('')}</div></section>
  <footer>순위각　·　통계별 기준일과 출처는 각 순위표에서 확인할 수 있어요.</footer>`
  scrollTo(0,0)
}
function filterTopic(btn){
  document.querySelectorAll('#topics .pill').forEach(x=>x.classList.toggle('on',x===btn))
  document.querySelectorAll('[data-cat]').forEach(x=>x.hidden=btn.textContent!=='전체'&&btn.textContent!==x.dataset.cat)
}
function lookup(value){
  const q=value.trim().replace(/\s/g,'')
  const entries=charts.map((c,j)=>[c.title,'showChart('+j+')',[c.label,c.scope,...c.rows.map(r=>r[0])]])
  entries.push(['로스쿨 입학생 출신 대학','lawResult()',['대학',...lawSchools.map(r=>r.name)]])
  data.forEach(([cat,,title,options],j)=>entries.push([title,'start('+j+')',[cat,...options]]))
  const hits=entries.filter(([title,,tags])=>[title,...tags].join('').replace(/\s/g,'').includes(q))
  document.querySelector('#matches').innerHTML=!q?'':hits.map(([title,action])=>`<button class=opt onclick="${action}">${title}</button>`).join('')||'<p>일치하는 주제가 없어요. 지역명이나 학교명으로 검색해 보세요.</p>'
}
function panel(html){m.innerHTML='<section class=panel><div class=row><button onclick="home()">주제 목록</button><small>순위각</small></div>'+html+'</section>';scrollTo(0,0)}
function start(j){invited=null;i=j;a=[];b=null;vote()}
function vote(k){
let v=b||a,d=data[i]
if(k!=null){if(v.includes(k))v.splice(v.indexOf(k),1);else if(v.length<3)v.push(k)}
panel('<h2>'+d[1]+' '+d[2]+'</h2><p>'+(b?'친구 차례':'내 차례')+' · 1위부터 차례로 선택해. 다시 누르면 취소돼.</p>'+d[3].map((x,k)=>'<button class="opt '+(v.includes(k)?'sel':'')+'" onclick="vote('+k+')" '+(!v.includes(k)&&v.length===3?'disabled':'')+'><b>'+(v.indexOf(k)+1||'＋')+'</b>'+x+'</button>').join('')+'<button class=cta onclick="finish()" '+(v.length===3?'':'disabled')+'>'+(b?'둘이 비교하기':'내 순위 보기')+' · '+v.length+'/3</button>')
}
function finish(){if(invited){b=invited;invited=null}saved[i]=[...a];try{localStorage.rankGak=JSON.stringify(saved)}catch{}result()}
function pass(){panel('<h2>이제 친구 차례!</h2><p>이 화면 그대로 기기를 건네줘. 친구가 고른 순위는 저장되지 않아.</p><button class=cta onclick="b=[];vote()">친구 순위 고르기</button><button class=opt onclick="result()">내 결과로 돌아가기</button>')}
function result(){
let d=data[i],n=k=>d[3][k],{same,gap}=b?compareRanks(a,b):{}
let rank=x=>x===4?'순위 밖':x+'위'
panel('<h2>'+d[2]+'</h2>'+(b?'<div class=note><b>TOP 3 중 '+same+'개 일치 · '+(a[0]===b[0]?'1위도 통했어!':'1위는 갈렸어!')+'</b><br>'+(gap[1]===gap[2]?'순서까지 완벽하게 같아.':n(gap[0])+'에서 갈렸네. 나는 '+rank(gap[1])+', 친구는 '+rank(gap[2]))+'</div>':'')+'<div class=pair><b>#</b><b>나</b>'+(b?'<b>친구</b>':'')+'</div>'+a.map((k,j)=>'<div class=pair><strong>'+(j+1)+'</strong><b>'+n(k)+'</b>'+(b?'<b>'+n(b[j])+'</b>':'')+'</div>').join('')+'<p>'+d[4]+'</p><div class=note>내 비교 코드 <b>'+code()+'</b><br><small>같은 버전에서 ‘코드 입력’으로 비교할 수 있어. 코드에는 주제와 내 순위가 담겨 있어.</small><button onclick="copyText(this,code())">코드만 복사</button></div><button class=cta onclick="pass()">'+(b?'다른 친구와 비교':'이 기기에서 친구와 비교')+'</button><button class=opt onclick="copyResult(this)">결과 문구 복사</button><div class=row><button class=pill onclick="start(i)">다시 고르기</button><button class=pill onclick="start((i+1)%data.length)">다음 주제</button></div>')
}
async function copyResult(el){let d=data[i],t=[d[2],...a.map((k,j)=>(j+1)+'위 '+d[3][k]+(b?' / 친구 '+d[3][b[j]]:'')),b?d[4]:'너의 TOP 3는? 후보는 '+d[3].join(', ')].join('\n');return copyText(el,t)}
async function copyText(el,t){try{await navigator.clipboard.writeText(t);el.textContent='복사했어!'}catch{let x=document.createElement('textarea');x.value=t;el.replaceWith(x);x.select()}}
function historyView(){invited=null;panel('<h2>내 순위</h2><p>이 브라우저에서 고른 주제별 마지막 순위야.</p>'+(Object.keys(saved).map(j=>'<button class=opt onclick="i='+j+';a=saved[i].slice();b=null;result()">'+data[j][1]+' '+data[j][2]+'</button>').join('')||'<button class=cta onclick="home()">첫 순위 만들기</button>'))}
function code(){return 'R1-'+i+'-'+a.join('')}
function join(){
  panel('<h2>친구와 비교하기</h2><form><label for="code">친구가 보낸 순위 코드</label><input id="code" autocomplete="off" maxlength="18" required><p role="alert"></p><button class=cta>내 TOP 3 고르기</button></form>')
  document.querySelector('form').onsubmit = e => {
    e.preventDefault()
    const invite = readCode(document.querySelector('#code').value,data)
    if (!invite) {
      document.querySelector('[role=alert]').textContent='코드를 확인해 줘. R1부터 끝까지 입력해야 해.'
      return
    }
    start(invite.topic)
    invited=invite.picks
  }
}

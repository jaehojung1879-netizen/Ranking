const test=require('node:test'),assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
test('공개 통계와 주관식 선택 분리, 전체 순위와 선택 경로',()=>{
  const main={}
  const run=vm.createContext({document:{querySelector:k=>k==='main'?main:{innerHTML:''}},scrollTo(){},localStorage:{},assert})
  for(const f of ['comparison.js','app.js','charts.js']) vm.runInContext(fs.readFileSync(f,'utf8'),run)
  vm.runInContext(`
    assert.match(m.innerHTML,/숫자로 보는 순위/)
    charts.forEach((c,j)=>{
      reveal(j)
      c.rows.forEach(([name,v],k)=>{
        if(k)assert.ok(c.rows[k-1][1]>v)
        showChart(j,k)
        assert.ok(m.innerHTML.includes(c.url))
        assert.ok(m.innerHTML.includes(k===0?'정답!':(k+1)+'위'))
      })
      assert.ok(chartText(j).includes(c.period))
      start(c.next);vote(0);vote(1);vote(2);finish()
      assert.ok(m.innerHTML.includes(code()))
    })
    showChart(0);assert.match(m.innerHTML,/1.99평/)
    showChart(1);assert.match(m.innerHTML,/2,682/)
    showChart(2);assert.match(m.innerHTML,/184만/)
    showChart(3);assert.match(m.innerHTML,/7억 4,000만 원/);assert.match(m.innerHTML,/298건/);assert.match(differences(155000),/강동구 · 중위가와 같음/);assert.equal(money(200000),"20억 원")
  `,run)
})

test('학부별 인원과 증가 폭 분리, 두 학교 역전, 원문과 공유 단위',()=>{
  const main={}
  const run=vm.createContext({document:{querySelector:k=>k==='main'?main:{innerHTML:''}},scrollTo(){},localStorage:{},assert})
  for(const f of ['comparison.js','app.js','charts.js']) vm.runInContext(fs.readFileSync(f,'utf8'),run)
  vm.runInContext(`
    assert.match(m.innerHTML,/로스쿨/)
    lawQuiz()
    assert.ok(m.innerHTML.includes('경찰대'))
    assert.equal(lawRows('now')[0].name,'서울대')
    assert.equal(lawRows('change')[0].name,'고려대')
    assert.match(lawGap(0,1),/60명.*15명/)
    assert.match(lawGap(5,6),/경찰대 11명.*한양대 4명/)
    assert.match(lawGap(0,0),/다른 학교/)
    for (const key of Object.keys(lawModes)){
      lawResult(key,1)
      assert.match(m.innerHTML,/정답!/)
      assert.ok(!lawText(key).includes('만 원'))
      for(const url of Object.values(lawSources))assert.ok(m.innerHTML.includes(url))
    }
        assert.ok(lawText("change").includes("고려대 +41명"))
  `,run)
})

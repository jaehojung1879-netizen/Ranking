const test = require('node:test')
const assert = require('node:assert/strict')
const {compareRanks,readCode} = require('./comparison')
test('같은 순서, 순서만 다른 경우, 완전히 다른 경우',()=>{
  const a=[0,1,2]
  assert.deepEqual(compareRanks(a,a),{same:3,gap:[0,1,1]})
  assert.deepEqual(compareRanks(a,[2,1,0]),{same:3,gap:[0,1,3]})
  assert.deepEqual(compareRanks(a,[3,4,5]),{same:0,gap:[0,1,4]})
  assert.deepEqual(compareRanks(a,[0,3,1]),{same:2,gap:[3,4,2]})
})
test('코드 해석 및 유효하지 않은 입력 거절',()=>{
  const topics=[[null,null,null,['a','b','c','d']]]
  assert.deepEqual(readCode(' r1-0-321 ',topics),{topic:0,picks:[3,2,1]})
  for(const bad of ['R1-0-111','R1-1-012','R1-0-014','R1-0-12','<b>'])
    assert.equal(readCode(bad,topics),null)
})

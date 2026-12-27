// Topic and candidate positions are permanent in v1. Append new entries only.
function validBallot(picks, count) {
  return Array.isArray(picks) && picks.length === 3 &&
    new Set(picks).size === 3 &&
    picks.every(k => Number.isInteger(k) && k >= 0 && k < count)
}

function readCode(text, topics) {
  const match = text.trim().match(/^R1-(\d{1,4})-(\d)(\d)(\d)$/i)
  if (!match) return null
  const [topic, ...picks] = match.slice(1).map(Number)
  if (!topics[topic] || !validBallot(picks, topics[topic][3].length)) return null
  return {topic, picks}
}

function compareRanks(a, b) {
  const place = (list, k) => list.includes(k) ? list.indexOf(k) + 1 : 4
  const rows = [...new Set([...a, ...b])].map(k => [k, place(a,k), place(b,k)])
  const distance = row => Math.abs(row[1] - row[2])
  return {
    same: a.filter(k => b.includes(k)).length,
    gap: rows.sort((x,y) => distance(y) - distance(x))[0]
  }
}
if (typeof module !== 'undefined') module.exports = {compareRanks, readCode}

// Normalize shorthand, number words and small spelling errors before matching intent.
const vocabulary = [
  'mortgage', 'deposit', 'account', 'monthly', 'interest', 'borrow', 'repayment',
  'personal', 'minimum', 'maximum', 'eligible', 'maintenance', 'opening', 'payment',
]

function correct(word: string) {
  if (word.length < 5 || word.length > 12 || vocabulary.includes(word)) return word
  for (const target of vocabulary) {
    if (Math.abs(word.length - target.length) > 1) continue
    let i = 0
    while (i < word.length && word[i] === target[i]) i++
    const a = word.slice(i)
    const b = target.slice(i)
    if (a.slice(1) === b || b.slice(1) === a || a.slice(1) === b.slice(1)
      || (a[0] === b[1] && a[1] === b[0] && a.slice(2) === b.slice(2))) return target
  }
  return word
}

const small = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const tens = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')

// Combine scaled groups before splitting independent questions at "and".
function scales(text: string) {
  return text.replace(/\b(\d) hundred(?: (?:and )?(\d{1,2})\b)?/g,
    (_, hundreds, rest) => String(Number(hundreds) * 100 + Number(rest || 0)))
    .replace(/\b(\d+(?:\.\d+)?)\s*(k|grand|thousand|million)\b(?: (?:and )?(\d{1,3})\b(?!\s*(?:years|months|%|yo)))?/g,
      (_, n, unit, rest) => String(Math.round(Number(n) * (unit === 'million' ? 1000000 : 1000)) + Number(rest || 0)))
}

export function normalize(text: string) {
  return scales(text.toLowerCase().replace(/’/g, "'").replace(/[-_]/g, ' ')
    .replace(/\b(a|one) (hundred|thousand|million)\b/g, '1 $2')
    .replace(/\b(home|housing|house) loans?\b/g, 'mortgage')
    .replace(/\b(accounts|mortgages|loans)\b/g, word => word.slice(0, -1))
    .replace(/\b(a|one) year\b/g, '1 year')
    .replace(/\b(annually|yearly|per year|each year|every year)\b/g, 'over 12 months')
    .replace(/\bquarterly\b/g, 'over 3 months')
    .replace(/\b[a-z]+\b/g, word => {
      const n = small.indexOf(word)
      if (n >= 0) return String(n)
      const t = tens.indexOf(word)
      return t >= 0 ? String((t + 2) * 10) : correct(word)
    })
    .replace(/\b([2-9])0\s+([1-9])\b/g, '$1$2')
    .replace(/(\d)[, .](?=\d{3}\b)/g, '$1'))
    .replace(/\b(?:euros?|eur)(?=\b|\d)/g, '€')
    .replace(/\s*(?:per cent|percent)\b/g, '%')
    .replace(/(\d)(yrs?|years?|mos?|mths?|months?)\b/g, '$1 $2')
    .replace(/\b(?:yrs?|years?)\b/g, 'years')
    .replace(/\b(?:mos?|mths?|months?)\b/g, 'months')
    .replace(/\b(i am|i'm|im|aged?) (\d{1,3}) years\b(?! old)/g, '$1 $2 years old')
    .replace(/\b(?:laon|loans)\b/g, 'loan')
    .replace(/\s+/g, ' ').trim()
}

export function readAge(q: string) {
  const match = q.match(/\b(\d{1,3})\s*(?:years\s*old|y[./\s]?o|yrs? old)\b/)
    ?? q.match(/^(?:what about |how about )?(\d{1,2})(?:[,.!?]|$)/)
    ?? q.match(/\b(?:aged?|at|i am|i'm|im|he is|she is|son is|daughter is|turned|turning|my age is|age of)\s+(\d{1,3})\b(?!\s*(?:months|years|%|€|[.,]\d))/)
  return match ? Number(match[1]) : undefined
}

export function readMoney(q: string) {
  if (/[$£¥]|\b(usd|gbp|dollars?|pounds?)\b/.test(q)) return undefined
  const match = q.match(/€\s*(\d+(?:\.\d+)?)\b|\b(\d+(?:\.\d+)?)\s*€|\b(\d{3,})\b(?!\s*(?:%|months|years))/)
  return match ? Number(match[1] ?? match[2] ?? match[3]) : undefined
}

export function readMonths(q: string) {
  const match = q.match(/\b(\d+(?:\.\d+)?)\s*(months|years)\b(?! old)/)
  return match ? Number(match[1]) * (match[2] === 'years' ? 12 : 1) : undefined
}

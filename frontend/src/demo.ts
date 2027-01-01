import loans from '../../backend/documents/loans.txt?raw'
import mortgage from '../../backend/documents/mortgage.txt?raw'
import accounts from '../../backend/documents/accounts.txt?raw'
import services from '../../backend/documents/services.json'
import config from '../../backend/search.json'
import topics from '../../backend/documents/topics.json'
import { normalize, readAge, readMoney, readMonths } from './language'

export const documents = { loans, mortgage, accounts }
export type Topic = keyof typeof documents

// Read both the display sentences and numeric limits from the same source.
function fact(topic: Topic, phrase: string) {
  const text = documents[topic].split(/\r?\n/).find(line => line.includes(phrase))
  if (!text) throw new Error('Missing document fact: ' + phrase)
  return { text, limit: Number(text.match(/[\d,]+/)?.[0].replaceAll(',', '')) }
}
const age = fact('loans', 'minimum age')
const amount = fact('loans', 'maximum personal loan amount')
const minimum = fact('loans', 'minimum personal loan amount')
const income = fact('loans', 'minimum verified net monthly income')
const minimumTerm = fact('loans', 'minimum personal loan term')
const approval = fact('loans', 'Approval is not guaranteed')
const upperAge = fact('loans', 'no maximum age')
const loanTerm = fact('loans', 'maximum repayment period')
const deposit = fact('mortgage', 'deposit')
const mortgageTerm = fact('mortgage', 'period')
const opening = fact('accounts', 'Opening')
const fee = fact('accounts', 'monthly')
const money = (n: number) => 'EUR ' + n.toLocaleString('en-US', { maximumFractionDigits: 2 })

const hints = {
  loans: 'Ask about age, income, pensions, fees, application steps or repayment limits.',
  accounts: 'The account document covers opening costs and monthly fees. Try “How much will I pay over 12 months?”',
  mortgage: 'The mortgage document covers the minimum deposit and longest term. Try “Is 15% down enough?”',
}

function topicFor(q: string): Topic | undefined {
  if (/\b(standing orders?|direct debits?|paper statements?|deposit cash|cash deposits?)\b/.test(q)) return 'accounts'
  if (/\b(property|flat|apartment|house|home buyer|homebuyer|housing finance)\b/.test(q)) return 'mortgage'
  if (/\b(borrower|borrowing power|personal finance|unsecured credit|pay back money)\b/.test(q)) return 'loans'
  if (/\b(bank charges|maintenance charges?|current a\/c|banking costs?|checking|acct)\b/.test(q)) return 'accounts'
  if (/\b(mortgage|home loan|housing loan|house loan|home financing|home purchase|property purchase|buy(?:ing)? (?:my |a |an )?(?:first )?(?:house|home|flat|apartment|property))\b/.test(q)) return 'mortgage'
  if (/\b(loan|borrow|borrowing|personal credit|personal financing|lending|lend|financing|borrowing limit)\b/.test(q)) return 'loans'
  if (/\b(account|acct|banking plan|checking|current a\/c|banking fees?)\b/.test(q)) return 'accounts'
  if (/\b(deposit|down ?payment|money down|put down|up ?front|cash down)\b|%\s*down\b/.test(q)) return 'mortgage'
  if (/\b(maintenance|monthly|monthly service|bank) (fee|fees|charge|charges|cost)\b/.test(q)) return 'accounts'
  if (/\b(repayment|repay|pay back)\b/.test(q) && /\b(personal|money)\b/.test(q)) return 'loans'
}

function ageAnswer(q: string, years?: number, sum?: number, months?: number) {
  if (years === undefined) return age.text
  if (years < age.limit) return 'No. ' + age.text
  if (/\b(he|she|daughter|son|person|someone|they)\b/.test(q) || /\ban? \d+ years old\b/.test(q)) {
    return 'Yes, a person aged ' + years + ' can apply based on age. ' + upperAge.text + ' ' + approval.text
  }
  const duration = months && months % 12 === 0 ? months / 12 + (months === 12 ? ' year' : ' years') : months + ' months'
  const request = sum ? '€' + sum.toLocaleString('en-US') : 'a personal loan'
  const headline = 'Yes, you can apply for ' + request + (months ? ' over ' + duration : '') + '.'
  const details = sum || months
    ? 'At ' + years + ', you meet the age requirement.' + (sum ? ' The loan limit is €' + amount.limit.toLocaleString('en-US') + (months ? ' and the longest term is ' + loanTerm.limit / 12 + ' years.' : '.') : '')
    : 'At ' + years + ', you meet the minimum age of ' + age.limit + '. Test Bank has no maximum age.'
  return [headline, details, 'To qualify, you need at least €' + income.limit.toLocaleString('en-US') + ' in net monthly income and a credit and affordability check.'].join('\n')
}

function termAnswer(q: string, home: boolean) {
  const rule = home ? mortgageTerm : loanTerm
  const months = readMonths(q)
  if (months === undefined) return rule.text
  if (!months) return 'Please specify a positive repayment period.'
  const floor = home ? fact('mortgage', 'minimum mortgage term') : minimumTerm
  if (months < floor.limit * (home ? 12 : 1)) return 'That term is too short. ' + floor.text
  const maximum = rule.limit * (home ? 12 : 1)
  return (months > maximum ? 'That term exceeds the limit. ' : 'That term is within the limit. ') + rule.text
}

function loanAnswers(q: string) {
  const answers: string[] = []
  const years = readAge(q)
  const sum = readMoney(q.replace(/\b\d{3} years old\b/g, ''))
    ?? (/\b(?:borrow|loan of|loan for) (\d{1,2})\b(?!\s*(?:years|months|%))/.test(q)
      ? Number(q.match(/\b(?:borrow|loan of|loan for) (\d{1,2})\b/)![1]) : undefined)
  const months = readMonths(q)
  if (years !== undefined && years >= age.limit && (sum !== undefined || months !== undefined)) {
    const problems: string[] = []
    if (sum !== undefined && (sum < minimum.limit || sum > amount.limit)) problems.push(sum < minimum.limit ? minimum.text : amount.text)
    if (months !== undefined && (months < minimumTerm.limit || months > loanTerm.limit)) problems.push(months < minimumTerm.limit ? minimumTerm.text : loanTerm.text)
    if (problems.length) return ['No, the requested loan falls outside the limits.', ...problems]
    return [ageAnswer(q, years, sum, months)]
  }
  const wantsAge = years !== undefined || /\b(age|old enough|how old|youngest|underage|minors?|under 18|years old|adult|eligible|qualify|eligibility)\b/.test(q)
  const wantsTerm = asksTerm(q)
  const wantsAmount = sum !== undefined || /\b(amount|how much|how big|how large|how high|largest|biggest|most|ceiling|cap|size|upper limit)\b/.test(q)
    || (!wantsAge && !wantsTerm && /\b(maximum|max|limit)\b/.test(q))
  if (wantsAge) answers.push(ageAnswer(q, years))
  if (wantsAmount && !/\b(minimum|min|smallest|least) (amount|loan size|loan amount)\b/.test(q)) {
    if (sum !== undefined && sum < minimum.limit) answers.push(money(sum) + ' is below the minimum. ' + minimum.text)
    else if (sum && sum > amount.limit) answers.push(money(sum) + ' exceeds the limit by ' + money(sum - amount.limit) + '. ' + amount.text)
    else if (sum) answers.push(money(sum) + ' is within the ' + money(amount.limit) + ' limit. Approval is not guaranteed.')
    else answers.push(amount.text)
  }
  if (wantsTerm) answers.push(termAnswer(q, false))
  if (!answers.length && /\b(get|apply|take|need|want|available|requirements|conditions|rules|criteria|offer|can i borrow|can you lend)\b/.test(q)) {
    answers.push(age.text, upperAge.text, minimum.text, amount.text, minimumTerm.text, loanTerm.text, income.text, approval.text)
  }
  return answers
}

function asksTerm(q: string) {
  return /\b(repay\w*|pay (?:it )?back|pay off|how long|how many (years|months)|terms?|duration|period|tenure|longest|spread|installments?|instalments?)\b/.test(q)
    || readMonths(q) !== undefined
}

function mortgageAnswers(q: string) {
  const answers: string[] = []
  const pct = q.match(/(\d+(?:\.\d+)?)\s*%/)
  const price = readMoney(q)
  const down = /\b(deposit|down ?payment|down|up ?front|initial payment|cash|need to save|savings needed|own money|save up|contribution)\b/.test(q)
  if (down || pct || (price && /\b(house|home|property|flat|apartment)\b/.test(q))) {
    if (pct) {
      const offered = Number(pct[1])
      answers.push((offered < deposit.limit ? 'That falls short by ' + Number((deposit.limit - offered).toFixed(2)) + ' percentage points. ' : 'That meets the minimum. ') + deposit.text)
    } else answers.push(deposit.text)
    if (price && /\b(price|costs?|worth|valued|buy|buying|priced)\b|€?\s*\d+ ?€? (house|home|flat|property|apartment)\b/.test(q)
      && !/\b(saved|savings|have|put down €?\s*\d+|loan amount)\b/.test(q)) {
      answers.push('For a property priced at ' + money(price) + ', that works out to ' + money(price * deposit.limit / 100) + '.')
    }
  }
  if (asksTerm(q)) answers.push(termAnswer(q, true))
  if (!answers.length && /\b(requirements|conditions|rules|criteria|qualify|eligible)\b/.test(q)) {
    answers.push(deposit.text, mortgageTerm.text, 'The document doesn’t list all approval criteria.')
  }
  return answers
}

function accountAnswers(q: string) {
  const answers: string[] = []
  const open = /\b(open|opening|create|creating|set up|setup|start|sign up|register|join|new)\b/.test(q)
  const recurring = /\b(monthly|months|years|maintenance|recurring|keep|keeping|running|ongoing|maintain|service)\b/.test(q)
  if (open || (!recurring && /\bfree\b/.test(q))) answers.push(opening.text)
  if (recurring || (!open && /\b(fees?|costs?|charges?|charged|charging|pricing|price|pay|paid|free|how much|expensive)\b/.test(q))) {
    answers.push(fee.text)
    const months = readMonths(q)
    if (months && Number.isInteger(months) && months <= 1200) {
      answers.push('At that rate, ' + months + ' months would cost ' + money(months * fee.limit) + '.')
    }
  }
  return answers
}

const unsupported = /\b(credit score|salary|penalty|income|insurance|balance|late fee|overdraft|withdrawal|transfer|annual|yearly|closing|waive\w*|business|auto|car|student|maximum age|oldest|maximum deposit|early repayment|documents required|paperwork|id required|processing time|how fast|approval time|how soon|online|residen\w*|employment|job|collateral|guarantor|credit card|debit card|atm|tax|joint|savings account|minimum loan amount|minimum amount|minimum term)\b/
const rates = /\b(interest|rates?|apr|apy|aer|yield|borrowing costs?|monthly payments?|monthly repayments?|monthly instalments?|monthly installments?)\b/
const overview = /\b(tell me about|overview|summarize|summary|what (?:do you|can you) (?:tell|offer|know)|details|information about|what are the rules)\b/

const entries = services.map(({ subject, intent, answer }) => ({
  subject: new RegExp('\\b(' + subject + ')\\b'),
  intent: new RegExp('\\b(' + intent + ')\\b'),
  answer,
}))

function policyAnswers(topic: Topic, q: string) {
  const answers = topics[topic]
    .filter(rule => new RegExp('\\b(?:' + rule.pattern + ')\\b').test(q))
    .map(rule => fact(topic, rule.start).text)
  if (topic !== 'loans' || !answers.length) return answers
  const years = readAge(q)
  const pay = q.match(/\b(?:earn|income|salary|pension|wages)(?: is| of)?\s*€?\s*(\d+(?:\.\d+)?)\s*€?/)
  const monthly = pay && !/\b(gross|annual|weekly|daily|over 12 months|1 years)\b|[$£¥]|dollars|pounds/.test(q)
  const lowIncome = monthly && Number(pay[1]) < income.limit
  const request = pay ? q.replace(pay[0], ' ') : q
  const amountRequest = request.match(/\b(?:borrow|loan of|loan for)\s*€?\s*(\d+(?:\.\d+)?)\b(?!\s*(?:months|years|%))/)
  const months = readMonths(request)
  const checks: string[] = []
  if (amountRequest && !/[$£¥]|dollars|pounds/.test(request)) {
    const sum = Number(amountRequest[1])
    if (sum < minimum.limit) checks.push(minimum.text)
    if (sum > amount.limit) checks.push(amount.text)
  }
  if (months !== undefined && (months < minimumTerm.limit || months > loanTerm.limit)) checks.push(termAnswer(request, false))
  if (years !== undefined && years < age.limit) checks.push(age.text)
  if (lowIncome) checks.push('If this is your net monthly income, it falls below the income threshold.')
  if (checks.length) answers.unshift('No, under the stated conditions.', ...checks)
  else if (years !== undefined) answers.unshift(ageAnswer(q, years))
  if (monthly && !lowIncome) answers.push('If this is your net monthly income, it meets the income threshold.')
  if (lowIncome) answers.push(income.text)
  if (years === undefined && (pay || /\b(pension|pensioner|retired|retiree|retirement)\b/.test(q))) answers.push(income.text, approval.text)
  return [...new Set(answers)].filter(line => !answers.some(other => other !== line && other.includes(line)))
}

function answerPart(q: string, previous?: Topic) {
  const generalAge = /^(?:(?:(?:what(?: is|'s)|what about|tell me) (?:the )?)?min(?:imum)? age(?: requirement)?|how old (?:do i (?:have|need) to|must i) be)(?: please)?[.!]*$/.test(q)
  if (generalAge && !previous) {
    return {
      answer: age.text + ' The documents do not specify a minimum age for other banking products.',
      source: 'loans.txt', topic: 'loans' as const, hint: '',
    }
  }
  const explicit = topicFor(q)
  const followUp = /^(and|but|what about|how about|what if|can i|how (much|long|old)|is it|what does it|what is the|what's the|does it|i am|i'm|\d+|€)\b/.test(q)
  const topic = explicit ?? (followUp || rates.test(q) || asksTerm(q) || readMoney(q) !== undefined || /\b(limit|maximum|minimum|fees?|age|income|salary|pension|retired|collateral|guarantor|credit score)\b/.test(q) ? previous : undefined)
  const source = topic ? topic + '.txt' : null
  const hint = topic ? hints[topic] : 'Try asking about personal loan limits, a mortgage down payment or bank account fees.'
  const unknown = { answer: 'Insufficient information.', source, topic, hint }
  if (/^(hi|hello|hey|help|what can (i ask|you do))[\s!?.]*$/.test(q)) {
    return { ...unknown, answer: 'I can check loan limits, calculate mortgage deposits and account costs, or explain cards, ATM limits, transfers, savings and statements.' }
  }
  const matches = entries.filter(entry => entry.subject.test(q) && entry.intent.test(q))
  const definition = /\b(apr|apy|aer)\b/.test(q) && matches.some(entry => entry.answer.startsWith('APR means'))
  if (!definition && (rates.test(q) || /\b(emi|amortization|fixed or variable|monthly payment|how much (?:will|would) i repay)\b/.test(q))) {
    return { ...unknown, hint: 'The fictional bank publishes no interest rates or APRs. I can’t quote a rate or calculate monthly repayments. ' + hint }
  }
  if (topic && !/\b(credit card|international|overseas|foreign|car|student|business|auto|savings account)\b/.test(q)) {
    const policy = policyAnswers(topic, q)
    if (policy.length) return { answer: policy.join('\n'), source, topic, hint: '' }
  }
  if (matches.length && !/\b(credit card|international|overseas|foreign|car loan|student loan|business)\b/.test(q)) {
    return { answer: matches.map(entry => entry.answer).join('\n'), source: 'services.json', topic: explicit, hint: '' }
  }
  if (!topic) return unknown
  if (unsupported.test(q) || /[$£¥]|\b(usd|gbp|dollars?|pounds?|minimum personal loan amount|smallest loan|minimum repayment|shortest|how to apply|how do i apply|how do i open|how can i open|opening hours|branch|bank statement|passport|million)\b/.test(q)) return unknown
  if (/\b(how long|how many days|how much time)\b/.test(q) && /\b(approval|approved|process|processing|applications?|receive|get|wait|decision|opening)\b/.test(q) && !/\b(repay|pay back)\b/.test(q)) return unknown
  if (topic === 'mortgage' && (readAge(q) !== undefined || /\b(age|how old|youngest)\b/.test(q))) return unknown
  if (topic === 'accounts' && (readAge(q) !== undefined || /\b(deposit|age|how old)\b/.test(q))) return unknown
  if (topic === 'loans' && /\b(deposit|fees?|charges?|costs?)\b/.test(q)) return unknown
  const answers = topic === 'loans' ? loanAnswers(q)
    : topic === 'mortgage' ? mortgageAnswers(q) : accountAnswers(q)
  if (!answers.length && (overview.test(q) || /^(personal loan|loan|mortgage|(?:bank )?account)\??$/.test(q))) {
    answers.push(...documents[topic].trim().split(/\r?\n/))
  }
  if (!answers.length) return unknown
  return { answer: answers.join('\n'), source, topic, hint: '' }
}

export function demoAnswer(question: string, previous?: Topic) {
  const q = normalize(question)
  if (/\b(personal loan|loan)\b/.test(q) && /\bmortgage\b/.test(q) && asksTerm(q) && !rates.test(q) && /\b(compare|vs|versus|longer|both)\b/.test(q)) {
    return { answer: 'Personal loan — ' + loanTerm.text + '\nMortgage — ' + mortgageTerm.text,
      topic: undefined, source: 'loans.txt, mortgage.txt', hint: '' }
  }
  const parts = q.split(/\s*(?:[?;]+|,\s+(?=(?:the )?(?:interest|apr|rates?|mortgage|account|what|how)\b)|\band\b|\bplus\b)\s*/).filter(Boolean)
  const groups: string[] = []
  for (const part of parts) {
    const last = groups.at(-1)
    if (last && !rates.test(last) && !rates.test(part) &&
      ((readAge(last) !== undefined && !topicFor(last) && topicFor(part) === 'loans') ||
      ((!topicFor(last) && !entries.some(e => e.subject.test(last)) && !previous) ||
       (!topicFor(part) && !entries.some(e => e.subject.test(part)) && !/^(what|how|is|do|can|are)\b/.test(part))))) {
      groups[groups.length - 1] += ' and ' + part
    } else groups.push(part)
  }
  let topic = previous ?? topicFor(q)
  const replies = (groups.length ? groups : [q]).map(part => {
    const reply = answerPart(part, topic)
    topic = reply.topic
    return reply
  })
  const unique = (values: (string | null)[], separator: string) => [...new Set(values.filter(Boolean))].join(separator)
  return { answer: unique(replies.map(r => r.answer), '\n'), source: unique(replies.map(r => r.source), ', ') || null,
    hint: unique(replies.map(r => r.hint), '\n'), topic }
}

// Preserve precise comparisons, explicit policies, follow-ups and missing-rate checks.
// For open-ended questions, use the actual closest passage instead of a generic overview.
export async function askDemo(question: string, previous?: Topic) {
  const result = demoAnswer(question, previous)
  const q = normalize(question)
  const unknown = result.answer === 'Insufficient information.'
  const broad = result.answer.includes(age.text) && result.answer.includes(amount.text)
  if ((!unknown && !broad) || rates.test(q) || new RegExp(config.unsupported).test(q)
    || /\d|[%€$£¥]|\b(age|how old|emi|amortization|repayments?|approved|eligibility|rules|requirements|conditions|overview|summary)\b/.test(q)
    || /^(?:personal )?loan\??$/.test(q) || q.includes(';') || q.includes('? ')) return result
  try {
    const { semanticMatch } = await import('./semantic')
    const hit = await semanticMatch(question)
    if (!hit) return result
    return {
      answer: hit.text, source: hit.source,
      topic: hit.source === 'services.json' ? undefined : hit.source.split('.')[0] as Topic,
      hint: 'Matched by meaning in the banking documents.',
    }
  } catch {
    return { ...result, hint: 'Semantic search is unavailable. ' + result.hint }
  }
}

export function showExamples(form: HTMLFormElement, input: HTMLTextAreaElement) {
  document.querySelector('.badge')!.textContent = 'Semantic search'
  const examples = document.createElement('div')
  examples.className = 'examples'
  function clearSelection() {
    examples.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false')
  }
  input.addEventListener('input', clearSelection)
  form.addEventListener('reset', clearSelection)
  for (const [label, prompt] of [
    ['Loan age', 'I’m 44. Can I borrow €20,000 for 4 years?'],
    ['Mortgage deposit', 'What deposit would I need on a €250,000 house?'],
    ['Account fee', 'Is it free to open an account and what does it cost per month?'],
    ['Unknown rate', 'What is the personal loan interest rate?'],
    ['Lost card', 'I lost my debit card. How can I freeze it?'],
    ['Transfers', 'How long does a domestic transfer take?'],
    ['Shared finances', 'My spouse and I would like to share our finances.'],
  ]) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.setAttribute('aria-pressed', 'false')
    button.onclick = () => {
      input.value = prompt
      input.dispatchEvent(new Event('input'))
      button.setAttribute('aria-pressed', 'true')
      form.requestSubmit()
    }
    examples.append(button)
  }
  const caption = document.createElement('p')
  caption.className = 'examples-label'
  caption.textContent = 'Try an example'
  input.after(caption, examples)
  const note = document.createElement('p')
  note.className = 'demo-note'
  note.textContent = 'This demo searches fictional banking rules in your browser. The first semantic search downloads a local model (8 MB). Your questions stay on this device. '
  const link = document.createElement('a')
  link.href = 'https://github.com/QAFerenc/AI-Bank-RAG-Fullstack-Testing'
  link.textContent = 'View code and tests on GitHub'
  note.append(link)
  document.querySelector('main')!.after(note)
  void import('./semantic').then(module => module.showLicense()).catch(() => {})
}

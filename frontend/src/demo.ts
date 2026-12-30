import loans from '../../backend/documents/loans.txt?raw'
import mortgage from '../../backend/documents/mortgage.txt?raw'
import accounts from '../../backend/documents/accounts.txt?raw'
import services from '../../backend/documents/services.json'
import { normalize, readAge, readMoney, readMonths } from './language'

const documents = { loans, mortgage, accounts }
export type Topic = keyof typeof documents

// Read both the display sentences and numeric limits from the same source.
function fact(topic: Topic, phrase: string) {
  const text = documents[topic].split(/\r?\n/).find(line => line.includes(phrase))
  if (!text) throw new Error('Missing document fact: ' + phrase)
  return { text, limit: Number(text.match(/[\d,]+/)?.[0].replaceAll(',', '')) }
}
const age = fact('loans', 'minimum age')
const amount = fact('loans', 'amount')
const loanTerm = fact('loans', 'period')
const deposit = fact('mortgage', 'deposit')
const mortgageTerm = fact('mortgage', 'period')
const opening = fact('accounts', 'Opening')
const fee = fact('accounts', 'monthly')
const money = (n: number) => 'EUR ' + n.toLocaleString('en-US', { maximumFractionDigits: 2 })

const hints = {
  loans: 'The loan document covers minimum age, maximum amount and repayment time. Try “Can I borrow €20,000 for 4 years?”',
  accounts: 'The account document covers opening costs and monthly fees. Try “How much will I pay over 12 months?”',
  mortgage: 'The mortgage document covers the minimum deposit and longest term. Try “Is 15% down enough?”',
}

function topicFor(q: string): Topic | undefined {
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

function ageAnswer(q: string, years?: number) {
  if (years === undefined || !/\b(can|could|eligible|allowed|qualify|apply|old enough|possible|able|approved|get|take|want|need)\b/.test(q)) return age.text
  if (years < age.limit) return 'No. ' + age.text
  if (/\b(he|she|daughter|son|person|someone|they)\b/.test(q) || /\ban? \d+ years old\b/.test(q)) {
    return 'A person aged ' + years + ' meets the minimum age requirement. ' + age.text + ' Approval is not guaranteed.'
  }
  return 'At ' + years + ', you meet the minimum age of ' + age.limit + ' for a personal loan. The document doesn’t say whether the loan would be approved.'
}

function termAnswer(q: string, home: boolean) {
  const rule = home ? mortgageTerm : loanTerm
  const months = readMonths(q)
  if (months === undefined) return rule.text
  if (!months) return 'Please specify a positive repayment period.'
  const maximum = rule.limit * (home ? 12 : 1)
  return (months > maximum ? 'That term exceeds the limit. ' : 'That term is within the limit. ') + rule.text
}

function loanAnswers(q: string) {
  const answers: string[] = []
  const years = readAge(q)
  const sum = readMoney(q)
  const wantsAge = years !== undefined || /\b(age|old enough|how old|youngest|underage|minors?|under 18|years old|adult|eligible|qualify|eligibility)\b/.test(q)
  const wantsTerm = asksTerm(q)
  const wantsAmount = sum !== undefined || /\b(amount|how much|how big|how large|how high|largest|biggest|most|ceiling|cap|size|upper limit)\b/.test(q)
    || (!wantsAge && !wantsTerm && /\b(maximum|max|limit)\b/.test(q))
  if (wantsAge) answers.push(ageAnswer(q, years))
  if (wantsAmount && !/\b(minimum|min|smallest|least) (amount|loan size|loan amount)\b/.test(q)) {
    if (sum && sum > amount.limit) answers.push(money(sum) + ' exceeds the limit by ' + money(sum - amount.limit) + '. ' + amount.text)
    else if (sum) answers.push(money(sum) + ' is within the ' + money(amount.limit) + ' limit. Approval is not guaranteed.')
    else answers.push(amount.text)
  }
  if (wantsTerm) answers.push(termAnswer(q, false))
  if (!answers.length && /\b(get|apply|take|need|want|available|requirements|conditions|rules|criteria|offer|can i borrow|can you lend)\b/.test(q)) {
    answers.push(age.text, amount.text, loanTerm.text, 'The document doesn’t say whether the loan would be approved.')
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
  const topic = explicit ?? (followUp || rates.test(q) || asksTerm(q) || readMoney(q) !== undefined || /\b(limit|maximum|minimum|fees?|age)\b/.test(q) ? previous : undefined)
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
      ((!topicFor(last) && !entries.some(e => e.subject.test(last)) && !previous) ||
       (!topicFor(part) && !entries.some(e => e.subject.test(part)) && !/^(what|how|is|do|can|are)\b/.test(part)))) {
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

export function showExamples(form: HTMLFormElement, input: HTMLTextAreaElement) {
  document.querySelector('.badge')!.textContent = 'Portfolio demo'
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
  input.after(examples)
  const note = document.createElement('p')
  note.className = 'demo-note'
  note.textContent = 'This demo answers in your browser using fictional banking rules. It cannot access accounts or perform transactions. '
  const link = document.createElement('a')
  link.href = 'https://github.com/QAFerenc/AI-RAG-Fullstack-Testing'
  link.textContent = 'View code and tests on GitHub'
  note.append(link)
  document.querySelector('main')!.after(note)
}

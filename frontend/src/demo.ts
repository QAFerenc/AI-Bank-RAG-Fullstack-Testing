import loans from '../../backend/documents/loans.txt?raw'
import mortgage from '../../backend/documents/mortgage.txt?raw'
import accounts from '../../backend/documents/accounts.txt?raw'

const documents = { loans, mortgage, accounts }

export function demoAnswer(question: string) {
  const q = question.toLowerCase().replace(/’/g, "'").replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ').trim()
  const mortgage = /\b(mortgages?|mortage|home loans?|housing loans?|house loans?|home financing|home purchase|buy(?:ing)? a (?:house|home)|property purchase)\b/.test(q)
  const loan = /\b(loans?|borrow(?:ing)?|personal credit|personal financing)\b/.test(q)
  const account = /\b(accounts?|acct|banking plan)\b/.test(q)
  const deposit = /\b(deposits?|down ?payments?|money down|up ?front|initial payment|cash down|put down|pay up front)\b/.test(q)
  const fee = /\b(fees?|costs?|charges?|charged|charging|maintenance|service charge|pricing|price|pay|paid|free|how much)\b/.test(q)
  const monthly = /\b(monthly|per month|each month|every month|a month|monthly maintenance)\b/.test(q)
  const rate = /\b(interest|rates?|apr|apy|aer|yield|fixed rate|variable rate|borrowing costs?)\b/.test(q)
  const age = q.match(/\b(\d{1,3})\s*(?:(?:years?|yrs?)\s*old|y[./\s]?o)\b/)
    ?? q.match(/\b(?:aged?|at|i am|i'm|im|turned|turning|just turned|my age is|age of|at the age of)\s+(\d{1,3})\b(?!\s*(?:months?|years?|%))/)
  const ageQuestion = !!age || /\b(age|ages|old enough|how old|youngest|underage|minors?|under 18|age limit|age requirement|age restrictions?|years old|adult)\b/.test(q)
  const term = /\b(repay\w*|pay back|how long|how many (years|months)|terms?|duration|period|tenure|for \d+ (years|months))\b/.test(q)
  const topic = mortgage ? 'mortgage' : loan ? 'loans' : account ? 'accounts'
    : deposit ? 'mortgage' : (monthly && fee || /\bmaintenance fee\b/.test(q)) ? 'accounts' : null
  const source = topic && topic + '.txt'
  const unknown = { answer: 'Insufficient information.', source }
  if (!topic || rate || /\b(credit score|salary|penalty|income|insurance|balance|late fee|overdraft|withdrawal|transfer|annual|yearly|closing|waive\w*|savings|business|auto|car|student|maximum age|oldest)\b/.test(q)) return unknown

  const lines = documents[topic].split(/\r?\n/)
  const fact = (keyword: string) => {
    const answer = lines.find(line => line.includes(keyword))
    return answer ? { answer, source } : unknown
  }

  if (topic === 'mortgage') {
    if (/\b(maximum|max) deposit\b/.test(q)) return unknown
    if (deposit || /\b(how much cash|putting down|needed upfront|how much do i need to save)\b/.test(q)) return fact('deposit')
    return term && !ageQuestion ? fact('repayment') : unknown
  }
  if (topic === 'accounts') {
    if (/\b(open|opening|create|creating|set up|setup|start)\b/.test(q) && !monthly) return fact('Opening')
    if (deposit) return unknown
    return fee || monthly ? fact('monthly') : unknown
  }

  if (deposit || /\b(fees?|charges?|costs?)\b/.test(q)) return unknown
  if (term && !/how many years old/.test(q)) return fact('repayment')
  if (!/minimum|smallest/.test(q) && /\b(amount|how much|maximum|max|limit|largest)\b/.test(q) && !ageQuestion) return fact('amount')
  if (!ageQuestion) return unknown
  const rule = fact('minimum age')
  const minimum = rule.answer.match(/(\d+) years/)
  if (!age || !minimum || !/\b(can|could|eligible|allowed|qualify|apply|old enough|possible|able)\b/.test(q)) return rule
  const years = Number(age[1])
  if (years < Number(minimum[1])) return { answer: 'No. ' + rule.answer, source }
  return {
    answer: `At ${years}, you meet the minimum age of ${minimum[1]} for a personal loan. The document doesn’t say whether the loan would be approved.`,
    source,
  }
}

export function showExamples(form: HTMLFormElement, input: HTMLTextAreaElement) {
  document.querySelector('.badge')!.textContent = 'Portfolio demo'
  const examples = document.createElement('div')
  examples.className = 'examples'
  for (const [label, prompt] of [
    ['Loan age', 'What is the minimum age for a personal loan?'],
    ['Mortgage deposit', 'What is the minimum mortgage deposit?'],
    ['Account fee', 'What is the monthly account fee?'],
    ['Unknown rate', 'What is the personal loan interest rate?'],
  ]) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.onclick = () => {
      input.value = prompt
      input.dispatchEvent(new Event('input'))
      form.requestSubmit()
    }
    examples.append(button)
  }
  input.after(examples)
  const note = document.createElement('p')
  note.className = 'demo-note'
  note.textContent = 'This demo matches keywords in three fictional documents in your browser. The full project uses FastAPI and Gemini. '
  const link = document.createElement('a')
  link.href = 'https://github.com/QAFerenc/AI-RAG-Fullstack-Testing'
  link.textContent = 'View code and tests on GitHub'
  note.append(link)
  document.querySelector('main')!.after(note)
}

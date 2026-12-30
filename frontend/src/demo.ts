import loans from '../../backend/documents/loans.txt?raw'
import mortgage from '../../backend/documents/mortgage.txt?raw'
import accounts from '../../backend/documents/accounts.txt?raw'

const documents = { loans, mortgage, accounts }

export function demoAnswer(question: string) {
  const q = question.toLowerCase()
  const topic = /\bmortgages?\b|home loan/.test(q) ? 'mortgage'
    : /\b(loans?|borrow)\b/.test(q) ? 'loans'
    : /\b(accounts?|fees?)\b/.test(q) ? 'accounts'
    : /\bdeposit\b/.test(q) ? 'mortgage' : null
  const source = topic && topic + '.txt'
  const unknown = { answer: 'Insufficient information.', source }
  if (!topic || /interest|rate|credit score|salary|penalty|income|insurance|balance/.test(q)) return unknown
  const term = /repay|pay back|how long|years|months|term|duration|period/
  let fact: RegExp | undefined
  if (topic === 'mortgage') {
    if (/deposit|down payment/.test(q)) fact = /deposit/
    else if (term.test(q)) fact = /repayment/
  } else if (topic === 'loans') {
    if (/\bage\b|how old/.test(q)) fact = /age/
    else if (term.test(q)) fact = /repayment/
    else if (!/minimum|smallest/.test(q) && /amount|how much|maximum|limit/.test(q)) fact = /amount/
  } else if (/open|create/.test(q)) fact = /Opening/
  else if (/monthly|fee|cost/.test(q)) fact = /monthly/
  if (!fact) return unknown
  const answer = documents[topic].split(/\r?\n/).find(line => fact.test(line))
  return answer ? { answer, source } : unknown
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

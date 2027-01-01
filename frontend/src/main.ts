/// <reference types="vite/client" />
import { askDemo, demoAnswer, showExamples, type Topic } from './demo'
import celebration from './celebration.svg?raw'

const scene = document.querySelector<HTMLElement>('.celebration')!
scene.innerHTML = celebration
const motion = document.querySelector<HTMLButtonElement>('.motion')!
function setMotion(paused: boolean) {
  scene.classList.toggle('paused', paused)
  motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation')
  motion.textContent = paused ? '▶' : 'Ⅱ'
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
setMotion(reducedMotion.matches)
reducedMotion.addEventListener('change', event => setMotion(event.matches))
motion.onclick = () => setMotion(!scene.classList.contains('paused'))

const form = document.querySelector('form')!
const question = document.querySelector('textarea')!
const ask = document.querySelector<HTMLButtonElement>('button[type=submit]')!
const count = document.querySelector('#count')!
const answer = document.querySelector<HTMLElement>('[data-testid=answer]')!
const source = document.querySelector<HTMLElement>('[data-testid=source]')!
const loading = document.querySelector<HTMLElement>('[data-testid=loading]')!
const error = document.querySelector<HTMLElement>('[data-testid=error]')!
const placeholder = answer.textContent
const example = document.querySelector<HTMLElement>('#example-question')!
let pending: AbortController | undefined
const demo = import.meta.env.MODE === 'demo'
let previous: Topic | undefined
const hint = document.createElement('p')
hint.className = 'hint'
hint.hidden = true
answer.after(hint)
if (demo) {
  showExamples(form, question)
}

async function askBackend(text: string, signal: AbortSignal) {
  const response = await fetch('/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: text }),
    signal,
  })
  if (!response.ok) throw new Error('Request failed')
  return response.json()
}

function update() {
  ask.disabled = !!pending || !question.value.trim()
  question.readOnly = !!pending
  loading.hidden = !pending
  count.textContent = question.value.length + ' / 1000'
}

const documents = new Set(['loans.txt', 'mortgage.txt', 'accounts.txt', 'services.json'])

function showSources(value: string | null) {
  const files = [...new Set((value ?? '').split(',').map(name => name.trim()).filter(name => documents.has(name)))]
  source.replaceChildren()
  source.hidden = files.length === 0
  for (const [index, file] of files.entries()) {
    const link = document.createElement('a')
    link.href = 'https://github.com/QAFerenc/AI-Bank-RAG-Fullstack-Testing/blob/main/backend/documents/' + file
    link.textContent = file
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.title = 'Open ' + file + ' on GitHub in a new tab'
    source.append(index ? ', ' : 'Source: ', link)
  }
}

function clearResult() {
  example.hidden = true
  hint.hidden = true
  source.hidden = error.hidden = answer.hidden = true
  source.textContent = error.textContent = answer.textContent = ''
}

question.addEventListener('input', update)
form.addEventListener('reset', () => {
  previous = undefined
  pending?.abort()
  pending = undefined
  question.value = ''
  clearResult()
  answer.classList.add('empty')
  answer.textContent = placeholder
  answer.hidden = false
  update()
  question.focus()
})

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (ask.disabled) return
  const controller = new AbortController()
  pending = controller
  clearResult()
  update()
  const timer = setTimeout(() => controller.abort(), 30000)
  try {
    const text = question.value.trim()
    const data = demo ? await askDemo(text, previous) : await askBackend(text, controller.signal)
    if (pending !== controller) return
    controller.signal.throwIfAborted()
    if (demo) {
      previous = data.topic
      hint.textContent = data.hint
      hint.hidden = !data.hint
    } else if (data.answer.includes('Insufficient information.') && /\b(interest|rates?|apr|apy|aer|yield|monthly repayments?)\b/i.test(text)) {
      hint.textContent = 'The fictional bank publishes no interest rates or APRs. Try asking about loan limits or repayment periods.'
      hint.hidden = false
    }
    answer.classList.remove('empty')
    const [first, ...rest] = data.answer.split('\n') as string[]
    if (rest.length && /^(Yes|No)[,.]/.test(first)) {
      const decision = document.createElement('strong')
      decision.textContent = first
      answer.replaceChildren(decision)
      for (const line of rest) {
        const detail = document.createElement('span')
        detail.textContent = ' ' + line
        answer.append(detail)
      }
    } else answer.textContent = data.answer
    answer.hidden = false
    showSources(data.source)
  } catch {
    if (pending !== controller) return
    error.textContent = 'The banking assistant is unavailable. Please try again.'
    error.hidden = false
  } finally {
    clearTimeout(timer)
    if (pending === controller) {
      pending = undefined
      update()
    }
  }
})

// Display a local example without creating a conversation or calling the API.
const initial = demoAnswer(question.placeholder)
example.textContent = question.placeholder
answer.textContent = initial.answer
showSources(initial.source)
update()

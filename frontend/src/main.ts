const form = document.querySelector('form')!
const question = document.querySelector('textarea')!
const ask = document.querySelector<HTMLButtonElement>('button[type=submit]')!
const count = document.querySelector('#count')!
const answer = document.querySelector<HTMLElement>('[data-testid=answer]')!
const source = document.querySelector<HTMLElement>('[data-testid=source]')!
const loading = document.querySelector<HTMLElement>('[data-testid=loading]')!
const error = document.querySelector<HTMLElement>('[data-testid=error]')!
const placeholder = answer.textContent
let pending: AbortController | undefined

function update() {
  ask.disabled = !!pending || !question.value.trim()
  question.readOnly = !!pending
  loading.hidden = !pending
  count.textContent = question.value.length + ' / 1000'
}

function clearResult() {
  source.hidden = error.hidden = answer.hidden = true
  source.textContent = error.textContent = answer.textContent = ''
}

question.addEventListener('input', update)
form.addEventListener('reset', () => {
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
    const response = await fetch('/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: question.value.trim() }),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error('Request failed')
    const data = await response.json()
    if (pending !== controller) return
    answer.classList.remove('empty')
    answer.textContent = data.answer
    answer.hidden = false
    source.textContent = data.source ? 'Source: ' + data.source : ''
    source.hidden = !data.source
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

update()

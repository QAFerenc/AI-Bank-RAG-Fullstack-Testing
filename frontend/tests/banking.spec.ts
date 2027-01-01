import { expect, test, type Page } from '@playwright/test'

async function ask(page: Page, question: string) {
  await page.getByTestId('question').fill(question)
  await page.getByTestId('ask-button').click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('loads the assistant', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'AI Banking Assistant' })).toBeVisible()
  await expect(page.getByLabel('Your question')).toBeEditable()
  await expect(page.locator('#example-question')).toHaveText('What is the minimum age?')
  await expect(page.getByTestId('answer')).toContainText('personal loan is 18 years')
  await expect(page.getByTestId('source')).toHaveText('Source: loans.txt')
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true)
})

test('empty and whitespace questions disable submission', async ({ page }) => {
  await expect(page.getByTestId('ask-button')).toBeDisabled()
  await page.getByTestId('question').fill('   ')
  await expect(page.getByTestId('ask-button')).toBeDisabled()
})

for (const [question, answer, source] of [
  ['Minimum personal loan age?', 'The minimum age for a personal loan is 18 years.', 'loans.txt'],
  ['Mortgage deposit?', 'The minimum mortgage deposit is 20%.', 'mortgage.txt'],
  ['Monthly account fee?', 'The monthly account fee is EUR 5.', 'accounts.txt'],
]) {
  test('shows answer from ' + source, async ({ page }) => {
    await page.route('**/ask', route => route.fulfill({ json: { answer, source } }))
    const request = page.waitForRequest('**/ask')
    await ask(page, question)
    expect((await request).method()).toBe('POST')
    expect((await request).postDataJSON()).toEqual({ question })
    await expect(page.getByTestId('answer')).toHaveText(answer)
    await expect(page.getByTestId('source')).toHaveText('Source: ' + source)
    await expect(page.getByTestId('source').getByRole('link')).toHaveAttribute('href',
      'https://github.com/QAFerenc/AI-Bank-RAG-Fullstack-Testing/blob/main/backend/documents/' + source)
  })
}

test('unsupported question has no source', async ({ page }) => {
  await page.route('**/ask', route => route.fulfill({
    json: { answer: 'Insufficient information.', source: null },
  }))
  await ask(page, 'Weather?')
  await expect(page.getByTestId('answer')).toHaveText('Insufficient information.')
  await expect(page.getByTestId('source')).toBeHidden()
})

test('shows progress and recovers after a network error', async ({ page }) => {
  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  await page.route('**/ask', async route => {
    await gate
    await route.abort()
  })
  await ask(page, 'Loan amount?')
  await expect(page.getByTestId('loading')).toBeVisible()
  await expect(page.getByTestId('ask-button')).toBeDisabled()
  release()
  await expect(page.getByTestId('error')).toContainText('unavailable')
  await expect(page.getByTestId('loading')).toBeHidden()
  await expect(page.getByTestId('ask-button')).toBeEnabled()
})

test('clear resets the form and result', async ({ page }) => {
  await page.route('**/ask', route => route.fulfill({
    json: { answer: 'EUR 5', source: 'accounts.txt' },
  }))
  await ask(page, 'Monthly account fee?')
  await expect(page.getByTestId('answer')).toHaveText('EUR 5')
  await page.getByTestId('clear-button').click()
  await expect(page.getByTestId('question')).toHaveValue('')
  await expect(page.getByTestId('answer')).toHaveText('Your answer will appear here.')
  await expect(page.getByTestId('source')).toBeHidden()
  await expect(page.getByTestId('ask-button')).toBeDisabled()
})

test('smoke through FastAPI and the actual mortgage document', async ({ page }) => {
  await ask(page, 'What is the minimum mortgage deposit?')
  await expect(page.getByTestId('answer')).toHaveText('The minimum mortgage deposit is 20%.')
  await expect(page.getByTestId('source')).toHaveText('Source: mortgage.txt')
})

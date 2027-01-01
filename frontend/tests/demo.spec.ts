import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

const policyCases: string[][] = JSON.parse(readFileSync(new URL('../../backend/tests/policy_cases.json', import.meta.url), 'utf8'))

const rule = 'The minimum age for a personal loan is 18 years.'
const adult = 'Yes, you can apply for a personal loan. At 44, you meet the minimum age of 18. Test Bank has no maximum age. To qualify, you need at least €1,200 in net monthly income and a credit and affordability check.'
const deposit = 'The minimum mortgage deposit is 20%.'
const monthlyFee = 'The monthly account fee is EUR 5.'
const missing = 'Insufficient information.'
const semanticCases: string[][] = JSON.parse(readFileSync(new URL('../../backend/tests/semantic_cases.json', import.meta.url), 'utf8'))
test('semantic search finds paraphrases and preserves source links', async ({ page }) => {
  await page.goto('./')
  for (const [question, file, phrase] of semanticCases) {
    await page.getByTestId('clear-button').click()
    await page.getByTestId('question').fill(question)
    await page.getByTestId('ask-button').click()
    await expect(page.getByTestId('answer'), question).toContainText(phrase, { timeout: 20000 })
    await expect(page.locator('.hint')).toContainText('Matched by meaning')
    await expect(page.getByTestId('source').getByRole('link')).toHaveText(file)
  }
  await page.getByTestId('clear-button').click()
  await page.getByTestId('question').fill('Who won the football match?')
  await page.getByTestId('ask-button').click()
  await expect(page.getByTestId('answer')).toHaveText(missing)
  await expect(page.getByTestId('source')).toBeHidden()
})

test('semantic example loads locally and clears without a stale result', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Shared finances' }).click()
  await expect(page.getByTestId('answer')).toContainText('two holders', { timeout: 20000 })
  await page.getByTestId('clear-button').click()
  await expect(page.locator('.hint')).toBeHidden()
  await expect(page.getByTestId('source')).toBeHidden()
})
test('links only the documents used by the current answer', async ({ page }) => {
  await page.goto('./')
  const links = page.getByTestId('source').getByRole('link')
  await expect(links).toHaveText(['loans.txt'])
  for (const [label, file] of [
    ['Loan age', 'loans.txt'], ['Mortgage deposit', 'mortgage.txt'],
    ['Account fee', 'accounts.txt'], ['Lost card', 'services.json'],
  ]) {
    await page.getByRole('button', { name: label }).click()
    await expect(links).toHaveText([file])
    await expect(links).toHaveAttribute('target', '_blank')
    await expect(links).toHaveAttribute('href',
      'https://github.com/QAFerenc/AI-Bank-RAG-Fullstack-Testing/blob/main/backend/documents/' + file)
  }
  await page.getByTestId('question').fill('Compare personal loan and mortgage terms')
  await page.getByTestId('ask-button').click()
  await expect(links).toHaveText(['loans.txt', 'mortgage.txt'])
  await page.getByTestId('clear-button').click()
  await expect(links).toHaveCount(0)
})
const generalAge = rule + ' The documents do not specify a minimum age for other banking products.'
test('highlights only the selected example until editing or clearing', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.brand')).toHaveText('Test Bank')
  const active = page.locator('.examples [aria-pressed="true"]')
  await expect(active).toHaveCount(0)
  for (const name of ['Loan age', 'Account fee', 'Mortgage deposit', 'Unknown rate', 'Lost card', 'Transfers']) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(active).toHaveText(name)
    await expect(active).toHaveCSS('background-color', 'rgb(16, 100, 79)')
  }
  await page.getByTestId('question').fill('What are the ATM fees?')
  await expect(active).toHaveCount(0)
  await page.getByTestId('ask-button').click()
  await expect(page.getByTestId('answer')).toHaveText('Test Bank charges no fee at its own ATMs. Other ATM operators may charge a fee.')
  await page.getByRole('button', { name: 'Loan age' }).click()
  await page.getByTestId('clear-button').click()
  await expect(active).toHaveCount(0)
})
test('celebration respects reduced motion and can be paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const dancer = page.locator('.dance').first()
  await expect(dancer).toHaveCSS('animation-play-state', 'paused')
  await page.getByRole('button', { name: 'Play animation' }).click()
  await expect(dancer).toHaveCSS('animation-play-state', 'running')
  await page.getByRole('button', { name: 'Pause animation' }).click()
  await expect(dancer).toHaveCSS('animation-play-state', 'paused')
})
test('shows an answered example on load without setting the last topic', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('#example-question')).toHaveText('What is the minimum age?')
  await expect(page.getByTestId('answer')).toHaveText(generalAge)
  await expect(page.getByTestId('source')).toHaveText('Source: loans.txt')
  await page.getByTestId('question').fill('What about sixty months?')
  await page.getByTestId('ask-button').click()
  await expect(page.locator('#example-question')).toBeHidden()
  await expect(page.getByTestId('answer')).toHaveText(missing)
})
for (const [question, answer, source] of [
  ['What is the minimum age?', generalAge, 'loans.txt'],
  ['Minimum age?', generalAge, 'loans.txt'],
  ['How old do I need to be?', generalAge, 'loans.txt'],
  ['What is the minimum age for driving?', missing, ''],
  ['How old do I need to be to borrow money?', rule, 'loans.txt'],
  ['What is the youngest age for personal financing?', rule, 'loans.txt'],
  ['I’m 44. Am I eligible for a personal loan?', adult, 'loans.txt'],
  ['What down payment do I need for a home loan?', deposit, 'mortgage.txt'],
  ['How much do I need to put down to buy a house?', deposit, 'mortgage.txt'],
  ['Minimum downpayment?', deposit, 'mortgage.txt'],
  ['What percentage is the mortgage deposit?', deposit, 'mortgage.txt'],
  ['What do you charge each month for an account?', monthlyFee, 'accounts.txt'],
  ['How much is the monthly maintenance fee?', monthlyFee, 'accounts.txt'],
  ['Is my bank account free?', 'Opening a standard bank account is free. ' + monthlyFee, 'accounts.txt'],
  ['How much to open a bank account?', 'Opening a standard bank account is free.', 'accounts.txt'],
  ['What is the APR on a personal loan?', missing, 'loans.txt'],
  ['Is the home loan interest rate 20%?', missing, 'mortgage.txt'],
  ['What APY does the account pay?', missing, 'accounts.txt'],
  ['What is the mortgage rate for a 20% deposit?', missing, 'mortgage.txt'],
  ['What is the yearly account fee?', monthlyFee + ' At that rate, 12 months would cost EUR 60.', 'accounts.txt'],
  ['What is the minimum age for a car loan?', missing, 'loans.txt'],
  ['I am 44 yo, can I take a loan ?', adult, 'loans.txt'],
  ['44 yo, can I take a loan ?', adult, 'loans.txt'],
  ['Can I borrow money as a 44 Y/O?', adult, 'loans.txt'],
  ['17yo, can I take a loan?', 'No. ' + rule, 'loans.txt'],
  ['Can a person at 17 years old take a bank loan ?', 'No. ' + rule, 'loans.txt'],
  ['Can a 17-year-old get a loan?', 'No. ' + rule, 'loans.txt'],
  ['Can I borrow at 17?', 'No. ' + rule, 'loans.txt'],
  ['I am 18, can I take a personal loan?', adult.replace('At 44', 'At 18'), 'loans.txt'],
  ['How many years can I repay a loan over?', 'The maximum repayment period is 60 months.', 'loans.txt'],
  ['How many years can I repay a mortgage over?', 'The maximum mortgage repayment period is 30 years.', 'mortgage.txt'],
  ['Can a 17 year old get a mortgage?', 'Insufficient information.', 'mortgage.txt'],
]) {
  test(question, async ({ page }) => {
    await page.goto('./')
    await page.getByTestId('question').fill(question)
    await page.getByTestId('ask-button').click()
    await expect(page.getByTestId('answer')).toHaveText(answer)
    if (source) await expect(page.getByTestId('source')).toHaveText('Source: ' + source)
    else await expect(page.getByTestId('source')).toBeHidden()
  })
}

const scenarios: [string, string[]][] = [
  ['Can I borrow twenty five thousand and one hundred euros for sixty months?', ['EUR 25,100', 'exceeds the limit by EUR 100', 'term is within']],
  ['What deposit do I need for a two hundred and fifty thousand euro house?', ['EUR 50,000']],
  ['Can I borrow one hundred and sixty euros?', ['EUR 160 is within']],
  ['What does my account cost for two years?', ['EUR 120']],
  ['What are the loan limit, interest rate and mortgage deposit?', ['EUR 25,000', missing, '20%']],
  ['Compare personal loan and mortgage terms', ['60 months', '30 years']],
  ['How do I freeze my lost debit card?', ['Freeze card']],
  ['What is the daily ATM withdrawal limit?', ['EUR 500']],
  ['How long does a transfer take?', ['1 business day']],
  ['How do I reset my password?', ['Forgot password']],
  ['What does APR stand for?', ['annual percentage rate']],
  ['Can I open a savings account?', ['EUR 100']],
  ['Can I open an account at sixty?', [missing]],
  ['How do I get my bank statements?', ['PDFs']],
  ['What is my IBAN?', ['Account details']],
  ['How much can I borrow? Mortgage deposit? Monthly account fee?', ['25,000', '20%', 'EUR 5']],
  ['I’m 44. Can I borrow €20,000 for 4 years?', ['Yes, you can apply for €20,000 over 4 years.', 'At 44', '€25,000', '5 years']],
  ['How long does it take to get a loan approved?', ['2 business days']],
  ['How long can I take to repay a personal loan?', ['60 months']],
  ['What is the minimum personal loan amount?', ['EUR 100']],
  ['I am 44 years, can I take a loan?', [adult]],
  ['Can my son get a loan? He is 21.', ['person aged 21', 'Approval is not guaranteed']],
  ['How much can I borrow and what is the interest rate?', ['EUR 25,000', missing]],
  ['What is the loan limit and how much is a mortgage deposit?', ['EUR 25,000', '20%']],
  ['Can I repay a loan in 72mo?', ['term exceeds', '60 months']],
  ['Can I borrow €30,000 for six years?', ['exceeds the limit by EUR 5,000', 'term exceeds', '60 months']],
  ['I am 44 yo, can I take a loan of 20k?', ['At 44', 'apply for €20,000', 'credit and affordability check']],
  ['Could I borrow 25 thousand euros over five years?', ['EUR 25,000 is within', 'term is within']],
  ['I’m seventeen, would I qualify for a personal loan?', ['No.', '18 years']],
  ['How much can I borrow and how long do I have to pay it back?', ['EUR 25,000', '60 months']],
  ['What are the requirements for a personal loan?', ['18 years', 'EUR 25,000', '60 months']],
  ['Tell me about mortgages', ['20%', '30 years']],
  ['Is 15% down enough?', ['short by 5 percentage points', '20%']],
  ['What deposit would I need on a €250,000 house?', ['20%', 'EUR 50,000']],
  ['Can I get a 35-year mortgage with a 10% down payment?', ['short by 10', 'term exceeds', '30 years']],
  ['What is the minimun mortage depsoit?', ['20%']],
  ['Is it free to open an account and what does it cost per month?', ['free', 'EUR 5']],
  ['What will my bank account cost over 12 months?', ['EUR 5', 'EUR 60']],
  ['Can I get a loan approved online?', ['still require review']],
  ['How much are the monthly repayments on a €10,000 loan?', [missing]],
  ['What are your opening hours?', [missing]],
]

for (const [question, topic, ...parts] of policyCases) {
  test(question, async ({ page }) => {
    await page.goto('./')
    await page.getByTestId('question').fill(question)
    await page.getByTestId('ask-button').click()
    await expect(page.getByTestId('source')).toHaveText('Source: ' + topic + '.txt')
    for (const part of parts) await expect(page.getByTestId('answer')).toContainText(part)
    if (parts.includes('No')) await expect(page.getByTestId('answer')).not.toContainText('Yes, you can apply')
  })
}

for (const [question, parts] of scenarios) {
  test(question, async ({ page }) => {
    await page.goto('./')
    await page.getByTestId('question').fill(question)
    await page.getByTestId('ask-button').click()
    for (const part of parts) await expect(page.getByTestId('answer')).toContainText(part)
  })
}

test('Unknown rate explains the gap and preserves the loan topic', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Unknown rate' }).click()
  await expect(page.getByTestId('answer')).toHaveText(missing)
  await expect(page.locator('.hint')).toContainText('no interest rates')
  await expect(page.getByTestId('source')).toHaveText('Source: loans.txt')
  await page.getByTestId('question').fill('What about sixty months?')
  await page.getByTestId('ask-button').click()
  await expect(page.getByTestId('answer')).toContainText('term is within')
  await expect(page.locator('.hint')).toBeHidden()
})

test('remembers the last topic until Clear', async ({ page }) => {
  await page.goto('./')
  const ask = async (q: string) => {
    await page.getByTestId('question').fill(q)
    await page.getByTestId('ask-button').click()
  }
  await ask('Mortgage deposit?')
  await ask('What about 15%?')
  await expect(page.getByTestId('answer')).toContainText('short by 5')
  await ask('What is the minimum age?')
  await expect(page.getByTestId('answer')).toHaveText(missing)
  await expect(page.getByTestId('source')).toHaveText('Source: mortgage.txt')
  await ask('Monthly account fee?')
  await ask('What is the minimum age?')
  await expect(page.getByTestId('answer')).toHaveText(missing)
  await expect(page.getByTestId('source')).toHaveText('Source: accounts.txt')
  await page.getByTestId('clear-button').click()
  await ask('What about 15%?')
  await expect(page.getByTestId('answer')).toHaveText(missing)
  await expect(page.getByTestId('source')).toBeHidden()
  await ask('What is the minimum age?')
  await expect(page.getByTestId('answer')).toHaveText(generalAge)
})

import { test, expect } from '@playwright/test'

const rule = 'The minimum age for a personal loan is 18 years.'
for (const [question, answer, source] of [
  ['Can a person at 17 years old take a bank loan ?', 'No. ' + rule, 'loans.txt'],
  ['Can a 17-year-old get a loan?', 'No. ' + rule, 'loans.txt'],
  ['Can I borrow at 17?', 'No. ' + rule, 'loans.txt'],
  ['Can an 18 year old take a personal loan?', rule, 'loans.txt'],
  ['How many years can I repay a loan over?', 'The maximum repayment period is 60 months.', 'loans.txt'],
  ['How many years can I repay a mortgage over?', 'The maximum mortgage repayment period is 30 years.', 'mortgage.txt'],
  ['Can a 17 year old get a mortgage?', 'Insufficient information.', 'mortgage.txt'],
]) {
  test(question, async ({ page }) => {
    await page.goto('./')
    await page.getByTestId('question').fill(question)
    await page.getByTestId('ask-button').click()
    await expect(page.getByTestId('answer')).toHaveText(answer)
    await expect(page.getByTestId('source')).toHaveText('Source: ' + source)
  })
}

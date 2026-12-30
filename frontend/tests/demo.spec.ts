import { test, expect } from '@playwright/test'

const rule = 'The minimum age for a personal loan is 18 years.'
const adult = 'At 44, you meet the minimum age of 18 for a personal loan. The document doesn’t say whether the loan would be approved.'
const deposit = 'The minimum mortgage deposit is 20%.'
const monthlyFee = 'The monthly account fee is EUR 5.'
const missing = 'Insufficient information.'
for (const [question, answer, source] of [
  ['How old do I need to be to borrow money?', rule, 'loans.txt'],
  ['What is the youngest age for personal financing?', rule, 'loans.txt'],
  ['I’m 44. Am I eligible for a personal loan?', adult, 'loans.txt'],
  ['What down payment do I need for a home loan?', deposit, 'mortgage.txt'],
  ['How much do I need to put down to buy a house?', deposit, 'mortgage.txt'],
  ['Minimum downpayment?', deposit, 'mortgage.txt'],
  ['What percentage is the mortgage deposit?', deposit, 'mortgage.txt'],
  ['What do you charge each month for an account?', monthlyFee, 'accounts.txt'],
  ['How much is the monthly maintenance fee?', monthlyFee, 'accounts.txt'],
  ['Is my bank account free?', monthlyFee, 'accounts.txt'],
  ['How much to open a bank account?', 'Opening a standard bank account is free.', 'accounts.txt'],
  ['What is the APR on a personal loan?', missing, 'loans.txt'],
  ['Is the home loan interest rate 20%?', missing, 'mortgage.txt'],
  ['What APY does the account pay?', missing, 'accounts.txt'],
  ['What is the mortgage rate for a 20% deposit?', missing, 'mortgage.txt'],
  ['What is the yearly account fee?', missing, 'accounts.txt'],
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
    await expect(page.getByTestId('source')).toHaveText('Source: ' + source)
  })
}

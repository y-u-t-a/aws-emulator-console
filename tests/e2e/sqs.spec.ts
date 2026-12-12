import { expect, test, type Page } from '@playwright/test'

// 一覧が空のときは、空の状態にも同じ文言のリンクが表示される
async function createQueue(page: Page, queueName: string) {
  await page.getByRole('link', { name: 'キューを作成' }).first().click()
  await expect(page).toHaveURL('/sqs/create')
  await page.getByRole('textbox', { name: 'キュー名' }).fill(queueName)
  await page.getByRole('button', { name: 'キューを作成' }).click()
  await expect(page.getByRole('link', { name: queueName })).toBeVisible()
}

async function navigateToQueue(page: Page, queueName: string) {
  await page.getByRole('link', { name: queueName }).click()
  await expect(page).toHaveURL(`/sqs/queues/${queueName}`)
}

test.describe('SQS', () => {
  let queueName: string

  test.beforeEach(async ({ page }) => {
    queueName = `test-queue-${Date.now()}`
    await page.goto('/sqs')
  })

  test('キュー作成', async ({ page }) => {
    await createQueue(page, queueName)
  })

  test('メッセージ送受信', async ({ page }) => {
    const messageBody = 'hello sqs'

    await createQueue(page, queueName)
    await navigateToQueue(page, queueName)

    await page.getByRole('textbox', { name: 'メッセージ本文' }).fill(messageBody)
    await page.getByRole('button', { name: 'メッセージを送信' }).click()
    await expect(page.getByText('メッセージを送信しました')).toBeVisible()

    // 受信したメッセージがないときは、空の状態にも同じ文言のボタンが表示される
    await page.getByRole('button', { name: 'メッセージを受信' }).first().click()

    await expect(page.locator('pre').filter({ hasText: messageBody })).toBeVisible()
  })

  test('キュー削除', async ({ page }) => {
    await createQueue(page, queueName)

    await page.getByRole('checkbox', { name: `${queueName} を選択` }).check()
    await page.getByRole('button', { name: '削除', exact: true }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox').fill('confirm')
    await dialog.getByRole('button', { name: '削除' }).click()

    await expect(page.getByRole('link', { name: queueName })).not.toBeVisible()
  })
})

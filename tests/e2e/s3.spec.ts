import { expect, test, type Page } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// 一覧が空のときは、空の状態にも同じ文言のボタンが表示される
async function createBucket(page: Page, bucketName: string) {
  await page.getByRole('button', { name: 'バケットを作成' }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox', { name: 'バケット名' }).fill(bucketName)
  await dialog.getByRole('button', { name: 'バケットを作成' }).click()
  await expect(page.getByRole('link', { name: bucketName })).toBeVisible()
}

async function confirmDeletion(page: Page) {
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill('確認')
  await dialog.getByRole('button', { name: '削除' }).click()
}

async function navigateToBucket(page: Page, bucketName: string) {
  await page.getByRole('link', { name: bucketName }).click()
  await expect(page).toHaveURL(`/s3/${bucketName}`)
}

test.describe('S3', () => {
  let bucketName: string
  let folderName: string

  test.beforeEach(async ({ page }) => {
    const id = Date.now()
    bucketName = `test-bucket-${id}`
    folderName = `test-folder-${id}`
    await page.goto('/s3')
  })

  test('バケット作成', async ({ page }) => {
    await createBucket(page, bucketName)
  })

  test('通知は同じサービスの画面にだけ残る', async ({ page }) => {
    await createBucket(page, bucketName)
    const notification = page.getByText(`バケット「${bucketName}」を作成しました`)
    await expect(notification).toBeVisible()

    // 同じサービスの画面へ移っても残る
    await navigateToBucket(page, bucketName)
    await expect(notification).toBeVisible()

    // 別のサービスの画面へ移ると消える
    await page.getByRole('link', { name: 'SQS' }).first().click()
    await expect(page).toHaveURL('/sqs')
    await expect(notification).not.toBeVisible()
  })

  test('フォルダ作成', async ({ page }) => {
    await createBucket(page, bucketName)
    await navigateToBucket(page, bucketName)

    await page.getByRole('button', { name: 'フォルダを作成' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox', { name: 'フォルダ名' }).fill(folderName)
    await dialog.getByRole('button', { name: 'フォルダを作成' }).click()

    await expect(page.getByRole('link', { name: `${folderName}/` })).toBeVisible()
  })

  test('ファイルアップロード', async ({ page }) => {
    const fileName = `test-file-${Date.now()}.txt`
    const filePath = join(tmpdir(), fileName)
    writeFileSync(filePath, 'hello playwright')

    await createBucket(page, bucketName)
    await navigateToBucket(page, bucketName)

    await page.getByRole('button', { name: 'アップロード' }).first().click()
    const dialog = page.getByRole('dialog')
    await dialog.locator('input[type="file"]').setInputFiles(filePath)
    await dialog.getByRole('button', { name: 'アップロード' }).click()

    // 先頭列は行見出し（rowheader）になっている
    await expect(page.getByRole('rowheader', { name: fileName, exact: true })).toBeVisible()
  })

  test('バケット削除', async ({ page }) => {
    await createBucket(page, bucketName)

    await page.getByRole('checkbox', { name: `${bucketName} を選択` }).check()
    await page.getByRole('button', { name: '削除', exact: true }).click()
    await confirmDeletion(page)

    await expect(page.getByRole('link', { name: bucketName })).not.toBeVisible()
  })
})

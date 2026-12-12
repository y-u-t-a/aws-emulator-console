import { expect, test, type Page } from '@playwright/test'

async function navigateToTable(page: Page, tableName: string) {
  await page.getByRole('link', { name: tableName }).click()
  await expect(page).toHaveURL(`/dynamodb/tables/${tableName}`)
}

// 一覧が空のときは、空の状態にも同じ文言のリンクが表示される
async function createTable(page: Page, tableName: string, pk: string) {
  await page.getByRole('link', { name: 'テーブルを作成' }).first().click()
  await expect(page).toHaveURL('/dynamodb/create')
  await page.getByRole('textbox', { name: 'テーブル名' }).fill(tableName)
  await page.getByRole('textbox', { name: 'パーティションキー' }).fill(pk)
  await page.getByRole('button', { name: 'テーブルを作成' }).click()
  await expect(page.getByRole('link', { name: tableName })).toBeVisible()
}

async function createItem(page: Page, tableName: string, key: string, value: string) {
  await page.getByRole('link', { name: 'アイテム作成' }).first().click()
  await expect(page).toHaveURL(`/dynamodb/tables/${tableName}/items/new`)
  await page.locator(`[name="${key}"]`).fill(value)
  await page.getByRole('button', { name: '作成', exact: true }).click()
  await expect(page).toHaveURL(`/dynamodb/tables/${tableName}`)
}

test.describe('DynamoDB', () => {
  let tableName: string
  let pk: string

  test.beforeEach(async ({ page }) => {
    tableName = `test-table-${Date.now()}`
    pk = 'id'
    await page.goto('/dynamodb')
  })

  test('テーブル作成', async ({ page }) => {
    await createTable(page, tableName, pk)
  })

  test('アイテム作成と検索', async ({ page }) => {
    await createTable(page, tableName, pk)
    await navigateToTable(page, tableName)
    await createItem(page, tableName, pk, 'item-001')

    // Scan
    await page.getByRole('button', { name: 'Scan 実行' }).click()
    await expect(page.getByRole('cell', { name: 'item-001', exact: true })).toBeVisible()

    // Query
    await page.getByRole('tab', { name: 'Query' }).click()
    await page.locator(`[name="${pk}"]`).fill('item-001')
    await page.getByRole('button', { name: 'Query 実行' }).click()
    await expect(page.getByRole('cell', { name: 'item-001', exact: true })).toBeVisible()
  })

  test('アイテム削除', async ({ page }) => {
    await createTable(page, tableName, pk)
    await navigateToTable(page, tableName)
    await createItem(page, tableName, pk, 'item-to-delete')

    await page.getByRole('button', { name: 'Scan 実行' }).click()
    await expect(page.getByRole('cell', { name: 'item-to-delete', exact: true })).toBeVisible()

    await page.getByRole('checkbox', { name: 'item-to-delete を選択' }).check()
    await page.getByRole('button', { name: '削除', exact: true }).click()
    await page.getByRole('dialog').getByRole('button', { name: '削除' }).click()

    await expect(page.getByRole('cell', { name: 'item-to-delete', exact: true })).not.toBeVisible()
  })

  test('テーブル削除', async ({ page }) => {
    await createTable(page, tableName, pk)

    await page.getByRole('checkbox', { name: `${tableName} を選択` }).check()
    await page.getByRole('button', { name: '削除', exact: true }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox').fill('confirm')
    await dialog.getByRole('button', { name: '削除' }).click()

    await expect(page.getByRole('link', { name: tableName })).not.toBeVisible()
  })
})

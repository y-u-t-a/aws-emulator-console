import { expect, test, type Page } from '@playwright/test'

async function navigateToTable(page: Page, tableName: string) {
  await page.getByRole('cell', { name: tableName }).getByRole('link').click()
  await expect(page).toHaveURL(`/dynamodb/${tableName}`)
}

async function createTable(page: Page, tableName: string, pk: string) {
  await page.getByRole('button', { name: 'テーブル作成' }).click()
  await page.getByRole('textbox', { name: 'テーブル名' }).fill(tableName)
  await page.getByRole('textbox', { name: 'パーティションキー' }).fill(pk)
  await page.getByRole('dialog').getByRole('button', { name: '作成' }).click()
  await expect(page.getByRole('cell', { name: tableName }).nth(0)).toBeVisible()
}

async function createItem(page: Page, tableName: string, key: string, value: string) {
  await page.getByRole('link', { name: 'アイテム作成' }).click()
  await expect(page).toHaveURL(`/dynamodb/${tableName}/items/new`)
  await page.locator(`[name="${key}"]`).fill(value)
  await page.getByRole('button', { name: '作成' }).click()
  await expect(page).toHaveURL(`/dynamodb/${tableName}`)
}

async function createItemByJson(page: Page, tableName: string, item: object) {
  await page.getByRole('link', { name: 'アイテム作成' }).click()
  await expect(page).toHaveURL(`/dynamodb/${tableName}/items/new`)
  await page.getByRole('tab', { name: 'JSON' }).click()
  await page.locator('[name="item-json"]').fill(JSON.stringify(item, null, 2))
  await page.getByRole('button', { name: '作成' }).click()
  await expect(page).toHaveURL(`/dynamodb/${tableName}`)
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
    await expect(page.getByRole('cell', { name: 'item-001' })).toBeVisible()

    // Query
    await page.getByRole('tab', { name: 'Query' }).click()
    await page.locator(`[name="${pk}"]`).fill('item-001')
    await page.getByRole('button', { name: 'Query 実行' }).click()
    await expect(page.getByRole('cell', { name: 'item-001' })).toBeVisible()
  })

  test('JSON 直接入力でアイテム作成', async ({ page }) => {
    await createTable(page, tableName, pk)
    await navigateToTable(page, tableName)
    await createItemByJson(page, tableName, {
      [pk]: 'json-item-001',
      profile: { name: 'Alice', age: 30 },
      tags: ['a', 'b'],
    })

    await page.getByRole('button', { name: 'Scan 実行' }).click()
    await expect(page.getByRole('cell', { name: 'json-item-001' })).toBeVisible()
    await expect(page.getByRole('cell', { name: '{"name":"Alice","age":30}' })).toBeVisible()
    await expect(page.getByRole('cell', { name: '["a","b"]' })).toBeVisible()
  })

  test('タブを切り替えても入力内容が保持される', async ({ page }) => {
    await createTable(page, tableName, pk)
    await navigateToTable(page, tableName)

    await page.getByRole('link', { name: 'アイテム作成' }).click()
    await page.locator(`[name="${pk}"]`).fill('form-value')

    const json = JSON.stringify({ [pk]: 'json-value', nested: { a: 1 } }, null, 2)
    await page.getByRole('tab', { name: 'JSON' }).click()
    await page.locator('[name="item-json"]').fill(json)

    // フォームの入力は JSON で上書きされない
    await page.getByRole('tab', { name: 'フォーム' }).click()
    await expect(page.locator(`[name="${pk}"]`)).toHaveValue('form-value')

    // JSON の入力もフォームで上書きされない
    await page.getByRole('tab', { name: 'JSON' }).click()
    await expect(page.locator('[name="item-json"]')).toHaveValue(json)
  })

  test('JSON が不正でもタブを切り替えられる', async ({ page }) => {
    await createTable(page, tableName, pk)
    await navigateToTable(page, tableName)

    await page.getByRole('link', { name: 'アイテム作成' }).click()
    await page.getByRole('tab', { name: 'JSON' }).click()
    await page.locator('[name="item-json"]').fill('{ "id": ')

    await page.getByRole('tab', { name: 'フォーム' }).click()
    await expect(page.locator('[name="item-json"]')).toBeHidden()

    // 構文が壊れたままの JSON もそのまま残る
    await page.getByRole('tab', { name: 'JSON' }).click()
    await expect(page.locator('[name="item-json"]')).toHaveValue('{ "id": ')
  })

  test('アイテム削除', async ({ page }) => {
    await createTable(page, tableName, pk)
    await navigateToTable(page, tableName)
    await createItem(page, tableName, pk, 'item-to-delete')

    await page.getByRole('button', { name: 'Scan 実行' }).click()
    await expect(page.getByRole('cell', { name: 'item-to-delete' })).toBeVisible()

    await page.getByRole('row', { name: 'item-to-delete' }).getByRole('checkbox').check()
    await page.getByRole('button', { name: '削除' }).click()
    await page.getByRole('dialog').getByRole('button', { name: '削除' }).click()

    await expect(page.getByRole('cell', { name: 'item-to-delete' })).not.toBeVisible()
  })

  test('テーブル削除', async ({ page }) => {
    await createTable(page, tableName, pk)

    await page.getByRole('row', { name: tableName }).getByRole('checkbox').check()
    await page.getByRole('button', { name: 'テーブル削除' }).click()
    await page.getByRole('dialog').getByRole('button', { name: '削除' }).click()

    await expect(page.getByRole('cell', { name: tableName })).not.toBeVisible()
  })
})

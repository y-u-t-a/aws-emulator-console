import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Alert from '@cloudscape-design/components/alert'
import AttributeEditor from '@cloudscape-design/components/attribute-editor'
import Box from '@cloudscape-design/components/box'
import Container from '@cloudscape-design/components/container'
import Grid from '@cloudscape-design/components/grid'
import Header from '@cloudscape-design/components/header'
import Input from '@cloudscape-design/components/input'
import Select from '@cloudscape-design/components/select'
import SpaceBetween from '@cloudscape-design/components/space-between'
import StatusIndicator from '@cloudscape-design/components/status-indicator'
import { createDynamoDbItemFormSchema } from '#shared/schema/dynamodb'
import type {
  DynamoDbItem,
  DynamoDbItemField,
  DynamoDbItemFieldType,
  DynamoDbTableDetail,
  PutDynamoDbItemApiRequest,
} from '#shared/model/dynamodb'
import { CreatePageForm } from '../../components/common/CreatePageForm'
import { useNotify } from '../../components/common/Notifications'
import { useFetch } from '../../hooks/useFetch'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'
import { dynamoDbTablePath } from '../../utils/paths'

const typeOptions: { label: string, value: DynamoDbItemFieldType }[] = [
  { label: 'String (S)', value: 'S' },
  { label: 'Number (N)', value: 'N' },
  { label: 'Boolean (BOOL)', value: 'BOOL' },
  { label: 'Null (NULL)', value: 'NULL' },
]

const boolOptions = [
  { label: 'true', value: 'true' },
  { label: 'false', value: 'false' },
]

function toItem(fields: DynamoDbItemField[]): DynamoDbItem {
  const item: DynamoDbItem = {}
  for (const f of fields) {
    if (!f.key.trim()) continue
    if (f.type === 'S') item[f.key] = f.value
    else if (f.type === 'N') item[f.key] = f.value === '' ? 0 : Number(f.value)
    else if (f.type === 'BOOL') item[f.key] = f.value === 'true'
    else if (f.type === 'NULL') item[f.key] = null
  }
  return item
}

function ItemCreateForm({ tableName, table }: { tableName: string, table: DynamoDbTableDetail }) {
  const navigate = useNavigate()
  const notify = useNotify()
  const [submitting, setSubmitting] = useState(false)
  const [errorText, setErrorText] = useState<string>()

  // キー属性の行は、キー名の変更と行の削除をできなくしている
  const keyNames = new Set(table.KeySchema.map(k => k.AttributeName))
  const { values, setValues, errors, blur, reset, handleSubmit, formRef, dirty } = useValibotForm(createDynamoDbItemFormSchema, {
    fields: table.KeySchema.map(k => ({ key: k.AttributeName, type: 'S' as const, value: '' })),
  })
  const fields = values.fields

  function removeField(index: number) {
    // エラーの表示は行の添字で管理しているため、行がずれる前の表示を消す
    reset({ fields: fields.filter((_, i) => i !== index) })
  }

  function updateField(index: number, patch: Partial<DynamoDbItemField>) {
    setValues(prev => ({
      fields: prev.fields.map((field, i) => {
        if (i !== index) return field
        const next = { ...field, ...patch }
        return next.type === 'NULL' ? { ...next, value: '' } : next
      }),
    }))
  }

  const submit = handleSubmit(async (output) => {
    setSubmitting(true)
    setErrorText(undefined)
    try {
      await apiFetch(`/api/dynamodb/${encodeURIComponent(tableName)}/items`, {
        method: 'POST',
        body: { item: toItem(output.fields) } satisfies PutDynamoDbItemApiRequest,
      })
      notify({ type: 'success', header: 'アイテムを作成しました' })
      navigate(dynamoDbTablePath(tableName))
    } catch (e) {
      setErrorText(errorMessage(e) ?? 'アイテムの作成に失敗しました')
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <CreatePageForm
      title="アイテムを作成"
      cancelHref={dynamoDbTablePath(tableName)}
      submitText="アイテムを作成"
      submitting={submitting}
      dirty={dirty}
      errorText={errorText}
      onSubmit={submit}
      formRef={formRef}
    >
      <Grid gridDefinition={[{ colspan: { default: 12, m: 8 } }, { colspan: { default: 12, m: 4 } }]}>
        <Container header={<Header variant="h2">フィールド</Header>}>
          <AttributeEditor
            items={fields}
            addButtonText="フィールドを追加"
            removeButtonText="削除"
            removeButtonAriaLabel={field => `${field.key || 'フィールド'} を削除`}
            isItemRemovable={field => !keyNames.has(field.key)}
            onAddButtonClick={() => setValues(prev => ({ fields: [...prev.fields, { key: '', type: 'S', value: '' }] }))}
            onRemoveButtonClick={({ detail }) => removeField(detail.itemIndex)}
            empty="フィールドがありません"
            definition={[
              {
                label: 'キー名',
                control: (field, index) => (
                  <Input
                    value={field.key}
                    // キー属性の名前は変更できないが送信する値なので、無効ではなく読み取り専用にする
                    readOnly={keyNames.has(field.key)}
                    onChange={({ detail }) => updateField(index, { key: detail.value })}
                    onBlur={() => blur(`fields.${index}.key`)}
                  />
                ),
                errorText: (_, index) => errors[`fields.${index}.key`],
              },
              {
                label: '型',
                control: (field, index) => (
                  <Select
                    selectedOption={typeOptions.find(option => option.value === field.type) ?? null}
                    options={typeOptions}
                    onChange={({ detail }) => updateField(index, { type: detail.selectedOption.value as DynamoDbItemFieldType })}
                  />
                ),
              },
              {
                label: '値',
                control: (field, index) => field.type === 'BOOL'
                  ? (
                      <Select
                        selectedOption={boolOptions.find(option => option.value === field.value) ?? null}
                        options={boolOptions}
                        placeholder="値を選択"
                        onChange={({ detail }) => updateField(index, { value: detail.selectedOption.value ?? '' })}
                      />
                    )
                  : (
                      <Input
                        name={field.key || undefined}
                        value={field.value}
                        placeholder={field.type === 'N' ? '0' : field.type === 'NULL' ? 'null' : undefined}
                        readOnly={field.type === 'NULL'}
                        onChange={({ detail }) => updateField(index, { value: detail.value })}
                        onBlur={() => blur(`fields.${index}.value`)}
                      />
                    ),
                errorText: (_, index) => errors[`fields.${index}.value`],
              },
            ]}
          />
        </Container>
        <Container header={<Header variant="h2">JSON プレビュー</Header>}>
          <Box variant="pre">{JSON.stringify(toItem(fields), null, 2)}</Box>
        </Container>
      </Grid>
    </CreatePageForm>
  )
}

export function ItemCreatePage() {
  const { tableName = '' } = useParams()
  const { data: table, error } = useFetch<DynamoDbTableDetail>(`/api/dynamodb/${encodeURIComponent(tableName)}`)

  // キー属性の初期行を作るため、テーブル情報の取得を待ってからフォームを表示する
  if (!table) {
    return (
      <SpaceBetween size="m">
        <Header variant="h1">アイテムを作成</Header>
        {error
          ? (
              <Alert
                type="error"
                header="テーブル情報を取得できませんでした"
              >
                {error.message}
              </Alert>
            )
          : <StatusIndicator type="loading">テーブル情報を読み込み中</StatusIndicator>}
      </SpaceBetween>
    )
  }

  return (
    <ItemCreateForm
      key={table.Name}
      tableName={tableName}
      table={table}
    />
  )
}

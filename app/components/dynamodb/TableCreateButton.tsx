import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Grid from '@cloudscape-design/components/grid'
import Input from '@cloudscape-design/components/input'
import Select from '@cloudscape-design/components/select'
import { createDynamoDbTableApiRequestSchema } from '#shared/schema/dynamodb'
import type { CreateDynamoDbTableApiRequest } from '#shared/model/dynamodb'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'
import { FormModal } from '../common/FormModal'
import { useNotify } from '../common/Notifications'

type KeyType = CreateDynamoDbTableApiRequest['partitionKeyType']

const keyTypeOptions: { label: string, value: KeyType }[] = [
  { label: 'String (S)', value: 'S' },
  { label: 'Number (N)', value: 'N' },
  { label: 'Binary (B)', value: 'B' },
]

const initialValues: CreateDynamoDbTableApiRequest = {
  name: '',
  partitionKey: '',
  partitionKeyType: 'S',
  sortKey: '',
  sortKeyType: 'S',
}

function KeyTypeSelect({ value, disabled, ariaLabel, onChange }: { value: KeyType | undefined, disabled?: boolean, ariaLabel: string, onChange: (value: KeyType) => void }) {
  return (
    <Select
      selectedOption={keyTypeOptions.find(option => option.value === value) ?? null}
      options={keyTypeOptions}
      disabled={disabled}
      ariaLabel={ariaLabel}
      onChange={({ detail }) => onChange(detail.selectedOption.value as KeyType)}
    />
  )
}

export function TableCreateButton({ onCreated }: { onCreated: (tableName: string) => void }) {
  const notify = useNotify()
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { values, setField, errors, reset, handleSubmit } = useValibotForm(createDynamoDbTableApiRequestSchema, initialValues)

  function open() {
    reset(initialValues)
    setVisible(true)
  }

  const submit = handleSubmit(async ({ name, partitionKey, partitionKeyType, sortKey, sortKeyType }) => {
    setSubmitting(true)
    try {
      await apiFetch('/api/dynamodb/tables', {
        method: 'POST',
        body: {
          name,
          partitionKey,
          partitionKeyType,
          sortKey: sortKey || undefined,
          sortKeyType: sortKey ? sortKeyType : undefined,
        } satisfies CreateDynamoDbTableApiRequest,
      })
      notify({ type: 'success', header: 'テーブルを作成しました', content: name })
      setVisible(false)
      onCreated(name)
    } catch (e) {
      notify({ type: 'error', header: 'テーブルの作成に失敗しました', content: errorMessage(e) })
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <>
      <Button
        variant="primary"
        onClick={open}
      >
        テーブル作成
      </Button>
      <FormModal
        visible={visible}
        header="DynamoDB テーブル作成"
        submitText="作成"
        submitting={submitting}
        onDismiss={() => setVisible(false)}
        onSubmit={submit}
      >
        <FormField
          label="テーブル名"
          constraintText="3〜255文字の英数字・アンダースコア・ハイフン・ドット"
          errorText={errors.name}
        >
          <Input
            value={values.name}
            placeholder="my-table"
            autoFocus
            onChange={({ detail }) => setField('name', detail.value)}
          />
        </FormField>
        <FormField
          label="パーティションキー"
          errorText={errors.partitionKey ?? errors.partitionKeyType}
          stretch
        >
          <Grid gridDefinition={[{ colspan: 8 }, { colspan: 4 }]}>
            <Input
              value={values.partitionKey}
              placeholder="id"
              onChange={({ detail }) => setField('partitionKey', detail.value)}
            />
            <KeyTypeSelect
              value={values.partitionKeyType}
              ariaLabel="パーティションキーの型"
              onChange={value => setField('partitionKeyType', value)}
            />
          </Grid>
        </FormField>
        <FormField
          label="ソートキー"
          constraintText="省略可"
          errorText={errors.sortKey}
          stretch
        >
          <Grid gridDefinition={[{ colspan: 8 }, { colspan: 4 }]}>
            <Input
              value={values.sortKey ?? ''}
              placeholder="createdAt"
              onChange={({ detail }) => setField('sortKey', detail.value)}
            />
            <KeyTypeSelect
              value={values.sortKeyType}
              disabled={!values.sortKey}
              ariaLabel="ソートキーの型"
              onChange={value => setField('sortKeyType', value)}
            />
          </Grid>
        </FormField>
      </FormModal>
    </>
  )
}

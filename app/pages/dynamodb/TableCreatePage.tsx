import { useState } from 'react'
import { useNavigate } from 'react-router'
import Container from '@cloudscape-design/components/container'
import FormField from '@cloudscape-design/components/form-field'
import Grid from '@cloudscape-design/components/grid'
import Header from '@cloudscape-design/components/header'
import Input from '@cloudscape-design/components/input'
import Select from '@cloudscape-design/components/select'
import SpaceBetween from '@cloudscape-design/components/space-between'
import { createDynamoDbTableApiRequestSchema } from '#shared/schema/dynamodb'
import type { CreateDynamoDbTableApiRequest } from '#shared/model/dynamodb'
import { CreatePageForm } from '../../components/common/CreatePageForm'
import { useNotify } from '../../components/common/Notifications'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'

type KeyType = CreateDynamoDbTableApiRequest['partitionKeyType']

const keyTypeOptions: { label: string, value: KeyType }[] = [
  { label: 'String (S)', value: 'S' },
  { label: 'Number (N)', value: 'N' },
  { label: 'Binary (B)', value: 'B' },
]

// 幅の狭い画面（320px）でも読めるよう、キー名と型は縦に並べ、xs 以上で横に並べる
const keyFieldGrid = [{ colspan: { default: 12, xs: 8 } }, { colspan: { default: 12, xs: 4 } }]

const initialValues: CreateDynamoDbTableApiRequest = {
  name: '',
  partitionKey: '',
  partitionKeyType: 'S',
  sortKey: '',
  sortKeyType: 'S',
}

function KeyTypeSelect({ value, ariaLabel, onChange }: { value: KeyType | undefined, ariaLabel: string, onChange: (value: KeyType) => void }) {
  return (
    <Select
      selectedOption={keyTypeOptions.find(option => option.value === value) ?? null}
      options={keyTypeOptions}
      ariaLabel={ariaLabel}
      onChange={({ detail }) => onChange(detail.selectedOption.value as KeyType)}
    />
  )
}

export function TableCreatePage() {
  const navigate = useNavigate()
  const notify = useNotify()
  const [submitting, setSubmitting] = useState(false)
  const [errorText, setErrorText] = useState<string>()
  const { values, setField, errors, blur, handleSubmit, formRef, dirty } = useValibotForm(createDynamoDbTableApiRequestSchema, initialValues)

  const submit = handleSubmit(async ({ name, partitionKey, partitionKeyType, sortKey, sortKeyType }) => {
    setSubmitting(true)
    setErrorText(undefined)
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
      notify({ type: 'success', header: `テーブル「${name}」を作成しました` })
      navigate('/dynamodb')
    } catch (e) {
      setErrorText(errorMessage(e) ?? 'テーブルの作成に失敗しました')
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <CreatePageForm
      title="テーブルを作成"
      cancelHref="/dynamodb"
      submitText="テーブルを作成"
      submitting={submitting}
      dirty={dirty}
      errorText={errorText}
      onSubmit={submit}
      formRef={formRef}
    >
      <Container header={<Header variant="h2">テーブルの設定</Header>}>
        <SpaceBetween size="l">
          <FormField
            label="テーブル名"
            constraintText="テーブル名は 3〜255 文字にする必要があります。有効な文字は英数字、アンダースコア (_)、ハイフン (-)、ピリオド (.) です。"
            errorText={errors.name}
          >
            <Input
              value={values.name}
              placeholder="my-table"
              autoFocus
              onChange={({ detail }) => setField('name', detail.value)}
              onBlur={() => blur('name')}
            />
          </FormField>
          <FormField
            label="パーティションキー"
            errorText={errors.partitionKey}
            stretch
          >
            <Grid gridDefinition={keyFieldGrid}>
              <Input
                value={values.partitionKey}
                placeholder="id"
                onChange={({ detail }) => setField('partitionKey', detail.value)}
                onBlur={() => blur('partitionKey')}
              />
              <KeyTypeSelect
                value={values.partitionKeyType}
                ariaLabel="パーティションキーの型"
                onChange={value => setField('partitionKeyType', value)}
              />
            </Grid>
          </FormField>
          <FormField
            label={(
              <span>
                ソートキー
                {' '}
                <i>- オプション</i>
              </span>
            )}
            errorText={errors.sortKey}
            stretch
          >
            <Grid gridDefinition={keyFieldGrid}>
              <Input
                value={values.sortKey ?? ''}
                placeholder="createdAt"
                onChange={({ detail }) => setField('sortKey', detail.value)}
                onBlur={() => blur('sortKey')}
              />
              <KeyTypeSelect
                value={values.sortKeyType}
                ariaLabel="ソートキーの型"
                onChange={value => setField('sortKeyType', value)}
              />
            </Grid>
          </FormField>
        </SpaceBetween>
      </Container>
    </CreatePageForm>
  )
}

import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'

type Props = {
  value: number
  errorText?: string
  onChange: (value: number) => void
  onBlur: () => void
}

export function VisibilityTimeoutField({ value, errorText, onChange, onBlur }: Props) {
  return (
    <FormField
      label="可視性タイムアウト（秒）"
      constraintText="可視性タイムアウトは 0〜43200 秒（12 時間）にする必要があります。"
      errorText={errorText}
    >
      <Input
        type="number"
        inputMode="numeric"
        value={Number.isNaN(value) ? '' : String(value)}
        onChange={({ detail }) => onChange(detail.value === '' ? Number.NaN : Number(detail.value))}
        onBlur={onBlur}
      />
    </FormField>
  )
}

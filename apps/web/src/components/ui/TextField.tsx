import { useId, type ChangeEventHandler, type FocusEventHandler } from 'react'
import { Input } from '@/components/shadcn/input'
import { Label } from '@/components/shadcn/label'
import { cn } from '@/lib/cn'

type FieldElement = HTMLInputElement | HTMLTextAreaElement

export type TextFieldProps = {
  label: string
  name: string
  id?: string
  type?: string
  value?: string
  defaultValue?: string
  onChange?: ChangeEventHandler<FieldElement>
  onBlur?: FocusEventHandler<FieldElement>
  error?: boolean
  helperText?: string
  multiline?: boolean
  rows?: number
  required?: boolean
  disabled?: boolean
  placeholder?: string
  autoComplete?: string
  maxLength?: number
  className?: string
}

// Sizing on top of the shadcn input; the textarea copies the input's look.
const fieldClasses = 'h-12 rounded-control bg-surface px-4 text-base md:text-base'
const textareaClasses =
  'block min-h-24 w-full rounded-control border border-input bg-surface px-4 py-3 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20'

/** Angelux form field: a shadcn Label + Input (or a textarea), with error and helper text. */
export function TextField({
  label,
  id,
  error = false,
  helperText,
  multiline = false,
  rows,
  required,
  className,
  ...fieldProps
}: TextFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const helperId = helperText ? `${fieldId}-helper` : undefined
  const shared = {
    ...fieldProps,
    id: fieldId,
    required,
    'aria-invalid': error || undefined,
    'aria-describedby': helperId,
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Label htmlFor={fieldId} className="text-ink-muted">
        {label}
        {required && (
          <span aria-hidden="true" className="text-error">
            *
          </span>
        )}
      </Label>
      {multiline ? (
        <textarea {...shared} rows={rows} className={textareaClasses} />
      ) : (
        <Input {...shared} className={fieldClasses} />
      )}
      {helperText && (
        <p id={helperId} className={cn('text-sm', error ? 'text-error' : 'text-ink-subtle')}>
          {helperText}
        </p>
      )}
    </div>
  )
}

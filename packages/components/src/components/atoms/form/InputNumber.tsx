import React, { SyntheticEvent, useCallback, useEffect, useState } from 'react'
import {
  formatFloatValue,
  formatIntegerValue,
} from '@elastic-suite/gally-admin-shared'
import InputText, { IInputTextErrorProps } from './InputText'
import { TestId, generateTestId } from '../../../utils/testIds'

interface IFieldNumberProps {
  numberType?: 'integer' | 'float'
  // Pass up a null value when the float field is emptied
  nullable?: boolean
  value: string | number
}

interface IInputTextNumberProps
  extends IFieldNumberProps,
    Omit<IInputTextErrorProps, 'value'> {}

export const createAdditionalValidator = (isInteger: boolean) => {
  return (value: string | number): string => {
    const stringValue = String(value)
    // Mark invalid when ending with dot or comma
    if (/[.,]$/.test(stringValue)) {
      return 'invalidFloat'
    }
    // For integer: allow only digits
    if (isInteger) {
      return /^\d*$/.test(stringValue) ? '' : 'invalidInteger'
    }
    // For float: allow digits, commas, and dots (but not at the end)
    return /^[\d,.\s]*$/.test(stringValue) ? '' : 'invalidFloat'
  }
}

function InputNumber(props: IInputTextNumberProps): JSX.Element {
  const {
    numberType,
    nullable,
    value,
    componentId,
    additionalValidator: parentValidator,
    ...inputProps
  } = props

  const [localValue, setLocalValue] = useState<string | number>(value)

  const isInteger = numberType === 'integer'

  // Sync localValue when external value prop changes
  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleIntegerChange = (
    newValue: string | number,
    e: SyntheticEvent<Element, Event>
  ): void => {
    const stringValue = String(newValue)

    const formattedValue = formatIntegerValue(stringValue)

    // Case when nothing remains after replacing
    if (formattedValue.trim() === '') {
      setLocalValue(null)
      // Call the original onChange if it exists
      inputProps.onChange?.(null, e)
      return
    }

    const numericValue = parseInt(formattedValue, 10)
    // Do not trigger change when value has not changed after formatting
    if (numericValue === localValue) {
      return
    }

    // Update local state
    setLocalValue(numericValue)
    // Call the original onChange if it exists
    inputProps.onChange?.(numericValue, e)
  }

  const handleFloatChange = (
    newValue: string | number,
    e: SyntheticEvent<Element, Event>
  ): void => {
    const stringValue = String(newValue)

    if (nullable && stringValue.trim() === '') {
      setLocalValue('')
      inputProps.onChange?.(null, e)
      return
    }

    // Do not pass up the change if it ends with dot or comma
    // Allow also empty values
    if (stringValue.trim() === '' || /[.,]$/.test(stringValue)) {
      // Update local state to show what user is typing
      setLocalValue(stringValue.trim())
      return
    }

    const formattedValue = formatFloatValue(stringValue)

    // Case when nothing remains after replacing
    if (formattedValue.trim() === '') {
      setLocalValue(value)
      return
    }

    const numericValue = parseFloat(formattedValue)

    // Do not trigger change when value has not changed after formatting
    if (numericValue === localValue) {
      return
    }

    // Update local state
    setLocalValue(numericValue)
    // Call the original onChange if it exists
    inputProps.onChange?.(numericValue, e)
  }

  // The number format is checked first, then the validator of the parent, if any.
  const additionalValidator = useCallback<
    IInputTextNumberProps['additionalValidator']
  >(
    (value, event) =>
      createAdditionalValidator(isInteger)(value as string | number) ||
      (parentValidator?.(value, event) ?? ''),
    [isInteger, parentValidator]
  )

  if (isInteger) {
    return (
      <InputText
        {...inputProps}
        componentId={generateTestId(TestId.INPUT_INTEGER, componentId)}
        onChange={handleIntegerChange}
        type="number"
        value={localValue}
        additionalValidator={additionalValidator}
      />
    )
  }

  return (
    <InputText
      {...inputProps}
      inputProps={{ ...inputProps.inputProps, inputMode: 'decimal' }}
      componentId={generateTestId(TestId.INPUT_FLOAT, componentId)}
      onChange={handleFloatChange}
      type="text"
      value={localValue}
      additionalValidator={additionalValidator}
      style={{ maxWidth: '80px', minWidth: '80px', ...inputProps.style }}
    />
  )
}

export default InputNumber

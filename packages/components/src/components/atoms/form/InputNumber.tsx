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

interface IFloatTyping {
  // The value the input shows, the cleaned text as typed (e.g. "0.0", not 0)
  shownValue: string | number
  // The number passed up, null when there is none
  numericValue: number | null
}

/**
 * What a float input does with a typed value, once its invalid characters are dropped.
 * Used both to update the input and to check the typed value, so that both always agree.
 */
function getFloatTyping(
  typedValue: unknown,
  currentValue: string | number
): IFloatTyping {
  const stringValue = String(typedValue ?? '')
  // An empty value, or a value ending with dot or comma, is shown as typed
  if (stringValue.trim() === '' || /[.,]$/.test(stringValue)) {
    return { shownValue: stringValue.trim(), numericValue: null }
  }
  const formattedValue = formatFloatValue(stringValue)
  // Case when nothing remains after replacing: the input keeps its value
  if (formattedValue.trim() === '') {
    return { shownValue: currentValue, numericValue: null }
  }
  return {
    shownValue: formattedValue,
    numericValue: parseFloat(formattedValue),
  }
}

// Whether two values of a number input are the same number (e.g. "0.50" and 0.5)
function isSameNumber(first: unknown, second: unknown): boolean {
  if (
    [first, second].some(
      (item) => item === null || item === undefined || item === ''
    )
  ) {
    return false
  }
  return parseFloat(String(first)) === parseFloat(String(second))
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

  // Sync localValue when external value prop changes,
  // except when the input already shows this number as typed (e.g. "0.0" for 0)
  useEffect(() => {
    setLocalValue((currentValue) =>
      isSameNumber(currentValue, value) ? currentValue : value
    )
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

    const { shownValue, numericValue } = getFloatTyping(newValue, value)

    // Nothing to pass up: an empty value, a value ending with dot or comma, or nothing remains after replacing
    if (numericValue === null) {
      setLocalValue(shownValue)
      return
    }

    // Update local state, which keeps the text as typed (e.g. "0.0", to then type "0.05")
    setLocalValue(shownValue)

    // Do not trigger change when the value of the form is already this number
    // (e.g. "0.0" for 0, or "121" once "*" is dropped from "121*")
    if (isSameNumber(numericValue, value)) {
      return
    }

    // Call the original onChange if it exists
    inputProps.onChange?.(numericValue, e)
  }

  // The number format is checked first, then the validator of the parent, if any.
  // A typed float value is checked as shown, since its invalid characters are silently dropped.
  const additionalValidator = useCallback<
    IInputTextNumberProps['additionalValidator']
  >(
    (typedValue, event) => {
      const checkedValue =
        !isInteger && event
          ? getFloatTyping(typedValue, value).shownValue
          : typedValue
      return (
        createAdditionalValidator(isInteger)(checkedValue as string | number) ||
        (parentValidator?.(checkedValue, event) ?? '')
      )
    },
    [isInteger, parentValidator, value]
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

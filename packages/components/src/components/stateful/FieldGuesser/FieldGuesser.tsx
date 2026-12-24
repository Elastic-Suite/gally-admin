import React from 'react'
import {
  IFieldGuesserProps,
  getFieldState,
} from '@elastic-suite/gally-admin-shared'

import EditableFieldGuesser from './EditableFieldGuesser'
import ReadableFieldGuesser from './ReadableFieldGuesser'

function FieldGuesser(props: IFieldGuesserProps): JSX.Element {
  // The setValue rules are applied by the form, they are not a prop of the inputs.
  const { editable, setValue: _setValue, ...fieldProps } = props
  const { visible, ...fieldStateProps } = getFieldState(
    fieldProps.data,
    fieldProps.depends
  )

  if (visible === false) return null

  if (editable) {
    return <EditableFieldGuesser {...fieldProps} {...fieldStateProps} />
  }
  return <ReadableFieldGuesser {...fieldProps} {...fieldStateProps} />
}

export default FieldGuesser

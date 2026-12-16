import {
  fieldBoolean,
  fieldDropdown,
  fieldDropdownWithApiOptions,
  fieldDropdownWithContext,
  fieldWithContextAndMainContext,
} from '../mocks'

import {
  IMainContext,
  applySetValues,
  getFieldState,
  hasFieldOptions,
  isDropdownStaticOptions,
  updatePropertiesAccordingToPath,
} from './field'

describe('Field service', () => {
  describe('updatePropertiesAccordingToPath', () => {
    it('Should update properties with context', () => {
      expect(
        updatePropertiesAccordingToPath(
          fieldDropdownWithContext,
          'search/configuration/attributes',
          IMainContext.FORM
        )
      ).toEqual({
        ...fieldDropdownWithContext,
        gally: {
          ...fieldDropdownWithContext.gally,
          editable: false,
          position: 30,
          visible: false,
        },
      })
    })

    it('Should update properties with context and not MainContext', () => {
      expect(
        updatePropertiesAccordingToPath(
          fieldWithContextAndMainContext,
          'search/configuration/attributes',
          IMainContext.FORM
        )
      ).toEqual({
        ...fieldWithContextAndMainContext,
        gally: {
          ...fieldWithContextAndMainContext.gally,
          editable: true,
          position: 60,
          visible: true,
        },
      })
    })

    it('Should update mulitple properties with MainContext', () => {
      expect(
        updatePropertiesAccordingToPath(
          fieldWithContextAndMainContext,
          '',
          IMainContext.FORM
        )
      ).toEqual({
        ...fieldWithContextAndMainContext,
        gally: {
          ...fieldWithContextAndMainContext.gally,
          editable: true,
          position: 60,
          visible: false,
        },
      })
    })

    it('Should update properties without context', () => {
      expect(
        updatePropertiesAccordingToPath(
          fieldDropdown,
          'admin/settings/attributes',
          IMainContext.FORM
        )
      ).toEqual({
        ...fieldDropdown,
        gally: {
          ...fieldDropdown.gally,
          editable: false,
          position: 10,
          visible: true,
        },
      })
    })

    it('Should update properties with useless context', () => {
      expect(
        updatePropertiesAccordingToPath(
          fieldDropdownWithContext,
          'test/useless',
          IMainContext.FORM
        )
      ).toEqual({
        ...fieldDropdownWithContext,
        gally: {
          ...fieldDropdownWithContext.gally,
          editable: false,
          position: 10,
          visible: true,
        },
      })
    })
  })

  describe('hasFieldOptions', () => {
    it('should check if field has options (defined in schema)', () => {
      expect(hasFieldOptions(fieldBoolean)).toEqual(false)
      expect(hasFieldOptions(fieldDropdown)).toEqual(true)
    })
  })

  describe('isDropdownStaticOptions', () => {
    it('should check if field schema options are static or not', () => {
      expect(isDropdownStaticOptions(fieldDropdown.gally.options)).toEqual(true)
      expect(
        isDropdownStaticOptions(fieldDropdownWithApiOptions.gally.options)
      ).toEqual(false)
    })
  })

  describe('getFieldState', () => {
    it('get field state without conditions', () => {
      expect(getFieldState({ foo: 'bar' })).toEqual({})
    })

    it('get field state with conditions', () => {
      expect(
        getFieldState(
          { foo: 'bar', baz: true },
          { conditions: { field: 'baz', value: false }, type: 'enabled' }
        )
      ).toEqual({ disabled: true })
    })

    it('get field state with forced state', () => {
      expect(
        getFieldState({ foo: 'bar' }, undefined, { disabled: true })
      ).toEqual({ disabled: true })
      expect(
        getFieldState(
          { foo: 'bar', baz: true },
          { conditions: { field: 'baz', value: true }, type: 'enabled' },
          { disabled: false }
        )
      ).toEqual({ disabled: false })
    })
  })

  describe('applySetValues', () => {
    const boost = {
      id: 'boost',
      name: 'boost',
      setValue: [
        { conditions: { field: 'similarity', value: false }, value: false },
      ],
    }

    it.each([
      ['a list of rules, as declared by the API', boost.setValue],
      [
        'a single rule, as given by the JSON-LD compaction of a one-item list',
        boost.setValue[0],
      ],
    ])(
      'sets the value as long as the conditions are met, with %s',
      (_, setValue) => {
        expect(
          applySetValues([{ ...boost, setValue }], {
            similarity: false,
            boost: true,
          })
        ).toEqual({ similarity: false, boost: false })
      }
    )

    it('returns the same data when nothing changes', () => {
      const met = { similarity: false, boost: false }
      expect(applySetValues([boost], met)).toBe(met)
      const notMet = { similarity: true, boost: true }
      expect(applySetValues([boost], notMet)).toBe(notMet)
      const withoutRule = { similarity: false, boost: true }
      expect(
        applySetValues([{ id: 'boost', name: 'boost' }], withoutRule)
      ).toBe(withoutRule)
    })

    it('handles "or" and "and" conditions', () => {
      const field = {
        id: 'c',
        name: 'c',
        setValue: [
          {
            conditions: [
              { field: 'a', value: 1 },
              [
                { field: 'a', value: 2 },
                { field: 'b', value: 2 },
              ],
            ],
            value: 'set',
          },
        ],
      }
      expect(applySetValues([field], { a: 1, b: 0 }).c).toBe('set')
      expect(applySetValues([field], { a: 2, b: 2 }).c).toBe('set')
      expect(applySetValues([field], { a: 2, b: 0 }).c).toBeUndefined()
    })

    it('applies the first rule whose conditions are met', () => {
      const field = {
        id: 'c',
        name: 'c',
        setValue: [
          { conditions: { field: 'a', value: 1 }, value: 'first' },
          { conditions: { field: 'a', value: 1 }, value: 'second' },
          { conditions: { field: 'a', value: 2 }, value: 'third' },
        ],
      }
      expect(applySetValues([field], { a: 1 }).c).toBe('first')
      expect(applySetValues([field], { a: 2 }).c).toBe('third')
    })

    it('applies the rules depending on a value set by another rule', () => {
      const boostRule = {
        id: 'boostRule',
        name: 'boostRule',
        setValue: [
          {
            conditions: { field: 'boost', value: false },
            value: null as unknown,
          },
        ],
      }
      // boostRule is listed first: it depends on the value set to boost.
      expect(
        applySetValues([boostRule, boost], {
          similarity: false,
          boost: true,
          boostRule: '{}',
        })
      ).toEqual({ similarity: false, boost: false, boostRule: null })
    })
  })
})

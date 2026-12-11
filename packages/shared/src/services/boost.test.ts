import { isBoostModelConfigComplete } from './boost'

describe('Boost service', () => {
  describe('isBoostModelConfigComplete', () => {
    it('requires a constant score value, negative or not', () => {
      expect(
        isBoostModelConfigComplete(
          'constant_score',
          '{"constant_score_value":"100"}'
        )
      ).toEqual(true)
      expect(
        isBoostModelConfigComplete(
          'constant_score',
          '{"constant_score_value":-50}'
        )
      ).toEqual(true)
      expect(
        isBoostModelConfigComplete(
          'constant_score',
          '{"constant_score_value":""}'
        )
      ).toEqual(false)
      expect(
        isBoostModelConfigComplete(
          'constant_score',
          '{"attribute_value_config":{"scale_factor":1}}'
        )
      ).toEqual(false)
    })

    it('requires the attribute, the boost impact and a positive scale factor', () => {
      const attributeValueConfig = {
        source_field_code: 'stock.qty',
        boost_impact: 'low',
        scale_factor: 1,
      }
      expect(
        isBoostModelConfigComplete(
          'attribute_value',
          JSON.stringify({ attribute_value_config: attributeValueConfig })
        )
      ).toEqual(true)
      expect(
        isBoostModelConfigComplete(
          'attribute_value',
          '{"attribute_value_config":{"scale_factor":1}}'
        )
      ).toEqual(false)
      expect(
        isBoostModelConfigComplete(
          'attribute_value',
          JSON.stringify({
            attribute_value_config: {
              ...attributeValueConfig,
              scale_factor: 0,
            },
          })
        )
      ).toEqual(false)
      expect(
        isBoostModelConfigComplete(
          'attribute_value',
          '{"constant_score_value":10}'
        )
      ).toEqual(false)
    })

    it('rejects a missing model, an empty or an invalid config', () => {
      expect(
        isBoostModelConfigComplete(null, '{"constant_score_value":10}')
      ).toEqual(false)
      expect(isBoostModelConfigComplete('constant_score', null)).toEqual(false)
      expect(isBoostModelConfigComplete('constant_score', '{')).toEqual(false)
    })
  })
})

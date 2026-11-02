import { IBoostModelConfig } from '../types'

/**
 * Whether a boost model configuration (JSON) holds the values the API requires for this model
 * (see the boost model config validators of the API).
 */
export function isBoostModelConfigComplete(
  model: string | null | undefined,
  modelConfig: string | null | undefined
): boolean {
  let config: IBoostModelConfig
  try {
    config = JSON.parse(modelConfig ?? '{}') ?? {}
  } catch {
    return false
  }

  switch (model) {
    case 'constant_score': {
      // A negative constant score is a penalty
      const value = config.constant_score_value
      return (
        value !== undefined &&
        value !== null &&
        value !== '' &&
        !isNaN(Number(value))
      )
    }
    case 'attribute_value': {
      const attributeValueConfig = config.attribute_value_config ?? {}
      return (
        Boolean(attributeValueConfig.source_field_code) &&
        Boolean(attributeValueConfig.boost_impact) &&
        Number(attributeValueConfig.scale_factor) > 0
      )
    }
    default:
      return false
  }
}

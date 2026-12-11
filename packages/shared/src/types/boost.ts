// Model configuration of a boost (see the boost model config validators of the API).
export interface IBoostModelConfig {
  constant_score_value?: string | number
  attribute_value_config?: {
    source_field_code?: string
    boost_impact?: string
    scale_factor?: string | number
  }
}

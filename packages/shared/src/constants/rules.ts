import {
  IRuleAttribute,
  IRuleCombination,
  RuleAttributeType,
  RuleCombinationOperator,
  RuleType,
  RuleValueType,
} from '../types'

export const emptyCombinationRule: IRuleCombination = {
  type: RuleType.COMBINATION,
  operator: RuleCombinationOperator.ALL,
  value: true,
  children: [],
}

export const emptyAttributeRule: IRuleAttribute = {
  type: RuleType.ATTRIBUTE,
  field: '',
  operator: '',
  attribute_type: RuleAttributeType.TEXT,
  value: '',
}

export const ruleValueNumberTypes = [RuleValueType.INT, RuleValueType.FLOAT]
export const ruleValueNumberMultipleTypes = [
  RuleValueType.INT_MULTIPLE,
  RuleValueType.FLOAT_MULTIPLE,
]
export const ruleArrayValueSeparator = '>|<'

// Recommender "lower than the source product" operator: its optional percentage is a floor (source value minus the
// percentage), which has no effect from 100 %.
export const ruleLowerThanOperator = 'lower_than'
export const ruleLowerThanPercentageMax = 100

import { IPreviewProduct } from './preview'

export enum RecommenderPreviewStatus {
  OK = 'ok',
  // The source product does not exist in the localized catalog
  SOURCE_NOT_FOUND = 'source_not_found',
  // The source rule does not select the source product
  NOT_APPLICABLE = 'not_applicable',
}

export enum RecommenderProductOrigin {
  CO_OCCURRENCE = 'co_occurrence',
  RULE = 'rule',
}

export interface IRecommenderPreviewProduct
  extends Omit<IPreviewProduct, 'score' | 'effect'> {
  sku: string
  origin: RecommenderProductOrigin
}

export interface IGraphqlRecommenderPreview {
  getRecommenderPreview: {
    status: RecommenderPreviewStatus
    products: IRecommenderPreviewProduct[]
  }
}

export { categoryService } from './services/categoryService';
export type { ICategory } from './types/Category';
export type { IGetCategoriesResponse } from './types/responses/GetCategories';
export { useCategories } from './hooks/useCategories';
export { getCategoryPath } from './utils/getCategoryPath';
export { categorySchema, getCategoriesResponseSchema } from './schemas/categorySchema';
export {
  getCategoryIndex,
  getCategoryAncestors,
  isServiceCategory,
  type CategoryIndex,
} from './lib/categoryIndex';
export { categoryKeys } from './hooks/queryKeys';

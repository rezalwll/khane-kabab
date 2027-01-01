import { apiRequest } from './client';
import { displayText, productCopy } from '../display-text';
export type ApiOption = {
  id: string;
  name: string;
  priceDeltaToman: number;
  sortOrder: number;
};
export type ApiOptionGroup = {
  id: string;
  name: string;
  selectionType: 'single' | 'multiple';
  minSelect: number;
  maxSelect: number | null;
  isRequired: boolean;
  options: ApiOption[];
};
export type ApiProduct = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  priceToman: number;
  compareAtPriceToman: number | null;
  isAvailable: boolean;
  isFeatured: boolean;
  images: { url: string; altText: string; isPrimary: boolean }[];
  optionGroups: ApiOptionGroup[];
};
function displayProduct(product: ApiProduct): ApiProduct {
  return {
    ...product,
    ...productCopy(product),
    optionGroups: product.optionGroups.map((group) => ({
      ...group,
      name: displayText(group.name),
      options: group.options.map((option) => ({
        ...option,
        name: displayText(option.name),
      })),
    })),
  };
}

export async function getMenu() {
  const menu = await apiRequest<{
    categories: {
      id: string;
      slug: string;
      name: string;
      description: string | null;
      products: ApiProduct[];
    }[];
  }>('/api/v1/menu');
  return {
    categories: menu.categories.map((category) => ({
      ...category,
      name: displayText(category.name),
      description: category.description && displayText(category.description),
      products: category.products.map(displayProduct),
    })),
  };
}
export const getProduct = (slug: string) =>
  apiRequest<ApiProduct>(`/api/v1/products/${encodeURIComponent(slug)}`).then(
    displayProduct,
  );

// A popular item is always the same record as the dish in its own category.
const popularOrder: string[] = [
  'chelo-koobideh-single',
  'chelo-kabab-koobideh',
  'saffron',
  'chelo-juje-200',
  'juje-zaferani',
  'koobideh-double',
];
export function popularProducts(menu: Awaited<ReturnType<typeof getMenu>>) {
  const rank = (slug: string) => {
    const index = popularOrder.indexOf(slug);
    return index === -1 ? popularOrder.length : index;
  };
  return menu.categories
    .flatMap((group) => group.products.filter((p) => p.isFeatured))
    .sort((a, b) => rank(a.slug) - rank(b.slug));
}
export async function getDisplayMenu() {
  const menu = await getMenu();
  const products = popularProducts(menu);
  if (!products.length) return menu;
  return {
    categories: [
      {
        id: 'popular',
        slug: 'popular',
        name: 'پرطرفدارها',
        description: null,
        products,
      },
      ...menu.categories,
    ],
  };
}

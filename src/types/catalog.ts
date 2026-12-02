export type CatalogSortOption =
  | "newest"
  | "price-asc"
  | "price-desc"
  | "featured";

export interface CatalogCategory {
  id: string;
  name: string;
  nameBn: string;
  slug: string;
  description: string;
  imageUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
}

export interface ProductImageItem {
  id: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
}

export interface CatalogProduct {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryNameBn: string;
  categorySlug: string;
  name: string;
  nameBn: string;
  slug: string;
  shortDescription: string;
  description: string;
  regularPricePoisha: number;
  discountPricePoisha: number | null;
  stockQuantity: number;
  sku: string;
  unitLabel: string;
  weightOrSize: string;
  originLocation: string;
  ingredients?: string | null;
  shelfLife?: string | null;
  expiryInformation?: string | null;
  storageInstructions?: string | null;
  isFeatured: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isActive: boolean;
  createdAt: string;
  images: ProductImageItem[];
}

export interface CatalogQueryParams {
  search?: string;
  categorySlug?: string;
  minPriceBdt?: number;
  maxPriceBdt?: number;
  sort?: CatalogSortOption;
  page?: number;
  pageSize?: number;
}

export interface PaginatedProductsResult {
  items: CatalogProduct[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

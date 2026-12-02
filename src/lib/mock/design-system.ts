import type { CategoryCardItem } from "@/components/products/category-card";
import type { ProductCardItem } from "@/components/products/product-card";

/**
 * TEMPORARY DEMO DATA FOR PHASE 1 DESIGN SYSTEM SHOWCASE ONLY.
 * Strictly isolated from production Supabase services.
 */
export const SHOWCASE_CATEGORIES: CategoryCardItem[] = [
  {
    id: "cat-1",
    name: "Traditional Food",
    nameBn: "ঐতিহ্যবাহী খাবার",
    slug: "traditional-food",
    description: "Date molasses, hand-churned ghee, and heritage regional delicacies.",
    productCount: 18,
  },
  {
    id: "cat-2",
    name: "Agricultural Products",
    nameBn: "কৃষি পণ্য",
    slug: "agricultural-products",
    description: "Aromatic Dinajpur rice, mustard oil, and sun-dried spices from local farms.",
    productCount: 24,
  },
  {
    id: "cat-3",
    name: "Organic Products",
    nameBn: "অর্গানিক পণ্য",
    slug: "organic-products",
    description: "Sundarbans raw honey, black seed oil, and chemical-free harvests.",
    productCount: 14,
  },
  {
    id: "cat-4",
    name: "Handicrafts",
    nameBn: "হস্তশিল্প",
    slug: "handicrafts",
    description: "Nakshi kantha, bamboo kitchenware, and clay craft by rural artisans.",
    productCount: 11,
  },
];

export const SHOWCASE_PRODUCTS: ProductCardItem[] = [
  {
    id: "prod-1",
    name: "Sundarbans Raw Khalisha Honey",
    nameBn: "সুন্দরবনের খলিশা ফুলের খাঁটি মধু",
    slug: "sundarbans-raw-khalisha-honey",
    categoryName: "Organic Products",
    originLocation: "Satkhira",
    unitLabel: "jar",
    weightOrSize: "500g Glass Jar",
    regularPricePoisha: 95000,
    discountPricePoisha: 82000,
    stockQuantity: 16,
    imageUrl: "/images/demo/prod-khalisha-honey.svg",
    isFeatured: true,
  },
  {
    id: "prod-2",
    name: "Jashore Khejur Patali Gur",
    nameBn: "যশোরের খাঁটি খেজুরের পাটালি গুড়",
    slug: "jashore-khejur-patali-gur",
    categoryName: "Traditional Food",
    originLocation: "Jashore",
    unitLabel: "kg",
    weightOrSize: "1 kg Box",
    regularPricePoisha: 52000,
    discountPricePoisha: null,
    stockQuantity: 4,
    imageUrl: "/images/demo/prod-patali-gur.svg",
    isFeatured: false,
  },
  {
    id: "prod-3",
    name: "Cold-Pressed Black Mustard Oil",
    nameBn: "ঘানি ভাঙা খাঁটি সরিষার তেল",
    slug: "cold-pressed-black-mustard-oil",
    categoryName: "Agricultural Products",
    originLocation: "Pabna",
    unitLabel: "litre",
    weightOrSize: "1 Litre Bottle",
    regularPricePoisha: 42000,
    discountPricePoisha: 38000,
    stockQuantity: 28,
    imageUrl: "/images/demo/prod-mustard-oil.svg",
    isFeatured: true,
  },
  {
    id: "prod-4",
    name: "Handwoven Shital Pati Mat",
    nameBn: "সিলেটের ঐতিহ্যবাহী শীতল পাটি",
    slug: "handwoven-shital-pati-mat",
    categoryName: "Handicrafts",
    originLocation: "Sylhet",
    unitLabel: "piece",
    weightOrSize: "5 ft × 7 ft",
    regularPricePoisha: 245000,
    discountPricePoisha: null,
    stockQuantity: 0,
    imageUrl: "/images/demo/prod-shital-pati.svg",
    isFeatured: false,
  },
];

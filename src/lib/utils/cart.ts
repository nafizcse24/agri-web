import type { ProductCardItem } from "@/components/products/product-card";
import type { CartItem } from "@/types/cart";

/**
 * Converts a ProductCardItem into a CartItem payload (quantity added separately).
 */
export function toCartPayload(
  product: ProductCardItem,
): Omit<CartItem, "quantity"> {
  const unitPricePoisha =
    typeof product.discountPricePoisha === "number" &&
    product.discountPricePoisha < product.regularPricePoisha
      ? product.discountPricePoisha
      : product.regularPricePoisha;

  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    nameBn: product.nameBn ?? product.name,
    imageUrl: product.imageUrl ?? null,
    unitLabel: product.unitLabel,
    weightOrSize: product.weightOrSize ?? product.unitLabel,
    unitPricePoisha,
    regularPricePoisha: product.regularPricePoisha,
    maxStock: product.stockQuantity,
  };
}

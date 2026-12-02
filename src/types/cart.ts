export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  nameBn: string;
  imageUrl: string | null;
  unitLabel: string;
  weightOrSize: string;
  unitPricePoisha: number;
  regularPricePoisha: number;
  quantity: number;
  maxStock: number;
}

export interface CartValidationAdjustment {
  productId: string;
  message: string;
}

export interface StoreDeliveryConfig {
  defaultDeliveryChargePoisha: number;
  insideDhakaDeliveryChargePoisha: number;
  outsideDhakaDeliveryChargePoisha: number;
  freeDeliveryThresholdPoisha: number | null;
}

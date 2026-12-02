import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdminAction } from "@/lib/supabase/auth";

export interface AdminDashboardMetrics {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenuePoisha: number;
  lowStockProducts: Array<{
    id: string;
    name: string;
    nameBn: string;
    slug: string;
    stockQuantity: number;
    regularPricePoisha: number;
  }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    grandTotalPoisha: number;
    orderStatus: string;
    createdAt: string;
  }>;
  monthlySales: Array<{
    label: string;
    revenuePoisha: number;
    ordersCount: number;
  }>;
}

export interface AdminProductRow {
  id: string;
  categoryId: string | null;
  categoryName: string;
  categoryNameBn: string;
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
  ingredients: string;
  shelfLife: string;
  expiryInformation: string;
  storageInstructions: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  createdAt: string;
  images: Array<{
    id: string;
    imageUrl: string;
    altText: string;
    sortOrder: number;
  }>;
}

export interface AdminCategoryRow {
  id: string;
  name: string;
  nameBn: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
  createdAt: string;
}

export interface AdminCustomerSummary {
  phone: string;
  name: string;
  latestLocation: string;
  totalOrders: number;
  totalSpentPoisha: number;
  lastOrderDate: string;
  orders: Array<{
    id: string;
    orderNumber: string;
    grandTotalPoisha: number;
    orderStatus: string;
    createdAt: string;
  }>;
}

export interface AdminStoreSettings {
  id: string;
  storeName: string;
  storeNameBn: string;
  logoUrl: string | null;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  address: string;
  defaultDeliveryChargePoisha: number;
  insideDhakaDeliveryChargePoisha: number | null;
  outsideDhakaDeliveryChargePoisha: number | null;
  freeDeliveryThresholdPoisha: number | null;
}

/**
 * Fetches dashboard KPIs, low-stock alerts, recent orders, and 6-month sales summary.
 */
export async function getAdminDashboardMetrics(): Promise<AdminDashboardMetrics> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  const [productsRes, ordersRes] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, name_bn, slug, stock_quantity, regular_price_poisha, is_active")
      .order("stock_quantity", { ascending: true }),
    supabase
      .from("orders")
      .select("id, order_number, customer_name, customer_phone, grand_total_poisha, order_status, created_at")
      .order("created_at", { ascending: false }),
  ]);

  if (productsRes.error) {
    throw new Error(`Failed to fetch product metrics: ${productsRes.error.message}`);
  }
  if (ordersRes.error) {
    throw new Error(`Failed to fetch order metrics: ${ordersRes.error.message}`);
  }

  const products = productsRes.data ?? [];
  const orders = ordersRes.data ?? [];

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.is_active).length;
  const lowStockProducts = products
    .filter((p) => p.is_active && p.stock_quantity <= 5)
    .slice(0, 8)
    .map((p) => ({
      id: p.id,
      name: p.name,
      nameBn: p.name_bn,
      slug: p.slug,
      stockQuantity: p.stock_quantity,
      regularPricePoisha: p.regular_price_poisha,
    }));

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.order_status === "pending").length;
  const deliveredOrders = orders.filter((o) => o.order_status === "delivered").length;

  const validOrders = orders.filter(
    (o) => o.order_status !== "cancelled" && o.order_status !== "returned",
  );
  const totalRevenuePoisha = validOrders.reduce(
    (sum, o) => sum + o.grand_total_poisha,
    0,
  );

  // Build simple monthly buckets from existing orders (last 6 distinct YYYY-MM buckets)
  const monthMap = new Map<string, { revenuePoisha: number; ordersCount: number }>();
  for (const order of validOrders) {
    const monthKey = order.created_at.slice(0, 7); // YYYY-MM
    const current = monthMap.get(monthKey) ?? { revenuePoisha: 0, ordersCount: 0 };
    current.revenuePoisha += order.grand_total_poisha;
    current.ordersCount += 1;
    monthMap.set(monthKey, current);
  }

  const monthlySales = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([label, stats]) => ({
      label,
      revenuePoisha: stats.revenuePoisha,
      ordersCount: stats.ordersCount,
    }));

  const recentOrders = orders.slice(0, 6).map((o) => ({
    id: o.id,
    orderNumber: o.order_number,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    grandTotalPoisha: o.grand_total_poisha,
    orderStatus: o.order_status,
    createdAt: o.created_at,
  }));

  return {
    totalProducts,
    activeProducts,
    totalOrders,
    pendingOrders,
    deliveredOrders,
    totalRevenuePoisha,
    lowStockProducts,
    recentOrders,
    monthlySales,
  };
}

/**
 * Fetches all products (including inactive/archived) for admin inventory management.
 */
export async function getAdminProducts(search = ""): Promise<AdminProductRow[]> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("products")
    .select(
      `
      id, category_id, name, name_bn, slug, short_description, description,
      regular_price_poisha, discount_price_poisha, stock_quantity, sku,
      unit_label, weight_or_size, origin_location, ingredients, shelf_life,
      expiry_information, storage_instructions, is_featured, is_best_seller,
      is_active, created_at,
      categories ( name, name_bn ),
      product_images ( id, image_url, alt_text, sort_order )
    `,
    )
    .order("created_at", { ascending: false });

  const safe = search.replace(/[%_,()]/g, " ").trim();
  if (safe) {
    query = query.or(
      `name.ilike.%${safe}%,name_bn.ilike.%${safe}%,sku.ilike.%${safe}%,origin_location.ilike.%${safe}%`,
    );
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch admin products: ${error.message}`);
  }

  type JoinedRow = {
    id: string;
    category_id: string | null;
    name: string;
    name_bn: string;
    slug: string;
    short_description: string | null;
    description: string | null;
    regular_price_poisha: number;
    discount_price_poisha: number | null;
    stock_quantity: number;
    sku: string | null;
    unit_label: string;
    weight_or_size: string | null;
    origin_location: string | null;
    ingredients: string | null;
    shelf_life: string | null;
    expiry_information: string | null;
    storage_instructions: string | null;
    is_featured: boolean;
    is_best_seller: boolean;
    is_active: boolean;
    created_at: string;
    categories: { name: string; name_bn: string } | null;
    product_images: Array<{
      id: string;
      image_url: string;
      alt_text: string | null;
      sort_order: number;
    }>;
  };

  return ((data ?? []) as unknown as JoinedRow[]).map((row) => ({
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? "Uncategorized",
    categoryNameBn: row.categories?.name_bn ?? "ক্যাটাগরিহীন",
    name: row.name,
    nameBn: row.name_bn,
    slug: row.slug,
    shortDescription: row.short_description ?? "",
    description: row.description ?? "",
    regularPricePoisha: row.regular_price_poisha,
    discountPricePoisha: row.discount_price_poisha,
    stockQuantity: row.stock_quantity,
    sku: row.sku ?? "",
    unitLabel: row.unit_label,
    weightOrSize: row.weight_or_size ?? "",
    originLocation: row.origin_location ?? "",
    ingredients: row.ingredients ?? "",
    shelfLife: row.shelf_life ?? "",
    expiryInformation: row.expiry_information ?? "",
    storageInstructions: row.storage_instructions ?? "",
    isFeatured: row.is_featured,
    isBestSeller: row.is_best_seller,
    isActive: row.is_active,
    createdAt: row.created_at,
    images: [...(row.product_images ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img) => ({
        id: img.id,
        imageUrl: img.image_url,
        altText: img.alt_text ?? row.name,
        sortOrder: img.sort_order,
      })),
  }));
}

/**
 * Fetches a single product by UUID for editing.
 */
export async function getAdminProductById(
  id: string,
): Promise<AdminProductRow | null> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      id, category_id, name, name_bn, slug, short_description, description,
      regular_price_poisha, discount_price_poisha, stock_quantity, sku,
      unit_label, weight_or_size, origin_location, ingredients, shelf_life,
      expiry_information, storage_instructions, is_featured, is_best_seller,
      is_active, created_at,
      categories ( name, name_bn ),
      product_images ( id, image_url, alt_text, sort_order )
    `,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch product: ${error.message}`);
  }
  if (!data) return null;

  const row = data as unknown as {
    id: string;
    category_id: string | null;
    name: string;
    name_bn: string;
    slug: string;
    short_description: string | null;
    description: string | null;
    regular_price_poisha: number;
    discount_price_poisha: number | null;
    stock_quantity: number;
    sku: string | null;
    unit_label: string;
    weight_or_size: string | null;
    origin_location: string | null;
    ingredients: string | null;
    shelf_life: string | null;
    expiry_information: string | null;
    storage_instructions: string | null;
    is_featured: boolean;
    is_best_seller: boolean;
    is_active: boolean;
    created_at: string;
    categories: { name: string; name_bn: string } | null;
    product_images: Array<{
      id: string;
      image_url: string;
      alt_text: string | null;
      sort_order: number;
    }>;
  };

  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? "Uncategorized",
    categoryNameBn: row.categories?.name_bn ?? "ক্যাটাগরিহীন",
    name: row.name,
    nameBn: row.name_bn,
    slug: row.slug,
    shortDescription: row.short_description ?? "",
    description: row.description ?? "",
    regularPricePoisha: row.regular_price_poisha,
    discountPricePoisha: row.discount_price_poisha,
    stockQuantity: row.stock_quantity,
    sku: row.sku ?? "",
    unitLabel: row.unit_label,
    weightOrSize: row.weight_or_size ?? "",
    originLocation: row.origin_location ?? "",
    ingredients: row.ingredients ?? "",
    shelfLife: row.shelf_life ?? "",
    expiryInformation: row.expiry_information ?? "",
    storageInstructions: row.storage_instructions ?? "",
    isFeatured: row.is_featured,
    isBestSeller: row.is_best_seller,
    isActive: row.is_active,
    createdAt: row.created_at,
    images: [...(row.product_images ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img) => ({
        id: img.id,
        imageUrl: img.image_url,
        altText: img.alt_text ?? row.name,
        sortOrder: img.sort_order,
      })),
  };
}

/**
 * Fetches all categories (active & inactive) with product counts for admin management.
 */
export async function getAdminCategories(): Promise<AdminCategoryRow[]> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  const [{ data: categories, error }, { data: products }] = await Promise.all([
    supabase
      .from("categories")
      .select(
        "id, name, name_bn, slug, description, image_url, sort_order, is_active, created_at",
      )
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase.from("products").select("category_id"),
  ]);

  if (error) {
    throw new Error(`Failed to fetch categories: ${error.message}`);
  }

  const countMap = new Map<string, number>();
  for (const p of products ?? []) {
    if (p.category_id) {
      countMap.set(p.category_id, (countMap.get(p.category_id) ?? 0) + 1);
    }
  }

  return (categories ?? []).map((cat) => ({
    id: cat.id,
    name: cat.name,
    nameBn: cat.name_bn,
    slug: cat.slug,
    description: cat.description ?? "",
    imageUrl: cat.image_url,
    sortOrder: cat.sort_order,
    isActive: cat.is_active,
    productCount: countMap.get(cat.id) ?? 0,
    createdAt: cat.created_at,
  }));
}

/**
 * Aggregates customer directory from orders (admin-only).
 */
export async function getAdminCustomers(
  search = "",
): Promise<AdminCustomerSummary[]> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_phone, division, district, upazila, grand_total_poisha, order_status, created_at",
    )
    .order("created_at", { ascending: false });

  const safe = search.replace(/[%_,()]/g, " ").trim();
  if (safe) {
    query = query.or(
      `customer_name.ilike.%${safe}%,customer_phone.ilike.%${safe}%`,
    );
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch customer directory: ${error.message}`);
  }

  const byPhone = new Map<string, AdminCustomerSummary>();

  for (const row of data ?? []) {
    const existing = byPhone.get(row.customer_phone);
    const isCountable =
      row.order_status !== "cancelled" && row.order_status !== "returned";

    if (!existing) {
      byPhone.set(row.customer_phone, {
        phone: row.customer_phone,
        name: row.customer_name,
        latestLocation: `${row.upazila}, ${row.district}`,
        totalOrders: 1,
        totalSpentPoisha: isCountable ? row.grand_total_poisha : 0,
        lastOrderDate: row.created_at,
        orders: [
          {
            id: row.id,
            orderNumber: row.order_number,
            grandTotalPoisha: row.grand_total_poisha,
            orderStatus: row.order_status,
            createdAt: row.created_at,
          },
        ],
      });
    } else {
      existing.totalOrders += 1;
      if (isCountable) {
        existing.totalSpentPoisha += row.grand_total_poisha;
      }
      existing.orders.push({
        id: row.id,
        orderNumber: row.order_number,
        grandTotalPoisha: row.grand_total_poisha,
        orderStatus: row.order_status,
        createdAt: row.created_at,
      });
    }
  }

  return Array.from(byPhone.values());
}

/**
 * Fetches current store and delivery settings (or sensible defaults if row not yet created).
 */
export async function getAdminStoreSettings(): Promise<AdminStoreSettings> {
  await requireAdminAction();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load store settings: ${error.message}`);
  }

  return {
    id: data?.id ?? "",
    storeName: data?.store_name ?? "Shikor (শিকড়)",
    storeNameBn: data?.store_name_bn ?? "শিকড়",
    logoUrl: data?.logo_url ?? null,
    contactPhone: data?.contact_phone ?? "",
    contactEmail: data?.contact_email ?? "",
    whatsappNumber: data?.whatsapp_number ?? "",
    facebookUrl: data?.facebook_url ?? "",
    instagramUrl: data?.instagram_url ?? "",
    address: data?.address ?? "",
    defaultDeliveryChargePoisha: data?.default_delivery_charge_poisha ?? 13000,
    insideDhakaDeliveryChargePoisha:
      data?.inside_dhaka_delivery_charge_poisha ?? 7000,
    outsideDhakaDeliveryChargePoisha:
      data?.outside_dhaka_delivery_charge_poisha ?? 13000,
    freeDeliveryThresholdPoisha: data?.free_delivery_threshold_poisha ?? null,
  };
}

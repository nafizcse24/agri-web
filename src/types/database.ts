/**
 * Supabase Database Type Definitions (Aligned with Phase 4 SQL Migrations)
 *
 * You can also regenerate this file from your live project via:
 *   npx supabase gen types typescript --project-id <project-id> > src/types/database.ts
 *
 * Monetary values are stored as integers in poisha (1 BDT = 100 poisha).
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "admin" | "customer";
export type PaymentMethod = "cod";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";
export type DiscountType = "percentage" | "fixed";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          phone?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          phone?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          name_bn: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          name_bn: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          name_bn?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          category_id: string | null;
          name: string;
          name_bn: string;
          slug: string;
          short_description: string | null;
          description: string | null;
          regular_price_poisha: number;
          discount_price_poisha: number | null;
          effective_price_poisha: number;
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
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          name: string;
          name_bn: string;
          slug: string;
          short_description?: string | null;
          description?: string | null;
          regular_price_poisha: number;
          discount_price_poisha?: number | null;
          stock_quantity?: number;
          sku?: string | null;
          unit_label?: string;
          weight_or_size?: string | null;
          origin_location?: string | null;
          ingredients?: string | null;
          shelf_life?: string | null;
          expiry_information?: string | null;
          storage_instructions?: string | null;
          is_featured?: boolean;
          is_best_seller?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string | null;
          name?: string;
          name_bn?: string;
          slug?: string;
          short_description?: string | null;
          description?: string | null;
          regular_price_poisha?: number;
          discount_price_poisha?: number | null;
          stock_quantity?: number;
          sku?: string | null;
          unit_label?: string;
          weight_or_size?: string | null;
          origin_location?: string | null;
          ingredients?: string | null;
          shelf_life?: string | null;
          expiry_information?: string | null;
          storage_instructions?: string | null;
          is_featured?: boolean;
          is_best_seller?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          image_url: string;
          alt_text: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          image_url: string;
          alt_text?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          image_url?: string;
          alt_text?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string | null;
          recipient_name: string;
          phone: string;
          division: string;
          district: string;
          upazila: string;
          full_address: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          recipient_name: string;
          phone: string;
          division: string;
          district: string;
          upazila: string;
          full_address: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          recipient_name?: string;
          phone?: string;
          division?: string;
          district?: string;
          upazila?: string;
          full_address?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          customer_name: string;
          customer_phone: string;
          division: string;
          district: string;
          upazila: string;
          delivery_address: string;
          customer_note: string | null;
          subtotal_poisha: number;
          discount_total_poisha: number;
          delivery_charge_poisha: number;
          grand_total_poisha: number;
          payment_method: PaymentMethod;
          payment_status: PaymentStatus;
          order_status: OrderStatus;
          courier_name: string | null;
          consignment_id: string | null;
          tracking_url: string | null;
          shipped_at: string | null;
          delivered_at: string | null;
          admin_note: string | null;
          courier_notes: string | null;
          stock_restored: boolean;
          idempotency_key: string | null;
          confirmation_token: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          user_id?: string | null;
          customer_name: string;
          customer_phone: string;
          division: string;
          district: string;
          upazila: string;
          delivery_address: string;
          customer_note?: string | null;
          subtotal_poisha: number;
          discount_total_poisha?: number;
          delivery_charge_poisha: number;
          grand_total_poisha: number;
          payment_method?: PaymentMethod;
          payment_status?: PaymentStatus;
          order_status?: OrderStatus;
          courier_name?: string | null;
          consignment_id?: string | null;
          tracking_url?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          admin_note?: string | null;
          courier_notes?: string | null;
          stock_restored?: boolean;
          idempotency_key?: string | null;
          confirmation_token?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          user_id?: string | null;
          customer_name?: string;
          customer_phone?: string;
          division?: string;
          district?: string;
          upazila?: string;
          delivery_address?: string;
          customer_note?: string | null;
          subtotal_poisha?: number;
          discount_total_poisha?: number;
          delivery_charge_poisha?: number;
          grand_total_poisha?: number;
          payment_method?: PaymentMethod;
          payment_status?: PaymentStatus;
          order_status?: OrderStatus;
          courier_name?: string | null;
          consignment_id?: string | null;
          tracking_url?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          admin_note?: string | null;
          courier_notes?: string | null;
          stock_restored?: boolean;
          idempotency_key?: string | null;
          confirmation_token?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name_snapshot: string;
          product_slug_snapshot: string | null;
          unit_price_snapshot_poisha: number;
          quantity: number;
          line_total_poisha: number;
          unit_label_snapshot: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_name_snapshot: string;
          product_slug_snapshot?: string | null;
          unit_price_snapshot_poisha: number;
          quantity: number;
          line_total_poisha: number;
          unit_label_snapshot: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string | null;
          product_name_snapshot?: string;
          product_slug_snapshot?: string | null;
          unit_price_snapshot_poisha?: number;
          quantity?: number;
          line_total_poisha?: number;
          unit_label_snapshot?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          discount_type: DiscountType;
          discount_value: number;
          minimum_order_amount_poisha: number;
          maximum_discount_poisha: number | null;
          usage_limit: number | null;
          used_count: number;
          starts_at: string | null;
          expires_at: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          discount_type: DiscountType;
          discount_value: number;
          minimum_order_amount_poisha?: number;
          maximum_discount_poisha?: number | null;
          usage_limit?: number | null;
          used_count?: number;
          starts_at?: string | null;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          discount_type?: DiscountType;
          discount_value?: number;
          minimum_order_amount_poisha?: number;
          maximum_discount_poisha?: number | null;
          usage_limit?: number | null;
          used_count?: number;
          starts_at?: string | null;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      order_status_history: {
        Row: {
          id: string;
          order_id: string;
          from_status: string | null;
          to_status: string;
          changed_by: string | null;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          from_status?: string | null;
          to_status: string;
          changed_by?: string | null;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          from_status?: string | null;
          to_status?: string;
          changed_by?: string | null;
          note?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      contact_messages: {
        Row: {
          id: string;
          name: string;
          phone: string;
          email: string | null;
          subject: string;
          message: string;
          status: "new" | "replied" | "archived";
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          email?: string | null;
          subject: string;
          message: string;
          status?: "new" | "replied" | "archived";
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string;
          email?: string | null;
          subject?: string;
          message?: string;
          status?: "new" | "replied" | "archived";
          created_at?: string;
        };
        Relationships: [];
      };
      store_settings: {
        Row: {
          id: string;
          store_name: string;
          store_name_bn: string;
          logo_url: string | null;
          contact_phone: string | null;
          contact_email: string | null;
          whatsapp_number: string | null;
          facebook_url: string | null;
          instagram_url: string | null;
          address: string | null;
          default_delivery_charge_poisha: number;
          inside_dhaka_delivery_charge_poisha: number | null;
          outside_dhaka_delivery_charge_poisha: number | null;
          free_delivery_threshold_poisha: number | null;
          announcement_text: string | null;
          homepage_offer: Json | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_name?: string;
          store_name_bn?: string;
          logo_url?: string | null;
          contact_phone?: string | null;
          contact_email?: string | null;
          whatsapp_number?: string | null;
          facebook_url?: string | null;
          instagram_url?: string | null;
          address?: string | null;
          default_delivery_charge_poisha?: number;
          inside_dhaka_delivery_charge_poisha?: number | null;
          outside_dhaka_delivery_charge_poisha?: number | null;
          free_delivery_threshold_poisha?: number | null;
          announcement_text?: string | null;
          homepage_offer?: Json | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_name?: string;
          store_name_bn?: string;
          logo_url?: string | null;
          contact_phone?: string | null;
          contact_email?: string | null;
          whatsapp_number?: string | null;
          facebook_url?: string | null;
          instagram_url?: string | null;
          address?: string | null;
          default_delivery_charge_poisha?: number;
          inside_dhaka_delivery_charge_poisha?: number | null;
          outside_dhaka_delivery_charge_poisha?: number | null;
          free_delivery_threshold_poisha?: number | null;
          announcement_text?: string | null;
          homepage_offer?: Json | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      place_cod_order: {
        Args: {
          p_idempotency_key: string;
          p_customer_name: string;
          p_customer_phone: string;
          p_division: string;
          p_district: string;
          p_upazila: string;
          p_delivery_address: string;
          p_customer_note?: string | null;
          p_coupon_code?: string | null;
          p_items: Json;
          p_user_id?: string | null;
        };
        Returns: Array<{
          order_id: string;
          order_number: string;
          confirmation_token: string;
          subtotal_poisha: number;
          discount_total_poisha: number;
          delivery_charge_poisha: number;
          grand_total_poisha: number;
        }>;
      };
      admin_update_order: {
        Args: {
          p_order_id: string;
          p_order_status: string;
          p_payment_status: string;
          p_courier_name?: string | null;
          p_consignment_id?: string | null;
          p_tracking_url?: string | null;
          p_shipped_at?: string | null;
          p_delivery_charge_poisha?: number | null;
          p_courier_notes?: string | null;
          p_admin_note?: string | null;
          p_status_note?: string | null;
        };
        Returns: Database["public"]["Tables"]["orders"]["Row"];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

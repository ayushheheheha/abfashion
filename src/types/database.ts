/**
 * ABFASHION — PostgreSQL Database TypeScript Definitions
 * Corresponding directly to Supabase schema in supabase/migrations/20260825000001_initial_schema.sql
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type StockStatusType = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
export type EnquiryStatusType = "new" | "contacted" | "in_discussion" | "closed";
export type AdminRoleType = "admin" | "super_admin";

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          id: string;
          email: string;
          role: AdminRoleType;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          role?: AdminRoleType;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          role?: AdminRoleType;
          created_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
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
          name: string;
          slug: string;
          description: string;
          price: number;
          compare_at_price: number | null;
          category_id: string;
          subcategory: string | null;
          colour: string | null;
          fabric: string | null;
          pattern: string | null;
          featured: boolean;
          new_arrival: boolean;
          published: boolean;
          stock_status: StockStatusType;
          wash_care: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description: string;
          price: number;
          compare_at_price?: number | null;
          category_id: string;
          subcategory?: string | null;
          colour?: string | null;
          fabric?: string | null;
          pattern?: string | null;
          featured?: boolean;
          new_arrival?: boolean;
          published?: boolean;
          stock_status?: StockStatusType;
          wash_care?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string;
          price?: number;
          compare_at_price?: number | null;
          category_id?: string;
          subcategory?: string | null;
          colour?: string | null;
          fabric?: string | null;
          pattern?: string | null;
          featured?: boolean;
          new_arrival?: boolean;
          published?: boolean;
          stock_status?: StockStatusType;
          wash_care?: string | null;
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
          }
        ];
      };

      product_variants: {
        Row: {
          id: string;
          product_id: string;
          size: string;
          stock_quantity: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          size: string;
          stock_quantity?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          size?: string;
          stock_quantity?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          }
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
          }
        ];
      };

      enquiries: {
        Row: {
          id: string;
          customer_name: string;
          phone: string;
          whatsapp: string | null;
          customer_email: string | null;
          message: string;
          status: EnquiryStatusType;
          ceremony_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          customer_name: string;
          phone: string;
          whatsapp?: string | null;
          customer_email?: string | null;
          message: string;
          status?: EnquiryStatusType;
          ceremony_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          customer_name?: string;
          phone?: string;
          whatsapp?: string | null;
          customer_email?: string | null;
          message?: string;
          status?: EnquiryStatusType;
          ceremony_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      enquiry_items: {
        Row: {
          id: string;
          enquiry_id: string;
          product_id: string | null;
          product_name_snapshot: string;
          selected_size: string;
          quantity: number;
          price_snapshot: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          enquiry_id: string;
          product_id?: string | null;
          product_name_snapshot: string;
          selected_size: string;
          quantity?: number;
          price_snapshot: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          enquiry_id?: string;
          product_id?: string | null;
          product_name_snapshot?: string;
          selected_size?: string;
          quantity?: number;
          price_snapshot?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enquiry_items_enquiry_id_fkey";
            columns: ["enquiry_id"];
            isOneToOne: false;
            referencedRelation: "enquiries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enquiry_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}

// Convenient Model Aliases
export type DbCategory = Database["public"]["Tables"]["categories"]["Row"];
export type DbCategoryInsert = Database["public"]["Tables"]["categories"]["Insert"];
export type DbCategoryUpdate = Database["public"]["Tables"]["categories"]["Update"];

export type DbProduct = Database["public"]["Tables"]["products"]["Row"];
export type DbProductInsert = Database["public"]["Tables"]["products"]["Insert"];
export type DbProductUpdate = Database["public"]["Tables"]["products"]["Update"];

export type DbProductVariant = Database["public"]["Tables"]["product_variants"]["Row"];
export type DbProductVariantInsert = Database["public"]["Tables"]["product_variants"]["Insert"];

export type DbProductImage = Database["public"]["Tables"]["product_images"]["Row"];
export type DbProductImageInsert = Database["public"]["Tables"]["product_images"]["Insert"];

export type DbEnquiry = Database["public"]["Tables"]["enquiries"]["Row"];
export type DbEnquiryInsert = Database["public"]["Tables"]["enquiries"]["Insert"];
export type DbEnquiryUpdate = Database["public"]["Tables"]["enquiries"]["Update"];

export type DbEnquiryItem = Database["public"]["Tables"]["enquiry_items"]["Row"];
export type DbEnquiryItemInsert = Database["public"]["Tables"]["enquiry_items"]["Insert"];

// Composite Model Types for Rich Queries
export interface DbProductWithRelations extends DbProduct {
  category: DbCategory;
  images: DbProductImage[];
  variants: DbProductVariant[];
}

export interface DbEnquiryWithItems extends DbEnquiry {
  items: DbEnquiryItem[];
}

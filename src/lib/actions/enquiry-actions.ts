"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/lib/auth/admin-auth";
import { EnquiryStatusType } from "@/types/database";
import { sendAdminEnquiryNotification } from "@/lib/email/email-service";
import { sanitizeErrorMessage, safeLog } from "@/lib/utils/error-handler";

export interface EnquiryItemInput {
  productId?: string;
  selectedSize?: string;
  quantity?: number;
}

export interface CustomerEnquiryInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  message?: string;
  ceremonyDate?: string;
  source?: "PRODUCT" | "CART" | "CONTACT";
  items?: EnquiryItemInput[];
}

export interface AdminEnquiryQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

/**
 * Customer Action: Create new Enquiry with authoritative server-side pricing & name snapshots
 * and automatic transactional email notification to atelier managers.
 */
export async function createCustomerEnquiryAction(input: CustomerEnquiryInput) {
  try {
    const trimmedName = input.customerName?.trim();
    const trimmedPhone = input.customerPhone?.trim();

    if (!trimmedName || trimmedName.length < 2) {
      throw new Error("Please provide your full name (minimum 2 characters).");
    }

    if (!trimmedPhone || !isValidPhone(trimmedPhone)) {
      throw new Error("Please provide a valid phone or WhatsApp number (at least 10 digits).");
    }

    const supabase = createServerSupabaseClient();

    // 1. Resolve product snapshots server-side (preventing price tampering)
    const itemsToInsert: Array<{
      product_id: string | null;
      product_name_snapshot: string;
      price_snapshot: number;
      selected_size: string;
      quantity: number;
    }> = [];

    if (input.items && input.items.length > 0) {
      const productIds = input.items
        .map((item) => item.productId)
        .filter((id): id is string => Boolean(id));

      let productsMap: Record<string, { name: string; price: number }> = {};

      if (productIds.length > 0) {
        const { data: dbProducts } = await supabase
          .from("products")
          .select("id, name, price")
          .in("id", productIds);

        if (dbProducts) {
          dbProducts.forEach((p) => {
            productsMap[p.id] = { name: p.name, price: p.price };
          });
        }
      }

      for (const item of input.items) {
        const dbProduct = item.productId ? productsMap[item.productId] : null;
        itemsToInsert.push({
          product_id: item.productId || null,
          product_name_snapshot: dbProduct ? dbProduct.name : "Custom Traditional Menswear",
          price_snapshot: dbProduct ? dbProduct.price : 0,
          selected_size: item.selectedSize || "M",
          quantity: Math.max(1, Number(item.quantity) || 1),
        });
      }
    }

    // 2. Insert parent enquiry matching database columns
    const { data: enquiry, error: enqError } = await supabase
      .from("enquiries")
      .insert({
        customer_name: trimmedName,
        phone: trimmedPhone,
        whatsapp: trimmedPhone,
        customer_email: input.customerEmail?.trim() || null,
        message: input.message?.trim() || "Atelier Enquiry & Styling Consultation",
        status: "new",
        ceremony_date: input.ceremonyDate ? input.ceremonyDate : null,
      })
      .select("id, created_at")
      .single();

    if (enqError || !enquiry) {
      console.error("[createCustomerEnquiryAction Error]:", enqError?.message);
      throw new Error(sanitizeErrorMessage(enqError));
    }

    // 3. Insert enquiry items if any
    if (itemsToInsert.length > 0) {
      const enquiryItemRecords = itemsToInsert.map((item) => ({
        enquiry_id: enquiry.id,
        product_id: item.product_id,
        product_name_snapshot: item.product_name_snapshot,
        price_snapshot: item.price_snapshot,
        selected_size: item.selected_size,
        quantity: item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from("enquiry_items")
        .insert(enquiryItemRecords);

      if (itemsError) {
        console.warn("[createCustomerEnquiryAction items error]:", itemsError.message);
      }
    }

    // 4. Trigger async transactional email notification (non-blocking)
    const emailItems = itemsToInsert.map((item) => ({
      productName: item.product_name_snapshot,
      selectedSize: item.selected_size,
      quantity: item.quantity,
      price: item.price_snapshot,
    }));

    sendAdminEnquiryNotification({
      enquiryId: enquiry.id,
      customerName: trimmedName,
      customerPhone: trimmedPhone,
      customerEmail: input.customerEmail?.trim() || null,
      message: input.message?.trim() || null,
      ceremonyDate: input.ceremonyDate || null,
      source: input.source || (itemsToInsert.length > 1 ? "CART" : "PRODUCT"),
      items: emailItems,
    }).catch((err) => {
      console.warn("[Async Email Notification Error]:", err?.message);
    });

    safeLog("Enquiry", `New customer enquiry created successfully (${enquiry.id})`);
    revalidatePath("/admin/enquiries");

    return {
      success: true,
      enquiryId: enquiry.id,
      message: "Thank you! Your enquiry has been received. ABFASHION will get in touch shortly.",
    };
  } catch (error: any) {
    throw new Error(sanitizeErrorMessage(error));
  }
}

/**
 * Admin Action: Fetch enquiries with item snapshots and counts (Authorized Admin Only)
 */
export async function getAdminEnquiriesAction(params?: AdminEnquiryQuery) {
  try {
    await requireAdminSession();

    const supabase = createServerSupabaseClient();
    const page = params?.page || 1;
    const limit = params?.limit || 50;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("enquiries")
      .select(
        `
        id,
        customer_name,
        phone,
        whatsapp,
        customer_email,
        message,
        status,
        ceremony_date,
        created_at,
        enquiry_items (
          id,
          product_id,
          product_name_snapshot,
          price_snapshot,
          selected_size,
          quantity,
          products (
            id,
            slug,
            product_images (
              image_url,
              sort_order
            )
          )
        )
      `,
        { count: "exact" }
      )
      .order("created_at", { ascending: false });

    // Filter by status
    if (params?.status && params.status !== "all") {
      const dbStatus = params.status.toLowerCase() as EnquiryStatusType;
      query = query.eq("status", dbStatus);
    }

    // Text search (customer name, phone, email, message)
    if (params?.search && params.search.trim()) {
      const term = `%${params.search.trim()}%`;
      query = query.or(
        `customer_name.ilike.${term},phone.ilike.${term},customer_email.ilike.${term},message.ilike.${term}`
      );
    }

    query = query.range(from, to);

    const { data, count, error } = await query;

    if (error || !data) {
      console.error("[getAdminEnquiriesAction Error]:", error?.message);
      return { enquiries: [], totalCount: 0 };
    }

    const formattedEnquiries = data.map((enq: any) => {
      const items = (enq.enquiry_items || []).map((item: any) => {
        const images = (item.products?.product_images || [])
          .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
          .map((img: any) => img.image_url);

        return {
          id: item.id,
          productId: item.product_id,
          productSlug: item.products?.slug,
          productName: item.product_name_snapshot,
          price: item.price_snapshot,
          selectedSize: item.selected_size || "M",
          quantity: item.quantity || 1,
          thumbnail: images[0] || "/images/placeholder.jpg",
        };
      });

      const totalValue = items.reduce(
        (sum: number, item: any) => sum + (item.price || 0) * (item.quantity || 1),
        0
      );

      const primaryItem = items[0];

      return {
        id: enq.id,
        customerName: enq.customer_name,
        customerPhone: enq.phone,
        customerEmail: enq.customer_email || "N/A",
        message: enq.message || "",
        ceremonyDate: enq.ceremony_date || null,
        source: items.length > 1 ? "CART" : items.length === 1 ? "PRODUCT" : "CONTACT",
        status: (enq.status || "new").toUpperCase(),
        createdAt: enq.created_at,
        items,
        totalValue,
        itemCount: items.length,
        productName: primaryItem ? primaryItem.productName : "Direct Atelier Consultation",
        productThumbnail: primaryItem?.thumbnail || "/images/placeholder.jpg",
        selectedSize: primaryItem?.selectedSize || "N/A",
        quantity: primaryItem?.quantity || 1,
      };
    });

    return {
      enquiries: formattedEnquiries,
      totalCount: count || 0,
    };
  } catch (error: any) {
    throw new Error(sanitizeErrorMessage(error));
  }
}

/**
 * Admin Action: Update enquiry status (Authorized Admin Only)
 */
export async function updateEnquiryStatusAction(
  id: string,
  newStatus: string
) {
  try {
    await requireAdminSession();

    const formattedStatus = newStatus.toLowerCase().replace(/\s+/g, "_") as EnquiryStatusType;
    const validStatuses: EnquiryStatusType[] = ["new", "contacted", "in_discussion", "closed"];

    if (!validStatuses.includes(formattedStatus)) {
      throw new Error(`Invalid enquiry status: ${newStatus}`);
    }

    const supabase = createServerSupabaseClient();
    const { error } = await supabase
      .from("enquiries")
      .update({
        status: formattedStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("[updateEnquiryStatusAction Error]:", error.message);
      throw new Error(sanitizeErrorMessage(error));
    }

    safeLog("Enquiry", `Enquiry status updated to ${formattedStatus} (${id})`);
    revalidatePath("/admin/enquiries");

    return { success: true, id, status: formattedStatus.toUpperCase() };
  } catch (error: any) {
    throw new Error(sanitizeErrorMessage(error));
  }
}

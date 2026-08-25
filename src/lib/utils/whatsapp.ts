import { ABFASHION_CONFIG } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

export interface WhatsAppOrderItem {
  productName: string;
  selectedSize: string;
  quantity: number;
  price: number;
}

/**
 * Generates an authoritative, clean WhatsApp order link free of technical database UUIDs
 */
export function generateWhatsAppOrderUrl(items: WhatsAppOrderItem[]): string {
  if (!items || items.length === 0) {
    return `https://wa.me/${ABFASHION_CONFIG.whatsappRaw}?text=${encodeURIComponent(
      "Namaste ABFASHION Atelier,\n\nI would like to enquire about your traditional menswear collections and fitting appointments.\n\nThank you."
    )}`;
  }

  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );

  const itemListText = items
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.productName}*\n   • Size: *${item.selectedSize}*\n   • Quantity: *${
          item.quantity
        }*\n   • Price: *${formatPrice(item.price)}*`
    )
    .join("\n\n");

  const message = `Namaste ABFASHION Atelier,\n\nI would like to place an order for the following traditional menswear outfits:\n\n${itemListText}\n\n*Total Estimated Value: ${formatPrice(
    subtotal
  )}*\n\nPlease confirm stock availability and advise on bespoke fitting and delivery timelines.\n\nThank you!`;

  return `https://wa.me/${ABFASHION_CONFIG.whatsappRaw}?text=${encodeURIComponent(message)}`;
}

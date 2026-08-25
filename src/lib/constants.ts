import { BUSINESS_CONFIG } from "@/lib/config/business";
import { CartItem } from "@/types/cart";

export const ABFASHION_CONFIG = {
  brandName: BUSINESS_CONFIG.brandName,
  tagline: BUSINESS_CONFIG.tagline,
  whatsapp: BUSINESS_CONFIG.whatsapp,
  whatsappRaw: BUSINESS_CONFIG.whatsappRaw,
  phone: BUSINESS_CONFIG.phone,
  email: BUSINESS_CONFIG.supportEmail,
  instagram: BUSINESS_CONFIG.instagram,
  instagramUrl: BUSINESS_CONFIG.instagramUrl,
  address: BUSINESS_CONFIG.address,
};

export const BRAND = {
  name: BUSINESS_CONFIG.brandName,
  tagline: BUSINESS_CONFIG.tagline,
  description: BUSINESS_CONFIG.description,
  supportEmail: BUSINESS_CONFIG.supportEmail,
  supportPhone: BUSINESS_CONFIG.phone,
  whatsAppNumber: BUSINESS_CONFIG.whatsapp,
  whatsAppLink: `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=Hello%20ABFASHION%2C%20I%20would%20like%20to%20inquire%20about%20traditional%20menswear%20and%20styling.`,
  instagramHandle: BUSINESS_CONFIG.instagram,
  instagramUrl: BUSINESS_CONFIG.instagramUrl,
  address: BUSINESS_CONFIG.address,
};

export function generateWhatsAppOrderUrl(cartItems: CartItem[]): string {
  if (!cartItems || cartItems.length === 0) {
    return `https://wa.me/${ABFASHION_CONFIG.whatsappRaw}?text=${encodeURIComponent(
      "Hello ABFASHION,\n\nI would like to enquire about your traditional menswear collection and styling services.\n\nThank you."
    )}`;
  }

  const itemsList = cartItems
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.product.name}\nSize: ${item.selectedSize}\nQuantity: ${item.quantity}\nPrice: ₹${item.product.price.toLocaleString(
          "en-IN"
        )}`
    )
    .join("\n\n");

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const message = `Hello ABFASHION,\n\nI am interested in the following outfits:\n\n${itemsList}\n\nTotal Estimate: ₹${subtotal.toLocaleString(
    "en-IN"
  )}\n\nPlease let me know about availability and the next steps.\n\nThank you.`;

  return `https://wa.me/${ABFASHION_CONFIG.whatsappRaw}?text=${encodeURIComponent(
    message
  )}`;
}

export function generateWhatsAppSingleProductUrl(
  productName: string,
  price: number,
  size?: string,
  colour?: string
): string {
  const details = [
    `Product: ${productName}`,
    `Price: ₹${price.toLocaleString("en-IN")}`,
    size ? `Size: ${size}` : null,
    colour ? `Colour: ${colour}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const message = `Hello ABFASHION,\n\nI am interested in ordering the following outfit:\n\n${details}\n\nPlease let me know about size availability and delivery timelines.\n\nThank you.`;

  return `https://wa.me/${ABFASHION_CONFIG.whatsappRaw}?text=${encodeURIComponent(
    message
  )}`;
}

export const ANNOUNCEMENTS = [
  "TRADITIONAL MENSWEAR • WEDDING • FESTIVE • OCCASION WEAR",
  "COMPLIMENTARY BESPOKE FITTING ON ALL WEDDING SHERWANIS",
  "DISCOVER THE ROYAL WEDDING EDIT '25 — NOW AVAILABLE",
];

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/shop" },
  {
    label: "Collections",
    href: "/collections",
    children: [
      { label: "All Collections", href: "/collections" },
      { label: "Royal Sherwanis", href: "/collections/sherwanis" },
      { label: "Kurta Sets", href: "/collections/kurta-sets" },
      { label: "Indo-Western", href: "/collections/indo-western" },
      { label: "Nehru Jackets", href: "/collections/nehru-jackets" },
    ],
  },
  { label: "Wedding Edit", href: "/collections/wedding", highlight: true },
];

export const OCCASIONS_DATA = [
  {
    name: "Wedding",
    subtitle: "Groom & Baraat Regal Ensembles",
    description: "Zardozi hand-embroidered sherwanis, silk safas, and heirloom couture.",
    image:
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=800&q=80",
    href: "/shop?occasion=Wedding",
  },
  {
    name: "Reception",
    subtitle: "Modern Evening Achkans & Tuxedos",
    description: "Midnight velvet bandhgalas and sharp European-cut Indo-Western suits.",
    image:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    href: "/shop?occasion=Reception",
  },
  {
    name: "Festive",
    subtitle: "Diwali, Eid & Family Pujas",
    description: "Chanderi slub silk kurtas and Banarasi brocade bundis with vibrant charm.",
    image:
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
    href: "/shop?occasion=Festive",
  },
  {
    name: "Celebration",
    subtitle: "Sangeet, Mehendi & Cocktails",
    description: "Mirror-work kurtas, asymmetric drapes, and lightweight layered jacket sets.",
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    href: "/shop?occasion=Sangeet",
  },
];

export const ATELIER_PROMISES = [
  {
    title: "100% Handcrafted",
    description: "Every ensemble is cut, stitched, and embroidered by master Indian artisans.",
    icon: "Sparkles",
  },
  {
    title: "Bespoke Fitting",
    description: "Personalized measurement consultation before finalizing your order.",
    icon: "ShieldCheck",
  },
  {
    title: "Direct WhatsApp Ordering",
    description: "Speak directly with our senior stylists for bridal party curation.",
    icon: "MessageSquare",
  },
];

export const FOOTER_SECTIONS = {
  shop: [
    { label: "Royal Sherwanis", href: "/collections/sherwanis" },
    { label: "Kurta Sets & Bundis", href: "/collections/kurta-sets" },
    { label: "Indo-Western Sets", href: "/collections/indo-western" },
    { label: "Silk Nehru Jackets", href: "/collections/nehru-jackets" },
    { label: "The Wedding Edit", href: "/collections/wedding" },
  ],
  service: [
    { label: "Custom Fit & Tailoring", href: "/contact" },
    { label: "Schedule Styling Appointment", href: "/contact" },
    { label: "Size & Measuring Guide", href: "/contact" },
    { label: "Contact Concierge", href: "/contact" },
  ],
  brand: [
    { label: "About ABFASHION", href: "/contact" },
    { label: "Artisan Craftsmanship", href: "/contact" },
    { label: "Heritage Atelier", href: "/contact" },
    { label: "Contact Us", href: "/contact" },
  ],
};

/**
 * ABFASHION — Centralized Business & Brand Configuration
 * Single source of truth for all contact details, brand metadata, and notification settings.
 */

export const BUSINESS_CONFIG = {
  // Brand Identity
  brandName: "ABFASHION",
  tagline: "Tradition, Made Yours.",
  heritageTagline: "Handcrafted Indian Menswear Atelier",
  description:
    "ABFASHION is an established men's traditional clothing brand dedicated to timeless Indian craft, bespoke tailoring, and modern festive elegance.",

  // Contact Channels
  whatsapp: "+91 98765 43210",
  whatsappRaw: "919876543210",
  phone: "+91 (0) 11 4982 3000",
  supportEmail: "care@abfashion.in",
  instagram: "@abfashion.official",
  instagramUrl: "https://instagram.com",
  address: "Heritage Flagship Atelier, 42 Mehrauli Heritage Road, New Delhi, India",

  // Business Notification & Email Settings (Server-side environment fallbacks)
  adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || "atelier@abfashion.in",
  emailFrom: process.env.EMAIL_FROM || "ABFASHION Atelier <notifications@abfashion.in>",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3005",
};

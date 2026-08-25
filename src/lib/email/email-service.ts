import { BUSINESS_CONFIG } from "@/lib/config/business";
import { formatPrice } from "@/lib/utils";

export interface EnquiryNotificationItem {
  productName: string;
  selectedSize: string;
  quantity: number;
  price: number;
}

export interface EnquiryNotificationPayload {
  enquiryId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  message?: string | null;
  ceremonyDate?: string | null;
  source: string;
  items?: EnquiryNotificationItem[];
}

/**
 * Builds a luxury responsive HTML email for ABFASHION Atelier lead notifications
 */
export function buildEnquiryEmailHtml(payload: EnquiryNotificationPayload): string {
  const {
    enquiryId,
    customerName,
    customerPhone,
    customerEmail,
    message,
    ceremonyDate,
    source,
    items = [],
  } = payload;

  const rawPhone = customerPhone.replace(/\D/g, "");
  const whatsAppDirectUrl = `https://wa.me/${rawPhone}`;
  const totalValue = items.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
    0
  );

  const itemsRows =
    items.length > 0
      ? items
          .map(
            (item) => `
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #EBE3D5; font-size: 13px; color: #2B2625;">
              <strong>${item.productName}</strong>
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #EBE3D5; font-size: 13px; color: #5B1E31; font-weight: bold; text-align: center;">
              ${item.selectedSize}
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #EBE3D5; font-size: 13px; color: #2B2625; text-align: center;">
              ${item.quantity}
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #EBE3D5; font-size: 13px; color: #2B2625; text-align: right; font-weight: 600;">
              ${formatPrice(item.price * item.quantity)}
            </td>
          </tr>
        `
          )
          .join("")
      : `
        <tr>
          <td colspan="4" style="padding: 16px; text-align: center; color: #7A726D; font-size: 13px;">
            Direct Atelier Styling Consultation Request (No specific product attached).
          </td>
        </tr>
      `;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Customer Enquiry — ABFASHION</title>
</head>
<body style="margin: 0; padding: 24px; background-color: #FAF7F0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #EBE3D5; box-shadow: 0 2px 4px rgba(0,0,0,0.03);">
    <!-- Header -->
    <tr>
      <td style="background-color: #5B1E31; padding: 28px 24px; text-align: center;">
        <h1 style="margin: 0; color: #C5A059; font-size: 24px; letter-spacing: 3px; font-weight: 700; text-transform: uppercase;">
          ${BUSINESS_CONFIG.brandName}
        </h1>
        <p style="margin: 4px 0 0 0; color: #F5EFEB; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">
          ${BUSINESS_CONFIG.heritageTagline}
        </p>
      </td>
    </tr>

    <!-- Alert Banner -->
    <tr>
      <td style="background-color: #FAF7F0; padding: 16px 24px; border-bottom: 1px solid #EBE3D5;">
        <div style="font-size: 14px; font-weight: bold; color: #2B2625;">
          ✨ New Customer Enquiry Received (${source})
        </div>
        <div style="font-size: 12px; color: #7A726D; margin-top: 2px;">
          Lead ID: ${enquiryId} • ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
        </div>
      </td>
    </tr>

    <!-- Customer Details -->
    <tr>
      <td style="padding: 24px;">
        <h3 style="margin: 0 0 12px 0; font-size: 14px; color: #5B1E31; text-transform: uppercase; letter-spacing: 1px;">
          Customer Contact
        </h3>
        <table width="100%" style="font-size: 13px; color: #2B2625;">
          <tr>
            <td style="padding: 4px 0; width: 130px; color: #7A726D;">Customer Name:</td>
            <td style="padding: 4px 0; font-weight: bold;">${customerName}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #7A726D;">Phone / WhatsApp:</td>
            <td style="padding: 4px 0;">
              <a href="${whatsAppDirectUrl}" style="color: #5B1E31; font-weight: bold; text-decoration: underline;">
                ${customerPhone} (Click to Chat on WhatsApp)
              </a>
            </td>
          </tr>
          ${
            customerEmail
              ? `
          <tr>
            <td style="padding: 4px 0; color: #7A726D;">Email Address:</td>
            <td style="padding: 4px 0;"><a href="mailto:${customerEmail}" style="color: #2B2625;">${customerEmail}</a></td>
          </tr>
          `
              : ""
          }
          ${
            ceremonyDate
              ? `
          <tr>
            <td style="padding: 4px 0; color: #7A726D;">Target Ceremony Date:</td>
            <td style="padding: 4px 0; font-weight: bold; color: #C5A059;">${ceremonyDate}</td>
          </tr>
          `
              : ""
          }
        </table>

        <!-- Enquired Products -->
        <h3 style="margin: 24px 0 12px 0; font-size: 14px; color: #5B1E31; text-transform: uppercase; letter-spacing: 1px;">
          Requested Traditional Menswear Outfits
        </h3>
        <table width="100%" cellspacing="0" cellpadding="0" style="border: 1px solid #EBE3D5; background-color: #FAF7F0;">
          <thead>
            <tr style="background-color: #F5EFEB; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #7A726D;">
              <th style="padding: 8px 12px; text-align: left;">Outfit</th>
              <th style="padding: 8px 12px; text-align: center;">Size</th>
              <th style="padding: 8px 12px; text-align: center;">Qty</th>
              <th style="padding: 8px 12px; text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
          ${
            totalValue > 0
              ? `
          <tfoot>
            <tr>
              <td colspan="3" style="padding: 12px; text-align: right; font-weight: bold; font-size: 13px; color: #2B2625;">
                Total Estimated Value:
              </td>
              <td style="padding: 12px; text-align: right; font-weight: bold; font-size: 15px; color: #5B1E31;">
                ${formatPrice(totalValue)}
              </td>
            </tr>
          </tfoot>
          `
              : ""
          }
        </table>

        <!-- Customer Message -->
        ${
          message
            ? `
        <h3 style="margin: 24px 0 12px 0; font-size: 14px; color: #5B1E31; text-transform: uppercase; letter-spacing: 1px;">
          Customer Notes & Customization Details
        </h3>
        <div style="background-color: #FAF7F0; border-left: 3px solid #C5A059; padding: 12px 16px; font-size: 13px; color: #2B2625; font-style: italic;">
          "${message}"
        </div>
        `
            : ""
        }

        <!-- CTA Button -->
        <div style="margin-top: 32px; text-align: center;">
          <a href="${BUSINESS_CONFIG.siteUrl}/admin/enquiries" style="background-color: #5B1E31; color: #FFFFFF; padding: 12px 28px; font-size: 13px; font-weight: bold; text-decoration: none; display: inline-block; text-transform: uppercase; letter-spacing: 1px;">
            Open Lead in Admin Portal →
          </a>
        </div>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background-color: #FAF7F0; border-top: 1px solid #EBE3D5; padding: 16px 24px; text-align: center; font-size: 11px; color: #7A726D;">
        ${BUSINESS_CONFIG.brandName} • ${BUSINESS_CONFIG.address}<br>
        Direct Stylist WhatsApp: ${BUSINESS_CONFIG.whatsapp}
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

/**
 * Server-only Transactional Email Dispatcher
 */
export async function sendAdminEnquiryNotification(
  payload: EnquiryNotificationPayload
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const recipientEmail = BUSINESS_CONFIG.adminNotificationEmail;
  const fromEmail = BUSINESS_CONFIG.emailFrom;
  const resendApiKey = process.env.RESEND_API_KEY;

  const subject = `[New Enquiry] ${payload.customerName} (${payload.source}) — ${BUSINESS_CONFIG.brandName}`;
  const html = buildEnquiryEmailHtml(payload);

  if (resendApiKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipientEmail],
          subject: subject,
          html: html,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.warn("[EmailService Resend Warning]:", data);
        return { success: false, error: data?.message || "Failed to send email via Resend" };
      }

      return { success: true, messageId: data.id };
    } catch (err: any) {
      console.warn("[EmailService Network Error]:", err.message);
      return { success: false, error: err.message };
    }
  }

  // Development / Staging fallback: Log clean transactional dispatch notice
  console.log(`\n==================================================`);
  console.log(`✉️  [TRANSACTIONAL EMAIL DISPATCH LOG]`);
  console.log(`To: ${recipientEmail}`);
  console.log(`From: ${fromEmail}`);
  console.log(`Subject: ${subject}`);
  console.log(`Lead: ${payload.customerName} (${payload.customerPhone})`);
  console.log(`Items: ${payload.items?.length || 0} outfit(s)`);
  console.log(`==================================================\n`);

  return { success: true, messageId: `dev-log-${Date.now()}` };
}

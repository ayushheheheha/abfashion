"use client";

import React, { useState } from "react";
import Image from "next/image";
import { MessageSquare, Phone, Send, CheckCircle2, ShoppingBag, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CartItem } from "@/types/cart";
import { formatPrice } from "@/lib/utils";
import { generateWhatsAppOrderUrl, ABFASHION_CONFIG } from "@/lib/constants";
import { useToast } from "@/context/ToastContext";
import { createCustomerEnquiryAction } from "@/lib/actions/enquiry-actions";

interface GeneralEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems?: CartItem[];
  prefilledProduct?: {
    name: string;
    size?: string;
    price?: number;
  };
}

export function GeneralEnquiryModal({
  isOpen,
  onClose,
  cartItems = [],
  prefilledProduct,
}: GeneralEnquiryModalProps) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const whatsAppUrl =
    cartItems.length > 0
      ? generateWhatsAppOrderUrl(cartItems)
      : `https://wa.me/${ABFASHION_CONFIG.whatsappRaw}?text=${encodeURIComponent(
          `Hello ABFASHION Atelier,\n\nName: ${name || "Customer"}\nPhone: ${
            phone || "N/A"
          }\n${
            prefilledProduct
              ? `Product: ${prefilledProduct.name} (Size: ${prefilledProduct.size || "M"})\n`
              : ""
          }Enquiry: ${message || "Please share information regarding traditional menswear availability and fitting consultations."}\n\nThank you.`
        )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 10) {
      setErrorMessage("Please enter a valid 10-digit phone or WhatsApp number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const itemsPayload = cartItems.map((ci) => ({
        productId: ci.product.id,
        selectedSize: ci.selectedSize,
        quantity: ci.quantity,
      }));

      await createCustomerEnquiryAction({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim() || undefined,
        message: message.trim() || undefined,
        source: cartItems.length > 0 ? "CART" : "CONTACT",
        items: itemsPayload,
      });

      setIsSubmitted(true);
      showToast(
        "Enquiry Logged",
        "Our master styling advisor will connect with you on WhatsApp shortly.",
        "success"
      );
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit enquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setName("");
    setPhone("");
    setEmail("");
    setMessage("");
    setIsSubmitted(false);
    setErrorMessage(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleReset}
      title="Atelier Enquiry & Styling Consultation"
      maxWidth="lg"
    >
      <div className="flex flex-col gap-5 font-sans text-xs text-charcoal">
        {/* Selected Products Preview */}
        {cartItems.length > 0 ? (
          <div className="p-3.5 bg-ivory border border-beige flex flex-col gap-2.5">
            <span className="text-[11px] uppercase tracking-wider text-charcoal font-semibold flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-wine" />
              <span>Selected Outfits ({cartItems.length}):</span>
            </span>
            <div className="max-h-36 overflow-y-auto divide-y divide-beige/80 pr-1 scrollbar-thin">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="py-1.5 flex items-center justify-between text-xs"
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <span className="font-medium text-charcoal truncate block">
                      {item.product.name}
                    </span>
                    <span className="text-[10px] text-charcoal-400">
                      Size: {item.selectedSize} • Qty: {item.quantity}
                    </span>
                  </div>
                  <strong className="text-wine font-semibold shrink-0">
                    {formatPrice(item.product.price * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        ) : prefilledProduct ? (
          <div className="p-3 bg-ivory border border-beige flex items-center justify-between">
            <div>
              <span className="font-serif text-sm text-charcoal font-medium">
                {prefilledProduct.name}
              </span>
              {prefilledProduct.size && (
                <span className="text-xs text-charcoal-500 block">
                  Selected Size: <strong className="text-wine">{prefilledProduct.size}</strong>
                </span>
              )}
            </div>
            {prefilledProduct.price && (
              <strong className="text-wine font-semibold text-sm">
                {formatPrice(prefilledProduct.price)}
              </strong>
            )}
          </div>
        ) : null}

        {isSubmitted ? (
          <div className="py-8 flex flex-col items-center text-center gap-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-700" />
            <h4 className="font-serif text-2xl text-charcoal">
              Thank You, {name}
            </h4>
            <p className="text-xs text-charcoal-500 font-light leading-relaxed max-w-sm">
              Your ceremonial enquiry has been recorded in our atelier ledger. Our styling concierge will contact you on <strong>{phone}</strong> via WhatsApp shortly.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-2 w-full max-w-xs">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button
                  variant="gold"
                  size="sm"
                  className="w-full text-charcoal font-bold flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Open on WhatsApp</span>
                </Button>
              </a>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="w-full border-beige-border text-charcoal"
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 font-medium rounded-xs">
                {errorMessage}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Input
                label="Full Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Vikramaditya Singh"
                disabled={isSubmitting}
                required
              />
              <Input
                label="WhatsApp / Phone Number *"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                disabled={isSubmitting}
                required
              />
            </div>

            <Input
              label="Email Address (Optional)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. vikram@example.com"
              disabled={isSubmitting}
            />

            <div className="flex flex-col gap-1">
              <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                Ceremony Date & Specific Requirements
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Mention wedding event dates, city/location, custom fit requirements, or matching groom accessories..."
                disabled={isSubmitting}
                className="w-full bg-white border border-beige-border text-xs p-2.5 text-charcoal focus:outline-none focus:border-wine"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-beige">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-wine hover:underline text-xs font-semibold"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Direct WhatsApp Chat</span>
              </a>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={handleReset}
                  disabled={isSubmitting}
                  className="border-beige-border text-charcoal"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-wine hover:bg-wine-800 text-white flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Enquiry</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}

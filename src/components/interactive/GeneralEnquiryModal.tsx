"use client";

import React, { useState } from "react";
import Image from "next/image";
import { MessageSquare, Phone, Send, CheckCircle2, ShoppingBag } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CartItem } from "@/types/cart";
import { formatPrice } from "@/lib/utils";
import { generateWhatsAppOrderUrl, ABFASHION_CONFIG } from "@/lib/constants";
import { useToast } from "@/context/ToastContext";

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
  const [message, setMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      showToast("Required Fields Missing", "Please enter your name and phone number.", "error");
      return;
    }
    setIsSubmitted(true);
    showToast("Enquiry Logged", "Our styling advisor will connect with you shortly.", "success");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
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
            <p className="text-xs text-charcoal-500 max-w-sm leading-relaxed">
              Your inquiry has been logged. Our traditional menswear stylist will reach out on WhatsApp/Phone at{" "}
              <strong className="text-charcoal">{phone}</strong> within 24 hours.
            </p>
            <div className="flex gap-2 mt-4">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="gold" size="sm">
                  <MessageSquare className="w-4 h-4 mr-1.5" />
                  <span>Open in WhatsApp</span>
                </Button>
              </a>
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Your Full Name *"
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="WhatsApp / Phone Number *"
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                Message / Fit Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Mention ceremony dates, custom size requirements, or accessories questions..."
                className="w-full bg-white border border-beige-border text-xs p-2.5 focus:outline-none focus:border-wine"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 pt-2 border-t border-beige">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button variant="gold" size="md" type="button" className="w-full">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    <span>Send via WhatsApp</span>
                  </Button>
                </a>

                <Button variant="primary" size="md" type="submit" className="w-full">
                  <Send className="w-4 h-4 mr-2" />
                  <span>Submit Inquiry</span>
                </Button>
              </div>

              <span className="text-[10px] text-charcoal-400 text-center">
                Dedicated stylist assistance available 10:00 AM – 8:00 PM IST.
              </span>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}

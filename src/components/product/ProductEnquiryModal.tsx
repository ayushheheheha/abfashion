"use client";

import React, { useState } from "react";
import Image from "next/image";
import { MessageSquare, Phone, Send, CheckCircle2, Sparkles, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Product, ProductSize, ProductColour } from "@/types/product";
import { formatPrice } from "@/lib/utils";
import { BRAND } from "@/lib/constants";
import { useToast } from "@/context/ToastContext";
import { createCustomerEnquiryAction } from "@/lib/actions/enquiry-actions";

interface ProductEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  selectedSize: ProductSize | null;
  selectedColour: ProductColour;
}

export function ProductEnquiryModal({
  isOpen,
  onClose,
  product,
  selectedSize,
  selectedColour,
}: ProductEnquiryModalProps) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [enquiryType, setEnquiryType] = useState("availability");
  const [ceremonyDate, setCeremonyDate] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const chosenSizeLabel = selectedSize || "M (Standard)";

  const whatsAppEnquiryUrl = `https://wa.me/919876543210?text=${encodeURIComponent(
    `Hello ABFASHION Atelier, I am enquiring about: ${product.name} (Price: ${formatPrice(
      product.price
    )}), Selected Size: ${chosenSizeLabel}, Colour: ${selectedColour.name}. Enquiry Subject: ${enquiryType}. Ceremony Date: ${
      ceremonyDate || "Upcoming"
    }. Additional Notes: ${message || "Please share delivery timelines and availability."}`
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage("Please enter your name.");
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 10) {
      setErrorMessage("Please enter a valid 10-digit phone or WhatsApp number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const fullMessage = `Subject: ${enquiryType}${
        ceremonyDate ? ` | Ceremony Date: ${ceremonyDate}` : ""
      }${message ? ` | Notes: ${message}` : ""}`;

      await createCustomerEnquiryAction({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        message: fullMessage,
        source: "PRODUCT",
        items: [
          {
            productId: product.id,
            selectedSize: selectedSize || "M",
            quantity: 1,
          },
        ],
      });

      setIsSubmitted(true);
      showToast(
        "Enquiry Received",
        "The ABFASHION styling team will connect with you on WhatsApp shortly.",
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
    setMessage("");
    setIsSubmitted(false);
    setErrorMessage(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleReset}
      title="Product Enquiry & Atelier Styling"
      maxWidth="lg"
    >
      <div className="flex flex-col gap-5 font-sans text-xs text-charcoal">
        {/* Product Snapshot Header */}
        <div className="flex items-center gap-3.5 p-3 bg-ivory border border-beige">
          <div className="relative w-14 h-18 bg-white border border-beige shrink-0 overflow-hidden">
            <Image
              src={product.images[0] || product.thumbnail}
              alt={product.name}
              fill
              className="object-cover object-top"
            />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] uppercase tracking-widest text-gold-dark font-bold block">
              {product.category}
            </span>
            <h4 className="font-serif text-sm font-semibold text-charcoal truncate">
              {product.name}
            </h4>
            <div className="flex items-center gap-3 text-charcoal-600 mt-1">
              <span>{formatPrice(product.price)}</span>
              <span>•</span>
              <span>Size: <strong>{chosenSizeLabel}</strong></span>
              <span>•</span>
              <span>{selectedColour.name}</span>
            </div>
          </div>
        </div>

        {isSubmitted ? (
          <div className="p-6 bg-ivory border border-gold/40 flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gold/15 flex items-center justify-center text-gold">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-base font-bold text-charcoal">
              Enquiry Successfully Received
            </h4>
            <p className="text-xs text-charcoal-500 font-light leading-relaxed max-w-sm">
              Thank you, <strong>{name}</strong>! Our traditional menswear styling concierge has received your request regarding the <em>{product.name}</em> and will get in touch on WhatsApp ({phone}) shortly.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-2 w-full max-w-xs">
              <a
                href={whatsAppEnquiryUrl}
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
                placeholder="e.g. Rahul Sharma"
                disabled={isSubmitting}
                required
              />
              <Input
                label="Phone / WhatsApp Number *"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                  Enquiry Subject
                </label>
                <select
                  value={enquiryType}
                  onChange={(e) => setEnquiryType(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-white border border-beige-border text-xs p-2.5 text-charcoal focus:outline-none focus:border-wine"
                >
                  <option value="availability">Stock & Delivery Timeline</option>
                  <option value="custom-sizing">Custom Measurement & Tailoring</option>
                  <option value="styling-guidance">Matching Accessories & Styling Advice</option>
                  <option value="groom-consultation">Full Wedding Groom Consultation</option>
                </select>
              </div>

              <Input
                label="Ceremony / Event Date"
                type="date"
                value={ceremonyDate}
                onChange={(e) => setCeremonyDate(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                Additional Questions / Specific Customizations
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about fabric feel, color swatches, dupatta styling, or expedite options..."
                disabled={isSubmitting}
                className="w-full bg-white border border-beige-border text-xs p-2.5 text-charcoal focus:outline-none focus:border-wine"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-beige">
              <span className="text-[11px] text-charcoal-400 font-light flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-gold" />
                <span>Direct concierge response via WhatsApp</span>
              </span>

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
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Enquiry</span>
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

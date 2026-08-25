"use client";

import React, { useState } from "react";
import Image from "next/image";
import { MessageSquare, Phone, Send, CheckCircle2, Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Product, ProductSize, ProductColour } from "@/types/product";
import { formatPrice } from "@/lib/utils";
import { BRAND } from "@/lib/constants";
import { useToast } from "@/context/ToastContext";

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
  const [isSubmitted, setIsSubmitted] = useState(false);

  const chosenSizeLabel = selectedSize || "M (Standard)";

  const whatsAppEnquiryUrl = `https://wa.me/919876543210?text=${encodeURIComponent(
    `Hello ABFASHION Atelier, I am enquiring about: ${product.name} (Price: ${formatPrice(
      product.price
    )}), Selected Size: ${chosenSizeLabel}, Colour: ${selectedColour.name}. Enquiry Subject: ${enquiryType}. Ceremony Date: ${
      ceremonyDate || "Upcoming"
    }. Additional Notes: ${message || "Please share delivery timelines and availability."}`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      showToast("Please provide your name and phone number", undefined, "error");
      return;
    }
    setIsSubmitted(true);
    showToast("Enquiry Logged", "Our master stylist will reach out shortly.", "success");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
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
            <span className="text-[10px] uppercase tracking-widest text-gold-dark font-semibold block">
              {product.subcategory}
            </span>
            <h4 className="font-serif text-sm sm:text-base text-charcoal font-medium truncate">
              {product.name}
            </h4>
            <div className="flex items-center gap-2 text-[11px] text-charcoal-500 mt-0.5">
              <span>Size: <strong className="text-wine font-bold">{chosenSizeLabel}</strong></span>
              <span>•</span>
              <span>Colour: <strong className="text-charcoal">{selectedColour.name}</strong></span>
              <span>•</span>
              <strong className="text-charcoal font-bold">{formatPrice(product.price)}</strong>
            </div>
          </div>
        </div>

        {isSubmitted ? (
          <div className="py-8 flex flex-col items-center text-center gap-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-700" />
            <h4 className="font-serif text-2xl text-charcoal">
              Enquiry Received, {name}
            </h4>
            <p className="text-xs text-charcoal-500 max-w-sm leading-relaxed">
              Our bridal and ceremonial styling concierge will contact you via WhatsApp / Call at{" "}
              <strong className="text-charcoal">{phone}</strong> within 24 hours.
            </p>
            <div className="flex gap-2 mt-4">
              <a
                href={whatsAppEnquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="gold" size="sm">
                  <MessageSquare className="w-4 h-4 mr-1.5" />
                  <span>Open WhatsApp Chat</span>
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
                label="Your Name *"
                placeholder="e.g. Vikram Singhania"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="WhatsApp / Contact Number *"
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Enquiry Nature"
                value={enquiryType}
                onChange={(e) => setEnquiryType(e.target.value)}
                options={[
                  { label: "Check Size & Ready Stock", value: "availability" },
                  { label: "Custom Sizing & Alteration Request", value: "custom-fit" },
                  { label: "Groomsmen Matching Group Order", value: "bulk-order" },
                  { label: "Book Showroom / Video Consultation", value: "consultation" },
                ]}
              />
              <Input
                label="Ceremony / Target Date"
                type="date"
                value={ceremonyDate}
                onChange={(e) => setCeremonyDate(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                Your Message / Specific Questions
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about fabric feel, accessories coordination, or delivery timelines..."
                className="w-full bg-white border border-beige-border text-xs p-2.5 focus:outline-none focus:border-wine"
              />
            </div>

            {/* Quick WhatsApp or Form Submit */}
            <div className="flex flex-col gap-2 pt-2 border-t border-beige">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href={whatsAppEnquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button variant="gold" size="md" type="button" className="w-full">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    <span>Instant WhatsApp</span>
                  </Button>
                </a>

                <Button variant="primary" size="md" type="submit" className="w-full">
                  <Send className="w-4 h-4 mr-2" />
                  <span>Send Atelier Request</span>
                </Button>
              </div>

              <span className="text-[10px] text-charcoal-400 text-center">
                Dedicated response within 2 hours during atelier operational hours.
              </span>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}

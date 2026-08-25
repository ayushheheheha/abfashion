"use client";

import React, { useState } from "react";
import { MessageSquare, Phone, Scissors, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { BRAND } from "@/lib/constants";
import { Product } from "@/types/product";

interface CustomSizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  onSelectCustomSize: () => void;
}

export function CustomSizeModal({
  isOpen,
  onClose,
  product,
  onSelectCustomSize,
}: CustomSizeModalProps) {
  const [chest, setChest] = useState("");
  const [waist, setWaist] = useState("");
  const [height, setHeight] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const customWhatsAppUrl = `https://wa.me/919876543210?text=${encodeURIComponent(
    `Hello ABFASHION Atelier, I need a Custom Size for ${product.name} (ID: ${product.id}). My approximate chest is ${chest || "N/A"} inches, waist is ${waist || "N/A"} inches, and height is ${height || "N/A"}. Notes: ${notes || "None"}.`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    onSelectCustomSize();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Bespoke Custom Size Consultation"
      maxWidth="md"
    >
      <div className="flex flex-col gap-4 font-sans text-xs text-charcoal">
        <div className="flex items-start gap-3 p-3 bg-ivory border border-gold/40">
          <Scissors className="w-5 h-5 text-gold shrink-0 mt-0.5" />
          <p className="text-xs text-charcoal-600 leading-relaxed">
            Need a tailored fit or customized length for <strong className="text-charcoal">{product.name}</strong>? Provide your approximate measurements below or speak directly with our master couturiers.
          </p>
        </div>

        {isSubmitted ? (
          <div className="py-6 flex flex-col items-center text-center gap-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-700" />
            <h4 className="font-serif text-xl text-charcoal">
              Custom Size Marked
            </h4>
            <p className="text-xs text-charcoal-500 max-w-xs leading-relaxed">
              We have selected <strong>Custom Size</strong> for this garment. Our styling concierge will contact you post-order to record exact measurement checkpoints.
            </p>
            <div className="flex gap-2 mt-2">
              <a
                href={customWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="gold" size="sm">
                  <MessageSquare className="w-4 h-4 mr-1.5" />
                  <span>Send via WhatsApp</span>
                </Button>
              </a>
              <Button variant="outline" size="sm" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Chest (Inches)"
                type="number"
                placeholder="e.g. 42"
                value={chest}
                onChange={(e) => setChest(e.target.value)}
              />
              <Input
                label="Waist (Inches)"
                type="number"
                placeholder="e.g. 36"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
              />
            </div>

            <Input
              label="Your Height"
              placeholder="e.g. 5'11&quot; or 180 cm"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />

            <div className="flex flex-col gap-1">
              <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                Specific Alterations / Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Shorter sleeve length, broader shoulder allowance..."
                className="w-full bg-white border border-beige-border text-xs p-2.5 focus:outline-none focus:border-wine"
              />
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-beige">
              <Button variant="primary" size="md" type="submit" className="w-full">
                <span>Confirm & Select Custom Size</span>
              </Button>

              <a
                href={customWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button
                  variant="outline"
                  size="md"
                  type="button"
                  className="w-full border-wine/40 text-wine hover:bg-wine/5"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  <span>Discuss Measurements on WhatsApp</span>
                </Button>
              </a>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}

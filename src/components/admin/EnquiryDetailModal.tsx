"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MessageSquare, Phone, Mail, Calendar, Sparkles, X, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Enquiry } from "@/data/enquiries";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface EnquiryDetailModalProps {
  enquiry: Enquiry | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange: (id: string, newStatus: Enquiry["status"]) => void;
}

export function EnquiryDetailModal({
  enquiry,
  isOpen,
  onClose,
  onStatusChange,
}: EnquiryDetailModalProps) {
  if (!enquiry) return null;

  const rawPhone = enquiry.customerPhone.replace(/[^0-9]/g, "");
  const whatsAppDirectUrl = `https://wa.me/${rawPhone}?text=${encodeURIComponent(
    `Hello ${enquiry.customerName}, this is ABFASHION Atelier following up on your enquiry for the ${enquiry.productName} (Size: ${enquiry.selectedSize}). How may we assist you with sizing and ceremony timelines?`
  )}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Customer Enquiry: ${enquiry.id}`}
      maxWidth="lg"
    >
      <div className="flex flex-col gap-6 font-sans text-xs text-charcoal">
        {/* Customer & Status Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-ivory border border-beige">
          <div>
            <h4 className="font-serif text-lg font-bold text-charcoal">
              {enquiry.customerName}
            </h4>
            <div className="flex flex-wrap items-center gap-3 text-xs text-charcoal-500 mt-1">
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-wine" />
                <a href={`tel:${enquiry.customerPhone}`} className="hover:underline">
                  {enquiry.customerPhone}
                </a>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-wine" />
                <a href={`mailto:${enquiry.customerEmail}`} className="hover:underline">
                  {enquiry.customerEmail}
                </a>
              </span>
            </div>
          </div>

          {/* Status Changer */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider text-charcoal font-semibold">
              Status:
            </span>
            <select
              value={enquiry.status}
              onChange={(e) => onStatusChange(enquiry.id, e.target.value as any)}
              className="bg-white border border-beige-border text-xs p-1.5 font-bold uppercase tracking-wider text-wine focus:outline-none"
            >
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="In Discussion">In Discussion</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Product Snapshot */}
        <div className="flex gap-4 p-4 bg-white border border-beige shadow-xs">
          <div className="relative w-20 h-28 bg-ivory border border-beige shrink-0 overflow-hidden">
            <Image
              src={enquiry.productImage}
              alt={enquiry.productName}
              fill
              className="object-cover object-top"
            />
          </div>

          <div className="flex-1 flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-gold-dark font-bold block">
                Product ID: {enquiry.productId}
              </span>
              <h5 className="font-serif text-base text-charcoal font-medium">
                {enquiry.productName}
              </h5>
              <div className="flex items-center gap-3 text-xs text-charcoal-500 mt-1">
                <span>
                  Size: <strong className="text-wine font-bold">{enquiry.selectedSize}</strong>
                </span>
                <span>•</span>
                <span>
                  Colour: <strong className="text-charcoal">{enquiry.selectedColour}</strong>
                </span>
                <span>•</span>
                <strong className="text-charcoal font-bold">
                  {formatPrice(enquiry.productPrice)}
                </strong>
              </div>
            </div>

            {enquiry.ceremonyDate && (
              <div className="flex items-center gap-1.5 text-xs text-charcoal-600 mt-2">
                <Calendar className="w-3.5 h-3.5 text-gold" />
                <span>
                  Target Ceremony Date: <strong>{enquiry.ceremonyDate}</strong>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Customer Message / Notes */}
        <div className="flex flex-col gap-1.5 p-4 bg-ivory/60 border border-beige">
          <span className="text-[11px] uppercase tracking-wider font-bold text-charcoal">
            Customer Message:
          </span>
          <p className="text-xs text-charcoal-700 leading-relaxed font-light">
            &ldquo;{enquiry.message}&rdquo;
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-beige">
          <a
            href={whatsAppDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1"
          >
            <Button variant="gold" size="md" className="w-full text-charcoal-950 font-bold">
              <MessageSquare className="w-4 h-4 mr-2" />
              <span>Reply on WhatsApp</span>
            </Button>
          </a>

          <a href={`tel:${enquiry.customerPhone}`} className="flex-1">
            <Button variant="outline" size="md" className="w-full border-beige-border text-charcoal">
              <Phone className="w-4 h-4 mr-2 text-wine" />
              <span>Direct Phone Call</span>
            </Button>
          </a>
        </div>
      </div>
    </Modal>
  );
}

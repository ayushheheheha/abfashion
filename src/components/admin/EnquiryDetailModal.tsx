"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MessageSquare,
  Phone,
  Mail,
  Calendar,
  Sparkles,
  X,
  CheckCircle2,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import { EnquiryStatusType } from "@/types/database";
import { updateEnquiryStatusAction } from "@/lib/actions/enquiry-actions";
import { useToast } from "@/context/ToastContext";

interface EnquiryDetailModalProps {
  enquiry: any | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdated?: (id: string, newStatus: EnquiryStatusType) => void;
}

export function EnquiryDetailModal({
  enquiry,
  isOpen,
  onClose,
  onStatusUpdated,
}: EnquiryDetailModalProps) {
  const { showToast } = useToast();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  if (!enquiry) return null;

  const rawPhone = enquiry.customerPhone?.replace(/[^0-9]/g, "") || "";
  const items = enquiry.items || [];
  const primaryItemName = items[0]?.productName || "Traditional Menswear";

  const whatsAppDirectUrl = `https://wa.me/${rawPhone}?text=${encodeURIComponent(
    `Hello ${enquiry.customerName}, this is the ABFASHION Atelier following up on your enquiry for: ${primaryItemName}. How may we assist you with sizing and ceremony delivery timelines?`
  )}`;

  const handleStatusChange = async (newStatus: EnquiryStatusType) => {
    setIsUpdatingStatus(true);
    try {
      await updateEnquiryStatusAction(enquiry.id, newStatus);
      showToast("Status Updated", `Enquiry set to ${newStatus.replace("_", " ")}.`, "success");
      if (onStatusUpdated) {
        onStatusUpdated(enquiry.id, newStatus);
      }
    } catch (err: any) {
      showToast("Update Failed", err.message || "Failed to update status.", "error");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Customer Lead: ${enquiry.id.slice(0, 8)}...`}
      maxWidth="lg"
    >
      <div className="flex flex-col gap-6 font-sans text-xs text-charcoal">
        {/* Customer & Status Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-ivory border border-beige">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-serif text-lg font-bold text-charcoal">
                {enquiry.customerName}
              </h4>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-white border border-beige-border text-charcoal-600">
                Source: {enquiry.source}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-charcoal-500 mt-1">
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-wine" />
                <a href={`tel:${enquiry.customerPhone}`} className="hover:underline font-semibold">
                  {enquiry.customerPhone}
                </a>
              </span>
              {enquiry.customerEmail && enquiry.customerEmail !== "N/A" && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-wine" />
                    <a href={`mailto:${enquiry.customerEmail}`} className="hover:underline">
                      {enquiry.customerEmail}
                    </a>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Status Changer */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider text-charcoal font-semibold">
              Status:
            </span>
            <div className="relative">
              <select
                value={enquiry.status}
                onChange={(e) => handleStatusChange(e.target.value as EnquiryStatusType)}
                disabled={isUpdatingStatus}
                className="bg-white border border-beige-border text-xs p-1.5 font-bold uppercase tracking-wider text-wine focus:outline-none cursor-pointer"
              >
                <option value="NEW">New</option>
                <option value="CONTACTED">Contacted</option>
                <option value="IN_DISCUSSION">In Discussion</option>
                <option value="CLOSED">Closed</option>
              </select>
              {isUpdatingStatus && (
                <Loader2 className="w-3 h-3 animate-spin text-wine absolute right-2 top-2 pointer-events-none" />
              )}
            </div>
          </div>
        </div>

        {/* Product Items Snapshot */}
        <div className="flex flex-col gap-3">
          <span className="text-[11px] uppercase tracking-wider text-charcoal font-bold flex items-center gap-1.5">
            <ShoppingBag className="w-3.5 h-3.5 text-gold" />
            <span>Enquired Items ({items.length}):</span>
          </span>

          {items.length === 0 ? (
            <div className="p-4 bg-white border border-beige text-charcoal-400 text-center">
              Direct Atelier Consultation (No specific product attached).
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-beige border border-beige bg-white shadow-xs">
              {items.map((item: any) => (
                <div key={item.id} className="p-3.5 flex items-center gap-3.5">
                  <div className="relative w-14 h-18 bg-ivory border border-beige shrink-0 overflow-hidden">
                    <Image
                      src={item.thumbnail || "/images/placeholder.jpg"}
                      alt={item.productName}
                      fill
                      className="object-cover object-top"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h5 className="font-serif text-sm text-charcoal font-medium truncate">
                      {item.productName}
                    </h5>
                    <div className="flex items-center gap-2 text-xs text-charcoal-500 mt-1">
                      <span>Size: <strong className="text-wine font-bold">{item.selectedSize}</strong></span>
                      <span>•</span>
                      <span>Qty: <strong>{item.quantity}</strong></span>
                      <span>•</span>
                      <strong className="text-charcoal font-bold">{formatPrice(item.price)}</strong>
                    </div>
                  </div>

                  {item.productSlug && (
                    <Link
                      href={`/product/${item.productSlug}`}
                      target="_blank"
                      className="text-[11px] text-wine hover:underline uppercase tracking-wider shrink-0 font-semibold"
                    >
                      View Outfit →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Customer Message / Notes */}
        {enquiry.message && (
          <div className="flex flex-col gap-1.5 p-4 bg-ivory/60 border border-beige">
            <span className="text-[11px] uppercase tracking-wider font-bold text-charcoal">
              Customer Message & Notes:
            </span>
            <p className="text-xs text-charcoal-700 leading-relaxed font-light whitespace-pre-wrap">
              &ldquo;{enquiry.message}&rdquo;
            </p>
          </div>
        )}

        {/* Quick Follow-up Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-beige">
          <a
            href={whatsAppDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1"
          >
            <Button variant="gold" size="md" className="w-full text-charcoal-950 font-bold flex items-center justify-center gap-1.5">
              <MessageSquare className="w-4 h-4" />
              <span>Reply on WhatsApp</span>
            </Button>
          </a>

          <a href={`tel:${enquiry.customerPhone}`} className="flex-1">
            <Button variant="outline" size="md" className="w-full border-beige-border text-charcoal flex items-center justify-center gap-1.5">
              <Phone className="w-4 h-4 text-wine" />
              <span>Direct Phone Call</span>
            </Button>
          </a>
        </div>
      </div>
    </Modal>
  );
}

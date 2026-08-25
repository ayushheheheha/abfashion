"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MessageSquare,
  Search,
  SlidersHorizontal,
  Phone,
  Eye,
  Calendar,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MOCK_ENQUIRIES, Enquiry } from "@/data/enquiries";
import { EnquiryDetailModal } from "@/components/admin/EnquiryDetailModal";
import { formatPrice } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";

export default function AdminEnquiriesPage() {
  const { showToast } = useToast();
  const [enquiries, setEnquiries] = useState<Enquiry[]>(MOCK_ENQUIRIES);
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeEnquiry, setActiveEnquiry] = useState<Enquiry | null>(null);

  const handleStatusChange = (id: string, newStatus: Enquiry["status"]) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
    );
    if (activeEnquiry && activeEnquiry.id === id) {
      setActiveEnquiry((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    showToast("Status Updated", `Enquiry ${id} set to ${newStatus}.`, "info");
  };

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      if (selectedStatus !== "all" && e.status !== selectedStatus) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          e.customerName.toLowerCase().includes(q) ||
          e.customerPhone.includes(q) ||
          e.productName.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [enquiries, selectedStatus, searchQuery]);

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 border border-beige-border shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-charcoal">
            Ceremony Enquiries & Styling Leads
          </h2>
          <p className="text-xs text-charcoal-500 font-light">
            Customer sizing requests, stock check inquiries, and showroom appointment leads.
          </p>
        </div>

        {/* Status Count Summary */}
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 bg-wine text-white font-bold">
            {enquiries.filter((e) => e.status === "New").length} New
          </span>
          <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 font-semibold">
            {enquiries.filter((e) => e.status === "Contacted").length} Contacted
          </span>
          <span className="px-2.5 py-1 bg-blue-100 text-blue-900 border border-blue-300 font-semibold">
            {enquiries.filter((e) => e.status === "In Discussion").length} In Discussion
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 border border-beige-border shadow-xs items-center">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone number, or outfit..."
            className="w-full bg-ivory border border-beige-border text-xs pl-9 pr-3 py-2 text-charcoal focus:outline-none focus:border-wine"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-ivory border border-beige-border text-xs p-2 text-charcoal font-medium focus:outline-none focus:border-wine"
          >
            <option value="all">All Enquiries ({enquiries.length})</option>
            <option value="New">New Enquiries</option>
            <option value="Contacted">Contacted</option>
            <option value="In Discussion">In Discussion</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white border border-beige-border shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-beige-border flex items-center justify-between text-xs text-charcoal-500 font-semibold uppercase tracking-wider bg-ivory">
          <span>
            Displaying <strong className="text-charcoal">{filteredEnquiries.length}</strong> Leads
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-beige-border text-charcoal uppercase font-bold text-[11px] tracking-wider bg-ivory/60">
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Product & Size</th>
                <th className="p-3.5">Phone / WhatsApp</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/80">
              {filteredEnquiries.map((enq) => {
                const rawPhone = enq.customerPhone.replace(/[^0-9]/g, "");
                const whatsAppUrl = `https://wa.me/${rawPhone}?text=${encodeURIComponent(
                  `Hello ${enq.customerName}, following up on your ABFASHION enquiry for ${enq.productName}.`
                )}`;

                return (
                  <tr key={enq.id} className="hover:bg-ivory/40 transition-colors">
                    {/* Customer */}
                    <td className="p-3.5">
                      <span className="font-bold text-charcoal block">{enq.customerName}</span>
                      <span className="text-[11px] text-charcoal-400">{enq.customerEmail}</span>
                    </td>

                    {/* Product */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5 max-w-xs">
                        <div className="relative w-8 h-11 bg-ivory border border-beige shrink-0 overflow-hidden">
                          <Image
                            src={enq.productImage}
                            alt={enq.productName}
                            fill
                            className="object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="font-medium text-charcoal truncate block">
                            {enq.productName}
                          </span>
                          <span className="text-[10px] text-charcoal-400 block">
                            Size: <strong className="text-wine">{enq.selectedSize}</strong> • {formatPrice(enq.productPrice)}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="p-3.5">
                      <a
                        href={whatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-charcoal hover:text-wine font-medium inline-flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{enq.customerPhone}</span>
                      </a>
                    </td>

                    {/* Date */}
                    <td className="p-3.5 text-charcoal-500 text-[11px]">
                      {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>

                    {/* Status Dropdown */}
                    <td className="p-3.5">
                      <select
                        value={enq.status}
                        onChange={(e) => handleStatusChange(enq.id, e.target.value as any)}
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-wider py-1 px-2 border focus:outline-none",
                          enq.status === "New" && "bg-wine text-white border-wine",
                          enq.status === "Contacted" && "bg-amber-50 text-amber-900 border-amber-300",
                          enq.status === "In Discussion" && "bg-blue-50 text-blue-900 border-blue-300",
                          enq.status === "Closed" && "bg-emerald-50 text-emerald-900 border-emerald-300"
                        )}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="In Discussion">In Discussion</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>

                    {/* Action */}
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setActiveEnquiry(enq)}
                          className="text-xs border-beige-border text-charcoal hover:border-wine hover:text-wine py-1 px-2.5"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          <span>View</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <EnquiryDetailModal
        isOpen={Boolean(activeEnquiry)}
        onClose={() => setActiveEnquiry(null)}
        enquiry={activeEnquiry}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}

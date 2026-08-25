"use client";

import React, { useState, useEffect } from "react";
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
  Loader2,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EnquiryDetailModal } from "@/components/admin/EnquiryDetailModal";
import { formatPrice, cn } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import { getAdminEnquiriesAction } from "@/lib/actions/enquiry-actions";
import { EnquiryStatusType } from "@/types/database";

export default function AdminEnquiriesPage() {
  const { showToast } = useToast();
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeEnquiry, setActiveEnquiry] = useState<any | null>(null);

  const fetchEnquiries = async () => {
    setIsLoading(true);
    try {
      const res = await getAdminEnquiriesAction({
        search: searchQuery,
        status: selectedStatus,
      });
      setEnquiries(res.enquiries);
      setTotalCount(res.totalCount);
    } catch (err: any) {
      showToast("Error", err.message || "Failed to fetch enquiries from database.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, [selectedStatus]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEnquiries();
  };

  const handleStatusUpdated = (id: string, newStatus: EnquiryStatusType) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
    );
    if (activeEnquiry && activeEnquiry.id === id) {
      setActiveEnquiry((prev: any) => ({ ...prev, status: newStatus }));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "NEW":
        return "bg-rose-50 text-rose-800 border-rose-200";
      case "CONTACTED":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "IN_DISCUSSION":
        return "bg-blue-50 text-blue-800 border-blue-200";
      case "CLOSED":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      default:
        return "bg-gray-50 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 border border-beige-border shadow-xs">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-charcoal">
            Customer Leads & Atelier Enquiries
          </h2>
          <p className="text-xs text-charcoal-500 font-light">
            Manage bridal party, bespoke custom fitting, and WhatsApp product enquiries in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchEnquiries}
            disabled={isLoading}
            className="border-beige-border text-charcoal"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 mr-1.5", isLoading && "animate-spin")} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 border border-beige-border shadow-xs items-center">
        {/* Search */}
        <div className="sm:col-span-7 relative">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone number, or notes..."
            className="w-full bg-ivory border border-beige-border text-xs pl-9 pr-3 py-2 text-charcoal focus:outline-none focus:border-wine"
          />
        </div>

        {/* Status Filter */}
        <div className="sm:col-span-5 flex gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-ivory border border-beige-border text-xs p-2 text-charcoal focus:outline-none focus:border-wine"
          >
            <option value="all">All Statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="IN_DISCUSSION">In Discussion</option>
            <option value="CLOSED">Closed</option>
          </select>

          <Button type="submit" size="sm" variant="primary" className="bg-charcoal text-white shrink-0">
            Search
          </Button>
        </div>
      </form>

      {/* Enquiries Table */}
      <div className="bg-white border border-beige-border shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-beige-border flex items-center justify-between text-xs text-charcoal-500 font-semibold uppercase tracking-wider bg-ivory">
          <span>
            Displaying <strong className="text-charcoal">{enquiries.length}</strong> of{" "}
            {totalCount} Total Leads in Database
          </span>
          {isLoading && <Loader2 className="w-4 h-4 animate-spin text-wine" />}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-beige-border text-charcoal uppercase font-bold text-[11px] tracking-wider bg-ivory/60">
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Phone / WhatsApp</th>
                <th className="p-3.5">Enquired Outfit(s)</th>
                <th className="p-3.5">Source</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/80">
              {enquiries.length === 0 && !isLoading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-charcoal-400">
                    No customer enquiries found matching the criteria.
                  </td>
                </tr>
              ) : (
                enquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-ivory/40 transition-colors">
                    {/* Customer Name */}
                    <td className="p-3.5 font-medium text-charcoal">
                      <div className="font-bold text-xs">{enq.customerName}</div>
                      {enq.customerEmail && enq.customerEmail !== "N/A" && (
                        <span className="text-[10px] text-charcoal-400 block truncate">
                          {enq.customerEmail}
                        </span>
                      )}
                    </td>

                    {/* Phone / WhatsApp */}
                    <td className="p-3.5">
                      <a
                        href={`https://wa.me/${enq.customerPhone.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-wine hover:underline inline-flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3 text-emerald-600" />
                        <span>{enq.customerPhone}</span>
                      </a>
                    </td>

                    {/* Outfit Snapshot */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="relative w-8 h-11 bg-ivory border border-beige shrink-0 overflow-hidden">
                          <Image
                            src={enq.productThumbnail || "/images/placeholder.jpg"}
                            alt={enq.productName}
                            fill
                            className="object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <span className="font-medium text-charcoal block truncate">
                            {enq.productName}
                          </span>
                          <span className="text-[10px] text-charcoal-400">
                            {enq.itemCount > 1
                              ? `+ ${enq.itemCount - 1} more items`
                              : `Size: ${enq.selectedSize} • Qty: ${enq.quantity}`}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Source */}
                    <td className="p-3.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-ivory border border-beige text-charcoal-600">
                        {enq.source}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="p-3.5 text-charcoal-500 text-[11px] whitespace-nowrap">
                      {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Status Badge */}
                    <td className="p-3.5">
                      <span
                        className={cn(
                          "px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border",
                          getStatusBadge(enq.status)
                        )}
                      >
                        {enq.status.replace("_", " ")}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveEnquiry(enq)}
                        className="border-beige-border text-charcoal text-xs hover:border-wine hover:text-wine"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        <span>View</span>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Modal */}
      <EnquiryDetailModal
        enquiry={activeEnquiry}
        isOpen={Boolean(activeEnquiry)}
        onClose={() => setActiveEnquiry(null)}
        onStatusUpdated={handleStatusUpdated}
      />
    </div>
  );
}

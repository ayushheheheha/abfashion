"use client";

import React, { useState } from "react";
import {
  MessageSquare,
  Phone,
  Mail,
  Instagram,
  MapPin,
  Send,
  CheckCircle2,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ABFASHION_CONFIG, BRAND } from "@/lib/constants";
import { useToast } from "@/context/ToastContext";
import { createCustomerEnquiryAction } from "@/lib/actions/enquiry-actions";

export default function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("general");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
      const fullMessage = `Subject: ${subject}${message ? ` | ${message}` : ""}`;
      await createCustomerEnquiryAction({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim() || undefined,
        message: fullMessage,
        source: "CONTACT",
      });

      setIsSubmitted(true);
      showToast(
        "Enquiry Received",
        "The ABFASHION styling team will connect with you on WhatsApp shortly.",
        "success"
      );
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      <Breadcrumbs items={[{ label: "Contact Us" }]} />

      <div className="mt-4 mb-10 text-center">
        <SectionHeading
          subtitle="Atelier Concierge"
          title="Connect With Our Stylists"
          description="Whether you require custom bespoke sizing, groom consultation, or instant WhatsApp styling advice, our dedicated team is here to assist."
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Direct Contact Channels (5 cols on lg) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* WhatsApp Direct Highlight Box */}
          <div className="p-6 bg-charcoal text-white border border-gold/40 shadow-sm relative overflow-hidden">
            <div className="flex items-center gap-2 text-gold text-xs uppercase tracking-widest font-bold mb-2">
              <Sparkles className="w-4 h-4" />
              <span>Instant Concierge</span>
            </div>
            <h3 className="font-serif text-2xl text-ivory font-normal mb-2">
              Order via WhatsApp
            </h3>
            <p className="text-xs text-charcoal-200 font-light leading-relaxed mb-6">
              Skip traditional checkouts. Send your desired designs, sizes, or bespoke measurements directly to our master stylists for immediate confirmation.
            </p>

            <a
              href={BRAND.whatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block w-full"
            >
              <Button
                variant="gold"
                size="md"
                className="w-full text-charcoal-950 font-bold justify-center"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                <span>Chat on WhatsApp ({ABFASHION_CONFIG.whatsapp})</span>
              </Button>
            </a>
          </div>

          {/* Contact Details List */}
          <div className="p-6 bg-white border border-beige flex flex-col gap-5 shadow-xs">
            <h4 className="font-serif text-lg text-charcoal font-medium border-b border-beige pb-3">
              Atelier Information
            </h4>

            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-ivory border border-beige flex items-center justify-center text-wine shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-charcoal-400 font-semibold block">
                  Direct Stylist Phone
                </span>
                <a
                  href={`tel:${ABFASHION_CONFIG.phone.replace(/[^0-9+]/g, "")}`}
                  className="text-xs font-semibold text-charcoal hover:text-wine transition-colors"
                >
                  {ABFASHION_CONFIG.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-ivory border border-beige flex items-center justify-center text-wine shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-charcoal-400 font-semibold block">
                  Email Assistance
                </span>
                <a
                  href={`mailto:${ABFASHION_CONFIG.email}`}
                  className="text-xs font-semibold text-charcoal hover:text-wine transition-colors"
                >
                  {ABFASHION_CONFIG.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-ivory border border-beige flex items-center justify-center text-wine shrink-0">
                <Instagram className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-charcoal-400 font-semibold block">
                  Instagram Couture Showcase
                </span>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-charcoal hover:text-wine transition-colors"
                >
                  {BRAND.instagramHandle}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-ivory border border-beige flex items-center justify-center text-wine shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-charcoal-400 font-semibold block">
                  Heritage Flagship Atelier
                </span>
                <span className="text-xs text-charcoal-600 font-light leading-relaxed block">
                  {BRAND.address}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Message / Consultation Enquiry Form (7 cols on lg) */}
        <div className="lg:col-span-7 p-6 sm:p-8 bg-white border border-beige shadow-xs">
          <div className="mb-6">
            <span className="text-xs uppercase tracking-luxury text-gold-dark font-bold">
              Send a Message
            </span>
            <h3 className="font-serif text-2xl text-charcoal font-normal mt-1">
              Atelier Enquiry Form
            </h3>
          </div>

          {isSubmitted ? (
            <div className="py-10 flex flex-col items-center text-center gap-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-700" />
              <h4 className="font-serif text-2xl text-charcoal">
                Message Sent, {name}
              </h4>
              <p className="text-xs text-charcoal-500 max-w-sm leading-relaxed">
                Thank you for reaching out. An ABFASHION styling advisor will get in touch on{" "}
                <strong className="text-charcoal">{phone}</strong> via WhatsApp shortly.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsSubmitted(false);
                  setName("");
                  setPhone("");
                  setEmail("");
                  setMessage("");
                }}
                className="mt-4"
              >
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 font-medium rounded-xs">
                  {errorMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Name *"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
                <Input
                  label="WhatsApp / Phone Number *"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Email Address (Optional)"
                  type="email"
                  placeholder="rahul@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                />
                <Select
                  label="Inquiry Topic"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={isSubmitting}
                  options={[
                    { label: "Groom Sherwani Consultation", value: "sherwani" },
                    { label: "Bespoke Size / Alterations", value: "custom-sizing" },
                    { label: "Groomsmen Bulk Ordering", value: "bulk" },
                    { label: "Ready Stock & Delivery Timelines", value: "availability" },
                    { label: "Other Inquiries", value: "general" },
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                  Your Message
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you're looking for, upcoming ceremony dates, or specific sizes..."
                  disabled={isSubmitting}
                  className="w-full bg-white border border-beige-border text-xs p-3 text-charcoal focus:outline-none focus:border-wine"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  variant="primary"
                  size="md"
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-wine hover:bg-wine-800 text-white flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Enquiry</span>
                    </>
                  )}
                </Button>

                <a
                  href={BRAND.whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="gold" size="md" type="button" className="w-full text-charcoal-950">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    <span>Chat on WhatsApp</span>
                  </Button>
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

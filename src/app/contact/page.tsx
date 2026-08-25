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
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ABFASHION_CONFIG, BRAND } from "@/lib/constants";
import { useToast } from "@/context/ToastContext";

export default function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("general");
  const [message, setMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      showToast("Missing Required Fields", "Please enter your name and phone number.", "error");
      return;
    }
    setIsSubmitted(true);
    showToast(
      "Message Received",
      "Our traditional styling concierge will respond within 24 hours.",
      "success"
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      <Breadcrumbs items={[{ label: "Contact Us" }]} />

      <div className="mt-4 mb-10 text-center">
        <SectionHeading
          subtitle="Atelier Concierge"
          title="Contact ABFASHION"
          description="Speak with our ceremonial menswear stylists regarding sizing, bespoke tailoring, group orders, or store appointments."
        />
      </div>

      {/* 1. Four Dedicated Contact Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {/* Card 1: WhatsApp */}
        <a
          href={BRAND.whatsAppLink}
          target="_blank"
          rel="noopener noreferrer"
          className="p-5 bg-white border border-beige hover:border-gold transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between group"
        >
          <div>
            <div className="w-10 h-10 bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg text-charcoal font-medium">WhatsApp</h4>
            <p className="text-xs text-charcoal-500 mt-1 font-light">
              Instant styling, size confirmation & photos
            </p>
          </div>
          <span className="text-xs text-wine font-semibold mt-4 block">
            {ABFASHION_CONFIG.whatsapp} →
          </span>
        </a>

        {/* Card 2: Phone */}
        <a
          href={`tel:${ABFASHION_CONFIG.phone}`}
          className="p-5 bg-white border border-beige hover:border-gold transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between group"
        >
          <div>
            <div className="w-10 h-10 bg-ivory text-gold-dark border border-gold/30 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Phone className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg text-charcoal font-medium">Phone Support</h4>
            <p className="text-xs text-charcoal-500 mt-1 font-light">
              Direct atelier concierge line (10 AM - 8 PM)
            </p>
          </div>
          <span className="text-xs text-wine font-semibold mt-4 block">
            {ABFASHION_CONFIG.phone} →
          </span>
        </a>

        {/* Card 3: Email */}
        <a
          href={`mailto:${ABFASHION_CONFIG.email}`}
          className="p-5 bg-white border border-beige hover:border-gold transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between group"
        >
          <div>
            <div className="w-10 h-10 bg-ivory text-wine border border-wine/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Mail className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg text-charcoal font-medium">Email Desk</h4>
            <p className="text-xs text-charcoal-500 mt-1 font-light">
              Inquiries, press & bespoke orders
            </p>
          </div>
          <span className="text-xs text-wine font-semibold mt-4 block">
            {ABFASHION_CONFIG.email} →
          </span>
        </a>

        {/* Card 4: Instagram */}
        <a
          href={ABFASHION_CONFIG.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-5 bg-white border border-beige hover:border-gold transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between group"
        >
          <div>
            <div className="w-10 h-10 bg-rose-50 text-rose-800 border border-rose-200 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Instagram className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg text-charcoal font-medium">Instagram</h4>
            <p className="text-xs text-charcoal-500 mt-1 font-light">
              New arrivals, groom edits & real weddings
            </p>
          </div>
          <span className="text-xs text-wine font-semibold mt-4 block">
            {ABFASHION_CONFIG.instagram} →
          </span>
        </a>
      </div>

      {/* 2. Concise Enquiry Form & Atelier Address */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Address & Hours (5 cols) */}
        <div className="lg:col-span-5 p-6 bg-charcoal text-white border border-gold/20 shadow-card flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-gold/20 text-gold-light text-[10px] uppercase tracking-widest font-semibold mb-4">
              <Sparkles className="w-3 h-3 text-gold" />
              <span>Flagship Atelier</span>
            </div>

            <h3 className="font-serif text-2xl text-ivory font-normal mb-1">
              ABFASHION Atelier
            </h3>
            <p className="text-xs text-gold-light font-light tracking-wide mb-6">
              Bespoke Menswear & Ceremonial Tailoring
            </p>

            <div className="flex flex-col gap-4 text-xs text-charcoal-200">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span className="leading-relaxed">{ABFASHION_CONFIG.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gold shrink-0" />
                <span>{ABFASHION_CONFIG.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gold shrink-0" />
                <span>{ABFASHION_CONFIG.email}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-charcoal-600 text-[11px] text-charcoal-300">
            <span>Operational Hours: Monday – Sunday (11:00 AM – 8:30 PM IST)</span>
          </div>
        </div>

        {/* Right: Simple Enquiry Form (7 cols) */}
        <div className="lg:col-span-7 p-6 sm:p-8 bg-white border border-beige shadow-card">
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
                Thank you for reaching out. An ABFASHION advisor will get in touch on{" "}
                <strong className="text-charcoal">{phone}</strong> shortly.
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Name *"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Email Address (Optional)"
                  type="email"
                  placeholder="rahul@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Select
                  label="Inquiry Topic"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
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
                  className="w-full bg-white border border-beige-border text-xs p-3 text-charcoal focus:outline-none focus:border-wine"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button variant="primary" size="md" type="submit" className="flex-1">
                  <Send className="w-4 h-4 mr-2" />
                  <span>Send Enquiry</span>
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

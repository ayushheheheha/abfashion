"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ANNOUNCEMENTS } from "@/lib/constants";

export function AnnouncementBar() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
  };

  return (
    <div className="bg-wine text-white font-sans text-[11px] tracking-luxury uppercase font-medium py-2 px-4 border-b border-wine-700 select-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Previous Button */}
        <button
          onClick={handlePrev}
          aria-label="Previous announcement"
          className="opacity-70 hover:opacity-100 transition-opacity p-0.5"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {/* Current Announcement */}
        <div className="text-center px-4 overflow-hidden truncate">
          <span className="inline-block transition-opacity duration-300 animate-in fade-in">
            {ANNOUNCEMENTS[currentIndex]}
          </span>
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          aria-label="Next announcement"
          className="opacity-70 hover:opacity-100 transition-opacity p-0.5"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

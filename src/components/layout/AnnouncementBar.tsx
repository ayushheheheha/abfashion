"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { ANNOUNCEMENTS } from "@/lib/constants";

export function AnnouncementBar() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
  };

  return (
    <div className="bg-wine text-white font-sans text-[9px] sm:text-[10px] md:text-[11px] tracking-luxury uppercase font-medium py-1.5 sm:py-2 px-2 sm:px-4 border-b border-wine-800 select-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Previous Button */}
        <button
          onClick={handlePrev}
          aria-label="Previous announcement"
          className="opacity-75 hover:opacity-100 transition-opacity p-1.5 shrink-0"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {/* Current Announcement */}
        <div className="text-center px-1 overflow-hidden truncate flex items-center justify-center gap-1.5 min-w-0">
          <span className="truncate transition-opacity duration-300 animate-in fade-in">
            {ANNOUNCEMENTS[currentIndex]}
          </span>
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          aria-label="Next announcement"
          className="opacity-75 hover:opacity-100 transition-opacity p-1.5 shrink-0"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

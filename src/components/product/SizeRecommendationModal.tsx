"use client";

import React, { useState } from "react";
import { Sparkles, Check, ArrowRight, Ruler } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ProductSize } from "@/types/product";
import { cn } from "@/lib/utils";

interface SizeRecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSize: (size: ProductSize) => void;
  onOpenSizeChart: () => void;
}

export function SizeRecommendationModal({
  isOpen,
  onClose,
  onSelectSize,
  onOpenSizeChart,
}: SizeRecommendationModalProps) {
  const [heightFeet, setHeightFeet] = useState("5");
  const [heightInches, setHeightInches] = useState("10");
  const [weightKg, setWeightKg] = useState("75");
  const [usualSize, setUsualSize] = useState<ProductSize>("L");
  const [fitPreference, setFitPreference] = useState<"slim" | "regular" | "relaxed">("regular");
  const [calculatedSize, setCalculatedSize] = useState<ProductSize | null>(null);

  const calculateRecommendation = () => {
    const totalInches = parseInt(heightFeet, 10) * 12 + parseInt(heightInches, 10);
    const weight = parseInt(weightKg, 10) || 70;

    let rec: ProductSize = "M";

    if (weight < 62 || totalInches < 66) {
      rec = fitPreference === "relaxed" ? "M" : "S";
    } else if (weight >= 62 && weight <= 72) {
      rec = fitPreference === "slim" ? "S" : fitPreference === "relaxed" ? "L" : "M";
    } else if (weight > 72 && weight <= 82) {
      rec = fitPreference === "slim" ? "M" : fitPreference === "relaxed" ? "XL" : "L";
    } else if (weight > 82 && weight <= 94) {
      rec = fitPreference === "slim" ? "L" : fitPreference === "relaxed" ? "XXL" : "XL";
    } else {
      rec = fitPreference === "slim" ? "XL" : fitPreference === "relaxed" ? "3XL" : "XXL";
    }

    // Weight influence of usual clothing size
    if (usualSize === "XXL" || usualSize === "3XL") {
      rec = weight > 85 ? usualSize : rec;
    }

    setCalculatedSize(rec);
  };

  const handleApply = (size: ProductSize) => {
    onSelectSize(size);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Find Your Recommended Size"
      maxWidth="lg"
    >
      <div className="flex flex-col gap-6 font-sans text-charcoal">
        <p className="text-xs text-charcoal-500 leading-relaxed font-light">
          Answer 3 simple questions below to get an instant tailored size recommendation for ABFASHION traditional menswear.
        </p>

        {/* Form Inputs */}
        <div className="flex flex-col gap-4">
          {/* Step 1: Height */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
              Step 1: Your Height
            </label>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={heightFeet}
                onChange={(e) => setHeightFeet(e.target.value)}
                className="bg-white border border-beige-border text-xs sm:text-sm p-2.5 focus:outline-none focus:border-wine"
              >
                <option value="5">5 Feet</option>
                <option value="6">6 Feet</option>
              </select>
              <select
                value={heightInches}
                onChange={(e) => setHeightInches(e.target.value)}
                className="bg-white border border-beige-border text-xs sm:text-sm p-2.5 focus:outline-none focus:border-wine"
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <option key={i} value={i.toString()}>
                    {i} Inches
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Step 2: Weight */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
              Step 2: Approximate Weight (kg)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="45"
                max="140"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g. 75"
                className="w-full bg-white border border-beige-border text-xs sm:text-sm p-2.5 focus:outline-none focus:border-wine"
              />
              <span className="text-xs text-charcoal-400 font-medium shrink-0">KG</span>
            </div>
          </div>

          {/* Step 3: Usual Shirt / T-Shirt Size */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
              Step 3: Usual Clothing Size
            </label>
            <div className="grid grid-cols-6 gap-2">
              {(["S", "M", "L", "XL", "XXL", "3XL"] as ProductSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setUsualSize(sz)}
                  className={cn(
                    "py-2 text-xs font-semibold uppercase border transition-colors",
                    usualSize === sz
                      ? "bg-wine text-white border-wine"
                      : "bg-white text-charcoal border-beige-border hover:border-charcoal"
                  )}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Fit Preference */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase tracking-wider text-charcoal font-semibold">
              Fit Preference (Optional)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "slim", label: "Slim Fit" },
                { id: "regular", label: "Regular Fit" },
                { id: "relaxed", label: "Relaxed Fit" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFitPreference(f.id as any)}
                  className={cn(
                    "py-2 text-xs font-medium uppercase border transition-colors text-center",
                    fitPreference === f.id
                      ? "bg-ivory border-wine text-wine font-semibold"
                      : "bg-white border-beige-border text-charcoal-600 hover:border-charcoal-400"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Calculate Action */}
        {!calculatedSize ? (
          <Button
            variant="primary"
            size="md"
            onClick={calculateRecommendation}
            className="w-full mt-2"
          >
            <Sparkles className="w-4 h-4 mr-2 text-gold" />
            <span>Get My Recommendation</span>
          </Button>
        ) : (
          /* Result Recommendation Box */
          <div className="p-4 bg-ivory border-2 border-wine/40 flex flex-col gap-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-luxury text-gold-dark font-semibold">
                Tailored Recommendation
              </span>
              <span className="text-xs bg-emerald-800 text-white px-2 py-0.5 font-medium">
                High Match
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-serif text-2xl sm:text-3xl text-charcoal font-normal">
                Recommended Size:
              </span>
              <span className="font-serif text-3xl sm:text-4xl text-wine font-bold">
                {calculatedSize}
              </span>
            </div>

            <p className="text-xs text-charcoal-600 font-light leading-relaxed">
              <strong>{calculatedSize}</strong> is the closest match based on your height ({heightFeet}′{heightInches}″), weight ({weightKg} kg), and usual {usualSize} size with a {fitPreference} ceremonial profile.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={() => handleApply(calculatedSize)}
                className="flex-1"
              >
                <Check className="w-4 h-4 mr-1.5" />
                <span>Select {calculatedSize}</span>
              </Button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSizeChart();
                }}
                className="text-xs text-charcoal-600 hover:text-wine font-medium uppercase tracking-wider underline px-2 py-1"
              >
                View Size Chart
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

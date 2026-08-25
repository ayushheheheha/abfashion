"use client";

import React from "react";
import { Modal } from "@/components/ui/Modal";

interface SizeChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  category?: string;
}

export function SizeChartModal({
  isOpen,
  onClose,
  category = "sherwanis",
}: SizeChartModalProps) {
  const isJacket = category === "nehru-jackets";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="ABFASHION Sizing Chart & Measurements"
      maxWidth="2xl"
    >
      <div className="flex flex-col gap-5 font-sans text-xs text-charcoal-600">
        <p className="leading-relaxed text-charcoal-500">
          All ABFASHION traditional menswear silhouettes are crafted with standard Indian ceremonial ease allowance (+3 to 4 inches over body measurement) for regal posture and effortless comfort during long rituals.
        </p>

        {/* Size Chart Table */}
        <div className="overflow-x-auto border border-beige shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-ivory border-b border-beige text-charcoal font-semibold uppercase tracking-wider text-[11px]">
                <th className="p-3">Standard Size</th>
                <th className="p-3">Chest (Inches)</th>
                <th className="p-3">Waist (Inches)</th>
                <th className="p-3">Shoulder (Inches)</th>
                <th className="p-3">{isJacket ? "Jacket Length" : "Garment Length"}</th>
                <th className="p-3">Approx. Fit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige bg-white">
              <tr className="hover:bg-ivory/40 transition-colors">
                <td className="p-3 font-bold text-wine">S (38)</td>
                <td className="p-3">38″ – 39″</td>
                <td className="p-3">32″ – 34″</td>
                <td className="p-3">17.5″</td>
                <td className="p-3">{isJacket ? "27.5″" : "40.0″"}</td>
                <td className="p-3 text-charcoal-500">Slim to Regular</td>
              </tr>
              <tr className="hover:bg-ivory/40 transition-colors">
                <td className="p-3 font-bold text-wine">M (40)</td>
                <td className="p-3">40″ – 41″</td>
                <td className="p-3">34″ – 36″</td>
                <td className="p-3">18.0″</td>
                <td className="p-3">{isJacket ? "28.0″" : "41.0″"}</td>
                <td className="p-3 text-charcoal-500">Standard Regular</td>
              </tr>
              <tr className="hover:bg-ivory/40 transition-colors">
                <td className="p-3 font-bold text-wine">L (42)</td>
                <td className="p-3">42″ – 43″</td>
                <td className="p-3">36″ – 38″</td>
                <td className="p-3">18.5″</td>
                <td className="p-3">{isJacket ? "28.5″" : "42.0″"}</td>
                <td className="p-3 text-charcoal-500">Standard Regular</td>
              </tr>
              <tr className="hover:bg-ivory/40 transition-colors">
                <td className="p-3 font-bold text-wine">XL (44)</td>
                <td className="p-3">44″ – 45″</td>
                <td className="p-3">38″ – 40″</td>
                <td className="p-3">19.0″</td>
                <td className="p-3">{isJacket ? "29.0″" : "42.5″"}</td>
                <td className="p-3 text-charcoal-500">Comfort Ease</td>
              </tr>
              <tr className="hover:bg-ivory/40 transition-colors">
                <td className="p-3 font-bold text-wine">XXL (46)</td>
                <td className="p-3">46″ – 47″</td>
                <td className="p-3">40″ – 42″</td>
                <td className="p-3">19.5″</td>
                <td className="p-3">{isJacket ? "29.5″" : "43.0″"}</td>
                <td className="p-3 text-charcoal-500">Comfort Ease</td>
              </tr>
              <tr className="hover:bg-ivory/40 transition-colors">
                <td className="p-3 font-bold text-wine">3XL (48)</td>
                <td className="p-3">48″ – 49″</td>
                <td className="p-3">42″ – 44″</td>
                <td className="p-3">20.0″</td>
                <td className="p-3">{isJacket ? "30.0″" : "43.5″"}</td>
                <td className="p-3 text-charcoal-500">Relaxed Fit</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Measuring Advice Callout */}
        <div className="p-3.5 bg-ivory border border-beige-border flex flex-col gap-1.5">
          <strong className="text-charcoal uppercase tracking-wider text-[11px]">
            How to measure:
          </strong>
          <ul className="list-disc pl-4 space-y-1 text-charcoal-500">
            <li><strong>Chest:</strong> Measure around the fullest part of your chest, keeping the tape horizontal under your arms.</li>
            <li><strong>Waist:</strong> Measure around your natural waistline where your trousers normally sit.</li>
            <li><strong>Note:</strong> All dimensions listed are approximate ceremonial ready garment sizes.</li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}

import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, options, error, id, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5 font-sans">
        {label && (
          <label htmlFor={selectId} className="text-xs uppercase tracking-wider text-charcoal font-medium">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <select
            id={selectId}
            ref={ref}
            className={cn(
              "w-full appearance-none bg-white border border-beige-border text-charcoal text-sm px-4 py-2.5 pr-10 transition-colors focus:outline-none focus:border-wine focus:ring-1 focus:ring-wine disabled:bg-ivory disabled:cursor-not-allowed cursor-pointer",
              error && "border-wine",
              className
            )}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3.5 w-4 h-4 text-charcoal-400 pointer-events-none" />
        </div>
        {error && <p className="text-xs text-wine font-medium">{error}</p>}
      </div>
    );
  }
);

Select.displayName = "Select";

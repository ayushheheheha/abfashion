import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5 font-sans">
        {label && (
          <label htmlFor={inputId} className="text-xs uppercase tracking-wider text-charcoal font-medium">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3.5 text-charcoal-400 pointer-events-none flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            className={cn(
              "w-full bg-white border border-beige-border text-charcoal text-sm px-4 py-2.5 transition-colors placeholder:text-charcoal-300 focus:outline-none focus:border-wine focus:ring-1 focus:ring-wine disabled:bg-ivory disabled:cursor-not-allowed",
              leftIcon && "pl-10",
              rightIcon && "pr-10",
              error && "border-wine focus:border-wine focus:ring-wine",
              className
            )}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3.5 text-charcoal-400 flex items-center">
              {rightIcon}
            </span>
          )}
        </div>
        {error && <p className="text-xs text-wine font-medium">{error}</p>}
        {helperText && !error && (
          <p className="text-xs text-charcoal-400">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

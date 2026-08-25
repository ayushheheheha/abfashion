import React from "react";
import { cn } from "@/lib/utils";
import { ButtonVariant, ButtonSize } from "@/types/common";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-200 tracking-wide select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none";

    const variantStyles: Record<ButtonVariant, string> = {
      primary:
        "bg-wine text-white hover:bg-wine-700 active:bg-wine-800 focus-visible:ring-wine-600 shadow-sm",
      secondary:
        "bg-ivory border border-wine/20 text-wine hover:bg-wine/5 hover:border-wine active:bg-wine/10 focus-visible:ring-wine-600",
      outline:
        "bg-transparent border border-gold text-charcoal hover:bg-gold/10 hover:border-gold-hover active:bg-gold/20 focus-visible:ring-gold",
      ghost:
        "bg-transparent text-charcoal hover:bg-charcoal/5 hover:text-wine active:bg-charcoal/10 focus-visible:ring-charcoal",
      gold:
        "bg-gold text-charcoal-900 font-semibold hover:bg-gold-light active:bg-gold-dark focus-visible:ring-gold shadow-sm",
      charcoal:
        "bg-charcoal text-white hover:bg-charcoal-700 active:bg-charcoal-800 focus-visible:ring-charcoal shadow-sm",
    };

    const sizeStyles: Record<ButtonSize, string> = {
      sm: "text-xs px-3.5 py-1.5 uppercase tracking-wider",
      md: "text-sm px-5 py-2.5 uppercase tracking-wider",
      lg: "text-base px-7 py-3.5 uppercase tracking-widest font-semibold",
      xl: "text-lg px-9 py-4 uppercase tracking-widest font-semibold",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading ? (
          <span className="inline-flex items-center gap-2">
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Processing...</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
            <span>{children}</span>
            {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

import React from "react";
import Link from "next/link";
import { ShoppingBag, Heart, Search, Sparkles } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  type?: "wishlist" | "cart" | "search" | "generic";
  title?: string;
  description?: string;
  actionText?: string;
  actionHref?: string;
  onActionClick?: () => void;
  className?: string;
}

export function EmptyState({
  type = "generic",
  title,
  description,
  actionText,
  actionHref = "/shop",
  onActionClick,
  className,
}: EmptyStateProps) {
  const defaults = {
    wishlist: {
      icon: <Heart className="w-10 h-10 text-gold stroke-[1.5]" />,
      title: "Your Wishlist is Empty",
      description:
        "Save your favourite sherwanis, kurta sets, and wedding ensembles to revisit anytime.",
      actionText: "Explore Collections",
    },
    cart: {
      icon: <ShoppingBag className="w-10 h-10 text-gold stroke-[1.5]" />,
      title: "Your Shopping Bag is Empty",
      description:
        "Discover traditional menswear tailored to perfection for your upcoming celebrations.",
      actionText: "Start Shopping",
    },
    search: {
      icon: <Search className="w-10 h-10 text-gold stroke-[1.5]" />,
      title: "No Results Found",
      description:
        "We couldn't find any traditional outfits matching your criteria. Try adjusting your keywords or filters.",
      actionText: "Browse All Outfits",
    },
    generic: {
      icon: <Sparkles className="w-10 h-10 text-gold stroke-[1.5]" />,
      title: "No Items Found",
      description: "Explore our latest festive and wedding arrivals.",
      actionText: "Explore Shop",
    },
  };

  const current = defaults[type];
  const finalTitle = title || current.title;
  const finalDesc = description || current.description;
  const finalActionText = actionText || current.actionText;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-16 px-4 max-w-md mx-auto font-sans",
        className
      )}
    >
      <div className="w-20 h-20 bg-ivory border border-gold/30 rounded-full flex items-center justify-center mb-6 shadow-sm">
        {current.icon}
      </div>

      <h3 className="text-2xl font-serif text-charcoal font-medium mb-2.5">
        {finalTitle}
      </h3>

      <p className="text-sm text-charcoal-400 font-light leading-relaxed mb-8">
        {finalDesc}
      </p>

      {onActionClick ? (
        <Button variant="primary" size="md" onClick={onActionClick}>
          {finalActionText}
        </Button>
      ) : (
        <Link href={actionHref}>
          <Button variant="primary" size="md">
            {finalActionText}
          </Button>
        </Link>
      )}
    </div>
  );
}

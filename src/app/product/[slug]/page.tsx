import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import {
  getStorefrontProductBySlug,
  getStorefrontRelatedProducts,
} from "@/lib/actions/storefront-actions";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await getStorefrontProductBySlug(params.slug);
  if (!product) {
    return {
      title: "Product Not Found | ABFASHION",
    };
  }
  return {
    title: `${product.name} | ABFASHION Traditional Menswear`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getStorefrontProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getStorefrontRelatedProducts(
    product.category,
    product.id,
    4
  );

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}

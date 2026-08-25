import React from "react";
import { notFound } from "next/navigation";
import { PRODUCTS } from "@/data/products";
import { ProductForm } from "@/components/admin/ProductForm";

interface EditProductPageProps {
  params: {
    id: string;
  };
}

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    id: product.id,
  }));
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const product = PRODUCTS.find((p) => p.id === params.id) || PRODUCTS[0];

  return (
    <div>
      <ProductForm initialProduct={product} isEditing={true} />
    </div>
  );
}

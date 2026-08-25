import React from "react";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { getAdminProductById } from "@/lib/actions/product-actions";

export const dynamic = "force-dynamic";

interface EditProductPageProps {
  params: {
    id: string;
  };
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const product = await getAdminProductById(params.id);

  if (!product) {
    notFound();
  }

  return (
    <div>
      <ProductForm initialProduct={product} isEditing={true} />
    </div>
  );
}

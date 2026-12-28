import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/ProductForm";

export default function AdminEdit() {
  const { id } = useParams<{ id: string }>();
  return (
    <div>
      <Link
        to="/eh-admin/products"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>
      <h2 className="text-2xl font-bold mb-6">Edit Product</h2>
      <ProductForm productId={id} />
    </div>
  );
}

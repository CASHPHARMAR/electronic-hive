import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/ProductForm";

export default function AdminNew() {
  return (
    <div>
      <Link
        to="/eh-admin/products"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>
      <h2 className="text-2xl font-bold mb-6">Add Product</h2>
      <ProductForm />
    </div>
  );
}

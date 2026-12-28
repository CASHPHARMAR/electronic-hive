import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  CheckCircle,
  XCircle,
  Star,
  Laptop,
  Headphones,
  Wallet,
  Plus,
  ArrowRight,
  Pencil,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatGHS } from "@/lib/whatsapp";
import type { Tables } from "@/integrations/supabase/types";

type Product = Tables<"products">;

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setProducts(data ?? []);
        setLoading(false);
      });
  }, []);

  const available = products.filter((p) => p.status === "available");
  const sold = products.filter((p) => p.status === "sold");
  const featured = products.filter((p) => p.featured);
  const laptops = products.filter((p) => p.category === "laptop").length;
  const accessories = products.filter((p) => p.category === "accessory").length;
  const availableValue = available.reduce((sum, p) => sum + Number(p.price || 0), 0);
  const recent = products.slice(0, 5);

  const statCards = [
    { label: "Total products", value: products.length, icon: Package, color: "text-foreground" },
    { label: "Available", value: available.length, icon: CheckCircle, color: "text-success" },
    { label: "Sold", value: sold.length, icon: XCircle, color: "text-destructive" },
    { label: "Featured", value: featured.length, icon: Star, color: "text-highlight" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Overview</h2>
          <p className="text-sm text-muted-foreground">Quick snapshot of your store inventory.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm">
            <Link to="/eh-admin/new">
              <Plus className="h-4 w-4 mr-1" /> Add Product
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/eh-admin/products">
              Manage Products <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((c) => (
              <div
                key={c.label}
                className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">{c.label}</p>
                  <c.icon className={`h-5 w-5 ${c.color}`} />
                </div>
                <p className="text-3xl font-bold">{c.value}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">Available stock value</p>
                <Wallet className="h-5 w-5 text-highlight" />
              </div>
              <p className="text-2xl font-bold text-primary">{formatGHS(availableValue)}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">Laptops</p>
                <Laptop className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">{laptops}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">Accessories</p>
                <Headphones className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">{accessories}</p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="font-semibold">Recently Added</h3>
              <Link to="/eh-admin/products" className="text-xs text-highlight hover:underline">
                View all
              </Link>
            </div>
            {recent.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-muted-foreground mb-4">No products added yet.</p>
                <Button asChild size="sm">
                  <Link to="/eh-admin/new">
                    <Plus className="h-4 w-4 mr-1" /> Add your first product
                  </Link>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recent.map((p) => {
                  const hasImg = Boolean(p.images?.[0]);
                  return (
                    <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                      {hasImg ? (
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-11 w-11 rounded-lg border border-border flex-shrink-0 object-cover bg-muted"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-lg border border-border flex-shrink-0 bg-secondary/50 flex items-center justify-center p-1">
                          <BrandLogo className="h-full w-full" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{p.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatGHS(p.price)} · <span className="capitalize">{p.category}</span>
                        </p>
                      </div>
                      <Badge
                        className={
                          p.status === "sold"
                            ? "bg-destructive text-destructive-foreground"
                            : "bg-success text-success-foreground"
                        }
                      >
                        {p.status}
                      </Badge>
                      <Button asChild size="icon" variant="ghost" aria-label={`Edit ${p.name}`}>
                        <Link to={`/eh-admin/edit/${p.id}`}>
                          <Pencil className="h-4 w-4" />
                        </Link>
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

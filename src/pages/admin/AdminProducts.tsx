import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  CheckCheck,
  RotateCcw,
  Star,
  Search,
  X,
  ExternalLink,
  Plus,
  Copy,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { formatGHS } from "@/lib/whatsapp";
import type { Tables } from "@/integrations/supabase/types";

type Product = Tables<"products">;
type FilterTab = "all" | "available" | "sold" | "featured";

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<FilterTab>("all");
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);

  const load = () => {
    setLoading(true);
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setProducts(data ?? []);
        setLoading(false);
      });
  };

  useEffect(load, []);

  const counts = useMemo(
    () => ({
      all: products.length,
      available: products.filter((p) => p.status === "available").length,
      sold: products.filter((p) => p.status === "sold").length,
      featured: products.filter((p) => p.featured).length,
    }),
    [products],
  );

  const filtered = useMemo(() => {
    let list = products;
    if (tab === "available") list = list.filter((p) => p.status === "available");
    else if (tab === "sold") list = list.filter((p) => p.status === "sold");
    else if (tab === "featured") list = list.filter((p) => p.featured);
    const qq = query.trim().toLowerCase();
    if (qq) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(qq) ||
          p.category.toLowerCase().includes(qq) ||
          (p.processor ?? "").toLowerCase().includes(qq),
      );
    }
    return list;
  }, [products, tab, query]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const { error } = await supabase.from("products").delete().eq("id", pendingDelete.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Deleted");
      load();
    }
    setPendingDelete(null);
  };

  const toggleStatus = async (id: string, current: string) => {
    const next = current === "sold" ? "available" : "sold";
    const { error } = await supabase.from("products").update({ status: next }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success(`Marked as ${next}`);
      load();
    }
  };

  const toggleFeatured = async (id: string, current: boolean) => {
    const { error } = await supabase.from("products").update({ featured: !current }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success(!current ? "Added to featured" : "Removed from featured");
      load();
    }
  };

  const duplicateProduct = async (p: Product) => {
    const { error } = await supabase.from("products").insert({
      name: `${p.name} (Copy)`,
      price: p.price,
      category: p.category,
      processor: p.processor,
      ram: p.ram,
      storage: p.storage,
      condition: p.condition,
      description: p.description,
      images: p.images,
      status: "available",
      featured: false,
    });
    if (error) toast.error(error.message);
    else {
      toast.success("Product duplicated");
      load();
    }
  };

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: `All (${counts.all})` },
    { key: "available", label: `Available (${counts.available})` },
    { key: "sold", label: `Sold (${counts.sold})` },
    { key: "featured", label: `Featured (${counts.featured})` },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="pl-9 pr-8 bg-card"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button asChild size="sm">
          <Link to="/eh-admin/new">
            <Plus className="h-4 w-4 mr-1" /> Add Product
          </Link>
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {tabs.map((t) => (
          <Button
            key={t.key}
            size="sm"
            variant={tab === t.key ? "default" : "outline"}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      <div className="rounded-xl border border-border overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50">
              <tr>
                <th className="text-left p-3">Product</th>
                <th className="text-left p-3">Price</th>
                <th className="text-left p-3">Category</th>
                <th className="text-left p-3">Status</th>
                <th className="text-right p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="p-3" colSpan={5}>
                      <Skeleton className="h-10 w-full" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-muted-foreground">
                    {products.length === 0 ? "No products yet." : "No products match your filter."}
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const hasImg = Boolean(p.images?.[0]);
                  return (
                    <tr key={p.id} className="border-t border-border hover:bg-secondary/20">
                      <td className="p-3">
                        <div className="flex items-center gap-3 min-w-[200px]">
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
                          <div className="min-w-0">
                            <p className="font-medium truncate">{p.name}</p>
                            {p.condition && (
                              <p className="text-xs text-muted-foreground capitalize">
                                {p.condition}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-3 font-medium whitespace-nowrap">{formatGHS(p.price)}</td>
                      <td className="p-3 capitalize">{p.category}</td>
                      <td className="p-3">
                        <Badge
                          className={
                            p.status === "sold"
                              ? "bg-destructive text-destructive-foreground"
                              : "bg-success text-success-foreground"
                          }
                        >
                          {p.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-right space-x-1 whitespace-nowrap">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => toggleFeatured(p.id, p.featured)}
                          title={p.featured ? "Remove featured" : "Mark featured"}
                          aria-label={p.featured ? "Remove featured" : "Mark featured"}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              p.featured ? "text-highlight fill-current" : "text-muted-foreground"
                            }`}
                          />
                        </Button>
                        <Button
                          size="sm"
                          variant={p.status === "sold" ? "outline" : "secondary"}
                          onClick={() => toggleStatus(p.id, p.status)}
                          title={p.status === "sold" ? "Mark as available" : "Mark as sold"}
                        >
                          {p.status === "sold" ? (
                            <>
                              <RotateCcw className="h-4 w-4 mr-1" /> Available
                            </>
                          ) : (
                            <>
                              <CheckCheck className="h-4 w-4 mr-1" /> Sold
                            </>
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => duplicateProduct(p)}
                          title="Duplicate"
                          aria-label="Duplicate"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          asChild
                          size="icon"
                          variant="ghost"
                          title="View live"
                          aria-label="View live"
                        >
                          <Link to={`/product/${p.id}`} target="_blank" rel="noopener">
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button asChild size="icon" variant="ghost" title="Edit" aria-label="Edit">
                          <Link to={`/eh-admin/edit/${p.id}`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setPendingDelete(p)}
                          title="Delete"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove{" "}
              <span className="font-medium text-foreground">{pendingDelete?.name}</span> from your
              store. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

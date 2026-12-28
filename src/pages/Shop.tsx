import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X, MessageCircle, SlidersHorizontal } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard } from "@/components/ProductCard";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { whatsappLink } from "@/lib/whatsapp";
import type { Tables } from "@/integrations/supabase/types";

type Cat = "all" | "laptop" | "accessory";
type ConditionFilter = "all" | "new" | "used";
type Sort = "newest" | "price_asc" | "price_desc";
type PriceFilter = "all" | "lt3000" | "3000_6000" | "gt6000";

const CATS: Cat[] = ["all", "laptop", "accessory"];
const CONDITIONS: ConditionFilter[] = ["all", "new", "used"];
const SORTS: Sort[] = ["newest", "price_asc", "price_desc"];
const PRICES: PriceFilter[] = ["all", "lt3000", "3000_6000", "gt6000"];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = (
    CATS.includes(searchParams.get("category") as Cat) ? searchParams.get("category") : "all"
  ) as Cat;
  const condition = (
    CONDITIONS.includes(searchParams.get("condition") as ConditionFilter)
      ? searchParams.get("condition")
      : "all"
  ) as ConditionFilter;
  const sort = (
    SORTS.includes(searchParams.get("sort") as Sort) ? searchParams.get("sort") : "newest"
  ) as Sort;
  const price = (
    PRICES.includes(searchParams.get("price") as PriceFilter) ? searchParams.get("price") : "all"
  ) as PriceFilter;
  const q = searchParams.get("q") ?? "";

  const [products, setProducts] = useState<Tables<"products">[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(q);

  useEffect(() => {
    setQuery(q);
  }, [q]);

  useEffect(() => {
    setLoading(true);
    supabase
      .from("products")
      .select("*")
      .eq("status", "available")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setProducts(data ?? []);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    let list = products;
    if (category !== "all") list = list.filter((p) => p.category === category);
    if (condition !== "all") {
      list = list.filter((p) => (p.condition ?? "").toLowerCase() === condition);
    }
    const qq = query.trim().toLowerCase();
    if (qq) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(qq) ||
          (p.processor ?? "").toLowerCase().includes(qq) ||
          (p.ram ?? "").toLowerCase().includes(qq) ||
          (p.storage ?? "").toLowerCase().includes(qq) ||
          (p.description ?? "").toLowerCase().includes(qq),
      );
    }
    if (price !== "all") {
      list = list.filter((p) => {
        const pr = Number(p.price);
        if (price === "lt3000") return pr < 3000;
        if (price === "3000_6000") return pr >= 3000 && pr <= 6000;
        return pr > 6000;
      });
    }
    const sorted = [...list];
    if (sort === "price_asc") sorted.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === "price_desc") sorted.sort((a, b) => Number(b.price) - Number(a.price));
    return sorted;
  }, [products, category, condition, query, price, sort]);

  const updateParam = (key: string, value: string | undefined) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === "all" || value === "newest") next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );
  };

  const hasActiveFilters =
    category !== "all" ||
    condition !== "all" ||
    price !== "all" ||
    sort !== "newest" ||
    query.trim().length > 0;

  const clearFilters = () => {
    setQuery("");
    setSearchParams({}, { replace: true });
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam("q", query.trim() || undefined);
  };

  const handleSearchChange = (value: string) => {
    setQuery(value);
    updateParam("q", value.trim() || undefined);
  };

  return (
    <SiteLayout>
      <Seo
        title="Shop Laptops & Accessories"
        description="Browse all available laptops and accessories at ElectronicHive Ghana. Filter by price, category, condition, and order on WhatsApp."
      />
      <section className="container mx-auto px-4 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-4xl font-bold mb-2">Shop</h1>
            <p className="text-muted-foreground">All available laptops and accessories.</p>
          </div>
          {!loading && (
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span>
                {filtered.length} {filtered.length === 1 ? "item" : "items"}
                {hasActiveFilters && products.length > 0 ? ` of ${products.length}` : ""}
              </span>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2">
                  <X className="h-3.5 w-3.5 mr-1" /> Clear filters
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card/60 p-4 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <form onSubmit={submitSearch} className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search laptops, RAM, processors…"
                className="pl-9 pr-8 bg-background"
                maxLength={80}
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => handleSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>
            <div className="flex gap-2 flex-wrap">
              {CATS.map((c) => (
                <Button
                  key={c}
                  variant={category === c ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateParam("category", c)}
                >
                  {c === "all" ? "All" : c === "laptop" ? "Laptops" : "Accessories"}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between pt-3 border-t border-border/70">
            <div className="flex gap-2 flex-wrap items-center">
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Price:
              </span>
              {(
                [
                  ["all", "All"],
                  ["lt3000", "Under 3,000"],
                  ["3000_6000", "3,000 – 6,000"],
                  ["gt6000", "6,000+"],
                ] as const
              ).map(([key, label]) => (
                <Button
                  key={key}
                  variant={price === key ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateParam("price", key)}
                >
                  {label}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex gap-1.5 items-center">
                <span className="text-xs text-muted-foreground mr-1">Condition:</span>
                {CONDITIONS.map((c) => (
                  <Button
                    key={c}
                    variant={condition === c ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateParam("condition", c)}
                  >
                    {c === "all" ? "All" : c === "new" ? "New" : "Used"}
                  </Button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Sort:</span>
                <Select value={sort} onValueChange={(v) => updateParam("sort", v)}>
                  <SelectTrigger className="w-[175px] h-9 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-card overflow-hidden">
                <Skeleton className="aspect-[4/3] w-full" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-8 w-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 md:p-14 text-center max-w-xl mx-auto">
            <h2 className="text-xl font-bold mb-2">
              {products.length === 0 ? "Stock updates daily" : "No matching products"}
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {products.length === 0
                ? "Our catalog is being updated right now. Message us on WhatsApp and we'll send today's available laptops and prices."
                : "Try clearing a filter or message us directly — we may have what you're looking for in stock."}
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Button asChild className="bg-success text-success-foreground hover:bg-success/90">
                <a href={whatsappLink()} target="_blank" rel="noopener">
                  <MessageCircle className="h-4 w-4 mr-1" /> Request on WhatsApp
                </a>
              </Button>
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

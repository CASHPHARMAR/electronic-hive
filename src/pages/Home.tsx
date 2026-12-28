import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Tag,
  Truck,
  Star,
  Laptop,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard } from "@/components/ProductCard";
import { Seo } from "@/components/Seo";
import { BrandLogo } from "@/components/BrandLogo";
import {
  CONTACT_EMAIL,
  DELIVERY_TAGLINE,
  LOCATION_DISPLAY,
  LOGO_URL,
  PHONE_E164,
  SITE_NAME,
  whatsappLink,
} from "@/lib/whatsapp";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export default function Home() {
  const [featured, setFeatured] = useState<Tables<"products">[]>([]);
  const [recent, setRecent] = useState<Tables<"products">[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      supabase
        .from("products")
        .select("*")
        .eq("featured", true)
        .eq("status", "available")
        .limit(8)
        .then(({ data }) => setFeatured(data ?? [])),
      supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(4)
        .then(({ data }) => setRecent(data ?? [])),
    ]).finally(() => setLoaded(true));
  }, []);

  const hasAnyProducts = featured.length > 0 || recent.length > 0;

  return (
    <SiteLayout>
      <Seo
        title={`${SITE_NAME} — Affordable Laptops & Accessories in Ghana`}
        description={`Tested laptops & accessories at ${LOCATION_DISPLAY}. Fair prices, ${DELIVERY_TAGLINE.toLowerCase()}, WhatsApp ordering.`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Store",
          name: SITE_NAME,
          description: `Affordable laptops & accessories in Ghana — tested, trusted, ${DELIVERY_TAGLINE.toLowerCase()}.`,
          address: {
            "@type": "PostalAddress",
            streetAddress: LOCATION_DISPLAY,
            addressLocality: "Accra",
            addressCountry: "GH",
          },
          telephone: PHONE_E164,
          email: CONTACT_EMAIL,
          image: typeof window !== "undefined" ? `${window.location.origin}${LOGO_URL}` : LOGO_URL,
          url: typeof window !== "undefined" ? window.location.origin : "",
        }}
      />
      <section
        className="relative overflow-hidden border-b border-border"
        style={{ background: "var(--gradient-subtle)" }}
      >
        <div className="container mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-foreground px-3 py-1 text-xs font-medium mb-4 border border-border">
              <Star className="h-3 w-3 text-highlight fill-current" /> {LOCATION_DISPLAY}
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
              Electronic<span className="text-highlight">Hive</span>
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-md">
              Affordable laptops & accessories in Ghana — tested, reliable, with{" "}
              {DELIVERY_TAGLINE.toLowerCase()}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="shadow-[var(--shadow-elegant)]">
                <Link to="/shop">
                  <Laptop className="h-4 w-4 mr-1" /> Shop Laptops
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="bg-success text-success-foreground hover:bg-success/90"
              >
                <a href={whatsappLink()} target="_blank" rel="noopener">
                  <MessageCircle className="h-4 w-4 mr-1" /> Chat on WhatsApp
                </a>
              </Button>
            </div>
          </div>
          <div className="relative">
            <div
              className="absolute inset-4 -z-10 rounded-3xl blur-3xl opacity-25 dark:opacity-15"
              style={{ background: "var(--highlight)" }}
            />
            <div className="rounded-2xl border border-border/80 ring-1 ring-highlight/20 bg-card/80 backdrop-blur-sm p-8 md:p-10 shadow-[var(--shadow-elegant)] flex items-center justify-center">
              <BrandLogo className="w-full max-w-sm h-auto" />
            </div>
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container mx-auto px-4 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold">Featured Products</h2>
              <p className="text-muted-foreground">Hand-picked deals you'll love</p>
            </div>
            <Link
              to="/shop"
              className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {loaded && !hasAnyProducts && (
        <section className="container mx-auto px-4 pt-14">
          <div className="rounded-2xl border border-border bg-card p-8 md:p-10 text-center shadow-[var(--shadow-card)]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-highlight/15 text-highlight px-3 py-1 text-xs font-semibold mb-3">
              <Laptop className="h-3.5 w-3.5" /> New stock drops daily
            </span>
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Looking for a laptop today?</h2>
            <p className="text-sm md:text-base text-muted-foreground max-w-lg mx-auto mb-6">
              Our online catalog is updating right now. Message us on WhatsApp for today's tested
              laptops, specs, and prices.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-success text-success-foreground hover:bg-success/90"
              >
                <a href={whatsappLink()} target="_blank" rel="noopener">
                  <MessageCircle className="h-4 w-4 mr-1" /> Ask for Today's Stock
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/shop">Browse Shop</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      <section className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-8 text-center">Shop by Category</h2>
        <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Link
            to="/shop?category=laptop"
            className="group relative overflow-hidden rounded-2xl border border-border p-8 bg-card hover:border-highlight/50 hover:shadow-[var(--shadow-elegant)] transition-all"
          >
            <Laptop className="h-10 w-10 text-primary mb-3" />
            <h3 className="text-xl font-bold">Laptops</h3>
            <p className="text-sm text-muted-foreground">
              Reliable laptops for work, school & gaming.
            </p>
            <ArrowRight className="absolute top-6 right-6 h-5 w-5 text-muted-foreground group-hover:text-highlight transition-colors" />
          </Link>
          <Link
            to="/shop?category=accessory"
            className="group relative overflow-hidden rounded-2xl border border-border p-8 bg-card hover:border-highlight/50 hover:shadow-[var(--shadow-elegant)] transition-all"
          >
            <Headphones className="h-10 w-10 text-primary mb-3" />
            <h3 className="text-xl font-bold">Accessories</h3>
            <p className="text-sm text-muted-foreground">Chargers, mice, headphones & more.</p>
            <ArrowRight className="absolute top-6 right-6 h-5 w-5 text-muted-foreground group-hover:text-highlight transition-colors" />
          </Link>
        </div>
      </section>

      <section className="bg-secondary/40 py-16 mt-8">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-10 text-center">Why Choose Us</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: "Tested & Reliable",
                text: "Every device is fully tested before sale.",
              },
              {
                icon: Tag,
                title: "Affordable Prices",
                text: "Fair pricing with no hidden fees.",
              },
              {
                icon: Truck,
                title: DELIVERY_TAGLINE,
                text: "Fast delivery across Ghana from Accra-circle shiphouse.",
              },
              {
                icon: Star,
                title: "Trusted Seller",
                text: "Direct WhatsApp support from Accra.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-xl bg-card border border-border p-6 text-center shadow-[var(--shadow-card)]"
              >
                <f.icon className="h-8 w-8 text-highlight mx-auto mb-3" />
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {recent.length > 0 && (
        <section className="container mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold mb-8">Recently Added</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {recent.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="container mx-auto px-4 py-16">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-primary text-primary-foreground dark:bg-card dark:text-foreground dark:border-highlight/30 p-10 md:p-16 text-center shadow-[var(--shadow-elegant)]">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full blur-3xl opacity-20"
            style={{ background: "var(--highlight)" }}
          />
          <h2 className="relative text-3xl md:text-4xl font-bold mb-3">
            Ready to get your laptop?
          </h2>
          <p className="relative opacity-85 mb-6">
            Message us on WhatsApp — we reply within minutes.
          </p>
          <Button
            asChild
            size="lg"
            className="relative bg-success text-success-foreground hover:bg-success/90"
          >
            <a href={whatsappLink()} target="_blank" rel="noopener">
              <MessageCircle className="h-4 w-4 mr-1" /> Message Us on WhatsApp
            </a>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}

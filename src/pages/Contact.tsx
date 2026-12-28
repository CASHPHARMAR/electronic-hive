import { MessageCircle, Phone, Mail, MapPin, Clock, Truck } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Seo } from "@/components/Seo";
import { BrandLogo } from "@/components/BrandLogo";
import {
  CONTACT_EMAIL,
  DELIVERY_TAGLINE,
  LOCATION_DISPLAY,
  MAPS_URL,
  PHONE_DISPLAY,
  SITE_NAME,
  emailHref,
  phoneHref,
  whatsappLink,
} from "@/lib/whatsapp";

export default function Contact() {
  return (
    <SiteLayout>
      <Seo
        title="Contact Us"
        description={`Reach ${SITE_NAME} on WhatsApp, phone (${PHONE_DISPLAY}), or email (${CONTACT_EMAIL}). Located at ${LOCATION_DISPLAY} — ${DELIVERY_TAGLINE.toLowerCase()}.`}
      />
      <section className="container mx-auto px-4 py-16 max-w-2xl">
        <div className="flex items-center gap-4 mb-8">
          <BrandLogo className="h-20 w-20 flex-shrink-0" />
          <div>
            <h1 className="text-4xl font-bold mb-1">Get in Touch</h1>
            <p className="text-muted-foreground">
              We reply within minutes. Reach out via WhatsApp, phone, or email.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-4 p-5 rounded-xl border border-border bg-card hover:shadow-[var(--shadow-elegant)] transition-all"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success text-success-foreground">
              <MessageCircle />
            </span>
            <div>
              <p className="font-semibold">WhatsApp</p>
              <p className="text-sm text-muted-foreground">{PHONE_DISPLAY} — tap to chat</p>
            </div>
          </a>
          <a
            href={phoneHref()}
            className="flex items-center gap-4 p-5 rounded-xl border border-border bg-card hover:shadow-[var(--shadow-elegant)] transition-all"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Phone />
            </span>
            <div>
              <p className="font-semibold">Phone</p>
              <p className="text-sm text-muted-foreground">{PHONE_DISPLAY}</p>
            </div>
          </a>
          <a
            href={emailHref()}
            className="flex items-center gap-4 p-5 rounded-xl border border-border bg-card hover:shadow-[var(--shadow-elegant)] transition-all"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground flex-shrink-0">
              <Mail />
            </span>
            <div className="min-w-0">
              <p className="font-semibold">Email</p>
              <p className="text-sm text-muted-foreground break-all">{CONTACT_EMAIL}</p>
            </div>
          </a>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-4 p-5 rounded-xl border border-border bg-card hover:shadow-[var(--shadow-elegant)] transition-all"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <MapPin />
            </span>
            <div>
              <p className="font-semibold">Location</p>
              <p className="text-sm text-muted-foreground">
                {LOCATION_DISPLAY} — tap for directions
              </p>
            </div>
          </a>
          <div className="flex items-center gap-4 p-5 rounded-xl border border-border bg-card">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Truck />
            </span>
            <div>
              <p className="font-semibold">Delivery</p>
              <p className="text-sm text-muted-foreground">{DELIVERY_TAGLINE}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-5 rounded-xl border border-border bg-card">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Clock />
            </span>
            <div>
              <p className="font-semibold">Response time</p>
              <p className="text-sm text-muted-foreground">We reply within minutes</p>
            </div>
          </div>
        </div>
        <div className="mt-8">
          <Button
            asChild
            size="lg"
            className="w-full bg-success text-success-foreground hover:bg-success/90"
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

import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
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

export function Footer() {
  return (
    <footer className="border-t border-border bg-secondary/30 mt-16 pb-20 md:pb-0">
      <div className="container mx-auto px-4 py-10 grid gap-8 md:grid-cols-3 text-sm">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
            <BrandLogo className="h-12 w-12" />
            <span className="font-bold text-base">{SITE_NAME}</span>
          </Link>
          <p className="text-muted-foreground">
            Affordable laptops & accessories in Ghana. Tested, trusted,{" "}
            {DELIVERY_TAGLINE.toLowerCase()}.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold mb-3">Contact</h3>
          <a
            href={phoneHref()}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary"
          >
            <Phone className="h-4 w-4" /> {PHONE_DISPLAY}
          </a>
          <a
            href={emailHref()}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary break-all"
          >
            <Mail className="h-4 w-4 flex-shrink-0" /> {CONTACT_EMAIL}
          </a>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-2 text-muted-foreground hover:text-primary"
          >
            <MapPin className="h-4 w-4 flex-shrink-0" /> {LOCATION_DISPLAY}
          </a>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-2 text-success hover:underline"
          >
            <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
          </a>
        </div>
        <div>
          <h3 className="font-semibold mb-3">Quick Links</h3>
          <ul className="space-y-1 text-muted-foreground">
            <li>
              <Link to="/shop" className="hover:text-primary">
                Shop
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-primary">
                About
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-primary">
                FAQ
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-primary">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
      </div>
    </footer>
  );
}

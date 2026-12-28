export const SITE_NAME = "ElectronicHive";
export const LOGO_URL = "/assets/aistudio/electrohive_7be54a06.jpeg";
export const LOGO_DARK_URL = "/assets/electrohive-logo-dark.png";
export const LOGO_LIGHT_URL = "/assets/electrohive-logo-light.png";

export const PHONE_DISPLAY = "+233547944448";
export const PHONE_E164 = "+233547944448";
export const WHATSAPP_NUMBER = "233547944448";
export const CONTACT_EMAIL = "theophilusakomanyi54@gmail.com";

export const LOCATION_DISPLAY = "Accra-circle shiphouse";
export const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Accra+Circle+Shiphouse+Ghana";
export const DELIVERY_TAGLINE = "Nationwide Delivery";

export function whatsappLink(productName?: string, options?: { url?: string; price?: number }) {
  if (productName) {
    const url = options?.url ?? (typeof window !== "undefined" ? window.location.href : "");
    const priceLine = options?.price ? `\nPrice: ${formatGHS(options.price)}` : "";
    const linkLine = url ? `\nLink: ${url}` : "";
    const text = `Hi ${SITE_NAME} 👋\nI'm interested in *${productName}*.${priceLine}${linkLine}\nIs it still available?`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi ${SITE_NAME}!`)}`;
}

export function phoneHref() {
  return `tel:${PHONE_E164}`;
}

export function emailHref() {
  return `mailto:${CONTACT_EMAIL}`;
}

export function formatGHS(price: number) {
  return `GHS ${Number(price).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

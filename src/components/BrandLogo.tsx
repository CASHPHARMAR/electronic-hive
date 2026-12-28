import { LOGO_DARK_URL, LOGO_LIGHT_URL, SITE_NAME } from "@/lib/whatsapp";

export function BrandLogo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <>
      <img
        src={LOGO_DARK_URL}
        alt={SITE_NAME}
        className={`object-contain dark:hidden ${className}`}
      />
      <img
        src={LOGO_LIGHT_URL}
        alt={SITE_NAME}
        className={`hidden object-contain dark:block ${className}`}
      />
    </>
  );
}

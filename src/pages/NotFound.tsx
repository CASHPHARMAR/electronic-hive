import { Link } from "react-router-dom";
import { SiteLayout } from "@/components/SiteLayout";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <SiteLayout>
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 flex justify-center">
            <BrandLogo className="h-24 w-24" />
          </div>
          <h1 className="text-7xl font-extrabold text-highlight">404</h1>
          <h2 className="mt-3 text-xl font-semibold">Page not found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The page you're looking for doesn't exist or may have moved.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link to="/">Go home</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/shop">Browse shop</Link>
            </Button>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}

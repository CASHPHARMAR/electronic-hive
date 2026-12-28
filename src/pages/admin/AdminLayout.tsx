import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  LogOut,
  LayoutDashboard,
  Plus,
  Package,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandLogo } from "@/components/BrandLogo";
import { supabase } from "@/integrations/supabase/client";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/whatsapp";
import { toast } from "sonner";

const ADMIN_EMAILS = [CONTACT_EMAIL.toLowerCase()];
const SUPABASE_CONFIGURED = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);

const NAV = [
  { to: "/eh-admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/eh-admin/products", label: "Products", icon: Package },
  { to: "/eh-admin/new", label: "Add Product", icon: Plus },
];

export default function AdminLayout({ defaultPreview = false }: { defaultPreview?: boolean }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [previewMode, setPreviewMode] = useState(() => !SUPABASE_CONFIGURED);

  const checkAccess = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      setAuthed(false);
      setIsAdmin(false);
      setUserEmail("");
      setLoading(false);
      return;
    }
    setAuthed(true);
    const currentEmail = session.user.email?.toLowerCase() ?? "";
    setUserEmail(currentEmail);
    const inWhitelist = ADMIN_EMAILS.includes(currentEmail);
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin")
      .maybeSingle();
    setIsAdmin(inWhitelist || !!roleRow);
    setLoading(false);
  };

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      checkAccess();
    });
    checkAccess();
    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (error) toast.error(error.message);
    else toast.success("Signed in");
  };

  const sendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Enter your email");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });
    setSubmitting(false);
    if (error) toast.error(error.message);
    else toast.success("Password reset email sent. Check your inbox.");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <SiteLayout>
        <div className="container mx-auto flex min-h-[50vh] items-center justify-center p-12 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading admin panel…
        </div>
      </SiteLayout>
    );
  }

  const inPreview = !SUPABASE_CONFIGURED && previewMode;

  if (!authed && !inPreview) {
    return (
      <SiteLayout>
        <div className="container mx-auto px-4 py-16 max-w-md">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-[var(--shadow-elegant)]">
            <div className="flex flex-col items-center text-center mb-6">
              <BrandLogo className="h-16 w-16 mb-4" />
              <h1 className="text-2xl font-bold">{resetMode ? "Reset Password" : "Admin Login"}</h1>
              <p className="text-muted-foreground mt-1 text-sm">
                {resetMode
                  ? "Enter your admin email to receive a reset link."
                  : `Sign in to manage ${SITE_NAME} products.`}
              </p>
            </div>

            {!SUPABASE_CONFIGURED && (
              <div className="mb-5 space-y-3 rounded-lg border border-highlight/40 bg-highlight/10 p-3 text-xs text-foreground">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 text-highlight flex-shrink-0 mt-0.5" />
                  <span>
                    Supabase isn't connected in this environment yet. Add{" "}
                    <strong>VITE_SUPABASE_URL</strong> and{" "}
                    <strong>VITE_SUPABASE_PUBLISHABLE_KEY</strong> in Vercel to enable admin
                    sign-in.
                  </span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => setPreviewMode(true)}
                >
                  Preview Admin Panel
                </Button>
              </div>
            )}

            <form onSubmit={resetMode ? sendReset : signIn} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin-email">Email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="bg-background"
                />
              </div>
              {!resetMode && (
                <div className="space-y-1.5">
                  <Label htmlFor="admin-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pr-10 bg-background"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {resetMode ? "Send Reset Email" : "Sign In"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => setResetMode((v) => !v)}
              >
                {resetMode ? "Back to Sign In" : "Forgot password?"}
              </Button>
            </form>
            <p className="mt-5 text-xs text-muted-foreground text-center">
              Admin access is restricted to authorized accounts.
            </p>
          </div>
        </div>
      </SiteLayout>
    );
  }

  if (!isAdmin && !inPreview) {
    return (
      <SiteLayout>
        <div className="container mx-auto px-4 py-16 max-w-md">
          <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-[var(--shadow-card)]">
            <h1 className="text-2xl font-bold mb-2">Not authorized</h1>
            <p className="text-muted-foreground text-sm mb-6">
              Your account ({userEmail || "unknown"}) does not have admin access.
            </p>
            <Button onClick={signOut} variant="outline">
              Sign Out
            </Button>
          </div>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="container mx-auto px-4 py-8">
        {inPreview && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-highlight/40 bg-highlight/10 px-4 py-2.5 text-xs">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-highlight flex-shrink-0" />
              Preview mode — connect Supabase to sign in and save changes.
            </span>
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2.5"
              onClick={() => {
                setPreviewMode(false);
                if (defaultPreview) navigate("/eh-admin");
              }}
            >
              View Login Screen
            </Button>
          </div>
        )}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-border">
          <div>
            <h1 className="text-3xl font-bold">
              Admin <span className="text-highlight">Panel</span>
            </h1>
            {userEmail ? (
              <p className="text-xs text-muted-foreground mt-1">{userEmail}</p>
            ) : (
              inPreview && <p className="text-xs text-muted-foreground mt-1">Preview Mode</p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {NAV.map((n) => {
              const target = defaultPreview ? n.to.replace("/eh-admin", "/eh-admin-preview") : n.to;
              return (
                <Button key={n.to} asChild variant="ghost" size="sm" className="px-0">
                  <NavLink
                    to={target}
                    end={n.end}
                    className={({ isActive }) =>
                      `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-accent text-highlight"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                      }`
                    }
                  >
                    <n.icon className="h-4 w-4 mr-1.5" /> {n.label}
                  </NavLink>
                </Button>
              );
            })}
            {inPreview ? (
              <Button
                onClick={() => {
                  setPreviewMode(false);
                  if (defaultPreview) navigate("/eh-admin");
                }}
                variant="outline"
                size="sm"
              >
                <LogOut className="h-4 w-4 mr-1.5" /> View Login Screen
              </Button>
            ) : (
              <Button onClick={signOut} variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-1.5" /> Sign Out
              </Button>
            )}
          </div>
        </div>
        <Outlet />
      </div>
    </SiteLayout>
  );
}

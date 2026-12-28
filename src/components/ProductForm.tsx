import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, X, Star, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

type FormState = {
  name: string;
  price: string;
  category: string;
  processor: string;
  ram: string;
  storage: string;
  condition: string;
  description: string;
  status: string;
  featured: boolean;
  images: string[];
};

const empty: FormState = {
  name: "",
  price: "",
  category: "laptop",
  processor: "",
  ram: "",
  storage: "",
  condition: "used",
  description: "",
  status: "available",
  featured: false,
  images: [],
};

async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82),
    );
    if (!blob || blob.size >= file.size) return file;
    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

export function ProductForm({ productId }: { productId?: string }) {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(empty);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!productId) return;
    supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .maybeSingle()
      .then(({ data }) => {
        if (data)
          setForm({
            name: data.name,
            price: String(data.price),
            category: data.category,
            processor: data.processor ?? "",
            ram: data.ram ?? "",
            storage: data.storage ?? "",
            condition: data.condition ?? "used",
            description: data.description ?? "",
            status: data.status,
            featured: data.featured,
            images: data.images ?? [],
          });
      });
  }, [productId]);

  const update = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const uploaded: string[] = [];
    for (const rawFile of Array.from(files)) {
      const file = await compressImage(rawFile);
      const path = `${crypto.randomUUID()}-${file.name}`;
      const { error } = await supabase.storage.from("products").upload(path, file);
      if (error) {
        toast.error(error.message);
        continue;
      }
      const { data } = supabase.storage.from("products").getPublicUrl(path);
      if (data.publicUrl) uploaded.push(data.publicUrl);
    }
    if (uploaded.length) update("images", [...form.images, ...uploaded]);
    setUploading(false);
  };

  const removeImage = (i: number) =>
    update(
      "images",
      form.images.filter((_, idx) => idx !== i),
    );

  const setAsCover = (i: number) => {
    if (i === 0) return;
    const next = [...form.images];
    const [picked] = next.splice(i, 1);
    next.unshift(picked);
    update("images", next);
  };

  const moveImage = (i: number, delta: -1 | 1) => {
    const target = i + delta;
    if (target < 0 || target >= form.images.length) return;
    const next = [...form.images];
    [next[i], next[target]] = [next[target], next[i]];
    update("images", next);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(form.price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error("Enter a valid price (0 or higher)");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      price: numericPrice,
      category: form.category,
      processor: form.processor.trim() || null,
      ram: form.ram.trim() || null,
      storage: form.storage.trim() || null,
      condition: form.condition,
      description: form.description.trim() || null,
      status: form.status,
      featured: form.featured,
      images: form.images,
    };
    const { error } = productId
      ? await supabase.from("products").update(payload).eq("id", productId)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(productId ? "Updated" : "Published");
    navigate("/eh-admin/products");
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-6 max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-1.5">
          <Label>Name</Label>
          <Input
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className="bg-background"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Price (GHS)</Label>
          <Input
            type="number"
            min="0"
            step="any"
            required
            value={form.price}
            onChange={(e) => update("price", e.target.value)}
            className="bg-background"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={(v) => update("category", v)}>
            <SelectTrigger className="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="laptop">Laptop</SelectItem>
              <SelectItem value="accessory">Accessory</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Processor</Label>
          <Input
            value={form.processor}
            onChange={(e) => update("processor", e.target.value)}
            placeholder="e.g. Core i5 11th Gen"
            className="bg-background"
          />
        </div>
        <div className="space-y-1.5">
          <Label>RAM</Label>
          <Input
            value={form.ram}
            onChange={(e) => update("ram", e.target.value)}
            placeholder="e.g. 16GB"
            className="bg-background"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Storage</Label>
          <Input
            value={form.storage}
            onChange={(e) => update("storage", e.target.value)}
            placeholder="e.g. 512GB SSD"
            className="bg-background"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Condition</Label>
          <Select value={form.condition} onValueChange={(v) => update("condition", v)}>
            <SelectTrigger className="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="used">Used</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={form.status} onValueChange={(v) => update("status", v)}>
            <SelectTrigger className="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2 space-y-1.5">
          <Label>Description</Label>
          <Textarea
            rows={4}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            className="bg-background"
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-3 pt-1">
          <Switch checked={form.featured} onCheckedChange={(v) => update("featured", v)} />
          <Label className="cursor-pointer">Featured product</Label>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Images</Label>
          <span className="text-xs text-muted-foreground">
            Auto-compressed on upload · first image is the cover
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          {form.images.map((src, i) => (
            <div
              key={`${src}-${i}`}
              className={`relative h-24 w-24 rounded-lg overflow-hidden border-2 ${
                i === 0 ? "border-highlight" : "border-border"
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
              {i === 0 ? (
                <span className="absolute bottom-0 inset-x-0 bg-highlight text-highlight-foreground text-[10px] font-semibold text-center py-0.5">
                  Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setAsCover(i)}
                  title="Set as cover image"
                  aria-label="Set as cover image"
                  className="absolute top-1 left-1 bg-background/90 text-foreground hover:text-highlight rounded-full p-0.5"
                >
                  <Star className="h-3 w-3" />
                </button>
              )}
              {form.images.length > 1 && (
                <div className="absolute bottom-1 right-1 flex gap-0.5">
                  {i > 0 && (
                    <button
                      type="button"
                      onClick={() => moveImage(i, -1)}
                      aria-label="Move image left"
                      className="bg-background/90 text-foreground hover:text-highlight rounded-full p-0.5"
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                  )}
                  {i < form.images.length - 1 && (
                    <button
                      type="button"
                      onClick={() => moveImage(i, 1)}
                      aria-label="Move image right"
                      className="bg-background/90 text-foreground hover:text-highlight rounded-full p-0.5"
                    >
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={() => removeImage(i)}
                aria-label="Remove image"
                className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          <label className="h-24 w-24 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer text-muted-foreground hover:border-highlight hover:text-highlight transition-colors bg-background">
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Upload className="h-5 w-5" />
            )}
            <span className="text-xs mt-1">{uploading ? "Uploading" : "Upload"}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              disabled={uploading}
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" size="lg" disabled={saving || uploading}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {productId ? "Save changes" : "Publish"}
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          disabled={saving}
          onClick={() => navigate("/eh-admin/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

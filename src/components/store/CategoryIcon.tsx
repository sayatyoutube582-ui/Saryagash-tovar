import { Droplets, Flower2, Leaf, Shirt, Sparkles, SprayCan, Palette } from "lucide-react";

export function CategoryIcon({ slug, className = "h-6 w-6" }: { slug: string; className?: string }) {
  const s = slug.toLowerCase();
  const Icon = s.includes("laundry")
    ? Shirt
    : s.includes("clean") || s.includes("household")
      ? Sparkles
      : s.includes("personal")
        ? Droplets
        : s.includes("cosmetic")
          ? Palette
          : s.includes("perfum")
            ? SprayCan
            : s.includes("supplement") || s.includes("food")
              ? Leaf
              : Flower2;
  return <Icon className={className} />;
}

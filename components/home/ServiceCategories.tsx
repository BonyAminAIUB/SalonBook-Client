import Link from "next/link";
import {
  Brush,
  Droplet,
  Flower2,
  Leaf,
  Palette,
  Scissors,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { categories, type Category } from "@/lib/data/services";

const icons: Record<Category["icon"], LucideIcon> = {
  scissors: Scissors,
  palette: Palette,
  droplet: Droplet,
  sparkles: Sparkles,
  brush: Brush,
  flower: Flower2,
  leaf: Leaf,
};

export default function ServiceCategories() {
  return (
    <section className="bg-sand py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
          Explore by Category
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-6 text-[#7b7169]">
          Browse all seven salon specialties to find the exact treatment your routine
          calls for.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = icons[category.icon];
            return (
              <Link
                key={category.slug}
                href={`/services?category=${category.slug}`}
                className="flex items-center gap-3 rounded-lg border border-[#e9e0d4] bg-white px-4 py-4 transition-colors hover:border-primary hover:shadow-[0_6px_20px_rgba(34,29,26,0.06)]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f8eaee] text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-medium text-ink">{category.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

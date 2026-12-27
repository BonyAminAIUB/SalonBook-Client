/**
 * Shared service shapes and static category metadata for SalonBook.
 * Service records themselves are always fetched from the Express API
 * (home Featured Services + the `/services` catalog).
 */
export type ServiceCardData = {
  /** Mongo `_id` for API services. */
  id: string;
  serviceName: string;
  category: string;
  price: number;
  duration: number; // minutes
  description: string;
  image: string;
};

export type Service = ServiceCardData & {
  status: "active" | "inactive";
};

export type Category = {
  name: string;
  slug: string;
  icon: "scissors" | "palette" | "droplet" | "sparkles" | "brush" | "flower" | "leaf";
};

export const categories: Category[] = [
  { name: "Haircut & Styling", slug: "haircut-styling", icon: "scissors" },
  { name: "Hair Coloring", slug: "hair-coloring", icon: "palette" },
  { name: "Hair Treatment", slug: "hair-treatment", icon: "droplet" },
  { name: "Facial & Skincare", slug: "facial-skincare", icon: "sparkles" },
  { name: "Makeup", slug: "makeup", icon: "brush" },
  { name: "Manicure & Pedicure", slug: "manicure-pedicure", icon: "flower" },
  { name: "Spa & Massage", slug: "spa-massage", icon: "leaf" },
];

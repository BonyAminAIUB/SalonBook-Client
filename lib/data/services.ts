/**
 * Shared service shape used by the static home page data and by the
 * `/services` catalog (which fetches the same fields from the SalonBook API).
 */
export type ServiceCardData = {
  /** Mongo `_id` for API services, slug for the static home page data. */
  id: string;
  serviceName: string;
  category: string;
  price: number;
  duration: number; // minutes
  description: string;
  image: string;
};

/**
 * Static placeholder data for the home page.
 * TODO (next task): replace with real data fetched from the SalonBook REST API (MongoDB).
 */
export type Service = ServiceCardData & {
  status: "active" | "inactive";
};

export const services: Service[] = [
  {
    id: "signature-haircut-blowout",
    serviceName: "Signature Haircut & Blowout",
    category: "Haircut & Styling",
    price: 65,
    duration: 45,
    description:
      "Tailored precision cut, soothing botanical scalp wash, and a glossy, voluminous signature blowout.",
    image: "/images/service-haircut.jpg",
    status: "active",
  },
  {
    id: "hydrating-gold-facial",
    serviceName: "Hydrating Gold Facial",
    category: "Facial & Skincare",
    price: 95,
    duration: 60,
    description:
      "Deep enzymatic cleanse, hyaluronic infusion, and sculpted lymphatic massage for luminous skin.",
    image: "/images/service-facial.jpg",
    status: "active",
  },
  {
    id: "balayage-hair-coloring",
    serviceName: "Balayage Hair Coloring",
    category: "Hair Coloring",
    price: 140,
    duration: 120,
    description:
      "Hand-painted dimensional highlights with bond-protecting gloss and seamless sun-kissed blending.",
    image: "/images/service-balayage.jpg",
    status: "active",
  },
  {
    id: "bridal-soft-glam-makeup",
    serviceName: "Bridal Soft Glam Makeup",
    category: "Makeup",
    price: 110,
    duration: 75,
    description:
      "Luminous skin prep, soft-focus complexion artistry, and long-wear lash and lip styling.",
    image: "/images/service-makeup.jpg",
    status: "active",
  },
  {
    id: "deluxe-gel-mani-pedi",
    serviceName: "Deluxe Gel Mani-Pedi",
    category: "Manicure & Pedicure",
    price: 75,
    duration: 60,
    description:
      "Detailed cuticle care, warm mineral soak, sugar exfoliation, and chip-resistant builder gel polish.",
    image: "/images/service-manicure.jpg",
    status: "active",
  },
  {
    id: "aromatherapy-full-body-spa",
    serviceName: "Aromatherapy Full Body Spa",
    category: "Spa & Massage",
    price: 125,
    duration: 90,
    description:
      "Warm essential oil tension release, hot stone back therapy, and restorative eucalyptus steam.",
    image: "/images/service-spa.jpg",
    status: "active",
  },
];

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

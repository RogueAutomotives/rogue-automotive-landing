import { Sparkles, Car, Key, type LucideIcon } from "lucide-react";

export type BusinessLineStatus = "live" | "soon";

export interface BusinessLine {
  key: "wash" | "sales" | "rentals";
  name: string;
  tagline: string;
  blurb: string;
  features: string[];
  status: BusinessLineStatus;
  route: string;
  icon: LucideIcon;
  /** Tailwind gradient classes, shown under the photo while it loads. */
  gradient: string;
  /** Real photo for the card header. */
  image: string;
  /** Card link label: says where the tap goes. */
  cta: string;
}

export const BUSINESS_LINES: BusinessLine[] = [
  {
    key: "wash",
    name: "Wash & Detailing",
    tagline: "Showroom-clean, every time",
    blurb:
      "Interior and exterior detailing, ceramic coating and paint correction, booked online in under a minute with the price up front. Washes are walk-in.",
    features: ["Walk-in wash & vac, no appointment", "Detail packages, Bronze to Platinum", "Ceramic coating: 3 levels", "Paint correction"],
    cta: "See prices & book",
    status: "live",
    route: "/car-wash",
    icon: Sparkles,
    gradient: "from-rogue-dark via-rogue-charcoal to-rogue-red-dark",
    image: "/offer-media/sealant-hero.jpg",
  },
  {
    key: "sales",
    name: "Car Sales",
    tagline: "Quality vehicles, fairly priced",
    blurb:
      "Hand-picked, inspected vehicles ready for Jamaican roads — with honest pricing and trade-ins welcome.",
    features: ["Inspected & guaranteed", "Fair, transparent pricing", "Trade-ins welcome"],
    cta: "See cars for sale",
    status: "live",
    route: "/car-sales",
    icon: Car,
    gradient: "from-rogue-dark via-rogue-charcoal to-rogue-slate",
    image: "/lovable-uploads/sale-2016-land-rover-discovery-sport.jpg",
  },
  {
    key: "rentals",
    name: "Car Rentals",
    tagline: "Flexible wheels, any occasion",
    blurb:
      "Daily and weekly rentals with insurance included and round-the-clock support — for business or pleasure.",
    features: ["Daily & weekly rates", "Insurance included", "24/7 support"],
    cta: "See the car & book",
    status: "live",
    route: "/car-rentals",
    icon: Key,
    gradient: "from-rogue-dark via-rogue-charcoal to-rogue-slate",
    image: "/lovable-uploads/rental-honda-accord-1.jpg",
  },
];

export const STATUS_LABEL: Record<BusinessLineStatus, string> = {
  live: "Available now",
  soon: "Coming soon",
};

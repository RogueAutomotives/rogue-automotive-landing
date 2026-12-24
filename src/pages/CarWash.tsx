import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { Check, ArrowRight, Sparkles, MessageCircle, Gem, Wand2, ShieldCheck, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import SubPageNav from "@/components/SubPageNav";
import Footer from "@/components/Footer";
import BeforeAfterGallery from "@/components/BeforeAfterGallery";
import Testimonials from "@/components/Testimonials";
import AppShowcase from "@/components/AppShowcase";
import Lounge from "@/components/Lounge";
import JoinCommunity from "@/components/JoinCommunity";
import MobileActionBar from "@/components/MobileActionBar";
import { bookingUrl, whatsappUrl } from "@/lib/links";
import { trackEvent } from "@/lib/metaPixel";
import { getDetailingPackages } from "@/lib/api";

// Curated marketing copy per tier (the API stores inclusions as prose; we present
// them as bullets here). Keyed by the tier's service name so live data drives
// price / featured / ordering while the presentation stays polished.
const TIER_CONTENT: Record<string, { blurb: string; points: string[] }> = {
  "Bronze Detail": {
    blurb: "Entry-level detailing for when you want more than a standard wash.",
    points: ["Foam pre-wash + contact wash", "Wheels & tyres cleaned and dressed", "Full interior vacuum", "Seat steam & shampoo", "Interior surfaces + UV protection", "Streak-free glass"],
  },
  "Silver Detail": {
    blurb: "Our recommended entry-level detail — a deeper clean inside and out.",
    points: ["Everything in Bronze", "Iron fallout removal + deep wheels", "Roof (headliner) & door deep clean", "Air-vent detailing", "Seat & carpet steam and shampoo", "Plastic & vinyl rejuvenation"],
  },
  "Gold Detail": {
    blurb: "Best value — a big step up in appearance and lasting protection, inside and out.",
    points: ["Everything in Silver", "Full clay-bar decontamination", "Engine-bay wipe-down", "Plastic restoration treatment", "Ceramic spray + gloss enhancement"],
  },
  "Platinum Paint Enhancement Detail": {
    blurb: "Paint enhancement — machine-polished gloss and a showroom-quality finish.",
    points: ["Everything in Gold", "Single-stage machine polish", "Swirl-mark reduction", "Paint gloss restoration", "Premium protection"],
  },
};

// Shown only if the live catalog can't be reached, so the marketing page never
// renders an empty pricing section.
const FALLBACK_TIERS = [
  { name: "Bronze Detail", featured: false },
  { name: "Silver Detail", featured: false },
  { name: "Gold Detail", featured: true },
  { name: "Platinum Paint Enhancement Detail", featured: false },
];

const formatFrom = (price: number) => `From J$${price.toLocaleString()}`;

interface PackageCardData {
  name: string;
  blurb: string;
  points: string[];
  featured: boolean;
  price?: number;
  serviceId?: string;
}

const PackagesSection = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["detailing-packages"],
    queryFn: getDetailingPackages,
    staleTime: 1000 * 60 * 10,
  });

  const live = data ?? [];
  const cards: PackageCardData[] =
    live.length > 0
      ? live.map((p) => ({
          name: p.name,
          blurb: TIER_CONTENT[p.name]?.blurb ?? p.description,
          points: TIER_CONTENT[p.name]?.points ?? [],
          featured: p.isFeatured,
          price: p.basePrice,
          serviceId: p.id,
        }))
      : FALLBACK_TIERS.map((t) => ({
          name: t.name,
          blurb: TIER_CONTENT[t.name]?.blurb ?? "",
          points: TIER_CONTENT[t.name]?.points ?? [],
          featured: t.featured,
        }));

  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-rogue-red font-montserrat font-semibold tracking-[0.2em] text-xs uppercase mb-3">
            Packages
          </p>
          <h2 className="text-3xl sm:text-4xl font-montserrat font-bold text-rogue-charcoal">
            Pick your level of clean
          </h2>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 max-w-6xl mx-auto">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 max-w-6xl mx-auto">
            {cards.map((pkg) => (
              <div
                key={pkg.name}
                className={`relative flex flex-col rounded-2xl p-6 border transition-all duration-300 hover:-translate-y-1 ${
                  pkg.featured
                    ? "border-rogue-red shadow-xl ring-1 ring-rogue-red/20"
                    : "border-slate-200 shadow-sm hover:shadow-lg"
                }`}
              >
                {pkg.featured && (
                  <span className="absolute -top-3 left-6 text-[11px] font-montserrat font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full bg-rogue-red text-white">
                    Most popular
                  </span>
                )}
                <h3 className="text-xl font-montserrat font-bold text-rogue-charcoal mb-1">{pkg.name}</h3>
                {pkg.price !== undefined && (
                  <p className="text-2xl font-montserrat font-bold text-rogue-red mb-2">{formatFrom(pkg.price)}</p>
                )}
                <p className="text-sm text-rogue-slate mb-4 leading-relaxed">{pkg.blurb}</p>
                <ul className="space-y-1.5 mb-6">
                  {pkg.points.map((pt) => (
                    <li key={pt} className="flex items-center text-sm text-rogue-slate">
                      <Check className="h-4 w-4 text-rogue-red mr-2 flex-shrink-0" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <a
                  href={bookingUrl("/book-a-detail", {
                    campaign: "car-wash",
                    content: `pkg-${pkg.name}`,
                    service: pkg.serviceId,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto"
                >
                  <Button
                    className={`w-full rounded-full font-montserrat font-semibold ${
                      pkg.featured
                        ? "bg-rogue-red hover:bg-rogue-red-dark text-white"
                        : "bg-rogue-charcoal hover:bg-rogue-dark text-white"
                    }`}
                  >
                    Book now
                  </Button>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// Quote-based premium services (no fixed catalog price). Each routes into the
// booking app, where a specialist assesses the vehicle and quotes on the spot —
// except those flagged comingSoon, which we don't offer yet.
interface SpecialistService {
  slug: string;
  name: string;
  icon: typeof Gem;
  blurb: string;
  points: string[];
  comingSoon?: boolean;
  /** Name-slug of the catalog service — the booking app prefix-matches it to preselect. */
  serviceSlug?: string;
}

const SPECIALIST_SERVICES: SpecialistService[] = [
  {
    slug: "paint-correction",
    serviceSlug: "two-step-paint-correction",
    name: "Paint Correction",
    icon: Wand2,
    blurb: "Multi-stage machine polishing that removes swirls, scratches and oxidation for a flawless finish.",
    points: ["Removes swirls & light scratches", "Restores depth and clarity", "Ideal prep before ceramic", "Showroom-level gloss"],
  },
  {
    slug: "ambient-lighting",
    serviceSlug: "ambient-light-installation",
    name: "Ambient Light Installation",
    icon: Lightbulb,
    blurb: "Multi-zone LED ambient lighting for your cabin — dash, doors, footwells and console, colour-controlled from your phone.",
    points: ["Multi-zone LED coverage", "App / remote colour control", "Hidden, OEM-look wiring", "From J$30,000 · ~1.5 hours"],
  },
  {
    slug: "ppf",
    name: "Paint Protection Film",
    icon: ShieldCheck,
    blurb: "A clear, self-healing film that shields high-impact areas from rock chips, scratches and road debris.",
    points: ["Guards against rock chips", "Self-healing top layer", "Preserves resale value", "Virtually invisible"],
    // Not offered yet — we don't have the tools/materials in-house for PPF.
    comingSoon: true,
  },
];

// Ceramic protection ladder — mirrors the live booking catalog exactly.
// All three book online at a fixed price by vehicle size (coatings since 2026-11-24).
interface CeramicTier {
  name: string;
  duration: string;
  price: string;
  priceNote: string;
  blurb: string;
  points: string[];
  featured?: boolean;
  bookingContent: string;
  /** Name-slug of the catalog service — the booking app prefix-matches it to preselect. */
  serviceSlug: string;
}

const CERAMIC_TIERS: CeramicTier[] = [
  {
    name: "Ceramic Spray Sealant",
    duration: "6–12 weeks",
    price: "J$18,000",
    priceNote: "fixed price — book online",
    blurb: "Entry ceramic protection. The perfect gloss top-up between details.",
    points: ["Full decontamination wash", "Clay-bar treatment", "Hydrophobic spray sealant", "~2 hours"],
    bookingContent: "ceramic-spray-sealant",
    serviceSlug: "ceramic-spray-sealant",
  },
  {
    name: "Ceramic Coating",
    duration: "1 year",
    price: "From J$60,000",
    priceNote: "cars · SUVs more · book online, 30% deposit",
    blurb: "Serious protection for daily drivers — a true single-layer ceramic coating.",
    points: ["Clay-bar decontamination", "Machine prep + IPA wipe-down", "Single-layer ceramic coating", "UV resistance · ~4 hours"],
    featured: true,
    bookingContent: "ceramic-12-month",
    serviceSlug: "ceramic-coating-1",
  },
  {
    name: "Ceramic Coating Pro",
    duration: "3 years",
    price: "From J$100,000",
    priceNote: "cars · SUVs more · book online, 30% deposit",
    blurb: "Our flagship: true 9H-rated, two-layer ceramic. Warrantied.",
    points: ["Clay-bar decontamination", "Paint-correction prep", "Two-layer 9H ceramic", "Warrantied · ~6 hours"],
    bookingContent: "ceramic-pro",
    serviceSlug: "ceramic-coating-pro",
  },
];

const CeramicTiers = () => (
  <section className="py-16 sm:py-20 bg-white">
    <div className="container mx-auto px-4 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-rogue-red font-montserrat font-semibold tracking-[0.2em] text-xs uppercase mb-3">
          Ceramic protection
        </p>
        <h2 className="text-3xl sm:text-4xl font-montserrat font-bold text-rogue-charcoal">
          Pick your protection window
        </h2>
        <p className="text-base text-rogue-slate mt-3 leading-relaxed">
          Every tier includes clay-bar decontamination, so the ceramic bonds to clean paint —
          the difference is how long the protection lasts.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 max-w-5xl mx-auto">
        {CERAMIC_TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`relative flex flex-col rounded-2xl p-6 border transition-all duration-300 bg-white shadow-sm hover:shadow-lg hover:-translate-y-1 ${
              tier.featured ? "border-2 border-rogue-red" : "border-slate-200"
            }`}
          >
            {tier.featured && (
              <span className="absolute top-4 right-4 text-[11px] font-montserrat font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full bg-rogue-red text-white">
                Most popular
              </span>
            )}
            <p className="font-montserrat font-semibold text-xs uppercase tracking-[0.15em] text-rogue-red mb-1">
              {tier.duration}
            </p>
            <h3 className="text-xl font-montserrat font-bold text-rogue-charcoal mb-1">{tier.name}</h3>
            <p className="text-sm text-rogue-slate mb-4 leading-relaxed">{tier.blurb}</p>
            <p className="font-montserrat font-bold text-2xl text-rogue-charcoal">{tier.price}</p>
            <p className="text-xs text-rogue-slate mb-4">{tier.priceNote}</p>
            <ul className="space-y-1.5 mb-6">
              {tier.points.map((pt) => (
                <li key={pt} className="flex items-start text-sm text-rogue-slate">
                  <Check className="h-4 w-4 text-rogue-red mr-2 mt-0.5 flex-shrink-0" />
                  {pt}
                </li>
              ))}
            </ul>
            <a
              href={bookingUrl("/book-a-detail", {
                campaign: "car-wash",
                content: tier.bookingContent,
                service: tier.serviceSlug,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto"
            >
              <Button
                className={`w-full rounded-full font-montserrat font-semibold text-white ${
                  tier.featured
                    ? "bg-rogue-red hover:bg-rogue-red-dark"
                    : "bg-rogue-charcoal hover:bg-rogue-dark"
                }`}
              >
                Book now
              </Button>
            </a>
          </div>
        ))}
      </div>
      <p className="text-xs text-rogue-slate text-center max-w-2xl mx-auto mt-6">
        Coating prices assume paint in normal condition. Heavy swirls or scratches that need paint correction are quoted
        separately.
      </p>
    </div>
  </section>
);

const SpecialistServices = () => (
  <section className="py-16 sm:py-20 bg-slate-50">
    <div className="container mx-auto px-4 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-rogue-red font-montserrat font-semibold tracking-[0.2em] text-xs uppercase mb-3">
          Specialist services
        </p>
        <h2 className="text-3xl sm:text-4xl font-montserrat font-bold text-rogue-charcoal">
          Signature paint &amp; protection
        </h2>
        <p className="text-base text-rogue-slate mt-3 leading-relaxed">
          These are tailored to your vehicle and quoted after a free inspection — no fixed price. Start a
          request and a specialist will assess your car and quote on the spot.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 max-w-5xl mx-auto">
        {SPECIALIST_SERVICES.map((service) => {
          const Icon = service.icon;
          return (
            <div
              key={service.slug}
              className={`relative flex flex-col rounded-2xl p-6 border transition-all duration-300 ${
                service.comingSoon
                  ? "bg-slate-50 border-slate-200"
                  : "bg-white border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1"
              }`}
            >
              {service.comingSoon && (
                <span className="absolute top-4 right-4 text-[11px] font-montserrat font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full bg-slate-200 text-rogue-charcoal">
                  Coming soon
                </span>
              )}
              <div className="w-11 h-11 rounded-xl bg-rogue-red/10 flex items-center justify-center mb-4">
                <Icon className="h-6 w-6 text-rogue-red" strokeWidth={1.75} />
              </div>
              <h3 className="text-xl font-montserrat font-bold text-rogue-charcoal mb-1">{service.name}</h3>
              <p className="text-sm text-rogue-slate mb-4 leading-relaxed">{service.blurb}</p>
              <ul className="space-y-1.5 mb-6">
                {service.points.map((pt) => (
                  <li key={pt} className="flex items-start text-sm text-rogue-slate">
                    <Check className="h-4 w-4 text-rogue-red mr-2 mt-0.5 flex-shrink-0" />
                    {pt}
                  </li>
                ))}
              </ul>
              {service.comingSoon ? (
                <div className="mt-auto w-full rounded-full py-2.5 text-center font-montserrat font-semibold bg-slate-200 text-rogue-slate">
                  Coming soon
                </div>
              ) : (
                <a
                  href={bookingUrl("/book-a-detail", {
                    campaign: "car-wash",
                    content: `specialist-${service.slug}`,
                    service: service.serviceSlug,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto"
                >
                  <Button className="w-full rounded-full font-montserrat font-semibold bg-rogue-charcoal hover:bg-rogue-dark text-white">
                    Request a quote
                  </Button>
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

const CarWash = () => {
  // Ad optimisation signal: this is the page paid Instagram traffic lands on,
  // so a view here is the top of the measurable funnel and the densest event
  // we can report back to Meta. Fires once per mount.
  useEffect(() => {
    trackEvent("ViewContent", { content_name: "Car Wash & Detailing" });
  }, []);

  return (
  <>
    <Helmet>
      <title>Car Wash &amp; Detailing in Kingston | Rogue Automotive</title>
      <meta
        name="description"
        content="Walk-in washes and detail packages from Bronze to Platinum, plus ceramic coating, paint correction and ambient lighting. See prices and book a detail online."
      />
      <link rel="canonical" href="https://www.rogueautomotiveja.com/car-wash/" />
    </Helmet>

    <div className="min-h-screen bg-white font-roboto">
      {/* Membership is what this page grows — the body already carries plenty
          of "Book a Detail" CTAs, so the sticky header pushes the free account. */}
      <SubPageNav cta="signup" campaign="car-wash" />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-rogue-dark via-rogue-charcoal to-rogue-red-dark text-white">
        <div className="absolute inset-0 bg-rogue-dark/20" />
        <div className="relative container mx-auto px-4 sm:px-6 py-20 sm:py-28 max-w-3xl">
          <span className="inline-flex items-center text-[11px] font-montserrat font-semibold uppercase tracking-wide px-3 py-1 rounded-full bg-rogue-red text-white mb-6">
            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
            Available now
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-montserrat font-bold mb-5 leading-[1.05]">
            Wash &amp; Detailing
          </h1>
          <p className="text-lg sm:text-xl text-white/85 mb-8 leading-relaxed max-w-xl">
            Washes are walk-in, no appointment needed. Details, ceramic coating and paint correction are
            booked online in under a minute, with the price shown up front.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <a href={bookingUrl("/book-a-detail", { campaign: "car-wash", content: "hero" })} target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="w-full sm:w-auto bg-rogue-red hover:bg-rogue-red-dark text-white border-0 px-7 py-6 text-base font-montserrat font-semibold rounded-full group">
                Book a Detail
                <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </a>
            <a href={whatsappUrl("Hi Rogue Automotive — I'd like to ask about detailing.")} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-white/5 hover:bg-white/10 text-white border-white/30 px-7 py-6 text-base font-montserrat font-semibold rounded-full">
                <MessageCircle className="mr-2 h-5 w-5" />
                Ask on WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Packages (live from the catalog) */}
      <PackagesSection />

      {/* Ceramic protection ladder — three duration tiers, clay decontamination in all */}
      <CeramicTiers />

      {/* Quote-based premium services: paint correction, PPF */}
      <SpecialistServices />

      {/* App features showcase — booking, loyalty, saved vehicles, pay, vouchers */}
      <AppShowcase />

      {/* Real before/after gallery (hidden if none available) */}
      <BeforeAfterGallery />

      {/* The lounge — comfort, food & drink, free wifi */}
      <Lounge />

      {/* Real testimonials (hidden if none available) */}
      <Testimonials />

      {/* Join the community — sign-up CTA */}
      <JoinCommunity />

      <Footer />
      <MobileActionBar campaign="car-wash" />
    </div>
  </>
  );
};

export default CarWash;

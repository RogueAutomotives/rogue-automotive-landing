import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Camera, Check, Droplets, RotateCcw, ShieldCheck } from "lucide-react";
import Footer from "@/components/Footer";
import { OfferCta, OfferFinePrint, OfferHero, OfferSteps } from "@/components/offers/OfferParts";
import { bookingUrl } from "@/lib/links";
import { trackEvent } from "@/lib/metaPixel";

/**
 * Showroom Package page: two-step paint correction + ceramic coating, sold as an
 * offer rather than a price tag (result + core + bonuses + risk reversal).
 * Demar set this up 2026-12-26: regular size-priced coating + J$40k for the
 * correction, no end date. The bonuses and the beading guarantee apply ONLY to
 * these two packages, not to the coatings on their own or the December specials.
 *
 * The booking app pre-selects a service from ?service=<GUID>.
 */

const OFFER = "showroom-package";
const jmd = (n: number) => `J$${Math.round(n).toLocaleString()}`;

// Live catalog prices (Dec 26, 2026). Keep in step with the admin catalog.
const PACKAGES = [
  {
    name: "Correction + 3-Year Coating",
    tag: "Most protection",
    id: "5417e1eb-7e5b-441d-890c-d39367e4a9d6",
    prices: { car: 140000, compactSuv: 155000, large: 170000 },
    separate: { car: 150000, compactSuv: 172500, large: 190000 },
    featured: true,
  },
  {
    name: "Correction + 1-Year Coating",
    tag: "Best value",
    id: "8a98c381-4ba8-45ca-82fe-486ecb27bd12",
    prices: { car: 100000, compactSuv: 110000, large: 120000 },
    separate: { car: 110000, compactSuv: 127500, large: 140000 },
    featured: false,
  },
] as const;

const SIZES = [
  { key: "car", label: "Cars & coupes" },
  { key: "compactSuv", label: "Compact SUVs" },
  { key: "large", label: "Large SUVs, pickups & vans" },
] as const;

const INCLUDED = [
  "Foam pre-wash, hand wash and clay-bar decontamination",
  "Two-step machine paint correction: swirls, haze and light scratches out",
  "IPA panel wipe so the coating bonds to bare clear coat",
  "Gyeon ceramic coating, cured in our studio",
];

const BONUSES = [
  {
    icon: Camera,
    title: "Before/after photo report",
    body: "We inspect your paint and photograph it before and after, so you see exactly what you paid for.",
  },
  { icon: ShieldCheck, title: "Warranty card", body: "Your coating, your car and your date in writing." },
  {
    icon: Droplets,
    title: "Free maintenance wash at 90 days",
    body: "Come back after three months and we wash it the right way for a coated car, on us.",
  },
];

const bookHref = (content: string, service: string = PACKAGES[0].id) =>
  bookingUrl("/book-a-detail", { campaign: OFFER, content, service });
const onBook = () => trackEvent("Lead", { content_name: OFFER });

const ShowroomPackageOffer = () => {
  useEffect(() => {
    trackEvent("ViewContent", { content_name: OFFER });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Showroom Package: paint correction + ceramic coating | Rogue Automotive</title>
        <meta
          name="description"
          content="Paint correction plus a Gyeon ceramic coating at Rogue Automotive, Kingston. Photo report, warranty card, free 90-day wash, and if water stops beading in year one we redo it free."
        />
      </Helmet>

      <OfferHero
        eyebrow="The Showroom Package"
        title="Your car, showroom-new. And it stays that way."
        subtitle="We correct the paint, then lock that gloss in with a ceramic coating. You get a photo report, a warranty card and a free wash at 90 days. If water stops beading in the first year, we redo it free."
        video="/offer-media/coating-hero.mp4"
        poster="/offer-media/coating-hero.jpg"
        cta={{ label: "Book my Showroom Package", href: bookHref("hero"), onClick: onBook }}
        ctaNote="From J$100,000 · 30% deposit secures your day"
      />

      {/* Prices by size */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
          <h2 className="text-2xl sm:text-3xl font-montserrat font-bold text-rogue-charcoal mb-2">Pick your package</h2>
          <p className="text-rogue-slate mb-8 leading-relaxed">
            Both include the full paint correction. Booking them together saves you up to {jmd(20000)}.
          </p>
          <div className="grid sm:grid-cols-2 gap-5">
            {PACKAGES.map((p) => (
              <div
                key={p.id}
                className={`rounded-2xl border p-5 sm:p-6 flex flex-col ${
                  p.featured ? "border-rogue-red ring-1 ring-rogue-red/20" : "border-slate-200"
                }`}
              >
                <p className="text-xs uppercase tracking-wide text-rogue-red font-semibold mb-1">{p.tag}</p>
                <h3 className="font-montserrat font-bold text-rogue-charcoal text-xl mb-4">{p.name}</h3>
                <ul className="space-y-2 mb-6 text-sm">
                  {SIZES.map(({ key, label }) => (
                    <li key={key} className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                      <span className="text-rogue-slate">{label}</span>
                      <span className="text-right whitespace-nowrap">
                        <span className="text-slate-400 line-through mr-2">{jmd(p.separate[key])}</span>
                        <span className="font-semibold text-rogue-charcoal">{jmd(p.prices[key])}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <a
                  href={bookHref(`card-${p.tag.toLowerCase().replace(/\s+/g, "-")}`, p.id)}
                  onClick={onBook}
                  className="mt-auto flex items-center justify-center gap-2 rounded-full bg-rogue-red hover:bg-rogue-red-dark text-white font-montserrat font-semibold px-6 py-3.5 transition-colors"
                >
                  Book this package
                  <ArrowRight className="h-5 w-5" />
                </a>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-4">Crossed-out price = correction and coating booked separately.</p>
        </div>
      </section>

      {/* What's done */}
      <section className="py-14 sm:py-20 bg-slate-50">
        <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-montserrat font-bold text-rogue-charcoal mb-6">What we do</h2>
          <ul className="space-y-3">
            {INCLUDED.map((item) => (
              <li key={item} className="flex gap-2.5 text-base text-rogue-slate leading-snug">
                <Check className="h-5 w-5 text-rogue-red flex-shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Bonuses + guarantee */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
          <h2 className="text-2xl sm:text-3xl font-montserrat font-bold text-rogue-charcoal mb-2">Also yours, free</h2>
          <p className="text-rogue-slate mb-8 leading-relaxed">With every Showroom Package.</p>
          <div className="grid sm:grid-cols-3 gap-5 mb-8">
            {BONUSES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-slate-200 p-5">
                <Icon className="h-7 w-7 text-rogue-red mb-3" />
                <h3 className="font-montserrat font-bold text-rogue-charcoal mb-1">{title}</h3>
                <p className="text-sm text-rogue-slate leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
          <div className="rounded-2xl bg-rogue-dark text-white p-6 sm:p-8 flex gap-4 items-start">
            <RotateCcw className="h-8 w-8 text-red-400 flex-shrink-0" />
            <div>
              <h3 className="font-montserrat font-bold text-xl mb-1">The beading guarantee</h3>
              <p className="text-white/80 leading-relaxed">
                If water stops beading on your coating in the first 12 months, we redo the whole coating free. You take
                no risk.
              </p>
            </div>
          </div>
        </div>
      </section>

      <OfferSteps
        title="How it works"
        steps={[
          { title: "Book online", body: "Pick your package and vehicle. A 30% deposit holds your day." },
          { title: "Drop off in the morning", body: "It's a full-day job, so drop-off is by 10 AM." },
          { title: "Collect it showroom-new", body: "With your photo report and warranty card." },
        ]}
      />

      <OfferCta
        title="For this price, the result, the extras, and no risk."
        cta={{ label: "Book my Showroom Package", href: bookHref("bottom"), onClick: onBook }}
      />

      <OfferFinePrint
        items={[
          "Two-step correction removes most swirls, haze and light scratches. Deep scratches through the clear coat can't be polished out.",
          "Beading guarantee: within 12 months of your coating date. Bring your warranty card and follow the care sheet we give you (no automatic brush washes, no harsh degreasers). It does not cover accident damage, scratches, chips or paint repairs.",
          "The free maintenance wash is one exterior wash, around 90 days after your coating.",
          "The 30% deposit is non-refundable and secures your day. The balance is paid at the shop.",
        ]}
      />

      <Footer />
    </div>
  );
};

export default ShowroomPackageOffer;

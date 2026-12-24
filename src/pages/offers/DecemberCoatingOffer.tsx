import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check } from "lucide-react";
import Footer from "@/components/Footer";
import { OfferCta, OfferFinePrint, OfferHeader, OfferHero, OfferSteps } from "@/components/offers/OfferParts";
import { bookingUrl } from "@/lib/links";
import { trackEvent } from "@/lib/metaPixel";
import { getDecemberSpecials } from "@/lib/api";
import { DECEMBER_COATING_UNTIL, jamaicaToday } from "@/lib/promos";

/**
 * Landing page for the December 2026 coating specials: the 1-year and 3-year
 * Gyeon coatings at one price for any vehicle size. They are two separate
 * catalog services ("December Special: …"), so the regular size-based prices
 * stay as they are and this page shows the slash. The booking app pre-selects
 * each special from ?service=december-special-1-year / -3-year. The API hides
 * them after their availableUntil date, and this page then says so.
 */

const OFFER = "december-coating-dec26";
// Shown if the live catalog can't be reached.
const FALLBACK = { oneYear: 60000, threeYear: 100000 };
// Regular catalog prices by size (Dec 2026). Keep in step with the admin catalog.
const REGULAR = {
  oneYear: { car: 60000, compactSuv: 70000, large: 80000 },
  threeYear: { car: 100000, compactSuv: 115000, large: 130000 },
};

const jmd = (n: number) => `J$${Math.round(n).toLocaleString()}`;

const bookHref = (content: string, service: "december-special-1-year" | "december-special-3-year") =>
  bookingUrl("/book-a-detail", { campaign: OFFER, content, service });
const onBook = () => trackEvent("Lead", { content_name: OFFER });

const SIZES = [
  { key: "car", label: "Cars" },
  { key: "compactSuv", label: "Compact SUVs" },
  { key: "large", label: "Large SUVs, pickups & vans" },
] as const;

const INCLUDED = [
  "Foam pre-wash and two-bucket hand wash",
  "Clay-bar decontamination",
  "Machine polish and IPA panel wipe",
  "Gyeon ceramic coating, cured in our studio",
  "Deep gloss, water beading and UV protection",
];

const TITLE = "December coating special: one price, any size | Rogue Automotive";
const DESCRIPTION =
  "Gyeon ceramic coating at Rogue Automotive, Kingston. December only: 1-year J$60,000 and 3-year J$100,000 for any car, SUV, pickup or van.";
const PAGE_URL = "https://www.rogueautomotiveja.com/offers/december-coating/";
const OG_IMAGE = "https://www.rogueautomotiveja.com/offer-media/coating-hero.jpg";

const DecemberCoatingOffer = () => {
  useEffect(() => {
    trackEvent("ViewContent", { content_name: OFFER });
  }, []);

  const { data, isSuccess } = useQuery({
    queryKey: ["december-specials"],
    queryFn: getDecemberSpecials,
    staleTime: 1000 * 60 * 10,
  });

  // Ended: past the last day, or the live catalog lists neither special. If the
  // catalog can't be reached we keep showing the offer with fallback prices.
  const ended =
    jamaicaToday() > DECEMBER_COATING_UNTIL || (isSuccess && data.oneYear === null && data.threeYear === null);
  const oneYear = data?.oneYear?.basePrice ?? FALLBACK.oneYear;
  const threeYear = data?.threeYear?.basePrice ?? FALLBACK.threeYear;
  const plans = [
    {
      name: "1-Year Coating",
      price: oneYear,
      regular: REGULAR.oneYear,
      service: "december-special-1-year" as const,
      note: "Gyeon CanCoat EVO · about 4 hours",
      available: !isSuccess || data.oneYear !== null,
    },
    {
      name: "3-Year Coating",
      price: threeYear,
      regular: REGULAR.threeYear,
      service: "december-special-3-year" as const,
      note: "Gyeon Mohs · about 6 hours",
      available: !isSuccess || data.threeYear !== null,
    },
  ].filter((p) => p.available);

  const head = (
    <Helmet>
      <title>{TITLE}</title>
      <meta name="description" content={DESCRIPTION} />
      <link rel="canonical" href={PAGE_URL} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={PAGE_URL} />
      <meta property="og:title" content="December only: ceramic coating, one price for any size" />
      <meta property="og:description" content={DESCRIPTION} />
      <meta property="og:image" content={OG_IMAGE} />
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:title" content="December only: ceramic coating, one price for any size" />
      <meta property="twitter:description" content={DESCRIPTION} />
      <meta property="twitter:image" content={OG_IMAGE} />
    </Helmet>
  );

  if (ended) {
    return (
      <div className="min-h-screen bg-white">
        {head}
        <section className="relative min-h-[70svh] flex items-center bg-rogue-dark">
          <OfferHeader />
          <div className="relative z-10 container mx-auto px-4 sm:px-6 pt-28 pb-16">
            <div className="max-w-xl">
              <p className="text-red-400 font-montserrat font-semibold tracking-[0.2em] text-xs uppercase mb-3">
                December coating special
              </p>
              <h1 className="text-[2rem] leading-[1.1] sm:text-5xl font-montserrat font-bold text-white mb-4">
                This offer has ended
              </h1>
              <p className="text-base sm:text-lg text-white/80 leading-relaxed mb-7">
                The December special ran until December 31, 2026. Our ceramic coatings are still available to book.
              </p>
              <Link
                to="/offers/ceramic-coating"
                className="flex sm:inline-flex items-center justify-center gap-2 w-full sm:w-auto rounded-full bg-rogue-red hover:bg-rogue-red-dark text-white font-montserrat font-semibold text-base px-7 py-4 transition-colors"
              >
                See our ceramic coatings
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {head}

      <OfferHero
        eyebrow="December only · Until December 31"
        title="Ceramic coating. One price, any size."
        subtitle={`Driving an SUV, pickup or van usually costs you more. Not this month: 1-year Gyeon coating ${jmd(
          oneYear,
        )}, 3-year ${jmd(threeYear)}, whatever you drive.`}
        video="/offer-media/coating-hero.mp4"
        poster="/offer-media/coating-hero.jpg"
        cta={{ label: "Book my coating", href: bookHref("hero", "december-special-1-year"), onClick: onBook }}
        ctaNote="30% deposit secures your day · balance at the shop"
      />

      {/* The slash: regular price by size vs the December price */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
          <h2 className="text-2xl sm:text-3xl font-montserrat font-bold text-rogue-charcoal mb-2">What you pay in December</h2>
          <p className="text-rogue-slate mb-8 leading-relaxed">
            The bigger the vehicle, the more you save. Every coating starts with a full wash, clay bar and machine
            polish.
          </p>
          <div className="grid sm:grid-cols-2 gap-5">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className="rounded-2xl border border-rogue-red ring-1 ring-rogue-red/20 p-5 sm:p-6 flex flex-col"
              >
                <h3 className="font-montserrat font-bold text-rogue-charcoal text-xl">{plan.name}</h3>
                <p className="text-sm text-rogue-slate mb-4">{plan.note}</p>
                <p className="text-xs uppercase tracking-wide text-slate-500">Any vehicle size</p>
                <p className="text-4xl font-montserrat font-bold text-rogue-red mb-4">{jmd(plan.price)}</p>
                <ul className="space-y-2 mb-6 text-sm">
                  {SIZES.map(({ key, label }) => {
                    const was = plan.regular[key];
                    const saving = was - plan.price;
                    return (
                      <li key={key} className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                        <span className="text-rogue-slate">{label}</span>
                        <span className="text-right whitespace-nowrap">
                          {saving > 0 ? (
                            <>
                              <span className="text-slate-400 line-through mr-2">{jmd(was)}</span>
                              <span className="font-semibold text-rogue-charcoal">{jmd(plan.price)}</span>
                              <span className="block text-xs text-green-700 font-medium">Save {jmd(saving)}</span>
                            </>
                          ) : (
                            <span className="font-semibold text-rogue-charcoal">{jmd(plan.price)}</span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <a
                  href={bookHref(`card-${plan.service}`, plan.service)}
                  onClick={onBook}
                  className="mt-auto flex items-center justify-center gap-2 rounded-full bg-rogue-red hover:bg-rogue-red-dark text-white font-montserrat font-semibold px-6 py-3.5 transition-colors"
                >
                  Book the {plan.name.toLowerCase()}
                  <ArrowRight className="h-5 w-5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What's included */}
      <section className="py-14 sm:py-20 bg-slate-50">
        <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-montserrat font-bold text-rogue-charcoal mb-6">Every coating includes</h2>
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

      <OfferSteps
        title="How it works"
        steps={[
          { title: "Book online", body: "Pick the coating and your day. A 30% deposit holds it." },
          { title: "Drop off in the morning", body: "The coating needs the day to go on and cure properly." },
          { title: "Pick up the same day", body: "Glossy, protected, and water rolls right off." },
        ]}
      />

      <OfferCta
        title="Same price, whatever you drive. December only."
        cta={{ label: "Book my coating", href: bookHref("bottom", "december-special-1-year"), onClick: onBook }}
      />

      <OfferFinePrint
        items={[
          `${jmd(oneYear)} for the 1-year coating and ${jmd(threeYear)} for the 3-year coating, for any car, SUV, pickup or van.`,
          "Price assumes paint in normal condition. Heavy swirls or scratches that need paint correction are quoted separately.",
          "The 30% deposit is non-refundable and secures your day.",
          "Offer ends December 31, 2026. Bookings must be made by then.",
        ]}
      />

      <Footer />
    </div>
  );
};

export default DecemberCoatingOffer;

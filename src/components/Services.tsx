import { Link } from "react-router-dom";
import { Check, ArrowRight, Wrench } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { BUSINESS_LINES, STATUS_LABEL } from "@/lib/businessLines";

const Services = () => {
  const { elementRef: headerRef, isVisible: isHeaderVisible } = useScrollAnimation();
  const { elementRef: gridRef, isVisible: isGridVisible } = useScrollAnimation();

  return (
    <section id="services" className="py-16 sm:py-20 md:py-24 bg-white scroll-mt-20">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12 sm:mb-16 max-w-2xl mx-auto" ref={headerRef}>
          <p
            className={`text-rogue-red font-montserrat font-semibold tracking-[0.2em] text-xs uppercase mb-3 transition-all duration-500 ${
              isHeaderVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            What we do
          </p>
          <h2
            className={`text-3xl sm:text-4xl md:text-5xl font-montserrat font-bold text-rogue-charcoal mb-4 transition-all duration-500 delay-100 ${
              isHeaderVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            Detailing first. Rentals and sales too.
          </h2>
          <p
            className={`text-base sm:text-lg text-rogue-slate transition-all duration-500 delay-200 ${
              isHeaderVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            Details and coatings are booked online, with prices shown up front. Washes are walk-in, no
            appointment needed. Rentals and cars for sale are on their own pages.
          </p>
        </div>

        {/* Detailing is the headline product — its card gets the wider column and
            the red "Our specialty" treatment instead of three equal cards. */}
        <div className="grid md:grid-cols-[1.25fr_1fr_1fr] gap-5 sm:gap-6" ref={gridRef}>
          {BUSINESS_LINES.map((line, index) => {
            const Icon = line.icon;
            const isLive = line.status === "live";
            const isFeatured = line.key === "wash";
            return (
              <Link
                key={line.key}
                to={line.route}
                className={`group relative flex flex-col rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rogue-red focus-visible:ring-offset-2 ${
                  isFeatured
                    ? "border-2 border-rogue-red shadow-lg shadow-rogue-red/10"
                    : "border border-slate-200"
                } ${isGridVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                {/* Real photo header; the gradient shows while it loads. */}
                <div className={`relative h-44 sm:h-48 overflow-hidden bg-gradient-to-br ${line.gradient}`}>
                  <img
                    src={line.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <Icon className="absolute bottom-3 left-4 h-7 w-7 text-white drop-shadow" strokeWidth={1.75} />
                  <span
                    className={`absolute top-3 right-3 text-[11px] font-montserrat font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${
                      isFeatured
                        ? "bg-rogue-red text-white"
                        : "bg-white/15 text-white backdrop-blur-sm border border-white/25"
                    }`}
                  >
                    {isFeatured ? "Our specialty" : STATUS_LABEL[line.status]}
                  </span>
                </div>

                <div className="flex flex-col flex-grow p-5 sm:p-6">
                  <h3 className="text-xl font-montserrat font-bold text-rogue-charcoal group-hover:text-rogue-red transition-colors duration-300">
                    {line.name}
                  </h3>
                  <p className="text-sm text-rogue-red font-medium mb-3">{line.tagline}</p>
                  <p className="text-sm text-rogue-slate leading-relaxed mb-4">{line.blurb}</p>

                  <ul className="space-y-1.5 mb-6">
                    {line.features.map((feature) => (
                      <li key={feature} className="flex items-center text-sm text-rogue-slate">
                        <Check className="h-4 w-4 text-rogue-red mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <span className="mt-auto inline-flex items-center font-montserrat font-semibold text-rogue-charcoal group-hover:text-rogue-red transition-colors">
                    {isLive ? line.cta : "Learn more"}
                    <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Rogue Parts — a group-buy, not a full business line, so a slim strip rather than a fourth card. */}
        <Link
          to="/parts"
          className="group mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-rogue-light px-5 py-4 hover:border-rogue-red transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rogue-red"
        >
          <span className="flex items-center gap-3">
            <Wrench className="h-5 w-5 text-rogue-red shrink-0" />
            <span>
              <span className="font-montserrat font-bold text-rogue-charcoal">Rogue Parts</span>
              <span className="text-sm text-rogue-slate"> — bars, covers, liners and mats for the Rely R8, pooled into one container from the factory.</span>
            </span>
          </span>
          <span className="inline-flex items-center font-montserrat font-semibold text-sm text-rogue-charcoal group-hover:text-rogue-red">
            See the parts <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>
    </section>
  );
};

export default Services;

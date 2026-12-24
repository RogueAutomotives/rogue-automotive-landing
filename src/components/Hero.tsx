import { Button } from "@/components/ui/button";
import { useScroll } from "@/hooks/use-scroll";
import { bookingUrl, CONTACT } from "@/lib/links";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import PromoStrip from "@/components/PromoStrip";

const navLink =
  "transition-colors duration-300 relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-rogue-red after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left";

const Hero = () => {
  const isScrolled = useScroll();

  const scrollTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-rogue-dark">
      {/* Background image + cinematic slate overlay */}
      {/* Real footage from our bay (not stock). The poster shows instantly; the
          ~180 KB clip plays muted on loop. Reduced-motion users get the still. */}
      <img
        src="/offer-media/coating-hero.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        fetchPriority="high"
      />
      <video
        className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
        src="/offer-media/coating-hero.mp4"
        poster="/offer-media/coating-hero.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
      />
      {/* Dark enough for the text, light enough that the real car still reads. */}
      <div className="absolute inset-0 bg-gradient-to-b from-rogue-dark/75 via-rogue-dark/60 to-rogue-dark/90" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-rogue-dark to-transparent" />

      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-white shadow-lg" : "bg-transparent"
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="transition-transform duration-300 hover:scale-105"
            >
              <img
                src="/lovable-uploads/962d3bfb-d1d6-4416-8e25-35bf7d657300.png"
                alt="Rogue Automotive"
                className="h-11 sm:h-14 w-auto"
                // White over the dark hero at the top; keep the original dark logo once the header turns white on scroll
                style={{ filter: isScrolled ? undefined : "brightness(0) invert(1)" }}
              />
            </a>

            <div className="flex items-center gap-4 sm:gap-8">
              <div
                className={`hidden md:flex items-center gap-8 ${
                  isScrolled ? "text-rogue-charcoal" : "text-white"
                }`}
              >
                <a href="#services" onClick={scrollTo("#services")} className={navLink}>
                  Services
                </a>
                <Link to="/parts" className={navLink}>
                  Parts
                </Link>
                <Link to="/gift-cards" className={navLink}>
                  Gift cards
                </Link>
                <a href="#about" onClick={scrollTo("#about")} className={navLink}>
                  About
                </a>
                <a href="#contact" onClick={scrollTo("#contact")} className={navLink}>
                  Contact
                </a>
              </div>
              {/* Phones get no section links, but Parts is its own page — keep it reachable. */}
              <Link
                to="/parts"
                className={`md:hidden font-montserrat font-semibold text-sm transition-colors ${
                  isScrolled ? "text-rogue-charcoal hover:text-rogue-red" : "text-white hover:text-rogue-red"
                }`}
              >
                Parts
              </Link>
              {/* Members land here to check their loyalty card or book — a returning
                  customer shouldn't have to hunt for the way back in. */}
              <a
                href={bookingUrl("/login", { content: "nav-signin" })}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-montserrat font-semibold text-sm transition-colors ${
                  isScrolled ? "text-rogue-charcoal hover:text-rogue-red" : "text-white hover:text-rogue-red"
                }`}
              >
                Sign in
              </a>
              <a href={bookingUrl("/book-a-detail", { content: "nav" })} target="_blank" rel="noopener noreferrer">
                <Button className="bg-rogue-red hover:bg-rogue-red-dark text-white font-montserrat font-semibold rounded-full px-5">
                  Book a Detail
                </Button>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 flex items-center min-h-[100svh]">
        <div className="max-w-3xl py-28">
          <PromoStrip />
          <p className="text-red-400 font-montserrat font-semibold tracking-[0.2em] text-xs sm:text-sm uppercase mb-5 animate-fade-in">
            Rogue Automotive · Kingston, Jamaica
          </p>
          {/* The real brand slogan — not a marketing invention. */}
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-montserrat font-extrabold uppercase text-white mb-5 sm:mb-6 leading-[1.04]">
            Dare To <span className="text-rogue-red">Defy.</span>
          </h1>

          <p className="text-lg sm:text-xl text-rogue-silver/90 mb-8 max-w-xl leading-relaxed">
            <strong className="text-white font-semibold">Detailing and ceramic coating</strong> in Kingston,
            priced up front and booked online. Walk-in washes, an air-conditioned lounge while you wait,
            and car rentals.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8">
            {/* To the car-wash page first, not straight into the booking app:
                the packages and prices are there, and it carries its own
                booking CTAs for when they're ready. */}
            <Link to="/car-wash">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-rogue-red hover:bg-rogue-red-dark text-white border-0 px-7 py-6 text-base font-montserrat font-semibold rounded-full transition-all duration-300 hover:scale-[1.03] group shadow-lg shadow-rogue-red/30"
              >
                Book a Detail
                <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              onClick={() => document.querySelector("#services")?.scrollIntoView({ behavior: "smooth" })}
              className="bg-white/5 hover:bg-white/10 text-white border-white/30 px-7 py-6 text-base font-montserrat font-semibold rounded-full backdrop-blur-sm transition-all duration-300"
            >
              Explore our services
            </Button>
          </div>

          {/* Proof chips — real, checkable claims under the CTAs */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-rogue-silver/80">
            {/* Rating checked on Google Maps 2026-12-24. Update when it moves. */}
            <a href={CONTACT.googleMaps} target="_blank" rel="noopener noreferrer" className="hover:text-white underline-offset-4 hover:underline">
              <strong className="text-white font-montserrat">4.7 ★</strong> on Google reviews
            </a>
            <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-rogue-slate" />
            <span>
              Open <strong className="text-white font-montserrat">7 days</strong> a week
            </span>
            <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-rogue-slate" />
            <span>
              <strong className="text-white font-montserrat">17 Westminster Rd</strong>, Kingston 10
            </span>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={() => document.querySelector("#services")?.scrollIntoView({ behavior: "smooth" })}
        aria-label="Scroll to services"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce z-10"
      >
        <div className="w-6 h-10 border-2 border-white/70 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/70 rounded-full mt-2" />
        </div>
      </button>
    </section>
  );
};

export default Hero;

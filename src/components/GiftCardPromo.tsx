import { Link } from "react-router-dom";
import { ArrowRight, Gift, Mail, CalendarClock } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

/** The last week before Christmas leads with the last-minute angle; the rest of the year it's a standing gift idea. */
function isChristmasRush(now = new Date()) {
  const m = now.getMonth();
  const d = now.getDate();
  return m === 11 && d >= 18 && d <= 25;
}

/** Home-page push for the online gift cards (/gift-cards). */
const GiftCardPromo = () => {
  const { elementRef, isVisible } = useScrollAnimation();
  const rush = isChristmasRush();

  return (
    <section id="gift-cards" className="py-16 sm:py-20 bg-rogue-light scroll-mt-20">
      <div
        ref={elementRef}
        className={`container mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-10 items-center transition-all duration-700 ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div>
          <p className="text-rogue-red font-montserrat font-semibold tracking-[0.2em] text-xs uppercase mb-3 flex items-center gap-2">
            <Gift className="h-4 w-4" /> Gift cards
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-montserrat font-bold text-rogue-charcoal mb-4">
            {rush ? "Last-minute gift? Sorted in two minutes." : "Give them a car that looks brand new."}
          </h2>
          <p className="text-base sm:text-lg text-rogue-slate mb-6">
            A ceramic coating or a full detail, paid online and emailed instantly with a gift code. They book
            whenever it suits them.
          </p>
          <ul className="space-y-3 mb-8 text-rogue-charcoal">
            <li className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-rogue-red shrink-0" /> Emailed straight away, to you or to them
            </li>
            <li className="flex items-center gap-3">
              <CalendarClock className="h-5 w-5 text-rogue-red shrink-0" /> Valid for 12 months
            </li>
            <li className="flex items-center gap-3">
              <Gift className="h-5 w-5 text-rogue-red shrink-0" /> Any amount from J$5,000, or pick a package
            </li>
          </ul>
          <Link
            to="/gift-cards"
            className="inline-flex items-center rounded-full bg-rogue-red hover:bg-rogue-red-dark text-white font-montserrat font-semibold px-7 py-4 shadow-lg shadow-rogue-red/30 transition-all hover:scale-[1.03] group"
          >
            Buy a gift card
            <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Same look as the real emailed card. */}
        <div className="relative mx-auto w-full max-w-sm" role="img" aria-label="Example gift card: 1-Year Ceramic Coating, J$60,000">
          <div className="absolute -inset-4 rounded-3xl bg-rogue-red/10 blur-2xl" aria-hidden />
          <div aria-hidden className="relative rotate-[-3deg] rounded-2xl bg-rogue-charcoal text-white p-6 shadow-2xl border-t-[6px] border-rogue-red">
            <p className="text-[11px] tracking-[0.3em] font-montserrat font-bold text-red-400">ROGUE AUTOMOTIVE · GIFT CARD</p>
            <p className="text-4xl font-montserrat font-bold mt-4">J$60,000</p>
            <p className="text-slate-200 mt-1">1-Year Ceramic Coating</p>
            <p className="text-sm text-slate-300 mt-5">
              For <span className="font-semibold text-white">someone special</span>
            </p>
            <div className="mt-4">
              <p className="text-[11px] text-slate-400 tracking-wider">GIFT CODE</p>
              <p className="font-mono text-2xl font-bold tracking-wider">RGC-••••-••••</p>
            </div>
            <p className="text-xs text-slate-400 mt-5">17 Westminster Rd, Kingston · (876) 324-0632</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GiftCardPromo;

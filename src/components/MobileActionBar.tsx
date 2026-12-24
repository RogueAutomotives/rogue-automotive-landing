import { useEffect, useState } from "react";
import { MessageCircle, Phone, Sparkles } from "lucide-react";
import { bookingUrl, CONTACT, whatsappUrl } from "@/lib/links";
import { trackEvent } from "@/lib/metaPixel";

/**
 * Phone-only bar pinned to the bottom once the visitor scrolls past the hero,
 * so calling, WhatsApp and "Book a detail" are always one tap away. Hidden on
 * md+, where the header button is always visible.
 *
 * "Book a detail" goes straight into the booking app: someone who taps a
 * sticky bar has already decided. `campaign` labels the UTM so the booking app
 * can tell which page the tap came from.
 */
const MobileActionBar = ({ campaign = "hub" }: { campaign?: string }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const btn =
    "inline-flex items-center justify-center gap-1.5 rounded-full font-montserrat font-semibold text-sm py-3 min-h-[44px]";

  return (
    <>
      {/* Spacer so the footer's last line isn't hidden behind the bar. */}
      <div className="h-20 md:hidden bg-rogue-dark" aria-hidden />
      <nav
        aria-label="Quick contact"
        aria-hidden={!show}
        className={`md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-rogue-dark/95 backdrop-blur px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] transition-transform duration-300 ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex gap-2">
          <a
            href={CONTACT.phoneHref}
            tabIndex={show ? 0 : -1}
            onClick={() => trackEvent("Contact", { content_name: "Mobile bar call" })}
            className={`${btn} flex-1 border border-white/25 text-white`}
          >
            <Phone className="h-4 w-4" /> Call
          </a>
          <a
            href={whatsappUrl("Hi Rogue, I have a question")}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={show ? 0 : -1}
            onClick={() => trackEvent("Contact", { content_name: "Mobile bar WhatsApp" })}
            className={`${btn} flex-[1.2] border border-white/25 text-white`}
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <a
            href={bookingUrl("/book-a-detail", { campaign, content: "mobile-bar" })}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={show ? 0 : -1}
            className={`${btn} flex-[1.6] bg-rogue-red text-white shadow-lg shadow-rogue-red/30`}
          >
            <Sparkles className="h-4 w-4" /> Book a detail
          </a>
        </div>
      </nav>
    </>
  );
};

export default MobileActionBar;

/**
 * Buy a gift card — /gift-cards.
 *
 * Pick a preset (a coating or detail, at car prices) or any amount, say who it's
 * for, and continue to the card's own page to pay. The code is revealed and
 * emailed once paid.
 */
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Gift, Loader2, Mail, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import SubPageNav from "@/components/SubPageNav";
import Footer from "@/components/Footer";
import { trackEvent } from "@/lib/metaPixel";
import { GIFT_MAX, GIFT_MIN, GIFT_PRESETS, isEmail, jmd, purchaseGiftCard } from "@/lib/giftCardsApi";

const TITLE = "Gift cards: give a detail or ceramic coating | Rogue Automotive";
const DESCRIPTION =
  "Give a Rogue Automotive gift card: a ceramic coating or full detail, emailed instantly with a code they can use any time in the next 12 months.";

const GiftCards = () => {
  const navigate = useNavigate();
  const [preset, setPreset] = useState<number | "custom">(0);
  const [custom, setCustom] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [sendToRecipient, setSendToRecipient] = useState(false);
  const [message, setMessage] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    trackEvent("ViewContent", { content_name: "gift-cards" });
  }, []);

  const customAmount = Number(custom.replace(/[^0-9]/g, ""));
  const amount = preset === "custom" ? customAmount : GIFT_PRESETS[preset].amount;
  const label = preset === "custom" ? undefined : GIFT_PRESETS[preset].label;

  const problem = (): string => {
    if (!amount || amount < GIFT_MIN || amount > GIFT_MAX) return `Choose an amount from ${jmd(GIFT_MIN)} to ${jmd(GIFT_MAX)}.`;
    if (!recipientName.trim()) return "Who is the gift for?";
    if (sendToRecipient && !isEmail(recipientEmail)) return "Enter their email so we can send it to them.";
    if (!buyerName.trim()) return "Enter your name.";
    if (!isEmail(buyerEmail)) return "Enter your email. We send the gift card there.";
    return "";
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = problem();
    if (p) {
      setError(p);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const checkout = await purchaseGiftCard({
        amount,
        label,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim() || undefined,
        recipientName: recipientName.trim(),
        recipientEmail: recipientEmail.trim() || undefined,
        sendToRecipient,
        message: message.trim() || undefined,
      });
      trackEvent("InitiateCheckout", { content_type: "gift_card", value: amount, currency: "JMD" });
      navigate(`/gift-cards/card/${checkout.token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <link rel="canonical" href="https://www.rogueautomotiveja.com/gift-cards/" />
      </Helmet>
      <div className="min-h-screen bg-rogue-light font-roboto">
        <SubPageNav />
        <div className="container mx-auto px-4 sm:px-6 py-10 sm:py-14 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="inline-flex items-center text-xs font-montserrat font-semibold uppercase tracking-[0.2em] text-rogue-red mb-3">
              <Gift className="h-4 w-4 mr-2" /> Gift cards
            </p>
            <h1 className="text-3xl sm:text-4xl font-montserrat font-bold text-rogue-charcoal">
              Give them a car that looks brand new
            </h1>
            <p className="text-rogue-slate mt-4 leading-relaxed">
              A ceramic coating or a full detail, emailed instantly with a gift code. They book when it suits them, any
              time in the next 12 months.
            </p>
          </div>

          <form onSubmit={submit} className="grid lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-6">
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <h2 className="font-montserrat font-bold text-rogue-charcoal text-lg mb-4">1. Choose the gift</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {GIFT_PRESETS.map((p, i) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setPreset(i)}
                        className={`text-left rounded-xl border-2 p-4 transition-all ${
                          preset === i ? "border-rogue-red bg-red-50" : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                        aria-pressed={preset === i}
                      >
                        <p className="font-montserrat font-semibold text-rogue-charcoal">{p.label}</p>
                        <p className="text-rogue-red font-montserrat font-bold mt-1">{jmd(p.amount)}</p>
                        <p className="text-xs text-rogue-slate mt-1">{p.note}</p>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPreset("custom")}
                      className={`text-left rounded-xl border-2 p-4 transition-all sm:col-span-2 ${
                        preset === "custom" ? "border-rogue-red bg-red-50" : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                      aria-pressed={preset === "custom"}
                    >
                      <p className="font-montserrat font-semibold text-rogue-charcoal">Any amount</p>
                      <p className="text-xs text-rogue-slate mt-1">
                        From {jmd(GIFT_MIN)}. Spend it on any detail or coating.
                      </p>
                      {preset === "custom" && (
                        <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                          <Label htmlFor="gift-amount" className="sr-only">
                            Amount in J$
                          </Label>
                          <Input
                            id="gift-amount"
                            inputMode="numeric"
                            placeholder="Amount in J$, e.g. 20000"
                            value={custom}
                            onChange={(e) => setCustom(e.target.value)}
                            autoFocus
                          />
                        </div>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-rogue-slate mt-3">
                    Prices are for cars. For an SUV, pickup or van, the difference is paid on the day.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg">
                <CardContent className="p-6 space-y-4">
                  <h2 className="font-montserrat font-bold text-rogue-charcoal text-lg">2. Who is it for?</h2>
                  <div>
                    <Label htmlFor="gift-to">Their name</Label>
                    <Input id="gift-to" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} maxLength={150} />
                  </div>
                  <label className="flex items-start gap-3 text-sm text-rogue-charcoal cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-rogue-red"
                      checked={sendToRecipient}
                      onChange={(e) => setSendToRecipient(e.target.checked)}
                    />
                    <span>
                      Email the gift card straight to them
                      <span className="block text-xs text-rogue-slate">
                        Leave unticked to get it yourself and hand it over (you always get a copy).
                      </span>
                    </span>
                  </label>
                  {sendToRecipient && (
                    <div>
                      <Label htmlFor="gift-to-email">Their email</Label>
                      <Input
                        id="gift-to-email"
                        type="email"
                        value={recipientEmail}
                        onChange={(e) => setRecipientEmail(e.target.value)}
                      />
                    </div>
                  )}
                  <div>
                    <Label htmlFor="gift-msg">Message (optional)</Label>
                    <Textarea
                      id="gift-msg"
                      rows={3}
                      maxLength={500}
                      placeholder="Merry Christmas! Treat the car."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg">
                <CardContent className="p-6 space-y-4">
                  <h2 className="font-montserrat font-bold text-rogue-charcoal text-lg">3. Your details</h2>
                  <div>
                    <Label htmlFor="gift-from">Your name</Label>
                    <Input id="gift-from" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} maxLength={150} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="gift-from-email">Your email</Label>
                      <Input
                        id="gift-from-email"
                        type="email"
                        value={buyerEmail}
                        onChange={(e) => setBuyerEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="gift-from-phone">Phone (optional)</Label>
                      <Input id="gift-from-phone" inputMode="tel" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-24 space-y-4">
                <GiftPreview amount={amount} label={label} to={recipientName} from={buyerName} message={message} />
                {error && (
                  <p className="text-sm text-rogue-red" role="alert">
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-rogue-red hover:bg-rogue-red-dark text-white font-montserrat font-semibold py-6 rounded-full"
                >
                  {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Continue to payment</>}
                </Button>
                <ul className="text-xs text-rogue-slate space-y-1.5">
                  <li className="flex gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-rogue-red" /> Emailed the moment you pay, ready to print or forward.
                  </li>
                  <li className="flex gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-rogue-red" /> Valid 12 months. One-time use. Not exchangeable for cash.
                  </li>
                </ul>
              </div>
            </div>
          </form>
        </div>
        <Footer />
      </div>
    </>
  );
};

/** The card as it will look. Also used on the paid card page. */
export function GiftPreview({
  amount,
  label,
  to,
  from,
  message,
  code,
  footer,
}: {
  amount: number;
  label?: string | null;
  to: string;
  from: string;
  message?: string | null;
  code?: string | null;
  footer?: string;
}) {
  return (
    <div className="gift-card-print rounded-2xl bg-rogue-charcoal text-white p-6 shadow-xl border-t-[6px] border-rogue-red">
      <p className="text-[11px] tracking-[0.3em] font-montserrat font-bold text-red-400">ROGUE AUTOMOTIVE · GIFT CARD</p>
      <p className="text-4xl font-montserrat font-bold mt-4">{amount ? jmd(amount) : "J$—"}</p>
      {label && <p className="text-slate-200 mt-1">{label}</p>}
      <p className="text-sm text-slate-300 mt-5">
        For <span className="font-semibold text-white">{to.trim() || "…"}</span>
      </p>
      {code && (
        <div className="mt-4">
          <p className="text-[11px] text-slate-400 tracking-wider">GIFT CODE</p>
          <p className="font-mono text-2xl font-bold tracking-wider select-all">{code}</p>
        </div>
      )}
      {message?.trim() && (
        <p className="mt-5 pt-4 border-t border-slate-600 italic text-slate-200 whitespace-pre-line">
          “{message.trim()}”
          <span className="block not-italic text-slate-400 text-sm mt-1">— {from.trim() || "…"}</span>
        </p>
      )}
      {footer && <p className="text-xs text-slate-400 mt-5">{footer}</p>}
    </div>
  );
}

export default GiftCards;

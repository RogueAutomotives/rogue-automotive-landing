/**
 * "Pay by bank transfer" fallback on the rental pay page. Shows Rogue's local
 * JMD account, the amount and a reference, then sends the customer to WhatsApp
 * with their receipt. Staff record it as an offline payment, which secures the
 * dates the same way a card deposit does.
 */
import { useState } from "react";
import { Building2, ChevronDown, MessageCircle } from "lucide-react";
import { BANK_TRANSFER, whatsappUrl } from "@/lib/links";
import { formatJmd } from "@/lib/rentalsApi";

interface Props {
  carName: string;
  firstName: string;
  startDate: string;
  amount: number;
  /** Open straight away (e.g. after a card decline). */
  defaultOpen?: boolean;
}

export function bankTransferAvailable(): boolean {
  return BANK_TRANSFER.accountNumber.trim() !== "";
}

export default function RentalBankTransfer({ carName, firstName, startDate, amount, defaultOpen }: Props) {
  const [open, setOpen] = useState(!!defaultOpen);
  if (!bankTransferAvailable()) return null;

  const day = new Date(startDate).toLocaleDateString("en-JM", { month: "short", day: "numeric", timeZone: "UTC" });
  const reference = `${firstName} ${carName.split(" ").pop()} ${day}`.trim();
  const rows: [string, string][] = [
    ["Bank", BANK_TRANSFER.bank],
    ["Branch", BANK_TRANSFER.branch],
    ["Account type", BANK_TRANSFER.accountType],
    ...(BANK_TRANSFER.accountName ? [["Account name", BANK_TRANSFER.accountName] as [string, string]] : []),
    ["Account number", BANK_TRANSFER.accountNumber],
    ["Amount", formatJmd(amount)],
    ["Reference", reference],
  ];

  return (
    <div className="rounded-xl border border-slate-200 mt-5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="inline-flex items-center font-montserrat font-semibold text-rogue-charcoal text-sm">
          <Building2 className="h-4 w-4 mr-2 text-rogue-red" /> Pay by bank transfer instead
        </span>
        <ChevronDown className={`h-4 w-4 text-rogue-slate transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-4 pb-4">
          <dl className="text-sm divide-y divide-slate-100">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-1.5">
                <dt className="text-rogue-slate">{k}</dt>
                <dd className="font-medium text-rogue-charcoal text-right select-all">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-rogue-slate mt-3">
            Send the receipt on WhatsApp. Your dates are locked once the transfer reaches us,
            usually the same day.
          </p>
          <a
            href={whatsappUrl(
              `Hi Rogue Automotive, I've sent a bank transfer of ${formatJmd(amount)} for my ${carName} rental (ref: ${reference}). Here's my receipt:`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white font-montserrat font-semibold text-sm py-3"
          >
            <MessageCircle className="h-4 w-4 mr-2" /> Send receipt on WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import {
    Smartphone,
    Search,
    X,
    Clock,
    CheckCircle2,
    RefreshCw,
    Copy,
    Check,
    ShieldCheck,
    History,
    MessageSquare,
} from "lucide-react";

type SmsMode = "otp" | "rental" | "history";

export interface SmsNumberItem {
    code: string;
    country: string;
    iso: string;
    dialCode: string;
    sampleNumber: string;
    service: string;
    type: "One-Time OTP" | "Private Dedicated Line";
    mode: "otp" | "rental";
    delivery: string;
    carrierType: string;
    price: number;
    tag: string;
}

export interface ActiveSmsSession {
    id: string;
    phoneNumber: string;
    country: string;
    service: string;
    otpCode: string | null;
    status: "Waiting for SMS" | "Code Received" | "Expired";
    timeLeft: string;
}

const SMS_CATALOG: SmsNumberItem[] = [
    {
        code: "sms-us-wa",
        country: "United States",
        iso: "us",
        dialCode: "+1",
        sampleNumber: "+1 (415) 890-4421",
        service: "WhatsApp / Business",
        type: "One-Time OTP",
        mode: "otp",
        delivery: "20-min Non-VoIP Window",
        carrierType: "US Real SIM (Non-VoIP)",
        price: 2500,
        tag: "Popular",
    },
    {
        code: "sms-us-ai",
        country: "United States",
        iso: "us",
        dialCode: "+1",
        sampleNumber: "+1 (646) 512-8830",
        service: "OpenAI / ChatGPT / Claude / Survey",
        type: "One-Time OTP",
        mode: "otp",
        delivery: "20-min Non-VoIP Window",
        carrierType: "US Real SIM (Non-VoIP)",
        price: 2200,
        tag: "US Non-VoIP",
    },
    {
        code: "sms-uk-tg",
        country: "United Kingdom",
        iso: "gb",
        dialCode: "+44",
        sampleNumber: "+44 7700 900412",
        service: "Telegram / Signal / WhatsApp",
        type: "One-Time OTP",
        mode: "otp",
        delivery: "20-min SIM Window",
        carrierType: "UK Carrier SIM",
        price: 3000,
        tag: "UK Line",
    },
    {
        code: "sms-ca-google",
        country: "Canada",
        iso: "ca",
        dialCode: "+1",
        sampleNumber: "+1 (416) 555-0194",
        service: "Google / Gmail / YouTube / X",
        type: "One-Time OTP",
        mode: "otp",
        delivery: "20-min SIM Window",
        carrierType: "CA Carrier SIM",
        price: 2800,
        tag: "CA Line",
    },
    {
        code: "sms-nl-fintech",
        country: "Netherlands",
        iso: "nl",
        dialCode: "+31",
        sampleNumber: "+31 6 2489 1104",
        service: "PayPal / Wise / Stripe / TikTok",
        type: "One-Time OTP",
        mode: "otp",
        delivery: "20-min SIM Window",
        carrierType: "EU Carrier SIM",
        price: 3500,
        tag: "EU Line",
    },
    {
        code: "sms-us-rent-30",
        country: "United States",
        iso: "us",
        dialCode: "+1",
        sampleNumber: "+1 (312) 740-9912",
        service: "All Platforms (30-Day Dedicated)",
        type: "Private Dedicated Line",
        mode: "rental",
        delivery: "Active for 30 Days",
        carrierType: "US Dedicated Non-VoIP",
        price: 12500,
        tag: "30-Day US",
    },
    {
        code: "sms-uk-rent-30",
        country: "United Kingdom",
        iso: "gb",
        dialCode: "+44",
        sampleNumber: "+44 7911 123456",
        service: "All Platforms (30-Day Dedicated)",
        type: "Private Dedicated Line",
        mode: "rental",
        delivery: "Active for 30 Days",
        carrierType: "UK Dedicated SIM",
        price: 9500,
        tag: "30-Day UK",
    },
];

const QUICK_PLATFORMS = [
    "All",
    "WhatsApp",
    "OpenAI",
    "Google",
    "Telegram",
    "PayPal",
];

interface VirtualSmsHubProps {
    globalSearchQuery: string;
    payingCode: string | null;
    onOrderNumber: (item: SmsNumberItem) => void;
}

export function VirtualSmsHub({
    globalSearchQuery,
    payingCode,
    onOrderNumber,
}: VirtualSmsHubProps) {
    const [mode, setMode] = useState<SmsMode>("otp");
    const [smsSearch, setSmsSearch] = useState("");
    const [platformChip, setPlatformChip] = useState("All");
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Ready to be populated from Supabase `sms_orders` once API is connected
    const [activeSessions] = useState<ActiveSmsSession[]>([]);

    const combinedQuery = (smsSearch || globalSearchQuery).trim().toLowerCase();

    const filteredCatalog = SMS_CATALOG.filter((item) => {
        if (mode !== "history" && item.mode !== mode) return false;
        const matchesChip =
            platformChip === "All" ||
            item.service.toLowerCase().includes(platformChip.toLowerCase());
        const matchesSearch =
            !combinedQuery ||
            item.country.toLowerCase().includes(combinedQuery) ||
            item.dialCode.toLowerCase().includes(combinedQuery) ||
            item.service.toLowerCase().includes(combinedQuery) ||
            item.carrierType.toLowerCase().includes(combinedQuery);
        return matchesChip && matchesSearch;
    });

    function copyText(id: string, value: string) {
        void navigator.clipboard.writeText(value);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1800);
    }

    return (
        <div className="space-y-6">
            {/* Top Status & Quick Action Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/[0.07] bg-gradient-to-br from-[#0B1528]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)] sm:p-6">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#00F59B]/25 bg-[#00F59B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#00F59B]">
                        <span className="h-2 w-2 rounded-full bg-[#00F59B]" />
                        Non-VoIP Carrier Hub Online
                    </div>
                    <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                        Virtual SMS &amp; Non-VoIP Numbers
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                        Instant 20-minute OTP verifications or 30-day dedicated SIM rentals.
                        Pay per number via Paystack—no wallet balance required.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setMode("otp")}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${mode === "otp"
                                ? "bg-[#00F59B] text-[#040812]"
                                : "border border-white/10 bg-[#050A15] text-slate-200 hover:border-[#00F59B]/40"
                            }`}
                    >
                        <Smartphone className="h-4 w-4" />
                        Buy Instant OTP
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("rental")}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${mode === "rental"
                                ? "bg-amber-400 text-[#040812]"
                                : "border border-white/10 bg-[#050A15] text-slate-200 hover:border-amber-400/40"
                            }`}
                    >
                        <Clock className="h-4 w-4" />
                        Rent Line (30 Days)
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("history")}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${mode === "history"
                                ? "bg-white text-[#040812]"
                                : "border border-white/10 bg-[#050A15] text-slate-200 hover:border-white/30"
                            }`}
                    >
                        <History className="h-4 w-4" />
                        Numbers History
                    </button>
                </div>
            </div>

            {/* 3 Quick Highlight Cards */}
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/[0.07] bg-[#081020]/90 p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Number Quality</span>
                        <ShieldCheck className="h-4 w-4 text-[#00F59B]" />
                    </div>
                    <p className="mt-2 text-sm font-bold text-white">
                        Real SIM (Non-VoIP)
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                        Built for strict US/UK/EU OTP checks
                    </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#081020]/90 p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Active Numbers</span>
                        <MessageSquare className="h-4 w-4 text-amber-400" />
                    </div>
                    <p className="mt-2 text-sm font-bold text-white">
                        {activeSessions.length} Active
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                        SMS inbox auto-refreshes every 8s
                    </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#081020]/90 p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Delivery Guarantee</span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    </div>
                    <p className="mt-2 text-sm font-bold text-white">
                        Auto-Retry if No SMS
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                        Instant replacement when codes time out
                    </p>
                </div>
            </div>

            {/* Order Builder: Search + Platform Chips + Number Cards */}
            {mode !== "history" && (
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="relative w-full sm:max-w-md">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={smsSearch}
                                onChange={(e) => setSmsSearch(e.target.value)}
                                placeholder="Search country (US, UK, CA) or app (WhatsApp, OpenAI)..."
                                className="w-full rounded-xl border border-white/[0.1] bg-[#050A15] py-2.5 pl-10 pr-8 text-xs text-white placeholder-slate-500 focus:border-[#00F59B]/50 focus:outline-none"
                            />
                            {smsSearch && (
                                <button
                                    type="button"
                                    onClick={() => setSmsSearch("")}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        {mode === "otp" && (
                            <div className="flex flex-wrap gap-1.5">
                                {QUICK_PLATFORMS.map((chip) => (
                                    <button
                                        key={chip}
                                        type="button"
                                        onClick={() => setPlatformChip(chip)}
                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${platformChip === chip
                                                ? "bg-[#00F59B] text-[#040812]"
                                                : "border border-white/[0.08] bg-[#081020] text-slate-300 hover:text-white"
                                            }`}
                                    >
                                        {chip}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {filteredCatalog.length === 0 ? (
                        <div className="rounded-2xl border border-white/[0.07] bg-[#050A15] p-6 text-center text-xs text-slate-400">
                            No numbers matched your filter. Try clearing the search or
                            switching between Instant OTP and Rent Line.
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {filteredCatalog.map((num) => (
                                <div
                                    key={num.code}
                                    className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-sm font-bold text-white">
                                                {num.country} ({num.dialCode})
                                            </span>
                                            <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
                                                {num.tag}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-[11px] font-medium text-[#00F59B]">
                                            {num.carrierType}
                                        </p>
                                        <p className="mt-2 text-xs font-semibold text-slate-200">
                                            {num.service}
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-400">
                                            {num.type} · {num.delivery}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5">
                                        <span className="text-base font-extrabold text-white">
                                            ₦{num.price.toLocaleString()}
                                        </span>
                                        <button
                                            type="button"
                                            disabled={payingCode !== null}
                                            onClick={() => onOrderNumber(num)}
                                            className="rounded-xl bg-[#00F59B] px-3.5 py-2 text-xs font-bold text-[#040812] transition hover:opacity-95 disabled:opacity-50"
                                        >
                                            {payingCode === num.code
                                                ? "Opening..."
                                                : mode === "rental"
                                                    ? "Rent Line"
                                                    : "Get Number"}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Active Numbers & Live SMS Inbox (Allsmsverify-style bottom panel) */}
            <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-base font-extrabold text-white">
                            Active Numbers &amp; Live SMS Inbox
                        </h3>
                        <p className="text-xs text-slate-400">
                            Incoming OTP codes auto-refresh every 8 seconds while this tab is
                            open.
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#050A15] px-3 py-1.5 text-[11px] font-semibold text-slate-300">
                        <RefreshCw className="h-3 w-3 text-[#00F59B]" />
                        Auto-Sync Ready
                    </span>
                </div>

                {activeSessions.length === 0 ? (
                    <div className="mt-4 rounded-2xl border border-white/[0.06] bg-[#050A15] p-6 text-center text-xs text-slate-400">
                        No active numbers right now. Purchase an Instant OTP or 30-Day
                        Rental above and your assigned phone number and incoming SMS code
                        will appear here automatically.
                    </div>
                ) : (
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-white/[0.08] text-slate-400">
                                    <th className="py-2.5 pr-4">Phone Number</th>
                                    <th className="py-2.5 pr-4">Country / Service</th>
                                    <th className="py-2.5 pr-4">OTP Code</th>
                                    <th className="py-2.5 pr-4">Time Left</th>
                                    <th className="py-2.5">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.05]">
                                {activeSessions.map((session) => (
                                    <tr key={session.id} className="text-slate-200">
                                        <td className="py-3 pr-4 font-mono font-bold text-[#00F59B]">
                                            <button
                                                type="button"
                                                onClick={() => copyText(session.id, session.phoneNumber)}
                                                className="inline-flex items-center gap-1.5 hover:underline"
                                            >
                                                {session.phoneNumber}
                                                {copiedId === session.id ? (
                                                    <Check className="h-3.5 w-3.5" />
                                                ) : (
                                                    <Copy className="h-3.5 w-3.5 text-slate-400" />
                                                )}
                                            </button>
                                        </td>
                                        <td className="py-3 pr-4">
                                            {session.country} · {session.service}
                                        </td>
                                        <td className="py-3 pr-4 font-mono font-extrabold text-white">
                                            {session.otpCode || "Waiting..."}
                                        </td>
                                        <td className="py-3 pr-4 text-slate-400">
                                            {session.timeLeft}
                                        </td>
                                        <td className="py-3">
                                            <span className="rounded-full bg-[#00F59B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#00F59B]">
                                                {session.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
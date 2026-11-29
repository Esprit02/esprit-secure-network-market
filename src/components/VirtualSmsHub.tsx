import { useEffect, useState } from "react";
import {
    Smartphone,
    Search,
    RefreshCw,
    Copy,
    Check,
    Clock,
    CheckCircle2,
    XCircle,
} from "lucide-react";
import { syncMySmsOrders, type SmsOrderRecord } from "@/lib/sms.functions";

export interface SmsProductItem {
    code: string;
    country:
    | "United States"
    | "United Kingdom"
    | "Canada"
    | "Australia"
    | "Germany"
    | "Netherlands";
    dialCode: string;
    service: string;
    apiService: string;
    mode: "otp" | "rental";
    price: number;
    tag: string;
}

const COUNTRIES = [
    "All",
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "Germany",
    "Netherlands",
] as const;

type CountryFilter = (typeof COUNTRIES)[number];

const SMS_CATALOG: SmsProductItem[] = [
    {
        code: "us-wa",
        country: "United States",
        dialCode: "+1",
        service: "WhatsApp",
        apiService: "WhatsApp",
        mode: "otp",
        price: 1500,
        tag: "Non-VoIP SIM",
    },
    {
        code: "us-openai",
        country: "United States",
        dialCode: "+1",
        service: "OpenAI / ChatGPT",
        apiService: "OpenAI",
        mode: "otp",
        price: 1200,
        tag: "Non-VoIP SIM",
    },
    {
        code: "us-google",
        country: "United States",
        dialCode: "+1",
        service: "Google / Gmail",
        apiService: "Google",
        mode: "otp",
        price: 1200,
        tag: "Non-VoIP SIM",
    },
    {
        code: "us-any",
        country: "United States",
        dialCode: "+1",
        service: "Not Listed / Any Site",
        apiService: "Not Listed",
        mode: "otp",
        price: 1400,
        tag: "Universal OTP",
    },
    {
        code: "uk-wa",
        country: "United Kingdom",
        dialCode: "+44",
        service: "WhatsApp",
        apiService: "WhatsApp",
        mode: "otp",
        price: 1400,
        tag: "Non-VoIP SIM",
    },
    {
        code: "uk-any",
        country: "United Kingdom",
        dialCode: "+44",
        service: "Not Listed / Any Site",
        apiService: "Not Listed",
        mode: "otp",
        price: 1300,
        tag: "Universal OTP",
    },
    {
        code: "ca-wa",
        country: "Canada",
        dialCode: "+1",
        service: "WhatsApp",
        apiService: "WhatsApp",
        mode: "otp",
        price: 1500,
        tag: "Non-VoIP SIM",
    },
    {
        code: "ca-any",
        country: "Canada",
        dialCode: "+1",
        service: "Not Listed / Any Site",
        apiService: "Not Listed",
        mode: "otp",
        price: 1400,
        tag: "Universal OTP",
    },
    {
        code: "au-any",
        country: "Australia",
        dialCode: "+61",
        service: "Not Listed / Any Site",
        apiService: "Not Listed",
        mode: "otp",
        price: 1500,
        tag: "Universal OTP",
    },
    {
        code: "de-any",
        country: "Germany",
        dialCode: "+49",
        service: "Not Listed / Any Site",
        apiService: "Not Listed",
        mode: "otp",
        price: 1400,
        tag: "Universal OTP",
    },
    {
        code: "nl-any",
        country: "Netherlands",
        dialCode: "+31",
        service: "Not Listed / Any Site",
        apiService: "Not Listed",
        mode: "otp",
        price: 1300,
        tag: "Universal OTP",
    },
];

interface VirtualSmsHubProps {
    userId: string;
    globalSearchQuery: string;
    payingCode: string | null;
    onOrderNumber: (item: SmsProductItem) => void;
    refreshTrigger?: number;
}

export function VirtualSmsHub({
    userId,
    globalSearchQuery,
    payingCode,
    onOrderNumber,
    refreshTrigger = 0,
}: VirtualSmsHubProps) {
    const [selectedCountry, setSelectedCountry] = useState<CountryFilter>("All");
    const [localSearch, setLocalSearch] = useState("");
    const [orders, setOrders] = useState<SmsOrderRecord[]>([]);
    const [syncing, setSyncing] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    async function refreshInbox() {
        if (!userId) return;
        setSyncing(true);
        try {
            const list = (await (
                syncMySmsOrders as (args: {
                    data: { userId: string };
                }) => Promise<SmsOrderRecord[]>
            )({ data: { userId } })) as SmsOrderRecord[];
            if (Array.isArray(list)) setOrders(list);
        } catch {
            // Keep current inbox state on temporary network hiccup
        } finally {
            setSyncing(false);
        }
    }

    useEffect(() => {
        void refreshInbox();
        const timer = setInterval(() => {
            void refreshInbox();
        }, 8000);
        return () => clearInterval(timer);
    }, [userId, refreshTrigger]);

    function copyText(id: string, value: string) {
        void navigator.clipboard.writeText(value);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }

    const query = (localSearch || globalSearchQuery).trim().toLowerCase();
    const filteredCatalog = SMS_CATALOG.filter((item) => {
        const matchesCountry =
            selectedCountry === "All" || item.country === selectedCountry;
        const matchesQuery =
            !query ||
            item.country.toLowerCase().includes(query) ||
            item.service.toLowerCase().includes(query) ||
            item.dialCode.includes(query);
        return matchesCountry && matchesQuery;
    });

    return (
        <div className="space-y-6">
            {/* Live OTP Inbox */}
            <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-extrabold text-white">
                            Live OTP Inbox
                        </h2>
                        <p className="text-xs text-slate-400">
                            Auto-refreshes every 8 seconds. Your purchased numbers and
                            incoming codes appear here.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => void refreshInbox()}
                        disabled={syncing}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#050A15] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#00F59B]/40 disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-3.5 w-3.5 text-[#00F59B] ${syncing ? "animate-spin" : ""}`}
                        />
                        {syncing ? "Checking..." : "Refresh Inbox"}
                    </button>
                </div>

                {orders.length === 0 ? (
                    <div className="mt-4 rounded-2xl border border-white/[0.06] bg-[#050A15] p-4 text-xs text-slate-400">
                        No active numbers yet. Pick a country and service below to receive a
                        Non-VoIP SIM number instantly.
                    </div>
                ) : (
                    <div className="mt-4 space-y-3">
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#050A15] p-4"
                            >
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-bold text-white">
                                            {order.country} · {order.service}
                                        </span>
                                        {order.status === "received" ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#00F59B]/15 px-2 py-0.5 text-[10px] font-bold text-[#00F59B]">
                                                <CheckCircle2 className="h-3 w-3" /> Received
                                            </span>
                                        ) : order.status === "expired" ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-400">
                                                <XCircle className="h-3 w-3" /> Expired
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                                                <Clock className="h-3 w-3" /> Waiting for SMS...
                                            </span>
                                        )}
                                    </div>

                                    {order.phone_number && (
                                        <div className="flex items-center gap-2">
                                            <code className="font-mono text-sm font-bold text-slate-100">
                                                {order.phone_number}
                                            </code>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    copyText(`num-${order.id}`, order.phone_number || "")
                                                }
                                                className="rounded-lg border border-white/10 p-1 text-slate-300 hover:border-[#00F59B]/40"
                                            >
                                                {copiedId === `num-${order.id}` ? (
                                                    <Check className="h-3.5 w-3.5 text-[#00F59B]" />
                                                ) : (
                                                    <Copy className="h-3.5 w-3.5" />
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {order.otp_code && (
                                    <div className="flex items-center gap-2 rounded-xl border border-[#00F59B]/30 bg-[#00F59B]/10 px-3 py-2">
                                        <span className="font-mono text-base font-extrabold text-[#00F59B]">
                                            {order.otp_code}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                copyText(`otp-${order.id}`, order.otp_code || "")
                                            }
                                            className="rounded-lg bg-[#00F59B] px-2 py-1 text-[11px] font-bold text-[#040812]"
                                        >
                                            {copiedId === `otp-${order.id}` ? "Copied" : "Copy OTP"}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Country Filter + Search */}
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-extrabold text-white">
                            Virtual Non-VoIP Numbers (₦)
                        </h2>
                        <p className="text-xs text-slate-400">
                            Real SIM verification numbers across US, UK, Canada, Australia,
                            Germany, and Netherlands.
                        </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={localSearch}
                            onChange={(e) => setLocalSearch(e.target.value)}
                            placeholder="Search app or country..."
                            className="w-full rounded-xl border border-white/[0.08] bg-[#050A15] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-[#00F59B]/50 focus:outline-none"
                        />
                    </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {COUNTRIES.map((country) => (
                        <button
                            key={country}
                            type="button"
                            onClick={() => setSelectedCountry(country)}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${selectedCountry === country
                                    ? "bg-[#00F59B] text-[#040812]"
                                    : "border border-white/[0.08] bg-[#081020] text-slate-300 hover:text-white"
                                }`}
                        >
                            {country}
                        </button>
                    ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredCatalog.map((item) => (
                        <div
                            key={item.code}
                            className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00F59B]">
                                        <Smartphone className="h-3.5 w-3.5" />
                                        {item.country} ({item.dialCode})
                                    </span>
                                    <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                                        {item.tag}
                                    </span>
                                </div>
                                <h3 className="mt-2 text-base font-extrabold text-white">
                                    {item.service}
                                </h3>
                                <p className="mt-1 text-xs text-slate-400">
                                    Instant 20-min OTP delivery · Auto-refund if undelivered
                                </p>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
                                <span className="text-lg font-extrabold text-white">
                                    ₦{item.price.toLocaleString()}
                                </span>
                                <button
                                    type="button"
                                    disabled={payingCode === item.code}
                                    onClick={() => onOrderNumber(item)}
                                    className="rounded-xl bg-[#00F59B] px-3.5 py-2 text-xs font-bold text-[#040812] transition hover:opacity-95 disabled:opacity-50"
                                >
                                    {payingCode === item.code ? "Opening..." : "Get Number"}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
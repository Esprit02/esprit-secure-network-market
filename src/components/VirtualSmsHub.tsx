import { useEffect, useMemo, useState } from "react";
import {
    Smartphone,
    Search,
    RefreshCw,
    Copy,
    Check,
    Clock,
    CheckCircle2,
    XCircle,
    Loader2,
} from "lucide-react";
import {
    syncMySmsOrders,
    listSmspoolServices,
    getSmspoolLivePrice,
    type SmsOrderRecord,
    type SmspoolServiceOption,
} from "@/lib/sms.functions";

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

const COUNTRIES: { name: SmsProductItem["country"]; dialCode: string }[] = [
    { name: "United States", dialCode: "+1" },
    { name: "United Kingdom", dialCode: "+44" },
    { name: "Canada", dialCode: "+1" },
    { name: "Australia", dialCode: "+61" },
    { name: "Germany", dialCode: "+49" },
    { name: "Netherlands", dialCode: "+31" },
];

const POPULAR_SERVICES = [
    "WhatsApp",
    "OpenAI",
    "Google",
    "Telegram",
    "PayPal",
    "Facebook",
    "TikTok",
    "Not Listed",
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
    const [selectedCountry, setSelectedCountry] =
        useState<SmsProductItem["country"]>("United States");
    const [services, setServices] = useState<SmspoolServiceOption[]>([]);
    const [loadingServices, setLoadingServices] = useState(true);
    const [selectedService, setSelectedService] = useState<string>("WhatsApp");
    const [localSearch, setLocalSearch] = useState("");

    const [livePrice, setLivePrice] = useState<{
        loading: boolean;
        available: boolean;
        ngnPrice: number;
        message: string | null;
    }>({
        loading: false,
        available: false,
        ngnPrice: 0,
        message: null,
    });

    const [orders, setOrders] = useState<SmsOrderRecord[]>([]);
    const [syncing, setSyncing] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Load live SMSPool service catalog once
    useEffect(() => {
        let active = true;
        async function loadServices() {
            setLoadingServices(true);
            try {
                const list = (await (
                    listSmspoolServices as () => Promise<SmspoolServiceOption[]>
                )()) as SmspoolServiceOption[];
                if (active && Array.isArray(list) && list.length > 0) {
                    setServices(list);
                }
            } catch {
                // Fallback to popular services if API is temporarily unreachable
                if (active) {
                    setServices(
                        POPULAR_SERVICES.map((name) => ({ id: name, name }))
                    );
                }
            } finally {
                if (active) setLoadingServices(false);
            }
        }
        void loadServices();
        return () => {
            active = false;
        };
    }, []);

    // Fetch live Naira price whenever country or service changes
    useEffect(() => {
        if (!selectedCountry || !selectedService) return;
        let active = true;

        async function checkPrice() {
            setLivePrice((prev) => ({ ...prev, loading: true, message: null }));
            try {
                const res = (await (
                    getSmspoolLivePrice as (args: {
                        data: { country: string; service: string };
                    }) => Promise<{
                        available: boolean;
                        ngnPrice: number;
                        message: string | null;
                    }>
                )({
                    data: { country: selectedCountry, service: selectedService },
                })) as {
                    available: boolean;
                    ngnPrice: number;
                    message: string | null;
                };

                if (active) {
                    setLivePrice({
                        loading: false,
                        available: res.available,
                        ngnPrice: res.ngnPrice,
                        message: res.message,
                    });
                }
            } catch {
                if (active) {
                    setLivePrice({
                        loading: false,
                        available: false,
                        ngnPrice: 0,
                        message: "Unable to fetch live price right now.",
                    });
                }
            }
        }

        void checkPrice();
        return () => {
            active = false;
        };
    }, [selectedCountry, selectedService]);

    // 8-second live OTP inbox polling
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
            // Keep current inbox state on temporary hiccup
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
    const filteredServices = useMemo(() => {
        if (!query) return services.slice(0, 30);
        return services
            .filter((s) => s.name.toLowerCase().includes(query))
            .slice(0, 40);
    }, [services, query]);

    const activeCountryObj =
        COUNTRIES.find((c) => c.name === selectedCountry) || COUNTRIES[0];
    const itemCode = `${selectedCountry.toLowerCase().replace(/\s+/g, "-")}-${selectedService
        .toLowerCase()
        .replace(/\s+/g, "-")}`;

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

            {/* Live Order Builder */}
            <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)] space-y-5">
                <div>
                    <h2 className="text-xl font-extrabold text-white">
                        Virtual Non-VoIP Numbers (₦)
                    </h2>
                    <p className="text-xs text-slate-400">
                        Select your country and search any app or website for live wholesale
                        Naira pricing.
                    </p>
                </div>

                {/* Step 1: Country */}
                <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-300">1. Choose Country</p>
                    <div className="flex flex-wrap gap-1.5">
                        {COUNTRIES.map((country) => (
                            <button
                                key={country.name}
                                type="button"
                                onClick={() => setSelectedCountry(country.name)}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${selectedCountry === country.name
                                        ? "bg-[#00F59B] text-[#040812]"
                                        : "border border-white/[0.08] bg-[#050A15] text-slate-300 hover:text-white"
                                    }`}
                            >
                                {country.name} ({country.dialCode})
                            </button>
                        ))}
                    </div>
                </div>

                {/* Step 2: Search & Pick Service */}
                <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-300">
                        2. Choose App or Website
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                        {POPULAR_SERVICES.map((name) => (
                            <button
                                key={name}
                                type="button"
                                onClick={() => setSelectedService(name)}
                                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${selectedService === name
                                        ? "border border-[#00F59B] bg-[#00F59B]/15 text-[#00F59B]"
                                        : "border border-white/[0.07] bg-[#050A15] text-slate-300 hover:text-white"
                                    }`}
                            >
                                {name}
                            </button>
                        ))}
                    </div>

                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={localSearch}
                            onChange={(e) => setLocalSearch(e.target.value)}
                            placeholder={
                                loadingServices
                                    ? "Loading live services..."
                                    : `Search ${services.length}+ apps & websites (e.g. OpenAI, PayPal, Uber)...`
                            }
                            className="w-full rounded-xl border border-white/[0.08] bg-[#050A15] py-2.5 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-[#00F59B]/50 focus:outline-none"
                        />
                    </div>

                    {localSearch.trim().length > 0 && (
                        <div className="max-h-48 overflow-y-auto rounded-xl border border-white/[0.08] bg-[#050A15] p-2">
                            {filteredServices.length === 0 ? (
                                <p className="p-2 text-xs text-slate-400">
                                    No exact match—try selecting{" "}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedService("Not Listed");
                                            setLocalSearch("");
                                        }}
                                        className="font-bold text-[#00F59B] underline"
                                    >
                                        Not Listed
                                    </button>
                                    .
                                </p>
                            ) : (
                                <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                                    {filteredServices.map((svc) => (
                                        <button
                                            key={svc.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedService(svc.name);
                                                setLocalSearch("");
                                            }}
                                            className={`rounded-lg px-2.5 py-1.5 text-left text-xs transition ${selectedService === svc.name
                                                    ? "bg-[#00F59B] font-bold text-[#040812]"
                                                    : "text-slate-200 hover:bg-white/[0.06]"
                                                }`}
                                        >
                                            {svc.name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Step 3: Live Price & Checkout Card */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#00F59B]/25 bg-[#050A15] p-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#00F59B]">
                            <Smartphone className="h-3.5 w-3.5" />
                            <span>
                                {activeCountryObj.name} ({activeCountryObj.dialCode})
                            </span>
                            <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[10px] text-amber-300">
                                Non-VoIP SIM
                            </span>
                        </div>
                        <h3 className="text-base font-extrabold text-white">
                            {selectedService}
                        </h3>
                        <p className="text-xs text-slate-400">
                            {livePrice.loading
                                ? "Checking live stock and Naira rate..."
                                : livePrice.available
                                    ? "Instant 20-min OTP delivery · Auto-refund if undelivered"
                                    : livePrice.message || "Out of stock for this country."}
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            {livePrice.loading ? (
                                <Loader2 className="h-5 w-5 animate-spin text-[#00F59B]" />
                            ) : livePrice.available ? (
                                <span className="text-xl font-extrabold text-white">
                                    ₦{livePrice.ngnPrice.toLocaleString()}
                                </span>
                            ) : (
                                <span className="text-xs font-bold text-rose-400">
                                    Unavailable
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            disabled={
                                livePrice.loading ||
                                !livePrice.available ||
                                payingCode === itemCode
                            }
                            onClick={() =>
                                onOrderNumber({
                                    code: itemCode,
                                    country: activeCountryObj.name,
                                    dialCode: activeCountryObj.dialCode,
                                    service: selectedService,
                                    apiService: selectedService,
                                    mode: "otp",
                                    price: livePrice.ngnPrice,
                                    tag: "Non-VoIP SIM",
                                })
                            }
                            className="rounded-xl bg-[#00F59B] px-4 py-2.5 text-xs font-bold text-[#040812] transition hover:opacity-95 disabled:opacity-40"
                        >
                            {payingCode === itemCode ? "Opening..." : "Get Number"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
import { useEffect, useMemo, useRef, useState } from "react";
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
    ChevronDown,
    Globe,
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

export interface VirtualSmsHubProps {
    userId: string;
    globalSearchQuery: string;
    payingCode: string | null;
    onOrderNumber: (item: SmsProductItem) => void;
    refreshTrigger?: number;
}

const COUNTRIES: {
    name: SmsProductItem["country"];
    dialCode: string;
    code: string;
}[] = [
        { name: "United States", dialCode: "+1", code: "US" },
        { name: "United Kingdom", dialCode: "+44", code: "UK" },
        { name: "Canada", dialCode: "+1", code: "CA" },
        { name: "Australia", dialCode: "+61", code: "AU" },
        { name: "Germany", dialCode: "+49", code: "DE" },
        { name: "Netherlands", dialCode: "+31", code: "NL" },
    ];

const PRIORITY_SERVICE_KEYWORDS = [
    "whatsapp",
    "telegram",
    "google",
    "facebook",
    "instagram",
    "tiktok",
    "twitter",
    "snapchat",
    "discord",
    "linkedin",
    "pinterest",
    "reddit",
    "tinder",
    "bumble",
    "hinge",
    "badoo",
    "okcupid",
    "paypal",
    "wise",
    "revolut",
    "cash app",
    "venmo",
    "zelle",
    "payoneer",
    "stripe",
    "binance",
    "bybit",
    "kucoin",
    "coinbase",
    "okx",
    "amazon",
    "ebay",
    "aliexpress",
    "temu",
    "walmart",
    "etsy",
    "shopify",
    "fiverr",
    "upwork",
    "uber",
    "bolt",
    "airbnb",
    "microsoft",
    "yahoo",
    "apple",
    "openai",
    "claude",
    "github",
    "netflix",
    "spotify",
    "gopay",
    "blibli",
    "not listed",
];

function findServiceByKeyword(
    services: SmspoolServiceOption[],
    keyword: string
): SmspoolServiceOption | undefined {
    const kw = keyword.toLowerCase();
    return (
        services.find((s) => s.name.toLowerCase() === kw) ||
        services.find((s) => s.name.toLowerCase().includes(kw))
    );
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
    const [countrySearch, setCountrySearch] = useState("");
    const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);

    const [services, setServices] = useState<SmspoolServiceOption[]>([]);
    const [loadingServices, setLoadingServices] = useState(true);
    const [selectedService, setSelectedService] =
        useState<SmspoolServiceOption | null>(null);
    const [serviceSearch, setServiceSearch] = useState("");
    const [serviceDropdownOpen, setServiceDropdownOpen] = useState(false);

    const countryBoxRef = useRef<HTMLDivElement | null>(null);
    const serviceBoxRef = useRef<HTMLDivElement | null>(null);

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

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (
                countryBoxRef.current &&
                !countryBoxRef.current.contains(e.target as Node)
            ) {
                setCountryDropdownOpen(false);
            }
            if (
                serviceBoxRef.current &&
                !serviceBoxRef.current.contains(e.target as Node)
            ) {
                setServiceDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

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
                    const defaultSvc =
                        findServiceByKeyword(list, "whatsapp") || list[0];
                    setSelectedService(defaultSvc);
                }
            } catch {
                // Keep empty if API is temporarily unreachable
            } finally {
                if (active) setLoadingServices(false);
            }
        }
        void loadServices();
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!selectedCountry || !selectedService) return;
        const serviceId = selectedService.id;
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
                    data: { country: selectedCountry, service: serviceId },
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

    useEffect(() => {
        if (!userId) return;
        let active = true;

        async function runSync() {
            if (active) setSyncing(true);
            try {
                const list = (await (
                    syncMySmsOrders as (args: {
                        data: { userId: string };
                    }) => Promise<SmsOrderRecord[]>
                )({ data: { userId } })) as SmsOrderRecord[];
                if (active && Array.isArray(list)) {
                    setOrders(list);
                }
            } catch {
                // Keep current inbox state on temporary hiccup
            } finally {
                if (active) setSyncing(false);
            }
        }

        void runSync();
        const timer = setInterval(() => {
            void runSync();
        }, 8000);

        return () => {
            active = false;
            clearInterval(timer);
        };
    }, [userId, refreshTrigger]);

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

    function copyText(id: string, value: string) {
        void navigator.clipboard.writeText(value);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }

    const filteredCountries = useMemo(() => {
        const q = countrySearch.trim().toLowerCase();
        if (!q) return COUNTRIES;
        return COUNTRIES.filter(
            (c) =>
                c.name.toLowerCase().includes(q) ||
                c.code.toLowerCase().includes(q) ||
                c.dialCode.includes(q)
        );
    }, [countrySearch]);

    const orderedServices = useMemo(() => {
        if (services.length === 0) return [];
        const seen = new Set<string>();
        const pinned: SmspoolServiceOption[] = [];

        for (const kw of PRIORITY_SERVICE_KEYWORDS) {
            const match = findServiceByKeyword(services, kw);
            if (match && !seen.has(match.id)) {
                seen.add(match.id);
                pinned.push(match);
            }
        }

        const rest = services.filter((s) => !seen.has(s.id));
        return [...pinned, ...rest];
    }, [services]);

    const activeServiceQuery = (serviceSearch || globalSearchQuery)
        .trim()
        .toLowerCase();

    const filteredServices = useMemo(() => {
        if (!activeServiceQuery) return orderedServices.slice(0, 60);
        return orderedServices
            .filter((s) => s.name.toLowerCase().includes(activeServiceQuery))
            .slice(0, 60);
    }, [orderedServices, activeServiceQuery]);

    const activeCountryObj =
        COUNTRIES.find((c) => c.name === selectedCountry) || COUNTRIES[0];
    const itemCode = `${selectedCountry.toLowerCase().replace(/\s+/g, "-")}-${selectedService?.id || "none"
        }`;

    return (
        <div className="space-y-6">
            <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-extrabold text-white">Live OTP Inbox</h2>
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
                            className={`h-3.5 w-3.5 text-[#00F59B] ${syncing ? "animate-spin" : ""
                                }`}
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

            <div className="space-y-5 rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                <div>
                    <h2 className="text-xl font-extrabold text-white">
                        Buy Virtual Non-VoIP Number (₦)
                    </h2>
                    <p className="text-xs text-slate-400">
                        Search your country and platform below for live wholesale Naira
                        rates.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div ref={countryBoxRef} className="relative space-y-1.5">
                        <label className="block text-xs font-bold text-slate-300">
                            1. Country
                        </label>
                        <div className="relative">
                            <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00F59B]" />
                            <input
                                type="text"
                                value={
                                    countryDropdownOpen
                                        ? countrySearch
                                        : `${activeCountryObj.name} (${activeCountryObj.dialCode})`
                                }
                                onFocus={() => {
                                    setCountrySearch("");
                                    setCountryDropdownOpen(true);
                                    setServiceDropdownOpen(false);
                                }}
                                onChange={(e) => {
                                    setCountrySearch(e.target.value);
                                    setCountryDropdownOpen(true);
                                }}
                                placeholder="Search country (US, UK, Canada...)"
                                className="w-full rounded-xl border border-white/[0.1] bg-[#050A15] py-3 pl-9 pr-9 text-xs font-semibold text-white placeholder-slate-500 focus:border-[#00F59B]/60 focus:outline-none"
                            />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        </div>

                        {countryDropdownOpen && (
                            <div className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-white/[0.1] bg-[#070E1C] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
                                {filteredCountries.length === 0 ? (
                                    <p className="px-3 py-2 text-xs text-slate-400">
                                        No matching country.
                                    </p>
                                ) : (
                                    filteredCountries.map((country) => (
                                        <button
                                            key={country.name}
                                            type="button"
                                            onClick={() => {
                                                setSelectedCountry(country.name);
                                                setCountrySearch("");
                                                setCountryDropdownOpen(false);
                                            }}
                                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${selectedCountry === country.name
                                                    ? "bg-[#00F59B] text-[#040812]"
                                                    : "text-slate-200 hover:bg-white/[0.06]"
                                                }`}
                                        >
                                            <span>{country.name}</span>
                                            <span
                                                className={`font-mono text-[11px] ${selectedCountry === country.name
                                                        ? "text-[#040812]/80"
                                                        : "text-slate-400"
                                                    }`}
                                            >
                                                {country.dialCode}
                                            </span>
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    <div ref={serviceBoxRef} className="relative space-y-1.5">
                        <label className="block text-xs font-bold text-slate-300">
                            2. Service / App ({services.length || "1400"}+ available)
                        </label>
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400" />
                            <input
                                type="text"
                                value={
                                    serviceDropdownOpen
                                        ? serviceSearch
                                        : selectedService?.name || ""
                                }
                                onFocus={() => {
                                    setServiceSearch("");
                                    setServiceDropdownOpen(true);
                                    setCountryDropdownOpen(false);
                                }}
                                onChange={(e) => {
                                    setServiceSearch(e.target.value);
                                    setServiceDropdownOpen(true);
                                }}
                                placeholder={
                                    loadingServices
                                        ? "Loading services..."
                                        : "Search service (WhatsApp, OpenAI, PayPal...)"
                                }
                                className="w-full rounded-xl border border-white/[0.1] bg-[#050A15] py-3 pl-9 pr-9 text-xs font-semibold text-white placeholder-slate-500 focus:border-[#00F59B]/60 focus:outline-none"
                            />
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        </div>

                        {serviceDropdownOpen && (
                            <div className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-white/[0.1] bg-[#070E1C] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
                                {loadingServices ? (
                                    <p className="px-3 py-2 text-xs text-slate-400">
                                        Loading live services...
                                    </p>
                                ) : filteredServices.length === 0 ? (
                                    <p className="px-3 py-2 text-xs text-slate-400">
                                        No match found. Try searching{" "}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const fallback =
                                                    findServiceByKeyword(services, "not listed") ||
                                                    findServiceByKeyword(services, "other");
                                                if (fallback) setSelectedService(fallback);
                                                setServiceSearch("");
                                                setServiceDropdownOpen(false);
                                            }}
                                            className="font-bold text-[#00F59B] underline"
                                        >
                                            Not Listed
                                        </button>
                                        .
                                    </p>
                                ) : (
                                    filteredServices.map((svc) => (
                                        <button
                                            key={svc.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedService(svc);
                                                setServiceSearch("");
                                                setServiceDropdownOpen(false);
                                            }}
                                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${selectedService?.id === svc.id
                                                    ? "bg-[#00F59B] font-bold text-[#040812]"
                                                    : "text-slate-200 hover:bg-white/[0.06]"
                                                }`}
                                        >
                                            <span>{svc.name}</span>
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>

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
                            {selectedService?.name || "Select a service"}
                        </h3>
                        <p className="text-xs text-slate-400">
                            {livePrice.loading || loadingServices
                                ? "Checking live stock and Naira rate..."
                                : livePrice.available
                                    ? "Instant 20-min OTP delivery · Auto-refund if undelivered"
                                    : livePrice.message || "Out of stock for this country."}
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            {livePrice.loading || loadingServices ? (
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
                                loadingServices ||
                                livePrice.loading ||
                                !livePrice.available ||
                                !selectedService ||
                                payingCode === itemCode
                            }
                            onClick={() => {
                                if (!selectedService) return;
                                onOrderNumber({
                                    code: itemCode,
                                    country: activeCountryObj.name,
                                    dialCode: activeCountryObj.dialCode,
                                    service: selectedService.name,
                                    apiService: selectedService.id,
                                    mode: "otp",
                                    price: livePrice.ngnPrice,
                                    tag: "Non-VoIP SIM",
                                });
                            }}
                            className="rounded-xl bg-[#00F59B] px-5 py-2.5 text-xs font-bold text-[#040812] transition hover:opacity-95 disabled:opacity-40"
                        >
                            {payingCode === itemCode ? "Opening..." : "Get Number"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
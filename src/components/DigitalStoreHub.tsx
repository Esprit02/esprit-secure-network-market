import { useEffect, useMemo, useState } from "react";
import {
    BookOpen,
    Download,
    Lock,
    CheckCircle2,
    Loader2,
    Sparkles,
} from "lucide-react";
import {
    DIGITAL_CATALOG,
    getDigitalDownloadUrl,
    listMyDigitalPurchases,
    type DigitalCategory,
    type DigitalProductItem,
    type DigitalPurchaseRecord,
} from "@/lib/ebooks.functions";

const CATEGORIES: ("All" | DigitalCategory)[] = [
    "All",
    "Playbooks",
    "Project Guides",
    "Templates",
    "Classics",
];

export interface DigitalStoreHubProps {
    userId: string;
    globalSearchQuery: string;
    payingCode: string | null;
    refreshTrigger?: number;
    onBuyItem: (item: DigitalProductItem) => void;
    onError?: (message: string) => void;
}

export function DigitalStoreHub({
    userId,
    globalSearchQuery,
    payingCode,
    refreshTrigger = 0,
    onBuyItem,
    onError,
}: DigitalStoreHubProps) {
    const [selectedCategory, setSelectedCategory] = useState<
        "All" | DigitalCategory
    >("All");
    const [purchases, setPurchases] = useState<DigitalPurchaseRecord[]>([]);
    const [loadingPurchases, setLoadingPurchases] = useState(true);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        async function loadPurchases() {
            if (!userId) return;
            setLoadingPurchases(true);
            try {
                const rows = (await (
                    listMyDigitalPurchases as (args: {
                        data: { userId: string };
                    }) => Promise<DigitalPurchaseRecord[]>
                )({ data: { userId } })) as DigitalPurchaseRecord[];
                if (active && Array.isArray(rows)) {
                    setPurchases(rows);
                }
            } catch {
                // Keep current list on temporary hiccup
            } finally {
                if (active) setLoadingPurchases(false);
            }
        }
        void loadPurchases();
        return () => {
            active = false;
        };
    }, [userId, refreshTrigger]);

    const ownedIds = useMemo(
        () => new Set(purchases.map((p) => p.item_id)),
        [purchases]
    );

    const unlockedCount = useMemo(() => {
        return DIGITAL_CATALOG.filter(
            (item) => item.priceNgn === 0 || ownedIds.has(item.id)
        ).length;
    }, [ownedIds]);

    const filteredItems = useMemo(() => {
        const q = globalSearchQuery.trim().toLowerCase();
        return DIGITAL_CATALOG.filter((item) => {
            const matchesCat =
                selectedCategory === "All" || item.category === selectedCategory;
            const matchesQuery =
                !q ||
                item.title.toLowerCase().includes(q) ||
                item.subtitle.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q);
            return matchesCat && matchesQuery;
        });
    }, [selectedCategory, globalSearchQuery]);

    async function handleDownload(item: DigitalProductItem) {
        setDownloadingId(item.id);
        try {
            const res = (await (
                getDigitalDownloadUrl as (args: {
                    data: { userId: string; itemId: string };
                }) => Promise<{ signedUrl: string; filename: string }>
            )({ data: { userId, itemId: item.id } })) as {
                signedUrl: string;
                filename: string;
            };

            const link = document.createElement("a");
            link.href = res.signedUrl;
            link.download = res.filename;
            link.rel = "noopener noreferrer";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err: unknown) {
            const msg =
                err instanceof Error ? err.message : "Could not generate download link.";
            onError?.(msg);
        } finally {
            setDownloadingId(null);
        }
    }

    return (
        <div className="space-y-6 rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)] backdrop-blur-md">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#00F59B]/25 bg-[#00F59B]/10 px-3 py-0.5 text-[11px] font-bold text-[#00F59B]">
                        <Sparkles className="h-3 w-3" />
                        Student Digital Shelf · Free &amp; ₦300 Guides
                    </div>
                    <h2 className="mt-2 text-xl font-extrabold text-white">
                        Ebooks, Templates &amp; Project Guides
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                        Free classics and ₦300 student playbooks with instant PDF download.
                    </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#050A15] px-4 py-2.5 text-right text-xs">
                    <p className="text-slate-400">Available in Your Library</p>
                    <p className="mt-0.5 text-base font-extrabold text-[#00F59B]">
                        {loadingPurchases ? "..." : `${unlockedCount} Ready`}
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${selectedCategory === cat
                                ? "bg-[#00F59B] text-[#040812]"
                                : "border border-white/[0.08] bg-[#050A15] text-slate-300 hover:text-white"
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {filteredItems.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.07] bg-[#050A15] p-6 text-center text-xs text-slate-400">
                    No guides or templates match your current filter.
                </div>
            ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {filteredItems.map((item) => {
                        const isFree = item.priceNgn === 0;
                        const isOwned = ownedIds.has(item.id);
                        const canDownload = isFree || isOwned;
                        const codeKey = `ebook-${item.id}`;
                        const isPaying = payingCode === codeKey;
                        const isDownloading = downloadingId === item.id;

                        return (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#050A15] p-5 transition hover:border-[#00F59B]/35"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                                            <BookOpen className="h-3 w-3" />
                                            {item.category}
                                        </span>

                                        {isFree ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#00F59B]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#00F59B]">
                                                <Sparkles className="h-3 w-3" /> Free
                                            </span>
                                        ) : isOwned ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#00F59B]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#00F59B]">
                                                <CheckCircle2 className="h-3 w-3" /> Unlocked
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                                                <Lock className="h-3 w-3" /> {item.formatLabel}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="mt-3 text-base font-extrabold text-white">
                                        {item.title}
                                    </h3>
                                    <p className="mt-1.5 text-xs text-slate-400">
                                        {item.subtitle}
                                    </p>

                                    <ul className="mt-3.5 space-y-1.5 text-xs text-slate-300">
                                        {item.highlights.map((point) => (
                                            <li key={point} className="flex items-start gap-2">
                                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00F59B]" />
                                                <span>{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-wider text-slate-400">
                                            Price
                                        </p>
                                        <p
                                            className={`text-lg font-extrabold ${isFree ? "text-[#00F59B]" : "text-white"
                                                }`}
                                        >
                                            {isFree ? "Free" : `₦${item.priceNgn.toLocaleString()}`}
                                        </p>
                                    </div>

                                    {canDownload ? (
                                        <button
                                            type="button"
                                            disabled={isDownloading}
                                            onClick={() => void handleDownload(item)}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00F59B] px-4 py-2.5 text-xs font-bold text-[#040812] transition hover:opacity-95 disabled:opacity-50"
                                        >
                                            {isDownloading ? (
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            ) : (
                                                <Download className="h-3.5 w-3.5" />
                                            )}
                                            {isDownloading
                                                ? "Preparing..."
                                                : isFree
                                                    ? "Free Download"
                                                    : "Download"}
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={isPaying}
                                            onClick={() => onBuyItem(item)}
                                            className="rounded-xl bg-[#00F59B] px-4 py-2.5 text-xs font-bold text-[#040812] transition hover:opacity-95 disabled:opacity-50"
                                        >
                                            {isPaying
                                                ? "Opening..."
                                                : `Buy ₦${item.priceNgn.toLocaleString()}`}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
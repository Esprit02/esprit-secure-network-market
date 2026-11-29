import { useState } from "react";
import { ExternalLink } from "lucide-react";

export type BookNiche =
    | "All"
    | "Finance"
    | "Health"
    | "Self-Development"
    | "Gospel"
    | "Novel";

export interface AffiliateBook {
    code: string;
    title: string;
    author: string;
    niche: Exclude<BookNiche, "All">;
    format: string;
    rating: string;
    cover: string;
    gradient: string;
    affiliateUrl: string;
    storeLabel: string;
}

// Replace with your real Amazon Associates tag (e.g. "espritaccess-20")
// or swap individual affiliateUrl values with your Selar / Jumia / Bookshop links.
const AMAZON_AFFILIATE_TAG = "yourtag-20";

function amazonLink(asin: string) {
    return `https://www.amazon.com/dp/${asin}?tag=${AMAZON_AFFILIATE_TAG}`;
}

const BOOK_NICHES: BookNiche[] = [
    "All",
    "Finance",
    "Health",
    "Self-Development",
    "Gospel",
    "Novel",
];

const AFFILIATE_BOOKS: AffiliateBook[] = [
    {
        code: "book-fin-1",
        title: "The Psychology of Money",
        author: "Morgan Housel",
        niche: "Finance",
        format: "Kindle / Paperback",
        rating: "4.9",
        cover: "https://covers.openlibrary.org/b/isbn/9780857197689-M.jpg",
        gradient: "from-emerald-900/60 to-[#050811]",
        affiliateUrl: amazonLink("0857197681"),
        storeLabel: "Amazon",
    },
    {
        code: "book-fin-2",
        title: "Rich Dad Poor Dad",
        author: "Robert T. Kiyosaki",
        niche: "Finance",
        format: "Kindle / Paperback",
        rating: "4.8",
        cover: "https://covers.openlibrary.org/b/isbn/9781612680194-M.jpg",
        gradient: "from-teal-900/60 to-[#050811]",
        affiliateUrl: amazonLink("1612681131"),
        storeLabel: "Amazon",
    },
    {
        code: "book-fin-3",
        title: "The Richest Man in Babylon",
        author: "George S. Clason",
        niche: "Finance",
        format: "Kindle / Paperback",
        rating: "4.9",
        cover: "https://covers.openlibrary.org/b/isbn/9780451205360-M.jpg",
        gradient: "from-amber-900/50 to-[#050811]",
        affiliateUrl: amazonLink("0451205367"),
        storeLabel: "Amazon",
    },
    {
        code: "book-hlt-1",
        title: "Why We Sleep",
        author: "Matthew Walker",
        niche: "Health",
        format: "Kindle / Paperback",
        rating: "4.8",
        cover: "https://covers.openlibrary.org/b/isbn/9781501144318-M.jpg",
        gradient: "from-cyan-900/60 to-[#050811]",
        affiliateUrl: amazonLink("1501144324"),
        storeLabel: "Amazon",
    },
    {
        code: "book-hlt-2",
        title: "Outlive: The Science & Art of Longevity",
        author: "Peter Attia, MD",
        niche: "Health",
        format: "Kindle / Hardcover",
        rating: "4.9",
        cover: "https://covers.openlibrary.org/b/isbn/9780593236598-M.jpg",
        gradient: "from-teal-900/60 to-[#050811]",
        affiliateUrl: amazonLink("0593236599"),
        storeLabel: "Amazon",
    },
    {
        code: "book-hlt-3",
        title: "How Not to Die",
        author: "Dr. Michael Greger",
        niche: "Health",
        format: "Kindle / Paperback",
        rating: "4.8",
        cover: "https://covers.openlibrary.org/b/isbn/9781250066114-M.jpg",
        gradient: "from-emerald-950/80 to-[#050811]",
        affiliateUrl: amazonLink("1250066115"),
        storeLabel: "Amazon",
    },
    {
        code: "book-dev-1",
        title: "Atomic Habits",
        author: "James Clear",
        niche: "Self-Development",
        format: "Kindle / Hardcover",
        rating: "4.9",
        cover: "https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg",
        gradient: "from-[#0c162d] to-[#050811]",
        affiliateUrl: amazonLink("0735211299"),
        storeLabel: "Amazon",
    },
    {
        code: "book-dev-2",
        title: "Deep Work",
        author: "Cal Newport",
        niche: "Self-Development",
        format: "Kindle / Paperback",
        rating: "4.8",
        cover: "https://covers.openlibrary.org/b/isbn/9781455586691-M.jpg",
        gradient: "from-slate-900/80 to-[#050811]",
        affiliateUrl: amazonLink("1455586692"),
        storeLabel: "Amazon",
    },
    {
        code: "book-dev-3",
        title: "The 7 Habits of Highly Effective People",
        author: "Stephen R. Covey",
        niche: "Self-Development",
        format: "Kindle / Paperback",
        rating: "4.9",
        cover: "https://covers.openlibrary.org/b/isbn/9780743269513-M.jpg",
        gradient: "from-teal-950/80 to-[#050811]",
        affiliateUrl: amazonLink("1982137274"),
        storeLabel: "Amazon",
    },
    {
        code: "book-gos-1",
        title: "The Purpose Driven Life",
        author: "Rick Warren",
        niche: "Gospel",
        format: "Kindle / Paperback",
        rating: "4.9",
        cover: "https://covers.openlibrary.org/b/isbn/9780310205715-M.jpg",
        gradient: "from-amber-950/70 to-[#050811]",
        affiliateUrl: amazonLink("031033750X"),
        storeLabel: "Amazon",
    },
    {
        code: "book-gos-2",
        title: "Good Morning, Holy Spirit",
        author: "Benny Hinn",
        niche: "Gospel",
        format: "Kindle / Paperback",
        rating: "4.9",
        cover: "https://covers.openlibrary.org/b/isbn/9780785271765-M.jpg",
        gradient: "from-emerald-950/70 to-[#050811]",
        affiliateUrl: amazonLink("0785271767"),
        storeLabel: "Amazon",
    },
    {
        code: "book-gos-3",
        title: "Battlefield of the Mind",
        author: "Joyce Meyer",
        niche: "Gospel",
        format: "Kindle / Paperback",
        rating: "4.8",
        cover: "https://covers.openlibrary.org/b/isbn/9780446691093-M.jpg",
        gradient: "from-[#0c162d] to-[#050811]",
        affiliateUrl: amazonLink("0446691097"),
        storeLabel: "Amazon",
    },
    {
        code: "book-nov-1",
        title: "The Alchemist",
        author: "Paulo Coelho",
        niche: "Novel",
        format: "Kindle / Paperback",
        rating: "4.9",
        cover: "https://covers.openlibrary.org/b/isbn/9780062315007-M.jpg",
        gradient: "from-amber-950/60 to-[#050811]",
        affiliateUrl: amazonLink("0062315005"),
        storeLabel: "Amazon",
    },
    {
        code: "book-nov-2",
        title: "Things Fall Apart",
        author: "Chinua Achebe",
        niche: "Novel",
        format: "Kindle / Paperback",
        rating: "4.9",
        cover: "https://covers.openlibrary.org/b/isbn/9780385474542-M.jpg",
        gradient: "from-rose-950/60 to-[#050811]",
        affiliateUrl: amazonLink("0385474547"),
        storeLabel: "Amazon",
    },
    {
        code: "book-nov-3",
        title: "Purple Hibiscus",
        author: "Chimamanda Ngozi Adichie",
        niche: "Novel",
        format: "Kindle / Paperback",
        rating: "4.8",
        cover: "https://covers.openlibrary.org/b/isbn/9781616202415-M.jpg",
        gradient: "from-teal-950/70 to-[#050811]",
        affiliateUrl: amazonLink("1616202416"),
        storeLabel: "Amazon",
    },
];

interface PublicDomainBooksProps {
    globalSearchQuery: string;
    payingCode?: string | null;
    onOrderBook?: (book: AffiliateBook) => void;
}

export function PublicDomainBooks({
    globalSearchQuery,
}: PublicDomainBooksProps) {
    const [selectedNiche, setSelectedNiche] = useState<BookNiche>("All");

    const filteredBooks = AFFILIATE_BOOKS.filter((b) => {
        const matchesNiche = selectedNiche === "All" || b.niche === selectedNiche;
        const q = globalSearchQuery.trim().toLowerCase();
        const matchesQuery =
            !q ||
            b.title.toLowerCase().includes(q) ||
            b.author.toLowerCase().includes(q) ||
            b.niche.toLowerCase().includes(q);
        return matchesNiche && matchesQuery;
    });

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-extrabold text-white">
                        Recommended Books &amp; Bestsellers
                    </h2>
                    <p className="text-xs text-slate-400">
                        Curated reads across finance, health, growth, gospel, and fiction.
                        Links open directly on the official partner store.
                    </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {BOOK_NICHES.map((niche) => (
                        <button
                            key={niche}
                            type="button"
                            onClick={() => setSelectedNiche(niche)}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${selectedNiche === niche
                                    ? "bg-[#00F59B] text-[#040812]"
                                    : "border border-white/[0.08] bg-[#081020] text-slate-300 hover:text-white"
                                }`}
                        >
                            {niche}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredBooks.map((book) => (
                    <div
                        key={book.code}
                        className={`flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-gradient-to-b ${book.gradient} p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]`}
                    >
                        <div className="flex gap-3.5">
                            <img
                                src={book.cover}
                                alt={book.title}
                                onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                }}
                                className="h-20 w-14 shrink-0 rounded-lg border border-white/10 object-cover"
                            />
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                        {book.niche}
                                    </span>
                                    <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                                        Partner Link
                                    </span>
                                </div>
                                <h3 className="mt-1.5 line-clamp-2 text-sm font-bold text-white">
                                    {book.title}
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-400">{book.author}</p>
                                <p className="mt-1 text-[11px] text-slate-400">
                                    {book.format} · ★ {book.rating}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
                            <span className="text-xs font-semibold text-slate-300">
                                Official {book.storeLabel} Store
                            </span>
                            <a
                                href={book.affiliateUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#00F59B] px-3.5 py-2 text-xs font-bold text-[#040812] transition hover:opacity-95"
                            >
                                Buy Book
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        </div>
                    </div>
                ))}
            </div>

            <p className="text-[11px] text-slate-500">
                Disclosure: Some book links above are affiliate links. EspritAccess may
                earn a small commission at no extra cost to you.
            </p>
        </div>
    );
}
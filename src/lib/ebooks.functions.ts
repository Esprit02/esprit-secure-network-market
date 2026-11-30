import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

const STORAGE_BUCKET = "digital_assets";

export type DigitalCategory =
    | "Playbooks"
    | "Templates"
    | "Project Guides"
    | "Classics";

export interface DigitalProductItem {
    id: string;
    title: string;
    subtitle: string;
    category: DigitalCategory;
    formatLabel: string;
    priceNgn: number;
    storagePath: string;
    highlights: string[];
}

export interface DigitalPurchaseRecord {
    id: string;
    user_id: string;
    item_id: string;
    item_title: string;
    amount_ngn: number;
    paystack_reference: string;
    created_at: string;
}

export const DIGITAL_CATALOG: DigitalProductItem[] = [
    {
        id: "non-voip-otp-playbook",
        title: "Non-VoIP & OTP Verification Playbook",
        subtitle:
            "Practical student guide to country selection, stock checks, and clean verification habits.",
        category: "Playbooks",
        formatLabel: "PDF Guide",
        priceNgn: 300,
        storagePath: "guides/non-voip-otp-playbook.pdf",
        highlights: [
            "Avoiding common verification mistakes",
            "Choosing reliable regions & timing",
            "Troubleshooting delayed codes",
        ],
    },
    {
        id: "vpn-privacy-starter-guide",
        title: "WireGuard & Campus Privacy Starter Guide",
        subtitle:
            "Step-by-step setup guide for keeping student devices, sessions, and accounts organized.",
        category: "Playbooks",
        formatLabel: "PDF Guide",
        priceNgn: 300,
        storagePath: "guides/vpn-privacy-starter.pdf",
        highlights: [
            "Clean setup across Android, iOS & Windows",
            "Bandwidth & data-pool budgeting tips",
            "Account & password hygiene basics",
        ],
    },
    {
        id: "student-project-blueprint",
        title: "Student Project & Research Blueprint Pack",
        subtitle:
            "Actionable milestones, structure checklist, and execution tracker for school & side projects.",
        category: "Project Guides",
        formatLabel: "PDF + Checklist Template",
        priceNgn: 300,
        storagePath: "templates/student-project-blueprint.pdf",
        highlights: [
            "Milestone breakdown from idea to defense/launch",
            "Weekly progress & task tracker layout",
            "Common project bottlenecks & fixes",
        ],
    },
    {
        id: "remote-workflow-guide",
        title: "Remote Work & Digital Workflow Guide",
        subtitle:
            "Structured playbook on task organization, time blocks, and clean digital operations.",
        category: "Templates",
        formatLabel: "PDF Playbook",
        priceNgn: 300,
        storagePath: "guides/remote-workflow-guide.pdf",
        highlights: [
            "Daily workflow & productivity system",
            "Client/project delivery checklist",
            "Low-cost tools & setup habits",
        ],
    },
    {
        id: "science-of-getting-rich-edition",
        title: "The Science of Getting Rich (Study Edition)",
        subtitle:
            "Cleanly formatted public-domain classic with chapter takeaways for focused reading.",
        category: "Classics",
        formatLabel: "Public Domain PDF",
        priceNgn: 0,
        storagePath: "classics/science-of-getting-rich.pdf",
        highlights: [
            "Free public-domain download",
            "Mobile-friendly typography & margins",
            "Quick chapter summary notes",
        ],
    },
];

function getSupabaseAdmin() {
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
        throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    }
    return createClient(url, serviceKey, {
        auth: { persistSession: false },
    });
}

export const listMyDigitalPurchases = createServerFn({ method: "POST" })
    .validator((data: { userId: string }) => data)
    .handler(async ({ data }) => {
        const supabase = getSupabaseAdmin();
        const { data: rows, error } = await supabase
            .from("digital_purchases")
            .select("*")
            .eq("user_id", data.userId)
            .order("created_at", { ascending: false });

        if (error || !rows) return [] as DigitalPurchaseRecord[];
        return rows as DigitalPurchaseRecord[];
    });

export const finalizeDigitalPurchase = createServerFn({ method: "POST" })
    .validator(
        (data: {
            reference: string;
            userId: string;
            itemId: string;
        }) => data
    )
    .handler(async ({ data }) => {
        const product = DIGITAL_CATALOG.find((p) => p.id === data.itemId);
        if (!product) {
            throw new Error("Selected digital item was not found.");
        }

        const supabase = getSupabaseAdmin();

        const { data: existing } = await supabase
            .from("digital_purchases")
            .select("*")
            .eq("paystack_reference", data.reference)
            .maybeSingle();

        if (existing) {
            return { purchase: existing as DigitalPurchaseRecord };
        }

        if (product.priceNgn > 0) {
            const paystackSecret = process.env.PAYSTACK_SECRET_KEY;
            if (paystackSecret) {
                const verifyRes = await fetch(
                    `https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`,
                    {
                        headers: { Authorization: `Bearer ${paystackSecret}` },
                    }
                );
                const verifyJson = (await verifyRes.json()) as {
                    status?: boolean;
                    data?: { status?: string; amount?: number };
                };

                if (!verifyJson.status || verifyJson.data?.status !== "success") {
                    throw new Error("Paystack payment could not be verified.");
                }

                const paidKobo = Number(verifyJson.data?.amount ?? 0);
                if (paidKobo > 0 && paidKobo < product.priceNgn * 100) {
                    throw new Error("Paid amount is less than the item price.");
                }
            }
        }

        const { data: inserted, error } = await supabase
            .from("digital_purchases")
            .insert({
                user_id: data.userId,
                item_id: product.id,
                item_title: product.title,
                amount_ngn: product.priceNgn,
                paystack_reference: data.reference,
            })
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }

        return { purchase: inserted as DigitalPurchaseRecord };
    });

export const getDigitalDownloadUrl = createServerFn({ method: "POST" })
    .validator((data: { userId: string; itemId: string }) => data)
    .handler(async ({ data }) => {
        const product = DIGITAL_CATALOG.find((p) => p.id === data.itemId);
        if (!product) {
            throw new Error("Digital item not found.");
        }

        if (!data.userId) {
            throw new Error("Please sign in to download files.");
        }

        const supabase = getSupabaseAdmin();

        // Only require a purchase record for paid items; free (₦0) items unlock for all signed-in users
        if (product.priceNgn > 0) {
            const { data: purchase } = await supabase
                .from("digital_purchases")
                .select("id")
                .eq("user_id", data.userId)
                .eq("item_id", product.id)
                .limit(1)
                .maybeSingle();

            if (!purchase) {
                throw new Error("Purchase this item first to unlock the download link.");
            }
        }

        const { data: signed, error } = await supabase.storage
            .from(STORAGE_BUCKET)
            .createSignedUrl(product.storagePath, 60 * 15, {
                download: `${product.id}.pdf`,
            });

        if (error || !signed?.signedUrl) {
            throw new Error(
                error?.message ||
                "File is not uploaded to storage yet. Check your digital_assets bucket."
            );
        }

        return { signedUrl: signed.signedUrl, filename: `${product.id}.pdf` };
    });
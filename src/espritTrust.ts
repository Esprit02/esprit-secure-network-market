export interface PricingPlan {
    id: string;
    name: string;
    priceDisplay: string;
    billingLabel: string;
    summary: string;
    features: string[];
    preCheckoutNote: string;
}

export const SUPPORT_EMAIL = "Espritaccess360@gmail.com";

export const PRICING_PLANS: PricingPlan[] = [
    {
        id: "starter",
        name: "Standard Access",
        priceDisplay: "₦4,500",
        billingLabel: "30-day validity • Naira checkout",
        summary:
            "Entry-level 30-day access for general browsing and standard connectivity needs.",
        features: [
            "30-day active validity window",
            "WireGuard configuration & setup guide",
            "Supported across standard available regions",
            "Pay in Naira without a dollar card",
        ],
        preCheckoutNote:
            "For casual browsing and standard access. Check region availability before checkout.",
    },
    {
        id: "plus",
        name: "Dedicated ISP Pro",
        priceDisplay: "₦9,500",
        billingLabel: "30-day validity • Dedicated ISP focus",
        summary:
            "Built for users who need dedicated ISP consistency for surveys, AI annotation, and testing.",
        features: [
            "30-day dedicated ISP configuration access",
            "Priority regions: US, UK, Australia, Canada & Germany",
            "WireGuard delivery via dashboard & setup guide",
            "Lower shared-slot contention for serious tasks",
        ],
        preCheckoutNote:
            "Recommended for survey, user-testing, and AI data annotation workflows. Verify target region before payment.",
    },
    {
        id: "bundle",
        name: "Worker Bundle",
        priceDisplay: "₦14,000",
        billingLabel: "30-day ISP + verification & guides",
        summary:
            "Combines dedicated ISP access with virtual number convenience and practical digital guides.",
        features: [
            "30-day dedicated ISP WireGuard access",
            "Access to virtual numbers & digital guides in-platform",
            "Target regions including US, UK, AU, CA & DE",
            "All managed inside one EspritAccess account",
        ],
        preCheckoutNote:
            "Availability of specific countries and verification numbers depends on live provider stock at checkout.",
    },
];
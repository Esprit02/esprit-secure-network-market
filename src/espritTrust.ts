export type ConnectionStatus = "connected" | "disconnected" | "expired";

export interface PricingPlan {
    id: "standard" | "plus" | "pro";
    name: string;
    priceDisplay: string;
    billingPeriod: "Monthly" | "Annual";
    billingLabel: string;
    summary: string;
    features: string[];
    preCheckoutNote: string;
}

export const SUPPORT_EMAIL = "Espritaccess360@gmail.com";

export const PRICING_PLANS: PricingPlan[] = [
    {
        id: "standard",
        name: "Standard",
        priceDisplay: "₦3,999",
        billingPeriod: "Monthly",
        billingLabel: "Monthly Billing · ₦3,999 / month",
        summary: "VPN access for everyday browsing and general internet use.",
        features: [
            "30-day VPN access",
            "Suitable for everyday browsing",
            "Configuration and device setup instructions",
            `Support via ${SUPPORT_EMAIL}`,
        ],
        preCheckoutNote: "Standard is designed for everyday browsing.",
    },
    {
        id: "plus",
        name: "Plus",
        priceDisplay: "₦6,999",
        billingPeriod: "Monthly",
        billingLabel: "Monthly Billing · ₦6,999 / month",
        summary: "VPN access for users who need connectivity for online survey activities.",
        features: [
            "30-day VPN access",
            "Suitable for online survey activities",
            "Device setup assistance",
            "Order and transaction history in dashboard",
        ],
        preCheckoutNote:
            "Survey platform compatibility is not guaranteed.",
    },
    {
        id: "pro",
        name: "Pro",
        priceDisplay: "₦8,500",
        billingPeriod: "Monthly",
        billingLabel: "Monthly Billing · ₦8,500 / month",
        summary: "VPN access for annotation-related work.",
        features: [
            "30-day VPN access",
            "Suitable for annotation-related activities",
            "Configuration and device setup assistance",
            `Support via ${SUPPORT_EMAIL}`,
        ],
        preCheckoutNote:
            "Individual annotation platform requirements may vary.",
    },
];

export function getConnectionIndicator(status: ConnectionStatus) {
    switch (status) {
        case "connected":
            return {
                label: "Connected",
                dotClass: "bg-emerald-500",
                pillClass:
                    "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
            };

        case "expired":
            return {
                label: "Expired",
                dotClass: "bg-amber-400",
                pillClass:
                    "border-amber-500/30 bg-amber-500/10 text-amber-300",
            };

        default:
            return {
                label: "Not Activated",
                dotClass: "bg-slate-400",
                pillClass:
                    "border-slate-500/30 bg-slate-500/10 text-slate-300",
            };
    }
}

export function generateClientPassword(length = 16): string {
    const safeLength = Math.max(12, Math.min(64, length));

    const chars =
        "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_+=";

    const array = new Uint32Array(safeLength);
    crypto.getRandomValues(array);

    return Array.from(array, (n) => chars[n % chars.length]).join("");
}
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { PAYSTACK_PUBLIC_KEY, generateReference } from "@/lib/paystack";
import {
  VirtualSmsHub,
  type SmsProductItem,
} from "@/components/VirtualSmsHub";
import { DigitalStoreHub } from "@/components/DigitalStoreHub";
import {
  finalizeDigitalPurchase,
  type DigitalProductItem,
} from "@/lib/ebooks.functions";
import { finalizeSmsOrder } from "@/lib/sms.functions";
import {
  finalizePaystackOrder,
  listMyKeys,
  type VpnPlanType,
} from "@/lib/paystack.functions";
import {
  SUPPORT_EMAIL,
  type ConnectionStatus,
  generateClientPassword,
  getConnectionIndicator,
} from "../espritTrust";
import {
  Home,
  Shield,
  Smartphone,
  CreditCard,
  Lock,
  BookOpen,
  HelpCircle,
  Settings,
  Receipt,
  Bell,
  Search,
  LogOut,
  Copy,
  Check,
  KeyRound,
  Zap,
  Globe,
  ArrowRight,
  ArrowLeft,
  Mail,
  Sparkles,
  ExternalLink,
  Menu,
  X,
  MessageCircle,
  CheckCircle2,
  RefreshCw,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Calendar,
} from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

type TabKey =
  | "dashboard"
  | "vpn"
  | "sms"
  | "subscriptions"
  | "security"
  | "products"
  | "support"
  | "settings"
  | "billing"
  | "notifications";

type VpnCountryFilter =
  | "All"
  | "United States (US)"
  | "United Kingdom (UK)"
  | "Canada (CA)"
  | "Germany (DE)"
  | "Netherlands (NL)";

interface OrderRecord {
  id: string;
  plan_name?: string;
  plan_code?: string;
  plan_type?: string;
  amount_ngn?: number;
  status?: string;
  payment_status?: string;
  reference?: string;
  reference_id?: string;
  vpn_key?: string;
  created_at?: string;
}

interface AssignedKeyRecord {
  id: string;
  plan_type: string;
  reference_id: string | null;
  created_at: string;
  api_key_or_config: string | null;
  expires_at: string | null;
}

interface PaystackInlineClient {
  setup: (options: {
    key: string;
    email: string;
    amount: number;
    currency: string;
    ref: string;
    callback: (response: { reference: string }) => void;
    onClose: () => void;
  }) => { openIframe: () => void };
}

function getPaystackInline(): PaystackInlineClient | undefined {
  return (window as unknown as { PaystackPop?: PaystackInlineClient })
    .PaystackPop;
}

function getDaysRemaining(
  expiresAt: string | null,
  hasActiveKey: boolean
): number {
  if (!hasActiveKey) return 0;
  if (!expiresAt) return 30;
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

const PLAN_LABELS: Record<string, string> = {
  standard_monthly: "Monthly Static ISP VPN (30 Days)",
  plus_monthly: "Monthly Static ISP VPN (30 Days)",
  pro_monthly: "Monthly Static ISP VPN (30 Days)",
  standard_yearly: "Annual Static ISP VPN (365 Days)",
  plus_yearly: "Annual Static ISP VPN (365 Days)",
  pro_yearly: "Annual Static ISP VPN (365 Days)",
};

const VPN_COUNTRIES: VpnCountryFilter[] = [
  "All",
  "United States (US)",
  "United Kingdom (UK)",
  "Canada (CA)",
  "Germany (DE)",
  "Netherlands (NL)",
];

const ISP_MONTHLY_PLANS = [
  {
    id: "us-isp",
    planType: "standard_monthly" as VpnPlanType,
    name: "United States ISP",
    country: "United States (US)" as const,
    routeBadge: "US Static ISP",
    priceNgn: 4000,
    priceDisplay: "₦4,000",
    billingPeriod: "30 Days",
    summary:
      "Clean US residential/ISP routing built for steady remote work, browsing, and everyday sessions.",
    features: [
      "Exit Country: United States (US)",
      "Valid for 30 days (Monthly ISP)",
      "Android, iOS & Windows WireGuard support",
      "Fast WhatsApp & email setup help",
    ],
  },
  {
    id: "uk-isp",
    planType: "standard_monthly" as VpnPlanType,
    name: "United Kingdom ISP",
    country: "United Kingdom (UK)" as const,
    routeBadge: "UK Static ISP",
    priceNgn: 4000,
    priceDisplay: "₦4,000",
    billingPeriod: "30 Days",
    summary:
      "Reliable UK ISP access for UK platforms, banking portals, and smooth daily browsing.",
    features: [
      "Exit Country: United Kingdom (UK)",
      "Valid for 30 days (Monthly ISP)",
      "Android, iOS & Windows WireGuard support",
      "Fast WhatsApp & email setup help",
    ],
  },
  {
    id: "ca-isp",
    planType: "standard_monthly" as VpnPlanType,
    name: "Canada ISP",
    country: "Canada (CA)" as const,
    routeBadge: "Canada Static ISP",
    priceNgn: 4000,
    priceDisplay: "₦4,000",
    billingPeriod: "30 Days",
    summary:
      "Stable Canadian ISP route with low latency and consistent session uptime for 30 days.",
    features: [
      "Exit Country: Canada (CA)",
      "Valid for 30 days (Monthly ISP)",
      "Android, iOS & Windows WireGuard support",
      "Fast WhatsApp & email setup help",
    ],
  },
  {
    id: "de-isp",
    planType: "standard_monthly" as VpnPlanType,
    name: "Germany ISP",
    country: "Germany (DE)" as const,
    routeBadge: "Germany Static ISP",
    priceNgn: 4000,
    priceDisplay: "₦4,000",
    billingPeriod: "30 Days",
    summary:
      "Fast European ISP connection routed through Germany for privacy and EU platforms.",
    features: [
      "Exit Country: Germany (DE)",
      "Valid for 30 days (Monthly ISP)",
      "Android, iOS & Windows WireGuard support",
      "Fast WhatsApp & email setup help",
    ],
  },
  {
    id: "nl-isp",
    planType: "standard_monthly" as VpnPlanType,
    name: "Netherlands ISP",
    country: "Netherlands (NL)" as const,
    routeBadge: "Netherlands Static ISP",
    priceNgn: 4000,
    priceDisplay: "₦4,000",
    billingPeriod: "30 Days",
    summary:
      "High-speed Netherlands ISP route ideal for privacy-first browsing and European services.",
    features: [
      "Exit Country: Netherlands (NL)",
      "Valid for 30 days (Monthly ISP)",
      "Android, iOS & Windows WireGuard support",
      "Fast WhatsApp & email setup help",
    ],
  },
];

function ScrollFloat({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transform transition-all duration-700 ease-out ${visible
          ? "translate-y-0 scale-100 opacity-100"
          : "translate-y-6 scale-[0.99] opacity-0"
        } ${className}`}
    >
      {children}
    </div>
  );
}

const NAV_ITEMS: {
  id: TabKey;
  label: string;
  icon: ComponentType<{ className?: string }>;
  accent: string;
  badge?: number;
}[] = [
    { id: "dashboard", label: "Overview", icon: Home, accent: "text-[#00F59B]" },
    { id: "vpn", label: "My VPN", icon: Shield, accent: "text-[#00F59B]" },
    {
      id: "sms",
      label: "Virtual SMS",
      icon: Smartphone,
      accent: "text-amber-400",
    },
    {
      id: "subscriptions",
      label: "VPN Plans",
      icon: CreditCard,
      accent: "text-orange-400",
    },
    {
      id: "products",
      label: "Ebooks & Guides",
      icon: BookOpen,
      accent: "text-emerald-300",
    },
    {
      id: "security",
      label: "Security Tools",
      icon: Lock,
      accent: "text-amber-300",
    },
    {
      id: "billing",
      label: "Orders & Receipts",
      icon: Receipt,
      accent: "text-slate-300",
    },
    {
      id: "support",
      label: "Support Center",
      icon: HelpCircle,
      accent: "text-orange-300",
    },
    {
      id: "settings",
      label: "Account Settings",
      icon: Settings,
      accent: "text-slate-300",
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: Bell,
      accent: "text-amber-400",
      badge: 2,
    },
  ];

function ensurePaystackScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (getPaystackInline()) {
      resolve();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://js.paystack.co/v1/inline.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () =>
        reject(new Error("Paystack script failed to load"))
      );
      return;
    }
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Paystack script failed to load"));
    document.head.appendChild(script);
  });
}

function DashboardPage() {
  const navigate = useNavigate();
  const setupGuideRef = useRef<HTMLDivElement | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [selectedCountry, setSelectedCountry] =
    useState<VpnCountryFilter>("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("ea_theme") as "dark" | "light") || "dark";
    }
    return "dark";
  });
  const [tabHistory, setTabHistory] = useState<TabKey[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [assignedKeys, setAssignedKeys] = useState<AssignedKeyRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [payingCode, setPayingCode] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [smsRefreshTick, setSmsRefreshTick] = useState(0);
  const [ebookRefreshTick, setEbookRefreshTick] = useState(0);

  const [generatedPass, setGeneratedPass] = useState(() =>
    generateClientPassword(16)
  );
  const [fullNameInput, setFullNameInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      const { data } = await supabase.auth.getUser();
      if (!mounted) return;
      if (!data.user) {
        await navigate({ to: "/auth", replace: true });
        return;
      }
      setUser(data.user);
      setFullNameInput(
        (data.user.user_metadata?.full_name as string | undefined) ||
        (data.user.user_metadata?.name as string | undefined) ||
        ""
      );
      await fetchOrders(data.user.id);
      if (mounted) setLoading(false);
    }
    void init();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_e, session) => {
        if (!session?.user) {
          void navigate({ to: "/auth", replace: true });
        } else {
          setUser(session.user);
        }
      }
    );
    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  async function fetchOrders(userId: string) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (!error && data) setOrders(data as OrderRecord[]);

    try {
      const keys = (await (
        listMyKeys as () => Promise<AssignedKeyRecord[]>
      )()) as AssignedKeyRecord[];
      if (Array.isArray(keys)) {
        setAssignedKeys(keys);
      }
    } catch {
      // Fallback to orders state if listMyKeys fails
    }
  }

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("ea_theme", next);
      return next;
    });
  }

  function handleGoBack() {
    if (tabHistory.length > 0) {
      const prevTab = tabHistory[tabHistory.length - 1];
      setTabHistory((prev) => prev.slice(0, -1));
      setActiveTab(prevTab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (activeTab !== "dashboard") {
      setActiveTab("dashboard");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleOpenSetupGuide() {
    if (activeTab !== "vpn") {
      selectTab("vpn");
      setTimeout(() => {
        setupGuideRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else {
      setupGuideRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleGeneratePassword() {
    setGeneratedPass(generateClientPassword(16));
  }

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!fullNameInput.trim()) return;
    setSavingSettings(true);
    const { error } = await supabase.auth.updateUser({
      data: { full_name: fullNameInput.trim(), name: fullNameInput.trim() },
    });
    setSavingSettings(false);
    setStatusMessage(
      error ? error.message : "Account name updated successfully."
    );
  }

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPasswordInput.length < 8) {
      setStatusMessage("Password must be at least 8 characters.");
      return;
    }
    setSavingSettings(true);
    const { error } = await supabase.auth.updateUser({
      password: newPasswordInput,
    });
    setSavingSettings(false);
    setNewPasswordInput("");
    setStatusMessage(error ? error.message : "Password updated successfully.");
  }

  async function handleCheckout(
    planType: VpnPlanType,
    name: string,
    price: number,
    codeKey: string
  ) {
    if (!user?.email) return;
    setPayingCode(codeKey);
    setStatusMessage(null);

    const publicKey =
      PAYSTACK_PUBLIC_KEY || import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;

    if (!publicKey) {
      setStatusMessage(
        "Paystack public key is missing. Check VITE_PAYSTACK_PUBLIC_KEY in your environment settings."
      );
      setPayingCode(null);
      return;
    }

    try {
      await ensurePaystackScript();
      const PaystackPop = getPaystackInline();
      if (!PaystackPop) {
        setStatusMessage(
          "Paystack popup was blocked. Please disable ad-blockers and try again."
        );
        setPayingCode(null);
        return;
      }

      const reference = generateReference();
      const handler = PaystackPop.setup({
        key: publicKey,
        email: user.email,
        amount: price * 100,
        currency: "NGN",
        ref: reference,
        callback: (response: { reference: string }) => {
          void (async () => {
            try {
              await (
                finalizePaystackOrder as (args: {
                  data: {
                    reference: string;
                    plan_type: VpnPlanType;
                  };
                }) => Promise<unknown>
              )({
                data: {
                  reference: response.reference,
                  plan_type: planType,
                },
              });
              setStatusMessage(
                `Payment confirmed for ${name}. Your 30-day VPN access is ready.`
              );
              await fetchOrders(user.id);
              setActiveTab("vpn");
            } catch (finalizeErr: unknown) {
              const detail =
                finalizeErr instanceof Error
                  ? finalizeErr.message
                  : "Order finalization failed.";
              setStatusMessage(
                `Payment received (${response.reference}), but provisioning had an issue: ${detail}`
              );
              await fetchOrders(user.id);
            } finally {
              setPayingCode(null);
            }
          })();
        },
        onClose: () => {
          setPayingCode(null);
        },
      });
      handler.openIframe();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to open Paystack checkout. Please try again.";
      setStatusMessage(msg);
      setPayingCode(null);
    }
  }

  async function handleSmsCheckout(item: SmsProductItem) {
    if (!user?.email) return;
    setPayingCode(item.code);
    setStatusMessage(null);

    const publicKey =
      PAYSTACK_PUBLIC_KEY || import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
    if (!publicKey) {
      setStatusMessage("Paystack public key is missing.");
      setPayingCode(null);
      return;
    }

    try {
      await ensurePaystackScript();
      const PaystackPop = getPaystackInline();
      if (!PaystackPop) {
        setStatusMessage("Paystack popup was blocked.");
        setPayingCode(null);
        return;
      }

      const reference = generateReference();
      const handler = PaystackPop.setup({
        key: publicKey,
        email: user.email,
        amount: item.price * 100,
        currency: "NGN",
        ref: reference,
        callback: (response: { reference: string }) => {
          void (async () => {
            try {
              await (
                finalizeSmsOrder as (args: {
                  data: {
                    reference: string;
                    userId: string;
                    country: string;
                    service: string;
                    mode: "otp" | "rental";
                    amountNgn: number;
                  };
                }) => Promise<unknown>
              )({
                data: {
                  reference: response.reference,
                  userId: user.id,
                  country: item.country,
                  service: item.apiService,
                  mode: item.mode,
                  amountNgn: item.price,
                },
              });
              setStatusMessage(
                `Number provisioned for ${item.country} (${item.service}). Check your Live OTP Inbox above.`
              );
              setSmsRefreshTick((t) => t + 1);
            } catch (err: unknown) {
              const detail =
                err instanceof Error ? err.message : "SMS provisioning failed.";
              setStatusMessage(
                `Payment received (${response.reference}), but SMS provisioning failed: ${detail}`
              );
            } finally {
              setPayingCode(null);
            }
          })();
        },
        onClose: () => setPayingCode(null),
      });
      handler.openIframe();
    } catch (err: unknown) {
      setStatusMessage(
        err instanceof Error ? err.message : "Unable to open Paystack."
      );
      setPayingCode(null);
    }
  }

  async function handleDigitalCheckout(item: DigitalProductItem) {
    if (!user?.email) return;
    const codeKey = `ebook-${item.id}`;
    setPayingCode(codeKey);
    setStatusMessage(null);

    const publicKey =
      PAYSTACK_PUBLIC_KEY || import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
    if (!publicKey) {
      setStatusMessage("Paystack public key is missing.");
      setPayingCode(null);
      return;
    }

    try {
      await ensurePaystackScript();
      const PaystackPop = getPaystackInline();
      if (!PaystackPop) {
        setStatusMessage("Paystack popup was blocked.");
        setPayingCode(null);
        return;
      }

      const reference = generateReference();
      const handler = PaystackPop.setup({
        key: publicKey,
        email: user.email,
        amount: item.priceNgn * 100,
        currency: "NGN",
        ref: reference,
        callback: (response: { reference: string }) => {
          void (async () => {
            try {
              await (
                finalizeDigitalPurchase as (args: {
                  data: { reference: string; userId: string; itemId: string };
                }) => Promise<unknown>
              )({
                data: {
                  reference: response.reference,
                  userId: user.id,
                  itemId: item.id,
                },
              });
              setStatusMessage(
                `Unlocked "${item.title}". Click Download on the card to save your file.`
              );
              setEbookRefreshTick((t) => t + 1);
            } catch (err: unknown) {
              const detail =
                err instanceof Error ? err.message : "Unlock failed.";
              setStatusMessage(
                `Payment received (${response.reference}), but unlocking failed: ${detail}`
              );
            } finally {
              setPayingCode(null);
            }
          })();
        },
        onClose: () => setPayingCode(null),
      });
      handler.openIframe();
    } catch (err: unknown) {
      setStatusMessage(
        err instanceof Error ? err.message : "Unable to open Paystack."
      );
      setPayingCode(null);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  function handleCopyKey(val: string) {
    void navigator.clipboard.writeText(val);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  }

  function selectTab(tab: TabKey) {
    if (tab !== activeTab) {
      setTabHistory((prev) => [...prev, activeTab]);
    }
    setActiveTab(tab);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Member";

  const latestAssignedKey = assignedKeys.find((k) => k.api_key_or_config);
  const latestKeyOrder = orders.find((o) => o.vpn_key);
  const activeKey =
    latestAssignedKey?.api_key_or_config || latestKeyOrder?.vpn_key || null;
  const activeExpiresAt = latestAssignedKey?.expires_at || null;
  const connectionStatus: ConnectionStatus = activeKey
    ? "connected"
    : "disconnected";
  const statusIndicator = getConnectionIndicator(connectionStatus);

  const rawPlanKey =
    latestAssignedKey?.plan_type ||
    latestKeyOrder?.plan_type ||
    latestKeyOrder?.plan_name ||
    "";
  const currentPlanName =
    PLAN_LABELS[rawPlanKey] ||
    rawPlanKey ||
    (activeKey ? "Monthly Static ISP VPN" : "No Active VPN Plan");

  const daysRemaining = getDaysRemaining(activeExpiresAt, Boolean(activeKey));

  const displayedPlans = ISP_MONTHLY_PLANS.filter((p) => {
    const matchesCountry =
      selectedCountry === "All" || p.country === selectedCountry;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q) ||
      p.routeBadge.toLowerCase().includes(q);
    return matchesCountry && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#040812]">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#00F59B]/20 border-t-[#00F59B]" />
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00F59B] text-base font-black text-[#040812]">
            EA
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden bg-[#040812] text-slate-100 antialiased selection:bg-[#00F59B]/25 selection:text-[#00F59B] ${theme === "light" ? "ea-light" : ""
        }`}
    >
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_12%_10%,rgba(0,245,155,0.09),transparent_40%),radial-gradient(circle_at_88%_25%,rgba(245,158,11,0.06),transparent_38%),radial-gradient(circle_at_50%_92%,rgba(16,185,129,0.07),transparent_44%)]" />

      {/* Top Navbar (No Back button here) */}
      <header className="relative z-40 mx-auto w-full max-w-6xl px-4 pt-4 pb-2 sm:px-6">
        <div className="relative flex items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#081020]/90 px-3 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:gap-3 sm:px-4">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Toggle Navigation Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#050A15] text-slate-100 transition hover:border-[#00F59B]/45 hover:text-[#00F59B] sm:h-10 sm:w-10"
            >
              {menuOpen ? (
                <X className="h-5 w-5 text-amber-400" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => selectTab("dashboard")}
              className="flex items-center gap-2 pl-0.5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#00F59B] text-xs font-black text-[#040812]">
                EA
              </span>
              <span className="hidden text-base font-extrabold tracking-tight text-white md:inline">
                Esprit<span className="text-[#00F59B]">Access</span>
              </span>
            </button>
          </div>

          <div className="relative min-w-0 flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search VPN, SMS, ebooks..."
              className="w-full rounded-full border border-white/[0.08] bg-[#050A15] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 transition focus:border-[#00F59B]/50 focus:outline-none"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Toggle Day and Night Mode"
              onClick={toggleTheme}
              className="rounded-full border border-white/[0.08] bg-[#050A15] p-2 text-slate-200 transition hover:border-[#00F59B]/40 hover:text-[#00F59B]"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-700" />
              )}
            </button>

            <button
              type="button"
              aria-label="Notifications"
              onClick={() => selectTab("notifications")}
              className="relative hidden rounded-full border border-white/[0.08] bg-[#050A15] p-2 text-slate-200 transition hover:border-amber-400/40 sm:inline-flex"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-orange-500" />
            </button>

            <button
              type="button"
              aria-label="Sign Out"
              onClick={() => void handleSignOut()}
              className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#050A15] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-rose-400/40 hover:text-white sm:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {menuOpen && (
            <nav
              aria-label="Dashboard Navigation"
              className="absolute left-0 top-[calc(100%+0.6rem)] z-50 w-72 max-w-[92vw] rounded-2xl border border-white/[0.08] bg-[#070E1C]/98 p-3 shadow-[0_24px_64px_rgba(0,0,0,0.92),0_0_32px_rgba(0,245,155,0.12)] backdrop-blur-2xl"
            >
              <div className="mb-2 flex items-center justify-between border-b border-white/[0.07] px-2.5 pb-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Sparkles className="h-3.5 w-3.5 text-[#00F59B]" />
                  {displayName}
                </span>
                <span className="rounded-full border border-[#00F59B]/25 bg-[#00F59B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#00F59B]">
                  Menu
                </span>
              </div>

              <div className="max-h-[58vh] space-y-1 overflow-y-auto pr-0.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${isActive
                          ? "bg-[#00F59B] text-[#040812] shadow-[0_0_16px_rgba(0,245,155,0.25)]"
                          : "border border-transparent text-slate-200 hover:border-white/[0.07] hover:bg-white/[0.05] hover:text-white"
                        }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${isActive ? "text-[#040812]" : item.accent
                            }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${isActive
                              ? "bg-[#040812] text-[#00F59B]"
                              : "bg-orange-500 text-white"
                            }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 space-y-1.5 border-t border-white/[0.07] pt-2.5">
                <a
                  href="https://wa.me/2348051309239?text=Hello%20EspritAccess%2C%20I%20need%20help%20with%20my%20dashboard."
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00F59B] to-emerald-400 px-3 py-2.5 text-xs font-bold text-[#040812] shadow-[0_0_20px_rgba(0,245,155,0.25)] transition hover:opacity-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Support
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    void handleSignOut();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/20"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </nav>
          )}
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl space-y-5 px-4 pb-20 pt-2 sm:px-6">
        {/* Back Button placed below header, right above Welcome Back / page content */}
        {activeTab !== "dashboard" && (
          <div>
            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#081020] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#00F59B]/45 hover:text-[#00F59B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>
        )}

        {statusMessage && (
          <div className="rounded-2xl border border-[#00F59B]/30 bg-emerald-950/40 px-4 py-3 text-xs font-medium text-emerald-200 backdrop-blur-md">
            {statusMessage}
          </div>
        )}

        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Welcome Card */}
            <ScrollFloat>
              <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-br from-[#0B1528]/90 to-[#060B16]/95 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_28px_rgba(0,245,155,0.08)] backdrop-blur-xl sm:p-6">
                <h1 className="break-words text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Welcome back,{" "}
                  <span className="text-[#00F59B]">{displayName}</span>
                </h1>
                <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                  Choose what you need below — virtual SMS numbers, monthly VPN
                  access, or Ebooks &amp; Guides.
                </p>
              </div>
            </ScrollFloat>

            {/* Quick Access at the VERY TOP */}
            <ScrollFloat delay={60}>
              <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-6">
                <h2 className="text-base font-bold text-white">Quick Access</h2>
                <p className="text-xs text-slate-400">
                  Jump directly to a service
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => selectTab("sms")}
                    className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#050A15] px-4 py-4 text-left transition hover:border-amber-400/45"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/10 text-amber-400">
                        <Smartphone className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-xs font-bold text-white">
                          Virtual SMS Numbers
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          Order OTP numbers
                        </span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab("vpn")}
                    className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#050A15] px-4 py-4 text-left transition hover:border-[#00F59B]/45"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00F59B]/10 text-[#00F59B]">
                        <Shield className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-xs font-bold text-white">
                          My VPN Access
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          ₦4,000 / 30 days
                        </span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab("products")}
                    className="flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#050A15] px-4 py-4 text-left transition hover:border-emerald-400/45"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                        <BookOpen className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-xs font-bold text-white">
                          Ebooks &amp; Guides
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          Templates &amp; study packs
                        </span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </button>
                </div>
              </div>
            </ScrollFloat>

            {/* Simple 30-Day Monthly VPN Status (No GB/Bandwidth metrics) */}
            <ScrollFloat delay={120}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00F59B]/25 bg-[#00F59B]/10">
                      <Shield className="h-4 w-4 text-[#00F59B]" />
                    </div>
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${statusIndicator.dotClass}`}
                    />
                  </div>
                  <p className="mt-4 text-sm font-bold text-white">
                    My VPN Status
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {activeKey ? "Active" : "Inactive"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">
                      Monthly Plan (30 Days)
                    </span>
                    <Calendar className="h-4 w-4 text-amber-400" />
                  </div>
                  <p className="mt-3 text-base font-extrabold text-white">
                    {activeKey ? `${daysRemaining} days left` : currentPlanName}
                  </p>
                  <button
                    type="button"
                    onClick={() => selectTab("subscriptions")}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#00F59B] hover:underline"
                  >
                    Choose Country (₦4,000/mo){" "}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </ScrollFloat>
          </div>
        )}

        {activeTab === "vpn" && (
          <ScrollFloat>
            <div className="space-y-6 rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)] backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-white">My VPN</h2>
                  <p className="text-xs text-slate-400">
                    Your 30-day monthly ISP credentials and setup steps.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenSetupGuide}
                    className="rounded-full border border-[#00F59B]/35 bg-[#00F59B]/10 px-3 py-1 text-xs font-semibold text-[#00F59B] transition hover:bg-[#00F59B]/20"
                  >
                    Setup Guide ↓
                  </button>
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${statusIndicator.pillClass}`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${statusIndicator.dotClass}`}
                    />
                    {activeKey ? `${daysRemaining}d Left` : "Inactive"}
                  </span>
                </div>
              </div>

              {activeKey ? (
                <div className="space-y-3 rounded-2xl border border-[#00F59B]/25 bg-[#050A15] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-[#00F59B]">
                        Assigned VPN Configuration ({currentPlanName})
                      </span>
                      {activeExpiresAt && (
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Expires:{" "}
                          {new Date(activeExpiresAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyKey(activeKey)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-white hover:border-[#00F59B]/40"
                    >
                      {copiedKey ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#00F59B]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Config
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl bg-black/60 p-3 font-mono text-xs text-emerald-200">
                    {activeKey}
                  </pre>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/[0.07] bg-[#050A15] p-5 text-sm text-slate-300">
                  No active VPN plan yet. Pick your preferred country (US, UK,
                  Canada, Germany, or Netherlands) for ₦4,000 / 30 days.
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => selectTab("subscriptions")}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#00F59B] px-4 py-2 text-xs font-bold text-[#040812]"
                    >
                      Choose Country (₦4,000/mo){" "}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <div ref={setupGuideRef} id="vpn-setup-guide" className="pt-2">
                <h3 className="mb-3 text-sm font-bold text-white">
                  VPN Setup Guide
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl border border-white/[0.07] bg-[#050A15] p-4">
                    <p className="text-xs font-bold text-[#00F59B]">Step 1</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      Install WireGuard App
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Download the official WireGuard app on Android, iOS, or
                      Windows.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-[#050A15] p-4">
                    <p className="text-xs font-bold text-amber-400">Step 2</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      Import Configuration
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Paste your assigned WireGuard configuration into a new
                      tunnel in the app.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-[#050A15] p-4">
                    <p className="text-xs font-bold text-emerald-300">Step 3</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      Connect &amp; Browse
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Toggle the tunnel switch on and enjoy 30 days of steady
                      access.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollFloat>
        )}

        {activeTab === "sms" && user && (
          <ScrollFloat>
            <VirtualSmsHub
              userId={user.id}
              globalSearchQuery={searchQuery}
              payingCode={payingCode}
              refreshTrigger={smsRefreshTick}
              onOrderNumber={(item) => void handleSmsCheckout(item)}
            />
          </ScrollFloat>
        )}

        {activeTab === "subscriptions" && (
          <ScrollFloat>
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-white">
                  Monthly ISP VPN Plans (₦4,000 / 30 Days)
                </h2>
                <p className="text-xs text-slate-400">
                  Pick your preferred country. Every plan lasts 30 days with no
                  bandwidth cap.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">
                  Country:
                </span>
                {VPN_COUNTRIES.map((country) => (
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

              <div className="grid gap-5 md:grid-cols-3">
                {displayedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex flex-col justify-between rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-extrabold text-white">
                          {plan.name}
                        </h3>
                        <span className="rounded-full bg-[#00F59B]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#00F59B]">
                          {plan.routeBadge}
                        </span>
                      </div>
                      <p className="mt-2 text-2xl font-extrabold text-white">
                        {plan.priceDisplay}
                        <span className="text-xs font-normal text-slate-400">
                          {" "}
                          / 30 days
                        </span>
                      </p>
                      <p className="mt-3 text-xs text-slate-300">
                        {plan.summary}
                      </p>

                      <ul className="mt-4 space-y-2 text-xs text-slate-300">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00F59B]" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6">
                      <button
                        type="button"
                        disabled={payingCode === plan.id}
                        onClick={() =>
                          void handleCheckout(
                            plan.planType,
                            `${plan.name} (30 Days)`,
                            plan.priceNgn,
                            plan.id
                          )
                        }
                        className="w-full rounded-xl bg-[#00F59B] py-2.5 text-xs font-bold text-[#040812] transition hover:opacity-95 disabled:opacity-50"
                      >
                        {payingCode === plan.id
                          ? "Launching Paystack..."
                          : `Get ${plan.name} — ₦4,000`}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollFloat>
        )}

        {activeTab === "products" && user && (
          <ScrollFloat>
            <DigitalStoreHub
              userId={user.id}
              globalSearchQuery={searchQuery}
              payingCode={payingCode}
              refreshTrigger={ebookRefreshTick}
              onBuyItem={(item) => void handleDigitalCheckout(item)}
              onError={(msg) => setStatusMessage(msg)}
            />
          </ScrollFloat>
        )}

        {activeTab === "security" && (
          <ScrollFloat>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                <div className="flex items-center gap-2.5">
                  <KeyRound className="h-5 w-5 text-[#00F59B]" />
                  <h2 className="text-lg font-extrabold text-white">
                    Strong Password Generator
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Generate a high-entropy password locally in your browser.
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#050A15] p-3.5">
                  <code className="overflow-x-auto font-mono text-xs text-[#00F59B]">
                    {generatedPass}
                  </code>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      aria-label="Regenerate Password"
                      className="rounded-lg border border-white/10 p-2 text-slate-200 hover:border-[#00F59B]/40"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyKey(generatedPass)}
                      aria-label="Copy Password"
                      className="rounded-lg border border-white/10 p-2 text-slate-200 hover:border-[#00F59B]/40"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                <div className="flex items-center gap-2.5">
                  <Globe className="h-5 w-5 text-amber-400" />
                  <h2 className="text-lg font-extrabold text-white">
                    Privacy &amp; Security Checklist
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Practical habits to keep your accounts and connections safe.
                </p>

                <ul className="mt-4 space-y-2.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-[#050A15] p-3">
                    <Zap className="h-4 w-4 shrink-0 text-[#00F59B]" />
                    <span>Use unique passwords for email, banking, and VPN.</span>
                  </li>
                  <li className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-[#050A15] p-3">
                    <Shield className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      Enable two-factor authentication on critical logins.
                    </span>
                  </li>
                  <li className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-[#050A15] p-3">
                    <Lock className="h-4 w-4 shrink-0 text-emerald-300" />
                    <span>
                      Keep your VPN client updated to the latest release.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </ScrollFloat>
        )}

        {activeTab === "billing" && (
          <ScrollFloat>
            <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-white">
                    Orders &amp; Receipts
                  </h2>
                  <p className="text-xs text-slate-400">
                    Confirmed orders on EspritAccess.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => user && void fetchOrders(user.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#050A15] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#00F59B]/40"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="mt-6 rounded-2xl border border-white/[0.06] bg-[#050A15] p-5 text-xs text-slate-400">
                  No orders found yet.
                </p>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-slate-400">
                        <th className="py-2.5 pr-4">Reference</th>
                        <th className="py-2.5 pr-4">Plan / Item</th>
                        <th className="py-2.5 pr-4">Date</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {orders.map((order) => (
                        <tr key={order.id} className="text-slate-200">
                          <td className="py-3 pr-4 font-mono text-[11px]">
                            {order.reference || order.reference_id || order.id}
                          </td>
                          <td className="py-3 pr-4 font-semibold">
                            {PLAN_LABELS[order.plan_type || ""] ||
                              order.plan_name ||
                              order.plan_code ||
                              order.plan_type ||
                              "Order"}
                          </td>
                          <td className="py-3 pr-4 text-slate-400">
                            {order.created_at
                              ? new Date(order.created_at).toLocaleDateString()
                              : "Confirmed"}
                          </td>
                          <td className="py-3">
                            <span className="rounded-full bg-[#00F59B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#00F59B]">
                              {order.status ||
                                order.payment_status ||
                                "completed"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </ScrollFloat>
        )}

        {activeTab === "support" && (
          <ScrollFloat>
            <div className="space-y-5">
              <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-4 text-xs text-amber-200">
                Need help setting up your VPN, ordering a virtual number, or
                downloading an ebook? Chat with support on WhatsApp or email{" "}
                <span className="font-semibold">{SUPPORT_EMAIL}</span>.
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                  <MessageCircle className="h-6 w-6 text-[#00F59B]" />
                  <h2 className="mt-3 text-lg font-extrabold text-white">
                    WhatsApp Support
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Reach out directly for quick assistance with VPN setup,
                    virtual numbers, or orders.
                  </p>
                  <a
                    href="https://wa.me/2348051309239?text=Hello%20EspritAccess%2C%20I%20need%20help%20with%20my%20account."
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#00F59B] px-4 py-2.5 text-xs font-bold text-[#040812]"
                  >
                    Open WhatsApp Chat <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                  <Mail className="h-6 w-6 text-amber-400" />
                  <h2 className="mt-3 text-lg font-extrabold text-white">
                    Email Support
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Send detailed questions or order inquiries to our support
                    inbox.
                  </p>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#050A15] px-4 py-2.5 text-xs font-bold text-white hover:border-[#00F59B]/40"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                </div>
              </div>
            </div>
          </ScrollFloat>
        )}

        {activeTab === "settings" && (
          <ScrollFloat>
            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <form
                  onSubmit={(e) => void handleUpdateProfile(e)}
                  className="space-y-4 rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
                >
                  <h2 className="text-lg font-extrabold text-white">
                    Account Details
                  </h2>
                  <div>
                    <label className="block text-xs text-slate-400">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullNameInput}
                      onChange={(e) => setFullNameInput(e.target.value)}
                      placeholder={displayName}
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#050A15] px-3.5 py-2 text-xs text-white focus:border-[#00F59B]/50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400">
                      Gmail Address
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user?.email || ""}
                      className="mt-1 w-full rounded-xl border border-white/[0.07] bg-[#050A15] px-3.5 py-2 text-xs text-slate-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="rounded-xl bg-[#00F59B] px-4 py-2 text-xs font-bold text-[#040812] disabled:opacity-50"
                  >
                    {savingSettings ? "Saving..." : "Save Name"}
                  </button>
                </form>

                <form
                  onSubmit={(e) => void handleUpdatePassword(e)}
                  className="space-y-4 rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
                >
                  <h2 className="text-lg font-extrabold text-white">
                    Update Password
                  </h2>
                  <div>
                    <label className="block text-xs text-slate-400">
                      New Password (min 8 chars)
                    </label>
                    <div className="relative mt-1">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPasswordInput}
                        onChange={(e) => setNewPasswordInput(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full rounded-xl border border-white/[0.08] bg-[#050A15] px-3.5 py-2 pr-10 text-xs text-white focus:border-[#00F59B]/50 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((p) => !p)}
                        aria-label={
                          showNewPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="rounded-xl border border-white/15 bg-[#050A15] px-4 py-2 text-xs font-bold text-white hover:border-[#00F59B]/40 disabled:opacity-50"
                  >
                    {savingSettings ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>
            </div>
          </ScrollFloat>
        )}

        {activeTab === "notifications" && (
          <ScrollFloat>
            <div className="space-y-4 rounded-3xl border border-white/[0.07] bg-gradient-to-b from-[#0A1324]/90 to-[#060B16]/95 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
              <h2 className="text-xl font-extrabold text-white">
                Notifications
              </h2>
              <div className="space-y-3 text-xs">
                <div className="rounded-2xl border border-white/[0.07] bg-[#050A15] p-4">
                  <p className="font-bold text-[#00F59B]">Account Ready</p>
                  <p className="mt-1 text-slate-400">
                    Your EspritAccess account is active. Access virtual numbers,
                    monthly VPN plans, and Ebooks anytime.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/[0.07] bg-[#050A15] p-4">
                  <p className="font-bold text-amber-300">Support Available</p>
                  <p className="mt-1 text-slate-400">
                    Need help with an order or setup? Use WhatsApp Support or
                    email {SUPPORT_EMAIL}.
                  </p>
                </div>
              </div>
            </div>
          </ScrollFloat>
        )}
      </main>
    </div>
  );
}
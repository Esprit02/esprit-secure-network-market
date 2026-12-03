import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type FormEvent,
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
  MapPin,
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

type VpnCountryName =
  | "United States (US)"
  | "United Kingdom (UK)"
  | "Canada (CA)"
  | "Germany (DE)"
  | "Netherlands (NL)";

type VpnCountryFilter = "All" | VpnCountryName;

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

interface IspVpnPlan {
  id: string;
  planType: VpnPlanType;
  name: string;
  country: VpnCountryName;
  cities: string[];
  routeBadge: string;
  priceNgn: number;
  priceDisplay: string;
  billingPeriod: string;
  summary: string;
  features: string[];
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
  standard_monthly: "Monthly Dedicated ISP VPN (30 Days)",
  plus_monthly: "Monthly Dedicated ISP VPN (30 Days)",
  pro_monthly: "Monthly Dedicated ISP VPN (30 Days)",
  standard_yearly: "Annual Dedicated ISP VPN (365 Days)",
  plus_yearly: "Annual Dedicated ISP VPN (365 Days)",
  pro_yearly: "Annual Dedicated ISP VPN (365 Days)",
};

const VPN_COUNTRIES: VpnCountryFilter[] = [
  "All",
  "United States (US)",
  "United Kingdom (UK)",
  "Canada (CA)",
  "Germany (DE)",
  "Netherlands (NL)",
];

const ISP_MONTHLY_PLANS: IspVpnPlan[] = [
  {
    id: "us-isp",
    planType: "standard_monthly",
    name: "United States Dedicated ISP VPN",
    country: "United States (US)",
    cities: ["New York", "Dallas", "Chicago", "Los Angeles", "Ashburn"],
    routeBadge: "US Static ISP VPN",
    priceNgn: 8500,
    priceDisplay: "₦8,500",
    billingPeriod: "30 Days",
    summary:
      "Dedicated US ISP WireGuard VPN tunnel for steady remote work, survey platforms, and daily sessions.",
    features: [
      "Exit Country: United States (US)",
      "Valid for 30 days from activation",
      "Android, iOS & Windows WireGuard support",
      "Fast WhatsApp & email setup help",
    ],
  },
  {
    id: "uk-isp",
    planType: "standard_monthly",
    name: "United Kingdom Dedicated ISP VPN",
    country: "United Kingdom (UK)",
    cities: ["London", "Manchester", "Birmingham"],
    routeBadge: "UK Static ISP VPN",
    priceNgn: 8500,
    priceDisplay: "₦8,500",
    billingPeriod: "30 Days",
    summary:
      "Dedicated UK ISP WireGuard VPN tunnel for UK platforms, portals, and smooth daily work.",
    features: [
      "Exit Country: United Kingdom (UK)",
      "Valid for 30 days from activation",
      "Android, iOS & Windows WireGuard support",
      "Fast WhatsApp & email setup help",
    ],
  },
  {
    id: "ca-isp",
    planType: "standard_monthly",
    name: "Canada Dedicated ISP VPN",
    country: "Canada (CA)",
    cities: ["Toronto", "Vancouver", "Montreal"],
    routeBadge: "Canada Static ISP VPN",
    priceNgn: 8500,
    priceDisplay: "₦8,500",
    billingPeriod: "30 Days",
    summary:
      "Stable Canadian ISP VPN route with low latency and consistent session uptime for 30 days.",
    features: [
      "Exit Country: Canada (CA)",
      "Valid for 30 days from activation",
      "Android, iOS & Windows WireGuard support",
      "Fast WhatsApp & email setup help",
    ],
  },
  {
    id: "de-isp",
    planType: "standard_monthly",
    name: "Germany Dedicated ISP VPN",
    country: "Germany (DE)",
    cities: ["Frankfurt", "Berlin", "Munich"],
    routeBadge: "Germany Static ISP VPN",
    priceNgn: 8500,
    priceDisplay: "₦8,500",
    billingPeriod: "30 Days",
    summary:
      "Fast European ISP VPN connection routed through Germany for privacy and EU platforms.",
    features: [
      "Exit Country: Germany (DE)",
      "Valid for 30 days from activation",
      "Android, iOS & Windows WireGuard support",
      "Fast WhatsApp & email setup help",
    ],
  },
  {
    id: "nl-isp",
    planType: "standard_monthly",
    name: "Netherlands Dedicated ISP VPN",
    country: "Netherlands (NL)",
    cities: ["Amsterdam", "Rotterdam"],
    routeBadge: "Netherlands Static ISP VPN",
    priceNgn: 8500,
    priceDisplay: "₦8,500",
    billingPeriod: "30 Days",
    summary:
      "High-speed Netherlands ISP VPN route ideal for privacy-first browsing and European services.",
    features: [
      "Exit Country: Netherlands (NL)",
      "Valid for 30 days from activation",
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
      label: "ISP VPN Plans",
      icon: CreditCard,
      accent: "text-sky-400",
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
      accent: "text-sky-300",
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
      const onLoad = () => {
        existing.removeEventListener("load", onLoad);
        existing.removeEventListener("error", onError);
        resolve();
      };
      const onError = () => {
        existing.removeEventListener("load", onLoad);
        existing.removeEventListener("error", onError);
        reject(new Error("Paystack script failed to load"));
      };
      existing.addEventListener("load", onLoad);
      existing.addEventListener("error", onError);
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
  const [selectedCity, setSelectedCity] = useState<string>("Any Available City");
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

  const availableCities = useMemo(() => {
    const sourcePlans =
      selectedCountry === "All"
        ? ISP_MONTHLY_PLANS
        : ISP_MONTHLY_PLANS.filter((p) => p.country === selectedCountry);
    const citySet = new Set<string>();
    sourcePlans.forEach((plan) => plan.cities.forEach((c) => citySet.add(c)));
    return ["Any Available City", ...Array.from(citySet)];
  }, [selectedCountry]);

  useEffect(() => {
    if (!availableCities.includes(selectedCity)) {
      setSelectedCity("Any Available City");
    }
  }, [availableCities, selectedCity]);

  useEffect(() => {
    let mounted = true;

    async function loadOrdersAndKeys(userId: string) {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (mounted && !error && data) {
        setOrders(data as OrderRecord[]);
      }

      try {
        const keys = (await (
          listMyKeys as () => Promise<AssignedKeyRecord[]>
        )()) as AssignedKeyRecord[];
        if (mounted && Array.isArray(keys)) {
          setAssignedKeys(keys);
        }
      } catch {
        // Keep orders fallback if listMyKeys is unavailable
      }
    }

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
      await loadOrdersAndKeys(data.user.id);
      if (mounted) setLoading(false);
    }

    void init();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;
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

  async function refreshUserData(userId: string) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (!error && data) {
      setOrders(data as OrderRecord[]);
    }

    try {
      const keys = (await (
        listMyKeys as () => Promise<AssignedKeyRecord[]>
      )()) as AssignedKeyRecord[];
      if (Array.isArray(keys)) {
        setAssignedKeys(keys);
      }
    } catch {
      // Keep existing keys state
    }
  }

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("ea_theme", next);
      return next;
    });
  }

  function selectTab(tab: TabKey) {
    if (tab !== activeTab) {
      setTabHistory((prev) => [...prev, activeTab]);
    }
    setActiveTab(tab);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  async function handleUpdateProfile(e: FormEvent<HTMLFormElement>) {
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

  async function handleUpdatePassword(e: FormEvent<HTMLFormElement>) {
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

  async function handleVpnCheckout(plan: IspVpnPlan) {
    if (!user?.email) return;
    setPayingCode(plan.id);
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

    const cityNote =
      selectedCity !== "Any Available City" ? ` (${selectedCity})` : "";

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
        amount: plan.priceNgn * 100,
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
                  plan_type: plan.planType,
                },
              });
              setStatusMessage(
                `Payment confirmed for ${plan.name}${cityNote}. Your 30-day ISP VPN tunnel is ready.`
              );
              await refreshUserData(user.id);
              setActiveTab("vpn");
            } catch (finalizeErr: unknown) {
              const detail =
                finalizeErr instanceof Error
                  ? finalizeErr.message
                  : "Order finalization failed.";
              setStatusMessage(
                `Payment received (${response.reference}), but provisioning had an issue: ${detail}`
              );
              await refreshUserData(user.id);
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
                `Number provisioned for ${item.country} (${item.service}). Check your Live OTP Inbox.`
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
    (activeKey ? "Monthly Dedicated ISP VPN" : "No Active VPN Tunnel");

  const daysRemaining = getDaysRemaining(activeExpiresAt, Boolean(activeKey));

  const displayedPlans = ISP_MONTHLY_PLANS.filter((plan) => {
    const matchesCountry =
      selectedCountry === "All" || plan.country === selectedCountry;
    const matchesCity =
      selectedCity === "Any Available City" ||
      plan.cities.includes(selectedCity);
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      plan.name.toLowerCase().includes(query) ||
      plan.country.toLowerCase().includes(query) ||
      plan.routeBadge.toLowerCase().includes(query) ||
      plan.cities.some((c) => c.toLowerCase().includes(query));
    return matchesCountry && matchesCity && matchesSearch;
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
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_12%_10%,rgba(0,245,155,0.09),transparent_40%),radial-gradient(circle_at_88%_25%,rgba(56,189,248,0.09),transparent_38%),radial-gradient(circle_at_50%_92%,rgba(16,185,129,0.07),transparent_44%)]" />

      {/* Top Navbar */}
      <header className="relative z-40 mx-auto w-full max-w-6xl px-4 pt-4 pb-2 sm:px-6">
        <div className="relative flex items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#081020]/90 px-3 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:gap-3 sm:px-4">
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Toggle Navigation Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#050A15] text-slate-100 transition hover:border-sky-400/50 hover:text-sky-300 sm:h-10 sm:w-10"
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
              placeholder="Search ISP VPN country, city, SMS, ebooks..."
              className="w-full rounded-full border border-white/[0.08] bg-[#050A15] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 transition focus:border-sky-400/60 focus:outline-none"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Toggle Day and Night Mode"
              onClick={toggleTheme}
              className="rounded-full border border-white/[0.08] bg-[#050A15] p-2 text-slate-200 transition hover:border-sky-400/50 hover:text-sky-300"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-sky-600" />
              )}
            </button>

            <button
              type="button"
              aria-label="Notifications"
              onClick={() => selectTab("notifications")}
              className="relative hidden rounded-full border border-white/[0.08] bg-[#050A15] p-2 text-slate-200 transition hover:border-sky-400/50 sm:inline-flex"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-sky-400" />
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
              className="absolute left-0 top-[calc(100%+0.6rem)] z-50 w-72 max-w-[92vw] rounded-2xl border border-sky-400/20 bg-[#070E1C]/98 p-3 shadow-[0_24px_64px_rgba(0,0,0,0.92),0_0_32px_rgba(56,189,248,0.14)] backdrop-blur-2xl"
            >
              <div className="mb-2 flex items-center justify-between border-b border-white/[0.07] px-2.5 pb-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Sparkles className="h-3.5 w-3.5 text-[#00F59B]" />
                  {displayName}
                </span>
                <span className="rounded-full border border-sky-400/25 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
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
                          : "border border-transparent text-slate-200 hover:border-sky-400/25 hover:bg-sky-500/10 hover:text-white"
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
                              : "bg-sky-400 text-[#040812]"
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
                  href="https://wa.me/2348051309239?text=Hello%20EspritAccess%2C%20I%20need%20help%20with%20my%20Dedicated%20ISP%20VPN."
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00F59B] to-sky-400 px-3 py-2.5 text-xs font-bold text-[#040812] shadow-[0_0_20px_rgba(0,245,155,0.25)] transition hover:opacity-95"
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

      {/* Sub-header Bar: Back Button + Status Toast */}
      <div className="relative z-30 mx-auto w-full max-w-6xl px-4 pt-2 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {activeTab !== "dashboard" || tabHistory.length > 0 ? (
            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/25 bg-[#081226]/90 px-3 py-1.5 text-xs font-semibold text-sky-300 shadow-sm transition hover:border-sky-400/50 hover:bg-sky-500/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl border border-sky-400/20 bg-[#081226]/80 px-3 py-1.5 text-[11px] font-semibold text-sky-300">
              <span className="h-2 w-2 rounded-full bg-[#00F59B] shadow-[0_0_8px_#00F59B]" />
              <span>Dedicated ISP VPN • WireGuard • 30-Day Cycles</span>
            </div>
          )}

          {statusMessage && (
            <div className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-[#00F59B]/35 bg-[#071916]/95 px-3.5 py-2 text-xs font-medium text-[#00F59B] shadow-[0_8px_24px_rgba(0,0,0,0.45)] sm:max-w-xl">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </span>
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={() => setStatusMessage(null)}
                className="text-slate-400 transition hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-20 mx-auto w-full max-w-6xl space-y-6 px-4 pt-4 pb-16 sm:px-6">
        {/* Top Hero & Active VPN Summary Card */}
        <ScrollFloat>
          <section className="relative overflow-hidden rounded-3xl border border-sky-400/20 bg-gradient-to-br from-[#09152B] via-[#070E1D] to-[#050A15] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.7)] sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sky-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 left-12 h-56 w-56 rounded-full bg-[#00F59B]/10 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-[11px] font-bold tracking-wide text-sky-300">
                  <Globe className="h-3.5 w-3.5 text-[#00F59B]" />
                  <span>ESPRITACCESS ISP VPN HUB</span>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Welcome back,{" "}
                  <span className="bg-gradient-to-r from-[#00F59B] via-sky-300 to-blue-400 bg-clip-text text-transparent">
                    {displayName}
                  </span>
                </h1>
                <p className="max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Manage your 30-day Dedicated ISP VPN tunnels, virtual SMS
                  numbers, digital guides, and Naira orders from one clean
                  workspace.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:min-w-[380px]">
                <div className="rounded-2xl border border-sky-400/20 bg-[#050B17]/90 p-3.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    VPN Tunnel Status
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sm font-bold text-white">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${connectionStatus === "connected"
                          ? "bg-[#00F59B] shadow-[0_0_10px_#00F59B]"
                          : "bg-amber-400"
                        }`}
                    />
                    <span>{statusIndicator?.label || currentPlanName}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-sky-400/20 bg-[#050B17]/90 p-3.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    Days Left
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-sky-300">
                    <Calendar className="h-4 w-4 text-[#00F59B]" />
                    <span>{daysRemaining} Days</span>
                  </div>
                </div>

                <div className="col-span-2 flex items-center justify-between gap-2 rounded-2xl border border-[#00F59B]/25 bg-[#061818]/80 p-3.5 sm:col-span-1 sm:flex-col sm:items-start">
                  <span className="text-[11px] font-medium text-emerald-200/80">
                    Quick Action
                  </span>
                  <button
                    type="button"
                    onClick={() => selectTab("subscriptions")}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#00F59B] px-3 py-1.5 text-xs font-extrabold text-[#040812] shadow-[0_0_18px_rgba(0,245,155,0.3)] transition hover:brightness-105"
                  >
                    <span>Get ISP VPN</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </ScrollFloat>

        {/* OVERVIEW TAB */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => selectTab("vpn")}
                className="group rounded-2xl border border-sky-400/20 bg-[#081122]/90 p-4 text-left transition hover:-translate-y-0.5 hover:border-[#00F59B]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00F59B]/15 text-[#00F59B]">
                    <Shield className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#00F59B]" />
                </div>
                <div className="mt-3 text-sm font-bold text-white">
                  My Active VPN
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {activeKey
                    ? "View WireGuard config & setup"
                    : "No active VPN tunnel assigned yet"}
                </p>
              </button>

              <button
                type="button"
                onClick={() => selectTab("subscriptions")}
                className="group rounded-2xl border border-sky-400/20 bg-[#081122]/90 p-4 text-left transition hover:-translate-y-0.5 hover:border-sky-400/60"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
                    <Zap className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-sky-300" />
                </div>
                <div className="mt-3 text-sm font-bold text-white">
                  30-Day ISP VPN Plans
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  US, UK, Canada, Germany & NL
                </p>
              </button>

              <button
                type="button"
                onClick={() => selectTab("sms")}
                className="group rounded-2xl border border-sky-400/20 bg-[#081122]/90 p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-400/50"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                    <Smartphone className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-amber-300" />
                </div>
                <div className="mt-3 text-sm font-bold text-white">
                  Virtual SMS Numbers
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Instant OTPs & short rentals
                </p>
              </button>

              <button
                type="button"
                onClick={() => selectTab("products")}
                className="group rounded-2xl border border-sky-400/20 bg-[#081122]/90 p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-400/50"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-300" />
                </div>
                <div className="mt-3 text-sm font-bold text-white">
                  Ebooks & Guides
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Practical playbooks & downloads
                </p>
              </button>
            </div>

            <ScrollFloat delay={80}>
              <section className="rounded-3xl border border-sky-400/20 bg-[#081122]/90 p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-white">
                      Dedicated ISP VPN Routes (30 Days)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Select a route to checkout via Paystack in Naira.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab("subscriptions")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/10 px-3.5 py-2 text-xs font-bold text-sky-300 transition hover:bg-sky-500/20"
                  >
                    <span>View All Plans & Cities</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {ISP_MONTHLY_PLANS.slice(0, 3).map((plan) => {
                    const isPaying = payingCode === plan.id;
                    return (
                      <div
                        key={plan.id}
                        className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#050B17] p-4 transition hover:border-sky-400/40"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                              {plan.routeBadge}
                            </span>
                            <span className="text-xs font-semibold text-slate-400">
                              {plan.billingPeriod}
                            </span>
                          </div>
                          <h3 className="mt-3 text-base font-extrabold text-white">
                            {plan.name}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">
                            {plan.summary}
                          </p>
                          <p className="mt-2 text-[11px] font-medium text-sky-300/90">
                            Cities: {plan.cities.join(", ")}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3.5">
                          <span className="text-lg font-black text-[#00F59B]">
                            {plan.priceDisplay}
                          </span>
                          <button
                            type="button"
                            disabled={Boolean(payingCode)}
                            onClick={() => void handleVpnCheckout(plan)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00F59B] px-3.5 py-2 text-xs font-extrabold text-[#040812] transition hover:brightness-105 disabled:opacity-50"
                          >
                            {isPaying ? (
                              <>
                                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                <span>Processing...</span>
                              </>
                            ) : (
                              <span>Buy 30 Days</span>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </ScrollFloat>
          </div>
        )}

        {/* MY VPN TAB */}
        {activeTab === "vpn" && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-sky-400/25 bg-[#081122]/95 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-white">
                    My Active Dedicated ISP VPN Tunnel
                  </h2>
                  <p className="text-xs text-slate-400">
                    Plan:{" "}
                    <span className="font-semibold text-sky-300">
                      {currentPlanName}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => user && void refreshUserData(user.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#050B17] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/40"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-sky-300" />
                  <span>Refresh Status</span>
                </button>
              </div>

              {activeKey ? (
                <div className="mt-5 rounded-2xl border border-[#00F59B]/30 bg-[#050D19] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#00F59B]">
                      Assigned WireGuard / ISP VPN Credentials
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyKey(activeKey)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#00F59B]/30 bg-[#00F59B]/10 px-2.5 py-1 text-xs font-bold text-[#00F59B] transition hover:bg-[#00F59B]/20"
                    >
                      {copiedKey ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-[#040812] p-3 text-xs text-slate-200">
                    {activeKey}
                  </pre>
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/5 p-4 text-xs text-amber-200">
                  No active Dedicated ISP VPN tunnel is assigned to your account
                  yet. Choose a 30-day route under{" "}
                  <strong>ISP VPN Plans</strong> to activate.
                </div>
              )}
            </section>

            <section
              ref={setupGuideRef}
              className="rounded-3xl border border-white/[0.08] bg-[#081122]/90 p-5 sm:p-6"
            >
              <h3 className="text-base font-extrabold text-white">
                Quick WireGuard ISP VPN Setup Checklist
              </h3>
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
                <li>1. Install WireGuard on Android, iOS, or Windows.</li>
                <li>
                  2. Import or apply your assigned Dedicated ISP VPN tunnel
                  configuration.
                </li>
                <li>
                  3. Confirm your exit IP matches your selected country and city
                  before starting work sessions.
                </li>
              </ol>
            </section>
          </div>
        )}

        {/* ISP VPN PLANS TAB */}
        {activeTab === "subscriptions" && (
          <section className="space-y-5 rounded-3xl border border-sky-400/20 bg-[#081122]/90 p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-white">
                  30-Day Dedicated ISP VPN Plans
                </h2>
                <p className="text-xs text-slate-400">
                  Select a country and static city, then pay securely with
                  Paystack.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5 rounded-xl border border-sky-400/25 bg-[#050B17] px-3 py-1.5 text-xs font-semibold text-sky-300">
                  <MapPin className="h-3.5 w-3.5 text-[#00F59B]" />
                  <span>City:</span>
                  <select
                    aria-label="Select VPN City"
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="bg-transparent text-xs font-bold text-white focus:outline-none"
                  >
                    {availableCities.map((city) => (
                      <option
                        key={city}
                        value={city}
                        className="bg-[#081122] text-white"
                      >
                        {city}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {VPN_COUNTRIES.map((country) => (
                <button
                  key={country}
                  type="button"
                  onClick={() => setSelectedCountry(country)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${selectedCountry === country
                      ? "bg-sky-400 text-[#040812]"
                      : "border border-white/10 bg-[#050B17] text-slate-300 hover:border-sky-400/40"
                    }`}
                >
                  {country}
                </button>
              ))}
            </div>

            {displayedPlans.length === 0 ? (
              <div className="rounded-2xl border border-amber-400/25 bg-amber-500/5 p-5 text-xs text-amber-200">
                No ISP VPN route matches that filter combination. Reset your
                country or city selection to view all available tunnels.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {displayedPlans.map((plan) => {
                  const isPaying = payingCode === plan.id;
                  return (
                    <div
                      key={plan.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#050B17] p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded-full border border-[#00F59B]/25 bg-[#00F59B]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#00F59B]">
                            {plan.routeBadge}
                          </span>
                          <span className="text-xs font-semibold text-slate-400">
                            {plan.billingPeriod}
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-extrabold text-white">
                          {plan.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                          {plan.summary}
                        </p>
                        <p className="mt-2 text-[11px] font-semibold text-sky-300">
                          Available Cities: {plan.cities.join(" • ")}
                        </p>
                        <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
                          {plan.features.map((feat) => (
                            <li key={feat} className="flex items-center gap-2">
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#00F59B]" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                        <span className="text-xl font-black text-white">
                          {plan.priceDisplay}
                        </span>
                        <button
                          type="button"
                          disabled={Boolean(payingCode)}
                          onClick={() => void handleVpnCheckout(plan)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00F59B] to-sky-400 px-4 py-2 text-xs font-extrabold text-[#040812] transition hover:opacity-95 disabled:opacity-50"
                        >
                          {isPaying ? (
                            <>
                              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                              <span>Opening Paystack...</span>
                            </>
                          ) : (
                            <>
                              <span>Pay with Paystack</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* VIRTUAL SMS TAB */}
        {activeTab === "sms" && user && (
          <section className="rounded-3xl border border-white/[0.08] bg-[#081122]/90 p-5 sm:p-6">
            <VirtualSmsHub
              userId={user.id}
              globalSearchQuery={searchQuery}
              payingCode={payingCode}
              onOrderNumber={(item) => void handleSmsCheckout(item)}
              refreshTrigger={smsRefreshTick}
            />
          </section>
        )}

        {/* EBOOKS & GUIDES TAB */}
        {activeTab === "products" && user && (
          <section className="rounded-3xl border border-white/[0.08] bg-[#081122]/90 p-5 sm:p-6">
            <DigitalStoreHub
              key={ebookRefreshTick}
              userId={user.id}
              globalSearchQuery={searchQuery}
              payingCode={payingCode}
              refreshTrigger={ebookRefreshTick}
              onBuyItem={(item) => void handleDigitalCheckout(item)}
              onError={(msg) => setStatusMessage(msg)}
            />
          </section>
        )}

        {/* SECURITY TOOLS TAB */}
        {activeTab === "security" && (
          <section className="space-y-4 rounded-3xl border border-white/[0.08] bg-[#081122]/90 p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-white">
              Password & Session Generator
            </h2>
            <p className="text-xs text-slate-400">
              Generate a strong 16-character password for work accounts or
              sessions.
            </p>
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-sky-400/20 bg-[#050B17] p-4">
              <KeyRound className="h-4 w-4 text-sky-300" />
              <code className="flex-1 text-sm font-bold text-[#00F59B]">
                {generatedPass}
              </code>
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-3 py-1.5 text-xs font-bold text-sky-300 transition hover:bg-sky-500/20"
              >
                Regenerate
              </button>
              <button
                type="button"
                onClick={() => handleCopyKey(generatedPass)}
                className="rounded-xl bg-[#00F59B] px-3 py-1.5 text-xs font-extrabold text-[#040812]"
              >
                {copiedKey ? "Copied" : "Copy"}
              </button>
            </div>
          </section>
        )}

        {/* BILLING / ORDERS TAB */}
        {activeTab === "billing" && (
          <section className="space-y-4 rounded-3xl border border-white/[0.08] bg-[#081122]/90 p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-white">
              Orders & Receipts
            </h2>
            {orders.length === 0 ? (
              <p className="text-xs text-slate-400">No orders recorded yet.</p>
            ) : (
              <div className="divide-y divide-white/[0.07] rounded-2xl border border-white/[0.08] bg-[#050B17]">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-4 text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {ord.plan_name ||
                          PLAN_LABELS[ord.plan_type || ""] ||
                          ord.plan_type ||
                          "Order"}
                      </div>
                      <div className="text-slate-400">
                        Ref: {ord.reference || ord.reference_id || ord.id}
                      </div>
                    </div>
                    <div className="text-right">
                      {typeof ord.amount_ngn === "number" && (
                        <div className="font-extrabold text-[#00F59B]">
                          ₦{ord.amount_ngn.toLocaleString()}
                        </div>
                      )}
                      <div className="uppercase text-sky-300">
                        {ord.status || ord.payment_status || "Completed"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SUPPORT TAB */}
        {activeTab === "support" && (
          <section className="space-y-4 rounded-3xl border border-white/[0.08] bg-[#081122]/90 p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-white">Support Center</h2>
            <p className="text-xs text-slate-400">
              Need help setting up your ISP VPN tunnel or checking an order?
              Reach us directly.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://wa.me/2348051309239?text=Hello%20EspritAccess%2C%20I%20need%20ISP%20VPN%20support."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#00F59B] px-4 py-2.5 text-xs font-extrabold text-[#040812]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="inline-flex items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2.5 text-xs font-bold text-sky-300"
              >
                <Mail className="h-4 w-4" />
                <span>{SUPPORT_EMAIL}</span>
              </a>
            </div>
          </section>
        )}

        {/* SETTINGS TAB */}
        {activeTab === "settings" && (
          <section className="grid gap-6 rounded-3xl border border-white/[0.08] bg-[#081122]/90 p-5 sm:p-6 md:grid-cols-2">
            <form
              onSubmit={(e) => void handleUpdateProfile(e)}
              className="space-y-3"
            >
              <h3 className="text-base font-extrabold text-white">
                Profile Name
              </h3>
              <input
                type="text"
                value={fullNameInput}
                onChange={(e) => setFullNameInput(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-white/10 bg-[#050B17] px-3.5 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-xl bg-sky-400 px-4 py-2 text-xs font-extrabold text-[#040812] disabled:opacity-50"
              >
                {savingSettings ? "Saving..." : "Save Name"}
              </button>
            </form>

            <form
              onSubmit={(e) => void handleUpdatePassword(e)}
              className="space-y-3"
            >
              <h3 className="text-base font-extrabold text-white">
                Change Password
              </h3>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="w-full rounded-xl border border-white/10 bg-[#050B17] px-3.5 py-2 pr-9 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-xl bg-[#00F59B] px-4 py-2 text-xs font-extrabold text-[#040812] disabled:opacity-50"
              >
                {savingSettings ? "Updating..." : "Update Password"}
              </button>
            </form>
          </section>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === "notifications" && (
          <section className="space-y-3 rounded-3xl border border-white/[0.08] bg-[#081122]/90 p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-white">Notifications</h2>
            <div className="rounded-2xl border border-sky-400/20 bg-[#050B17] p-4 text-xs text-slate-200">
              <div className="font-bold text-sky-300">
                30-Day Dedicated ISP VPN Routes Active
              </div>
              <p className="mt-1 text-slate-400">
                US, UK, Canada, Germany, and Netherlands routes are available
                for instant checkout.
              </p>
            </div>
            <div className="rounded-2xl border border-[#00F59B]/20 bg-[#050B17] p-4 text-xs text-slate-200">
              <div className="font-bold text-[#00F59B]">Setup Guide Ready</div>
              <p className="mt-1 text-slate-400">
                Need connection steps?{" "}
                <button
                  type="button"
                  onClick={handleOpenSetupGuide}
                  className="font-bold text-[#00F59B] underline"
                >
                  Open VPN Setup Guide
                </button>
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
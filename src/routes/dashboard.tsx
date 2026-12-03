
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  Home,
  ShieldCheck,
  BookOpen,
  Receipt,
  Smartphone,
  Headphones,
  LogOut,
  Menu,
  X,
  Copy,
  Check,
  ArrowRight,
  CreditCard,
  Lock,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { PAYSTACK_PUBLIC_KEY, generateReference } from "@/lib/paystack";
import {
  finalizePaystackOrder,
  listMyKeys,
  type VpnPlanType,
} from "@/lib/paystack.functions";
import { PRICING_PLANS, SUPPORT_EMAIL } from "../espritTrust";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

type Tab = "overview" | "vpn" | "products" | "numbers" | "billing";

interface OrderRecord {
  id: string;
  plan_name?: string;
  plan_type?: string;
  amount_ngn?: number;
  status?: string;
  payment_status?: string;
  created_at?: string;
}

interface AssignedKey {
  id: string;
  plan_type: string;
  api_key_or_config: string | null;
  expires_at: string | null;
  created_at: string;
}

interface PaystackClient {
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

function getPaystack(): PaystackClient | undefined {
  return (window as unknown as { PaystackPop?: PaystackClient }).PaystackPop;
}

function loadPaystack(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (getPaystack()) {
      resolve();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://js.paystack.co/v1/inline.js"]'
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Unable to load payment service.")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Unable to load payment service."));
    document.head.appendChild(script);
  });
}

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function DashboardPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [keys, setKeys] = useState<AssignedKey[]>([]);

  const [paying, setPaying] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  async function refreshAccount(userId: string) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data as OrderRecord[]);
    }

    try {
      const result = await (
        listMyKeys as () => Promise<AssignedKey[]>
      )();

      if (Array.isArray(result)) {
        setKeys(result);
      }
    } catch (error) {
      console.error("Unable to load VPN access:", error);
    }
  }

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      const { data, error } = await supabase.auth.getUser();

      if (!mounted) return;

      if (error || !data.user) {
        await navigate({ to: "/auth" });
        return;
      }

      setUser(data.user);
      await refreshAccount(data.user.id);

      if (mounted) setLoading(false);
    }

    void initialize();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session?.user) {
          void navigate({ to: "/auth" });
        } else {
          setUser(session.user);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [navigate]);

  async function handleCheckout(
    planType: VpnPlanType,
    planName: string,
    price: number
  ) {
    if (!user?.email || paying) return;

    if (!Number.isFinite(price) || price <= 0) {
      setMessage("This plan has an invalid price.");
      return;
    }

    const publicKey =
      PAYSTACK_PUBLIC_KEY || import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;

    if (!publicKey) {
      setMessage("Payment is unavailable. Please contact support.");
      return;
    }

    setPaying(planType);
    setMessage("");

    try {
      await loadPaystack();

      const PaystackPop = getPaystack();

      if (!PaystackPop) {
        throw new Error("Payment service could not be opened.");
      }

      const reference = generateReference();

      const handler = PaystackPop.setup({
        key: publicKey,
        email: user.email,
        amount: price * 100,
        currency: "NGN",
        ref: reference,

        callback: (response) => {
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

              await refreshAccount(user.id);
              setActiveTab("vpn");
              setMessage(
                `Payment confirmed for ${planName}. Check your VPN access below.`
              );
            } catch (error) {
              const detail =
                error instanceof Error
                  ? error.message
                  : "Please contact support.";

              setMessage(
                `Payment was received, but VPN setup needs attention: ${detail}`
              );

              await refreshAccount(user.id);
            } finally {
              setPaying(null);
            }
          })();
        },

        onClose: () => setPaying(null),
      });

      handler.openIframe();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to start payment. Please try again."
      );
      setPaying(null);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    await navigate({ to: "/auth" });
  }

  async function copyConfiguration(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage("Unable to copy. Please copy the configuration manually.");
    }
  }

  function changeTab(tab: Tab) {
    setActiveTab(tab);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Member";

  const activeKey = keys.find((item) => item.api_key_or_config);

  const totalSpent = orders.reduce(
    (total, order) => total + (Number(order.amount_ngn) || 0),
    0
  );

  const navigation = [
    { id: "overview" as Tab, label: "Overview", icon: Home },
    { id: "vpn" as Tab, label: "My VPN", icon: ShieldCheck },
    { id: "products" as Tab, label: "Digital Products", icon: BookOpen },
    { id: "numbers" as Tab, label: "Virtual Numbers", icon: Smartphone },
    { id: "billing" as Tab, label: "Billing & Orders", icon: Receipt },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <img
          src="/favicon.png"
          alt="EspritAccess"
          className="h-14 w-14 animate-pulse object-contain"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation"
              className="rounded-lg border border-white/10 p-2 text-white lg:hidden"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>

            <Link to="/" className="flex items-center gap-2">
              <img
                src="/favicon.png"
                alt=""
                className="h-9 w-9 object-contain"
              />
              <span className="text-lg font-bold">
                Esprit<span className="text-[#00D995]">Access</span>
              </span>
            </Link>
          </div>

          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold">{displayName}</p>
            <p className="text-xs text-zinc-500">{user?.email}</p>
          </div>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 hover:border-red-500/40 hover:text-red-400"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl">
        <aside
          className={`${menuOpen ? "block" : "hidden"
            } fixed inset-x-0 top-[65px] z-30 min-h-[calc(100vh-65px)] w-full border-r border-white/10 bg-[#050505] p-4 lg:sticky lg:top-[65px] lg:block lg:h-[calc(100vh-65px)] lg:w-60 lg:shrink-0`}
        >
          <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
            Account
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const selected = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => changeTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${selected
                      ? "bg-[#00D995]/10 text-[#00D995]"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                    }`}
                >
                  <Icon size={18} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-8 rounded-xl border border-white/10 bg-[#090909] p-4">
            <div className="flex items-center gap-2 text-[#00D995]">
              <Headphones size={17} />
              <span className="text-sm font-semibold">Need help?</span>
            </div>

            <p className="mt-2 text-xs leading-5 text-zinc-400">
              Contact our support team for assistance with your account or
              purchases.
            </p>

            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#00D995] hover:text-white"
            >
              Contact support <ArrowRight size={14} />
            </a>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <div className="mb-7">
            <p className="text-sm text-zinc-500">Your account</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              {activeTab === "overview" && `Welcome, ${displayName}`}
              {activeTab === "vpn" && "My VPN"}
              {activeTab === "products" && "Digital Products"}
              {activeTab === "numbers" && "Virtual Numbers"}
              {activeTab === "billing" && "Billing & Orders"}
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              {activeTab === "overview" &&
                "Manage your digital services in one place."}
              {activeTab === "vpn" &&
                "View your VPN access and available plans."}
              {activeTab === "products" &&
                "Explore ebooks and digital learning resources."}
              {activeTab === "numbers" &&
                "Explore virtual number services."}
              {activeTab === "billing" &&
                "Review your payments and transaction history."}
            </p>
          </div>

          {message && (
            <div
              role="status"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#00D995]/20 bg-[#00D995]/5 px-4 py-3 text-sm text-zinc-200"
            >
              <span>{message}</span>
              <button
                type="button"
                onClick={() => setMessage("")}
                className="font-semibold text-[#00D995]"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeTab === "overview" && (
            <div className="space-y-5">
              <section className="rounded-xl border border-white/10 bg-[#080808] p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#00D995]">
                  Your digital access hub
                </p>
                <h2 className="mt-3 max-w-xl text-2xl font-bold sm:text-3xl">
                  Your digital essentials, in one place.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">
                  Manage VPN access, virtual numbers, ebooks and digital
                  resources with convenient local payments.
                </p>
                <button
                  type="button"
                  onClick={() => changeTab("vpn")}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#00D995] px-5 py-3 text-sm font-semibold text-black hover:bg-[#00BD83]"
                >
                  View VPN plans <ArrowRight size={16} />
                </button>
              </section>

              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#090909] p-5">
                  <ShieldCheck className="text-[#00D995]" size={20} />
                  <p className="mt-4 text-sm text-zinc-400">VPN access</p>
                  <p className="mt-1 font-semibold">
                    {activeKey ? "Configuration available" : "No VPN assigned"}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#090909] p-5">
                  <Receipt className="text-[#00D995]" size={20} />
                  <p className="mt-4 text-sm text-zinc-400">Total orders</p>
                  <p className="mt-1 text-2xl font-bold">{orders.length}</p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#090909] p-5 sm:col-span-2 xl:col-span-1">
                  <CreditCard className="text-[#00D995]" size={20} />
                  <p className="mt-4 text-sm text-zinc-400">Recorded spending</p>
                  <p className="mt-1 text-2xl font-bold">
                    {formatNaira(totalSpent)}
                  </p>
                </div>
              </section>

              <section className="rounded-xl border border-white/10 bg-[#090909] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold">Recent orders</h2>
                    <p className="mt-1 text-xs text-zinc-500">
                      Your latest transactions
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => changeTab("billing")}
                    className="text-xs font-semibold text-[#00D995]"
                  >
                    View all
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="py-8 text-center text-sm text-zinc-500">
                    Your orders will appear here.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-white/5">
                    {orders.slice(0, 4).map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-wrap justify-between gap-3 py-4"
                      >
                        <div>
                          <p className="text-sm font-medium">
                            {order.plan_name ||
                              order.plan_type ||
                              "EspritAccess order"}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            {formatDate(order.created_at)}
                          </p>
                        </div>
                        <p className="text-sm font-semibold">
                          {formatNaira(Number(order.amount_ngn) || 0)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === "vpn" && (
            <div className="space-y-6">
              <section className="rounded-xl border border-white/10 bg-[#090909] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Your VPN configuration</h2>
                    <p className="mt-1 text-sm text-zinc-400">
                      Your assigned WireGuard access details.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#00D995]/10 px-3 py-1 text-xs font-semibold text-[#00D995]">
                    {activeKey ? "Available" : "Not assigned"}
                  </span>
                </div>

                {activeKey?.api_key_or_config ? (
                  <div className="mt-5">
                    <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-white/10 bg-black p-4 text-xs leading-6 text-zinc-300">
                      {activeKey.api_key_or_config}
                    </pre>

                    <button
                      type="button"
                      onClick={() =>
                        void copyConfiguration(activeKey.api_key_or_config || "")
                      }
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#00D995] px-4 py-2.5 text-sm font-semibold text-black hover:bg-[#00BD83]"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      {copied ? "Copied" : "Copy configuration"}
                    </button>

                    <p className="mt-4 text-xs text-zinc-500">
                      Expiry date: {formatDate(activeKey.expires_at)}
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 rounded-lg border border-dashed border-white/10 px-5 py-10 text-center">
                    <ShieldCheck className="mx-auto text-zinc-500" size={30} />
                    <p className="mt-3 font-semibold">
                      No VPN configuration yet
                    </p>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-500">
                      Select a plan below. Your configuration will appear here
                      after successful payment and provisioning.
                    </p>
                  </div>
                )}
              </section>

              <section>
                <div className="mb-4">
                  <h2 className="text-lg font-bold">Available VPN plans</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Choose the subscription that suits your needs.
                  </p>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  {PRICING_PLANS.map((plan) => {
                    const planType = `${plan.id}_monthly` as VpnPlanType;
                    const price = Number(
                      plan.priceDisplay.replace(/[^\d]/g, "")
                    );

                    return (
                      <div
                        key={plan.id}
                        className="flex flex-col rounded-xl border border-white/10 bg-[#090909] p-5"
                      >
                        <h3 className="text-lg font-bold">{plan.name}</h3>
                        <p className="mt-3 text-2xl font-bold text-[#00D995]">
                          {plan.priceDisplay}
                          <span className="text-xs font-normal text-zinc-500">
                            {" "}/ month
                          </span>
                        </p>
                        <p className="mt-3 text-sm leading-6 text-zinc-400">
                          {plan.summary}
                        </p>

                        <div className="my-5 h-px bg-white/10" />

                        <ul className="flex-1 space-y-3">
                          {plan.features.map((feature: string) => (
                            <li
                              key={feature}
                              className="flex gap-2 text-xs leading-5 text-zinc-300"
                            >
                              <Check
                                size={15}
                                className="mt-0.5 shrink-0 text-[#00D995]"
                              />
                              {feature}
                            </li>
                          ))}
                        </ul>

                        <button
                          type="button"
                          disabled={paying !== null || price <= 0}
                          onClick={() =>
                            void handleCheckout(planType, plan.name, price)
                          }
                          className="mt-6 w-full rounded-lg bg-[#00D995] px-4 py-3 text-sm font-semibold text-black hover:bg-[#00BD83] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {paying === planType ? "Processing..." : "Choose plan"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {activeTab === "products" && (
            <section className="rounded-xl border border-white/10 bg-[#090909] p-6">
              <BookOpen className="text-[#00D995]" size={28} />
              <h2 className="mt-4 text-xl font-bold">Digital Library</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">
                Discover ebooks, practical guides and learning resources
                designed to help you learn and grow.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  "Finance",
                  "Self-Development",
                  "Health",
                  "Gospel",
                  "Novels",
                  "Digital Resources",
                ].map((category) => (
                  <div
                    key={category}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-black p-4"
                  >
                    <span className="text-sm font-medium">{category}</span>
                    <ArrowRight size={16} className="text-[#00D995]" />
                  </div>
                ))}
              </div>

              <p className="mt-5 text-xs text-zinc-500">
                Visit the digital store to explore available resources.
              </p>
              <Link
                to="/"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#00D995]"
              >
                Visit EspritAccess <ArrowRight size={15} />
              </Link>
            </section>
          )}

          {activeTab === "numbers" && (
            <section className="rounded-xl border border-white/10 bg-[#090909] p-6">
              <Smartphone className="text-[#00D995]" size={28} />
              <h2 className="mt-4 text-xl font-bold">Virtual Numbers</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">
                Explore virtual number services for supported countries and
                platforms.
              </p>
              <p className="mt-5 rounded-lg border border-white/10 bg-black p-4 text-sm text-zinc-400">
                Number availability and purchases will appear here when the
                virtual number service is connected.
              </p>
            </section>
          )}

          {activeTab === "billing" && (
            <section className="rounded-xl border border-white/10 bg-[#090909] p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <Receipt className="text-[#00D995]" size={22} />
                <div>
                  <h2 className="font-bold">Order history</h2>
                  <p className="text-xs text-zinc-500">
                    Payments recorded on your account
                  </p>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="py-12 text-center">
                  <Receipt className="mx-auto text-zinc-600" size={30} />
                  <p className="mt-3 text-sm text-zinc-400">
                    No transactions found.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[550px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs text-zinc-500">
                        <th className="py-3 pr-4 font-medium">Description</th>
                        <th className="py-3 pr-4 font-medium">Date</th>
                        <th className="py-3 pr-4 font-medium">Amount</th>
                        <th className="py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr
                          key={order.id}
                          className="border-b border-white/5"
                        >
                          <td className="py-4 pr-4 font-medium">
                            {order.plan_name ||
                              order.plan_type ||
                              "EspritAccess order"}
                          </td>
                          <td className="py-4 pr-4 text-zinc-400">
                            {formatDate(order.created_at)}
                          </td>
                          <td className="py-4 pr-4">
                            {formatNaira(Number(order.amount_ngn) || 0)}
                          </td>
                          <td className="py-4">
                            <span className="rounded-full bg-[#00D995]/10 px-2.5 py-1 text-xs text-[#00D995]">
                              {order.payment_status ||
                                order.status ||
                                "Recorded"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          <footer className="mt-12 border-t border-white/10 py-6">
            <div className="flex flex-col justify-between gap-2 text-xs text-zinc-500 sm:flex-row">
              <p>© {new Date().getFullYear()} EspritAccess.</p>
              <p>Your Gateway to Digital Access.</p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

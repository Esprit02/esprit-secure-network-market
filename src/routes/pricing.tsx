
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  ShieldCheck,
  Globe,
  ArrowLeft,
  LockKeyhole,
  BookOpen,
  Smartphone,
} from "lucide-react";
import { PRICING_PLANS } from "../espritTrust";

export const Route = createFileRoute("/pricing")({
  component: PricingSection,
});

const planDescriptions: Record<string, string> = {
  standard: "For everyday browsing and general internet use.",
  plus: "For users who need VPN connectivity for online survey activities.",
  pro: "For users who need VPN connectivity for annotation-related work.",
};

const planLabels: Record<string, string> = {
  standard: "EVERYDAY BROWSING",
  plus: "SURVEY ACTIVITIES",
  pro: "ANNOTATION WORK",
};

function PricingSection() {
  return (
    <main className="min-h-screen bg-[#030303] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030303]/95 px-4 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 font-black text-black">
              EA
            </span>
            <span className="font-bold">
              Esprit<span className="text-emerald-400">Access</span>
            </span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-500 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <ShieldCheck size={15} />
            EspritAccess VPN Plans
          </span>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Choose Your VPN Plan
          </h1>

          <p className="mt-5 text-sm leading-7 text-slate-400 sm:text-base">
            Find the connectivity option that matches your online activities.
            Pay in Naira and manage your subscription through your EspritAccess
            dashboard.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-6 sm:p-7 ${plan.id === "plus"
                  ? "border-emerald-500/50 bg-[#0A0A0A]"
                  : "border-white/10 bg-[#080808]"
                }`}
            >
              {plan.id === "plus" && (
                <span className="mb-5 w-fit rounded-full bg-emerald-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-black">
                  Popular Plan
                </span>
              )}

              <div className="mb-5 flex items-center gap-2 text-emerald-400">
                {plan.id === "standard" && <Globe size={20} />}
                {plan.id === "plus" && <ShieldCheck size={20} />}
                {plan.id === "pro" && <LockKeyhole size={20} />}

                <span className="text-xs font-semibold tracking-wider">
                  {planLabels[plan.id]}
                </span>
              </div>

              <h2 className="text-2xl font-bold">{plan.name}</h2>

              <p className="mt-3 min-h-12 text-sm leading-6 text-slate-400">
                {planDescriptions[plan.id]}
              </p>

              <div className="my-7 border-b border-white/10 pb-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold">
                    {plan.priceDisplay}
                  </span>
                  <span className="text-sm text-slate-500">
                    / month
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {plan.billingLabel}
                </p>
              </div>

              <ul className="mb-8 flex-1 space-y-4">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm text-slate-300"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
                      <Check size={13} className="text-emerald-400" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/dashboard"
                className={`flex items-center justify-center rounded-xl px-5 py-3.5 text-sm font-bold transition ${plan.id === "plus"
                    ? "bg-emerald-500 text-black hover:bg-emerald-400"
                    : "border border-white/15 bg-white/5 text-white hover:border-emerald-500/50"
                  }`}
              >
                Choose {plan.name}
              </Link>

              <p className="mt-4 text-center text-xs leading-5 text-slate-500">
                Continue to your dashboard to purchase.
              </p>
            </article>
          ))}
        </div>

        <div className="mt-16">
          <h2 className="mb-7 text-center text-2xl font-bold">
            More Than VPN Access
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#080808] p-6 text-center">
              <LockKeyhole className="mx-auto mb-3 text-emerald-400" size={25} />
              <h3 className="font-semibold">Secure Payments</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Convenient local payments in Naira through Paystack.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#080808] p-6 text-center">
              <BookOpen className="mx-auto mb-3 text-emerald-400" size={25} />
              <h3 className="font-semibold">Digital Resources</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Explore ebooks, learning materials and useful digital resources.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#080808] p-6 text-center">
              <Smartphone className="mx-auto mb-3 text-emerald-400" size={25} />
              <h3 className="font-semibold">Virtual Numbers</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Explore virtual number options for supported online services.
              </p>
            </div>
          </div>
        </div>

        <p className="mx-auto mt-12 max-w-2xl text-center text-xs leading-6 text-slate-500">
          VPN availability, IP locations and compatibility with third-party
          platforms depend on the selected service and provider. Configuration
          access is supplied when provisioning is available.
        </p>
      </section>
    </main>
  );
}

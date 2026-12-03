import { useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import {
    ShieldCheck,
    Globe,
    Smartphone,
    CreditCard,
    ArrowRight,
    CheckCircle2,
    Mail,
    BookOpen,
    Wallet,
    Lock,
    Zap,
} from "lucide-react";
import { PRICING_PLANS, SUPPORT_EMAIL } from "../espritTrust";

export const Route = createFileRoute("/")({
    component: IndexRoute,
});

function IndexRoute() {
    const navigate = useNavigate();

    useEffect(() => {
        let active = true;

        supabase.auth.getSession().then(({ data }) => {
            if (active && data.session?.user) {
                void navigate({ to: "/dashboard", replace: true });
            }
        });

        return () => {
            active = false;
        };
    }, [navigate]);

    const faqs = [
        {
            question: "What is EspritAccess?",
            answer:
                "EspritAccess is a digital access platform where you can get WireGuard VPN access, one-time virtual numbers, and practical ebooks or digital guides from one Naira-enabled account.",
        },
        {
            question: "Can I pay in Nigerian Naira without a dollar card?",
            answer:
                "Yes. EspritAccess supports local payments in Nigerian Naira through Paystack so you can fund and manage your access directly without needing a foreign card.",
        },
        {
            question: "Why use dedicated ISP WireGuard access instead of a shared slot?",
            answer:
                "Shared slots split one IP across multiple users and are more likely to get flagged on strict platforms. Dedicated ISP options give you isolated connectivity built for consistency, survey workflows, and AI data annotation or testing tasks.",
        },
        {
            question: "How do I receive and use my VPN access?",
            answer:
                "After payment and provisioning, your 30-day access details and WireGuard configuration are delivered in your dashboard along with step-by-step setup instructions.",
        },
        {
            question: "Which countries are supported?",
            answer:
                "Our priority regions include the United States, United Kingdom, Australia, Canada, and Germany, subject to current plan and availability at checkout.",
        },
        {
            question: "What are one-time virtual numbers used for?",
            answer:
                "Virtual numbers help you receive verification codes on supported platforms and countries without relying on your personal SIM card.",
        },
        {
            question: "Can I buy ebooks and learning guides from EspritAccess?",
            answer:
                "Yes. Alongside connectivity and verification tools, you can pick up practical ebooks and digital guides inside EspritAccess.",
        },
        {
            question: "What if I need help with setup or my order?",
            answer:
                "Reach out to our support team using the support email in the footer for help with account access, WireGuard configuration, or purchases.",
        },
    ];

    const featuredRegions = [
        { code: "US", label: "United States", tag: "Dedicated ISP" },
        { code: "UK", label: "United Kingdom", tag: "Dedicated ISP" },
        { code: "AU", label: "Australia", tag: "High-Demand" },
        { code: "CA", label: "Canada", tag: "Dedicated ISP" },
        { code: "DE", label: "Germany", tag: "Dedicated ISP" },
    ];

    return (
        <div className="min-h-screen overflow-x-hidden bg-black text-white selection:bg-[#00D995]/30 selection:text-white">

            {/* Navigation */}
            <header className="sticky top-0 z-50 border-b border-white/10 bg-black/95 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

                    <Link to="/" className="flex shrink-0 items-center gap-2.5">
                        <img
                            src="/favicon.png"
                            alt="EspritAccess"
                            width={36}
                            height={36}
                            className="h-9 w-9 shrink-0 object-contain"
                        />
                        <span className="text-lg font-bold tracking-tight whitespace-nowrap">
                            Esprit<span className="text-[#00D995]">Access</span>
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
                        <a href="#services" className="transition hover:text-white">
                            Services
                        </a>
                        <a href="#why-esprit" className="transition hover:text-white">
                            Why EspritAccess
                        </a>
                        <a href="#pricing" className="transition hover:text-white">
                            Pricing
                        </a>
                        <a href="#faq" className="transition hover:text-white">
                            FAQ
                        </a>
                    </nav>

                    <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                        <Link
                            to="/auth"
                            className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white whitespace-nowrap transition hover:border-[#00D995] hover:text-[#00D995]"
                        >
                            Login
                        </Link>
                        <Link
                            to="/auth"
                            className="rounded-full bg-[#00D995] px-4 py-2 text-sm font-bold text-black whitespace-nowrap transition hover:bg-[#00BD83]"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </header>

            <main>

                {/* Hero */}
                <section className="relative border-b border-white/10">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,217,149,0.09),transparent_55%)]" />

                    <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
                        <div className="grid items-center gap-12 lg:grid-cols-12">

                            <div className="lg:col-span-7">
                                <div className="inline-flex items-center gap-2 rounded-full border border-[#00D995]/20 bg-[#00D995]/5 px-4 py-2 text-xs font-semibold text-[#00D995]">
                                    <ShieldCheck size={15} />
                                    YOUR GATEWAY TO DIGITAL ACCESS
                                </div>

                                <h1 className="mt-7 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
                                    Dedicated access.
                                    <br />
                                    <span className="text-[#00D995]">
                                        Built for serious work.
                                    </span>
                                </h1>

                                <p className="mt-6 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
                                    Get 30-day WireGuard access with dedicated ISP options across
                                    key regions, one-time virtual numbers, and practical ebooks
                                    from one platform—paid easily in Nigerian Naira.
                                </p>

                                <div className="mt-9 flex flex-wrap gap-3.5">
                                    <Link
                                        to="/auth"
                                        className="inline-flex items-center gap-2 rounded-lg bg-[#00D995] px-6 py-3.5 text-sm font-bold text-black transition hover:bg-[#00BD83]"
                                    >
                                        Create an account
                                        <ArrowRight size={17} />
                                    </Link>

                                    <a
                                        href="#pricing"
                                        className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#00D995] hover:text-[#00D995]"
                                    >
                                        View 30-day plans
                                    </a>
                                </div>

                                <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs text-zinc-400">
                                    <span className="flex items-center gap-2">
                                        <CheckCircle2 size={15} className="text-[#00D995]" />
                                        Pay in Naira via Paystack
                                    </span>
                                    <span className="flex items-center gap-2">
                                        <CheckCircle2 size={15} className="text-[#00D995]" />
                                        WireGuard config delivery
                                    </span>
                                    <span className="flex items-center gap-2">
                                        <CheckCircle2 size={15} className="text-[#00D995]" />
                                        30-day validity & dashboard control
                                    </span>
                                </div>
                            </div>

                            <div className="lg:col-span-5">
                                <div className="rounded-2xl border border-[#00D995]/25 bg-[#090D0B] p-6 shadow-2xl">
                                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wider text-[#00D995]">
                                                WireGuard & ISP Access
                                            </p>
                                            <h2 className="mt-1 text-lg font-bold text-white">
                                                Target Regions & Setup
                                            </h2>
                                        </div>
                                        <span className="rounded-full bg-[#00D995]/15 px-3 py-1 text-xs font-semibold text-[#00D995]">
                                            30-Day Cycle
                                        </span>
                                    </div>

                                    <div className="mt-5 space-y-2.5">
                                        {featuredRegions.map((region) => (
                                            <div
                                                key={region.code}
                                                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-sm"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#00D995]/10 text-xs font-bold text-[#00D995]">
                                                        {region.code}
                                                    </span>
                                                    <span className="font-medium text-white">
                                                        {region.label}
                                                    </span>
                                                </div>
                                                <span className="text-xs text-zinc-400">
                                                    {region.tag}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-5 rounded-xl border border-white/10 bg-black/50 p-4 text-xs leading-6 text-zinc-400">
                                        Designed for users who need cleaner, more consistent access
                                        for research, surveys, AI annotation, and testing without
                                        hunting for a dollar card.
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </section>

                {/* Services */}
                <section id="services" className="scroll-mt-24 py-20 sm:py-24">
                    <div className="mx-auto max-w-7xl px-5 sm:px-8">

                        <div className="max-w-2xl">
                            <p className="text-xs font-bold uppercase tracking-widest text-[#00D995]">
                                WHAT WE OFFER
                            </p>
                            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                                Your digital essentials, in one place.
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-zinc-400">
                                Everything you need for remote tasks, verification, and practical
                                learning—managed under one account.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                            <div className="rounded-xl border border-white/10 bg-[#090909] p-6 transition hover:border-[#00D995]/40">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Globe size={22} />
                                </div>
                                <h3 className="mt-5 text-lg font-bold">WireGuard ISP Access</h3>
                                <p className="mt-3 text-sm leading-6 text-zinc-400">
                                    30-day configuration access with dedicated ISP options across
                                    supported countries like the US, UK, Australia, Canada, and
                                    Germany.
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-[#090909] p-6 transition hover:border-[#00D995]/40">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Smartphone size={22} />
                                </div>
                                <h3 className="mt-5 text-lg font-bold">One-Time Numbers</h3>
                                <p className="mt-3 text-sm leading-6 text-zinc-400">
                                    Get virtual numbers for supported services and verification
                                    flows without exposing your primary phone line.
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-[#090909] p-6 transition hover:border-[#00D995]/40">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <BookOpen size={22} />
                                </div>
                                <h3 className="mt-5 text-lg font-bold">Ebooks & Guides</h3>
                                <p className="mt-3 text-sm leading-6 text-zinc-400">
                                    Practical books on personal finance, discipline, and digital
                                    skills—including titles like Money Doesn&apos;t Have to Be Hard.
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-[#090909] p-6 transition hover:border-[#00D995]/40">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Lock size={22} />
                                </div>
                                <h3 className="mt-5 text-lg font-bold">Account-Based Control</h3>
                                <p className="mt-3 text-sm leading-6 text-zinc-400">
                                    View active plans, validity windows, setup guides, and order
                                    history in one clear dashboard.
                                </p>
                            </div>

                        </div>
                    </div>
                </section>

                {/* Why Choose EspritAccess */}
                <section
                    id="why-esprit"
                    className="scroll-mt-24 border-y border-white/10 bg-[#050505] py-20 sm:py-24"
                >
                    <div className="mx-auto max-w-7xl px-5 sm:px-8">

                        <div className="max-w-2xl">
                            <p className="text-xs font-bold uppercase tracking-widest text-[#00D995]">
                                WHY ESPRITACCESS
                            </p>
                            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                                Built to protect your time and workflow.
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-zinc-400">
                                Avoid crowded shared slots and foreign-card headaches with a
                                structured Naira platform made for reliable access.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-8 md:grid-cols-2">

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Wallet size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Local Naira Checkout</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Pay in Naira via Paystack using familiar local options
                                        instead of relying on an international dollar card.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <ShieldCheck size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Dedicated ISP Focus</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Designed around dedicated ISP routing rather than
                                        oversubscribed shared slots, helping reduce friction on
                                        survey, testing, and AI annotation platforms.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <BookOpen size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Practical Ebooks & Resources</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Access affordable digital books and guides covering money
                                        management, habits, and practical execution.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Smartphone size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Virtual Number Convenience</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Request one-time numbers for supported countries and
                                        platforms inside the same ecosystem.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <CreditCard size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Transparent 30-Day Access</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Clear validity terms and visible plan details so you know
                                        what you are getting before you pay.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Zap size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">One Customer Dashboard</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Keep your WireGuard configurations, virtual number orders,
                                        ebooks, and support details in one place.
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                </section>

                {/* VPN Pricing */}
                <section id="pricing" className="scroll-mt-24 py-20 sm:py-24">
                    <div className="mx-auto max-w-7xl px-5 sm:px-8">

                        <div className="flex flex-wrap items-end justify-between gap-5">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-[#00D995]">
                                    30-DAY ACCESS PLANS
                                </p>
                                <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                                    Choose the setup that fits your goal.
                                </h2>
                                <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">
                                    Compare available plans, supported regions, and 30-day
                                    validity details before checkout.
                                </p>
                            </div>

                            <Link
                                to="/auth"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-[#00D995] hover:text-white"
                            >
                                Create an account <ArrowRight size={16} />
                            </Link>
                        </div>

                        <div className="mt-10 grid gap-5 lg:grid-cols-3">
                            {PRICING_PLANS.map((plan) => {
                                const featured = plan.id === "plus";

                                return (
                                    <div
                                        key={plan.id}
                                        className={`flex flex-col rounded-xl border p-6 ${featured
                                            ? "border-[#00D995]/50 bg-[#0A100D]"
                                            : "border-white/10 bg-[#090909]"
                                            }`}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <h3 className="text-xl font-bold">{plan.name}</h3>
                                            {featured && (
                                                <span className="rounded-full bg-[#00D995]/10 px-3 py-1 text-[11px] font-semibold text-[#00D995]">
                                                    Recommended
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-5 text-3xl font-extrabold">
                                            {plan.priceDisplay}
                                        </p>

                                        <p className="mt-2 text-xs font-semibold text-[#00D995]">
                                            {plan.billingLabel}
                                        </p>

                                        <p className="mt-4 text-sm leading-6 text-zinc-400">
                                            {plan.summary}
                                        </p>

                                        <ul className="mt-6 flex-1 space-y-3">
                                            {plan.features.map((feature) => (
                                                <li
                                                    key={feature}
                                                    className="flex items-start gap-2.5 text-sm text-zinc-300"
                                                >
                                                    <CheckCircle2
                                                        size={16}
                                                        className="mt-0.5 shrink-0 text-[#00D995]"
                                                    />
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>

                                        <div className="mt-7 border-t border-white/10 pt-5">
                                            <p className="mb-4 text-xs leading-5 text-zinc-500">
                                                {plan.preCheckoutNote}
                                            </p>

                                            <Link
                                                to="/auth"
                                                className={`block rounded-lg px-4 py-3 text-center text-sm font-bold transition ${featured
                                                    ? "bg-[#00D995] text-black hover:bg-[#00BD83]"
                                                    : "border border-white/15 text-white hover:border-[#00D995] hover:text-[#00D995]"
                                                    }`}
                                            >
                                                Get Started
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section
                    id="faq"
                    className="scroll-mt-24 border-y border-white/10 bg-[#050505] py-20 sm:py-24"
                >
                    <div className="mx-auto max-w-4xl px-5 sm:px-8">

                        <div className="text-center">
                            <p className="text-xs font-bold uppercase tracking-widest text-[#00D995]">
                                FREQUENTLY ASKED QUESTIONS
                            </p>
                            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                                Questions? We&apos;ve got answers.
                            </h2>
                            <p className="mt-4 text-sm text-zinc-400">
                                Clear answers on WireGuard access, Naira payments, virtual
                                numbers, and digital guides.
                            </p>
                        </div>

                        <div className="mt-10 space-y-3">
                            {faqs.map((faq) => (
                                <details
                                    key={faq.question}
                                    className="group rounded-xl border border-white/10 bg-[#090909] px-5 py-4"
                                >
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
                                        {faq.question}
                                        <span className="text-xl font-normal text-[#00D995] transition-transform group-open:rotate-45">
                                            +
                                        </span>
                                    </summary>
                                    <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-7 text-zinc-400">
                                        {faq.answer}
                                    </p>
                                </details>
                            ))}
                        </div>

                    </div>
                </section>

                {/* Final CTA */}
                <section className="py-20">
                    <div className="mx-auto max-w-7xl px-5 sm:px-8">
                        <div className="rounded-2xl border border-[#00D995]/20 bg-[#080D0A] px-6 py-12 text-center sm:px-12">
                            <h2 className="text-3xl font-bold sm:text-4xl">
                                Ready to access more?
                            </h2>
                            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-zinc-400">
                                Create your EspritAccess account to manage your WireGuard
                                setup, virtual numbers, and digital resources in one place.
                            </p>
                            <Link
                                to="/auth"
                                className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#00D995] px-7 py-3.5 text-sm font-bold text-black transition hover:bg-[#00BD83]"
                            >
                                Get Started <ArrowRight size={17} />
                            </Link>
                        </div>
                    </div>
                </section>

            </main>

            {/* Footer */}
            <footer className="border-t border-white/10 bg-black">
                <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

                    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">

                        <div>
                            <Link to="/" className="flex items-center gap-2">
                                <img
                                    src="/favicon.png"
                                    alt="EspritAccess"
                                    width={36}
                                    height={36}
                                    className="h-9 w-9 shrink-0 object-contain"
                                />
                                <span className="text-lg font-bold">
                                    Esprit<span className="text-[#00D995]">Access</span>
                                </span>
                            </Link>
                            <p className="mt-4 max-w-xs text-sm leading-6 text-zinc-500">
                                Your gateway to digital access, dedicated connectivity options,
                                and practical online resources.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold">Explore</h3>
                            <div className="mt-4 flex flex-col gap-3 text-sm text-zinc-500">
                                <a href="#services" className="hover:text-[#00D995]">
                                    Our Services
                                </a>
                                <a href="#why-esprit" className="hover:text-[#00D995]">
                                    Why EspritAccess
                                </a>
                                <a href="#pricing" className="hover:text-[#00D995]">
                                    Access Plans
                                </a>
                                <a href="#faq" className="hover:text-[#00D995]">
                                    Frequently Asked Questions
                                </a>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold">Help & Support</h3>
                            <div className="mt-4 flex flex-col gap-3 text-sm text-zinc-500">
                                <a
                                    href={`mailto:${SUPPORT_EMAIL}`}
                                    className="flex items-center gap-2 hover:text-[#00D995]"
                                >
                                    <Mail size={15} />
                                    {SUPPORT_EMAIL}
                                </a>
                                <Link to="/setup-guide" className="hover:text-[#00D995]">
                                    WireGuard Setup Guide
                                </Link>
                                <Link to="/privacy" className="hover:text-[#00D995]">
                                    Privacy Policy
                                </Link>
                                <Link to="/terms" className="hover:text-[#00D995]">
                                    Terms of Service
                                </Link>
                                <Link to="/refund-policy" className="hover:text-[#00D995]">
                                    Refund Policy
                                </Link>
                            </div>
                        </div>

                    </div>

                    <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-600 sm:flex-row">
                        <p>© {new Date().getFullYear()} EspritAccess. All rights reserved.</p>
                        <p>espritaccess.com.ng</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
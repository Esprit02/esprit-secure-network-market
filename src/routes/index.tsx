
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
    Headphones,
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
                "EspritAccess is a digital access platform where you can purchase VPN services, explore virtual numbers, and access ebooks and other digital resources from one account.",
        },
        {
            question: "Can I pay in Nigerian Naira?",
            answer:
                "Yes. EspritAccess supports payments in Nigerian Naira through Paystack, making it easier to pay locally without needing an international payment card.",
        },
        {
            question: "What makes the VPN service different?",
            answer:
                "Our VPN offering focuses on reliable connectivity and dedicated-IP options where available. Supported locations and access details depend on the selected plan and provider availability.",
        },
        {
            question: "How do I receive my VPN access?",
            answer:
                "After a successful payment and provisioning, your assigned VPN configuration will be made available through your account dashboard, together with setup guidance.",
        },
        {
            question: "Which countries are supported?",
            answer:
                "Supported VPN locations depend on current provider availability. Check the available options before purchasing your plan.",
        },
        {
            question: "What are virtual numbers used for?",
            answer:
                "Virtual numbers provide access to phone numbers for supported online services and verification purposes. Availability depends on the country, platform and number provider.",
        },
        {
            question: "Can I buy ebooks from EspritAccess?",
            answer:
                "Yes. EspritAccess is also a digital resource destination where you can discover ebooks, practical guides and learning materials.",
        },
        {
            question: "What if I need help?",
            answer:
                "You can contact our support team using the support email provided on this page. We can assist with account access, purchases and service-related questions.",
        },
    ];

    return (
        <div className="min-h-screen overflow-x-hidden bg-black text-white selection:bg-[#00D995]/30 selection:text-white">

            {/* Navigation */}
            <header className="sticky top-0 z-50 border-b border-white/10 bg-black/95 backdrop-blur-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

                    <Link to="/" className="flex items-center gap-2.5">
                        <img
                            src="/favicon.png"
                            alt="EspritAccess"
                            className="h-9 w-9 object-contain"
                        />
                        <span className="text-lg font-bold tracking-tight">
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

                    <div className="flex items-center gap-2">
                        <Link
                            to="/auth"
                            className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:border-[#00D995] hover:text-[#00D995]"
                        >
                            Login
                        </Link>
                        <Link
                            to="/auth"
                            className="rounded-full bg-[#00D995] px-4 py-2 text-sm font-bold text-black transition hover:bg-[#00BD83]"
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

                    <div className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">

                        <div className="max-w-3xl">
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#00D995]/20 bg-[#00D995]/5 px-4 py-2 text-xs font-semibold text-[#00D995]">
                                <ShieldCheck size={15} />
                                YOUR GATEWAY TO DIGITAL ACCESS
                            </div>

                            <h1 className="mt-7 text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
                                Digital access.
                                <br />
                                <span className="text-[#00D995]">
                                    Made simpler.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
                                Access VPN services, virtual numbers, ebooks and useful digital
                                resources from one platform. Pay conveniently in Nigerian
                                Naira and manage your purchases from one account.
                            </p>

                            <div className="mt-9 flex flex-wrap gap-3">
                                <Link
                                    to="/auth"
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#00D995] px-6 py-3.5 text-sm font-bold text-black transition hover:bg-[#00BD83]"
                                >
                                    Create an account
                                    <ArrowRight size={17} />
                                </Link>

                                <a
                                    href="#services"
                                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#00D995] hover:text-[#00D995]"
                                >
                                    Explore services
                                </a>
                            </div>

                            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs text-zinc-500">
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 size={15} className="text-[#00D995]" />
                                    Local Naira payments
                                </span>
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 size={15} className="text-[#00D995]" />
                                    Multiple digital services
                                </span>
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 size={15} className="text-[#00D995]" />
                                    One customer account
                                </span>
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
                                Explore services and resources designed to make digital access
                                more convenient.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                            <div className="rounded-xl border border-white/10 bg-[#090909] p-6 transition hover:border-[#00D995]/40">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Globe size={22} />
                                </div>
                                <h3 className="mt-5 text-lg font-bold">VPN Services</h3>
                                <p className="mt-3 text-sm leading-6 text-zinc-400">
                                    Explore VPN subscriptions and dedicated-IP options for
                                    supported locations, with access managed through your account.
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-[#090909] p-6 transition hover:border-[#00D995]/40">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Smartphone size={22} />
                                </div>
                                <h3 className="mt-5 text-lg font-bold">Virtual Numbers</h3>
                                <p className="mt-3 text-sm leading-6 text-zinc-400">
                                    Explore virtual phone numbers for supported countries,
                                    platforms and verification services.
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-[#090909] p-6 transition hover:border-[#00D995]/40">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <BookOpen size={22} />
                                </div>
                                <h3 className="mt-5 text-lg font-bold">Ebooks & Resources</h3>
                                <p className="mt-3 text-sm leading-6 text-zinc-400">
                                    Discover ebooks, practical guides and digital learning
                                    materials across different subjects.
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-[#090909] p-6 transition hover:border-[#00D995]/40">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Lock size={22} />
                                </div>
                                <h3 className="mt-5 text-lg font-bold">Privacy & Security</h3>
                                <p className="mt-3 text-sm leading-6 text-zinc-400">
                                    Explore digital privacy tools and resources that support
                                    safer and more informed online activity.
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
                                More access. Less hassle.
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-zinc-400">
                                We bring useful digital services together and make them easier
                                to access from Nigeria.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-8 md:grid-cols-2">

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Wallet size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Pay in Nigerian Naira</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Make payments locally through Paystack without depending
                                        on an international payment card.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <ShieldCheck size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Dedicated-IP Options</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Access VPN options designed around reliable connectivity,
                                        with dedicated IP availability depending on the selected
                                        location and provider.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <BookOpen size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Useful Learning Resources</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Find ebooks and practical digital resources that support
                                        learning, personal development and knowledge.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Smartphone size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Virtual Number Access</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Explore numbers for supported platforms and countries
                                        without searching across multiple providers.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <CreditCard size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">Convenient Payments</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Keep your purchases and payment records organised through
                                        your customer account.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#00D995]/10 text-[#00D995]">
                                    <Zap size={21} />
                                </div>
                                <div>
                                    <h3 className="font-bold">One Account</h3>
                                    <p className="mt-2 text-sm leading-6 text-zinc-400">
                                        Manage your available services and purchases from one
                                        straightforward dashboard.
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
                                    VPN SUBSCRIPTIONS
                                </p>
                                <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                                    Choose your VPN plan.
                                </h2>
                                <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">
                                    Select the subscription that suits your connectivity needs.
                                    Check the included features and supported locations before
                                    purchasing.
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
                                                    Popular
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
                                Questions? We've got answers.
                            </h2>
                            <p className="mt-4 text-sm text-zinc-400">
                                Find out more about EspritAccess and the services we offer.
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
                                Create your EspritAccess account and explore digital services
                                and resources from one convenient platform.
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
                                    alt=""
                                    className="h-9 w-9 object-contain"
                                />
                                <span className="text-lg font-bold">
                                    Esprit<span className="text-[#00D995]">Access</span>
                                </span>
                            </Link>
                            <p className="mt-4 max-w-xs text-sm leading-6 text-zinc-500">
                                Your gateway to digital access, connectivity and useful online
                                resources.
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
                                    VPN Pricing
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
                                    VPN Setup Guide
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
                        <p>Your Gateway to Digital Access.</p>
                    </div>

                </div>
            </footer>
        </div>
    );
}

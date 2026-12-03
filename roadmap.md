# Roadmap

## EspritAccess "Invalid key" investigation (2026-11-02)
- [x] Investigate source of "Invalid key" error under Subscription Store
  - Not present anywhere in this project's source or UI; string comes from Paystack checkout UI shown when the passed key is invalid.
- [x] Verify Paystack keys: pk_live (in src/lib/paystack.ts) + sk_live (env PAYSTACK_SECRET_KEY) both valid LIVE keys, same-account pair confirmed via transaction lookup (test checkout txn ESPRIT-...-ZW8VKU ₦4,000 created with pk, visible to sk). Checkout opens end-to-end.
- [x] Test/live mismatch check: none — both keys are live-prefixed, one account.
- [x] Payment init path: no Supabase Edge Functions used; Paystack Inline (client) + TanStack server function (finalizePaystackOrder) verifies. No "Invalid key" possible from backend.
- [x] Env/credentials: PAYSTACK_SECRET_KEY present and valid. Frontend receives correct responses (verified via live flow).
- [x] Found root cause of the report: espritaccess.com.ng serves a DIFFERENT app build (title "EspritAccess — Fast, Secure & Affordable VPN in Nigeria", /login route, ₦4,999 pricing, "VPS hosting, RDP" copy; this project is unpublished). The error belongs to that deployment.
- [x] User confirmed: error is seen on espritaccess.com.ng; wants the OTHER deployed app investigated.
- [x] Workspace search: no other accessible Lovable project exists — the deployed site was built outside this workspace (its own GitHub/Vercel stack), so its code cannot be inspected or edited from this chat. Report stands: keys in THIS project are correct; the error belongs to the external deployment.

## ESPRITACCESS visual redesign (2026-11-03) — CLOSED HERE, user's decision
- [x] User asked for a full redesign of the espritaccess.com.ng site (reference image, light/dark mode, new brand colors #061A35/#0B2545/#16C784, header, hero, features, services, blog, footer) while preserving its Supabase/Vercel/Paystack stack.
- [x] User chose: do the redesign in the original environment (their own GitHub/Vercel project) — outside this chat's reach. No work possible or performed here.


## EspritAccess premium visual redesign (2026-12-03)
- [ ] Replace the current visual system with the user’s obsidian, antique-gold, and ivory identity.
- [ ] Restyle the existing homepage, service/pricing content, customer dashboard, and existing interfaces without changing functionality.
- [ ] Validate the preview and build; keep authentication, payment, and backend behavior intact.

import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

const SMSPOOL_BASE = "https://api.smspool.net";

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

function getSmspoolKey() {
    const key = process.env.SMSPOOL_API_KEY;
    if (!key) throw new Error("Missing SMSPOOL_API_KEY in environment");
    return key;
}

export interface SmsOrderRecord {
    id: string;
    user_id: string;
    paystack_reference: string;
    provider: string;
    provider_order_id: string | null;
    mode: "otp" | "rental";
    country: string;
    service: string;
    phone_number: string | null;
    otp_code: string | null;
    full_sms: string | null;
    amount_ngn: number;
    status: string;
    expires_at: string | null;
    created_at: string;
}

export interface SmspoolServiceOption {
    id: string;
    name: string;
}

/**
 * 1. Verifies Paystack payment -> buys number from SMSPool -> saves to sms_orders
 */
export const finalizeSmsOrder = createServerFn({ method: "POST" })
    .validator(
        (data: {
            reference: string;
            userId: string;
            country: string;
            service: string;
            mode: "otp" | "rental";
            amountNgn: number;
        }) => data
    )
    .handler(async ({ data }) => {
        const supabase = getSupabaseAdmin();
        const smspoolKey = getSmspoolKey();

        const { data: existing } = await supabase
            .from("sms_orders")
            .select("*")
            .eq("paystack_reference", data.reference)
            .maybeSingle();

        if (existing) return existing as SmsOrderRecord;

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
                data?: { status?: string };
            };
            if (!verifyJson.status || verifyJson.data?.status !== "success") {
                throw new Error("Paystack payment could not be verified.");
            }
        }

        const form = new URLSearchParams({
            key: smspoolKey,
            country: data.country,
            service: data.service,
        });

        const poolRes = await fetch(`${SMSPOOL_BASE}/purchase/sms`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${smspoolKey}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: form.toString(),
        });

        const poolData = (await poolRes.json()) as {
            success?: number;
            number?: string;
            phonenumber?: string;
            order_id?: string;
            expires_in?: number;
            message?: string;
        };

        if (poolData.success !== 1 || !poolData.order_id) {
            throw new Error(
                poolData.message ||
                "SMSPool could not allocate a number right now (check balance or stock)."
            );
        }

        const phoneNumber = poolData.number || poolData.phonenumber || null;
        const expiresAt = poolData.expires_in
            ? new Date(Date.now() + poolData.expires_in * 1000).toISOString()
            : new Date(Date.now() + 20 * 60 * 1000).toISOString();

        const { data: inserted, error } = await supabase
            .from("sms_orders")
            .insert({
                user_id: data.userId,
                paystack_reference: data.reference,
                provider: "smspool",
                provider_order_id: poolData.order_id,
                mode: data.mode,
                country: data.country,
                service: data.service,
                phone_number: phoneNumber,
                amount_ngn: data.amountNgn,
                status: "waiting_sms",
                expires_at: expiresAt,
            })
            .select()
            .single();

        if (error) throw new Error(error.message);
        return inserted as SmsOrderRecord;
    });

/**
 * 2. Polls SMSPool for any waiting_sms orders, updates Supabase, and returns user's inbox
 */
export const syncMySmsOrders = createServerFn({ method: "POST" })
    .validator((data: { userId: string }) => data)
    .handler(async ({ data }) => {
        const supabase = getSupabaseAdmin();
        const smspoolKey = getSmspoolKey();

        const { data: orders, error } = await supabase
            .from("sms_orders")
            .select("*")
            .eq("user_id", data.userId)
            .order("created_at", { ascending: false })
            .limit(20);

        if (error || !orders) return [] as SmsOrderRecord[];

        const updatedOrders: SmsOrderRecord[] = [];

        for (const order of orders as SmsOrderRecord[]) {
            if (order.status === "waiting_sms" && order.provider_order_id) {
                try {
                    const checkForm = new URLSearchParams({
                        key: smspoolKey,
                        orderid: order.provider_order_id,
                    });

                    const checkRes = await fetch(`${SMSPOOL_BASE}/sms/check`, {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${smspoolKey}`,
                            "Content-Type": "application/x-www-form-urlencoded",
                        },
                        body: checkForm.toString(),
                    });

                    const checkData = (await checkRes.json()) as {
                        status?: number;
                        sms?: string;
                        full_sms?: string;
                    };

                    if (checkData.status === 3 && checkData.sms) {
                        const { data: refreshed } = await supabase
                            .from("sms_orders")
                            .update({
                                otp_code: checkData.sms,
                                full_sms: checkData.full_sms || checkData.sms,
                                status: "received",
                            })
                            .eq("id", order.id)
                            .select()
                            .single();

                        updatedOrders.push((refreshed as SmsOrderRecord) || order);
                        continue;
                    } else if (checkData.status === 2) {
                        const { data: expired } = await supabase
                            .from("sms_orders")
                            .update({ status: "expired" })
                            .eq("id", order.id)
                            .select()
                            .single();

                        updatedOrders.push((expired as SmsOrderRecord) || order);
                        continue;
                    }
                } catch {
                    // Keep existing order state if polling hiccups
                }
            }

            updatedOrders.push(order);
        }

        return updatedOrders;
    });

let cachedServices: SmspoolServiceOption[] | null = null;
let cachedServicesAt = 0;

/**
 * 3. Fetches the full live service list from SMSPool (cached 10 mins)
 */
export const listSmspoolServices = createServerFn({ method: "GET" }).handler(
    async () => {
        const now = Date.now();
        if (cachedServices && now - cachedServicesAt < 10 * 60 * 1000) {
            return cachedServices;
        }

        const smspoolKey = getSmspoolKey();
        const res = await fetch(`${SMSPOOL_BASE}/service/retrieve_all`, {
            headers: { Authorization: `Bearer ${smspoolKey}` },
        });

        if (!res.ok) {
            throw new Error("Could not load services from SMSPool.");
        }

        const raw = (await res.json()) as Array<{
            ID?: number | string;
            id?: number | string;
            name?: string;
        }>;

        const list: SmspoolServiceOption[] = Array.isArray(raw)
            ? raw
                .filter((item) => item?.name)
                .map((item) => ({
                    id: String(item.ID ?? item.id ?? item.name),
                    name: String(item.name),
                }))
            : [];

        cachedServices = list;
        cachedServicesAt = now;
        return list;
    }
);

/**
 * 4. Checks live USD price for a country + service and converts to NGN with markup
 */
export const getSmspoolLivePrice = createServerFn({ method: "POST" })
    .validator((data: { country: string; service: string }) => data)
    .handler(async ({ data }) => {
        const smspoolKey = getSmspoolKey();
        const rate = Number(process.env.USD_TO_NGN_RATE || 1400);
        const profitNgn = Number(process.env.SMS_PROFIT_NGN || 450);

        const form = new URLSearchParams({
            key: smspoolKey,
            country: data.country,
            service: data.service,
        });

        const res = await fetch(`${SMSPOOL_BASE}/request/price`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${smspoolKey}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: form.toString(),
        });

        const json = (await res.json()) as {
            price?: string | number;
            high_price?: string | number;
            success?: number;
            message?: string;
        };

        const usdPrice = Number(json.price ?? json.high_price ?? 0);
        if (!usdPrice || Number.isNaN(usdPrice) || usdPrice <= 0) {
            return {
                available: false,
                usdPrice: 0,
                ngnPrice: 0,
                message: json.message || "Currently out of stock for this country.",
            };
        }

        const rawNgn = usdPrice * rate + profitNgn;
        const ngnPrice = Math.ceil(rawNgn / 50) * 50;

        return {
            available: true,
            usdPrice,
            ngnPrice,
            message: null,
        };
    });
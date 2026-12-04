const { requireUser, getOwnSubscription } = require("../../lib/billing-auth");

const PLANS = {
  start: { env: "STRIPE_PRICE_START" },
  pro: { env: "STRIPE_PRICE_PRO" },
  business: { env: "STRIPE_PRICE_BUSINESS" }
};

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { user, token } = await requireUser(req);
    const plan = String(req.body?.plan || "").toLowerCase();
    if (!PLANS[plan]) return res.status(400).json({ error: "Unknown plan" });
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const priceId = process.env[PLANS[plan].env];
    if (!stripeKey || !priceId) return res.status(503).json({ error: "Stripe is not configured yet. Missing STRIPE_SECRET_KEY or plan price ID." });

    const current = await getOwnSubscription(user.id, token);
    if (["active", "trialing", "past_due"].includes(current.status)) {
      return res.status(409).json({ error: "You already have an active subscription. Use subscription management instead." });
    }

    const originHeader = req.headers.origin || process.env.APP_BASE_URL;
    let origin;
    try { origin = new URL(originHeader); } catch { return res.status(400).json({ error: "Invalid application origin" }); }
    if (origin.protocol !== "https:" && origin.hostname !== "localhost") {
      return res.status(400).json({ error: "Secure HTTPS origin required" });
    }
    if (!origin.hostname.endsWith(".vercel.app") && origin.hostname !== "localhost" && origin.origin !== process.env.APP_BASE_URL) {
      return res.status(400).json({ error: "Unapproved application origin" });
    }

    const params = new URLSearchParams();
    params.set("mode", "subscription");
    params.set("success_url", origin.origin + "/?billing=success");
    params.set("cancel_url", origin.origin + "/?billing=cancelled");
    params.set("client_reference_id", user.id);
    params.set("customer_email", user.email || "");
    params.set("line_items[0][price]", priceId);
    params.set("line_items[0][quantity]", "1");
    params.set("allow_promotion_codes", "true");
    params.set("billing_address_collection", "required");
    params.set("tax_id_collection[enabled]", "true");
    params.set("metadata[user_id]", user.id);
    params.set("metadata[plan]", plan);
    params.set("subscription_data[metadata][user_id]", user.id);
    params.set("subscription_data[metadata][plan]", plan);

    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: "Bearer " + stripeKey, "Content-Type": "application/x-www-form-urlencoded" },
      body: params
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status >= 500 ? 502 : 400).json({ error: data.error?.message || "Stripe checkout could not be created" });
    return res.status(200).json({ url: data.url });
  } catch (error) {
    return res.status(error.status || 500).json({ error: error.message || "Checkout failed" });
  }
};

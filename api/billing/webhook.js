const crypto = require("crypto");

function verifyStripeSignature(raw, header, secret) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map(part => part.split("=", 2)));
  const timestamp = parts.t;
  const signature = parts.v1;
  if (!timestamp || !signature || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = crypto.createHmac("sha256", secret).update(timestamp + "." + raw).digest("hex");
  const a = Buffer.from(expected, "hex"), b = Buffer.from(signature, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}

async function stripeGet(path) {
  const response = await fetch("https://api.stripe.com/v1" + path, {
    headers: { Authorization: "Bearer " + process.env.STRIPE_SECRET_KEY }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Stripe API request failed");
  return data;
}

async function syncSubscription(subscription, fallbackUserId) {
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.SUPABASE_URL;
  if (!secret || !supabaseUrl) throw new Error("Supabase server secret is not configured");

  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id;
  let userId = subscription.metadata?.user_id || fallbackUserId;
  if (!userId && customerId) {
    const lookup = new URL(supabaseUrl + "/rest/v1/subscriptions");
    lookup.searchParams.set("select", "user_id");
    lookup.searchParams.set("stripe_customer_id", "eq." + customerId);
    lookup.searchParams.set("limit", "1");
    const found = await fetch(lookup, { headers: { apikey: secret, Authorization: "Bearer " + secret } });
    const rows = await found.json();
    userId = rows[0]?.user_id;
  }
  if (!userId) throw new Error("Subscription event has no linked user_id");

  const priceId = subscription.items?.data?.[0]?.price?.id;
  const pricePlan = {
    [process.env.STRIPE_PRICE_START]: "start",
    [process.env.STRIPE_PRICE_PRO]: "pro",
    [process.env.STRIPE_PRICE_BUSINESS]: "business"
  }[priceId];
  const status = subscription.status === "active" ? "active"
    : subscription.status === "trialing" ? "trialing"
    : subscription.status === "past_due" || subscription.status === "unpaid" ? "past_due"
    : subscription.status === "canceled" || subscription.status === "incomplete_expired" ? "canceled"
    : "inactive";
  const plan = status === "canceled" ? "free" : (pricePlan || subscription.metadata?.plan || "free");
  const row = {
    user_id: userId,
    plan,
    status,
    stripe_customer_id: customerId || null,
    stripe_subscription_id: subscription.id || null,
    current_period_end: subscription.current_period_end ? new Date(subscription.current_period_end * 1000).toISOString() : null,
    cancel_at_period_end: Boolean(subscription.cancel_at_period_end),
    updated_at: new Date().toISOString()
  };
  const response = await fetch(supabaseUrl + "/rest/v1/subscriptions?on_conflict=user_id", {
    method: "POST",
    headers: {
      apikey: secret,
      Authorization: "Bearer " + secret,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal"
    },
    body: JSON.stringify(row)
  });
  if (!response.ok) throw new Error("Supabase subscription update failed: " + await response.text());
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");
  try {
    const raw = await readRawBody(req);
    if (!verifyStripeSignature(raw, req.headers["stripe-signature"], process.env.STRIPE_WEBHOOK_SECRET)) {
      return res.status(400).send("Invalid Stripe signature");
    }
    const event = JSON.parse(raw.toString("utf8"));
    const object = event.data?.object || {};
    if (event.type === "checkout.session.completed" && object.subscription) {
      const subscription = await stripeGet("/subscriptions/" + object.subscription);
      await syncSubscription(subscription, object.client_reference_id || object.metadata?.user_id);
    } else if (event.type?.startsWith("customer.subscription.")) {
      await syncSubscription(object);
    } else if ((event.type === "invoice.payment_failed" || event.type === "invoice.paid") && object.subscription) {
      const subscription = await stripeGet("/subscriptions/" + object.subscription);
      await syncSubscription(subscription);
    }
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return res.status(500).send("Webhook processing failed");
  }
};

module.exports.config = { api: { bodyParser: false } };

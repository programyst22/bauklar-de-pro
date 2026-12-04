const { requireUser, getOwnSubscription } = require("../../lib/billing-auth");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { user, token } = await requireUser(req);
    const current = await getOwnSubscription(user.id, token);
    if (!current.stripe_customer_id) return res.status(400).json({ error: "No Stripe customer is linked to this account yet." });
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) return res.status(503).json({ error: "Stripe is not configured yet." });
    const origin = req.headers.origin || process.env.APP_BASE_URL;
    const params = new URLSearchParams({ customer: current.stripe_customer_id, return_url: new URL("/?billing=returned", origin).toString() });
    const response = await fetch("https://api.stripe.com/v1/billing_portal/sessions", {
      method: "POST",
      headers: { Authorization: "Bearer " + stripeKey, "Content-Type": "application/x-www-form-urlencoded" },
      body: params
    });
    const data = await response.json();
    if (!response.ok) return res.status(400).json({ error: data.error?.message || "Billing portal could not be created" });
    return res.status(200).json({ url: data.url });
  } catch (error) {
    return res.status(error.status || 500).json({ error: error.message || "Billing portal failed" });
  }
};

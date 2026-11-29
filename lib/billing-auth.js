const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

function getBearer(req) {
  const value = req.headers.authorization || "";
  const match = /^Bearer\s+(.+)$/i.exec(value);
  return match ? match[1] : null;
}

async function requireUser(req) {
  const token = getBearer(req);
  if (!token) {
    const error = new Error("Authentication required");
    error.status = 401;
    throw error;
  }
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    const error = new Error("Supabase server environment is not configured");
    error.status = 503;
    throw error;
  }
  const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
    headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + token }
  });
  if (!response.ok) {
    const error = new Error("Invalid or expired session");
    error.status = 401;
    throw error;
  }
  return { user: await response.json(), token };
}

async function getOwnSubscription(userId, token) {
  const url = new URL(SUPABASE_URL + "/rest/v1/subscriptions");
  url.searchParams.set("select", "plan,status,stripe_customer_id,stripe_subscription_id,current_period_end,cancel_at_period_end");
  url.searchParams.set("user_id", "eq." + userId);
  url.searchParams.set("limit", "1");
  const response = await fetch(url, {
    headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + token }
  });
  if (!response.ok) throw new Error("Could not read subscription");
  const rows = await response.json();
  return rows[0] || { plan: "free", status: "inactive" };
}

module.exports = { requireUser, getOwnSubscription };

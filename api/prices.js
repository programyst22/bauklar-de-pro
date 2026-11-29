// Secure Vercel serverless proxy for BAUHAUS product search via API.SH.
// Configure APISH_API_KEY in Vercel for Production, Preview and Development.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const q = String(req.query.q || '').trim().slice(0, 120);
  const provider = String(req.query.provider || 'bauhaus');
  if (!q) return res.status(400).json({ error: 'Missing q parameter' });
  if (provider !== 'bauhaus') return res.status(400).json({ error: 'Unsupported provider' });
  if (!process.env.APISH_API_KEY) return res.status(503).json({ error: 'Pricing API is not configured. Add APISH_API_KEY in Vercel.' });
  try {
    const url = new URL('https://api.api.sh/bauhaus/v1/search');
    url.searchParams.set('q', q);
    url.searchParams.set('count', '5');
    const upstream = await fetch(url, { headers: { 'x-api-key': process.env.APISH_API_KEY }, signal: AbortSignal.timeout(12000) });
    if (!upstream.ok) return res.status(upstream.status === 429 ? 503 : 502).json({ error: 'Price provider request failed', providerStatus: upstream.status });
    const payload = await upstream.json();
    const items = (payload.items || []).slice(0,5).map(p => ({
      id: String(p.id || ''), name: String(p.name || ''), brand: String(p.brand || ''),
      price: Number(p.price) || 0, currency: p.currency || 'EUR', unit: String(p.unit || ''),
      url: String(p.url || ''), image: String(p.image || ''), priceValidity: p.price_validity || null
    }));
    return res.status(200).json({ provider: 'BAUHAUS', query: q, fetchedAt: new Date().toISOString(), items });
  } catch (error) {
    return res.status(502).json({ error: 'Could not reach price provider' });
  }
};

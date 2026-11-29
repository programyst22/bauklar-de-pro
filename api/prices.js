const { requireUser, getOwnSubscription } = require("./_lib/auth");
module.exports = async function handler(req,res) {
 res.setHeader('Cache-Control','s-maxage=600, stale-while-revalidate=1800');
 if(req.method!=='GET') return res.status(405).json({error:'Method not allowed'});
 try {
 const {user,token}=await requireUser(req);
 const sub=await getOwnSubscription(user.id,token);
 if(!['active','trialing'].includes(sub.status)||!['pro','business'].includes(sub.plan)) return res.status(403).json({error:'Live price comparison is available on PRO and BUSINESS plans.'});
 const q=String(req.query.q||'').trim().slice(0,120), store=String(req.query.store||'all').toLowerCase();
 if(!q) return res.status(400).json({error:'Missing q'});
 if(!['all','bauhaus','hornbach','obi'].includes(store)) return res.status(400).json({error:'Unsupported store'});
 const providers=store==='all'?['bauhaus','hornbach','obi']:[store], errors=[];
 const request=async provider=>{try{let url,headers;if(provider==='bauhaus'){if(!process.env.APISH_API_KEY)throw new Error('APISH_API_KEY not configured');url=new URL('https://api.api.sh/bauhaus/v1/search');url.searchParams.set('q',q);url.searchParams.set('count','8');headers={'x-api-key':process.env.APISH_API_KEY};}else{if(!process.env.SCRAPPA_API_KEY)throw new Error('SCRAPPA_API_KEY not configured');if(provider==='hornbach'){url=new URL('https://scrappa.co/api/hornbach/catalog');url.searchParams.set('query',q);}else{url=new URL('https://scrappa.co/api/obi/search');url.searchParams.set('term',q);url.searchParams.set('page','1');}headers={'X-API-KEY':process.env.SCRAPPA_API_KEY};}const response=await fetch(url,{headers,signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error('Provider HTTP '+response.status);const payload=await response.json();const raw=provider==='bauhaus'?(payload.items||[]):(payload.data?.products||payload.products||payload.data?.items||[]);return raw.slice(0,8).map(p=>({store:provider.toUpperCase(),id:String(p.id||p.product_id||p.article_number||''),name:String(p.name||p.title||p.product_name||''),brand:String(p.brand||''),price:Number(p.price??p.current_price??p.sale_price)||0,currency:String(p.currency||'EUR'),unit:String(p.unit||p.price_unit||''),url:String(p.url||p.product_url||p.link||''),image:String(p.image||p.image_url||p.thumbnail||'')})).filter(p=>p.name&&p.price>0);}catch(e){errors.push({store:provider.toUpperCase(),message:e.message});return [];}};
 const results=await Promise.all(providers.map(request)), offers=results.flat().sort((a,b)=>a.price-b.price);
 return res.status(200).json({query:q,requestedStore:store,fetchedAt:new Date().toISOString(),offers,errors});
 } catch(e) { return res.status(e.status||500).json({error:e.message||'Price lookup failed'}); }
};

/* BauKlar DE PRO v1.1 — geometry-aware quantities and material packaging. */
(() => {
  const $ = id => document.getElementById(id);
  const fmt = n => new Intl.NumberFormat('de-DE',{maximumFractionDigits:2}).format(n);
  const money = n => new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(n || 0);
  const ceil = n => Math.ceil(Math.max(0,n));
  const num = (id, fallback=0) => Math.max(0, Number($(id)?.value) || fallback);
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const originalCalculate = window.calculate;
  function geometry(){
    const mode=$('bkMode')?.value||'manual';
    const wallLength=num('bkWallLength'),wallHeight=num('bkWallHeight'),wallCount=num('bkWallCount');
    const doorCount=num('bkDoorCount'),windowCount=num('bkWindowCount');
    const wallGross=wallLength*wallHeight*wallCount;
    const openings=doorCount*num('bkDoorWidth')*num('bkDoorHeight')+windowCount*num('bkWindowWidth')*num('bkWindowHeight');
    const wallNet=Math.max(0,wallGross-openings);
    const ceiling=num('bkCeilingLength')*num('bkCeilingWidth');
    const walls=mode==='walls'||mode==='wallsCeiling'?wallNet:0;
    const ceilArea=mode==='ceiling'||mode==='wallsCeiling'?ceiling:0;
    const area=mode==='manual'?num('area'):walls+ceilArea;
    return {mode,wallLength,wallHeight,wallCount,doorCount,windowCount,wallGross,openings,wallNet,ceiling,walls,ceilArea,area,layers:Math.max(1,num('bkBoardLayers',1)),spacing:num('bkStudSpacing',62.5),boardArea:num('bkBoardWidth',1.2)*num('bkBoardLength',2),blockArea:(num('bkBlockLength',49.8)/100)*(num('bkBlockHeight',24.9)/100)};
  }
  function updateArea(){
    const g=geometry(); if(g.mode!=='manual' && $('area')) $('area').value=fmt(g.area);
    const el=$('bkGeometrySummary'); if(el) el.innerHTML='Wandfläche brutto: <b>'+fmt(g.wallGross)+' m²</b> · Öffnungen: <b>−'+fmt(g.openings)+' m²</b> · Wand netto: <b>'+fmt(g.wallNet)+' m²</b><br>Decke: <b>'+fmt(g.ceiling)+' m²</b> · Berechnungsfläche: <b>'+fmt(g.area)+' m²</b>';
  }
  function materialQuantity(m,g,area,waste){
    const id=m.id, factor=Number(m.factor)||0, reserve=1+waste/100;
    let q=area*factor*reserve;
    if(id==='board') q=ceil((area*g.layers*reserve)/Math.max(.01,g.boardArea));
    if(id==='cw' && g.mode!=='manual') q=ceil((g.wallLength*100/(g.spacing||62.5))+1)*g.wallCount+2*(g.doorCount+g.windowCount);
    if(id==='uw' && g.mode!=='manual') q=ceil(2*g.wallLength*g.wallCount/3);
    if(id==='brick'||id==='aac') q=ceil((g.mode==='manual'?area:g.walls)/Math.max(.0001,g.blockArea)*reserve);
    if(id==='screw') q=ceil(area*g.layers*factor*reserve);
    return Math.max(0,q);
  }
  function addUI(){
    const form=$('materialList')?.closest('.field')?.parentElement;
    if(!form || $('bkGeometry')) return;
    const wrap=document.createElement('div'); wrap.id='bkGeometry'; wrap.className='field full';
    wrap.innerHTML=`<div style="border:1px solid #dfe7f4;border-radius:12px;padding:14px;background:#f8faff">
      <div style="font-size:12px;font-weight:800;margin-bottom:10px">GENAUES AUFMASS · v1.1</div><div class="formgrid">
      <div class="field full"><label>Berechnungsart</label><select id="bkMode"><option value="manual">Fläche manuell eingeben</option><option value="walls">Wände berechnen</option><option value="ceiling">Decke berechnen</option><option value="wallsCeiling">Wände + Decke</option></select></div>
      <div class="field"><label>Wandlänge je Wand (m)</label><input id="bkWallLength" type="number" min="0" step=".01" value="5"></div>
      <div class="field"><label>Wandhöhe (m)</label><input id="bkWallHeight" type="number" min="0" step=".01" value="2.6"></div>
      <div class="field"><label>Anzahl gleicher Wände</label><input id="bkWallCount" type="number" min="0" step="1" value="4"></div>
      <div class="field"><label>Anzahl Türen</label><input id="bkDoorCount" type="number" min="0" step="1" value="1"></div><div class="field"><label>Türbreite (m)</label><input id="bkDoorWidth" type="number" min="0" step=".01" value=".9"></div><div class="field"><label>Türhöhe (m)</label><input id="bkDoorHeight" type="number" min="0" step=".01" value="2.1"></div><div class="field"><label>Anzahl Fenster</label><input id="bkWindowCount" type="number" min="0" step="1" value="0"></div><div class="field"><label>Fensterbreite (m)</label><input id="bkWindowWidth" type="number" min="0" step=".01" value="1.2"></div><div class="field"><label>Fensterhöhe (m)</label><input id="bkWindowHeight" type="number" min="0" step=".01" value="1.2"></div>
      <div class="field"><label>Deckenlänge (m)</label><input id="bkCeilingLength" type="number" min="0" step=".01" value="5"></div>
      <div class="field"><label>Deckenbreite (m)</label><input id="bkCeilingWidth" type="number" min="0" step=".01" value="4"></div>
      <div class="field"><label>Gipskarton-Lagen</label><input id="bkBoardLayers" type="number" min="1" step="1" value="1"></div>
      <div class="field"><label>Profil-/Ständerabstand (cm)</label><select id="bkStudSpacing"><option>31.25</option><option>40</option><option selected>62.5</option></select></div>
      <div class="field"><label>Plattenbreite (m)</label><input id="bkBoardWidth" type="number" min=".1" step=".01" value="1.2"></div>
      <div class="field"><label>Plattenlänge (m)</label><input id="bkBoardLength" type="number" min=".1" step=".01" value="2"></div>
      <div class="field"><label>Blocklänge (cm)</label><input id="bkBlockLength" type="number" min="1" step=".1" value="49.8"></div>
      <div class="field"><label>Blockhöhe (cm)</label><input id="bkBlockHeight" type="number" min="1" step=".1" value="24.9"></div></div>
      <div id="bkGeometrySummary" style="font-size:11px;color:#52627b;margin-top:10px;line-height:1.6"></div>
      <div style="font-size:10px;color:#7a879b;margin-top:7px">Öffnungen werden von der Wandfläche abgezogen. Platten, Profile und Blöcke werden nach den eingegebenen Abmessungen berechnet. Hersteller-Systemvorgaben und statische Planung haben Vorrang.</div></div>`;
    form.insertBefore(wrap,form.children[1]||null);
    const price=document.createElement('div'); price.id='bkPricePanel'; price.className='field full';
    price.innerHTML='<div style="border:1px solid #dfe7f4;border-radius:12px;padding:14px;margin-top:10px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:12px">PREISVERGLEICH</b><select id="bkStore"><option value="all">Alle Shops</option><option value="bauhaus">BAUHAUS</option><option value="hornbach">HORNBACH</option><option value="obi">OBI</option></select><button type="button" class="btn secondary" id="bkFetchPrices">Preise vergleichen</button></div><div id="bkPriceStatus" class="subtle" style="margin-top:8px">Preisabfrage über API.SH. Der API-Schlüssel bleibt serverseitig in Vercel.</div><div id="bkPriceResults"></div></div>';
    form.appendChild(price);
    ['bkMode','bkWallLength','bkWallHeight','bkWallCount','bkDoorCount','bkDoorWidth','bkDoorHeight','bkWindowCount','bkWindowWidth','bkWindowHeight','bkCeilingLength','bkCeilingWidth','bkBoardLayers','bkStudSpacing','bkBoardWidth','bkBoardLength','bkBlockLength','bkBlockHeight'].forEach(id=>$(id).addEventListener('input',()=>{updateArea();window.calculate()}));
    $('bkFetchPrices').addEventListener('click',fetchPrices); updateArea(); window.calculate();
  }
  window.calculate=function(){
    if(!$('bkMode')) return originalCalculate();
    updateArea();
    const g=geometry(),area=g.area,layers=Math.max(1,num('layers',1)),waste=num('waste'),minutes=num('minutes'),hourly=num('hourly'),overhead=num('overhead'),margin=Math.min(90,num('margin'));
    const breakdown=selectedMaterials.filter(m=>m.enabled).map(m=>{
      const quantity=materialQuantity(m,g,area,waste),packSize=Math.max(.0001,Number(m.packSize)||1),packs=ceil(quantity/packSize),unitPrice=Math.max(0,Number(m.customPrice??m.price)||0);
      return {...m,quantity,packs,packSize,lineTotal:packs*unitPrice};
    });
    const mat=breakdown.reduce((s,m)=>s+m.lineTotal,0),hours=area*layers*minutes/60,labor=hours*hourly,base=mat+labor,total=base*(1+overhead/100),offer=total/(1-margin/100),profit=offer-total;
    $('quantity').textContent=breakdown.reduce((s,m)=>s+m.packs,0)+' Gebinde / Einheiten';$('matCost').textContent=money(mat);$('hours').textContent=fmt(hours)+' Std.';$('laborCost').textContent=money(labor);$('totalCost').textContent=money(total);$('offer').textContent=money(offer);$('profit').textContent=money(profit);
    const res=$('materialResult');if(res)res.innerHTML=breakdown.map(m=>'<div class="material-result-item"><b>'+esc(m.name)+'</b>'+fmt(m.quantity)+' '+esc(m.unit)+' · '+m.packs+' × '+fmt(m.packSize)+' '+esc(m.unit)+' = '+money(m.lineTotal)+(m.shopUrl?'<div><a href="'+esc(m.shopUrl)+'" target="_blank" rel="noopener">Shopartikel ↗</a></div>':'')+'</div>').join('');
    window.calcResult={area,layers,cons:num('consumption'),price:num('unitPrice'),waste,minutes,hourly,overhead,margin,quantity:breakdown.reduce((s,m)=>s+m.packs,0),mat,hours,labor,total,offer,profit,materialBreakdown:breakdown,geometry:g};
  };
  const oldRender=window.renderMaterialList;
  window.renderMaterialList=function(){
    oldRender();
    const g=geometry(),area=g.area,waste=num('waste');
    document.querySelectorAll('#materialList .material-row').forEach((row,i)=>{
      const m=selectedMaterials[i];if(!m)return;
      const q=materialQuantity(m,g,area,waste);
      const meta=row.querySelector('.material-meta');if(meta)meta.textContent='Bedarf nach Aufmaß: '+fmt(q)+' '+m.unit+' · Gebinde: '+fmt(Number(m.packSize)||1)+' '+m.unit;
      if(row.querySelector('[data-pack-size]'))return;
      const fields=row.querySelector('.material-fields');if(!fields)return;
      const div=document.createElement('div');div.innerHTML='<label>Gebindeinhalt ('+esc(m.unit)+')</label><input data-pack-size type="number" min=".001" step=".001" value="'+(Number(m.packSize)||1)+'">';
      fields.appendChild(div);div.querySelector('input').addEventListener('change',e=>{m.packSize=Math.max(.001,Number(e.target.value)||1);window.calculate()});
    });
  };
  function inferPackSize(product,unit){
    const text=(String(product.name||'')+' '+String(product.subtitle||'')).toLowerCase().replace(',','.');
    const patterns={kg:/([0-9]+(?:\.[0-9]+)?)\s*kg\b/,Liter:/([0-9]+(?:\.[0-9]+)?)\s*l(?:iter)?\b/,m:/([0-9]+(?:\.[0-9]+)?)\s*m(?:eter)?\b/,'m²':/([0-9]+(?:\.[0-9]+)?)\s*m(?:²|2)\b/,Stück:/([0-9]+)\s*(?:stück|stk|pcs|schrauben)\b/};
    const match=patterns[unit]?.exec(text);return match?Math.max(.0001,Number(match[1])||1):1;
  }
  async function fetchPrices(){
    const status=$('bkPriceStatus'),out=$('bkPriceResults'),btn=$('bkFetchPrices'),store=$('bkStore')?.value||'all';
    if(!['pro','business'].includes(window.bkSubscription?.plan)||!['active','trialing'].includes(window.bkSubscription?.status)){status.textContent='Live-Preisvergleich ist ab PRO verfügbar. Bitte Tarif upgraden.';return;}btn.disabled=true;status.textContent='Поиск предложений…';out.innerHTML='';
    try{
      const items=selectedMaterials.filter(m=>m.enabled).slice(0,8);
      const results=await Promise.all(items.map(async m=>{const session=(await window.supabaseClientForBilling?.())||null;const r=await fetch('/api/prices?store='+encodeURIComponent(store)+'&q='+encodeURIComponent(m.query||m.name),{headers:window.bkGetAuthHeaders?await window.bkGetAuthHeaders():{}});const data=await r.json();if(!r.ok)throw new Error(data.error||('HTTP '+r.status));return {material:m,data};}));
      let html='';
      for(const entry of results){const m=entry.material,offers=(entry.data.offers||[]).filter(p=>Number(p.price)>0).sort((a,b)=>a.price-b.price);if(!offers.length){html+='<div style="padding:8px 0;border-top:1px solid #e7ebf2;font-size:11px"><b>'+esc(m.name)+'</b>: '+esc((entry.data.errors||[]).map(e=>e.store+': '+e.message).join('; ')||'Нет совпадений')+'</div>';continue;}
        html+='<div style="padding:10px 0;border-top:1px solid #e7ebf2;font-size:11px"><b>'+esc(m.name)+'</b>';
        for(const p of offers){const pack=inferPackSize(p,m.unit);html+='<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:7px 0;border-top:1px dashed #edf0f5"><div><b>'+esc(p.store)+'</b> · '+esc(p.name)+'<br><b>'+money(p.price)+'</b> / '+esc(p.unit||'Packung')+'<br><a href="'+esc(p.url||'#')+'" target="_blank" rel="noopener">Artikel öffnen ↗</a></div><button type="button" class="btn secondary" data-material="'+esc(m.id)+'" data-price="'+Number(p.price)+'" data-pack="'+pack+'" data-url="'+esc(p.url||'')+'" style="padding:7px 9px">Preis übernehmen</button></div>';}
        html+='</div>';}
      out.innerHTML=html||'Keine aktivierten Materialien.';
      out.querySelectorAll('[data-material]').forEach(b=>b.addEventListener('click',()=>{const m=selectedMaterials.find(x=>x.id===b.dataset.material);if(!m)return;m.customPrice=Number(b.dataset.price);m.packSize=Number(b.dataset.pack)||1;m.shopUrl=b.dataset.url;window.renderMaterialList();window.calculate();status.textContent='Preis übernommen. Preis bezieht sich auf den gefundenen Artikel; Gebindegröße bitte prüfen.';}));
      status.textContent='Vergleich abgeschlossen. Preise sind Momentaufnahmen; Versand, PLZ-Verfügbarkeit und Abholung können abweichen.';
    }catch(e){status.textContent='Preisvergleich не выполнен: '+e.message+'. Ручные цены доступны.';}finally{btn.disabled=false;}
  }
  const oldSave=window.saveCalc;
  window.saveCalc=async function(){if(window.calcResult?.geometry?.mode!=='manual'){const g=window.calcResult.geometry;$('notes').value=[$('notes').value,'AUFMASS v1.1: '+JSON.stringify(g)].filter(Boolean).join(' | ')}return oldSave()};
  window.addEventListener('load',addUI);if(document.readyState!=='loading')addUI();
})();

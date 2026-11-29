const {calculate,validate,CONFIG}=require("./calc");
const base={area:50,layers:2,minutes:12,hourly:42,overhead:10,siteCostsPercent:0,margin:20,waste:10,region:"Bayern",regionFactor:CONFIG.region.Bayern,tradeLabel:"Malerarbeiten",materials:[{id:"farbe",name:"Innenfarbe",unit:"Liter",factor:.15,customPrice:2.8,enabled:true}]};
describe("BauKlar calculation engine",()=>{test("typical painting job returns range",()=>{const r=calculate(base);expect(r.valid).toBe(true);expect(r.min).toBeLessThan(r.offer);expect(r.max).toBeGreaterThan(r.offer);expect(r.materials[0].quantity).toBe(8.25)});test("empty material list works",()=>expect(calculate({...base,materials:[]}).materialCost).toBe(0));test("rejects zero area",()=>expect(validate({...base,area:0}).length).toBeGreaterThan(0));test("rejects negative area",()=>expect(validate({...base,area:-1}).length).toBeGreaterThan(0));test("rejects area above 10000",()=>expect(validate({...base,area:10001}).length).toBeGreaterThan(0));test("rejects margin at 90%",()=>expect(validate({...base,margin:90}).length).toBeGreaterThan(0));test("rejects negative material price",()=>expect(validate({...base,materials:[{...base.materials[0],customPrice:-1}]}).length).toBeGreaterThan(0));test("regional factor changes estimate",()=>expect(calculate({...base,regionFactor:1.2}).offer).toBeGreaterThan(calculate({...base,regionFactor:1}).offer));test("returns breakdown and assumptions",()=>{const r=calculate(base);expect(r.breakdown).toHaveLength(4);expect(r.assumptions.length).toBeGreaterThan(4)});test("adds project ancillary costs separately",()=>{const r=calculate({...base,siteCostsPercent:5});expect(r.siteCosts).toBeGreaterThan(0);expect(r.breakdown.find(x=>x.key==="siteCosts").value).toBe(r.siteCosts)});test("accepts upper valid area",()=>expect(calculate({...base,area:9999}).valid).toBe(true))});

test("realistic example fixtures cover all four trades",()=>{
  const examples=[
    {tradeLabel:"Malerarbeiten",area:72,layers:2,minutes:12,hourly:42,materials:[{id:"paint",name:"Innenfarbe",unit:"Liter",factor:.15,customPrice:2.8,enabled:true}]},
    {tradeLabel:"Trockenbau",area:36,layers:1,minutes:35,hourly:45,materials:[{id:"board",name:"Gipskartonplatte",unit:"Platte",factor:1.05,customPrice:8.99,enabled:true},{id:"cw",name:"CW-Profil",unit:"Stück",factor:.70,customPrice:4.29,enabled:true}]},
    {tradeLabel:"Spachtelarbeiten",area:90,layers:2,minutes:18,hourly:42,materials:[{id:"filler",name:"Flächenspachtel",unit:"kg",factor:1,customPrice:1.25,enabled:true}]},
    {tradeLabel:"Bodenverlegung",area:42,layers:1,minutes:25,hourly:45,materials:[{id:"vinyl",name:"Vinylboden",unit:"m²",factor:1.08,customPrice:22,enabled:true},{id:"underlay",name:"Trittschalldämmung",unit:"m²",factor:1.05,customPrice:2.5,enabled:true}]}
  ];
  for(const example of examples){
    const input={...base,...example,overhead:10,siteCostsPercent:5,margin:20,waste:8,region:"Bayern",regionFactor:CONFIG.region.Bayern};
    const result=calculate(input);
    expect(result.valid).toBe(true);
    expect(result.materials.length).toBeGreaterThan(0);
    expect(result.materialCost).toBeGreaterThan(0);
    expect(result.laborHours).toBeGreaterThan(0);
    expect(result.offer).toBeGreaterThan(result.costTotal);
    expect(result.breakdown.reduce((sum,row)=>sum+row.value,0)).toBeCloseTo(result.costTotal,2);
  }
});
test("masonry material systems calculate brick and mortar independently",()=>{
  const masonry={...base,area:25,tradeLabel:"Trockenbau",materials:[
    {id:"brick",name:"Hochlochziegel",unit:"Stück",factor:16,customPrice:1.45,enabled:true},
    {id:"mortar",name:"Mauermörtel",unit:"kg",factor:35,customPrice:.34,enabled:true}
  ]};
  const result=calculate(masonry);
  expect(result.valid).toBe(true);
  expect(result.materials.find(m=>m.id==="brick").quantity).toBe(440);
  expect(result.materials.find(m=>m.id==="mortar").quantity).toBe(962.5);
});


describe("packaging and procurement quantities",()=>{
  test("rounds material quantities up to full packages and prices purchased quantity",()=>{
    const r=calculate({...base,area:10,waste:0,materials:[{id:"filler",name:"Flächenspachtel",unit:"kg",factor:1.2,customPrice:1.5,packSize:20,packUnit:"Sack",packName:"20-kg-Sack",enabled:true}]});
    expect(r.valid).toBe(true);
    expect(r.materials[0].quantity).toBe(12);
    expect(r.materials[0].purchaseQuantity).toBe(1);
    expect(r.materials[0].purchasedQuantity).toBe(20);
    expect(r.materials[0].lineTotal).toBeCloseTo(32.58,2);
  });
  test("does not add an extra package when requirement is an exact multiple",()=>{
    const r=calculate({...base,area:20,waste:0,materials:[{id:"paint",name:"Farbe",unit:"Liter",factor:1,customPrice:2,packSize:10,packUnit:"Eimer",enabled:true}]});
    expect(r.materials[0].purchaseQuantity).toBe(2);
    expect(r.materials[0].purchasedQuantity).toBe(20);
    expect(r.materials[0].lineTotal).toBeCloseTo(43.44,2);
  });
  test("keeps per-unit purchasing for materials without package metadata",()=>{
    const r=calculate({...base,area:2,waste:0,materials:[{id:"tape",name:"Band",unit:"m",factor:3,customPrice:1,enabled:true}]});
    expect(r.materials[0].purchaseQuantity).toBe(6);
    expect(r.materials[0].purchasedQuantity).toBe(6);
    expect(r.materials[0].lineTotal).toBeCloseTo(6.516,3);
  });
});

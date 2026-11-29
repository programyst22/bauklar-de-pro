const test=require("node:test");
const assert=require("node:assert/strict");
const config=require("../baukosten-config.js");
const engine=require("../calc.js");
// Regression coverage for range, breakdown, optional extras, regional factors and invalid input.
const base={type:"einfamilienhaus",area:150,quality:"mittel",region:"standard",basement:false,garage:false};
test("typical house returns ordered uncertainty range and complete breakdown",()=>{const r=engine.calculate(base,config);assert.ok(r.min<r.mid&&r.mid<r.max);assert.equal(Object.keys(r.breakdown).length,7);assert.equal(Object.keys(r.ancillary).length,4);assert.ok(r.ancillaryCost>0);});
test("basement and garage increase estimate",()=>{const a=engine.calculate(base,config),b=engine.calculate({...base,basement:true,garage:true},config);assert.ok(b.mid>a.mid);});
test("regional and quality factors affect estimate",()=>{const a=engine.calculate(base,config),b=engine.calculate({...base,region:"bayern",quality:"gehoben"},config);assert.ok(b.mid>a.mid);});
test("rejects zero, negative and excessive areas",()=>{for(const area of [0,-5,1001,NaN])assert.throws(()=>engine.calculate({...base,area},config),/Wohnfläche/);});
test("rejects unknown enum values",()=>{assert.throws(()=>engine.calculate({...base,type:"unknown"},config),/Hausart/);});
test("no NaN or Infinity in result",()=>{const r=engine.calculate(base,config);assert.ok(JSON.stringify(r).indexOf("null")===-1);});

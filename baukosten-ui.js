(()=>{"use strict";
const $=id=>document.getElementById(id),cfg=window.BAUKLAR_COST_CONFIG,engine=window.BauKlarCostEngine;
const euro=n=>new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
let lastMid=0;
function animateTotal(target){const start=lastMid,delta=target-start,duration=260,t0=performance.now();function tick(now){const p=Math.min(1,(now-t0)/duration),e=1-Math.pow(1-p,3);$("houseMid").textContent=euro(start+delta*e);if(p<1)requestAnimationFrame(tick);else lastMid=target;}requestAnimationFrame(tick);}
const fmt=n=>new Intl.NumberFormat("de-DE",{maximumFractionDigits:0}).format(n);
const colors=["#b97936","#7d8794","#9dabb8","#d2a16a","#536b7d","#b8a18a","#66756d"];
function input(){return {type:$("hcType").value,region:$("hcRegion").value,area:Number($("hcArea").value),quality:$("hcQuality").value,basement:$("hcBasement").checked,garage:$("hcGarage").checked};}
function render(){
 if(!$("hcArea"))return;
 const v=input();$("hcAreaLabel").textContent=fmt(v.area)+" m²";$("hcAreaRange").value=Math.min(500,Math.max(20,v.area));
 try{
 const r=engine.calculate(v,cfg);window.bkHouseResult=r;window.bkHouseInput=v;
 $("houseMid").textContent=euro(r.mid);animateTotal(r.mid);$("houseRange").textContent=euro(r.min)+" – "+euro(r.max)+" · ориентир ±"+(cfg.spread*100)+"%";
 $("hcBuildTotal").textContent=euro(r.buildingCost);$("hcAncTotal").textContent=euro(r.ancillaryCost);
 $("hcBreakdown").innerHTML=Object.entries(r.breakdown).map(([k,x],i)=>'<div class="house-row"><span>'+x.label+'</span><b>'+euro(x.amount)+'</b></div>').join("");
 $("hcBar").innerHTML=Object.entries(r.breakdown).map(([k,x],i)=>'<span title="'+x.label+': '+euro(x.amount)+'" style="width:'+(x.share*100)+'%;background:'+colors[i]+'"></span>').join("");
 $("hcAncillary").innerHTML=Object.entries(r.ancillary).map(([k,x])=>'<div class="house-row"><span>'+x.label+' ('+(x.rate*100).toLocaleString("de-DE")+'%)</span><b>'+euro(x.amount)+'</b></div>').join("");
 $("hcAssumptions").innerHTML=r.assumptions.map(x=>"<li>"+x+"</li>").join("");
 $("hcSource").textContent="Модель "+r.meta.version+". "+r.meta.regionSource+". Индекс Destatis для жилых зданий: "+cfg.destatis.index+" (2021=100), "+cfg.destatis.quarter+"; это общегерманский индекс, не региональный коэффициент. "+r.meta.disclaimer;
 }catch(e){$("houseMid").textContent="Проверьте параметры";$("houseRange").textContent=e.message;$("hcBreakdown").innerHTML="";$("hcBar").innerHTML="";}
}
function params(){const v=input();return new URLSearchParams({tool:"hausbau",...Object.fromEntries(Object.entries(v).map(([k,x])=>[k,String(x)]))});}
window.shareHouseCost=async()=>{render();const url=location.origin+location.pathname+"?"+params().toString()+"#view-housecost";try{await navigator.clipboard.writeText(url);window.toast?.("Ссылка на расчёт скопирована");}catch(e){prompt("Скопируйте ссылку на расчёт:",url);}};
window.printHouseCost=()=>{render();window.print();};
window.saveHouseCost=async()=>{render();if(!window.bkUser){window.toast?.("Войдите в аккаунт, чтобы сохранить расчёт");return;}if(!["active","trialing"].includes(window.bkSubscription?.status)){window.toast?.("Для сохранения нужен активный тариф");return;}const r=window.bkHouseResult,v=window.bkHouseInput;const {error}=await window.bkSupabase.from("calculations").insert({user_id:window.bkUser.id,trade:"hausbau",area_m2:v.area,materials:{type:v.type,quality:v.quality,region:v.region,breakdown:r.breakdown,ancillary:r.ancillary,assumptions:r.assumptions},cost_total:r.mid,offer_price:r.max,estimated_profit:0,notes:"Hausbau-Schätzung: "+JSON.stringify({input:v,min:r.min,max:r.max,mid:r.mid})});if(error)window.toast?.("Не удалось сохранить: "+error.message);else window.toast?.("Смета сохранена в истории");};
function init(){
 if(!$("hcArea"))return;
 const q=new URLSearchParams(location.search);if(q.get("tool")==="hausbau"){for(const [key,id] of [["type","hcType"],["region","hcRegion"],["area","hcArea"],["quality","hcQuality"]])if(q.has(key))$(id).value=q.get(key);$("hcBasement").checked=q.get("basement")==="true";$("hcGarage").checked=q.get("garage")==="true";if(window.go)go("housecost");}
 ["hcType","hcRegion","hcArea","hcQuality","hcBasement","hcGarage"].forEach(id=>$(id).addEventListener("input",()=>{if(id==="hcArea")$("hcAreaRange").value=Math.min(500,Math.max(20,Number($("hcArea").value)||20));render();}));
 $("hcAreaRange").addEventListener("input",()=>{$("hcArea").value=$("hcAreaRange").value;render();});
 render();
}
window.addEventListener("load",init);if(document.readyState!=="loading")init();
})();
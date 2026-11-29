(()=>{"use strict";
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
function parseMoney(s){const v=String(s||"").replace(/[^0-9,.-]/g,"").replace(/\./g,"").replace(",",".");return Number(v)||0;}
function animate(el,target){const from=parseMoney(el.textContent),delta=target-from,start=performance.now(),duration=240;function frame(now){const p=Math.min(1,(now-start)/duration),e=1-Math.pow(1-p,3);el.textContent=money(from+delta*e);if(p<1)requestAnimationFrame(frame);}requestAnimationFrame(frame);}
function init(){
 const area=$("area"),range=$("areaRange");
 if(area&&range){const sync=()=>{const n=Math.max(1,Number(area.value)||1);range.max=String(Math.max(500,n));range.value=String(Math.min(n,Number(range.max)));};range.addEventListener("input",()=>{area.value=range.value;window.calculate?.();});area.addEventListener("input",sync);sync();}
 const base=window.calculate;if(typeof base==="function"&&!window.bkCalculateWrapped){window.bkCalculateWrapped=true;window.calculate=function(){const old=$("offer")?.textContent;const out=base.apply(this,arguments);const el=$("offer");if(el){const value=parseMoney(el.textContent);if(old&&old!==el.textContent)animate(el,value);const band=$("offerRange");if(band)band.textContent=money(value*.88)+" – "+money(value*1.12)+" · ориентировочный диапазон ±12%";}return out;};window.calculate();}
}
window.addEventListener("load",init);if(document.readyState!=="loading")init();
})();
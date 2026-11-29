/* Pure construction-cost estimation engine. No DOM, storage, network or UI dependencies. */
(function(root){
  "use strict";
  const round=n=>Math.round((n+Number.EPSILON)*100)/100;
  const labels={fundament:"Fundament",waende:"Wände und Rohbau",dach:"Dach",fenster:"Fenster und Außentüren",technik:"Haustechnik",innenausbau:"Innenausbau",aussenanlagen:"Außenanlagen",architekt:"Architekt und Planung",behoerden:"Genehmigungen und Behörden",geologie:"Baugrundgutachten und Geologie",anschluesse:"Hausanschlüsse und Erschließung"};
  function validate(input,config){
    const errors=[];
    if(!input||typeof input!=="object")return ["Bitte Projektdaten eingeben."];
    const area=Number(input.area);
    if(!Number.isFinite(area)||area<20||area>1000)errors.push("Wohnfläche muss zwischen 20 und 1.000 m² liegen.");
    if(!config.rates[input.type])errors.push("Bitte eine gültige Hausart auswählen.");
    if(!config.quality[input.quality])errors.push("Bitte eine Ausstattungsqualität auswählen.");
    if(!config.region[input.region])errors.push("Bitte eine Region auswählen.");
    return errors;
  }
  function calculate(input,config){
    const errors=validate(input,config);
    if(errors.length)throw Object.assign(new Error(errors.join(" ")),{validationErrors:errors});
    const area=Number(input.area),base=area*config.rates[input.type]*config.quality[input.quality]*config.region[input.region].factor;
    const extras=(input.basement?config.extras.keller:0)+(input.garage?config.extras.garage:0);
    const building=base+extras;
    const breakdown={};
    for(const [key,share] of Object.entries(config.breakdown))breakdown[key]={label:labels[key],share,amount:round(building*share)};
    const ancillary={};
    let ancillaryRate=0,ancillaryTotal=0;
    for(const [key,rate] of Object.entries(config.nebenkosten)){const amount=round(building*rate);ancillary[key]={label:labels[key],rate,amount};ancillaryRate+=rate;ancillaryTotal+=amount;}
    const total=round(building+ancillaryTotal),low=round(total*(1-config.spread)),high=round(total*(1+config.spread));
    const assumptions=[
      "Wohnfläche: "+area.toLocaleString("de-DE")+" m²",
      "Haustyp: "+input.type,
      "Ausstattung: "+input.quality,
      "Region: "+config.region[input.region].label+" (Faktor "+config.region[input.region].factor.toFixed(2)+")",
      input.basement?"Mit Keller":"Ohne Keller",
      input.garage?"Mit Garage":"Ohne Garage",
      "Baunebenkosten: "+(ancillaryRate*100).toLocaleString("de-DE")+" % des modellierten Baukostenansatzes",
      "Unsicherheitsband: ±"+(config.spread*100).toLocaleString("de-DE")+" %"
    ];
    return {min:low,max:high,mid:total,buildingCost:round(building),ancillaryCost:round(ancillaryTotal),breakdown,ancillary,assumptions,meta:{version:config.version,spread:config.spread,regionSource:config.region[input.region].source,disclaimer:"Orientierende Modellrechnung, kein verbindliches Angebot. Werte und regionale Faktoren müssen anhand aktueller Baupreise, Leistungsbeschreibung und Grundstücksdaten validiert werden."}};
  }
  root.BauKlarCostEngine={calculate,validate};
  if(typeof module!=="undefined"&&module.exports)module.exports={calculate,validate};
})(typeof window!=="undefined"?window:globalThis);

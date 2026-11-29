/* BauKlar DE PRO — editable planning assumptions. Not an official price index. */
(function(root){
  const CONFIG={
    version:"2026-Q4-draft",
    destatis:{index:141.7,baseYear:2021,quarter:"Q3 2026",referenceIndexQ4_2024:130.8,source:"https://www.destatis.de/DE/Themen/Wirtschaft/Konjunkturindikatoren/Preise/bpr110.html"},
    currency:"EUR",
    spread:0.12,
    rates:{einfamilienhaus:2200,reihenhaus:1950,doppelhaus:2050},
    quality:{einfach:0.85,mittel:1.0,gehoben:1.3,luxus:1.7},
    region:{
      standard:{label:"Deutschland – Basiswert",factor:1.0,source:"Neutraler Startwert"},
      bayern:{label:"Bayern",factor:1.18,source:"Vorläufiger Beispielwert – nicht amtlich verifiziert"},
      sachsen:{label:"Sachsen",factor:0.92,source:"Vorläufiger Beispielwert – nicht amtlich verifiziert"},
      berlin:{label:"Berlin",factor:1.0,source:"Noch nicht regional kalibriert"},brandenburg:{label:"Brandenburg",factor:1.0,source:"Noch nicht regional kalibriert"},bremen:{label:"Bremen",factor:1.0,source:"Noch nicht regional kalibriert"},hamburg:{label:"Hamburg",factor:1.0,source:"Noch nicht regional kalibriert"},hessen:{label:"Hessen",factor:1.0,source:"Noch nicht regional kalibriert"},mecklenburg_vorpommern:{label:"Mecklenburg-Vorpommern",factor:1.0,source:"Noch nicht regional kalibriert"},niedersachsen:{label:"Niedersachsen",factor:1.0,source:"Noch nicht regional kalibriert"},nordrhein_westfalen:{label:"Nordrhein-Westfalen",factor:1.0,source:"Noch nicht regional kalibriert"},rheinland_pfalz:{label:"Rheinland-Pfalz",factor:1.0,source:"Noch nicht regional kalibriert"},saarland:{label:"Saarland",factor:1.0,source:"Noch nicht regional kalibriert"},sachsen_anhalt:{label:"Sachsen-Anhalt",factor:1.0,source:"Noch nicht regional kalibriert"},schleswig_holstein:{label:"Schleswig-Holstein",factor:1.0,source:"Noch nicht regional kalibriert"},thueringen:{label:"Thüringen",factor:1.0,source:"Noch nicht regional kalibriert"},baden_wuerttemberg:{label:"Baden-Württemberg",factor:1.0,source:"Noch nicht regional kalibriert"}
    },
    extras:{keller:45000,garage:25000},
    breakdown:{fundament:0.10,waende:0.20,dach:0.12,fenster:0.08,technik:0.15,innenausbau:0.25,aussenanlagen:0.10},
    nebenkosten:{architekt:0.12,behoerden:0.02,geologie:0.01,anschluesse:0.03}
  };
  root.BAUKLAR_COST_CONFIG=Object.freeze(CONFIG);
  if(typeof module!=="undefined"&&module.exports)module.exports=CONFIG;
})(typeof window!=="undefined"?window:globalThis);

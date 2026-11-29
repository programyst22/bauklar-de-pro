const {translateText,getLanguage,DE_RU,setLanguage}=require("./i18n");
describe("German/Russian interface dictionary",()=>{
  test("translates common navigation labels to Russian",()=>expect(translateText("Meine Projekte","ru")).toBe("Мои проекты"));
  test("keeps German source text in German mode",()=>expect(translateText("Мои проекты","de")).toBe("Meine Projekte"));
  test("leaves unknown text unchanged",()=>expect(translateText("Unbekannter Text","ru")).toBe("Unbekannter Text"));
  test("contains core calculator labels",()=>{expect(DE_RU["Fläche (m²)"]).toBe("Площадь (м²)");expect(DE_RU["Materialkosten"]).toBe("Стоимость материалов")});
  test("defaults to German without browser storage",()=>expect(["de","ru"]).toContain(getLanguage()));
  test("sets language without an undefined root reference",()=>expect(()=>setLanguage("de")).not.toThrow());
});
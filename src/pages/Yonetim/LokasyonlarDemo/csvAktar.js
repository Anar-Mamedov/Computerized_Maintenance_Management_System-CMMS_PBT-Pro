import { SAYI_KOLONLARI } from "./kolonlar";

const hucre = (deger) => `"${String(deger).replaceAll('"', '""')}"`;

/** Lokasyonları, Excel'in Türkçe karakterleri doğru açması için BOM'lu ve noktalı virgüllü CSV olarak indirir. */
export function lokasyonlariIndir({ lokasyonlar, tumLokasyonlar, adetler, basliklar }) {
  const adlar = new Map(tumLokasyonlar.map(({ id, ad }) => [id, ad]));
  const satirlar = lokasyonlar.map(({ id, ad, ustId }) => [ad, adlar.get(ustId) ?? "", ...SAYI_KOLONLARI.map((kolon) => adetler.get(id)[kolon])]);
  const icerik = [basliklar, ...satirlar].map((satir) => satir.map(hucre).join(";")).join("\r\n");

  const adres = URL.createObjectURL(new Blob([`\uFEFF${icerik}`], { type: "text/csv;charset=utf-8" }));
  const baglanti = document.createElement("a");
  baglanti.href = adres;
  baglanti.download = "lokasyonlar.csv";
  baglanti.click();
  URL.revokeObjectURL(adres);
}

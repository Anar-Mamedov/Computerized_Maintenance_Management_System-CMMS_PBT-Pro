// Panel verisinin CSV, detay penceresinin Excel olarak indirilmesi ve ikisinin yazdirilmasi.

import * as XLSX from "xlsx";

const csvHucresi = (deger) => {
  const metin = deger === null || deger === undefined ? "" : String(deger);
  return /[";\n]/.test(metin) ? `"${metin.replace(/"/g, '""')}"` : metin;
};

const htmlKacis = (deger) =>
  String(deger ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Basliklar ve satirlar (bicimlendirilmis metinler) noktali virgulle ayrilmis, Excel'in Turkce karakterleri tanidigi CSV olarak indirilir.
 * `ustBilgiler` verilirse (rapor adi, lokasyon, donem) tablonun ustune birer satir olarak yazilir.
 */
export const csvIndir = (dosyaAdi, basliklar, satirlar, ustBilgiler = []) => {
  const ust = ustBilgiler.length ? [...ustBilgiler.map((bilgi) => [bilgi]), []] : [];
  const icerik = [...ust, basliklar, ...satirlar].map((satir) => satir.map(csvHucresi).join(";")).join("\r\n");
  const blob = new Blob([`\ufeff${icerik}`], { type: "text/csv;charset=utf-8" });
  const baglanti = document.createElement("a");
  baglanti.href = URL.createObjectURL(blob);
  baglanti.download = `${dosyaAdi}.csv`;
  baglanti.click();
  URL.revokeObjectURL(baglanti.href);
};

const EN_DAR_SUTUN = 12;
const EN_GENIS_SUTUN = 60;

/** Sutun genisligi (karakter): basligin ve bicimlenmis hucrelerin en uzunu, okunur sinirlar icinde. */
const sutunGenisligi = (baslik, hucreler) => {
  const metin = (hucre) => (typeof hucre === "string" ? hucre : XLSX.utils.format_cell(hucre));
  const enUzun = hucreler.reduce((uzunluk, hucre) => Math.max(uzunluk, metin(hucre).length), String(baslik).length);
  return { wch: Math.min(Math.max(enUzun + 2, EN_DAR_SUTUN), EN_GENIS_SUTUN) };
};

/**
 * Tabloyu "Sheet1" sayfasina yazip .xlsx olarak indirir. `satirlar` metin, `excelHucreleri.js` hucresi ya da (bos hucre icin)
 * null tasir. `ustBilgiler` (rapor adi, lokasyon, donem) tablonun ustune birer satir olarak yazilir.
 */
export const excelIndir = (dosyaAdi, basliklar, satirlar, ustBilgiler = []) => {
  const ust = ustBilgiler.length ? [...ustBilgiler.map((bilgi) => [bilgi]), []] : [];
  const sayfa = XLSX.utils.aoa_to_sheet([...ust, basliklar, ...satirlar]);
  sayfa["!cols"] = basliklar.map((baslik, sira) =>
    sutunGenisligi(
      baslik,
      satirlar.map((satir) => satir[sira])
    )
  );
  const kitap = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(kitap, sayfa, "Sheet1");
  XLSX.writeFile(kitap, `${dosyaAdi}.xlsx`);
};

/** Bos yazdirma penceresi acar; tarayici engellerse null doner. */
export const yazdirmaPenceresiAc = () => window.open("", "_blank", "width=1200,height=900");

/**
 * Panel verisini baslik bilgileriyle birlikte yeni pencerede tablo olarak acip yazdirir.
 * `bilgiler` baslik altindaki satirlardir (lokasyon, donem, rapor tarihi); `altNot` tablonun altina yazilir.
 * Acilir pencere engelliyse false doner. Veri istekle gelecekse pencere, tarayici engellemesin diye tiklama aninda
 * `yazdirmaPenceresiAc` ile acilip `pencere` olarak verilir.
 */
export const yazdir = (baslik, bilgiler, basliklar, satirlar, altNot = "", pencere = yazdirmaPenceresiAc()) => {
  if (!pencere) return false;

  const thead = basliklar.map((item) => `<th>${htmlKacis(item)}</th>`).join("");
  const tbody = satirlar.map((satir) => `<tr>${satir.map((hucre) => `<td>${htmlKacis(hucre)}</td>`).join("")}</tr>`).join("");
  pencere.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${htmlKacis(baslik)}</title>
    <style>@page{size:A4 landscape;margin:12mm} body{margin:0;padding:20px;font-family:Arial,sans-serif;font-size:12px;color:#243243}
    h1{font-size:18px;margin:0 0 6px} p{font-size:11px;color:#677584;margin:3px 0} header{margin-bottom:20px;border-bottom:1px solid #dce1e6;padding-bottom:12px}
    table{width:100%;border-collapse:collapse} th,td{border:1px solid #dce1e6;padding:6px 8px;text-align:left} th{background:#eff3f6} tr{break-inside:avoid}</style>
    </head><body><header><h1>${htmlKacis(baslik)}</h1>${bilgiler.map((bilgi) => `<p>${htmlKacis(bilgi)}</p>`).join("")}</header>
    <table><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>${altNot ? `<p style="margin-top:12px">${htmlKacis(altNot)}</p>` : ""}</body></html>`);
  pencere.document.close();
  pencere.focus();
  pencere.print();
  return true;
};

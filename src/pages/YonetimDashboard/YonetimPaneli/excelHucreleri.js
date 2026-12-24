import dayjs from "dayjs";

/*
 * Excel'e yazilan SheetJS hucreleri ({ t, v, z }): deger ham sayidir (toplanip siralanabilir), ekrandaki gorunum hucre biciminden
 * gelir. Binlik ve ondalik ayiraclari ile tarih bicimi, dosyayi acan bilgisayarin bolge ayarina gore gorunur.
 */

const TARIH_BICIMI = "m/d/yy";
/** Excel tarihleri 30.12.1899'dan bu yana gecen gun sayisidir; 01.01.1970'in numarasi 25569'dur. */
const EXCEL_1970 = 25569;
const GUN_MS = 24 * 60 * 60 * 1000;

const hucre = (deger, bicim, birim) => ({ t: "n", v: Number(deger || 0), z: birim ? `${bicim} "${birim}"` : bicim });

/** Her zaman `ondalik` basamakla: 9 -> "9,00". `birim` (para birimi, saat, gun) sayinin sonuna yazilir. */
export const sabitOndalikHucresi = (deger, ondalik, birim = "") => hucre(deger, ondalik ? `#,##0.${"0".repeat(ondalik)}` : "#,##0", birim);

/** Tam sayilar ondaliksiz, digerleri `ondalik` basamakla: 9 -> "9", 8.5 -> "8,50". */
export const sayiHucresi = (deger, ondalik = 0, birim = "") => sabitOndalikHucresi(deger, Number.isInteger(Number(Number(deger || 0).toFixed(ondalik))) ? 0 : ondalik, birim);

/** API yuzdeyi 45.2 olarak gonderir; Excel'de 0,452 degeriyle "45,2%" gorunur. */
export const yuzdeHucresi = (deger) => hucre(Number(deger || 0) / 100, "0.0%");

/** Isaretli yuzde degisimi: "+20,6%", "-8,0%". */
export const isaretliYuzdeHucresi = (deger) => hucre(Number(deger || 0) / 100, "+0.0%;-0.0%;0.0%");

export const tarihHucresi = (deger) => {
  const tarih = dayjs(deger);
  return hucre(Date.UTC(tarih.year(), tarih.month(), tarih.date()) / GUN_MS + EXCEL_1970, TARIH_BICIMI);
};

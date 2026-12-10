import { formatNumberWithSeparators } from "../../../utils/numberLocale";
import { paraBirimiEkle } from "../../../utils/paraBirimi";

/** Sayiyi en fazla `ondalik` basamakla, sondaki sifirlari atarak bicimler: 59.25 -> "59,25", 6 -> "6". */
export const sayi = (deger, dil, ondalik = 0) => formatNumberWithSeparators(String(Number(Number(deger || 0).toFixed(ondalik))), dil);

/** Sayiyi her zaman `ondalik` basamakla bicimler: 100 -> "100,0". */
export const sabitOndalik = (deger, dil, ondalik) => formatNumberWithSeparators(Number(deger || 0).toFixed(ondalik), dil);

/** Tutar: tam sayiya yuvarlanir, sonuna ayarlardaki para birimi sembolu eklenir: "41.770.330 $". */
export const tutar = (deger, dil, sembol) => paraBirimiEkle(sayi(deger, dil), sembol);

/** Yuzde: "%45,2". */
export const yuzde = (deger, dil, ondalik = 1) => `%${sabitOndalik(deger, dil, ondalik)}`;

/** Isaretli yuzde degisimi: "+%20,6", "-%8,0". */
export const isaretliYuzde = (deger, dil) => `${deger > 0 ? "+" : deger < 0 ? "-" : ""}%${sabitOndalik(Math.abs(deger), dil, 1)}`;

/** Isaretli ondalik: "+7,2". */
export const isaretliSayi = (deger, dil) => `${deger > 0 ? "+" : deger < 0 ? "-" : ""}${sabitOndalik(Math.abs(deger), dil, 1)}`;

const KISALTMALAR = [
  { esik: 1e6, bolen: 1e6, anahtar: "yonetimPaneli.kisaltma.milyon" },
  { esik: 1e3, bolen: 1e3, anahtar: "yonetimPaneli.kisaltma.bin" },
];

/** Grafik ekseni icin kisa tutar: 2500000 -> "2,5 Mn $". */
export const kisaTutar = (deger, dil, sembol, t) => {
  const sayisal = Number(deger || 0);
  const kisaltma = KISALTMALAR.find(({ esik }) => Math.abs(sayisal) >= esik);
  if (!kisaltma) return paraBirimiEkle(sayi(sayisal, dil), sembol);
  return paraBirimiEkle(`${sabitOndalik(sayisal / kisaltma.bolen, dil, 1)}\u00a0${t(kisaltma.anahtar)}`, sembol);
};

/** Degisim yonu: +-0,05 arasi notr kabul edilir. */
export const degisimYonu = (deger) => {
  if (deger === null || deger === undefined) return null;
  if (deger > 0.05) return "artis";
  if (deger < -0.05) return "azalis";
  return "notr";
};

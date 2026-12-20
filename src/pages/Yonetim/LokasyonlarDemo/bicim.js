import dayjs from "dayjs";
import { formatNumberWithSeparators } from "../../../utils/numberLocale";

/** Sayıyı en fazla `ondalik` basamakla, sondaki sıfırları atarak biçimler: 174269.4 -> "174.269,4". */
export const sayi = (deger, dil, ondalik = 0) => formatNumberWithSeparators(String(Number(deger.toFixed(ondalik))), dil);

/** Yüzde: 71.66 -> "%71,7". */
export const yuzde = (deger, dil) => `%${formatNumberWithSeparators(deger.toFixed(1), dil)}`;

export const litre = (deger, dil) => `${sayi(deger, dil, 1)} Lt`;

export const tutar = (deger, dil) => `${sayi(deger, dil)} ₺`;

/** KPI kartındaki kısa tutar: 18125000 -> "18,13 Mn ₺". */
export const kisaTutar = (deger, dil) => (deger >= 1e6 ? `${formatNumberWithSeparators((deger / 1e6).toFixed(2), dil)} Mn ₺` : tutar(deger, dil));

export const dosyaBoyutu = (kb, dil) => (kb >= 1024 ? `${sayi(kb / 1024, dil, 1)} MB` : `${sayi(kb, dil)} KB`);

export const tarih = (deger) => dayjs(deger).format("DD.MM.YYYY");

export const tarihSaat = (deger) => dayjs(deger).format("DD.MM.YYYY HH:mm");

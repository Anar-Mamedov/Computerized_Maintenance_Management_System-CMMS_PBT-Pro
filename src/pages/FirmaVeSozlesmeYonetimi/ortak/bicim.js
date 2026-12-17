import dayjs from "dayjs";
import localizedFormat from "dayjs/plugin/localizedFormat";
import "dayjs/locale/tr";
import "dayjs/locale/en";
import "dayjs/locale/ru";
import "dayjs/locale/az";
import { formatNumberWithSeparators } from "../../../utils/numberLocale";

dayjs.extend(localizedFormat);

/** Boş değerler tasarımdaki gibi "—" gösterilir. Backend boş kod alanlarında "-" döndürür. */
export const bos = (deger) => (deger === null || deger === undefined || deger === "" || deger === "-" ? "—" : deger);

/** API tarihini ("2026-08-18T00:00:00") kullanıcının dilindeki kısa tarihe çevirir. */
export const tarihMetni = (deger, dil) => {
  if (!deger) return "—";
  const tarih = dayjs(deger);
  return tarih.isValid() ? tarih.locale((dil || "tr").split("-")[0]).format("L") : "—";
};

/** Tarih + saat ("16.12.2026 17:05"). */
export const tarihSaatMetni = (deger, dil) => {
  if (!deger) return "—";
  const tarih = dayjs(deger);
  return tarih.isValid() ? tarih.locale((dil || "tr").split("-")[0]).format("L LT") : "—";
};

/** Tutar iki ondalıkla, dilin ayraçlarıyla ("2.850.000,00"). */
export const tutarMetni = (deger, dil) => {
  const sayi = Number(deger);
  if (deger === null || deger === undefined || deger === "" || !Number.isFinite(sayi)) return "—";
  return formatNumberWithSeparators(sayi.toFixed(2), dil);
};

/** Tam sayı (KPI, adet). */
export const sayiMetni = (deger, dil) => formatNumberWithSeparators(Number(deger) || 0, dil);

/** Kalan gün: tasarımdaki gibi "Bugün", "N gün", "N gün geçti". */
export const kalanGunMetni = (kalan, t) => {
  if (kalan === null || kalan === undefined) return "—";
  if (kalan === 0) return t("firmaSozlesme.kalanGun.bugun");
  if (kalan < 0) return t("firmaSozlesme.kalanGun.gecti", { gun: Math.abs(kalan) });
  return t("firmaSozlesme.kalanGun.gun", { gun: kalan });
};

/** Kalan gün rengi: aktif ve 30 gün içinde bitecekse uyarı, süresi geçtiyse tehlike. */
export const kalanGunSinifi = (kalan, durum) => {
  if (kalan === null || kalan === undefined) return "";
  if (kalan < 0) return "fs-text-danger";
  if (durum === "Aktif" && kalan <= 30) return "fs-text-warning";
  return "";
};

/** Backend'in boş kod alanları için döndürdüğü -1'i ve 0'ı "seçilmedi" sayar. */
export const kodId = (deger) => (deger === null || deger === undefined || deger === "" || Number(deger) <= 0 ? null : Number(deger));

/** API'ye gidecek tarih (YYYY-MM-DD) ya da null. */
export const apiTarihi = (deger) => (deger && dayjs(deger).isValid() ? dayjs(deger).format("YYYY-MM-DD") : null);

/** Boş sayı alanı null gider; aksi hâlde sayıya çevrilir. */
export const sayiVeyaNull = (deger) => (deger === null || deger === undefined || deger === "" || !Number.isFinite(Number(deger)) ? null : Number(deger));

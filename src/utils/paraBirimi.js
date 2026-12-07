/**
 * Para birimi sembolü için tek kaynak. Sembol her zaman Ayarlar > Para Birimi Ayarları'ndan
 * (GetActiveCurrencyInfo) gelir; kodda sabit bir para birimi yazılmaz.
 */

const sembolOku = (paraBirimi) => paraBirimi?.Symbol || "";

/** Uygulamanın (program) para birimi sembolü. Fişlerdeki ana para birimi karşılığı gibi tutarlarda kullanılır. */
export const programParaBirimiSembolu = (activeCurrency) => sembolOku(activeCurrency?.ProgramParaBirimi);

/** Ekranda gösterilecek para birimi: kur sistemi aktifse kullanıcının para birimi (yoksa program), kapalıysa program para birimi. */
export const aktifParaBirimiSembolu = (activeCurrency) => {
  if (activeCurrency?.KurSistemiAktif) {
    return sembolOku(activeCurrency.KullaniciParaBirimi) || programParaBirimiSembolu(activeCurrency);
  }
  return programParaBirimiSembolu(activeCurrency);
};

/** Biçimlendirilmiş tutarın sonuna para birimi sembolünü ekler: ("36,52", "€") -> "36,52 €". Sembol yoksa yalnız tutar döner. */
export const paraBirimiEkle = (tutar, sembol) => (sembol ? `${tutar} ${sembol}` : `${tutar}`);

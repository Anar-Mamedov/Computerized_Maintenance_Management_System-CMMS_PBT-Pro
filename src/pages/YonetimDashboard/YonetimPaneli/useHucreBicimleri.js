import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useProgramParaBirimi } from "../../../hooks/useParaBirimi";
import { isaretliYuzdeHucresi, sabitOndalikHucresi, sayiHucresi, yuzdeHucresi } from "./excelHucreleri";
import { isaretliYuzde, sabitOndalik, sayi, tutar, yuzde } from "./formatlayicilar";

/**
 * Kart degerlerinin iki bicimi; ikisinde de ayni adli fonksiyonlar vardir. `metin` ekran ve yazdirma metnini, `excel` ayni
 * degerin Excel hucresini verir. Kart, `aktarim(bicim)` icinde degerin turunu bir kez soyler: bicim.tutar(satir.ToplamGider).
 */
export default function useHucreBicimleri() {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useProgramParaBirimi();

  return useMemo(() => {
    const birimSaat = t("yonetimPaneli.ekipman.birimSaat", { paraBirimi });
    const birim = (anahtar) => t(anahtar, { deger: "" }).trim();

    return {
      metin: {
        bos: "—",
        sayi: (deger, ondalik) => sayi(deger, dil, ondalik),
        tutar: (deger) => tutar(deger, dil, paraBirimi),
        saatlikMaliyet: (deger) => `${sabitOndalik(deger, dil, 2)} ${birimSaat}`,
        yuzde: (deger) => yuzde(deger, dil),
        isaretliYuzde: (deger) => isaretliYuzde(deger, dil),
        saat: (deger, ondalik) => t("yonetimPaneli.saatDegeri", { deger: sayi(deger, dil, ondalik) }),
        gun: (deger, ondalik) => t("yonetimPaneli.gunDegeri", { deger: sayi(deger, dil, ondalik) }),
        ekipman: (deger) => t("yonetimPaneli.ekipmanDegeri", { deger: sayi(deger, dil) }),
      },
      excel: {
        bos: null,
        sayi: (deger, ondalik) => sayiHucresi(deger, ondalik),
        tutar: (deger) => sayiHucresi(deger, 0, paraBirimi),
        saatlikMaliyet: (deger) => sabitOndalikHucresi(deger, 2, birimSaat),
        yuzde: yuzdeHucresi,
        isaretliYuzde: isaretliYuzdeHucresi,
        saat: (deger, ondalik) => sayiHucresi(deger, ondalik, birim("yonetimPaneli.saatDegeri")),
        gun: (deger, ondalik) => sayiHucresi(deger, ondalik, birim("yonetimPaneli.gunDegeri")),
        ekipman: (deger) => sayiHucresi(deger, 0, birim("yonetimPaneli.ekipmanDegeri")),
      },
    };
  }, [t, dil, paraBirimi]);
}

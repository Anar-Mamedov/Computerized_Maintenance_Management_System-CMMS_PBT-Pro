import { useState } from "react";
import { message } from "antd";
import { useTranslation } from "react-i18next";
import { detayExcelGetir } from "../../yonetimPaneliServisi";
import { excelIndir, yazdir, yazdirmaPenceresiAc } from "../../disaAktarim";
import useDetayBicim from "./useDetayBicim";
import { istekOlustur } from "./useDetayVerisi";

/** Acik seviyenin Excel ve yazdirma ciktisi. Tablolarda butun satirlar (sayfalamasiz) GetDrilldownExcel'den alinir. */
export default function useDetayAktarimi({ seviye, veri, baslik, altBaslik, lokasyonMetni, donemMetni }) {
  const { t } = useTranslation();
  const { degerMetni, excelHucresi } = useDetayBicim();
  const [aktariliyor, setAktariliyor] = useState(false);

  const raporBilgileri = [t("yonetimPaneli.rapor.lokasyon", { deger: lokasyonMetni }), t("yonetimPaneli.rapor.donem", { deger: donemMetni })];

  /** `hucre(deger, tip)` satir degerlerini ciktinin bicimine cevirir: Excel hucresi ya da yazdirma metni. */
  const raporVerisi = async (hucre) => {
    if (veri.ViewType === "detail_card") {
      return {
        basliklar: [t("yonetimPaneli.detay.kart.alan"), t("yonetimPaneli.detay.kart.deger")],
        satirlar: veri.Fields.map((alan) => [alan.Label, hucre(alan.Value, alan.Type)]),
      };
    }
    const { Columns, Rows } = await detayExcelGetir(istekOlustur(seviye));
    return { basliklar: Columns.map((kolon) => kolon.Label), satirlar: Rows.map((satir) => Columns.map((kolon) => hucre(satir[kolon.Key], kolon.Type))) };
  };

  const calistir = async (hucre, yaz, hataOlunca) => {
    setAktariliyor(true);
    try {
      yaz(await raporVerisi(hucre));
    } catch (hata) {
      console.error("Rapor verisi alınamadı:", hata);
      hataOlunca?.();
      message.error(t("yonetimPaneli.rapor.indirilemedi"));
    } finally {
      setAktariliyor(false);
    }
  };

  const excel = () =>
    calistir(excelHucresi, ({ basliklar, satirlar }) =>
      excelIndir(`omega_${seviye.eylem.DrilldownType.toLowerCase()}`, basliklar, satirlar, [t("yonetimPaneli.detay.raporBasligi", { baslik }), ...raporBilgileri])
    );

  const yazdirAc = () => {
    // Pencere tiklama aninda acilir; istek bittikten sonra acilirsa tarayici engelliyor.
    const pencere = yazdirmaPenceresiAc();
    if (!pencere) {
      message.error(t("yonetimPaneli.rapor.acilirPencereEngelli"));
      return;
    }
    const altNot = veri.InfoBanner || t("yonetimPaneli.detay.raporAltNotu");
    calistir(
      degerMetni,
      ({ basliklar, satirlar }) => yazdir(baslik, [altBaslik, ...raporBilgileri].filter(Boolean), basliklar, satirlar, altNot, pencere),
      () => pencere.close()
    );
  };

  return { excel, yazdir: yazdirAc, aktariliyor };
}

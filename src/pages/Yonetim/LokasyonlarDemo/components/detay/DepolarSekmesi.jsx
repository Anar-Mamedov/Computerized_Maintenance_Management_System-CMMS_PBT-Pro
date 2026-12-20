import React, { useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { kisaTutar, sayi, tutar } from "../../bicim";
import { icerir } from "../../veri/lokasyonHesaplari";
import { DepoIkonu, KutularIkonu, ParaIkonu, UyariIkonu } from "../ikonlar";
import DetayTablosu from "./DetayTablosu";
import KayitBaglantisi from "./KayitBaglantisi";
import KpiKarti from "./KpiKarti";
import TabloBasligi from "./TabloBasligi";

export default function DepolarSekmesi({ depolar, ozet }) {
  const { t, i18n } = useTranslation();
  const [arama, setArama] = useState("");
  const suzulen = depolar.filter(({ kod, ad }) => icerir(kod, arama) || icerir(ad, arama));

  const kolonlar = [
    {
      baslik: t("lokasyonlarDemo.depo.kodTanim"),
      render: ({ kod, ad }) => (
        <>
          <KayitBaglantisi tur={t("lokasyonlarDemo.depo.kart")} kod={kod} />
          <span className="block text-xs text-(--ld-soluk)">{ad}</span>
        </>
      ),
    },
    { baslik: t("lokasyonlarDemo.depo.malzemeCesidi"), saga: true, sinif: "tabular-nums", render: ({ malzemeCesidi }) => sayi(malzemeCesidi, i18n.language) },
    { baslik: t("lokasyonlarDemo.depo.stokDegeri"), saga: true, sinif: "tabular-nums whitespace-nowrap", render: ({ stokDegeri }) => tutar(stokDegeri, i18n.language) },
    {
      baslik: t("lokasyonlarDemo.depo.kritikStok"),
      saga: true,
      sinif: "tabular-nums",
      render: ({ kritik }) => <span className={kritik > 0 ? "font-semibold text-(--ld-tehlike)" : ""}>{sayi(kritik, i18n.language)}</span>,
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="grid shrink-0 grid-cols-2 gap-3 md:grid-cols-4">
        <KpiKarti ikon={DepoIkonu} deger={sayi(depolar.length, i18n.language)} etiket={t("lokasyonlarDemo.depo.toplam")} />
        <KpiKarti ikon={KutularIkonu} deger={sayi(ozet.malzemeCesidi, i18n.language)} etiket={t("lokasyonlarDemo.depo.malzemeCesidi")} ton="bilgi" />
        <KpiKarti
          ikon={ParaIkonu}
          deger={depolar.length === 0 ? "—" : kisaTutar(ozet.stokDegeri, i18n.language)}
          etiket={t("lokasyonlarDemo.depo.toplamStokDegeri")}
          ton="basari"
        />
        <KpiKarti ikon={UyariIkonu} deger={sayi(ozet.kritik, i18n.language)} etiket={t("lokasyonlarDemo.depo.kritikStok")} ton="tehlike" />
      </div>
      <TabloBasligi baslik={t("lokasyonlarDemo.depo.baslik")} arama={arama} onAra={setArama} ipucu={t("lokasyonlarDemo.depo.ara")} />
      <DetayTablosu kolonlar={kolonlar} satirlar={suzulen} bosMesaj={t(depolar.length === 0 ? "lokasyonlarDemo.depo.yok" : "lokasyonlarDemo.depo.bulunamadi")} />
    </div>
  );
}

DepolarSekmesi.propTypes = {
  depolar: PropTypes.arrayOf(PropTypes.object).isRequired,
  ozet: PropTypes.shape({ malzemeCesidi: PropTypes.number.isRequired, stokDegeri: PropTypes.number.isRequired, kritik: PropTypes.number.isRequired }).isRequired,
};

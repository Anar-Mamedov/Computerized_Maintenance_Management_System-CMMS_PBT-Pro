import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { sayi } from "../../bicim";
import { KisiIkonu, KisilerIkonu } from "../ikonlar";
import DetayTablosu from "./DetayTablosu";
import KayitBaglantisi from "./KayitBaglantisi";
import KpiKarti from "./KpiKarti";
import Sayfalama from "./Sayfalama";
import TabloBasligi from "./TabloBasligi";
import { useSuzgec } from "./useSuzgec";

const ARAMA_ALANLARI = ["sicilNo", "ad", "gorev"];

export default function PersonellerSekmesi({ personeller, gruplar }) {
  const { t, i18n } = useTranslation();
  const suzgec = useSuzgec(personeller, "grupId", ARAMA_ALANLARI);

  const kolonlar = [
    {
      baslik: t("lokasyonlarDemo.personel.sicilNo"),
      sinif: "tabular-nums",
      render: ({ sicilNo }) => <KayitBaglantisi tur={t("lokasyonlarDemo.personel.kart")} kod={sicilNo} />,
    },
    { baslik: t("lokasyonlarDemo.personel.ad"), render: ({ ad }) => ad },
    { baslik: t("lokasyonlarDemo.personel.gorev"), render: ({ gorev }) => gorev },
    {
      baslik: t("lokasyonlarDemo.personel.bagliEkipman"),
      render: ({ ekipmanKodlari }) =>
        ekipmanKodlari.length === 0 ? (
          <span className="text-(--ld-soluk)">—</span>
        ) : (
          <span className="flex flex-wrap gap-x-2">
            {ekipmanKodlari.map((kod) => (
              <KayitBaglantisi key={kod} tur={t("lokasyonlarDemo.ekipman.kart")} kod={kod} />
            ))}
          </span>
        ),
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="grid shrink-0 grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
        <KpiKarti
          ikon={KisilerIkonu}
          deger={sayi(personeller.length, i18n.language)}
          etiket={t("lokasyonlarDemo.personel.toplam")}
          aktif={suzgec.grup === null}
          onClick={() => suzgec.grupSec(null)}
        />
        {gruplar.map(({ id, ad, adet }) => (
          <KpiKarti key={id} ikon={KisiIkonu} deger={sayi(adet, i18n.language)} etiket={ad} ton="bilgi" aktif={suzgec.grup === id} onClick={() => suzgec.grupSec(id)} />
        ))}
      </div>
      <TabloBasligi baslik={t("lokasyonlarDemo.personel.baslik")} arama={suzgec.arama} onAra={suzgec.ara} ipucu={t("lokasyonlarDemo.personel.ara")} />
      <DetayTablosu
        kolonlar={kolonlar}
        satirlar={suzgec.sayfadakiler}
        bosMesaj={t(personeller.length === 0 ? "lokasyonlarDemo.personel.yok" : "lokasyonlarDemo.personel.bulunamadi")}
      />
      <Sayfalama sayfa={suzgec.sayfa} toplam={suzgec.toplam} onSayfa={suzgec.setSayfa} />
    </div>
  );
}

PersonellerSekmesi.propTypes = { personeller: PropTypes.arrayOf(PropTypes.object).isRequired, gruplar: PropTypes.arrayOf(PropTypes.object).isRequired };

import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { sayi } from "../../bicim";
import { AnahtarIkonu, DaireDurakIkonu, DaireOnayIkonu, KamyonIkonu, UyariIkonu } from "../ikonlar";
import Rozet from "../Rozet";
import DetayTablosu from "./DetayTablosu";
import KayitBaglantisi from "./KayitBaglantisi";
import KpiKarti from "./KpiKarti";
import Sayfalama from "./Sayfalama";
import TabloBasligi from "./TabloBasligi";
import { useSuzgec } from "./useSuzgec";

const DURUMLAR = [
  { id: "calisiyor", ton: "basari", ikon: DaireOnayIkonu },
  { id: "bosta", ton: "bilgi", ikon: DaireDurakIkonu },
  { id: "bakimda", ton: "uyari", ikon: AnahtarIkonu },
  { id: "arizali", ton: "tehlike", ikon: UyariIkonu },
];
const ARAMA_ALANLARI = ["kod", "ad"];

export default function EkipmanlarSekmesi({ ekipmanlar }) {
  const { t, i18n } = useTranslation();
  const suzgec = useSuzgec(ekipmanlar, "durum", ARAMA_ALANLARI);
  const durumAdi = (id) => t(`lokasyonlarDemo.ekipman.durum.${id}`);

  const kolonlar = [
    { baslik: t("lokasyonlarDemo.ekipman.kod"), render: ({ kod }) => <KayitBaglantisi tur={t("lokasyonlarDemo.ekipman.kart")} kod={kod} /> },
    { baslik: t("lokasyonlarDemo.ekipman.tanim"), render: ({ ad }) => ad },
    { baslik: t("lokasyonlarDemo.durum"), render: ({ durum }) => <Rozet ton={DURUMLAR.find(({ id }) => id === durum).ton}>{durumAdi(durum)}</Rozet> },
    {
      baslik: t("lokasyonlarDemo.ekipman.sayac"),
      saga: true,
      sinif: "tabular-nums whitespace-nowrap",
      render: ({ sayac, sayacBirimi }) => (sayac === null ? "—" : `${sayi(sayac, i18n.language)} ${sayacBirimi}`),
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="grid shrink-0 grid-cols-2 gap-3 md:grid-cols-5">
        <KpiKarti
          ikon={KamyonIkonu}
          deger={sayi(ekipmanlar.length, i18n.language)}
          etiket={t("lokasyonlarDemo.ekipman.toplam")}
          aktif={suzgec.grup === null}
          onClick={() => suzgec.grupSec(null)}
        />
        {DURUMLAR.map(({ id, ton, ikon }) => (
          <KpiKarti
            key={id}
            ikon={ikon}
            deger={sayi(ekipmanlar.filter(({ durum }) => durum === id).length, i18n.language)}
            etiket={durumAdi(id)}
            ton={ton}
            aktif={suzgec.grup === id}
            onClick={() => suzgec.grupSec(id)}
          />
        ))}
      </div>
      <TabloBasligi baslik={t("lokasyonlarDemo.ekipman.baslik")} arama={suzgec.arama} onAra={suzgec.ara} ipucu={t("lokasyonlarDemo.ekipman.ara")} />
      <DetayTablosu
        kolonlar={kolonlar}
        satirlar={suzgec.sayfadakiler}
        bosMesaj={t(ekipmanlar.length === 0 ? "lokasyonlarDemo.ekipman.yok" : "lokasyonlarDemo.ekipman.bulunamadi")}
      />
      <Sayfalama sayfa={suzgec.sayfa} toplam={suzgec.toplam} onSayfa={suzgec.setSayfa} />
    </div>
  );
}

EkipmanlarSekmesi.propTypes = { ekipmanlar: PropTypes.arrayOf(PropTypes.object).isRequired };

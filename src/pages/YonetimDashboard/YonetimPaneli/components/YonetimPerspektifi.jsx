import React, { useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import {
  arizaAnaliziGetir,
  aylikMaliyetleriGetir,
  durusAnaliziGetir,
  enMaliyetliEkipmanlarGetir,
  envanterOzetiGetir,
  filoVerimliligiGetir,
  grupAnaliziGetir,
  kontrolOzetiGetir,
  lokasyonPerformansiGetir,
} from "../yonetimPaneliServisi";
import usePanelVerisi from "../usePanelVerisi";
import useSiralama from "../useSiralama";
import PanelIskeleti from "./PanelIskeleti";
import KartIzgarasi from "./KartIzgarasi";
import KpiKartlari from "./KpiKartlari";
import DonemselMaliyetAnalizi from "./DonemselMaliyetAnalizi";
import OperasyonelKontrolOzeti from "./OperasyonelKontrolOzeti";
import LokasyonPerformansi from "./LokasyonPerformansi";
import FiloVerimliligi from "./FiloVerimliligi";
import EnvanterOzeti from "./EnvanterOzeti";
import ArizaAnalizi from "./ArizaAnalizi";
import DurusAnalizi from "./DurusAnalizi";
import EnMaliyetliEkipmanlar from "./EnMaliyetliEkipmanlar";
import GrupMaliyetleri from "./GrupMaliyetleri";
import GrupKullanimPerformansi from "./GrupKullanimPerformansi";

const GOSTERILEN_EKIPMAN = 5;
const LOKASYON_VARSAYILAN_SIRASI = { sortField: "ekipmanSayisi", sortDir: "DESC" };

/** Tek uctan gelen KPI kartlari; `alan` GetKpiCards yanitindaki bolumdur. */
const KPI_KARTLARI = {
  kpiOperasyonelGider: { alan: "OperasyonelGider", baslikAnahtari: "yonetimPaneli.kpi.operasyonelGider" },
  kpiYakit: { alan: "YakitTuketimi", baslikAnahtari: "yonetimPaneli.kpi.yakitTuketimi" },
  kpiCalismaSuresi: { alan: "ToplamCalismaSuresi", baslikAnahtari: "yonetimPaneli.kpi.calismaSuresi" },
  kpiAktif: { alan: "AktifEkipmanPersonel", baslikAnahtari: "yonetimPaneli.kpi.aktifEkipmanPersonel" },
  kpiKullanim: { alan: "EkipmanKullanimOrani", baslikAnahtari: "yonetimPaneli.kpi.kullanimOrani" },
};

/**
 * Yonetim perspektifinin kartlari. Her panel kendi ucundan yuklenir; mod, yil ve siralama ilgili panelin istegine eklenir.
 * Kartlarin yeri ve boyutu `yerlesim`den gelir.
 */
export default function YonetimPerspektifi({ filtre, kpi, maliyetYili, onMaliyetYiliDegisti, yenileme, onVeriAlindi, yerlesim, duzenleniyor }) {
  const { t } = useTranslation();
  const [arizaModu, setArizaModu] = useState("TIP");
  const [durusModu, setDurusModu] = useState("SURE");
  const lokasyonSiralamasi = useSiralama(LOKASYON_VARSAYILAN_SIRASI);
  const ekipmanSiralamasi = useSiralama();

  const lokasyonIstegi = { ...filtre, ...lokasyonSiralamasi.siralama };
  const ekipmanIstegi = { ...filtre, topN: GOSTERILEN_EKIPMAN, ...ekipmanSiralamasi.siralama };

  const maliyet = usePanelVerisi(aylikMaliyetleriGetir, { yil: maliyetYili, lokasyonIds: filtre.lokasyonIds }, yenileme, onVeriAlindi);
  const kontrol = usePanelVerisi(kontrolOzetiGetir, filtre, yenileme, onVeriAlindi);
  const lokasyon = usePanelVerisi(lokasyonPerformansiGetir, lokasyonIstegi, yenileme, onVeriAlindi);
  const filo = usePanelVerisi(filoVerimliligiGetir, filtre, yenileme, onVeriAlindi);
  const envanter = usePanelVerisi(envanterOzetiGetir, filtre, yenileme, onVeriAlindi);
  const ariza = usePanelVerisi(arizaAnaliziGetir, { ...filtre, mod: arizaModu }, yenileme, onVeriAlindi);
  const durus = usePanelVerisi(durusAnaliziGetir, { ...filtre, mod: durusModu }, yenileme, onVeriAlindi);
  const ekipman = usePanelVerisi(enMaliyetliEkipmanlarGetir, ekipmanIstegi, yenileme, onVeriAlindi);
  const grup = usePanelVerisi(grupAnaliziGetir, filtre, yenileme, onVeriAlindi);

  const kpiKartlari = Object.fromEntries(
    Object.entries(KPI_KARTLARI).map(([anahtar, { alan, baslikAnahtari }]) => {
      const baslik = t(baslikAnahtari);
      const icerik = (
        <PanelIskeleti durum={kpi} baslik={baslik} kpi>
          {(veri) => <KpiKartlari alan={alan} baslik={baslik} kpi={veri} />}
        </PanelIskeleti>
      );
      return [anahtar, { baslik, icerik }];
    })
  );

  /** Panel basliklari kartin kendisinde ve tasinirken gosterilir. */
  const panelKarti = (durum, baslik, altBaslik, panel) => ({
    baslik,
    icerik: (
      <PanelIskeleti durum={durum} baslik={baslik} altBaslik={altBaslik}>
        {panel}
      </PanelIskeleti>
    ),
  });

  const kartlar = {
    ...kpiKartlari,
    maliyet: panelKarti(maliyet, t("yonetimPaneli.maliyet.baslik", { yil: maliyetYili }), t("yonetimPaneli.maliyet.altBaslik"), (veri) => (
      <DonemselMaliyetAnalizi veri={veri} onYilDegisti={onMaliyetYiliDegisti} />
    )),
    kontrol: panelKarti(kontrol, t("yonetimPaneli.kontrol.baslik"), undefined, (veri) => <OperasyonelKontrolOzeti kontroller={veri} />),
    lokasyon: panelKarti(lokasyon, t("yonetimPaneli.lokasyon.baslik"), t("yonetimPaneli.lokasyon.altBaslik"), (veri) => (
      <LokasyonPerformansi veri={veri} istek={lokasyonIstegi} onSirala={lokasyonSiralamasi.sirala} onSiralamaSifirla={lokasyonSiralamasi.sifirla} />
    )),
    filo: panelKarti(filo, t("yonetimPaneli.filo.baslik"), t("yonetimPaneli.filo.altBaslik"), (veri) => <FiloVerimliligi veri={veri} />),
    envanter: panelKarti(envanter, t("yonetimPaneli.envanter.baslik"), t("yonetimPaneli.envanter.altBaslik"), (veri) => <EnvanterOzeti veri={veri} />),
    ariza: panelKarti(ariza, t("yonetimPaneli.ariza.baslik"), t("yonetimPaneli.ariza.altBaslik"), (veri) => (
      <ArizaAnalizi veri={veri} mod={arizaModu} onModDegisti={setArizaModu} />
    )),
    durus: panelKarti(durus, t("yonetimPaneli.durus.baslik"), t("yonetimPaneli.durus.altBaslik"), (veri) => (
      <DurusAnalizi veri={veri} mod={durusModu} onModDegisti={setDurusModu} />
    )),
    ekipman: panelKarti(ekipman, t("yonetimPaneli.ekipman.baslik"), t("yonetimPaneli.ekipman.altBaslik", { adet: GOSTERILEN_EKIPMAN }), (veri) => (
      <EnMaliyetliEkipmanlar veri={veri} istek={ekipmanIstegi} onSirala={ekipmanSiralamasi.sirala} onSiralamaSifirla={ekipmanSiralamasi.sifirla} />
    )),
    grupMaliyet: panelKarti(grup, t("yonetimPaneli.grup.maliyetBaslik"), t("yonetimPaneli.grup.maliyetAltBaslik"), (veri) => <GrupMaliyetleri veri={veri} />),
    grupKullanim: panelKarti(grup, t("yonetimPaneli.grup.kullanimBaslik"), t("yonetimPaneli.grup.kullanimAltBaslik"), (veri) => <GrupKullanimPerformansi veri={veri} />),
  };

  return <KartIzgarasi kartlar={kartlar} yerlesim={yerlesim} duzenleniyor={duzenleniyor} />;
}

YonetimPerspektifi.propTypes = {
  filtre: PropTypes.shape({
    baslangicTarihi: PropTypes.string.isRequired,
    bitisTarihi: PropTypes.string.isRequired,
    lokasyonIds: PropTypes.arrayOf(PropTypes.number).isRequired,
  }).isRequired,
  kpi: PropTypes.object.isRequired,
  maliyetYili: PropTypes.number.isRequired,
  onMaliyetYiliDegisti: PropTypes.func.isRequired,
  yenileme: PropTypes.number.isRequired,
  onVeriAlindi: PropTypes.func.isRequired,
  yerlesim: PropTypes.object.isRequired,
  duzenleniyor: PropTypes.bool.isRequired,
};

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

/** Tek uctan gelen KPI kartlari; `alan` GetKpiCards yanitindaki bolumdur. */
const KPI_KARTLARI = {
  kpiOperasyonelGider: { alan: "OperasyonelGider", baslikAnahtari: "yonetimPaneli.kpi.operasyonelGider" },
  kpiYakit: { alan: "YakitTuketimi", baslikAnahtari: "yonetimPaneli.kpi.yakitTuketimi" },
  kpiCalismaSuresi: { alan: "ToplamCalismaSuresi", baslikAnahtari: "yonetimPaneli.kpi.calismaSuresi" },
  kpiAktif: { alan: "AktifEkipmanPersonel", baslikAnahtari: "yonetimPaneli.kpi.aktifEkipmanPersonel" },
  kpiKullanim: { alan: "EkipmanKullanimOrani", baslikAnahtari: "yonetimPaneli.kpi.kullanimOrani" },
};

/** Yonetim perspektifinin panelleri. Her panel kendi ucundan yuklenir; mod, yil ve siralama ilgili panelin istegine eklenir. */
export default function YonetimPerspektifi({ filtre, kpi, maliyetYili, onMaliyetYiliDegisti, yenileme, onVeriAlindi }) {
  const { t } = useTranslation();
  const [arizaModu, setArizaModu] = useState("TIP");
  const [durusModu, setDurusModu] = useState("SURE");
  const lokasyonSiralamasi = useSiralama();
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

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
        {Object.entries(KPI_KARTLARI).map(([anahtar, { alan, baslikAnahtari }]) => (
          <PanelIskeleti key={anahtar} durum={kpi} baslik={t(baslikAnahtari)} kpi>
            {(veri) => <KpiKartlari alan={alan} baslik={t(baslikAnahtari)} kpi={veri} />}
          </PanelIskeleti>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="h-full min-w-0 xl:col-span-7">
          <PanelIskeleti durum={maliyet} baslik={t("yonetimPaneli.maliyet.baslik", { yil: maliyetYili })} altBaslik={t("yonetimPaneli.maliyet.altBaslik")}>
            {(veri) => <DonemselMaliyetAnalizi veri={veri} onYilDegisti={onMaliyetYiliDegisti} />}
          </PanelIskeleti>
        </div>
        <div className="h-full min-w-0 xl:col-span-5">
          <PanelIskeleti durum={kontrol} baslik={t("yonetimPaneli.kontrol.baslik")}>
            {(veri) => <OperasyonelKontrolOzeti kontroller={veri} />}
          </PanelIskeleti>
        </div>
      </div>
      <PanelIskeleti durum={lokasyon} baslik={t("yonetimPaneli.lokasyon.baslik")} altBaslik={t("yonetimPaneli.lokasyon.altBaslik")}>
        {(veri) => <LokasyonPerformansi veri={veri} istek={lokasyonIstegi} onSirala={lokasyonSiralamasi.sirala} onSiralamaSifirla={lokasyonSiralamasi.sifirla} />}
      </PanelIskeleti>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="h-full min-w-0 xl:col-span-6">
          <PanelIskeleti durum={filo} baslik={t("yonetimPaneli.filo.baslik")} altBaslik={t("yonetimPaneli.filo.altBaslik")}>
            {(veri) => <FiloVerimliligi veri={veri} />}
          </PanelIskeleti>
        </div>
        <div className="h-full min-w-0 xl:col-span-6">
          <PanelIskeleti durum={envanter} baslik={t("yonetimPaneli.envanter.baslik")} altBaslik={t("yonetimPaneli.envanter.altBaslik")}>
            {(veri) => <EnvanterOzeti veri={veri} />}
          </PanelIskeleti>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="h-full min-w-0">
          <PanelIskeleti durum={ariza} baslik={t("yonetimPaneli.ariza.baslik")} altBaslik={t("yonetimPaneli.ariza.altBaslik")}>
            {(veri) => <ArizaAnalizi veri={veri} mod={arizaModu} onModDegisti={setArizaModu} />}
          </PanelIskeleti>
        </div>
        <div className="h-full min-w-0">
          <PanelIskeleti durum={durus} baslik={t("yonetimPaneli.durus.baslik")} altBaslik={t("yonetimPaneli.durus.altBaslik")}>
            {(veri) => <DurusAnalizi veri={veri} mod={durusModu} onModDegisti={setDurusModu} />}
          </PanelIskeleti>
        </div>
      </div>
      <PanelIskeleti durum={ekipman} baslik={t("yonetimPaneli.ekipman.baslik")} altBaslik={t("yonetimPaneli.ekipman.altBaslik", { adet: GOSTERILEN_EKIPMAN })}>
        {(veri) => <EnMaliyetliEkipmanlar veri={veri} istek={ekipmanIstegi} onSirala={ekipmanSiralamasi.sirala} onSiralamaSifirla={ekipmanSiralamasi.sifirla} />}
      </PanelIskeleti>
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
        <div className="h-full min-w-0">
          <PanelIskeleti durum={grup} baslik={t("yonetimPaneli.grup.maliyetBaslik")} altBaslik={t("yonetimPaneli.grup.maliyetAltBaslik")}>
            {(veri) => <GrupMaliyetleri veri={veri} />}
          </PanelIskeleti>
        </div>
        <div className="h-full min-w-0">
          <PanelIskeleti durum={grup} baslik={t("yonetimPaneli.grup.kullanimBaslik")} altBaslik={t("yonetimPaneli.grup.kullanimAltBaslik")}>
            {(veri) => <GrupKullanimPerformansi veri={veri} />}
          </PanelIskeleti>
        </div>
      </div>
    </div>
  );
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
};

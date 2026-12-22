import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ConfigProvider, message } from "antd";
import i18next from "i18next";
import { useTranslation } from "react-i18next";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import { kpiKartlariGetir, lokasyonlariGetir } from "./yonetimPaneliServisi";
import useKartYerlesimi from "./useKartYerlesimi";
import usePanelVerisi from "./usePanelVerisi";
import { VARSAYILAN_DONEM, donemHesapla } from "./donemler";
import { PanelBaglami } from "./panelBaglami";
import { ANTD_TEMASI } from "./tema";
import DashboardBasligi from "./components/DashboardBasligi";
import FiltreCubugu from "./components/FiltreCubugu";
import { donemEtiketi } from "./components/DonemSecici";
import PerspektifHazirlaniyor from "./components/PerspektifHazirlaniyor";
import YonetimPerspektifi from "./components/YonetimPerspektifi";
import DetayYoneticisi from "./components/detay/DetayYoneticisi";
import "./yonetimPaneli.css";

const TARIH_BICIMI = "YYYY-MM-DD";

/**
 * O-MEGA Dashboard 2.0: Omega ana sayfa dashboard'u. Baslik, perspektif sekmeleri, lokasyon / donem filtreleri ve Yonetim
 * perspektifinin panelleri. Veri api/OmegaDashboard uclarindan gelir; kullanicinin lokasyon ve atolye yetkisini backend uygular.
 */
export default function YonetimPaneli() {
  const { t, i18n } = useTranslation();
  const [lokasyonlar, setLokasyonlar] = useState([]);
  const [perspektif, setPerspektif] = useState("yonetim");
  const [seciliLokasyonlar, setSeciliLokasyonlar] = useState([]);
  const [donem, setDonem] = useState(() => donemHesapla(VARSAYILAN_DONEM));
  // Donemsel Maliyet Analizi'nde elle secilen yil; null ise donemin bittigi yil gosterilir.
  const [seciliYil, setSeciliYil] = useState(null);
  const [yenileme, setYenileme] = useState(0);
  const [sonGuncelleme, setSonGuncelleme] = useState(null);
  const [duzenleniyor, setDuzenleniyor] = useState(false);
  const yerlesim = useKartYerlesimi();

  useEffect(() => {
    lokasyonlariGetir()
      .then(setLokasyonlar)
      .catch((hata) => {
        console.error("Lokasyonlar alınamadı:", hata);
        message.error(i18next.t("yonetimPaneli.filtre.lokasyonlarAlinamadi"));
      });
  }, []);

  const filtre = useMemo(
    () => ({
      baslangicTarihi: donem.baslangic.format(TARIH_BICIMI),
      bitisTarihi: donem.bitis.format(TARIH_BICIMI),
      lokasyonIds: seciliLokasyonlar,
    }),
    [donem, seciliLokasyonlar]
  );

  const veriAlindi = useCallback(() => setSonGuncelleme(new Date().toISOString()), []);
  const kpi = usePanelVerisi(kpiKartlariGetir, filtre, yenileme, veriAlindi);

  const perspektifDegisti = (yeniPerspektif) => {
    setPerspektif(yeniPerspektif);
    setDuzenleniyor(false);
  };

  const donemDegisti = (yeniDonem) => {
    setDonem(yeniDonem);
    setSeciliYil(null);
  };

  const panelBaglami = useMemo(() => {
    const secililer = lokasyonlar.filter((item) => seciliLokasyonlar.includes(item.LokasyonID)).map((item) => item.LokasyonAdi);
    return {
      lokasyonEtiketi: secililer.length ? secililer.join(", ") : t("tumLokasyonlar"),
      donemEtiketi: `${donemEtiketi(donem, t)} (${donem.baslangic.format("L")} - ${donem.bitis.format("L")})`,
    };
  }, [lokasyonlar, seciliLokasyonlar, donem, t]);

  return (
    <PanelBaglami.Provider value={panelBaglami}>
      <DetayYoneticisi filtre={filtre} lokasyonlar={lokasyonlar}>
        <ConfigProvider theme={ANTD_TEMASI}>
          <div className="yonetim-paneli" lang={i18n.language}>
            <main className="mx-auto w-full max-w-[1680px] min-w-0 flex-1 space-y-5 p-[5px]">
              <DashboardBasligi
                sonGuncelleme={sonGuncelleme}
                perspektif={perspektif}
                onPerspektifDegisti={perspektifDegisti}
                duzenleniyor={duzenleniyor}
                onDuzenlemeDegisti={setDuzenleniyor}
                varsayilanMi={yerlesim.varsayilanMi}
                onVarsayilanaDon={yerlesim.varsayilanaDon}
                onYenile={() => setYenileme((onceki) => onceki + 1)}
              />
              <FiltreCubugu
                lokasyonlar={lokasyonlar}
                seciliLokasyonlar={seciliLokasyonlar}
                onLokasyonlarDegisti={setSeciliLokasyonlar}
                donem={donem}
                karsilastirmaDonemi={kpi.yukleniyor ? null : kpi.veri?.Donem}
                onDonemDegisti={donemDegisti}
              />
              {perspektif === "yonetim" ? (
                <YonetimPerspektifi
                  filtre={filtre}
                  kpi={kpi}
                  maliyetYili={seciliYil ?? donem.bitis.year()}
                  onMaliyetYiliDegisti={setSeciliYil}
                  yenileme={yenileme}
                  onVeriAlindi={veriAlindi}
                  yerlesim={yerlesim}
                  duzenleniyor={duzenleniyor}
                />
              ) : (
                <PerspektifHazirlaniyor perspektif={perspektif} onYonetimeDon={() => setPerspektif("yonetim")} />
              )}
            </main>
          </div>
        </ConfigProvider>
      </DetayYoneticisi>
    </PanelBaglami.Provider>
  );
}

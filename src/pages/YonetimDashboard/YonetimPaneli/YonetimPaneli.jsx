import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, ConfigProvider, Result, Spin } from "antd";
import { useTranslation } from "react-i18next";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import { aylikMaliyetleriGetir, filtreSecenekleriGetir, yonetimPaneliGetir } from "./yonetimPaneliServisi";
import { VARSAYILAN_DONEM, donemHesapla } from "./donemler";
import { PanelBaglami } from "./panelBaglami";
import DashboardBasligi from "./components/DashboardBasligi";
import FiltreCubugu from "./components/FiltreCubugu";
import { donemEtiketi } from "./components/DonemSecici";
import PerspektifHazirlaniyor from "./components/PerspektifHazirlaniyor";
import KpiKartlari from "./components/KpiKartlari";
import DonemselMaliyetAnalizi from "./components/DonemselMaliyetAnalizi";
import OperasyonelKontrolOzeti from "./components/OperasyonelKontrolOzeti";
import LokasyonPerformansi from "./components/LokasyonPerformansi";
import FiloVerimliligi from "./components/FiloVerimliligi";
import EnvanterOzeti from "./components/EnvanterOzeti";
import ArizaAnalizi from "./components/ArizaAnalizi";
import DurusAnalizi from "./components/DurusAnalizi";
import EnMaliyetliEkipmanlar from "./components/EnMaliyetliEkipmanlar";
import GrupMaliyetleri from "./components/GrupMaliyetleri";
import GrupKullanimPerformansi from "./components/GrupKullanimPerformansi";
import DetayYoneticisi from "./components/detay/DetayYoneticisi";
import "./yonetimPaneli.css";

const TARIH_BICIMI = "YYYY-MM-DD";

/** antd bilesenleri (onay kutusu, tarih secici, yukleniyor) tasarimin marka rengini kullanir. */
const ANTD_TEMASI = { token: { colorPrimary: "#f2671a" } };

/**
 * O-MEGA Dashboard 2.0: Omega ana sayfa dashboard'u. Baslik, perspektif sekmeleri, rol / lokasyon / donem filtreleri ve
 * Yonetim perspektifinin panelleri. Filtre degistikce panel verisi tek istekle yeniden alinir.
 */
export default function YonetimPaneli() {
  const { t, i18n } = useTranslation();
  const [secenekler, setSecenekler] = useState({ Roller: [], Lokasyonlar: [] });
  const [rolKodu, setRolKodu] = useState(null);
  const [perspektif, setPerspektif] = useState("yonetim");
  const [seciliLokasyonlar, setSeciliLokasyonlar] = useState([]);
  const [donem, setDonem] = useState(() => donemHesapla(VARSAYILAN_DONEM));
  const [veri, setVeri] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState(false);
  const [yilYukleniyor, setYilYukleniyor] = useState(false);
  const [yenilemeSayaci, setYenilemeSayaci] = useState(0);

  useEffect(() => {
    filtreSecenekleriGetir()
      .then((yanit) => {
        setSecenekler(yanit);
        setRolKodu(yanit.Roller[0]?.RolKodu ?? null);
      })
      .catch(() => setHata(true));
  }, []);

  const rol = secenekler.Roller.find((item) => item.RolKodu === rolKodu) ?? null;
  const lokasyonlar = useMemo(
    () => (rol?.Lokasyonlar ? secenekler.Lokasyonlar.filter((item) => rol.Lokasyonlar.includes(item.LokasyonID)) : secenekler.Lokasyonlar),
    [rol, secenekler.Lokasyonlar]
  );

  // Kisitli rolde secim yoksa rolun tum lokasyonlari istenir; bos dizi tum lokasyonlar demektir.
  const istek = useMemo(() => {
    if (!rol) return null;
    return {
      RolKodu: rol.RolKodu,
      LokasyonIds: seciliLokasyonlar.length ? seciliLokasyonlar : (rol.Lokasyonlar ?? []),
      BaslangicTarihi: donem.baslangic.format(TARIH_BICIMI),
      BitisTarihi: donem.bitis.format(TARIH_BICIMI),
      KarsilastirmaBaslangic: donem.oncekiBaslangic.format(TARIH_BICIMI),
      KarsilastirmaBitis: donem.oncekiBitis.format(TARIH_BICIMI),
    };
  }, [rol, seciliLokasyonlar, donem]);

  useEffect(() => {
    if (!istek) return undefined;
    let iptal = false;
    setYukleniyor(true);
    setHata(false);
    yonetimPaneliGetir(istek)
      .then((yanit) => {
        if (!iptal) setVeri(yanit);
      })
      .catch(() => {
        if (!iptal) setHata(true);
      })
      .finally(() => {
        if (!iptal) setYukleniyor(false);
      });
    return () => {
      iptal = true;
    };
  }, [istek, yenilemeSayaci]);

  const rolDegisti = (yeniRolKodu) => {
    const yeniRol = secenekler.Roller.find((item) => item.RolKodu === yeniRolKodu);
    if (!yeniRol) return;
    setRolKodu(yeniRolKodu);
    if (yeniRol.Lokasyonlar) setSeciliLokasyonlar((onceki) => onceki.filter((id) => yeniRol.Lokasyonlar.includes(id)));
    if (!yeniRol.Perspektifler.includes(perspektif)) setPerspektif("yonetim");
  };

  const yilDegisti = useCallback(
    (yil) => {
      setYilYukleniyor(true);
      aylikMaliyetleriGetir({ LokasyonIds: istek?.LokasyonIds ?? [], Yil: yil })
        .then((aylikMaliyetler) => setVeri((onceki) => ({ ...onceki, AylikMaliyetler: aylikMaliyetler })))
        .finally(() => setYilYukleniyor(false));
    },
    [istek]
  );

  const yenile = () => setYenilemeSayaci((onceki) => onceki + 1);

  const panelBaglami = useMemo(() => {
    const secililer = lokasyonlar.filter((item) => seciliLokasyonlar.includes(item.LokasyonID)).map((item) => item.LokasyonAdi);
    return {
      lokasyonEtiketi: secililer.length ? secililer.join(", ") : t("tumLokasyonlar"),
      donemEtiketi: `${donemEtiketi(donem, t)} (${donem.baslangic.format("L")} - ${donem.bitis.format("L")})`,
    };
  }, [lokasyonlar, seciliLokasyonlar, donem, t]);

  const yonetimIcerigi = () => {
    if (hata) {
      return (
        <Result
          status="error"
          title={t("yonetimPaneli.veriAlinamadi")}
          extra={
            <Button type="primary" onClick={yenile}>
              {t("tekrarDene")}
            </Button>
          }
        />
      );
    }
    if (!veri) return <Spin spinning style={{ display: "block", padding: 48 }} />;

    return (
      <Spin spinning={yukleniyor}>
        <div className="space-y-5">
          <KpiKartlari kpi={veri.Kpi} />
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="h-full min-w-0 xl:col-span-7">
              <DonemselMaliyetAnalizi veri={veri.AylikMaliyetler} yilYukleniyor={yilYukleniyor} onYilDegisti={yilDegisti} />
            </div>
            <div className="h-full min-w-0 xl:col-span-5">
              <OperasyonelKontrolOzeti kontroller={veri.KontrolOzeti} />
            </div>
          </div>
          <LokasyonPerformansi veri={veri.LokasyonPerformansi} />
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="h-full min-w-0 xl:col-span-6">
              <FiloVerimliligi veri={veri.FiloVerimliligi} />
            </div>
            <div className="h-full min-w-0 xl:col-span-6">
              <EnvanterOzeti veri={veri.EnvanterOzeti} />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <ArizaAnalizi veri={veri.ArizaAnalizi} />
            <DurusAnalizi veri={veri.DurusAnalizi} />
          </div>
          <EnMaliyetliEkipmanlar veri={veri.EnMaliyetliEkipmanlar} />
          <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
            <div className="h-full min-w-0">
              <GrupMaliyetleri veri={veri.GrupMaliyetleri} />
            </div>
            <div className="h-full min-w-0">
              <GrupKullanimPerformansi veri={veri.GrupKullanimPerformansi} />
            </div>
          </div>
        </div>
      </Spin>
    );
  };

  return (
    <ConfigProvider theme={ANTD_TEMASI}>
      <div className="yonetim-paneli" lang={i18n.language}>
        <PanelBaglami.Provider value={panelBaglami}>
          <DetayYoneticisi temelIstek={istek} lokasyonlar={secenekler.Lokasyonlar}>
            <main className="mx-auto w-full max-w-[1680px] min-w-0 flex-1 space-y-5 p-[5px]">
              <DashboardBasligi
                sonGuncelleme={veri?.SonGuncelleme}
                perspektif={perspektif}
                onPerspektifDegisti={setPerspektif}
                roller={secenekler.Roller}
                rol={rol}
                onRolDegisti={rolDegisti}
                onYenile={yenile}
              />
              <FiltreCubugu lokasyonlar={lokasyonlar} seciliLokasyonlar={seciliLokasyonlar} onLokasyonlarDegisti={setSeciliLokasyonlar} donem={donem} onDonemDegisti={setDonem} />
              {perspektif === "yonetim" ? yonetimIcerigi() : <PerspektifHazirlaniyor perspektif={perspektif} onYonetimeDon={() => setPerspektif("yonetim")} />}
            </main>
          </DetayYoneticisi>
        </PanelBaglami.Provider>
      </div>
    </ConfigProvider>
  );
}

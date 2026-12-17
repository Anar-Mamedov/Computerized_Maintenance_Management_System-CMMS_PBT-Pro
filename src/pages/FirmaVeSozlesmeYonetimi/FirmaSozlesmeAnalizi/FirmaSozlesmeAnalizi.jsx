import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ConfigProvider, Spin, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuBuilding2, LuCalendarClock, LuCheckCircle2, LuClock, LuFileText } from "react-icons/lu";
import { FS_TEMA } from "../ortak/components/tema";
import KpiKarti from "../ortak/components/KpiKarti";
import useListeVerisi from "../ortak/useListeVerisi";
import { analizGetir, hataMetni, suresiYaklasanlariGetir } from "../ortak/firmaSozlesmeServisi";
import AnalizFiltresi from "./components/AnalizFiltresi";
import DurumDagilimi from "./components/DurumDagilimi";
import TipDagilimi from "./components/TipDagilimi";
import BitisTakvimi from "./components/BitisTakvimi";
import SuresiYaklasanlar from "./components/SuresiYaklasanlar";
import EnYuksekBedelliFirmalar from "./components/EnYuksekBedelliFirmalar";
import LokasyonDagilimi from "./components/LokasyonDagilimi";
import KpiDetayModali from "./components/KpiDetayModali";
import { ANALIZ_FILTRE_VARSAYILANLARI, VARSAYILAN_YAKLASAN_GUN, analizFiltreGovdesi } from "./analizGovdesi";
import "../ortak/firmaSozlesme.css";
import "./analiz.css";

/**
 * Firma ve Sözleşme Analizleri (doküman 4. bölüm). Filtre değişince tüm dashboard tek istekte (GetAnaliz) gelir;
 * Süresi Yaklaşanlar'ın gün seçimi değişince yalnız o liste GetSuresiYaklasanlar ile yenilenir. KPI kartları liste
 * penceresini açar. Oranlar, paylar ve toplamlar backend'den hazır gelir; istemcide hesap yapılmaz.
 */
export default function FirmaSozlesmeAnalizi() {
  const { t } = useTranslation();
  const filtreFormu = useForm({ defaultValues: ANALIZ_FILTRE_VARSAYILANLARI });
  const filtre = filtreFormu.watch();
  // Filtre nesnesi her render'da yenidir; gövde yalnızca değerler (JSON içeriği) değişince yeniden kurulur.
  const filtreAnahtari = JSON.stringify(analizFiltreGovdesi(filtre));
  const filtreGovdesi = useMemo(() => ({ ...JSON.parse(filtreAnahtari), YaklasanGun: VARSAYILAN_YAKLASAN_GUN }), [filtreAnahtari]);
  const analiz = useListeVerisi(analizGetir, filtreGovdesi);

  const [yaklasanGun, setYaklasanGun] = useState(VARSAYILAN_YAKLASAN_GUN);
  const [yaklasan, setYaklasan] = useState({ liste: null, yukleniyor: false });
  const [acikKart, setAcikKart] = useState(null);
  // Drawer'da firma / sözleşme kaydedilince analiz ve (başka gün seçiliyse) süresi yaklaşanlar listesi yeniden alınır.
  const [kayitSurumu, setKayitSurumu] = useState(0);
  const analiziYenile = analiz.yenile;
  const kayitDegisti = useCallback(() => {
    analiziYenile();
    setKayitSurumu((surum) => surum + 1);
  }, [analiziYenile]);

  // Varsayılan gün GetAnaliz cevabındaki listeyi kullanır; başka gün seçilince yalnız liste ayrıca alınır.
  useEffect(() => {
    if (yaklasanGun === VARSAYILAN_YAKLASAN_GUN) {
      setYaklasan({ liste: null, yukleniyor: false });
      return undefined;
    }
    let iptal = false;
    setYaklasan((onceki) => ({ ...onceki, yukleniyor: true }));
    suresiYaklasanlariGetir({ ...filtreGovdesi, YaklasanGun: yaklasanGun })
      .then((yanit) => !iptal && setYaklasan({ liste: yanit.data || [], yukleniyor: false }))
      .catch((hata) => {
        if (iptal) return;
        setYaklasan({ liste: [], yukleniyor: false });
        message.error(hataMetni(hata, t));
      });
    return () => {
      iptal = true;
    };
  }, [yaklasanGun, filtreGovdesi, kayitSurumu, t]);

  // Uygulamadaki gibi hata ekranın üstünde antd mesajıyla çıkar.
  useEffect(() => {
    if (analiz.hata) message.error(hataMetni(analiz.hata, t));
  }, [analiz.hata, t]);

  const veri = analiz.yanit?.data;
  const kpi = veri?.kpi || {};
  const yaklasanlar = yaklasanGun === VARSAYILAN_YAKLASAN_GUN ? veri?.suresiYaklasanlar || [] : yaklasan.liste || [];

  const sifirla = () => {
    filtreFormu.reset(ANALIZ_FILTRE_VARSAYILANLARI);
    setYaklasanGun(VARSAYILAN_YAKLASAN_GUN);
  };

  return (
    <ConfigProvider theme={FS_TEMA}>
      <div className="fs-modul fs-tokenlar">
        <FormProvider {...filtreFormu}>
          <AnalizFiltresi onSifirla={sifirla} />
        </FormProvider>

        <Spin spinning={analiz.yukleniyor}>
          <div className="fs-kpi-grid fs-kpi-grid--bes">
            <KpiKarti etiket={t("firmaSozlesme.analiz.kpi.aktifFirma")} deger={kpi.AktifSozlesmeliFirma} ikon={LuBuilding2} ton="info" onClick={() => setAcikKart("FIRMA")} />
            <KpiKarti etiket={t("firmaSozlesme.sozlesme.kpi.toplam")} deger={kpi.ToplamSozlesme} ikon={LuFileText} ton="purple" onClick={() => setAcikKart("TUMU")} />
            <KpiKarti etiket={t("firmaSozlesme.sozlesme.kpi.aktif")} deger={kpi.AktifSozlesme} ikon={LuCheckCircle2} ton="success" onClick={() => setAcikKart("AKTIF")} />
            <KpiKarti etiket={t("firmaSozlesme.sozlesme.kpi.otuzGun")} deger={kpi.OtuzGunIcindeBitecek} ikon={LuCalendarClock} ton="warning" onClick={() => setAcikKart("YAKLASAN")} />
            <KpiKarti etiket={t("firmaSozlesme.sozlesme.kpi.suresiDolan")} deger={kpi.SuresiDolan} ikon={LuClock} ton="danger" onClick={() => setAcikKart("SURESI_DOLDU")} />
          </div>

          <div className="fs-analysis-grid">
            <DurumDagilimi dagilim={veri?.durumDagilimi || []} />
            <TipDagilimi dagilim={veri?.tipDagilimi || []} />
            <BitisTakvimi aylar={veri?.bitisTakvimi || []} />
            <SuresiYaklasanlar sozlesmeler={yaklasanlar} gun={yaklasanGun} onGun={setYaklasanGun} yukleniyor={yaklasan.yukleniyor} onKayitDegisti={kayitDegisti} />
            <EnYuksekBedelliFirmalar ozet={veri?.enYuksekBedelliFirmalar} />
            <LokasyonDagilimi lokasyonlar={veri?.lokasyonDagilimi || []} />
          </div>
        </Spin>

        <KpiDetayModali kart={acikKart} filtre={filtreGovdesi} onKapat={() => setAcikKart(null)} onKayitDegisti={kayitDegisti} />
      </div>
    </ConfigProvider>
  );
}

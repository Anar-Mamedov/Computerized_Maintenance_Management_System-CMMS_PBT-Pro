import React, { useEffect, useMemo, useState } from "react";
import { ConfigProvider, Grid, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuCalendarClock, LuCheckCircle2, LuClock, LuFileText, LuSettings2, LuX } from "react-icons/lu";
import { FS_TEMA } from "../../ortak/components/tema";
import KpiKarti from "../../ortak/components/KpiKarti";
import ListeAracCubugu from "../../ortak/components/ListeAracCubugu";
import ListeTablosu from "../../ortak/components/ListeTablosu";
import Sayfalama from "../../ortak/components/Sayfalama";
import OnayModali from "../../ortak/components/OnayModali";
import useListeVerisi from "../../ortak/useListeVerisi";
import useSayfaliListe from "../../ortak/useSayfaliListe";
import { hataMetni, sozlesmeExcelGetir, sozlesmeListesiGetir, sozlesmeOzetiGetir, sozlesmeSil } from "../../ortak/firmaSozlesmeServisi";
import useDebounce from "../../../../hooks/useDebounce";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import SozlesmeFiltreleri from "./SozlesmeFiltreleri";
import useSozlesmeKolonlari from "./useSozlesmeKolonlari";
import { sozlesmeleriExceleYaz } from "./sozlesmeExceli";
import { SOZLESME_FILTRE_VARSAYILANLARI, sozlesmeFiltreGovdesi, sozlesmeFiltresiVar } from "./sozlesmeListeGovdesi";
import SozlesmeTipiModali from "../SozlesmeTipleri/SozlesmeTipiModali";
import { YENI_SOZLESME, sozlesmeDetayYolu } from "../sozlesmeYollari";
import { firmaDetayYolu } from "../../FirmaTanimlari/firmaYollari";
import "../../ortak/firmaSozlesme.css";

const VARSAYILAN_SIRALAMA = { SortField: "CAS_BITIS_TARIH", SortDir: "asc" };

/**
 * Firma Sözleşmeleri listesi. Üstteki 4 KPI kartı listeden ayrı (GetSozlesmeOzet), aynı filtre gövdesiyle gelir.
 * Seçili sözleşmeler için Düzenle, Firma Kartını Aç, Seçilenleri İndir ve Sil; araç çubuğunda Sözleşme Tipleri.
 */
export default function SozlesmeListesi() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const paraBirimi = useParaBirimi();
  const govdeKayar = Boolean(Grid.useBreakpoint().lg);
  const filtreFormu = useForm({ defaultValues: SOZLESME_FILTRE_VARSAYILANLARI });
  const filtre = filtreFormu.watch();
  const gecikmeliArama = useDebounce(filtre.arama, 400);
  // Filtre nesnesi her render'da yenidir; gövde yalnızca değerler (JSON içeriği) değişince yeniden kurulur.
  const filtreAnahtari = JSON.stringify(sozlesmeFiltreGovdesi({ ...filtre, arama: gecikmeliArama }));
  const filtreGovdesi = useMemo(() => JSON.parse(filtreAnahtari), [filtreAnahtari]);
  const liste = useSayfaliListe(filtreGovdesi, VARSAYILAN_SIRALAMA);
  const listeVerisi = useListeVerisi(sozlesmeListesiGetir, liste.govde);
  const ozetVerisi = useListeVerisi(sozlesmeOzetiGetir, filtreGovdesi);

  const [filtreAcik, setFiltreAcik] = useState(false);
  const [sektorGoster, setSektorGoster] = useState(false);
  const [seciliAnahtarlar, setSeciliAnahtarlar] = useState([]);
  const [uyari, setUyari] = useState("");
  const [silinecekler, setSilinecekler] = useState([]);
  const [islemSuruyor, setIslemSuruyor] = useState(false);
  const [indiriliyor, setIndiriliyor] = useState(false);
  const [tipModaliAcik, setTipModaliAcik] = useState(false);

  const satirlar = useMemo(
    () => (listeVerisi.yanit?.data || []).map((satir, sira) => ({ ...satir, clientKey: `${satir.TB_CARI_SOZLESME_ID}-${sira}` })),
    [listeVerisi.yanit]
  );
  const ozet = ozetVerisi.yanit?.data || {};
  const toplam = listeVerisi.yanit?.pagination?.TotalRecords ?? 0;
  const kolonlar = useSozlesmeKolonlari(liste.siralama, liste.setSiralama, sektorGoster);

  useEffect(() => {
    setSeciliAnahtarlar([]);
  }, [satirlar]);

  useEffect(() => {
    setUyari("");
  }, [filtreGovdesi]);

  useEffect(() => {
    const hata = listeVerisi.hata || ozetVerisi.hata;
    if (hata) setUyari(hataMetni(hata, t));
  }, [listeVerisi.hata, ozetVerisi.hata, t]);

  const seciliSatirlar = satirlar.filter((satir) => seciliAnahtarlar.includes(satir.clientKey));
  const seciliIdler = seciliSatirlar.map((satir) => satir.TB_CARI_SOZLESME_ID);
  const tekSecili = seciliSatirlar.length === 1 ? seciliSatirlar[0] : null;

  const yenile = () => {
    listeVerisi.yenile();
    ozetVerisi.yenile();
  };

  const indir = async () => {
    setIndiriliyor(true);
    try {
      const sonuc = await sozlesmeExcelGetir({ ...liste.govde, IsExcel: true });
      sozlesmeleriExceleYaz({ satirlar: sonuc.data || [], seciliIdler, t, dil: i18n.language, paraBirimi });
    } catch (indirmeHatasi) {
      message.error(hataMetni(indirmeHatasi, t));
    } finally {
      setIndiriliyor(false);
    }
  };

  const sil = async () => {
    setIslemSuruyor(true);
    try {
      const sonuc = await sozlesmeSil(silinecekler);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      setUyari("");
      yenile();
    } catch (islemHatasi) {
      setUyari(hataMetni(islemHatasi, t));
    } finally {
      setSilinecekler([]);
      setIslemSuruyor(false);
    }
  };

  const menuOgeleri = [
    { key: "duzenle", label: t("firmaSozlesme.duzenle"), disabled: !tekSecili },
    { key: "firmaKarti", label: t("firmaSozlesme.sozlesme.firmaKartiniAc"), disabled: !tekSecili?.CAS_CARI_ID },
    { key: "indir", label: t("firmaSozlesme.sozlesme.secilenleriIndir"), disabled: indiriliyor },
    { key: "sil", label: t("firmaSozlesme.sil"), disabled: islemSuruyor },
    { type: "divider" },
    { key: "secimiTemizle", label: t("firmaSozlesme.secimiTemizle") },
  ];

  const menuSecildi = (anahtar) => {
    if (anahtar === "duzenle") navigate(sozlesmeDetayYolu(tekSecili.TB_CARI_SOZLESME_ID));
    if (anahtar === "firmaKarti") navigate(firmaDetayYolu(tekSecili.CAS_CARI_ID, { sekme: "sozlesmeler" }));
    if (anahtar === "indir") indir();
    if (anahtar === "sil") setSilinecekler(seciliIdler);
    if (anahtar === "secimiTemizle") setSeciliAnahtarlar([]);
  };

  return (
    <ConfigProvider theme={FS_TEMA}>
      <div className={`fs-modul fs-tokenlar fs-modul--liste ${govdeKayar ? "fs-modul--sabit" : ""}`}>
        <div className="fs-kpi-grid">
          <KpiKarti etiket={t("firmaSozlesme.sozlesme.kpi.toplam")} deger={ozet.ToplamSozlesme} ikon={LuFileText} ton="info" />
          <KpiKarti etiket={t("firmaSozlesme.sozlesme.kpi.aktif")} deger={ozet.AktifSozlesme} ikon={LuCheckCircle2} ton="success" />
          <KpiKarti etiket={t("firmaSozlesme.sozlesme.kpi.otuzGun")} deger={ozet.OtuzGunIcindeBitecek} ikon={LuCalendarClock} ton="warning" />
          <KpiKarti etiket={t("firmaSozlesme.sozlesme.kpi.suresiDolan")} deger={ozet.SuresiDolan} ikon={LuClock} ton="danger" />
        </div>

        <section className="fs-surface fs-liste-yuzeyi">
          <FormProvider {...filtreFormu}>
            <ListeAracCubugu
              filtreAcik={filtreAcik}
              filtreVar={sozlesmeFiltresiVar(filtre)}
              onFiltre={() => setFiltreAcik((acik) => !acik)}
              onIndir={indir}
              indiriliyor={indiriliyor}
              seciliSayisi={seciliIdler.length}
              menuOgeleri={menuOgeleri}
              onMenu={menuSecildi}
              onEkle={() => navigate(sozlesmeDetayYolu(YENI_SOZLESME))}
              ekDugmeler={
                <button type="button" className="fs-button" onClick={() => setTipModaliAcik(true)}>
                  <LuSettings2 size={15} />
                  <span>{t("firmaSozlesme.tip.baslik")}</span>
                </button>
              }
            />
            {filtreAcik && (
              <SozlesmeFiltreleri onTemizle={() => filtreFormu.reset(SOZLESME_FILTRE_VARSAYILANLARI)} sektorGoster={sektorGoster} onSektorGoster={setSektorGoster} />
            )}
          </FormProvider>

          {uyari && (
            <div className="fs-error-message" role="alert">
              {uyari}
              <button type="button" className="fs-icon-button" aria-label={t("firmaSozlesme.uyariyiKapat")} onClick={() => setUyari("")}>
                <LuX size={16} />
              </button>
            </div>
          )}

          <ListeTablosu
            kolonlar={kolonlar}
            satirlar={satirlar}
            yukleniyor={listeVerisi.yukleniyor}
            seciliAnahtarlar={seciliAnahtarlar}
            onSecimDegistir={setSeciliAnahtarlar}
            govdeKayar={govdeKayar}
            bosBaslik={t("firmaSozlesme.kayitBulunamadi")}
            bosMetin={t("firmaSozlesme.kayitBulunamadiMetni")}
          />

          <Sayfalama
            sayfa={liste.sayfa}
            sayfaBoyutu={liste.sayfaBoyutu}
            toplam={toplam}
            seciliSayisi={seciliIdler.length}
            onSayfa={liste.setSayfa}
            onSayfaBoyutu={liste.setSayfaBoyutu}
          />
        </section>

        <OnayModali
          acik={silinecekler.length > 0}
          baslik={t("firmaSozlesme.sozlesme.silBaslik")}
          metin={t("firmaSozlesme.sozlesme.silMetni", { sayi: silinecekler.length })}
          onayMetni={t("firmaSozlesme.sil")}
          yukleniyor={islemSuruyor}
          onOnay={sil}
          onKapat={() => setSilinecekler([])}
        />
        <SozlesmeTipiModali acik={tipModaliAcik} onKapat={() => setTipModaliAcik(false)} />
      </div>
    </ConfigProvider>
  );
}

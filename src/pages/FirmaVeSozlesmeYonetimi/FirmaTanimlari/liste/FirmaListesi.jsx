import React, { useEffect, useMemo, useState } from "react";
import { ConfigProvider, Grid, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuBuilding2, LuCheckCircle2, LuFileText, LuX, LuXCircle } from "react-icons/lu";
import { FS_TEMA } from "../../ortak/components/tema";
import KpiKarti from "../../ortak/components/KpiKarti";
import ListeAracCubugu from "../../ortak/components/ListeAracCubugu";
import ListeTablosu from "../../ortak/components/ListeTablosu";
import Sayfalama from "../../ortak/components/Sayfalama";
import OnayModali from "../../ortak/components/OnayModali";
import useListeVerisi from "../../ortak/useListeVerisi";
import useSayfaliListe from "../../ortak/useSayfaliListe";
import { firmaDurumuGuncelle, firmaExcelGetir, firmaListesiGetir, firmaSil, hataMetni } from "../../ortak/firmaSozlesmeServisi";
import useDebounce from "../../../../hooks/useDebounce";
import FirmaFiltreleri from "./FirmaFiltreleri";
import useFirmaKolonlari from "./useFirmaKolonlari";
import { firmalariExceleYaz } from "./firmaExceli";
import { FIRMA_FILTRE_VARSAYILANLARI, firmaFiltreGovdesi, firmaFiltresiVar } from "./firmaListeGovdesi";
import { YENI_FIRMA, firmaDetayYolu } from "../firmaYollari";
import "../../ortak/firmaSozlesme.css";

const VARSAYILAN_SIRALAMA = { SortField: "CAR_TANIM", SortDir: "asc" };

/**
 * Firma Tanımları (Firmalar) listesi: KPI kartları ve sayfalama tek istekte (GetFirmaList) filtrelere göre gelir.
 * Seçili firmalar için Düzenle, İlgili Kişiler, Sözleşmeler, Aktifleştir, Pasife Al ve Sil işlemleri.
 */
export default function FirmaListesi() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const govdeKayar = Boolean(Grid.useBreakpoint().lg);
  const filtreFormu = useForm({ defaultValues: FIRMA_FILTRE_VARSAYILANLARI });
  const filtre = filtreFormu.watch();
  const gecikmeliArama = useDebounce(filtre.arama, 400);
  // Filtre nesnesi her render'da yenidir; gövde yalnızca değerler (JSON içeriği) değişince yeniden kurulur.
  const filtreAnahtari = JSON.stringify(firmaFiltreGovdesi({ ...filtre, arama: gecikmeliArama }));
  const filtreGovdesi = useMemo(() => JSON.parse(filtreAnahtari), [filtreAnahtari]);
  const liste = useSayfaliListe(filtreGovdesi, VARSAYILAN_SIRALAMA);
  const { yanit, yukleniyor, hata, yenile } = useListeVerisi(firmaListesiGetir, liste.govde);

  const [filtreAcik, setFiltreAcik] = useState(false);
  const [seciliAnahtarlar, setSeciliAnahtarlar] = useState([]);
  const [uyari, setUyari] = useState("");
  const [silinecekler, setSilinecekler] = useState([]);
  const [islemSuruyor, setIslemSuruyor] = useState(false);
  const [indiriliyor, setIndiriliyor] = useState(false);

  const satirlar = useMemo(() => (yanit?.data || []).map((satir, sira) => ({ ...satir, clientKey: `${satir.TB_CARI_ID}-${sira}` })), [yanit]);
  const ozet = yanit?.ozet || {};
  const toplam = yanit?.pagination?.TotalRecords ?? 0;
  const kolonlar = useFirmaKolonlari(liste.siralama, liste.setSiralama);

  // Liste yenilenince (filtre, sıralama, sayfa) seçim ve uyarı sıfırlanır.
  useEffect(() => {
    setSeciliAnahtarlar([]);
  }, [satirlar]);

  useEffect(() => {
    setUyari("");
  }, [filtreGovdesi]);

  useEffect(() => {
    if (hata) setUyari(hataMetni(hata, t));
  }, [hata, t]);

  const seciliIdler = satirlar.filter((satir) => seciliAnahtarlar.includes(satir.clientKey)).map((satir) => satir.TB_CARI_ID);
  const tekSecili = seciliIdler.length === 1 ? seciliIdler[0] : null;

  const durumuDegistir = async (aktif) => {
    setIslemSuruyor(true);
    try {
      const sonuc = await firmaDurumuGuncelle(seciliIdler, aktif);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      setUyari("");
      yenile();
    } catch (islemHatasi) {
      setUyari(hataMetni(islemHatasi, t));
    } finally {
      setIslemSuruyor(false);
    }
  };

  const sil = async () => {
    setIslemSuruyor(true);
    try {
      const sonuc = await firmaSil(silinecekler);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      setUyari("");
      setSilinecekler([]);
      yenile();
    } catch (islemHatasi) {
      setSilinecekler([]);
      setUyari(hataMetni(islemHatasi, t));
    } finally {
      setIslemSuruyor(false);
    }
  };

  const indir = async () => {
    setIndiriliyor(true);
    try {
      const sonuc = await firmaExcelGetir({ ...liste.govde, IsExcel: true });
      firmalariExceleYaz({ satirlar: sonuc.data || [], seciliIdler, t });
    } catch (indirmeHatasi) {
      message.error(hataMetni(indirmeHatasi, t));
    } finally {
      setIndiriliyor(false);
    }
  };

  const menuOgeleri = [
    { key: "duzenle", label: t("firmaSozlesme.duzenle"), disabled: !tekSecili },
    { key: "ilgiliKisiler", label: t("firmaSozlesme.firma.sekme.ilgiliKisiler"), disabled: !tekSecili },
    { key: "sozlesmeler", label: t("firmaSozlesme.firma.sekme.sozlesmeler"), disabled: !tekSecili },
    { key: "aktiflestir", label: t("firmaSozlesme.firma.aktiflestir"), disabled: islemSuruyor },
    { key: "pasifeAl", label: t("firmaSozlesme.firma.pasifeAl"), disabled: islemSuruyor },
    { key: "sil", label: t("firmaSozlesme.sil"), disabled: islemSuruyor },
    { type: "divider" },
    { key: "secimiTemizle", label: t("firmaSozlesme.secimiTemizle") },
  ];

  const menuSecildi = (anahtar) => {
    if (anahtar === "duzenle") navigate(firmaDetayYolu(tekSecili));
    if (anahtar === "ilgiliKisiler") navigate(firmaDetayYolu(tekSecili, { sekme: "ilgiliKisiler" }));
    if (anahtar === "sozlesmeler") navigate(firmaDetayYolu(tekSecili, { sekme: "sozlesmeler" }));
    if (anahtar === "aktiflestir") durumuDegistir(true);
    if (anahtar === "pasifeAl") durumuDegistir(false);
    if (anahtar === "sil") setSilinecekler(seciliIdler);
    if (anahtar === "secimiTemizle") setSeciliAnahtarlar([]);
  };

  return (
    <ConfigProvider theme={FS_TEMA}>
      <div className={`fs-modul fs-tokenlar fs-modul--liste ${govdeKayar ? "fs-modul--sabit" : ""}`}>
        <div className="fs-kpi-grid">
          <KpiKarti etiket={t("firmaSozlesme.firma.kpi.toplam")} deger={ozet.ToplamFirma} ikon={LuBuilding2} ton="info" />
          <KpiKarti etiket={t("firmaSozlesme.firma.kpi.aktif")} deger={ozet.AktifFirma} ikon={LuCheckCircle2} ton="success" />
          <KpiKarti etiket={t("firmaSozlesme.firma.kpi.pasif")} deger={ozet.PasifFirma} ikon={LuXCircle} ton="neutral" />
          <KpiKarti etiket={t("firmaSozlesme.firma.kpi.aktifSozlesme")} deger={ozet.AktifSozlesme} ikon={LuFileText} ton="purple" />
        </div>

        <section className="fs-surface fs-liste-yuzeyi">
          <FormProvider {...filtreFormu}>
            <ListeAracCubugu
              filtreAcik={filtreAcik}
              filtreVar={firmaFiltresiVar(filtre)}
              onFiltre={() => setFiltreAcik((acik) => !acik)}
              onIndir={indir}
              indiriliyor={indiriliyor}
              seciliSayisi={seciliIdler.length}
              menuOgeleri={menuOgeleri}
              onMenu={menuSecildi}
              onEkle={() => navigate(firmaDetayYolu(YENI_FIRMA))}
            />
            {filtreAcik && <FirmaFiltreleri onTemizle={() => filtreFormu.reset(FIRMA_FILTRE_VARSAYILANLARI)} />}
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
            yukleniyor={yukleniyor}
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
          baslik={t("firmaSozlesme.firma.silBaslik")}
          metin={t("firmaSozlesme.firma.silMetni", { sayi: silinecekler.length })}
          onayMetni={t("firmaSozlesme.sil")}
          yukleniyor={islemSuruyor}
          onOnay={sil}
          onKapat={() => setSilinecekler([])}
        />
      </div>
    </ConfigProvider>
  );
}

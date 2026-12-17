import React, { useEffect, useMemo, useState } from "react";
import { ConfigProvider, Grid, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuBuilding2, LuCheckCircle2, LuFileText, LuXCircle } from "react-icons/lu";
import { FS_TEMA } from "../../ortak/components/tema";
import KpiKarti from "../../ortak/components/KpiKarti";
import ListeAracCubugu from "../../ortak/components/ListeAracCubugu";
import ListeTablosu from "../../ortak/components/ListeTablosu";
import Sayfalama from "../../ortak/components/Sayfalama";
import useListeVerisi from "../../ortak/useListeVerisi";
import useSayfaliListe from "../../ortak/useSayfaliListe";
import useKayitDrawer from "../../ortak/useKayitDrawer";
import { firmaDurumuGuncelle, firmaExcelGetir, firmaListesiGetir, firmaSil, hataMetni } from "../../ortak/firmaSozlesmeServisi";
import useDebounce from "../../../../hooks/useDebounce";
import FirmaFiltreleri from "./FirmaFiltreleri";
import useFirmaKolonlari from "./useFirmaKolonlari";
import { firmalariExceleYaz } from "./firmaExceli";
import { FIRMA_FILTRE_VARSAYILANLARI, firmaFiltreGovdesi, firmaFiltresiVar } from "./firmaListeGovdesi";
import FirmaDrawer from "../Detay/FirmaDrawer";
import "../../ortak/firmaSozlesme.css";

const VARSAYILAN_SIRALAMA = { SortField: "CAR_TANIM", SortDir: "asc" };

/**
 * Firma Tanımları (Firmalar) listesi: KPI kartları ve sayfalama tek istekte (GetFirmaList) filtrelere göre gelir.
 * Seçili firmalar için Düzenle, İlgili Kişiler, Sözleşmeler, Aktifleştir, Pasife Al ve Sil işlemleri. Ekleme ve
 * düzenleme, liste yerinde kalırken sağdan açılan firma drawer'ındadır (uygulamadaki diğer ekranlar gibi).
 */
export default function FirmaListesi() {
  const { t } = useTranslation();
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
  const [islemSuruyor, setIslemSuruyor] = useState(false);
  const [indiriliyor, setIndiriliyor] = useState(false);
  const firmaDrawer = useKayitDrawer();

  const satirlar = useMemo(() => (yanit?.data || []).map((satir, sira) => ({ ...satir, clientKey: `${satir.TB_CARI_ID}-${sira}` })), [yanit]);
  const ozet = yanit?.ozet || {};
  const toplam = yanit?.pagination?.TotalRecords ?? 0;
  const kolonlar = useFirmaKolonlari(liste.siralama, liste.setSiralama, firmaDrawer.ac);

  // Liste yenilenince (filtre, sıralama, sayfa) seçim sıfırlanır.
  useEffect(() => {
    setSeciliAnahtarlar([]);
  }, [satirlar]);

  useEffect(() => {
    if (hata) message.error(hataMetni(hata, t));
  }, [hata, t]);

  const seciliIdler = satirlar.filter((satir) => seciliAnahtarlar.includes(satir.clientKey)).map((satir) => satir.TB_CARI_ID);
  const tekSecili = seciliIdler.length === 1 ? seciliIdler[0] : null;

  const durumuDegistir = async (aktif) => {
    setIslemSuruyor(true);
    try {
      const sonuc = await firmaDurumuGuncelle(seciliIdler, aktif);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      yenile();
    } catch (islemHatasi) {
      message.error(hataMetni(islemHatasi, t));
    } finally {
      setIslemSuruyor(false);
    }
  };

  const sil = async () => {
    setIslemSuruyor(true);
    try {
      const sonuc = await firmaSil(seciliIdler);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      yenile();
    } catch (islemHatasi) {
      message.error(hataMetni(islemHatasi, t));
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
    { key: "sil", label: t("firmaSozlesme.sil"), disabled: islemSuruyor, silmeOnayi: t("firmaSozlesme.firma.silMetni", { sayi: seciliIdler.length }) },
    { type: "divider" },
    { key: "secimiTemizle", label: t("firmaSozlesme.secimiTemizle") },
  ];

  const menuSecildi = (anahtar) => {
    if (anahtar === "duzenle") firmaDrawer.ac({ firmaId: tekSecili });
    if (anahtar === "ilgiliKisiler") firmaDrawer.ac({ firmaId: tekSecili, baslangicSekmesi: "ilgiliKisiler" });
    if (anahtar === "sozlesmeler") firmaDrawer.ac({ firmaId: tekSecili, baslangicSekmesi: "sozlesmeler" });
    if (anahtar === "aktiflestir") durumuDegistir(true);
    if (anahtar === "pasifeAl") durumuDegistir(false);
    if (anahtar === "sil") sil();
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
              onEkle={() => firmaDrawer.ac()}
            />
            {filtreAcik && <FirmaFiltreleri onTemizle={() => filtreFormu.reset(FIRMA_FILTRE_VARSAYILANLARI)} />}
          </FormProvider>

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

        <FirmaDrawer key={firmaDrawer.anahtar} acik={firmaDrawer.acik} {...firmaDrawer.secenekler} onKapat={firmaDrawer.kapat} onKaydedildi={yenile} />
      </div>
    </ConfigProvider>
  );
}

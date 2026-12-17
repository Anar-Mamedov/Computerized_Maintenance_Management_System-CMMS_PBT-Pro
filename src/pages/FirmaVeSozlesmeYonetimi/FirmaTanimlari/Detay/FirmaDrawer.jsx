import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Spin, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuBuilding2 } from "react-icons/lu";
import KayitDrawer from "../../ortak/components/KayitDrawer";
import SekmeCubugu from "../../ortak/components/SekmeCubugu";
import BosDurum from "../../ortak/components/BosDurum";
import OzelAlanlar from "../../ortak/components/OzelAlanlar";
import EkDosyalar from "../../ortak/components/EkDosyalar";
import Textarea from "../../../../utils/components/Form/Textarea";
import Alan from "../../ortak/components/Alan";
import { firmaGetir, firmaKaydet, hataMetni, ilgiliKisileriGetir } from "../../ortak/firmaSozlesmeServisi";
import { firmaFormunaCevir, firmaKayitGovdesi } from "./firmaFormu";
import FirmaGenelKarti from "./components/FirmaGenelKarti";
import IletisimBilgileri from "./components/IletisimBilgileri";
import IlgiliKisiler from "./components/IlgiliKisiler";
import FirmaSozlesmeleri from "./components/FirmaSozlesmeleri";

const SEKMELER = ["iletisim", "ilgiliKisiler", "sozlesmeler", "ozelAlanlar", "belgeler", "resimler", "aciklama"];

/**
 * Firma ekleme ve güncelleme drawer'ı (firmaId yoksa "Yeni Firma"). Veri GetFirmaById + GetFirmaIlgiliKisiList'ten
 * gelir, AddUpdateFirma ile tek istekte (ilgili kişilerle birlikte) kaydedilir. Kayıtlı firma kaydedilince drawer
 * kapanır; yeni firma kaydedilince belge, resim ve sözleşme sekmeleri kullanılabilsin diye o kaydın düzenlemesine geçer.
 */
export default function FirmaDrawer({ acik, firmaId: acilanFirmaId = null, baslangicSekmesi = "iletisim", yalnizAktifSozlesmeler = false, onKapat, onKaydedildi }) {
  const { t } = useTranslation();
  const [firmaId, setFirmaId] = useState(acilanFirmaId);
  // Backend'in ilk kayda verdiği ID 0 da bir kayıttır; yalnızca ID verilmeden açılan drawer yeni kayıttır.
  const yeniKayit = firmaId === null;
  const [aktifSekme, setAktifSekme] = useState(SEKMELER.includes(baslangicSekmesi) ? baslangicSekmesi : "iletisim");

  const form = useForm({ defaultValues: firmaFormunaCevir() });
  const [orijinal, setOrijinal] = useState(null);
  const [yukleme, setYukleme] = useState({ yukleniyor: acilanFirmaId !== null, bulunamadi: false });
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [sozlesmeSayisi, setSozlesmeSayisi] = useState(0);

  useEffect(() => {
    if (!acik || yeniKayit) return undefined;
    let iptal = false;
    setYukleme({ yukleniyor: true, bulunamadi: false });
    Promise.all([firmaGetir(firmaId), ilgiliKisileriGetir(firmaId)])
      .then(([firmaYaniti, kisiYaniti]) => {
        if (iptal) return;
        const firma = firmaYaniti.data;
        if (!firma) {
          setYukleme({ yukleniyor: false, bulunamadi: true });
          return;
        }
        setOrijinal(firma);
        setSozlesmeSayisi(firma.SOZLESME_SAYISI ?? 0);
        form.reset(firmaFormunaCevir(firma, kisiYaniti.data || []));
        setYukleme({ yukleniyor: false, bulunamadi: false });
      })
      .catch((hata) => {
        if (iptal) return;
        message.error(hataMetni(hata, t));
        setYukleme({ yukleniyor: false, bulunamadi: true });
      });
    return () => {
      iptal = true;
    };
    // form nesnesi sabittir; yalnızca açılan kayıt değişince yeniden yüklenir.
  }, [acik, firmaId, yeniKayit, form, t]);

  const kaydet = form.handleSubmit(
    async (degerler) => {
      setKaydediliyor(true);
      try {
        const sonuc = await firmaKaydet(firmaKayitGovdesi(degerler, orijinal || {}));
        message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
        form.reset(degerler);
        onKaydedildi?.();
        if (yeniKayit && sonuc.id) setFirmaId(sonuc.id);
        else onKapat();
      } catch (hata) {
        message.error(hataMetni(hata, t));
      } finally {
        setKaydediliyor(false);
      }
    },
    () => message.warning(t("firmaSozlesme.zorunluAlanlarEksik"))
  );

  const ilgiliKisiSayisi = form.watch("ilgiliKisiler")?.length ?? 0;
  const sekmeler = [
    { anahtar: "iletisim", etiket: t("firmaSozlesme.firma.sekme.iletisim") },
    { anahtar: "ilgiliKisiler", etiket: t("firmaSozlesme.firma.sekme.ilgiliKisiler"), sayi: ilgiliKisiSayisi },
    { anahtar: "sozlesmeler", etiket: t("firmaSozlesme.firma.sekme.sozlesmeler"), sayi: sozlesmeSayisi },
    { anahtar: "ozelAlanlar", etiket: t("firmaSozlesme.ozelAlanlar") },
    { anahtar: "belgeler", etiket: t("firmaSozlesme.ekliBelgeler"), sayi: orijinal?.BELGE_SAYISI ?? 0 },
    { anahtar: "resimler", etiket: t("firmaSozlesme.firma.sekme.resimler"), sayi: orijinal?.RESIM_SAYISI ?? 0 },
    { anahtar: "aciklama", etiket: t("firmaSozlesme.aciklama") },
  ];

  const sekmeIcerigi = () => {
    if (aktifSekme === "ilgiliKisiler") return <IlgiliKisiler />;
    if (aktifSekme === "sozlesmeler")
      return (
        <FirmaSozlesmeleri
          firmaId={firmaId}
          firmaAktif={Boolean(orijinal?.CAR_AKTIF)}
          baslangictaYalnizAktif={yalnizAktifSozlesmeler}
          onBaglandi={(sayi) => setSozlesmeSayisi((onceki) => onceki + sayi)}
        />
      );
    if (aktifSekme === "ozelAlanlar") return <OzelAlanlar alanOneki="CAR_OZEL_ALAN_" aciklama={t("firmaSozlesme.firma.ozelAlanlarAciklama")} />;
    if (aktifSekme === "belgeler") return <EkDosyalar kayitId={firmaId} refGrup="FIRMA" />;
    if (aktifSekme === "resimler") return <EkDosyalar kayitId={firmaId} refGrup="FIRMA" resim />;
    if (aktifSekme === "aciklama")
      return (
        <Alan etiket={t("firmaSozlesme.aciklama")}>
          <Textarea name="CAR_ACIKLAMA" styles={{ minHeight: 150 }} />
        </Alan>
      );
    return <IletisimBilgileri />;
  };

  const firmaKodu = form.watch("CAR_KOD");
  const altBaslik = yeniKayit ? t("firmaSozlesme.firma.yeniFirmaAciklama") : [firmaKodu, orijinal?.CAR_TANIM].filter(Boolean).join(" · ");

  const icerik = () => {
    if (yukleme.yukleniyor)
      return (
        <Spin>
          <BosDurum baslik={t("firmaSozlesme.firma.yukleniyor")} />
        </Spin>
      );
    if (yukleme.bulunamadi)
      return <BosDurum baslik={t("firmaSozlesme.firma.bulunamadi")} metin={t("firmaSozlesme.firma.bulunamadiMetni")} />;
    return (
      <FormProvider {...form}>
        <FirmaGenelKarti />
        <section className="fs-surface">
          <SekmeCubugu sekmeler={sekmeler} aktif={aktifSekme} onSec={setAktifSekme} etiket={t("firmaSozlesme.firma.sekmeEtiketi")} />
          <div className="fs-tab-content" role="tabpanel">
            {sekmeIcerigi()}
          </div>
        </section>
      </FormProvider>
    );
  };

  return (
    <KayitDrawer
      acik={acik}
      ikon={LuBuilding2}
      baslik={yeniKayit ? t("firmaSozlesme.firma.yeniFirma") : t("firmaSozlesme.firma.detayBaslik")}
      altBaslik={altBaslik}
      degisiklikVar={form.formState.isDirty}
      onKapat={onKapat}
      onKaydet={kaydet}
      kaydediliyor={kaydediliyor}
      kaydedilebilir={!yukleme.yukleniyor && !yukleme.bulunamadi}
    >
      {icerik()}
    </KayitDrawer>
  );
}

FirmaDrawer.propTypes = {
  acik: PropTypes.bool.isRequired,
  firmaId: PropTypes.number,
  baslangicSekmesi: PropTypes.oneOf(SEKMELER),
  yalnizAktifSozlesmeler: PropTypes.bool,
  onKapat: PropTypes.func.isRequired,
  onKaydedildi: PropTypes.func,
};

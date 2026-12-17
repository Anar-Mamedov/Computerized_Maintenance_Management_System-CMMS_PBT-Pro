import React, { useEffect, useState } from "react";
import { ConfigProvider, Spin, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuBuilding2 } from "react-icons/lu";
import { FS_TEMA } from "../../ortak/components/tema";
import DetayBasligi from "../../ortak/components/DetayBasligi";
import SekmeCubugu from "../../ortak/components/SekmeCubugu";
import BosDurum from "../../ortak/components/BosDurum";
import OzelAlanlar from "../../ortak/components/OzelAlanlar";
import EkDosyalar from "../../ortak/components/EkDosyalar";
import Textarea from "../../../../utils/components/Form/Textarea";
import Alan from "../../ortak/components/Alan";
import { firmaGetir, firmaKaydet, hataMetni, ilgiliKisileriGetir } from "../../ortak/firmaSozlesmeServisi";
import { FIRMA_LISTE_YOLU, FIRMA_PARAMETRESI, YENI_FIRMA, firmaDetayYolu } from "../firmaYollari";
import { firmaFormunaCevir, firmaKayitGovdesi } from "./firmaFormu";
import FirmaGenelKarti from "./components/FirmaGenelKarti";
import IletisimBilgileri from "./components/IletisimBilgileri";
import IlgiliKisiler from "./components/IlgiliKisiler";
import FirmaSozlesmeleri from "./components/FirmaSozlesmeleri";
import "../../ortak/firmaSozlesme.css";

const SEKMELER = ["iletisim", "ilgiliKisiler", "sozlesmeler", "ozelAlanlar", "belgeler", "resimler", "aciklama"];

/**
 * Firma Detay ve Düzenleme (yeni kayıtta "Yeni Firma"). Veri GetFirmaById + GetFirmaIlgiliKisiList'ten gelir,
 * AddUpdateFirma ile tek istekte (ilgili kişilerle birlikte) kaydedilir.
 */
export default function FirmaDetay() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [sorgu, setSorgu] = useSearchParams();
  const firmaParametresi = sorgu.get(FIRMA_PARAMETRESI);
  const yeniKayit = firmaParametresi === YENI_FIRMA;
  const firmaId = yeniKayit ? null : Number(firmaParametresi);
  const aktifSekme = SEKMELER.includes(sorgu.get("sekme")) ? sorgu.get("sekme") : "iletisim";

  const form = useForm({ defaultValues: firmaFormunaCevir() });
  const [orijinal, setOrijinal] = useState(null);
  const [yukleme, setYukleme] = useState({ yukleniyor: !yeniKayit, bulunamadi: false });
  const [uyari, setUyari] = useState("");
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [sozlesmeSayisi, setSozlesmeSayisi] = useState(0);

  useEffect(() => {
    if (yeniKayit) {
      setOrijinal(null);
      form.reset(firmaFormunaCevir());
      setYukleme({ yukleniyor: false, bulunamadi: false });
      return undefined;
    }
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
        setUyari(hataMetni(hata, t));
        setYukleme({ yukleniyor: false, bulunamadi: true });
      });
    return () => {
      iptal = true;
    };
    // form nesnesi sabittir; yalnızca açılan kayıt değişince yeniden yüklenir.
  }, [firmaId, yeniKayit, form, t]);

  const cik = () => (window.history.length > 1 ? navigate(-1) : navigate(FIRMA_LISTE_YOLU));

  const geriDon = () => {
    if (form.formState.isDirty) {
      setUyari(t("firmaSozlesme.degisiklikVar"));
      return;
    }
    cik();
  };

  const kaydet = form.handleSubmit(
    async (degerler) => {
      setKaydediliyor(true);
      setUyari("");
      try {
        const sonuc = await firmaKaydet(firmaKayitGovdesi(degerler, orijinal || {}));
        message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
        form.reset(degerler);
        // Yeni firma kaydedilince belge, resim ve sözleşme sekmeleri kullanılabilsin diye kaydın kendisi açılır.
        if (yeniKayit && sonuc.id) navigate(firmaDetayYolu(sonuc.id), { replace: true });
        else cik();
      } catch (hata) {
        setUyari(hataMetni(hata, t));
      } finally {
        setKaydediliyor(false);
      }
    },
    () => setUyari(t("firmaSozlesme.zorunluAlanlarEksik"))
  );

  const sekmeSec = (sekme) => {
    const yeniSorgu = new URLSearchParams(sorgu);
    yeniSorgu.set("sekme", sekme);
    setSorgu(yeniSorgu, { replace: true });
  };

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
          baslangictaYalnizAktif={sorgu.get("aktif") === "1"}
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

  return (
    <ConfigProvider theme={FS_TEMA}>
      <div className="fs-modul fs-tokenlar">
        {yukleme.yukleniyor ? (
          <Spin>
            <BosDurum baslik={t("firmaSozlesme.firma.yukleniyor")} />
          </Spin>
        ) : yukleme.bulunamadi ? (
          <>
            {uyari && <div className="fs-error-message fs-form-error">{uyari}</div>}
            <BosDurum baslik={t("firmaSozlesme.firma.bulunamadi")} metin={t("firmaSozlesme.firma.bulunamadiMetni")} />
          </>
        ) : (
          <FormProvider {...form}>
            <DetayBasligi
              geriMetni={t("firmaSozlesme.firma.firmalaraDon")}
              onGeri={geriDon}
              ikon={LuBuilding2}
              baslik={yeniKayit ? t("firmaSozlesme.firma.yeniFirma") : t("firmaSozlesme.firma.detayBaslik")}
              altBaslik={altBaslik}
              onVazgec={cik}
              onKaydet={kaydet}
              kaydediliyor={kaydediliyor}
            />
            {uyari && (
              <div role="alert" className="fs-error-message fs-form-error">
                {uyari}
              </div>
            )}
            <FirmaGenelKarti />
            <section className="fs-surface">
              <SekmeCubugu sekmeler={sekmeler} aktif={aktifSekme} onSec={sekmeSec} etiket={t("firmaSozlesme.firma.sekmeEtiketi")} />
              <div className="fs-tab-content" role="tabpanel">
                {sekmeIcerigi()}
              </div>
            </section>
          </FormProvider>
        )}
      </div>
    </ConfigProvider>
  );
}

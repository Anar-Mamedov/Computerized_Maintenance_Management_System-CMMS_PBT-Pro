import React, { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Spin, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuFileText } from "react-icons/lu";
import KayitDrawer from "../../ortak/components/KayitDrawer";
import SekmeCubugu from "../../ortak/components/SekmeCubugu";
import BosDurum from "../../ortak/components/BosDurum";
import DurumRozeti from "../../ortak/components/DurumRozeti";
import OzelAlanlar from "../../ortak/components/OzelAlanlar";
import EkDosyalar from "../../ortak/components/EkDosyalar";
import Alan from "../../ortak/components/Alan";
import Textarea from "../../../../utils/components/Form/Textarea";
import { hataMetni, sozlesmeGetir, sozlesmeKaydet } from "../../ortak/firmaSozlesmeServisi";
import { eksikZorunluAlanlar, zorunluBayraklar } from "../sozlesmeTipiAlanlari";
import { sozlesmeFormunaCevir, sozlesmeKayitGovdesi } from "./sozlesmeFormu";
import SozlesmeGenelKarti from "./components/SozlesmeGenelKarti";
import SureKosullari from "./components/SureKosullari";
import KosulListesi from "./components/KosulListesi";
import IlgiliEkipmanlar from "./components/IlgiliEkipmanlar";
import IslemGecmisi from "./components/IslemGecmisi";

const SEKMELER = ["bakimServis", "kosullar", "ekipmanlar", "belgeler", "ozelAlanlar", "aciklama", "islemGecmisi"];

/**
 * Sözleşme ekleme ve güncelleme drawer'ı (sozlesmeId yoksa "Yeni Sözleşme"). GetSozlesmeById ile yüklenir,
 * AddUpdateSozlesme ile kaydedilir. Seçili sözleşme tipinin zorunlu alanları formda işaretlenir ve kaydetmeden önce
 * kontrol edilir; backend de aynı kontrolü yapar (400 + missing_fields). Koşullar, ekipmanlar ve belgeler kayıtlı
 * sözleşmede kendi uçlarıyla yönetilir; bu yüzden yeni sözleşme kaydedilince drawer o kaydın düzenlemesine geçer.
 */
export default function SozlesmeDrawer({ acik, sozlesmeId: acilanSozlesmeId = null, baslangicSekmesi = "bakimServis", onKapat, onKaydedildi }) {
  const { t } = useTranslation();
  const [sozlesmeId, setSozlesmeId] = useState(acilanSozlesmeId);
  // Backend'in ilk kayda verdiği ID 0 da bir kayıttır; yalnızca ID verilmeden açılan drawer yeni kayıttır.
  const yeniKayit = sozlesmeId === null;
  const [aktifSekme, setAktifSekme] = useState(SEKMELER.includes(baslangicSekmesi) ? baslangicSekmesi : "bakimServis");

  const form = useForm({ defaultValues: sozlesmeFormunaCevir() });
  const [orijinal, setOrijinal] = useState(null);
  const [yukleme, setYukleme] = useState({ yukleniyor: acilanSozlesmeId !== null, bulunamadi: false });
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [tipler, setTipler] = useState([]);
  const [ekipmanSayisi, setEkipmanSayisi] = useState(0);

  useEffect(() => {
    if (!acik || yeniKayit) return undefined;
    let iptal = false;
    setYukleme({ yukleniyor: true, bulunamadi: false });
    sozlesmeGetir(sozlesmeId)
      .then((yanit) => {
        if (iptal) return;
        if (!yanit.data) {
          setYukleme({ yukleniyor: false, bulunamadi: true });
          return;
        }
        setOrijinal(yanit.data);
        setEkipmanSayisi(yanit.data.EKIPMAN_SAYISI ?? 0);
        form.reset(sozlesmeFormunaCevir(yanit.data));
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
  }, [acik, sozlesmeId, yeniKayit, form, t]);

  const seciliTipId = form.watch("sozlesmeTipiID");
  const seciliTip = tipler.find((tip) => tip.TB_CARI_SOZLESME_TIPI_ID === seciliTipId);
  const zorunlu = zorunluBayraklar(seciliTip);

  const kaydet = form.handleSubmit(
    async (degerler) => {
      const eksikler = eksikZorunluAlanlar(seciliTip, degerler);
      if (eksikler.length) {
        message.warning(t("firmaSozlesme.sozlesme.tipZorunluEksik", { alanlar: eksikler.map((anahtar) => t(`firmaSozlesme.sozlesme.alan.${anahtar}`)).join(", ") }));
        return;
      }
      setKaydediliyor(true);
      try {
        const sonuc = await sozlesmeKaydet(sozlesmeKayitGovdesi(degerler, orijinal || {}));
        message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
        form.reset(degerler);
        onKaydedildi?.();
        if (yeniKayit && sonuc.id) setSozlesmeId(sonuc.id);
        else onKapat();
      } catch (hata) {
        message.error(hataMetni(hata, t));
      } finally {
        setKaydediliyor(false);
      }
    },
    () => message.warning(t("firmaSozlesme.zorunluAlanlarEksik"))
  );

  const ekipmanSayisiDegisti = useCallback((sayi) => setEkipmanSayisi(sayi), []);

  const sekmeler = [
    { anahtar: "bakimServis", etiket: t("firmaSozlesme.sozlesme.bakimKosullari") },
    { anahtar: "kosullar", etiket: t("firmaSozlesme.sozlesme.sekme.kosullar") },
    { anahtar: "ekipmanlar", etiket: t("firmaSozlesme.sozlesme.sekme.ekipmanlar"), sayi: ekipmanSayisi },
    { anahtar: "belgeler", etiket: t("firmaSozlesme.ekliBelgeler"), sayi: orijinal?.BELGE_SAYISI ?? 0 },
    { anahtar: "ozelAlanlar", etiket: t("firmaSozlesme.ozelAlanlar") },
    { anahtar: "aciklama", etiket: t("firmaSozlesme.aciklama") },
    { anahtar: "islemGecmisi", etiket: t("firmaSozlesme.sozlesme.sekme.islemGecmisi") },
  ];

  const kayitGerekli = <BosDurum baslik={t("firmaSozlesme.onceKaydedin")} metin={t("firmaSozlesme.onceKaydedinMetni")} />;

  const sekmeIcerigi = () => {
    if (aktifSekme === "ekipmanlar") return !yeniKayit ? <IlgiliEkipmanlar sozlesmeId={sozlesmeId} onSayiDegisti={ekipmanSayisiDegisti} /> : kayitGerekli;
    if (aktifSekme === "belgeler") return <EkDosyalar kayitId={sozlesmeId} refGrup="SOZLESME" />;
    if (aktifSekme === "ozelAlanlar") return <OzelAlanlar alanOneki="CAS_OZEL_ALAN_" aciklama={t("firmaSozlesme.sozlesme.ozelAlanlarAciklama")} />;
    if (aktifSekme === "aciklama")
      return (
        <Alan etiket={t("firmaSozlesme.aciklama")}>
          <Textarea name="CAS_SOZLESME_ACIKLAMA" styles={{ minHeight: 150 }} />
        </Alan>
      );
    if (aktifSekme === "islemGecmisi") return !yeniKayit ? <IslemGecmisi sozlesmeId={sozlesmeId} /> : kayitGerekli;
    // Sözleşme koşulları kendi uçlarıyla satır satır kaydedilir; bu yüzden yalnız kayıtlı sözleşmede.
    if (aktifSekme === "kosullar") return !yeniKayit ? <KosulListesi sozlesmeId={sozlesmeId} /> : kayitGerekli;
    // Bakım ve servis süreleri sözleşme formunun parçasıdır; drawer'ın Kaydet'iyle gider.
    return <SureKosullari zorunlu={zorunlu} />;
  };

  const icerik = () => {
    if (yukleme.yukleniyor)
      return (
        <Spin>
          <BosDurum baslik={t("firmaSozlesme.sozlesme.yukleniyor")} />
        </Spin>
      );
    if (yukleme.bulunamadi)
      return <BosDurum baslik={t("firmaSozlesme.sozlesme.bulunamadi")} metin={t("firmaSozlesme.sozlesme.bulunamadiMetni")} />;
    return (
      <FormProvider {...form}>
        <SozlesmeGenelKarti zorunlu={zorunlu} mevcutTipEtiketi={orijinal?.SOZLESME_TIPI} onTiplerYuklendi={setTipler} />
        <section className="fs-surface">
          <SekmeCubugu sekmeler={sekmeler} aktif={aktifSekme} onSec={setAktifSekme} etiket={t("firmaSozlesme.sozlesme.sekmeEtiketi")} />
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
      ikon={LuFileText}
      baslik={yeniKayit ? t("firmaSozlesme.sozlesme.yeniSozlesme") : t("firmaSozlesme.sozlesme.detayBaslik")}
      altBaslik={form.watch("CAS_SOZLESME_NO") || (yeniKayit ? t("firmaSozlesme.sozlesme.yeniSozlesmeAciklama") : "")}
      rozet={orijinal?.DURUM ? <DurumRozeti deger={orijinal.DURUM} /> : null}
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

SozlesmeDrawer.propTypes = {
  acik: PropTypes.bool.isRequired,
  sozlesmeId: PropTypes.number,
  baslangicSekmesi: PropTypes.oneOf(SEKMELER),
  onKapat: PropTypes.func.isRequired,
  onKaydedildi: PropTypes.func,
};

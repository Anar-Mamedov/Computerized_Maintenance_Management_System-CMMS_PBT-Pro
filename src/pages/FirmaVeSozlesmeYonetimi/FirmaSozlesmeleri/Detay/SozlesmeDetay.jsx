import React, { useCallback, useEffect, useState } from "react";
import { ConfigProvider, Spin, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuFileText } from "react-icons/lu";
import { FS_TEMA } from "../../ortak/components/tema";
import DetayBasligi from "../../ortak/components/DetayBasligi";
import SekmeCubugu from "../../ortak/components/SekmeCubugu";
import BosDurum from "../../ortak/components/BosDurum";
import DurumRozeti from "../../ortak/components/DurumRozeti";
import OzelAlanlar from "../../ortak/components/OzelAlanlar";
import EkDosyalar from "../../ortak/components/EkDosyalar";
import Alan from "../../ortak/components/Alan";
import Textarea from "../../../../utils/components/Form/Textarea";
import { hataMetni, sozlesmeGetir, sozlesmeKaydet } from "../../ortak/firmaSozlesmeServisi";
import { SOZLESME_LISTE_YOLU, SOZLESME_PARAMETRESI, YENI_SOZLESME, sozlesmeDetayYolu } from "../sozlesmeYollari";
import { eksikZorunluAlanlar, zorunluBayraklar } from "../sozlesmeTipiAlanlari";
import { sozlesmeFormunaCevir, sozlesmeKayitGovdesi } from "./sozlesmeFormu";
import SozlesmeGenelKarti from "./components/SozlesmeGenelKarti";
import SureKosullari from "./components/SureKosullari";
import KosulListesi from "./components/KosulListesi";
import IlgiliEkipmanlar from "./components/IlgiliEkipmanlar";
import IslemGecmisi from "./components/IslemGecmisi";
import "../../ortak/firmaSozlesme.css";

const SEKMELER = ["kosullar", "ekipmanlar", "belgeler", "ozelAlanlar", "aciklama", "islemGecmisi"];

/**
 * Sözleşme Detayı (yeni kayıtta "Yeni Sözleşme"). GetSozlesmeById ile yüklenir, AddUpdateSozlesme ile kaydedilir.
 * Seçili sözleşme tipinin zorunlu alanları formda işaretlenir ve kaydetmeden önce kontrol edilir; backend de aynı
 * kontrolü yapar (400 + missing_fields). Koşullar, ekipmanlar ve belgeler kayıtlı sözleşmede kendi uçlarıyla yönetilir.
 */
export default function SozlesmeDetay() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [sorgu, setSorgu] = useSearchParams();
  const sozlesmeParametresi = sorgu.get(SOZLESME_PARAMETRESI);
  const yeniKayit = sozlesmeParametresi === YENI_SOZLESME;
  const sozlesmeId = yeniKayit ? null : Number(sozlesmeParametresi);
  const aktifSekme = SEKMELER.includes(sorgu.get("sekme")) ? sorgu.get("sekme") : "kosullar";

  const form = useForm({ defaultValues: sozlesmeFormunaCevir() });
  const [orijinal, setOrijinal] = useState(null);
  const [yukleme, setYukleme] = useState({ yukleniyor: !yeniKayit, bulunamadi: false });
  const [uyari, setUyari] = useState("");
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [tipler, setTipler] = useState([]);
  const [ekipmanSayisi, setEkipmanSayisi] = useState(0);

  useEffect(() => {
    if (yeniKayit) {
      setOrijinal(null);
      form.reset(sozlesmeFormunaCevir());
      setYukleme({ yukleniyor: false, bulunamadi: false });
      return undefined;
    }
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
        setUyari(hataMetni(hata, t));
        setYukleme({ yukleniyor: false, bulunamadi: true });
      });
    return () => {
      iptal = true;
    };
  }, [sozlesmeId, yeniKayit, form, t]);

  const seciliTipId = form.watch("sozlesmeTipiID");
  const seciliTip = tipler.find((tip) => tip.TB_CARI_SOZLESME_TIPI_ID === seciliTipId);
  const zorunlu = zorunluBayraklar(seciliTip);

  const cik = () => (window.history.length > 1 ? navigate(-1) : navigate(SOZLESME_LISTE_YOLU));

  const geriDon = () => {
    if (form.formState.isDirty) {
      setUyari(t("firmaSozlesme.degisiklikVar"));
      return;
    }
    cik();
  };

  const kaydet = form.handleSubmit(
    async (degerler) => {
      const eksikler = eksikZorunluAlanlar(seciliTip, degerler);
      if (eksikler.length) {
        setUyari(t("firmaSozlesme.sozlesme.tipZorunluEksik", { alanlar: eksikler.map((anahtar) => t(`firmaSozlesme.sozlesme.alan.${anahtar}`)).join(", ") }));
        return;
      }
      setKaydediliyor(true);
      setUyari("");
      try {
        const sonuc = await sozlesmeKaydet(sozlesmeKayitGovdesi(degerler, orijinal || {}));
        message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
        form.reset(degerler);
        // Yeni sözleşme kaydedilince koşul, ekipman ve belge sekmeleri kullanılabilsin diye kaydın kendisi açılır.
        if (yeniKayit && sonuc.id) navigate(sozlesmeDetayYolu(sonuc.id), { replace: true });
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

  const ekipmanSayisiDegisti = useCallback((sayi) => setEkipmanSayisi(sayi), []);

  const sekmeler = [
    { anahtar: "kosullar", etiket: t("firmaSozlesme.sozlesme.sekme.kosullar") },
    { anahtar: "ekipmanlar", etiket: t("firmaSozlesme.sozlesme.sekme.ekipmanlar"), sayi: ekipmanSayisi },
    { anahtar: "belgeler", etiket: t("firmaSozlesme.ekliBelgeler"), sayi: orijinal?.BELGE_SAYISI ?? 0 },
    { anahtar: "ozelAlanlar", etiket: t("firmaSozlesme.ozelAlanlar") },
    { anahtar: "aciklama", etiket: t("firmaSozlesme.aciklama") },
    { anahtar: "islemGecmisi", etiket: t("firmaSozlesme.sozlesme.sekme.islemGecmisi") },
  ];

  const kayitGerekli = <BosDurum baslik={t("firmaSozlesme.onceKaydedin")} metin={t("firmaSozlesme.onceKaydedinMetni")} />;

  const sekmeIcerigi = () => {
    if (aktifSekme === "ekipmanlar") return sozlesmeId ? <IlgiliEkipmanlar sozlesmeId={sozlesmeId} onSayiDegisti={ekipmanSayisiDegisti} /> : kayitGerekli;
    if (aktifSekme === "belgeler") return <EkDosyalar kayitId={sozlesmeId} refGrup="SOZLESME" />;
    if (aktifSekme === "ozelAlanlar") return <OzelAlanlar alanOneki="CAS_OZEL_ALAN_" aciklama={t("firmaSozlesme.sozlesme.ozelAlanlarAciklama")} />;
    if (aktifSekme === "aciklama")
      return (
        <Alan etiket={t("firmaSozlesme.aciklama")}>
          <Textarea name="CAS_SOZLESME_ACIKLAMA" styles={{ minHeight: 150 }} />
        </Alan>
      );
    if (aktifSekme === "islemGecmisi") return sozlesmeId ? <IslemGecmisi sozlesmeId={sozlesmeId} /> : kayitGerekli;
    return (
      <>
        <SureKosullari zorunlu={zorunlu} />
        {sozlesmeId ? <KosulListesi sozlesmeId={sozlesmeId} /> : <div className="fs-section-gap">{kayitGerekli}</div>}
      </>
    );
  };

  return (
    <ConfigProvider theme={FS_TEMA}>
      <div className="fs-modul fs-tokenlar">
        {yukleme.yukleniyor ? (
          <Spin>
            <BosDurum baslik={t("firmaSozlesme.sozlesme.yukleniyor")} />
          </Spin>
        ) : yukleme.bulunamadi ? (
          <>
            {uyari && <div className="fs-error-message fs-form-error">{uyari}</div>}
            <BosDurum baslik={t("firmaSozlesme.sozlesme.bulunamadi")} metin={t("firmaSozlesme.sozlesme.bulunamadiMetni")} />
          </>
        ) : (
          <FormProvider {...form}>
            <DetayBasligi
              geriMetni={t("firmaSozlesme.oncekiEkranaDon")}
              onGeri={geriDon}
              ikon={LuFileText}
              baslik={yeniKayit ? t("firmaSozlesme.sozlesme.yeniSozlesme") : t("firmaSozlesme.sozlesme.detayBaslik")}
              altBaslik={form.watch("CAS_SOZLESME_NO") || (yeniKayit ? t("firmaSozlesme.sozlesme.yeniSozlesmeAciklama") : "")}
              rozet={orijinal?.DURUM ? <DurumRozeti deger={orijinal.DURUM} /> : null}
              onVazgec={cik}
              onKaydet={kaydet}
              kaydediliyor={kaydediliyor}
            />
            {uyari && (
              <div role="alert" className="fs-error-message fs-form-error">
                {uyari}
              </div>
            )}
            <SozlesmeGenelKarti zorunlu={zorunlu} mevcutTipEtiketi={orijinal?.SOZLESME_TIPI} onTiplerYuklendi={setTipler} />
            <section className="fs-surface">
              <SekmeCubugu sekmeler={sekmeler} aktif={aktifSekme} onSec={sekmeSec} etiket={t("firmaSozlesme.sozlesme.sekmeEtiketi")} />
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

import React, { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Spin, message } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuPlus, LuSave, LuTrash2 } from "react-icons/lu";
import TasarimModali from "../../ortak/components/TasarimModali";
import OnayModali from "../../ortak/components/OnayModali";
import BosDurum from "../../ortak/components/BosDurum";
import DurumRozeti from "../../ortak/components/DurumRozeti";
import Alan from "../../ortak/components/Alan";
import KontrolAlani from "../../ortak/components/KontrolAlani";
import TextInput from "../../../../utils/components/Form/TextInput";
import { hataMetni, sozlesmeTipiGetir, sozlesmeTipiKaydet, sozlesmeTipiSil, sozlesmeTipleriniGetir } from "../../ortak/firmaSozlesmeServisi";
import { ZORUNLU_ALAN_BAYRAKLARI } from "../sozlesmeTipiAlanlari";

const bosTip = () => ({
  TB_CARI_SOZLESME_TIPI_ID: 0,
  CST_TANIM: "",
  CST_AKTIF: true,
  ...Object.fromEntries(ZORUNLU_ALAN_BAYRAKLARI.map(({ bayrak }) => [bayrak, false])),
});

/**
 * Sözleşme Tipi Tanımları (doküman 3. bölüm): tipler Kod Yönetimi'nden değil kendi tablosundan yönetilir.
 * Solda tipler, sağda seçili tipin tanımı, durumu ve sözleşme formunda zorunlu olacak 11 alan.
 */
export default function SozlesmeTipiModali({ acik, onKapat, onDegisti }) {
  const { t } = useTranslation();
  const form = useForm({ defaultValues: bosTip() });
  const [tipler, setTipler] = useState([]);
  const [listeYukleniyor, setListeYukleniyor] = useState(false);
  const [seciliId, setSeciliId] = useState(0);
  const [formYukleniyor, setFormYukleniyor] = useState(false);
  const [islemSuruyor, setIslemSuruyor] = useState(false);
  const [silOnayi, setSilOnayi] = useState(false);
  const [uyari, setUyari] = useState("");

  const listeyiGetir = useCallback(async () => {
    setListeYukleniyor(true);
    try {
      const yanit = await sozlesmeTipleriniGetir(false);
      setTipler(yanit.data || []);
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    } finally {
      setListeYukleniyor(false);
    }
  }, [t]);

  useEffect(() => {
    if (!acik) return;
    setUyari("");
    setSeciliId(0);
    form.reset(bosTip());
    listeyiGetir();
  }, [acik, form, listeyiGetir]);

  const tipSec = async (id) => {
    setSeciliId(id);
    setUyari("");
    setFormYukleniyor(true);
    try {
      const yanit = await sozlesmeTipiGetir(id);
      form.reset({ ...bosTip(), ...yanit.data });
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    } finally {
      setFormYukleniyor(false);
    }
  };

  const yeniTip = () => {
    setSeciliId(0);
    setUyari("");
    form.reset(bosTip());
  };

  const kaydet = form.handleSubmit(async (degerler) => {
    setIslemSuruyor(true);
    setUyari("");
    try {
      const govde = { ...degerler, TB_CARI_SOZLESME_TIPI_ID: seciliId, CST_TANIM: degerler.CST_TANIM.trim() };
      const sonuc = await sozlesmeTipiKaydet(govde);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      await listeyiGetir();
      const kayitId = sonuc.id || seciliId;
      if (kayitId) {
        setSeciliId(kayitId);
        form.reset({ ...govde, TB_CARI_SOZLESME_TIPI_ID: kayitId });
      }
      onDegisti?.();
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    } finally {
      setIslemSuruyor(false);
    }
  });

  const sil = async () => {
    setIslemSuruyor(true);
    try {
      const sonuc = await sozlesmeTipiSil([seciliId]);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      yeniTip();
      await listeyiGetir();
      onDegisti?.();
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    } finally {
      setSilOnayi(false);
      setIslemSuruyor(false);
    }
  };

  return (
    <TasarimModali acik={acik} baslik={t("firmaSozlesme.tip.baslik")} aciklama={t("firmaSozlesme.tip.aciklama")} onKapat={onKapat}>
      {uyari && (
        <div role="alert" className="fs-error-message fs-form-error">
          {uyari}
        </div>
      )}
      <div className="fs-tip-layout">
        <div>
          <div className="fs-section-heading">
            <h3>{t("firmaSozlesme.tip.tipler")}</h3>
            <button type="button" className="fs-button" onClick={yeniTip}>
              <LuPlus size={16} />
              {t("firmaSozlesme.tip.yeniTip")}
            </button>
          </div>
          <Spin spinning={listeYukleniyor}>
            {tipler.length === 0 && !listeYukleniyor ? (
              <BosDurum baslik={t("firmaSozlesme.tip.tipYok")} metin={t("firmaSozlesme.tip.tipYokMetni")} />
            ) : (
              <div className="fs-tip-list">
                {tipler.map((tip) => (
                  <button
                    key={tip.TB_CARI_SOZLESME_TIPI_ID}
                    type="button"
                    className={`fs-tip-item ${seciliId === tip.TB_CARI_SOZLESME_TIPI_ID ? "fs-active" : ""}`}
                    onClick={() => tipSec(tip.TB_CARI_SOZLESME_TIPI_ID)}
                  >
                    <span>{tip.CST_TANIM}</span>
                    <DurumRozeti deger={tip.CST_AKTIF ? "Aktif" : "Pasif"} />
                  </button>
                ))}
              </div>
            )}
          </Spin>
        </div>
        <Spin spinning={formYukleniyor}>
          <FormProvider {...form}>
            <div className="fs-tip-form">
              <h3>{seciliId ? t("firmaSozlesme.tip.tipiDuzenle") : t("firmaSozlesme.tip.yeniTip")}</h3>
              <Alan etiket={t("firmaSozlesme.tip.tanim")} zorunlu>
                <TextInput name="CST_TANIM" required />
              </Alan>
              <KontrolAlani name="CST_AKTIF" etiket={t("firmaSozlesme.durum.aktif")} />
              <div>
                <h3>{t("firmaSozlesme.tip.zorunluAlanlar")}</h3>
                <p className="fs-tip-ipucu">{t("firmaSozlesme.tip.zorunluAlanlarAciklama")}</p>
              </div>
              <div className="fs-required-grid">
                {ZORUNLU_ALAN_BAYRAKLARI.map(({ bayrak, anahtar }) => (
                  <KontrolAlani key={bayrak} name={bayrak} etiket={t(`firmaSozlesme.sozlesme.alan.${anahtar}`)} />
                ))}
              </div>
              <div className="fs-tip-form-actions">
                {seciliId ? (
                  <button type="button" className="fs-button fs-danger-button" onClick={() => setSilOnayi(true)} disabled={islemSuruyor}>
                    <LuTrash2 size={15} />
                    {t("firmaSozlesme.sil")}
                  </button>
                ) : (
                  <span />
                )}
                <button type="button" className="fs-button fs-primary" onClick={kaydet} disabled={islemSuruyor}>
                  <LuSave size={15} />
                  {t("firmaSozlesme.kaydet")}
                </button>
              </div>
            </div>
          </FormProvider>
        </Spin>
      </div>
      <OnayModali
        acik={silOnayi}
        baslik={t("firmaSozlesme.tip.silBaslik")}
        metin={t("firmaSozlesme.tip.silMetni", { tanim: form.getValues("CST_TANIM") })}
        onayMetni={t("firmaSozlesme.sil")}
        yukleniyor={islemSuruyor}
        onOnay={sil}
        onKapat={() => setSilOnayi(false)}
      />
    </TasarimModali>
  );
}

SozlesmeTipiModali.propTypes = { acik: PropTypes.bool.isRequired, onKapat: PropTypes.func.isRequired, onDegisti: PropTypes.func };

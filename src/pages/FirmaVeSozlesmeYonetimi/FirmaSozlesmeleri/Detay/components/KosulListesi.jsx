import React, { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Spin, message } from "antd";
import { FormProvider, useFieldArray, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuPlus, LuSave, LuTrash2 } from "react-icons/lu";
import TextInput from "../../../../../utils/components/Form/TextInput";
import NumberInput from "../../../../../utils/components/NumberInput";
import Alan from "../../../ortak/components/Alan";
import BosDurum from "../../../ortak/components/BosDurum";
import OnayModali from "../../../ortak/components/OnayModali";
import { hataMetni, kosulKaydet, kosullariGetir, kosullariSil } from "../../../ortak/firmaSozlesmeServisi";

const bosKosul = () => ({ TB_CARI_SOZLESME_KOSUL_ID: 0, CSK_SIRA_NO: null, CSK_KOSUL: "" });

/**
 * Sözleşmenin metin koşulları (TB_CARI_SOZLESME_KOSUL). Her satır kendi Kaydet / Sil düğmesiyle API'ye yazılır;
 * sıra numarası boş bırakılırsa backend sıradaki numarayı (MAX + 1) verir.
 */
export default function KosulListesi({ sozlesmeId }) {
  const { t } = useTranslation();
  const form = useForm({ defaultValues: { kosullar: [] } });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "kosullar", keyName: "clientKey" });
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kaydedilen, setKaydedilen] = useState(null);
  const [silinecek, setSilinecek] = useState(null);
  const [uyari, setUyari] = useState("");

  const getir = useCallback(async () => {
    setYukleniyor(true);
    try {
      const yanit = await kosullariGetir(sozlesmeId);
      form.reset({ kosullar: (yanit.data || []).map((kosul) => ({ ...bosKosul(), ...kosul })) });
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    } finally {
      setYukleniyor(false);
    }
  }, [sozlesmeId, form, t]);

  useEffect(() => {
    getir();
  }, [getir]);

  const kaydet = async (sira) => {
    const kosul = form.getValues(`kosullar.${sira}`);
    if (!(kosul.CSK_KOSUL || "").trim()) {
      setUyari(t("firmaSozlesme.sozlesme.kosulBos"));
      return;
    }
    setKaydedilen(sira);
    setUyari("");
    try {
      const sonuc = await kosulKaydet({
        TB_CARI_SOZLESME_KOSUL_ID: kosul.TB_CARI_SOZLESME_KOSUL_ID || 0,
        CSK_SOZLESME_ID: sozlesmeId,
        CSK_SIRA_NO: Number(kosul.CSK_SIRA_NO) || 0,
        CSK_KOSUL: kosul.CSK_KOSUL.trim(),
      });
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      await getir();
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    } finally {
      setKaydedilen(null);
    }
  };

  const sil = async () => {
    const { sira, id } = silinecek;
    try {
      const sonuc = await kosullariSil([id]);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      remove(sira);
      await getir();
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    } finally {
      setSilinecek(null);
    }
  };

  const silTiklandi = (sira) => {
    const id = form.getValues(`kosullar.${sira}.TB_CARI_SOZLESME_KOSUL_ID`);
    // Henüz kaydedilmemiş satır yalnızca ekrandan kaldırılır.
    if (!id) remove(sira);
    else setSilinecek({ sira, id });
  };

  return (
    <FormProvider {...form}>
      <div className="fs-section-heading fs-section-gap">
        <div>
          <h3>{t("firmaSozlesme.sozlesme.sekme.kosullar")}</h3>
          <p>{t("firmaSozlesme.sozlesme.kosullarAciklama")}</p>
        </div>
        <button type="button" className="fs-button" onClick={() => append(bosKosul())}>
          <LuPlus size={16} />
          {t("firmaSozlesme.sozlesme.kosulEkle")}
        </button>
      </div>
      {uyari && (
        <div role="alert" className="fs-error-message fs-form-error">
          {uyari}
        </div>
      )}
      <Spin spinning={yukleniyor}>
        {fields.length === 0 ? (
          <BosDurum baslik={t("firmaSozlesme.sozlesme.kosulYok")} metin={t("firmaSozlesme.sozlesme.kosulYokMetni")} />
        ) : (
          fields.map((kosul, sira) => (
            <div className="fs-custom-row fs-condition-row" key={kosul.clientKey}>
              <Alan etiket={t("firmaSozlesme.sozlesme.siraNo")}>
                <NumberInput name1={`kosullar.${sira}.CSK_SIRA_NO`} minNumber={0} />
              </Alan>
              <Alan etiket={t("firmaSozlesme.sozlesme.kosul")} zorunlu>
                <TextInput name={`kosullar.${sira}.CSK_KOSUL`} />
              </Alan>
              <div className="fs-condition-actions">
                <button type="button" className="fs-icon-button" aria-label={t("firmaSozlesme.kaydet")} disabled={kaydedilen !== null} onClick={() => kaydet(sira)}>
                  <LuSave size={16} />
                </button>
                <button type="button" className="fs-icon-button" aria-label={t("firmaSozlesme.sil")} disabled={kaydedilen !== null} onClick={() => silTiklandi(sira)}>
                  <LuTrash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </Spin>
      <OnayModali
        acik={silinecek !== null}
        baslik={t("firmaSozlesme.sozlesme.kosulSilBaslik")}
        metin={t("firmaSozlesme.sozlesme.kosulSilMetni")}
        onayMetni={t("firmaSozlesme.sil")}
        onOnay={sil}
        onKapat={() => setSilinecek(null)}
      />
    </FormProvider>
  );
}

KosulListesi.propTypes = { sozlesmeId: PropTypes.number.isRequired };

import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button, Input } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import TextInput from "../../../../../utils/components/Form/TextInput";
import NumberInput from "../../../../../utils/components/NumberInput";
import FullDatePicker from "../../../../../utils/components/FullDatePicker";
import KodIDSelectbox from "../../../../../utils/components/KodIDSelectbox";
import LokasyonTablo from "../../../../../utils/components/LokasyonTablo";
import FirmaTablo from "../../../../../utils/components/FirmaTablo";
import SozlesmeTipiSelectbox from "../../../../../utils/components/SozlesmeTipiSelectbox";
import useParaBirimi from "../../../../../hooks/useParaBirimi";
import Alan from "../../../ortak/components/Alan";
import KontrolAlani from "../../../ortak/components/KontrolAlani";
import { tutarMetni } from "../../../ortak/bicim";
import { KATEGORI_KOD_GRUBU, ODEME_SEKLI_KOD_GRUBU } from "../../sozlesmeKodGruplari";
import SozlesmeTipiModali from "../../SozlesmeTipleri/SozlesmeTipiModali";

/**
 * Sözleşme genel kartı: Genel Bilgiler, Sözleşme Bilgileri ve Ticari Bilgiler kolonları. Seçili sözleşme tipinin
 * zorunlu kıldığı alanlar (zorunlu) yıldızla gösterilir. Para birimi sistem ayarından gelir, backend'e gitmez.
 * Sözleşme tipi KodID değil kendi tablosu olduğu için, uygulamadaki İş Emri Tipi alanı gibi seçicinin yanındaki +
 * düğmesi Sözleşme Tipleri penceresini açar; orada tip eklenince ya da değişince seçici yeniden yüklenir.
 */
export default function SozlesmeGenelKarti({ zorunlu, mevcutTipEtiketi, onTiplerYuklendi }) {
  const { t, i18n } = useTranslation();
  const { watch } = useFormContext();
  const paraBirimi = useParaBirimi();
  const [bedel, kdvDahil] = watch(["CAS_SOZLESME_BEDELI", "CAS_KDV_DAHIL"]);
  const [tipModaliAcik, setTipModaliAcik] = useState(false);
  const [tipSurumu, setTipSurumu] = useState(0);

  return (
    <section className="fs-surface fs-general-card">
      <div className="fs-form-columns fs-contract-columns">
        <div className="fs-form-column">
          <h3>{t("firmaSozlesme.sozlesme.genelBilgiler")}</h3>
          <Alan etiket={t("firmaSozlesme.sozlesme.sozlesmeNo")} zorunlu>
            <TextInput name="CAS_SOZLESME_NO" required />
          </Alan>
          <Alan etiket={t("firmaSozlesme.sozlesme.sozlesmeTanimi")} zorunlu>
            <TextInput name="CAS_TANIM" required />
          </Alan>
          <Alan etiket={t("firmaSozlesme.sozlesme.firma")}>
            <FirmaTablo firmaFieldName="firma" firmaIdFieldName="firmaID" workshopSelectedId={watch("firmaID")} />
          </Alan>
          <Alan etiket={t("firmaSozlesme.sozlesme.sozlesmeTipi")} zorunlu>
            <div className="fs-secici-ekle">
              <div className="fs-secici-ekle-alani">
                <SozlesmeTipiSelectbox
                  name="sozlesmeTipiID"
                  isRequired
                  placeholder={t("firmaSozlesme.seciniz")}
                  mevcutEtiket={mevcutTipEtiketi}
                  onTiplerYuklendi={onTiplerYuklendi}
                  yenilemeAnahtari={tipSurumu}
                />
              </div>
              <Button icon={<PlusOutlined />} aria-label={t("firmaSozlesme.tip.baslik")} onClick={() => setTipModaliAcik(true)} />
            </div>
          </Alan>
          <Alan etiket={t("firmaSozlesme.lokasyon")} zorunlu={zorunlu.CST_LOKASYON_ID}>
            <LokasyonTablo lokasyonFieldName="lokasyonTanim" lokasyonIdFieldName="lokasyonID" workshopSelectedId={watch("lokasyonID")} placeholder={t("firmaSozlesme.seciniz")} />
          </Alan>
        </div>

        <div className="fs-form-column fs-divider">
          <h3>{t("firmaSozlesme.sozlesme.sozlesmeBilgileri")}</h3>
          <Alan etiket={t("firmaSozlesme.sozlesme.alan.referansNo")} zorunlu={zorunlu.CST_REFERANS_NO}>
            <TextInput name="CAS_REFERANS_NO" />
          </Alan>
          <div className="fs-field-pair">
            <Alan etiket={t("firmaSozlesme.sozlesme.baslangicTarihi")} zorunlu>
              <FullDatePicker name1="CAS_BASLANGIC_TARIH" isRequired placeholder="" />
            </Alan>
            <Alan etiket={t("firmaSozlesme.sozlesme.bitisTarihi")} zorunlu>
              <FullDatePicker name1="CAS_BITIS_TARIH" isRequired placeholder="" />
            </Alan>
          </div>
          <Alan etiket={t("firmaSozlesme.sozlesme.sozlesmeSorumlusu")} zorunlu={zorunlu.CST_IMZALAYAN}>
            <TextInput name="CAS_IMZALAYAN" />
          </Alan>
          <Alan etiket={t("firmaSozlesme.sozlesme.hatirlatmaSuresi")}>
            <NumberInput name1="CAS_HATIRLATICI_SURE" minNumber={0} />
          </Alan>
          <Alan etiket={t("firmaSozlesme.sozlesme.alan.kategori")} zorunlu={zorunlu.CST_KATEGORI_KOD_ID}>
            <KodIDSelectbox name1="kategori" kodID={KATEGORI_KOD_GRUBU} placeholder={t("firmaSozlesme.seciniz")} />
          </Alan>
        </div>

        <div className="fs-form-column fs-divider">
          <h3>{t("firmaSozlesme.sozlesme.ticariBilgiler")}</h3>
          <div className="fs-field-pair">
            <Alan etiket={t("firmaSozlesme.sozlesme.sozlesmeBedeli")} zorunlu={zorunlu.CST_SOZLESME_BEDELI}>
              <NumberInput name1="CAS_SOZLESME_BEDELI" minNumber={0} />
            </Alan>
            <Alan etiket={t("firmaSozlesme.sozlesme.paraBirimi")}>
              <Input className="fs-salt-okunur" readOnly value={paraBirimi} />
            </Alan>
          </div>
          <KontrolAlani name="CAS_KDV_DAHIL" etiket={t("firmaSozlesme.sozlesme.kdvDahil")} />
          <Alan etiket={t("firmaSozlesme.sozlesme.alan.odemeSekli")} zorunlu={zorunlu.CST_ODEME_SEKLI_KOD_ID}>
            <KodIDSelectbox name1="odemeSekli" kodID={ODEME_SEKLI_KOD_GRUBU} placeholder={t("firmaSozlesme.seciniz")} />
          </Alan>
          <div className="fs-field-pair">
            <Alan etiket={t("firmaSozlesme.sozlesme.vadeGun")} zorunlu={zorunlu.CST_ODEME_VADESI}>
              <NumberInput name1="CAS_ODEME_VADESI" minNumber={0} />
            </Alan>
            <Alan etiket={t("firmaSozlesme.sozlesme.teslimSuresiGun")} zorunlu={zorunlu.CST_TESLIM_SURESI}>
              <NumberInput name1="CAS_TESLIM_SURESI" minNumber={0} />
            </Alan>
          </div>
          <div className="fs-amount-summary">
            <p>{kdvDahil ? t("firmaSozlesme.sozlesme.kdvDahilBedel") : t("firmaSozlesme.sozlesme.kdvHaricBedel")}</p>
            <strong>
              {tutarMetni(bedel || 0, i18n.language)} <span>{paraBirimi}</span>
            </strong>
            <small>{t("firmaSozlesme.sozlesme.bedelNotu")}</small>
          </div>
        </div>
      </div>
      <SozlesmeTipiModali acik={tipModaliAcik} onKapat={() => setTipModaliAcik(false)} onDegisti={() => setTipSurumu((surum) => surum + 1)} />
    </section>
  );
}

SozlesmeGenelKarti.propTypes = {
  zorunlu: PropTypes.objectOf(PropTypes.bool).isRequired,
  mevcutTipEtiketi: PropTypes.string,
  onTiplerYuklendi: PropTypes.func.isRequired,
};

import React from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import TextInput from "../../../../../utils/components/Form/TextInput";
import Alan from "../../../ortak/components/Alan";
import BosDurum from "../../../ortak/components/BosDurum";
import { bosIlgiliKisi } from "../firmaFormu";

/**
 * İlgili Kişiler sekmesi. Kişiler formda düzenlenir ve firma kaydedilirken AddUpdateFirma'nın IlgiliKisiler
 * dizisiyle tek işlemde senkronize edilir (eklenen, değişen ve kaldırılan kişiler birlikte).
 */
export default function IlgiliKisiler() {
  const { t } = useTranslation();
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({ control, name: "ilgiliKisiler", keyName: "clientKey" });

  return (
    <>
      <div className="fs-section-heading">
        <div>
          <h3>{t("firmaSozlesme.firma.sekme.ilgiliKisiler")}</h3>
          <p>{t("firmaSozlesme.firma.ilgiliKisilerAciklama")}</p>
        </div>
        <button type="button" className="fs-button" onClick={() => append(bosIlgiliKisi())}>
          <LuPlus size={16} />
          {t("firmaSozlesme.firma.kisiEkle")}
        </button>
      </div>
      {fields.length === 0 ? (
        <BosDurum baslik={t("firmaSozlesme.firma.kisiYok")} metin={t("firmaSozlesme.firma.kisiYokMetni")} />
      ) : (
        fields.map((kisi, sira) => (
          <div className="fs-person-card" key={kisi.clientKey}>
            <div className="fs-person-card-head">
              <strong>{t("firmaSozlesme.firma.ilgiliKisiNo", { sira: sira + 1 })}</strong>
              <button type="button" className="fs-icon-button" aria-label={t("firmaSozlesme.firma.kisiKaldir", { sira: sira + 1 })} onClick={() => remove(sira)}>
                <LuTrash2 size={16} />
              </button>
            </div>
            <div className="fs-person-fields">
              <Alan etiket={t("firmaSozlesme.firma.adSoyad")} zorunlu>
                <TextInput name={`ilgiliKisiler.${sira}.CRI_TANIM`} required />
              </Alan>
              <Alan etiket={t("firmaSozlesme.firma.unvan")}>
                <TextInput name={`ilgiliKisiler.${sira}.CRI_UNVAN`} />
              </Alan>
              <Alan etiket={t("firmaSozlesme.firma.departman")}>
                <TextInput name={`ilgiliKisiler.${sira}.CRI_DEPARTMAN`} />
              </Alan>
              <Alan etiket={t("firmaSozlesme.firma.telefon")}>
                <TextInput name={`ilgiliKisiler.${sira}.CRI_TELEFON`} />
              </Alan>
              <Alan etiket={t("firmaSozlesme.firma.dahili")}>
                <TextInput name={`ilgiliKisiler.${sira}.CRI_DAHILI`} />
              </Alan>
              <Alan etiket={t("firmaSozlesme.firma.eposta")}>
                <TextInput name={`ilgiliKisiler.${sira}.CRI_EMAIL`} />
              </Alan>
            </div>
          </div>
        ))
      )}
    </>
  );
}

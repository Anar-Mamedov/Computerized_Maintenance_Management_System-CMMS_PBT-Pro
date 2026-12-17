import React from "react";
import { Select } from "antd";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuBuilding2 } from "react-icons/lu";
import TextInput from "../../../../../utils/components/Form/TextInput";
import NumberInput from "../../../../../utils/components/NumberInput";
import KodIDSelectbox from "../../../../../utils/components/KodIDSelectbox";
import LokasyonTablo from "../../../../../utils/components/LokasyonTablo";
import Alan from "../../../ortak/components/Alan";
import KontrolAlani from "../../../ortak/components/KontrolAlani";
import { FIRMA_ROLLERI } from "../firmaFormu";
import { FIRMA_TIPI_KOD_GRUBU, SEKTOR_KOD_GRUBU } from "../../firmaKodGruplari";

/**
 * Firma genel bilgileri kartı: başlıkta ünvan ve Aktif kutusu; üç kolon (kod / tip / sektör / termin,
 * ünvan / lokasyon / cari hesap / muhasebe kodu, firma rolleri). Cari Hesap finans modülü olmadığı için pasiftir.
 */
export default function FirmaGenelKarti() {
  const { t } = useTranslation();
  const { watch } = useFormContext();
  const unvan = watch("CAR_TANIM");

  return (
    <section className="fs-surface fs-general-card">
      <div className="fs-general-heading">
        <div>
          <LuBuilding2 size={18} />
          <h3>{unvan || t("firmaSozlesme.firma.yeniFirma")}</h3>
        </div>
        <KontrolAlani name="CAR_AKTIF" etiket={t("firmaSozlesme.durum.aktif")} />
      </div>
      <div className="fs-form-columns">
        <div className="fs-form-column">
          <Alan etiket={t("firmaSozlesme.firma.firmaKodu")} zorunlu>
            <TextInput name="CAR_KOD" required />
          </Alan>
          <Alan etiket={t("firmaSozlesme.firma.firmaTipi")} zorunlu>
            <KodIDSelectbox name1="firmaTipi" kodID={FIRMA_TIPI_KOD_GRUBU} isRequired placeholder={t("firmaSozlesme.seciniz")} />
          </Alan>
          <Alan etiket={t("firmaSozlesme.firma.sektor")}>
            <KodIDSelectbox name1="sektor" kodID={SEKTOR_KOD_GRUBU} placeholder={t("firmaSozlesme.seciniz")} />
          </Alan>
          <Alan etiket={t("firmaSozlesme.firma.terminSuresi")}>
            <NumberInput name1="CAR_TERMIN_SURE" minNumber={0} />
          </Alan>
        </div>
        <div className="fs-form-column">
          <Alan etiket={t("firmaSozlesme.firma.firmaUnvani")} zorunlu>
            <TextInput name="CAR_TANIM" required />
          </Alan>
          <Alan etiket={t("firmaSozlesme.lokasyon")}>
            <LokasyonTablo lokasyonFieldName="lokasyonTanim" lokasyonIdFieldName="lokasyonID" workshopSelectedId={watch("lokasyonID")} placeholder={t("firmaSozlesme.seciniz")} />
          </Alan>
          <Alan etiket={t("firmaSozlesme.firma.cariHesap")}>
            <Select disabled placeholder={t("firmaSozlesme.seciniz")} options={[]} style={{ width: "100%" }} />
          </Alan>
          <Alan etiket={t("firmaSozlesme.firma.muhasebeKodu")}>
            <TextInput name="CAR_MUHASEBE_KOD" />
          </Alan>
        </div>
        <div className="fs-form-column fs-divider fs-roles-column">
          <h3>{t("firmaSozlesme.firma.firmaRolleri")}</h3>
          <div className="fs-role-list">
            {FIRMA_ROLLERI.map((rol) => (
              <KontrolAlani key={rol.alan} name={rol.alan} etiket={t(`firmaSozlesme.firma.rol.${rol.anahtar}`)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

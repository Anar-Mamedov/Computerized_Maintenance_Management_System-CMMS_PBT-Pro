import React, { useRef, useState } from "react";
import PropTypes from "prop-types";
import { Button, InputNumber, message, Modal, theme } from "antd";
import { CopyOutlined } from "@ant-design/icons";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import AxiosInstance from "../../../../../../../api/http";
import FullDatePicker from "../../../../../../../utils/components/FullDatePicker";
import FreeTextInput from "../../../../../../../utils/components/FreeTextInput";
import { formatNumberWithSeparators, getNumberSeparatorsByLanguage, parseLocalizedNumber } from "../../../../../../../utils/numberLocale";
import MenuItem from "../MenuItem";
import KaynakIsEmriKarti from "./KaynakIsEmriKarti";
import BilgiGruplari from "./BilgiGruplari";
import { BILGI_GRUBU_ALANLARI, EN_AZ_KOPYA, EN_FAZLA_KOPYA, TOPLAM_BILGI_GRUBU, VARSAYILAN_SECIMLER } from "./bilgiGrubuSabitleri";

const formVarsayilanlari = (satir) => ({
  kopyaSayisi: EN_AZ_KOPYA,
  duzenlenmeTarihi: dayjs(),
  konu: satir?.KONU ?? "",
  ...VARSAYILAN_SECIMLER,
});

const AlanEtiketi = ({ children }) => <div style={{ fontSize: "13px", color: "#374151", marginBottom: "6px" }}>{children} *</div>;

// Hata yanıtlarında mesaj status alanında gelir; boşsa koda göre genel mesaj gösterilir.
const hataMesaji = (yanit, t) => yanit?.status || (yanit?.status_code === 401 ? t("workOrder.duplicate.noPermission") : t("workOrder.duplicate.error"));

export default function IsEmriCogalt({ selectedRows, refreshTableData, hidePopover }) {
  const { t, i18n } = useTranslation();
  const { token } = theme.useToken();
  const [acik, setAcik] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const kilit = useRef(false);
  const methods = useForm({ defaultValues: formVarsayilanlari(null) });
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = methods;

  const satir = selectedRows?.[0];
  const dil = i18n.language;
  const { decimal } = getNumberSeparatorsByLanguage(dil);

  const kopyaSayisi = watch("kopyaSayisi");
  const seciliGrupSayisi = 1 + watch(BILGI_GRUBU_ALANLARI).filter(Boolean).length;

  const ac = () => {
    reset(formVarsayilanlari(satir));
    setAcik(true);
  };

  const kapat = () => {
    setAcik(false);
  };

  const gonder = async (veri) => {
    if (kilit.current) return;
    kilit.current = true;
    setKaydediliyor(true);

    const govde = {
      isEmriId: satir?.TB_ISEMRI_ID,
      kopyaSayisi: veri.kopyaSayisi,
      konu: veri.konu?.trim() ?? "",
      duzenlenmeTarihi: dayjs(veri.duzenlenmeTarihi).format("YYYY-MM-DD"),
      ...Object.fromEntries(BILGI_GRUBU_ALANLARI.map((alan) => [alan, Boolean(veri[alan])])),
    };

    try {
      const yanit = await AxiosInstance.post("IsEmriCogalt", govde);

      if (yanit?.has_error === false) {
        message.success(yanit.status || t("workOrder.duplicate.success"));
        kapat();
        hidePopover?.();
        refreshTableData?.();
      } else {
        message.error(hataMesaji(yanit, t));
      }
    } catch (hata) {
      console.error("İş emri çoğaltılırken hata oluştu:", hata);
      // HTTP hata koduyla dönen yanıtlarda da gövde aynı biçimdedir (has_error, status).
      message.error(hataMesaji(hata.response?.data, t));
    } finally {
      kilit.current = false;
      setKaydediliyor(false);
    }
  };

  const gecerliKopyaSayisi = Number.isInteger(kopyaSayisi) && kopyaSayisi >= EN_AZ_KOPYA && kopyaSayisi <= EN_FAZLA_KOPYA;
  const olusturMetni = gecerliKopyaSayisi
    ? t("workOrder.duplicate.submit", { count: kopyaSayisi, sayi: formatNumberWithSeparators(kopyaSayisi, dil) })
    : t("workOrder.duplicate.submitWithoutCount");

  return (
    <FormProvider {...methods}>
      <MenuItem icon={<CopyOutlined />} title={t("workOrder.duplicate.menuTitle")} description={t("workOrder.duplicate.menuDescription")} onClick={ac} />

      <Modal
        width={600}
        centered
        open={acik}
        onCancel={kapat}
        styles={{
          header: { borderBottom: "1px solid #F0F0F0", paddingBottom: "14px", marginBottom: "16px" },
          footer: { borderTop: "1px solid #F0F0F0", paddingTop: "14px", marginTop: "16px" },
        }}
        title={
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <CopyOutlined style={{ color: token.colorPrimary }} />
            <span>{t("workOrder.duplicate.modalTitle")}</span>
          </div>
        }
        footer={
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
            <span style={{ fontSize: "12px", color: "#6B7280" }}>
              {t("workOrder.duplicate.selectedGroups", {
                selected: formatNumberWithSeparators(seciliGrupSayisi, dil),
                total: formatNumberWithSeparators(TOPLAM_BILGI_GRUBU, dil),
              })}
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <Button onClick={kapat}>{t("workOrder.duplicate.cancel")}</Button>
              <Button type="primary" icon={<CopyOutlined />} loading={kaydediliyor} onClick={handleSubmit(gonder)}>
                {olusturMetni}
              </Button>
            </div>
          </div>
        }
      >
        <form onSubmit={handleSubmit(gonder)}>
          <KaynakIsEmriKarti satir={satir} />

          <div style={{ fontSize: "14px", fontWeight: 600, color: "#111827", marginBottom: "12px" }}>{t("workOrder.duplicate.duplicateInfo")}</div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
            <div>
              <AlanEtiketi>{t("workOrder.duplicate.count")}</AlanEtiketi>
              <Controller
                name="kopyaSayisi"
                control={control}
                rules={{
                  required: t("alanBosBirakilamaz"),
                  validate: (deger) =>
                    (Number.isInteger(deger) && deger >= EN_AZ_KOPYA && deger <= EN_FAZLA_KOPYA) || t("workOrder.duplicate.countRange", { min: EN_AZ_KOPYA, max: EN_FAZLA_KOPYA }),
                }}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    min={EN_AZ_KOPYA}
                    max={EN_FAZLA_KOPYA}
                    precision={0}
                    status={errors.kopyaSayisi ? "error" : ""}
                    style={{ width: "100%" }}
                    formatter={(deger) => formatNumberWithSeparators(deger, dil)}
                    parser={(deger) => parseLocalizedNumber(deger, dil)}
                    decimalSeparator={decimal}
                  />
                )}
              />
              {errors.kopyaSayisi && <div style={{ color: "red", marginTop: "5px" }}>{errors.kopyaSayisi.message}</div>}
            </div>
            <div>
              <AlanEtiketi>{t("workOrder.duplicate.date")}</AlanEtiketi>
              <FullDatePicker name1="duzenlenmeTarihi" isRequired placeholder={t("workOrder.duplicate.date")} />
            </div>
          </div>

          <div>
            <AlanEtiketi>{t("workOrder.duplicate.subject")}</AlanEtiketi>
            <FreeTextInput name1="konu" isRequired />
          </div>

          <div style={{ borderTop: "1px solid #F0F0F0", margin: "16px 0" }} />

          <BilgiGruplari />
        </form>
      </Modal>
    </FormProvider>
  );
}

IsEmriCogalt.propTypes = {
  selectedRows: PropTypes.arrayOf(PropTypes.object),
  refreshTableData: PropTypes.func,
  hidePopover: PropTypes.func,
};

AlanEtiketi.propTypes = {
  children: PropTypes.node,
};

import React, { useState } from "react";
import PropTypes from "prop-types";
import { Popover } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuCalendar, LuCheck, LuChevronDown } from "react-icons/lu";
import dayjs from "dayjs";
import FullDatePicker from "../../../../utils/components/FullDatePicker";
import { DONEM_GRUPLARI, donemHesapla } from "../donemler";

/** Secili donemin dugmedeki etiketi; ozel aralikta tarihlerin kendisi. */
export const donemEtiketi = (donem, t) => (donem.donem === "ozel" ? `${donem.baslangic.format("L")} - ${donem.bitis.format("L")}` : t(`yonetimPaneli.donem.${donem.donem}`));

/** Donem filtresi: gruplu hazir donemler ve ozel tarih araligi (bitis gunu dahil). */
export default function DonemSecici({ donem, onDegisti }) {
  const { t, i18n } = useTranslation();
  const [acik, setAcik] = useState(false);
  const [hata, setHata] = useState(null);
  const form = useForm({ defaultValues: { ozelBaslangic: donem.baslangic, ozelBitis: donem.bitis } });

  const acikDegisti = (yeniAcik) => {
    if (yeniAcik) {
      form.reset({ ozelBaslangic: donem.baslangic, ozelBitis: donem.bitis });
      setHata(null);
    }
    setAcik(yeniAcik);
  };

  const hazirDonemSecildi = (id) => {
    setHata(null);
    if (id === "ozel") {
      form.reset({ ozelBaslangic: donem.baslangic, ozelBitis: donem.bitis });
      return;
    }
    onDegisti(donemHesapla(id));
    setAcik(false);
  };

  const ozelUygula = () => {
    const { ozelBaslangic, ozelBitis } = form.getValues();
    if (!ozelBaslangic || !ozelBitis) {
      setHata(t("yonetimPaneli.filtre.tarihSecin"));
      return;
    }
    if (dayjs(ozelBaslangic).isAfter(ozelBitis, "day")) {
      setHata(t("yonetimPaneli.filtre.tarihSirasi"));
      return;
    }
    onDegisti(donemHesapla("ozel", dayjs(ozelBaslangic).startOf("day"), dayjs(ozelBitis).startOf("day")));
    setAcik(false);
  };

  const icerik = (
    <div className="yp-tokenlar w-[340px] p-3 sm:w-[440px]" lang={i18n.language}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {DONEM_GRUPLARI.map(({ grup, donemler }) => (
          <div key={grup}>
            <p className="mb-1.5 px-1 text-[10px] font-semibold tracking-wider text-(--yp-soluk) uppercase">{t(`yonetimPaneli.donemGrubu.${grup}`)}</p>
            <div className="space-y-0.5">
              {donemler.map((id) => {
                const secili = donem.donem === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => hazirDonemSecildi(id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-left text-xs transition-colors ${
                      secili ? "bg-(--yp-marka-soft) font-semibold text-(--yp-marka)" : "text-(--yp-on) hover:bg-(--yp-muted)"
                    }`}
                  >
                    <span>{t(`yonetimPaneli.donem.${id}`)}</span>
                    {secili && <LuCheck size={12} className="shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-2 border-t border-(--yp-cizgi) pt-3">
        <p className="text-[11px] font-semibold text-(--yp-on)">{t("yonetimPaneli.filtre.ozelAralik")}</p>
        <FormProvider {...form}>
          <div className="yp-tarih-kutusu flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <FullDatePicker name1="ozelBaslangic" placeholder={t("yonetimPaneli.filtre.baslangic")} showError={false} allowClear={false} />
            </div>
            <span className="text-xs text-(--yp-soluk)">—</span>
            <div className="min-w-0 flex-1">
              <FullDatePicker name1="ozelBitis" placeholder={t("yonetimPaneli.filtre.bitis")} showError={false} allowClear={false} />
            </div>
            <button type="button" className="yp-dugme-birincil shrink-0" onClick={ozelUygula}>
              {t("uygula")}
            </button>
          </div>
        </FormProvider>
        {hata && <p className="text-[11px] text-(--yp-kritik)">{hata}</p>}
      </div>
    </div>
  );

  return (
    <Popover content={icerik} trigger="click" placement="bottomLeft" open={acik} onOpenChange={acikDegisti} rootClassName="yp-acilir" arrow={false}>
      <button type="button" className="yp-dugme" aria-label={t("yonetimPaneli.filtre.donemAria")}>
        <LuCalendar size={14} className="text-(--yp-marka)" />
        <span>{donemEtiketi(donem, t)}</span>
        <span className="hidden font-normal text-(--yp-soluk) tabular-nums sm:inline">
          ({donem.baslangic.format("L")} - {donem.bitis.format("L")})
        </span>
        <LuChevronDown size={14} className="text-(--yp-soluk)" />
      </button>
    </Popover>
  );
}

DonemSecici.propTypes = {
  donem: PropTypes.shape({
    donem: PropTypes.string.isRequired,
    baslangic: PropTypes.object.isRequired,
    bitis: PropTypes.object.isRequired,
  }).isRequired,
  onDegisti: PropTypes.func.isRequired,
};

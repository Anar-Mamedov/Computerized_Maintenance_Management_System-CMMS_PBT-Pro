import React from "react";
import PropTypes from "prop-types";
import { FormProvider, useForm } from "react-hook-form";
import MainTable from "./Table/Table";
import SozlesmeListesi from "./liste/SozlesmeListesi";

/** Hatırlatıcı panelindeki sözleşme listesi eski tabloyla (GetSozlesmeListHatirlatici) çalışmaya devam eder. */
function HatirlaticiSozlesmeleri({ hatirlaticiGrupId, hatirlaticiSiraId }) {
  const formMethods = useForm();
  return (
    <FormProvider {...formMethods}>
      <div>
        <MainTable hatirlaticiGrupId={hatirlaticiGrupId} hatirlaticiSiraId={hatirlaticiSiraId} />
      </div>
    </FormProvider>
  );
}

HatirlaticiSozlesmeleri.propTypes = { hatirlaticiGrupId: PropTypes.number, hatirlaticiSiraId: PropTypes.number };

/** /firmaSozlesme: sözleşme listesi; ekleme ve düzenleme listenin üstünde açılan sözleşme drawer'ındadır. */
export default function FirmaSozlesmeleri({ hatirlaticiGrupId, hatirlaticiSiraId }) {
  if (hatirlaticiGrupId) return <HatirlaticiSozlesmeleri hatirlaticiGrupId={hatirlaticiGrupId} hatirlaticiSiraId={hatirlaticiSiraId} />;
  return <SozlesmeListesi />;
}

FirmaSozlesmeleri.propTypes = { hatirlaticiGrupId: PropTypes.number, hatirlaticiSiraId: PropTypes.number };

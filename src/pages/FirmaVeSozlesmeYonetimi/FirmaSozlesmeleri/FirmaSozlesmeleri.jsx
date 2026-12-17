import React from "react";
import PropTypes from "prop-types";
import { FormProvider, useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import MainTable from "./Table/Table";
import SozlesmeListesi from "./liste/SozlesmeListesi";
import SozlesmeDetay from "./Detay/SozlesmeDetay";
import { SOZLESME_PARAMETRESI } from "./sozlesmeYollari";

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

/** /firmaSozlesme: sözleşme listesi; ?sozlesme=<id | yeni> ile aynı rotada sözleşme detayı açılır. */
export default function FirmaSozlesmeleri({ hatirlaticiGrupId, hatirlaticiSiraId }) {
  const [sorgu] = useSearchParams();
  const sozlesme = sorgu.get(SOZLESME_PARAMETRESI);
  if (hatirlaticiGrupId) return <HatirlaticiSozlesmeleri hatirlaticiGrupId={hatirlaticiGrupId} hatirlaticiSiraId={hatirlaticiSiraId} />;
  return sozlesme ? <SozlesmeDetay key={sozlesme} /> : <SozlesmeListesi />;
}

FirmaSozlesmeleri.propTypes = { hatirlaticiGrupId: PropTypes.number, hatirlaticiSiraId: PropTypes.number };

import React from "react";
import { useSearchParams } from "react-router-dom";
import FirmaListesi from "./liste/FirmaListesi";
import FirmaDetay from "./Detay/FirmaDetay";
import { FIRMA_PARAMETRESI } from "./firmaYollari";

/** /firmaTanimlari: firma listesi; ?firma=<id | yeni> ile aynı rotada firma detayı açılır. */
export default function FirmaTanimlari() {
  const [sorgu] = useSearchParams();
  const firma = sorgu.get(FIRMA_PARAMETRESI);
  return firma ? <FirmaDetay key={firma} /> : <FirmaListesi />;
}

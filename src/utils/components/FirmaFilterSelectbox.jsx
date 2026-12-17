import React, { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Select } from "antd";
import AxiosInstance from "../../api/http";
import useDebounce from "../../hooks/useDebounce";

/**
 * Firma (cari) filtre seçici, çoklu seçim. Seçenekler yazdıkça FirmaYonetim/GetFirmaList'ten aranır;
 * liste API'leri firmaları ID dizisi beklediği için değer `TB_CARI_ID` listesidir.
 */
export default function FirmaFilterSelectbox({ placeholder, value, onChange }) {
  const [arama, setArama] = useState("");
  const gecikmeliArama = useDebounce(arama, 400);
  const [aramaSonuclari, setAramaSonuclari] = useState([]);
  const [loading, setLoading] = useState(false);
  // Arama değişince seçili firmaların adları kaybolmasın diye görülen tüm seçenekler saklanır.
  const bilinenler = useRef(new Map());

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    AxiosInstance.post("FirmaYonetim/GetFirmaList", { SearchText: gecikmeliArama, SortField: "CAR_TANIM", SortDir: "asc", Page: 1, PageSize: 50, IsExcel: false })
      .then((response) => {
        if (cancelled) return;
        const gelen = (response?.data || []).map((firma) => ({ value: firma.TB_CARI_ID, label: firma.CAR_TANIM }));
        gelen.forEach((secenek) => bilinenler.current.set(secenek.value, secenek));
        setAramaSonuclari(gelen);
      })
      .catch((error) => console.error("Firma listesi alınamadı:", error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [gecikmeliArama]);

  const options = useMemo(() => {
    const seciliOlanlar = (value || [])
      .filter((id) => !aramaSonuclari.some((secenek) => secenek.value === id))
      .map((id) => bilinenler.current.get(id))
      .filter(Boolean);
    return [...seciliOlanlar, ...aramaSonuclari];
  }, [value, aramaSonuclari]);

  return (
    <Select
      mode="multiple"
      style={{ width: "100%" }}
      placeholder={placeholder}
      value={value || []}
      onChange={onChange}
      options={options}
      loading={loading}
      filterOption={false}
      onSearch={setArama}
      onDropdownVisibleChange={(acik) => !acik && setArama("")}
      allowClear
      showSearch
      maxTagCount="responsive"
    />
  );
}

FirmaFilterSelectbox.propTypes = {
  placeholder: PropTypes.string,
  value: PropTypes.array,
  onChange: PropTypes.func.isRequired,
};
